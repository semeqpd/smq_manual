// The parts of Analyze > Analyzer that every technique shares, from
// portal_stream (main): the title (createBreadCrumb in
// timeline/navigation/navigation.js), the timeline row (analyzer/timeline.html
// and the series of analyze/timeline.py), the aside (analyzer/aside-left.html:
// the filters and common/aside-tree.html) and the floating buttons with the
// options panel (analyzer/aside-right.html).

// fancytree (skin-win8, connectors): root = { t, kids }; open: titles of the
// expanded nodes; active: the title of the active node; leaf: the level of
// the assets (no folder icon)
function ftree(root, { open = [], active = null, leaf = 5 } = {}) {
  const node = (n, level, last) => {
    const kids = n.kids || [];
    const folder = level < leaf;
    const isOpen = folder && open.includes(n.t);
    const exp = !folder || !kids.length ? (last ? 'nl' : 'n') : isOpen ? (last ? 'el' : 'e') : (last ? 'cl' : 'c');
    const ico = folder ? (isOpen ? 'ef' : 'cf') : 'c';
    const cls = ['fancytree-node'];
    if (folder) cls.push('fancytree-folder');
    if (isOpen) cls.push('fancytree-expanded');
    if (kids.length) cls.push('fancytree-has-children');
    if (last) cls.push('fancytree-lastsib');
    if (active === n.t) cls.push('fancytree-active', 'fancytree-focused');
    cls.push(`fancytree-exp-${exp}`, `fancytree-ico-${ico}`);
    const id = 'n-' + n.t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\W/g, '-');
    const sub = isOpen && kids.length ? `<ul role="group">${kids.map((k, i) => node(k, level + 1, i === kids.length - 1)).join('')}</ul>` : '';
    return `<li role="treeitem"${last ? ' class="fancytree-lastsib"' : ''}><span class="${cls.join(' ')}" id="${id}"><span class="fancytree-expander"></span><span class="fancytree-icon"></span><span class="fancytree-title">${esc(n.t)}</span></span>${sub}</li>`;
  };
  return `<ul class="ui-fancytree fancytree-container fancytree-plain fancytree-ext-contextMenu fancytree-ext-filter fancytree-connectors" tabindex="0" role="tree">${node(root, 1, true)}</ul>`;
}

// the title: the place of the asset, then its points (the active one marked);
// telemetry (3) and ultrasound (4) stop at the asset
function analyzerTitle(path, points = [], active = null) {
  const li = path.map((t, i) => (i < path.length - 1 || points.length
    ? `<li class="breadcrumb-item"><a href="#">${esc(t)}</a></li>`
    : `<li class="breadcrumb-item active" aria-current="page">${esc(t)}</li>`)).join('');
  const pts = points.map(t => `<li class="breadcrumb-item breadcrumb-point" id="bc-${t.replace(/\W/g, '-')}"><a href="#" class="${t === active ? 'active-point' : ''}">${esc(t)}</a></li>`).join('');
  return `<div id="analyzer-title" class="row row-xs row-sm row-md row-xxs mg-0 pd-2-f d-flex justify-content-start align-items-center"><nav aria-label="breadcrumb"><ol class="breadcrumb breadcrumb-style1 mg-b-10">${li}${pts}</ol></nav></div>`;
}

// the series of the timeline (timeline.py): name, symbol, color
const TL_SERIES = () => [
  ['measures', T('Measures'), 'circle', '#1e90ff'],
  ['pre', T('Pre-Analysis'), 'diamond', '#3E8914'],
  ['notes', T('Notes'), 'cross', '#02cecb'],
  ['reports', T('Reports'), 'circle', '#B51705'],
  ['adjust', T('Adjustments'), 'square', '#EA23D3'],
];
function tlSymbol(sym, x, y, color, r = 4.5, attrs = '') {
  if (sym === 'diamond') return `<path d="M${x} ${y - r * 1.3}L${x + r * 1.3} ${y}L${x} ${y + r * 1.3}L${x - r * 1.3} ${y}Z" fill="${color}"${attrs}/>`;
  if (sym === 'square') return `<rect x="${x - r}" y="${y - r}" width="${r * 2}" height="${r * 2}" fill="${color}"${attrs}/>`;
  if (sym === 'cross') { const a = r * 0.45; return `<path d="M${x - a} ${y - r * 1.2}h${a * 2}v${r * 1.2 - a}h${r * 1.2 - a}v${a * 2}h-${r * 1.2 - a}v${r * 1.2 - a}h-${a * 2}v-${r * 1.2 - a}h-${r * 1.2 - a}v-${a * 2}h${r * 1.2 - a}Z" fill="${color}"${attrs}/>`; }
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"${attrs}/>`;
}

// the timeline (Plotly scatter, 160 high): o = { x0, x1 (days), ticks: [{v, t}],
// ev: { measures: [x], pre: [[x, color]], notes: [x], reports: [[x, color]],
// adjust: [x] }, cursor: x of the measure shown, hover: { k, i, text } }
function timelineSvg(o) {
  const W = 1376, H = 160, m = { l: 40, r: 14, t: 30, b: 30 };
  const X = v => m.l + (v - o.x0) / (o.x1 - o.x0) * (W - m.l - m.r);
  const rows = TL_SERIES();
  // as the portal (analyze/timeline.py): y 1 measures, 2 pre-analysis, 3 notes,
  // 4 reports, 5 adjustments, on an axis from 0 to 8 that grows upwards
  const Y = k => m.t + (8 - (k + 1)) / 8 * (H - m.t - m.b);
  let s = `<svg id="timeline-svg" viewBox="0 0 ${W} ${H}" width="100%" style="display:block;height:auto;aspect-ratio:${W} / ${H}" font-family="${PLOT.font}">`;
  // the legend, at the top
  let lx = m.l + 30;
  rows.forEach(([key, name, sym, color]) => {
    s += `<g id="tl-leg-${key}">${tlSymbol(sym, lx, 13, color, 4.5)}<text x="${lx + 10}" y="17" font-size="11" fill="#fff">${esc(name)}</text></g>`;
    lx += 26 + name.length * 6.4;
  });
  for (const t of o.ticks) s += `<line x1="${X(t.v)}" x2="${X(t.v)}" y1="${m.t}" y2="${H - m.b}" stroke="${PLOT.grid}"/><text x="${X(t.v)}" y="${H - m.b + 16}" text-anchor="middle" font-size="11" fill="#fff">${esc(t.t)}</text>`;
  if (o.cursor != null) s += `<line id="tl-cursor" x1="${X(o.cursor)}" x2="${X(o.cursor)}" y1="${m.t}" y2="${H - m.b}" stroke="#fff" stroke-dasharray="4 3"/>`;
  rows.forEach(([key, , sym, color], k) => {
    for (const [i, e] of (o.ev[key] || []).entries()) {
      const [x, c] = Array.isArray(e) ? e : [e, color];
      s += tlSymbol(sym, X(x), Y(k), c, key === 'measures' ? 3.5 : 5, ` data-ev="${key}-${i}"`);
    }
  });
  if (o.hover) {
    const e = o.ev[o.hover.k][o.hover.i], x = X(Array.isArray(e) ? e[0] : e), y = Y(rows.findIndex(r => r[0] === o.hover.k));
    const lines = o.hover.text, w = Math.max(...lines.map(t => t.length)) * 6.6 + 16, h = lines.length * 15 + 8;
    const bx = Math.min(W - w - 4, x + 10), by = Math.max(2, y - h / 2);
    s += `<g id="tl-tip"><rect x="${bx}" y="${by}" width="${w}" height="${h}" rx="2" fill="#1c273c" stroke="#fff"/>${lines.map((t, i) => `<text x="${bx + 8}" y="${by + 16 + i * 15}" font-size="11" fill="#fff">${esc(t)}</text>`).join('')}</g>`;
  }
  return s + '</svg>';
}

// analyzer/timeline.html: the timeline and the panel at its right.
// o = { service, svg, history (index in HISTORY_TL), point, sensor, date }
const HISTORY_TL = service => [...(service === 3 ? ['Last 3 Hours', 'Last 6 Hours', 'Last 12 Hours'] : []), 'Last 24 Hours', 'Last 2 Days', 'Last 7 Days', 'Last 15 Days', 'Last Month', 'Last 2 Months', 'Last 3 Months', 'Last 6 Months', 'Last 12 Months', 'Last 24 Months'].map(t => T(t));
function timelineRow(o) {
  const sv = o.service;
  const hist = HISTORY_TL(sv);
  const nav = (cls, l, r, kl, kr, text, icons = ['fa-backward-fast fa-sm', 'fa-forward-fast fa-sm']) => `
            <div class="${cls} col-12 mg-b-2 d-flex justify-content-between">
                <div class="d-flex align-items-center justify-content-beetween">
                    <button class="button-point-sensor ${l}"><i class="fa-solid ${icons[0]}"></i></button>
                    <a href="#"><span class="hotkey-badge-navigation d-inline-flex align-items-center justify-content-center py-0 fs-2 font-weight-bold rounded wd-25">${kl}</span></a>
                </div>
                <div class="description-${cls.split('-')[1]}"><span class="tx-12">${esc(text || '')}</span></div>
                <div class="d-flex align-items-center">
                    <a href="#"><span class="hotkey-badge-navigation d-inline-flex align-items-center justify-content-center py-0 fs-2 font-weight-bold rounded wd-25">${kr}</span></a>
                    <button class="button-point-sensor ${r}"><i class="fa-solid ${icons[1]}"></i></button>
                </div>
            </div>`;
  return `
<div id="content-timeline" class="row row-xs row-sm row-md row-xxs mg-0 mg-b-5 pd-2-f">
    <div class="col-12 col-md-10 col-lg-10 bd" id="timeline-box">${![3, 4, 6, 7].includes(sv) ? `
        <i id="filters-modal-btn" class="cursor-pointer position-absolute t-15 l-10 z-index-100 fa-solid fa-filter fa-lg"></i>` : ''}${sv !== 3 ? `
        <i id="timeline-filter" class="cursor-pointer position-absolute t-45 l-10 z-index-100 fa-solid fa-search fa-lg"></i>` : ''}
        <div id="timeline" class="ht-160">${o.svg}</div>
    </div>
    <div id="panel-filters-tl" class="panel-filters-tl col-12 col-md-2 col-lg-2 pd-5-f order-first order-sm-last bd">
        <div class="form-group row mg-b-0">
            <div class="col-12 mg-b-5">${nativeSelect('select-history-analyzer', { options: hist, value: o.history ?? hist.indexOf(T('Last 24 Hours')) }, '').replace('class="custom-select"', 'class="select-history custom-select custom-select-sm custom-select-lg ht-base"')}</div>${![2, 7, 6].includes(sv) ? `
            <div class="col-12 mg-b-2">
                <div class="custom-control custom-switch timeline-switch">
                    <input type="checkbox" name="apply-all" class="custom-control-input" id="apply-all" checked>
                    <label class="custom-control-label tx-12 truncate" for="apply-all">${esc(T('Apply changes to all charts'))}</label>
                </div>
            </div>` : '<div class="col-12 mg-b-20"></div>'}${![3, 4].includes(sv) ? nav('nav-device', 'left-external', 'right-external', 'q', 'e', o.device) + nav('nav-sensor', 'left-internal', 'right-internal', 'y', 'u', o.sensor, ['fa-backward-step fa-sm', 'fa-forward-step fa-sm']) + nav('nav-time', 'left-date', 'right-date', 'g', 'h', o.date, ['fa-caret-left', 'fa-caret-right']) : ''}
        </div>
    </div>
</div>`;
}

// analyzer/aside-left.html: the filters (common/filters.html, with
// getAnalyzerFilters) and the tree. o = { filtersOpen, tree (html), treeOpen }
function analyzerAsideLeft(o) {
  const s2 = (key, t, ph) => `<li class="mg-t-5-f mx-wd-100" id="li-${key}">${select2(`filter_${key}`, { options: t ? [{ t, sel: true }] : [], placeholder: ph }, { cls: 'custom-select custom-select-sm custom-select-lg ht-base' })}</li>`;
  const filters = `
<div class="container-aside-macro-dropdown container-aside-filters">
  <label for="aside-filters-control" id="aside-filters-toggle" class="pointer d-flex justify-content-between align-items-center aside-macro-dropdown">
    <span>${esc(T('Filters'))}</span>
    <i class="fa-solid fa-chevron-up aside-arrow" data-side="up"></i>
    <i class="fa-solid fa-chevron-down aside-arrow" data-side="down"></i>
    <i class="fa-solid fa-filter aside-minimize-icon"></i>
  </label>
  <ul class="nav nav-aside mg-b-20 mb-3 content-aside-macro-dropdown">
    <input id="aside-filters-control" type="checkbox" class="d-none aside-macro-dropdown-input" autocomplete="off"${o.filtersOpen ? ' checked' : ''} />
    <form id="user-select-filters" name="user-select-filters" class="mx-wd-100p">
      ${(o.filters || [['zone', '', TJ('All Zones')], ['segment', '', TJ('All Segments')], ['corp', CORP, ''], ['site', SITE, ''], ['history', T('Last 24 Hours'), ''], ['tree_status', '', ''], ['analysis_status', T('All Assets'), ''], ['assigned_to_me', T('All Assets'), '']]).map(f => s2(...f)).join('')}
    </form>
    <li class="nav-item mg-t-5-f mx-wd-100p">
      <button id="apply-user-filters" type="button" class="btn btn-primary wd-100p btn-filter">${esc(T('Search'))}</button>
    </li>
    <div class="divider-text">${esc(T('Extras'))}</div>
  </ul>
</div>`;
  const tree = `
<div class="container-aside-macro-dropdown container-aside-macro-dropdown-tree" id="aside-tree">
  <label for="aside-tree-control" class="pointer d-flex justify-content-between align-items-center aside-macro-dropdown">
    <span>${esc(T('Tree'))}</span>
    <i class="fa-solid fa-chevron-up aside-arrow" data-side="up"></i>
    <i class="fa-solid fa-chevron-down aside-arrow" data-side="down"></i>
    <i class="fa-solid fa-code-fork fa-rotate-180 aside-minimize-icon"></i>
  </label>
  <div class="aside-tree content-aside-macro-dropdown">
    <input id="aside-tree-control" type="checkbox" class="d-none aside-macro-dropdown-input" autocomplete="off"${o.treeOpen === false ? '' : ' checked'} />
    <div class="toggle-tree">
      <div class="mg-t-5-f"><i class="fa-solid fa-angle-right expand-tree" aria-hidden="true"></i></div>
      <span class="span-expand-tree">${esc(T('Expand'))}</span>
    </div>
    <div class="aside-tree-content mg-t-5-f">
      <div id="tree" class="content-tree">${o.tree}</div>
    </div>
  </div>
</div>`;
  return filters + tree;
}

// analyzer/aside-right.html: the floating buttons; o.open shows the options
// panel (its body: o.body)
function analyzerRight(o = {}) {
  const svg = inner => `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
  const btn = (id, cls, title, label, icon) => `
    <a id="${id}" href="#" class="df-settings-link ${cls} btn-float-expand overflow-hidden text-nowrap" title="${esc(title)}">
        <span class="btn-float-icon d-flex align-items-center flex-shrink-0">${svg(icon)}</span>
        <span class="btn-float-label">${esc(label)}</span>
    </a>`;
  return `
<div class="df-settings${o.open ? ' show' : ''}" id="df-settings">
    <div id="side-btn-container">${btn('dfSettingsShow', '', `${T('Options')} (O)`, `${T('Options')} (O)`, '<circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>')}${btn('btn-normal-float', 'btn-float-success', T('Normal'), `${T('Normal')} (N)`, '<polyline points="20 6 9 17 4 11"></polyline>')}${btn('btn-follow-up-float', 'btn-float-warning', 'Follow-up', `${T('Follow-up')} (L)`, '<circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line><line x1="11" y1="7.5" x2="11" y2="12"></line><line x1="11" y1="14.5" x2="11.01" y2="14.5"></line>')}${btn('btn-prepare-report-float', 'btn-float-danger', T('Report'), `${T('Report')} (R)`, '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline>')}${o.open ? '' : '<span id="side-btns" style="position:absolute; left:-35px; top:55px; width:35px; height:155px; pointer-events:none"></span>'}
    </div>
    <div class="df-settings-body">${o.body || ''}</div>
</div>`;
}
