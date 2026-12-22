// OPC: the parts of the manual, the example data shown on the portal (made
// up) and the state the timeline starts from.

const PARTS = [
  { n: 1, name: () => L('Onde acessar', 'Where'), from: 0, color: '#f472b6' },
  { n: 2, name: () => L('Configuração OPC', 'OPC configuration'), from: 1, color: '#f2b944' },
  { n: 3, name: () => L('Lista do OPC', 'OPC list'), from: 3, color: '#2dd4bf' },
  { n: 4, name: () => L('Tags OPC', 'OPC tags'), from: 4, color: '#4f8bff' },
  { n: 5, name: () => L('Vínculo', 'Link'), from: 8, color: '#a78bfa' },
  { n: 6, name: () => L('Analisador', 'Analyzer'), from: 10, color: '#fb923c' },
];

const USER = { first: 'Usuario', last: 'Usuario', username: 'USUARIO.USUARIO', email: 'usuario.usuario@semeq.com' };
USER.fullName = `${USER.first} ${USER.last}`;
const CORP = 'SEMEQ';
const SITE_NAME = 'M-PED MOBILE';
const SITE = `${CORP} - ${SITE_NAME}`;

// the OPC gateway of the examples (made up)
const GW = { serial: '0000', part: 'GATEWAY OPC', version: '3.1', made: '2025-03-12' };
const OPC_HOST = 'opc.tcp://192.168.10.20:4840';
const OPC_USER = 'opc.leitura';
const OPC_PASS_LEN = 9;                                   // only bullets are shown

// tags of the OPC server: name, read, write
const TAG = {
  temp: 'Demo.SetorB1.Maquina07.Temperatura',
  curr: 'Demo.SetorB1.Maquina07.Corrente',
  speed: 'Demo.SetorB1.Maquina07.Velocidade',
  press: 'Demo.SetorA1.Maquina02.Pressao',
  vib: 'Demo.SetorA1.Maquina02.Vibracao',
  flow: 'Demo.SetorA1.Maquina02.Vazao',
  comp: 'Demo.SetorB1.Maquina15.Temperatura',
};
// the OPC List: tags not yet sent
const OPC_LIST = [
  { tag: TAG.temp, r: true, w: false },
  { tag: TAG.curr, r: true, w: false },
  { tag: TAG.speed, r: true, w: true },
  { tag: TAG.flow, r: true, w: false },
  { tag: 'Demo.SetorA1.Maquina02.Status', r: true, w: false },
  { tag: 'Demo.SetorA1.Maquina02.Setpoint', r: true, w: true },
];
// OPC Tags: tags already sent (status: null grey, 5 yellow, 0 green)
const OPC_TAGS = [
  { tag: TAG.press, r: true, w: true, st: 0 },
  { tag: TAG.comp, r: true, w: false, st: 0 },
  { tag: TAG.curr, r: true, w: false, st: 5 },
  { tag: TAG.vib, r: false, w: true, st: null },
  { tag: TAG.speed, r: true, w: true, st: null },
];

// devices of the gateway's plant that a write tag can follow (Gateway Devices)
const GW_DEVICES = [
  { area: 'ÁREA A', sector: 'SETOR A1', machine: 'MÁQUINA 02', asset: 'MOTOR', on: true, cad: 3600, svc: 'Vibration', sn: '00011', point: 'P1 - MOTOR LA', setup: 'VELOCIDADE - (1000/1600-4)', dir: 'H' },
  { area: 'ÁREA A', sector: 'SETOR A1', machine: 'MÁQUINA 02', asset: 'MOTOR', on: true, cad: 3600, svc: 'Vibration', sn: '00011', point: 'P1 - MOTOR LA', setup: 'ACELERAÇÃO - (2000/1600-4)', dir: 'H' },
  { area: 'ÁREA A', sector: 'SETOR A1', machine: 'MÁQUINA 02', asset: 'BOMBA', on: true, cad: 3600, svc: 'Vibration', sn: '00012', point: 'P3 - BOMBA LA', setup: 'VELOCIDADE - (1000/1600-4)', dir: 'V' },
  { area: 'ÁREA B', sector: 'SETOR B1', machine: 'MÁQUINA 07', asset: 'MOTOR 01', on: true, cad: 1800, svc: 'Vibration', sn: '00013', point: 'P1 - MOTOR LA', setup: 'VELOCIDADE - (1000/1600-4)', dir: 'A' },
  { area: 'ÁREA B', sector: 'SETOR B1', machine: 'MÁQUINA 07', asset: 'MOTOR 01', on: true, cad: 1800, svc: 'Temperature', sn: '00014', point: 'T1 - MOTOR', setup: '-', dir: '-' },
];
const WRITE_PICK = 0;                                     // the row chosen in the examples

// the plant in the PdM Plan tree (level 1 plant ... 5 asset)
const TREE = [
  { t: 'ÁREA A', kids: [{ t: 'SETOR A1', kids: [{ t: 'MÁQUINA 02', kids: [{ t: 'MOTOR' }, { t: 'BOMBA' }] }] }] },
  { t: 'ÁREA B', kids: [{ t: 'SETOR B1', kids: [{ t: 'MÁQUINA 07', kids: [{ t: 'MOTOR 01', id: 'm01' }, { t: 'REDUTOR 01' }] }, { t: 'MÁQUINA 15', kids: [{ t: 'COMPRESSOR' }] }] }] },
  { t: 'ÁREA C', kids: [] },
];
// devices already linked on MOTOR 01
const LINKED = ['00013 - AXON HD', '00014 - NANO TEMP'];

// the friendly names of the examples
const REF = { temp: 'maquina07_temperatura', vibW: 'maquina02_vibracao_rms', speedR: 'maquina07_velocidade', speedW: 'maquina07_velocidade_rms' };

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
  const fn = { home: pageHome, dashboard: pageDashboard, opc: pageOpc, tree: pageTree, treemap: pageTreemap, analyzer: pageAnalyzer }[p.id];
  return fn(p);
}
