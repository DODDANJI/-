/**
 * Photobooth: the visitor's webcam, mirrored, with the VESPER frame worn on the face.
 * Face landmarks and head pose come from MediaPipe's FaceLandmarker, run locally in the
 * browser (model and wasm are served from /tryon/). The frame is the 3D model
 * (glasses.glb, from the Tripo scan, reduced to ~90k triangles): it follows the head's
 * position, size, tilt and turn, and an invisible head behind it hides the far temple.
 * If WebGL or the model is unavailable, the flat cut-out (glasses.png) is used instead.
 * Nothing leaves the page: a capture is drawn into a framed print on a canvas.
 */
import { LOGO_PATHS, LOGO_VIEWBOX } from "./logo";

const BASE = "/tryon/";

/* Where the lenses sit in glasses.png, as shares of its width and height. */
const LENS_L = 0.262;
const LENS_R = 0.738;
const LENS_Y = 0.47;

/* The 3D model (metres): lens centres 65.6 mm apart, origin on the front plane at lens height. */
const LENS_GAP_M = 0.0656;
const LENS_MID_Y = -0.0037;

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
      const model = gltf.scene;
      model.traverse((o) => {
        const mesh = o as import("three").Mesh;
        if (!mesh.isMesh) return;
        const name = (mesh.name || mesh.parent?.name || "").toLowerCase();
        if (name.includes("lens")) {
          // Amber at the top, clearing towards the bottom: the gradient lens.
          const g = mesh.geometry;
          const pos = g.getAttribute("position");
          const col = new Float32Array(pos.count * 4);
          for (let i = 0; i < pos.count; i++) {
            const t = Math.min(1, Math.max(0, (pos.getY(i) + 0.023) / 0.039)); // 0 bottom … 1 top
            col.set([0.83, 0.55 + 0.25 * (1 - t), 0.38 + 0.4 * (1 - t), 0.18 + 0.45 * t], i * 4);
          }
          g.setAttribute("color", new T.BufferAttribute(col, 4));
          mesh.material = new T.MeshPhysicalMaterial({ vertexColors: true, transparent: true, roughness: 0.05, metalness: 0, clearcoat: 1, depthWrite: false, side: T.DoubleSide });
          mesh.renderOrder = 2;
        } else if (name.includes("pad")) {
          mesh.material = new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, roughness: 0.3, depthWrite: false });
          mesh.renderOrder = 2;
        } else {
          // Champagne silver, as in the product photographs.
          mesh.material = new T.MeshPhysicalMaterial({ color: 0xead8c4, metalness: 1, roughness: 0.16, envMapIntensity: 1.7, clearcoat: 0.6, clearcoatRoughness: 0.1 });
          mesh.renderOrder = 1;
        }
      });
      // The frame sits about 15 mm in front of the eyes and the pupils ride a little above the
      // lens centres, as glasses sit on the nose; the rig turns about the eyes.
      model.position.set(0, -LENS_MID_Y - 0.005, 0.015);
      // An unseen head behind the frame: it writes depth only, so the far temple hides behind it.
      const head = new T.Mesh(new T.SphereGeometry(1, 32, 24), new T.MeshBasicMaterial({ colorWrite: false }));
      head.scale.set(0.071, 0.115, 0.085);
      head.position.set(0, -0.02, -0.1);
      head.renderOrder = 0;
      const rig = new T.Group();
      rig.add(head, model);
      scene.add(rig);
      return { T, renderer, scene, camera, rig };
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
        numFaces: 1,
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
  private pose: Pose | null = null;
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
    this.pose = null;
    if (this.state !== "denied") this.set("idle");
  }

  private loop = () => {
    if (!this.on) return;
    this.raf = requestAnimationFrame(this.loop);
    const v = this.video;
    if (v.readyState < 2 || !this.lm) return;
    let face: { x: number; y: number }[] | undefined;
    let mat: number[] | undefined;
    try {
      const r = this.lm.detectForVideo(v, performance.now());
      face = r.faceLandmarks[0];
      mat = r.facialTransformationMatrixes?.[0]?.data;
    } catch {
      face = undefined;
    }
    const W = this.canvas.width;
    const H = this.canvas.height;
    if (face) {
      // Mirrored, like a mirror: x is flipped. Eye centres from the eye corners.
      const P = (i: number) => ({ x: (1 - face![i].x) * W, y: face![i].y * H });
      const mid = (a: number, b: number) => {
        const p = P(a);
        const q = P(b);
        return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
      };
      const e1 = mid(33, 133);
      const e2 = mid(362, 263);
      const [l, r] = e1.x < e2.x ? [e1, e2] : [e2, e1];
      const d = Math.hypot(r.x - l.x, r.y - l.y);
      const next: Pose = { x: (l.x + r.x) / 2, y: (l.y + r.y) / 2, w: (d / (LENS_R - LENS_L)) * 1.04, a: Math.atan2(r.y - l.y, r.x - l.x), m: mat };
      const p = this.pose;
      const k = 0.45; // smoothing: steady without lag
      const lerpM = (a?: number[], b?: number[]) => (a && b ? a.map((x, i) => x + (b[i] - x) * k) : b);
      this.pose = p
        ? { x: p.x + (next.x - p.x) * k, y: p.y + (next.y - p.y) * k, w: p.w + (next.w - p.w) * k, a: p.a + (next.a - p.a) * k, m: lerpM(p.m, next.m) }
        : next;
      this.lost = 0;
      if (this.state === "noface") this.set("live");
    } else if (++this.lost > 8) {
      this.pose = null;
      if (this.state === "live") this.set("noface");
    }
    this.draw(this.canvas.getContext("2d")!, W, H);
  };

  /** One mirrored frame with the glasses on, into ctx at W×H. */
  private draw(ctx: CanvasRenderingContext2D, W: number, H: number) {
    ctx.save();
    ctx.translate(W, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(this.video, 0, 0, W, H);
    ctx.restore();
    const p = this.pose;
    if (p && this.layer && this.draw3d(ctx, p, W, H)) return;
    const g = this.glasses;
    if (!p || !g.complete || !g.naturalWidth) return;
    const gw = p.w;
    const gh = gw * (g.naturalHeight / g.naturalWidth);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.a);
    ctx.drawImage(g, -gw / 2, -gh * LENS_Y, gw, gh);
    ctx.restore();
  }

  /** The 3D frame on the face, rendered over the mirrored video. False if it could not be drawn. */
  private draw3d(ctx: CanvasRenderingContext2D, p: Pose, W: number, H: number) {
    const { T, renderer, scene, camera, rig } = this.layer!;
    // Size from the eyes (pupil distance ≈ lens-centre distance), place at the eyes' midpoint.
    const eyeGap = (p.w * (LENS_R - LENS_L)) / 1.04;
    const s = (eyeGap / LENS_GAP_M) * 1.04;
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
    try {
      renderer.render(scene, camera);
      ctx.drawImage(renderer.domElement, 0, 0, W, H);
      return true;
    } catch {
      return false;
    }
  }

  /** The current frame as a framed print (data URL), or null when nothing is live. */
  capture(): string | null {
    if (!this.on || !this.stream) return null;
    const src = this.canvas;
    const PW = 1200;
    const PH = 1500;
    const m = 60;
    const out = document.createElement("canvas");
    out.width = PW;
    out.height = PH;
    const c = out.getContext("2d")!;
    c.fillStyle = "#f6f5f2";
    c.fillRect(0, 0, PW, PH);
    // Photo: cover-cropped into the upper area.
    const bw = PW - m * 2;
    const bh = PH - m - 300;
    const s = Math.max(bw / src.width, bh / src.height);
    const sw = bw / s;
    const sh = bh / s;
    c.drawImage(src, (src.width - sw) / 2, (src.height - sh) / 2, sw, sh, m, m, bw, bh);
    // Logotype, drawn from its own paths.
    const [, , vw, vh] = LOGO_VIEWBOX.split(" ").map(Number);
    const lw = 520;
    const ls = lw / vw;
    const ly = PH - 150 - vh * ls;
    c.save();
    c.translate(m, ly);
    c.scale(ls, ls);
    const grad = c.createLinearGradient(0, 0, 0, vh);
    grad.addColorStop(0, "#7B766C");
    grad.addColorStop(0.44, "#3F3927");
    grad.addColorStop(1, "#66564F");
    c.fillStyle = grad;
    for (const d of LOGO_PATHS) c.fill(new Path2D(d));
    c.restore();
    // Caption: one line of type.
    const now = new Date();
    const two = (n: number) => String(n).padStart(2, "0");
    const stamp = `${now.getFullYear()}.${two(now.getMonth() + 1)}.${two(now.getDate())} ${two(now.getHours())}:${two(now.getMinutes())}`;
    c.fillStyle = "#191919";
    c.font = '500 22px "IBM Plex Mono", ui-monospace, monospace';
    c.textBaseline = "alphabetic";
    c.fillText("VESPER — TRY ON", m, PH - 70);
    c.textAlign = "right";
    c.fillText(`AGORA 2026 — ${stamp}`, PW - m, PH - 70);
    c.fillStyle = "#d39761";
    c.beginPath();
    c.arc(PW - m - 6, ly + (vh * ls) / 2, 6, 0, Math.PI * 2);
    c.fill();
    return out.toDataURL("image/jpeg", 0.92);
  }
}
