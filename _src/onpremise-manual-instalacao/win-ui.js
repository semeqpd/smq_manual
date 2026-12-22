// Windows 11 screens of the notebook (pt-BR system, dark mode, as in the
// reference screenshots): taskbar, Start search, Microsoft Store (PuTTY is
// installed from it), the UAC prompt, the Windows file dialogs, PuTTYgen
// (installed with PuTTY), the PuTTY
// Configuration dialog, its Security Alert and the PuTTY terminal window.
// Drawn in desk coordinates like prep-ui.js; every clickable element
// registers its rectangle for the mouse pointer.

const W11 = {
  font: '"Segoe UI Variable", "Segoe UI", system-ui, sans-serif',
  dlg: '"Segoe UI", Tahoma, system-ui, sans-serif',
  dark: '#202020', dark2: '#2b2b2b', dark3: '#323232', line: '#3d3d3d', text: '#ffffff', muted: '#c5c5c5', dim: '#9d9d9d',
  accent: '#4cc2ff', accentText: '#000000', face: '#f0f0f0', edge: '#a0a0a0',
};
const TASKBAR = 44;            // desk px

const wt = (ctx, s, x, y, o = {}) => txt(ctx, s, x, y, { font: W11.font, color: W11.text, size: 12.5, ...o });
const ct = (ctx, s, x, y, o = {}) => txt(ctx, s, x, y, { font: W11.dlg, color: '#000', size: 12, ...o });

// dialog text with an access key: "&Load" draws "Load" with the L underlined
function mt(ctx, raw, x, y, o = {}) {
  const i = raw.indexOf('&'), s = raw.replace('&', ''), size = o.size || 12;
  ctx.font = `${o.weight || 400} ${size}px ${W11.dlg}`;
  const w = ctx.measureText(s).width;
  const x0 = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x;
  ct(ctx, s, x0, y, { ...o, align: 'left' });
  if (i >= 0) {
    ctx.font = `${o.weight || 400} ${size}px ${W11.dlg}`;
    const a = ctx.measureText(s.slice(0, i)).width, cw = ctx.measureText(s[i]).width;
    ctx.fillStyle = o.color || '#000'; ctx.fillRect(x0 + a, y + size * 0.5 + 0.5, cw, 1);
  }
  return w;
}

// --- taskbar ----------------------------------------------------------------------------

const TB_PINNED = ['start', 'search', 'files', 'firefox', 'store'];

function winTaskbar(ctx, vw, vh, p) {
  const ty = vh - TASKBAR;
  ctx.fillStyle = 'rgba(32,32,32,.96)'; ctx.fillRect(0, ty, vw, TASKBAR);
  ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fillRect(0, ty, vw, 1);
  const running = p.running || [];
  const bar = [...TB_PINNED, ...running.filter(r => !TB_PINNED.includes(r))];
  const x0 = Math.round(vw / 2 - bar.length * 22);
  bar.forEach((id, i) => {
    const x = x0 + i * 44, on = running.includes(id) || (id === 'start' && p.start);
    reg(`tb-${id}`, x + 3, ty + 3, 38, 38);
    if (on || isDown(p, `tb-${id}`) || p.hl === `tb-${id}`) { rr(ctx, x + 3, ty + 3, 38, 38, 5); ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fill(); }
    if (running.includes(id)) { rr(ctx, x + (p.front === id ? 15 : 19), ty + 38, p.front === id ? 14 : 6, 3, 1.5); ctx.fillStyle = p.front === id ? W11.accent : '#9d9d9d'; ctx.fill(); }
    appIcon(ctx, id, x + 10, ty + 9, 24);
    if (p.hl === `tb-${id}`) hlFrame(ctx, x + 1, ty + 1, 42, 42);
  });
  // tray: chevron, network, volume, battery, clock
  const rx = vw - 24;
  wt(ctx, p.clock || '09:40', rx, ty + 14, { size: 12, align: 'right' });
  wt(ctx, p.date || '30/11/2026', rx, ty + 30, { size: 12, align: 'right' });
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.3;
  const ix = rx - 150, iy = ty + 22;
  // wifi arcs
  for (const r of [3, 6.5, 10]) { ctx.beginPath(); ctx.arc(ix, iy + 5, r, -Math.PI * 0.75, -Math.PI * 0.25); ctx.stroke(); }
  // speaker
  ctx.beginPath(); ctx.moveTo(ix + 18, iy - 2); ctx.lineTo(ix + 21, iy - 2); ctx.lineTo(ix + 25, iy - 6); ctx.lineTo(ix + 25, iy + 6); ctx.lineTo(ix + 21, iy + 2); ctx.lineTo(ix + 18, iy + 2); ctx.closePath(); ctx.stroke();
  ctx.beginPath(); ctx.arc(ix + 26, iy, 5, -0.8, 0.8); ctx.stroke();
  // battery
  ctx.strokeRect(ix + 38, iy - 5, 18, 10); ctx.fillStyle = '#fff'; ctx.fillRect(ix + 40, iy - 3, 12, 6); ctx.fillRect(ix + 56, iy - 2, 2, 4);
  wt(ctx, '˄', ix - 22, iy + 2, { size: 13 });
  return ty;
}

// --- Start menu, with the search typed -----------------------------------------------------

const START_APPS = {
  putty: ['PuTTY', 'Aplicativo'],
  puttygen: ['PuTTYgen', 'Aplicativo'],
  store: ['Microsoft Store', 'Sistema'],
};

function startMenu(ctx, vw, vh, p) {
  const S = p.start, w = 640, h = 600, x = Math.round((vw - w) / 2), y = vh - TASKBAR - h - 10;
  dShadow(ctx, x, y, w, h, 8, '#242424', { blur: 30, oy: 8, a: 0.55 });
  rr(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 8); ctx.strokeStyle = '#3a3a3a'; ctx.lineWidth = 1; ctx.stroke();
  // search box
  rr(ctx, x + 24, y + 22, w - 48, 34, 17); ctx.fillStyle = '#1c1c1c'; ctx.fill();
  ctx.strokeStyle = S.q ? W11.accent : '#4a4a4a'; ctx.lineWidth = S.q ? 1.5 : 1; ctx.stroke();
  appIcon(ctx, 'search', x + 34, y + 27, 24);
  const tw = S.q ? wt(ctx, S.q, x + 62, y + 39, { size: 13.5 }) : wt(ctx, 'Pesquisar aplicativos, configurações e documentos', x + 62, y + 39, { size: 13.5, color: W11.dim });
  if (p.blink && S.q != null) { ctx.fillStyle = '#fff'; ctx.fillRect(x + 63 + (S.q ? tw : 0), y + 30, 1.2, 18); }
  if (p.hl === 'sm-q' && S.q) hlFrame(ctx, x + 58, y + 27, tw + 10, 24);
  if (!S.res) {
    wt(ctx, 'Fixado', x + 48, y + 92, { size: 14, weight: 600 });
    ['firefox', 'store', 'files', 'etcher', 'search'].forEach((id, i) => {
      const cx = x + 60 + (i % 6) * 92, cy = y + 120;
      appIcon(ctx, id, cx, cy, 36);
      wt(ctx, { firefox: 'Firefox', store: 'Microsoft Store', files: 'Explorador', etcher: 'balenaEtcher', search: 'Configurações' }[id], cx + 18, cy + 52, { size: 11.5, align: 'center' });
    });
    wt(ctx, 'Recomendado', x + 48, y + 250, { size: 14, weight: 600 });
    return;
  }
  // results: best match on the left, the app's panel on the right
  const [name, kind] = START_APPS[S.res];
  wt(ctx, 'Melhor correspondência', x + 30, y + 88, { size: 13, weight: 600 });
  rr(ctx, x + 22, y + 102, 288, 64, 6); ctx.fillStyle = isDown(p, 'sm-best') ? '#3a3a3a' : '#2e2e2e'; ctx.fill();
  ctx.fillStyle = W11.accent; ctx.fillRect(x + 22, y + 118, 3, 32);
  reg('sm-best', x + 22, y + 102, 288, 64);
  appIcon(ctx, S.res, x + 40, y + 116, 36);
  wt(ctx, name, x + 90, y + 126, { size: 14 });
  wt(ctx, kind, x + 90, y + 146, { size: 12, color: W11.muted });
  wt(ctx, 'Pesquisar na Web', x + 30, y + 196, { size: 13, weight: 600 });
  appIcon(ctx, 'search', x + 34, y + 212, 22);
  wt(ctx, `${S.q} - Ver mais resultados da pesquisa`, x + 64, y + 223, { size: 12.5, color: W11.muted });
  const px = x + 322, pw = w - 344;
  rr(ctx, px, y + 80, pw, h - 100, 8); ctx.fillStyle = '#2b2b2b'; ctx.fill();
  appIcon(ctx, S.res, px + pw / 2 - 32, y + 108, 64);
  wt(ctx, name, px + pw / 2, y + 196, { size: 18, align: 'center', weight: 600 });
  wt(ctx, kind, px + pw / 2, y + 220, { size: 12.5, align: 'center', color: W11.muted });
  ctx.fillStyle = '#3d3d3d'; ctx.fillRect(px + 16, y + 246, pw - 32, 1);
  ['Abrir', 'Executar como administrador', 'Abrir local do arquivo', 'Fixar em Iniciar', 'Fixar na barra de tarefas', 'Desinstalar'].forEach((a, i) => {
    const ay = y + 258 + i * 34, id = i === 0 ? 'sm-open' : null;
    if (id) reg(id, px + 10, ay, pw - 20, 30);
    if (id && (isDown(p, id) || p.hl === id)) { rr(ctx, px + 10, ay, pw - 20, 30, 5); ctx.fillStyle = '#3a3a3a'; ctx.fill(); }
    wt(ctx, a, px + 44, ay + 15, { size: 12.5 });
    ctx.strokeStyle = '#ddd'; ctx.lineWidth = 1; ctx.strokeRect(px + 22, ay + 9, 12, 12);
  });
  if (p.hl === 'sm-open') hlFrame(ctx, px + 8, y + 256, pw - 16, 34);
}

// --- Microsoft Store ------------------------------------------------------------------------

const STORE_NAV = [['Início', 'home'], ['Aplicativos', 'apps'], ['Jogos', 'games'], ['Game Pass', 'gp'], ['Temas', 'themes'], ['Novidades', 'new']];

function storeApp(ctx, vw, vh, p) {
  const S = p.store, x = 40, y = 10, w = vw - 80, h = vh - TASKBAR - 20;
  dShadow(ctx, x, y, w, h, 8, '#1c1c1c', { blur: 26, oy: 8, a: 0.5 });
  ctx.save(); rr(ctx, x, y, w, h, 8); ctx.clip();
  ctx.fillStyle = '#1c1c1c'; ctx.fillRect(x, y, w, h);
  // title bar: icon + name, search in the middle, account, window controls
  appIcon(ctx, 'store', x + 14, y + 12, 20);
  wt(ctx, 'Microsoft Store', x + 44, y + 22, { size: 12.5 });
  const sw = 420, sx = x + w / 2 - sw / 2;
  rr(ctx, sx, y + 8, sw, 30, 6); ctx.fillStyle = S.focus ? '#1c1c1c' : '#2d2d2d'; ctx.fill();
  ctx.strokeStyle = S.focus ? W11.accent : '#3d3d3d'; ctx.lineWidth = 1; ctx.stroke();
  if (S.focus) { ctx.fillStyle = W11.accent; ctx.fillRect(sx + 6, y + 36, sw - 12, 2); }
  reg('st-search', sx, y + 8, sw, 30);
  const qw = S.q ? wt(ctx, S.q, sx + 12, y + 23, { size: 12.5 }) : wt(ctx, 'Pesquisar aplicativos, jogos, filmes e muito mais', sx + 12, y + 23, { size: 12.5, color: W11.dim });
  if (S.focus && p.blink) { ctx.fillStyle = '#fff'; ctx.fillRect(sx + 13 + (S.q ? qw : 0), y + 15, 1.2, 16); }
  if (p.hl === 'st-search' && S.q) hlFrame(ctx, sx + 6, y + 11, qw + 12, 24);
  appIcon(ctx, 'search', sx + sw - 30, y + 11, 24);
  ctx.beginPath(); ctx.arc(x + w - 160, y + 23, 12, 0, Math.PI * 2); ctx.fillStyle = '#5a5a8a'; ctx.fill();
  wt(ctx, 'O', x + w - 160, y + 24, { size: 12, align: 'center', weight: 600 });
  wt(ctx, '—', x + w - 113, y + 22, { size: 11, align: 'center' });
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.strokeRect(x + w - 74, y + 17, 10, 10);
  wt(ctx, '✕', x + w - 23, y + 23, { size: 12, align: 'center' });
  reg('st-close', x + w - 46, y, 46, 44);
  // side navigation
  const nav = S.page === 'app' ? '' : 'home';
  STORE_NAV.forEach(([label, id], i) => {
    const ny = y + 60 + i * 56;
    if (id === nav) { rr(ctx, x + 6, ny - 4, 60, 50, 6); ctx.fillStyle = '#2d2d2d'; ctx.fill(); ctx.fillStyle = W11.accent; ctx.fillRect(x + 6, ny + 12, 3, 18); }
    ctx.strokeStyle = id === nav ? W11.accent : '#d0d0d0'; ctx.lineWidth = 1.4;
    ctx.strokeRect(x + 28, ny + 4, 16, 14);
    wt(ctx, label, x + 36, ny + 32, { size: 10.5, align: 'center', color: '#d0d0d0' });
  });
  [['Downloads', h - 132], ['Biblioteca', h - 72]].forEach(([label, yy]) => {
    ctx.strokeStyle = '#d0d0d0'; ctx.lineWidth = 1.4; ctx.strokeRect(x + 28, y + yy + 4, 16, 14);
    wt(ctx, label, x + 36, y + yy + 32, { size: 10.5, align: 'center', color: '#d0d0d0' });
  });
  // content
  const cx = x + 74, cy = y + 48, cw = w - 74;
  rr(ctx, cx, cy, cw + 10, h - 48 + 10, 8); ctx.fillStyle = '#272727'; ctx.fill();
  if (S.page === 'app') storeAppPage(ctx, cx, cy, cw, h - 48, p);
  else storeHome(ctx, cx, cy, cw, h - 48);
  ctx.restore();
  rr(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 8); ctx.strokeStyle = '#3a3a3a'; ctx.lineWidth = 1; ctx.stroke();
  // suggestions under the search box while typing
  if (S.sugg) {
    const dy = y + 42, dh = 4 * 40 + 8;
    dShadow(ctx, sx, dy, sw, dh, 8, '#2c2c2c', { blur: 18, oy: 6, a: 0.5 });
    [['putty', 'PuTTY', 'Aplicativo'], [null, 'putty'], [null, 'putty ssh'], [null, 'putty client']].forEach(([ic, label, kind], i) => {
      const iy = dy + 4 + i * 40, id = i === 0 ? 'st-sug0' : null;
      if (id) reg(id, sx + 4, iy, sw - 8, 38);
      if (id && (isDown(p, id) || p.hl === id)) { rr(ctx, sx + 4, iy, sw - 8, 38, 5); ctx.fillStyle = '#3a3a3a'; ctx.fill(); }
      if (ic) { appIcon(ctx, ic, sx + 14, iy + 7, 24); wt(ctx, label, sx + 50, iy + 13, { size: 13 }); wt(ctx, kind, sx + 50, iy + 29, { size: 11, color: W11.muted }); }
      else { appIcon(ctx, 'search', sx + 12, iy + 7, 24); wt(ctx, label, sx + 50, iy + 20, { size: 13 }); }
      if (id && p.hl === id) hlFrame(ctx, sx + 2, iy - 2, sw - 4, 42);
    });
  }
  if (p.storePop) storePopup(ctx, vw, vh, p);
}

function storeHome(ctx, x, y, w, h) {
  const g = ctx.createLinearGradient(x, y, x + w, y + 260);
  g.addColorStop(0, '#1d3a6e'); g.addColorStop(0.6, '#3b2a6b'); g.addColorStop(1, '#1b1b2f');
  rr(ctx, x + 24, y + 22, w - 48, 250, 10); ctx.fillStyle = g; ctx.fill();
  wt(ctx, 'Início', x + 48, y + 56, { size: 26, weight: 600 });
  wt(ctx, 'Aplicativos e jogos em destaque', x + 48, y + 88, { size: 14, color: '#e0e0e0' });
  wt(ctx, 'Aplicativos em destaque', x + 28, y + 310, { size: 18, weight: 600 });
  for (let i = 0; i < 5; i++) {
    const tx = x + 28 + i * ((w - 56) / 5);
    rr(ctx, tx, y + 330, (w - 56) / 5 - 12, 150, 8); ctx.fillStyle = '#2f2f2f'; ctx.fill();
    rr(ctx, tx + 14, y + 346, 40, 40, 8); ctx.fillStyle = ['#0f6cbd', '#c239b3', '#2e7d32', '#e3008c', '#ca5010'][i]; ctx.fill();
    rr(ctx, tx + 14, y + 400, 90, 9, 4); ctx.fillStyle = '#4a4a4a'; ctx.fill();
    rr(ctx, tx + 14, y + 418, 60, 8, 4); ctx.fillStyle = '#3d3d3d'; ctx.fill();
  }
}

// the product page of PuTTY (layout of the reference screenshot)
function storeAppPage(ctx, x, y, w, h, p) {
  const S = p.store;
  // left card: icon, name, publisher, rating, category, button
  const lw = 330, lx = x + 24, ly = y + 22;
  rr(ctx, lx, ly, lw, h - 44, 10); ctx.fillStyle = '#2c2c2c'; ctx.fill();
  rr(ctx, lx + 24, ly + 28, 96, 96, 14); ctx.fillStyle = '#383838'; ctx.fill();
  appIcon(ctx, 'putty', lx + 36, ly + 40, 72);
  wt(ctx, 'PuTTY', lx + 24, ly + 156, { size: 24, weight: 600 });
  const pw = wt(ctx, 'Simon Tatham', lx + 24, ly + 186, { size: 13, color: W11.accent });
  ctx.fillStyle = W11.accent; ctx.fillRect(lx + 24, ly + 194, pw, 1);
  wt(ctx, '4,9 ★', lx + 24, ly + 222, { size: 15, weight: 600 });
  wt(ctx, '40 classificações', lx + 24, ly + 242, { size: 11.5, color: W11.muted });
  ctx.fillStyle = '#4a4a4a'; ctx.fillRect(lx + 132, ly + 210, 1, 38);
  wt(ctx, 'Utilitários e ferramentas', lx + 146, ly + 222, { size: 12.5 });
  wt(ctx, 'Categoria', lx + 146, ly + 242, { size: 11.5, color: W11.muted });
  // the button: Instalar -> progress -> Abrir
  const bx = lx + 24, by = ly + 276, bw = lw - 48;
  reg('st-install', bx, by, bw, 38);
  if (S.btn === 'dl') {
    rr(ctx, bx, by, bw, 38, 6); ctx.fillStyle = '#3a3a3a'; ctx.fill();
    rr(ctx, bx + 12, by + 30, bw - 24, 3, 1.5); ctx.fillStyle = '#555'; ctx.fill();
    rr(ctx, bx + 12, by + 30, (bw - 24) * (S.pct || 0) / 100, 3, 1.5); ctx.fillStyle = W11.accent; ctx.fill();
    wt(ctx, S.pct >= 100 ? 'Instalando...' : `Baixando... ${Math.round(S.pct || 0)}%`, bx + bw / 2, by + 15, { size: 13, align: 'center' });
  } else {
    rr(ctx, bx, by + (isDown(p, 'st-install') ? 1 : 0), bw, 38, 6); ctx.fillStyle = isDown(p, 'st-install') ? '#3aa8e0' : W11.accent; ctx.fill();
    wt(ctx, S.btn === 'open' ? 'Abrir' : 'Instalar', bx + bw / 2, by + 20, { size: 14, align: 'center', color: W11.accentText, weight: 600 });
  }
  if (p.hl === 'st-install') hlFrame(ctx, bx - 4, by - 4, bw + 8, 46);
  dLines(ctx, ['Simon Tatham fornece, atualiza e gerencia o local de instalação'], lx + 24, ly + 340, lw - 48, { size: 11.5, lh: 16, color: W11.muted });
  rr(ctx, lx + 24, ly + 380, 24, 24, 3); ctx.fillStyle = '#0f8a3c'; ctx.fill();
  wt(ctx, 'L', lx + 36, ly + 393, { size: 15, weight: 700, align: 'center' });
  wt(ctx, 'Livre', lx + 58, ly + 393, { size: 13 });
  // middle: screenshots and description
  const mx = lx + lw + 28, mw = w - lw - 28 - 270 - 48;
  wt(ctx, 'Capturas de tela', mx, ly + 18, { size: 17, weight: 600 });
  for (let i = 0; i < 2; i++) {
    const sx = mx + i * (mw / 2 + 6), sy = ly + 40, sw = mw / 2 - 6, sh = sw * 0.62;
    rr(ctx, sx, sy, sw, sh, 6); ctx.fillStyle = i ? '#0c0c0c' : '#f0f0f0'; ctx.fill();
    if (i) for (let k = 0; k < 7; k++) { ctx.fillStyle = k === 6 ? '#13a10e' : '#bbb'; ctx.fillRect(sx + 10, sy + 12 + k * 13, sw * (0.3 + 0.5 * hnoise(k, 4)), 4); }
    else { ctx.fillStyle = '#fff'; ctx.fillRect(sx + 8, sy + 10, sw * 0.32, sh - 20); ctx.fillStyle = '#ddd'; for (let k = 0; k < 6; k++) ctx.fillRect(sx + sw * 0.4, sy + 14 + k * 16, sw * 0.5, 8); }
  }
  const dy = ly + 40 + (mw / 2 - 6) * 0.62 + 34;
  wt(ctx, 'Descrição', mx, dy, { size: 17, weight: 600 });
  dLines(ctx, ['SSH and serial port remote login tool', '', 'PuTTY is a free implementation of SSH and Telnet for Windows, along with an xterm terminal emulator. It also includes the file transfer tools PSCP and PSFTP, the key generator PuTTYgen and the authentication agent Pageant.'], mx, dy + 28, mw, { size: 12.5, lh: 18, color: '#e0e0e0', os: 'win' });
  // right: discover more
  const rx = x + w - 270 - 24;
  wt(ctx, 'Descobrir mais', rx, ly + 18, { size: 17, weight: 600 });
  [['Rufus', '#9a3b3b', '4,5 ★'], ['Termius', '#1f2a44', '4,6 ★'], ['IP Packet Sniffer', '#2e6b8a', '3,9 ★'], ['SSH Client', '#3a3a3a', '4,1 ★']].forEach(([n, c, r], i) => {
    const ry = ly + 44 + i * 78;
    rr(ctx, rx, ry, 270, 68, 8); ctx.fillStyle = '#2c2c2c'; ctx.fill();
    rr(ctx, rx + 12, ry + 12, 44, 44, 8); ctx.fillStyle = c; ctx.fill();
    wt(ctx, n, rx + 68, ry + 26, { size: 13.5, weight: 600 });
    wt(ctx, `${r}   Gratuito`, rx + 68, ry + 46, { size: 11.5, color: W11.muted });
  });
}

// the small "Microsoft Store" window of a desktop app being installed
function storePopup(ctx, vw, vh, p) {
  const P = p.storePop, w = 380, h = 196, x = Math.round((vw - w) / 2) + 160, y = Math.round((vh - TASKBAR - h) / 2) + 90;
  dShadow(ctx, x, y, w, h, 8, '#202020', { blur: 30, oy: 8, a: 0.6 });
  rr(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 8); ctx.strokeStyle = '#3d3d3d'; ctx.lineWidth = 1; ctx.stroke();
  appIcon(ctx, 'store', x + 12, y + 10, 16);
  wt(ctx, 'Microsoft Store', x + 36, y + 18, { size: 12 });
  wt(ctx, '✕', x + w - 20, y + 18, { size: 12, align: 'center' });
  rr(ctx, x + 22, y + 44, 56, 56, 10); ctx.fillStyle = '#383838'; ctx.fill();
  appIcon(ctx, 'putty', x + 28, y + 50, 44);
  wt(ctx, 'PuTTY', x + 92, y + 60, { size: 15, weight: 600 });
  wt(ctx, 'Simon Tatham', x + 92, y + 82, { size: 12, color: W11.muted });
  const msg = P.pct >= 100 ? 'Instalando...' : P.pct > 2 ? `Baixando... ${Math.round(P.pct)}%` : 'Iniciando download...';
  wt(ctx, msg, x + 22, y + 124, { size: 12.5 });
  rr(ctx, x + 22, y + 140, w - 44, 4, 2); ctx.fillStyle = '#3d3d3d'; ctx.fill();
  if (P.pct > 2) { rr(ctx, x + 22, y + 140, (w - 44) * Math.min(100, P.pct) / 100, 4, 2); ctx.fillStyle = '#b58cf5'; ctx.fill(); }
  else { const k = (P.k || 0) % 1; rr(ctx, x + 22 + (w - 44) * k * 0.8, y + 140, (w - 44) * 0.2, 4, 2); ctx.fillStyle = '#b58cf5'; ctx.fill(); }
  rr(ctx, x + 22, y + 162, 20, 20, 3); ctx.fillStyle = '#0f8a3c'; ctx.fill();
  wt(ctx, 'L', x + 32, y + 173, { size: 13, weight: 700, align: 'center' });
  wt(ctx, 'Livre', x + 50, y + 173, { size: 12 });
}

// --- classic Win32 dialogs (installers, PuTTY, PuTTYgen) ------------------------------------

// a dialog window with the light Windows 11 title bar; returns its client rect
function dlgFrame(ctx, x, y, w, h, title, { icon = null, close = null, help = false, minmax = true } = {}) {
  const th = 31;
  dShadow(ctx, x, y, w, h, 8, W11.face);
  ctx.save(); rr(ctx, x, y, w, h, 8); ctx.clip();
  ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y, w, th);
  let tx = x + 12;
  if (icon) { appIcon(ctx, icon, x + 10, y + 8, 16); tx = x + 34; }
  ct(ctx, title, tx, y + th / 2, { size: 12 });
  let bx = x + w;
  txt(ctx, '✕', bx - 23, y + th / 2 + 1, { size: 12, color: '#000', align: 'center' });
  if (close) reg(close, bx - 46, y, 46, th);
  bx -= 46;
  if (help) { ct(ctx, '?', bx - 23, y + th / 2, { size: 13, align: 'center' }); bx -= 46; }
  if (minmax) {
    ctx.strokeStyle = '#000'; ctx.lineWidth = 1; ctx.strokeRect(bx - 28, y + th / 2 - 5, 10, 10);
    ct(ctx, '—', bx - 69, y + th / 2, { size: 11, align: 'center' });
  }
  ctx.fillStyle = W11.face; ctx.fillRect(x, y + th, w, h - th);
  ctx.restore();
  rr(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 8); ctx.strokeStyle = '#8a8a8a'; ctx.lineWidth = 1; ctx.stroke();
  return { cx: x + 1, cy: y + th, cw: w - 2, ch: h - th - 1 };
}

// classic push button (Win32 in Windows 11: light, rounded 4px, accent
// border when it is the default button)
function cBtn(ctx, label, x, y, p, { w = 86, h = 26, id = null, def = false, disabled = false, align = 'left' } = {}) {
  if (align === 'right') x -= w;
  reg(id, x, y, w, h);
  const down = id && isDown(p, id);
  ctx.save();
  if (disabled) ctx.globalAlpha = 0.45;
  rr(ctx, x + 0.5, y + 0.5 + (down ? 1 : 0), w - 1, h - 1, 4);
  ctx.fillStyle = down ? '#cce4f7' : '#fdfdfd'; ctx.fill();
  ctx.strokeStyle = def ? '#0067c0' : '#d0d0d0'; ctx.lineWidth = def ? 1.6 : 1; ctx.stroke();
  mt(ctx, label, x + w / 2, y + h / 2 + (down ? 1 : 0), { align: 'center', color: disabled ? '#6d6d6d' : '#000' });
  ctx.restore();
  if (id && p.hl === id) hlFrame(ctx, x - 3, y - 3, w + 6, h + 6);
  return w;
}

function cField(ctx, x, y, w, value, p, { id = null, h = 22, focused = false, mono = false, ph = '' } = {}) {
  reg(id, x, y, w, h);
  regTyped(id && p.hl === id, value, x, y, w, h);
  ctx.fillStyle = '#fff'; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = focused ? '#0067c0' : '#7a7a7a'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  if (focused) { ctx.fillStyle = '#0067c0'; ctx.fillRect(x, y + h - 2, w, 2); }
  ctx.save(); ctx.beginPath(); ctx.rect(x + 2, y, w - 4, h); ctx.clip();
  const tw = value ? ct(ctx, value, x + 4, y + h / 2, { font: mono ? UI.mono : W11.dlg, size: mono ? 11.5 : 12 }) : 0;
  if (!value && ph) ct(ctx, ph, x + 4, y + h / 2, { color: '#888' });
  if (focused && p.blink) { ctx.fillStyle = '#000'; ctx.fillRect(x + 5 + tw, y + 4, 1, h - 8); }
  ctx.restore();
  if (id && p.hl === id && value) hlFrame(ctx, x - 3, y - 3, Math.min(w, tw + 14) + 6, h + 6);
}

function cRadio(ctx, x, y, on, label, p, { id = null, size = 12, weight = 400 } = {}) {
  ctx.beginPath(); ctx.arc(x + 7, y, 6.5, 0, Math.PI * 2);
  ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = on ? '#0067c0' : '#333'; ctx.lineWidth = 1; ctx.stroke();
  if (on) { ctx.beginPath(); ctx.arc(x + 7, y, 3.5, 0, Math.PI * 2); ctx.fillStyle = '#0067c0'; ctx.fill(); }
  const w = mt(ctx, label, x + 20, y, { size, weight });
  reg(id, x - 2, y - 9, w + 26, 18);
  if (id && p.hl === id) hlFrame(ctx, x - 4, y - 11, w + 30, 22);
}

function cCheck(ctx, x, y, on, label, p, { id = null } = {}) {
  rr(ctx, x, y - 6.5, 13, 13, 2);
  ctx.fillStyle = on ? '#0067c0' : '#fff'; ctx.fill(); ctx.strokeStyle = on ? '#0067c0' : '#333'; ctx.lineWidth = 1; ctx.stroke();
  if (on) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x + 3, y); ctx.lineTo(x + 5.5, y + 3); ctx.lineTo(x + 10, y - 3); ctx.stroke(); }
  const w = ct(ctx, label, x + 20, y);
  reg(id, x - 2, y - 9, w + 26, 18);
  if (id && p.hl === id) hlFrame(ctx, x - 4, y - 11, w + 30, 22);
}

// a group box: etched frame with the caption on its top edge
function cGroup(ctx, x, y, w, h, title) {
  ctx.strokeStyle = '#d5d5d5'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  if (title) {
    const tw = measure(ctx, title, 12) + 8;
    ctx.fillStyle = W11.face; ctx.fillRect(x + 6, y - 6, tw, 12);
    ct(ctx, title, x + 10, y, { size: 12 });
  }
}

// --- UAC (pt-BR, dark mode) ------------------------------------------------------------------

function uacBR(ctx, vw, vh, p) {
  ctx.fillStyle = 'rgba(0,0,0,.62)'; ctx.fillRect(0, 0, vw, vh);
  const U = p.uac, w = 456, h = 330, x = Math.round((vw - w) / 2), y = Math.round((vh - h) / 2);
  dShadow(ctx, x, y, w, h, 8, '#2b2b2b', { blur: 40, oy: 10, a: 0.6 });
  rr(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 8); ctx.strokeStyle = '#454545'; ctx.lineWidth = 1; ctx.stroke();
  wt(ctx, 'Controle de Conta de Usuário', x + 22, y + 24, { size: 12 });
  wt(ctx, '✕', x + w - 22, y + 24, { size: 12, align: 'center' });
  dLines(ctx, ['Deseja permitir que este aplicativo faça alterações no seu dispositivo?'], x + 22, y + 62, w - 44, { size: 19, lh: 26, weight: 600, color: '#fff' });
  appIcon(ctx, U.icon, x + 22, y + 128, 32);
  wt(ctx, U.app, x + 66, y + 144, { size: 15, weight: 600 });
  wt(ctx, `Fornecedor verificado: ${U.vendor || 'Martin Prikryl'}`, x + 22, y + 188, { size: 12.5, color: W11.muted });
  wt(ctx, 'Origem do arquivo: Disco rígido neste computador', x + 22, y + 208, { size: 12.5, color: W11.muted });
  wt(ctx, 'Mostrar mais detalhes', x + 22, y + 236, { size: 12.5, color: W11.accent });
  ctx.fillStyle = '#202020'; ctx.fillRect(x + 1, y + h - 68, w - 2, 67);
  const bw = (w - 56) / 2;
  reg('uac-yes', x + 22, y + h - 50, bw, 32);
  rr(ctx, x + 22, y + h - 50 + (isDown(p, 'uac-yes') ? 1 : 0), bw, 32, 4); ctx.fillStyle = isDown(p, 'uac-yes') ? '#3aa8e0' : W11.accent; ctx.fill();
  wt(ctx, 'Sim', x + 22 + bw / 2, y + h - 34, { size: 13, align: 'center', color: '#000' });
  rr(ctx, x + 34 + bw, y + h - 50, bw, 32, 4); ctx.fillStyle = '#3a3a3a'; ctx.fill();
  wt(ctx, 'Não', x + 34 + bw * 1.5, y + h - 34, { size: 13, align: 'center' });
  if (p.hl === 'uac-yes') hlFrame(ctx, x + 19, y + h - 53, bw + 6, 38);
}

// --- Windows file dialogs (pt-BR, dark mode) ---------------------------------------------------

// how far the file list of fileDialogBR scrolls: rows of 26 px from y + 134
// down to the bar of the name field (y + h - 92)
const fileDlgMaxScroll = (n, h = 470) => Math.max(0, 134 + n * 26 + 2 - (h - 92));

// s cut to fit w px: as much of the start as fits, an ellipsis, then the end
// (the last 24 characters at most), as Explorer does with long names
function midEllipsis(ctx, s, w, font) {
  ctx.font = font;
  if (ctx.measureText(s).width <= w) return s;
  const tail = s.slice(-Math.min(24, s.length - 4));
  let n = s.length - tail.length;
  while (n > 1 && ctx.measureText(`${s.slice(0, n)}…${tail}`).width > w) n--;
  return `${s.slice(0, n)}…${tail}`;
}

function fileDialogBR(ctx, vw, vh, p) {
  const d = p.fdlg, w = 760, h = 470, x = Math.round((vw - w) / 2) + 10, y = Math.round((vh - TASKBAR - h) / 2) + 6;
  dShadow(ctx, x, y, w, h, 8, '#202020', { blur: 30, oy: 8, a: 0.55 });
  ctx.save(); rr(ctx, x, y, w, h, 8); ctx.clip();
  ctx.fillStyle = '#202020'; ctx.fillRect(x, y, w, h);
  if (d.icon) appIcon(ctx, d.icon, x + 12, y + 8, 16);
  wt(ctx, d.title, x + (d.icon ? 36 : 14), y + 16, { size: 12 });
  wt(ctx, '✕', x + w - 23, y + 16, { size: 12, align: 'center' });
  // address bar and search
  wt(ctx, '←   →   ↑', x + 16, y + 50, { size: 13, color: W11.muted });
  rr(ctx, x + 96, y + 36, w - 340, 28, 4); ctx.fillStyle = '#2b2b2b'; ctx.fill();
  wt(ctx, '›  Este Computador  ›  Downloads', x + 108, y + 50, { size: 12.5 });
  rr(ctx, x + w - 232, y + 36, 216, 28, 4); ctx.fillStyle = '#2b2b2b'; ctx.fill();
  wt(ctx, 'Pesquisar em Downloads', x + w - 222, y + 50, { size: 12, color: W11.dim });
  wt(ctx, 'Organizar ▾      Nova pasta', x + 16, y + 86, { size: 12.5 });
  ctx.fillStyle = W11.line; ctx.fillRect(x, y + 102, w, 1);
  // navigation pane
  ['Início', 'Galeria', '', 'Área de Trabalho', 'Downloads', 'Documentos', 'Imagens', '', 'Este Computador', 'Rede'].forEach((n, i) => {
    const yy = y + 122 + i * 26;
    if (!n) { ctx.fillStyle = W11.line; ctx.fillRect(x + 12, yy, 150, 1); return; }
    if (n === 'Downloads') { rr(ctx, x + 8, yy - 12, 160, 24, 4); ctx.fillStyle = '#3a3a3a'; ctx.fill(); }
    ctx.fillStyle = n === 'Downloads' ? '#4cc2ff' : '#e8b04a'; ctx.fillRect(x + 20, yy - 6, 14, 11);
    wt(ctx, n, x + 44, yy, { size: 12.5 });
  });
  ctx.fillStyle = W11.line; ctx.fillRect(x + 176, y + 103, 1, h - 103 - 92);
  // files
  const lx = x + 186, lw = w - 200;
  // no "Data de modificação" column: the long image names need the room
  [['Nome', 0], ['Tipo', lw - 180], ['Tamanho', lw - 80]].forEach(([c, cx]) => wt(ctx, c, lx + cx + 30, y + 120, { size: 12, color: W11.muted }));
  // the list scrolls (d.scroll, px) inside its own pane, above the name bar
  const ly = y + 130, lh = h - 92 - 130;
  const maxSc = fileDlgMaxScroll(d.items.length, h);
  const sc = Math.max(0, Math.min(maxSc, d.scroll || 0));
  reg('fd-list', lx, ly, lw, lh);
  ctx.save(); ctx.beginPath(); ctx.rect(lx - 4, ly, lw + 8, lh); ctx.clip();
  d.items.forEach(([name, size], i) => {
    const ry = y + 134 + i * 26 - sc;
    if (ry + 24 < ly || ry > ly + lh) return;
    if (d.sel === i) { rr(ctx, lx, ry, lw, 24, 4); ctx.fillStyle = '#3d4a5c'; ctx.fill(); }
    if (ry >= ly && ry + 24 <= ly + lh) reg(`fd-${i}`, lx, ry, lw, 24);
    ctx.fillStyle = '#e6e6e6'; ctx.fillRect(lx + 10, ry + 5, 11, 14); ctx.fillStyle = '#9a9a9a'; ctx.fillRect(lx + 17, ry + 5, 4, 4);
    // a long name is cut in the middle, so its end (host-installer / deploy-stick) stays readable
    wt(ctx, midEllipsis(ctx, name, lw - 220, `400 12.5px ${W11.font}`), lx + 30, ry + 12, { size: 12.5 });
    wt(ctx, /\.img$/.test(name) ? 'Arquivo IMG' : /\.ppk$/.test(name) ? 'PuTTY Private Key File' : /\.txt$/.test(name) ? 'Documento de Te...' : 'Arquivo', lx + lw - 150, ry + 12, { size: 12, color: W11.muted });
    wt(ctx, size, lx + lw - 10, ry + 12, { size: 12, color: W11.muted, align: 'right' });
    if (p.hl === `fd-${i}`) hlFrame(ctx, lx - 2, ry - 2, lw + 4, 28);
  });
  ctx.restore();
  // scrollbar, only when the list does not fit
  if (maxSc > 0) {
    const th = Math.max(30, lh * lh / (lh + maxSc)), ty = ly + (lh - th) * sc / maxSc;
    rr(ctx, x + w - 10, ty + 2, 4, th - 4, 2); ctx.fillStyle = '#8a8a8a'; ctx.fill();
  }
  // name, type and the buttons
  const by = y + h - 82;
  ctx.fillStyle = W11.line; ctx.fillRect(x, by - 10, w, 1);
  wt(ctx, 'Nome:', x + 110, by + 13, { size: 12.5, align: 'right' });
  rr(ctx, x + 120, by, w - 400, 26, 4); ctx.fillStyle = '#2b2b2b'; ctx.fill(); ctx.fillStyle = W11.accent; ctx.fillRect(x + 120, by + 24, w - 400, 2);
  reg('fd-name', x + 120, by, w - 400, 26);
  regTyped(p.hl === 'fd-name', d.name, x + 120, by, w - 400, 26);
  ctx.save(); ctx.beginPath(); ctx.rect(x + 124, by, w - 408, 26); ctx.clip();
  const nw = wt(ctx, d.name || '', x + 128, by + 13, { size: 12.5 });
  if (p.hl === 'fd-name' && p.blink) { ctx.fillStyle = '#fff'; ctx.fillRect(x + 129 + nw, by + 6, 1, 14); }
  ctx.restore();
  if (p.hl === 'fd-name' && d.name) hlFrame(ctx, x + 122, by - 2, Math.min(w - 404, nw + 14), 30);
  rr(ctx, x + w - 268, by, 252, 26, 4); ctx.fillStyle = '#2b2b2b'; ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.rect(x + w - 262, by, 220, 26); ctx.clip();
  wt(ctx, d.filter || 'Todos os arquivos (*.*)', x + w - 258, by + 13, { size: 12 });
  ctx.restore();
  wt(ctx, '⌄', x + w - 30, by + 11, { size: 12 });
  const okw = 108;
  reg('fd-ok', x + w - 16 - okw * 2 - 8, by + 40, okw, 30);
  rr(ctx, x + w - 16 - okw * 2 - 8, by + 40 + (isDown(p, 'fd-ok') ? 1 : 0), okw, 30, 4); ctx.fillStyle = isDown(p, 'fd-ok') ? '#3aa8e0' : W11.accent; ctx.fill();
  wt(ctx, d.ok || 'Abrir', x + w - 16 - okw * 1.5 - 8, by + 55, { size: 12.5, align: 'center', color: '#000' });
  rr(ctx, x + w - 16 - okw, by + 40, okw, 30, 4); ctx.fillStyle = '#3a3a3a'; ctx.fill();
  wt(ctx, 'Cancelar', x + w - 16 - okw / 2, by + 55, { size: 12.5, align: 'center' });
  ctx.restore();
  rr(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 8); ctx.strokeStyle = '#454545'; ctx.lineWidth = 1; ctx.stroke();
  if (p.hl === 'fd-ok') hlFrame(ctx, x + w - 16 - okw * 2 - 11, by + 37, okw + 6, 36);
}

// --- PuTTYgen ------------------------------------------------------------------------------

const PG_PUB = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIK4dQm7Tz0hVJw8c2Lr9xPa1sYfN3uGbE6kWq5oZ0vHt sysadmin@onpremise-host';
const PG_FPR = 'ssh-ed25519 255 SHA256:p3Rk8VwQm1xT0bLc6YhN2sJ9aZf4Ue7GdK5iWoHq8Ec';

// layout measured on the real window (657 x 515 at 100%), scaled to 620 wide
function puttygen(ctx, vw, vh, p) {
  const G = p.pgen, w = 620, h = 486, x = Math.round((vw - w) / 2) - 30, y = Math.round((vh - TASKBAR - h) / 2);
  const f = dlgFrame(ctx, x, y, w, h, 'PuTTY Key Generator', { icon: 'puttygen', close: 'pg-close', help: true, minmax: false });
  // menu bar, white like the title bar
  ctx.fillStyle = '#fff'; ctx.fillRect(f.cx, f.cy, f.cw, 22);
  const mpos = {};
  let mx = f.cx + 2;
  for (const m of ['File', 'Key', 'Conversions', 'Help']) {
    const mw = measure(ctx, m, 12) + 12;
    mpos[m] = mx;
    if (G.menu === m) { ctx.fillStyle = '#cce8ff'; ctx.fillRect(mx, f.cy + 1, mw, 20); }
    ct(ctx, m, mx + 6, f.cy + 11);
    reg(`pg-m-${m}`, mx, f.cy + 1, mw, 20);
    if (p.hl === `pg-m-${m}`) hlFrame(ctx, mx - 2, f.cy - 1, mw + 4, 24);
    mx += mw;
  }
  const gx = f.cx + 7, gw = f.cw - 14, R = gx + gw - 12;
  // Key
  let gy = f.cy + 33;
  cGroup(ctx, gx, gy, gw, 212, 'Key');
  if (!G.key) ct(ctx, 'No key.', gx + 5, gy + 22);
  else {
    ct(ctx, 'Public key for pasting into OpenSSH authorized_keys file:', gx + 5, gy + 18);
    const bx = gx + 5, bw = gw - 10;
    ctx.fillStyle = '#fff'; ctx.fillRect(bx, gy + 28, bw, 66); ctx.strokeStyle = '#7a7a7a'; ctx.strokeRect(bx + 0.5, gy + 28.5, bw - 1, 65);
    ctx.fillStyle = '#f0f0f0'; ctx.fillRect(bx + bw - 17, gy + 29, 16, 64);
    const per = 72;
    [PG_PUB.slice(0, per), PG_PUB.slice(per)].forEach((l, i) => ct(ctx, l, bx + 4, gy + 40 + i * 15, { size: 11.5 }));
    const row = (label, value, ry) => { mt(ctx, label, gx + 5, ry + 11); cField(ctx, gx + 132, ry, gw - 137, value, p); };
    row('Key f&ingerprint:', PG_FPR, gy + 104);
    row('Key &comment:', 'sysadmin@onpremise-host', gy + 131);
    row('Key p&assphrase:', '', gy + 158);
    row('C&onfirm passphrase:', '', gy + 185);
  }
  // Actions
  gy = f.cy + 257;
  cGroup(ctx, gx, gy, gw, 96, 'Actions');
  ct(ctx, 'Generate a public/private key pair', gx + 5, gy + 25);
  cBtn(ctx, '&Generate', R, gy + 14, p, { align: 'right', w: 140, h: 23 });
  ct(ctx, 'Load an existing private key file', gx + 5, gy + 55);
  cBtn(ctx, '&Load', R, gy + 44, p, { align: 'right', w: 140, h: 23 });
  ct(ctx, 'Save the generated key', gx + 5, gy + 83);
  cBtn(ctx, '&Save private key', R, gy + 72, p, { align: 'right', w: 140, h: 23, id: 'pg-savepriv', disabled: !G.key });
  cBtn(ctx, 'Save p&ublic key', R - 146, gy + 72, p, { align: 'right', w: 140, h: 23, disabled: !G.key });
  // Parameters
  gy = f.cy + 365;
  cGroup(ctx, gx, gy, gw, 82, 'Parameters');
  ct(ctx, 'Type of key to generate:', gx + 5, gy + 17);
  [['&RSA', 'RSA'], ['&DSA', 'DSA'], ['&ECDSA', 'ECDSA'], ['EdD&SA', 'EdDSA'], ['SSH-&1 (RSA)', 'SSH-1']].forEach(([t, k], i) =>
    cRadio(ctx, gx + 4 + [0, 118, 234, 351, 468][i], gy + 32, G.key ? k === 'EdDSA' : k === 'RSA', t, p));
  mt(ctx, G.key ? 'Cur&ve to use for generating this key:' : 'Number of &bits in a generated key:', gx + 5, gy + 61);
  cField(ctx, R - 110, gy + 50, 110, G.key ? 'Ed25519 (255 bits)' : '2048', p);
  // Conversions menu
  if (G.menu === 'Conversions') {
    const items = ['Import key', 'Export OpenSSH key', 'Export OpenSSH key (force new file format)', 'Export ssh.com key'];
    const dx = mpos.Conversions, dy = f.cy + 21, dw = 280, dh = items.length * 24 + 6;
    dShadow(ctx, dx, dy, dw, dh, 2, '#fff', { blur: 10, oy: 3, a: 0.3 });
    ctx.strokeStyle = '#ccc'; ctx.strokeRect(dx + 0.5, dy + 0.5, dw - 1, dh - 1);
    items.forEach((it, i) => {
      const iy = dy + 3 + i * 24, id = i === 0 ? 'pg-import' : null;
      if (id && (isDown(p, id) || p.hl === id)) { ctx.fillStyle = '#cce8ff'; ctx.fillRect(dx + 3, iy, dw - 6, 24); }
      ct(ctx, it, dx + 28, iy + 12, { color: i && !G.key ? '#8a8a8a' : '#000' });
      if (id) reg(id, dx + 3, iy, dw - 6, 24);
    });
  }
}

// --- PuTTY Configuration --------------------------------------------------------------------

// the category tree, as the dialog lists it (depth, label, expandable)
const PC_TREE = [
  [0, 'Session', 1], [1, 'Logging'], [0, 'Terminal', 1], [1, 'Keyboard'], [1, 'Bell'], [1, 'Features'],
  [0, 'Window', 1], [1, 'Appearance'], [1, 'Behaviour'], [1, 'Translation'], [1, 'Selection', 2], [1, 'Colours'],
  [0, 'Connection', 1], [1, 'Data'], [1, 'Proxy'], [1, 'SSH', 2], [1, 'Serial'], [1, 'Telnet'], [1, 'Rlogin'], [1, 'SUPDUP'],
];
// Connection > SSH opened, then Auth opened (what the operator expands)
const PC_SSH = [[2, 'Kex'], [2, 'Host keys'], [2, 'Cipher'], [2, 'Auth', 1], [3, 'Credentials'], [3, 'GSSAPI'], [2, 'TTY'], [2, 'X11'], [2, 'Tunnels'], [2, 'Bugs'], [2, 'More bugs']];

function pcTree(open) {
  if (!open) return PC_TREE;
  const i = PC_TREE.findIndex(t => t[1] === 'SSH');
  return [...PC_TREE.slice(0, i), [1, 'SSH', 1], ...PC_SSH, ...PC_TREE.slice(i + 1)];
}

function puttyConfig(ctx, vw, vh, p) {
  const C = p.pc, w = 560, h = 540, x = Math.round((vw - w) / 2), y = Math.round((vh - TASKBAR - h) / 2);
  const f = dlgFrame(ctx, x, y, w, h, 'PuTTY Configuration', { icon: 'putty', close: 'pc-close', help: true, minmax: false });
  // category tree
  const tx = f.cx + 10, ty = f.cy + 26, tw = 184, th = h - 31 - 26 - 52;
  ct(ctx, 'Category:', tx, f.cy + 14);
  ctx.fillStyle = '#fff'; ctx.fillRect(tx, ty, tw, th); ctx.strokeStyle = '#7a7a7a'; ctx.strokeRect(tx + 0.5, ty + 0.5, tw - 1, th - 1);
  const tree = pcTree(C.ssh), rowH = 17.5, vis = Math.floor((th - 6) / rowH);
  const selIdx = tree.findIndex(t => t[1] === (C.cat === 'auth' ? 'Credentials' : 'Session'));
  const first = Math.max(0, Math.min(tree.length - vis, selIdx - vis + 3));
  ctx.save(); ctx.beginPath(); ctx.rect(tx + 1, ty + 1, tw - 2, th - 2); ctx.clip();
  tree.slice(first, first + vis + 1).forEach(([d, label, kids], k) => {
    const ry = ty + 4 + k * rowH + rowH / 2, lx = tx + 10 + d * 16;
    // dotted connectors
    ctx.fillStyle = '#a0a0a0';
    for (let dx = 0; dx < 8; dx += 2) ctx.fillRect(lx - 8 + dx + (kids ? 8 : 0), ry, 1, 1);
    if (kids) {
      ctx.fillStyle = '#fff'; ctx.fillRect(lx - 4, ry - 4, 9, 9); ctx.strokeStyle = '#919191'; ctx.strokeRect(lx - 3.5, ry - 3.5, 8, 8);
      ctx.fillStyle = '#000'; ctx.fillRect(lx - 1.5, ry, 5, 1);
      if (kids === 2) ctx.fillRect(lx + 0.5, ry - 2, 1, 5);
    }
    const id = label === 'Credentials' ? 'pc-cred' : label === 'Session' ? 'pc-session' : label === 'SSH' ? 'pc-ssh' : label === 'Auth' ? 'pc-auth' : null;
    const sel = first + k === selIdx;
    const lw = measure(ctx, label, 12) + 6;
    if (sel) { ctx.fillStyle = '#0078d7'; ctx.fillRect(lx + 9, ry - 8, lw, 16); }
    ct(ctx, label, lx + 12, ry, { color: sel ? '#fff' : '#000' });
    if (id) { reg(id, lx + 7, ry - 9, lw + 4, 18); if (p.hl === id) hlFrame(ctx, lx + 6, ry - 10, lw + 8, 20); }
  });
  ctx.restore();
  // scrollbar of the tree when it is longer than the box
  if (tree.length > vis) {
    ctx.fillStyle = '#f0f0f0'; ctx.fillRect(tx + tw - 17, ty + 1, 16, th - 2);
    ctx.fillStyle = '#c2c2c2'; ctx.fillRect(tx + tw - 13, ty + 14 + (th - 40) * first / tree.length, 8, (th - 28) * vis / tree.length);
  }
  // right panel
  const px = tx + tw + 12, pw = f.cx + f.cw - 10 - px;
  if (C.cat === 'auth') {
    ct(ctx, 'Credentials to authenticate with', px + 4, f.cy + 16);
    ctx.fillStyle = '#a0a0a0'; ctx.fillRect(px, f.cy + 30, pw, 1);
    cGroup(ctx, px, f.cy + 46, pw, 150, 'Public-key authentication');
    ct(ctx, 'Private key file for authentication:', px + 10, f.cy + 66);
    cField(ctx, px + 10, f.cy + 78, pw - 20, C.key || '', p, { id: 'pc-key' });
    cBtn(ctx, 'Browse...', px + pw - 10, f.cy + 106, p, { align: 'right', id: 'pc-browse', w: 80 });
    ct(ctx, 'Certificate to use with the private key (optional):', px + 10, f.cy + 142);
    cField(ctx, px + 10, f.cy + 154, pw - 108, '', p);
    cBtn(ctx, 'Browse...', px + pw - 10, f.cy + 153, p, { align: 'right', w: 80 });
    cGroup(ctx, px, f.cy + 212, pw, 64, 'Authentication plugin (optional)');
    ct(ctx, 'Plugin command to run', px + 10, f.cy + 232);
    cField(ctx, px + 10, f.cy + 244, pw - 20, '', p);
  } else {
    ct(ctx, 'Basic options for your PuTTY session', px + 4, f.cy + 16);
    ctx.fillStyle = '#a0a0a0'; ctx.fillRect(px, f.cy + 30, pw, 1);
    cGroup(ctx, px, f.cy + 46, pw, 112, 'Specify the destination you want to connect to');
    ct(ctx, 'Host Name (or IP address)', px + 10, f.cy + 66);
    ct(ctx, 'Port', px + pw - 70, f.cy + 66);
    cField(ctx, px + 10, f.cy + 78, pw - 96, C.host || '', p, { id: 'pc-host', focused: p.focus === 'pc-host' });
    cField(ctx, px + pw - 70, f.cy + 78, 60, '22', p);
    ct(ctx, 'Connection type:', px + 10, f.cy + 116);
    cRadio(ctx, px + 12, f.cy + 136, true, 'SSH', p);
    cRadio(ctx, px + 72, f.cy + 136, false, 'Serial', p);
    cRadio(ctx, px + 142, f.cy + 136, false, 'Other:', p);
    cField(ctx, px + 210, f.cy + 126, pw - 220, 'Telnet', p);
    ct(ctx, '⌄', px + pw - 22, f.cy + 135);
    cGroup(ctx, px, f.cy + 172, pw, 196, 'Load, save or delete a stored session');
    ct(ctx, 'Saved Sessions', px + 10, f.cy + 192);
    cField(ctx, px + 10, f.cy + 204, pw - 100, C.saved || '', p, { id: 'pc-saved', focused: p.focus === 'pc-saved' });
    ctx.fillStyle = '#fff'; ctx.fillRect(px + 10, f.cy + 230, pw - 100, 128); ctx.strokeStyle = '#7a7a7a'; ctx.strokeRect(px + 10.5, f.cy + 230.5, pw - 101, 127);
    ['Default Settings', ...(C.sessions || [])].forEach((s2, i) => {
      const ry = f.cy + 242 + i * 18, sel = C.selSession === s2;
      if (sel) { ctx.fillStyle = '#0078d7'; ctx.fillRect(px + 12, ry - 8, pw - 104, 17); }
      ct(ctx, s2, px + 16, ry, { color: sel ? '#fff' : '#000' });
      if (i) reg(`pc-s${i}`, px + 12, ry - 8, pw - 104, 17);
    });
    cBtn(ctx, 'Load', px + pw - 10, f.cy + 230, p, { align: 'right', w: 76 });
    cBtn(ctx, 'Save', px + pw - 10, f.cy + 262, p, { align: 'right', w: 76, id: 'pc-save' });
    cBtn(ctx, 'Delete', px + pw - 10, f.cy + 294, p, { align: 'right', w: 76 });
    ct(ctx, 'Close window on exit:', px + 4, f.cy + 388);
    cRadio(ctx, px + 12, f.cy + 410, false, 'Always', p);
    cRadio(ctx, px + 92, f.cy + 410, false, 'Never', p);
    cRadio(ctx, px + 168, f.cy + 410, true, 'Only on clean exit', p);
  }
  // bottom buttons
  const by = y + h - 40;
  cBtn(ctx, 'About', f.cx + 10, by, p, { w: 76 });
  cBtn(ctx, 'Help', f.cx + 94, by, p, { w: 76 });
  cBtn(ctx, 'Open', x + w - 96, by, p, { align: 'right', w: 80, id: 'pc-open', def: true });
  cBtn(ctx, 'Cancel', x + w - 10, by, p, { align: 'right', w: 80 });
}

// PuTTY's first connection to a server: the host key is not cached
function puttyAlert(ctx, vw, vh, p) {
  const w = 540, h = 340, x = Math.round((vw - w) / 2) + 20, y = Math.round((vh - TASKBAR - h) / 2) + 10;
  const f = dlgFrame(ctx, x, y, w, h, 'PuTTY Security Alert', { icon: 'putty', minmax: false });
  ctx.fillStyle = '#fff'; ctx.fillRect(f.cx, f.cy, f.cw, f.ch - 50);
  // warning triangle
  ctx.beginPath(); ctx.moveTo(f.cx + 36, f.cy + 18); ctx.lineTo(f.cx + 54, f.cy + 50); ctx.lineTo(f.cx + 18, f.cy + 50); ctx.closePath();
  ctx.fillStyle = '#f7c325'; ctx.fill();
  ct(ctx, '!', f.cx + 36, f.cy + 40, { size: 15, weight: 700, align: 'center' });
  let yy = f.cy + 22;
  const L = (s2, o = {}) => { yy = dLines(ctx, [s2], f.cx + 70, yy, f.cw - 90, { size: 12, lh: 17, color: '#000', ...o }); };
  L('The host key is not cached for this server:');
  L(`    ${IP} (port 22)`, { weight: 600 });
  L('You have no guarantee that the server is the computer you think it is.');
  yy += 6;
  L("The server's ssh-ed25519 key fingerprint is:");
  L(`    ssh-ed25519 255 ${FPR}`, { weight: 600 });
  yy += 6;
  L('If you trust this host, press "Accept" to add the key to PuTTY\'s cache and carry on connecting.');
  L('If you want to carry on connecting just once, without adding the key to the cache, press "Connect Once".');
  L('If you do not trust this host, press "Cancel" to abandon the connection.');
  const by = y + h - 38;
  cBtn(ctx, 'More info...', f.cx + 12, by, p, { w: 90 });
  cBtn(ctx, 'Help', f.cx + 110, by, p, { w: 70 });
  cBtn(ctx, 'Cancel', x + w - 12, by, p, { align: 'right', w: 80 });
  cBtn(ctx, 'Connect Once', x + w - 100, by, p, { align: 'right', w: 96 });
  cBtn(ctx, 'Accept', x + w - 204, by, p, { align: 'right', w: 80, id: 'pa-accept', def: true });
}

// --- the PuTTY terminal window (term.js draws the grid inside) --------------------------------

// draws the desktop, the taskbar and the window frame; returns the client
// area in canvas px and the scale of the grid in it
function drawTermWindow(ctx, W, H, term) {
  const win = term.win;
  ctx.save();
  ctx.scale(ZOOM, ZOOM);
  const vw = W / ZOOM, vh = H / ZOOM;
  PG.next = {}; PG.fixed = true; PG.vw = vw; PG.vh = vh;
  const p = { ...DESK0, ...(win.desk || {}), running: ['putty'], front: 'putty' };
  deskWin(ctx, vw, vh, p);
  const gw = term.cols * term.cellW + term.padX * 2, gh = term.rows * term.cellH + term.padY * 2;
  let x, y, w, h, k;
  if (win.max) {
    x = 0; y = 0; w = vw; h = vh - TASKBAR;
    k = Math.min((w * ZOOM) / gw, ((h - 31) * ZOOM) / gh);
  } else {
    k = 1;
    w = gw / ZOOM + 2; h = gh / ZOOM + 32;
    x = Math.round((vw - w) / 2) - 40; y = Math.round((vh - TASKBAR - h) / 2);
    dShadow(ctx, x, y, w, h, 8, '#000');
  }
  ctx.save(); rr(ctx, x, y, w, h, win.max ? 0 : 8); ctx.clip();
  ctx.fillStyle = '#fff'; ctx.fillRect(x, y, w, 31);
  appIcon(ctx, 'putty', x + 10, y + 8, 16);
  ct(ctx, win.title, x + 34, y + 16, { size: 12 });
  ctx.strokeStyle = '#000'; ctx.lineWidth = 1;
  ct(ctx, '—', x + w - 115, y + 16, { size: 11, align: 'center' });
  if (win.max) { ctx.strokeRect(x + w - 72, y + 13, 8, 8); ctx.strokeRect(x + w - 70, y + 11, 8, 8); }
  else ctx.strokeRect(x + w - 74, y + 11, 10, 10);
  ct(ctx, '✕', x + w - 23, y + 17, { size: 12, align: 'center' });
  reg('pt-max', x + w - 92, y, 46, 31);
  if (win.hl === 'pt-max') hlFrame(ctx, x + w - 92, y + 1, 46, 29);
  ctx.restore();
  if (!win.max) { rr(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 8); ctx.strokeStyle = '#6b6b6b'; ctx.lineWidth = 1; ctx.stroke(); }
  // a pointer over the frame (maximize click), page-style
  PG.rects = PG.next; PG.scroll = 0;
  if (win.ptr) drawPointer(ctx, { ptr: win.ptr, click: win.click });
  ctx.restore();
  return { x: x * ZOOM + 1, y: (y + 31) * ZOOM, w: (w - 2) * ZOOM, h: (h - 32) * ZOOM, k };
}
