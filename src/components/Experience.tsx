"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef } from "react";
import { Director } from "@/lib/director";
import { LOGO_PATHS, LOGO_VIEWBOX } from "@/lib/logo";
import {
  ARCHIVE_ORDER,
  FILM_KEYS,
  CAMPAIGN,
  CATEGORY_LABEL,
  FILTERS,
  MEDIA_BY_ID,
  PLACEHOLDER_FILM_FRAMES,
  PROLOGUE_FILM,
  SCENES,
  WORLDS,
  WORLD_LABEL,
  specCaption,
  src,
} from "@/lib/media";

const pad = (n: number) => String(n).padStart(2, "0");

/** The making of VESPER: five stages, left to right. Images are outputs of each stage. */
const PROCESS = [
  {
    n: "01",
    stage: "Concept",
    ko: "기획",
    tools: ["Brief", "Moodboard"],
    imgs: [src("v13", "md"), src("v26", "md")],
    text: "One silver frame, two worlds. A brief and a moodboard set the desert and the neon city.",
    out: "Brief",
  },
  {
    n: "02",
    stage: "Image",
    ko: "이미지",
    tools: ["ChatGPT Image", "Krea"],
    imgs: [src("v07", "md"), src("v18", "md")],
    text: "Product renders and model portraits, generated and refined so the frame stays true in both worlds.",
    out: "Stills",
  },
  {
    n: "03",
    stage: "Film",
    ko: "영상",
    tools: ["Seedance"],
    imgs: [FILM_KEYS[5], FILM_KEYS[18]],
    text: "Stills set in motion: the opening film and the Cyberpunk trailer.",
    out: "Films",
  },
  {
    n: "04",
    stage: "Design",
    ko: "디자인",
    tools: ["Figma"],
    imgs: ["/process/design.jpg"],
    text: "Logotype, type, layouts and every scene composed as frames.",
    out: "Frames",
  },
  {
    n: "05",
    stage: "Web",
    ko: "웹",
    tools: ["Claude Code", "Next.js", "GSAP"],
    imgs: ["/process/web.jpg"],
    text: "Built with Claude as an interactive site — scenes, transitions, the archive canvas — and synced back to Figma.",
    out: "",
  },
];

/** Header clocks: the desert and the neon city. */
const CLOCKS = [
  { city: "Seoul", coord: "37.56°N 126.97°E", tz: "Asia/Seoul", label: "KST" },
  { city: "Los Angeles", coord: "34.05°N 118.24°W", tz: "America/Los_Angeles", label: "PST" },
];

/** Scenes listed in the header (01, the logotype, is the VESPER mark on the left). */
const NAV = [0, 2, 3, 4, 5, 6, 7];

/** Each closed contour of the logotype (all commands are absolute, so splitting at M is exact). */
const WEAVE_CONTOURS = LOGO_PATHS.flatMap((d) => d.split(/(?=M)/));
/** A single masked text line. */
function L({ children, className = "", i = false }: { children: React.ReactNode; className?: string; i?: boolean }) {
  return (
    <span className={i ? "mask-i" : "mask"}>
      <span data-line className={`line ${className}`}>
        {children}
      </span>
    </span>
  );
}

/** The supplied VESPER logotype, rendered verbatim from 타이포.svg. */
function Logotype({ light = false }: { light?: boolean }) {
  // A white copy sits on top for dark backgrounds (About); the director fades it in and out.
  if (light)
    return (
      <svg data-logo-light viewBox={LOGO_VIEWBOX} className="absolute inset-0 opacity-0" fill="#ffffff" aria-hidden="true" focusable="false">
        <path d={LOGO_PATHS[0]} />
        <path d={LOGO_PATHS[1]} />
      </svg>
    );
  return (
    <svg viewBox={LOGO_VIEWBOX} fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <path d={LOGO_PATHS[0]} fill="url(#vesper_g0)" />
      <path d={LOGO_PATHS[1]} fill="url(#vesper_g1)" />
      <defs>
        <linearGradient id="vesper_g0" x1="1366.86" y1="0" x2="1366.86" y2="645.9" gradientUnits="userSpaceOnUse">
          <stop stopColor="#7B766C" />
          <stop offset="0.442308" stopColor="#3F3927" />
          <stop offset="1" stopColor="#66564F" />
        </linearGradient>
        <linearGradient id="vesper_g1" x1="3485.93" y1="7.30859" x2="3485.93" y2="663.013" gradientUnits="userSpaceOnUse">
          <stop stopColor="#7B766C" />
          <stop offset="0.442308" stopColor="#3F3927" />
          <stop offset="1" stopColor="#66564F" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/**
 * Curves that run in from the frame edges and become the logotype's outlines.
 * Geometry is laid out by the director. On the film, a difference blend keeps them
 * legible on dark and light; in About they are drawn in ink on white.
 */
function Weave({ about = false }: { about?: boolean }) {
  return (
    <svg
      data-weave={about ? "about" : "film"}
      className={`absolute inset-0 w-full h-full pointer-events-none ${about ? "text-white/85" : "text-white mix-blend-difference"}`}
      aria-hidden="true"
      focusable="false"
    >
      <g data-weave-leads />
      <g data-weave-logo fill="none" stroke="currentColor">
        {WEAVE_CONTOURS.map((d, i) => (
          <path key={i} d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1} />
        ))}
      </g>
    </svg>
  );
}


/** A campaign image frame. `k` names its role in the composition. */
function Frame({ k, id, className, style, cap: showCap = true }: { k: string; id: string; className: string; style?: React.CSSProperties; cap?: boolean }) {
  const cap = specCaption(id);
  return (
    <div data-cframe={k} data-media={id} className={`relative min-h-0 ${className}`} style={style}>
      <div data-cframe-inner className="absolute inset-0 overflow-hidden bg-tint">
        <img data-cimg src={src(id)} alt={MEDIA_BY_ID[id].title} className="absolute inset-0 w-full h-full object-cover" draggable={false} />
      </div>
      {/* Viewfinder marks and small captions, like notes on a contact sheet. */}
      <span className="deco" aria-hidden="true">
        <span className="deco-tl" />
        <span className="deco-tr">{id.toUpperCase()} — VSP/26</span>
        <span className="deco-bl">{MEDIA_BY_ID[id].title}</span>
        <span className="deco-br">{MEDIA_BY_ID[id].world === "shared" ? "AGORA 26" : `${WORLD_LABEL[MEDIA_BY_ID[id].world]} · AGORA 26`}</span>
      </span>
      {/* Spec line under the photo (left out where text sits right below the frame). */}
      {showCap && (
        <p className="spec-cap" aria-hidden="true">
          <span className="spec-text">
            <b>{cap.code}</b> / {cap.line}
          </span>
          {cap.isNew && <span className="spec-new">New frame</span>}
        </p>
      )}
    </div>
  );
}

/**
 * Vertical reel that follows a campaign composition. Each image keeps its own
 * proportions; width, side and spacing are art-directed per position.
 * The last frame is "last": the Cyberpunk one hands its image to the archive.
 */
/**
 * Post-Apocalypse as a free canvas, positioned exactly as in the Figma frame
 * "03 Post-Apocalypse" (1440 px wide). On desktop every value scales with the viewport
 * width; on mobile the items stack in this order (mw: width in %, ma: which side).
 */
type Placed = { k: string; id: string; x: number; y: number; w: number; h: number; mw: number; ma?: "flex-start" | "center" | "flex-end"; bleed?: boolean };
const POST_CANVAS: { h: number; images: Placed[] } = {
  h: 4952,
  images: [
    { k: "product", id: "v28", x: 40, y: 96, w: 553, h: 597, mw: 100 },
    { k: "lead", id: "v17", x: 627, y: 177, w: 336, h: 602, mw: 62, ma: "flex-end" },
    { k: "wide", id: "v34", x: 0, y: 1193, w: 1440, h: 922, mw: 100, bleed: true },
    { k: "r0", id: "v18", x: 449, y: 2349, w: 542, h: 855, mw: 78 },
    { k: "r1", id: "v21", x: 887, y: 2920, w: 513, h: 684, mw: 70, ma: "flex-end" },
    { k: "r2", id: "v19", x: 160, y: 3577, w: 520, h: 282, mw: 80 },
    { k: "last", id: "v22", x: 453, y: 3796, w: 820, h: 410, mw: 100 },
  ],
};
const pos = (x: number, y: number) => ({ "--x": x, "--y": y }) as React.CSSProperties;

/** w: share of the content width (desktop); a: which side the image sits on; gap: space above it. */
type ReelStyle = { w: number; a: "flex-start" | "center" | "flex-end"; gap: string };
const CYBER_REEL: ReelStyle[] = [
  { w: 0.7, a: "flex-start", gap: "10svh" },
  { w: 0.36, a: "flex-end", gap: "12svh" },
  { w: 0.52, a: "flex-start", gap: "10svh" },
  { w: 0.6, a: "center", gap: "14svh" },
];

/** The campaign reel: a vertical run of images under the composition. The end note sits beside the last one. */
function Reel({ ids, styles, children }: { ids: readonly string[]; styles: ReelStyle[]; children: React.ReactNode }) {
  return (
    <div data-reel className="relative shrink-0 w-full flex flex-col px-[var(--m)] pb-[var(--m)]">
      {ids.map((id, i) => {
        const s = styles[i % styles.length];
        const m = MEDIA_BY_ID[id];
        const last = i === ids.length - 1;
        const frame = (
          <Frame
            k={last ? "last" : `r${i}`}
            id={id}
            className="reel-item shrink-0"
            style={{ "--f": s.w, "--ar": m.w / m.h } as React.CSSProperties}
          />
        );
        return last ? (
          <div
            key={id}
            className={`flex flex-col gap-8 md:items-end md:justify-between md:gap-[var(--g)] ${s.a === "flex-end" ? "md:flex-row-reverse" : "md:flex-row"}`}
            style={{ marginTop: s.gap }}
          >
            {frame}
            <div className="shrink-0 md:w-[22vw] flex flex-col justify-end items-start gap-3 t-idx pb-1">{children}</div>
          </div>
        ) : (
          <div key={id} className="flex flex-col" style={{ alignItems: s.a, marginTop: s.gap }}>
            {frame}
          </div>
        );
      })}
    </div>
  );
}

/** Thin vertical progress line for a campaign reel. */
function ReelProgress() {
  return (
    <div className="absolute right-[12px] md:right-[16px] top-[calc(var(--hh)+12px)] bottom-[var(--m)] w-px bg-line pointer-events-none" aria-hidden="true">
      <div data-hbar className="w-full h-full bg-ink origin-top" style={{ transform: "scaleY(0)" }} />
    </div>
  );
}

/** RGB channel split used only by the campaign glitch transition. */
function GlitchFilter() {
  const m = (r: number, g: number, b: number) => `${r} 0 0 0 0  0 ${g} 0 0 0  0 0 ${b} 0 0  0 0 0 1 0`;
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
      <filter id="vesper-rgb" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feColorMatrix in="SourceGraphic" type="matrix" values={m(1, 0, 0)} result="r" />
        <feOffset data-rgb="r" in="r" dx="0" dy="0" result="ro" />
        <feColorMatrix in="SourceGraphic" type="matrix" values={m(0, 1, 0)} result="g" />
        <feColorMatrix in="SourceGraphic" type="matrix" values={m(0, 0, 1)} result="b" />
        <feOffset data-rgb="b" in="b" dx="0" dy="0" result="bo" />
        <feBlend in="ro" in2="g" mode="screen" result="rg" />
        <feBlend in="rg" in2="bo" mode="screen" />
      </filter>
    </svg>
  );
}

export default function Experience() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!root.current) return;
    const d = new Director(root.current);
    d.init();
    if (process.env.NODE_ENV !== "production") (window as unknown as { __vesper: Director }).__vesper = d;
    return () => d.destroy();
  }, []);

  return (
    <main ref={root} className="stage" aria-roledescription="Scene-based experience">
      <p className="sr-only" aria-live="polite" data-live />
      <GlitchFilter />

      {/* ============================================================ */}
      {/* 01 — HERO                                                     */}
      {/* ============================================================ */}
      <section data-scene="1" className="scene" aria-label="VESPER">
        <div className="absolute inset-0 flex flex-col justify-between py-[26px] md:py-[30px]">
          <div className="grid12 items-start">
            <div className="col-span-6 t-nav">
              <L>Futuristic Eyewear</L>
            </div>
            <div className="col-span-6 text-right t-idx">
              <L>AGORA / 2026</L>
            </div>
          </div>

          <div>
            <div data-hero-slot className="mx-auto" style={{ width: "90vw", aspectRatio: "4300 / 664" }} />
            <div className="grid12 mt-5 md:mt-7">
              <div className="col-span-8 md:col-span-6 t-nav">
                <L>A study in form and perception</L>
              </div>
              <div className="col-span-4 md:col-span-6 text-right t-idx text-mute">
                <L>(01)</L>
              </div>
            </div>
          </div>

          <div className="grid12 items-end">
            <div className="col-span-8 md:col-span-6 t-idx">
              <L>
                <span className="inline-flex items-center gap-3">
                  Scroll to explore <span className="scroll-cue" aria-hidden="true" />
                </span>
              </L>
            </div>
            <div className="col-span-4 md:col-span-6 text-right t-idx text-mute">
              <L>01 / 06</L>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 02 — ABOUT                                                    */}
      {/* ============================================================ */}
      <section data-scene="2" className="scene" aria-label="About VESPER">
        {/* The opening film keeps playing behind About, under a dark veil. */}
        <div data-about-bg className="absolute inset-0 bg-black" aria-hidden="true">
          {PROLOGUE_FILM && <video data-about-video src={PROLOGUE_FILM} muted loop playsInline preload="auto" className="w-full h-full object-cover" />}
          <div className="absolute inset-0 bg-black/60" />
        </div>
        {/* Organic curves run in from the edges and draw the logotype outline where it settles. */}
        <Weave about />

        <div className="absolute inset-x-0 top-0 bottom-[var(--band)] flex flex-col items-center px-[var(--m)] pt-[calc(var(--hh)+7svh)] md:pt-[17svh]">
          {/* The logotype docks here. */}
          <div data-about-slot className="w-[82vw] md:w-[44vw] shrink-0" style={{ aspectRatio: "4300 / 664" }} />

          <svg data-about-rule viewBox="0 0 100 4" className="w-[22vw] md:w-[8vw] h-auto mt-[5svh] md:mt-[6svh] shrink-0 text-white" aria-hidden="true" focusable="false">
            <path d="M0 2Q50 -0.4 100 2Q50 4.4 0 2Z" fill="currentColor" />
          </svg>

          <div data-scroll className="min-h-0 overflow-y-auto mt-[4svh] md:mt-[4.5svh] w-full flex flex-col items-center gap-[3.2svh] text-center text-white/70">
            <L className="max-w-[34rem] md:max-w-[44vw] t-about-ko">
              <p lang="ko">VESPER는 유려한 곡선과 정교한 금속 구조가 조화를 이루는 퓨처리스틱 아이웨어 브랜드이다. 얼굴의 윤곽을 따라 흐르는 실버 메탈 프레임과 무한한 연결을 상징하는 인피니티 힌지를 통해 독창적인 실루엣을 완성했다. 은은한 그라데이션 렌즈와 서로 다른 소재의 대비는 미래적인 감각에 우아함을 더하며, 기능을 넘어 하나의 조형적 오브제로서 새로운 아이웨어의 가능성을 제안한다.</p>
            </L>
            <L className="max-w-[40rem] md:max-w-[56vw] t-about-en">
              <p>VESPER is a futuristic eyewear brand that combines fluid curves with refined metal craftsmanship. Its sculptural silver frame follows the natural contours of the face, while the infinity-inspired hinges create a distinctive, continuous silhouette. Soft gradient lenses and contrasting materials bring a sense of elegance to its futuristic aesthetic. Beyond functionality, VESPER reimagines eyewear as a wearable sculptural statement.</p>
            </L>
          </div>
        </div>

        {/* Keyframes of the background film: the strip runs with playback, the current frame centred and lit. */}
        <div data-about-band className="absolute inset-x-0 bottom-0 h-[var(--band)] bg-black/30 overflow-hidden">
          <div data-about-strip className="absolute left-0 top-[8px] bottom-[34px] flex gap-[5px] will-change-transform">
            {[0, 1, 2].flatMap((copy) =>
              FILM_KEYS.map((k, i) => (
                <div key={`${copy}-${i}`} data-about-tile={i} className="key-frame h-full aspect-video shrink-0 overflow-hidden bg-white/5">
                  <img src={k} alt="" className="w-full h-full object-cover" draggable={false} />
                </div>
              )),
            )}
          </div>
          <div className="absolute left-1/2 top-0 bottom-[30px] w-px bg-white/80 pointer-events-none" aria-hidden="true" />
          {/* Film timeline: elapsed, progress, length. */}
          <div className="absolute inset-x-0 bottom-0 h-[30px] px-[var(--m)] flex items-center gap-4 t-cap text-white/80" aria-hidden="true">
            <span data-about-time className="tabular-nums">00:00</span>
            <span className="relative flex-1 h-px bg-white/20">
              <span data-about-progress className="absolute inset-0 bg-white/80 origin-left" style={{ transform: "scaleX(0)" }} />
            </span>
            <span data-about-length className="tabular-nums text-white/50">00:00</span>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 03 — CAMPAIGN 01 · POST-APOCALYPSE (free canvas from Figma)      */}
      {/* ============================================================ */}
      <section data-scene="3" className="scene" aria-label="Campaign 01, Post-Apocalypse">
        {/* The reel scrolls beneath the header line, never under it. */}
        <div className="absolute inset-0 overflow-hidden [clip-path:inset(var(--hh)_0_0_0)]">
        <div data-track className="absolute left-0 top-0 w-full flex flex-col will-change-transform">
        <div className="canvas" style={{ "--ch": POST_CANVAS.h } as React.CSSProperties}>
          {POST_CANVAS.images.map((p) => (
            <Frame
              key={p.id}
              k={p.k}
              id={p.id}
              className={`place place-box ${p.bleed ? "place-bleed" : ""}`}
              style={{ "--x": p.x, "--y": p.y, "--w": p.w, "--h": p.h, "--mw": p.mw, "--ma": p.ma ?? "flex-start" } as React.CSSProperties}
            />
          ))}
          <div className="place t-idx" style={pos(40, 749)}>
            <L>N°001 / Campaign</L>
          </div>
          <h2 className="place t-campaign" style={pos(40, 779)}>
            <L>Chapter 01</L>
          </h2>
          <div className="place flex flex-col items-start gap-4 t-idx" style={pos(627, 814)}>
            <L>One form. Two perspectives.</L>
            <L className="text-mute">Scroll ↓</L>
          </div>
          <div className="place flex flex-col items-start gap-3 t-idx" style={pos(40, 4866)}>
            <L>01 / Post-Apocalypse — End</L>
            <button data-goto-scene="4" className="u-link self-start">
              <L i>Next — 02 / Cyberpunk →</L>
            </button>
          </div>
        </div>
        </div>
        </div>
        <ReelProgress />
      </section>

      {/* ============================================================ */}
      {/* 04 — CAMPAIGN 02 · CYBERPUNK (asymmetric, portrait-led)        */}
      {/* ============================================================ */}
      <section data-scene="4" className="scene" aria-label="Campaign 02, Cyberpunk">
        {/* The reel scrolls beneath the header line, never under it. */}
        <div className="absolute inset-0 overflow-hidden [clip-path:inset(var(--hh)_0_0_0)]">
        <div data-track className="absolute left-0 top-0 w-full flex flex-col will-change-transform">
        <div data-comp className="relative shrink-0 w-full h-svh grid12 grid-rows-12 gap-y-[var(--g)] pt-[calc(var(--hh)+12px)] pb-[var(--m)]">
          <div className="col-start-1 col-end-13 row-start-1 row-end-3 md:col-end-5 md:row-end-4">
            <div className="t-idx">
              <L>N°002 / Campaign</L>
            </div>
            <h2 className="t-campaign mt-2 md:mt-4">
              <L>Cyberpunk</L>
            </h2>
          </div>
          <Frame k="portrait" id={CAMPAIGN.cyber.portrait} className="col-start-1 col-end-9 row-start-3 row-end-13 md:col-start-5 md:col-end-10 md:row-start-1" />
          <Frame k="product" id={CAMPAIGN.cyber.product} cap={false} className="col-start-9 col-end-13 row-start-3 row-end-6 md:col-start-10 md:row-start-1 md:row-end-5" />
          <Frame k="detail" id={CAMPAIGN.cyber.detail} className="col-start-9 col-end-13 row-start-6 row-end-13 md:col-start-2 md:col-end-5 md:row-start-6" />
          <Frame k="city" id={CAMPAIGN.cyber.city} className="hidden md:block md:col-start-11 md:col-end-13 md:row-start-6 md:row-end-13" />
          <div className="hidden md:flex col-start-10 col-end-13 row-start-5 row-end-6 flex-col justify-center items-start gap-2 t-idx">
            <L>One form. Two perspectives.</L>
            <button data-goto-scene="3" className="u-link">
              <L i>← 01 / Post-Apocalypse</L>
            </button>
            <L className="text-mute">Scroll ↓</L>
          </div>
        </div>
        <Reel ids={CAMPAIGN.cyber.reel} styles={CYBER_REEL}>
          <L>02 / Cyberpunk — End</L>
          <button data-goto-scene="5" className="u-link self-start">
            <L i>Next — Archive →</L>
          </button>
        </Reel>
        </div>
        </div>
        <ReelProgress />
      </section>

      {/* ============================================================ */}
      {/* 05 — ARCHIVE                                                  */}
      {/* ============================================================ */}
      <section data-scene="5" className="scene" aria-label="Visual archive">
        {/* An endless canvas: frames scattered across white, dragged or scrolled in any direction. */}
        <div data-archive-scroll data-canvas className="absolute inset-x-0 bottom-0 top-[var(--hh)] overflow-hidden touch-none select-none">
          <div data-archive-grid className="absolute inset-0">
              {ARCHIVE_ORDER.map((id) => {
                const m = MEDIA_BY_ID[id];
                return (
                  <button key={id} data-tile={id} className="tile" aria-label={`Open ${m.title}, ${CATEGORY_LABEL[m.cat]}`}>
                    <span data-tile-space className="block">
                    <span data-tile-inner className="block">
                      <span data-tile-img className="tile-img block" style={{ aspectRatio: `${m.w} / ${m.h}` }}>
                        <img src={src(id, "md")} alt="" loading="lazy" draggable={false} />
                      </span>
                      <span data-tile-cap className="spec-tile block pt-2.5">
                        <span>
                          <b>{specCaption(id).code}</b> / {specCaption(id).line}
                        </span>
                        {specCaption(id).isNew && <span className="spec-new block mt-1.5">New frame</span>}
                      </span>
                    </span>
                    </span>
                  </button>
                );
              })}
            </div>
        </div>

        <div data-archive-head className="pointer-events-none absolute inset-x-0 bottom-0 top-[var(--hh)] z-[3]">
          <div className="absolute left-[var(--m)] top-4 t-idx space-y-1">
            <L>N°003 / Archive</L>
            <L className="text-mute">
              <span data-archive-hint>Drag to explore</span> · <span data-archive-count>33</span> frames
            </L>
          </div>
          <div className="absolute right-[var(--m)] top-4 t-idx pointer-events-auto">
            <L i>
              <span className="flex gap-5" role="group" aria-label="Archive layout">
                <button data-mode="canvas" aria-pressed="true" className="mode-btn u-link">
                  <svg viewBox="0 0 12 12" aria-hidden="true">
                    <rect x="0.5" y="1" width="4" height="3" />
                    <rect x="7" y="0.5" width="3" height="4" />
                    <rect x="2.5" y="7" width="3" height="4.5" />
                    <rect x="8" y="7.5" width="3.5" height="3" />
                  </svg>
                  Canvas
                </button>
                <button data-mode="grid" aria-pressed="false" className="mode-btn u-link">
                  <svg viewBox="0 0 12 12" aria-hidden="true">
                    <rect x="0.5" y="0.5" width="4.5" height="4.5" />
                    <rect x="7" y="0.5" width="4.5" height="4.5" />
                    <rect x="0.5" y="7" width="4.5" height="4.5" />
                    <rect x="7" y="7" width="4.5" height="4.5" />
                  </svg>
                  Grid
                </button>
              </span>
            </L>
          </div>
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-white via-white/80 to-transparent" />
          <div className="arch-filters absolute inset-x-0 bottom-[var(--m)] flex flex-col items-center gap-2">
            <L>
              <span className="flex flex-wrap justify-center" role="group" aria-label="Filter by world">
                {WORLDS.map((w) => (
                  <button key={w} data-world={w} aria-pressed={w === "all"} className="arch-filter">
                    {w === "all" ? "All Works" : WORLD_LABEL[w]}
                    <sup data-count />
                  </button>
                ))}
              </span>
            </L>
            <L>
              <span className="flex flex-wrap justify-center arch-filter-sm" role="group" aria-label="Filter by type">
                {FILTERS.map((f) => (
                  <button key={f} data-filter={f} aria-pressed={f === "all"} className="arch-filter">
                    {f === "all" ? "All" : CATEGORY_LABEL[f]}
                    <sup data-count />
                  </button>
                ))}
              </span>
            </L>
          </div>
          <div className="absolute right-[var(--m)] bottom-[var(--m)] t-idx pointer-events-auto">
            <button data-goto-scene="6" className="u-link">
              <L i>Next — Outro →</L>
            </button>
          </div>
        </div>

        {/* Focus view */}
        <div data-focus className="absolute inset-0 invisible z-[5]" role="dialog" aria-modal="true" aria-label="Archive image">
          <div className="absolute inset-0 grid12 pt-[calc(var(--hh)+16px)] pb-[var(--m)] gap-y-6 grid-rows-[minmax(0,1fr)_auto] md:grid-rows-1">
            <div data-focus-stage className="col-span-12 md:col-span-7 relative min-h-0" />
            <div className="col-span-12 md:col-start-9 md:col-span-4 flex flex-col justify-between gap-6 min-h-0">
              <div>
                <div className="flex justify-between t-cap">
                  <L>
                    <span data-focus-index>01 / 30</span>
                  </L>
                  <L className="text-mute">
                    <span data-focus-cat>Product</span>
                  </L>
                </div>
                <h3 className="t-h2 mt-4 md:mt-8">
                  <L>
                    <span data-focus-title>Title</span>
                  </L>
                </h3>
                <p className="t-body mt-3 md:mt-5 max-w-[26rem]">
                  <L>
                    <span data-focus-desc>Description</span>
                  </L>
                </p>
              </div>
              <div className="flex items-end justify-between border-t border-line pt-4 t-nav">
                <div className="flex gap-6">
                  <button data-focus-prev className="u-link">
                    <L i>← Prev</L>
                  </button>
                  <button data-focus-next className="u-link">
                    <L i>Next →</L>
                  </button>
                </div>
                <button data-focus-close className="u-link">
                  <L i>Close (×)</L>
                </button>
              </div>
            </div>
          </div>
          <div data-focus-img className="focus-img">
            <img src={src(ARCHIVE_ORDER[0])} alt="" />
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 06 — OUTRO                                                    */}
      {/* ============================================================ */}
      <section data-scene="6" className="scene text-white" aria-label="Closing">
        <div data-outro-bg className="absolute inset-0 bg-black" aria-hidden="true" />
        {/* A lens-shaped window onto the film: it opens from a slit and drifts with the pointer. */}
        <div data-outro-lens className="outro-lens" aria-hidden="true">
          {PROLOGUE_FILM && <video data-outro-video src={PROLOGUE_FILM} muted loop playsInline preload="none" />}
        </div>
        <div className="absolute inset-0 flex flex-col pt-[var(--hh)] pb-[var(--m)]">
          <div className="flex-1 flex flex-col justify-center">
            <div data-outro-slot className="mx-auto w-[88vw] md:w-[80vw]" style={{ aspectRatio: "4300 / 664" }} />
          </div>
          <div className="grid12 items-end mb-8 md:mb-10">
            <p className="col-span-12 md:col-span-7 t-display">
              <L>Beyond the way</L>
              <L>we see.</L>
            </p>
            <p className="col-span-12 md:col-start-9 md:col-span-4 t-idx text-white/60 md:text-right">
              <L>N°005 / End of film</L>
              <L>One frame · Two worlds · AGORA 26</L>
            </p>
          </div>
          <div className="grid12 gap-y-3 border-t border-white/20 pt-4 mx-[var(--m)] !px-0 t-idx">
            <span className="col-span-6 md:col-span-4">
              <L>AGORA / 2026</L>
            </span>
            <span className="col-span-6 md:col-span-4 text-right md:text-left">
              <L>VESPER — Eyewear Project</L>
            </span>
            <span className="col-span-12 md:col-span-4 md:text-right flex md:justify-end gap-6">
              <button data-restart className="u-link t-idx">
                <L i>Back to beginning ↺</L>
              </button>
              <button data-goto-scene="7" className="u-link t-idx">
                <L i>Process →</L>
              </button>
            </span>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 07 — PROCESS                                                  */}
      {/* ============================================================ */}
      <section data-scene="7" className="scene" aria-label="Process">
        <div className="absolute inset-0 flex flex-col pt-[calc(var(--hh)+20px)] pb-[var(--m)] px-[var(--m)]">
          <div className="flex items-end justify-between gap-10">
            <div>
              <div className="t-idx">
                <L>N°004 / Process</L>
              </div>
              <h2 className="t-h1 mt-3">
                <L>From prompt to page.</L>
              </h2>
            </div>
            <p className="t-body text-mute max-w-[26rem]">
              <L>How VESPER was made: five stages, from a brief to a working site, with AI at every step.</L>
            </p>
          </div>

          {/* The flow: a fluid line runs through every stage. */}
          <div data-process className="relative flex-1 min-h-0 mt-[7svh]">
            <svg data-process-line className="absolute inset-0 w-full h-full overflow-visible pointer-events-none" aria-hidden="true">
              <path fill="none" stroke="currentColor" strokeWidth="1" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1} />
            </svg>
            <ol className="relative grid grid-cols-5 gap-[var(--g)] content-start">
              {PROCESS.map((p) => (
                <li key={p.n} data-step className="relative flex flex-col min-h-0">
                  <span data-node className="process-node" />
                  <div className="flex items-baseline justify-between t-idx mt-6">
                    <L>{p.n}</L>
                    {p.out && <L className="text-mute">{p.out} →</L>}
                  </div>
                  <h3 className="t-h3 mt-2">
                    <L>
                      {p.stage} <span className="text-mute">{p.ko}</span>
                    </L>
                  </h3>
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {p.tools.map((t) => (
                      <span key={t} data-chip className="process-chip">
                        {t}
                      </span>
                    ))}
                  </div>
                  <div data-step-img className="relative mt-4 aspect-[4/3] flex gap-1.5 overflow-hidden">
                    {p.imgs.map((im) => (
                      <img key={im} src={im} alt="" className="min-w-0 flex-1 h-full object-cover bg-tint" draggable={false} />
                    ))}
                  </div>
                  <p className="t-body text-[15px] leading-[1.5] mt-4 max-w-[22rem]">
                    <L>{p.text}</L>
                  </p>
                </li>
              ))}
            </ol>
          </div>

          <div className="flex justify-between items-end mt-6 border-t border-line pt-4 t-idx">
            <L>Image · Film · Design · Web — AGORA 2026</L>
            <button data-goto-scene="6" className="u-link">
              <L i>← Outro</L>
            </button>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 00 — PROLOGUE                                                 */}
      {/* ============================================================ */}
      <section data-scene="0" className="scene z-[60]" aria-label="Prologue">
        <div data-prologue-bg className="absolute inset-0 bg-black" />
        <div data-film className="film absolute inset-0">
          {PROLOGUE_FILM ? (
            <video data-film-video src={PROLOGUE_FILM} muted playsInline preload="auto" />
          ) : (
            PLACEHOLDER_FILM_FRAMES.map((id) => <img key={id} data-film-frame src={src(id)} alt="" />)
          )}
        </div>
        {/* Film → logotype: curves run in from the frame edges and become the letter outlines.
            Geometry is laid out by the director; difference blend keeps them legible on film and on white. */}
        <Weave />
      </section>


      {/* ============================================================ */}
      {/* Chapter detail view (campaign images)                         */}
      {/* ============================================================ */}
      <div data-lb className="absolute inset-0 z-[48] invisible" role="dialog" aria-modal="true" aria-label="Image detail">
        <div data-lb-bg className="absolute inset-0 bg-canvas" />
        <div className="absolute inset-0 grid12 pt-[calc(var(--hh)+16px)] pb-[var(--m)] gap-y-6 grid-rows-[minmax(0,1fr)_auto] md:grid-rows-1">
          <div data-lb-stage className="col-span-12 md:col-span-7 relative min-h-0" />
          <div className="col-span-12 md:col-start-9 md:col-span-4 flex flex-col justify-between gap-6 min-h-0">
            <div>
              <div className="flex justify-between t-cap">
                <L>
                  <span data-lb-index>01 / 07</span>
                </L>
                <L className="text-mute">
                  <span data-lb-cat>Campaign</span>
                </L>
              </div>
              <h3 className="t-h2 mt-4 md:mt-8">
                <L>
                  <span data-lb-title>Title</span>
                </L>
              </h3>
              <p className="t-body mt-3 md:mt-5 max-w-[26rem]">
                <L>
                  <span data-lb-desc>Description</span>
                </L>
              </p>
            </div>
            <div className="flex items-end justify-between border-t border-line pt-4 t-nav">
              <div className="flex gap-6">
                <button data-lb-prev className="u-link">
                  <L i>← Prev</L>
                </button>
                <button data-lb-next className="u-link">
                  <L i>Next →</L>
                </button>
              </div>
              <button data-lb-close className="u-link">
                <L i>Close (×)</L>
              </button>
            </div>
          </div>
        </div>
        <div data-lb-img className="absolute overflow-hidden">
          <img src={src(CAMPAIGN.post.product)} alt="" className="w-full h-full object-cover" draggable={false} />
        </div>
      </div>

      {/* Cursor: a lens that opens up over images (fine pointers only). */}
      <div data-cursor className="cursor" aria-hidden="true">
        <svg viewBox="0 0 40 20" className="cursor-lens">
          <path d="M1 10Q20 -1.5 39 10Q20 21.5 1 10Z" />
        </svg>
        <span className="cursor-label">View</span>
      </div>

      {/* ============================================================ */}
      {/* Persistent header + logotype                                  */}
      {/* ============================================================ */}
      <header data-header className="absolute inset-x-0 top-0 h-[var(--hh)] z-[50] px-[var(--m)] flex justify-between gap-6 items-center invisible">
        <button data-home className="h-full w-[120px] max-md:w-[96px] shrink-0" aria-label="VESPER — back to the start" />
        {/* Two cities, two worlds: live local time, like a studio header. */}
        <div className="header-meta flex gap-10 mr-auto ml-[6vw]" aria-hidden="true">
          {CLOCKS.map((c) => (
            <span key={c.tz} className="block">
              {c.city} {c.coord}
              <br />
              <span data-clock={c.tz}>00:00:00</span> {c.label}
            </span>
          ))}
        </div>
        {/* Every scene is one click away; the current one is lit. */}
        <nav data-nav className="flex gap-x-7 t-nav whitespace-nowrap" aria-label="Scenes">
          {NAV.map((i) => (
            <button key={i} data-nav-goto={i} className="nav-item u-link">
              <span className="mask">
                <span data-nav-line className="line">{i === 0 ? "Intro" : SCENES[i].name}</span>
              </span>
            </button>
          ))}
        </nav>
      </header>

      {/* Shared-element carrier: an image flies between frames of two scenes. */}
      <div data-flyer className="absolute inset-0 z-[30] pointer-events-none invisible" aria-hidden="true">
        <img className="pimg" src={src(CAMPAIGN.post.product)} alt="" />
      </div>
      {/* Campaign glitch layer: horizontal slices of both compositions. */}
      <div data-glitch className="absolute inset-0 z-[31] pointer-events-none invisible bg-canvas overflow-hidden" aria-hidden="true" />

      <div data-logo className="logo" aria-hidden="true">
        <Logotype />
        <Logotype light />
        <div data-logo-sheen className="logo-sheen" />
      </div>
    </main>
  );
}
