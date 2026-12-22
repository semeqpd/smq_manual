// The pages of the Admin manual (administration/templates/administration and
// js/administration of the portal). p is the page state.

const adPage = (item, o) => page({ module: 'admin', page: item, asideApp: appAside('Admin', 'admin', item, { onlyActive: false }), ...o });

// --- SMTP Config (smtp/config.html, smtp/config.js) ----------------------------------------------
const SMTP_STATE = () => ({ v: { backend: 0, status: 0, security: 1 }, f: { host: '', port: '587', username: '', password: '', timeout: '10', from_email: '', from_name: '' }, open: null, hi: null, tested: false, test: null, to: '', sent: false, toast: null, stored: false });
function pageSmtp(p) {
  const f = p.f;
  const content = `
<div class="col-xx-6 col-xl-8 col-lg-10 col-12">
  <h4 class="mt-3">${esc(T('SMTP Config'))}</h4>
  <p class="tx-12 text-muted mb-3" id="smtp-lead">${esc(T('Outgoing e-mail server used by the Portal. Changes take effect on the next message, without restarting.'))}</p>
  <form id="form-smtp-config" class="p-2">
    <div class="row">${field('col-xl-4 col-lg-6 col-12', 'backend', T('Mode'), formSelect('backend', natW(p, 'backend', [T('SMTP'), T('Console (log only)')])))}${field('col-xl-4 col-lg-6 col-12', 'status', T('Status'), formSelect('status', natW(p, 'status', [T('Enabled'), T('Disabled')])))}
    </div>
    <fieldset class="fieldset-left p-3 mb-4" id="smtp-fields"${p.v.backend ? ' style="display:none"' : ''}>
      <legend class="text-sm-left pl-2 pr-2 font-weight-bold m-0 tx-14">${esc(T('Server'))}</legend>
      <div class="row">${field('col-xl-6 col-lg-6 col-12', 'host', T('Host') + '*', textIn('host', f.host, { ph: 'smtp.exemplo.com' }))}${field('col-xl-3 col-lg-3 col-6', 'port', T('Port') + '*', textIn('port', f.port, { type: 'number' }))}${field('col-xl-3 col-lg-3 col-6', 'security', T('Security'), formSelect('security', natW(p, 'security', [T('None'), T('STARTTLS'), T('SSL/TLS')])))}${field('col-xl-4 col-lg-6 col-12', 'username', T('Username'), textIn('username', f.username))}${field('col-xl-4 col-lg-6 col-12', 'password', T('Password'), textIn('password', f.password, { type: 'password' }), `<small class="text-muted tx-11" id="password-hint">${p.stored ? esc(TJ('A password is stored. Leave it blank to keep it.')) : ''}</small>`)}${field('col-xl-4 col-lg-6 col-12', 'timeout', T('Timeout (s)'), textIn('timeout', f.timeout, { type: 'number' }))}
      </div>
    </fieldset>
    <fieldset class="fieldset-left p-3 mb-4" id="smtp-sender">
      <legend class="text-sm-left pl-2 pr-2 font-weight-bold m-0 tx-14">${esc(T('Sender'))}</legend>
      <div class="row">${field('col-xl-6 col-lg-6 col-12', 'from_email', T('From email') + '*', textIn('from_email', f.from_email, { type: 'text' }))}${field('col-xl-6 col-lg-6 col-12', 'from_name', T('From name'), textIn('from_name', f.from_name))}
      </div>
    </fieldset>
    <div class="d-flex align-items-center flex-wrap">
      <button type="button" class="btn btn-success mr-2" id="save-smtp-config">${esc(T('Save'))}</button>
      <button type="button" class="btn btn-outline-primary mr-3" id="open-test-email">${esc(T('Send test email'))}</button>
      <span id="last-test-info" class="tx-12 ${p.tested ? 'text-success' : 'text-muted'}">${p.tested ? `${esc(TJ('Last test succeeded on'))} ${L('15/12/2026, 09:32:18', '12/15/2026, 9:32:18 AM')}` : esc(TJ('Never tested.'))}</span>
    </div>
  </form>
</div>`;
  const test = p.test ? `
<div class="modal fade show" id="modal-test-email" tabindex="-1" role="dialog" style="display:block">
  <div class="modal-dialog modal-dialog-centered" role="document"><div class="modal-content">
    <div class="modal-header"><h6 class="modal-title">${esc(T('Send test email'))}</h6><button type="button" class="close" aria-label="Close" id="test-x"><span aria-hidden="true">&times;</span></button></div>
    <div class="modal-body">
      <p class="tx-12 text-muted" id="test-lead">${esc(T('The message is sent using the values currently on the screen, even if they were not saved yet.'))}</p>
      <div class="field" id="fd-recipient"><label for="test-recipient">${esc(T('Recipient'))}*</label>${textIn('test-recipient', p.to)}</div>
      <div id="test-result" class="mt-3 tx-12 ${p.sent ? 'text-success' : 'd-none'}">${p.sent ? esc(TJ('Test message sent successfully.')) : ''}</div>
    </div>
    <div class="modal-footer"><button type="button" class="btn btn-secondary" id="test-close">${esc(T('Close'))}</button><button type="button" class="btn btn-primary" id="send-test-email">${esc(T('Send'))}</button></div>
  </div></div>
</div><div class="modal-backdrop fade show"></div>` : '';
  const tst = p.toast === 'saved' ? toast(TJ('Success'), TJ('Email settings saved.'), 'bg-success') : p.toast === 'sent' ? toast(TJ('Success'), TJ('Test message sent successfully.'), 'bg-success') : '';
  return adPage('admin-smtp-config', { content, overlays: test + tst, modalOpen: !!p.test, path: '/administration/smtp-config', title: T('SMTP Config') });
}

// --- Application Logs and Migration Logs: the same form ------------------------------------------
function pageLogs(p) {
  const mig = p.kind === 'migration', title = mig ? 'Migration Logs' : 'Application Logs';
  const content = `
<div id="content">
  <h4 class="mt-3 mb-3">${esc(T(title))}</h4>
  <form id="form-log-period" class="d-inline-block">
    <fieldset id="period-fieldset" class="fieldset-left p-3">
      <legend class="px-2 font-weight-bold tx-14 tx-uppercase">${esc(T('Select Period'))}</legend>
      <div class="d-flex align-items-end">
        <div class="mr-2" id="fd-start"><label for="start-date">${esc(T('Start Date'))}</label><input id="start-date" type="date" class="form-control" value="${p.start}"></div>
        <div class="mr-3" id="fd-end"><label for="end-date">${esc(T('End Date'))}</label><input id="end-date" type="date" class="form-control" value="${p.end}"></div>
        <button id="request-btn" type="button" class="btn btn-success"${p.busy ? ' disabled' : ''}>${esc(T('Request'))}</button>
      </div>
    </fieldset>
  </form>
</div>`;
  return adPage(mig ? 'admin-migration-logs' : 'admin-application-logs', { content, download: p.download, path: mig ? '/administration/migration-logs' : '/administration/application-logs', title: T(title) });
}

// --- Gateway Config: provisioning (gateway/config.html, gateway/config.js) -----------------------
const GW_STATE = () => ({ v: { plant: 0, network_type: 0, security: 0 }, f: { network: '', pass: '', search: '' }, incl: false, open: null, hi: null, hist: false, files: 2, toast: null });
const small = t => `<small class="text-muted tx-11">${esc(T(t))}</small>`;
function pageGwConfig(p) {
  const set = (t, id, inner) => `
    <fieldset class="fieldset-left p-3 mb-4" id="${id}"><legend class="text-sm-left pl-2 pr-2 font-weight-bold m-0 tx-14">${esc(T(t))}</legend><div class="row">${inner}</div></fieldset>`;
  const c = 'col-xl-4 col-lg-6 col-12';
  const content = `
<div class="col-xx-6 col-xl-8 col-lg-10 col-12">
  <h4 class="mt-3">${esc(T('Gateway Provisioning'))}</h4>
  <p class="tx-12 text-muted mb-3" id="gw-lead">${esc(T('Generates the configuration archive to be uploaded to the gateway, containing a config.json file with the parameters below, the ca.crt certificate of this portal and the certificate the gateway uses to identify itself. The gateway applies these parameters on its own the moment the file is loaded. Fields left blank are not written to the file, and the gateway keeps its current value for them.'))}</p>
  <form id="form-gateway-config" class="p-2">${set('Implantation', 'gw-impl', field(c, 'plant', T('Plant'), formSelect('plant', natW(p, 'plant', [T('Select a plant'), SITE, SITE2])), small('Plant the gateway belongs to. Its identifier is what goes into the file.')))}${set('Network', 'gw-net',
    field(c, 'network', T('Network'), textIn('network', p.f.network), small('Name of the internet connection used by the gateway.')) +
    field(c, 'network_type', T('Type'), formSelect('network_type', natW(p, 'network_type', [T('Primary'), T('Secondary'), T('Extra')])), small('How the gateway ranks this connection.')) +
    field(c, 'network_pass', T('Password'), textIn('network_pass', p.f.pass, { type: 'password', dis: !p.incl }), `
      <div class="custom-control custom-checkbox mt-2" id="fd-include"><input type="checkbox" class="custom-control-input" id="include_pass"${p.incl ? ' checked' : ''}><label class="custom-control-label tx-12" for="include_pass" id="include-label">${esc(T('Include the password in the file'))}</label></div>`))}${set('Sending', 'gw-send',
    field(c, 'security', T('Protocol'), formSelect('security', natW(p, 'security', ['https://', 'http://'])), small('Protocol used in front of the address.')) +
    field(c, 'dns', T('DNS'), textIn('dns', HOST), small('Domain or IP the gateway uses to reach the portal, with no protocol or slashes.')))}
    <div class="d-flex align-items-center flex-wrap">
      <button type="button" class="btn btn-success mr-2" id="download-gateway-config">${esc(T('Generate file'))}</button>
      <button type="button" class="btn btn-outline-secondary" id="open-gateway-history">${esc(T('History'))}</button>
    </div>
  </form>
</div>`;
  const all = ARCHIVES.slice(3 - p.files), q = p.f.search;
  const rows = all.filter(a => a[0].includes(q));
  const hist = p.hist ? `
<div class="modal fade show" id="modal-gateway-history" tabindex="-1" role="dialog" style="display:block">
  <div class="modal-dialog modal-lg modal-dialog-centered" role="document"><div class="modal-content">
    <div class="modal-header"><h5 class="modal-title">${esc(T('History'))}</h5><button type="button" class="close" aria-label="Close" id="hist-close"><span aria-hidden="true">&times;</span></button></div>
    <div class="modal-body d-flex flex-column" style="height: 60vh;">
      <p class="tx-12 text-muted mb-3">${esc(T('Every archive generated on this screen, newest first. Click one to download it again.'))}</p>
      <div class="field mb-3" id="fd-hsearch"><label for="history-search">${esc(T('Search'))}</label><input id="history-search" class="form-control" type="search" autocomplete="off" placeholder="${esc(T('File name, e.g. config-v3.tar'))}" value="${esc(q)}"/></div>
      <div class="flex-grow-1" style="overflow-y: auto; min-height: 0;">
        <table class="table table-sm tx-12 mb-0" id="hist-table"><thead><tr><th>${esc(T('File'))}</th><th>${esc(T('Generated at'))}</th><th class="text-right">${esc(T('Size'))}</th><th class="text-right">${esc(T('Download'))}</th></tr></thead>
        <tbody>${rows.map((a, i) => `<tr><td>${a[0]}</td><td>${L(a[1], a[2])}</td><td class="text-right">${a[3]}</td><td class="text-right"><button type="button" class="btn btn-sm btn-outline-primary tx-11" id="hist-dl-${i}">${esc(TJ('Download'))}</button></td></tr>`).join('')}</tbody></table>
      </div>
      <div class="d-flex align-items-center flex-wrap pt-3"><span class="tx-11 text-muted" id="history-status">${rows.length} / ${rows.length}</span></div>
    </div>
  </div></div>
</div><div class="modal-backdrop fade show"></div>` : '';
  const tst = p.toast ? toast(TJ('Success'), `${TJ('Configuration file generated.')} config-v3.tar`, 'bg-success') : '';
  return adPage('admin-gateway-config', { content, overlays: hist + tst, modalOpen: p.hist, download: p.download, path: '/administration/gateway/config', title: T('Gateway Provisioning') });
}

// --- Gateway Access Lists (gateway/access-lists.html, gateway/access-lists.js) --------------------
const ACC_STATE = () => ({ v: { gateway: 0 }, open: null, hi: null, busy: false, lists: null, add: { whitelist: null, blacklist: null }, ask: false, toast: null });
function accList(p, key, label) {
  const l = p.lists[key], a = p.add[key];
  const w = { options: a ? [{ t: a.typed, v: a.typed }] : [], placeholder: T('Sensor id'), open: !!(a && a.open), search: a?.typed, hi: 0 };
  let s2 = select2(`add-${key}`, w);
  // the typed number shows in the search field of the open list
  if (a?.open) s2 = s2.replace('role="searchbox">', `role="searchbox" value="${esc(a.typed)}" id="add-field">`);
  if (a?.open && !a.typed) s2 = s2.replace(/<ul class="select2-results__options"[^>]*>.*?<\/ul>/, `<ul class="select2-results__options" role="tree"><li role="alert" class="select2-results__option select2-results__message">${esc(TJ('Type the sensor number.'))}</li></ul>`);
  return `
  <div class="col-xl-6 col-12 mb-4"><fieldset class="fieldset-left p-3" id="acc-${key}">
    <legend class="text-sm-left pl-2 pr-2 font-weight-bold m-0 tx-14">${esc(T(label))}</legend>
    <div class="d-flex align-items-center mb-3" id="addrow-${key}"><div style="flex:1 1 auto;min-width:0">${s2}</div><button class="btn btn-primary ml-2 text-nowrap sensor-add-btn" type="button" id="addbtn-${key}">${esc(T('Add'))}</button></div>
    <div class="table-responsive"><table class="table table-sm table-hover mb-0"><thead><tr><th>${esc(T('Sensor'))}</th><th class="text-right wd-20p">${esc(T('Actions'))}</th></tr></thead>
      <tbody>${l.map((s, i) => `<tr id="row-${key}-${i}"><td>${s}</td><td class="text-right"><button type="button" class="btn btn-sm btn-outline-danger" id="rm-${key}-${i}"><i class="fa-solid fa-trash"></i></button></td></tr>`).join('')}</tbody></table></div>
    <p class="tx-12 text-muted mt-2 mb-0" id="st-${key}">${l.length ? `${l.length} ${esc(TJ('sensor(s) on this list.'))}` : esc(TJ('This list is empty on the gateway.'))}</p>
  </fieldset></div>`;
}
function pageAccess(p) {
  const content = `
<div class="col-xx-6 col-xl-8 col-lg-10 col-12">
  <h4 class="mt-3">${esc(T('Gateway Access Lists'))}</h4>
  <p class="tx-12 text-muted mb-3" id="acc-lead">${esc(T('Reads the sensors a gateway is configured with. The white list holds the sensors it collects, the black list the ones it ignores. The gateway has to be online to answer, and the search waits up to 10 seconds for it.'))}</p>
  <form id="form-sensors" class="p-2"><div class="row align-items-end">${field('col-xl-5 col-lg-6 col-12', 'gateway', T('Gateway') + '*', formSelect('gateway', natW(p, 'gateway', [T('Select...'), `${GW_ID} — ${SITE}`, `0001 — ${SITE}`], { disabled: p.busy })))}
    <div class="col-xl-3 col-lg-3 col-12 mb-4"><button id="search-sensors" class="btn btn-primary wd-100p" type="submit"${p.busy ? ' disabled' : ''}>${esc(T('Search'))}</button></div>
  </div></form>${p.busy ? `
  <div id="sensors-loading" class="text-center p-4"><div class="spinner-border text-primary" role="status"></div><p class="tx-12 text-muted mt-2 mb-2">${esc(T('Waiting for the gateway answer...'))}</p><button id="cancel-sensors" class="btn btn-sm btn-secondary" type="button">${esc(T('Cancel'))}</button></div>` : ''}${p.lists ? `
  <div id="sensors-result" class="p-2">
    <div class="row">${accList(p, 'whitelist', 'White list')}${accList(p, 'blacklist', 'Black list')}</div>
    <div class="d-flex align-items-center justify-content-end border-top pt-3" id="reboot-row">
      <p class="tx-12 text-muted mb-0 mr-3">${esc(T('Restarting takes about 2 minutes, and the gateway stays offline until it is back.'))}</p>
      <button id="reboot-gateway" class="btn btn-outline-danger text-nowrap" type="button"${p.busy ? ' disabled' : ''}><i class="fa-solid fa-power-off mr-1"></i> ${esc(T('Reboot gateway'))}</button>
    </div>
  </div>` : ''}
</div>`;
  const over = (p.ask ? choiceModal(`${esc(TJ('Reboot the gateway'))} ${GW_ID}?`) : '') + (p.toast === 'saved' ? toast(TJ('Success'), TJ('List updated on the gateway.'), 'bg-success') : p.toast === 'reboot' ? toast(TJ('Success'), TJ('Reboot sent. The gateway takes about 2 minutes to come back.'), 'bg-success') : '');
  return adPage('admin-gateway-access-lists', { content, overlays: over, modalOpen: p.ask, path: '/administration/gateway/access-lists', title: T('Gateway Access Lists') });
}

// --- Mobile Config (mobile-config/index.html, init.js) --------------------------------------------
// a picture that looks like a QR code and holds nothing (the real one carries the access of the portal)
function qrPicture(seed) {
  const N = 57, on = [];
  let r = seed;
  const rnd = () => { r = (r * 16807) % 2147483647; return r / 2147483647; };
  const finder = (x, y, fx, fy) => { const dx = x - fx, dy = y - fy; if (dx < -1 || dy < -1 || dx > 7 || dy > 7) return null; const m = Math.max(Math.abs(dx - 3), Math.abs(dy - 3)); return m === 3 || m <= 1; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const v = rnd() < 0.48;
    const f = finder(x, y, 0, 0) ?? finder(x, y, N - 7, 0) ?? finder(x, y, 0, N - 7);
    if (f ?? v) on.push(`M${x} ${y}h1v1h-1z`);
  }
  return `<svg id="config-qr-code" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${N} ${N}" width="368" height="368" shape-rendering="crispEdges" style="display:block"><path d="${on.join('')}" fill="#000"/></svg>`;
}
function pageMobile(p) {
  const content = `
<div id="content">
  <div class="d-flex justify-content-between align-items-center mt-3 mb-3"><h4 class="mb-0">${esc(T('Mobile QR Code'))}</h4></div>
  <div class="card wd-800"><div class="card-body p-4"><div class="d-flex flex-column flex-md-row justify-content-between">
    <div class="d-flex flex-column justify-content-between mt-3 mb-md-0 ht-250">
      <div><h5 class="font-weight-bold mb-4">${esc(T('Current Configuration'))}</h5>
        <div class="mb-3" id="mb-host"><small class="text-muted text-uppercase d-block mb-1">${esc(T('Host'))}</small><span id="config-host" class="font-weight-bold">${HOST}</span></div>
        <div id="mb-issued"><small class="text-muted text-uppercase d-block mb-1">${esc(T('Issued At'))}</small><span id="config-issued-at">${p.issued}</span></div>
      </div>
      <div><button id="update-config-btn" type="button" class="btn btn-md btn-primary"${p.busy ? ' disabled' : ''}><i class="fa fa-refresh"></i> ${esc(T('Update Config'))}</button></div>
    </div>
    <div class="text-center"><div id="qr-code-container" class="d-inline-block border rounded p-3 bg-white">${qrPicture(p.seed)}</div>
      <small class="text-muted d-block mt-3" id="qr-hint">${esc(T('Scan this QR Code using the mobile application.'))}</small></div>
  </div></div></div>
</div>`;
  return adPage('admin-mobile-config', { content, path: '/administration/mobile-config', title: T('Mobile Config') });
}

// --- Queue Diagnosis (queue-diagnosis/index.html, render.js) ---------------------------------------
function pageQueues(p) {
  const head = [['queue', 'Queue', 3, 1], ['description', 'Description', 1, 1], ['under-retry-count', 'Under Retry Count', 3, 1], ['fail-count', 'Failed Message Count', 3, 1], ['action', 'Action', 2, 0]];
  const rows = [['processing', TJ('Processing'), T('Queue responsible to sending raw measures for processing'), 0, 2], ['pre_analysis', TJ('Pre-Analysis'), T('Queue reponsible for pre analysis identification'), 0, 0]];
  const content = `
<div id="content"><h4 class="mt-3 mb-3">${esc(T('Queue Diagnosis'))}</h4>
  <div id="cards-container" class="mg-t-20 mx-4 mx-wd-1000">
    <div id="card-list-header" class="row w-100 mb-3">${head.map(([id, t, w, s]) => `<span id="header-${id}" class="list-header-span airport-card-text-color col-${w}">${esc(T(t))}${s ? ' <i class="sort-icon"></i>' : ''}</span>`).join('')}</div>
    <ul id="cards-list" class="row list-unstyled">${rows.map(([id, t, , a, b]) => `<li class="airport-card shadow row w-100 mx-1" id="q-${id}"><span class="col-3 card-column airport-card-text-color" id="q-${id}-name">${esc(t)}</span><span class="col-1 card-column airport-card-text-color"><span class="fa-solid fa-circle-question ml-2" id="q-${id}-d"></span></span><span class="col-3 card-column airport-card-text-color" id="q-${id}-r">${a}</span><span class="col-3 card-column airport-card-text-color" id="q-${id}-f">${b}</span><div class="col-2 card-column airport-card-text-color"><button type="button" class="fa-solid fa-file-export card-icon card-btn pointer mg-r-10 border-0 bg-transparent p-0 text-reset" id="q-${id}-x"></button></div></li>`).join('')}</ul>
  </div>
</div>`;
  // the browser's own tooltip (title)
  const tip = p.tip ? `<div data-anchor="#q-${p.tip}-d" data-place="top" style="z-index:3000;background:#2b2d31;color:#e8eaed;border:1px solid #6b6f78;border-radius:4px;padding:4px 8px;font-size:12px;white-space:nowrap" id="q-tip">${esc(rows.find(r => r[0] === p.tip)[2])}</div>` : '';
  return adPage('admin-queue-diagnosis', { content, overlays: tip, download: p.download, path: '/administration/queue-diagnosis', title: T('Queue Diagnosis') });
}

const PAGES = { smtp: pageSmtp, logs: pageLogs, gwConfig: pageGwConfig, access: pageAccess, mobile: pageMobile, queues: pageQueues };
