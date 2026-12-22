// Director: the manual is ONE deterministic timeline in virtual time (vt, ms).
// Steps are generators that yield how long to wait and change the state D.s
// (a plain object: the page on screen, the pointer, the scroll...). The screen
// is a pure function of D.s, so seeking back restores the state saved at the
// start of a step and replays its generator synchronously up to the target time.

class Director {
  constructor(steps, init) {
    this.steps = steps;
    this.init = init;
    this.stepAt = [];
    this.acts = [];          // when each action of the guide starts
    this.checkpoints = [];
    this.recording = true;
    this.reset();
    this.advanceTo(Infinity);  // first pass: where every step and action starts
    this.total = this.endAt;
    this.recording = false;
    this.navStops = this.buildNavStops();
    this.reset();
  }

  reset() {
    this.vt = 0; this.wakeAt = 0; this.done = false; this.endAt = Infinity;
    this.tweens = [];
    this.s = clone(this.init);
    this.gen = this.timeline();
  }

  *timeline(from = 0) {
    for (let i = from; i < this.steps.length; i++) {
      this.s.act = -1;
      if (this.recording) { this.stepAt[i] = this.vt; this.checkpoints[i] = { vt: this.vt, s: clone(this.s) }; }
      this.curStep = i;
      yield* this.steps[i].run(this);
    }
  }

  advanceTo(T) {
    while (!this.done && this.wakeAt <= T) {
      this.vt = this.wakeAt;
      this.applyTimed();
      const r = this.gen.next();
      if (r.done) { this.done = true; this.endAt = this.vt; break; }
      this.wakeAt = this.vt + r.value;
    }
    if (!this.done) this.vt = Math.max(this.vt, T);
    this.applyTimed();
  }

  restore(i) {
    const k = this.checkpoints[i];
    this.vt = k.vt; this.wakeAt = k.vt; this.done = false;
    this.s = clone(k.s);
    this.tweens = [];
    this.gen = this.timeline(i);
  }

  // backwards, or forwards into a later step: restart from that step's
  // checkpoint; within the current step: just run forward
  seek(T) {
    T = Math.max(0, Math.min(T, this.total));
    const i = this.stepIndexAt(T);
    if (T < this.vt || i > this.stepIndexAt(this.vt)) this.restore(i);
    this.advanceTo(T);
  }

  stepIndexAt(t) {
    let i = 0;
    while (i + 1 < this.stepAt.length && this.stepAt[i + 1] <= t) i++;
    return i;
  }

  stepEnd(i) { return i + 1 < this.steps.length ? this.stepAt[i + 1] - 1 : this.total; }

  // the stops of ← →, Pausa and the parts: every explanation box, once it
  // is fully shown, the start and the end of the manual
  buildNavStops() {
    const raw = [0, this.total, ...this.acts.map(a => a.t)];
    return [...new Set(raw)].sort((a, b) => a - b);
  }

  navInfo(t) {
    const step = this.stepIndexAt(t);
    if (t >= this.stepEnd(step) - 1) return { step, act: -1, end: true };
    let act = -1;
    for (const a of this.acts) if (a.step === step && a.t <= t + 0.5) act = a.n;
    return { step, act, end: false };
  }

  nextNav(t) { return this.navStops.find(s => s > t + 0.5) ?? this.total; }
  // the box before the one on screen (not the start of the same box)
  prevNav(t) {
    let cur = -1;
    this.navStops.forEach((s, k) => { if (s <= t + 0.5) cur = k; });
    return cur > 0 ? this.navStops[cur - 1] : 0;
  }

  actAt(step, n) {
    const a = this.acts.find(a => a.step === step && a.n === n);
    return a ? a.t : this.stepAt[step];
  }

  applyTimed() {
    for (const tw of this.tweens.slice()) {
      const t = clamp01((this.vt - tw.t0) / tw.ms);
      tw.fn(tw.ease(t));
      if (t >= 1) this.tweens.splice(this.tweens.indexOf(tw), 1);
    }
  }

  // --- primitives ---------------------------------------------------------------------

  *wait(ms) { if (ms > 0) yield ms; }

  *tween(ms, fn, ease = easeInOut) {
    if (ms <= 0) { fn(1); return; }
    const tw = { t0: this.vt, ms, fn, ease };
    this.tweens.push(tw);
    fn(ease(0));
    yield ms;
    const i = this.tweens.indexOf(tw);
    if (i >= 0) { this.tweens.splice(i, 1); fn(1); }
  }

  // the guide highlights its n-th action
  // lead: the stop is that much later (the box has faded in by then)
  act(n, lead = 0) {
    this.s.act = n;
    if (this.recording) this.acts.push({ t: this.vt + lead, step: this.curStep, n });
  }

  // --- explanation boxes --------------------------------------------------------------

  // a box that explains an item of the page (sel; null: a box at the top of
  // the page). It stays until the next box or unnote(). o.n: the number of the
  // item, which stays on it (s.marks); o.kind: 'warn', 'tip', 'ok'; o.point:
  // false keeps the pointer still. Every box is a stop of ← → and of Pausa.
  *note(sel, title, text = '', o = {}) {
    if (sel && o.reveal !== false) yield* this.reveal(sel);
    if (sel && o.point !== false) {
      // a tiny item (an icon, a symbol of a chart): the pointer rests beside it, so it is seen
      const r = SCREEN.rect(this.s, sel), tiny = r && r.width < 24 && r.height < 24;
      yield* this.move(sel, { ax: o.ax ?? (tiny ? 1.25 : 0.82), ay: o.ay ?? (tiny ? 1.35 : 0.78) });
    }
    this.act(this.s.act + 1, 260);
    this.s.note = { sel, title, text, kind: o.kind || '', n: o.n || 0, side: o.side || '', t0: this.vt };
    if (o.n && sel) this.s.marks = [...(this.s.marks || []).filter(m => m.n !== o.n), { sel, n: o.n }];
    const chars = title.length + [].concat(text).join(' ').length;
    yield* this.wait(o.ms ?? Math.max(2200, Math.min(7000, 1200 + chars * 44)));
  }

  unnote() { this.s.note = null; }
  clearNotes() { this.s.note = null; this.s.marks = []; }

  // --- the pointer --------------------------------------------------------------------

  // where a target is on the screen: a selector inside the portal (ax, ay:
  // the point inside its box, 0..1), a selector of the browser frame
  // ('@chrome .addr'), or {x, y}
  where(target, ax = 0.5, ay = 0.5) {
    if (typeof target !== 'string') return target;
    return SCREEN.pos(this.s, target, ax, ay);
  }

  *move(target, { ax = 0.5, ay = 0.5, ms } = {}) {
    const to = this.where(target, ax, ay);
    const c = this.s.cur, from = { x: c.x, y: c.y };
    const dist = Math.hypot(to.x - from.x, to.y - from.y);
    if (dist < 1) return;
    const dur = ms ?? Math.max(320, Math.min(1050, 260 + dist * 0.62));
    // a slight arc, as a hand moves a mouse
    const bow = Math.min(40, dist * 0.08) * (to.x >= from.x ? 1 : -1);
    yield* this.tween(dur, e => {
      c.x = from.x + (to.x - from.x) * e;
      c.y = from.y + (to.y - from.y) * e - Math.sin(Math.PI * e) * bow * 0.6;
    });
  }

  // move, press, release; hover follows the pointer onto the target
  *click(target, opts = {}) {
    yield* this.move(target, opts);
    if (opts.hover !== false && typeof target === 'string') this.s.hover = target;
    yield* this.wait(opts.before ?? 140);
    this.s.cur.down = true;
    yield* this.wait(110);
    this.s.cur.down = false;
    this.s.cur.clicks = (this.s.cur.clicks || 0) + 1;
    this.s.cur.clickAt = this.vt;
    yield* this.wait(opts.after ?? 220);
  }

  *hover(target, opts = {}) {
    yield* this.move(target, opts);
    this.s.hover = target;
  }

  // text typed into the state: set(str) writes what has been typed so far
  *type(set, text, { cps = 13, jitter = 0.45, from = '' } = {}) {
    let typed = from;
    const base = 1000 / cps;
    let seed = text.length * 7919;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (const ch of text) {
      typed += ch;
      set(typed);
      yield* this.wait(base * (1 - jitter / 2 + rnd() * jitter) + (ch === ' ' ? base * 0.4 : 0));
    }
  }

  // the page scrolls as with the mouse wheel
  *scroll(y, ms) {
    const from = this.s.scroll || 0;
    const to = Math.max(0, Math.min(y, SCREEN.maxScroll(this.s)));
    if (Math.abs(to - from) < 1) return;
    yield* this.tween(ms ?? Math.max(450, Math.min(1400, Math.abs(to - from) * 1.6)), e => { this.s.scroll = from + (to - from) * e; }, easeOut);
    yield* this.wait(150);
  }

  // a box of the page that scrolls by itself (sel: the box); y: 'end' for its end
  *scrollIn(sel, y, ms) {
    const inner = this.s.inner || (this.s.inner = {});
    const from = inner[sel] || 0;
    const max = SCREEN.innerMax(this.s, sel);
    const to = Math.max(0, Math.min(y === 'end' ? max : y, max));
    if (Math.abs(to - from) < 1) return;
    yield* this.tween(ms ?? Math.max(450, Math.min(1200, Math.abs(to - from) * 1.6)), e => { this.s.inner[sel] = from + (to - from) * e; }, easeOut);
    yield* this.wait(150);
  }

  // scroll a box (see scrollIn) only when the target is not wholly in it
  *revealIn(box, sel, { margin = 30 } = {}) {
    const b = SCREEN.rect(this.s, box), r = SCREEN.rect(this.s, sel);
    if (!b || !r) return;
    const cur = (this.s.inner || {})[box] || 0;
    if (r.bottom > b.bottom - margin) yield* this.scrollIn(box, cur + (r.bottom - b.bottom) + margin);
    else if (r.top < b.top + margin) yield* this.scrollIn(box, cur - (b.top + margin - r.top) - 40);
  }

  // the same, sideways
  *scrollInX(sel, x, ms) {
    const inner = this.s.innerX || (this.s.innerX = {});
    const from = inner[sel] || 0;
    const to = Math.max(0, Math.min(x, SCREEN.innerMaxX(this.s, sel)));
    if (Math.abs(to - from) < 1) return;
    yield* this.tween(ms ?? Math.max(450, Math.min(1200, Math.abs(to - from) * 1.6)), e => { this.s.innerX[sel] = from + (to - from) * e; }, easeOut);
    yield* this.wait(150);
  }

  // scroll only when the target is not wholly in view: first the boxes that
  // scroll by themselves around it (a modal, a table), then the page
  *reveal(sel, { margin = 40 } = {}) {
    for (const b of SCREEN.scrollers(this.s, sel)) {
      const r = SCREEN.rect(this.s, sel), c = SCREEN.rect(this.s, b.key);
      if (!r || !c) continue;
      if (b.y) {
        // the footer of the page may cover the bottom of the box
        const cb = Math.min(c.bottom, SCREEN.coverTop(this.s, sel)), c2 = { top: c.top, bottom: cb, height: cb - c.top };
        const m = Math.max(0, Math.min(24, (c2.height - r.height) / 2)), cur = (this.s.inner || {})[b.key] || 0;
        if (r.bottom > c2.bottom - m) yield* this.scrollIn(b.key, cur + Math.min(r.bottom - c2.bottom + m, r.top - c.top - m));
        else if (r.top < c.top + m) yield* this.scrollIn(b.key, cur - (c.top + m - r.top));
      }
      if (b.x) {
        const r2 = SCREEN.rect(this.s, sel);
        const m = Math.max(0, Math.min(24, (c.width - r2.width) / 2)), cur = (this.s.innerX || {})[b.key] || 0;
        if (r2.right > c.right - m) yield* this.scrollInX(b.key, cur + Math.min(r2.right - c.right + m, r2.left - c.left - m));
        else if (r2.left < c.left + m) yield* this.scrollInX(b.key, cur - (c.left + m - r2.left));
      }
    }
    const r = SCREEN.rect(this.s, sel);
    if (!r) return;
    const view = SCREEN.viewH();
    const top = r.top, bot = r.bottom;
    const s = this.s.scroll || 0;
    if (top >= SCREEN.headerH() + 10 && bot <= view - 10) return;
    const want = bot > view - 10 ? s + (bot - view) + margin : s - (SCREEN.headerH() + margin - top);
    yield* this.scroll(want);
  }
}
