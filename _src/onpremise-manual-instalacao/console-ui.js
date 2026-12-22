// The appliance console 0.9.0 on the notebook canvas. Every measure comes from
// the real page (appliance-console ui/static/index.html + dashboard.css) in a
// 1234 px wide viewport: one line header, 1140 px column, Inter.
//
// Pages: the sign-in ones (login, change, reset files, reset password) and the
// signed-in ones: System, Monitoring (once the app runs), Backup (its tab only)
// and Licenses. The page state is plain data; the steps are in console-steps.js.

const CUI = {
  bg: '#141c2b', panel: '#1c273c', panel2: '#223049', raised: '#293751', raisedHover: '#354663',
  border: '#3b4863', borderStrong: '#536581', borderSoft: '#303d54',
  text: '#eef1f6', muted: '#b1bed0', help: '#a5b2c4', ph: '#757575', link: '#aacaff', url: '#9e9eff',
  accent: '#3566b5', accentHover: '#80b2ff', accentSoft: '#253e63', danger: '#a34545', dangerHover: '#bd5252',
  okSoft: '#10301f', okText: '#9ce0c0', warnSoft: '#4a3b18', warnText: '#edcf8a', urgentSoft: '#482b16', urgentText: '#f2b075',
  failSoft: '#4e2323', failText: '#f0b4b4', cpu: '#5b8def', mem: '#34c38f', nav: '#ead634', amberRing: '#f0b429', redRing: '#ef5350',
};
const CF = 'Inter, system-ui, sans-serif';
const HEAD_H = 53;          // sticky header of the signed-in pages
const CW = 1140;            // column of the pages
const MSG_H = 30;           // a one-line message of a card

const cTxt = (ctx, s, x, y, o = {}) => txt(ctx, s, x, y, { color: CUI.text, font: CF, ...o });
function cWid(ctx, s, size = 14, weight = 400) { ctx.font = `${weight} ${size}px ${CF}`; return ctx.measureText(s).width; }
function cLines(ctx, s, w, size, weight = 400) {
  ctx.font = `${weight} ${size}px ${CF}`;
  const out = [];
  let cur = '';
  // a file name breaks after its hyphens, as in the browser
  for (const word of s.split(/ |(?<=-)(?=[0-9a-f-]{4,})/)) {
    const glue = cur && !cur.endsWith('-') ? ' ' : '';
    const t = cur + glue + word;
    if (cur && ctx.measureText(t).width > w) { out.push(cur); cur = word; } else cur = t;
  }
  out.push(cur);
  return out;
}
// y: middle of the first line; returns the number of lines
function cPara(ctx, s, x, y, w, { size = 13, color = CUI.help, lh = size * 1.55, weight = 400 } = {}) {
  const l = cLines(ctx, s, w, size, weight);
  l.forEach((t, i) => cTxt(ctx, t, x, y + i * lh, { size, color, weight }));
  return l.length;
}

function cBox(ctx, x, y, w, h, fill, stroke, r = 4) {
  rr(ctx, x + 0.5, y + 0.5, w - 1, h - 1, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
}
const cRule = (ctx, x, y, w, color = CUI.border) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, 1); };

// a card; the one being explained is framed as the console's own flash
function cCard(ctx, x, y, w, h, title, id, p) {
  const flash = p && p.flash === id;
  if (flash) { rr(ctx, x - 1.5, y - 1.5, w + 3, h + 3, 6); ctx.strokeStyle = CUI.accentSoft; ctx.lineWidth = 3; ctx.stroke(); }
  cBox(ctx, x, y, w, h, CUI.panel, flash ? CUI.accentHover : CUI.border);
  if (title) cTxt(ctx, title, x + 17, y + 28, { size: 17, weight: 600 });
  reg(id, x, y, w, h);
}

const conBtnW = (ctx, label) => cWid(ctx, label, 13) + 22;
// kind: '' | primary | danger | ghost; returns the width
function conBtn(ctx, label, x, y, { kind = '', disabled = false, pressed = false, hover = false, align = 'left', id = null, w = null, h = 30, weight = 400 } = {}) {
  if (w == null) w = conBtnW(ctx, label);
  if (align === 'right') x -= w;
  reg(id, x, y, w, h);
  ctx.save();
  if (disabled) { ctx.globalAlpha *= 0.45; hover = pressed = false; }
  if (pressed) { y += 1; hover = true; }
  const bg = { '': hover ? CUI.raisedHover : CUI.raised, primary: hover ? CUI.accentHover : CUI.accent, danger: hover ? CUI.dangerHover : CUI.danger, ghost: hover ? CUI.raised : CUI.panel2 }[kind];
  const bd = { '': CUI.borderStrong, primary: CUI.accent, danger: CUI.danger, ghost: hover ? CUI.borderStrong : CUI.border }[kind];
  cBox(ctx, x, y, w, h, bg, bd);
  cTxt(ctx, label, x + w / 2, y + h / 2, { size: 13, weight, align: 'center', color: kind === 'ghost' && !hover ? CUI.muted : kind === 'primary' && hover ? CUI.bg : CUI.text });
  ctx.restore();
  return w;
}
// a button of the page p: pressed and hovered from its state
const conBtnP = (ctx, p, label, x, y, id, o = {}) => conBtn(ctx, label, x, y, { id, pressed: p.click === id, hover: p.hover === id, ...o });

const CTONES = {
  idle: [CUI.okSoft, CUI.okText], busy: [CUI.warnSoft, CUI.warnText], fail: [CUI.failSoft, CUI.failText], neutral: [CUI.raised, CUI.text],
};
// y: middle of the pill
function cPill(ctx, label, x, y, tone = 'idle', { align = 'left', outline = null } = {}) {
  const [bg, fg] = outline ? [null, outline] : CTONES[tone];
  const w = cWid(ctx, label, 12) + 32 + (outline ? 2 : 0), h = outline ? 26.6 : 24.6;
  if (align === 'right') x -= w;
  if (outline) cBox(ctx, x, y - h / 2, w, h, null, fg);
  else { rr(ctx, x, y - h / 2, w, h, 4); ctx.fillStyle = bg; ctx.fill(); }
  const o = outline ? 1 : 0;
  ctx.save(); ctx.globalAlpha *= 0.8;
  ctx.beginPath(); ctx.arc(x + 13 + o, y, 3, 0, Math.PI * 2); ctx.fillStyle = fg; ctx.fill();
  ctx.restore();
  cTxt(ctx, label, x + 22 + o, y, { size: 12, color: fg });
  return w;
}

// text input; value is a string, or a number of masked characters
function cInput(ctx, x, y, w, h, { value = '', placeholder = '', focused = false, hl = false, blink = false, id = null } = {}) {
  reg(id, x, y, w, h);
  regTyped(hl, value, x, y, w, h);
  cBox(ctx, x, y, w, h, CUI.bg, CUI.borderStrong);
  if (focused) { rr(ctx, x - 3, y - 3, w + 6, h + 6, 6); ctx.strokeStyle = CUI.accentHover; ctx.lineWidth = 2; ctx.stroke(); }
  const masked = typeof value === 'number', cy = y + h / 2;
  const s = masked ? '●'.repeat(value) : value;
  let tw = 0;
  if (s) tw = cTxt(ctx, s, x + 11, cy, masked ? { size: 9.5, spacing: 2, font: UI.font } : {});
  else if (placeholder) cTxt(ctx, placeholder, x + 11, cy, { color: CUI.ph });
  if (focused && blink) { ctx.fillStyle = CUI.text; ctx.fillRect(x + 12 + tw, cy - 9, 1.2, 18); }
  if (hl && s) hlFrame(ctx, x + 6, cy - 12, tw + 10, 24);
}

// drop zone (upload area); hot = a file is being dragged over it
function cDrop(ctx, x, y, w, title, sub, { disabled = false, hot = false, id = null } = {}) {
  const h = 78;
  reg(id, x, y, w, h);
  ctx.save();
  if (disabled) ctx.globalAlpha *= 0.45;
  rr(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 4);
  ctx.fillStyle = hot ? CUI.panel2 : CUI.bg; ctx.fill();
  ctx.setLineDash([3, 3]); ctx.strokeStyle = hot ? CUI.accentHover : CUI.borderStrong; ctx.lineWidth = hot ? 1.6 : 1; ctx.stroke(); ctx.setLineDash([]);
  cTxt(ctx, title, x + w / 2, y + 28, { size: 13, align: 'center', weight: 700 });
  cTxt(ctx, sub, x + w / 2, y + 50, { size: 13, align: 'center', color: hot ? CUI.text : CUI.muted });
  ctx.restore();
}

// progress bar: pct (0..100), or null for the sliding one (k drives it)
function cBar(ctx, x, y, w, pct, k = 0) {
  ctx.save();
  rr(ctx, x, y, w, 6, 3); ctx.fillStyle = CUI.bg; ctx.fill(); ctx.clip();
  ctx.fillStyle = CUI.accent;
  if (pct == null) { const t = k % 1, e = t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t); ctx.fillRect(x - w * 0.3 + w * 1.3 * e, y, w * 0.3, 6); } else ctx.fillRect(x, y, w * pct / 100, 6);
  ctx.restore();
}

function cMsg(ctx, m, x, y, w) {
  if (m) cPara(ctx, m[1], x, y, w, { size: 13, lh: 20, color: m[0] === 'ok' ? CUI.okText : m[0] === 'err' ? CUI.failText : CUI.text });
}

function cLogo(ctx, x, y) { if (LOGO.complete) ctx.drawImage(LOGO, x, y, 108, 28.1); }

// --- sign-in pages ---------------------------------------------------------------------

const REQ_FILE = 'reset-5f0c1d2e-8b7a-4c93-9e21-6a4d3b2c1f08.smqreq';
// the Factory names the authorization after its job (jobs/handlers/smq.py)
const AUTH_BUILD = '20261215-134207-5e81c0fa';
const AUTH_FILE = `reset_${AUTH_BUILD}.smqauth`;
const AUTH_VIEWS = ['login', 'change', 'reset', 'resetpw'];

const cH1 = (ctx, s, x, y) => cTxt(ctx, s, x, y, { size: 30, weight: 700, spacing: -1.05 });
const cLabel = (ctx, s, x, y) => cTxt(ctx, s, x, y, { size: 13, weight: 550 });
const cLink = (ctx, p, s, x, y, id, align = 'left') => {
  const w = cWid(ctx, s, 13, 550), lx = align === 'right' ? x - w : x, on = p.hover === id || p.click === id;
  reg(id, lx, y - 12, w, 24);
  cTxt(ctx, s, lx, y, { size: 13, weight: 550, color: on ? CUI.text : CUI.link });
  if (on) cRule(ctx, lx, y + 9, w, CUI.text);
  if (p.hl === id) hlFrame(ctx, lx - 6, y - 14, w + 12, 28);
};

// draws one of the pages from `top`; returns the bottom of its card
function drawAuthBody(ctx, vw, top, p, blink) {
  const wide = p.view === 'reset', cw = wide ? 860 : 416, x = (vw - cw) / 2, ix = x + 33, iw = cw - 66;
  cLogo(ctx, x, top);
  cRule(ctx, x + 122, top + 3, 0); ctx.fillStyle = CUI.borderStrong; ctx.fillRect(x + 122, top + 3, 1, 22);
  cTxt(ctx, 'Appliance console', x + 137, top + 14, { weight: 500, color: CUI.muted });
  let y = top + 48;
  const field = (label, ly, name, id) => {
    cLabel(ctx, label, ix, ly);
    cInput(ctx, ix, ly + 16, iw, 42, { value: p[name] || (name === 'user' ? '' : 0), focused: p.focus === name, hl: p.hl === name, blink, id });
  };
  const submit = (label, by, id, press) => {
    conBtn(ctx, label, ix, by, { kind: 'primary', w: iw, h: 36, weight: 600, id, pressed: p.press === press || p.click === id });
  };
  if (p.view === 'login') {
    const m = p.loginMsg ? MSG_H : 0;
    cCard(ctx, x, y, cw, 360 + m, null, 'auth-card');
    cH1(ctx, 'Sign in', ix, y + 51);
    cTxt(ctx, 'Use the administrator account for this appliance.', ix, y + 87.5, { color: CUI.help });
    field('Username', y + 126.7, 'user', 'lg-user');
    field('Password', y + 210.8, 'pass', 'lg-pass');
    cLink(ctx, p, 'Forgot password?', ix + iw, y + 210.8, 'lg-forgot', 'right');
    if (p.loginMsg) cMsg(ctx, p.loginMsg, ix, y + 289, iw);
    submit('Sign in', y + 291 + m, 'lg-go', 'signin');
    if (p.note) fileCallout(ctx, ix + iw + 6, x + cw + 26, y + 247.8);
    return y + 360 + m;
  }
  if (p.view === 'change') {
    cCard(ctx, x, y, cw, 465.7, null, 'auth-card');
    cH1(ctx, 'Set a new password', ix, y + 51);
    cPara(ctx, 'This is your first sign-in. Choose a password with at least 12 characters.', ix, y + 92, iw, { lh: 20 });
    field('Current password', y + 148.3, 'cur');
    field('New password', y + 232.4, 'nw');
    field('Repeat the new password', y + 316.6, 'nw2');
    submit('Save password', y + 396.7, 'cg-go', 'save');
    if (p.note) {
      callout(ctx, ix + iw + 6, x + cw + 26, y + 185.4, 'Chave de acesso (já preenchida)', 'digitada no login');
      callout(ctx, ix + iw + 6, x + cw + 26, y + 269.6, 'Nova senha do cliente', 'mínimo 12 caracteres');
    }
    return y + 465.7;
  }
  if (p.view === 'resetpw') {
    // the file name may wrap
    const nl = cLines(ctx, AUTH_FILE, iw - 32, 13).length - 1, bh = 86.6 + nl * 20, y0 = y, h = 576.9 + nl * 20;
    cCard(ctx, x, y, cw, h, null, 'auth-card');
    cH1(ctx, 'Set a new password', ix, y + 51);
    ctx.fillStyle = CUI.panel2; ctx.fillRect(ix, y + 87, iw, bh); ctx.fillStyle = CUI.okText; ctx.fillRect(ix, y + 87, 2, bh);
    reg('rp-verified', ix, y + 87, iw, bh);
    if (p.flash === 'rp-verified') hlFrame(ctx, ix - 5, y + 82, iw + 10, bh + 10);
    cTxt(ctx, 'Authorization file verified', ix + 16, y + 107, { size: 13, weight: 700, color: CUI.okText });
    cPara(ctx, AUTH_FILE, ix + 16, y + 130, iw - 32, { lh: 20, color: CUI.muted });
    cTxt(ctx, `Use by ${p.useBy}`, ix + 16, y + 153.4 + nl * 20, { size: 13, color: CUI.muted });
    y += nl * 20 - 20;
    cPara(ctx, 'Use at least 12 characters. Saving the password uses this authorization once and signs out all console sessions.', ix, y + 220, iw, { size: 14, lh: 21.7 });
    field('New password', y + 302.6, 'rnw', 'rp-new');
    field('Confirm new password', y + 386.8, 'rnw2', 'rp-new2');
    submit('Save new password', y + 466.9, 'rp-go', 'rsave');
    cRule(ctx, ix, y + 524.9, iw);
    cLink(ctx, p, 'Back to reset files', ix, y + 551.9, 'rp-back');
    return y0 + h;
  }
  // reset files: the request on the left, the authorization on the right
  const m = p.reqMsg ? MSG_H : 0, body = 346.2 + m, h = 534.9 + m;
  cCard(ctx, x, y, cw, h, null, 'auth-card');
  cH1(ctx, 'Reset password', ix, y + 51);
  cTxt(ctx, 'Send a signed request to SEMEQ, then use the returned authorization to reset your console password.', ix, y + 87.5, { color: CUI.help });
  cRule(ctx, ix, y + 116.7, iw);
  const x2 = x + 444, rx = x2 + 29;
  ctx.fillStyle = CUI.border; ctx.fillRect(x2, y + 141.7, 1, 297.2 + m);
  const head = (s, ext, hx) => { const w = cTxt(ctx, s, hx, y + 153.2, { size: 18, weight: 600, spacing: -0.36 }); cTxt(ctx, ext, hx + w + 8, y + 155.7, { size: 12, color: CUI.muted, font: UI.mono }); };
  head('Request file', '.smqreq', ix);
  cPara(ctx, 'Download the request signed by this appliance and send it to SEMEQ. You can download the same file again.', ix, y + 183.5, 383, { size: 14, lh: 21.7 });
  conBtnP(ctx, p, 'Download request file', ix, y + 234.5, 'rs-download', { kind: 'primary' });
  ctx.fillStyle = CUI.panel2; ctx.fillRect(ix, y + 282.5, 383, 63.3); ctx.fillStyle = CUI.accent; ctx.fillRect(ix, y + 282.5, 2, 63.3);
  reg('rs-deadline', ix, y + 282.5, 383, 63.3);
  if (p.flash === 'rs-deadline') hlFrame(ctx, ix - 5, y + 277.5, 393, 73.3);
  cTxt(ctx, 'Deadline for SEMEQ to issue authorization', ix + 16, y + 302.5, { size: 13, weight: 700 });
  cTxt(ctx, p.reqUntil || '24 hours from request creation', ix + 16, y + 325.6, { size: 13, color: CUI.muted });
  cPara(ctx, 'Need a fresh deadline? Replacing the request invalidates any authorization issued for it.', ix, y + 362.2, 383, { size: 12, lh: 18.6 });
  conBtnP(ctx, p, 'Generate new request', ix, y + 408.9, 'rs-renew', { kind: 'ghost' });
  if (p.reqMsg) cTxt(ctx, p.reqMsg, ix, y + 459, { size: 13, color: CUI.okText });
  head('Authorization file', '.smqauth', rx);
  cPara(ctx, 'Upload the file issued by SEMEQ for this appliance. It is valid for 24 hours from issuance.', rx, y + 183.5, 354, { size: 14, lh: 21.7 });
  cDrop(ctx, rx, y + 234.5, 354, 'Choose an authorization file', 'or drag it here (.smqauth)', { hot: p.dropHot === 'rs-drop', disabled: !!p.authBusy, id: 'rs-drop' });
  cPara(ctx, 'The console checks the signature, request and deadline before you choose a new password.', rx, y + 329, 354, { size: 12, lh: 18.6 });
  if (p.authBusy) cTxt(ctx, 'Checking the authorization file…', rx, y + 379, { size: 13 });
  cRule(ctx, ix, y + 116.7 + body, iw);
  cLink(ctx, p, 'Back to sign in', ix, y + 116.7 + body + 27, 'rs-back');
  return y + h;
}

function drawAuth(ctx, vw, vh, p, blink) {
  const top = Math.max(28, Math.min(108, vh * 0.1)), sig = `auth:${p.view}`;
  PG.vw = vw; PG.vh = vh; PG.headH = 0;
  const sc = clampScrollOf(p.scroll, sig, vh);
  PG.next = {}; PG.fixed = false; PG.defer = [];
  ctx.save(); ctx.translate(0, -sc);
  const end = drawAuthBody(ctx, vw, top, p, blink) + Math.min(top, 24);
  ctx.restore();
  PG.fixed = true;
  if (p.files) drawFiles(ctx, vw, vh, p.files);
  if (p.dl) drawDownloads(ctx, vw, p.dl);
  finishPage(ctx, vw, vh, p, sig, sc, end);
}

// --- signed-in pages -------------------------------------------------------------------

const hov = (p, id) => p.hover === id || p.click === id;
const licensed = p => !!p.lic && p.lic.tone === 'active';
const LIC_TONES = {
  active: [CUI.accentSoft, CUI.text, CUI.accentHover], warning: [CUI.warnSoft, CUI.warnText, CUI.warnText],
  urgent: [CUI.urgentSoft, CUI.urgentText, CUI.urgentText], danger: [CUI.failSoft, CUI.failText, CUI.failText],
};

function drawHeader(ctx, vw, p) {
  const x = Math.max(20, (vw - CW) / 2), r = vw - x;
  ctx.fillStyle = CUI.bg; ctx.fillRect(0, 0, vw, HEAD_H - 1); cRule(ctx, 0, HEAD_H - 1, vw);
  cLogo(ctx, x, 12);
  ctx.fillStyle = CUI.borderStrong; ctx.fillRect(x + 120, 14, 1, 24);
  cTxt(ctx, 'Appliance console', x + 133, 26, { size: 15, weight: 600 });
  // tabs: System, Monitoring (once the app runs), Backup, Licenses (tone dot)
  const tabs = [['system', 'System'], ...(p.monTab ? [['monitor', 'Monitoring']] : []), ['backup', 'Backup'], ['license', 'Licenses']];
  const tone = p.lic ? p.lic.tone : 'danger';
  let tx = x + 295;
  for (const [id, label] of tabs) {
    const on = id === p.tab, key = `tab-${id}`, weight = on ? 600 : 400;
    const lw = cWid(ctx, label, 13, weight), w = lw + 28 + (id === 'license' ? 13 : 0);
    reg(key, tx, 0, w, 52);
    if (on) { ctx.fillStyle = CUI.panel; ctx.fillRect(tx, 0, w, 52); ctx.fillStyle = CUI.nav; ctx.fillRect(tx, 50, w, 2); }
    // the presentation's amber frame: a tab to look at
    if (p.glow === key) hlFrame(ctx, tx + 2, 8, w - 4, 36);
    const toneC = LIC_TONES[tone][2];
    cTxt(ctx, label, tx + 14, 26, { size: 13, weight, color: on ? CUI.nav : id === 'license' && tone !== 'active' ? toneC : p.hover === key ? CUI.text : CUI.muted });
    if (id === 'license') { ctx.beginPath(); ctx.arc(tx + 14 + lw + 9.5, 27.5, 3.5, 0, Math.PI * 2); ctx.fillStyle = on && tone === 'active' ? CUI.text : toneC; ctx.fill(); }
    tx += w + 2;
  }
  // Sign out, What to do next, state
  const act = (label, ax, w, id) => {
    const on = p.hover === id || p.click === id;
    reg(id, ax, 10, w, 32);
    if (on) { rr(ctx, ax, 10, w, 32, 4); ctx.fillStyle = CUI.raised; ctx.fill(); }
    const c = on ? CUI.text : CUI.muted;
    cTxt(ctx, label, ax + 31, 26, { size: 13, color: c });
    if (p.glow === id) hlFrame(ctx, ax, 9, w, 34);
    ctx.strokeStyle = c; ctx.lineWidth = 1.2;
    return c;
  };
  act('Sign out', r - 90.5, 90.5, 'signout');
  const sx = r - 81;
  ctx.beginPath(); ctx.moveTo(sx + 5, 20); ctx.lineTo(sx + 1, 20); ctx.lineTo(sx + 1, 32); ctx.lineTo(sx + 5, 32);
  ctx.moveTo(sx + 5, 26); ctx.lineTo(sx + 14, 26); ctx.moveTo(sx + 11, 23); ctx.lineTo(sx + 14, 26); ctx.lineTo(sx + 11, 29); ctx.stroke();
  const hc = act('What to do next', r - 239.8, 137.3, 'btn-next');
  ctx.beginPath(); ctx.arc(r - 222.8, 26, 7.5, 0, Math.PI * 2); ctx.stroke();
  cTxt(ctx, '?', r - 222.8, 26.5, { size: 11, weight: 600, align: 'center', color: hc });
  cPill(ctx, p.busy ? 'Working' : 'Online', r - 251.8, 26, p.busy ? 'busy' : 'idle', { align: 'right' });
  if (p.next) drawNext(ctx, r, p);
}

// "What to do next": the one pending action, in the order of renderNext()
function nextItem(p) {
  const staged = p.staged || [];
  if (p.busy) return ['An operation is running.', 'View activity'];
  if (p.upPct != null) return ['Your update package is uploading.', 'View upload'];
  if (!licensed(p)) return ['An active license is required to install updates or start services.', 'Review license'];
  if (!p.saved) return ['Set the network address before installing a package.', 'Configure address'];
  if (staged.length) return ['A package is ready for review.', 'Review package'];
  if (p.appState !== 'running') return ['Choose a package to install your first release.', 'Go to upload'];
  return ['No pending action.', null];
}
function drawNext(ctx, r, p) {
  const [msg, cta] = nextItem(p), x = r - 300, y = 50;
  const n = cLines(ctx, msg, 266, 13).length, h = (cta ? 111.8 : 81.6) + n * 20.15;
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6; rr(ctx, x, y, 300, h, 4); ctx.fillStyle = CUI.panel; ctx.fill(); ctx.restore();
  cBox(ctx, x, y, 300, h, CUI.panel, CUI.borderStrong);
  reg('card-next', x, y, 300, h);
  cTxt(ctx, 'What to do next', x + 17, y + 27.5, { weight: 700 });
  cPara(ctx, msg, x + 17, y + 61.7, 266, { lh: 20.15, color: CUI.muted });
  if (cta) {
    const w = conBtnP(ctx, p, cta, x + 17, y + h - 47, 'next-go', { kind: 'ghost' });
    if (p.hl === 'next-go') hlFrame(ctx, x + 13, y + h - 51, w + 8, 38);
  }
}

const PHASES = ['Upload', 'Verify', 'Install', 'Check', 'Done'];

function drawSystem(ctx, vw, p) {
  const x = Math.round((vw - CW) / 2), ix = x + 17, iw = CW - 34;
  let y = HEAD_H + 20;
  if (p.notice) { cTxt(ctx, p.notice, x, y + 10, { size: 13, color: CUI.okText }); y += 50; }
  const running = p.appState === 'running', lic = licensed(p);
  // Installed release
  cTxt(ctx, 'Installed release', x, y + 17, { size: 22, weight: 700 });
  let gx = x;
  for (const [l, v] of [['State', running ? 'Running' : 'No app installed yet'], ['App version', running ? PKG_VERSION : 'not installed yet'], ['Last update', running ? p.lastUpdate : 'never']]) {
    ctx.fillStyle = CUI.borderStrong; ctx.fillRect(gx, y + 46, 2, 40.3);
    cTxt(ctx, l, gx + 12, y + 54.6, { size: 12, color: CUI.muted });
    cTxt(ctx, v, gx + 12, y + 75.2, { weight: 600 });
    gx += 12 + Math.max(cWid(ctx, l, 12), cWid(ctx, v, 14, 600)) + 32;
  }
  reg('release', x, y, CW, 105);
  if (p.flash === 'release') hlFrame(ctx, x - 8, y + 38, gx - x - 14, 56);
  cRule(ctx, x, y + 104.4, CW);
  y += 105.4 + 16;
  // Maintenance and portal access, beside Activity (same height)
  const w1 = 674.4, ax = x + w1 + 16, w2 = CW - w1 - 16;
  // the portal password can be copied for 72 h after the install; its button
  // wraps to a second row
  const pass = running && p.portalPass, hm = p.healthMsg ? cLines(ctx, p.healthMsg[1], w1 - 34, 13).length : 0;
  const h = 165.5 + (pass ? 38 : 0) + (hm ? MSG_H + (hm - 1) * 20 : 0);
  cCard(ctx, x, y, w1, h, 'Maintenance and portal access', 'card-status', p);
  const addr = p.saved ? `${p.saved.host}${p.saved.domain ? ` (${p.saved.domain})` : ''}` : 'not set yet';
  cTxt(ctx, 'Address', ix, y + 63.6, { color: CUI.muted }); const aw = cTxt(ctx, addr, ix + 202, y + 63.6);
  reg('sys-address', ix + 202, y + 52, aw, 24);
  if (p.hl === 'sys-address') hlFrame(ctx, ix + 195, y + 50.5, aw + 14, 26);
  cTxt(ctx, 'Open the appliance', ix, y + 91.3, { color: CUI.muted });
  if (running) { const lw = cTxt(ctx, p.portal, ix + 202, y + 91.3, { color: CUI.url }); cRule(ctx, ix + 202, y + 99, lw, CUI.url); reg('portal-link', ix + 202, y + 80, lw, 22); } else cTxt(ctx, 'not available yet', ix + 202, y + 91.3);
  let bx = ix;
  bx += conBtnP(ctx, p, 'Check the appliance', bx, y + 118.4, 'btn-health', { disabled: !running || p.busy }) + 8;
  bx += conBtnP(ctx, p, 'Go back to the previous version', bx, y + 118.4, 'btn-rollback', { kind: 'danger', disabled: true }) + 8;
  conBtnP(ctx, p, 'Restart the current version', bx, y + 118.4, 'btn-restart', { disabled: !running || p.busy || !lic });
  if (pass) {
    const pw = conBtnP(ctx, p, 'Copy portal password', ix, y + 156.4, 'btn-portal-pass');
    if (p.hl === 'btn-portal-pass') hlFrame(ctx, ix - 4, y + 152.4, pw + 8, 38);
  }
  cMsg(ctx, p.healthMsg, ix, y + 168.4 + (pass ? 38 : 0), w1 - 34);
  // Activity
  const job = p.job, bxA = ax + 17, wA = w2 - 34;
  cCard(ctx, ax, y, w2, h, 'Activity', 'card-activity', p);
  const ap = job ? ['Working', 'busy'] : p.actDone ? ['Done', 'idle'] : ['Idle', 'idle'];
  const pw = cPill(ctx, ap[0], bxA, y + 65.4, ap[1]);
  cTxt(ctx, job ? job.text : p.actDone ? 'Update' : 'No update in progress.', bxA + pw + 8, y + 65.4, { size: 13, color: CUI.muted });
  if (job) {
    const sw = (wA - 24) / 5;
    PHASES.forEach((n, i) => {
      const sx = bxA + i * (sw + 6), st = i < job.step ? 'done' : i === job.step ? 'now' : '';
      ctx.fillStyle = { done: CUI.accent, now: CUI.warnText }[st] || CUI.border; ctx.fillRect(sx, y + 91.7, sw, 3);
      cTxt(ctx, n, sx, y + 108.7, { size: 11, color: st ? CUI.text : CUI.muted, weight: st === 'now' ? 600 : 400 });
    });
    cBar(ctx, bxA, y + 129.7, wA, null, p.barK || 0);
  } else cMsg(ctx, p.actMsg, bxA, y + 97.7, wA);
  y += h + 16;
  // Network address
  const sm = (p.siteBusy ? 18 : 0) + (p.siteMsg ? MSG_H : 0), ah = 311.3 + sm, col = (iw - 12) / 2;
  cCard(ctx, x, y, CW, ah, 'Network address', 'card-address', p);
  cTxt(ctx, 'The address people type to reach the appliance on your network. The domain is optional: leave it empty to use the IP address.', ix, y + 63.1, { size: 13, color: CUI.help });
  const field = (fx, label, ph, hint, name, id) => {
    cTxt(ctx, label, fx, y + 106.7, { size: 12, color: CUI.muted });
    cInput(ctx, fx, y + 120.8, col, 37.7, { value: p[name] || '', placeholder: ph, focused: p.focus === name, hl: p.hl === name, blink: p.blink, id });
    cTxt(ctx, hint, fx, y + 173, { size: 12, color: CUI.help });
  };
  field(ix, 'IP address', '192.168.1.10', 'The address of this server on your network.', 'siteHost', 'site-host');
  field(ix + col + 12, 'Domain name (optional)', 'empty uses the IP address', 'Use it if the appliance has a name in your network.', 'siteDomain', 'site-domain');
  bx = ix;
  bx += conBtnP(ctx, p, 'Save', bx, y + 199.1, 'site-save', { kind: 'primary', disabled: p.siteBusy || p.busy }) + 8;
  bx += conBtnP(ctx, p, 'Apply to the running app', bx, y + 199.1, 'site-apply', { disabled: !p.saved || !running || p.siteBusy || p.busy }) + 8;
  bx += conBtnP(ctx, p, 'Use the address in my browser', bx, y + 199.1, 'site-detect', { kind: 'ghost' }) + 8;
  const sp = !p.saved ? ['Not set', 'busy'] : running ? ['In use', 'idle'] : ['Saved', 'idle'];
  cPill(ctx, sp[0], bx, y + 214.1, sp[1]);
  cTxt(ctx, !p.saved ? 'The appliance address is not set yet. Set it before installing an update.'
    : running ? 'The running appliance uses this address.' : 'Saved. It is used automatically the first time you install an update.', ix, y + 243.6, { size: 12, color: CUI.help });
  if (p.siteBusy) cBar(ctx, ix, y + 264, iw, null, p.barK || 0);
  cMsg(ctx, p.siteMsg, ix, y + 273.7 + (p.siteBusy ? 18 : 0), iw);
  const hw = cPill(ctx, 'HTTPS', ix, y + 281.7 + sm, 'idle');
  cTxt(ctx, 'self-signed certificate (browser warning is expected)', ix + hw + 8, y + 281.7 + sm, { size: 13, color: CUI.muted });
  y += ah + 16;
  // Update package
  const staged = p.staged || [], up = p.upPct != null;
  const uh = 181.2 + (up ? 42.1 : 0) + (lic ? 0 : p.saved ? MSG_H : 34) + (p.upMsg ? MSG_H : 0) + (p.saved ? 0 : 30) + (staged.length ? 131.9 : 0);
  cCard(ctx, x, y, CW, uh, 'Update package', 'card-update', p);
  cTxt(ctx, 'Upload the update file you received, then press Install. The previous version stays available for a rollback.', ix, y + 63.1, { size: 13, color: CUI.help });
  cDrop(ctx, ix, y + 86.2, iw, 'Choose an update file', 'or drag it here (.tar)', { disabled: !lic || up, hot: p.dropHot === 'drop', id: 'drop' });
  let yy = y + 164.2;
  if (!lic) {
    const w = cTxt(ctx, 'An active license is required to upload a package or start services. ', ix, yy + 22, { size: 13 });
    cLink(ctx, p, 'Manage licenses', ix + w, yy + 22, 'up-lic');
    yy += p.saved ? MSG_H : 34;
  }
  if (up) {
    const cwB = conBtnP(ctx, p, 'Cancel', ix + iw, yy + 12, 'up-cancel', { align: 'right', disabled: p.upPct >= 100 });
    cTxt(ctx, `${Math.round(p.upPct)}%`, ix + iw - cwB - 10, yy + 27, { size: 13, color: CUI.muted, align: 'right' });
    cBar(ctx, ix, yy + 24, iw - cwB - 53, p.upPct);
    yy += 42.1;
  }
  if (p.upMsg) { cMsg(ctx, p.upMsg, ix, yy + 20, iw); yy += MSG_H; }
  if (!p.saved) {
    const w = cTxt(ctx, 'Set the appliance address before installing. ', ix, yy + 18, { size: 12, color: CUI.help });
    cLink(ctx, p, 'Configure address', ix + w, yy + 18, 'up-addr');
    yy += 30;
  }
  if (staged.length) {
    cRule(ctx, ix, yy + 20, iw, CUI.borderSoft);
    cTxt(ctx, 'Ready to install', ix, yy + 45.6, { size: 12, weight: 600, color: CUI.muted });
    const it = staged[0], sy = yy + 65.7;
    cBox(ctx, ix, sy, iw, 66.3, CUI.panel2, CUI.borderSoft);
    cTxt(ctx, it.name, ix + 13, sy + 23.5, { weight: 600 });
    cTxt(ctx, it.meta, ix + 13, sy + 43.2, { size: 12, color: CUI.muted });
    const rw = conBtnP(ctx, p, 'Remove', ix + iw - 13, sy + 18, 'staged-remove', { kind: 'ghost', align: 'right', disabled: p.busy });
    const nw = conBtnP(ctx, p, 'Install', ix + iw - 23 - rw, sy + 18, 'staged-install', { kind: 'primary', align: 'right', disabled: p.busy || !lic || !p.saved });
    reg('staged', ix, sy - 40, iw, 106);
    if (p.hl === 'staged-install') hlFrame(ctx, ix + iw - 23 - rw - nw - 4, sy + 14, nw + 8, 38);
  }
  y += uh + 16;
  // Advanced details (closed <details>)
  cCard(ctx, x, y, CW, 55.7, null, 'card-advanced', p);
  cTri(ctx, ix, y + 27.5);
  cTxt(ctx, 'Advanced details', ix + 14.8, y + 27.5, { weight: 600 });
  return y + 55.7 + 20;
}

// the marker of a closed or open <details>
function cTri(ctx, x, y, open = false) {
  ctx.fillStyle = CUI.text; ctx.beginPath();
  if (open) { ctx.moveTo(x, y - 3.5); ctx.lineTo(x + 9, y - 3.5); ctx.lineTo(x + 4.5, y + 4); } else { ctx.moveTo(x, y - 4.5); ctx.lineTo(x + 7.5, y); ctx.lineTo(x, y + 4.5); }
  ctx.fill();
}

// --- Licenses page -----------------------------------------------------------------

function drawLicense(ctx, vw, p) {
  const x = Math.round((vw - CW) / 2), ix = x + 17, iw = CW - 34, lic = p.lic;
  let y = HEAD_H + 20;
  // System license
  cCard(ctx, x, y, CW, 256.5, null, 'card-lic-status', p);
  const [bg, fg] = LIC_TONES[lic.tone];
  rr(ctx, x + 1, y + 1, CW - 2, 80.2, [3, 3, 0, 0]); ctx.fillStyle = bg; ctx.fill();
  cTxt(ctx, 'System license', ix, y + 28, { size: 17, weight: 600, color: fg });
  cTxt(ctx, lic.msg, ix, y + 55.1, { size: 13, color: fg });
  cPill(ctx, lic.label, ix + iw, y + 41.1, null, { align: 'right', outline: fg });
  cRule(ctx, ix, y + 101.2, iw); cRule(ctx, ix, y + 188.5, iw);
  [['Valid from', lic.since], ['Valid until', lic.until], ['Last checked', lic.checked]].forEach(([dt, dd], i) => {
    cTxt(ctx, dt, ix + i * 376.65, y + 130.7, { size: 12, color: CUI.muted });
    cTxt(ctx, dd, ix + i * 376.65, y + 157.3, { weight: i === 1 ? 600 : 400 });
  });
  conBtnP(ctx, p, 'Check license status', ix + iw, y + 209.5, 'lic-retry', { align: 'right', disabled: !!p.licBusy || p.busy });
  y += 256.5 + 16;
  // Add a license
  const res = p.licResult, prev = p.licPreview;
  const ah = 181.2 + (p.licBusy ? 18 : 0) + (res ? 100.5 : 0) + (prev ? 250.1 : 0);
  cCard(ctx, x, y, CW, ah, 'Add a license', 'card-lic-add', p);
  cTxt(ctx, 'Select the license file provided by SEMEQ for this appliance.', ix, y + 63.1, { size: 13, color: CUI.help });
  cDrop(ctx, ix, y + 86.2, iw, 'Choose a license file', 'or drag it here (.smqlic)', { disabled: !!p.licBusy, hot: p.dropHot === 'license-drop', id: 'license-drop' });
  let yy = y + 164.2;
  if (p.licBusy) { cBar(ctx, ix, yy + 12, iw, null, p.barK || 0); yy += 18; }
  if (res) {
    const [rbg, rfg] = res.kind === 'ok' ? [CUI.okSoft, CUI.okText] : res.kind === 'err' ? [CUI.failSoft, CUI.failText] : [CUI.warnSoft, CUI.warnText];
    cBox(ctx, ix, yy + 16, iw, 84.5, rbg, rfg);
    cTxt(ctx, res.kind === 'ok' ? '✓' : res.kind === 'err' ? '✕' : '…', ix + 27, yy + 44, { size: 24, color: rfg, align: 'center', font: UI.font });
    cTxt(ctx, res.title, ix + 53, yy + 45, { size: 16, weight: 700, color: rfg });
    cTxt(ctx, res.text, ix + 53, yy + 72.2, { color: rfg });
    yy += 100.5;
  }
  if (prev) {
    cRule(ctx, ix, yy + 20, iw, CUI.borderSoft);
    cTxt(ctx, 'Review license', ix, yy + 45.5, { size: 12, weight: 600, color: CUI.muted });
    [['License', LIC_UUID], ['Product', 'SEMEQ On-Premise'], ['Issued on', '30/11/2026, 07:48:56'], ['Duration to add', '365 days']].forEach(([a, b], i) => {
      cTxt(ctx, a, ix, yy + 76 + i * 27.7, { color: CUI.muted }); cTxt(ctx, b, ix + 202, yy + 76 + i * 27.7);
    });
    reg('lic-review', ix, yy + 30, iw, 220);
    cTxt(ctx, 'Do you want to activate this license?', ix, yy + 194.8, { weight: 700 });
    const aw = conBtnP(ctx, p, 'Activate license', ix + iw, yy + 220, 'lic-activate', { kind: 'primary', align: 'right' });
    conBtnP(ctx, p, 'Cancel', ix + iw - aw - 8, yy + 220, 'lic-cancel', { align: 'right' });
    if (p.hl === 'lic-activate') hlFrame(ctx, ix + iw - aw - 4, yy + 216, aw + 8, 38);
  }
  y += ah + 16;
  // License history (a <details>, closed until it is opened)
  const rows = p.licRows || [];
  cCard(ctx, x, y, CW, 55.7, null, 'card-lic-hist', p);
  cTri(ctx, ix, y + 27.5);
  const tw = cTxt(ctx, 'License history', ix + 14.8, y + 27.5, { weight: 600 });
  cTxt(ctx, ` (${rows.length})`, ix + 14.8 + tw, y + 27.5, { weight: 600 });
  return y + 55.7 + 20;
}

// --- Monitoring page --------------------------------------------------------------

// donut gauge of the Services table: amber from 70%, red from 90%
function cRing(ctx, x, y, v, color, detail) {
  const c = v >= 90 ? CUI.redRing : v >= 70 ? CUI.amberRing : color, r = 17.7, cx = x + 20;
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(cx, y, r, 0, Math.PI * 2); ctx.strokeStyle = CUI.border; ctx.stroke();
  if (v > 0.05) {
    ctx.beginPath(); ctx.arc(cx, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(100, v) / 100);
    ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineCap = 'butt';
  }
  cTxt(ctx, `${v.toFixed(1)}%`, x + 50, detail ? y - 9 : y, { size: 15, weight: 600 });
  if (detail) cTxt(ctx, detail, x + 50, y + 11.2, { size: 12, color: CUI.muted });
}

function cThead(ctx, ix, iw, y, cols, labels) {
  ctx.fillStyle = CUI.panel2; ctx.fillRect(ix, y, iw, 34); cRule(ctx, ix, y + 34, iw);
  labels.forEach((h, i) => cTxt(ctx, h, cols[i], y + 16.7, { size: 12, color: CUI.muted, weight: 500 }));
}

function drawMonitor(ctx, vw, p) {
  const x = Math.round((vw - CW) / 2), ix = x + 17, iw = CW - 34;
  const n = p.monT || 0;          // one sample every 5 s
  const clock0 = p.monClock || 0; // seconds of day of sample 0
  let y = HEAD_H + 20;
  // KPIs: one grid, 1 px between the cells
  const cpu = cpuAt(n + 179), mem = memAt(n + 179);
  const kpis = [
    ['CPU', `${cpu.toFixed(1)}%`, '8 cores'],
    ['Memory', `${mem.toFixed(1)}%`, `${fmtGB(HOST_MEM_GB * mem / 100)} of ${fmtGB(HOST_MEM_GB)}`],
    ['Load (1 min)', (0.6 + cpu / 22).toFixed(2), '8 cores'],
    ['Data volume', `${(p.dataPct || 0).toFixed(1)}%`, `${fmtGB(499.7 * (p.dataPct || 0) / 100)} of 499.7 GB`],
    ['System disk', '38.4%', '11.3 GB of 29.4 GB'],
    ['Disk I/O', `${(0.4 + 1.6 * hnoise(n, 31)).toFixed(1)} / ${(1.2 + 3.1 * hnoise(n, 32)).toFixed(1)} MB`, 'read / write per second'],
  ];
  const kh = 94.3, kw = (CW - 7) / 6;
  reg('kpis', x, y, CW, kh);
  ctx.fillStyle = CUI.border; ctx.fillRect(x, y, CW, kh);
  kpis.forEach(([l, v, s], i) => {
    const kx = x + 1 + i * (kw + 1);
    cBox(ctx, kx, y + 1, kw, kh - 2, CUI.panel, CUI.border);
    cTxt(ctx, l, kx + 15, y + 22.5, { size: 12, color: CUI.muted });
    cTxt(ctx, v, kx + 15, y + 45.6, { size: i === 5 ? 16 : 20, weight: 600, font: UI.mono });
    cTxt(ctx, s, kx + 15, y + 70.1, { size: 12, color: CUI.muted });
  });
  if (p.flash === 'kpis') hlFrame(ctx, x - 5, y - 5, CW + 10, kh + 10);
  y += kh + 16;
  // chart, last 15 min (180 samples)
  cCard(ctx, x, y, CW, 230.1, 'System, last 15 min', 'card-chart', p);
  const lr = ix + iw;
  cTxt(ctx, 'Memory %', lr, y + 29.5, { size: 12, color: CUI.muted, align: 'right' });
  cTxt(ctx, 'CPU %', lr - 89.3, y + 29.5, { size: 12, color: CUI.muted, align: 'right' });
  ctx.fillStyle = CUI.mem; ctx.fillRect(lr - 77.2, y + 28.2, 10, 3);
  ctx.fillStyle = CUI.cpu; ctx.fillRect(lr - 144.7, y + 28.2, 10, 3);
  const gx = ix + 30, gy = y + 52.6, gw = iw - 30, gh = 160;
  reg('chart', gx, gy, gw, gh);
  [100, 50, 0].forEach(v => {
    const ly = gy + gh * (100 - v) / 100;
    ctx.fillStyle = 'rgba(34,43,77,.8)'; ctx.fillRect(gx, ly, gw, 1);
    cTxt(ctx, String(v), ix, ly, { size: 11, color: CUI.muted });
  });
  const series = (fn, color) => {
    ctx.beginPath();
    for (let i = 0; i < 180; i++) {
      const px = gx + gw * i / 179, py = gy + gh * (100 - fn(n + i)) / 100;
      if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
    }
    ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.stroke();
  };
  series(cpuAt, CUI.cpu); series(memAt, CUI.mem);
  if (p.chartHover != null) {
    const i = Math.round(p.chartHover), px = gx + gw * i / 179;
    ctx.fillStyle = CUI.borderStrong; ctx.fillRect(px, gy, 1, gh);
    const s = `${clockAt(clock0 + (n + i) * 5)} · CPU ${cpuAt(n + i).toFixed(1)}% · Mem ${memAt(n + i).toFixed(1)}%`;
    const tw = cWid(ctx, s, 12) + 18, tx = Math.min(px + 8, gx + gw - tw);
    cBox(ctx, tx, gy + 4, tw, 28, CUI.bg, CUI.border);
    cTxt(ctx, s, tx + 9, gy + 18, { size: 12 });
    reg('chart-hover', px - 1, gy + gh * 0.55, 2, 2);
  }
  y += 230.1 + 16;
  cTxt(ctx, 'Everything below is also recorded every 5 s for the last 24 h.', x, y + 15, { size: 13, color: CUI.help });
  const rw = conBtnP(ctx, p, p.reportBusy ? 'Building report...' : 'Download 24 h report', x + CW, y, 'mon-report', { kind: 'ghost', align: 'right', disabled: !!p.reportBusy });
  reg('mon-bar', x, y, CW, 30);
  if (p.hl === 'mon-report') hlFrame(ctx, x + CW - rw - 4, y - 4, rw + 8, 38);
  y += 30 + 16;
  // Services
  const rows = SERVICES.flat(), RH = 58.8;
  const sh = 105.7 - 17.6 + rows.length * RH + 17;
  cCard(ctx, x, y, CW, sh, 'Services', 'card-svc', p);
  cTxt(ctx, `${rows.length} running`, lr, y + 29.5, { size: 12, color: CUI.muted, align: 'right' });
  const cols = [ix + 10, ix + 252.4, ix + 475.7, ix + 722.1];
  cThead(ctx, ix, iw, y + 53.1, cols, ['Service', 'Status', 'CPU', 'Memory']);
  let ry = y + 88.1, k = 0;
  SERVICES.forEach((g, gi) => g.forEach(([name, st, c0, mb, limit], i) => {
    const c = Math.max(0, c0 * (0.7 + 0.6 * smooth(n + k * 13, 40 + k, 4))), my = ry + 29;
    cTxt(ctx, name, cols[0], my, { weight: 700 });
    const [label, tone] = SVC_STATUS[st];
    cPill(ctx, label, cols[1], my + 0.6, tone);
    cRing(ctx, cols[2], my, c, CUI.cpu);
    cRing(ctx, cols[3], my, limit ? 100 * mb / limit : 100 * mb / (HOST_MEM_GB * 1024), CUI.mem, limit ? `${fmtMB(mb)} / ${fmtMB(limit)}` : `${fmtMB(mb)}, no limit`);
    cRule(ctx, ix, ry + RH - 1, iw, i === g.length - 1 && gi < SERVICES.length - 1 ? CUI.borderStrong : CUI.border);
    ry += RH; k++;
  }));
  y += sh + 16;
  // Events, last hour (the table scrolls past 320 px)
  const ev = p.events || [], th = Math.min(285, Math.max(1, ev.length) * 38.7), eh = 88.1 + th + 17;
  cCard(ctx, x, y, CW, eh, 'Events, last hour', 'card-evt', p);
  if (ev.length) cTxt(ctx, String(ev.length), lr, y + 29.5, { size: 12, color: CUI.muted, align: 'right' });
  const ec = [ix + 10, ix + 401.5, ix + 793];
  cThead(ctx, ix, iw, y + 53.1, ec, ['Time', 'Service', 'Event']);
  ctx.save(); ctx.beginPath(); ctx.rect(ix, y + 88.1, iw, th); ctx.clip();
  if (!ev.length) cTxt(ctx, 'No events in the last hour.', ec[0], y + 107, { size: 13, color: CUI.muted });
  ev.forEach(([t, s, e], i) => {
    const ey = y + 88.1 + i * 38.7;
    cTxt(ctx, t, ec[0], ey + 19, { font: UI.mono, size: 13 }); cTxt(ctx, s, ec[1], ey + 19); cTxt(ctx, e, ec[2], ey + 19);
    cRule(ctx, ix, ey + 37.7, iw);
  });
  ctx.restore();
  return y + eh + 20;
}

// --- a page: scroll, header, overlays, pointer ------------------------------------------

function clampScrollOf(s, sig, vh) { PG.vh = vh; return clampScroll(scrollOf(s, sig)); }

// after the layout is known: registry, scroll bar and pointer
function finishPage(ctx, vw, vh, p, sig, sc, end) {
  PG.rects = PG.next; PG.sig = sig; PG.contentH = end;
  // a scroll aimed at a card is resolved from the previous frame's layout: if
  // this frame moved it, draw again
  if (Math.abs(clampScroll(scrollOf(p.scroll, sig)) - sc) > 0.5) PG.stale = true;
  PG.scroll = sc;
  if (end > vh + 1) {
    const th = Math.max(40, vh * vh / end), ty = sc / (end - vh) * (vh - th);
    rr(ctx, vw - 9, ty + 2, 6, th - 4, 3); ctx.fillStyle = 'rgba(177,190,208,.45)'; ctx.fill();
  }
  drawPointer(ctx, p);
}

function drawSignedIn(ctx, vw, vh, p) {
  const sig = `app:${p.tab}`;
  PG.vw = vw; PG.headH = HEAD_H;
  const sc = clampScrollOf(p.scroll, sig, vh);
  PG.next = {}; PG.fixed = false; PG.defer = [];
  ctx.save();
  ctx.translate(0, -sc);
  const end = { system: drawSystem, license: drawLicense, monitor: drawMonitor }[p.tab](ctx, vw, p);
  ctx.restore();
  PG.fixed = true;
  drawHeader(ctx, vw, p);
  if (p.files) drawFiles(ctx, vw, vh, p.files);
  if (p.dl) drawDownloads(ctx, vw, p.dl);
  finishPage(ctx, vw, vh, p, sig, sc, end);
}
