// The Plotly charts of Results and Analytics (dark theme), drawn as SVG at the size of their box (250 px high).
const CH_FG = '#e0e0e0';
const chartOpen = (id, w, h) => `<svg id="${id}-svg" viewBox="0 0 ${w} ${h}" width="100%" height="${h}" style="display:block;background:${PLOT.bg}" font-family="sans-serif">`;
const chartText = (x, y, t, { size = 10, anchor = 'middle', color = CH_FG, weight = 400, font = '' } = {}) => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}" font-size="${size}" font-weight="${weight}" fill="${color}"${font ? ` font-family="${font}"` : ''}>${esc(t)}</text>`;
// the legend, right-aligned from y down (as many lines as it needs); returns [svg, lines]
function chartLegend(items, w, y, size = 10) {
  const width = it => 20 + it.name.length * size * 0.56 + 10, rows = [[]];
  let sum = 0;
  for (const it of items) { if (sum + width(it) > w - 20 && rows[rows.length - 1].length) { rows.push([]); sum = 0; } rows[rows.length - 1].push(it); sum += width(it); }
  let s = '';
  rows.forEach((row, r) => {
    let x = w - 10 - row.reduce((t, it) => t + width(it), 0);
    const yy = y + r * (size + 4);
    for (const it of row) {
      s += it.shape ? chartMark(it.shape, x + 8, yy - 3.5, it.color, 4.5) : it.line ? `<line x1="${x}" x2="${x + 16}" y1="${yy - 3.5}" y2="${yy - 3.5}" stroke="${it.color}" stroke-width="2"/><circle cx="${x + 8}" cy="${yy - 3.5}" r="3" fill="${it.color}"/>` : `<rect x="${x + 2}" y="${yy - 9}" width="11" height="11" fill="${it.color}"/>`;
      s += chartText(x + 20, yy, it.name, { size, anchor: 'start' });
      x += width(it);
    }
  });
  return [s, rows.length];
}
// plotly marker symbols used by the portal
function chartMark(shape, x, y, color, r = 4) {
  if (shape === 'diamond') return `<path d="M${x} ${y - r * 1.25}L${x + r * 1.25} ${y}L${x} ${y + r * 1.25}L${x - r * 1.25} ${y}Z" fill="${color}"/>`;
  if (shape === 'square') return `<rect x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}" fill="${color}"/>`;
  if (shape === 'star') return `<path d="M${x} ${y - r * 1.5}L${x + r * 0.55} ${y - r * 0.55}L${x + r * 1.5} ${y}L${x + r * 0.55} ${y + r * 0.55}L${x} ${y + r * 1.5}L${x - r * 0.55} ${y + r * 0.55}L${x - r * 1.5} ${y}L${x - r * 0.55} ${y - r * 0.55}Z" fill="${color}"/>`;
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
}
// bars by category (bars of the same g are stacked, each g side by side) and lines on a right axis.
// bars: [{ g, name, color, values, line }]; lines: [{ name, color, tcolor, values, fmt, side }]
// same: the lines use the axis of the bars.
// inBar: the value inside each bar; top(g, i, total): the text over a stack; op(i): opacity; log: log scale
function comboSvg(id, o) {
  const w = o.w || 820, h = o.h || 250, bars = o.bars || [], lines = o.lines || [];
  let s = chartOpen(id, w, h) + chartText(12, 17, o.title, { size: 12, anchor: 'start' }), top = 34;
  if (o.legend !== false) {
    const seen = new Set(), items = [...bars, ...lines.map(l => ({ ...l, line: true }))].filter(b => !seen.has(b.name) && seen.add(b.name));
    const [svg, n] = chartLegend(items, w, 34, o.legendSize || 10);
    s += svg; top = 34 + n * 14;
  }
  const m = { l: 30, r: lines.length ? 30 : 14, t: top + 12, b: 24 }, pw = w - m.l - m.r, ph = h - m.t - m.b, y0 = h - m.b;
  const gs = [...new Set(bars.map(b => b.g))], n = o.cats.length, band = pw / n, bw = Math.min(band * 0.84 / gs.length, 150);
  const tot = gs.map(g => o.cats.map((_, i) => bars.filter(b => b.g === g).reduce((t, b) => t + (b.values[i] || 0), 0)));
  const max = Math.max(1, ...tot.flat(), ...(o.same ? lines.flatMap(l => l.values) : [])), room = o.same ? 0.88 : lines.length ? 0.74 : 0.9;
  const Y = v => (v <= 0 ? 0 : o.log ? (Math.log10(v) + 0.35) / (Math.log10(max) + 0.35) : v / max) * ph * room;
  s += `<line x1="${m.l}" x2="${m.l}" y1="${m.t}" y2="${y0}" stroke="#fff" stroke-opacity=".7"/>`;
  if (lines.length && !o.same) s += `<line x1="${w - m.r}" x2="${w - m.r}" y1="${m.t}" y2="${y0}" stroke="#fff" stroke-opacity=".7"/>`;
  const side = (x, t) => `<text transform="translate(${x} ${m.t + ph / 2}) rotate(-90)" text-anchor="middle" font-size="10" fill="${CH_FG}">${esc(t)}</text>`;
  s += side(m.l - 10, o.ytitle);
  if (lines.length && !o.same) s += side(w - m.r + 18, o.y2title);
  o.cats.forEach((c, i) => {
    const op = o.op ? o.op(i) : 1, cx = m.l + band * (i + 0.5);
    gs.forEach((g, k) => {
      const x = cx - bw * gs.length / 2 + k * bw;
      let base = 0;
      bars.filter(b => b.g === g).forEach((b, j) => {
        const v = b.values[i] || 0; if (!v) return;
        const a = Y(base), z = Y(base + v); base += v;
        s += `<rect data-bar="${g}${j}-${i}" x="${(x + bw * 0.04).toFixed(1)}" y="${(y0 - z).toFixed(1)}" width="${(bw * 0.92).toFixed(1)}" height="${(z - a).toFixed(1)}" rx="3" fill="${b.color}" opacity="${op}"/>`;
        if (o.inBar) s += chartText(x + bw / 2, z - a > 15 ? y0 - z + 13 : y0 - z - 4, String(v), { size: 11, weight: 700 });
      });
      if (o.top && base) s += chartText(x + bw / 2, y0 - Y(base) - 5, o.top(g, i, base), { size: gs.length > 1 && n > 3 ? 9 : 12, weight: 700, color: op < 1 ? '#808080' : CH_FG });
    });
    s += chartText(cx, h - 8, c, { size: o.catFont ? 13 : 11, font: o.catFont });
  });
  const lmax = Math.max(1e-6, ...lines.flatMap(l => l.values)), lmin = o.lmin ?? 0;
  lines.forEach((l, k) => {
    const P = l.values.map((v, i) => [m.l + band * (i + 0.5), o.same ? y0 - Y(v) : y0 - ph * (0.05 + 0.87 * (v - lmin) / (lmax - lmin))]);
    if (P.length > 1) s += `<path d="${pathOf(P, true)}" fill="none" stroke="${l.color}" stroke-width="2"/>`;
    P.forEach(([x, y], i) => {
      const right = l.side === 'top' ? null : l.side !== 'left' && !(i === n - 1 && n > 1);
      s += `<circle data-pt="${k}-${i}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.5" fill="${l.color}"/>`;
      s += chartText(right == null ? x : right ? x + 7 : x - 7, right == null ? y - 8 : y + (l.dy ?? 4), l.fmt(l.values[i]), { size: 11, weight: 700, anchor: right == null ? 'middle' : right ? 'start' : 'end', color: l.tcolor || l.color });
    });
  });
  return s + '</svg>';
}
// a pie slice between two radii
function ringPath(cx, cy, r, R, a0, a1) {
  const big = a1 - a0 > Math.PI ? 1 : 0, P = (rad, a) => `${(cx + rad * Math.cos(a)).toFixed(2)} ${(cy + rad * Math.sin(a)).toFixed(2)}`;
  return `M${P(R, a0)}A${R} ${R} 0 ${big} 1 ${P(R, a1)}L${P(r, a1)}A${r} ${r} 0 ${big} 0 ${P(r, a0)}Z`;
}
// Plotly indicator (gauge+number) with colored steps: steps [[from, to, color]]
function gaugeSvg(id, title, value, steps, { w = 267, h = 250 } = {}) {
  const lo = steps[0][0], hi = steps[steps.length - 1][1], cx = w / 2, cy = 165, R = Math.min(w / 2 - 14, 100), r = R * 0.68, A = v => Math.PI * (1 + (Math.min(hi, Math.max(lo, v)) - lo) / (hi - lo));
  let s = chartOpen(id, w, h) + chartText(cx, 28, title, { size: 12, weight: 700 });
  steps.forEach(([a, b, c], k) => { s += `<path data-step="${k}" d="${ringPath(cx, cy, r, R, A(a), A(b))}" fill="${c}"/>`; });
  const a = A(value);
  s += `<line x1="${cx + r * Math.cos(a)}" y1="${cy + r * Math.sin(a)}" x2="${cx + R * Math.cos(a)}" y2="${cy + R * Math.sin(a)}" stroke="#fff" stroke-width="2.5"/>`;
  return s + chartText(cx, cy + 2, `${value.toFixed(2)}%`, { size: 20 }) + '</svg>';
}
// Plotly sunburst with equal values: root > kids [{ name, color, kids: [{ name, color }] }]
function sunburstSvg(id, title, root, kids, { w = 267, h = 250 } = {}) {
  const cx = w / 2, cy = 145, R = Math.min(w / 2 - 6, 95), r1 = R / 3, r2 = 2 * R / 3;
  const size = k => 1 + k.kids.length, all = 1 + kids.reduce((t, k) => t + size(k), 0), unit = 2 * Math.PI / all;
  let s = chartOpen(id, w, h) + chartText(cx, 28, title, { size: 12, weight: 700 }), a = -Math.PI / 2;
  const label = (rad, ang, t, fs) => { let deg = ang * 180 / Math.PI; if (deg > 90 && deg < 270) deg += 180; return `<text transform="translate(${(cx + rad * Math.cos(ang)).toFixed(1)} ${(cy + rad * Math.sin(ang)).toFixed(1)}) rotate(${deg.toFixed(1)})" text-anchor="middle" dominant-baseline="middle" font-size="${fs}" fill="#fff">${esc(t)}</text>`; };
  s += `<circle cx="${cx}" cy="${cy}" r="${r1}" fill="none" stroke="#5b6678"/>${chartText(cx, cy + 3, root, { size: 8 })}`;
  kids.forEach((k, i) => {
    const b = a + unit * size(k);
    s += `<path data-sun="${i}" d="${ringPath(cx, cy, r1, r2, a, b)}" fill="${k.color}" stroke="#fff" stroke-width=".8"/>` + label((r1 + r2) / 2, (a + b) / 2, k.name, 7);
    k.kids.forEach((c, j) => {
      const a0 = a + unit * j, a1 = a0 + unit;
      s += `<path data-sun="${i}-${j}" d="${ringPath(cx, cy, r2, R, a0, a1)}" fill="${c.color}" stroke="#fff" stroke-width=".8"/>` + label((r2 + R) / 2, (a0 + a1) / 2, c.name, Math.min(7, 50 / c.name.length));
    });
    a = b;
  });
  return s + '</svg>';
}
// a donut on the left and its legend on the right: items [[label, value, color]], center: two lines
function shareSvg(id, title, items, center, { w = 270, h = 250 } = {}) {
  const cx = w * 0.3, cy = 145, R = Math.min(w * 0.28, 90), r = R * 0.58, sum = items.reduce((t, i) => t + i[1], 0) || 1;
  let s = chartOpen(id, w, h), a = -Math.PI / 2;
  const cut = Math.floor((w - 16) / 6.1), lines = title.length > cut ? [title.slice(0, title.lastIndexOf(' ', cut)), title.slice(title.lastIndexOf(' ', cut) + 1)] : [title];
  lines.forEach((t, i) => { s += chartText(12, 18 + i * 14, t, { size: 12, anchor: 'start' }); });
  items.forEach(([, v, c], k) => { if (!v) return; const b = a + 2 * Math.PI * v / sum - 1e-4; s += `<path data-slice="${k}" d="${ringPath(cx, cy, r, R, a, b)}" fill="${c}"/>`; a = b; });
  s += chartText(cx, cy - 1, center[0], { size: 12, weight: 700 }) + chartText(cx, cy + 13, center[1], { size: 10 });
  items.forEach(([t, v, c], k) => { const y = cy + (k - (items.length - 1) / 2) * 18; s += `<rect x="${w * 0.61}" y="${y - 6}" width="11" height="11" fill="${c}"/>` + chartText(w * 0.61 + 16, y + 3.5, `${t}: ${v}`, { size: 10, anchor: 'start' }); });
  return s + '</svg>';
}
