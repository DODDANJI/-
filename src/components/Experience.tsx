"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef } from "react";
import { Director } from "@/lib/director";
import { LOGO_PATHS, LOGO_VIEWBOX } from "@/lib/logo";
import {
  ARCHIVE_ORDER,
  CAMPAIGN,
  CATEGORY_LABEL,
  FILTERS,
  MEDIA_BY_ID,
  PLACEHOLDER_FILM_FRAMES,
  PROLOGUE_FILM,
  SCENES,
  WORLDS,
  WORLD_LABEL,
  src,
} from "@/lib/media";

const pad = (n: number) => String(n).padStart(2, "0");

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
function Logotype() {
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

/** A campaign image frame. `k` names its role in the composition. */
function Frame({ k, id, className, style }: { k: string; id: string; className: string; style?: React.CSSProperties }) {
  return (
    <div data-cframe={k} className={`relative overflow-hidden bg-tint min-h-0 ${className}`} style={style}>
      <img data-cimg src={src(id)} alt={MEDIA_BY_ID[id].title} className="absolute inset-0 w-full h-full object-cover" draggable={false} />
    </div>
  );
}

/**
 * Horizontal reel that follows a campaign composition. Each image keeps its own
 * proportions; height and vertical alignment are art-directed per position.
 * The last frame is "last": the Cyberpunk one hands its image to the archive.
 */
type ReelStyle = { h: number; a: "flex-start" | "center" | "flex-end"; gap: string };
const POST_REEL: ReelStyle[] = [
  { h: 0.72, a: "flex-end", gap: "6vw" },
  { h: 0.5, a: "flex-start", gap: "7vw" },
  { h: 1, a: "flex-end", gap: "4vw" },
  { h: 0.44, a: "center", gap: "9vw" },
  { h: 0.62, a: "flex-start", gap: "5vw" },
  { h: 0.86, a: "flex-end", gap: "6vw" },
];
const CYBER_REEL: ReelStyle[] = [
  { h: 1, a: "flex-end", gap: "6vw" },
  { h: 0.5, a: "flex-start", gap: "6vw" },
  { h: 0.7, a: "flex-end", gap: "5vw" },
  { h: 0.82, a: "center", gap: "8vw" },
];

function Reel({ ids, styles, children }: { ids: readonly string[]; styles: ReelStyle[]; children: React.ReactNode }) {
  return (
    <div data-reel className="relative shrink-0 h-full flex pt-[calc(var(--hh)+12px)] pb-[var(--m)]">
      {ids.map((id, i) => {
        const s = styles[i % styles.length];
        const m = MEDIA_BY_ID[id];
        return (
          <div key={id} className="h-full flex flex-col shrink-0" style={{ justifyContent: s.a, marginLeft: i === 0 ? "2vw" : s.gap }}>
            <Frame
              k={i === ids.length - 1 ? "last" : `r${i}`}
              id={id}
              className="shrink-0"
              style={{ height: `${s.h * 100}%`, aspectRatio: `${m.w} / ${m.h}` }}
            />
          </div>
        );
      })}
      <div className="h-full shrink-0 w-[56vw] md:w-[26vw] ml-[8vw] pr-[var(--m)] flex flex-col justify-end items-start gap-3 t-idx">{children}</div>
    </div>
  );
}

/** Thin progress line for a campaign reel. */
function ReelProgress() {
  return (
    <div className="absolute left-[var(--m)] right-[var(--m)] bottom-[16px] h-px bg-line pointer-events-none" aria-hidden="true">
      <div data-hbar className="h-full bg-ink origin-left" style={{ transform: "scaleX(0)" }} />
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
        <div className="absolute inset-0 grid12 gap-y-6 pt-[calc(var(--hh)+16px)] md:pt-[calc(var(--hh)+20px)] pb-[var(--m)] grid-rows-[34svh_minmax(0,1fr)] md:grid-rows-1">
          <div data-about-frame className="relative overflow-hidden col-span-12 md:col-span-5 bg-tint">
            <img data-about-img src={src("v06")} alt="VESPER silver frame resting on desert sandstone" className="absolute inset-0 w-full h-full object-cover" />
          </div>

          <div data-scroll className="col-span-12 md:col-start-7 md:col-span-6 min-h-0 overflow-y-auto md:overflow-visible flex flex-col justify-between gap-10">
            <div>
              <div className="flex justify-between items-start t-cap">
                <L>Form / Material / Continuity</L>
                <L className="text-mute">(02)</L>
              </div>
              <h2 className="t-h1 mt-6 md:mt-10">
                <L>Eyewear as a</L>
                <L>sculptural statement.</L>
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-[var(--g)] gap-y-8 border-t border-line pt-5">
              <div className="space-y-4 t-body">
                <L className="t-cap text-mute">EN</L>
                <L>
                  <p className="pb-3">
                    VESPER is a futuristic eyewear brand that combines fluid curves with refined metal craftsmanship. Its sculptural silver frame follows the
                    natural contours of the face, while the infinity-inspired hinges create a distinctive, continuous silhouette.
                  </p>
                </L>
                <L>
                  <p className="pb-3">
                    Soft gradient lenses and contrasting materials bring a sense of elegance to its futuristic aesthetic. Beyond functionality, VESPER reimagines
                    eyewear as a wearable sculptural statement.
                  </p>
                </L>
              </div>
              <div className="space-y-4 t-ko" lang="ko">
                <L className="t-cap text-mute">KR</L>
                <L>
                  <p className="pb-3">
                    VESPER는 유려한 곡선과 정교한 금속 구조가 조화를 이루는 퓨처리스틱 아이웨어 브랜드이다. 얼굴의 윤곽을 따라 흐르는 실버 메탈 프레임과 무한한 연결을
                    상징하는 인피니티 힌지를 통해 독창적인 실루엣을 완성했다.
                  </p>
                </L>
                <L>
                  <p className="pb-3">
                    은은한 그라데이션 렌즈와 서로 다른 소재의 대비는 미래적인 감각에 우아함을 더하며, 기능을 넘어 하나의 조형적 오브제로서 새로운 아이웨어의 가능성을
                    제안한다.
                  </p>
                </L>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 03 — CAMPAIGN 01 · POST-APOCALYPSE (horizontal, environmental) */}
      {/* ============================================================ */}
      <section data-scene="3" className="scene" aria-label="Campaign 01, Post-Apocalypse">
        <div data-track className="absolute left-0 top-0 h-full flex will-change-transform">
        <div data-comp className="relative shrink-0 w-screen h-full grid12 grid-rows-12 gap-y-[var(--g)] pt-[calc(var(--hh)+12px)] pb-[var(--m)]">
          <Frame k="env" id={CAMPAIGN.post.env} className="col-start-1 col-end-13 row-start-1 row-end-6 md:col-end-9 md:row-end-8" />
          <Frame k="model" id={CAMPAIGN.post.model} className="col-start-7 col-end-13 row-start-6 row-end-11 md:col-start-10 md:row-start-1 md:row-end-9" />
          <Frame k="product" id={CAMPAIGN.post.product} className="col-start-1 col-end-6 row-start-6 row-end-11 md:col-start-7 md:col-end-9 md:row-start-8 md:row-end-13" />
          <div className="col-start-1 col-end-13 row-start-11 row-end-13 md:col-end-7 md:row-start-9 self-end">
            <div className="t-idx">
              <L>01 / Campaign</L>
            </div>
            <h2 className="t-campaign mt-2 md:mt-4">
              <L>Post-Apocalypse</L>
            </h2>
          </div>
          <div className="hidden md:flex col-start-10 col-end-13 row-start-9 row-end-13 flex-col justify-end items-start gap-4 t-idx">
            <L>One form. Two perspectives.</L>
            <L className="text-mute">Scroll →</L>
          </div>
        </div>
        <Reel ids={CAMPAIGN.post.reel} styles={POST_REEL}>
          <L>01 / Post-Apocalypse — End</L>
          <button data-goto-scene="4" className="u-link self-start">
            <L i>Next — 02 / Cyberpunk →</L>
          </button>
        </Reel>
        </div>
        <ReelProgress />
      </section>

      {/* ============================================================ */}
      {/* 04 — CAMPAIGN 02 · CYBERPUNK (asymmetric, portrait-led)        */}
      {/* ============================================================ */}
      <section data-scene="4" className="scene" aria-label="Campaign 02, Cyberpunk">
        <div data-track className="absolute left-0 top-0 h-full flex will-change-transform">
        <div data-comp className="relative shrink-0 w-screen h-full grid12 grid-rows-12 gap-y-[var(--g)] pt-[calc(var(--hh)+12px)] pb-[var(--m)]">
          <div className="col-start-1 col-end-13 row-start-1 row-end-3 md:col-end-5 md:row-end-4">
            <div className="t-idx">
              <L>02 / Campaign</L>
            </div>
            <h2 className="t-campaign mt-2 md:mt-4">
              <L>Cyberpunk</L>
            </h2>
          </div>
          <Frame k="portrait" id={CAMPAIGN.cyber.portrait} className="col-start-1 col-end-9 row-start-3 row-end-13 md:col-start-5 md:col-end-10 md:row-start-1" />
          <Frame k="product" id={CAMPAIGN.cyber.product} className="col-start-9 col-end-13 row-start-3 row-end-6 md:col-start-10 md:row-start-1 md:row-end-5" />
          <Frame k="detail" id={CAMPAIGN.cyber.detail} className="col-start-9 col-end-13 row-start-6 row-end-13 md:col-start-2 md:col-end-5 md:row-start-6" />
          <Frame k="city" id={CAMPAIGN.cyber.city} className="hidden md:block md:col-start-11 md:col-end-13 md:row-start-6 md:row-end-13" />
          <div className="hidden md:flex col-start-10 col-end-13 row-start-5 row-end-6 flex-col justify-center items-start gap-2 t-idx">
            <L>One form. Two perspectives.</L>
            <button data-goto-scene="3" className="u-link">
              <L i>← 01 / Post-Apocalypse</L>
            </button>
            <L className="text-mute">Scroll →</L>
          </div>
        </div>
        <Reel ids={CAMPAIGN.cyber.reel} styles={CYBER_REEL}>
          <L>02 / Cyberpunk — End</L>
          <button data-goto-scene="5" className="u-link self-start">
            <L i>Next — Archive →</L>
          </button>
        </Reel>
        </div>
        <ReelProgress />
      </section>

      {/* ============================================================ */}
      {/* 05 — ARCHIVE                                                  */}
      {/* ============================================================ */}
      <section data-scene="5" className="scene" aria-label="Visual archive">
        <div data-scroll data-archive-scroll className="absolute inset-x-0 bottom-0 top-[var(--hh)] overflow-y-auto overscroll-contain">
          <div data-archive-head className="grid12 items-end gap-y-6 pt-6 md:pt-8 pb-8 md:pb-12">
            <h2 className="col-span-12 md:col-span-6 t-display">
              <L>Archive.</L>
            </h2>
            <div className="col-span-12 md:col-start-8 md:col-span-5">
              <div className="flex items-start justify-between gap-6">
                <p className="t-body max-w-[22rem]">
                  <L>An exploration of form, detail and visual identity.</L>
                </p>
                <L i>
                  <span className="flex gap-4 t-idx" role="group" aria-label="Archive layout">
                    <button data-mode="grid" aria-pressed="true" className="mode-btn u-link">
                      <svg viewBox="0 0 12 12" aria-hidden="true">
                        <rect x="0.5" y="0.5" width="4.5" height="4.5" />
                        <rect x="7" y="0.5" width="4.5" height="4.5" />
                        <rect x="0.5" y="7" width="4.5" height="4.5" />
                        <rect x="7" y="7" width="4.5" height="4.5" />
                      </svg>
                      Grid
                    </button>
                    <button data-mode="editorial" aria-pressed="false" className="mode-btn u-link">
                      <svg viewBox="0 0 12 12" aria-hidden="true">
                        <rect x="0.5" y="0.5" width="7" height="7" />
                        <rect x="9" y="4" width="2.5" height="3.5" />
                        <rect x="4" y="9" width="7.5" height="2.5" />
                      </svg>
                      Editorial
                    </button>
                  </span>
                </L>
              </div>
              <div className="mt-5 md:mt-7 border-t border-line pt-3 flex gap-4 items-baseline">
                <span className="t-cap text-mute w-12 shrink-0">
                  <L>World</L>
                </span>
                <L>
                  <span className="flex flex-wrap gap-x-5 gap-y-2" role="group" aria-label="Filter by world">
                    {WORLDS.map((w) => (
                      <button key={w} data-world={w} aria-pressed={w === "all"} className="t-nav u-link text-mute aria-pressed:text-ink">
                        {w === "all" ? "All Works" : WORLD_LABEL[w]}
                        <sup data-count className="t-cap ml-1" />
                      </button>
                    ))}
                  </span>
                </L>
              </div>
              <div className="mt-3 border-t border-line pt-3 flex gap-4 items-baseline">
                <span className="t-cap text-mute w-12 shrink-0">
                  <L>Type</L>
                </span>
                <L>
                  <span className="flex flex-wrap gap-x-5 gap-y-2" role="group" aria-label="Filter by type">
                    {FILTERS.map((f) => (
                      <button key={f} data-filter={f} aria-pressed={f === "all"} className="t-nav u-link text-mute aria-pressed:text-ink">
                        {f === "all" ? "All" : CATEGORY_LABEL[f]}
                        <sup data-count className="t-cap ml-1" />
                      </button>
                    ))}
                  </span>
                </L>
              </div>
            </div>
          </div>

          <div className="px-[var(--m)]">
            <div data-archive-grid className="relative">
              {ARCHIVE_ORDER.map((id) => {
                const m = MEDIA_BY_ID[id];
                return (
                  <button key={id} data-tile={id} className="tile" aria-label={`Open ${m.title}, ${CATEGORY_LABEL[m.cat]}`}>
                    <span data-tile-inner className="block">
                      <span data-tile-img className="tile-img block" style={{ aspectRatio: `${m.w} / ${m.h}` }}>
                        <img src={src(id, "md")} alt="" loading="lazy" draggable={false} />
                      </span>
                      <span data-tile-cap className="flex justify-between gap-3 pt-2.5 t-cap">
                        <span>{m.title}</span>
                        <span className="text-mute shrink-0 max-sm:hidden">
                          {id.toUpperCase()} — {CATEGORY_LABEL[m.cat]}
                        </span>
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid12 pt-20 pb-10 t-idx text-mute">
            <span className="col-span-6">End of archive</span>
            <span className="col-span-6 text-right">Scroll to continue ↓</span>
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
      <section data-scene="6" className="scene" aria-label="Closing">
        <div className="absolute inset-0 flex flex-col pt-[var(--hh)] pb-[var(--m)]">
          <div className="flex-1 flex flex-col justify-center">
            <div data-outro-slot className="mx-auto w-[88vw] md:w-[74vw]" style={{ aspectRatio: "4300 / 664" }} />
            <div className="grid12 mt-8 md:mt-12">
              <p className="col-span-12 md:col-start-2 md:col-span-6 t-h1">
                <L>Beyond the way</L>
                <L>we see.</L>
              </p>
            </div>
          </div>
          <div className="grid12 gap-y-3 border-t border-line pt-4 mx-[var(--m)] !px-0 t-idx">
            <span className="col-span-6 md:col-span-4">
              <L>AGORA / 2026</L>
            </span>
            <span className="col-span-6 md:col-span-4 text-right md:text-left">
              <L>VESPER — Eyewear Project</L>
            </span>
            <span className="col-span-12 md:col-span-4 md:text-right">
              <button data-restart className="u-link t-idx">
                <L i>Back to beginning ↺</L>
              </button>
            </span>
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
        <svg data-weave className="absolute inset-0 w-full h-full pointer-events-none mix-blend-difference" aria-hidden="true" focusable="false">
          <g data-weave-leads />
          <g data-weave-logo fill="none" stroke="#ffffff">
            {WEAVE_CONTOURS.map((d, i) => (
              <path key={i} d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1} />
            ))}
          </g>
        </svg>

        <div className="absolute inset-0 text-white flex flex-col justify-between p-[var(--m)]">
          <div className="flex justify-between items-start t-idx">
            <div>
              <L>AGORA / 2026</L>
              {!PROLOGUE_FILM && (
                <L className="t-cap opacity-70 mt-2">Placeholder film — opening film not supplied</L>
              )}
            </div>
            <button data-sound className="u-link t-idx" aria-pressed="false">
              <L i>
                <span data-sound-label>Sound off</span>
              </L>
            </button>
          </div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <p className="t-h1">
              <L>Beyond the familiar.</L>
            </p>
            <div className="flex items-end gap-8">
              <button data-enter className="t-nav u-link">
                <L i>Enter experience →</L>
              </button>
              <button data-skip className="t-idx u-link opacity-70">
                <L i>Skip intro</L>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* Index overlay                                                 */}
      {/* ============================================================ */}
      <nav data-index className="absolute inset-0 z-[44] bg-canvas invisible" aria-label="Scene index">
        <div className="absolute inset-0 grid12 pt-[calc(var(--hh)+24px)] pb-[var(--m)]">
          <div className="hidden md:flex col-span-4 flex-col justify-between pr-6">
            <div className="t-idx space-y-1">
              <L>Index</L>
              <L className="text-mute">AGORA / 2026 — VESPER</L>
            </div>
            <div data-index-preview className="relative w-[72%] aspect-[4/5] overflow-hidden bg-tint">
              {SCENES.map((s, i) => (
                <img key={i} data-preview={i} src={src(s.preview, "md")} alt="" className="absolute inset-0 w-full h-full object-cover" />
              ))}
            </div>
          </div>
          <ol className="col-span-12 md:col-start-5 md:col-span-8 flex flex-col">
            {SCENES.map((s, i) => (
              <li key={s.name} className="flex-1 border-t border-line last:border-b min-h-0">
                <button data-goto={i} className="group w-full h-full grid grid-cols-8 gap-x-[var(--g)] items-center text-left py-2">
                  <span className="col-span-1 t-idx text-mute">
                    <L>{pad(i)}</L>
                  </span>
                  <span className="col-span-7 md:col-span-5 t-h1 transition-transform duration-700 ease-[var(--ease)] group-hover:translate-x-3">
                    <L>{s.name}</L>
                  </span>
                  <span className="hidden md:block col-span-2 t-cap text-mute text-right">
                    <L>
                      <span data-index-note={i}>{s.note}</span>
                    </L>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </nav>

      {/* ============================================================ */}
      {/* Persistent header + logotype                                  */}
      {/* ============================================================ */}
      <header data-header className="absolute inset-x-0 top-0 h-[var(--hh)] z-[50] px-[var(--m)] grid grid-cols-[1fr_auto_1fr] max-md:grid-cols-[auto_minmax(0,1fr)_auto] gap-4 items-center invisible">
        <button data-home className="h-full w-[120px] max-md:w-[96px]" aria-label="VESPER — back to the start" />
        <div className="justify-self-center t-idx whitespace-nowrap min-w-0 max-w-full overflow-hidden">
          <span className="mask">
            <span data-header-label className="line truncate">
              <span data-header-num>02</span><span className="max-md:hidden"> / 06</span> — <span data-header-name>About</span>
            </span>
          </span>
        </div>
        <button data-index-toggle className="justify-self-end t-nav u-link whitespace-nowrap" aria-expanded="false">
          <span className="mask">
            <span data-index-label className="line">Index (+)</span>
          </span>
        </button>
      </header>

      {/* Shared-element carrier: an image flies between frames of two scenes. */}
      <div data-flyer className="absolute inset-0 z-[30] pointer-events-none invisible" aria-hidden="true">
        <img className="pimg" src={src(CAMPAIGN.post.product)} alt="" />
      </div>
      {/* Campaign glitch layer: horizontal slices of both compositions. */}
      <div data-glitch className="absolute inset-0 z-[31] pointer-events-none invisible bg-canvas overflow-hidden" aria-hidden="true" />

      <div data-logo className="logo" aria-hidden="true">
        <Logotype />
        <div data-logo-sheen className="logo-sheen" />
      </div>
    </main>
  );
}
