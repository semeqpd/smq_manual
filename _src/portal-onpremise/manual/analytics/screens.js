// The pages of the Analytics manual of the OnPremise portal (portal_stream/analytics). p is the page state.

const anAside = (item, p) => appAside('Analytics', 'analytics', item, asideOpts(p));
const AN_FILTERS = ['zone', 'segment', 'corp', 'sites', 'period', 'history'];
const box250 = (id, svg) => `<div id="${id}" class="w-100 mg-b-10 cleaner-charts">${svg}</div>`;
const count = (rows, f) => rows.filter(f).length;

// --- Analytics > Collected vs. Analyzed (js/analytics/collected-analyzed) ---------------------------------
// p.link: the (sub)technique clicked; p.per: the month clicked; p.grid = { type, value }; p.tip: the point under the pointer
const caRows = (p, month = true) => EVENTS.filter(e => (!p.link || e.l === p.link) && (!month || !p.per || e.per === p.per));
const withPer = (p, t) => (p.per ? `${t} | ${p.per}` : t);
function chartLinks(p) {
  return comboSvg('chart-offline-service', { title: TJ('Offline links / Subtechnique'), ytitle: TJ('Links'), legend: false, inBar: true, cats: LINKS.map(l => l.name().toUpperCase()), op: i => (!p.link || LINKS[i].id === p.link ? 1 : 0.3),
    bars: [{ g: 'l', name: '', color: '#1E90FF', values: LINKS.map(l => count(ASSETS.map((a, i) => l.has(a, i)), Boolean)) }] });
}
function chartMonthly(p) {
  const rows = caRows(p, false), N = ST_NAMES(), at = st => MONTHS3.map(per => count(rows, e => e.per === per && e.st === st));
  return comboSvg('chart-collect', { title: TJ('Collected vs. Analyzed'), ytitle: TJ('Collections'), cats: MONTHS3, same: true, top: (g, i, t) => String(t), op: i => (!p.per || MONTHS3[i] === p.per ? 1 : 0.3),
    bars: Object.keys(N).map(st => ({ g: st === 'pending' ? 'c' : 'a', name: N[st], color: ST_COLORS[st], values: at(st) })),
    lines: [{ name: TJ('Total'), color: '#1E90FF', tcolor: '#5aa7f5', side: 'top', values: MONTHS3.map(per => count(rows, e => e.per === per)), fmt: String }] });
}
const CW = 1235;                                          // a col-9
function chartStages(p) {
  const rows = caRows(p), S = STAGES(), w = CW, h = 250, m = { l: 30, r: 14, t: 56, b: 14 }, pw = w - m.l - m.r, ph = h - m.t - m.b, y0 = h - m.b;
  const max = Math.max(1, ...rows.map(e => e.up + (e.an || 0) + (e.ap || 0))) * 1.05, step = pw / rows.length, bw = Math.max(2, step * 0.15);
  let s = chartOpen('chart-collect-stage', w, h) + chartText(12, 17, withPer(p, TJ('Collection stages')), { size: 12, anchor: 'start' }) + chartLegend(S.map(([, name, color]) => ({ name, color })), w, 34)[0];
  s += `<path d="M${m.l} ${m.t}V${y0}H${w - m.r}" fill="none" stroke="#fff" stroke-opacity=".7"/><text transform="translate(${m.l - 10} ${m.t + ph / 2}) rotate(-90)" text-anchor="middle" font-size="10" fill="${CH_FG}">${esc(TJ('Duration Time'))}</text>`;
  rows.forEach((e, i) => {
    const x = m.l + step * (i + 0.5);
    let base = 0;
    for (const [f, , color] of S) {
      if (e[f] == null) continue;
      const a = base / max * ph, b = (base + e[f]) / max * ph; base += e[f];
      s += `<rect data-seg="${f}-${i}" x="${(x - bw / 2).toFixed(1)}" y="${(y0 - b).toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(1, b - a).toFixed(1)}" fill="${color}"/><circle data-dot="${f}-${i}" cx="${x.toFixed(1)}" cy="${(y0 - b).toFixed(1)}" r="3.2" fill="${color}"/>`;
    }
  });
  return s + '</svg>';
}
// stageTimesDash.js: a mark per stage at its date; past the limit (hours) it turns yellow
const LIMIT = { up: 16, an: 72, ap: 24 };
const TL = () => [['co', TJ('Collection'), 'circle', '#0c70d4'], ['up', TJ('Upload'), 'star', '#854dee'], ['an', TJ('Analysis'), 'diamond', '#03ffc8'], ['ap', TJ('RDP approval'), 'square', '#043d00']];
const atStage = (e, f) => (f === 'co' ? e.t0 : f === 'up' ? e.t0 + e.up * HOUR * 1000 : e.an == null || (f === 'ap' && e.ap == null) ? null : e.t0 + (e.up + e.an + (f === 'ap' ? e.ap : 0)) * HOUR * 1000);
function chartTimeline(p) {
  const rows = caRows(p), S = TL(), w = CW, h = 250, m = { l: 30, r: 20, t: 56, b: 26 }, pw = w - m.l - m.r, ph = h - m.t - m.b, y0 = h - m.b;
  const all = rows.flatMap(e => S.map(([f]) => atStage(e, f)).filter(Boolean)), lo = Math.min(...all) - 864e5, hi = Math.max(...all) + 864e5, X = v => m.l + (v - lo) / (hi - lo) * pw;
  let s = chartOpen('chart-analytics-stage-times', w, h) + chartText(12, 17, withPer(p, TJ('Collection stages timeline')), { size: 12, anchor: 'start' }) + chartLegend(S.map(([, name, shape, color]) => ({ name, shape, color })), w, 34)[0];
  s += `<path d="M${m.l} ${m.t}V${y0}H${w - m.r}" fill="none" stroke="#fff" stroke-opacity=".7"/><text transform="translate(${m.l - 10} ${m.t + ph / 2}) rotate(-90)" text-anchor="middle" font-size="10" fill="${CH_FG}">${esc(TJ('Stages'))}</text>`;
  const span = (hi - lo) / 864e5, gap = span > 40 ? 14 : 2;
  for (let d = Math.ceil(lo / 864e5); d * 864e5 < hi; d += gap) s += chartText(X(d * 864e5), h - 9, new Date(d * 864e5).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }), { size: 10 });
  S.forEach(([f, , shape, color], k) => {
    const y = y0 - ph * (k + 0.5) / 4;
    rows.forEach((e, i) => { const v = atStage(e, f); if (v == null) return; s += `<g data-tl="${f}-${i}">${chartMark(shape, +X(v).toFixed(1), y, LIMIT[f] && e[f] > LIMIT[f] ? '#d69b00' : color, 4.4)}</g>`; });
  });
  return s + '</svg>';
}
// the hover label of a point (formatCollectionEventHover)
function eventTip(e, limit) {
  const a = ASSETS[e.a], rows = [['Site', SITE], ['Area', a.area], ['Sector', a.sector], ['Machine', a.machine], ['Asset', a.asset], ['Technique', linkName(e.l)], ['Period', e.per]].map(([k, v]) => `${TJ(k)}: ${v}`);
  return [...rows, '', ...STAGES().map(([f, name]) => `${name}: ${duration(e[f])}`), ...(limit ? [`${TJ('Alert limit')}: ${duration(limit)}`] : [])].map(t => esc(t) || '&nbsp;').join('<br>');
}
function caGrid(p) {
  const g = p.grid;
  if (!g) return '';
  const N = ST_NAMES(), AP = { approved: TJ('Approved'), pending: TJ('Pending') }, S = STAGES(), stage = g.type === 'stage';
  const list = caRows(p).filter(e => (stage ? e[g.value] != null : g.type === 'status' ? e.st === g.value : e.apr === g.value));
  let cols = [...LOC_HEAD(false), TJ('Technique'), ...(stage ? [TJ('Period')] : []), TJ('Analysis Status')], more;
  if (g.type === 'status') { cols = [...cols, ...['Collection Date', 'Analysis Date', 'Report Number', 'Report Status'].map(t => TJ(t))]; more = e => [stampOf(e.t0), e.an == null ? '-' : stampOf(atStage(e, 'an')), e.n || '-', AP[e.apr] || '-']; }
  else if (g.type === 'approval') { cols = [...cols, ...['Report Date', 'Report Number', 'Report approval'].map(t => TJ(t))]; more = e => [stampOf(atStage(e, 'an')), e.n, AP[e.apr]]; }
  else { cols = [...cols, ...S.map(x => x[1])]; more = e => S.map(([f]) => duration(e[f])); }
  const rows = list.map((e, i) => [...locCols(ASSETS[e.a], false), linkName(e.l), ...(stage ? [e.per] : []), N[e.st], ...more(e), gotoIcon(`go-${i}`, 'fa-chart-line')]);
  const f = [['site', T('Site')], ['area', T('Area')], ['sector', T('Sector')], ['machine', T('Machine')], ['asset', T('Asset')], ['service', T('Technique'), p.link && linkName(p.link)], ['period', T('Period'), p.per], ['status', T('Analysis Status'), g.type === 'status' && N[g.value]],
    stage ? ['stage', T('Collection stage'), S.find(x => x[0] === g.value)[1]] : ['approval', T('Report approval'), g.type === 'approval' && AP[g.value]]];
  return gridModal(p, { cid: 'collected-analyzed-grid-filters', fields: f.map(([k, label, v]) => [k, label, 4, v || '']), cols: [...cols, TJ('View')], rows });
}
function pageCollected(p) {
  const rows = caRows(p), N = ST_NAMES(), n = f => count(rows, f), done = n(e => e.st !== 'pending'), ok = n(e => e.apr === 'approved'), wait = n(e => e.apr === 'pending');
  const share = shareSvg('chart-analyzed-share', withPer(p, TJ('Collected vs. Analyzed')), ['normal', 'follow-up', 'intervention', 'pending'].map(st => [N[st], n(e => e.st === st), ST_COLORS[st]]), [`${done}/${rows.length}`, TJ('Analyzed')], { w: 405 });
  const appr = shareSvg('chart-report-approval', withPer(p, TJ('Intervention RDP approved vs. pending')), [[TJ('Approved'), ok, '#043D00'], [TJ('Pending'), wait, '#8E8E8E']], [`${ok}/${ok + wait}`, TJ('Approved')], { w: 405 });
  const by = [p.link && linkName(p.link).toUpperCase(), p.per].filter(Boolean).join(' - ') || TJ('All').toUpperCase();
  const content = `<div class="row row-xs pd-0 mg-0">
    <div id="filter-by-chart" class="divider-text w-100 SMQFont tx-12" style="font-family:'SMQ Font',sans-serif">${esc(T('FILTERED BY: '))}<span id="filter-by">${esc(by)}</span></div>
    ${chBox6('chart-offline-service', chartLinks(p))}${chBox6('chart-collect', chartMonthly(p))}
    <div class="col-md-9 pd-2-5 mg-0 mg-b-10 d-flex flex-column">${box250('chart-collect-stage', chartStages(p))}${box250('chart-analytics-stage-times', chartTimeline(p))}</div>
    <div class="col-md-3 pd-2-5 mg-0 mg-b-10 d-flex flex-column">${box250('chart-analyzed-share', share)}${box250('chart-report-approval', appr)}</div></div>`;
  const tip = p.tip ? tipOver(p.tip.sel.replaceAll('"', ''), `<div class="text-left" id="ev-tip" style="white-space:nowrap">${eventTip(caRows(p)[p.tip.i], p.tip.limit)}</div>`) : '';
  return page({ content, overlays: caGrid(p) + tip, download: p.download, modalOpen: !!p.grid, path: `/analytics/collected-analyzed${asideQ(p)}`, title: T('Collected vs. Analyzed'), asideApp: anAside('analytics-collected-analyzed', p), asideLeft: sideFilters({ hist: 2, ...p }, AN_FILTERS) });
}
const chBox6 = (id, svg) => `<div class="col-md-6 pd-2-5 mg-0 mg-b-10 ht-250 position-relative"><div id="${id}" class="mw-100 cleaner-charts">${svg}</div></div>`;

// --- Analytics > MTE Junction Box (js/analytics/mte-junction-box) -------------------------------------------
function jbGrid(p) {
  const g = p.grid;
  if (!g) return '';
  const N = JB_NAMES(), yes = b => (b ? '<i class="fa fa-check text-success"></i>' : '<i class="fa fa-times text-danger"></i>');
  const rows = JB.filter(r => r.per === g.per && r.st === g.st).map((r, i) => [...locCols(ASSETS[r.a]), r.per, N[r.st][0], yes(r.mte), r.mte || '-', yes(r.an), r.an || '-', gotoIcon(`go-${i}`, 'fa-chart-line')]);
  const cols = [...LOC_HEAD(), ...['Period', 'Status', 'MTE request', 'MTE request date', 'Analyst request', 'Analyst request date', 'View'].map(t => TJ(t))];
  const f = [['area', T('Area')], ['sector', T('Sector')], ['machine', T('Machine')], ['type', T('Asset Type')], ['asset', T('Asset')], ['period', T('Period'), g.per], ['status', T('Status'), N[g.st][0]]];
  return gridModal(p, { cid: 'mte-grid-filters', fields: f.map(([k, label, v]) => [k, label, 4, v || '']), cols, rows });
}
function pageJunction(p) {
  const N = JB_NAMES(), at = (per, st) => count(JB, r => r.per === per && r.st === st), tot = per => count(JB, r => r.per === per), line = (st, tcolor) => ({ name: `% ${N[st][0]}`, color: N[st][1], tcolor, values: PERIODS.map(per => 100 * at(per, st) / tot(per)), fmt: v => `${v.toFixed(2)}%` });
  const svg = comboSvg('chart-mte-junction-box', { w: 1650, title: TJ('MTE Junction Box'), ytitle: TJ('Asset'), y2title: TJ('Percent (%)'), cats: PERIODS, inBar: true, bars: Object.keys(N).map(st => ({ g: st, name: N[st][0], color: N[st][1], values: PERIODS.map(per => at(per, st)) })), lines: [line('collected', '#5aa7f5'), line('justified', '#C766FF')] });
  const content = `<div class="row row-xs pd-0 mg-0"><div class="col-md-12 pd-2-5 mg-0 mg-b-10 position-relative"><div id="chart-mte-junction-box" class="mw-100 ht-250 cleaner-charts">${svg}</div></div></div>`;
  return page({ content, overlays: jbGrid(p), download: p.download, modalOpen: !!p.grid, path: `/analytics/mte-junction-box${asideQ(p)}`, title: T('MTE Junction Box'), asideApp: anAside('analytics-mte-junction-box', p), asideLeft: sideFilters({ hist: 3, ...p }, AN_FILTERS) });
}

const PAGES = { collected: pageCollected, junction: pageJunction };
