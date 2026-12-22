// The timeline of MTE: where it is, the PdM Plan (linking the MTE to an asset, checking it,
// its setup), the download and the upload (_shared/mte.js) and the analyzer.

const STEPS = [
  // ------------------------------------------------------------------------------- Onde acessar
  {
    title: () => L('Onde está o MTE', 'Where the MTE is'),
    *run(D) {
      yield* D.wait(900);
      yield* D.note('#navbarMenu', L('Menu de cima', 'Top menu'), L('Os módulos do portal. O menu do lado muda conforme o módulo.', 'The modules of the portal. The side menu changes with the module.'), { n: 1, side: 'below', point: false });
      yield* D.hover('#nav-management > .nav-link', { ax: 0.4 });
      yield* D.note('#nav-management > .nav-link', T('Management'), L(`O MTE fica em ${B(T('Management'))}.`, `The MTE is in ${B(T('Management'))}.`), { n: 2, side: 'below' });
      D.clearNotes();
      yield* menuTo(D, 'management', 1, 'management-electrical-mte-download');
      yield* D.note('#sub-management-electrical-mte-download', 'MTE', L(`${B(T('MTE Download'))} e ${B(T('MTE Upload'))}.`, `${B(T('MTE Download'))} and ${B(T('MTE Upload'))}.`), { n: 3, side: 'right' });
      D.clearNotes();
    },
  },
  // ------------------------------------------------------------------------------- Menu lateral
  {
    title: () => L('Menu lateral', 'Side menu'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'management', 1, 'management-electrical-mte-download');
      yield* D.click('#sub-management-electrical-mte-download', { ax: 0.35 });
      yield* open(D, 'mteDown', { sel: [], toast: null });
      yield* D.note('#aside-management-electrical-mte-download', T('MTE Download'), L('Baixa o .csv com os dados que vão para o MTE.', 'Downloads the .csv with the data that goes into the MTE.'), { n: 1, side: 'right' });
      yield* D.note('#aside-management-electrical-mte-upload', T('MTE Upload'), L('Envia o .zip que o MTE gera depois da coleta.', 'Sends the .zip the MTE makes after the collection.'), { n: 2, side: 'right' });
      yield* D.note('#table-assets', L('Atenção!', 'Attention!'), L('No Download só aparecem os equipamentos com o serviço MTE.', 'Download lists only the assets with the MTE service.'), { n: 3, side: 'above', kind: 'warn', point: false });
      D.clearNotes();
    },
  },
  // ------------------------------------------------------------------------------- Plano de PdM
  {
    title: () => L('Exemplo: ligar o MTE a um equipamento', 'Example: link the MTE to an asset'),
    *run(D) {
      yield* D.wait(300);
      const p = yield* openTree(D, { linked: MTE_LINKED(), photo: true });
      yield* D.note(nodeSel(MOTOR1), L('O equipamento', 'The asset'), L(`Em ${B(T('PdM Plan'))} > ${B(T('Tree'))}, ache o equipamento e clique com o botão direito.`, `In ${B(T('PdM Plan'))} > ${B(T('Tree'))}, find the asset and right-click it.`), { n: 1 });
      D.unnote();
      yield* rightClick(D, MOTOR1);
      yield* D.hover('#cm-collect-add', { ax: 0.3 });
      yield* D.note('#cm-collect-add', `+ ${TJ('Offline Collect')}`, L('Liga uma coleta offline ao equipamento.', 'Links an offline collection to the asset.'), { n: 2, point: false });
      D.clearNotes();
      yield* D.click('#cm-collect-add', { ax: 0.3 });
      p.menuAt = null; p.modal = 'off'; p.offAssets = [['MOTOR', 'SETOR A1 › MÁQUINA 01']]; D.s.hover = null;
      yield* D.wait(700);
      yield* pickNative(D, 'off-global-service', 5);
      yield* D.note('#og-service', T('Collect technique'), L(`Escolha ${B('ELECTRIC')}.`, `Choose ${B('ELECTRIC')}.`), { n: 3, side: 'left' });
      yield* pickNative(D, 'off-subservice', 1);
      yield* D.note('#og-sub', T('Subtechnique'), L(`O MTE: ${B(T('MTE Static AC'))}, ${B(T('MTE Dynamic AC'))} ou os de corrente contínua (DC).`, `The MTE: ${B(T('MTE Static AC'))}, ${B(T('MTE Dynamic AC'))} or the direct current (DC) ones.`), { n: 4, side: 'left' });
      yield* pickNative(D, 'off-global-cadence', 1);
      yield* D.note('#og-cadence', T('Collect cadence'), L('De quanto em quanto tempo coletar.', 'How often to collect.'), { n: 5, side: 'left' });
      yield* D.note('#first-collect-switch-container', T('Set First Collect Date'), L('Opcional: o dia da primeira coleta.', 'Optional: the day of the first collection.'), { n: 6, side: 'left' });
      D.clearNotes();
      yield* D.click('#link-off-global');
      p.choice = TJ('This action will add offline data collect to all equipment below this level. Do you wish to continue?'); D.s.hover = null;
      yield* D.wait(600);
      yield* D.note('#choice-yes', TJ('OK'), L('Confirme para ligar a coleta.', 'Confirm to link the collection.'), { n: 7, side: 'below' });
      D.clearNotes();
      yield* D.click('#choice-yes');
      p.choice = null; p.modal = null; D.s.hover = null;
      p.toastT = TJ('Device linked'); p.toastM = TJ('Offline data collect successfully added');
      yield* toastNote(D, p, 'ok', L('O MTE está ligado ao equipamento.', 'The MTE is linked to the asset.'));
    },
  },
  {
    title: () => L('Exemplo: conferir o serviço MTE', 'Example: check the MTE service'),
    *run(D) {
      yield* D.wait(300);
      const p = yield* openTree(D, { linked: MTE_LINKED(), photo: true });
      yield* rightClick(D, MOTOR1);
      yield* D.hover('#cm-create', { ax: 0.3 });
      yield* D.note('#cm-create', `+ ${TJ('Devices')}`, L('Mostra o que está ligado ao equipamento.', 'Shows what is linked to the asset.'), { n: 1, point: false });
      D.clearNotes();
      yield* D.click('#cm-create', { ax: 0.3 });
      p.menuAt = null; p.modal = 'impl'; D.s.hover = null;
      yield* D.wait(700);
      yield* D.note('#ld-1', T('Linked Devices'), L('O coletor do MTE aparece na lista. Clique nele.', 'The MTE collector shows in the list. Click it.'), { n: 2, side: 'left' });
      D.clearNotes();
      yield* D.click('#ld-1');
      p.modal = 'dev'; D.s.hover = null;
      yield* D.wait(700);
      yield* D.note('#req-device-fields .row', L('O dispositivo', 'The device'), L('Número de série e tipo do coletor do MTE.', 'Serial number and type of the MTE collector.'), { n: 1, side: 'below' });
      yield* D.note('#dv-tech', T('Technique'), L('Elétrica, com a subtécnica do MTE.', 'Electric, with the subtechnique of the MTE.'), { n: 2, side: 'below' });
      yield* D.note('#point-description', T('Point Description'), L('O nome do ponto medido.', 'The name of the measured point.'), { n: 3, side: 'right' });
      yield* D.note('#dv-electric', TJ('Electric'), L('Corrente, tensão e cos φ do motor.', 'Current, voltage and cos φ of the motor.'), { n: 4, side: 'below' });
      yield* D.note('#dv-setup', TJ('Setup'), L('Abre os setups e limites do ponto.', 'Opens the setups and limits of the point.'), { n: 5, side: 'left' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: conferir e ajustar o setup', 'Example: check and adjust the setup'),
    *run(D) {
      yield* D.wait(300);
      const p = yield* openTree(D, { linked: MTE_LINKED(), photo: true });
      p.modal = 'dev'; D.s.hover = null;
      yield* D.wait(500);
      yield* D.click('#dv-setup');
      p.modal = 'setup'; p.setup = 0; D.s.hover = null;
      yield* D.wait(700);
      yield* D.note('#sl-points', T('Points'), L('Escolha o ponto a conferir.', 'Choose the point to check.'), { n: 1, side: 'right' });
      yield* D.note('#points-list', T('Setup Description'), L('Os setups do ponto. Clique em um para ver.', 'The setups of the point. Click one to see it.'), { n: 2, side: 'right' });
      D.clearNotes();
      yield* D.click('#sd-1');
      p.setup = 1; D.s.hover = null;
      yield* D.wait(500);
      yield* D.note('#sl-setup', 'Setup', L('Tipo, número de linhas, faixa de plotagem, fase e tipo.', 'Type, number of lines, plot range, phase and type.'), { n: 3, side: 'below' });
      yield* D.note('#sl-limits', T('Limits'), L('Os limites amarelo e vermelho de RMS, PKPK e SPEC.', 'The yellow and red limits of RMS, PKPK and SPEC.'), { n: 4, side: 'above' });
      D.clearNotes();
      yield* typeIn(D, '#num-line', '400', x => { p.v.lines = x; }, { cps: 8 });
      yield* D.note('#submit-setup', L('Dica!', 'Tip!'), L('Depois de ajustar, salve.', 'After adjusting, save.'), { n: 5, side: 'right', kind: 'ok' });
      D.clearNotes();
      yield* D.click('#submit-setup');
      D.s.hover = null;
      yield* D.wait(900);
    },
  },
  MTE_DOWN,
  MTE_UP,
  // ------------------------------------------------------------------------------- Analisador
  {
    title: () => L('Ver a coleta no Analisador', 'See the collection in the Analyzer'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'analyze', 0, 'analyze-status');
      yield* D.click('#sub-analyze-status');
      yield* open(D, 'treemap', { service: null, svcOpen: false });
      const p = pageOf(D);
      yield* D.note('#dropdown-service', T('Technique'), L(`Em ${B(T('Analyze'))} > ${B(T('Treemap'))}, escolha ${B(TJ('Electric'))}.`, `In ${B(T('Analyze'))} > ${B(T('Treemap'))}, choose ${B(TJ('Electric'))}.`), { n: 1 });
      D.unnote();
      yield* D.click('#dropdown-service');
      p.svcOpen = true;
      yield* D.wait(500);
      yield* D.click('#svc-Electric', { ax: 0.3 });
      p.svcOpen = false; D.s.hover = null;
      yield* open(D, 'treemap', { service: 5 });
      yield* D.reveal('#link-0');
      yield* D.note('#link-0', T('Analyzer'), L('Na linha do equipamento, abra o analisador.', 'On the row of the asset, open the analyzer.'), { n: 2, side: 'left' });
      D.clearNotes();
      yield* D.click('#link-0');
      yield* open(D, 'analyzer', { opt: false });
      const a = pageOf(D);
      yield* D.note('#timeline-box', L('As coletas', 'The collections'), L('Cada ponto da linha do tempo é uma coleta do MTE, estático ou dinâmico.', 'Each point of the timeline is an MTE collection, static or dynamic.'), { n: 1, side: 'below' });
      D.clearNotes();
      yield* D.reveal('#first-row-graph-mte');
      yield* D.note('#first-row-graph-mte', L('Os gráficos do MTE', 'The MTE charts'), L(`Radar, ${B(TJ('Tendency'))} e ${B('RIC')}.`, `Radar, ${B(TJ('Tendency'))} and ${B('RIC')}.`), { n: 2, side: 'below', point: false });
      yield* D.note('#second-row-graph-mte', L('Os gráficos do MTE', 'The MTE charts'), L(`${B(TJ('Polarization'))}, ${B(TJ('Step Voltage'))} e ${B(TJ('Step Voltage - Tension'))}.`, `${B(TJ('Polarization'))}, ${B(TJ('Step Voltage'))} and ${B(TJ('Step Voltage - Tension'))}.`), { n: 3, side: 'above', point: false });
      D.clearNotes();
      yield* D.click('#dfSettingsShow');
      a.opt = true; D.s.hover = null;
      yield* D.wait(500);
      yield* D.note('#btn-mte-collection-request', T('Request Box MTE Collection'), L('Pede ao técnico, por e-mail, uma nova coleta na caixa de ligação.', 'Asks the technician, by email, for a new collection at the junction box.'), { n: 4, side: 'left' });
      yield* D.note('#btn-normal', L('Daqui em diante', 'From here on'), L('Análise, relatório, normal e follow-up seguem o mesmo caminho das outras técnicas.', 'Analysis, report, normal and follow-up follow the same path as the other techniques.'), { n: 5, side: 'left', kind: 'ok' });
      D.clearNotes();
    },
  },
];
