// Coletor 722: the parts of the manual, the track of the 3D scene and the page.
//
// The screen is a 3D scene (screens.js, STAGE), not a portal page. The page is
// transparent and only holds the anchors of the boxes: one empty div per item of
// the collector, which STAGE places over the item at every frame.
//
// TRACK: where the case, the battery, the plug, the hand, the power and the camera
// are at any time of the timeline. The steps write it while the Director records
// (kset / cam); the scene reads it at the time it draws (kv), so it is the same
// picture whether the manual plays, goes back or jumps to a part.

const PARTS = [
  { n: 1, name: () => L('O coletor', 'The collector'), from: 0, color: '#38bdf8' },
  { n: 2, name: () => L('Cabo', 'Cable'), from: 1, color: '#f2b944' },
  { n: 3, name: () => L('Capa e cinta', 'Case and strap'), from: 2, color: '#a78bfa' },
  { n: 4, name: () => L('Bateria', 'Battery'), from: 3, color: '#34d399' },
  { n: 5, name: () => L('Ligar', 'Turn on'), from: 4, color: '#fb7185' },
  { n: 6, name: () => 'Login', from: 5, color: '#38bdf8' },
  { n: 7, name: () => L('Configurações', 'Settings'), from: 9, color: '#f2b944' },
  { n: 8, name: () => L('Planta e menu', 'Site and menu'), from: 11, color: '#a78bfa' },
  { n: 9, name: () => L('Coleta', 'Collecting'), from: 15, color: '#34d399' },
  { n: 10, name: () => L('Justificativa', 'Justification'), from: 19, color: '#e879f9' },
  { n: 11, name: () => L('Envio', 'Sending'), from: 21, color: '#60a5fa' },
  { n: 12, name: () => L('Suporte', 'Support'), from: 23, color: '#fb7185' },
];

// the camera: where it looks (tx, ty, tz, cm), from where (az, el: radians) and how far (dist, cm)
const CAM = {
  over: { tx: 0, ty: 11, tz: 0, az: 0, el: 0.3, dist: 92 },
  front: { tx: 0, ty: 12.5, tz: 0, az: 0, el: 0.1, dist: 58 },
  keys: { tx: 0, ty: 8.5, tz: 0, az: 0, el: 0.06, dist: 42 },
  top: { tx: 0, ty: 22.5, tz: 0, az: 0, el: 1.12, dist: 40 },
  side: { tx: 8, ty: 12, tz: -3, az: 1.05, el: 0.42, dist: 86 },
  coil: { tx: 9, ty: 7, tz: 0, az: 0.25, el: 0.55, dist: 76 },
  back: { tx: 0, ty: 7, tz: -6, az: 2.75, el: 0.62, dist: 98 },
  caseOff: { tx: -15, ty: 11, tz: 0, az: 0, el: 0.28, dist: 104 },
  bottom: { tx: -4, ty: 19, tz: 0, az: 0, el: -0.16, dist: 66 },
  bat: { tx: -12, ty: 9, tz: 6, az: 0, el: 0.3, dist: 92 },
  handLow: { tx: 0, ty: 8, tz: 0, az: 0.3, el: 0.16, dist: 78 },
  hand: { tx: 0, ty: 31, tz: 0, az: 0.24, el: 0.12, dist: 72 },
  handBack: { tx: 0, ty: 31, tz: -3, az: 2.8, el: 0.14, dist: 68 },
  press: { tx: 0.6, ty: 31, tz: 3, az: 0.16, el: 0.14, dist: 40 },
  held: { tx: 0, ty: 35, tz: 0, az: 0.12, el: 0.06, dist: 70 },
};
// what the screen of the collector shows when the camera is right in front of it
CAM.screen = { tx: 0, ty: 0, tz: 0, az: 0, el: 0, dist: 17.5, onScreen: 1 };
// closer, to use its program
CAM.app = { ...CAM.screen, dist: 14 };

// the values at the start of the manual
const K0 = { case: 0, bat: 0, plug: 0, hold: 0, thumb: 0, press: 0, power: 0, boot: 0, login: 0, onScreen: 0, bar: 0, net: 0, kb: 0, ...CAM.over };

const TRACK = { ver: 0, ch: {} };
const EASE = { io: easeInOut, out: easeOut, lin: t => t };

// the value of a channel of the track at time t (ms)
function kv(name, t) {
  const segs = TRACK.ch[name];
  let v = K0[name];
  if (!segs) return v;
  for (const g of segs) {
    if (g.t0 > t) break;
    v = g.ms > 0 ? g.from + (g.to - g.from) * EASE[g.ease](clamp01((t - g.t0) / g.ms)) : g.to;
  }
  return v;
}
// the segment of a channel that is running (or last ran) at time t
function kseg(name, t) {
  let seg = null;
  for (const g of TRACK.ch[name] || []) { if (g.t0 > t) break; seg = g; }
  return seg;
}

// move channels to new values in ms (it does not wait: D.wait after it)
function kset(D, vals, ms = 0, ease = 'io') {
  if (!D.recording) return;
  for (const [k, to] of Object.entries(vals)) {
    const from = kv(k, D.vt);
    (TRACK.ch[k] || (TRACK.ch[k] = [])).push({ t0: D.vt, ms, from, to, ease });
  }
}
// move, then wait until it is done
function* kgo(D, vals, ms, ease) { kset(D, vals, ms, ease); yield* D.wait(ms); }
// the camera to a place of CAM (or an object of the same keys)
function* cam(D, where, ms = 1600, o = {}) {
  const c = typeof where === 'string' ? CAM[where] : where;
  kset(D, { tx: c.tx, ty: c.ty, tz: c.tz, az: c.az, el: c.el, dist: c.dist, onScreen: c.onScreen || 0, ...o }, ms);
  yield* D.wait(ms);
}

// a box on an item of the collector, or of its screen ('x-...'; the pointer is not shown)
function* box(D, id, title, text, o = {}) {
  yield* D.note(id ? '#a-' + id : null, title, text, { point: false, reveal: false, ...o });
}

// ---- the screen of the collector
// SCR (scr.js, made by capture/): the pictures of the collector's own program, the place of its items and where
// each touch was, in pixels of the 800 x 480 screen. The track says which picture is on the screen (show), where it
// is touched (tap, drag) and which key of the keyboard is pressed (type); the bar of the system on top, the
// keyboard and the network are channels (bar, kb, net).
function push(D, name, ev) {
  if (D.recording) (TRACK.ch[name] || (TRACK.ch[name] = [])).push({ t0: D.vt, ...ev });
}
// the last event of a list at time t
function lastEv(name, t) {
  const a = TRACK.ch[name];
  if (!a || !a.length || a[0].t0 > t) return null;
  let i = 0, j = a.length - 1;
  while (i < j) { const m = (i + j + 1) >> 1; if (a[m].t0 <= t) i = m; else j = m - 1; }
  return { ...a[i], prev: i ? a[i - 1].f : 'login' };
}
// dir: the program slides from one screen to the next ('left': forward, 'right': back)
const SLIDE_MS = 400;
function show(D, f, dir = '') { push(D, 'scr', { f, dir }); }
function* slide(D, f, dir = 'left') { show(D, f, dir); yield* D.wait(SLIDE_MS + 350); }
// what moves on its own (a progress bar); speed: above 1, shorter than on the collector
function* play(D, name, speed = 1) {
  let t = 0;
  for (const [ms, img] of SCR.seqs[name]) { yield* D.wait(ms / speed - t); t = Math.max(t, ms / speed); show(D, img); }
  yield* D.wait(180);
}
// pictures that follow each other: a list being dragged
function* frames(D, name, n, ms, from = 1) { for (let i = from; i <= n; i++) { show(D, name + i); yield* D.wait(ms); } }
// a touch: the mark closes on the item, and opens as a ring when it is released; the screen answers then
const TAP = { down: 300, hold: 130, up: 520 };
const tapAt = (id) => typeof id === 'string' ? SCR.taps[id] : id;
function* tap(D, id, then = null) {
  const [x, y] = tapAt(id);
  yield* D.wait(180);
  push(D, 'tap', { x, y });
  yield* D.wait(TAP.down + TAP.hold);
  if (then) show(D, then);
  yield* D.wait(then ? 420 : 60);
}
// a finger that drags, while the pictures go by
function* drag(D, a, b, name, n, ms) {
  const [x, y] = tapAt(a), [x1, y1] = tapAt(b);
  push(D, 'tap', { x, y, x1, y1, ms: n * ms });
  yield* D.wait(TAP.down);
  yield* frames(D, name, n, ms);
  yield* D.wait(420);
}
// text typed on the keyboard: a key and a picture per letter
function* type(D, name, text, ms = 150) {
  for (let i = 0; i < text.length; i++) { push(D, 'key', { k: text[i] }); show(D, name + (i + 1)); yield* D.wait(ms); }
  yield* D.wait(250);
}
// the number keys of the program
function* keys(D, name, n) { for (let i = 1; i <= n; i++) { push(D, 'tap', { x: SCR.taps[name + i][0], y: SCR.taps[name + i][1], quick: 1 }); yield* D.wait(160); show(D, name + i); yield* D.wait(170); } }
// the keys of the keyboard: their centres on the screen
const KBD = { ' ': [350, 459, 218] };
[['1234567890-=', 141, 315], ['qwertyuiop', 165.5, 351.5], ["asdfghjkl;'", 174.5, 387.5], ['<zxcvbnm,./', 160, 423.5]]
  .forEach(([row, x, y]) => [...row].forEach((k, i) => { KBD[k] = [x + i * 38.6, y, 34]; }));

function INIT_STATE() {
  return {
    cur: { x: 760, y: 470, down: false },
    page: { id: 'scene' },
    scroll: 0, hover: null, focus: null, caret: null, typing: false, note: null, marks: [],
    loading: false, urlTyping: null, act: -1,
  };
}

function PAGE() {
  return {
    html: `<style>.anc{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none}</style>${ANCHORS.map(a => `<div class="anc" id="a-${a}"></div>`).join('')}`,
    path: '/', title: 'Coletor 722',
  };
}
