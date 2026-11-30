/**
 * Photobooth: the visitor's webcam, mirrored, with the VESPER frame placed on the face.
 * Face landmarks come from MediaPipe's FaceLandmarker, run locally in the browser
 * (model and wasm are served from /tryon/). Nothing leaves the page: a capture is drawn
 * into a framed print on a canvas and offered as a download.
 */
import { LOGO_PATHS, LOGO_VIEWBOX } from "./logo";

const BASE = "/tryon/";

/* Where the lenses sit in glasses.png, as shares of its width and height. */
const LENS_L = 0.262;
const LENS_R = 0.738;
const LENS_Y = 0.47;

type Pose = { x: number; y: number; w: number; a: number };
type Landmarker = {
  detectForVideo(v: HTMLVideoElement, t: number): { faceLandmarks: { x: number; y: number; z: number }[][] };
  close(): void;
};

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
      const [stream, lm] = await Promise.all([
        navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 960 }, facingMode: "user" }, audio: false }),
        loadLandmarker(),
      ]);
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
    try {
      face = this.lm.detectForVideo(v, performance.now()).faceLandmarks[0];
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
      const next: Pose = { x: (l.x + r.x) / 2, y: (l.y + r.y) / 2, w: (d / (LENS_R - LENS_L)) * 1.04, a: Math.atan2(r.y - l.y, r.x - l.x) };
      const p = this.pose;
      const k = 0.45; // smoothing: steady without lag
      this.pose = p ? { x: p.x + (next.x - p.x) * k, y: p.y + (next.y - p.y) * k, w: p.w + (next.w - p.w) * k, a: p.a + (next.a - p.a) * k } : next;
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
