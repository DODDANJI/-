/* eslint-disable @next/next/no-img-element */
import { src } from "@/lib/media";

/*
 * Brand book, second half: from "The form remains." to the manifesto. Written in code to
 * continue the mood of the Figma half above it: centred compositions, wide white space,
 * small mono labels, Inter headings, Korean in grey, and the dusk gradient as soft,
 * blurred light. Sizes use --u (1px of the 1440 artboard) so the two halves scale alike.
 */

const DNA = [
  { n: "01", en: "Fluidity", ko: "유동적인 조형", img: "v51", pos: "52% 64%", text: "얼굴의 곡선을 따라 흐르는 하나의 메탈 라인." },
  { n: "02", en: "Infinity", ko: "무한한 연속성", img: "v48", pos: "36% 42%", text: "∞를 닮은 힌지, 끊어지지 않는 연결." },
  { n: "03", en: "Transition", ko: "감각의 전환", img: "v50", pos: "42% 36%", text: "라벤더에서 앰버로, 한 렌즈 위의 황혼." },
  { n: "04", en: "Contrast", ko: "소재의 대비", img: "v48", pos: "78% 46%", text: "차가운 금속과 따뜻한 토터스셸의 균형." },
  { n: "05", en: "Presence & Absence", ko: "존재와 부재", img: "v47", pos: "50% 52%", text: "무거운 상단, 비워 둔 하단의 실루엣." },
];

const MATERIALS = [
  { en: "Champagne Silver", ko: "인공적 · 정교함 · 미래적", img: "/brand/cmf-swatch.jpg" },
  { en: "Dark Tortoiseshell", ko: "유기적 · 깊이감 · 고전적", img: "", cls: "ft-tortoise" },
  { en: "Dusk Gradient", ko: "전환 · 양면성 · 황혼", img: "/brand/cmf-swatch2.jpg" },
];

const PALETTES = [
  { name: "Primary", ko: "브랜드의 중립", c: [["Obsidian", "#0C0C0D"], ["Graphite", "#77777D"], ["Silver", "#C3C1BF"], ["Ivory", "#F5F3F0"]] },
  { name: "World 01", ko: "포스트 아포칼립스", c: [["Earth", "#362820"], ["Rust", "#995333"], ["Amber", "#D39761"], ["Dust", "#E3CBB1"]] },
  { name: "World 02", ko: "사이버펑크", c: [["Midnight", "#090E24"], ["Electric", "#254DF1"], ["Violet", "#7953B5"], ["Magenta", "#CB589F"]] },
];

const MANIFESTO = [
  "우리가 바라보는 세계는 하나의 모습으로 고정되어 있지 않습니다.",
  "같은 대상도 빛과 시간, 시선에 따라 다른 모습을 드러냅니다.",
  "아이웨어는 인간과 세계 사이에 존재합니다.",
  "VESPER는 그 경계에서, 세계를 바라보는 방식 그 너머를 탐구합니다.",
];

function Label({ children }: { children: React.ReactNode }) {
  return (
    <div data-breveal className="ft-label">
      {children}
    </div>
  );
}

export function TailPages({ from }: { from: number }) {
  let k = from;
  const page = (children: React.ReactNode) => (
    <div key={k} data-bpage={k++} className="bp-page">
      <div data-bfit className="bp-fit ft">
        {children}
      </div>
    </div>
  );
  return (
    <>
      {page(
        <>
      <section className="ft-sec ft-center">
        <Label>06. Chapter 03 — The Frame</Label>
        <div className="ft-c3">
          <div className="ft-c3-text">
            <h3 data-breveal className="ft-display">The form remains.</h3>
            <p data-breveal lang="ko" className="ft-ko ft-mt-s">
              모든 환경을 걷어내면, 하나의 조형만 남는다.
            </p>
            <p data-breveal className="ft-en ft-c3-gap">When the desert and the city fall away, what remains is the frame that crossed them both.</p>
            <p data-breveal lang="ko" className="ft-ko ft-mt-s">
              Chapter 01과 02가 제품의 맥락을 탐구했다면, Chapter 03은 제품의 본질을 드러낸다. 황무지와 미래 도시, 인물과 의상이 사라진 자리에 하나의 아이웨어만 남는다.
            </p>
          </div>
          <div data-breveal className="ft-c3-img">
            <img src={src("v47")} alt="VESPER, front" draggable={false} />
          </div>
        </div>
      </section>
        </>,
      )}
      {page(
        <>
      <section className="ft-sec">
        <Label>07. Design DNA</Label>
        <div className="ft-head">
          <div data-breveal>
            <h3 className="ft-title">Design DNA</h3>
            <p lang="ko" className="ft-sub">인간과 세계 사이의 조형적 오브제</p>
          </div>
          <p data-breveal lang="ko" className="ft-ko ft-head-text">
            VESPER의 제품은 얼굴에 착용되는 구조이자 그 자체로 조각적인 오브제다. 경계와 공존이라는 철학을 형태와 구조, 소재와 색채로 옮긴다.
          </p>
        </div>
        <ol className="ft-dna">
          {DNA.map((d, i) => (
            <li key={d.n} data-breveal className="ft-dna-item" style={{ marginTop: `calc(var(--u) * ${i % 2 ? 90 : 0})` }}>
              <div className="ft-dna-disc">
                <img src={src(d.img, "md")} alt="" style={{ objectPosition: d.pos }} draggable={false} />
              </div>
              <div className="ft-n">{d.n}</div>
              <div className="ft-item-title">{d.en}</div>
              <div lang="ko" className="ft-sub">
                {d.ko}
              </div>
              <p lang="ko" className="ft-ko ft-ko-s ft-mt-s">
                {d.text}
              </p>
            </li>
          ))}
        </ol>
      </section>
        </>,
      )}
      {page(
        <>
      <section className="ft-sec ft-center">
        <Label>08. Material</Label>
        <h3 data-breveal className="ft-title">Material</h3>
        <p data-breveal lang="ko" className="ft-sub">현대적인 메탈과 고전적인 토터스셸, 차가운 색과 따뜻한 색의 공존</p>
        <div data-breveal className="ft-mat">
          {MATERIALS.map((m) => (
            <figure key={m.en} className="ft-mat-item">
              <div className={`ft-mat-disc ${"cls" in m ? m.cls : ""}`} style={m.img ? { backgroundImage: `url(${m.img})` } : undefined} />
              <figcaption>
                <div className="ft-item-title">{m.en}</div>
                <div lang="ko" className="ft-sub">
                  {m.ko}
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
        </>,
      )}
      {page(
        <>
      <section className="ft-sec ft-center">
        <Label>09. Colour</Label>
        <h3 data-breveal className="ft-title">Dusk to Night</h3>
        <p data-breveal lang="ko" className="ft-sub">시그니처 컬러는 하나의 색이 아니라, 색과 색 사이의 전환이다.</p>
        <div data-breveal className="ft-signature" aria-hidden="true">
          <span />
        </div>
        <div data-breveal className="ft-signature-scale">
          <span>Dusk</span>
          <span>Transition</span>
          <span>Night</span>
        </div>
      </section>
        </>,
      )}
      {page(
        <>
      <section className="ft-sec ft-center">
        <Label>09. Colour — Palette</Label>
        <h3 data-breveal className="ft-title">Palette</h3>
        <p data-breveal lang="ko" className="ft-sub">브랜드는 중립을 지키고, 두 세계가 색을 가진다.</p>
        <div className="ft-palettes">
          {PALETTES.map((p) => (
            <div key={p.name} data-breveal className="ft-palette">
              <div className="ft-palette-name">
                <span>{p.name}</span>
                <span lang="ko">{p.ko}</span>
              </div>
              <div className="ft-dots">
                {p.c.map(([n, hex]) => (
                  <div key={n} className="ft-dot-item">
                    <span className="ft-dot" style={{ background: hex }} />
                    <span className="ft-dot-name">{n}</span>
                    <span className="ft-dot-hex">{hex}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
        </>,
      )}
      {page(
        <>
      <section className="ft-sec ft-center">
        <Label>10. Typography</Label>
        <div data-breveal className="brand-logo ft-logo" role="img" aria-label="VESPER" />
        <p data-breveal className="ft-cap">Display — a serif of fluid curves and high contrast</p>
        <div data-breveal className="ft-type">
          <div>
            <div className="ft-cap">Headline — sans-serif</div>
            <div className="ft-type-head">The evening star.</div>
            <div className="ft-type-head ft-grey">One form, two worlds.</div>
          </div>
          <div>
            <div className="ft-cap">Record — monospace</div>
            <div className="ft-type-mono">
              VESPER / ARCHIVE
              <br />
              N° 001 — DUSK
              <br />
              00:26:14:02 — FRAME 032
            </div>
          </div>
        </div>
      </section>
        </>,
      )}
      {page(
        <>
      <section className="ft-sec ft-center ft-manifesto">
        <span className="ft-orb ft-orb-manifesto" aria-hidden="true" />
        <Label>11. Manifesto</Label>
        <div className="ft-lines">
          {MANIFESTO.map((t) => (
            <p key={t} data-breveal lang="ko">
              {t}
            </p>
          ))}
        </div>
        <div data-breveal className="brand-logo ft-logo-sm" role="img" aria-label="VESPER" />
        <p data-breveal className="ft-en ft-mt-s">Beyond the way we see.</p>
      </section>
      <div className="ft-end">
        <span>End of brand book</span>
        <button data-goto-scene="9" className="u-link">
          Next — Process →
        </button>
      </div>
        </>,
      )}
    </>
  );
}
