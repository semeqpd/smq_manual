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
  handLow: { tx: 5, ty: 9, tz: 0, az: 0.5, el: 0.14, dist: 70 },
  hand: { tx: 5, ty: 33, tz: 0, az: 0.55, el: 0.12, dist: 64 },
  handBack: { tx: 4, ty: 31, tz: -3, az: 2.45, el: 0.2, dist: 60 },
  press: { tx: 2.5, ty: 31.5, tz: 3, az: 0.12, el: 0.08, dist: 38 },
  held: { tx: 3, ty: 37, tz: 0, az: 0.15, el: 0.06, dist: 66 },
};
// what the screen of the collector shows when the camera is right in front of it
CAM.screen = { tx: 0, ty: 0, tz: 0, az: 0, el: 0, dist: 17.5, onScreen: 1 };

// the values at the start of the manual
const K0 = { case: 0, bat: 0, plug: 0, hold: 0, thumb: 0, press: 0, power: 0, boot: 0, login: 0, onScreen: 0, ...CAM.over };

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

// a box on an item of the collector (the pointer is not shown)
function* box(D, id, title, text, o = {}) {
  yield* D.note(id ? '#a-' + id : null, title, text, { point: false, reveal: false, ...o });
}

const ANCHORS = ['col', 'screen', 'keys', 'pwr', 'led', 'top', 'chan', 'plug', 'cable', 'sensor', 'coil', 'case', 'strap', 'door', 'bat', 'hand', 'thumb'];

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
