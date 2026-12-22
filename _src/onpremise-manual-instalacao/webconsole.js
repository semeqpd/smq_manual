// The browser window of the notebook (over the terminal while `term.page` is
// set): element registry, page scroll, mouse pointer, drawing helpers shared by
// every screen, file manager, downloads and the portal sign-in page. The
// appliance console itself is in console-ui.js and the Factory in factory-ui.js.
// The page state is plain data (shallow-copied by the director checkpoints, so
// nested objects are always replaced, never mutated).
//
// Coordinates are CSS px of the page viewport (zoomed by ZOOM). Every
// clickable element registers its rectangle while it is drawn, so the mouse
// pointer and the page scroll can target elements by id.

const LOGO = new Image();
LOGO.src = SEMEQ_LOGO;

// synthetic, same shape as the generated one (openssl rand -base64 18)
const ACCESS_KEY = 'Vq7mR2xK9pLs4TzN8wYc3HbE';
const NEW_PW_LEN = 16;

const UI = {
  text: '#e4e8f4', muted: '#97a0bf',
  font: 'system-ui, -apple-system, "Segoe UI", Roboto, Ubuntu, sans-serif',
  mono: 'ui-monospace, "JBM", Menlo, monospace',
};
const CHROME_H = 36;        // browser toolbar (canvas px)
const ZOOM = 1;             // page zoom

// --- element registry, scroll and pointer ---------------------------------------

const PG = { rects: {}, next: {}, fixed: false, sig: '', contentH: 0, vw: NB_W, vh: NB_H - CHROME_H, scroll: 0, stale: false, defer: [], last: {} };

function reg(id, x, y, w, h) { if (id) PG.next[id] = { x, y, w, h, fixed: PG.fixed }; }
// the field framed in amber and the text typed in it (masked fields hold a
// number): main.js copies it on a click
function regTyped(hl, value, x, y, w, h) { if (hl && typeof value === 'string' && value) PG.next['@typed'] = { x, y, w, h, fixed: PG.fixed, value }; }

// scroll: a number, a card id (the card lands under the header), 'end', or
// {a, b, k} between two of those
function scrollOf(s, sig) {
  if (s == null) return 0;
  if (typeof s === 'number') return s;
  if (typeof s === 'string') {
    if (PG.sig !== sig) { PG.stale = true; return 0; }
    if (s === 'end') return PG.contentH - PG.vh;
    const r = PG.rects[s];
    if (!r) { PG.stale = true; return 0; }
    return r.y - (PG.headH ?? HEAD_H) - 14;
  }
  const a = scrollOf(s.a, sig), b = scrollOf(s.b, sig);
  return a + (b - a) * s.k;
}

const clampScroll = v => Math.max(0, Math.min(v, Math.max(0, PG.contentH - PG.vh)));

// pointer target: [x, y] or an element id (its centre, on screen)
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
  const sc = r.fixed ? 0 : pin ? clampScroll(scrollOf(t.sc, PG.sig)) : PG.scroll;
  return (PG.last[key] = [r.x + r.w / 2, r.y + r.h / 2 - sc]);
}

// --- drawing helpers (page coordinates, CSS px) ----------------------------------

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

function measure(ctx, s, size = 14, weight = 400) {
  ctx.font = `${weight} ${size}px ${UI.font}`;
  return ctx.measureText(s).width;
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

function para(ctx, s, x, y, w, { size = 13, color = UI.muted, lh = 19.5, weight = 400 } = {}) {
  const lines = wrapLines(ctx, s, w, size, weight);
  lines.forEach((l, i) => txt(ctx, l, x, y + i * lh, { size, color, weight }));
  return lines.length * lh;
}

// amber frame around what the operator types (same convention as the
// terminals of the presentation)
function hlFrame(ctx, x, y, w, h) {
  ctx.save();
  ctx.strokeStyle = PAL.amber; ctx.lineWidth = 2.2; ctx.shadowColor = 'rgba(242,185,68,.85)'; ctx.shadowBlur = 7;
  rr(ctx, x, y, w, h, 4); ctx.stroke();
  ctx.restore();
}

// presentation callout (Portuguese, presentation font): what the field
// holds; a dashed leader from the field edge (x0) to the label (x)
function callout(ctx, x0, x, y, title, sub) {
  ctx.font = `700 17px "Barlow Semi Condensed", sans-serif`;
  const w1 = ctx.measureText(title).width;
  ctx.font = `400 12px ${UI.mono}`;
  const w2 = sub ? ctx.measureText(sub).width : 0;
  const w = Math.max(w1, w2) + 24, h = sub ? 50 : 32;
  ctx.save();
  ctx.strokeStyle = PAL.amber; ctx.lineWidth = 1.6; ctx.setLineDash([4, 3]);
  ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x, y); ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath(); ctx.arc(x0, y, 3, 0, Math.PI * 2); ctx.fillStyle = PAL.amber; ctx.fill();
  rr(ctx, x, y - h / 2, w, h, 8);
  ctx.fillStyle = 'rgba(12,17,61,.96)'; ctx.fill();
  ctx.lineWidth = 1.6; ctx.stroke();
  txt(ctx, title, x + 12, sub ? y - 11 : y, { size: 17, weight: 700, color: PAL.amber, font: '"Barlow Semi Condensed", sans-serif' });
  if (sub) txt(ctx, sub, x + 12, y + 12, { size: 12, color: '#dde3f7', font: UI.mono });
  ctx.restore();
}

// where the first password comes from: a card shaped like the text file of the
// Delivery (name on top, its one line below), tied to the field by the dashed line
const PASS_FILE = `${FAC_APP}-vm-dashboard-password.txt`;
// the key is `openssl rand -base64 18` (appliance-build package.sh): 24
// characters, no separators. Only its shape is shown
const PASS_SHOWN = 'x'.repeat(24);
function fileCallout(ctx, x0, x, y) {
  const MONO = UI.mono, BAR = '"Barlow Semi Condensed", sans-serif';
  ctx.font = `400 12px ${MONO}`;
  const SUB = 'copie do arquivo · só no primeiro acesso';
  const w = Math.max(ctx.measureText(PASS_FILE).width + 50, ctx.measureText(SUB).width + 30), h = 112, top = y - 30;
  ctx.save();
  ctx.strokeStyle = PAL.amber; ctx.lineWidth = 1.6; ctx.setLineDash([4, 3]);
  ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x, y); ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath(); ctx.arc(x0, y, 3, 0, Math.PI * 2); ctx.fillStyle = PAL.amber; ctx.fill();
  rr(ctx, x, top, w, h, 8); ctx.fillStyle = 'rgba(12,17,61,.97)'; ctx.fill(); ctx.stroke();
  txt(ctx, 'Senha = chave de acesso', x + 12, top + 16, { size: 17, weight: 700, color: PAL.amber, font: BAR });
  // the file: a page icon, its name, and its content in a white "editor" strip
  const fy = top + 38;
  ctx.fillStyle = '#e6e9f5'; ctx.fillRect(x + 12, fy, 11, 14);
  ctx.fillStyle = '#9aa3c0'; ctx.fillRect(x + 18, fy, 5, 5);
  txt(ctx, PASS_FILE, x + 30, fy + 7, { size: 12, color: '#dde3f7', font: MONO });
  rr(ctx, x + 12, fy + 20, w - 24, 26, 4); ctx.fillStyle = '#fbfbfe'; ctx.fill();
  txt(ctx, PASS_SHOWN, x + 20, fy + 33, { size: 14, weight: 700, color: '#1b1b1b', font: MONO });
  txt(ctx, SUB, x + 12, top + h - 13, { size: 12, color: '#aab3d6', font: MONO });
  ctx.restore();
}

// --- synthetic data of the simulation ------------------------------------------------

const SITE_DOMAIN = 'onpremise.suaempresa.com.br';
// LIC_FILE, LIC_UUID, PKG_VERSION, BUNDLE_FILE: the names the Appliance Factory
// gives them, in factory-steps.js (loaded first: its job logs use them)
const EXPORT_FILE = 'onpremise-backup-onpremise-20270302-122451.tar';
const DT_INSTALL = '01/12/2026, 21:13:52';
// the portal admin password can be copied for 72 h after the install
const DT_PORTAL_EXP = '04/12/2026, 21:13:52';

// nightly backups at 02:00 from 02/12/2026 to 02/03/2027, kept by the app's
// default retention (restic forget --keep-last 2 --keep-daily 7
// --keep-weekly 4 --keep-monthly 12), per part: 11 dates each
const RETAINED = (() => {
  const days = [];
  for (let t = Date.UTC(2026, 11, 2); t <= Date.UTC(2027, 2, 2); t += 864e5) days.push(new Date(t));
  const newest = days.reverse();
  const keep = new Set(newest.slice(0, 2));
  const isoWeek = d => {
    const x = new Date(d); const dn = (x.getUTCDay() + 6) % 7; x.setUTCDate(x.getUTCDate() - dn + 3);
    const y = x.getUTCFullYear(); const f = new Date(Date.UTC(y, 0, 4));
    return y * 100 + 1 + Math.round(((x - f) / 864e5 - 3 + ((f.getUTCDay() + 6) % 7)) / 7);
  };
  const bucket = (n, key) => {
    let last = null, c = 0;
    for (const d of newest) { if (c >= n) break; const v = key(d); if (v !== last) { last = v; c++; keep.add(d); } }
  };
  bucket(7, d => d.getTime());
  bucket(4, isoWeek);
  bucket(12, d => d.getUTCFullYear() * 100 + d.getUTCMonth());
  return newest.filter(d => keep.has(d));
})();
const PART_SECS = { postgres: 12, mongo: 27, storage: 71, 'step-ca': 186 };
const p2 = n => String(n).padStart(2, '0');
const snapLabel = (d, part) => { const s = PART_SECS[part]; return `${p2(d.getUTCDate())}/${p2(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}, 02:${p2(Math.floor(s / 60))}:${p2(s % 60)}`; };

// Monitoring rows: labels, order and groups of appliance-console
// servicenames.go; the figures are synthetic
const SERVICES = [
  [['Processing', 'healthy', 3.1, 612, 2048], ['Pre-analysis', 'healthy', 1.4, 388, 1024]],
  [['Portal', 'healthy', 2.2, 734, 2048], ['API Gateway', 'healthy', 0.8, 214, 1024]],
  [['Message Queue', 'healthy', 1.1, 486, 1024], ['Scheduler', 'running', 0.2, 96, 0]],
  [['MQTT Broker', 'healthy', 0.3, 42, 512], ['Reverse Proxy', 'running', 0.1, 28, 0]],
  [['Document Store', 'healthy', 1.8, 1460, 4096], ['File Storage', 'healthy', 0.6, 302, 2048], ['Database', 'healthy', 1.2, 905, 4096], ['Certificate Authority', 'running', 0.0, 24, 0]],
];
const SVC_STATUS = { healthy: ['Healthy', 'idle'], running: ['Running', 'neutral'] };
const HOST_MEM_GB = 31.3;

function hnoise(i, s) {
  let t = Math.imul(i | 0, 374761393) ^ Math.imul(s | 0, 668265263);
  t = Math.imul(t ^ (t >>> 13), 1274126177);
  return ((t ^ (t >>> 16)) >>> 0) / 4294967296;
}
function smooth(i, s, span = 7) {
  const a = Math.floor(i / span), f = (i - a * span) / span, u = f * f * (3 - 2 * f);
  return hnoise(a, s) * (1 - u) + hnoise(a + 1, s) * u;
}
const cpuAt = n => 12 + 11 * smooth(n, 11) + (hnoise(n, 12) > 0.94 ? 14 * hnoise(n, 13) : 0);
const memAt = n => 40.6 + 2.2 * smooth(n, 21, 30);

const fmtGB = v => `${v.toFixed(1)} GB`;
const fmtMB = mb => (mb >= 1024 ? `${(mb / 1024).toFixed(1)} GB` : `${mb.toFixed(1)} MB`);
const clockAt = secs => `${p2(Math.floor(secs / 3600) % 24)}:${p2(Math.floor(secs / 60) % 60)}:${p2(secs % 60)}`;

// --- browser window --------------------------------------------------------------

function drawChrome(ctx, W, p, blink) {
  ctx.fillStyle = '#2b2a33'; ctx.fillRect(0, 0, W, CHROME_H);
  ctx.fillStyle = '#0c0c0d'; ctx.fillRect(0, CHROME_H - 1, W, 1);
  const icon = (s, x, c = '#d6d6dc') => txt(ctx, s, x, CHROME_H / 2 + 1, { size: 17, color: c, align: 'center' });
  ctx.strokeStyle = '#d6d6dc'; ctx.lineWidth = 1.4;
  ctx.strokeRect(12, 12, 15, 12); ctx.beginPath(); ctx.moveTo(17, 12); ctx.lineTo(17, 24); ctx.stroke();
  icon('←', 48); icon('→', 76); icon('↻', 104);
  const ux = 180, uw = W - 360, uy = 5, uh = CHROME_H - 10;
  rr(ctx, ux, uy, uw, uh, 5);
  ctx.fillStyle = '#1c1b22'; ctx.fill();
  if (p.focus === 'url') { ctx.strokeStyle = '#00ddff'; ctx.lineWidth = 1.5; ctx.stroke(); }
  const ty = CHROME_H / 2;
  if (p.urlEdit != null) {
    const tw = p.urlEdit ? txt(ctx, p.urlEdit, ux + 34, ty, { size: 15, color: '#fbfbfe' }) : 0;
    if (!p.urlEdit) txt(ctx, 'Search or enter address', ux + 34, ty, { size: 15, color: '#9e9ea6' });
    if (blink) { ctx.fillStyle = '#fbfbfe'; ctx.fillRect(ux + 35 + tw, ty - 9, 1.2, 18); }
    if (p.hl === 'url' && p.urlEdit) { hlFrame(ctx, ux + 29, ty - 12, tw + 10, 24); PG.urlHl = { x: ux + 29, y: ty - 12, w: tw + 10, h: 24 }; }
  } else if (p.url) {
    // shield of a site with a certificate exception (self-signed)
    ctx.strokeStyle = '#d6d6dc'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(ux + 17, ty - 7); ctx.lineTo(ux + 23, ty - 5); ctx.lineTo(ux + 23, ty);
    ctx.quadraticCurveTo(ux + 23, ty + 5, ux + 17, ty + 8); ctx.quadraticCurveTo(ux + 11, ty + 5, ux + 11, ty);
    ctx.lineTo(ux + 11, ty - 5); ctx.closePath(); ctx.stroke();
    // host in white, the rest (":port" or "/path") greyed, as Firefox does
    const [, host, rest] = p.url.match(/^([^:/]+)(.*)$/);
    const w = txt(ctx, host, ux + 34, ty, { size: 15, color: '#fbfbfe' });
    if (rest) txt(ctx, rest, ux + 34 + w, ty, { size: 15, color: '#9e9ea6' });
  }
  txt(ctx, '☆', ux + uw - 18, ty + 1, { size: 16, color: '#d6d6dc', align: 'center' });
  icon('⤓', W - 140, p.dl ? '#00ddff' : '#d6d6dc'); icon('◉', W - 104); icon('≡', W - 30);
}

function drawFiles(ctx, vw, vh, f) {
  const w = 470, x = 26, rowH = 38, h = 46 + f.items.length * rowH + 8, y = vh - h - 26;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 6;
  rr(ctx, x, y, w, h, 10); ctx.fillStyle = '#24232b'; ctx.fill();
  ctx.restore();
  rr(ctx, x, y, w, h, 10); ctx.strokeStyle = '#3d3c46'; ctx.lineWidth = 1; ctx.stroke();
  ctx.fillStyle = '#e8b04a'; ctx.fillRect(x + 14, y + 14, 18, 13); ctx.fillRect(x + 14, y + 11, 8, 4);
  txt(ctx, 'Downloads', x + 40, y + 21, { size: 14, weight: 600, color: '#ececf1' });
  ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { ctx.beginPath(); ctx.arc(x + w - 18 - i * 18, y + 21, 5.5, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill(); });
  ctx.fillStyle = '#3d3c46'; ctx.fillRect(x, y + 41, w, 1);
  f.items.forEach(([name, size], i) => {
    const ry = y + 46 + i * rowH;
    if (f.sel === i) { rr(ctx, x + 6, ry, w - 12, rowH - 4, 6); ctx.fillStyle = '#35507f'; ctx.fill(); }
    ctx.fillStyle = '#dadae4'; ctx.fillRect(x + 16, ry + 8, 15, 19);
    ctx.fillStyle = '#8f8fa3'; ctx.fillRect(x + 19, ry + 14, 9, 1.5); ctx.fillRect(x + 19, ry + 18, 9, 1.5); ctx.fillRect(x + 19, ry + 22, 6, 1.5);
    txt(ctx, name, x + 42, ry + 17, { size: 13, color: '#ececf1' });
    txt(ctx, size, x + w - 16, ry + 17, { size: 12, color: '#a9a9b8', align: 'right' });
    reg(`file-${i}`, x + 6, ry, w - 12, rowH - 4);
  });
}

// the browser's download panel (under the download arrow of the toolbar)
function drawDownloads(ctx, vw, d) {
  const w = 430, x = vw - w - 70, y = 8, h = 74;
  reg('dl-panel', x, y, w, h);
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

// the text typed in the field framed in amber, if (x, y) (canvas px) is on it
function pageTypedAt(p, x, y) {
  const inR = (r, X, Y, m = 4) => X >= r.x - m && X <= r.x + r.w + m && Y >= r.y - m && Y <= r.y + r.h + m;
  if (PG.urlHl && inR(PG.urlHl, x, y)) return p.urlEdit || null;
  const r = PG.rects['@typed'];
  if (!r) return null;
  const sc = r.fixed ? 0 : PG.scroll;
  if (p.desk) return inR(r, x, y + sc) ? r.value : null;
  if (y < CHROME_H) return null;
  return inR(r, x / ZOOM, (y - CHROME_H) / ZOOM + sc) ? r.value : null;
}

// whole notebook screen while a page is open (W x H canvas px)
function drawPage(ctx, W, H, p, blink) {
  PG.stale = false;
  PG.urlHl = null;
  // the notebook desktop and its programs (prep-ui.js): no browser window
  if (p.desk) { drawDesk(ctx, W, H, p, blink); return; }
  ctx.save();
  drawChrome(ctx, W, p, blink && p.focus === 'url');
  // Windows keeps its taskbar under the maximized browser
  const TB = IS_WIN ? TASKBAR * ZOOM : 0;
  ctx.save();
  ctx.beginPath(); ctx.rect(0, CHROME_H, W, H - CHROME_H - TB); ctx.clip();
  ctx.fillStyle = p.view === 'blank' ? '#1c1b22' : (p.view || '').startsWith('f-') ? FUI.bg : CUI.bg;
  ctx.fillRect(0, CHROME_H, W, H - CHROME_H - TB);
  ctx.translate(0, CHROME_H);
  ctx.scale(ZOOM, ZOOM);
  const vw = W / ZOOM, vh = (H - CHROME_H - TB) / ZOOM;
  if (AUTH_VIEWS.includes(p.view)) drawAuth(ctx, vw, vh, p, blink);
  if (p.view === 'app') drawSignedIn(ctx, vw, vh, { ...p, blink });
  if ((p.view || '').startsWith('f-')) drawFactory(ctx, vw, vh, { ...p, blink }, blink);
  if ((p.view || '').startsWith('w-')) drawWeb(ctx, vw, vh, p);
  if (p.view === 'portal') drawPortalLogin(ctx, vw, vh, { ...p, blink });
  ctx.restore();
  if (TB) {
    const keep = PG.next;
    PG.next = {};
    ctx.save(); ctx.scale(ZOOM, ZOOM);
    winTaskbar(ctx, W / ZOOM, H / ZOOM, { running: ['firefox'], front: 'firefox', clock: p.clock, date: p.date });
    ctx.restore();
    PG.next = keep;
  }
  ctx.restore();
}

// --- the OnPremise portal sign-in page (registration/login.html at >= 992 px) ------------------

const PORTAL_IMG = { bg: new Image(), logo: new Image(), head: new Image(), foot: new Image() };
PORTAL_IMG.bg.src = PORTAL_BG;
PORTAL_IMG.logo.src = PORTAL_LOGO;
PORTAL_IMG.head.src = PORTAL_HOME;   // the first page of the portal (without its footer) and the footer,
PORTAL_IMG.foot.src = PORTAL_FOOT;   // drawn by the Portal OnPremise manuals (../portal-onpremise) at 1920 px

// signed in: the first page of the portal, its footer at the bottom
function drawPortalHome(ctx, vw, vh) {
  ctx.fillStyle = '#141b2b'; ctx.fillRect(0, 0, vw, vh);
  const { head, foot } = PORTAL_IMG;
  if (head.complete && head.naturalWidth) ctx.drawImage(head, 0, 0, vw, vw * head.naturalHeight / head.naturalWidth);
  else PG.stale = true;
  if (foot.complete && foot.naturalWidth) { const h = vw * foot.naturalHeight / foot.naturalWidth; ctx.drawImage(foot, 0, vh - h, vw, h); }
  else PG.stale = true;
}

function drawPortalLogin(ctx, vw, vh, p) {
  PG.vw = vw; PG.vh = vh; PG.headH = 0;
  PG.next = {}; PG.fixed = true;
  if (p.portalIn) {
    drawPortalHome(ctx, vw, vh);
    PG.rects = PG.next; PG.sig = 'portal-in'; PG.scroll = 0; PG.contentH = vh;
    drawPointer(ctx, p);
    return;
  }
  const F = '"Helvetica Neue", Helvetica, Arial, sans-serif';
  const lw = vw * 0.7;
  // col-slide: login.jpg, cover, centred, over #001737
  ctx.fillStyle = '#001737'; ctx.fillRect(0, 0, lw, vh);
  const bg = PORTAL_IMG.bg, lg = PORTAL_IMG.logo;
  if (bg.complete && bg.naturalWidth) {
    const k = Math.max(lw / bg.naturalWidth, vh / bg.naturalHeight), w = bg.naturalWidth * k, h = bg.naturalHeight * k;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, lw, vh); ctx.clip();
    ctx.drawImage(bg, (lw - w) / 2, (vh - h) / 2, w, h);
    ctx.restore();
  } else PG.stale = true;
  // box-logo: 90% wide, 380 px high, logo at its bottom right, white rule
  const bx = lw * 0.05, bw = lw * 0.9, boxH = Math.min(380, vh * 0.58);
  if (lg.complete && lg.naturalWidth) {
    const w = Math.min(600, bw), h = w * lg.naturalHeight / lg.naturalWidth;
    ctx.drawImage(lg, bx + bw - w, boxH - bw * 0.02 - h, w, h);
  } else PG.stale = true;
  ctx.fillStyle = '#fff'; ctx.fillRect(bx, boxH, bw, 1);
  // box-txt: right aligned, #d7d7d7, 20 px
  const tx = bx + bw;
  txt(ctx, 'No breaks, longer life,', tx, boxH + 30, { size: 20, color: '#d7d7d7', align: 'right', font: F });
  txt(ctx, 'better performance of your machines.', tx, boxH + 60, { size: 20, color: '#d7d7d7', align: 'right', font: F });
  const w2 = measure(ctx, 'Predictive Maintenance', 20, 700) + measure(ctx, '.', 20);
  txt(ctx, 'Reach the best ', tx - w2, boxH + 112, { size: 20, color: '#d7d7d7', align: 'right', font: F });
  txt(ctx, 'Predictive Maintenance', tx - w2, boxH + 112, { size: 20, color: '#d7d7d7', weight: 700, font: F });
  txt(ctx, '.', tx, boxH + 112, { size: 20, color: '#d7d7d7', align: 'right', font: F });
  // col-sign: white, 30%, the form from 135 px down
  const sx = lw, sw = vw - lw;
  ctx.fillStyle = '#fff'; ctx.fillRect(sx, 0, sw, vh);
  const fx = sx + 20, fw = sw - 40;
  let y = Math.min(135, vh * 0.2) + 20;
  txt(ctx, 'Sign In', fx, y + 12, { size: 24, color: '#001737', weight: 500, font: F });
  txt(ctx, 'Welcome back! Please sign in to continue.', fx, y + 46, { size: 15, color: '#8392a5', font: F });
  y += 92;
  const field = (label, id, key, ph, masked) => {
    const value = p[key];
    txt(ctx, label, fx, y + 8, { size: 14, color: '#001737', font: F });
    const iy = y + 22, ih = 38;
    reg(id, fx, iy, fw, ih);
    const shown = masked ? '•'.repeat(value || 0) : value || '';
    regTyped(p.hl === key, masked ? null : value, fx, iy, fw, ih);
    rr(ctx, fx + 0.5, iy + 0.5, fw - 1, ih - 1, 4); ctx.fillStyle = '#fff'; ctx.fill();
    const foc = p.focus === key;
    ctx.strokeStyle = foc ? '#7cc1ff' : '#c0ccda'; ctx.lineWidth = 1; ctx.stroke();
    if (foc) { rr(ctx, fx - 2.5, iy - 2.5, fw + 5, ih + 5, 6); ctx.strokeStyle = 'rgba(0,123,255,.25)'; ctx.lineWidth = 3; ctx.stroke(); }
    let tw = 0;
    if (shown) tw = txt(ctx, shown, fx + 12, iy + ih / 2, { size: masked ? 16 : 14, color: '#1b2e4b', font: F });
    else txt(ctx, ph, fx + 12, iy + ih / 2, { size: 14, color: '#8392a5', font: F });
    if (foc && p.blink) { ctx.fillStyle = '#1b2e4b'; ctx.fillRect(fx + 13 + tw, iy + 10, 1, ih - 20); }
    if (p.hl === key && shown) hlFrame(ctx, fx + 6, iy + 6, tw + 12, ih - 12);
    y = iy + ih + 16;
    return iy;
  };
  field('Username', 'pl-user', 'plUser', 'Enter your Username', false);
  const piy = field('Password', 'pl-pass', 'plPass', 'Enter your password', true);
  // fa-eye-slash
  const ex = fx + fw - 22, ey = piy + 19;
  ctx.strokeStyle = '#8392a5'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.ellipse(ex, ey, 8, 5, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ex - 8, ey - 7); ctx.lineTo(ex + 8, ey + 7); ctx.stroke();
  txt(ctx, 'Forgot password?', fx, y + 6, { size: 14, color: '#0168fa', font: F });
  y += 30;
  reg('pl-go', fx, y, fw, 40);
  rr(ctx, fx, y + (p.click === 'pl-go' ? 1 : 0), fw, 40, 4); ctx.fillStyle = p.click === 'pl-go' || p.plBusy ? '#03206f' : '#042893'; ctx.fill();
  txt(ctx, 'Sign In', fx + fw / 2, y + 20, { size: 14, color: '#fff', align: 'center', font: F });
  if (p.hl === 'pl-go') hlFrame(ctx, fx - 4, y - 4, fw + 8, 48);
  PG.rects = PG.next; PG.sig = 'portal'; PG.scroll = 0; PG.contentH = vh;
  drawPointer(ctx, p);
}
