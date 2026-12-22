// The timeline of OPC: where it is, the gateway (the steps of _shared/opc.js), the
// link of a tag in the PdM Plan and the analyzer.

const STEPS = [
  // ------------------------------------------------------------------------------- Onde acessar
  {
    title: () => L('Onde está o OPC Gateway', 'Where the OPC Gateway is'),
    *run(D) {
      yield* D.wait(900);
      yield* D.hover('#nav-devices > .nav-link', { ax: 0.4 });
      yield* D.note('#nav-devices > .nav-link', T('Devices'), L(`Clique em ${B(T('Devices'))}, no menu de cima. Abre o ${B(T('Dashboard'))}.`, `Click ${B(T('Devices'))} in the top menu. The ${B(T('Dashboard'))} opens.`), { n: 1, side: 'below' });
      D.clearNotes();
      yield* moduleHome(D, 'devices', 'dashboard', { hover: null, grid: false });
      yield* D.note('#aside-monitoring-opc', T('Gateway OPC'), L(`No menu lateral, em ${B(T('Inputs'))}.`, `In the side menu, under ${B(T('Inputs'))}.`), { n: 1 });
      D.clearNotes();
      yield* D.click('#aside-monitoring-opc');
      yield* open(D, 'opc', { sn: '', found: false, asideNone: true });
      yield* D.note('#serial-number', T('Serial Number'), L('Aqui você busca o gateway OPC pelo número de série.', 'Here you look up the OPC gateway by its serial number.'), { n: 2 });
      D.clearNotes();
      yield* D.wait(300);
    },
  },

  ...OPC_STEPS(),

  // ------------------------------------------------------------------------------- Vínculo
  {
    title: () => L('Vincular a tag de leitura no equipamento', 'Link the read tag to the asset'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'pdm', 0, 'implantation-create');
      yield* D.note('#sub-implantation-create', T('Tree'), L(`Em ${B(T('PdM Plan'))}, abra a ${B(T('Tree'))}.`, `In ${B(T('PdM Plan'))}, open the ${B(T('Tree'))}.`), { n: 1, point: false, side: 'right' });
      D.clearNotes();
      yield* D.click('#sub-implantation-create');
      yield* open(D, 'tree', { ...TREE0(), exp: [ROOT, AREA_A, SEC_A1] });
      const p = pageOf(D);
      p.linked = ['TAG-VIB-01 - TELEMETRY TAG'];
      yield* D.click(`#${nodeId(MQ1)} > .fancytree-expander`);
      p.exp = [...p.exp, MQ1]; D.s.hover = null;
      yield* D.wait(500);
      yield* D.note(nodeSel(MOTOR1), L('O equipamento', 'The asset'), L('Ache na árvore o equipamento da tag e clique nele com o botão direito.', 'Find the asset of the tag in the tree and right-click it.'), { n: 1 });
      D.unnote();
      yield* rightClick(D, MOTOR1);
      yield* D.note('#cm-telemetry', TJ('Telemetry'), L('Os dispositivos de telemetria do equipamento.', 'The telemetry devices of the asset.'), { n: 2 });
      D.clearNotes();
      p.rec = p.linked;
      yield* menuPick(D, 'telemetry', q => { q.modal = 'recursive'; });
      yield* D.note('#modal-recursive-list', T('Linked Devices'), L('O que já está vinculado ao equipamento.', 'What is already linked to the asset.'), { n: 3, ax: 0.5 });
      yield* D.note('#add-recursive', T('Link Device'), L('Vincula um novo dispositivo.', 'Links a new device.'), { n: 4 });
      D.clearNotes();
      yield* D.click('#add-recursive');
      p.modal = 'link'; D.s.hover = null;
      p.link = { sn: '', found: false, type: 0, cls: 0, cad: 0, name: '', unit: '', sens: '', desc: '', lim: ['', '', '', ''], open: null };
      yield* D.wait(800);
      const l = p.link;
      yield* D.note('#serial-number', T('Serial Number'), L(`Digite o nome amigável da tag (${B(TJ('Read telemetry tag reference'))}).`, `Type the friendly name of the tag (${B(TJ('Read telemetry tag reference'))}).`), { n: 1 });
      D.unnote();
      yield* typeField(D, '#serial-number', REF.temp, v => { l.sn = v; });
      yield* D.click('#btn-search-sn');
      D.s.hover = null;
      yield* D.wait(600);
      l.found = true;
      yield* D.wait(500);
      yield* D.note('#device-type', T('Device Type'), L('Preenchido sozinho.', 'Filled in by itself.'), { n: 2, point: false });
      yield* D.note('#services-col', T('Technique'), L(`Preenchido sozinho: ${B(TJ('Telemetry'))}.`, `Filled in by itself: ${B(TJ('Telemetry'))}.`), { n: 3, point: false });
      yield* D.note('#tl-name', TJ('Name'), L('Um nome curto para a tag.', 'A short name for the tag.'), { n: 4 });
      D.unnote();
      yield* typeField(D, '#tl-name', 'TEMP MOTOR', v => { l.name = v; });
      yield* typeField(D, '#tl-unit', '°C', v => { l.unit = v; });
      yield* D.note('#tl-description', TJ('Description'), L('Texto livre sobre a tag.', 'Free text about the tag.'), { n: 5 });
      D.unnote();
      yield* typeField(D, '#tl-description', L('Temperatura da carcaça', 'Housing temperature'), v => { l.desc = v; }, { cps: 20 });
      yield* D.note('#tl-yellow-top', L('Limites', 'Limits'), L('Os limites inferior e superior, em amarelo e vermelho.', 'The lower and upper limits, in yellow and red.'), { n: 6 });
      D.unnote();
      yield* typeField(D, '#tl-yellow-top', '75', v => { l.lim[2] = v; });
      yield* typeField(D, '#tl-red-top', '85', v => { l.lim[3] = v; });
      yield* D.note('#submit-device', T('Save'), L('Grava o vínculo.', 'Saves the link.'), { n: 7 });
      D.unnote();
      yield* D.click('#submit-device');
      D.s.hover = null; p.modal = 'recursive'; p.linked = [...p.linked, `${REF.temp} - TELEMETRY TAG`]; p.rec = p.linked; D.clearNotes();
      yield* D.wait(600);
      yield* D.note(`#modal-recursive-${p.linked.length - 1}`, L('Vinculada', 'Linked'), L('A tag aparece como um novo dispositivo de telemetria do equipamento.', 'The tag shows as a new telemetry device of the asset.'), { kind: 'ok', ax: 0.5 });
      yield* D.note(`#modal-recursive-${p.linked.length - 1}`, L('Só a leitura', 'Read only'), L('Vincule assim só as tags de leitura. A de escrita é vinculada sozinha, no equipamento do dispositivo escolhido; lá você só confere ou edita.', 'Link this way only the read tags. A write tag is linked by itself, on the asset of the chosen device; there you only check or edit it.'), { kind: 'tip', point: false });
      D.clearNotes();
    },
  },
  {
    title: () => L('Conferir os parâmetros da tag', 'Check the parameters of the tag'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      const k = p.linked.length - 1;
      yield* D.note(`#modal-recursive-${k}`, L('Parâmetros', 'Parameters'), L('Clique no dispositivo para ver ou editar os parâmetros dele.', 'Click the device to see or edit its parameters.'), { n: 1, ax: 0.5 });
      D.clearNotes();
      yield* D.click(`#modal-recursive-${k}`, { ax: 0.5 });
      p.modal = 'link'; D.s.hover = null;
      p.link = { ...p.link, title: p.linked[k], found: true };
      yield* D.wait(800);
      yield* D.note('#tl-form', L('A tag no equipamento', 'The tag on the asset'), L('Nome, unidade, limites e descrição. Altere o que precisar e salve.', 'Name, unit, limits and description. Change what you need and save.'), { n: 2, ax: 0.5, ay: 0.2, side: 'left' });
      D.clearNotes();
      yield* D.click('#modal-device-link .close');
      p.modal = null; D.s.hover = null;
      yield* D.wait(500);
    },
  },

  // ------------------------------------------------------------------------------- Analisador
  {
    title: () => L('Ver os dados no analisador', 'See the data in the analyzer'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'analyze', 0, 'analyze-status');
      D.clearNotes();
      yield* D.click('#sub-analyze-status');
      yield* open(D, 'treemap', { service: null, svcOpen: false });
      const p = pageOf(D);
      yield* D.note('#dropdown-service', T('Technique'), L(`Escolha ${B(TJ('Telemetry'))}.`, `Choose ${B(TJ('Telemetry'))}.`), { n: 1 });
      D.unnote();
      yield* D.click('#dropdown-service');
      p.svcOpen = true;
      yield* D.wait(500);
      yield* D.click('#svc-Telemetry', { ax: 0.3 });
      p.svcOpen = false; D.s.hover = null;
      yield* open(D, 'treemap', { service: 3 });
      yield* D.reveal(`#link-${REF.temp}`);
      yield* D.note(`#grid-monitor tbody tr[data-row="0"]`, L('O dispositivo', 'The device'), L('Ache a linha do dispositivo da tag.', 'Find the row of the device of the tag.'), { n: 2, ax: 0.5, ay: 0.5 });
      yield* D.note(`#link-${REF.temp}`, T('Analyzer'), L('Clique para abrir o analisador.', 'Click to open the analyzer.'), { n: 3 });
      D.clearNotes();
      yield* D.click(`#link-${REF.temp}`);
      yield* open(D, 'analyzer', { points: 0 });
      const a = pageOf(D);
      yield* D.note('#chart-telemetry', L('Sem dados ainda', 'No data yet'), L('Os dados aparecem quando chega a primeira medição, conforme a cadência configurada.', 'The data shows when the first measurement arrives, at the configured cadence.'), { kind: 'warn', point: false, side: 'below' });
      D.unnote();
      yield* D.tween(2600, e => { a.points = Math.round(e * 55); }, t => t);
      yield* D.note('#lbl-tag', L('A tag', 'The tag'), L('O nome amigável e a unidade.', 'The friendly name and the unit.'), { n: 1 });
      a.hoverPt = 44;
      yield* D.move('#chart-telemetry', { ax: 0.79, ay: 0.3 });
      yield* D.note('#chart-telemetry', L('A tendência', 'The trend'), L('Cada ponto é uma leitura. Passe o mouse para ver o valor.', 'Each point is a reading. Hover to see the value.'), { n: 2, point: false, side: 'below' });
      a.hoverPt = null;
      yield* D.note(null, L('E depois?', 'And then?'), L('RDP, follow-up e as outras etapas seguem o mesmo fluxo das outras técnicas.', 'RDP, follow-up and the other stages follow the same flow as the other techniques.'), { kind: 'tip' });
      D.clearNotes();
      yield* D.wait(1200);
    },
  },
];
