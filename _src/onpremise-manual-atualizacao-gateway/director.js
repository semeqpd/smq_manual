// Director: the whole presentation is ONE deterministic timeline in virtual
// time (vt, ms). Steps are generators that yield how long to wait; tweens,
// key presses, the camera and the LEDs are pure functions of vt. That is what
// lets the scroll wheel scrub forwards and backwards: seeking back resets the
// world and replays the generators synchronously up to the target time.

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const easeInOut = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = t => 1 - Math.pow(1 - t, 3);
const clamp01 = t => Math.max(0, Math.min(1, t));

class Director {
  constructor(world, ssh, { reset, save, load }) {
    this.w = world; this.ssh = ssh;
    this.resetWorld = reset; this.saveWorld = save; this.loadWorld = load;
    this.checkpoints = [];
    this.barPx = 72;
    this.home = { pos: V(0.25, 1.7, 2.6), target: V(0.2, 0.86, 0) };
    this.stepAt = [];
    this.marks = [];
    this.locks = [];             // [start, end] of every camera move
    this.acts = [];              // when each manual action starts (the arrows stop there)
    this.recording = true;
    this.reset();
    // first pass: run everything once to learn where each step starts and
    // where the scroll wheel may stop
    this.advanceTo(Infinity);
    this.total = this.endAt;
    this.recording = false;
    this.stops = this.buildStops();
    this.navStops = this.buildNavStops();
    this.reset();
  }

  // --- timeline runner ------------------------------------------------------

  reset() {
    this.vt = 0; this.wakeAt = 0; this.done = false; this.endAt = Infinity;
    this.tweens = []; this.pulses = [];
    this.seed = 0x2f6e2b1;
    this.state = { gw: 'on', link: null, linkT: -1e9, linkFrom: null };
    this.camState = { shot: () => this.home, from: null, t0: 0, dur: 0, arc: 0 };
    this.resetWorld();
    this.gen = this.timeline();
  }

  *timeline(from = 0) {
    for (let i = from; i < STEPS.length; i++) {
      // every step starts with none of its manual actions highlighted
      this.state.act = -1;
      this.state.wait = null;
      this.state.reqs = null;
      if (this.recording) {
        this.stepAt[i] = this.vt;
        this.checkpoints[i] = this.checkpoint();
      }
      this.curStep = i;
      yield* STEPS[i].run(this);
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

  // a step boundary has no tween in flight; pending pulses (keys still
  // down) are kept with the key positions saved by the world snapshot
  checkpoint() {
    const c = this.camState;
    return {
      vt: this.vt, seed: this.seed,
      state: JSON.parse(JSON.stringify(this.state)),
      cam: { ...c, from: c.from && { pos: c.from.pos.clone(), target: c.from.target.clone() } },
      pulses: this.pulses.slice(),
      ssh: this.ssh.save(), world: this.saveWorld(),
    };
  }

  restore(i) {
    const k = this.checkpoints[i];
    this.vt = k.vt; this.wakeAt = k.vt; this.done = false;
    this.seed = k.seed;
    this.state = JSON.parse(JSON.stringify(k.state));
    this.camState = { ...k.cam, from: k.cam.from && { pos: k.cam.from.pos.clone(), target: k.cam.from.target.clone() } };
    this.tweens = []; this.pulses = k.pulses.slice();
    this.ssh.load(k.ssh); this.loadWorld(k.world);
    this.gen = this.timeline(i);
  }

  // backwards, or forwards into a later step: restart from that step's
  // checkpoint; within the current step: just run the generators forward
  seek(T) {
    T = Math.max(0, Math.min(T, this.total));
    const i = this.stepIndexAt(T);
    if (T < this.vt || i > this.stepIndexAt(this.vt)) this.restore(i);
    this.advanceTo(T);
  }

  // scroll stops: kind 'line' (terminal line), 'input' (typed), 'screen'
  // (dialog/console frame), 'cam' (camera move ends)
  mark(kind) {
    if (this.recording) this.marks.push({ t: this.vt, kind, step: this.curStep });
  }

  // terminal lines go by groups of 5, but the last 3 lines before an input or
  // before the process ends go one by one
  buildStops() {
    const stops = new Set([...this.stepAt, this.total]);
    let run = [];
    const flush = () => {
      run.forEach((m, i) => { if (i >= run.length - 3 || (i + 1) % 5 === 0) stops.add(m.t); });
      run = [];
    };
    for (const m of this.marks) {
      if (m.kind === 'line' && (!run.length || run[0].step === m.step)) { run.push(m); continue; }
      flush();
      if (m.kind === 'line') run.push(m); else stops.add(m.t);
    }
    flush();
    // a camera move plays whole: no stop in the middle of one
    return [...stops]
      .filter(s => !this.locks.some(([a, b]) => s > a && s < b))
      .sort((a, b) => a - b);
  }

  // arrow stops, one per action of the manual: the start of every action
  // (the panel then highlights the action the next press will play) and the
  // end of every step (all actions ticked). An action that starts with the
  // step adds no stop of its own; a stop inside a camera move moves to where
  // that ends.
  buildNavStops() {
    const end = i => (i + 1 < STEPS.length ? this.stepAt[i + 1] - 1 : this.total);
    const raw = [0, ...STEPS.map((_, i) => end(i))];
    for (const a of this.acts) if (a.t > this.stepAt[a.step] + 300) raw.push(a.t);
    const out = raw.map(t => {
      for (const [a, b] of this.locks) if (t > a && t < b) t = b;
      return t;
    });
    return [...new Set(out)].sort((a, b) => a - b);
  }

  // where an arrow stop leaves the manual: its step, and either the action
  // highlighted there or the end of the step (all actions ticked)
  navInfo(t) {
    const step = this.stepIndexAt(t);
    const end = step + 1 < STEPS.length ? this.stepAt[step + 1] - 1 : this.total;
    if (t >= end - 1) return { step, act: -1, end: true };
    let act = -1;
    for (const a of this.acts) if (a.step === step && a.t <= t + 0.5) act = a.n;
    return { step, act, end: false };
  }

  nextNav(t) { return this.navStops.find(s => s > t + 0.5) ?? this.total; }
  prevNav(t) { let r = 0; for (const s of this.navStops) { if (s < t - 0.5) r = s; else break; } return r; }

  // the camera move the scroll is about to play (or is playing) towards target
  lockAhead(from, to) { return this.locks.find(([a, b]) => b > from && a < to) || null; }

  nextStop(t) { return this.stops.find(s => s > t + 0.5) ?? this.total; }
  prevStop(t) { let r = 0; for (const s of this.stops) { if (s < t - 0.5) r = s; else break; } return r; }

  stepIndexAt(t) {
    let i = 0;
    while (i + 1 < this.stepAt.length && this.stepAt[i + 1] <= t) i++;
    return i;
  }

  // deterministic PRNG (mulberry32), so a replay reproduces the same jitter
  rand() {
    let t = (this.seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  applyTimed() {
    for (const tw of this.tweens.slice()) {
      const t = clamp01((this.vt - tw.t0) / tw.ms);
      tw.fn(tw.ease(t));
      if (t >= 1) this.tweens.splice(this.tweens.indexOf(tw), 1);
    }
    for (const p of this.pulses.slice()) {
      if (this.vt >= p.until) { p.off(); this.pulses.splice(this.pulses.indexOf(p), 1); }
    }
  }

  // --- primitives (generators) ---------------------------------------------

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

  pulse(ms, on, off) { on(); this.pulses.push({ until: this.vt + ms, off }); }

  // --- camera ----------------------------------------------------------------

  camPose(vt) {
    const c = this.camState;
    const s = c.shot();
    let pos = s.pos.clone(), target = s.target.clone();
    if (c.from && vt < c.t0 + c.dur) {
      const e = easeInOut(clamp01((vt - c.t0) / c.dur));
      pos = c.from.pos.clone().lerp(s.pos, e);
      target = c.from.target.clone().lerp(s.target, e);
      if (c.arc) pos.y += Math.sin(Math.PI * e) * c.arc;
    }
    return { pos, target, drift: s.drift };
  }

  // starts a camera move without waiting for it; it plays whole and calm under the scroll (a lock), which frees only at its end
  cam(fn, ms = 1600, arc = 0) {
    const from = ms > 0 ? this.camPose(this.vt) : null;
    this.camState = { shot: fn, from, t0: this.vt, dur: ms, arc };
    if (this.recording && ms > 0) this.locks.push([this.vt, this.vt + ms]);
  }

  *shot(fn, ms = 1600, arc = 0) {
    this.cam(fn, ms, arc);
    yield* this.wait(ms);
    if (ms > 0) this.mark('cam');
  }

  applyCamera() {
    const p = this.camPose(this.vt);
    const a = p.drift ?? p.pos.distanceTo(p.target) * 0.012;
    p.pos.x += Math.sin(this.vt * 0.00031) * a;
    p.pos.y += Math.sin(this.vt * 0.00023 + 1.3) * a * 0.5;
    this.w.camera.position.copy(p.pos);
    this.w.camera.lookAt(p.target);
  }

  // camera framing a screen so it fills the viewport under the top bar
  fill(screen, size, margin = 1.05) {
    return () => {
      const f = this.w.screenFrame(screen, size);
      const cam = this.w.camera;
      const tan = Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2);
      const avail = Math.max(0.5, (window.innerHeight - this.barPx) / window.innerHeight);
      const dH = (f.h * margin / 2) / (tan * avail);
      const dW = (f.w * margin / 2) / (tan * cam.aspect);
      const d = Math.max(dH, dW);
      const up = V(0, 1, 0).transformDirection(screen.matrixWorld);
      const shift = (this.barPx / window.innerHeight) * d * tan;
      const center = f.center.clone().addScaledVector(up, shift);
      return { pos: center.clone().addScaledVector(f.normal, d), target: center, drift: d * 0.002 };
    };
  }

  // --- keyboards and typing ------------------------------------------------------

  pressKeys(kb, ids) {
    const map = this.w.nbKeys, depth = 0.0011;
    for (const id of ids) {
      const k = map[id];
      if (k) this.pulse(95, () => { k.position.y = k.userData.y0 - depth; }, () => { k.position.y = k.userData.y0; });
    }
  }

  *type(term, kb, text, { cps = 15, mask = null, color, jitter = 0.45 } = {}) {
    for (const ch of text) {
      this.pressKeys(kb, keyIdsFor(ch));
      term.write(mask ?? ch, color, undefined, true);
      const base = 1000 / cps;
      yield* this.wait(base * (1 - jitter / 2 + this.rand() * jitter) + (ch === ' ' ? base * 0.4 : 0));
    }
    this.mark('input');
  }

  *enter(term, kb, after = 260) {
    this.pressKeys(kb, ['Enter']);
    term.write('\n');
    yield* this.wait(after);
  }

  // print a block line by line; every non-empty line is a scroll stop
  *out(term, text, lps = 40, color) {
    const lines = text.split('\n');
    for (let i = 0; i < lines.length; i++) {
      term.write(lines[i] + (i < lines.length - 1 ? '\n' : ''), color);
      if (lines[i].length) {
        this.mark('line');
        yield* this.wait(1000 / lps);
      }
    }
  }

  // --- world helpers -------------------------------------------------------------

  laptop(on) { this.ssh.power = on; this.ssh.dirty = true; }

  // manual: the n-th action of the current step's guide is being performed
  act(n) {
    this.state.act = n;
    if (this.recording) this.acts.push({ t: this.vt, step: this.curStep, n });
  }

  // how the notebook reaches the gateway: 'lan' (site network), 'wifi' (the
  // gateway's own access point) or null; the beam fades between them
  link(kind) {
    if (this.state.link === kind) return;
    this.state.linkFrom = this.state.link; this.state.link = kind; this.state.linkT = this.vt;
  }

  // what the gateway is doing, shown by its LEDs: on | busy | boot
  gw(st) { this.state.gw = st; }
}
