/**
 * VESPER scene director.
 *
 * The page is a persistent viewport. Every scene is laid out at all times
 * (hidden scenes are `visibility: hidden`), so any element can be measured.
 * Navigation never scrolls the document: each step between two adjacent scenes
 * is one GSAP timeline built from explicit fromTo states, so the same timeline
 * plays forward (i → i+1) or reversed (i+1 → i). Jumps chain adjacent steps.
 *
 * The one exception is the step between the two campaign scenes (03 ↔ 04),
 * which is a forward-only glitch timeline built for the direction of travel.
 *
 * Scenes: 0 Prologue · 1 Hero · 2 About · 3 Post-Apocalypse · 4 Cyberpunk · 5 Archive · 6 Outro
 */
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { Observer } from "gsap/Observer";
import { CustomEase } from "gsap/CustomEase";
import { LOGO_RATIO } from "./logo";
import { Booth, type BoothState } from "./tryon";
import { addPhoto, getPhoto, linkFor, listPhotos, migrateOld, rememberLink, type BoothPhoto } from "./boothStore";
import qrcode from "qrcode-generator";
import { ARCHIVE_ORDER, CAMPAIGN, CATEGORY_LABEL, HANDOFF_TILE, MEDIA_BY_ID, SCENES, WORLD_LABEL, ratio, src, type Category, type World } from "./media";

gsap.registerPlugin(Flip, Observer, CustomEase);
CustomEase.create("vesper", "M0,0 C0.76,0 0.24,1 1,1");

const EASE = "vesper";
const OUT = "expo.out";
const IN = "power3.in";
const BASE = 1000;
const LAST = 10;
const S_DESIGNER = 9;
const S_TRYON = 10;
const S_PROCESS = 8;
/** Share of the logotype's width it is moved right to look centred (see Director.optical). */
const LOGO_OPTICAL = 0.045;
/** Where the opening film cuts to the trailer (s), and how long the lens takes to shut before it. */
const FILM_CUT = 11.46;
const SHUT = 0.45;
/** Exhibition: with no input for this long, the site returns to the opening film. */
const IDLE_MS = 90_000;
/** About moves on to Chapter 1 by itself after this long without input. */
const ABOUT_MS = 60_000;
/** Longest a scene-to-scene transition may run (s). */
const MAX_STEP = 1.5;
const INK = "#191919";
const S_POST = 3;
const S_CYBER = 4;
const S_ARCHIVE = 6;
const S_C3 = 5;
const S_BRAND = 7;
/** Scenes set on black (besides the film, About and the Outro), for the jump veil. */
const DARK_SCENES: number[] = [];

type Rect = { l: number; t: number; w: number; h: number };
type XYS = { x: number; y: number; s: number };
type Filter = "all" | Category;
type WorldFilter = "all" | Exclude<World, "shared">;
type Mode = "canvas" | "grid";
type Place = { x: number; y: number; w: number };

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const r2 = (n: number) => Math.round(n * 100) / 100;
const rectOf = (el: Element): Rect => {
  const r = el.getBoundingClientRect();
  return { l: r.left, t: r.top, w: r.width, h: r.height };
};
function cover(rat: number, box: Rect): XYS {
  const h = BASE / rat;
  const s = Math.max(box.w / BASE, box.h / h);
  return { x: box.l + (box.w - BASE * s) / 2, y: box.t + (box.h - h * s) / 2, s };
}
const lerpXYS = (a: XYS, b: XYS, t: number): XYS => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), s: lerp(a.s, b.s, t) });
const lerpRect = (a: Rect, b: Rect, t: number): Rect => ({ l: lerp(a.l, b.l, t), t: lerp(a.t, b.t, t), w: lerp(a.w, b.w, t), h: lerp(a.h, b.h, t) });
const applyXYS = (el: HTMLElement, v: XYS) => {
  el.style.transform = `translate3d(${r2(v.x)}px,${r2(v.y)}px,0) scale(${v.s})`;
};
const isTyping = (t: EventTarget | null) => t instanceof HTMLElement && (t.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(t.tagName));

/**
 * Editorial archive modules on the 12-column grid. Each slot: start column,
 * span for portrait/square images (sp), span for landscape images (sl) and a
 * vertical offset (y, px at 1440 wide). Modules repeat in order, so hierarchy
 * is art-directed: a large lead, a lowered companion, staggered trios, a
 * centred feature.
 */
type Slot = { c: number; sp: number; sl: number; y: number };
const EDITORIAL_DESKTOP: Slot[][] = [
  [{ c: 1, sp: 5, sl: 7, y: 0 }, { c: 8, sp: 3, sl: 3, y: 220 }, { c: 11, sp: 2, sl: 2, y: 40 }],
  [{ c: 2, sp: 3, sl: 4, y: 0 }, { c: 6, sp: 4, sl: 5, y: 120 }, { c: 11, sp: 2, sl: 2, y: 0 }],
  [{ c: 1, sp: 3, sl: 4, y: 60 }, { c: 5, sp: 3, sl: 4, y: 0 }, { c: 9, sp: 4, sl: 4, y: 180 }],
  [{ c: 4, sp: 4, sl: 7, y: 0 }, { c: 11, sp: 2, sl: 2, y: 260 }],
  [{ c: 1, sp: 2, sl: 3, y: 200 }, { c: 4, sp: 4, sl: 5, y: 0 }, { c: 10, sp: 3, sl: 3, y: 100 }],
  [{ c: 2, sp: 4, sl: 6, y: 0 }, { c: 8, sp: 3, sl: 4, y: 160 }],
];
const EDITORIAL_MOBILE: Slot[][] = [
  [{ c: 1, sp: 9, sl: 12, y: 0 }],
  [{ c: 1, sp: 6, sl: 6, y: 64 }, { c: 7, sp: 6, sl: 6, y: 0 }],
  [{ c: 4, sp: 9, sl: 10, y: 0 }],
  [{ c: 1, sp: 5, sl: 7, y: 0 }, { c: 8, sp: 5, sl: 5, y: 96 }],
];

export class Director {
  private root: HTMLElement;
  private scene = 0;
  private busy = false;
  private navEnd = 0;
  private lastWheel = 0;
  /**
   * Wheel gestures, counted. A gesture starts after a pause, or when the deltas grow again
   * after decaying: a Magic Mouse or trackpad keeps sending momentum for a second or two
   * after the finger lifts, so a fresh swipe often arrives with no pause at all.
   */
  private gesture = 0;
  private navGesture = -1;
  private reachGesture = -1;
  private wheelAbs = 0;
  private wheelDecay = false;
  private wheelGap = 1e4;
  private reduced: boolean;
  private m = { W: 0, H: 0, hh: 64, mob: false, margin: 40 };

  private filter: Filter = "all";
  private world: WorldFilter = "all";
  private mode: Mode = "canvas";
  private archBusy = false;
  private focus = { open: false, idx: 0, list: [] as string[] };
  private lb = { open: false, idx: 0, list: [] as string[], frames: [] as HTMLElement[] };

  private film!: Film;
  private observer: Observer | null = null;
  private off: Array<() => void> = [];
  private resizeTimer = 0;
  private edge = { armed: false, acc: 0, dir: 0 };
  private hx: Record<number, number> = { [S_POST]: 0, [S_CYBER]: 0, [S_C3]: 0, [S_PROCESS]: 0 }; // reel offsets (px)
  private pressAtEdge = 0;
  private touch: { y: number; el: HTMLElement | null; top: boolean; bottom: boolean } | null = null;

  constructor(root: HTMLElement) {
    this.root = root;
    this.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  /* ---------------------------------------------------------------- */
  /* DOM helpers                                                       */
  /* ---------------------------------------------------------------- */

  private q<T extends HTMLElement = HTMLElement>(sel: string, scope: ParentNode = this.root) {
    return scope.querySelector(sel) as T;
  }
  private qa(sel: string, scope: ParentNode = this.root) {
    return Array.from(scope.querySelectorAll(sel)) as HTMLElement[];
  }
  private sceneEl(i: number) {
    return this.q(`[data-scene="${i}"]`);
  }
  private lines(i: number) {
    return this.qa("[data-line]", this.sceneEl(i));
  }
  private frame(i: number, k: string) {
    return this.q(`[data-scene="${i}"] [data-cframe="${k}"]`);
  }
  private frames(i: number) {
    return this.qa(`[data-scene="${i}"] [data-cframe]`);
  }
  private get logo() {
    return this.q("[data-logo]");
  }
  private listen(t: Window | HTMLElement, type: string, fn: (e: never) => void, opts?: AddEventListenerOptions) {
    t.addEventListener(type, fn as EventListener, opts);
    this.off.push(() => t.removeEventListener(type, fn as EventListener, opts));
  }

  /* ---------------------------------------------------------------- */
  /* Lifecycle                                                         */
  /* ---------------------------------------------------------------- */

  init() {
    this.measure();
    this.layoutArchive();
    this.updateCounts();

    gsap.set(this.qa("[data-line]"), { yPercent: 110 });
    gsap.set(this.qa("[data-scene]:not([data-scene='0'])"), { autoAlpha: 0 });
    gsap.set(this.q("[data-header]"), { autoAlpha: 0 });

    this.film = new Film(this.q("[data-film]"), this.reduced, () => {
      if (this.scene === 0 && !this.busy) this.goTo(2);
    });

    this.applyRest(0);
    this.updateAria();

    const intro = this.lines(0);
    if (intro.length) gsap.fromTo(intro, { yPercent: 110 }, { yPercent: 0, duration: 1.2, ease: OUT, stagger: 0.09, delay: 0.5 });
    this.film.play();
    gsap.ticker.add(this.stripTick);
    gsap.ticker.add(this.revealTick);
    gsap.ticker.add(this.lineTick);
    gsap.ticker.add(this.shutterTick);
    gsap.ticker.add(this.canvasTick);
    this.initCursor();
    this.startClocks();

    this.bind();
  }

  /** Dev-only: let a background/hidden preview tab advance animations in real time. */
  debugRealtime() {
    gsap.ticker.lagSmoothing(0);
    window.setInterval(() => gsap.ticker.tick(), 16); // hidden tabs get no rAF
  }
  /** Dev-only: freeze the campaign glitch at time t (seconds) for inspection; call with -1 to release. */
  private debugTl: gsap.core.Timeline | null = null;
  debugGlitch(t: number) {
    if (t < 0) {
      this.debugTl?.progress(1).kill();
      this.debugTl = null;
      this.settleVisibility(this.scene);
      return;
    }
    if (!this.debugTl) this.debugTl = this.buildGlitch(this.scene, this.scene === S_POST ? S_CYBER : S_POST);
    this.debugTl.seek(t).pause();
  }
  get state() {
    return { scene: this.scene, busy: this.busy, hx: Math.round(this.hx[this.scene] ?? 0), filter: this.filter, world: this.world, mode: this.mode, focus: this.focus.open };
  }

  destroy() {
    this.booth?.stop();
    this.observer?.kill();
    this.off.forEach((f) => f());
    this.film?.destroy();
    gsap.ticker.remove(this.stripTick);
    gsap.ticker.remove(this.revealTick);
    gsap.ticker.remove(this.lineTick);
    gsap.ticker.remove(this.shutterTick);
    clearTimeout(this.idleTimer);
    clearTimeout(this.aboutTimer);
    clearTimeout(this.peekTimer);
    gsap.ticker.remove(this.canvasTick);
    window.clearInterval(this.clockTimer);
    gsap.killTweensOf("*");
  }

  private measure() {
    const W = window.innerWidth;
    const H = window.innerHeight;
    const mob = W < 768;
    this.m = { W, H, mob, hh: mob ? 56 : 64, margin: mob ? 20 : 40 };
    // The brand book is a 1440-wide Figma artboard scaled to the page width.
    document.documentElement.style.setProperty("--fbk", String(W / 1440));
  }

  /* ---------------------------------------------------------------- */
  /* Logotype states                                                   */
  /* ---------------------------------------------------------------- */

  private logoFromRect(r: Rect): XYS {
    return { x: r.l, y: r.t, s: r.w / BASE };
  }
  private logoHero() {
    return this.logoFromRect(rectOf(this.q("[data-hero-slot]")));
  }
  /**
   * Optical centring: the R's long tail and the V's lead-in stroke pull the ink box wider than
   * the letters, so a box-centred logotype reads off to the left. Shift it by the difference.
   */
  private optical(r: Rect): Rect {
    return { ...r, l: r.l + r.w * LOGO_OPTICAL };
  }
  private logoAbout() {
    return this.logoFromRect(this.optical(rectOf(this.q("[data-about-slot]"))));
  }
  /** Where the logotype rests while scene i is showing (index closed). */
  private logoRest(i: number): XYS {
    if (i === 2) return this.logoAbout();
    return i <= 1 ? this.logoHero() : this.logoHeader();
  }
  private logoHeader(): XYS {
    const w = this.m.mob ? 96 : 120;
    const h = w * LOGO_RATIO;
    return { x: this.m.margin, y: (this.m.hh - h) / 2, s: w / BASE };
  }
  /** Size by width, not scale: a scaled layer is rasterised once and stretched, which blurs/breaks the vector logotype. */
  private gs(v: XYS) {
    return { x: v.x, y: v.y, width: v.s * BASE };
  }

  /**
   * Lays out the prologue weave for logo rect L: the outline group is placed on the hero
   * logotype, and each lead curve runs from a point just outside the frame edge to a point
   * on the letter contours, arriving along the contour's own tangent.
   */
  private weave(L: Rect, which: "film" | "about" | "outro" = "film") {
    const svg = this.q(`[data-weave="${which}"]`);
    const { W, H, mob } = this.m;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    const sc = L.w / 4300;
    const g = this.q("[data-weave-logo]", svg);
    g.setAttribute("transform", `translate(${r2(L.l)} ${r2(L.t)}) scale(${sc})`);
    const outlines = Array.from(g.querySelectorAll("path")) as SVGPathElement[];
    outlines.forEach((p) => p.setAttribute("stroke-width", String((mob ? 1 : 1.25) / sc)));

    // Sample the contours (from the real logotype paths) in screen space.
    const pts: { x: number; y: number; tx: number; ty: number }[] = [];
    (Array.from(this.logo.querySelectorAll("svg:not([data-logo-light]) path")) as SVGPathElement[]).forEach((p) => {
      const len = p.getTotalLength();
      const n = 480;
      for (let k = 0; k < n; k++) {
        const a = p.getPointAtLength((len * k) / n);
        const b = p.getPointAtLength((len * (k + 1)) / n);
        const m = Math.hypot(b.x - a.x, b.y - a.y) || 1;
        pts.push({ x: L.l + a.x * sc, y: L.t + a.y * sc, tx: (b.x - a.x) / m, ty: (b.y - a.y) / m });
      }
    });

    // [origin x, origin y] as fractions of the viewport, [aim x, aim y] as fractions of the logo box.
    const PLAN: number[][] = mob
      ? [[-0.02, 0.3, 0.03, 0.2], [0.5, -0.02, 0.5, 0], [1.02, 0.42, 0.98, 0.3], [0.78, 1.02, 0.7, 1], [0.18, 1.02, 0.25, 1]]
      : [
          [-0.02, 0.16, 0.02, 0.1], [0.2, -0.02, 0.2, 0], [0.52, -0.02, 0.45, 0], [0.86, -0.02, 0.78, 0],
          [1.02, 0.6, 0.99, 0.8], [0.74, 1.02, 0.66, 1], [0.34, 1.02, 0.38, 1], [-0.02, 0.84, 0.1, 0.95],
        ];
    const host = this.q("[data-weave-leads]", svg);
    host.replaceChildren();
    const NS = "http://www.w3.org/2000/svg";
    const leads = PLAN.map(([ox, oy, ax, ay]) => {
      const O = { x: ox * W, y: oy * H };
      const aim = { x: L.l + ax * L.w, y: L.t + ay * L.h };
      let A = pts[0];
      let best = Infinity;
      for (const p of pts) {
        const d = (p.x - aim.x) ** 2 + (p.y - aim.y) ** 2;
        if (d < best) [best, A] = [d, p];
      }
      const d = Math.hypot(A.x - O.x, A.y - O.y);
      // Leave the edge heading inward, arrive along the contour tangent (from the side facing the origin).
      const n = ox <= 0 ? [1, 0] : ox >= 1 ? [-1, 0] : oy <= 0 ? [0, 1] : [0, -1];
      const c1 = { x: O.x + n[0] * d * 0.6, y: O.y + n[1] * d * 0.6 };
      const k = d * 0.5;
      const ca = { x: A.x - A.tx * k, y: A.y - A.ty * k };
      const cb = { x: A.x + A.tx * k, y: A.y + A.ty * k };
      const c2 = Math.hypot(ca.x - O.x, ca.y - O.y) < Math.hypot(cb.x - O.x, cb.y - O.y) ? ca : cb;
      const p = document.createElementNS(NS, "path");
      p.setAttribute("d", `M${r2(O.x)} ${r2(O.y)}C${r2(c1.x)} ${r2(c1.y)} ${r2(c2.x)} ${r2(c2.y)} ${r2(A.x)} ${r2(A.y)}`);
      p.setAttribute("fill", "none");
      p.setAttribute("stroke", "currentColor");
      p.setAttribute("stroke-width", mob ? "1" : "1.25");
      p.setAttribute("pathLength", "1");
      p.setAttribute("stroke-dasharray", "1 1");
      p.setAttribute("stroke-dashoffset", "1");
      host.appendChild(p);
      return p;
    });
    return { leads, outlines };
  }

  /* ---------------------------------------------------------------- */
  /* Shared-element flight: one image travels between two frames.      */
  /* Built from a proxy fromTo, so it reverses with its timeline.      */
  /* ---------------------------------------------------------------- */

  private flight(tl: gsap.core.Timeline, id: string, S: Rect, T: Rect, at: number, dur: number) {
    const fl = this.q("[data-flyer]");
    const img = fl.querySelector("img") as HTMLImageElement;
    const rat = ratio(id);
    img.src = src(id);
    img.style.width = `${BASE}px`;
    img.style.height = `${BASE / rat}px`;
    const a = cover(rat, S);
    const b = cover(rat, T);
    const { W, H } = this.m;
    const p = { t: 0 };
    const render = () => {
      const R = lerpRect(S, T, p.t);
      fl.style.clipPath = `inset(${r2(R.t)}px ${r2(W - R.l - R.w)}px ${r2(H - R.t - R.h)}px ${r2(R.l)}px)`;
      applyXYS(img, lerpXYS(a, b, p.t));
    };
    tl.fromTo(fl, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, at);
    tl.fromTo(p, { t: 0 }, { t: 1, duration: dur, onUpdate: render, onStart: render, onReverseComplete: render }, at);
    tl.fromTo(fl, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.01, immediateRender: false }, at + dur);
  }

  /* ---------------------------------------------------------------- */
  /* Scene timelines (i → i+1). Explicit fromTo only, so reverse() works. */
  /* ---------------------------------------------------------------- */

  private build(i: number): gsap.core.Timeline {
    const tl = gsap.timeline({ paused: true, defaults: { ease: EASE, lazy: false } });
    const show = (el: gsap.TweenTarget, at: number, on = true) =>
      tl.fromTo(el, { autoAlpha: on ? 0 : 1 }, { autoAlpha: on ? 1 : 0, duration: 0.01, immediateRender: false }, at);
    const linesIn = (els: HTMLElement[], at: number, stagger = 0.09, dur = 1.0) =>
      els.length && tl.fromTo(els, { yPercent: 110 }, { yPercent: 0, duration: dur, ease: OUT, stagger }, at);
    const linesOut = (els: HTMLElement[], at: number, stagger = 0.035, dur = 0.6) =>
      els.length && tl.fromTo(els, { yPercent: 0 }, { yPercent: -110, duration: dur, ease: IN, stagger }, at);
    const inner = (els: HTMLElement[]) => els.map((t) => t.querySelector("[data-tile-inner]") as HTMLElement);

    const logo = this.logo;
    const { W, H } = this.m;
    const header = this.logoHeader();

    switch (i) {
      /* 00 → 02 : the film dissolves straight into About, whose background is the same film
         under a dark veil; organic curves run in from the edges and draw the logotype's outline
         where it settles, then it fills in over the rule, copy and keyframe strip.
         (01, the white VESPER scene, is no longer part of the flow: see goTo.) */
      case 0: {
        const about = this.logoAbout();
        const L = { l: about.x, t: about.y, w: about.s * BASE, h: about.s * BASE * LOGO_RATIO };
        const { leads, outlines } = this.weave(L, "about");
        const dash = (v: number) => ({ attr: { "stroke-dashoffset": v } });
        const tiles = this.qa("[data-about-tile]");

        show(this.sceneEl(2), 0);
        show(this.q("[data-header]"), 0);
        tl.fromTo(this.sceneEl(0), { autoAlpha: 1 }, { autoAlpha: 0, duration: 1.3, ease: "power2.inOut" }, 0);
        tl.fromTo(this.q("[data-about-bg]"), { opacity: 0 }, { opacity: 1, duration: 1.3, ease: "power2.inOut" }, 0);
        tl.fromTo(logo, { ...this.gs(about), opacity: 0, zIndex: 46, clipPath: "inset(0% 0% 0% 0%)" }, { ...this.gs(about), opacity: 0, zIndex: 46, clipPath: "inset(0% 0% 0% 0%)", duration: 0.01 }, 0);
        tl.fromTo(this.q("[data-logo-light]"), { opacity: 1 }, { opacity: 1, duration: 0.01 }, 0);
        tl.fromTo(this.q("[data-header]"), { color: "#ffffff" }, { color: "#ffffff", duration: 0.01 }, 0);
        tl.fromTo(leads, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, 0.35);
        tl.fromTo(leads, dash(1), { ...dash(0), duration: 1.5, stagger: 0.07 }, 0.35);
        tl.fromTo(outlines, { ...dash(1), autoAlpha: 1 }, { ...dash(0), autoAlpha: 1, duration: 1.5 }, 1.2);
        tl.fromTo(leads, dash(0), { ...dash(-1), duration: 1.1, stagger: 0.05, ease: IN, immediateRender: false }, 2.0);
        tl.fromTo(logo, { opacity: 0 }, { opacity: 1, duration: 0.9, immediateRender: false }, 2.35);
        tl.fromTo(outlines, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.6, immediateRender: false }, 2.8);
        tl.fromTo(this.q("[data-about-rule]"), { scaleX: 0 }, { scaleX: 1, duration: 1.0, ease: OUT }, 2.5);
        linesIn(this.lines(2), 2.65, 0.12);
        tl.fromTo(this.q("[data-about-band]"), { yPercent: 100 }, { yPercent: 0, duration: 1.1, ease: OUT }, 2.6);
        tl.fromTo(tiles, { yPercent: 40, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.9, ease: OUT, stagger: { amount: 0.7 } }, 2.8);
        linesIn(this.qa("[data-nav-line]"), 2.6, 0.06, 0.9);
        break;
      }

      /* 01 → 02 : a pass-through; 01 shares About's state. */
      case 1: {
        tl.to({}, { duration: 0.01 });
        break;
      }

      /* 02 → 03 : the logotype docks in the header; the film gives way to dusk on black and
         the brand book opens on its aperture. */
      /* 02 → 03 : the logotype docks in the header; Chapter 01's frames open. */
      case 2: {
        const frames = this.frames(S_POST);
        tl.fromTo(logo, this.gs(this.logoAbout()), { ...this.gs(header), duration: 1.3 }, 0);
        tl.fromTo(this.q("[data-logo-light]"), { opacity: 1 }, { opacity: 0, duration: 0.9, ease: "power2.inOut" }, 0.1);
        tl.fromTo(this.q("[data-header]"), { color: "#ffffff" }, { color: INK, duration: 0.7 }, 0.2);
        show(this.sceneEl(S_POST), 0);
        linesOut(this.lines(2), 0, 0.025, 0.6);
        tl.fromTo(frames, { autoAlpha: 1, clipPath: "inset(100% 0% 0% 0%)" }, { autoAlpha: 1, clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, stagger: 0.12 }, 0.35);
        tl.fromTo(frames.map((f) => f.querySelector("img")), { scale: 1.25 }, { scale: 1, duration: 1.5, stagger: 0.12 }, 0.35);
        linesIn(this.lines(S_POST), 0.8, 0.08);
        show(this.sceneEl(2), 1.4, false);
        break;
      }

      /* 04 → 05 : the Cyberpunk portrait becomes its own tile in the archive grid. */
      /* 04 → 05 : the neon reel lifts away frame by frame; Chapter 03's stills open beneath it. */
      case S_CYBER: {
        const out = this.frames(S_CYBER);
        const inn = this.frames(S_C3);
        tl.fromTo(logo, this.gs(header), { ...this.gs(header), duration: 0.01 }, 0);
        show(this.sceneEl(S_C3), 0.02);
        linesOut(this.lines(S_CYBER), 0, 0.03, 0.55);
        tl.fromTo(out, { clipPath: "inset(0% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.75, ease: IN, stagger: 0.05 }, 0);
        tl.fromTo(inn, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, stagger: 0.12 }, 0.55);
        tl.fromTo(this.qa("[data-cimg]", this.sceneEl(S_C3)), { scale: 1.2 }, { scale: 1, duration: 1.6, stagger: 0.12 }, 0.55);
        linesIn(this.lines(S_C3), 0.8, 0.07);
        show(this.sceneEl(S_CYBER), 0.8, false);
        break;
      }

      case S_C3: {
        const portrait = this.frame(S_C3, "last"); // last reel image (track is at its end)
        const rest = this.frames(S_C3).filter((f) => f !== portrait);
        this.centerOn(HANDOFF_TILE, 0.32, 0.42);
        const tile = this.q(`[data-tile="${HANDOFF_TILE}"]`);
        const tileImg = tile.querySelector("[data-tile-img]") as HTMLElement;
        const tiles = this.qa("[data-tile]").filter((t) => t.style.display !== "none" && t !== tile);
        const vis = tiles.filter((t) => rectOf(t).t < H);
        const hidden = tiles.filter((t) => !vis.includes(t));

        tl.fromTo(logo, this.gs(header), { ...this.gs(header), duration: 0.01 }, 0);
        show(this.sceneEl(S_ARCHIVE), 0.02);
        linesOut(this.lines(S_C3), 0, 0.03, 0.55);
        tl.fromTo(rest, { clipPath: "inset(0% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.75, ease: IN, stagger: 0.06 }, 0);
        this.flight(tl, HANDOFF_TILE, rectOf(portrait), rectOf(tileImg), 0.1, 1.3);
        tl.fromTo(portrait, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.01, immediateRender: false }, 0.11);
        tl.fromTo(inner([tile]), { autoAlpha: 0, clipPath: "inset(0% 0% 0% 0%)", y: 0 }, { autoAlpha: 1, clipPath: "inset(0% 0% 0% 0%)", y: 0, duration: 0.01 }, 1.4);
        tl.fromTo(tileImg, { autoAlpha: 1 }, { autoAlpha: 1, duration: 0.01 }, 0);
        if (vis.length)
          tl.fromTo(
            inner(vis),
            { clipPath: "inset(100% 0% 0% 0%)", y: 60, autoAlpha: 1 },
            { clipPath: "inset(0% 0% 0% 0%)", y: 0, autoAlpha: 1, duration: 1.1, stagger: 0.06 },
            0.6,
          );
        if (hidden.length)
          tl.fromTo(inner(hidden), { clipPath: "inset(100% 0% 0% 0%)", y: 0, autoAlpha: 1 }, { clipPath: "inset(0% 0% 0% 0%)", y: 0, autoAlpha: 1, duration: 0.01 }, 0.6);
        linesIn(this.qa("[data-archive-head] [data-line]"), 0.75, 0.06);
        show(this.sceneEl(S_C3), 1.42, false);
        break;
      }

      /* Archive → Brand : the frames fold away and the white brand book rises on its cover. */
      case S_ARCHIVE: {
        const brand = this.sceneEl(S_BRAND);
        const tiles = this.qa("[data-tile]").filter((t) => t.style.display !== "none");
        const vis = tiles.filter((t) => {
          const r = rectOf(t);
          return r.t < H && r.t + r.h > this.m.hh;
        });
        tl.fromTo(logo, this.gs(header), { ...this.gs(header), duration: 0.01 }, 0);
        if (vis.length)
          tl.fromTo(
            inner(vis),
            { clipPath: "inset(0% 0% 0% 0%)", y: 0 },
            { clipPath: "inset(0% 0% 100% 0%)", y: -50, duration: 0.6, ease: IN, stagger: { amount: 0.3, from: "end" } },
            0,
          );
        linesOut(this.qa("[data-archive-head] [data-line]"), 0, 0.02, 0.5);
        // The white page arrives only once the frames are gone.
        show(brand, 0.9);
        show(this.sceneEl(S_ARCHIVE), 0.92, false);
        tl.fromTo(brand.querySelector("[data-brand-bg]"), { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power2.inOut" }, 0.9);
        this.brandIn(tl, this.bpage, 0.95);
        break;
      }

      /* Brand → Process : the brand book fades; the process page opens on its title. */
      case S_BRAND: {
        const brand = this.sceneEl(S_BRAND);
        const page = this.brandPages()[this.bpage];
        show(this.sceneEl(S_PROCESS), 0);
        tl.fromTo(logo, this.gs(header), { ...this.gs(header), duration: 0.01 }, 0);
        if (page) tl.fromTo(page, { yPercent: 0, autoAlpha: 1 }, { yPercent: -14, autoAlpha: 0, duration: 0.7, ease: IN }, 0);
        tl.fromTo(this.qa("[data-line]", this.q("[data-pintro]")), { yPercent: 110 }, { yPercent: 0, duration: 1, ease: OUT, stagger: 0.07 }, 0.4);
        show(brand, 0.9, false);
        break;
      }

      /* 07 → 08 : the process steps aside; the designer's name rises along the bottom edge. */
      case S_PROCESS: {
        const proc = this.sceneEl(S_PROCESS);
        const des = this.sceneEl(S_DESIGNER);
        show(des, 0);
        tl.fromTo(proc, { yPercent: 0 }, { yPercent: -18, duration: 1.1, ease: IN }, 0);
        tl.fromTo(proc, { opacity: 1 }, { opacity: 0, duration: 0.6, ease: "power1.in" }, 0.35);
        tl.fromTo(des.querySelector("[data-dname]"), { yPercent: 100 }, { yPercent: 0, duration: 1.3, ease: OUT }, 0.55);
        linesIn(this.lines(S_DESIGNER), 0.7, 0.05);
        tl.fromTo(this.qa("[data-drow]", des), { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: EASE, stagger: 0.07 }, 0.75);
        show(proc, 1.2, false);
        tl.fromTo(proc, { yPercent: 0, opacity: 1 }, { yPercent: 0, opacity: 1, duration: 0.01, immediateRender: false }, 1.21);
        break;
      }

      /* Designer → Try on : the designer page lifts away; the mirror opens from its centre line. */
      case S_DESIGNER: {
        const des = this.sceneEl(S_DESIGNER);
        const booth = this.sceneEl(S_TRYON);
        show(booth, 0);
        tl.fromTo(des, { yPercent: 0, opacity: 1 }, { yPercent: -14, opacity: 0, duration: 0.8, ease: IN }, 0);
        tl.fromTo(booth.querySelector(".booth-stage"), { clipPath: "inset(50% 0% 50% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1, ease: EASE }, 0.45);
        linesIn(this.lines(S_TRYON), 0.6, 0.05);
        show(des, 0.8, false);
        tl.fromTo(des, { yPercent: 0, opacity: 1 }, { yPercent: 0, opacity: 1, duration: 0.01, immediateRender: false }, 0.81);
        break;
      }
    }
    return tl;
  }

  /** The campaign composition at rest (all frames shown, text in place). */
  private restCampaign(i: number) {
    gsap.set(this.frames(i), { autoAlpha: 1, clipPath: "none" });
    gsap.set(this.qa("[data-cimg]", this.sceneEl(i)), { scale: 1 });
    gsap.set(this.lines(i), { yPercent: 0 });
  }

  /* ---------------------------------------------------------------- */
  /* 03 ↔ 04 : signature glitch. Horizontal slices of both compositions,  */
  /* brief RGB separation and displacement, then a smooth settle.      */
  /* ---------------------------------------------------------------- */

  private cleanClone(el: HTMLElement) {
    const c = el.cloneNode(true) as HTMLElement;
    const strip = (n: Element) => {
      for (const a of Array.from(n.attributes)) if (a.name.startsWith("data-") || a.name === "id") n.removeAttribute(a.name);
    };
    strip(c);
    c.querySelectorAll("*").forEach(strip);
    c.querySelectorAll("button").forEach((b) => b.setAttribute("tabindex", "-1"));
    return c;
  }

  private buildGlitch(from: number, to: number): gsap.core.Timeline {
    const dir = to > from ? 1 : -1;
    const { W, H } = this.m;
    const outScene = this.sceneEl(from);
    const inScene = this.sceneEl(to);
    const layer = this.q("[data-glitch]");
    const tl = gsap.timeline({ paused: true, defaults: { lazy: false } });

    this.restCampaign(to);

    if (this.reduced) {
      tl.fromTo(inScene, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: "power1.inOut" }, 0);
      tl.fromTo(outScene, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.3, ease: "power1.inOut" }, 0);
      return tl;
    }

    // Build slices: uneven heights read as image data, not as a pattern.
    layer.innerHTML = "";
    const outComp = outScene.querySelector("[data-track]") as HTMLElement;
    const inComp = inScene.querySelector("[data-track]") as HTMLElement;
    const n = this.m.mob ? 9 : 14;
    const weights = Array.from({ length: n }, () => 0.35 + Math.random());
    const sum = weights.reduce((a, b) => a + b, 0);
    let y = 0;
    const slices = weights.map((wt) => {
      const h = Math.round((wt / sum) * H);
      const s = document.createElement("div");
      s.className = "g-slice";
      s.style.top = `${y}px`;
      s.style.height = `${h + 1}px`;
      const a = document.createElement("div");
      const b = document.createElement("div");
      for (const [holder, comp] of [
        [a, outComp],
        [b, inComp],
      ] as const) {
        Object.assign(holder.style, { top: `${-y}px`, width: `${W}px`, height: `${H}px` });
        holder.appendChild(this.cleanClone(comp));
      }
      b.style.visibility = "hidden";
      s.append(a, b);
      layer.appendChild(s);
      y += h;
      return { s, a, b };
    });

    // RGB channel offsets (SVG filter on the layer).
    const fr = this.q('[data-rgb="r"]');
    const fb = this.q('[data-rgb="b"]');
    const rgb = { o: 0 };
    const setRgb = () => {
      const d = rgb.o * (this.m.mob ? 7 : 12) * dir;
      fr?.setAttribute("dx", String(r2(d)));
      fb?.setAttribute("dx", String(r2(-d)));
      layer.style.filter = rgb.o > 0.02 ? "url(#vesper-rgb)" : "none";
    };

    const rnd = (a: number, b: number) => a + Math.random() * (b - a);
    const amp = W * (this.m.mob ? 0.08 : 0.06);

    tl.set(layer, { autoAlpha: 1 }, 0);
    tl.set(outScene, { autoAlpha: 0 }, 0.001);
    tl.fromTo(rgb, { o: 0 }, { o: 1, duration: 0.12, ease: "power2.out", onUpdate: setRgb }, 0);
    tl.to(rgb, { o: 0, duration: 0.42, ease: "power2.inOut", onUpdate: setRgb, onComplete: setRgb }, 0.3);

    slices.forEach(({ s, a, b }, i) => {
      const swap = rnd(0.12, 0.34); // recomposition moment for this band
      const sign = i % 2 === 0 ? 1 : -1;
      // Outgoing: stepped digital displacement.
      tl.to(s, { x: dir * sign * rnd(0.25, 1) * amp, duration: 0.05, ease: "steps(1)" }, rnd(0, 0.06));
      tl.to(s, { x: -dir * sign * rnd(0.1, 0.6) * amp, duration: 0.05, ease: "steps(1)" }, swap - 0.07);
      // Swap content at this band's moment.
      tl.set(a, { visibility: "hidden" }, swap);
      tl.set(b, { visibility: "visible" }, swap);
      // Incoming: arrive displaced, then settle smoothly into the layout.
      tl.fromTo(s, { x: dir * rnd(0.3, 1) * amp * -sign }, { x: 0, duration: 0.9 - swap, ease: "expo.out", immediateRender: false }, swap);
    });

    tl.set(inScene, { autoAlpha: 1 }, 0.88);
    tl.add(() => {
      gsap.set(layer, { autoAlpha: 0, filter: "none" });
      layer.innerHTML = "";
    }, 0.9);
    return tl;
  }

  /** Straight to scene `target`: the page fades under a veil in the target's tone, the target is
   *  set at rest (campaign reels and the process at their start), and the veil lifts. */
  private jump(target: number) {
    this.busy = true;
    this.setNav(target);
    this.updateAria(target);
    const veil = this.q("[data-jump]");
    const dark = target === 0 || target === 2 || DARK_SCENES.includes(target);
    gsap.set(veil, { backgroundColor: dark ? "#000" : "#fff" });
    const tl = gsap.timeline();
    if (this.reduced) tl.timeScale(4);
    tl.fromTo(veil, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.38, ease: "power2.in" });
    tl.add(() => {
      const from = this.scene;
      if (from === 0) this.hidePeek(true);
      this.aboutHint(false);
      if (this.lb.open) this.closeLightbox();
      if (this.focus.open) this.closeFocus(true);
      // Leaving the film by a jump: first the state the opening hands on (logotype, header, menu).
      if (from === 0 && target >= 2) this.build(0).progress(1).kill();
      this.applyRest(target);
      // The logotype where the target scene keeps it.
      if (target >= 2) gsap.set(this.logo, { ...this.gs(this.logoRest(target)), opacity: 1 });
      if (target >= 2) {
        // Header and logotype in the target's tone (white on the dark scenes, ink elsewhere).
        gsap.set(this.q("[data-header]"), { color: dark ? "#ffffff" : INK });
        gsap.set(this.q("[data-logo-light]"), { opacity: dark ? 1 : 0 });
      }
      if (this.isCampaign(target) && target !== S_PROCESS) this.setTrack(target, 0);
      if (target === S_PROCESS) this.resetProcess(false);
      if (target === S_BRAND) this.setBrandPage(0);
      if (target === S_ARCHIVE) this.centerRegion();
      this.scene = target;
      this.settleVisibility(target);
      if (target === 0) this.film.restart();
      if (target === 2) void this.q<HTMLVideoElement>("[data-about-video]")?.play().catch(() => {});
    });
    tl.to(veil, { autoAlpha: 0, duration: 0.6, ease: "power2.out" }, "+=0.06");
    tl.add(() => {
      this.busy = false;
      this.navEnd = performance.now();
      this.navGesture = this.gesture;
      this.arrive(target);
    }, "-=0.25");
  }

  /** Put the page into the resting state of scene i (initial load and resize). */
  private applyRest(i: number) {
    if (i === S_CYBER) {
      gsap.set(this.logo, this.gs(this.logoHeader()));
      this.restCampaign(S_CYBER);
      this.settleVisibility(S_CYBER);
      return;
    }
    if (i === S_ARCHIVE) this.ensureHandoffTile();
    const prev = i <= 2 ? 0 : i - 1; // About's state comes from 00 → 02
    const tl = i === 0 ? this.build(0).progress(0) : this.build(prev).progress(1);
    tl.kill();
    if (i > 0) this.settleVisibility(i);
    if (i === S_PROCESS) this.setTrack(S_PROCESS, this.hx[S_PROCESS]);
  }

  /* ---------------------------------------------------------------- */
  /* Navigation                                                        */
  /* ---------------------------------------------------------------- */

  goTo(target: number, opts: { speed?: number; then?: number } = {}) {
    target = Math.max(0, Math.min(LAST, target));
    // 01 (the white VESPER scene) is skipped: the film runs straight into About.
    if (target === 1) target = this.scene >= 2 ? 0 : 2;
    if (this.busy || this.archBusy || this.lb.open || target === this.scene) return;
    if (this.focus.open) this.closeFocus(true);

    const dir = target > this.scene ? 1 : -1;
    const crosses1 = Math.min(target, this.scene) < 1 && Math.max(target, this.scene) > 1;
    const steps = Math.abs(target - this.scene) - (crosses1 ? 1 : 0);
    // A jump across several scenes (header menu, keys, back to the start) skips the ones in
    // between: a short veil, and the chosen scene starts from its beginning.
    if (steps > 1 && opts.then === undefined) return this.jump(target);
    this.busy = true;
    let ts = (steps > 1 ? 1.5 + steps * 0.45 : 1) * (opts.speed ?? 1);
    if (this.reduced) ts *= 5;
    this.setNav(target);
    this.updateAria(target);

    const step = () => {
      if (this.scene === target) {
        this.busy = false;
        this.navEnd = performance.now();
      this.navGesture = this.gesture;
        this.arrive(target);
        // Film → logotype → About plays as one run; any navigation in between takes over.
        if (opts.then !== undefined) {
          const next = opts.then;
          gsap.delayedCall(this.reduced ? 0.2 : 1.1, () => {
            if (this.scene === target && !this.busy) this.goTo(next);
          });
        }
        return;
      }
      const from = this.scene;
      const to = from + dir;
      this.prepare(from, to);
      const glitch = Math.min(from, to) === S_POST;
      const tl = glitch ? this.buildGlitch(from, to) : this.build(dir > 0 ? from : to);
      // One tempo for every step: each transition is brought within MAX_STEP seconds (only sped
      // up, never stretched). The opening (film → About) and the closing logotype keep longer runs.
      const pairMin = Math.min(from, to);
      const cap = pairMin === 0 ? Infinity : pairMin === S_ARCHIVE ? 2.2 : MAX_STEP;
      const fit = Math.max(1, tl.duration() / cap);
      tl.timeScale(glitch ? Math.max(fit, ts * 0.6) : Math.max(fit, ts));
      const done = () => {
        this.scene = to;
        tl.kill();
        this.settleVisibility(to);
        step();
      };
      if (glitch || dir > 0) {
        tl.eventCallback("onComplete", done);
        tl.play(0);
      } else {
        tl.progress(1);
        tl.eventCallback("onReverseComplete", done);
        tl.reverse();
      }
    };
    step();
  }

  /** Guarantee layer visibility at rest (fast reversed chains can skip near-zero-length set tweens). */
  private settleVisibility(i: number) {
    if (i === 1) i = 2; // 01 is a pass-through that shows About
    for (let k = 0; k <= LAST; k++) gsap.set(this.sceneEl(k), { autoAlpha: k === i ? 1 : 0 });
    gsap.set(this.q("[data-header]"), { autoAlpha: i >= 2 ? 1 : 0 });
    gsap.set(this.q("[data-flyer]"), { autoAlpha: 0 });
    gsap.set(this.q("[data-glitch]"), { autoAlpha: 0 });
    if (i === S_POST) gsap.set(this.frame(S_POST, "product"), { autoAlpha: 1 });
    if (i === S_CYBER) gsap.set(this.frame(S_CYBER, "last"), { autoAlpha: 1 });
    if (i === S_C3) gsap.set(this.frame(S_C3, "last"), { autoAlpha: 1 });
    if (i === 0) gsap.set(this.logo, { opacity: 0, zIndex: 61 });
  }

  private prepare(from: number, to: number) {
    if (from === 2) this.aboutHint(false);
    if (from === 0) this.hidePeek(true);
    const pair = Math.min(from, to);
    // About's background film runs whenever About is on screen, including its transitions.
    if (Math.max(from, to) >= 1 && Math.min(from, to) <= 2) void this.q<HTMLVideoElement>("[data-about-video]")?.play().catch(() => {});
    // The process page is entered from the top (line undrawn) coming from the Outro,
    // and from the bottom (fully drawn) coming back from the Designer.
    if (to === S_PROCESS && from < S_PROCESS) this.resetProcess(false);
    if (to === S_PROCESS && from > S_PROCESS) this.resetProcess(true);
    // Each campaign is entered/left at the reel end that faces the neighbouring scene:
    // About ↔ start of Post-Apocalypse, Post end ↔ Cyber start, Cyber end ↔ Archive.
    // About ↔ the top of the brand book; its end ↔ the start of Chapter 01.
    if (pair === 2) this.setTrack(S_POST, 0);
    // The brand book opens on its first page from the Outro, on its last coming back from Process.
    // The brand always opens on its cover; the book itself waits behind the pictogram.
    if (to === S_BRAND) this.setBrandPage(0, false);
    if (pair === S_POST) {
      this.setTrack(S_POST, Infinity);
      this.setTrack(S_CYBER, 0);
    }
    if (pair === S_CYBER) {
      this.setTrack(S_CYBER, Infinity);
      this.setTrack(S_C3, 0);
    }
    if (pair === S_C3) {
      this.setTrack(S_C3, Infinity);
      // The reel ↔ tile hand-off needs its tile laid out at the top of the archive.
      this.ensureHandoffTile();
      this.centerOn(HANDOFF_TILE, 0.32, 0.42);
    }
    if (from === 1 && to === 0) this.film.restart();
  }

  /* ---------------------------------------------------------------- */
  /* Campaign reels: the composition, then a vertical run of images.     */
  /* Vertical wheel / touch / keys move the reel; the scene changes only */
  /* from a reel end, with a fresh gesture.                              */
  /* ---------------------------------------------------------------- */

  private isCampaign(i = this.scene) {
    return i === S_POST || i === S_CYBER || i === S_C3 || i === S_PROCESS;
  }
  private track(i: number) {
    return this.q(`[data-scene="${i}"] [data-track]`);
  }
  private trackMax(i: number) {
    return Math.max(0, this.track(i).scrollHeight - this.m.H);
  }
  private setTrack(i: number, x: number, dur = 0) {
    const max = this.trackMax(i);
    x = Math.max(0, Math.min(max, x));
    this.hx[i] = x;
    const t = this.track(i);
    const bar = this.q(`[data-scene="${i}"] [data-hbar]`);
    const p = max ? x / max : 0;
    if (dur === 0) {
      gsap.killTweensOf(bar ? [t, bar] : t);
      gsap.set(t, { y: -x });
      if (bar) gsap.set(bar, { scaleY: p });
    } else {
      gsap.to(t, { y: -x, duration: dur, ease: "power3.out", overwrite: true });
      if (bar) gsap.to(bar, { scaleY: p, duration: dur, ease: "power3.out", overwrite: true });
    }
  }

  /** d > 0 moves forward. */
  private reelDelta(d: number, wheel: boolean) {
    const i = this.scene;
    if (!this.isCampaign(i) || this.busy || this.lb.open) return;
    const now = performance.now();
    if (wheel && this.gesture === this.navGesture && now - this.navEnd < 1500) return; // momentum from the previous scene
    const dir = Math.sign(d);
    if (!dir) return;
    const max = this.trackMax(i);
    const cur = this.hx[i];
    const atEdge = dir > 0 ? cur >= max - 1 : cur <= 1;
    if (atEdge) {
      if (this.edge.dir !== dir) this.edge = { armed: false, acc: 0, dir };
      if (!this.edge.armed) {
        if (wheel ? this.gesture !== this.reachGesture : this.pressAtEdge === dir) this.edge.armed = true;
        else return;
      }
      this.edge.acc += Math.abs(d);
      if (this.edge.acc > (wheel ? 40 : 60) && (wheel ? this.wheelOk() : !this.busy)) {
        this.edge = { armed: false, acc: 0, dir: 0 };
        if (dir > 0) this.next();
        else this.prev();
      }
      return;
    }
    this.edge = { armed: false, acc: 0, dir: 0 };
    if (wheel) this.reachGesture = this.gesture; // the swipe that reaches the end does not also leave
    this.setTrack(i, cur + d * (wheel ? 1.15 : 1.8), this.reduced ? 0 : 0.9);
  }

  /** Keyboard step through a reel; returns true when it consumed the key. */
  private reelKey(dir: 1 | -1) {
    const i = this.scene;
    if (!this.isCampaign(i)) return false;
    const max = this.trackMax(i);
    const cur = this.hx[i];
    if ((dir > 0 && cur >= max - 1) || (dir < 0 && cur <= 1)) return false;
    this.setTrack(i, cur + dir * this.m.H * 0.6, this.reduced ? 0 : 1);
    return true;
  }

  private arrive(i: number) {
    // The cursor's label belongs to the scene it was set in (e.g. "skip" over the film):
    // clear it on arrival rather than wait for the pointer to move.
    this.resetCursor();
    this.aboutHint(i === 2);
    this.armAbout();
    if (i === S_TRYON) void this.booth?.start();
    else this.booth?.stop();
    if (this.isCampaign(i)) {
      // Entry transitions clip the frames; drop that once settled so the spec captions under them show.
      gsap.set(this.qa("[data-cframe]", this.sceneEl(i)), { clearProps: "clipPath" });
      this.armReveals(i);
    }
    if (i !== 0) this.film.pause();
    if (i === S_ARCHIVE) this.resetTravel();
    if (i !== 2) this.q<HTMLVideoElement>("[data-about-video]")?.pause();
    if (i === 1 && !this.reduced) {
      gsap.fromTo(
        this.q("[data-logo-sheen]"),
        { backgroundPosition: "120% 0", opacity: 1 },
        { backgroundPosition: "-20% 0", opacity: 1, duration: 2.4, ease: "power2.inOut", onComplete: () => void gsap.set(this.q("[data-logo-sheen]"), { opacity: 0 }) },
      );
    }
  }

  private next() {
    if (this.scene === S_BRAND && this.brandStep(1)) return;
    this.goTo(this.scene + 1);
  }
  private prev() {
    if (this.scene === S_BRAND && this.brandStep(-1)) return;
    this.goTo(this.scene - 1);
  }

  /** Wheel gestures are accepted only as fresh gestures, so momentum never skips a scene. */
  private wheelOk() {
    const now = performance.now();
    if (this.busy || this.archBusy || this.focus.open) return false;
    // The swipe (and its momentum) that brought this scene does not also leave it; a new one does.
    if (this.gesture === this.navGesture) return false;
    return now - this.navEnd > 250;
  }

  private updateAria(active = this.scene) {
    for (let i = 0; i <= LAST; i++) {
      const el = this.sceneEl(i);
      const on = i === active;
      el.toggleAttribute("inert", !on);
      el.setAttribute("aria-hidden", on ? "false" : "true");
    }
    // Over the film the header is hidden until the pointer brings it up, and then it must work.
    this.q("[data-header]").toggleAttribute("inert", active === 1);
    this.q("[data-live]").textContent = `Scene ${String(active).padStart(2, "0")}: ${SCENES[active].name}`;
  }

  /**
   * About's keyframe strip follows the background film: the frame for the current moment
   * sits under the centre line and is lit. The strip holds three copies of the keyframes and
   * runs on the middle one, so the jump when the film loops is invisible.
   */
  private stripTick = () => {
    const v = this.q<HTMLVideoElement>("[data-about-video]");
    const strip = this.q("[data-about-strip]");
    if (!v || !strip || v.paused) return;
    const tiles = strip.children;
    const n = tiles.length / 3;
    const first = tiles[0] as HTMLElement;
    if (!first || !v.duration) return;
    const step = (tiles[1] as HTMLElement).offsetLeft - first.offsetLeft;
    const t = (v.currentTime / v.duration) * n; // position in frames
    const cur = Math.min(n - 1, Math.floor(t));
    gsap.set(strip, { x: this.m.W / 2 - (n + t) * step });
    // Timecode at 24 fps, under the playhead and at the left; the length on the right.
    const tc = (x: number) => [Math.floor(x / 60), Math.floor(x % 60), Math.floor((x % 1) * 24)].map((n) => String(n).padStart(2, "0")).join(":");
    const now = tc(v.currentTime);
    if (now !== this.stripTc) {
      this.stripTc = now;
      this.q("[data-about-time]").textContent = now;
      this.q("[data-about-timecode]").textContent = now;
      if (this.stripSec < 0) {
        this.stripSec = 0;
        this.q("[data-about-length]").textContent = tc(v.duration);
      }
    }
    if (cur !== this.stripCur) {
      this.stripCur = cur;
      for (let k = 0; k < tiles.length; k++) tiles[k].classList.toggle("is-on", k % n === cur);
    }
  };
  private stripCur = -1;
  private stripSec = -1;
  private stripTc = "";

  /* ---------------------------------------------------------------- */
  /* Chapters: images rise into view as the reel scrolls               */
  /* ---------------------------------------------------------------- */

  /**
   * Off-screen images wait closed, like a lens: a slit of nothing, out of focus. When they
   * scroll into view the slit opens across, the lens opens up to the full frame, focus pulls
   * in and a band of amber light crosses the glass (the gradient lens).
   */
  private armReveals(i: number) {
    if (this.reduced) return;
    const H = this.m.H;
    this.qa("[data-cframe]", this.sceneEl(i)).forEach((f) => {
      const r = f.getBoundingClientRect();
      if (r.top < H && r.bottom > this.m.hh) return; // already on screen
      const img = f.querySelector("[data-cimg]") as HTMLElement;
      gsap.set(img, { clipPath: "ellipse(0% 0% at 50% 50%)", scale: 1.16, filter: "blur(14px)" });
      gsap.set(f, { "--sheen": "-60%" });
      gsap.set(f.querySelector("[data-cframe-inner]"), { backgroundColor: "transparent" }); // no empty grey box before the lens opens
      f.dataset.pending = "";
    });
  }
  private revealTick = () => {
    if (!this.isCampaign()) return;
    const H = this.m.H;
    const frames = this.qa("[data-cframe]", this.sceneEl(this.scene));
    for (const f of frames) {
      const r = f.getBoundingClientRect();
      if (r.bottom < 0 || r.top > H) continue;
      // Depth: each image drifts inside its frame as it travels through the viewport.
      const p = (r.top + r.height / 2 - H / 2) / H;
      (f.querySelector("[data-cimg]") as HTMLElement).style.translate = `0 ${(-p * 5).toFixed(2)}%`;
      if (!("pending" in f.dataset) || this.busy || r.top > H * 0.97 || r.bottom < H * 0.03) continue;
      delete f.dataset.pending;
      const img = f.querySelector("[data-cimg]") as HTMLElement;
      const tl = gsap.timeline({ onComplete: () => void gsap.set([img, f.querySelector("[data-cframe-inner]")], { clearProps: "clipPath,filter,backgroundColor" }) });
      // Quick: the whole lens opens in about 0.7 s.
      tl.to(img, { clipPath: "ellipse(70% 3% at 50% 50%)", duration: 0.18, ease: "power3.out" }, 0);
      tl.to(img, { clipPath: "ellipse(80% 80% at 50% 50%)", duration: 0.45, ease: EASE }, 0.12);
      tl.to(img, { filter: "blur(0px)", duration: 0.5, ease: "power2.out" }, 0.05);
      tl.to(img, { scale: 1, duration: 0.7, ease: EASE }, 0);
      tl.fromTo(f, { "--sheen": "-60%" }, { "--sheen": "160%", duration: 0.6, ease: "power2.inOut" }, 0.2);
    }
  };

  /* ---------------------------------------------------------------- */
  /* Archive: an endless canvas                                        */
  /* ---------------------------------------------------------------- */

  private place = new Map<string, { x: number; y: number; w: number; h: number }>();
  private region = { w: 1, h: 1 };
  /** Points the camera at the middle of the scattered region. */
  private centerRegion() {
    const S = this.q("[data-archive-scroll]");
    const x = this.region.w / 2 - S.clientWidth / 2;
    const y = this.region.h / 2 - S.clientHeight / 2;
    this.cam = { x, y, tx: x, ty: y };
    if (this.mode === "grid") {
      const L = this.camLimits();
      this.cam = { x: L.x, y: L.top, tx: L.x, ty: L.top };
    }
    this.drag.vx = this.drag.vy = 0;
    this.applyCanvas();
  }
  private plane = { w: 1, h: 1, pad: 0 };
  private cam = { x: 0, y: 0, tx: 0, ty: 0 };
  private drag = { on: false, moved: false, x: 0, y: 0, vx: 0, vy: 0, t: 0 };

  /** Frames scattered over a jittered grid that tiles the plane; sizes vary, a few run large. */
  private scatter(ids: string[]) {
    const W = this.m.W;
    const H = this.q("[data-archive-scroll]").clientHeight || this.m.H - this.m.hh;
    const k = Math.max(0.55, W / 1440);
    const pad = 380 * k;
    const cell = 330 * k;
    const n = ids.length;
    // Frames fill a region sized to their number (never smaller than most of the screen);
    // the plane that repeats is at least a screen plus a margin, so the wrap stays off screen.
    const cols = Math.max(2, Math.round(Math.sqrt(n * 1.8)));
    const rows = Math.ceil(n / cols);
    const cw = Math.max(cell, (W * 0.92) / cols);
    const ch = Math.max(cell, (H * 0.82) / rows);
    this.region = { w: cols * cw, h: rows * ch };
    // Deterministic pseudo-random per frame, so the layout is stable between visits.
    const rnd = (id: string, salt: number) => {
      let h = 2166136261 ^ salt;
      for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
      return ((h >>> 0) % 1000) / 1000;
    };
    const order = ids.slice().sort((a, b) => rnd(a, 7) - rnd(b, 7));
    const out = new Map<string, { x: number; y: number; w: number; h: number }>();
    order.forEach((id, i) => {
      const c = i % cols;
      const r = Math.floor(i / cols);
      const big = rnd(id, 3) > 0.86;
      // Each frame stays inside its own cell (less a margin), so nothing overlaps.
      const gap = 28 * k;
      let w = (big ? 240 + rnd(id, 5) * 60 : 90 + rnd(id, 5) * 110) * k;
      w = Math.min(w, cw - gap, (ch - gap - 40 * k) * ratio(id));
      const h = w / ratio(id);
      const x = c * cw + rnd(id, 11) * Math.max(0, cw - gap - w);
      const y = r * ch + rnd(id, 13) * Math.max(0, ch - gap - 40 * k - h);
      out.set(id, { x, y, w, h });
    });
    return { out, w: Math.max(cols * cw + cell, W + 2 * pad), h: Math.max(rows * ch + cell, H + 2 * pad), pad };
  }

  /**
   * Sorted mode: one long page read top to bottom. Each row holds one to three frames at
   * free sizes, sides and heights; rows never share space, so nothing overlaps.
   */
  private sheet(ids: string[]) {
    const W = this.m.W;
    const H = this.q("[data-archive-scroll]").clientHeight || this.m.H - this.m.hh;
    const k = Math.max(0.55, W / 1440);
    const content = W - 2 * this.m.margin;
    const gap = 36 * k;
    const cap = 44 * k;
    const rnd = (id: string, salt: number) => {
      let h = 2166136261 ^ salt;
      for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
      return ((h >>> 0) % 1000) / 1000;
    };
    const out = new Map<string, { x: number; y: number; w: number; h: number }>();
    const PATTERN = [3, 4, 2, 4, 3, 4];
    let y = 0;
    let i = 0;
    let row = 0;
    while (i < ids.length) {
      const n = Math.min(PATTERN[row % PATTERN.length], ids.length - i);
      const group = ids.slice(i, i + n);
      const share = n <= 2 ? [0.17, 0.26] : n === 3 ? [0.12, 0.19] : [0.1, 0.15];
      const ws = group.map((id) => {
        let w = content * (share[0] + rnd(id, 21) * (share[1] - share[0]));
        if (w / ratio(id) > H * 0.42) w = H * 0.42 * ratio(id); // tall frames stay well within a screen
        return w;
      });
      // Spread the leftover width into uneven gaps, so the row sits freely across the page.
      const free = Math.max(0, content - ws.reduce((a, b) => a + b, 0) - gap * (n - 1));
      const cuts = group.map((id) => 0.2 + rnd(id, 23));
      cuts.push(0.2 + rnd(group[0], 29));
      const sum = cuts.reduce((a, b) => a + b, 0);
      let x = (free * cuts[0]) / sum;
      let rowH = 0;
      group.forEach((id, j) => {
        const w = ws[j];
        const h = w / ratio(id);
        const dy = rnd(id, 31) * H * 0.08;
        out.set(id, { x, y: y + dy, w, h });
        rowH = Math.max(rowH, dy + h + cap);
        x += w + gap + (free * cuts[j + 1]) / sum;
      });
      y += rowH + gap * 0.9;
      i += n;
      row += 1;
    }
    this.region = { w: content, h: y };
    return { out, w: W, h: Math.max(y, H), pad: 0 };
  }

  private computeLayout() {
    const ids = this.visibleIds();
    return { ids, ...(this.mode === "grid" ? this.sheet(ids) : this.scatter(ids)) };
  }

  private layoutArchive() {
    const { ids, out, w, h, pad } = this.computeLayout();
    this.place = out;
    this.plane = { w, h, pad };
    this.q("[data-archive-scroll]").classList.toggle("is-grid", this.mode === "grid");
    for (const id of ARCHIVE_ORDER) {
      const el = this.q(`[data-tile="${id}"]`);
      const p = out.get(id);
      if (!p) {
        el.style.display = "none";
        continue;
      }
      el.style.display = "block";
      el.style.left = `${r2(p.x)}px`;
      el.style.top = `${r2(p.y)}px`;
      el.style.width = `${r2(p.w)}px`;
    }
    const hint = this.q("[data-archive-hint]");
    if (hint) hint.textContent = this.mode === "grid" ? "Scroll to explore" : "Drag to explore";
    const count = this.q("[data-archive-count]");
    if (count) count.textContent = String(ids.length).padStart(2, "0");
    this.applyCanvas();
  }

  /** Places every frame at its wrapped position around the camera (the plane repeats). */
  private applyCanvas() {
    const { w, h, pad } = this.plane;
    const mod = (v: number, m: number) => ((v % m) + m) % m;
    const flat = this.mode === "grid"; // the sorted page has a top and a bottom: no wrapping
    this.place.forEach((p, id) => {
      const el = this.q(`[data-tile="${id}"]`);
      const sx = flat ? p.x - this.cam.x : mod(p.x - this.cam.x + pad, w) - pad;
      const sy = flat ? p.y - this.cam.y : mod(p.y - this.cam.y + pad, h) - pad;
      el.style.translate = `${r2(sx - p.x)}px ${r2(sy - p.y)}px`;
    });
  }

  /** Moves the camera so frame `id` sits at the given point of the canvas (default: centre). */
  private centerOn(id: string, fx = 0.5, fy = 0.45) {
    const p = this.place.get(id);
    if (!p) return;
    const S = this.q("[data-archive-scroll]");
    const x = p.x + p.w / 2 - S.clientWidth * fx;
    const y = p.y + p.h / 2 - S.clientHeight * fy;
    this.cam = { x, y, tx: x, ty: y };
    if (this.mode === "grid") {
      const L = this.camLimits();
      const cy = Math.max(L.top, Math.min(L.bottom, y));
      this.cam = { x: L.x, y: cy, tx: L.x, ty: cy };
    }
    this.applyCanvas();
  }

  /**
   * Scrolling on through the archive carries the visit forward: downward travel fills the
   * meter under "Next — Outro" (in grid mode, only once the end of the page is reached) and,
   * when it is full, the archive runs on into the Outro.
   */
  private travel = 0; // > 0: on towards the Outro; < 0: back towards Chapter 03
  private archTravel(dy: number) {
    if (this.scene !== S_ARCHIVE || this.busy || this.archBusy) return;
    let d = dy * 1.6;
    if (this.mode === "grid") {
      // Sorted mode: only travel past the ends of the page counts.
      const L = this.camLimits();
      if (this.cam.ty < L.bottom - 2 && d > 0) d = 0;
      if (this.cam.ty > L.top + 2 && d < 0) d = 0;
    }
    // Changing direction starts the other meter afresh.
    if (Math.sign(d) && Math.sign(d) !== Math.sign(this.travel)) this.travel = 0;
    const fwd = this.mode === "grid" ? this.m.H * 0.5 : this.m.H * 1.4;
    const back = this.mode === "grid" ? this.m.H * 0.4 : this.m.H * 0.9;
    this.travel = Math.max(-back, Math.min(fwd, this.travel + d));
    const pf = Math.max(0, this.travel) / fwd;
    const pb = Math.max(0, -this.travel) / back;
    gsap.to(this.q("[data-arch-meter]"), { scaleX: pf, duration: 0.4, ease: "power2.out", overwrite: true });
    gsap.to(this.q("[data-arch-meter-back]"), { scaleX: pb, duration: 0.4, ease: "power2.out", overwrite: true });
    if ((pf >= 1 || pb >= 1) && this.wheelOk()) {
      this.travel = 0;
      if (pf >= 1) this.next();
      else this.prev();
    }
  }
  private resetTravel() {
    this.travel = 0;
    gsap.set([this.q("[data-arch-meter]"), this.q("[data-arch-meter-back]")], { scaleX: 0 });
  }

  /** Sorted mode scrolls vertically only, between the top of the page and its end. */
  private camLimits() {
    const S = this.q("[data-archive-scroll]");
    const k = Math.max(0.55, this.m.W / 1440);
    const top = -150 * k;
    const bottom = Math.max(top, this.region.h - S.clientHeight + 190 * k);
    return { x: -this.m.margin, top, bottom };
  }
  private clampCam() {
    if (this.mode !== "grid") return;
    const L = this.camLimits();
    const c = this.cam;
    c.tx = c.x = L.x;
    c.ty = Math.max(L.top, Math.min(L.bottom, c.ty));
  }

  private canvasTick = () => {
    if (this.focus.open || this.sceneEl(S_ARCHIVE).style.visibility === "hidden") return;
    const c = this.cam;
    if (!this.drag.on) {
      c.tx += this.drag.vx;
      c.ty += this.drag.vy;
      this.drag.vx *= 0.92;
      this.drag.vy *= 0.92;
    }
    if (this.mode === "grid" && !this.archBusy) this.clampCam();
    const dx = c.tx - c.x;
    const dy = c.ty - c.y;
    if (Math.abs(dx) < 0.05 && Math.abs(dy) < 0.05) return;
    c.x += dx * (this.reduced ? 1 : 0.16);
    c.y += dy * (this.reduced ? 1 : 0.16);
    this.applyCanvas();
  };

  private bindCanvas() {
    const el = this.q("[data-archive-scroll]");
    this.listen(el, "pointerdown", (e: PointerEvent) => {
      if (e.button !== 0 || this.focus.open || this.busy) return;
      this.drag = { on: true, moved: false, x: e.clientX, y: e.clientY, vx: 0, vy: 0, t: performance.now() };
      el.classList.add("is-dragging");
    });
    this.listen(window, "pointermove", (e: PointerEvent) => {
      const d = this.drag;
      if (!d.on) return;
      const mx = e.clientX - d.x;
      const my = e.clientY - d.y;
      if (!d.moved && Math.hypot(mx, my) > 6) d.moved = true;
      d.x = e.clientX;
      d.y = e.clientY;
      this.cam.tx -= mx;
      this.cam.ty -= my;
      d.vx = -mx * 0.9;
      d.vy = -my * 0.9;
    });
    this.listen(window, "pointerup", () => {
      if (!this.drag.on) return;
      this.drag.on = false;
      el.classList.remove("is-dragging");
    });
    // Wheel and trackpad pan the canvas in both directions.
    this.listen(
      el,
      "wheel",
      (e: WheelEvent) => {
        e.preventDefault();
        if (this.focus.open) return;
        // One notch travels further, so the archive takes fewer scrolls to cross.
        const boost = e.deltaMode === 1 ? 40 : 1;
        const dy = e.deltaY * boost;
        this.cam.tx += e.deltaX * boost * 2.6;
        this.cam.ty += dy * 2.6;
        this.archTravel(dy);
      },
      { passive: false },
    );
  }

  /* ---------------------------------------------------------------- */
  /* Chapters: image detail view                                       */
  /* ---------------------------------------------------------------- */

  private lbTarget(id: string): Rect {
    const S = rectOf(this.q("[data-lb-stage]"));
    const r = ratio(id);
    let w = S.w;
    let h = w / r;
    if (h > S.h) {
      h = S.h;
      w = h * r;
    }
    return { l: this.m.mob ? S.l + (S.w - w) / 2 : S.l, t: S.t + (S.h - h) / 2, w, h };
  }
  private lbFill(id: string) {
    const m = MEDIA_BY_ID[id];
    const { list } = this.lb;
    this.q("[data-lb-index]").textContent = `${String(list.indexOf(id) + 1).padStart(2, "0")} / ${String(list.length).padStart(2, "0")}`;
    this.q("[data-lb-cat]").textContent = m.world === "shared" ? CATEGORY_LABEL[m.cat] : `${CATEGORY_LABEL[m.cat]} — ${WORLD_LABEL[m.world]}`;
    this.q("[data-lb-title]").textContent = m.title;
    this.q("[data-lb-desc]").textContent = m.desc;
    const img = this.q("[data-lb-img] img") as HTMLImageElement;
    img.src = src(id);
    img.alt = m.title;
  }
  private box(r: Rect) {
    return { left: r.l, top: r.t, width: r.w, height: r.h };
  }

  /** Opens a chapter image: it grows from its place into the detail view. */
  openLightbox(scene: number, frame: HTMLElement) {
    if (this.busy || this.lb.open || this.scene !== scene) return;
    this.busy = true;
    const frames = this.qa("[data-cframe]", this.sceneEl(scene));
    this.lb = { open: true, frames, list: frames.map((f) => f.dataset.media!), idx: frames.indexOf(frame) };
    this.resetCursor();
    const id = this.lb.list[this.lb.idx];
    this.lbFill(id);
    const box = this.q("[data-lb-img]");
    const from = rectOf(frame);
    gsap.set(this.q("[data-lb]"), { autoAlpha: 1 });
    gsap.set(box, { ...this.box(from), clipPath: "inset(0% 0% 0% 0%)" });
    gsap.set(frame, { autoAlpha: 0 });
    const tl = gsap.timeline({ defaults: { ease: EASE }, onComplete: () => void (this.busy = false) });
    if (this.reduced) tl.timeScale(5);
    tl.fromTo(this.q("[data-lb-bg]"), { opacity: 0 }, { opacity: 1, duration: 0.7, ease: "power2.inOut" }, 0);
    tl.to(box, { ...this.box(this.lbTarget(id)), duration: 1.15 }, 0.05);
    tl.fromTo(this.qa("[data-lb] [data-line]"), { yPercent: 110 }, { yPercent: 0, duration: 1, ease: OUT, stagger: 0.06 }, 0.55);
    // Keyboard focus moves into the dialog without drawing a ring for pointer users.
    (this.q("[data-lb-close]") as HTMLButtonElement).focus({ preventScroll: true, focusVisible: false } as FocusOptions);
  }

  closeLightbox() {
    if (!this.lb.open || this.busy) return;
    this.busy = true;
    const frame = this.lb.frames[this.lb.idx];
    const box = this.q("[data-lb-img]");
    // Bring the frame into view behind the overlay, so the image can land on it.
    if (this.isCampaign()) {
      const r = rectOf(frame);
      if (r.t < this.m.hh || r.t + r.h > this.m.H) this.setTrack(this.scene, this.hx[this.scene] + r.t - (this.m.H - r.h) / 2);
    }
    this.lb.frames.forEach((f) => gsap.set(f, { autoAlpha: f === frame ? 0 : 1 }));
    const tl = gsap.timeline({
      defaults: { ease: EASE },
      onComplete: () => {
        gsap.set(frame, { autoAlpha: 1 });
        gsap.set(this.q("[data-lb]"), { autoAlpha: 0 });
        this.lb.open = false;
        this.busy = false;
      },
    });
    if (this.reduced) tl.timeScale(5);
    tl.to(this.qa("[data-lb] [data-line]"), { yPercent: -110, duration: 0.5, ease: IN, stagger: 0.02 }, 0);
    tl.to(box, { ...this.box(rectOf(frame)), duration: 1.05 }, 0.1);
    tl.to(this.q("[data-lb-bg]"), { opacity: 0, duration: 0.6, ease: "power2.inOut" }, 0.55);
  }

  stepLightbox(dir: 1 | -1) {
    if (!this.lb.open || this.busy) return;
    this.busy = true;
    const n = this.lb.list.length;
    this.lb.idx = (this.lb.idx + dir + n) % n;
    const id = this.lb.list[this.lb.idx];
    const box = this.q("[data-lb-img]");
    const info = this.qa("[data-lb] [data-line]").filter((l) => l.querySelector("[data-lb-index],[data-lb-cat],[data-lb-title],[data-lb-desc]"));
    const tl = gsap.timeline({ defaults: { ease: EASE }, onComplete: () => void (this.busy = false) });
    if (this.reduced) tl.timeScale(5);
    tl.to(box, { clipPath: dir > 0 ? "inset(0% 100% 0% 0%)" : "inset(0% 0% 0% 100%)", duration: 0.6, ease: IN }, 0);
    tl.to(info, { yPercent: -110 * dir, duration: 0.45, ease: IN, stagger: 0.03 }, 0);
    tl.add(() => {
      this.lbFill(id);
      gsap.set(box, this.box(this.lbTarget(id)));
    }, 0.62);
    tl.fromTo(box, { clipPath: dir > 0 ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.95, immediateRender: false }, 0.64);
    tl.fromTo(info, { yPercent: 110 * dir }, { yPercent: 0, duration: 0.85, ease: OUT, stagger: 0.06, immediateRender: false }, 0.7);
  }

  /* ---------------------------------------------------------------- */
  /* Header clocks                                                     */
  /* ---------------------------------------------------------------- */

  private clockTimer = 0;
  private startClocks() {
    const els = this.qa("[data-clock]");
    const fmt = els.map((el) => new Intl.DateTimeFormat("en-US", { timeZone: el.dataset.clock, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true }));
    const tick = () => els.forEach((el, i) => (el.textContent = fmt[i].format(new Date()).replace(" ", " / ")));
    tick();
    this.clockTimer = window.setInterval(tick, 1000);
  }

  /* ---------------------------------------------------------------- */
  /* Cursor                                                            */
  /* ---------------------------------------------------------------- */

  /** Back to the plain dot and ring (e.g. when a detail view opens under a still pointer). */
  private resetCursor() {
    const c = this.q("[data-cursor]");
    if (!c) return;
    c.classList.remove("is-view", "is-link", "is-wide");
    c.dataset.label = "";
    (c.querySelector(".cursor-label") as HTMLElement).textContent = "";
  }
  private initCursor() {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const c = this.q("[data-cursor]");
    if (!c) return;
    document.documentElement.classList.add("has-cursor");
    // The dot is on the pointer; the ring follows a beat behind.
    const dot = c.querySelector(".cursor-dot");
    const ring = c.querySelector(".cursor-ring");
    const dX = gsap.quickTo(dot, "x", { duration: 0.06, ease: "none" });
    const dY = gsap.quickTo(dot, "y", { duration: 0.06, ease: "none" });
    const rX = gsap.quickTo(ring, "x", { duration: 0.45, ease: "power3.out" });
    const rY = gsap.quickTo(ring, "y", { duration: 0.45, ease: "power3.out" });
    const w = window;
    this.listen(w, "pointermove", (e: PointerEvent) => {
      dX(e.clientX);
      dY(e.clientY);
      rX(e.clientX);
      rY(e.clientY);
      gsap.killTweensOf(c, "opacity");
      gsap.set(c, { opacity: 1 });
      const t = e.target as Element | null;
      const view = !!t?.closest("[data-cframe], [data-tile], [data-about-tile]") && !this.lb.open && !this.focus.open;
      const canvas = !view && !!t?.closest("[data-canvas]") && !this.focus.open;
      const pan = this.mode === "grid" ? "Scroll" : "Drag";
      const seek = !!t?.closest("[data-about-tile]");
      // Over the opening film: say that a scroll skips it. In a detail view, empty space closes it.
      const skip = this.scene === 0 && !this.busy && !t?.closest("[data-header]");
      const close = (this.lb.open || this.focus.open) && !!t?.closest("[data-lb], [data-focus]") && !this.onDetailContent(t);
      const label = this.drag.on ? pan : skip ? "Scroll or click to skip" : close ? "Close" : seek ? "Play" : view ? "View" : canvas ? pan : "";
      if (c.dataset.label !== label) {
        c.dataset.label = label;
        (c.querySelector(".cursor-label") as HTMLElement).textContent = label;
      }
      c.classList.toggle("is-view", view || canvas || this.drag.on || skip || close);
      c.classList.toggle("is-wide", skip);
      c.classList.toggle("is-link", !view && !canvas && !this.drag.on && !!t?.closest("button, a"));
    });
    this.listen(document.documentElement, "pointerleave", () => gsap.set(c, { opacity: 0 }));
    this.listen(w, "pointerdown", () => c.classList.add("is-down"));
    this.listen(w, "pointerup", () => c.classList.remove("is-down"));
  }

  /* ---------------------------------------------------------------- */
  /* Process: one continuous page. A fluid line runs down through the   */
  /* five stages, drawn as far as the page has scrolled; each stage    */
  /* opens when the line reaches its node.                             */
  /* ---------------------------------------------------------------- */

  private pline = { len: 0, samples: [] as { y: number; l: number }[], nodes: [] as number[], shown: [] as boolean[], drawn: 0 };
  private ptls: gsap.core.Timeline[] = [];

  /** Builds the line's path through every stage node (track coordinates). */
  private layoutLine() {
    const sec = this.sceneEl(S_PROCESS);
    const path = sec?.querySelector("[data-pline] path") as SVGPathElement | null;
    if (!path) return;
    const t = this.track(S_PROCESS);
    const tr = t.getBoundingClientRect();
    const W = this.m.W;
    const H = this.m.H;
    const nodes = this.qa("[data-pnode]", sec).map((n) => {
      const r = n.getBoundingClientRect();
      return { x: r.left + r.width / 2 - tr.left, y: r.top + r.height / 2 - tr.top };
    });
    if (!nodes.length) return;
    // Anchors: from under the intro copy, through each node, down to the closing line.
    const lead = this.q("[data-pintro] p").getBoundingClientRect();
    const pts: { x: number; y: number }[] = [{ x: lead.left + 6, y: lead.bottom - tr.top + 36 }];
    nodes.forEach((n, i) => {
      const a = pts[pts.length - 1];
      // A loose swing between anchors: the line overshoots across the page before settling on the node.
      const side = i % 2 === 0 ? 1 : -1;
      pts.push({ x: (a.x + n.x) / 2 + side * W * 0.16, y: a.y + (n.y - a.y) * 0.5 });
      pts.push(n);
    });
    const last = nodes[nodes.length - 1];
    const end = t.scrollHeight - H * 0.14;
    pts.push({ x: W * 0.62, y: last.y + (end - last.y) * 0.6 });
    pts.push({ x: W * 0.5, y: end });
    // Catmull–Rom through the anchors, as cubic Béziers.
    let d = `M${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(pts.length - 1, i + 2)];
      const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
      const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
      d += ` C${c1.x.toFixed(1)} ${c1.y.toFixed(1)} ${c2.x.toFixed(1)} ${c2.y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
    }
    path.setAttribute("d", d);
    const len = path.getTotalLength();
    // Length reached by each depth, sampled once (the path always moves down overall).
    const samples: { y: number; l: number }[] = [];
    let maxY = -Infinity;
    for (let l = 0; l <= len; l += 6) {
      const y = path.getPointAtLength(l).y;
      if (y > maxY) {
        maxY = y;
        samples.push({ y, l });
      }
    }
    samples.push({ y: Infinity, l: len });
    this.pline.len = len;
    this.pline.samples = samples;
    this.pline.nodes = nodes.map((n) => n.y);
    if (this.pline.shown.length !== nodes.length) this.pline.shown = nodes.map(() => false);
  }

  /** The line's tip sits a little below the middle of the screen. */
  private lineTick = () => {
    if (this.scene !== S_PROCESS && !this.busy) return;
    const P = this.pline;
    if (!P.len) this.layoutLine();
    if (!P.len) return;
    const t = this.track(S_PROCESS);
    const ty = -(gsap.getProperty(t, "y") as number) || 0;
    const reach = ty + this.m.H * 0.66;
    let l = 0;
    for (const s of P.samples) {
      if (s.y > reach) break;
      l = s.l;
    }
    if (ty >= this.trackMax(S_PROCESS) - 1) l = P.len; // the page's end draws the line out
    // Ease towards the target, so the line flows rather than snaps.
    P.drawn += (l - P.drawn) * 0.14;
    if (Math.abs(l - P.drawn) < 0.5) P.drawn = l;
    const path = this.q("[data-pline] path", this.sceneEl(S_PROCESS)) as unknown as SVGPathElement;
    path.setAttribute("stroke-dashoffset", String(1 - P.drawn / P.len));
    const tip = P.samples.find((s) => s.l >= P.drawn)?.y ?? 0;
    P.nodes.forEach((y, i) => {
      if (!P.shown[i] && tip >= y - 2) {
        P.shown[i] = true;
        this.playStage(i);
      }
    });
    // The rail follows the stage nearest the screen's middle.
    let cur = -1;
    P.nodes.forEach((y, i) => {
      if (ty + this.m.H * 0.6 >= y) cur = i;
    });
    this.setRail(cur);
  };

  private stageEl(i: number) {
    return this.q(`[data-pstep="${i}"]`);
  }
  private railOn = -2;
  private setRail(i: number) {
    if (i === this.railOn) return;
    this.railOn = i;
    this.qa("[data-prail-i]").forEach((li) => li.classList.toggle("is-on", Number(li.dataset.prailI) === i));
  }
  /** Stage i opens: its node lands, the word rises, the copy and images follow and the prompt types itself. */
  private playStage(i: number) {
    const st = this.stageEl(i);
    if (!st) return;
    const tl = gsap.timeline({ defaults: { ease: EASE } });
    this.ptls.push(tl);
    if (this.reduced) tl.timeScale(5);
    tl.fromTo(st.querySelector("[data-pnode]"), { scale: 0 }, { scale: 1, duration: 0.6, ease: "back.out(3)" }, 0);
    tl.fromTo(st.querySelector("[data-pword]"), { yPercent: 100 }, { yPercent: 0, duration: 1.3, ease: OUT }, 0.05);
    tl.fromTo(this.qa("[data-line]", st), { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: OUT, stagger: 0.06 }, 0.1);
    tl.fromTo(this.qa("[data-chip]", st), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.05 }, 0.3);
    tl.fromTo(this.qa("[data-pimg]", st), { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: EASE, stagger: 0.12 }, 0.15);
    tl.fromTo(this.qa("[data-pimg] img", st), { scale: 1.2 }, { scale: 1, duration: 1.5, ease: EASE, stagger: 0.12 }, 0.15);
    const pre = st.querySelector("[data-prompt]") as HTMLElement;
    const out = st.querySelector("[data-prompt-text]") as HTMLElement;
    const full = pre.dataset.prompt ?? "";
    const typed = { n: 0 };
    tl.fromTo(typed, { n: 0 }, { n: full.length, duration: Math.min(2.2, full.length * 0.018), ease: "none", onUpdate: () => void (out.textContent = full.slice(0, Math.round(typed.n))) }, 0.45);
  }
  /** Process at the top with nothing drawn (open = false), or at the bottom with everything open. */
  private resetProcess(open: boolean) {
    this.ptls.forEach((tl) => tl.kill());
    this.ptls = [];
    this.layoutLine();
    const P = this.pline;
    P.shown = P.nodes.map(() => open);
    this.qa("[data-pstep]").forEach((st) => {
      gsap.set(st.querySelector("[data-pnode]"), { scale: open ? 1 : 0 });
      gsap.set(st.querySelector("[data-pword]"), { yPercent: open ? 0 : 100 });
      gsap.set(this.qa("[data-line]", st), { yPercent: open ? 0 : 110 });
      gsap.set(this.qa("[data-chip]", st), { autoAlpha: open ? 1 : 0, y: 0 });
      gsap.set(this.qa("[data-pimg]", st), { clipPath: open ? "inset(0% 0% 0% 0%)" : "inset(100% 0% 0% 0%)" });
      gsap.set(this.qa("[data-pimg] img", st), { scale: 1 });
      const pre = st.querySelector("[data-prompt]") as HTMLElement;
      (st.querySelector("[data-prompt-text]") as HTMLElement).textContent = open ? (pre.dataset.prompt ?? "") : "";
    });
    this.setTrack(S_PROCESS, open ? Infinity : 0);
    P.drawn = open ? P.len : 0;
    this.lineTick();
  }

  /* ---------------------------------------------------------------- */
  /* Exhibition: idle return, header peek over the film, the cut flash  */
  /* ---------------------------------------------------------------- */

  private idleTimer = 0;
  private aboutTimer = 0;
  /** In About, with no input for a minute, the site moves on to Chapter 1. */
  private armAbout() {
    clearTimeout(this.aboutTimer);
    if (this.scene !== 2) return;
    this.aboutTimer = window.setTimeout(() => {
      if (this.scene === 2 && !this.busy && !this.lb.open && !this.focus.open) this.goTo(S_POST);
      else this.armAbout();
    }, ABOUT_MS);
  }
  private aboutHint(on: boolean) {
    const h = this.q("[data-about-hint]");
    if (!h) return;
    gsap.killTweensOf(h);
    if (on) gsap.fromTo(h, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.8, delay: 1.2, ease: OUT });
    else gsap.set(h, { autoAlpha: 0 });
  }
  private armIdle() {
    this.armAbout();
    clearTimeout(this.idleTimer);
    this.idleTimer = window.setTimeout(() => {
      if (this.scene !== 0 && !this.busy && !this.lb.open && !this.focus.open) this.goTo(0);
      else this.armIdle();
    }, IDLE_MS);
  }

  private peekTimer = 0;
  private peeking = false;
  private peekHeader() {
    if (this.scene !== 0 || this.busy) return;
    const h = this.q("[data-header]");
    clearTimeout(this.peekTimer);
    if (!this.peeking) {
      this.peeking = true;
      gsap.set(h, { zIndex: 62, color: "#ffffff" });
      gsap.to(h, { autoAlpha: 1, duration: 0.4, overwrite: true });
      gsap.to(this.q("[data-peek-shade]"), { opacity: 1, duration: 0.4, overwrite: true });
      gsap.set(this.qa("[data-nav-line]"), { yPercent: 0 });
    }
    this.peekTimer = window.setTimeout(() => {
      this.hidePeek();
      // Over the film a still pointer disappears too; the next move brings it back.
      if (this.scene === 0) gsap.to(this.q("[data-cursor]"), { opacity: 0, duration: 0.5 });
    }, 2400);
  }
  private hidePeek(now = false) {
    clearTimeout(this.peekTimer);
    if (!this.peeking) return;
    this.peeking = false;
    const h = this.q("[data-header]");
    gsap.to(this.q("[data-peek-shade]"), { opacity: 0, duration: now ? 0 : 0.6, overwrite: true });
    if (now) gsap.set(h, { autoAlpha: 0, clearProps: "zIndex" });
    else gsap.to(h, { autoAlpha: 0, duration: 0.6, overwrite: true, onComplete: () => void gsap.set(h, { clearProps: "zIndex" }) });
  }

  private shutterFired = false;
  private filmTc = "";
  private shutterTick = () => {
    if (this.scene !== 0) return;
    const v = this.q<HTMLVideoElement>("[data-film-video]");
    if (!v) return;
    const t = v.currentTime;
    if (v.duration) {
      const tc = (x: number) => [Math.floor(x / 60), Math.floor(x % 60), Math.floor((x % 1) * 24)].map((n) => String(n).padStart(2, "0")).join(":");
      const left = "−" + tc(Math.max(0, v.duration - t));
      if (left !== this.filmTc) {
        this.filmTc = left;
        this.q("[data-film-left]").textContent = left;
        this.q("[data-film-length]").textContent = tc(v.duration);
        gsap.set(this.q("[data-film-run]"), { scaleX: t / v.duration });
      }
    }
    if (this.reduced) return;
    if (t < FILM_CUT - 1) this.shutterFired = false;
    if (this.shutterFired || t < FILM_CUT - SHUT || t > FILM_CUT) return;
    this.shutterFired = true;
    this.shutter(FILM_CUT - t);
  };
  /** The lens closes to a slit exactly on the cut, a line of light flashes across, and it opens on the trailer. */
  private shutter(lead: number) {
    const svg = this.q("[data-shutter]");
    const path = svg.querySelector("path") as SVGPathElement;
    const line = this.q("[data-shutter-line]");
    const flash = this.q("[data-shutter-flash]");
    const film = this.q("[data-film]");
    const o = { h: 420 };
    const draw = () => path.setAttribute("d", `M0 0H100V100H0Z M-100 50Q50 ${50 - o.h} 200 50Q50 ${50 + o.h} -100 50Z`);
    draw();
    const tl = gsap.timeline({ onComplete: () => void gsap.set(svg, { autoAlpha: 0 }) });
    tl.set(svg, { autoAlpha: 1 }, 0);
    tl.to(o, { h: 0.6, duration: lead, ease: "power3.in", onUpdate: draw }, 0);
    tl.fromTo(line, { scaleX: 0, opacity: 1 }, { scaleX: 1, duration: 0.18, ease: "power2.out" }, lead - 0.06);
    tl.fromTo(flash, { opacity: 0 }, { opacity: 1, duration: 0.05 }, lead);
    tl.to(flash, { opacity: 0, duration: 0.35, ease: "power2.out" }, lead + 0.07);
    tl.fromTo(film, { scale: 1.18, filter: "contrast(1.4) brightness(1.6)" }, { scale: 1, filter: "contrast(1) brightness(1)", duration: 1.4, ease: "power3.out", clearProps: "scale,filter" }, lead + 0.05);
    tl.to(o, { h: 420, duration: 1.0, ease: "power3.out", onUpdate: draw }, lead + 0.1);
    tl.to(line, { opacity: 0, scaleY: 6, duration: 0.5, ease: "power2.out" }, lead + 0.1);
    tl.set(line, { scaleY: 1 });
  }

  /** The image, text and controls of a detail view; anything else there is empty space. */
  private onDetailContent(t: EventTarget | null) {
    return !!(t as Element | null)?.closest?.("button, a, [data-lb-img], [data-focus-img], h3, p, [data-line]");
  }

  /* ---------------------------------------------------------------- */
  /* Brand book: blocks rise in as they scroll into view                */
  /* ---------------------------------------------------------------- */

  /** Sets every block of the brand book waiting (or all shown, when entered from below). */
  private bpage = 0;
  private brandPages() {
    return this.qa("[data-bpage]", this.sceneEl(S_BRAND));
  }
  /**
   * Every page on the same footing: one scale for the whole book (a 1440-wide sheet, with room
   * for 760 px of content), each sheet hung from the same top margin and centred across.
   * Only a page taller than that room is scaled down further to fit.
   */
  private layoutBrand() {
    const box = this.q("[data-bpages]");
    if (!box) return;
    const W = box.clientWidth;
    const H = box.clientHeight;
    // Every page is a 1440 × 900 Figma frame, fitted whole to the screen. The sheet then
    // widens to the screen so its 40 px margins land on the header's: titles start under
    // the logotype and the right edge meets the menu's end. Centred content stays centred.
    const k = Math.min(W / 1440, H / 900);
    const x = this.m.margin - 40 * k;
    const bw = Math.max(1440, (W - 2 * x) / k);
    box.style.setProperty("--bw", `${bw}px`);
    for (const page of this.brandPages()) {
      const fit = page.querySelector("[data-bfit]") as HTMLElement;
      gsap.set(fit, { scale: k, x: bw === 1440 ? (W - 1440 * k) / 2 : x, y: (H - 900 * k) / 2 });
    }
  }
  /** A page's own motion, played as it arrives (see BrandPage: spread, wander, draw). */
  private animPage(tl: gsap.core.Timeline, i: number, at: number) {
    const page = this.brandPages()[i];
    if (!page || this.reduced) return;
    for (const el of this.qa("[data-anim]", page)) {
      const kind = el.dataset.anim;
      if (kind === "spread") {
        // Colour opens from the centre of the diagram outwards.
        tl.fromTo(el, { clipPath: "circle(0px at 50% 312px)" }, { clipPath: "circle(900px at 50% 312px)", duration: 2.0, ease: "power2.inOut" }, at);
      } else if (kind === "draw") {
        // The sight lines run out from the observer to the worlds.
        tl.fromTo(el, { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "power2.inOut" }, at);
      } else if (kind === "wander") {
        // VESPER stays in its place and blinks, like the evening star coming out.
        tl.set(el, { x: 0, y: 0, opacity: 0 }, at);
        [1, 0.15, 1, 0.25, 1].forEach((o, k) => tl.to(el, { opacity: o, duration: k === 4 ? 0.5 : 0.22, ease: "sine.inOut" }, at + 0.15 + k * 0.26));
      }
    }
  }
  private setBrandCount(i: number) {
    const el = this.q("[data-bcount]");
    if (el) el.textContent = `${String(i + 1).padStart(2, "0")} / ${String(this.brandPages().length).padStart(2, "0")}`;
  }
  /** Page i at rest, the others hidden. */
  private bopen = false;
  /** The cover (closed) or the open book: the pictogram, close button and counter follow. */
  private setBrandOpen(open: boolean, dur = 0.4) {
    this.bopen = open;
    gsap.to(this.q("[data-bopen]"), { autoAlpha: open ? 0 : 1, duration: dur, overwrite: true });
    gsap.to([this.q("[data-bclose]"), this.q("[data-bcount]")], { autoAlpha: open ? 1 : 0, duration: dur, overwrite: true });
  }
  private setBrandPage(i: number, open = i > 0) {
    this.layoutBrand();
    this.setBrandOpen(open, 0);
    this.bpage = i;
    this.brandPages().forEach((p, k) => gsap.set(p, { autoAlpha: k === i ? 1 : 0, yPercent: 0 }));
    this.setBrandCount(i);
  }
  /** Page i comes in as a whole, rising from below like the designer's profile. */
  private brandIn(tl: gsap.core.Timeline, i: number, at: number) {
    const page = this.brandPages()[i];
    if (!page) return;
    tl.add(() => this.setBrandCount(i), at);
    // The page moves as one sheet; nothing inside it animates on its own.
    tl.fromTo(page, { autoAlpha: 0, yPercent: 10 }, { autoAlpha: 1, yPercent: 0, duration: 0.9, ease: OUT }, at);
  }
  /** Back to the cover from any page: the open sheet slides down over the cover's return. */
  private brandClose() {
    const pages = this.brandPages();
    const from = pages[this.bpage];
    const cover = pages[0];
    if (!from || from === cover) return this.setBrandOpen(false);
    this.busy = true;
    this.bpage = 0;
    this.setBrandOpen(false);
    gsap.set(cover, { zIndex: 1, autoAlpha: 1, yPercent: -6 });
    gsap.set(from, { zIndex: 2 });
    const tl = gsap.timeline({ defaults: { ease: EASE } });
    tl.to(from, { yPercent: 100, duration: 1.0 }, 0);
    tl.to(cover, { yPercent: 0, duration: 1.0 }, 0);
    tl.add(() => {
      gsap.set(from, { autoAlpha: 0, yPercent: 0, zIndex: 0 });
      this.busy = false;
      this.navEnd = performance.now();
      this.navGesture = this.gesture;
    }, 1.02);
  }
  /** One scroll, one page. Returns false when there is no page that way (the scene changes). */
  private brandStep(dir: 1 | -1, force = false) {
    // Closed, the brand is its cover: a scroll moves on to the next scene.
    if (!this.bopen && !force) return false;
    const pages = this.brandPages();
    const to = this.bpage + dir;
    if (to < 0 || to >= pages.length) return false;
    if (this.busy) return true;
    this.busy = true;
    const from = pages[this.bpage];
    const next = pages[to];
    this.bpage = to;
    const tl = gsap.timeline({ defaults: { ease: EASE } });
    if (this.reduced) tl.timeScale(5);
    tl.add(() => this.setBrandCount(to), 0);
    if ("bmorph" in from.dataset && "bmorph" in next.dataset) {
      // Pages 7–9 share one layout: the sheet stays, only the pictures and words change.
      gsap.set(from, { zIndex: 1 });
      gsap.set(next, { zIndex: 2, autoAlpha: 0, yPercent: 0 });
      tl.to(from, { autoAlpha: 0, duration: 0.45, ease: "power1.in" }, 0);
      tl.to(next, { autoAlpha: 1, duration: 0.6, ease: "power1.out" }, 0.3);
    } else if (dir > 0) {
      // Forward: the next sheet slides up over the current one, which stays where it is.
      gsap.set(from, { zIndex: 1 });
      gsap.set(next, { zIndex: 2, autoAlpha: 1, yPercent: 100 });
      tl.to(next, { yPercent: 0, duration: 1.0 }, 0);
      tl.to(from, { yPercent: -6, duration: 1.0 }, 0);
    } else {
      // Back: the current sheet slides down and uncovers the one beneath.
      gsap.set(next, { zIndex: 1, autoAlpha: 1, yPercent: -6 });
      gsap.set(from, { zIndex: 2 });
      tl.to(from, { yPercent: 100, duration: 1.0 }, 0);
      tl.to(next, { yPercent: 0, duration: 1.0 }, 0);
    }
    if (to === 0) this.setBrandOpen(false);
    this.animPage(tl, to, 0.45);
    tl.add(() => {
      gsap.set(from, { autoAlpha: 0, yPercent: 0, zIndex: 0 });
      gsap.set(next, { zIndex: 1 });
      this.busy = false;
      this.navEnd = performance.now();
      this.navGesture = this.gesture;
    }, 1.02);
    return true;
  }

  /** Lights the current scene in the header menu (01 belongs to the logotype, 00 to "Intro"). */
  private setNav(i: number) {
    // In the brand book the menu steps back: only "Brand" stays, lit.
    this.q("[data-nav]")?.classList.toggle("is-solo", i === S_BRAND);
    this.qa("[data-nav-goto]").forEach((b) => {
      if (Number(b.dataset.navGoto) === i) b.setAttribute("aria-current", "true");
      else b.removeAttribute("aria-current");
    });
  }
  /* ---------------------------------------------------------------- */
  /* Input                                                             */
  /* ---------------------------------------------------------------- */

  /* ---------------------------------------------------------------- */
  /* Try on : the photobooth                                          */
  /* ---------------------------------------------------------------- */
  private booth: Booth | null = null;
  private boothBack = 0;
  private shooting = false;

  private bindBooth() {
    const sec = this.sceneEl(S_TRYON);
    const canvas = sec.querySelector<HTMLCanvasElement>("[data-booth-canvas]");
    if (!canvas) return;
    const msg = sec.querySelector("[data-booth-msg]")!;
    const TEXT: Record<BoothState, string> = {
      idle: "Camera off",
      starting: "Turning the camera on…",
      noface: "Step in — looking for your face",
      live: "There you are.",
      denied: "The camera is unavailable. Allow camera access and try again.",
      result: "",
    };
    this.booth = new Booth(canvas, (s) => {
      // The print stays up until it is saved or retaken.
      if (sec.dataset.booth === "result" && (s === "live" || s === "noface")) return;
      sec.dataset.booth = s;
      msg.textContent = TEXT[s];
    });
    const shoot = sec.querySelector<HTMLButtonElement>("[data-booth-shoot]")!;
    const count = sec.querySelector<HTMLElement>("[data-booth-count]")!;
    const back = () => {
      clearTimeout(this.boothBack);
      const st = this.booth?.state ?? "idle";
      sec.dataset.booth = st;
      msg.textContent = TEXT[st];
    };
    this.boothBackTo = back;
    this.listen(shoot, "click", () => {
      if (this.shooting || !this.booth) return;
      this.shooting = true;
      shoot.disabled = true;
      const tl = gsap.timeline({
        onComplete: () => {
          this.shooting = false;
          shoot.disabled = false;
        },
      });
      [3, 2, 1].forEach((n, k) => {
        tl.call(() => void (count.textContent = String(n)), [], k);
        tl.fromTo(count, { scale: 1.25, opacity: 1 }, { scale: 0.9, opacity: 0, duration: 0.95, ease: "power2.in" }, k);
      });
      tl.call(() => {
        const url = this.booth?.capture();
        count.textContent = "";
        if (!url) return;
        // Five seconds on the photo (fifteen once its download QR is up), then the mirror again.
        void this.keepPhoto(url); // first, so the view below waits for the stored photo
        void this.showPhoto({ id: 0, ts: Date.now(), full: url, thumb: url }, 5000, "Your photo — scan the QR to download.");
      }, [], 3);
    });
    this.listen(sec.querySelector<HTMLElement>("[data-booth-retake]")!, "click", back);
    this.listen(sec.querySelector<HTMLElement>("[data-booth-start]")!, "click", () => void this.booth?.start());
    // A photo in the archive opens large, with its download QR.
    const box = this.q("[data-booth-archive]");
    this.listen(box, "click", (e: MouseEvent) => {
      const b = (e.target as Element).closest<HTMLElement>("[data-photo]");
      if (!b) return;
      void getPhoto(Number(b.dataset.photo)).then((p) => p && this.showPhoto(p, 15000, "From the archive — scan the QR to download."));
    });
    void migrateOld("vesper-booth-archive").then(() => this.renderArchive());
  }

  /* ---------------------------------------------------------------- */
  /* The booth's archive and photo view                                */
  /* ---------------------------------------------------------------- */

  private boothBackTo: () => void = () => {};
  private shown = 0; // the photo on view (a token, so a late QR never lands on the next photo)

  /** Shows a photo in the stage with Save and its download QR; back to the mirror after `hold`. */
  private async showPhoto(p: BoothPhoto, hold: number, text: string) {
    const sec = this.sceneEl(S_TRYON);
    const token = ++this.shown;
    const print = sec.querySelector<HTMLImageElement>("[data-booth-print]")!;
    const save = sec.querySelector<HTMLAnchorElement>("[data-booth-save]")!;
    const qr = sec.querySelector<HTMLElement>("[data-booth-qr]")!;
    const qrImg = sec.querySelector<HTMLImageElement>("[data-booth-qr-img]")!;
    const qrText = sec.querySelector<HTMLElement>("[data-booth-qr-text]")!;
    print.src = p.full;
    save.href = p.full;
    const d = new Date(p.ts);
    const two = (n: number) => String(n).padStart(2, "0");
    save.download = `vesper-try-on-${d.getFullYear()}${two(d.getMonth() + 1)}${two(d.getDate())}-${two(d.getHours())}${two(d.getMinutes())}${two(d.getSeconds())}.jpg`;
    sec.dataset.booth = "result";
    this.q("[data-booth-msg]").textContent = text;
    qr.dataset.state = "wait";
    qrImg.removeAttribute("src");
    qrText.textContent = "Preparing QR…";
    const arm = (ms: number) => {
      clearTimeout(this.boothBack);
      this.boothBack = window.setTimeout(() => {
        if (sec.dataset.booth === "result" && this.shown === token) this.boothBackTo();
      }, ms);
    };
    arm(hold);
    // A fresh photo uploads at once; the link joins its stored copy once that exists.
    const stored = p.id ? null : this.pendingPhoto;
    const url = await linkFor(p);
    if (url && stored) void stored.then((ph) => ph && rememberLink(ph.id, url, p.urlAt ?? Date.now()));
    if (this.shown !== token || sec.dataset.booth !== "result") return;
    if (!url) {
      qr.dataset.state = "off";
      qrText.textContent = "QR unavailable — use Save photo.";
      return;
    }
    const code = qrcode(0, "M");
    code.addData(url);
    code.make();
    qrImg.src = code.createDataURL(5, 2);
    qr.dataset.state = "on";
    qrText.textContent = "Scan to download · 1 h";
    arm(Math.max(hold, 15000)); // time to scan
  }

  /** Stores a new photo (full size and a small copy) and refreshes the strip. */
  private pendingPhoto: Promise<BoothPhoto | undefined> = Promise.resolve(undefined);
  private keepPhoto(url: string) {
    this.pendingPhoto = new Promise<BoothPhoto | undefined>((res) => {
      const img = new Image();
      img.onload = async () => {
        const c = document.createElement("canvas");
        c.width = 320;
        c.height = 240;
        const k = Math.max(320 / img.width, 240 / img.height);
        const w = 320 / k;
        const h = 240 / k;
        c.getContext("2d")!.drawImage(img, (img.width - w) / 2, (img.height - h) / 2, w, h, 0, 0, 320, 240);
        const thumb = c.toDataURL("image/jpeg", 0.8);
        const id = await addPhoto(url, thumb);
        await this.renderArchive();
        res(id ? await getPhoto(id) : undefined);
      };
      img.onerror = () => res(undefined);
      img.src = url;
    });
    return this.pendingPhoto;
  }

  /** The strip: everyone who has tried it on, newest first; the wheel scrolls back through it. */
  private async renderArchive() {
    const box = this.q("[data-booth-archive]");
    if (!box) return;
    const list = await listPhotos();
    box.replaceChildren(
      ...list.map((ph) => {
        const b = document.createElement("button");
        b.dataset.photo = String(ph.id);
        b.setAttribute("aria-label", `Photo ${new Date(ph.ts).toLocaleString()}`);
        const img = document.createElement("img");
        img.src = ph.thumb;
        img.alt = "";
        img.draggable = false;
        b.append(img);
        return b;
      }),
    );
    const total = this.q("[data-booth-total]");
    if (total) total.textContent = String(list.length).padStart(3, "0");
  }


  private bind() {
    this.bindBooth();
    const w = window;

    this.listen(
      w,
      "wheel",
      (e: WheelEvent) => {
        const now = performance.now();
        this.wheelGap = now - this.lastWheel;
        this.lastWheel = now;
        const a = Math.max(Math.abs(e.deltaY), Math.abs(e.deltaX));
        if (this.wheelGap > 220 || (this.wheelDecay && a > this.wheelAbs * 1.35 + 1.5)) {
          this.gesture++;
          this.wheelDecay = false;
        } else if (a < this.wheelAbs) this.wheelDecay = true;
        this.wheelAbs = a;
      },
      { capture: true, passive: true },
    );

    this.observer = Observer.create({
      target: w,
      type: "wheel,touch",
      wheelSpeed: -1,
      tolerance: 12,
      lockAxis: true,
      preventDefault: true,
      ignore: "[data-scroll], [data-focus], [data-lb], [data-canvas], [data-booth-archive]",
      onPress: () => {
        // A touch that starts at a reel end may change scene; one that arrives there may not.
        if (!this.isCampaign()) return;
        const max = this.trackMax(this.scene);
        const x = this.hx[this.scene];
        this.pressAtEdge = x >= max - 1 ? 1 : x <= 1 ? -1 : 0;
        this.edge = { armed: false, acc: 0, dir: 0 };
      },
      onChange: (self) => {
        if (!this.isCampaign()) return;
        const dx = self.deltaX;
        const dy = self.deltaY;
        // wheelSpeed -1 makes both wheel and touch report forward motion as negative.
        this.reelDelta(-(Math.abs(dy) >= Math.abs(dx) ? dy : dx), self.event.type === "wheel");
      },
      onUp: (self) => {
        if (this.isCampaign()) return;
        if (self.event.type === "wheel" ? this.wheelOk() : !this.busy) this.next();
      },
      onDown: (self) => {
        if (this.isCampaign()) return;
        if (self.event.type === "wheel" ? this.wheelOk() : !this.busy) this.prev();
      },
    });

    // Internal scrollers (archive, about text on mobile): change scene only from their edges.
    this.qa("[data-scroll]").forEach((el) => {
      this.listen(el, "wheel", (e: WheelEvent) => this.edgeWheel(e, el), { passive: true });
      this.listen(
        el,
        "touchstart",
        (e: TouchEvent) => {
          this.touch = { y: e.touches[0].clientY, el, ...this.edges(el) };
        },
        { passive: true },
      );
      this.listen(
        el,
        "touchend",
        (e: TouchEvent) => {
          if (!this.touch || this.busy || this.focus.open) return;
          const dy = this.touch.y - e.changedTouches[0].clientY;
          if (dy > 70 && this.touch.bottom) this.next();
          else if (dy < -70 && this.touch.top) this.prev();
          this.touch = null;
        },
        { passive: true },
      );
    });

    this.listen(w, "keydown", (e: KeyboardEvent) => this.onKey(e));

    // Exhibition: any input keeps the visit alive; after a quiet spell the site returns to the film.
    const alive = () => this.armIdle();
    (["pointermove", "pointerdown", "wheel", "keydown", "touchstart"] as const).forEach((e) => this.listen(w, e, alive, { passive: true, capture: true }));
    this.armIdle();
    // Over the film, a moving pointer brings up the header for a moment.
    this.listen(w, "pointermove", () => this.peekHeader());

    // About: a click anywhere (but a keyframe, which seeks the film, or a control) moves on.
    this.listen(this.sceneEl(2), "click", (e: MouseEvent) => {
      const t = e.target as Element | null;
      if (this.scene !== 2 || this.busy || t?.closest("[data-about-tile], button, a, [data-header]")) return;
      this.goTo(S_POST);
    });
    this.qa("[data-restart]").forEach((b) => this.listen(b, "click", () => this.goTo(0)));
    this.on("[data-home]", () => this.goTo(2));
    this.qa("[data-goto-scene]").forEach((b) => this.listen(b, "click", () => this.goTo(Number(b.dataset.gotoScene))));
    this.qa("[data-nav-goto]").forEach((b) => this.listen(b, "click", () => this.goTo(Number(b.dataset.navGoto))));
    this.qa("[data-filter]").forEach((b) => this.listen(b, "click", () => this.setFilter(b.dataset.filter as Filter)));
    this.qa("[data-world]").forEach((b) => this.listen(b, "click", () => this.setWorld(b.dataset.world as WorldFilter)));
    this.qa("[data-mode]").forEach((b) => this.listen(b, "click", () => this.setMode(b.dataset.mode as Mode)));
    this.qa("[data-tile]").forEach((b) => this.listen(b, "click", () => !this.drag.moved && this.openFocus(b.dataset.tile!)));
    // About's keyframes double as a timeline: a click jumps the film to that frame.
    this.qa("[data-about-tile]").forEach((b) =>
      this.listen(b, "click", () => {
        const v = this.q<HTMLVideoElement>("[data-about-video]");
        if (!v?.duration) return;
        const n = this.qa("[data-about-tile]").length / 3;
        v.currentTime = ((Number(b.dataset.aboutTile) + 0.02) / n) * v.duration;
        void v.play().catch(() => {});
      }),
    );
    this.bindCanvas();
    this.on("[data-focus-close]", () => this.closeFocus());
    [S_POST, S_CYBER, S_C3].forEach((i) =>
      this.qa("[data-cframe]", this.sceneEl(i)).forEach((f) => this.listen(f, "click", () => this.openLightbox(i, f))),
    );
    this.on("[data-lb-close]", () => this.closeLightbox());
    // Brand book: the pictogram opens it at its first page; × returns to the cover.
    this.on("[data-bopen]", () => {
      if (this.scene !== S_BRAND || this.busy || this.bopen) return;
      this.setBrandOpen(true);
      this.brandStep(1, true);
    });
    this.on("[data-bclose]", () => {
      if (this.scene !== S_BRAND || this.busy || !this.bopen) return;
      this.brandClose();
    });
    // Sound toggle in the header, kept in step with the film's own muted state.
    const fv = this.film.media;
    const soundUi = () => {
      const on = !!fv && !fv.muted;
      this.q("[data-sound]").setAttribute("aria-pressed", String(on));
      this.q("[data-sound-label]").textContent = on ? "Sound on" : "Sound off";
    };
    if (fv) this.listen(fv, "volumechange", soundUi);
    soundUi();
    this.on("[data-sound]", () => {
      if (!fv) return;
      this.film.setSound(fv.muted);
      soundUi();
    });
    // A click on the opening film skips it, like a scroll.
    this.listen(this.sceneEl(0), "click", () => {
      if (this.scene === 0 && !this.busy) this.goTo(2);
    });
    // A click on empty space closes the detail views as well as the Close button.
    this.listen(this.q("[data-lb]"), "click", (e: MouseEvent) => {
      if (this.lb.open && !this.busy && !this.onDetailContent(e.target)) this.closeLightbox();
    });
    this.listen(this.q("[data-focus]"), "click", (e: MouseEvent) => {
      if (this.focus.open && !this.onDetailContent(e.target)) this.closeFocus();
    });
    this.on("[data-lb-prev]", () => this.stepLightbox(-1));
    this.on("[data-lb-next]", () => this.stepLightbox(1));
    this.on("[data-focus-prev]", () => this.stepFocus(-1));
    this.on("[data-focus-next]", () => this.stepFocus(1));

    this.listen(w, "resize", () => {
      clearTimeout(this.resizeTimer);
      this.resizeTimer = window.setTimeout(() => this.onResize(), 160);
    });
  }

  private on(sel: string, fn: (el: HTMLElement) => void) {
    const el = this.q(sel);
    if (el) this.listen(el, "click", () => fn(el));
  }

  private edges(el: HTMLElement) {
    // A few pixels of overflow (font rounding on another screen) is not a scroller: it would
    // hold the wheel at an edge it can never quite reach.
    const scrollable = el.scrollHeight > el.clientHeight + 24;
    return {
      top: !scrollable || el.scrollTop <= 1,
      bottom: !scrollable || el.scrollTop + el.clientHeight >= el.scrollHeight - 2,
    };
  }

  private edgeWheel(e: WheelEvent, el: HTMLElement) {
    if (this.busy || this.focus.open) return;
    const dir = Math.sign(e.deltaY);
    if (!dir) return;
    const { top, bottom } = this.edges(el);
    const scrollable = el.scrollHeight > el.clientHeight + 24;
    const atEdge = (dir > 0 && bottom) || (dir < 0 && top);
    if (!atEdge) {
      this.edge = { armed: false, acc: 0, dir: 0 };
      this.reachGesture = this.gesture;
      return;
    }
    if (!scrollable) {
      if (this.wheelOk()) {
        if (dir > 0) this.next();
        else this.prev();
      }
      return;
    }
    // Arrive at the edge, pause (end of gesture / inertia), then a new push changes scene.
    if (this.edge.dir !== dir) this.edge = { armed: false, acc: 0, dir };
    if (!this.edge.armed) {
      if (this.gesture !== this.reachGesture) this.edge.armed = true;
      else return;
    }
    this.edge.acc += Math.abs(e.deltaY);
    if (this.edge.acc > 40 && this.wheelOk()) {
      this.edge = { armed: false, acc: 0, dir: 0 };
      if (dir > 0) this.next();
      else this.prev();
    }
  }

  private onKey(e: KeyboardEvent) {
    if (isTyping(e.target)) return;
    const onButton = e.target instanceof HTMLButtonElement;
    const k = e.key;
    if (k === "Escape") {
      if (this.lb.open) this.closeLightbox();
      else if (this.focus.open) this.closeFocus();
      return;
    }
    if (this.lb.open) {
      if (k === "ArrowRight") this.stepLightbox(1);
      if (k === "ArrowLeft") this.stepLightbox(-1);
      return;
    }
    if (this.focus.open) {
      if (k === "ArrowRight") this.stepFocus(1);
      if (k === "ArrowLeft") this.stepFocus(-1);
      return;
    }
    const scroller = this.q("[data-archive-scroll]");
    const fwd = k === "ArrowDown" || k === "PageDown" || k === "ArrowRight" || (k === " " && !onButton && !e.shiftKey);
    const back = k === "ArrowUp" || k === "PageUp" || k === "ArrowLeft" || (k === " " && !onButton && e.shiftKey);
    // In a campaign, keys walk the reel first; past its end they change scene.
    if (this.isCampaign() && (fwd || back)) {
      e.preventDefault();
      if (this.busy || this.reelKey(fwd ? 1 : -1)) return;
      if (fwd) this.next();
      else this.prev();
      return;
    }
    if (k === "ArrowDown" || k === "PageDown" || (k === " " && !onButton && !e.shiftKey)) {
      e.preventDefault();
      this.next();
    } else if (k === "ArrowUp" || k === "PageUp" || (k === " " && !onButton && e.shiftKey)) {
      e.preventDefault();
      this.prev();
    } else if (k === "Home") this.goTo(0);
    else if (k === "End") this.goTo(LAST);
    else if (/^[0-9]$/.test(k)) this.goTo(Number(k));
    else if (k === "Enter" && this.scene === 0 && !onButton) this.goTo(2);
  }

  private onResize() {
    const W = this.m.W;
    this.measure();
    if (this.busy) return;
    if (this.focus.open) this.closeFocus(true);
    this.layoutArchive();
    this.applyRest(this.scene);
    this.setTrack(S_POST, this.hx[S_POST]);
    this.setTrack(S_CYBER, this.hx[S_CYBER]);
    this.setTrack(S_C3, this.hx[S_C3]);
    this.layoutLine();
    this.setTrack(S_PROCESS, this.hx[S_PROCESS]);
    this.layoutBrand();
    if (this.scene === S_ARCHIVE && W !== this.m.W) this.q("[data-archive-scroll]").scrollTop = 0;
  }

  /* ---------------------------------------------------------------- */
  /* Archive: filters (world × type) and layout modes (grid / editorial) */
  /* ---------------------------------------------------------------- */

  private matches(id: string, world = this.world, filter = this.filter) {
    const m = MEDIA_BY_ID[id];
    return (world === "all" || m.world === world) && (filter === "all" || m.cat === filter);
  }

  private visibleIds() {
    return ARCHIVE_ORDER.filter((id) => this.matches(id));
  }

  private updateCounts() {
    const n = (world: WorldFilter, filter: Filter) => ARCHIVE_ORDER.filter((id) => this.matches(id, world, filter)).length;
    const pad = (v: number) => String(v).padStart(2, "0");
    this.qa("[data-world]").forEach((b) => {
      const c = n(b.dataset.world as WorldFilter, this.filter);
      (b.querySelector("[data-count]") as HTMLElement).textContent = pad(c);
      b.toggleAttribute("disabled", c === 0 && b.dataset.world !== this.world);
    });
    this.qa("[data-filter]").forEach((b) => {
      const c = n(this.world, b.dataset.filter as Filter);
      (b.querySelector("[data-count]") as HTMLElement).textContent = pad(c);
      b.toggleAttribute("disabled", c === 0 && b.dataset.filter !== this.filter);
    });
  }



  /** Make sure the hand-off tile is visible (resets filters only when they hide it). */
  private ensureHandoffTile() {
    if (this.matches(HANDOFF_TILE)) return;
    this.world = "all";
    this.filter = "all";
    this.syncArchiveButtons();
    this.updateCounts();
    this.layoutArchive();
    gsap.set(this.qa("[data-tile-inner]"), { clipPath: "inset(0% 0% 0% 0%)", y: 0, autoAlpha: 1 });
  }

  private syncArchiveButtons() {
    this.qa("[data-filter]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === this.filter)));
    this.qa("[data-world]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.world === this.world)));
    this.qa("[data-mode]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === this.mode)));
  }

  /**
   * Re-layout the same tile elements with GSAP Flip. Used by filters and by
   * the grid ⇄ editorial switch. `anchor` keeps the first visible tile at the
   * same screen position so the reader does not lose their place.
   */
  /** Filter change on the canvas: the frames fade out, the plane is re-scattered, they fade back in. */
  private relayout(change: () => void, _anchor: boolean) {
    void _anchor;
    if (this.archBusy || this.busy || this.focus.open || this.scene !== S_ARCHIVE) return;
    this.archBusy = true;
    const inners = (els: HTMLElement[]) => els.map((t) => t.querySelector("[data-tile-inner]") as HTMLElement);
    const before = this.qa("[data-tile]").filter((t) => t.style.display !== "none");
    const tl = gsap.timeline({ onComplete: () => void (this.archBusy = false) });
    if (this.reduced) tl.timeScale(5);
    tl.to(inners(before), { autoAlpha: 0, scale: 0.92, duration: 0.35, ease: IN, stagger: { amount: 0.15 } }, 0);
    tl.add(() => {
      change();
      this.syncArchiveButtons();
      this.updateCounts();
      this.layoutArchive();
      this.centerRegion();
      const after = this.qa("[data-tile]").filter((t) => t.style.display !== "none");
      gsap.fromTo(inners(after), { autoAlpha: 0, scale: 0.92 }, { autoAlpha: 1, scale: 1, duration: 0.7, ease: EASE, stagger: { amount: 0.35 } });
    }, 0.5);
    tl.to({}, { duration: 0.9 }, 0.5);
  }


  setFilter(f: Filter) {
    if (f === this.filter) return;
    this.relayout(() => (this.filter = f), false);
  }

  setWorld(w: WorldFilter) {
    if (w === this.world) return;
    this.relayout(() => (this.world = w), false);
  }

  /** Canvas ⇄ grid: every frame travels from its scattered place to its cell (or back). */
  setMode(mode: Mode) {
    if (mode === this.mode || this.archBusy || this.busy || this.focus.open || this.scene !== S_ARCHIVE) return;
    this.archBusy = true;
    // Where each frame is on screen now, in plane coordinates (wrap included).
    const S = this.q("[data-archive-scroll]");
    const SR = S.getBoundingClientRect();
    const from = new Map<string, { x: number; y: number; w: number; h: number }>();
    this.place.forEach((p, id) => {
      const r = this.q(`[data-tile="${id}"] [data-tile-img]`).getBoundingClientRect();
      from.set(id, { x: r.left - SR.left + this.cam.x, y: r.top - SR.top + this.cam.y, w: p.w, h: p.h });
    });
    this.mode = mode;
    this.syncArchiveButtons();
    const { out, w, h, pad } = this.computeLayout();
    S.classList.toggle("is-grid", mode === "grid");
    // Aim the camera at the new arrangement, then fly every frame there.
    const camFrom = { x: this.cam.x, y: this.cam.y };
    this.place = out;
    this.centerRegion();
    const camTo = { x: this.cam.x, y: this.cam.y };
    this.plane = { w: Math.max(w, 1e6), h: Math.max(h, 1e6), pad }; // no wrapping while frames travel
    const els = new Map([...out.keys()].map((id) => [id, this.q(`[data-tile="${id}"]`)]));
    const p = { t: 0 };
    const render = () => {
      const e = p.t;
      this.cam.x = this.cam.tx = camFrom.x + (camTo.x - camFrom.x) * e;
      this.cam.y = this.cam.ty = camFrom.y + (camTo.y - camFrom.y) * e;
      out.forEach((to, id) => {
        const f = from.get(id) ?? to;
        const el = els.get(id)!;
        el.style.left = `${r2(f.x + (to.x - f.x) * e)}px`;
        el.style.top = `${r2(f.y + (to.y - f.y) * e)}px`;
        el.style.width = `${r2(f.w + (to.w - f.w) * e)}px`;
        el.style.translate = `${r2(-this.cam.x)}px ${r2(-this.cam.y)}px`;
      });
    };
    gsap.to(p, {
      t: 1,
      duration: this.reduced ? 0.01 : 1.2,
      ease: EASE,
      onUpdate: render,
      onComplete: () => {
        this.layoutArchive();
        this.centerRegion();
        this.archBusy = false;
      },
    });
  }


  /* ---------------------------------------------------------------- */
  /* Archive focus view                                                */
  /* ---------------------------------------------------------------- */

  private fillFocus(id: string) {
    const m = MEDIA_BY_ID[id];
    const list = this.focus.list;
    this.q("[data-focus-index]").textContent = `${String(list.indexOf(id) + 1).padStart(2, "0")} / ${String(list.length).padStart(2, "0")}`;
    this.q("[data-focus-cat]").textContent = m.world === "shared" ? CATEGORY_LABEL[m.cat] : `${CATEGORY_LABEL[m.cat]} — ${WORLD_LABEL[m.world]}`;
    this.q("[data-focus-title]").textContent = m.title;
    this.q("[data-focus-desc]").textContent = m.desc;
    const img = this.q("[data-focus-img] img") as HTMLImageElement;
    img.src = src(id);
    img.alt = m.title;
    const S = rectOf(this.q("[data-focus-stage]"));
    const r = ratio(id);
    let w = S.w;
    let h = w / r;
    if (h > S.h) {
      h = S.h;
      w = h * r;
    }
    const box = this.q("[data-focus-img]");
    const x = this.m.mob ? S.l + (S.w - w) / 2 : S.l;
    Object.assign(box.style, { left: `${x}px`, top: `${S.t + (S.h - h) / 2}px`, width: `${w}px`, height: `${h}px` });
  }

  openFocus(id: string) {
    if (this.busy || this.archBusy || this.scene !== S_ARCHIVE || this.focus.open) return;
    this.busy = true;
    this.focus.open = true;
    this.resetCursor();
    this.focus.list = this.visibleIds();
    this.focus.idx = this.focus.list.indexOf(id);
    const overlay = this.q("[data-focus]");
    const scroller = this.q("[data-archive-scroll]");
    scroller.style.overflowY = "hidden";
    gsap.set(overlay, { autoAlpha: 1 });
    this.fillFocus(id);

    const box = this.q("[data-focus-img]");
    const tileImg = this.q(`[data-tile="${id}"] [data-tile-img]`);
    gsap.set(box, { x: 0, y: 0, scaleX: 1, scaleY: 1, clipPath: "inset(0% 0% 0% 0%)" });
    Flip.fit(box, tileImg, { scale: true });
    gsap.set(tileImg, { autoAlpha: 0 });

    const sel = rectOf(tileImg);
    const cx = sel.l + sel.w / 2;
    const cy = sel.t + sel.h / 2;
    const others = this.qa("[data-tile]")
      .filter((t) => t.style.display !== "none" && t.dataset.tile !== id)
      .map((t) => ({ t, r: rectOf(t) }))
      .filter(({ r }) => r.t < this.m.H && r.t + r.h > 0);

    const tl = gsap.timeline({ defaults: { ease: EASE }, onComplete: () => void (this.busy = false) });
    if (this.reduced) tl.timeScale(5);
    tl.to(box, { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: 1.2 }, 0);
    others.forEach(({ t, r }) => {
      const dy = r.t + r.h / 2 - cy;
      const dist = Math.hypot(r.l + r.w / 2 - cx, dy);
      tl.to(
        t.querySelector("[data-tile-inner]"),
        { clipPath: dy < 0 ? "inset(0% 0% 100% 0%)" : "inset(100% 0% 0% 0%)", y: dy < 0 ? -50 : 50, duration: 0.8, ease: IN },
        Math.min(0.3, (dist / this.m.W) * 0.25),
      );
    });
    tl.to(this.q(`[data-tile="${id}"] [data-tile-cap]`), { clipPath: "inset(0% 0% 100% 0%)", duration: 0.5, ease: IN }, 0);
    tl.to(this.qa("[data-archive-head] [data-line]"), { yPercent: -110, duration: 0.6, ease: IN, stagger: 0.02 }, 0);
    tl.to(this.q("[data-archive-head]"), { autoAlpha: 0, duration: 0.01 }, 0.62);
    tl.fromTo(this.qa("[data-focus] [data-line]"), { yPercent: 110 }, { yPercent: 0, duration: 1, ease: OUT, stagger: 0.06 }, 0.6);
    (this.q("[data-focus-close]") as HTMLButtonElement).focus({ preventScroll: true });
  }

  stepFocus(dir: 1 | -1) {
    if (!this.focus.open || this.busy) return;
    this.busy = true;
    const list = this.focus.list;
    const oldId = list[this.focus.idx];
    this.focus.idx = (this.focus.idx + dir + list.length) % list.length;
    const id = list[this.focus.idx];
    const box = this.q("[data-focus-img]");
    const info = this.qa("[data-focus] [data-line]").filter((l) => l.querySelector("[data-focus-index],[data-focus-cat],[data-focus-title],[data-focus-desc]"));

    gsap.set(this.q(`[data-tile="${oldId}"] [data-tile-img]`), { autoAlpha: 1 });
    gsap.set(this.q(`[data-tile="${oldId}"] [data-tile-inner]`), { clipPath: "inset(0% 0% 100% 0%)", y: -50 });
    gsap.set(this.q(`[data-tile="${oldId}"] [data-tile-cap]`), { clipPath: "inset(0% 0% 0% 0%)" });
    gsap.set(this.q(`[data-tile="${id}"] [data-tile-img]`), { autoAlpha: 0 });
    gsap.set(this.q(`[data-tile="${id}"] [data-tile-cap]`), { clipPath: "inset(0% 0% 100% 0%)" });

    const tl = gsap.timeline({ defaults: { ease: EASE }, onComplete: () => void (this.busy = false) });
    if (this.reduced) tl.timeScale(5);
    tl.to(box, { clipPath: dir > 0 ? "inset(0% 100% 0% 0%)" : "inset(0% 0% 0% 100%)", duration: 0.7, ease: IN }, 0);
    tl.to(info, { yPercent: -110 * dir, duration: 0.5, ease: IN, stagger: 0.03 }, 0);
    tl.add(() => this.fillFocus(id), 0.72);
    tl.fromTo(box, { clipPath: dir > 0 ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1, immediateRender: false }, 0.74);
    tl.fromTo(info, { yPercent: 110 * dir }, { yPercent: 0, duration: 0.9, ease: OUT, stagger: 0.06, immediateRender: false }, 0.8);
  }

  closeFocus(instant = false) {
    if (!this.focus.open || (this.busy && !instant)) return;
    const id = this.focus.list[this.focus.idx];
    const overlay = this.q("[data-focus]");
    const scroller = this.q("[data-archive-scroll]");
    const box = this.q("[data-focus-img]");
    const tile = this.q(`[data-tile="${id}"]`);
    const tileImg = this.q(`[data-tile="${id}"] [data-tile-img]`);
    const cap = this.q(`[data-tile="${id}"] [data-tile-cap]`);
    const inners = this.qa("[data-tile]")
      .filter((t) => t.style.display !== "none" && t.dataset.tile !== id)
      .map((t) => t.querySelector("[data-tile-inner]") as HTMLElement);

    // Bring the destination tile into view (hidden behind the overlay, so the jump is invisible).
    const S = rectOf(scroller);
    const R = rectOf(tile);
    if (R.t + R.h < S.t || R.t > S.t + S.h || R.l + R.w < S.l || R.l > S.l + S.w) this.centerOn(id);
    gsap.set(this.q(`[data-tile="${id}"] [data-tile-inner]`), { clipPath: "inset(0% 0% 0% 0%)", y: 0 });
    gsap.set(this.q("[data-archive-head]"), { autoAlpha: 1 });

    const finish = () => {
      gsap.set(tileImg, { autoAlpha: 1 });
      gsap.set(cap, { clipPath: "inset(0% 0% 0% 0%)" });
      gsap.set(overlay, { autoAlpha: 0 });
      gsap.set(box, { clearProps: "transform,clipPath" });
      scroller.style.overflowY = "";
      this.focus.open = false;
      this.busy = false;
      (tile as HTMLButtonElement).focus({ preventScroll: true });
    };

    if (instant) {
      gsap.killTweensOf([box, ...inners]);
      gsap.set(inners, { clipPath: "inset(0% 0% 0% 0%)", y: 0 });
      gsap.set(this.qa("[data-archive-head] [data-line]"), { yPercent: 0 });
      finish();
      return;
    }
    this.busy = true;
    const tl = gsap.timeline({ defaults: { ease: EASE }, onComplete: finish });
    if (this.reduced) tl.timeScale(5);
    tl.to(this.qa("[data-focus] [data-line]"), { yPercent: -110, duration: 0.5, ease: IN, stagger: 0.02 }, 0);
    tl.add(Flip.fit(box, tileImg, { scale: true, duration: 1.15, ease: EASE }) as gsap.core.Tween, 0.1);
    tl.to(inners, { clipPath: "inset(0% 0% 0% 0%)", y: 0, duration: 1, stagger: { amount: 0.5 } }, 0.4);
    tl.to(this.qa("[data-archive-head] [data-line]"), { yPercent: 0, duration: 0.9, ease: OUT, stagger: 0.04 }, 0.55);
  }

}

/* -------------------------------------------------------------------- */
/* Prologue film (real video, or a labelled placeholder built from stills) */
/* -------------------------------------------------------------------- */

class Film {
  private video: HTMLVideoElement | null;
  private tl: gsap.core.Timeline | null = null;
  private onEnded: () => void;
  private endedHandler = () => this.onEnded();

  constructor(el: HTMLElement, reduced: boolean, onEnded: () => void) {
    this.onEnded = onEnded;
    this.video = el.querySelector("[data-film-video]");
    if (this.video) {
      // On show at the exhibition: the film loops until a visitor moves on.
      this.video.loop = true;
      this.video.addEventListener("ended", this.endedHandler);
      return;
    }
    const frames = Array.from(el.querySelectorAll("[data-film-frame]")) as HTMLElement[];
    gsap.set(frames, { autoAlpha: 0 });
    const tl = gsap.timeline({ paused: true, onComplete: () => this.onEnded() });
    const hold = 2.3;
    frames.forEach((f, i) => {
      const at = i * hold;
      tl.fromTo(f, { autoAlpha: 0 }, { autoAlpha: 1, duration: i === 0 ? 1.2 : 0.9, ease: "power1.inOut" }, at);
      if (!reduced) tl.fromTo(f, { scale: 1.12 }, { scale: 1, duration: hold + 1.2, ease: "none" }, at);
      if (i > 0) tl.set(frames[i - 1], { autoAlpha: 0 }, at + 0.95);
    });
    tl.to({}, { duration: 1.4 });
    this.tl = tl;
  }

  /**
   * Plays with sound when the browser allows it. Browsers block audible autoplay until the
   * visitor has interacted with the page, so the film then starts muted and its sound comes
   * on with the first click, tap or key press.
   */
  play() {
    const v = this.video;
    if (!v) return void this.tl?.play();
    v.muted = false;
    v.play().catch(() => {
      v.muted = true;
      void v.play().catch(() => {});
      this.unmuteOnGesture();
    });
  }
  private unlock: ((e?: Event) => void) | null = null;
  get media() {
    return this.video;
  }
  /** Sound on or off for the film; turning it on also counts as the gesture browsers ask for. */
  setSound(on: boolean) {
    const v = this.video;
    if (!v) return;
    v.muted = !on;
    if (on && this.unlock) {
      const u = this.unlock;
      this.unlock = null;
      (["pointerdown", "keydown", "touchstart"] as const).forEach((ev) => window.removeEventListener(ev, u, true));
    }
  }
  private unmuteOnGesture() {
    if (this.unlock) return;
    const v = this.video;
    if (!v) return;
    const events = ["pointerdown", "keydown", "touchstart"] as const;
    this.unlock = (e?: Event) => {
      // The sound button decides for itself.
      if ((e?.target as Element | null)?.closest?.("[data-sound]")) return;
      events.forEach((ev) => window.removeEventListener(ev, this.unlock!, true));
      this.unlock = null;
      v.muted = false;
    };
    events.forEach((e) => window.addEventListener(e, this.unlock!, true));
  }
  pause() {
    if (this.video) this.video.pause();
    else this.tl?.pause();
  }
  restart() {
    if (this.video) {
      this.video.currentTime = 0;
      this.play();
    } else this.tl?.restart();
  }
  destroy() {
    this.unlock?.();
    this.video?.removeEventListener("ended", this.endedHandler);
    this.tl?.kill();
  }
}
