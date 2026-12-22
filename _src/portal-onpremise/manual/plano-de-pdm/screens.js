// The screens of PdM Plan. The tree and the windows of an asset are in _shared/tree.js.

const ATYPES = () => [L('MOTOR GENÉRICO', 'GENERIC MOTOR'), L('REDUTOR GENÉRICO', 'GENERIC GEARBOX'), L('MOTOR GENÉRICO', 'GENERIC MOTOR'), L('BOMBA GENÉRICA', 'GENERIC PUMP'), L('MOTOR GENÉRICO', 'GENERIC MOTOR'), L('EXAUSTOR GENÉRICO', 'GENERIC FAN'), L('COMPRESSOR GENÉRICO', 'GENERIC COMPRESSOR'), L('ROLAMENTO GENÉRICO', 'GENERIC BEARING')];
const GROUPS = () => ['MOTOR', 'GEARBOX', 'MOTOR', 'PUMP', 'MOTOR', 'FAN', 'COMPRESSOR', 'PILLOW BLOCK'].map(t => T(t));
const VIB = () => L('VIBRAÇÃO', 'VIBRATION');
const TBL = 'table table-bordered w-100 tx-12 table-sm table-hover text-uppercase text-nowrap';
const hideBox = (id, on) => `<input class="input-hide-row pointer" id="${id}" type="checkbox"${on ? ' checked' : ''}>`;
const loc = i => ASSETS[i].slice(0, 3).concat(ASSETS[i][4]);
const locCols = () => ['Area', 'Sector', 'Machine', 'Asset'].map(t => ({ t: TJ(t).toUpperCase() }));
// a wide window of the tree (modal-80p) with its table sideways
const wideModal = (id, title, body, footer = '') => noFoot(modal(id, { title: esc(title), body, footer, size: 'modal-80p', extra: 'pdm-wide' }));
const wideTable = (id, cols, rows) => `<div class="table-responsive" id="${id}-box">${dtTable(id, cols, rows, { cls: TBL, dom: 'i' })}</div>`;
const tabsBar = (id, on, items) => `<ul class="nav nav-tabs" id="${id}">${items.map(([k, t]) => `<li class="nav-item"><a class="nav-link${k === on ? ' active' : ''}" id="tab-${k}" href="#">${esc(t)}</a></li>`).join('')}</ul>`;
const fRow = (pre, cols, list) => `<div class="row">${list.map(([k, label, v]) => filterField(pre, [k, label, cols, v])).join('')}</div>`;
const xsBtn = (id, color, t, extra = '') => `<button id="${id}" type="button" class="btn btn-xs btn-${color} mg-l-15"${extra}>${t}</button>`;

// --- the windows of the tree ----------------------------------------------------------------------
// modal-install.html: create or edit an item; m = p.node: { edit, asset, title }
function nodeModal(p) {
  const m = p.node, v = p.v, sel = (id, o, k = 0) => nativeSelect(id, { options: o, value: v[id] ?? k, open: p.open === id, hi: p.hi });
  const fg = (id, label, inner) => fgr('form-group', 'nd-' + id, label, inner);
  const body = `<form id="form-tree">${m.asset ? fg('type', T('Asset Type'), sel('tree-asset-type', ['MOTOR', 'GEARBOX', 'PUMP', 'COMPRESSOR', 'PILLOW BLOCK', 'FAN', 'OTHER'].map(t => T(t)))) + fg('spec', T('Specific Type'), sel('tree-specific-type', [L('MOTOR GENÉRICO', 'GENERIC MOTOR'), L('MOTOR DE ALTA ROTAÇÃO', 'HIGH SPEED MOTOR')])) + fg('size', T('Asset Size'), sel('fce-asset-size', [T('Small'), T('Medium'), T('Large')], 2)) + fg('crit', T('Criticality'), sel('tree-criticality', ['', 'A', 'B', 'C'])) : ''}
    ${fg('name', T('Name'), textIn('tree-name', v.name))}${fg('tag', T('Tag'), textIn('tree-tag', v.tag))}${m.asset ? `<div class="form-group" id="nd-func"><label>${esc(T('Functional Location'))}</label> <i class="fa-solid fa-circle-info functional-location-info-label pointer"></i>${textIn('tree-functional_location', v.func)}</div>` : ''}</form>`;
  return modal('modal-create', { size: '', title: esc(m.title), body, footer: `${m.asset ? `<button id="open-fce-install" type="button" class="btn btn-primary">${esc(T('FCE'))}</button>` : ''}<button id="modal-create-save" type="button" class="btn btn-success">${esc(T('Save'))}</button>` });
}
// modals/modal-fce.html with the fields of a motor (common/informationAsset.js)
function fceModal(p) {
  const v = p.v, tx = (label, name, val, cls = 'col-md-4') => `<div class="form-group ${cls}" id="fb-${name}"><label class="d-block">${esc(TJ(label))}</label><input type="text" class="form-control" id="fce-${name}" value="${esc(v['fce-' + name] ?? val)}"></div>`;
  const sel = (label, val, cls = 'col-md-4') => `<div class="form-group ${cls}"><label class="d-block">${esc(TJ(label))}</label><select class="custom-select"><option>${esc(val)}</option></select></div>`;
  return modal('modal-detail-info', { size: 'modal-xl', extra: 'modal-level-3', title: esc(MOTOR1),
    body: `<div class="container-fluid"><form id="form-asset-information"><div class="form-row pd-0 mg-0"><div id="fields-dynamic" class="form-group col-md-12 pd-x-15-f bd">
  ${divider(TJ('Motor'))}<div class="row align-items-center">${sel('Asset Size', TJ('Large'), 'col-md-4')}<div class="col text-right" id="fce-file"><a class="btn btn-outline-primary btn-sm mr-2" id="fce-template">${esc(TJ('Template'))}&nbsp;&nbsp;<i class="fa-solid fa-circle-down fa-lg"></i></a><a class="btn btn-secondary btn-sm text-white" id="fce-import">${esc(TJ('Import'))}</a></div></div>
  <div id="fce-plate"><div class="form-row">${sel('Type', TJ('Asynchronous Induction Motor'))}${tx('Manufacturer', 'manufacturer', 'WEG')}${tx('Carcass', 'carcass', '160M')}</div>
  <div class="form-row">${tx('Voltage (V)', 'voltage', '380', 'col-md-3')}${tx('Current (I)', 'current', '28', 'col-md-3')}${tx('Frequency (Hz)', 'frequency', '60', 'col-md-3')}${tx('Cos φ (Fi)', 'cos', num('0.85'), 'col-md-3')}</div>
  <div class="form-row">${tx('Isolation Class', 'isolation', 'F', 'col-md-3')}${tx('Protection Degree', 'protection', 'IP55', 'col-md-3')}${tx('Efficiency (%)', 'efficiency', '92', 'col-md-3')}${tx('Service Factor', 'service', num('1.15'), 'col-md-3')}</div></div>
  <div class="form-row" id="fce-bearings">${tx('DE Bearing', 'la', '6309', 'col-md-6')}${tx('NDE Bearing', 'loa', '6209', 'col-md-6')}</div>
</div><div class="form-group col-md-12 pd-x-15-f bd" id="fce-attach">${divider(T('attachments'))}<div class="form-group col-md-8"><span class="mb-1 d-block">${esc(T('Select up to three files to send as an attachment'))}</span><div class="input-group mb-2">${fileIn('fce-upload-file', T('Choose files'))}</div></div></div></div></form></div>`,
    footer: `<button type="button" class="btn btn-secondary">${esc(T('Close'))}</button><button type="submit" class="btn btn-success" id="save-information">${esc(T('Save changes'))}</button>` });
}
// modal-setups-limits.html, for a vibration point
function setupsModal(p) {
  const S = ['VELOCIDADE - A - (1000/1600-4)', 'ACELERAÇÃO - A - (12800/3200-4)', 'ENVELOPE - H - (5000/1600-2)'], k = p.setup || 0;
  const inp = (cls, label, id, v) => fgr(`${cls} mg-b-10`, 'sb-' + id, label, textIn(id, v));
  const lim = (n, y, r) => `<div class="col-4 border-right"><label class="d-flex justify-content-center">${n}</label>${divider(TJ('Yellow'))}<div class="row">${inp('col-md-6', TJ('Bottom'), `yb-${n}`, '0')}${inp('col-md-6', TJ('Top'), `yt-${n}`, y)}</div>${divider(TJ('Red'))}<div class="row">${inp('col-md-6', TJ('Bottom'), `rb-${n}`, '0')}${inp('col-md-6', TJ('Top'), `rt-${n}`, r)}</div></div>`;
  const body = `<div class="row"><div id="points-div" class="col-lg-4">${fgr('mg-b-15', 'sl-points', T('Points'), `<select id="points-services" class="custom-select"><option>M1LA - ${VIB()}</option></select>`)}
      <p class="mg-b-5">${esc(T('Setup Description'))}</p><ul id="points-list" class="list-group devices-list">${S.map((s, i) => `<div class="d-flex"><button type="button" class="list-group-item list-group-item-action tx-12${i === k ? ' active' : ''}" id="sd-${i}">${esc(s)}</button><button type="button" class="btn-remove tx-10"><i class="fa-solid fa-x"></i></button></div>`).join('')}</ul>
      <div class="d-flex justify-content-between mg-b-10"><button type="button" id="add-setup" class="mg-t-10 ht-36 btn btn-success">${esc(T('Add'))}</button><button type="submit" id="submit-setup" class="mg-t-10 ht-36 btn btn-success">${esc(T('Save'))}</button></div></div>
    <form id="setup-form" class="col-lg-8"><div class="bd rounded pd-10"><div id="sl-setup">${divider('Setup')}<div class="row"><div class="col-md-4 mg-b-10"><label>${esc(T('Setup Type'))}</label><select class="custom-select"><option>VELOCIDADE</option></select></div>${inp('col-md-4', T('Number of Lines'), 'num-line', '1600')}${inp('col-md-4', T('Plot Range'), 'plot-range', '1000')}</div>
      <div class="row">${inp('col-md-3', TJ('Media'), 'media', '4')}${inp('col-md-3', TJ('Lower Freq'), 'lower', '10')}${inp('col-md-3', TJ('Higher Freq'), 'higher', '1000')}${inp('col-md-3', TJ('High Pass'), 'hp', '10')}</div></div>
      <div id="sl-limits">${divider(T('Limits'))}<div class="row">${lim('RMS', num('4.5'), num('7.1'))}${lim('PKPK', '12', '20')}${lim('SPEC', '3', '5')}</div></div></div></form></div>`;
  return noFoot(modal('modal-setups-limits', { title: esc(T('Setups and Limits')), body, size: 'modal-xl', footer: '' }));
}
const gwListModal = p => linkedModal('modal-list-gw', p.active, T('Installed Gateways'), p.gwDone ? ['0001'] : [], T('Install'), 'add-gw-link');
function gwLinkModal(p) {
  const v = p.v, f = p.found, fld = (id, l, x) => `<div class="col-lg-4" id="gb-${id}"><label>${esc(T(l))}</label>${x}</div>`;
  const body = `<form id="gw-form-link" class="row">${fld('sn', 'Serial Number', `<div class="d-flex"><input type="text" class="form-control" id="serial-number-gw" value="${esc(v.gw || '')}"><button type="button" id="btn-search-sn" tabindex="-1"><i class="fa-solid fa-search"></i></button></div>`)}${fld('ver', 'Gateway Version', textIn('version', f ? '2.4.0' : '', { dis: true }))}${fld('pn', 'Part Number', textIn('part-number', f ? 'GW-100' : '', { dis: true }))}<div class="col-lg-12 mg-t-15" id="gb-img"><label>${esc(T('Image'))}</label>${fileIn('gw-image', T('Choose file'))}</div></form>`;
  return modal('modal-link-gw', { title: esc(p.active), body, footer: `<button type="submit" id="submit-gw" class="btn btn-success">${esc(T('Save'))}</button>` });
}
// modal-unlink-reason.html
const reasonModal = p => modal('modal-unlink-reason', { size: '', title: esc(T('Unlink device')), body: `<div class="form-group" id="ur-box"><label for="unlink-reason">${esc(T('Reason for unlinking'))}</label><textarea id="unlink-reason" class="form-control" rows="4" placeholder="${esc(T('Enter the reason for unlinking'))}">${esc(p.v.reason || '')}</textarea></div>`, footer: `<button type="button" class="btn btn-secondary">${esc(T('Cancel'))}</button><button type="submit" class="btn btn-danger" id="ur-ok">${esc(T('Unlink'))}</button>` });
// modal-register-device.html
function regModal(p) {
  const rows = p.v.sns || [''];
  const body = `<form name="modal-register-device"><div class="row"><div class="col-6" id="rd-type"><label>${esc(T('Device Type'))}</label>${select2('modal-device-type-select', { options: [{ t: 'AXON HD', sel: true }] })}</div><div class="col-6" id="rd-file"><label>${esc(T('Serial File'))}</label>${fileIn('modal-file-serial', T('Choose file'))}</div></div>
    <small class="d-block text-muted mg-t-15" id="info-character-device-type">${esc(T('Allowed characters are just numbers.'))}</small>
    <div class="mg-t-10 mg-b-10" id="rd-tools"><a href="#" id="device-template" class="btn btn-outline-primary btn-sm mr-2">${esc(T('Template'))}&nbsp;&nbsp;<i class="fa-solid fa-circle-down fa-lg"></i></a><button type="button" class="btn btn-outline-secondary btn-sm" id="rd-info"><i class="fa-solid fa-circle-info fa-lg"></i></button></div>
    <table class="table-device table table-bordered table-hover mb-0" id="rd-table"><thead><tr><th class="table-dark">serial_number</th></tr></thead><tbody>${rows.map((s, i) => `<tr><td class="cell-table-device${s ? '' : ' cell-table-device-invalid'}"><input class="field-table-device bg-transparent border-0" id="rd-sn-${i}" value="${esc(s)}"></td></tr>`).join('')}</tbody></table></form>`;
  return modal('modal-register-device', { title: esc(T('Register Device')), body, footer: `<button type="button" class="btn btn-secondary">${esc(T('Close'))}</button><button type="button" class="btn btn-success" id="save-information-device">${esc(T('Save'))}</button>` });
}

// --- the windows of "Actions" -------------------------------------------------------------------
const siteT = t => `${SITE} - ${t}`;
// modal-table.html with exports/assets.js
function assetsModal(p) {
  const cols = [...locCols(), ...['Group', 'Specific Type', 'Criticality', 'Functional Location', 'Status'].map(t => ({ t: TJ(t).toUpperCase() }))];
  const rows = ASSETS.map((a, i) => [...loc(i), GROUPS()[i], ATYPES()[i], a[3], `LOC-${String(i + 1).padStart(3, '0')}`, `<span class="badge badge-light">${esc(TJ('Active'))}</span>`]);
  return wideModal('modal-table', siteT(T('Assets')), `${accordion('modal-table-filters', T('Filters'), '', { border: true })}<div class="mg-t-10" id="at-btns">${dtExport('at-export', TJ('Export'))} <button class="btn btn-secondary mg-b-5 ml-2" id="at-import" type="button">${esc(TJ('Import'))}</button></div>${wideTable('table-to-export', cols, rows)}`);
}
// modal-device-links-history.html with exports/devicesLinks.js
function linksModal(p) {
  const hist = p.tab === 'hist';
  const cols = hist ? [...locCols(), ...['Technique', 'Device Type', 'Serial Number', 'Created At', 'Unlinked'].map(t => ({ t: TJ(t).toUpperCase() }))]
    : [...locCols(), ...['Technique', 'Collect Type', 'Device Type', 'Serial Number', 'Direction', 'Point Name', 'Cadence', 'Unit', 'First Planned Collect', 'Next Planned Collect'].map(t => ({ t: TJ(t).toUpperCase() }))];
  const on = x => `<span class="badge badge-${x ? 'success' : 'secondary'}">${x ? 'ONLINE' : 'OFFLINE'}</span>`;
  const rows = hist ? [[...loc(1), VIB(), 'AXON HD', '00009', '2026-10-02', '2026-12-11']]
    : [0, 1, 2, 3].map(i => i < 2 ? [...loc(i), VIB(), on(true), 'AXON HD', SENSORS[i].sn, 'A', 'M1LA', '-', '-', '-', '-'] : [...loc(i), VIB(), on(false), 'VIBRATION COLLECTOR', 'offline-collector', 'H', 'M1LA', '30', 'days', '2026-11-20', '2027-01-04']);
  return wideModal('modal-device-links-history', siteT(T('Devices Links')), `${tabsBar('dl-tabs', hist ? 'hist' : 'dev', [['dev', T('Devices')], ['hist', T('History')]])}<div class="mt-3">${accordion('devices-links-filters', T('Filters'), '', { border: true })}${dtExport('dl-export', TJ('Export'))}${wideTable('table-devices-links', cols, rows)}</div>`, `<button type="button" class="btn btn-secondary">${esc(T('Close'))}</button>`);
}
// modal-batch-template.html: Info, Batch Apply and Batch Edit
function templatesModal(p) {
  const tab = p.tab || 'info', gone = p.hidden || [], pre = 'bt';
  let inner;
  if (tab === 'info') {
    const st = (i) => p.applied === i ? ['primary', TJ('Up to Date')] : [['primary', TJ('Up to Date')], ['danger', TJ('Pending apply')], ['warning', TJ('Outdated')], ['secondary', TJ('No Log')]][i % 4];
    const cols = [...locCols(), ...['Status', 'Technique', 'Last Update', 'Template Apply', 'Updated By', 'Action'].map(t => ({ t: TJ(t).toUpperCase() }))];
    const rows = [0, 1, 2, 3].map(i => [...loc(i), `<span class="badge badge-light">${esc(TJ('Active'))}</span>`, VIB(), i === 3 ? '-' : '2026-12-1' + i, `<span class="badge badge-${st(i)[0]}" id="bt-st-${i}">${esc(st(i)[1])}</span>`, i === 3 ? '-' : USER.username, `<button class="btn btn-xs btn-outline-primary" id="bt-ap-${i}"><span>${esc(p.applied === i ? TJ('Template Applied') : TJ('Apply Template'))}</span></button>`]);
    inner = `${accordion('templates-info-filters', T('Filters'), '', { border: true })}${dtExport('bt-export', TJ('Export'))}${wideTable('table-templates-info', cols, rows)}`;
  } else {
    const ap = tab === 'apply', idx = ASSETS.map((a, i) => i).filter(i => ap ? !p.fA || ASSETS[i][0] === 'ÁREA A' : !p.fG || ASSETS[i][4] === 'MOTOR');
    const body = ap ? `${fRow(pre, 3, [['service', T('Technique'), VIB()], ['area', T('Area'), p.fA ? 'ÁREA A' : ''], ['sector', T('Sector')], ['machine', T('Machine')], ['type', T('Specific Type')], ['asset', T('Asset')], ['crit', T('Criticality')]])}<div class="row d-flex justify-content-end align-items-center mg-0 mg-b-10">${xsBtn('btn-clear-hidden', 'outline-secondary', esc(T('Clear Black List')))}${xsBtn('btn-clear-filter', 'outline-secondary', esc(T('Clear Filters')))}${xsBtn('btn-apply-batch-template', 'primary', esc(T('Apply Template')))}</div>`
      : `${fRow(pre, 3, [['area', T('Area')], ['sector', T('Sector')], ['machine', T('Machine')], ['asset', T('Asset')], ['group', T('Group'), p.fG ? T('MOTOR') : '']])}<div class="row d-flex justify-content-end align-items-center mg-0 mg-b-10">${xsBtn('btn-clear-hidden', 'outline-secondary', esc(T('Clear Black List')))}${xsBtn('btn-clear-filter', 'outline-secondary', esc(T('Clear Filters')))}${xsBtn('btn-edit-batch-template', 'primary', esc(T('Edit Specific Asset')), p.fG ? '' : ' disabled')}</div>`;
    const cols = [...locCols(), ...(ap ? ['Specific Type', 'Criticality', 'Technique'] : ['Group', 'Specific Type']).map(t => ({ t: TJ(t).toUpperCase() })), { t: TJ('Black List').toUpperCase(), sort: false }];
    const rows = idx.map(i => [...loc(i), ...(ap ? [ATYPES()[i], ASSETS[i][3], VIB()] : [GROUPS()[i], ATYPES()[i]]), hideBox(`bt-h-${i}`, gone.includes(i))]);
    inner = `${accordion('pdm-batch-filters', T('Filters'), body, { border: true, open: true, bodyClass: 'pd-10' })}<div class="mg-t-10">${wideTable('table-pdm-batch', cols, rows)}</div>`;
  }
  return wideModal('modal-batch-template', siteT(T('Templates')), `${tabsBar('bt-tabs', tab, [['info', T('Info')], ['apply', T('Batch Apply')], ['edit', T('Batch Edit ').trim()]])}<div class="mt-3">${inner}</div>`);
}
// modal-batch-edit-assets.html
function editTypeModal(p) {
  const rows = ASSETS.map((a, i) => i).filter(i => ASSETS[i][4] === 'MOTOR');
  const nt = nativeSelect('batch-edit-modal-asset-type', natW(p, 'batch-edit-modal-asset-type', ['', L('MOTOR GENÉRICO', 'GENERIC MOTOR'), L('MOTOR DE ALTA ROTAÇÃO', 'HIGH SPEED MOTOR')]));
  return wideModal('modal-batch-edit-assets', T('Edit Specific Type'), `<div class="row">${fgr('form-group col-md-6', 'be-group', T('Group'), `<select class="custom-select" disabled><option>${esc(T('MOTOR'))}</option></select>`)}${fgr('form-group col-md-6', 'be-type', T('New Specific Type'), nt)}</div><div class="table-responsive"><table class="${TBL}" id="table-batch-edit-preview"><thead class="thead-secondary"><tr>${['Area', 'Sector', 'Machine', 'Asset', 'Techniques', 'Specific Asset'].map(t => `<th>${esc(T(t))}</th>`).join('')}</tr></thead><tbody>${rows.map(i => `<tr>${loc(i).concat(VIB(), p.v['batch-edit-modal-asset-type'] === 2 ? L('MOTOR DE ALTA ROTAÇÃO', 'HIGH SPEED MOTOR') : ATYPES()[i]).map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`, `<button type="button" class="btn btn-secondary">${esc(T('Close'))}</button><button type="button" class="btn btn-primary" id="confirm-batch-edit">${esc(T('Edit'))}</button>`);
}
// modal-batch-fce.html with exports/batchFce.js; p.imported: the sheet read, before saving
function batchFceModal(p) {
  const tabs = [['motor', 'MOTOR'], ['pump', 'PUMP'], ['fan', 'FAN'], ['compressor', 'COMPRESSOR'], ['gearbox', 'GEARBOX'], ['pillow_block', 'PILLOW BLOCK']].map(([k, t]) => [k, T(t)]);
  const up = p.imported, head = ['Area', 'Sector', 'Machine', 'Asset', 'Asset Type', 'Asset Size', 'Motor Type', 'Manufacturer', 'Carcass', 'Voltage (V)', 'Current (I)', 'Frequency (Hz)', 'Isolation Class', 'Efficiency (%)', 'DE Bearing', 'NDE Bearing', 'Power (HP)', 'Rotation (RPM)'].map(t => ({ t: t.toUpperCase() }));
  const chg = (a, b) => (up ? `<span class="text-warning tx-bold">${b}</span>` : a);
  const rows = ASSETS.map((a, i) => i).filter(i => ASSETS[i][4] === 'MOTOR').map((i, k) => [...loc(i), ATYPES()[i], T(['Large', 'Medium', 'Small'][k]), k ? '-' : TJ('Asynchronous Induction Motor'), k === 1 ? chg('-', 'WEG') : k ? '-' : 'WEG', k ? '-' : '160M', k === 1 ? chg('-', '380') : k ? '-' : '380', k === 1 ? chg('-', '14') : k ? '-' : '28', k ? '-' : '60', k ? '-' : 'F', k ? '-' : '92', k ? '-' : '6309', k ? '-' : '6209', k ? '-' : '20', k ? '-' : '1770', ...(up ? [`<span class="px-2 py-1 tx-bold badge-pill badge-${k === 1 ? 'warning' : 'light'}" id="bf-ch-${k}">${esc(TJ(k === 1 ? 'Updated' : 'Unchanged').toUpperCase())}</span>`] : [])]);
  if (up) { head.unshift({ t: TJ('Change').toUpperCase() }); rows.forEach(r => r.unshift(r.pop())); }
  return noFoot(modal('modal-batch-fce', { size: 'modal-xl', title: esc(up ? TJ('Imported Data') : `${SITE} - ${TJ('Batch FCE')}`), body: `<div id="batch-fce-content">${up ? '' : `<div class="d-flex justify-content-start mb-3" style="gap:8px" id="bf-btns"><button class="btn btn-sm btn-secondary" id="btn-export-batch-fce">${esc(TJ('Export'))}</button><button class="btn btn-sm btn-secondary" id="btn-import-batch-fce">${esc(TJ('Import'))}</button></div>`}${tabsBar('batch-fce-tabs', 'motor', tabs)}<div class="mt-3">${wideTable('table-batch-fce', head, rows)}</div></div>`, footer: `<button type="button" class="btn btn-secondary">${esc(T('Close'))}</button>${up ? `<button type="button" class="btn btn-success" id="btn-save-batch-fce">${esc(T('Save'))}</button>` : ''}` }));
}
// batch_collect_adjusts: Next Collect and Change Cadence
function collectModal(p) {
  const cad = p.tab === 'cad', idx = [2, 3, 6].filter(i => !p.fA || ASSETS[i][0] === 'ÁREA A'), gone = p.hidden || [];
  const act = [TJ('Collect'), TJ('Link'), TJ('Collect')], CAD = () => L('MENSAL', 'MONTHLY');
  const cols = [...locCols(), ...(cad ? ['Group', 'Technique', 'Subtechnique', 'Cadence'] : ['Group', 'Technique', 'Subtechnique', 'Cadence', 'Last Action', 'Last Action Date', 'Next Collect Date']).map(t => ({ t: TJ(t).toUpperCase() })), { t: TJ('Black List').toUpperCase(), sort: false }];
  const rows = idx.map((i, k) => [...loc(i), GROUPS()[i], VIB(), '-', cad && p.cadDone ? L('BIMESTRAL', 'BIMONTHLY') : CAD(), ...(cad ? [] : [act[k], '2026-12-0' + (k + 2), p.dateDone ? '2027-01-15' : '2027-01-0' + (k + 2)]), hideBox(`ca-h-${i}`, gone.includes(i))]);
  const flt = `${fRow('ca', 3, [['area', T('Area'), p.fA ? 'ÁREA A' : ''], ['sector', T('Sector')], ['machine', T('Machine')], ['group', T('Group')], ['asset', T('Asset')], ['tech', T('Technique'), VIB()]])}<div class="row d-flex justify-content-end align-items-center mg-0 mg-b-10">${xsBtn('btn-clear-hidden', 'outline-secondary', esc(T('Clear Black List')))}${xsBtn('ca-clear', 'outline-secondary', esc(T('Clear Filters')))}${xsBtn('ca-edit', 'primary', esc(T('Edit')))}</div>`;
  return wideModal('modal-batch-collect-adjusts', siteT(T('Batch Collect Adjustments')), `${tabsBar('ca-tabs', cad ? 'cad' : 'next', [['next', T('Next Collect')], ['cad', T('Change Cadence')]])}<div class="mt-3">${accordion('next-collect-filters', T('Filters'), flt, { border: true, open: true, bodyClass: 'pd-10' })}<div class="mg-t-10">${dtExport('ca-export', TJ('Export'))}${wideTable('table-next-collect', cols, rows)}</div></div>`);
}
function collectConfirm(p) {
  const cad = p.tab === 'cad', idx = [2, 3], v = p.v['change-cadence-new-cadence'] ?? 0, cads = [T('Select a Cadence'), ...CADENCES()];
  const nv = cad ? (v ? cads[v] : '-') : p.v.date || '-';
  const field2 = cad ? fgr('form-group col-md-6', 'cc-new', T('New Cadence'), nativeSelect('change-cadence-new-cadence', natW(p, 'change-cadence-new-cadence', cads))) : fgr('form-group col-md-6', 'cc-new', T('New Date'), `<input type="date" class="form-control" id="next-collect-new-date" value="${p.v.date || ''}">`);
  return wideModal('modal-collect-confirm', T('Confirm Changes'), `<div class="row">${fgr('form-group col-md-6', 'cc-tech', T('Technique'), `<input class="form-control" value="${VIB()}" disabled>`)}${field2}</div><div class="table-responsive"><table class="${TBL}" id="cc-table"><thead class="thead-secondary"><tr>${['Area', 'Sector', 'Machine', 'Asset', 'Subtechnique', cad ? 'Old Cadence' : 'Old Date', cad ? 'New Cadence' : 'New Date'].map(t => `<th>${esc(T(t))}</th>`).join('')}</tr></thead><tbody>${idx.map((i, k) => `<tr>${[...loc(i), '-', cad ? CADENCES()[0] : '2027-01-0' + (k + 2), nv].map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`, `<button type="button" class="btn btn-secondary">${esc(T('Close'))}</button><button type="button" class="btn btn-success" id="cc-save">${esc(T('Save'))}</button>`);
}
// modal-site-import.html (js/implantation/create/siteImport.js); p.imp: { file, done }
function siteImportModal(p) {
  const m = p.imp || {}, R = [['PdM plan', 26, 0], ['Asset information', 8, 0], ['Devices and gateways', 12, 0], ['Device links and settings', 60, 0], ['Calibrations', 10, 0]];
  const res = m.done ? `<table class="table table-sm mb-0" id="si-table"><tr>${['Category', 'Inserted', 'Reused', 'Failed'].map(t => `<th scope="col">${esc(TJ(t))}</th>`).join('')}</tr>${R.map(r => `<tr><td>${esc(T(r[0]))}</td><td>${r[1]}</td><td>${r[2]}</td><td>0</td></tr>`).join('')}</table>` : esc(T('No import has been performed. Results will appear here after importing.'));
  const body = `<div class="row"><div class="col-md-6"><p class="tx-12 text-muted mg-b-5">${esc(T('Destination plant'))}</p><p id="site-import-destination" class="tx-semibold text-break">${esc(`${SITE2} - 2`)}</p>
      <div class="drop-zone d-flex align-items-center justify-content-center text-center bd rounded pd-20" id="si-drop"><div><i class="fa-solid fa-file-archive fa-2x mg-b-10 ${m.file ? 'text-success' : 'text-muted'}"></i><p id="site-import-file-name" class="tx-14 tx-semibold text-break mg-b-5">${esc(m.file || '')}</p>${m.file ? '<p class="tx-12 text-muted mg-b-10">18.4 MB</p>' : ''}
        <button type="button" id="site-import-change" class="btn btn-sm btn-primary"${m.done ? ' disabled' : ''}><i class="fa-solid fa-folder-open mg-r-5"></i>${esc(T('Select file'))}</button><p class="tx-12 text-muted mg-t-10 mg-b-5">${esc(T('Drag and drop your file here'))}</p><p class="tx-11 text-muted mb-0">${esc(T('Accepted formats: .tar'))}</p></div></div></div>
    <div class="col-md-6"><h6 class="tx-12 tx-semibold">${esc(T('Import results'))}</h6><div id="site-import-results" class="tx-13 text-muted">${res}</div>${m.done ? `<p id="site-import-download-help" class="text-muted tx-12 mg-t-15">${esc(T('Save the import result file and send it to SEMEQ.'))}</p>` : ''}</div></div>`;
  return modal('modal-site-import', { title: esc(T('Import an installation')), body, footer: `<button type="button" class="btn btn-secondary" id="si-close">${esc(T('Close'))}</button>${m.done ? `<button type="button" id="site-import-download" class="btn btn-outline-primary"><i class="fa-solid fa-download mg-r-5"></i>${esc(T('Download import result'))}</button>` : ''}<button type="button" id="site-import-submit" class="btn btn-success"${m.file && !m.done ? '' : ' disabled'}><i class="fa-solid fa-upload mg-r-5"></i>${esc(T('Import'))}</button>` });
}
const TREE_MODALS = { node: nodeModal, fce: fceModal, setup: setupsModal, recursive: recursiveModal, gwList: gwListModal, gwLink: gwLinkModal, reason: reasonModal, reg: regModal, assets: assetsModal, links: linksModal, tpl: templatesModal, editType: editTypeModal, bfce: batchFceModal, collect: collectModal, collectOk: collectConfirm, siteImport: siteImportModal };

// --- PdM Plan > Batch Offline Link (implantation/batch_link: list.html, filters.html) --------------
const TECH_ICONS = { vib: 'EuREk', therm: 'blSlQ', ultra: 'SGWql' };
function pageBatchLink(p) {
  const linked = i => (p.linkedNow && ASSETS[i][0] === 'ÁREA A' && !(p.hidden || []).includes(i) ? ['vib'] : { 4: ['vib'], 6: ['vib', 'therm'] }[i]);
  const idx = ASSETS.map((a, i) => i).filter(i => !p.fArea || ASSETS[i][0] === 'ÁREA A');
  const cols = [...locCols(), ...['Criticality', 'Specific Type', 'Techniques', 'Subtechniques', 'Black List'].map(t => ({ t: TJ(t).toUpperCase() }))];
  const rows = idx.map(i => [...loc(i), ASSETS[i][3], ATYPES()[i], linked(i) ? `<div class="d-flex justify-content-center rgp-techniques" id="bl-t-${i}">${linked(i).map(k => `<span class="SMQFont tx-20 text-secondary mg-l-10-f">${TECH_ICONS[k]}</span>`).join('')}</div>` : `<span class="badge badge-light tx-12" id="bl-t-${i}">${esc(TJ('Not linked'))}</span>`, i === 6 ? T('Electric') : '-', hideBox(`bl-h-${i}`, (p.hidden || []).includes(i))]);
  const F = (k, l, c, v) => filterField('bl', [k, T(l), c, v]);
  const flt = `<div class="row">${F('tech', 'Technique', 4)}${F('sub', 'Subtechnique', 4)}${F('area', 'Area', 4, p.fArea ? 'ÁREA A' : '')}${F('sector', 'Sector', 4)}${F('machine', 'Machine', 6)}${F('crit', 'Criticality', 2)}${F('type', 'Asset Type', 6)}${F('asset', 'Asset', 6)}</div><div class="row d-flex justify-content-end align-items-center mg-0 mg-b-10">${xsBtn('btn-clear-hidden', 'outline-secondary', esc(T('Clear Black List')))}${xsBtn('btn-clear-filter', 'outline-secondary', esc(T('Clear Filters')))}${xsBtn('open-offline-link-multi', 'outline-info', `<i class="fa-solid fa-plus pd-r-2"></i> ${esc(T('Offline Collect'))}`)}</div>`;
  const content = `<div class="batch-link-content">${crumb(T('PdM Plan'), T('Batch Offline Link'))}${filterPanel(p, 'batch-link-filters', flt)}<div class="mg-t-10">${dtTable('table-assets', cols, rows, { cls: 'table table-bordered w-100 tx-12 table-sm table-hover text-uppercase', dom: 'i' })}</div></div>`;
  let overlays = p.modal === 'off' ? offModal(p) : p.modal === 'res' ? batchResults(p) : '';
  if (p.choice) overlays += choiceModal(esc(p.choice));
  return page({ content, overlays, modalOpen: !!p.modal, path: `/implantation/batch-link${asideQ(p)}`, title: T('Batch Offline Link'), asideApp: appAside('Pdm Plan', 'pdm', 'batch-link', asideOpts(p)), asideLeft: mgFilters(p) });
}
// modal-batch-link-results.html, js/implantation/batch_link/batchLinkResults.js
function batchResults(p) {
  const li = (i, color, t) => `<li class="d-flex justify-content-between align-items-center pd-y-5 bd-b" id="br-${i}"><span>${esc(loc(i).slice(1).join(' > '))}</span><span class="badge badge-${color}">${esc(t)}</span></li>`;
  const body = `<details class="event-log-card" open><summary class="d-flex align-items-center"><i class="fa-solid fa-link mg-r-10 text-success"></i><span class="font-weight-bold">ÁREA A</span></summary><div class="bd rounded-5 w-100 pd-20 mg-t-10"><ul class="pd-0 mb-0 list-unstyled">${li(0, 'success', TJ('Success'))}${li(2, 'success', TJ('Success'))}${li(3, 'success', TJ('Success'))}</ul></div></details>`;
  return modal('modal-batch-link-results', { size: 'modal-xl', title: esc(`${TJ('Batch Link Results')} - ${VIB()} - ${TJ('Cadence')}: ${CADENCES()[0]}`), body, footer: `<button type="button" class="btn btn-secondary" id="br-close">${esc(T('Close'))}</button>` });
}

// --- PdM Plan > Logical Routes (implantation/logical_route: list, create, edit) ---------------------
const ROUTES = () => [[L('ROTA MENSAL ÁREA A', 'MONTHLY ROUTE AREA A'), 3, true], [L('ROTA SEMANAL ÁREA B', 'WEEKLY ROUTE AREA B'), 2, false]];
function pageRoutes(p) {
  const list = [...(p.newRoute ? [[p.newRoute, 3, true]] : []), ...ROUTES()].filter((r, i) => !(p.gone && i === p.gone));
  const card = ([name, n, ok], i) => `<div class="col-12 col-sm-6 col-md-3 mb-2 card-container"><div class="card h-100 shadow-sm" id="rt-${i}"><div class="card-body"><div class="mb-3"><span class="badge badge-pill badge-${ok ? 'success' : 'danger'} tx-bold" id="rt-st-${i}">${esc(ok ? TJ('Up to Date') : TJ('Outdated'))}</span></div><h5 class="card-title text-truncate mb-1">${esc(name)}</h5>
    <ul class="list-unstyled small mt-3" id="rt-info-${i}">${[['Technique', VIB()], ['Updated By', USER.username], ['Updated At', '2026-12-15'], ['Number of Assets', n]].map(([l, x]) => `<li class="mb-1"><strong>${esc(TJ(l))}:</strong> <span>${esc(String(x))}</span></li>`).join('')}</ul></div>
    <div class="card-footer border-0 pt-0"><button class="btn btn-sm btn-outline-danger delete-route" id="rt-del-${i}"><i class="fa-solid fa-trash"></i></button> <button class="btn btn-sm btn-outline-info edit-route" id="rt-ed-${i}"><i class="fa-solid fa-pen"></i></button></div></div></div>`;
  const content = `${crumb(T('PdM Plan'), T('Logical Routes'))}<div class="row row-xs mg-b-10"><div class="d-flex col-md-12 justify-content-end"><a href="#" class="btn btn-primary" id="route-new"><i class="fa-solid fa-plus pd-r-2"></i> ${esc(T('Route'))}</a></div></div><div id="logical-route-list" class="row row-xs">${list.map(card).join('')}</div>`;
  const overlays = p.choice ? choiceModal(esc(p.choice)) : p.toast ? toast(TJ('Success'), p.toastM || '', 'bg-success') : '';
  const f = mgFilters(p, [['service', '', TJ('All Techniques')]]), i = f.lastIndexOf('</ul>'), ex = `<div class="divider-text">${esc(T('Extras'))}</div><li class="nav-item mx-wd-100p"><input type="search" id="input-filter-name" class="form-control" placeholder="${esc(T('Search'))}"></li>`;
  return page({ content, overlays, path: `/implantation/logical-route${asideQ(p)}`, title: T('Logical Route'), asideApp: appAside('Pdm Plan', 'pdm', 'logical-route-list', asideOpts(p)), asideLeft: i < 0 ? f + ex : f.slice(0, i) + ex + f.slice(i) });
}
// crud-layout.html; p.items: [title of the asset], in the order of the route
const PLACE = { [MOTOR1]: `${AREA_A} > ${SEC_A1} > ${MQ1} > `, [GEAR1]: `${AREA_A} > ${SEC_A1} > ${MQ1} > `, 'MOTOR - M02': `${AREA_A} > ${SEC_A1} > MÁQUINA 02 - MQ02 > ` };
function pageRouteNew(p) {
  const it = (t, i) => `<div data-id="${i}" id="ri-${i}" class="d-flex justify-content-between align-items-center badge badge-pill badge-success pd-y-5 logical-route-item mg-b-5"><i class="fa-solid fa-grip-lines pd-r-10 drag-item tx-16" id="ri-g-${i}"></i><span class="text-wrap">${esc(PLACE[t] + t)}</span><i class="fa-solid fa-xmark pd-l-10 remove-item tx-16" id="ri-x-${i}"></i></div>`;
  const leg = [['primary', 'Saved'], ['success', 'Added'], ['secondary', 'Out of Filtering']].map(([c, t]) => `<div class="d-flex align-items-center mr-3"><span class="wd-15 ht-15 rounded-sm bg-${c} mr-2"></span><span class="mt-1">${esc(T(t))}</span></div>`).join('');
  const cls = Object.fromEntries(p.items.map(t => [t, 'highlight-success']));
  const content = `${crumb(T('Implantation'), T('Logical Route'), T('Create'))}<div class="row row-xs"><div class="col-md-12 box-body">
    <div class="row row-xs align-items-center justify-content-between"><div class="col-md-8"><div class="row row-xs"><div class="col-md-3 mg-b-5"><div class="card card-body revision"><h6 class="tx-uppercase tx-11 tx-spacing-1 tx-color-02 tx-semibold mg-b-8">${esc(T('Current Revision'))}</h6><h6 class="tx-normal tx-rubik mg-b-0 lh-1 tx-14-f" id="route-rev">42</h6></div></div></div></div>
      <div class="d-flex col-md-4 justify-content-end"><button type="submit" id="reset-tree" class="btn btn-secondary mg-l-5">${esc(T('Reset'))}</button><button type="submit" id="save-tree" class="btn btn-success mg-l-5">${esc(T('Save'))}</button></div></div>
    <div class="row row-xs"><div class="col-md-6" id="rn-name"><label for="route-name">${esc(T('Name'))}</label><input id="route-name" type="text" class="form-control" value="${esc(p.v.name || '')}"></div><div class="col-md-6"><div class="d-flex flex-column align-items-center mt-5"><div class="d-flex" id="rn-legend">${leg}</div></div></div></div>
    <div class="row row-xs mn-ht-150 content-crud-logical mg-t-15"><div class="col-md-6 mg-b-20"><div id="tree">${fancyTree({ ...p, cls })}</div></div><div class="col-md-6 route-list pd-15-f d-flex justify-content-center rounded-5 mg-b-20" id="rn-list">${p.items.length ? '' : `<span id="drop-zone" class="text-nowrap">${esc(T('Drag or move an item from the tree here'))}</span>`}<div id="route-list-content" class="d-flex flex-gap-5 flex-column w-100">${p.items.map(it).join('')}</div></div></div>
    <div class="d-flex justify-content-end mg-t-10"><span class="tree-msg">${esc(T("The tree's features are accessed via the right mouse button."))}</span></div></div></div>`;
  const it2 = (key, name, icon) => `<li class="context-menu-item context-menu-icon context-menu-icon--fa5" id="cm-${key}"><i class="${icon} context-menu-icon--fa5"></i><span>${esc(name)}</span></li>`;
  const sep = '<li class="context-menu-item context-menu-separator context-menu-not-selectable"></li>';
  const menu = p.menuAt ? `<ul class="context-menu-list context-menu-root" id="tree-menu" style="width:220px;top:${p.menuAt.y}px;left:${p.menuAt.x}px;z-index:9999;display:block">${it2('expand-all', TJ('txt_expand_all'), 'fa-solid fa-caret-down')}${it2('collapse-all', TJ('Collapse All'), 'fa-solid fa-caret-up')}${it2('choose', TJ('Choose'), 'fa-solid fa-pen-to-square')}${it2('remove', TJ('Remove'), 'fa-solid fa-trash')}${sep}${it2('quit', TJ('txt_quit'), 'fa-solid fa-xmark')}</ul>` : '';
  const overlays = menu + (p.choice ? choiceModal(esc(p.choice)) : '');
  const ns = (id, t) => `<li class="nav-item mx-wd-100p mt-1" id="li-${id}"><select id="${id}" class="custom-select custom-select-sm ht-base"><option>${esc(t)}</option></select></li>`;
  const f = mgFilters(p, [['service', VIB(), '']]), i = f.lastIndexOf('</ul>'), ex = `<div class="divider-text">${esc(T('Extras'))}</div><li class="nav-item mx-wd-100p"><input type="search" id="input-filter-name" class="form-control" placeholder="${esc(T('Search'))}"></li>${ns('select-first-collect_period', TJ('All Periods'))}${ns('select-cadence', TJ('All Cadences'))}`;
  return page({ content, overlays, path: `/implantation/logical-route/create`, title: T('Create Logical Route'), asideApp: appAside('Pdm Plan', 'pdm', 'logical-route-list', { onlyActive: false }), asideLeft: i < 0 ? f + ex : f.slice(0, i) + ex + f.slice(i) });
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
  <ul class="nav nav-tabs" id="config-tabs" role="tablist">${tab('temperature', TJ('Temperature'))}${tab('ultrasound', TJ('Ultrasound'))}</ul>
  <div class="tab-content bd bd-gray-300 bd-t-0 pd-20 pos-relative" id="config-tabs-content">
    ${rmTemperature(p)}${rmSwitchTab('ultrasound', 'mandatory-ultr', '', p.tab === 'ultrasound')}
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
    ${filterPanel(p, 'asset-label-filters', labelFilters(p))}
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
    ${filterPanel(p, 'devices-filters', sleepFilters(p))}
    <div class="dynamic-data-layout d-flex h-100 overflow-hidden mg-t-10"><div class="dynamic-data-table d-flex overflow-hidden w-100">${dtTable('table-devices', cols, rows, { cls: 'table table-bordered w-100 tx-12 table-sm table-hover text-uppercase' })}</div></div>
  </div>`;
  let overlays = p.sleep ? sleepModal(p) : '';
  if (p.toast) overlays += toast(TJ('Success'), TJ('Updated sleep time, within hours the devices will be updated'), 'bg-success');
  return page({ content, overlays, modalOpen: !!p.sleep, path: `/implantation/device/sleep_time${asideQ(p)}`, title: T('Devices Sleep Time'), module: 'pdm', asideApp: appAside('Pdm Plan', 'pdm', 'management-devices', asideOpts(p)), asideLeft: mgFilters(p) });
}

const PAGES = { tree: pageTree, reportModels: pageReportModels, assetLabel: pageAssetLabel, sleepTime: pageSleepTime, batchLink: pageBatchLink, routes: pageRoutes, routeNew: pageRouteNew };
