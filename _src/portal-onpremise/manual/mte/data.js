// MTE: the parts of the manual and the example data shown on the portal (made up).
const MODULE = 'management';
const PARTS = [
  { n: 1, name: () => L('Onde acessar', 'Where'), from: 0, color: '#f472b6' },
  { n: 2, name: () => L('Plano de PdM', 'PdM Plan'), from: 2, color: '#38bdf8' },
  { n: 3, name: () => 'Download', from: 5, color: '#a78bfa' },
  { n: 4, name: () => 'Upload', from: 6, color: '#34d399' },
  { n: 5, name: () => L('Analisador', 'Analyzer'), from: 7, color: '#fb7185' },
];

// the motors of the site: area, sector, machine, criticality, asset
const ASSETS = [
  ['ÁREA A', 'SETOR A1', 'MÁQUINA 01', 'A', 'MOTOR'],
  ['ÁREA A', 'SETOR A1', 'MÁQUINA 02', 'B', 'MOTOR'],
  ['ÁREA B', 'SETOR B1', 'MÁQUINA 04', 'A', 'MOTOR'],
];
const PATH = ['SEMEQ - M-PED MOBILE', 'ÁREA A', 'SETOR A1', 'MÁQUINA 01', 'MOTOR'];

// the MTE collector linked to MOTOR 01 (the offline devices are named by the portal)
const MTE_DEV = { sn: 'offline-mte-static', type: 'MTE STATIC COLLECTOR', point: 'M1OES' };
const MTE_LINKED = () => ['00001 - AXON HD', `${MTE_DEV.sn} - ${MTE_DEV.type}`];
// the setups of the MTE point: type, current/voltage, phase, plot range / lines
const MTE_SETUPS = () => [
  { t: 'RIC', ph: 'T', ty: 'I', plot: 500, lines: 500 }, { t: 'RIC', ph: 'S', ty: 'I', plot: 500, lines: 500 }, { t: 'RIC', ph: 'R', ty: 'I', plot: 500, lines: 500 },
  { t: 'STEP VOLTAGE TENSION', ph: 'S', ty: 'I', plot: 300, lines: 5 }, { t: 'STEP VOLTAGE', ph: 'S', ty: 'I', plot: 300, lines: 60 }, { t: L('POLARIZAÇÃO', 'POLARIZATION'), ph: 'P', ty: 'I', plot: 600, lines: 120 },
];
const setupDesc = s => `${s.t} - ${s.ty}${s.ph} - (${s.plot}/${s.lines})`;

