// The screens of the update, drawn on the notebook canvas (term.page):
//
//   portal    Admin > Gateway > Provisionamento, where config-vN.tar is made.
//             A picture of the real template rendered in Portuguese; only the
//             fields the operator fills are drawn over it
//   gw-login, gw-home, gw-upload
//             the gateway web interface of build 231 (V.10.24.01). Positions,
//             colours, texts and fonts were measured on the real page running
//             at 1234 px; PageUploadConfig is the component behind gw-upload
//   Wi-Fi     the network list of the notebook (Ubuntu or Windows 11)

const imgOf = src => { const i = new Image(); i.src = src; return i; };
const IMGS = Object.fromEntries(Object.entries(ASSET_IMGS).map(([k, v]) => [k, imgOf(v)]));
const imgsReady = () => Object.values(IMGS).every(i => i.complete);

const ROB = 'Roboto, sans-serif';
const GC = { navy: '#0c3a68', menu: '#6c8ba9', drawer: '#b0bec5', active: '#909ca8', page: '#eeeeee', box: '#dddddd', neg: '#c10015', black: '#000000', g60: 'rgba(0,0,0,.6)', g54: 'rgba(0,0,0,.54)', bar: '#e3bd63', ok: '#a5dc86', pos: '#21ba45' };

const rob = (ctx, s, x, y, o = {}) => txt(ctx, s, x, y, { font: ROB, color: GC.black, ...o });

// Material Icons glyph by its ligature name, centred on (x, y)
function mi(ctx, name, x, y, size = 24, color = '#000') {
  ctx.save();
  ctx.fontKerning = 'auto';
  ctx.font = `400 ${size}px "Material Icons"`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = color;
  ctx.fillText(name, x, y + size / 2);
  ctx.restore();
}

// --- browser window --------------------------------------------------------------------

const TAB_H = 34, BAR_H = 38, CHROME_H = TAB_H + BAR_H;

function drawChrome(ctx, W, p, blink) {
  ctx.fillStyle = '#1c1b1f'; ctx.fillRect(0, 0, W, TAB_H);
  const title = p.tabTitle || 'Nova aba';
  rr(ctx, 6, 4, 214, TAB_H + 6, 8); ctx.fillStyle = '#42414d'; ctx.fill();
  const icon = IMGS[p.tabIcon];
  if (icon) ctx.drawImage(icon, 16, 11, 16, 16);
  txt(ctx, title, icon ? 40 : 18, 20, { size: 13, color: '#fbfbfe' });
  txt(ctx, '✕', 204, 20, { size: 11, color: '#d6d6dc', align: 'center' });
  txt(ctx, '+', 240, 19, { size: 18, color: '#d6d6dc', align: 'center' });
  ctx.fillStyle = '#42414d'; ctx.fillRect(0, TAB_H, W, BAR_H);
  const ty = TAB_H + BAR_H / 2;
  const ico = (s, x, c = '#e4e4ea') => txt(ctx, s, x, ty, { size: 17, color: c, align: 'center' });
  ico('←', 28); ico('→', 58, '#8f8f9d'); ico('↻', 88);
  const ux = 170, uw = W - 340, uh = 28, uy = ty - uh / 2;
  rr(ctx, ux, uy, uw, uh, 5); ctx.fillStyle = '#1c1b22'; ctx.fill();
  if (p.focus === 'url') { ctx.strokeStyle = '#00ddff'; ctx.lineWidth = 1.5; ctx.stroke(); }
  if (p.urlEdit != null) {
    const tw = p.urlEdit ? txt(ctx, p.urlEdit, ux + 16, ty, { size: 15, color: '#fbfbfe' }) : 0;
    if (!p.urlEdit) txt(ctx, 'Pesquise ou digite um endereço', ux + 16, ty, { size: 15, color: '#9e9ea6' });
    if (blink) { ctx.fillStyle = '#fbfbfe'; ctx.fillRect(ux + 17 + tw, ty - 9, 1.2, 18); }
    if (p.hl === 'url' && p.urlEdit) { hlFrame(ctx, ux + 11, ty - 12, tw + 10, 24); PG.urlHl = { x: ux + 11, y: ty - 12, w: tw + 10, h: 24 }; }
  } else if (p.url) {
    let x = ux + 8;
    if (p.insecure) {
      // plain http: the browser says so beside the address
      ctx.font = `400 13px ${UI.font}`;
      const w = ctx.measureText('Não seguro').width + 34;
      rr(ctx, x - 2, uy + 3, w, uh - 6, 4); ctx.fillStyle = '#52515e'; ctx.fill();
      ctx.strokeStyle = '#e4e4ea'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x + 11, ty, 6, 0, Math.PI * 2); ctx.stroke();
      txt(ctx, '!', x + 11, ty + 0.5, { size: 10, color: '#e4e4ea', align: 'center', weight: 700 });
      txt(ctx, 'Não seguro', x + 23, ty, { size: 13, color: '#e4e4ea' });
      x += w + 8;
    } else { mi(ctx, 'lock', x + 10, ty, 15, '#d6d6dc'); x += 26; }
    const [, host, rest] = p.url.match(/^([^/]+)(.*)$/);
    const w = txt(ctx, host, x, ty, { size: 15, color: '#fbfbfe' });
    if (rest) txt(ctx, rest, x + w, ty, { size: 15, color: '#9e9ea6' });
  }
  txt(ctx, '☆', ux + uw - 18, ty, { size: 16, color: '#d6d6dc', align: 'center' });
  ico('⤓', W - 130, p.dl ? '#00ddff' : '#e4e4ea'); ico('◉', W - 92); ico('≡', W - 28);
}

// --- portal: Provisionamento do Gateway ---------------------------------------------------

const PS = 1.6;                        // px of the picture per CSS px
const P_SIDE = 240, P_HEAD = 60, P_H = 1006;
const PLEX = '"IBM Plex Sans", sans-serif';

function drawPortal(ctx, vw, vh, p) {
  const im = IMGS.portal;
  PG.contentH = P_H; PG.next = {}; PG.fixed = false;
  const sc = clampScroll(scrollOf(p.scroll));
  ctx.fillStyle = '#141c2b'; ctx.fillRect(0, 0, vw, vh);
  if (im.complete) ctx.drawImage(im, P_SIDE * PS, P_HEAD * PS, 1974 - P_SIDE * PS, (P_H - P_HEAD) * PS, P_SIDE, P_HEAD - sc, vw - P_SIDE, P_H - P_HEAD);
  ctx.save();
  ctx.translate(0, -sc);
  const field = (id, x, y, s, { cover = false } = {}) => {
    const w = 170.6, h = 37;
    reg(id, x, y, w, h);
    regTyped(p.hl === id && id !== 'plant', s, x, y, w, h);
    if (cover) { ctx.fillStyle = '#293650'; ctx.fillRect(x + 8, y + 5, w - 34, h - 10); }
    let tw = 0;
    if (s) tw = txt(ctx, s, x + 14, y + 17, { size: 14, color: '#fff', font: PLEX });
    if (p.focus === id) {
      rr(ctx, x - 0.5, y - 0.5, w + 1, h + 1, 4); ctx.strokeStyle = '#5b8cff'; ctx.lineWidth = 1.5; ctx.stroke();
      if (p.blink && id !== 'plant') { ctx.fillStyle = '#fff'; ctx.fillRect(x + 15 + tw, y + 9, 1.2, 18); }
    }
    if (p.hl === id) hlFrame(ctx, x - 4, y - 4, w + 8, h + 8);
  };
  field('plant', 289.4, 284.6, p.plant, { cover: !!p.plant });
  field('netname', 289.4, 515.2, p.netname);
  reg('portal-dns', 490, 724.6, 170.6, 37);
  if (p.hl === 'portal-dns') hlFrame(ctx, 486, 720.6, 178.6, 45);
  reg('portal-pass', 690, 558, 170, 22);
  if (p.hl === 'portal-pass') hlFrame(ctx, 684, 556, 178, 26);
  reg('portal-gen', 273, 887, 116.4, 37.4);
  if (p.hl === 'portal-gen') hlFrame(ctx, 269, 883, 124.4, 45.4);
  if (p.click === 'portal-gen') { rr(ctx, 273, 887, 116.4, 37.4, 4); ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fill(); }
  if (p.plantOpen) {
    const x = 289.4, y = 322, w = 190;
    ctx.fillStyle = '#293650'; ctx.fillRect(x, y, w, 52); ctx.strokeStyle = '#5a6788'; ctx.lineWidth = 1; ctx.strokeRect(x, y, w, 52);
    ctx.fillStyle = '#3a6ee8'; ctx.fillRect(x, y + 26, w, 26);
    txt(ctx, 'Selecione uma fábrica', x + 10, y + 13, { size: 13.5, color: '#dfe5f3', font: PLEX });
    txt(ctx, 'Fábrica 1', x + 10, y + 39, { size: 13.5, color: '#fff', font: PLEX });
    reg('plant-1', x, y + 26, w, 26);
  }
  ctx.restore();
  // fixed side menu and header
  PG.fixed = true;
  if (im.complete) {
    ctx.drawImage(im, 0, 0, P_SIDE * PS, 880, 0, 0, P_SIDE, 550);
    ctx.fillStyle = '#1c273c'; ctx.fillRect(0, 550, P_SIDE, vh - 550);
    ctx.drawImage(im, P_SIDE * PS, 0, 1974 - P_SIDE * PS, P_HEAD * PS, P_SIDE, 0, vw - P_SIDE, P_HEAD);
  }
  reg('portal-menu', 40, 290, 160, 30);
  if (p.hl === 'portal-menu') hlFrame(ctx, 34, 290, 160, 30);
  if (p.toast) {
    const x = vw - 372, y = 76, w = 350;
    dShadow(ctx, x, y, w, 74, 4, '#10b759', { blur: 16, oy: 4 });
    mi(ctx, 'warning', x + 24, y + 37, 22, '#fff');
    txt(ctx, 'Sucesso', x + 50, y + 22, { size: 14, weight: 700, color: '#fff', font: PLEX });
    txt(ctx, p.toast, x + 50, y + 50, { size: 13.5, color: '#fff', font: PLEX });
    txt(ctx, '×', x + w - 20, y + 20, { size: 19, color: '#fff', align: 'center' });
  }
  if (p.dl) drawDownloads(ctx, vw, p.dl);
  PG.scroll = sc;
}

// --- gateway web interface ---------------------------------------------------------------

// text field of the login (icon, white text, label that floats when filled)
function loginField(ctx, p, id, icon, label, y, blink) {
  const x = 484.6, w = 248.9, v = p[id];
  const s = typeof v === 'number' ? '•'.repeat(v) : v || '';
  const on = p.focus === id;
  reg(id, x, y - 28, w, 56);
  mi(ctx, icon, x + 12, y, 24, 'rgba(255,255,255,.72)');
  if (s || on) rob(ctx, label, x + 36, y - 16, { size: 12, color: on ? '#9fb6ff' : 'rgba(255,255,255,.75)' });
  else rob(ctx, label, x + 36, y - 1, { size: 16, color: '#fff' });
  const tw = s ? rob(ctx, s, x + 36, y + 6, { size: typeof v === 'number' ? 17 : 14, color: '#fff', spacing: typeof v === 'number' ? 1.5 : 0 }) : 0;
  if (on && blink) { ctx.fillStyle = '#fff'; ctx.fillRect(x + 37 + tw, y - 3, 1.2, 17); }
  ctx.fillStyle = on ? '#7f9bff' : 'rgba(255,255,255,.32)'; ctx.fillRect(x, y + 27, w, on ? 2 : 1);
}

function gwLogin(ctx, vw, vh, p, blink) {
  const im = IMGS.fundo, k = Math.max(vw / 1920, vh / 1277);
  ctx.fillStyle = '#05060c'; ctx.fillRect(0, 0, vw, vh);
  if (im.complete) ctx.drawImage(im, (vw - 1920 * k) / 2, (vh - 1277 * k) / 2, 1920 * k, 1277 * k);
  const o = (vh - 684) / 2;
  if (IMGS.logo.complete) ctx.drawImage(IMGS.logo, 525, 170 + o, 183, 183 * 302 / 843);
  rob(ctx, 'Gateway Configuration Interface', 616.9, 270 + o, { size: 16, weight: 700, color: '#fff', align: 'center' });
  loginField(ctx, p, 'guser', 'perm_identity', 'User', 335 + o, blink);
  loginField(ctx, p, 'gpass', 'lock_open', 'Password', 416 + o, blink);
  const y = 484 + o + (p.click === 'glogin' ? 1 : 0);
  reg('glogin', 509, y, 200, 36);
  rr(ctx, 509, y, 200, 36, 3); ctx.fillStyle = p.click === 'glogin' ? '#2b379f' : '#1a237e'; ctx.fill();
  rob(ctx, 'LOGIN', 609, y + 18, { weight: 500, color: '#fff', align: 'center' });
  if (p.hl === 'glogin') hlFrame(ctx, 505, y - 4, 208, 44);
}

const GW_MENU = [['home', 'Home', 'gw-home'], ['send', 'Quick Start'], ['cloud_upload', 'Upload Config', 'gw-upload'], ['cloud_download', 'OPC List']];
const GW_ADV = [['settings', 'System', 1], ['language', 'Network', 1], ['history', 'Log', 1], ['perm_identity', 'User Access'], ['assignment_turned_in', 'Preferences']];

function gwFrame(ctx, vw, vh, p) {
  // drawer
  ctx.fillStyle = GC.drawer; ctx.fillRect(0, 0, 300, vh);
  ctx.fillStyle = GC.menu; ctx.fillRect(1, 1, 297, 66);
  rob(ctx, 'Menu', 149, 20, { size: 18, color: '#fff', align: 'center', spacing: 0.15 });
  rob(ctx, `ID: ${GW_ID}`, 149, 47, { size: 18, weight: 700, color: '#fff', align: 'center', spacing: 0.15 });
  const item = (icon, label, y, { on = false, arrow = false, id = null } = {}) => {
    reg(id, 1, y, 297, 37);
    if (on) { ctx.fillStyle = GC.active; ctx.fillRect(1, y, 297, 37); }
    else if (id && p.click === id) { ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(1, y, 297, 37); }
    mi(ctx, icon, 29, y + 18.5, 24, on ? '#fff' : '#000');
    rob(ctx, label, 73, y + 18.5, { color: on ? '#fff' : '#000' });
    if (arrow) mi(ctx, 'keyboard_arrow_down', 270, y + 18.5, 22, 'rgba(0,0,0,.5)');
    if (id && p.hl === id) hlFrame(ctx, 5, y + 2, 288, 33);
  };
  GW_MENU.forEach(([ic, l, v], i) => item(ic, l, 77 + i * 37, { on: v === p.view, id: v && `menu-${v}` }));
  ctx.fillStyle = 'rgba(0,0,0,.14)'; ctx.fillRect(1, 233, 297, 1);
  rob(ctx, 'Advanced', 149, 261, { size: 18, color: '#fff', align: 'center', spacing: 0.15 });
  GW_ADV.forEach(([ic, l, a], i) => item(ic, l, 291.8 + i * 37, { arrow: !!a }));
  ctx.strokeStyle = 'rgba(0,0,0,.14)'; ctx.lineWidth = 1; ctx.strokeRect(0.5, 0.5, 298, 485);
  rob(ctx, 'V.10.24.01', 15, vh - 27, { weight: 700 });
  ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(299, 0, 1, vh);
  // header
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
  ctx.fillStyle = GC.navy; ctx.fillRect(300, 0, vw - 300, 50);
  ctx.restore();
  mi(ctx, 'menu', 328.8, 25, 24, '#fff');
  rob(ctx, 'Gateway - Configuration Interface', 357.6, 24.5, { size: 21, color: '#fff', spacing: 0.21 });
  mi(ctx, 'login', vw - 66, 25.5, 14, '#fff');
  rob(ctx, 'Logout', vw - 56, 25, { color: '#fff' });
  // footer: languages
  ctx.fillStyle = GC.page; ctx.fillRect(300, vh - 26, vw - 300, 26);
  ['flagPt', 'flagEn', 'flagEs'].forEach((f, i) => { if (IMGS[f].complete) ctx.drawImage(IMGS[f], vw - 95 + i * 34, vh - 25, 20, 20); });
}

const HOME_TXT = [
  [101, 1, 'Welcome to the Semeq Gateway Configuration Interface.'],
  [146, 0, 'There are basic and advanced options to support the users. It is recommended use the Quick Start Guide if is the first'],
  [174, 0, 'access. The Quick Start Guide will drive the user with the minimal requirements to start up the Gateway in operate mode.'],
  [218, 0, 'The advanced menu can be access directly by the advanced users. It is located just below the Quick Start.'],
  [262, 0, 'Check the tips available for each options in the Quick Start and in the advanced options.'],
  [309, 1, 'Gateway Characterizes'],
  [354, 0, 'The Semeq Gateway has the interfaces to establish the connection with the wireless or wired network. It can be setup to'],
  [382, 0, 'work individually or together with the another interfaces and generate more system availability. Gateway energization is a'],
  [410, 0, 'very important item and improve the system availability. Keep the power separated of the machinery instrumentation'],
  [438, 0, 'panel whenever possible.'],
  [482, 0, 'The Semeq Gateway use one wireless internet to setup the parameters and it can be used as a access point (AP) to'],
  [510, 0, 'provide network connection to the another Gateways. It is recommended to use when the main Access Point does not'],
  [538, 0, 'provide a good Wi-Fi signal coverage in the area. The AP resource can managed up to three Gateways. There is no'],
  [566, 0, 'recommended use the AP to another application except for the use of the online monitoring system itself.'],
  [613, 1, 'Menu Options'],
];

function gwHome(ctx, vw, vh) {
  ctx.fillStyle = GC.page; ctx.fillRect(300, 50, vw - 300, vh - 50);
  ctx.fillStyle = '#fff'; ctx.fillRect(315, 65, vw - 330, vh - 65);
  for (const [y, h, s] of HOME_TXT) rob(ctx, s, 330, y, h ? { size: 24, color: GC.navy } : { size: 16, spacing: 0.02 });
}

// a Quasar button with an icon; `on` false is the disabled look (opacity .7)
function gBtn(ctx, p, id, label, icon, x, y, w, { color = GC.navy, outline = false, on = true, h = 36, size = 24 } = {}) {
  reg(id, x, y, w, h);
  const down = p.click === id;
  ctx.save();
  if (!on) ctx.globalAlpha = 0.7;
  if (outline) {
    if (down) { rr(ctx, x, y, w, h, 3); ctx.fillStyle = 'rgba(12,58,104,.15)'; ctx.fill(); }
    rr(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 3); ctx.strokeStyle = color; ctx.lineWidth = 1; ctx.stroke();
  } else {
    ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 4; ctx.shadowOffsetY = 1.5;
    rr(ctx, x, y, w, h, 3); ctx.fillStyle = down ? '#1f5288' : color; ctx.fill();
    ctx.shadowColor = 'transparent';
  }
  const fg = outline ? color : '#fff';
  ctx.font = `500 14px ${ROB}`;
  const tw = ctx.measureText(label).width, iw = icon ? size + 12 : 0, x0 = x + (w - tw - iw) / 2;
  if (icon) mi(ctx, icon, x0 + size / 2, y + h / 2, size, fg);
  rob(ctx, label, x0 + iw, y + h / 2 + 0.5, { weight: 500, color: fg });
  ctx.restore();
  if (p.hl === id) hlFrame(ctx, x - 4, y - 4, w + 8, h + 8);
}

const bLine = (ctx, b, s, x, y) => { const w = rob(ctx, b, x, y, { weight: 700, color: GC.navy }); if (s) rob(ctx, s, x + w + 4, y); return w; };

function gwUpload(ctx, vw, vh, p) {
  ctx.fillStyle = GC.page; ctx.fillRect(300, 50, vw - 300, vh - 50);
  const cfg = p.cfg, dy = cfg ? 262 : 0;
  ctx.fillStyle = '#fff'; ctx.fillRect(315, 112, 904, 281 + dy);
  ctx.fillStyle = GC.navy; ctx.fillRect(315, 65, 904, 47);
  mi(ctx, 'cloud_upload', 339, 90, 18, '#fff');
  rob(ctx, 'Configuration Upload', 352.5, 89, { size: 18, color: '#fff' });
  rob(ctx, 'Send the gateway configuration file.', 330, 144, { size: 16 });
  rob(ctx, 'Only .tar files generated by the portal are accepted.', 330, 168, { size: 16 });
  if (cfg) {
    ctx.fillStyle = GC.box; ctx.fillRect(330, 190, 874, 243);
    ctx.fillStyle = GC.navy; ctx.fillRect(330, 190, 874, 1); ctx.fillRect(330, 432, 874, 1);
    reg('cfg-info', 330, 191, 560, 180);
    bLine(ctx, 'Configuration already loaded on the gateway', '', 335, 206.5);
    bLine(ctx, 'Plant:', cfg.plant, 335, 243.5);
    bLine(ctx, 'Network:', `${cfg.network}  (${cfg.type})`, 335, 280.5);
    bLine(ctx, 'DNS:', cfg.dns, 335, 317.5);
    const w = bLine(ctx, 'Certificate:', '', 335, 354.5);
    const g = ctx.createRadialGradient(335 + w + 7, 351, 1, 335 + w + 8.5, 354.5, 8.5);
    g.addColorStop(0, '#9be36b'); g.addColorStop(1, '#4d9e26');
    ctx.beginPath(); ctx.arc(335 + w + 8.7, 354.5, 7.6, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
    if (p.hl === 'cfg-info') hlFrame(ctx, 327, 194, 480, 176);
    gBtn(ctx, p, 'cfg-re', 'REPROCESS SETTINGS', 'refresh', 335, 391, 427, { outline: true });
    gBtn(ctx, p, 'cfg-clean', 'CLEAN CONFIG', 'delete', 772, 391, 427, { outline: true, color: GC.neg });
  } else { ctx.fillStyle = GC.navy; ctx.fillRect(330, 190, 874, 1); }
  const y = 191 + dy;
  ctx.fillStyle = GC.page; ctx.fillRect(330, y, 874, 182);
  ctx.fillStyle = '#fff'; ctx.fillRect(350, y + 20, 844, 56);
  reg('gw-file', 355, y + 20, 752, 56);
  mi(ctx, 'attach_file', 367, y + 48, 24, GC.navy);
  if (p.gwFile) {
    rob(ctx, 'Configuration file (.tar)', 391, y + 37, { size: 12, color: GC.g60 });
    rob(ctx, p.gwFile, 391, y + 56, { color: 'rgba(0,0,0,.87)' });
    mi(ctx, 'cancel', 1131, y + 48, 24, 'rgba(0,0,0,.32)');
  } else rob(ctx, 'Configuration file (.tar)', 391, y + 48, { size: 16, color: GC.g60 });
  ctx.fillStyle = 'rgba(0,0,0,.24)'; ctx.fillRect(355, y + 75, 788, 1);
  mi(ctx, 'help', 1172, y + 48, 24, GC.g54);
  if (p.hl === 'gw-file') hlFrame(ctx, 346, y + 16, 852, 64);
  gBtn(ctx, p, 'gw-send', 'UPLOAD', 'cloud_upload', 345, y + 111, 844, { on: !!p.gwFile });
}

const dim = (ctx, vw, vh) => { ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(0, 0, vw, vh); };

// "Network password": asked when config.tar brings a network without password
function gwPwDialog(ctx, vw, vh, p, blink) {
  dim(ctx, vw, vh);
  const w = 326, h = 229, x = Math.round((vw - w) / 2), y = Math.round((vh - h) / 2);
  dShadow(ctx, x, y, w, h, 4, '#fff', { blur: 18, oy: 6 });
  ctx.save(); rr(ctx, x, y, w, h, 4); ctx.clip(); ctx.fillStyle = GC.navy; ctx.fillRect(x, y, w, 47); ctx.restore();
  mi(ctx, 'wifi', x + 24, y + 25, 18, '#fff');
  rob(ctx, 'Network password', x + 37.5, y + 24, { size: 18, color: '#fff' });
  const tw = rob(ctx, 'Enter the password for network ', x + 16, y + 73);
  rob(ctx, p.cfg.network, x + 16 + tw, y + 73, { weight: 700, color: GC.navy });
  const fx = x + 26, fy = y + 127, n = p.netpass || 0, on = p.focus === 'netpass';
  reg('netpass', fx, fy - 28, 274, 56);
  if (n || on) rob(ctx, 'Network password', fx, fy - 17, { size: 12, color: on ? GC.navy : GC.g60 });
  else rob(ctx, 'Network password', fx, fy, { size: 16, color: GC.g60 });
  const pw = n ? rob(ctx, '•'.repeat(n), fx, fy + 6, { size: 17, spacing: 1.5 }) : 0;
  if (on && blink) { ctx.fillStyle = '#000'; ctx.fillRect(fx + 1 + pw, fy - 2, 1.2, 16); }
  ctx.fillStyle = on ? GC.navy : 'rgba(0,0,0,.24)'; ctx.fillRect(fx, fy + 27, 274, on ? 2 : 1);
  mi(ctx, 'visibility_off', fx + 262, fy, 24, GC.g54);
  if (p.hl === 'netpass') hlFrame(ctx, fx - 6, fy - 28, 286, 60);
  rob(ctx, 'CANCEL', x + 211, y + 203, { weight: 500, color: GC.navy, align: 'center' });
  gBtn(ctx, p, 'net-apply', 'APPLY', null, x + 254, y + 185, 64, { on: n > 0 });
}

function gwOkDialog(ctx, vw, vh, p) {
  dim(ctx, vw, vh);
  const w = 490, h = 318, x = Math.round((vw - w) / 2), y = Math.round((vh - h) / 2);
  dShadow(ctx, x, y, w, h, 4, GC.navy, { blur: 18, oy: 6 });
  const k = p.okK ?? 1;
  ctx.strokeStyle = GC.ok; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.globalAlpha = 0.35 + 0.65 * k;
  ctx.beginPath(); ctx.arc(x + 245, y + 70, 42, 0, Math.PI * 2); ctx.stroke();
  ctx.globalAlpha = 1;
  const A = [x + 223, y + 71], B = [x + 237, y + 86], E = [x + 268, y + 55], a = Math.min(1, k / 0.35), b = Math.max(0, (k - 0.35) / 0.65);
  ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(...A); ctx.lineTo(A[0] + (B[0] - A[0]) * a, A[1] + (B[1] - A[1]) * a);
  if (b > 0) ctx.lineTo(B[0] + (E[0] - B[0]) * b, B[1] + (E[1] - B[1]) * b);
  ctx.stroke(); ctx.lineCap = 'butt';
  rob(ctx, 'Settings saved successfully!', x + 245, y + 175, { size: 20, weight: 700, color: GC.ok, align: 'center' });
  rob(ctx, 'Settings have been changed recently, please reboot the gateway!', x + 245, y + 221, { size: 16, color: '#fff', align: 'center' });
  reg('gw-ok', x + 421, y + 273, 56, 36);
  if (p.click === 'gw-ok') { rr(ctx, x + 421, y + 273, 56, 36, 3); ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fill(); }
  rob(ctx, 'OK', x + 449, y + 291, { weight: 500, color: '#fff', align: 'center' });
  if (p.hl === 'gw-ok') hlFrame(ctx, x + 421, y + 273, 56, 36);
}

// "There are pending changes": the bar at the bottom, with Restart now
function gwReboot(ctx, vw, vh, p) {
  const x = 337, w = 560, y = vh - 67;
  dShadow(ctx, x, y, w, 72, 3, GC.bar, { blur: 12, oy: 0, a: 0.35 });
  ctx.fillStyle = '#ffeb3b'; ctx.fillRect(x, y, w, 4);
  mi(ctx, 'error_outline', x + 27, y + 35.5, 22, '#000');
  rob(ctx, 'There are pending changes. Restart the gateway to', x + 50, y + 26, { weight: 700 });
  rob(ctx, 'apply them.', x + 50, y + 45.5, { weight: 700 });
  gBtn(ctx, p, 'gw-restart', 'Restart now', 'loop', x + 400.7, y + 17.6, 143.3);
}

function gwNotify(ctx, vw, s) {
  const w = 468, x = (vw - w) / 2, y = 10;
  dShadow(ctx, x, y, w, 48, 4, GC.pos, { blur: 10, oy: 3, a: 0.4 });
  mi(ctx, 'loop', x + 28, y + 24, 24, '#fff');
  rob(ctx, s, x + 56, y + 24, { color: '#fff' });
}

function gwLoading(ctx, vw, vh, p, s) {
  dim(ctx, vw, vh);
  const a = (p.spin || 0) * Math.PI * 2;
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(vw / 2, vh / 2 - 30, 32, a, a + Math.PI * 1.1); ctx.stroke();
  rob(ctx, s, vw / 2, vh / 2 + 60, { color: '#fff', align: 'center' });
}

function drawGateway(ctx, vw, vh, p, blink) {
  PG.next = {}; PG.fixed = true; PG.contentH = vh; PG.scroll = 0;
  if (p.view === 'gw-login') gwLogin(ctx, vw, vh, p, blink);
  else {
    if (p.view === 'gw-home') gwHome(ctx, vw, vh); else gwUpload(ctx, vw, vh, p);
    gwFrame(ctx, vw, vh, p);
    if (p.reboot) gwReboot(ctx, vw, vh, p);
    if (p.pwDlg) gwPwDialog(ctx, vw, vh, p, blink);
    if (p.okDlg) gwOkDialog(ctx, vw, vh, p);
    if (p.notify) gwNotify(ctx, vw, p.notify);
  }
  if (p.loading) gwLoading(ctx, vw, vh, p, p.loading);
}

// --- notebook desktop: Wi-Fi ----------------------------------------------------------------

const WIFI_NETS = ['REDE-FABRICA', 'REDE-VISITANTES', `SMQGW${GW_ID}`, 'SMQGW07033'];

function wifiIcon(ctx, x, y, color, locked) {
  mi(ctx, 'network_wifi', x, y, 20, color);
  if (locked) mi(ctx, 'lock', x + 11, y + 6, 10, color);
}

// Ubuntu: Settings > Wi-Fi, the list of visible networks
function wifiLinux(ctx, vw, vh, p) {
  const w = 720, h = 470, x = Math.round((vw - w) / 2) + 30, y = 96;
  const f = winFrame(ctx, 'linux', x, y, w, h, 'Wi-Fi', { close: 'wifi-close' });
  const L = 'linux', font = DSK.linux.font;
  ctx.fillStyle = '#2c2c2c'; ctx.fillRect(f.cx + 1, f.cy, f.cw - 2, f.ch - 13);
  const lx = f.cx + 40, lw = f.cw - 80;
  rr(ctx, lx, f.cy + 18, lw, 50, 8); ctx.fillStyle = '#3d3d3d'; ctx.fill();
  txt(ctx, 'Wi-Fi', lx + 18, f.cy + 43, { size: 14.5, color: '#f2f2f2', font });
  rr(ctx, lx + lw - 60, f.cy + 31, 44, 24, 12); ctx.fillStyle = '#e95420'; ctx.fill();
  ctx.beginPath(); ctx.arc(lx + lw - 28, f.cy + 43, 10, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
  txt(ctx, 'Redes visíveis', lx + 2, f.cy + 94, { size: 14, weight: 700, color: '#f2f2f2', font });
  WIFI_NETS.forEach((n, i) => {
    const ry = f.cy + 112 + i * 55, id = `net-${i}`;
    reg(id, lx, ry, lw, 54);
    ctx.fillStyle = p.click === id ? '#565656' : i % 2 ? '#434343' : '#3d3d3d';
    rr(ctx, lx, ry, lw, 54, i === 0 ? [8, 8, 0, 0] : i === WIFI_NETS.length - 1 ? [0, 0, 8, 8] : 0); ctx.fill();
    ctx.fillStyle = '#2a2a2a'; if (i) ctx.fillRect(lx, ry - 1, lw, 1);
    wifiIcon(ctx, lx + 26, ry + 27, '#f2f2f2', true);
    txt(ctx, n, lx + 52, ry + 27, { size: 14.5, color: '#f2f2f2', font });
    if (p.wifiOn === n) txt(ctx, 'Conectada', lx + lw - 20, ry + 27, { size: 13, color: '#b8b8b8', align: 'right', font });
    else if (p.wifiBusy === n) txt(ctx, 'Conectando…', lx + lw - 20, ry + 27, { size: 13, color: '#f4a27e', align: 'right', font });
    if (p.hl === id) hlFrame(ctx, lx + 3, ry + 3, lw - 6, 48);
  });
  if (p.wifiAsk) {
    ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(0, 28, vw, vh - 28);
    const dw = 440, dh = 262, dx = Math.round((vw - dw) / 2) + 30, dy = 190;
    dShadow(ctx, dx, dy, dw, dh, 14, '#363636');
    mi(ctx, 'wifi', dx + dw / 2, dy + 34, 30, '#f2f2f2');
    txt(ctx, 'Autenticação necessária para a rede Wi-Fi', dx + dw / 2, dy + 72, { size: 16, weight: 700, color: '#fff', align: 'center', font });
    txt(ctx, 'É necessária a senha para acessar a rede', dx + dw / 2, dy + 101, { size: 13.5, color: '#cfcfcf', align: 'center', font });
    txt(ctx, `“${p.wifiAsk}”.`, dx + dw / 2, dy + 121, { size: 13.5, color: '#cfcfcf', align: 'center', font });
    wField(ctx, dx + 40, dy + 144, dw - 80, p.wpass || '', p, { id: 'wpass', focused: p.focus === 'wpass', os: L, h: 36, ph: 'Senha' });
    mi(ctx, 'visibility', dx + dw - 60, dy + 162, 18, '#cfcfcf');
    wBtn(ctx, 'Cancelar', dx + 40, dy + 204, p, { os: L, w: 172, h: 36 });
    wBtn(ctx, 'Conectar', dx + dw - 212, dy + 204, p, { os: L, w: 172, h: 36, primary: true, id: 'wifi-go' });
  }
}

// Windows 11: the Wi-Fi list of the quick settings, over the taskbar clock
function wifiWin(ctx, vw, vh, p) {
  const w = 372, h = 486, x = vw - w - 14, y = vh - 44 - h - 12, font = DSK.win.font;
  dShadow(ctx, x, y, w, h, 10, '#f3f3f3');
  txt(ctx, '←', x + 24, y + 26, { size: 16, color: '#1b1b1b', align: 'center' });
  txt(ctx, 'Wi-Fi', x + 44, y + 26, { size: 14.5, weight: 600, color: '#1b1b1b', font });
  rr(ctx, x + w - 60, y + 16, 40, 20, 10); ctx.fillStyle = DSK.win.accent; ctx.fill();
  ctx.beginPath(); ctx.arc(x + w - 30, y + 26, 7, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
  let ry = y + 52;
  WIFI_NETS.forEach((n, i) => {
    const id = `net-${i}`, open = p.wifiAsk === n, rh = open ? 178 : 52;
    reg(id, x + 8, ry, w - 16, open ? 48 : rh - 4);
    if (open || p.wifiOn === n || p.wifiBusy === n || p.click === id) { rr(ctx, x + 8, ry, w - 16, rh - 4, 6); ctx.fillStyle = '#e4e9f1'; ctx.fill(); }
    wifiIcon(ctx, x + 32, ry + 24, '#1b1b1b', true);
    const st = p.wifiOn === n ? 'Conectado, seguro' : p.wifiBusy === n ? 'Verificando os requisitos de rede' : open ? 'Protegido' : null;
    txt(ctx, n, x + 58, ry + (st ? 16 : 24), { size: 13.5, color: '#1b1b1b', font });
    if (st) txt(ctx, st, x + 58, ry + 35, { size: 12, color: '#5f5f5f', font });
    if (open) {
      txt(ctx, 'Insira a chave de segurança de rede', x + 58, ry + 62, { size: 12.5, color: '#1b1b1b', font });
      wField(ctx, x + 58, ry + 76, w - 88, p.wpass || '', p, { id: 'wpass', focused: p.focus === 'wpass', h: 32 });
      mi(ctx, 'visibility', x + w - 46, ry + 92, 17, '#555');
      wBtn(ctx, 'Avançar', x + 58, ry + 122, p, { w: 134, h: 32, primary: true, id: 'wifi-go' });
      wBtn(ctx, 'Cancelar', x + w - 30, ry + 122, p, { w: 134, h: 32, align: 'right' });
    }
    if (p.hl === id) hlFrame(ctx, x + 11, ry + 3, w - 22, 42);
    ry += rh;
  });
}

function drawDesk(ctx, W, H, p, blink) {
  ctx.save();
  ctx.scale(ZOOM, ZOOM);
  const vw = W / ZOOM, vh = H / ZOOM, os = p.desk;
  PG.vw = vw; PG.vh = vh; PG.next = {}; PG.fixed = true; PG.contentH = vh; PG.scroll = 0;
  const q = { ...p, blink };
  if (os === 'linux') {
    deskLinux(ctx, vw, vh, q);
    mi(ctx, p.wifiBusy ? 'wifi_tethering' : 'wifi', vw - 46, 14, 17, '#eee'); reg('tray-wifi', vw - 62, 0, 62, 28);
  } else {
    const ty = deskWin(ctx, vw, vh, q);
    mi(ctx, p.wifiBusy ? 'wifi_tethering' : 'wifi', vw - 116, ty + 22, 18, '#fff'); reg('tray-wifi', vw - 130, ty + 6, 28, 32);
  }
  if (p.hl === 'tray-wifi') { const r = PG.next['tray-wifi']; hlFrame(ctx, r.x, r.y + 2, r.w - 3, r.h - 4); }
  if (p.app === 'wifi') (os === 'linux' ? wifiLinux : wifiWin)(ctx, vw, vh, q);
  PG.rects = PG.next;
  drawPointer(ctx, p);
  ctx.restore();
}

// --- the whole notebook screen ------------------------------------------------------------------

// the text typed in the field framed in amber, if (x, y) (canvas px) is on it
function pageTypedAt(p, x, y) {
  const inR = (r, X, Y, m = 4) => X >= r.x - m && X <= r.x + r.w + m && Y >= r.y - m && Y <= r.y + r.h + m;
  if (PG.urlHl && inR(PG.urlHl, x, y)) return p.urlEdit || null;
  const r = PG.rects['@typed'];
  if (!r) return null;
  const sc = r.fixed ? 0 : PG.scroll, top = p.desk ? 0 : CHROME_H;
  return y >= top && inR(r, x / ZOOM, (y - top) / ZOOM + sc) ? r.value : null;
}

function drawPage(ctx, W, H, p, blink) {
  PG.stale = false;
  PG.urlHl = null;
  if (p.desk) { drawDesk(ctx, W, H, p, blink); return; }
  ctx.save();
  drawChrome(ctx, W, p, blink && p.focus === 'url');
  ctx.beginPath(); ctx.rect(0, CHROME_H, W, H - CHROME_H); ctx.clip();
  ctx.fillStyle = '#1c1b22'; ctx.fillRect(0, CHROME_H, W, H - CHROME_H);
  ctx.translate(0, CHROME_H);
  ctx.scale(ZOOM, ZOOM);
  const vw = W / ZOOM, vh = (H - CHROME_H) / ZOOM, q = { ...p, blink };
  PG.vw = vw; PG.vh = vh;
  if (p.view === 'portal') drawPortal(ctx, vw, vh, q);
  else if ((p.view || '').startsWith('gw-')) drawGateway(ctx, vw, vh, q, blink);
  else { PG.next = {}; PG.contentH = vh; PG.scroll = 0; }
  if (p.fdlg) { PG.fixed = true; fileDialog(ctx, vw, vh, q, IS_WIN ? 'win' : 'linux'); }
  PG.rects = PG.next;
  drawPointer(ctx, p);
  ctx.restore();
}
