// Terminal emulator drawn on a 2D canvas (used as a three.js texture) plus a
// whiptail/newt renderer measured cell by cell against the real recording:
// 35 rows, Campbell palette (Windows Terminal), JetBrains Mono with its
// ligatures ("->", "===", "<-", "//"), dialogs 78 cols wide, centred.

const PAL = {
  bg: '#0c0c0c', fg: '#cccccc', black: '#0c0c0c', red: '#c50f1f', green: '#13a10e',
  blue: '#0037da', white: '#cccccc', bwhite: '#f2f2f2', bgreen: '#16c60c', bblue: '#3b78ff',
  yellow: '#c19c00', grey: '#767676', vga: '#aaaaaa', amber: '#f2b944',
};

// the notebook screen (CSS px): 16:9, the page at 100%
const NB_W = 1536, NB_H = 864;
// columns of the maximized terminal (35 rows), so that it fills the screen: under
// the title bar and over the taskbar on Windows, the whole screen on Linux
const SSH_COLS = IS_WIN ? 146 : 131;

const BOX_CHARS = '─│┌┐└┘├┤═║╔╗╚╝';

class Term {
  constructor({ cols = 127, rows = 35, cellW = 10, cellH = 21, padX = 4, padY = 8, width = 1296, height = 754, scale = 1.5, fg = PAL.fg, bg = PAL.bg, font = 'JBM' } = {}) {
    Object.assign(this, { cols, rows, cellW, cellH, padX, padY, scale, defFg: fg, defBg: bg, font });
    this.cols0 = cols; this.rows0 = rows;
    // win: the terminal shown inside a desktop window (PuTTY on Windows,
    // win-ui.js): { title, max }. Small (80x24) or maximized (cols0 x rows0)
    this.win = null;
    this.canvas = document.createElement('canvas');
    this.canvas.width = Math.round(width * scale);
    this.canvas.height = Math.round(height * scale);
    this.ctx = this.canvas.getContext('2d');
    this.fontPx = cellW / 0.6;
    this.overlay = null;        // whiptail screen (alternate buffer)
    this.page = null;           // browser window over the terminal (webconsole.js)
    this.power = true;          // false = black screen (monitor off)
    this.cursorShape = 'block';
    this.reset();
  }

  // the whiptail screen is built lazily: a seek may redraw a dialog hundreds
  // of times (gauges) and only the last one is ever painted
  get overlay() {
    if (this._ovFn) { this._ov = this._ovFn(); this._ovFn = null; }
    return this._ov;
  }

  set overlay(g) { this._ov = g; this._ovFn = null; }

  setOverlay(fn) { this._ovFn = fn; this._ov = null; this.dirty = true; }

  reset() {
    this.cols = this.cols0; this.rows = this.rows0; this.win = null;
    this.cells = this.blank();
    this.x = 0; this.y = 0; this.pendingWrap = false;
    this.fg = this.defFg; this.bg = this.defBg;
    this.cursorOn = true; this.overlay = null; this.page = null;
    this.dirty = true;
  }

  blank() {
    return Array.from({ length: this.rows }, () => this.blankRow());
  }

  blankRow(bg = this.defBg) {
    return Array.from({ length: this.cols }, () => ({ c: ' ', f: this.defFg, b: bg }));
  }

  // a new size keeps the text from the top left (PuTTY resizing its window)
  resize(cols, rows) {
    const old = this.cells;
    // shrinking below the cursor drops the top lines, like a scroll
    const off = Math.max(0, this.y - (rows - 1));
    this.cols = cols; this.rows = rows;
    this.cells = Array.from({ length: rows }, (_, r) => {
      const row = this.blankRow(), src = old[r + off];
      if (src) for (let c = 0; c < Math.min(cols, src.length); c++) row[c] = { ...src[c] };
      return row;
    });
    this.y -= off;
    this.x = Math.min(this.x, cols - 1);
    this.pendingWrap = false;
    this.dirty = true;
  }

  clear() {
    this.cells = this.blank();
    this.x = 0; this.y = 0; this.pendingWrap = false;
    this.dirty = true;
  }

  color(fg = this.defFg, bg = this.defBg) { this.fg = fg; this.bg = bg; }

  at(x, y) { this.x = x; this.y = y; this.pendingWrap = false; }

  scrollUp() {
    this.cells.shift();
    this.cells.push(this.blankRow());
  }

  lineFeed() {
    this.pendingWrap = false;
    if (this.y === this.rows - 1) this.scrollUp(); else this.y++;
  }

  // ANSI-free writer: handles \n (CR+LF, like a tty with onlcr), \r and the
  // terminal's deferred autowrap at the last column.
  // hl: what the operator typed, framed in amber on the screen itself
  write(text, fg, bg, hl = false) {
    const f = fg || this.fg, b = bg || this.bg;
    for (const ch of text) {
      if (ch === '\n') { this.x = 0; this.lineFeed(); continue; }
      if (ch === '\r') { this.x = 0; this.pendingWrap = false; continue; }
      if (this.pendingWrap) { this.x = 0; this.lineFeed(); }
      this.cells[this.y][this.x] = hl ? { c: ch, f, b, hl } : { c: ch, f, b };
      if (this.x === this.cols - 1) this.pendingWrap = true; else this.x++;
    }
    this.dirty = true;
  }

  snapshot() {
    return { cells: this.cells.map(r => r.map(c => ({ ...c }))), x: this.x, y: this.y, pw: this.pendingWrap, cursorOn: this.cursorOn };
  }

  // full state (screen, alternate whiptail screen, cursor, power) for the
  // director checkpoints
  save() {
    const copy = g => g.map(r => r.map(c => ({ ...c })));
    const ov = this.overlay ? Object.assign(copy(this.overlay), { edge: this.overlay.edge }) : null;
    return { cells: copy(this.cells), ov, x: this.x, y: this.y, pw: this.pendingWrap, fg: this.fg, bg: this.bg, cursorOn: this.cursorOn, cursorShape: this.cursorShape, power: this.power, page: this.page && { ...this.page }, cols: this.cols, rows: this.rows, win: this.win && { ...this.win } };
  }

  load(s) {
    const copy = g => g.map(r => r.map(c => ({ ...c })));
    this.cells = copy(s.cells);
    this.overlay = s.ov ? Object.assign(copy(s.ov), { edge: s.ov.edge }) : null;
    Object.assign(this, { x: s.x, y: s.y, pendingWrap: s.pw, fg: s.fg, bg: s.bg, cursorOn: s.cursorOn, cursorShape: s.cursorShape, power: s.power, page: s.page && { ...s.page }, cols: s.cols, rows: s.rows, win: s.win && { ...s.win } });
    this.dirty = true;
  }

  restore(s) {
    this.cells = s.cells.map(r => r.map(c => ({ ...c })));
    this.x = s.x; this.y = s.y; this.pendingWrap = s.pw; this.cursorOn = s.cursorOn;
    this.dirty = true;
  }

  render(now) {
    const blinkOn = Math.floor(now / 530) % 2 === 0;
    if (!this.dirty && blinkOn === this._blink) return false;
    this._blink = blinkOn;
    this.dirty = false;
    const { ctx, scale: s, cellW, cellH, padX, padY } = this;
    ctx.setTransform(s, 0, 0, s, 0, 0);
    const grid = this.overlay || this.cells;
    const edgeBg = this.overlay ? this.overlay.edge || this.defBg : this.defBg;
    ctx.fillStyle = this.power ? edgeBg : '#020203';
    ctx.fillRect(0, 0, this.canvas.width / s, this.canvas.height / s);
    if (!this.power) return true;
    if (this.page) {
      drawPage(ctx, this.canvas.width / s, this.canvas.height / s, this.page, blinkOn);
      // the page layout moved under a scroll target: draw again next frame
      if (!LOGO.complete || PG.stale) this.dirty = true;
      return true;
    }
    // inside a desktop window: the desktop and the frame first (win-ui.js),
    // then the grid in the window's client area
    this._g = null;
    if (this.win) {
      const g = drawTermWindow(ctx, this.canvas.width / s, this.canvas.height / s, this);
      this._g = g;
      ctx.save();
      ctx.beginPath(); ctx.rect(g.x, g.y, g.w, g.h); ctx.clip();
      ctx.fillStyle = edgeBg; ctx.fillRect(g.x, g.y, g.w, g.h);
      ctx.translate(g.x, g.y); ctx.scale(g.k, g.k);
    } else { ctx.save(); ctx.scale(this.fullK(), this.fullK()); }
    ctx.font = `${this.fontPx}px ${this.font}, monospace`;
    ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    ctx.fontKerning = 'none';
    const cur = !this.overlay && this.cursorOn && blinkOn ? { x: this.x, y: this.y } : null;
    for (let r = 0; r < this.rows; r++) {
      const row = grid[r];
      const y = padY + r * cellH;
      // backgrounds
      for (let c = 0; c < this.cols; c++) {
        const b = row[c].b;
        if (b !== edgeBg) { ctx.fillStyle = b; ctx.fillRect(padX + c * cellW, y, cellW + 0.6, cellH + 0.6); }
      }
      // text runs (same fg) so the font can apply its ligatures
      let c = 0;
      while (c < this.cols) {
        const f = row[c].f;
        let s2 = '';
        const start = c;
        while (c < this.cols && row[c].f === f) {
          const ch = row[c].c;
          s2 += BOX_CHARS.includes(ch) ? ' ' : ch;
          c++;
        }
        if (s2.trim()) { ctx.fillStyle = f; ctx.fillText(s2, padX + start * cellW, y + cellH / 2 + 1); }
      }
      // box drawing, drawn as lines so the borders join across cells
      for (let k = 0; k < this.cols; k++) {
        const ch = row[k].c;
        if (BOX_CHARS.includes(ch)) this.drawBox(ch, padX + k * cellW, y, row[k].f);
      }
    }
    this.drawHighlights(grid);
    if (cur) {
      const x = padX + cur.x * cellW, y = padY + cur.y * cellH;
      ctx.fillStyle = this.defFg;
      if (this.cursorShape === 'underline') ctx.fillRect(x, y + cellH - 4, cellW, 3);
      else {
        ctx.fillRect(x, y + 1, cellW, cellH - 1);
        const ch = this.cells[cur.y][cur.x].c;
        if (ch !== ' ') { ctx.fillStyle = this.defBg; ctx.fillText(ch, x, y + cellH / 2 + 1); }
      }
    }
    ctx.restore();
    if (this.win && PG.stale) this.dirty = true;
    return true;
  }

  // the grid fills the whole screen
  fullK() {
    const W = this.canvas.width / this.scale, H = this.canvas.height / this.scale;
    return Math.min(W / (this.cols * this.cellW + this.padX * 2), H / (this.rows * this.cellH + this.padY));
  }

  // the text typed at a canvas point (CSS px): a run of framed cells, joined
  // across wrapped rows, or the framed field of the page on top
  typedAt(x, y) {
    if (this.page) return pageTypedAt(this.page, x, y);
    if (this._g) { x = (x - this._g.x) / this._g.k; y = (y - this._g.y) / this._g.k; } else { x /= this.fullK(); y /= this.fullK(); }
    const grid = this.overlay || this.cells, cols = this.cols;
    const on = (r, c) => grid[r]?.[c]?.hl;
    let r = Math.floor((y - this.padY) / this.cellH), c = Math.floor((x - this.padX) / this.cellW);
    if (!on(r, c)) return null;
    for (;;) {
      if (c > 0 && on(r, c - 1)) c--;
      else if (c === 0 && on(r - 1, cols - 1)) { r--; c = cols - 1; }
      else break;
    }
    let s = '';
    while (on(r, c)) { s += grid[r][c].c; if (++c === cols) { c = 0; r++; } }
    s = s.trim();
    return s && !/^[*•]+$/.test(s) ? s : null;
  }

  drawHighlights(grid) {
    const { ctx, cellW, cellH, padX, padY } = this;
    ctx.save();
    ctx.strokeStyle = '#f2b944'; ctx.lineWidth = 2.4; ctx.shadowColor = 'rgba(242,185,68,.85)'; ctx.shadowBlur = 7;
    for (let r = 0; r < this.rows; r++) {
      const row = grid[r];
      for (let k = 0; k < this.cols;) {
        if (!row[k].hl) { k++; continue; }
        let e = k;
        while (e < this.cols && row[e].hl) e++;
        ctx.strokeRect(padX + k * cellW - 3, padY + r * cellH + 0.5, (e - k) * cellW + 6, cellH - 1);
        k = e;
      }
    }
    ctx.restore();
  }

  drawBox(ch, x, y, color) {
    const { ctx, cellW: w, cellH: h } = this;
    const cx = x + w / 2, cy = y + h / 2;
    const dbl = '═║╔╗╚╝'.includes(ch);
    ctx.strokeStyle = color; ctx.lineWidth = 1.6; ctx.lineCap = 'butt';
    const seg = (x1, y1, x2, y2) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
    const L = () => seg(x, cy, cx, cy), R = () => seg(cx, cy, x + w, cy), U = () => seg(cx, y, cx, cy), D = () => seg(cx, cy, cx, y + h);
    if (dbl) {
      const o = 2;
      if (ch === '═') { seg(x, cy - o, x + w, cy - o); seg(x, cy + o, x + w, cy + o); }
      if (ch === '║') { seg(cx - o, y, cx - o, y + h); seg(cx + o, y, cx + o, y + h); }
      if (ch === '╔') { seg(cx - o, cy - o, x + w, cy - o); seg(cx + o, cy + o, x + w, cy + o); seg(cx - o, cy - o, cx - o, y + h); seg(cx + o, cy + o, cx + o, y + h); }
      if (ch === '╗') { seg(x, cy - o, cx + o, cy - o); seg(x, cy + o, cx - o, cy + o); seg(cx + o, cy - o, cx + o, y + h); seg(cx - o, cy + o, cx - o, y + h); }
      if (ch === '╚') { seg(cx - o, y, cx - o, cy + o); seg(cx + o, y, cx + o, cy - o); seg(cx - o, cy + o, x + w, cy + o); seg(cx + o, cy - o, x + w, cy - o); }
      if (ch === '╝') { seg(cx + o, y, cx + o, cy + o); seg(cx - o, y, cx - o, cy - o); seg(x, cy + o, cx + o, cy + o); seg(x, cy - o, cx - o, cy - o); }
      return;
    }
    if ('─┌└├'.includes(ch)) R();
    if ('─┐┘┤'.includes(ch)) L();
    if ('│└┘├┤'.includes(ch)) U();
    if ('│┌┐├┤'.includes(ch)) D();
  }
}

// --- text helpers ------------------------------------------------------------

const utf8Len = s => new TextEncoder().encode(s).length;

// ui_box(): mawk counts BYTES, wraps at UI_W-6 = 72 (only the height uses it)
function awkLines(text) {
  return text.split('\n').reduce((n, l) => n + Math.trunc((utf8Len(l) - 1) / 72) + 1, 0);
}

// newt textbox reflow: greedy word wrap, leading indentation kept
function newtWrap(text, width = 74) {
  const out = [];
  for (const line of text.split('\n')) {
    if (line.length <= width) { out.push(line); continue; }
    const parts = line.split(/( +)/);
    let cur = '';
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      if (!p) continue;
      if (/^ +$/.test(p)) { cur += p; continue; }
      if ((cur + p).length > width && cur.trim()) {
        out.push(cur.replace(/ +$/, ''));
        cur = p;
      } else cur += p;
    }
    out.push(cur);
  }
  return out;
}

// --- whiptail ------------------------------------------------------------------

const WT = { W: 78, LEFT: Math.floor((SSH_COLS - 78) / 2), ROOT: PAL.blue, BOX: PAL.white, TEXT: PAL.black, TITLE: PAL.red, SEL: PAL.red, SELFG: PAL.bwhite, SHADOW: PAL.bg };

class Whip {
  constructor(term, backtitle = 'Appliance deploy stick') {
    this.t = term; this.backtitle = backtitle;
  }

  // bt: per-dialog backtitle (the network assistant has its own)
  grid(bt = this.backtitle) {
    const t = this.t;
    const g = Array.from({ length: t.rows }, () => Array.from({ length: t.cols }, () => ({ c: ' ', f: PAL.white, b: WT.ROOT })));
    g.edge = PAL.bg;
    for (let i = 0; i < bt.length; i++) g[0][i] = { c: bt[i], f: PAL.white, b: WT.ROOT };
    return g;
  }

  put(g, x, y, s, f, b, hl = false) {
    for (let i = 0; i < s.length; i++) {
      const cx = x + i;
      if (cx < 0 || cx >= this.t.cols || y < 0 || y >= this.t.rows) continue;
      g[y][cx] = { c: s[i], f, b: b ?? g[y][cx].b, hl };
    }
  }

  box(g, top, h, title) {
    const { W, LEFT } = WT;
    for (let r = top; r < top + h; r++) for (let c = LEFT; c < LEFT + W; c++) g[r][c] = { c: ' ', f: WT.TEXT, b: WT.BOX };
    for (let r = top + 1; r <= top + h; r++) g[r][LEFT + W] = { c: ' ', f: WT.TEXT, b: WT.SHADOW };
    for (let c = LEFT + 1; c <= LEFT + W; c++) g[top + h][c] = { c: ' ', f: WT.TEXT, b: WT.SHADOW };
    const L = LEFT, R = LEFT + W - 1, B = top + h - 1;
    for (let c = L + 1; c < R; c++) { g[top][c].c = '─'; g[B][c].c = '─'; }
    for (let r = top + 1; r < B; r++) { g[r][L].c = '│'; g[r][R].c = '│'; }
    g[top][L].c = '┌'; g[top][R].c = '┐'; g[B][L].c = '└'; g[B][R].c = '┘';
    if (title) {
      const start = LEFT + Math.floor((W - title.length) / 2);
      g[top][start - 2].c = '┤'; g[top][start - 1].c = ' ';
      this.put(g, start, top, title, WT.TITLE);
      g[top][start + title.length].c = ' '; g[top][start + title.length + 1].c = '├';
    }
  }

  button(g, x, y, label, focused, hl = false) {
    this.put(g, x, y, `<${label}>`, focused ? WT.SELFG : WT.TEXT, focused ? WT.SEL : WT.BOX, hl);
  }

  // kind: msg | yesno | menu | gauge | input (heights as ui_box() pads them)
  draw(d) {
    const n = awkLines(d.text || '');
    let h;
    if (d.kind === 'gauge') h = 7;
    else if (d.kind === 'menu') h = n + d.items.length + 8;
    else if (d.kind === 'input') h = n + 8;
    else h = n + 7;
    const top = Math.floor((this.t.rows - h) / 2);
    this.t.setOverlay(() => this.build(d, top, h));
    return { top, h };
  }

  build(d, top, h) {
    const g = this.grid(d.backtitle);
    this.box(g, top, h, d.title);
    const lines = d.kind === 'gauge' ? [d.text] : newtWrap(d.text || '');
    const textTop = d.kind === 'msg' || d.kind === 'yesno' ? top + 2 : top + 1;
    lines.forEach((l, i) => this.put(g, WT.LEFT + 2, textTop + i, l, WT.TEXT));
    const btnRow = top + h - 3;
    // d.hl: frame what the operator is choosing (focused button or item)
    const hl = !!d.hl;
    if (d.kind === 'msg') this.button(g, 60, btnRow, 'Ok', true, hl);
    if (d.kind === 'yesno') {
      this.button(g, 46, btnRow, d.yes, d.focus === 0, hl && d.focus === 0);
      this.button(g, 75, btnRow, d.no, d.focus === 1, hl && d.focus === 1);
    }
    if (d.kind === 'menu') {
      const rows = d.items.map(([tag, item]) => `${tag} ${item}`);
      const w = Math.max(...rows.map(r => r.length));
      const col = WT.LEFT + 1 + Math.floor((WT.W - 2 - w) / 2);
      const listTop = textTop + lines.length + 1;
      rows.forEach((r, i) => {
        const sel = i === d.sel;
        const onList = (d.focus ?? 0) === 0;
        this.put(g, col, listTop + i, r.padEnd(w), sel ? WT.SELFG : WT.TEXT, sel ? (onList ? WT.SEL : WT.ROOT) : WT.BOX, hl && sel && onList);
      });
      this.button(g, 45, btnRow, d.ok || 'Select', d.focus === 1, hl && d.focus === 1);
      this.button(g, 73, btnRow, d.cancel || 'Exit', d.focus === 2, hl && d.focus === 2);
    }
    if (d.kind === 'input') {
      // newt entry: white on blue, one blank row under the text, the value
      // pre-filled; focus 0 = the field (framed while the operator confirms)
      const y = textTop + lines.length + 1, x0 = WT.LEFT + 2, w = WT.W - 4;
      const v = d.value || '';
      for (let i = 0; i < w; i++) g[y][x0 + i] = { c: i < v.length ? v[i] : ' ', f: PAL.bwhite, b: WT.ROOT, hl: hl && (d.focus ?? 0) === 0 && i < Math.max(v.length, 1) };
      this.button(g, 46, btnRow, d.ok || 'Next', d.focus === 1, hl && d.focus === 1);
      this.button(g, 75, btnRow, d.cancel || 'Back', d.focus === 2, hl && d.focus === 2);
    }
    if (d.kind === 'gauge') {
      const x0 = WT.LEFT + 3, w = 73, y = top + 4;
      const fill = Math.floor(d.pct * 72 / 100);
      for (let i = 0; i < w; i++) g[y][x0 + i] = { c: ' ', f: PAL.bwhite, b: i < fill ? WT.SEL : WT.ROOT };
      const label = `${d.pct}%`;
      this.put(g, x0 + Math.ceil((w - label.length) / 2), y, label, PAL.bwhite);
    }
    return g;
  }

  close() { this.t.overlay = null; this.t.dirty = true; }
}
