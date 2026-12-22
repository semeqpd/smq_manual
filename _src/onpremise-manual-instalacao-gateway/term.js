// Terminal emulator drawn on a 2D canvas (used as a three.js texture):
// 127x35 grid, Campbell palette (Windows Terminal), JetBrains Mono.

const PAL = {
  bg: '#0c0c0c', fg: '#cccccc', black: '#0c0c0c', red: '#c50f1f', green: '#13a10e',
  blue: '#0037da', white: '#cccccc', bwhite: '#f2f2f2', bgreen: '#16c60c', bblue: '#3b78ff',
  yellow: '#c19c00', grey: '#767676', vga: '#aaaaaa', amber: '#f2b944',
};

const BOX_CHARS = '─│┌┐└┘├┤═║╔╗╚╝';

// the notebook screen: Full HD at 125 %, as in ../onpremise-manual-instalacao
const NB_W = 1536, NB_H = 864;

class Term {
  constructor({ cols = 127, rows = 35, cellW = 10, cellH = 21, padX = 4, padY = 8, width = 1296, height = 754, scale = 1.5, fg = PAL.fg, bg = PAL.bg, font = 'JBM' } = {}) {
    Object.assign(this, { cols, rows, cellW, cellH, padX, padY, scale, defFg: fg, defBg: bg, font });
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
    return { cells: copy(this.cells), ov, x: this.x, y: this.y, pw: this.pendingWrap, fg: this.fg, bg: this.bg, cursorOn: this.cursorOn, cursorShape: this.cursorShape, power: this.power, page: this.page && { ...this.page } };
  }

  load(s) {
    const copy = g => g.map(r => r.map(c => ({ ...c })));
    this.cells = copy(s.cells);
    this.overlay = s.ov ? Object.assign(copy(s.ov), { edge: s.ov.edge }) : null;
    Object.assign(this, { x: s.x, y: s.y, pendingWrap: s.pw, fg: s.fg, bg: s.bg, cursorOn: s.cursorOn, cursorShape: s.cursorShape, power: s.power, page: s.page && { ...s.page } });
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
      // a picture is still decoding, or the page moved under a scroll target
      if (!imgsReady() || PG.stale) this.dirty = true;
      return true;
    }
    ctx.font = `${this.fontPx}px ${this.font}, monospace`;
    ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    ctx.fontKerning = 'none';
    ctx.letterSpacing = '0.01px';   // any spacing turns the ligatures off (they bend the login banner)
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
    ctx.letterSpacing = '0px';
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
    return true;
  }

  // the text typed at a canvas point (CSS px): a run of framed cells, joined
  // across wrapped rows, or the framed field of the page on top
  typedAt(x, y) {
    if (this.page) return pageTypedAt(this.page, x, y);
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
