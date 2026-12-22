// Management: the parts of the manual, the example data shown on the portal
// (made up) and the state the timeline starts from.

const PARTS = [
  { n: 1, name: () => L('Onde acessar', 'Where'), from: 0, color: '#f472b6' },
  { n: 2, name: () => L('Templates', 'Templates'), from: 2, color: '#f2b944' },
  { n: 3, name: () => L('Modelos de Relatório', 'Report Models'), from: 11, color: '#38bdf8' },
  { n: 4, name: () => L('Etiqueta dos Equipamentos', 'Asset Label'), from: 13, color: '#a78bfa' },
  { n: 5, name: () => L('Sleep Time', 'Sleep Time'), from: 15, color: '#34d399' },
  { n: 6, name: () => L('Status do Equipamento', 'Status Asset'), from: 17, color: '#fb7185' },
  { n: 7, name: () => L('Tarifador', 'Biller'), from: 19, color: '#f59e0b' },
  { n: 8, name: () => L('Imprimir Etiqueta', 'Print Label'), from: 20, color: '#22d3ee' },
  { n: 9, name: () => L('Baseline', 'Baseline'), from: 22, color: '#c084fc' },
  { n: 10, name: () => L('Status das Amostras', 'Samples Status'), from: 24, color: '#60a5fa' },
  { n: 11, name: () => L('Editar Amostra', 'Edit Samples'), from: 26, color: '#fbbf24' },
  { n: 12, name: () => L('Lubrificantes', 'Lubricants'), from: 28, color: '#4ade80' },
  { n: 13, name: () => L('Usuários', 'Users'), from: 30, color: '#f472b6' },
  { n: 14, name: () => L('Corporações', 'Corporations'), from: 33, color: '#a3e635' },
  { n: 15, name: () => L('Plantas', 'Sites'), from: 35, color: '#38bdf8' },
  { n: 16, name: () => L('Monitor de Dispositivos', 'Devices Monitor'), from: 38, color: '#fb923c' },
  { n: 17, name: () => L('Rolamentos', 'Bearings'), from: 39, color: '#e879f9' },
  { n: 18, name: () => 'MTE', from: 41, color: '#facc15' },
  { n: 19, name: () => L('Coleta de Óleo', 'Oil Collect'), from: 43, color: '#4ade80' },
];

const USER = { first: 'Usuario', last: 'Usuario', username: 'USUARIO.USUARIO', email: 'usuario.usuario@semeq.com' };
USER.fullName = `${USER.first} ${USER.last}`;
const CORP = 'SEMEQ';
const SITE_NAME = 'M-PED MOBILE';
const SITE = `${CORP} - ${SITE_NAME}`;

// --- Templates: the techniques (columns) and the asset types (rows) ------------------------------
// the column of a technique is its name as the portal keeps it
const TPL_SVC = [[1, 'vibration'], [2, 'temperature'], [3, 'telemetry'], [4, 'opd'], [5, 'electric'], [6, 'oil'], [7, 'pressure'], [8, 'ultrasound'], [9, 'sensitive']];
// state of a technique's template: dark (default, read only), info (default), primary (custom); none: empty
const TPL_ROWS = () => [
  { g: 'motor', t: L('MOTOR ELÉTRICO', 'ELECTRIC MOTOR'), ed: true, s: { 1: 'info', 2: 'info', 5: 'info', 7: 'info' } },
  { g: 'motor', t: L('MOTOR DE ALTA ROTAÇÃO', 'HIGH SPEED MOTOR'), ed: true, s: { 1: 'primary', 2: 'info' } },
  { g: 'gearbox', t: L('REDUTOR', 'GEARBOX'), ed: true, s: { 1: 'info', 2: 'info', 6: 'info' } },
  { g: 'pump', t: L('BOMBA CENTRÍFUGA', 'CENTRIFUGAL PUMP'), ed: true, s: { 1: 'info', 2: 'info', 7: 'primary' } },
  { g: 'compressor', t: 'COMPRESSOR', ed: true, s: { 1: 'info', 2: 'info', 6: 'info' } },
  { g: 'fan', t: L('VENTILADOR', 'FAN'), ed: true, s: { 1: 'info' } },
  { g: 'pillow block', t: L('MANCAL', 'PILLOW BLOCK'), ed: true, s: { 1: 'info', 2: 'info' } },
  { g: 'other', t: L('GENÉRICO', 'GENERIC'), ed: false, s: { 1: 'dark', 2: 'dark' } },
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
// the oil template: categories (setups) and their parameters, limits [red top, red bottom, yellow top, yellow bottom]
const OIL_SETUPS = () => [
  { t: 'GENERAL INFO', p: [[L('Aparência', 'Appearance'), ['-', '-', '-', '-']], [L('Crepitação', 'Crackle'), ['-', '-', '-', '-']]] },
  { t: 'LIFE-CYCLE', p: [[L('Viscosidade 40 °C', 'Viscosity 40 °C'), ['110', '90', '105', '95']], ['TAN', ['2', '-', '1.5', '-']], [L('Oxidação', 'Oxidation'), ['25', '-', '20', '-']]] },
  { t: 'CONTAMINATION', p: [[L('Água (Karl Fischer)', 'Water (Karl Fischer)'), ['500', '-', '300', '-']], [L('Glicol', 'Glycol'), ['0.1', '-', '0.05', '-']]] },
  { t: 'WEAR', p: [[L('Ferro (Fe)', 'Iron (Fe)'), ['100', '-', '60', '-']], [L('Cobre (Cu)', 'Copper (Cu)'), ['40', '-', '25', '-']], [L('Alumínio (Al)', 'Aluminum (Al)'), ['20', '-', '12', '-']], ['PQ-Index', ['150', '-', '80', '-']]] },
];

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
  const fn = { home: pageHome, templates: pageTemplates, reportModels: pageReportModels, assetLabel: pageAssetLabel, sleepTime: pageSleepTime, statusAsset: pageStatusAsset, biller: pageBiller, label: pageLabel, baseline: pageBaseline, samples: pageSamples, editSample: pageEditSample, lubricants: pageLubricants, users: pageUsers, createUser: pageCreateUser, corps: pageCorps, createCorp: pageCreateCorp, sites: pageSites, siteForm: pageSiteForm, monitor: pageMonitor, bearing: pageBearing, mteDown: pageMteDownload, mteUp: pageMteUpload, oil: pageOilCollect }[p.id];
  return fn(p);
}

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

// sensors installed on ASSETS (same index), for Sleep Time and the devices monitor
const SENSORS = ASSETS.map((a, i) => ({ sn: String(i + 1).padStart(5, '0'), type: 'AXON HD', model: 'HD-3', version: i === 5 ? '4.1.0' : '4.2.1', proc: 'Edge', sleep: i < 2 ? 3600 : 1800, last: `2026-12-${String(15 - (i % 3)).padStart(2, '0')} 0${i % 9}:${String(10 + i * 5).padStart(2, '0')}` }));
const SLEEP_MIN = 300, SLEEP_MAX = 86400;

// justifications of the site (examples; the portal reads them from its register)
const JUSTIFICATIONS = () => [L('Equipamento parado', 'Asset stopped'), L('Equipamento sem acesso', 'No access to the asset'), L('Equipamento em manutenção', 'Asset under maintenance')];

// Biller: collections by site, area and sector; columns as BILLER_COLS
const BILLER_COLS = ['Vibration', 'Phys/Chem', 'Spectrum', 'Ferrography', 'Part. Count', 'Ult. Electric', 'Ult. Leak', 'Ult. Mech.', 'Thermography', 'MCE'];
const BILLER = [
  { site: SITE, areas: [
    { area: 'ÁREA A', sectors: [{ sector: 'SETOR A1', v: [24, 6, 6, 2, 6, 0, 0, 4, 8, 2] }, { sector: 'SETOR A2', v: [12, 3, 3, 0, 3, 2, 0, 0, 4, 0] }] },
    { area: 'ÁREA B', sectors: [{ sector: 'SETOR B1', v: [18, 4, 4, 1, 4, 0, 3, 2, 6, 1] }, { sector: 'SETOR B2', v: [9, 0, 0, 0, 0, 0, 0, 2, 3, 0] }] },
    { area: 'ÁREA C', sectors: [{ sector: 'SETOR C1', v: [6, 2, 2, 0, 2, 0, 0, 0, 2, 0] }] }] },
  { site: `${CORP} - PLANTA DEMO`, areas: [
    { area: 'ÁREA A', sectors: [{ sector: 'SETOR A1', v: [15, 5, 5, 1, 5, 0, 2, 0, 5, 1] }] }] },
];

// oil baselines: sample, lubricant, manufacturer, batch, collected, updated, manufacturing, validity
const LUB = 'ÓLEO EXEMPLO ISO VG 68', MAKER = 'FABRICANTE EXEMPLO';
const BASELINES = [
  ['1-00001-0001', LUB, MAKER, 'L-0001', '2026-03-10', '2026-03-18', '2026-01-15', '2028-01-15'],
  ['1-00001-0002', 'ÓLEO EXEMPLO ISO VG 220', MAKER, 'L-0002', '2026-05-22', '2026-05-29', '2026-02-02', '2028-02-02'],
  ['1-00001-0003', 'GRAXA EXEMPLO EP2', MAKER, 'L-0003', '2026-09-04', '2026-09-11', '2026-06-20', '2027-06-20'],
];
// baseline limits: analysis value, red bottom, yellow bottom, yellow top, red top
const BSLN_LIMITS = () => [
  [L('Viscosidade 40 °C', 'Viscosity 40 °C'), '68.200', '58', '62', '75', '78'],
  ['TAN', '0.450', '', '', '1.5', '2'],
  [L('Água (Karl Fischer)', 'Water (Karl Fischer)'), '85.000', '', '', '300', '500'],
  [L('Ferro (Fe)', 'Iron (Fe)'), '2.000', '', '', '60', '100'],
  [L('Cobre (Cu)', 'Copper (Cu)'), '1.000', '', '', '25', '40'],
];

// Samples Status: asset index (ASSETS), sample, collected at, minutes since the previous collection, interval class, status
const SAMPLES = [
  [1, '1-00001-0009', '2026-12-14 09:12', 4, 'under_5', 'Collected'],
  [3, '1-00001-0008', '2026-12-12 10:40', 7, '5_to_10', 'In Transit'],
  [0, '1-00001-0007', '2026-12-10 08:05', 12, '10_to_20', 'In Transit'],
  [5, '1-00001-0006', '2026-12-05 14:30', 25, '20_or_more', 'In Processing'],
  [6, '1-00001-0005', '2026-11-28 11:15', 18, '10_to_20', 'Under Analysis'],
  [7, '1-00001-0004', '2026-11-20 15:50', 30, '20_or_more', 'Analyzed'],
  [4, '1-00001-0003', '2026-11-18 09:00', null, null, 'Justified'],
];
const SAMPLE_ST = { Justified: ['fa-file-circle-check', '#8F1FFF'], Collected: ['fa-hand-holding-droplet', '#1E90FF'], 'In Transit': ['fa-truck', '#F59E0B'], 'In Processing': ['fa-vials', '#74C69D'], 'Under Analysis': ['fa-chart-line', '#2D8A5B'], Analyzed: ['fa-circle-check', '#065D00'] };
const INTERVALS = [['under_5', 'Less than 5 min', '#C92A2A', '#FF5C5C'], ['5_to_10', '5 to 10 min', '#FACC15', '#FFD60A'], ['10_to_20', '10 to 20 min', '#E8590C', '#FF922B'], ['20_or_more', '20 min or more', '#2D8A5B', '#51CF66']];

// Edit Samples: the values of sample 1-00001-0004 (asset 7)
const EDIT_SAMPLE = '1-00001-0004';
const SAMPLE_VALUES = () => ({
  'life-cycle': [[L('Viscosidade 40 °C', 'Viscosity 40 °C'), '67.8'], [L('Viscosidade 100 °C', 'Viscosity 100 °C'), '8.7'], [L('Oxidação', 'Oxidation'), '12'], [L('Nitração', 'Nitration'), '6'], ['TAN', '0.52'], ['TBN', '-']],
  contamination: [['ISO 4406', '18/16/13'], [L('Água (Karl Fischer)', 'Water (Karl Fischer)'), '120'], [L('Glicol', 'Glycol'), '0'], [L('Sódio (Na)', 'Sodium (Na)'), '3']],
  wear: [[L('Ferro (Fe)', 'Iron (Fe)'), '18'], [L('Cobre (Cu)', 'Copper (Cu)'), '4'], [L('Alumínio (Al)', 'Aluminum (Al)'), '2'], [L('Cromo (Cr)', 'Chromium (Cr)'), '1'], [L('Chumbo (Pb)', 'Lead (Pb)'), '0'], ['PQ-Index', '22']],
});

// lubricants: manufacturer, name, type, viscosity 40 °C, 100 °C
const LUB_TYPES = () => [L('MINERAL', 'MINERAL'), L('SINTÉTICO', 'SYNTHETIC'), L('SEMISSINTÉTICO', 'SEMI-SYNTHETIC'), L('GRAXA', 'GREASE')];
const LUBRICANTS = () => [
  [MAKER, 'ÓLEO EXEMPLO ISO VG 68', LUB_TYPES()[0], '68', '8.7'],
  [MAKER, 'ÓLEO EXEMPLO ISO VG 220', LUB_TYPES()[0], '220', '19'],
  [MAKER, 'GRAXA EXEMPLO EP2', LUB_TYPES()[3], '-', '-'],
  ['FABRICANTE MODELO', 'ÓLEO MODELO SINT 46', LUB_TYPES()[1], '46', '7.9'],
];
const NEW_LUB = { name: 'ÓLEO EXEMPLO ISO VG 100', v40: '100', v100: '11.2' };

// users of the corporation: name, username, email, governance level (1..4), profiles, active, can delete
const GOV = () => [L('Visualizador', 'Viewer'), L('Básico', 'Basic'), L('Análise', 'Analysis'), L('Gerente', 'Manager')];
const USERS = () => [
  [`${USER.first} ${USER.last}`, USER.username, USER.email, 4, [L('Gerenciador de Usuários', 'User Manager'), L('Gerenciador de Estrutura', 'Structure Manager')], true, false],
  ['Analista Exemplo', 'ANALISTA.EXEMPLO', 'analista.exemplo@exemplo.com', 3, [L('Analista', 'Analyst'), L('Validador de Relatórios', 'Report Validator')], true, false],
  ['Tecnico Exemplo', 'TECNICO.EXEMPLO', 'tecnico.exemplo@exemplo.com', 2, [L('Instalador', 'Installer')], true, false],
  ['Leitor Exemplo', 'LEITOR.EXEMPLO', 'leitor.exemplo@exemplo.com', 1, [L('Visualizador de Relatórios', 'Report Viewer')], false, false],
  ['Novo Exemplo', 'NOVO.EXEMPLO', 'novo.exemplo@exemplo.com', 1, [L('Visualizador de Análise', 'Analyst Viewer')], true, true],
];
const NEW_USER = { first: 'Operador', last: 'Exemplo', username: 'OPERADOR.EXEMPLO', email: 'operador.exemplo@exemplo.com', phone: '(11) 90000-0000' };
// the governance levels of the PDF: level, profiles with their impact (0 low, 1 medium, 2 high, null not given)
const GOV_TABLE = () => [
  [1, [[L('Visualizador de Análise', 'Analyst Viewer'), 0], [L('Visualizador de Relatórios', 'Report Viewer'), 0], [L('Visualizador de Planejamento', 'Planning Viewer'), 0]]],
  [2, [[L('Instalador', 'Installer'), 1], [L('Implantador', 'Implanter'), 2], [L('Gerenciador de Notas', 'Notes Manager'), 0]]],
  [3, [[L('Analista', 'Analyst'), 2], [L('Ajustador de Limites', 'Limit Adjuster'), 2], [L('Validador de Relatórios', 'Report Validator'), 2]]],
  [4, [[L('Gerenciador de Gestão', 'Management Viewer'), 0], [L('Relatório Padrão', 'Default Report'), 1], [L('Gerenciador de Tempo de Repouso', 'Sleeptime Manager'), 2], [L('Gerenciador de Usuários', 'User Manager'), null], [L('Gerenciador de Estrutura', 'Structure Manager'), 2], [L('Gerenciador de API', 'API Manager'), 2]]],
];

// corporations: name, active, can delete
const CORPS = [[CORP, true, false], ['CORPORAÇÃO EXEMPLO', true, false], ['CORPORAÇÃO MODELO', false, true]];
const NEW_CORP = 'CORPORAÇÃO NOVA';

// sites: id, name, corporation, segment, country, zone, integration, active, can delete
const SITES = () => [
  ['1', SITE, CORP, L('ALIMENTOS', 'FOOD'), L('BRASIL', 'BRAZIL'), 'SAZ', false, true, false],
  ['2', `${CORP} - PLANTA DEMO`, CORP, L('ALIMENTOS', 'FOOD'), L('BRASIL', 'BRAZIL'), 'SAZ', true, true, false],
  ['3', 'CORPORAÇÃO EXEMPLO - PLANTA 01', 'CORPORAÇÃO EXEMPLO', L('MINERAÇÃO', 'MINING'), L('BRASIL', 'BRAZIL'), 'SAZ', false, false, true],
];
const NEW_SITE = { name: `${CORP} - PLANTA NOVA`, lat: '-23.5000', lng: '-46.6000' };
const SITE_TECHS = () => [TJ('Vibration'), TJ('Temperature'), TJ('Oil'), TJ('Ultrasound')];

// bearings: code, manufacturer, BPFO, BPFI, BSF, FTF, linked
const BEARINGS = [['ROL-0001', MAKER, '3.58', '5.42', '2.36', '0.40', true], ['ROL-0002', MAKER, '3.05', '4.95', '1.99', '0.38', true], ['ROL-0003', 'FABRICANTE MODELO', '4.12', '6.88', '2.70', '0.41', false]];
const NEW_BEARING = ['ROL-0004', MAKER, '3.20', '4.80', '2.10', '0.39'];

// MTE (electrical): motors of the example plant
const MTE_ROWS = () => ASSETS.slice(0, 5).map((a, i) => [a[0], a[1], a[2], L('MOTOR ELÉTRICO', 'ELECTRIC MOTOR'), a[4], `MTE-0000${i + 1}`]);
const MTE_ZIP = { name: 'MEDICOES-MTE-EXEMPLO.zip', size: '2.4 MB' };
// upload results: type, file, asset, MTE id, ok
const MTE_FILES = () => [['ONLINE_AC', 'MTEONLINE_00001_AC.txt', 'MTE-00001', '1001', true], ['ONLINE_AC', 'MTEONLINE_00002_AC.txt', 'MTE-00002', '1001', true], ['OFFLINE_DC', 'OFFLINE_00003_DC.txt', 'MTE-00003', '1002', false]];
// oil collect: assets with oil
const OIL_ROWS = () => ASSETS.slice(0, 4).map((a, i) => [a[0], a[1], a[2], a[4], L('REDUTOR', 'GEARBOX'), `2026-1${i % 2}-0${i + 3}`, `2026-1${i % 2}-1${i + 2}`]);
const OIL_POINTS = () => [TJ('Changed Lubricant'), TJ('Drain'), TJ('Pitot'), TJ('Minimes'), TJ('Supply Nozzle'), TJ('Suction Pump')];
