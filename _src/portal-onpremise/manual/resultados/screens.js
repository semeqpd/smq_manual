// The pages of the Results manual of the OnPremise portal (portal_stream/results). p is the page state.

const rsAside = (item, p) => appAside('Results', 'results', item, asideOpts(p));
const pct = (v, t) => (t > 0 ? (v / t) * 100 : 0);
const p2 = v => `${v.toFixed(2)}%`;
const chBox = (cols, id, svg, extra = '') => `<div class="col-md-${cols} pd-2-5 mg-0 mg-b-10 ht-250 position-relative"><div id="${id}" class="mw-100 cleaner-charts position-relative">${svg}${extra}</div></div>`;

// --- Results > Summary (results/summary; js/results/summary/dashboard) ----------------------------------
// p.months: how many months; p.svc: the technique clicked (null: all); p.view: 'asset' | 'subservice' (electrical)
const sumPeriods = p => PERIODS.slice(-(p.months || 1));
const ST_LABEL = () => ({ collected: TJ('Collected'), pending: TJ('Not Measured'), justified: TJ('Justified') });
const RP_LABEL = () => ({ pending: TJ('Pending'), closed: TJ('Closed'), scheduled: TJ('Scheduled') });
const recKey = r => (r.rec >= 3 ? 'R3+' : r.rec >= 1 ? 'R1-R2' : 'R0');
// the electrical technique counts each asset once (its best status) unless seen by subtechnique
function sumMeasures(p) {
  const rows = MEASURES.filter(m => !p.svc || m.k === p.svc);
  if (p.svc !== 'e' || p.view === 'subservice') return rows;
  const best = new Map(), rank = { collected: 3, justified: 2, pending: 1 };
  for (const m of rows) { const key = `${m.per}-${m.a}`, c = best.get(key); if (!c || rank[m.st] > rank[c.st]) best.set(key, { ...m, sub: null }); }
  return [...best.values()];
}
const sumReports = p => REPORTS.filter(r => !p.svc || r.k === p.svc);
const count = (rows, f) => rows.filter(f).length;
function chartService(p) {
  const ks = Object.keys(TECHS), n = k => count(ASSETS.map((a, i) => TECHS[k].has(a, i)), Boolean);
  return comboSvg('chart-service', { title: TJ('Total assets / Technique'), ytitle: TJ('Asset'), legend: false, log: true, inBar: true, catFont: "'SMQ Font', sans-serif",
    cats: ks.map(k => `${techName(k).slice(0, 4)} ${TECHS[k].g}`), bars: [{ g: 's', name: '', color: '#1E90FF', values: ks.map(n) }] });
}
function chartCollect(p) {
  const pers = sumPeriods(p), rows = sumMeasures(p), at = (per, st, sub) => count(rows, m => m.per === per && m.st === st && (sub == null || m.sub === sub));
  const total = pers.map(per => count(rows, m => m.per === per)), N = ST_LABEL(), split = p.svc === 'e' && p.view === 'subservice';
  const col = { collected: ['#1E90FF', '#62b1ff'], pending: ['#808080', '#A3A3A3'], justified: ['#8F1FFF', '#A64DFF'] }, short = { collected: TJ('Coll.'), pending: TJ('N. Meas.'), justified: TJ('Just.') };
  const bars = Object.keys(col).flatMap(st => (split ? TECHS.e.subs : [null]).map((sub, k) => ({ g: st, color: col[st][k], name: split ? `${short[st]} - ${subShort(sub)}` : N[st], values: pers.map(per => at(per, st, sub)) })));
  const line = (st, color, tcolor) => ({ name: `% ${split ? short[st] : N[st]}`, color, tcolor, values: pers.map((per, i) => pct(at(per, st), total[i])), fmt: p2 });
  return comboSvg('chart-collect', { title: TJ('Measurement Status'), ytitle: TJ('Tests'), y2title: TJ('Percent (%)'), cats: pers, inBar: true, lmin: -30, legendSize: split ? 8 : 10, bars, lines: [line('justified', '#7B1ADB', '#C766FF'), line('collected', '#1e90ff', '#5aa7f5')] });
}
function chartReport(p) {
  const pers = sumPeriods(p), rows = sumReports(p), N = RP_LABEL(), at = (per, st) => count(rows, r => r.per === per && r.st === st), tot = per => count(rows, r => r.per === per);
  return comboSvg('chart-report', { title: TJ('Diagnosis'), ytitle: TJ('Reports'), y2title: TJ('Percent (%)'), cats: pers, top: (g, i, t) => String(t),
    bars: [['pending', '#808080'], ['scheduled', '#FFA500'], ['closed', '#1B752D']].map(([st, color]) => ({ g: 'r', name: N[st], color, values: pers.map(per => at(per, st)) })),
    lines: [{ name: `% ${N.pending}`, color: '#ADADAD', tcolor: '#D6D6D6', values: pers.map(per => pct(at(per, 'pending'), tot(per))), fmt: p2 }, { name: `% ${N.closed}`, color: '#2EC74C', side: 'left', values: pers.map(per => pct(at(per, 'closed'), tot(per))), fmt: p2 }] });
}
function chartJust(p) {
  const pers = sumPeriods(p), rows = sumMeasures(p).filter(m => m.st === 'justified');
  return comboSvg('chart-justifications', { title: TJ('Justified'), ytitle: TJ('Justifications'), cats: pers, top: (g, i, t) => String(t), bars: JUSTS().map((name, j) => ({ g: 'j', name, color: JUST_COLOR[j], values: pers.map(per => count(rows, m => m.per === per && m.just === j)) })) });
}
function chartFailures(p) {
  const pers = sumPeriods(p), rows = sumReports(p);
  return comboSvg('chart-failures', { title: TJ('Index of Defect'), ytitle: TJ('Defects'), cats: pers, top: (g, i, t) => String(t), bars: GROUPS().map((name, j) => ({ g: 'f', name, color: GROUP_COLOR[j], values: pers.map(per => count(rows, r => r.per === per && r.grp === j)) })).filter(b => b.values.some(Boolean)) });
}
function chartRecurrence(p) {
  const pers = sumPeriods(p), rows = sumReports(p), at = (per, k) => count(rows, r => r.per === per && recKey(r) === k);
  const month = pers.map(per => pct(count(rows, r => r.per === per), ASSETS.length)), avg = month.map((_, i) => month.slice(0, i + 1).reduce((a, b) => a + b, 0) / (i + 1));
  return comboSvg('chart-recurrence', { title: TJ('Failure Rate'), ytitle: TJ('Reports'), y2title: TJ('Percent (%)'), cats: pers, top: (g, i, t) => String(t),
    bars: [['R3+', '#DB0000', 'R3+'], ['R1-R2', '#FF5A00', 'R1-R2'], ['R0', '#FFB347', TJ('Reports')]].map(([k, color, name]) => ({ g: 'q', name, color, values: pers.map(per => at(per, k)) })),
    lines: [{ name: `% ${TJ('Cumulative Average')}`, color: '#1E90FF', side: 'left', dy: -6, values: avg, fmt: p2 }, { name: `% ${TJ('Montly')}`, color: '#FF0000', dy: 14, values: month, fmt: p2 }] });
}

// the window of each chart (grid/columns.js); p.grid = { type, st, per, area }
const GF = ['area', 'sector', 'machine', 'type', 'asset', 'tech', 'sub', 'period'];
const stamp = (r, d = 0) => `${r.per}-${String(Math.min(28, r.day + d)).padStart(2, '0')} 10:42:18`;
function sumGrid(p) {
  const g = p.grid;
  if (!g) return '';
  const svc = p.svc ? techName(p.svc) : '', head = [...LOC_HEAD(), TJ('Technique'), TJ('Subtechnique'), TJ('Period')];
  const base = r => [...locCols(ASSETS[r.a]), techName(r.k), subName(r.sub), r.per];
  const hit = r => r.per === g.per && (!g.area || ASSETS[r.a].area === g.area);
  let cols, rows, extra;
  if (g.type === 'collect' || g.type === 'just') {
    const list = sumMeasures(p).filter(m => hit(m) && (g.type === 'just' ? m.st === 'justified' && m.just === g.st : m.st === g.st)), N = ST_LABEL();
    cols = [...head, g.type === 'just' ? TJ('Justification') : TJ('Status'), TJ('View')];
    rows = list.map((m, i) => [...base(m), g.type === 'just' ? JUSTS()[m.just] : `<i class="fa-solid fa-circle disable-hover asset-status-${m.st}"></i> - ${N[m.st]}`, gotoIcon(`go-${i}`, 'fa-chart-line')]);
    extra = g.type === 'just' ? ['just', T('Justification'), 4, JUSTS()[g.st]] : ['status', T('Status'), 4, N[g.st]];
  } else {
    const list = sumReports(p).filter(r => hit(r) && (g.type === 'report' ? r.st === g.st : g.type === 'rec' ? recKey(r) === g.st : r.grp === g.st));
    if (g.type === 'report') {
      cols = [...head, 'Status', 'No.', 'Work Order', 'Action Time', 'Closed At', 'Approved At', 'Feedback'].map(t => TJ(t));
      rows = list.map((r, i) => [...base(r), RP_LABEL()[r.st], r.n, r.st === 'pending' ? TJ('None') : `1000${10 + r.a}`, r.st === 'closed' ? '-' : `${[5, 9, 16][i % 3]} ${TJ('days')}`, r.st === 'closed' ? stamp(r, 9) : '-', stamp(r), gotoIcon(`go-${i}`, 'fa-bars')]);
      extra = ['status', T('Status'), 4, RP_LABEL()[g.st]];
    } else if (g.type === 'rec') {
      cols = [...head, TJ('Recurrence'), TJ('Reports'), TJ('Feedback')];
      rows = list.map((r, i) => [...base(r), r.rec >= 3 ? 'R3+' : `R${r.rec}`, '1', gotoIcon(`go-${i}`, 'fa-bars')]);
      extra = ['rec', T('Recurrence'), 4, g.st];
    } else {
      cols = [...head, TJ('Category'), TJ('Group'), TJ('Failure Mode'), TJ('Feedback')];
      rows = list.map((r, i) => [...base(r), GROUP_CAT()[r.grp], GROUPS()[r.grp], MODES()[r.grp], gotoIcon(`go-${i}`, 'fa-bars')]);
      extra = ['group', T('Group'), 4, GROUPS()[g.st]];
    }
  }
  const label = { area: T('Area'), sector: T('Sector'), machine: T('Machine'), type: T('Asset Type'), asset: T('Asset'), tech: T('Techniques'), sub: T('Subtechnique'), period: T('Period') };
  return gridModal(p, { cid: 'summary-filters', fields: [...GF.map(k => [k, label[k], 4, k === 'period' ? g.per : k === 'tech' ? svc : k === 'area' ? g.area : '']), extra], cols, rows });
}
function pageSummary(p) {
  const by = p.svc ? `${techName(p.svc).slice(0, 4)} ${TECHS[p.svc].g}` : TJ('All').toUpperCase();
  const sel = p.svc === 'e' ? `<select id="chart-collect-view" class="position-absolute z-index-10 combo-charts-spectrum select-chart-opts" style="font-size:11px;min-width:104px"><option>${esc(p.view === 'subservice' ? TJ('Subtechnique') : TJ('Asset'))}</option></select>` : '';
  const content = `
<div class="row row-xs pd-0 mg-0">
  <div id="filter-by-chart" class="divider-text w-100 SMQFont tx-12" style="font-family:'SMQ Font',sans-serif">${esc(T('FILTERED BY: '))}<span id="filter-by">${esc(by)}</span></div>
  ${chBox(6, 'chart-service', chartService(p))}${chBox(6, 'chart-collect', chartCollect(p), sel)}
  ${chBox(6, 'chart-report', chartReport(p))}${chBox(6, 'chart-justifications', chartJust(p))}
  ${chBox(6, 'chart-failures', chartFailures(p))}${chBox(6, 'chart-recurrence', chartRecurrence(p))}
</div>`;
  return page({ content, overlays: sumGrid(p), modalOpen: !!p.grid, path: `/results/summary${asideQ(p)}`, title: T('Summary'), asideApp: rsAside('results-summary', p), asideLeft: sideFilters(p, ['zone', 'segment', 'corp', 'sites', 'area', 'sector', 'logical_route', 'extended_period', 'history', 'device_type']) });
}

// --- Results > ICM (results/icm; js/results/icm) --------------------------------------------------------
function icmGrid(p) {
  const g = p.grid;
  if (!g) return '';
  const A = ANSWERS(), F = [['area', T('Area'), 6], ['sector', T('Sector'), 6], ['machine', T('Machine'), 4], ['type', T('Asset Type'), 4], ['asset', T('Asset'), 4]];
  let cols = LOC_HEAD(), rows, extra;
  if (g.type === 'question') {
    const bad = { virtual_failure: ICM_BAD.slice(0, 1), imprecision: ICM_BAD.slice(1) }[g.key];
    cols = [...cols, TJ('Status'), TJ('Action')];
    rows = bad.map(([a], i) => [...locCols(ASSETS[a]), A[g.key][0], gotoIcon(`go-${i}`, 'fa-bars')]);
    extra = [['question', T('Status'), 4, A[g.key][0]]];
  } else if (g.type === 'feedback') {
    cols = [...cols, TJ('Condition'), 'Feedback', TJ('Action')];
    rows = ICM_BAD.slice(1).map(([a], i) => [...locCols(ASSETS[a]), T('Report'), A.imprecision[0], gotoIcon(`go-${i}`, 'fa-bars')]);
    extra = [['cond', T('Condition'), 4, T('Report')], ['fb', 'Feedback', 4, A.imprecision[0]]];
  } else {
    cols = [...cols, TJ('Period'), 'Feedback'];
    rows = REPORTS.filter(r => r.per === g.per).slice(0, (g.type === 'presc' ? PRESC : BULL)[PERIODS.indexOf(g.per)]).map((r, i) => [...locCols(ASSETS[r.a]), r.per, gotoIcon(`go-${i}`, 'fa-bars')]);
    extra = [['period', T('Period'), 4, g.per]];
  }
  return gridModal(p, { fields: [...F, ...extra], cols, rows, foot: false });
}
function pageIcm(p) {
  const A = ANSWERS(), per = PERIODS, rdps = per.map(q => count(REPORTS, r => r.per === q)), W = 1373;
  const hist = comboSvg('chart-history-icm', { w: W, title: TJ('ICM - History'), ytitle: TJ('Percent (%)'), legend: false, cats: per, lmin: 97.4, lines: [{ name: '% ICM', color: '#1E90FF', values: ICM, fmt: v => `${v}%` }], y2title: '' });
  const ask = Object.values(A), quest = comboSvg('chart-tech-opinion', { w: W, title: TJ('Questions'), ytitle: TJ('Total'), legend: false, log: true, inBar: true, cats: ask.map(a => a[0]), bars: ask.map((a, k) => ({ g: 'q', name: a[0], color: a[1], values: ask.map((b, i) => (i === k ? b[2] : 0)) })) });
  const both = (id, title, color, values) => comboSvg(id, { title, ytitle: TJ('Total'), y2title: TJ('Approved RDPs'), legend: false, log: true, inBar: true, cats: per, bars: [{ g: 'b', name: title, color, values }], lines: [{ name: TJ('Approved RDPs'), color: '#1E90FF', side: 'top', values: rdps, fmt: String }] });
  const sun = sunburstSvg('chart-feedback', 'Feedbacks', T('Assets'), [{ name: T('Report'), color: '#990000', kids: [['success'], ['imprecision'], ['virtual_failure']].map(([k]) => ({ name: A[k][0], color: A[k][1] })) }, { name: T('Normal'), color: '#1E90FF', kids: [{ name: T('Technical Opinion'), color: '#B35C1E' }] }]);
  const mean = ICM.reduce((a, b) => a + b, 0) / ICM.length;
  const content = `<div class="row row-xs pd-0 mg-0">
    ${chBox(10, 'chart-history-icm', hist)}${chBox(2, 'chart-current-icm', gaugeSvg('chart-current-icm', 'ICM - Average', mean, [[96, 98, '#990000'], [98, 99, '#D69B00'], [99, 100, '#065D00']]))}
    ${chBox(2, 'chart-feedback', sun)}${chBox(10, 'chart-tech-opinion', quest)}
    ${chBox(6, 'chart-prescription', both('chart-prescription', TJ('Prescriptions'), '#594088', PRESC))}${chBox(6, 'chart-bulletin', both('chart-bulletin', TJ('Bulletins'), '#d45c24', BULL))}</div>`;
  return page({ content, overlays: icmGrid(p), modalOpen: !!p.grid, path: `/results/icm${asideQ(p)}`, title: T('ICM'), asideApp: rsAside('results-icm', p), asideLeft: sideFilters({ ...p, hist: 3 }, ['zone', 'segment', 'corp', 'sites', 'period', 'history', 'device_type', 'logical_route']) });
}

// --- Results > Recurrences (results/recurrence; js/results/recurrence) ----------------------------------
function pageRecurrences(p) {
  const f = [['corporation', T('Corporation'), 6], ['site', T('Site'), 6], ['area', T('Area'), 4], ['sector', T('Sector'), 4], ['machine', T('Machine'), 4], ['asset', T('Asset'), 4], ['service', T('Technique'), 4], ['cadence', T('Cadence (days)'), 4]];
  const fld = ([k, label, cols]) => {
    if (k !== 'service') return filterField('rf', [k, label, cols]);
    const open = p.open === 'rfs';
    return `<div class="form-group col-md-${cols}" id="rf-service"><label class="d-block">${esc(label)}</label>${select2('rf-sel-service', { options: REC_TECHS().map(t => ({ t, sel: t === p.tech })), open, hi: open ? p.hi : null }, { multiple: true })}</div>`;
  };
  const filters = `<div class="row" id="rf-row">${f.map(fld).join('')}</div><div class="row d-flex justify-content-end align-items-center mg-0"><button id="btn-clear-filter" class="btn btn-xs btn-outline-secondary mg-l-15">${esc(T('Clear Filters'))}</button></div>`;
  const cols = [TJ('Corporation'), ...LOC_HEAD(false), TJ('Technique'), TJ('Cadence'), TJ('Overdue'), `${TJ('Last Collect')} (${TJ('Last Year')})`, TJ('History')];
  const rows = RECS.map((r, i) => [r, i]).filter(([r]) => !p.tech || techName(r[1]) === p.tech).map(([[a, k, cad, late, last], i]) => [CORP, ...locCols(ASSETS[a], false), techName(k), cad, late, last, `<a href="#" class="text-primary btn-history" id="hist-${i}"><i class="fa-solid fa-clock-rotate-left"></i></a>`]);
  const t = DT_LANG[LANG], n = rows.length;
  const content = `<div class="content pd-10"><div class="grid-content">${filterPanel(p, 'recurrence-filters', filters)}
    <div class="mg-t-10">${dtExport('rec-excel', TJ('Export'))}${dtTable('recurrence-table', cols.map(c => ({ t: c })), rows, { cls: 'table table-bordered text-uppercase w-100 tx-12 table-sm table-hover', dom: '' })}
    <div class="dataTables_info" id="rec-info">${esc(t.info.replace('_START_', 1).replace('_END_', n).replace('_TOTAL_', n))}</div></div></div></div>`;
  let overlays = '';
  if (p.hist != null) {
    const [a, k] = RECS[p.hist], S = { collected: ['Collected', 'badge-primary', 'fa-chart-line'], justified: ['Justified', 'badge-justified', 'fa-chart-line'], report: ['Report', 'badge-danger', 'fa-file-lines'] };
    overlays = modal('modal-recurrence-history', { title: esc(`${ASSETS[a].asset} - ${techName(k)}`), body: `<div class="overflow-auto"><table class="table table-bordered table-hover table-sm text-center tx-12 mg-b-0" id="rec-hist"><thead class="thead-secondary"><tr>${['Period', 'Status', 'Information', 'Action'].map(h => `<th scope="col">${esc(T(h))}</th>`).join('')}</tr></thead><tbody>${REC_HIST().map(([per, st, info], i) => `<tr id="rh-${i}"><td>${per}</td><td><span class="badge ${S[st][1]} w-75">${S[st][0]}</span></td><td class="text-left">${esc(info)}</td><td><a href="#" class="text-primary" id="rh-go-${i}"><i class="fa-solid ${S[st][2]}"></i></a></td></tr>`).join('')}</tbody></table></div>`,
      footer: `<button type="button" class="btn btn-secondary" id="rec-close">${esc(T('Close'))}</button>` });
  }
  return page({ content, overlays, download: p.download, modalOpen: p.hist != null, path: `/results/recurrence${asideQ(p)}`, title: T('Recurrences'), asideApp: rsAside('results-recurrence', p), asideLeft: sideFilters({ ...p, hist: 0 }, ['zone', 'segment', 'corp', 'sites', 'logical_route']) });
}
const REC_TECHS = () => [...new Set(RECS.map(r => techName(r[1])))].sort();

const PAGES = { summary: pageSummary, icm: pageIcm, recurrences: pageRecurrences };
