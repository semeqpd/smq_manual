// Bootstrap + controls:
//   scroll       over the scene: moves line by line / screen by screen (stops
//                built by the director); over the manual panel: scrolls the panel
//   switch       Simulação: plays on by itself, also after the arrows reach
//                their stop; Pausa: stops at every action of the manual and
//                waits for an arrow or the space bar
//   space        pause / resume (in Pausa: on to the next action)
//   ←/→, clicks  (keys, clicks on the scene) next / previous action of the manual: forward plays the
//                next action and stops; back plays the animation in reverse
//                to the previous one. Pressing again while it moves queues
//                one more action and speeds the playback up
//   while scrolling, a camera move plays whole and the wheel waits for it
//   click on what was typed on the screen, or on a command of the manual: copies it
//   click on an item of the manual: jump to that item
//   PgUp/PgDn, pills   previous/next step, jump to a step (left-to-right wipe; a number click lands paused); the numbers sit in
//                tabs, one per part, that follow the step
//   Ajuda        reopens the "Como usar" card shown on open (os.js shows it
//                first and waits for the notebook's system); picking the
//                other system there reloads with the other timeline
//   ?step=N&end=1  open at the end of step N (screenshots)
//   ?step=N&at=MS  open paused MS into step N

await Promise.all([
  ...['20px JBM', '700 19px "Barlow Semi Condensed"', '400 14px Roboto', '500 14px Roboto', '700 14px Roboto', '400 24px "Material Icons"', '400 14px "IBM Plex Sans"'].map(f => document.fonts.load(f)),
  ...Object.values(IMGS).map(i => i.decode().catch(() => {})),
]);

const ssh = new Term({ width: NB_W, height: NB_H });
const world = new World(document.getElementById('scene'));
world.attachScreen(world.nbScreen, ssh);

function resetWorld() {
  for (const k of Object.values(world.nbKeys)) k.position.y = k.userData.y0;
  ssh.reset(); ssh.power = false;
}
const saveWorld = () => Object.values(world.nbKeys).map(k => k.position.y);
const loadWorld = s => Object.values(world.nbKeys).forEach((k, i) => { k.position.y = s[i]; });

const D = new Director(world, ssh, { reset: resetWorld, save: saveWorld, load: loadWorld });

// live indicators: pure functions of the virtual time, so pause freezes them
// (except the flow along the SSH beam, which runs on real time)
const LINK_COLOR = { lan: new THREE.Color(C.amber), wifi: new THREE.Color(C.teal) };
world.anim.push(now => {
  const s = D.state, w = world, vt = D.vt, L = w.leds;
  const set = (m, v) => { m.opacity = Math.min(1, v / 2.4); };
  const flick = (a, b) => (Math.sin(vt * a) + Math.sin(vt * b) > 0 ? 2.8 : 0.25);
  const boot = s.gw === 'boot', busy = s.gw === 'busy';
  set(L.power, boot ? (Math.sin(vt * 0.006) > 0 ? 2.6 : 0.1) : 2.6);
  set(L.busy, busy ? flick(0.04, 0.027) : boot ? 1.6 : 0);
  // after the update the gateway has no network of its own until configured
  const net = !boot && !s.fresh;
  set(L.internet, net ? 2.4 : 0);
  set(L.server, net ? 2.4 : 0);
  set(L.act, boot ? 0 : (Math.sin(vt * 0.0045) > 0.75 ? 2.4 : 0.15));
  w.gwGlow.intensity = boot ? 0.05 : 0.3;
  // the beam fades out of the old link and into the new one
  const k = clamp01((vt - s.linkT) / 700);
  const kind = s.link || s.linkFrom;
  const alpha = s.link ? k : s.linkFrom ? 1 - k : 0;
  if (kind) w.linkMat.uniforms.uColor.value.copy(LINK_COLOR[kind]);
  w.linkMat.uniforms.uAlpha.value = alpha;
  w.linkMat.uniforms.uTime.value = now / 1000;   // the beam keeps flowing even when paused
  w.link.visible = alpha > 0.01;
  // waves of the gateway's own Wi-Fi
  w.waves.forEach((m, i) => {
    const f = (now / 2400 + i / 3) % 1;
    m.visible = !!s.ap;
    m.scale.setScalar(0.03 + f * 0.12);
    m.material.opacity = Math.sin(Math.PI * f) * 0.85;
  });
  w.nbGlow.intensity = ssh.power ? 0.45 : 0;
  w.nbGlow.color.set(0xaab6ff);
});

// --- UI ------------------------------------------------------------------------

const $ = id => document.getElementById(id);
// step numbers grouped by part: only the open part's numbers show, and the
// open part follows the step on screen; a tab click only browses
const LAYERS = PARTS_M.map((p, k, a) => ({ name: p.tab, from: p.from, color: p.color, to: (a[k + 1]?.from ?? STEPS.length) - 1 }));
const layerOf = i => LAYERS.findLastIndex(l => i >= l.from);
const layTabs = document.createElement('div');
layTabs.className = 'lay-tabs';
const laySets = LAYERS.map((l, k) => {
  const t = document.createElement('button');
  t.innerHTML = `${l.name}<small>${l.from + 1}–${l.to + 1}</small>`;
  t.title = `Etapas ${l.from + 1} a ${l.to + 1}`;
  t.style.setProperty('--lc', l.color);
  t.addEventListener('click', () => showLayer(k));
  layTabs.append(t);
  const set = document.createElement('div');
  set.className = 'lay-set';
  return { tab: t, set };
});
$('pills').append(layTabs, ...laySets.map(x => x.set));
const pills = STEPS.map((s, i) => {
  const b = document.createElement('button');
  const part = partOf(i), lay = LAYERS[layerOf(i)];
  b.className = `pill p${part.n}` + (i === part.from && i > lay.from ? ' gap' : '');
  b.style.setProperty('--k', i - lay.from);
  b.textContent = i + 1;
  b.title = s.title;
  b.addEventListener('click', () => jump(() => go(i, false, true)));
  laySets[layerOf(i)].set.append(b);
  return b;
});
let openLayer = -1, followLayer = -1;
function showLayer(k) {
  if (k === openLayer) return;
  const dir = k > openLayer ? 'in-r' : 'in-l', first = openLayer < 0;
  openLayer = k;
  laySets.forEach((x, j) => {
    x.tab.classList.toggle('on', j === k);
    x.set.classList.remove('in-r', 'in-l');
    x.set.classList.toggle('on', j === k);
  });
  if (!first) {
    const set = laySets[k].set;
    void set.offsetWidth;   // restart the entrance animation
    set.classList.add(dir);
    clearTimeout(set.done);
    set.done = setTimeout(() => set.classList.remove(dir), 400 + set.children.length * 22);
  }
}

let mode = 'play';           // play | pause (user) | hold (stopped) | nav (arrows)
let target = 0;
let playTo = 0;              // where 'play' stops: the end, or (Pausa) the next action
let rate = 1;                // playback speed, eased between busy and idle stretches
let playMode = 'sim';        // sim (Simulação) | step (Pausa)
try { if (!VIDEO && localStorage.getItem('manual-play-mode') === 'step') playMode = 'step'; } catch {}
if (new URLSearchParams(location.search).get('modo') === 'pausa') playMode = 'step';
let nav = null;              // { dir, from, to, dest, speed } while the arrows drive the playback
let shownStep = -1;

const stepEnd = i => (i + 1 < STEPS.length ? D.stepAt[i + 1] - 1 : D.total);

function startPlay() {
  target = D.vt;
  nav = null;
  playTo = playMode === 'sim' ? D.total : D.nextNav(D.vt);
  mode = D.vt < D.total - 0.5 ? 'play' : 'hold';
}

// hold: land paused at the start of the step (the step numbers); the space
// bar or an arrow then carries on as the mode says: Simulação plays on, Pausa
// plays the next action and stops
function go(i, resume = true, hold = false) {
  i = Math.max(0, Math.min(STEPS.length - 1, i));
  target = D.stepAt[i];
  D.seek(target);
  nav = null;
  if (hold) mode = 'pause';
  else if (resume || mode !== 'pause') startPlay();
}

// a jump (step number, manual item, PgUp/PgDn) wipes instead of cutting: a
// picture of the old screen (scene + manual panel) lies over the live one and
// is uncovered from left to right behind a bright line, so the left side is
// already the new state while the right side still fades out the old one
const WIPE_MS = 620, WIPE_EASE = 'cubic-bezier(.6,0,.3,1)';
let wipe = null;
function jump(fn) {
  if (wipe) wipe.finish();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return fn();
  const el = document.createElement('div');
  el.id = 'wipe';
  const old = document.createElement('div');
  old.className = 'wipe-old';
  // the scene as it is now (drawn right after a render, while the WebGL
  // buffer still holds the frame)
  const src = $('scene'), shot = document.createElement('canvas');
  shot.width = src.width; shot.height = src.height;
  world.render(performance.now());
  shot.getContext('2d').drawImage(src, 0, 0);
  const panel = $('guide').cloneNode(true);
  // the copy keeps its ids for the panel styles; it comes after the live
  // panel in the document, so lookups by id still find the live one
  panel.classList.add('wipe-guide');
  panel.setAttribute('aria-hidden', 'true');
  old.append(shot, panel);
  const line = document.createElement('i');
  line.className = 'wipe-line';
  el.append(old, line);
  document.body.append(el);
  panel.querySelector('#g-body').scrollTop = $('g-body').scrollTop;
  fn();
  const t = { duration: WIPE_MS, easing: WIPE_EASE, fill: 'forwards' };
  const anims = [
    old.animate([{ clipPath: 'inset(0 0 0 0)', opacity: 1 }, { clipPath: 'inset(0 0 0 100%)', opacity: .35 }], t),
    line.animate([{ left: '0%', opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .85 }, { left: '100%', opacity: 0 }], t),
  ];
  const w = wipe = { finish() { anims.forEach(x => x.cancel()); el.remove(); if (wipe === w) wipe = null; } };
  anims[0].finished.then(() => w.finish(), () => {});
}

// the start of item k of step i in the manual: its arrow stop (an item that
// starts with the step has none, so the step start)
function itemStop(i, k) {
  const a = D.acts.find(x => x.step === i && x.n === k);
  if (!a) return null;
  if (a.t <= D.stepAt[i] + 300) return D.stepAt[i];
  return D.navStops.find(t => t >= a.t - 0.5) ?? a.t;
}
function goItem(i, k) {
  const t = itemStop(i, k);
  if (t == null) return;
  jump(() => {
    target = t;
    D.seek(t);
    nav = null;
    if (mode !== 'pause') startPlay();
  });
}
let tipOff = 0;
$('g-body').addEventListener('click', e => {
  // a command or value of the manual: copy it
  const code = e.target.closest('code');
  if (code) { copyText(code.textContent); showTip(e, 'Copiado ✓', 'copied'); clearTimeout(tipOff); tipOff = setTimeout(() => $('tip').classList.remove('on'), 1400); return; }
  const li = e.target.closest('.g-steps li[data-k]');
  if (li) goItem(shownStep, +li.dataset.k);
});

function setPlayMode(pm) {
  playMode = pm;
  try { localStorage.setItem('manual-play-mode', pm); } catch {}
  $('m-sim').classList.toggle('on', pm === 'sim');
  $('m-step').classList.toggle('on', pm === 'step');
  $('m-sim').setAttribute('aria-checked', String(pm === 'sim'));
  $('m-step').setAttribute('aria-checked', String(pm === 'step'));
  if (mode === 'play') startPlay();
  else if (mode === 'hold' && pm === 'sim') startPlay();
}

// one action forwards or backwards. A press while the playback still moves
// the same way goes one action further and speeds it up; reverse playback
// starts a little faster than real time
function nudge(dir) {
  const same = mode === 'nav' && nav.dir === dir;
  const from = same ? nav.to : D.vt;
  const to = dir > 0 ? D.nextNav(from) : D.prevNav(from);
  if (Math.abs(to - from) < 0.5) return;
  // a forward press while the simulation already plays means "hurry up"
  const speed = same ? Math.min(nav.speed * 1.8, 30) : dir > 0 ? (mode === 'play' ? 1.8 : 1) : 1.6;
  nav = { dir, from: same ? nav.from : D.vt, to, dest: D.navInfo(to), speed };
  mode = 'nav';
}

function togglePause() {
  if (mode === 'play') { mode = 'pause'; target = D.vt; }
  else if (mode === 'nav') { mode = 'pause'; nav = null; target = D.vt; }
  else startPlay();   // pause, or stopped at an action (Pausa): carry on
}

function paintStep(i) {
  shownStep = i;
  $('g-count').textContent = `etapa ${i + 1} de ${STEPS.length}`;
  const lk = layerOf(i);
  laySets.forEach((x, j) => x.tab.classList.toggle('cur', j === lk));
  if (lk !== followLayer) { followLayer = lk; showLayer(lk); }
  pills.forEach((p, k) => {
    p.classList.toggle('now', k === i);
    p.classList.toggle('done', k < i);
    p.setAttribute('aria-current', k === i ? 'step' : 'false');
  });
}

$('m-sim').addEventListener('click', () => setPlayMode('sim'));
$('m-step').addEventListener('click', () => setPlayMode('step'));
setPlayMode(playMode);

// "Como usar" card: shown on open by os.js (nothing is built before the
// system is chosen) and from the Ajuda button and the system badge; ←/→
// switch the system, any other key, a click or Começar closes it. A new
// system reloads the page (osApply)
const help = $('help');
$('g-os').textContent = `Notebook: ${OS_NAMES[OS]} ⇄`;
let helpResume = false;
function openHelp() {
  helpResume = mode === 'play' || mode === 'nav';
  if (helpResume) { mode = 'pause'; nav = null; target = D.vt; }
  help.classList.add('on');
  $('help-go').focus();
}
function closeHelp() {
  if (osApply()) return;
  help.classList.remove('on');
  if (helpResume) startPlay();
}
$('help-open').addEventListener('click', openHelp);
$('g-os').addEventListener('click', openHelp);
help.addEventListener('click', closeHelp);

addEventListener('keydown', e => {
  if (help.classList.contains('on')) {
    e.preventDefault();
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Tab') osPick(osPicked === 'windows' ? 'linux' : 'windows');
    else closeHelp();
    return;
  }
  if (e.key === ' ') { e.preventDefault(); togglePause(); }
  else if (e.key === 'ArrowRight') { e.preventDefault(); nudge(1); }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); nudge(-1); }
  else if (e.key === 'PageDown') { e.preventDefault(); jump(() => go(shownStep + 1)); }
  else if (e.key === 'PageUp') { e.preventDefault(); jump(() => go(shownStep - 1)); }
  else if (e.key === 'Home') jump(() => go(0));
  else if (e.key === 'End') jump(() => go(STEPS.length - 1));
});

// scroll: one stop per notch (trackpads accumulate pixels into notches)
let wheelAcc = 0;
addEventListener('wheel', e => {
  // over the manual panel the wheel scrolls the panel itself
  if (e.target.closest && e.target.closest('#guide')) return;
  e.preventDefault();
  if (help.classList.contains('on')) return;
  if (e.deltaMode === 0) {
    wheelAcc += e.deltaY;
    if (Math.abs(wheelAcc) < 60) return;
  } else wheelAcc = e.deltaY;
  const dir = Math.sign(wheelAcc);
  wheelAcc = 0;
  if (mode !== 'nav' && target > D.vt && D.lockAhead(D.vt, target)) return;
  if (mode === 'nav') target = D.vt;
  nav = null;
  mode = 'pause';
  if (dir > 0) target = D.nextStop(Math.max(target, D.vt));
  else { target = D.prevStop(Math.min(target, D.vt)); D.seek(target); }
}, { passive: false });

const canvas = $('scene');
addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('mousedown', e => {
  if (e.button === 0) {
    const s = typedHit(e);
    if (s != null) { copyText(s); copied = { s, until: performance.now() + 1600 }; showTip(e, 'Copiado ✓', 'copied'); return; }
  }
  if (e.button === 0) nudge(1);
  else if (e.button === 2) nudge(-1);
});

const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
function aim(e) {
  const cr = canvas.getBoundingClientRect();
  mouse.set(((e.clientX - cr.left) / cr.width) * 2 - 1, -((e.clientY - cr.top) / cr.height) * 2 + 1);
  ray.setFromCamera(mouse, world.camera);
}

// what the operator typed (framed in amber) under the mouse
function typedHit(e) {
  aim(e);
  const h = ray.intersectObjects([world.nbScreen], false)[0];
  const t = h && h.uv && h.object.userData.term;
  if (!t || !t.power) return null;
  return t.typedAt(h.uv.x * t.canvas.width / t.scale, (1 - h.uv.y) * t.canvas.height / t.scale);
}

function copyText(s) {
  const legacy = () => {
    const ta = document.createElement('textarea');
    ta.value = s; ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    document.body.append(ta); ta.select();
    try { document.execCommand('copy'); } catch {}
    ta.remove();
  };
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(s).catch(legacy);
  else legacy();
}
let copied = null;

canvas.addEventListener('pointermove', e => {
  const s = typedHit(e);
  if (s != null) {
    const done = copied && copied.s === s && performance.now() < copied.until;
    showTip(e, done ? 'Copiado ✓' : 'Clique para copiar', done ? 'copied' : 'copy');
    canvas.style.cursor = 'copy';
    return;
  }
  $('tip').classList.remove('on');
  canvas.style.cursor = '';
});

function showTip(e, text, cls) {
  const tip = $('tip');
  tip.textContent = text;
  tip.className = 'on ' + cls;
  // keep the tip on screen: flip it to the other side of the cursor at any
  // edge, and clamp it if even the flipped side does not fit
  const W = tip.offsetWidth, H = tip.offsetHeight, M = 8;
  let x = e.clientX + 14, y = e.clientY + 16;
  if (x + W > innerWidth - M) x = e.clientX - 14 - W;
  if (y + H > innerHeight - M) y = e.clientY - 16 - H;
  x = Math.max(M, Math.min(x, innerWidth - M - W));
  y = Math.max(M, Math.min(y, innerHeight - M - H));
  tip.style.left = `${x}px`;
  tip.style.top = `${y}px`;
}
canvas.addEventListener('pointerleave', () => $('tip').classList.remove('on'));
addEventListener('resize', () => world.resize());

let last = performance.now();
function frame(now) {
  const dt = Math.min(100, now - last);
  last = now;
  // a little faster than real time, and quicker still through the waits
  // where nothing moves; eased so the change is not felt as a jump
  const idle = !D.tweens.length && D.wakeAt - D.vt > 350 && !D.lockAhead(D.vt, D.vt + 1);
  rate += ((idle ? 2 : 1.2) - rate) * Math.min(1, dt / 300);
  if (mode === 'nav') {
    const v = D.vt + nav.dir * dt * nav.speed * (nav.dir > 0 ? rate : 1);
    target = nav.dir > 0 ? Math.min(v, nav.to) : Math.max(v, nav.to);
    D.seek(target);
    // arrived: Simulação plays on by itself, Pausa waits here
    if (target === nav.to) { nav = null; if (playMode === 'sim') startPlay(); else mode = 'hold'; }
  } else if (mode === 'play') {
    target = Math.min(D.vt + dt * rate, playTo);
    D.seek(target);
    if (target >= playTo) mode = 'hold';
  } else if (target > D.vt) {
    // catch up with the scroll target quickly but still animated; a
    // camera move on the way is reached first and then played slower than real time
    const L = D.lockAhead(D.vt, target);
    let next;
    if (L && D.vt >= L[0]) next = D.vt + dt * 0.8;
    else {
      next = D.vt + Math.max(dt * 1.5, (target - D.vt) * Math.min(1, dt / 220));
      if (L) next = Math.min(next, L[0]);
    }
    D.seek(Math.min(target, next));
  }
  D.applyCamera();
  const i = D.stepIndexAt(D.vt);
  if (i !== shownStep) paintStep(i);
  const waiting = mode === 'hold' && playMode === 'step' && D.vt < D.total - 0.5;
  $('pause').classList.toggle('on', mode === 'pause' || waiting);
  $('pause-t').textContent = waiting ? 'Aperte → ou Espaço' : 'Pausado';
  // which way the arrows are playing, and how fast
  const rew = $('rew');
  rew.classList.toggle('on', mode === 'nav' && (nav.dir < 0 || nav.speed > 1));
  if (mode === 'nav') rew.textContent = `${nav.dir < 0 ? '◀◀ Voltando' : '▶▶ Avançando'}${nav.speed > 1.7 ? ` ${nav.speed.toFixed(1).replace('.', ',')}×` : ''}`;
  // the manual follows the animation: the action in progress, or all ticked
  // once the step has played to its end
  const nv = mode === 'nav' ? { dir: nav.dir, dest: nav.dest } : null;
  paintGuide(i, D.state.act ?? -1, D.vt >= stepEnd(i) - 1, nv);
  if (nv) paintNavProgress((D.vt - nav.from) / (nav.to - nav.from || 1));
  // step numbers: the ones the arrows will still cross, and where they stop
  pills.forEach((p, k) => {
    const lo = nv ? Math.min(i, nv.dest.step) : 1, hi = nv ? Math.max(i, nv.dest.step) : 0;
    p.classList.toggle('trail', !!nv && k > lo && k < hi);
    p.classList.toggle('dest', !!nv && k === nv.dest.step && k !== i);
  });
  paintWait(D.state.wait);
  paintReqs(D.state.reqs);
  world.render(now);
  if (!VIDEO) requestAnimationFrame(frame);
}

const q = new URLSearchParams(location.search);
const startStep = Math.max(0, Math.min(STEPS.length - 1, (parseInt(q.get('step'), 10) || 1) - 1));
if (q.get('end') === '1') { target = stepEnd(startStep); D.seek(target); mode = 'hold'; playTo = target; }
else if (q.get('at')) { target = Math.min(stepEnd(startStep), D.stepAt[startStep] + (parseInt(q.get('at'), 10) || 0)); D.seek(target); mode = 'pause'; }
else go(startStep);
if (VIDEO) {
  // the recorder calls frame(ms) for every frame, ms from 0 at the video's
  // fixed rate: the same playback as the page (Simulação), but never late
  document.body.classList.add('video');
  playMode = 'sim'; go(startStep); last = 0;   // ?step=N: tests start further on
  // at / steps: a still moment, for the checks
  window.__video = { total: D.total, steps: STEPS.map((s, i) => [D.stepAt[i], stepEnd(i)]), at: ms => { D.seek(ms); target = ms; mode = 'pause'; frame(last); return true; }, frame: ms => { frame(ms); return D.vt >= D.total - 0.5; } };
} else requestAnimationFrame(frame);
const ld = $('loading');
ld.style.opacity = 0;
setTimeout(() => ld.remove(), 600);
