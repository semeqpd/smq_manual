// three.js world: bench (notebook + two sticks) and server desk (tower,
// monitor, keyboard). Everything is procedural; the screens are CanvasTextures
// fed by the Term instances.

const C = {
  bg: 0x0c113d, floor: 0x0a0f33, desk: 0x1a2153, deskEdge: 0x2c3672, metal: 0xb8bfcc,
  dark: 0x15171d, darker: 0x0b0c10, amber: 0xf2b944, blue: 0x4f8bff, green: 0x22c55e, red: 0xe0262f,
};

function roundedBox(w, h, d, r = 0.004, seg = 3) {
  r = Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4);
  const s = new THREE.Shape();
  const x = -w / 2 + r, y = -h / 2 + r, ww = w - 2 * r, hh = h - 2 * r;
  s.moveTo(x, y); s.lineTo(x + ww, y); s.lineTo(x + ww, y + hh); s.lineTo(x, y + hh); s.lineTo(x, y);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: seg, curveSegments: 4 });
  g.translate(0, 0, -(d - 2 * r) / 2);
  g.computeVertexNormals();
  return g;
}

const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.1, ...o });

function mesh(geo, material, { pos, rot, shadow = true, receive = true } = {}) {
  const m = new THREE.Mesh(geo, material);
  if (pos) m.position.set(...pos);
  if (rot) m.rotation.set(...rot);
  m.castShadow = shadow; m.receiveShadow = receive;
  return m;
}

function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  t.anisotropy = 8;
  return t;
}

// soft studio environment for reflections (stand-in for RoomEnvironment)
function buildEnvironment(renderer) {
  const env = new THREE.Scene();
  const room = new THREE.Mesh(new THREE.BoxGeometry(12, 6, 12), new THREE.MeshBasicMaterial({ color: 0x141a46, side: THREE.BackSide }));
  env.add(room);
  const panel = (w, h, color, pos, rot) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
    m.position.set(...pos); m.rotation.set(...rot); env.add(m);
  };
  panel(5, 1.2, 0xdfe6ff, [0, 2.9, 0], [Math.PI / 2, 0, 0]);
  panel(2.5, 1.5, 0xffd38a, [-5.9, 1.5, 1], [0, Math.PI / 2, 0]);
  panel(3, 1.5, 0x8fb1ff, [5.9, 1.8, -1], [0, -Math.PI / 2, 0]);
  panel(4, 1, 0xffffff, [0, 1.6, -5.9], [0, 0, 0]);
  const pm = new THREE.PMREMGenerator(renderer);
  const rt = pm.fromScene(env, 0.04);
  pm.dispose();
  return rt.texture;
}

// generic keyboard: rows of key widths (units), returns group + key map
function buildKeyboard({ unit, depthUnit, keyH, gap, rows, color, keyColor, base = true, baseColor }) {
  const g = new THREE.Group();
  const keys = {};
  let totalW = 0;
  rows.forEach(r => { totalW = Math.max(totalW, r.reduce((a, k) => a + (k[1] || 1), 0)); });
  const W = totalW * unit, D = rows.length * depthUnit;
  if (base) g.add(mesh(roundedBox(W + unit * 0.6, keyH * 1.4, D + depthUnit * 0.6, keyH * 0.5), mat(baseColor ?? color, { roughness: 0.5, metalness: 0.3 }), { pos: [0, keyH * 0.7, 0] }));
  const kmat = mat(keyColor, { roughness: 0.55, metalness: 0.05 });
  const geoCache = {};
  rows.forEach((r, ri) => {
    let x = -W / 2;
    const z = -D / 2 + (ri + 0.5) * depthUnit;
    r.forEach(([id, wu = 1]) => {
      const w = wu * unit;
      if (id !== null) {
        const key = `${w.toFixed(4)}`;
        geoCache[key] ||= roundedBox(w - gap, keyH, depthUnit - gap, Math.min(0.0025, keyH * 0.4), 2);
        const k = mesh(geoCache[key], kmat, { pos: [x + w / 2, keyH * (base ? 1.6 : 0.5), z] });
        k.userData.y0 = k.position.y;
        g.add(k);
        if (id) keys[id] = k;
      }
      x += w;
    });
  });
  return { group: g, keys, width: W, depth: D };
}

const FULL_ROWS = [
  [['Escape'], [null, 0.6], ['F1'], ['F2'], ['F3'], ['F4'], [null, 0.4], ['F5'], ['F6'], ['F7'], ['F8'], [null, 0.4], ['F9'], ['F10'], ['F11'], ['F12'], [null, 0.4], [''], [''], [''], [null, 0.3], [null, 4]],
  [['`'], ['1'], ['2'], ['3'], ['4'], ['5'], ['6'], ['7'], ['8'], ['9'], ['0'], ['-'], ['='], ['Backspace', 2], [null, 0.4], [''], [''], [''], [null, 0.3], [''], [''], [''], ['']],
  [['Tab', 1.5], ['q'], ['w'], ['e'], ['r'], ['t'], ['y'], ['u'], ['i'], ['o'], ['p'], ['['], [']'], ['\\', 1.5], [null, 0.4], [''], [''], [''], [null, 0.3], [''], [''], [''], ['', 1]],
  [['Caps', 1.8], ['a'], ['s'], ['d'], ['f'], ['g'], ['h'], ['j'], ['k'], ['l'], [';'], ["'"], ['Enter', 2.2], [null, 3.7], [''], [''], [''], ['']],
  [['Shift', 2.3], ['z'], ['x'], ['c'], ['v'], ['b'], ['n'], ['m'], [','], ['.'], ['/'], ['RShift', 2.7], [null, 1.4], ['Up'], [null, 1.4], [''], [''], [''], ['']],
  [['Ctrl', 1.3], [''], ['Alt', 1.3], [' ', 6.4], ['AltGr', 1.3], [''], ['', 1.2], ['RCtrl', 1.3], [null, 0.4], ['Left'], ['Down'], ['Right'], [null, 0.3], ['', 2], ['']],
];

const LAPTOP_ROWS = [
  [['Escape'], ['F1'], ['F2'], ['F3'], ['F4'], ['F5'], ['F6'], ['F7'], ['F8'], ['F9'], ['F10'], ['F11'], ['F12'], ['Del', 1.6]],
  [['`'], ['1'], ['2'], ['3'], ['4'], ['5'], ['6'], ['7'], ['8'], ['9'], ['0'], ['-'], ['='], ['Backspace', 1.6]],
  [['Tab', 1.3], ['q'], ['w'], ['e'], ['r'], ['t'], ['y'], ['u'], ['i'], ['o'], ['p'], ['['], [']'], ['\\', 1.3]],
  [['Caps', 1.6], ['a'], ['s'], ['d'], ['f'], ['g'], ['h'], ['j'], ['k'], ['l'], [';'], ["'"], ['Enter', 2]],
  [['Shift', 2.1], ['z'], ['x'], ['c'], ['v'], ['b'], ['n'], ['m'], [','], ['.'], ['/'], ['RShift', 2.5]],
  [['Ctrl', 1.2], ['Fn'], [''], ['Alt'], [' ', 5.4], ['AltGr'], [''], ['Left'], ['Up', 1], ['Down'], ['Right']],
];

const SHIFTED = { '~': '`', '!': '1', '@': '2', '#': '3', '$': '4', '%': '5', '^': '6', '&': '7', '*': '8', '(': '9', ')': '0', '_': '-', '+': '=', '{': '[', '}': ']', '|': '\\', ':': ';', '"': "'", '<': ',', '>': '.', '?': '/' };

function keyIdsFor(ch) {
  if (ch === '\n') return ['Enter'];
  if (SHIFTED[ch]) return ['Shift', SHIFTED[ch]];
  if (/[A-Z]/.test(ch)) return ['Shift', ch.toLowerCase()];
  return [ch];
}

class World {
  constructor(canvas) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(C.bg);
    this.scene.fog = new THREE.Fog(C.bg, 5, 13);
    this.scene.environment = buildEnvironment(this.renderer);
    this.camera = new THREE.PerspectiveCamera(36, 1, 0.01, 60);
    this.anim = [];               // per-frame callbacks
    this.buildLights();
    this.buildFloor();
    this.buildBench();
    this.buildServerDesk();
    this.buildLink();
    this.resize();
  }

  buildLights() {
    const s = this.scene;
    s.add(new THREE.HemisphereLight(0x9db4ff, 0x0c113d, 0.55));
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(-2.5, 5, 3.5);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    Object.assign(key.shadow.camera, { left: -3.5, right: 3.5, top: 3, bottom: -3, near: 0.5, far: 14 });
    key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
    s.add(key);
    const rim = new THREE.PointLight(0xf2b944, 2.2, 6, 2);
    rim.position.set(3.2, 2.4, -2.2);
    s.add(rim);
    const fill = new THREE.PointLight(0x4f8bff, 4, 7, 2);
    fill.position.set(-2.8, 1.8, -1.4);
    s.add(fill);
  }

  buildFloor() {
    const tex = canvasTex(1024, 1024, (x, w, h) => {
      const gr = x.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w / 2);
      gr.addColorStop(0, '#1b245e'); gr.addColorStop(0.55, '#111850'); gr.addColorStop(1, '#0c113d');
      x.fillStyle = gr; x.fillRect(0, 0, w, h);
    });
    const floor = mesh(new THREE.CircleGeometry(9, 64), mat(0xffffff, { map: tex, roughness: 0.85, metalness: 0.05 }), { rot: [-Math.PI / 2, 0, 0], shadow: false });
    this.scene.add(floor);
    const grid = new THREE.GridHelper(18, 72, 0x2c3672, 0x1a2260);
    grid.material.transparent = true; grid.material.opacity = 0.35; grid.position.y = 0.001;
    this.scene.add(grid);
  }

  buildDesk(cx, cz, w, d) {
    const g = new THREE.Group();
    g.position.set(cx, 0, cz);
    const top = mesh(roundedBox(w, 0.035, d, 0.008), mat(C.desk, { roughness: 0.45, metalness: 0.15 }), { pos: [0, 0.7325, 0] });
    g.add(top);
    const edge = mesh(new THREE.BoxGeometry(w - 0.01, 0.004, 0.006), mat(C.amber, { emissive: C.amber, emissiveIntensity: 0.25 }), { pos: [0, 0.73, d / 2 - 0.002], shadow: false });
    g.add(edge);
    const legM = mat(0x2a2f45, { metalness: 0.7, roughness: 0.35 });
    for (const sx of [-1, 1]) {
      const leg = mesh(new THREE.BoxGeometry(0.04, 0.715, d - 0.12), legM, { pos: [sx * (w / 2 - 0.06), 0.3575, 0] });
      g.add(leg);
    }
    this.scene.add(g);
    return g;
  }

  buildBench() {
    this.bench = this.buildDesk(-1.35, 0, 1.25, 0.72);
    const Y = 0.75;
    // notebook
    const nb = new THREE.Group();
    nb.position.set(-1.5, Y, 0.02);
    const shell = mat(0x2b2f3a, { metalness: 0.75, roughness: 0.32 });
    const base = mesh(roundedBox(0.36, 0.016, 0.25, 0.006), shell, { pos: [0, 0.008, 0] });
    nb.add(base);
    const kb = buildKeyboard({ unit: 0.0215, depthUnit: 0.0185, keyH: 0.0016, gap: 0.0026, rows: LAPTOP_ROWS, keyColor: 0x101216, base: false });
    kb.group.position.set(0, 0.0162, -0.03);
    nb.add(kb.group);
    this.nbKeys = kb.keys;
    nb.add(mesh(roundedBox(0.11, 0.0012, 0.065, 0.004), mat(0x23262f, { metalness: 0.6, roughness: 0.25 }), { pos: [0, 0.0164, 0.083] }));
    // lid pivots on the hinge at the back edge
    const lid = new THREE.Group();
    lid.position.set(0, 0.016, -0.122);
    lid.rotation.x = -0.32;
    const lidShell = mesh(roundedBox(0.36, 0.24, 0.008, 0.005), shell, { pos: [0, 0.12, -0.004] });
    lid.add(lidShell);
    const bezel = mesh(new THREE.PlaneGeometry(0.348, 0.228), mat(0x07080b, { roughness: 0.2, metalness: 0.2 }), { pos: [0, 0.12, 0.0002], shadow: false });
    lid.add(bezel);
    const sw = 0.332, sh = sw * NB_H / NB_W;
    this.nbScreen = mesh(new THREE.PlaneGeometry(sw, sh), null, { pos: [0, 0.125, 0.0006], shadow: false, receive: false });
    lid.add(this.nbScreen);
    this.nbScreenSize = [sw, sh];
    nb.add(lid);
    this.notebook = nb;
    this.scene.add(nb);
    // screen glow on the desk
    this.nbGlow = new THREE.PointLight(0x9fb4ff, 0, 0.9, 2);
    this.nbGlow.position.set(0, 0.16, 0.0);
    nb.add(this.nbGlow);
    // USB port on the right side of the base, facing the sticks (the factory
    // part writes both sticks here)
    const nbPort = new THREE.Group();
    nbPort.position.set(0.1806, 0.0085, 0.03);
    nbPort.rotation.y = Math.PI / 2;
    nbPort.add(mesh(new THREE.PlaneGeometry(0.0205, 0.0075), new THREE.MeshStandardMaterial({ color: 0x9aa2b1, metalness: 1, roughness: 0.3 }), { shadow: false }));
    nbPort.add(mesh(new THREE.PlaneGeometry(0.0185, 0.0055), new THREE.MeshBasicMaterial({ color: 0x050507 }), { pos: [0, 0, 0.0002], shadow: false }));
    nb.add(nbPort);
    this.nbPorts = [nbPort];

    // the two sticks: green = host installer, red = VM installer
    this.sticks = {
      host: this.buildStick(C.green),
      vm: this.buildStick(C.red),
    };
    this.stickRest = {
      host: { pos: new THREE.Vector3(-1.03, Y + 0.0059, 0.13), rot: new THREE.Euler(0, 0.35, 0) },
      vm: { pos: new THREE.Vector3(-0.96, Y + 0.0059, -0.03), rot: new THREE.Euler(0, 0.2, 0) },
    };
    for (const k of ['host', 'vm']) {
      const s = this.sticks[k];
      s.position.copy(this.stickRest[k].pos); s.rotation.copy(this.stickRest[k].rot);
      this.scene.add(s);
    }
  }

  // "blade" stick: black glossy top over a coloured base shell, plastic
  // connector with two square windows, lanyard hole in the base at the rear.
  // Lies along +x; the plug points to -x.
  buildStick(color) {
    const g = new THREE.Group();
    const K = 1.6;
    const L = 0.0297 * K, W = 0.0176 * K, H = 0.0074 * K;
    const CL = 0.012 * K, CW = 0.012 * K, CH = 0.0045 * K;
    const outline = (inset, x1) => {
      const s = new THREE.Shape(), w = W / 2 - inset, r = 0.0045 * K, n = CW / 2 + 0.0006;
      s.moveTo(0, -n);
      s.bezierCurveTo(0.0035 * K, -n, 0.0025 * K, -w, 0.0065 * K, -w);
      s.lineTo(x1 - r, -w); s.quadraticCurveTo(x1, -w, x1, -w + r);
      s.lineTo(x1, w - r); s.quadraticCurveTo(x1, w, x1 - r, w);
      s.lineTo(0.0065 * K, w);
      s.bezierCurveTo(0.0025 * K, w, 0.0035 * K, n, 0, n);
      s.lineTo(0, -n);
      return s;
    };
    const ext = (shape, depth, bev) => {
      const geo = new THREE.ExtrudeGeometry(shape, { depth: depth - 2 * bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev * 0.8, bevelSegments: 3, curveSegments: 12 });
      geo.rotateX(-Math.PI / 2);
      geo.translate(0, bev, 0);
      geo.computeVertexNormals();
      return geo;
    };
    const shellShape = outline(0, L);
    const hx = L - 0.0052 * K, hw = 0.0018 * K, hh = 0.0026 * K;
    const hole = new THREE.Path();
    hole.moveTo(hx - hw, -hh); hole.lineTo(hx - hw, hh); hole.lineTo(hx + hw, hh); hole.lineTo(hx + hw, -hh); hole.lineTo(hx - hw, -hh);
    shellShape.holes.push(hole);
    const shellMat = mat(color, { roughness: 0.32, metalness: 0.05, emissive: color, emissiveIntensity: 0 });
    const shellH = H * 0.56;
    const shell = mesh(ext(shellShape, shellH, 0.0007), shellMat, { pos: [0, -H / 2, 0] });
    g.add(shell);
    const black = mat(0x0d0e11, { roughness: 0.42, metalness: 0.12 });
    const topH = H * 0.5;
    g.add(mesh(ext(outline(0.0006, L - 0.0085 * K), topH, 0.0009), black, { pos: [0, H / 2 - topH, 0] }));
    const cy = 0.0004;
    g.add(mesh(roundedBox(CL + 0.001, CH, CW, 0.0005, 2), black, { pos: [-CL / 2 + 0.0005, cy, 0] }));
    const win = mat(0x030304, { roughness: 0.9 });
    for (const dz of [-1, 1]) {
      g.add(mesh(new THREE.BoxGeometry(0.0026 * K, 0.0004, 0.0026 * K), win, { pos: [-CL * 0.62, cy + CH / 2 - 0.00015, dz * CW * 0.24], shadow: false }));
    }
    g.userData = { led: shell, plugLen: CL, plugTipX: -CL, S: K, halfH: H / 2 };
    return g;
  }

  buildServerDesk() {
    this.desk = this.buildDesk(1.3, -0.1, 1.55, 0.75);
    const Y = 0.75;
    // monitor
    const mon = new THREE.Group();
    mon.position.set(1.12, Y, -0.32);
    const frameM = mat(0x111318, { roughness: 0.45, metalness: 0.35 });
    mon.add(mesh(roundedBox(0.24, 0.012, 0.17, 0.006), frameM, { pos: [0, 0.006, 0] }));
    mon.add(mesh(roundedBox(0.05, 0.2, 0.025, 0.006), frameM, { pos: [0, 0.11, -0.03] }));
    const sw = 0.56, sh = sw * 754 / 1296;
    const head = new THREE.Group();
    head.position.set(0, 0.2 + sh / 2 + 0.01, 0);
    head.add(mesh(roundedBox(sw + 0.024, sh + 0.04, 0.035, 0.006), frameM, { pos: [0, -0.005, -0.012] }));
    this.monScreen = mesh(new THREE.PlaneGeometry(sw, sh), null, { pos: [0, 0.003, 0.0065], shadow: false, receive: false });
    head.add(this.monScreen);
    this.monLed = mesh(new THREE.CircleGeometry(0.0022, 12), new THREE.MeshBasicMaterial({ color: 0x331d00 }), { pos: [sw / 2 - 0.01, -sh / 2 - 0.012, 0.0062], shadow: false });
    head.add(this.monLed);
    mon.add(head);
    this.monitor = mon;
    this.monScreenSize = [sw, sh];
    this.scene.add(mon);
    this.monGlow = new THREE.PointLight(0xaab6ff, 0, 1.2, 2);
    this.monGlow.position.set(0, 0.36, 0.25);
    mon.add(this.monGlow);

    // keyboard
    const kb = buildKeyboard({ unit: 0.0185, depthUnit: 0.0188, keyH: 0.007, gap: 0.0024, rows: FULL_ROWS, color: 0x1a1c22, keyColor: 0x24272f, baseColor: 0x15171c });
    kb.group.position.set(1.08, Y, 0.06);
    kb.group.rotation.x = 0.04;
    this.scene.add(kb.group);
    this.keys = kb.keys;
    this.keyboard = kb.group;

    // tower server
    const sv = new THREE.Group();
    sv.position.set(1.78, Y, -0.16);
    const W = 0.2, H = 0.44, D = 0.5;
    const chassis = mat(0x1b1e27, { roughness: 0.42, metalness: 0.55 });
    sv.add(mesh(roundedBox(W, H, D, 0.008), chassis, { pos: [0, H / 2 + 0.012, 0] }));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) sv.add(mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.012, 16), mat(0x0b0c10), { pos: [sx * (W / 2 - 0.03), 0.006, sz * (D / 2 - 0.05)] }));
    const grille = canvasTex(256, 512, (x, w, h) => {
      x.fillStyle = '#20242f'; x.fillRect(0, 0, w, h);
      x.fillStyle = '#090a0e';
      for (let yy = 8; yy < h; yy += 11) for (let xx = 8 + ((yy / 11) % 2) * 5; xx < w; xx += 11) { x.beginPath(); x.arc(xx, yy, 3.2, 0, Math.PI * 2); x.fill(); }
    });
    const front = new THREE.Group();
    front.position.set(0, 0.012, D / 2 + 0.0005);
    front.add(mesh(new THREE.PlaneGeometry(W - 0.03, H * 0.62), mat(0xffffff, { map: grille, roughness: 0.6, metalness: 0.4 }), { pos: [0, H * 0.36, 0.0002], shadow: false }));
    const accent = mesh(new THREE.PlaneGeometry(0.004, H * 0.62), new THREE.MeshBasicMaterial({ color: C.amber }), { pos: [W / 2 - 0.009, H * 0.36, 0.0004], shadow: false });
    front.add(accent);
    // control panel
    const panelY = H * 0.82;
    front.add(mesh(new THREE.PlaneGeometry(W - 0.03, 0.105), mat(0x12141a, { roughness: 0.35, metalness: 0.5 }), { pos: [0, panelY, 0.0003], shadow: false }));
    this.powerBtn = mesh(new THREE.CylinderGeometry(0.0095, 0.0095, 0.006, 32), mat(0x2a2e38, { metalness: 0.8, roughness: 0.25 }), { pos: [-0.045, panelY + 0.022, 0.003], rot: [Math.PI / 2, 0, 0] });
    front.add(this.powerBtn);
    this.powerRing = mesh(new THREE.TorusGeometry(0.0102, 0.0012, 8, 32), new THREE.MeshStandardMaterial({ color: 0x0c1a10, emissive: C.green, emissiveIntensity: 0 }), { pos: [-0.045, panelY + 0.022, 0.0062], shadow: false });
    front.add(this.powerRing);
    this.hddLed = mesh(new THREE.CircleGeometry(0.0025, 12), new THREE.MeshStandardMaterial({ color: 0x221500, emissive: C.amber, emissiveIntensity: 0 }), { pos: [-0.012, panelY + 0.022, 0.0006], shadow: false });
    front.add(this.hddLed);
    this.netLed = mesh(new THREE.CircleGeometry(0.0025, 12), new THREE.MeshStandardMaterial({ color: 0x001022, emissive: C.blue, emissiveIntensity: 0 }), { pos: [0.004, panelY + 0.022, 0.0006], shadow: false });
    front.add(this.netLed);
    // two USB-A ports
    this.ports = [];
    for (const [i, px] of [[0, -0.035], [1, 0.02]]) {
      const p = new THREE.Group();
      p.position.set(px, panelY - 0.025, 0.0006);
      p.add(mesh(new THREE.PlaneGeometry(0.0205, 0.0095), new THREE.MeshStandardMaterial({ color: 0x9aa2b1, metalness: 1, roughness: 0.3 }), { shadow: false }));
      p.add(mesh(new THREE.PlaneGeometry(0.0185, 0.0075), new THREE.MeshBasicMaterial({ color: 0x050507 }), { pos: [0, 0, 0.0002], shadow: false }));
      p.add(mesh(new THREE.PlaneGeometry(0.016, 0.0022), new THREE.MeshBasicMaterial({ color: i ? 0x1d4fd8 : 0x1d4fd8 }), { pos: [0, 0.0012, 0.0004], shadow: false }));
      front.add(p);
      this.ports.push(p);
    }
    sv.add(front);
    this.server = sv;
    this.serverFront = front;
    this.scene.add(sv);

    // cables: monitor -> server back, power to the floor
    const cable = (pts, r = 0.0045, color = 0x0b0c10) => {
      const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
      this.scene.add(mesh(new THREE.TubeGeometry(curve, 64, r, 8), mat(color, { roughness: 0.7 }), {}));
    };
    cable([[1.12, Y + 0.1, -0.36], [1.12, Y + 0.02, -0.42], [1.4, Y + 0.012, -0.44], [1.7, Y + 0.02, -0.43], [1.75, Y + 0.08, -0.42]]);
    cable([[1.85, Y + 0.06, -0.42], [1.95, Y + 0.02, -0.46], [2.02, 0.3, -0.45], [2.05, 0.01, -0.4]]);
    cable([[1.0, Y + 0.012, -0.02], [1.0, Y + 0.012, -0.25], [1.25, Y + 0.012, -0.42], [1.7, Y + 0.012, -0.44]], 0.0028, 0x15171c);
  }

  // glowing data arc between the notebook and the server (SSH)
  buildLink() {
    // leaves from behind the notebook lid and enters the server from the back,
    // passing BEHIND the monitor so it never crosses a screen
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.5, 0.9, -0.24), new THREE.Vector3(-1.2, 1.25, -0.5), new THREE.Vector3(-0.4, 1.5, -0.75),
      new THREE.Vector3(0.5, 1.45, -0.8), new THREE.Vector3(1.12, 1.12, -0.62), new THREE.Vector3(1.55, 1.08, -0.55),
      new THREE.Vector3(1.78, 1.1, -0.44),
    ]);
    this.linkMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uAlpha: { value: 0 }, uColor: { value: new THREE.Color(C.amber) } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `varying vec2 vUv; uniform float uTime; uniform float uAlpha; uniform vec3 uColor;
        void main(){ float base = 0.22; float p = fract(vUv.x * 7.0 - uTime * 0.9); float pulse = smoothstep(0.0, 0.08, p) * (1.0 - smoothstep(0.08, 0.32, p));
        float edge = smoothstep(0.0, 0.05, vUv.x) * smoothstep(1.0, 0.95, vUv.x);
        gl_FragColor = vec4(uColor * (base + pulse * 2.2), (base + pulse) * uAlpha * edge); }`,
    });
    this.link = new THREE.Mesh(new THREE.TubeGeometry(curve, 200, 0.0045, 8), this.linkMat);
    this.link.visible = false;
    this.scene.add(this.link);
  }

  attachScreen(meshObj, term) {
    const tex = new THREE.CanvasTexture(term.canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    meshObj.material = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
    meshObj.userData.term = term;
    meshObj.userData.tex = tex;
  }

  // world position/normal/size of a screen, for the camera framing
  screenFrame(screenMesh, size) {
    screenMesh.updateWorldMatrix(true, false);
    const c = new THREE.Vector3().setFromMatrixPosition(screenMesh.matrixWorld);
    const n = new THREE.Vector3(0, 0, 1).transformDirection(screenMesh.matrixWorld);
    return { center: c, normal: n, w: size[0], h: size[1] };
  }

  resize() {
    // the canvas leaves room for the manual panel on the right
    const c = this.renderer.domElement;
    const w = c.clientWidth || window.innerWidth, h = c.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  render(now) {
    for (const s of [this.nbScreen, this.monScreen]) {
      const t = s.userData.term;
      if (t && t.render(now)) s.userData.tex.needsUpdate = true;
    }
    this.linkMat.uniforms.uTime.value = now / 1000;
    for (const f of this.anim) f(now);
    this.renderer.render(this.scene, this.camera);
  }
}
