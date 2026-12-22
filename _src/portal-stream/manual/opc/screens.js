// The pages of the OPC manual, from portal_stream (main):
//   home; Devices > OPC Gateway (monitoring/opc.html and the modals its
//   scripts build); PdM Plan > Tree (implantation/create.html, the tree's
//   context menu, modal-recursive.html, modal-device-link.html); Analyze >
//   Treemap (analyze/status.html) and the telemetry analyzer.
// p is the page state.

const page = (o) => ({
  html: portalPage({ user: { ...USER, admin: false }, ...o }),
  path: o.path, title: o.title, bodyClass: o.modalOpen ? 'modal-open' : '',
});

const DOT = { 0: 'bg-success', 1: 'bg-danger', 5: 'bg-warning', null: 'bg-secondary' };
const dotClass = st => DOT[st] ?? DOT.null;

// --- home --------------------------------------------------------------------------------------

function pageHome(p) {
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
  return page({ content, path: '/', title: 'Semeq', page: p.sub });
}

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
const backdrop = '<div class="modal-backdrop fade show"></div>';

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
                    <p class="mb-0 font-weight-bold ">${esc(TJ('Site'))}: ${SITE_NAME}</p>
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

const badge = (r, w, big = false) => {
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
                        ${badge(i.r, i.w)}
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

function tagsModal(p) {
  const status = st => ({ 0: 'All Ok', 5: 'Pending', null: 'Not Configured' }[st] ?? 'Not Configured');
  const lis = p.tags.map(t => `
            <li class="list-group-item d-flex justify-content-between align-items-center" id="tg-${tagId(t.tag)}">
                <div class="d-flex col align-items-center justify-content-between">
                    <span>${esc(t.tag)}</span>
                    <div class="col-2 d-flex pd-0 justify-content-end" id="tgb-${tagId(t.tag)}">
                        ${badge(t.r, t.w)}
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
  const header = `<div id="tagAccess">${badge(c.r, c.w, true)}</div>`;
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
  const modalHtml = m === 'config' ? configModal(p) : m === 'list' ? listModal(p) : m === 'tags' ? tagsModal(p) : m === 'tag' ? tagModal(p) : m === 'devices' ? devicesModal(p) : '';
  const overlays = (modalHtml ? modalHtml + backdrop : '') + opcToast(p.toast);
  return page({
    content, overlays, modalOpen: !!m, module: 'devices', page: 'monitoring-opc',
    path: `/monitoring/opc/${asideQ(p)}`, title: T('Gateway OPC'),
    asideApp: appAside('Monitoring', 'devices', 'monitoring-opc', asideOpts(p)), asideLeft: asideFilters(),
  });
}

// --- PdM Plan > Tree ---------------------------------------------------------------------------

// fancytree (skin-win8, connectors) as it draws the plant; open: titles of
// the expanded nodes; active: the title of the active node
function fancyTree(p) {
  const node = (n, level, last) => {
    const kids = n.kids || [];
    const folder = level < 5;
    const open = folder && p.open.includes(n.t);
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

// the context menu of the tree (createTree.js), for an asset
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

function recursiveModal(p) {
  const list = p.linked.map((d, i) => `<div class="d-flex"><button type="button" class="btn-device-list-recursive list-group-item list-group-item-action" id="lk-${i}">${esc(d)}</button><button type="button" class="btn-remove tx-10 btn-remove-rec-link" title="${esc(TJ('Unlinked'))}"><i class="fa-solid fa-x"></i></button></div>`).join('');
  return `
<div class="modal fade show" id="modal-recursive" tabindex="-1" role="dialog" style="display: block;">
    <div class="modal-dialog modal-dialog-centered" role="document">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title" id="modal-recursive-title">${esc(p.active)}</h5>
                <button type="button" class="close" data-dismiss="modal" aria-label="Close"><span aria-hidden="true">&times;</span></button>
            </div>
            <div class="modal-body">
                <section>
                    <div class="row">
                        <div id="devices-recursive" class="col-md-12">
                            <div class="list-container pd-5">
                                <span class="d-flex justify-content-center pd-5">${esc(T('Linked Devices'))}</span>
                                <div id="device-list-recursive" class="list-group">${list}</div>
                            </div>
                            <div class="d-flex justify-content-end">
                                <button id="add-recursive" class="btn btn-success mg-t-10 ht-36">${esc(T('Link Device'))}</button>
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    </div>
</div>`;
}

function linkModal(p) {
  const l = p.link, found = l.found;
  const tl = (id, label, input, col = 4) => `
    <div class="col-md-${col} mg-b-10">
        <label for="${id}">${esc(TJ(label))}</label>
        ${input}
    </div>`;
  const sel = (id, v, open) => nativeSelect(id, { options: v.options, value: v.value, open: open === id, hi: l.hi });
  const inp = (id, v = '', type = 'text') => `<input id="${id}" type="${type}" class="form-control" value="${esc(v)}">`;
  const details = found ? `
<div class="divider-text tx-normal">${esc(TJ('Telemetry'))}</div>
<div class="row mg-b-10" id="tl-form">${tl('tl-type', 'Type', sel('tl-type', { options: TL_TYPES(), value: l.type }, l.open))}${tl('tl-cls', 'Classification', sel('tl-cls', { options: TL_CLS(), value: l.cls }, l.open))}${tl('tl-cadence', 'Cadence', sel('tl-cadence', { options: TL_CAD(), value: l.cad }, l.open))}${tl('tl-name', 'Name', inp('tl-name', l.name))}${tl('tl-unit', 'Unit', inp('tl-unit', l.unit))}${tl('tl-sensitivity', 'Sensitivity', inp('tl-sensitivity', l.sens, 'number'))}${tl('tl-description', 'Description', inp('tl-description', l.desc), 12)}${tl('tl-red-bottom', 'Red Bottom', inp('tl-red-bottom', l.lim[0], 'number'), 6)}${tl('tl-yellow-bottom', 'Yellow Bottom', inp('tl-yellow-bottom', l.lim[1], 'number'), 6)}${tl('tl-yellow-top', 'Yellow Top', inp('tl-yellow-top', l.lim[2], 'number'), 6)}${tl('tl-red-top', 'Red Top', inp('tl-red-top', l.lim[3], 'number'), 6)}
</div>` : `
                                    <div class="device-details">
                                        <p class="tx-20 text-center">${esc(TJ('Please, input the serial number to create a device'))}</p>
                                        <p class="tx-70 text-center"><i class="fa-solid fa-pen-to-square"></i></p>
                                    </div>`;
  const techs = found ? select2('services', { options: [{ t: TJ('Telemetry').toUpperCase(), sel: true }] }, { multiple: true }) : select2('services', { options: [] }, { multiple: true });
  return `
<div id="modal-device-link" class="modal fade show" tabindex="-1" role="dialog" style="display: block;">
    <div class="modal-dialog modal-dialog-centered modal-xl">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title" id="modal-device-link-title">${esc(l.title || TJ('Link Device'))}</h5>
                <button type="button" class="close" data-dismiss="modal" aria-label="Close"><span aria-hidden="true">&times;</span></button>
            </div>
            <div class="modal-body">
                <div class="container-fluid">
                    <form id="device-form" class="row">
                        <div id="req-device-fields" class="col-lg-6">
                            <div class="row mg-b-10">
                                <div class="col-lg-6">
                                    <label for="serial-number">${esc(T('Serial Number'))}</label>
                                    <div class="d-flex">
                                        <input type="text" class="form-control" name="serial_number" id="serial-number" value="${esc(l.sn || '')}"${found ? ' disabled' : ''}>
                                        <button type="button" id="btn-search-sn" tabindex="-1"><i class="fa-solid fa-search"></i></button>
                                    </div>
                                </div>
                                <div class="col-lg-6">
                                    <label for="device-type">${esc(T('Device Type'))}</label>
                                    <input type="text" class="form-control" name="device_type" id="device-type" value="${found ? 'TELEMETRY TAG' : ''}" disabled>
                                </div>
                            </div>
                            <div class="row mg-b-10">
                                <div class="col-md-12" id="services-col">
                                    <label for="services">${esc(T('Technique'))}</label>
                                    ${techs}
                                </div>
                            </div>
                        </div>
                        <div class="col-lg-6">
                            <div id="detail-container">
                                <div class="mg-10">${details}
                                </div>
                            </div>
                            <div class="d-flex justify-content-end mg-t-10">
                                <button id="open-device-params" class="btn btn-primary m-right-10">${esc(T('Params'))}</button>
                                <button type="submit" id="submit-device" class="btn btn-success">${esc(T('Save'))}</button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    </div>
</div>`;
}
// the choices of the telemetry form, in the order the server gives them
// (TelemetryParam.TYPES / CLASSIFICATIONS; the cadences of minutes, then days)
const TL_TYPES = () => ['Float', 'String', 'Integer', 'Boolean', 'Edge'].map(t => T(t));
const TL_CLS = () => ['Security', 'Quality', 'Performance', 'Cost', 'Setup', 'Cleaning'].map(t => T(t));
const TL_CAD = () => ['Every 10 minutes', 'Hourly', 'Daily', 'Weekly', 'Monthly'].map(t => T(t));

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
  if (p.modal === 'recursive') overlays += recursiveModal(p) + backdrop;
  if (p.modal === 'link') overlays += linkModal(p) + backdrop;
  overlays += opcToast(p.toast);
  return page({
    content, overlays, modalOpen: !!p.modal, module: 'pdm', page: 'implantation-create',
    path: `/implantation/create${asideQ(p)}`, title: T('Tree'),
    asideApp: appAside('Pdm Plan', 'pdm', 'implantation-create', asideOpts(p)),
  });
}

// --- Analyze > Treemap and the analyzer ------------------------------------------------------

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

// the treemap of the plant (Plotly treemap), drawn by hand: assets as boxes
function treemapSvg(w, h) {
  const boxes = [
    { t: 'ÁREA A', x: 0, y: 0, w: 0.42, h: 1, c: '#085E00' },
    { t: 'ÁREA B', x: 0.42, y: 0, w: 0.58, h: 0.62, c: '#085E00' },
    { t: 'ÁREA C', x: 0.42, y: 0.62, w: 0.58, h: 0.38, c: '#085E00' },
  ];
  let s = svgOpen(w, h);
  s += `<rect x="1" y="1" width="${w - 2}" height="24" fill="#2b3b5a"/>` + svgText(8, 13, SITE, { anchor: 'start', size: 12 });
  for (const b of boxes) {
    const x = b.x * w + 2, y = 28 + b.y * (h - 30), bw = b.w * w - 4, bh = b.h * (h - 30) - 4;
    s += `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" fill="${b.c}" stroke="${PLOT.bg}" stroke-width="2"/>`;
    s += svgText(x + 8, y + 14, b.t, { anchor: 'start', size: 13 });
  }
  return s + '</svg>';
}

function pageTreemap(p) {
  const rows = p.service ? [
    ['ÁREA B', 'SETOR B1', 'MÁQUINA 07', L('MOTOR', 'MOTOR'), 'MOTOR 01', '-', REF.temp, '-', `<i class="fa-solid fa-circle color-status-stopped"></i>`, `<a href="#" class="nav-link link-analyzer" id="link-${REF.temp}"><i class="link-analyzer fa-solid fa-chart-line tx-16"></i></a>`],
    ['ÁREA A', 'SETOR A1', 'MÁQUINA 02', L('BOMBA', 'PUMP'), 'BOMBA', '2026-12-15 08:00', 'maquina02_pressao', '4.2', `<i class="fa-solid fa-circle color-status-normal"></i>`, `<a href="#" class="nav-link link-analyzer"><i class="link-analyzer fa-solid fa-chart-line tx-16"></i></a>`],
  ] : [];
  const cols = ['Area', 'Sector', 'Machine', 'Asset Type', 'Asset', 'Date', 'Device', 'Value', 'Status', 'Analyzer'].map(t => ({ t: TJ(t) }));
  const charts = p.service ? `
<div id="content-indicator" class="row row-xs row-md pd-0 treemap-fullscreen-container">
    <div class="col col-12 col-sm-12 col-md-2 col-lg-2 col-sidebar">
        <div id="chart-status" class="mw-100 monitor-chart bd position-relative">${plotDonut({ w: 200, h: 300, values: [1, 1], colors: ['#085E00', '#5e6a85'], labels: [TJ('Normal'), TJ('Stopped')], hole: 0.6 })}</div>
    </div>
    <div class="col col-12 col-sm-12 col-md-10 col-lg-10 col-treemap">
        <div id="treemap" class="mw-100 monitor-chart bd position-relative treemap-chart">${treemapSvg(1000, 300)}</div>
    </div>
</div>` : '';
  const content = `${charts}
<div class="row row-xs row-md mg-t-10">
    <div class="col col-12 col-md-12 col-lg-12" id="grid-col">${dtTable('grid-monitor', cols, rows, { cls: 'table table-sm table-bordered table-hover tx-12 tx-center wd-100p-f' })}
    </div>
</div>`;
  return page({
    content, module: 'analyze', page: 'analyze-status', navRight: serviceDropdown(p),
    path: `/analyze/status/${p.service ? 3 : 1}${asideQ(p)}`, title: T('Treemap'),
    asideApp: appAside('Analyze', 'analyze', 'analyze-status', asideOpts(p)),
  });
}

function pageAnalyzer(p) {
  // hourly readings of the tag (°C), from 08:00 to 17:00, every 10 minutes
  const pts = [];
  for (let k = 0; k <= 54; k++) {
    const x = 8 + k / 6;
    pts.push([x, 61 + 4 * Math.sin(k / 5) + 1.6 * Math.sin(k * 1.7) + (k > 30 ? (k - 30) * 0.12 : 0)]);
  }
  const shown = p.points ?? pts.length;
  const xTicks = [8, 10, 12, 14, 16].map(v => ({ v, t: k(v) }));
  function k(v) { return v === 8 ? [`${String(v).padStart(2, '0')}:00`, LANG === 'pt' ? '15 de dez. de 2026' : 'Dec 15, 2026'] : `${v}:00`; }
  const chart = plotLines({
    w: 1000, h: 450, x0: 8, x1: 17, y0: 50, y1: 75, xTicks,
    yTicks: [50, 55, 60, 65, 70, 75].map(v => ({ v, t: String(v) })),
    series: [{ pts: pts.slice(0, shown), color: '#1E90FF', markers: true, r: 2.5, width: 1.5 }],
    hover: p.hoverPt != null ? { x: pts[p.hoverPt][0], y: pts[p.hoverPt][1], t: `${pts[p.hoverPt][1].toFixed(1)} °C`, color: '#1E90FF' } : null,
  });
  // the timeline of the last 24 hours (hours from 15/12 00:00): the tag reads from 08:00
  const tl = timelineSvg({
    x0: -7, x1: 17.2, ticks: [[-6, '18:00'], [0, '00:00'], [6, '06:00'], [12, '12:00']].map(([v, t]) => ({ v, t })),
    ev: { measures: pts.slice(0, shown).map(q => q[0]) },
  });
  const content = `
${analyzerTitle([SITE, 'ÁREA B', 'SETOR B1', 'MÁQUINA 07', 'MOTOR 01'])}
${timelineRow({ service: 3, svg: tl })}
<div id="container-telemetry">
    <div class="row row-xxs">
        <div class="col col-sm-12 col-12 col-md-2 col-lg-2 pd-x-5-f">
            <div id="checkbox-left" class="pos-relative ht-450">
                <div class="custom-control custom-checkbox"><input type="checkbox" class="custom-control-input" id="telemetry-left-1" checked><label class="custom-control-label" for="telemetry-left-1" id="lbl-tag">${esc(REF.temp)} (°C)</label></div>
            </div>
        </div>
        <div class="col col-12 col-md-8 col-lg-8">
            <div id="chart-telemetry" class="mw-100 pos-relative ht-450">${chart}</div>
        </div>
        <div class="col col-sm-12 col-12 col-md-2 col-lg-2 pd-x-5-f">
            <div id="checkbox-right" class="pos-relative ht-450"></div>
        </div>
    </div>
    <div id="row-control-telemetry" class="row row-xxs">
        <div class="col col-4 col-sm-4 col-lg-4 d-flex justify-content-start">
            <div class="custom-control custom-checkbox"><input type="checkbox" class="custom-control-input" id="telemetry-left-all" checked><label class="custom-control-label" for="telemetry-left-all">${esc(T('Select All'))}</label></div>
        </div>
        <div class="col col-4 col-sm-4 col-lg-4 d-flex justify-content-center">
            <div class="custom-control custom-checkbox"><input type="checkbox" class="custom-control-input" id="telemetry-limits"><label class="custom-control-label" for="telemetry-limits">${esc(T('Limits'))}</label></div>
        </div>
        <div class="col col-4 col-sm-4 col-lg-4 d-flex justify-content-end">
            <div class="custom-control custom-checkbox"><input type="checkbox" class="custom-control-input" id="telemetry-right-all"><label class="custom-control-label" for="telemetry-right-all">${esc(T('Select All'))}</label></div>
        </div>
    </div>
</div>`;
  return page({
    content, module: 'analyze', page: 'analyzer', navRight: serviceDropdown({ service: 3 }),
    path: '/analyze/3', title: T('Analyzer'),
    asideApp: appAside('Analyze', 'analyze', 'analyzer', { onlyActive: false }),
    asideLeft: analyzerAsideLeft({ filtersOpen: true, tree: ftree({ t: SITE, kids: TREE }, { open: [SITE, 'ÁREA B', 'SETOR B1', 'MÁQUINA 07'], active: 'MOTOR 01' }) }),
    overlays: analyzerRight(),
  });
}
