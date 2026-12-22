// Planning: the parts of the manual, the example data shown on the portal
// (made up) and the state the timeline starts from.

const PARTS = [
  { n: 1, name: () => L('Onde acessar', 'Where'), from: 0, color: '#f472b6' },
  { n: 2, name: () => 'Treemap', from: 2, color: '#f2b944' },
  { n: 3, name: () => L('Geolocalização', 'Geolocation'), from: 5, color: '#38bdf8' },
  { n: 4, name: () => L('Panorâmica', 'Panoramic'), from: 6, color: '#a78bfa' },
  { n: 5, name: () => L('Priorização', 'Prioritization'), from: 8, color: '#34d399' },
  { n: 6, name: () => 'Feedback', from: 9, color: '#fb923c' },
  { n: 7, name: () => L('Questões Técnicas', 'Technical Questions'), from: 11, color: '#e879f9' },
  { n: 8, name: () => L('Relatório Geral', 'General Report'), from: 14, color: '#38bdf8' },
  { n: 9, name: () => L('Exportar Óleo', 'Oil Export'), from: 15, color: '#facc15' },
  { n: 10, name: () => 'DR History', from: 16, color: '#4ade80' },
];

const USER = { first: 'Usuario', last: 'Usuario', username: 'USUARIO.USUARIO', email: 'usuario.usuario@semeq.com' };
USER.fullName = `${USER.first} ${USER.last}`;
const CORP = 'SEMEQ';
const SITE_NAME = 'M-PED MOBILE';
const SITE = `${CORP} - ${SITE_NAME}`;

// --- the plant: area > sector > machine > asset, with the report status of each asset -------------
// st (treemap.py): 5 scheduled, 4 pending, 3 follow-up, 2 normal, 1 closed, 0 stopped
const PLANT = [
  ['ÁREA A', [
    ['SETOR A1', [['MÁQUINA 01', [['MOTOR', 2], ['BOMBA', 4]]], ['MÁQUINA 02', [['MOTOR', 5], ['BOMBA', 2]]], ['MÁQUINA 03', [['MOTOR', 2], ['BOMBA', 1]]]]],
    ['SETOR A2', [['MÁQUINA 04', [['MOTOR', 2], ['COMPRESSOR', 3]]], ['MÁQUINA 05', [['MOTOR', 0], ['COMPRESSOR', 0]]]]],
  ]],
  ['ÁREA B', [
    ['SETOR B1', [['MÁQUINA 07', [['MOTOR', 2], ['REDUTOR', 4]]], ['MÁQUINA 08', [['MOTOR', 1], ['REDUTOR', 2], ['MANCAL', 3]]]]],
    ['SETOR B2', [['MÁQUINA 09', [['MOTOR', 2], ['REDUTOR', 2]]], ['MÁQUINA 10', [['MOTOR', 3], ['VENTILADOR', 2]]]]],
  ]],
  ['ÁREA C', [
    ['SETOR C1', [['MÁQUINA 11', [['MOTOR', 2], ['REDUTOR', 1]]], ['MÁQUINA 12', [['MOTOR', 0], ['REDUTOR', 2]]]]],
  ]],
];
const ST_COLOR = ['#808080', '#043D00', '#065d00', '#D69B00', '#990000', '#B02E2E'];
const ST_CLASS = ['color-status-stopped', 'color-status-closed', 'color-status-normal', 'color-status-alert', 'color-status-alarm', 'color-status-scheduled'];
const ST_NAME = k => [`${T('Stopped')} (N/A)`, T('Closed'), T('Normal'), T('Follow-Up'), T('Pending'), T('Scheduled')][k];

// the assets, flat (the rows of the grid); a report number for those with a report
const ASSETS = (() => {
  const rows = [];
  let k = 0, n = 131;
  const types = { MOTOR: ['Motor elétrico', 'Electric motor'], BOMBA: ['Bomba centrífuga', 'Centrifugal pump'], REDUTOR: ['Redutor', 'Gearbox'], COMPRESSOR: ['Compressor', 'Compressor'], VENTILADOR: ['Ventilador', 'Fan'], MANCAL: ['Mancal', 'Bearing housing'] };
  for (const [area, sectors] of PLANT) for (const [sector, machines] of sectors) for (const [machine, assets] of machines) for (const [asset, st] of assets) {
    const rep = st === 1 || st >= 4;
    rows.push({ id: `a${k}`, area, sector, machine, asset, st, type: types[asset] || types.MOTOR, date: rep ? `2026-12-${String(14 - (k % 9)).padStart(2, '0')}` : '-', number: rep ? String(n--).padStart(6, '0') : '-' });
    k++;
  }
  return rows;
})();
const locOf = a => [a.area, a.sector, a.machine, a.asset].join(' 〉 ');

function INIT_STATE() {
  return {
    cur: { x: 760, y: 470, down: false },
    page: { id: 'home' },
    scroll: 0, hover: null, focus: null, caret: null, typing: false, note: null, marks: [],
    loading: false, urlTyping: null, act: -1,
  };
}

function PAGE(s) {
  const p = s.page;
  const fn = { home: pageHome, treemap: pageTreemap, geo: pageGeo, pano: pagePano, prio: pagePrio, rci: pageRci, tqList: pageTqList, tq: pageTq, rgp: pageRgp, oilExport: pageOilExport, drHistory: pageDrHistory }[p.id];
  return fn(p);
}

// the map (made up): the assets of the site, x/y in % of the map
const GEO = [[22, 30], [27, 34], [33, 52], [38, 47], [52, 28], [57, 33], [63, 58], [68, 54], [45, 70], [76, 40]].map(([x, y], i) => ({ x, y, a: ASSETS[i] }));
// the panoramic markers (x/y in % of the picture): the areas, and the sectors of ÁREA A
const PANO = { site: [['ÁREA A', 24, 38, 1], ['ÁREA B', 58, 30, 1], ['ÁREA C', 72, 66, 0]], area: [['SETOR A1', 30, 40, 1], ['SETOR A2', 66, 55, 0]] };

// defect categories (icons of the cards) and their groups
const CATS = () => [
  { t: L('Excitação Dinâmica', 'Dynamic Excitation'), icon: 'fa-gears', g: [L('Desbalanceamento', 'Unbalance'), L('Desalinhamento', 'Misalignment'), L('Folga', 'Looseness')] },
  { t: L('Alta Frequência', 'High Frequency'), icon: 'fa-screwdriver-wrench', g: [L('Rolamento', 'Bearing'), L('Engrenamento', 'Gearing')] },
  { t: L('Elétrica', 'Electrical'), icon: 'fa-bolt-lightning', g: [L('Barra do rotor', 'Rotor bar')] },
];
// approved reports: number, asset (index), approval date, priority %, criticality, defects [cat, group], days left (-1 closed, 0 overdue), work order
const APPROVED = [
  { n: '000131', a: 1, date: '2026-12-13 10:42:18', gut: 86, crit: 'A', d: [[1, 0]], days: 0, over: 2, os: '-' },
  { n: '000130', a: 2, date: '2026-12-12 15:20:05', gut: 72, crit: 'A', d: [[0, 1]], days: 5, os: 'OS-00021' },
  { n: '000129', a: 7, date: '2026-12-11 09:05:44', gut: 58, crit: 'B', d: [[0, 0], [1, 0]], days: 9, os: '-' },
  { n: '000128', a: 12, date: '2026-12-09 14:37:51', gut: 41, crit: 'B', d: [[2, 0]], days: 16, os: 'OS-00019' },
  { n: '000126', a: 5, date: '2026-12-02 08:11:30', gut: 23, crit: 'C', d: [[0, 2]], days: -1, os: 'OS-00015' },
];

// the report of the feedback example (APPROVED[1]): who prepared and approved it, and the prescription
const RCI = { analyst: 'ANALISTA.EXEMPLO', approver: 'APROVADOR.EXEMPLO', created: ['12/12/2026', '09:14'], approved: ['12/12/2026', '15:20'], prescribed: ['13/12/2026', '08:02'],
  prescription: () => L('Alinhar o motor e o acoplamento; conferir a base.', 'Align the motor and the coupling; check the base.') };

// technical questions: asset (index), date, note
const TQS = () => [
  [3, '2026-12-14 11:20:31', L('Ruído na bomba após a troca do selo. Pedir nova análise.', 'Noise in the pump after the seal change. Ask for a new analysis.')],
  [8, '2026-12-10 16:05:12', L('Temperatura do mancal acima do normal no turno da noite.', 'Bearing housing temperature above normal on the night shift.')],
  [14, '2026-12-03 08:47:55', L('Vibração no ventilador depois da limpeza das pás.', 'Fan vibration after cleaning the blades.')],
];
const TQ_STAGES = () => [L('Etapa 1 - Análise', 'Stage 1 - Analysis'), L('Etapa 2 - Correção planejada', 'Stage 2 - Planned correction'), L('Etapa 3 - Concluída', 'Stage 3 - Done')];

// the General Report: techniques (SMQ font glyph), and the condition of each asset per technique
// (0 normal, 1 pending, 2 justified, 3 intervention)
const RGP_TECH = () => [[TJ('Vibration'), 'EuREk'], [TJ('Temperature'), 'blSlQ'], [TJ('Oil'), 'uJTbj'], [TJ('Ultrasound'), 'SGWql']];
const RGP_COND = [['Normal', '#28A745', 'success'], ['Pending', '#6C757D', 'secondary'], ['Justified', '#8F1FFF', 'purple'], ['Intervention', '#DC3545', 'danger']];
const RGP_ROWS = () => ASSETS.slice(0, 9).map((a, i) => ({ a, c: [[0, 0, 1, 3, 0, 0, 2, 0, 0][i], [0, 1, 0, 0, 3, 0, 0, 0, 1][i], i % 3 === 0 ? 0 : null, i % 4 === 1 ? 2 : null] }));
