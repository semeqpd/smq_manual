// OPC: the parts of the manual. Its example data is in _shared/opc.js.
const MODULE = 'devices';
const PARTS = [
  { n: 1, name: () => L('Onde acessar', 'Where'), from: 0, color: '#f472b6' },
  { n: 2, name: () => L('Configuração OPC', 'OPC configuration'), from: 1, color: '#f2b944' },
  { n: 3, name: () => L('Lista do OPC', 'OPC list'), from: 3, color: '#2dd4bf' },
  { n: 4, name: () => L('Tags OPC', 'OPC tags'), from: 5, color: '#4f8bff' },
  { n: 5, name: () => L('Vínculo', 'Link'), from: 9, color: '#a78bfa' },
  { n: 6, name: () => L('Analisador', 'Analyzer'), from: 11, color: '#fb923c' },
];
