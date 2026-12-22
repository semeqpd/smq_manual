// The gateway itself (SMQ 990 - C): the product CAD and front label of the
// Semeq site (new_site_semeq: assets/cad/gw-cad.json, buildGateway() in
// src/engine/products.js), without the board inside. CAD units are cm; the box
// is 20 x 15 x 7.85 and the antennas add 19 on one side.

// smooth normals, except across edges sharper than `crease` (radians)
function creasedNormals(geometry, crease = 0.65) {
  const geo = geometry.index ? geometry.toNonIndexed() : geometry;
  const p = geo.attributes.position, cos = Math.cos(crease), faces = [], at = new Map();
  const key = i => `${Math.round(p.getX(i) * 1e4)},${Math.round(p.getY(i) * 1e4)},${Math.round(p.getZ(i) * 1e4)}`;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  const keys = Array.from({ length: p.count }, (_, i) => key(i));
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2);
    const n = c.clone().sub(b).cross(a.clone().sub(b)).normalize();
    faces.push(n);
    for (let j = 0; j < 3; j++) { const k = keys[i + j]; if (!at.has(k)) at.set(k, []); at.get(k).push(n); }
  }
  const out = new Float32Array(p.count * 3), sum = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    const n = faces[Math.floor(i / 3)];
    sum.set(0, 0, 0);
    for (const m of at.get(keys[i])) if (n.dot(m) > cos) sum.add(m);
    sum.normalize().toArray(out, i * 3);
  }
  geo.setAttribute('normal', new THREE.BufferAttribute(out, 3));
  return geo;
}

function loadGwCad() {
  const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer, parts = {};
  for (const [name, p] of Object.entries(GW_CAD.parts)) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(new Int16Array(bytes(p.pos)), v => v / GW_CAD.q), 3));
    geo.setIndex(new THREE.BufferAttribute(p.big ? new Uint32Array(bytes(p.idx)) : new Uint16Array(bytes(p.idx)), 1));
    parts[name] = creasedNormals(geo);
  }
  return parts;
}

const GW_LEDS = [['POWER', 0.455], ['BUSY', 0.54], ['INTERNET', 0.62], ['SERVER', 0.7], ['ACT', 0.78]];

function paintGwLabel(g, W, H) {
  const font = (px, weight = 600, sp = 0) => { g.font = `${weight} ${px}px "Barlow Semi Condensed", sans-serif`; g.letterSpacing = `${sp * px}px`; };
  g.textBaseline = 'middle';
  g.fillStyle = '#005f8d'; g.beginPath(); g.roundRect(0, 0, W, H, H * 0.02); g.fill();
  g.save(); g.clip();
  g.fillStyle = '#6883b4'; g.globalAlpha = 0.85;
  for (const [a, b] of [[0.31, 0.14], [0.49, 0.07], [0.59, 0.035]]) {
    g.beginPath(); g.moveTo(W * a, 0); g.lineTo(W * (a + b), 0); g.lineTo(W * (a + b - 0.36), H); g.lineTo(W * (a - 0.36), H); g.fill();
  }
  g.restore();
  g.fillStyle = g.strokeStyle = '#fff';
  const lg = IMGS.labelLogo, lh = H * 0.085;
  g.drawImage(lg, W * 0.05, H * 0.085 - lh / 2, lh * lg.naturalWidth / lg.naturalHeight, lh);
  g.textAlign = 'center'; font(H * 0.02, 600, 0.04);
  for (const [name, u] of GW_LEDS) {
    g.fillStyle = '#12303f'; g.beginPath(); g.arc(W * u, H * 0.06, H * 0.011, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fff'; g.fillText(name, W * u, H * 0.1);
  }
  for (let k = 0; k < 4; k++) g.fillRect(W * (0.86 + k * 0.019), H * (0.085 - 0.012 * k), W * 0.012, H * (0.018 + 0.012 * k));
  g.fillText('RSSI', W * 0.888, H * 0.13);
  g.textAlign = 'left';
  font(H * 0.066, 700, 0.02); g.fillText('SMQ 990 - C', W * 0.47, H * 0.4);
  font(H * 0.105, 700); g.fillText('Gateway', W * 0.49, H * 0.5);
  font(H * 0.024, 500); g.fillText('Serial Number', W * 0.065, H * 0.745); g.fillText('Input Voltage', W * 0.065, H * 0.845);
  g.fillStyle = '#dfe7f1'; g.fillRect(W * 0.065, H * 0.765, W * 0.2, H * 0.04); g.fillRect(W * 0.065, H * 0.865, W * 0.2, H * 0.04);
  g.fillStyle = '#0d1420'; g.fillText('100-240VAC', W * 0.075, H * 0.886);
  font(H * 0.034, 700, 0.06); g.fillText(GW_ID, W * 0.075, H * 0.787);
  g.fillStyle = '#fff'; font(H * 0.05, 700); g.fillText('FC', W * 0.55, H * 0.885);
  g.lineWidth = 3; g.textAlign = 'center'; font(H * 0.026, 600, 0.04);
  for (const [name, u] of [['RESET', 0.77], ['FN', 0.88]]) { g.beginPath(); g.arc(W * u, H * 0.85, H * 0.034, 0, Math.PI * 2); g.stroke(); g.fillText(name, W * u, H * 0.925); }
  g.letterSpacing = '0px';
}

// the assembled gateway, origin at the centre of the box, lid towards +z, read
// upright with the antennas hanging down (-y)
function buildGatewayModel() {
  const cad = loadGwCad(), root = new THREE.Group();
  const grp = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const add = (geo, m, parent) => { const o = mesh(geo, m); parent.add(o); return o; };
  // the CAD is drawn with the antennas up: the box turns half a turn around its
  // centre and the lid alone turns back, so its print stays upright
  const flip = grp(root); flip.rotation.z = Math.PI;
  const unit = grp(flip, 0, -7.5, 0), lid = grp(unit, 0, 15, 0); lid.rotation.z = Math.PI;
  const grey = mat(0xb7b9b1, { roughness: 0.58, metalness: 0 }), rubber = mat(0x121314, { roughness: 0.78, metalness: 0 });
  const housing = add(cad.housing, grey, unit);
  add(cad.gland, mat(0x26272a, { metalness: 0 }), unit);
  add(cad.gasket, mat(0x111214, { roughness: 0.9, metalness: 0 }), unit);
  add(cad.screws, mat(0xb0b3b8, { roughness: 0.35, metalness: 1 }), unit);
  add(cad.antbase, mat(0xb9944a, { roughness: 0.4, metalness: 1 }), unit);
  const rods = [0, 1, 2].map(i => add(cad[`rod${i}`], rubber, unit));
  add(cad.lid, grey, lid);
  add(cad.keypad, mat(0x005f8d, { metalness: 0 }), lid);
  const KW = 17.37, KH = 14.09, KX = -8.65, KY = 14.59;
  const tex = canvasTex(Math.round(KW * 80), Math.round(KH * 80), paintGwLabel);
  const face = add(new THREE.PlaneGeometry(KW, KH), mat(0xffffff, { map: tex, roughness: 0.4, metalness: 0, alphaTest: 0.5, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), lid);
  face.castShadow = false;
  face.position.set(KX + KW / 2, KY - KH / 2, 3.926);
  const leds = {};
  for (const [name, u] of GW_LEDS) {
    const m = new THREE.Mesh(new THREE.CircleGeometry(0.2, 24), new THREE.MeshBasicMaterial({ color: 0x62f595, toneMapped: false, transparent: true, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -8 }));
    m.renderOrder = 2;
    m.position.set(KX + u * KW, KY - 0.06 * KH, 4.02);
    lid.add(m);
    leds[name.toLowerCase()] = m.material;
  }
  return { root, housing, gland: unit.children[2], rods, leds };
}
