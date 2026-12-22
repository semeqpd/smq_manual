// The pages of the Management manual, from portal_stream (main):
//   home; Management > Templates (management/template/list.html, modal.html,
//   modal_type.html; js/management/templates).
// p is the page state.

const page = (o) => ({
  html: portalPage({ user: { ...USER, admin: false }, module: 'management', ...o }),
  path: o.path, title: o.title, bodyClass: o.modalOpen ? 'modal-open' : '',
});
const backdrop = '<div class="modal-backdrop fade show"></div>';
const num = v => (LANG === 'pt' ? String(v).replace('.', ',') : String(v));
const crumb = (...items) => `<nav aria-label="breadcrumb"><ol class="breadcrumb breadcrumb-style1">${items.map((t, i) => i < items.length - 1 ? `<li class="breadcrumb-item"><a href="#">${esc(t)}</a></li>` : `<li class="breadcrumb-item active" aria-current="page">${esc(t)}</li>`).join('')}</ol></nav>`;
const mgAside = (item, p) => appAside('Management', 'management', item, asideOpts(p));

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
      <nav aria-label="breadcrumb">
        <ol class="breadcrumb breadcrumb-style1 mg-b-10">
          <li class="breadcrumb-item"><a href="#">${esc(T('Dashboard'))}</a></li>
          <li class="breadcrumb-item active" aria-current="page">${esc(T('General Indicator'))}</li>
        </ol>
      </nav>
      <h4 class="mg-b-0 tx-spacing--1">${esc(T('Welcome to Dashboard'))}</h4>
    </div>
  </div>
  <div class="row mg-b-20 mg-lg-b-25 mg-xl-b-15">${card('Management', 'briefcase')}${card('PdM Plan', 'link-2')}${card('Devices', 'monitor')}${card('Analyze', 'activity')}${card('Planning', 'file-text')}${card('Results', 'pie-chart')}${card('Analytics', 'bar-chart')}
  </div>
</div>`;
  return page({ content, path: '/', title: 'Semeq', module: null });
}

// --- Management > Templates ------------------------------------------------------------------------

const TPL_TEXT = { dark: 'default', info: 'default', primary: 'custom' };
function tplTable(p) {
  const cols = [{ t: T('Group').toUpperCase() }, { t: TJ('Asset Type') }, ...TPL_SVC.map(([, n]) => ({ t: n }))];
  const rows = TPL_ROWS().map((r, i) => [r.g, `<div class="d-flex justify-content-center align-items-center h-100-p"><span>${esc(r.t)}</span>${r.ed ? `<button class="btn-action pointer bg-transparent border-0 outline-0 mr-3 text-warning open-modal-type edit-type" id="tpl-type-${i}"><i class="fa-solid fa-pencil edit-type open-modal-type"></i></button>` : ''}</div>`,
    ...TPL_SVC.map(([id]) => { const st = r.s[id]; return `<button class="btn-open-edit text-capitalize btn btn-${st || 'secondary'}" id="tpl-${i}-${id}"${st ? '' : ' disabled'}>${esc(T(st ? TPL_TEXT[st] : 'empty'))}</button>`; })]);
  return dtTable('table-templates', cols, rows, { dom: 'fti', search: p.search || '', cls: 'table table-bordered w-100 tx-12 table-sm table-hover text-uppercase' });
}

// the window of a template (modal.html): general info, validation, the setups and the setup form
const fld = (cls, label, inner) => `<div class="${cls} mg-b-10"><label>${label}</label>${inner}</div>`;
const inp = (id, v, extra = '') => `<input id="${id}" type="text" class="form-control" value="${esc(String(v))}"${extra}>`;
const sel = (id, opts, v) => `<select id="${id}" class="custom-select">${opts.map(o => `<option${o === v ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
const divider = (t, id = '') => `<div class="divider-text tx-normal"${id ? ` id="${id}"` : ''}>${esc(t)}</div>`;
// limits of RMS, PKPK, Spec: yellow and red, bottom and top (limitExternalVertical)
function limitsV(title, type, size, v) {
  const pair = (color, label, a, b) => `${divider(label)}<div class="row">${fld('col-md-6', esc(TJ('Bottom')), inp(`${color}-bottom-${type}`, num(a)))}${fld('col-md-6', esc(TJ('Top')), inp(`${color}-top-${type}`, num(b)))}</div>`;
  return `<div class="col-${size} container-${type}" id="lim-${type}"><label class="text-uppercase d-flex justify-content-center">${esc(title)}</label>${pair('yellow', TJ('Yellow'), v[0], v[1])}${pair('red', TJ('Red'), v[2], v[3])}</div>`;
}
// limits of temperature and humidity: yellow and red (limitExternalHorizontal)
const limitsH = (title, type, y, r) => `<div class="col-12 container-${type}" id="lim-${type}"><label class="text-uppercase divider-text text-center">${esc(title)}</label><div class="row">${fld('col-md-6', esc(TJ('Yellow')), inp(`${type}-yellow`, num(y)))}${fld('col-md-6', esc(TJ('Red')), inp(`${type}-red`, num(r)))}</div></div>`;
const UP = '<i class="fa-solid fa-play fa-rotate-270"></i>', DOWN = '<i class="fa-solid fa-play fa-rotate-90"></i>';
function tplSetup(svc, k) {
  if (svc === 1) {
    const s = VIB_SETUPS[k];
    return `<div class="general-info-setup" id="setup-head"><div class="row">${fld('col-md-4', esc(TJ('Setup Type')), sel('setup-type', VIB_SETUPS.map(x => x.type), s.type))}${fld('col-md-4', esc(TJ('Number of Lines')), inp('num-line', s.lines))}${fld('col-md-4', esc(TJ('Plot Range')), inp('plot-range', s.plot))}</div>
      <div id="setup-data" class="row">${fld('col-md-3', esc(TJ('Media')), inp('media', s.media))}${fld('col-md-3', esc(TJ('Lower Freq')), inp('lower-freq', s.lo))}${fld('col-md-3', esc(TJ('Higher Freq')), inp('higher-freq', s.hi))}${fld('col-md-3', esc(TJ('High Pass')), inp('high-pass', s.hp))}</div></div>
      ${divider(TJ('Limits'), 'div-limits')}<div class="row">${limitsV(TJ('RMS'), 'rms', 6, s.rms)}${limitsV(TJ('PKPK'), 'pkpk', 6, s.pk)}</div>
      ${divider(TJ('Directions'))}<div class="row axis" id="tpl-axis">${['X', 'Y', 'Z'].map(a => `<div class="col-4 d-flex justify-content-center flex-column"><label for="axis-${a}" class="text-center">${a}</label><input type="checkbox" id="axis-${a}"${s.axis.includes(a) ? ' checked' : ''}/></div>`).join('')}</div>`;
  }
  if (svc === 5) {
    const s = ELEC_SETUPS[k];
    return `<div class="general-info-setup" id="setup-head"><div class="row">${fld('col-md-4', esc(TJ('Setup Type')), sel('setup-type', ELEC_SETUPS.map(x => x.type), s.type))}${fld('col-md-4', esc(TJ('Number of Lines')), inp('num-line', s.lines))}${fld('col-md-4', esc(TJ('Plot Range')), inp('plot-range', s.plot))}</div>
      <div id="setup-data" class="row">${fld('col-md-6', esc(TJ('Phase')), sel('phase', ['R', 'S', 'T'], s.ph))}${fld('col-md-6', esc(TJ('Type')), sel('type', ['I', 'V'], s.i))}</div></div>
      ${divider(TJ('Limits'), 'div-limits')}<div class="row">${limitsV(TJ('RMS'), 'rms', 4, s.rms)}${limitsV(TJ('PKPK'), 'pkpk', 4, s.pk)}${limitsV(TJ('Spec'), 'spec', 4, s.sp)}</div>`;
  }
  if (svc === 2) return limitsH(TJ('Temperature'), 'temperature', 70, 85) + limitsH(TJ('Humidity'), 'humidity', 80, 90);
  if (svc === 7) {
    const f = (c, l, pos, v) => fld('mg-b-10 col-md-6', `${esc(l)} ${pos === 'top' ? DOWN : UP}`, inp(`${c}-${pos}-pressure`, num(v)));
    return `<div class="col-12 container-pressure" id="lim-pressure"><label class="text-uppercase divider-text text-center">${esc(TJ('Pressure'))}</label><div class="row">${f('yellow', TJ('Yellow'), 'top', 8.5)}${f('red', TJ('Red'), 'top', 9.5)}${f('yellow', TJ('Yellow'), 'bottom', 3)}${f('red', TJ('Red'), 'bottom', 2)}</div></div>` + limitsH(TJ('Temperature'), 'temperature', 70, 85);
  }
  // oil (renderSetup): one row per parameter of the category
  return OIL_SETUPS()[k].p.map(([name, v], i) => `<div class="divider-text tx-bold">${esc(name)}</div><div class="row g-2 align-items-center oil-div-limits" id="oil-param-${i}">
    ${[[TJ('Red'), UP], [TJ('Red'), DOWN], [TJ('Yellow'), UP], [TJ('Yellow'), DOWN]].map(([l, ic], j) => `<div class="form-group col"><label>${esc(l)} ${ic}</label><input class="form-control" value="${esc(num(v[j]))}"></div>`).join('')}
    <div class="col-auto pd-t-13"><i class="fa fa-trash pd-t-10 text-danger delete-oil-param pointer" id="oil-del-${i}"></i></div></div>`).join('');
}
function tplModal(p) {
  const r = TPL_ROWS()[p.tpl.row], svc = p.tpl.svc, k = p.tpl.setup ?? 0, name = TPL_SVC.find(([id]) => id === svc)[1];
  const setups = { 1: VIB_SETUPS.map(vibDesc), 2: [TJ('Temperature')], 5: ELEC_SETUPS.map(elecDesc), 6: OIL_SETUPS().map(o => o.t), 7: [TJ('Pressure')] }[svc];
  const v = { 1: [4, 6, 8], 2: [1, 1, 1], 5: [3, 3, 3], 6: [1, 1, 1], 7: [1, 1, 1] }[svc];
  const b = (l, val) => `<div>${esc(l)}: <span class="text-capitalize text-default-color font-weight-bolder">${esc(String(val))}</span></div>`;
  const left = `<form id="general-div" class="col-lg-4">
    <div class="col-md-12 mg-b-20"><div class="general-info">
      <div id="tg-general">${divider(TJ('General Info'))}<div>${b(TJ('Asset Group'), r.g)}${b(TJ('Asset Type'), r.t.toLowerCase())}${b(TJ('Technique'), name)}${b(TJ('Version'), r.s[svc] === 'primary' ? 2 : 0)}</div></div>
      <div id="tg-last">${divider(TJ('Last Update'))}<div>${b(TJ('User'), USER.fullName)}${b(TJ('Date'), '2026-11-18 14:32')}</div></div>
    </div></div>
    <div class="col-md-12 mg-b-20" id="tg-validation">${divider(T('Validation'))}<div class="row">${[['Small', v[0]], ['Medium', v[1]], ['Large', v[2]]].map(([l, x]) => `<div class="col-4"><label class="d-block text-center">${esc(T(l))}</label><input class="int form-control" value="${x}"></div>`).join('')}</div></div>
    <div class="col-md-12" id="tg-setups"><div class="list-header"><p class="d-flex justify-content-start">${esc(T('Setup Description'))}</p></div>
      <div class="list-container-2 container-points-list"><ul id="points-list" class="list-group devices-list">${setups.map((t, i) => `<div class="d-flex"><button type="button" class="btn-points-list list-group-item list-group-item-action${i === k ? ' active' : ''}" id="setup-${i}">${esc(t)}</button><button type="button" class="btn-remove tx-10 btn-remove-link${[2, 7].includes(svc) ? ' d-none' : ''}" title="${esc(TJ('Delete setup'))}"><i class="fa-solid fa-x"></i></button></div>`).join('')}</ul></div>
      <div class="d-flex justify-content-between mg-b-10"><button type="button" id="add-setup" class="mg-t-10 ht-36 btn btn-info btn-toggle${[2, 6, 7].includes(svc) ? ' opacity-0 no-pointer-events' : ''}">${esc(T('Add Setup'))}</button><button type="button" id="save-setup" class="mg-t-10 ht-36 btn btn-success btn-toggle"${[2, 6, 7].includes(svc) ? ' disabled' : ''}>${esc(T('Save Setup'))}</button></div>
    </div>
  </form>`;
  const right = `<form id="setup-form" class="col-lg-8"><div id="detail-container"><div class="setup-details mg-t-10 mg-r-10 mg-l-10"><div id="setup-divider" class="divider-text tx-normal">Setup</div><div class="dynamic-container" id="tpl-dynamic">${tplSetup(svc, k)}</div></div></div></form>`;
  const footer = `<button type="button" class="btn btn-secondary" id="tpl-close">${esc(T('Close'))}</button><button type="button" id="add-oil-param" class="btn btn-primary btn-toggle${svc === 6 ? '' : ' d-none'}">${esc(T('Add Param'))}</button><button type="button" class="btn btn-success btn-toggle" id="save-template">${esc(T('Save template'))}</button>`;
  return modal('modal-template', { size: 'modal-dialog-centered modal-xl', title: esc(T('Manage Template')), body: `<div class="container-fluid"><div class="row">${left}${right}</div></div>`, footer });
}
// New Asset Type (modal_type.html)
function typeModal() {
  const g = ['Motor', 'Gearbox', 'Compressor', 'Pillow Block', 'Fan', 'Pump', 'Other'];
  const body = `<fieldset>
    <div class="mg-b-10" id="type-group"><label>${esc(T('Asset Group'))}</label><select id="select-group" class="custom-select"><option selected>${esc(T('Select an Asset Group'))}</option>${g.map(x => `<option>${esc(T(x).toUpperCase())}</option>`).join('')}</select></div>
    <div id="type-names">${[['English', 'en-us'], ['Portuguese', 'pt-br'], ['Spanish', 'es'], ['Chinese (Simplified)', 'zh-hans']].map(([l, id]) => `<div class="mg-b-10"><label>${esc(T('Asset Type'))} - ${esc(T(l))}</label><input id="${id}" class="form-control input-type${(LANG === 'pt' ? 'pt-br' : 'en-us') === id ? ' bd bd-primary' : ''}"></div>`).join('')}</div>
  </fieldset>`;
  const footer = `<button type="button" class="btn btn-secondary" id="type-close">${esc(T('Close'))}</button><button type="button" class="btn btn-success btn-toggle" id="save-type" disabled>${esc(T('Save'))}</button>`;
  return modal('modal-type', { size: 'modal-dialog-centered modal-md', title: esc(T('New Asset Type')), body, footer });
}
function pageTemplates(p) {
  const content = `<div class="overflow-hidden">
  <div class="d-flex align-items-center justify-content-between w-100"><div>${crumb(T('Management'), T('Templates'))}</div>
    <button class="btn-add-new btn btn-sm pd-x-5 btn-success btn-uppercase open-modal-type" id="btn-add-new"><i class="fa-solid fa-plus wd-10 mg-r-5"></i>${esc(T('Add New'))}</button></div>
  ${tplTable(p)}
</div>`;
  let overlays = '';
  if (p.tpl) overlays = tplModal(p) + backdrop;
  if (p.type) overlays = typeModal() + backdrop;
  return page({ content, overlays, modalOpen: !!(p.tpl || p.type), path: `/management/templates${asideQ(p)}`, title: T('Templates'), asideApp: mgAside('management-templates', p) });
}

// --- the filters of the aside (management/aside-left.html: common/filters.html) ----------------------
function mgFilters(p, extra = []) {
  const s2 = (key, t, ph) => `<li class="mg-t-5-f mx-wd-100" id="li-${key}">${select2(`filter_${key}`, { options: t ? [{ t, sel: true }] : [], placeholder: ph }, { cls: 'custom-select custom-select-sm custom-select-lg ht-base' })}</li>`;
  return asideFilters(`<form id="user-select-filters" name="user-select-filters" class="mx-wd-100p">
    ${s2('zone', '', TJ('All Zones'))}${s2('segment', '', TJ('All Segments'))}${s2('corp', CORP, '')}${s2('site', SITE, '')}${extra.map(e => s2(...e)).join('')}
  </form>
  <li class="nav-item mg-t-5-f mx-wd-100p"><button id="apply-user-filters" type="button" class="btn btn-primary wd-100p btn-filter">${esc(T('Search'))}</button></li>`);
}

// --- PdM Plan > Report Models (implantation/report-models/models.html, js/implantation/report-models) -
function rmTemperature(p) {
  const radio = (v, label, help) => `<div class="custom-control custom-radio mg-b-10" id="rm-opt-${v}"><input type="radio" class="custom-control-input" id="report-option-${v}"${p.rmOpt === v ? ' checked' : ''}><label class="custom-control-label" for="report-option-${v}">${esc(label)}<small class="d-block text-muted">${esc(help)}</small></label></div>`;
  return `<div class="tab-pane fade${p.tab === 'temperature' ? ' active show' : ''}" id="temperature-content">
    <div class="mg-b-20" id="rm-mandatory"><div class="custom-control custom-switch timeline-switch"><input type="checkbox" class="custom-control-input" id="mandatory-temp"${p.rmAll ? ' checked' : ''}><label class="custom-control-label tx-16 truncate" for="mandatory-temp">${esc(TJ('Create Report for all Analysis.'))}</label></div></div>
    <div id="report-option-temp" class="card mg-b-20"><div class="card-header"><h6 class="mg-b-0">${esc(TJ('Report generation by AI'))}</h6></div><div class="card-body">
      ${radio('tendency', TJ('Tendency'), TJ('Generates a report when the measurement trend indicates the limit will be exceeded, even if it has not been exceeded yet. Isolated values above the limit with a stable trend do not generate a report.'))}
      ${radio('limit', TJ('Limit'), TJ('Generates a report when the measurement exceeds the limit, regardless of the trend.'))}
      <div id="report-consecutive-div" class="d-flex align-items-center mg-l-25${p.rmOpt === 'limit' ? '' : ' d-none'}"><label for="report-consecutive-temp" class="mg-b-0 mg-r-10">${esc(TJ('Generate after'))}</label><input type="number" id="report-consecutive-temp" class="form-control wd-80" value="${p.rmCons}"><span class="mg-l-10">${esc(TJ('consecutive measurements above the red limit'))}</span></div>
    </div></div>
    <div class="card mg-b-20" id="rm-exceptions"><div class="card-header"><h6 class="mg-b-0">${esc(TJ('Exceptions'))}</h6></div><div class="card-body pd-0"><table class="table table-sm table-hover mg-b-0">
      <thead><tr><th class="wd-45p pl-3">${esc(TJ('Asset'))}</th><th class="wd-30p">${esc(TJ('Report generation by AI'))}</th><th class="wd-15p">${esc(TJ('Consecutive'))}</th><th class="wd-10p pr-3"></th></tr></thead>
      <tbody><tr><td class="align-middle pl-3">ÁREA A 〉 SETOR A1 〉 MÁQUINA 02 〉 MOTOR</td><td class="align-middle">${esc(TJ('Limit'))}</td><td class="align-middle">3</td><td class="align-middle text-right pr-3"><button class="btn btn-sm btn-icon btn-danger"><i class="fa-solid fa-trash"></i></button></td></tr></tbody>
      <tbody><tr><td class="align-middle pl-3"><select class="custom-select custom-select-sm"><option></option></select></td><td class="align-middle"><select class="custom-select custom-select-sm"><option>${esc(TJ('Tendency'))}</option></select></td><td class="align-middle"><input type="number" class="form-control form-control-sm wd-80" value="1" disabled></td><td class="align-middle text-right pr-3"><button class="btn btn-sm btn-icon btn-success" id="add-exception-temp"><i class="fa-solid fa-plus"></i></button></td></tr></tbody>
    </table></div></div>
  </div>`;
}
const rmSwitchTab = (id, key, label, on) => `<div class="tab-pane fade${on ? ' active show' : ''}" id="${id}-content"><div class="mg-b-20" id="rm-mandatory-${id}"><div class="custom-control custom-switch timeline-switch"><input type="checkbox" class="custom-control-input" id="${key}" checked><label class="custom-control-label tx-16 truncate" for="${key}">${esc(TJ('Create Report for all Analysis.'))}</label></div></div>${label}</div>`;
function pageReportModels(p) {
  const langs = [['English', 'en-us'], ['Portuguese', 'pt-br'], ['Spanish', 'es'], ['Simplified Chinese', 'zh-hans']].map(([l, v]) => `${T(l)} (${v})`);
  const units = [T('Metric'), T('Imperial'), T('Mixed')];
  const tab = (id, label) => `<li class="nav-item"><a class="nav-link tab-link pointer${p.tab === id ? ' active' : ''}" id="${id}-tab">${esc(label)}</a></li>`;
  const content = `<main class="w-100"><section id="defaults-section">
  <fieldset class="form-fieldset bg-transparent d-flex flex-column mg-b-25" id="rm-general"><legend class="text-secondary bg-transparent">${esc(T('General'))}</legend>
    <form class="d-flex gap-20 align-items-end">
      <div id="rm-lang"><label for="language">${esc(T('Language'))}</label>${nativeSelect('language', { options: langs, value: p.v.language, open: p.open === 'language', hi: p.hi })}</div>
      <div id="rm-unit"><label for="unit_system">${esc(T('Unit System'))}</label>${nativeSelect('unit_system', { options: units, value: p.v.unit_system, open: p.open === 'unit_system', hi: p.hi })}</div>
      <button type="button" class="btn btn-success ht-50p" id="save-general">${esc(T('Save'))}</button>
    </form>
  </fieldset>
  <ul class="nav nav-tabs" id="config-tabs" role="tablist">${tab('temperature', TJ('Temperature'))}${tab('oil', TJ('Oil'))}${tab('ultrasound', TJ('Ultrasound'))}</ul>
  <div class="tab-content bd bd-gray-300 bd-t-0 pd-20 pos-relative" id="config-tabs-content">
    ${rmTemperature(p)}${rmSwitchTab('oil', 'mandatory', '', p.tab === 'oil')}${rmSwitchTab('ultrasound', 'mandatory-ultr', '', p.tab === 'ultrasound')}
  </div>
</section></main>`;
  let overlays = '';
  if (p.toast) overlays = toast(TJ('Success'), '', 'bg-success');
  return page({ content, overlays, path: `/implantation/report-models${asideQ(p)}`, title: T('Report Models'), module: 'pdm', asideApp: appAside('Pdm Plan', 'pdm', 'management-report-models', asideOpts(p)), asideLeft: mgFilters(p) });
}

// --- PdM Plan > Asset Label (implantation/asset-label: list.html, filters.html, modal.html) --------
function labelFilters(p) {
  const f = (key, label, col, sel = []) => `<div class="form-group col-xl-${col}" id="lf-${key}"><label class="d-block">${esc(T(label))}</label>${select2(`lf-sel-${key}`, { options: sel.map(t => ({ t, sel: true })) }, { multiple: true })}</div>`;
  return `<div class="row">${f('area', 'Area', 4, p.lfArea ? ['ÁREA A'] : [])}${f('sector', 'Sector', 4)}${f('machine', 'Machine', 4)}${f('criticality', 'Criticality', 2)}${f('asset_type', 'Asset Type', 4)}${f('asset', 'Asset', 6)}</div>
  <div class="row d-flex justify-content-end align-items-center mg-0">
    <button id="btn-clear-hidden" class="btn btn-xs btn-outline-secondary mg-l-15">${esc(T('Clear Black List'))}</button>
    <button id="btn-clear-filter" class="btn btn-xs btn-outline-secondary mg-l-15">${esc(T('Clear Filters'))}</button>
    <button id="open-asset-print-params" class="btn btn-xs btn-outline-success mg-l-15">${esc(T('Print Filtered'))}</button>
  </div>`;
}
const labelRows = p => ASSETS.filter(a => !p.lfArea || a[0] === 'ÁREA A');
function labelModal(p) {
  const rows = labelRows(p).filter((a, i) => !p.hidden.includes(i));
  const body = `<div id="asset-form" class="mb-2">
    <div class="position-relative mb-2"><input type="text" class="form-control" id="search-asset-input" placeholder="${esc(T('Search Asset'))}"></div>
    <div class="overflow-auto asset-list-container" id="label-list"><table class="table table-bordered table-hover text-center"><thead class="thead-secondary position-sticky"><tr><th>${esc(T('Area'))}</th><th>${esc(T('Sector'))}</th><th>${esc(T('Machine'))}</th><th>${esc(T('Asset'))}</th></tr></thead>
      <tbody class="asset-list">${rows.map(a => `<tr><td>${a[0]}</td><td>${a[1]}</td><td>${a[2]}</td><td>${a[4]}</td></tr>`).join('')}</tbody></table></div>
    <div class="text-center text-light font-weight-bold mt-2" id="total-assets-container"><span id="total-assets">${rows.length} Assets listed</span></div>
  </div>`;
  const footer = `<button type="button" class="btn btn-secondary" id="label-close">${esc(T('Close'))}</button><button type="button" id="btn-export-labels" class="btn btn-outline-primary d-flex align-items-center justify-content-center"><span class="me-2">${esc(T('Export'))}</span><i class="fa-solid fa-circle-down fa-lg mg-l-8"></i></button>`;
  return modal('modal-asset-print-params', { title: T('Print Label Assets'), body, footer, size: 'modal-lg' });
}
function pageAssetLabel(p) {
  const cols = ['Area', 'Sector', 'Machine', 'Criticality', 'Asset'].map(t => ({ t: T(t).toUpperCase() })).concat([{ t: TJ('Black List').toUpperCase(), sort: false }]);
  const rows = labelRows(p).map((a, i) => [a[0], a[1], a[2], a[3], a[4], `<input class="input-hide-row pointer" id="hide-${i}" type="checkbox"${p.hidden.includes(i) ? ' checked' : ''}>`]);
  const content = `<div class="assets-content dynamic-data-layout d-flex flex-column h-100 overflow-hidden">
    ${accordion('asset-label-filters', T('Filters'), labelFilters(p), { open: true, border: true, bodyClass: 'filter-accordion pd-10' })}
    <div class="dynamic-data-table d-flex overflow-hidden mg-t-10">${dtTable('table-asset-label', cols, rows, { cls: 'table table-bordered w-100 tx-12 table-sm table-hover text-uppercase' })}</div>
  </div>`;
  return page({ content, overlays: p.label ? labelModal(p) : '', modalOpen: !!p.label, path: `/implantation/asset/label${asideQ(p)}`, title: T('Asset Label'), module: 'pdm', asideApp: appAside('Pdm Plan', 'pdm', 'management-asset-label', asideOpts(p)), asideLeft: mgFilters(p) });
}

// --- PdM Plan > Sleep Time (implantation/sleep-time: list.html, filters.html, modal.html) ----------
function sleepFilters(p) {
  const f = (key, label, col, sel = []) => `<div class="form-group col-xl-${col}" id="sf-${key}"><label class="d-block">${esc(T(label))}</label>${select2(`sf-sel-${key}`, { options: sel.map(t => ({ t, sel: true })) }, { multiple: true, cls: 'w-100 form-control' })}</div>`;
  return `<div class="row">${f('area', 'Area', 4)}${f('sector', 'Sector', 4)}${f('machine', 'Machine', 4, p.sfMachine ? ['MÁQUINA 01'] : [])}${f('criticality', 'Criticality', 2)}${f('asset_type', 'Asset Type', 4)}${f('asset', 'Asset', 6)}${f('device', 'Device', 3)}${f('device_type', 'Device Type', 3)}${f('model', 'Model', 2)}${f('version', 'Version', 2)}${f('sleep_time', 'Sleep Time', 2)}</div>
  <div class="row d-flex justify-content-end align-items-center mg-0">
    <button id="btn-clear-hidden" class="btn btn-xs btn-outline-secondary mg-l-15">${esc(T('Clear Black List'))}</button>
    <button id="btn-clear-filter" class="btn btn-xs btn-outline-secondary mg-l-15">${esc(T('Clear Filters'))}</button>
    <button id="open-device-params-multi" class="btn btn-xs btn-outline-warning mg-l-15">${esc(T('Edit Filtered'))}</button>
  </div>
  <div class="text-center tx-12-f pt-3" id="sleep-note">${esc(T('Information marked with an asterisk (*) indicates data that is subject to variation based on measurement. Any changes will only be reflected after the device performs its next measurement'))}</div>`;
}
const sleepIdx = p => ASSETS.map((a, i) => i).filter(i => !p.sfMachine || ASSETS[i][2] === 'MÁQUINA 01');
function sleepModal(p) {
  const rows = sleepIdx(p).map(i => SENSORS[i]);
  const v = p.v.sleep_time ?? '';
  const body = `<div id="device-form" class="mb-2">
    <div class="position-relative" id="sleep-input"><input type="text" class="form-control${v ? '' : ' field-empty'}" name="sleep_time" id="sleep_time" value="${esc(v)}"><button class="btn-aux position-absolute password-icon bg-transparent border-0" id="sleep-info"><i class="fa-solid fa-circle-info text-secondary"></i></button></div>
    <p class="info-err-sleep-time text-danger mt-1 font-weight-bolder"></p>
    <div class="overflow-auto device-list-container"><table class="table table-bordered table-hover text-center" id="sleep-list"><thead class="thead-secondary position-sticky"><tr><th>${esc(T('Device'))}</th><th>${esc(T('Version'))}</th><th>${esc(T('Model'))}</th><th>${esc(T('Process Type'))}</th></tr></thead>
      <tbody>${rows.map(s => `<tr><td>${s.sn}</td><td>${s.version}</td><td>${s.model}</td><td>${s.proc}</td></tr>`).join('')}</tbody></table></div>
  </div>`;
  const footer = `<button type="button" class="btn btn-secondary" id="sleep-close">${esc(T('Close'))}</button><button type="button" class="btn btn-success" id="save-device-params-multi"${v ? '' : ' disabled'}>${esc(T('Save'))}</button>`;
  let o = modal('modal-device-params-multi', { title: T('Edit Sleep Time'), body, footer });
  if (p.sleepTip) o += tipOver('#sleep-info', `<span>min: ${SLEEP_MIN} s</span><br><span>max: ${SLEEP_MAX} s</span>`);
  return o;
}
function pageSleepTime(p) {
  const cols = ['Area', 'Sector', 'Machine', 'Asset', 'Asset Type', 'Criticality', 'Device', 'Device Type', 'Model', 'Version', 'Sleep Time', 'Last Measure'].map(t => ({ t: (t === 'Sleep Time' ? T(t) : TJ(t)).toUpperCase() })).concat([{ t: TJ('Black List').toUpperCase(), sort: false }]);
  const types = ['MOTOR ELÉTRICO', 'REDUTOR', 'MOTOR ELÉTRICO', 'BOMBA CENTRÍFUGA', 'MOTOR ELÉTRICO', 'VENTILADOR', 'COMPRESSOR', 'MANCAL'];
  const rows = sleepIdx(p).map(i => { const a = ASSETS[i], s = SENSORS[i]; return [a[0], a[1], a[2], a[4], types[i], a[3], s.sn, s.type, s.model, s.version, `<span id="sleep-${i}">${(p.saved && p.saved[i]) || s.sleep}</span>`, s.last, `<input class="input-hide-row pointer" type="checkbox">`]; });
  const content = `<div class="devices-content">
    <h4 class="mt-3">${esc(T('Devices Sleep Time'))}</h4>
    ${accordion('devices-filters', T('Filters'), sleepFilters(p), { open: true, border: true, bodyClass: 'filter-accordion pd-10' })}
    <div class="dynamic-data-layout d-flex h-100 overflow-hidden mg-t-10"><div class="dynamic-data-table d-flex overflow-hidden w-100">${dtTable('table-devices', cols, rows, { cls: 'table table-bordered w-100 tx-12 table-sm table-hover text-uppercase' })}</div></div>
  </div>`;
  let overlays = p.sleep ? sleepModal(p) : '';
  if (p.toast) overlays += toast(TJ('Success'), TJ('Updated sleep time, within hours the devices will be updated'), 'bg-success');
  return page({ content, overlays, modalOpen: !!p.sleep, path: `/implantation/device/sleep_time${asideQ(p)}`, title: T('Devices Sleep Time'), module: 'pdm', asideApp: appAside('Pdm Plan', 'pdm', 'management-devices', asideOpts(p)), asideLeft: mgFilters(p) });
}

// --- Analyze > Status Asset (analyze/batch-status: list.html, filters.html, modal.html) ------------
function statusFilters(p) {
  const f = (key, label, sel = []) => `<div class="form-group col-xl-3" id="bf-${key}"><label class="d-block">${esc(T(label))}</label>${select2(`bf-sel-${key}`, { options: sel.map(t => ({ t, sel: true })) }, { multiple: true, cls: 'w-100 form-control' })}</div>`;
  return `<div class="row">${f('service', 'Technique', p.bfSvc ? [TJ('Temperature')] : [])}${f('area', 'Area', p.bfArea ? ['ÁREA A'] : [])}${f('sector', 'Sector')}${f('machine', 'Machine')}${f('asset_type', 'Asset Type')}${f('asset', 'Asset')}${f('criticality', 'Criticality')}</div>
  <div class="row d-flex justify-content-end align-items-center mg-0">
    <button id="btn-clear-filter" class="btn btn-xs btn-outline-secondary mg-l-15">${esc(T('Clear Filters'))}</button>
    <button id="open-modal-batch-status" class="btn btn-xs btn-outline-warning mg-l-15">${esc(T('Edit Filtered'))}</button>
  </div>`;
}
const statusRows = p => ASSETS.map((a, i) => i).filter(i => !p.bfArea || ASSETS[i][0] === 'ÁREA A');
function statusModal(p) {
  const act = [T('Justify'), T('Analyze'), T('Cancel Justification')];
  const a = p.v.action ?? 0;
  const byArea = {};
  statusRows(p).forEach(i => { byArea[ASSETS[i][0]] = (byArea[ASSETS[i][0]] || 0) + 1; });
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
  const types = ['MOTOR ELÉTRICO', 'REDUTOR', 'MOTOR ELÉTRICO', 'BOMBA CENTRÍFUGA', 'MOTOR ELÉTRICO', 'VENTILADOR', 'COMPRESSOR', 'MANCAL'];
  const rows = statusRows(p).map(i => { const a = ASSETS[i]; return [a[0], a[1], a[2], types[i], a[4], a[3], TJ('Temperature').toUpperCase()]; });
  const content = `<div class="row row-xs pd-0 mg-0"><div class="col-12"><div class="batch-list-content dynamic-data-layout d-flex flex-column h-100 overflow-hidden">
    ${accordion('batch-filters', T('Filters'), statusFilters(p), { open: true, border: true, bodyClass: 'filter-accordion pd-10' })}
    <div class="dynamic-data-table d-flex overflow-hidden mg-t-10">${dtTable('table-batch', cols, rows, { cls: 'table table-bordered w-100 tx-12 table-sm table-hover text-uppercase' })}</div>
  </div></div></div>`;
  let overlays = p.bs ? statusModal(p) : '';
  if (p.toast) overlays += toast(TJ('Success'), TJ('Updated sleep time, within hours the devices will be updated'), 'bg-success');
  const extra = [['period', '2026-12', ''], ['logical_route', '', TJ('All Assets')], ['asset_status', TJ('All status'), '']];
  return page({ content, overlays, modalOpen: !!p.bs, path: `/analyze/batch/status/asset${asideQ(p)}`, title: T('Batch Status Asset'), module: 'analyze', asideApp: appAside('Analyze', 'analyze', 'management-batch-status-asset', asideOpts(p)), asideLeft: mgFilters(p, extra) });
}

// --- Management > Biller (management/biller/list.html, js/management/biller) ------------------------
const sumV = list => list.reduce((s, v) => s.map((x, k) => x + v[k]), BILLER_COLS.map(() => 0));
const billerVals = (v, bold) => v.map(n => n ? `<span class="biller-col-val airport-card-text-color mt-1 ${bold ? 'tx-semibold' : ''}">${n}</span>` : '<span class="biller-col-val airport-card-text-color biller-zero">—</span>').join('');
function pageBiller(p) {
  const areaV = a => sumV(a.sectors.map(s => s.v)), siteV = s => sumV(s.areas.map(areaV));
  const sector = s => `<li class="biller-row biller-row--sector d-flex align-items-center w-100 pd-t-4 pd-r-4 pd-b-8"><span class="biller-col-name d-flex align-items-center tx-11 airport-card-text-color mt-1">${s.sector}</span>${billerVals(s.v)}</li>`;
  const area = (a, si, ai) => { const op = p.openAreas.includes(`${si}-${ai}`); return `<li><div class="biller-row biller-row--area d-flex align-items-center w-100 pd-t-4 pd-r-4 pd-b-8 cursor-pointer" id="b-area-${si}-${ai}" role="button" aria-expanded="${op}"><span class="biller-col-name d-flex align-items-center tx-11 tx-semibold airport-card-text-color mt-1"><i class="fa-solid fa-chevron-right biller-chevron"></i>${a.area}</span>${billerVals(areaV(a), true)}</div><ul class="biller-children${op ? ' open' : ''}">${a.sectors.map(sector).join('')}</ul></li>`; };
  const site = (s, si) => { const op = p.openSites.includes(si); return `<li class="biller-site-item"><div class="airport-card biller-row biller-row--site d-flex align-items-center w-100 pd-t-4 pd-r-4 pd-b-8 cursor-pointer tx-bold" id="b-site-${si}" role="button" aria-expanded="${op}"><span class="biller-col-name d-flex align-items-center tx-11 airport-card-text-color mt-1"><i class="fa-solid fa-chevron-right biller-chevron"></i>${s.site}</span>${billerVals(siteV(s))}</div><ul class="biller-children${op ? ' open' : ''}">${s.areas.map((a, ai) => area(a, si, ai)).join('')}</ul></li>`; };
  const total = `<li class="biller-site-item"><div class="airport-card biller-row biller-row--site biller-row--total d-flex align-items-center w-100 pd-t-4 pd-r-4 pd-b-8 tx-semibold" id="b-total"><span class="biller-col-name tx-11 airport-card-text-color mt-1">TOTAL</span>${billerVals(sumV(BILLER.map(siteV)))}</div></li>`;
  const content = `<nav aria-label="breadcrumb"><ol class="breadcrumb breadcrumb-style1"><li class="breadcrumb-item"><a href="#">${esc(T('Management'))}</a></li><li class="breadcrumb-item active">${esc(T('Biller'))}</li></ol></nav>
<section id="biller-main" class="w-100 d-flex flex-column">
  <div id="biller-export"><div class="dt-buttons btn-group flex-wrap"><button class="btn btn-secondary buttons-excel buttons-html5 mb-2 mt-2" id="biller-excel" type="button"><span>${esc(TJ('Export'))}</span></button></div></div>
  <div id="card-list-header" class="biller-row d-flex align-items-center w-100 pd-t-4 pd-r-4 pd-b-8 mb-2 tx-semibold tx-11"><span class="biller-col-name airport-card-text-color">${esc(T('Site/Area/Sector'))}</span>${BILLER_COLS.map((c, k) => `<span class="biller-col-val airport-card-text-color" id="b-col-${k}">${esc(T(c))}</span>`).join('')}</div>
  <ul id="cards-list" class="flex-grow-1 overflow-auto pd-0 mb-0 w-100">${BILLER.map(site).join('')}${total}</ul>
</section>`;
  return page({ content, path: `/management/biller${asideQ(p)}`, title: T('Biller'), asideApp: mgAside('management-biller', p), asideLeft: mgFilters(p, [['period', '2026-12', '']]) });
}

// --- Management > Oil Tools > Print Label (management/print-label/create.html, js/management/labels) --
function pageLabel(p) {
  const step = (n, title, text) => `<div class="guide-step mb-4 p-3"><div class="step-header d-flex align-items-start"><span class="badge bg-warning text-dark me-3 mr-3 fs-6">${n}</span><div><h6 class="mb-2">${esc(T(title))}</h6><p class="mb-2">${esc(T(text))}</p></div></div></div>`;
  const guide = `<div class="alert alert-info"><i class="fas fa-info-circle me-2"></i> ${esc(T('The Zebra printer must be directly connected to a computer with internet access.'))}</div>
    ${step(1, 'Download the Installer', 'Download the installer from the button below and run the downloaded file:').replace('</p></div>', `</p><span class="btn btn-sm btn-outline-primary mr-2" id="zebra-download"><i class="fas fa-download me-1"></i> ${esc(T('Download Zebra Browser Print'))}</span></div>`)}
    ${step(2, 'Initial Setup', 'Select the "Create a desktop shortcut" checkbox and click "Next >"')}
    ${step(3, 'Install', 'Click the "Install" button')}
    ${step(4, 'Finish Installation', 'Check the "Launch Zebra Browser Print" option and click the "Finish" button')}`;
  const content = `<div class="d-flex gap-4">
  <div class="col-6">
    ${crumb(T('Management'), T('Print Label'))}
    <p>${esc(T('Label Example'))}</p>
    <div class="d-flex flex-column rounded shadow p-1 border mb-3 border-secondary label-container" id="label-example"><div class="border border-dark p-2 rounded shadow">
      <div class="d-flex justify-content-center"><img src="${IMG.logoDark}" alt="SEMEQ" class="img-fluid"></div>
      <div class="d-flex flex-column"><div class="d-flex flex-column align-items-center justify-content-center"><img src="${IMG.barcode}" alt="Barcode" class="img-fluid label-barcode"><span>12345678</span></div></div>
    </div></div>
    <form id="form-print-label"><div class="row"><div class="col-xl-6 col-lg-6 col-12 mb-4 field" id="pl-quantity"><label for="quantity">${esc(T('Quantity'))} *</label><input id="quantity" class="form-control" type="text" value="${esc(p.v.quantity || '')}"></div></div>
      <button type="button" class="btn btn-success" id="print-label">${esc(T('Print'))}</button></form>
  </div>
  <div class="col-6 d-flex justify-content-center align-items-start"><div class="installation-guide w-100 p-3"><div class="card border-secondary">
    <div class="card-header" id="guideHeader"><h5 class="mb-0"><button class="btn btn-link${p.guide ? '' : ' collapsed'} w-100 text-start d-flex align-items-center justify-content-between title-btn-installation" type="button" id="zebra-guide"><span><i class="fas fa-book me-2 mr-2"></i>${esc(T('Zebra Installation Guide'))}</span><i class="fas fa-chevron-down"></i></button></h5></div>
    <div id="guideCollapse" class="collapse${p.guide ? ' show' : ''}"><div class="card-body scroll-thin" id="guide-body">${guide}</div></div>
  </div></div></div>
</div>`;
  const overlays = p.toast === 'found' ? toast(TJ('Success'), TJ('Printer found'), 'bg-success') : p.toast ? toast(TJ('Success'), TJ('Label(s) created successfully'), 'bg-success') : '';
  return page({ content, overlays, path: `/management/label/print${asideQ(p)}`, title: T('Print Label'), asideApp: mgAside('management-print-label', p) });
}

// --- PdM Plan > Baseline (implantation/baseline, modals/modal-oil-limits.html, js/common/oilLimits.js) --
function baselineLimits() {
  const head = `<thead><tr><th rowspan="2" class="w-30">${esc(T('Parameter'))}</th><th id="col-bsln" colspan="5" class="w-35 c-bsln">${esc(T('Baseline'))}</th></tr>
    <tr><th class="c-bsln c-analysis" id="bl-analysis">${esc(T('Analysis'))}</th>${['Red Bottom', 'Yellow Bottom', 'Yellow Top', 'Red Top'].map((t, k) => `<th class="c-bsln" id="bl-h-${k}">${esc(T(t))}</th>`).join('')}</tr></thead>`;
  const rows = BSLN_LIMITS().map((r, i) => `<tr id="tr-${i}" class="limit-row"><td class="w-20">${esc(r[0])}</td><td><input disabled class="table-input form-control" value="${r[1]}"></td>${r.slice(2).map((v, k) => `<td><input id="lim-${i}-${k}" class="table-input form-control" value="${v}"></td>`).join('')}</tr>`).join('');
  const body = `<div class="table-scrollable w-100"><table id="oil-limits-table" class="table-bordered table-hover table-centered w-100 text-center">${head}<tbody id="oil-table-body">${rows}</tbody></table></div>`;
  const footer = `<div class="mg-0"><button type="button" class="btn btn-success btn-toggle" id="btn-save-limits">${esc(T('Save'))}</button></div>`;
  return modal('modal-oil-limits', { title: T('Asset Limits'), body, footer, size: 'modal-xl' });
}
function baselineAssets() {
  const rows = [0, 1, 4].map(i => { const a = ASSETS[i]; return `<tr><td>${a[0]}</td><td>${a[1]}</td><td>${a[2]}</td><td>${a[4]}</td><td>${['MOTOR ELÉTRICO', 'REDUTOR', '', '', 'MOTOR ELÉTRICO'][i]}</td></tr>`; }).join('');
  const body = `<div class="table-scrollable table-responsive w-100"><table id="oil-assets-table" class="table-bordered table-hover table-centered w-100 text-center"><thead><tr>${['Area', 'Sector', 'Machine', 'Asset', 'Asset Type'].map(t => `<th class="w-20 tx-16">${esc(T(t))}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
  return modal('modal-assets', { title: T('Linked Asset'), body, footer: `<button type="button" class="btn btn-secondary" id="ba-close">${esc(T('Close'))}</button>`, size: 'modal-xl' });
}
function pageBaseline(p) {
  const cols = ['Sample', 'Lubricant', 'Manufacturer', 'Batch', 'Collected At', 'Updated At', 'Manufacturing', 'Validate', 'Asset', 'Limits'].map(t => ({ t: TJ(t).toUpperCase() }));
  const rows = BASELINES.map((b, i) => [...b, `<i class="fa-solid fa-eye tx-16 dataTable-btn" id="bl-eye-${i}"></i>`, `<i class="fa-solid fa-sliders tx-16 dataTable-btn" id="bl-lim-${i}"></i>`]);
  const f = (key, label) => `<div class="form-group col-xl-4" id="blf-${key}"><label class="d-block">${esc(T(label))}</label>${select2(`blf-sel-${key}`, { options: [] }, { multiple: true })}</div>`;
  const filters = `<div class="row">${f('sample_id', 'Sample')}${f('lubricant', 'Lubricant')}${f('batch', 'Batch')}</div><div class="row d-flex justify-content-end align-items-center mg-0"><button id="btn-clear-filter" class="btn btn-xs btn-outline-secondary mg-l-15">${esc(T('Clear Filters'))}</button></div>`;
  const content = `<div class="baselines-content dynamic-data-layout d-flex flex-column h-100 overflow-hidden">
    <h4 class="mt-3">${esc(T('Oil Baselines'))}</h4>
    ${accordion('baseline-filters', T('Filters'), filters, { open: true, border: true, bodyClass: 'filter-accordion pd-10' })}
    <div class="dynamic-data-table d-flex overflow-hidden mg-t-10">${dtTable('table-baselines', cols, rows, { cls: 'table table-bordered w-100 tx-12 table-sm table-hover text-uppercase' })}</div>
  </div>`;
  let overlays = p.bl === 'limits' ? baselineLimits() : p.bl === 'assets' ? baselineAssets() : '';
  if (p.toast) overlays += toast(TJ('Limits Updated Successfully!'), '', 'bg-success');
  return page({ content, overlays, modalOpen: !!p.bl, path: `/implantation/baseline${asideQ(p)}`, title: T('Baseline'), module: 'pdm', asideApp: appAside('Pdm Plan', 'pdm', 'management-baseline', asideOpts(p)), asideLeft: mgFilters(p) });
}

// --- Results > Samples Status (results/samples-transit, js/results/samples-transit) -----------------
function transitModal() {
  const box = (label, inner, id) => `<div class="pd-15 rounded border" id="${id}"><label class="d-block tx-semibold tx-12 text-muted mg-b-5">${esc(T(label))}</label>${inner}</div>`;
  const body = `<div class="d-flex flex-column flex-lg-row mg-b-15"><div class="flex-fill mg-b-15 mg-lg-b-0 mg-lg-r-15">${box('Carrier Site', '<div class="tx-15 tx-medium">TRANSPORTADORA EXEMPLO</div>', 'tr-carrier')}</div>
    <div class="flex-fill">${box('Tracking Code', `<div class="d-flex align-items-center justify-content-between"><div class="tx-15 tx-medium mg-r-10">XX000000001BR</div><button id="btn-copy-tracking-code" type="button" class="btn btn-outline-primary btn-sm"><i class="fa-solid fa-copy"></i></button></div>`, 'tr-code')}</div></div>
    ${box('Packed', '<div class="tx-15 tx-medium scroll-thin samples-transit-related-samples">1-00001-0007<br>1-00001-0008</div>', 'tr-packed')}`;
  return modal('modal-dispatched-sample', { title: T('Sample In Transit'), body, footer: `<button type="button" class="btn btn-secondary" id="tr-close">${esc(T('Close'))}</button>`, size: '' });
}
function pageSamples(p) {
  const months = ['2026-10', '2026-11', '2026-12'];
  const stOrder = ['Collected', 'In Transit', 'In Processing', 'Under Analysis', 'Analyzed', 'Justified'];
  const counts = { '2026-10': [0, 0, 0, 0, 6, 1], '2026-11': [0, 0, 0, 1, 1, 1], '2026-12': [1, 2, 1, 0, 0, 0] };
  const bars = vbarsSvg('st-bars', TJ('Samples by Status'), TJ('Samples'), months.map(m => ({ label: m, parts: counts[m].map((v, k) => [v, SAMPLE_ST[stOrder[k]][1]]) })), { h: 170 });
  const donut = donutSvg('st-donut', '', stOrder.map((s, k) => [TJ(s), SAMPLES.filter(x => x[5] === s).length, SAMPLE_ST[s][1]]).filter(x => x[1]), { h: 170 });
  const ivBars = vbarsSvg('iv-bars', `${TJ('Between collections')} - 2026-12`, TJ('Samples'), INTERVALS.map(([k, l, c]) => ({ label: TJ(l), parts: [[SAMPLES.filter(x => x[4] === k).length, c]] })), { h: 170 });
  const dash = `<div id="dashboard" class="samples-status-chart-grid d-flex"><div class="samples-status-bars-chart flex-fill" style="height:170px">${bars}</div><div class="samples-status-donut-chart" style="height:170px;width:22%">${donut}</div><div class="samples-status-bars-chart flex-fill" style="height:170px">${ivBars}</div></div>`;
  const f = (key, label, sel = []) => `<div class="form-group col-xl-3" id="ssf-${key}"><label class="d-block">${esc(T(label))}</label>${select2(`ssf-sel-${key}`, { options: sel.map(t => ({ t, sel: true })) }, { multiple: true })}</div>`;
  const filters = `<div class="row">${f('corp', 'Corporation', [CORP])}${f('site', 'Site', [SITE])}${f('area', 'Area')}${f('sector', 'Sector')}${f('machine', 'Machine')}${f('asset', 'Asset')}${f('status', 'Status')}${f('sample', 'Sample Number')}${f('interval', 'Collection interval')}</div>
    <div class="row d-flex justify-content-end align-items-center mg-0"><button id="btn-clear-filter" class="btn btn-xs btn-outline-secondary mg-l-15">${esc(T('Clear Filters'))}</button></div>`;
  const iv = s => { if (s[3] == null) return '-'; const c = INTERVALS.find(x => x[0] === s[4]); return `<span style="color:${c[3]};font-weight:600">${s[3]}</span>`; };
  const icon = (s, i) => { const [ic, c] = SAMPLE_ST[s[5]]; return `<a href="#" id="st-${i}" style="color:${c}"><i class="fa-solid ${ic}"></i></a>`; };
  const cols = ['Corporation', 'Site', 'Area', 'Sector', 'Machine', 'Asset', 'Sample Number', 'Collected At'].map(t => ({ t: TJ(t).toUpperCase() })).concat([{ t: `${TJ('Between collections')} (min)`.toUpperCase() }, { t: TJ('Status').toUpperCase() }, { t: TJ('Historic').toUpperCase(), sort: false }]);
  const rows = SAMPLES.map((s, i) => { const a = ASSETS[s[0]]; return [CORP, SITE, a[0], a[1], a[2], a[4], s[1], s[2], iv(s), icon(s, i), `<a href="#" class="text-primary" id="hist-${i}"><i class="fa-solid fa-clock-rotate-left"></i></a>`]; });
  const exportBtn = `<div class="dt-buttons btn-group flex-wrap mg-b-5 align-self-start"><button class="btn btn-secondary buttons-excel buttons-html5" id="ss-excel" type="button"><span>${esc(TJ('Export'))}</span></button></div>`;
  const content = `<div class="samples-content">
    ${accordion('samples-transit-dashboard', T('dashboards'), dash, { open: true })}
    ${accordion('samples-transit-filters', T('Filters'), filters, { open: true, border: true, bodyClass: 'filter-accordion pd-10' })}
    <div class="dynamic-data-layout d-flex flex-column h-100 overflow-hidden mg-t-10">${exportBtn}<div class="dynamic-data-table d-flex overflow-hidden">${dtTable('table-samples', cols, rows, { cls: 'table table-bordered w-100 tx-12 table-sm table-hover text-uppercase' })}</div></div>
  </div>`;
  let overlays = p.transit ? transitModal() : '';
  if (p.tip != null) overlays += tipOver(`#st-${p.tip}`, esc(TJ(SAMPLES[p.tip][5])));
  return page({ content, overlays, modalOpen: !!p.transit, path: `/results/samples-transit${asideQ(p)}`, title: T('Samples Status'), module: 'results', asideApp: appAside('Results', 'results', 'management-samples-transit', asideOpts(p)), asideLeft: mgFilters(p) });
}

// --- Management > Oil Tools > Edit Samples (management/sample/edit.html, js/management/sample/edit.js) --
function sampleTable(id, key, title, p) {
  const vals = SAMPLE_VALUES()[key], rows = [];
  for (let i = 0; i < vals.length; i += 2) rows.push(vals.slice(i, i + 2));
  const cell = ([n, v], k) => `<th class="align-middle">${esc(n)}</th><td class="align-middle"><input id="sv-${key}-${k}" class="form-control form-control-sm${p.edited === `${key}-${k}` ? ' bg-update' : ''}" value="${esc(p.v[`${key}-${k}`] ?? v)}"></td>`;
  return `<div class="divider-text tx-14 tx-bold text-default-color">${esc(T(title))}</div>
  <table id="${id}" class="table table-sm adjusment-table table-bordered"><thead><tr><th colspan="4" class="text-center">${esc(T('Adjustment'))}</th></tr><tr><th>${esc(T('Parameter'))}</th><th>${esc(T('Analysis'))}</th><th>${esc(T('Parameter'))}</th><th>${esc(T('Analysis'))}</th></tr></thead>
  <tbody>${rows.map((r, j) => `<tr>${r.map((c, m) => cell(c, j * 2 + m)).join('')}</tr>`).join('')}</tbody></table>`;
}
function pageEditSample(p) {
  const on = !!p.loaded;
  const fld = (l, v) => `<div class="mg-r-15"><div class="tx-11 text-muted">${esc(TJ(l))}</div><div class="tx-13 tx-medium">${esc(v)}</div></div>`;
  const a = ASSETS[7];
  const card = on ? `<div class="d-flex align-items-stretch justify-content-between flex-nowrap gap-10">
    <div class="border rounded pd-10 flex-grow-1" id="es-location"><div class="tx-semibold mg-b-5"><i class="fa-solid fa-map-marker-alt mr-2"></i><span>${esc(TJ('Location'))}</span></div><div class="d-flex flex-wrap">${fld('Corporation', CORP)}${fld('Site', SITE)}${fld('Area', a[0])}${fld('Sector', a[1])}${fld('Machine', a[2])}${fld('Asset', a[4])}</div></div>
    <div class="border rounded pd-10" id="es-status"><div class="tx-11 text-muted">${esc(TJ('Status'))}</div><span class="badge badge-success">${esc(TJ('Analyzed').toUpperCase())}</span></div>
    <div class="border rounded pd-10" id="es-actions"><div class="tx-11 text-muted">${esc(TJ('Actions'))}</div><div class="d-flex gap-5"><button class="btn btn-sm btn-outline-primary"><i class="fa-solid fa-chart-line"></i> ${esc(TJ('Analyzer'))}</button><button class="btn btn-sm btn-outline-primary"><i class="fa-solid fa-file-lines"></i> ${esc(TJ('Report'))}</button></div></div>
  </div>` : '';
  const general = `<div class="divider-text tx-14 tx-bold text-default-color">${esc(T('General Information'))}</div>
  <table id="general-info" class="table table-sm adjusment-table table-bordered"><thead><tr><th colspan="2" class="text-center">${esc(T('Adjustment'))}</th></tr><tr><th class="wd-45p">${esc(T('Parameter'))}</th><th class="wd-55p">${esc(T('Analysis'))}</th></tr></thead>
  <tbody${on ? '' : ' class="d-none"'}><tr><th class="align-middle">${esc(T('Crepitation'))}</th><td>${select2('select-crepitation', { options: [{ t: L('Negativa', 'Negative'), sel: true }] })}</td></tr>
  <tr><th class="align-middle">${esc(T('Visual Inspection'))}</th><td>${select2('select-visual-inspection', { options: [{ t: L('Límpido', 'Clear'), sel: true }] }, { multiple: true })}</td></tr>
  <tr><th class="align-middle">${esc(T('Microscopy'))}</th><td><button id="btn-microscopies" type="button" class="btn btn-primary btn-block btn-icon"><i class="fa-solid fa-microscope"></i></button></td></tr></tbody></table>`;
  const empty = (id, title) => `<div class="divider-text tx-14 tx-bold text-default-color">${esc(T(title))}</div><table id="${id}" class="table table-sm adjusment-table table-bordered"><thead><tr><th colspan="4" class="text-center">${esc(T('Adjustment'))}</th></tr><tr><th>${esc(T('Parameter'))}</th><th>${esc(T('Analysis'))}</th><th>${esc(T('Parameter'))}</th><th>${esc(T('Analysis'))}</th></tr></thead><tbody></tbody></table>`;
  const tbl = (id, key, title) => on ? sampleTable(id, key, title, p) : empty(id, title);
  const content = `${crumb(T('Management'), T('Edit Samples'))}
  <div><form class="d-flex flex-row align-items-start position-relative" id="oil-adjustment-form">
    <div class="form-group col-xl-2" id="es-sample"><label for="sample">${esc(T('Sample'))}</label><input class="form-control form-control-sm" id="sample" type="text" value="${esc(p.v.sample || '')}"></div>
    <div id="sample-location-wrapper" class="col-xl-8 ml-auto">${card}</div>
  </form>
  <div class="grid-container">
    <div class="left"><div class="green d-flex flex-column" id="es-general">${general}</div><div class="green d-flex flex-column" id="es-life">${tbl('life-cycle', 'life-cycle', 'Life Cycle')}</div><div id="es-contamination">${tbl('contamination-table', 'contamination', 'Contamination')}</div></div>
    <div class="right" id="es-wear">${tbl('wear-table', 'wear', 'Wear')}</div>
  </div></div>`;
  let overlays = p.choice ? choiceModal(`${TJ('Are you sure you want to update the value of this parameter?')}<br>${TJ('This action cannot be undone and will affect the measurement of this parameter.')}`) : '';
  if (p.toast) overlays += toast(TJ('Success'), '', 'bg-success');
  return page({ content, overlays, modalOpen: !!p.choice, path: `/management/edit-sample${asideQ(p)}`, title: T('Edit Samples'), asideApp: mgAside('management-edit-sample', p) });
}

// --- Management > Registers > Lubricants (management/lubricant, js/management/lubricants) -------------
function lubModal(p) {
  const v = p.v;
  const body = `<fieldset id="modal-form" class="form-fieldset">
    <div class="form-group" id="lm-maker"><label>${esc(T('Manufacturer'))}</label><div class="d-flex gap-10">${nativeSelect('select-manufacturer', { options: [T('Select a Manufacturer'), MAKER, 'FABRICANTE MODELO'], value: v['select-manufacturer'] ?? 0, open: p.open === 'select-manufacturer', hi: p.hi })}<button class="btn btn-primary btn-sm" id="create-manufacturer"><i class="fa-solid fa-plus"></i></button></div></div>
    <div class="form-group" id="lm-type"><label>${esc(T('Type'))}</label>${nativeSelect('select-type', { options: [T('Select a Type'), ...LUB_TYPES()], value: v['select-type'] ?? 0, open: p.open === 'select-type', hi: p.hi })}</div>
    <div class="form-group" id="lm-name"><label>${esc(T('Name'))}</label><input id="lub-name" class="form-control" value="${esc(v.name || '')}"></div>
    <div class="row"><div class="form-group col-6" id="lm-v40"><label>${esc(T('Viscosity'))} 40 °C</label><input id="lub-viscosity" class="form-control" value="${esc(v.v40 || '')}"></div>
    <div class="form-group col-6" id="lm-v100"><label>${esc(T('Viscosity'))} 100 °C</label><input id="lub-viscosity-100" class="form-control" value="${esc(v.v100 || '')}"></div></div>
  </fieldset>`;
  const footer = `<button type="button" class="btn btn-secondary" id="lub-close">${esc(T('Close'))}</button><button type="button" class="btn btn-success btn-toggle" id="save-lubricant">${esc(T('Save'))}</button>`;
  return modal('modal-lubricant', { title: T('New Lubricant'), body, footer, size: '' });
}
function pageLubricants(p) {
  const list = LUBRICANTS().concat(p.added ? [[MAKER, NEW_LUB.name, LUB_TYPES()[0], NEW_LUB.v40, NEW_LUB.v100]] : []);
  const cols = [{ t: TJ('Manufacturer').toUpperCase() }, { t: TJ('Lubricant').toUpperCase() }, { t: TJ('Type').toUpperCase() }, { t: `${TJ('Viscosity')} 40 °C`.toUpperCase() }, { t: `${TJ('Viscosity')} 100 °C`.toUpperCase() }, { t: TJ('edit').toUpperCase(), sort: false }];
  const rows = list.map((l, i) => [...l, `<i class="fa-solid fa-pencil tx-warning dataTable-btn edit-btn" id="lub-edit-${i}"></i>`]);
  const f = (key, label) => `<div class="form-group col-xl-4" id="lf2-${key}"><label class="d-block">${esc(T(label))}</label>${select2(`lf2-sel-${key}`, { options: [] }, { multiple: true })}</div>`;
  const filters = `<div id="form-filters" class="row">${f('maker', 'Manufacturer')}${f('lub', 'Lubricant')}${f('type', 'Type')}</div><div class="row d-flex justify-content-end align-items-center mg-0"><button id="btn-clear-filter" class="btn btn-xs btn-outline-secondary mg-l-15">${esc(T('Clear Filters'))}</button></div>`;
  const content = `<div class="d-flex justify-content-between align-items-center">${crumb(T('Management'), T('Lubricants'))}<button class="btn-add-new btn btn-sm pd-x-5 btn-success btn-uppercase" id="lub-add"><i class="fa-solid fa-plus mg-r-5"></i>${esc(T('Add New'))}</button></div>
    ${accordion('lubricant-filters', T('Filters'), filters, { open: true, border: true, bodyClass: 'filter-accordion pd-10' })}
    <div class="dynamic-data-table d-flex overflow-hidden mg-t-10">${dtTable('table-lubricants', cols, rows, { cls: 'table table-bordered w-100 tx-12 table-sm table-hover text-uppercase' })}</div>`;
  let overlays = p.lub ? lubModal(p) : '';
  if (p.toast) overlays += toast(TJ('Success'), '', 'bg-success');
  return page({ content, overlays, modalOpen: !!p.lub, path: `/management/lubricant${asideQ(p)}`, title: T('Lubricants'), asideApp: mgAside('management-lubricant', p) });
}

// --- Management > Registers > Users (management/user: list.html, filters.html, create.html; js/management/users) --
const boolIcon = b => b ? '<i class="fa-regular fa-square-check text-success"></i>' : '<i class="fa-regular fa-square text-secondary"></i>';
const actIcons = (id, canDel) => `<div class="container-btns-table"><button class="btn-action pointer bg-transparent border-0 outline-0 mr-3 text-warning" id="${id}-edit"><i class="fa-solid fa-pencil"></i></button><button class="btn-action pointer text-primary bg-transparent border-0 outline-0 mr-3" id="${id}-hist"><i class="fa-solid fa-clock-rotate-left"></i></button><button class="btn-action pointer bg-transparent border-0 outline-0 ${canDel ? 'text-danger' : 'text-secondary'}" id="${id}-del"${canDel ? '' : ' disabled'}><i class="fa-solid fa-trash"></i></button></div>`;
function pageUsers(p) {
  const f = (key, label) => `<div class="form-group col-xl-4" id="uf-${key}"><label class="d-block">${esc(T(label))}</label>${select2(`uf-sel-${key}`, { options: [] }, { multiple: true })}</div>`;
  const filters = `<div class="row">${f('name', 'Name')}${f('username', 'Username')}${f('email', 'Email')}${f('profiles', 'Profiles')}${f('gov', 'Governance Level')}${f('status', 'Status')}</div>
    <div class="row d-flex justify-content-end align-items-center mg-0"><a href="#" class="btn btn-xs btn-success" id="user-create"><i class="fa-solid fa-plus mr-1"></i>${esc(T('Create'))}</a><button id="btn-clear-filter" class="btn btn-xs btn-outline-secondary mg-l-15">${esc(T('Clear Filters'))}</button></div>`;
  const cols = ['Name', 'Username', 'Email', 'Governance Level', 'Profiles', 'Status', 'Actions'].map(t => ({ t: TJ(t) }));
  const rows = USERS().map((u, i) => [u[0], u[1], u[2], `${GOV()[u[3] - 1]} - ${u[3]}º`, `<div id="u-prof-${i}"><i class="fa-solid fa-id-card"></i></div>`, `<span id="u-st-${i}">${boolIcon(u[5])}</span>`, actIcons(`u-${i}`, u[6])]);
  const content = `${crumb(T('Management'), T('Users'))}
    ${accordion('user-filters', T('Filters'), filters, { open: true, border: true, bodyClass: 'filter-accordion pd-10' })}
    <div class="dynamic-data-table d-flex overflow-hidden mg-t-10">${dtTable('table-users', cols, rows, { cls: 'table table-bordered w-100 tx-12 table-sm table-hover' })}</div>`;
  const overlays = p.tip != null ? tipOver(`#u-prof-${p.tip}`, esc(USERS()[p.tip][4].join(', '))) : '';
  return page({ content, overlays, path: `/management/user/list${asideQ(p)}`, title: T('Users'), asideApp: mgAside('management-list-user', p) });
}
// the governance levels table of the PDF, as a card over the screen (it is not a screen of the portal)
function govCard() {
  const imp = [L('Baixo', 'Low'), L('Médio', 'Medium'), L('Alto', 'High')], cls = ['#2D8A5B', '#E8A317', '#C92A2A'];
  const rows = GOV_TABLE().map(([n, profs]) => profs.map(([name, k], j) => `<tr>${j ? '' : `<td rowspan="${profs.length}" style="vertical-align:middle;font-weight:700;color:#f2b944">${esc(L('Nível', 'Level'))} ${n} - ${esc(GOV()[n - 1])}</td>`}<td>${esc(name)}</td><td style="color:${k == null ? '#8392a5' : cls[k]};font-weight:600">${k == null ? '—' : esc(imp[k])}</td></tr>`).join('')).join('');
  return `<div id="gov-card" style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:620px;background:#0f1a33;border:2px solid #f2b944;border-radius:10px;padding:14px 18px;z-index:1060;box-shadow:0 10px 40px rgba(0,0,0,.6);font-size:12px">
    <div style="font-weight:700;font-size:15px;color:#fff;margin-bottom:8px">${esc(L('Níveis de governança e perfis', 'Governance levels and profiles'))}</div>
    <table class="table table-sm table-bordered mg-b-5" style="color:#e0e0e0"><thead><tr><th>${esc(TJ('Governance Level'))}</th><th>${esc(TJ('Profiles'))}</th><th>${esc(L('Impacto', 'Impact'))}</th></tr></thead><tbody>${rows}</tbody></table>
    <div style="color:#c0c8d8">${esc(L('Os níveis maiores herdam os perfis dos menores. Impacto alto: as ações não podem ser desfeitas.', 'Higher levels inherit the profiles of the lower ones. High impact: the actions cannot be undone.'))}</div></div>`;
}
function pageCreateUser(p) {
  const v = p.v, col = (c, id, label, inner) => `<div class="${c} mb-4 field" id="${id}"><label class="d-block">${esc(T(label))}${label === 'Phone' || label === 'Governance Level' ? '' : '*'}</label>${inner}</div>`;
  const inp = (id, val) => `<input id="${id}" class="form-control" type="text" value="${esc(val || '')}">`;
  const s2 = (id, sel) => select2(id, { options: sel.map(t => ({ t, sel: true })) }, { multiple: true });
  const form = `<form id="form-create-user" class="p-2"><div class="row">
    ${col('col-xl-6 col-lg-6 col-12', 'cu-first', 'First name', inp('first_name', v.first))}${col('col-xl-6 col-lg-6 col-12', 'cu-last', 'Last name', inp('last_name', v.last))}
    ${col('col-xl-6 col-lg-6 col-12', 'cu-user', 'Username', inp('username', v.username))}${col('col-xl-6 col-lg-6 col-6', 'cu-email', 'Email', inp('email', v.email))}
    ${col('col-xl-4 col-lg-4 col-6', 'cu-phone', 'Phone', `<div class="d-flex"><span class="form-control" style="width:70px;white-space:nowrap">🇧🇷 ▾</span>${inp('phone', v.phone)}</div>`)}
    ${col('col-xl-4 col-lg-4 col-12', 'cu-access', 'Access Level', nativeSelect('access_level', { options: [T('Site'), T('Corporation')], value: 0 }))}
    ${col('col-xl-4 col-lg-4 col-12', 'cu-lang', 'Language', nativeSelect('language', { options: ['Português', 'English', 'Español', '中文 (简体)'], value: LANG === 'pt' ? 0 : 1 }))}
    ${col('col-xl-12 col-lg-12 col-12', 'cu-gov', 'Governance Level', nativeSelect('governance_level', { options: ['', ...GOV().map((g, i) => `${g} - ${i + 1}º`)], value: v.governance_level ?? 0, open: p.open === 'governance_level', hi: p.hi }))}
    ${col('col-xl-12 col-lg-12 col-12', 'cu-corps', 'Corporations', s2('corps', v.corps ? [CORP] : []))}
    ${col('col-xl-12 col-lg-12 col-12', 'cu-sites', 'Sites', s2('sites', v.sites ? [SITE] : []))}
    ${col('col-xl-12 col-lg-12 col-12', 'cu-groups', 'Profiles', s2('groups', v.groups ? [L('Instalador', 'Installer'), L('Gerenciador de Notas', 'Notes Manager')] : []))}
  </div><button type="button" class="btn btn-success mb-3 mt-3" id="save-user">${esc(T('Save'))}</button></form>`;
  const content = `${crumb(T('Management'), T('Users'), T('Create User'))}<div class="row"><div class="col-lg-6 col-12">${form}</div></div>`;
  let overlays = p.gov ? govCard() : '';
  if (p.saveTip) overlays += tipOver('#save-user', esc(T('If the creation is successful, an email will be sent to the user with access instructions')));
  if (p.toast) overlays += toast(TJ('Success'), '', 'bg-success');
  return page({ content, overlays, path: `/management/user/create${asideQ(p)}`, title: T('Create User'), asideApp: mgAside('management-list-user', p) });
}

// --- Management > Registers > Corporations (management/corporation, js/management/corporations) ------
function pageCorps(p) {
  const f = (key, label) => `<div class="form-group col-xl-4" id="cf2-${key}"><label class="d-block">${esc(T(label))}</label>${select2(`cf2-sel-${key}`, { options: [] }, { multiple: true })}</div>`;
  const filters = `<div class="row">${f('name', 'Name')}${f('status', 'Status')}</div>
    <div class="row d-flex justify-content-end align-items-center mg-0"><a href="#" class="btn btn-xs btn-success mg-r-15" id="corp-create"><i class="fa-solid fa-plus mr-1"></i>${esc(T('Create'))}</a><button id="btn-clear-filter" class="btn btn-xs btn-outline-secondary">${esc(T('Clear Filters'))}</button></div>`;
  const list = CORPS.concat(p.added ? [[NEW_CORP, true, true]] : []);
  const rows = list.map((c, i) => [c[0], boolIcon(c[1]), actIcons(`c-${i}`, c[2])]);
  const content = `${crumb(T('Management'), T('Corporations'))}
    ${accordion('corporation-filters', T('Filters'), filters, { open: true, border: true, bodyClass: 'filter-accordion pd-10' })}
    <div class="dynamic-data-table d-flex overflow-hidden mg-t-10">${dtTable('table-corporations', ['Name', 'Status', 'Actions'].map(t => ({ t: TJ(t) })), rows, { cls: 'table table-bordered w-100 tx-12 table-sm table-hover' })}</div>`;
  const overlays = p.toast ? toast(TJ('Success'), '', 'bg-success') : '';
  return page({ content, overlays, path: `/management/corporation/list${asideQ(p)}`, title: T('Corporations'), asideApp: mgAside('management-list-corporation', p) });
}
function pageCreateCorp(p) {
  const form = `<form id="form-create-corporation" class="p-2"><div class="row">
    <div class="col-12 mb-4 field" id="cc-name"><label for="name">${esc(T('Name'))}*</label><input id="name" class="form-control" type="text" value="${esc(p.v.name || '')}"></div>
    <div class="col-12 mb-4 field" id="cc-logo"><label>${esc(T('Logo'))}</label><div class="custom-file"><input type="file" class="custom-file-input" id="logo"><label class="custom-file-label" for="logo"><span id="input-file-placeholder">${p.logo ? 'logo-exemplo.png' : esc(T('Choose file'))}</span></label></div>
      <div class="ht-100 mg-t-10 d-flex align-items-center">${p.logo ? `<img src="${IMG.logoDark}" alt="" id="logo-img" class="display-block mh-100 mw-100" style="background:#fff;padding:8px;border-radius:4px">` : ''}</div></div>
  </div><button type="button" class="btn btn-success" id="save-corporation">${esc(T('Save'))}</button></form>`;
  const content = `${crumb(T('Management'), T('Corporations'), T('Create Corporation'))}<div class="row"><div class="col-lg-6 col-12">${form}</div></div>`;
  return page({ content, path: `/management/corporation/create${asideQ(p)}`, title: T('Create Corporation'), asideApp: mgAside('management-list-corporation', p) });
}

// --- Management > Registers > Sites (management/site: list, create, edit, modal-api; js/management/sites) --
function pageSites(p) {
  const f = (key, label) => `<div class="form-group col-xl-3" id="sf2-${key}"><label class="d-block">${esc(T(label))}</label>${select2(`sf2-sel-${key}`, { options: [] }, { multiple: true })}</div>`;
  const filters = `<div class="row">${f('name', 'Name')}${f('corp', 'Corporation')}${f('zone', 'Zone')}${f('segment', 'Segment')}${f('country', 'Country')}${f('integration', 'Integration')}${f('status', 'Status')}</div>
    <div class="row d-flex justify-content-end align-items-center mg-0"><a href="#" class="btn btn-xs btn-success" id="site-create"><i class="fa-solid fa-plus mr-1"></i>${esc(T('Create'))}</a><button id="btn-clear-filter" class="btn btn-xs btn-outline-secondary mg-l-15">${esc(T('Clear Filters'))}</button></div>`;
  const list = SITES().concat(p.added ? [['4', NEW_SITE.name, CORP, L('ALIMENTOS', 'FOOD'), L('BRASIL', 'BRAZIL'), 'SAZ', false, true, true]] : []);
  const rows = list.map((s, i) => [s[0], s[1], s[2], s[3], s[4], s[5], boolIcon(s[6]), boolIcon(s[7]), actIcons(`s-${i}`, s[8])]);
  const cols = ['Id', 'Name', 'Corporation', 'Segment', 'Country', 'Zone', 'Integration', 'Status', 'Actions'].map(t => ({ t: TJ(t).toUpperCase() }));
  const content = `${crumb(T('Management'), T('Sites'))}
    ${accordion('site-filters', T('Filters'), filters, { open: true, border: true, bodyClass: 'filter-accordion pd-10' })}
    <div class="dynamic-data-table d-flex overflow-hidden mg-t-10">${dtTable('table-sites', cols, rows, { cls: 'table table-bordered text-uppercase w-100 tx-12 table-sm table-hover' })}</div>`;
  const overlays = p.toast ? toast(TJ('Success'), '', 'bg-success') : '';
  return page({ content, overlays, path: `/management/site/list${asideQ(p)}`, title: T('Sites'), asideApp: mgAside('management-list-site', p) });
}
function siteForm(p, edit) {
  const v = p.v, fld = (c, id, label, inner, req = true) => `<div class="${c} mb-4 field" id="${id}"><label class="d-block">${esc(T(label))}${req ? '*' : ''}</label>${inner}</div>`;
  const inp = (id, val) => `<input id="${id}" class="form-control" type="text" value="${esc(val || '')}">`;
  const s2 = (id, sel, multi) => select2(id, { options: sel.map(t => ({ t, sel: true })) }, { multiple: multi });
  const zones = ['', 'SAZ', 'NAZ', 'MAZ', 'EUR', 'APAC', 'AFR'];
  return `<div class="row">
    ${fld('col-xl-10 col-lg-10 col-12', 'si-name', 'Name', inp('name', v.name))}${fld('col-xl-2 col-lg-2 col-12', 'si-zone', 'Zone', nativeSelect('zone', { options: zones, value: v.zone ?? 0, open: p.open === 'zone', hi: p.hi }))}
    ${fld('col-xl-6 col-lg-6 col-12', 'si-corp', 'Corporation', s2('corporation', v.corp ? [CORP] : [], false))}${fld('col-xl-6 col-lg-6 col-12', 'si-seg', 'Segment', s2('segment', v.seg ? [L('ALIMENTOS', 'FOOD')] : [], false))}
    ${fld('col-xl-12 col-lg-12 col-12', 'si-techs', 'Techniques', s2('services', SITE_TECHS(), true), false)}
    ${fld('col-xl-3 col-lg-3 col-12', 'si-lat', 'Latitude', inp('latitude', v.lat))}${fld('col-xl-3 col-lg-3 col-12', 'si-lng', 'Longitude', inp('longitude', v.lng))}
    ${fld('col-xl-6 col-lg-6 col-12', 'si-country', 'Country', `<div class="d-flex align-items-center gap-10"><span style="font-size:22px">${v.country ? '🇧🇷' : '🏳'}</span>${s2('country', v.country ? [L('Brasil', 'Brazil')] : [], false)}</div>`)}
    ${edit && p.key ? `<div class="col-md-12 mb-4" id="si-key"><label>${esc(T('Api Key'))}</label><div class="input-group mb-3"><input id="api_key" class="form-control" type="text" value="EXEMPLO0000000000000000000000000" disabled><div class="input-group-append"><button class="btn btn-danger" id="del-api"><i class="fa-solid fa-trash"></i></button><button class="btn btn-primary" id="refresh-api"><i class="fa-solid fa-rotate"></i></button><button class="btn btn-info" id="copy-api"><i class="fa-solid fa-copy"></i></button></div></div></div>` : ''}
    ${fld('col-xl-6 col-lg-6 col-12', 'si-logo', 'Logo', `<div class="custom-file"><input type="file" class="custom-file-input"><label class="custom-file-label"><span>${esc(T('Choose file'))}</span></label></div>`, false)}
    ${fld(edit ? 'col-xl-4 col-lg-4 col-6' : 'col-xl-6 col-lg-6 col-12', 'si-integration', 'Has Integration?', nativeSelect('has_integration', { options: [T('No'), T('Yes')], value: 0 }))}
    ${edit ? `<div class="col-xl-2 col-6 mb-4 d-flex align-items-end"><button type="button" class="btn btn-success pd-x-5 w-100" id="btn-api"><i class="fa-solid fa-key"></i> <span>${esc(T('Api'))}</span></button></div>
    <div class="col-xl-6 col-lg-6 col-12 mb-4 ml-3 field custom-control custom-switch" id="si-active"><input type="checkbox" class="custom-control-input" id="status" checked><label for="status" class="custom-control-label">${esc(T('Active'))}</label></div>` : ''}
  </div>`;
}
function apiModal(p) {
  const body = `<form id="form-setup-api"><div class="form-group" id="api-req"><label>${esc(T('Requests'))}</label><small class="d-block text-muted mg-b-5">${esc(T('Enter the total number of requests that a user can make in the time period you select in the dropdown list'))}</small>
    <div class="d-flex gap-10"><input id="limit-api" class="form-control" type="text" placeholder="0" value="${esc(p.v.limit || '')}">${nativeSelect('period-api', { options: [T('Per day'), T('Per week'), T('Per month')], value: p.v['period-api'] ?? 0, open: p.open === 'period-api', hi: p.hi })}</div></div></form>`;
  const footer = `<button type="button" class="btn btn-secondary" id="api-close">${esc(T('Close'))}</button><button type="button" id="save-api" class="btn btn-success">${esc(T('Save'))}</button>`;
  return modal('modal-api', { title: T('Control Api Key'), body, footer, size: '' });
}
function pageSiteForm(p) {
  const edit = p.edit;
  const content = `${crumb(T('Management'), T('Sites'), edit ? T('Edit Site') : T('Create Site'))}<div class="row"><div class="col-lg-6 col-12"><form id="form-${edit ? 'edit' : 'create'}-site" class="p-2">${siteForm(p, edit)}<button type="button" class="btn btn-success" id="save-site">${esc(T('Save'))}</button></form></div></div>`;
  let overlays = p.api ? apiModal(p) : '';
  if (p.toast) overlays += toast(TJ('Success'), '', 'bg-success');
  return page({ content, overlays, modalOpen: !!p.api, path: `/management/site/${edit ? 'edit/2' : 'create'}${asideQ(p)}`, title: edit ? T('Edit Site') : T('Create Site'), asideApp: mgAside('management-list-site', p) });
}

// --- Management > Operations > Devices Monitor (management/temporary/device/monitor, js/.../monitor/dashboard.js) --
function pageMonitor(p) {
  const pay = [[L('Sob demanda', 'On demand'), 'success'], [L('Vendido', 'Sold'), 'primary'], [L('Locado', 'Rented'), 'secondary']];
  const f = (key, label, inner) => `<div class="form-group col-xl-3" id="mf-${key}"><label class="d-block">${esc(T(label))}</label>${inner || select2(`mf-sel-${key}`, { options: [] }, { multiple: true })}</div>`;
  const filters = `<div class="row">${f('start', 'Start Date of Last Measurement', '<input class="form-control pd-5" type="text" value="01/12/2026">')}${f('end', 'End Date of Last Measurement', '<input class="form-control pd-5" type="text" value="15/12/2026">')}${f('asset', 'Asset')}${f('device', 'Device')}${f('device_type', 'Device Type')}${f('model', 'Model')}${f('hw', 'Hardware Version')}${f('payment', 'Payment Method')}${f('type', 'Type')}</div>
    <div class="row d-flex justify-content-end align-items-center mg-0"><button id="btn-clear-filter" class="btn btn-xs btn-outline-secondary mg-l-15">${esc(T('Clear Filters'))}</button></div>`;
  const cols = ['Corporation', 'Site', 'Area', 'Sector', 'Machine', 'Asset', 'Device', 'Device Type', 'Model', 'Hardware Version', 'Type', 'Payment Method', 'Last Measure', 'Link Date', 'History'].map(t => ({ t: TJ(t).toUpperCase() }));
  const rows = ASSETS.slice(0, 6).map((a, i) => { const s = SENSORS[i], pm = pay[i % 3]; return [CORP, SITE, a[0], a[1], a[2], a[4], s.sn, s.type, s.model, 'B2', `<span class="tx-12 font-weight-bold badge badge-info">${esc(L('Online vinculado', 'Online linked'))}</span>`, `<span class="tx-12 font-weight-bold badge badge-${pm[1]}" id="pay-${i}">${esc(pm[0])}</span>`, s.last, '2026-03-02', `<button type="button" class="btn btn-sm btn-outline-primary" id="mh-${i}"><i class="fas fa-history"></i></button>`]; });
  const content = `${crumb(T('Management'), T('Devices Monitor'))}
    ${accordion('device-monitor-filters', T('Filters'), filters, { open: true, border: true, bodyClass: 'filter-accordion pd-10' })}
    <div class="d-flex flex-column mg-t-10"><div class="dt-buttons btn-group flex-wrap mg-b-5 align-self-start"><button class="btn btn-secondary buttons-excel buttons-html5" id="mon-excel" type="button"><span>${esc(TJ('Export'))}</span></button></div>
    <div class="dynamic-data-table d-flex overflow-hidden">${dtTable('table-monitor-device', cols, rows, { cls: 'table table-bordered w-100 tx-12 table-sm table-hover text-uppercase' })}</div></div>`;
  return page({ content, path: `/management/device/monitor/list${asideQ(p)}`, title: T('Devices Monitor'), asideMin: !!p.asideMin, asideApp: mgAside('management-monitor-device-list', p), asideLeft: mgFilters(p) });
}

// --- Management > Registers > Bearing (management/bearing, js/management/bearing) --------------------
function bearingModal(p) {
  const v = p.v, num = (id, label, k) => `<div class="form-group col-3" id="bm-${id}"><label>${esc(TJ(label))}</label><input id="${id}" class="form-control" value="${esc(v[id] || '')}"></div>`;
  const body = `<fieldset id="modal-form" class="form-fieldset">
    <div class="form-group" id="bm-code"><label>${esc(T('Code'))}</label><input id="bearing-code" class="form-control" value="${esc(v.code || '')}"></div>
    <div class="form-group" id="bm-maker"><label>${esc(T('Manufacturer'))}</label><div class="d-flex gap-10">${nativeSelect('bearing-manufacturer', { options: [T('Select a Manufacturer'), MAKER, 'FABRICANTE MODELO'], value: v['bearing-manufacturer'] ?? 0, open: p.open === 'bearing-manufacturer', hi: p.hi })}<button type="button" class="btn btn-primary btn-sm" id="create-bearing-manufacturer"><i class="fa-solid fa-plus"></i></button></div></div>
    <div class="row" id="bm-freqs">${num('bpfo', 'BPFO')}${num('bpfi', 'BPFI')}${num('bsf', 'BSF')}${num('ftf', 'FTF')}</div>
  </fieldset>`;
  const footer = `<button type="button" class="btn btn-secondary" id="bearing-close">${esc(T('Close'))}</button><button type="button" class="btn btn-success btn-toggle" id="save-bearing">${esc(T('Save'))}</button>`;
  return modal('modal-bearing', { title: T('New Bearing'), body, footer, size: '' });
}
function pageBearing(p) {
  const f = (key, label) => `<div class="form-group col-xl-4" id="bf2-${key}"><label class="d-block">${esc(T(label))}</label>${select2(`bf2-sel-${key}`, { options: [] }, { multiple: true })}</div>`;
  const filters = `<div id="form-filters" class="row">${f('maker', 'Manufacturer')}${f('code', 'Code')}</div><div class="row d-flex justify-content-end align-items-center mg-0"><button id="btn-clear-filter" class="btn btn-xs btn-outline-secondary mg-l-15">${esc(T('Clear Filters'))}</button></div>`;
  const list = BEARINGS.concat(p.added ? [[...NEW_BEARING, false]] : []);
  const rows = list.map((b, i) => [...b.slice(0, 6), b[6] ? TJ('Yes') : TJ('No'), `<i class="fa-solid fa-pencil tx-warning dataTable-btn" id="br-edit-${i}"></i><i class="fa-solid fa-trash dataTable-btn ml-3 ${b[6] ? 'text-secondary disabled' : 'text-danger'}" id="br-del-${i}"></i>`]);
  const cols = ['Code', 'Manufacturer', 'BPFO', 'BPFI', 'BSF', 'FTF', 'Linked', 'Actions'].map(t => ({ t: TJ(t).toUpperCase() }));
  const content = `<div class="d-flex justify-content-between align-items-center">${crumb(T('Management'), T('Bearing'))}<button class="btn-add-new btn btn-sm pd-x-5 btn-success btn-uppercase" id="bearing-add"><i class="fa-solid fa-plus mg-r-5"></i>${esc(T('Add New'))}</button></div>
    ${accordion('bearing-filters', T('Filters'), filters, { open: true, border: true, bodyClass: 'filter-accordion pd-10' })}
    <div class="dynamic-data-table d-flex overflow-hidden mg-t-10">${dtTable('table-bearings', cols, rows, { cls: 'table table-bordered w-100 tx-12 table-sm table-hover text-uppercase' })}</div>`;
  let overlays = p.bm ? bearingModal(p) : '';
  if (p.toast) overlays += toast(TJ('Success'), '', 'bg-success');
  return page({ content, overlays, modalOpen: !!p.bm, path: `/management/bearing${asideQ(p)}`, title: T('Bearing'), asideApp: mgAside('management-bearing', p) });
}

// --- Management > Collection > MTE Download (management/mte-electric-download, js/.../electric-mte-download) --
function pageMteDownload(p) {
  const sel = p.sel || [];
  const f = (key, label) => `<div class="form-group col-xl-4" id="md-${key}"><label class="d-block">${esc(T(label))}</label>${select2(`md-sel-${key}`, { options: [] }, { multiple: true })}</div>`;
  const cols = ['Area', 'Sector', 'Machine', 'Asset Type', 'Asset', 'Serial Number', 'Status'].map(t => ({ t: TJ(t).toUpperCase() })).concat([{ t: '', sort: false }]);
  const rows = MTE_ROWS().map((r, i) => [...r, 'PENDENTE', `<input type="checkbox" class="pointer" id="md-ck-${i}"${sel.includes(i) ? ' checked' : ''}>`]);
  const content = `${crumb(T('Management'), T('MTE Download'))}
    <fieldset class="form-fieldset bg-transparent d-flex flex-column mg-t-15"><legend class="text-secondary bg-transparent">${esc(T('Filters'))}</legend>
      <div class="row">${f('area', 'Area')}${f('sector', 'Sector')}${f('machine', 'Machine')}${f('sn', 'Serial Number')}${f('type', 'Asset Type')}${f('asset', 'Asset')}</div>
      <div class="row d-flex justify-content-end align-items-center mg-0"><button id="btn-clear-hidden" class="btn btn-xs btn-outline-secondary mg-l-15">${esc(T('Clear Download List'))}</button><button id="btn-clear-filter" class="btn btn-xs btn-outline-secondary mg-l-15">${esc(T('Clear Filters'))}</button><button id="btn-export" class="btn btn-xs btn-outline-primary mg-l-15">${esc(T('Download'))}</button></div>
    </fieldset>
    <div class="dynamic-data-table d-flex overflow-hidden mg-t-10">${dtTable('table-assets', cols, rows, { cls: 'table table-bordered w-100 tx-12 table-sm table-hover text-uppercase', dom: 'rt' })}</div>`;
  const overlays = p.toast ? toast(TJ('Success'), '', 'bg-success') : '';
  return page({ content, overlays, path: `/management/electrical-mte/download${asideQ(p)}`, title: T('MTE Download'), asideApp: mgAside('management-electrical-mte-download', p), asideLeft: mgFilters(p) });
}

// --- Management > Collection > MTE Upload (management/mte-upload, js/management/mte-upload) ------------
function pageMteUpload(p) {
  const zone = p.file
    ? `<div id="file-info" class="file-info w-100 text-center"><i class="fa-solid fa-file-zipper fa-2x text-success mg-b-10"></i><p id="file-name" class="tx-14 tx-semibold mg-b-5">${esc(MTE_ZIP.name)}</p><p id="file-size" class="tx-12 text-muted mg-b-10">${MTE_ZIP.size}</p><div class="mg-t-10"><button type="button" id="btn-change-file" class="btn btn-sm btn-primary"><i class="fa-solid fa-folder-open mg-r-5"></i>${esc(T('Select file'))}</button></div></div>`
    : `<div class="drop-zone-content w-100 text-center"><i class="fa-solid fa-cloud-upload-alt fa-3x text-muted mg-b-10"></i><p class="tx-14 tx-semibold mg-b-5">${esc(T('Drag and drop your file here'))}</p><p class="tx-12 text-muted mg-b-10">${esc(T('or'))}</p><button type="button" id="btn-select-file" class="btn btn-sm btn-primary"><i class="fa-solid fa-folder-open mg-r-5"></i>${esc(T('Select file'))}</button><p class="tx-11 text-muted mg-t-10">${esc(T('Accepted formats: .zip'))}</p></div>`;
  const hd = (id, c, t) => `<span id="header-${id}" class="list-header-span airport-card-text-color ${c} text-center tx-uppercase tx-bold">${t}</span>`;
  const cards = p.done ? `<div id="cards-container" class="mte-cards mg-t-20"><div id="card-list-header" class="mte-card-list-header row w-100 card-list-upload d-flex align-items-center">
      ${hd('type', 'col-1', esc(T('Type')))}${hd('filename', 'col-1', esc(T('Filename')))}${hd('corporation-site', 'col-1', `${esc(T('Corporation'))} - ${esc(T('Site'))}`)}${hd('location', 'col-2', esc(T('Location')))}${hd('tag', 'col-1', esc(T('Asset')))}${hd('message', 'col-1', esc(T('Message')))}${hd('mte-id', 'col-1', esc(T('MTE ID')))}${hd('date', 'col-1', esc(T('Date')))}${hd('justification', 'col-1', esc(T('Justification')))}${hd('status', 'col-1', esc(T('Status')))}${hd('download', 'col-1', esc(T('Download')))}</div>
      <ul id="cards-list" class="mte-cards-list list-unstyled mg-t-10 pd-0">${MTE_FILES().map((f, i) => { const c = (k, t, x = '') => `<span class="${k} card-column airport-card-text-color text-center ${x}">${t}</span>`; return `<li class="airport-card shadow row w-100 mx-1" id="mte-card-${i}">${c('col-1', f[0])}${c('col-1', f[1], 'card-filename')}${c('col-1', `${CORP} - ${SITE}`)}${c('col-2', `${ASSETS[i][0]} / ${ASSETS[i][1]} / ${ASSETS[i][2]}`)}${c('col-1', f[2])}${c('col-1', f[4] ? esc(T('File sent successfully.')) : '<i class="fa-solid fa-info-circle cursor-pointer"></i>')}${c('col-1', f[3])}${c('col-1', '15/12/2026 08:30')}${c('col-1', '-')}<span class="col-1 card-column text-center"><span class="badge ${f[4] ? 'badge-success' : 'badge-danger'} d-inline-flex align-items-center pd-y-3 pd-x-6" id="mte-st-${i}"><span>${esc(f[4] ? TJ('Success') : TJ('Error'))}</span></span></span>${c('col-1', f[4] ? '-' : `<i class="fas fa-download pointer" id="mte-err-${i}"></i>`)}</li>`; }).join('')}</ul></div>` : '';
  const content = `${crumb(T('Management'), T('MTE Upload'))}
    <div class="row"><div id="upload-section" class="col-12">
      <fieldset id="drop-zone" class="drop-zone d-flex align-items-center justify-content-center">${zone}</fieldset>
      <div class="mg-t-20 text-right">${p.done ? `<button id="btn-new-upload" type="button" class="btn btn-secondary"><i class="fa-solid fa-plus mg-r-5"></i>${esc(T('New Upload'))}</button>` : `<button id="btn-upload-file" type="button" class="btn btn-success"${p.file ? '' : ' disabled'}><i class="fa-solid fa-upload mg-r-5"></i>${esc(T('Submit'))}</button>`}</div>
      ${p.prog != null && !p.done ? `<div id="upload-progress-container" class="upload-progress mg-t-15"><div class="progress"><div class="progress-bar progress-bar-striped" style="width:${p.prog}%">${p.prog}%</div></div></div>` : ''}
      ${cards}
    </div></div>`;
  return page({ content, path: `/management/electrical-mte/upload${asideQ(p)}`, title: T('MTE Upload'), asideApp: mgAside('management-electrical-mte-upload', p) });
}

// --- Management > Collection > Oil Collect (management/oil-collect, js/management/oil-collect) ---------
function oilSample(v, i) { return `<input type="text" class="sample-input form-control" id="oc-s-${i}" value="${esc(v[`s${i}`] || '')}">`; }
function oilPoint(p, i) { return nativeSelect(`oc-p-${i}`, { options: [TJ('Select an option...'), ...OIL_POINTS()], value: p.v[`oc-p-${i}`] ?? 0, open: p.open === `oc-p-${i}`, hi: p.hi }); }
function oilModal(p) {
  const v = p.v, filled = [0, 1];
  const cols = ['Area', 'Sector', 'Machine', 'Asset', 'Asset Type', 'Sample', 'Collect Point', 'Collected At', 'Observation', 'Detail', 'Status'].map(t => ({ t: TJ(t).toUpperCase() }));
  const rows = filled.map(i => { const r = OIL_ROWS()[i]; return [...r.slice(0, 5), oilSample(v, i), oilPoint(p, i), `<input type="text" class="form-control collected-at-input" id="oc-d-${i}" value="${esc(v.date || '')}">`, '<input type="text" class="observation-input form-control">', '-', v.sent ? `<span class="badge badge-success d-inline-flex align-items-center pd-y-3 pd-x-6" id="oc-st-${i}">${esc(TJ('Success'))}</span>` : '-']; });
  const body = `<div class="d-flex align-items-center gap-10 mg-b-10" id="oc-all"><label class="mb-0 text-nowrap tx-12 text-uppercase">${esc(T('Apply date to all'))}:</label><input type="text" class="form-control wd-200" id="input-collected-at-all" value="${esc(v.dateAll || '')}"><button type="button" id="btn-apply-date-all" class="btn btn-sm btn-outline-primary">${esc(T('Apply to All'))}</button></div>
    <div class="dynamic-data-table d-flex overflow-hidden">${dtTable('table-validate-samples', cols, rows, { cls: 'table table-bordered w-100 tx-12 table-sm table-hover text-uppercase', dom: 'rt' })}</div>`;
  const footer = `<button type="button" class="btn btn-secondary">${esc(T('Close'))}</button><button type="button" id="btn-send-samples" class="btn btn-success"${v.date ? '' : ' disabled'}>${esc(T('Send Samples'))}</button>`;
  return modal('modal-validate-samples', { title: T('Validation Results'), body, footer, size: 'modal-xl' });
}
function pageOilCollect(p) {
  const v = p.v;
  const f = (key, label) => `<div class="form-group col-xl-4" id="oc-f-${key}"><label class="d-block">${esc(T(label))}</label>${select2(`oc-sel-${key}`, { options: [] }, { multiple: true })}</div>`;
  const filters = `<div class="row">${f('area', 'Area')}${f('sector', 'Sector')}${f('machine', 'Machine')}${f('asset', 'Asset')}${f('type', 'Asset Type')}</div><div class="row d-flex justify-content-end align-items-center mg-0"><button id="btn-clear-filter" class="btn btn-xs btn-outline-secondary mg-l-15">${esc(T('Clear Filters'))}</button></div>`;
  const cols = ['Area', 'Sector', 'Machine', 'Asset', 'Asset Type', 'Last Collected', 'Last Analysis', 'Sample', 'Collect Point'].map(t => ({ t: TJ(t).toUpperCase() }));
  const rows = OIL_ROWS().map((r, i) => [...r, oilSample(v, i), oilPoint(p, i)]);
  const content = `${crumb(T('Management'), T('Oil Collect'))}
    ${accordion('oil-collect-filters', T('Filters'), filters, { open: true, border: true, bodyClass: 'filter-accordion pd-10' })}
    <div class="dynamic-data-table d-flex overflow-hidden mg-t-10">${dtTable('table-assets', cols, rows, { cls: 'table table-bordered w-100 tx-12 table-sm table-hover text-uppercase', dom: 'rt' })}</div>
    <div class="d-flex justify-content-end mg-t-10"><button id="btn-save-samples" class="btn btn-sm btn-primary"${v.s0 ? '' : ' disabled'}>${esc(T('Check Samples'))}</button></div>`;
  let overlays = p.modal ? oilModal(p) : '';
  if (p.toast) overlays += toast(TJ('Success'), '', 'bg-success');
  return page({ content, overlays, modalOpen: !!p.modal, path: `/management/oil-collect${asideQ(p)}`, title: T('Oil Collect'), asideApp: mgAside('management-oil-collect', p), asideLeft: mgFilters(p) });
}
