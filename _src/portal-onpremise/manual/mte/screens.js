// The pages of the MTE manual besides the ones of Management (_shared/mte.js) and the tree
// (_shared/tree.js): the window of the MTE collector, its Setups and Limits, and the
// Treemap and the Analyzer with the electric technique.

const mteIn = (id, v, extra = '') => `<input id="${id}" type="text" class="form-control" value="${esc(String(v))}"${extra}>`;
const fgi = (cls, label, inner, id = '') => `<div class="${cls}"${id ? ` id="${id}"` : ''}><label class="d-block">${esc(label)}</label>${inner}</div>`;

// the device (modal-device-link.html; device_link/content.js electric): the MTE collector
function DEV_MODAL(p) {
  const body = `<form id="device-form" class="row">
    <div id="req-device-fields" class="col-lg-6">
      <div class="row">${fgi('col-6 form-group', T('Serial Number'), mteIn('serial-number', MTE_DEV.sn, ' disabled'))}${fgi('col-6 form-group', T('Device Type'), mteIn('device-type', MTE_DEV.type, ' disabled'))}</div>
      <div class="row">${fgi('col-6 form-group', T('Technique'), select2('services', { options: [{ t: L('ELÉTRICA', 'ELECTRIC'), sel: true }] }, { multiple: true }), 'dv-tech')}${fgi('col-6 form-group', T('Subtechnique'), `<select id="subservice" class="custom-select ht-base"><option>${esc(T('MTE Static AC'))}</option></select>`, 'dv-sub')}</div>
      <div class="row">${fgi('col-6 form-group', T('Device image'), fileIn('device-image', T('Choose file')))}${fgi('col-6 form-group', T('Device Base'), '<select id="device-base" class="custom-select"><option></option></select>')}</div>
      <div class="row" id="point-desc-div">${fgi('col-6 form-group', T('Point Description'), mteIn('point-description', MTE_DEV.point))}</div>
      <div class="custom-control custom-checkbox mg-b-10"><input id="custom-point" type="checkbox" class="custom-control-input" checked><label class="custom-control-label" for="custom-point">${esc(T('Custom Description'))}</label></div>
      <label>${esc(T('Records'))}</label><div class="bd rounded pd-5 tx-11" id="dv-records"><span class="badge badge-secondary mg-r-5">${esc(TJ('Linked by'))}</span>${esc(USER.fullName)} - 2026-12-15 09:20:14</div>
    </div>
    <div id="detail-container" class="col-lg-6"><div class="row" id="dv-electric">
      <div class="col-12">${divider(TJ('Electric').toUpperCase())}</div>
      ${fgi('col-4 mg-b-10', TJ('Current'), mteIn('current', '120'))}${fgi('col-4 mg-b-10', TJ('Voltage'), mteIn('voltage', '380'))}${fgi('col-4 mg-b-10', TJ('Cos φ (Fi)'), mteIn('power-factor', num('0.85')))}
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
  const lim = name => `<div class="col-4 border-right" id="lim-${name.toLowerCase()}"><label class="d-flex justify-content-center">${name}</label>${divider(TJ('Yellow'))}<div class="row">${fgi('col-md-6 mg-b-10', TJ('Bottom'), mteIn(`yb-${name}`, ''))}${fgi('col-md-6 mg-b-10', TJ('Top'), mteIn(`yt-${name}`, ''))}</div>${divider(TJ('Red'))}<div class="row">${fgi('col-md-6 mg-b-10', TJ('Bottom'), mteIn(`rb-${name}`, ''))}${fgi('col-md-6 mg-b-10', TJ('Top'), mteIn(`rt-${name}`, ''))}</div></div>`;
  const body = `<div class="row">
    <div id="points-div" class="col-lg-4">
      <div id="sl-points">${fgi('form-group', T('Points'), `<select id="points-services" class="custom-select"><option>${MTE_DEV.point}</option></select>`)}</div>
      <label>${esc(T('Setup Description'))}</label><ul id="points-list" class="list-group devices-list">${list}</ul>
      <div class="d-flex justify-content-between"><button type="button" id="add-setup" class="mg-t-10 ht-36 btn btn-success">${esc(T('Add'))}</button><button type="submit" id="submit-setup" class="mg-t-10 ht-36 btn btn-success">${esc(T('Save'))}</button></div>
    </div>
    <form id="setup-form" class="col-lg-8"><div id="sl-setup">${divider('Setup')}
      <div class="row">${fgi('col-md-4 mg-b-10', T('Setup Type'), `<select id="setup-type" class="custom-select"><option>${esc(s.t)}</option></select>`)}${fgi('col-md-4 mg-b-10', T('Number of Lines'), mteIn('num-line', p.v.lines ?? s.lines), 'sl-lines')}${fgi('col-md-4 mg-b-10', T('Plot Range'), mteIn('plot-range', s.plot))}</div>
      <div class="row" id="setup-data">${fgi('col-md-6 mg-b-10', TJ('Phase'), `<select id="phase" class="custom-select"><option>${s.ph}</option></select>`)}${fgi('col-md-6 mg-b-10', TJ('Type'), `<select id="type" class="custom-select"><option>${s.ty}</option></select>`)}</div></div>
      <div id="sl-limits">${divider(T('Limits'))}<div id="setup-limits" class="row">${lim('RMS')}${lim('PKPK')}${lim('SPEC')}</div></div>
    </form>
  </div>`;
  return modal('modal-setups-limits', { title: esc(T('Setups and Limits')), body, size: 'modal-xl', extra: 'modal-level-2', footer: '' }).replace(/<div class="modal-footer"><\/div>/, '');
}

const TREE_MODALS = { setup: setupModal };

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

// --- Analyze > Treemap, with the electric technique (the grid of the assets) ------------------------
function pageTreemap(p) {
  const st = c => `<i class="fa-solid fa-circle color-status-${c}"></i>`;
  const rows = p.service ? ASSETS.map((a, i) => [a[0], a[1], a[2], L('MOTOR ELÉTRICO', 'ELECTRIC MOTOR'), a[4], `2026-12-${String(15 - i).padStart(2, '0')} 10:20`, i ? `MTE-0000${i + 1}` : MTE_DEV.sn, st(i === 2 ? 'stopped' : 'normal'),
    `<a href="#" class="nav-link link-analyzer" id="link-${i}"><i class="link-analyzer fa-solid fa-chart-line"></i></a>`]) : [];
  const cols = ['Area', 'Sector', 'Machine', 'Asset Type', 'Asset', 'Date', 'Device', 'Status', 'Analyzer'].map(t => ({ t: TJ(t) }));
  const charts = p.service ? `
<div id="content-indicator" class="row row-xs row-md pd-0 treemap-fullscreen-container">
    <div class="col col-12 col-md-2 col-lg-2 col-sidebar"><div id="chart-status" class="mw-100 monitor-chart bd position-relative">${plotDonut({ w: 200, h: 260, values: [2, 1], colors: ['#085E00', '#5e6a85'], labels: [TJ('Normal'), TJ('Stopped')], hole: 0.6 })}</div></div>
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
${timelineRow({ service: 5, svg: tl, device: 'MOTOR', sensor: MTE_DEV.sn, date: '15/12/2026 15:23:00' })}
${charts}`;
  const b = (id, cls, t) => `<div class="col-12 mg-b-5"><button id="${id}" type="button" class="btn ${cls} wd-100p tx-13">${esc(t)}</button></div>`;
  const body = `<div class="pd-10"><div class="divider-text">${esc(T('Analysis'))}</div><div class="row row-xxs">
    <div class="col-4"><button id="btn-normal" type="button" class="btn btn-success pd-x-0 wd-100p tx-13">${esc(T('Normal'))}</button></div><div class="col-4"><button id="btn-follow-up" type="button" class="btn btn-warning pd-x-0 wd-100p tx-13">${esc(T('Follow-up'))}</button></div><div class="col-4"><button id="btn-prepare-report" type="button" class="btn btn-danger pd-x-0 wd-100p tx-13">${esc(T('Report'))}</button></div></div>
    <div class="row row-xxs mg-t-5">${b('btn-notes', 'btn-primary', T('Notes'))}${b('open-modal-fce', 'btn-primary', 'FCE')}${b('btn-mte-collection-request', 'btn-primary', T('Request Box MTE Collection'))}</div></div>`;
  const tree = ftree({ t: ROOT, kids: TREE() }, { open: [ROOT, AREA_A, SEC_A1, MQ1], active: MOTOR1 });
  return page({
    content, module: 'analyze', page: 'analyzer', path: '/analyze/5', title: T('Analyzer'),
    asideApp: appAside('Analyze', 'analyze', 'analyzer', { onlyActive: false }),
    asideLeft: analyzerAsideLeft({ filtersOpen: true, tree }), overlays: analyzerRight({ open: p.opt, body }),
  });
}

const PAGES = { mteDown: pageMteDownload, mteUp: pageMteUpload, tree: pageTree, treemap: pageTreemap, analyzer: pageAnalyzer };
