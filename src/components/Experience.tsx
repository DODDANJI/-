"use client";
/* eslint-disable @next/next/no-img-element */

import BrandPage from "./BrandPage";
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
    word: "BRIEF",
    prompt: "brief.md\n› one silver frame / two worlds\n› desert at dusk — city at night\n› AGORA 2026, VESPER",
    stage: "Concept",
    koText: "하나의 실버 프레임, 두 개의 세계. 브리프와 무드보드로 사막과 네온 도시의 방향을 정한다.",
    ko: "기획",
    tools: ["Brief", "Moodboard"],
    imgs: [src("v13", "md"), src("v26", "md")],
    text: "One silver frame, two worlds. A brief and a moodboard set the desert and the neon city.",
    out: "Brief",
  },
  {
    n: "02",
    word: "PROMPT",
    prompt: "prompt ›\nfuturistic eyewear, one polished silver wire, infinity hinge, amber-to-clear gradient lens, model in desert wind, golden hour, editorial, 85mm --ar 4:5 --style raw",
    stage: "Image",
    koText: "제품 렌더와 모델 컷을 생성하고 다듬어, 두 세계 어디에서도 프레임의 형태가 흐트러지지 않게 한다.",
    ko: "이미지",
    tools: ["ChatGPT Image", "Krea"],
    imgs: [src("v07", "md"), src("v18", "md")],
    text: "Product renders and model portraits are generated and refined so the frame stays true in both worlds.",
    out: "Stills",
  },
  {
    n: "03",
    word: "MOTION",
    prompt: "seedance › image to video\n› 12 s · 24 fps · slow push-in\n› hair in the wind, a flare crosses the lens\n› then the city: neon, rain, a turn of the head",
    stage: "Film",
    koText: "스틸 이미지에 움직임을 더해 오프닝 필름과 사이버펑크 트레일러를 만든다.",
    ko: "영상",
    tools: ["Seedance"],
    imgs: [FILM_KEYS[5], FILM_KEYS[18]],
    text: "Stills are set in motion: the opening film and the Cyberpunk trailer.",
    out: "Films",
  },
  {
    n: "04",
    word: "LAYOUT",
    prompt: "figma › frames 02 – 07\n› 1440 × 900 · grid 12 · margin 40\n› Inter / IBM Plex Mono\n› VSP/26 — every scene as a frame",
    stage: "Design",
    koText: "로고타입과 타이포그래피, 레이아웃, 그리고 모든 장면을 프레임으로 구성한다.",
    ko: "디자인",
    tools: ["Figma"],
    imgs: ["/process/design.jpg"],
    text: "Logotype, type, layouts and every scene are composed as frames.",
    out: "Frames",
  },
  {
    n: "05",
    word: "CODE",
    prompt: "claude ›\nmake the archive an endless canvas, no overlaps;\nthe grid scrolls with an end;\nopen each lens as it scrolls in.",
    stage: "Web",
    koText: "Claude와 함께 장면과 전환, 아카이브 캔버스를 갖춘 인터랙티브 사이트로 구현하고, 다시 피그마에 동기화한다.",
    ko: "웹",
    tools: ["Claude Code", "Next.js", "GSAP"],
    imgs: ["/process/web.jpg"],
    text: "The site is built with Claude — scenes, transitions, the archive canvas — and synced back to Figma.",
    out: "",
  },
];

/** Designer profile: contact rows. */
const DESIGNER_LINKS = [
  { k: "Name", v: "Kim Doyeon / 김도연" },
  { k: "Email", v: "feelhsdy@naver.com", href: "mailto:feelhsdy@naver.com" },
  { k: "Instagram", v: "@doyeon2022", href: "https://www.instagram.com/doyeon2022/" },
  { k: "Project", v: "VESPER — Futuristic Eyewear" },
  { k: "Exhibition", v: "AGORA 2026" },
];

/** Header clocks: the desert and the neon city. */
const CLOCKS = [
  { city: "Seoul", coord: "37.56°N 126.97°E", tz: "Asia/Seoul", label: "KST" },
  { city: "Los Angeles", coord: "34.05°N 118.24°W", tz: "America/Los_Angeles", label: "PST" },
];

/** Scenes listed in the header (01, the logotype, is the VESPER mark on the left). */
const NAV = [0, 2, 3, 4, 5, 6, 7, 8, 9, 10];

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
function Weave({ which = "film" }: { which?: "film" | "about" | "outro" }) {
  return (
    <svg
      data-weave={which}
      className={`absolute inset-0 w-full h-full pointer-events-none ${which !== "film" ? "text-white/85" : "text-white mix-blend-difference"}`}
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
function Frame({ k, id, n, className, style, cap: showCap = true }: { k: string; id: string; n?: number; className: string; style?: React.CSSProperties; cap?: boolean }) {
  const cap = specCaption(id);
  return (
    <div data-cframe={k} data-media={id} className={`relative min-h-0 ${className}`} style={style}>
      <div data-cframe-inner className="absolute inset-0 overflow-hidden bg-tint">
        <img data-cimg src={src(id)} alt={MEDIA_BY_ID[id].title} className="absolute inset-0 w-full h-full object-cover" draggable={false} />
      </div>
      {/* Text as point and line: one number at the corner (a point), one row underneath (a line). */}
      <span className="deco" aria-hidden="true">
        {n ? <span className="deco-pt">{String(n).padStart(2, "0")}</span> : null}
      </span>
      {showCap && (
        <p className="spec-cap" aria-hidden="true">
          <span className="spec-row">
            {cap.code} — {MEDIA_BY_ID[id].title}
          </span>
        </p>
      )}
    </div>
  );
}

/**
 * Chapters as free canvases, positioned exactly as in their Figma frames
 * (1440 px wide). The frame keyed "last" in Cyberpunk hands its image to the archive. On desktop every value scales with the viewport
 * width; on mobile the items stack in this order (mw: width in %, ma: which side).
 */
type Placed = { k: string; id: string; x: number; y: number; w: number; h: number; mw: number; ma?: "flex-start" | "center" | "flex-end"; bleed?: boolean };
const POST_CANVAS: { h: number; images: Placed[] } = {
  h: 6946,
  images: [
    { k: "r0", id: "v18", x: 449, y: 2349, w: 542, h: 855, mw: 78 },
    { k: "r2", id: "v19", x: 160, y: 3577, w: 520, h: 282, mw: 80 },
    { k: "r1", id: "v21", x: 887, y: 2920, w: 513, h: 684, mw: 70, ma: "flex-end" },
    { k: "wide", id: "v34", x: 0, y: 1193, w: 1440, h: 922, mw: 100, bleed: true },
    { k: "product", id: "v28", x: 40, y: 96, w: 553, h: 597, mw: 100 },
    { k: "r3", id: "v22", x: 453, y: 3796, w: 820, h: 410, mw: 100 },
    { k: "lead", id: "v17", x: 627, y: 177, w: 336, h: 602, mw: 62, ma: "flex-end" },
    { k: "r5", id: "v35", x: 86, y: 4585, w: 514, h: 496, mw: 76 },
    { k: "r6", id: "v36", x: 724, y: 4684, w: 534, h: 298, mw: 86, ma: "flex-end" },
    { k: "last", id: "v33", x: 89, y: 5124, w: 402, h: 394, mw: 64 },
  ],
};
/** Cyberpunk as a free canvas, from the Figma frame "04 Cyberpunk" (stacking order kept). */
const CYBER_CANVAS: { h: number; images: Placed[] } = {
  h: 6640,
  images: [
    { k: "r8", id: "v37", x: 735, y: 4810, w: 584, h: 779, mw: 70, ma: "flex-end" },
    { k: "r9", id: "v38", x: 120, y: 4810, w: 584, h: 779, mw: 70 },
    { k: "portrait", id: "v26", x: 777, y: 238, w: 559, h: 701, mw: 100 },
    { k: "r0", id: "v31", x: 238, y: 409, w: 290, h: 360, mw: 62 },
    { k: "r1", id: "v39", x: 833, y: 1199, w: 284, h: 378, mw: 56, ma: "flex-end" },
    { k: "r2", id: "v40", x: 175, y: 1418, w: 510, h: 680, mw: 84 },
    { k: "r3", id: "v41", x: 339, y: 2770, w: 287, h: 383, mw: 58 },
    { k: "r4", id: "v42", x: 833, y: 2267, w: 434, h: 578, mw: 78, ma: "flex-end" },
    { k: "r5", id: "v43", x: 281, y: 4066, w: 451, h: 184, mw: 90 },
    { k: "r6", id: "v44", x: 852, y: 3604, w: 485, h: 646, mw: 80, ma: "flex-end" },
    { k: "r7", id: "v45", x: 233, y: 5918, w: 393, h: 524, mw: 66 },
    { k: "last", id: "v46", x: 664, y: 6115, w: 393, h: 367, mw: 70, ma: "flex-end" },
  ],
};
/** The free canvas a chapter is laid out on (positions from its Figma frame). */
function Canvas({ spec, children }: { spec: { h: number; images: Placed[] }; children: React.ReactNode }) {
  // Numbered in reading order (top to bottom, then left to right), whatever the stacking order.
  const order = spec.images.slice().sort((a, b) => a.y - b.y || a.x - b.x).map((p) => p.id);
  return (
    <div className="canvas" style={{ "--ch": spec.h } as React.CSSProperties}>
      {spec.images.map((p) => (
        <Frame
          key={p.id}
          k={p.k}
          id={p.id}
          n={order.indexOf(p.id) + 1}
          className={`place place-box ${p.bleed ? "place-bleed" : ""}`}
          style={{ "--x": p.x, "--y": p.y, "--w": p.w, "--h": p.h, "--mw": p.mw, "--ma": p.ma ?? "flex-start" } as React.CSSProperties}
        />
      ))}
      {children}
    </div>
  );
}
/** Chapter 03: the frame itself, five product views, after the Figma frame's vertical-title layout. */
const C3_CANVAS: { h: number; images: Placed[] } = {
  h: 3160,
  images: [
    { k: "r0", id: "v47", x: 300, y: 110, w: 840, h: 1050, mw: 92 },
    { k: "r1", id: "v48", x: 900, y: 1290, w: 460, h: 575, mw: 70, ma: "flex-end" },
    { k: "r2", id: "v49", x: 180, y: 1400, w: 520, h: 693, mw: 76 },
    { k: "r3", id: "v50", x: 760, y: 2020, w: 560, h: 700, mw: 80, ma: "flex-end" },
    { k: "last", id: "v51", x: 160, y: 2250, w: 480, h: 600, mw: 72 },
  ],
};
const pos = (x: number, y: number) => ({ "--x": x, "--y": y }) as React.CSSProperties;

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
        <Weave which="about" />

        {/* Positions after the Figma frame "02 About" (1440 × 900). */}
        <div className="absolute inset-x-0 top-0 bottom-[calc(var(--band)+var(--band-lift))] flex flex-col items-center px-[var(--m)] pt-[calc(var(--hh)+7svh)] md:pt-[28.7svh]">
          {/* The logotype docks here. */}
          <div data-about-slot className="w-[82vw] md:w-[28.5vw] shrink-0" style={{ aspectRatio: "4300 / 664" }} />

          <svg data-about-rule viewBox="0 0 100 4" className="w-[22vw] md:w-[8vw] h-auto mt-[5svh] md:mt-[7.9svh] shrink-0 text-white" aria-hidden="true" focusable="false">
            <path d="M0 2Q50 -0.4 100 2Q50 4.4 0 2Z" fill="currentColor" />
          </svg>

          <div data-scroll className="min-h-0 overflow-y-auto md:overflow-hidden mt-[4svh] md:mt-[7svh] w-full flex flex-col items-center gap-[3.2svh] md:gap-[var(--about-gap)] text-center text-white/70">
            <L className="max-w-[34rem] md:max-w-[62vw] t-about-ko">
              <p lang="ko">VESPER는 유려한 곡선과 정교한 금속 구조가 조화를 이루는 퓨처리스틱 아이웨어 브랜드이다. 얼굴의 윤곽을 따라 흐르는 실버 메탈 프레임과 무한한 연결을 상징하는 인피니티 힌지를 통해 독창적인 실루엣을 완성했다. 은은한 그라데이션 렌즈와 서로 다른 소재의 대비는 미래적인 감각에 우아함을 더하며, 기능을 넘어 하나의 조형적 오브제로서 새로운 아이웨어의 가능성을 제안한다.</p>
            </L>
            <L className="max-w-[40rem] md:max-w-[62vw] t-about-en">
              <p>VESPER is a futuristic eyewear brand that combines fluid curves with refined metal craftsmanship. Its sculptural silver frame follows the natural contours of the face, while the infinity-inspired hinges create a distinctive, continuous silhouette. Soft gradient lenses and contrasting materials bring a sense of elegance to its futuristic aesthetic. Beyond functionality, VESPER reimagines eyewear as a wearable sculptural statement.</p>
            </L>
          </div>
        </div>

        {/* Once the copy is in: a mouse pictogram asks for the wheel, blinking softly. */}
        <div data-about-hint className="absolute left-1/2 -translate-x-1/2 bottom-[calc(var(--band-lift)+var(--band)+3.5svh)] text-white pointer-events-none invisible max-md:hidden" aria-hidden="true">
          <div className="about-hint flex flex-col items-center gap-2">
            <svg viewBox="0 0 24 36" className="w-[18px] h-[27px]" fill="none" stroke="currentColor" strokeWidth="1.3">
              <rect x="1.5" y="1.5" width="21" height="33" rx="10.5" />
              <line className="about-hint-wheel" x1="12" y1="8" x2="12" y2="13" strokeLinecap="round" />
            </svg>
            <span className="t-cap">Scroll or click to continue</span>
            <span lang="ko" className="about-hint-ko">마우스 휠을 굴리거나 클릭해 주세요</span>
          </div>
        </div>

        {/* Keyframes of the background film: the strip runs with playback, the current frame centred and lit. */}
        <div data-about-band className="absolute inset-x-0 bottom-[var(--band-lift)] h-[var(--band)] bg-black/30 overflow-hidden">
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
          {/* Film timecode (minutes : seconds : frames); a keyframe click jumps the film there. */}
          <div className="absolute inset-x-0 bottom-0 h-[30px] px-[var(--m)] flex items-center justify-between t-cap text-white/80 pointer-events-none" aria-hidden="true">
            <span className="tabular-nums text-white/50">
              TC <span data-about-time className="hidden">00:00:00</span>
            </span>
            <span data-about-timecode className="absolute left-1/2 -translate-x-1/2 tabular-nums text-white">00:00:00</span>
            <span className="tabular-nums text-white/50">
              <span data-about-length>00:00:00</span>
            </span>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 03 — BRAND: the name and what it stands for                     */}
      {/* ============================================================ */}
      <section data-scene="7" className="scene" aria-label="Brand">
        {/* Ivory paper for the brand book. */}
        <div data-brand-bg className="absolute inset-0 bg-white" aria-hidden="true" />
        {/* The brand book, one page at a time; a scroll turns the page. */}
        <div data-bpages className="absolute inset-0 overflow-hidden">
          <BrandPage />
        </div>
        {/* The cover shows first; the pictogram opens the full brand book, page by page. */}
        <button data-bopen className="bp-open" aria-label="Open the brand book">
          <svg viewBox="0 0 64 32" aria-hidden="true">
            <path d="M2 16Q32 -4 62 16Q32 36 2 16Z" />
            <path d="M32 9v14M25 16h14" />
          </svg>
          <span>Brand book — 자세히 보기</span>
        </button>
        <button data-bclose className="bp-close" aria-label="Close the brand book">
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M4 4l12 12M16 4L4 16" />
          </svg>
        </button>
        <div data-bcount className="absolute right-[var(--m)] bottom-[calc(var(--m)+8px)] t-cap text-mute tabular-nums" aria-hidden="true">
          01 / 16
        </div>
      </section>

      {/* ============================================================ */}
      {/* 03 — CAMPAIGN 01 · POST-APOCALYPSE (free canvas from Figma)      */}
      {/* ============================================================ */}
      <section data-scene="3" className="scene" aria-label="Campaign 01, Post-Apocalypse">
        {/* The reel scrolls beneath the header line, never under it. */}
        <div className="absolute inset-0 overflow-hidden [clip-path:inset(var(--hh)_0_0_0)]">
        <div data-track className="absolute left-0 top-0 w-full flex flex-col will-change-transform">
        <Canvas spec={POST_CANVAS}>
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
          <div className="place flex flex-col items-start gap-3 t-idx" style={pos(40, 6752)}>
            <L>01 / Post-Apocalypse — End</L>
            <button data-goto-scene="4" className="u-link self-start">
              <L i>Next — 02 / Cyberpunk →</L>
            </button>
          </div>
        </Canvas>
        </div>
        </div>
        <ReelProgress />
      </section>

      {/* ============================================================ */}
      {/* 04 — CAMPAIGN 02 · CYBERPUNK (free canvas from Figma)           */}
      {/* ============================================================ */}
      <section data-scene="4" className="scene" aria-label="Campaign 02, Cyberpunk">
        {/* The reel scrolls beneath the header line, never under it. */}
        <div className="absolute inset-0 overflow-hidden [clip-path:inset(var(--hh)_0_0_0)]">
        <div data-track className="absolute left-0 top-0 w-full flex flex-col will-change-transform">
        <Canvas spec={CYBER_CANVAS}>
          <div className="place t-idx" style={pos(40, 76)}>
            <L>N°002 / Campaign</L>
          </div>
          <h2 className="place t-campaign" style={pos(40, 106)}>
            <L>Chapter 02</L>
          </h2>
          <div className="place flex flex-col items-start gap-1 t-idx" style={pos(238, 803)}>
            <L>One form. Two perspectives.</L>
            <button data-goto-scene="3" className="u-link">
              <L i>← 01 / Post-Apocalypse</L>
            </button>
            <L className="text-mute">Scroll ↓</L>
          </div>
          {/* Set over the photograph, as in the Figma frame: difference keeps it legible. */}
          <div className="place flex flex-col items-start gap-3 t-idx text-white mix-blend-difference" style={pos(1057, 4949)}>
            <L>02 / Cyberpunk — End</L>
            <button data-goto-scene="5" className="u-link self-start">
              <L i>Next — Chapter 03 →</L>
            </button>
          </div>
        </Canvas>
        </div>
        </div>
        <ReelProgress />
      </section>

      {/* ============================================================ */}
      {/* 05 — CHAPTER 03 (free canvas from Figma)                        */}
      {/* ============================================================ */}
      <section data-scene="5" className="scene" aria-label="Chapter 03">
        <div className="absolute inset-0 overflow-hidden [clip-path:inset(var(--hh)_0_0_0)]">
        <div data-track className="absolute left-0 top-0 w-full flex flex-col will-change-transform">
        <Canvas spec={C3_CANVAS}>
          <h2 className="place t-campaign c3-title" style={pos(87, 130)}>
            <L>Chapter 03</L>
          </h2>
          <div className="place flex flex-col items-start gap-1 t-idx" style={pos(1160, 125)}>
            <L>N°003 / Campaign</L>
            <L className="text-mute">The frame. Five views.</L>
            <button data-goto-scene="4" className="u-link">
              <L i>← 02 / Cyberpunk</L>
            </button>
            <L className="text-mute">Scroll ↓</L>
          </div>
          <div className="place flex flex-col items-start gap-3 t-idx" style={pos(760, 2900)}>
            <L>03 / The Frame — End</L>
            <button data-goto-scene="6" className="u-link self-start">
              <L i>Next — Archive →</L>
            </button>
          </div>
        </Canvas>
        </div>
        </div>
        <ReelProgress />
      </section>

      {/* ============================================================ */}
      {/* 06 — ARCHIVE                                                  */}
      {/* ============================================================ */}
      <section data-scene="6" className="scene" aria-label="Visual archive">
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
                      <span data-tile-cap className="spec-tile" aria-hidden="true">
                        <span className="spec-row">
                          {specCaption(id).code} — {m.title}
                        </span>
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
            <L>N°004 / Archive</L>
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
          <div className="absolute left-[var(--m)] bottom-[var(--m)] t-idx pointer-events-auto">
            <button data-goto-scene="5" className="u-link relative">
              <L i>← Chapter 03</L>
              {/* Fills as the visitor scrolls back up; when full, the archive returns to Chapter 03. */}
              <span data-arch-meter-back className="absolute left-0 right-0 -bottom-1.5 h-px bg-current origin-right" style={{ transform: "scaleX(0)" }} aria-hidden="true" />
            </button>
          </div>
          <div className="absolute right-[var(--m)] bottom-[var(--m)] t-idx pointer-events-auto">
            <button data-goto-scene="7" className="u-link relative">
              <L i>Next — Brand →</L>
              {/* Fills as the visitor keeps scrolling; when full, the archive runs on into the Brand. */}
              <span data-arch-meter className="absolute left-0 right-0 -bottom-1.5 h-px bg-current origin-left" style={{ transform: "scaleX(0)" }} aria-hidden="true" />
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
      {/* 07 — PROCESS                                                  */}
      {/* ============================================================ */}
      <section data-scene="8" className="scene" aria-label="Process">
        {/* One continuous page, scrolled beneath the header; a fluid line runs down through every stage. */}
        <div className="absolute inset-0 overflow-hidden [clip-path:inset(var(--hh)_0_0_0)]">
          <div data-track className="absolute left-0 top-0 w-full will-change-transform">
            <svg data-pline className="absolute inset-0 w-full h-full pointer-events-none overflow-visible" aria-hidden="true">
              <path fill="none" stroke="currentColor" strokeWidth="1.2" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1} />
            </svg>

            <div data-pintro className="relative grid12 pt-[calc(var(--hh)+24px)] h-[64svh] items-start">
              <div className="col-span-12 md:col-span-7">
                <div className="t-idx">
                  <L>N°005 / Process</L>
                </div>
                <h2 className="t-display mt-4">
                  <L>From prompt</L>
                  <L>to page.</L>
                </h2>
              </div>
              <p className="col-span-12 md:col-start-9 md:col-span-4 t-body text-mute md:mt-12">
                <L>How VESPER is made: five stages, from a brief to a working site, with AI at every step.</L>
                <L className="process-ko mt-3">
                  <span lang="ko">VESPER가 만들어지는 과정이다. 브리프에서 실제로 작동하는 사이트까지 다섯 단계로 이루어지며, 모든 단계에 AI가 함께한다.</span>
                </L>
              </p>
            </div>

            {PROCESS.map((p, i) => {
              const flip = i % 2 === 1; // images alternate sides, so the line swings across the page
              return (
                <div key={p.n} data-pstep={i} className="relative pt-[12svh] pb-[6svh]">
                  <div className="mx-[var(--m)] overflow-hidden pointer-events-none" aria-hidden="true">
                    <span data-pword className={`process-word block ${flip ? "text-right" : ""}`}>{p.word}</span>
                  </div>
                  <div className="relative grid12 mt-[5svh]">
                    <div className={`col-span-12 md:col-span-5 flex flex-col ${flip ? "md:col-start-8" : ""}`}>
                      <span data-pnode className="process-node-v" aria-hidden="true" />
                      <div className="process-count">
                        <L>
                          {p.n}
                          <span className="text-mute"> / 05</span>
                        </L>
                      </div>
                      <h3 className="t-h2 mt-2">
                        <L>
                          {p.stage} <span className="text-mute">{p.ko}</span>
                        </L>
                      </h3>
                      <div className="flex flex-wrap gap-1.5 mt-4">
                        {p.tools.map((t) => (
                          <span key={t} data-chip className="process-chip bg-canvas">
                            {t}
                          </span>
                        ))}
                      </div>
                      <p className="t-body mt-4 max-w-[24rem]">
                        <L>{p.text}</L>
                      </p>
                      <p lang="ko" className="process-ko mt-2 max-w-[24rem]">
                        <L>{p.koText}</L>
                      </p>
                      <pre data-prompt={p.prompt} className="process-prompt mt-[3svh]">
                        <span data-prompt-text />
                        <span className="process-caret" />
                      </pre>
                    </div>
                    <div className={`col-span-12 md:col-span-6 h-[46svh] flex gap-[var(--g)] ${flip ? "md:col-start-1 md:row-start-1" : "md:col-start-7"}`}>
                      {p.imgs.map((im) => (
                        <div key={im} data-pimg className="relative flex-1 min-w-0 overflow-hidden bg-tint">
                          <img src={im} alt="" className="absolute inset-0 w-full h-full object-cover" draggable={false} />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
            <div className="relative h-[28svh] grid12 items-center t-idx">
              <span className="col-span-6">
                <L>End of process</L>
              </span>
              <span className="col-span-6 text-right">
                <button data-goto-scene="9" className="u-link">
                  <L i>Next — Designer →</L>
                </button>
              </span>
            </div>
          </div>
        </div>

        {/* Stage rail */}
        <ol data-prail className="absolute right-[var(--m)] bottom-[var(--m)] hidden md:flex flex-col gap-2 t-cap text-right z-[2] bg-canvas/80 pl-3 py-1">
          {PROCESS.map((p, i) => (
            <li key={p.n} data-prail-i={i} className="process-rail-item">
              {p.n} {p.stage}
            </li>
          ))}
        </ol>
      </section>

      {/* ============================================================ */}
      {/* 08 — DESIGNER                                                 */}
      {/* ============================================================ */}
      <section data-scene="9" className="scene overflow-hidden" aria-label="Designer">
        <div className="absolute inset-0 grid12 content-start gap-y-8 pt-[calc(var(--hh)+20px)]">
          <div className="col-span-12 flex justify-between t-idx">
            <L>N°006 / Designer</L>
            <L className="text-mute">VESPER — AGORA 2026</L>
          </div>

          <div className="col-span-12 md:col-span-5 mt-[4svh]">
            <h3 className="t-h2">
              <L>Industrial Design,</L>
              <L>Konkuk University GLOCAL Campus</L>
            </h3>
            <p className="t-body mt-6 max-w-[26rem]">
              <L>
                An industrial designer working between the hand and the machine. I sketch forms, then build their images, films and sites with AI as a studio partner — from prompt to page.
              </L>
            </p>
          </div>

          <ul className="col-span-12 md:col-start-8 md:col-span-5 mt-[4svh] t-idx">
            {DESIGNER_LINKS.map((l) => (
              <li key={l.k} className="relative py-3.5 flex justify-between gap-6">
                <span data-drow className="absolute left-0 right-0 top-0 h-px bg-line origin-left" aria-hidden="true" />
                <L className="text-mute">{l.k}</L>
                <L i>
                  {l.href ? (
                    <a href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="u-link">
                      {l.v}
                    </a>
                  ) : (
                    <span>{l.v}</span>
                  )}
                </L>
              </li>
            ))}
          </ul>

          {/* For visitors at the exhibition: scan to follow. */}
          <div className="col-span-12 md:col-start-8 md:col-span-5 flex items-end justify-between gap-6 t-idx">
            <div className="flex flex-col gap-1">
              <L>Scan to follow</L>
              <L className="text-mute">@doyeon2022 — Instagram</L>
            </div>
            <img data-drow src="/designer-qr.svg" alt="QR code: instagram.com/doyeon2022" className="designer-qr" draggable={false} />
          </div>
        </div>

        {/* The name, set huge along the bottom edge. */}
        <div className="absolute left-[var(--m)] right-[var(--m)] bottom-[calc(var(--m)+34px)] overflow-hidden pointer-events-none" aria-hidden="true">
          <span data-dname className="designer-name block">
            Kim Doyeon<span className="designer-ko">김도연</span>
          </span>
        </div>
        <div className="absolute inset-x-0 bottom-0 px-[var(--m)] pb-[var(--m)] flex justify-between items-end t-idx">
          <L>© 2026 Kim Doyeon — VESPER</L>
          <button data-goto-scene="10" className="u-link">
            <L i>Next — Try VESPER on →</L>
          </button>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 10 — TRY ON : the photobooth                                  */}
      {/* ============================================================ */}
      <section data-scene="10" data-booth="idle" className="scene overflow-hidden" aria-label="Try on">
        <div className="absolute inset-0 grid12 content-start gap-y-8 pt-[calc(var(--hh)+20px)]">
          <div className="col-span-12 flex justify-between t-idx">
            <L>N°007 / Try on</L>
            <L className="text-mute">VESPER — AGORA 2026</L>
          </div>
        </div>
        <div className="absolute inset-x-0 top-[calc(var(--hh)+72px)] bottom-[calc(var(--m)+40px)] grid12 items-stretch" style={{ gridTemplateRows: "minmax(0, 1fr)" }}>
          {/* Left: the invitation and the controls. */}
          <div className="col-span-3 flex flex-col justify-between min-h-0">
            <div>
              <h3 className="t-h2">
                <L>Wear</L>
                <L>the evening star.</L>
              </h3>
              <p className="t-body mt-6 max-w-[20rem]">
                <L>Look into the camera — the frame finds your face. Take a photo, keep it.</L>
              </p>
              <p className="process-ko mt-3 max-w-[20rem]">
                <L>카메라를 바라보면 안경이 얼굴에 맞춰집니다. 사진을 찍어 저장해 가세요.</L>
              </p>
            </div>
            <div className="flex flex-col gap-5 t-idx">
              <p data-booth-msg className="text-mute" aria-live="polite">
                Camera off
              </p>
              <div className="booth-live flex items-center gap-5">
                {/* The shutter: a camera pictogram in a ring. */}
                <button data-booth-shoot className="booth-shutter" aria-label="Take a photo">
                  <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                    <path d="M4 10.5h6l2.2-3h7.6l2.2 3h6v14H4z" strokeLinejoin="round" />
                    <circle cx="16" cy="17.2" r="4.6" />
                  </svg>
                </button>
              </div>
              <div className="booth-done flex gap-6">
                <a data-booth-save className="u-link" download="vesper-try-on.jpg" href="#">
                  Save photo ↓
                </a>
                <button data-booth-retake className="u-link uppercase">
                  Retake ↺
                </button>
              </div>
              <button data-booth-start className="booth-start u-link uppercase self-start">
                Turn camera on →
              </button>
              <p className="text-mute">Nothing leaves this screen.</p>
            </div>
          </div>
          {/* Middle: the mirror, then the print. */}
          <div className="col-start-5 col-span-7 relative booth-stage min-h-0">
            <canvas data-booth-canvas className="booth-mirror" />
            <img data-booth-print alt="Your VESPER photo" className="booth-print" />
            <span data-booth-count className="booth-count" aria-hidden="true" />
            {/* Download: a QR to the photo (a temporary link, about an hour). */}
            <div data-booth-qr data-state="wait" className="booth-qr t-cap">
              <img data-booth-qr-img alt="QR code to download this photo" />
              <p data-booth-qr-text>Preparing QR…</p>
            </div>
          </div>
          {/* Right edge: everyone who has tried it on, newest first (kept on this screen only). */}
          <aside className="col-start-12 col-span-1 flex flex-col min-h-0 t-idx" aria-label="Archive of photos taken here">
            <p className="flex justify-between">
              <span>Archive</span>
              <span data-booth-total className="text-mute">000</span>
            </p>
            <div data-booth-archive className="booth-archive mt-3 flex-1 min-h-0 overflow-y-auto flex flex-col gap-2" />
          </aside>
        </div>
        <div className="absolute inset-x-0 bottom-0 px-[var(--m)] pb-[var(--m)] flex justify-between items-end t-idx">
          <L>© 2026 Kim Doyeon — VESPER</L>
          <button data-restart className="u-link">
            <L i>Back to beginning ↺</L>
          </button>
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
        {/* Time left in the film, counting down (minutes : seconds : frames), with a thin run line. */}
        <div className="absolute inset-x-0 bottom-0 h-[16svh] bg-gradient-to-t from-black/45 to-transparent pointer-events-none" aria-hidden="true" />
        <div className="absolute inset-x-0 bottom-0 px-[var(--m)] pb-[var(--m)] flex items-end justify-between gap-6 t-cap text-white pointer-events-none" aria-hidden="true">
          <span className="tabular-nums">
            REMAINING <span data-film-left>00:00:00</span>
          </span>
          <span className="relative flex-1 h-px bg-white/30 mb-[5px]">
            <span data-film-run className="absolute inset-0 bg-white origin-left" style={{ transform: "scaleX(0)" }} />
          </span>
          <span data-film-length className="tabular-nums opacity-60">00:00:00</span>
        </div>
        {/* Shade under the header when it surfaces over the film. */}
        <div data-peek-shade className="absolute inset-x-0 top-0 h-[22svh] bg-gradient-to-b from-black/60 to-transparent pointer-events-none opacity-0" aria-hidden="true" />
        {/* At the cut from the opening film to the trailer, a lens shuts to a slit, flashes and opens again. */}
        <svg data-shutter className="absolute inset-0 w-full h-full pointer-events-none invisible" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path fill="#000" fillRule="evenodd" d="" />
        </svg>
        <div data-shutter-line className="absolute left-0 right-0 top-1/2 h-[2px] -mt-px bg-white pointer-events-none opacity-0" aria-hidden="true" />
        <div data-shutter-flash className="absolute inset-0 bg-white pointer-events-none opacity-0 mix-blend-difference" aria-hidden="true" />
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

      {/* Veil for jumps across several scenes. */}
      <div data-jump className="absolute inset-0 z-[85] pointer-events-none invisible" aria-hidden="true" />

      {/* Cursor: a dot with a thin ring that trails it; the ring opens over images (fine pointers only). */}
      <div data-cursor className="cursor" aria-hidden="true">
        <span className="cursor-ring">
          <span className="cursor-label">View</span>
        </span>
        <span className="cursor-dot" />
      </div>

      {/* ============================================================ */}
      {/* Persistent header + logotype                                  */}
      {/* ============================================================ */}
      <header data-header className="absolute inset-x-0 top-0 h-[var(--hh)] z-[50] px-[var(--m)] flex justify-between gap-6 items-center invisible">
        <button data-home className="h-full w-[120px] max-md:w-[96px] shrink-0" aria-label="VESPER — back to the start" />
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
        {/* Bottom edge: two cities, two worlds (live local time) and the film's sound. */}
        <div className="meta-strip absolute left-[var(--m)] right-[var(--m)] top-[calc(100svh-24px)] flex justify-between items-center t-cap pointer-events-none">
          <div className="flex gap-6" aria-hidden="true">
            {CLOCKS.map((c) => (
              <span key={c.tz}>
                {c.city} <span data-clock={c.tz}>00:00:00</span> {c.label}
              </span>
            ))}
          </div>
          <button data-sound className="sound-btn t-cap pointer-events-auto" aria-pressed="false">
            <span className="sound-bars" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span data-sound-label>Sound off</span>
          </button>
        </div>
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
