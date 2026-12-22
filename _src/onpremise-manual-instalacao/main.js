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
//   while scrolling, a stick plug/unplug plays whole at a calm pace and the
//   wheel is ignored until the stick is in (or back on the bench)
//   click on an item of the manual: jump to that item
//   PgUp/PgDn, pills   previous/next step, jump to a step (left-to-right wipe; a number click lands paused); the numbers sit in
//                layer tabs (HOST / VM / APPLIANCE INTERFACE) that follow the step
//   Ajuda        reopens the "Como usar" card shown on open (os.js shows it
//                first and waits for the notebook's system); picking the
//                other system there reloads with the other timeline
//   ?step=N&end=1  open at the end of step N (screenshots)
//   ?step=N&at=MS  open paused MS into step N

await Promise.all([document.fonts.load('20px JBM'), document.fonts.load('700 19px "Barlow Semi Condensed"'), document.fonts.load('14px Inter')]);

const con = new Term({ cols: 100, rows: 30, cellW: 12.8, cellH: 24.5, padX: 8, padY: 8, fg: CON.fg, bg: '#000000' });
const ssh = new Term({ cols: SSH_COLS, width: NB_W, height: NB_H });
const world = new World(document.getElementById('scene'));
world.attachScreen(world.monScreen, con);
world.attachScreen(world.nbScreen, ssh);

function resetWorld() {
  const w = world;
  for (const k of ['host', 'vm']) {
    w.sticks[k].position.copy(w.stickRest[k].pos);
    w.sticks[k].rotation.copy(w.stickRest[k].rot);
  }
  for (const map of [w.keys, w.nbKeys]) for (const k of Object.values(map)) k.position.y = k.userData.y0;
  w.powerBtn.position.z = 0.003;
  con.reset(); con.cursorOn = false; con.color(CON.fg, '#000000'); con.power = false;
  ssh.reset(); ssh.power = false;
  w.monLed.material.color.set(0x331d00);
  logClock = 0;
}

function saveWorld() {
  const w = world;
  const keys = map => Object.values(map).map(k => k.position.y);
  return {
    sticks: ['host', 'vm'].map(k => [w.sticks[k].position.clone(), w.sticks[k].quaternion.clone()]),
    keys: keys(w.keys), nbKeys: keys(w.nbKeys),
    btn: w.powerBtn.position.z, led: w.monLed.material.color.getHex(),
  };
}

function loadWorld(s) {
  const w = world;
  ['host', 'vm'].forEach((k, i) => { w.sticks[k].position.copy(s.sticks[i][0]); w.sticks[k].quaternion.copy(s.sticks[i][1]); });
  Object.values(w.keys).forEach((k, i) => { k.position.y = s.keys[i]; });
  Object.values(w.nbKeys).forEach((k, i) => { k.position.y = s.nbKeys[i]; });
  w.powerBtn.position.z = s.btn;
  w.monLed.material.color.setHex(s.led);
}

const D = new Director(world, con, ssh, { reset: resetWorld, save: saveWorld, load: loadWorld });

// live indicators: pure functions of the virtual time, so pause freezes them
// (except the flow along the SSH beam, which runs on real time)
world.anim.push(() => {
  const s = D.state, w = world, vt = D.vt;
  w.powerRing.material.emissiveIntensity = s.power ? 2.2 : 0;
  w.hddLed.material.emissiveIntensity = !s.power ? 0 : s.busy ? (Math.sin(vt * 0.05) + Math.sin(vt * 0.031) > 0.4 ? 3 : 0.2) : 0.25;
  const netOn = s.net || s.link;
  w.netLed.material.emissiveIntensity = !s.power ? 0 : netOn ? (Math.sin(vt * 0.023) + Math.sin(vt * 0.041) > 0 ? 2.6 : 0.5) : 0.4;
  for (const k of ['host', 'vm']) {
    const glow = w.sticks[k].userData.led;
    // in the server (powered) or in the notebook; it flickers while busy:
    // the server reading it, or dd writing it
    const inNb = !!(s.nbPlug && s.nbPlug[k]);
    const plugged = (s.plugged[k] && s.power) || inNb;
    const busy = inNb ? s.dd === k : s.busy;
    glow.material.emissiveIntensity = plugged ? (busy ? (Math.sin(vt * 0.04) > 0 ? 0.55 : 0.12) : 0.22 + Math.sin(vt * 0.004) * 0.12) : 0;
  }
  const k = clamp01((vt - s.linkT) / 700);
  const alpha = s.link ? k : 1 - k;
  w.linkMat.uniforms.uAlpha.value = alpha;
  w.linkMat.uniforms.uTime.value = performance.now() / 1000;   // the SSH beam keeps flowing even when paused
  w.link.visible = alpha > 0.01;
  w.monGlow.intensity = con.power ? 0.9 : 0;
  w.nbGlow.intensity = ssh.power ? 0.45 : 0;
  w.nbGlow.color.set(ssh.overlay ? 0x3a5cff : 0xaab6ff);
});

// --- UI ------------------------------------------------------------------------

const $ = id => document.getElementById(id);
// step numbers grouped in layers: only the open layer's numbers show, and the
// open layer follows the step on screen; a tab click only browses
const LAYERS = [
  { name: 'NOTEBOOK', from: 0, color: '#f472b6' },
  { name: 'FACTORY', from: PARTF, color: '#f28832' },
  { name: 'HOST', from: PART1, color: '#f2b944' },
  { name: 'VM', from: PART2, color: '#4f8bff' },
  { name: 'APPLIANCE INTERFACE', from: PART3, color: '#22c55e' },
].map((l, k, a) => ({ ...l, to: (a[k + 1]?.from ?? STEPS.length) - 1 }));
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
$('g-body').addEventListener('click', e => {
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

// --- the keys and clicks of the animation, under the manual ---------------------------
// D.state.keys: [{ t, k: key ids } | { t, c: 1 }] (director.js). Typed text
// is grouped into one chip; Enter, Tab, arrows and shortcuts get their own
// key; a mouse click shows as "clique". Hidden with the button (remembered).

const KEY_NAMES = { Enter: 'Enter', Tab: 'Tab', Escape: 'Esc', Esc: 'Esc', Backspace: '⌫', Left: '←', Right: '→', Up: '↑', Down: '↓', Control: 'Ctrl', Ctrl: 'Ctrl', Alt: 'Alt', Meta: '⊞ Win', Shift: 'Shift', ' ': 'Espaço', F11: 'F11', F2: 'F2', F12: 'F12', Delete: 'Del' };
const SHIFT_OF = Object.fromEntries(Object.entries(SHIFTED).map(([a, b]) => [b, a]));
// a key press as a typed character, or null for a key with its own chip
function charOf(ids) {
  if (ids.length === 1 && ids[0].length === 1) return ids[0];
  if (ids.length === 2 && ids[0] === 'Shift' && ids[1].length === 1) return SHIFT_OF[ids[1]] || ids[1].toUpperCase();
  return null;
}
let pressOff = false;
try { pressOff = localStorage.getItem('manual-press-off') === '1'; } catch {}
function applyPressToggle() {
  $('g-press').classList.toggle('off', pressOff);
  $('press-toggle').textContent = pressOff ? 'mostrar' : 'ocultar';
}
applyPressToggle();
$('press-toggle').addEventListener('click', e => {
  pressOff = !pressOff;
  try { localStorage.setItem('manual-press-off', pressOff ? '1' : '0'); } catch {}
  applyPressToggle();
  e.currentTarget.blur();
});
let pressKey = '';
function paintPress(log, vt) {
  if (pressOff) return;
  // the last 7 s; a pause of more than 1.6 s between keys starts a new group
  const recent = (log || []).filter(e => e.t <= vt && e.t > vt - 7000);
  const groups = [];
  for (const e of recent) {
    const last = groups[groups.length - 1];
    const ch = e.k ? charOf(e.k) : null;
    if (ch != null && last && last.text != null && e.t - last.t < 1600) { last.text += e.m ? '•' : ch; last.t = e.t; continue; }
    if (ch != null) groups.push({ text: e.m ? '•' : ch, t: e.t });
    else if (e.c) groups.push({ click: true, t: e.t });
    else groups.push({ keys: e.k.map(k => KEY_NAMES[k] || (k.length === 1 ? k.toUpperCase() : k)), t: e.t });
  }
  const show = groups.slice(-5);
  const key = show.map(g => `${g.t}:${g.text ?? g.keys ?? 'c'}:${vt - g.t < 450 ? 1 : 0}:${vt - g.t > 3500 ? 1 : 0}`).join('|');
  if (key === pressKey) return;
  pressKey = key;
  $('press-row').innerHTML = show.map(g => {
    const cls = vt - g.t > 3500 ? ' old' : '';
    if (g.text != null) return `<span class="typed${cls}"><bdi>${esc(g.text.replace(/ /g, '\u00a0'))}</bdi></span>`;
    if (g.click) return `<span class="click${cls}">🖱 clique</span>`;
    const now = vt - g.t < 450 ? ' now' : '';
    return g.keys.map(k => `<kbd class="${now}${cls}">${esc(k)}</kbd>`).join('<span class="plus">+</span>');
  }).join('');
}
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

// hover label on the two sticks
const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
const STICK_LABEL = { host: 'Pendrive host installer', vm: 'Pendrive VM installer' };
function aim(e) {
  const cr = canvas.getBoundingClientRect();
  mouse.set(((e.clientX - cr.left) / cr.width) * 2 - 1, -((e.clientY - cr.top) / cr.height) * 2 + 1);
  ray.setFromCamera(mouse, world.camera);
}

// what the operator typed (framed in amber) under the mouse, on either screen
function typedHit(e) {
  aim(e);
  const h = ray.intersectObjects([world.nbScreen, world.monScreen], false)[0];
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
  let hit = null;
  for (const k of ['host', 'vm']) {
    const h = ray.intersectObject(world.sticks[k], true)[0];
    if (h && (!hit || h.distance < hit.distance)) hit = { ...h, k };
  }
  if (!hit) { $('tip').classList.remove('on'); canvas.style.cursor = ''; return; }
  showTip(e, STICK_LABEL[hit.k], hit.k);
  canvas.style.cursor = 'help';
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
    // catch up with the scroll target quickly but still animated; a stick
    // move on the way is reached first and then played slower than real time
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
  paintInterlude(D.state.interlude);
  paintReqs(D.state.reqs);
  paintPress(D.state.keys, D.vt);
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
