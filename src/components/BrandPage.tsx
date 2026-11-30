/* eslint-disable @next/next/no-img-element */
import { src } from "@/lib/media";

/*
 * Brand (scene 03): VESPER's brand book, set as an editorial on ivory, after the
 * "Brand Strategy & Worldbuilding" document. English titles, Korean text.
 * Diagrams are drawn here as hairline SVG with the dusk gradient as the only colour;
 * photographs are VESPER's own campaign and product images.
 * Elements marked data-breveal rise in as they scroll into view (see director.brandTick).
 */

const INK = "#191919";
const MUTE = "#8b8780";
const HAIR = "#c9c4bc";
const AMBER = "#D39761";
const VIOLET = "#7953B5";
const LAVENDER = "#C3A9CB";
const PALE_AMBER = "#EED3A6";

/** The dusk gradient (amber → lavender → violet) shared by every diagram. */
function Dusk({ id, x1 = 0, y1 = 0, x2 = 1, y2 = 0 }: { id: string; x1?: number; y1?: number; x2?: number; y2?: number }) {
  return (
    <linearGradient id={id} x1={x1} y1={y1} x2={x2} y2={y2}>
      <stop offset="0" stopColor={AMBER} />
      <stop offset="0.5" stopColor={LAVENDER} />
      <stop offset="1" stopColor={VIOLET} />
    </linearGradient>
  );
}

const mono = { fontFamily: "var(--font-mono)", letterSpacing: "0.14em" } as const;

function M({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span className="mask">
      <span data-line className={`line ${className}`}>
        {children}
      </span>
    </span>
  );
}

/** A chapter of the book: a large numeral and title on the left, the text on the right. */
function Sec({ n, title, ko, children, wide = false }: { n: string; title: string; ko?: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <section className="e-sec grid12">
      <header data-breveal className={`col-span-12 ${wide ? "" : "md:col-span-4"} e-head`}>
        <div className="e-num">{n}</div>
        <div>
          <h3 className="e-title">{title}</h3>
          {ko && (
            <p lang="ko" className="e-sub">
              {ko}
            </p>
          )}
        </div>
      </header>
      <div className={`col-span-12 ${wide ? "mt-10" : "md:col-start-6 md:col-span-7"}`}>{children}</div>
    </section>
  );
}

function P({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <p data-breveal lang="ko" className={`e-ko ${className}`}>
      {children}
    </p>
  );
}

function Cap({ children }: { children: React.ReactNode }) {
  return <div className="e-cap">{children}</div>;
}

const IDENTITY = [
  ["Name", "VESPER"],
  ["Category", "Avant-garde Eyewear"],
  ["Essence", "Between Worlds"],
  ["Philosophy", "경계에 대한 탐구"],
  ["Mission", "익숙한 세계에 새로운 시각을 제안한다"],
  ["Vision", "아이웨어를 새로운 세계를 경험하는 매개체로 확장한다"],
  ["Slogan", "Beyond the way we see."],
  ["Positioning", "조형적 실험과 세계관을 기반으로 한 하이엔드 아이웨어"],
];

const VALUES = [
  { n: "i", en: "Perception", ko: "인식과 시선", text: "익숙한 대상도 바라보는 방식에 따라 전혀 다른 의미를 가질 수 있다. 기존의 시각적 관습에서 벗어나 새로운 관점을 제안한다." },
  { n: "ii", en: "Duality", ko: "상반된 감각의 공존", text: "자연과 인공, 부드러움과 견고함, 현실과 환상처럼 대립하는 요소를 하나의 디자인 안에 공존시킨다." },
  { n: "iii", en: "Transcendence", ko: "경계의 초월", text: "정형화된 미적 기준과 시대적 관습에 얽매이지 않으며, 아이웨어가 가질 수 있는 형태와 의미의 범위를 확장한다." },
];

const AXES = [
  { a: "Reality", b: "Unreality", ko: "현실과 비현실", text: "현실적인 제품을 비현실적인 공간과 서사 속에 배치해 새로운 감각을 유도한다." },
  { a: "Present", b: "Future", ko: "현재와 미래", text: "현재의 기술과 소재로 아직 존재하지 않는 시대의 미적 언어를 탐구한다." },
  { a: "Nature", b: "Artificiality", ko: "자연과 인공", text: "유기적인 곡선과 정교한 구조, 서로 다른 기원의 형태와 소재를 하나의 조형으로 잇는다." },
];

const SYMBOLS = [
  { k: "star", en: "The Evening Star", ko: "전환 · 시작 · 경계의 순간" },
  { k: "aperture", en: "The Aperture", ko: "시선 · 인식 · 세계를 바라보는 통로" },
  { k: "loop", en: "The Infinite Loop", ko: "연속성 · 순환 · 끊어지지 않는 연결" },
  { k: "horizon", en: "The Horizon", ko: "서로 다른 영역의 접점 · 변화" },
];

const CONTRAST = [
  ["문명", "해체", "극대화"],
  ["환경", "자연적", "인공적"],
  ["시간", "황혼", "심야"],
  ["색채", "Amber, Rust", "Violet, Electric Blue"],
  ["빛", "태양광", "인공광"],
  ["질감", "거칠고 불규칙함", "매끄럽고 반사적임"],
  ["움직임", "유기적", "정교하고 통제됨"],
  ["인간의 태도", "본능과 자유", "이성과 통제"],
];

const DNA = [
  { n: "01", en: "Fluidity", ko: "유동적인 조형", img: "v51", pos: "50% 62%", text: "얼굴의 곡선을 따라 흐르는 메탈 프레임. 견고한 금속을 유기적인 형태로 표현한다." },
  { n: "02", en: "Infinity", ko: "무한한 연속성", img: "v48", pos: "34% 40%", text: "무한대 기호를 모티브로 한 힌지. 프론트와 템플을 잇는 구조를 상징적인 조형 언어로 확장한다." },
  { n: "03", en: "Transition", ko: "감각의 전환", img: "v50", pos: "40% 35%", text: "라벤더 핑크에서 페일 앰버로 이어지는 렌즈. 황혼과 밤의 색이 한 표면에서 공존한다." },
  { n: "04", en: "Contrast", ko: "소재의 대비", img: "v48", pos: "78% 45%", text: "미래적인 금속과 유기적인 토터스셸 아세테이트, 이질적인 소재 사이의 균형." },
  { n: "05", en: "Presence & Absence", ko: "존재와 부재", img: "v47", pos: "50% 50%", text: "두꺼운 상단 프레임과 생략된 하단 프레임. 무게감과 가벼움이 한 실루엣 안에 있다." },
];

const PALETTES = [
  { name: "Primary", c: [["Obsidian", "#0C0C0D"], ["Graphite", "#77777D"], ["Silver", "#C3C1BF"], ["Ivory", "#F5F3F0"]] },
  { name: "World 01 — Post-Apocalypse", c: [["Earth", "#362820"], ["Rust", "#995333"], ["Amber", "#D39761"], ["Dust", "#E3CBB1"]] },
  { name: "World 02 — Cyberpunk", c: [["Midnight", "#090E24"], ["Electric", "#254DF1"], ["Violet", "#7953B5"], ["Magenta", "#CB589F"]] },
];

/* ------------------------------------------------------------------ */
/* Diagrams                                                            */
/* ------------------------------------------------------------------ */

/** Hero: the lens as an aperture: concentric hairlines, the dusk gradient, the evening star. */
function ApertureHero() {
  return (
    <svg data-brand-eye viewBox="0 0 900 380" className="w-full h-auto" aria-hidden="true">
      <defs>
        <Dusk id="hero-d" />
        <radialGradient id="hero-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <clipPath id="hero-lens">
          <path d="M40 190 Q450 -70 860 190 Q450 450 40 190 Z" />
        </clipPath>
      </defs>
      {[1.12, 1.24, 1.36].map((k, i) => (
        <path key={k} d="M40 190 Q450 -70 860 190 Q450 450 40 190 Z" fill="none" stroke={HAIR} strokeWidth="0.8" transform={`translate(450 190) scale(${k}) translate(-450 -190)`} opacity={1 - i * 0.28} />
      ))}
      <path d="M40 190 Q450 -70 860 190 Q450 450 40 190 Z" fill="url(#hero-d)" opacity="0.55" filter="url(#soft-l)" />
      <path d="M90 190 Q450 -30 810 190 Q450 410 90 190 Z" fill="url(#hero-d)" filter="url(#soft-s)" />
      <g clipPath="url(#hero-lens)">
        <ellipse cx="450" cy="120" rx="360" ry="90" fill="url(#hero-glow)" />
        <line x1="0" y1="190" x2="900" y2="190" stroke="#fff" strokeOpacity="0.55" strokeWidth="1" />
      </g>
      <circle cx="450" cy="190" r="74" fill="none" stroke="#fff" strokeOpacity="0.75" strokeWidth="1" />
      <path d="M450 150 L455 185 L490 190 L455 195 L450 230 L445 195 L410 190 L445 185 Z" fill="#fff" />
    </svg>
  );
}

function Venn() {
  const L = 280;
  const R = 440;
  return (
    <svg data-breveal viewBox="0 0 720 420" className="w-full h-auto" aria-label="VESPER between two worlds">
      <defs>
        <Dusk id="venn-d" />
        <clipPath id="venn-l">
          <circle cx={L} cy="200" r="170" />
        </clipPath>
      </defs>
      <circle cx={L} cy="200" r="150" fill={AMBER} opacity="0.28" filter="url(#soft-l)" />
      <circle cx={R} cy="200" r="150" fill={VIOLET} opacity="0.24" filter="url(#soft-l)" />
      <g filter="url(#soft-m)">
        <circle cx={R} cy="200" r="168" fill="url(#venn-d)" clipPath="url(#venn-l)" />
      </g>
      <circle cx={L} cy="200" r="170" fill="none" stroke={INK} strokeOpacity="0.25" strokeWidth="0.8" />
      <circle cx={R} cy="200" r="170" fill="none" stroke={INK} strokeOpacity="0.25" strokeWidth="0.8" />
      <g fill={INK} fontSize="13" textAnchor="middle" style={mono}>
        <text x={L - 70} y="176">REAL</text>
        <text x={L - 70} y="204">PRESENT</text>
        <text x={L - 70} y="232">NATURE</text>
        <text x={R + 70} y="176">UNREAL</text>
        <text x={R + 70} y="204">FUTURE</text>
        <text x={R + 70} y="232">ARTIFICIAL</text>
      </g>
      <text x="360" y="206" fontSize="22" fill="#fff" textAnchor="middle" fontWeight="500" letterSpacing="2">
        VESPER
      </text>
      <g fill={MUTE} fontSize="11" textAnchor="middle" style={mono}>
        <text x={L} y="406">WORLD — A</text>
        <text x={R} y="406">WORLD — B</text>
      </g>
    </svg>
  );
}

function Positioning() {
  const dots = [
    { x: 200, y: 150, t: "Luxury fashion", ko: "럭셔리 패션" },
    { x: 430, y: 190, t: "Trend fashion", ko: "트렌드 패션" },
    { x: 170, y: 340, t: "Classic eyewear", ko: "클래식 아이웨어" },
    { x: 530, y: 330, t: "Technical eyewear", ko: "테크니컬 아이웨어" },
  ];
  return (
    <svg data-breveal viewBox="0 0 720 500" className="w-full h-auto" aria-label="Positioning map">
      <defs>
        <Dusk id="pos-d" x1={0} y1={1} x2={1} y2={0} />
      </defs>

      <line x1="60" y1="250" x2="660" y2="250" stroke={INK} strokeWidth="0.8" />
      <line x1="360" y1="40" x2="360" y2="460" stroke={INK} strokeWidth="0.8" />
      {Array.from({ length: 11 }, (_, i) => 60 + i * 60).map((x) => (
        <line key={`x${x}`} x1={x} y1="246" x2={x} y2="254" stroke={INK} strokeWidth="0.8" />
      ))}
      {Array.from({ length: 7 }, (_, i) => 40 + i * 70).map((y) => (
        <line key={`y${y}`} x1="356" y1={y} x2="364" y2={y} stroke={INK} strokeWidth="0.8" />
      ))}
      <g fill={MUTE} fontSize="11" style={mono}>
        <text x="368" y="30">EXPERIMENTAL · SCULPTURAL</text>
        <text x="368" y="484">UNIVERSAL · FUNCTIONAL</text>
        <text x="64" y="240">CLASSIC</text>
        <text x="656" y="240" textAnchor="end">FUTURE-FACING</text>
      </g>
      {dots.map((d) => (
        <g key={d.t}>
          <circle cx={d.x} cy={d.y} r="5" fill="none" stroke={INK} strokeWidth="0.9" />
          <text x={d.x + 12} y={d.y + 4} fontSize="13" fill={INK}>
            {d.t}
          </text>
          <text x={d.x + 12} y={d.y + 20} fontSize="11" fill={MUTE}>
            {d.ko}
          </text>
        </g>
      ))}
      <circle cx="560" cy="110" r="50" fill="url(#pos-d)" opacity="0.5" filter="url(#soft-l)" />
      <circle cx="560" cy="110" r="20" fill="url(#pos-d)" filter="url(#soft-s)" />
      <text x="560" y="48" fontSize="15" fill={INK} textAnchor="middle" fontWeight="500" letterSpacing="3">
        VESPER
      </text>
    </svg>
  );
}

function Universe() {
  const worlds = [
    { y: 70, t: "WORLD A", c: AMBER },
    { y: 200, t: "WORLD B", c: LAVENDER },
    { y: 330, t: "WORLD C", c: VIOLET },
  ];
  return (
    <svg data-breveal viewBox="0 0 760 430" className="w-full h-auto" aria-label="Observer, VESPER lens and worlds">
      <defs>
        <Dusk id="uni-d" x1={0} y1={0} x2={0} y2={1} />
        {worlds.map((w) => (
          <radialGradient key={w.t} id={`w-${w.t.slice(-1)}`} cx="0.35" cy="0.35" r="0.75">
            <stop offset="0" stopColor="#fff" />
            <stop offset="1" stopColor={w.c} />
          </radialGradient>
        ))}
      </defs>
      {/* rays: from the eye, bent at the lens, out to each world */}
      {worlds.map((w) => (
        <path key={w.t} d={`M150 200 L380 200 Q420 200 ${560} ${w.y + (200 - w.y) * 0.25} L622 ${w.y}`} fill="none" stroke={INK} strokeWidth="0.8" />
      ))}
      <path d="M40 200 Q100 150 160 200 Q100 250 40 200 Z" fill="none" stroke={INK} strokeWidth="0.9" />
      <circle cx="100" cy="200" r="16" fill={INK} />
      <path d="M380 30 Q470 200 380 370 Q290 200 380 30 Z" fill="url(#uni-d)" opacity="0.45" filter="url(#soft-l)" />
      <path d="M380 50 Q432 200 380 350 Q328 200 380 50 Z" fill="url(#uni-d)" filter="url(#soft-s)" />
      {worlds.map((w) => (
        <g key={w.t}>
          <circle cx="672" cy={w.y} r="44" fill={w.c} opacity="0.55" filter="url(#soft-m)" />
          <text x="672" y={w.y + 4} fontSize="11" fill={INK} textAnchor="middle" style={mono}>
            {w.t}
          </text>
        </g>
      ))}
      <g fontSize="11" fill={MUTE} textAnchor="middle" style={mono}>
        <text x="100" y="262">OBSERVER</text>
        <text x="380" y="392">VESPER / LENS</text>
      </g>
      <g fontSize="12" fill={INK} textAnchor="middle">
        <text x="100" y="418">세계를 바라보는 인간</text>
        <text x="380" y="418">시선을 잇는 아이웨어</text>
        <text x="672" y="418">다양하게 인식되는 세계</text>
      </g>
    </svg>
  );
}

function Futures() {
  return (
    <svg data-breveal viewBox="0 0 720 170" className="w-full h-auto" aria-label="Two possible futures">
      <defs>
        <linearGradient id="fut-d" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={AMBER} />
          <stop offset="0.5" stopColor={LAVENDER} />
          <stop offset="1" stopColor="#4b5bd0" />
        </linearGradient>
      </defs>
      <line x1="90" y1="80" x2="630" y2="80" stroke="url(#fut-d)" strokeWidth="6" opacity="0.6" filter="url(#soft-s)" />
      <circle cx="90" cy="80" r="22" fill={AMBER} opacity="0.7" filter="url(#soft-m)" />
      <circle cx="630" cy="80" r="22" fill="#4b5bd0" opacity="0.6" filter="url(#soft-m)" />
      <circle cx="360" cy="80" r="26" fill={LAVENDER} opacity="0.8" filter="url(#soft-m)" />
      <circle cx="360" cy="80" r="5" fill={INK} />
      <g fontSize="11" fill={MUTE} textAnchor="middle" style={mono}>
        <text x="90" y="40">POST-APOCALYPSE</text>
        <text x="360" y="40">VESPER</text>
        <text x="630" y="40">CYBERPUNK</text>
      </g>
      <g fontSize="14" fill={INK} textAnchor="middle">
        <text x="90" y="126">해체된 미래</text>
        <text x="360" y="126">하나의 형태</text>
        <text x="630" y="126">확장된 미래</text>
      </g>
      <text x="360" y="162" fontSize="10" fill={MUTE} textAnchor="middle" style={mono}>
        TWO POSSIBLE FUTURES
      </text>
    </svg>
  );
}

function Symbol({ k }: { k: string }) {
  if (k === "star")
    return (
      <g>
        <circle cx="100" cy="100" r="58" fill="url(#sym-d)" opacity="0.45" filter="url(#soft-m)" />
        <path d="M100 30 L106 94 L170 100 L106 106 L100 170 L94 106 L30 100 L94 94 Z" fill={INK} />
      </g>
    );
  if (k === "aperture")
    return (
      <g fill="none" stroke={INK} strokeWidth="1">
        <path d="M22 100 Q100 30 178 100 Q100 170 22 100 Z" />
        <path d="M44 100 Q100 52 156 100 Q100 148 44 100 Z" stroke={HAIR} />
        <circle cx="100" cy="100" r="34" fill="url(#sym-d)" stroke="none" filter="url(#soft-s)" />
      </g>
    );
  if (k === "loop")
    return (
      <path
        d="M100 100 C80 66 34 66 34 100 C34 134 80 134 100 100 C120 66 166 66 166 100 C166 134 120 134 100 100 Z"
        fill="none"
        stroke="url(#sym-d)"
        strokeWidth="9"
        strokeLinecap="round"
        filter="url(#soft-s)"
      />
    );
  return (
    <g>
      <rect x="40" y="40" width="120" height="120" fill="url(#sym-h)" filter="url(#soft-m)" />
      <line x1="20" y1="100" x2="180" y2="100" stroke={INK} strokeWidth="0.9" />
      <circle cx="132" cy="68" r="3" fill="#fff" />
    </g>
  );
}

export default function BrandPage() {
  return (
    <div className="e-page">
      {/* Shared gradients for the symbol cards. */}
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          {/* Soft edges: gradient forms melt into the white page. */}
          {[
            ["soft-s", 5],
            ["soft-m", 12],
            ["soft-l", 22],
          ].map(([id, d]) => (
            <filter key={id} id={String(id)} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation={d} />
            </filter>
          ))}
          <Dusk id="sym-d" />
          <linearGradient id="sym-h" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2a2650" />
            <stop offset="0.5" stopColor={LAVENDER} />
            <stop offset="1" stopColor={PALE_AMBER} />
          </linearGradient>
        </defs>
      </svg>

      {/* Cover */}
      <div data-bhero className="relative grid12 pt-[calc(var(--hh)+4svh)]">
        <div className="col-span-4 e-cap">
          <M>VESPER — Brand Book</M>
        </div>
        <div className="col-span-4 e-cap text-center">
          <M>Strategy &amp; Worldbuilding</M>
        </div>
        <div className="col-span-4 e-cap text-right">
          <M>Vol. 01 — AGORA 2026</M>
        </div>
        <div className="col-span-12 e-rule mt-3" />
        <h2 className="col-span-12 e-cover mt-[6svh]">
          <M>Beyond the</M>
          <M>
            way we <em className="e-italic">see.</em>
          </M>
        </h2>
        <div className="col-span-12 md:col-span-4 mt-[4svh]">
          <p lang="ko" className="e-lead">
            <M>우리가 세계를 바라보는 방식, 그 너머로.</M>
          </p>
          <p lang="ko" className="e-ko mt-5">
            <M>
              VESPER는 미래적인 외형의 아이웨어를 넘어, 인간이 세계를 바라보는 방식과 서로 다른 세계의 경계를 탐구하는 아방가르드 아이웨어 브랜드다.
            </M>
          </p>
        </div>
        <div className="col-span-12 md:col-start-6 md:col-span-7 mt-[2svh]">
          <ApertureHero />
        </div>
      </div>

      {/* Full-bleed plate */}
      <figure data-breveal className="e-plate mt-[12svh]">
        <img src={src("v19")} alt="" draggable={false} />
        <figcaption className="grid12 mt-3">
          <span className="col-span-6 e-cap">Plate 01 — Dusk Horizon</span>
          <span lang="ko" className="col-span-6 e-cap text-right">사이버펑크와 포스트 아포칼립스는 장르가 아니라 첫 번째 컬렉션의 세계관이다.</span>
        </figcaption>
      </figure>

      <Sec n="01" title="Identity" ko="브랜드 정의">
        <dl data-breveal className="e-table">
          {IDENTITY.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd lang={/[가-힣]/.test(v) ? "ko" : undefined}>{v}</dd>
            </div>
          ))}
        </dl>
      </Sec>

      <Sec n="02" title="The Evening Star" ko="이름의 의미">
        <blockquote data-breveal className="e-quote">
          “Vesper — the first star of the evening; the hour between day and night.”
        </blockquote>
        <P className="mt-8">VESPER는 저녁별과 황혼을 의미한다. 황혼은 낮과 밤 어느 한쪽에도 완전히 속하지 않는 시간. 같은 공간이 빛의 변화에 따라 전혀 다른 모습으로 인식되고, 익숙했던 세계가 점차 낯선 세계로 바뀐다.</P>
        <P className="mt-4">
          브랜드가 주목하는 것은 황혼이라는 시간 자체보다 <b>서로 다른 세계가 교차하며 새로운 감각을 만들어내는 경계의 상태</b>다. 이 이름은 그라데이션 렌즈와 연속적인 메탈 프레임, 상반된 두 캠페인을 관통한다.
        </P>
      </Sec>

      <Sec n="03" title="Between Worlds" ko="세계와 세계의 경계">
        <P>아이웨어는 인간의 눈과 외부 세계 사이에 존재하는 오브제다. 빛을 받아들이는 동시에 착용자의 인상을 바꾸며, 세계를 바라보는 시선과 타인에게 보여지는 모습을 연결한다. VESPER는 현실과 비현실, 현재와 미래, 인공과 자연이 교차하는 지점에서 새로운 조형을 찾는다.</P>
        <div className="mt-12">
          <Venn />
        </div>
        <Cap>Fig. 03 — 서로 다른 세계의 교차점에 존재하는 VESPER</Cap>
      </Sec>

      <Sec n="04" title="Core Values" ko="태도 · 원리 · 방향" wide>
        <ol className="grid grid-cols-1 md:grid-cols-3 gap-[var(--g)]">
          {VALUES.map((v) => (
            <li key={v.n} data-breveal className="e-col">
              <div className="e-roman">{v.n}</div>
              <div className="e-col-title">{v.en}</div>
              <div lang="ko" className="e-sub mt-1">
                {v.ko}
              </div>
              <p lang="ko" className="e-ko mt-5">
                {v.text}
              </p>
            </li>
          ))}
        </ol>
      </Sec>

      <Sec n="05" title="Positioning" ko="세계관 기반의 실험적 패션 아이웨어">
        <P>기능적 혁신만을 강조하는 테크니컬 아이웨어도, 로고와 가격으로 가치를 만드는 럭셔리 아이웨어도 아니다. 차별점은 미래적인 디자인 그 자체가 아니라 <b>조형 언어와 철학, 캠페인의 서사가 유기적으로 연결된다는 점</b>에 있다.</P>
        <div className="mt-12">
          <Positioning />
        </div>
        <Cap>Fig. 05 — 정성적 포지셔닝: 시장 수치가 아닌 전략적 지향점</Cap>
      </Sec>

      {/* Statement spread */}
      <div data-breveal className="e-spread grid12">
        <div className="col-span-12 e-cap">The VESPER Universe</div>
        <p className="col-span-12 e-statement mt-6">The world is not fixed.</p>
        <p lang="ko" className="col-span-12 md:col-span-6 e-lead mt-4">
          세계는 하나의 모습으로 고정되어 있지 않다.
        </p>
      </div>

      <Sec n="06" title="Observer, Lens, Worlds" ko="세계관의 기본 관계">
        <P>
          같은 대상도 빛과 환경, 시대와 맥락, 바라보는 주체에 따라 전혀 다르게 인식된다. 안경을 쓰면 다른 차원으로 이동하는 SF가 아니라, <b>시선과 맥락의 변화가 새로운 세계를 만든다는 은유</b>다.
        </P>
        <div className="mt-12">
          <Universe />
        </div>
        <Cap>Fig. 06 — Observer · Medium · Worlds</Cap>
        <ol className="mt-14">
          {AXES.map((x) => (
            <li key={x.a} data-breveal className="e-axis">
              <span className="e-axis-a">{x.a}</span>
              <span className="e-axis-line" aria-hidden="true" />
              <span className="e-axis-b">{x.b}</span>
              <p lang="ko" className="e-ko e-axis-text">
                <span className="e-sub">{x.ko} — </span>
                {x.text}
              </p>
            </li>
          ))}
        </ol>
      </Sec>

      <Sec n="07" title="Symbols" ko="세계관의 상징 체계" wide>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-[var(--g)]">
          {SYMBOLS.map((s) => (
            <figure key={s.k} data-breveal>
              <div className="e-card">
                <svg viewBox="0 0 200 200" className="w-[58%] h-auto" aria-hidden="true">
                  <Symbol k={s.k} />
                </svg>
              </div>
              <figcaption className="mt-4">
                <div className="e-col-title !text-[19px]">{s.en}</div>
                <div lang="ko" className="e-sub mt-1">
                  {s.ko}
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
        <div className="grid12 !px-0 mt-8">
          <P className="col-span-12 md:col-start-6 md:col-span-7">
            상징은 별도의 로고보다 제품 디테일과 인터랙션, 타이포그래피 모션 속에서 반복된다. 이 사이트의 렌즈 커서와 아웃트로의 렌즈 마스크는 The Aperture, 제품의 인피니티 힌지는 The Infinite Loop와 이어진다.
          </P>
        </div>
      </Sec>

      <Sec n="08" title="Collection 001" ko="One form, two worlds." wide>
        <div data-breveal className="grid grid-cols-2 gap-[var(--g)]">
          <figure>
            <div className="relative aspect-[4/5] overflow-hidden">
              <img src={src("v18")} alt="" className="absolute inset-0 w-full h-full object-cover" draggable={false} />
            </div>
            <figcaption className="mt-4">
              <div className="e-cap">World 01 — The Deconstructed Future</div>
              <div className="e-col-title mt-2">When civilization fades.</div>
              <div lang="ko" className="e-sub mt-1">
                문명이 사라진 이후의 세계. 황무지, 역광, 바람과 먼지.
              </div>
            </figcaption>
          </figure>
          <figure className="mt-[12svh]">
            <div className="relative aspect-[4/5] overflow-hidden">
              <img src={src("v26")} alt="" className="absolute inset-0 w-full h-full object-cover" draggable={false} />
            </div>
            <figcaption className="mt-4">
              <div className="e-cap">World 02 — The Hyperdeveloped Future</div>
              <div className="e-col-title mt-2">When civilization exceeds itself.</div>
              <div lang="ko" className="e-sub mt-1">
                인간의 감각을 넘어선 문명. 초고층 도시, 네온, 인공광.
              </div>
            </figcaption>
          </figure>
        </div>
        <div className="grid12 !px-0 mt-16">
          <div className="col-span-12 md:col-span-5">
            <P>미래는 하나의 정해진 모습으로 존재하지 않는다. 첫 번째 컬렉션은 상반된 두 미래 속에서 하나의 아이웨어가 어떤 의미를 갖는지 탐구한다. 환경과 인물, 빛과 색은 변하지만 조형은 유지된다.</P>
            <div className="mt-10">
              <Futures />
            </div>
          </div>
          <div className="col-span-12 md:col-start-7 md:col-span-6">
            <table data-breveal className="e-contrast">
              <thead>
                <tr>
                  <th />
                  <th>Post-Apocalypse</th>
                  <th>Cyberpunk</th>
                </tr>
              </thead>
              <tbody lang="ko">
                {CONTRAST.map(([k, a, b]) => (
                  <tr key={k}>
                    <td>{k}</td>
                    <td>{a}</td>
                    <td>{b}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div data-breveal className="e-remains">
          <span className="e-cap">Chapter 03</span>
          <span className="e-statement !text-[clamp(40px,5vw,84px)]">The form remains.</span>
          <p lang="ko" className="e-ko max-w-[28rem]">
            모든 환경을 걷어내고 제품의 조형만 남긴다. Chapter 01과 02가 맥락을 탐구한다면, Chapter 03은 본질을 드러낸다.
          </p>
        </div>
      </Sec>

      <Sec n="09" title="Design DNA" ko="A sculptural object between the human and the world." wide>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-[var(--g)]">
          {DNA.map((d) => (
            <figure key={d.n} data-breveal>
              <div className="e-dna-img">
                <img src={src(d.img, "md")} alt="" style={{ objectPosition: d.pos }} draggable={false} />
              </div>
              <figcaption className="mt-4">
                <div className="e-cap">{d.n}</div>
                <div className="e-col-title !text-[19px] mt-1">{d.en}</div>
                <div lang="ko" className="e-sub mt-1">
                  {d.ko}
                </div>
                <p lang="ko" className="e-ko e-ko-sm mt-3">
                  {d.text}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </Sec>

      <Sec n="10" title="Material & Colour" ko="소재 · 색 · 마감" wide>
        <div data-breveal className="grid grid-cols-12 gap-[var(--g)]">
          <figure className="col-span-12 md:col-span-4">
            <div className="e-swatch e-swatch-silver" />
            <Cap>Champagne Silver — 인공적 · 정교함 · 미래적</Cap>
          </figure>
          <figure className="col-span-12 md:col-span-4">
            <div className="e-swatch overflow-hidden relative">
              <img src={src("v48")} alt="" className="absolute inset-0 w-full h-full object-cover scale-[2.4]" style={{ objectPosition: "82% 42%" }} draggable={false} />
            </div>
            <Cap>Dark Tortoiseshell — 유기적 · 깊이감 · 고전적</Cap>
          </figure>
          <figure className="col-span-12 md:col-span-4">
            <div className="e-swatch e-swatch-dusk" />
            <Cap>Dusk Gradient — Lavender Pink → Pale Amber</Cap>
          </figure>
        </div>
        <div className="mt-16 flex flex-col gap-10">
          {PALETTES.map((p) => (
            <div key={p.name} data-breveal className="grid grid-cols-12 gap-[var(--g)] items-end">
              <div className="col-span-12 md:col-span-3 e-cap">{p.name}</div>
              {p.c.map(([n, hex]) => (
                <div key={n} className="col-span-3 md:col-span-2">
                  <div className="e-chip" style={{ background: hex }} />
                  <div className="flex justify-between mt-2 e-cap">
                    <span className="!text-[color:var(--color-ink)]">{n}</span>
                    <span>{hex}</span>
                  </div>
                </div>
              ))}
            </div>
          ))}
          <div data-breveal>
            <div className="e-signature" />
            <div className="flex justify-between mt-2 e-cap">
              <span>Dusk</span>
              <span>Signature gradient — the transition between colours</span>
              <span>Night</span>
            </div>
          </div>
        </div>
      </Sec>

      <Sec n="11" title="Typography" ko="세 가지 계층">
        <div data-breveal className="e-type">
          <Cap>01 — Display · Serif</Cap>
          <div className="brand-logo mt-5" aria-label="VESPER" role="img" />
        </div>
        <div data-breveal className="e-type">
          <Cap>02 — Headline · Sans-serif</Cap>
          <div className="e-statement !text-[clamp(34px,3.6vw,58px)] mt-4">The evening star.</div>
          <div className="e-statement !text-[clamp(34px,3.6vw,58px)] text-mute">One form, two worlds.</div>
        </div>
        <div data-breveal className="e-type">
          <Cap>03 — Record · Monospace</Cap>
          <div className="e-mono mt-4">
            VESPER / ARCHIVE — N° 001 DUSK
            <br />
            00:26:14:02 — FRAME 032
          </div>
        </div>
      </Sec>

      {/* Manifesto */}
      <section className="e-manifesto grid12">
        <div data-breveal className="col-span-12 e-cap">12 — Manifesto</div>
        <div lang="ko" className="col-span-12 md:col-start-2 md:col-span-10 mt-12 flex flex-col gap-8">
          {[
            "우리가 바라보는 세계는 하나의 모습으로 고정되어 있지 않습니다.",
            "동일한 대상도 빛과 환경, 시간과 시선에 따라 서로 다른 모습을 드러냅니다.",
            "아이웨어는 인간과 세계 사이에 존재합니다.",
            "VESPER는 현실과 비현실, 현재와 미래, 인공과 자연의 경계를 탐구합니다.",
            "어느 하나의 세계에 머무르지 않고, 우리가 세계를 바라보는 방식 그 너머를.",
          ].map((t) => (
            <p key={t} data-breveal className="e-manifesto-line">
              {t}
            </p>
          ))}
        </div>
        <div data-breveal className="col-span-12 flex flex-col items-center mt-[14svh]">
          <div className="brand-logo brand-logo-sm" aria-label="VESPER" role="img" />
          <div className="e-cap mt-5">Beyond the way we see.</div>
        </div>
      </section>

      <div className="grid12 h-[22svh] items-center e-cap">
        <span className="col-span-6">End of brand book</span>
        <span className="col-span-6 text-right">
          <button data-goto-scene="4" className="u-link !text-[color:var(--color-ink)]">
            Next — Chapter 01 →
          </button>
        </span>
      </div>
    </div>
  );
}
