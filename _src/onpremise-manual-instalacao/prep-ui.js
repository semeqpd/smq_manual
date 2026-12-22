// The notebook desktop (Windows 11 or Ubuntu, after the choice made in
// os.js) and the programs the preparation part installs and uses: the
// download pages, the installers, balenaEtcher and the system
// prompts (UAC, polkit, "format the disk"). Drawn like the pages of
// webconsole.js: plain state in term.page, here with `desk` set; every
// clickable element registers its rectangle for the mouse pointer.
//
// The download pages are simplified sketches (layout, labels and file names
// of the real ones, without their artwork); versions and file names were
// read from the official pages and release lists.

// the version etcher.io's download buttons point to
const ETCHER_VER = '2.1.9';
const ETCHER_WIN = `balenaEtcher-${ETCHER_VER}.Setup.exe`;
const ETCHER_DEB = `balena-etcher_${ETCHER_VER}_amd64.deb`;
const WIN_DL = 'C:\\Users\\operator\\Downloads';
const DSK = {
  win: { font: '"Segoe UI", system-ui, sans-serif', text: '#1b1b1b', muted: '#5f5f5f', face: '#f3f3f3', line: '#d4d4d4', accent: '#005fb8' },
  linux: { font: 'Ubuntu, Cantarell, system-ui, sans-serif', text: '#f2f2f2', muted: '#b8b8b8', face: '#2d2d2d', line: '#444', accent: '#e95420' },
};
const ET = { bg: '#2b2d33', panel: '#363940', text: '#ffffff', muted: '#9aa1ad', blue: '#1aa3e8', blueDim: '#3c5d73', green: '#2fc98a' };

// "onprem…-host-installer.img": long names lose their middle and keep their
// end (up to 19 characters), where host-installer / deploy-stick tell them apart
const midCut = (s, n) => {
  if (s.length <= n) return s;
  const tail = Math.min(19, n - 5);
  return `${s.slice(0, n - 1 - tail)}…${s.slice(-tail)}`;
};
const dTxt = (ctx, s, x, y, o = {}) => txt(ctx, s, x, y, { font: DSK[o.os || 'win'].font, color: DSK[o.os || 'win'].text, size: 12.5, ...o });
const isDown = (p, id) => p.click === id;

function dShadow(ctx, x, y, w, h, r, fill, { blur = 30, oy = 10, a = 0.45 } = {}) {
  ctx.save();
  ctx.shadowColor = `rgba(0,0,0,${a})`; ctx.shadowBlur = blur; ctx.shadowOffsetY = oy;
  rr(ctx, x, y, w, h, r); ctx.fillStyle = fill; ctx.fill();
  ctx.restore();
}

// --- small app icons (generic shapes, not the vendors' artwork) -------------------

function appIcon(ctx, id, x, y, s) {
  ctx.save();
  const sq = (bg, r = s * 0.22) => { rr(ctx, x, y, s, s, r); ctx.fillStyle = bg; ctx.fill(); };
  const mono = (t, c, k = 0.42) => txt(ctx, t, x + s / 2, y + s / 2 + 1, { size: s * k, color: c, weight: 700, align: 'center', font: UI.mono });
  if (id === 'etcher') {
    sq('#2b2d33');
    ctx.strokeStyle = '#5fd0ff'; ctx.lineWidth = Math.max(1.5, s * 0.07); ctx.lineJoin = 'round';
    const c = [x + s / 2, y + s / 2], r = s * 0.3;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; ctx.lineTo(c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)); }
    ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(c[0], c[1] + r); ctx.moveTo(c[0], c[1]); ctx.lineTo(c[0] - r * 0.87, c[1] - r / 2); ctx.moveTo(c[0], c[1]); ctx.lineTo(c[0] + r * 0.87, c[1] - r / 2); ctx.stroke();
  } else if (id === 'putty') {
    // two terminals joined by a bolt (the shape of PuTTY's icon)
    const mon = (mx, my, k) => {
      ctx.fillStyle = '#d9d9d9'; ctx.fillRect(mx, my, s * 0.42 * k, s * 0.32 * k);
      ctx.fillStyle = '#1b1b1b'; ctx.fillRect(mx + s * 0.04 * k, my + s * 0.04 * k, s * 0.34 * k, s * 0.22 * k);
      ctx.fillStyle = '#9fe870'; ctx.fillRect(mx + s * 0.07 * k, my + s * 0.08 * k, s * 0.12 * k, s * 0.03 * k);
      ctx.fillStyle = '#9a9a9a'; ctx.fillRect(mx + s * 0.06 * k, my + s * 0.32 * k, s * 0.3 * k, s * 0.06 * k);
    };
    mon(x + s * 0.02, y + s * 0.5, 1); mon(x + s * 0.5, y + s * 0.06, 1);
    ctx.fillStyle = '#ffd400'; ctx.beginPath();
    ctx.moveTo(x + s * 0.62, y + s * 0.42); ctx.lineTo(x + s * 0.44, y + s * 0.6); ctx.lineTo(x + s * 0.53, y + s * 0.6);
    ctx.lineTo(x + s * 0.38, y + s * 0.82); ctx.lineTo(x + s * 0.62, y + s * 0.56); ctx.lineTo(x + s * 0.52, y + s * 0.56); ctx.closePath(); ctx.fill();
  } else if (id === 'puttygen') {
    appIcon(ctx, 'putty', x, y, s * 0.9);
    ctx.fillStyle = '#d4a017'; ctx.beginPath(); ctx.arc(x + s * 0.74, y + s * 0.74, s * 0.13, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(x + s * 0.5, y + s * 0.71, s * 0.2, s * 0.06);
  } else if (id === 'store') {
    // a shopping bag with the four squares
    rr(ctx, x + s * 0.1, y + s * 0.26, s * 0.8, s * 0.66, s * 0.08); ctx.fillStyle = '#e8e8e8'; ctx.fill();
    ctx.strokeStyle = '#e8e8e8'; ctx.lineWidth = Math.max(1.2, s * 0.06);
    ctx.beginPath(); ctx.arc(x + s * 0.5, y + s * 0.26, s * 0.16, Math.PI, 0); ctx.stroke();
    const k = s * 0.15, cx = x + s * 0.5, cy = y + s * 0.6;
    ctx.fillStyle = '#f25022'; ctx.fillRect(cx - k - 1, cy - k - 1, k, k); ctx.fillStyle = '#7fba00'; ctx.fillRect(cx + 1, cy - k - 1, k, k);
    ctx.fillStyle = '#00a4ef'; ctx.fillRect(cx - k - 1, cy + 1, k, k); ctx.fillStyle = '#ffb900'; ctx.fillRect(cx + 1, cy + 1, k, k);
  } else if (id === 'firefox') {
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

// --- desktop ---------------------------------------------------------------------------

const WIN_ICONS = { bin: 'Lixeira', firefox: 'Firefox', etcher: 'balenaEtcher' };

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
  return winTaskbar(ctx, vw, vh, p);
}

function deskLinux(ctx, vw, vh, p) {
  const g = ctx.createLinearGradient(0, 0, vw, vh);
  g.addColorStop(0, '#2c001e'); g.addColorStop(0.55, '#77216f'); g.addColorStop(1, '#e95420');
  ctx.fillStyle = g; ctx.fillRect(0, 0, vw, vh);
  // top bar
  ctx.fillStyle = '#111'; ctx.fillRect(0, 0, vw, 28);
  rr(ctx, 10, 7, 34, 14, 7); ctx.fillStyle = p.search != null ? '#fff' : '#9a9a9a'; ctx.fill();
  txt(ctx, p.date ? `${p.date}  ${p.clock}` : 'Nov 30  09:40', vw / 2, 15, { size: 13, color: '#fff', weight: 600, align: 'center', font: DSK.linux.font });
  txt(ctx, '⏻', vw - 18, 15, { size: 13, color: '#ddd', align: 'center' });
  // dock
  const items = ['firefox', 'files', 'terminal', ...(p.icons || []).filter(i => i === 'etcher')];
  ctx.fillStyle = 'rgba(20,20,20,.82)'; ctx.fillRect(0, 28, 62, vh - 28);
  items.forEach((id, i) => {
    const y = 40 + i * 58;
    if ((p.running || []).includes(id)) { ctx.fillStyle = '#e95420'; ctx.beginPath(); ctx.arc(5, y + 21, 3, 0, Math.PI * 2); ctx.fill(); }
    appIcon(ctx, id, 10, y, 42);
    reg(`dock-${id}`, 6, y - 4, 50, 50);
  });
  return vh;
}

// --- window frames and controls ------------------------------------------------------------

// a window; returns the content origin. Windows 11 light frame or a GNOME
// (dark) header bar; `dark` gives a dark Windows title bar (balenaEtcher)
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

function wField(ctx, x, y, w, value, p, { id = null, focused = false, mono = false, h = 24, os = 'win', ph = '' } = {}) {
  reg(id, x, y, w, h);
  regTyped(id && p.hl === id, value, x, y, w, h);
  rr(ctx, x, y, w, h, 4);
  ctx.fillStyle = os === 'linux' ? '#1f1f1f' : '#fff'; ctx.fill();
  ctx.strokeStyle = focused ? (os === 'linux' ? '#e95420' : DSK.win.accent) : os === 'linux' ? '#555' : '#bcbcbc'; ctx.lineWidth = focused ? 1.6 : 1; ctx.stroke();
  const tw = value ? txt(ctx, value, x + 7, y + h / 2, { size: 12, color: os === 'linux' ? '#f2f2f2' : '#1b1b1b', font: mono ? UI.mono : DSK[os].font }) : 0;
  if (!value && ph) txt(ctx, ph, x + 7, y + h / 2, { size: 12, color: '#8a8a8a', font: DSK[os].font });
  if (focused && p.blink) { ctx.fillStyle = os === 'linux' ? '#fff' : '#000'; ctx.fillRect(x + 8 + tw, y + 5, 1, h - 10); }
  if (id && p.hl === id) hlFrame(ctx, x - 3, y - 3, w + 6, h + 6);
}

function wRadio(ctx, x, y, on, label, p, { id = null, os = 'win' } = {}) {
  ctx.beginPath(); ctx.arc(x + 7, y, 7, 0, Math.PI * 2);
  ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = on ? DSK.win.accent : '#777'; ctx.lineWidth = 1.2; ctx.stroke();
  if (on) { ctx.beginPath(); ctx.arc(x + 7, y, 3.5, 0, Math.PI * 2); ctx.fillStyle = DSK.win.accent; ctx.fill(); }
  const w = txt(ctx, label, x + 22, y, { size: 12.5, color: DSK[os].text, font: DSK[os].font });
  reg(id, x - 2, y - 10, w + 28, 20);
  if (id && p.hl === id) hlFrame(ctx, x - 5, y - 12, w + 34, 24);
}

function wCheck(ctx, x, y, on, label, { os = 'win', color = null } = {}) {
  rr(ctx, x, y - 7, 14, 14, 3);
  ctx.fillStyle = on ? DSK.win.accent : '#fff'; ctx.fill(); ctx.strokeStyle = on ? DSK.win.accent : '#777'; ctx.lineWidth = 1; ctx.stroke();
  if (on) txt(ctx, '✓', x + 7, y + 1, { size: 11, color: '#fff', align: 'center', weight: 700 });
  txt(ctx, label, x + 22, y, { size: 12.5, color: color || DSK[os].text, font: DSK[os].font });
}

function wBar(ctx, x, y, w, pct) {
  rr(ctx, x, y, w, 6, 3); ctx.fillStyle = '#dcdcdc'; ctx.fill();
  rr(ctx, x, y, Math.max(6, w * pct / 100), 6, 3); ctx.fillStyle = '#06b025'; ctx.fill();
}

// lines of text in a dialog body; returns the y after the last one
function dLines(ctx, lines, x, y, w, { size = 12.5, lh = 18, color = DSK.win.text, os = 'win', weight = 400 } = {}) {
  for (const l of lines) {
    if (!l) { y += lh * 0.6; continue; }
    for (const s of wrapLines(ctx, l, w, size, weight)) { txt(ctx, s, x, y, { size, color, font: DSK[os].font, weight }); y += lh; }
  }
  return y;
}

// --- installers (Windows) ------------------------------------------------------------------

// Inno Setup / Windows Installer wizard: white header (title, subtitle), grey
// body, Back / Next / Cancel at the bottom
function wizard(ctx, vw, vh, p, title, icon, head, sub, body, buttons) {
  const w = 560, h = 420, x = Math.round((vw - w) / 2), y = Math.round((vh - 44 - h) / 2);
  const f = winFrame(ctx, 'win', x, y, w, h, title, { icon });
  ctx.fillStyle = '#f0f0f0'; ctx.fillRect(f.cx + 1, f.cy, f.cw - 2, f.ch - 1);
  if (head) {
    ctx.fillStyle = '#fff'; ctx.fillRect(f.cx + 1, f.cy, f.cw - 2, 62);
    ctx.fillStyle = '#d6d6d6'; ctx.fillRect(f.cx + 1, f.cy + 62, f.cw - 2, 1);
    txt(ctx, head, f.cx + 22, f.cy + 22, { size: 13, weight: 700, color: '#1b1b1b', font: DSK.win.font });
    txt(ctx, sub, f.cx + 36, f.cy + 43, { size: 12, color: '#1b1b1b', font: DSK.win.font });
    appIcon(ctx, icon, f.cx + f.cw - 58, f.cy + 13, 36);
  }
  body(f.cx + 24, f.cy + (head ? 84 : 20), f.cw - 48);
  ctx.fillStyle = '#d6d6d6'; ctx.fillRect(f.cx + 1, y + h - 50, f.cw - 2, 1);
  let bx = x + w - 14;
  for (const b of buttons.slice().reverse()) {
    wBtn(ctx, b.label, bx, y + h - 38, p, { align: 'right', id: b.id, primary: b.primary, disabled: b.disabled });
    bx -= 92;
  }
}

function etcherSetup(ctx, vw, vh, p) {
  const w = 420, h = 210, x = Math.round((vw - w) / 2), y = Math.round((vh - 44 - h) / 2);
  dShadow(ctx, x, y, w, h, 8, ET.bg);
  appIcon(ctx, 'etcher', x + w / 2 - 30, y + 34, 60);
  txt(ctx, 'Installing Etcher...', x + w / 2, y + 128, { size: 14, color: '#fff', align: 'center', font: DSK.win.font });
  rr(ctx, x + 60, y + 156, w - 120, 6, 3); ctx.fillStyle = '#44474f'; ctx.fill();
  rr(ctx, x + 60, y + 156, Math.max(6, (w - 120) * (p.setup.pct || 0) / 100), 6, 3); ctx.fillStyle = ET.blue; ctx.fill();
}

// --- balenaEtcher --------------------------------------------------------------------------

function etcher(ctx, vw, vh, p, os) {
  const e = p.etcher;
  const w = 780, h = 440, x = Math.round((vw - w) / 2) + (os === 'linux' ? 30 : 0), y = Math.round((vh - (os === 'linux' ? 0 : 44) - h) / 2) + (os === 'linux' ? 12 : 0);
  const f = winFrame(ctx, os, x, y, w, h, 'Etcher', { icon: 'etcher', dark: true, close: 'et-close' });
  ctx.save(); rr(ctx, f.cx, f.cy, f.cw, f.ch, 0); ctx.clip();
  ctx.fillStyle = ET.bg; ctx.fillRect(f.cx, f.cy, f.cw, f.ch);
  appIcon(ctx, 'etcher', f.cx + f.cw / 2 - 56, f.cy + 26, 30);
  txt(ctx, 'Etcher', f.cx + f.cw / 2 - 18, f.cy + 42, { size: 19, weight: 700, color: '#fff', font: DSK[os].font });
  const col = k => f.cx + f.cw * (0.2 + k * 0.3), cy = f.cy + 170;
  const btn = (label, k, id, { on = true, wide = 190 } = {}) => {
    const bx = col(k) - wide / 2, by = cy + 46;
    reg(id, bx, by, wide, 38);
    rr(ctx, bx, by + (isDown(p, id) ? 1 : 0), wide, 38, 19); ctx.fillStyle = on ? ET.blue : ET.blueDim; ctx.fill();
    txt(ctx, label, col(k), by + 20, { size: 15, weight: 700, color: on ? '#fff' : '#9db4c4', align: 'center', font: DSK[os].font });
    if (p.hl === id) hlFrame(ctx, bx - 4, by - 4, wide + 8, 46);
  };
  const glyph = (k, s, on) => {
    ctx.beginPath(); ctx.arc(col(k), cy - 10, 30, 0, Math.PI * 2); ctx.fillStyle = on ? '#3b4048' : '#30333a'; ctx.fill();
    txt(ctx, s, col(k), cy - 9, { size: 26, color: on ? '#fff' : '#6c7380', align: 'center' });
  };
  if (e.phase === 'done') {
    ctx.beginPath(); ctx.arc(f.cx + f.cw * 0.32, cy - 6, 34, 0, Math.PI * 2); ctx.fillStyle = ET.green; ctx.fill();
    txt(ctx, '✓', f.cx + f.cw * 0.32, cy - 4, { size: 34, color: '#fff', weight: 700, align: 'center' });
    txt(ctx, 'Flash Completed!', f.cx + f.cw * 0.32, cy + 50, { size: 19, weight: 700, color: '#fff', align: 'center', font: DSK[os].font });
    txt(ctx, midCut(e.file, 34), f.cx + f.cw * 0.32, cy + 78, { size: 13, color: ET.muted, align: 'center', font: DSK[os].font });
    txt(ctx, '1  Successful target', f.cx + f.cw * 0.32, cy + 102, { size: 13, color: ET.green, align: 'center', font: DSK[os].font });
    const bx = f.cx + f.cw * 0.68 - 95, by = cy - 22;
    reg('et-again', bx, by, 190, 38);
    rr(ctx, bx, by + (isDown(p, 'et-again') ? 1 : 0), 190, 38, 19); ctx.fillStyle = ET.blue; ctx.fill();
    txt(ctx, 'Flash another', bx + 95, by + 20, { size: 15, weight: 700, color: '#fff', align: 'center', font: DSK[os].font });
    if (p.hl === 'et-again') hlFrame(ctx, bx - 4, by - 4, 198, 46);
  } else {
    glyph(0, '＋', true);
    glyph(1, '⛁', !!e.file);
    glyph(2, 'ϟ', !!e.target);
    // step 1: the image
    if (e.file) {
      txt(ctx, midCut(e.file, 26), col(0), cy + 58, { size: 14, weight: 700, color: '#fff', align: 'center', font: DSK[os].font });
      txt(ctx, e.size, col(0), cy + 80, { size: 12.5, color: ET.muted, align: 'center', font: DSK[os].font });
    } else {
      btn('Flash from file', 0, 'et-file');
      txt(ctx, 'Flash from URL', col(0), cy + 106, { size: 12.5, color: ET.muted, align: 'center', font: DSK[os].font });
      txt(ctx, 'Clone drive', col(0), cy + 126, { size: 12.5, color: ET.muted, align: 'center', font: DSK[os].font });
    }
    // step 2: the target
    if (e.target) {
      txt(ctx, 'USB Flash Disk', col(1), cy + 58, { size: 14, weight: 700, color: '#fff', align: 'center', font: DSK[os].font });
      txt(ctx, `${e.target}  ·  14.9 GB`, col(1), cy + 80, { size: 12.5, color: ET.muted, align: 'center', font: DSK[os].font });
    } else btn('Select target', 1, 'et-target', { on: !!e.file });
    // step 3: flash
    if (e.phase === 'flash' || e.phase === 'verify') {
      const bx = col(2) - 95, by = cy + 46, pct = e.pct || 0;
      rr(ctx, bx, by, 190, 38, 19); ctx.fillStyle = '#30333a'; ctx.fill();
      ctx.save(); rr(ctx, bx, by, 190, 38, 19); ctx.clip();
      ctx.fillStyle = e.phase === 'verify' ? ET.green : ET.blue; ctx.fillRect(bx, by, 190 * pct / 100, 38);
      ctx.restore();
      txt(ctx, `${e.phase === 'verify' ? 'Validating...' : 'Flashing...'} ${Math.floor(pct)}%`, col(2), by + 20, { size: 14, weight: 700, color: '#fff', align: 'center', font: DSK[os].font });
      txt(ctx, e.phase === 'verify' ? 'Checking what was written' : `${(e.rate || 0).toFixed(1)} MB/s`, col(2), by + 62, { size: 12.5, color: ET.muted, align: 'center', font: DSK[os].font });
    } else btn('Flash!', 2, 'et-flash', { on: !!e.target, wide: 150 });
  }
  ctx.restore();
  // target selector
  if (e.pick) {
    ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(f.cx, f.cy, f.cw, f.ch);
    const mw = 560, mh = 270, mx = f.cx + (f.cw - mw) / 2, my = f.cy + 40;
    dShadow(ctx, mx, my, mw, mh, 10, '#fff');
    txt(ctx, 'Select target', mx + 22, my + 28, { size: 17, weight: 700, color: '#2a2a2a', font: DSK[os].font });
    const hy = my + 62;
    ['Name', 'Size', 'Location'].forEach((c, i) => txt(ctx, c, mx + [56, 300, 400][i], hy, { size: 12, weight: 700, color: '#666', font: DSK[os].font }));
    ctx.fillStyle = '#e2e2e2'; ctx.fillRect(mx + 16, hy + 12, mw - 32, 1);
    const ry = hy + 36;
    reg('et-t0', mx + 16, ry - 16, mw - 32, 32);
    if (e.pick === 'on') { rr(ctx, mx + 16, ry - 16, mw - 32, 32, 4); ctx.fillStyle = '#e6f5fd'; ctx.fill(); }
    rr(ctx, mx + 26, ry - 7, 14, 14, 3); ctx.fillStyle = e.pick === 'on' ? ET.blue : '#fff'; ctx.fill(); ctx.strokeStyle = e.pick === 'on' ? ET.blue : '#999'; ctx.stroke();
    if (e.pick === 'on') txt(ctx, '✓', mx + 33, ry + 1, { size: 11, color: '#fff', align: 'center', weight: 700 });
    txt(ctx, 'USB Flash Disk', mx + 56, ry, { size: 13, color: '#222', font: DSK[os].font });
    txt(ctx, '14.9 GB', mx + 300, ry, { size: 13, color: '#222', font: DSK[os].font });
    txt(ctx, os === 'linux' ? '/dev/sdb' : 'E:\\', mx + 400, ry, { size: 13, color: '#222', font: DSK[os].font });
    if (p.hl === 'et-t0') hlFrame(ctx, mx + 14, ry - 18, mw - 28, 36);
    txt(ctx, 'Show 1 hidden', mx + 56, ry + 40, { size: 12, color: '#888', font: DSK[os].font });
    const on = e.pick === 'on', bx = mx + mw - 150, by = my + mh - 54;
    reg('et-tsel', bx, by, 128, 36);
    rr(ctx, bx, by, 128, 36, 18); ctx.fillStyle = on ? ET.blue : '#b8d9ea'; ctx.fill();
    txt(ctx, on ? 'Select 1' : 'Select (0)', bx + 64, by + 19, { size: 14, weight: 700, color: '#fff', align: 'center', font: DSK[os].font });
    txt(ctx, 'Cancel', bx - 54, by + 19, { size: 14, color: '#555', align: 'center', font: DSK[os].font });
  }
}

// --- file dialogs --------------------------------------------------------------------------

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
  (dark ? ['Recent', 'Home', 'Desktop', 'Documents', 'Downloads'] : ['Home', 'Desktop', 'Documents', 'Downloads', 'This PC']).forEach((n, i) => {
    const yy = f.cy + 22 + i * 28;
    if (n === 'Downloads') { rr(ctx, f.cx + 8, yy - 12, 140, 24, 4); ctx.fillStyle = dark ? '#444' : '#e5f1fb'; ctx.fill(); }
    txt(ctx, n, f.cx + 20, yy, { size: 12.5, color: fg, font: DSK[os].font });
  });
  ctx.fillStyle = dark ? '#444' : '#e3e3e3'; ctx.fillRect(f.cx + 154, f.cy, 1, f.ch - 58);
  // files
  const lx = f.cx + 162, lw = f.cw - 176;
  txt(ctx, 'Name', lx + 34, f.cy + 54, { size: 12, color: mut, font: DSK[os].font });
  txt(ctx, 'Size', lx + lw - 10, f.cy + 54, { size: 12, color: mut, font: DSK[os].font, align: 'right' });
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
  txt(ctx, 'File name:', f.cx + 18, by + 12, { size: 12.5, color: fg, font: DSK[os].font });
  wField(ctx, f.cx + 92, by, f.cw - 300, d.name || '', p, { os });
  if (d.filter) txt(ctx, d.filter, f.cx + f.cw - 200, by + 12, { size: 11.5, color: mut, font: DSK[os].font });
  wBtn(ctx, d.ok || 'Open', x + w - 14, by, p, { align: 'right', id: 'fd-ok', primary: true, os, w: 76 });
}

// --- system prompts ------------------------------------------------------------------------

function polkit(ctx, vw, vh, p) {
  ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(0, 0, vw, vh);
  const w = 430, h = 270, x = Math.round((vw - w) / 2), y = Math.round((vh - h) / 2);
  dShadow(ctx, x, y, w, h, 14, '#353535');
  txt(ctx, '🔒', x + w / 2, y + 36, { size: 26, align: 'center', color: '#ddd' });
  txt(ctx, 'Authentication Required', x + w / 2, y + 78, { size: 17, weight: 700, color: '#fff', align: 'center', font: DSK.linux.font });
  dLines(ctx, ['Authentication is needed to run Etcher as the super user'], x + 40, y + 108, w - 80, { size: 12.5, color: '#ddd', os: 'linux' });
  txt(ctx, 'operator', x + w / 2, y + 150, { size: 13, color: '#fff', weight: 600, align: 'center', font: DSK.linux.font });
  wField(ctx, x + 40, y + 168, w - 80, '●'.repeat(p.pw || 0), p, { os: 'linux', focused: true, ph: 'Password', h: 30 });
  ctx.fillStyle = '#4a4a4a'; ctx.fillRect(x, y + h - 44, w, 1); ctx.fillRect(x + w / 2, y + h - 44, 1, 44);
  txt(ctx, 'Cancel', x + w / 4, y + h - 22, { size: 13, color: '#fff', align: 'center', font: DSK.linux.font, weight: 600 });
  reg('pk-ok', x + w / 2, y + h - 44, w / 2, 44);
  txt(ctx, 'Authenticate', x + w * 0.75, y + h - 22, { size: 13, color: '#f6a183', align: 'center', font: DSK.linux.font, weight: 700 });
}

// Windows cannot read the partitions dd/Etcher wrote and offers to format the
// stick: Cancel, always
function formatPrompt(ctx, vw, vh, p) {
  const w = 460, h = 176, x = Math.round((vw - w) / 2) + 60, y = Math.round((vh - 44 - h) / 2) + 80;
  const f = dlgFrame(ctx, x, y, w, h, 'Microsoft Windows', { minmax: false });
  ctx.fillStyle = '#fff'; ctx.fillRect(f.cx, f.cy, f.cw, f.ch - 50);
  dLines(ctx, ['Você precisa formatar o disco na unidade E: antes de usá-lo.', '', 'Deseja formatá-lo?'], f.cx + 22, f.cy + 26, f.cw - 44, { size: 12, color: '#000' });
  cBtn(ctx, 'Formatar disco', x + w - 104, y + h - 38, p, { align: 'right', w: 110 });
  cBtn(ctx, 'Cancelar', x + w - 14, y + h - 38, p, { align: 'right', id: 'fmt-cancel', w: 82 });
}

// small message box (question / information / warning) of a program
function msgBox(ctx, vw, vh, p, m) {
  const w = m.w || 520, x = Math.round((vw - w) / 2) + 10;
  ctx.font = `400 12.5px ${DSK.win.font}`;
  let n = 0;
  for (const l of m.lines) n += l ? wrapLines(ctx, l, w - 92, 12.5).length : 0.6;
  const h = Math.round(92 + n * 18 + 30), y = Math.round((vh - 44 - h) / 2);
  const f = dlgFrame(ctx, x, y, w, h, m.title, { icon: m.app, minmax: false });
  ctx.fillStyle = '#fff'; ctx.fillRect(f.cx + 1, f.cy, f.cw - 2, f.ch - 50);
  ctx.fillStyle = '#f0f0f0'; ctx.fillRect(f.cx + 1, y + h - 50, f.cw - 2, 49);
  ctx.beginPath(); ctx.arc(f.cx + 36, f.cy + 34, 15, 0, Math.PI * 2);
  ctx.fillStyle = m.icon === 'warn' ? '#f2c12e' : '#2f7fd6'; ctx.fill();
  txt(ctx, m.icon === 'warn' ? '!' : m.icon === 'info' ? 'i' : '?', f.cx + 36, f.cy + 35, { size: 17, weight: 700, color: m.icon === 'warn' ? '#1b1b1b' : '#fff', align: 'center' });
  dLines(ctx, m.lines, f.cx + 66, f.cy + 26, w - 92, { size: 12.5 });
  let bx = x + w - 14;
  for (const b of m.buttons.slice().reverse()) {
    const bw = Math.max(84, measure(ctx, b.label, 12) + 26);
    wBtn(ctx, b.label, bx, y + h - 38, p, { align: 'right', id: b.id, primary: b.primary, w: bw });
    bx -= bw + 8;
  }
}

// --- the desktop and everything on it --------------------------------------------------------

function drawDesk(ctx, W, H, p, blink) {
  ctx.save();
  ctx.scale(ZOOM, ZOOM);
  const vw = W / ZOOM, vh = H / ZOOM, os = p.desk;
  PG.vw = vw; PG.vh = vh; PG.next = {}; PG.fixed = true;
  const q = { ...p, blink };
  if (os === 'linux') deskLinux(ctx, vw, vh, q); else deskWin(ctx, vw, vh, q);
  if (p.app === 'etcher-setup') etcherSetup(ctx, vw, vh, q);
  if (p.app === 'etcher') etcher(ctx, vw, vh, q, os);
  if (p.app === 'store') storeApp(ctx, vw, vh, q);
  if (p.app === 'puttygen') puttygen(ctx, vw, vh, q);
  if (p.app === 'putty-config') puttyConfig(ctx, vw, vh, q);
  if (p.palert) puttyAlert(ctx, vw, vh, q);
  if (p.fdlg) { if (os === 'win') fileDialogBR(ctx, vw, vh, q); else fileDialog(ctx, vw, vh, q, os); }
  if (p.msg) msgBox(ctx, vw, vh, q, p.msg);
  if (p.fmt) formatPrompt(ctx, vw, vh, q);
  // GNOME activities search (Linux): typing the name of a program
  if (p.search != null) {
    ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(0, 28, vw, vh - 28);
    wField(ctx, vw / 2 - 160, 70, 320, p.search, q, { os: 'linux', focused: true, ph: 'Type to search', h: 34 });
    if (p.search.length >= 3) {
      rr(ctx, vw / 2 - 50, 140, 100, 104, 12); ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fill();
      appIcon(ctx, 'etcher', vw / 2 - 28, 152, 56);
      txt(ctx, 'Etcher', vw / 2, 226, { size: 12.5, color: '#fff', align: 'center', font: DSK.linux.font });
    }
  }
  if (p.start) startMenu(ctx, vw, vh, q);
  if (p.uac) uacBR(ctx, vw, vh, q);
  if (p.polkit) polkit(ctx, vw, vh, q);
  if (p.dl) drawDownloads(ctx, vw, p.dl);
  PG.rects = PG.next; PG.sig = `desk:${p.app}`; PG.scroll = 0; PG.contentH = vh;
  drawPointer(ctx, p);
  ctx.restore();
}

// --- download pages (in the browser) -------------------------------------------------------

// github.com/balena-io/etcher/releases/tag/v…: the release and its Assets
// (etcher.io's "see all download links")
function wGithub(ctx, vw, p) {
  ctx.fillStyle = '#0d1117'; ctx.fillRect(0, 0, vw, 2400);
  ctx.fillStyle = '#010409'; ctx.fillRect(0, 0, vw, 62);
  txt(ctx, 'balena-io / etcher', 70, 31, { size: 15, color: '#e6edf3', weight: 600 });
  ['Code', 'Issues', 'Pull requests', 'Actions', 'Releases'].forEach((t, i) => txt(ctx, t, 70 + i * 110, 84, { size: 13.5, color: i === 4 ? '#e6edf3' : '#9198a1', weight: i === 4 ? 600 : 400 }));
  ctx.fillStyle = '#3d444d'; ctx.fillRect(0, 102, vw, 1);
  const x = 120, w = vw - 240;
  rr(ctx, x, 130, w, 1140, 8); ctx.strokeStyle = '#3d444d'; ctx.lineWidth = 1; ctx.stroke();
  txt(ctx, `v${ETCHER_VER}`, x + 24, 168, { size: 26, color: '#e6edf3', weight: 600 });
  para(ctx, 'Release notes', x + 24, 214, w - 48, { size: 14, color: '#9198a1', lh: 22 });
  [0.7, 0.55, 0.62, 0.4].forEach((k, i) => { rr(ctx, x + 34, 262 + i * 26, (w - 80) * k, 10, 5); ctx.fillStyle = '#21262d'; ctx.fill(); });
  ctx.fillStyle = '#3d444d'; ctx.fillRect(x, 640, w, 1);
  txt(ctx, '▾ Assets  16', x + 24, 670, { size: 17, color: '#e6edf3', weight: 600 });
  reg('gh-assets', x, 650, w, 40);
  const assets = [
    [`balena-etcher-${ETCHER_VER}-1.x86_64.rpm`, '152 MB'], [ETCHER_DEB, '144 MB'], [`balenaEtcher-${ETCHER_VER}-arm64.dmg`, '192 MB'], [`balenaEtcher-${ETCHER_VER}-x64.dmg`, '201 MB'],
    [`balenaEtcher-${ETCHER_VER} Setup.exe`, '262 MB'], [`balenaEtcher-darwin-arm64-${ETCHER_VER}.zip`, '192 MB'], [`balenaEtcher-linux-x64-${ETCHER_VER}.zip`, '193 MB'], [`balenaEtcher-win32-x64-${ETCHER_VER}.zip`, '271 MB'],
    ['SHA256SUMS.Linux.x64.txt', '294 Bytes'], ['SHA256SUMS.Windows.x64.txt', '194 Bytes'],
  ];
  assets.forEach(([n, s], i) => {
    const y = 700 + i * 44, id = n === ETCHER_DEB ? 'gh-deb' : null;
    rr(ctx, x + 16, y, w - 32, 40, 6);
    ctx.fillStyle = p.flash && p.flash === id ? '#1f3a5f' : '#151b23'; ctx.fill();
    txt(ctx, '⬚', x + 34, y + 20, { size: 13, color: '#9198a1' });
    const tw = txt(ctx, n, x + 56, y + 20, { size: 14, color: '#4493f8', weight: 600 });
    txt(ctx, s, x + w - 200, y + 20, { size: 13, color: '#9198a1' });
    if (id) { reg(id, x + 50, y + 6, tw + 12, 28); if (p.hl === id) hlFrame(ctx, x + 50, y + 6, tw + 12, 28); }
  });
  txt(ctx, 'Source code (zip)', x + 56, 700 + assets.length * 44 + 20, { size: 14, color: '#4493f8', weight: 600 });
  return 1300;
}

// etcher.io: the OS switch, the download button and, on the right, the
// three steps of the program (a sketch: no artwork)
const ET_OS = [['mac', 'macOS'], ['win', 'Windows'], ['linux', 'Linux']];
function wEtcherSite(ctx, vw, p) {
  const bg = '#2a272d', line = '#3d3a42', fg = '#f4f2f6', mut = '#b9b4bf', yel = '#fdf9c3';
  ctx.fillStyle = bg; ctx.fillRect(0, 0, vw, 1200);
  const L = Math.max(40, vw * 0.1), R = vw - L, mid = L + (R - L) * 0.5;
  ctx.fillStyle = line; ctx.fillRect(0, 64, vw, 1); ctx.fillRect(L, 0, 1, 1200); ctx.fillRect(R, 0, 1, 1200); ctx.fillRect(mid, 64, 1, 1200);
  ctx.fillStyle = '#fff'; ctx.fillRect(L + 24, 18, 30, 30);
  txt(ctx, 'E', L + 39, 34, { size: 20, color: bg, weight: 800, align: 'center' });
  ['FAQs', 'GitHub', 'Forums'].forEach((t, i) => txt(ctx, t, R - 190 + i * 66, 34, { size: 13, color: fg, weight: 600, align: 'center' }));
  const x = L + 50;
  txt(ctx, 'Etcher', x, 200, { size: 54, color: '#fff', weight: 800 });
  txt(ctx, 'Flash OS images to SD cards and', x, 270, { size: 22, color: fg, weight: 500 });
  txt(ctx, 'USB drives, safely and easily.', x, 300, { size: 22, color: fg, weight: 500 });
  // the OS switch
  const sel = p.etOs || 'win', sw = [86, 104, 82], sy = 340;
  rr(ctx, x, sy, sw.reduce((a, b) => a + b) + 12, 46, 23); ctx.strokeStyle = line; ctx.lineWidth = 1.5; ctx.stroke();
  let ox = x + 6;
  ET_OS.forEach(([id, label], i) => {
    reg('eo-' + id, ox, sy + 5, sw[i], 36);
    if (id === sel) { rr(ctx, ox, sy + 5, sw[i], 36, 18); ctx.fillStyle = yel; ctx.fill(); }
    txt(ctx, label, ox + sw[i] / 2, sy + 23, { size: 13.5, color: id === sel ? bg : fg, weight: 600, align: 'center' });
    if (p.hl === 'eo-' + id) hlFrame(ctx, ox - 3, sy + 2, sw[i] + 6, 42);
    ox += sw[i];
  });
  // download button and the full list
  const name = ET_OS.find(o => o[0] === sel)[1], bw = 222, by = 418;
  reg('eo-dl', x, by, bw, 46);
  ctx.fillStyle = p.flash === 'eo-dl' || isDown(p, 'eo-dl') ? '#efe9a0' : yel; ctx.fillRect(x, by, bw, 46);
  txt(ctx, '⤓', x + 24, by + 23, { size: 17, color: bg, weight: 700, align: 'center' });
  txt(ctx, `Download for ${name}`, x + 44, by + 23, { size: 13.5, color: bg, weight: 600 });
  if (p.hl === 'eo-dl') hlFrame(ctx, x - 4, by - 4, bw + 8, 54);
  const t1 = txt(ctx, 'Or see all ', x, by + 94, { size: 13, color: mut });
  const t2 = txt(ctx, 'download links ↗', x + t1, by + 94, { size: 13, color: fg, weight: 700 });
  reg('eo-all', x + t1 - 4, by + 80, t2 + 8, 28);
  if (p.hl === 'eo-all') hlFrame(ctx, x + t1 - 6, by + 78, t2 + 12, 32);
  // the three steps of the program
  const cx = mid + (R - mid) * 0.2, cw = (R - mid) * 0.6;
  [['01', 'Select Image'], ['02', 'Select Drive'], ['03', 'Flash!']].forEach(([n, t], i) => {
    const y = 220 + i * 150;
    rr(ctx, cx, y, 40, 22, 4); ctx.fillStyle = '#fff'; ctx.fill();
    txt(ctx, n, cx + 20, y + 11, { size: 11, color: bg, weight: 700, align: 'center' });
    rr(ctx, cx, y + 20, cw, 86, 6); ctx.fillStyle = '#3a3640'; ctx.fill();
    if (i === 2) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.2; ctx.stroke(); }
    txt(ctx, t, cx + 20, y + 52, { size: 15, color: '#fff', weight: 600 });
    if (i < 2) { rr(ctx, cx + 20, y + 72, cw * 0.55, 8, 4); ctx.fillStyle = '#524d59'; ctx.fill(); }
    else { rr(ctx, cx + 20, y + 74, cw - 40, 4, 2); ctx.fillStyle = '#524d59'; ctx.fill(); rr(ctx, cx + 20, y + 74, (cw - 40) * 0.8, 4, 2); ctx.fillStyle = '#f6b8d8'; ctx.fill(); }
    if (i < 2) { ctx.fillStyle = mut; for (let d = y + 108; d < y + 148; d += 8) ctx.fillRect(cx + cw / 2, d, 1, 4); }
  });
  return 700;
}

// browser views of the preparation part: drawn like the Factory pages
function drawWeb(ctx, vw, vh, p) {
  const sig = `w:${p.view}`;
  PG.vw = vw; PG.vh = vh; PG.headH = 0;
  const sc = clampScroll(scrollOf(p.scroll, sig));
  PG.next = {}; PG.fixed = false; PG.defer = [];
  ctx.save();
  ctx.translate(0, -sc);
  const end = { 'w-etcher': wEtcherSite, 'w-gh': wGithub }[p.view](ctx, vw, p);
  ctx.restore();
  PG.fixed = true;
  if (p.dl) drawDownloads(ctx, vw, p.dl);
  PG.rects = PG.next; PG.sig = sig; PG.contentH = end;
  if (Math.abs(clampScroll(scrollOf(p.scroll, sig)) - sc) > 0.5) PG.stale = true;
  PG.scroll = sc;
  drawPointer(ctx, p);
}
