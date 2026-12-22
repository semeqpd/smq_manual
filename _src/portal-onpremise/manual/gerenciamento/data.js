// Management: the parts of the manual and the example data shown on the portal (made up).

const MODULE = 'management';

const PARTS = [
  { n: 1, name: () => L('Onde acessar', 'Where'), from: 0, color: '#f472b6' },
  { n: 2, name: () => L('Visão Geral', 'Overview'), from: 2, color: '#22d3ee' },
  { n: 3, name: () => L('Usuários', 'Users'), from: 3, color: '#a78bfa' },
  { n: 4, name: () => L('Corporação', 'Corporation'), from: 6, color: '#a3e635' },
  { n: 5, name: () => L('Plantas', 'Sites'), from: 7, color: '#38bdf8' },
  { n: 6, name: () => L('Templates', 'Templates'), from: 9, color: '#f2b944' },
  { n: 7, name: () => L('Rolamentos', 'Bearings'), from: 17, color: '#e879f9' },
  { n: 8, name: () => L('MTE', 'MTE'), from: 20, color: '#facc15' },
  { n: 9, name: () => L('Dispositivos', 'Devices'), from: 22, color: '#34d399' },
  { n: 10, name: () => L('Gateways', 'Gateways'), from: 26, color: '#fb923c' },
];

// --- Templates: the techniques (columns) and the asset types (rows) ------------------------------
const TPL_SVC = () => [[1, L('Vibração', 'Vibration')], [2, L('Temperatura', 'Temperature')], [5, L('Elétrica', 'Electric')], [7, L('Pressão', 'Pressure')], [8, L('Ultrassom', 'Ultrasound')], [9, L('Sensitiva', 'Sensitive')]];
// state of a technique's template: dark (default, read only), info (default), primary (custom); none: empty
const RO = { 1: 'dark', 2: 'dark', 5: 'dark', 7: 'dark' };
const TPL_ROWS = () => [
  { g: 'compressor', t: L('COMPRESSOR GENÉRICO', 'GENERIC COMPRESSOR'), s: RO },
  { g: 'fan', t: L('EXAUSTOR GENÉRICO', 'GENERIC FAN'), s: RO },
  { g: 'gearbox', t: L('REDUTOR GENÉRICO', 'GENERIC GEARBOX'), s: RO },
  { g: 'motor', t: L('MOTOR GENÉRICO', 'GENERIC MOTOR'), s: RO },
  { g: 'motor', t: L('MOTOR DE ALTA ROTAÇÃO', 'HIGH SPEED MOTOR'), ed: true, s: { 1: 'info', 2: 'primary', 5: 'info', 7: 'info' } },
  { g: 'other', t: L('GENÉRICO', 'GENERIC'), s: RO },
  { g: 'pillow block', t: L('ROLAMENTO GENÉRICO', 'GENERIC BEARING'), s: RO },
  { g: 'pump', t: L('BOMBA GENÉRICA', 'GENERIC PUMP'), s: RO },
];
// the setups of each technique's template (getSetupDesc of templates/edit.js)
const VIB_SETUPS = [
  { type: 'VELOCIDADE', plot: 1000, lines: 1600, media: 4, lo: 10, hi: 1000, hp: 10, rms: [0, 4.5, 0, 7.1], pk: [0, 12, 0, 20], axis: 'XYZ' },
  { type: 'ACELERAÇÃO', plot: 12800, lines: 3200, media: 4, lo: 500, hi: 12800, hp: 5, rms: [0, 2, 0, 4], pk: [0, 8, 0, 14], axis: 'XYZ' },
  { type: 'ENVELOPE', plot: 5000, lines: 1600, media: 2, lo: 500, hi: 5000, hp: 500, rms: [0, 1.5, 0, 3], pk: [0, 5, 0, 9], axis: 'XY' },
];
const vibDesc = s => `${s.type} - (${s.plot}/${s.lines}-${s.media})`;
const ELEC_SETUPS = [
  { type: 'MCSA', i: 'I', ph: 'R', plot: 100, lines: 6400, rms: [0, 40, 0, 50], pk: [0, 110, 0, 140], sp: [0, -45, 0, -40] },
  { type: 'PARK', i: 'I', ph: 'R', plot: 100, lines: 3200, rms: [0, 40, 0, 50], pk: [0, 110, 0, 140], sp: [0, -45, 0, -40] },
  { type: 'WAVEFORM', i: 'V', ph: 'S', plot: 1000, lines: 1600, rms: [0, 230, 0, 250], pk: [0, 330, 0, 360], sp: [0, -40, 0, -35] },
  { type: 'IN RUSH', i: 'I', ph: 'T', plot: 500, lines: 800, rms: [0, 60, 0, 80], pk: [0, 170, 0, 220], sp: [0, -40, 0, -35] },
];
const elecDesc = s => `${s.type} - ${s.i + s.ph} - (${s.plot}/${s.lines})`;

// assets of the site, for the label list and other lists: area, sector, machine, criticality, asset
const ASSETS = [
  ['ÁREA A', 'SETOR A1', 'MÁQUINA 01', 'A', 'MOTOR'],
  ['ÁREA A', 'SETOR A1', 'MÁQUINA 01', 'A', 'REDUTOR'],
  ['ÁREA A', 'SETOR A1', 'MÁQUINA 02', 'B', 'MOTOR'],
  ['ÁREA A', 'SETOR A2', 'MÁQUINA 03', 'B', 'BOMBA'],
  ['ÁREA B', 'SETOR B1', 'MÁQUINA 04', 'A', 'MOTOR'],
  ['ÁREA B', 'SETOR B1', 'MÁQUINA 04', 'C', 'VENTILADOR'],
  ['ÁREA B', 'SETOR B2', 'MÁQUINA 05', 'C', 'COMPRESSOR'],
  ['ÁREA C', 'SETOR C1', 'MÁQUINA 06', 'B', 'MANCAL'],
];
// users of the corporation: name, username, email, governance level (1..4), profiles, active, can delete
const GOV = () => [L('Visualizador', 'Viewer'), L('Básico', 'Basic'), L('Análise', 'Analysis'), L('Gerente', 'Manager')];
const USERS = () => [
  [`${USER.first} ${USER.last}`, USER.username, USER.email, 4, [L('Gerenciador de Usuários', 'User Manager'), L('Gerenciador de Estrutura', 'Structure Manager')], true, false],
  ['Analista Exemplo', 'ANALISTA.EXEMPLO', 'analista.exemplo@suaempresa.com.br', 3, [L('Analista', 'Analyst'), L('Validador de Relatórios', 'Report Validator')], true, false],
  ['Tecnico Exemplo', 'TECNICO.EXEMPLO', 'tecnico.exemplo@suaempresa.com.br', 2, [L('Instalador', 'Installer')], true, false],
  ['Leitor Exemplo', 'LEITOR.EXEMPLO', 'leitor.exemplo@suaempresa.com.br', 1, [L('Visualizador de Relatórios', 'Report Viewer')], false, false],
  ['Novo Exemplo', 'NOVO.EXEMPLO', 'novo.exemplo@suaempresa.com.br', 1, [L('Visualizador de Análise', 'Analyst Viewer')], true, true],
];
const NEW_USER = { first: 'Operador', last: 'Exemplo', username: 'OPERADOR.EXEMPLO', email: 'operador.exemplo@suaempresa.com.br', phone: '(11) 90000-0000' };
// the governance levels of the PDF: level, profiles with their impact (0 low, 1 medium, 2 high, null not given)
const GOV_TABLE = () => [
  [1, [[L('Visualizador de Análise', 'Analyst Viewer'), 0], [L('Visualizador de Relatórios', 'Report Viewer'), 0], [L('Visualizador de Planejamento', 'Planning Viewer'), 0]]],
  [2, [[L('Instalador', 'Installer'), 1], [L('Implantador', 'Implanter'), 2], [L('Gerenciador de Notas', 'Notes Manager'), 0]]],
  [3, [[L('Analista', 'Analyst'), 2], [L('Ajustador de Limites', 'Limit Adjuster'), 2], [L('Validador de Relatórios', 'Report Validator'), 2]]],
  [4, [[L('Gerenciador de Gestão', 'Management Viewer'), 0], [L('Relatório Padrão', 'Default Report'), 1], [L('Gerenciador de Tempo de Repouso', 'Sleeptime Manager'), 2], [L('Gerenciador de Usuários', 'User Manager'), null], [L('Gerenciador de Estrutura', 'Structure Manager'), 2]]],
];

// sites: id, name, corporation, segment, country, zone, integration, active, can delete
const SITES = () => [
  ['1', SITE, CORP, L('ALIMENTOS', 'FOOD'), L('BRASIL', 'BRAZIL'), 'SAZ', false, true, false],
  ['2', SITE2, CORP, L('ALIMENTOS', 'FOOD'), L('BRASIL', 'BRAZIL'), 'SAZ', true, true, false],
  ['3', `${CORP} - PLANTA MODELO`, CORP, L('MINERAÇÃO', 'MINING'), L('BRASIL', 'BRAZIL'), 'SAZ', false, false, true],
];
const NEW_SITE = { name: 'SEMEQ - PLANTA NOVA', lat: '-23.5000', lng: '-46.6000' };
const SITE_TECHS = () => [L('VIBRAÇÃO', 'VIBRATION'), L('TEMPERATURA', 'TEMPERATURE'), L('TELEMETRIA', 'TELEMETRY'), L('ELÉTRICA', 'ELECTRIC'), L('PRESSÃO', 'PRESSURE'), L('ULTRASSOM', 'ULTRASOUND'), L('SENSITIVA', 'SENSITIVE')];

const MAKER = 'FABRICANTE EXEMPLO';
// bearings: code, manufacturer, BPFO, BPFI, BSF, FTF, linked
const BEARINGS = [['ROL-0001', MAKER, '3.58', '5.42', '2.36', '0.40', true], ['ROL-0002', MAKER, '3.05', '4.95', '1.99', '0.38', true], ['ROL-0003', 'FABRICANTE MODELO', '4.12', '6.88', '2.70', '0.41', false]];
const NEW_BEARING = ['ROL-0004', MAKER, '3.20', '4.80', '2.10', '0.39'];
// the file of bearings: state, code, manufacturer, type, BPFO, BPFI, BSF, FTF
const BEARING_FILE = [
  ['ready', 'ROL-0010', MAKER, 'ESFERAS', '3.58', '5.42', '2.36', '0.40'],
  ['ready', 'ROL-0011', MAKER, 'ESFERAS', '4.08', '5.92', '2.62', '0.41'],
  ['conflict', 'ROL-0003', 'FABRICANTE MODELO', 'ROLOS', '4.15', '6.85', '2.71', '0.41'],
  ['linked', 'ROL-0001', MAKER, 'ESFERAS', '3.60', '5.40', '2.36', '0.40'],
  ['unchanged', 'ROL-0002', MAKER, 'ESFERAS', '3.05', '4.95', '1.99', '0.38'],
];

// --- Operations > Devices and Gateways ---------------------------------------------------------------
// devices: where (index of ASSETS; null: not linked), type, base, model, version, process, serial number
const DEVS = [
  [0, 'AXON HD', 'STAINLESS HD', 'HD-3', '4.2.1', 'E', '00001'],
  [1, 'AXON HD', 'STAINLESS HD', 'HD-3', '4.2.1', 'E', '00002'],
  [2, 'AXON HD', 'STAINLESS HD', 'HD-3', '4.2.1', 'E', '00003'],
  [3, 'AXON VB', 'STAINLESS VB2', 'VB-2', '3.1.0', 'H', '00004'],
  [null, 'AXON HD', 'STAINLESS HD', 'HD-3', '4.2.1', 'E', '00005'],
  [null, 'AXON VB', 'STAINLESS VB2', 'VB-2', '3.1.0', 'H', '00006'],
];
const NEW_DEV = { model: 'HD-3', version: '4.2.1', proc: 'E', sn: '00007' };
// the options of the register window (its bases change with the type)
const DEV_TYPES = ['AXON VB', 'AXON TEMP. HUMID.', 'IOVIBE 3D', 'AXON MULTI. TEMP.', 'AXON HD', 'SMART BRIDGE'];
const DEV_BASES = { 0: ['STAINLESS VB2', 'NO BASE'], 4: ['STAINLESS HD', 'NO BASE'] };
// the file of devices: state, serial, type, base, model, process, version, calibration
const DEV_FILE = [
  ['ready', '00010', 'AXON HD', 'STAINLESS HD', 'HD-3', 'E', '4.2.1', 'insert'],
  ['ready', '00011', 'AXON HD', 'STAINLESS HD', 'HD-3', 'E', '4.2.1', 'insert'],
  ['ready', '00012', 'AXON VB', 'STAINLESS VB2', 'VB-2', 'H', '3.1.0', 'none'],
  ['conflict', '00001', 'AXON HD', 'STAINLESS HD', 'HD-3', 'E', '4.2.1', 'none'],
];
// the result of the parameters file: version, model, process, result
const PARAMS_RES = [['4.2.1', 'HD-3', 'E', 'inserted'], ['3.1.0', 'VB-2', 'H', 'updated'], ['3.0.0', 'VB-2', 'H', 'missing']];
// gateways: area, sector, hardware version, part number, OPC, linked, serial number
const GWS = [
  ['ÁREA A', 'SETOR A1', 'SMQ990', 'PN-0001', true, true, '0001'],
  ['ÁREA B', '-', 'SMQ990', 'PN-0001', false, true, '0002'],
  [null, null, 'SMQ990', 'PN-0001', false, false, '0003'],
];
const NEW_GW = { sn: '0004', version: 'SMQ990', pn: 'PN-0001' };
const GW_FILE = [['ready', '0010', 'SMQ990', 'PN-0001'], ['ready', '0011', 'SMQ990', 'PN-0001'], ['conflict', '0001', 'SMQ990', 'PN-0001']];
