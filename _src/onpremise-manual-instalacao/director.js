// Director: the whole presentation is ONE deterministic timeline in virtual
// time (vt, ms). Steps are generators that yield how long to wait; tweens,
// key presses, the camera and the LEDs are pure functions of vt. That is what
// lets the scroll wheel scrub forwards and backwards: seeking back resets the
// world and replays the generators synchronously up to the target time.

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const easeInOut = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = t => 1 - Math.pow(1 - t, 3);
const clamp01 = t => Math.max(0, Math.min(1, t));
const PRE_ENTER = 1700;      // ms between the last typed key and Enter

class Director {
  constructor(world, con, ssh, { reset, save, load }) {
    this.w = world; this.con = con; this.ssh = ssh;
    this.resetWorld = reset; this.saveWorld = save; this.loadWorld = load;
    this.checkpoints = [];
    this.whipSsh = new Whip(ssh);
    this.barPx = 72;
    this.home = { pos: V(0.6, 2.3, 3.4), target: V(0.15, 0.75, -0.1) };
    this.stepAt = [];
    this.marks = [];
    this.locks = [];             // [start, end] of every stick plug/unplug and camera move
    this.blinks = [];            // [start, end] of every blank between two dialogs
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
    this.state = { plugged: {}, nbPlug: {}, dd: null, linkT: -1e9, keys: [] };
    this.curDlg = null; this.keyAt = -1e9; this.typedAt = -1e9; this.maskKeys = false;
    this.camState = { shot: () => this.home, from: null, t0: 0, dur: 0, arc: 0 };
    this.resetWorld();
    this.gen = this.timeline();
  }

  *timeline(from = 0) {
    for (let i = from; i < STEPS.length; i++) {
      // every step starts with none of its manual actions highlighted
      this.state.act = -1;
      this.state.interlude = null;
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
      vt: this.vt, seed: this.seed, logClock,
      state: JSON.parse(JSON.stringify(this.state)),
      curDlg: this.curDlg, keyAt: this.keyAt, typedAt: this.typedAt,
      cam: { ...c, from: c.from && { pos: c.from.pos.clone(), target: c.from.target.clone() } },
      pulses: this.pulses.slice(),
      con: this.con.save(), ssh: this.ssh.save(), world: this.saveWorld(),
    };
  }

  restore(i) {
    const k = this.checkpoints[i];
    this.vt = k.vt; this.wakeAt = k.vt; this.done = false;
    this.seed = k.seed; logClock = k.logClock;
    this.state = JSON.parse(JSON.stringify(k.state));
    this.curDlg = k.curDlg; this.keyAt = k.keyAt; this.typedAt = k.typedAt; this.maskKeys = false;
    this.camState = { ...k.cam, from: k.cam.from && { pos: k.cam.from.pos.clone(), target: k.cam.from.target.clone() } };
    this.tweens = []; this.pulses = k.pulses.slice();
    this.con.load(k.con); this.ssh.load(k.ssh); this.loadWorld(k.world);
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
  // (dialog/console frame), 'cam' (camera or stick move ends)
  mark(kind) {
    if (this.recording) this.marks.push({ t: this.vt, kind, step: this.curStep });
  }

  // factory and host parts (steps < PART2): lines by groups of 5, but the last 3 lines
  // before an input or before the process ends one by one; VM part: 1 by 1
  buildStops() {
    const stops = new Set([...this.stepAt, this.total]);
    let run = [];
    const flush = () => {
      const host = run.length && run[0].step < PART2;
      run.forEach((m, i) => { if (!host || i >= run.length - 3 || (i + 1) % 5 === 0) stops.add(m.t); });
      run = [];
    };
    for (const m of this.marks) {
      if (m.kind === 'line' && (!run.length || run[0].step === m.step)) { run.push(m); continue; }
      flush();
      if (m.kind === 'line') run.push(m); else stops.add(m.t);
    }
    flush();
    // a stick or camera move plays whole: no stop in the middle of one; and
    // never stop on the blank between two dialogs (a camera move often ends
    // right where the blink starts, and the playback would hold it)
    return [...stops]
      .filter(s => !this.locks.some(([a, b]) => s > a && s < b))
      .filter(s => !this.blinks.some(([a, b]) => s >= a && s < b))
      .sort((a, b) => a - b);
  }

  // arrow stops, one per action of the manual: the start of every action
  // (the panel then highlights the action the next press will play) and the
  // end of every step (all actions ticked). An action that starts with the
  // step adds no stop of its own; a stop inside a stick/camera move or a
  // blank between dialogs moves to where that ends.
  buildNavStops() {
    const end = i => (i + 1 < STEPS.length ? this.stepAt[i + 1] - 1 : this.total);
    const raw = [0, ...STEPS.map((_, i) => end(i))];
    for (const a of this.acts) if (a.t > this.stepAt[a.step] + 300) raw.push(a.t);
    const out = raw.map(t => {
      for (const [a, b] of [...this.locks, ...this.blinks]) if (t > a && t < b) t = b;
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

  // the stick move the scroll is about to play (or is playing) towards target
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

  // starts a camera move without waiting for it; like a stick move, it plays
  // whole and calm under the scroll (a lock), which frees only at its end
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

  // camera that keeps a flying stick and its server port both in view: wide
  // while the stick leaves the bench, closing in as it nears the port, so the
  // plug-in itself is seen up close. Sized from the viewport's aspect, so a
  // narrow scene (wide manual panel) pulls further back instead of cutting
  // the server off
  followStick(name, port, view = V(0.1, 0.42, 1)) {
    const dir = view.clone().normalize();
    return () => {
      const cam = this.w.camera;
      const s = this.w.sticks[name].position;
      const p = (port === 'nb' ? this.w.nbPorts[0] : this.w.ports[port]).getWorldPosition(V(0, 0, 0));
      const center = s.clone().lerp(p, 0.5);
      center.y += 0.03;
      const tanV = Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2);
      const avail = Math.max(0.5, (window.innerHeight - this.barPx) / window.innerHeight);
      const halfW = Math.hypot(s.x - p.x, s.z - p.z) / 2 + 0.22;
      const halfH = Math.abs(s.y - p.y) / 2 + 0.14;
      const d = Math.max(halfW / (tanV * cam.aspect), halfH / (tanV * avail), 0.55);
      return { pos: center.clone().addScaledVector(dir, d), target: center, drift: 0.003 };
    };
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

  // every key press (and mouse click) also goes to the key strip under the
  // manual (main.js): the last ones, with the time they happened
  logInput(e) {
    const k = this.state.keys;
    k.push({ t: Math.round(this.vt), ...e });
    if (k.length > 40) k.splice(0, k.length - 40);
  }

  pressKeys(kb, ids) {
    this.logInput({ k: ids, m: this.maskKeys ? 1 : 0 });
    const map = kb === 'nb' ? this.w.nbKeys : this.w.keys;
    const depth = kb === 'nb' ? 0.0011 : 0.0045;
    for (const id of ids) {
      const k = map[id];
      if (k) this.pulse(95, () => { k.position.y = k.userData.y0 - depth; }, () => { k.position.y = k.userData.y0; });
    }
  }

  // a key on an open whiptail dialog frames the element being chosen in
  // amber; Enter holds the frame a moment so the choice is readable
  *key(kb, id, after = 180) {
    this.pressKeys(kb, [id]);
    this.keyAt = this.vt;
    if (this.curDlg) {
      this.dlg(this.curDlg, false);
      if (id === 'Enter') yield* this.wait(450);
    }
    yield* this.wait(after);
  }

  // a command is typed after a short pause (the time to find it in the
  // manual), and Enter waits PRE_ENTER after the last key, so it can be read
  // (or copied) before it runs
  *type(term, kb, text, { cps = 15, mask = null, color, jitter = 0.45, pre = 650 } = {}) {
    if (pre) yield* this.wait(pre);
    this.maskKeys = mask != null;
    for (const ch of text) {
      this.pressKeys(kb, keyIdsFor(ch));
      term.write(mask ?? ch, color, undefined, true);
      const base = 1000 / cps;
      yield* this.wait(base * (1 - jitter / 2 + this.rand() * jitter) + (ch === ' ' ? base * 0.4 : 0));
    }
    this.maskKeys = false;
    this.typed();
    this.mark('input');
  }

  // typing ended now (D.type, page fields, the address bar)
  typed() { this.typedAt = this.vt; }

  // the pause still owed before Enter after typing: PRE_ENTER in all
  *preEnter() {
    const since = this.vt - this.typedAt;
    if (since < PRE_ENTER) yield* this.wait(PRE_ENTER - since);
    this.typedAt = -1e9;
  }

  *enter(term, kb, after = 260) {
    yield* this.preEnter();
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

  // --- whiptail on the SSH terminal -------------------------------------------

  dlg(d, mark = true) {
    const hl = this.vt - this.keyAt < 400;
    this.curDlg = { ...d, hl: false };
    this.whipSsh.draw({ ...d, hl });
    if (mark) this.mark('screen');
  }

  // whiptail leaves the alternate screen between dialogs, so the shell shows
  // for a moment (as in the recording); the no-stutter build keeps the last
  // dialog up instead, and only drops it when the wizard hands over to the shell
  *flash(ms = 160, { exit = false } = {}) {
    if (exit || !NO_STUTTER) {
      this.whipSsh.close();
      this.curDlg = null;
      if (this.recording) this.blinks.push([this.vt, this.vt + ms]);
    }
    yield* this.wait(ms);
  }

  *gauge(title, phases) {
    for (const p of phases) {
      const steps = p.t1 - p.t0;
      for (let i = 0; i <= steps; i++) {
        const sec = p.t0 + i;
        const pct = typeof p.pct === 'function' ? p.pct(i / (steps || 1)) : p.pct;
        const txt = typeof p.text === 'function' ? p.text(pct) : p.text;
        this.dlg({ kind: 'gauge', title, text: `${txt}  [${Math.floor(sec / 60)}m${String(sec % 60).padStart(2, '0')}s]`, pct }, i === 0);
        yield* this.wait(p.ms / (steps + 1));
      }
    }
  }

  // --- world helpers -------------------------------------------------------------

  // where a plugged stick sits: a server port (0, 1), or 'nb', the port on
  // the notebook's right side. The stick's local +x points out of the port
  portPose(i) {
    const w = this.w;
    const st = w.sticks.host.userData;
    const depth = st.plugLen * 0.92;
    if (i === 'nb') {
      const p = w.nbPorts[0].getWorldPosition(V(0, 0, 0));
      return { pos: V(p.x - depth - st.plugTipX, p.y, p.z), quat: new THREE.Quaternion() };
    }
    const p = w.ports[i].getWorldPosition(V(0, 0, 0));
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -Math.PI / 2, 0));
    return { pos: V(p.x, p.y, p.z - depth - st.plugTipX), quat: q };
  }

  *stickTo(name, port, ms = 2600) {
    const s = this.w.sticks[name];
    const from = { pos: s.position.clone(), quat: s.quaternion.clone() };
    const to = this.portPose(port);
    const t0 = this.vt;
    const pre = to.pos.clone().addScaledVector(V(1, 0, 0).applyQuaternion(to.quat), 0.13);
    // a short hop (bench to notebook) arcs lower than the trip to the server
    const lift = Math.min(0.42, from.pos.distanceTo(pre) * 0.5);
    const mid = from.pos.clone().lerp(pre, 0.5).add(V(0, lift, lift * 0.36));
    const curve = new THREE.CatmullRomCurve3([from.pos, from.pos.clone().add(V(0, Math.min(0.12, lift * 0.6), 0)), mid, pre]);
    yield* this.tween(ms * 0.74, t => {
      s.position.copy(curve.getPoint(t));
      s.quaternion.copy(from.quat).slerp(to.quat, easeInOut(clamp01(t * 1.15)));
      s.rotateX(Math.sin(Math.PI * t) * 0.6);
    });
    yield* this.tween(ms * 0.26, t => { s.position.copy(pre).lerp(to.pos, t); s.quaternion.copy(to.quat); }, easeOut);
    if (port === 'nb') this.state.nbPlug[name] = true; else this.state.plugged[name] = true;
    if (this.recording) this.locks.push([t0, this.vt]);
    this.mark('cam');
  }

  *stickBack(name, ms = 2400) {
    const s = this.w.sticks[name];
    const rest = this.w.stickRest[name];
    const restQ = new THREE.Quaternion().setFromEuler(rest.rot);
    const from = { pos: s.position.clone(), quat: s.quaternion.clone() };
    const out = from.pos.clone().addScaledVector(V(1, 0, 0).applyQuaternion(from.quat), 0.13);
    const t0 = this.vt;
    this.state.plugged[name] = false;
    this.state.nbPlug[name] = false;
    yield* this.tween(ms * 0.22, t => s.position.copy(from.pos).lerp(out, t), easeOut);
    const lift = Math.min(0.42, out.distanceTo(rest.pos) * 0.5);
    const mid = out.clone().lerp(rest.pos, 0.5).add(V(0, lift, lift * 0.36));
    const curve = new THREE.CatmullRomCurve3([out, mid, rest.pos.clone().add(V(0, Math.min(0.1, lift * 0.5), 0)), rest.pos]);
    yield* this.tween(ms * 0.78, t => {
      s.position.copy(curve.getPoint(t));
      s.quaternion.copy(from.quat).slerp(restQ, easeInOut(t));
    });
    if (this.recording) this.locks.push([t0, this.vt]);
    this.mark('cam');
  }

  power(on) {
    this.state.power = on;
    const b = this.w.powerBtn;
    if (on) this.pulse(160, () => { b.position.z = 0.0015; }, () => { b.position.z = 0.003; });
  }

  monitor(on) {
    this.con.power = on; this.con.dirty = true;
    this.w.monLed.material.color.set(on ? 0x2f8cff : 0x331d00);
  }

  laptop(on) { this.ssh.power = on; this.ssh.dirty = true; }

  // manual: the n-th action of the current step's guide is being performed
  act(n) {
    this.state.act = n;
    if (this.recording) this.acts.push({ t: this.vt, step: this.curStep, n });
  }

  link(on) { if (this.state.link !== on) { this.state.link = on; this.state.linkT = this.vt; } }
  busy(on) { this.state.busy = on; }
  net(on) { this.state.net = on; }
}
