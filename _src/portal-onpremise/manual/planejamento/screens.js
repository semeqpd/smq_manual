// The pages of the Planning manual of the OnPremise portal (portal_stream/report). p is the page state.

const plAside = (item, p, extra) => appAside('Report', 'planning', item, { ...asideOpts(p), extra });

// --- the aside filters: the ones each page asks for (common/filters.html, filters/filterOpts.js) -------
const HISTORY = () => ['Last 1 Hour', 'Last 3 Hours', 'Last 6 Hours', 'Last 10 hours', 'Last 12 Hours', 'Last 24 Hours', 'Last 2 Days', 'Last 3 Days', 'Last 7 Days', 'Last 15 Days', 'Last Month'].map(t => TJ(t));
const LEVELS = () => [TJ('Select Treemap Level'), ...[2, 3, 4, 5].map(n => `${n} ${TJ('Levels')}`)];
// key -> [options, chosen, placeholder, multiple]
const FILTER = {
  zone: () => [[], -1, TJ('All Zones')], segment: () => [[], -1, TJ('All Segments')],
  corp: () => [[CORP], 0, ''], site: () => [[SITE, SITE2], 0, ''], sites: () => [[SITE, SITE2], 0, '', true],
  history: () => [HISTORY(), 10, ''], approval_date: () => [HISTORY(), 10, ''],
  device_type: () => [[T('Online'), T('Offline'), T('Both')], 2, ''], tree_status: () => [[T('Report')], 0, ''],
  priorization_status: () => [[T('Approved'), T('Closed'), T('Archived')], 0, ''],
  approval: () => [[TJ('Technical Question'), TJ('Corrective'), TJ('Reproved')], 0, ''],
  area: () => [[], -1, TJ('All Areas'), true], sector: () => [[], -1, TJ('All Sectors'), true], logical_route: () => [[], -1, TJ('All Assets'), true],
  level: () => [LEVELS(), 0, ''], criticality: () => [[TJ('Select Criticality')], 0, ''],
};
function filterS2(p, key) {
  const [list, k, ph, multiple] = FILTER[key](), open = p.open === key;
  return `<li class="mg-t-5-f mx-wd-100" id="li-${key}">${select2(`filter_${key}`, { options: list.map((t, i) => ({ t, sel: i === k })), placeholder: ph, open, hi: open ? p.hi : null }, { cls: 'custom-select custom-select-sm custom-select-lg ht-base', multiple: !!multiple })}</li>`;
}
function plFilters(p, keys, extras = '') {
  return asideFilters(`
    <form id="user-select-filters" name="user-select-filters" class="mx-wd-100p">${keys.map(k => filterS2(p, k)).join('')}</form>
    <li class="nav-item mg-t-5-f mx-wd-100p"><button id="apply-user-filters" type="button" class="btn btn-primary wd-100p btn-filter">${esc(T('Search'))}</button></li>
    <div class="divider-text">${esc(T('Extras'))}</div>${extras}`);
}
const ACCESS = ['zone', 'segment', 'corp', 'site'], ACCESS_MANY = ['zone', 'segment', 'corp', 'sites'];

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
  const W = 1380, H = 450;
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
    <a id="btn-select-feedback" class="dropdown-item pd-y-10" href="#"><i class="fa-solid fa-lock-open fa-fw mg-r-10 tx-primary"></i>${esc(T('Feedback'))}</a>
    <a id="btn-select-technical-question" class="dropdown-item pd-y-10" href="#"><i class="fa-solid fa-wrench fa-fw mg-r-10 tx-primary"></i>${esc(T('Technical Question'))}</a>
    <a id="btn-select-analyzer" class="dropdown-item pd-y-10" href="#"><i class="fa-solid fa-chart-line fa-fw mg-r-10 tx-primary"></i>${esc(T('Analyzer'))}</a></div></div>`;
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
  return page({ content, overlays: selectType(p), path: `/prescription/treemap${asideQ(p)}`, title: T('Treemap'), asideApp: plAside('report-treemap', p), asideLeft: plFilters(p, [...ACCESS, 'history', 'device_type'], filterS2(p, 'level')) });
}

// --- the tree of the Panoramic page (common/aside-tree.html) -------------------------------------------
function panoTree(p) {
  const kids = PLANT.map(([area, sectors]) => ({ t: area, kids: sectors.map(([sector, machines]) => ({ t: sector, kids: machines.map(([machine, assets]) => ({ t: machine, kids: assets.map(([a]) => ({ t: a })) })) })) }));
  return `
<div class="container-aside-macro-dropdown container-aside-macro-dropdown-tree" id="aside-tree">
  <label for="aside-tree-control" class="pointer d-flex justify-content-between align-items-center aside-macro-dropdown"><span>${esc(T('Tree'))}</span><i class="fa-solid fa-chevron-up aside-arrow" data-side="up"></i><i class="fa-solid fa-chevron-down aside-arrow" data-side="down"></i></label>
  <div class="aside-tree content-aside-macro-dropdown"><input id="aside-tree-control" type="checkbox" class="d-none aside-macro-dropdown-input" checked />
    <div class="toggle-tree"><div class="mg-t-5-f"><i class="fa-solid fa-angle-right expand-tree"></i></div><span class="span-expand-tree">${esc(T('Expand'))}</span></div>
    <div class="aside-tree-content mg-t-5-f"><div id="tree" class="content-tree">${ftree({ t: SITE, kids }, { open: [SITE, ...(p.level === 'area' ? ['ÁREA A'] : [])], leaf: 5 })}</div></div></div>
</div>`;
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
  const pins = list.map(([name, x, y, st], i) => { const [px, py] = pos[i] || [x, y]; return `<div class="custom-div-icon" id="pin-${i}" style="position:absolute;left:${px}%;top:${py}%;width:30px;height:42px;margin:-42px 0 0 -15px${p.editPins ? ';opacity:.7' : ''}"><div class="marker-pin ${st ? 'bg-danger' : 'bg-success'}${p.editPins ? ' marker-pin-edit' : ''}"></div><span class="marker-title tx-bold">${esc(name)}</span></div>`; }).join('');
  const btn = (id, cls, icon, txt, before) => `<div class="leaflet-control" style="margin-bottom:8px"><${id === 'pano-img' ? 'label' : 'button'} class="map-btn-control ${cls}" id="${id}" style="width:${p.hoverBtn === id ? 'auto' : '40px'};padding:${p.hoverBtn === id ? '0 14px' : '0'}">${before ? `<i class="fa-solid ${icon}"></i>${p.hoverBtn === id ? `<span class="map-btn-control-txt mg-l-6">${esc(txt)}</span>` : ''}` : `${p.hoverBtn === id ? `<span class="map-btn-control-txt mg-r-6">${esc(txt)}</span>` : ''}<i class="fa-solid ${icon}"></i>`}</${id === 'pano-img' ? 'label' : 'button'}></div>`;
  const controls = `${p.level === 'area' ? `<div style="position:absolute;left:12px;top:12px">${btn('pano-back', 'bg-primary', 'fa-circle-left', 'Back', true)}</div>` : ''}
    <div style="position:absolute;right:12px;top:12px;display:flex;flex-direction:column;align-items:flex-end" id="pano-ctrls">
    ${btn('pano-img', 'bg-success', 'fa-image', TJ('Edit'))}
    ${btn('pano-pins', 'bg-success', 'fa-location-dot', p.editPins ? 'Save' : TJ('Edit'))}</div>`;
  const content = `<div id="map" class="leaflet-container" style="position:relative;overflow:hidden;width:100%;height:600px;border-radius:4px">${panoSvg(p.level)}${pins}${controls}</div>`;
  const overlays = (p.toast ? toast(TJ('Success'), '', 'bg-success') : '') + selectType(p);
  return page({ content, overlays, path: `/prescription/panoramic${asideQ(p)}`, title: T('Panoramic'), asideApp: plAside('report-panoramic', p), asideLeft: plFilters(p, [...ACCESS, 'tree_status']) + panoTree(p) });
}

// --- Planning > Prioritization (report/priorization.html, priorization-main.html, dashboard-priorization.html;
// js/report/priorization: the three charts and the cards of the approved reports) -----------------------------
const GUT_CLASS = g => (g >= 80 ? 'color-border-critical' : g >= 60 ? 'color-border-danger' : g >= 40 ? 'color-border-alert' : g >= 20 ? 'color-border-warning' : 'color-border-info');
const sortHead = (id, cls, t) => `<span id="header-${id}" class="list-header-span airport-card-text-color ${cls}">${esc(t)} <i class="sort-icon"></i></span>`;
function prioDash(APPROVED) {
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
// js/filters/chainedFilters.js; p.crit: the criticality chosen in the panel
function prioFields(p) {
  const f = (key, label, col) => {
    if (key !== 'criticality') return filterField('pf', [key, label, col]);
    const open = p.open === 'pfc';
    return `<div class="form-group col-xl-${col}" id="pf-criticality"><label class="d-block">${esc(label)}</label>${select2('pf-sel-criticality', { options: ['A', 'B', 'C'].map(t => ({ t, sel: t === p.crit })), open, hi: open ? p.hi : null }, { multiple: true })}</div>`;
  };
  return `<div class="row" id="pf-row">${[['corporation', TJ('Corporation'), 4], ['site', TJ('Site'), 4], ['area', TJ('Area'), 4], ['sector', TJ('Sector'), 4], ['machine', TJ('Machine'), 4], ['asset', TJ('Asset'), 4],
    ['status', 'GUT', 3], ['criticality', TJ('Criticality'), 3], ['days', TJ('Time Left'), 3], ['technique', TJ('Reference Technique'), 3], ['defects', TJ('Defects'), 4], ['number', TJ('No. Report'), 4], ['date', TJ('Approval Period'), 4]].map(a => f(...a)).join('')}</div>`;
}
function pagePrio(p) {
  const list = APPROVED.filter(r => r.days >= 0 && (!p.crit || r.crit === p.crit));
  const head = `<div id="card-list-header" class="row w-100 mb-3">${sortHead('number', 'col-1', T('No. Report'))}${sortHead('date', 'col-1', T('Approval Date'))}${sortHead('site', 'col-2', `${T('Corporation')} - ${T('Site')}`)}${sortHead('local', 'col-2', T('Asset No Singular'))}${sortHead('criticality', 'col-1', T('Criticality'))}${sortHead('technique', 'col-1', T('Reference Technique'))}${sortHead('defect', 'col-1', T('Defects'))}${sortHead('time', 'col-1', T('Time Left'))}${sortHead('work-order', 'col-1', T('Work Order'))}<span id="header-view" class="list-header-span airport-card-text-color col-1">${esc(T('View'))}</span></div>`;
  const time = r => r.days < 0 ? `<span class="tx-bold">${esc(TJ('Closed'))}</span>` : r.days === 0 ? `<span class="tx-danger tx-bold">${esc(TJ('Overdue'))} ${r.over}d</span>` : `${r.days}d 04h 12m`;
  const cards = list.map((r, i) => { const a = ASSETS[r.a]; return `<li id="card-${i}" class="airport-card shadow row w-100 mx-1 ${GUT_CLASS(r.gut)}">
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
    ${accordion('priorization-dashboard', T('dashboards'), prioDash(list), { fid: 'accordion-dashboard', open: true })}
    ${filterPanel(p, 'priorization-main-filters', prioFields(p))}
    <div class="mg-t-15">${head}<ul id="cards-list" class="list-unstyled pd-0">${cards}</ul></div></section>`;
  return page({ content, overlays: selectType(p), path: `/prescription/report/priorization${asideQ(p)}`, title: T('Prioritization'), asideApp: plAside('report-priorization', p), asideLeft: plFilters(p, [...ACCESS_MANY, 'history', 'priorization_status', 'area', 'sector', 'logical_route'], `<li class="nav-item mx-wd-100p mt-1" id="li-case">${nativeSelect('select-case', { options: [T('All Cases'), T('With Case'), T('Without Case')], value: 0 })}</li>`) });
}

// --- Planning > Feedback (report/rci/action.html, modal-actions.html; js/report/action: init.js, cardList.js, rci.js) ---
function logCard(type, icon, who, [date, time], body, ver = 1) {
  return `<details open class="event-log-card event-log-card-default position-relative" data-type="${type}" id="log-${type}">
    <summary class="d-flex pointer"><div class="event-log-icon position-relative d-flex justify-content-center align-items-center" data-type="${type}"><div class="event-log-detail-up position-relative"></div><div class="event-log-detail-down position-relative"></div><i class="fa-fw fa-solid ${icon} log-icon"></i></div>
      <div class="event-log-card-header d-flex align-items-center"><div class="event-log-time d-flex justify-content-center align-items-center"><div class="date font-weight-bold">${date}</div><div class="time">${time}</div><div>UTC</div></div><div>${esc(who)}</div><div class="event-log-version text-white d-flex justify-content-center align-items-center"><span>${ver}</span></div><i class="fa-solid fa-chevron-up" data-side="up"></i></div></summary>
    <div class="event-log-content"><div class="event-log-card-body">${body}</div></div></details>`;
}
// the feedback form (rciHtml): the yes/no questions, times, stars, cost and note
// the External WO of the maintenance (js/report/action/schedule.js)
function schedForm(p, modal) {
  const v = p.v || {}, dis = modal ? '' : ' disabled';
  return `<section id="section-schedule"><form id="form-schedule"><div class="row mb-4 mt-3"><div class="col-6">
    ${modal ? `<div class="form-group mb-3" id="sf-fl"><label>${esc(TJ('Functional Location'))}</label> <i class="fa-solid fa-circle-info pointer"></i><input class="form-control" id="functional_location" value="FL-0001" disabled></div>` : ''}
    <div class="form-group mb-3" id="sf-os"><label>${esc(TJ('External WO'))}</label><input class="form-control" id="external_os" value="${esc(v.os || '')}"${dis}></div>
    <div class="form-group mb-3" id="sf-date"><label>${esc(TJ('Schedule date'))}</label><input class="form-control" id="schedule_date" value="${esc(v.sdate || '')}"${dis}></div>
    <div class="form-group mb-3" id="sf-reason"><label>${esc(TJ('Schedule reason'))}</label><textarea class="form-control" id="schedule_reason" rows="3"${dis}>${esc(v.sreason || '')}</textarea></div>
  </div></div></form></section>`;
}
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
    ${modal ? '' : p.okd ? '' : `<div class="d-flex justify-content-end" id="rci-btns"><button type="button" id="btn-approve-rci" class="btn btn-success">${esc(TJ('Approve'))}</button><button id="btn-edit-rci" type="button" class="btn btn-warning ml-2 mr-2">${esc(TJ('Edit'))}</button><button type="button" id="btn-reprove-rci" class="btn btn-danger">${esc(TJ('Disapprove'))}</button></div>`}
  </form></section>`;
}
function pageRci(p) {
  const a = ASSETS[APPROVED[1].a];
  const created = `${TJ('Created by')} ${RCI.analyst}`;
  let logs = logCard('create', 'fa-plus', created, RCI.created, `<ul class="mg-0"><li>${esc(L('Relatório preparado.', 'Report prepared.'))}</li></ul>`)
    + logCard('approve', 'fa-stamp', `${TJ('Created by')} ${RCI.approver}`, RCI.approved, `<ul class="mg-0"><li>${esc(L('Relatório aprovado.', 'Report approved.'))}</li></ul><div id="event-log-preview-btns" class="d-flex align-items-center mg-t-10"><button id="btn-preview" class="btn btn-info">${esc(TJ('Preview'))}</button><button id="btn-down-report" class="btn btn-primary d-flex align-items-center justify-content-center"><i class="fa-fw fa-lg fa-solid fa-down-long"></i></button></div>`)
    + logCard('prescription', 'fa-calendar-check', created, RCI.prescribed, `<ul class="mg-0"><li>${esc(RCI.prescription())}</li></ul>`);
  if (p.sched) logs += logCard('scheduled', 'fa-calendar-days', `${TJ('Created by')} ${USER.username}`, ['13/12/2026', '10:15'], schedForm(p, false));
  if (p.sent) logs += logCard('rci', p.okd ? 'fa-lock' : 'fa-unlock', `${TJ('Updated by')} ${USER.username}`, ['15/12/2026', '09:41'], rciForm(p, false));
  if (p.okd) logs += logCard('feedback-approved', 'fa-circle-check', `${TJ('Approved by')} ${USER.username}`, ['15/12/2026', '09:52'], `<ul class="mg-0"><li>${esc(p.v.oknote || '')}</li></ul>`);
  // createAsideActions (js/report/action/init.js)
  const actions = [...(p.sched ? [] : [['schedule', TJ('Schedule')]]), ...(p.sent ? (p.okd ? [['bulletin', TJ('Bulletin')]] : []) : [['rci', TJ('Feedback')], ['archive', TJ('Archive')]])];
  const aside = `<aside id="report-timeline-logs-aside" class="p-4" style="position:absolute;right:0;top:0;width:24%;z-index:5">
    <ul class="asset-info mb-4 pd-0 list-unstyled" id="rci-info"><h5 class="mb-2 text-center">${esc(T('Asset Info'))}</h5>
      ${[['Corporation', CORP], ['Site', SITE], ['Location', `${a.area} 〉 ${a.sector} 〉 ${a.machine}`], ['Asset', a.asset], ['Functional Location', 'FL-0001']].map(([k, val]) => `<li class="mb-1"><span class="text-muted">${esc(T(k))}: </span><span>${esc(val)}</span></li>`).join('')}
      <li class="mb-1"><span class="text-muted">${esc(T('No. Report'))}: </span><span class="font-weight-bolder">${APPROVED[1].n}</span></li></ul>
    <ul class="summary pd-0 list-unstyled" id="rci-actions"${actions.length ? '' : ' style="display:none"'}><h5 class="mb-2 mt-2 text-center">${esc(T('Actions'))}</h5>${actions.map(([k, t]) => `<button class="action-btn mb-2 pointer bg-${k} btn w-100" id="act-btn-${k}">${esc(t)}</button>`).join('')}</ul></aside>`;
  const content = `<div style="position:relative;min-height:640px">${aside}<ul id="report-timeline-logs" class="mt-2" style="max-width:74%">${logs}</ul></div>`;
  let overlays = '';
  if (p.modal) overlays += modal('modal-actions', { title: esc(TJ('Feedback')), body: `<div id="modal-actions-content" class="modal-body content scroll-thin" style="max-height:62vh;overflow:auto">${rciForm(p, true)}</div>`, footer: `<button class="btn btn-secondary">${esc(T('Close'))}</button><button id="modal-save-actions" class="btn btn-primary">${esc(T('Save'))}</button>` }).replace('<div class="modal-body">', '<div>');
  if (p.smodal) overlays += modal('modal-actions', { title: esc(TJ('Schedule')), body: schedForm(p, true), footer: `<button class="btn btn-secondary">${esc(T('Close'))}</button><button id="modal-save-actions" class="btn btn-primary">${esc(T('Save'))}</button>` });
  if (p.okmodal) overlays += modal('modal-actions', { title: esc(TJ('Approve')), body: `<div class="mb-3" id="ok-note"><label>${esc(TJ('Note'))}</label><textarea id="modal-input-note" class="form-control" rows="5">${esc(p.v.oknote || '')}</textarea></div><div id="ok-file"><label class="d-block">${esc(TJ('Attachment'))}</label><div class="custom-file"><input type="file" class="custom-file-input"><label class="custom-file-label label-file">${esc(T('Choose file'))}</label></div></div>`, footer: `<button class="btn btn-secondary">${esc(T('Close'))}</button><button id="modal-save-actions" class="btn btn-primary">${esc(T('Save'))}</button>` });
  if (p.coinOpen) overlays += `<div class="dropdown-menu show" data-anchor="#cost-coin" data-place="menu" style="position:absolute">${[TJ('Brazilian real'), TJ('American Dollar'), TJ('Euro')].map((c, i) => `<a class="dropdown-item" id="coin-${i}" href="#">${esc(c)}</a>`).join('')}</div>`;
  return page({ content, overlays, modalOpen: !!(p.modal || p.smodal || p.okmodal), path: '/prescription/rci', title: 'RCI', asideApp: plAside('rci', p, [['Tools', ['Feedback', 'fa-screwdriver-wrench fa-fw', 'rci']]]), asideLeft: asideFilters('') });
}

// --- Planning > Technical Questions (report/technical-opinion: technical-opinion-prioritization.html,
// technical-opinion.html, modal-technical-opinion.html; js/report/technical-opinion) -------------------------
function pageTqList(p) {
  const head = `<div id="card-list-header" class="row w-100">${sortHead('date', 'col-1', T('Date'))}${sortHead('site', 'col-2', `${T('Corporation')} - ${T('Site')}`)}${sortHead('local', 'col-2', T('Asset No Singular'))}${sortHead('criticality', 'col-1', T('Criticality'))}${sortHead('technique', 'col-4', T('Note'))}<span id="header-edit" class="list-header-span airport-card-text-color col-1">${esc(T('Edit'))}</span><span id="header-action" class="list-header-span airport-card-text-color col-1">${esc(T('Action'))}</span></div>`;
  const cards = TQS(p.added).map(([ai, date, note, crit], i) => `<li id="tq-${i}" class="airport-card shadow row w-100 mx-1">
    <span class="col-1 card-column airport-card-text-color">${date} UTC</span><span class="col-2 card-column airport-card-text-color">${esc(SITE)}</span>
    <span class="col-2 w-100 card-column airport-card-text-color pointer">${esc(ASSETS[ai].asset)}</span><span class="col-1 card-text-strong">${crit}</span>
    <span class="col-4 text-center airport-card-text-color airport-card-ellipsis">${esc(note)}</span>
    <div class="col-1 card-column airport-card-text-color"><i id="tq-edit-${i}" class="fa-solid fa-pen-to-square card-icon card-btn pointer"></i></div>
    <div class="col-1 card-column airport-card-text-color"><i id="tq-act-${i}" class="fa-solid fa-bars card-icon card-btn pointer"></i></div></li>`).join('');
  const content = `<section id="priorization-main" class="w-100"><div id="filter-path" class="divider-text w-100 mg-t-30 SMQFont tx-12">${esc(T('FILTERED BY: '))} ${esc(SITE)}</div>${head}<ul id="cards-list" class="list-unstyled pd-0 mg-t-10">${cards}</ul></section>`;
  return page({ content, path: `/prescription/technical-opinion/prioritization${asideQ(p)}`, title: T('Technical Questions'), asideApp: plAside('technical-opinion-prioritization', p), asideLeft: plFilters(p, [...ACCESS_MANY, 'history', 'area', 'sector', 'logical_route', 'approval'], filterS2(p, 'criticality')) });
}
function pageTq(p) {
  const create = p.action === 'create', edit = create || p.action === 'edit';
  const [ai, date, note] = create ? [1, '', ''] : TQS()[0], a = ASSETS[ai], v = p.v;
  const aside = `<aside id="technical-opinion-aside-info" class="p-4 timeline-aside" style="position:absolute;right:0;top:0;width:24%"><ul class="asset-info pd-0 list-unstyled" id="tq-info"><h5 class="mb-2 text-center">${esc(T('Asset Info'))}</h5>${[['Corporation', CORP], ['Site', SITE], ['Location', `${a.area} 〉 ${a.sector} 〉 ${a.machine}`], ['Asset', a.asset]].map(([k, val]) => `<li class="mb-1"><span class="text-muted">${esc(T(k))}: </span><span>${esc(val)}</span></li>`).join('')}</ul></aside>`;
  const file = v.file ? `<div class="d-flex align-items-center gap-10"><span class="tx-12"><i class="fa-solid fa-file-image mg-r-5"></i>FOTO-EXEMPLO.jpg</span><button class="btn btn-outline-danger btn-sm" id="remove-file">${esc(T('Remove'))}</button></div>` : `<div class="custom-file"><input id="input-file" type="file" class="custom-file-input"><label for="input-file" class="custom-file-label label-file">${esc(T('Choose file'))}</label></div>`;
  const body = edit
    ? `<div id="question-date-container" class="col-12 pd-0 mb-3"><label>${esc(T('Question Date'))}</label><input id="input-date" class="form-control" value="${esc(v.date ?? (create ? '' : '14/12/2026'))}" style="max-width:220px"></div>
       <div class="mb-3" id="tq-note"><label>${esc(T('Note'))}</label><textarea id="input-note" class="form-control" rows="4">${esc(v.note ?? note)}</textarea></div>
       <div class="mb-3" id="tq-file"><label class="d-block">${esc(T('Attachment'))}</label>${file}</div>
       <div class="d-flex justify-content-end"><button id="save-technical-opinion" class="btn btn-success">${esc(T('Save'))}</button></div>`
    : `<p id="tq-note">${esc(note)}</p><div id="view-attachment-div" class="mg-b-10"><button id="view-attachment" class="btn btn-primary">${esc(T('View Attachment'))}</button></div>
       ${p.decided ? '' : `<div id="action-btns-div" class="d-flex justify-content-end gap-15"><button class="btn btn-success" id="tq-approve">${esc(T('Approve'))}</button><button class="btn btn-danger" id="tq-disapprove">${esc(T('Disapprove'))}</button></div>`}`;
  let logs = `<li class="event-log-card event-log-card-default position-relative list-unstyled" id="tq-card"><div class="d-flex"><div class="event-log-icon position-relative d-flex justify-content-center align-items-center" data-type="create"><i class="fa-fw fa-solid fa-plus log-icon"></i></div>
    <div class="event-log-card-header d-flex align-items-center">${create ? `<div id="create-text" class="font-weight-bold mg-r-10">${esc(T('Create Technical Question'))}</div>` : `<div class="event-log-time d-flex align-items-center gap-5"><span class="date font-weight-bold">${date.slice(8, 10)}/${date.slice(5, 7)}/${date.slice(0, 4)}</span><span class="time">${date.slice(11, 16)} UTC</span></div><span class="mg-l-10">${esc(TJ('Created by'))} ${esc(USER.username)}</span>`}</div></div>
    <div class="event-log-content"><div class="event-log-card-body pd-t-10">${body}</div></div></li>`;
  if (p.decided) logs += `<li class="event-log-card event-log-card-default position-relative list-unstyled" id="approval-data-page"><div class="d-flex"><div class="event-log-icon position-relative d-flex justify-content-center align-items-center" data-type="approve"><i class="fa-fw fa-solid fa-stamp log-icon"></i></div>
    <div class="event-log-card-header d-flex align-items-center"><span class="date font-weight-bold">15/12/2026</span><span class="time mg-l-5">09:41</span><span class="mg-l-10">${esc(TJ('Approved by'))} ${esc(USER.username)}</span></div></div>
    <div class="event-log-content"><div class="event-log-card-body pd-t-10"><div class="mb-2">${esc(T('Stage:'))} <span>${esc(TQ_STAGES()[1])}</span></div><strong>${esc(T('Approval Note'))}</strong><p>${esc(v.anote || '')}</p></div></div></li>`;
  const content = `<div style="position:relative;min-height:640px">${aside}<ul id="report-timeline-logs" class="mt-2 pd-0" style="max-width:72%">${logs}</ul></div>`;
  let overlays = '';
  if (p.modal) overlays += modal('modal-technical-opinion', { title: esc(`${TJ('Approve')} ${TJ('Technical Question')}`), body: `<div class="row row-xs mb-3" id="tqm-top"><div class="col-md-6" id="tqm-date"><label>${esc(T('Approval Date'))}</label><input id="modal-input-decision-date" class="form-control" value="15/12/2026"></div>
    <div class="col-md-6" id="tqm-stage"><label>${esc(T('Stage'))}</label>${nativeSelect('modal-input-stage', { options: [T('Please select one Stage'), ...TQ_STAGES()], value: v['modal-input-stage'] ?? 0, open: p.open === 'modal-input-stage', hi: p.hi })}</div></div>
    <div class="mb-3" id="tqm-note"><label>${esc(T('Note'))}</label><textarea id="modal-input-note" class="form-control" rows="4">${esc(v.anote || '')}</textarea></div>
    <div id="tqm-file"><label class="d-block">${esc(T('Attachment'))}</label><div class="custom-file"><input type="file" class="custom-file-input"><label class="custom-file-label label-file" id="tqm-pick">${esc(v.afile ? 'PARECER-EXEMPLO.pdf' : T('Choose file'))}</label></div></div>`,
    footer: `<button class="btn btn-secondary">${esc(T('Close'))}</button><button class="btn btn-primary" id="tqm-save">${esc(T('Save'))}</button>` });
  if (p.viewer) overlays += modal('modal-attach-viewer', { title: 'FOTO-EXEMPLO.jpg', size: '', body: `<div class="d-flex justify-content-center" id="tq-photo"><svg viewBox="0 0 400 240" width="100%"><rect width="400" height="240" fill="#3b4250"/><rect x="60" y="80" width="200" height="110" rx="10" fill="#5f8fb8"/><circle cx="300" cy="135" r="45" fill="#8a96a3"/><rect x="250" y="175" width="100" height="20" fill="#2a3038"/></svg></div>`, footer: `<button class="btn btn-secondary" id="viewer-close">${esc(T('Close'))}</button>` });
  if (p.toast) overlays += create ? toast(TJ('Created'), TJ('Your Technical Question has been generated successfully'), 'bg-success') : toast(TJ('Updated'), TJ('Your Technical Opinion has been updated successfully'), 'bg-success');
  return page({ content, overlays, modalOpen: !!(p.modal || p.viewer), path: `/prescription/technical-opinion/${create ? 'create' : edit ? 'edit/1' : 'action/1'}`, title: T('Technical Question'), asideApp: plAside('technical-opinion', p, [['Tools', ['Technical Question', 'fa-wrench fa-fw', 'technical-opinion']]]), asideLeft: asideFilters('') });
}

// the window of the PDFs (modal-export.html, js/report/rgp/modal.js); p.pdf = { cover, all, group, done }
const swt = (id, t, on) => `<div class="custom-control custom-switch" id="sw-${id}"><input type="checkbox" class="custom-control-input" id="${id}"${on ? ' checked' : ''}><label class="custom-control-label" for="${id}">${esc(t)}</label></div>`;
const rgpDone = () => `<div class="mt-3 text-white text-center"><div class="alert alert-success" role="alert" id="rgp-done">${esc(TJ('Due to the time and load required to issue the data, it will be sent to the email address registered with your user after completion. It may take 5 to 10 minutes for the email to arrive.'))}</div></div>`;
function rgpPdf(p) {
  const m = p.pdf;
  if (!m) return '';
  const group = (id, name, icon, type, color, label, nums) => `<div class="w-100" id="pg-${id}"><div class="d-flex justify-content-between align-items-center border-top py-2 mb-2"><span class="text-secondary tx-13 font-weight-bold"><span class="SMQFont mr-1" style="font-family:'SMQ Font',sans-serif">${icon}</span>${esc(name)}<span class="badge badge-${color} ml-2">${esc(type)}</span></span>${swt(`pdf-${id}`, label, m[id])}</div>
    <div class="d-flex flex-wrap gap-2">${nums.map(n => `<div class="custom-control custom-checkbox mr-3"><input type="checkbox" class="custom-control-input" id="r-${n}"${m[id] ? ' checked' : ''}><label class="custom-control-label" for="r-${n}">#${n}</label></div>`).join('')}</div></div>`;
  const all = t => TJ('All %(service)s Reports').replace('%(service)s', t), V = RGP_TECH()[0];
  return modal('modal-export-pdf', { title: esc(T('Export all monthly reports')), size: '', body: `<div class="d-flex justify-content-between" id="pdf-top">${swt('has-cover', T('Includes front and back cover'), m.cover)}${swt('all-reports', T('All reports'), m.all)}</div>
    ${m.all ? '' : `<div class="form-group mt-3" id="pdf-list"><label class="text-secondary tx-14">${esc(T('Select specific reports'))}</label>${group('int', V[0], V[1], T('Intervention'), 'danger', all(T('Intervention')), ['000131', '000130', '000129', '000128'])}${group('fol', V[0], V[1], T('Follow-up'), 'warning', all(T('Follow-up')), ['000127', '000125'])}</div>`}${m.done ? rgpDone() : ''}`,
    footer: `<button class="btn btn-secondary">${esc(T('Cancel'))}</button><button class="btn btn-primary" id="btn-export-pdf-confirm">${esc(T('Export'))}</button>` });
}
// the window of the email (modal-send-rgp-email.html); p.mail = { tab, tech, done }
function rgpMail(p) {
  const m = p.mail;
  if (!m) return '';
  const off = ['Vibration', 'Electrical Thermography', 'Mechanical Thermography', 'Electrical', 'Electrical Ultrasound', 'Mechanical Ultrasound', 'Leak Ultrasound', 'Sensitive'], on = ['Vibration', 'Temperature', 'Electrical'];
  const tab = (k, t) => `<li class="nav-item"><a class="nav-link${m.tab === k ? ' active' : ''}" id="tab-${k}" href="#">${esc(T(t))}</a></li>`;
  return modal('modal-send-rgp-email', { title: esc(T('Send RGP Email')), size: '', body: `${swt('rgp-has-cover', T('Includes front and back cover'), true)}<hr class="my-2">
    <ul class="nav nav-tabs nav-justified mb-3" id="rgp-tabs">${tab('off', 'Offline')}${tab('on', 'Online')}</ul><label class="font-weight-bold mb-2">${esc(T('Select Technique'))}:</label>
    <div class="row" id="rgp-techs">${(m.tab === 'on' ? on : off).map((t, i) => `<div class="col-sm-6 mb-2">${swt(`mt-${i}`, T(t), m.tech === i)}</div>`).join('')}</div>
    ${m.done ? rgpDone() : m.tech == null ? `<div class="mt-3 text-white text-center"><div class="alert alert-warning" id="rgp-need">${esc(TJ('Please select at least one technique to send'))}</div></div>` : ''}`,
    footer: `<button class="btn btn-secondary">${esc(T('Cancel'))}</button><button class="btn btn-primary" id="btn-send-rgp-email-confirm"${m.tech == null || m.done ? ' disabled' : ''}>${esc(TJ('Send'))}</button>` });
}

// --- Planning > General Report (report/rgp.html; js/report/rgp: the stacked bars by technique, the pie and the table) ---
function pageRgp(p) {
  const rows = RGP_ROWS(), techs = RGP_TECH();
  const bars = techs.map(([t, g], k) => ({ label: `${t.slice(0, 4)}  ${g}`, parts: RGP_COND.map(([, c], s) => [rows.filter(r => r.c[k] === s).length, c]) }));
  const tk = p.tech || 0;
  const pie = RGP_COND.map(([n, c], s) => [T(n), rows.filter(r => r.c[tk] === s).length, c]).filter(x => x[1]);
  const legend = RGP_COND.map(([n, c]) => `<span class="mg-r-10 tx-11"><i class="fa-solid fa-square" style="color:${c}"></i> ${esc(T(n))}</span>`).join('');
  const charts = `<div class="row section-charts-rgp mr-0 ml-0 mb-3" style="min-height:190px">
    <div class="container-history-rgp col-2 pd-x-0" id="rgp-history"><div class="divider-text mg-5">${esc(T('History'))}</div>
      <div class="row mg-0"><div class="col-6 pd-x-5"><label class="tx-11">${esc(T('Start Date'))}</label><input id="start-date" class="form-control form-control-sm" value="${esc(p.v.start || '')}"></div><div class="col-6 pd-x-5"><label class="tx-11">${esc(T('End Date'))}</label><input id="end-date" class="form-control form-control-sm" value="${esc(p.v.end || '')}"></div></div>
      <div class="divider-text mg-x-5 mg-b-5" id="rgp-month-div">${esc(T('Closed Month'))}</div><div class="pd-x-5" id="rgp-month">${nativeSelect('select-month-rgp', { options: ['2026-12', '2026-11', '2026-10', '2026-09', '2026-08', '2026-07'], value: p.v['select-month-rgp'] ?? 0, open: p.open === 'select-month-rgp', hi: p.hi })}</div></div>
    <div class="col-8 container-quantitative-techniques-chart" id="rgp-bars">${vbarsSvg('quantitative-techniques-chart', TJ('Quantitative by Technique'), TJ('Status'), bars, { w: 1067, h: 280, font: "'SMQ Font', sans-serif" })}<div class="text-center">${legend}</div></div>
    <div class="col-2 container-specific-techniques-chart p-1 position-relative" id="rgp-pie"><div class="text-center"><button class="btn btn-sm btn-secondary dropdown-toggle SMQFont" id="rgp-tech" style="font-family:'SMQ Font',sans-serif">${techs[tk][1]}</button><div class="tx-10 mt-1 text-default-color">${esc(T('Percent by Technique'))}</div></div>${donutSvg('specific-techniques-chart', techs[tk][0], pie, { w: 259, h: 220 })}</div>
  </div>`;
  const cols = ['Area', 'Sector', 'Machine', 'Asset', 'Asset Type', 'Criticality', 'Last Measure', 'Last Analysis', 'Techniques'].map(t => ({ t: TJ(t) }));
  const trs = rows.map(({ a, c }, i) => [a.area, a.sector, a.machine, a.asset, L(...a.type), ['A', 'B', 'C'][i % 3], `2026-12-${String(14 - i).padStart(2, '0')} 08:00`, `2026-12-${String(14 - i).padStart(2, '0')} 10:30`,
    `<div class="d-flex justify-content-center rgp-techniques" id="rgp-t-${i}">${c.map((s, k) => s == null ? '' : `<span class="SMQFont tx-20 text-${RGP_COND[s][2]} mg-x-2" style="font-family:'SMQ Font',sans-serif${s === 2 ? ';color:#8F1FFF' : ''}">${techs[k][1]}</span>`).join('')}</div>`]);
  const btns = `<div class="dt-buttons btn-group flex-wrap mg-b-5 align-self-start" id="rgp-btns"><button class="btn btn-secondary buttons-excel" id="rgp-excel">${esc(TJ('Export'))}</button><button class="btn btn-secondary" id="rgp-pdf">${esc(TJ('All Reports (PDF)'))}</button><button class="btn btn-secondary" id="rgp-mail">${esc(TJ('Send RGP by Email'))}</button></div>`;
  const content = `${charts}<div id="time-range-divider" class="divider-text mg-t-20 tx-14">${esc(`${TJ('Filtered By Month')}: ${p.v['select-month-rgp'] === 1 ? '2026-11' : '2026-12'}`)}</div>
    <div class="d-flex flex-column">${btns}<div class="dynamic-data-table d-flex overflow-hidden">${dtTable('table-rgp', cols, trs, { cls: 'table table-bordered w-100 tx-12 table-sm table-hover', dom: 'frt' })}</div></div>`;
  return page({ content, overlays: rgpPdf(p) + rgpMail(p), modalOpen: !!(p.pdf || p.mail), path: `/prescription/rgp${asideQ(p)}`, title: T('General Report'), asideApp: plAside('rgp', p), asideLeft: plFilters(p, [...ACCESS, 'logical_route']) });
}

// --- Planning > DR History (report/history: list.html, filters.html; js/report/history) -----------------
function pageDrHistory(p) {
  const filters = `<div class="row">${[['site', T('Site')], ['area', T('Area')], ['sector', T('Sector')], ['machine', T('Machine')], ['type', T('Asset Type')], ['asset', T('Asset')], ['tech', T('Techniques')], ['period', T('Period')], ['status', T('Status')]].map(([k, t]) => filterField('hf', [k, t, 4])).join('')}</div>
    <div class="row d-flex justify-content-end align-items-center mg-0"><button id="btn-clear-filter" class="btn btn-xs btn-outline-secondary mg-l-15">${esc(T('Clear Filters'))}</button></div>`;
  const heads = [TJ('No. Report'), TJ('Corporation'), TJ('Site'), TJ('Area'), TJ('Sector'), TJ('Machine'), TJ('Asset Type'), TJ('Asset'), TJ('Criticality'), TJ('Reference Technique'), TJ('Defects'), TJ('Work Order'), TJ('Status'), TJ('Cost'), TJ('Recommended actions'), TJ('Approval Date'), TJ('View')];
  const rows = APPROVED.map((r, i) => { const a = ASSETS[r.a]; return [r.n, CORP, 'M-PED MOBILE', a.area, a.sector, a.machine, L(...a.type), a.asset, r.crit, TJ('Vibration'), r.d.map(([c]) => `<i class="fa-solid ${CATS()[c].icon} mg-x-2"></i>`).join(''), r.os, r.days < 0 ? TJ('Closed') : r.os !== '-' ? TJ('Scheduled') : TJ('Pending'), r.days < 0 ? 'BRL 8000,00' : '-', `<i class="fa-solid fa-info-circle cursor-pointer" id="dr-act-${i}"></i>`, `${r.date} UTC`, `<i class="nav-link link-goto fa-solid fa-bars tx-16 cursor-pointer" id="dr-view-${i}"></i>`]; });
  const W = 1950, table = dtTable('dr-history-table', heads.map(t => ({ t })), rows, { cls: 'table table-bordered text-uppercase w-100 tx-12 table-sm table-hover', dom: '' });
  const content = `<div class="content pd-10"><div class="grid-content">${filterPanel(p, 'history-filters', filters)}
    <div class="mg-t-10">${dtExport('dr-excel', TJ('Export'))}
    <div style="overflow:hidden" id="dr-wrap"><div style="width:${W}px;margin-left:calc((100% - ${W}px) * ${p.hx || 0})">${table}</div></div></div></div></div>`;
  return page({ content, path: `/prescription/dr/history${asideQ(p)}`, title: T('DR History'), asideApp: plAside('dr-history', p), asideLeft: plFilters(p, [...ACCESS_MANY, 'approval_date']) });
}

const PAGES = { treemap: pageTreemap, pano: pagePano, prio: pagePrio, rci: pageRci, tqList: pageTqList, tq: pageTq, rgp: pageRgp, drHistory: pageDrHistory };
