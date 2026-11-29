// SmartGlass: 헤더 타임코드(분 : 초 : 프레임)와 사진이 화면에 들어올 때 떠오르는 효과

const FPS = 25; // 타임코드 프레임 수

// 1) 타임코드: 페이지를 연 뒤 흐른 시간을 "분 : 초 : 프레임"으로 보여줘요
const clocks = [...document.querySelectorAll('.tc')].map(tc => tc.querySelectorAll('.n'));
const start = performance.now();
const pad = n => String(n).padStart(2, '0');
function tick(now) {
  const f = Math.floor((now - start) / 1000 * FPS);
  const parts = [pad(Math.floor(f / FPS / 60) % 60), pad(Math.floor(f / FPS) % 60), pad(f % FPS)];
  for (const n of clocks) parts.forEach((p, i) => { if (n[i].textContent !== p) n[i].textContent = p; });
  requestAnimationFrame(tick);
}
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) requestAnimationFrame(tick);

// 2) 사진 떠오르기: class="reveal"이 붙은 사진만 적용돼요. 빼고 싶으면 그 사진에서 reveal을 지우세요
const io = new IntersectionObserver(entries => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}, { rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// 3) 상단바: 지금 보고 있는 섹션의 메뉴에 밑줄, 상단바 색은 바로 아래 섹션에 맞춰요
const bar = document.querySelector('.topbar');
const links = [...document.querySelectorAll('.topbar .nav')];
const secObs = new IntersectionObserver(entries => {
  for (const e of entries) if (e.isIntersecting) {
    links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
  }
}, { rootMargin: '-45% 0px -54% 0px' });
document.querySelectorAll('section[id]').forEach(s => secObs.observe(s));
const bands = [...document.querySelectorAll('section[id]')];
function themeBar() {
  const y = bar.offsetHeight / 2;
  const s = bands.find(b => { const r = b.getBoundingClientRect(); return r.top <= y && r.bottom > y; });
  if (s) bar.dataset.theme = s.id;
}
addEventListener('scroll', themeBar, { passive: true });
addEventListener('resize', themeBar);
themeBar();

// 4) 그리드 보기: 챕터에 들어가면 아래에 작은 그리드 버튼이 뜨고,
//    누르면 그 챕터 사진들이 제자리에서 날아와 그리드로 모여요 (GSAP Flip)
const GRID = {
  duration: 1,      // 한 장이 옮겨 가는 시간(초)
  stagger: 0.35,    // 첫 장과 마지막 장이 출발하는 시간 차(초). 클수록 더 쭈루룩
  from: 'start',    // 출발 순서: 'start' 앞에서부터, 'end' 뒤에서부터, 'center', 'random'
  flash: true,      // 크기 버튼으로 바꿀 때 살짝 흐려지고 밝아지는 효과
};
if (window.gsap && window.Flip) gsap.registerPlugin(Flip);
const dock = document.querySelector('.gdock');
const toggle = dock.querySelector('.gd-toggle');
const sizeBtns = [...dock.querySelectorAll('.gsize button')];
const view = document.querySelector('.gridview');
const grid = view.querySelector('.ggrid');
const chapters = [...document.querySelectorAll('.chapter1, .chapter2')];
const canFlip = () => window.Flip && !matchMedia('(prefers-reduced-motion: reduce)').matches;
const flipOpts = extra => ({ duration: GRID.duration, ease: 'expo.inOut', stagger: { amount: GRID.stagger, from: GRID.from }, ...extra });
let isOpen = false, busy = false, chapter = null, originals = [];

function chapterInView() {
  const y = innerHeight / 2;
  return chapters.find(c => { const r = c.getBoundingClientRect(); return r.top <= y && r.bottom > y; });
}
function updateDock() {
  if (isOpen) return;
  const c = chapterInView();
  dock.classList.toggle('show', !!c);
  if (c) dock.dataset.theme = c.id;
}
addEventListener('scroll', updateDock, { passive: true });
addEventListener('resize', updateDock);
updateDock();

function setOpen(on) {
  isOpen = on;
  dock.classList.toggle('open', on);
  toggle.setAttribute('aria-pressed', on);
  toggle.setAttribute('aria-label', on ? '원래 화면으로' : '그리드로 보기');
}

function openGrid() {
  chapter = chapterInView();
  if (!chapter || busy) return;
  originals = [...chapter.querySelectorAll('img')];
  grid.innerHTML = originals.map((img, i) => {
    const r = img.getBoundingClientRect();
    img.dataset.flipId = 'g' + i;
    return `<figure class="gitem"><img src="${img.getAttribute('src')}" alt="${img.alt}" data-i="${i}" data-flip-id="g${i}" style="aspect-ratio:${(r.width / r.height).toFixed(4)}"><figcaption>${String(i + 1).padStart(2, '0')}</figcaption></figure>`;
  }).join('');
  const state = canFlip() ? Flip.getState(originals) : null;
  originals.forEach(img => { img.classList.add('in'); img.style.visibility = 'hidden'; });
  view.dataset.theme = dock.dataset.theme = bar.dataset.theme = chapter.id;
  view.hidden = false; view.scrollTop = 0;
  document.documentElement.classList.add('grid-open');
  setOpen(true);
  requestAnimationFrame(() => view.classList.add('on'));
  if (!state) return;
  busy = true;
  Flip.from(state, flipOpts({ targets: grid.querySelectorAll('img'), absolute: true, onComplete: () => { busy = false; } }));
}

function closeGrid() {
  if (busy) return;
  const state = canFlip() ? Flip.getState(grid.querySelectorAll('img')) : null;
  view.classList.remove('on');
  grid.style.visibility = 'hidden';
  originals.forEach(img => { img.style.visibility = ''; });
  const done = () => {
    view.hidden = true; grid.innerHTML = ''; grid.style.visibility = '';
    document.documentElement.classList.remove('grid-open', 'flipping');
    busy = false; setOpen(false); themeBar(); updateDock();
  };
  if (!state) return done();
  busy = true;
  document.documentElement.classList.add('flipping');
  Flip.from(state, flipOpts({ targets: originals, onComplete: done }));
}

toggle.addEventListener('click', () => (isOpen ? closeGrid() : openGrid()));
addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen) closeGrid(); });

// 그리드 크기 버튼: 칸 수가 바뀌며 사진들이 차례로 새 자리로 미끄러져요
sizeBtns.forEach(btn => btn.addEventListener('click', () => {
  const size = btn.dataset.size;
  if (busy || size === grid.dataset.size) return;
  sizeBtns.forEach(b => { b.classList.toggle('active', b === btn); b.setAttribute('aria-pressed', b === btn); });
  if (!canFlip()) { grid.dataset.size = size; return; }
  busy = true;
  const items = grid.querySelectorAll('.gitem');
  const state = Flip.getState(items);
  grid.dataset.size = size;
  const tl = Flip.from(state, flipOpts({ absolute: true, onComplete: () => { busy = false; } }));
  if (GRID.flash) tl.fromTo(items, { filter: 'blur(0px) brightness(100%)' }, {
    duration: GRID.duration, clearProps: 'filter', stagger: { amount: GRID.stagger, from: GRID.from },
    keyframes: [
      { filter: 'blur(6px) brightness(150%)', duration: GRID.duration * 0.45, ease: 'power2.in' },
      { filter: 'blur(0px) brightness(100%)', duration: GRID.duration * 0.55, ease: 'power2.out' },
    ],
  }, 0);
}));

// 5) 사진 크게 보기: 사진을 누르면 확대되고 오른쪽에 정보가 떠요. ← → 키로 넘기고 Esc로 닫아요
const lb = document.querySelector('.lightbox');
const lbImg = lb.querySelector('.lb-img');
const photos = [...document.querySelectorAll('section img[data-title]')];
let lbIndex = -1, lbSource = null, lbBusy = false, lbPrevId;
const sourceFor = n => (isOpen && originals.includes(photos[n])) ? grid.querySelector(`img[data-i="${originals.indexOf(photos[n])}"]`) : photos[n];
const chapterName = img => img.closest('.chapter1') ? 'Chapter 1 · Desert' : img.closest('.chapter2') ? 'Chapter 2 · Neon' : '';

function swatches(img) {
  try {
    const c = document.createElement('canvas'); c.width = c.height = 24;
    const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, 24, 24);
    const d = x.getImageData(0, 0, 24, 24).data, buckets = {};
    for (let i = 0; i < d.length; i += 4) {
      const k = [d[i], d[i + 1], d[i + 2]].map(v => Math.min(255, Math.round(v / 48) * 48)).join(',');
      buckets[k] = (buckets[k] || 0) + 1;
    }
    return Object.entries(buckets).sort((a, b) => b[1] - a[1]).slice(0, 4)
      .map(([k]) => '#' + k.split(',').map(v => (+v).toString(16).padStart(2, '0')).join('').toUpperCase());
  } catch (e) { return []; } // 파일을 직접 열면(file://) 브라우저가 색 읽기를 막아요
}

function fill(i) {
  const img = photos[i], file = img.getAttribute('src').split('/').pop();
  const box = img.getBoundingClientRect();
  lbIndex = i;
  lbImg.src = img.src; lbImg.alt = img.alt;
  lb.querySelector('.lb-no').textContent = `${String(i + 1).padStart(2, '0')} / ${String(photos.length).padStart(2, '0')}`;
  lb.querySelector('.lb-title').textContent = img.dataset.title;
  lb.querySelector('.lb-desc').textContent = img.dataset.desc || '';
  const sw = swatches(img);
  const rows = [
    ['챕터', chapterName(img)],
    ['파일', file],
    ['원본 크기', img.naturalWidth ? `${img.naturalWidth} × ${img.naturalHeight} px` : '불러오는 중'],
    ['화면 비율', box.height ? `${(box.width / box.height).toFixed(2)} : 1` : '—'],
    ['피그마 레이어', img.dataset.layer || '—'],
  ];
  if (sw.length) rows.push(['대표 색', sw.map(c => `<span class="sw" style="background:${c}" title="${c}"></span>`).join('') + `<span class="hex">${sw[0]}</span>`]);
  lb.querySelector('.lb-props').innerHTML = rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('');
  lb.dataset.theme = img.closest('.chapter2') ? 'dark' : 'light';
}

function openLightbox(i, source) {
  if (lbBusy) return;
  photos[i].loading = 'eager';
  fill(i);
  lbSource = source;
  lbPrevId = source.dataset.flipId; source.dataset.flipId = 'lb'; lbImg.dataset.flipId = 'lb';
  const state = canFlip() ? Flip.getState(source) : null;
  lb.hidden = false;
  document.documentElement.classList.add('lb-open');
  requestAnimationFrame(() => lb.classList.add('on'));
  source.style.visibility = 'hidden';
  if (!state) return;
  lbBusy = true;
  Flip.from(state, { targets: lbImg, duration: 0.8, ease: 'expo.inOut', absolute: true, onComplete: () => { lbBusy = false; } });
}

function closeLightbox() {
  if (lbBusy || lb.hidden) return;
  const src = lbSource;
  const r = src.getBoundingClientRect();
  const onScreen = r.bottom > 0 && r.top < innerHeight;
  const done = () => {
    if (lbPrevId) src.dataset.flipId = lbPrevId; else delete src.dataset.flipId; lb.hidden = true; lb.classList.remove('on'); src.style.visibility = ''; lbImg.removeAttribute('style'); document.documentElement.classList.remove('lb-open', 'flipping'); lbBusy = false; };
  lb.classList.remove('on');
  if (!canFlip() || !onScreen) { src.style.visibility = ''; return setTimeout(done, 350); }
  lbBusy = true;
  document.documentElement.classList.add('flipping');
  const state = Flip.getState(lbImg);
  src.style.visibility = ''; lbImg.style.visibility = 'hidden';
  Flip.from(state, { targets: src, duration: 0.7, ease: 'expo.inOut', onComplete: done });
}

function step(d) {
  if (lbBusy) return;
  const n = (lbIndex + d + photos.length) % photos.length;
  lbSource.style.visibility = '';
  if (lbPrevId) lbSource.dataset.flipId = lbPrevId; else delete lbSource.dataset.flipId;
  lbSource = sourceFor(n); lbPrevId = lbSource.dataset.flipId; lbSource.dataset.flipId = 'lb';
  lbImg.style.opacity = 0;
  setTimeout(() => { fill(n); lbImg.style.opacity = ''; }, 180);
}

photos.forEach((img, i) => img.addEventListener('click', () => openLightbox(i, img)));
grid.addEventListener('click', e => {
  const t = e.target.closest('img[data-i]');
  if (t) openLightbox(photos.indexOf(originals[+t.dataset.i]), t);
});
lb.querySelector('.lb-close').addEventListener('click', closeLightbox);
lb.querySelector('.lb-prev').addEventListener('click', () => step(-1));
lb.querySelector('.lb-next').addEventListener('click', () => step(1));
lb.querySelector('.lb-stage').addEventListener('click', e => { if (e.target !== lbImg) closeLightbox(); });
addEventListener('keydown', e => {
  if (lb.hidden) return;
  if (e.key === 'Escape') { e.stopImmediatePropagation(); closeLightbox(); }
  if (e.key === 'ArrowLeft') step(-1);
  if (e.key === 'ArrowRight') step(1);
}, true);

// ---------------------------------------------------------------
// 6. 마우스 커서: 유리 렌즈가 마우스를 살짝 늦게 따라와요
//    사진이나 버튼 위에서는 커지고, 누르는 동안은 작아져요
// ---------------------------------------------------------------
(() => {
  const cur = document.querySelector('.cursor');
  if (!cur || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  document.documentElement.classList.add('has-cursor');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FOLLOW = still ? 1 : 0.22;            // 1이면 바로 따라오고, 작을수록 늦게 따라와요
  let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y, raf = 0;
  const tick = () => {
    cx += (x - cx) * FOLLOW; cy += (y - cy) * FOLLOW;
    cur.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    raf = Math.abs(x - cx) + Math.abs(y - cy) > 0.1 ? requestAnimationFrame(tick) : 0;
  };
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    x = e.clientX; y = e.clientY;
    if (!cur.classList.contains('on')) { cx = x; cy = y; cur.classList.add('on'); }
    cur.classList.toggle('hover', !!e.target.closest('a, button, img[data-title], .gitem img, .lb-stage'));
    if (!raf) raf = requestAnimationFrame(tick);
  }, { passive: true });
  document.addEventListener('mouseleave', () => cur.classList.remove('on'));
  addEventListener('pointerdown', () => cur.classList.add('down'));
  addEventListener('pointerup', () => cur.classList.remove('down'));
})();

// ---------------------------------------------------------------
// 7. 인트로 ↔ 다음 섹션(어바웃): 스크롤을 한 번 하면 다음 화면으로 딱 넘어가요
//    인트로 중간에 걸쳐 멈추지 않아요. INTRO_SNAP.duration으로 넘어가는 시간을 바꿔요
// ---------------------------------------------------------------
const INTRO_SNAP = { duration: 1.1, ease: 'expo.inOut' };
(() => {
  const ch1 = document.querySelector('#intro + section');   // 인트로 바로 다음 섹션(지금은 어바웃)
  if (!ch1) return;
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const top = () => ch1.offsetTop;
  const blocked = () => root.classList.contains('grid-open') || root.classList.contains('lb-open');
  let moving = false, lockUntil = 0;
  const go = to => {
    moving = true;
    const done = () => { root.style.scrollBehavior = ''; moving = false; lockUntil = performance.now() + 450; };
    root.style.scrollBehavior = 'auto';
    if (still || !window.gsap) { scrollTo(0, to); return done(); }
    const o = { y: scrollY };
    gsap.to(o, { y: to, duration: INTRO_SNAP.duration, ease: INTRO_SNAP.ease, onUpdate: () => scrollTo(0, o.y), onComplete: done });
  };
  // 방향: 1 = 아래로, -1 = 위로. 넘어가야 하면 true
  const decide = dir => {
    const y = scrollY, c = top();
    if (dir > 0 && y < c - 2) { go(c); return true; }
    if (dir < 0 && y > 0 && y <= c + 2) { go(0); return true; }
    return false;
  };
  addEventListener('wheel', e => {
    if (blocked() || e.ctrlKey) return;
    const now = performance.now();
    if (moving) return e.preventDefault();
    if (now < lockUntil) { lockUntil = now + 150; return e.preventDefault(); }   // 트랙패드 관성 흡수
    const dir = Math.sign(e.deltaY);
    if (!dir) return;
    // 챕터1 안에서 위로 올리다가 경계를 넘으려 하면 먼저 경계에 멈춰요
    if (dir < 0 && scrollY > top() + 2 && scrollY + e.deltaY < top()) { e.preventDefault(); root.style.scrollBehavior = 'auto'; scrollTo(0, top()); root.style.scrollBehavior = ''; lockUntil = now + 300; return; }
    if (decide(dir)) e.preventDefault();
  }, { passive: false });
  addEventListener('keydown', e => {
    if (blocked() || moving || e.target.closest('input, textarea')) return;
    const dir = ['ArrowDown', 'PageDown', ' '].includes(e.key) ? (e.shiftKey && e.key === ' ' ? -1 : 1) : ['ArrowUp', 'PageUp'].includes(e.key) ? -1 : 0;
    if (dir && decide(dir)) e.preventDefault();
  });
  let ty = null;
  addEventListener('touchstart', e => { ty = e.touches[0].clientY; }, { passive: true });
  addEventListener('touchmove', e => {
    if (ty === null || blocked()) return;
    const d = ty - e.touches[0].clientY, y = scrollY, c = top();
    if (moving || (y < c - 2) || (d < 0 && y <= c + 2 && y > 0)) e.preventDefault();
  }, { passive: false });
  addEventListener('touchend', e => {
    if (ty === null || blocked() || moving) { ty = null; return; }
    const d = ty - e.changedTouches[0].clientY; ty = null;
    if (Math.abs(d) > 30) decide(Math.sign(d));
  }, { passive: true });
})();

// ---------------------------------------------------------------
// 8. Cosmos 무드
//    · 챕터2에 가까워지면 챕터1 바탕이 검정으로 바뀌어요
//    · data-count 숫자가 00 부터 세어 올라가요
//    · data-speed 가 붙은 사진과 카드가 스크롤할 때 각자 다른 속도로 움직여요
//    · 빠르게 스크롤하면 class="stretch" 사진이 옆으로 늘어나며 흐려져요
//    · 룩 인덱스 사진(data-peek)에 마우스를 올리면 커서 옆에 크게 떠요
// ---------------------------------------------------------------
const MOOD = {
  countTime: 1400,  // 숫자가 다 세어지는 시간(밀리초)
  stretchMax: 60,   // 이 스크롤 속도(px/프레임)에서 늘어남이 최대
  peekEase: 0.18,   // 큰 사진이 커서를 따라오는 부드러움 (작을수록 느리게)
};
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;

  const ch2 = document.getElementById('chapter2');
  if (ch2) new IntersectionObserver(([e]) => root.classList.toggle('dark', e.isIntersecting),
    { rootMargin: '0px 0px -35% 0px' }).observe(ch2);

  const countUp = el => {
    const to = parseInt(el.dataset.count, 10), w = el.dataset.count.length;
    if (reduce) return;
    const t0 = performance.now();
    const step = now => {
      const p = Math.min(1, (now - t0) / MOOD.countTime);
      el.textContent = String(Math.round(to * (1 - Math.pow(1 - p, 3)))).padStart(w, '0');
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const cio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) countUp(e.target); }), { threshold: 0.6 });
  document.querySelectorAll('[data-count]').forEach(c => cio.observe(c));

  const peek = document.querySelector('.peek');
  if (peek && matchMedia('(hover: hover)').matches) {
    const pImg = peek.querySelector('img'), pT = peek.querySelector('.peek-t');
    let mx = 0, my = 0, px = 0, py = 0, on = false, raf = 0;
    const follow = () => {
      const k = reduce ? 1 : MOOD.peekEase;
      px += (mx - px) * k; py += (my - py) * k;
      const w = peek.offsetWidth, h = peek.offsetHeight;
      const x = px + 32 + w > innerWidth ? px - 32 - w : px + 32;
      const y = Math.min(Math.max(8, py - h / 2), innerHeight - h - 8);
      peek.style.transform = `translate3d(${x}px,${y}px,0)`;
      if (on || Math.abs(mx - px) > .5) raf = requestAnimationFrame(follow);
    };
    document.querySelectorAll('img[data-peek]').forEach(img => {
      img.addEventListener('pointerenter', e => {
        pImg.src = img.currentSrc || img.src;
        pT.textContent = img.dataset.title || '';
        if (!on) { px = mx = e.clientX; py = my = e.clientY; }
        on = true; peek.classList.add('on');
        cancelAnimationFrame(raf); raf = requestAnimationFrame(follow);
      });
      img.addEventListener('pointerleave', () => { on = false; peek.classList.remove('on'); });
      img.addEventListener('click', () => { on = false; peek.classList.remove('on'); });
    });
    addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });
  }

  if (reduce) return;
  const floaters = [...document.querySelectorAll('[data-speed]')];
  let lastY = scrollY, v = 0, ticking = false;
  const frame = () => {
    const vh = innerHeight;
    if (!root.classList.contains('grid-open')) floaters.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) return;
      const c = r.top + r.height / 2 - (parseFloat(el.style.translate?.split(' ')[1]) || 0) - vh / 2;
      el.style.translate = `0 ${(-c * el.dataset.speed).toFixed(1)}px`;
    });
    const y = scrollY, speed = Math.abs(y - lastY);
    lastY = y;
    v += (Math.min(1, speed / MOOD.stretchMax) - v) * 0.2;
    root.style.setProperty('--v', v < 0.005 ? 0 : v.toFixed(3));
    if (v > 0.005) requestAnimationFrame(frame); else ticking = false;
  };
  const kick = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', kick);
  kick();
})();
