// The timeline of Devices, in the order of the PDF: where it is, the
// dashboard and its charts, the grid that a click opens, the details of a
// device and of a gateway. One box per item; the examples say in their title
// what is being done.

const pageOf = D => D.s.page;

// a tab of the details: click it and show it
function* openTab(D, id) {
  yield* D.click(`#tab-${id}`, { ax: 0.5 });
  D.s.hover = null;
  pageOf(D).tab = id;
  yield* D.wait(600);
}

// close the window that is open (its X), with what to clear
function* closeModal(D, sel, clear) {
  D.clearNotes();
  yield* D.click(sel);
  D.s.hover = null;
  clear(pageOf(D));
  yield* D.wait(500);
}

const STEPS = [
  // ------------------------------------------------------------------------------- Onde acessar
  {
    title: () => L('Onde estão os Dispositivos', 'Where Devices is'),
    *run(D) {
      yield* D.wait(900);
      yield* menuTo(D, 'devices', 0, 'monitoring-dashboard');
      yield* D.note('#sub-monitoring-dashboard', T('Devices'), L(`No menu ${B(T('Devices'))}, em ${B(T('Monitoring'))}.`, `In the ${B(T('Devices'))} menu, under ${B(T('Monitoring'))}.`), { n: 1, point: false, side: 'right' });
      D.clearNotes();
      yield* D.click('#sub-monitoring-dashboard');
      yield* open(D, 'dashboard', { hover: null, grid: false });
      yield* D.note('#aside-monitoring-dashboard', T('Dashboard'), L('Indicadores dos dispositivos da planta.', 'Indicators of the devices of the plant.'), { n: 1 });
      yield* D.note('#aside-monitoring-details', T('Details'), L('Tudo de um sensor ou gateway, pelo número de série.', 'Everything about a sensor or gateway, by its serial number.'), { n: 2 });
      yield* D.note('#aside-monitoring-opc', T('Gateway OPC'), L('Integração com servidores OPC. Tem um manual próprio.', 'Integration with OPC servers. It has its own manual.'), { n: 3 });
      yield* D.note('#aside-monitoring-external-api', T('External API'), L('Integração com fornecedores externos, por API.', 'Integration with external suppliers, by API.'), { n: 4 });
      D.clearNotes();
      yield* D.wait(300);
    },
  },

  // ------------------------------------------------------------------------------- Painel
  {
    title: () => L('Painel: os dispositivos', 'Dashboard: the devices'),
    *run(D) {
      yield* D.wait(300);
      yield* D.note('#li-site', L('A planta', 'The plant'), L(`Escolha a corporação e a planta e clique em ${B(T('Search'))}.`, `Choose the corporation and the plant and click ${B(T('Search'))}.`), { n: 1 });
      yield* D.note('#card-dev-gauge', T('Device Availability'), L('Quantos sensores transmitiram nas últimas 24 horas e quantos não.', 'How many sensors transmitted in the last 24 hours and how many did not.'), { n: 2, ax: 0.5, ay: 0.5 });
      yield* D.note('#card-diagnosis', T('Device Diagnosis'), L('Por que os sensores pararam.', 'Why the sensors stopped.'), { n: 3, ax: 0.5, ay: 0.5 });
      yield* D.note('#device-history-card', TJ('History Device Availability'), L('Transmitindo e parados, mês a mês, nos últimos 6 meses.', 'Transmitting and stopped, month by month, in the last 6 months.'), { n: 4, ax: 0.5, ay: 0.5, side: 'left' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Diagnóstico de Dispositivos', 'Device Diagnosis'),
    *run(D) {
      yield* D.wait(300);
      const p = pageOf(D);
      yield* D.note('#diag-unavailable > legend', L('Parados', 'Stopped'), L('Sem transmissão há mais de 24 horas, e quanto são do total.', 'No transmission for more than 24 hours, and their share of the total.'), { n: 1 });
      const items = [
        ['battery', L('A última leitura teve bateria abaixo de 60.', 'The last reading had a battery below 60.')],
        ['gateway', L('O gateway da última leitura não gerou nenhum log.', 'The gateway of the last reading created no log.')],
        ['signal', L('A última leitura teve sinal abaixo de 30.', 'The last reading had a signal below 30.')],
        ['defect', L('A última leitura veio com valor inválido: temperatura muito negativa ou bateria negativa.', 'The last reading had an invalid value: a very negative temperature or a negative battery.')],
        ['no_history', L('Sensores que nunca transmitiram.', 'Sensors that never transmitted.')],
        ['unknown', L('Parados que não se encaixam nas outras causas.', 'Stopped ones that fit none of the other causes.')],
      ];
      let n = 2;
      for (const [key, text] of items) {
        const label = DIAG_ITEMS().find(x => x[0] === key)[1];
        p.hoverDiag = key;
        yield* D.note(`#diag-${key}`, label, text, { n: n++, ax: 0.3 });
      }
      p.hoverDiag = 'link';
      yield* D.note('#diag-link', TJ('Link'), L('Transmitindo em outra planta (perdidos) ou ainda sem planta (desvinculados).', 'Transmitting in another plant (misplaced) or not in any plant yet (unlinked).'), { n: n++, ax: 0.3 });
      p.hoverDiag = 'asset_off';
      yield* D.note('#diag-asset_off', TJ('Disabled Asset'), L('Sensores de equipamentos desativados. Não contam como parados.', 'Sensors of disabled assets. They do not count as stopped.'), { n: n++, ax: 0.3 });
      p.hoverDiag = null;
      D.clearNotes();
    },
  },
  {
    title: () => L('Painel: os gateways', 'Dashboard: the gateways'),
    *run(D) {
      yield* D.wait(300);
      yield* D.note('#gateway-gauge-div', T('Gateway Availability'), L('Quantos gateways transmitiram nas últimas 24 horas e quantos não.', 'How many gateways transmitted in the last 24 hours and how many did not.'), { n: 1, ax: 0.5, ay: 0.5 });
      yield* D.note('#card-tx', T('Transmission Activity'), L('Por gateway: as barras, quantos sensores diferentes ele recebeu; a linha, o sinal médio.', 'By gateway: the bars, how many different sensors it received; the line, the average signal.'), { n: 2, ax: 0.5, ay: 0.5 });
      yield* D.note('#gateway-history-card', T('History Gateway Availability'), L('Os gateways, mês a mês, nos últimos 6 meses.', 'The gateways, month by month, in the last 6 months.'), { n: 3, ax: 0.5, ay: 0.5, side: 'left' });
      D.clearNotes();
      yield* D.scroll(0);
    },
  },

  // ------------------------------------------------------------------------------- Gráficos
  {
    title: () => L('Usar os gráficos', 'Use the charts'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.hover('#device-gauge-svg [data-slice="0"]', { ax: 0.3, ay: 0.5 });
      p.hover = { chart: 'dev', k: 0 };
      yield* D.wait(500);
      yield* D.note('#device-gauge-chart', L('Passe o mouse', 'Hover'), L('Mostra o valor e a porcentagem da parte.', 'It shows the value and the percentage of the part.'), { n: 1, point: false, side: 'right' });
      p.hover = null;
      yield* D.hover('#device-gauge-svg [data-slice="1"]', { ax: 0.5, ay: 0.5 });
      p.hover = { chart: 'dev', k: 1 };
      yield* D.wait(500);
      yield* D.note('#device-gauge-chart', L('Clique', 'Click'), L('Abre a lista dos dispositivos dessa parte. Os itens do diagnóstico também abrem.', 'It opens the list of the devices of that part. The diagnosis items open one too.'), { n: 2, point: false, side: 'right' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: ver os sensores parados', 'Example: see the stopped sensors'),
    *run(D) {
      const p = pageOf(D);
      yield* D.click('#device-gauge-svg [data-slice="1"]', { ax: 0.5, ay: 0.5 });
      p.hover = null; D.s.hover = null;
      p.grid = true; p.filtersOpen = false; p.search = ''; p.searchGo = '';
      yield* D.wait(800);
      yield* D.note('#modal-grid .modal-grid-title', L('A lista', 'The list'), L('Os sensores parados, com o diagnóstico de cada um.', 'The stopped sensors, with the diagnosis of each one.'), { n: 1 });
      yield* D.click('#filters-toggle', { ax: 0.3 });
      D.s.hover = null; p.filtersOpen = true;
      yield* D.wait(600);
      yield* D.note('#filter-fieldset', T('Filters'), L('Filtram a lista por local, número de série e diagnóstico.', 'They filter the list by location, serial number and diagnosis.'), { n: 2, ax: 0.15, ay: 0.12 });
      yield* D.note('#gf-diagnosis', T('Diagnosis'), L('Já vem com as causas da parte clicada.', 'It comes with the causes of the part you clicked.'), { n: 3 });
      yield* D.note('#btn-clear-filter', T('Clear Filters'), L('Volta a lista inteira.', 'Brings back the whole list.'), { n: 4 });
      D.clearNotes();
      yield* D.click('#filters-toggle', { ax: 0.3 });
      D.s.hover = null; p.filtersOpen = false;
      yield* D.wait(500);
      yield* D.note('#btn-export', TJ('Export'), L('Baixa a lista em Excel.', 'Downloads the list in Excel.'), { n: 2 });
      yield* D.note('#grid-to-export thead th:nth-child(8)', TJ('Diagnosis'), L('A causa da parada de cada sensor.', 'Why each sensor stopped.'), { n: 3 });
      yield* D.note('#grid-to-export thead th:nth-child(12)', TJ('Last Transmission'), L('Quando ele transmitiu pela última vez.', 'When it last transmitted.'), { n: 4 });
      D.unnote();
      yield* typeIn(D, '#grid-search', DEVICE.sn, v => { p.search = v; }, { cps: 10 });
      yield* D.wait(300);
      p.searchGo = p.search;
      D.s.caret = null; D.s.focus = null;
      yield* D.wait(400);
      yield* D.note('#grid-search', L('Pesquisar', 'Search'), L('Digite e tecle Enter para achar um registro.', 'Type and press Enter to find a record.'), { n: 5 });
      yield* D.note(`#goto-${DEVICE.sn}`, TJ('Detail'), L('Abre os detalhes do sensor.', 'Opens the details of the sensor.'), { n: 6 });
      D.clearNotes();
      yield* D.click(`#goto-${DEVICE.sn}`);
      yield* open(D, 'details', { sn: DEVICE.sn, kind: 'device', fromGrid: true, loadingDev: true, found: false });
      yield* D.wait(900);
      const q = pageOf(D);
      q.loadingDev = false; q.found = true; q.fromGrid = false; q.tab = 'metrics';
      yield* D.wait(600);
    },
  },

  // ------------------------------------------------------------------------------- Detalhes
  {
    title: () => L('Detalhes do dispositivo', 'Device details'),
    *run(D) {
      yield* D.wait(300);
      yield* D.note('#serial-number', T('Serial Number'), L('Veio da lista. Pelo menu, digite o número e tecle Enter.', 'It came from the list. From the menu, type the number and press Enter.'), { n: 1 });
      yield* D.note('#dev-info', L('O dispositivo', 'The device'), L('Tipo, número de série, base, modelo, processamento, fabricação e versão.', 'Type, serial number, base, model, processing, manufacturing and version.'), { n: 2, ax: 0.5, ay: 0.4 });
      yield* D.note('#dev-location', TJ('Location'), L('Onde ele está: corporação, planta, área, setor, conjunto e equipamento.', 'Where it is: corporation, plant, area, sector, machine and asset.'), { n: 3, ax: 0.5, ay: 0.5, side: 'below' });
      yield* D.note('#dev-status', L('Situação', 'Status'), L('ONLINE ou OFFLINE e a bateria da última leitura.', 'ONLINE or OFFLINE and the battery of the last reading.'), { n: 4, side: 'left' });
      yield* D.note('#detail-tabs .nav-tabs', L('As abas', 'The tabs'), L('O resto das informações, por assunto.', 'The rest of the information, by subject.'), { n: 5, ax: 0.3 });
      D.clearNotes();
    },
  },
  {
    title: () => L('As abas do dispositivo', 'The device tabs'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.note('#cc-batteryChart', TJ('Battery Level'), L('A bateria de cada leitura, em %.', 'The battery of each reading, in %.'), { n: 1, ax: 0.5, ay: 0.4 });
      yield* D.note('#cc-signalChart', TJ('Signal Intensity'), L('O sinal de cada leitura, em dBm.', 'The signal of each reading, in dBm.'), { n: 2, ax: 0.5, ay: 0.4 });
      yield* D.note('#cc-transmissionChart', TJ('Transmission Time'), L('Quanto durou cada transmissão, em ms.', 'How long each transmission took, in ms.'), { n: 3, ax: 0.5, ay: 0.4, side: 'left' });
      yield* D.note('#batteryChart-stats', L('Mínimo, média e máximo', 'Minimum, average and maximum'), L('Do período de cada gráfico.', 'Of the period of each chart.'), { n: 4 });
      D.clearNotes();
      yield* D.scroll(0);
      yield* openTab(D, 'location');
      yield* D.note('#location-section .photo-gallery', TJ('Images'), L('As fotos da instalação: o sensor, a placa e o equipamento depois.', 'The photos of the installation: the sensor, the plate and the asset afterwards.'), { n: 1, ax: 0.3, ay: 0.5 });
      D.clearNotes();
      yield* D.click('#photo-installed');
      D.s.hover = null; p.image = 'installed';
      yield* D.wait(700);
      yield* D.note('#modal-detail-image .modal-content', L('Ampliar', 'Enlarge'), L('Clique numa foto para vê-la grande.', 'Click a photo to see it large.'), { kind: 'tip', point: false, side: 'right' });
      yield* closeModal(D, '#img-close', q => { q.image = null; });
      yield* openTab(D, 'parameters');
      yield* D.note('#params-section', TJ('Parameters'), L('A configuração do sensor, conforme o modelo dele.', 'The configuration of the sensor, as its model has it.'), { n: 1, ax: 0.3, ay: 0.3 });
      yield* D.note(`#info${PARAMS[0].id}`, L('Limites', 'Limits'), L('No ícone, a descrição e os valores mínimo e máximo.', 'On the icon, the description and the minimum and maximum values.'), { n: 2 });
      yield* openTab(D, 'param-history');
      D.clearNotes();
      yield* D.note('#param-history-section .param-history-item', TJ('Parameter History'), L('Cada dia em que os parâmetros mudaram, e quantos.', 'Each day the parameters changed, and how many.'), { n: 1, side: 'below' });
      yield* openTab(D, 'logs');
      D.clearNotes();
      yield* D.note('#log-search', L('Filtros', 'Filters'), L('Uma data, um período, ou Hoje.', 'A date, a period, or Today.'), { n: 1, ax: 0.3, ay: 0.5 });
      yield* D.note('#logs-list', L('Os dias', 'The days'), L('Um cartão por dia com registros.', 'One card for each day with records.'), { n: 2, ax: 0.2, ay: 0.5 });
      D.clearNotes();
      yield* D.click(`#log-${LOG_DAYS[0]}`);
      D.s.hover = null; p.logModal = { kind: 'device', date: LOG_DAYS[0] };
      yield* D.wait(700);
      yield* D.note('#logDetailsModal .modal-content', TJ('Log Details'), L('As leituras do dia, uma a uma.', 'The readings of the day, one by one.'), { kind: 'tip', point: false, side: 'right' });
      yield* closeModal(D, '#log-close', q => { q.logModal = null; });
      yield* openTab(D, 'device-history');
      yield* D.note('#tab-device-history', 'Device History', L('Quando o sensor foi criado e vinculado, onde e por quem.', 'When the sensor was created and linked, where and by whom.'), { n: 1, side: 'right' });
      D.clearNotes();
    },
  },

  // ------------------------------------------------------------------------------- Gateway
  {
    title: () => L('Exemplo: ver os detalhes de um gateway', 'Example: see the details of a gateway'),
    *run(D) {
      yield* D.wait(300);
      yield* D.click('#aside-monitoring-details .nav-link');
      yield* open(D, 'details', { sn: '', kind: 'device', found: false });
      const p = pageOf(D);
      yield* typeIn(D, '#serial-number', GATEWAY.sn, v => { p.sn = v; }, { cps: 8 });
      D.s.caret = null; D.s.focus = null;
      yield* D.click('#button-select-device');
      D.s.hover = null; p.dd = true;
      yield* D.wait(500);
      yield* D.note('#dropdown-select-device', L('Dispositivo ou Gateway', 'Device or Gateway'), L(`Escolha ${B(T('Gateway'))}. A busca começa na hora.`, `Choose ${B(T('Gateway'))}. The search starts at once.`), { n: 1, side: 'right' });
      D.unnote();
      yield* D.click('#dd-gateway');
      D.s.hover = null; p.dd = false; p.kind = 'gateway'; p.loadingDev = true;
      yield* D.wait(1000);
      p.loadingDev = false; p.found = true; p.tab = 'metrics';
      yield* D.wait(600);
      yield* D.note('#dev-info', L('O gateway', 'The gateway'), L('Modelo, número de série, versão e fabricação.', 'Model, serial number, version and manufacturing.'), { n: 2, ax: 0.4, ay: 0.4 });
      yield* D.note('#dev-location', TJ('Location'), L('A corporação e a planta.', 'The corporation and the plant.'), { n: 3, side: 'left' });
      yield* D.note('#cc-transmissionsChart', TJ('Number Transmissions'), L('Quantas transmissões ele recebeu por dia.', 'How many transmissions it received each day.'), { n: 4, ax: 0.5, ay: 0.4 });
      yield* D.note('#cc-deviceCountChart', TJ('Distinct Devices'), L('Quantos sensores diferentes transmitiram por ele.', 'How many different sensors transmitted through it.'), { n: 5, ax: 0.5, ay: 0.4, side: 'left' });
      D.clearNotes();
      yield* D.scroll(0);
      yield* openTab(D, 'logs');
      yield* D.note('#log-section', 'Log', L('Os registros do gateway, por data.', 'The records of the gateway, by date.'), { n: 1, ax: 0.2, ay: 0.2 });
      D.clearNotes();
      yield* D.click(`#gws-${LOG_DAYS[0]}`);
      D.s.hover = null; p.logModal = { kind: 'gateway', date: LOG_DAYS[0] };
      yield* D.wait(700);
      yield* D.note('#logDetailsModal .modal-content', TJ('Log Details'), L('Clique num cartão para ver os registros dele.', 'Click a card to see its records.'), { kind: 'tip', point: false, side: 'right' });
      yield* closeModal(D, '#log-close', q => { q.logModal = null; });
      yield* D.wait(400);
    },
  },
];
