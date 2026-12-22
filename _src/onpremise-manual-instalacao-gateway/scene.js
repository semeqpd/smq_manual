// three.js world: one bench with the notebook and the gateway. Everything is
// procedural except the gateway (gateway3d.js, from the product CAD); the
// notebook screen is a CanvasTexture fed by the Term instance.

const C = {
  bg: 0x0c113d, floor: 0x0a0f33, desk: 0x1a2153, deskEdge: 0x2c3672, metal: 0xb8bfcc,
  dark: 0x15171d, darker: 0x0b0c10, amber: 0xf2b944, blue: 0x4f8bff, green: 0x22c55e, teal: 0x2dd4bf,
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

const BENCH_W = 1.7;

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
    this.buildGateway();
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
    this.bench = this.buildDesk(0, 0, BENCH_W, 0.78);
    const Y = 0.75;
    // notebook
    const nb = new THREE.Group();
    nb.position.set(-0.42, Y, 0.06);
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
  }

  // the gateway rests on its side at the end of the bench, the lid towards the
  // room and the antennas out over the edge
  buildGateway() {
    const S = 0.0125, EDGE = BENCH_W / 2;       // a little over real size (0.01), to read the label
    const M = buildGatewayModel();
    const g = new THREE.Group(), side = new THREE.Group();
    side.rotation.z = Math.PI / 2;              // antennas from below to the right
    side.scale.setScalar(S);
    side.add(M.root);
    g.add(side);
    g.rotation.y = -0.16;
    g.position.set(EDGE - 7.5 * S - 0.03, 0.75 + 10 * S, 0.02);
    this.scene.add(g);
    g.updateMatrixWorld(true);
    g.position.y += 0.75 - new THREE.Box3().setFromObject(M.housing).min.y;
    g.updateMatrixWorld(true);
    this.gateway = g;
    this.leds = M.leds;
    this.gwGlow = new THREE.PointLight(0x9fc4ff, 0, 0.9, 2);
    this.gwGlow.position.set(-0.05, 0.1, 0.3);
    g.add(this.gwGlow);
    // Wi-Fi waves of the gateway's own access point, from the antenna tips
    const ant = new THREE.Box3().setFromObject(M.rods[1]), mid = ant.getCenter(new THREE.Vector3());
    this.antTip = new THREE.Vector3(ant.max.x, mid.y, mid.z);
    this.waves = [0, 1, 2].map(() => {
      const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.022, 8, 48, Math.PI * 0.6), new THREE.MeshBasicMaterial({ color: C.teal, transparent: true, opacity: 0, depthWrite: false }));
      m.rotation.z = -Math.PI * 0.3;
      const pivot = new THREE.Group();
      pivot.position.copy(this.antTip).add(new THREE.Vector3(-0.015, 0, 0));
      pivot.add(m);
      this.scene.add(pivot);
      return m;
    });
    // power cable, from the gland over the edge of the bench to the floor
    const gl = new THREE.Box3().setFromObject(M.gland), c = gl.getCenter(new THREE.Vector3()), x = gl.max.x;
    const pts = [[x - 0.015, c.y, c.z], [x + 0.03, c.y, c.z], [x + 0.065, c.y - 0.05, c.z], [x + 0.075, 0.6, c.z - 0.01], [x + 0.06, 0.25, c.z - 0.05], [x + 0.1, 0.02, c.z - 0.12], [x + 0.35, 0.008, c.z - 0.3]];
    this.scene.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 96, 0.0042, 10), mat(0x0b0c10, { roughness: 0.7 }), {}));
  }

  // glowing data arc between the notebook and the gateway: amber over the site
  // network, teal over the gateway's Wi-Fi. It leaves from behind the notebook
  // lid and comes down on the antennas, so it never crosses a screen
  buildLink() {
    const T = this.antTip;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.42, 0.98, -0.2), new THREE.Vector3(-0.28, 1.17, -0.24), new THREE.Vector3(0.08, 1.31, -0.22),
      new THREE.Vector3(0.52, 1.31, -0.12), new THREE.Vector3(T.x - 0.14, 1.19, T.z - 0.04), new THREE.Vector3(T.x - 0.09, T.y + 0.06, T.z),
    ]);
    this.linkMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uAlpha: { value: 0 }, uColor: { value: new THREE.Color(C.amber) } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `varying vec2 vUv; uniform float uTime; uniform float uAlpha; uniform vec3 uColor;
        void main(){ float base = 0.22; float p = fract(vUv.x * 5.0 - uTime * 0.9); float pulse = smoothstep(0.0, 0.08, p) * (1.0 - smoothstep(0.08, 0.32, p));
        float edge = smoothstep(0.0, 0.05, vUv.x) * smoothstep(1.0, 0.95, vUv.x);
        gl_FragColor = vec4(uColor * (base + pulse * 2.2), (base + pulse) * uAlpha * edge); }`,
    });
    this.link = new THREE.Mesh(new THREE.TubeGeometry(curve, 200, 0.004, 8), this.linkMat);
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
    for (const s of [this.nbScreen]) {
      const t = s.userData.term;
      if (t && t.render(now)) s.userData.tex.needsUpdate = true;
    }
    for (const f of this.anim) f(now);
    this.renderer.render(this.scene, this.camera);
  }
}
