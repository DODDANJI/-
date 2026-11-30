/* eslint-disable @next/next/no-img-element */
import { src } from "@/lib/media";

/*
 * Brand (scene 03): VESPER's brand book as one scrolling page on black, after the
 * "Brand Strategy & Worldbuilding" document. English titles, Korean text.
 * Diagrams are drawn here as SVG; photographs are VESPER's own campaign and product images.
 * Elements marked data-breveal rise in as they scroll into view (see director.brandTick).
 */

const AMBER = "#D39761";
const VIOLET = "#7953B5";
const LAVENDER = "#C3A9CB";
const PALE_AMBER = "#EED3A6";

function M({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span className="mask">
      <span data-line className={`line ${className}`}>
        {children}
      </span>
    </span>
  );
}

function Sec({ n, title, ko, children }: { n: string; title: string; ko?: string; children: React.ReactNode }) {
  return (
    <section className="b-sec grid12">
      <header data-breveal className="col-span-12 md:col-span-3 b-sec-head">
        <div className="t-idx text-white/45">{n}</div>
        <h3 className="b-h mt-3">{title}</h3>
        {ko && <p className="b-h-ko mt-2">{ko}</p>}
      </header>
      <div className="col-span-12 md:col-start-5 md:col-span-8">{children}</div>
    </section>
  );
}

function P({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <p data-breveal lang="ko" className={`b-ko ${className}`}>
      {children}
    </p>
  );
}

const IDENTITY = [
  ["Brand Name", "VESPER"],
  ["Brand Category", "Avant-garde Eyewear"],
  ["Brand Essence", "Between Worlds"],
  ["Brand Philosophy", "경계에 대한 탐구"],
  ["Brand Mission", "익숙한 세계에 새로운 시각을 제안한다"],
  ["Brand Vision", "아이웨어를 새로운 세계를 경험하는 매개체로 확장한다"],
  ["Brand Slogan", "Beyond the way we see."],
  ["Brand Positioning", "조형적 실험과 세계관을 기반으로 한 하이엔드 아이웨어"],
];

const VALUES = [
  { n: "01", en: "Perception", ko: "인식과 시선", text: "익숙한 대상도 바라보는 방식에 따라 전혀 다른 의미를 가질 수 있다. 기존의 시각적 관습에서 벗어나 새로운 관점을 제안한다." },
  { n: "02", en: "Duality", ko: "상반된 감각의 공존", text: "자연과 인공, 부드러움과 견고함, 현실과 환상처럼 대립하는 요소를 하나의 디자인 안에 공존시킨다." },
  { n: "03", en: "Transcendence", ko: "경계의 초월", text: "정형화된 미적 기준과 시대적 관습에 얽매이지 않으며, 아이웨어가 가질 수 있는 형태와 의미의 범위를 확장한다." },
];

const AXES = [
  { a: "Reality", b: "Unreality", ko: "현실과 비현실", text: "익숙한 물리적 세계와 인간의 상상으로 만들어진 세계의 경계. 현실적인 제품을 비현실적인 공간과 서사 속에 배치해 새로운 감각을 유도한다." },
  { a: "Present", b: "Future", ko: "현재와 미래", text: "현재의 기술과 소재를 기반으로 아직 존재하지 않는 시대의 미적 언어를 탐구한다. 미래는 예측의 대상이 아니라 상상과 디자인의 영역이다." },
  { a: "Nature", b: "Artificiality", ko: "자연과 인공", text: "자연에서 발견되는 유기적인 곡선과 인간이 만들어낸 정교한 구조의 경계. 서로 다른 기원을 가진 형태와 소재를 하나의 조형으로 연결한다." },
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
  ["공통 가치", "개인의 정체성", "개인의 정체성"],
];

const DNA = [
  { n: "01", en: "Fluidity", ko: "유동적인 조형", img: "v51", pos: "50% 62%", text: "얼굴의 자연스러운 곡선을 따라 흐르는 메탈 프레임. 견고한 금속 소재를 유기적인 형태로 표현하며 자연과 인공의 경계를 탐구한다." },
  { n: "02", en: "Infinity", ko: "무한한 연속성", img: "v48", pos: "34% 40%", text: "무한대 기호를 모티브로 한 힌지 디자인. 프론트와 템플을 연결하는 구조적 요소를 브랜드의 상징적인 조형 언어로 확장한다." },
  { n: "03", en: "Transition", ko: "감각의 전환", img: "v50", pos: "40% 35%", text: "라벤더 핑크에서 페일 앰버로 이어지는 그라데이션 렌즈. 황혼과 밤, 서로 다른 두 세계의 색채가 하나의 표면에서 공존한다." },
  { n: "04", en: "Contrast", ko: "소재의 대비", img: "v48", pos: "78% 45%", text: "미래적인 금속과 유기적인 패턴을 가진 토터스셸 아세테이트의 결합. 이질적인 소재 사이에서 새로운 조형적 균형을 형성한다." },
  { n: "05", en: "Presence & Absence", ko: "존재와 부재", img: "v47", pos: "50% 50%", text: "두꺼운 상단 프레임과 프레임이 생략된 하단 렌즈의 대비. 시각적 무게감과 가벼움이 하나의 실루엣 안에 공존한다." },
];

const PALETTES = [
  { name: "Primary", note: "브랜드 자체의 색채는 중립적으로 유지한다.", c: [["Obsidian", "#0C0C0D"], ["Graphite", "#77777D"], ["Silver", "#C3C1BF"], ["Ivory", "#F5F3F0"]] },
  { name: "World 01 — Post-Apocalypse", note: "", c: [["Earth", "#362820"], ["Rust", "#995333"], ["Amber", "#D39761"], ["Dust", "#E3CBB1"]] },
  { name: "World 02 — Cyberpunk", note: "", c: [["Midnight", "#090E24"], ["Electric", "#254DF1"], ["Violet", "#7953B5"], ["Magenta", "#CB589F"]] },
];

function Symbol({ k }: { k: string }) {
  const s = { fill: "none", stroke: "#e8e4df", strokeWidth: 2.2 };
  if (k === "star") return <path d="M100 18 L108 92 L182 100 L108 108 L100 182 L92 108 L18 100 L92 92 Z" fill="#e8e4df" />;
  if (k === "aperture")
    return (
      <g {...s}>
        <path d="M18 100 Q100 34 182 100 Q100 166 18 100 Z" />
        <circle cx="100" cy="100" r="30" />
      </g>
    );
  if (k === "loop") return <path {...s} strokeWidth={6} d="M100 100 C80 70 40 70 40 100 C40 130 80 130 100 100 C120 70 160 70 160 100 C160 130 120 130 100 100 Z" />;
  return (
    <g>
      <defs>
        <linearGradient id="hz" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#23213f" />
          <stop offset="0.5" stopColor={LAVENDER} />
          <stop offset="1" stopColor={AMBER} />
        </linearGradient>
      </defs>
      <rect x="26" y="40" width="148" height="120" fill="url(#hz)" />
      <line x1="26" y1="100" x2="174" y2="100" stroke="#f5f3f0" strokeWidth="1.2" />
    </g>
  );
}

export default function BrandPage() {
  return (
    <div className="b-page">
      {/* Hero: the aperture, the name, the slogan. */}
      <div data-bhero className="relative grid12 pt-[calc(var(--hh)+5svh)] pb-[10svh]">
        <div className="col-span-6 t-idx text-white/55">
          <M>N°000 / Brand Strategy &amp; Worldbuilding</M>
        </div>
        <div className="col-span-6 t-idx text-white/55 text-right">
          <M>Avant-garde Eyewear</M>
        </div>
        <div className="col-span-12 flex justify-center mt-[6svh]">
          <svg data-brand-eye viewBox="0 0 640 260" className="w-[min(58vw,820px)] h-auto" aria-hidden="true">
            <defs>
              <linearGradient id="eye" x1="0" y1="1" x2="1" y2="0">
                <stop offset="0" stopColor={AMBER} />
                <stop offset="0.55" stopColor="#B38AA6" />
                <stop offset="1" stopColor="#5E4F86" />
              </linearGradient>
            </defs>
            <path d="M10 130 Q320 -40 630 130 Q320 300 10 130 Z" fill="url(#eye)" />
            <circle cx="320" cy="130" r="70" fill="#121214" />
            <circle cx="314" cy="136" r="40" fill="#0a0a0b" />
            <circle cx="346" cy="104" r="9" fill="#cfcfcf" />
          </svg>
        </div>
        <h2 className="col-span-12 text-center brand-statement mt-[5svh]">
          <M>Beyond the way we see.</M>
        </h2>
        <p lang="ko" className="col-span-12 text-center b-ko-lead mt-3">
          <M>우리가 세계를 바라보는 방식, 그 너머로.</M>
        </p>
        <div className="col-span-12 md:col-start-4 md:col-span-6 mt-[7svh] text-center">
          <p lang="ko" className="b-ko">
            <M>
              VESPER는 미래적인 외형의 아이웨어를 넘어, 인간이 세계를 바라보는 방식과 서로 다른 세계의 경계를 탐구하는 아방가르드 아이웨어 브랜드다. 사이버펑크와
              포스트 아포칼립스는 브랜드 전체를 규정하는 장르가 아니라, VESPER의 철학을 표현하는 첫 번째 컬렉션의 세계관이다.
            </M>
          </p>
          <div className="t-idx text-white/45 mt-[6svh]">
            <M>Scroll ↓</M>
          </div>
        </div>
      </div>

      {/* 01 Identity */}
      <Sec n="01" title="Brand Identity" ko="브랜드 정의">
        <dl data-breveal className="b-table">
          {IDENTITY.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd lang={/[가-힣]/.test(v) ? "ko" : undefined}>{v}</dd>
            </div>
          ))}
        </dl>
      </Sec>

      {/* 02 Naming */}
      <Sec n="02" title="The Evening Star" ko="이름의 의미">
        <div data-breveal className="grid grid-cols-3 gap-[var(--g)] h-[44svh]">
          <div className="col-span-2 relative overflow-hidden">
            <img src={src("v19")} alt="" className="absolute inset-0 w-full h-full object-cover" draggable={false} />
          </div>
          <div className="relative overflow-hidden">
            <img src={src("v15", "md")} alt="" className="absolute inset-0 w-full h-full object-cover" draggable={false} />
          </div>
        </div>
        <P className="mt-8">VESPER는 저녁별과 황혼을 의미한다. 황혼은 낮과 밤 중 어느 한쪽에 완전히 속하지 않는 시간이다. 동일한 공간이 빛의 변화에 따라 전혀 다른 모습으로 인식되고, 익숙했던 세계가 점차 낯선 세계로 전환된다.</P>
        <P className="mt-4">
          브랜드가 주목하는 것은 황혼이라는 시간 자체보다, <b>서로 다른 세계가 교차하며 새로운 감각을 만들어내는 경계의 상태</b>다. 이 이름은 제품의 그라데이션 렌즈, 연속적인 메탈 프레임, 서로 상반된
          캠페인 세계관을 관통하는 상징이다.
        </P>
      </Sec>

      {/* 03 Philosophy */}
      <Sec n="03" title="Between Worlds" ko="세계와 세계의 경계">
        <P>아이웨어는 인간의 눈과 외부 세계 사이에 존재하는 오브제다. 외부의 빛을 받아들이는 동시에 착용자의 인상과 정체성을 변화시키며, 세계를 바라보는 시선과 타인에게 보여지는 모습을 연결한다.</P>
        <P className="mt-4">VESPER는 이 본질을 바탕으로 현실과 비현실, 현재와 미래, 인공과 자연의 경계를 탐구하고, 서로 다른 세계가 교차하는 지점에서 새로운 조형적 가능성을 발견한다.</P>
        <svg data-breveal viewBox="0 0 720 380" className="w-full h-auto mt-10" aria-label="Venn diagram: VESPER between the real and the unreal">
          <circle cx="270" cy="190" r="165" fill={AMBER} fillOpacity="0.12" stroke={AMBER} strokeWidth="1.4" />
          <circle cx="450" cy="190" r="165" fill={VIOLET} fillOpacity="0.14" stroke="#9b86d6" strokeWidth="1.4" />
          <g fill="#f2efea" fontSize="21" textAnchor="middle" letterSpacing="1">
            <text x="190" y="160">REAL</text>
            <text x="190" y="196">PRESENT</text>
            <text x="190" y="232">NATURE</text>
            <text x="530" y="160">UNREAL</text>
            <text x="530" y="196">FUTURE</text>
            <text x="530" y="232">ARTIFICIAL</text>
            <text x="360" y="192" fontSize="26" fontWeight="600">VESPER</text>
            <text x="360" y="220" fontSize="13" fill="#bdb6c4" letterSpacing="2">BETWEEN</text>
          </g>
        </svg>
        <p data-breveal lang="ko" className="t-cap text-white/45 text-center mt-2">서로 다른 세계의 교차점에 존재하는 VESPER.</p>
      </Sec>

      {/* 04 Core values */}
      <Sec n="04" title="Core Values" ko="태도 · 원리 · 방향">
        <ol className="flex flex-col">
          {VALUES.map((v) => (
            <li key={v.n} data-breveal className="b-row">
              <span className="b-row-n">{v.n}</span>
              <div>
                <div className="t-h2">{v.en}</div>
                <div lang="ko" className="b-h-ko mt-1">{v.ko}</div>
                <p lang="ko" className="b-ko mt-3">{v.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </Sec>

      {/* 05 Positioning */}
      <Sec n="05" title="Positioning" ko="브랜드 포지셔닝">
        <P>패션 트렌드를 따르는 아이웨어가 아니라 독자적인 조형과 시각적 경험을 제안한다. 기능적 혁신만을 강조하는 테크니컬 아이웨어도, 로고와 가격으로 가치를 형성하는 럭셔리 아이웨어도 아닌, <b>세계관 기반의 실험적 패션 아이웨어</b>.</P>
        <svg data-breveal viewBox="0 0 720 460" className="w-full h-auto mt-10" aria-label="Positioning map">
          <g stroke="#8a8790" strokeWidth="1.3" fill="none">
            <line x1="60" y1="230" x2="660" y2="230" />
            <line x1="360" y1="40" x2="360" y2="420" />
            <path d="M650 222 L660 230 L650 238 M70 222 L60 230 L70 238 M352 50 L360 40 L368 50 M352 410 L360 420 L368 410" />
          </g>
          <g fill="#d8d4dd" fontSize="17" textAnchor="middle">
            <text x="360" y="26">실험적 · 조형적</text>
            <text x="360" y="448">보편적 · 기능적</text>
            <text x="58" y="262" textAnchor="start">클래식</text>
            <text x="662" y="262" textAnchor="end">미래지향</text>
          </g>
          <g fill="#7d7a84" fontSize="15" textAnchor="middle">
            <circle cx="210" cy="142" r="5" />
            <text x="210" y="124">럭셔리 패션</text>
            <circle cx="420" cy="160" r="5" />
            <text x="420" y="186">트렌드 패션</text>
            <circle cx="170" cy="330" r="5" />
            <text x="170" y="356">클래식 아이웨어</text>
            <circle cx="540" cy="312" r="5" />
            <text x="540" y="338">테크니컬 아이웨어</text>
          </g>
          <circle cx="560" cy="92" r="46" fill={VIOLET} fillOpacity="0.18" />
          <circle cx="560" cy="92" r="24" fill={VIOLET} fillOpacity="0.35" />
          <circle cx="560" cy="92" r="9" fill={LAVENDER} />
          <text x="560" y="30" fill="#fff" fontSize="22" fontWeight="600" textAnchor="middle">VESPER</text>
        </svg>
        <p data-breveal lang="ko" className="t-cap text-white/45 mt-2">정성적 브랜드 포지셔닝 — 시장조사 수치가 아닌 전략적 지향점</p>
      </Sec>

      {/* 06 Universe */}
      <Sec n="06" title="The world is not fixed." ko="세계는 하나의 모습으로 고정되어 있지 않다">
        <P>VESPER의 세계관에서 세계는 절대적인 하나의 형태로 존재하지 않는다. 동일한 대상도 빛과 환경, 시대와 맥락, 바라보는 주체에 따라 전혀 다르게 인식된다. 안경을 쓰면 다른 차원으로 이동하는 SF가 아니라, <b>시선과 맥락의 변화가 새로운 세계를 만들어낸다는 은유</b>다.</P>
        <svg data-breveal viewBox="0 0 720 360" className="w-full h-auto mt-10" aria-label="Observer, lens and worlds">
          <defs>
            <linearGradient id="lensg" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor={PALE_AMBER} />
              <stop offset="1" stopColor={LAVENDER} />
            </linearGradient>
          </defs>
          <g stroke="#8d8994" strokeWidth="1.4" fill="none">
            <line x1="150" y1="110" x2="610" y2="64" />
            <line x1="180" y1="180" x2="610" y2="180" />
            <line x1="150" y1="250" x2="610" y2="296" />
            <ellipse cx="120" cy="180" rx="68" ry="44" />
            <circle cx="120" cy="180" r="22" />
            <circle cx="650" cy="64" r="44" />
            <circle cx="650" cy="180" r="44" />
            <circle cx="650" cy="296" r="44" />
          </g>
          <path d="M370 30 Q440 180 370 330 Q300 180 370 30 Z" fill="url(#lensg)" fillOpacity="0.9" stroke="#b49bb8" />
          <g fill="#ece8ef" fontSize="16" textAnchor="middle">
            <text x="120" y="252">OBSERVER</text>
            <text x="370" y="352">VESPER / LENS</text>
            <text x="650" y="69">WORLD A</text>
            <text x="650" y="185">WORLD B</text>
            <text x="650" y="301">WORLD C</text>
          </g>
        </svg>
        <div data-breveal className="grid grid-cols-3 text-center t-cap text-white/55 mt-3">
          <span>Observer — 세계를 바라보는 인간</span>
          <span>Medium — 시선을 연결하는 아이웨어</span>
          <span>Worlds — 다양하게 인식되는 세계</span>
        </div>
        <ol className="mt-14 flex flex-col">
          {AXES.map((x) => (
            <li key={x.a} data-breveal className="b-row">
              <span className="b-row-n">↔</span>
              <div>
                <div className="t-h2">
                  {x.a} <span className="text-white/40">↔</span> {x.b}
                </div>
                <div lang="ko" className="b-h-ko mt-1">{x.ko}</div>
                <p lang="ko" className="b-ko mt-3">{x.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </Sec>

      {/* 07 Symbols */}
      <Sec n="07" title="Symbols" ko="세계관의 상징 체계">
        <div className="grid grid-cols-2 gap-[var(--g)]">
          {SYMBOLS.map((s) => (
            <figure key={s.k} data-breveal>
              <div className="b-card">
                <svg viewBox="0 0 200 200" className="w-[46%] h-auto" aria-hidden="true">
                  <Symbol k={s.k} />
                </svg>
              </div>
              <figcaption className="mt-3">
                <div className="t-body">{s.en}</div>
                <div lang="ko" className="t-cap text-white/45 mt-1">{s.ko}</div>
              </figcaption>
            </figure>
          ))}
        </div>
        <P className="mt-8">이 모티브들은 별도의 심볼 로고보다 제품 디테일과 웹사이트 인터랙션, 타이포그래피 모션 속에서 반복된다. 이 사이트의 렌즈 모양 커서와 아웃트로의 렌즈 마스크는 The Aperture, 제품의 인피니티 힌지는 The Infinite Loop와 연결된다.</P>
      </Sec>

      {/* 08 Collection 001 */}
      <Sec n="08" title="Collection 001" ko="One form, two worlds.">
        <div data-breveal className="grid grid-cols-2 gap-[var(--g)]">
          <figure>
            <div className="relative aspect-[4/5] overflow-hidden">
              <img src={src("v18")} alt="" className="absolute inset-0 w-full h-full object-cover" draggable={false} />
            </div>
            <figcaption className="mt-3">
              <div className="t-idx text-white/45">World 01 / The Deconstructed Future</div>
              <div className="t-h2 mt-2">When civilization fades.</div>
              <div lang="ko" className="t-cap text-white/55 mt-1">문명이 사라진 이후의 세계 — 황무지, 역광, 바람과 먼지.</div>
            </figcaption>
          </figure>
          <figure>
            <div className="relative aspect-[4/5] overflow-hidden">
              <img src={src("v26")} alt="" className="absolute inset-0 w-full h-full object-cover" draggable={false} />
            </div>
            <figcaption className="mt-3">
              <div className="t-idx text-white/45">World 02 / The Hyperdeveloped Future</div>
              <div className="t-h2 mt-2">When civilization exceeds itself.</div>
              <div lang="ko" className="t-cap text-white/55 mt-1">인간의 감각을 넘어선 문명 — 초고층 도시, 네온, 인공광.</div>
            </figcaption>
          </figure>
        </div>
        <P className="mt-8">미래는 하나의 정해진 모습으로 존재하지 않는다. 첫 번째 컬렉션은 상반된 두 미래 속에서 하나의 아이웨어가 어떤 의미와 정체성을 형성하는지 탐구한다. 환경과 인물, 빛과 색채는 변하지만 아이웨어의 본질적인 조형은 유지된다.</P>

        <svg data-breveal viewBox="0 0 720 200" className="w-full h-auto mt-12" aria-label="Two possible futures">
          <line x1="120" y1="92" x2="600" y2="92" stroke="#4a4752" strokeWidth="1.2" strokeDasharray="3 5" />
          <g fontSize="17" fill="#ece8ef" textAnchor="middle" letterSpacing="1">
            <text x="120" y="40">POST-APOCALYPSE</text>
            <text x="360" y="40">VESPER</text>
            <text x="600" y="40">CYBERPUNK</text>
          </g>
          <circle cx="120" cy="92" r="13" fill="#B8753F" />
          <circle cx="360" cy="92" r="24" fill="none" stroke="#b8a9b6" strokeWidth="2" />
          <circle cx="360" cy="92" r="9" fill="#b8a9b6" />
          <circle cx="600" cy="92" r="13" fill="#5560B8" />
          <g fontSize="17" fill="#cfc9d4" textAnchor="middle">
            <text x="120" y="148">해체된 미래</text>
            <text x="360" y="148">하나의 형태</text>
            <text x="600" y="148">확장된 미래</text>
          </g>
          <text x="360" y="188" fontSize="13" fill="#8a8590" textAnchor="middle" letterSpacing="3">TWO POSSIBLE FUTURES</text>
        </svg>

        <table data-breveal className="b-contrast mt-10">
          <thead>
            <tr>
              <th>요소</th>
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
        <div data-breveal className="mt-12 b-row">
          <span className="b-row-n">03</span>
          <div>
            <div className="t-h2">The form remains.</div>
            <p lang="ko" className="b-ko mt-3">
              두 세계의 서사가 끝난 뒤 모든 환경적 요소를 걷어내고 제품 자체의 조형에 집중한다. Chapter 01과 02가 <b>제품의 맥락을 탐구하는 과정</b>이라면, Chapter 03은 <b>제품의 본질을 드러내는 과정</b>이다.
            </p>
          </div>
        </div>
      </Sec>

      {/* 09 Design DNA */}
      <Sec n="09" title="Design DNA" ko="A sculptural object between the human and the world.">
        <P>VESPER의 제품은 얼굴에 착용되는 기능적 구조인 동시에 독립적인 조각적 아름다움을 가진 오브제다. 경계와 공존이라는 철학을 형태, 구조, 소재, 색채로 구현한다.</P>
        <ol className="mt-10 flex flex-col">
          {DNA.map((d) => (
            <li key={d.n} data-breveal className="b-dna">
              <div className="b-dna-img">
                <img src={src(d.img, "md")} alt="" style={{ objectPosition: d.pos }} draggable={false} />
              </div>
              <div>
                <div className="t-idx text-white/45">{d.n}</div>
                <div className="t-h2 mt-1">
                  {d.en} <span lang="ko" className="b-h-ko">— {d.ko}</span>
                </div>
                <p lang="ko" className="b-ko mt-3">{d.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </Sec>

      {/* 10 CMF */}
      <Sec n="10" title="Product CMF" ko="소재 · 색 · 마감">
        <div data-breveal className="grid grid-cols-2 gap-[var(--g)]">
          <figure>
            <div className="b-swatch b-swatch-silver" />
            <figcaption className="mt-3">
              <div className="t-body">Champagne Silver</div>
              <div lang="ko" className="t-cap text-white/45 mt-1">인공적 · 정교함 · 미래적</div>
            </figcaption>
          </figure>
          <figure>
            <div className="b-swatch overflow-hidden relative">
              <img src={src("v48")} alt="" className="absolute inset-0 w-full h-full object-cover scale-[2.4]" style={{ objectPosition: "82% 42%" }} draggable={false} />
            </div>
            <figcaption className="mt-3">
              <div className="t-body">Dark Tortoiseshell</div>
              <div lang="ko" className="t-cap text-white/45 mt-1">유기적 · 깊이감 · 고전적</div>
            </figcaption>
          </figure>
          <figure className="col-span-2">
            <div className="b-swatch b-swatch-dusk" />
            <figcaption className="mt-3">
              <div className="t-body">Dusk Gradient</div>
              <div lang="ko" className="t-cap text-white/45 mt-1">Lavender Pink → Pale Amber / 전환 · 양면성 · 황혼</div>
            </figcaption>
          </figure>
        </div>
        <P className="mt-8">현대적인 메탈과 고전적인 토터스셸, 차가운 색채와 따뜻한 색채가 공존한다는 점 자체가 VESPER의 철학이다.</P>
      </Sec>

      {/* 11 Colour */}
      <Sec n="11" title="Color System" ko="색과 색 사이의 전환">
        {PALETTES.map((p) => (
          <div key={p.name} data-breveal className="mb-8">
            <div className="t-idx text-white/55 mb-3">{p.name}</div>
            <div className="grid grid-cols-4 gap-[var(--g)]">
              {p.c.map(([n, hex]) => (
                <div key={n}>
                  <div className="b-chip" style={{ background: hex }} />
                  <div className="t-cap mt-2">{n}</div>
                  <div className="t-cap text-white/40">{hex}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
        <div data-breveal>
          <div className="t-idx text-white/55 mb-3">Signature Gradient</div>
          <div className="b-signature" />
          <div className="flex justify-between t-cap text-white/45 mt-2">
            <span>Dusk</span>
            <span>Transition</span>
            <span>Night</span>
          </div>
        </div>
        <P className="mt-8">시그니처 컬러는 단일 색상이 아니라 색과 색 사이의 전환이다. 브랜드명과 렌즈의 CMF, 두 캠페인의 세계관을 동시에 설명한다.</P>
      </Sec>

      {/* 12 Typography */}
      <Sec n="12" title="Typography" ko="세 가지 타이포그래피 계층">
        <div data-breveal className="b-type">
          <div className="t-idx text-white/45">01 / Display Logotype — Serif</div>
          <div className="brand-logo mt-6" aria-label="VESPER" role="img" />
          <p lang="ko" className="t-cap text-white/45 mt-4">유려한 곡선과 높은 획 대비. 클래식한 세리프와 미래적인 제품의 대비가 VESPER만의 인상을 만든다.</p>
        </div>
        <div data-breveal className="b-type">
          <div className="t-idx text-white/45">02 / Headline — Sans-serif</div>
          <div className="brand-statement mt-4">The evening star.</div>
          <div className="brand-statement text-white/40">One form, two worlds.</div>
        </div>
        <div data-breveal className="b-type">
          <div className="t-idx text-white/45">03 / Record — Monospace</div>
          <div className="b-mono mt-4">
            VESPER / ARCHIVE
            <br />
            N° 001 — DUSK
            <br />
            00:26:14:02
            <br />
            FRAME / 032
          </div>
        </div>
      </Sec>

      {/* 13 Manifesto */}
      <section className="b-sec grid12 b-manifesto">
        <div data-breveal className="col-span-12 t-idx text-white/45">13 — Manifesto</div>
        <div lang="ko" className="col-span-12 md:col-start-3 md:col-span-8 mt-10 flex flex-col gap-6">
          {[
            "우리가 바라보는 세계는 하나의 모습으로 고정되어 있지 않습니다.",
            "동일한 대상도 빛과 환경, 시간과 시선에 따라 서로 다른 모습을 드러냅니다.",
            "아이웨어는 인간과 세계 사이에 존재합니다. 세계를 바라보는 시선과 타인에게 보여지는 모습을 연결하며, 익숙한 현실에 새로운 감각을 더합니다.",
            "VESPER는 현실과 비현실, 현재와 미래, 인공과 자연의 경계를 탐구합니다.",
            "어느 하나의 세계에 머무르지 않고, 우리가 세계를 바라보는 방식 그 너머를 탐구합니다.",
          ].map((t) => (
            <p key={t} data-breveal className="b-manifesto-line">
              {t}
            </p>
          ))}
          <div data-breveal className="mt-10">
            <div className="brand-logo brand-logo-sm" aria-label="VESPER" role="img" />
            <div className="t-body text-white/60 mt-4 italic">Beyond the way we see.</div>
          </div>
        </div>
      </section>

      <div className="grid12 h-[24svh] items-center t-idx text-white/60">
        <span className="col-span-6">End of brand</span>
        <span className="col-span-6 text-right">
          <button data-goto-scene="4" className="u-link">
            Next — Chapter 01 →
          </button>
        </span>
      </div>
    </div>
  );
}
