// The timeline of Management, in the order of the PDF: where it is, the side
// menu, then each tool. One box per item; the examples say in their title what
// is being done.

const pageOf = D => D.s.page;
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const TPL = () => ({ search: '', tpl: null, type: false, asideFull: true });

// open the template of row r, technique svc
function* openTpl(D, r, svc) {
  const p = pageOf(D);
  yield* D.click(`#tpl-${r}-${svc}`);
  p.tpl = { row: r, svc, setup: 0 }; D.s.hover = null;
  yield* D.wait(700);
}
function* closeTpl(D) {
  const p = pageOf(D);
  yield* D.revealIn('#modal-template', '#tpl-close');
  yield* D.click('#tpl-close');
  p.tpl = null; D.s.hover = null; D.s.inner = {};
  yield* D.wait(500);
}
function* pickSetup(D, k) {
  const p = pageOf(D);
  yield* D.click(`#setup-${k}`);
  p.tpl.setup = k; D.s.hover = null;
  yield* D.wait(600);
}

const STEPS = [
  // ------------------------------------------------------------------------------- Onde acessar
  {
    title: () => L('Onde está o Gerenciamento', 'Where Management is'),
    *run(D) {
      yield* D.wait(900);
      yield* D.hover('#nav-management > .nav-link', { ax: 0.4 });
      yield* D.note('#nav-management > .nav-link', T('Management'), L(`No menu de cima. Abre em ${B(T('Templates'))}.`, `In the top menu. It opens in ${B(T('Templates'))}.`), { n: 1, side: 'below' });
      D.clearNotes();
      yield* moduleHome(D, 'management', 'templates', TPL());
      yield* D.note('#navbarMenu', L('Menu de cima', 'Top menu'), L('Os módulos do portal.', 'The modules of the portal.'), { n: 1, side: 'below', point: false });
      yield* D.note('#aside-menu-toggle', L('Menu lateral', 'Side menu'), L('Muda conforme o módulo escolhido em cima.', 'It changes with the module chosen above.'), { n: 2, side: 'right' });
      yield* D.note('#table-templates_wrapper', L('Área de trabalho', 'Work area'), L('A tela da ferramenta escolhida.', 'The screen of the chosen tool.'), { n: 3, side: 'above', point: false });
      D.clearNotes();
    },
  },
  {
    title: () => L('O menu lateral', 'The side menu'),
    *run(D) {
      yield* D.wait(300);
      yield* D.note('#aside-group-registers', T('Registers'), L('Usuários, corporações, plantas, templates, lubrificantes e rolamentos.', 'Users, corporations, sites, templates, lubricants and bearings.'), { n: 1, side: 'right' });
      yield* D.note('#aside-group-collection', T('Collection'), L('Envio e baixa das coletas da MTE e coleta de óleo.', 'Upload and download of the MTE collections, and oil collection.'), { n: 2, side: 'right' });
      yield* D.note('#aside-group-oil-tools', T('Oil Tools'), L('Etiquetas das amostras e valores dos ensaios.', 'Sample labels and test values.'), { n: 3, side: 'right' });
      yield* D.note('#aside-group-operations', T('Operations'), L('Tarifador e monitor de dispositivos.', 'Biller and devices monitor.'), { n: 4, side: 'right' });
      yield* D.note('#aside-group-registers', L('Em outros módulos', 'In other modules'), L(`${B(T('PdM Plan'))}: Modelos de Relatório, Etiqueta, Sleep Time e Baseline. ${B(T('Analyze'))}: Status do equipamento. ${B(T('Results'))}: Status das amostras.`, `${B(T('PdM Plan'))}: Report Models, Asset Label, Sleep Time and Baseline. ${B(T('Analyze'))}: Status Asset. ${B(T('Results'))}: Samples Status.`), { n: 5, side: 'right', kind: 'warn', point: false });
      D.clearNotes();
    },
  },

  // ------------------------------------------------------------------------------- Templates
  {
    title: () => L('Templates: a tela', 'Templates: the screen'),
    *run(D) {
      yield* D.wait(300);
      yield* D.note('#table-templates', T('Templates'), L('Os parâmetros de medição de cada tipo de equipamento, por técnica.', 'The measuring parameters of each asset type, by technique.'), { n: 1, side: 'above', point: false });
      yield* D.note('#btn-add-new', T('Add New'), L('Cria um tipo de equipamento, com os seus templates.', 'Creates an asset type, with its templates.'), { n: 2, side: 'left' });
      yield* D.note('#table-templates_filter', L('Filtro', 'Filter'), L('Acha um template pelo texto.', 'Finds a template by text.'), { n: 3, side: 'left' });
      yield* D.note('#tpl-0-1', T('default'), L('O template padrão da técnica. Clique para abrir.', 'The default template of the technique. Click to open.'), { n: 4, side: 'below' });
      yield* D.note('#tpl-1-1', T('custom'), L('Um template alterado.', 'A changed template.'), { n: 5, side: 'below' });
      yield* D.note('#tpl-0-3', T('empty'), L('Vazio: não há template para a técnica.', 'Empty: there is no template for the technique.'), { n: 6, side: 'below', kind: 'warn' });
      yield* D.note('#tpl-type-0', L('Editar', 'Edit'), L('Muda os nomes do tipo de equipamento.', 'Changes the names of the asset type.'), { n: 7, side: 'right' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Templates: novo tipo de equipamento', 'Templates: new asset type'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.click('#btn-add-new');
      p.type = true; D.s.hover = null;
      yield* D.wait(600);
      yield* D.note('#type-group', T('Asset Group'), L('O grupo: motor, redutor, bomba…', 'The group: motor, gearbox, pump…'), { n: 1, side: 'right' });
      yield* D.note('#type-names', T('Asset Type'), L('O nome em cada idioma.', 'The name in each language.'), { n: 2, side: 'right' });
      yield* D.note('#save-type', T('Save'), L('Liberado com os campos preenchidos.', 'Enabled when the fields are filled.'), { n: 3, side: 'above' });
      D.clearNotes();
      yield* D.click('#type-close');
      p.type = false; D.s.hover = null;
      yield* D.wait(500);
    },
  },
  {
    title: () => L('Templates (Vibração): informações gerais', 'Templates (Vibration): general info'),
    *run(D) {
      yield* D.wait(300);
      yield* openTpl(D, 0, 1);
      yield* D.note('#tg-general', TJ('General Info'), L('O equipamento, a técnica e a versão do template.', 'The asset, the technique and the version of the template.'), { n: 1, side: 'right' });
      yield* D.note('#tg-last', TJ('Last Update'), L('Quem alterou e quando.', 'Who changed it and when.'), { n: 2, side: 'right' });
      yield* D.note('#tg-validation', T('Validation'), L('Quantos pontos o equipamento pode ter, pelo porte: pequeno, médio e grande.', 'How many points the asset may have, by size: small, medium and large.'), { n: 3, side: 'right' });
      yield* D.note('#tg-setups', T('Setup Description'), L('Os setups do template. Escolha um para ver os parâmetros.', 'The setups of the template. Choose one to see its parameters.'), { n: 4, side: 'right' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Templates (Vibração): o setup', 'Templates (Vibration): the setup'),
    *run(D) {
      yield* D.wait(300);
      yield* pickSetup(D, 1);
      yield* D.note('#setup-type', TJ('Setup Type'), L('Cada tipo é uma condição do equipamento.', 'Each type is a condition of the asset.'), { n: 1, side: 'below' });
      yield* D.note('#num-line', TJ('Number of Lines'), L('A resolução: quantos valores formam o espectro.', 'The resolution: how many values make the spectrum.'), { n: 2, side: 'below' });
      yield* D.note('#plot-range', TJ('Plot Range'), L('A faixa de frequências do espectro (Hz).', 'The frequency range of the spectrum (Hz).'), { n: 3, side: 'below' });
      yield* D.note('#media', TJ('Media'), L('Quantos espectros são medidos e somados para dar a média.', 'How many spectra are measured and averaged.'), { n: 4, side: 'below' });
      yield* D.note('#lower-freq', L('Freq. inferior e superior', 'Lower and higher freq.'), L('A faixa do cálculo do RMS e do PKPK do envelope.', 'The range for the RMS and PKPK of the envelope.'), { n: 5, side: 'below' });
      yield* D.note('#high-pass', TJ('High Pass'), L('Filtro que tira o ruído de baixa frequência.', 'Filter that removes low-frequency noise.'), { n: 6, side: 'below' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Templates (Vibração): limites e direções', 'Templates (Vibration): limits and directions'),
    *run(D) {
      yield* D.wait(300);
      yield* D.revealIn('#tpl-dynamic', '#red-top-rms');
      yield* D.note('#lim-rms', TJ('RMS'), L('Os limites amarelo e vermelho, inferior e superior.', 'The yellow and red limits, bottom and top.'), { n: 1, side: 'left' });
      yield* D.note('#lim-pkpk', TJ('PKPK'), L('Os mesmos limites, para o pico a pico.', 'The same limits, for peak to peak.'), { n: 2, side: 'left' });
      yield* D.revealIn('#tpl-dynamic', '#tpl-axis');
      yield* D.note('#tpl-axis', TJ('Directions'), L('As direções medidas.', 'The measured directions.'), { n: 3, side: 'above' });
      yield* D.note('#add-setup', T('Add Setup'), L('Adiciona um setup. Salvar Setup grava o setup aberto.', 'Adds a setup. Save Setup stores the open setup.'), { n: 4, side: 'above' });
      yield* D.revealIn('#modal-template', '#save-template');
      yield* D.note('#save-template', T('Save template'), L('Grava o template.', 'Stores the template.'), { n: 5, side: 'above' });
      D.clearNotes();
      yield* closeTpl(D);
    },
  },
  {
    title: () => L('Templates (Temperatura)', 'Templates (Temperature)'),
    *run(D) {
      yield* D.wait(300);
      yield* openTpl(D, 0, 2);
      yield* D.note('#lim-temperature', TJ('Temperature'), L('Os limites amarelo e vermelho da temperatura.', 'The yellow and red limits of temperature.'), { n: 1, side: 'left' });
      yield* D.note('#lim-humidity', TJ('Humidity'), L('E os da umidade.', 'And those of humidity.'), { n: 2, side: 'left' });
      yield* D.note('#tg-general', TJ('General Info'), L('À esquerda, o equipamento e a última atualização.', 'On the left, the asset and the last update.'), { n: 3, side: 'right' });
      D.clearNotes();
      yield* closeTpl(D);
    },
  },
  {
    title: () => L('Templates (Elétrica)', 'Templates (Electrical)'),
    *run(D) {
      yield* D.wait(300);
      yield* openTpl(D, 0, 5);
      yield* D.note('#tg-setups', T('Setup Description'), L('MCSA, Park, forma de onda, partida (in rush) e outros.', 'MCSA, Park, waveform, in rush and others.'), { n: 1, side: 'right' });
      yield* pickSetup(D, 2);
      yield* D.note('#num-line', L('Linhas e faixa', 'Lines and range'), L('Como na vibração.', 'As in vibration.'), { n: 2, side: 'below' });
      yield* D.note('#phase', TJ('Phase'), L('A fase do motor onde o setup é calculado: R, S ou T.', 'The motor phase where the setup is calculated: R, S or T.'), { n: 3, side: 'below' });
      yield* D.note('#type', TJ('Type'), L('Corrente (I) ou tensão (V).', 'Current (I) or voltage (V).'), { n: 4, side: 'below' });
      yield* D.revealIn('#tpl-dynamic', '#red-top-spec');
      yield* D.note('#lim-spec', TJ('Limits'), L('Amarelo e vermelho de RMS, PKPK e espectro.', 'Yellow and red of RMS, PKPK and spectrum.'), { n: 5, side: 'left' });
      D.clearNotes();
      yield* closeTpl(D);
    },
  },
  {
    title: () => L('Templates (Pressão)', 'Templates (Pressure)'),
    *run(D) {
      yield* D.wait(300);
      yield* openTpl(D, 0, 7);
      yield* D.note('#lim-pressure', TJ('Pressure'), L('Os limites máximos e mínimos, amarelo e vermelho.', 'The maximum and minimum limits, yellow and red.'), { n: 1, side: 'left' });
      yield* D.note('#lim-temperature', TJ('Temperature'), L('E os da temperatura.', 'And those of temperature.'), { n: 2, side: 'left' });
      D.clearNotes();
      yield* closeTpl(D);
    },
  },
  {
    title: () => L('Templates (Óleo)', 'Templates (Oil)'),
    *run(D) {
      yield* D.wait(300);
      yield* openTpl(D, 2, 6);
      yield* D.note('#tg-setups', T('Setup Description'), L('As categorias de ensaio.', 'The test categories.'), { n: 1, side: 'right' });
      yield* pickSetup(D, 3);
      yield* D.note('#oil-param-0', L('Os elementos', 'The elements'), L('Os limites vermelho e amarelo de cada elemento: máximo e mínimo.', 'The red and yellow limits of each element: maximum and minimum.'), { n: 2, side: 'below' });
      yield* D.note('#oil-del-0', L('Remover', 'Remove'), L('Tira o elemento do template.', 'Removes the element from the template.'), { n: 3, side: 'left' });
      yield* D.revealIn('#modal-template', '#add-oil-param');
      yield* D.note('#add-oil-param', T('Add Param'), L('Adiciona um elemento.', 'Adds an element.'), { n: 4, side: 'above' });
      D.clearNotes();
      yield* closeTpl(D);
    },
  },

  // ------------------------------------------------------------------------------- Modelos de Relatório
  {
    title: () => L('Modelos de Relatório: a tela', 'Report Models: the screen'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'pdm', 2, 'management-report-models');
      yield* D.note('#sub-management-report-models', T('Report Models'), L(`Agora fica em ${B(T('PdM Plan'))} > ${B(T('Register'))}.`, `It is now in ${B(T('PdM Plan'))} > ${B(T('Register'))}.`), { n: 1, side: 'right' });
      D.clearNotes();
      yield* D.click('#sub-management-report-models', { ax: 0.35 });
      yield* open(D, 'reportModels', { v: { language: 1, unit_system: 0 }, open: null, hi: null, tab: 'temperature', rmAll: true, rmOpt: 'tendency', rmCons: 1, toast: null });
      yield* D.note('#li-site', L('A planta', 'The site'), L('Os modelos valem para a planta escolhida.', 'The models apply to the chosen site.'), { n: 1, side: 'right', kind: 'warn' });
      yield* D.note('#rm-lang', T('Language'), L('O idioma dos relatórios: português, inglês, espanhol ou chinês simplificado.', 'The language of the reports: Portuguese, English, Spanish or Simplified Chinese.'), { n: 2, side: 'below' });
      yield* D.note('#rm-unit', T('Unit System'), L('Métrico, imperial ou misto.', 'Metric, imperial or mixed.'), { n: 3, side: 'below' });
      yield* D.note('#save-general', T('Save'), L('Clique em Salvar para gravar.', 'Click Save to store it.'), { n: 4, side: 'right', kind: 'warn' });
      yield* D.note('#config-tabs', L('As técnicas', 'The techniques'), L('Uma aba para cada técnica da planta.', 'A tab for each technique of the site.'), { n: 5, side: 'below' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: relatórios automáticos de Temperatura', 'Example: automatic Temperature reports'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.note('#rm-mandatory', TJ('Create Report for all Analysis.'), L('Ligado, o sistema cria um relatório para cada análise de temperatura.', 'On, the system creates a report for each temperature analysis.'), { n: 1, side: 'below' });
      yield* D.note('#report-option-temp', TJ('Report generation by AI'), L(`${B(TJ('Tendency'))}: quando a tendência indica que o limite vai ser passado. ${B(TJ('Limit'))}: quando a medida passa do limite.`, `${B(TJ('Tendency'))}: when the trend shows the limit will be exceeded. ${B(TJ('Limit'))}: when the measure exceeds the limit.`), { n: 2, side: 'below' });
      D.clearNotes();
      yield* D.click('#report-option-limit');
      p.rmOpt = 'limit'; D.s.hover = null;
      yield* D.wait(500);
      yield* D.note('#report-consecutive-div', TJ('Generate after'), L('Quantas medidas seguidas acima do vermelho geram o relatório.', 'How many measures in a row above red create the report.'), { n: 3, side: 'below' });
      D.clearNotes();
      yield* D.reveal('#rm-exceptions');
      yield* D.note('#rm-exceptions', TJ('Exceptions'), L('Equipamentos com uma regra própria. O + adiciona.', 'Assets with a rule of their own. The + adds one.'), { n: 4, side: 'above' });
      D.clearNotes();
      yield* D.click('#ultrasound-tab');
      p.tab = 'ultrasound'; D.s.hover = null;
      yield* D.wait(500);
      yield* D.note('#rm-mandatory-ultrasound', TJ('Ultrasound'), L('O mesmo, para ultrassom.', 'The same, for ultrasound.'), { n: 5, side: 'below' });
      D.clearNotes();
    },
  },

  // ------------------------------------------------------------------------------- Etiqueta dos Equipamentos
  {
    title: () => L('Etiqueta dos Equipamentos: a tela', 'Asset Label: the screen'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'pdm', 0, 'management-asset-label');
      yield* D.note('#sub-management-asset-label', T('Asset Label'), L(`Fica em ${B(T('PdM Plan'))} > ${B(T('Tools'))}.`, `It is in ${B(T('PdM Plan'))} > ${B(T('Tools'))}.`), { n: 1, side: 'right' });
      D.clearNotes();
      yield* D.click('#sub-management-asset-label', { ax: 0.35 });
      yield* open(D, 'assetLabel', { lfArea: false, hidden: [], label: false });
      yield* D.note('#asset-label-filters', T('Filters'), L('Área, setor, máquina, criticidade, tipo e equipamento. A lista mostra só o que passa nos filtros.', 'Area, sector, machine, criticality, type and asset. The list shows only what matches the filters.'), { n: 1, side: 'below' });
      yield* D.note('#table-asset-label', L('Os equipamentos', 'The assets'), L('Os equipamentos da planta escolhida.', 'The assets of the chosen site.'), { n: 2, side: 'above' });
      yield* D.note('#hide-0', TJ('Black List'), L('Marcado, o equipamento fica fora da impressão.', 'Checked, the asset is left out of the print.'), { n: 3, side: 'left' });
      yield* D.note('#btn-clear-hidden', T('Clear Black List'), L('Desmarca todos.', 'Unchecks all.'), { n: 4, side: 'below' });
      yield* D.note('#btn-clear-filter', T('Clear Filters'), L('Volta a lista inteira.', 'Brings back the whole list.'), { n: 5, side: 'below' });
      yield* D.note('#open-asset-print-params', T('Print Filtered'), L('Exporta as etiquetas da lista.', 'Exports the labels of the list.'), { n: 6, side: 'below' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: exportar as etiquetas da Área A', 'Example: export the labels of Area A'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.click('#lf-area .select2-selection');
      p.lfArea = true; D.s.hover = null;
      yield* D.wait(600);
      yield* D.note('#lf-area', T('Area'), L('Escolha a Área A: a lista mostra só os equipamentos dela.', 'Choose Area A: the list shows only its assets.'), { n: 1, side: 'below' });
      yield* D.click('#hide-1');
      p.hidden = [1]; D.s.hover = null;
      yield* D.wait(500);
      yield* D.note('#hide-1', TJ('Black List'), L('O redutor não vai ser impresso.', 'The gearbox will not be printed.'), { n: 2, side: 'left' });
      D.clearNotes();
      yield* D.click('#open-asset-print-params');
      p.label = true; D.s.hover = null;
      yield* D.wait(700);
      yield* D.note('#search-asset-input', T('Search Asset'), L('Acha um equipamento na lista.', 'Finds an asset in the list.'), { n: 3, side: 'below' });
      yield* D.note('#total-assets', L('O total', 'The total'), L('Só os equipamentos que não foram marcados.', 'Only the assets that were not checked.'), { n: 4, side: 'below' });
      yield* D.note('#btn-export-labels', T('Export'), L('Baixa as etiquetas para imprimir.', 'Downloads the labels to print.'), { n: 5, side: 'above', kind: 'ok' });
      D.clearNotes();
      yield* D.click('#label-close');
      p.label = false; D.s.hover = null;
      yield* D.wait(500);
    },
  },

  // ------------------------------------------------------------------------------- Sleep Time
  {
    title: () => L('Sleep Time: a tela', 'Sleep Time: the screen'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'pdm', 1, 'management-devices');
      yield* D.note('#sub-management-devices', T('Sleep Time'), L(`Fica em ${B(T('PdM Plan'))} > ${B(T('Batch Actions'))}.`, `It is in ${B(T('PdM Plan'))} > ${B(T('Batch Actions'))}.`), { n: 1, side: 'right' });
      D.clearNotes();
      yield* D.click('#sub-management-devices', { ax: 0.35 });
      yield* open(D, 'sleepTime', { sfMachine: false, sleep: false, sleepTip: false, saved: null, v: {}, toast: null });
      yield* D.note('#devices-filters', T('Filters'), L('Os mesmos da etiqueta, mais o sensor, o modelo, a versão e o sleep time.', 'The same as the label, plus the sensor, model, version and sleep time.'), { n: 1, side: 'below' });
      yield* D.note('#sleep-0', T('Sleep Time'), L('O intervalo entre as medidas do sensor, em segundos.', 'The interval between the sensor measures, in seconds.'), { n: 2, side: 'left' });
      yield* D.note('#open-device-params-multi', T('Edit Filtered'), L('Muda o sleep time de todos os sensores da lista, menos os da lista de exclusão.', 'Changes the sleep time of all the sensors of the list, except those of the black list.'), { n: 3, side: 'below' });
      yield* D.note('#sleep-note', L('Atenção', 'Note'), L('A mudança só aparece depois da próxima medida do sensor.', 'The change only shows after the next measure of the sensor.'), { n: 4, side: 'below', kind: 'warn' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: mudar o sleep time da Máquina 01', 'Example: change the sleep time of Machine 01'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.click('#sf-machine .select2-selection');
      p.sfMachine = true; D.s.hover = null;
      yield* D.wait(600);
      yield* D.note('#sf-machine', T('Machine'), L('Filtre a Máquina 01.', 'Filter Machine 01.'), { n: 1, side: 'below' });
      D.clearNotes();
      yield* D.click('#open-device-params-multi');
      p.sleep = true; D.s.hover = null;
      yield* D.wait(700);
      yield* D.hover('#sleep-info');
      p.sleepTip = true;
      yield* D.note('#sleep-input', T('Sleep Time'), L('Digite o tempo em segundos, entre o mínimo e o máximo do ícone.', 'Type the time in seconds, between the minimum and maximum of the icon.'), { n: 2, side: 'below' });
      p.sleepTip = false;
      yield* typeIn(D, '#sleep_time', '1800', v => { p.v.sleep_time = v; });
      yield* D.note('#sleep-list', L('Os sensores', 'The sensors'), L('Os sensores que vão mudar.', 'The sensors that will change.'), { n: 3, side: 'right' });
      D.clearNotes();
      yield* D.click('#save-device-params-multi');
      p.sleep = false; p.saved = { 0: 1800, 1: 1800 }; D.s.hover = null;
      yield* toastNote(D, p, 'ok', L('Os sensores mudam em algumas horas.', 'The sensors change within hours.'));
    },
  },

  // ------------------------------------------------------------------------------- Status do Equipamento
  {
    title: () => L('Status do Equipamento: a tela', 'Status Asset: the screen'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'analyze', 1, 'management-batch-status-asset');
      yield* D.note('#sub-management-batch-status-asset', T('Status Asset'), L(`Fica em ${B(T('Analyze'))} > ${B(T('Tools'))}.`, `It is in ${B(T('Analyze'))} > ${B(T('Tools'))}.`), { n: 1, side: 'right' });
      D.clearNotes();
      yield* D.click('#sub-management-batch-status-asset', { ax: 0.35 });
      yield* open(D, 'statusAsset', { bfSvc: false, bfArea: false, bs: false, v: {}, open: null, hi: null, toast: null });
      yield* D.note('#li-asset_status', L('Status', 'Status'), L(`${B(TJ('All status'))} ou só os ${B(TJ('Justified'))}.`, `${B(TJ('All status'))} or only the ${B(TJ('Justified'))} ones.`), { n: 1, side: 'right' });
      yield* D.note('#batch-filters', T('Filters'), L('Escolha o grupo de equipamentos que vai mudar.', 'Choose the group of assets that will change.'), { n: 2, side: 'below' });
      yield* D.note('#btn-clear-filter', T('Clear Filters'), L('Limpa os filtros.', 'Clears the filters.'), { n: 3, side: 'below' });
      yield* D.note('#open-modal-batch-status', T('Edit Filtered'), L('Abre a edição do status dos equipamentos da lista.', 'Opens the status edit of the assets of the list.'), { n: 4, side: 'below' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: justificar a temperatura da Área A', 'Example: justify the temperature of Area A'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.click('#bf-service .select2-selection');
      p.bfSvc = true; D.s.hover = null;
      yield* D.wait(500);
      yield* D.click('#bf-area .select2-selection');
      p.bfArea = true; D.s.hover = null;
      yield* D.wait(500);
      yield* D.note('#bf-service', L('Técnica e área', 'Technique and area'), L('Temperatura, na Área A.', 'Temperature, in Area A.'), { n: 1, side: 'below' });
      D.clearNotes();
      yield* D.click('#open-modal-batch-status');
      p.bs = true; D.s.hover = null;
      yield* D.wait(700);
      yield* pickNative(D, 'action', 0);
      yield* D.note('#bs-action', T('Action'), L(`${B(T('Justify'))}, ${B(T('Analyze'))} (analisado como normal) ou ${B(T('Cancel Justification'))}.`, `${B(T('Justify'))}, ${B(T('Analyze'))} (analyzed as normal) or ${B(T('Cancel Justification'))}.`), { n: 2, side: 'right' });
      yield* pickNative(D, 'justification', 0);
      yield* D.note('#bs-just', T('Justification'), L('O motivo.', 'The reason.'), { n: 3, side: 'right' });
      yield* D.note('#batch-status-date-group', T('Date'), L('A data do novo status.', 'The date of the new status.'), { n: 4, side: 'right' });
      yield* D.note('#bs-summary', T('Total by Area'), L('O resumo: quantos equipamentos mudam em cada área.', 'The summary: how many assets change in each area.'), { n: 5, side: 'right' });
      yield* D.note('#save-batch-status', T('Save'), L('Aplica o novo status.', 'Applies the new status.'), { n: 6, side: 'right', kind: 'ok' });
      D.clearNotes();
      yield* D.click('#save-batch-status');
      p.bs = false; D.s.hover = null;
      yield* toastNote(D, p, 'ok', L('O status dos equipamentos foi alterado.', 'The status of the assets was changed.'));
    },
  },

  // ------------------------------------------------------------------------------- Tarifador
  {
    title: () => L('Tarifador', 'Biller'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'management', 3, 'management-biller');
      yield* D.click('#sub-management-biller', { ax: 0.35 });
      yield* open(D, 'biller', { openSites: [], openAreas: [] });
      const p = pageOf(D);
      yield* D.note('#li-period', T('Period'), L('O mês das coletas.', 'The month of the collections.'), { n: 1, side: 'right' });
      yield* D.note('#card-list-header', L('As técnicas', 'The techniques'), L('A quantidade de coletas de cada técnica.', 'The number of collections of each technique.'), { n: 2, side: 'below' });
      yield* D.click('#b-site-0', { ax: 0.15 });
      p.openSites = [0]; D.s.hover = null;
      yield* D.wait(500);
      yield* D.click('#b-area-0-0', { ax: 0.15 });
      p.openAreas = ['0-0']; D.s.hover = null;
      yield* D.wait(500);
      yield* D.note('#b-site-0', L('Planta, área e setor', 'Site, area and sector'), L('Clique para abrir as áreas e os setores.', 'Click to open the areas and sectors.'), { n: 3, side: 'below' });
      yield* D.note('#b-total', 'TOTAL', L('A soma de todas as plantas.', 'The sum of all the sites.'), { n: 4, side: 'above' });
      yield* D.note('#biller-excel', TJ('Export'), L('Baixa a planilha.', 'Downloads the spreadsheet.'), { n: 5, side: 'right' });
      D.clearNotes();
    },
  },

  // ------------------------------------------------------------------------------- Imprimir Etiqueta
  {
    title: () => L('Imprimir Etiqueta', 'Print Label'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'management', 2, 'management-print-label');
      yield* D.click('#sub-management-print-label', { ax: 0.35 });
      yield* open(D, 'label', { v: {}, guide: false, toast: null });
      const p = pageOf(D);
      yield* toastNote(D, p, 'found', L('Ao abrir, o portal procura a impressora.', 'On opening, the portal looks for the printer.'));
      yield* D.note('#label-example', T('Label Example'), L('A etiqueta liga a amostra de óleo ao equipamento.', 'The label links the oil sample to the asset.'), { n: 1, side: 'right' });
      yield* D.note('#zebra-guide', T('Zebra Installation Guide'), L('A impressão usa impressora térmica Zebra. Aqui está como instalar.', 'Printing uses a Zebra thermal printer. Here is how to install it.'), { n: 2, side: 'below', kind: 'warn' });
      D.clearNotes();
      yield* D.click('#zebra-guide');
      p.guide = true; D.s.hover = null;
      yield* D.wait(600);
      yield* D.note('#guide-body', L('O passo a passo', 'Step by step'), L('A impressora fica ligada a um computador com internet.', 'The printer is connected to a computer with internet.'), { n: 3, side: 'left' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: imprimir 10 etiquetas', 'Example: print 10 labels'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* typeIn(D, '#quantity', '10', v => { p.v.quantity = v; });
      yield* D.note('#pl-quantity', T('Quantity'), L('Quantas etiquetas imprimir.', 'How many labels to print.'), { n: 1, side: 'below' });
      D.clearNotes();
      yield* D.click('#print-label');
      D.s.hover = null;
      yield* toastNote(D, p, 'ok', L('As etiquetas vão para a impressora.', 'The labels go to the printer.'));
    },
  },

  // ------------------------------------------------------------------------------- Baseline
  {
    title: () => L('Baseline: a tela', 'Baseline: the screen'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'pdm', 2, 'management-baseline');
      yield* D.note('#sub-management-baseline', T('Baseline'), L(`Fica em ${B(T('PdM Plan'))} > ${B(T('Register'))}.`, `It is in ${B(T('PdM Plan'))} > ${B(T('Register'))}.`), { n: 1, side: 'right' });
      D.clearNotes();
      yield* D.click('#sub-management-baseline', { ax: 0.35 });
      yield* open(D, 'baseline', { bl: null, toast: null });
      yield* D.note('#table-baselines', T('Oil Baselines'), L('As amostras de referência de cada óleo e lote.', 'The reference samples of each oil and batch.'), { n: 1, side: 'above', point: false });
      yield* D.note('#blf-sample_id', T('Filters'), L('Por amostra, lubrificante ou lote.', 'By sample, lubricant or batch.'), { n: 2, side: 'below' });
      yield* D.note('#btn-clear-filter', T('Clear Filters'), L('Mostra todas as baselines.', 'Shows all the baselines.'), { n: 3, side: 'below' });
      yield* D.note('#bl-eye-0', TJ('Asset'), L('Os equipamentos que usam a baseline.', 'The assets that use the baseline.'), { n: 4, side: 'left' });
      yield* D.note('#bl-lim-0', TJ('Limits'), L('Os limites de referência da amostra.', 'The reference limits of the sample.'), { n: 5, side: 'left' });
      D.clearNotes();
      const p = pageOf(D);
      yield* D.click('#bl-eye-0');
      p.bl = 'assets'; D.s.hover = null;
      yield* D.wait(600);
      yield* D.note('#oil-assets-table', T('Linked Asset'), L('Área, setor, conjunto e equipamento.', 'Area, sector, machine and asset.'), { n: 6, side: 'below' });
      D.clearNotes();
      yield* D.click('#modal-assets .close');
      p.bl = null; D.s.hover = null;
      yield* D.wait(500);
    },
  },
  {
    title: () => L('Exemplo: ajustar os limites da baseline', 'Example: adjust the baseline limits'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.click('#bl-lim-0');
      p.bl = 'limits'; D.s.hover = null;
      yield* D.wait(700);
      yield* D.note('#bl-analysis', T('Analysis'), L('O valor medido na amostra de referência.', 'The value measured in the reference sample.'), { n: 1, side: 'below' });
      yield* D.note('#bl-h-0', L('Os limites', 'The limits'), L('Vermelho e amarelo, inferior e superior, de cada parâmetro.', 'Red and yellow, bottom and top, of each parameter.'), { n: 2, side: 'below' });
      yield* D.note('#btn-save-limits', T('Save'), L('Grava os limites.', 'Stores the limits.'), { n: 3, side: 'left', kind: 'ok' });
      D.clearNotes();
      yield* D.click('#btn-save-limits');
      p.bl = null; D.s.hover = null;
      yield* toastNote(D, p, 'ok', L('Os limites foram gravados.', 'The limits were stored.'));
    },
  },

  // ------------------------------------------------------------------------------- Status das Amostras
  {
    title: () => L('Status das Amostras: a tela', 'Samples Status: the screen'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'results', 1, 'management-samples-transit');
      yield* D.note('#sub-management-samples-transit', T('Samples Status'), L(`Fica em ${B(T('Results'))} > ${B(T('Tools'))}.`, `It is in ${B(T('Results'))} > ${B(T('Tools'))}.`), { n: 1, side: 'right' });
      D.clearNotes();
      yield* D.click('#sub-management-samples-transit', { ax: 0.35 });
      yield* open(D, 'samples', { transit: false, tip: null });
      yield* D.note('#dashboard', cap(T('dashboards')), L('As amostras por status, por mês, e o tempo entre as coletas.', 'The samples by status, by month, and the time between collections.'), { n: 1, side: 'below' });
      yield* D.note('#ssf-area', T('Filters'), L('Área, setor, conjunto, equipamento, status, número da amostra e intervalo.', 'Area, sector, machine, asset, status, sample number and interval.'), { n: 2, side: 'below' });
      yield* D.note('#btn-clear-filter', T('Clear Filters'), L('Mostra a lista inteira.', 'Shows the whole list.'), { n: 3, side: 'below' });
      D.clearNotes();
      yield* D.reveal('#table-samples');
      yield* D.note('#table-samples', L('As amostras', 'The samples'), L('Cada coleta de óleo, com o número da amostra.', 'Each oil collection, with the sample number.'), { n: 4, side: 'above', point: false });
      yield* D.note('#ss-excel', TJ('Export'), L('Baixa a lista em planilha.', 'Downloads the list as a spreadsheet.'), { n: 5, side: 'right' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Status das Amostras: a etapa de cada amostra', 'Samples Status: the stage of each sample'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      const say = [L('Coletada.', 'Collected.'), L('Em trânsito: clique para ver o envio.', 'In transit: click to see the shipping.'), null, L('Em processamento no laboratório.', 'Being processed at the lab.'), L('Em análise.', 'Under analysis.'), L('Analisada: clique para abrir no analisador.', 'Analyzed: click to open it in the analyzer.'), L('Justificada.', 'Justified.')];
      let n = 1;
      for (const i of [0, 1, 3, 4, 5, 6]) {
        yield* D.hover(`#st-${i}`);
        p.tip = i;
        yield* D.note(`#st-${i}`, TJ(SAMPLES[i][5]), say[i], { n: n++, side: 'left' });
        p.tip = null;
      }
      yield* D.note('#hist-0', TJ('Historic'), L('Todas as etapas da amostra, com as datas.', 'All the stages of the sample, with the dates.'), { n: n++, side: 'left' });
      D.clearNotes();
      yield* D.click('#st-1');
      p.transit = true; D.s.hover = null;
      yield* D.wait(600);
      yield* D.note('#tr-carrier', T('Carrier Site'), L('Quem leva a amostra.', 'Who carries the sample.'), { n: n++, side: 'below' });
      yield* D.note('#tr-code', T('Tracking Code'), L('O código de rastreio. O botão copia.', 'The tracking code. The button copies it.'), { n: n++, side: 'below' });
      yield* D.note('#tr-packed', T('Packed'), L('As amostras do mesmo pacote.', 'The samples of the same package.'), { n: n++, side: 'below' });
      D.clearNotes();
      yield* D.click('#tr-close');
      p.transit = false; D.s.hover = null;
      yield* D.wait(500);
    },
  },

  // ------------------------------------------------------------------------------- Editar Amostra
  {
    title: () => L('Editar Amostra: a tela', 'Edit Samples: the screen'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'management', 2, 'management-edit-sample');
      yield* D.click('#sub-management-edit-sample', { ax: 0.35 });
      yield* open(D, 'editSample', { v: {}, loaded: false, edited: null, choice: false, toast: null });
      const p = pageOf(D);
      yield* typeIn(D, '#sample', EDIT_SAMPLE, v => { p.v.sample = v; });
      p.loaded = true;
      yield* D.wait(600);
      yield* D.note('#es-sample', T('Sample'), L('Digite o número da amostra.', 'Type the sample number.'), { n: 1, side: 'below' });
      yield* D.note('#es-location', TJ('Location'), L('Onde a amostra foi coletada.', 'Where the sample was collected.'), { n: 2, side: 'below' });
      yield* D.note('#es-actions', TJ('Actions'), L('Abre a amostra no analisador ou o relatório.', 'Opens the sample in the analyzer or the report.'), { n: 3, side: 'below' });
      yield* D.note('#es-general', T('General Information'), L('Crepitação, inspeção visual e microscopia.', 'Crackle, visual inspection and microscopy.'), { n: 4, side: 'right' });
      yield* D.note('#es-life', T('Life Cycle'), L('A saúde do óleo: viscosidade, oxidação, nitração, TAN e TBN.', 'The health of the oil: viscosity, oxidation, nitration, TAN and TBN.'), { n: 5, side: 'right' });
      yield* D.reveal('#es-contamination');
      yield* D.note('#es-contamination', T('Contamination'), L('Partículas (ISO 4406), água (Karl Fischer) e glicol.', 'Particles (ISO 4406), water (Karl Fischer) and glycol.'), { n: 6, side: 'right' });
      yield* D.note('#es-wear', T('Wear'), L('Os metais de desgaste e o PQ-Index.', 'The wear metals and the PQ-Index.'), { n: 7, side: 'left' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: corrigir o ferro da amostra', 'Example: correct the iron of the sample'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      p.v['wear-0'] = '';
      yield* typeIn(D, '#sv-wear-0', '21', v => { p.v['wear-0'] = v; p.edited = 'wear-0'; });
      yield* D.note('#sv-wear-0', L('O novo valor', 'The new value'), L('Mude o valor e tecle Enter.', 'Change the value and press Enter.'), { n: 1, side: 'below' });
      D.clearNotes();
      p.choice = true;
      yield* D.wait(500);
      yield* D.note('#live-choice .modal-content', L('Confirmar', 'Confirm'), L('A mudança não pode ser desfeita.', 'The change cannot be undone.'), { n: 2, side: 'right', kind: 'warn' });
      D.clearNotes();
      yield* D.click('#choice-yes');
      p.choice = false; p.edited = null; D.s.hover = null;
      yield* toastNote(D, p, 'ok', L('O valor da amostra foi alterado.', 'The sample value was changed.'));
    },
  },

  // ------------------------------------------------------------------------------- Lubrificantes
  {
    title: () => L('Lubrificantes: a tela', 'Lubricants: the screen'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'management', 0, 'management-lubricant');
      yield* D.click('#sub-management-lubricant', { ax: 0.35 });
      yield* open(D, 'lubricants', { v: {}, open: null, hi: null, lub: false, added: false, toast: null });
      yield* D.note('#table-lubricants', T('Lubricants'), L('Os lubrificantes usados nos equipamentos.', 'The lubricants used in the assets.'), { n: 1, side: 'above', point: false });
      yield* D.note('#lf2-maker', T('Filters'), L('Por fabricante, nome ou tipo.', 'By manufacturer, name or type.'), { n: 2, side: 'below' });
      yield* D.note('#btn-clear-filter', T('Clear Filters'), L('Mostra todos.', 'Shows all.'), { n: 3, side: 'below' });
      yield* D.note('#lub-add', T('Add New'), L('Cadastra um lubrificante.', 'Registers a lubricant.'), { n: 4, side: 'left' });
      yield* D.note('#lub-edit-0', TJ('edit'), L('Muda os dados de um lubrificante.', 'Changes the data of a lubricant.'), { n: 5, side: 'left' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: cadastrar um lubrificante', 'Example: register a lubricant'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.click('#lub-add');
      p.lub = true; D.s.hover = null;
      yield* D.wait(600);
      yield* pickNative(D, 'select-manufacturer', 1);
      yield* D.note('#lm-maker', T('Manufacturer'), L('Escolha o fabricante. O + cadastra um novo.', 'Choose the manufacturer. The + registers a new one.'), { n: 1, side: 'right' });
      yield* pickNative(D, 'select-type', 1);
      yield* D.note('#lm-type', T('Type'), L('A base do óleo.', 'The base of the oil.'), { n: 2, side: 'right' });
      yield* typeIn(D, '#lub-name', NEW_LUB.name, v => { p.v.name = v; }, { cps: 22 });
      yield* D.note('#lm-name', T('Name'), L('O nome comercial completo.', 'The full trade name.'), { n: 3, side: 'right' });
      yield* typeIn(D, '#lub-viscosity', NEW_LUB.v40, v => { p.v.v40 = v; });
      yield* typeIn(D, '#lub-viscosity-100', NEW_LUB.v100, v => { p.v.v100 = v; });
      yield* D.note('#lm-v40', L('Viscosidade', 'Viscosity'), L('Os valores da ficha técnica do fabricante.', 'The values of the manufacturer data sheet.'), { n: 4, side: 'right' });
      yield* D.note('#save-lubricant', T('Save'), L('Clique em Salvar para gravar.', 'Click Save to store it.'), { n: 5, side: 'right', kind: 'ok' });
      D.clearNotes();
      yield* D.click('#save-lubricant');
      p.lub = false; p.added = true; D.s.hover = null;
      yield* toastNote(D, p, 'ok', L('O lubrificante entra na lista.', 'The lubricant joins the list.'));
    },
  },

  // ------------------------------------------------------------------------------- Usuários
  {
    title: () => L('Usuários: a tela', 'Users: the screen'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'management', 0, 'management-list-user');
      yield* D.click('#sub-management-list-user', { ax: 0.35 });
      yield* open(D, 'users', { tip: null });
      const p = pageOf(D);
      yield* D.note('#uf-name', T('Filters'), L('Por nome, usuário, e-mail, perfis, nível de governança ou status.', 'By name, username, email, profiles, governance level or status.'), { n: 1, side: 'below' });
      yield* D.note('#user-create', T('Create'), L('Cria um usuário.', 'Creates a user.'), { n: 2, side: 'below' });
      yield* D.note('#table-users', L('A lista', 'The list'), L('Os usuários e os botões de ação.', 'The users and the action buttons.'), { n: 3, side: 'above', point: false });
      yield* D.hover('#u-prof-1');
      p.tip = 1;
      yield* D.note('#u-prof-1', TJ('Profiles'), L('Passe o mouse para ver os perfis.', 'Hover to see the profiles.'), { n: 4, side: 'left' });
      p.tip = null;
      yield* D.note('#u-1-edit', L('Editar', 'Edit'), L('Muda os dados do usuário.', 'Changes the user data.'), { n: 5, side: 'left' });
      yield* D.note('#u-1-hist', L('Histórico', 'History'), L('As alterações da conta.', 'The changes of the account.'), { n: 6, side: 'left' });
      yield* D.note('#u-4-del', L('Excluir', 'Delete'), L('Só antes do primeiro acesso do usuário.', 'Only before the first login of the user.'), { n: 7, side: 'left', kind: 'warn' });
      yield* D.note('#u-st-3', TJ('Status'), L('Quem já acessou não é excluído: desmarque Ativo na edição.', 'A user who has logged in is not deleted: uncheck Active in the edit.'), { n: 8, side: 'left', kind: 'warn' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: criar um usuário', 'Example: create a user'),
    *run(D) {
      yield* D.wait(300);
      yield* D.click('#user-create');
      yield* open(D, 'createUser', { v: {}, open: null, hi: null, gov: false, saveTip: false, toast: null });
      const p = pageOf(D), v = p.v;
      yield* typeIn(D, '#first_name', NEW_USER.first, x => { v.first = x; });
      yield* D.note('#cu-first', T('First name'), L('E o nome do meio, se tiver.', 'And the middle name, if any.'), { n: 1, side: 'right' });
      yield* typeIn(D, '#last_name', NEW_USER.last, x => { v.last = x; });
      yield* typeIn(D, '#username', NEW_USER.username, x => { v.username = x; }, { cps: 22 });
      yield* D.note('#cu-user', T('Username'), L('O nome de login, sem espaços.', 'The login name, with no spaces.'), { n: 2, side: 'right' });
      yield* typeIn(D, '#email', NEW_USER.email, x => { v.email = x; }, { cps: 24 });
      yield* D.note('#cu-email', T('Email'), L('Recebe o link para criar a senha e para recuperá-la.', 'Receives the link to set the password and to recover it.'), { n: 3, side: 'left' });
      yield* typeIn(D, '#phone', NEW_USER.phone, x => { v.phone = x; });
      yield* D.note('#cu-phone', T('Phone'), L('Escolha o país e digite o número com DDD.', 'Choose the country and type the number with area code.'), { n: 4, side: 'below' });
      yield* D.note('#cu-access', T('Access Level'), L('Planta ou corporação.', 'Site or corporation.'), { n: 5, side: 'below' });
      yield* D.note('#cu-lang', T('Language'), L('O idioma do usuário.', 'The language of the user.'), { n: 6, side: 'below' });
      yield* pickNative(D, 'governance_level', 2);
      yield* D.note('#cu-gov', T('Governance Level'), L('Define quais perfis podem ser escolhidos.', 'Defines which profiles can be chosen.'), { n: 7, side: 'right' });
      yield* D.reveal('#cu-groups');
      yield* D.click('#cu-corps .select2-selection'); v.corps = true; D.s.hover = null; yield* D.wait(400);
      yield* D.click('#cu-sites .select2-selection'); v.sites = true; D.s.hover = null; yield* D.wait(400);
      yield* D.note('#cu-corps', L('Corporações e plantas', 'Corporations and sites'), L('As que o usuário vai acessar.', 'The ones the user will access.'), { n: 8, side: 'right' });
      yield* D.click('#cu-groups .select2-selection'); v.groups = true; D.s.hover = null; yield* D.wait(400);
      yield* D.note('#cu-groups', T('Profiles'), L('O que o usuário pode fazer.', 'What the user can do.'), { n: 9, side: 'right' });
      yield* D.reveal('#save-user');
      yield* D.hover('#save-user');
      p.saveTip = true;
      yield* D.note('#save-user', T('Save'), L('O usuário recebe um e-mail com as instruções de acesso.', 'The user gets an email with the access instructions.'), { n: 10, side: 'right', kind: 'ok' });
      p.saveTip = false;
      D.clearNotes();
    },
  },
  {
    title: () => L('Usuários: níveis de governança e perfis', 'Users: governance levels and profiles'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      p.gov = true;
      yield* D.wait(600);
      yield* D.note('#gov-card', L('4 níveis', '4 levels'), L('Visualizador, Básico, Análise e Gerente. Cada nível libera os seus perfis e os dos níveis abaixo.', 'Viewer, Basic, Analysis and Manager. Each level enables its profiles and those of the levels below.'), { n: 1, side: 'right', point: false });
      yield* D.wait(3000);
      D.clearNotes();
      p.gov = false;
      yield* D.wait(400);
    },
  },

  // ------------------------------------------------------------------------------- Corporações
  {
    title: () => L('Corporações: a tela', 'Corporations: the screen'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'management', 0, 'management-list-corporation');
      yield* D.click('#sub-management-list-corporation', { ax: 0.35 });
      yield* open(D, 'corps', { added: false, toast: null });
      yield* D.note('#cf2-name', T('Filters'), L('Por nome ou status.', 'By name or status.'), { n: 1, side: 'below' });
      yield* D.note('#corp-create', T('Create'), L('Cria uma corporação.', 'Creates a corporation.'), { n: 2, side: 'below' });
      yield* D.note('#c-0-edit', L('Editar', 'Edit'), L(`Muda os dados. Para inativar, desmarque ${B(T('Active'))} na edição.`, `Changes the data. To deactivate, uncheck ${B(T('Active'))} in the edit.`), { n: 3, side: 'left', kind: 'warn' });
      yield* D.note('#c-0-hist', L('Histórico', 'History'), L('As alterações da corporação.', 'The changes of the corporation.'), { n: 4, side: 'left' });
      yield* D.note('#c-2-del', L('Excluir', 'Delete'), L('Apaga a corporação.', 'Deletes the corporation.'), { n: 5, side: 'left' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: criar uma corporação', 'Example: create a corporation'),
    *run(D) {
      yield* D.wait(300);
      yield* D.click('#corp-create');
      yield* open(D, 'createCorp', { v: {}, logo: false });
      const p = pageOf(D);
      yield* typeIn(D, '#name', NEW_CORP, v => { p.v.name = v; }, { cps: 18 });
      yield* D.note('#cc-name', T('Name'), L('O nome da corporação.', 'The name of the corporation.'), { n: 1, side: 'right' });
      yield* D.click('#cc-logo .custom-file-label');
      p.logo = true; D.s.hover = null;
      yield* D.wait(600);
      yield* D.note('#cc-logo', T('Logo'), L('A imagem do logotipo, PNG ou JPEG.', 'The logo image, PNG or JPEG.'), { n: 2, side: 'right' });
      yield* D.note('#save-corporation', T('Save'), L('Grava a corporação.', 'Stores the corporation.'), { n: 3, side: 'right', kind: 'ok' });
      D.clearNotes();
      yield* D.click('#save-corporation');
      yield* open(D, 'corps', { added: true, toast: null });
      yield* toastNote(D, pageOf(D), 'ok', L('A corporação entra na lista.', 'The corporation joins the list.'));
    },
  },

  // ------------------------------------------------------------------------------- Plantas
  {
    title: () => L('Plantas: a tela', 'Sites: the screen'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'management', 0, 'management-list-site');
      yield* D.click('#sub-management-list-site', { ax: 0.35 });
      yield* open(D, 'sites', { added: false, toast: null });
      yield* D.note('#sf2-name', T('Filters'), L('Por nome, corporação, zona, segmento, país, integração ou status.', 'By name, corporation, zone, segment, country, integration or status.'), { n: 1, side: 'below' });
      yield* D.note('#site-create', T('Create'), L('Cria uma planta.', 'Creates a site.'), { n: 2, side: 'below' });
      yield* D.note('#table-sites', L('A lista', 'The list'), L('As plantas e os botões de ação.', 'The sites and the action buttons.'), { n: 3, side: 'above', point: false });
      yield* D.note('#s-0-edit', L('Editar', 'Edit'), L(`Muda os dados, a API e o ${B(T('Active'))}: desmarcado, inativa a planta.`, `Changes the data, the API and ${B(T('Active'))}: unchecked, the site is inactive.`), { n: 4, side: 'left', kind: 'warn' });
      yield* D.note('#s-0-hist', L('Histórico', 'History'), L('As alterações da planta.', 'The changes of the site.'), { n: 5, side: 'left' });
      yield* D.note('#s-2-del', L('Excluir', 'Delete'), L('Apaga a planta.', 'Deletes the site.'), { n: 6, side: 'left' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: criar uma planta', 'Example: create a site'),
    *run(D) {
      yield* D.wait(300);
      yield* D.click('#site-create');
      yield* open(D, 'siteForm', { edit: false, v: {}, open: null, hi: null, api: false, key: false, toast: null });
      const p = pageOf(D), v = p.v;
      yield* typeIn(D, '#name', NEW_SITE.name, x => { v.name = x; }, { cps: 20 });
      yield* D.note('#si-name', T('Name'), L('O nome da planta.', 'The name of the site.'), { n: 1, side: 'below' });
      yield* pickNative(D, 'zone', 1);
      yield* D.note('#si-zone', T('Zone'), 'SAZ, NAZ, MAZ, EUR, APAC ' + L('ou', 'or') + ' AFR.', { n: 2, side: 'left' });
      yield* D.click('#si-corp .select2-selection'); v.corp = true; D.s.hover = null; yield* D.wait(400);
      yield* D.click('#si-seg .select2-selection'); v.seg = true; D.s.hover = null; yield* D.wait(400);
      yield* D.note('#si-corp', L('Corporação e segmento', 'Corporation and segment'), L('Escolha nas listas.', 'Choose from the lists.'), { n: 3, side: 'below' });
      yield* D.note('#si-techs', T('Techniques'), L('Já vêm marcadas. O X tira uma técnica.', 'They come selected. The X removes a technique.'), { n: 4, side: 'below' });
      yield* typeIn(D, '#latitude', NEW_SITE.lat, x => { v.lat = x; });
      yield* typeIn(D, '#longitude', NEW_SITE.lng, x => { v.lng = x; });
      yield* D.note('#si-lat', L('Latitude e longitude', 'Latitude and longitude'), L('A posição da planta.', 'The position of the site.'), { n: 5, side: 'below' });
      yield* D.click('#si-country .select2-selection'); v.country = true; D.s.hover = null; yield* D.wait(400);
      yield* D.note('#si-country', T('Country'), L('O país da planta.', 'The country of the site.'), { n: 6, side: 'below' });
      yield* D.reveal('#save-site');
      yield* D.note('#si-logo', T('Logo'), L('A imagem do logotipo.', 'The logo image.'), { n: 7, side: 'right' });
      yield* D.note('#si-integration', T('Has Integration?'), L('Se a planta se liga a outros sistemas.', 'If the site connects to other systems.'), { n: 8, side: 'right' });
      D.clearNotes();
      yield* D.click('#save-site');
      yield* open(D, 'sites', { added: true, toast: null });
      yield* toastNote(D, pageOf(D), 'ok', L('A planta entra na lista.', 'The site joins the list.'));
    },
  },
  {
    title: () => L('Exemplo: liberar a API da planta', 'Example: enable the API of the site'),
    *run(D) {
      yield* D.wait(300);
      yield* D.click('#s-1-edit');
      yield* open(D, 'siteForm', { edit: true, v: { name: `${CORP} - PLANTA DEMO`, zone: 1, corp: true, seg: true, lat: '-22.9000', lng: '-47.0600', country: true }, open: null, hi: null, api: false, key: false, toast: null });
      const p = pageOf(D);
      yield* D.reveal('#btn-api');
      yield* D.note('#si-active', T('Active'), L('Desmarque para inativar a planta.', 'Uncheck to deactivate the site.'), { n: 1, side: 'right' });
      yield* D.note('#btn-api', T('Api'), L('Configura a chave de API da planta.', 'Sets up the API key of the site.'), { n: 2, side: 'right' });
      D.clearNotes();
      yield* D.click('#btn-api');
      p.api = true; D.s.hover = null;
      yield* D.wait(600);
      yield* typeIn(D, '#limit-api', '1000', x => { p.v.limit = x; });
      yield* pickNative(D, 'period-api', 0);
      yield* D.note('#api-req', T('Requests'), L('Quantas consultas podem ser feitas por dia, semana ou mês.', 'How many requests can be made per day, week or month.'), { n: 3, side: 'below' });
      D.clearNotes();
      yield* D.click('#save-api');
      p.api = false; p.key = true; D.s.hover = null;
      yield* D.wait(600);
      yield* D.reveal('#si-key');
      yield* D.note('#si-key', T('Api Key'), L('A chave criada. Os botões apagam, renovam e copiam a chave.', 'The created key. The buttons delete, renew and copy the key.'), { n: 4, side: 'below', kind: 'ok' });
      D.clearNotes();
    },
  },

  // ------------------------------------------------------------------------------- Monitor de Dispositivos
  {
    title: () => L('Monitor de Dispositivos', 'Devices Monitor'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'management', 3, 'management-monitor-device-list');
      yield* D.click('#sub-management-monitor-device-list', { ax: 0.35 });
      yield* open(D, 'monitor', {});
      yield* D.note('#mf-start', T('Filters'), L('Período da última medida, equipamento, dispositivo, modelo, versão de hardware, forma de pagamento e tipo.', 'Period of the last measure, asset, device, model, hardware version, payment method and type.'), { n: 1, side: 'below' });
      yield* D.note('#btn-clear-filter', T('Clear Filters'), L('Mostra todos os dispositivos.', 'Shows all the devices.'), { n: 2, side: 'below' });
      D.clearNotes();
      yield* D.click('.aside-menu-link');
      pageOf(D).asideMin = true; D.s.hover = null;
      yield* D.wait(500);
      yield* D.reveal('#table-monitor-device');
      yield* D.note('#table-monitor-device', L('Os dispositivos', 'The devices'), L('Onde está cada sensor, os dados técnicos e a última medida.', 'Where each sensor is, its technical data and the last measure.'), { n: 3, side: 'above', point: false });
      yield* D.note('#pay-0', TJ('Payment Method'), L('O contrato do sensor: sob demanda, vendido ou locado.', 'The contract of the sensor: on demand, sold or rented.'), { n: 4, side: 'left' });
      yield* D.note('#mh-0', TJ('History'), L('O histórico do dispositivo.', 'The history of the device.'), { n: 5, side: 'left' });
      yield* D.note('#mon-excel', TJ('Export'), L('Baixa a lista em planilha.', 'Downloads the list as a spreadsheet.'), { n: 6, side: 'right' });
      D.clearNotes();
      yield* D.click('.aside-menu-link');
      pageOf(D).asideMin = false; D.s.hover = null;
      yield* D.wait(400);
    },
  },

  // ------------------------------------------------------------------------------- Rolamentos
  {
    title: () => L('Rolamentos: a tela', 'Bearings: the screen'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'management', 0, 'management-bearing');
      yield* D.click('#sub-management-bearing', { ax: 0.35 });
      yield* open(D, 'bearing', { v: {}, open: null, hi: null, bm: false, added: false, toast: null });
      yield* D.note('#table-bearings', T('Bearing'), L('Os rolamentos e as frequências de defeito: pista externa (BPFO), pista interna (BPFI), esfera (BSF) e gaiola (FTF).', 'The bearings and their fault frequencies: outer race (BPFO), inner race (BPFI), ball (BSF) and cage (FTF).'), { n: 1, side: 'above', point: false });
      yield* D.note('#bf2-maker', T('Filters'), L('Por fabricante ou código.', 'By manufacturer or code.'), { n: 2, side: 'below' });
      yield* D.note('#bearing-add', T('Add New'), L('Cadastra um rolamento.', 'Registers a bearing.'), { n: 3, side: 'left' });
      yield* D.note('#br-edit-0', L('Editar', 'Edit'), L('Muda os dados do rolamento.', 'Changes the bearing data.'), { n: 4, side: 'left' });
      yield* D.note('#br-del-0', L('Excluir', 'Delete'), L('Um rolamento vinculado a equipamentos não pode ser excluído.', 'A bearing linked to assets cannot be deleted.'), { n: 5, side: 'left', kind: 'warn' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: cadastrar um rolamento', 'Example: register a bearing'),
    *run(D) {
      const p = pageOf(D), v = p.v;
      yield* D.wait(300);
      yield* D.click('#bearing-add');
      p.bm = true; D.s.hover = null;
      yield* D.wait(600);
      yield* typeIn(D, '#bearing-code', NEW_BEARING[0], x => { v.code = x; });
      yield* D.note('#bm-code', T('Code'), L('O código do rolamento.', 'The bearing code.'), { n: 1, side: 'right' });
      yield* pickNative(D, 'bearing-manufacturer', 1);
      yield* D.note('#bm-maker', T('Manufacturer'), L('Escolha o fabricante. O + cadastra um novo.', 'Choose the manufacturer. The + registers a new one.'), { n: 2, side: 'right' });
      for (const [k, id] of [[2, 'bpfo'], [3, 'bpfi'], [4, 'bsf'], [5, 'ftf']]) yield* typeIn(D, `#${id}`, NEW_BEARING[k], x => { v[id] = x; });
      yield* D.note('#bm-freqs', L('As frequências', 'The frequencies'), L('Os valores do catálogo do fabricante.', 'The values of the manufacturer catalog.'), { n: 3, side: 'right' });
      yield* D.note('#save-bearing', T('Save'), L('Grava o rolamento.', 'Stores the bearing.'), { n: 4, side: 'right', kind: 'ok' });
      D.clearNotes();
      yield* D.click('#save-bearing');
      p.bm = false; p.added = true; D.s.hover = null;
      yield* toastNote(D, p, 'ok', L('O rolamento entra na lista.', 'The bearing joins the list.'));
    },
  },

  // ------------------------------------------------------------------------------- MTE
  {
    title: () => L('MTE Download: a lista para o MTE', 'MTE Download: the list for the MTE'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'management', 1, 'management-electrical-mte-download');
      yield* D.click('#sub-management-electrical-mte-download', { ax: 0.35 });
      yield* open(D, 'mteDown', { sel: [], toast: null });
      const p = pageOf(D);
      yield* D.note('#table-assets', L('Os motores', 'The motors'), L('Os motores da planta escolhida no filtro ao lado, que podem ser medidos com o MTE.', 'The motors of the site chosen in the filter on the side, which can be measured with the MTE.'), { n: 1, side: 'above', point: false });
      yield* D.note('#md-area', T('Filters'), L('Por área, setor, conjunto, número de série, tipo ou equipamento.', 'By area, sector, machine, serial number, type or asset.'), { n: 2, side: 'below' });
      D.clearNotes();
      for (const i of [0, 1, 2]) { yield* D.click(`#md-ck-${i}`); p.sel = [...p.sel, i]; D.s.hover = null; yield* D.wait(250); }
      yield* D.note('#md-ck-0', L('Marcar', 'Select'), L('Marque os motores que vão para o MTE.', 'Select the motors that go to the MTE.'), { n: 3, side: 'left' });
      yield* D.note('#btn-clear-hidden', T('Clear Download List'), L('Desmarca todos.', 'Unselects all.'), { n: 4, side: 'below' });
      yield* D.note('#btn-export', T('Download'), L('Baixa o arquivo com os motores marcados, para carregar no MTE.', 'Downloads the file with the selected motors, to load into the MTE.'), { n: 5, side: 'left', kind: 'ok' });
      D.clearNotes();
      yield* D.click('#btn-export');
      yield* D.wait(400);
    },
  },
  {
    title: () => L('MTE Upload: enviar as medições', 'MTE Upload: send the measurements'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'management', 1, 'management-electrical-mte-upload');
      yield* D.click('#sub-management-electrical-mte-upload', { ax: 0.35 });
      yield* open(D, 'mteUp', { file: false, prog: null, done: false });
      const p = pageOf(D);
      yield* D.note('#drop-zone', L('O arquivo', 'The file'), L('Arraste o .zip com as medições do MTE ou clique para escolher.', 'Drag the .zip with the MTE measurements or click to choose it.'), { n: 1, side: 'below' });
      D.clearNotes();
      yield* D.click('#btn-select-file');
      p.file = true; D.s.hover = null;
      yield* D.wait(600);
      yield* D.note('#btn-upload-file', T('Submit'), L('Envia o arquivo.', 'Sends the file.'), { n: 2, side: 'left' });
      D.clearNotes();
      yield* D.click('#btn-upload-file');
      for (const x of [20, 55, 85, 100]) { p.prog = x; D.s.hover = null; yield* D.wait(300); }
      p.done = true;
      yield* D.wait(500);
      yield* D.reveal('#cards-list');
      yield* D.note('#mte-card-0', L('O resultado', 'The result'), L('Uma linha por medição: o tipo, o arquivo, o equipamento e a mensagem.', 'One row per measurement: the type, the file, the asset and the message.'), { n: 3, side: 'above' });
      yield* D.note('#mte-st-0', T('Status'), L('Sucesso: a medição entrou no portal.', 'Success: the measurement entered the portal.'), { n: 4, side: 'left', kind: 'ok' });
      yield* D.note('#mte-err-2', L('Com erro', 'With error'), L('O ícone da mensagem diz o motivo, e aqui se baixa o arquivo com o erro.', 'The message icon tells the reason, and here you download the file with the error.'), { n: 5, side: 'left', kind: 'warn' });
      yield* D.note('#btn-new-upload', T('New Upload'), L('Começa outro envio. Medições com mais de 7 dias pedem confirmação e justificativa.', 'Starts another upload. Measurements older than 7 days ask for a confirmation and a justification.'), { n: 6, side: 'left', kind: 'warn' });
      D.clearNotes();
    },
  },
  // ------------------------------------------------------------------------------- Coleta de Óleo
  {
    title: () => L('Coleta de Óleo: a tela', 'Oil Collect: the screen'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'management', 1, 'management-oil-collect');
      yield* D.click('#sub-management-oil-collect', { ax: 0.35 });
      yield* open(D, 'oil', { v: {}, open: null, hi: null, modal: false, toast: null });
      yield* D.note('#oc-f-area', T('Filters'), L('Por área, setor, conjunto, equipamento ou tipo.', 'By area, sector, machine, asset or type.'), { n: 1, side: 'below' });
      yield* D.reveal('#btn-save-samples');
      yield* D.note('#table-assets', L('Os equipamentos', 'The assets'), L('Os equipamentos com óleo, a última coleta e a última análise.', 'The assets with oil, the last collection and the last analysis.'), { n: 2, side: 'above', point: false });
      yield* D.note('#oc-s-0', TJ('Sample'), L('O número da amostra coletada.', 'The number of the collected sample.'), { n: 3, side: 'left' });
      yield* D.note('#oc-p-0', TJ('Collect Point'), L('De onde o óleo foi tirado.', 'Where the oil was taken from.'), { n: 4, side: 'left' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: registrar duas coletas', 'Example: register two collections'),
    *run(D) {
      const p = pageOf(D), v = p.v;
      yield* D.wait(300);
      yield* typeIn(D, '#oc-s-0', '00001', x => { v.s0 = x; });
      yield* pickNative(D, 'oc-p-0', 2);
      yield* typeIn(D, '#oc-s-1', '00002', x => { v.s1 = x; });
      yield* pickNative(D, 'oc-p-1', 2);
      yield* D.note('#btn-save-samples', T('Check Samples'), L('Confere as amostras preenchidas.', 'Checks the filled samples.'), { n: 1, side: 'left' });
      D.clearNotes();
      yield* D.click('#btn-save-samples');
      p.modal = true; D.s.hover = null;
      yield* D.wait(600);
      yield* typeIn(D, '#input-collected-at-all', '15/12/2026 08:00', x => { v.dateAll = x; });
      yield* D.click('#btn-apply-date-all');
      v.date = v.dateAll; D.s.hover = null;
      yield* D.wait(400);
      yield* D.note('#oc-all', T('Apply date to all'), L('A data e a hora da coleta, para todas as linhas.', 'The date and time of the collection, for all rows.'), { n: 2, side: 'below' });
      yield* D.note('#btn-send-samples', T('Send Samples'), L('Envia as coletas.', 'Sends the collections.'), { n: 3, side: 'left' });
      D.clearNotes();
      yield* D.click('#btn-send-samples');
      v.sent = true; D.s.hover = null;
      yield* D.wait(500);
      yield* D.note('#oc-st-0', T('Status'), L('Sucesso: a coleta foi registrada.', 'Success: the collection was registered.'), { n: 4, side: 'left', kind: 'ok' });
      D.clearNotes();
    },
  },
];
