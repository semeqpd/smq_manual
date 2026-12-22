// The portal draws its charts with Plotly. The manuals draw the same charts
// as SVG strings, with Plotly's layout and the colours the portal gives it
// (dark theme: paper and plot #1c273c, text #fff), so a screen is a pure
// function of the state and needs no chart library.

const PLOT = { bg: '#1c273c', fg: '#fff', grid: 'rgba(255,255,255,.13)', zero: 'rgba(255,255,255,.35)', font: '"Open Sans", verdana, arial, sans-serif' };

const svgText = (x, y, t, { size = 12, anchor = 'middle', color = PLOT.fg, weight = 400, base = 'middle', cls = '' } = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}" dominant-baseline="${base}"${cls ? ` class="${cls}"` : ''} style="font-family:${PLOT.font}">${esc(t)}</text>`;

// fluid: the chart takes the width of its box, as Plotly's responsive charts
function svgOpen(w, h, extra = '', fluid = false) {
  const size = fluid ? 'width="100%"' : `width="${w}" height="${h}"`;
  return `<svg xmlns="http://www.w3.org/2000/svg" ${size} viewBox="0 0 ${w} ${h}" style="display:block;background:${PLOT.bg}${fluid ? `;height:auto;aspect-ratio:${w} / ${h}` : ''}"${extra}>`;
}

// a path through points; smooth: Plotly's 'spline' (a Catmull-Rom curve)
function pathOf(P, smooth) {
  if (!smooth || P.length < 3) return P.map(([x, y], k) => `${k ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
  let d = `M${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}`;
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

// a horizontal legend under the plot (Plotly: orientation 'h')
function plotLegend(items, cx, y) {
  const size = 12, gap = 18;
  const widths = items.map(it => 40 + it.name.length * 6.6);
  const total = widths.reduce((a, b) => a + b, 0) + gap * (items.length - 1);
  let x = cx - total / 2, out = '';
  items.forEach((it, k) => {
    const sw = it.box
      ? `<rect x="${x}" y="${y - 6}" width="12" height="12" fill="${it.color}"/>`
      : `<line x1="${x}" y1="${y}" x2="${x + 30}" y2="${y}" stroke="${it.color}" stroke-width="2"${it.dash ? ' stroke-dasharray="5 4"' : ''}/>${it.marker ? `<circle cx="${x + 15}" cy="${y}" r="3.5" fill="${it.color}"/>` : ''}`;
    out += sw + svgText(x + (it.box ? 18 : 36), y, it.name, { size, anchor: 'start' });
    x += widths[k] + gap;
  });
  return out;
}

// lines over x (numbers), e.g. a trend in time
//   xTicks / yTicks: [{ v, t }] (t: a string or two lines)
//   series: [{ pts: [[x, y]], color, width, markers, dash, name, fill }]
function plotLines(o) {
  const { w, h } = o, m = { l: 56, r: 24, t: 20, b: 52, ...o.m };
  const X = v => m.l + ((v - o.x0) / (o.x1 - o.x0)) * (w - m.l - m.r);
  const Y = v => h - m.b - ((v - o.y0) / (o.y1 - o.y0)) * (h - m.t - m.b);
  let s = svgOpen(w, h, o.id ? ` id="${o.id}"` : '', o.fluid);
  for (const t of o.yTicks || []) {
    if (o.yGrid !== false) s += `<line x1="${m.l}" x2="${w - m.r}" y1="${Y(t.v)}" y2="${Y(t.v)}" stroke="${PLOT.grid}"/>`;
    s += svgText(m.l - 6, Y(t.v), t.t, { anchor: 'end' });
  }
  for (const t of o.xTicks || []) {
    if (o.xGrid !== false) s += `<line x1="${X(t.v)}" x2="${X(t.v)}" y1="${m.t}" y2="${h - m.b}" stroke="${PLOT.grid}"/>`;
    [].concat(t.t).forEach((line, k) => { s += svgText(X(t.v), h - m.b + 14 + k * 15, line); });
  }
  if (o.yTitle) s += `<g transform="translate(${16} ${(m.t + h - m.b) / 2}) rotate(-90)">${svgText(0, 0, o.yTitle)}</g>`;
  for (const se of o.series) {
    const P = se.pts.map(([x, y]) => [X(x), Y(y)]);
    const d = pathOf(P, se.smooth);
    // fill: the area down to the axis, the line's colour at 10% (Plotly fill 'tonexty' + '1A')
    if (se.fill && P.length > 1) s += `<path d="${d}L${P[P.length - 1][0].toFixed(1)} ${h - m.b}L${P[0][0].toFixed(1)} ${h - m.b}Z" fill="${se.color}" fill-opacity="0.1" stroke="none"/>`;
    if (se.pts.length > 1) s += `<path d="${d}" fill="none" stroke="${se.color}" stroke-width="${se.width ?? 2}"${se.dash ? ' stroke-dasharray="6 4"' : ''}/>`;
    if (se.markers) for (const [x, y] of se.pts) s += `<circle cx="${X(x).toFixed(1)}" cy="${Y(y).toFixed(1)}" r="${se.r ?? 3.5}" fill="${se.mcolor || se.color}"/>`;
  }
  if (o.legend) s += plotLegend(o.legend, w / 2, h - 12);
  if (o.hover) {
    // Plotly's hover label of one point
    const { x, y, t, color } = o.hover, px = X(x), py = Y(y), tw = t.length * 7.2 + 16;
    const left = px + 10 + tw > w;
    const bx = left ? px - 10 - tw : px + 10;
    s += `<circle cx="${px}" cy="${py}" r="5" fill="none" stroke="${PLOT.fg}" stroke-width="1.5"/>`;
    s += `<path d="M${px} ${py}L${left ? bx + tw : bx} ${py - 6}V${py - 12}H${left ? bx : bx + tw}V${py + 12}H${left ? bx + tw : bx}V${py + 6}Z" fill="${color}" stroke="#fff" stroke-width="1"/>`;
    s += svgText(bx + tw / 2, py, t, { color: '#fff' });
  }
  return s + '</svg>';
}

// a donut (pie with a hole); values, colors, labels; center: lines of text
function plotDonut(o) {
  const { w, h } = o, hole = o.hole ?? 0.7;
  const legendH = o.legend === false ? 0 : 34;
  const cx = w / 2, cy = (h - legendH) / 2, R = Math.min(w, h - legendH) / 2 - 4, r = R * hole;
  const sum = o.values.reduce((a, b) => a + b, 0) || 1;
  let a = -Math.PI / 2, s = svgOpen(w, h, o.id ? ` id="${o.id}"` : '', o.fluid);
  // Plotly starts at 12 o'clock and goes clockwise
  o.values.forEach((v, k) => {
    const b = a + (v / sum) * Math.PI * 2;
    const large = b - a > Math.PI ? 1 : 0;
    const p = (rad, ang) => `${(cx + rad * Math.cos(ang)).toFixed(2)} ${(cy + rad * Math.sin(ang)).toFixed(2)}`;
    const pull = o.pull === k ? 8 : 0, mid = (a + b) / 2, dx = Math.cos(mid) * pull, dy = Math.sin(mid) * pull;
    s += `<path data-slice="${k}" transform="translate(${dx} ${dy})" d="M${p(R, a)}A${R} ${R} 0 ${large} 1 ${p(R, b)}L${p(r, b)}A${r} ${r} 0 ${large} 0 ${p(r, a)}Z" fill="${o.colors[k]}" stroke="${PLOT.bg}" stroke-width="1"/>`;
    a = b;
  });
  (o.center || []).forEach(c => { s += svgText(cx, cy + c.dy, c.t, { size: c.size }); });
  if (o.legend !== false) s += plotLegend(o.labels.map((n, k) => ({ name: n, color: o.colors[k], box: true })), cx, h - 14);
  if (o.hover) {
    const { t, k } = o.hover;
    let acc = 0; for (let i = 0; i < k; i++) acc += o.values[i];
    const mid = -Math.PI / 2 + ((acc + o.values[k] / 2) / sum) * Math.PI * 2;
    const px = cx + ((R + r) / 2) * Math.cos(mid), py = cy + ((R + r) / 2) * Math.sin(mid);
    const tw = t.length * 7.2 + 16;
    s += `<rect x="${px - tw / 2}" y="${py - 12}" width="${tw}" height="24" fill="${o.colors[k]}" stroke="#fff"/>` + svgText(px, py, t);
  }
  return s + '</svg>';
}

// vertical bars by category; series: [{ values, color, name }], stacked or grouped
function plotBars(o) {
  const { w, h } = o, m = { l: 50, r: 20, t: 20, b: 60, ...o.m };
  const n = o.cats.length, band = (w - m.l - m.r) / n;
  const Y = v => h - m.b - ((v - (o.y0 ?? 0)) / (o.y1 - (o.y0 ?? 0))) * (h - m.t - m.b);
  let s = svgOpen(w, h, o.id ? ` id="${o.id}"` : '', o.fluid);
  for (const t of o.yTicks || []) {
    s += `<line x1="${m.l}" x2="${w - m.r}" y1="${Y(t.v)}" y2="${Y(t.v)}" stroke="${PLOT.grid}"/>`;
    s += svgText(m.l - 6, Y(t.v), t.t, { anchor: 'end' });
  }
  o.cats.forEach((c, i) => {
    const x0 = m.l + i * band;
    let base = 0;
    o.series.forEach((se, k) => {
      const v = se.values[i] || 0;
      const bw = o.stacked ? band * 0.7 : (band * 0.8) / o.series.length;
      const bx = o.stacked ? x0 + band * 0.15 : x0 + band * 0.1 + k * bw;
      const top = o.stacked ? base + v : v, bot = o.stacked ? base : 0;
      if (v) s += `<rect data-bar="${i}-${k}" x="${bx.toFixed(1)}" y="${Y(top).toFixed(1)}" width="${bw.toFixed(1)}" height="${(Y(bot) - Y(top)).toFixed(1)}" fill="${se.color}"/>`;
      if (o.labels && v) s += svgText(bx + bw / 2, Y(top) - 9, String(v), { size: 11 });
      if (o.stacked) base += v;
    });
    [].concat(c).forEach((line, k) => { s += svgText(x0 + band / 2, h - m.b + 14 + k * 14, line, { size: 11 }); });
  });
  if (o.legend) s += plotLegend(o.legend, w / 2, h - 12);
  return s + '</svg>';
}

// bars on the left axis and a line on the right one, by category (Plotly:
// a bar trace on y and a scatter trace on y2 'overlaying')
//   bars: { values, color }; line: { values, color }; y1 / y2: top of each axis
function plotBarLine(o) {
  const { w, h } = o, m = { l: 60, r: 60, t: 14, b: 40, ...o.m };
  const n = o.cats.length, band = (w - m.l - m.r) / n;
  const Y1 = v => h - m.b - (v / o.y1) * (h - m.t - m.b);
  const Y2 = v => h - m.b - (v / o.y2) * (h - m.t - m.b);
  let s = svgOpen(w, h, o.id ? ` id="${o.id}"` : '', o.fluid);
  for (const t of o.y1Ticks) s += svgText(m.l - 6, Y1(t), String(t), { anchor: 'end' });
  for (const t of o.y2Ticks) s += svgText(w - m.r + 6, Y2(t), String(t), { anchor: 'start' });
  const P = [];
  o.cats.forEach((c, i) => {
    const x0 = m.l + i * band, bw = band * 0.8, bx = x0 + band * 0.1, v = o.bars.values[i];
    s += `<rect data-bar="${i}" x="${bx.toFixed(1)}" y="${Y1(v).toFixed(1)}" width="${bw.toFixed(1)}" height="${(Y1(0) - Y1(v)).toFixed(1)}" fill="${o.bars.color}"/>`;
    s += svgText(x0 + band / 2, h - m.b + 14, c, { size: 11 });
    P.push([x0 + band / 2, Y2(o.line.values[i])]);
  });
  s += `<path d="${pathOf(P)}" fill="none" stroke="${o.line.color}" stroke-width="2"/>`;
  for (const [x, y] of P) s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.5" fill="${o.line.color}"/>`;
  s += `<g transform="translate(14 ${(m.t + h - m.b) / 2}) rotate(-90)">${svgText(0, 0, o.y1Title, { size: 12 })}</g>`;
  s += `<g transform="translate(${w - 12} ${(m.t + h - m.b) / 2}) rotate(90)">${svgText(0, 0, o.y2Title, { size: 12 })}</g>`;
  return s + '</svg>';
}

// the Plotly colors, in order
const PLOTLY = ['#1f77b4', '#ff7f0e', '#2ca02c', '#d62728', '#9467bd'];

// --- shared widgets of the portal pages: accordion (common/accordion.html), a bootstrap tooltip, Plotly bars and donut
function accordion(cid, title, body, { fid = '', open = false, border = false, bodyClass = '' } = {}) {
  return `<fieldset${fid ? ` id="${fid}"` : ''} class="accordion${border ? ' accordion--border' : ''} form-fieldset w-100 p-0 bg-transparent d-flex flex-column mg-t-15"><legend class="mb-0"><button id="acc-${cid}" class="accordion__toggle py-2 px-1 btn btn-link d-flex align-items-center gap-2" type="button" aria-expanded="${open}"><i class="fa-solid fa-sliders accordion__icon-prefix"></i><span>${esc(title)}</span><i class="fa-solid fa-chevron-down accordion__chevron"></i></button></legend><div id="${cid}" class="collapse${open ? ' show' : ''}"><div class="${bodyClass}">${body}</div></div></fieldset>`;
}
// a bootstrap tooltip over sel
const tipOver = (sel, html) => `<div class="tooltip bs-tooltip-top show" role="tooltip" data-anchor="${sel}" data-place="top"><div class="arrow" style="left:calc(50% - 0.4rem)"></div><div class="tooltip-inner">${html}</div></div>`;

// Plotly bars, vertical; items: { label, parts: [[value, color]] } (more than one part: stacked, total above)
function vbarsSvg(id, title, ytitle, items, { w = 400, h = 150, font = 'sans-serif' } = {}) {
  const m = { t: 30, l: 30, r: 8, b: 24 }, pw = w - m.l - m.r, ph = h - m.t - m.b;
  const tot = items.map(it => it.parts.reduce((s, [v]) => s + v, 0)), max = Math.max(1, ...tot) * (items.some(it => it.parts.length > 1) ? 1.18 : 1);
  const band = pw / items.length, bw = band * 0.8;
  let s = `<svg id="${id}-svg" viewBox="0 0 ${w} ${h}" width="100%" height="100%" font-family="${font}">`;
  s += `<text x="${w / 2}" y="17" text-anchor="middle" font-size="12" fill="#e0e0e0">${esc(title)}</text>`;
  s += `<text transform="translate(11 ${m.t + ph / 2}) rotate(-90)" text-anchor="middle" font-size="9" fill="#e0e0e0">${esc(ytitle)}</text>`;
  items.forEach((it, i) => {
    const cx = m.l + band * i + band / 2;
    let y = m.t + ph;
    it.parts.forEach(([v, c], k) => {
      const bh = ph * v / max; y -= bh;
      if (bh > 0) s += `<rect data-bar="${i}-${k}" x="${cx - bw / 2}" y="${y}" width="${bw}" height="${bh}" rx="3" fill="${c}"/>`;
      if (it.parts.length === 1 && v) s += `<text x="${cx}" y="${bh > 20 ? y + 16 : y - 4}" text-anchor="middle" font-size="13" fill="#e0e0e0">${v}</text>`;
    });
    if (it.parts.length > 1) s += `<text x="${cx}" y="${y - 4}" text-anchor="middle" font-size="12" fill="#e0e0e0">${tot[i]}</text>`;
    s += `<text x="${cx}" y="${h - 8}" text-anchor="middle" font-size="10" fill="#e0e0e0">${esc(it.label)}</text>`;
  });
  return s + '</svg>';
}
// Plotly bars, horizontal (the first item at the bottom)
function hbarsSvg(id, title, items, colors, { w = 300, h = 300 } = {}) {
  const m = { t: 40, l: 78, r: 10, b: 20 }, pw = w - m.l - m.r, ph = h - m.t - m.b;
  const max = Math.max(1, ...items.map(i => i[1])), band = ph / items.length, bh = band * 0.8;
  let s = `<svg id="${id}-svg" viewBox="0 0 ${w} ${h}" width="100%" height="100%" font-family="sans-serif">`;
  s += `<text x="${w / 2}" y="20" text-anchor="middle" font-size="12" fill="#e0e0e0">${esc(title)}</text>`;
  items.forEach(([label, v], i) => {
    const y = m.t + ph - band * (i + 1) + (band - bh) / 2, bw = pw * v / max;
    if (v) s += `<rect x="${m.l}" y="${y}" width="${bw}" height="${bh}" fill="${colors[i]}"/><text x="${m.l + bw - 6}" y="${y + bh / 2 + 5}" text-anchor="end" font-size="14" fill="#e0e0e0">${v}</text>`;
    s += `<text x="${m.l - 6}" y="${y + bh / 2 + 4}" text-anchor="end" font-size="11" fill="#e0e0e0">${esc(label)}</text>`;
  });
  return s + '</svg>';
}
// Plotly donut (hole 0.6), percent inside
function donutSvg(id, title, items, { w = 300, h = 230 } = {}) {
  const cx = w / 2, cy = 30 + (h - 40) / 2, R = (h - 40) / 2, r = R * 0.6, tot = items.reduce((s, i) => s + i[1], 0);
  let a0 = -Math.PI / 2, s = `<svg id="${id}-svg" viewBox="0 0 ${w} ${h}" width="100%" height="100%" font-family="sans-serif">`;
  s += `<text x="${w / 2}" y="18" text-anchor="middle" font-size="12" fill="#e0e0e0">${esc(title)}</text>`;
  items.forEach(([label, v], i) => {
    const a1 = a0 + 2 * Math.PI * v / tot, big = a1 - a0 > Math.PI ? 1 : 0, P = (rad, a) => `${cx + rad * Math.cos(a)} ${cy + rad * Math.sin(a)}`;
    s += `<path data-slice="${i}" d="M${P(R, a0)} A${R} ${R} 0 ${big} 1 ${P(R, a1)} L${P(r, a1)} A${r} ${r} 0 ${big} 0 ${P(r, a0)}Z" fill="${items[i][2] || PLOTLY[i]}" stroke="#141c2b" stroke-width="1"/>`;
    const am = (a0 + a1) / 2;
    s += `<text x="${cx + (R + r) / 2 * Math.cos(am)}" y="${cy + (R + r) / 2 * Math.sin(am) + 4}" text-anchor="middle" font-size="11" fill="#fff">${num((100 * v / tot).toFixed(1))}%</text>`;
    a0 = a1;
  });
  return s + '</svg>';
}

// the Filters accordion of the list (chainedFilters.js: rows of 3)

// --- bars (Plotly horizontal bars of the treemap pages) and the squarified treemap layout ---
function barsChart(id, title, items, h) {
  const w = 230, m = { t: 35, l: 6, r: 6, b: 6 };
  const max = Math.max(1, ...items.map(i => i.value));
  const band = (h - m.t - m.b) / items.length, bh = band * 0.5;
  let s = `<svg id="${id}-svg" viewBox="0 0 ${w} ${h}" width="100%" style="display:block;height:auto;aspect-ratio:${w} / ${h}" font-family="sans-serif">`;
  s += `<text x="${w / 2}" y="22" text-anchor="middle" font-size="13" fill="#e0e0e0">${esc(title)}</text>`;
  items.forEach((it, i) => {
    const y = h - m.b - band * (i + 1) + (band - bh) / 2;
    const bw = Math.max(2, (w - m.l - m.r) * it.value / max * 0.92);
    s += `<rect data-bar="${i}" x="${m.l}" y="${y}" width="${bw}" height="${bh}" rx="5" fill="${it.color}" stroke="${it.color}" stroke-width="5"/>`;
    const txt = esc(`${it.value} - ${it.label}`);
    const inside = bw > 120;
    s += `<text x="${inside ? m.l + 8 : m.l + bw + 8}" y="${y + bh / 2 + 4}" font-size="11" fill="${inside ? '#fff' : '#e0e0e0'}">${txt}</text>`;
  });
  return s + '</svg>';
}

const leaves = n => (n.kids.length ? n.kids.reduce((s, c) => s + leaves(c), 0) : 1);

// squarify: lay nodes (sorted by size) in the rect x,y,w,h
function squarify(nodes, x, y, w, h) {
  const out = [], total = nodes.reduce((s, n) => s + leaves(n), 0);
  const items = nodes.map(n => ({ n, a: leaves(n) / total * w * h })).sort((a, b) => b.a - a.a);
  let rx = x, ry = y, rw = w, rh = h;
  const worst = (row, side) => {
    const s = row.reduce((t, r) => t + r.a, 0), mx = Math.max(...row.map(r => r.a)), mn = Math.min(...row.map(r => r.a));
    return Math.max(side * side * mx / (s * s), (s * s) / (side * side * mn));
  };
  let row = [];
  const layRow = () => {
    const s = row.reduce((t, r) => t + r.a, 0);
    if (rw >= rh) {                                      // a column on the left
      const cw = s / rh; let cy = ry;
      for (const r of row) { const ch = r.a / cw; out.push({ n: r.n, x: rx, y: cy, w: cw, h: ch }); cy += ch; }
      rx += cw; rw -= cw;
    } else {                                             // a row on top
      const chh = s / rw; let cx = rx;
      for (const r of row) { const cw = r.a / chh; out.push({ n: r.n, x: cx, y: ry, w: cw, h: chh }); cx += cw; }
      ry += chh; rh -= chh;
    }
    row = [];
  };
  for (const it of items) {
    const side = Math.min(rw, rh);
    if (!row.length || worst([...row, it], side) <= worst(row, side)) row.push(it);
    else { layRow(); row.push(it); }
  }
  if (row.length) layRow();
  return out;
}
