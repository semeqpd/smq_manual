// The timeline of MySemeq - MTE, in the order of the PDF: where it is, the side
// menu, the PdM Plan (linking the MTE to an asset, checking it, its setup), the
// download, the upload and the analyzer.

const pageOf = D => D.s.page;

// right-click a node of the tree: the context menu opens under the cursor
function* rightClick(D, sel, active) {
  const p = pageOf(D);
  yield* D.move(sel);
  p.active = active;
  D.s.cur.down = true; yield* D.wait(110); D.s.cur.down = false; D.s.cur.clickAt = D.vt;
  p.menuAt = { x: Math.round(D.s.cur.x) - 4, y: Math.round(D.s.cur.y - CHROME_TOP + (D.s.scroll || 0)) - 4 };
  const mr = SCREEN.rect(D.s, '#tree-menu');
  if (mr && mr.bottom > SCREEN.viewH()) p.menuAt.y = Math.max(D.s.scroll || 0, p.menuAt.y - Math.round(mr.height));
  yield* D.wait(500);
}
function* openTree(D) {
  yield* menuTo(D, 'pdm', 0, 'implantation-create');
  yield* D.click('#sub-implantation-create');
  yield* open(D, 'tree', { exp: [SITE, 'ÁREA A', 'SETOR A1', 'MÁQUINA 01'], active: null, menuAt: null, modal: null, v: {}, toast: null, setup: 0 });
  const p = pageOf(D);
  yield* D.wait(400);
  return p;
}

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
      const p = yield* openTree(D);
      yield* D.note('#n-MOTOR-01 .fancytree-title', L('O equipamento', 'The asset'), L(`Em ${B(T('PdM Plan'))} > ${B(T('Tree'))}, ache o equipamento e clique com o botão direito.`, `In ${B(T('PdM Plan'))} > ${B(T('Tree'))}, find the asset and right-click it.`), { n: 1 });
      D.unnote();
      yield* rightClick(D, '#n-MOTOR-01 .fancytree-title', 'MOTOR 01');
      yield* D.hover('#cm-collect-add', { ax: 0.3 });
      yield* D.note('#cm-collect-add', `+ ${TJ('Offline Collect')}`, L('Liga uma coleta offline ao equipamento.', 'Links an offline collection to the asset.'), { n: 2, point: false });
      D.clearNotes();
      yield* D.click('#cm-collect-add', { ax: 0.3 });
      p.menuAt = null; p.modal = 'off'; D.s.hover = null;
      yield* D.wait(700);
      yield* pickNative(D, 'off-global-service', 6);
      yield* D.note('#og-service', T('Collect technique'), L(`Escolha ${B('ELECTRIC')}.`, `Choose ${B('ELECTRIC')}.`), { n: 3, side: 'left' });
      yield* pickNative(D, 'off-subservice', 0);
      yield* D.note('#og-sub', T('Subtechnique'), L(`O MTE: ${B(T('MTE Static AC'))}, ${B(T('MTE Dynamic AC'))} ou os de corrente contínua (DC).`, `The MTE: ${B(T('MTE Static AC'))}, ${B(T('MTE Dynamic AC'))} or the direct current (DC) ones.`), { n: 4, side: 'left' });
      yield* pickNative(D, 'off-global-cadence', 1);
      yield* D.note('#og-cadence', T('Collect cadence'), L('De quanto em quanto tempo coletar.', 'How often to collect.'), { n: 5, side: 'left' });
      yield* D.note('#first-collect-switch-container', T('Set First Collect Date'), L('Opcional: o dia da primeira coleta.', 'Optional: the day of the first collection.'), { n: 6, side: 'left' });
      D.clearNotes();
      yield* D.click('#link-off-global');
      p.choice = true; D.s.hover = null;
      yield* D.wait(600);
      yield* D.note('#choice-yes', TJ('OK'), L('Confirme para ligar a coleta.', 'Confirm to link the collection.'), { n: 7, side: 'below' });
      D.clearNotes();
      yield* D.click('#choice-yes');
      p.choice = false; p.modal = null; D.s.hover = null;
      p.toast = { t: TJ('Device linked'), m: TJ('Offline data collect successfully added') };
      yield* D.wait(500);
      yield* D.note('#live-toast', L('Pronto', 'Done'), L('O MTE está ligado ao equipamento.', 'The MTE is linked to the asset.'), { kind: 'ok', point: false, side: 'left' });
      D.unnote();
      p.toast = null;
    },
  },
  {
    title: () => L('Exemplo: conferir o serviço MTE', 'Example: check the MTE service'),
    *run(D) {
      yield* D.wait(300);
      const p = yield* openTree(D);
      yield* rightClick(D, '#n-MOTOR-01 .fancytree-title', 'MOTOR 01');
      yield* D.hover('#cm-create', { ax: 0.3 });
      yield* D.note('#cm-create', `+ ${TJ('Devices')}`, L('Mostra o que está ligado ao equipamento.', 'Shows what is linked to the asset.'), { n: 1, point: false });
      D.unnote();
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
      const p = yield* openTree(D);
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
      p.toast = L('Setup salvo.', 'Setup saved.'); D.s.hover = null;
      yield* D.wait(900);
      p.toast = null;
    },
  },
  // ------------------------------------------------------------------------------- Download
  {
    title: () => L('Download MTE: o arquivo para o MTE', 'MTE Download: the file for the MTE'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'management', 1, 'management-electrical-mte-download');
      yield* D.click('#sub-management-electrical-mte-download', { ax: 0.35 });
      yield* open(D, 'mteDown', { sel: [], toast: null });
      const p = pageOf(D);
      yield* D.note('#md-area', T('Filters'), L('Por área, setor, conjunto, número de série, tipo ou equipamento.', 'By area, sector, machine, serial number, type or asset.'), { n: 1, side: 'below' });
      D.clearNotes();
      yield* D.click('#md-ck-0'); p.sel = [0]; D.s.hover = null; yield* D.wait(300);
      yield* D.note('#md-ck-0', L('O equipamento', 'The asset'), L('Marque o equipamento da coleta.', 'Select the asset of the collection.'), { n: 2, side: 'left' });
      yield* D.note('#btn-export', T('Download'), L('Gera o arquivo .csv.', 'Makes the .csv file.'), { n: 3, side: 'left' });
      D.clearNotes();
      yield* D.click('#btn-export');
      yield* D.wait(400);
      yield* D.note('#btn-export', L('O arquivo .csv', 'The .csv file'), L('MTE Estático: duas linhas com os parâmetros de elétrica. MTE Dinâmico: uma linha. Ele é usado na coleta com o MTE.', 'Static MTE: two rows with the electric parameters. Dynamic MTE: one row. It is used in the collection with the MTE.'), { n: 4, side: 'left', kind: 'ok' });
      D.clearNotes();
    },
  },
  // ------------------------------------------------------------------------------- Upload
  {
    title: () => L('Upload MTE: enviar as medições', 'MTE Upload: send the measurements'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'management', 1, 'management-electrical-mte-upload');
      yield* D.click('#sub-management-electrical-mte-upload', { ax: 0.35 });
      yield* open(D, 'mteUp', { file: false, prog: null, done: false, tip: false });
      const p = pageOf(D);
      yield* D.note('#drop-zone', L('O arquivo', 'The file'), L(`Arraste o .zip do MTE para cá ou use ${B(T('Select file'))}.`, `Drag the .zip of the MTE here or use ${B(T('Select file'))}.`), { n: 1, side: 'below' });
      D.clearNotes();
      yield* D.click('#btn-select-file');
      p.file = true; D.s.hover = null;
      yield* D.wait(600);
      yield* D.note('#btn-upload-file', T('Submit'), L('Envia e espera o processamento.', 'Sends and waits for the processing.'), { n: 2, side: 'left' });
      D.clearNotes();
      yield* D.click('#btn-upload-file');
      for (const x of [20, 55, 85, 100]) { p.prog = x; D.s.hover = null; yield* D.wait(300); }
      p.done = true;
      yield* D.wait(500);
      yield* D.reveal('#cards-list');
      yield* D.note('#mte-st-0', T('Status'), L('O resultado de cada linha: sucesso ou erro.', 'The result of each row: success or error.'), { n: 3, side: 'left', kind: 'ok' });
      D.unnote();
      yield* D.hover('#mte-info-2');
      p.tip = true; D.s.hover = null;
      yield* D.wait(300);
      yield* D.note('#mte-info-2', L('O motivo', 'The reason'), L('Passe o mouse no "i" para ver o motivo do erro.', 'Hover the "i" to see the reason of the error.'), { n: 4, side: 'below', kind: 'warn' });
      p.tip = false; D.s.hover = null;
      yield* D.note('#mte-err-2', T('Download'), L('Baixa o arquivo com o erro para conferir.', 'Downloads the file with the error to check it.'), { n: 5, side: 'left' });
      yield* D.note('#cards-list', L('Dica!', 'Tip!'), L('Um e-mail também chega com os sucessos e os erros.', 'An email also arrives with the successes and the errors.'), { n: 6, side: 'above', kind: 'ok', point: false });
      D.clearNotes();
    },
  },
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
