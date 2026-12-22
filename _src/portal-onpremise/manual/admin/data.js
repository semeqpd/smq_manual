// Admin: the parts of the manual and the example data (made up).

const PARTS = [
  { n: 1, name: () => L('Onde acessar', 'Where'), from: 0, color: '#f472b6' },
  { n: 2, name: () => L('Configuração SMTP', 'SMTP Config'), from: 3, color: '#f2b944' },
  { n: 3, name: () => L('Logs', 'Logs'), from: 6, color: '#38bdf8' },
  { n: 4, name: () => L('Configuração do gateway', 'Gateway Config'), from: 8, color: '#a78bfa' },
  { n: 5, name: () => L('Listas de acesso do gateway', 'Gateway Access Lists'), from: 11, color: '#34d399' },
  { n: 6, name: () => L('Configuração móvel', 'Mobile Config'), from: 14, color: '#fb923c' },
  { n: 7, name: () => L('Diagnóstico de filas', 'Queue Diagnosis'), from: 15, color: '#60a5fa' },
];

const SMTP = { host: 'smtp.suaempresa.com.br', port: '587', user: 'portal@suaempresa.com.br', from: 'portal@suaempresa.com.br', name: 'Portal OnPremise' };
const SMTP_PASS = 'xxxxxxxxxxxx';
const GW_NET = 'REDE-PLANTA';
const GW_ID = '0000';
const ARCHIVES = [['config-v3.tar', '15/12/2026, 09:40:12', '12/15/2026, 9:40:12 AM', '10.0 kB'], ['config-v2.tar', '02/12/2026, 14:05:47', '12/2/2026, 2:05:47 PM', '10.0 kB'], ['config-v1.tar', '01/12/2026, 21:30:05', '12/1/2026, 9:30:05 PM', '10.0 kB']];
