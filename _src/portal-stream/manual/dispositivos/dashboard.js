// Devices > Dashboard, shared by the manuals that open it (Devices, and OPC,
// whose way in goes through it): the plant's numbers (made up), the page
// (monitoring/dashboard/dashboard.html, the charts of js/monitoring/dashboard)
// and the grid window (modal-grid.html). Loaded after data.js (USER, CORP,
// SITE) and before screens.js (page()).

const ON = '#085E00', OFF = '#990000';
const pct = (a, b) => (b ? (a / b) * 100 : 0);
const num = v => (LANG === 'pt' ? String(v).replace('.', ',') : String(v));

// --- the dashboard of the plant ---------------------------------------------------------------

// devices: 144 in the plant, 122 transmitting in the last 24 hours
const DEV = { total: 144, on: 122, off: 22 };
// why the 22 stopped devices stopped; link and disabled assets apart
const DIAG = { battery: 6, gateway: 3, signal: 5, defect: 1, no_history: 2, unknown: 5, link: 4, asset_off: 3 };
// the last 6 months (month, transmitting, stopped)
const DEV_HIST = [['07/26', 118, 26], ['08/26', 120, 24], ['09/26', 121, 23], ['10/26', 119, 25], ['11/26', 123, 21], ['12/26', 122, 22]];
// gateways: 6, one stopped
const GWS = { total: 6, on: 5, off: 1 };
// transmissions of the last 24 hours: gateway, distinct devices, average signal (%)
const GW_TX = [['0000', 38, 72], ['0001', 31, 65], ['0002', 27, 58], ['0003', 19, 61], ['0004', 7, 44]];
const GW_HIST = [['07/26', 5, 1], ['08/26', 5, 1], ['09/26', 6, 0], ['10/26', 5, 1], ['11/26', 5, 1], ['12/26', 5, 1]];

// the stopped devices (Device Availability > Stopped), 22 rows
const STOPPED = (() => {
  const where = [
    ['ÁREA A', 'SETOR A1', 'MÁQUINA 02', 'A', 'MOTOR'],
    ['ÁREA A', 'SETOR A1', 'MÁQUINA 02', 'A', 'BOMBA'],
    ['ÁREA A', 'SETOR A2', 'MÁQUINA 04', 'B', 'MOTOR'],
    ['ÁREA B', 'SETOR B1', 'MÁQUINA 07', 'A', 'MOTOR 01'],
    ['ÁREA B', 'SETOR B1', 'MÁQUINA 07', 'A', 'REDUTOR 01'],
    ['ÁREA B', 'SETOR B2', 'MÁQUINA 14', 'B', 'MOTOR'],
    ['ÁREA C', 'SETOR C1', 'MÁQUINA 11', 'C', 'MOTOR'],
    ['ÁREA C', 'SETOR C1', 'MÁQUINA 12', 'C', 'REDUTOR'],
  ];
  const diag = [].concat(...Object.entries({ battery: 6, gateway: 3, signal: 5, defect: 1, no_history: 2, unknown: 5 }).map(([k, n]) => Array(n).fill(k)));
  const types = ['AXON HD', 'AXON HD', 'NANO TEMP', 'AXON HD'];
  const days = ['2026-12-13 22:41', '2026-12-13 18:05', '2026-12-12 09:30', '2026-12-11 14:12', '2026-12-10 07:55', '2026-12-09 16:20'];
  return diag.map((d, i) => {
    const w = where[(i * 3) % where.length];
    return {
      area: w[0], sector: w[1], machine: w[2], crit: w[3], asset: w[4],
      point: i % 2 ? 'P2 - MOTOR LOA' : 'P1 - MOTOR LA', sn: String(i + 1).padStart(5, '0'),
      diag: d, version: i % 3 ? '4.2.1' : '4.1.0', type: types[i % types.length],
      gw: GW_TX[i % GW_TX.length][0], last: d === 'no_history' ? '-' : days[i % days.length],
    };
  });
})();

// --- Devices > Dashboard -----------------------------------------------------------------------

// the aside's filters (common/filters.html, filled by js/filters/userFilters.js):
// the corporation, the plants (several) and Search
function dashFilters(p) {
  const corp = select2('filter_corp', { options: [{ t: CORP, sel: true }], placeholder: TJ('All corporations') }, { cls: 'custom-select custom-select-sm custom-select-lg ht-base' });
  const site = select2('filter_site', { options: [{ t: SITE, sel: true }, { t: `${CORP} - PLANTA DEMO` }], placeholder: TJ('All sites') }, { multiple: true, cls: 'custom-select custom-select-sm custom-select-lg ht-base' })
    .replace('select2-selection--multiple"', 'select2-selection--multiple max-ht-130 scroll-thin"')
    .replace('select2-container--default"', 'select2-container--default select2-multiple-tags-wrap"');
  return `
    <form id="user-select-filters" name="user-select-filters" class="mx-wd-100p">
      <li class="mg-t-5-f mx-wd-100" id="li-corp">${corp}</li>
      <li class="mg-t-5-f mx-wd-100" id="li-site">${site}</li>
    </form>
    <li class="nav-item mg-t-5-f mx-wd-100p">
      <button id="apply-user-filters" type="button" class="btn btn-primary wd-100p btn-filter">${esc(T('Search'))}</button>
    </li>`;
}

// Device / Gateway Availability: Plotly's pie with a hole, the share
// transmitting in the middle; hover k: the label of slice k
function gauge(id, on, off, hoverK) {
  const total = on + off, labels = [TJ('Transmitting'), TJ('Stopped')];
  const per = Math.round(pct(on, total));
  const hover = hoverK == null ? null
    : { k: hoverK, t: `${labels[hoverK]}: ${[on, off][hoverK]} (${num(pct([on, off][hoverK], total).toFixed(1))}%)` };
  return plotDonut({
    w: 380, h: 300, fluid: true, id: id + '-svg', values: [on, off], colors: [ON, OFF], labels, hole: 0.7,
    center: [{ t: `${per}%`, size: 26, dy: -10 }, { t: TJ('Transmitting'), size: 16, dy: 22 }], hover,
  });
}

// the history of the last 6 months: transmitting and stopped, by month
function historyChart(id, rows, yTitle, top, step) {
  const ticks = []; for (let v = 0; v <= top; v += step) ticks.push({ v, t: String(v) });
  return plotLines({
    w: 400, h: 300, fluid: true, id, x0: -0.3, x1: rows.length - 0.7, y0: 0, y1: top, xGrid: false, yGrid: false,
    m: { l: 60, r: 10, t: 30, b: 62 }, yTitle,
    xTicks: rows.map((r, i) => ({ v: i, t: r[0] })), yTicks: ticks,
    series: [
      { pts: rows.map((r, i) => [i, r[1]]), color: ON, markers: true, width: 2 },
      { pts: rows.map((r, i) => [i, r[2]]), color: OFF, markers: true, width: 2 },
    ],
    legend: [{ name: TJ('Transmitting'), color: ON, marker: true }, { name: TJ('Stopped'), color: OFF, marker: true }],
  });
}

// Device Diagnosis (renderDeviceDiagnosis): the stopped ones by cause, in a
// red fieldset; links and disabled assets apart
const DIAG_ITEMS = () => [
  ['battery', TJ('Battery'), 'fa-battery-half'], ['gateway', TJ('Gateway'), 'fa-wifi'], ['signal', TJ('Signal'), 'fa-signal'],
  ['defect', TJ('Log Alert'), 'fa-exclamation-triangle'], ['no_history', TJ('Never Transmitted'), 'fa-tower-broadcast'], ['unknown', TJ('Unknown'), 'fa-question-circle'],
];
const DIAG_APART = () => [['link', TJ('Link'), 'fa-chain-broken'], ['asset_off', TJ('Disabled Asset'), 'fa-ban']];
function diagnosis(p) {
  const item = ([key, label, icon]) => `
                <div class="diagnosis-item gap-10${DIAG[key] ? '' : ' no-click'}${p.hoverDiag === key ? ' sim-hover' : ''}" data-key="${key}" id="diag-${key}">
                    <span><i class="fa ${icon} flex-shrink-0"></i> ${esc(label)}</span>
                    <span class="fw-bold flex-shrink-0 text-nowrap">${DIAG[key]}</span>
                </div>`;
  return `
<fieldset class="form-fieldset border-danger mb-2 w-100 p-0" id="diag-unavailable"><legend class="text-center text-danger">${DEV.off} (${num((100 - pct(DEV.on, DEV.total)).toFixed(1))}%)</legend><div class="diagnosis-grid op-8">${DIAG_ITEMS().map(item).join('')}</div></fieldset><div class="diagnosis-grid op-8" id="diag-apart">${DIAG_APART().map(item).join('')}</div>`;
}

// Transmission Activity: distinct devices by gateway (bars) and the average
// signal (line, right axis)
function transmissionsChart() {
  return plotBarLine({
    w: 400, h: 300, fluid: true, id: 'tx-svg', cats: GW_TX.map(g => g[0]),
    bars: { values: GW_TX.map(g => g[1]), color: '#1f77b4' }, line: { values: GW_TX.map(g => g[2]), color: '#ff5e00' },
    y1: 42, y2: 100, y1Ticks: [0, 10, 20, 30, 40], y2Ticks: [0, 20, 40, 60, 80, 100],
    y1Title: TJ('Devices Quantity'), y2Title: `${TJ('Average Signal Strength')} (%)`,
  });
}

function pageDashboard(p) {
  const h = p.hover || {};
  const content = `
<section class="no-data d-flex justify-content-center align-items-center ht-xs-150 d-none">${esc(T('No data to show'))}</section>
<div class="container-fluid px-0">
  <div class="dashboard-card-devices mb-4 p-2 rounded-3 shadow-sm bg-dark-blue" id="sec-devices">
    <div class="row g-4 justify-content-around">
      <div class="col-12 col-md-4 p-0 d-flex flex-column align-items-center" id="card-dev-gauge">
        <h5 class="mb-0 fw-bold text-center">${esc(T('Device Availability'))}</h5>
        <small class="text-secondary d-block text-center mb-2">${esc(T('Last 24 hours'))}</small>
        <div class="donut-card w-100">
          <div id="device-gauge-chart" class="w-100 ht-300 mg-0 cursor-pointer">${gauge('device-gauge', DEV.on, DEV.off, h.chart === 'dev' ? h.k : null)}</div>
        </div>
      </div>
      <div class="col-12 col-md-4 d-flex flex-column align-items-center" id="card-diagnosis">
        <div class="diagnosis-card-wrapper w-100 h-100 d-flex flex-column align-items-center">
          <h5 class="mb-0 fw-bold text-center">${esc(T('Device Diagnosis'))}</h5>
          <small class="text-secondary d-block text-center mb-2">${esc(T('Last 24 hours'))}</small>
          <div class="w-100" id="diagnosis-container">${diagnosis(p)}</div>
        </div>
      </div>
      <div class="col-12 col-md-4 d-flex flex-column align-items-center" id="device-history-card">
        <h5 class="mb-0 fw-bold text-center" id="device-history-title">${esc(TJ('History Device Availability'))}</h5>
        <small class="text-secondary d-block text-center mb-2" id="device-history-subtitle">${esc(TJ('Last 6 months'))}</small>
        <div class="style-plot w-100">
          <div id="device-history-chart" class="w-100 ht-300 pd-0 mg-0 cursor-pointer">${historyChart('dev-hist-svg', DEV_HIST, TJ('Devices'), 140, 20)}</div>
        </div>
      </div>
    </div>
  </div>
</div>
<div class="container-fluid px-0">
  <div class="dashboard-card-gateways mb-4 p-4 rounded-3 shadow-sm bg-dark-blue" id="sec-gateways">
    <div class="row g-4 justify-content-around">
      <div class="col-12 col-md-4 p-0 d-flex flex-column align-items-center" id="gateway-gauge-div">
        <h5 class="mb-0 fw-bold text-center">${esc(T('Gateway Availability'))}</h5>
        <small class="text-secondary d-block text-center mb-2">${esc(T('Last 24 hours'))}</small>
        <div class="donut-card w-100">
          <div id="gateway-gauge-chart" class="w-100 ht-300 mg-0 cursor-pointer">${gauge('gateway-gauge', GWS.on, GWS.off, h.chart === 'gw' ? h.k : null)}</div>
        </div>
      </div>
      <div class="col-12 d-flex flex-column align-items-center transmission-gateway-bar col-md-4" id="card-tx">
        <div class="transmissions-card-wrapper w-100 h-100 d-flex flex-column align-items-center">
          <h5 class="mb-0 fw-bold text-center">${esc(T('Transmission Activity'))}</h5>
          <small class="text-secondary d-block text-center mb-2">${esc(T('Last transmission'))}</small>
          <div class="style-plot w-100">
            <div class="transmissions-chart ht-300 pd-0 mg-0" id="gateway-transmissions-chart">${transmissionsChart()}</div>
          </div>
        </div>
      </div>
      <div class="col-12 col-md-4 d-flex flex-column align-items-center" id="gateway-history-card">
        <h5 class="mb-0 fw-bold text-center">${esc(T('History Gateway Availability'))}</h5>
        <small class="text-secondary d-block text-center mb-2">${esc(T('Last 6 months'))}</small>
        <div class="style-plot w-100">
          <div id="history-gateway-chart" class="w-100 ht-300 pd-0 mg-0">${historyChart('gw-hist-svg', GW_HIST, TJ('Gateways'), 7, 1)}</div>
        </div>
      </div>
    </div>
  </div>
</div>`;
  const overlays = p.grid ? gridModal(p) + backdrop : '';
  return page({
    content, overlays, modalOpen: !!p.grid, module: 'devices', page: 'monitoring-dashboard',
    path: `/monitoring/dashboard/${asideQ(p)}`, title: T('Dashboard'),
    asideApp: appAside('Monitoring', 'devices', 'monitoring-dashboard', asideOpts(p)), asideLeft: asideFilters(dashFilters(p)),
  });
}

// --- the grid window (modal-grid.html, js/monitoring/dashboard/grid) ----------------------------

const DIAG_TEXT = k => ({ battery: TJ('Battery'), gateway: TJ('Gateway'), signal: TJ('Signal'), defect: TJ('Log Alert'), no_history: TJ('Never Transmitted'), unknown: TJ('Unknown') }[k]);

// the filters of the grid (dashboard/filters.html); the plant's ones are hidden
// in the view of one plant, the gateway's ones are for the link diagnosis
function gridFilters(p) {
  const f = (key, label, w) => `
    <div class="form-group col-md-4" id="gf-${key}">
        <label class="d-block">${esc(T(label))}</label>
        ${select2('gsel-' + key, w || { options: [] }, { multiple: true, cls: 'w-100 pd-5 filter-select' })}
    </div>`;
  const diag = { options: [...new Set(STOPPED.map(r => r.diag))].map(k => ({ t: DIAG_TEXT(k), sel: true })) };
  return `
<div class="row">
    <div class="form-group col-md-6 d-none"><label class="d-block">${esc(T('Corporation'))}</label></div>
    <div class="form-group col-md-6 d-none"><label class="d-block">${esc(T('Site'))}</label></div>${f('area', 'Area')}${f('sector', 'Sector')}${f('machine', 'Machine')}${f('criticality', 'Criticality')}${f('asset', 'Asset')}${f('serial_number', 'Serial Number')}${f('diagnosis', 'Diagnosis', diag)}
</div>
<div class="row d-flex justify-content-end align-items-center mg-0">
    <button id="btn-clear-filter" class="btn btn-xs btn-outline-secondary mg-l-15">${esc(T('Clear Filters'))}</button>
</div>`;
}

function gridModal(p) {
  const cols = ['Area', 'Sector', 'Machine', 'Criticality', 'Asset', 'Point Description', 'Serial Number', 'Diagnosis', 'Device Version', 'Device Type', 'Gateway', 'Last Transmission', 'Detail'].map(t => ({ t: TJ(t) }));
  const q = (p.searchGo || '').trim();                     // DataTables search: return true (Enter)
  const rows = STOPPED.filter(r => !q || r.sn.includes(q)).map((r, i) => [r.area, r.sector, r.machine, r.crit, r.asset, r.point, r.sn, esc(DIAG_TEXT(r.diag)), r.version, r.type, r.gw, r.last,
    `<i class="fa fa-bars nav-link link-goto pointer fa-solid" id="goto-${r.sn}" aria-hidden="true"></i>`]);
  let table = dtTable('grid-to-export', cols, rows, { dom: 'tip', cls: 'table table-bordered text-uppercase w-100 tx-12 table-sm table-hover' });
  const t = DT_LANG[LANG];
  const toolbar = `<div class="dt-toolbar d-flex gap-2 align-items-center justify-content-between"><div class="dt-buttons btn-group flex-wrap"><button class="btn btn-secondary buttons-excel buttons-html5" tabindex="0" type="button" id="btn-export"><span>${esc(TJ('Export'))}</span></button></div><div id="grid-to-export_filter" class="dataTables_filter"><label>${esc(t.search)}<input type="search" class="form-control form-control-sm" id="grid-search" value="${esc(p.search || '')}"></label></div></div>`;
  table = table.replace('<div id="grid-to-export_wrapper" class="dataTables_wrapper dt-bootstrap4 no-footer">', '<div id="grid-to-export_wrapper" class="dataTables_wrapper dt-bootstrap4 no-footer">' + toolbar)
    .replace('<div class="row"><div class="col-sm-12"><table', '<div class="row"><div class="col-sm-12"><div class="dataTables_scroll"><div class="dataTables_scrollBody" style="position: relative; overflow: auto; max-height: 50vh;" id="grid-scroll"><table')
    .replace('</table></div></div>', '</table></div></div></div></div>');
  const open = !!p.filtersOpen;
  return `
<div class="modal fade show" id="modal-grid" tabindex="-1" style="display: block; padding-right: 0px;">
  <div class="modal-dialog modal-90p">
    <div class="modal-content">
      <div class="modal-header">
        <h5 class="modal-grid-title align-items-center d-flex">${esc(TJ('Device Availability'))}</h5>
        <button type="button" class="close" data-dismiss="modal" aria-label="Close"><span aria-hidden="true">&times;</span></button>
      </div>
      <div class="modal-body content overflow-auto pd-10" id="grid-body">
        <div class="grid-content">
<fieldset id="filter-fieldset" class="accordion accordion--border form-fieldset w-100 p-0 bg-transparent d-flex flex-column mg-t-15">
  <legend class="mb-0">
    <button class="accordion__toggle py-2 px-1 btn btn-link d-flex align-items-center gap-2" type="button" id="filters-toggle" aria-expanded="${open}">
      <i class="fa-solid fa-sliders accordion__icon-prefix"></i>
      <span>${esc(T('Filters'))}</span>
      <i class="fa-solid fa-chevron-down accordion__chevron"></i>
    </button>
  </legend>
  <div id="monitoring-grid-filters" class="collapse${open ? ' show' : ''}"><div class="filter-accordion__body">${gridFilters(p)}</div></div>
</fieldset>
            <div class="dynamic-data-layout d-flex h-100 overflow-hidden">
              <div class="dynamic-data-table d-flex overflow-hidden w-100">${table}</div>
            </div>
        </div>
      </div>
      <div class="modal-footer"></div>
    </div>
  </div>
</div>`;
}

