// Playback and controls. The screen takes the whole page; above it, the bar
// (parts, ‹ ›, Simulação / Pausa, language) and the caption of the step. The
// explanations are boxes on the screen (Director.note).
//
// Simulação: plays on its own. Pausa: stops at every explanation box.
// Space pauses; ← → go to the previous / next box; 1..9 open a part.
//
// The language is chosen on the "how to use" card (or ?lang=). Each language
// has its own timeline (the texts typed on screen differ); switching it
// rebuilds the timeline in place and goes to the same step, the same box and
// the same moment of it.

// --- language ------------------------------------------------------------------------------------

function langStored() {
  const q = Q.get('lang');
  if (LANGS[q]) return q;
  try { const s = localStorage.getItem('portal-manual-lang'); if (LANGS[s]) return s; } catch {}
  return 'pt';
}

function applyLang(lang) {
  document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
  for (const el of document.querySelectorAll('[data-pt]')) el.textContent = el.dataset[lang];
  for (const b of document.querySelectorAll('.lang-pick button')) {
    b.classList.toggle('on', b.dataset.lang === lang);
    b.setAttribute('aria-checked', String(b.dataset.lang === lang));
  }
}

LANG = await (() => {
  let picked = langStored();
  applyLang(picked);
  const skip = Q.has('step') || Q.has('end') || Q.has('at') || VIDEO || Q.has('lang');
  if (skip) return Promise.resolve(picked);
  const help = document.getElementById('help');
  help.classList.add('on');
  document.getElementById('loading').style.display = 'none';
  return new Promise(resolve => {
    const pick = l => { picked = l; applyLang(l); };
    for (const b of document.querySelectorAll('.lang-pick button')) b.onclick = e => { e.stopPropagation(); pick(b.dataset.lang); };
    const done = () => {
      removeEventListener('keydown', onKey, true);
      help.classList.remove('on');
      try { localStorage.setItem('portal-manual-lang', picked); } catch {}
      document.getElementById('loading').style.display = '';
      resolve(picked);
    };
    const onKey = e => {
      e.preventDefault(); e.stopPropagation();
      if (['ArrowLeft', 'ArrowRight', 'Tab'].includes(e.key)) pick(picked === 'pt' ? 'en' : 'pt');
      else if (['Enter', ' ', 'Escape'].includes(e.key)) done();
    };
    addEventListener('keydown', onKey, true);
    document.getElementById('help-go').onclick = done;
  });
})();

function setTexts() {
  applyLang(LANG);
  document.title = MANUAL.title[LANG];
  document.getElementById('g-name').textContent = MANUAL.panel[LANG];
  document.getElementById('g-lang').textContent = LANGS[LANG === 'pt' ? 'en' : 'pt'];
  document.getElementById('g-lang').title = L('Ver o manual em inglês', 'See the manual in Portuguese');
  SCREEN.setLang();
  partsKey = capKey = '';
}
document.getElementById('tab-icon').src = IMG.favicon;

// --- build -------------------------------------------------------------------------------------------

if (VIDEO) document.body.classList.add('video');
await SCREEN.boot();
SCREEN.fit();
let partsKey = '', capKey = '';
setTexts();
let D = new Director(STEPS, INIT_STATE());

// --- the parts and the caption --------------------------------------------------------------

const partOf = i => PARTS.filter(p => i >= p.from).pop();

function paintParts(i) {
  const part = partOf(i);
  if (partsKey === `${part.n}`) return;
  partsKey = `${part.n}`;
  const bar = document.getElementById('parts'), x = bar.scrollLeft;
  bar.innerHTML = PARTS.map(p =>
    `<button data-part="${p.n}" class="${p.n === part.n ? 'on' : ''}" style="--lc:${p.color}">${esc(p.name())}</button>`).join('');
  // the bar follows the playback: the current part in the middle of it
  bar.scrollLeft = x;
  const on = bar.querySelector('.on');
  if (on) bar.scrollTo({ left: on.offsetLeft - bar.offsetLeft - (bar.clientWidth - on.offsetWidth) / 2, behavior: VIDEO ? 'auto' : 'smooth' });
  fadeParts();
}
// the edges of the bar fade where there are more parts to scroll to
function fadeParts() {
  const bar = document.getElementById('parts');
  bar.classList.toggle('fade-l', bar.scrollLeft > 2);
  bar.classList.toggle('fade-r', bar.scrollLeft < bar.scrollWidth - bar.clientWidth - 2);
}

function paintCaption(i) {
  if (capKey === `${i}`) return;
  capKey = `${i}`;
  const part = partOf(i);
  const cp = document.getElementById('cap-part');
  cp.textContent = part.name();
  cp.style.setProperty('--c', part.color);
  document.getElementById('cap-title').textContent = STEPS[i].title();
  document.getElementById('cap-of').textContent = `${L('etapa', 'step')} ${i + 1} ${L('de', 'of')} ${STEPS.length}`;
}

// --- playback ---------------------------------------------------------------------------------------

let playMode = 'sim';
try { if (!VIDEO && localStorage.getItem('portal-manual-mode') === 'step') playMode = 'step'; } catch {}
let paused = false, last = 0;

function setMode(m) {
  playMode = m;
  try { localStorage.setItem('portal-manual-mode', m); } catch {}
  document.getElementById('m-sim').classList.toggle('on', m === 'sim');
  document.getElementById('m-step').classList.toggle('on', m === 'step');
}
setMode(playMode);
document.getElementById('m-sim').onclick = () => { setMode('sim'); paused = false; };
document.getElementById('m-step').onclick = () => setMode('step');

const go = t => D.seek(t);
const goStep = i => { go(D.stepAt[i]); paused = false; };
const next = () => { go(D.nextNav(D.vt)); paused = playMode === 'step'; };
const prev = () => { go(D.prevNav(D.vt)); paused = playMode === 'step'; };

function paint() {
  const i = D.stepIndexAt(D.vt);
  SCREEN.paint(D.s, D.vt);
  paintParts(i);
  paintCaption(i);
  document.getElementById('pause').classList.toggle('on', paused);
}

function frame(now) {
  const dt = last ? Math.min(100, now - last) : 0;
  last = now;
  if (!paused && D.vt < D.total) {
    let to = D.vt + dt;
    // Pausa: stop at the next explanation box
    if (playMode === 'step') {
      const stop = D.nextNav(D.vt);
      if (to >= stop && D.vt < stop) { to = stop; paused = true; }
    }
    D.seek(to);
  }
  paint();
  if (!VIDEO) requestAnimationFrame(frame);
}

// --- switching the language: the same place, in the other language ------------------------------

function switchLang() {
  const info = D.navInfo(D.vt);
  const step = info.step;
  const base = info.act >= 0 ? D.actAt(step, info.act) : D.stepAt[step];
  const offset = D.vt - base;
  LANG = LANG === 'pt' ? 'en' : 'pt';
  try { localStorage.setItem('portal-manual-lang', LANG); } catch {}
  const u = new URL(location.href);
  if (u.searchParams.has('lang')) { u.searchParams.set('lang', LANG); history.replaceState(null, '', u); }
  setTexts();
  D = new Director(STEPS, INIT_STATE());
  const nb = info.act >= 0 ? D.actAt(step, info.act) : D.stepAt[step];
  // never past the next box (or the end of the step) of the new timeline
  const limit = Math.min(D.nextNav(nb), D.stepEnd(step));
  D.seek(Math.min(nb + offset, limit));
  last = 0;
}
document.getElementById('g-lang').onclick = switchLang;

// --- keyboard and buttons ------------------------------------------------------------------------

addEventListener('keydown', e => {
  if (document.getElementById('help').classList.contains('on')) return;
  if (e.key === ' ') { e.preventDefault(); paused = !paused; if (!paused && D.vt >= D.total) go(0); }
  else if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
  else if (/^[1-9]$/.test(e.key) && PARTS[+e.key - 1]) goStep(PARTS[+e.key - 1].from);
  else if (e.key === '?') document.getElementById('help').classList.add('on');
});
document.getElementById('nav-next').onclick = next;
document.getElementById('nav-prev').onclick = prev;
// the bar of the parts scrolls sideways: the wheel, the touchpad, dragging it
{
  const bar = document.getElementById('parts');
  bar.addEventListener('scroll', fadeParts);
  addEventListener('resize', fadeParts);
  bar.addEventListener('wheel', e => {
    if (bar.scrollWidth <= bar.clientWidth) return;
    e.preventDefault();
    bar.scrollLeft += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
  }, { passive: false });
  let drag = null;
  bar.addEventListener('pointerdown', e => { delete bar.dataset.dragged; if (e.button === 0) drag = { x: e.clientX, left: bar.scrollLeft, moved: false }; });
  addEventListener('pointermove', e => {
    if (!drag) return;
    if (Math.abs(e.clientX - drag.x) > 4) drag.moved = true;
    if (drag.moved) bar.scrollLeft = drag.left - (e.clientX - drag.x);
  });
  addEventListener('pointerup', () => { if (drag?.moved) bar.dataset.dragged = '1'; drag = null; });
}
document.getElementById('parts').addEventListener('click', e => {
  const bar = document.getElementById('parts');
  if (bar.dataset.dragged) { delete bar.dataset.dragged; return; }
  const b = e.target.closest('[data-part]');
  if (b) goStep(PARTS[+b.dataset.part - 1].from);
});
document.getElementById('help-open').onclick = () => {
  const help = document.getElementById('help');
  help.classList.add('on');
  for (const b of document.querySelectorAll('.lang-pick button')) b.onclick = e => { e.stopPropagation(); if (b.dataset.lang !== LANG) switchLang(); };
  document.getElementById('help-go').onclick = () => help.classList.remove('on');
};

// --- start ----------------------------------------------------------------------------------------------

const startStep = Math.max(0, Math.min(STEPS.length - 1, (parseInt(Q.get('step'), 10) || 1) - 1));
if (Q.has('end')) { D.seek(D.stepEnd(startStep)); paused = true; }
else if (Q.has('at')) { D.seek(D.stepAt[startStep] + (+Q.get('at') || 0)); paused = true; }
else D.seek(D.stepAt[startStep]);
document.getElementById('loading').style.opacity = 0;
setTimeout(() => document.getElementById('loading').remove(), 500);

if (VIDEO) {
  // ../render_video.py calls frame(ms) for every frame of the video
  paused = false; last = 0;
  window.__video = {
    total: D.total - D.stepAt[startStep], frame: ms => { frame(ms); return D.vt >= D.total - 0.5; },
    // tests: every stop of ← →, and a jump to a time of the timeline
    stops: () => D.navStops.map(t => ({ t, step: D.stepIndexAt(t), title: STEPS[D.stepIndexAt(t)].title(), note: (D.seek(t), D.s.note?.title || '') })),
    at: t => { paused = true; D.seek(t); paint(); return D.s.note?.title || ''; },
    // tests: how much of the item of the box (and of the numbered marks) is seen
    check: () => {
      const one = sel => {
        if (!sel || sel.startsWith('@')) return null;
        const el = SCREEN.doc.querySelector(sel);
        if (!el) return { sel, missing: true };
        const v = SCREEN.visibleRect(el), a = v.full.width * v.full.height;
        return { sel, seen: a ? +(v.width * v.height / a).toFixed(2) : 0, w: Math.round(v.full.width), h: Math.round(v.full.height) };
      };
      return { note: one(D.s.note?.sel), marks: (D.s.marks || []).map(m => ({ n: m.n, ...one(m.sel) })) };
    },
  };
} else requestAnimationFrame(frame);
