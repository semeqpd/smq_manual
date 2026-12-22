// The pages of the MySemeq - MTE manual, from portal_stream (main): home;
// Management > MTE Download and MTE Upload; PdM Plan > Tree (the offline collect, the
// linked devices, the device and its Setups and Limits); Analyze > Treemap and the analyzer.
// p is the page state.

const page = (o) => ({
  html: portalPage({ user: { ...USER, admin: false }, ...o }),
  path: o.path, title: o.title, bodyClass: o.modalOpen ? 'modal-open' : '',
});
const backdrop = '<div class="modal-backdrop fade show"></div>';
const num = v => (LANG === 'pt' ? String(v).replace('.', ',') : String(v));
const crumb = (...items) => `<nav aria-label="breadcrumb"><ol class="breadcrumb breadcrumb-style1">${items.map((t, i) => i < items.length - 1 ? `<li class="breadcrumb-item"><a href="#">${esc(t)}</a></li>` : `<li class="breadcrumb-item active" aria-current="page">${esc(t)}</li>`).join('')}</ol></nav>`;
const mgAside = (item, p) => appAside('Management', 'management', item, asideOpts(p));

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

function mgFilters(p, extra = []) {
  const s2 = (key, t, ph) => `<li class="mg-t-5-f mx-wd-100" id="li-${key}">${select2(`filter_${key}`, { options: t ? [{ t, sel: true }] : [], placeholder: ph }, { cls: 'custom-select custom-select-sm custom-select-lg ht-base' })}</li>`;
  return asideFilters(`<form id="user-select-filters" name="user-select-filters" class="mx-wd-100p">
    ${s2('zone', '', TJ('All Zones'))}${s2('segment', '', TJ('All Segments'))}${s2('corp', CORP, '')}${s2('site', SITE, '')}${extra.map(e => s2(...e)).join('')}
  </form>
  <li class="nav-item mg-t-5-f mx-wd-100p"><button id="apply-user-filters" type="button" class="btn btn-primary wd-100p btn-filter">${esc(T('Search'))}</button></li>`);
}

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
  return page({ content, overlays, path: `/management/electrical-mte/download${asideQ(p)}`, title: T('MTE Download'), module: 'management', asideApp: mgAside('management-electrical-mte-download', p), asideLeft: mgFilters(p) });
}

function pageMteUpload(p) {
  const zone = p.file
    ? `<div id="file-info" class="file-info w-100 text-center"><i class="fa-solid fa-file-zipper fa-2x text-success mg-b-10"></i><p id="file-name" class="tx-14 tx-semibold mg-b-5">${esc(MTE_ZIP.name)}</p><p id="file-size" class="tx-12 text-muted mg-b-10">${MTE_ZIP.size}</p><div class="mg-t-10"><button type="button" id="btn-change-file" class="btn btn-sm btn-primary"><i class="fa-solid fa-folder-open mg-r-5"></i>${esc(T('Select file'))}</button></div></div>`
    : `<div class="drop-zone-content w-100 text-center"><i class="fa-solid fa-cloud-upload-alt fa-3x text-muted mg-b-10"></i><p class="tx-14 tx-semibold mg-b-5">${esc(T('Drag and drop your file here'))}</p><p class="tx-12 text-muted mg-b-10">${esc(T('or'))}</p><button type="button" id="btn-select-file" class="btn btn-sm btn-primary"><i class="fa-solid fa-folder-open mg-r-5"></i>${esc(T('Select file'))}</button><p class="tx-11 text-muted mg-t-10">${esc(T('Accepted formats: .zip'))}</p></div>`;
  const hd = (id, c, t) => `<span id="header-${id}" class="list-header-span airport-card-text-color ${c} text-center tx-uppercase tx-bold">${t}</span>`;
  const cards = p.done ? `<div id="cards-container" class="mte-cards mg-t-20"><div id="card-list-header" class="mte-card-list-header row w-100 card-list-upload d-flex align-items-center">
      ${hd('type', 'col-1', esc(T('Type')))}${hd('filename', 'col-1', esc(T('Filename')))}${hd('corporation-site', 'col-1', `${esc(T('Corporation'))} - ${esc(T('Site'))}`)}${hd('location', 'col-2', esc(T('Location')))}${hd('tag', 'col-1', esc(T('Asset')))}${hd('message', 'col-1', esc(T('Message')))}${hd('mte-id', 'col-1', esc(T('MTE ID')))}${hd('date', 'col-1', esc(T('Date')))}${hd('justification', 'col-1', esc(T('Justification')))}${hd('status', 'col-1', esc(T('Status')))}${hd('download', 'col-1', esc(T('Download')))}</div>
      <ul id="cards-list" class="mte-cards-list list-unstyled mg-t-10 pd-0">${MTE_FILES().map((f, i) => { const c = (k, t, x = '') => `<span class="${k} card-column airport-card-text-color text-center ${x}">${t}</span>`; return `<li class="airport-card shadow row w-100 mx-1" id="mte-card-${i}">${c('col-1', f[0])}${c('col-1', f[1], 'card-filename')}${c('col-1', `${CORP} - ${SITE}`)}${c('col-2', `${ASSETS[i][0]} / ${ASSETS[i][1]} / ${ASSETS[i][2]}`)}${c('col-1', f[2])}${c('col-1', f[4] ? esc(T('File sent successfully.')) : `<i class="fa-solid fa-info-circle cursor-pointer" id="mte-info-${i}"></i>`)}${c('col-1', f[3])}${c('col-1', '15/12/2026 08:30')}${c('col-1', '-')}<span class="col-1 card-column text-center"><span class="badge ${f[4] ? 'badge-success' : 'badge-danger'} d-inline-flex align-items-center pd-y-3 pd-x-6" id="mte-st-${i}"><span>${esc(f[4] ? TJ('Success') : TJ('Error'))}</span></span></span>${c('col-1', f[4] ? '-' : `<i class="fas fa-download pointer" id="mte-err-${i}"></i>`)}</li>`; }).join('')}</ul></div>` : '';
  const content = `${crumb(T('Management'), T('MTE Upload'))}
    <div class="row"><div id="upload-section" class="col-12">
      <fieldset id="drop-zone" class="drop-zone d-flex align-items-center justify-content-center">${zone}</fieldset>
      <div class="mg-t-20 text-right">${p.done ? `<button id="btn-new-upload" type="button" class="btn btn-secondary"><i class="fa-solid fa-plus mg-r-5"></i>${esc(T('New Upload'))}</button>` : `<button id="btn-upload-file" type="button" class="btn btn-success"${p.file ? '' : ' disabled'}><i class="fa-solid fa-upload mg-r-5"></i>${esc(T('Submit'))}</button>`}</div>
      ${p.prog != null && !p.done ? `<div id="upload-progress-container" class="upload-progress mg-t-15"><div class="progress"><div class="progress-bar progress-bar-striped" style="width:${p.prog}%">${p.prog}%</div></div></div>` : ''}
      ${cards}
    </div></div>`;
  const tip = p.tip ? `<div class="tooltip bs-tooltip-top show" role="tooltip" data-anchor="#mte-info-2" data-place="top" style="position:absolute"><div class="arrow"></div><div class="tooltip-inner">${esc(L('Equipamento sem o MTE ID 1002 na planta.', 'Asset without the MTE ID 1002 on the site.'))}</div></div>` : '';
  return page({ content, overlays: tip, path: `/management/electrical-mte/upload${asideQ(p)}`, title: T('MTE Upload'), module: 'management', asideApp: mgAside('management-electrical-mte-upload', p) });
}

// --- PdM Plan > Tree (implantation/create.html; js/implantation/create) ----------------------------
function fancyTree(p) {
  const node = (n, level, last) => {
    const kids = n.kids || [];
    const folder = level < 5;
    const open = folder && p.exp.includes(n.t);
    const exp = !folder || !kids.length ? (last ? 'nl' : 'n') : open ? (last ? 'el' : 'e') : (last ? 'cl' : 'c');
    const ico = folder ? (open ? 'ef' : 'cf') : 'c';
    const cls = ['fancytree-node'];
    if (folder) cls.push('fancytree-folder');
    if (open) cls.push('fancytree-expanded');
    if (kids.length) cls.push('fancytree-has-children');
    if (last) cls.push('fancytree-lastsib');
    if (p.active === n.t) cls.push('fancytree-active', 'fancytree-focused');
    cls.push(`fancytree-exp-${exp}`, `fancytree-ico-${ico}`);
    const id = 'n-' + n.t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\W/g, '-');
    const sub = open && kids.length ? `<ul role="group">${kids.map((k, i) => node(k, level + 1, i === kids.length - 1)).join('')}</ul>` : '';
    return `<li role="treeitem"${last ? ' class="fancytree-lastsib"' : ''}><span class="${cls.join(' ')}" id="${id}"><span class="fancytree-expander"></span><span class="fancytree-icon"></span><span class="fancytree-title">${esc(n.t)}</span></span>${sub}</li>`;
  };
  const root = { t: SITE, kids: TREE };
  return `<ul class="ui-fancytree fancytree-container fancytree-plain fancytree-ext-contextMenu fancytree-ext-dnd5 fancytree-ext-filter fancytree-connectors" tabindex="0" role="tree">${node(root, 1, true)}</ul>`;
}

function treeMenu(p) {
  const it = (key, name, icon, dis) => `<li class="context-menu-item context-menu-icon context-menu-icon--fa5${dis ? ' context-menu-disabled' : ''}" id="cm-${key}"><i class="${icon} context-menu-icon--fa5"></i><span>${esc(name)}</span></li>`;
  const sep = '<li class="context-menu-item context-menu-separator context-menu-not-selectable"></li>';
  return `<ul class="context-menu-list context-menu-root" id="tree-menu" style="width: 220px; top: ${p.menuAt.y}px; left: ${p.menuAt.x}px; z-index: 9999; display: block;">${[
    it('expand-all', TJ('txt_expand_all'), 'fa-solid fa-caret-down'), it('collapse-all', TJ('Collapse All'), 'fa-solid fa-caret-up'), sep,
    it('create', TJ('Devices'), 'fa-solid fa-plus'), it('edit', TJ('txt_edit'), 'fa-solid fa-pen-to-square'), it('fce', 'FCE', 'fa-solid fa-wrench'),
    it('duplicate', TJ('txt_duplicate'), 'fa-solid fa-clone'), it('copy', TJ('txt_copy'), 'fa-solid fa-copy'), it('paste', TJ('txt_paste'), 'fa-solid fa-paste', true),
    it('disable-enable', TJ('txt_disable_enable'), 'fa-solid fa-check'), it('delete', TJ('txt_delete'), 'fa-solid fa-trash'), sep,
    it('collect-add', TJ('Offline Collect'), 'fa-solid fa-plus'), it('collect-remove', TJ('Offline Collect'), 'fa-solid fa-minus'), it('change-cadence', TJ('Change Cadence'), 'fa-solid fa-rotate'), sep,
    it('telemetry', TJ('Telemetry'), 'fa-solid fa-plus'), it('gateway', 'Gateway', 'fa-solid fa-plus'), sep,
    it('quit', TJ('txt_quit'), 'fa-solid fa-xmark')].join('')}</ul>`;
}

function pageTree(p) {
  const action = (label, icon, id) => `
                        <li class="airport-card shadow-sm w-100 px-4 py-2 my-2 d-flex align-items-center justify-content-between">
                            <div class="flex-grow-1 tx-uppercase text-break"><span class="airport-card-text-color text-break">${esc(T(label))}</span></div>
                            <div class="flex-shrink-0"><button id="${id}" class="btn btn-outline-primary tx-bold w-20"><i class="fa-solid ${icon}"></i></button></div>
                        </li>`;
  const content = `${breadcrumb([T('PdM Plan'), T('Tree')])}
<div class="row row-xs justify-content-between">
    <div class="col col-lg-9">
        <div class="box-body overflow-auto mn-ht-25v mx-ht-70v mx-1 ml-2">
            <div class="row row-xs mg-t-0 align-items-center justify-content-between">
                <div class="col-md-2 mg-b-5">
                    <div class="card card-body revision">
                        <h6 class="tx-uppercase tx-11 tx-spacing-1 tx-color-02 tx-semibold mg-b-8">${esc(T('Revision'))}</h6>
                        <div class="d-flex d-lg-block d-xl-flex align-items-end"><h3 class="tx-normal tx-rubik mg-b-0 mg-r-5 lh-1" id="revision-number">42</h3></div>
                    </div>
                </div>
                <div class="d-flex col-md-6 justify-content-end">
                    <button type="button" id="register-device" class="btn btn-primary">${esc(T('Register Device'))}</button>
                    <button type="submit" id="reset-tree" class="btn btn-secondary mg-l-5">${esc(T('Reset'))}</button>
                    <button type="submit" id="save-tree" class="btn btn-success mg-l-5" disabled>${esc(T('Save'))}</button>
                </div>
            </div>
            <div class="impl-tree row row-xs mg-t-20">
                <div class="col-md-12">
                    <div id="tree">${fancyTree(p)}</div>
                </div>
            </div>
            <div class="d-flex justify-content-end mg-t-10">
                <span class="tree-msg" id="tree-msg">${esc(T("The tree's features are accessed via the right mouse button."))}</span>
            </div>
        </div>
    </div>
    <div class="col col-lg-3">
        <div class="box-body overflow-auto mn-ht-25v mx-ht-70v mx-1 mr-2">
            <h6 class="tx-uppercase tx-14 tx-spacing-1 tx-color-02 tx-semibold">${esc(T('Actions'))}</h6>
            <div id="pdm-exports-container" class="row row-xs mg-t-20">
                <div class="col">
                    <ul class="pdm-exports tx-12 px-2">${action('Assets', 'fa-list', 'exp-assets')}${action('Devices Links', 'fa-desktop', 'exp-devices-links')}${action('Lubricants', 'fa-oil-can', 'exp-lubricants')}${action('Templates', 'fa-paste', 'exp-templates')}
                    </ul>
                </div>
            </div>
        </div>
    </div>
</div>`;
  let overlays = '';
  if (p.menuAt) overlays += treeMenu(p);
  const m = { off: offModal, impl: implModal, dev: devModal, setup: setupModal }[p.modal];
  if (m) overlays += m(p) + backdrop;
  if (p.modal === 'setup') overlays = overlays.replace(backdrop + backdrop, backdrop);
  if (p.choice) overlays += choiceModal(esc(TJ('This action will add offline data collect to all equipment below this level. Do you wish to continue?')));
  if (p.toast) overlays += p.toast.t ? toast(p.toast.t, p.toast.m, 'bg-success') : toast(TJ('Success'), p.toast, 'bg-success');
  return page({
    content, overlays, modalOpen: !!p.modal, module: 'pdm', page: 'implantation-create',
    path: `/implantation/create${asideQ(p)}`, title: T('Tree'),
    asideApp: appAside('Pdm Plan', 'pdm', 'implantation-create', asideOpts(p)),
  });
}

function serviceDropdown(p) {
  const name = p.service ? TJ('Telemetry') : T('Technique');
  const items = ['Vibration', 'Temperature', 'Telemetry', 'Oil', 'Electric', 'Ultrasound'];
  return `
            <div class="dropdown${p.svcOpen ? ' show' : ''}" id="svc-dd">
                <button class="btn btn-sm btn-secondary dropdown-toggle" type="button" id="dropdown-service" aria-expanded="${!!p.svcOpen}">
                    ${esc(name)}
                </button>
                <div class="dropdown-menu${p.svcOpen ? ' show' : ''}" style="${p.svcOpen ? 'position: absolute; transform: translate3d(0px, 31px, 0px); top: 0px; left: 0px;' : ''}">${items.map(s => `
                    <a class="dropdown-item link-service" href="#" id="svc-${s}">${esc(TJ(s))}</a>`).join('')}
                </div>
            </div>`;
}

// --- the modals of the tree, for an asset ----------------------------------------------------------
const field = (cls, label, inner, id = '') => `<div class="${cls}"${id ? ` id="${id}"` : ''}><label class="d-block">${esc(label)}</label>${inner}</div>`;
const input = (id, v, extra = '') => `<input id="${id}" type="text" class="form-control" value="${esc(String(v))}"${extra}>`;
const divider = (t, id = '') => `<div class="divider-text tx-normal"${id ? ` id="${id}"` : ''}>${esc(t)}</div>`;
const fileIn = (id, label) => `<div class="custom-file"><input type="file" class="custom-file-input" id="${id}"><label class="custom-file-label" for="${id}">${esc(label)}</label></div>`;

// + Offline Collect (modal-offline.html; contextMenuActions.js): the technique, the
// subtechnique of the electric (the MTE), the cadence and the first collect date
function offModal(p) {
  const v = p.v, elec = v['off-global-service'] === 6;
  const ns = (id, opts) => nativeSelect(id, { options: opts, value: v[id] ?? 0, open: p.open === id, hi: p.hi });
  const body = `<form id="form-off-global" novalidate>
    <div class="form-group" id="og-service"><label for="off-global-service">${esc(T('Collect technique'))}</label>${ns('off-global-service', [T('Select a technique'), ...OFF_SERVICES()])}</div>
    ${elec ? `<div class="form-group subservice-div" id="og-sub"><label for="off-subservice">${esc(T('Subtechnique'))}</label>${ns('off-subservice', OFF_SUB())}</div>` : ''}
    <div class="form-group" id="og-cadence"><label for="off-global-cadence">${esc(T('Collect cadence'))}</label>${ns('off-global-cadence', [T('Select a cadence'), ...CADENCES()])}</div>
    <div class="form-group mt-3"><div class="custom-control custom-switch" id="first-collect-switch-container"><input type="checkbox" class="custom-control-input" id="off-glb-first-collect"><label class="custom-control-label" for="off-glb-first-collect">${esc(T('Set First Collect Date'))}</label></div></div>
  </form>`;
  return modal('modal-off-global', { title: esc(T('Offline Global Setup')), body, footer: `<button id="link-off-global" type="button" class="btn btn-success">${esc(T('Save'))}</button>` });
}

// + Devices on an asset (modal-impl.html): the photos and the linked devices
function implModal(p) {
  const list = LINKED().map((d, i) => `<div class="d-flex"><button type="button" class="btn-device-list list-group-item list-group-item-action" id="ld-${i}">${esc(d)}</button><button type="button" class="btn-remove tx-10"><i class="fa-solid fa-x"></i></button></div>`).join('');
  const body = `<div id="install-assets" class="row">
    <div class="col-md-6">
      <div class="row"><div class="col-8 form-group"><label for="template">${esc(T('Templates'))}</label><select id="template" class="custom-select"><option>${esc(L('MOTOR ELÉTRICO', 'ELECTRIC MOTOR'))}</option></select></div><div class="col-4 d-flex align-items-end form-group"><button type="button" class="btn btn-primary w-100">${esc(T('Apply Templates'))}</button></div></div>
      ${field('form-group', T('Asset Photo'), fileIn('asset-image', T('Choose file')))}
      ${field('form-group', T('Asset Plate Photo'), fileIn('asset-plate', T('Choose file')))}
    </div>
    <div id="devices-div" class="col-md-6"><span class="d-flex justify-content-center pd-5">${esc(T('Linked Devices'))}</span><ul id="device-list" class="list-group devices-list">${list}</ul>
      <button type="button" id="add-device" class="btn btn-primary mg-t-10 w-100">${esc(T('Link Device'))}</button></div>
  </div>`;
  return modal('modal-implantation', { title: esc('MOTOR 01'), body, size: 'modal-xl', footer: '' }).replace(/<div class="modal-footer"><\/div>/, '');
}

// the device (modal-device-link.html; device_link/content.js electric): the MTE collector
function devModal(p) {
  const body = `<form id="device-form" class="row">
    <div id="req-device-fields" class="col-lg-6">
      <div class="row">${field('col-6 form-group', T('Serial Number'), input('serial-number', MTE_DEV.sn, ' disabled'))}${field('col-6 form-group', T('Device Type'), input('device-type', MTE_DEV.type, ' disabled'))}</div>
      <div class="row">${field('col-6 form-group', T('Technique'), select2('services', { options: [{ t: L('ELÉTRICA', 'ELECTRIC'), sel: true }] }, { multiple: true }), 'dv-tech')}${field('col-6 form-group', T('Subtechnique'), `<select id="subservice" class="custom-select ht-base"><option>${esc(T('MTE Static AC'))}</option></select>`, 'dv-sub')}</div>
      <div class="row">${field('col-6 form-group', T('Device image'), fileIn('device-image', T('Choose file')))}${field('col-6 form-group', T('Device Base'), '<select id="device-base" class="custom-select"><option></option></select>')}</div>
      <div class="row" id="point-desc-div">${field('col-6 form-group', T('Point Description'), input('point-description', MTE_DEV.point))}</div>
      <div class="custom-control custom-checkbox mg-b-10"><input id="custom-point" type="checkbox" class="custom-control-input" checked><label class="custom-control-label" for="custom-point">${esc(T('Custom Description'))}</label></div>
      <label>${esc(T('Records'))}</label><div class="bd rounded pd-5 tx-11" id="dv-records"><span class="badge badge-secondary mg-r-5">${esc(TJ('Linked by'))}</span>${esc(USER.fullName)} - 2026-12-15 09:20:14</div>
    </div>
    <div id="detail-container" class="col-lg-6"><div class="row" id="dv-electric">
      <div class="col-12">${divider(TJ('Electric').toUpperCase(), 'electric-divider-text')}</div>
      ${field('col-4 mg-b-10', TJ('Current'), input('current', '120'))}${field('col-4 mg-b-10', TJ('Voltage'), input('voltage', '380'))}${field('col-4 mg-b-10', TJ('Cos φ (Fi)'), input('power-factor', num('0.85')))}
      <div class="col-md-12 mg-b-10"><div class="custom-control custom-checkbox"><input type="checkbox" class="custom-control-input" id="enabled-voltage" checked><label class="custom-control-label" for="enabled-voltage">${esc(TJ('Enabled Voltage'))}</label></div></div>
      <div class="col-6 mg-b-10"><button type="button" class="btn-table-modal btn btn-primary w-100" id="dv-setup">${esc(TJ('Setup'))}</button></div>
      <div class="col-6 mg-b-10"><button type="button" id="btn-calib-sensi" class="btn btn-primary w-100">${esc(TJ('Calibration | Sensitivity'))}</button></div>
    </div></div>
  </form>`;
  const footer = `<button id="open-device-params" class="btn btn-primary m-right-10">${esc(T('Params'))}</button><button type="submit" id="submit-device" class="btn btn-success">${esc(T('Save'))}</button>`;
  return modal('modal-device-link', { title: esc(`${MTE_DEV.sn} - ${MTE_DEV.type}`), body, footer, size: 'modal-xl' });
}

// Setups and Limits (modal-setups-limits.html; device_link/setups.js, content.js)
function setupModal(p) {
  const ss = MTE_SETUPS(), k = p.setup || 0, s = ss[k];
  const list = ss.map((x, i) => `<div class="d-flex"><button type="button" class="btn-points-list list-group-item list-group-item-action${i === k ? ' active' : ''}" id="sd-${i}">${esc(setupDesc(x).toLowerCase())}</button><button type="button" class="btn-remove tx-10 btn-remove-setup"><i class="fa-solid fa-x"></i></button></div>`).join('');
  const lim = name => `<div class="col-4 border-right" id="lim-${name.toLowerCase()}"><label class="d-flex justify-content-center">${name}</label>${divider(TJ('Yellow'))}<div class="row">${field('col-md-6 mg-b-10', TJ('Bottom'), input(`yb-${name}`, ''))}${field('col-md-6 mg-b-10', TJ('Top'), input(`yt-${name}`, ''))}</div>${divider(TJ('Red'))}<div class="row">${field('col-md-6 mg-b-10', TJ('Bottom'), input(`rb-${name}`, ''))}${field('col-md-6 mg-b-10', TJ('Top'), input(`rt-${name}`, ''))}</div></div>`;
  const body = `<div class="row">
    <div id="points-div" class="col-lg-4">
      <div id="sl-points">${field('form-group', T('Points'), `<select id="points-services" class="custom-select"><option>${MTE_DEV.point}</option></select>`)}</div>
      <label>${esc(T('Setup Description'))}</label><ul id="points-list" class="list-group devices-list">${list}</ul>
      <div class="d-flex justify-content-between"><button type="button" id="add-setup" class="mg-t-10 ht-36 btn btn-success">${esc(T('Add'))}</button><button type="submit" id="submit-setup" class="mg-t-10 ht-36 btn btn-success">${esc(T('Save'))}</button></div>
    </div>
    <form id="setup-form" class="col-lg-8"><div id="sl-setup">${divider('Setup')}
      <div class="row">${field('col-md-4 mg-b-10', T('Setup Type'), `<select id="setup-type" class="custom-select"><option>${esc(s.t)}</option></select>`)}${field('col-md-4 mg-b-10', T('Number of Lines'), input('num-line', p.v.lines ?? s.lines), 'sl-lines')}${field('col-md-4 mg-b-10', T('Plot Range'), input('plot-range', s.plot))}</div>
      <div class="row" id="setup-data">${field('col-md-6 mg-b-10', TJ('Phase'), `<select id="phase" class="custom-select"><option>${s.ph}</option></select>`)}${field('col-md-6 mg-b-10', TJ('Type'), `<select id="type" class="custom-select"><option>${s.ty}</option></select>`)}</div></div>
      <div id="sl-limits">${divider(T('Limits'))}<div id="setup-limits" class="row">${lim('RMS')}${lim('PKPK')}${lim('SPEC')}</div></div>
    </form>
  </div>`;
  return modal('modal-setups-limits', { title: esc(T('Setups and Limits')), body, size: 'modal-xl', extra: 'modal-level-2', footer: '' }).replace(/<div class="modal-footer"><\/div>/, '');
}

// --- Analyze > Treemap, with the electric technique (the grid of the assets) ------------------------
function pageTreemap(p) {
  const st = c => `<i class="fa-solid fa-circle color-status-${c}"></i>`;
  const rows = p.service ? ASSETS.map((a, i) => [a[0], a[1], a[2], L('MOTOR ELÉTRICO', 'ELECTRIC MOTOR'), a[4], `2026-12-${String(15 - i).padStart(2, '0')} 10:20`, i ? `MTE-0000${i + 1}` : MTE_DEV.sn, st(i === 2 ? 'stopped' : 'normal'),
    `<a href="#" class="nav-link link-analyzer" id="link-${i}"><i class="link-analyzer fa-solid fa-chart-line"></i></a>`]) : [];
  const cols = ['Area', 'Sector', 'Machine', 'Asset Type', 'Asset', 'Date', 'Device', 'Status', 'Analyzer'].map(t => ({ t: TJ(t) }));
  const charts = p.service ? `
<div id="content-indicator" class="row row-xs row-md pd-0 treemap-fullscreen-container">
    <div class="col col-12 col-md-2 col-lg-2 col-sidebar"><div id="chart-status" class="mw-100 monitor-chart bd position-relative">${plotDonut({ w: 200, h: 260, values: [4, 1], colors: ['#085E00', '#5e6a85'], labels: [TJ('Normal'), TJ('Stopped')], hole: 0.6 })}</div></div>
    <div class="col col-12 col-md-10 col-lg-10 col-treemap"><div id="treemap" class="mw-100 monitor-chart bd position-relative treemap-chart">${treemapSvg(1000, 260)}</div></div>
</div>` : '';
  const content = `${charts}
<div class="row row-xs row-md mg-t-10"><div class="col col-12" id="grid-col">${dtTable('grid-monitor', cols, rows, { cls: 'table table-sm table-bordered table-hover tx-12 tx-center wd-100p-f' })}</div></div>`;
  return page({
    content, module: 'analyze', page: 'analyze-status', navRight: serviceDropdown({ ...p, service: p.service ? 5 : null }).replace(esc(TJ('Telemetry')), esc(TJ('Electric'))),
    path: `/analyze/status/${p.service || 1}${asideQ(p)}`, title: T('Treemap'),
    asideApp: appAside('Analyze', 'analyze', 'analyze-status', asideOpts(p)),
  });
}
function treemapSvg(w, h) {
  const boxes = [{ t: 'ÁREA A', x: 0, y: 0, w: 0.6, h: 1, c: '#085E00' }, { t: 'ÁREA B', x: 0.6, y: 0, w: 0.4, h: 1, c: '#085E00' }];
  let s = svgOpen(w, h);
  s += `<rect x="1" y="1" width="${w - 2}" height="24" fill="#2b3b5a"/>` + svgText(8, 13, SITE, { anchor: 'start', size: 12 });
  for (const b of boxes) {
    const x = b.x * w + 2, y = 28 + b.y * (h - 30), bw = b.w * w - 4, bh = b.h * (h - 30) - 4;
    s += `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" fill="${b.c}" stroke="${PLOT.bg}" stroke-width="2"/>` + svgText(x + 8, y + 14, b.t, { anchor: 'start', size: 13 });
  }
  return s + '</svg>';
}

// --- the analyzer of an MTE collector (electric/analyzer.html, analyzer/initial-charts.html: the
// MTE charts radar, tendency and RIC; polarization, step voltage and step voltage - tension) ---------
const RADAR_AX = ['IS', 'IR', 'Ymb', 'VRT', 'VST', 'VRS', 'TDI', 'TDV', 'SI', 'TkW', 'SkW', 'RkW', 'FLA', 'Smb', 'Spd', 'TPF', 'SPF', 'RPF', 'TCF', 'SCF', 'RCF', 'Imb', 'IT'];
function radarSvg() {
  const w = 360, h = 290, cx = w / 2, cy = h / 2 + 6, R = 112, n = RADAR_AX.length;
  const P = (k, r) => [cx + r * Math.sin(2 * Math.PI * k / n), cy - r * Math.cos(2 * Math.PI * k / n)];
  let s = svgOpen(w, h);
  [0.25, 0.5, 0.75, 1].forEach(f => { s += `<polygon points="${RADAR_AX.map((_, k) => P(k, R * f).join(',')).join(' ')}" fill="none" stroke="#3a4a6b" stroke-width="1"/>`; });
  RADAR_AX.forEach((a, k) => { const [x, y] = P(k, R), [lx, ly] = P(k, R + 14); s += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#3a4a6b"/>` + svgText(lx, ly + 3, a, { size: 9 }); });
  const val = k => R * (0.3 + 0.45 * Math.abs(Math.sin(k * 1.9)) + (k % 5 === 0 ? 0.2 : 0));
  s += `<polygon points="${RADAR_AX.map((_, k) => P(k, val(k)).join(',')).join(' ')}" fill="rgba(30,144,255,0.35)" stroke="#1E90FF" stroke-width="1.5"/>`;
  s += `<polygon points="${RADAR_AX.map((_, k) => P(k, R * 0.62).join(',')).join(' ')}" fill="none" stroke="#e03131" stroke-width="1" stroke-dasharray="3 3"/>`;
  return s + '</svg>';
}
function mteLines(id, title, ytitle, series, { y1 = 50, x1 = 10, w = 520, h = 290 } = {}) {
  const chart = plotLines({ w, h, fluid: true, m: { l: 48, r: 14, t: 28, b: 28 }, x0: 0, x1, y0: 0, y1,
    xTicks: [0, x1 / 2, x1].map(v => ({ v, t: String(v) })), yTicks: [0, y1 / 2, y1].map(v => ({ v, t: String(v) })), series });
  return `<div class="col-md-4 pd-x-5-f"><div id="${id}" class="h-100 w-100 cleaner-charts bd position-relative"><div class="tx-12 text-center pd-t-5" style="color:#e0e0e0">${esc(title)} <span class="tx-10 op-7">${esc(ytitle)}</span></div>${chart}</div></div>`;
}
function pageAnalyzer(p) {
  const tl = timelineSvg({ x0: 13.5, x1: 15.5, ticks: [[13.75, '13:45'], [14, '14:00'], [14.25, '14:15'], [14.5, '14:30'], [14.75, '14:45'], [15, '15:00'], [15.25, '15:15']].map(([v, t]) => ({ v, t })),
    ev: { measures: [13.62, 15.38] }, cursor: 15.38 });
  const curve = (f, n = 40, x1 = 10) => Array.from({ length: n + 1 }, (_, k) => [k * x1 / n, f(k * x1 / n)]);
  const charts = `<div id="mte-analyzer-graph">
    <section id="first-row-graph-mte" class="row row-xxs mg-0" style="height:300px">
      <div class="col-md-4 pd-x-5-f"><div id="radar-mte" class="h-100 w-100 cleaner-charts bd">${radarSvg()}</div></div>
      ${mteLines('tendency-mte', TJ('Tendency'), '%', [{ pts: curve(() => 46), color: '#1E90FF', width: 1.5 }, { pts: curve(() => 40), color: '#5c7cfa', width: 1, dash: '4 3' }, { pts: curve(() => 1), color: '#f59f00', width: 1.5 }])}
      ${mteLines('ric', 'RIC', 'L (mH)', [1, 2, 3].map(k => ({ pts: curve(x => 20 + 6 * k + 4 * Math.sin(x * 2 + k)), color: PLOTLY[k - 1], width: 1.5 })))}
    </section>
    <section id="second-row-graph-mte" class="row row-xxs mg-0 mg-t-5" style="height:300px">
      ${mteLines('polarization', TJ('Polarization'), 'R (MΩ)', [{ pts: curve(x => 900 * (1 - Math.exp(-x / 2.5))), color: '#1E90FF', width: 1.5 }], { y1: 1000 })}
      ${mteLines('step-voltage', TJ('Step Voltage'), 'I (uA)', [{ pts: curve(x => 2 + Math.floor(x / 2) * 1.5), color: '#20c997', width: 1.5 }], { y1: 12 })}
      ${mteLines('step-voltage-tension', TJ('Step Voltage - Tension'), 'I (uA)', [{ pts: curve(x => 3 + Math.floor(x / 2.5) * 2), color: '#fab005', width: 1.5 }], { y1: 12 })}
    </section></div>`;
  const content = `
${analyzerTitle(PATH, [MTE_DEV.point], MTE_DEV.point)}
${timelineRow({ service: 5, svg: tl, device: `MOTOR 01`, sensor: MTE_DEV.sn, date: '15/12/2026 15:23:00' })}
${charts}`;
  const b = (id, cls, t) => `<div class="col-12 mg-b-5"><button id="${id}" type="button" class="btn ${cls} wd-100p tx-13">${esc(t)}</button></div>`;
  const body = `<div class="pd-10"><div class="divider-text">${esc(T('Analysis'))}</div><div class="row row-xxs">
    <div class="col-4"><button id="btn-normal" type="button" class="btn btn-success pd-x-0 wd-100p tx-13">${esc(T('Normal'))}</button></div><div class="col-4"><button id="btn-follow-up" type="button" class="btn btn-warning pd-x-0 wd-100p tx-13">${esc(T('Follow-up'))}</button></div><div class="col-4"><button id="btn-prepare-report" type="button" class="btn btn-danger pd-x-0 wd-100p tx-13">${esc(T('Report'))}</button></div></div>
    <div class="row row-xxs mg-t-5">${b('btn-notes', 'btn-primary', T('Notes'))}${b('open-modal-fce', 'btn-primary', 'FCE')}${b('btn-mte-collection-request', 'btn-primary', T('Request Box MTE Collection'))}</div></div>`;
  const tree = ftree({ t: SITE, kids: TREE }, { open: PATH.slice(0, 4), active: 'MOTOR 01' });
  return page({
    content, module: 'analyze', page: 'analyzer', path: '/analyze/5', title: T('Analyzer'),
    asideApp: appAside('Analyze', 'analyze', 'analyzer', { onlyActive: false }),
    asideLeft: analyzerAsideLeft({ filtersOpen: true, tree }), overlays: analyzerRight({ open: p.opt, body }),
  });
}
