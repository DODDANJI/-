/**
 * Photobooth: the visitor's webcam, mirrored, with the VESPER frame worn on the face.
 * Face landmarks and head pose come from MediaPipe's FaceLandmarker, run locally in the
 * browser (model and wasm are served from /tryon/). The frame is the 3D model
 * (glasses.glb, from the Tripo scan, reduced to ~90k triangles): it follows the head's
 * position, size, tilt and turn, and an invisible head behind it hides the far temple.
 * If WebGL or the model is unavailable, the flat cut-out (glasses.png) is used instead.
 * Nothing leaves the page: a capture is the picture itself, shown and offered as a download.
 */

const BASE = "/tryon/";

/* Where the lenses sit in glasses.png, as shares of its width and height. */
const LENS_L = 0.262;
const LENS_R = 0.738;
const LENS_Y = 0.47;

/* The 3D model (metres): lens centres 65.6 mm apart. */
const LENS_GAP_M = 0.0656;

type Pose = { x: number; y: number; w: number; a: number; m?: number[] };
type Landmarker = {
  detectForVideo(
    v: HTMLVideoElement,
    t: number,
  ): { faceLandmarks: { x: number; y: number; z: number }[][]; facialTransformationMatrixes?: { data: number[] }[] };
  close(): void;
};
type Three = typeof import("three");
type Layer = {
  T: Three;
  renderer: import("three").WebGLRenderer;
  scene: import("three").Scene;
  camera: import("three").OrthographicCamera;
  rig: import("three").Group;
  rigs: import("three").Group[];
};

let layerP: Promise<Layer | null> | null = null;
/** The WebGL layer with the frame loaded, or null when it cannot be had. */
function loadLayer(): Promise<Layer | null> {
  layerP ??= (async () => {
    try {
      const T = await import("three");
      const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");
      const { MeshoptDecoder } = await import("three/examples/jsm/libs/meshopt_decoder.module.js");
      const { RoomEnvironment } = await import("three/examples/jsm/environments/RoomEnvironment.js");
      const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = T.SRGBColorSpace;
      renderer.toneMapping = T.ACESFilmicToneMapping;
      const scene = new T.Scene();
      const pm = new T.PMREMGenerator(renderer);
      scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
      const key = new T.DirectionalLight(0xfff4e8, 2.2);
      key.position.set(0.4, 1, 1);
      const rim = new T.DirectionalLight(0xdfd6ed, 1.2);
      rim.position.set(-1, 0.3, -0.5);
      scene.add(key, rim, new T.AmbientLight(0xffffff, 0.25));
      const camera = new T.OrthographicCamera(0, 1, 0, -1, -10000, 10000);
      const loader = new GLTFLoader();
      loader.setMeshoptDecoder(MeshoptDecoder);
      const gltf = await loader.loadAsync(`${BASE}glasses.glb`);
      // Tripo's textured model (glTF, Y up): depth runs along X with the front at -X, width
      // along Z. Turn it to face the viewer (+Z) with the lens centres at the origin.
      const scan = gltf.scene;
      scan.rotation.y = Math.PI / 2;
      scan.position.set(0, -0.0193, -0.0697);
      scan.updateMatrixWorld(true);
      scan.traverse((o) => {
        const mesh = o as import("three").Mesh;
        if (!mesh.isMesh) return;
        mesh.geometry.computeBoundingBox();
        const bb = mesh.geometry.boundingBox!.clone().applyMatrix4(mesh.matrixWorld);
        const size = bb.getSize(new T.Vector3());
        const mat = mesh.material as import("three").MeshStandardMaterial;
        // The lenses (thin, wide parts in front) let the eyes show through.
        if (size.z < 0.03 && size.x > 0.035) {
          // A clean amber tint (the scan's lens texture breaks up once simplified).
          if (!mesh.geometry.getAttribute("normal")) mesh.geometry.computeVertexNormals();
          mesh.material = new T.MeshPhysicalMaterial({ color: 0xd19a6a, transparent: true, opacity: 0.3, roughness: 0.04, metalness: 0, clearcoat: 1, depthWrite: false, side: T.DoubleSide });
          mesh.renderOrder = 2;
        } else {
          mat.envMapIntensity = 1.4;
          mesh.renderOrder = 1;
        }
      });
      const model = new T.Group();
      model.add(scan);
      // The frame sits about 15 mm in front of the eyes and the pupils ride a little above the
      // lens centres, as glasses sit on the nose; the rig turns about the eyes.
      model.position.set(0, -0.005, 0.015);
      // An unseen head behind the frame: it writes depth only, so the far temple hides behind it.
      const head = new T.Mesh(new T.SphereGeometry(1, 32, 24), new T.MeshBasicMaterial({ colorWrite: false }));
      head.scale.set(0.071, 0.115, 0.085);
      head.position.set(0, -0.02, -0.1);
      head.renderOrder = 0;
      const rig = new T.Group();
      rig.add(head, model);
      scene.add(rig);
      return { T, renderer, scene, camera, rig, rigs: [rig] };
    } catch {
      return null;
    }
  })();
  return layerP;
}

let landmarkerP: Promise<Landmarker> | null = null;
function loadLandmarker(): Promise<Landmarker> {
  landmarkerP ??= (async () => {
    const { FaceLandmarker, FilesetResolver } = await import("@mediapipe/tasks-vision");
    const fs = await FilesetResolver.forVisionTasks(BASE.replace(/\/$/, ""));
    const make = (delegate: "GPU" | "CPU") =>
      FaceLandmarker.createFromOptions(fs, {
        baseOptions: { modelAssetPath: `${BASE}face_landmarker.task`, delegate },
        runningMode: "VIDEO",
        numFaces: 4,
        outputFacialTransformationMatrixes: true,
      });
    return (await make("GPU").catch(() => make("CPU"))) as unknown as Landmarker;
  })();
  landmarkerP.catch(() => (landmarkerP = null));
  return landmarkerP;
}

export type BoothState = "idle" | "starting" | "live" | "noface" | "denied" | "result";

export class Booth {
  private video = document.createElement("video");
  private glasses = new Image();
  private stream: MediaStream | null = null;
  private lm: Landmarker | null = null;
  private raf = 0;
  private poses: Pose[] = [];
  private lost = 0;
  private on = false;
  private layer: Layer | null = null;
  state: BoothState = "idle";

  constructor(
    private canvas: HTMLCanvasElement,
    private onState: (s: BoothState) => void,
  ) {
    this.video.muted = true;
    this.video.playsInline = true;
    this.glasses.src = `${BASE}glasses.png`;
  }

  private set(s: BoothState) {
    if (this.state === s) return;
    this.state = s;
    this.onState(s);
  }

  async start() {
    if (this.on) return;
    this.on = true;
    this.set("starting");
    try {
      const [stream, lm, layer] = await Promise.all([
        navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 960 }, facingMode: "user" }, audio: false }),
        loadLandmarker(),
        loadLayer(),
      ]);
      this.layer = layer;
      if (!this.on) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      this.stream = stream;
      this.lm = lm;
      this.video.srcObject = stream;
      await this.video.play();
      this.canvas.width = this.video.videoWidth || 1280;
      this.canvas.height = this.video.videoHeight || 960;
      if (this.layer) {
        const { renderer, camera } = this.layer;
        renderer.setPixelRatio(1);
        renderer.setSize(this.canvas.width, this.canvas.height, false);
        camera.right = this.canvas.width;
        camera.bottom = -this.canvas.height;
        camera.updateProjectionMatrix();
      }
      this.set("noface");
      this.loop();
    } catch {
      this.on = false;
      this.set("denied");
    }
  }

  stop() {
    this.on = false;
    cancelAnimationFrame(this.raf);
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = null;
    this.video.srcObject = null;
    this.poses = [];
    if (this.state !== "denied") this.set("idle");
  }

  private loop = () => {
    if (!this.on) return;
    this.raf = requestAnimationFrame(this.loop);
    const v = this.video;
    if (v.readyState < 2 || !this.lm) return;
    let faces: { x: number; y: number }[][] = [];
    let mats: ({ data: number[] } | undefined)[] = [];
    try {
      const r = this.lm.detectForVideo(v, performance.now());
      faces = r.faceLandmarks;
      mats = r.facialTransformationMatrixes ?? [];
    } catch {
      faces = [];
    }
    const W = this.canvas.width;
    const H = this.canvas.height;
    if (faces.length) {
      const found = faces.map((face, n) => {
        // Mirrored, like a mirror: x is flipped. Eye centres from the eye corners.
        const P = (i: number) => ({ x: (1 - face[i].x) * W, y: face[i].y * H });
        const mid = (a: number, b: number) => {
          const p = P(a);
          const q = P(b);
          return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
        };
        const e1 = mid(33, 133);
        const e2 = mid(362, 263);
        const [l, r] = e1.x < e2.x ? [e1, e2] : [e2, e1];
        const d = Math.hypot(r.x - l.x, r.y - l.y);
        return { x: (l.x + r.x) / 2, y: (l.y + r.y) / 2, w: (d / (LENS_R - LENS_L)) * 1.04, a: Math.atan2(r.y - l.y, r.x - l.x), m: mats[n]?.data } as Pose;
      });
      // Each face keeps its own smoothing: match it to the nearest pose of the last frame.
      const k = 0.45; // steady without lag
      const lerpM = (a?: number[], b?: number[]) => (a && b ? a.map((x, i) => x + (b[i] - x) * k) : b);
      const prev = [...this.poses];
      this.poses = found.map((next) => {
        let best = -1;
        let bd = Infinity;
        prev.forEach((p, i) => {
          const dd = Math.hypot(p.x - next.x, p.y - next.y);
          if (dd < bd && dd < next.w * 0.6) {
            bd = dd;
            best = i;
          }
        });
        if (best < 0) return next;
        const p = prev.splice(best, 1)[0];
        return { x: p.x + (next.x - p.x) * k, y: p.y + (next.y - p.y) * k, w: p.w + (next.w - p.w) * k, a: p.a + (next.a - p.a) * k, m: lerpM(p.m, next.m) };
      });
      this.lost = 0;
      if (this.state === "noface") this.set("live");
    } else if (++this.lost > 8) {
      this.poses = [];
      if (this.state === "live") this.set("noface");
    }
    this.draw(this.canvas.getContext("2d")!, W, H);
  };

  /** One mirrored frame with a pair of glasses on every face, into ctx at W×H. */
  private draw(ctx: CanvasRenderingContext2D, W: number, H: number) {
    ctx.save();
    ctx.translate(W, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(this.video, 0, 0, W, H);
    ctx.restore();
    const poses = this.poses;
    if (!poses.length) return;
    if (this.layer && this.draw3d(ctx, poses, W, H)) return;
    const g = this.glasses;
    if (!g.complete || !g.naturalWidth) return;
    for (const p of poses) {
      const gw = p.w;
      const gh = gw * (g.naturalHeight / g.naturalWidth);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.a);
      ctx.drawImage(g, -gw / 2, -gh * LENS_Y, gw, gh);
      ctx.restore();
    }
  }

  /** The 3D frames on the faces, rendered over the mirrored video. False if they could not be drawn. */
  private draw3d(ctx: CanvasRenderingContext2D, poses: Pose[], W: number, H: number) {
    const L = this.layer!;
    const { T, renderer, scene, camera } = L;
    // One rig per face (copies share the model's geometry and materials).
    while (L.rigs.length < poses.length) {
      const r = L.rig.clone();
      scene.add(r);
      L.rigs.push(r);
    }
    L.rigs.forEach((rig, i) => {
      const p = poses[i];
      rig.visible = !!p;
      if (!p) return;
      // Size from the eyes (pupil distance ≈ lens-centre distance), place at the eyes' midpoint.
      const eyeGap = (p.w * (LENS_R - LENS_L)) / 1.04;
      const s = (eyeGap / LENS_GAP_M) * 1.16; // a touch larger than life reads better on screen
      rig.position.set(p.x, -p.y, 0);
      rig.scale.setScalar(s);
      if (p.m) {
        // Head rotation from MediaPipe's pose, mirrored to match the mirrored picture.
        const m = new T.Matrix4().fromArray(p.m);
        const q = new T.Quaternion();
        m.decompose(new T.Vector3(), q, new T.Vector3());
        rig.quaternion.set(q.x, -q.y, -q.z, q.w);
      } else {
        rig.quaternion.setFromAxisAngle(new T.Vector3(0, 0, 1), -p.a);
      }
    });
    try {
      renderer.render(scene, camera);
      ctx.drawImage(renderer.domElement, 0, 0, W, H);
      return true;
    } catch {
      return false;
    }
  }

  /** The current frame, just the photo (mirrored picture with the frames worn), as a JPEG data URL. */
  capture(): string | null {
    if (!this.on || !this.stream) return null;
    return this.canvas.toDataURL("image/jpeg", 0.92);
  }
}
