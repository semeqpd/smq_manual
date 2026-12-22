// The pages of the Devices manual, from portal_stream (main):
//   home; Devices > Dashboard (monitoring/dashboard/dashboard.html, the
//   charts of js/monitoring/dashboard and the grid window modal-grid.html);
//   Devices > Details (monitoring/details/details.html and the tabs that
//   js/monitoring/details builds).
// p is the page state.

const page = (o) => ({
  html: portalPage({ user: { ...USER, admin: false }, ...o }),
  path: o.path, title: o.title, bodyClass: o.modalOpen ? 'modal-open' : '',
});
const backdrop = '<div class="modal-backdrop fade show"></div>';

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
  return page({ content, path: '/', title: 'Semeq' });
}

// --- Devices > Details -------------------------------------------------------------------------

// pictures sent by the device (drawn here; the portal shows the photos)
const PHOTO = (() => {
  const svg = body => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#56616f"/><rect y="210" width="400" height="90" fill="#3f4853"/>${body}</svg>`);
  const motor = (x, y) => `<rect x="${x}" y="${y}" width="190" height="110" rx="14" fill="#2f6f9f"/>${[0, 1, 2, 3, 4, 5, 6].map(i => `<rect x="${x + 18 + i * 24}" y="${y + 8}" width="8" height="94" fill="#285f88"/>`).join('')}<rect x="${x + 190}" y="${y + 45}" width="50" height="20" fill="#9aa3ad"/><rect x="${x - 10}" y="${y + 110}" width="210" height="16" fill="#2a3138"/>`;
  return {
    installed: svg(motor(90, 90) + '<rect x="160" y="66" width="40" height="28" rx="4" fill="#e8eaed"/><circle cx="180" cy="80" r="6" fill="#2dbb5d"/>'),
    plate: svg('<rect x="70" y="50" width="260" height="170" rx="8" fill="#c9ccd1"/>' + [0, 1, 2, 3, 4, 5].map(i => `<rect x="92" y="${74 + i * 24}" width="${i % 2 ? 150 : 210}" height="10" fill="#7d838b"/>`).join('')),
    after: svg(motor(60, 90) + '<rect x="130" y="66" width="40" height="28" rx="4" fill="#e8eaed"/><circle cx="150" cy="80" r="6" fill="#2dbb5d"/><path d="M170 80 C 260 40 300 70 330 120" stroke="#e8eaed" stroke-width="3" fill="none" stroke-dasharray="6 6"/>'),
  };
})();
const PHOTOS = () => [['installed', TJ('Installed device')], ['plate', TJ('Equipment plate')], ['after', TJ('Equipment after installation')]];

// the device's dates (Plotly's date axis)
const MDATE = k => {
  const d = new Date(Date.UTC(2026, 10, 15 + k));
  const mon = LANG === 'pt' ? ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'][d.getUTCMonth()] : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getUTCMonth()];
  return LANG === 'pt' ? `${d.getUTCDate()} ${mon}` : `${mon} ${d.getUTCDate()}`;
};
function metricChart(values, color, yTitle, lo, hi, step) {
  const ticks = []; for (let v = lo; v <= hi + 1e-9; v += step) ticks.push({ v, t: String(Math.round(v)) });
  return plotLines({
    // monitoring.css: .chart is 160px high on screens up to 1536px wide
    w: 408, h: 160, fluid: true, x0: 0, x1: values.length - 1, y0: lo, y1: hi, xGrid: false, yGrid: false,
    m: { l: 66, r: 12, t: 20, b: 34 }, yTitle,
    xTicks: [1, 8, 15, 22].map(v => ({ v, t: [MDATE(v), ...(v === 1 ? ['2026'] : [])] })), yTicks: ticks,
    series: [{ pts: values.map((v, k) => [k, v]), color, width: 3, smooth: true, fill: true }],
  });
}
const stats = (vals, unit) => {
  const min = Math.min(...vals), max = Math.max(...vals), avg = vals.reduce((a, b) => a + b, 0) / vals.length;
  return [[min, TJ('Minimum')], [avg, TJ('Average')], [max, TJ('Maximum')]].map(([v, l]) => `<div class="stat-item"><div class="stat-value">${v.toFixed(1)}${unit}</div><div class="stat-label">${esc(l)}</div></div>`).join('');
};
function metricsSection(kind) {
  const cfg = kind === 'device'
    ? [['batteryChart', TJ('Battery Level'), METRICS.battery, '#28a745', `${TJ('Battery Level')} (%)`, '%', 40, 80, 20],
      ['signalChart', TJ('Signal Intensity'), METRICS.signal, '#dc3545', ` ${TJ('Signal Level')} (dBm)`, ' dBm', -76, -62, 7],
      ['transmissionChart', TJ('Transmission Time'), METRICS.time, '#17a2b8', `${TJ('Transmission Time')} (ms)`, ' ms', 1600, 2300, 350]]
    : [['transmissionsChart', TJ('Number Transmissions'), GW_METRICS.tx, '#007bff', `${TJ('Number Transmissions')} (un)`, ' un', 740, 940, 100],
      ['signalChart', TJ('Signal Intensity'), GW_METRICS.signal, '#dc3545', ` ${TJ('Signal Level')} (dBm)`, ' dBm', -66, -56, 5],
      ['deviceCountChart', TJ('Distinct Devices'), GW_METRICS.devices, '#ffc107', `${TJ('Transmitted Devices')} (un)`, ' un', 34, 40, 3]];
  return cfg.map(([id, title, vals, color, yt, unit, lo, hi, step]) => `
        <div class="chart-container" id="cc-${id}">
            <h5 class="mb-0 text-light fw-bold text-center">${esc(title)}</h5>
            <div id="${id}" class="chart">${metricChart(vals, color, yt, lo, hi, step)}</div>
            <div class="stats" id="${id}-stats">${stats(vals, unit)}</div>
        </div>`).join('');
}
function imagesSection(kind) {
  const items = kind === 'device' ? PHOTOS().map(([k, label]) => `
                                  <div class="">
                                   <span class="photo-label">${esc(label)}</span>
                                  <div class="photo-item d-flex rounded border" id="photo-${k}">
                                    <img src="${PHOTO[k]}" alt="${esc(label)}" class="photo-asset w-100 h-100">
                                    </div>
                                    </div>`).join('')
    : `<div class="photo-item"><i class="fas fa-image" style="font-size: 2rem; color: #ccc;"></i></div>`;
  return `
        <div class="d-flex flex-column location-photo p-3 ">
            <div class="photo-gallery d-flex flex-wrap">${items}
            </div>
        </div>`;
}
function paramsSection() {
  return PARAMS.map(q => `
        <div class="w-min-45">
            <label for="${q.id}">${esc(L(q.pt, q.en))} (${q.unit})</label>
            <div class="position-relative">
                <input type="text" class="form-control" name="${q.id}" id="${q.id}" value="${q.v}">
                <button class="position-absolute password-icon btn-new-template" id="info${q.id}"><i class="fa-solid fa-circle-info text-secondary" aria-hidden="true"></i></button>
            </div>
            <span class="invalid-field opacity-0">&nbsp;</span>
        </div>`).join('');
}
// the weekday of a date, as the portal writes it (pt-BR)
const weekday = d => new Date(d + 'T12:00:00Z').toLocaleDateString(LANG === 'pt' ? 'pt-BR' : 'en-US', { weekday: 'long', timeZone: 'UTC' });
function paramHistorySection() {
  const item = (d, n) => `
        <div class="param-history-item older rounded p-3 mb-2 shadow-sm" data-date="${d}">
            <div class="d-flex justify-content-between align-items-center">
                <div class="param-history-info">
                    <h6 class="mb-1 font-weight-bold">${weekday(d)}</h6>
                    <div class="param-history-meta">
                        <span class="mr-3"><i class="fas fa-calendar-alt mr-1"></i>${d}</span>
                        <span class="badge badge-primary">${n} ${n === 1 ? 'parameter changed' : 'parameters changed'}</span>
                    </div>
                </div>
            </div>
        </div>`;
  return `<div class="param-history-content mt-3 d-flex flex-wrap gap-10">${item('2026-09-02', 2)}${item('2025-06-17', 1)}</div>`;
}
function logsSection(p) {
  const items = LOG_DAYS.map(d => `
         <div class="log-item older rounded p-2 mr-2" data-date="${d}" id="log-${d}">
                    <div class="log-content w-100"><div class="log-info"><div class="log-details">
                                <h6>${weekday(d)}</h6>
                                <div class="log-meta"><span class="mr-3"><i class="fas fa-calendar-alt mr-1"></i>${d}</span></div>
                    </div></div></div>
                </div>`).join('');
  return `<div class="search-section" id="log-search">
                        <div class="d-flex mb-2">
                                 <div class="form-group mr-2 mb-0">
                                    <label class="form-label text-muted small mb-1"><i class="fas fa-search search-icon"></i> ${esc(TJ('Select a date'))}</label>
                                    <input type="date" class="form-control search-input" id="dateFilter">
                                </div>
                                <div class="form-group mb-0" style="min-width: 220px;">
                                    <label class="form-label text-muted small mb-1"><i class="fas fa-filter mr-1"></i> ${esc(TJ('Select a period'))}</label>
                                    ${select2('periodFilter', { options: [TJ('Today'), TJ('Yesterday'), TJ('This week'), TJ('This month')].map(t => ({ t })), placeholder: TJ('Select a period') }, { cls: 'form-control period-select' })}
                                </div>
                        </div>
                        <div class="row mt-2">
                            <div class="col-12">
                                <button class="btn btn-outline-secondary btn-sm mr-2" id="clearFilters"><i class="fas fa-times mr-1"></i>${esc(TJ('Clear Filters'))}</button>
                                <button class="btn btn-primary btn-sm" id="todayBtn"><i class="fas fa-calendar-day mr-1"></i>${esc(TJ('Today'))}</button>
                            </div>
                        </div>
                    </div><div class="logs-content mt-3 d-flex flex-wrap" id="logs-list">${items}</div>`;
}
function gwLogsSection() {
  return LOG_DAYS.slice(0, 4).map((d, i) => `
        <div class="row ml-3 mb-3 flex-column w-75" id="gwlog-${d}">
            <p class="log-date mb-1 font-weight-bold">${d}</p>
            <div class="d-flex gateway-log" data-date="${d}">
                <div class="log-item shadow p-2 rounded d-flex items-center" data-type="gateway_status" id="gws-${d}"><i class="fas fa-calendar-alt mr-2"></i><p class="mb-0">Status</p></div>
                <div class="log-item shadow p-2 rounded d-flex items-center${i === 2 ? ' disabled' : ''}" data-type="ble5_sensor"><i class="fas fa-signal mr-2"></i><p class="mb-0">BLE5 Sensor</p></div>
            </div>
        </div>`).join('');
}
function deviceHistorySection() {
  const entry = (date, time, status, cls, lines) => `
                        <div class="device-history-entry align-items-start mg-b-15">
                            <div class="text-right tx-color-03 tx-14 lh-2 pd-t-10"><span class="d-block">${date}</span>${time}</div>
                            <div class="device-history-axis pos-relative ht-100p"><span class="device-history-dot pos-absolute rounded-circle"></span></div>
                            <div class="pd-y-15 pd-x-20 mg-t-10 text-white border rounded lh-7">
                                <div class="badge ${cls} tx-12 pd-x-8 pd-y-5 mg-b-5">${status}</div>
                                ${lines.map(l => `<div>${esc(l)}</div>`).join('')}
                            </div>
                        </div>`;
  const ctx = [`${TJ('Site')}: ${SITE}`, `${TJ('Asset')}: ${DEVICE.loc.asset}`];
  return `<div class="d-flex flex-column">${entry('03/06/2024', '10:15', 'Linked', 'badge-success', [...ctx, `${TJ('User')}: ${USER.username}`, 'Linked at: 03/06/2024 10:15'])}${entry('28/05/2024', '14:02', 'Created', 'badge-primary', [`${TJ('User')}: ${USER.username}`, 'Created at: 28/05/2024 14:02'])}</div>`;
}

// generateTabsHtml: the tabs the device has, the first one open
function tabs(p, list) {
  const cur = p.tab || list[0][0];
  return `
        <div class="d-flex flex-column" id="detail-tabs">
            <ul class="nav nav-tabs" role="tablist">${list.map(([id, title, icon]) => `
        <li class="nav-item"><a class="nav-link${id === cur ? ' active' : ''}" data-toggle="tab" href="#${id}" id="tab-${id}" role="tab"><i class="${icon} me-2 mr-2"></i>${esc(title)}</a></li>`).join('')}
            </ul>
            <div class="tab-content">${list.map(([id, , , cls, sec, body]) => `
        <div class="tab-pane fade${id === cur ? ' show active' : ''}" id="${id}" role="tabpanel"><section id="${sec}" class="${cls}">${id === cur ? body() : ''}</section>${id === cur && id === 'parameters' ? `<p class="mb-3 mt-3 font-italic text-muted font-size-10" id="params-info"><i class="fas fa-info-circle"></i> ${esc(TJ('For detailed information, please refer to the product User Manual.'))}</p>` : ''}</div>`).join('')}
            </div>
        </div>`;
}

function deviceHtml(p) {
  const d = DEVICE;
  const info = [[TJ('Serial Number'), d.sn], ['Base', d.base], [TJ('Model'), d.model], [TJ('Type of Processing'), d.proc], [TJ('Manufacturing Date'), d.made], [TJ('Version'), d.version]];
  const loc = [[TJ('Corporation'), d.loc.corp], [TJ('Site'), d.loc.site], [TJ('Area'), d.loc.area], [TJ('Sector'), d.loc.sector], [TJ('Machine'), d.loc.machine], [TJ('Asset'), d.loc.asset]];
  const pair = (a, b) => `<div class="row">${[a, b].map(([l, v]) => `<div class="col"><label class="font-weight-bold">${esc(l)}:</label> <span>${esc(v)}</span></div>`).join('')}</div>`;
  return `
        <div class="d-flex justify-content-between device-header mb-3 w-100 p-3 rounded" id="dev-header">
            <div class="col-md-6" id="dev-info">
                <h4><i class="fa-solid fa-gears mr-2"></i>${esc(d.type)}</h4>
                <div class="device-info">${info.map(([l, v]) => `
                    <div class="mb-0 p-2 shadow-sm border rounded d-flex align-items-center"><strong class="font-weight-bold">${esc(l)}: </strong><span class="ml-1">${esc(v)}</span></div>`).join('')}
                </div>
            </div>
            <div class="device-location col-md-5 d-flex flex-column p-2 shadow-sm border rounded" id="dev-location">
                <h4 class="d-flex align-items-center"><i class="fa-solid fa-map-marker-alt mr-2"></i>${esc(TJ('Location'))}</h4>
                <div class="col-md-12">${pair(loc[0], loc[1])}${pair(loc[2], loc[3])}${pair(loc[4], loc[5])}</div>
            </div>
            <div class="d-flex col-md-1 flex-row-reverse">
                <div class="metric-card bg-transparent border-0" id="dev-status">
                    <div class="metric-status flex align-items-center ${d.online ? 'status-online' : 'status-offline'}"><i class="${d.online ? 'fas fa-circle' : 'fas fa-exclamation-circle'} mr-2"></i><span>${d.online ? 'ONLINE' : 'OFFLINE'}</span></div>
                    <div class="metric-value"><h1 class="font-weight-bold">${d.battery}%</h1></div>
                    <div class="metric-label"><h5 class="font-weight-normal">${esc(TJ('Battery'))}</h5></div>
                </div>
            </div>
        </div>${tabs(p, [
    ['metrics', TJ('Metrics'), 'fas fa-chart-line', 'metrics-container', 'metrics-section', () => metricsSection('device')],
    ['location', TJ('Images'), 'fas fa-image', 'location-container', 'location-section', () => imagesSection('device')],
    ['parameters', TJ('Parameters'), 'fas fa-cogs', 'params-container', 'params-section', paramsSection],
    ['param-history', TJ('Parameter History'), 'fas fa-history', 'param-history-container', 'param-history-section', paramHistorySection],
    ['logs', 'Logs', 'fas fa-list', 'logs-container', 'log-section', () => logsSection(p)],
    ['device-history', 'Device History', 'fas fa-history', 'device-history-container', 'device-history-section', deviceHistorySection],
  ])}`;
}

function gatewayHtml(p) {
  const g = GATEWAY;
  return `
        <div class="d-flex justify-content-between device-header mb-3 w-100 p-3 rounded" id="dev-header">
            <div class="col-md-8" id="dev-info">
                <h4><i class="fa-solid fa-wifi mr-2"></i>${esc(g.part)}</h4>
                <div class="device-info">
                    <p class="m-0 p-2 font-weight-bold shadow-sm border rounded">${esc(TJ('Serial Number'))} ${g.sn}</p>
                    <p class="m-0 p-2 font-weight-bold shadow-sm border rounded">${esc(TJ('Version'))} ${g.version}</p>
                    <p class="m-0 p-2 font-weight-bold shadow-sm border rounded">${esc(TJ('Manufacturing Date'))} ${g.made}</p>
                </div>
            </div>
            <div class="device-location p-2 shadow-sm" id="dev-location">
                <h4><i class="fa-solid fa-map-marker-alt mr-2"></i>${esc(TJ('Location'))}</h4>
                <p class="mb-0 font-weight-bold">${esc(TJ('Corporation'))}: ${CORP}</p>
                <hr />
                <p class="mb-0 font-weight-bold">${esc(TJ('Site'))}: ${SITE}</p>
            </div>
        </div>${tabs(p, [
    ['metrics', TJ('Metrics'), 'fas fa-chart-line', 'metrics-container', 'metrics-section', () => metricsSection('gateway')],
    ['location', TJ('Images'), 'fas fa-image', 'location-container', 'location-section', () => imagesSection('gateway')],
    ['logs', 'Logs', 'fas fa-list', 'logs-container', 'log-section', gwLogsSection],
  ])}`;
}

// the window of a log (modals.js): a device's day, or a gateway's status
function logModal(p) {
  const m = p.logModal;
  let title, body;
  if (m.kind === 'device') {
    const entries = [['21:41:07', 52, -74, 31.2], ['18:12:44', 53, -72, 30.8], ['14:40:02', 53, -73, 32.5]];
    title = `${TJ('Log Details')} - ${m.date}`;
    body = `<p class="font-weight-bold">logs: ${entries.length}</p><hr><div class="logs-container">${entries.map(([t, b, s, c]) => `
        <div class="log-entry mb-3 p-3 border rounded w-100 d-flex flex-column">
            <div class="d-flex justify-content-center align-items-center"><div class="d-flex align-items-center font-weight-bold"><span>${esc(TJ('Log Date'))}: </span><span>${m.date} ${t}</span></div></div>
            <div class="d-flex flex-1 justify-content-around rounded border shadow-sm p-2">${[['battery', b], ['signal', s], ['temperature', c]].map(([k, v]) => `<div class="d-flex flex-column align-items-center"><span class="font-weight-bold">${k}</span><span>${v}</span></div>`).join('')}</div>
        </div>`).join('')}</div>`;
  } else {
    const entries = [['22:00:00', 'online', 38], ['21:00:00', 'online', 38], ['20:00:00', 'online', 37]];
    title = 'Log Details - GATEWAY STATUS';
    body = `<p class="font-weight-bold">Total Log Entries: 24</p><hr><div class="logs-container">${entries.map(([t, st, n]) => `
        <div class="log-gateway-entry mb-3 p-3 border rounded">${[['date', `${m.date} ${t}`], ['status', st], ['devices', n]].map(([k, v]) => `<p class="d-flex align-items-center"><span class="font-weight-bold">${k}</span>: <span>${v}</span></p>`).join('')}</div>`).join('')}</div>`;
  }
  return `
        <div class="modal fade show" id="logDetailsModal" tabindex="-1" role="dialog" style="display: block; padding-right: 0px;">
            <div class="modal-dialog modal-xl" role="document">
                <div class="modal-content">
                    <div class="modal-header"><h5 class="modal-title">${esc(title)}</h5><button type="button" class="close" data-dismiss="modal" aria-label="Close"><span aria-hidden="true">&times;</span></button></div>
                    <div class="modal-body modal-log overflow-auto">${body}</div>
                    <div class="modal-footer"><button type="button" class="btn btn-secondary" data-dismiss="modal" id="log-close">${esc(TJ('Close'))}</button></div>
                </div>
            </div>
        </div>`;
}
function imageModal(p) {
  const [k, label] = PHOTOS().find(x => x[0] === p.image);
  return `
    <div id="modal-detail-image" class="modal fade show" tabindex="-1" role="dialog" style="display: block; padding-right: 0px;">
        <div class="modal-dialog modal-dialog-centered modal-lg">
            <div class="modal-content">
                <div class="modal-header"><h5 class="modal-title" id="modal-title-image">${esc(label)}</h5><button type="button" class="close" data-dismiss="modal" aria-label="Close" id="img-close"><span aria-hidden="true">&times;</span></button></div>
                <div class="modal-body"><div class="container-fluid content-modal-image"><img id="image-modal" class="img-fluid" src="${PHOTO[k]}" alt="${esc(label)}"></div></div>
            </div>
        </div>
    </div>`;
}

function pageDetails(p) {
  let result;
  if (p.loadingDev) {
    result = `
        <div class="loading d-flex flex-column empty-state">
            <div class="d-flex align-items-center"><h4 class="mr-2 mb-0">${esc(TJ('Loading device information'))}...</h4><i class="fas fa-spinner fa-spin "></i></div>
        </div>`;
  } else if (p.found) {
    result = p.kind === 'gateway' ? gatewayHtml(p) : deviceHtml(p);
  } else {
    result = `
         <div class="no-device" id="no-device">
          <div class="d-flex flex-row align-items-center"><h4 class="mb-0">${esc(T('Search for a device'))}</h4><i class="fas fa-search ml-2"></i></div>
          <p>${esc(T('Enter the device serial number to view its complete information.'))}</p>
        </div>`;
  }
  const kindLabel = p.kind === 'gateway' ? T('Gateway') : T('Device');
  const content = `
<div class="container-fluid px-0 d-flex flex-column">
  <form class=" d-flex flex-row align-items-center" id="details-form">
        <div class="form-group w-25">
            <label for="serial-number">${esc(T('Serial Number'))}</label>
            <div class="input-group" id="sn-group">
              <input class="form-control form-control-sm" name="serial-number" id="serial-number" type="text" value="${esc(p.sn || '')}"${p.loadingDev || p.fromGrid ? ' disabled' : ''}>
              <div class="input-group-append${p.dd ? ' show' : ''}">
                <button id="button-select-device" class="btn btn-primary dropdown-toggle tx-13" type="button" aria-expanded="${!!p.dd}">${esc(kindLabel)}</button>
                <div id="dropdown-select-device" class="dropdown-menu dropdown-menu-right tx-13${p.dd ? ' show' : ''}" style="${p.dd ? 'position: absolute; right: 0; top: 100%;' : ''}">
                  <a class="dropdown-item" href="#" data-key="device" id="dd-device">${esc(T('Device'))}</a>
                  <a class="dropdown-item" href="#" data-key="gateway" id="dd-gateway">${esc(T('Gateway'))}</a>
                </div>
              </div>
            </div>
        </div>
    </form>
    <div class="d-flex flex-column " id="deviceResult">${result}
    </div>
</div>`;
  const m = p.logModal ? logModal(p) : p.image ? imageModal(p) : '';
  return page({
    content, overlays: m ? m + backdrop : '', modalOpen: !!m, module: 'devices', page: 'monitoring-details',
    path: `/monitoring/details/${asideQ(p)}`, title: T('Details'),
    asideApp: appAside('Monitoring', 'devices', 'monitoring-details', asideOpts(p)), asideLeft: asideFilters(),
  });
}
