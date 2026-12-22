// The pages of the OPC manual besides the gateway (_shared/opc.js) and the tree
// (_shared/tree.js): the telemetry window of the tree (modal-device-link.html),
// Analyze > Treemap (analyze/status.html) and the telemetry analyzer.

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
const TREE_MODALS = { recursive: recursiveModal, link: p => linkModal(p) + backdrop };

// --- Analyze > Treemap and the analyzer ------------------------------------------------------

function serviceDropdown(p) {
  const name = p.service ? TJ('Telemetry') : T('Technique');
  const items = ['Vibration', 'Temperature', 'Telemetry', 'Electric', 'Ultrasound'];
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
    ['ÁREA A', 'SETOR A1', 'MÁQUINA 01', 'MOTOR', 'MOTOR', '-', REF.temp, '-', `<i class="fa-solid fa-circle color-status-stopped"></i>`, `<a href="#" class="nav-link link-analyzer" id="link-${REF.temp}"><i class="link-analyzer fa-solid fa-chart-line tx-16"></i></a>`],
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
${analyzerTitle([SITE, 'ÁREA A', 'SETOR A1', 'MÁQUINA 01', 'MOTOR'])}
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
    asideLeft: analyzerAsideLeft({ filtersOpen: true, tree: ftree({ t: ROOT, kids: TREE() }, { open: [ROOT, AREA_A, SEC_A1, MQ1], active: MOTOR1 }) }),
    overlays: analyzerRight(),
  });
}

const PAGES = { dashboard: pageDashboard, opc: pageOpc, tree: pageTree, treemap: pageTreemap, analyzer: pageAnalyzer };
