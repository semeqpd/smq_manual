// The pages of the Management manual, from the OnPremise portal
// (management/templates/management, js/management).
// p is the page state; p.fo: the Filters panel is open.

const mgAside = (item, p) => appAside('Management', 'management', item, asideOpts(p));
const PAGES = { overview: pageOverview, templates: pageTemplates, users: pageUsers, createUser: pageCreateUser, corp: pageCorp, sites: pageSites, siteForm: pageSiteForm, bearing: pageBearing, mteDown: pageMteDownload, mteUp: pageMteUpload, devices: pageDevices, gateways: pageGateways };

// --- Overview (management/index.html, common/submodule-cards.html) ----------------------------------
function pageOverview() {
  const card = ([label, icon, items], i, wide) => `<div class="card card-body h-100" id="ov-${i}">
    <div class="d-flex align-items-center mg-b-20"><span class="d-flex align-items-center justify-content-center wd-45 ht-45 rounded submodule-accent-bg mg-r-15"><i class="fa-solid ${icon} submodule-accent"></i></span><h5 class="tx-bold mg-b-0">${esc(T(label))}</h5></div>
    <ul class="list-unstyled row mg-b-0">${items.map(([l, , id]) => `<li class="${wide ? 'col-6' : 'col-12'}"><a href="#" id="ov-${id}" class="submodule-link rounded text-decoration-none d-flex justify-content-between align-items-center tx-13 tx-medium tx-color-03 pd-x-10 pd-y-10"><span>${esc(T(l))}</span><i class="fa-solid fa-chevron-right tx-10"></i></a></li>`).join('')}</ul></div>`;
  const g = SUBMENUS.management.groups;
  const content = `<div class="submodule-page mx-auto mg-t-40">
    <div class="mg-b-15" id="ov-title"><div class="tx-10 tx-semibold tx-uppercase tx-spacing-2 submodule-accent">${esc(T('Management'))}</div><h2 class="tx-bold mg-t-5 mg-b-0">${esc(T('Overview'))}</h2></div>
    <div class="row mx-n2 my-0" id="ov-cards"><div class="col-12 col-xl-4 px-2 mg-b-20">${card(g[0], 0)}</div>
      <div class="col-12 col-xl-8 px-2"><div class="row mx-n2 my-0">${g.slice(1).map((x, i) => `<div class="col-12 col-md-6 px-2 mg-b-20">${card(x, i + 1)}</div>`).join('')}</div></div></div></div>`;
  return page({ content, path: '/management/overview', title: T('Overview'), asideMin: true });
}

// --- Management > Templates ------------------------------------------------------------------------

const TPL_TEXT = { dark: 'default', info: 'default', primary: 'custom' };
function tplTable(p) {
  const cols = [{ t: T('Group').toUpperCase() }, { t: TJ('Asset Type') }, ...TPL_SVC().map(([, n]) => ({ t: n }))];
  const rows = TPL_ROWS().map((r, i) => [r.g, `<div class="d-flex justify-content-center align-items-center h-100-p"><span>${esc(r.t)}</span>${r.ed ? `<button class="btn-action pointer bg-transparent border-0 outline-0 mr-3 text-warning open-modal-type edit-type" id="tpl-type-${i}"><i class="fa-solid fa-pencil edit-type open-modal-type"></i></button>` : ''}</div>`,
    ...TPL_SVC().map(([id]) => { const st = r.s[id]; return `<button class="btn-open-edit text-capitalize btn btn-${st || 'secondary'}" id="tpl-${i}-${id}"${st ? '' : ' disabled'}>${esc(T(st ? TPL_TEXT[st] : 'empty'))}</button>`; })]);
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
  return '';
}
function tplModal(p) {
  const r = TPL_ROWS()[p.tpl.row], svc = p.tpl.svc, k = p.tpl.setup ?? 0, name = TPL_SVC().find(([id]) => id === svc)[1];
  const setups = { 1: VIB_SETUPS.map(vibDesc), 2: [TJ('Temperature')], 5: ELEC_SETUPS.map(elecDesc), 7: [TJ('Pressure')] }[svc];
  const v = { 1: [4, 6, 8], 2: [1, 1, 1], 5: [3, 3, 3], 7: [1, 1, 1] }[svc];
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
  return page({ content, overlays, modalOpen: !!(p.tpl || p.type), path: `/management/template${asideQ(p)}`, title: T('Templates'), asideApp: mgAside('management-templates', p) });
}

// --- Management > Registers > Users (management/user: list.html, filters.html, create.html; js/management/users) --
function pageUsers(p) {
  const f = (key, label) => `<div class="form-group col-xl-4" id="uf-${key}"><label class="d-block">${esc(T(label))}</label>${select2(`uf-sel-${key}`, { options: [] }, { multiple: true })}</div>`;
  const filters = `<div class="row">${f('name', 'Name')}${f('username', 'Username')}${f('email', 'Email')}${f('profiles', 'Profiles')}${f('gov', 'Governance Level')}${f('status', 'Status')}</div>
    <div class="row d-flex justify-content-end align-items-center mg-0"><a href="#" class="btn btn-xs btn-success" id="user-create"><i class="fa-solid fa-plus mr-1"></i>${esc(T('Create'))}</a><button id="btn-clear-filter" class="btn btn-xs btn-outline-secondary mg-l-15">${esc(T('Clear Filters'))}</button></div>`;
  const cols = ['Name', 'Username', 'Email', 'Governance Level', 'Profiles', 'Status', 'Actions'].map(t => ({ t: TJ(t) }));
  const rows = USERS().map((u, i) => [u[0], u[1], u[2], `${GOV()[u[3] - 1]} - ${u[3]}º`, `<div id="u-prof-${i}"><i class="fa-solid fa-id-card"></i></div>`, `<span id="u-st-${i}">${boolIcon(u[5])}</span>`, actIcons(`u-${i}`, u[6])]);
  const content = `${crumb(T('Management'), T('Users'))}
    ${filterPanel(p, 'user-filters', filters)}
    <div class="dynamic-data-table d-flex overflow-hidden mg-t-10">${dtTable('table-users', cols, rows, { cls: 'table table-bordered w-100 tx-12 table-sm table-hover' })}</div>`;
  const overlays = p.tip != null ? tipOver(`#u-prof-${p.tip}`, esc(USERS()[p.tip][4].join(', '))) : '';
  return page({ content, overlays, path: `/management/user/list${asideQ(p)}`, title: T('Users'), asideApp: mgAside('management-list-user', p), asideLeft: mgFilters(p) });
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
    ${col('col-xl-12 col-lg-12 col-12', 'cu-gov', 'Governance Level', nativeSelect('governance_level', { options: [T('None'), ...GOV().map((g, i) => `${g} - ${i + 1}º`)], value: v.governance_level ?? 0, open: p.open === 'governance_level', hi: p.hi }))}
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

// --- Corporation (management/corporation/edit.html, js/management/corporations/edit.js) ---------------
function pageCorp(p) {
  const content = `<div class="col-xx-6 col-xl-8 col-lg-10 col-12"><h4 class="mt-3">${esc(T('Edit Corporation'))}</h4>
    <form id="form-edit-corporation" class="p-2"><div class="row">
      <div class="row col-7 mr-1"><div class="col-12 mb-4 field" id="cc-name"><label for="name">${esc(T('Name'))}*</label><input id="name" class="form-control" type="text" value="${esc(p.v.name ?? CORP)}"></div>
        <div class="col-12 mb-4 field" id="cc-logo"><label>${esc(T('Logo'))}</label><div class="input-group"><div class="custom-file"><input type="file" class="custom-file-input" id="logo"><label class="custom-file-label" for="logo"><span>${p.logo ? 'logo-exemplo.png' : `${esc(L('Atualmente:', 'Currently:'))} <span class="tx-primary">logo.png</span>`}</span></label></div></div></div></div>
      <div class="col-3 d-flex justify-content-center align-items-center logo-placeholder w-75" id="cc-img"><div class="ht-160 wd-230 text-center d-flex align-items-center justify-content-center"><img src="${p.logo ? IMG.logoDark : IMG.logo}" alt="" id="logo-img" class="display-block mh-100 mw-100" style="${p.logo ? 'background:#fff;' : ''}padding:10px"></div></div>
    </div><button type="button" class="btn btn-success" id="save-corporation">${esc(T('Save'))}</button></form></div>`;
  return page({ content, overlays: p.toast ? toast(TJ('Success'), '', 'bg-success') : '', path: `/management/corporation/edit${asideQ(p)}`, title: T('Edit Corporation'), asideApp: mgAside('management-edit-corporation', p) });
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
    ${filterPanel(p, 'site-filters', filters)}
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
    ${fld('col-xl-6 col-lg-6 col-12', 'si-logo', 'Logo', `<div class="custom-file"><input type="file" class="custom-file-input"><label class="custom-file-label"><span>${esc(T('Choose file'))}</span></label></div>`, false)}
    ${fld('col-xl-6 col-lg-6 col-12', 'si-integration', 'Has Integration?', nativeSelect('has_integration', { options: [T('No'), T('Yes')], value: 0 }))}
    ${edit ? `<div class="col-xl-6 col-lg-6 col-12 mb-4 ml-3 field custom-control custom-switch" id="si-active"><input type="checkbox" class="custom-control-input" id="status" checked><label for="status" class="custom-control-label">${esc(T('Active'))}</label></div>` : ''}
  </div>`;
}
function pageSiteForm(p) {
  const edit = p.edit;
  const content = `${crumb(T('Management'), T('Sites'), edit ? T('Edit Site') : T('Create Site'))}<div class="row"><div class="col-lg-6 col-12"><form id="form-${edit ? 'edit' : 'create'}-site" class="p-2">${siteForm(p, edit)}<button type="button" class="btn btn-success" id="save-site">${esc(T('Save'))}</button></form></div></div>`;
  let overlays = '';
  if (p.toast) overlays += toast(TJ('Success'), '', 'bg-success');
  return page({ content, overlays, path: `/management/site/${edit ? 'edit/2' : 'create'}${asideQ(p)}`, title: edit ? T('Edit Site') : T('Create Site'), asideApp: mgAside('management-list-site', p) });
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
  const list = BEARINGS.concat(p.added ? [[...NEW_BEARING, false]] : [], p.imported ? BEARING_FILE.slice(0, 2).map(r => [r[1], r[2], ...r.slice(4), false]) : []);
  const rows = list.map((b, i) => [...b.slice(0, 6), b[6] ? TJ('Yes') : TJ('No'), `<i class="fa-solid fa-pencil tx-warning dataTable-btn" id="br-edit-${i}"></i><i class="fa-solid fa-trash dataTable-btn ml-3 ${b[6] ? 'text-secondary disabled' : 'text-danger'}" id="br-del-${i}"></i>`]);
  const cols = ['Code', 'Manufacturer', 'BPFO', 'BPFI', 'BSF', 'FTF', 'Linked', 'Actions'].map(t => ({ t: TJ(t).toUpperCase() }));
  const content = `<div class="d-flex justify-content-between align-items-center">${crumb(T('Management'), T('Bearing'))}<div class="d-flex flex-wrap justify-content-end"><button type="button" id="open-bearing-import-modal" class="btn btn-sm btn-info mg-r-10"><i class="fa-solid fa-file-import mg-r-5"></i>${esc(T('Import bearings'))}</button><button class="btn-add-new btn btn-sm pd-x-5 btn-success btn-uppercase" id="bearing-add"><i class="fa-solid fa-plus mg-r-5"></i>${esc(T('Add New'))}</button></div></div>
    ${filterPanel(p, 'bearing-filters', filters)}
    <div class="dynamic-data-table d-flex overflow-hidden mg-t-10">${dtTable('table-bearings', cols, rows, { cls: 'table table-bordered w-100 tx-12 table-sm table-hover text-uppercase' })}</div>`;
  let overlays = p.bm ? bearingModal(p) : p.imp ? bearingImport(p) : '';
  if (p.toast) overlays += toast(TJ('Success'), '', 'bg-success');
  return page({ content, overlays, modalOpen: !!(p.bm || p.imp), path: `/management/bearing${asideQ(p)}`, title: T('Bearing'), asideApp: mgAside('management-bearing', p) });
}
// importModal.html, js/management/bearing/importModal.js
function bearingImport(p) {
  const m = p.imp, done = m.stage === 'result', rep = m.policy === 1;
  const ST = { ready: [TJ('Insert'), 'primary'], unchanged: [TJ('Unchanged'), 'secondary'], linked: [TJ('Linked'), 'warning'], inserted: [TJ('Inserted'), 'success'], replaced: [TJ('Replaced'), 'success'], kept: [TJ('Kept'), 'secondary'], keep: [TJ('Keep'), 'secondary'], replace: [TJ('Replace'), 'primary'] };
  const stOf = s => (done ? { ready: 'inserted', conflict: rep ? 'replaced' : 'kept' }[s] || s : s === 'conflict' ? (rep ? 'replace' : 'keep') : s);
  const rows = BEARING_FILE.map((r, i) => [`<span id="imp-st-${i}">${badge(...ST[stOf(r[0])])}</span>`, ...r.slice(1).map(esc)]);
  const summary = done
    ? TJ('Inserted: %(inserted)s · Replaced: %(replaced)s · Kept: %(kept)s · Linked: %(linked)s · Unchanged: %(unchanged)s').replace('%(inserted)s', 2).replace('%(replaced)s', rep ? 1 : 0).replace('%(kept)s', rep ? 0 : 1).replace('%(linked)s', 1).replace('%(unchanged)s', 1)
    : TJ('New: %(ready)s · Conflicts: %(conflict)s · Linked: %(linked)s · Unchanged: %(unchanged)s').replace('%(ready)s', 2).replace('%(conflict)s', 1).replace('%(linked)s', 1).replace('%(unchanged)s', 1);
  const extra = done ? '' : `<div id="imp-conflicts" class="form-group mg-t-15"><label>${esc(T('Action for existing bearings with different data'))}</label>${formSelect('imp-policy', { options: [T('Keep existing bearings'), T('Replace unlinked bearings')], value: p.v['imp-policy'] ?? 0, open: p.open === 'imp-policy', hi: p.hi })}</div>`;
  return importModal(m, { id: 'modal-bearing-import', title: T('Import bearings'), cols: [TJ('Status'), TJ('Code'), TJ('Manufacturer'), TJ('Type'), 'BPFO', 'BPFI', 'BSF', 'FTF'], rows, summary, extra, message: done ? TJ('Bearing import completed.') : '', level: 'success', notice: T('Linked bearings will be skipped.') });
}

// --- Operations > Devices (management/devices, js/management/devices-management) ------------------------
const IMP_ST = () => ({ ready: [TJ('Ready'), 'primary'], inserted: [TJ('Inserted'), 'success'], conflict: [TJ('Conflict'), 'danger'] });
const linkBadge = on => badge(on ? TJ('Linked') : TJ('Unlinked'), on ? 'primary' : 'secondary');
function pageDevices(p) {
  const one = p.fSn, F = f => filterField('df', f);
  const filters = `<div class="row">${[['site', T('Site'), 2], ['area', T('Area'), 2], ['sector', T('Sector'), 4], ['machine', T('Machine'), 4], ['asset_type', T('Asset Type'), 3], ['asset', T('Asset'), 5], ['device_type', T('Device Type'), 4], ['device_base', T('Device Base'), 3], ['model', T('Model'), 2], ['version', T('Version'), 1], ['type_process', T('Type Process'), 1], ['link_status', T('Link Status'), 1], ['serial_number', T('Serial Number'), 4, one]].map(F).join('')}</div>
    <div class="row d-flex justify-content-end align-items-center mg-3" id="df-btns"><button id="btn-clear-filter" class="btn btn-xs btn-outline-secondary mg-l-15">${esc(T('Clear Filters'))}</button><button id="open-device-register-modal" class="btn btn-xs btn-success mg-l-15"><i class="fa-solid fa-plus pd-r-2"></i> ${esc(T('Register Device'))}</button><button id="open-params-upload-modal" class="btn btn-xs btn-info mg-l-15"><i class="fa-solid fa-upload pd-r-2"></i> ${esc(T('Device Params Upload'))}</button><button id="open-device-import-modal" class="btn btn-xs btn-info mg-l-15"><i class="fa-solid fa-file-import pd-r-2"></i> ${esc(T('Import devices'))}</button></div>`;
  const cols = ['Site', 'Area', 'Sector', 'Machine', 'Asset Type', 'Asset', 'Device Type', 'Device Base', 'Model', 'Version', 'Type Process', 'Link Status', 'Serial Number'].map(t => ({ t: TJ(t).toUpperCase() }));
  const list = DEVS.concat(p.imported ? DEV_FILE.slice(0, 3).map(r => [null, ...r.slice(2, 5), r[6], r[5], r[1]]) : []).filter(d => !one || d[6] === one);
  const rows = list.map((d, i) => { const a = d[0] == null ? null : ASSETS[d[0]]; return [a ? SITE : '-', a ? a[0] : '-', a ? a[1] : '-', a ? a[2] : '-', a ? L(a[4], { MOTOR: 'MOTOR', REDUTOR: 'GEARBOX', BOMBA: 'PUMP' }[a[4]] || a[4]) : '-', a ? a[4] : '-', d[1], d[2], d[3], d[4], d[5], `<span id="dev-lk-${i}">${linkBadge(!!a)}</span>`, d[6]]; });
  const content = `<div class="devices-content overflow-hidden">${crumb(T('Management'), T('Devices'))}${filterPanel(p, 'devices-filters', filters)}
    <div class="mg-t-10">${dtExport('dev-excel', TJ('Export'))}<div class="dynamic-data-table d-flex overflow-hidden" id="dev-box">${dtTable('table-devices', cols, rows, { dom: '', cls: 'table table-bordered w-100 tx-12 table-sm table-hover text-uppercase' })}</div></div></div>`;
  let overlays = p.reg ? deviceRegister(p) : p.par ? paramsModal(p) : p.imp ? deviceImport(p) : '';
  if (p.toast) overlays += toast(TJ('Success'), p.toast, 'bg-success');
  return page({ content, overlays, modalOpen: !!(p.reg || p.par || p.imp), path: `/management/devices${asideQ(p)}`, title: T('Devices'), asideApp: mgAside('management-device-list', p), asideLeft: mgFilters(p) });
}
const regField = (id, label, inner) => `<div class="form-group" id="rg-${id}"><label>${esc(label)}</label>${inner}</div>`;
// registerModal.html
function deviceRegister(p) {
  const v = p.v, type = v['reg-type'] ?? 0;
  const body = `<form id="form-device-register">${regField('type', T('Device Type'), nativeSelect('reg-type', { options: DEV_TYPES, value: type, open: p.open === 'reg-type', hi: p.hi }))}${regField('base', T('Device Base'), nativeSelect('reg-base', { options: DEV_BASES[type] || DEV_BASES[0], value: 0 }))}${regField('model', T('Model'), textIn('reg-model', v.model))}${regField('version', T('Version'), textIn('reg-version', v.version))}${regField('proc', T('Type Process'), textIn('reg-proc', v.proc))}${regField('sn', T('Serial Number'), textIn('reg-sn', v.sn))}</form>`;
  return modal('modal-device-register', { size: '', title: esc(T('Device Register Modal')), body, footer: `<button id="register-device-btn" type="button" class="btn btn-success">${esc(T('Register'))}</button>` });
}
// paramsUploadModal.html, paramsModal.js
function paramsModal(p) {
  const m = p.par, R = { inserted: ['tx-success', 'fa-check-circle', TJ('Inserted')], updated: ['tx-info', 'fa-rotate', TJ('Updated')], missing: ['tx-warning', 'fa-triangle-exclamation', TJ('Missing parameter')] };
  const zone = m.file ? `<div id="file-info" class="file-info w-100 text-center"><i class="fa-solid fa-file-archive fa-2x text-success mg-b-10"></i><p id="file-name" class="tx-14 tx-semibold mg-b-5">parametros-dispositivos.tar</p><p id="file-size" class="tx-12 text-muted mg-b-10">148.0KB</p><div class="mg-t-10"><button type="button" class="btn btn-sm btn-primary"><i class="fa-solid fa-folder-open mg-r-5"></i>${esc(T('Select file'))}</button></div></div>`
    : `<div class="drop-zone-content w-100 text-center"><i class="fa-solid fa-cloud-upload-alt fa-3x text-muted mg-b-10"></i><p class="tx-14 tx-semibold mg-b-5">${esc(T('Drag and drop your file here'))}</p><p class="tx-12 text-muted mg-b-10">${esc(T('or'))}</p><button type="button" id="btn-select-file" class="btn btn-sm btn-primary"><i class="fa-solid fa-folder-open mg-r-5"></i>${esc(T('Select file'))}</button><p class="tx-11 text-muted mg-t-10">${esc(T('Accepted formats: .tar'))}</p></div>`;
  const res = m.done ? `<div class="results-body mg-t-15" id="par-results"><span class="tx-12 tx-semibold">${esc(TJ('Upload result'))}</span><ul class="list-unstyled m-0 mg-t-10">${PARAMS_RES.map(([ver, model, proc, r], i) => `<li class="mb-2 d-flex align-items-center" id="par-${i}"><div class="d-flex align-items-center min-w-0"><i class="fa-solid ${R[r][1]} ${R[r][0]} tx-16 mg-r-10"></i>${[['Version', ver], ['Model', model], ['Processing type', proc]].map(([l, x]) => `<div class="metadata mr-4"><div class="tx-10 text-muted">${esc(TJ(l))}: ${esc(x)}</div></div>`).join('')}</div><span class="tx-11 tx-bold m-1 ${R[r][0]}">${esc(R[r][2])}</span></li>`).join('')}</ul></div>` : '';
  const body = `<fieldset id="drop-zone" class="drop-zone d-flex align-items-center justify-content-center">${zone}</fieldset>${res}<div class="mg-8 text-right"><label id="latest-template-date" class="mx-2 text-muted tx-12">${esc(TJ('Latest template date'))}: ${L('10/12/2026, 09:15:00', '12/10/2026, 9:15:00 AM')}</label><button id="btn-upload-file" type="button" class="btn btn-xs btn-success"${m.file ? '' : ' disabled'}><i class="fa-solid fa-upload mg-r-5"></i>${esc(T('Submit'))}</button></div>`;
  return modal('modal-params-upload', { size: 'modal-xl', title: esc(T('Device Params Upload Modal')), body, footer: '' }).replace('<div class="modal-footer"></div>', '');
}
// importModal.html, importModal.js
function deviceImport(p) {
  const m = p.imp, done = m.stage === 'result', CAL = { insert: [TJ('Insert'), 'success'], none: [TJ('None'), 'secondary'] };
  const rows = DEV_FILE.map((r, i) => [`<span id="imp-st-${i}">${badge(...IMP_ST()[done && r[0] === 'ready' ? 'inserted' : r[0]])}</span>`, r[1], r[1], '-', r[2], r[3], r[4], r[5], r[6], `<span id="imp-cal-${i}">${badge(...CAL[r[7]])}</span>`]);
  return importModal(m, { id: 'modal-device-import', title: T('Import devices'), csv: true, rows,
    lead: T('Import devices without links. Only vibration and telemetry device calibrations are imported. Offline devices are ignored. Configure other devices again after linking before using their measurements.'),
    cols: ['Import status', 'Serial Number', 'Name', 'Measuring unit', 'Device Type', 'Device Base', 'Model', 'Processing type', 'Version', 'Calibration action'].map(t => TJ(t)),
    summary: `${TJ('Total')}: 5 | ${TJ('Offline devices ignored')}: 1 | ${TJ('Excluded by conflict')}: 1 | ${done ? TJ('Inserted') : TJ('Ready')}: 3`,
    message: done ? T('Device import completed. Devices with serial number conflicts were excluded.') : T('Review the devices before confirming. Serial number conflicts will be excluded and existing devices will not be replaced.'), level: done ? 'success' : 'info',
    notice: T('Only eligible devices will be imported. Devices with conflicting serial numbers will be excluded, and their existing calibrations will remain unchanged.') });
}

// --- Operations > Gateways (management/gateways, js/management/gateways-management) ----------------------
function pageGateways(p) {
  const F = f => filterField('gf', f);
  const filters = `<div class="row">${[['site', T('Site'), 2], ['area', T('Area'), 2], ['sector', T('Sector'), 4], ['machine', T('Machine'), 4], ['asset', T('Asset'), 3], ['hardware_version', T('Hardware Version'), 1], ['part_number', T('Part Number'), 2], ['opc', 'OPC', 1], ['link_status', T('Link Status'), 1], ['serial_number', T('Serial Number'), 4]].map(F).join('')}</div>
    <div class="row d-flex justify-content-end align-items-center mg-0" id="gf-btns"><button id="btn-clear-filter" class="btn btn-xs btn-outline-secondary mg-l-15">${esc(T('Clear Filters'))}</button><button id="open-gateway-import-modal" class="btn btn-xs btn-info mg-l-15"><i class="fa-solid fa-file-import pd-r-2"></i> ${esc(T('Import gateways'))}</button><button id="open-gateway-register-modal" class="btn btn-sm btn-success mg-l-15"><i class="fa-solid fa-plus pd-r-2"></i> ${esc(T('Register Gateway'))}</button></div>`;
  const cols = ['Site', 'Area', 'Sector', 'Machine', 'Asset', 'Hardware Version', 'Part Number', 'OPC', 'Link Status', 'Serial Number'].map(t => ({ t: t === 'OPC' ? t : TJ(t).toUpperCase() }));
  const list = GWS.concat(p.imported ? GW_FILE.slice(0, 2).map(r => [null, null, r[2], r[3], false, false, r[1]]) : []);
  const rows = list.map((g, i) => [g[5] ? SITE : '-', g[0] || '-', g[1] || '-', '-', '-', g[2], g[3], `<span id="gw-opc-${i}">${linkBadge(g[4])}</span>`, `<span id="gw-lk-${i}">${linkBadge(g[5])}</span>`, g[6]]);
  const content = `<div class="gateways-content overflow-hidden">${crumb(T('Management'), 'Gateways')}${filterPanel(p, 'gateways-filters', filters)}
    <div class="mg-t-10">${dtExport('gw-excel', TJ('Export'))}<div class="dynamic-data-table d-flex overflow-hidden" id="gw-box">${dtTable('table-gateways', cols, rows, { dom: '', cls: 'table table-bordered w-100 tx-12 table-sm table-hover text-uppercase' })}</div></div></div>`;
  let overlays = p.reg ? gatewayRegister(p) : p.imp ? gatewayImport(p) : '';
  if (p.toast) overlays += toast(TJ('Success'), p.toast, 'bg-success');
  return page({ content, overlays, modalOpen: !!(p.reg || p.imp), path: `/management/gateways${asideQ(p)}`, title: 'Gateways', asideApp: mgAside('management-gateway-list', p), asideLeft: mgFilters(p) });
}
function gatewayRegister(p) {
  const v = p.v, body = `<form id="form-gateway-register">${regField('sn', T('Serial Number'), textIn('reg-sn', v.sn))}${regField('version', T('Gateway Version'), textIn('reg-version', v.version))}${regField('pn', T('Part Number'), textIn('reg-pn', v.pn))}</form>`;
  return modal('modal-gateway-register', { size: '', title: esc(T('Gateway Register Modal')), body, footer: `<button id="register-gateway-btn" type="button" class="btn btn-success">${esc(T('Register'))}</button>` });
}
function gatewayImport(p) {
  const m = p.imp, done = m.stage === 'result';
  const rows = GW_FILE.map((r, i) => [`<span id="imp-st-${i}">${badge(...IMP_ST()[done && r[0] === 'ready' ? 'inserted' : r[0]])}</span>`, r[1], r[2], r[3]]);
  return importModal(m, { id: 'modal-gateway-import', title: T('Import gateways'), csv: true, rows, lead: T('Import gateways without links or OPC settings.'),
    cols: ['Import status', 'Serial Number', 'Hardware Version', 'Part Number'].map(t => TJ(t)),
    summary: `${TJ('Total')}: 3 | ${TJ('Excluded by conflict')}: 1 | ${done ? TJ('Inserted') : TJ('Ready')}: 2`,
    message: done ? T('Gateway import completed. Gateways with serial number conflicts were excluded.') : T('Review the gateways before confirming. Serial number conflicts will be excluded and existing gateways will not be replaced.'), level: done ? 'success' : 'info',
    notice: T('Only eligible gateways will be imported. Gateways with conflicting serial numbers will be excluded, and existing gateways will remain unchanged.') });
}
