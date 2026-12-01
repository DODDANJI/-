/* eslint-disable @next/next/no-img-element */
/*
 * Brand (scene 08): the brand book as the eleven 1440 × 900 frames of the Figma section
 * "VESPER 웹 · Brand pages" (2867:810), one frame per page. Page 1 is the cover; the
 * pictogram opens the rest. The director scales each frame to the screen and plays the
 * page's own motion (data-anim) as it arrives:
 *   spread — colour spreads from the centre of the diagram outwards (page 3)
 *   wander — the VESPER marker blinks in its place on the map (page 5)
 *   draw   — the sight lines draw out from the observer to the worlds (page 6)
 * Pages 7–9 (data-bmorph) share one layout, so only their images and words change.
 */

const A = (f: string) => `/brand2/${f}`;

function Frame({ children, morph = false }: { children: React.ReactNode; morph?: boolean }) {
  return (
    <div data-bpage className="bp-page" {...(morph ? { "data-bmorph": "" } : {})}>
      <div data-bfit className="bp-fit">
        <div className="bg-white relative w-[var(--bw,1440px)] h-[900px]">{children}</div>
      </div>
    </div>
  );
}

const MONO = "absolute fb-mono text-[#8b8780] text-[10.5px] leading-[15.8px] tracking-[0.12em] whitespace-nowrap";
const TITLE = "absolute fb-inter text-[#191919] text-[43.2px] leading-[43.2px] tracking-[-1.5px] whitespace-nowrap";
const SUB = "absolute fb-ko text-[#8b8780] text-[13px] leading-[19.5px] tracking-[-0.02em] whitespace-nowrap";

/* 01 — Cover */
function Cover() {
  return (
    <Frame>
      <div className="absolute h-[601px] left-0 top-[20px] w-full">
        <p className={`${MONO} left-[40px] top-[40px]`}>VESPER — BRAND BOOK</p>
        <p className={`${MONO} -translate-x-1/2 left-1/2 top-[40px] w-[444.7px] text-center`}>01. Brand Identity</p>
        <p className="absolute -translate-x-1/2 left-1/2 text-center fb-light leading-[1.5] text-[#191919] text-[33.605px] top-[511px] tracking-[0.01em] whitespace-nowrap">Beyond the way we see.</p>
        <p className="absolute -translate-x-1/2 left-1/2 text-center fb-ko leading-[1.5] text-[#191919] text-[28.108px] top-[475px] tracking-[-0.02em] whitespace-nowrap">우리가 세계를 바라보는 방식, 그 너머.</p>
        <div className="absolute -translate-x-1/2 left-1/2 top-[278px] w-[830px] h-[138px]">
          <img alt="VESPER" className="absolute block inset-0 max-w-none size-full" src={A("cover-logo.svg")} />
        </div>
      </div>
    </Frame>
  );
}

/* 02 — The Evening Star */
function EveningStar() {
  // Evening skies (Wikimedia Commons, free licences; credits on the page).
  const sq: [number, number, number, string][] = [
    [63, 287, 226, "p2-venus.jpg"],
    [214, 203, 138, "p2-paranal.jpg"],
    [1099, 538, 138, "p2-valley.jpg"],
    [902, 110, 138, "p2-dusk.jpg"],
    [507, 607, 107, "p2-belt.jpg"],
    [622, 566, 55, "p2-gradient.jpg"],
    [1133, 287, 226, "p2-city.jpg"],
  ];
  return (
    <Frame>
      <div className="absolute h-[754px] left-0 top-[20px] w-full">
        <p className={`${MONO} -translate-x-1/2 left-[721.05px] top-[40px] w-[444.7px] text-center`}>02. Brand Naming</p>
        {sq.map(([x, y, s, f]) => (
          <img key={f} alt="" className="absolute object-cover" style={{ left: `${(x / 1440) * 100}%`, top: y, width: s, height: s }} src={A(f)} />
        ))}
        <p className="absolute -translate-x-1/2 left-1/2 fb-inter leading-[57.114px] text-[#191919] text-[69.25px] top-[354px] tracking-[-0.0286em] whitespace-nowrap">The Evening Star</p>
        <div className="-translate-x-1/2 absolute fb-ko left-1/2 text-[#4a4744] text-[14.7px] text-center top-[457px] tracking-[-0.02em] w-[756px] leading-[1.75]">
          <p>낮과 밤이 교차하는 황혼의 시간. 익숙한 세계가 서서히 낯선 모습으로 전환되는 순간을 의미한다.</p>
          <p>VESPER는 이러한 경계의 순간에서 영감을 받아 기존의 관습과 정형화된 아름다움을 벗어나 새로운 미적 가능성을 탐구한다.</p>
        </div>
        <p className={`${MONO} left-[40px] top-[816px] !text-[9px] opacity-80`}>
          Photographs — Wikimedia Commons: J. Simonet (CC BY-SA 4.0) · C. Liefke/ESO (CC BY 4.0) · Patrick_K59 (CC BY 2.0) · T. Tscharntke (public domain) · K. Duryee (CC BY 4.0) · Kuhnmi (CC BY-SA 4.0)
        </p>
      </div>
    </Frame>
  );
}

/* 03 — Between Worlds + Core Values */
function BetweenWorlds() {
  const values = [
    ["i", "Perception", "인식과 시선", "익숙한 대상을 낯선 시선으로 바라보는 태도.", 40],
    ["ii", "Duality", "상반된 감각의 공존", "상반된 형태와 감각의 공존에서 발견하는 아름다움.", 498.7],
    ["iii", "Transcendence", "경계의 초월", "기존의 미적 기준과 시대적 경계를 넘어서는 조형적 실험.", 957.3],
  ] as const;
  const v = "absolute fb-inter leading-[15.208px] text-[#191919] text-[15.208px] tracking-[-0.5281px] whitespace-nowrap";
  return (
    <Frame>
      <p className={`${TITLE} left-[40px] top-[60px]`}>Between Worlds</p>
      <p className={`${SUB} left-[40px] top-[111.2px]`}>세계와 세계의 경계</p>
      <p className="absolute fb-ko left-[calc(20%+182px)] text-[#4a4744] text-[14.7px] top-[64px] tracking-[-0.02em] w-[887px] leading-[22.9px]">
        아이웨어는 인간의 시선과 외부 세계 사이에 존재하는 오브제다. VESPER는 아이웨어를 단순한 패션 액세서리가 아닌, 세계를 바라보는 방식을 변화시키는 매개체로 해석한다. 현실과 비현실, 자연과
        인공, 현재와 미래. 서로 다른 영역의 경계를 탐구하고 그 사이에서 새로운 조형적 아름다움을 발견한다.
      </p>
      {/* the diagram: its colour spreads from the centre outwards */}
      <div data-anim="spread" className="absolute inset-0">
        <div className="-translate-x-1/2 absolute left-[calc(50%-76.38px)] size-[245.298px] top-[calc(20%+9.87px)]">
          <div className="absolute inset-[-5.57%]">
            <img alt="" className="block max-w-none size-full" src={A("p3-e7.svg")} />
          </div>
        </div>
        <div className="-translate-x-1/2 absolute left-[calc(50%-82.79px)] size-[276.417px] top-[174px]">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={A("p3-e9.svg")} />
        </div>
        <div className="-translate-x-1/2 absolute flex items-center justify-center left-[calc(50%+83.79px)] size-[276.417px] top-[174px]">
          <div className="-scale-y-100 flex-none rotate-180">
            <div className="relative size-[276.417px]">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={A("p3-e10.svg")} />
            </div>
          </div>
        </div>
        <div className="-translate-x-1/2 absolute left-[calc(50%+84.1px)] size-[219.669px] top-[calc(20%+22.68px)]">
          <div className="absolute inset-[-6.22%]">
            <img alt="" className="block max-w-none size-full" src={A("p3-e8.svg")} />
          </div>
        </div>
        <div className="-translate-x-1/2 absolute left-[calc(50%-63.57px)] size-[219.669px] top-[calc(20%+22.68px)]">
          <div className="absolute inset-[-6.22%]">
            <img alt="" className="block max-w-none size-full" src={A("p3-e11.svg")} />
          </div>
        </div>
        <div className="-translate-x-1/2 absolute left-[calc(50%+84.1px)] size-[219.669px] top-[calc(20%+22.68px)]">
          <div className="absolute inset-[-6.22%]">
            <img alt="" className="block max-w-none size-full" src={A("p3-e8.svg")} />
          </div>
        </div>
        {/* where the two worlds overlap, their colours mix into the brand's dusk brown */}
        <svg className="absolute -translate-x-1/2 left-1/2 top-[172px] w-[400px] h-[280px] overflow-visible" viewBox="-200 -140 400 280" aria-hidden="true">
          <defs>
            <clipPath id="bw-left">
              <circle cx="-79.5" cy="0" r="124" />
            </clipPath>
            <radialGradient id="bw-mix" cx="0" cy="0" r="125" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#7d665b" />
              <stop offset="0.6" stopColor="#9c8273" />
              <stop offset="1" stopColor="#b8a093" />
            </radialGradient>
            <filter id="bw-soft" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="4" />
            </filter>
          </defs>
          <g clipPath="url(#bw-left)">
            <circle cx="80.5" cy="0" r="124" fill="url(#bw-mix)" filter="url(#bw-soft)" />
          </g>
        </svg>
        <p className={`${v} -translate-x-1/2 left-1/2 text-white top-[calc(20%+124.89px)]`}>VESPER</p>
        {(["Reality", "Present", "Nature"] as const).map((w, k) => (
          <p key={w} className={`${v} -translate-x-1/2 left-[calc(50%-112px)] text-center`} style={{ top: `calc(20% + ${[98.95, 124.58, 150.21][k]}px)` }}>
            {w}
          </p>
        ))}
        {(["Unreality", "Future", "Artificiality"] as const).map((w, k) => (
          <p key={w} className={`${v} -translate-x-1/2 left-[calc(50%+114px)] text-center`} style={{ top: `calc(20% + ${[98.95, 124.58, 150.21][k]}px)` }}>
            {w}
          </p>
        ))}
      </div>
      <div className="absolute h-[293px] left-0 top-[calc(40%+168px)] w-full whitespace-nowrap">
        <p className={`${TITLE} left-[40px] top-[24px]`}>Core Values</p>
        <p className={`${SUB} left-[40px] top-[75.2px]`}>태도 · 원리 · 방향</p>
        {values.map(([n, en, ko, text, x]) => (
          <div key={n}>
            <p className="absolute fb-mono leading-[16.5px] text-[#8b8780] text-[11px] top-[102px] tracking-[0.12em]" style={{ left: x }}>
              {n}
            </p>
            <p className="absolute fb-inter leading-[33.3px] text-[#191919] text-[31.7px] top-[144.5px] tracking-[-1px]" style={{ left: x }}>
              {en}
            </p>
            <p className={`${SUB} top-[185.8px]`} style={{ left: x }}>
              {ko}
            </p>
            <p className="absolute fb-ko leading-[1.75] text-[#4a4744] text-[14.7px] top-[225px] tracking-[-0.02em]" style={{ left: x }}>
              {text}
            </p>
          </div>
        ))}
      </div>
    </Frame>
  );
}

/* 05 — Positioning */
function Positioning() {
  const xTicks = [71.11, 146.87, 222.63, 298.4, 374.16, 521.09, 596.86, 672.62, 748.38, 824.15];
  const yTicks = [34.57, 118.37, 209.05, 384.68, 468.48, 559.16];
  const dots: [number, number][] = [[203.12, 404.2], [653.1, 390.43], [529.13, 217.09], [241, 165.42]];
  const lab = "absolute fb-inter leading-[22.672px] text-[15.067px] tracking-[0.4305px] whitespace-nowrap";
  const ko = "absolute fb-ko leading-[18.137px] text-[12.053px] text-black tracking-[0.12em] whitespace-nowrap";
  return (
    <Frame>
      <p className={`${TITLE} left-[40px] top-[60px]`}>Positioning</p>
      <p className={`${SUB} left-[40px] top-[111.2px]`}>세계관 기반의 실험적 패션 아이웨어</p>
      <p className="absolute fb-ko h-[54px] leading-[1.75] left-[40px] text-[#4a4744] text-[14.7px] top-[167px] tracking-[-0.1206px] w-[459px]">
        기능과 외형을 넘어 아이웨어에 독자적인 서사와 감각을 부여하며, 세계관을 기반으로 새로운 미적 가능성을 탐구하는 실험적 아이웨어 브랜드를 지향한다.
      </p>
      <div className="absolute h-[617px] right-[45.75px] top-[175px] w-[895.255px]">
        <div className="absolute h-[524.028px] left-[447.63px] top-[34.57px] w-0">
          <div className="absolute inset-[0_-0.57px]">
            <img alt="" className="block max-w-none size-full" src={A("p5-v222.svg")} />
          </div>
        </div>
        <div className="absolute flex h-0 items-center justify-center left-[33.23px] top-[296.29px] w-[828.802px]">
          <div className="flex-none rotate-90">
            <div className="h-[828.802px] relative w-0">
              <div className="absolute inset-[0_-0.57px]">
                <img alt="" className="block max-w-none size-full" src={A("p5-v223.svg")} />
              </div>
            </div>
          </div>
        </div>
        {xTicks.map((x) => (
          <div key={x} className="absolute h-[9.757px] top-[291.7px] w-0" style={{ left: x }}>
            <div className="absolute inset-[0_-0.57px]">
              <img alt="" className="block max-w-none size-full" src={A("p5-v224.svg")} />
            </div>
          </div>
        ))}
        {yTicks.map((y) => (
          <div key={y} className="absolute flex h-0 items-center justify-center left-[443.03px] w-[9.757px]" style={{ top: y }}>
            <div className="flex-none rotate-90">
              <div className="h-[9.757px] relative w-0">
                <div className="absolute inset-[0_-0.57px]">
                  <img alt="" className="block max-w-none size-full" src={A("p5-v234.svg")} />
                </div>
              </div>
            </div>
          </div>
        ))}
        {dots.map(([x, y]) => (
          <div key={x} className="absolute size-[12.627px]" style={{ left: x, top: y }}>
            <div className="absolute inset-[-7.27%]">
              <img alt="" className="block max-w-none size-full" src={A("p5-e11.svg")} />
            </div>
          </div>
        ))}
        <p className={`${lab} text-black left-[223.78px] top-[398.46px]`}>Classic eyewear</p>
        <p className={`${lab} text-black left-[673.77px] top-[384.68px]`}>TECHCICAL eyewear</p>
        <p className={`${lab} text-[#8e8e8e] left-[748.38px] top-[261.86px]`}>Future - Facing</p>
        <p className={`${lab} text-[#8e8e8e] left-[32.08px] top-[261.86px]`}>Classic</p>
        <p className={`${lab} text-black left-[549.79px] top-[211.34px]`}>TREND FASHION</p>
        <p className={`${lab} text-black left-[261.66px] top-[159.7px]`}>Luxury fashion</p>
        <p className={`${ko} left-[223.78px] top-[419.13px]`}>클래식 아이웨어</p>
        <p className={`${ko} left-[673.77px] top-[405.35px]`}>테크니컬 아이웨어</p>
        <p className={`${ko} left-[549.79px] top-[232.01px]`}>트렌드 패션</p>
        <p className={`${ko} left-[261.66px] top-[180.35px]`}>럭셔리 패션</p>
        <p className={`${lab} text-[#8e8e8e] left-[364.98px] top-[575.24px]`}>Universal - Functional</p>
        <p className={`${lab} text-[#8e8e8e] left-[364.98px] top-[0.13px]`}>Experimental - Sculptural</p>
        {/* VESPER blinks in its place on the map, like the evening star coming out */}
        <div data-anim="wander" className="absolute inset-0">
          <div className="absolute left-[701.32px] size-[72.319px] top-[70.15px]">
            <div className="absolute inset-[-19.84%]">
              <img alt="" className="block max-w-none size-full" src={A("p5-e15.svg")} />
            </div>
          </div>
          <div className="absolute inset-[15.84%_12.69%_81.93%_77.44%]">
            <img alt="VESPER" className="absolute block inset-0 max-w-none size-full" src={A("p5-g451.svg")} />
          </div>
        </div>
      </div>
    </Frame>
  );
}

/* 06 — The world is not fixed */
function WorldNotFixed() {
  const lbl = "absolute fb-mono leading-[18.254px] text-[#8b8780] text-[12.131px] tracking-[0.12em] whitespace-nowrap";
  const w = "absolute fb-inter leading-[20.183px] text-[#191919] text-[20.183px] tracking-[0.12em] whitespace-nowrap";
  return (
    <Frame>
      {(["p6-e18.svg", "p6-e19.svg", "p6-e20.svg"] as const).map((f, i) => (
        <div key={f} className="absolute h-[80.874px] left-[calc(60%+152.46px)] w-[151.35px]" style={{ top: ["146px", "calc(20% + 149.7px)", "calc(40% + 163.79px)"][i] }}>
          <div className="absolute inset-[-34.29%_-18.32%]">
            <img alt="" className="block max-w-none size-full" src={A(f)} />
          </div>
        </div>
      ))}
      <p className="absolute fb-inter leading-[57.114px] left-[40px] text-[#191919] text-[69.25px] top-[calc(80%-24px)] tracking-[-1.9831px] whitespace-nowrap">The world is not fixed.</p>
      <p className="absolute fb-ko leading-[1.5] left-[40px] text-[#191919] text-[28.108px] top-[calc(80%+44px)] tracking-[-0.5795px] whitespace-nowrap">세계는 하나의 모습으로 고정되어 있지 않다.</p>
      <p className="absolute fb-ko leading-[1.75] left-[calc(40%+163px)] text-[#4a4744] text-[14.7px] top-[calc(80%-22px)] tracking-[-0.02em] w-[640px]">
        VESPER는 세계를 하나의 고정된 형태로 바라보지 않는다. 같은 대상도 빛과 환경, 시대적 맥락, 바라보는 시선에 따라 새로운 형태와 의미를 갖는다. VESPER는 이러한 인식의 변화에 주목하며, 하나의
        오브제가 서로 다른 세계 속에서 어떻게 재해석될 수 있는지를 제품과 캠페인을 통해 탐구한다.
      </p>
      <p className={`${lbl} left-[calc(20%-41px)] top-[calc(40%+74.84px)]`}>세계를 바라보는 인간</p>
      <p className={`${lbl} left-[calc(20%+247.84px)] top-[calc(60%+46.18px)]`}>시선을 잇는 아이웨어</p>
      <p className={`${lbl} left-[calc(20%+252.46px)] top-[calc(60%+27.71px)]`}>vesper eyewear</p>
      <p className={`${lbl} left-[calc(60%+161.7px)] top-[calc(60%+87px)]`}>다양하게 인식되는 세계</p>
      <div className="absolute h-[50.018px] left-[calc(20%-24.82px)] top-[calc(20%+168.18px)] w-[98.782px]">
        <img alt="" className="absolute block inset-0 max-w-none size-full" src={A("p6-g459.svg")} />
      </div>
      <p className={`${w} left-[calc(20%-24.82px)] top-[calc(40%+52.87px)]`}>Observer</p>
      <p className={`${w} left-[calc(60%+182.5px)] top-[calc(20%-3.96px)]`}>WORLD A</p>
      <p className={`${w} left-[calc(60%+182.5px)] top-[calc(40%+3.21px)]`}>WORLD B</p>
      <p className={`${w} left-[calc(60%+182.5px)] top-[calc(60%+21px)]`}>WORLD C</p>
      {/* the sight lines draw out from the observer to the three worlds */}
      <div data-anim="draw" className="absolute h-[383.312px] left-[calc(20%+118.44px)] top-[calc(20%+1.82px)] w-[619.263px]">
        <div className="absolute inset-[-0.77%_-0.26%_-0.77%_0]">
          <img alt="" className="block max-w-none size-full" src={A("p6-v240.svg")} />
        </div>
      </div>
      {/* VESPER itself, three views: the eyewear the sight passes through */}
      {["calc(20% + 46.87px)", "calc(20% + 146.22px)", "calc(40% + 65.6px)"].map((t, i) => (
        <img key={t} alt="" className="absolute object-cover left-[calc(20%+266.32px)] size-[94.738px]" style={{ top: t }} src={A(`p6-frame${i + 1}.jpg`)} />
      ))}
    </Frame>
  );
}

/* 07–09 — the three axes: one layout, the images and words change */
function Axis({ a, b, ko, img1, img2, gap, koTop }: { a: string; b: string; ko: string; img1: string; img2: string; gap: number; koTop: number }) {
  return (
    <Frame morph>
      <div className="absolute h-[447px] left-0 top-[calc(20%+46px)] w-full">
        <div className="absolute flex flex-col gap-[30px] items-center -translate-x-1/2 left-1/2 top-[40px] w-[674px]">
          <div className="relative w-[674px] h-[248px]">
            <div className="absolute h-[247px] left-0 top-0 w-[330px]">
              <img alt="" className="absolute inset-0 max-w-none object-cover size-full" src={A(img1)} />
            </div>
            <div className="absolute h-[247px] left-[344px] top-px w-[330px]">
              <img alt="" className="absolute inset-0 max-w-none object-cover size-full" src={A(img2)} />
            </div>
          </div>
          <div className="relative whitespace-nowrap" style={{ width: gap + 140, height: koTop + 28 }}>
            <p className="absolute fb-inter leading-[43.2px] left-0 top-0 text-[#191919] text-[28.8px] tracking-[-0.9px]">{a}</p>
            <p className="absolute fb-inter leading-[43.2px] top-0 text-[#191919] text-[28.8px] tracking-[-0.9px]" style={{ left: gap }}>
              {b}
            </p>
            <p className="absolute -translate-x-1/2 left-1/2 text-center fb-ko leading-[1.75] text-[#4a4744] text-[14.7px] tracking-[-0.02em]" style={{ top: koTop }}>
              {ko}
            </p>
          </div>
        </div>
        <div className="-translate-x-1/2 absolute h-0 left-[calc(50%+0.25px)] top-[413.5px] w-[498.5px]">
          <div className="absolute inset-[-2.89px_0]">
            <img alt="" className="block max-w-none size-full" src={A("p7-line.svg")} />
          </div>
        </div>
      </div>
    </Frame>
  );
}

/* 10 — Symbols */
function Symbols() {
  const items = [
    ["The Evening Star", 127, "전환 · 시작 · 경계의 순간", 131],
    ["The Aperture", 502, "시선 · 인식 · 세계를 바라보는 통로", 465],
    ["The Infinite Loop", 831, "연속성 · 순환 · 끊어지지 않는 연결", 809],
    ["The Horizon", 1177, "서로 다른 영역의 접점 · 변화", 1153],
  ] as const;
  return (
    <Frame>
      <div className="absolute h-[510px] left-0 top-[100px] w-full">
        <p className={`${TITLE} left-[40px] top-[-40px]`}>Symbols</p>
        <p className={`${SUB} left-[40px] top-[11.2px]`}>세계관의 상징 체계</p>
        {items.map(([en, x, ko, kx]) => (
          <div key={en}>
            <p className="absolute fb-inter leading-[19.9px] text-[#191919] text-[19px] top-[422px] tracking-[-0.6px] whitespace-nowrap" style={{ left: `${(x / 1440) * 100}%` }}>
              {en}
            </p>
            <p className={`${SUB} top-[449.9px]`} style={{ left: `${(kx / 1440) * 100}%` }}>
              {ko}
            </p>
          </div>
        ))}
        <div className="absolute left-[8.75%] size-[147px] top-[210px]">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={A("p10-star.svg")} />
        </div>
        <div className="absolute h-[88.199px] left-[32.71%] top-[239px] w-[174.187px]">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={A("p10-eye.svg")} />
        </div>
        <div className="absolute h-[73.36px] left-[56.67%] top-[246px] w-[173px]">
          <div className="absolute inset-[-4.77%_-2.02%]">
            <img alt="" className="block max-w-none size-full" src={A("p10-loop.svg")} />
          </div>
        </div>
        <div className="absolute left-[80.07%] size-[152px] top-[207px]" style={{ backgroundImage: "linear-gradient(180deg, rgb(227, 203, 177) 12.019%, rgb(223, 214, 237) 31.731%, rgb(223, 214, 237) 69.712%, rgb(102, 86, 79) 100%)" }} />
      </div>
    </Frame>
  );
}

/* 11 — Collection 001 */
function Collection() {
  const left = ["해체", "자연적", "황혼", "Amber, Rust", "태양광", "거칠고 불규칙함", "유기적", "본능과 자유"];
  const right = ["극대화", "인공적", "심야", "Violet, Electric Blue", "인공광", "매끄럽고 반사적임", "정교하고 통제됨", "이성과 통제"];
  const col = "absolute flex flex-col fb-ko gap-[14px] h-[266px] items-center leading-[21px] text-[#707070] text-[14px] text-center top-[calc(40%+21px)]";
  const t13 = "absolute fb-inter leading-[22.635px] text-[12.915px] tracking-[-0.6797px] whitespace-nowrap";
  return (
    <Frame>
      <p className={`${TITLE} left-[40px] top-[60px]`}>Collection 001</p>
      <p className={`${SUB} left-[40px] top-[111.2px]`}>One form, two worlds.</p>
      <p className="absolute fb-mono leading-[17.852px] -translate-x-1/2 left-1/2 text-center text-[#8b8780] text-[11.864px] top-[calc(20%+48px)] tracking-[0.12em] whitespace-nowrap">WORLD 01 — THE DECONSTRUCTED FUTURE</p>
      <p className="absolute fb-inter leading-[37.625px] -translate-x-1/2 left-1/2 text-center text-[#191919] text-[35.817px] top-[calc(20%+75.11px)] tracking-[-1.1299px] whitespace-nowrap">When civilization fades.</p>
      <p className="absolute fb-mono leading-[17.852px] -translate-x-1/2 left-1/2 text-center text-[#8b8780] text-[11.864px] top-[121px] tracking-[0.12em] whitespace-nowrap">WORLD 02 — THE HYPERDEVELOPED FUTURE</p>
      <p className="absolute fb-inter leading-[37.625px] -translate-x-1/2 left-1/2 text-center text-[#191919] text-[35.817px] top-[148.11px] tracking-[-1.1299px] whitespace-nowrap">When civilization exceeds itself.</p>
      <div className="-translate-x-1/2 absolute h-[399px] left-1/2 top-[calc(20%+155px)] w-[978.807px]">
        <p className="-translate-x-1/2 absolute fb-ko leading-[1.75] left-[calc(50%+0.34px)] text-[#4a4744] text-[14.7px] tracking-[-0.02em] text-center top-[325px] w-[640px]">
          미래는 하나의 정해진 모습으로 존재하지 않는다. 첫 번째 컬렉션은 상반된 두 미래 속에서 하나의 아이웨어가 어떤 의미를 갖는지 탐구한다. 환경과 인물, 빛과 색은 변하지만 조형은 유지된다.
        </p>
        <p className={`${t13} left-[182.85px] text-[#191919] top-[239.27px]`}>해체된 미래</p>
        <p className={`${t13} left-[154.98px] text-[#858585] top-[59.14px]`}>POST-APOCALYPSE</p>
        <div className="absolute left-[167.89px] size-[89.044px] top-[116.24px]">
          <div className="absolute inset-[-24.5%]">
            <img alt="" className="block max-w-none size-full" src={A("p11-e25.svg")} />
          </div>
        </div>
        <p className="absolute fb-inter leading-[36.458px] left-[calc(50%-28.55px)] text-[#191919] text-[12.915px] top-[250.82px] tracking-[-1.0948px] whitespace-nowrap">하나의 형태</p>
        <p className="absolute fb-inter leading-[36.458px] left-[calc(50%-36.34px)] text-[#858585] text-[20.802px] top-[27.19px] tracking-[-1.0948px] whitespace-nowrap">VESPER</p>
        <div className="-translate-x-1/2 absolute left-[calc(50%+0.34px)] size-[114.874px] top-[96.52px]">
          <div className="absolute inset-[-30.59%]">
            <img alt="" className="block max-w-none size-full" src={A("p11-e23.svg")} />
          </div>
        </div>
        <p className={`${t13} left-[743.62px] text-[#858585] top-[59.14px]`}>CYBERPUNK</p>
        <p className={`${t13} left-[750.42px] text-[#191919] top-[239.27px]`}>확장된 미래</p>
        <div className="absolute left-[735.46px] size-[89.044px] top-[116.24px]">
          <div className="absolute inset-[-24.5%]">
            <img alt="" className="block max-w-none size-full" src={A("p11-e24.svg")} />
          </div>
        </div>
        <div className="absolute left-[479.89px] size-[19.032px] top-[144.78px]">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={A("p11-e26.svg")} />
        </div>
        <div className="absolute left-[452.7px] size-[73.411px] top-[117.59px]">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={A("p11-e27.svg")} />
        </div>
      </div>
      <div className={`${col} left-[7.64%] w-[94px]`}>
        {left.map((t) => (
          <p key={t} className="w-full whitespace-nowrap">
            {t}
          </p>
        ))}
      </div>
      <div className={`${col} left-[calc(80%+54px)] w-[126px]`}>
        {right.map((t) => (
          <p key={t} className="w-full whitespace-nowrap">
            {t}
          </p>
        ))}
      </div>
    </Frame>
  );
}

/* 12 — Typography (Figma frame "Brand / 15") */
function Typography() {
  return (
    <Frame>
      <div className="absolute h-[98.8px] left-[calc(20%+127px)] top-[172px] w-[640px]">
        <img alt="VESPER" className="absolute inset-0 max-w-none object-cover size-full" src={A("p15-logo.png")} />
      </div>
      <p className={`${TITLE} left-[40px] top-[60px]`}>Typography</p>
      <p className={`${SUB} left-[40px] top-[111.2px]`}>세 가지 계층</p>
      <p className={`${MONO} left-[calc(20%+127px)] top-[60px]`}>01 — DISPLAY · SERIF</p>
      <p className={`${MONO} left-[calc(20%+127px)] top-[calc(40%+21px)]`}>02 — HEADLINE · SANS-SERIF</p>
      <p className="absolute fb-inter leading-[47.7px] left-[calc(20%+127px)] text-[#191919] text-[51.8px] top-[calc(40%+80px)] tracking-[-2.6px] whitespace-nowrap">The evening star.</p>
      <p className="absolute fb-inter leading-[47.7px] left-[calc(20%+127px)] text-[#858585] text-[51.8px] top-[calc(40%+133px)] tracking-[-2.6px] whitespace-nowrap">One form, two worlds.</p>
      <p className={`${MONO} left-[calc(20%+127px)] top-[calc(60%+127px)]`}>03 — RECORD · MONOSPACE</p>
      <div className="absolute fb-mono left-[calc(20%+127px)] text-[#191919] text-[14px] top-[calc(60%+158.8px)] tracking-[0.12em] w-[788.7px] leading-[29.4px]">
        <p>VESPER / ARCHIVE — N° 001 DUSK</p>
        <p>00:26:14:02 — FRAME 032</p>
      </div>
      <button data-goto-scene="8" className="absolute right-[40px] bottom-[40px] fb-mono text-[10.5px] tracking-[0.12em] text-[#191919] u-link">
        NEXT — PROCESS →
      </button>
    </Frame>
  );
}

export default function BrandPage() {
  return (
    <>
      <Cover />
      <EveningStar />
      <BetweenWorlds />
      <Positioning />
      <WorldNotFixed />
      <Axis a="Reality" b="Unreality" gap={442} koTop={52} img1="p7-a.jpg" img2="p7-b.jpg" ko="현실적인 제품을 비현실적인 공간과 서사 속에 배치해 새로운 감각을 유도한다." />
      <Axis a="Present" b="Future" gap={464} koTop={61.2} img1="p8-a.jpg" img2="p8-b.jpg" ko="현재의 기술과 소재로 아직 존재하지 않는 시대의 미적 언어를 탐구한다." />
      <Axis a="Nature" b="Artificiality" gap={432} koTop={61.2} img1="p9-a.jpg" img2="p9-b.jpg" ko="유기적인 곡선과 정교한 구조, 서로 다른 기원의 형태와 소재를 하나의 조형으로 잇는다." />
      <Symbols />
      <Collection />
      <Typography />
    </>
  );
}
