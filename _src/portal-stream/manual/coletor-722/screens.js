// The Coletor 722 in 3D: the collector, its case with the strap, the accelerometer cable and the battery, with
// the physics of the strap, and a hand that holds it and turns it on. The model comes from the 3D collector of the
// site's presentation; the timeline of the manual (TRACK, data.js) says where everything is.
const STAGE = (() => {
const slot = document.getElementById('scene3d');
const opts = {};
const SPEED = 1;
// ═══════════════ BASICS ═══════════════
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const BLUE = new THREE.Color('#1E9BFF'), BLUE_HI = new THREE.Color('#9BE7FF'), GREEN = new THREE.Color('#34D399');
const UPV = new THREE.Vector3(0, 1, 0), DOWNV = new THREE.Vector3(0, -1, 0);
const FONT = new FontLoader().parse(HELV);

// ═══════════════ RENDERER ═══════════════
// Same look as the product pages of the site: transparent over the light viewer, soft key light with shadows.
const canvas = document.createElement('canvas');
canvas.style.cssText = 'display:block;width:100%;height:100%';
slot.append(canvas);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.localClippingEnabled = true;
renderer.setClearColor(0x000000, 0);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.7;

const camera = new THREE.PerspectiveCamera(28, 1, 1, 900);
const keyLight = new THREE.DirectionalLight('#ffffff', 2.1);
keyLight.position.set(36, 110, 62);
keyLight.target.position.set(-4, 0, 4);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
Object.assign(keyLight.shadow.camera, { left: -70, right: 70, top: 70, bottom: -70, near: 20, far: 300 });
keyLight.shadow.bias = -0.0004;
keyLight.shadow.normalBias = 0.05;
keyLight.shadow.radius = 5;
const rimLight = new THREE.DirectionalLight('#ffffff', 0.7);
rimLight.position.set(-60, 40, -50);
scene.add(keyLight, keyLight.target, rimLight, new THREE.HemisphereLight('#ffffff', '#c9d1dc', 1.0));

// a light factory floor that fades into the viewer, as in the site's application view
{
  const N = 1024, c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d'), u = N / 240;
  g.fillStyle = '#18215c'; g.fillRect(0, 0, N, N);
  g.strokeStyle = 'rgba(150, 175, 255, 0.09)'; g.lineWidth = 2;
  for (let x = 0; x < 240; x += 60) { g.beginPath(); g.moveTo(x * u, 0); g.lineTo(x * u, N); g.moveTo(0, x * u); g.lineTo(N, x * u); g.stroke(); }
  g.globalCompositeOperation = 'destination-in';
  const fade = g.createRadialGradient(N / 2, N / 2, N * 0.1, N / 2, N / 2, N / 2);
  fade.addColorStop(0, 'rgba(0,0,0,1)'); fade.addColorStop(0.55, 'rgba(0,0,0,0.85)'); fade.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = fade; g.fillRect(0, 0, N, N);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(240, 240).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.85, depthWrite: false }));
  floor.position.set(-4, 0, 4);
  floor.receiveShadow = true;
  floor.renderOrder = -1;
  scene.add(floor);
}

// ═══════════════ LAYERS: PAINTED · HOLOGRAM · EDGES ═══════════════
// The collector is built three times over: painted (PBR), the hologram fill and its
// edges. Each layer has one clipping plane; switching the visual moves a horizontal
// cut up the collector, so one look gives way to the other.
const PLANES = { paint: new THREE.Plane(), holo: new THREE.Plane(), line: new THREE.Plane() };
const LAYER = { paint: [], holo: [], line: [] };
const MODES = {
  paint: { paint: 1, holo: 0, line: 0, lineK: 0, paintK: 1, bloom: [0.12, 0.35, 1.0] },
  hybrid: { paint: 1, holo: 0, line: 1, lineK: 0.62, paintK: 0.55, bloom: [0.36, 0.42, 0.78] },
  twin: { paint: 0, holo: 1, line: 1, lineK: 1, paintK: 0, bloom: [0.62, 0.5, 0.22] },
};
const U = { uTime: { value: 0 }, uAlpha: { value: 1 } };
const VIS = { lineK: 1, paintK: 0 };
const PED_LINES = [], PED_GLOWS = [], PED_MATS = [], FLOOR_MATS = [];

const HOLO_VERT = /* glsl */`
  #include <clipping_planes_pars_vertex>
  varying vec3 vN; varying vec3 vV; varying vec3 vW;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vW = w.xyz;
    vec4 mvPosition = viewMatrix * w;
    vN = normalMatrix * normal;
    vV = normalize(-mvPosition.xyz);
    gl_Position = projectionMatrix * mvPosition;
    #include <clipping_planes_vertex>
  }`;
const HOLO_FRAG = /* glsl */`
  #include <clipping_planes_pars_fragment>
  uniform vec3 uColor; uniform float uStrength; uniform float uTime; uniform float uAlpha;
  varying vec3 vN; varying vec3 vV; varying vec3 vW;
  void main() {
    #include <clipping_planes_fragment>
    float ln = length(vN);
    float facing = ln > 1e-5 ? clamp(abs(dot(vN / ln, normalize(vV))), 0.0, 1.0) : 0.0;
    float f = (1.0 - facing) * (1.0 - facing);
    float band = fract(vW.y * 0.22 - uTime * 0.28) - 0.5;
    float scan = exp(-band * band * 90.0);
    vec3 c = uColor * ((0.05 + f * 0.5) * uStrength + scan * 0.14);
    gl_FragColor = vec4(c * uAlpha, 1.0);
  }`;
const HOLO = {};
function holo(strength) {
  if (HOLO[strength]) return HOLO[strength];
  const m = new THREE.ShaderMaterial({
    uniforms: { uColor: { value: BLUE.clone() }, uStrength: { value: strength }, ...U },
    vertexShader: HOLO_VERT, fragmentShader: HOLO_FRAG, side: THREE.DoubleSide,
    polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1,
    clipping: true, clippingPlanes: [PLANES.holo],
  });
  LAYER.holo.push(m);
  return (HOLO[strength] = m);
}
const lineMat = (hi, base) => {
  const m = new THREE.LineBasicMaterial({ color: hi ? BLUE.clone().lerp(new THREE.Color('#ffffff'), 0.55) : BLUE.clone(), transparent: true, opacity: base, blending: THREE.AdditiveBlending, depthWrite: false, clippingPlanes: [PLANES.line] });
  m.userData = { base };
  LAYER.line.push(m);
  return m;
};
const LINES = { hi: lineMat(true, 0.85), main: lineMat(false, 0.7), mid: lineMat(false, 0.46), dim: lineMat(false, 0.24), faint: lineMat(false, 0.12) };

// painted materials, colours sampled from the photos of the unit
function pm(hex, o = {}) {
  const m = new THREE.MeshPhysicalMaterial({
    color: hex, roughness: o.rough ?? 0.45, metalness: o.metal ?? 0, clearcoat: o.coat ?? 0, clearcoatRoughness: o.coatRough ?? 0.12,
    emissive: o.emissive ?? '#000000', emissiveIntensity: o.glow ?? 0,
    side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, clippingPlanes: [PLANES.paint],
  });
  LAYER.paint.push(m);
  return m;
}
const M = {
  abs: pm('#0a5fd0', { rough: 0.32, coat: 1, coatRough: 0.06 }),
  absIn: pm('#063f8f', { rough: 0.6 }),
  label: pm('#4a86d0', { rough: 0.5, coat: 0.4 }),
  alu: pm('#cfcac6', { metal: 0.85, rough: 0.42 }),
  brass: pm('#b9a888', { metal: 0.9, rough: 0.3 }),
  gold: pm('#d9a441', { metal: 1, rough: 0.22 }),
  black: pm('#0c0d10', { rough: 0.55 }),
  chrome: pm('#e1e4e8', { metal: 1, rough: 0.16 }),
  usb: pm('#c7bda9', { metal: 0.8, rough: 0.32 }),
  beige: pm('#d8b98c', { rough: 0.55 }),
  pin: pm('#d8a44a', { metal: 1, rough: 0.25 }),
  rubber: pm('#141518', { rough: 0.7 }),
  glass: pm('#0b0f16', { rough: 0.08, coat: 1, coatRough: 0.02 }),
  bat: pm('#4a4448', { rough: 0.82 }),
  pcb: pm('#0f5e37', { rough: 0.5, coat: 0.3 }),
  chip: pm('#16181c', { rough: 0.5 }),
  module: pm('#9aa1aa', { metal: 0.8, rough: 0.35 }),
  red: pm('#f03a12', { rough: 0.4, coat: 0.6 }),
};

// brushed finish for the top plate and the button face
{
  const c = document.createElement('canvas'); c.width = 512; c.height = 128;
  const g = c.getContext('2d'), r = (() => { let a = 7; return () => ((a = (a * 16807) % 2147483647) / 2147483647); })();
  g.fillStyle = '#d4cfcb'; g.fillRect(0, 0, 512, 128);
  for (let i = 0; i < 900; i++) { const y = r() * 128, l = 40 + r() * 300; g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '90,90,95'},${0.05 + r() * 0.1})`; g.fillRect(r() * 512 - 60, y, l, 0.6 + r() * 0.8); }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  M.alu.map = tex; M.alu.color.set('#ffffff'); M.alu.needsUpdate = true;
}
const EDGES = new Map();
function edges(geo, thr) {
  const k = geo.uuid + thr;
  if (!EDGES.has(k)) EDGES.set(k, new THREE.EdgesGeometry(geo, thr));
  return EDGES.get(k);
}
const PICKS = [];
function part(geo, parent, paint, h = 1, line = 'mid', o = {}) {
  const g = new THREE.Group();
  if (paint) g.add(new THREE.Mesh(geo, paint));
  if (o.pos) g.position.set(...o.pos);
  if (o.rot) g.rotation.set(...o.rot);
  parent.add(g);
  return g;
}
function info(objs, name, sub) {
  for (const o of [objs].flat()) o.traverse((c) => { if (c.isMesh) { c.userData.info = { name, sub }; PICKS.push(c); } });
}
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const cyl = (r, h, seg = 32, r2 = r) => new THREE.CylinderGeometry(r, r2, h, seg);
function anchor(parent, x, y, z) { const o = new THREE.Object3D(); o.position.set(x, y, z); parent.add(o); return o; }
function segs(arr, mat, parent) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
  const l = new THREE.LineSegments(geo, mat);
  parent.add(l);
  return l;
}
function ringSegs(r, n, y = 0) { const a = []; for (let i = 0; i < n; i++) { const t0 = (i / n) * Math.PI * 2, t1 = ((i + 1) / n) * Math.PI * 2; a.push(Math.cos(t0) * r, y, Math.sin(t0) * r, Math.cos(t1) * r, y, Math.sin(t1) * r); } return a; }

// ═══════════════ PRINTED LABELS ═══════════════
// Each label is drawn twice from the same code: printed colours for the painted
// model, blue light on clear for the hologram.
function font(g, px, weight = 700, mono = false, sp = 0) {
  g.font = `${weight} ${px}px ${mono ? 'ui-monospace, Menlo, Consolas, monospace' : '"Barlow Semi Condensed", sans-serif'}`;
  g.letterSpacing = `${sp}em`;
}
function fitText(g, text, x, y, width, weight = 600, align = 'center', family = '"Barlow Semi Condensed", sans-serif') {
  g.font = `${weight} 100px ${family}`;
  g.letterSpacing = '0em';
  const px = 100 * width / g.measureText(text).width;
  g.font = `${weight} ${px}px ${family}`;
  g.textAlign = align;
  g.fillText(text, x, y);
  g.textAlign = 'left';
}
const ARIAL = 'Arial, Helvetica, sans-serif';
function decal(w, h, draw, o = {}) {
  const res = o.res ?? 9, W = Math.round(w * res), H = Math.round(h * res);
  const make = (isHolo) => {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return { isHolo, g: c.getContext('2d'), tex };
  };
  const sP = make(false), sH = make(true);
  const paint = (s) => {
    const g = s.g, k = s.isHolo ? { holo: true, ink: '#9BE7FF' } : { holo: false, ink: o.ink ?? '#ffffff' };
    g.clearRect(0, 0, W, H);
    g.save();
    if (!s.isHolo && o.bg) { g.fillStyle = o.bg; g.beginPath(); g.roundRect(0, 0, W, H, (o.r ?? 0) * res); g.fill(); }
    g.fillStyle = g.strokeStyle = k.ink;
    g.textBaseline = 'middle';
    draw(g, W, H, k, W / w);
    g.restore();
    s.tex.needsUpdate = true;
  };
  paint(sP); paint(sH);
  const geo = new THREE.PlaneGeometry(w, h);
  const mp = new THREE.MeshStandardMaterial({ map: sP.tex, transparent: true, alphaTest: 0.02, roughness: o.rough ?? 0.5, metalness: 0, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, clippingPlanes: [PLANES.paint] });
  const mh = new THREE.MeshBasicMaterial({ map: sH.tex, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false, clippingPlanes: [PLANES.holo] });
  LAYER.paint.push(mp);
  LAYER.holo.push(mh);
  const grp = new THREE.Group();
  grp.add(new THREE.Mesh(geo, mp), new THREE.Mesh(geo, mh));
  return grp;
}
function semeqLogo(g, x, y, h) {
  g.save();
  font(g, h, 700, false, 0);
  g.textBaseline = 'alphabetic';
  g.textAlign = 'left';
  g.fillText('SE', x, y);
  let cx = x + g.measureText('SE').width + h * 0.04;
  const sw = h * 0.13, gap = h * 0.075, sk = h * 0.3;
  for (let i = 0; i < 3; i++) {
    g.beginPath();
    g.moveTo(cx + sk, y - h * 0.72); g.lineTo(cx + sk + sw, y - h * 0.72); g.lineTo(cx + sw, y); g.lineTo(cx, y);
    g.closePath(); g.fill();
    cx += sw + gap;
  }
  g.fillText('EQ', cx + sk * 0.55, y);
  g.restore();
}

// ═══════════════ FX SPRITES ═══════════════
function glowTex() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255,255,255,1)'); grad.addColorStop(0.25, 'rgba(255,255,255,0.4)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}
function shadowTex() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(0,0,0,1)'); grad.addColorStop(0.45, 'rgba(0,0,0,0.55)'); grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}
const GLOW = glowTex(), SHADOW = shadowTex();
function light(parent, pos, scale, color, base = 0.9) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  s.position.set(...pos);
  s.scale.setScalar(scale);
  s.userData.base = base;
  parent.add(s);
  return s;
}

// ═══════════════ THE COLLECTOR ═══════════════
// Millimetres inside `dev` (scaled 0.1: one world unit is 1 cm). Exterior measured on
// the photographed SMQ 722, scaled by its 230 mm height (datasheet DSMQ20-1-24 v4).
const Y0 = 12.2;
const W = 161, H = 230, RP = 12, RB = 4, RF = 6, ZB = -25.5, ZF = 25.5, ZP = 5.5, CH = 0.6, WALL = 2.2;
const CX = W / 2 - RP;
const POCKET = { x: 0, y: 120.55, w: 116, h: 202.5, r: 3, floor: 24.3 };
const LABEL = { x: 0, y: 120.55, w: 114, h: 200.5, z: 24.48 };
const WINDOW = { x: 0.4, y: 171, w: 103, h: 60.3, r: 1.2 };
const ACTIVE = { w: 95.04, h: 53.86 };
const PLATE = { x0: -59, x1: 59, z0: -17.4, z1: 17.4, y: 228, t: 1.5 };
const DOOR = { x0: -68, x1: -4, z0: -15.7, z1: 12.2, t: 1.8 };
const BAT = { w: 51, l: 104, t: 23 };
const LX = (lx) => LABEL.x - LABEL.w / 2 + lx;
const LY = (ly) => LABEL.y + LABEL.h / 2 - ly;
const KEYS = [LX(31.9), LX(57.06), LX(82.25)];
const KEY_Y = LY(139.3), KEY_S = 15.7;
const PWR = { x: LX(57), y: LY(170.4), r: 7 };
const PWR_LED = { x: LX(56.9), y: LY(162) };
const STATUS = { x: LX(12.85), y: LY(100.8) };
const USB = { x: -36.9, z: -7.6, oz: -10.1 };
const CHAN = { x: 18.5, z: 2.1 };
const BTN = { x: 48.2, z: 0.5 };

const root = new THREE.Group();
scene.add(root);
const dev = new THREE.Group();
dev.position.set(0, Y0, 0);
dev.scale.setScalar(0.1);
root.add(dev);
const sub = (parent = dev) => { const g = new THREE.Group(); parent.add(g); return g; };

// ---- shell geometry: a rounded slab swept along its thickness, with fillets front and back,
// the seam groove between the halves, and cut-outs for the top plate and the battery door
const TOPCUT = { side: 'T', x0: PLATE.x0, x1: PLATE.x1, z0: PLATE.z0, z1: PLATE.z1 };
const BOTCUT = { side: 'B', x0: DOOR.x0, x1: DOOR.x1, z0: DOOR.z0, z1: DOOR.z1 };
const CUTS = [TOPCUT, BOTCUT];
const XS_T = [CX, PLATE.x1, PLATE.x0, -CX];
const XS_B = [-CX, DOOR.x0, DOOR.x1, CX];
const ARC = 10;
// dx insets the long sides (the 45° chamfers), dy the top and bottom edges (the fillets)
function ringAt(dx, dy = dx) {
  const rx = Math.max(RP - dx, 0.3), ry = Math.max(RP - dy, 0.3), pts = [], kind = [];
  const P = (x, y, k) => { pts.push(x, y); kind.push(k); };
  const arc = (cx, cy, a0) => { for (let i = 1; i < ARC; i++) { const a = a0 + (i / ARC) * Math.PI / 2; P(cx + rx * Math.cos(a), cy + ry * Math.sin(a), 'C'); } };
  for (const x of XS_B) P(x, dy, 'B');
  arc(CX, RP, -Math.PI / 2);
  P(W / 2 - dx, RP, 'S'); P(W / 2 - dx, H - RP, 'S');
  arc(CX, H - RP, 0);
  for (const x of XS_T) P(x, H - dy, 'T');
  arc(-CX, H - RP, Math.PI / 2);
  P(-W / 2 + dx, H - RP, 'S'); P(-W / 2 + dx, RP, 'S');
  arc(-CX, RP, Math.PI);
  return { pts, kind, n: kind.length };
}
const KIND = ringAt(0).kind, NR = KIND.length;
const cutHit = (j, j2, xm, za, zb) => KIND[j] === KIND[j2] && (KIND[j] === 'T' || KIND[j] === 'B')
  && CUTS.some((c) => c.side === KIND[j] && xm > c.x0 && xm < c.x1 && za >= c.z0 - 1e-6 && zb <= c.z1 + 1e-6);
function indexed(pos, idx) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}
function tube(rows) {
  const pos = [], idx = [];
  for (const [z, dx, dy] of rows) { const r = ringAt(dx, dy); for (let j = 0; j < NR; j++) pos.push(r.pts[2 * j], r.pts[2 * j + 1], z); }
  for (let k = 0; k < rows.length - 1; k++) for (let j = 0; j < NR; j++) {
    const j2 = (j + 1) % NR, a = k * NR + j, b = k * NR + j2;
    if (cutHit(j, j2, (pos[a * 3] + pos[b * 3]) / 2, rows[k][0], rows[k + 1][0])) continue;
    idx.push(a, b, b + NR, a, b + NR, a + NR);
  }
  return indexed(pos, idx);
}
function annulus(dOut, dIn, z) {
  const A = ringAt(dOut), B = ringAt(dIn), pos = [], idx = [];
  for (const r of [A, B]) for (let j = 0; j < NR; j++) pos.push(r.pts[2 * j], r.pts[2 * j + 1], z);
  for (let j = 0; j < NR; j++) {
    const j2 = (j + 1) % NR;
    if (cutHit(j, j2, (pos[j * 3] + pos[j2 * 3]) / 2, z, z)) continue;
    idx.push(j, j2, NR + j2, j, NR + j2, NR + j);
  }
  return indexed(pos, idx);
}
const V2 = (x, y) => new THREE.Vector2(x, y);
const lathe = (pts, seg = 48, phi0 = 0, phi = Math.PI * 2) => new THREE.LatheGeometry(pts.map(([r, y]) => V2(r, y)), seg, phi0, phi);
const ringPts = (dx, dy = dx) => { const r = ringAt(dx, dy), out = []; for (let j = 0; j < NR; j++) out.push(V2(r.pts[2 * j], r.pts[2 * j + 1])); return out; };
function rrPts(cx, cy, w, h, r, n = 6) {
  const pts = [], hw = w / 2 - r, hh = h / 2 - r;
  for (const [ox, oy, a0] of [[hw, -hh, -Math.PI / 2], [hw, hh, 0], [-hw, hh, Math.PI / 2], [-hw, -hh, Math.PI]]) {
    for (let i = 0; i <= n; i++) { const a = a0 + (i / n) * Math.PI / 2; pts.push(V2(cx + ox + r * Math.cos(a), cy + oy + r * Math.sin(a))); }
  }
  return pts;
}
const circPts = (cx, cy, r, n = 28) => Array.from({ length: n }, (_, i) => V2(cx + r * Math.cos((i / n) * Math.PI * 2), cy + r * Math.sin((i / n) * Math.PI * 2)));
function cap(outer, holes, z) {
  const shape = new THREE.Shape(outer);
  for (const h of holes) shape.holes.push(new THREE.Path(h));
  const geo = new THREE.ShapeGeometry(shape, 1);
  geo.translate(0, 0, z);
  return geo;
}
function wall(pts, z0, z1) {
  const pos = [], idx = [], n = pts.length;
  for (const z of [z0, z1]) for (const p of pts) pos.push(p.x, p.y, z);
  for (let j = 0; j < n; j++) { const j2 = (j + 1) % n; idx.push(j, j2, n + j2, j, n + j2, n + j); }
  return indexed(pos, idx);
}
function quads(list) {
  const pos = [], idx = [];
  for (const q of list) { const b = pos.length / 3; for (const p of q) pos.push(...p); idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  return indexed(pos, idx);
}
function recessWalls(za, zb) {
  const y0 = PLATE.y, y1 = H, list = [];
  const z0 = Math.max(za, PLATE.z0), z1 = Math.min(zb, PLATE.z1);
  for (const x of [PLATE.x0, PLATE.x1]) list.push([[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]]);
  for (const z of [PLATE.z0, PLATE.z1]) if (z >= za - 1e-6 && z <= zb + 1e-6) list.push([[PLATE.x0, y0, z], [PLATE.x1, y0, z], [PLATE.x1, y1, z], [PLATE.x0, y1, z]]);
  return quads(list);
}
// the long sides carry 45° chamfers front and back (top and bottom photos); the top and
// bottom edges are filleted; a small V groove marks the seam between the two halves
const CB = 9, CF = 9;
const groove = (z) => Math.max(0, CH - Math.abs(z - ZP));
const dx0 = (z) => (z < ZB + CB ? CB - (z - ZB) : z > ZF - CF ? z - (ZF - CF) : 0);
const dy0 = (z) => (z < ZB + RB ? RB - Math.sqrt(Math.max(0, RB * RB - (ZB + RB - z) ** 2)) : z > ZF - RF ? RF - Math.sqrt(Math.max(0, RF * RF - (z - (ZF - RF)) ** 2)) : 0);
const dxAt = (z) => dx0(z) + groove(z), dyAt = (z) => dy0(z) + groove(z);
const CUTZ = [PLATE.z0, PLATE.z1, DOOR.z0, DOOR.z1];
const zRows = (za, zb, extra = []) => [...new Set([za, zb, ...CUTZ, ...extra].filter((z) => z >= za - 1e-9 && z <= zb + 1e-9).map((z) => +z.toFixed(4)))].sort((a, b) => a - b);
const arcZ = (n, f) => Array.from({ length: n + 1 }, (_, i) => f((i / n) * Math.PI / 2));
const backRows = zRows(ZB, ZP, [...arcZ(8, (a) => ZB + RB - RB * Math.cos(a)), ZB + CB, ZP - CH]).map((z) => [z, dxAt(z), dyAt(z)]);
const frontRows = zRows(ZP, ZF, [...arcZ(8, (a) => ZF - RF + RF * Math.sin(a)), ZF - CF, ZP + CH]).map((z) => [z, dxAt(z), dyAt(z)]);
const innerRows = (za, zb) => zRows(za, zb, [ZB + CB, ZF - CF]).map((z) => [z, dx0(z) + WALL, dy0(z) + WALL]);
const innerRing = (z) => ringPts(dx0(z) + WALL, dy0(z) + WALL);

// ---- back shell
const backShell = sub();
const HOLES = [{ x: -11, y: 125, r: 3.3 }];
const holePts = HOLES.map((h) => circPts(h.x, h.y, h.r, 24));
const backParts = [
  part(tube(backRows), backShell, M.abs, 1, 'main'),
  part(cap(ringPts(dxAt(ZB), dyAt(ZB)), holePts, ZB), backShell, M.abs, 1, 'main'),
  part(tube(innerRows(ZB + WALL, ZP)), backShell, M.absIn, 0.55, 'faint'),
  part(cap(innerRing(ZB + WALL), holePts, ZB + WALL), backShell, M.absIn, 0.55, 'faint'),
  part(annulus(CH, WALL, ZP - 0.05), backShell, M.absIn, 1, 'mid'),
  part(recessWalls(PLATE.z0, ZP), backShell, M.abs, 1, 'mid'),
  ...holePts.map((p) => part(wall(p, ZB, ZB + WALL), backShell, M.absIn, 1.75, 'mid')),
];
info(backParts, 'Carcaça traseira', 'ABS · 5 parafusos · 3 furos');
const screws = sub(backShell);
// a fixing seated on a surface: `n` is the outward normal
function seat(x, y, z, n, isScrew) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.quaternion.setFromUnitVectors(UPV, n);
  screws.add(g);
  if (isScrew) {
    part(cyl(2.3, 1, 20), g, M.chrome, 1.75, 'hi', { pos: [0, -0.2, 0] });
    segs([-1.2, 0.32, 0, 1.2, 0.32, 0, 0, 0.32, -1.2, 0, 0.32, 1.2], LINES.hi, g);
  } else part(cyl(2.2, 0.2, 24), g, M.rubber, 1.75, 'hi', { pos: [0, 0.02, 0] });
  segs(ringSegs(3.2, 32, 0.05), LINES.mid, g);
}
const BACKN = new THREE.Vector3(0, 0, -1);
const CHAMN = (side) => new THREE.Vector3(side, 0, -1).normalize();
const XC = 74, ZC = ZB + (XC - (W / 2 - CB));
for (const side of [1, -1]) {
  for (const y of [10, 220]) seat(side * XC, y, ZC, CHAMN(side), true);
  seat(side * XC, 125, ZC, CHAMN(side), false);
}
seat(0, 6.5, ZB, BACKN, true);
info(screws, 'Parafusos', '4 nos chanfros · 1 embaixo');

// ---- front shell
const frontShell = sub();
const pocketPts = rrPts(POCKET.x, POCKET.y, POCKET.w, POCKET.h, POCKET.r);
const windowPts = rrPts(WINDOW.x, WINDOW.y, WINDOW.w, WINDOW.h, WINDOW.r, 3);
const frontParts = [
  part(tube(frontRows), frontShell, M.abs, 1, 'main'),
  part(cap(ringPts(dxAt(ZF), dyAt(ZF)), [pocketPts], ZF), frontShell, M.abs, 1, 'main'),
  part(wall(pocketPts, POCKET.floor, ZF), frontShell, M.abs, 1, 'mid'),
  part(wall(windowPts, ZF - WALL, POCKET.floor), frontShell, M.rubber, 1, 'mid'),
  part(tube(innerRows(ZP, ZF - WALL)), frontShell, M.absIn, 0.55, 'faint'),
  part(cap(innerRing(ZF - WALL), [windowPts], ZF - WALL), frontShell, M.absIn, 0.55, 'faint'),
  part(annulus(CH, WALL, ZP + 0.05), frontShell, M.absIn, 1, 'mid'),
  part(recessWalls(ZP, PLATE.z1), frontShell, M.abs, 1, 'mid'),
];
info(frontParts, 'Carcaça frontal', 'ABS azul · chanfros de 45° nas laterais');
const pocketFloor = part(cap(pocketPts, [windowPts], POCKET.floor), frontShell, M.label, 0.55, 'dim');

// membrane keys, slightly proud of the label
const keypad = sub(frontShell);
const keyParts = KEYS.map((x) => {
  const g = new THREE.Group();
  g.position.set(x, KEY_Y, POCKET.floor);
  keypad.add(g);
  part(new THREE.ExtrudeGeometry(new THREE.Shape(rrPts(0, 0, KEY_S, KEY_S, 3.4, 4)), { depth: 0.12, bevelEnabled: false }), g, M.label, 1.75, 'mid');
  return g;
});
info(keyParts, 'Teclado de membrana', 'Tab · Voltar · Enter');
const pwrKey = new THREE.Group();
pwrKey.position.set(PWR.x, PWR.y, POCKET.floor);
keypad.add(pwrKey);
part(cyl(PWR.r + 0.8, 0.12, 40), pwrKey, M.red, 1.75, 'mid', { pos: [0, 0, 0.06], rot: [Math.PI / 2, 0, 0] });
info(pwrKey, 'Tecla liga/desliga', 'Com LED logo acima');

const label = decal(LABEL.w, LABEL.h, (g, w, h, k, s) => {
  const mm = (v) => v * s;
  if (k.holo) { g.lineWidth = mm(0.35); g.globalAlpha = 0.5; g.beginPath(); g.roundRect(mm(0.3), mm(0.3), w - mm(0.6), h - mm(0.6), mm(2.5)); g.stroke(); g.globalAlpha = 1; }
  // the window is cut out of the label
  g.save();
  g.globalCompositeOperation = 'destination-out';
  g.beginPath(); g.roundRect(mm(WINDOW.x - WINDOW.w / 2 + LABEL.w / 2), mm(LABEL.h / 2 - (WINDOW.y - LABEL.y) - WINDOW.h / 2), mm(WINDOW.w), mm(WINDOW.h), mm(WINDOW.r)); g.fill();
  g.restore();
  g.fillStyle = g.strokeStyle = k.holo ? k.ink : '#eef1f6';
  semeqLogo(g, mm(8.1), mm(11.6), mm(14.8));
  fitText(g, 'Intelligence in Asset Health', mm(8.1), mm(15.2), mm(45), 500, 'left', ARIAL);
  if (k.holo) { g.lineWidth = mm(0.5); g.beginPath(); g.roundRect(mm(WINDOW.x - WINDOW.w / 2 + LABEL.w / 2), mm(LABEL.h / 2 - (WINDOW.y - LABEL.y) - WINDOW.h / 2), mm(WINDOW.w), mm(WINDOW.h), mm(WINDOW.r)); g.stroke(); }
  fitText(g, 'DATA COLLECTOR & ANALYZER', mm(54.65), mm(91.6), mm(69.7), 400, 'center', ARIAL);
  fitText(g, 'Status', mm(12.9), mm(105.1), mm(9.2), 400, 'center', ARIAL);
  g.save();
  g.fillStyle = k.holo ? k.ink : '#e8c070';
  g.fillRect(mm(9.9), mm(99.4), mm(5.9), mm(2.8));
  g.restore();
  const ky = 139.3, ks = KEY_S;
  g.lineWidth = mm(0.6);
  for (const kx of [31.9, 57.06, 82.25]) { g.beginPath(); g.roundRect(mm(kx - ks / 2), mm(ky - ks / 2), mm(ks), mm(ks), mm(3.4)); g.stroke(); }
  const arrow = (x0, y0, x1, y1, sz) => {
    g.beginPath(); g.moveTo(mm(x0), mm(y0)); g.lineTo(mm(x1), mm(y1)); g.stroke();
    const a = Math.atan2(y1 - y0, x1 - x0);
    g.beginPath(); g.moveTo(mm(x1), mm(y1));
    g.lineTo(mm(x1 - sz * Math.cos(a - 0.45)), mm(y1 - sz * Math.sin(a - 0.45)));
    g.lineTo(mm(x1 - sz * Math.cos(a + 0.45)), mm(y1 - sz * Math.sin(a + 0.45)));
    g.closePath(); g.fill();
  };
  arrow(31.9 + 4.6, ky - 2.6, 31.9 - 4.2, ky - 2.6, 2);
  g.beginPath(); g.moveTo(mm(31.9 - 4.6), mm(ky - 5)); g.lineTo(mm(31.9 - 4.6), mm(ky - 0.2)); g.stroke();
  arrow(31.9 - 4.6, ky + 2.6, 31.9 + 4.2, ky + 2.6, 2);
  g.beginPath(); g.moveTo(mm(31.9 + 4.6), mm(ky + 0.2)); g.lineTo(mm(31.9 + 4.6), mm(ky + 5)); g.stroke();
  g.beginPath();
  g.moveTo(mm(57.06 - 1.2), mm(ky - 2.4)); g.lineTo(mm(57.06 + 1.6), mm(ky - 2.4));
  g.arc(mm(57.06 + 1.6), mm(ky + 0.2), mm(2.6), -Math.PI / 2, Math.PI / 2);
  g.lineTo(mm(57.06 - 2.6), mm(ky + 2.8));
  g.stroke();
  arrow(57.06 - 1, ky - 2.4, 57.06 - 4.2, ky - 2.4, 2);
  g.beginPath(); g.moveTo(mm(82.25 + 3.6), mm(ky - 5.2)); g.lineTo(mm(82.25 + 3.6), mm(ky - 2.4)); g.stroke();
  arrow(82.25 + 3.6, ky - 2.4, 82.25 - 4, ky - 2.4, 2);
  fitText(g, 'Enter', mm(82.25), mm(ky + 3.6), mm(6.6), 700, 'center', ARIAL);
  // power key: red disc, white ring, on/off sign
  if (!k.holo) { g.save(); g.fillStyle = '#f03a12'; g.beginPath(); g.arc(mm(57), mm(170.4), mm(7), 0, Math.PI * 2); g.fill(); g.restore(); }
  g.lineWidth = mm(0.8);
  g.beginPath(); g.arc(mm(57), mm(170.4), mm(7.4), 0, Math.PI * 2); g.stroke();
  g.lineWidth = mm(0.55);
  g.beginPath(); g.arc(mm(57), mm(170.4), mm(4.3), 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.moveTo(mm(57), mm(167.3)); g.lineTo(mm(57), mm(173.5)); g.stroke();
  g.beginPath(); g.arc(mm(56.9), mm(162), mm(0.9), 0, Math.PI * 2); g.fill();
  fitText(g, 'SMQ 722', mm(108.4), mm(193.65), mm(31.1), 700, 'right', ARIAL);
}, { res: 10, bg: '#4a86d0', r: 2.5, rough: 0.42 });
label.position.set(LABEL.x, LABEL.y, LABEL.z);
frontShell.add(label);
info([pocketFloor, label], 'Adesivo de membrana', '114 × 200,5 mm');

// touch glass and the live screen
const glass = part(box(WINDOW.w - 0.4, WINDOW.h - 0.4, 0.9), frontShell, M.glass, 0.55, 'mid', { pos: [WINDOW.x, WINDOW.y, ZF - WALL + 0.5] });
function screenCanvas() { const c = document.createElement('canvas'); c.width = 800; c.height = 480; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; return { c, g: c.getContext('2d'), tex }; }
const SCR_P = screenCanvas(), SCR_H = screenCanvas();
const scrPaintMat = new THREE.MeshBasicMaterial({ map: SCR_P.tex, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1, clippingPlanes: [PLANES.paint] });
const scrHoloMat = new THREE.MeshBasicMaterial({ map: SCR_H.tex, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false, clippingPlanes: [PLANES.holo] });
LAYER.paint.push(scrPaintMat);
LAYER.holo.push(scrHoloMat);
const screen = new THREE.Group();
screen.position.set(WINDOW.x, WINDOW.y, POCKET.floor + 0.08);
screen.add(new THREE.Mesh(new THREE.PlaneGeometry(ACTIVE.w, ACTIVE.h), scrPaintMat), new THREE.Mesh(new THREE.PlaneGeometry(ACTIVE.w, ACTIVE.h), scrHoloMat));
frontShell.add(screen);
info([glass, screen], 'Tela touch capacitiva', '4,3" · 800 × 480');

const ledStatus = light(frontShell, [STATUS.x, STATUS.y, LABEL.z + 0.5], 7, new THREE.Color('#ffb84d'), 0.5);
const ledPower = light(frontShell, [PWR_LED.x, PWR_LED.y, LABEL.z + 0.5], 5, GREEN, 0.9);

// ---- inside (illustrative)
const display = sub();
part(box(105.5, 67.2, 3.9), display, M.module, 1.75, 'mid', { pos: [WINDOW.x, WINDOW.y, ZF - WALL - 2.1] });
info(display, 'Módulo do display', 'Ilustrativo');
const board = sub();
const PCB_Z = 15.2;
part(box(148, 194, 1.6), board, M.pcb, 0.55, 'dim', { pos: [0, 110, PCB_Z], thr: 40 });
const chip = (w, h, t, x, y, mat = M.chip) => part(box(w, h, t), board, mat, 1.75, 'mid', { pos: [x, y, PCB_Z + 0.8 + t / 2] });
chip(14, 14, 1.4, 12, 150); chip(7, 7, 1.1, 32, 186); chip(8, 6, 1.2, -16, 152);
const bleMod = chip(12.9, 15, 2.2, 55, 196, M.module);
chip(18, 25, 3, -52, 186, M.module); chip(10, 5, 2.5, -36, 116); chip(16, 4, 1.8, 0, 76);
info(board, 'Placa principal', 'Ilustrativa · aquisição, memória e rádios');
info(bleMod, 'Módulo Bluetooth LE 5.1', 'FCC ID QOQGM210P');
const antenna = anchor(board, 55, 205, PCB_Z + 3);

// ---- battery bay, door and pack
const BX = (DOOR.x0 + DOOR.x1) / 2, BZ = (DOOR.z0 + DOOR.z1) / 2;
const bay = sub(backShell);
{
  const bw = DOOR.x1 - DOOR.x0, bd = DOOR.z1 - DOOR.z0, L = 108, t = 0.9;
  part(box(t, L, bd), bay, M.absIn, 0.55, 'faint', { pos: [DOOR.x0 - t / 2, L / 2, BZ] });
  part(box(t, L, bd), bay, M.absIn, 0.55, 'faint', { pos: [DOOR.x1 + t / 2, L / 2, BZ] });
  part(box(bw + 2 * t, L, t), bay, M.absIn, 0.55, 'faint', { pos: [BX, L / 2, DOOR.z0 - t / 2] });
  part(box(bw + 2 * t, L, t), bay, M.absIn, 0.55, 'faint', { pos: [BX, L / 2, DOOR.z1 + t / 2] });
  part(box(bw + 2 * t, t, bd + 2 * t), bay, M.absIn, 0.55, 'dim', { pos: [BX, L + t / 2, BZ] });
}
const battery = sub();
const batPart = sub(battery);
// 3D-printed finish: the diagonal infill lines on the recessed end
const M_PRINT = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = '#5c565a'; g.fillRect(0, 0, 64, 64);
  g.strokeStyle = 'rgba(30, 27, 30, 0.55)'; g.lineWidth = 2.2;
  for (let i = -64; i < 128; i += 8) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 64, 64); g.stroke(); }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(0.25, 0.25);
  const m = pm('#ffffff', { rough: 0.85 }); m.map = tex; return m;
})();
const M_TIN = pm('#a8a29a', { metal: 0.9, rough: 0.45 });
const M_HOLE = pm('#030304', { rough: 0.95 });
{
  // millimetres, battery frame: width along x, thickness along z, the connector end at the top (photo of the pack's end)
  const YT = 1.2 + BAT.l, RIM = 1.5, FLOOR = YT - 1.2, DEEP = FLOOR - 4;
  const up = (shape, y, depth, mat, h = 1.75, line = 'mid') => part(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 6 }), batPart, mat, h, line, { pos: [BX, y, BZ], rot: [-Math.PI / 2, 0, 0], thr: 35 });
  const rr = (x, y, w, h, r) => rrPts(x, y, w, h, r, 3);
  const hex = (x, r) => Array.from({ length: 6 }, (_, i) => V2(x + r * Math.cos((i * Math.PI) / 3), r * Math.sin((i * Math.PI) / 3)));
  const shape = (outer, holes = []) => { const sh = new THREE.Shape(outer); for (const h of holes) sh.holes.push(new THREE.Path(h)); return sh; };
  const JX = -16.6, P1 = { x: -3.4, w: 8.4, h: 9.4 }, P2 = { x: 10.9, w: 8, h: 10 };
  // the body, rounded at its long edges, and the rim that stands up round the end
  up(shape(rr(0, 0, BAT.w, BAT.t, 1.8)), 1.2, DEEP - 1.2, M.bat, 1.75, 'mid');
  up(shape(rr(0, 0, BAT.w, BAT.t, 1.8), [rr(0, 0, BAT.w - 2 * RIM, BAT.t - 2 * RIM, 0.8)]), DEEP, YT - DEEP, M.bat, 1.75, 'mid');
  // the recessed floor with the hex pocket and the two contact pockets
  up(shape(rr(0, 0, BAT.w - 2 * RIM, BAT.t - 2 * RIM, 0.8), [hex(JX, 6.6), rr(P1.x, 0, P1.w, P1.h, 0.4), rr(P2.x, 0, P2.w, P2.h, 0.4)]), DEEP, FLOOR - DEEP, M_PRINT, 1, 'dim');
  // the printed ridges round each pocket
  up(shape(hex(JX, 7.5), [hex(JX, 6.6)]), FLOOR, 0.5, M.bat, 1.75, 'mid');
  for (const P of [P1, P2]) up(shape(rr(P.x, 0, P.w + 1.8, P.h + 1.8, 0.8), [rr(P.x, 0, P.w, P.h, 0.4)]), FLOOR, 0.5, M.bat, 1.75, 'mid');
  // recharge jack: hex nut set just below the floor, threaded sleeve, black socket, centre pin
  const jack = new THREE.Group();
  jack.position.set(BX + JX, 0, BZ);
  batPart.add(jack);
  part(new THREE.ExtrudeGeometry(shape(hex(0, 6.0), [circPts(0, 0, 4.3, 32)]), { depth: 2.6, bevelEnabled: false }), jack, M.chrome, 1.75, 'hi', { pos: [0, FLOOR - 3, 0], rot: [-Math.PI / 2, 0, 0], thr: 30 });
  part(lathe([[3.1, DEEP + 0.5], [4.3, DEEP + 0.5], [4.3, FLOOR - 0.2], [4.0, FLOOR + 0.15], [3.6, FLOOR + 0.15], [3.1, FLOOR - 0.2]], 40), jack, M.chrome, 1.75, 'hi', { thr: 35 });
  for (let i = 0; i < 3; i++) part(new THREE.TorusGeometry(4.3, 0.12, 5, 40), jack, M.chrome, 0, null, { pos: [0, FLOOR - 1.1 - i * 0.6, 0], rot: [Math.PI / 2, 0, 0] });
  part(lathe([[3.05, FLOOR - 2.6], [3.05, FLOOR - 0.3]], 32), jack, M_HOLE, 0.55, null);
  part(cyl(3.05, 0.2, 32), jack, M_HOLE, 0.55, 'dim', { pos: [0, FLOOR - 2.6, 0] });
  part(lathe([[0.7, FLOOR - 2.6], [0.7, FLOOR - 0.9], [0.4, FLOOR - 0.6], [0, FLOOR - 0.6]], 16), jack, M.chrome, 1.75, 'hi', { thr: 50 });
  // contact 1: a curved spring strip, bowed towards the opening
  part(new THREE.CylinderGeometry(6.5, 6.5, P1.w - 0.8, 32, 1, true, 0, Math.PI), batPart, M.chrome, 1.75, 'hi', { pos: [BX + P1.x, FLOOR - 0.5 - 6.5, BZ], rot: [0, 0, Math.PI / 2], thr: 40 });
  // contact 2: a flat plate at the bottom of the deeper pocket
  part(box(P2.w - 0.6, 1.2, P2.h - 0.6), batPart, M_TIN, 1.75, 'hi', { pos: [BX + P2.x, FLOOR - 1.6, BZ] });
}
const batLabel = decal(44, 90, (g, w, h, k, s) => {
  const mm = (v) => v * s;
  g.textAlign = 'center';
  g.lineWidth = mm(1.2);
  g.beginPath(); g.moveTo(mm(10), mm(22)); g.lineTo(mm(10), mm(6)); g.stroke();
  g.beginPath(); g.moveTo(mm(10), mm(3.5)); g.lineTo(mm(7.4), mm(8)); g.lineTo(mm(12.6), mm(8)); g.closePath(); g.fill();
  // two round stickers at the top edge of the label: black, and red with a white centre
  g.save();
  if (k.holo) { g.lineWidth = mm(0.4); for (const x of [21, 38.5]) { g.beginPath(); g.arc(mm(x), mm(2.5), mm(5.2), 0, Math.PI); g.stroke(); } }
  else {
    g.fillStyle = '#050506'; g.beginPath(); g.arc(mm(21), mm(2.5), mm(5.2), 0, Math.PI * 2); g.fill();
    g.fillStyle = '#e3261b'; g.beginPath(); g.arc(mm(38.5), mm(2.5), mm(5.2), 0, Math.PI * 2); g.fill();
    g.fillStyle = '#f2efe9'; g.beginPath(); g.arc(mm(37.6), mm(2.2), mm(3.4), 0, Math.PI * 2); g.fill();
  }
  g.restore();
  fitText(g, 'RECHARGE', mm(27), mm(15), mm(17), 700);
  fitText(g, 'CONNECTOR', mm(27), mm(19.5), mm(19), 700);
  semeqLogo(g, mm(5.5), mm(36), mm(10));
  fitText(g, 'Data Collector Battery', mm(22), mm(42), mm(32), 600);
  fitText(g, 'Battery Pack', mm(22), mm(52), mm(16), 600);
  fitText(g, 'Li-Ion 7,4V', mm(22), mm(56), mm(14), 600);
  fitText(g, '5000mAh', mm(22), mm(60), mm(12), 600);
  fitText(g, 'THIS SIDE UP', mm(22), mm(81), mm(34), 700);
}, { res: 9, bg: '#141215', ink: '#d9d4cf', r: 1 });
batLabel.position.set(BX, 1.2 + BAT.l / 2, BZ + BAT.t / 2 + 0.08);
battery.add(batLabel);
info([batPart, batLabel], 'Bateria Li-ion', '7,4 V · 5000 mAh · ≈ 5 h');
const BAT_SLIDE = BAT.l + 8;
// resting place beside the collector, left of the strap; FRONT is how far it moves forward to pass in front of the strap
const BAT_OUT = { x: -190 - BX, y: -20, z: -BZ }, BAT_FRONT = 62;

// the door slides sideways into the shell (photo 8): only its grip stays in the opening
const doorSlide = new THREE.Group();
doorSlide.position.set(BX, 0, BZ);
dev.add(doorSlide);
const doorW = DOOR.x1 - DOOR.x0, doorD = DOOR.z1 - DOOR.z0;
// the door sits 0.9 mm up in the opening, so its relief never stands proud of the shell
const DOOR_Y = 0.9;
const doorPart = part(box(doorW - 0.4, DOOR.t, doorD - 0.4), doorSlide, M.abs, 1, 'main', { pos: [0, DOOR_Y + DOOR.t / 2, 0] });
const doorRelief = [part(box(2, 0.6, doorD - 7), doorSlide, M.abs, 1.75, 'hi', { pos: [-doorW / 2 + 5.4, DOOR_Y - 0.3, 0] })];
if (FONT) {
  // BATERIA / BATTERY moulded on the door: 38 mm wide lines, 8 and 20 mm from its front edge (photo of the bottom)
  for (const [txt, dz] of [['BATERIA', 8], ['BATTERY', 20]]) {
    const geo = new TextGeometry(txt, { font: FONT, size: 10, depth: 1, curveSegments: 4, bevelEnabled: true, bevelThickness: 0.25, bevelSize: 0.2, bevelSegments: 1 });
    geo.computeBoundingBox();
    const bb = geo.boundingBox, k = 38 / (bb.max.x - bb.min.x);
    geo.translate(-(bb.min.x + bb.max.x) / 2, -(bb.min.y + bb.max.y) / 2, -bb.min.z);
    geo.scale(k, k, 0.55 / (bb.max.z - bb.min.z));
    geo.computeVertexNormals();
    doorRelief.push(part(geo, doorSlide, M.abs, 1.75, 'mid', { pos: [-doorW / 2 + 13 + 19, DOOR_Y, doorD / 2 - dz], rot: [Math.PI / 2, 0, 0], thr: 35 }));
  }
}
info([doorPart, ...doorRelief], 'Porta da bateria', 'Deslizante · BATERIA / BATTERY em relevo');

// ---- top panel: aluminium plate, USB-A, Channel input, metal button
const top = sub();
const PZ = (PLATE.z0 + PLATE.z1) / 2;
const platePart = part(box(PLATE.x1 - PLATE.x0, PLATE.t, PLATE.z1 - PLATE.z0), top, M.alu, 1.75, 'mid', { pos: [(PLATE.x0 + PLATE.x1) / 2, PLATE.y - PLATE.t / 2, PZ] });
const plateDecal = decal(PLATE.x1 - PLATE.x0, PLATE.z1 - PLATE.z0, (g, w, h, k, s) => {
  const mm = (v) => v * s;
  // canvas left = world +x, canvas top = world front (+z): the photo of the top turned 180°
  const cx = (x) => mm(PLATE.x1 - x), cy = (z) => mm(PLATE.z1 - z);
  g.fillStyle = g.strokeStyle = k.holo ? k.ink : '#4a4a4f';
  fitText(g, 'Channel', cx(18.35), cy(12.65), mm(19.9), 400, 'center', ARIAL);
  g.lineWidth = mm(0.55);
  const ux = cx(-37.3), uy = cy(4.55);
  g.beginPath(); g.moveTo(ux - mm(6.4), uy); g.lineTo(ux + mm(5.2), uy); g.stroke();
  g.beginPath(); g.moveTo(ux + mm(7.3), uy); g.lineTo(ux + mm(5), uy - mm(1.5)); g.lineTo(ux + mm(5), uy + mm(1.5)); g.closePath(); g.fill();
  g.beginPath(); g.arc(ux - mm(6.4), uy, mm(1.4), 0, Math.PI * 2); g.fill();
  g.beginPath(); g.moveTo(ux - mm(3.4), uy); g.lineTo(ux - mm(1.4), uy - mm(2.4)); g.lineTo(ux + mm(1.4), uy - mm(2.4)); g.stroke();
  g.fillRect(ux + mm(1.2), uy - mm(3.2), mm(1.6), mm(1.6));
  g.beginPath(); g.moveTo(ux - mm(1.6), uy); g.lineTo(ux + mm(0.4), uy + mm(2.4)); g.lineTo(ux + mm(2.6), uy + mm(2.4)); g.stroke();
  g.beginPath(); g.arc(ux + mm(2.8), uy + mm(2.4), mm(0.8), 0, Math.PI * 2); g.fill();
}, { res: 10 });
plateDecal.position.set((PLATE.x0 + PLATE.x1) / 2, PLATE.y + 0.03, PZ);
plateDecal.rotation.set(-Math.PI / 2, 0, Math.PI);
top.add(plateDecal);
info(platePart, 'Painel superior', 'Placa de alumínio escovado');

const PY = PLATE.y;
// Phillips pan-head screw: a domed head with the cross cut into it
function phillips(parent, x, z, r = 2.3) {
  const g = new THREE.Group();
  g.position.set(x, PY, z);
  parent.add(g);
  part(lathe([[0, 1.15], [r * 0.55, 1.05], [r * 0.85, 0.75], [r, 0.3], [r, 0]], 28), g, M.chrome, 1.75, 'hi', { thr: 40 });
  for (const ry of [0, Math.PI / 2]) part(box(r * 1.15, 0.5, 0.45), g, M.black, 0, null, { pos: [0, 1.0, 0], rot: [0, ry, 0] });
  return g;
}

// USB-A panel receptacle: a flange on the plate, the metal housing standing 3.2 mm proud,
// the opening near one end with the black tongue and its four contacts
const usb = sub(top);
{
  const HX = 13.4, HZ = 12, HY = 3.2, oz = USB.oz - USB.z;
  part(box(15.6, 0.6, 14.1), usb, M.brass, 1.75, 'hi', { pos: [USB.x, PY + 0.3, USB.z] });
  const sh = new THREE.Shape(rrPts(0, 0, HX, HZ, 0.8, 3));
  sh.holes.push(new THREE.Path(rrPts(0, -oz, 12.2, 5, 0.5, 2).reverse()));
  const hg = new THREE.ExtrudeGeometry(sh, { depth: HY, bevelEnabled: true, bevelThickness: 0.25, bevelSize: 0.25, bevelSegments: 2, curveSegments: 4 });
  part(hg, usb, M.brass, 1.75, 'hi', { pos: [USB.x, PY + 0.6, USB.z], rot: [-Math.PI / 2, 0, 0], thr: 35 });
  part(box(12.2, 0.4, 5), usb, M.black, 0.55, 'dim', { pos: [USB.x, PY + 0.8, USB.oz] });
  part(box(11, 1.9, 1.9), usb, M.black, 1, 'mid', { pos: [USB.x, PY + 2.1, USB.oz - 0.9] });
  for (let i = 0; i < 4; i++) part(box(1.1, 0.12, 1.2), usb, M.gold, 0, null, { pos: [USB.x - 3.6 + i * 2.4, PY + 3.1, USB.oz - 0.9] });
  // the stamped panel at the far end of the housing
  part(box(9, 0.15, 2.6), usb, M.usb, 0, 'dim', { pos: [USB.x, PY + 0.6 + HY + 0.3, USB.z + 3.2] });
  part(box(13.1, 13.6, 5.8), usb, M.usb, 0.55, 'dim', { pos: [USB.x, PY - PLATE.t - 6.8, USB.oz] });
  for (const [x, z] of [[-48.6, -12.8], [-25.1, -3.2]]) phillips(usb, x, z);
}
info(usb, 'Porta USB-A', 'De painel, 2 parafusos Phillips');

// Channel: LEMO-type push-pull receptacle, castellated nut, threaded body, keyed shell
// with the red mark, beige insert set down inside with six gold sockets
const chan = sub(top);
{
  const g = new THREE.Group();
  g.position.set(CHAN.x, PY, CHAN.z);
  chan.add(g);
  for (let i = 0; i < 6; i++) {
    const a0 = (i / 6) * Math.PI * 2 + 0.12;
    part(lathe([[5.6, 0], [7.4, 0], [7.4, 2.2], [7.0, 2.6], [5.6, 2.6]], 10, a0, Math.PI / 3 - 0.24), g, M.chrome, 1.75, 'hi', { thr: 40 });
  }
  part(lathe([[0, 2.6], [5.3, 2.6], [5.3, 6.2], [0, 6.2]], 40), g, M.chrome, 1, 'mid', { thr: 40 });
  for (let i = 0; i < 4; i++) part(new THREE.TorusGeometry(5.35, 0.22, 6, 40), g, M.chrome, 0, null, { pos: [0, 3.1 + i * 0.8, 0], rot: [Math.PI / 2, 0, 0] });
  part(lathe([[4.1, 5.6], [5.8, 5.6], [5.8, 7.6], [5.5, 7.9], [4.1, 7.9]], 48), g, M.chrome, 1.75, 'hi', { thr: 40 });
  part(cyl(4.1, 0.4, 40), g, M.black, 0.55, 'dim', { pos: [0, 5.8, 0] });
  part(cyl(3.3, 0.9, 40), g, M.beige, 1, 'mid', { pos: [0, 6.45, 0] });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 2;
    part(new THREE.TorusGeometry(0.42, 0.14, 6, 14), g, M.gold, 0, 'hi', { pos: [2 * Math.cos(a), 6.92, 2 * Math.sin(a)], rot: [Math.PI / 2, 0, 0], thr: 60 });
  }
  part(box(1.1, 1.6, 0.8), g, M.chrome, 0, null, { pos: [0, 6.9, 4.35] });
  part(box(1.2, 0.2, 0.6), g, M.red, 0, null, { pos: [0, 7.95, 5.05] });
  part(cyl(5, 20, 24), g, M.chrome, 0.55, 'dim', { pos: [0, -PLATE.t - 10, 0] });
}
info(chan, 'Entrada Channel', 'Push-pull tipo LEMO, 6 pinos');

// metal push button: 8.4 mm proud, chamfered top, black o-ring at its base
const btn = sub(top);
{
  const g = new THREE.Group();
  g.position.set(BTN.x, PY, BTN.z);
  btn.add(g);
  part(new THREE.TorusGeometry(10.3, 0.95, 10, 56), g, M.black, 1, 'mid', { pos: [0, 0.95, 0], rot: [Math.PI / 2, 0, 0] });
  part(lathe([[9.7, 0], [10, 0.4], [10, 7], [8.7, 8.3], [8.6, 8.4]], 64), g, M.chrome, 1.75, 'hi', { thr: 35 });
  part(cyl(8.6, 0.1, 56), g, M.alu, 1.75, 'mid', { pos: [0, 8.4, 0] });
  part(cyl(9.6, 22, 28), g, M.chrome, 0.55, 'dim', { pos: [0, -PLATE.t - 11, 0] });
}
info(btn, 'Botão metálico', 'Ø 20 mm · o-ring na base');

// ═══════════════ TEXTURES: WEBBING · LINER · KNURL ═══════════════
function canvasTex(size, draw, repeat = 1) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(repeat, repeat); tex.anisotropy = 8;
  return tex;
}
// plain-weave polyester webbing: 1 mm yarns, a 4 mm tile
const WEAVE = canvasTex(128, (g, n) => {
  g.fillStyle = '#0c0c0e'; g.fillRect(0, 0, n, n);
  const c = n / 4;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const x = i * c, y = j * c, over = (i + j) % 2 === 0;
    const grd = over ? g.createLinearGradient(x, y, x, y + c) : g.createLinearGradient(x, y, x + c, y);
    grd.addColorStop(0, '#1a1a1d'); grd.addColorStop(0.5, '#4a4a50'); grd.addColorStop(1, '#1a1a1d');
    g.fillStyle = grd;
    g.beginPath(); over ? g.roundRect(x + 1, y + 3, c - 2, c - 6, 6) : g.roundRect(x + 3, y + 1, c - 6, c - 2, 6); g.fill();
  }
});
// the black printed lining inside the case: raised diamond lattice, a 12 mm tile
const LATTICE = canvasTex(128, (g, n) => {
  g.fillStyle = '#0d0d0f'; g.fillRect(0, 0, n, n);
  g.strokeStyle = '#34353a'; g.lineWidth = 5;
  for (let i = -n; i <= n; i += n / 2) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i + n, n); g.stroke();
    g.beginPath(); g.moveTo(i + n, 0); g.lineTo(i, n); g.stroke();
  }
});
// diamond knurl for the coupling nut
const KNURL = canvasTex(64, (g, n) => {
  g.fillStyle = '#c9ccd1'; g.fillRect(0, 0, n, n);
  g.strokeStyle = '#6d7076'; g.lineWidth = 3;
  for (let i = -n; i <= n; i += n / 4) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i + n, n); g.stroke();
    g.beginPath(); g.moveTo(i + n, 0); g.lineTo(i, n); g.stroke();
  }
});
KNURL.repeat.set(10, 3);
function texMat(tex, o = {}) {
  const m = pm('#ffffff', o);
  m.map = tex; m.bumpMap = tex; m.bumpScale = o.bump ?? 2; m.needsUpdate = true;
  return m;
}

// ═══════════════ ROPES: CABLE AND STRAP ═══════════════
// Verlet nodes held to a fixed spacing; a minimum distance between every node and the
// one two places on stops sharp kinks, so cable and webbing bend in smooth curves.
function stretchPass(P, seg, w) {
  const tv = new THREE.Vector3();
  for (let i = 0; i < P.length - 1; i++) {
    const wa = w(i), wb = w(i + 1);
    if (!wa && !wb) continue;
    tv.copy(P[i + 1]).sub(P[i]);
    const L = tv.length() || 1e-6, k = (L - seg) / L / (wa + wb);
    P[i].addScaledVector(tv, k * wa); P[i + 1].addScaledVector(tv, -k * wb);
  }
}
function bendPass(P, seg, straight, w, stiff = 0.6) {
  const tv = new THREE.Vector3();
  for (let i = 0; i < P.length - 2; i++) {
    const wa = w(i), wc = w(i + 2);
    if (!wa && !wc) continue;
    const minD = 2 * seg * (typeof straight === 'function' ? straight(i) : straight);
    tv.copy(P[i + 2]).sub(P[i]);
    const d = tv.length() || 1e-6;
    if (d >= minD) continue;
    const k = (minD - d) / d * stiff / (wa + wc);
    P[i].addScaledVector(tv, -k * wa); P[i + 2].addScaledVector(tv, k * wc);
  }
}
// elastic bending: each node is drawn towards the midpoint of its neighbours, whatever the stretch
function curvePass(P, k, w, i0 = 1, i1 = P.length - 2) {
  const C = new THREE.Vector3();
  for (let i = Math.max(1, i0); i <= Math.min(P.length - 2, i1); i++) {
    const wa = w(i - 1), wb = w(i), wc = w(i + 1), sum = 0.25 * wa + wb + 0.25 * wc;
    if (!sum) continue;
    C.copy(P[i - 1]).add(P[i + 1]).multiplyScalar(0.5).sub(P[i]);
    const s = k(i) / sum;
    P[i].addScaledVector(C, s * wb);
    P[i - 1].addScaledVector(C, -0.5 * s * wa);
    P[i + 1].addScaledVector(C, -0.5 * s * wc);
  }
}
// push a point out of an axis-aligned box (the collector, or the case round it)
function pushOut(p, b) {
  if (p.x <= b.x0 || p.x >= b.x1 || p.y <= b.y0 || p.y >= b.y1 || p.z <= b.z0 || p.z >= b.z1) return false;
  const pen = [p.x - b.x0, b.x1 - p.x, p.y - b.y0, b.y1 - p.y, p.z - b.z0, b.z1 - p.z], k = pen.indexOf(Math.min(...pen));
  if (k === 0) p.x = b.x0; else if (k === 1) p.x = b.x1; else if (k === 2) p.y = b.y0; else if (k === 3) p.y = b.y1; else if (k === 4) p.z = b.z0; else p.z = b.z1;
  return true;
}

// ═══════════════ THE PROTECTIVE CASE ═══════════════
// A grey glossy sleeve (photos of the case): octagonal like the collector, an open front
// window, black diamond lining, two slots on each side for the fabric tabs and D-rings,
// and the shoulder strap with its swivel snap hooks and slide adjuster.
// Its own clipping plane reveals it from the top down while it slides into place.
const CASE_PLANE = new THREE.Plane(UPV.clone(), 1e6);
const CASE_MAT = new Map();
function caseMat(m) {
  if (!m) return m;
  if (CASE_MAT.has(m)) return CASE_MAT.get(m);
  const c = m.clone();
  c.clippingPlanes = [...(m.clippingPlanes || []), CASE_PLANE];
  if (c.isShaderMaterial) { c.uniforms.uTime = U.uTime; c.uniforms.uAlpha = U.uAlpha; c.uniforms.uColor = m.uniforms.uColor; c.uniforms.uStrength = m.uniforms.uStrength; }
  for (const k of ['paint', 'holo', 'line']) if (LAYER[k].includes(m)) LAYER[k].push(c);
  CASE_MAT.set(m, c);
  return c;
}
function partC(geo, parent, paint, h = 1, line = 'mid', o = {}) {
  const g = part(geo, parent, paint, h, line, o);
  g.traverse((c) => { if (c.material) c.material = caseMat(c.material); });
  return g;
}
const M_CASE = pm('#5d626a', { rough: 0.26, coat: 1, coatRough: 0.06 });
const M_WEB = texMat(WEAVE, { rough: 0.9, bump: 3 });
const M_LINER = texMat(LATTICE, { rough: 0.6, bump: 2 });
const M_RING = pm('#d7dade', { metal: 1, rough: 0.2 });
const M_THREAD = pm('#3b3b40', { rough: 0.45 });

const caseRoot = sub();
const caseG = new THREE.Group();
// the hardware of the right side, which the hand squashes flat (see THE HAND)
const HW = {};
caseRoot.add(caseG);
{
  const CO = { x: 83.9, z: 28.9, sum: 101.8 }, CI = { x: 81.1, z: 26.1, sum: 97.85 };
  const oct = (o) => [[o.sum - o.z, o.z], [o.x, o.sum - o.x], [o.x, -(o.sum - o.x)], [o.sum - o.z, -o.z], [-(o.sum - o.z), -o.z], [-o.x, -(o.sum - o.x)], [-o.x, o.sum - o.x], [-(o.sum - o.z), o.z]];
  const toShape = (list) => list.map(([x, z]) => V2(x, -z));
  const YB = -3.4, YT = 227;
  const extrudeUp = (shape, y, depth) => { const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 4 }); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); return g; };
  // the walls: every face of the octagon but the front one
  const O = oct(CO), I = oct(CI);
  const ring = [O[0], O[1], O[2], O[3], O[4], O[5], O[6], O[7], I[7], I[6], I[5], I[4], I[3], I[2], I[1], I[0]];
  const walls = partC(extrudeUp(new THREE.Shape(toShape(ring)), YB, YT - YB), caseG, M_CASE, 1, 'main', { thr: 30 });
  // the front plate and its window (photo of the empty case)
  const win = [[-70, 219], [70, 219], [70, 196], [64, 184], [64, 30], [54, 18], [-54, 18], [-64, 30], [-64, 184], [-70, 196]].map(([x, y]) => V2(x, y));
  const fs = new THREE.Shape([V2(-72.4, YB), V2(72.4, YB), V2(72.4, YT), V2(-72.4, YT)]);
  fs.holes.push(new THREE.Path(win));
  const front = new THREE.ExtrudeGeometry(fs, { depth: 2.8, bevelEnabled: false, curveSegments: 4 });
  front.translate(0, 0, CI.z);
  const frontPart = partC(front, caseG, M_CASE, 1, 'main', { thr: 30 });
  // the floor, with the opening under the battery door
  const fl = new THREE.Shape(toShape(I));
  fl.holes.push(new THREE.Path(toShape([[-69, -16.7], [-3, -16.7], [-3, 13.2], [-69, 13.2]])));
  const floor = partC(extrudeUp(fl, YB, 2.8), caseG, M_CASE, 1, 'mid');
  // the black lining: diamond panels on the back and the sides, a grey strip and a rib between them
  const panel = (w, h, pos, rotY = 0) => {
    const g = new THREE.PlaneGeometry(w, h);
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / 12, uv.getY(i) * h / 12);
    return partC(g, caseG, M_LINER, 0.55, null, { pos, rot: [0, rotY, 0] });
  };
  const liner = [
    panel(26, 214, [-57, 107, -CI.z + 0.1]), panel(32, 214, [-26, 107, -CI.z + 0.1]), panel(60, 214, [40.5, 107, -CI.z + 0.1]),
    panel(32, 214, [CI.x - 0.1, 107, 0], -Math.PI / 2), panel(32, 214, [-CI.x + 0.1, 107, 0], Math.PI / 2),
  ];
  liner.push(partC(box(2, 214, 1.6), caseG, M_CASE, 1.75, 'mid', { pos: [-43, 107, -CI.z + 0.8] }));
  {
    const g = new THREE.ShapeGeometry(fl, 4);
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 12, uv.getY(i) / 12);
    g.rotateX(-Math.PI / 2);
    liner.push(partC(g, caseG, M_LINER, 0.55, null, { pos: [0, -0.55, 0] }));
  }
  info([walls, frontPart, floor], 'Capa de proteção', 'Plástico cinza · janela frontal');
  info(liner, 'Forro interno', 'Treliça em diamante');

  // ---- strap hardware, both sides
  const tube = (pts, r, closed = true, seg = 96) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed, 'centripetal'), seg, r, 10, closed);
  // a flat webbing ribbon along a path; its width stays across z, so it bends round bars and lies flat on the floor
  function ribbon(pts, width, thick) {
    const n = pts.length, T = [], Wd = [], Nn = [], S = [0];
    for (let i = 0; i < n; i++) {
      const t = pts[Math.min(n - 1, i + 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize();
      const w = new THREE.Vector3(0, 0, 1).addScaledVector(t, -t.z).normalize();
      T.push(t); Wd.push(w); Nn.push(new THREE.Vector3().crossVectors(t, w));
      if (i) S.push(S[i - 1] + pts[i].distanceTo(pts[i - 1]));
    }
    const pos = [], uv = [], idx = [];
    const faces = [[[1, -1], [1, 1]], [[-1, 1], [-1, -1]], [[1, 1], [-1, 1]], [[-1, -1], [1, -1]]];
    for (const [A, B] of faces) {
      const base = pos.length / 3;
      for (let i = 0; i < n; i++) {
        for (const [sn, sw] of [A, B]) {
          const p = pts[i].clone().addScaledVector(Nn[i], sn * thick / 2).addScaledVector(Wd[i], sw * width / 2);
          pos.push(p.x, p.y, p.z);
          uv.push(S[i] / 4, (sw + 1) / 2 * width / 4);
        }
        if (i < n - 1) { const a = base + i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return geo;
  }
  const V3 = (x, y, z = 0) => new THREE.Vector3(x, y, z);
  const arcPts = (cx, cy, r, a0, a1, n = 10, z = 0) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return V3(cx + r * Math.cos(a), cy + r * Math.sin(a), z); });
  const line = (a, b, n = 2) => Array.from({ length: n + 1 }, (_, i) => a.clone().lerp(b, i / n));
  // stitches: short raised dashes of thread
  const STITCH = [];
  const stitchRow = (a, b, dash = 1.8, gap = 0.9) => {
    const d = b.clone().sub(a), L = d.length(); d.normalize();
    for (let s = 0; s + dash <= L; s += dash + gap) STITCH.push([a.clone().addScaledVector(d, s + dash / 2), d.clone(), dash]);
  };
  // box-X stitch on a flat patch: centre c, u along the strap, v across it, face normal n
  const boxX = (c, u, v, n, lu, lv) => {
    const P = (a, b) => c.clone().addScaledVector(u, a).addScaledVector(v, b).addScaledVector(n, 0.25);
    const k = [P(-lu, -lv), P(lu, -lv), P(lu, lv), P(-lu, lv)];
    for (let i = 0; i < 4; i++) stitchRow(k[i], k[(i + 1) % 4]);
    stitchRow(k[0], k[2]); stitchRow(k[1], k[3]);
  };
  const webs = [], rings = [], hooks = [], glides = [], sides = {};
  const STRAP_Y = 198;
  for (const s of [1, -1]) {
    // fabric tab through each slot, round the straight bar of a rectangular D-ring
    for (const y of [200, 22]) {
      part(box(0.4, 3.8, 22), caseG, M.black, 0, null, { pos: [s * 83.95, y, 0] }).traverse((c) => { if (c.material) c.material = caseMat(c.material); });
      const R = 2.0, bx = s * 93;
      const tab = [...line(V3(s * 82, y + R), V3(bx, y + R), 6), ...arcPts(bx, y, R, Math.PI / 2, -Math.PI / 2, 10).map((p) => (s < 0 ? V3(2 * bx - p.x, p.y) : p)).slice(1), ...line(V3(bx, y - R), V3(s * 82, y - R), 6).slice(1)];
      webs.push(partC(ribbon(tab, 20, 1.2), caseG, M_WEB, 1, 'dim', { thr: 40 }));
      for (const yy of [y + R + 0.6, y - R - 0.6]) stitchRow(V3(s * 88, yy, -9), V3(s * 88, yy, 9));
      const D = rrPts(s * 100, 0, 14, 26, 4, 4).map((p) => V3(p.x, y, p.y));
      rings.push(partC(tube(D, 1.3), caseG, M_RING, 1.75, 'hi', { thr: 40 }));
    }
    // swivel snap hook on the lower ring: body loop, spring gate, swivel and the eye the strap loops through
    const hk = new THREE.Group();
    caseG.add(hk);
    partC(tube(rrPts(s * 107, 45.5, 11, 57, 5.5, 4).map((p) => V3(p.x, p.y, 0)), 1.4), hk, M_RING, 1.75, 'hi', { thr: 40 });
    partC(cyl(0.7, 34, 10), hk, M_RING, 1, 'mid', { pos: [s * 103.6, 46, 0] });
    partC(cyl(2.6, 6, 20), hk, M_RING, 1.75, 'hi', { pos: [s * 107, 77, 0] });
    partC(tube(rrPts(0, 84, 26, 8, 3, 4).map((p) => V3(s * 107, p.y, p.x)), 1.2), hk, M_RING, 1.75, 'hi', { thr: 40 });
    hooks.push(hk);
    // the strap: loops under the eye's top bar (both plies box-X stitched), runs up through the
    // upper ring, over and down behind the case to lie on the pedestal
    const plyA = line(V3(s * 104.8, 116), V3(s * 104.8, 88), 8);
    const fold = arcPts(s * 107, 88, 2.2, Math.PI, 2 * Math.PI, 10).map((p) => (s < 0 ? V3(2 * s * 107 - p.x, p.y) : p)).slice(1);
    // up the side, through the upper ring, over its outer bar and out, heading down
    const run = new THREE.CatmullRomCurve3([V3(s * 109.2, 88), V3(s * 109.2, 116), V3(s * 104.5, 160), V3(s * 100, 196), V3(s * 100.5, 207), V3(s * 104.5, 213.5), V3(s * 111, 212.5), V3(s * 115.5, 206), V3(s * 116, STRAP_Y)], false, 'centripetal').getSpacedPoints(70).slice(1);
    sides[s] = [...plyA, ...fold, ...run];
    const st0 = STITCH.length;
    boxX(V3(s * 110.0, 103), V3(0, 1, 0), V3(0, 0, 1), V3(s, 0, 0), 9, 10);
    stitchRow(V3(s * 110.0, 114.5, -11), V3(s * 110.0, 114.5, 11));
    (HW.S = HW.S || {})[s] = { hook: hk, st: [st0, STITCH.length], nPly: plyA.length, nFold: fold.length };
    if (s < 0) {
      // slide adjuster on the left strap
      const gx = s * 105.6;
      const g = new THREE.Group();
      caseG.add(g);
      partC(tube(rrPts(gx, 0, 6.4, 31, 2, 4).map((p) => V3(p.x, 150, p.y)), 1.1), g, M_RING, 1.75, 'hi', { thr: 40 });
      partC(cyl(0.9, 29, 10), g, M_RING, 1, 'mid', { pos: [gx + s * 1.8, 150, 0], rot: [Math.PI / 2, 0, 0] });
      glides.push(g);
    }
  }
  // the runs down the sides belong to the case; the loop between them is simulated with the case on the floor
  // (see THE STRAP below): it starts where each run ends, at (±116, STRAP_Y), heading down
  for (const s of [-1, 1]) webs.push(partC(ribbon(sides[s], 25, 1.6), caseG, M_WEB, 1, 'dim', { thr: 40 }));
  for (const s of [1, -1]) Object.assign(HW.S[s], { ring: rings[s > 0 ? 1 : 3], side: webs[webs.length - (s > 0 ? 1 : 2)], sidePts: sides[s].map((v) => v.clone()) });
  HW.ribbon = ribbon;

  const sm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.5, 0.55), caseMat(M_THREAD), STITCH.length);
  const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0);
  STITCH.forEach(([p, d, len], i) => { q.setFromUnitVectors(X, d); sm.setMatrixAt(i, mtx.compose(p, q, new THREE.Vector3(len, 1, 1))); });
  caseG.add(sm);
  Object.assign(HW, { sm, stitch: STITCH.map(([p, d, len]) => [p.clone(), d.clone(), len]) });
  info([...webs, sm], 'Alça e abas de tecido', 'Fita de poliéster · costura em caixa com X');
  info(rings, 'Argola retangular', 'Aço inox');
  info(hooks, 'Mosquetão giratório', 'Engata na argola de baixo');
  info(glides, 'Regulador da alça', 'Passador de três barras');
}

// ═══════════════ THE ACCELEROMETER CABLE ═══════════════
// World units (cm). Push-pull plug on Channel · cable · inline coupler · tapered boot,
// knurled nut and the stainless side-exit accelerometer (photos of the cable).
// The cable is a rope that does not stretch: drag any part of it; pull it past its
// length and the plug comes out of Channel; let go and it lies back down, plugged in.
const M_STEEL = pm('#d4d7db', { metal: 0.95, rough: 0.24 });
const M_STEEL_D = pm('#8d9096', { metal: 0.9, rough: 0.4 });
const M_BLOCK = pm('#c3c6ca', { metal: 0.9, rough: 0.38 });
const M_KNURL = texMat(KNURL, { metal: 0.95, rough: 0.3, bump: 4 });
const M_CABLE = pm('#1e1f22', { rough: 0.5, coat: 0.3, coatRough: 0.3 });
const M_BOOT = pm('#202124', { rough: 0.62 });
const M_HS = pm('#17181a', { rough: 0.42, coat: 0.3 });
const M_REDB = pm('#b3262a', { rough: 0.5 });
const mmG = (parent) => { const g = new THREE.Group(); g.scale.setScalar(0.1); parent.add(g); return g; };
// lathe with longitudinal grooves pressed into the zone y0..y1
function ribbed(profile, ribs, depth, y0, y1, seg = 120) {
  const g = lathe(profile, seg), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (y < y0 || y > y1) continue;
    const k = Math.abs(Math.cos(Math.atan2(z, x) * ribs / 2)) ** 60, f = 1 - depth * k;
    p.setX(i, x * f); p.setZ(i, z * f);
  }
  g.computeVertexNormals();
  return g;
}
const grooveProfile = (r, y0, y1, n, depth = 0.4) => {
  const pts = [], step = (y1 - y0) / n;
  for (let i = 0; i < n; i++) { const a = y0 + i * step; pts.push([r, a], [r, a + step * 0.62], [r - depth, a + step * 0.7], [r - depth, a + step * 0.92], [r, a + step]); }
  return pts;
};
const CAB = { N: 96, L: 85, r: 0.25, plug: 5.0 };
const SEG = CAB.L / (CAB.N - 1);
const SOCK = new THREE.Vector3(CHAN.x * 0.1, Y0 + (PLATE.y + 4.4) * 0.1, CHAN.z * 0.1);
const P0 = SOCK.clone().add(new THREE.Vector3(0, CAB.plug, 0));
const cableRoot = new THREE.Group();
root.add(cableRoot);

// male push-pull plug: latch sleeve with grooves and the red dot, rear body, heat-shrink
const plugG = new THREE.Group();
cableRoot.add(plugG);
{
  const g = mmG(plugG);
  part(lathe([[3.6, 0], [4.5, 0.5], [4.8, 1.3], [4.8, 13.6], [4.4, 14]], 48), g, M_STEEL, 1.75, 'hi', { thr: 35 });
  for (const y of [9.6, 11.1, 12.6]) part(new THREE.TorusGeometry(4.82, 0.2, 6, 48), g, M_STEEL_D, 0, null, { pos: [0, y, 0], rot: [Math.PI / 2, 0, 0] });
  part(cyl(0.6, 0.3, 14), g, M.red, 0, null, { pos: [0, 6, 4.8], rot: [Math.PI / 2, 0, 0] });
  part(lathe([[4.4, 14], [4.3, 14.4], ...grooveProfile(4.3, 14.4, 22, 3, 0.3), [3.9, 22.5], [3.9, 24]], 48), g, M_STEEL, 1.75, 'hi', { thr: 35 });
  part(lathe([[3.9, 24], [3.75, 24.6], [3.75, 36], [3.1, 41], [2.85, 50]], 40), g, M_HS, 1, 'mid', { thr: 35 });
}
// inline coupler: boots, ribbed grips and the red band with its white mark
const coupG = new THREE.Group();
cableRoot.add(coupG);
{
  const g = mmG(coupG);
  part(lathe([[2.6, 0], [3.2, 1], [4.7, 14], [5.2, 15]], 40), g, M_BOOT, 1, 'mid', { thr: 35 });
  part(lathe([[5.2, 15], ...grooveProfile(5.4, 15.3, 27, 5, 0.45), [5.4, 27.4]], 48), g, M_BOOT, 1.75, 'mid', { thr: 35 });
  part(lathe([[5.4, 27.4], [5.9, 27.8], [5.9, 37.2], [5.4, 37.6]], 48), g, M_REDB, 1.75, 'hi', { thr: 35 });
  part(box(2.2, 3.6, 0.4), g, pm('#f1efe9', { rough: 0.5 }), 0, null, { pos: [0, 32.5, 5.95] });
  part(lathe([[5.4, 37.6], ...grooveProfile(5.4, 37.8, 50, 5, 0.45), [5.2, 50.3]], 48), g, M_BOOT, 1.75, 'mid', { thr: 35 });
  part(lathe([[5.2, 50.3], [4.7, 51.5], [3.2, 69], [2.6, 70]], 40), g, M_BOOT, 1, 'mid', { thr: 35 });
}
// sensor end: strain-relief rings, grooved tapered boot, collar, knurled nut, threaded
// receptacle, the stainless side-exit block with its mounting stud and laser marking
const sensG = new THREE.Group();
cableRoot.add(sensG);
{
  const g = mmG(sensG);
  const boot = [[2.9, 0], ...grooveProfile(3.4, 0.2, 10, 3, 0.45), [3.6, 10.5], [5.6, 47.5], [5.4, 50], [3.8, 50.2]];
  part(ribbed(boot, 6, 0.07, 11, 47), g, M_BOOT, 1.75, 'mid', { thr: 50 });
  part(lathe([[3.8, 50], [4.7, 50.2], [4.7, 53], [4.2, 53.2]], 40), g, M_STEEL, 1.75, 'hi', { thr: 35 });
  part(lathe([[4.2, 53.2], [6.0, 53.4], [6.3, 54], [6.3, 63.2], [6.0, 63.8], [4.6, 64]], 48), g, M_KNURL, 1.75, 'hi', { thr: 35 });
  part(cyl(5.0, 7, 40), g, M_STEEL, 1.75, 'hi', { pos: [0, 67.5, 0] });
  for (let i = 0; i < 7; i++) part(new THREE.TorusGeometry(5.0, 0.28, 6, 40), g, M_STEEL_D, 0, null, { pos: [0, 64.6 + i * 0.95, 0], rot: [Math.PI / 2, 0, 0] });
  // block: an 18 × 24 mm profile, chamfered at the connector end, 14 mm thick
  const bs = new THREE.Shape([V2(-5, 0), V2(5, 0), V2(9, 4), V2(9, 24), V2(-9, 24), V2(-9, 4)]);
  const bg = new THREE.ExtrudeGeometry(bs, { depth: 13, bevelEnabled: true, bevelThickness: 0.6, bevelSize: 0.6, bevelSegments: 2 });
  bg.rotateY(-Math.PI / 2);
  bg.translate(6.5, 71, 0);
  part(bg, g, M_BLOCK, 1.75, 'main', { thr: 30 });
  // 1/4-28 mounting stud on the x- face
  part(cyl(3.1, 7, 24), g, M_STEEL, 1.75, 'hi', { pos: [-7.1 - 3.5, 86, 0], rot: [0, 0, Math.PI / 2] });
  for (let i = 0; i < 7; i++) part(new THREE.TorusGeometry(3.1, 0.3, 6, 24), g, M_STEEL_D, 0, null, { pos: [-7.6 - i * 0.9, 86, 0], rot: [0, Math.PI / 2, 0] });
  const mark = decal(14, 18, (g2, w, h, k, s) => {
    const mm = (v) => v * s;
    g2.fillStyle = g2.strokeStyle = k.holo ? k.ink : '#5a5d62';
    fitText(g2, 'ACCELEROMETER', mm(7), mm(2.6), mm(12), 700, 'center', ARIAL);
    fitText(g2, '100 mV/g · ±50 g', mm(7), mm(5.4), mm(11), 500, 'center', ARIAL);
    fitText(g2, '0.5 – 10 kHz', mm(7), mm(8.2), mm(8), 500, 'center', ARIAL);
    fitText(g2, 'S/N 0722', mm(7), mm(11), mm(7), 500, 'center', ARIAL);
    g2.lineWidth = mm(0.35);
    g2.beginPath(); g2.arc(mm(5.2), mm(14.6), mm(1.4), 0.5, 2 * Math.PI - 0.5); g2.stroke();
    g2.beginPath(); g2.arc(mm(8.6), mm(14.6), mm(1.4), 0.5, 2 * Math.PI - 0.5); g2.stroke();
    g2.beginPath(); g2.moveTo(mm(7.6), mm(14.6)); g2.lineTo(mm(8.9), mm(14.6)); g2.stroke();
  }, { res: 24 });
  mark.position.set(0, 83.5, 9.65);
  g.add(mark);
}
// the cable itself: a tube rebuilt every frame along the rope
const RS = 10;
const tubeGeo = new THREE.BufferGeometry();
tubeGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(CAB.N * RS * 3), 3));
tubeGeo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(CAB.N * RS * 3), 3));
{
  const idx = [];
  for (let i = 0; i < CAB.N - 1; i++) for (let j = 0; j < RS; j++) { const a = i * RS + j, b = i * RS + (j + 1) % RS; idx.push(a, a + RS, b, b, a + RS, b + RS); }
  tubeGeo.setIndex(idx);
}
const tubePaint = new THREE.Mesh(tubeGeo, M_CABLE), tubeHolo = new THREE.Mesh(tubeGeo, holo(1));
tubePaint.frustumCulled = tubeHolo.frustumCulled = false;
cableRoot.add(tubePaint, tubeHolo);
info([tubePaint, tubeHolo], 'Cabo do acelerômetro', 'Arraste para puxar');
info(plugG, 'Conector push-pull', 'Entra no Channel · ponto vermelho na chave');
info(coupG, 'Conector em linha', 'Corpo moldado · anel vermelho');
info(sensG, 'Acelerômetro', '100 mV/g · ±50 g · saída lateral');

const COUP = { a: Math.round(16 / SEG), b: Math.round(23 / SEG) };
// ═══════════════ ON THE FLOOR ═══════════════
// The floor is y = 0 (cm). `dev` is the collector (mm, scale 0.1, origin at its bottom centre); it is carried:
// lifted to take the battery out, and lifted out of the case to put it down beside it. The case (with the strap)
// and the battery have holders of their own, so they can stay on the floor while the collector moves.
const FLOOR = 0, CASE_UP = 0.34; // the case's floor lifts the collector 3.4 mm
const caseHolder = new THREE.Group(), batHolder = new THREE.Group();
caseHolder.scale.setScalar(0.1);
batHolder.scale.setScalar(0.1);
root.add(caseHolder, batHolder);
caseHolder.add(caseRoot);
batHolder.add(battery);
const HOME = new THREE.Vector3(0, FLOOR + CASE_UP, 0); // in its case
const CASE_ASIDE = new THREE.Vector3(-30, FLOOR + CASE_UP, 1); // the case, once dragged off the collector
const RISE = 25.2; // clears the top of the case (22.7 cm) with room to spare
const LIFT = 15; // how high it is held to take the battery out
// the battery's place on the floor: standing up, front left, turned a little towards the viewer
const BAT_REST = { c: new THREE.Vector3(-25, FLOOR + 5.21, 17), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.5, 0)) };
const BAT_C = new THREE.Vector3(BX, 1.2 + BAT.l / 2, BZ); // its centre in the collector's frame (mm)

// ---- obstacles for the cable and the strap: boxes with rounded edges, world cm
const box3 = () => ({ c: new THREE.Vector3(), h: new THREE.Vector3(), r: 1.2, on: true });
const DEV_BOX = box3(), CASE_BOX = box3();
function pushBox(p, b, pad) {
  if (!b.on) return false;
  const hx = b.h.x + pad, hy = b.h.y + pad, hz = b.h.z + pad, r = Math.min(b.r + pad, hx, hy, hz);
  const dx = p.x - b.c.x, dy = p.y - b.c.y, dz = p.z - b.c.z, ix = hx - r, iy = hy - r, iz = hz - r;
  const qx = clamp(dx, -ix, ix), qy = clamp(dy, -iy, iy), qz = clamp(dz, -iz, iz);
  const ex = dx - qx, ey = dy - qy, ez = dz - qz, L = Math.hypot(ex, ey, ez);
  if (L >= r) return false;
  if (L > 1e-6) { const k = r / L; p.set(b.c.x + qx + ex * k, b.c.y + qy + ey * k, b.c.z + qz + ez * k); return true; }
  const pen = [ix - Math.abs(dx), iy - Math.abs(dy), iz - Math.abs(dz)], a = pen.indexOf(Math.min(...pen));
  if (a === 0) p.x = b.c.x + Math.sign(dx || 1) * hx; else if (a === 1) p.y = b.c.y + Math.sign(dy || 1) * hy; else p.z = b.c.z + Math.sign(dz || 1) * hz;
  return true;
}

// ---- a rope: Verlet nodes, fixed spacing, elastic bending, a minimum bend radius, the floor and the boxes.
// Pinned nodes follow `pins` (node → world position) and weigh nothing in the constraints.
const GRAV = -981, STEP = 1 / 240;
function makeRope(points, seg, o) {
  const p = points.map((v) => v.clone());
  return { p, q: p.map((v) => v.clone()), n: p.length, seg, pins: new Map(), hit: new Uint8Array(p.length), ...o };
}
function stepRope(R, h) {
  const { p, q, n, pins } = R, tv = new THREE.Vector3(), w = (i) => (pins.has(i) ? 0 : 1);
  for (let i = 0; i < n; i++) {
    if (pins.has(i)) continue;
    tv.copy(p[i]).sub(q[i]).multiplyScalar(R.damp);
    q[i].copy(p[i]);
    p[i].add(tv);
    p[i].y += GRAV * h * h;
  }
  for (const [i, v] of pins) { q[i].copy(p[i]); p[i].copy(v); }
  const collide = () => {
    for (let i = 0; i < n; i++) {
      if (pins.has(i)) continue;
      const pad = R.pad(i);
      let hit = 0;
      if (p[i].y < FLOOR + pad) { p[i].y = FLOOR + pad; hit = 1; }
      for (const b of R.boxes) if (pushBox(p[i], b, pad)) hit = 1;
      if (R.hand) for (const c of HAND_CAPS) if (c.on && pushCap(p[i], c, pad + R.hand)) hit = 1;
      R.hit[i] = hit;
    }
    if (R.keep) R.keep(p);
  };
  for (let it = 0; it < R.iter; it++) {
    stretchPass(p, R.seg, w);
    curvePass(p, R.bend, w);
    bendPass(p, R.seg, R.straight, w, 0.8);
    collide();
  }
  // lengths last, so the rope never ends up stretched; on the last passes it also rides over the other rope
  for (let k = 0; k < 4; k++) { stretchPass(p, R.seg, w); collide(); if (R.over) over(R, R.over); }
  // friction: what lies on the floor or on a box keeps its place instead of sliding
  for (let i = 0; i < n; i++) if (R.hit[i] && !pins.has(i)) q[i].lerp(p[i], R.fric);
}

// a rope lying across another one rides over it instead of through it (the strap is flat: a 1.25 cm reach)
function over(R, O) {
  const { p } = R, reach = O.reach + R.pad(2);
  for (let i = 0; i < R.n; i++) {
    if (R.pins.has(i) || p[i].y > FLOOR + 3) continue;
    for (let j = 0; j < O.n; j++) {
      const o = O.p[j], dx = p[i].x - o.x, dz = p[i].z - o.z;
      if (dx * dx + dz * dz > reach * reach) continue;
      const y = o.y + O.top + R.pad(i);
      if (p[i].y < y && Math.abs(p[i].y - o.y) < 1.2) { p[i].y = y; R.hit[i] = 1; }
    }
  }
}

// ═══════════════ THE CABLE ═══════════════
// 85 cm from the plug to the accelerometer. The sensor end lies on the floor; the plug end is in Channel, in the
// "hand" (while it is taken out or put back) or free on the floor.
const SOCK_MM = new THREE.Vector3(CHAN.x, PLATE.y + 4.4, CHAN.z); // the mouth of Channel, collector frame (mm)
const sockW = new THREE.Vector3();
const CAB_PAD = (i) => (i >= CAB.N - 3 ? 0.95 : i <= 1 ? 0.48 : CAB.r); // the plug is ~1 cm across // the accelerometer block is 1.8 cm across
const cable = makeRope([], SEG, {
  iter: 20, damp: 0.992, fric: 0.85, boxes: [DEV_BOX, CASE_BOX], pad: CAB_PAD,
  bend: (i) => 0.12 + 0.6 * (1 - smooth(3, 20, Math.min(i, CAB.N - 1 - i))),
  straight: (i) => (i < 10 || i > CAB.N - 9 ? 0.995 : 0.975),
});
// in: in Channel (simulated) · wind / unwind: being coiled or uncoiled · coil: coiled beside the collector, still
const plug = { state: 'in', pos: new THREE.Vector3() };

// ═══════════════ THE STRAP ═══════════════
// The shoulder loop: 82 cm of webbing between the two runs on the case, lying spread on the floor behind it.
const STRAP = { L: 82, N: 83, w: 2.5, t: 0.16 };
const STRAP_EXIT = [new THREE.Vector3(-116, 198, 0), new THREE.Vector3(116, 198, 0)]; // case frame, mm
const exitW = [new THREE.Vector3(), new THREE.Vector3()];
const strap = makeRope([], STRAP.L / (STRAP.N - 1), {
  hand: 1.0, // the strap is wide: it lies over the fingers, never between them
  iter: 14, damp: 0.985, fric: 0.92, boxes: [CASE_BOX, DEV_BOX], pad: () => STRAP.t / 2 + 0.02,
  bend: () => 0.06, straight: () => 0.9,
});
// the ribbon: four faces along the nodes, rebuilt each frame; lies flat on the floor, faces out where it hangs
const strapGeo = new THREE.BufferGeometry();
{
  const n = STRAP.N, idx = [], uv = new Float32Array(n * 8 * 2);
  for (let f = 0; f < 4; f++) for (let i = 0; i < n - 1; i++) { const a = f * n * 2 + i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  for (let f = 0; f < 4; f++) for (let i = 0; i < n; i++) for (let s = 0; s < 2; s++) { const o = (f * n * 2 + i * 2 + s) * 2; uv[o] = (i * strap.seg * 10) / 4; uv[o + 1] = s * 25 / 4; }
  strapGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 8 * 3), 3));
  strapGeo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  strapGeo.setIndex(idx);
}
const strapMesh = new THREE.Mesh(strapGeo, M_WEB);
strapMesh.frustumCulled = false;
root.add(strapMesh);
const SW_ = [], ST_ = [], SN_ = [];
cable.over = { get p() { return strap.p; }, get n() { return strap.p.length; }, top: STRAP.t / 2, reach: STRAP.w / 2 };
for (let i = 0; i < STRAP.N; i++) { SW_.push(new THREE.Vector3()); ST_.push(new THREE.Vector3()); SN_.push(new THREE.Vector3()); }
function updateStrapMesh() {
  const { p } = strap, n = STRAP.N, pa = strapGeo.attributes.position.array, tv = new THREE.Vector3(), pref = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    const t = ST_[i].copy(p[Math.min(n - 1, i + 1)]).sub(p[Math.max(0, i - 1)]).normalize();
    // where it lies on the floor its face looks up; where it hangs it faces out from the case
    const lie = 1 - smooth(FLOOR + 0.6, FLOOR + 4, p[i].y);
    pref.set(Math.sign(p[i].x - CASE_BOX.c.x) || 1, 0, 0).multiplyScalar(1 - lie).addScaledVector(UPV, lie + 0.001);
    pref.addScaledVector(t, -pref.dot(t));
    if (pref.lengthSq() < 1e-6) pref.copy(SN_[Math.max(0, i - 1)]);
    SN_[i].copy(pref.normalize());
    SW_[i].crossVectors(t, SN_[i]).normalize();
    if (i && SW_[i].dot(SW_[i - 1]) < 0) SW_[i].negate();
  }
  // a little smoothing of the width direction, so the webbing twists gently
  for (let k = 0; k < 2; k++) for (let i = 1; i < n - 1; i++) SW_[i].add(tv.copy(SW_[i - 1]).add(SW_[i + 1]).multiplyScalar(0.5)).normalize();
  const faces = [[[1, -1], [1, 1]], [[-1, 1], [-1, -1]], [[1, 1], [-1, 1]], [[-1, -1], [1, -1]]];
  for (let f = 0; f < 4; f++) for (let i = 0; i < n; i++) {
    SN_[i].crossVectors(SW_[i], ST_[i]).normalize();
    for (let s = 0; s < 2; s++) {
      const [sn, sw] = faces[f][s], o = (f * n * 2 + i * 2 + s) * 3;
      pa[o] = p[i].x + SN_[i].x * sn * STRAP.t / 2 + SW_[i].x * sw * STRAP.w / 2;
      pa[o + 1] = p[i].y + SN_[i].y * sn * STRAP.t / 2 + SW_[i].y * sw * STRAP.w / 2;
      pa[o + 2] = p[i].z + SN_[i].z * sn * STRAP.t / 2 + SW_[i].z * sw * STRAP.w / 2;
    }
  }
  strapGeo.attributes.position.needsUpdate = true;
  strapGeo.computeVertexNormals();
}

// ---- the hand, as the strap and the collector feel it (see THE HAND): the capsules of its bones, which the strap
// cannot go through; the lift; and the collector's sway in the hand, about the wrist
const minJerk = (t) => t * t * t * (10 - 15 * t + 6 * t * t);
const HAND_CAPS = Array.from({ length: 40 }, () => ({ a: new THREE.Vector3(), b: new THREE.Vector3(), r: 0, on: false }));
function pushCap(p, c, pad) {
  const dx = c.b.x - c.a.x, dy = c.b.y - c.a.y, dz = c.b.z - c.a.z, l2 = dx * dx + dy * dy + dz * dz;
  const t = l2 > 1e-9 ? clamp(((p.x - c.a.x) * dx + (p.y - c.a.y) * dy + (p.z - c.a.z) * dz) / l2, 0, 1) : 0;
  const qx = c.a.x + dx * t, qy = c.a.y + dy * t, qz = c.a.z + dz * t, ex = p.x - qx, ey = p.y - qy, ez = p.z - qz;
  const L = Math.sqrt(ex * ex + ey * ey + ez * ez), r = c.r + pad;
  if (L >= r) return false;
  if (L < 1e-6) p.set(qx + r, qy, qz); else p.set(qx + (ex / L) * r, qy + (ey / L) * r, qz + (ez / L) * r);
  return true;
}
const CARRY = { th: 0, w: 0, ph: 0, v: 0 };
const LIFT_AT = [0.74, 1];
const liftOf = (hold) => HOLD_LIFT * minJerk(smooth(LIFT_AT[0], LIFT_AT[1], hold));
const carryQ = new THREE.Quaternion(), carryP = new THREE.Vector3(), carryE = new THREE.Euler();
function carryApply(o) {
  o.position.sub(carryP).applyQuaternion(carryQ).add(carryP);
  o.quaternion.premultiply(carryQ);
}

// ═══════════════ WHERE EVERYTHING IS ═══════════════
// The case, the battery and the plug each move on a 0..1 clock. From those clocks: the collector's pose, the
// holders, the boxes and the pins of both ropes.
const K = { case: 0, bat: 0, hold: 0 }; const HOLD_LIFT = 26; // case: 0 in the case, 1 out and set aside · bat: 0 in, 1 out on the floor
const devPos = new THREE.Vector3(), batPos = new THREE.Vector3(), batQ = new THREE.Quaternion(), tq = new THREE.Quaternion();
const outPos = new THREE.Vector3(), tv3 = new THREE.Vector3();
function pose(lite = false) {
  // the case off: the collector is lifted with the case on, the case is pulled down off it to the floor and dragged
  // aside, then the collector is put back down where it was (on the floor, without the case). Back on: the reverse.
  const u = K.case, lifted = smooth(0, 0.28, u) - smooth(0.78, 1, u), drop = smooth(0.3, 0.52, u), drag = smooth(0.52, 0.78, u);
  devPos.set(HOME.x, lerp(CASE_UP, FLOOR, smooth(0.3, 0.78, u)) + RISE * lifted, HOME.z);
  devPos.y += LIFT * (smooth(0, 0.2, K.bat) - smooth(0.82, 1, K.bat));
  devPos.y += liftOf(K.hold); // held in the hand
  dev.position.copy(devPos);
  dev.quaternion.identity();
  const inCase = drop <= 0;
  if (inCase) caseHolder.position.copy(devPos);
  else caseHolder.position.set(lerp(HOME.x, CASE_ASIDE.x, drag), lerp(devPos.y, CASE_ASIDE.y, drop), lerp(HOME.z, CASE_ASIDE.z, drag));
  // dragged on the floor it twists a little, as when pulled by one side
  caseHolder.rotation.set(0, 0.12 * Math.sin(Math.PI * drag), 0);
  // the battery: in the bay, sliding down out of it, then across and down to stand on the floor
  const kb = K.bat, slide = smooth(0.3, 0.55, kb), go = smooth(0.55, 0.82, kb);
  doorSlide.position.x = BX + smooth(0.2, 0.3, kb) * (doorW - 9);
  outPos.copy(devPos).add(tv3.set(0, -0.1 * BAT_SLIDE * slide, 0));
  if (go <= 0) { batPos.copy(outPos); batQ.identity(); }
  else {
    // the holder pose that puts the battery's centre at BAT_REST, standing
    const restPos = tv3.copy(BAT_C).multiplyScalar(0.1).applyQuaternion(BAT_REST.q).negate().add(BAT_REST.c);
    batQ.identity().slerp(BAT_REST.q, go);
    batPos.copy(outPos).lerp(restPos, go);
    batPos.y += Math.sin(Math.PI * go) * 2.5;
  }
  batHolder.position.copy(batPos);
  batHolder.quaternion.copy(batQ);
  // in the hand it sways about the wrist (the battery is in, the case on)
  if (K.hold >= LIFT_AT[0]) { carryFrame(); carryApply(dev); carryApply(caseHolder); carryApply(batHolder); }
  // obstacles: the collector alone when it is out of its case; otherwise the case takes it in
  // standing on the floor, a box reaches below it, so nothing can slip under the collector or the case
  const below = (y) => 5 * (1 - smooth(0, 2.5, y - FLOOR));
  DEV_BOX.on = !inCase;
  const db = below(devPos.y);
  DEV_BOX.c.set(devPos.x, devPos.y + 11.8 - db / 2, devPos.z);
  DEV_BOX.h.set(8.05, 11.85 + db / 2, 2.55);
  const cy = caseHolder.position.y - CASE_UP, cb = below(cy);
  CASE_BOX.c.set(caseHolder.position.x, cy + 11.65 - cb / 2, caseHolder.position.z);
  CASE_BOX.h.set(11.2, 11.95 + cb / 2, 3.2);
  // the ropes' pins (lite: only the matrices the pins need, for the strap's simulation steps)
  if (lite) {
    for (const o of [dev, caseHolder]) { o.updateMatrix(); o.matrixWorld.multiplyMatrices(root.matrixWorld, o.matrix); }
    caseRoot.matrixWorld.multiplyMatrices(caseHolder.matrixWorld, caseRoot.matrix);
    caseG.matrixWorld.multiplyMatrices(caseRoot.matrixWorld, caseG.matrix);
  } else root.updateMatrixWorld(true);
  dev.localToWorld(sockW.copy(SOCK_MM));
  cable.pins.clear();
  if (plug.state === 'in') {
    plug.pos.copy(sockW).addScaledVector(UPV, CAB.plug);
    cable.pins.set(0, plug.pos.clone());
    cable.pins.set(1, plug.pos.clone().addScaledVector(UPV, SEG));
  }
  STRAP_EXIT.forEach((e, k) => caseG.localToWorld(exitW[k].copy(e)));
  strap.pins.clear();
  strap.pins.set(0, exitW[0].clone()); strap.pins.set(1, exitW[0].clone().addScaledVector(DOWNV, strap.seg));
  strap.pins.set(STRAP.N - 1, exitW[1].clone()); strap.pins.set(STRAP.N - 2, exitW[1].clone().addScaledVector(DOWNV, strap.seg));
}

// ---- behind: plugged in, the cable always leaves the collector backwards; the strap's loop lies behind the case
// Plugged in, the cable is not simulated: it follows a tidy run, up out of Channel, back over the top edge, down
// behind the collector, round in a loop low behind it on the right and up to the accelerometer, which stands in the
// air beside the collector. The whole run goes with the collector when it is lifted.
const CONN_PTS = [[0, 1.5, 0], [0.4, 3, -1.2], [1, 2.4, -4]];
const CONN_RUN = [[3, 20, -6.2], [4, 8, -7.5], [9, 2.5, -13], [20, 2.5, -14], [27, 4, -7], [25, 7, 1], [19, 10.5, 3], [18, 12.5, 3]];
const connTarget = Array.from({ length: CAB.N }, () => new THREE.Vector3());
function connLayout() {
  const d = devPos, P = sockW.clone().addScaledVector(UPV, CAB.plug);
  const pts = [P, ...CONN_PTS.map(([x, y, z]) => P.clone().add(new THREE.Vector3(x, y, z))), ...CONN_RUN.map(([x, y, z]) => new THREE.Vector3(d.x + x, d.y + y, d.z + z))];
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  curve.arcLengthDivisions = 300;
  for (let i = 0; i < CAB.N; i++) {
    const t = connTarget[i];
    curve.getPointAt(i / (CAB.N - 1), t);
    t.y = Math.max(t.y, FLOOR + CAB_PAD(i));
  }
  connTarget[0].copy(P);
  connTarget[1].copy(P).addScaledVector(UPV, SEG);
  return connTarget;
}
function followConn(dt) {
  const T = connLayout(), k = 1 - Math.exp(-dt * 14);
  for (let i = 0; i < CAB.N; i++) { cable.p[i].lerp(T[i], i <= 1 ? 1 : k); cable.q[i].copy(cable.p[i]); }
}
strap.keep = (p) => {
  const zb = CASE_BOX.c.z - 1.5, back = CASE_BOX.c.z - 15;
  for (let i = 4; i < STRAP.N - 4; i++) {
    if (p[i].z > zb) p[i].z = zb;
    // what lies on the floor is drawn backwards, so the loop always ends up behind the case
    if (p[i].y < FLOOR + 0.6 && p[i].z > back) p[i].z -= 0.004;
  }
};

// ---- off: the plug comes straight up out of Channel and the cable is wound into a neat coil beside the collector,
// where it stays put. On: it unwinds back to its place behind the collector and the plug is pushed home.
const morph = { t: 0, dur: 3.4, w: 0.38, out: true, from: [], to: [], d: null };
function coilLayout() {
  // beside the collector, on the side away from the case when the collector has been taken out of it
  const side = 1, C = new THREE.Vector3(HOME.x + side * 18, FLOOR, HOME.z + 1); // where the collector stands on the floor
  const out = [], N = CAB.N, TAIL = 7;
  let th = side > 0 ? Math.PI : 0, turn = 0;
  for (let i = 0; i < N - TAIL; i++) {
    const r = 4.6 - 0.35 * Math.floor(turn);
    out.push(new THREE.Vector3(C.x + Math.cos(th) * r, FLOOR + (i <= 1 ? 0.48 : 0.27 + 0.44 * turn), C.z + Math.sin(th) * r));
    th -= side * SEG / r;
    turn += SEG / (2 * Math.PI * r);
  }
  // the accelerometer end laid across the top of the coil
  const last = out[out.length - 1], dir = new THREE.Vector3(C.x - last.x, 0, C.z - last.z).normalize(), y = FLOOR + 0.27 + 0.44 * turn + 0.7;
  for (let k = 1; k <= TAIL; k++) out.push(last.clone().addScaledVector(dir, SEG * k).setY(y));
  return out;
}
function wind() {
  Object.assign(morph, { t: 0, out: true, from: cable.p.map((v) => v.clone()), to: coilLayout(), d: (i) => 0.14 + 0.46 * (i / CAB.N) });
  plug.state = 'wind';
}
function unwind() {
  const to = connLayout().map((v) => v.clone());
  // the accelerometer end goes first, the plug last
  Object.assign(morph, { t: 0, out: false, from: cable.p.map((v) => v.clone()), to, d: (i) => 0.46 * (1 - i / CAB.N) });
  plug.state = 'unwind';
}
function updateMorph(dt) {
  morph.t += dt;
  const e = Math.min(1, morph.t / morph.dur), N = CAB.N, mid = new THREE.Vector3(), up = new THREE.Vector3();
  for (let i = 0; i < N; i++) {
    const p = cable.p[i];
    let a = morph.from[i], b = morph.to[i];
    const u = smooth(0, 1, (e - morph.d(i)) / morph.w);
    if (i <= 1) {
      // the plug: straight up out of Channel first, or straight down into it at the end
      up.copy(sockW).addScaledVector(UPV, CAB.plug + 5 + i * SEG);
      if (morph.out) { if (e < 0.14) { p.copy(a).lerp(up, smooth(0, 0.14, e)); continue; } a = up; }
      else { if (e >= 0.86) { p.copy(up).lerp(b, smooth(0.86, 1, e)); continue; } b = up; }
    }
    // an arc over, never through: lifted in the middle, then pushed out of the collector and the case
    mid.copy(a).add(b).multiplyScalar(0.5);
    mid.y = Math.max(a.y, b.y) + 3 + 0.2 * a.distanceTo(b);
    const s = 1 - u;
    p.set(s * s * a.x + 2 * s * u * mid.x + u * u * b.x, s * s * a.y + 2 * s * u * mid.y + u * u * b.y, s * s * a.z + 2 * s * u * mid.z + u * u * b.z);
    const pad = CAB_PAD(i);
    if (p.y < FLOOR + pad) p.y = FLOOR + pad;
    for (const bx of cable.boxes) pushBox(p, bx, pad);
  }
  for (let i = 0; i < N; i++) cable.q[i].copy(cable.p[i]);
  if (e >= 1) plug.state = morph.out ? 'coil' : 'in';
}

// ---- first layout, settled once: the cable from Channel back over the top and down behind the collector, lying
// away behind it on the right; the strap down both sides and its loop spread on the floor behind the case
pose();
{
  const P0 = plug.pos.clone().addScaledVector(UPV, SEG);
  const guide = new THREE.CatmullRomCurve3([plug.pos.clone(), P0, P0.clone().add(new THREE.Vector3(0.5, 3, -1)), new THREE.Vector3(3, 29, -4.5), new THREE.Vector3(4.5, 20, -6), new THREE.Vector3(6, 8, -7.5), new THREE.Vector3(9, 0.4, -12), new THREE.Vector3(18, 0.4, -19), new THREE.Vector3(30, 0.4, -21), new THREE.Vector3(40, 0.4, -15)], false, 'centripetal');
  guide.getSpacedPoints(CAB.N - 1).forEach((v) => { cable.p.push(v.clone()); cable.q.push(v.clone()); });
  cable.n = CAB.N;
  cable.hit = new Uint8Array(CAB.N);
  for (let k = 0; k < 1600; k++) stepRope(cable, STEP);
  const [L, Rr] = exitW, j = (x, z) => new THREE.Vector3(x, 0.2, z);
  const sg = new THREE.CatmullRomCurve3([L, L.clone().add(new THREE.Vector3(-0.3, -10, 0.3)), j(-12.8, -3), j(-15.5, -10), j(-9.5, -16), j(0, -17.5), j(9.5, -15), j(14.5, -9), j(12.8, -3), Rr.clone().add(new THREE.Vector3(0.3, -10, 0.3)), Rr], false, 'centripetal');
  sg.getSpacedPoints(STRAP.N - 1).forEach((v, i) => { const w = Math.sin(i * 0.7) * 0.6; v.x += w * 0.5; v.z += w; strap.p.push(v.clone()); strap.q.push(v.clone()); });
  strap.n = STRAP.N;
  strap.hit = new Uint8Array(STRAP.N);
  for (let k = 0; k < 900; k++) stepRope(strap, STEP);
  connLayout().forEach((v, i) => { cable.p[i].copy(v); cable.q[i].copy(v); });
}

// ---- drawing the cable along its rope, with the plug, the coupler and the accelerometer on it
const frame = { n: new THREE.Vector3(), b: new THREE.Vector3(), t: new THREE.Vector3() };
const UPY = new THREE.Vector3(0, 1, 0);
function poseAlong(g, at, dir) { g.position.copy(at); g.quaternion.setFromUnitVectors(UPY, dir); }
function updateCable() {
  const { p } = cable, N = CAB.N, pa = tubeGeo.attributes.position.array, na = tubeGeo.attributes.normal.array, tv = new THREE.Vector3(), tw = new THREE.Vector3();
  frame.t.copy(p[1]).sub(p[0]).normalize();
  frame.n.set(1, 0, 0).addScaledVector(frame.t, -frame.t.x).normalize();
  for (let i = 0; i < N; i++) {
    tv.copy(p[Math.min(N - 1, i + 1)]).sub(p[Math.max(0, i - 1)]).normalize();
    frame.n.addScaledVector(tv, -frame.n.dot(tv)).normalize();
    frame.b.crossVectors(tv, frame.n);
    for (let j = 0; j < RS; j++) {
      const a = (j / RS) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), o = (i * RS + j) * 3;
      const nx = frame.n.x * c + frame.b.x * s, ny = frame.n.y * c + frame.b.y * s, nz = frame.n.z * c + frame.b.z * s;
      pa[o] = p[i].x + nx * CAB.r; pa[o + 1] = p[i].y + ny * CAB.r; pa[o + 2] = p[i].z + nz * CAB.r;
      na[o] = nx; na[o + 1] = ny; na[o + 2] = nz;
    }
  }
  tubeGeo.attributes.position.needsUpdate = true;
  tubeGeo.attributes.normal.needsUpdate = true;
  tubeGeo.computeBoundingSphere();
  // the plug: in Channel it stands straight in the socket; otherwise its tip points back from the cable's start,
  // never into the floor
  if (plug.state === 'in') poseAlong(plugG, sockW, UPV);
  else {
    tv.copy(p[1]).sub(p[0]).normalize();
    tv.y = Math.min(tv.y, (p[0].y - FLOOR - 0.45) / CAB.plug);
    tv.normalize();
    poseAlong(plugG, tw.copy(p[0]).addScaledVector(tv, -CAB.plug), tv);
  }
  tv.copy(p[COUP.b]).sub(p[COUP.a]).normalize();
  poseAlong(coupG, p[COUP.a], tv);
  // the accelerometer along the last link, lying on the floor rather than in it
  tv.copy(p[N - 1]).sub(p[N - 2]);
  tv.y = Math.max(tv.y, 0);
  poseAlong(sensG, p[N - 1], tv.normalize());
}

// radio waves from the antenna while it syncs
const WAVES = Array.from({ length: 4 }, () => {
  const m = new THREE.Mesh(new THREE.RingGeometry(0.94, 1, 96), new THREE.MeshBasicMaterial({ color: BLUE_HI, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  scene.add(m);
  return m;
});

// ═══════════════ ONLY THE PAINTED MODEL ═══════════════
// The site shows the painted collector: the hologram fill and its edges go, nothing is clipped.
{
  const kill = [];
  scene.traverse((o) => { const m = o.material; if (m && !Array.isArray(m) && (LAYER.holo.includes(m) || LAYER.line.includes(m))) kill.push(o); });
  for (const o of kill) o.removeFromParent();
  PLANES.paint.set(UPV, 1e6);
  // the radio waves over a light page: plain blue rings instead of added light
  for (const w of WAVES) { w.material.blending = THREE.NormalBlending; w.material.color.set('#2f7de0'); }
  root.traverse((o) => { if (o.isMesh && o !== strapMesh) { o.castShadow = true; o.receiveShadow = true; } });
  strapMesh.castShadow = strapMesh.receiveShadow = true;
  tubePaint.castShadow = true;
}

for (const w of WAVES) w.visible = false;
ledStatus.material.opacity = 0;

const HAND_S = 0.95;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const AX = V(1, 0, 0), AY = V(0, 1, 0), AZ = V(0, 0, 1);
const qAx = (a, r) => new THREE.Quaternion().setFromAxisAngle(a, r);
const basisQ = (Y, Z) => {
  const y = Y.clone().normalize(), z = Z.clone().addScaledVector(y, -Z.dot(y)).normalize();
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(y, z), y, z));
};
const bez = (a, b, c, d, t) => { const u = 1 - t; return a.clone().multiplyScalar(u * u * u).addScaledVector(b, 3 * u * u * t).addScaledVector(c, 3 * u * t * t).addScaledVector(d, t * t * t); };

// ---- anatomy. Each finger: the base and the head of its metacarpal, its three phalanges (joint to joint; the last
// to the tip), its radius at the knuckle, the two joints and the tip; its spread (towards the little finger), the
// tilt of its bending axis (bent fingers point towards the base of the thumb) and how much its metacarpal cups.
const FINGERS = [
  { base: V(1.45, 2.6, -0.1), head: V(2.75, 8.8, 0), L: [3.4, 2.02, 1.66], r: [0.91, 0.845, 0.77, 0.67], spread: -0.08, conv: 0.0, arch: 0 },
  { base: V(0.35, 2.7, -0.1), head: V(0.85, 9.15, 0), L: [3.77, 2.35, 1.75], r: [0.93, 0.865, 0.79, 0.69], spread: 0, conv: 0.0, arch: 0 },
  { base: V(-0.75, 2.6, -0.1), head: V(-1.1, 8.75, 0), L: [3.54, 2.25, 1.7], r: [0.875, 0.805, 0.73, 0.635], spread: 0.07, conv: 0.01, arch: 0.14 },
  { base: V(-1.75, 2.8, -0.1), head: V(-2.85, 7.95, 0), L: [2.8, 1.7, 1.56], r: [0.77, 0.71, 0.645, 0.565], spread: 0.17, conv: 0.05, arch: 0.32 },
];
const THUMB = { cmc: V(1.9, 2.3, 0.7), L: [3.9, 2.4, 1.95], r: [1.02, 0.95, 0.9, 0.81], dir: V(0.66, 0.6, 0.45), pad: V(-0.6, 0.05, 0.8) };
const THUMB_Q0 = basisQ(THUMB.dir, THUMB.pad);
const LIM = { f: [[-0.3, 0.3], [-0.45, 1.6], [0, 1.9], [-0.15, 1.35]], t: [[-0.7, 1.25], [-1.6, 1.15], [-0.7, 1.9], [-0.3, 0.95], [-0.45, 1.3]], arch: [0, 1] };
const clampPose = (p) => ({ f: p.f.map((a) => a.map((v, k) => clamp(v, LIM.f[k][0], LIM.f[k][1]))), arch: clamp(p.arch, 0, 1), t: p.t.map((v, k) => clamp(v, LIM.t[k][0], LIM.t[k][1])) });
const lerpPose = (a, b, k) => ({ f: a.f.map((x, i) => x.map((v, j) => lerp(v, b.f[i][j], k))), arch: lerp(a.arch, b.arch, k), t: a.t.map((v, j) => lerp(v, b.t[j], k)) });
// at rest (relaxed, half closed) and opened wide while it reaches
const RELAX = { f: [[0, 0.38, 0.5, 0.3], [0, 0.44, 0.56, 0.33], [0.02, 0.5, 0.6, 0.35], [0.06, 0.56, 0.62, 0.36]], arch: 0.3, t: [0.2, 0.35, 0.05, 0.2, 0.25] };
const OPEN = { f: [[-0.1, 0.12, 0.26, 0.14], [-0.03, 0.14, 0.28, 0.15], [0.05, 0.18, 0.3, 0.16], [0.15, 0.24, 0.34, 0.18]], arch: 0.12, t: [0.1, 0.9, -0.2, 0.05, 0.1] };

// ---- the bones from the joint angles: each finger's points (knuckle, the two joints, the centre of the tip) and the
// frame of each phalanx (y along it, z to its pad); the thumb likewise from its base
function fk(p, thumbOnly = false) {
  const F = thumbOnly ? null : FINGERS.map((f, i) => {
    const [abd, mcp, pip, dip] = p.f[i];
    const qa = qAx(AX, f.arch * p.arch);
    const head = f.head.clone().sub(f.base).applyQuaternion(qa).add(f.base);
    let q = qa.clone().multiply(qAx(AZ, f.spread + abd)).multiply(qAx(AY, f.conv));
    const P = [head], Q = [];
    [mcp, pip, dip].forEach((a, k) => {
      q = q.clone().multiply(qAx(AX, a));
      Q.push(q);
      P.push(P[k].clone().add(AY.clone().applyQuaternion(q).multiplyScalar(f.L[k] - (k === 2 ? f.r[3] : 0))));
    });
    return { P, Q, r: f.r, base: f.base, head, qa };
  });
  const [cf, ca, cr, tm, ti] = p.t;
  // opposition: as the thumb's base bends across the palm, the thumb turns its pad towards the fingers
  let q = THUMB_Q0.clone().multiply(qAx(AZ, ca)).multiply(qAx(AX, cf)).multiply(qAx(AY, cr - 1.2 * clamp(cf, 0, 1.1)));
  const P = [THUMB.cmc.clone()], Q = [];
  [0, tm, ti].forEach((a, k) => {
    if (k) q = q.clone().multiply(qAx(AX, a));
    Q.push(q);
    P.push(P[k].clone().add(AY.clone().applyQuaternion(q).multiplyScalar(THUMB.L[k] - (k === 2 ? THUMB.r[3] : 0))));
  });
  return { F, T: { P, Q, r: THUMB.r } };
}
// the point of the thumb's pad that touches, and the way the pad faces (hand frame)
function thumbPad(T) {
  const q = T.Q[2], d = T.P[3].clone().sub(T.P[2]);
  return { c: T.P[2].clone().addScaledVector(d, 0.8).add(AZ.clone().applyQuaternion(q).multiplyScalar(0.78)), n: AZ.clone().applyQuaternion(q) };
}

// ---- what the hand touches, in the frame of the case (cm): the case (its front sunk to the collector's face inside
// the window, the red key pushed in by `press`) and, squashed flat, the hardware of its right side
const WIN = [[-70, 219], [70, 219], [70, 196], [64, 184], [64, 30], [54, 18], [-54, 18], [-64, 30], [-64, 184], [-70, 196]].map(([x, y]) => [x / 10, y / 10 + CASE_UP]);
function inWin(x, y) {
  let c = false;
  for (let i = 0, j = WIN.length - 1; i < WIN.length; j = i++) {
    const [xi, yi] = WIN[i], [xj, yj] = WIN[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const KEY = { x: PWR.x * 0.1, y: PWR.y * 0.1 + CASE_UP, z: (POCKET.floor + 0.12) * 0.1, r: (PWR.r + 0.8) * 0.1, travel: 0.09 };
const FACE_Z = LABEL.z * 0.1; // the collector's face, inside the window
const sdSeg2 = (px, pz, ax, az, bx, bz) => {
  const dx = bx - ax, dz = bz - az, t = clamp(((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz), 0, 1);
  return Math.hypot(px - ax - dx * t, pz - az - dz * t);
};
function sdShell(x, y, z, press = 0) {
  if (z > 1.5 && inWin(x, y)) {
    const kd = Math.hypot(x - KEY.x, y - KEY.y) < KEY.r ? KEY.z - KEY.travel * press : FACE_Z;
    return Math.max(z - kd, -y);
  }
  const ax = Math.abs(x), az = Math.abs(z);
  const e1 = ax - 8.39, e2 = az - 2.89, e3 = (ax + az - 10.18) * Math.SQRT1_2;
  const d2 = e1 <= 0 && e2 <= 0 && e3 <= 0 ? Math.max(e1, e2, e3) : Math.min(sdSeg2(ax, az, 8.39, 0, 8.39, 1.79), sdSeg2(ax, az, 8.39, 1.79, 7.29, 2.89), sdSeg2(ax, az, 7.29, 2.89, 0, 2.89));
  return y < 0 ? (d2 > 0 ? Math.hypot(d2, y) : -y) : d2;
}
// a capsule (case frame) for the squashed hardware
const capSD = (a, b, r) => {
  const d = b.clone().sub(a), l2 = d.lengthSq();
  return (x, y, z) => {
    const t = clamp(((x - a.x) * d.x + (y - a.y) * d.y + (z - a.z) * d.z) / l2, 0, 1);
    const px = x - a.x - d.x * t, py = y - a.y - d.y * t, pz = z - a.z - d.z * t;
    return Math.sqrt(px * px + py * py + pz * pz) - r;
  };
}

// ---- the hardware squashed (s: 0 as it hangs, 1 pressed flat under the palm), in the case's own frame (mm). The
// D-ring folds up against the side on its tab; the snap hook, hanging on the ring, turns on its swivel to lie flat
// and leans in; the doubled strap above it is pressed onto the side.
const RING_HINGE = V(93, 22, 0), RING_UP = 1.45, HOOK_TILT = 0.11;
const ringBar = (s) => V(RING_HINGE.x + 14 * Math.cos(RING_UP * s), RING_HINGE.y + 14 * Math.sin(RING_UP * s), 0);
function hookM(s) {
  const B0 = V(107, 22, 0), B = ringBar(s);
  return new THREE.Matrix4().makeTranslation(B.x, B.y, 0).multiply(new THREE.Matrix4().makeRotationZ(HOOK_TILT * s)).multiply(new THREE.Matrix4().makeTranslation(-B0.x, -B0.y, 0));
}
// the strap's points (and the stitches on it): by the eye they go with the hook; above it they are pressed onto the
// side (inner ply 85 mm out, outer ply 86.9), letting go higher up
function strapAt(p, s, outer, Mh) {
  const hooked = p.clone().applyMatrix4(Mh);
  const w = 1 - smooth(122, 168, p.y), dy = (hooked.y - p.y) * (1 - smooth(92, 176, p.y));
  const pressed = V(lerp(p.x, outer ? 86.9 : 85.0, w * s), p.y + dy, p.z);
  return hooked.lerp(pressed, smooth(88.5, 97, p.y));
}
let HW_S = -1;
// The strap hardware under each hand folds flat as the hand closes on it. The folding is described on the
// right-hand side of the case and mirrored (x -> -x) for the left one.
const MIRROR_X = new THREE.Matrix4().makeScale(-1, 1, 1);
function squashHW(s) {
  s = Math.round(s * 60) / 60;
  if (s === HW_S || !HW.S) return;
  HW_S = s;
  const Mh = hookM(s), m = new THREE.Matrix4(), q = new THREE.Quaternion();
  for (const side of [1, -1]) {
    const H = HW.S[side], mx = (v) => { v.x *= side; return v; };
    const qr = qAx(AZ, side * RING_UP * s), hinge = mx(RING_HINGE.clone());
    H.ring.quaternion.copy(qr);
    H.ring.position.copy(hinge).sub(hinge.clone().applyQuaternion(qr));
    H.hook.matrixAutoUpdate = false;
    if (side > 0) H.hook.matrix.copy(Mh); else H.hook.matrix.copy(MIRROR_X).multiply(Mh).multiply(MIRROR_X);
    const tw = qAx(AY, side * (Math.PI / 2) * s), piv = V(side * 107, 0, 0);
    H.hookAt = H.hookAt || H.hook.children.map((c) => c.position.clone());
    H.hook.children.slice(0, 2).forEach((c, i) => { c.quaternion.copy(tw); c.position.copy(H.hookAt[i]).sub(piv).applyQuaternion(tw).add(piv); });
    const pts = H.sidePts.map((p, i) => mx(strapAt(V(side * p.x, p.y, p.z), s, i >= H.nPly + H.nFold, Mh)));
    const g = H.side.children[0];
    g.geometry.dispose();
    g.geometry = HW.ribbon(pts, 25, 1.6);
    for (let i = H.st[0]; i < H.st[1]; i++) {
      const [p, d, len] = HW.stitch[i], p2 = mx(strapAt(V(side * p.x - 0.8, p.y, p.z), s, true, Mh).add(V(0.8, 0, 0)));
      q.setFromUnitVectors(AX, d);
      HW.sm.setMatrixAt(i, m.compose(p2, q, V(len, 1, 1)));
    }
  }
  HW.sm.instanceMatrix.needsUpdate = true;
}
// the squashed hardware as the hand feels it (case frame, cm)
const HW_SD = (() => {
  const B = ringBar(1).multiplyScalar(0.1).add(V(0, CASE_UP, 0)), H = RING_HINGE.clone().multiplyScalar(0.1).add(V(0, CASE_UP, 0));
  const top = V(107, 88, 0).applyMatrix4(hookM(1)).multiplyScalar(0.1).add(V(0, CASE_UP, 0));
  const caps = [
    capSD(V(B.x, B.y, -1.3), V(B.x, B.y, 1.3), 0.16), capSD(V(H.x, H.y, -1.3), V(B.x, B.y, -1.3), 0.15), capSD(V(H.x, H.y, 1.3), V(B.x, B.y, 1.3), 0.15),
    capSD(V(B.x, B.y - 0.3, -0.55), V(top.x, top.y - 0.9, -0.55), 0.17), capSD(V(B.x, B.y - 0.3, 0.55), V(top.x, top.y - 0.9, 0.55), 0.17),
    capSD(V(top.x, top.y - 0.3, -1.3), V(top.x, top.y - 0.3, 1.3), 0.15), capSD(V(top.x - 0.05, top.y + 0.2, 0), V(8.9, 14.5, 0), 0.25),
  ];
  return (x, y, z) => {
    if (x < 8 || y > 17 || Math.abs(z) > 1.8) return 9;
    let d = 9;
    for (const c of caps) d = Math.min(d, c(x, y, z));
    // the pressed strap: a thin band on the side
    const bx = Math.max(Math.abs(x - 8.57) - 0.2, Math.abs(y - 14.2) - 3.6, Math.abs(z) - 1.25);
    return Math.min(d, bx);
  };
})();
const sdContact = (x, y, z, press) => Math.min(sdShell(x, y, z, press), HW_SD(x, y, z));

const PALM_PROBES = [V(-0.1, 5.7, 1.12), V(-2.1, 4.7, 1.5), V(0, 8.35, 1.15), V(1.3, 4.0, 1.3), V(-1.6, 7.6, 1.2)];
// Seat a hand against the case: slide it along one axis until the palm presses 1.5 mm into the surface.
function seatGrip(G, axis, lo, hi) {
  const m = new THREE.Matrix4(), at = G.at.clone();
  const press = (v) => {
    at[axis] = v;
    m.compose(at, G.q, V(HAND_S, HAND_S, HAND_S));
    return Math.min(...PALM_PROBES.map((p) => { const w = p.clone().applyMatrix4(m); return sdShell(w.x, w.y, w.z); }));
  };
  // lo is the side where the palm is inside the case, hi the side where it is clear of it
  for (let i = 0; i < 40; i++) { const v = (lo + hi) / 2; if (press(v) < -0.15) lo = v; else hi = v; }
  G.at[axis] = hi;
  G.M = new THREE.Matrix4().compose(G.at, G.q, V(HAND_S, HAND_S, HAND_S));
  G.INV = G.M.clone().invert();
  G.n = AZ.clone().applyQuaternion(G.q).negate();
  return G;
}
// One grip for both hands (the left hand is its mirror image): each hand takes a lower corner of the case the way
// you hold a tablet or a game controller - the ball of the thumb on the front, the fingers round the side onto the
// back, the thumb pointing up and inward. Holding it this way (rather than flat against the side) brings the base
// of the thumb onto the front, so an ordinary short thumb reaches the power key. The forearms come up from below.
const GRIP_YAW = -0.75, GRIP_TILT = 0.2;
const GRIP = seatGrip({ q: basisQ(V(0, 0.3, -0.95), V(-0.97, 0, -0.2)).premultiply(qAx(AY, GRIP_YAW)).premultiply(qAx(AX, GRIP_TILT)), at: V(0, 0.8, 5.2), arch: 0.6 }, 'x', 2, 22);
const GRIP_M = GRIP.M, GRIP_INV = GRIP.INV;
const toCase = (p) => p.clone().applyMatrix4(GRIP_M);
const FINGER_GAP = 0.17;
// Each finger wraps the collector the way a relaxed hand does: its last two phalanges lie on the surface, nothing
// digs in further than soft flesh gives, and the end joint bends less than the middle one. (The old solver closed
// each joint until first contact, which left the fingers arched like claws, standing on their tips.)
const ZERO4 = [0, 0, 0, 0], ZERO5 = [0, 0, 0, 0, 0];
function wrapFinger(G, i, abd, from, like) {
  const tmp = new THREE.Vector3();
  const wv = new THREE.Vector3(), gapAt = (p, r) => { const w = wv.copy(p).applyMatrix4(G.M); return sdContact(w.x, w.y, w.z, 0) / HAND_S - r; };
  const cost = (m, p, d) => {
    const F = fk({ f: FINGERS.map((_, j) => (j === i ? [abd, m, p, d] : ZERO4)), arch: G.arch, t: ZERO5 }, false).F[i];
    let c = 0;
    for (let s = 0; s < 3; s++) for (let u = s ? 0 : 2; u <= 6; u++) {
      const g = gapAt(tmp.copy(F.P[s]).lerp(F.P[s + 1], u / 6), lerp(F.r[s], F.r[s + 1], u / 6));
      if (g < -0.1) c += 80 * (g + 0.1) * (g + 0.1);
    }
    const gd = gapAt(F.P[2], F.r[2]), gt = gapAt(F.P[3], F.r[3]);
    c += 5 * (gd + 0.04) * (gd + 0.04) + 8 * (gt + 0.08) * (gt + 0.08) + 0.05 * (d - 0.5 * p) * (d - 0.5 * p) + 0.01 * (m - p) * (m - p);
    // neighbouring fingers bend alike, so the hand reads as one relaxed curl rather than four separate hooks
    if (like) c += LIKE_W * ((m - like[1]) * (m - like[1]) + (p - like[2]) * (p - like[2]) + (d - like[3]) * (d - like[3]));
    return c;
  };
  const lim = [[-0.2, 1.6], [0, 1.9], [0.14, 1.2]];
  let best = from ? from.slice(1) : null, e = best ? cost(...best) : Infinity;
  if (!best) for (let m = 0.1; m <= 1.6; m += 0.1) for (let p = 0; p <= 1.8; p += 0.1) for (let d = 0.14; d <= 1.0; d += 0.125) { const c = cost(m, p, d); if (c < e) { e = c; best = [m, p, d]; } }
  for (const h of [0.05, 0.025, 0.012, 0.006]) for (let it = 0; it < 12; it++) {
    let moved = false;
    for (let k = 0; k < 3; k++) for (const sg of [-1, 1]) {
      const b = best.slice(); b[k] = clamp(b[k] + sg * h, lim[k][0], lim[k][1]);
      const c = cost(...b);
      if (c < e - 1e-9) { e = c; best = b; moved = true; }
    }
    if (!moved) break;
  }
  return [abd, ...best];
}
const LIKE_W = 1.5;
function solveFingers(G) {
  const GF = [];
  GF[1] = wrapFinger(G, 1, 0);
  for (const i of [0, 2, 3]) GF[i] = wrapFinger(G, i, 0, null, GF[i === 3 ? 2 : 1]);
  // fingers lie side by side with a hair's breadth between them, instead of fanning out
  for (let pass = 0; pass < 2; pass++) for (const [i, j] of [[0, 1], [2, 1], [3, 2]]) {
    const gapOf = (abd) => {
      const Fs = fk({ f: GF.map((g, k) => (k === i ? [abd, g[1], g[2], g[3]] : g)), arch: G.arch, t: ZERO5 }).F, A = Fs[i], Bn = Fs[j];
      const p = new THREE.Vector3(), ab = new THREE.Vector3(), q = new THREE.Vector3();
      let g = 9;
      for (let s = 0; s < 3; s++) for (let u = s ? 0 : 3; u <= 6; u++) {
        p.copy(A.P[s]).lerp(A.P[s + 1], u / 6);
        const ra = lerp(A.r[s], A.r[s + 1], u / 6);
        for (let t = 0; t < 3; t++) {
          ab.copy(Bn.P[t + 1]).sub(Bn.P[t]);
          const w = clamp(q.copy(p).sub(Bn.P[t]).dot(ab) / ab.lengthSq(), 0, 1);
          g = Math.min(g, p.distanceTo(q.copy(Bn.P[t]).addScaledVector(ab, w)) - ra - lerp(Bn.r[t], Bn.r[t + 1], w));
        }
      }
      return g;
    };
    let lo = -0.3, hi = 0.3;
    const up = gapOf(hi) > gapOf(lo);
    for (let it = 0; it < 20; it++) { const mid = (lo + hi) / 2; if ((gapOf(mid) > FINGER_GAP) === up) hi = mid; else lo = mid; }
    GF[i] = wrapFinger(G, i, (lo + hi) / 2, GF[i], GF[j]);
  }
  return GF;
}
const GRIP_F = solveFingers(GRIP);

const THUMB_KEY = V(KEY.x + 0.05, KEY.y - 0.05, KEY.z), THUMB_REST = (() => {
  // the resting spot is the pressing spot swung upward about the base of the thumb, so the thumb keeps its length
  const c = THUMB.cmc.clone().applyMatrix4(GRIP.M), a = -0.27, dx = THUMB_KEY.x - c.x, dy = THUMB_KEY.y - c.y;
  return V(c.x + dx * Math.cos(a) - dy * Math.sin(a), c.y + dx * Math.sin(a) + dy * Math.cos(a), FACE_Z + 0.28);
})();
// Natural thumb range for the solver: the knuckle never bends backwards; the last joint may bow back a little,
// the way a thumb does when its pad is pressed flat on a surface.
const TLIM = [[-0.7, 1.25], [-1.6, 1.15], [-0.7, 1.9], [0.0, 0.9], [-0.3, 1.0]];
const THUMB_HOVER = 0.3, THUMB_LIFT = 0.4;
function solve5(A, b) {
  const n = 5, M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = c + 1; r < n; r++) { const k = M[r][c] / M[c][c]; for (let j = c; j <= n; j++) M[r][j] -= k * M[c][j]; }
  }
  const x = new Array(n).fill(0);
  for (let r = n - 1; r >= 0; r--) { let s = M[r][n]; for (let j = r + 1; j < n; j++) s -= M[r][j] * x[j]; x[r] = s / M[r][r]; }
  return x;
}
function thumbIK(target, press, t0, ref = t0, wide = false, regW = 0.08, G = GRIP, GF = GRIP_F) {
  const nrm = V(0, 0, 1), base = { f: GF, arch: G.arch }, NW = 2.5, toG = (p) => p.clone().applyMatrix4(G.M);
  const res = (t) => {
    const T = fk({ ...base, t }, true).T, pad = thumbPad(T), c = toG(pad.c), n = pad.n.clone().transformDirection(G.M);
    const r = [(c.x - target.x) * 6, (c.y - target.y) * 6, (c.z - target.z) * 6, (n.x + nrm.x) * NW, (n.y + nrm.y) * NW, (n.z + nrm.z) * NW];
    for (let k = 1; k <= 3; k++) for (const u of [0, 0.5, 1]) {
      if (u === 1 && k < 3) continue;
      const pp = k === 3 ? T.P[2].clone().lerp(T.P[3], 0.2 + 0.8 * u) : T.P[k].clone().lerp(T.P[k + 1], u);
      const w = toG(pp), d = sdContact(w.x, w.y, w.z, press) - T.r[k] * HAND_S * 0.9;
      r.push(d < 0.05 ? (d - 0.05) * 4 : 0);
    }
    t.forEach((v, k) => r.push((v - ref[k]) * regW));
    return r;
  };
  let t = t0.slice(), lam = 0.01;
  if (wide) {
    // first a coarse search over the whole range of each joint, so the reach starts near the best pose
    let best = Infinity;
    const g = TLIM.map(([a, b]) => [0, 1, 2, 3, 4, 5].map((k) => a + ((b - a) * k) / 5)), c = [0, 0, 0, 0, 0];
    for (c[0] = 0; c[0] < 6; c[0]++) for (c[1] = 0; c[1] < 6; c[1]++) for (c[2] = 0; c[2] < 6; c[2]++) for (c[3] = 0; c[3] < 6; c[3]++) for (c[4] = 0; c[4] < 6; c[4]++) {
      const tt = c.map((k, j) => g[j][k]), e = res(tt).reduce((s, v) => s + v * v, 0);
      if (e < best) { best = e; t = tt; }
    }
  }
  // Levenberg-Marquardt: a step is kept only if it lowers the error; otherwise it is damped more
  const E = (r) => r.reduce((s, v) => s + v * v, 0);
  let r0 = res(t), e0 = E(r0);
  lam = 0.05;
  for (let it = 0; it < 60 && lam < 1e6; it++) {
    const J = [];
    for (let k = 0; k < 5; k++) { const tp = t.slice(); tp[k] += 1e-3; const r1 = res(tp); J.push(r1.map((v, i) => (v - r0[i]) / 1e-3)); }
    const JJ = [0, 1, 2, 3, 4].map((i) => [0, 1, 2, 3, 4].map((j) => J[i].reduce((s, v, m) => s + v * J[j][m], 0)));
    const g = [0, 1, 2, 3, 4].map((i) => -J[i].reduce((s, v, m) => s + v * r0[m], 0));
    for (;;) {
      const A = JJ.map((row, i) => row.map((v, j) => v + (i === j ? lam * (1 + v) : 0)));
      const dx = solve5(A, g), tn = t.map((v, k) => clamp(v + clamp(dx[k], -0.3, 0.3), TLIM[k][0], TLIM[k][1]));
      const rn = res(tn), en = E(rn);
      if (en < e0) { t = tn; r0 = rn; e0 = en; lam = Math.max(lam / 3, 1e-4); break; }
      lam *= 4;
      if (lam > 1e6) break;
    }
  }
  return t;
}
// the thumb resting on the collector's face, and pressing the key (the pose the skin is made in)
const T0 = [0.1, 0.55, 0.2, 0.45, 0.55];
const T_KEY = thumbIK(THUMB_KEY.clone().add(V(0, 0, -KEY.travel)), 1, T0, T0, true);
const T_HOVER = thumbIK(THUMB_KEY.clone().add(V(0, 0, THUMB_HOVER)), 0, T_KEY, T_KEY, false, 0.25);
// At rest the thumb lies just above the key in the very posture it presses with, so pressing is only a small shift
// of the thumb, with no turning over.
const T_REST = thumbIK(THUMB_REST, 0, T_HOVER, T_HOVER, false, 0.3);
// lifted clear of the front, for while the hand is still coming in
const T_OPEN = thumbIK(THUMB_REST.clone().add(V(0.4, -0.3, 1.9)), 0, T_REST, T_REST, false, 0.3);
// the left hand's thumb rests the same way, mirrored
const TS_REST = T_REST;
const TS_OPEN = TS_REST.map((v, k) => v + [-0.12, 0.14, 0, -0.08, -0.08][k]);
// Halfway pose: pad lifted a little off the face, joints kept near the straight blend of rest and hover,
// so the thumb simply rises from its rest spot up to the key in one smooth arc.
const T_MID = (() => {
  const ref = T_REST.map((v, k) => lerp(v, T_HOVER[k], 0.5));
  const tgt = THUMB_REST.clone().lerp(THUMB_KEY.clone().add(V(0, 0, THUMB_HOVER)), 0.5).add(V(0, 0, THUMB_LIFT));
  return thumbIK(tgt, 0, ref, ref, false, 0.6);
})();
OPEN.t = RELAX.t = TS_OPEN;
const BIND = { f: GRIP_F, arch: GRIP.arch, t: T_KEY };
// u: eased 0..1 from rest to hover over the key; press: eased 0..1 from hover down onto the key.
function thumbAt(u, press = 0) {
  if (press > 0) return T_HOVER.map((v, k) => lerp(v, T_KEY[k], press));
  return T_REST.map((a, k) => { const b = T_MID[k], c = T_HOVER[k]; return a * (1 - u) * (1 - 2 * u) + 4 * b * u * (1 - u) + c * u * (2 * u - 1); });
}

// ---- distance functions (hand frame)
function boneSD(o, q, h, r1, r2, fz = 1) { // a round cone along y of a frame, flattened across its z
  const ex = AX.clone().applyQuaternion(q), ey = AY.clone().applyQuaternion(q), ez = AZ.clone().applyQuaternion(q);
  const b = (r1 - r2) / h, a = Math.sqrt(Math.max(1e-6, 1 - b * b)), iz = 1 / fz;
  const f = (x, y, z) => {
    const dx = x - o.x, dy = y - o.y, dz = z - o.z;
    const u = dx * ex.x + dy * ex.y + dz * ex.z, v = dx * ey.x + dy * ey.y + dz * ey.z, w = (dx * ez.x + dy * ez.y + dz * ez.z) * iz;
    const qx = Math.sqrt(u * u + w * w), k = -b * qx + a * v;
    if (k < 0) return Math.sqrt(qx * qx + v * v) - r1;
    if (k > a * h) return Math.sqrt(qx * qx + (v - h) * (v - h)) - r2;
    return qx * a + v * b - r1;
  };
  const e = ey.clone().multiplyScalar(h), R = Math.max(r1, r2);
  return { f, lo: V(Math.min(o.x, o.x + e.x) - R, Math.min(o.y, o.y + e.y) - R, Math.min(o.z, o.z + e.z) - R), hi: V(Math.max(o.x, o.x + e.x) + R, Math.max(o.y, o.y + e.y) + R, Math.max(o.z, o.z + e.z) + R) };
}
function ellSD(c, e1, e2, e3, r1, r2, r3, y0 = 0, y1 = 0) { // an ellipsoid on axes e1..e3 (its centre may slide y0..y1 along e2)
  const i1 = 1 / r1, i2 = 1 / r2, i3 = 1 / r3, j1 = i1 * i1, j2 = i2 * i2, j3 = i3 * i3, rm = Math.min(r1, r2, r3);
  const f = (x, y, z) => {
    const dx = x - c.x, dy = y - c.y, dz = z - c.z;
    const u = dx * e1.x + dy * e1.y + dz * e1.z, vv = dx * e2.x + dy * e2.y + dz * e2.z, w = dx * e3.x + dy * e3.y + dz * e3.z;
    const v = vv < y0 ? vv - y0 : vv > y1 ? vv - y1 : 0;
    const k0 = Math.sqrt(u * u * i1 * i1 + v * v * i2 * i2 + w * w * i3 * i3), k1 = Math.sqrt(u * u * j1 * j1 + v * v * j2 * j2 + w * w * j3 * j3);
    return k1 > 1e-9 ? (k0 * (k0 - 1)) / k1 : -rm;
  };
  const R = Math.max(r1, r2, r3) + Math.max(Math.abs(y0), Math.abs(y1));
  return { f, lo: V(c.x - R, c.y - R, c.z - R), hi: V(c.x + R, c.y + R, c.z + R) };
}
const ellQ = (c, q, r1, r2, r3) => ellSD(c, AX.clone().applyQuaternion(q), AY.clone().applyQuaternion(q), AZ.clone().applyQuaternion(q), r1, r2, r3);
const ellAlong = (c, along, up, rl, rw, rt) => ellQ(c, basisQ(along, up), rw, rl, rt);
function coneSD(a, b, r1, r2) { const d = b.clone().sub(a); return boneSD(a, basisQ(d, Math.abs(d.normalize().z) > 0.9 ? AX : AZ), b.distanceTo(a), r1, r2); }
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };

const WRIST_OUT = V(0.3, -0.72, 0.62).normalize().applyQuaternion(GRIP.q.clone().invert());
const WRIST = { o: V(0, 3.0, 0.35), d: WRIST_OUT, len: 13, r: [2.8, 2.3] };
const wristAlong = (p) => p.clone().sub(WRIST.o).dot(WRIST.d);
function handParts(B) {
  const { F, T } = B, palm = [], detail = [], ridges = [];
  // wrist frame: y runs up the forearm, +x is the little-finger side, -z the back of the arm
  const wq = basisQ(WRIST.d, AZ), wx = AX.clone().applyQuaternion(wq), wz = AZ.clone().applyQuaternion(wq);
  const wAt = (s, x, z) => WRIST.o.clone().addScaledVector(WRIST.d, s).addScaledVector(wx, x).addScaledVector(wz, z);
  // the carpus narrows into the wrist, then the forearm widens again toward the elbow
  palm.push(boneSD(WRIST.o, wq, 3.6, 2.85, 2.6, 0.72));
  palm.push(boneSD(wAt(3.6, 0, 0), wq, WRIST.len - 3.6, 2.6, 2.9, 0.75));
  palm.push(ellSD(V(0.15, 2.5, -0.1), AX, AY, AZ, 3.35, 1.95, 1.3));
  palm.push(ellSD(V(0.0, 5.6, -0.45), AX, AY, AZ, 3.45, 3.6, 0.95));
  F.forEach((g, i) => {
    const base = g.base, head = g.head;
    palm.push({ ...coneSD(base.clone().add(V(0, 0, -0.28)), head.clone().add(V(0, -0.35, -0.32)), 0.7, 0.76), bone: 16 + i });
    palm.push({ ...ellQ(head.clone().add(V(0, -0.02, -0.3).applyQuaternion(g.qa)), g.qa, 0.7, 0.7, 0.6), bone: 16 + i }); // the knuckle
  });
  palm.push(ellSD(V(-0.1, 5.6, 0.25), AX, AY, AZ, 3.2, 3.1, 0.88));
  palm.push(ellAlong(V(0, 8.2, 0.4), AX, AZ, 3.8, 1.1, 0.8));
  palm.push(ellAlong(V(-2.5, 4.7, 0.45), V(-0.1, 1, 0), AZ, 3.0, 1.35, 1.0));
  const tz0 = AZ.clone().applyQuaternion(T.Q[0]);
  {
    const t0 = T.P[0], t1 = T.P[1], pad0 = tz0, tm = t1.clone().sub(t0);
    palm.push(coneSD(V(0.75, 2.9, 0.7), t0.clone().addScaledVector(tm, 0.72).addScaledVector(pad0, 0.3), 1.5, 0.98));
    palm.push(ellAlong(V(0.9, 4.3, 0.8).lerp(t0.clone().addScaledVector(tm, 0.45), 0.5), tm.clone().normalize().add(V(-0.3, 0.5, 0)), AZ, 2.1, 1.55, 1.05));
    const ib = V(2.1, 6.4, -0.45), web = t1.clone().addScaledVector(pad0, -0.55).sub(ib).multiplyScalar(0.85), up = new THREE.Vector3().crossVectors(web, AY).normalize();
    palm.push(ellAlong(ib.clone().addScaledVector(web, 0.45), web, up, web.length() / 2 + 0.1, 1.2, 0.95));
    const m0 = V(1.7, 2.2, -0.45), m1 = t1.clone().addScaledVector(pad0, -0.55).lerp(ib, 0.35);
    palm.push(coneSD(m0, m1, 1.35, 0.95));
    // edge of the web between thumb and index: a fold that sags toward the wrist rather than a straight flap
    const wa = t0.clone().lerp(t1, 0.6).addScaledVector(pad0, -0.15), wb = F[0].head.clone().add(V(-0.1, -1.5, -0.2));
    const wm = wa.clone().lerp(wb, 0.5).lerp(t0.clone().lerp(F[0].base, 0.5), 0.34);
    palm.push(coneSD(wa, wm, 0.88, 0.64));
    palm.push(coneSD(wm, wb, 0.64, 0.72));
  }
  // skin between neighbouring fingers: they stay joined for the first third of the proximal phalanx,
  // which is what keeps real fingers from looking like long separate sticks
  for (let i = 0; i < 3; i++) {
    const a = F[i], b = F[i + 1], up = (g, t) => g.P[0].clone().lerp(g.P[1], t).add(AZ.clone().applyQuaternion(g.Q[0]).multiplyScalar(0.12));
    const p0 = up(a, 0).lerp(up(b, 0), 0.5), p1 = up(a, 0.36).lerp(up(b, 0.36), 0.5);
    palm.push({ ...coneSD(p0, p1, 0.74, 0.56), bone: 1 + i * 3 });
    palm.push({ ...coneSD(p0, p1, 0.74, 0.56), bone: 1 + (i + 1) * 3 });
  }

  // raised cords and veins, laid on the finished surface (see meshField): a fraction of a millimetre, no more
  const dors = (x, y) => V(x, y, -1.35);
  F.forEach((g, i) => {
    const k = g.head.clone().add(V(0, -0.9, -1.2).applyQuaternion(g.qa)), m = g.base.clone().lerp(g.head, 0.5).add(V(0, 0, -1.3));
    ridges.push({ pts: [k, m, V([0.75, 0.2, -0.35, -0.85][i], 2.9, -1.4), wAt(1.2, [-0.55, -0.15, 0.25, 0.6][i], -1.9)], amp: [0.036, 0.04, 0.034, 0.028][i], w: 0.16, in: 0.2, out: 0.3 });
  });
  ridges.push({ vein: 1, pts: [dors(1.85, 8.1), dors(1.75, 7.0), dors(1.3, 5.9), dors(1.5, 4.7), dors(2.0, 3.7), dors(2.15, 2.7), wAt(1.4, -1.55, -1.7), wAt(4.5, -1.2, -1.95), wAt(9, -0.7, -2.4)], amp: 0.03, w: 0.125, in: 0.08, out: 0.1 });
  ridges.push({ vein: 1, pts: [dors(-0.1, 8.2), dors(-0.3, 7.1), dors(0.25, 6.2), dors(1.3, 5.9)], amp: 0.026, w: 0.12, in: 0.15, out: 0 });
  ridges.push({ vein: 1, pts: [dors(-1.95, 7.5), dors(-1.7, 6.5), dors(-1.95, 5.3), dors(-1.55, 4.1), dors(-1.2, 3.1), wAt(1.3, 1.1, -1.8), wAt(4.5, 1.2, -2.0), wAt(9, 0.9, -2.45)], amp: 0.03, w: 0.125, in: 0.08, out: 0.1 });
  {
    // long extensor of the thumb, from its knuckle down to the wrist
    const t0 = T.P[0], t1 = T.P[1];
    ridges.push({ pts: [t1.clone().addScaledVector(tz0, -T.r[1]), t0.clone().lerp(t1, 0.45).addScaledVector(tz0, -1.05), t0.clone().addScaledVector(tz0, -1.0), wAt(1.3, -1.75, -1.25), wAt(4.2, -1.7, -1.5)], amp: 0.045, w: 0.17, in: 0.2, out: 0.35 });
  }
  // flexor cords on the inside of the wrist
  ridges.push({ pts: [wAt(1.0, -0.5, 1.9), wAt(3.2, -0.42, 2.0), wAt(7.5, -0.3, 2.4)], amp: 0.04, w: 0.17, in: 0.3, out: 0.3 });
  ridges.push({ pts: [wAt(1.2, 0.35, 1.9), wAt(3.2, 0.3, 2.0), wAt(7.5, 0.25, 2.4)], amp: 0.03, w: 0.17, in: 0.3, out: 0.3 });

  // Fingers and thumb: one smoothly tapering form per phalanx, each sharing its end with the next, so a bent
  // joint is a plain rounded corner. No waists, no balls at the joints, no bead at the tip.
  const groups = [];
  F.forEach((g, i) => {
    const prims = [], fz = [0.93, 0.9, 0.84];
    for (let s = 0; s < 3; s++) prims.push({ ...boneSD(g.P[s], g.Q[s], g.P[s].distanceTo(g.P[s + 1]), g.r[s], g.r[s + 1], fz[s]), bone: 1 + i * 3 + s });
    const q2 = g.Q[2], ey = AY.clone().applyQuaternion(q2), ez = AZ.clone().applyQuaternion(q2);
    prims.push(ellQ(g.P[3].clone().addScaledVector(ey, -0.42).addScaledVector(ez, 0.2), q2, g.r[3] * 0.96, 0.7, 0.46));
    groups.push({ prims, k: 0.12, web: 0.42 });
  });
  {
    const prims = [], fz = [0.95, 0.88, 0.76];
    for (let s = 0; s < 3; s++) prims.push({ ...boneSD(T.P[s], T.Q[s], T.P[s].distanceTo(T.P[s + 1]), T.r[s], T.r[s + 1], fz[s]), bone: 13 + s });
    const q2 = T.Q[2], ey = AY.clone().applyQuaternion(q2), ez = AZ.clone().applyQuaternion(q2);
    prims.push(ellQ(T.P[3].clone().addScaledVector(ey, -0.62).addScaledVector(ez, 0.18), q2, T.r[3] * 0.96, 0.95, 0.5));
    groups.push({ prims, k: 0.14, web: 0.8 });
  }
  return { palm, detail, ridges, groups, thumbFree: [T.P[1], T.P[2], T.P[3]] };
}

// ---- the field on a grid (with the case and the hardware cut away, the flesh pressed flat against them) and its
// surface: naive surface nets, a vertex in each cell the surface crosses. A generator: the work is spread over
// frames after the page has loaded.
const HG = 0.125;
function* meshField(parts, toC, press) {
  const all = [...parts.palm, ...parts.detail, ...parts.groups.flatMap((g) => g.prims)];
  const lo = all.reduce((m, p) => m.min(p.lo), V(1e9, 1e9, 1e9)).addScalar(-0.5), hi = all.reduce((m, p) => m.max(p.hi), V(-1e9, -1e9, -1e9)).addScalar(0.5);
  lo.y = Math.max(lo.y, -14);
  const nx = Math.ceil((hi.x - lo.x) / HG) + 1, ny = Math.ceil((hi.y - lo.y) / HG) + 1, nz = Math.ceil((hi.z - lo.z) / HG) + 1;
  const N = nx * ny * nz, sy = nx, sz = nx * ny, BIG = 50;
  const range = (a, b, m) => [
    Math.max(0, Math.floor((a.x - m - lo.x) / HG)), Math.min(nx - 1, Math.ceil((b.x + m - lo.x) / HG)),
    Math.max(0, Math.floor((a.y - m - lo.y) / HG)), Math.min(ny - 1, Math.ceil((b.y + m - lo.y) / HG)),
    Math.max(0, Math.floor((a.z - m - lo.z) / HG)), Math.min(nz - 1, Math.ceil((b.z + m - lo.z) / HG)),
  ];
  const P = new Float32Array(N).fill(BIG), KP = 0.7;
  for (const p of parts.palm) {
    const [i0, i1, j0, j1, k0, k1] = range(p.lo, p.hi, KP + 0.25);
    for (let k = k0; k <= k1; k++) { const z = lo.z + k * HG; for (let j = j0; j <= j1; j++) { const y = lo.y + j * HG; let o = i0 + j * sy + k * sz; for (let i = i0; i <= i1; i++, o++) P[o] = smin(P[o], p.f(lo.x + i * HG, y, z), KP); } }
    yield;
  }
  for (const p of parts.detail) {
    const [i0, i1, j0, j1, k0, k1] = range(p.lo, p.hi, 0.6);
    for (let k = k0; k <= k1; k++) { const z = lo.z + k * HG; for (let j = j0; j <= j1; j++) { const y = lo.y + j * HG; let o = i0 + j * sy + k * sz; for (let i = i0; i <= i1; i++, o++) P[o] = smin(P[o], p.f(lo.x + i * HG, y, z), 0.34); } }
  }
  yield;
  const D = Float32Array.from(P), LAB = new Int8Array(N).fill(-1);
  for (const [gi, g] of parts.groups.entries()) {
    const a = g.prims.reduce((m, p) => m.min(p.lo), V(1e9, 1e9, 1e9)), b = g.prims.reduce((m, p) => m.max(p.hi), V(-1e9, -1e9, -1e9));
    const [i0, i1, j0, j1, k0, k1] = range(a, b, g.web + 0.25);
    for (let k = k0; k <= k1; k++) {
      const z = lo.z + k * HG;
      for (let j = j0; j <= j1; j++) {
        const y = lo.y + j * HG;
        let o = i0 + j * sy + k * sz;
        for (let i = i0; i <= i1; i++, o++) {
          const x = lo.x + i * HG;
          let f = BIG;
          for (const p of g.prims) f = smin(f, p.f(x, y, z), g.k);
          const v = smin(P[o], f, g.web);
          if (v < D[o]) { D[o] = v; LAB[o] = gi; }
        }
      }
      if (k % 12 === 0) yield;
    }
  }
  const field = (x, y, z) => {
    const fx = (x - lo.x) / HG, fy = (y - lo.y) / HG, fz = (z - lo.z) / HG, i = Math.floor(fx), j = Math.floor(fy), k = Math.floor(fz);
    if (i < 0 || j < 0 || k < 0 || i >= nx - 1 || j >= ny - 1 || k >= nz - 1) return 1;
    const tx = fx - i, ty = fy - j, tz = fz - k, o = i + j * sy + k * sz;
    const l = (a, b, t) => a + (b - a) * t;
    return l(l(l(D[o], D[o + 1], tx), l(D[o + sy], D[o + sy + 1], tx), ty), l(l(D[o + sz], D[o + sz + 1], tx), l(D[o + sz + sy], D[o + sz + sy + 1], tx), ty), tz);
  };
  {
    // Tendons, veins and the dips between knuckles: each path is dropped onto the surface, then the skin is
    // raised (or sunk) by a fraction of a millimetre along it.
    const g = new THREE.Vector3(), e = HG;
    const onSkin = (p) => {
      for (let it = 0; it < 8; it++) {
        const d = field(p.x, p.y, p.z);
        g.set(field(p.x + e, p.y, p.z) - field(p.x - e, p.y, p.z), field(p.x, p.y + e, p.z) - field(p.x, p.y - e, p.z), field(p.x, p.y, p.z + e) - field(p.x, p.y, p.z - e));
        if (g.lengthSq() < 1e-10) break;
        p.addScaledVector(g.normalize(), -d);
      }
      return Math.abs(field(p.x, p.y, p.z)) < 0.08;
    };
    const Hp = new Float32Array(N), Hn = new Float32Array(N), a2 = new THREE.Vector3(), b2 = new THREE.Vector3();
    for (const r of parts.ridges) {
      const curve = new THREE.CatmullRomCurve3(r.pts), n = Math.max(2, Math.ceil(curve.getLength() / 0.22)), S = [];
      for (let j = 0; j <= n; j++) { const p = curve.getPoint(j / n); if (onSkin(p)) S.push({ p, u: j / n }); }
      r.samples = S;
      const w2 = r.w * r.w;
      for (let j = 0; j < S.length - 1; j++) {
        const A = S[j], Bq = S[j + 1];
        if (Bq.u - A.u > 2.5 / n) continue;
        const [i0, i1, j0, j1, k0, k1] = range(a2.copy(A.p).min(Bq.p), b2.copy(A.p).max(Bq.p), 2.4 * r.w);
        const dx = Bq.p.x - A.p.x, dy = Bq.p.y - A.p.y, dz = Bq.p.z - A.p.z, dd = dx * dx + dy * dy + dz * dz || 1e-9;
        for (let k = k0; k <= k1; k++) for (let jj = j0; jj <= j1; jj++) for (let i = i0, o = i0 + jj * sy + k * sz; i <= i1; i++, o++) {
          if (Math.abs(D[o]) > 0.8) continue;
          const px = lo.x + i * HG - A.p.x, py = lo.y + jj * HG - A.p.y, pz = lo.z + k * HG - A.p.z;
          const t = clamp((px * dx + py * dy + pz * dz) / dd, 0, 1), qx = px - dx * t, qy = py - dy * t, qz = pz - dz * t;
          const u = lerp(A.u, Bq.u, t), h = r.amp * (r.in > 0 ? smooth(0, r.in, u) : 1) * (r.out > 0 ? smooth(1, 1 - r.out, u) : 1) * Math.exp(-(qx * qx + qy * qy + qz * qz) / w2);
          if (h > 0) { if (h > Hp[o]) Hp[o] = h; } else if (h < Hn[o]) Hn[o] = h;
        }
      }
      yield;
    }
    for (let o = 0; o < N; o++) D[o] -= Hp[o] + Hn[o];
  }
  const pc = new THREE.Vector3(), CK = 0.9, [t1, t2, t3] = parts.thumbFree;
  const segD = (p, a, b) => {
    const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, px = p.x - a.x, py = p.y - a.y, pz = p.z - a.z;
    const u = clamp((px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz), 0, 1);
    return Math.hypot(px - dx * u, py - dy * u, pz - dz * u);
  };
  for (let k = 0; k < nz; k++) {
    for (let j = 0; j < ny; j++) for (let i = 0, o = j * sy + k * sz; i < nx; i++, o++) {
      if (D[o] > 0.5) continue;
      pc.set(lo.x + i * HG, lo.y + j * HG, lo.z + k * HG);
      const free = Math.min(segD(pc, t1, t2), segD(pc, t2, t3)), wT = smooth(0.9, 2.0, free);
      if (wT <= 0) continue;
      toC(pc);
      const c = sdShell(pc.x, pc.y, pc.z, press) / HAND_S;
      if (c > 0.5) continue;
      // flat on the side and the back, where the palm and the fingers press; at the front corner the web of the
      // thumb wraps round the case instead, so the back of the hand keeps its full outline there
      const a = D[o], b = -c, h = Math.max(CK - Math.abs(a - b), 0) / CK;
      D[o] = lerp(a, Math.max(a, b) + h * h * CK * 0.25, wT * smooth(2.6, 0.9, pc.z));
    }
    if (k % 16 === 0) yield;
  }
  // vertices
  const cell = new Int32Array(N).fill(-1), pos = [], idx = [], lab = [], dp = [], v = new Float64Array(8);
  const EDGES = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz - 1; k++) {
    for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const o = i + j * sy + k * sz;
      let mask = 0;
      for (let c = 0; c < 8; c++) { const w = D[o + (c & 1) + ((c >> 1) & 1) * sy + ((c >> 2) & 1) * sz]; v[c] = w; if (w < 0) mask |= 1 << c; }
      if (mask === 0 || mask === 255) continue;
      let cx = 0, cy = 0, cz = 0, n = 0;
      for (const [a, b] of EDGES) {
        if ((v[a] < 0) === (v[b] < 0)) continue;
        const t = v[a] / (v[a] - v[b]);
        cx += (a & 1) + ((b & 1) - (a & 1)) * t; cy += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t; cz += ((a >> 2) & 1) + (((b >> 2) & 1) - ((a >> 2) & 1)) * t;
        n++;
      }
      cx /= n; cy /= n; cz /= n;
      cell[o] = pos.length / 3;
      pos.push(lo.x + (i + cx) * HG, lo.y + (j + cy) * HG, lo.z + (k + cz) * HG);
      let cb = 0;
      for (let c = 1; c < 8; c++) if (Math.abs(v[c]) < Math.abs(v[cb])) cb = c;
      lab.push(LAB[o + (cb & 1) + ((cb >> 1) & 1) * sy + ((cb >> 2) & 1) * sz]);
      let pd = 0;
      for (let c = 0; c < 8; c++) pd += P[o + (c & 1) + ((c >> 1) & 1) * sy + ((c >> 2) & 1) * sz] * ((c & 1) ? cx : 1 - cx) * ((c >> 1) & 1 ? cy : 1 - cy) * ((c >> 2) & 1 ? cz : 1 - cz);
      dp.push(pd);
    }
    if (k % 16 === 0) yield;
  }
  // no skin between two fingers where they nearly touch, away from the palm's webs (the thumb is never near them)
  const quad = (a, b, c, d, flip) => {
    let g = -1;
    for (const v of [a, b, c, d]) { const l = lab[v]; if (l < 0 || l > 3 || dp[v] < 0.9) continue; if (g >= 0 && l !== g) return; g = l; }
    if (flip) idx.push(a, c, b, a, d, c); else idx.push(a, b, c, a, c, d);
  };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const o = i + j * sy + k * sz, s = D[o] < 0;
    if (s !== D[o + 1] < 0) quad(cell[o], cell[o - sy], cell[o - sy - sz], cell[o - sz], !s);
    if (s !== D[o + sy] < 0) quad(cell[o], cell[o - sz], cell[o - 1 - sz], cell[o - 1], !s);
    if (s !== D[o + sz] < 0) quad(cell[o], cell[o - 1], cell[o - 1 - sy], cell[o - sy], !s);
  }
  return { pos: Float32Array.from(pos), idx, lab, dp, field };
}

// ---- smoothing (Taubin: a shrink step, an inflate step; it keeps its size), then normals from the faces
function smoothMesh(R) {
  const n = R.pos.length / 3, deg = new Uint16Array(n), nb = [], link = new Set();
  for (let t = 0; t < R.idx.length; t += 3) for (let e = 0; e < 3; e++) {
    const a = R.idx[t + e], b = R.idx[t + ((e + 1) % 3)], k = a < b ? a * n + b : b * n + a;
    if (link.has(k)) continue;
    link.add(k); nb.push(a, b);
  }
  for (let i = 0; i < nb.length; i++) deg[nb[i]]++;
  const acc = new Float32Array(n * 3);
  const pass = (f) => {
    acc.fill(0);
    for (let i = 0; i < nb.length; i += 2) { const a = nb[i] * 3, b = nb[i + 1] * 3; for (let c = 0; c < 3; c++) { acc[a + c] += R.pos[b + c]; acc[b + c] += R.pos[a + c]; } }
    for (let i = 0; i < n; i++) if (deg[i]) for (let c = 0; c < 3; c++) R.pos[i * 3 + c] += f * (acc[i * 3 + c] / deg[i] - R.pos[i * 3 + c]);
  };
  for (let k = 0; k < 3; k++) { pass(0.5); pass(-0.53); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(R.pos, 3));
  g.setIndex(R.idx);
  g.computeVertexNormals();
  R.nrm = g.attributes.normal.array;
}

// ---- the skin's colour: a light warm tone, rosier on the knuckles, the joints and the tips, paler in the palm,
// an even, warm tone, a little rosier on the knuckles and the tips; darker in the creases (occlusion, baked
// once); the wrist fades out (there is no arm)
const SK = (h) => new THREE.Color(h);
// Skin tones: the back of the hand carries more pigment, the palm side is lighter and pinker,
// knuckles and fingertips are flushed, veins cool the tone a little.
const C_BASE = SK('#ba8464'), C_PALM = SK('#d59e8a'), C_KNUCK = SK('#c57565'), C_TIP = SK('#cf7f72');
const segDist = (p, a, b) => {
  const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, px = p.x - a.x, py = p.y - a.y, pz = p.z - a.z;
  const u = clamp((px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz), 0, 1);
  return Math.hypot(px - dx * u, py - dy * u, pz - dz * u);
};
function tintFor(B, veins) {
  const { F, T } = B, blobs = [], segs = [];
  F.forEach((g, gi) => { for (let s = 0; s < 3; s++) segs.push({ gi, s, a: g.P[s], b: g.P[s + 1], r: (g.r[s] + g.r[s + 1]) / 2, ez: AZ.clone().applyQuaternion(g.Q[s]) }); });
  for (let s = 0; s < 3; s++) segs.push({ gi: 4, s, a: T.P[s], b: T.P[s + 1], r: (T.r[s] + T.r[s + 1]) / 2, ez: AZ.clone().applyQuaternion(T.Q[s]) });
  for (const g of F) {
    const back = (s) => AZ.clone().applyQuaternion(g.Q[Math.max(0, s - 1)]).multiplyScalar(-1);
    blobs.push([g.head.clone().add(V(0, 0, -0.95)), 0.75, C_KNUCK, 0.6, -1]);
    blobs.push([g.P[1].clone().addScaledVector(back(1), g.r[1]), 0.6, C_KNUCK, 0.6, -1]);
    blobs.push([g.P[2].clone().addScaledVector(back(2), g.r[2]), 0.45, C_KNUCK, 0.35, -1]);
    blobs.push([g.P[3], 0.85, C_TIP, 0.7, 0]);
  }
  blobs.push([T.P[1].clone().addScaledVector(AZ.clone().applyQuaternion(T.Q[0]), -T.r[1]), 0.7, C_KNUCK, 0.45, -1]);
  blobs.push([T.P[2].clone().addScaledVector(AZ.clone().applyQuaternion(T.Q[1]), -T.r[2]), 0.62, C_KNUCK, 0.7, -1]);
  blobs.push([T.P[3], 0.95, C_TIP, 0.65, 0]);
  blobs.push([V(-2.4, 4.6, 1.2), 1.6, C_TIP, 0.35, 1]);
  blobs.push([V(1.4, 4.2, 1.4), 1.8, C_TIP, 0.35, 1]);
  const ez = new THREE.Vector3();
  return (p, n, dp, col, o) => {
    // which way is "palm side" here: a smooth blend of the palm and of every nearby phalanx, so there is no seam
    ez.copy(AZ).multiplyScalar(Math.exp(-Math.pow(Math.max(dp, 0) / 0.5, 2)) + 1e-4);
    for (const s of segs) {
      const d = Math.max(segDist(p, s.a, s.b) - s.r, 0);
      if (d < 1) ez.addScaledVector(s.ez, Math.exp(-(d * d) / 0.1) * (s.s ? 1 : smooth(0.3, 1.8, p.distanceTo(s.a))));
    }
    ez.normalize();
    const pal = smooth(-0.3, 0.55, n.dot(ez));
    let r = lerp(C_BASE.r, C_PALM.r, pal), g = lerp(C_BASE.g, C_PALM.g, pal), b = lerp(C_BASE.b, C_PALM.b, pal);
    for (const [c, rad, C, w, side] of blobs) {
      const k = 0.6 * w * Math.exp(-p.distanceToSquared(c) / (rad * rad)) * (side < 0 ? 1 - pal : side > 0 ? pal : 1);
      if (k < 0.01) continue;
      r += (C.r - r) * k; g += (C.g - g) * k; b += (C.b - b) * k;
    }
    if (veins) {
      const k = veins(p) * (1 - pal);
      r *= 1 - 0.15 * k; g *= 1 - 0.05 * k; b *= 1 + 0.02 * k;
    }
    col[o] = r; col[o + 1] = g; col[o + 2] = b;
    col[o + 3] = smooth(10.6, 7.8, wristAlong(p));
  };
}

// The hands are shown as holograms: a see-through blue shell with a bright rim and slow scan lines. They only
// demonstrate the gesture, so they carry no skin tone or surface detail, and the collector stays visible through them.
const M_HOLO = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false,
  uniforms: { uTime: { value: 0 }, uBody: { value: new THREE.Color('#1c6df0') }, uRim: { value: new THREE.Color('#e4f9ff') } },
  vertexShader: `
    attribute vec4 color;
    varying vec3 vN; varying vec3 vV; varying vec3 vW; varying float vA;
    void main() {
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      vN = normalMatrix * normal;
      vV = -mv.xyz;
      vW = (modelMatrix * vec4(position, 1.0)).xyz;
      vA = color.a;
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: `
    uniform float uTime; uniform vec3 uBody; uniform vec3 uRim;
    varying vec3 vN; varying vec3 vV; varying vec3 vW; varying float vA;
    void main() {
      float facing = abs(dot(normalize(vN), normalize(vV)));
      float rim = pow(1.0 - facing, 1.8);
      float line = smoothstep(0.86, 1.0, 0.5 + 0.5 * sin(vW.y * 12.0 - uTime * 1.6));
      float sweep = smoothstep(0.985, 1.0, 0.5 + 0.5 * sin(vW.y * 0.35 - uTime * 0.9));
      vec3 c = mix(uBody, uRim, clamp(rim * 1.15 + 0.35 * line + 0.6 * sweep, 0.0, 1.0));
      float a = (0.2 + 0.78 * rim + 0.14 * line + 0.25 * sweep) * vA * smoothstep(0.0, 1.6, vW.y);
      gl_FragColor = vec4(c, clamp(a, 0.0, 0.95));
    }`,
});
const M_SKIN_DEPTH = new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 4 });
// One hand shape is built (a right hand, in its grip); each hand shown is a copy of it posed by its own bones.
// The left hand is that same shape mirrored.
function makeHand(mirror) {
  const G = new THREE.Group(), X = new THREE.Group(), O = new THREE.Group();
  scene.add(G); G.add(X); X.add(O);
  if (mirror) X.scale.x = -1;
  O.scale.setScalar(HAND_S);
  // a depth-only pass first, so only the nearest surface of the hand shows (never its inside)
  const skin = new THREE.Mesh(new THREE.BufferGeometry(), M_HOLO), depth = new THREE.Mesh(skin.geometry, M_SKIN_DEPTH);
  skin.frustumCulled = depth.frustumCulled = false;
  depth.renderOrder = 1;
  skin.renderOrder = 2;
  O.add(depth, skin);
  return { mirror, G, X, O, skin, depth, geo: null, box: new THREE.Box3(), key: '' };
}
const HAND_R = makeHand(false), HAND_L = makeHand(true), HANDS = [HAND_R, HAND_L];

// ---- the frames of the bones for a pose (0 the palm; 1-12 the phalanges; 13-15 the thumb; 16-19 the metacarpals)
function boneFrames(B) {
  const M = [new THREE.Matrix4()];
  for (const g of B.F) for (let s = 0; s < 3; s++) M.push(new THREE.Matrix4().compose(g.P[s], g.Q[s], V(1, 1, 1)));
  for (let s = 0; s < 3; s++) M.push(new THREE.Matrix4().compose(B.T.P[s], B.T.Q[s], V(1, 1, 1)));
  for (const g of B.F) M.push(new THREE.Matrix4().compose(g.base, g.qa, V(1, 1, 1)));
  return M;
}

// ---- the skin, made once (in the pose that holds the case and presses the key) and bound to the bones: each vertex
// follows up to three bones, weighted by how near each one is
let SKIN = null, SKIN_JOB = null;
function* skinJob() {
  const B = fk(BIND), parts = handParts(B), mBind = GRIP_M;
  const toC = (p) => p.applyMatrix4(mBind);
  const R = yield* meshField(parts, toC, 1);
  smoothMesh(R);
  yield;
  const nv = R.pos.length / 3, segs = [];
  [...parts.palm, ...parts.detail].forEach((p) => { if (p.bone) segs.push({ ...p, g: -2 }); });
  parts.groups.forEach((g, gi) => g.prims.forEach((p) => { if (p.bone) segs.push({ ...p, g: gi }); }));
  const bi = new Uint8Array(nv * 3), bw = new Float32Array(nv * 3), col = new Float32Array(nv * 4);
  const veinSegs = parts.ridges.filter((r) => r.vein).flatMap((r) => r.samples.slice(1).map((b, j) => [r.samples[j].p, b.p]));
  const tint = tintFor(B, (p) => { let m = 0; for (const [a, b] of veinSegs) { if (Math.abs(p.x - a.x) > 1 || Math.abs(p.y - a.y) > 1.2 || Math.abs(p.z - a.z) > 1) continue; const d = segDist(p, a, b); if (d < 0.6) m = Math.max(m, Math.exp(-(d * d) / 0.045)); } return m; });
  const pt = new THREE.Vector3(), nn = new THREE.Vector3(), TAU = 0.18, pc = new THREE.Vector3();
  for (let i = 0; i < nv; i++) {
    const x = R.pos[i * 3], y = R.pos[i * 3 + 1], z = R.pos[i * 3 + 2], cand = [[0, Math.min(R.dp[i], 40) + 0.05]];
    for (const sg of segs) if (sg.g === -2 || R.lab[i] < 0 || sg.g === R.lab[i]) {
      const d = sg.f(x, y, z);
      const prev = cand.find((c) => c[0] === sg.bone);
      if (prev) prev[1] = Math.min(prev[1], d); else cand.push([sg.bone, d]);
    }
    const dmin = Math.min(...cand.map((c) => c[1]));
    cand.forEach((c) => { c[1] = Math.exp(-(c[1] - dmin) / TAU); });
    cand.sort((a, b) => b[1] - a[1]);
    const top = cand.slice(0, 3), sum = top.reduce((s, c) => s + c[1], 0);
    top.forEach((c, k) => { bi[i * 3 + k] = c[0]; bw[i * 3 + k] = c[1] / sum; });
    pt.set(x, y, z); nn.set(R.nrm[i * 3], R.nrm[i * 3 + 1], R.nrm[i * 3 + 2]);
    tint(pt, nn, R.dp[i], col, i * 4);
    let occ = 0;
    for (let k = 1; k <= 4; k++) {
      const s = 0.12 * k, q = pt.clone().addScaledVector(nn, s);
      const own = R.field(q.x, q.y, q.z), cs = sdContact(...toC(pc.copy(q)).toArray(), 1) / HAND_S;
      occ += (s - Math.min(own, cs, s)) / (s * k);
    }
    // occluded skin is lit from inside: creases go dark red rather than grey
    const ao = clamp(1 - 0.55 * occ, 0.4, 1);
    col[i * 4] *= Math.pow(ao, 0.8); col[i * 4 + 1] *= Math.pow(ao, 1.3); col[i * 4 + 2] *= Math.pow(ao, 1.45);
    if (i % 4000 === 0) yield;
  }
  const crease = new Float32Array(nv * 4);
  {
    const J = [];
    B.F.forEach((g, gi) => { for (const s of [0, 1, 2]) J.push({ gi, P: g.P[s], q0: s ? g.Q[s - 1] : g.qa, q1: g.Q[s], r: g.r[s], palmOnly: s === 0 }); });
    for (const s of [1, 2]) J.push({ gi: 4, P: B.T.P[s], q0: B.T.Q[s - 1], q1: B.T.Q[s], r: B.T.r[s], palmOnly: false });
    for (const j of J) {
      j.ax = AY.clone().applyQuaternion(j.q0).add(AY.clone().applyQuaternion(j.q1)).normalize();
      j.up = AZ.clone().applyQuaternion(j.q0).add(AZ.clone().applyQuaternion(j.q1)).negate();
      j.up.addScaledVector(j.ax, -j.up.dot(j.ax)).normalize();
      j.sd = new THREE.Vector3().crossVectors(j.ax, j.up);
    }
    const d = new THREE.Vector3();
    for (let i = 0; i < nv; i++) {
      const lab = R.lab[i];
      let best = null, ba = 1e9;
      for (const j of J) {
        if (lab !== j.gi && !(j.palmOnly && lab < 0)) continue;
        d.set(R.pos[i * 3] - j.P.x, R.pos[i * 3 + 1] - j.P.y, R.pos[i * 3 + 2] - j.P.z);
        const a = d.dot(j.ax) / j.r;
        if (Math.abs(a) < Math.abs(ba)) { ba = a; best = j; }
      }
      if (!best || Math.abs(ba) > 0.95) continue;
      d.set(R.pos[i * 3] - best.P.x, R.pos[i * 3 + 1] - best.P.y, R.pos[i * 3 + 2] - best.P.z).addScaledVector(best.ax, -ba * best.r);
      const rl = d.length();
      if (rl > best.r * 1.8) continue;
      const side = d.dot(best.up) / Math.max(rl, 1e-4), lat = d.dot(best.sd) / Math.max(rl, 1e-4);
      crease[i * 4] = ba;
      crease[i * 4 + 1] = side;
      crease[i * 4 + 2] = (1 - smooth(0.6, 0.95, Math.abs(ba))) * (best.palmOnly ? 1 - smooth(-0.2, 0.1, side) : 1);
      crease[i * 4 + 3] = lat;
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('crease', new THREE.BufferAttribute(crease, 4));
  geo.setAttribute('rest', new THREE.BufferAttribute(R.pos.slice(), 3));
  geo.setAttribute('position', new THREE.BufferAttribute(R.pos.slice(), 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(R.nrm.slice(), 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 4));
  geo.setIndex(nv > 65535 ? new THREE.Uint32BufferAttribute(R.idx, 1) : new THREE.Uint16BufferAttribute(R.idx, 1));
  for (const h of HANDS) {
    const g = new THREE.BufferGeometry();
    for (const k of ['crease', 'rest', 'color']) g.setAttribute(k, geo.attributes[k]);
    g.setAttribute('position', new THREE.BufferAttribute(R.pos.slice(), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(R.nrm.slice(), 3));
    g.setIndex(geo.index);
    h.skin.geometry = h.depth.geometry = h.geo = g;
  }
  const inv = boneFrames(B).map((m) => m.clone().invert());
  SKIN = { geo, pos: R.pos, nrm: R.nrm, bi, bw, alpha: Float32Array.from({ length: nv }, (_, i) => (wristAlong(V(R.pos[i * 3], R.pos[i * 3 + 1], R.pos[i * 3 + 2])) < 7.8 ? 1 : 0)), inv, key: '', box: new THREE.Box3() };
}
function ensureSkin() {
  if (SKIN) return;
  if (!SKIN_JOB) SKIN_JOB = skinJob();
  while (!SKIN_JOB.next().done);
}
// made in slices while the first steps play
(function pump() {
  if (SKIN) return;
  if (!SKIN_JOB) SKIN_JOB = skinJob();
  const t0 = performance.now();
  while (performance.now() - t0 < 12) if (SKIN_JOB.next().done) return;
  setTimeout(pump, 30);
})();

// ---- dual-quaternion skinning: each bone's move (bind → now) as a dual quaternion; per vertex, the weighted sum
// (same hemisphere), normalised; so joints bend without losing volume
const DQ = new Float64Array(20 * 8);
function boneDQ(b, m) {
  const q = new THREE.Quaternion(), t = new THREE.Vector3(), s = new THREE.Vector3();
  m.decompose(t, q, s);
  const o = b * 8;
  DQ[o] = q.x; DQ[o + 1] = q.y; DQ[o + 2] = q.z; DQ[o + 3] = q.w;
  // dual part: 0.5 * (t, 0) * q
  DQ[o + 4] = 0.5 * (t.x * q.w + t.y * q.z - t.z * q.y);
  DQ[o + 5] = 0.5 * (-t.x * q.z + t.y * q.w + t.z * q.x);
  DQ[o + 6] = 0.5 * (t.x * q.y - t.y * q.x + t.z * q.w);
  DQ[o + 7] = -0.5 * (t.x * q.x + t.y * q.y + t.z * q.z);
}
let HAND = null;
const poseKey = (p) => p.f.map((a) => a.map((v) => v.toFixed(4)).join()).join('/') + '|' + p.arch.toFixed(4) + '|' + p.t.map((v) => v.toFixed(4)).join();
function skinTo(h, B, key) {
  ensureSkin();
  if (key === h.key) return;
  h.key = key;
  const now = boneFrames(B), mm = new THREE.Matrix4();
  now.forEach((m, b) => boneDQ(b, mm.multiplyMatrices(m, SKIN.inv[b])));
  const { pos, nrm, bi, bw } = SKIN, n = pos.length / 3, P = h.geo.attributes.position.array, N = h.geo.attributes.normal.array;
  let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
  for (let i = 0; i < n; i++) {
    let ax = 0, ay = 0, az = 0, aw = 0, bx = 0, by = 0, bz = 0, bw2 = 0;
    const f = bi[i * 3] * 8;
    for (let k = 0; k < 3; k++) {
      let w = bw[i * 3 + k];
      if (w < 1e-4) continue;
      const o = bi[i * 3 + k] * 8;
      if (DQ[o] * DQ[f] + DQ[o + 1] * DQ[f + 1] + DQ[o + 2] * DQ[f + 2] + DQ[o + 3] * DQ[f + 3] < 0) w = -w;
      ax += w * DQ[o]; ay += w * DQ[o + 1]; az += w * DQ[o + 2]; aw += w * DQ[o + 3];
      bx += w * DQ[o + 4]; by += w * DQ[o + 5]; bz += w * DQ[o + 6]; bw2 += w * DQ[o + 7];
    }
    const L = Math.sqrt(ax * ax + ay * ay + az * az + aw * aw);
    ax /= L; ay /= L; az /= L; aw /= L; bx /= L; by /= L; bz /= L; bw2 /= L;
    // rotate the point and the normal by the real part, then move by 2 * dual * conj(real)
    const rot = (x, y, z, out, o) => {
      const ix = aw * x + ay * z - az * y, iy = aw * y + az * x - ax * z, iz = aw * z + ax * y - ay * x, iw = -ax * x - ay * y - az * z;
      out[o] = ix * aw + iw * -ax + iy * -az - iz * -ay;
      out[o + 1] = iy * aw + iw * -ay + iz * -ax - ix * -az;
      out[o + 2] = iz * aw + iw * -az + ix * -ay - iy * -ax;
    };
    rot(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2], P, i * 3);
    const tx = 2 * (-bw2 * ax + bx * aw - by * az + bz * ay), ty = 2 * (-bw2 * ay + by * aw - bz * ax + bx * az), tz = 2 * (-bw2 * az + bz * aw - bx * ay + by * ax);
    P[i * 3] += tx; P[i * 3 + 1] += ty; P[i * 3 + 2] += tz;
    rot(nrm[i * 3], nrm[i * 3 + 1], nrm[i * 3 + 2], N, i * 3);
    if (SKIN.alpha[i] > 0.6) {
      const px = P[i * 3], py = P[i * 3 + 1], pz = P[i * 3 + 2];
      if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py; if (pz < z0) z0 = pz; if (pz > z1) z1 = pz;
    }
  }
  h.geo.attributes.position.needsUpdate = true;
  h.geo.attributes.normal.needsUpdate = true;
  h.box.set(V(x0, y0, z0), V(x1, y1, z1));
}

// Each hand reaches the side of the case, closes on it and lifts (the left hand is the mirror image of this).
const START = { at: GRIP.at.clone().add(V(13, 3, 13)), q: GRIP.q.clone().premultiply(qAx(AY, -0.45)).premultiply(qAx(AZ, 0.25)) };
const C1 = START.at.clone().lerp(GRIP.at, 0.45).add(V(1, 3.5, 2)), C2 = GRIP.at.clone().addScaledVector(GRIP.n, 5).add(V(0, 0.6, 0.6));
function handState(hold, rest, open) {
  const reach = minJerk(smooth(0, 0.62, hold));
  const at = bez(START.at, C1, C2, GRIP.at, reach);
  const q = START.q.clone().slerp(GRIP.q, smooth(0, 0.85, reach));
  // the fingers come over the snap hook first and push it flat; the palm presses it home
  const squash = smooth(7.5, 0.6, at.distanceTo(GRIP.at));
  // the fingers: relaxed, opened as it reaches, closed one by one
  const pre = lerpPose(RELAX, OPEN, smooth(0.08, 0.5, hold));
  const f = FINGERS.map((_, i) => { const g = minJerk(smooth(0.6 + 0.03 * i, 0.72 + 0.03 * i, hold)); return pre.f[i].map((v, k) => lerp(v, GRIP_F[i][k], g)); });
  const arch = lerp(pre.arch, GRIP.arch, minJerk(smooth(0.6, 0.76, hold)));
  const land = minJerk(smooth(0.56, 0.68, hold));
  return { at, q, squash, show: true, pose: { f, arch, t: open.map((v, k) => lerp(v, rest[k], land)) } };
}
const stateL = (hold) => handState(hold, TS_REST, TS_OPEN);
function stateR(hold, thumbU, press) {
  const S = handState(hold, T_REST, T_OPEN);
  if (thumbU > 0 || press > 0) S.pose.t = thumbAt(minJerk(clamp(thumbU, 0, 1)), minJerk(clamp(press, 0, 1)));
  return S;
}

// ---- the collector's answer to the hand (simulated with the strap, see simTo): held by its right side it sags a
// little to the left and sways as it is lifted; pushed at the key it turns back a little. Turns about the wrist.
function stepCarry(t) {
  const h = TICK / 1000, hold = kv('hold', t);
  if (hold < LIFT_AT[0]) { CARRY.th = CARRY.w = CARRY.ph = CARRY.v = 0; return; }
  const ay = (liftOf(kv('hold', t + TICK)) - 2 * liftOf(hold) + liftOf(kv('hold', t - TICK))) / (h * h);
  const lifted = smooth(LIFT_AT[0], LIFT_AT[0] + 0.06, hold);
  // held straight: it only sways while the hand lifts it, and settles level
  const thT = lifted * 0.05 * clamp(ay / 981, -0.8, 3), phT = -0.03 * kv('press', t);
  const K1 = 80, C1 = 2 * 0.22 * Math.sqrt(K1), K2 = 140, C2 = 2 * 0.3 * Math.sqrt(K2);
  CARRY.w += (-K1 * (CARRY.th - thT) - C1 * CARRY.w) * h; CARRY.th += CARRY.w * h;
  CARRY.v += (-K2 * (CARRY.ph - phT) - C2 * CARRY.v) * h; CARRY.ph += CARRY.v * h;
}
// the turn about the wrist (world), from the collector's place (devPos) and the state of the carry
function carryFrame() {
  carryP.set(devPos.x, devPos.y - CASE_UP, devPos.z).add(GRIP.at);
  carryQ.setFromEuler(carryE.set(0, CARRY.ph, CARRY.th, 'YXZ'));
}

const capM = new THREE.Matrix4(), handOM = new THREE.Matrix4();
const capQ = new THREE.Quaternion();
function handGPose(pos, q) {
  pos.set(devPos.x, devPos.y - CASE_UP, devPos.z);
  q.identity();
  if (K.hold >= LIFT_AT[0]) { carryFrame(); pos.sub(carryP).applyQuaternion(carryQ).add(carryP); q.copy(carryQ); }
}
// capsules the strap collides with, for both hands
function handCaps(t) {
  const hold = kv('hold', t);
  if (hold <= 0.002) { HAND_CAPS.forEach((c) => { c.on = false; }); return; }
  handGPose(tv3, capQ);
  capM.compose(tv3, capQ, V(1, 1, 1));
  let i = 0;
  const cap = (a, b, r) => { const c = HAND_CAPS[i++]; c.a.copy(a).applyMatrix4(handOM); c.b.copy(b).applyMatrix4(handOM); c.r = r * HAND_S; c.on = true; };
  const one = (S, mirror) => {
    if (!S.show) return;
    const B = fk(S.pose);
    handOM.compose(S.at, S.q, V(HAND_S, HAND_S, HAND_S));
    if (mirror) handOM.premultiply(MIRROR_X);
    handOM.premultiply(capM);
    cap(WRIST.o.clone().addScaledVector(WRIST.d, 9), WRIST.o, 2.0);
    cap(V(1.2, 3, 0.1), B.F[0].head, 1.15); cap(V(0, 3, 0.1), B.F[1].head, 1.15); cap(V(-1.4, 3, 0.15), B.F[3].head, 1.15);
    for (const g of B.F) for (let s = 0; s < 3; s++) cap(g.P[s], g.P[s + 1], g.r[s + 1]);
    for (let s = 0; s < 3; s++) cap(B.T.P[s], B.T.P[s + 1], B.T.r[s + 1]);
  };
  one(stateR(hold, kv('thumb', t), kv('press', t)), false);
  one(stateL(hold), true);
  while (i < HAND_CAPS.length) HAND_CAPS[i++].on = false;
}

// ---- placing it for a frame
function placeHand(t) {
  const hold = kv('hold', t), on = hold > 0.002;
  if (!on) { for (const h of HANDS) h.G.visible = false; pwrKey.position.z = POCKET.floor; squashHW(0); return; }
  handGPose(HAND_R.G.position, HAND_R.G.quaternion);
  HAND_L.G.position.copy(HAND_R.G.position);
  HAND_L.G.quaternion.copy(HAND_R.G.quaternion);
  const SL = stateL(hold);
  for (const [h, S] of [[HAND_R, stateR(hold, kv('thumb', t), kv('press', t))], [HAND_L, SL]]) {
    h.G.visible = S.show;
    if (!S.show) continue;
    h.O.position.copy(S.at);
    h.O.quaternion.copy(S.q);
    const pose = clampPose(S.pose), B = fk(pose);
    skinTo(h, B, poseKey(pose));
    if (h === HAND_R) HAND = { tip: thumbPad(B.T).c };
  }
  squashHW(SL.squash);
  M_HOLO.uniforms.uTime.value = t / 1000;
  pwrKey.position.z = POCKET.floor - KEY.travel * 10 * clamp((minJerk(clamp(kv('press', t), 0, 1)) - THUMB_HOVER / (THUMB_HOVER + KEY.travel)) / (KEY.travel / (THUMB_HOVER + KEY.travel)), 0, 1);
}



// ═══════════════ THE SCREEN OF THE COLLECTOR ═══════════════
// Off: black. On: the start (the logo and a bar), then the collector's program: its own pictures (SCR), 800 x 450
// under the system bar of 36 px, as the track says.
const PICS = SCR.img.map((b) => { const im = new Image(); im.src = 'data:image/webp;base64,' + b; return im; });
const pic = (f) => PICS[typeof f === 'number' ? f : SCR.states[f]];
for (const im of PICS) if (!im.complete) im.addEventListener('load', () => { scrKey.v = ''; }, { once: true });
const scrKey = { v: '' };
const easeOutQuad = (u) => 1 - (1 - u) * (1 - u);
function drawCollectorScreen(power, boot, login, t = 0) {
  const ev = login > 0 ? lastEv('scr', t) : null, tp = lastEv('tap', t), ky = lastEv('key', t);
  const f = ev ? ev.f : 'login', u = ev && ev.dir ? clamp((t - ev.t0) / SLIDE_MS, 0, 1) : 1;
  const tapEnd = tp ? tp.t0 + TAP.down + (tp.ms || TAP.hold) + TAP.up : -1;
  const live = t < tapEnd || (ky && t < ky.t0 + 160);
  const st = [f, u.toFixed(3), kv('bar', t), kv('net', t), kv('kb', t)];
  const key = power < 0.5 ? 'off' : `${Math.round(boot * 40)}|${Math.round(login * 20)}|${st}|${live ? t : ''}`;
  if (scrKey.v === key) return;
  scrKey.v = key;
  const g = SCR_P.g, W = 800, H = 480;
  g.save();
  g.globalAlpha = 1;
  g.fillStyle = '#030408';
  g.fillRect(0, 0, W, H);
  if (power >= 0.5) {
    if (login < 1) {
      g.fillStyle = '#0c113d'; g.fillRect(0, 0, W, H);
      g.fillStyle = '#ffffff';
      semeqLogo(g, 400 - 150, 220, 70);
      g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(250, 300, 300, 6);
      g.fillStyle = '#4f8bff'; g.fillRect(250, 300, 300 * boot, 6);
    }
    if (login > 0) {
      g.globalAlpha = login;
      g.fillStyle = '#0c103d'; g.fillRect(0, 0, W, H);
      const at = (n, x) => { const im = pic(n); if (im.complete && im.naturalWidth) g.drawImage(im, x, 36); };
      if (u < 1) {
        const x = Math.round(W * easeOutQuad(u)) * (ev.dir === 'left' ? -1 : 1);
        at(ev.prev, x); at(f, x + (ev.dir === 'left' ? W : -W));
      } else at(f, 0);
      const bars = pic('@bars');
      if (bars.complete && bars.naturalWidth) g.drawImage(bars, 0, 36 * kv('bar', t), W, 36, 0, 0, W, 36);
      if (kv('net', t) < 1) { g.globalAlpha = login * 0.68; g.fillStyle = '#0c103d'; g.fillRect(698, 3, 32, 30); g.globalAlpha = login; }
      if (kv('kb', t) >= 1) {
        const kb = pic('@keyboard');
        if (kb.complete && kb.naturalWidth) g.drawImage(kb, 0, 295);
        if (ky && t >= ky.t0 && t < ky.t0 + 160 && KBD[ky.k]) {
          const [x, y, w] = KBD[ky.k], a = 1 - (t - ky.t0) / 160;
          g.fillStyle = `rgba(110,215,255,${0.4 + 0.4 * a})`;
          g.beginPath(); g.roundRect(x - w / 2, y - 16, w, 32, 5); g.fill();
        }
      }
      if (tp && t < tapEnd) drawTap(g, tp, t);
    }
  }
  g.restore();
  SCR_P.tex.needsUpdate = true;
}
// the sign of a touch: a disc that closes on the point, stays while it is pressed (or drags), and leaves as a ring
function drawTap(g, e, t) {
  const down = e.quick ? 110 : TAP.down, hold = e.ms || (e.quick ? 60 : TAP.hold), dt = t - e.t0;
  const m = e.x1 == null ? 0 : clamp((dt - down) / hold, 0, 1);
  const x = e.x + ((e.x1 ?? e.x) - e.x) * m, y = e.y + ((e.y1 ?? e.y) - e.y) * m;
  const disc = (r, a) => {
    g.fillStyle = `rgba(255,255,255,${0.34 * a})`; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    g.lineWidth = 6; g.strokeStyle = `rgba(6,16,48,${0.55 * a})`; g.stroke();
    g.lineWidth = 3; g.strokeStyle = `rgba(110,215,255,${a})`; g.stroke();
  };
  if (dt < down) { const u = dt / down; disc(44 - 24 * easeOutQuad(u), u); return; }
  if (dt < down + hold) { disc(20, 1); return; }
  const u = clamp((dt - down - hold) / TAP.up, 0, 1);
  if (u >= 1) return;
  for (const k of [0, 0.25]) {
    const v = clamp((u - k) / (1 - k), 0, 1);
    if (u < k || v >= 1) continue;
    g.lineWidth = 8 * (1 - v) + 1; g.strokeStyle = `rgba(6,16,48,${0.45 * (1 - v)})`; g.beginPath(); g.arc(x, y, 20 + 42 * easeOutQuad(v), 0, Math.PI * 2); g.stroke();
    g.lineWidth = 5 * (1 - v) + 0.5; g.strokeStyle = `rgba(110,215,255,${1 - v})`; g.stroke();
  }
}

// ═══════════════ THE CABLE FROM THE TRACK ═══════════════
// In Channel it follows its tidy run; unplugged it lies coiled beside the collector; in between it is wound or
// unwound (as the presentation does it, with the progress taken from the track).
function morphAt(e, out, from, to) {
  const N = CAB.N, mid = new THREE.Vector3(), up = new THREE.Vector3(), w = 0.38;
  const d = out ? (i) => 0.14 + 0.46 * (i / N) : (i) => 0.46 * (1 - i / N);
  for (let i = 0; i < N; i++) {
    const p = cable.p[i];
    let a = from[i], b = to[i];
    const u = smooth(0, 1, (e - d(i)) / w);
    if (i <= 1) {
      up.copy(sockW).addScaledVector(UPV, CAB.plug + 5 + i * SEG);
      if (out) { if (e < 0.14) { p.copy(a).lerp(up, smooth(0, 0.14, e)); continue; } a = up; }
      else { if (e >= 0.86) { p.copy(up).lerp(b, smooth(0.86, 1, e)); continue; } b = up; }
    }
    mid.copy(a).add(b).multiplyScalar(0.5);
    mid.y = Math.max(a.y, b.y) + 3 + 0.2 * a.distanceTo(b);
    const s = 1 - u;
    p.set(s * s * a.x + 2 * s * u * mid.x + u * u * b.x, s * s * a.y + 2 * s * u * mid.y + u * u * b.y, s * s * a.z + 2 * s * u * mid.z + u * u * b.z);
    const pad = CAB_PAD(i);
    if (p.y < FLOOR + pad) p.y = FLOOR + pad;
    for (const bx of cable.boxes) pushBox(p, bx, pad);
  }
}
function placeCable(t) {
  const g = kseg('plug', t);
  const run = g && g.ms > 0 && t < g.t0 + g.ms;
  if (run) {
    const out = g.to > g.from, e = clamp01((t - g.t0) / g.ms);
    plug.state = out ? 'wind' : 'unwind';
    const conn = connLayout().map((v) => v.clone()), coil = coilLayout();
    morphAt(e, out, out ? conn : coil, out ? coil : conn);
  } else if (kv('plug', t) >= 0.5) {
    plug.state = 'coil';
    coilLayout().forEach((v, i) => cable.p[i].copy(v));
  } else {
    plug.state = 'in';
    connLayout().forEach((v, i) => cable.p[i].copy(v));
  }
  for (let i = 0; i < CAB.N; i++) cable.q[i].copy(cable.p[i]);
}

// ═══════════════ THE STRAP: SIMULATED, IN FIXED STEPS ═══════════════
// 240 steps a second of the timeline, whatever the frame rate; a snapshot every half second, so going back starts
// again from the snapshot before and gives the same strap.
const SIM = { n: 0, ver: -1, snaps: [] };
const STRAP0 = strap.p.map((v) => v.clone());
const snapOf = (n) => ({ n, c: { ...CARRY }, p: Float32Array.from(strap.p.flatMap((v) => [v.x, v.y, v.z])), q: Float32Array.from(strap.q.flatMap((v) => [v.x, v.y, v.z])) });
function useSnap(S) {
  Object.assign(CARRY, S.c);
  strap.p.forEach((v, i) => v.set(S.p[i * 3], S.p[i * 3 + 1], S.p[i * 3 + 2]));
  strap.q.forEach((v, i) => v.set(S.q[i * 3], S.q[i * 3 + 1], S.q[i * 3 + 2]));
  SIM.n = S.n;
}
const TICK = 1000 / 240;
// when the camera is on the screen for good: from there on the strap is out of sight and is not simulated
function screenFrom() {
  const g = (TRACK.ch.onScreen || []).find((x) => x.to >= 1);
  return g ? g.t0 + g.ms : Infinity;
}
function setK(t) { K.case = kv('case', t); K.bat = kv('bat', t); K.hold = kv('hold', t); }
function simTo(t) {
  if (SIM.ver !== TRACK.ver) {
    strap.p.forEach((v, i) => v.copy(STRAP0[i]));
    strap.q.forEach((v, i) => v.copy(STRAP0[i]));
    Object.assign(CARRY, { th: 0, w: 0, ph: 0, v: 0 });
    SIM.n = 0; SIM.snaps = [snapOf(0)]; SIM.ver = TRACK.ver;
  }
  const n = Math.floor(t / TICK + 1e-6);
  if (n < SIM.n) {
    let S = SIM.snaps[0];
    for (const x of SIM.snaps) if (x.n <= n) S = x;
    SIM.snaps = SIM.snaps.filter((x) => x.n <= S.n);
    useSnap(S);
  }
  while (SIM.n < n) {
    SIM.n++;
    setK(SIM.n * TICK);
    stepCarry(SIM.n * TICK);
    pose(true);
    handCaps(SIM.n * TICK);
    stepRope(strap, STEP);
    if (SIM.n - SIM.snaps[SIM.snaps.length - 1].n >= 120) SIM.snaps.push(snapOf(SIM.n));
  }
}

// ═══════════════ THE ANCHORS OF THE BOXES ═══════════════
// Each item: an object (its box, measured once in its own frame) or a set of points; on the screen, the rectangle
// round its projection. The page's anchor of the item is put there.
const localBox = (o) => {
  root.updateMatrixWorld(true); for (const h of HANDS) h.G.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(o), inv = o.matrixWorld.clone().invert(), out = [];
  for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) out.push(new THREE.Vector3(x, y, z).applyMatrix4(inv));
  return { o, pts: out };
};
let ITEMS = null;
function items() {
  if (ITEMS) return ITEMS;
  ITEMS = {
    col: localBox(dev), screen: localBox(screen), keys: localBox(keyParts[0]), keys2: localBox(keyParts[2]), pwr: localBox(pwrKey),
    top: localBox(top), chan: localBox(chan), plug: localBox(plugG), sensor: localBox(sensG), case: localBox(caseG),
    door: localBox(doorSlide), bat: localBox(battery),
  };
  return ITEMS;
}
// an item of the collector's screen: a rectangle of its 800 x 480 pixels, on the plane of the screen
const spotTile = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial());
spotTile.visible = false;
screen.add(spotTile);
const onScr = (x, y) => new THREE.Vector3((x / 800 - 0.5) * ACTIVE.w, (0.5 - y / 480) * ACTIVE.h, 0.05).applyMatrix4(screen.matrixWorld);
const scrItem = (id) => id.startsWith(X) ? SCR.items[id.slice(X.length)] : null;
const pv = new THREE.Vector3();
function rectOf(points) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of points) {
    pv.copy(p).project(camera);
    if (pv.z > 1) continue;
    const x = (pv.x + 1) / 2 * 1536, y = (1 - pv.y) / 2 * 864;
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  return x0 < x1 ? { x0, y0, x1, y1 } : null;
}
const W_ = (it) => it.pts.map((p) => p.clone().applyMatrix4(it.o.matrixWorld));
function anchorRects() {
  const I = items(), R = {};
  R.col = rectOf(W_(I.col));
  R.screen = rectOf(W_(I.screen));
  R.keys = rectOf([...W_(I.keys), ...W_(I.keys2)]);
  R.pwr = rectOf(W_(I.pwr));
  R.led = rectOf([ledPower.getWorldPosition(new THREE.Vector3())].flatMap((c) => [c.clone().addScalar(-0.35), c.clone().addScalar(0.35)]));
  R.top = rectOf(W_(I.top));
  R.chan = rectOf(W_(I.chan));
  R.plug = rectOf(W_(I.plug));
  R.sensor = rectOf(W_(I.sensor));
  R.cable = rectOf(cable.p.slice(COUP.b, CAB.N - 3));
  R.coil = plug.state === 'coil' ? rectOf(cable.p) : null;
  R.case = rectOf(W_(I.case));
  R.strap = rectOf(strap.p.filter((p, i) => i > 6 && i < STRAP.N - 6));
  R.door = rectOf(W_(I.door));
  R.bat = rectOf(W_(I.bat));
  if (HAND_R.G.visible && HAND) {
    const pts = [];
    for (const h of HANDS) {
      if (!h.G.visible) continue;
      const b = h.box;
      for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) pts.push(new THREE.Vector3(x, y, z).applyMatrix4(h.O.matrixWorld));
    }
    R.hand = rectOf(pts);
    const tip = HAND.tip.clone().applyMatrix4(HAND_R.O.matrixWorld);
    R.thumb = rectOf([tip.clone().addScalar(-1), tip.clone().addScalar(1)]);
  } else R.hand = R.thumb = null;
  if (kv('onScreen', T_NOW) >= 1) for (const k in SCR.items) {
    const [x, y, w, h] = SCR.items[k];
    R[X + k] = rectOf([onScr(x, y), onScr(x + w, y), onScr(x, y + h), onScr(x + w, y + h)]);
  }
  return R;
}
let T_NOW = 0;   // the time being drawn
function placeAnchors(doc) {
  if (!doc) return;
  const R = anchorRects();
  for (const id of ANCHORS) {
    const el = doc.getElementById('a-' + id);
    if (!el) continue;
    const r = R[id];
    el.style.transform = r ? `translate(${r.x0}px, ${r.y0}px)` : 'translate(-99px, -99px)';
    el.style.width = r ? `${r.x1 - r.x0}px` : '0';
    el.style.height = r ? `${r.y1 - r.y0}px` : '0';
  }
}

// ═══════════════ THE SPOTLIGHT OF A BOX ═══════════════
// The item a box speaks of is lit: the rest of the scene goes dim and the item gets a soft glowing outline. Both
// come from a mask of the part of the item that is seen (drawn with the scene, so what is in front of it still
// covers it), blurred through its mip chain for the glow.
const SPOT_RT = new THREE.WebGLRenderTarget(1536, 864, {
  minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, depthBuffer: true,
});
const SPOT_M = {};
const spotMat = (white, side) => SPOT_M[`${white}${side}`] || (SPOT_M[`${white}${side}`] = new THREE.MeshBasicMaterial({ color: white ? 0xffffff : 0x000000, side, toneMapped: false }));
// what each box lights
function spotObjects(id) {
  const it = scrItem(id);
  if (it) {
    // a tile over that part of the screen, seen only by the mask
    const [x, y, w, h] = it;
    spotTile.position.set(((x + w / 2) / 800 - 0.5) * ACTIVE.w, (0.5 - (y + h / 2) / 480) * ACTIVE.h, 0.4);
    spotTile.scale.set(w / 800 * ACTIVE.w, h / 480 * ACTIVE.h, 1);
    spotTile.updateMatrixWorld();
    return [spotTile];
  }
  switch (id) {
    case 'col': return [dev, ...(K.case < 0.5 ? [caseRoot] : [])];
    case 'screen': return [screen];
    case 'keys': return keyParts;
    case 'pwr': return [pwrKey];
    case 'led': return [ledPower];
    case 'top': return [top];
    case 'chan': return [chan];
    case 'plug': return [plugG];
    case 'cable': return [tubePaint, coupG];
    case 'sensor': return [sensG];
    case 'coil': return [cableRoot];
    case 'case': return [caseRoot];
    case 'strap': return [strapMesh];
    case 'door': return [doorSlide];
    case 'bat': return [battery];
    case 'hand': case 'thumb': return HANDS.filter((h) => h.G.visible).map((h) => h.O);
    default: return [];
  }
}
function drawMask(objs) {
  const lit = new Set();
  for (const o of objs) o.traverse((c) => lit.add(c));
  const swapped = [], hidden = [];
  scene.traverse((o) => {
    if (!(o.isMesh || o.isLine || o.isPoints || o.isSprite)) return;
    const m = Array.isArray(o.material) ? o.material[0] : o.material;
    // only opaque paint hides what is behind it: no decals, glass, holograms, glows, depth-only or faded-out meshes.
    // The item's own see-through parts (a hologram hand, its glass) are lit with it.
    const drawn = o.isMesh && m && m.visible !== false && m.colorWrite !== false;
    const solid = drawn && (lit.has(o)
      ? m.isShaderMaterial || !(m.transparent && m.opacity < 0.3)
      : !m.isShaderMaterial && !m.transparent && m.blending === THREE.NormalBlending);
    if (!solid) { if (o.visible) { o.visible = false; hidden.push(o); } return; }
    swapped.push([o, o.material]);
    o.material = spotMat(lit.has(o), m.isShaderMaterial ? THREE.DoubleSide : m.side);
  });
  const autoShadow = renderer.shadowMap.autoUpdate, clearAlpha = renderer.getClearAlpha();
  renderer.shadowMap.autoUpdate = false;
  renderer.setRenderTarget(SPOT_RT);
  renderer.setClearColor(0x000000, 1);
  renderer.clear();
  renderer.render(scene, camera);
  renderer.setRenderTarget(null);
  renderer.setClearColor(0x000000, clearAlpha);
  renderer.shadowMap.autoUpdate = autoShadow;
  for (const [o, m] of swapped) o.material = m;
  for (const o of hidden) o.visible = true;
}
const spotFx = new THREE.ShaderMaterial({
  uniforms: {
    uMask: { value: SPOT_RT.texture }, uPx: { value: new THREE.Vector2(1 / 1536, 1 / 864) },
    uColor: { value: new THREE.Color() }, uK: { value: 0 }, uPulse: { value: 0 },
  },
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `
    uniform sampler2D uMask; uniform vec2 uPx; uniform vec3 uColor; uniform float uK, uPulse;
    varying vec2 vUv;
    void main() {
      float m = texture2D(uMask, vUv).r;
      float d = 0.0, e = 1.0;
      for (int i = 0; i < 16; i++) {
        float a = float(i) * 0.39269908;
        vec2 o = vec2(cos(a), sin(a)) * uPx;
        d = max(d, texture2D(uMask, vUv + o * 3.2).r);
        e = min(e, texture2D(uMask, vUv + o * 2.0).r);
      }
      float out_ = 1.0 - m;
      float line = clamp(d - m, 0.0, 1.0);                   // the outline, just outside the item
      float rim = clamp(m - e, 0.0, 1.0) * 0.45;             // a thin light on its inner edge
      float g1 = textureLod(uMask, vUv, 2.6).r, g2 = textureLod(uMask, vUv, 4.4).r, g3 = textureLod(uMask, vUv, 6.2).r;
      float glow = out_ * min(1.0, g1 * 1.1 + g2 * 0.8) * (0.62 + 0.18 * uPulse);
      // the scene dims, less so in a pool of light round the item
      float dim = out_ * 0.62 * (1.0 - 0.45 * smoothstep(0.0, 0.25, g3));
      float ga = clamp(line + glow + rim, 0.0, 1.0);
      vec3 gc = mix(uColor, vec3(1.0), line * 0.55);
      float a = ga + dim * (1.0 - ga);
      gl_FragColor = vec4(gc * ga / max(a, 1e-4), a * uK);
    }`,
  transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
});
const spotScene = new THREE.Scene();
{
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), spotFx);
  q.frustumCulled = false;
  spotScene.add(q);
}
const SPOT_COL = { '': '#ffd27a', warn: '#ff8a8a', tip: '#5eead4', ok: '#6ee7a0' };
function drawSpot(s, vt) {
  const n = s.note, id = n && n.sel && n.sel.startsWith('#a-') ? n.sel.slice(3) : null;
  const objs = id ? spotObjects(id) : [];
  if (!objs.length) return;
  spotTile.visible = objs[0] === spotTile;
  drawMask(objs);
  spotTile.visible = false;
  spotFx.uniforms.uK.value = clamp((vt - (n.t0 ?? -1e9)) / 380, 0, 1);
  spotFx.uniforms.uPulse.value = Math.sin(vt / 260);
  spotFx.uniforms.uColor.value.set(SPOT_COL[n.kind] || SPOT_COL['']);
  const ac = renderer.autoClear;
  renderer.autoClear = false;
  renderer.render(spotScene, camera);
  renderer.autoClear = ac;
}
// the point of an item where the line of its box ends (1536 x 864 px), on the item itself
const PIN = {};
const pinC = new THREE.Vector3();
function placePins() {
  const I = items();
  const mid = (it) => { pinC.set(0, 0, 0); for (const p of W_(it)) pinC.add(p); return pinC.multiplyScalar(1 / 8); };
  const W = {
    screen: mid(I.screen).clone(), keys: mid(I.keys).clone().add(mid(I.keys2)).multiplyScalar(0.5), pwr: mid(I.pwr).clone(),
    top: mid(I.top).clone(), chan: mid(I.chan).clone(), plug: mid(I.plug).clone(), sensor: mid(I.sensor).clone(),
    door: mid(I.door).clone(), bat: mid(I.bat).clone(), col: mid(I.col).clone(), case: mid(I.case).clone(),
    led: ledPower.getWorldPosition(new THREE.Vector3()),
    cable: cable.p[Math.round((COUP.b + CAB.N - 3) / 2)], coil: cable.p[Math.round(CAB.N * 0.6)],
    strap: strap.p[Math.round(STRAP.N / 2)],
  };
  if (HAND_R.G.visible && HAND) W.hand = W.thumb = HAND.tip.clone().applyMatrix4(HAND_R.O.matrixWorld);
  for (const id of ANCHORS) {
    const it = scrItem(id), p = it ? (kv('onScreen', T_NOW) >= 1 ? onScr(it[0] + it[2] / 2, it[1] + it[3] / 2) : null) : W[id];
    if (!p) { PIN[id] = null; continue; }
    pv.copy(p).project(camera);
    PIN[id] = pv.z > 1 ? null : { x: (pv.x + 1) / 2 * 1536, y: (1 - pv.y) / 2 * 864 };
  }
}

// ═══════════════ CAMERA AND DRAWING ═══════════════
const scrW = new THREE.Vector3(), aim = new THREE.Vector3(), camO = new THREE.Vector3(), camQ = new THREE.Quaternion();
function placeCamera(t) {
  const k = kv('onScreen', t), drift = 1 - k;
  // a slow drift round the collector, so the picture is never still (none on the screen)
  const az = kv('az', t) + drift * 0.07 * Math.sin(t / 3100), el = kv('el', t) + drift * 0.025 * Math.sin(t / 4300 + 1), d = kv('dist', t);
  aim.set(kv('tx', t), kv('ty', t), kv('tz', t));
  if (k > 0) { screen.getWorldPosition(scrW); aim.lerp(scrW, k); }
  camO.set(Math.sin(az) * Math.cos(el) * d, Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d);
  camera.up.set(0, 1, 0);
  if (k > 0 && K.hold >= LIFT_AT[0]) {
    // on the screen the camera faces it square, however the hand holds the collector
    carryFrame(); camQ.identity().slerp(carryQ, k);
    camO.applyQuaternion(camQ); camera.up.applyQuaternion(camQ);
  }
  camera.position.copy(aim).add(camO);
  camera.lookAt(aim);
  camera.updateMatrixWorld();
}
renderer.setSize(1536, 864, false);
camera.aspect = 1536 / 864;
camera.near = 0.5;
camera.updateProjectionMatrix();
let pr = 0;
function paint(s, vt, doc, scale) {
  const want = Math.min(2, Math.max(1, (scale || 1) * (devicePixelRatio || 1)));
  if (Math.abs(want - pr) > 0.05) { pr = want; renderer.setPixelRatio(pr); renderer.setSize(1536, 864, false); }
  T_NOW = vt;
  // on the screen the strap is out of sight: a jump straight there does not simulate what came before
  const onIt = vt >= screenFrom();
  strapMesh.visible = !onIt;
  if (!onIt) simTo(vt);
  setK(vt);
  pose();
  placeCable(vt);
  updateCable();
  updateStrapMesh();
  placeHand(vt);
  const power = kv('power', vt);
  ledPower.material.opacity = K.bat > 0.25 ? 0 : 0.9; // as in the presentation: lit while the battery is in
  drawCollectorScreen(power, kv('boot', vt), kv('login', vt), vt);
  placeCamera(vt);
  renderer.render(scene, camera);
  drawSpot(s, vt);
  placeAnchors(doc);
  placePins();
}
drawCollectorScreen(0, 0, 0);
// pin: the point of an item where the line of its box ends; it also tells the page the items are lit (no frames)
// edge: the line stops at the edge of the item (a part of the collector's screen has text on it)
return { paint, pin: (id) => PIN[id] || null, edge: (id) => !!scrItem(id) };
})();
