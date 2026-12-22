// Devices > OPC Gateway, shared by the manuals of Devices and of OPC: the
// example data (made up), the page (monitoring/opc/opc.html and the windows
// js/monitoring/opc builds) and the steps, from the search of the gateway to
// the tags. OPC_STEPS({ go: true }) goes to the page first.

// the OPC gateway of the examples (made up)
const GW = { serial: '0000', part: 'GATEWAY OPC', version: '3.1', made: '2025-03-12' };
const OPC_HOST = 'opc.tcp://192.168.10.20:4840';
const OPC_USER = 'opc.leitura';
const OPC_PASS_LEN = 9;                                   // only bullets are shown

// tags of the OPC server: name, read, write
const TAG = {
  temp: 'Demo.SetorA1.Maquina01.Temperatura',
  curr: 'Demo.SetorA1.Maquina01.Corrente',
  speed: 'Demo.SetorA1.Maquina01.Velocidade',
  press: 'Demo.SetorA1.Maquina02.Pressao',
  vib: 'Demo.SetorA1.Maquina02.Vibracao',
  flow: 'Demo.SetorA1.Maquina02.Vazao',
  comp: 'Demo.SetorB1.Maquina04.Temperatura',
};
// the OPC List: tags not yet sent
const OPC_LIST = [
  { tag: TAG.temp, r: true, w: false },
  { tag: TAG.curr, r: true, w: false },
  { tag: TAG.speed, r: true, w: true },
  { tag: TAG.flow, r: true, w: false },
  { tag: 'Demo.SetorA1.Maquina02.Status', r: true, w: false },
  { tag: 'Demo.SetorA1.Maquina02.Setpoint', r: true, w: true },
];
// OPC Tags: tags already sent (status: null grey, 5 yellow, 0 green)
const OPC_TAGS = [
  { tag: TAG.press, r: true, w: true, st: 0 },
  { tag: TAG.comp, r: true, w: false, st: 0 },
  { tag: TAG.curr, r: true, w: false, st: 5 },
  { tag: TAG.vib, r: false, w: true, st: null },
  { tag: TAG.speed, r: true, w: true, st: null },
];

// devices of the gateway's plant that a write tag can follow (Gateway Devices)
const GW_DEVICES = [
  { area: 'ÁREA A', sector: 'SETOR A1', machine: 'MÁQUINA 02', asset: 'MOTOR', on: true, cad: 3600, svc: 'Vibration', sn: '00011', point: 'P1 - MOTOR LA', setup: 'VELOCIDADE - (1000/1600-4)', dir: 'H' },
  { area: 'ÁREA A', sector: 'SETOR A1', machine: 'MÁQUINA 02', asset: 'MOTOR', on: true, cad: 3600, svc: 'Vibration', sn: '00011', point: 'P1 - MOTOR LA', setup: 'ACELERAÇÃO - (2000/1600-4)', dir: 'H' },
  { area: 'ÁREA A', sector: 'SETOR A1', machine: 'MÁQUINA 02', asset: 'BOMBA', on: true, cad: 3600, svc: 'Vibration', sn: '00012', point: 'P3 - BOMBA LA', setup: 'VELOCIDADE - (1000/1600-4)', dir: 'V' },
  { area: 'ÁREA A', sector: 'SETOR A1', machine: 'MÁQUINA 01', asset: 'MOTOR', on: true, cad: 1800, svc: 'Vibration', sn: '00013', point: 'P1 - MOTOR LA', setup: 'VELOCIDADE - (1000/1600-4)', dir: 'A' },
  { area: 'ÁREA A', sector: 'SETOR A1', machine: 'MÁQUINA 01', asset: 'MOTOR', on: true, cad: 1800, svc: 'Temperature', sn: '00014', point: 'T1 - MOTOR', setup: '-', dir: '-' },
];
const WRITE_PICK = 0;                                     // the row chosen in the examples

// the friendly names of the examples
const REF = { temp: 'maquina01_temperatura', vibW: 'maquina02_vibracao_rms', speedR: 'maquina01_velocidade', speedW: 'maquina01_velocidade_rms' };

const DOT = { 0: 'bg-success', 1: 'bg-danger', 5: 'bg-warning', null: 'bg-secondary' };
const dotClass = st => DOT[st] ?? DOT.null;

// a modal as the OPC scripts write it (not centered, no footer unless given)
function opcModal(id, { title, header, body, footer = '', size = 'modal-lg', content = '' }) {
  return `
<div class="modal fade show" id="${id}" tabindex="-1" role="dialog" aria-modal="true" style="display: block; padding-right: 0px;">
    <div class="modal-dialog ${size}" role="document">
        <div class="modal-content ${content}">
            <div class="modal-header">
                ${header ?? `<h5 class="modal-title">${esc(title)}</h5>`}
                <button type="button" class="close" data-dismiss="modal" aria-label="Close"><span aria-hidden="true">&times;</span></button>
            </div>
            <div class="modal-body modal-log overflow-auto">${body}</div>${footer ? `
            <div class="modal-footer">${footer}</div>` : ''}
        </div>
    </div>
</div>`;
}
// js/utils/toast.js; t = { title, msg, bg }
const opcToast = t => (t ? toast(t.title, t.msg, t.bg) : '');

// --- Devices > OPC Gateway -------------------------------------------------------------------

function gatewayInfo() {
  return `
        <div class="d-flex justify-content-between device-header mb-3 w-100 p-3 rounded" id="gw-header">
            <div class="col-md-8">
                <h4><i class="fa-solid fa-wifi mr-2"></i>${esc(GW.part)}</h4>
                <div class="device-info" id="gw-info">
                    <p class="m-0 p-2 font-weight-bold shadow-sm border rounded">${esc(TJ('Serial Number'))} ${GW.serial}</p>
                    <p class="m-0 p-2 font-weight-bold shadow-sm border rounded">${esc(TJ('Version'))} ${GW.version}</p>
                    <p class="m-0 p-2 font-weight-bold shadow-sm border rounded">${esc(TJ('Manufacturing Date'))} ${GW.made}</p>
                </div>
            </div>
            <div class="device-location p-2 shadow-sm" id="gw-location">
                    <h4><i class="fa-solid fa-map-marker-alt mr-2"></i>${esc(TJ('Location'))}</h4>
                    <p class="mb-0 font-weight-bold ">${esc(TJ('Corporation'))}: ${CORP}</p>
                    <hr />
                    <p class="mb-0 font-weight-bold ">${esc(TJ('Site'))}: ${SITE}</p>
            </div>
        </div>`;
}

function opcCards(p) {
  const card = (id, dot, title, text) => `
            <div class="card opc-card h-100 pointer" id="${id}">
                <div class="card-body">
                    <div class="wd-10 ht-10 rounded-circle pos-absolute t-10 r-10 ${dot}" id="${id}-dot"></div>
                    <h5 class="card-title">${esc(TJ(title))}</h5>
                    <p class="card-text">${esc(TJ(text))}</p>
                </div>
            </div>`;
  return `
          <section class="opc-section">${card('opcConfigCard', dotClass(p.cfg), 'OPC Configuration', 'Configure your OPC server settings here. Making a request that will be sent to the device. When the device receives the request, the status indicator will change color and you will be able to send OPC Tags and request the OPC List.')}${card('opcListCard', dotClass(p.list), 'OPC List', 'Request the OPC List from the device. This will fetch the list of available OPC tags from the device and display them in a modal. You can then select tags to send to the OPC server.')}${card('opcTagsCard', '', 'OPC Tags', 'Configure the OPC Tags to be sent to the server. You can select tags from the OPC List and send them to the server.')}
          </section>`;
}

const rwBadge = (r, w, big = false) => {
  const c = big ? ' tx-14 pd-8 mg-r-10' : '';
  const out = [];
  if (r) out.push(`<span class="badge badge-light${c}">${esc(TJ('Read').toUpperCase())}</span>`);
  if (w) out.push(`<span class="badge badge-dark${big ? c : ' mg-l-4'}">${esc(TJ('Write').toUpperCase())}</span>`);
  return out.join(' ');
};
const tagId = t => t.replace(/\W/g, '-');

function configModal(p) {
  const f = p.cfgForm;
  const body = `
                        <form>
                            <div class="form-row">
                                <div class="col-md-8">
                                    <div class="form-group">
                                        <label for="host" class="d-block">${esc(TJ('Connection'))} <span class="text-danger">*</span></label>
                                        <input type="text" class="form-control" id="host" value="${esc(f.host)}">
                                    </div>
                                    <div class="form-group">
                                        <label for="username" class="d-block">${esc(TJ('Username'))}</label>
                                        <input type="text" class="form-control" id="username" autocomplete="off" value="${esc(f.user)}">
                                    </div>
                                    <div class="form-group d-block position-relative">
                                        <label for="password" class="d-block">${esc(TJ('Password'))}</label>
                                        <input type="password" class="form-control" id="password" value="${'x'.repeat(f.pass)}">
                                        <i class="fas fa-eye-slash password-toggle" id="togglePassword" style="cursor: pointer; position: absolute; right: 15px; top: 40px;"></i>
                                    </div>
                                </div>
                                <div class="col-md-4">
                                    <div class="h-100 p-3 border rounded" id="configInfo">
                                        <h6>${esc(TJ('Previous Configuration'))}</h6>
                                        <p><strong>${esc(TJ('Last Updated'))}:</strong> N/A</p>
                                        <p><strong>${esc(TJ('Configured By'))}:</strong> N/A</p>
                                    </div>
                                </div>
                            </div>
                            <div class="mb-2">
                                <button type="submit" class="btn btn-primary" id="saveConfig">${esc(TJ('Save Changes'))}</button>
                            </div>
                        </form>`;
  return opcModal('opcConfigModal', { title: TJ('OPC Configuration'), body });
}

function listModal(p) {
  const q = (p.listSearch || '').toLowerCase();
  const items = OPC_LIST.filter(i => !(p.sent || []).includes(i.tag)).filter(i => !q || i.tag.toLowerCase().includes(q));
  const lis = items.length ? items.map(i => `
            <li class="list-group-item d-flex justify-content-between align-items-center${p.sending === i.tag ? ' card-disappear' : ''}" id="li-${tagId(i.tag)}">
                <div class="d-flex col px-0 align-items-center justify-content-between">
                    <span class="text-break mr-2">${esc(i.tag)}</span>
                    <div class="flex-shrink-0" id="badges-${tagId(i.tag)}">
                        ${rwBadge(i.r, i.w)}
                    </div>
                </div>
                <div class="d-flex align-items-center flex-shrink-0 ml-2">
                    <button class="btn btn-sm btn-outline-secondary sendTagButton" id="send-${tagId(i.tag)}">${esc(TJ('Send'))}</button>
                </div>
            </li>`).join('') : `<li class="list-group-item text-center text-muted">${esc(TJ('No matching tags found'))}</li>`;
  const body = `
                        <div class="d-flex align-items-center mb-3" id="fetch-row">
                            <h6 class="m-0">${esc(TJ('Fetch List'))}</h6>
                            <button class="btn btn-sm btn-outline-secondary ml-2" id="fetch-list">
                                <i class="fa-solid fa-arrows-rotate"></i>
                            </button>
                            <button class="btn btn-sm btn-outline-secondary ml-2" id="import-list"><i class="fa-solid ${p.importing ? 'fa-spinner fa-spin' : 'fa-file-import'}" id="import-list-icon"></i></button>
                        </div>
                        <div class="alert alert-info d-flex align-items-center" role="alert" id="fetch-info">
                            <i class="fas fa-info-circle mr-2"></i>
                            <span>${esc(TJ('Click the button above to fetch the current OPC items from the server.'))}</span>
                        </div>
                        <div class="mb-3">
                            <input type="text" class="form-control" id="opcListSearch" placeholder="${esc(TJ('Search configured tags by name...'))}" value="${esc(p.listSearch || '')}">
                        </div>
                        <div class="list-group p-2 overflow-auto" id="opc-list">${lis}
                        </div>`;
  const footer = `<p class="text-muted" id="list-footer">${esc(TJ('Only tags that were not sent for configuration are displayed.'))}</p>`;
  return opcModal('opcListModal', { title: TJ('OPC List'), body, footer, content: 'h-auto mx-ht-90v' });
}

// opcImportInfoModal (js/monitoring/opc/modals/opcListModal.js)
function importInfoModal() {
  const body = `<div class="alert alert-info d-flex" role="alert" id="imp-only"><i class="fas fa-info-circle mr-2 mt-1"></i><span>${esc(TJ('Only the encrypted OPC list (.tar) downloaded from the gateway interface is accepted.'))}</span></div>
    <ol class="pl-3 mb-0"><li class="mb-2" id="imp-1">${esc(TJ('In the browser, open the gateway interface:'))} <code class="d-inline-block">http://&lt;${esc(TJ('gateway-ip'))}&gt;</code></li><li class="mb-2" id="imp-2">${esc(TJ('In the gateway menu, open OPC List and click Download encrypted file.'))}</li><li id="imp-3">${esc(TJ('Back here, select the downloaded .tar file.'))}</li></ol>`;
  return modal('opcImportInfoModal', { size: '', title: `<i class="fa-solid fa-file-import mr-2"></i>${esc(TJ('Import OPC list'))}`, body, footer: `<button type="button" class="btn btn-secondary">${esc(TJ('Cancel'))}</button><button type="button" class="btn btn-primary" id="opc-import-select"><i class="fa-solid fa-file-import mr-1"></i>${esc(TJ('Select file'))}</button>` }).split('<div class="modal-backdrop')[0];
}

function tagsModal(p) {
  const status = st => ({ 0: 'All Ok', 5: 'Pending', null: 'Not Configured' }[st] ?? 'Not Configured');
  const lis = p.tags.map(t => `
            <li class="list-group-item d-flex justify-content-between align-items-center" id="tg-${tagId(t.tag)}">
                <div class="d-flex col align-items-center justify-content-between">
                    <span>${esc(t.tag)}</span>
                    <div class="col-2 d-flex pd-0 justify-content-end" id="tgb-${tagId(t.tag)}">
                        ${rwBadge(t.r, t.w)}
                    </div>
                </div>
                <div class="d-flex align-items-center">
                    <div class="wd-10 ht-10 ${dotClass(t.st)} rounded-circle mr-2" id="tgd-${tagId(t.tag)}" title="Status: ${esc(TJ(status(t.st)))}"></div>
                    <button class="btn btn-sm btn-outline-secondary configure-tag-button" id="cfg-${tagId(t.tag)}">${esc(TJ('Configure'))}</button>
                </div>
            </li>`).join('');
  const body = `
                        <div class="mb-3">
                            <input type="text" class="form-control" id="opcTagsSearch" placeholder="${esc(TJ('Search configured tags by name...'))}">
                        </div>
                        <div class="w-100 border">
                            <div class="tags-list p-2 overflow-auto" id="tags-list">${lis}</div>
                        </div>`;
  return opcModal('opcTagsModal', { title: TJ('OPC Tags'), body, content: 'mx-ht-80v' });
}

function tagModal(p) {
  const c = p.tagCfg;
  const info = c.r && c.w ? 'rw' : c.r ? 'r' : 'w';
  const measOpts = c.device ? ['RMS', 'PKPK'] : [TJ('Select a device')];
  const write = c.w ? `
                                    <fieldset class="form-fieldset bg-transparent mg-y-10" id="writeConfigForm">
                                        <legend class="text-secondary bg-transparent">${esc(TJ('Write Configuration'))}</legend>
                                        <fieldset class="form-fieldset bg-transparent mg-y-10" id="deviceFieldset">
                                            <legend class="text-secondary text-center bg-transparent">${esc(TJ('Target Device'))}</legend>
                                            <div class="form-group">
                                                <div class="d-flex align-items-center">
                                                    <input type="text" class="form-control col-8" id="device" placeholder="${esc(TJ('Select a device'))}" value="${esc(c.device || '')}" disabled>
                                                    <div class="d-flex col-4 justify-content-end">
                                                        <button class="btn btn-outline-primary" id="selectDeviceBtn">
                                                            <i class="fa-solid fa-network-wired"></i>
                                                            ${esc(TJ('Devices'))}
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                            <div class="form-group">
                                                <label for="writeCadence">
                                                    ${esc(TJ('Write Cadence (seconds)'))}
                                                    <i class="fas fa-info-circle text-muted" style="cursor: help;"></i>
                                                </label>
                                                <input type="number" class="form-control" id="writeCadence" placeholder="${esc(TJ('Enter write cadence'))}" value="${c.writeCad || ''}" disabled>
                                            </div>
                                            <div class="form-group">
                                                <label class="col-form-label" for="deviceMeasurementType">${esc(TJ('Measurement Type'))}</label>
                                                ${nativeSelect('deviceMeasurementType', { options: measOpts, value: c.meas ?? 0, open: c.measOpen, hi: c.measHi, disabled: !c.device })}
                                            </div>
                                        </fieldset>
                                        <div class="form-group">
                                            <label for="writeReference">
                                                ${esc(TJ('Write telemetry tag reference'))}
                                                <i class="fas fa-info-circle text-muted" style="cursor: help;"></i>
                                            </label>
                                            <input type="text" class="form-control" id="writeReference" placeholder="${esc(c.tag)}" value="${esc(c.writeRef || '')}">
                                        </div>
                                    </fieldset>` : '';
  const read = c.r ? `
                                    <fieldset class="form-fieldset bg-transparent mg-y-10" id="readConfigForm">
                                        <legend class="text-secondary bg-transparent">${esc(TJ('Read Configuration'))}</legend>
                                        <div class="form-group">
                                            <label for="readReference">
                                                ${esc(TJ('Read telemetry tag reference'))}
                                                <i class="fas fa-info-circle text-muted" style="cursor: help;"></i>
                                            </label>
                                            <input type="text" class="form-control" id="readReference" placeholder="${esc(c.tag)}" value="${esc(c.readRef || '')}">
                                        </div>
                                        <div class="form-group">
                                            <label for="readCadence">
                                                ${esc(TJ('Read Cadence (seconds)'))}
                                                <i class="fas fa-info-circle text-muted" style="cursor: help;"></i>
                                            </label>
                                            <input type="number" class="form-control" id="readCadence" placeholder="${esc(TJ('Enter read cadence'))}" value="${c.readCad || ''}" min="1">
                                        </div>
                                    </fieldset>` : '';
  const body = `
                        <form id="configureTagForm" data-access="${info}">
                            <div class="form-row">
                                <div class="col-md-8">
                                    <div class="form-group">
                                        <label for="tag">Tag</label>
                                        <input type="text" class="form-control" id="tag" placeholder="${esc(TJ('Enter tag'))}" value="${esc(c.tag)}" disabled>
                                    </div>${write}${read}
                                </div>
                                <div class="col-md-4">
                                    <div id="configTagInfo">
                                        <fieldset class="fieldset-left border-transparent" id="prev-config">
                                            <legend class="text-secondary bg-transparent">${esc(TJ('Previous Configuration'))}</legend>
                                            <p><strong>${esc(TJ('Last Updated'))}:</strong> N/A</p>
                                            <p><strong>${esc(TJ('Configured By'))}:</strong> N/A</p>
                                        </fieldset>
                                    </div>
                                </div>
                            </div>
                            <div class="row mt-3">
                                <div class="col-12 d-flex flex-column align-items-start">
                                    <button type="submit" class="btn btn-primary" id="saveChanges">${esc(TJ('Save Changes'))}</button>
                                </div>
                            </div>
                        </form>`;
  const header = `<div id="tagAccess">${rwBadge(c.r, c.w, true)}</div>`;
  return opcModal('configTagModal', { header, body, size: 'modal-60p', content: 'mx-ht-80v overflow-auto' }).replace('modal-body modal-log overflow-auto', 'modal-body');
}

function devicesModal(p) {
  const svc = s => TJ(s);
  const rows = GW_DEVICES.map((d, i) => [d.area, d.sector, d.machine, d.asset,
    `<span class="px-2 py-1 tx-bold badge-pill badge-light">${esc(TJ('Active'))}</span>`, d.cad, esc(svc(d.svc)), d.sn, esc(d.point), esc(d.setup), d.dir,
    `<button class="btn w-100 btn-action btn-primary" id="pick-${i}"><i class="fa-solid fa-desktop mr-1"></i><span class="tx-bold">${esc(TJ('Select Device'))}</span></button>`]);
  const cols = ['Area', 'Sector', 'Machine', 'Asset', 'Asset status', 'Cadence (seconds)', 'Technique', 'Serial Number', 'Point', 'Setup', 'Direction', 'Action'].map(t => ({ t: TJ(t) }));
  const body = `
        <fieldset id="gateway-devices-filter-fieldset" class="accordion accordion--border form-fieldset w-100 p-0 bg-transparent d-flex flex-column mg-t-15">
            <legend class="mb-0">
                <button class="accordion__toggle py-2 px-1 btn btn-link d-flex align-items-center gap-2" type="button" aria-expanded="false">
                    <i class="fa-solid fa-sliders accordion__icon-prefix"></i>
                    <span>${esc(TJ('Filters'))}</span>
                    <i class="fa-solid fa-chevron-down accordion__chevron"></i>
                </button>
            </legend>
        </fieldset>
        <div class="table-content">${dtTable('deviceTable', cols, rows, { cls: 'table table-bordered text-uppercase w-100 tx-12 table-sm table-hover' })}</div>`;
  return opcModal('gatewayDeviceTable', { title: TJ('Gateway Devices'), body, size: 'modal-90p', content: 'mx-ht-90v', footer: ' ' })
    .replace('modal-body modal-log overflow-auto', 'modal-body content pd-10 overflow-auto');
}

function pageOpc(p) {
  let result;
  if (p.loadingGw) {
    result = `
        <div class="loading">
            <div class="d-flex align-items-center">
              <i class="fas fa-spinner fa-spin mr-2"></i>
              <h4 class="m-0">${esc(TJ('Loading device information'))}...</h4>
            </div>
        </div>`;
  } else if (p.found) {
    result = gatewayInfo() + opcCards(p);
  } else {
    result = `
        <div class="no-device" id="no-device">
          <div class="d-flex flex-row align-items-center">
            <h4 class="mb-0">${esc(T('Search for a device'))}</h4>
            <i class="fas fa-search ml-2"></i>
          </div>
           <p>${esc(T('Enter the device serial number to view its complete information.'))}</p>
        </div>`;
  }
  const content = `
<div class="container-fluid px-0 d-flex flex-column">
  <form class=" d-flex flex-row align-items-center" id="gateway-sn-form">
        <div class="form-group w-25">
            <label for="serial-number">${esc(T('Serial Number'))}</label>
            <div class="input-group">
              <input class="form-control form-control-sm" name="serial-number" id="serial-number" type="text" value="${esc(p.sn || '')}"${p.loadingGw ? ' disabled' : ''}>
            </div>
        </div>
  </form>
    <div id="deviceResult">${result}
    </div>
</div>`;
  const m = p.modal;
  const modalHtml = m === 'config' ? configModal(p) : m === 'list' ? listModal(p) : m === 'imp' ? importInfoModal() : m === 'tags' ? tagsModal(p) : m === 'tag' ? tagModal(p) : m === 'devices' ? devicesModal(p) : '';
  const overlays = (modalHtml ? modalHtml + backdrop : '') + opcToast(p.toast);
  return page({
    content, overlays, modalOpen: !!m, module: 'devices', page: 'monitoring-opc',
    path: `/monitoring/opc/${asideQ(p)}`, title: T('Gateway OPC'),
    asideApp: appAside('Monitoring', 'devices', 'monitoring-opc', asideOpts(p)), asideLeft: asideFilters(),
  });
}

const tid = t => tagId(t);
// the portal's toast, explained while it shows
function* opcToastNote(D, t, text) {
  const p = pageOf(D);
  p.toast = t;
  yield* D.wait(450);
  yield* D.note('#live-toast', L('Pronto', 'Done'), text, { kind: 'ok', point: false, side: 'left' });
  D.unnote();
  p.toast = null;
  yield* D.wait(250);
}
const OK = msg => ({ title: TJ('Success'), msg, bg: 'bg-success' });

// type into a field of the page state: key of p (or a setter)
function* typeField(D, sel, text, set, opts = {}) {
  yield* typeIn(D, sel, text, set, { cps: 14, ...opts });
  D.s.caret = null; D.s.focus = null;
}

// the OPC page with the gateway found
const OPC_FOUND = (extra = {}) => ({ sn: GW.serial, found: true, cfg: 0, list: 0, modal: null, tags: clone(OPC_TAGS), sent: [], ...extra });

// opens a tag of OPC Tags in the configuration window
function* openTag(D, tag) {
  const p = pageOf(D);
  const t = p.tags.find(x => x.tag === tag);
  yield* D.click(`#cfg-${tid(tag)}`);
  D.s.hover = null;
  p.modal = 'tag';
  p.tagCfg = { tag, r: t.r, w: t.w };
  D.s.inner = {};
  yield* D.wait(700);
}

// the configuration window of a tag scrolls by itself
const TAGBOX = '#configTagModal .modal-content';
const inTag = (D, sel) => D.revealIn(TAGBOX, sel);

// Dispositivos: the Gateway Devices list, choose row k
function* chooseDevice(D, k, explain) {
  const p = pageOf(D), c = p.tagCfg;
  yield* inTag(D, '#selectDeviceBtn');
  yield* D.click('#selectDeviceBtn');
  D.s.hover = null;
  p.modal = 'devices';
  yield* D.wait(800);
  if (explain) {
    yield* D.note('#deviceTable thead', TJ('Gateway Devices'), L('Os pontos dos dispositivos da planta: local, técnica, ponto e setup.', 'The points of the devices of the plant: location, technique, point and setup.'), { n: 1, ax: 0.5, ay: 0.5 });
    yield* D.note('#deviceTable thead', L('Qual escolher', 'Which one'), L('Escolha o ponto e o setup pelos parâmetros que você vê no analisador.', 'Choose the point and the setup by the parameters you see in the analyzer.'), { kind: 'tip', point: false });
    yield* D.note(`#pick-${k}`, TJ('Select Device'), L('Clique na linha do ponto escolhido.', 'Click the row of the chosen point.'), { n: 2 });
  }
  D.unnote();
  yield* D.click(`#pick-${k}`);
  const d = GW_DEVICES[k];
  p.modal = 'tag';
  c.device = `${d.sn} - ${d.setup} - ${d.dir}`;
  c.writeCad = d.cad;
  c.meas = 0;
  D.s.hover = null; D.clearNotes();
  yield* D.wait(700);
}

// Measurement Type: open the list and choose k (0 RMS, 1 PKPK)
function* chooseMeasure(D, k) {
  const c = pageOf(D).tagCfg;
  yield* inTag(D, '#deviceMeasurementType');
  yield* D.click('#deviceMeasurementType');
  c.measOpen = true; c.measHi = c.meas; D.s.focus = '#deviceMeasurementType';
  yield* D.wait(700);
  const opt = `.sim-native-list [data-k="${k}"]`;
  yield* D.move(opt);
  c.measHi = k;
  yield* D.wait(250);
  yield* D.click(opt, { hover: false, before: 100 });
  c.meas = k; c.measOpen = false; c.measHi = null; D.s.focus = null;
  yield* D.wait(400);
}

// Save Changes of a tag: the toast, and OPC Tags comes back with the tag yellow
function* saveTag(D, n) {
  const p = pageOf(D), tag = p.tagCfg.tag;
  yield* inTag(D, '#saveChanges');
  if (n) yield* D.note('#saveChanges', TJ('Save Changes'), L('Envia a configuração ao gateway.', 'Sends the configuration to the gateway.'), { n });
  D.unnote();
  yield* D.click('#saveChanges');
  D.s.hover = null;
  p.modal = 'tags';
  p.tags = p.tags.map(t => (t.tag === tag ? { ...t, st: 5 } : t));
  D.clearNotes();
  yield* opcToastNote(D, OK(`Tag ${tag} ${TJ('configured successfully')}!`), L('A tag foi enviada ao gateway.', 'The tag was sent to the gateway.'));
}

const OPC_STEPS = ({ go = false } = {}) => [
  ...(go ? [{
    title: () => L('Onde está o OPC Gateway', 'Where the OPC Gateway is'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'devices', 0, 'monitoring-opc');
      yield* D.note('#sub-monitoring-opc', T('Gateway OPC'), L(`Fica em ${B(T('Devices'))} > ${B(T('Monitoring'))}.`, `It is in ${B(T('Devices'))} > ${B(T('Monitoring'))}.`), { n: 1, side: 'right' });
      D.clearNotes();
      yield* D.click('#sub-monitoring-opc', { ax: 0.35 });
      yield* open(D, 'opc', { sn: '', found: false });
      yield* D.note('#serial-number', T('Serial Number'), L('Aqui você busca o gateway OPC pelo número de série.', 'Here you look up the OPC gateway by its serial number.'), { n: 1 });
      D.clearNotes();
    },
  }] : []),
  // ------------------------------------------------------------------------------- Configuração OPC
  {
    title: () => L('Buscar o gateway', 'Look up the gateway'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(400);
      yield* typeField(D, '#serial-number', GW.serial, v => { p.sn = v; }, { cps: 8 });
      yield* D.note('#serial-number', L('Enter', 'Enter'), L('Digite o número de série e tecle Enter.', 'Type the serial number and press Enter.'), { point: false });
      D.unnote();
      p.loadingGw = true;
      yield* D.wait(1100);
      p.loadingGw = false; p.found = true; p.cfg = null; p.list = null; p.tags = clone(OPC_TAGS); p.sent = [];
      yield* D.wait(500);
      yield* D.note('#gw-info', L('O gateway', 'The gateway'), L('Número de série, versão e data de fabricação.', 'Serial number, version and manufacturing date.'), { n: 1, ax: 0.5, side: 'below' });
      yield* D.note('#gw-location', TJ('Location'), L('A corporação e a planta onde o gateway está.', 'The corporation and the plant the gateway is in.'), { n: 2, ax: 0.5 });
      yield* D.note('#opcConfigCard', TJ('OPC Configuration'), L('1º: o endereço do servidor OPC.', '1st: the address of the OPC server.'), { n: 3, ax: 0.5, ay: 0.5, side: 'below' });
      yield* D.note('#opcListCard', TJ('OPC List'), L('2º: as tags do servidor, para enviar.', '2nd: the tags of the server, to send.'), { n: 4, ax: 0.5, ay: 0.5, side: 'below' });
      yield* D.note('#opcTagsCard', TJ('OPC Tags'), L('3º: a configuração de cada tag enviada.', '3rd: the configuration of each tag sent.'), { n: 5, ax: 0.5, ay: 0.5, side: 'below' });
      yield* D.note('#opcConfigCard-dot', L('O indicador', 'The indicator'), L('Cinza: sem configuração. Amarelo: aguardando o gateway. Verde: tudo certo.', 'Grey: not configured. Yellow: waiting for the gateway. Green: all OK.'), { kind: 'tip', point: false, side: 'below' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: configurar o servidor OPC', 'Example: set up the OPC server'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.click('#opcConfigCard', { ax: 0.5, ay: 0.5 });
      D.s.hover = null;
      p.modal = 'config'; p.cfgForm = { host: '', user: '', pass: 0 };
      yield* D.wait(700);
      yield* D.note('#host', TJ('Connection'), L('O endereço do servidor OPC do cliente. Obrigatório.', "The address of the customer's OPC server. Required."), { n: 1 });
      D.unnote();
      yield* typeField(D, '#host', OPC_HOST, v => { p.cfgForm.host = v; }, { cps: 18 });
      yield* D.note('#username', TJ('Username'), L('Opcional.', 'Optional.'), { n: 2 });
      D.unnote();
      yield* typeField(D, '#username', OPC_USER, v => { p.cfgForm.user = v; });
      yield* D.note('#password', TJ('Password'), L(`Obrigatória quando há ${B(TJ('Username'))}.`, `Required when there is a ${B(TJ('Username'))}.`), { n: 3 });
      D.unnote();
      yield* D.click('#password');
      D.s.focus = '#password'; D.s.caret = '#password'; D.s.typing = true;
      for (let k = 1; k <= OPC_PASS_LEN; k++) { p.cfgForm.pass = k; yield* D.wait(90); }
      D.s.typing = false; D.s.caret = null; D.s.focus = null;
      yield* D.note('#configInfo', TJ('Previous Configuration'), L('Antes de salvar, veja aqui a configuração anterior: quando e por quem.', 'Before saving, see the previous configuration here: when and by whom.'), { kind: 'tip', ax: 0.5, ay: 0.3 });
      yield* D.note('#saveConfig', TJ('Save Changes'), L('Envia a configuração ao gateway.', 'Sends the configuration to the gateway.'), { n: 4 });
      D.unnote();
      yield* D.click('#saveConfig');
      D.s.hover = null; p.modal = null; p.cfg = 5; D.clearNotes();
      yield* opcToastNote(D, OK('OPC Config triggered successfully!'), L('A configuração foi enviada.', 'The configuration was sent.'));
      yield* D.note('#opcConfigCard-dot', L('Aguardando', 'Waiting'), L('Amarelo até o gateway responder.', 'Yellow until the gateway answers.'), { kind: 'tip', side: 'below' });
      p.cfg = 0;
      yield* D.note('#opcConfigCard-dot', L('Configurado', 'Configured'), L('Verde: o gateway recebeu e está conectado.', 'Green: the gateway received it and is connected.'), { kind: 'ok', point: false, side: 'below' });
      D.clearNotes();
    },
  },

  // ------------------------------------------------------------------------------- Lista do OPC
  {
    title: () => L('Lista do OPC: enviar uma tag', 'OPC List: send a tag'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.click('#opcListCard', { ax: 0.5, ay: 0.5 });
      D.s.hover = null; p.modal = 'list'; p.listSearch = '';
      yield* D.wait(900);
      yield* D.note('#opc-list', TJ('OPC List'), L('As tags do servidor OPC. Pode demorar, conforme a velocidade do servidor.', 'The tags of the OPC server. It may take a while, depending on the server.'), { n: 1, ax: 0.5, ay: 0.3 });
      yield* D.note('#fetch-list', TJ('Fetch List'), L('Atualiza a lista com o servidor.', 'Refreshes the list from the server.'), { kind: 'tip' });
      yield* D.note('#opcListSearch', L('Buscar', 'Search'), L('Digite parte do nome para achar a tag.', 'Type part of the name to find the tag.'), { n: 2 });
      yield* D.note(`#badges-${tid(TAG.speed)}`, L('Permissão', 'Access'), L(`${B(TJ('Read').toUpperCase())}: leitura. ${B(TJ('Write').toUpperCase())}: escrita. As duas: leitura e escrita.`, `${B(TJ('Read').toUpperCase())}: read. ${B(TJ('Write').toUpperCase())}: write. Both: read and write.`), { n: 3 });
      yield* D.note(`#send-${tid(TAG.temp)}`, TJ('Send'), L(`Envia a tag para ${B(TJ('OPC Tags'))}, onde ela é configurada.`, `Sends the tag to ${B(TJ('OPC Tags'))}, where it is configured.`), { n: 4 });
      yield* D.note('#list-footer', L('Só as não enviadas', 'Only those not sent'), L('Uma tag enviada sai desta lista.', 'A tag sent leaves this list.'), { kind: 'tip', point: false, side: 'above' });
      D.clearNotes();
      yield* typeField(D, '#opcListSearch', 'Maquina01.Temp', v => { p.listSearch = v; }, { cps: 10 });
      yield* D.wait(300);
      yield* D.click(`#send-${tid(TAG.temp)}`);
      D.s.hover = null;
      p.sending = TAG.temp;
      yield* opcToastNote(D, OK(TJ('Tag sent successfully.')), L(`A tag foi para ${B(TJ('OPC Tags'))}.`, `The tag went to ${B(TJ('OPC Tags'))}.`));
      p.sent = [...p.sent, TAG.temp]; p.sending = null;
      p.tags = [{ tag: TAG.temp, r: true, w: false, st: null }, ...p.tags];
      yield* D.wait(400);
      yield* D.click('#opcListModal .close');
      p.modal = null; p.listSearch = ''; D.s.hover = null;
      yield* D.wait(500);
    },
  },

  {
    title: () => L('Exemplo: importar a lista baixada do gateway', 'Example: import the list downloaded from the gateway'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      p.modal = 'list'; p.listSearch = '';
      yield* D.wait(500);
      yield* D.note('#import-list', TJ('Import OPC list'), L('Use quando o gateway não consegue enviar a lista pela rede.', 'Use it when the gateway cannot send the list over the network.'), { n: 1, side: 'right' });
      D.clearNotes();
      yield* D.click('#import-list');
      D.s.hover = null; p.modal = 'imp';
      yield* D.wait(700);
      yield* D.note('#imp-1', L('Abra o gateway', 'Open the gateway'), L('Em outra aba do navegador, digite o IP do gateway.', 'In another tab of the browser, type the IP of the gateway.'), { n: 2, side: 'below' });
      yield* D.note('#imp-2', L('Baixe a lista', 'Download the list'), L(`Lá, abra ${B('Lista OPC')} e clique em ${B('Baixar arquivo criptografado')}.`, `There, open ${B('OPC List')} and click ${B('Download encrypted file')}.`), { n: 3, side: 'below' });
      yield* D.note('#opc-import-select', TJ('Select file'), L('Escolha o arquivo .tar baixado. Ele só serve para este gateway.', 'Choose the downloaded .tar file. It only works for this gateway.'), { n: 4, side: 'below', kind: 'warn' });
      D.clearNotes();
      yield* D.click('#opc-import-select');
      D.s.hover = null; p.modal = 'list'; p.importing = true;
      yield* D.wait(1200);
      p.importing = false;
      yield* opcToastNote(D, OK(TJ('OPC list imported successfully')), L('A lista do arquivo substitui a anterior.', 'The list of the file replaces the previous one.'));
      yield* D.click('#opcListModal .close');
      p.modal = null; D.s.hover = null;
      yield* D.wait(500);
    },
  },

  // ------------------------------------------------------------------------------- Tags OPC
  {
    title: () => L('Tags OPC', 'OPC Tags'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.click('#opcTagsCard', { ax: 0.5, ay: 0.5 });
      D.s.hover = null; p.modal = 'tags';
      yield* D.wait(900);
      yield* D.note('#tags-list', TJ('OPC Tags'), L('As tags enviadas, com a permissão e o status.', 'The tags sent, with their access and status.'), { n: 1, ax: 0.5, ay: 0.2 });
      yield* D.note('#opcTagsSearch', L('Buscar', 'Search'), L('Ache a tag pelo nome, ou role a lista.', 'Find the tag by name, or scroll the list.'), { n: 2 });
      yield* D.note(`#tgd-${tid(TAG.temp)}`, L('Cinza', 'Grey'), L('Listada, ainda sem configuração de leitura ou escrita.', 'Listed, with no read or write configuration yet.'), { n: 3 });
      yield* D.note(`#tgd-${tid(TAG.curr)}`, L('Amarelo', 'Yellow'), L('Configurada e enviada ao gateway; aguardando o retorno.', 'Configured and sent to the gateway; waiting for the answer.'), { n: 4 });
      yield* D.note(`#tgd-${tid(TAG.press)}`, L('Verde', 'Green'), L('Configurada com sucesso.', 'Configured successfully.'), { n: 5 });
      yield* D.note(`#tgd-${tid(TAG.press)}`, L('Configurar de novo', 'Configure again'), L('Uma tag verde configurada de novo fica amarela até o gateway confirmar.', 'A green tag configured again turns yellow until the gateway confirms.'), { kind: 'tip', point: false });
      yield* D.note(`#cfg-${tid(TAG.temp)}`, TJ('Configure'), L('Abre a configuração da tag.', 'Opens the configuration of the tag.'), { n: 6 });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: configurar uma tag de leitura', 'Example: configure a read tag'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* openTag(D, TAG.temp);
      const c = p.tagCfg;
      yield* D.note('#tagAccess', TJ('Read').toUpperCase(), L('A permissão da tag diz quais campos aparecem.', 'The access of the tag says which fields show.'), { n: 1, point: false });
      yield* D.note('#readReference', TJ('Read telemetry tag reference'), L('Um nome amigável para a tag. Único: não pode repetir em outra tag.', 'A friendly name for the tag. Unique: it cannot repeat in another tag.'), { n: 2 });
      D.unnote();
      yield* typeField(D, '#readReference', REF.temp, v => { c.readRef = v; });
      yield* D.note('#readCadence', TJ('Read Cadence (seconds)'), L('De quantos em quantos segundos o dado é lido.', 'How often, in seconds, the data is read.'), { n: 3 });
      D.unnote();
      yield* typeField(D, '#readCadence', '600', v => { c.readCad = v; });
      yield* D.note('#prev-config', TJ('Previous Configuration'), L('A configuração anterior da tag. N/A: nunca foi configurada.', 'The previous configuration of the tag. N/A: never configured.'), { kind: 'tip', ax: 0.5, ay: 0.3 });
      yield* saveTag(D, 4);
      yield* D.note(`#tgd-${tid(TAG.temp)}`, L('Amarelo', 'Yellow'), L('Aguardando o gateway confirmar.', 'Waiting for the gateway to confirm.'), { kind: 'tip' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: configurar uma tag de escrita', 'Example: configure a write tag'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* openTag(D, TAG.vib);
      const c = p.tagCfg;
      yield* D.note('#deviceFieldset > legend', TJ('Target Device'), L('O ponto de um dispositivo cuja medição vai ser escrita no servidor OPC.', 'The point of a device whose measurement is written to the OPC server.'), { n: 1 });
      yield* D.note('#selectDeviceBtn', TJ('Devices'), L('Abre a lista para escolher o dispositivo.', 'Opens the list to choose the device.'), { n: 2 });
      D.clearNotes();
      yield* chooseDevice(D, WRITE_PICK, true);
      yield* D.note('#device', L('Escolhido', 'Chosen'), L('Número de série, setup e direção do ponto.', 'Serial number, setup and direction of the point.'), { kind: 'ok', point: false });
      yield* D.note('#writeCadence', TJ('Write Cadence (seconds)'), L('Preenchido sozinho, pela cadência do dispositivo.', 'Filled in by itself, from the cadence of the device.'), { n: 3 });
      yield* D.note('#deviceMeasurementType', TJ('Measurement Type'), L('RMS ou PKPK.', 'RMS or PKPK.'), { n: 4 });
      D.unnote();
      yield* chooseMeasure(D, 0);
      yield* inTag(D, '#writeReference');
      yield* D.note('#writeReference', TJ('Write telemetry tag reference'), L('Um nome amigável, único, para a tag.', 'A friendly, unique name for the tag.'), { n: 5 });
      D.unnote();
      yield* typeField(D, '#writeReference', REF.vibW, v => { c.writeRef = v; });
      yield* saveTag(D, 6);
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: tag de leitura e escrita', 'Example: a read and write tag'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* openTag(D, TAG.speed);
      const c = p.tagCfg;
      yield* D.note('#writeConfigForm > legend', TJ('Write Configuration'), L(`${B(TJ('Target Device'))}, ${B(TJ('Measurement Type'))} e o nome de escrita.`, `${B(TJ('Target Device'))}, ${B(TJ('Measurement Type'))} and the write name.`), { n: 1 });
      D.clearNotes();
      yield* inTag(D, '#readCadence');
      yield* D.note('#readConfigForm > legend', TJ('Read Configuration'), L('O nome de leitura e a cadência.', 'The read name and the cadence.'), { n: 2 });
      yield* D.note('#readConfigForm > legend', L('Independentes', 'Independent'), L('Leitura e escrita são configuradas uma independente da outra.', 'Read and write are configured independently of each other.'), { kind: 'tip', point: false });
      D.clearNotes();
      yield* chooseDevice(D, 3, false);
      yield* chooseMeasure(D, 0);
      yield* inTag(D, '#writeReference');
      yield* typeField(D, '#writeReference', REF.speedW, v => { c.writeRef = v; }, { cps: 18 });
      yield* inTag(D, '#readCadence');
      yield* typeField(D, '#readReference', REF.speedR, v => { c.readRef = v; }, { cps: 18 });
      yield* typeField(D, '#readCadence', '600', v => { c.readCad = v; });
      yield* saveTag(D, 3);
      yield* D.click('#opcTagsModal .close');
      p.modal = null; D.s.hover = null;
      yield* D.wait(500);
    },
  },
];
