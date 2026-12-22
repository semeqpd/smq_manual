// Devices: the parts of the manual and the example data shown on the portal (made up).
const MODULE = 'devices';
const PARTS = [
  { n: 1, name: () => L('Onde acessar', 'Where'), from: 0, color: '#f472b6' },
  { n: 2, name: () => L('Painel', 'Dashboard'), from: 1, color: '#f2b944' },
  { n: 3, name: () => L('Gráficos', 'Charts'), from: 4, color: '#2dd4bf' },
  { n: 4, name: () => L('Detalhes', 'Details'), from: 6, color: '#4f8bff' },
  { n: 5, name: () => L('Gateway', 'Gateway'), from: 8, color: '#a78bfa' },
  { n: 6, name: () => L('OPC Gateway', 'OPC Gateway'), from: 9, color: '#fb923c' },
];

// the device opened in the details (the first row: battery)
const SENSOR = {
  sn: '00001', type: 'AXON HD', base: 'B2', model: 'HD-3', proc: 'Edge', made: '2024-05-20', version: '4.2.1',
  battery: 52, online: false,
  loc: { corp: 'SEMEQ', site: 'SEMEQ - M-PED MOBILE', area: 'ÁREA A', sector: 'SETOR A1', machine: 'MÁQUINA 02', asset: 'MOTOR' },
};
// the gateway opened in the details
const GATEWAY = { sn: '0000', part: 'SMART BRIDGE', version: '2.8.0', made: '2024-02-08' };

// 30 days of the device's metrics, up to its last transmission (13/12)
const METRICS = (() => {
  const n = 29, out = { battery: [], signal: [], time: [] };
  for (let k = 0; k < n; k++) {
    out.battery.push(+(78 - k * 0.9 - (k > 24 ? (k - 24) * 0.6 : 0)).toFixed(1));
    out.signal.push(+(-68 - 4 * Math.sin(k / 3) - (k % 5) * 0.8).toFixed(1));
    out.time.push(Math.round(1900 + 260 * Math.sin(k / 2.3) + (k % 4) * 45));
  }
  return out;
})();
// the gateway's metrics in the same days
const GW_METRICS = (() => {
  const n = 29, out = { tx: [], signal: [], devices: [] };
  for (let k = 0; k < n; k++) {
    out.tx.push(Math.round(820 + 60 * Math.sin(k / 2) + (k % 6) * 9));
    out.signal.push(+(-61 - 3 * Math.sin(k / 4)).toFixed(1));
    out.devices.push(38 - (k % 7 === 3 ? 2 : 0) - (k > 26 ? 1 : 0));
  }
  return out;
})();
// the device's parameters (the template of the device)
const PARAMS = [
  { id: '_sleep', pt: 'Tempo de espera', en: 'Sleep time', unit: 's', v: 3600, min: 60, max: 86400 },
  { id: '_range', pt: 'Faixa de aceleração', en: 'Acceleration range', unit: 'g', v: 16, min: 2, max: 16 },
  { id: '_rate', pt: 'Taxa de amostragem', en: 'Sampling rate', unit: 'Hz', v: 3200, min: 400, max: 25600 },
  { id: '_samples', pt: 'Número de amostras', en: 'Number of samples', unit: 'u', v: 4096, min: 1024, max: 16384 },
];
