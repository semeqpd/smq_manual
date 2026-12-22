// PdM Plan: the parts of the manual and the example data shown on the portal (made up).

const MODULE = 'pdm';

const PARTS = [
  { n: 1, name: () => L('Onde acessar', 'Where'), from: 0, color: '#f472b6' },
  { n: 2, name: () => L('Árvore', 'Tree'), from: 2, color: '#22d3ee' },
  { n: 3, name: () => L('Dispositivos do equipamento', 'Devices of the asset'), from: 8, color: '#a3e635' },
  { n: 4, name: () => L('Coleta e gateway', 'Collection and gateway'), from: 13, color: '#38bdf8' },
  { n: 5, name: () => L('Ações', 'Actions'), from: 16, color: '#f2b944' },
  { n: 6, name: () => L('Importar instalação', 'Import installation'), from: 23, color: '#fb923c' },
  { n: 7, name: () => L('Etiqueta dos Equip.', 'Asset Label'), from: 24, color: '#e879f9' },
  { n: 8, name: () => L('Vínculo Offline em Lote', 'Batch Offline Link'), from: 26, color: '#34d399' },
  { n: 9, name: () => L('Sleep Time', 'Sleep Time'), from: 28, color: '#a78bfa' },
  { n: 10, name: () => L('Rotas Lógicas', 'Logical Routes'), from: 30, color: '#facc15' },
  { n: 11, name: () => L('Modelos de Relatório', 'Report Models'), from: 32, color: '#fb7185' },
];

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
