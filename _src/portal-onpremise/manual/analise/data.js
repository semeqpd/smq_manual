// Analyze: the parts of the manual and the example data shown on the portal (made up).
const MODULE = 'analyze';
const PARTS = [
  { n: 1, name: () => L('Onde acessar', 'Where'), from: 0, color: '#f472b6' },
  { n: 2, name: () => L('Treemap', 'Treemap'), from: 1, color: '#f2b944' },
  { n: 3, name: () => L('Analisador', 'Analyzer'), from: 7, color: '#38bdf8' },
  { n: 4, name: () => L('Ferramenta', 'Tool'), from: 11, color: '#a78bfa' },
  { n: 5, name: () => L('Relatório (RDP)', 'Report (RDP)'), from: 20, color: '#f87171' },
  { n: 6, name: () => L('Priorização', 'Prioritization'), from: 23, color: '#34d399' },
  { n: 7, name: () => T('Status Asset'), from: 26, color: '#fb923c' },
  { n: 8, name: () => L('Relatórios', 'Reports'), from: 28, color: '#fbbf24' },
  { n: 9, name: () => T('Assignment'), from: 32, color: '#22d3ee' },
  { n: 10, name: () => L('Resultados', 'Results'), from: 34, color: '#f472b6' },
];
const TECH = () => TJ('Vibration');

// --- the plant: area > sector > machine > asset ------------------------------------------------
// st: the status of the last measure (3 alarm, 2 alert, 1 normal, 0 stopped);
// pa: the status of the AI pre-analysis (3 red, 2.5 orange, 2 yellow, 1 normal, 0 stopped)
const PLANT = [
  ['ÁREA A', [
    ['SETOR A1', [
      ['MÁQUINA 01', [['MOTOR', 1, 1], ['BOMBA', 2, 2.5]]],
      ['MÁQUINA 02', [['MOTOR', 3, 3], ['BOMBA', 1, 1]]],
      ['MÁQUINA 03', [['MOTOR', 1, 1], ['BOMBA', 1, 1]]],
    ]],
    ['SETOR A2', [
      ['MÁQUINA 04', [['MOTOR', 1, 1], ['COMPRESSOR', 2, 2]]],
      ['MÁQUINA 05', [['MOTOR', 0, 0], ['COMPRESSOR', 0, 0]]],
    ]],
    ['SETOR A3', [
      ['MÁQUINA 06', [['MOTOR', 1, 1], ['REDUTOR', 1, 2]]],
    ]],
  ]],
  ['ÁREA B', [
    ['SETOR B1', [
      ['MÁQUINA 07', [['MOTOR 01', 1, 1], ['REDUTOR 01', 3, 2.5]]],
      ['MÁQUINA 08', [['MOTOR', 1, 1], ['REDUTOR', 1, 1], ['MANCAL', 2, 1]]],
    ]],
    ['SETOR B2', [
      ['MÁQUINA 09', [['MOTOR', 1, 1], ['REDUTOR', 1, 1]]],
      ['MÁQUINA 10', [['MOTOR', 2, 2], ['VENTILADOR', 1, 1]]],
    ]],
  ]],
  ['ÁREA C', [
    ['SETOR C1', [
      ['MÁQUINA 11', [['MOTOR', 1, 1], ['REDUTOR', 1, 1]]],
      ['MÁQUINA 12', [['MOTOR', 0, 0], ['REDUTOR', 1, 1]]],
      ['MÁQUINA 13', [['MOTOR', 1, 2], ['REDUTOR', 1, 1]]],
    ]],
  ]],
];

// the assets, flat (the rows of the grid), with their device and last reading
const ASSETS = (() => {
  const rows = [];
  let k = 0;
  const gws = ['0000', '0001', '0002'];
  const types = { MOTOR: ['Motor elétrico', 'Electric motor'], BOMBA: ['Bomba centrífuga', 'Centrifugal pump'], REDUTOR: ['Redutor', 'Gearbox'], COMPRESSOR: ['Compressor', 'Compressor'], VENTILADOR: ['Ventilador', 'Fan'], MANCAL: ['Mancal', 'Bearing'] };
  for (const [area, sectors] of PLANT) for (const [sector, machines] of sectors) for (const [machine, assets] of machines) {
    for (const [asset, st, pa] of assets) {
      const base = asset.split(' ')[0];
      const day = 13 - (k % 3), hh = String(23 - (k * 5) % 20).padStart(2, '0'), mm = String((k * 17) % 60).padStart(2, '0');
      rows.push({
        id: `a${k}`, area, sector, machine, asset, st, pa, type: types[base] || types.MOTOR,
        date: st === 0 ? '2026-12-02 06:15' : `2026-12-${day} ${hh}:${mm}`,
        device: `AXON HD - ${String(k + 1).padStart(5, '0')}`, sn: String(k + 1).padStart(5, '0'), gw: gws[k % 3],
        battery: [92, 85, 64, 97, 71, 88, 95][k % 7], signal: [62, 48, 8, 71, 55, 39][k % 6], temp: [38.2, 41.5, 36.9, 52.3, 44.1][k % 5],
      });
      k++;
    }
  }
  return rows;
})();

// --- Analyze > Analyzer: the asset of the examples (the 3rd row of the grid) -------------------

const AZ = (() => {
  const a = ASSETS[2];
  return { ...a, path: ['SEMEQ - M-PED MOBILE', a.area, a.sector, a.machine, a.asset], points: ['P1 - MOTOR LA', 'P2 - MOTOR LOA'] };
})();
// a repeatable noise in -1..1
const rnd = k => { const x = Math.sin(k * 12.9898 + 78.233) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; };
// days from 15/12/2026 00:00, and back to a date
const dayOf = s => (Date.parse(s.replace(' ', 'T') + 'Z') - Date.UTC(2026, 11, 15)) / 864e5;
const dateOf = x => new Date(Date.UTC(2026, 11, 15) + x * 864e5).toISOString().slice(0, 16).replace('T', ' ');
// the timeline of the last 3 months: a measure a day up to the last one of the grid
const AZ_L = dayOf(AZ.date);
const AZ_TL = {
  x0: -92, x1: 1.5,
  ticks: () => [[-75, L('Out 2026', 'Oct 2026')], [-45, L('Nov 2026', 'Nov 2026')], [-14, L('Dez 2026', 'Dec 2026')]].map(([v, t]) => ({ v, t })),
  measures: Array.from({ length: 88 }, (_, k) => AZ_L - 87 + k),
  pre: [[AZ_L - 79, '#3e8914'], [AZ_L - 51, '#3e8914'], [AZ_L - 20, '#ffd60a'], [AZ_L - 5, '#fa8128'], [AZ_L, '#f21b3f']],
  notes: [AZ_L - 32, AZ_L - 5.3],
  reports: [[AZ_L - 4.6, '#f21b3f']],
  adjust: [AZ_L - 60],
};
// RMS (mm/s) of the velocity, by axis, on the days of the measures
const AZ_LIMITS = { alert: 4.5, alarm: 7.1 };
function azTrend(axis) {
  const g = { X: 1, Y: 0.72, Z: 0.45 }[axis];
  return AZ_TL.measures.map((x, k) => [x, +(g * (2.1 + 0.25 * rnd(k + axis.charCodeAt(0)) + (x > -22 ? (x + 22) * 0.24 : 0))).toFixed(2)]);
}
// the spectrum of the last measure (0 to 1000 Hz): 1X at 29.7 Hz and its harmonics
const AZ_RPM = 1782, AZ_1X = AZ_RPM / 60;
function azSpectrum(axis) {
  const g = { X: 1, Y: 0.7, Z: 0.4 }[axis];
  const peaks = [[AZ_1X, 6.2], [2 * AZ_1X, 2.4], [3 * AZ_1X, 1.1], [4 * AZ_1X, 0.6], [107.4, 0.9], [214.8, 0.5], [120, 0.35]];
  const pts = [];
  for (let k = 0; k <= 1600; k++) {
    const f = k * 1000 / 1600;
    let y = 0.03 + 0.025 * Math.abs(rnd(k + axis.charCodeAt(0) * 7));
    for (const [pf, a] of peaks) y += a * Math.exp(-((f - pf) ** 2) / 0.5);
    pts.push([f, +(y * g).toFixed(3)]);
  }
  return pts;
}
const AZ_SETUP = axis => `VELOCIDADE - (1000/1600-4) - ${axis}`;

// --- Prioritization, Reports and Results: the failure categories (report/utils.py icons),
// the pre-analyses to prioritize and the reports (fictitious numbers)
const CATS = () => [
  { t: L('Excitação Dinâmica', 'Dynamic Excitation'), icon: 'fa-gears', g: [L('Desbalanceamento', 'Unbalance'), L('Desalinhamento', 'Misalignment'), L('Folga', 'Looseness')] },
  { t: L('Alta Frequência', 'High Frequency'), icon: 'fa-screwdriver-wrench', g: [L('Rolamento', 'Bearing'), L('Engrenamento', 'Gearing')] },
  { t: L('Elétrica', 'Electrical'), icon: 'fa-bolt-lightning', g: [L('Barra do rotor', 'Rotor bar')] },
  { t: L('Outros', 'Other'), icon: 'fa-hammer', g: [L('Ressonância', 'Resonance')] },
];
const asset = id => ASSETS.find(a => a.id === id);
const locOf = a => [a.area, a.sector, a.machine, a.asset].join(' 〉 ');
// gut: the priority (%); red: the color of the pre-analysis; c/g: category and group
const PRIO = [
  { a: 'a2', gut: 92, red: true, crit: 'A', c: 0, g: 0, last: '-', rdp: null },
  { a: 'a13', gut: 78, red: false, crit: 'A', c: 1, g: 0, last: '2026-12-08 14:20', rdp: '000118' },
  { a: 'a1', gut: 64, red: false, crit: 'B', c: 0, g: 1, last: '-', rdp: null },
  { a: 'a7', gut: 51, red: false, crit: 'B', c: 1, g: 1, last: '2026-12-01 10:05', rdp: null },
  { a: 'a11', gut: 43, red: false, crit: 'C', c: 0, g: 2, last: '-', rdp: null },
  { a: 'a19', gut: 27, red: false, crit: 'B', c: 2, g: 0, last: '2026-11-24 16:40', rdp: null },
  { a: 'a25', gut: 15, red: false, crit: 'C', c: 3, g: 0, last: '-', rdp: null },
];
// st: 3 waiting for approval, 4 requested changes
const PENDING = [
  { n: '000124', a: 'a2', date: '2026-12-14 09:12:40', gut: 88, crit: 'A', d: [[0, 0]], st: 3 },
  { n: '000123', a: 'a13', date: '2026-12-13 16:47:05', gut: 76, crit: 'A', d: [[1, 0], [0, 2]], st: 3 },
  { n: '000121', a: 'a7', date: '2026-12-11 11:30:22', gut: 58, crit: 'B', d: [[1, 1]], st: 4 },
  { n: '000120', a: 'a1', date: '2026-12-10 08:05:51', gut: 47, crit: 'B', d: [[0, 1]], st: 3 },
  { n: '000119', a: 'a10', date: '2026-12-09 15:18:33', gut: 31, crit: 'B', d: [[2, 0]], st: 3 },
  { n: '000117', a: 'a24', date: '2026-12-07 10:42:09', gut: 18, crit: 'C', d: [[3, 0]], st: 3 },
];
const APPROVED = [
  { n: '000116', a: 'a2', date: '2026-12-14 17:20:11', gut: 72, crit: 'A', d: [[0, 0]], days: 0 },
  { n: '000115', a: 'a18', date: '2026-12-12 09:55:40', gut: 55, crit: 'C', d: [[0, 2]], days: 2 },
  { n: '000112', a: 'a5', date: '2026-12-09 14:03:27', gut: 63, crit: 'B', d: [[1, 0]], days: 5 },
  { n: '000110', a: 'a11', date: '2026-12-05 11:37:02', gut: 38, crit: 'B', d: [[1, 1], [0, 1]], days: 9 },
  { n: '000108', a: 'a20', date: '2026-12-02 08:14:45', gut: 22, crit: 'C', d: [[3, 0]], days: 12 },
  { n: '000105', a: 'a8', date: '2026-11-27 16:29:18', gut: 47, crit: 'B', d: [[2, 0]], days: 17 },
  { n: '000103', a: 'a14', date: '2026-11-24 10:08:56', gut: 81, crit: 'A', d: [[0, 0]], days: 20 },
];

// Status Asset: the assets of the list (area, sector, machine, type, asset, criticality) and the reasons
const BATCH = () => ASSETS.slice(0, 16).map((a, i) => [a.area, a.sector, a.machine, L(...a.type), a.asset, 'ABC'[i % 3]]);
const JUSTIFICATIONS = () => [L('Equipamento parado', 'Asset stopped'), L('Equipamento sem acesso', 'No access to the asset'), L('Equipamento em manutenção', 'Asset under maintenance')];

// Assignment: site, measures pending, the oldest one, pre-analysis status, who analyzes
const ANALYSTS = ['Analista Um', 'Analista Dois'];
const ASSIGN = [
  { site: 'M-PED MOBILE', pending: 14, oldest: '2026-12-02 06:15', st: 'alarm', to: null },
  { site: 'M-PED MOBILE', pending: 9, oldest: '2026-12-05 18:40', st: 'orange', to: 0 },
  { site: 'M-PED MOBILE', pending: 22, oldest: '2026-12-08 03:10', st: 'no', to: 1 },
  { site: 'PLANTA DEMO', pending: 6, oldest: '2026-12-10 11:25', st: 'alert', to: null },
];
