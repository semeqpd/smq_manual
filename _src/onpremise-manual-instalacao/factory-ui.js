// Appliance Factory pages on the notebook browser (factory part). Layout,
// texts and colours follow appliance-factory (templates/ and
// static/css/factory.css): navy background, orange primary buttons, the
// two-row header, the six-step appliance wizard. The page state is plain data
// in term.page (views 'f-*'), driven by factory-steps.js and drawn here with
// the helpers of webconsole.js (txt, para, rr, reg, scroll and pointer).

const FUI = {
  bg: '#0c113d', raised: '#1e2766', raisedHover: '#283174', border: '#2a3570', borderStrong: '#5f70ad', borderSoft: '#1d2658',
  text: '#f0f0f0', muted: '#a9b0cf', accent: '#f28832', accentHover: '#f59b55', accentSoft: 'rgba(242,136,50,.16)',
  danger: '#a34545', okSoft: '#10301f', okText: '#9ce0c0', okBorder: '#1f5a3a', warnSoft: '#4a3b18', warnText: '#edcf8a',
  failSoft: '#4e2323', failText: '#f0b4b4', code: '#060818', codeText: '#cfd6ef', codeGreen: '#7ee0a1',
};
const FHEAD = 92;            // header: brand row + navigation row
const FAC_W = 900;           // content column

// --- components ------------------------------------------------------------------

// .btn: primary (orange, navy text) | ghost | danger | '' ; returns the width
function fBtn(ctx, label, x, y, { kind = '', small = false, disabled = false, hover = false, pressed = false, align = 'left', id = null } = {}) {
  const size = small ? 12.5 : 13.5, h = small ? 28 : 34;
  const w = Math.ceil(measure(ctx, label, size, kind === 'primary' ? 500 : 400)) + (small ? 22 : 28);
  if (align === 'right') x -= w;
  reg(id, x, y, w, h);
  ctx.save();
  if (disabled) { ctx.globalAlpha = 0.45; hover = false; }
  if (pressed) y += 1;
  const bg = { primary: hover || pressed ? FUI.accentHover : FUI.accent, danger: hover || pressed ? '#8d3a3a' : FUI.danger, ghost: hover ? 'rgba(255,255,255,.04)' : 'rgba(0,0,0,0)', '': hover ? FUI.raisedHover : FUI.raised }[kind];
  const bd = { primary: bg, danger: bg, ghost: hover ? FUI.borderStrong : FUI.border, '': FUI.border }[kind];
  rr(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 7);
  ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = bd; ctx.lineWidth = 1; ctx.stroke();
  const color = kind === 'primary' ? FUI.bg : kind === 'ghost' && !hover ? FUI.muted : '#fff';
  txt(ctx, label, x + w / 2, y + h / 2 + 0.5, { size, align: 'center', color, weight: kind === 'primary' ? 500 : 400 });
  ctx.restore();
  return w;
}

const FTAG = { ok: [FUI.okSoft, FUI.okText], warn: [FUI.warnSoft, FUI.warnText], fail: [FUI.failSoft, FUI.failText], accent: [FUI.accentSoft, FUI.accentHover], '': [FUI.raised, FUI.muted] };

function fTag(ctx, label, x, y, tone = '', { align = 'left' } = {}) {
  const [bg, fg] = FTAG[tone] || FTAG[''];
  const w = Math.ceil(measure(ctx, label, 11.5)) + 14;
  if (align === 'right') x -= w;
  rr(ctx, x, y - 10, w, 20, 5); ctx.fillStyle = bg; ctx.fill();
  txt(ctx, label, x + w / 2, y + 0.5, { size: 11.5, color: fg, align: 'center' });
  return w;
}

const JOB_TONE = { done: 'ok', running: 'accent', queued: '', failed: 'fail', cancelled: 'warn', pending: '' };

function fPanel(ctx, x, y, w, h, { done = false, flash = false } = {}) {
  rr(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 10);
  ctx.fillStyle = FUI.bg; ctx.fill();
  ctx.strokeStyle = flash ? FUI.accent : done ? FUI.okBorder : FUI.border; ctx.lineWidth = flash ? 2 : 1; ctx.stroke();
}

// a card whose height follows its content: body(c, y0) draws from y0 and
// returns where it ended; it runs once on the dry context to size the card
function fCard(ctx, x, y, w, id, body, opts = {}) {
  const pad = 18;
  // a first pass learns the height: on the same context, clipped to nothing,
  // so the text wraps exactly as in the drawn pass (a separate canvas can
  // measure a line a fraction of a pixel differently and break it elsewhere)
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, 0, 0); ctx.clip();
  const h = body(ctx, y + pad) - y + pad;
  ctx.restore();
  fPanel(ctx, x, y, w, h, opts);
  reg(id, x, y, w, h);
  body(ctx, y + pad);
  return y + h;
}

function fInput(ctx, x, y, w, { value = '', placeholder = '', focused = false, hl = false, blink = false, id = null, mono = false } = {}) {
  reg(id, x, y, w, 36);
  regTyped(hl, value, x, y, w, 36);
  rr(ctx, x + 0.5, y + 0.5, w - 1, 35, 7);
  ctx.fillStyle = '#080c2e'; ctx.fill();
  ctx.strokeStyle = focused ? FUI.accent : FUI.borderStrong; ctx.lineWidth = focused ? 1.6 : 1; ctx.stroke();
  const masked = typeof value === 'number';
  const s = masked ? '●'.repeat(value) : value;
  let tw = 0;
  if (s) tw = txt(ctx, s, x + 11, y + 18, masked ? { size: 10, spacing: 2.2, color: FUI.text } : { size: 13.5, color: FUI.text, font: mono ? UI.mono : UI.font });
  else if (placeholder) txt(ctx, placeholder, x + 11, y + 18, { size: 13.5, color: '#5d6687' });
  if (focused && blink) { ctx.fillStyle = FUI.text; ctx.fillRect(x + 11 + tw + (s ? 1 : 0), y + 9, 1.2, 18); }
  if (hl && s) hlFrame(ctx, x + 6, y + 6, tw + 10, 24);
}

function fSelect(ctx, x, y, w, label, { open = false, id = null, hl = false } = {}) {
  reg(id, x, y, w, 34);
  rr(ctx, x + 0.5, y + 0.5, w - 1, 33, 7); ctx.fillStyle = '#080c2e'; ctx.fill();
  ctx.strokeStyle = open ? FUI.accent : FUI.borderStrong; ctx.lineWidth = open ? 1.6 : 1; ctx.stroke();
  const tw = txt(ctx, label, x + 11, y + 17, { size: 13.5, color: FUI.text });
  ctx.strokeStyle = FUI.muted; ctx.lineWidth = 1.5; ctx.beginPath();
  ctx.moveTo(x + w - 20, y + 14); ctx.lineTo(x + w - 15, y + 19); ctx.lineTo(x + w - 10, y + 14); ctx.stroke();
  if (hl) hlFrame(ctx, x + 6, y + 5, tw + 10, 24);
}

// the open list of a select (drawn after the page, over what follows)
function fOptions(ctx, x, y, w, items, sel, idp) {
  PG.defer.push(() => {
    const h = items.length * 28 + 8;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 4;
    rr(ctx, x, y, w, h, 7); ctx.fillStyle = '#141a4a'; ctx.fill();
    ctx.restore();
    rr(ctx, x, y, w, h, 7); ctx.strokeStyle = FUI.borderStrong; ctx.lineWidth = 1; ctx.stroke();
    items.forEach((it, i) => {
      const iy = y + 4 + i * 28;
      if (i === sel) { rr(ctx, x + 4, iy, w - 8, 28, 5); ctx.fillStyle = FUI.accentSoft; ctx.fill(); }
      txt(ctx, it, x + 12, iy + 14, { size: 13.5, color: i === sel ? FUI.text : FUI.muted });
      reg(`${idp}-${i}`, x + 4, iy, w - 8, 28);
    });
  });
}

function fCheck(ctx, x, y, on, label, { id = null, hl = false, size = 13 } = {}) {
  rr(ctx, x, y - 7, 14, 14, 3);
  ctx.fillStyle = on ? FUI.accent : '#fff'; ctx.fill();
  ctx.strokeStyle = on ? FUI.accent : '#767676'; ctx.lineWidth = 1; ctx.stroke();
  if (on) {
    ctx.strokeStyle = FUI.bg; ctx.lineWidth = 2; ctx.beginPath();
    ctx.moveTo(x + 3, y); ctx.lineTo(x + 6, y + 3.2); ctx.lineTo(x + 11, y - 3.5); ctx.stroke();
  }
  const w = label ? txt(ctx, label, x + 22, y, { size, color: FUI.text }) : 0;
  reg(id, x - 3, y - 10, w + 28, 20);
  if (hl) hlFrame(ctx, x - 5, y - 11, w + 33, 22);
  return w + 22;
}

const fLabel = (ctx, s, x, y) => txt(ctx, s, x, y, { size: 12.5, color: FUI.muted });
const fHint = (ctx, s, x, y, w = 560) => para(ctx, s, x, y, w, { size: 12, color: FUI.muted, lh: 17 });

// a link: orange text, returns the width
function fLink(ctx, s, x, y, { id = null, size = 13, mono = false } = {}) {
  const w = txt(ctx, s, x, y, { size, color: FUI.accent, font: mono ? UI.mono : UI.font });
  reg(id, x, y - 9, w, 18);
  return w;
}

// inline runs [text, style] on one line: style '' | 'mono' | 'link' | 'b'
function fRuns(ctx, runs, x, y, { size = 13, color = FUI.muted } = {}) {
  let cx = x;
  for (const [s, st] of runs) {
    if (st === 'link') cx += fLink(ctx, s, cx, y, { size });
    else cx += txt(ctx, s, cx, y, { size: st === 'mono' ? size - 1 : size, color: st === 'b' ? FUI.text : color, weight: st === 'b' ? 600 : 400, font: st === 'mono' ? UI.mono : UI.font });
  }
  return cx - x;
}

// <pre class="log">: plain text on black, long lines wrapped (pre-wrap);
// with maxLines the box keeps its height and follows the end, like the
// log tail of the job page; scrollbar when there is more than fits
function fCode(ctx, lines, x, y, w, { maxLines = 0, size = 11.5, minLines = 0 } = {}) {
  const lh = size + 5.5;
  ctx.font = `400 ${size}px ${UI.mono}`;
  // monospaced: wrap by character count
  const per = Math.max(20, Math.floor((w - 32) / (ctx.measureText('M').width || size * 0.6)));
  const rows = [];
  for (const l of lines) {
    if (!l.length) { rows.push(''); continue; }
    for (let i = 0; i < l.length; i += per) rows.push(l.slice(i, i + per));
  }
  const n = maxLines ? maxLines : Math.max(minLines, rows.length);
  const show = rows.slice(-n);
  const h = n * lh + 18;
  rr(ctx, x, y, w, h, 7); ctx.fillStyle = '#000'; ctx.fill();
  ctx.strokeStyle = FUI.border; ctx.lineWidth = 1; ctx.stroke();
  ctx.save();
  rr(ctx, x, y, w, h, 7); ctx.clip();
  show.forEach((l, i) => txt(ctx, l, x + 14, y + 9 + lh / 2 + i * lh, { size, font: UI.mono, color: '#e8e8e8' }));
  if (rows.length > n) {
    // scrollbar of the pre, at the end
    ctx.fillStyle = '#1a1a1a'; ctx.fillRect(x + w - 14, y + 1, 13, h - 2);
    const th = Math.max(18, (h - 4) * n / rows.length);
    ctx.fillStyle = '#9a9a9a'; ctx.fillRect(x + w - 11, y + h - 2 - th, 7, th);
  }
  ctx.restore();
  return h;
}

// --- header and page heading ------------------------------------------------------

// Global actions, Builds, Keys and Audit are admin-only (templates/base.html): the
// technician's profile sees Dashboard, Appliances and Help
const F_NAV = [['dash', 'Dashboard'], ['apps', 'Appliances'], ['global', 'Global actions'], ['builds', 'Builds'], ['keys', 'Keys'], ['audit', 'Audit'], ['help', 'Help']]
  .filter(([id]) => !TECNICO || ['dash', 'apps', 'help'].includes(id));

function fHeader(ctx, vw, p) {
  ctx.fillStyle = FUI.bg; ctx.fillRect(0, 0, vw, FHEAD);
  ctx.fillStyle = FUI.border; ctx.fillRect(0, FHEAD - 1, vw, 1);
  if (LOGO.complete) ctx.drawImage(LOGO, 22, 15, 73, 19);
  txt(ctx, 'Appliance Factory', 108, 25, { size: 15, weight: 600, color: FUI.text });
  const so = fBtn(ctx, 'Sign out', vw - 22, 10, { kind: 'ghost', small: true, align: 'right', id: 'f-signout' });
  txt(ctx, FAC_USER, vw - 22 - so - 12, 24, { size: 12.5, color: FUI.muted, align: 'right' });
  ctx.fillStyle = FUI.borderSoft; ctx.fillRect(0, 48, vw, 1);
  let x = 18;
  for (const [id, label] of F_NAV) {
    const key = `nav-${id}`, on = p.nav === id, w = measure(ctx, label, 13) + 24;
    reg(key, x, 56, w, 28);
    if (on || hov(p, key)) {
      rr(ctx, x + 0.5, 56.5, w - 1, 27, 6);
      ctx.fillStyle = on ? 'rgba(242,136,50,.13)' : 'rgba(255,255,255,.04)'; ctx.fill();
      ctx.strokeStyle = on ? FUI.accent : FUI.border; ctx.lineWidth = 1; ctx.stroke();
    }
    txt(ctx, label, x + w / 2, 70.5, { size: 13, align: 'center', color: on || hov(p, key) ? FUI.text : FUI.muted });
    x += w + 6;
  }
}

// breadcrumbs, title, description and the action buttons on the right;
// desc may be a string or runs [text, style] (a 'link' run gets the id
// descLink)
function fHead(ctx, x, y, crumbs, title, desc, actions = [], p = {}, { descLink = null } = {}) {
  let cx = x;
  crumbs.forEach((c, i) => {
    const last = i === crumbs.length - 1;
    cx += txt(ctx, c, cx, y, { size: 12, color: last ? FUI.text : FUI.muted, font: last && i > 1 ? UI.mono : UI.font });
    if (!last) cx += txt(ctx, '  /  ', cx, y, { size: 12, color: '#5d6687' });
  });
  txt(ctx, title, x, y + 32, { size: 21, weight: 600, color: FUI.text });
  let dh = 0;
  if (typeof desc === 'string') dh = para(ctx, desc, x, y + 58, 520, { size: 13, color: FUI.muted, lh: 19 });
  else if (desc) {
    let dx = x;
    for (const [s2, st] of desc) {
      if (st === 'link') {
        const w = txt(ctx, s2, dx, y + 58, { size: 13, color: FUI.accent });
        ctx.fillStyle = FUI.accent; ctx.fillRect(dx, y + 66, w, 1);
        reg(descLink, dx - 2, y + 48, w + 4, 20);
        if (descLink && p.hl === descLink) hlFrame(ctx, dx - 4, y + 46, w + 8, 24);
        dx += w;
      } else dx += txt(ctx, s2, dx, y + 58, { size: 13, color: FUI.muted, font: st === 'mono' ? UI.mono : UI.font });
    }
    dh = 19;
  }
  let ax = x + FAC_W;
  for (let i = actions.length - 1; i >= 0; i--) {
    const [label, id, kind = 'ghost'] = actions[i];
    ax -= fBtn(ctx, label, ax, y + 18, { kind, align: 'right', id, hover: hov(p, id), pressed: p.click === id }) + 8;
  }
  return y + 58 + dh + 10;
}

// where a page starts: under the flash messages, which base.html renders
// above the breadcrumbs
function fTop(ctx, x, p) {
  if (!p.notice) return FHEAD + 26;
  fFlash(ctx, x, FHEAD + 18, p.notice);
  return FHEAD + 18 + 52 + 8;
}

// a flash message ("Appliance 'x' created.", "... job
// enqueued for x.")
function fFlash(ctx, x, y, msg) {
  if (!msg) return y;
  rr(ctx, x + 0.5, y + 0.5, FAC_W - 1, 38, 8); ctx.fillStyle = FUI.okSoft; ctx.fill();
  ctx.strokeStyle = FUI.okBorder; ctx.lineWidth = 1; ctx.stroke();
  txt(ctx, msg, x + 14, y + 19.5, { size: 13, color: FUI.okText });
  return y + 52;
}

// --- pages -----------------------------------------------------------------------

function fLogin(ctx, vw, vh, p, blink) {
  const top = Math.round(vh * 0.12);
  if (LOGO.complete) ctx.drawImage(LOGO, Math.round(vw / 2 - 128), top, 92, 24);
  txt(ctx, 'Appliance Factory', vw / 2 - 26, top + 12, { size: 18, weight: 600, color: FUI.text });
  const cw = 360, cx = Math.round((vw - cw) / 2), cy = top + 52, ix = cx + 20, iw = cw - 40;
  fPanel(ctx, cx, cy, cw, 262);
  txt(ctx, 'Sign in', ix, cy + 30, { size: 17, weight: 600, color: FUI.text });
  fLabel(ctx, 'Username', ix, cy + 64);
  fInput(ctx, ix, cy + 76, iw, { value: p.user || '', focused: p.focus === 'user', hl: p.hl === 'user', blink, id: 'f-user' });
  fLabel(ctx, 'Password', ix, cy + 132);
  fInput(ctx, ix, cy + 144, iw, { value: p.pass || 0, focused: p.focus === 'pass', blink, id: 'f-pass' });
  fBtn(ctx, 'Sign in', ix, cy + 204, { kind: 'primary', pressed: p.press === 'signin', id: 'f-signin' });
  return vh;
}

function fDash(ctx, vw, p) {
  const x = Math.round((vw - FAC_W) / 2);
  let y = fHead(ctx, x, FHEAD + 26, ['Dashboard'], 'Dashboard', 'Appliance pipeline status at a glance. Per-appliance actions live in each appliance page.');
  // admin only (user.is_admin)
  if (!TECNICO) {
    let bx = x;
    for (const [l, k] of [['Sync repositories', 'ghost'], ['Prune goldens (dry run)', 'ghost'], ['Prune goldens', 'danger'], ['Prune artifacts (dry run)', 'ghost'], ['Prune artifacts', 'danger']])
      bx += fBtn(ctx, l, bx, y, { kind: k, small: true }) + 6;
    y += 44;
  }
  // active jobs, while any is queued or running
  if (p.active && p.active.length) {
    y = fCard(ctx, x, y, FAC_W, 'd-active', (c, y0) => {
      txt(c, 'Active jobs', x + 18, y0 + 10, { size: 15, weight: 600, color: FUI.text });
      const cols = [0, 250, 400, 520, 720], hy = y0 + 44;
      ['Kind', 'Appliance', 'Status', 'Started by', 'Enqueued'].forEach((h, i) => txt(c, h, x + 18 + cols[i], hy, { size: 12, color: FUI.muted, weight: 600 }));
      c.fillStyle = FUI.border; c.fillRect(x + 18, hy + 13, FAC_W - 36, 1);
      p.active.forEach((j, r) => {
        const ry = hy + 34 + r * 32;
        fLink(c, j.kind, x + 18, ry);
        txt(c, j.app || '-', x + 18 + cols[1], ry, { size: 13, color: j.app ? FUI.accent : FUI.muted });
        fTag(c, j.status, x + 18 + cols[2], ry, JOB_TONE[j.status]);
        txt(c, j.by || FAC_USER, x + 18 + cols[3], ry, { size: 12, color: FUI.muted });
        txt(c, j.at, x + 18 + cols[4], ry, { size: 12, color: FUI.muted });
      });
      return hy + 34 + p.active.length * 32 - 10;
    });
    y += 18;
  }
  // appliances
  y = fCard(ctx, x, y, FAC_W, 'd-apps', (c, y0) => {
    txt(c, 'Appliances', x + 18, y0 + 10, { size: 15, weight: 600, color: FUI.text });
    fBtn(c, 'All appliances', x + FAC_W - 18, y0 - 4, { kind: 'ghost', small: true, align: 'right' });
    const apps = p.apps || [];
    if (!apps.length) return y0 + 40;
    // .appliance-grid: auto-fill columns of at least 250px; each card's
    // .status-line tags wrap (flex-wrap) instead of running past the border
    const gap = 12, gw = FAC_W - 36;
    const cols = Math.max(1, Math.floor((gw + gap) / (250 + gap))), cw = (gw - gap * (cols - 1)) / cols;
    const tagRows = a => {
      const rows = [[]];
      let lw = 0;
      for (const tg of a.tags) {
        const w = Math.ceil(measure(c, tg[0], 11.5)) + 14;
        if (lw && lw + w > cw - 24) { rows.push([]); lw = 0; }
        rows[rows.length - 1].push(tg);
        lw += w + 5;
      }
      return rows;
    };
    const cardH = a => 108 + (tagRows(a).length - 1) * 25;
    let ty = y0 + 36;
    for (let r = 0; r < apps.length; r += cols) {
      const row = apps.slice(r, r + cols), rh = Math.max(...row.map(cardH));
      row.forEach((a, k) => {
        const tx = x + 18 + k * (cw + gap);
        rr(c, tx + 0.5, ty + 0.5, cw - 1, rh - 1, 8); c.strokeStyle = p.flash === `app-${a.name}` ? FUI.accent : FUI.border; c.lineWidth = 1; c.stroke();
        txt(c, a.name, tx + 12, ty + 22, { size: 13.5, weight: 600, color: FUI.text });
        if (a.ver) txt(c, a.ver, tx + 12, ty + 42, { size: 11.5, color: FUI.muted, font: UI.mono });
        let gy = ty + 63;
        tagRows(a).forEach(line => {
          let gx = tx + 12;
          line.forEach(([l, t]) => { gx += fTag(c, l, gx, gy, t) + 5; });
          gy += 25;
        });
        txt(c, `created ${a.created}`, tx + 12, gy + 3, { size: 11.5, color: FUI.muted });
      });
      ty += rh + gap;
    }
    return ty - gap + 8;
  });
  y += 18;
  // global actions (admin only)
  if (!TECNICO) y = 18 + fCard(ctx, x, y, FAC_W, 'd-global', (c, y0) => {
    txt(c, 'Global actions', x + 18, y0 + 10, { size: 15, weight: 600, color: FUI.text });
    txt(c, 'Fleet-wide operations. Per-appliance builds start in the appliance page.', x + 18, y0 + 36, { size: 13, color: FUI.muted });
    const tiles = [
      ['Build golden image', 'Compile a new golden image (Ubuntu + console), the shared base every appliance is deployed from (OS disk uses the script default; build resources are sized automatically from the build machine with a safe host margin).'],
      ['Sign update', 'Sign an app package (from an app package artifact or an upload) with the updates key; download the bundle to install via the client dashboard.'],
      ['App package', 'Build the onpremise app package from a git tag of the onpremise checkout (Docker images + VERSIONS).'],
    ];
    const tw = (FAC_W - 36 - 24) / 3;
    tiles.forEach(([t, d], i) => {
      const tx = x + 18 + i * (tw + 12), ty = y0 + 56;
      rr(c, tx + 0.5, ty + 0.5, tw - 1, 156, 8); c.strokeStyle = FUI.border; c.lineWidth = 1; c.stroke();
      txt(c, t, tx + 12, ty + 18, { size: 13, weight: 600, color: FUI.text });
      para(c, d, tx + 12, ty + 40, tw - 24, { size: 11.5, color: FUI.muted, lh: 16 });
    });
    return y0 + 216;
  });
  // recent jobs
  y = fCard(ctx, x, y, FAC_W, 'd-jobs', (c, y0) => {
    txt(c, 'Recent jobs', x + 18, y0 + 10, { size: 15, weight: 600, color: FUI.text });
    let fx = x + FAC_W - 18;
    for (const l of ['Failed or cancelled', 'Cancelled', 'Failed', 'All']) fx -= fTag(c, l, fx, y0 + 10, l === 'All' ? 'accent' : '', { align: 'right' }) + 5;
    const cols = [0, 200, 310, 395, 590, 745];
    const hy = y0 + 46;
    ['Kind', 'Appliance', 'Status', 'Build ID', 'Started by', 'Created ▼'].forEach((h, i) => txt(c, h, x + 18 + cols[i], hy, { size: 12, color: FUI.muted, weight: 600 }));
    c.fillStyle = FUI.border; c.fillRect(x + 18, hy + 13, FAC_W - 36, 1);
    (p.jobs || []).forEach((j, r) => {
      const ry = hy + 34 + r * 32;
      if (p.flash === `job-${r}`) { rr(c, x + 10, ry - 15, FAC_W - 20, 30, 6); c.fillStyle = FUI.accentSoft; c.fill(); }
      fLink(c, j.kind, x + 18 + cols[0], ry, { id: `job-${r}` });
      txt(c, j.app || '-', x + 18 + cols[1], ry, { size: 13, color: j.app ? FUI.accent : FUI.muted });
      fTag(c, j.status, x + 18 + cols[2], ry, JOB_TONE[j.status]);
      txt(c, j.build, x + 18 + cols[3], ry, { size: 11.5, font: UI.mono, color: FUI.text });
      txt(c, j.by || FAC_USER, x + 18 + cols[4], ry, { size: 12, color: FUI.muted });
      txt(c, j.at, x + 18 + cols[5], ry, { size: 12, color: FUI.muted });
      c.fillStyle = FUI.borderSoft; c.fillRect(x + 18, ry + 16, FAC_W - 36, 1);
    });
    return hy + 34 + (p.jobs || []).length * 32;
  });
  // storage and last backup of the Factory itself
  y += 18;
  y = fCard(ctx, x, y, FAC_W, 'd-disk', (c, y0) => {
    fRuns(c, [['Storage:', 'b'], [' 412.6 GB / 1.8 TB used (22%)', '']], x + 18, y0 + 8, { size: 13, color: FUI.text });
    txt(c, 'free 1.4 TB', x + 18, y0 + 30, { size: 13, color: FUI.muted });
    return y0 + 38;
  });
  y += 18;
  y = fCard(ctx, x, y, FAC_W, 'd-backup', (c, y0) => {
    let bx = x + 18 + fRuns(c, [['Last backup:', 'b'], [' 2026-11-30 03:00 ', '']], x + 18, y0 + 8, { size: 13, color: FUI.text });
    bx += fTag(c, 'ok', bx, y0 + 8, 'ok') + 6;
    txt(c, '8c41f0e2', bx, y0 + 8, { size: 12.5, font: UI.mono, color: FUI.text });
    if (TECNICO) return y0 + 18;
    fBtn(c, 'Backup now', x + FAC_W - 18, y0 - 6, { kind: 'ghost', small: true, align: 'right' });
    para(c, 'Restore: run restic restore <snapshot> on the server with the backup env vars set (see the README Backups section). Backups cover the database, the builder output dir (every key) and the artifacts.', x + 18, y0 + 36, FAC_W - 36, { size: 12.5, color: FUI.muted, lh: 18 });
    return y0 + 62;
  });
  return y + 30;
}

// .tabs of a page: the kinds of Global actions, the groups of Data tools
function fTabs(ctx, x, y, p, pre, cur, items) {
  let tx = x;
  for (const [id, l] of items) {
    const key = `${pre}-${id}`, on = cur === id, w = measure(ctx, l, 13) + 26;
    reg(key, tx, y, w, 30);
    if (on || hov(p, key)) {
      rr(ctx, tx + 0.5, y + 0.5, w - 1, 29, 7);
      ctx.fillStyle = on ? 'rgba(242,136,50,.13)' : 'rgba(255,255,255,.04)'; ctx.fill();
      ctx.strokeStyle = on ? FUI.accent : FUI.border; ctx.lineWidth = 1; ctx.stroke();
    }
    txt(ctx, l, tx + w / 2, y + 15.5, { size: 13, align: 'center', color: on || hov(p, key) ? FUI.text : FUI.muted });
    if (p.hl === key) hlFrame(ctx, tx - 3, y - 3, w + 6, 36);
    tx += w + 6;
  }
}

function fGlobal(ctx, vw, p, blink) {
  const x = Math.round((vw - FAC_W) / 2);
  let y = fHead(ctx, x, FHEAD + 26, ['Dashboard', 'Global actions'], 'Global actions', 'Fleet-wide operations (admin). Per-appliance builds start in the appliance page; this page cannot enqueue them.');
  fTabs(ctx, x, y, p, 'g-tab', p.gtab, [['build', 'Build golden image'], ['app', 'App package'], ['sign', 'Sign update'], ['gateway', 'Upload gateway build']]);
  y += 46;
  const ix = x + 18, iw = FAC_W - 36;
  y = fCard(ctx, x, y, FAC_W, 'g-card', (c, y0) => {
    let yy = y0;
    if (p.gtab === 'app') {
      txt(c, 'Build the onpremise app package from a git tag of the onpremise checkout (Docker images + VERSIONS).', ix, yy + 8, { size: 13, color: FUI.muted });
      yy += 34; fLabel(c, 'Tag', ix, yy); yy += 12;
      fSelect(c, ix, yy, iw, p.gTag || FAC_TAG, { open: p.open === 'g-tag', id: 'g-tag', hl: p.hl === 'g-tag' });
      if (c === ctx && p.open === 'g-tag') fOptions(c, ix, yy + 38, iw, FAC_TAGS, FAC_TAGS.indexOf(p.gTag || FAC_TAG), 'g-tag-o');
      yy += 44; fHint(c, 'Release tag of the onpremise checkout to build the package from.', ix, yy);
      yy += 24; fCheck(c, ix, yy, true, 'Auto sign', { id: 'g-autosign', hl: p.hl === 'g-autosign' });
      yy += 20; fHint(c, 'Also enqueue a Sign update job right after the build.', ix, yy);
    } else {
      para(c, 'Compile a new golden image (Ubuntu + console), the shared base every appliance is deployed from (OS disk uses the script default; build resources are sized automatically from the build machine with a safe host margin).', ix, yy + 8, iw, { size: 13, color: FUI.muted, lh: 19 });
      yy += 52; fLabel(c, 'Console version', ix, yy); yy += 12;
      fSelect(c, ix, yy, iw, p.gConsole || FAC_CONSOLE, { open: p.open === 'g-console', id: 'g-console', hl: p.hl === 'g-console' });
      if (c === ctx && p.open === 'g-console') fOptions(c, ix, yy + 38, iw, FAC_CONSOLES, FAC_CONSOLES.indexOf(p.gConsole || FAC_CONSOLE), 'g-console-o');
      yy += 44; fHint(c, 'Tag of the appliance-console checkout to bake into the golden image.', ix, yy);
      yy += 26; fLabel(c, 'Source commit', ix, yy); yy += 12;
      fInput(c, ix, yy, iw, { id: 'g-commit' });
      yy += 46; fHint(c, 'empty = pin to origin/main (default)', ix, yy);
      yy += 24; fCheck(c, ix, yy, false, 'Force', { id: 'g-force' });
      yy += 20; fHint(c, 'Rebuild from scratch, removing the previous build dir (default reuses it).', ix, yy);
    }
    yy += 22;
    fBtn(c, 'Enqueue', ix, yy, { kind: 'primary', id: 'g-enqueue', hover: hov(p, 'g-enqueue'), pressed: p.click === 'g-enqueue' });
    return yy + 34;
  });
  return y + 30;
}

// jobs/job_detail.html: what ran (status, exit code, build id, parameters,
// inputs) and the log tail that job_detail.js polls every 2 s
const JOB_BANNER = {
  queued: ['warn', 'queued… waiting for a free worker'],
  running: ['warn', 'running… log updates every 2s'],
};

function fJob(ctx, vw, p) {
  const x = Math.round((vw - FAC_W) / 2), j = p.job, id8 = j.uuid.slice(0, 8);
  const crumbs = j.app ? ['Dashboard', 'Appliances', j.app, id8] : ['Dashboard', 'Global actions', id8];
  const desc = [...(j.app ? [['Appliance ', ''], [j.app, 'link'], [' · ', '']] : []), [`started by ${j.by || FAC_USER} at ${j.at}`, '']];
  const live = j.status === 'queued' || j.status === 'running';
  let y = fHead(ctx, x, fTop(ctx, x, p), crumbs, j.kind, desc, [['Back', 'j-back'], ...(live ? [['Cancel job', 'j-cancel', 'danger']] : [])], p, { descLink: 'j-app' });
  const ix = x + 18, iw = FAC_W - 36;
  y = fCard(ctx, x, y, FAC_W, 'j-info', (c, y0) => {
    const done = j.status === 'done';
    const rows = [['Status'], ['Exit code', done ? '0' : '-'], ['Build ID', j.status === 'queued' ? '-' : j.build]];
    rows.forEach(([k, v], i) => {
      txt(c, k, ix, y0 + 8 + i * 24, { size: 13, color: FUI.muted });
      if (i === 0) fTag(c, j.status, ix + 64, y0 + 8, JOB_TONE[j.status]);
      else txt(c, v, ix + 64, y0 + 8 + i * 24, { size: 12.5, font: UI.mono, color: FUI.text });
    });
    let yy = y0 + 86;
    txt(c, 'Parameters', ix, yy, { size: 14, weight: 600, color: FUI.text });
    yy += 16 + fCode(c, j.params, ix, yy + 16, iw, { maxLines: Math.min(5, j.params.length) });
    if (j.app && !j.noInputs) {
      txt(c, 'Inputs', ix, yy + 22, { size: 14, weight: 600, color: FUI.text });
      txt(c, 'Exact inputs this job ran with: builder commit, artifact references and digests.', ix, yy + 46, { size: 13, color: FUI.muted });
      yy += 62 + fCode(c, INPUTS, ix, yy + 62, iw, { maxLines: 4 });
    }
    return yy;
  });
  y += 18;
  y = fCard(ctx, x, y, FAC_W, 'j-log', (c, y0) => {
    txt(c, 'Log', ix, y0 + 8, { size: 17, weight: 600, color: FUI.text });
    const [tone, msg] = j.status === 'done' ? ['ok', `Job finished (exit 0) · build ${j.build}`] : JOB_BANNER[j.status];
    rr(c, ix + 0.5, y0 + 28.5, iw - 1, 36, 7);
    c.fillStyle = tone === 'ok' ? FUI.okSoft : FUI.warnSoft; c.fill();
    c.strokeStyle = tone === 'ok' ? FUI.okBorder : 'rgba(237,207,138,.35)'; c.lineWidth = 1; c.stroke();
    txt(c, msg, ix + 14, y0 + 47, { size: 13, color: tone === 'ok' ? FUI.okText : FUI.warnText });
    const lines = j.log.slice(0, p.logN ?? j.log.length);
    const h = fCode(c, lines.length ? lines : ['no log output'], ix, y0 + 76, iw, { maxLines: 15 });
    return y0 + 76 + h;
  });
  return y + 30;
}

function fList(ctx, vw, p) {
  const x = Math.round((vw - FAC_W) / 2);
  let y = fHead(ctx, x, FHEAD + 26, ['Dashboard', 'Appliances'], 'Appliances', 'Each appliance has its own credentials, artifacts, and delivery keys.', [['New appliance', 'a-new', 'primary']], p);
  y = fCard(ctx, x, y, FAC_W, 'a-table', (c, y0) => {
    const cols = [0, 220, 320, 420, 520, 620, 760];
    ['Name', 'Creds', 'Package', 'Host USB', 'Stick', 'Created'].forEach((h, i) => txt(c, h, x + 18 + cols[i], y0 + 6, { size: 12, color: FUI.muted, weight: 600 }));
    c.fillStyle = FUI.border; c.fillRect(x + 18, y0 + 19, FAC_W - 36, 1);
    (p.apps || []).forEach((a, r) => {
      const ry = y0 + 42 + r * 40, id = `a-open-${a.name}`;
      const nw = fLink(c, a.name, x + 18, ry, { mono: true });
      if (p.hl === id) hlFrame(c, x + 12, ry - 13, nw + 12, 26);
      [0, 1, 2, 3].forEach(k => fTag(c, a.tags[k] && a.tags[k][1] === 'ok' ? 'done' : 'pending', x + 18 + cols[k + 1], ry, a.tags[k] && a.tags[k][1] === 'ok' ? 'ok' : 'warn'));
      txt(c, a.created, x + 18 + cols[5], ry, { size: 12, color: FUI.muted });
      fBtn(c, 'Open', x + FAC_W - 18, ry - 14, { kind: 'ghost', small: true, align: 'right', id, hover: hov(p, id), pressed: p.click === id });
    });
    return y0 + 42 + (p.apps || []).length * 40 - 14;
  });
  return y + 30;
}

function fNew(ctx, vw, p, blink) {
  const x = Math.round((vw - FAC_W) / 2);
  let y = fHead(ctx, x, FHEAD + 26, ['Dashboard', 'Appliances', 'New'], 'New appliance', 'The name is validated once and reused for every later step.', [['Back', 'n-back']], p);
  y = fCard(ctx, x, y, FAC_W, 'n-card', (c, y0) => {
    fLabel(c, 'Name', x + 18, y0 + 6);
    fInput(c, x + 18, y0 + 18, FAC_W - 36, { value: p.name || '', focused: p.focus === 'name', hl: p.hl === 'name', blink, id: 'n-name', mono: true });
    fBtn(c, 'Create appliance', x + 18, y0 + 68, { kind: 'primary', id: 'n-create', hover: hov(p, 'n-create'), pressed: p.click === 'n-create' });
    return y0 + 102;
  });
  return y + 30;
}

// key download confirmation (keys/key_download.html + key_download.js:
// after the submit the form gives way to "Download started")
function fKey(ctx, vw, p) {
  const x = Math.round((vw - FAC_W) / 2);
  const desc = [['File ', ''], [p.keyFile, 'mono'], [` of appliance ${FAC_APP}. This action is recorded in the audit log.`, '']];
  let y = fHead(ctx, x, FHEAD + 26, ['Dashboard', 'Keys', FAC_APP, p.keyFile], 'Download key', desc, [['Back', 'k-hback']], p);
  y = fCard(ctx, x, y, FAC_W, 'k-card', (c, y0) => {
    if (p.keyDone) {
      txt(c, 'Download started', x + 18, y0 + 10, { size: 17, weight: 600, color: FUI.text });
      txt(c, 'The file was sent to your browser. If it did not start, check your downloads.', x + 18, y0 + 38, { size: 13, color: FUI.muted });
      const w = fBtn(c, 'Back', x + 18, y0 + 58, { kind: 'ghost', id: 'k-back', hover: hov(p, 'k-back'), pressed: p.click === 'k-back' });
      fBtn(c, 'Close', x + 18 + w + 8, y0 + 58, { kind: 'ghost', id: 'k-close' });
      return y0 + 92;
    }
    fCheck(c, x + 18, y0 + 8, !!p.keyOk, 'I confirm I want to download this key.', { id: 'k-confirm', hl: p.hl === 'k-confirm' });
    const w = fBtn(c, 'Download', x + 18, y0 + 32, { kind: 'danger', id: 'k-go', hover: hov(p, 'k-go'), pressed: p.click === 'k-go' });
    fBtn(c, 'Cancel', x + 18 + w + 8, y0 + 32, { kind: 'ghost', id: 'k-cancel' });
    return y0 + 66;
  });
  return y + 30;
}

// --- appliance wizard (appliances/appliance_detail.html) ----------------------------

const W_STEPS = ['Credentials', 'Host USB', 'Package', 'Deploy stick', 'License', 'Delivery'];
const W_KEYS = ['cred', 'host', 'pkg', 'stick', 'lic'];

function wStatus(st) { return st === 'done' ? ['done', 'ok'] : st === 'running' ? ['running', 'accent'] : ['pending', '']; }

// header of a step card: chip, title, status tag
function wTop(c, x, y0, n, title, st) {
  rr(c, x + 18, y0 - 2, 22, 22, 6); c.fillStyle = FUI.raised; c.fill();
  txt(c, String(n), x + 29, y0 + 9, { size: 12, weight: 600, align: 'center', color: FUI.text });
  txt(c, title, x + 50, y0 + 9, { size: 15, weight: 600, color: FUI.text });
  const [l, t] = Array.isArray(st) ? st : wStatus(st);
  fTag(c, l, x + FAC_W - 18, y0 + 9, t, { align: 'right' });
}

function fWizard(ctx, vw, p, blink) {
  const x = Math.round((vw - FAC_W) / 2), w = p.w, st = w.st, ix = x + 18, iw = FAC_W - 36;
  let y = fHead(ctx, x, fTop(ctx, x, p), ['Dashboard', 'Appliances', FAC_APP], FAC_APP, 'Full appliance lifecycle: provision credentials, produce install media and the signed app bundle, then take the artifacts and the eight travel key files to the site.', [['Data tools', 'w-data'], ['Licenses', 'w-lics'], ...(TECNICO ? [] : [['Delete appliance', 'w-del', 'danger']]), ['Back', 'w-back']], p);
  // stepper
  const done = W_KEYS.map(k => st[k] === 'done');
  const cs = done.indexOf(false) < 0 ? 5 : done.indexOf(false);
  let sx = x;
  const sy0 = y;
  W_STEPS.forEach((name, i) => {
    const isDone = i < 5 && done[i], next = i === cs;
    const sw = measure(ctx, name, 12.5) + 44;
    rr(ctx, sx + 0.5, y + 0.5, sw - 1, 27, 14);
    ctx.fillStyle = next ? FUI.accentSoft : 'rgba(0,0,0,0)'; ctx.fill();
    ctx.strokeStyle = isDone ? FUI.okBorder : next ? FUI.accent : FUI.border; ctx.lineWidth = 1; ctx.stroke();
    ctx.beginPath(); ctx.arc(sx + 15, y + 14, 9, 0, Math.PI * 2);
    ctx.fillStyle = isDone ? FUI.okSoft : next ? FUI.accent : FUI.raised; ctx.fill();
    txt(ctx, String(i + 1), sx + 15, y + 14.5, { size: 10.5, weight: 600, align: 'center', color: isDone ? FUI.okText : '#fff' });
    txt(ctx, name, sx + 30, y + 14.5, { size: 12.5, color: isDone ? FUI.okText : next ? FUI.text : FUI.muted });
    sx += sw;
    if (i < 5) { ctx.fillStyle = FUI.border; ctx.fillRect(sx + 4, y + 14, 14, 1); sx += 22; }
  });
  reg('w-stepper', x, sy0, sx - x, 28);
  if (p.hl === 'w-stepper') hlFrame(ctx, x - 6, sy0 - 6, sx - x + 12, 40);
  y += 42;
  if (W_KEYS.some(k => st[k] === 'running')) {
    txt(ctx, 'A job is running in the background. This page refreshes by itself when it finishes.', x, y + 6, { size: 12.5, color: FUI.muted });
    y += 26;
  }
  const busy = k => st[k] === 'running';
  const btn = (c, label, id, yy, disabled) => fBtn(c, label, ix, yy, { kind: 'primary', id, disabled, hover: hov(p, id), pressed: p.click === id });
  const card = (n, id, body) => { y = fCard(ctx, x, y, FAC_W, id, body, { done: n <= 5 && st[W_KEYS[n - 1]] === 'done', flash: p.flash === id }) + 18; };

  card(1, 'fc-1', (c, y0) => {
    wTop(c, x, y0, 1, 'Provision credentials', st.cred);
    // the checkbox sits in its own <p class="hint">: a paragraph gap below the description
    const cy = y0 + 38 + para(c, 'Generates the 12 app secrets + the per-appliance SMQ key pair and stores them in the builder output dir. Everything else in this wizard depends on it.', ix, y0 + 38, iw, { size: 13, color: FUI.muted, lh: 19 }) + 12;
    fCheck(c, ix, cy, false, 'Incremental: keep the existing secrets and add the missing fleet keys (migration of a deployed appliance)', { size: 12.5 });
    btn(c, 'Provision credentials', 'w-cred', cy + 20, busy('cred'));
    if (st.cred !== 'pending') fRuns(c, [[busy('cred') ? 'Job in progress: ' : 'Last job: ', ''], [busy('cred') ? 'view log' : 'done', 'link']], ix + 178, cy + 37, { size: 12.5 });
    return cy + 54;
  });
  card(2, 'fc-2', (c, y0) => {
    wTop(c, x, y0, 2, 'Host USB image', st.host);
    // the button follows the description, however many lines it wraps to
    const by = y0 + 36 + para(c, 'Zero-touch host USB image (LUKS + TPM + hardening): written to the first USB stick (stick 1), boots the server, installs the host with nothing to type.', ix, y0 + 38, iw, { size: 13, color: FUI.muted, lh: 19 });
    const bw = btn(c, 'Build host USB image', 'w-host', by, busy('host'));
    if (busy('host')) fRuns(c, [['Job in progress: ', ''], ['view log', 'link']], ix + bw + 14, by + 17, { size: 12.5 });
    if (st.host === 'done') fRuns(c, [['Artifact: ', ''], ['host-installer.img', 'link']], ix + bw + 14, by + 17, { size: 12.5 });
    return by + 34;
  });
  card(3, 'fc-3', (c, y0) => {
    wTop(c, x, y0, 3, 'Package (appliance.tar.gz)', st.pkg);
    txt(c, 'Turns the latest golden image + credentials into the signed appliance.tar.gz (deploy.conf included).', ix, y0 + 40, { size: 13, color: FUI.muted });
    fRuns(c, [['Using golden image: ', ''], [FAC_GOLDEN, 'mono']], ix, y0 + 64, { size: 13 });
    const fw = 260;
    fLabel(c, 'Host CPUs', ix, y0 + 92);
    fInput(c, ix, y0 + 104, fw, { value: w.cpus, id: 'w-cpus', hl: p.hl === 'w-cpus' });
    fLabel(c, 'Host RAM (GB)', ix + fw + 20, y0 + 92);
    fInput(c, ix + fw + 20, y0 + 104, fw, { value: w.ram, id: 'w-ram', hl: p.hl === 'w-ram' });
    // the field hints wrap: what follows starts below the taller one
    const hh = Math.max(
      fHint(c, '2 CPUs stay for the server host; the rest go to the VM in the signed deploy.conf.', ix, y0 + 152, fw),
      fHint(c, '2 GB stay for the server host; the rest go to the VM in the signed deploy.conf.', ix + fw + 20, y0 + 152, fw));
    const sy = y0 + 152 + hh + 10;
    if (p.hl === 'w-size') hlFrame(c, ix - 5, sy - 12, 430, 24);
    txt(c, `Host ${w.cpus} CPUs / ${w.ram} GB RAM gives the VM ${w.cpus - 2} vCPUs / ${w.ram - 2} GB RAM.`, ix, sy, { size: 12.5, color: FUI.muted });
    const bw = btn(c, 'Build package', 'w-pkg', sy + 20, busy('pkg') || st.cred !== 'done');
    if (busy('pkg')) fRuns(c, [['A package job is already running. ', ''], ['view log', 'link']], ix + bw + 14, sy + 37, { size: 12.5 });
    if (st.pkg === 'done') fRuns(c, [['Package: ', ''], ['appliance.tar.gz', 'link'], [`  ${PKG}…`, 'mono'], [`  · ${FAC_CONSOLE}  · `, ''], ['Details', 'link']], ix + bw + 14, sy + 37, { size: 12.5 });
    return sy + 54;
  });
  card(4, 'fc-4', (c, y0) => {
    wTop(c, x, y0, 4, 'Deploy stick (APL-DEPLOY)', st.stick);
    txt(c, 'Wraps the package into the dd-able USB image that carries it to the server (the second USB stick, stick 2).', ix, y0 + 40, { size: 13, color: FUI.muted });
    const bw = btn(c, 'Build deploy stick', 'w-stick', y0 + 60, busy('stick') || st.pkg !== 'done');
    if (busy('stick')) fRuns(c, [['A stick job is already running. ', ''], ['view log', 'link']], ix + bw + 14, y0 + 77, { size: 12.5 });
    else if (st.stick === 'done') fRuns(c, [['Stick: ', ''], ['deploy-stick.img', 'link'], [`  ${FAC_STICK_SHA}…`, 'mono']], ix + bw + 14, y0 + 77, { size: 12.5 });
    else if (st.pkg !== 'done') txt(c, 'Needs the package built first.', ix + bw + 14, y0 + 77, { size: 12.5, color: FUI.muted });
    return y0 + 94;
  });
  card(5, 'fc-5', (c, y0) => {
    wTop(c, x, y0, 5, 'License (.smqlic)', st.lic);
    // the fields follow the description, however many lines it wraps to
    const ly = y0 + 48 + para(c, 'Generates the signed .smqlic license file for this appliance (signed with the artifact-signing key). The file becomes a download in Delivery (step 6).', ix, y0 + 38, iw, { size: 13, color: FUI.muted, lh: 19 });
    const fw = 260;
    fLabel(c, 'Activation window (days)', ix, ly);
    fInput(c, ix, ly + 12, fw, { value: w.act, id: 'w-act', hl: p.hl === 'w-act' });
    fLabel(c, 'Validity (days)', ix + fw + 20, ly);
    fInput(c, ix + fw + 20, ly + 12, fw, { value: w.val, id: 'w-val', hl: p.hl === 'w-val' });
    const hh = Math.max(
      fHint(c, 'Days from license issue to activate the license on the server; the license expires at issue date plus this window.', ix, ly + 60, fw),
      fHint(c, 'Days of coverage the license grants after activation.', ix + fw + 20, ly + 60, fw));
    const by = ly + 60 + hh + 16;
    const bw = btn(c, 'Generate license', 'w-lic', by, busy('lic'));
    if (busy('lic')) fRuns(c, [['A license job is already running. ', ''], ['view log', 'link']], ix + bw + 14, by + 17, { size: 12.5 });
    if (st.lic === 'done') fRuns(c, [['License: ', ''], [LIC_FILE, 'link'], ['  · ', ''], ['Details', 'link']], ix + bw + 14, by + 17, { size: 12.5 });
    return by + 34;
  });
  card(6, 'fc-6', (c, y0) => {
    const ready = done.slice(0, 4).every(Boolean);
    const got = id => (p.got || []).includes(id);
    wTop(c, x, y0, 6, 'Delivery (what to take to the site)', ready ? ['ready', 'accent'] : ['waiting', '']);
    txt(c, 'Install media, the signed update bundle, the license and the eight travel key files. Downloads are audited.', ix, y0 + 40, { size: 13, color: FUI.muted });
    let yy = y0 + 72;
    txt(c, 'Write each USB stick', ix, yy, { size: 14, weight: 600, color: FUI.text });
    yy += 22;
    // "Write each image to its USB stick with balenaEtcher. ..." (balenaEtcher is a link)
    const intro = 'Write each image to its USB stick with balenaEtcher. Install it, select the image file, select the USB stick, then flash. Flashing overwrites the stick completely, so confirm the drive first.';
    wrapLines(c, intro, iw, 12.5).forEach((l, k) => {
      const ly = yy + k * 18, at = l.indexOf('balenaEtcher');
      if (at < 0) { txt(c, l, ix, ly, { size: 12.5, color: FUI.muted }); return; }
      const w0 = txt(c, l.slice(0, at), ix, ly, { size: 12.5, color: FUI.muted });
      const w1 = txt(c, 'balenaEtcher', ix + w0, ly, { size: 12.5, color: FUI.accent });
      txt(c, l.slice(at + 12), ix + w0 + w1, ly, { size: 12.5, color: FUI.muted });
    });
    yy += wrapLines(c, intro, iw, 12.5).length * 18 + 8;
    if (!ready) {
      rr(c, ix, yy, iw, 54, 8); c.strokeStyle = FUI.border; c.setLineDash([4, 4]); c.stroke(); c.setLineDash([]);
      txt(c, 'No artifacts yet', ix + 14, yy + 18, { size: 13, weight: 600, color: FUI.text });
      txt(c, 'Build the deploy stick (step 4) and the host USB image (step 2) first.', ix + 14, yy + 38, { size: 12.5, color: FUI.muted });
      return yy + 54;
    }
    // .artifact: name + tags on the left, size + buttons on the right, then
    // build / sha256 and the collapsed dd command
    const art = (name, size, build, sha, id, { dd = false, ver = null, details = false } = {}) => {
      const h = dd ? 96 : 92;
      rr(c, ix + 0.5, yy + 0.5, iw - 1, h - 1, 8); c.strokeStyle = p.flash === id ? FUI.accent : FUI.border; c.lineWidth = p.flash === id ? 2 : 1; c.stroke();
      let tx = ix + 14 + txt(c, name, ix + 14, yy + 22, { size: 13, font: UI.mono, color: FUI.text }) + 8;
      if (got(id)) tx += fTag(c, 'downloaded', tx, yy + 22, 'ok') + 5;
      if (ver) tx += fTag(c, ver, tx, yy + 22, 'accent') + 5;
      fTag(c, 'required', tx, yy + 22, 'accent');
      let bx = ix + iw - 12;
      bx -= fBtn(c, 'Download', bx, yy + 8, { kind: 'ghost', small: true, align: 'right', id, hover: hov(p, id), pressed: p.click === id }) + 6;
      if (details) bx -= fBtn(c, 'Details', bx, yy + 8, { kind: 'ghost', small: true, align: 'right' }) + 6;
      txt(c, size, bx - 6, yy + 22, { size: 12.5, color: FUI.muted, align: 'right' });
      let kx = ix + 14;
      for (const [k, v] of [['build', build], ['sha256', `${sha.slice(0, 11)}…`]]) {
        kx += txt(c, k, kx, yy + 50, { size: 11, color: FUI.muted }) + 6;
        kx += txt(c, v, kx, yy + 50, { size: 12, font: UI.mono, color: FUI.text }) + 18;
      }
      if (dd) txt(c, '▸ Advanced: write with dd (Linux or macOS)', ix + 14, yy + 76, { size: 12.5, color: FUI.muted });
      else txt(c, 'not dd-able: install via the dashboard of the installed appliance', ix + 14, yy + 74, { size: 12.5, color: FUI.muted });
      yy += h + 10;
    };
    art('host-installer.img', '2.7 GB', FAC_B.host, FAC_HOST_SHA, 'dl-host', { dd: true });
    art('deploy-stick.img', '2.0 GB', FAC_B.stick, FAC_STICK_SHA, 'dl-stick', { dd: true });
    art(BUNDLE_FILE, '1.8 GB', FAC_B.sign, FAC_BUNDLE_SHA, 'dl-bundle', { ver: `v${PKG_VERSION}`, details: true });
    // compact rows (license, keys): name + tags, buttons on the right
    const row = (name, id, { required = false, size = null, details = false, isGot = false } = {}) => {
      rr(c, ix + 0.5, yy + 0.5, iw - 1, 45, 8); c.strokeStyle = p.flash === id ? FUI.accent : FUI.border; c.lineWidth = p.flash === id ? 2 : 1; c.stroke();
      let tx = ix + 14 + txt(c, name, ix + 14, yy + 23, { size: 13, font: UI.mono, color: FUI.text }) + 8;
      if (isGot) tx += fTag(c, 'downloaded', tx, yy + 23, 'ok') + 5;
      if (required) fTag(c, 'required', tx, yy + 23, 'accent');
      let bx = ix + iw - 12;
      bx -= fBtn(c, 'Download', bx, yy + 9, { kind: 'ghost', small: true, align: 'right', id, hover: hov(p, id), pressed: p.click === id }) + 6;
      if (details) bx -= fBtn(c, 'Details', bx, yy + 9, { kind: 'ghost', small: true, align: 'right' }) + 6;
      if (size) txt(c, size, bx - 6, yy + 23, { size: 12.5, color: FUI.muted, align: 'right' });
      yy += 46 + 10;
    };
    yy += 6;
    txt(c, 'License (.smqlic)', ix, yy, { size: 14, weight: 600, color: FUI.text });
    yy += 18;
    row(LIC_FILE, 'dl-lic', { required: true, size: '780 bytes', details: true, isGot: got('dl-lic') });
    yy += 6;
    txt(c, 'Travel keys: the eight private files this appliance needs on site', ix, yy, { size: 14, weight: 600, color: FUI.text });
    yy += 22;
    yy += para(c, 'Two SSH key pairs, two recovery keys, the host rescue password and the VM dashboard password. Download them once and hand them to the site with the matching stick.', ix, yy, iw, { size: 12.5, color: FUI.muted, lh: 18 }) + 8;
    [['Host keys (used with stick 1, the host install)', 0], ['VM keys (used with stick 2, the deploy)', 4]].forEach(([h, k0]) => {
      txt(c, h, ix, yy + 6, { size: 12.5, color: FUI.muted, weight: 600 });
      yy += 22;
      TRAVEL_KEYS.slice(k0, k0 + 4).forEach((f, i) => {
        const k = k0 + i;
        row(f, `dl-k${k}`, { required: TRAVEL_REQUIRED.includes(k), isGot: (p.keysGot || 0) > k });
      });
      yy += 4;
    });
    return yy - 14;
  });
  // the gateway builds the admin uploaded in Global actions
  card(7, 'fc-gw', (c, y0) => {
    txt(c, 'Gateway builds', ix, y0 + 9, { size: 15, weight: 600, color: FUI.text });
    fTag(c, '1 file', x + FAC_W - 18, y0 + 9, 'accent', { align: 'right' });
    const yy = y0 + 38 + para(c, 'Latest gateway build uploaded in Global actions (shared by the fleet). The builder embeds it into the gateway. Each file records the key generation and the gateway key halves active when it was uploaded.', ix, y0 + 38, iw, { size: 13, color: FUI.muted, lh: 19 }) + 4;
    rr(c, ix + 0.5, yy + 0.5, iw - 1, 70, 8); c.strokeStyle = FUI.border; c.lineWidth = 1; c.stroke();
    // <product>_v<version>_b<build>_onpremise.tar (artifacts/services.py); no flags = "base"
    const nw = txt(c, 'smqgateway_v2.4.1_b318_onpremise.tar', ix + 14, yy + 22, { size: 13, font: UI.mono, color: FUI.text });
    fTag(c, 'base', ix + 22 + nw, yy + 22, '');
    const bw = fBtn(c, 'Download', ix + iw - 12, yy + 8, { kind: 'ghost', small: true, align: 'right' });
    txt(c, '38.2 MB', ix + iw - 18 - bw, yy + 22, { size: 12.5, color: FUI.muted, align: 'right' });
    let kx = ix + 14;
    for (const [k, v] of [['version', 'v2.4.1'], ['build', 'b318'], ['generation', 'gen 3'], ['gateway key', '1f7c03e9a42…'], ['gateway OPC', 'b84d2e61c0f…'], ['sha256', '5d0e8a2f4b1…']]) {
      kx += txt(c, k, kx, yy + 50, { size: 11, color: FUI.muted }) + 6;
      kx += txt(c, v, kx, yy + 50, { size: 12, font: UI.mono, color: FUI.text }) + 18;
    }
    return yy + 70;
  });
  return y + 12;
}

// --- Data tools of an appliance (smqtools/data_tools.html): only the groups the
// recovery of the console password uses are drawn ---------------------------------

const DT_TABS = [['exports', 'Exports'], ['decrypt', 'Decrypt'], ['envelope', 'Envelope'], ['reset', 'Password reset'], ['artifacts', 'Artifacts'], ['jobs', 'Recent jobs']];

function fTools(ctx, vw, p) {
  const x = Math.round((vw - FAC_W) / 2), ix = x + 18, iw = FAC_W - 36;
  let y = fHead(ctx, x, fTop(ctx, x, p), ['Dashboard', 'Appliances', FAC_APP, 'Data tools'], 'Data tools', `Debug ${FAC_APP} with smqcli data operations: site exports, payload decryption, envelope encryption and console password recovery.`, [['Back to appliance', 'dt-back']], p) - 4;
  y += fHint(ctx, 'Jobs and artifacts stay bound to this appliance; inputs are removed when the job finishes. Licenses are generated in the appliance wizard (step 5).', x, y, 620) + 12;
  fTabs(ctx, x, y, p, 'dt-tab', p.dtab, DT_TABS);
  y += 50;
  // a native file input
  const file = (c, fy, id, name) => {
    reg(id, ix, fy, 544, 36);
    rr(c, ix + 0.5, fy + 0.5, 543, 35, 7); c.fillStyle = '#080c2e'; c.fill(); c.strokeStyle = FUI.borderStrong; c.lineWidth = 1; c.stroke();
    rr(c, ix + 7, fy + 7, 108, 22, 3); c.fillStyle = hov(p, id) ? '#d8d8dc' : '#efefef'; c.fill(); c.strokeStyle = '#767676'; c.stroke();
    txt(c, 'Escolher arquivo', ix + 61, fy + 18.5, { size: 12.5, color: '#111', align: 'center' });
    const w = txt(c, name || 'Nenhum arquivo escolhido', ix + 124, fy + 18.5, { size: 13, color: FUI.text });
    if (p.hl === id) hlFrame(c, ix + 119, fy + 6, w + 10, 24);
  };
  if (p.dtab === 'artifacts') {
    y = fCard(ctx, x, y, FAC_W, 'dt-arts', (c, y0) => {
      txt(c, 'Artifacts', ix, y0 + 8, { size: 15, weight: 600, color: FUI.text });
      txt(c, 'Exports, decrypted payloads, envelopes and password reset authorizations of this appliance. Downloads are audited.', ix, y0 + 36, { size: 13, color: FUI.muted });
      txt(c, 'Date ▼', ix, y0 + 62, { size: 12, color: FUI.muted });
      const yy = y0 + 78;
      rr(c, ix + 0.5, yy + 0.5, iw - 1, 74, 8); c.strokeStyle = p.flash === 'dt-auth' ? FUI.accent : FUI.border; c.lineWidth = p.flash === 'dt-auth' ? 2 : 1; c.stroke();
      const w = fLink(c, AUTH_FILE, ix + 14, yy + 22, { id: 'dt-auth', mono: true });
      if (p.hl === 'dt-auth') hlFrame(c, ix + 8, yy + 10, w + 12, 24);
      if ((p.got || []).includes('dt-auth')) fTag(c, 'downloaded', ix + w + 24, yy + 22, 'ok');
      const bw = fBtn(c, 'Details', ix + iw - 12, yy + 8, { kind: 'ghost', small: true, align: 'right' });
      txt(c, '2026-12-15 13:42', ix + iw - 22 - bw, yy + 22, { size: 12.5, color: FUI.muted, align: 'right' });
      let kx = ix + 14;
      for (const [k, v] of [['kind', 'Password reset authorization'], ['size', '1.0 KB'], ['sha256', '2c91e7d04ab…']]) {
        kx += txt(c, k, kx, yy + 52, { size: 11, color: FUI.muted }) + 6;
        kx += txt(c, v, kx, yy + 52, { size: 12, color: FUI.text }) + 18;
      }
      return yy + 74;
    });
    return y + 30;
  }
  if (p.dtab !== 'reset') {
    y += fHint(ctx, 'Run an export and download the produced TAR archive under Artifacts.', x, y, FAC_W) + 6;
    return y + 30;
  }
  y += fHint(ctx, 'Recover console access: inspect a reset file in the job log, or verify a request and issue its single-use authorization (valid for 24 hours). The request signature is checked against this appliance public key.', x, y, FAC_W) + 6;
  const tool = (id, title, desc, label, hint, name) => {
    y = fCard(ctx, x, y, FAC_W, id, (c, y0) => {
      txt(c, title, ix, y0 + 8, { size: 15, weight: 600, color: FUI.text });
      let yy = y0 + 36 + para(c, desc, ix, y0 + 36, iw, { size: 13, color: FUI.muted, lh: 19 }) + 8;
      fLabel(c, label, ix, yy); yy += 12;
      file(c, yy, `${id}-file`, name); yy += 50;
      yy += fHint(c, hint, ix, yy, 544) + 6;
      fBtn(c, 'Enqueue', ix, yy, { kind: 'primary', id: `${id}-go`, hover: hov(p, `${id}-go`), pressed: p.click === `${id}-go` });
      return yy + 34;
    }, { flash: p.flash === id }) + 18;
  };
  tool('dt-authz', 'Authorize password reset', 'Verify an uploaded password reset request against this appliance public key and issue its single-use authorization, valid for 24 hours.', 'Password reset request', 'Password reset request (.smqreq) file issued by this appliance console.', p.dtFile);
  tool('dt-insp', 'Inspect password reset file', 'Show the appliance, request ID and validity windows of an uploaded password reset request or authorization in the job log. Inspect does not verify the signature.', 'Password reset file', 'Password reset request (.smqreq) or authorization (.smqauth) file.');
  return y + 12;
}

// --- dispatch -------------------------------------------------------------------------

function drawFactory(ctx, vw, vh, p, blink) {
  const sig = `f:${p.view}`;
  if (p.view === 'f-login') {
    PG.next = {}; PG.fixed = true;
    fLogin(ctx, vw, vh, p, blink);
    PG.rects = PG.next; PG.sig = sig; PG.scroll = 0; PG.contentH = vh;
    drawPointer(ctx, p);
    return;
  }
  PG.vw = vw; PG.vh = vh; PG.headH = FHEAD;
  const sc = clampScroll(scrollOf(p.scroll, sig));
  PG.next = {}; PG.fixed = false; PG.defer = [];
  ctx.save();
  ctx.translate(0, -sc);
  const body = { 'f-dash': fDash, 'f-global': fGlobal, 'f-job': fJob, 'f-list': fList, 'f-new': fNew, 'f-app': fWizard, 'f-key': fKey, 'f-tools': fTools }[p.view];
  const end = body(ctx, vw, p, blink);
  for (const f of PG.defer) f();
  ctx.restore();
  PG.fixed = true;
  fHeader(ctx, vw, p);
  if (p.files) drawFiles(ctx, vw, vh, p.files);
  if (p.dl) drawDownloads(ctx, vw, p.dl);
  PG.rects = PG.next; PG.sig = sig; PG.contentH = end;
  if (Math.abs(clampScroll(scrollOf(p.scroll, sig)) - sc) > 0.5) PG.stale = true;
  PG.scroll = sc;
  if (end > vh + 1) {
    const th = Math.max(40, vh * vh / end), ty = sc / (end - vh) * (vh - th);
    rr(ctx, vw - 9, ty + 2, 6, th - 4, 3); ctx.fillStyle = 'rgba(169,176,207,.4)'; ctx.fill();
  }
  drawPointer(ctx, p);
}
