// The pages of the Analyze manual: Treemap (analyze/status.html), Analyzer (analyze/analyzer.html,
// service 1) and its windows, the report (RDP), Prioritization, Status Asset (analyze/batch-status),
// Reports (pending), Assignment (analyze/assignment.html) and Results. p is the page state.

const anPage = o => page({ navRight: techDropdown(o.techOpen), ...o });

// the status colors of the treemap (treemapColorScale: 0 to 3 on one scale)
const ST = { 3: '#990000', 2: '#d79e00', 1: '#065d00', 0: '#808080' };
function stColor(v) {
  if (v === 0) return ST[0];
  if (v === 2.5) return '#b84f00';                  // halfway between alert and alarm
  return ST[v];
}
const ST_CLASS = { 3: 'color-status-alarm', 2.5: 'color-status-orange', 2: 'color-status-alert', 1: 'color-status-normal', 0: 'color-status-stopped' };

// --- the frame of Analyze ------------------------------------------------------------------------

// base.html: the Technique of the analysis, at the right of the header
const TECHS = () => ['Vibration', 'Temperature', 'Telemetry', 'Electric', 'Pressure', 'Ultrasound', 'Sensitive'].map(t => TJ(t));
function techDropdown(open) {
  const list = open ? `
    <div class="dropdown-menu show" id="tech-menu" aria-labelledby="dropdown-service" style="right:0;left:auto">${TECHS().map((t, k) =>
      `<a class="dropdown-item link-service${k === 0 ? ' active' : ''}" href="#" id="tech-${k}">${esc(t)}</a>`).join('')}
    </div>` : '';
  return `
            <div class="dropdown${open ? ' show' : ''}">
                <button class="btn btn-sm btn-secondary dropdown-toggle" type="button" id="dropdown-service" aria-expanded="${!!open}">${esc(TECH())}</button>${list}
            </div>`;
}

// --- Analyze > Treemap: the filters --------------------------------------------------------------

// the options of the aside filters (account/api/filters.py)
const HISTORY = () => ['Last 1 Hour', 'Last 3 Hours', 'Last 6 Hours', 'Last 10 hours', 'Last 12 Hours', 'Last 24 Hours', 'Last 2 Days', 'Last 3 Days', 'Last 7 Days', 'Last 15 Days', 'Last Month', 'Last 2 Months', 'Last 3 Months', 'Last 6 Months', 'Last 12 Months', 'Last 24 Months'].map(t => T(t));
const VIEW = () => [T('Online'), T('Offline'), T('Both')];
const PRE = () => [T('Asset Status'), T('AI Pre Analysis'), T('Follow-up')];
const LEVELS = () => [TJ('Select Treemap Level'), ...[2, 3, 4, 5].map(n => `${n} ${TJ('Levels')}`)];

// one select2 of the aside: o = { k (selected), list, ph (placeholder), multiple }
function filterS2(p, key, list, k, ph) {
  const opts = list.map((t, i) => ({ t, sel: i === k }));
  const open = p.open === key;
  return select2(`filter_${key}`, { options: opts, placeholder: ph, open, hi: open ? p.hi : null }, { cls: 'custom-select custom-select-sm custom-select-lg ht-base' });
}
function statusFilters(p) {
  const v = p.v;
  const li = (key, html) => `<li class="mg-t-5-f mx-wd-100" id="li-${key}">${html}</li>`;
  return asideFilters(`
    <form id="user-select-filters" name="user-select-filters" class="mx-wd-100p">
      ${li('zone', filterS2(p, 'zone', [], -1, TJ('All Zones')))}
      ${li('segment', filterS2(p, 'segment', [], -1, TJ('All Segments')))}
      ${li('corp', filterS2(p, 'corp', [CORP], 0, TJ('Select a Corporation')))}
      ${li('site', filterS2(p, 'site', [SITE, `${CORP} - PLANTA DEMO`], 0, TJ('Select a Site')))}
      ${li('history', filterS2(p, 'history', HISTORY(), v.history, ''))}
      ${li('device_type', filterS2(p, 'device_type', VIEW(), v.device_type, ''))}
      ${li('pre_analysis', filterS2(p, 'pre_analysis', PRE(), v.pre_analysis, ''))}
    </form>
    <li class="nav-item mg-t-5-f mx-wd-100p">
      <button id="apply-user-filters" type="button" class="btn btn-primary wd-100p btn-filter">${esc(T('Search'))}</button>
    </li>
    <div class="divider-text">${esc(T('Extras'))}</div>
    <li class="nav-item mg-t-5-f mx-wd-100p" id="li-level">${filterS2(p, 'level', LEVELS(), v.level, '')}</li>`);
}

// --- the indicators (createBarChart: Plotly's horizontal bars) --------------------------------------

// items from the bottom up: { label, value, color }

// Plotly's mode bar, shown while the mouse is over the chart: the camera downloads the picture
function modebar(p, id) {
  if (p.modebar !== id) return '';
  return `<div class="modebar-container" style="position:absolute;top:4px;right:6px;z-index:2"><a id="modebar-${id}" class="modebar-btn" title="Download plot as a png" style="display:inline-block;padding:3px 5px;color:#9aa3b5;font-size:14px"><i class="fa-solid fa-camera"></i></a></div>`;
}

function assetItems(mode) {
  const key = mode === 1 ? 'pa' : 'st';
  const n = v => ASSETS.filter(a => a[key] === v).length;
  const stopped = { label: T('Stopped') + '(N/A)', value: n(0), color: '#808080' };
  if (mode === 1) return [stopped,
    { label: T('Normal'), value: n(1), color: '#065d00' }, { label: T('Yellow'), value: n(2), color: '#d79e00' },
    { label: T('Orange'), value: n(2.5), color: '#fa8128' }, { label: T('Red'), value: n(3), color: '#990000' }];
  return [stopped, { label: T('Normal'), value: n(1), color: '#065d00' }, { label: T('Alert'), value: n(2), color: '#d79e00' }, { label: T('Alarm'), value: n(3), color: '#990000' }];
}
function deviceItems() {
  const live = ASSETS.filter(a => a.st !== 0);
  return [
    { label: TJ('Stopped') + '(N/A)', value: ASSETS.length - live.length, color: '#808080' },
    { label: TJ('Low Signal'), value: live.filter(a => a.signal < 10).length, color: '#fb8500' },
    { label: TJ('Low Battery'), value: live.filter(a => a.battery < 80).length, color: '#8203cc' },
  ];
}

// --- the treemap (Plotly's treemap, squarified) ---------------------------------------------------

// the tree of the plant: { id, label, kids, st } (st of a branch: its worst)
function plantTree(mode) {
  const key = mode === 1 ? 'pa' : 'st';
  let k = 0;
  const node = (id, label, kids) => ({ id, label, kids, st: Math.max(...kids.map(c => c.st)) });
  const kidsOf = [];
  const areas = PLANT.map(([area, sectors]) => node(area, area, sectors.map(([sector, machines]) =>
    node(`${area}/${sector}`, sector, machines.map(([machine, assets]) =>
      node(`${area}/${sector}/${machine}`, machine, assets.map(() => {
        const a = ASSETS[k++];
        return { id: a.id, label: a.asset, kids: [], st: a[key] };
      })))))));
  return node('root', SITE, areas);
}
// the treemap of p: p.level (null: all), p.v.pre_analysis (1: pre-analysis),
// p.zoom (the id clicked), p.tmHover (the id under the mouse)
function treemapSvg(p) {
  const W = 1380, H = 450, mode = p.v.pre_analysis;
  const tree = plantTree(mode);
  const find = (n, id) => (n.id === id ? n : n.kids.map(c => find(c, id)).find(Boolean));
  const top = p.zoom ? find(tree, p.zoom) : tree;
  const depth = p.v.level > 0 ? p.v.level + 1 : 6;       // option k: k + 1 levels, the root included
  let s = `<svg id="treemap-svg" viewBox="0 0 ${W} ${H}" width="100%" style="display:block;height:auto;aspect-ratio:${W} / ${H}" font-family="sans-serif">`;
  // the path bar of Plotly (the root, and the way to the node clicked)
  const path = p.zoom ? [SITE, ...p.zoom.split('/')].join(' / ') : SITE;
  s += `<text x="8" y="14" font-size="11" fill="#c8c8c8">${esc(path)}</text>`;
  const draw = (n, x, y, w, h, d) => {
    const leaf = !n.kids.length || d >= depth - 1;
    const hov = p.tmHover === n.id;
    s += `<rect data-node="${esc(n.id)}" x="${x + 1}" y="${y + 1}" width="${Math.max(0, w - 2)}" height="${Math.max(0, h - 2)}" rx="3" fill="${stColor(n.st)}" stroke="${hov ? '#fff' : '#1b2334'}" stroke-width="${hov ? 2 : 1}"/>`;
    if (leaf) {
      const words = n.label.length >= 20 ? n.label.split(' ') : [n.label];
      const fs = Math.min(11, Math.max(7, w / (Math.max(...words.map(t => t.length)) * 0.62)));
      if (h > 14 && w > 24) words.forEach((t, i) => {
        s += `<text x="${x + w / 2}" y="${y + h / 2 + (i - (words.length - 1) / 2) * (fs + 2) + fs / 3}" text-anchor="middle" font-size="${fs.toFixed(1)}" fill="#fff">${esc(t)}</text>`;
      });
      return;
    }
    const head = h > 40 ? 17 : 0;
    if (head) s += `<text x="${x + 6}" y="${y + 13}" font-size="11" fill="#fff">${esc(n.label)}</text>`;
    for (const r of squarify(n.kids, x + 3, y + head + 2, w - 6, h - head - 5)) draw(r.n, r.x, r.y, r.w, r.h, d + 1);
  };
  draw(top, 4, 22, W - 8, H - 26, 0);
  if (p.tmHover) {
    const n = find(tree, p.tmHover);
    if (n) s += `<g id="tm-tip"><rect x="${W - 260}" y="30" width="250" height="40" rx="3" fill="#1b2334" stroke="${stColor(n.st)}"/><text x="${W - 250}" y="47" font-size="12" fill="#fff">${esc(n.label)}</text><text x="${W - 250}" y="63" font-size="12" fill="#fff">${leaves(n)}</text></g>`;
  }
  return s + '</svg>';
}

// the buttons that addTreemapFullScreenButton puts on the treemap
// (the side and reload buttons show only in fullscreen: the :fullscreen rules
// of analyze.css, written inline here)
function treemapButtons(full) {
  const fs = full ? 'opacity:0.85;font-size:1.1rem;background:rgba(0,0,0,0.5);' : '';
  return `
    <button type="button" class="btn-fullscreen-treemap" id="btn-tm-full" title="${esc(TJ('Fullscreen (F)'))}" style="${fs}"><i class="fa fa-${full ? 'minimize' : 'maximize'}"></i></button>
    <button type="button" class="btn-sidebar-toggle-treemap" id="btn-tm-side" title="${esc(TJ('Hide Graphics (G)'))}" style="${fs}${full ? 'display:block;' : ''}"><i class="fa fa-chevron-left"></i></button>
    <button type="button" class="btn-reload-config-treemap" id="btn-tm-reload" title="${esc(TJ('Resume auto reload (P)'))}" style="${fs}${full ? 'display:flex;' : ''}"><i class="fa fa-play"></i><span class="treemap-reload-label">1 h</span></button>`;
}

// --- the grid (statusGrid.js: DataTables, scrollY 22vh, no paging) -----------------------------------

function gridRows(p) {
  const tree = plantTree(p.v.pre_analysis);
  let rows = ASSETS;
  if (p.zoom) {
    const ids = new Set(); const find = (n, inside) => { const on = inside || n.id === p.zoom; if (!n.kids.length && on) ids.add(n.id); n.kids.forEach(c => find(c, on)); };
    find(tree, false); rows = rows.filter(a => ids.has(a.id));
  }
  if (p.searchGo) { const q = p.searchGo.toLowerCase(); rows = rows.filter(a => [a.area, a.sector, a.machine, a.asset, a.device].join(' ').toLowerCase().includes(q)); }
  return rows;
}
function statusGrid(p) {
  const key = p.v.pre_analysis === 1 ? 'pa' : 'st';
  const cols = ['Area', 'Sector', 'Machine', 'Asset Type', 'Asset', 'Date', 'Device', 'Gateway', 'Battery', 'Signal', 'Temperature', 'Status', 'Analyzer'].map(t => ({ t: TJ(t) }));
  const rows = gridRows(p).map(a => [a.area, a.sector, a.machine, esc(L(...a.type)), a.asset, a.date, a.device, a.gw,
    a.st === 0 ? '-' : `${a.battery}%`, a.st === 0 ? '-' : `${a.signal}%`, a.st === 0 ? '-' : `${num(a.temp)} °C`,
    `<i class="fa-solid fa-circle ${ST_CLASS[a[key]]}"></i>`,
    `<a href="#" class="nav-link link-analyzer" id="lnk-${a.id}"><i class="link-analyzer fa-solid fa-chart-line tx-16"></i></a>`]);
  const t = DT_LANG[LANG];
  const table = dtTable('grid-monitor', cols, rows, { dom: 't', cls: 'table table-sm table-bordered table-hover tx-12 tx-center wd-100p-f' });
  const info = t.info.replace('_START_', rows.length ? 1 : 0).replace('_END_', rows.length).replace('_TOTAL_', rows.length);
  return `
<div class="row row-xs row-md mg-t-10">
  <div class="col col-12 col-md-12 col-lg-12" id="grid-box">
    <div class="d-flex justify-content-between align-items-center mg-b-5">
      <div class="dt-buttons btn-group flex-wrap"><button class="btn btn-secondary buttons-excel buttons-html5" id="grid-export" type="button"><span>Export</span></button></div>
      <div class="dataTables_wrapper"><div id="grid-monitor_filter" class="dataTables_filter"><label>${esc(t.search)}<input type="search" id="grid-search" class="form-control form-control-sm" value="${esc(p.search || '')}"></label></div></div>
    </div>
    <div class="dataTables_scrollBody" id="grid-scroll" style="max-height:22vh;overflow:auto">${table}</div>
    <div class="dataTables_info mg-t-5" role="status">${esc(info)}</div>
  </div>
</div>`;
}

function pageStatus(p) {
  const content = `
<div id="content-indicator" class="row row-xs row-md pd-0 treemap-fullscreen-container"${p.full ? ' style="position:fixed;inset:0;z-index:2000;margin:0;padding:10px;background:#141c2b;align-content:center"' : ''}>
  <div class="col col-12 col-sm-12 col-md-2 col-lg-2 col-sidebar">
    <div id="chart-status" class="mw-100 monitor-chart bd position-relative">${modebar(p, 'status')}${barsChart('status', TJ('Assets'), assetItems(p.v.pre_analysis), 250)}</div>
    <div id="chart-status-device" class="mw-100 monitor-chart-device bd mg-t-10 position-relative">${barsChart('device', TJ('Devices'), deviceItems(), 188)}</div>
  </div>
  <div class="col col-12 col-sm-12 col-md-10 col-lg-10 col-treemap">
    <div id="treemap" class="mw-100 monitor-chart bd position-relative treemap-chart">${treemapButtons(p.full)}${treemapSvg(p)}</div>
  </div>
</div>
${statusGrid(p)}`;
  return anPage({ content, path: `/analyze/status/1${asideQ(p)}`, title: T('Treemap'), asideApp: appAside('Analyze', 'analyze', 'analyze-status', asideOpts(p)), asideLeft: statusFilters(p), techOpen: p.techOpen });
}

// --- Analyze > Analyzer (analyze/analyzer.html, service 1) ------------------------------------------
// the timeline (analyzer/timeline.html), the charts (analyzer/charts.html:
// velocity X, Y, Z, each a tendency over a spectrum, js/analyze/charts), the
// aside (filters and tree), the options panel (analyzer/aside-right.html) and
// its windows. p: point (0, 1), tlHover, added (events saved in the examples),
// opt (the options panel), modal, choice, toast.

const fmt2 = v => num(v.toFixed(2));
function azEvents(p) {
  const ev = { measures: AZ_TL.measures, pre: [...AZ_TL.pre], notes: [...AZ_TL.notes], reports: AZ_TL.reports, adjust: [...AZ_TL.adjust] };
  for (const a of p.added || []) {
    if (a === 'normal') ev.pre.push([AZ_L, '#3e8914']);
    if (a === 'follow') ev.pre.push([AZ_L, '#ffd60a']);
    if (a === 'note') ev.notes.push(0.4);
    if (a === 'adjust') ev.adjust.push(0.45);
    if (a === 'report') ev.reports = [...ev.reports, [0.5, '#f21b3f']];
  }
  return ev;
}
// the hover labels of the timeline (timeline.py: create_text_*)
function azTip(k) {
  if (k === 'measures') return [AZ.date, `${T('Technique')}: ${TECH()}`, `${T('Device')}: ${AZ.sn}`, `${T('State')}: ${T('Linked')}`];
  if (k === 'notes') return [dateOf(AZ_TL.notes[1]), `${T('Technique')}: ${TECH()}`, `${T('Note')}: ${L('Folga na base do motor.', 'Loose motor base.')}`, `${T('User')}: ${USER.username}`];
  return [];
}

// a tendency of the velocity (ht-175): RMS with the alert and alarm limits
function azTendency(axis, { w = 547, h = 175, id } = {}) {
  const pts = azTrend(axis);
  const ymax = Math.max(AZ_LIMITS.alarm + 1, ...pts.map(q => q[1])) * 1.05;
  const yStep = ymax > 8 ? 2 : 1;
  return plotLines({
    w, h, id, fluid: true, m: { l: 45, r: 20, t: 18, b: 22 }, x0: AZ_TL.x0, x1: AZ_TL.x1, y0: 0, y1: ymax,
    xTicks: AZ_TL.ticks(), yTicks: Array.from({ length: Math.floor(ymax / yStep) + 1 }, (_, k) => ({ v: k * yStep, t: String(k * yStep) })),
    yTitle: '', series: [
      { pts: [[AZ_TL.x0, AZ_LIMITS.alert], [AZ_TL.x1, AZ_LIMITS.alert]], color: '#FFFF00', width: 1 },
      { pts: [[AZ_TL.x0, AZ_LIMITS.alarm], [AZ_TL.x1, AZ_LIMITS.alarm]], color: '#FF0000', width: 1 },
      { pts, color: '#1E90FF', width: 1.2, markers: true, r: 2 },
    ],
  }).replace('</svg>', `<g transform="translate(12 ${h / 2}) rotate(-90)">${svgText(0, 0, 'Amplitude(mm/s)', { size: 8 })}</g></svg>`);
}
// a spectrum (ht-250): the last measure; harm: the harmonics cursor (red marks)
function azSpectrumSvg(axis, { w = 547, h = 250, id, harm = false, title = true } = {}) {
  const pts = azSpectrum(axis);
  const ymax = Math.max(...pts.map(q => q[1])) * 1.1;
  const step = ymax > 4 ? 2 : ymax > 2 ? 1 : 0.5;
  const series = [{ pts, color: '#1E90FF', width: 1 }];
  let svg = plotLines({
    w, h, id, fluid: true, m: { l: 45, r: 20, t: 30, b: 45 }, x0: 0, x1: 1000, y0: 0, y1: ymax,
    xTicks: [0, 200, 400, 600, 800, 1000].map(v => ({ v, t: `${v} Hz` })),
    yTicks: Array.from({ length: Math.floor(ymax / step) + 1 }, (_, k) => ({ v: k * step, t: num(String(+(k * step).toFixed(1))) })),
    series,
  });
  const X = v => 45 + v / 1000 * (w - 65), Y = v => h - 45 - v / ymax * (h - 75);
  let extra = `<g transform="translate(12 ${(h - 15) / 2}) rotate(-90)">${svgText(0, 0, 'Amplitude (mm/s)', { size: 8 })}</g>`;
  if (title) extra += svgText(8, 12, AZ_SETUP(axis), { size: 11, anchor: 'start' });
  extra += `<line x1="${w * 0.6 - 40}" x2="${w * 0.6 - 10}" y1="${h - 10}" y2="${h - 10}" stroke="#1E90FF"/>` + svgText(w * 0.6 - 4, h - 10, AZ.date, { size: 11, anchor: 'start' });
  if (harm) for (let k = 1; k <= 10; k++) {
    const f = k * AZ_1X, a = pts[Math.round(f * 1.6)][1];
    extra += `<circle cx="${X(f).toFixed(1)}" cy="${Y(a).toFixed(1)}" r="4" fill="red" class="harm-mark" id="harm-${k}"/>`;
  }
  return svg.replace('</svg>', extra + '</svg>');
}
function azCharts(p) {
  const col = axis => `
    <div class="col-12 col-sm-12 col-md-4 col-lg-4 pd-0">
        <div class="single-chart-tendency ht-175 col-12 pd-2-f position-relative"><div id="vel-t-${axis}" class="mw-100 cleaner-charts">${azTendency(axis)}</div></div>
        <div class="single-chart-specter ht-250 col-12 pd-2-f position-relative"><div id="vel-s-${axis}" class="specter mw-100 cleaner-charts">${azSpectrumSvg(axis)}<button id="button-vel-s-${axis}" class="position-absolute z-index-10 button-charts-spectrum">${esc(TJ('Details'))}</button></div></div>
    </div>`;
  return `<div id="charts-velocity" class="row row-sm row-md row-xs row-xxs mg-0 pd-0">${['X', 'Y', 'Z'].map(col).join('')}</div>`;
}

// the options panel's body (aside-right.html)
function azOptionsBody() {
  const div = t => `<div class="pd-y-2 mg-y-0"><div class="tx-sans tx-9 tx-uppercase tx-semibold tx-spacing-1 tx-color-03 divider-text mg-y-6">${esc(t)}</div></div>`;
  const b = (id, cls, t, col) => `<div class="col-md-${col} mg-b-10"><button id="${id}" type="button" class="btn ${cls} pd-x-0 wd-100p tx-13">${esc(t)}</button></div>`;
  return `${div(T('Images'))}
<div class="row row-xs mg-y-0"><div class="pd-y-2 wd-100p"><div id="carousel-image-equip" class="carousel slide"><div id="carousel-image-equip-content" class="carousel-inner"><div id="empty-img" class="wd-100p ht-150 d-flex justify-content-center align-items-center bd"><span>${esc(TJ('No Image'))}</span></div></div></div></div></div>
${div(T('Analysis'))}
<div class="row row-xs row-xxs" id="opt-analysis">${b('btn-normal', 'btn-success', T('Normal'), 4)}${b('btn-follow-up', 'btn-warning', T('Follow-up'), 4)}${b('btn-prepare-report', 'btn-danger', T('Report'), 4)}${b('btn-prepare-no-measure-report', 'btn-info', T('Report - No Measure'), 12)}${b('btn-notes', 'btn-primary', T('Notes'), 6)}${b('open-modal-fce', 'btn-primary', 'FCE', 6)}${b('btn-modal-tutor', 'btn-primary', T('Limits'), 12)}${b('btn-modal-cluster', 'btn-primary', T('Clusters'), 12)}${b('btn-analyze-tools', 'btn-primary', T('Analyze Tools'), 12)}${b('btn-trigger-measure', 'btn-primary', T('Trigger Measure'), 12)}</div>
<div class="pd-y-2" id="opt-closed">${div(T('Last Closed Reports'))}<div id="content-last-reports"><p class="tx-sans tx-color-03 text-center tx-11">${esc(TJ('No Reports!'))}</p></div></div>
<div class="pd-y-2" id="opt-open">${div(T('Last Reports'))}<div id="content-last-reports-opened" class="mt-1"><div class="badge-wrapper pointer"><div class="box-rdp d-flex align-items-center mg-b-5 h-100 border border-dark rounded"><div class="color-bars status-red"></div><div class="badge custom-badge-rdps">000123 - ${dateOf(AZ_TL.reports[0][0]).slice(0, 10)}</div><span class="icon-status"><i class="fa-solid fa-circle-question"></i></span></div></div></div></div>`;
}

// the windows of the analyzer
function azSearchModal(p) {
  const opts = ['Notes', 'Pre Analysis', 'Reports', 'Limit Adjustments'].map(t => T(t));
  const rows = p.found ? `<thead><tr><th>${esc(T('Date'))}</th><th>${esc(T('Note'))}</th><th>${esc(T('User'))}</th></tr></thead><tbody><tr id="found-0"><td>${dateOf(AZ_TL.notes[1])}</td><td>${esc(L('Folga na base do motor.', 'Loose motor base.'))}</td><td>${USER.username}</td></tr></tbody>` : '';
  return modal('modal-filter-timeline', { size: 'modal-xl', extra: '', title: esc(T('Filter Timeline')),
    body: `<div class="divider-text">${esc(T('Search'))}</div>
<section class="row">
  <div class="col-2" id="f-start"><label for="start-date">${esc(T('Start Date'))}</label><input id="start-date" class="form-control" type="date" value="2026-12-01"></div>
  <div class="col-2" id="f-end"><label for="end-date">${esc(T('End Date'))}</label><input id="end-date" class="form-control" type="date" value="2026-12-15"></div>
  <div class="col-3" id="f-type"><label>${esc(T('Event Type'))}</label>${nativeSelect('select-event-type', { options: opts, value: 0 })}</div>
  <div class="content-filter col-4" id="f-text"><label>${esc(T('Search Text'))}</label><input id="input-event-text" type="text" class="form-control" placeholder="Type the seach text..." value="${esc(p.searchText || '')}"></div>
  <div class="col-1 mg-t-30"><button id="filter-button" class="btn btn-sm btn-secondary w-100"><i class="fa-solid fa-magnifying-glass"></i></button></div>
</section>
<section id="section-found-list" class="mg-t-20 ht-300"><div class="divider-text">${esc(T('List Found'))}</div><div class="h-75 w-100 container-table-filter"><table id="table-timeline-filter" class="table table-hover table-bordered">${rows}</table></div></section>`,
    footer: `<button type="button" class="btn btn-secondary" id="search-close">${esc(T('Close'))}</button>` }).replace('<div class="modal-header">', '<div class="modal-header border-bottom-0 pd-b-0">');
}
function azFiltersModal() {
  const card = (id, t, sub, inner) => `<div class="col-6 mg-b-15" id="${id}"><div class="card border h-100"><div class="card-body"><h5 class="card-title">${esc(T(t))}</h5><h6 class="card-subtitle mb-2 text-muted">${esc(T(sub))}</h6>${inner}</div></div></div>`;
  const sw = (id, t) => `<div class="custom-switch"><input type="checkbox" class="custom-control-input" id="${id}"><label class="custom-control-label tx-12 truncate" for="${id}">${esc(T(t))}</label></div>`;
  return modal('filters-modal', { extra: '', title: esc(T('Filters')),
    body: `<div class="row">${card('fc-trig', 'Triggered Measures', 'Displays only measures that have been triggered', sw('measure-triggers', 'Triggered Measures'))}${card('fc-cluster', 'Cluster Measures', 'Filter Cluster Measures', '<div class="d-flex">' + select2('cluster-device-select', { options: [] }) + select2('cluster-select', { options: [] }) + '</div>')}${card('fc-load', 'Equipment Status', 'Filter On or Off Load Devices', sw('onOff', 'On / Off Load Devices'))}${card('fc-tag', 'Reference TAG', 'Filter Reference TAG', select2('tag-filter-select', { options: [] }))}${card('fc-conn', 'Connection Status', 'Filter by connection status', nativeSelect('device-connection-status', { options: [T('Both'), T('Online'), T('Offline')], value: 0 }))}</div>`,
    footer: '' }).replace(/<div class="modal-footer"><\/div>/, '');
}
function azDetailModal(p) {
  const axis = 'X';
  const cb = (k, key, t) => `<div class="col-md-3"><div class="custom-control custom-checkbox" id="cur-${key}"><input type="checkbox" class="custom-control-input combo-cursor-modal" id="modal-cursors-${key}"${p.harm && key === 'multiples' ? ' checked' : ''}><label class="custom-control-label tx-12" for="modal-cursors-${key}"><span class="hotkey-badge">${k}</span> ${esc(TJ(t))}</label></div></div>`;
  const pts = azSpectrum(axis);
  const rows = p.harm ? Array.from({ length: 6 }, (_, i) => { const f = (i + 1) * AZ_1X; return `<tr><td>${i + 1}x</td><td>${fmt2(f)}</td><td>${num(pts[Math.round(f * 1.6)][1].toFixed(3))}</td></tr>`; }).join('') : '';
  return modal('modal-detail', { size: 'modal-xl', extra: '', title: esc(AZ_SETUP(axis)),
    body: `<div class="container-fluid content-modal-charts">
  <div class="row row-sm row-xxs"><div class="col-12 ht-175 modal-chart-tendency" id="md-tendency">${azTendency(axis, { w: 1186 })}</div></div>
  <div class="row row-sm row-xxs">
    <div class="col-12 col-md-10 col-lg-10 modal-chart-specter" id="md-spectrum">${azSpectrumSvg(axis, { w: 988, h: 450, harm: p.harm, title: false })}</div>
    <div class="col-12 col-md-2 col-lg-2 modal-table-frequency ht-450 position-relative" id="md-table"><table id="table-frequency" class="table table-sm table-bordered tx-11 tx-center table-responsive"><thead><tr><th>Delta (Δ)</th><th>Freq. (Hz)</th><th>Amp. (mm/s)</th></tr></thead><tbody>${rows}</tbody></table></div>
  </div>
</div>
<div id="content-cursors" class="container-fluid"><div id="combo-cursors" class="modal-footer justify-content-center"><div class="combo-cursors-container-electrical row">${cb('M', 'multiples', 'Harmonics (multiples)')}${cb('P', 'peaks', 'Harmonics (peaks)')}${cb('T', 'estimated', 'Harmonics (estimated)')}${cb('K', 'bands', 'Side Bands')}${cb('C', 'waterfall', 'Waterfall')}${cb('B', 'bearing', 'Bearing')}${cb('X', 'add', 'Add Reference')}${cb('L', 'load', 'Load Reference')}</div></div></div>`,
    footer: '' }).replace(/<div class="modal-footer"><\/div>/, '');
}
function azNotesModal(p) {
  const r = (id, t, on) => `<div class="custom-control custom-radio"><input type="radio" id="${id}" name="customRadio" class="custom-control-input"${on ? ' checked' : ''}><label class="custom-control-label" for="${id}">${esc(T(t))}</label></div>`;
  return modal('modal-notes', { size: '', extra: '', title: esc(T('Notes')),
    body: `<div id="div-radios-notes" class="d-flex w-50 justify-content-start gap-15 mg-b-10">${r('radio-generic', 'Generic', true)}${r('radio-justified', 'Justification')}${r('radio-sensitive', 'Sensitive')}</div>
<div id="form-generic" class="form-group"><textarea id="input-generic" class="form-control" maxlength="500" placeholder="${esc(T('Write note...'))}">${esc(p.noteText || '')}</textarea></div>`,
    footer: `<button type="button" class="btn btn-secondary">${esc(T('Close'))}</button><button id="save-content" type="button" class="btn btn-primary">${esc(T('Save notes'))}</button>` });
}

function pageAnalyzer(p) {
  const ev = azEvents(p);
  const svg = timelineSvg({ x0: AZ_TL.x0, x1: AZ_TL.x1, ticks: AZ_TL.ticks(), ev, cursor: AZ_TL.measures.at(-1), hover: p.tlHover ? { ...p.tlHover, text: azTip(p.tlHover.k) } : null });
  const content = `
${analyzerTitle(AZ.path, AZ.points, AZ.points[p.point || 0])}
${timelineRow({ service: 1, svg, history: HISTORY_TL(1).indexOf(T('Last 3 Months')), device: `AXON HD - ${AZ.sn}`, sensor: AZ.points[p.point || 0], date: AZ.date })}
${azCharts(p)}`;
  const m = { search: azSearchModal, filters: azFiltersModal, detail: azDetailModal, notes: azNotesModal, tools: azToolsModal, cluster: azClusterModal, fce: azFceModal, limits: azLimitsModal, rdp: rdpModal }[p.modal];
  let overlays = analyzerRight({ open: p.opt, body: azOptionsBody() }) + (m ? m(p) : '');
  if (p.choice) overlays += choiceModal(esc(TJ(p.choice === 'normal' ? 'This action will set the asset status to normal. Do you wish to continue?' : 'Set analysis follow-up status?')));
  if (p.prompt) overlays += azPrompt(p);
  if (p.toast) overlays += toast({ note: TJ('Success'), saved: TJ('Pre-Analysis was saved.'), trigger: TJ('Request send'), fce: TJ('Success'), limits: TJ('Success'), rdp: TJ('Created') }[p.toast], p.toast === 'rdp' ? TJ('Your report has been generated successfully') : '', 'bg-success');
  const conv = n => ({ t: n.label, kids: n.kids.map(conv) });
  const tree = ftree({ t: SITE, kids: plantTree(0).kids.map(conv) }, { open: [SITE, AZ.area, AZ.sector, AZ.machine], active: AZ.asset });
  return anPage({
    content, overlays, modalOpen: !!(m || p.choice), path: '/analyze/1', title: T('Analyzer'),
    asideApp: appAside('Analyze', 'analyze', 'analyzer', { onlyActive: false, closed: !!p.menuClosed }),
    asideLeft: analyzerAsideLeft({ filtersOpen: !p.filtersClosed, tree }),
  });
}

// --- the windows of the options panel: History, Trigger Measure, Analyze Tools, Clusters, FCE, Limits

const AZ_DESC = () => AZ.path.join(' - ');
const azField = (cls, label, inner, id = '') => `<div class="${cls}"${id ? ` id="${id}"` : ''}><label class="d-block">${esc(label)}</label>${inner}</div>`;
const sel = (id, t) => `<select id="${id}" class="custom-select ht-base"><option>${esc(t)}</option></select>`;

// Trigger Measure: the browser's own prompt (window.prompt), then the toast
function azPrompt(p) {
  const host = HOST;
  return `<div id="sim-prompt" style="position:fixed;top:8px;left:50%;transform:translateX(-50%);width:448px;z-index:300000;background:#292a2d;color:#e8eaed;border-radius:8px;box-shadow:0 4px 18px rgba(0,0,0,.55);padding:20px 24px 18px;font-family:'Segoe UI',system-ui,sans-serif;font-size:13px">
  <div style="font-size:15px;margin-bottom:10px">${esc(L(`${host} diz`, `${host} says`))}</div>
  <div style="margin-bottom:14px">${esc(TJ('Enter the serial number of the gateway you want to trigger the measurement on. Current is: '))}[${AZ.gw}]</div>
  <div id="prompt-input" style="height:30px;border:2px solid #8ab4f8;border-radius:4px;padding:4px 8px;margin-bottom:18px">${esc(p.promptText || '')}</div>
  <div style="display:flex;justify-content:flex-end;gap:8px"><span id="prompt-ok" style="background:#8ab4f8;color:#202124;border-radius:16px;padding:6px 18px;font-weight:600">OK</span><span id="prompt-cancel" style="border:1px solid #5f6368;color:#8ab4f8;border-radius:16px;padding:6px 18px;font-weight:600">${esc(L('Cancelar', 'Cancel'))}</span></div>
</div>`;
}

// Analyze Tools (modal-analyze-tools.html; the Interest Frequency tab of common/interest.js)
function azToolsModal() {
  const tabs = ['Interest Frequency', 'Rotation Reference', 'Overlay'].map((t, i) => `<li class="nav-item"><a class="nav-link${i ? '' : ' active'}" id="tool-tab-${i}" href="#">${esc(T(t))}</a></li>`).join('');
  const inp = (label, id) => azField('form-group col-md-2 mb-2', label, `<input type="number" class="form-control" id="${id}" disabled>`);
  return modal('modal-analyze-tools', { size: 'modal-xl', extra: '', title: esc(T('Analyze Tools')),
    body: `<ul class="nav nav-tabs" id="tools-tab">${tabs}</ul>
<div class="tab-content bd bd-gray-300 bd-t-0 pd-20"><div class="container-fluid content-modal-charts">
  <div class="form-row">
    ${azField('col mb-2', TJ('Device - Point'), select2('fi-device', { options: [{ t: `${AZ.sn} - ${AZ.points[1]}`, sel: true }] }), 'fi-dev')}
    ${azField('col mb-2', TJ('Setup'), select2('fi-setup', { options: [{ t: AZ_SETUP('X'), sel: true }] }), 'fi-set')}
  </div>
  <div id="fi-spectrum" class="border rounded mb-3">${azSpectrumSvg('X', { w: 1060, h: 300, title: false })}</div>
  <div class="form-row align-items-center mb-2"><div class="col-auto"><div class="custom-control custom-checkbox"><input type="checkbox" class="custom-control-input" id="fi-order-toggle" disabled><label class="custom-control-label" for="fi-order-toggle">${esc(TJ('In Order'))}</label></div></div></div>
  <div class="form-row justify-content-between" id="fi-limits">
    ${azField('form-group col-md-2 mb-2', T('Name'), `<select class="form-control" id="limit-type"><option></option></select>`)}
    ${inp(TJ('Lower Frequency'), 'limit-fi')}${inp(TJ('Higher Frequency'), 'limit-fs')}${inp(TJ('Yellow Top'), 'limit-yellow-top')}${inp(TJ('Red Top'), 'limit-red-top')}
  </div>
</div></div>`, footer: '' }).replace(/<div class="modal-footer"><\/div>/, '');
}

// Clusters (modal-cluster.html, common/cluster.js)
function azClusterModal() {
  const rows = [[AZ.sn, 0, L('CARGA ALTA', 'HIGH LOAD')], [AZ.sn, 1, L('CARGA BAIXA', 'LOW LOAD')], [AZ.sn, 2, L('PARTIDA', 'START-UP')]]
    .map(([d, c, n], i) => [d, c, n, `<button type="button" class="btn btn-xs btn-outline-primary" id="cl-edit-${i}"><i class="fa-solid fa-pencil"></i></button>`]);
  const filt = (label, k) => azField('form-group col-xl-2', label, `<select data-sel="${k}" class="w-100 pd-5 filter-select form-control"><option></option></select>`);
  return modal('modal-cluster', { size: 'modal-xl', extra: '', title: esc(T('Clusters')),
    body: `<div class="container-fluid overflow-hidden"><h4 class="mt-3">${esc(T('Clusters'))}</h4>
<fieldset id="form-fieldset" class="form-fieldset bg-transparent d-flex flex-column mg-t-15"><legend class="text-secondary bg-transparent">${esc(T('Filters'))}</legend>
  <div class="row">${filt(T('Device'), 'device')}${filt('Cluster', 'cluster')}${filt(T('Name'), 'name')}</div>
  <div class="row d-flex justify-content-between align-items-center mg-0"><button id="btn-clear-filter" class="btn btn-xs btn-outline-secondary">${esc(T('Clear Filters'))}</button></div>
</fieldset>
<div id="cl-table">${dtTable('table-clusters', ['Device', 'Cluster', 'Name', TJ('Actions')].map(t => ({ t })), rows, { dom: 't', cls: 'table table-bordered w-100 tx-12 table-sm table-hover' })}</div></div>`,
    footer: '' }).replace(/<div class="modal-footer"><\/div>/, '');
}

// FCE (modals/modal-fce.html; the motor fields of common/informationAsset.js)
function azFceModal(p) {
  const v = p.fce || {};
  const tx = (cls, label, name, val = '') => azField(`form-group ${cls}`, TJ(label), `<input type="text" class="form-control" id="fce-${name}" value="${esc(val)}">`);
  return modal('modal-detail-info', { size: 'modal-xl', extra: 'modal-level-3', title: esc(AZ_DESC()),
    body: `<div class="container-fluid"><form id="form-asset-information"><div class="form-row pd-0 mg-0">
<div id="fields-dynamic" class="form-group col-md-12 pd-x-15-f bd">
  <div class="divider-text tx-normal">${esc(TJ('Motor'))}</div>
  <div class="row align-items-center"><div class="col"><div class="form-group form-row"><div class="col-md-4"><label class="d-block">${esc(TJ('Asset Size'))}</label><select class="custom-select"><option>${esc(TJ('Medium'))}</option></select></div></div></div>
    <div class="col-auto"><a class="btn btn-outline-primary btn-sm mr-2" id="fce-template">${esc(TJ('Template'))}&nbsp;&nbsp;<i class="fa-solid fa-circle-down fa-lg"></i></a><a class="btn btn-secondary btn-sm text-white" id="fce-import">${esc(TJ('Import'))}</a></div></div>
  <div class="form-group"><label class="d-block">${esc(TJ('Type'))}</label><select class="custom-select"><option>${esc(TJ('Asynchronous Induction Motor'))}</option></select></div>
  <div class="form-row form-group">${tx('col-md-6', 'Manufacturer', 'manufacturer', v.manufacturer ?? '')}${tx('col-md-6', 'Carcass', 'carcass', '160M')}</div>
  <div class="form-row form-group">${tx('col-md-4', 'Voltage (V)', 'voltage', '380')}${tx('col-md-4', 'Current (I)', 'current', '28')}${tx('col-md-4', 'Frequency (Hz)', 'frequency', '60')}</div>
  <div class="form-row form-group">${tx('col-md-4', 'Isolation Class', 'isolation', 'F')}${tx('col-md-4', 'Protection Degree', 'protection', 'IP55')}${tx('col-md-4', 'Efficiency (%)', 'efficiency', '92')}</div>
</div>
<div class="form-group col-md-12 pd-x-15-f bd" id="fce-attach"><div class="divider-text yx-normal">${esc(T('attachments'))}</div>
  <div class="form-group col-md-8"><span class="mb-1 d-block">${esc(T('Select up to three files to send as an attachment'))}</span>
  <div class="input-group mb-2"><div class="custom-file custom-file-fce"><input type="file" class="custom-file-input" id="fce-upload-file"><label class="custom-file-label" for="fce-upload-file">${esc(T('Choose files'))}</label></div></div></div>
</div></div></form></div>`,
    footer: `<button type="button" class="btn btn-secondary">${esc(T('Close'))}</button><button type="submit" class="btn btn-success" id="save-information">${esc(T('Save changes'))}</button>` });
}

// Limit Adjustment (modal-adjust-limit.html, js/analyze/adjustLimit.js): the
// trend with the limits, the heatmap of the last measures by setup and the
// Y / R table of the limits
const AZ_SETUPS = () => ['X', 'Y', 'Z'].flatMap(a => [[`VELOCIDADE - ${a}`, AZ_LIMITS.alert, AZ_LIMITS.alarm, { X: 1, Y: 0.72, Z: 0.45 }[a] * 6.3], [`ACELERAÇÃO - ${a}`, 2, 4, { X: 1, Y: 0.8, Z: 0.5 }[a] * 1.4]]);
function azLimitsModal(p) {
  const setups = AZ_SETUPS(), cols = 8, W = 860, rowH = 34, top = 25, left = 150;
  const H = top + setups.length * rowH + 50;
  const days = AZ_TL.measures.slice(-cols).map(x => dateOf(x).slice(5, 10));
  const color = r => (r < 0.75 ? `rgb(${Math.round(0 + r / 0.75 * 248)},${Math.round(102 + r / 0.75 * 153)},${Math.round(27 + r / 0.75 * 19)})` : `rgb(${Math.round(248 - (r - 0.75) / 0.25 * 72)},${Math.round(255 - (r - 0.75) / 0.25 * 253)},${Math.round(46 - (r - 0.75) / 0.25 * 44)})`);
  const cw = (W - left - 10) / cols;
  let hm = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block;background:${PLOT.bg}" font-family="${PLOT.font}">`;
  // Plotly draws the first setup at the bottom; the table (reversed) matches it
  setups.forEach(([name, y, r, last], i) => {
    const row = setups.length - 1 - i;
    const red = parseFloat(String((p.limits && p.limits[i]) ?? '').replace(',', '.')) || r;
    hm += svgText(left - 8, top + row * rowH + rowH / 2, name, { size: 12, anchor: 'end' });
    for (let c = 0; c < cols; c++) {
      const v = +(last * (0.55 + 0.45 * (c / (cols - 1)) ** 2) * (1 + 0.04 * rnd(i * 9 + c))).toFixed(2);
      const ratio = Math.max(0, Math.min(1, v / red));
      hm += `<rect x="${left + c * cw}" y="${top + row * rowH}" width="${cw - 1}" height="${rowH - 1}" fill="${color(ratio)}"/>` + svgText(left + c * cw + cw / 2, top + row * rowH + rowH / 2, num(v.toFixed(2)), { size: 11, color: ratio > 0.5 && ratio < 0.9 ? '#000' : '#fff' });
    }
  });
  days.forEach((d, c) => { hm += `<g transform="translate(${left + c * cw + cw / 2} ${top + setups.length * rowH + 18}) rotate(-30)">${svgText(0, 0, d, { size: 11 })}</g>`; });
  hm += '</svg>';
  const rows = setups.map(([name, y, r], i) => `<tr class="limit-control" id="lim-row-${i}" style="height:${rowH}px"><td><input type="text" class="form-control limit-control-yellow" value="${num(String(y))}"></td><td><input type="text" class="form-control limit-control-red" id="lim-red-${i}" value="${esc((p.limits && p.limits[i]) ?? num(String(r)))}"></td></tr>`).reverse().join('');
  return modal('modal-adjust-limit', { size: 'modal-xl', extra: '', title: esc(T('Limit Adjustment')),
    body: `<div class="container-fluid content-modal-adjust-limit">
  <div class="row"><div class="col" id="lm-history"><label class="mg-b-5">${esc(T('History'))}</label>${select2('select-history-adjust-limit', { options: [{ t: T('Last 3 Months'), sel: true }] })}</div>
  <div class="col" id="lm-point"><label class="mg-b-5">${esc(T('Device - Point'))}</label>${select2('select-device-adjust-limit', { options: [{ t: `${AZ.sn} - ${AZ.points[1]}`, sel: true }] })}</div></div>
  <div id="tendency-fields" class="row"><div id="tendency" class="col col-12">${azTendency('X', { w: 1080, h: 200 })}</div></div>
  <div class="heatmap-scroll scroll-thin"><div class="heatmap-content"><div class="row">
    <div id="heatmap" class="col col-lg-10 col-6">${hm}</div>
    <div class="col col-lg-2 col-6" id="lm-table"><table class="limits-table" style="margin-top:${top - 22}px"><tr><th title="${esc(T('Yellow'))}">${esc(T('Y'))}</th><th title="${esc(T('Red'))}">${esc(T('R'))}</th></tr><tbody class="table-content">${rows}</tbody></table>
      <div class="d-flex justify-content-end mg-t-10"><button id="ia-adjust" class="btnLimit btn btn-secondary mr-2" title="${esc(T('Automatic Adjustment'))}"><i class="fa-solid fa-sliders"></i></button><button id="save-limit" class="btnLimit btn btn-success">${esc(T('Save Limits'))}</button></div>
    </div>
  </div></div></div>
</div>`, footer: '' }).replace(/<div class="modal-footer"><\/div>/, '');
}

// --- Report (RDP): report/modal-report-form.html with form-main.html, in the
// create mode (reportFormModal.js), and the rows of report/manage/common.js
const RDP_CAT = () => { const c = CATS(); return [...c[0].g.map(g => `${c[0].t} - ${g}`), ...c[1].g.map(g => `${c[1].t} - ${g}`)]; };
const RDP_MODE = () => [L('Desbalanceamento do rotor', 'Rotor unbalance'), L('Acúmulo de sujeira', 'Dirt build-up')];
const RDP_ACT = () => [L('Balancear o rotor', 'Balance the rotor'), L('Limpar o rotor', 'Clean the rotor'), L('Verificar a fixação', 'Check the fastening')];
const RDP_TIME = () => ['---------', T('Immediate'), T('1 Week'), T('2 Weeks'), T('3 Weeks'), T('4 Weeks'), T('Custom')];
function rdpModal(p) {
  const r = p.rdp || {};
  const s2 = (id, key, opts, k) => select2(id, { options: opts.map((t, i) => ({ t, sel: i === k })), open: r.open === key, hi: r.hi }, { cls: 'select form-control select2' });
  const gi = (cls, label, inner, id = '') => `<div class="col ${cls} d-flex flex-column mb-3"${id ? ` id="${id}"` : ''}><label>${esc(label)}</label>${inner}</div>`;
  const dis = v => `<input disabled class="form-control general-info" value="${esc(v)}">`;
  const btn = (type, bg, icon, id = '', hide = false) => `<button type="button" data-type="${type}" class="${hide ? 'd-none' : ''} btn-${bg} btn d-flex align-items-center justify-content-center mr-2"${id ? ` id="${id}"` : ''}><i class="fa-solid fa-${icon}"></i></button>`;
  const header = (id, t, open = true) => `<div class="accordion-header" id="${id}"><h5 class="mb-0 p-1"><button class="btn btn-block text-left d-flex justify-content-between align-items-center" type="button"><span>${esc(T(t))}</span><i class="fa-solid fa-chevron-${open ? 'up' : 'down'} fa-xs icon-accordion"></i></button></h5></div>`;
  const ev = r.ev ? `<li class="row pd-0 mg-0" data-size="1"><div class="row col-12 mg-0 evidence-card mb-1 overflow-hidden" id="rdp-ev-card"><div class="col-11 pd-0 mg-0"><div class="chart-card chart-card-common">${azSpectrumSvg('X', { w: 900, h: 250 })}</div></div><div class="col-1 mt-3"><button title="${esc(TJ('Click for change'))}" type="button" data-type="edit" class="btn-purple btn mb-1 d-flex align-items-center justify-content-center" id="rdp-ev-edit"><i class="fa-solid fa-palette"></i></button><button disabled type="button" data-type="toggle" class="btn-light btn mb-1 d-flex align-items-center justify-content-center"><i class="fa-solid fa-image"></i></button><button type="button" data-type="del" class="btn-danger btn d-flex align-items-center justify-content-center mb-2"><i class="fa-solid fa-xmark"></i></button></div></div></li>` : '';
  const tip = (kind, label, custom, opts, k) => `<li class="suggested-row mb-4" id="rdp-${kind}"><div class="row mb-2"><div class="col d-flex flex-column"><label>${esc(TJ(label))}</label>${s2(`rdp-${kind}-sel`, kind, opts, k)}</div><div class="col-auto d-flex align-items-end">${btn('add', 'success', 'plus', `rdp-${kind}-add`)}${btn('edit', 'primary', 'pen-to-square', '', true)}${btn('del', 'danger', 'xmark')}</div></div><div class="row mb-3"><div class="col d-flex flex-column d-none"><label>${esc(TJ(custom))}</label><textarea class="form-control"></textarea></div></div></li>`;
  const body = `<form class="accordion" id="form-report">
<section class="card">${header('generalDataHeader', 'General Information')}
  <div class="accordion-container collapse show"><ul class="card-body accordion-body container" id="general-info"><li class="row mb-3">
    ${gi('col-12', T('Location'), dis(AZ.path.slice(0, -1).join(' - ')))}
    ${gi('col-3', T('Asset'), dis(AZ.asset))}
    ${gi('col-3', T('Reference Technique'), `<select class="select form-control general-info"><option>${esc(TECH())}</option></select>`)}
    ${gi('', T('Device Type'), `<select class="select form-control general-info" disabled><option>Online</option></select>`)}
    ${gi('col-6', T('Verified by'), dis(USER.username))}
    ${gi('col-3', T('Report Type'), `<select class="form-control general-info"><option>${esc(T('Intervention'))}</option></select>`)}
    ${gi('col-3', T('Measure'), dis(AZ.date))}
    ${gi('col-3', T('Entry'), dis('2026-12-15 09:41'))}
    ${gi('col-3', T('Photos'), `<button class="btn btn-primary" type="button"><i class="fa-solid fa-camera"></i></button>`)}
  </li></ul></div>
</section>
<section class="card">${header('evidenceDefectsHeader', 'Defects detected and evidences')}
  <div class="accordion-container collapse show"><ul class="card-body accordion-body" id="evidence-defects"><li class="container-defect-evidence mb-4"><div class="defect-evidence-row border-row mb-3">
    <div><h5 class="h5">${esc(TJ('Defect'))}</h5><div class="row mb-3 container-defect" id="rdp-defect">
      <div class="col d-flex flex-column" id="rdp-cat"><label>${esc(TJ('Categories - Groups'))}</label>${s2('rdp-cat-sel', 'cat', RDP_CAT(), r.cat)}</div>
      <div class="col d-flex flex-column" id="rdp-mode"><label>${esc(TJ('Modes'))}</label>${s2('rdp-mode-sel', 'mode', r.cat != null ? RDP_MODE() : [], r.mode)}</div>
      <div class="col-auto d-flex align-items-end">${btn('edit', 'primary', 'pen-to-square', '', true)}${btn('del', 'danger', 'xmark')}</div>
    </div></div>
    <div class="accordion"><div class="container-evidence p-2${r.ev ? '' : ' field-empty'}" id="rdp-evidence"><div class="title-evidence"><h5 class="h5"><button class="btn btn-block text-left d-flex justify-content-between align-items-center" type="button"><span>${esc(TJ('Evidence Plural'))}</span><i class="fa-solid fa-chevron-up fa-xs icon-accordion"></i></button></h5></div><div class="accordion-container collapse show"><ul class="list-evidence">${ev}</ul></div></div>
    <div class="mb-2 mt-3"><button type="button" name="evidence" class="btn-success btn d-flex align-items-center justify-content-center" id="rdp-add-ev">${esc(TJ('Add Evidence'))}</button></div></div>
  </div><div class="d-flex justify-content-center align-items-center">${btn('add', 'success', 'plus', 'rdp-add-defect')}</div></li></ul></div>
</section>
<section class="card">${header('recommendationsHeader', 'Recommendations')}
  <div class="accordion-container collapse show"><div class="accordion-body row mr-1 ml-1" id="recommendations">
    <ul class="card-body col-12"><ul id="suggestedActions" class="mb-5 border-row"><h5 class="h5">${esc(T('Suggested actions'))}</h5>${tip('action', 'Action', 'Custom Action', RDP_ACT(), r.action)}</ul>
    <ul id="suggestedTests" class="border-row"><h5 class="h5">${esc(T('Complementary Tests'))}</h5>${tip('test', 'Test', 'Custom Test', [], null)}</ul></ul>
    <ul class="card-body col-12" id="suggestedOthers"><div class="border-row"><h5 class="h5">${esc(T('Others'))}</h5>
      <li class="row mb-3 suggested-row"><div class="col col-12 d-flex flex-column" id="rdp-time"><label>${esc(T('Action Time'))}</label>${nativeSelect('action_time', { options: RDP_TIME(), value: p.v?.action_time ?? 0, open: p.open === 'action_time', hi: p.hi }).replace('class="custom-select"', 'class="form-control"')}</div></li>
      <li class="row mb-3 suggested-row"><div class="col col-12" id="rdp-note"><label>${esc(T('Note'))}</label><textarea id="rdp-note-text" class="form-control">${esc(r.note || '')}</textarea></div></li>
    </div></ul>
  </div></div>
</section>
<section class="mt-3 mb-5 d-flex justify-content-end"><button class="btn btn-secondary mr-2" id="btn-preview" type="button">${esc(T('Preview'))}</button><button class="btn btn-success" id="btn-create-report" type="button">${esc(T('Save'))}</button></section>
</form>`;
  return modal('modal-report-form', { size: 'modal-xl', extra: '', title: esc(TJ('Create Report')), body, footer: '' }).replace(/<div class="modal-footer"><\/div>/, '');
}

// --- Prioritization (analyze/prioritization.html), Reports (analyze/pending.html) and
// Results (analyze/results.html): cards of the "airport" list (js/analyze/*/cardList.js),
// their Plotly dashboards, the Filters accordion (filters/chainedFilters.js)

const GUT_CLASS = g => (g >= 80 ? 'color-border-critical' : g >= 60 ? 'color-border-danger' : g >= 40 ? 'color-border-alert' : g >= 20 ? 'color-border-warning' : 'color-border-info');
// common/accordion.html
function chainFilters(keys) {
  const label = { corporation: TJ('Corporation'), site: TJ('Site'), area: TJ('Area'), sector: TJ('Sector'), machine: TJ('Machine'), asset: TJ('Asset'), status: 'GUT', criticality: TJ('Criticality'), technique: TJ('Reference Technique'), defects: TJ('Defects'), number: TJ('No. Report'), time: TJ('Last Analysis'), emissionDate: TJ('Emission Date'), date: TJ('Approval Period'), openRdp: TJ('Open RDP') };
  const rows = [];
  for (let i = 0; i < keys.length; i += 3) rows.push(keys.slice(i, i + 3));
  return rows.map(r => `<div class="row">${r.map(k => `<div class="form-group col-md-${Math.floor(12 / r.length)}" id="cf-${k}"><label class="d-block">${esc(label[k])}</label>${select2(`cf-${k}-sel`, { options: [] }, { multiple: true, cls: 'w-100 filter-select' })}</div>`).join('')}</div>`).join('')
    + `<div class="row"><div class="col-md-12 d-flex justify-content-end align-items-center"><button id="btn-clear-filter" class="btn btn-xs btn-outline-secondary">${esc(TJ('Clear Filters'))}</button></div></div>`;
}
const sortHead = (id, cls, t) => `<span id="header-${id}" class="list-header-span airport-card-text-color${cls ? ' ' + cls : ''}">${esc(t)} <i class="sort-icon"></i></span>`;
const defectIcons = (r, i) => r.d.map(([c], k) => `<i class="fa-solid ${CATS()[c].icon} card-icon pointer" id="def-${i}-${k}"></i>`).join('');
const defectTip = r => r.d.map(([c, g]) => `<span class='font-weight-bold text-warning'>${esc(CATS()[c].t)}</span><br><span class='font-weight-bold text-white'>${esc(TJ('Group'))}: </span><span class='text-light'>${esc(CATS()[c].g[g])}</span><br>`).join('');
const cardsTree = () => { const conv = n => ({ t: n.label, kids: n.kids.map(conv) }); return ftree({ t: SITE, kids: plantTree(0).kids.map(conv) }, { open: [SITE] }); };
const AF = {
  head: () => [['zone', '', TJ('All Zones')], ['segment', '', TJ('All Segments')], ['corp', CORP, ''], ['site', SITE, '']],
  tail: () => [['area', '', TJ('All Areas')], ['sector', '', TJ('All Sectors')]],
};
function cardsPage(p, { content, overlays = '', path, title, item, filters, modalOpen = false }) {
  return anPage({
    content, overlays, modalOpen, path, title,
    asideApp: appAside('Analyze', 'analyze', item, { onlyActive: false, closed: !!p.menuClosed }),
    asideLeft: analyzerAsideLeft({ filtersOpen: !p.filtersClosed, tree: cardsTree(), treeOpen: !!p.treeOpen, filters: [...AF.head(), ...filters, ...AF.tail()] }),
  });
}

// ---- Prioritization
function pagePrio(p) {
  const rows = PRIO.map(r => ({ ...r, as: asset(r.a) }));
  const gutBins = [[80, 100], [60, 79], [40, 59], [20, 39], [0, 19]];
  const gutLabels = [TJ('Very High'), TJ('High'), TJ('Moderate'), TJ('Low'), TJ('Very Low')];
  const gutColors = ['#FF0000', '#FF3232', '#FF6464', '#FF9696', '#FFC8C8'];
  const dash = `<div id="dashboard" class="row w-100 mg-0 pd-0">
    <div class="col-4 mg-0 pd-0 p-1"><div id="status-bars" class="h-150">${vbarsSvg('status-bars', TJ('Priority (%) / Pre Analysis'), TJ('Pre Analysis'), gutBins.map(([a, b], i) => ({ label: gutLabels[i], parts: [[rows.filter(r => r.gut >= a && r.gut <= b).length, gutColors[i]]] })))}</div></div>
    <div class="col-4 mg-0 pd-0 p-1"><div id="status-pa-bars" class="h-150">${vbarsSvg('status-pa-bars', TJ('Status / Pre Analysis'), TJ('Pre Analysis'), [{ label: TJ('Red'), parts: [[rows.filter(r => r.red).length, '#990000']] }, { label: TJ('Orange'), parts: [[rows.filter(r => !r.red).length, '#fa8128']] }])}</div></div>
    <div class="col-4 mg-0 pd-0 p-1"><div id="service-bars" class="h-150">${vbarsSvg('service-bars', TJ('Technique / Pre Analysis'), TJ('Pre Analysis'), [{ label: `${TECH().toLowerCase()} hEuZm`, parts: [[rows.length, '#0068FA']] }], { font: "'SMQ Font', sans-serif" })}</div></div>
  </div>`;
  const head = `<div class="w-100 pre-prioritization-header" id="prio-head">${sortHead('date', '', T('Measure Date'))}${sortHead('site', '', `${T('Corporation')} - ${T('Site')}`)}${sortHead('local', '', T('Asset No Singular'))}${sortHead('criticality', '', T('Criticality'))}${sortHead('defect', '', T('Defect'))}${sortHead('time', '', T('Last Analysis'))}${sortHead('service', '', T('Technique'))}${sortHead('status-pa', '', T('Status'))}<span id="header-analyzer" class="list-header-span airport-card-text-color">${esc(T('Analyzer'))}</span></div>`;
  const cards = rows.map((r, i) => `<li id="prio-${i}" class="airport-card shadow w-100 mx-1 pre-prioritization-card ${GUT_CLASS(r.gut)}${r.last !== '-' ? ' card-border-highlight' : ''}">
    <span class="airport-card-text-color text-center">${r.as.date}</span>
    <span class="airport-card-text-color text-center">${esc(SITE)}</span>
    <span class="airport-card-text-color pointer text-center" id="prio-asset-${i}">${esc(r.as.asset)}</span>
    <span class="card-text-strong text-center">${r.crit}</span>
    <div class="pointer airport-card-text-color text-center" id="prio-def-${i}">${esc(CATS()[r.c].g[r.g])}</div>
    <div class="airport-card-text-color text-center">${r.last === '-' ? '-' : r.last + ' UTC'}</div>
    <div class="${r.rdp ? 'text-danger rdp-link' : 'airport-card-text-color'} pointer text-center SMQFont tx-18" id="prio-svc-${i}">hEuZm</div>
    <div class="text-center"><i class="fa-solid fa-circle disable-hover ${r.red ? 'color-status-alarm' : 'color-status-orange'}"></i></div>
    <div class="airport-card-text-color text-center"><i class="fa-solid fa-chart-line card-icon pointer card-btn" id="prio-az-${i}"></i></div>
  </li>`).join('');
  const content = `<section id="priorization-main" class="w-100">
  ${accordion('priorization-dashboard', T('dashboards'), dash, { fid: 'accordion-dashboard', open: !p.dashClosed, bodyClass: 'dashboard-accordion__body' })}
  <div class="container pd-x-0 pd-lg-x-10 pd-xl-x-0 my-2"><div class="grid-content">
    ${accordion('priorization-main-filters', T('Filters'), chainFilters(['corporation', 'site', 'area', 'sector', 'machine', 'asset', 'status', 'criticality', 'technique', 'defects', 'time', 'openRdp']), { border: true, open: !!p.cfOpen, bodyClass: 'filter-accordion__body' })}
    ${head}
    <ul id="cards-list">${cards}</ul>
  </div></div>
</section>`;
  let overlays = '';
  if (p.tip) {
    const i = p.tip.i, r = rows[i];
    overlays = tipOver(`#prio-${p.tip.k}-${i}`, { asset: `<span class='font-weight-bold text-white'>${esc(locOf(r.as))}</span>`, def: `<span class='font-weight-bold text-warning'>${esc(CATS()[r.c].t)}</span>`, svc: `<div class='text-left px-1 py-1'><div class='font-weight-bold text-center text-danger'>${esc(TECH())}</div><div class='text-center font-weight-bold text-danger mb-1'>RDP #${r.rdp}</div><hr class='border-secondary my-1'><div><span class='font-weight-bold text-white'>${esc(TJ('Location'))}:</span> <span class='tx-11 text-muted'>${esc(locOf(r.as))}</span></div></div>` }[p.tip.k]);
  }
  return cardsPage(p, { content, overlays, path: '/analyze/prioritization', title: T('Pre Analysis Prioritization'), item: 'pre-prioritization', filters: [['history', T('Last Month'), ''], ['device_type', T('Online'), ''], ['tree_status', T('All Pre Analysis'), '']] });
}

// ---- Reports (pending): the cards, the actions menu, the preview and its status buttons
const REP_ST = { 3: ['fa-circle-question', 'text-info', 'approval-border-pending'], 4: ['fa-file-signature', 'text-request-changes', 'approval-border-request-changes'] };
const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
function previewPaper(r) {
  const a = asset(r.a), c = CATS()[r.d[0][0]];
  return `<div class="preview-page bg-white text-dark p-4 mb-3" style="font-size:12px">
    <div class="d-flex justify-content-between align-items-center border-bottom pb-2 mb-3"><b style="font-size:18px">SEMEQ</b><span>${esc(TJ('No. Report'))} ${r.n}</span></div>
    <div class="mb-1"><b>${esc(T('Location'))}:</b> ${esc([SITE, a.area, a.sector, a.machine].join(' - '))}</div>
    <div class="mb-1"><b>${esc(T('Asset'))}:</b> ${esc(a.asset)}</div>
    <div class="mb-3"><b>${esc(T('Verified by'))}:</b> ${esc(USER.username)}</div>
    <div class="mb-1"><b>${esc(TJ('Defect'))}:</b> ${esc(c.t)} - ${esc(c.g[r.d[0][1]])}</div>
    <div class="my-2" style="height:130px;background:#141c2b;border-radius:4px;padding:4px;overflow:hidden">${azSpectrumSvg('X', { w: 900, h: 150 })}</div>
    <div class="mb-1"><b>${esc(T('Suggested actions'))}:</b> ${esc(RDP_ACT()[0])}</div>
    <div><b>${esc(T('Action Time'))}:</b> ${esc(T('2 Weeks'))}</div>
  </div>`;
}
function pendingPreview(p) {
  const r = PENDING[p.prev], mode = p.mode;           // mode: null, 'disapprove', 'changes'
  const reasons = [T('Select the reason'), T('Defect Inconsistency'), T('Deadline Inconsistency'), T('Operating Condition'), T('External Request'), T('There is already an open report')];
  const body = `<div class="preview-container${mode === 'disapprove' ? ' preview-container-smallest' : mode ? ' preview-container-small' : ''}"><div class="preview-list p-3 d-flex flex-column" id="prev-list">${previewPaper(r)}</div></div>
    <div class="mt-3 info${mode ? '' : ' d-none'}" id="prev-info">${esc(TJ(mode === 'disapprove' ? 'You are disapproving this report. This process is final and cannot be changed afterward. Please clarify the motive for disapproval.' : 'You are requesting changes to this report. Please clarify what needs to be added, removed, or changed.'))}</div>
    ${nativeSelect('key-comment', { options: reasons, value: p.v['key-comment'] ?? 0, open: p.open === 'key-comment', hi: p.hi }).replace('class="custom-select"', `name="key-comment" class="form-control${mode === 'disapprove' ? '' : ' d-none'}${mode === 'disapprove' && !p.v['key-comment'] ? ' field-empty' : ''}"`)}
    <textarea name="comment" id="prev-comment" class="mt-1 form-control${mode ? '' : ' d-none'}${mode === 'changes' && !p.comment ? ' field-empty' : ''}" placeholder="${esc(T('Leave a comment justifying the status change'))}">${esc(p.comment || '')}</textarea>`;
  const footer = `<button type="button" class="btn btn-secondary btn-back${mode ? '' : ' d-none'}" id="prev-back">${esc(T('Back'))}</button>
    <button type="button" class="btn bg-request-changes btn-status${mode ? ' d-none' : ''}" id="prev-changes">${esc(T('Request Changes'))}</button>
    <button type="button" class="btn bg-disapprove btn-status${mode ? ' d-none' : ''}" id="prev-disapprove">${esc(T('Disapprove'))}</button>
    <button type="button" class="btn bg-approve btn-status${mode ? ' d-none' : ''}" id="prev-approve">${esc(T('Approve'))}</button>
    <button type="button" class="btn btn-primary btn-save${mode ? '' : ' d-none'}" id="prev-save">${esc(T('Save'))}</button>`;
  return modal('modal-preview', { size: 'modal-xl', title: esc(T('Preview')), body, footer });
}
function approveChoice(p) {
  return `<div id="live-choice" class="modal fade show" tabindex="-1" style="display: block;"><div class="modal-dialog modal-dialog-centered"><div class="modal-content"><div class="modal-body">
    <p class="tx-18 mg-b-10">${esc(TJ('Are you sure you want to approve this report? This action cannot be undone'))}</p>
    <div><fieldset class="form-fieldset pd-10 mg-b-10"><legend class="text-secondary bg-transparent text-bold">${esc(TJ('Case'))}</legend><div class="custom-control custom-checkbox"><input type="checkbox" class="custom-control-input" id="approve-case-checkbox"${p.isCase ? ' checked' : ''}><label class="custom-control-label" for="approve-case-checkbox" id="approve-case-label">${esc(TJ('Do you want to include this report as a possible case?'))}</label></div></fieldset></div>
    <div class="d-flex justify-content-end"><button type="button" id="choice-no" class="btn btn-secondary ht-36 mg-r-5">${esc(TJ('Cancel'))}</button><button type="button" id="choice-yes" class="btn btn-primary ht-36">${esc(TJ('OK'))}</button></div>
  </div></div></div></div><div class="modal-backdrop fade show" style="z-index:1060"></div>`;
}
function pagePending(p) {
  const rows = PENDING.filter(r => !(p.done || []).includes(r.n));
  const gutBins = [[80, 100], [60, 79], [40, 59], [20, 39], [0, 19]];
  const gutColors = ['#FF0000', '#FF3232', '#FF6464', '#FF9696', '#FFC8C8'];
  const cats = CATS(), blues = ['#0068FA', '#0048AD', '#002456'];
  const catItems = cats.map((c, ci) => ({ label: c.t, parts: c.g.map((g, gi) => [rows.reduce((s, r) => s + r.d.filter(([a, b]) => a === ci && b === gi).length, 0), blues[gi]]).filter(([v]) => v) })).filter(it => it.parts.length);
  const dash = `<div id="dashboard" class="row w-100 mg-0 pd-0">
    <div class="col-4 mg-0 pd-0 p-1"><div id="status-bars" class="h-150">${vbarsSvg('status-bars', TJ('Priority (%) / Reports'), TJ('Reports'), gutBins.map(([a, b], i) => ({ label: [TJ('Very High'), TJ('High'), TJ('Moderate'), TJ('Low'), TJ('Very Low')][i], parts: [[rows.filter(r => r.gut >= a && r.gut <= b).length, gutColors[i]]] })))}</div></div>
    <div class="col-4 mg-0 pd-0 p-1"><div id="approval-status-bars" class="h-150">${vbarsSvg('approval-status-bars', TJ('Status / Reports'), TJ('Reports'), [{ label: cap(TJ('not approved')), parts: [[rows.filter(r => r.st === 3).length, '#17A2B8']] }, { label: TJ('Requested Changes'), parts: [[rows.filter(r => r.st === 4).length, '#FF5507']] }])}</div></div>
    <div class="col-4 mg-0 pd-0 p-1"><div id="category-groups-bars" class="h-150">${vbarsSvg('category-groups-bars', TJ('Failure Group Classification'), TJ('Defects'), catItems)}</div></div>
  </div>`;
  const head = `<div id="card-list-header" class="row w-100">${sortHead('number', 'col-1', T('No. Report'))}${sortHead('date', 'col-2', T('Emission'))}${sortHead('site', 'col-3', `${T('Corporation')} - ${T('Site')}`)}${sortHead('local', 'col-2', T('Asset No Singular'))}${sortHead('criticality', 'col-1', T('Criticality'))}${sortHead('defect', 'col-1', T('Defects'))}${sortHead('status', 'col-1', T('Status'))}<span id="header-actions" class="list-header-span airport-card-text-color col-1">${esc(T('Options'))}</span></div>`;
  const cards = rows.map((r, i) => { const a = asset(r.a), st = REP_ST[r.st]; return `<li id="rep-${i}" class="airport-card shadow row w-100 mx-1 ${GUT_CLASS(r.gut)} ${st[2]}">
    <span class="col-1 card-text-strong">${r.n}</span>
    <span class="col-2 card-column airport-card-text-color">${r.date} UTC</span>
    <span class="col-3 card-column airport-card-text-color">${esc(SITE)}</span>
    <span class="col-2 w-100 card-column airport-card-text-color pointer">${esc(a.asset)}</span>
    <span class="col-1 card-text-strong">${r.crit}</span>
    <div class="col-1 card-column airport-card-text-color card-div-icons" id="rep-def-${i}">${defectIcons(r, i)}</div>
    <span class="col-1 card-column airport-card-text-color"><i class="fa-solid card-icon pointer ${st[0]}" id="rep-st-${i}"></i></span>
    <div class="col-1 card-column airport-card-text-color"><i class="fa-solid fa-bars card-icon pointer actions-btn" id="rep-act-${i}"></i></div>
  </li>`; }).join('');
  const content = `<section id="priorization-main" class="w-100">
  ${accordion('pending-dashboard', T('dashboards'), dash, { fid: 'accordion-dashboard', open: true, bodyClass: 'dashboard-accordion__body' })}
  <div class="container pd-x-0 pd-lg-x-10 pd-xl-x-0 my-2"><div class="grid-content">
    ${accordion('pending-main-filters', T('Filters'), chainFilters(['corporation', 'site', 'area', 'sector', 'machine', 'asset', 'status', 'criticality', 'defects', 'number', 'emissionDate']), { border: true, bodyClass: 'filter-accordion__body' })}
    ${head}
    <ul id="cards-list">${cards}</ul>
  </div></div>
</section>`;
  let overlays = '';
  if (p.menu != null) overlays += `<div id="dropdown-pending-actions" class="dropdown dropdown-select-type rounded-5" data-anchor="#rep-act-${p.menu}" data-place="menu"><div class="dropdown-menu dropdown-menu-right tx-13 show pd-0" style="position:static;display:block">
    <h6 class="dropdown-header bg-dark tx-white">${esc(T('Select an option'))}</h6>
    <a id="btn-pending-option-1" class="dropdown-item pd-y-10" href="#"><i class="fa-solid fa-eye fa-fw mg-r-10 tx-primary"></i>${esc(T('Actions'))}</a>
    <a id="btn-pending-option-2" class="dropdown-item pd-y-10" href="#"><i class="fa-solid fa-pen-to-square fa-fw mg-r-10 tx-primary"></i>${esc(T('Edit Report'))}</a>
    <a id="btn-pending-option-3" class="dropdown-item pd-y-10" href="#"><i class="fa-solid fa-file-pdf fa-fw mg-r-10 tx-primary"></i>${esc(T('Preview PDF Report'))}</a>
    <a id="btn-pending-option-4" class="dropdown-item pd-y-10" href="#"><i class="fa-solid fa-down-long fa-fw mg-r-10 tx-primary"></i>${esc(T('Download PDF Report'))}</a>
  </div></div>`;
  if (p.tip) {
    const r = rows[p.tip.i], st = REP_ST[r.st];
    overlays += tipOver(p.tip.k === 'st' ? `#rep-st-${p.tip.i}` : `#def-${p.tip.i}-0`, p.tip.k === 'st'
      ? `<div class='font-weight-bold text-center ${st[1]}'>${esc(cap(r.st === 3 ? TJ('not approved') : TJ('Requested Changes')))}</div><div class='text-left'><span class='font-weight-bold'>${esc(TJ('Created by'))}:</span> ${USER.username}</div><div class='text-left'><span class='font-weight-bold'>${esc(TJ('Verified by'))}:</span> ${USER.username}</div>`
      : defectTip({ d: [r.d[0]] }));
  }
  if (p.prev != null) overlays += pendingPreview(p) + backdrop;
  if (p.approve) overlays += approveChoice(p);
  if (p.toast) overlays += toast(TJ('Status updated successfully'), TJ('Approved report, you can access it in the results section'), 'bg-success');
  return cardsPage(p, { content, overlays, modalOpen: p.prev != null, path: '/analyze/report/pending/1', title: T('Reports'), item: 'report-pending', filters: [['history', T('Last Month'), ''], ['report_status', T('Waiting For Approval'), '']] });
}

// ---- Results: the approved reports, the locations donut and the approval date bars
function pageResults(p) {
  const rows = APPROVED;
  const head = `<div id="card-list-header" class="header-results">${sortHead('number', 'col-1', T('No. Report'))}${sortHead('date', 'col-2', T('Approval Date'))}${sortHead('site', 'col-2', `${T('Corporation')} - ${T('Site')}`)}${sortHead('local', 'col-3', T('Asset No Singular'))}${sortHead('criticality', 'col-1', T('Criticality'))}${sortHead('defect', 'col-2', T('Defects'))}<span id="header-view" class="list-header-span airport-card-text-color col-1">${esc(T('View'))}</span></div>`;
  const cards = rows.map((r, i) => { const a = asset(r.a); return `<li id="res-${i}" class="airport-card shadow row w-100 mx-1 ${GUT_CLASS(r.gut)}">
    <span class="col-1 card-text-strong">${r.n}</span>
    <span class="col-2 card-column airport-card-text-color">${r.date} UTC</span>
    <span class="col-2 card-column airport-card-text-color site-name">${esc(SITE)}</span>
    <span class="col-3 w-100 card-column airport-card-text-color pointer location">${esc(a.asset)}</span>
    <span class="col-1 card-text-strong">${r.crit}</span>
    <div class="col-2 card-column airport-card-text-color card-div-icons" id="res-def-${i}">${defectIcons(r, 'r' + i)}</div>
    <div class="col-1 card-column airport-card-text-color"><i class="fa-solid fa-bars card-icon pointer card-btn" id="res-btn-${i}"></i></div>
  </li>`; }).join('');
  const areas = ['ÁREA A', 'ÁREA B', 'ÁREA C'].map(t => [t, rows.filter(r => asset(r.a).area === t).length]);
  const weeks = [['24H', rows.filter(r => r.days <= 0).length], [`${TJ('Less than')} 1`, rows.filter(r => r.days > 0 && r.days < 7).length], [`${TJ('Less than')} 2`, rows.filter(r => r.days >= 7 && r.days < 14).length], [`${TJ('More than')} 2`, rows.filter(r => r.days >= 14).length]];
  const content = `<section id="results-report-main">
  <div class="col-9 h-100 pd-r-15 pd-l-0 d-flex flex-column">
    <div class="mg-b-10">${accordion('results-main-filters', T('Filters'), chainFilters(['corporation', 'site', 'area', 'sector', 'machine', 'asset', 'status', 'criticality', 'defects', 'number', 'date']), { border: true, bodyClass: 'filter-accordion__body' })}</div>
    ${head}
    <div id="cards-div" class="pd-l-10 flex-1 overflow-auto"><ul id="cards-list" class="w-100">${cards}</ul></div>
  </div>
  <div id="dashboard" class="col-3 ht-100p pd-0">
    <div id="locations-pie" class="ht-40p mg-b-10">${donutSvg('locations-pie', SITE, areas, { w: 415, h: 260 })}</div>
    <div id="dates-bars" class="ht-60p">${hbarsSvg('dates-bars', TJ('Approval Date (Weeks) / Reports'), weeks, ['#00EAE1', '#00CBC3', '#00A7A0', '#00847F'], { w: 415, h: 380 })}</div>
  </div>
</section>`;
  let overlays = '';
  if (p.menu != null) overlays += `<div id="dropdown-select-type" class="dropdown dropdown-select-type rounded-5" data-anchor="#res-btn-${p.menu}" data-place="menu"><div class="dropdown-menu dropdown-menu-right tx-13 show pd-0" style="position:static;display:block">
    <h6 class="dropdown-header bg-dark tx-white">${esc(T('Select an option'))}</h6>
    <a id="btn-select-feedback" class="dropdown-item pd-y-10" href="#"><i class="fa-solid fa-lock-open fa-fw mg-r-10 tx-primary"></i>${esc(T('Feedback'))}</a>
    <a id="btn-select-technical-question" class="dropdown-item pd-y-10" href="#"><i class="fa-solid fa-wrench fa-fw mg-r-10 tx-primary"></i>${esc(T('Technical Question'))}</a>
    <a id="btn-select-analyzer" class="dropdown-item pd-y-10" href="#"><i class="fa-solid fa-chart-line fa-fw mg-r-10 tx-primary"></i>${esc(T('Analyzer'))}</a>
  </div></div>`;
  if (p.tip) overlays += tipOver(`#def-r${p.tip.i}-0`, defectTip({ d: [rows[p.tip.i].d[0]] }));
  return cardsPage(p, { content, overlays, path: '/analyze/results/reports/1', title: T('Results'), item: 'results-reports', filters: [['history', T('Last Month'), '']] });
}

// --- Analyze > Status Asset (analyze/batch-status: list.html, filters.html, modal.html) ------------
function batchFields(p) {
  const f = (key, label, sel = []) => `<div class="form-group col-xl-3" id="bf-${key}"><label class="d-block">${esc(T(label))}</label>${select2(`bf-sel-${key}`, { options: sel.map(t => ({ t, sel: true })) }, { multiple: true, cls: 'w-100 form-control' })}</div>`;
  return `<div class="row">${f('service', 'Technique', p.bfSvc ? [TJ('Temperature')] : [])}${f('area', 'Area', p.bfArea ? ['ÁREA A'] : [])}${f('sector', 'Sector')}${f('machine', 'Machine')}${f('asset_type', 'Asset Type')}${f('asset', 'Asset')}${f('criticality', 'Criticality')}</div>
  <div class="row d-flex justify-content-end align-items-center mg-0">
    <button id="btn-clear-filter" class="btn btn-xs btn-outline-secondary mg-l-15">${esc(T('Clear Filters'))}</button>
    <button id="open-modal-batch-status" class="btn btn-xs btn-outline-warning mg-l-15">${esc(T('Edit Filtered'))}</button>
  </div>`;
}
const statusRows = p => BATCH().filter(a => !p.bfArea || a[0] === 'ÁREA A');
function statusModal(p) {
  const act = [T('Justify'), T('Analyze'), T('Cancel Justification')];
  const a = p.v.action ?? 0;
  const byArea = {};
  statusRows(p).forEach(a => { byArea[a[0]] = (byArea[a[0]] || 0) + 1; });
  const body = `<div id="asset-form" class="row row-xs"><form id="form-batch" class="w-100">
    <div class="form-group col-md-12" id="bs-action"><label class="d-block">${esc(T('Action'))}</label>${nativeSelect('action', { options: act, value: a, open: p.open === 'action', hi: p.hi })}</div>
    ${a === 0 ? `<div class="form-group col-md-12" id="bs-just"><label class="d-block">${esc(T('Justification'))}</label>${nativeSelect('justification', { options: JUSTIFICATIONS(), value: p.v.justification ?? 0, open: p.open === 'justification', hi: p.hi })}</div>` : ''}
    ${a === 2 ? `<div class="form-group col-md-12" id="bs-reason"><label class="d-block">${esc(T('Reason'))}</label><textarea class="w-100 form-control"></textarea></div>` : ''}
    ${a !== 2 ? `<div class="form-group col-md-12" id="batch-status-date-group"><label class="d-block">${esc(T('Date'))}</label><input id="date" type="text" class="form-control" value="15/12/2026"></div>` : ''}
  </form></div>
  <div class="row row-xs asset-list-container position-relative"><div class="col-md-12 mx-ht-300 scroll-thin" id="bs-summary"><div class="divider-text">${esc(T('Total by Area'))}</div>
    <table class="table table-bordered table-hover overflow-auto"><thead class="thead-secondary position-sticky"><tr><th>${esc(T('Area'))}</th><th>${esc(T('Assets'))}</th></tr></thead>
    <tbody class="asset-list">${Object.entries(byArea).map(([k, n]) => `<tr><td>${k}</td><td>${n}</td></tr>`).join('')}</tbody></table></div></div>`;
  const footer = `<button type="button" class="btn btn-secondary" id="bs-close">${esc(T('Close'))}</button><button type="button" class="btn btn-success" id="save-batch-status">${esc(T('Save'))}</button>`;
  return modal('modal-batch-status', { title: T('Batch Status'), body, footer });
}
function pageStatusAsset(p) {
  const cols = ['Area', 'Sector', 'Machine', 'Asset Type', 'Asset', 'Criticality', 'Technique'].map(t => ({ t: TJ(t).toUpperCase() }));
  const rows = statusRows(p).map(a => [...a, TJ('Temperature').toUpperCase()]);
  const content = `<div class="row row-xs pd-0 mg-0"><div class="col-12"><div class="batch-list-content dynamic-data-layout d-flex flex-column h-100 overflow-hidden">
    ${filterPanel(p, 'batch-filters', batchFields(p))}
    <div class="dynamic-data-table d-flex overflow-hidden mg-t-10">${dtTable('table-batch', cols, rows, { cls: 'table table-bordered w-100 tx-12 table-sm table-hover text-uppercase' })}</div>
  </div></div></div>`;
  let overlays = p.bs ? statusModal(p) : '';
  if (p.toast) overlays += toast(TJ('Success'), TJ('Updated sleep time, within hours the devices will be updated'), 'bg-success');
  const extra = [['period', '2026-12', ''], ['logical_route', '', TJ('All Assets')], ['asset_status', TJ('All status'), '']];
  return anPage({ content, overlays, modalOpen: !!p.bs, path: `/analyze/batch/status/asset${asideQ(p)}`, title: T('Batch Status Asset'), module: 'analyze', asideApp: appAside('Analyze', 'analyze', 'management-batch-status-asset', asideOpts(p)), asideLeft: mgFilters(p, extra) });
}

// --- Analyze > Assignment (analyze/assignment.html, js/analyze/assignment.js) ------------------------
const ASG_ST = { alarm: ['Alarm', 'alarm'], alert: ['Alert', 'alert'], orange: ['Orange', 'orange'], no: ['No Pre Analysis.', 'stopped'] };
function pageAssign(p) {
  const rows = ASSIGN.map((r, i) => {
    const to = p.to[i] ?? r.to, w = { options: ['-', ...ANALYSTS].map((t, k) => ({ t, sel: k === (to == null ? 0 : to + 1) })), open: p.open === `asg-${i}`, hi: p.hi };
    const [t, c] = ASG_ST[r.st];
    return [CORP, r.site, r.pending, `${r.oldest} - UTC`,
      `<span class="d-flex align-items-center justify-content-center text-left"><span class="d-inline-flex justify-content-center wd-20"><i class="fa-solid fa-circle mr-2 color-status-${c}"></i></span><span>${esc(TJ(t))}</span></span>`,
      `<div style="min-width:170px" id="asg-to-${i}">${select2(`asg-${i}`, w, { cls: 'assign-analyst-select custom-select' })}</div>`,
      `<a href="#" class="text-primary link-analyzer-assignment" id="asg-az-${i}"><i class="fa-solid fa-chart-line"></i></a>`];
  });
  const cols = ['Corporation', 'Site', 'Pending', 'Oldest Pending Measure', 'Pre-analysis Status', 'Assigned to', 'Analyzer'].map(t => ({ t: TJ(t) }));
  const body = `<div class="row">${[['corporation', T('Corporation'), 6], ['site', T('Site'), 6], ['pre_analysis_status_label', T('Pre-analysis Status'), 6], ['assigned_to_name', T('Assigned to'), 6]].map(f => filterField('asf', f)).join('')}</div>
    <div class="row d-flex justify-content-end align-items-center mg-0"><button id="btn-clear-filter" class="btn btn-xs btn-outline-secondary mg-l-15">${esc(T('Clear Filters'))}</button></div>`;
  const content = `<div class="card shadow-sm border-0 ht-85v"><div class="card-body"><div class="col-12 dynamic-data-layout d-flex h-100 overflow-hidden">
    ${filterPanel(p, 'assignment-filters', body)}
    <div id="pending-total" class="divider-text w-100 SMQFont tx-12 flex-shrink-0">${esc(T('TOTAL PENDING: '))}<span><b>${ASSIGN.reduce((n, r) => n + r.pending, 0)}</b></span></div>
    <div class="dynamic-data-table d-flex overflow-hidden">${dtTable('grid-assign', cols, rows, { dom: '', cls: 'table table-sm table-bordered table-hover tx-12 tx-center wd-100p-f' })}</div>
  </div></div></div>`;
  return anPage({
    content, path: '/analyze/assignment/1', title: T('Assignment'), overlays: p.toast ? toast(TJ('Success'), TJ('Analyst assigned successfully.'), 'bg-success') : '',
    asideApp: appAside('Analyze', 'analyze', 'assignment', { onlyActive: false, closed: !!p.menuClosed }),
    asideLeft: analyzerAsideLeft({ filtersOpen: !p.filtersClosed, tree: cardsTree(), treeOpen: false, filters: [...AF.head(), ['history', T('Last 6 Months'), ''], ['device_type', T('Both'), ''], ['assigned_to_me', T('All Assets'), '']] }),
  });
}

const PAGES = { status: pageStatus, analyzer: pageAnalyzer, prio: pagePrio, statusAsset: pageStatusAsset, pending: pagePending, assign: pageAssign, results: pageResults };
