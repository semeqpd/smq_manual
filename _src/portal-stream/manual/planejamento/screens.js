// The pages of the Planning manual, from portal_stream (main):
//   home; Planning > Treemap (report/treemap.html, report/technical-opinion/
//   modal-select.html; js/report/navigation/treemap).
// p is the page state.

const page = (o) => ({
  html: portalPage({ user: { ...USER, admin: false }, module: 'planning', ...o }),
  path: o.path, title: o.title, bodyClass: o.modalOpen ? 'modal-open' : '',
});
const crumb = (...items) => `<nav aria-label="breadcrumb"><ol class="breadcrumb breadcrumb-style1">${items.map((t, i) => i < items.length - 1 ? `<li class="breadcrumb-item"><a href="#">${esc(t)}</a></li>` : `<li class="breadcrumb-item active" aria-current="page">${esc(t)}</li>`).join('')}</ol></nav>`;
const plAside = (item, p, extra) => appAside('Report', 'planning', item, { ...asideOpts(p), extra });

// --- home --------------------------------------------------------------------------------------

function pageHome() {
  const card = (label, icon) => `
    <a href="#" class="col-12 mg-lg-t-0 mg-10 card card-body card-button rounded shadow">
      <div class="d-flex justify-content-between align-content-middle align-items-center pd-x-20">
        <span class="tx-24">${esc(T(label))}</span>
        ${fi(icon)}
      </div>
    </a>`;
  const content = `
<div id="vue-app" class="container">
  <div class="d-sm-flex align-items-center justify-content-between mg-b-20 mg-lg-b-25 mg-xl-b-15">
    <div>
      ${crumb(T('Dashboard'), T('General Indicator')).replace('breadcrumb-style1', 'breadcrumb-style1 mg-b-10')}
      <h4 class="mg-b-0 tx-spacing--1">${esc(T('Welcome to Dashboard'))}</h4>
    </div>
  </div>
  <div class="row mg-b-20 mg-lg-b-25 mg-xl-b-15">${card('Management', 'briefcase')}${card('PdM Plan', 'link-2')}${card('Devices', 'monitor')}${card('Analyze', 'activity')}${card('Planning', 'file-text')}${card('Results', 'pie-chart')}
  </div>
</div>`;
  return page({ content, path: '/', title: 'Semeq', module: null });
}

// --- the aside filters (common/filters.html, filled by userFilters.js) ------------------------------
const HISTORY = () => ['Last 1 Hour', 'Last 3 Hours', 'Last 6 Hours', 'Last 10 hours', 'Last 12 Hours', 'Last 24 Hours', 'Last 2 Days', 'Last 3 Days', 'Last 7 Days', 'Last 15 Days', 'Last Month'].map(t => TJ(t));
const VIEW = () => [T('Online'), T('Offline'), T('Both')];
const LEVELS = () => [TJ('Select Treemap Level'), ...[2, 3, 4, 5].map(n => `${n} ${TJ('Levels')}`)];
function filterS2(p, key, list, k, ph) {
  const open = p.open === key;
  return select2(`filter_${key}`, { options: list.map((t, i) => ({ t, sel: i === k })), placeholder: ph, open, hi: open ? p.hi : null }, { cls: 'custom-select custom-select-sm custom-select-lg ht-base' });
}
function plFilters(p, { history = true, view = true, level = false } = {}) {
  const li = (key, html) => `<li class="mg-t-5-f mx-wd-100" id="li-${key}">${html}</li>`;
  return asideFilters(`
    <form id="user-select-filters" name="user-select-filters" class="mx-wd-100p">
      ${li('zone', filterS2(p, 'zone', [], -1, TJ('All Zones')))}
      ${li('segment', filterS2(p, 'segment', [], -1, TJ('All Segments')))}
      ${li('corp', filterS2(p, 'corp', [CORP], 0, TJ('Select a Corporation')))}
      ${li('site', filterS2(p, 'site', [SITE, `${CORP} - PLANTA DEMO`], 0, TJ('Select a Site')))}
      ${history ? li('history', filterS2(p, 'history', HISTORY(), 10, '')) : ''}
      ${view ? li('device_type', filterS2(p, 'device_type', VIEW(), 2, '')) : ''}
    </form>
    <li class="nav-item mg-t-5-f mx-wd-100p"><button id="apply-user-filters" type="button" class="btn btn-primary wd-100p btn-filter">${esc(T('Search'))}</button></li>
    ${level ? `<div class="divider-text">${esc(T('Extras'))}</div><li class="nav-item mg-t-5-f mx-wd-100p" id="li-level">${filterS2(p, 'level', LEVELS(), 0, '')}</li>` : ''}`);
}

// --- Planning > Treemap ----------------------------------------------------------------------------
// the bars (treemap.py: Scheduled ... Stopped, from the top) and the treemap (colorscale of dashboard.js)
const stItems = () => [0, 1, 2, 3, 4, 5].map(k => ({ label: ST_NAME(k), value: ASSETS.filter(a => a.st === k).length, color: ST_COLOR[k] }));
function plTree() {
  let k = 0;
  const node = (id, label, kids) => ({ id, label, kids, st: Math.max(...kids.map(c => c.st)) });
  return node('root', SITE, PLANT.map(([area, sectors]) => node(area, area, sectors.map(([sector, machines]) =>
    node(`${area}/${sector}`, sector, machines.map(([machine, assets]) =>
      node(`${area}/${sector}/${machine}`, machine, assets.map(() => { const a = ASSETS[k++]; return { id: a.id, label: a.asset, kids: [], st: a.st }; }))))))));
}
function plTreemapSvg(p) {
  const W = 1000, H = 450;
  let s = `<svg id="treemap-svg" viewBox="0 0 ${W} ${H}" width="100%" style="display:block;height:auto;aspect-ratio:${W} / ${H}" font-family="sans-serif">`;
  s += `<text x="8" y="14" font-size="11" fill="#c8c8c8">${esc(SITE)}</text>`;
  const draw = (n, x, y, w, h) => {
    s += `<rect data-node="${esc(n.id)}" x="${x + 1}" y="${y + 1}" width="${Math.max(0, w - 2)}" height="${Math.max(0, h - 2)}" rx="3" fill="${ST_COLOR[n.st]}" stroke="#1b2334"/>`;
    if (!n.kids.length) {
      const fs = Math.min(11, Math.max(7, w / (n.label.length * 0.62)));
      if (h > 14 && w > 24) s += `<text x="${x + w / 2}" y="${y + h / 2 + fs / 3}" text-anchor="middle" font-size="${fs.toFixed(1)}" fill="#fff">${esc(n.label)}</text>`;
      return;
    }
    const head = h > 40 ? 17 : 0;
    if (head) s += `<text x="${x + 6}" y="${y + 13}" font-size="11" fill="#fff">${esc(n.label)}</text>`;
    for (const r of squarify(n.kids, x + 3, y + head + 2, w - 6, h - head - 5)) draw(r.n, r.x, r.y, r.w, r.h);
  };
  draw(plTree(), 4, 22, W - 8, H - 26);
  return s + '</svg>';
}
// the actions menu (modal-select.html: a dropdown by the icon clicked)
function selectType(p) {
  if (p.sel == null) return '';
  return `<div id="dropdown-select-type" class="dropdown dropdown-select-type rounded-5" data-anchor="${String(p.sel).startsWith('#') ? p.sel : `#act-${p.sel}`}" data-place="menu"><div class="dropdown-menu show position-static">
    <h6 class="dropdown-header bg-dark tx-white">${esc(T('Select an option'))}</h6>
    <a id="btn-select-feedback" class="dropdown-item pd-y-10" href="#">${esc(T('Feedback'))}</a>
    <a id="btn-select-technical-question" class="dropdown-item pd-y-10" href="#">${esc(T('Technical Question'))}</a>
    <a id="btn-select-analyzer" class="dropdown-item pd-y-10" href="#">${esc(T('Analyzer'))}</a></div></div>`;
}
function pageTreemap(p) {
  const cols = ['Area', 'Sector', 'Machine', 'Asset Type', 'Asset', 'Date', 'No. Report', 'Technique', 'Status', 'Actions'].map(t => ({ t: TJ(t) }));
  const rows = ASSETS.map((a, i) => [a.area, a.sector, a.machine, L(...a.type), a.asset, a.date, a.number, TJ('Vibration'), `<i class="fa-solid fa-circle ${ST_CLASS[a.st]}" style="color:${ST_COLOR[a.st]}" id="st-${i}"></i>`, `<span class="nav-link pointer"><i class="link-to-new-page fa-solid fa-bars tx-16" id="act-${i}"></i></span>`]);
  const content = `
<div id="content-indicator" class="row row-xs row-md pd-0 treemap-fullscreen-container">
  <div class="col col-12 col-sm-12 col-md-2 col-lg-2 col-sidebar"><div id="chart-status" class="mw-100 monitor-chart bd position-relative">${barsChart('status', TJ('Assets'), stItems(), 450)}</div></div>
  <div class="col col-12 col-sm-12 col-md-10 col-lg-10 col-treemap"><div id="treemap" class="mw-100 monitor-chart bd treemap-chart">${plTreemapSvg(p)}</div></div>
</div>
<div class="row row-xs mg-t-10"><div class="col-12" id="grid-wrap">${dtTable('grid-monitor', cols, rows, { cls: 'table table-sm table-bordered table-hover tx-12 tx-center wd-100p-f', dom: 'frt' })}</div></div>`;
  return page({ content, overlays: selectType(p), path: `/report/treemap${asideQ(p)}`, title: T('Treemap'), asideApp: plAside('report-treemap', p), asideLeft: plFilters(p, { level: true }) });
}

// --- the aside of the report pages (report/aside-left.html): filters, extras (criticality, case) and the tree
function plTree2(open = []) {
  const kids = PLANT.map(([area, sectors]) => ({ t: area, kids: sectors.map(([sector, machines]) => ({ t: sector, kids: machines.map(([machine, assets]) => ({ t: machine, kids: assets.map(([a]) => ({ t: a })) })) })) }));
  return ftree({ t: SITE, kids }, { open: [SITE, ...open], leaf: 5 });
}
function reportAside(p) {
  const extras = `<div class="divider-text">${esc(T('Extras'))}</div>
    <li class="nav-item mg-t-5-f mx-wd-100p" id="li-criticality">${filterS2(p, 'criticality', [TJ('Select Criticality')], 0, '')}</li>
    <li class="nav-item mg-t-5-f mx-wd-100p" id="li-case">${nativeSelect('select-case', { options: [T('All Cases'), T('With Case'), T('Without Case')], value: 0 })}</li>`;
  const tree = `
<div class="container-aside-macro-dropdown container-aside-macro-dropdown-tree" id="aside-tree">
  <label for="aside-tree-control" class="pointer d-flex justify-content-between align-items-center aside-macro-dropdown"><span>${esc(T('Tree'))}</span><i class="fa-solid fa-chevron-up aside-arrow" data-side="up"></i><i class="fa-solid fa-chevron-down aside-arrow" data-side="down"></i></label>
  <div class="aside-tree content-aside-macro-dropdown"><input id="aside-tree-control" type="checkbox" class="d-none aside-macro-dropdown-input" checked />
    <div class="toggle-tree"><div class="mg-t-5-f"><i class="fa-solid fa-angle-right expand-tree"></i></div><span class="span-expand-tree">${esc(T('Expand'))}</span></div>
    <div class="aside-tree-content mg-t-5-f"><div id="tree" class="content-tree">${plTree2(p.treeOpen || [])}</div></div></div>
</div>`;
  return plFilters(p, { history: false, view: false }).replace(/(<\/ul>\s*<\/div>\s*)$/, `${extras}$1`) + tree;
}

// --- Planning > Geolocation (report/geolocation.html, js/report/navigation/geolocation.js: Leaflet, OSM tiles) ---
// the map is drawn (made-up streets); the markers are Leaflet's circle markers
function geoMapSvg() {
  const road = (d, w = 9) => `<path d="${d}" fill="none" stroke="#d7cfc2" stroke-width="${w + 2}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#fff" stroke-width="${w}" stroke-linecap="round"/>`;
  return `<svg viewBox="0 0 1000 560" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" style="position:absolute;inset:0" font-family="sans-serif">
    <rect width="1000" height="560" fill="#f2efe9"/>
    <path d="M0 470 C 180 430, 320 520, 520 480 S 860 420, 1000 460 L1000 560 L0 560 Z" fill="#aad3df"/>
    <rect x="80" y="90" width="150" height="110" rx="6" fill="#c8facc"/><rect x="760" y="120" width="170" height="120" rx="6" fill="#c8facc"/>
    <rect x="170" y="120" width="560" height="320" fill="#ebdbe8" stroke="#d8c6d4"/>
    ${[[200, 150, 120, 70], [350, 150, 160, 60], [540, 140, 150, 90], [210, 260, 140, 90], [400, 250, 100, 140], [560, 280, 140, 120]].map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#d9d0c9" stroke="#c4b6ab"/>`).join('')}
    ${road('M0 110 L1000 95', 12)}${road('M140 0 L160 560', 10)}${road('M0 420 C 300 400, 600 440, 1000 400', 12)}${road('M750 0 L740 560', 10)}${road('M160 240 L740 230', 6)}
    <text x="430" y="88" font-size="13" fill="#6b6257">${esc(L('Avenida Exemplo', 'Example Avenue'))}</text>
    <text x="820" y="395" font-size="12" fill="#6b6257">${esc(L('Rua Modelo', 'Model Street'))}</text>
    <text x="300" y="200" font-size="12" fill="#8b6f86" font-weight="bold">${esc(SITE)}</text>
  </svg>`;
}
function geoPopup(p) {
  if (p.pop == null) return '';
  const a = GEO[p.pop].a;
  return `<div class="leaflet-popup" id="geo-pop" data-anchor="#geo-m-${p.pop}" data-place="top" style="background:#fff;color:#333;border-radius:12px;padding:10px 16px;box-shadow:0 3px 14px rgba(0,0,0,.4);font-size:12px;min-width:160px">${[SITE, a.area, a.sector, a.machine, a.asset].map(esc).join('<hr style="margin:4px 0">')}</div>`;
}
function pageGeo(p) {
  const marks = GEO.map((g, i) => { const red = g.a.st >= 4; return `<span class="leaflet-interactive" id="geo-m-${i}" style="position:absolute;left:${g.x}%;top:${g.y}%;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;background:${red ? '#dc3545' : '#10b759'};border:1px solid ${red ? '#47090f' : '#05381b'}"></span>`; }).join('');
  const content = `<div id="geo" class="leaflet-container" style="position:relative;overflow:hidden;min-height:0;min-width:0;height:600px;border-radius:4px">${geoMapSvg()}${marks}
    <div class="leaflet-control-zoom" id="geo-zoom" style="position:absolute;left:10px;top:10px;background:#fff;border:2px solid rgba(0,0,0,.2);border-radius:4px;color:#000;font:bold 18px sans-serif;text-align:center;width:34px"><div style="height:30px;line-height:30px;border-bottom:1px solid #ccc">+</div><div style="height:30px;line-height:30px">−</div></div>
    <div style="position:absolute;right:0;bottom:0;background:rgba(255,255,255,.8);color:#333;font-size:11px;padding:0 5px">Leaflet | © OpenStreetMap contributors</div></div>`;
  return page({ content, overlays: geoPopup(p) + selectType(p), path: `/report/geolocation${asideQ(p)}`, title: T('Geolocation'), asideApp: plAside('report-geolocation', p), asideLeft: reportAside(p) });
}

// --- Planning > Panoramic (report/panoramic.html, js/report/navigation/panoramic.js) -----------------
// the picture of the site (or of an area) is drawn: a made-up aerial view; the pins are the markers
function panoSvg(level) {
  const shed = (x, y, w, h, c = '#9aa3ad') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" stroke="#5f666e"/><line x1="${x}" y1="${y + h / 2}" x2="${x + w}" y2="${y + h / 2}" stroke="#7d858d"/>`;
  const tank = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#c9ced3" stroke="#6b7178"/><circle cx="${x}" cy="${y}" r="${r * 0.6}" fill="none" stroke="#9aa0a6"/>`;
  const body = level === 'area'
    ? `${shed(150, 120, 380, 220)}${shed(560, 260, 300, 200, '#8e98a3')}${tank(250, 440, 40)}${tank(350, 450, 40)}<rect x="120" y="380" width="80" height="120" fill="#6d7a5a"/>`
    : `${shed(120, 140, 260, 170)}${shed(420, 100, 300, 140, '#8e98a3')}${shed(460, 300, 180, 120)}${tank(760, 360, 45)}${tank(860, 380, 45)}${tank(810, 460, 45)}<rect x="90" y="380" width="250" height="110" fill="#6d7a5a"/><rect x="0" y="0" width="1000" height="40" fill="#3f6b3a"/>`;
  return `<svg viewBox="0 0 1000 560" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" style="position:absolute;inset:0"><rect width="1000" height="560" fill="#7f8c6d"/><path d="M0 360 L1000 330 L1000 352 L0 384 Z" fill="#55585c"/><path d="M380 0 L400 560 L424 560 L404 0 Z" fill="#55585c"/>${body}</svg>`;
}
function pagePano(p) {
  const list = PANO[p.level || 'site'], pos = p.pos || {};
  const pins = list.map(([name, x, y, st], i) => { const [px, py] = pos[i] || [x, y]; return `<div class="custom-div-icon" id="pin-${i}" style="position:absolute;left:${px}%;top:${py}%;width:30px;height:42px;margin:-42px 0 0 -15px"><div class="marker-pin ${st ? 'bg-danger' : 'bg-success'}${p.editPins ? ' marker-pin-edit' : ''}"></div><span class="marker-title tx-bold">${esc(name)}</span></div>`; }).join('');
  const btn = (id, cls, icon, txt, before) => `<div class="leaflet-control" style="margin-bottom:8px"><${id === 'pano-img' ? 'label' : 'button'} class="map-btn-control ${cls}" id="${id}" style="width:${p.hoverBtn === id ? 'auto' : '40px'};padding:${p.hoverBtn === id ? '0 14px' : '0'}">${before ? `<i class="fa-solid ${icon}"></i>${p.hoverBtn === id ? `<span class="map-btn-control-txt mg-l-6">${esc(txt)}</span>` : ''}` : `${p.hoverBtn === id ? `<span class="map-btn-control-txt mg-r-6">${esc(txt)}</span>` : ''}<i class="fa-solid ${icon}"></i>`}</${id === 'pano-img' ? 'label' : 'button'}></div>`;
  const controls = `<div style="position:absolute;right:12px;top:12px;display:flex;flex-direction:column;align-items:flex-end" id="pano-ctrls">
    ${p.level === 'area' ? btn('pano-back', 'bg-primary', 'fa-circle-left', 'Back', true) : ''}
    ${btn('pano-pins', p.editPins ? 'bg-primary' : 'bg-success', p.editPins ? 'fa-floppy-disk' : 'fa-location-dot', p.editPins ? T('Save') : TJ('Edit'))}
    ${btn('pano-img', 'bg-success', 'fa-image', TJ('Edit'))}</div>`;
  const content = `<div id="map" class="leaflet-container" style="position:relative;overflow:hidden;width:100%;height:600px;border-radius:4px">${panoSvg(p.level)}${pins}${controls}</div>`;
  const overlays = (p.toast ? toast(TJ('Success'), '', 'bg-success') : '') + selectType(p);
  return page({ content, overlays, path: `/report/panoramic${asideQ(p)}`, title: T('Panoramic'), asideApp: plAside('report-panoramic', p), asideLeft: reportAside(p) });
}

// --- Planning > Prioritization (report/priorization.html, priorization-main.html, dashboard-priorization.html;
// js/report/priorization: the three charts and the cards of the approved reports) -----------------------------
const GUT_CLASS = g => (g >= 80 ? 'color-border-critical' : g >= 60 ? 'color-border-danger' : g >= 40 ? 'color-border-alert' : g >= 20 ? 'color-border-warning' : 'color-border-info');
const sortHead = (id, cls, t) => `<span id="header-${id}" class="list-header-span airport-card-text-color ${cls}">${esc(t)} <i class="sort-icon"></i></span>`;
function prioDash() {
  const bins = [[80, 100], [60, 79], [40, 59], [20, 39], [0, 19]];
  const labels = [TJ('Very High'), TJ('High'), TJ('Moderate'), TJ('Low'), TJ('Very Low')];
  const colors = ['#FF0000', '#FF3232', '#FF6464', '#FF9696', '#FFC8C8'];
  const time = [[TJ('Overdue'), APPROVED.filter(r => r.days === 0).length], [`${TJ('Less than')} 1`, APPROVED.filter(r => r.days > 0 && r.days < 7).length], [`${TJ('Less than')} 2`, APPROVED.filter(r => r.days >= 7 && r.days < 14).length], [`${TJ('More than')} 2`, APPROVED.filter(r => r.days >= 14).length]];
  const tcol = ['#6F5F80', '#947FAB', '#BA9FD6', '#CEBBE2'];
  const cats = CATS().map((c, k) => ({ label: c.t, parts: [[APPROVED.filter(r => r.d.some(([x]) => x === k)).length, ['#0068FA', '#4c9bff', '#9cc6ff'][k]]] }));
  return `<div id="dashboard" class="row w-100 mg-0 pd-0">
    <div class="col-4 mg-0 pd-0 p-1"><div id="status-bars" class="h-150">${vbarsSvg('status-bars', TJ('Priority (%) / Reports'), TJ('Reports'), bins.map(([a, b], i) => ({ label: labels[i], parts: [[APPROVED.filter(r => r.gut >= a && r.gut <= b).length, colors[i]]] })))}</div></div>
    <div class="col-4 mg-0 pd-0 p-1"><div id="action-time-bars" class="h-150">${vbarsSvg('action-time-bars', TJ('Time to Action (Weeks) / Reports'), TJ('Reports'), time.map(([l, v], i) => ({ label: l, parts: [[v, tcol[i]]] })))}</div></div>
    <div class="col-4 mg-0 pd-0 p-1"><div id="category-groups-bars" class="h-150">${vbarsSvg('category-groups-bars', TJ('Failure Group Classification'), TJ('Defects'), cats)}</div></div>
  </div>`;
}
function pagePrio(p) {
  const f = (key, label) => `<div class="form-group col-xl-3" id="pf-${key}"><label class="d-block">${esc(T(label))}</label>${select2(`pf-sel-${key}`, { options: [] }, { multiple: true })}</div>`;
  const filters = `<div class="row">${f('number', 'No. Report')}${f('criticality', 'Criticality')}${f('technique', 'Reference Technique')}${f('defect', 'Defects')}</div>`;
  const head = `<div id="card-list-header" class="row w-100 mb-3">${sortHead('number', 'col-1', T('No. Report'))}${sortHead('date', 'col-1', T('Approval Date'))}${sortHead('site', 'col-2', `${T('Corporation')} - ${T('Site')}`)}${sortHead('local', 'col-2', T('Asset No Singular'))}${sortHead('criticality', 'col-1', T('Criticality'))}${sortHead('technique', 'col-1', T('Reference Technique'))}${sortHead('defect', 'col-1', T('Defects'))}${sortHead('time', 'col-1', T('Time Left'))}${sortHead('work-order', 'col-1', T('Work Order'))}<span id="header-view" class="list-header-span airport-card-text-color col-1">${esc(T('View'))}</span></div>`;
  const time = r => r.days < 0 ? `<span class="tx-bold">${esc(TJ('Closed'))}</span>` : r.days === 0 ? `<span class="tx-danger tx-bold">${esc(TJ('Overdue'))} ${r.over}d</span>` : `${r.days}d 04h 12m`;
  const cards = APPROVED.map((r, i) => { const a = ASSETS[r.a]; return `<li id="card-${i}" class="airport-card shadow row w-100 mx-1 ${GUT_CLASS(r.gut)}">
    <span class="col-1 card-text-strong header-layout">${r.n}</span>
    <span class="col-1 card-column airport-card-text-color">${r.date} UTC</span>
    <span class="col-2 card-column airport-card-text-color">${esc(SITE)}</span>
    <span class="col-2 w-100 card-column airport-card-text-color pointer">${esc(a.asset)}</span>
    <span class="col-1 card-text-strong">${r.crit}</span>
    <span class="col-1 card-column airport-card-text-color">${esc(TJ('Vibration'))}</span>
    <div class="col-1 card-column airport-card-text-color card-div-icons" id="defs-${i}">${r.d.map(([c]) => `<i class="fa-solid ${CATS()[c].icon} card-icon pointer"></i>`).join('')}</div>
    <span class="col-1 card-column airport-card-text-color" id="time-${i}">${time(r)}</span>
    <span class="col-1 card-text-strong">${r.os === '-' ? esc(TJ('None')) : r.os}</span>
    <div class="col-1 card-column airport-card-text-color"><i class="fa-solid fa-bars card-icon card-btn pointer" id="view-${i}"></i></div></li>`; }).join('');
  const content = `<section id="priorization-main" class="w-100">
    ${accordion('priorization-dashboard', T('dashboards'), prioDash(), { fid: 'accordion-dashboard', open: true })}
    ${accordion('priorization-main-filters', T('Filters'), filters, { open: true, border: true, bodyClass: 'filter-accordion__body pd-10' })}
    <div class="mg-t-15">${head}<ul id="cards-list" class="list-unstyled pd-0">${cards}</ul></div></section>`;
  return page({ content, overlays: selectType(p), path: `/report/priorization${asideQ(p)}`, title: T('Prioritization'), asideApp: plAside('report-priorization', p), asideLeft: reportAside(p) });
}

// --- Planning > Feedback (report/rci/action.html, modal-actions.html; js/report/action: init.js, cardList.js, rci.js) ---
function logCard(type, icon, who, [date, time], body, ver = 1) {
  return `<details open class="event-log-card event-log-card-default position-relative" data-type="${type}" id="log-${type}">
    <summary class="d-flex pointer"><div class="event-log-icon position-relative d-flex justify-content-center align-items-center" data-type="${type}"><div class="event-log-detail-up position-relative"></div><div class="event-log-detail-down position-relative"></div><i class="fa-fw fa-solid ${icon} log-icon"></i></div>
      <div class="event-log-card-header d-flex align-items-center"><div class="event-log-time d-flex justify-content-center align-items-center"><div class="date font-weight-bold">${date}</div><div class="time">${time}</div><div>UTC</div></div><div>${esc(who)}</div><div class="event-log-version text-white d-flex justify-content-center align-items-center"><span>${ver}</span></div><i class="fa-solid fa-chevron-up" data-side="up"></i></div></summary>
    <div class="event-log-content"><div class="event-log-card-body">${body}</div></div></details>`;
}
// the feedback form (rciHtml): the yes/no questions, times, stars, cost and note
function rciForm(p, modal) {
  const v = p.v || {};
  const yn = (k, label) => `<div class="row mb-2"><div class="${modal ? 'col-12' : 'col-6'} pt-1 pb-1 rounded container-field" id="rq-${k}"><label>${esc(TJ(label))}</label><div class="d-flex"><div class="mr-3"><input type="radio" id="${k}-y"${v[k] === true ? ' checked' : ''}/> <label for="${k}-y">${esc(TJ('Yes'))}</label></div><div><input type="radio" id="${k}-n"${v[k] === false ? ' checked' : ''}/> <label for="${k}-n">${esc(TJ('No'))}</label></div></div></div></div>`;
  const row = (id, label, val) => `<div class="row mb-2"><div class="col-6" id="rf-${id}"><label class="mb-1">${esc(TJ(label))}</label><input type="text" class="form-control" id="${id}" value="${esc(val || '')}"></div></div>`;
  const stars = [1, 2, 3, 4, 5].map(k => `<div class="mr-1"><i class="${(v.stars || 0) >= k ? 'fa-solid text-warning' : 'fa-regular text-secondary'} fa-star" id="star-${k}"></i></div>`).join('');
  return `<section><form id="form-rci">
    ${yn('problem_found', 'Was the defect indicated in the report confirmed during maintenance?')}${yn('other_defect', 'Were additional defects identified in the equipment?')}${yn('wrong_spec', 'Does the component specified in the report differ from the actual defective component?')}${yn('other_action', 'Were additional interventions carried out beyond those recommended in the report?')}
    ${row('downtime', 'Downtime', v.downtime)}${row('intervention_date', 'Intervention date', v.idate)}${row('intervention_time', 'Intervention time', v.itime)}
    <div class="row mb-2"><div class="col-6 pt-1 pb-1 rounded container-field" id="rf-stars"><label>${esc(TJ('Feedback'))}</label><div class="stars d-flex">${stars}</div></div></div>
    <div class="row mb-2"><div class="col-12" id="rf-cost"><label>${esc(TJ('What is the potential costs avoided by this planned/proactive action in relation to an emergency corrective?'))}</label><div class="input-group" style="max-width:420px"><div class="input-group-prepend"><button class="btn btn-outline-secondary dropdown-toggle" type="button" id="cost-coin">${esc(v.coin || TJ('Select a currency'))}</button></div><input type="text" class="form-control" id="cost-value" value="${esc(v.cost || '')}"></div><small class="form-text text-muted">${esc(TJ('The value is automatically formatted. (Ex: 1.234,56)'))}</small></div></div>
    <div class="row mb-2"><div class="col-12" id="rf-note"><label>${esc(TJ('Note'))}</label><textarea id="rci-note" class="form-control">${esc(v.note || '')}</textarea></div></div>
    ${modal ? '' : `<div class="d-flex justify-content-end" id="rci-btns"><button type="button" id="btn-approve-rci" class="btn btn-success">${esc(TJ('Approve'))}</button><button id="btn-edit-rci" type="button" class="btn btn-warning ml-2 mr-2">${esc(TJ('Edit'))}</button><button type="button" id="btn-reprove-rci" class="btn btn-danger">${esc(TJ('Disapprove'))}</button></div>`}
  </form></section>`;
}
function pageRci(p) {
  const a = ASSETS[APPROVED[1].a];
  const created = `${TJ('Created by')} ${RCI.analyst}`;
  let logs = logCard('create', 'fa-plus', created, RCI.created, `<ul class="mg-0"><li>${esc(L('Relatório preparado.', 'Report prepared.'))}</li></ul>`)
    + logCard('approve', 'fa-stamp', `${TJ('Created by')} ${RCI.approver}`, RCI.approved, `<ul class="mg-0"><li>${esc(L('Relatório aprovado.', 'Report approved.'))}</li></ul><div id="event-log-preview-btns" class="d-flex align-items-center mg-t-10"><button id="btn-preview" class="btn btn-info">${esc(TJ('Preview'))}</button><button id="btn-down-report" class="btn btn-primary d-flex align-items-center justify-content-center"><i class="fa-fw fa-lg fa-solid fa-down-long"></i></button></div>`)
    + logCard('prescription', 'fa-calendar-check', created, RCI.prescribed, `<ul class="mg-0"><li>${esc(RCI.prescription())}</li></ul>`);
  if (p.sent) logs += logCard('rci', 'fa-unlock', `${TJ('Updated by')} ${USER.username}`, ['15/12/2026', '09:41'], rciForm(p, false));
  const actions = [['schedule', TJ('Schedule')], ...(p.sent ? [] : [['rci', TJ('Feedback')]])];
  const aside = `<aside id="report-timeline-logs-aside" class="p-4" style="position:absolute;right:0;top:0;width:24%;z-index:5">
    <ul class="asset-info mb-4 pd-0 list-unstyled" id="rci-info"><h5 class="mb-2 text-center">${esc(T('Asset Info'))}</h5>
      ${[['Corporation', CORP], ['Site', SITE], ['Location', `${a.area} 〉 ${a.sector} 〉 ${a.machine}`], ['Asset', a.asset], ['Functional Location', 'FL-0001']].map(([k, val]) => `<li class="mb-1"><span class="text-muted">${esc(T(k))}: </span><span>${esc(val)}</span></li>`).join('')}
      <li class="mb-1"><span class="text-muted">${esc(T('No. Report'))}: </span><span class="font-weight-bolder">${APPROVED[1].n}</span></li></ul>
    <ul class="summary pd-0 list-unstyled" id="rci-actions"><h5 class="mb-2 mt-2 text-center">${esc(T('Actions'))}</h5>${actions.map(([k, t]) => `<button class="action-btn mb-2 pointer bg-${k} btn w-100" id="act-btn-${k}">${esc(t)}</button>`).join('')}</ul></aside>`;
  const content = `<div style="position:relative;min-height:640px">${aside}<ul id="report-timeline-logs" class="mt-2" style="max-width:74%">${logs}</ul></div>`;
  let overlays = '';
  if (p.modal) overlays += modal('modal-actions', { title: esc(TJ('Feedback')), body: `<div id="modal-actions-content" class="modal-body content scroll-thin" style="max-height:62vh;overflow:auto">${rciForm(p, true)}</div>`, footer: `<button class="btn btn-secondary">${esc(T('Close'))}</button><button id="modal-save-actions" class="btn btn-primary">${esc(T('Save'))}</button>` }).replace('<div class="modal-body">', '<div>');
  if (p.coinOpen) overlays += `<div class="dropdown-menu show" data-anchor="#cost-coin" data-place="menu" style="position:absolute">${[TJ('Brazilian real'), TJ('American Dollar'), TJ('Euro')].map((c, i) => `<a class="dropdown-item" id="coin-${i}" href="#">${esc(c)}</a>`).join('')}</div>`;
  if (p.toast) overlays += toast(TJ('Success'), '', 'bg-success');
  return page({ content, overlays, modalOpen: !!p.modal, path: `/report/rci?report=${APPROVED[1].n}`, title: 'RCI', asideApp: plAside('rci', p, [['Tools', ['Feedback', 'fa-screwdriver-wrench fa-fw', 'rci']]]), asideLeft: reportAside(p) });
}

// --- Planning > Technical Questions (report/technical-opinion: technical-opinion-prioritization.html,
// technical-opinion.html, modal-technical-opinion.html; js/report/technical-opinion) -------------------------
function pageTqList(p) {
  const head = `<div id="card-list-header" class="row w-100">${sortHead('date', 'col-1', T('Date'))}${sortHead('site', 'col-2', `${T('Corporation')} - ${T('Site')}`)}${sortHead('local', 'col-2', T('Asset No Singular'))}${sortHead('criticality', 'col-1', T('Criticality'))}${sortHead('technique', 'col-4', T('Note'))}<span id="header-edit" class="list-header-span airport-card-text-color col-1">${esc(T('Edit'))}</span><span id="header-action" class="list-header-span airport-card-text-color col-1">${esc(T('Action'))}</span></div>`;
  const cards = TQS().map(([ai, date, note], i) => `<li id="tq-${i}" class="airport-card shadow row w-100 mx-1">
    <span class="col-1 card-column airport-card-text-color">${date} UTC</span><span class="col-2 card-column airport-card-text-color">${esc(SITE)}</span>
    <span class="col-2 w-100 card-column airport-card-text-color pointer">${esc(ASSETS[ai].asset)}</span><span class="col-1 card-text-strong">${['A', 'B', 'C'][i]}</span>
    <span class="col-4 text-center airport-card-text-color airport-card-ellipsis">${esc(note)}</span>
    <div class="col-1 card-column airport-card-text-color"><i id="tq-edit-${i}" class="fa-solid fa-pen-to-square card-icon card-btn pointer"></i></div>
    <div class="col-1 card-column airport-card-text-color"><i id="tq-act-${i}" class="fa-solid fa-bars card-icon card-btn pointer"></i></div></li>`).join('');
  const content = `<section id="priorization-main" class="w-100"><div id="filter-path" class="divider-text w-100 mg-t-30 SMQFont tx-12">${esc(T('FILTERED BY: '))} ${esc(SITE)}</div>${head}<ul id="cards-list" class="list-unstyled pd-0 mg-t-10">${cards}</ul></section>`;
  return page({ content, path: `/report/technical-opinion/prioritization${asideQ(p)}`, title: T('Technical Questions'), asideApp: plAside('technical-opinion-prioritization', p), asideLeft: reportAside(p) });
}
function pageTq(p) {
  const [ai, date, note] = TQS()[0], a = ASSETS[ai], v = p.v;
  const edit = p.action === 'edit';
  const aside = `<aside id="technical-opinion-aside-info" class="p-4 timeline-aside" style="position:absolute;right:0;top:0;width:24%"><ul class="asset-info pd-0 list-unstyled" id="tq-info"><h5 class="mb-2 text-center">${esc(T('Asset Info'))}</h5>${[['Corporation', CORP], ['Site', SITE], ['Location', `${a.area} 〉 ${a.sector} 〉 ${a.machine}`], ['Asset', a.asset]].map(([k, val]) => `<li class="mb-1"><span class="text-muted">${esc(T(k))}: </span><span>${esc(val)}</span></li>`).join('')}</ul></aside>`;
  const file = v.file ? `<div class="d-flex align-items-center gap-10"><span class="tx-12"><i class="fa-solid fa-file-image mg-r-5"></i>FOTO-EXEMPLO.jpg</span><button class="btn btn-outline-danger btn-sm" id="remove-file">${esc(T('Remove'))}</button></div>` : `<div class="custom-file"><input id="input-file" type="file" class="custom-file-input"><label for="input-file" class="custom-file-label label-file">${esc(T('Choose file'))}</label></div>`;
  const body = edit
    ? `<div id="question-date-container" class="col-12 pd-0 mb-3"><label>${esc(T('Question Date'))}</label><input id="input-date" class="form-control" value="14/12/2026" style="max-width:220px"></div>
       <div class="mb-3" id="tq-note"><label>${esc(T('Note'))}</label><textarea id="input-note" class="form-control" rows="4">${esc(v.note ?? note)}</textarea></div>
       <div class="mb-3" id="tq-file"><label class="d-block">${esc(T('Attachment'))}</label>${file}</div>
       <div class="d-flex justify-content-end"><button id="save-technical-opinion" class="btn btn-success">${esc(T('Save'))}</button></div>`
    : `<p id="tq-note">${esc(note)}</p><div id="view-attachment-div" class="mg-b-10"><button id="view-attachment" class="btn btn-primary">${esc(T('View Attachment'))}</button></div>
       ${p.decided ? '' : `<div id="action-btns-div" class="d-flex justify-content-end gap-15"><button class="btn btn-success" id="tq-approve">${esc(T('Approve'))}</button><button class="btn btn-danger" id="tq-disapprove">${esc(T('Disapprove'))}</button></div>`}`;
  let logs = `<li class="event-log-card event-log-card-default position-relative list-unstyled" id="tq-card"><div class="d-flex"><div class="event-log-icon position-relative d-flex justify-content-center align-items-center" data-type="create"><i class="fa-fw fa-solid fa-plus log-icon"></i></div>
    <div class="event-log-card-header d-flex align-items-center"><div id="create-text" class="font-weight-bold mg-r-10">${esc(T('Create Technical Question'))}</div><div class="event-log-time d-flex align-items-center gap-5"><span class="date font-weight-bold">${date.slice(0, 10)}</span><span class="time">${date.slice(11, 16)}</span></div><span class="mg-l-10">${esc(USER.username)}</span></div></div>
    <div class="event-log-content"><div class="event-log-card-body pd-t-10">${body}</div></div></li>`;
  if (p.decided) logs += `<li class="event-log-card event-log-card-default position-relative list-unstyled" id="approval-data-page"><div class="d-flex"><div class="event-log-icon position-relative d-flex justify-content-center align-items-center" data-type="approve"><i class="fa-fw fa-solid fa-circle-check log-icon"></i></div>
    <div class="event-log-card-header d-flex align-items-center"><span class="date font-weight-bold">15/12/2026</span><span class="time mg-l-5">09:41</span><span class="mg-l-10">${esc(USER.username)}</span></div></div>
    <div class="event-log-content"><div class="event-log-card-body pd-t-10"><div class="mb-2">${esc(T('Stage:'))} <span>${esc(TQ_STAGES()[1])}</span></div><strong>${esc(T('Approval Note'))}</strong><p>${esc(v.anote || '')}</p></div></div></li>`;
  const content = `<div style="position:relative;min-height:640px">${aside}<ul id="report-timeline-logs" class="mt-2 pd-0" style="max-width:72%">${logs}</ul></div>`;
  let overlays = '';
  if (p.modal) overlays += modal('modal-technical-opinion', { title: esc(T('Approve')), size: '', body: `<div class="mb-3" id="tqm-date"><label>${esc(T('Approval Date'))}</label><input id="modal-input-decision-date" class="form-control" value="${esc(v.adate || '')}"></div>
    <div class="mb-3" id="tqm-stage"><label>${esc(T('Stage'))}</label>${nativeSelect('modal-input-stage', { options: [T('Please select one Stage'), ...TQ_STAGES()], value: v['modal-input-stage'] ?? 0, open: p.open === 'modal-input-stage', hi: p.hi })}</div>
    <div class="mb-3" id="tqm-note"><label>${esc(T('Note'))}</label><textarea id="modal-input-note" class="form-control" rows="4">${esc(v.anote || '')}</textarea></div>
    <div id="tqm-file"><label class="d-block">${esc(T('Attachment'))}</label><div class="custom-file"><input type="file" class="custom-file-input"><label class="custom-file-label label-file">${esc(T('Choose file'))}</label></div></div>`,
    footer: `<button class="btn btn-secondary">${esc(T('Close'))}</button><button class="btn btn-primary" id="tqm-save">${esc(T('Save'))}</button>` });
  if (p.viewer) overlays += modal('modal-attach-viewer', { title: 'FOTO-EXEMPLO.jpg', size: '', body: `<div class="d-flex justify-content-center" id="tq-photo"><svg viewBox="0 0 400 240" width="100%"><rect width="400" height="240" fill="#3b4250"/><rect x="60" y="80" width="200" height="110" rx="10" fill="#5f8fb8"/><circle cx="300" cy="135" r="45" fill="#8a96a3"/><rect x="250" y="175" width="100" height="20" fill="#2a3038"/></svg></div>`, footer: `<button class="btn btn-secondary" id="viewer-close">${esc(T('Close'))}</button>` });
  if (p.toast) overlays += toast(TJ('Success'), '', 'bg-success');
  return page({ content, overlays, modalOpen: !!(p.modal || p.viewer), path: `/report/technical-opinion/${edit ? 'edit' : 'action'}/1`, title: T('Technical Question'), asideApp: plAside('technical-opinion', p, [['Tools', ['Technical Question', 'fa-wrench fa-fw', 'technical-opinion']]]), asideLeft: reportAside(p) });
}
const num = v => (LANG === 'pt' ? String(v).replace('.', ',') : String(v));

// --- Planning > General Report (report/rgp.html; js/report/rgp: the stacked bars by technique, the pie and the table) ---
function pageRgp(p) {
  const rows = RGP_ROWS(), techs = RGP_TECH();
  const bars = techs.map(([t], k) => ({ label: t, parts: RGP_COND.map(([, c], s) => [rows.filter(r => r.c[k] === s).length, c]) }));
  const tk = p.tech || 0;
  const pie = RGP_COND.map(([n, c], s) => [T(n), rows.filter(r => r.c[tk] === s).length, c]).filter(x => x[1]);
  const legend = RGP_COND.map(([n, c]) => `<span class="mg-r-10 tx-11"><i class="fa-solid fa-square" style="color:${c}"></i> ${esc(T(n))}</span>`).join('');
  const charts = `<div class="row section-charts-rgp mr-0 ml-0 mb-3" style="min-height:190px">
    <div class="container-history-rgp col-2 pd-x-0" id="rgp-history"><div class="divider-text mg-5">${esc(T('History'))}</div>
      <div class="row mg-0"><div class="col-6 pd-x-5"><label class="tx-11">${esc(T('Start Date'))}</label><input id="start-date" class="form-control form-control-sm" value="${p.month ? '' : '01/11/2026'}"></div><div class="col-6 pd-x-5"><label class="tx-11">${esc(T('End Date'))}</label><input id="end-date" class="form-control form-control-sm" value="${p.month ? '' : '15/12/2026'}"></div></div>
      <div class="divider-text mg-x-5 mg-b-5" id="rgp-month-div">${esc(T('Closed Month'))}</div><div class="pd-x-5" id="rgp-month">${nativeSelect('select-month-rgp', { options: [T('Select a month'), '11/2026', '10/2026'], value: p.v['select-month-rgp'] ?? 0, open: p.open === 'select-month-rgp', hi: p.hi })}</div></div>
    <div class="col-8 container-quantitative-techniques-chart" id="rgp-bars">${vbarsSvg('quantitative-techniques-chart', TJ('Quantitative by Technique'), TJ('Status'), bars, { w: 700, h: 170 })}<div class="text-center">${legend}</div></div>
    <div class="col-2 container-specific-techniques-chart p-1 position-relative" id="rgp-pie"><div class="text-center"><button class="btn btn-sm btn-secondary dropdown-toggle SMQFont" id="rgp-tech" style="font-family:'SMQ Font',sans-serif">${techs[tk][1]}</button><div class="tx-10 mt-1 text-default-color">${esc(T('Percent by Technique'))}</div></div>${donutSvg('specific-techniques-chart', techs[tk][0], pie, { w: 220, h: 170 })}</div>
  </div>`;
  const cols = ['Area', 'Sector', 'Machine', 'Asset', 'Asset Type', 'Criticality', 'Last Measure', 'Last Analysis', 'Techniques'].map(t => ({ t: TJ(t) }));
  const trs = rows.map(({ a, c }, i) => [a.area, a.sector, a.machine, a.asset, L(...a.type), ['A', 'B', 'C'][i % 3], `2026-12-${String(14 - i).padStart(2, '0')} 08:00`, `2026-12-${String(14 - i).padStart(2, '0')} 10:30`,
    `<div class="d-flex justify-content-center rgp-techniques" id="rgp-t-${i}">${c.map((s, k) => s == null ? '' : `<span class="SMQFont tx-20 text-${RGP_COND[s][2]} mg-x-2" style="font-family:'SMQ Font',sans-serif${s === 2 ? ';color:#8F1FFF' : ''}">${techs[k][1]}</span>`).join('')}</div>`]);
  const btns = `<div class="dt-buttons btn-group flex-wrap mg-b-5 align-self-start" id="rgp-btns"><button class="btn btn-secondary buttons-excel" id="rgp-excel">${esc(TJ('Export'))}</button><button class="btn btn-secondary" id="rgp-pdf">${esc(TJ('All Reports (PDF)'))}</button><button class="btn btn-secondary" id="rgp-mail">${esc(TJ('Send RGP by Email'))}</button></div>`;
  const content = `${charts}<div id="time-range-divider" class="divider-text mg-t-20 tx-14">${esc(p.month ? `${TJ('Filtered By Month')}: 11/2026` : `${TJ('Filtered By Time Range')}: 01/11/2026 - 15/12/2026`)}</div>
    <div class="d-flex flex-column">${btns}<div class="dynamic-data-table d-flex overflow-hidden">${dtTable('table-rgp', cols, trs, { cls: 'table table-bordered w-100 tx-12 table-sm table-hover', dom: 'frt' })}</div></div>`;
  return page({ content, path: `/report/rgp${asideQ(p)}`, title: T('General Report'), asideApp: plAside('rgp', p), asideLeft: reportAside(p) });
}

// --- Planning > Oil Export (exporter/export.html; the asset groups motor and compressor) -------------------
function pageOilExport(p) {
  const period = p.mode === 'period';
  const radio = (id, label, on) => `<div class="custom-control custom-radio mg-r-20"><input type="radio" id="${id}" class="custom-control-input"${on ? ' checked' : ''}><label class="custom-control-label" for="${id}">${esc(T(label))}</label></div>`;
  const check = (id, label) => `<div class="custom-control custom-checkbox mg-r-20"><input type="checkbox" class="custom-control-input" id="grp-${id}"${(p.groups || []).includes(id) ? ' checked' : ''}><label class="custom-control-label" for="grp-${id}">${esc(label)}</label></div>`;
  const content = `${crumb(T('Planning'), T('Oil Export'))}<div class="card card-body" style="max-width:640px">
    <div class="d-flex mg-t-10 pd-l-5" id="ox-type">${radio('export-type-daily', 'Daily', !period)}${radio('export-type-period', 'Period', period)}</div>
    <div class="row row-xs pd-0 mg-0 mg-t-10" id="ox-dates">${period
      ? `<div class="form-group mg-r-10"><label class="d-block">${esc(T('Start Date'))}</label><input class="form-control" id="export-gt" value="${esc(p.v.gt || '')}"></div><div class="form-group"><label class="d-block">${esc(T('End Date'))}</label><input class="form-control" id="export-lt" value="${esc(p.v.lt || '')}"></div>`
      : `<div class="form-group"><label class="d-block">${esc(T('Date'))}</label><input class="form-control" id="export-date" value="15/12/2026"></div>`}</div>
    <div class="d-flex mg-t-10 pd-l-5" id="ox-groups">${check('motor', L('Motor', 'Motor'))}${check('compressor', L('Compressor', 'Compressor'))}</div>
    <div class="mg-t-20"><button id="btn-export-data" class="btn btn-primary"><i class="fa-solid fa-download mg-r-5"></i>${esc(T('Download Files'))}</button></div></div>`;
  return page({ content, path: `/report/exporter/export${asideQ(p)}`, title: T('Export'), asideApp: plAside('exporter-export', p), asideLeft: reportAside(p) });
}

// --- Planning > DR History (report/history: list.html, filters.html; js/report/history) -----------------
function pageDrHistory(p) {
  const f = (key, label) => `<div class="form-group col-xl-3" id="hf-${key}"><label class="d-block">${esc(T(label))}</label>${select2(`hf-sel-${key}`, { options: key === 'site' ? [{ t: SITE, sel: true }] : [] }, { multiple: true })}</div>`;
  const filters = `<div class="row">${f('site', 'Site')}${f('area', 'Area')}${f('sector', 'Sector')}${f('machine', 'Machine')}${f('type', 'Asset Type')}${f('asset', 'Asset')}${f('tech', 'Techniques')}${f('period', 'Period')}${f('status', 'Status')}</div>
    <div class="row d-flex justify-content-end align-items-center mg-0"><button id="btn-clear-filter" class="btn btn-xs btn-outline-secondary mg-l-15">${esc(T('Clear Filters'))}</button></div>`;
  const heads = ['No. Report', 'Corporation', 'Site', 'Area', 'Sector', 'Machine', 'Asset Type', 'Asset', 'Criticality', 'Reference Technique', 'Defects', 'Category', 'Repetition', 'Pending Days', 'Overdue', 'Intervention Period', 'Group', 'Potential failure mode', 'Work Order', 'Status', 'Created By', 'Created At', 'Feedback By', 'Cost', 'Recommended actions', 'Feedback Date', 'Approved By', 'Approval Date', 'View'];
  const rows = APPROVED.map((r, i) => { const a = ASSETS[r.a], c = CATS()[r.d[0][0]]; return [r.n, CORP, SITE, a.area, a.sector, a.machine, L(...a.type), a.asset, r.crit, TJ('Vibration'), `<i class="fa-solid ${c.icon}"></i>`, c.t, '1', String(r.days < 0 ? 0 : 3 + i), r.days === 0 ? TJ('Yes') : TJ('No'), '-', c.g[r.d[0][1]], '-', r.os === '-' ? TJ('None') : r.os, r.days < 0 ? T('Closed') : T('Pending'), RCI.analyst, r.date.slice(0, 16), r.days < 0 ? USER.username : '-', r.days < 0 ? 'R$ 8.000,00' : '-', esc(RCI.prescription()), r.days < 0 ? '2026-12-10' : '-', RCI.approver, r.date.slice(0, 10), `<i class="nav-link link-goto fa-solid fa-bars tx-16 cursor-pointer" id="dr-view-${i}"></i>`]; });
  const table = dtTable('dr-history-table', heads.map(t => ({ t: TJ(t) })), rows, { cls: 'table table-bordered text-uppercase w-100 tx-12 table-sm table-hover', dom: 'rt' });
  const content = `${crumb(T('Planning'), T('DR History'))}
    ${accordion('history-filters', T('Filters'), filters, { open: true, border: true, bodyClass: 'filter-accordion__body pd-10' })}
    <div class="d-flex flex-column mg-t-10"><div class="dt-buttons btn-group mg-b-5 align-self-start"><button class="btn btn-secondary buttons-excel" id="dr-excel">${esc(TJ('Export'))}</button></div>
    <div style="overflow:hidden" id="dr-wrap"><div style="width:3000px;margin-left:calc((100% - 3000px) * ${p.hx || 0})">${table}</div></div></div>`;
  return page({ content, overlays: selectType(p), path: `/report/dr/history${asideQ(p)}`, title: T('DR History'), asideApp: plAside('dr-history', p), asideLeft: reportAside(p) });
}
