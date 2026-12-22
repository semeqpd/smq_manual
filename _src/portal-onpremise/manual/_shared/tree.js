// PdM Plan > Tree of the OnPremise portal (implantation/create.html, js/implantation/create):
// the plant, the menu of the right button and the windows of an asset. Used by PdM Plan, OPC
// and MTE. Loaded after base.js and tools.js; the manual may give TREE_MODALS (key -> function(p)).

// name - tag, as the tree writes them; the titles are unique (they are the keys of p.exp and p.active)
const ROOT = `${SITE} - 1`;
const AREA_A = 'ÁREA A - AA', SEC_A1 = 'SETOR A1 - A1', MQ1 = 'MÁQUINA 01 - MQ01', MOTOR1 = 'MOTOR - M01', GEAR1 = 'REDUTOR - R01';
const TREE = () => [
  { t: AREA_A, kids: [{ t: SEC_A1, kids: [{ t: MQ1, kids: [{ t: MOTOR1 }, { t: GEAR1 }] }, { t: 'MÁQUINA 02 - MQ02', kids: [{ t: 'MOTOR - M02' }] }] }, { t: 'SETOR A2 - A2', kids: [{ t: 'MÁQUINA 03 - MQ03', kids: [{ t: 'BOMBA - B03' }] }] }] },
  { t: 'ÁREA B - AB', kids: [{ t: 'SETOR B1 - B1', kids: [{ t: 'MÁQUINA 04 - MQ04', kids: [{ t: 'MOTOR - M04' }, { t: 'VENTILADOR - V04' }] }] }, { t: 'SETOR B2 - B2', kids: [{ t: 'MÁQUINA 05 - MQ05', kids: [{ t: 'COMPRESSOR - C05' }] }] }] },
  { t: 'ÁREA C - AC', kids: [{ t: 'SETOR C1 - C1', kids: [{ t: 'MÁQUINA 06 - MQ06', kids: [{ t: 'MANCAL - MC06' }] }] }] },
];
// the selector of the title of a node
const nodeId = t => 'n-' + t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\W/g, '-');
const nodeSel = t => `#${nodeId(t)} > .fancytree-title`;
const levelOf = (t, nodes = [{ t: ROOT, kids: TREE() }], l = 1) => { for (const n of nodes) { if (n.t === t) return l; const k = n.kids && levelOf(t, n.kids, l + 1); if (k) return k; } return 0; };

// p.kids: the plant drawn (default TREE()); p.cls: { title: extra class } (inactive, highlight-success...)
function fancyTree(p) {
  let h = ftree({ t: ROOT, kids: p.kids || TREE() }, { open: p.exp, active: p.active });
  for (const [t, c] of Object.entries(p.cls || {})) h = h.replace(new RegExp(`class="([^"]*)" id="${nodeId(t)}"`), `class="$1 ${c}" id="${nodeId(t)}"`);
  return h;
}

// the menu of the right button (createTree.js); p.menuLevel: the level of the node (1 site ... 5 asset)
function treeMenu(p) {
  const lv = p.menuLevel || 5, off = !!p.menuOff, first = lv === 1;
  const it = (key, name, icon, dis) => `<li class="context-menu-item context-menu-icon context-menu-icon--fa5${dis ? ' context-menu-disabled' : ''}" id="cm-${key}"><i class="${icon} context-menu-icon--fa5"></i><span>${esc(name)}</span></li>`;
  const sep = '<li class="context-menu-item context-menu-separator context-menu-not-selectable"></li>';
  const below = [0, TJ('Area'), TJ('Sector'), TJ('Machine'), TJ('Asset'), TJ('Devices')][lv];
  return `<ul class="context-menu-list context-menu-root" id="tree-menu" style="width: 220px; top: ${p.menuAt.y}px; left: ${p.menuAt.x}px; z-index: 9999; display: block;">${[
    it('expand-all', TJ('txt_expand_all'), 'fa-solid fa-caret-down'), it('collapse-all', TJ('Collapse All'), 'fa-solid fa-caret-up'), sep,
    it('create', below, 'fa-solid fa-plus', off), it('edit', TJ('txt_edit'), 'fa-solid fa-pen-to-square', first || off), lv === 5 ? it('fce', 'FCE', 'fa-solid fa-wrench') : '',
    it('duplicate', TJ('txt_duplicate'), 'fa-solid fa-clone', first || off), it('copy', TJ('txt_copy'), 'fa-solid fa-copy', first || off), it('paste', TJ('txt_paste'), 'fa-solid fa-paste', off),
    it('disable-enable', TJ('txt_disable_enable'), 'fa-solid fa-check', first), it('delete', TJ('txt_delete'), 'fa-solid fa-trash', first), sep,
    it('collect-add', TJ('Offline Collect'), 'fa-solid fa-plus'), it('collect-remove', TJ('Offline Collect'), 'fa-solid fa-minus'),
    ...(first ? [] : [sep, it('telemetry', TJ('Telemetry'), 'fa-solid fa-plus'), it('gateway', 'Gateway', 'fa-solid fa-plus')]), sep,
    it('quit', TJ('txt_quit'), 'fa-solid fa-xmark')].join('')}</ul>`;
}
// right-click a node: the menu opens under the pointer, or above it when there is no room
function* rightClick(D, t, level = levelOf(t)) {
  const p = pageOf(D);
  yield* D.reveal(nodeSel(t));
  yield* D.move(nodeSel(t));
  p.active = t; p.menuLevel = level;
  D.s.cur.down = true; yield* D.wait(110); D.s.cur.down = false; D.s.cur.clickAt = D.vt;
  p.menuAt = { x: Math.round(D.s.cur.x) - 4, y: Math.round(D.s.cur.y - CHROME_TOP + (D.s.scroll || 0)) - 4 };
  const mr = SCREEN.rect(D.s, '#tree-menu');
  if (mr && mr.bottom > SCREEN.viewH()) p.menuAt.y = Math.max((D.s.scroll || 0) + 4, p.menuAt.y - Math.round(mr.bottom - SCREEN.viewH()) - 34);
  yield* D.wait(500);
}
// choose an item of the open menu; fn: what it opens
function* menuPick(D, key, fn, ms = 700) {
  const p = pageOf(D);
  yield* D.click(`#cm-${key}`, { ax: 0.3 });
  p.menuAt = null; D.s.hover = null;
  if (fn) fn(p);
  yield* D.wait(ms);
}
const TREE0 = () => ({ exp: [ROOT, AREA_A, SEC_A1, MQ1], active: null, menuAt: null, modal: null, v: {}, open: null, hi: null, toast: null, rev: 42 });
function* openTree(D, props = {}) {
  yield* menuTo(D, 'pdm', 0, 'implantation-create');
  yield* D.click('#sub-implantation-create', { ax: 0.35 });
  yield* open(D, 'tree', { ...TREE0(), ...props });
  yield* D.wait(300);
  return pageOf(D);
}

// implantation/navigation.html: the filters, then the search of the tree under "Extras"
function treeFilters(p) {
  const f = mgFilters(p, [['service', '', TJ('All Techniques')], ['device_type', T('Both'), '']]);
  const key = p.searchKey || 'Name';
  const menu = p.searchOpen ? `<div id="dropdown-filter-tree" class="dropdown-menu dropdown-menu-right tx-13 show" style="position:absolute;top:auto;bottom:100%;right:0;left:auto">${['Name', 'Device', 'Gateway'].map(k => `<a class="dropdown-item" href="#" id="fk-${k}">${esc(k === 'Gateway' ? k : T(k))}</a>`).join('')}</div>` : '';
  const extra = `<div class="divider-text">${esc(T('Extras'))}</div><li class="nav-item mx-wd-100p"><div class="content-filter"><div class="input-group" id="tree-search"><input id="input-filter-name" type="search" class="form-control" placeholder="${esc(T('Search'))}" value="${esc(p.search || '')}"><div class="input-group-append"><button id="button-filter-tree" class="btn btn-primary dropdown-toggle tx-13" type="button">${esc(key === 'Gateway' ? key : T(key))}</button>${menu}</div></div></div></li>`;
  const i = f.lastIndexOf('</ul>');
  return i < 0 ? f + extra : f.slice(0, i) + extra + f.slice(i);
}

const TREE_ACTIONS = [['Assets', 'fa-list', 'exp-assets'], ['Devices Links', 'fa-desktop', 'exp-devices-links'], ['Templates', 'fa-paste', 'exp-templates'], ['Batch Fce', 'fa-file-import', 'exp-batch-fce'], ['Batch Collect Adjustments', 'fa-sliders', 'exp-batch-collect']];
function pageTree(p) {
  const action = ([label, icon, id]) => `<li class="airport-card shadow-sm w-100 px-4 py-2 my-2 d-flex align-items-center justify-content-between" id="li-${id}"><div class="flex-grow-1 tx-uppercase text-break"><span class="airport-card-text-color text-break">${esc(T(label))}</span></div><div class="flex-shrink-0"><button id="${id}" class="btn btn-outline-primary tx-bold w-20"${p.empty ? ' disabled' : ''}><i class="fa-solid ${icon}"></i></button></div></li>`;
  const drawn = p.empty ? `<div id="tree"><ul class="ui-fancytree fancytree-container fancytree-plain fancytree-connectors" role="tree"><li role="treeitem" class="fancytree-lastsib"><span class="fancytree-node fancytree-lastsib fancytree-exp-nl fancytree-ico-cf" id="${nodeId(ROOT)}"><span class="fancytree-expander"></span><span class="fancytree-icon"></span><span class="fancytree-title">${esc(`${SITE2} - 2`)}</span></span></li></ul></div>
      <div id="site-import-empty"><div class="d-flex align-items-center justify-content-center text-center mn-ht-250 p-4"><div>
        <i class="fa-solid fa-file-import fa-3x text-muted mg-b-15"></i><h5>${esc(T('Import an installation?'))}</h5><p class="text-muted mg-b-15" id="site-import-why">${esc(T('This site has no tree items'))}</p>
        <button type="button" id="site-import-select" class="btn btn-primary"><i class="fa-solid fa-folder-open mg-r-5"></i>${esc(T('Import an installation'))}</button><p class="tx-11 text-muted mg-t-10 mb-0">${esc(T('Accepted formats: .tar'))}</p></div></div></div>` : `<div id="tree">${fancyTree(p)}</div>`;
  const content = `${breadcrumb([T('PdM Plan'), T('Tree')])}
<div class="row row-xs justify-content-between">
  <div class="col col-lg-9"><div class="box-body overflow-auto mn-ht-25v mx-ht-70v mx-1 ml-2">
    <div class="row row-xs mg-t-0 align-items-center justify-content-between">
      <div class="col-md-2 mg-b-5"><div class="card card-body revision"><h6 class="tx-uppercase tx-11 tx-spacing-1 tx-color-02 tx-semibold mg-b-8">${esc(T('Revision'))}</h6><div class="d-flex d-lg-block d-xl-flex align-items-end"><h3 class="tx-normal tx-rubik mg-b-0 mg-r-5 lh-1" id="revision-number">${p.empty ? 0 : p.rev}</h3></div></div></div>
      <div class="d-flex col-md-6 justify-content-end"><button type="button" id="register-device" class="btn btn-primary">${esc(T('Register Device'))}</button><button type="submit" id="reset-tree" class="btn btn-secondary mg-l-5">${esc(T('Reset'))}</button><button type="submit" id="save-tree" class="btn btn-success mg-l-5"${p.dirty ? '' : ' disabled'}>${esc(T('Save'))}</button></div>
    </div>
    <div class="impl-tree row row-xs mg-t-20"><div class="col-md-12">${drawn}</div></div>
    <div class="d-flex justify-content-end mg-t-10"><span class="tree-msg" id="tree-msg">${esc(T("The tree's features are accessed via the right mouse button."))}</span></div>
  </div></div>
  <div class="col col-lg-3"><div class="box-body overflow-auto mn-ht-25v mx-ht-70v mx-1 mr-2">
    <h6 class="tx-uppercase tx-14 tx-spacing-1 tx-color-02 tx-semibold">${esc(T('Actions'))}</h6>
    <div id="pdm-exports-container" class="row row-xs mg-t-20"><div class="col"><ul class="pdm-exports tx-12 px-2">${TREE_ACTIONS.map(action).join('')}</ul></div></div>
  </div></div>
</div>`;
  let overlays = p.menuAt ? treeMenu(p) : '';
  const m = { off: offModal, impl: implModal, dev: devModal, ...(typeof TREE_MODALS === 'undefined' ? {} : TREE_MODALS) }[p.modal];
  if (m) overlays += m(p);
  if (p.choice) overlays += choiceModal(esc(p.choice));
  if (p.toast) overlays += toast(p.toastT || TJ('Success'), p.toastM || '', 'bg-success');
  return page({ content, overlays, modalOpen: !!p.modal, path: `/implantation/implantation-create${asideQ(p)}`, title: T('Tree'), module: 'pdm', asideApp: appAside('Pdm Plan', 'pdm', 'implantation-create', asideOpts(p)), asideLeft: treeFilters(p.empty ? { ...p, site: SITE2 } : p) });
}

// --- the windows ------------------------------------------------------------------------------------
const noFoot = h => h.replace(/<div class="modal-footer">\s*<\/div>/, '');
const fileIn = (id, label) => `<div class="custom-file"><input type="file" class="custom-file-input" id="${id}"><label class="custom-file-label" for="${id}">${esc(label)}</label></div>`;
const divider = (t, id = '') => `<div class="divider-text tx-normal"${id ? ` id="${id}"` : ''}>${esc(t)}</div>`;
const fgr = (cls, id, label, inner) => `<div class="${cls}" id="${id}"><label>${esc(label)}</label>${inner}</div>`;

// + / - Offline Collect (modal-offline.html, contextMenuActions.js, offlineLinks.js); p.offRemove: removing
const OFF_SERVICES = () => [L('VIBRAÇÃO', 'VIBRATION'), L('TEMPERATURA (termografia)', 'TEMPERATURE (thermography)'), L('ULTRASSOM', 'ULTRASOUND'), L('SENSITIVA', 'SENSITIVE'), 'ELECTRIC'];
const OFF_SUBS = { 2: () => [T('Electric'), T('Mechanic')], 3: () => [T('Electric'), T('Mechanic'), T('Leak')], 5: () => [T('MTE Static AC'), T('MTE Dynamic AC'), T('MTE Static DC'), T('MTE Dynamic DC')] };
const CADENCES = () => [L('MENSAL', 'MONTHLY'), L('BIMESTRAL', 'BIMONTHLY'), L('TRIMESTRAL', 'QUARTERLY')];
function offModal(p) {
  const v = p.v, svc = v['off-global-service'] ?? 0, cad = v['off-global-cadence'] ?? 0, subs = OFF_SUBS[svc], rem = p.offRemove;
  const assets = p.offAssets || [['MOTOR - M01', 'SETOR A1 - A1 › MÁQUINA 01 - MQ01'], ['REDUTOR - R01', 'SETOR A1 - A1 › MÁQUINA 01 - MQ01']];
  const row = ([n, path]) => `<li class="off-links-asset d-flex justify-content-between align-items-start py-2 pl-3"><div class="mr-3"><div class="off-links-name text-break tx-semibold">${esc(n)}</div><div class="off-links-path tx-11 tx-color-03">${esc(path)}</div></div><div class="off-links-status text-nowrap"><span class="${rem ? 'tx-color-03' : 'text-success'}">${esc(rem ? CADENCES()[0] : cad ? CADENCES()[cad - 1] : T('Select a cadence'))}</span></div></li>`;
  const list = !svc ? '' : `<details class="off-links-group bd-b"${p.offOpen ? ' open' : ''}><summary class="d-flex justify-content-between align-items-center py-2" id="off-links-sum"><span class="d-flex align-items-center"><i class="fa-solid ${rem ? 'fa-link-slash text-danger' : 'fa-circle-plus text-success'} mr-2"></i><span class="off-links-title tx-semibold">${esc(`${rem ? TJ('Will be unlinked') : TJ('Will be linked')} · ${OFF_SERVICES()[svc - 1]} (${assets.length})`)}</span></span><i class="fa-solid fa-chevron-down"></i></summary><ul class="list-unstyled mb-2">${assets.map(row).join('')}</ul></details>`;
  const ns = (id, options) => nativeSelect(id, natW(p, id, options));
  const body = `<form id="form-off-global" novalidate>
    ${fgr('form-group', 'og-service', T('Collect technique'), ns('off-global-service', [T('Select a technique'), ...OFF_SERVICES()]))}
    ${subs ? fgr('form-group subservice-div', 'og-sub', T('Subtechnique'), ns('off-subservice', [T('Select a subtechnique'), ...subs()])) : ''}
    ${rem ? '' : fgr('form-group', 'og-cadence', T('Collect cadence'), ns('off-global-cadence', [T('Select a cadence'), ...CADENCES()]))}
    ${svc === 2 && !rem ? `<div class="form-group" id="input-hv"><div class="custom-control custom-checkbox"><input type="checkbox" class="custom-control-input" id="off-glb-hv"><label class="custom-control-label" for="off-glb-hv">${esc(T('High Voltage Area'))}</label></div></div>` : ''}
    ${svc && !rem ? `<div class="form-group mt-3"><div class="custom-control custom-switch" id="first-collect-switch-container"><input type="checkbox" class="custom-control-input" id="off-glb-first-collect"${p.first ? ' checked' : ''}><label class="custom-control-label" for="off-glb-first-collect">${esc(T('Set First Collect Date'))}</label></div></div>` : ''}
    ${p.first ? `<div id="input-first-collect-date" class="form-group"><label for="first-collect-date">${esc(T('First Collect Date'))}</label><input id="first-collect-date" type="date" class="form-control col-md-6" value="2027-01-04"></div>` : ''}
  </form><section id="off-links" class="bd-t mt-4 pt-2"><div id="off-links-list" class="tx-12">${list}</div></section>`;
  return modal('modal-off-global', { title: esc(T('Offline Global Setup')), body, footer: `<button id="link-off-global" type="button" class="btn btn-${rem ? 'danger' : 'success'}">${esc(rem ? TJ('txt_delete') : T('Save'))}</button>` });
}

// + Devices of an asset (modal-impl.html): templates, photos and the linked devices. p.linked: [text]
const LINKED = () => ['00001 - AXON HD'];
function implModal(p) {
  const list = (p.linked || LINKED()).map((d, i) => `<div class="d-flex device-list-row"><button type="button" class="btn-device-list list-group-item list-group-item-action d-flex align-items-center" id="ld-${i}"><span class="device-list-name text-break text-left">${esc(d)}</span><i class="fa-solid fa-bars device-actions-btn pointer flex-shrink-0 ml-auto" id="ld-act-${i}"></i></button></div>`).join('');
  const photo = p.photo ? `<svg viewBox="0 0 400 240" style="width:100%;max-height:270px;background:#dfe5ec;border-radius:4px" id="asset-pic"><rect x="40" y="196" width="320" height="16" fill="#8a94a3"/><rect x="96" y="82" width="190" height="104" rx="14" fill="#3f6fa8"/><g stroke="#2d5482" stroke-width="5">${[0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M${118 + i * 24} 86V182"/>`).join('')}</g><rect x="286" y="98" width="24" height="72" rx="6" fill="#345d8c"/><rect x="310" y="126" width="46" height="16" fill="#b8c1cc"/><rect x="74" y="92" width="24" height="84" rx="8" fill="#345d8c"/><rect x="150" y="56" width="70" height="30" rx="4" fill="#2d5482"/><path d="M110 186h30v10h-30zM240 186h30v10h-30z" fill="#2d5482"/></svg>`
    : `<div class="container d-flex flex-column justify-content-center align-items-center media-error"><p class="text-center"><i class="tx-70 fa-solid fa-image"></i></p><p class="tx-20 text-center">${esc(TJ('No image available'))}</p></div>`;
  const body = `<section><div id="install-assets" class="row">
      <div class="col-md-4 mg-b-15" id="im-tpl"><label>${esc(T('Templates'))}</label> <i class="fa-solid fa-circle-info template-info-label pointer"></i><button class="btn btn-primary w-100 btn-apply-templates" type="button">${esc(T('Apply Templates'))}</button></div>
      <div class="col-md-4 mg-b-15" id="im-photo"><label class="d-block">${esc(T('Asset Photo'))}</label>${fileIn('asset-image', p.photo ? TJ('Change file') : T('Choose file'))}</div>
      <div class="col-md-4 mg-b-15" id="im-plate"><label>${esc(T('Asset Plate Photo'))}</label>${fileIn('asset-plate', T('Choose file'))}</div>
    </div><div class="row">
      <div id="images-assets" class="col-md-6 mg-b-10">${photo}</div>
      <div id="devices-div" class="col-md-6"><div class="list-container pd-5"><span class="d-flex justify-content-center pd-5">${esc(T('Linked Devices'))}</span><ul id="device-list" class="list-group devices-list">${list}</ul></div>
        <div class="d-flex justify-content-end"><button type="button" class="mg-t-10 ht-36 btn-modal btn btn-success" id="add-device">${esc(T('Link Device'))}</button></div></div>
    </div></section>`;
  let o = noFoot(modal('modal-implantation', { title: esc(p.active || MOTOR1), body, size: 'modal-lg', footer: '' }));
  if (p.devMenu != null) o += `<div data-anchor="#ld-act-${p.devMenu}" data-place="menu" style="z-index:100000"><div class="dropdown-menu tx-13 show pd-0" id="dropdown-device-actions" style="position:static;float:none"><h6 class="dropdown-header bg-dark tx-white">${esc(T('Select an option'))}</h6><a id="btn-device-option-remove" class="dropdown-item pd-y-10" href="#"><i class="fa-solid fa-trash fa-fw mg-r-10 tx-primary"></i>${esc(T('Unlink device'))}</a><a id="btn-device-option-replace" class="dropdown-item pd-y-10" href="#"><i class="fa-solid fa-rotate fa-fw mg-r-10 tx-primary"></i>${esc(T('Replace device'))}</a></div></div>`;
  return o;
}

// the device (modal-device-link.html, device_link/content.js). A manual with another device gives DEV_MODAL(p)
const AXIS_PICS = [[1, 3], [2, 4], [5, 6, 7]];
function devModal(p) {
  if (typeof DEV_MODAL !== 'undefined') return DEV_MODAL(p);
  const v = p.v, found = p.found;
  const pics = AXIS_PICS.map(r => `<div class="row mg-l-10">${r.map(k => `<div class="col-${12 / r.length} d-flex justify-content-center"><label id="ax-${k}"><input class="radio-input" type="radio" name="radio_directions"${p.axis === k ? ' checked' : ''}> <img class="radio-img" style="height:72px" src="${IMG['ax' + k]}" alt=""></label></div>`).join('')}</div>`).join('');
  const lim = (id, y, r) => `<div class="row mg-b-10"><div class="mg-b-10 col-md-6"><label>${esc(TJ('Yellow'))}</label>${textIn(id + '-yellow', y)}</div><div class="mg-b-10 col-md-6"><label>${esc(TJ('Red'))}</label>${textIn(id + '-red', r)}</div></div>`;
  const right = !found ? `<div class="device-details"><p class="tx-20 text-center">${esc(TJ('Please, input the serial number to create a device'))}</p><p class="tx-70 text-center"><i class="fa-solid fa-pen-to-square"></i></p></div>`
    : `<div class="device-details"><div id="dv-vib">${divider(TJ('Vibration'))}<input type="checkbox" id="custom-axis-checkbox"> <label for="custom-axis-checkbox" id="dv-custom">${esc(TJ('Custom Axis'))}</label><div id="axis-radios">${pics}</div></div><div class="d-flex justify-content-center mg-y-10"><button type="button" class="btn-table-modal btn btn-primary" id="dv-setup">${esc(TJ('Setup'))}</button></div><div id="dv-temp">${divider(`${TJ('Temperature')} (°C)`)}${lim('temp', '70', '85')}</div></div>`;
  const sel = (id, opts, k) => nativeSelect(id, { options: opts, value: v[id] ?? k ?? 0, open: p.open === id, hi: p.hi });
  const left = `<div class="row mg-b-10"><div class="col-lg-6" id="dv-sn"><label>${esc(T('Serial Number'))}</label><div class="d-flex"><input type="text" class="form-control" id="serial-number" value="${esc(v.sn || '')}"${found ? ' disabled' : ''}><button type="button" id="btn-search-sn" tabindex="-1"><i class="fa-solid fa-search"></i></button></div></div>
      <div class="col-lg-6" id="dv-type"><label>${esc(T('Device Type'))}</label><input type="text" class="form-control" id="device-type" value="${found ? 'AXON HD' : ''}" disabled></div></div>
    <div class="row mg-b-10"><div class="col-md-12" id="dv-tech"><label>${esc(T('Technique'))}</label>${select2('services', { options: found ? [{ t: L('VIBRAÇÃO', 'VIBRATION'), sel: true }, { t: L('TEMPERATURA', 'TEMPERATURE'), sel: true }] : [] }, { multiple: true })}</div></div>
    ${found ? `<div class="row mg-b-10"><div id="device-image-div" class="col-lg-6"><label>${esc(T('Device image'))}</label>${fileIn('device-image', T('Choose file'))}</div><div id="device-base-div" class="col-lg-6"><label>${esc(T('Device Base'))}</label>${sel('device-base', ['', L('COLADA', 'GLUED'), L('PARAFUSADA', 'SCREWED'), L('MAGNÉTICA', 'MAGNETIC')])}</div></div>
    <div class="row mg-b-10" id="point-desc-div"><div class="col-12"><label>${esc(T('Point Description'))}</label></div><div class="col-4">${sel('asset-type', [T('Asset Type'), T('MOTOR'), T('GEARBOX'), T('PUMP'), T('FAN')])}</div><div class="col-4">${textIn('order-shaft', v.order, { ph: T('Order or Shaft') })}</div><div class="col-4">${sel('reference', [T('Reference'), T('DRIVE END (LA)'), T('NON DRIVE END (LOA)')])}</div></div>
    <div class="row mg-b-10"><div class="col-lg-6" id="dv-code"><label>${esc(T('Point Code'))} <i class="fa-solid fa-circle-info point-code-info-label"></i></label><input type="text" class="form-control" id="select-code" value="1" disabled></div><div class="col-lg-6 d-flex align-items-end"><div class="custom-control custom-checkbox mg-b-10" id="dv-custom-point"><input id="custom-point" type="checkbox" class="custom-control-input"><label class="custom-control-label" for="custom-point">${esc(T('Custom Description'))}</label></div></div></div>` : ''}
    ${p.saved ? `<div id="dv-records"><label>${esc(T('Records'))}</label><ul class="list-group list-records"><li class="list-group-item tx-11 pd-8"><span class="badge badge-secondary mg-r-5">${esc(TJ('Linked by'))}</span>${esc(USER.fullName)} - 2026-12-15 09:20:14</li></ul></div>` : ''}`;
  const cur = p.replace ? `<div id="replacement-current-device" class="mg-b-20 border-bottom pd-b-20"><h6>${esc(T('Current device'))}</h6><div class="row">${[['Serial Number', '00001'], ['Device Type', 'AXON HD'], ['Technique', L('VIBRAÇÃO, TEMPERATURA', 'VIBRATION, TEMPERATURE')]].map(([l, x]) => `<div class="col-md-4"><label>${esc(T(l))}</label><input class="form-control" type="text" value="${esc(x)}" disabled></div>`).join('')}</div></div>` : '';
  const body = `<div class="container-fluid">${cur}<form id="device-form" class="row"><div id="req-device-fields" class="col-lg-6">${left}</div><div class="col-lg-6"><div id="detail-container"><div class="mg-10">${right}</div></div>
    <div class="d-flex justify-content-end mg-t-10">${found ? `<button id="open-device-params" type="button" class="btn btn-primary m-right-10">${esc(T('Params'))}</button>` : ''}<button type="submit" id="submit-device" class="btn btn-success">${esc(T('Save'))}</button></div></div></form></div>`;
  return noFoot(modal('modal-device-link', { title: esc(p.replace ? T('Replace device') : p.saved ? '00001 - AXON HD' : TJ('Link Device')), body, footer: '', size: 'modal-xl' }));
}

// modal-recursive.html and modal-list-gw.html: what is linked to a whole machine
const linkedModal = (id, title, head, list, btn, btnId) => noFoot(modal(id, { size: '', title: esc(title), footer: '', body: `<section><div class="row"><div class="col-md-12"><div class="list-container pd-5"><span class="d-flex justify-content-center pd-5">${esc(head)}</span><div class="list-group" id="${id}-list">${list.map((d, i) => `<div class="d-flex"><button type="button" class="list-group-item list-group-item-action" id="${id}-${i}">${esc(d)}</button><button type="button" class="btn-remove tx-10"><i class="fa-solid fa-x"></i></button></div>`).join('')}</div></div><div class="d-flex justify-content-end"><button id="${btnId}" class="btn btn-success mg-t-10 ht-36">${esc(btn)}</button></div></div></div></section>` }));
const recursiveModal = p => linkedModal('modal-recursive', p.active, T('Linked Devices'), p.rec || [L('TAG-TEMP-01 - TAG DE TELEMETRIA', 'TAG-TEMP-01 - TELEMETRY TAG')], T('Link Device'), 'add-recursive');
