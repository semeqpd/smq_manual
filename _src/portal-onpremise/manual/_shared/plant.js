// The example plant of the Results and Analytics manuals (the same one of the Planning manual):
// area > sector > machine > asset, the techniques and the last six months.
const PLANT = [
  ['ÁREA A', [['SETOR A1', [['MÁQUINA 01', ['MOTOR', 'BOMBA']], ['MÁQUINA 02', ['MOTOR', 'BOMBA']], ['MÁQUINA 03', ['MOTOR', 'BOMBA']]]], ['SETOR A2', [['MÁQUINA 04', ['MOTOR', 'COMPRESSOR']], ['MÁQUINA 05', ['MOTOR', 'COMPRESSOR']]]]]],
  ['ÁREA B', [['SETOR B1', [['MÁQUINA 07', ['MOTOR', 'REDUTOR']], ['MÁQUINA 08', ['MOTOR', 'REDUTOR', 'MANCAL']]]], ['SETOR B2', [['MÁQUINA 09', ['MOTOR', 'REDUTOR']], ['MÁQUINA 10', ['MOTOR', 'VENTILADOR']]]]]],
  ['ÁREA C', [['SETOR C1', [['MÁQUINA 11', ['MOTOR', 'REDUTOR']], ['MÁQUINA 12', ['MOTOR', 'REDUTOR']]]]]],
];
const TYPES = { MOTOR: ['Motor elétrico', 'Electric motor'], BOMBA: ['Bomba centrífuga', 'Centrifugal pump'], REDUTOR: ['Redutor', 'Gearbox'], COMPRESSOR: ['Compressor', 'Compressor'], VENTILADOR: ['Ventilador', 'Fan'], MANCAL: ['Mancal', 'Bearing housing'] };
const ASSETS = PLANT.flatMap(([area, sectors]) => sectors.flatMap(([sector, machines]) => machines.flatMap(([machine, assets]) => assets.map(asset => ({ area, sector, machine, asset, type: TYPES[asset] })))));
const PERIODS = ['2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12'];
// technique -> name, icon (SMQ font) and the assets that have it; the electrical one has two subtechniques
const TECHS = {
  v: { name: () => T('Vibration'), g: 'EuREk', has: () => true },
  t: { name: () => T('Thermography'), g: 'blSlQ', has: (a, i) => i % 2 === 0 },
  e: { name: () => T('Electrical'), g: 'mIaTF', has: a => a.asset === 'MOTOR', subs: ['static', 'dynamic'] },
  u: { name: () => T('Ultrasound'), g: 'SGWql', has: (a, i) => i % 3 === 1 },
};
const techName = k => TECHS[k].name().toUpperCase();
const subName = s => (s ? { static: T('MTE Static AC'), dynamic: T('MTE Dynamic AC') }[s] : TJ('Unspecified'));
const subShort = s => ({ static: T('MTE Sta. AC'), dynamic: T('MTE Dyn. AC') })[s];
// SITE is known only after base.js, so the location of a row is made when it is drawn
const locCols = (a, type = true) => [SITE, a.area, a.sector, a.machine, ...(type ? [L(...a.type)] : []), a.asset];
const LOC_HEAD = (type = true) => ['Site', 'Area', 'Sector', 'Machine', ...(type ? ['Asset Type'] : []), 'Asset'].map(t => TJ(t));
const gotoIcon = (id, icon) => `<i class="nav-link link-goto fa-solid ${icon} tx-16 cursor-pointer" id="${id}"></i>`;

// --- the side filters (common/filters.html, filters/filterOpts.js): key -> [options, chosen, placeholder, multiple]
const FILTER = p => ({
  zone: [[], -1, TJ('All Zones')], segment: [[], -1, TJ('All Segments')], corp: [[CORP], 0, ''], sites: [[SITE, SITE2], 0, '', true],
  area: [[], -1, TJ('All Areas'), true], sector: [[], -1, TJ('All Sectors'), true], logical_route: [[], -1, TJ('All Assets'), true],
  period: [[...PERIODS].reverse(), 0, ''], extended_period: [['2027-03', '2027-02', '2027-01', ...[...PERIODS].reverse()], 3, ''],
  history: [[T('Last Month'), T('Last 2 Months'), T('Last 3 Months'), T('Last 6 Months')], p.hist ?? 0, ''], device_type: [[T('Online'), T('Offline'), T('Both')], 2, ''],
});
function sideFilters(p, keys) {
  const F = FILTER(p);
  const s2 = key => {
    const [list, k, ph, multiple] = F[key], on = p.open === key;
    return `<li class="mg-t-5-f mx-wd-100" id="li-${key}">${select2(`filter_${key}`, { options: list.map((t, i) => ({ t, sel: i === k })), placeholder: ph, open: on, hi: on ? p.hi : null }, { cls: 'custom-select custom-select-sm custom-select-lg ht-base', multiple: !!multiple })}</li>`;
  };
  return asideFilters(`<form id="user-select-filters" name="user-select-filters" class="mx-wd-100p">${keys.map(s2).join('')}</form>
    <li class="nav-item mg-t-5-f mx-wd-100p"><button id="apply-user-filters" type="button" class="btn btn-primary wd-100p btn-filter">${esc(T('Search'))}</button></li>`);
}

// --- the window of a chart: the filters and the table ("Btip": export, table, count and pages) ---
// fields: [[key, label, cols, value]]; o.cid: the Filters panel is closed until clicked (p.fo), else always open
const GRID_ROWS = 6;                                     // what the 200 px of the table show
function gridModal(p, o) {
  const inner = `<div class="row" id="gf-row">${o.fields.map(f => filterField('gf', f)).join('')}</div>
    <div class="row d-flex justify-content-end align-items-center mg-0"><button id="btn-clear-filter" class="btn btn-xs btn-outline-secondary mg-l-15">${esc(T('Clear Filters'))}</button></div>`;
  const filters = o.cid ? filterPanel(p, o.cid, inner) : `<fieldset class="form-fieldset bg-transparent d-flex flex-column mg-b-10" id="grid-filters"><legend class="text-secondary bg-transparent">${esc(T('Filters'))}</legend>${inner}</fieldset>`;
  const n = o.rows.length, t = DT_LANG[LANG];
  return `
<div class="modal fade show" id="modal-grid" tabindex="-1" role="dialog" aria-modal="true" style="display:block"><div class="modal-dialog${o.foot === false ? '' : ' modal-dialog-centered'} modal-80p"><div class="modal-content">
  <div class="modal-header"><h5 class="modal-grid-title">${esc(T('Overview'))}</h5><button type="button" class="close" id="grid-close" aria-label="Close"><span aria-hidden="true">&times;</span></button></div>
  <div class="modal-body content overflow-auto pd-10"><div class="grid-content">${filters}
    <div class="mg-t-10">${dtExport('grid-excel', TJ('Export'))}${dtTable('grid-to-export', o.cols.map(c => ({ t: c })), o.rows.slice(0, GRID_ROWS), { cls: 'table table-bordered text-uppercase w-100 tx-12 table-sm table-hover', dom: '' })}
    <div class="d-flex justify-content-between"><div class="dataTables_info" id="grid-info">${esc((n ? t.info : t.infoEmpty).replace('_START_', 1).replace('_END_', n).replace('_TOTAL_', n))}</div><ul class="pagination mg-b-0"><li class="paginate_button page-item active"><a href="#" class="page-link">1</a></li></ul></div></div></div></div>
  ${o.foot === false ? '' : '<div class="modal-footer"></div>'}</div></div></div>${backdrop}`;
}
