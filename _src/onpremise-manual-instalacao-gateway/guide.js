// The manual panel beside the animation: for the step on screen, its part,
// what the step is for, the actions in order (the one the animation is
// performing is highlighted, the ones before it are ticked)
// and the tip / caution boxes. Also the two cards over the scene: what is
// needed and the clock of the restart. All are pure functions of the director
// state, so scrubbing back and forth keeps them in step with the animation.

const partOf = i => PARTS_M.filter(p => i >= p.from).pop();

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const COMMANDS = new Set(Object.values(CMD));   // a command gets its own line
const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`(.+?)`/g, (_, c) => `<code${COMMANDS.has(c) ? ' class="cmd"' : ''} title="Clique para copiar">${c}</code>`);

const END_BOX = `
  <div class="box end"><b>Instalação concluída</b>
    <ul>
      <li>Gateway configurado pelo arquivo do portal e conectado em <b>${SITE_NET}</b>.</li>
      <li>Notebook de volta na rede da planta.</li>
      <li>Confira no portal se o gateway começou a enviar dados.</li>
    </ul>
  </div>`;

const guideOf = i => STEPS[i].guide || {};

// where the arrows are taking the playback: step, and the action it parks on
function destLabel(dest) {
  const g = guideOf(dest.step);
  if (dest.end) return 'fim da etapa: todos os itens concluídos';
  if (dest.act >= 0 && g.steps && g.steps[dest.act]) return `item ${dest.act + 1}: ${md(g.steps[dest.act])}`;
  return 'início da etapa';
}

function navBanner(i, nv) {
  const d = nv.dest, fwd = nv.dir > 0;
  const other = d.step !== i ? `<div class="g-nav-step">Etapa ${d.step + 1}: ${esc(STEPS[d.step].title)}</div>` : '';
  return `<div class="g-nav ${fwd ? 'fwd' : 'rev'}">
    <b>${fwd ? '▶▶ Avançando até' : '◀◀ Voltando até'}</b>${other}
    <div class="g-nav-it">${destLabel(d)}</div>
    <div class="g-nav-track"><i id="g-nav-bar"></i></div>
  </div>`;
}

// nv: null, or { dir, dest } while the arrows drive the playback. The items
// the playback still has to go through get the trail; the one it stops on
// is marked "para aqui"
function guideHTML(i, act, atEnd, nv) {
  const s = STEPS[i];
  const g = guideOf(i);
  const part = partOf(i);
  const inPart = STEPS.filter((_, k) => partOf(k) === part).length;
  const posInPart = i - part.from + 1;
  let h = nv ? navBanner(i, nv) : '';
  h += `<div class="g-part" style="--c:${part.color}"><span>Parte ${part.n} de ${PARTS_M.length}</span>${esc(part.name)}</div>`;
  h += `<div class="g-head" style="--c:${part.color}"><i>${i + 1}</i><div><small>Etapa ${posInPart} de ${inPart} desta parte</small><h1>${esc(s.title)}</h1></div></div>`;
  if (g.what) h += `<p class="g-what">${md(g.what)}</p>`;
  if (g.steps) {
    const N = g.steps.length;
    const a = atEnd ? N : act;
    // trail: [lo, hi] of item indexes still to be played (forwards) or
    // undone (backwards); stop: the item the playback parks on (N = the end
    // of this step, -1 = before its first item or in another step)
    let lo = 1, hi = 0, stop = null, endStop = false;
    if (nv) {
      const d = nv.dest;
      if (nv.dir > 0) {
        const D = d.step > i || d.end ? N : d.act;
        lo = Math.max(a, 0); hi = D - 1;
        if (d.step === i) { if (d.end) endStop = true; else stop = d.act; }
      } else {
        const D = d.step < i ? -1 : d.act;
        lo = D + 1; hi = Math.min(a, N - 1);
        if (d.step === i && D >= 0) stop = D;
      }
    }
    h += '<h2>Passo a passo</h2><ol class="g-steps' + (nv ? (nv.dir > 0 ? ' moving fwd' : ' moving rev') : '') + '">';
    if (nv && nv.dir < 0 && nv.dest.step < i) h += `<li class="out trail"><span>←</span><p>Volta para a etapa ${nv.dest.step + 1}</p></li>`;
    g.steps.forEach((t, k) => {
      const cls = [atEnd || k < act ? 'done' : k === act ? 'now' : ''];
      if (k >= lo && k <= hi) cls.push('trail');
      if (k === stop) cls.push('dest');
      h += `<li class="${cls.join(' ')}" data-k="${k}" title="Ir para este passo"><span>${k + 1}</span><p>${md(t)}</p></li>`;
    });
    if (endStop) h += '<li class="out dest"><span>✓</span><p>Fim da etapa: todos os itens concluídos</p></li>';
    if (nv && nv.dir > 0 && nv.dest.step > i) h += `<li class="out trail"><span>→</span><p>Continua na etapa ${nv.dest.step + 1}</p></li>`;
    h += '</ol>';
  }
  if (g.items) h += `<h2>${esc(g.itemsTitle || 'O que você precisa')}</h2><ul class="g-items">${g.items.map(t => `<li>${md(t)}</li>`).join('')}</ul>`;
  if (g.end && atEnd) h += END_BOX;
  if (g.warn) h += `<div class="box warn"><b>Atenção</b><p>${md(g.warn)}</p></div>`;
  if (g.tip) h += `<div class="box tip"><b>Dica</b><p>${md(g.tip)}</p></div>`;
  return h;
}

let guideKey = '';
// a reader scrolling the panel is not pulled back to the action in progress
// for a few seconds
let readUntil = 0;
for (const ev of ['wheel', 'touchmove', 'keydown'])
  document.getElementById('g-body').addEventListener(ev, () => { readUntil = performance.now() + 6000; }, { passive: true });
// video: the step must fit the panel, there is no scrolling in a video. The
// text shrinks (zoom on each block) to the largest size that fits, never below 55%
function fitGuide(body) {
  const fits = z => { body.style.setProperty('--fit', z.toFixed(3)); return body.scrollHeight <= body.clientHeight + 1; };
  if (fits(1)) return;
  // the largest size that fits, to within 1%
  let lo = 0.55, hi = 1;
  for (let k = 0; k < 7; k++) { const m = (lo + hi) / 2; if (fits(m)) lo = m; else hi = m; }
  fits(lo);
}
function paintGuide(i, act, atEnd, nv) {
  const key = `${i}|${act}|${atEnd}|${nv ? `${nv.dir}:${nv.dest.step}:${nv.dest.act}:${nv.dest.end}` : ''}`;
  if (key === guideKey) return;
  const stepChanged = !guideKey.startsWith(`${i}|`);
  guideKey = key;
  const body = document.getElementById('g-body');
  body.innerHTML = guideHTML(i, act, atEnd, nv);
  if (VIDEO) { fitGuide(body); return; }
  if (stepChanged) {
    body.scrollTop = 0; readUntil = 0;
    // a jump brings its own wipe; only a step reached by playing fades in
    if (!document.getElementById('wipe') && !matchMedia('(prefers-reduced-motion: reduce)').matches)
      body.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'ease-out' });
  }
  if (performance.now() < readUntil) return;
  // keep the action being performed in view, together with the stop when
  // both fit; the destination banner sticks to the top and hides that strip
  const now = body.querySelector('.g-steps li.now');
  const dest = body.querySelector('.g-steps li.dest');
  const els = [now, dest].filter(Boolean);
  if (!els.length) return;
  const b = body.getBoundingClientRect();
  const ban = body.querySelector('.g-nav');
  const top0 = b.top + (ban ? ban.offsetHeight + 8 : 0) + 8, bot0 = b.bottom - 12;
  let top = Math.min(...els.map(e => e.getBoundingClientRect().top));
  let bot = Math.max(...els.map(e => e.getBoundingClientRect().bottom));
  if (bot - top > bot0 - top0 && now) { const r = now.getBoundingClientRect(); top = r.top; bot = r.bottom; }
  let dy = 0;
  if (bot > bot0) dy = bot - bot0;
  if (top - dy < top0) dy = top - top0;
  if (Math.abs(dy) > 2) body.scrollTo({ top: body.scrollTop + dy, behavior: stepChanged ? 'auto' : 'smooth' });
}

// how far the arrows' playback has come, 0..1 (updated every frame)
function paintNavProgress(k) {
  const bar = document.getElementById('g-nav-bar');
  if (bar) bar.style.width = `${Math.round(Math.max(0, Math.min(1, k)) * 1000) / 10}%`;
}

// --- cards over the scene ----------------------------------------------------------------

// what is needed, one line at a time (first step)
let reqsKey = '';
function paintReqs(st) {
  const el = document.getElementById('reqs');
  const key = st ? `${st.n}|${st.o.toFixed(2)}` : '';
  if (key === reqsKey) return;
  reqsKey = key;
  if (!st) { el.classList.remove('on'); return; }
  const list = document.getElementById('reqs-list');
  if (!list.children.length) list.innerHTML = REQS.map(r => `<li><i>${esc(r.i)}</i><div><b>${esc(r.t)}</b><span>${md(r.d)}</span></div></li>`).join('');
  el.classList.add('on');
  el.style.opacity = st.o;
  [...list.children].forEach((li, k) => { li.classList.toggle('lit', k <= st.n); li.classList.toggle('now', k === st.n); });
}

// the clock of the restart: k 0..1 runs six minutes; the green slice of the
// dial is the "5 to 6 minutes" when the gateway is back
const WAIT_MIN = 6;
let waitKey = '';
function paintWait(st) {
  const el = document.getElementById('wait');
  const key = st ? `${st.k.toFixed(4)}|${st.o.toFixed(2)}` : '';
  if (key === waitKey) return;
  waitKey = key;
  if (!st) { el.classList.remove('on'); el.style.opacity = 0; return; }
  el.classList.add('on');
  el.style.opacity = st.o;
  const min = st.k * WAIT_MIN, s = Math.round(min * 60);
  // the dial shows one hour: six minutes are 36 degrees of the minute hand,
  // the second hand sweeps six turns
  document.getElementById('w-min').setAttribute('transform', `rotate(${min * 6} 100 100)`);
  document.getElementById('w-sec').setAttribute('transform', `rotate(${(min % 1) * 360} 100 100)`);
  const a = min * 6 * Math.PI / 180;
  document.getElementById('w-arc').setAttribute('d', min > 0 ? `M100 100 L100 22 A78 78 0 0 1 ${100 + 78 * Math.sin(a)} ${100 - 78 * Math.cos(a)} Z` : '');
  document.getElementById('w-time').textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  document.getElementById('w-bar').style.width = `${st.k * 100}%`;
  el.querySelectorAll('li').forEach(li => li.classList.toggle('lit', min >= +li.dataset.min - 0.001));
  el.classList.toggle('ready', min >= 5);
}
document.getElementById('w-ticks').innerHTML = Array.from({ length: 60 }, (_, i) => `<line${i % 5 ? '' : ' class="q"'} x1="100" y1="${i % 5 ? 14 : 12}" x2="100" y2="${i % 5 ? 18 : 22}" transform="rotate(${i * 6} 100 100)"/>`).join('');
