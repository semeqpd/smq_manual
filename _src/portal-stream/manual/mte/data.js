// MySemeq - MTE: the parts of the manual, the example data shown on the portal
// (made up) and the state the timeline starts from.

const PARTS = [
  { n: 1, name: () => L('Onde acessar', 'Where'), from: 0, color: '#f472b6' },
  { n: 2, name: () => L('Menu lateral', 'Side menu'), from: 1, color: '#f2b944' },
  { n: 3, name: () => L('Plano de PdM', 'PdM Plan'), from: 2, color: '#38bdf8' },
  { n: 4, name: () => 'Download', from: 5, color: '#a78bfa' },
  { n: 5, name: () => 'Upload', from: 6, color: '#34d399' },
  { n: 6, name: () => L('Analisador', 'Analyzer'), from: 7, color: '#fb7185' },
];

const USER = { first: 'Usuario', last: 'Usuario', username: 'USUARIO.USUARIO', email: 'usuario.usuario@semeq.com' };
USER.fullName = `${USER.first} ${USER.last}`;
const CORP = 'SEMEQ';
const SITE_NAME = 'M-PED MOBILE';
const SITE = `${CORP} - ${SITE_NAME}`;

// the plant: area, sector, machine, criticality, asset
const ASSETS = [
  ['ÁREA A', 'SETOR A1', 'MÁQUINA 01', 'A', 'MOTOR 01'],
  ['ÁREA A', 'SETOR A1', 'MÁQUINA 02', 'B', 'MOTOR 02'],
  ['ÁREA A', 'SETOR A2', 'MÁQUINA 03', 'B', 'MOTOR 03'],
  ['ÁREA B', 'SETOR B1', 'MÁQUINA 04', 'A', 'MOTOR 04'],
  ['ÁREA B', 'SETOR B1', 'MÁQUINA 05', 'C', 'MOTOR 05'],
];
const TREE = [
  { t: 'ÁREA A', kids: [{ t: 'SETOR A1', kids: [{ t: 'MÁQUINA 01', kids: [{ t: 'MOTOR 01' }, { t: 'BOMBA 01' }] }, { t: 'MÁQUINA 02', kids: [{ t: 'MOTOR 02' }] }] }, { t: 'SETOR A2', kids: [{ t: 'MÁQUINA 03', kids: [{ t: 'MOTOR 03' }] }] }] },
  { t: 'ÁREA B', kids: [{ t: 'SETOR B1', kids: [{ t: 'MÁQUINA 04', kids: [{ t: 'MOTOR 04' }] }, { t: 'MÁQUINA 05', kids: [{ t: 'MOTOR 05' }] }] }] },
];
const PATH = [SITE, 'ÁREA A', 'SETOR A1', 'MÁQUINA 01', 'MOTOR 01'];

// the MTE collector linked to MOTOR 01 (the offline devices are named by the portal)
const MTE_DEV = { sn: 'offline-mte-static', type: 'MTE STATIC COLLECTOR', point: 'M1OES' };
const LINKED = () => ['00013 - AXON HD', `${MTE_DEV.sn} - ${MTE_DEV.type}`];
// the techniques of the Offline Global Setup, as the portal names them
const OFF_SERVICES = () => [L('VIBRAÇÃO', 'VIBRATION'), L('TEMPERATURA (termografia)', 'TEMPERATURE (thermography)'), L('ÓLEO', 'OIL'), L('ULTRASSOM', 'ULTRASOUND'), L('SENSITIVA', 'SENSITIVE'), 'ELECTRIC'];
const OFF_SUB = () => [T('MTE Static AC'), T('MTE Static DC'), T('MTE Dynamic AC'), T('MTE Dynamic DC')];
const CADENCES = () => [L('MENSAL', 'MONTHLY'), L('BIMESTRAL', 'BIMONTHLY'), L('TRIMESTRAL', 'QUARTERLY')];
// the setups of the MTE point: type, current/voltage, phase, plot range / lines
const MTE_SETUPS = () => [
  { t: 'RIC', ph: 'T', ty: 'I', plot: 500, lines: 500 }, { t: 'RIC', ph: 'S', ty: 'I', plot: 500, lines: 500 }, { t: 'RIC', ph: 'R', ty: 'I', plot: 500, lines: 500 },
  { t: 'STEP VOLTAGE TENSION', ph: 'S', ty: 'I', plot: 300, lines: 5 }, { t: 'STEP VOLTAGE', ph: 'S', ty: 'I', plot: 300, lines: 60 }, { t: L('POLARIZAÇÃO', 'POLARIZATION'), ph: 'P', ty: 'I', plot: 600, lines: 120 },
];
const setupDesc = s => `${s.t} - ${s.ty}${s.ph} - (${s.plot}/${s.lines})`;

// MTE Download and Upload
const MTE_ROWS = () => ASSETS.map((a, i) => [a[0], a[1], a[2], L('MOTOR ELÉTRICO', 'ELECTRIC MOTOR'), a[4], `MTE-0000${i + 1}`]);
const MTE_ZIP = { name: 'MEDICOES-MTE-EXEMPLO.zip', size: '2.4 MB' };
// upload results: type, file, asset, MTE id, ok
const MTE_FILES = () => [['OFFLINE_AC', 'OFFLINE_00001_AC.txt', 'MTE-00001', '1001', true], ['OFFLINE_AC', 'OFFLINE_00002_AC.txt', 'MTE-00002', '1001', true], ['OFFLINE_AC', 'OFFLINE_00003_AC.txt', 'MTE-00003', '1002', false]];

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
  const fn = { home: pageHome, mteDown: pageMteDownload, mteUp: pageMteUpload, tree: pageTree, treemap: pageTreemap, analyzer: pageAnalyzer }[p.id];
  return fn(p);
}
