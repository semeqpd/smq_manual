// The screen: a Windows 11 desktop of 1536 x 864 (a 1920 x 1080 notebook at
// 125%) with Chrome maximized; the portal page is an iframe that holds the
// portal's own CSS. The whole screen is scaled to fit the stage. paint(s)
// draws the state of the director: the page (only when its HTML changes),
// hover / focus (.sim-hover / .sim-focus, which the build added next to every
// :hover / :focus of the portal CSS), the scroll, the browser frame, the
// pointer (its shape is the CSS cursor of what is under it), the text caret
// and the explanation boxes.

// manual.json "stage": "device": no browser and no desktop, the page (transparent,
// over the 3D scene of #scene3d) takes the whole screen
const DEVICE = MANUAL.stage === 'device';
if (DEVICE) document.body.classList.add('device');
const SCR_W = 1536, SCR_H = 864, TASKBAR = DEVICE ? 0 : 48, CHROME_TOP = DEVICE ? 0 : 84;
const VIEW_H = SCR_H - TASKBAR - CHROME_TOP;

// what the engine adds inside the page: the browser's own list of a <select>
const SIM_CSS = `
.sim-native-list { position:absolute; z-index:3000; box-sizing:border-box; padding:4px 0; border:1px solid #6b6f78; border-radius:4px; background:#2b2d31; color:#e8eaed; font:14px "IBM Plex Sans", sans-serif; box-shadow:0 4px 14px rgba(0,0,0,.45); max-height:320px; overflow:hidden; }
.sim-native-list > div { padding:2px 8px; line-height:20px; white-space:nowrap; }
.sim-native-list > div.hi { background:#1967d2; color:#fff; }
html { scrollbar-width:thin; }
`;

const SCREEN = (() => {
  const stage = document.getElementById('stage');
  const screen = document.getElementById('screen');
  const frame = document.getElementById('portal');
  const cursor = document.getElementById('cursor');
  const caret = document.getElementById('caret');
  const ring = document.getElementById('ring');
  const hl = document.getElementById('hl'), lines = document.getElementById('lines');
  const noteEl = document.getElementById('note'), marksEl = document.getElementById('marks');
  let doc = null, last = { html: null, body: null, 'sim-hover': null, 'sim-focus': null }, scale = 1;

  function boot() {
    const css = document.getElementById('portal-css').textContent.replace(/__ASSET(\d+)__/g, (_, n) => PORTAL_ASSETS[+n]);
    frame.srcdoc = `<!DOCTYPE html><html lang="${LANG === 'pt' ? 'pt-br' : 'en'}"><head><meta charset="utf-8"><style>${css}</style><style>${SIM_CSS}</style>${DEVICE ? '<style>:root{color-scheme:dark}html,body{background:transparent!important;margin:0;overflow:hidden}</style>' : ''}</head><body class="mn-ht-100v d-flex flex-column"></body></html>`;
    return new Promise(res => frame.addEventListener('load', async () => {
      doc = frame.contentDocument;
      await doc.fonts.ready;
      // every face the portal uses, loaded before anything is measured
      await Promise.all(['400', '500', '600', '700'].map(w => doc.fonts.load(`${w} 14px "IBM Plex Sans"`)).concat(
        doc.fonts.load('900 14px "Font Awesome 6 Free"'), doc.fonts.load('400 14px "Font Awesome 6 Free"')));
      if (DEVICE) await Promise.all([...doc.fonts].map(f => f.load().catch(() => null)));
      res();
    }, { once: true }));
  }

  function fit() {
    const r = stage.getBoundingClientRect();
    scale = Math.min(r.width / SCR_W, r.height / SCR_H);
    screen.style.transform = `translate(${(r.width - SCR_W * scale) / 2}px, ${(r.height - SCR_H * scale) / 2}px) scale(${scale})`;
  }
  addEventListener('resize', fit);

  // --- the page --------------------------------------------------------------------------

  function render(s) {
    const pg = PAGE(s);
    if (pg.html !== last.html || pg.bodyClass !== last.body) {
      doc.body.className = 'mn-ht-100v d-flex flex-column' + (pg.bodyClass ? ' ' + pg.bodyClass : '');
      doc.body.innerHTML = pg.html;
      // lists that open over the page: moved to <body>, under what they belong to
      for (const el of doc.querySelectorAll('[data-anchor]')) doc.body.appendChild(el);
      last.html = pg.html; last.body = pg.bodyClass; last['sim-hover'] = last['sim-focus'] = null;
    }
    const se = doc.scrollingElement;
    if (Math.abs(se.scrollTop - (s.scroll || 0)) > 0.5) se.scrollTop = s.scroll || 0;
    // boxes that scroll by themselves (a modal with a fixed height)
    for (const [sel, y] of Object.entries(s.inner || {})) {
      const el = doc.querySelector(sel);
      if (el && Math.abs(el.scrollTop - y) > 0.5) el.scrollTop = y;
    }
    for (const [sel, x] of Object.entries(s.innerX || {})) {
      const el = doc.querySelector(sel);
      if (el && Math.abs(el.scrollLeft - x) > 0.5) el.scrollLeft = x;
    }
    place();
    mark('sim-hover', s.hover, true);
    mark('sim-focus', s.focus, false);
    return pg;
  }

  function place() {
    const se = doc.scrollingElement;
    for (const el of doc.querySelectorAll('[data-anchor]')) {
      const a = doc.querySelector(el.dataset.anchor);
      if (!a) continue;
      const r = a.getBoundingClientRect();
      el.style.position = 'absolute';
      // data-place: top (a tooltip, centred over it) or menu (a dropdown, under it, right-aligned)
      const mode = el.dataset.place;
      if (mode) {
        const w = el.offsetWidth, h = el.offsetHeight;
        el.style.left = `${(mode === 'top' ? r.left + r.width / 2 - w / 2 : r.right - w) + se.scrollLeft}px`;
        el.style.top = `${(mode === 'top' ? r.top - h : r.bottom + 2) + se.scrollTop}px`;
        continue;
      }
      el.style.left = `${r.left + se.scrollLeft}px`;
      el.style.top = `${r.bottom + se.scrollTop - (el.classList.contains('select2-container') ? 1 : 0)}px`;
      const inner = el.firstElementChild && el.classList.contains('select2-container') ? el.firstElementChild : el;
      inner.style.width = `${r.width}px`;
      if (!el.classList.contains('select2-container')) {
        // the browser's own list keeps its own colours (SIM_CSS)
        if (!el.classList.contains('sim-native-list')) {
          const cs = getComputedStyle(a);
          el.style.background = cs.backgroundColor;
          el.style.color = cs.color;
        }
      }
    }
  }

  // hover reaches every ancestor, as :hover does; focus only the element
  function mark(cls, sel, up) {
    const key = sel || '';
    if (last[cls] === key) return;
    for (const el of doc.querySelectorAll('.' + cls)) el.classList.remove(cls);
    last[cls] = key;
    if (!sel || sel.startsWith('@')) return;
    for (let el of doc.querySelectorAll(sel)) {
      do { el.classList.add(cls); el = up ? el.parentElement : null; } while (el);
    }
  }

  // --- geometry ------------------------------------------------------------------------------

  function rect(s, sel) {
    render(s);
    const el = doc.querySelector(sel);
    if (!el) { console.warn('not on the page:', sel); return null; }
    return el.getBoundingClientRect();
  }

  // a point on the screen (1536 x 864): of an element of the page, or of the
  // browser frame ('@selector')
  function pos(s, sel, ax = 0.5, ay = 0.5) {
    if (sel.startsWith('@')) {
      const el = screen.querySelector(sel.slice(1));
      const r = el.getBoundingClientRect(), o = screen.getBoundingClientRect();
      return { x: (r.left - o.left) / scale + (r.width / scale) * ax, y: (r.top - o.top) / scale + (r.height / scale) * ay };
    }
    const r = rect(s, sel);
    if (!r) return { x: s.cur.x, y: s.cur.y };
    return { x: r.left + r.width * ax, y: CHROME_TOP + r.top + r.height * ay };
  }

  // the boxes of the page that cut an element (overflow not visible), inner first
  function clipsOf(el) {
    const out = [], win = doc.defaultView;
    if (win.getComputedStyle(el).position === 'fixed') return out;
    for (let a = el.parentElement; a && a !== doc.body && a !== doc.documentElement; a = a.parentElement) {
      const cs = win.getComputedStyle(a);
      if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') out.push({ el: a, cs });
      if (cs.position === 'fixed') break;
    }
    return out;
  }
  // the page footer has z-index 9999 in the portal's CSS (dashforge) and so is drawn
  // over a modal or the aside that reaches it: where it covers el, the top of it
  function coverTopEl(el) {
    const f = doc.querySelector('footer.footer');
    if (!f || f.contains(el)) return Infinity;
    const fr = f.getBoundingClientRect();
    if (!fr.height || fr.top >= VIEW_H) return Infinity;
    const r = el.getBoundingClientRect();
    const x = Math.max(fr.left + 1, Math.min(fr.right - 1, (r.left + r.right) / 2));
    const hit = doc.elementFromPoint(x, Math.min(fr.top + 2, VIEW_H - 1));
    return hit && f.contains(hit) ? fr.top : Infinity;
  }
  function coverTop(s, sel) { render(s); const el = doc.querySelector(sel); return el ? coverTopEl(el) : Infinity; }
  // the part of an element that can be seen: cut by those boxes, the footer and the window
  function visibleRect(el) {
    const r = el.getBoundingClientRect();
    let x0 = r.left, x1 = r.right, y0 = r.top, y1 = r.bottom;
    for (const { el: c } of clipsOf(el)) {
      const b = c.getBoundingClientRect();
      x0 = Math.max(x0, b.left); x1 = Math.min(x1, b.left + c.clientLeft + c.clientWidth);
      y0 = Math.max(y0, b.top); y1 = Math.min(y1, b.top + c.clientTop + c.clientHeight);
    }
    x0 = Math.max(x0, 0); x1 = Math.min(x1, doc.defaultView.innerWidth); y0 = Math.max(y0, 0); y1 = Math.min(y1, VIEW_H, coverTopEl(el));
    return { left: x0, right: x1, top: y0, bottom: y1, width: Math.max(0, x1 - x0), height: Math.max(0, y1 - y0), full: r };
  }
  // a selector for a box: the one the timeline already scrolls, its id, or its path
  function keyOf(el, s) {
    for (const k of [...Object.keys(s.inner || {}), ...Object.keys(s.innerX || {})]) if (doc.querySelector(k) === el) return k;
    if (el.id && doc.querySelectorAll('#' + CSS.escape(el.id)).length === 1) return '#' + CSS.escape(el.id);
    const path = [];
    let a = el;
    for (; a && a !== doc.body; a = a.parentElement) {
      if (a !== el && a.id && doc.querySelectorAll('#' + CSS.escape(a.id)).length === 1) break;
      path.unshift(`:nth-child(${[...a.parentElement.children].indexOf(a) + 1})`);
    }
    return (a && a !== doc.body ? '#' + CSS.escape(a.id) : 'body') + ' > ' + path.join(' > ');
  }
  // the boxes that scroll by themselves around an element, inner first
  function scrollers(s, sel) {
    render(s);
    const el = doc.querySelector(sel);
    if (!el) return [];
    return clipsOf(el).map(({ el: c, cs }) => ({
      key: keyOf(c, s),
      // .ps: a box that PerfectScrollbar scrolls (overflow hidden)
      y: (/auto|scroll/.test(cs.overflowY) || c.classList.contains('ps')) && c.scrollHeight > c.clientHeight + 1,
      x: /auto|scroll/.test(cs.overflowX) && c.scrollWidth > c.clientWidth + 1,
    })).filter(b => b.x || b.y);
  }
  function innerMaxX(s, sel) { render(s); const el = doc.querySelector(sel); return el ? el.scrollWidth - el.clientWidth : 0; }

  function maxScroll(s) { render(s); return doc.scrollingElement.scrollHeight - VIEW_H; }
  function innerMax(s, sel) { render(s); const el = doc.querySelector(sel); return el ? el.scrollHeight - el.clientHeight : 0; }
  const viewH = () => VIEW_H;
  const headerH = () => (doc.querySelector('.navbar-header')?.getBoundingClientRect().height ?? 0);

  // --- browser frame, pointer, caret -----------------------------------------------------

  const frameKey = { url: null, title: null, load: null };
  function paintFrame(s, pg) {
    const url = s.urlTyping ?? (PORTAL_URL + (pg.path || '/'));
    if (frameKey.url !== url) {
      frameKey.url = url;
      const m = url.match(/^(https:\/\/)([^/]*)(.*)$/);
      document.getElementById('addr-text').innerHTML = m ? `<span class="dim">${m[1]}</span>${esc(m[2])}<span class="dim">${esc(m[3])}</span>` : esc(url);
    }
    const title = pg.title || 'Semeq';
    if (frameKey.title !== title) { frameKey.title = title; document.getElementById('tab-title').textContent = title; }
    const load = !!s.loading;
    if (frameKey.load !== load) { frameKey.load = load; screen.classList.toggle('loading', load); }
    document.getElementById('addr').classList.toggle('typing', s.urlTyping != null);
  }

  function paintPointer(s, vt) {
    const c = s.cur;
    let shape = 'arrow';
    if (c.y > CHROME_TOP && c.y < SCR_H - TASKBAR) {
      const el = doc.elementFromPoint(c.x, c.y - CHROME_TOP);
      const cur = el ? getComputedStyle(el).cursor : 'auto';
      if (cur === 'pointer') shape = 'hand';
      else if (cur === 'text' || (cur === 'auto' && el && (el.matches('input:not([type=checkbox]):not([type=radio]), textarea')))) shape = 'text';
    }
    cursor.dataset.shape = shape;
    cursor.style.transform = `translate(${c.x}px, ${c.y}px)`;
    cursor.classList.toggle('down', !!c.down);
    // the press: a ring that opens and fades
    const k = c.clickAt != null ? (vt - c.clickAt) / 450 : 2;
    if (k >= 0 && k < 1) {
      ring.style.display = 'block';
      ring.style.transform = `translate(${c.x}px, ${c.y}px) scale(${0.4 + k * 0.9})`;
      ring.style.opacity = String(1 - k);
    } else ring.style.display = 'none';
  }

  // the text caret of the field being typed in (s.caret: its selector)
  const measure = document.createElement('canvas').getContext('2d');
  function paintCaret(s, vt) {
    const sel = s.caret;
    const el = sel && doc.querySelector(sel);
    const on = el && Math.floor(vt / 530) % 2 === 0 || (el && s.typing);
    if (!el || !on) { caret.style.display = 'none'; return; }
    const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    measure.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const w = measure.measureText(el.value ?? el.textContent).width;
    const pl = parseFloat(cs.paddingLeft) + parseFloat(cs.borderLeftWidth);
    const h = parseFloat(cs.fontSize) * 1.25;
    caret.style.display = 'block';
    caret.style.background = cs.color;
    caret.style.height = `${h}px`;
    caret.style.transform = `translate(${r.left + pl + Math.min(w, r.width - pl * 2)}px, ${CHROME_TOP + r.top + (r.height - h) / 2}px)`;
  }

  // --- the explanation boxes --------------------------------------------------------------
  // s.note = { sel, title, text, kind, n, t0 }: a frame on the item, a dashed
  // line and the box beside it, always inside the browser's page area.
  // s.marks = [{ sel, n }]: the numbers of the items already explained.
  const VIEW = { top: CHROME_TOP + 4, bottom: SCR_H - TASKBAR - 4, left: 6, right: SCR_W - 6 };
  const mdN = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');

  // the box of an element on the screen, cut to the page area (null: not in view)
  function onScreen(sel) {
    const el = sel && doc.querySelector(sel);
    if (!el) return null;
    if (!el.getBoundingClientRect().width && !el.getBoundingClientRect().height) return null;
    let r = visibleRect(el);
    // an icon font with no line box (a few tenths of a pixel high): its glyph
    if (r.height < 4 && r.width >= 4) {
      const fs = parseFloat(getComputedStyle(el).fontSize) || 16, cy = r.top + r.height / 2;
      r = { left: r.left, right: r.right, top: cy - fs / 2, bottom: cy + fs / 2 };
    }
    const x0 = Math.max(r.left, VIEW.left), x1 = Math.min(r.right, VIEW.right);
    const y0 = Math.max(CHROME_TOP + r.top, VIEW.top), y1 = Math.min(CHROME_TOP + r.bottom, VIEW.bottom);
    if (x1 - x0 < 4 || y1 - y0 < 4) return null;
    return { left: x0, top: y0, right: x1, bottom: y1, width: x1 - x0, height: y1 - y0 };
  }

  let noteKey = '', marksKey = '';
  // a 3D scene that lights the item itself (STAGE.pin): no frame and no numbers on the items, and the line of the
  // box ends on a point of the item
  let LIT = false;
  // a device drawn in the page (STAGE.out: its left and right edges): the boxes go beside it, and the numbers
  // beside the items
  let OUT = null;
  function paintNotes(s, vt) {
    LIT = typeof STAGE !== 'undefined' && typeof STAGE.pin === 'function';
    OUT = (typeof STAGE !== 'undefined' && STAGE.out) || null;
    // the numbers
    const mk = LIT ? '' : (s.marks || []).map(m => {
      const r = onScreen(m.sel);
      if (!r) return '';
      // a tiny item (a symbol of a chart): the mark goes above it, not over it
      if (OUT && r.height < 12) return '';
      const lim = OUT ? 27 : 24, tiny = r.width < lim && r.height < lim;
      const x = tiny ? r.left + r.width / 2 : OUT ? (r.left > (OUT.left + OUT.right) / 2 - 45 ? r.right + 15 : r.left - 15) : r.left + 2;
      const y = tiny ? r.top - 16 : OUT ? r.top + Math.min(r.height / 2, 24) : r.top + 2;
      return `<i class="mark" style="transform:translate(${Math.round(x)}px,${Math.round(y)}px)">${m.n}</i>`;
    }).join('');
    if (mk !== marksKey) { marksKey = mk; marksEl.innerHTML = mk; }

    const n = s.note;
    if (!n) { noteEl.style.display = hl.style.display = 'none'; lines.innerHTML = ''; noteKey = ''; return; }
    const key = `${n.kind}|${n.n}|${n.title}|${n.text}`;
    if (key !== noteKey) {
      noteKey = key;
      noteEl.className = n.kind || '';
      const texts = [].concat(n.text || []);
      noteEl.innerHTML = `<b class="t">${n.n ? `<i>${n.n}</i>` : n.kind === 'warn' ? '<i>!</i>' : ''}<span>${mdN(n.title)}</span></b>${texts.map(t => `<p>${mdN(t)}</p>`).join('')}`;
    }
    noteEl.style.display = 'block';
    const fade = clamp01((vt - (n.t0 ?? -1e9)) / 220);
    noteEl.style.opacity = String(fade);
    const w = noteEl.offsetWidth, h = noteEl.offsetHeight, gap = 46;
    const r = n.sel ? onScreen(n.sel) : null;
    if (!r) {
      // no item: the box at the bottom of the page area, centred
      hl.style.display = 'none'; lines.innerHTML = '';
      noteEl.style.transform = OUT ? `translate(${OUT.right + 34}px, ${Math.round((SCR_H - h) / 2)}px)` : `translate(${Math.round((SCR_W - w) / 2)}px, ${VIEW.bottom - h - 28}px)`;
      return;
    }
    hl.style.display = LIT ? 'none' : 'block';
    hl.style.opacity = String(fade);
    const pad = 3;
    hl.style.transform = `translate(${r.left - pad}px, ${r.top - pad}px)`;
    hl.style.width = `${r.width + 2 * pad}px`;
    hl.style.height = `${r.height + 2 * pad}px`;
    const clampY = y => Math.max(VIEW.top + 6, Math.min(VIEW.bottom - 6 - h, y));
    const clampX = x => Math.max(VIEW.left + 6, Math.min(VIEW.right - 6 - w, x));
    const cy = (r.top + r.bottom) / 2, cx = (r.left + r.right) / 2;
    const fits = {
      right: r.right + pad + gap + w <= VIEW.right - 6,
      left: r.left - pad - gap - w >= VIEW.left + 6,
      below: r.bottom + pad + gap + h <= VIEW.bottom - 6,
      above: r.top - pad - gap - h >= VIEW.top + 6,
    };
    const side = OUT ? n.side || (r.width < 200 && cx < (OUT.left + OUT.right) / 2 ? 'left' : 'right') : (n.side && fits[n.side]) ? n.side : ['right', 'left', 'below', 'above'].find(k => fits[k]) || 'below';
    let bx, by, ax, ay, ex, ey;
    if (side === 'right' || side === 'left') {
      bx = side === 'right' ? r.right + pad + gap : r.left - pad - gap - w;
      if (OUT) bx = side === 'right' ? Math.max(bx, OUT.right + 34) : Math.min(bx, OUT.left - 34 - w);
      by = clampY(cy - h / 2);
      ax = side === 'right' ? r.right + pad : r.left - pad; ay = cy;
      ex = side === 'right' ? bx : bx + w; ey = Math.max(by + 14, Math.min(by + h - 14, cy));
    } else {
      bx = clampX(cx - w / 2);
      by = side === 'below' ? r.bottom + pad + gap : r.top - pad - gap - h;
      ax = cx; ay = side === 'below' ? r.bottom + pad : r.top - pad;
      ex = Math.max(bx + 14, Math.min(bx + w - 14, cx)); ey = side === 'below' ? by : by + h;
    }
    noteEl.style.transform = `translate(${Math.round(bx)}px, ${Math.round(by)}px)`;
    const col = n.kind === 'warn' ? '#f87171' : n.kind === 'tip' ? '#2dd4bf' : n.kind === 'ok' ? '#22c55e' : '#f2b944';
    if (LIT) {
      // from a point on the lit item; a big item needs no line
      const id = n.sel.replace(/^#a-/, ''), pin = STAGE.pin(id), edge = !!STAGE.edge && STAGE.edge(id);
      if (!pin || (!edge && Math.hypot(r.width, r.height) > 430)) { lines.innerHTML = ''; return; }
      ax = pin.x; ay = pin.y;
      if (side === 'right' || side === 'left') ey = Math.max(by + 14, Math.min(by + h - 14, ay));
      else ex = Math.max(bx + 14, Math.min(bx + w - 14, ax));
      const small = edge || Math.hypot(r.width, r.height) < 170;
      if (small) {
        // a small item: the line stops just outside its glow, so nothing covers the item
        const dx = ex - ax, dy = ey - ay, len = Math.hypot(dx, dy) || 1;
        const t = Math.min(r.width / 2 / Math.abs(dx / len || 1e-6), r.height / 2 / Math.abs(dy / len || 1e-6)) + 12;
        if (t < len - 8) { ax += dx / len * t; ay += dy / len * t; }
      }
      lines.innerHTML = `<g opacity="${fade}"><path d="M${ax} ${ay}L${ex} ${ey}" stroke="${col}" stroke-width="2" stroke-linecap="round" fill="none" opacity=".9"/>${small
        ? `<circle cx="${ax}" cy="${ay}" r="3" fill="${col}"/>`
        : `<circle cx="${ax}" cy="${ay}" r="8" fill="none" stroke="${col}" stroke-width="2" opacity=".6"/><circle cx="${ax}" cy="${ay}" r="3" fill="#fff"/>`}</g>`;
      return;
    }
    lines.innerHTML = `<g opacity="${fade}"><path d="M${ax} ${ay}L${ex} ${ey}" stroke="${col}" stroke-width="2" stroke-dasharray="5 4" fill="none"/><circle cx="${ax}" cy="${ay}" r="4" fill="${col}"/></g>`;
  }

  function paint(s, vt) {
    const pg = render(s);
    // a manual with a 3D scene (STAGE) draws it and places its anchors in the page
    if (typeof STAGE !== 'undefined') STAGE.paint(s, vt, doc, scale);
    paintFrame(s, pg);
    paintPointer(s, vt);
    paintCaret(s, vt);
    paintNotes(s, vt);
  }

  // the clock of the taskbar
  function clock(t) {
    document.getElementById('tb-time').textContent = t[0];
    document.getElementById('tb-date').textContent = t[1];
  }

  // the language changed: the page is drawn again in it
  function setLang() {
    if (doc) doc.documentElement.lang = LANG === 'pt' ? 'pt-br' : 'en';
    last.html = null; noteKey = ''; marksKey = '';
    frameKey.url = frameKey.title = null;
  }

  return { get scale() { return scale; }, boot, fit, paint, setLang, pos, rect, maxScroll, innerMax, innerMaxX, scrollers, visibleRect, coverTop, viewH, headerH, clock, get doc() { return doc; } };
})();
