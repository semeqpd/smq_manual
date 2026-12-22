// The DataCollect app, from its PDF (the only source). The phone is real HTML (app/app.css); every screen is a
// function of D.s.v, "the view" (screens.js), and the steps change it. All the data is fictitious.
//
// Themes: the pictures of the PDF come from two versions of the app, one blue (b) and one navy (n). Each screen
// has the theme of its picture (v.th). The PDF has no English pictures: those labels are translations.

const PARTS = [
  { n: 1, name: () => L('Instalar', 'Install'), from: 0, color: '#38bdf8' },
  { n: 2, name: () => 'Login', from: 1, color: '#f2b944' },
  { n: 3, name: () => L('Configurações', 'Settings'), from: 4, color: '#a78bfa' },
  { n: 4, name: () => 'Download', from: 5, color: '#34d399' },
  { n: 5, name: () => L('Filtros', 'Filters'), from: 6, color: '#fb7185' },
  { n: 6, name: () => L('Vibração', 'Vibration'), from: 9, color: '#38bdf8' },
  { n: 7, name: () => L('Óleo', 'Oil'), from: 19, color: '#f2b944' },
  { n: 8, name: () => L('Termografia', 'Thermography'), from: 29, color: '#fb923c' },
  { n: 9, name: () => L('Ultrassom', 'Ultrasound'), from: 38, color: '#a78bfa' },
  { n: 10, name: () => L('Sensitiva', 'Sensitive'), from: 42, color: '#34d399' },
  { n: 11, name: () => L('Restaurar', 'Restore'), from: 45, color: '#60a5fa' },
  { n: 12, name: () => L('Regras', 'Rules'), from: 46, color: '#e879f9' },
];

const USER = 'USUARIO.USUARIO', PLANT = 'M-PED MOBILE';
const TECH = {
  vib: { name: () => L('VIBRAÇÃO', 'VIBRATION'), count: () => L('Pontos coletados', 'Collected points') },
  oil: { name: () => L('ÓLEO', 'OIL'), count: () => L('Amostras', 'Samples') },
  tel: { name: () => L('TEMPERATURA ELÉTRICA', 'ELECTRICAL TEMPERATURE'), count: () => L('Termografia', 'Thermography') },
  tme: { name: () => L('TEMPERATURA MECÂNICA', 'MECHANICAL TEMPERATURE'), count: () => L('Termografia', 'Thermography') },
  tmp: { name: () => L('TEMPERATURA', 'TEMPERATURE'), count: () => L('Termografia', 'Thermography') },
  ult: { name: () => L('ULTRASSOM', 'ULTRASOUND'), count: () => L('Ultrassons', 'Ultrasounds') },
  sen: { name: () => L('SENSITIVA', 'SENSITIVE'), count: () => L('Coletados', 'Collected') },
};

// the tree: [id, name, level, kind] (f: folder, p: point, d: direction)
const dirs = p => [[p + 'v', () => 'V', 5, 'd'], [p + 'h', () => 'H', 5, 'd'], [p + 'a', () => 'A', 5, 'd']];
const TREE = [
  ['a', () => L('ÁREA A', 'AREA A'), 0, 'f'],
  ['a1', () => L('SETOR A1', 'SECTOR A1'), 1, 'f'],
  ['m1', () => L('MÁQUINA 01', 'MACHINE 01'), 2, 'f'],
  ['mot', () => 'MOTOR', 3, 'f'],
  ['p1', () => 'M1OC', 4, 'p'], ...dirs('p1'),
  ['p2', () => 'M2OC', 4, 'p'], ...dirs('p2'),
  ['bom', () => L('BOMBA', 'PUMP'), 3, 'f'],
  ['red', () => L('REDUTOR', 'GEARBOX'), 3, 'f'],
  ['b', () => L('ÁREA B', 'AREA B'), 0, 'f'],
  ['b1', () => L('SETOR B1', 'SECTOR B1'), 1, 'f'],
  ['m2', () => L('MÁQUINA 02', 'MACHINE 02'), 2, 'f'],
  ['ven', () => L('VENTILADOR', 'FAN'), 3, 'f'],
  ['c', () => L('ÁREA C', 'AREA C'), 0, 'f'],
];
const OPEN3 = ['a', 'a1', 'm1'];

// the colours of the badges, in the order of priority of the PDF (the first wins)
const BADGE = [
  ['pend', '#9b9b9b'], ['juser', '#f52cf0'], ['jsys', '#8a1ff5'], ['obs', '#cfe6fa'], ['late', '#a3cbee'],
  ['mod', '#86dcf5'], ['rec', '#1e88f5'], ['ok', '#35c25a'],
];

const REASONS = [
  () => L('EM MANUTENÇÃO', 'UNDER MAINTENANCE'), () => L('ACESSO IMPOSSIBILITADO', 'ACCESS NOT POSSIBLE'),
  () => L('NÃO LIBERADO PELA PRODUÇÃO', 'NOT RELEASED BY PRODUCTION'), () => L('SEM PRODUÇÃO', 'NO PRODUCTION'),
  () => L('CICLO RÁPIDO', 'FAST CYCLE'), () => L('REAGENDADO PELA UNIDADE', 'RESCHEDULED BY THE SITE'),
  () => L('REAGENDADO PELA SEMEQ', 'RESCHEDULED BY SEMEQ'), () => L('ENTRESSAFRA', 'OFF-SEASON'),
  () => L('INSTALAÇÃO NÃO CONCLUÍDA', 'INSTALLATION NOT FINISHED'),
];

const QUESTIONS = [
  () => L('Há ruídos anormais, como batidas, chiados, estalos ou aumento de ruído em relação ao padrão habitual?', 'Are there abnormal noises, such as knocks, hisses, clicks or more noise than usual?'),
  () => L('Observa vazamentos (óleo, água, ar, etc.), corrosão, trincas, sujeira excessiva ou sinais visíveis de desgaste?', 'Do you see leaks (oil, water, air, etc.), corrosion, cracks, too much dirt or visible signs of wear?'),
  () => L('Existe vibração perceptível próximo ao equipamento, componentes com superaquecimento ou folgas excessivas?', 'Is there noticeable vibration near the asset, overheated components or excessive looseness?'),
  () => L('Identifica odores de queimado, óleo, contaminação, umidade ou mofo próximos ao equipamento?', 'Do you notice smells of burning, oil, contamination, moisture or mold near the asset?'),
  () => L('Percebe oscilação de desempenho, consumo de energia acima do normal, alarmes frequentes ou travamentos ocasionais?', 'Do you notice unstable performance, higher energy use than normal, frequent alarms or occasional jams?'),
  () => L('Os elementos de fixação (parafusos, porcas, chumbadores, suportes) apresentam sinais de desgaste, oxidação ou afrouxamento?', 'Do the fasteners (screws, nuts, anchor bolts, supports) show wear, rust or loosening?'),
  () => L('Faltam proteções (tampas, grades, carenagens) ou o ambiente ao redor está desorganizado e inseguro?', 'Are guards missing (covers, grids, casings) or is the area around it untidy and unsafe?'),
];

const SAMPLE_AT = () => ['Minimes', L('Lubrificante substituído', 'Lubricant replaced'), L('Bocal de abastecimento', 'Filling nozzle'), L('Dreno', 'Drain'), 'Pitot', L('Bomba de sucção', 'Suction pump')];

function INIT_STATE() {
  return {
    cur: { x: 768, y: 430, down: false }, page: { id: 'app' },
    scroll: 0, hover: null, focus: null, caret: null, typing: false, note: null, marks: [],
    loading: false, urlTyping: null, act: -1, inner: {}, innerX: {},
    v: { scr: 'store', th: 'b' }, prev: null, nk: 1, dir: 1, tap: null,
  };
}
