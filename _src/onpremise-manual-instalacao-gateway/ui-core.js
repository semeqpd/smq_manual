// Drawing helpers shared by every screen of the notebook: the element registry
// (pointer targets), text and boxes, the desktop (Windows 11 or Ubuntu), window
// frames, the file dialog and the mouse pointer. Pages are plain state in
// term.page; every clickable element registers its rectangle while drawn.
// Coordinates are CSS px of the page, zoomed by ZOOM.

const UI = {
  text: '#e4e8f4', muted: '#97a0bf',
  font: 'system-ui, -apple-system, "Segoe UI", Roboto, Ubuntu, sans-serif',
  mono: 'ui-monospace, "JBM", Menlo, monospace',
};
let ZOOM = 1;               // page zoom; below 1 for the portal, whose header needs PORTAL_W (screens.js)

const PG = { rects: {}, next: {}, fixed: false, sig: '', contentH: 0, vw: 1536, vh: 792, scroll: 0, stale: false, last: {} };

function reg(id, x, y, w, h) { if (id) PG.next[id] = { x, y, w, h, fixed: PG.fixed }; }

// the field framed in amber and the text typed in it (masked fields hold a
// number): main.js copies it on a click
function regTyped(hl, value, x, y, w, h) { if (hl && typeof value === 'string' && value) PG.next['@typed'] = { x, y, w, h, fixed: PG.fixed, value }; }

// scroll: a number, or {a, b, k} between two
const scrollOf = s => (s == null ? 0 : typeof s === 'number' ? s : s.a + (s.b - s.a) * s.k);
const clampScroll = v => Math.max(0, Math.min(v, Math.max(0, PG.contentH - PG.vh)));

// a pointer target: an element id (moves with the page), [x, y] on screen,
// { id, sc } an element where it was with the page scrolled to sc (the
// pointer stays put while the page scrolls under it), or { top: target }
// the top edge of the screen straight above target (out of the way)
function ptOf(t) {
  if (Array.isArray(t)) return t;
  if (t && typeof t === 'object' && 'top' in t) return [ptOf(t.top)[0], 3];
  const pin = t && typeof t === 'object';
  const id = pin ? t.id : t;
  const key = pin ? `${t.id}@${JSON.stringify(t.sc)}` : t;
  const r = id && PG.rects[id];
  if (!r) return PG.last[key] || PG.last[id] || [PG.vw * 0.62, PG.vh * 0.74];
  const sc = r.fixed ? 0 : pin ? clampScroll(scrollOf(t.sc)) : PG.scroll;
  return (PG.last[key] = [r.x + r.w / 2, r.y + r.h / 2 - sc]);
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function txt(ctx, s, x, y, { size = 14, color = UI.text, weight = 400, align = 'left', font = UI.font, spacing = 0 } = {}) {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.letterSpacing = `${spacing}px`;
  ctx.fillText(s, x, y);
  const w = ctx.measureText(s).width;
  ctx.letterSpacing = '0px';
  return w;
}

function wrapLines(ctx, s, w, size, weight = 400) {
  ctx.font = `${weight} ${size}px ${UI.font}`;
  const out = [];
  let cur = '';
  for (const word of s.split(' ')) {
    const t = cur ? `${cur} ${word}` : word;
    if (ctx.measureText(t).width > w && cur) { out.push(cur); cur = word; } else cur = t;
  }
  out.push(cur);
  return out;
}

// amber frame around what the operator types (same convention as the
// terminals of the presentation)
function hlFrame(ctx, x, y, w, h) {
  ctx.save();
  ctx.strokeStyle = PAL.amber; ctx.lineWidth = 2.2; ctx.shadowColor = 'rgba(242,185,68,.85)'; ctx.shadowBlur = 7;
  rr(ctx, x, y, w, h, 4); ctx.stroke();
  ctx.restore();
}

const DSK = {
  win: { font: '"Segoe UI", system-ui, sans-serif', text: '#1b1b1b', muted: '#5f5f5f', face: '#f3f3f3', line: '#d4d4d4', accent: '#005fb8' },
  linux: { font: 'Ubuntu, Cantarell, system-ui, sans-serif', text: '#f2f2f2', muted: '#b8b8b8', face: '#2d2d2d', line: '#444', accent: '#e95420' },
};

const isDown = (p, id) => p.click === id;

function dShadow(ctx, x, y, w, h, r, fill, { blur = 30, oy = 10, a = 0.45 } = {}) {
  ctx.save();
  ctx.shadowColor = `rgba(0,0,0,${a})`; ctx.shadowBlur = blur; ctx.shadowOffsetY = oy;
  rr(ctx, x, y, w, h, r); ctx.fillStyle = fill; ctx.fill();
  ctx.restore();
}

function appIcon(ctx, id, x, y, s) {
  ctx.save();
  const sq = (bg, r = s * 0.22) => { rr(ctx, x, y, s, s, r); ctx.fillStyle = bg; ctx.fill(); };
  const mono = (t, c, k = 0.42) => txt(ctx, t, x + s / 2, y + s / 2 + 1, { size: s * k, color: c, weight: 700, align: 'center', font: UI.mono });
  if (id === 'firefox') {
    ctx.beginPath(); ctx.arc(x + s / 2, y + s / 2, s * 0.46, 0, Math.PI * 2);
    const g = ctx.createLinearGradient(x, y, x + s, y + s); g.addColorStop(0, '#ffbd4f'); g.addColorStop(0.5, '#ff7139'); g.addColorStop(1, '#a245ff');
    ctx.fillStyle = g; ctx.fill();
    ctx.beginPath(); ctx.arc(x + s / 2, y + s / 2, s * 0.24, 0, Math.PI * 2); ctx.fillStyle = '#5b2ca8'; ctx.fill();
  } else if (id === 'files') {
    ctx.fillStyle = '#e8b04a'; rr(ctx, x + s * 0.08, y + s * 0.2, s * 0.4, s * 0.2, 3); ctx.fill();
    rr(ctx, x + s * 0.08, y + s * 0.3, s * 0.84, s * 0.56, 4); ctx.fillStyle = '#f5c35a'; ctx.fill();
  } else if (id === 'terminal') {
    sq('#2c001e');
    mono('>_', '#f2f2f2');
  } else if (id === 'bin') {
    ctx.fillStyle = '#cfd8e6'; rr(ctx, x + s * 0.24, y + s * 0.28, s * 0.52, s * 0.62, 4); ctx.fill();
    ctx.fillRect(x + s * 0.18, y + s * 0.18, s * 0.64, s * 0.07);
  } else if (id === 'start') {
    ctx.fillStyle = '#4cc2ff';
    const k = s * 0.21;
    for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) ctx.fillRect(x + s * 0.27 + i * (k + 2), y + s * 0.27 + j * (k + 2), k, k);
  } else if (id === 'search') {
    ctx.strokeStyle = '#e6e6e6'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x + s * 0.45, y + s * 0.45, s * 0.18, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + s * 0.58, y + s * 0.58); ctx.lineTo(x + s * 0.74, y + s * 0.74); ctx.stroke();
  } else if (id === 'disk') {
    sq('#5b6270', 6);
    ctx.fillStyle = '#c9ced8'; ctx.fillRect(x + s * 0.2, y + s * 0.62, s * 0.6, s * 0.08);
  }
  ctx.restore();
}

const WIN_ICONS = { bin: 'Lixeira', firefox: 'Firefox', terminal: 'PowerShell' };

function deskWin(ctx, vw, vh, p) {
  const g = ctx.createRadialGradient(vw * 0.62, vh * 0.55, 40, vw * 0.55, vh * 0.5, vw * 0.75);
  g.addColorStop(0, '#4a8dff'); g.addColorStop(0.35, '#1d4fbf'); g.addColorStop(1, '#081a4a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, vw, vh);
  // desktop icons, top left
  (p.icons || []).forEach((id, i) => {
    const x = 18, y = 14 + i * 86;
    if (p.iconSel === id) { rr(ctx, x - 6, y - 4, 76, 80, 4); ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fill(); }
    appIcon(ctx, id, x + 14, y, 36);
    txt(ctx, WIN_ICONS[id], x + 32, y + 56, { size: 12, color: '#fff', align: 'center', font: DSK.win.font });
    reg(`ico-${id}`, x - 6, y - 4, 76, 80);
  });
  // taskbar
  const ty = vh - 44;
  ctx.fillStyle = 'rgba(28,30,38,.94)'; ctx.fillRect(0, ty, vw, 44);
  ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(0, ty, vw, 1);
  const bar = ['start', 'search', 'files', 'firefox', ...(p.running || [])];
  const x0 = vw / 2 - bar.length * 22;
  bar.forEach((id, i) => {
    const x = x0 + i * 44;
    if ((p.running || []).includes(id)) { rr(ctx, x + 4, ty + 4, 36, 36, 5); ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.fill(); ctx.fillStyle = '#4cc2ff'; ctx.fillRect(x + 16, ty + 39, 12, 3); }
    appIcon(ctx, id, x + 9, ty + 9, 26);
  });
  txt(ctx, p.clock || '14:05', vw - 52, ty + 14, { size: 12, color: '#fff', align: 'center', font: DSK.win.font });
  txt(ctx, p.date || '09/12/2026', vw - 52, ty + 30, { size: 12, color: '#fff', align: 'center', font: DSK.win.font });
  return ty;
}

function deskLinux(ctx, vw, vh, p) {
  const g = ctx.createLinearGradient(0, 0, vw, vh);
  g.addColorStop(0, '#2c001e'); g.addColorStop(0.55, '#77216f'); g.addColorStop(1, '#e95420');
  ctx.fillStyle = g; ctx.fillRect(0, 0, vw, vh);
  // top bar
  ctx.fillStyle = '#111'; ctx.fillRect(0, 0, vw, 28);
  rr(ctx, 10, 7, 34, 14, 7); ctx.fillStyle = p.search != null ? '#fff' : '#9a9a9a'; ctx.fill();
  txt(ctx, p.date ? `${p.date}  ${p.clock}` : '9 dez  14:05', vw / 2, 15, { size: 13, color: '#fff', weight: 600, align: 'center', font: DSK.linux.font });
  txt(ctx, '⏻', vw - 18, 15, { size: 13, color: '#ddd', align: 'center' });
  // dock
  const items = ['firefox', 'files', 'terminal'];
  ctx.fillStyle = 'rgba(20,20,20,.82)'; ctx.fillRect(0, 28, 62, vh - 28);
  items.forEach((id, i) => {
    const y = 40 + i * 58;
    if ((p.running || []).includes(id)) { ctx.fillStyle = '#e95420'; ctx.beginPath(); ctx.arc(5, y + 21, 3, 0, Math.PI * 2); ctx.fill(); }
    appIcon(ctx, id, 10, y, 42);
    reg(`dock-${id}`, 6, y - 4, 50, 50);
  });
  return vh;
}

// a window; returns the content origin. Windows 11 light frame or a GNOME
// (dark) header bar; `dark` gives a dark Windows title bar 
function winFrame(ctx, os, x, y, w, h, title, { icon = null, dark = false, close = null } = {}) {
  const th = os === 'linux' ? 38 : 32;
  const bg = os === 'linux' ? '#353535' : dark ? '#202227' : '#ffffff';
  dShadow(ctx, x, y, w, h, os === 'linux' ? 12 : 8, bg);
  ctx.save(); rr(ctx, x, y, w, h, os === 'linux' ? 12 : 8); ctx.clip();
  ctx.fillStyle = os === 'linux' ? '#2a2a2a' : dark ? '#202227' : '#ffffff'; ctx.fillRect(x, y, w, th);
  const fg = os === 'linux' || dark ? '#f0f0f0' : '#1b1b1b';
  if (os === 'linux') {
    txt(ctx, title, x + w / 2, y + th / 2, { size: 13, weight: 700, color: fg, align: 'center', font: DSK.linux.font });
    ctx.beginPath(); ctx.arc(x + w - 20, y + th / 2, 10, 0, Math.PI * 2); ctx.fillStyle = '#444'; ctx.fill();
    txt(ctx, '✕', x + w - 20, y + th / 2 + 1, { size: 10, color: '#eee', align: 'center' });
    if (close) reg(close, x + w - 32, y + 6, 26, 26);
  } else {
    let tx = x + 12;
    if (icon) { appIcon(ctx, icon, x + 10, y + 8, 16); tx = x + 34; }
    txt(ctx, title, tx, y + th / 2, { size: 12, color: fg, font: DSK.win.font });
    txt(ctx, '—', x + w - 112, y + th / 2, { size: 11, color: fg, align: 'center' });
    ctx.strokeStyle = fg; ctx.lineWidth = 1; ctx.strokeRect(x + w - 72, y + th / 2 - 5, 10, 10);
    txt(ctx, '✕', x + w - 23, y + th / 2 + 1, { size: 12, color: fg, align: 'center' });
    if (close) reg(close, x + w - 46, y, 46, th);
  }
  ctx.restore();
  rr(ctx, x, y, w, h, os === 'linux' ? 12 : 8); ctx.strokeStyle = os === 'linux' ? '#1a1a1a' : dark ? '#3a3c44' : '#bdbdbd'; ctx.lineWidth = 1; ctx.stroke();
  return { cx: x, cy: y + th, cw: w, ch: h - th };
}

function wBtn(ctx, label, x, y, p, { w = 84, h = 26, primary = false, id = null, disabled = false, align = 'left', os = 'win' } = {}) {
  if (align === 'right') x -= w;
  reg(id, x, y, w, h);
  const down = id && isDown(p, id);
  ctx.save();
  if (disabled) ctx.globalAlpha = 0.5;
  rr(ctx, x, y + (down ? 1 : 0), w, h, os === 'linux' ? 6 : 4);
  if (os === 'linux') ctx.fillStyle = primary ? '#e95420' : '#4a4a4a';
  else ctx.fillStyle = primary ? (down ? '#004c93' : DSK.win.accent) : down ? '#e5e5e5' : '#fdfdfd';
  ctx.fill();
  if (os !== 'linux') { ctx.strokeStyle = primary ? DSK.win.accent : '#c9c9c9'; ctx.lineWidth = 1; ctx.stroke(); }
  txt(ctx, label, x + w / 2, y + h / 2 + (down ? 1 : 0), { size: 12, color: os === 'linux' || primary ? '#fff' : '#1b1b1b', align: 'center', font: DSK[os].font, weight: os === 'linux' ? 600 : 400 });
  ctx.restore();
  if (id && p.hl === id) hlFrame(ctx, x - 3, y - 3, w + 6, h + 6);
  return w;
}

function wField(ctx, x, y, w, value, p, { id = null, focused = false, mono = false, h = 24, os = 'win', ph = '', secret = false } = {}) {
  reg(id, x, y, w, h);
  if (!secret) regTyped(id && p.hl === id, value, x, y, w, h);
  rr(ctx, x, y, w, h, 4);
  ctx.fillStyle = os === 'linux' ? '#1f1f1f' : '#fff'; ctx.fill();
  ctx.strokeStyle = focused ? (os === 'linux' ? '#e95420' : DSK.win.accent) : os === 'linux' ? '#555' : '#bcbcbc'; ctx.lineWidth = focused ? 1.6 : 1; ctx.stroke();
  const tw = value ? txt(ctx, value, x + 7, y + h / 2, { size: 12, color: os === 'linux' ? '#f2f2f2' : '#1b1b1b', font: mono ? UI.mono : DSK[os].font }) : 0;
  if (!value && ph) txt(ctx, ph, x + 7, y + h / 2, { size: 12, color: '#8a8a8a', font: DSK[os].font });
  if (focused && p.blink) { ctx.fillStyle = os === 'linux' ? '#fff' : '#000'; ctx.fillRect(x + 8 + tw, y + 5, 1, h - 10); }
  if (id && p.hl === id) hlFrame(ctx, x - 3, y - 3, w + 6, h + 6);
}

function fileDialog(ctx, vw, vh, p, os) {
  const d = p.fdlg;
  const w = 640, h = 400, x = Math.round((vw - w) / 2) + 20, y = Math.round((vh - 44 - h) / 2) + 14;
  const f = winFrame(ctx, os, x, y, w, h, d.title, { icon: d.icon });
  const dark = os === 'linux';
  ctx.fillStyle = dark ? '#2d2d2d' : '#fff'; ctx.fillRect(f.cx + 1, f.cy, f.cw - 2, f.ch - 1);
  const fg = dark ? '#f2f2f2' : '#1b1b1b', mut = dark ? '#a8a8a8' : '#666';
  // address and places
  rr(ctx, f.cx + 160, f.cy + 10, f.cw - 176, 26, 4); ctx.fillStyle = dark ? '#1f1f1f' : '#f5f5f5'; ctx.fill();
  txt(ctx, d.path, f.cx + 170, f.cy + 23, { size: 12, color: fg, font: DSK[os].font });
  (dark ? ['Recentes', 'Pasta pessoal', 'Documentos', 'Imagens', 'Downloads'] : ['Início', 'Área de Trabalho', 'Documentos', 'Downloads', 'Este Computador']).forEach((n, i) => {
    const yy = f.cy + 22 + i * 28;
    if (n === 'Downloads') { rr(ctx, f.cx + 8, yy - 12, 140, 24, 4); ctx.fillStyle = dark ? '#444' : '#e5f1fb'; ctx.fill(); }
    txt(ctx, n, f.cx + 20, yy, { size: 12.5, color: fg, font: DSK[os].font });
  });
  ctx.fillStyle = dark ? '#444' : '#e3e3e3'; ctx.fillRect(f.cx + 154, f.cy, 1, f.ch - 58);
  // files
  const lx = f.cx + 162, lw = f.cw - 176;
  txt(ctx, 'Nome', lx + 34, f.cy + 54, { size: 12, color: mut, font: DSK[os].font });
  txt(ctx, 'Tamanho', lx + lw - 10, f.cy + 54, { size: 12, color: mut, font: DSK[os].font, align: 'right' });
  d.items.forEach(([name, size], i) => {
    const ry = f.cy + 66 + i * 26;
    if (d.sel === i) { rr(ctx, lx, ry, lw, 24, 3); ctx.fillStyle = dark ? '#e95420' : '#cce8ff'; ctx.fill(); }
    ctx.fillStyle = dark ? '#ddd' : '#8a8a8a'; ctx.fillRect(lx + 12, ry + 5, 11, 14);
    txt(ctx, name, lx + 34, ry + 12, { size: 12.5, color: dark && d.sel === i ? '#fff' : fg, font: DSK[os].font });
    txt(ctx, size, lx + lw - 10, ry + 12, { size: 12, color: dark && d.sel === i ? '#fff' : mut, font: DSK[os].font, align: 'right' });
    reg(`fd-${i}`, lx, ry, lw, 24);
  });
  // name + buttons
  const by = y + h - 44;
  ctx.fillStyle = dark ? '#444' : '#e3e3e3'; ctx.fillRect(f.cx + 1, by - 14, f.cw - 2, 1);
  txt(ctx, 'Nome:', f.cx + 18, by + 12, { size: 12.5, color: fg, font: DSK[os].font });
  wField(ctx, f.cx + 92, by, f.cw - 300, d.name || '', p, { os });
  if (d.filter) txt(ctx, d.filter, f.cx + f.cw - 200, by + 12, { size: 11.5, color: mut, font: DSK[os].font });
  wBtn(ctx, d.ok || 'Abrir', x + w - 14, by, p, { align: 'right', id: 'fd-ok', primary: true, os, w: 76 });
}

// the browser's download panel (under the download arrow of the toolbar)
function drawDownloads(ctx, vw, d) {
  const w = 430, x = vw - w - 70, y = 8, h = 74;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 4;
  rr(ctx, x, y, w, h, 8); ctx.fillStyle = '#2b2a33'; ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#dadae4'; ctx.fillRect(x + 16, y + 20, 22, 28);
  ctx.fillStyle = '#8f8fa3'; ctx.fillRect(x + 20, y + 28, 14, 2); ctx.fillRect(x + 20, y + 34, 14, 2); ctx.fillRect(x + 20, y + 40, 9, 2);
  txt(ctx, d.name, x + 52, y + 26, { size: 13, color: '#fbfbfe', weight: 600 });
  if (d.pct != null && d.pct < 100) {
    rr(ctx, x + 52, y + 44, w - 72, 4, 2); ctx.fillStyle = '#1c1b22'; ctx.fill();
    ctx.fillStyle = '#00ddff'; ctx.fillRect(x + 52, y + 44, (w - 72) * d.pct / 100, 4);
    txt(ctx, d.sub, x + 52, y + 60, { size: 12, color: '#b9b9c6' });
  } else txt(ctx, d.sub, x + 52, y + 50, { size: 12, color: '#b9b9c6' });
}

// mouse pointer, with a file chip while dragging and a ring on a click
function drawPointer(ctx, p) {
  if (!p.ptr) return;
  const A = ptOf(p.ptr.a), B = ptOf(p.ptr.b), k = p.ptr.k;
  const lift = Math.min(40, Math.hypot(B[0] - A[0], B[1] - A[1]) * 0.08);
  const x = A[0] + (B[0] - A[0]) * k, y = A[1] + (B[1] - A[1]) * k - Math.sin(Math.PI * k) * lift;
  if (p.drag) {
    ctx.font = `600 13px ${UI.font}`;
    const w = ctx.measureText(p.drag).width + 46;
    ctx.save(); ctx.globalAlpha = 0.92;
    rr(ctx, x + 14, y + 16, w, 32, 7); ctx.fillStyle = '#35507f'; ctx.fill(); ctx.strokeStyle = '#6d8ed1'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = '#dadae4'; ctx.fillRect(x + 24, y + 23, 13, 18);
    txt(ctx, p.drag, x + 44, y + 32, { size: 13, weight: 600, color: '#fff' });
    ctx.restore();
  }
  if (p.click) {
    ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(242,185,68,.28)'; ctx.fill(); ctx.strokeStyle = PAL.amber; ctx.lineWidth = 2; ctx.stroke();
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(0, 19); ctx.lineTo(4.6, 14.6); ctx.lineTo(7.6, 21.4); ctx.lineTo(10.6, 20.1); ctx.lineTo(7.7, 13.5); ctx.lineTo(13.8, 13.5); ctx.closePath();
  ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = '#000'; ctx.lineWidth = 1.2; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.restore();
}

// --- timeline helpers (generators) ------------------------------------------------------

function setPage(D, patch, mark = false) {
  D.ssh.page = { ...D.ssh.page, ...patch };
  D.ssh.dirty = true;
  if (mark) D.mark('screen');
}

// types into a page field: text fields show the characters, password fields
// (mask) only count them
function* typeField(D, name, text, { cps = 12, mask = false } = {}) {
  setPage(D, { focus: name, hl: name });
  for (let i = 0; i < text.length; i++) {
    D.pressKeys('nb', keyIdsFor(text[i]));
    setPage(D, { [name]: mask ? i + 1 : text.slice(0, i + 1) });
    const base = 1000 / cps;
    yield* D.wait(base * (0.78 + D.rand() * 0.45));
  }
  D.mark('input');
}

function* pageKey(D, id, after = 250) {
  D.pressKeys('nb', [id]);
  yield* D.wait(after);
}

const lin = t => t;

// the mouse pointer glides from where it is to an element (or a point)
function* move(D, target, ms = 750) {
  const ptr = D.ssh.page.ptr;
  const a = ptr ? ptr.b : [930, 600];
  yield* D.tween(ms, k => setPage(D, { ptr: { a, b: target, k } }));
}

function* click(D, target, { ms = 750, hold = 200 } = {}) {
  yield* move(D, target, ms);
  yield* D.wait(140);
  setPage(D, { click: target });
  yield* D.wait(hold);
  setPage(D, { click: null });
  D.mark('screen');
}

// the page scrolls to a position (px); the pointer stays where it is on the
// screen while the page moves under it
function* scrollTo(D, target, ms = 1300) {
  const s = D.ssh.page.scroll;
  const ptr = D.ssh.page.ptr;
  if (ptr && typeof ptr.b === 'string') {
    const pinned = { id: ptr.b, sc: s ?? 0 };
    setPage(D, { ptr: { a: pinned, b: pinned, k: 1 } });
  }
  const a = s && typeof s === 'object' ? s.b : (s ?? 0);
  yield* D.tween(ms, k => setPage(D, { scroll: { a, b: target, k } }));
  setPage(D, { scroll: target });
  D.mark('screen');
}
