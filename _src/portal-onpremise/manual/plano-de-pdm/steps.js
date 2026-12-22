// The timeline of PdM Plan, in the order of the menu of the OnPremise portal.
// One box per item; the examples say in their title what is being done.

// press, then the state changes
function* press(D, sel, fn, ms = 600) { yield* D.click(sel); fn(); D.s.hover = null; yield* D.wait(ms); }
// the tree again, as the last step left the plant (a step may start by itself)
const NEW_MACHINE = 'MÁQUINA 07 - MQ07', NEW_MOTOR = 'MOTOR - M07';
const treeNow = p => ({ exp: p.exp || TREE0().exp, active: p.active || null });
// close the open window
function* closeM(D, ms = 500) { const p = pageOf(D); yield* D.click('.modal.show .modal-header .close'); p.modal = null; D.s.hover = null; D.s.inner = {}; yield* D.wait(ms); }

const STEPS = [
  // ------------------------------------------------------------------------------- Onde acessar
  {
    title: () => L('Onde está o Plano de PdM', 'Where the PdM Plan is'),
    *run(D) {
      yield* D.wait(900);
      yield* D.hover('#nav-pdm > .nav-link', { ax: 0.4 });
      yield* D.note('#nav-pdm > .nav-link', T('PdM Plan'), L(`No menu de cima. Um clique abre a ${B(T('Tree'))}.`, `In the top menu. A click opens the ${B(T('Tree'))}.`), { n: 1, side: 'below' });
      yield* D.note('#nav-pdm .navbar-menu-sub', L('As ferramentas', 'The tools'), L('Passe o mouse para escolher direto: Ferramentas, Ações em lote e Registrar.', 'Hover to choose directly: Tools, Batch Actions and Register.'), { n: 2, side: 'right' });
      D.clearNotes();
      yield* moduleHome(D, 'pdm', 'tree', { ...TREE0(), exp: [ROOT], asideFull: true });
    },
  },
  {
    title: () => L('O menu lateral', 'The side menu'),
    *run(D) {
      yield* D.wait(400);
      yield* D.note('#aside-menu-toggle', T('Menu'), L('Um clique fecha ou abre o menu.', 'A click closes or opens the menu.'), { n: 1, side: 'right' });
      yield* D.note('#aside-group-tools', T('Tools'), L('A árvore da planta e a etiqueta dos equipamentos.', 'The tree of the site and the asset label.'), { n: 2, side: 'right' });
      yield* D.note('#aside-group-batch-actions', T('Batch Actions'), L('Mudanças em muitos equipamentos de uma vez.', 'Changes in many assets at once.'), { n: 3, side: 'right' });
      yield* D.note('#aside-group-register', T('Register'), L('As rotas lógicas e os modelos de relatório.', 'The logical routes and the report models.'), { n: 4, side: 'right' });
      D.clearNotes();
      yield* D.note('#li-site', L('A planta', 'The site'), L(`Escolha a corporação e a planta, depois clique em ${B(T('Search'))}.`, `Choose the corporation and the site, then click ${B(T('Search'))}.`), { n: 5, side: 'right', kind: 'warn' });
      D.clearNotes();
    },
  },
  // ------------------------------------------------------------------------------- Árvore
  {
    title: () => L('Árvore: a tela', 'Tree: the screen'),
    *run(D) {
      yield* D.wait(300);
      const p = yield* openTree(D, { exp: [ROOT, AREA_A] });
      yield* D.note('.revision', T('Revision'), L('O número da versão da árvore. Aumenta a cada vez que ela é salva.', 'The number of the version of the tree. It goes up each time it is saved.'), { n: 1, side: 'below' });
      yield* D.note('#tree', T('Tree'), L('A planta, a área, o setor, o conjunto e o equipamento, um dentro do outro.', 'The site, the area, the sector, the machine and the asset, one inside the other.'), { n: 2, side: 'above', point: false });
      D.clearNotes();
      yield* D.click(`#${nodeId(SEC_A1)} > .fancytree-expander`);
      p.exp = [ROOT, AREA_A, SEC_A1]; D.s.hover = null; yield* D.wait(400);
      yield* D.note(`#${nodeId(SEC_A1)}`, L('Abrir um nível', 'Open a level'), L('Clique na seta para ver o que está dentro.', 'Click the arrow to see what is inside.'), { n: 3, side: 'right' });
      yield* D.note('#tree-msg', L('O botão direito', 'The right button'), L('Tudo se faz com o botão direito do mouse sobre um item.', 'Everything is done with the right mouse button over an item.'), { n: 4, side: 'above', kind: 'warn' });
      yield* D.note('#register-device', T('Register Device'), L('Cadastra sensores novos.', 'Registers new sensors.'), { n: 5, side: 'below' });
      yield* D.note('#reset-tree', T('Reset'), L('Descarta as mudanças que ainda não foram salvas.', 'Discards the changes not saved yet.'), { n: 6, side: 'below' });
      yield* D.note('#save-tree', T('Save'), L('Grava as mudanças. Fica ativo quando algo muda.', 'Stores the changes. It is enabled when something changes.'), { n: 7, side: 'below' });
      yield* D.note('#pdm-exports-container', T('Actions'), L('Listas e mudanças em lote da planta inteira.', 'Lists and batch changes of the whole site.'), { n: 8, side: 'left' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Árvore: filtrar e pesquisar', 'Tree: filter and search'),
    *run(D) {
      yield* D.wait(300);
      const p = pageOf(D);
      yield* D.note('#li-service', T('Technique'), L('Mostra só os equipamentos com aquela técnica.', 'Shows only the assets with that technique.'), { n: 1, side: 'right' });
      yield* D.note('#li-device_type', L('Online ou offline', 'Online or offline'), L('Mostra só um dos tipos de coleta, ou os dois.', 'Shows only one of the collection types, or both.'), { n: 2, side: 'right' });
      D.clearNotes();
      yield* press(D, '#button-filter-tree', () => { p.searchOpen = true; });
      yield* D.note('#dropdown-filter-tree', L('O que pesquisar', 'What to search'), L('Pelo nome, pelo número do dispositivo ou pelo gateway.', 'By the name, the number of the device or the gateway.'), { n: 3, side: 'right' });
      p.searchOpen = false;
      D.clearNotes();
      yield* typeIn(D, '#input-filter-name', 'BOMBA', x => { p.search = x; }, { cps: 9 });
      p.kids = [{ t: AREA_A, kids: [{ t: 'SETOR A2 - A2', kids: [{ t: 'MÁQUINA 03 - MQ03', kids: [{ t: 'BOMBA - B03' }] }] }] }];
      p.exp = [ROOT, AREA_A, 'SETOR A2 - A2', 'MÁQUINA 03 - MQ03']; D.s.focus = null; yield* D.wait(500);
      yield* D.note(`#${nodeId('BOMBA - B03')}`, L('O resultado', 'The result'), L('A árvore mostra só o que combina com a pesquisa.', 'The tree shows only what matches the search.'), { n: 4, side: 'right', kind: 'ok' });
      D.clearNotes();
      p.search = ''; p.kids = null; p.exp = TREE0().exp; yield* D.wait(400);
    },
  },
  {
    title: () => L('Árvore: o menu do botão direito', 'Tree: the right button menu'),
    *run(D) {
      yield* D.wait(300);
      yield* rightClick(D, MOTOR1);
      const n = (k, i, t, x, o = {}) => D.note(`#cm-${k}`, t, x, { n: i, side: 'right', ...o });
      yield* n('expand-all', 1, TJ('txt_expand_all'), L(`Abre tudo o que está dentro. ${B(TJ('Collapse All'))} fecha.`, `Opens everything inside. ${B(TJ('Collapse All'))} closes it.`));
      yield* n('create', 2, L('Criar', 'Create'), L('Cria o nível de baixo. No equipamento, abre os dispositivos dele.', 'Creates the level below. On an asset, it opens its devices.'));
      yield* n('edit', 3, TJ('txt_edit'), L('Muda o nome, a tag e os dados.', 'Changes the name, the tag and the data.'));
      yield* n('fce', 4, 'FCE', L('A ficha do equipamento. Só aparece no equipamento.', 'The sheet of the asset. It only shows on an asset.'));
      yield* n('duplicate', 5, TJ('txt_duplicate'), L('Faz uma cópia no mesmo lugar, com tudo o que está dentro.', 'Makes a copy in the same place, with everything inside.'));
      yield* n('copy', 6, `${TJ('txt_copy')} / ${TJ('txt_paste')}`, L('Copia o item e cola em outro lugar da árvore.', 'Copies the item and pastes it elsewhere in the tree.'));
      yield* n('disable-enable', 7, TJ('txt_disable_enable'), L('Desliga ou religa o item e tudo o que está dentro.', 'Turns the item and everything inside off or on.'));
      yield* n('delete', 8, TJ('txt_delete'), L('Exclui. O que tem dispositivo ligado ou medição guardada fica.', 'Deletes. What has a linked device or stored measures stays.'), { kind: 'warn' });
      D.clearNotes();
      yield* n('collect-add', 1, `+ ${TJ('Offline Collect')}`, L('Liga uma coleta offline. O item com − desliga.', 'Links an offline collection. The item with − unlinks it.'));
      yield* n('telemetry', 2, TJ('Telemetry'), L('Liga um mesmo dispositivo a todos os equipamentos do nível.', 'Links one device to all the assets of the level.'));
      yield* n('gateway', 3, 'Gateway', L('Marca onde o gateway está instalado.', 'Marks where the gateway is installed.'));
      D.clearNotes();
      yield* menuPick(D, 'quit', null, 400);
    },
  },
  {
    title: () => L('Exemplo: criar um conjunto e um motor', 'Example: create a machine and a motor'),
    *run(D) {
      yield* D.wait(300);
      const p = pageOf(D);
      yield* rightClick(D, SEC_A1);
      yield* D.note('#cm-create', TJ('Machine'), L('No setor, o menu cria um conjunto.', 'On a sector, the menu creates a machine.'), { n: 1, side: 'right' });
      D.clearNotes();
      yield* menuPick(D, 'create', q => { q.modal = 'node'; q.v = {}; q.node = { title: `${TJ('Create')} - ${TJ('Machine')}` }; });
      yield* typeIn(D, '#tree-name', 'MÁQUINA 07', x => { p.v.name = x; }, { cps: 10 });
      yield* D.note('#nd-name', T('Name'), L('Até 50 caracteres.', 'Up to 50 characters.'), { n: 2, side: 'right' });
      yield* typeIn(D, '#tree-tag', 'MQ07', x => { p.v.tag = x; }, { cps: 8 });
      yield* D.note('#nd-tag', T('Tag'), L('Opcional. Até 30 caracteres.', 'Optional. Up to 30 characters.'), { n: 3, side: 'right' });
      D.clearNotes();
      const withNew = kids => { const t = TREE(); t[0].kids[0].kids.push({ t: NEW_MACHINE, kids }); return t; };
      yield* press(D, '#modal-create-save', () => { p.modal = null; p.kids = withNew([]); p.dirty = true; p.active = NEW_MACHINE; p.exp = [ROOT, AREA_A, SEC_A1]; }, 700);
      yield* D.note(`#${nodeId(NEW_MACHINE)}`, L('O conjunto novo', 'The new machine'), L('Já aparece na árvore, mas ainda não foi gravado.', 'It already shows in the tree, but is not stored yet.'), { n: 4, side: 'right', kind: 'warn' });
      D.clearNotes();
      yield* rightClick(D, NEW_MACHINE, 4);
      yield* D.note('#cm-create', TJ('Asset'), L('No conjunto, o menu cria um equipamento.', 'On a machine, the menu creates an asset.'), { n: 5, side: 'right' });
      D.clearNotes();
      yield* menuPick(D, 'create', q => { q.modal = 'node'; q.v = {}; q.node = { asset: true, title: `${TJ('Create')} - ${TJ('Asset')}` }; });
      yield* D.note('#nd-type', T('Asset Type'), L('Motor, redutor, bomba, compressor, mancal, ventilador ou outro.', 'Motor, gearbox, pump, compressor, pillow block, fan or other.'), { n: 6, side: 'right' });
      yield* D.note('#nd-spec', T('Specific Type'), L('Define o template usado nas medições.', 'Defines the template used in the measures.'), { n: 7, side: 'right' });
      yield* D.note('#nd-size', T('Asset Size'), L('Pequeno, médio ou grande.', 'Small, medium or large.'), { n: 8, side: 'right' });
      yield* pickNative(D, 'tree-criticality', 1);
      yield* D.note('#nd-crit', T('Criticality'), L('A importância do equipamento para a planta.', 'How important the asset is for the site.'), { n: 9, side: 'right' });
      yield* typeIn(D, '#tree-name', 'MOTOR', x => { p.v.name = x; }, { cps: 9 });
      yield* typeIn(D, '#tree-tag', 'M07', x => { p.v.tag = x; }, { cps: 8 });
      yield* D.note('#nd-func', T('Functional Location'), L('O código do equipamento no sistema da sua empresa. Aparece nos relatórios.', 'The code of the asset in the system of your company. It shows in the reports.'), { n: 10, side: 'right' });
      D.clearNotes();
      yield* press(D, '#modal-create-save', () => { p.modal = null; p.kids = withNew([{ t: NEW_MOTOR }]); p.active = NEW_MOTOR; p.exp = [ROOT, AREA_A, SEC_A1, NEW_MACHINE]; D.s.inner = {}; }, 700);
      yield* D.note('#save-tree', T('Save'), L('Salve a árvore para gravar os dois. Só depois dá para ligar dispositivos.', 'Save the tree to store both. Only then devices can be linked.'), { n: 11, side: 'below', kind: 'warn' });
      D.clearNotes();
      yield* press(D, '#save-tree', () => { p.dirty = false; p.rev = 43; }, 700);
      yield* D.note('.revision', T('Revision'), L('Subiu: a árvore foi gravada.', 'It went up: the tree was stored.'), { n: 12, side: 'below', kind: 'ok' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: mover, desativar e reativar', 'Example: move, disable and enable'),
    *run(D) {
      yield* D.wait(300);
      const p = pageOf(D);
      const t = TREE(); t[0].kids[0].kids.push({ t: NEW_MACHINE, kids: [{ t: NEW_MOTOR }] });
      p.kids = t; p.exp = [ROOT, AREA_A, SEC_A1, MQ1, NEW_MACHINE]; p.rev = 43; p.active = NEW_MOTOR; yield* D.wait(300);
      yield* D.note(`#${nodeId(NEW_MOTOR)}`, L('Mover', 'Move'), L('Segure o item e arraste até o novo lugar.', 'Hold the item and drag it to the new place.'), { n: 1, side: 'right' });
      D.clearNotes();
      yield* D.move(nodeSel(NEW_MOTOR)); D.s.cur.down = true; yield* D.wait(200);
      yield* D.move(nodeSel(MQ1)); D.s.cur.down = false;
      const t2 = TREE(); t2[0].kids[0].kids[0].kids.push({ t: NEW_MOTOR }); t2[0].kids[0].kids.push({ t: NEW_MACHINE, kids: [] });
      p.kids = t2; p.dirty = true; yield* D.wait(500);
      yield* D.note(`#${nodeId(NEW_MOTOR)}`, L('O novo lugar', 'The new place'), L('O motor agora está na Máquina 01.', 'The motor is now in Machine 01.'), { n: 2, side: 'right', kind: 'ok' });
      D.clearNotes();
      yield* rightClick(D, NEW_MACHINE, 4);
      yield* menuPick(D, 'disable-enable', q => { q.choice = TJ('This action will affect all dependencies of this node. Do you wish to continue?'); });
      yield* D.note('#choice-yes', TJ('OK'), L('Desativa o item e tudo o que está dentro dele.', 'Disables the item and everything inside it.'), { n: 3, side: 'below' });
      D.clearNotes();
      yield* press(D, '#choice-yes', () => { p.choice = null; p.cls = { [NEW_MACHINE]: 'inactive' }; p.active = null; });
      yield* D.note(`#${nodeId(NEW_MACHINE)}`, L('Desativado', 'Disabled'), L('Fica em cinza. Para religar, use o mesmo item do menu.', 'It turns grey. To enable it again, use the same menu item.'), { n: 4, side: 'right' });
      yield* D.note('#save-tree', T('Save'), L('Salve para gravar. Ou use Redefinir para desistir.', 'Save to store it. Or use Reset to give up.'), { n: 5, side: 'below', kind: 'warn' });
      D.clearNotes();
      yield* press(D, '#reset-tree', () => { p.choice = TJ('All changes made to the tree will be lost. Do you wish to continue?'); });
      yield* D.note('#choice-yes', T('Reset'), L('Confirme: a árvore volta como estava gravada.', 'Confirm: the tree goes back to what was stored.'), { n: 6, side: 'below' });
      D.clearNotes();
      yield* press(D, '#choice-yes', () => { p.choice = null; p.cls = null; p.dirty = false; p.kids = null; p.exp = TREE0().exp; p.active = null; });
    },
  },
  {
    title: () => L('Exemplo: preencher a FCE do motor', 'Example: fill in the FCE of the motor'),
    *run(D) {
      yield* D.wait(300);
      const p = pageOf(D);
      yield* rightClick(D, MOTOR1);
      yield* menuPick(D, 'fce', q => { q.modal = 'fce'; q.v = {}; });
      yield* D.note('#fce-plate', L('Os dados da placa', 'The nameplate data'), L('Tipo, fabricante, carcaça, tensão, corrente e os demais dados da placa.', 'Type, manufacturer, carcass, voltage, current and the other data of the nameplate.'), { n: 1, side: 'below' });
      yield* D.note('#fce-bearings', L('Os rolamentos', 'The bearings'), L('O rolamento de cada lado. Eles ajudam a análise a achar defeitos.', 'The bearing of each side. They help the analysis find faults.'), { n: 2, side: 'above' });
      yield* D.note('#fce-file', `${TJ('Template')} / ${TJ('Import')}`, L('Baixe a planilha modelo, preencha e importe para não digitar.', 'Download the model sheet, fill it in and import it, to avoid typing.'), { n: 3, side: 'left' });
      yield* D.note('#fce-attach', T('attachments'), L('Até três arquivos: imagem, PDF, texto ou Word.', 'Up to three files: picture, PDF, text or Word.'), { n: 4, side: 'above' });
      yield* D.note('#save-information', T('Save changes'), L('Grava a ficha.', 'Stores the sheet.'), { n: 5, side: 'above', kind: 'ok' });
      D.clearNotes();
      yield* press(D, '#save-information', () => { p.modal = null; D.s.inner = {}; });
    },
  },
  // ------------------------------------------------------------------------------- Dispositivos
  {
    title: () => L('Dispositivos do equipamento: a janela', 'Devices of the asset: the window'),
    *run(D) {
      yield* D.wait(300);
      const p = pageOf(D);
      yield* rightClick(D, MOTOR1);
      yield* D.note('#cm-create', TJ('Devices'), L('No equipamento, abre a janela dos dispositivos.', 'On an asset, it opens the window of the devices.'), { n: 1, side: 'right' });
      D.clearNotes();
      yield* menuPick(D, 'create', q => { q.modal = 'impl'; q.linked = []; q.photo = false; });
      yield* D.note('#im-photo', T('Asset Photo'), L('Coloque a foto primeiro: sem ela não dá para ligar dispositivos.', 'Add the photo first: without it devices cannot be linked.'), { n: 2, side: 'below', kind: 'warn' });
      yield* D.note('#im-plate', T('Asset Plate Photo'), L('A foto da placa do equipamento.', 'The photo of the nameplate.'), { n: 3, side: 'below' });
      yield* D.note('#im-tpl', T('Apply Templates'), L('Aplica de novo os setups e limites dos templates a todos os dispositivos deste equipamento.', 'Applies the setups and limits of the templates again to all the devices of this asset.'), { n: 4, side: 'below' });
      D.clearNotes();
      yield* press(D, '#im-photo .custom-file', () => { p.photo = true; }, 700);
      yield* D.note('#images-assets', L('A foto', 'The photo'), L('A imagem escolhida. As setas passam de uma foto para outra.', 'The chosen picture. The arrows go from one photo to another.'), { n: 5, side: 'right', kind: 'ok' });
      yield* D.note('#devices-div .list-container', T('Linked Devices'), L('Os dispositivos deste equipamento. Ainda não há nenhum.', 'The devices of this asset. There are none yet.'), { n: 6, side: 'left' });
      yield* D.note('#add-device', T('Link Device'), L('Liga um sensor.', 'Links a sensor.'), { n: 7, side: 'left' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: vincular um sensor ao motor', 'Example: link a sensor to the motor'),
    *run(D) {
      yield* D.wait(300);
      const p = pageOf(D);
      Object.assign(p, { modal: 'impl', photo: true, linked: [], active: MOTOR1 }); yield* D.wait(300);
      yield* press(D, '#add-device', () => { p.modal = 'dev'; p.found = false; p.saved = false; p.replace = false; p.v = {}; p.axis = null; }, 700);
      yield* typeIn(D, '#serial-number', '00001', x => { p.v.sn = x; }, { cps: 8 });
      yield* D.note('#dv-sn', T('Serial Number'), L('O número que está no sensor. Depois clique na lupa.', 'The number on the sensor. Then click the magnifier.'), { n: 1, side: 'below' });
      D.clearNotes();
      yield* press(D, '#btn-search-sn', () => { p.found = true; }, 800);
      yield* D.note('#dv-type', T('Device Type'), L('O portal reconhece o sensor.', 'The portal recognizes the sensor.'), { n: 2, side: 'below' });
      yield* D.note('#dv-tech', T('Technique'), L('As técnicas que o sensor mede. Tire as que não vai usar.', 'The techniques the sensor measures. Remove those you will not use.'), { n: 3, side: 'below' });
      yield* pickNative(D, 'device-base', 1);
      yield* D.note('#device-base-div', T('Device Base'), L('Como o sensor está preso.', 'How the sensor is fixed.'), { n: 4, side: 'below' });
      yield* pickNative(D, 'asset-type', 1);
      yield* typeIn(D, '#order-shaft', '1', x => { p.v.order = x; }, { cps: 6 });
      yield* pickNative(D, 'reference', 1);
      yield* D.note('#point-desc-div', T('Point Description'), L('O tipo, a ordem e o lado: motor, 1, lado acoplado vira M1LA.', 'The type, the order and the side: motor, 1, drive end becomes M1LA.'), { n: 5, side: 'above' });
      yield* D.note('#dv-custom-point', T('Custom Description'), L('Marque só se precisar escrever um nome próprio.', 'Check it only if you need to write your own name.'), { n: 6, side: 'above' });
      D.clearNotes();
      yield* D.note('#axis-radios', TJ('Direction'), L('Escolha o desenho igual à posição do sensor.', 'Choose the drawing that matches the position of the sensor.'), { n: 7, side: 'left' });
      yield* press(D, '#ax-1 img', () => { p.axis = 1; });
      yield* D.note('#dv-custom', TJ('Custom Axis'), L('Se nenhum desenho servir, marque e diga a direção de cada eixo.', 'If no drawing fits, check it and set the direction of each axis.'), { n: 8, side: 'left' });
      D.clearNotes();
      yield* D.note('#dv-temp', TJ('Temperature'), L('Os limites amarelo e vermelho da temperatura.', 'The yellow and red limits of the temperature.'), { n: 9, side: 'left' });
      D.clearNotes();
      yield* D.note('#submit-device', T('Save'), L('Liga o sensor ao motor.', 'Links the sensor to the motor.'), { n: 10, side: 'above', kind: 'ok' });
      D.clearNotes();
      yield* press(D, '#submit-device', () => { p.modal = 'impl'; p.linked = ['00001 - AXON HD']; D.s.inner = {}; }, 700);
      yield* D.note('#ld-0', L('Pronto', 'Done'), L('O sensor aparece na lista do equipamento.', 'The sensor shows in the list of the asset.'), { n: 11, side: 'left', kind: 'ok' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: conferir o setup e os limites do sensor', 'Example: check the setup and limits of the sensor'),
    *run(D) {
      yield* D.wait(300);
      const p = pageOf(D);
      Object.assign(p, { modal: 'impl', photo: true, linked: LINKED(), active: MOTOR1 }); yield* D.wait(300);
      yield* press(D, '#ld-0 .device-list-name', () => { p.modal = 'dev'; p.found = true; p.saved = true; p.axis = 1; p.v = { sn: '00001', 'device-base': 1, 'asset-type': 1, order: '1', reference: 1 }; }, 700);
      yield* D.note('#dv-records', T('Records'), L('Quem ligou o sensor e quando.', 'Who linked the sensor and when.'), { n: 1, side: 'above' });
      yield* D.note('#open-device-params', T('Params'), L('Os parâmetros gravados no próprio sensor.', 'The parameters stored in the sensor itself.'), { n: 2, side: 'above' });
      yield* D.note('#dv-setup', TJ('Setup'), L('Abre os setups e os limites do ponto.', 'Opens the setups and limits of the point.'), { n: 3, side: 'left' });
      D.clearNotes();
      yield* press(D, '#dv-setup', () => { p.modal = 'setup'; p.setup = 0; D.s.inner = {}; }, 700);
      yield* D.note('#sl-points', T('Points'), L('O ponto e a técnica.', 'The point and the technique.'), { n: 1, side: 'right' });
      yield* D.note('#points-list', T('Setup Description'), L('Os setups do ponto. Clique em um para ver.', 'The setups of the point. Click one to see it.'), { n: 2, side: 'right' });
      yield* D.note('#sl-setup', 'Setup', L('Como a medição é feita: linhas, faixa, médias e filtros.', 'How the measure is made: lines, range, averages and filters.'), { n: 3, side: 'below' });
      yield* D.note('#sl-limits', T('Limits'), L('Os limites amarelo e vermelho. Eles definem o status do equipamento.', 'The yellow and red limits. They define the status of the asset.'), { n: 4, side: 'above' });
      yield* D.note('#submit-setup', T('Save'), L('Salve se mudar alguma coisa.', 'Save if you change something.'), { n: 5, side: 'right', kind: 'warn' });
      D.clearNotes();
      yield* closeM(D);
    },
  },
  {
    title: () => L('Exemplo: substituir ou desvincular um sensor', 'Example: replace or unlink a sensor'),
    *run(D) {
      yield* D.wait(300);
      const p = pageOf(D);
      Object.assign(p, { modal: 'impl', photo: true, linked: LINKED(), active: MOTOR1 }); yield* D.wait(500);
      yield* press(D, '#ld-act-0', () => { p.devMenu = 0; });
      yield* D.note('#btn-device-option-replace', T('Replace device'), L('Troca o sensor por outro e mantém o ponto.', 'Changes the sensor for another and keeps the point.'), { n: 1, side: 'left' });
      yield* D.note('#btn-device-option-remove', T('Unlink device'), L('Tira o sensor do equipamento.', 'Takes the sensor off the asset.'), { n: 2, side: 'left' });
      D.clearNotes();
      yield* press(D, '#btn-device-option-replace', () => { p.devMenu = null; p.modal = 'dev'; p.replace = true; p.found = false; p.saved = false; p.v = {}; }, 700);
      yield* D.note('#replacement-current-device', T('Current device'), L('O sensor que vai sair.', 'The sensor that will go out.'), { n: 1, side: 'below' });
      yield* typeIn(D, '#serial-number', '00009', x => { p.v.sn = x; }, { cps: 8 });
      yield* D.note('#dv-sn', T('Serial Number'), L('O número do sensor novo. Clique na lupa, confira e salve.', 'The number of the new sensor. Click the magnifier, check it and save.'), { n: 2, side: 'below' });
      D.clearNotes();
      yield* press(D, '.modal.show .modal-header .close', () => { p.replace = false; p.modal = 'impl'; p.v = {}; D.s.inner = {}; });
      yield* press(D, '#ld-act-0', () => { p.devMenu = 0; });
      yield* press(D, '#btn-device-option-remove', () => { p.devMenu = null; p.modal = 'reason'; }, 700);
      yield* typeIn(D, '#unlink-reason', L('Sensor com defeito', 'Faulty sensor'), x => { p.v.reason = x; }, { cps: 14 });
      yield* D.note('#ur-box', T('Reason for unlinking'), L('O motivo é obrigatório e fica no histórico.', 'The reason is mandatory and stays in the history.'), { n: 3, side: 'below', kind: 'warn' });
      yield* D.note('#ur-ok', T('Unlink'), L('O sensor sai e fica livre para outro equipamento.', 'The sensor goes out and is free for another asset.'), { n: 4, side: 'below' });
      D.clearNotes();
      yield* closeM(D);
    },
  },
  {
    title: () => L('Exemplo: registrar sensores novos', 'Example: register new sensors'),
    *run(D) {
      yield* D.wait(300);
      const p = pageOf(D);
      p.modal = null; p.v = {};
      yield* press(D, '#register-device', () => { p.modal = 'reg'; p.v = { sns: [''] }; }, 700);
      yield* D.note('#rd-type', T('Device Type'), L('O tipo dos sensores que vai cadastrar.', 'The type of the sensors you will register.'), { n: 1, side: 'below' });
      yield* typeIn(D, '#rd-sn-0', '00010', x => { p.v.sns = [x]; }, { cps: 9 });
      yield* D.note('#rd-table', T('Serial Number'), L('Um número por linha. O + verde cria mais linhas.', 'One number per row. The green + adds rows.'), { n: 2, side: 'above' });
      yield* D.note('#rd-file', T('Serial File'), L('São muitos? Envie uma planilha .xlsx.', 'Are there many? Send an .xlsx sheet.'), { n: 3, side: 'below' });
      yield* D.note('#device-template', T('Template'), L('Baixa a planilha modelo para preencher.', 'Downloads the model sheet to fill in.'), { n: 4, side: 'right' });
      yield* D.note('#save-information-device', T('Save'), L('Cadastra os sensores. Agora eles podem ser vinculados.', 'Registers the sensors. Now they can be linked.'), { n: 5, side: 'above', kind: 'ok' });
      D.clearNotes();
      yield* press(D, '#save-information-device', () => { p.modal = null; p.toastT = TJ('Create success'); p.toastM = `1 ${TJ('device is successfully register')}`; });
      yield* toastNote(D, p, 'ok', L('O sensor 00010 foi cadastrado.', 'Sensor 00010 was registered.'));
      p.toastT = p.toastM = null;
    },
  },
  // ------------------------------------------------------------------------------- Coleta e gateway
  {
    title: () => L('Exemplo: adicionar uma coleta offline', 'Example: add an offline collection'),
    *run(D) {
      yield* D.wait(300);
      const p = pageOf(D);
      yield* rightClick(D, MQ1);
      yield* D.note('#cm-collect-add', `+ ${TJ('Offline Collect')}`, L('Num conjunto, vale para todos os equipamentos dele.', 'On a machine, it applies to all its assets.'), { n: 1, side: 'right' });
      D.clearNotes();
      yield* menuPick(D, 'collect-add', q => { q.modal = 'off'; q.offRemove = false; q.first = false; q.offOpen = false; q.v = {}; });
      yield* pickNative(D, 'off-global-service', 1);
      yield* D.note('#og-service', T('Collect technique'), L('A técnica que vai ser coletada à mão.', 'The technique that will be collected by hand.'), { n: 2, side: 'below' });
      yield* pickNative(D, 'off-global-cadence', 1);
      yield* D.note('#og-cadence', T('Collect cadence'), L('De quanto em quanto tempo coletar.', 'How often to collect.'), { n: 3, side: 'below' });
      yield* press(D, '#first-collect-switch-container label', () => { p.first = true; });
      yield* D.note('#input-first-collect-date', T('First Collect Date'), L('Opcional: o dia da primeira coleta.', 'Optional: the day of the first collection.'), { n: 4, side: 'above' });
      D.clearNotes();
      yield* press(D, '#off-links-sum', () => { p.offOpen = true; });
      yield* D.note('#off-links-list', TJ('Will be linked'), L('Os equipamentos que vão receber a coleta. Confira antes de salvar.', 'The assets that will get the collection. Check them before saving.'), { n: 5, side: 'above', kind: 'warn' });
      D.clearNotes();
      yield* press(D, '#link-off-global', () => { p.choice = TJ('This action will add offline data collect to all equipment below this level. Do you wish to continue?'); });
      yield* D.note('#choice-yes', TJ('OK'), L('Confirme para ligar a coleta.', 'Confirm to link the collection.'), { n: 6, side: 'below' });
      D.clearNotes();
      yield* press(D, '#choice-yes', () => { p.choice = null; p.modal = null; p.toastT = TJ('Device linked'); p.toastM = TJ('Offline data collect successfully added'); D.s.inner = {}; });
      yield* toastNote(D, p, 'ok', L('Os dois equipamentos já têm a coleta offline.', 'Both assets now have the offline collection.'));
    },
  },
  {
    title: () => L('Exemplo: remover uma coleta offline', 'Example: remove an offline collection'),
    *run(D) {
      yield* D.wait(300);
      const p = pageOf(D);
      yield* rightClick(D, MQ1);
      yield* menuPick(D, 'collect-remove', q => { q.modal = 'off'; q.offRemove = true; q.first = false; q.offOpen = true; q.v = {}; });
      yield* pickNative(D, 'off-global-service', 1);
      yield* D.note('#og-service', T('Collect technique'), L('A técnica que vai sair.', 'The technique that will go out.'), { n: 1, side: 'below' });
      yield* D.note('#off-links-list', TJ('Will be unlinked'), L('Os equipamentos que vão perder a coleta.', 'The assets that will lose the collection.'), { n: 2, side: 'above', kind: 'warn' });
      yield* D.note('#link-off-global', TJ('txt_delete'), L('O portal pede a confirmação e o motivo.', 'The portal asks for the confirmation and the reason.'), { n: 3, side: 'above' });
      D.clearNotes();
      yield* closeM(D);
    },
  },
  {
    title: () => L('Exemplo: telemetria e gateway de um conjunto', 'Example: telemetry and gateway of a machine'),
    *run(D) {
      yield* D.wait(300);
      const p = pageOf(D);
      yield* rightClick(D, MQ1);
      yield* menuPick(D, 'telemetry', q => { q.modal = 'recursive'; });
      yield* D.note('#modal-recursive .list-container', T('Linked Devices'), L('Os dispositivos ligados ao conjunto inteiro.', 'The devices linked to the whole machine.'), { n: 1, side: 'right' });
      yield* D.note('#add-recursive', T('Link Device'), L('Liga um dispositivo a todos os equipamentos do conjunto. É a mesma janela do sensor.', 'Links a device to all the assets of the machine. It is the same window of the sensor.'), { n: 2, side: 'below' });
      D.clearNotes();
      yield* closeM(D);
      yield* rightClick(D, MQ1);
      yield* menuPick(D, 'gateway', q => { q.modal = 'gwList'; q.gwDone = false; });
      yield* D.note('#add-gw-link', T('Install'), L('Diz qual gateway está neste conjunto.', 'Tells which gateway is in this machine.'), { n: 3, side: 'below' });
      D.clearNotes();
      yield* press(D, '#add-gw-link', () => { p.modal = 'gwLink'; p.found = false; p.v = {}; }, 700);
      yield* typeIn(D, '#serial-number-gw', '0001', x => { p.v.gw = x; }, { cps: 8 });
      yield* press(D, '#gb-sn #btn-search-sn', () => { p.found = true; });
      yield* D.note('#gb-sn', T('Serial Number'), L('Digite o número do gateway e clique na lupa.', 'Type the number of the gateway and click the magnifier.'), { n: 4, side: 'below' });
      yield* D.note('#gb-ver', T('Gateway Version'), L('A versão e o part number vêm do cadastro.', 'The version and the part number come from the register.'), { n: 5, side: 'below' });
      yield* D.note('#gb-img', T('Image'), L('Opcional: uma foto do gateway instalado.', 'Optional: a photo of the installed gateway.'), { n: 6, side: 'below' });
      D.clearNotes();
      yield* press(D, '#submit-gw', () => { p.modal = 'gwList'; p.gwDone = true; }, 700);
      yield* D.note('#modal-list-gw-0', T('Installed Gateways'), L('O gateway 0001 está no conjunto.', 'Gateway 0001 is in the machine.'), { n: 7, side: 'right', kind: 'ok' });
      D.clearNotes();
      yield* closeM(D);
    },
  },
  // ------------------------------------------------------------------------------- Ações
  {
    title: () => L('Ações: Equipamentos', 'Actions: Assets'),
    *run(D) {
      yield* D.wait(300);
      const p = pageOf(D);
      yield* D.note('#li-exp-assets', T('Assets'), L('A lista de todos os equipamentos da planta.', 'The list of all the assets of the site.'), { n: 1, side: 'left' });
      D.clearNotes();
      yield* press(D, '#exp-assets', () => { p.modal = 'assets'; }, 700);
      yield* D.note('#acc-modal-table-filters', T('Filters'), L('Filtre por área, setor, conjunto, grupo, tipo, criticidade ou status.', 'Filter by area, sector, machine, group, type, criticality or status.'), { n: 1, side: 'below' });
      yield* D.note('#at-export', TJ('Export'), L('Baixa a lista em Excel.', 'Downloads the list in Excel.'), { n: 2, side: 'below' });
      yield* D.note('#at-import', TJ('Import'), L('Importa a planilha com a localização funcional de cada equipamento. O portal mostra o que muda antes de gravar.', 'Imports the sheet with the functional location of each asset. The portal shows what changes before storing.'), { n: 3, side: 'below' });
      D.clearNotes();
      yield* closeM(D);
    },
  },
  {
    title: () => L('Ações: Vínculos de Dispositivos', 'Actions: Devices Links'),
    *run(D) {
      yield* D.wait(300);
      const p = pageOf(D);
      yield* press(D, '#exp-devices-links', () => { p.modal = 'links'; p.tab = 'dev'; }, 700);
      yield* D.note('#tab-dev', T('Devices'), L('O que está ligado a cada equipamento, online e offline.', 'What is linked to each asset, online and offline.'), { n: 1, side: 'below' });
      yield* D.note('#table-devices-links-box', L('A lista', 'The list'), L('Sensor, direção, ponto, cadência e a próxima coleta. Role para o lado para ver tudo.', 'Sensor, direction, point, cadence and the next collection. Scroll sideways to see everything.'), { n: 2, side: 'below' });
      yield* D.note('#dl-export', TJ('Export'), L('Baixa em Excel.', 'Downloads it in Excel.'), { n: 3, side: 'right' });
      D.clearNotes();
      yield* press(D, '#tab-hist', () => { p.tab = 'hist'; D.s.innerX = {}; D.s.inner = {}; });
      yield* D.note('#tab-hist', T('History'), L('Os sensores que já saíram, com as datas.', 'The sensors that already went out, with the dates.'), { n: 4, side: 'below' });
      D.clearNotes();
      yield* closeM(D);
    },
  },
  {
    title: () => L('Ações: Templates', 'Actions: Templates'),
    *run(D) {
      yield* D.wait(300);
      const p = pageOf(D);
      yield* press(D, '#exp-templates', () => { p.modal = 'tpl'; p.tab = 'info'; p.applied = null; p.fA = p.fG = false; p.hidden = []; }, 700);
      yield* D.note('#tab-info', T('Info'), L('Cada equipamento e a situação do template dele.', 'Each asset and the state of its template.'), { n: 1, side: 'below' });
      yield* D.note('#bt-st-0', TJ('Up to Date'), L('Usa a última versão do template.', 'Uses the last version of the template.'), { n: 2, side: 'below', kind: 'ok' });
      yield* D.note('#bt-st-1', TJ('Pending apply'), L('O tipo do equipamento tem um template que ainda não foi aplicado nele.', 'The type of the asset has a template that was not applied to it yet.'), { n: 3, side: 'below' });
      yield* D.note('#bt-st-2', TJ('Outdated'), L('O template mudou depois de aplicado.', 'The template changed after it was applied.'), { n: 4, side: 'below' });
      yield* D.note('#bt-ap-1', TJ('Apply Template'), L('Troca os setups e limites atuais pelos do template. O portal pede confirmação.', 'Replaces the current setups and limits with those of the template. The portal asks to confirm.'), { n: 5, side: 'left', kind: 'warn' });
      D.clearNotes();
      yield* press(D, '#bt-ap-1', () => { p.choice = TJ('Applying the template changes all current setups and limits of the selected asset. Confirm change?'); });
      yield* press(D, '#choice-yes', () => { p.choice = null; p.applied = 1; });
      yield* D.note('#bt-st-1', L('Aplicado', 'Applied'), L('O redutor agora está atualizado.', 'The gearbox is now up to date.'), { n: 6, side: 'below', kind: 'ok' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: aplicar o template na Área A', 'Example: apply the template to Area A'),
    *run(D) {
      yield* D.wait(300);
      const p = pageOf(D);
      Object.assign(p, { modal: 'tpl', tab: 'info', hidden: [], fA: false }); yield* D.wait(200);
      yield* press(D, '#tab-apply', () => { p.tab = 'apply'; D.s.inner = {}; D.s.innerX = {}; });
      yield* D.note('#bt-service', T('Technique'), L('Escolha a técnica do template.', 'Choose the technique of the template.'), { n: 1, side: 'below' });
      yield* press(D, '#bt-area .select2-selection', () => { p.fA = true; });
      yield* D.note('#bt-area', T('Area'), L('Filtre a Área A.', 'Filter Area A.'), { n: 2, side: 'below' });
      yield* press(D, '#bt-h-1', () => { p.hidden = [1]; });
      yield* D.note('#bt-h-1', TJ('Black List'), L('O redutor fica de fora.', 'The gearbox is left out.'), { n: 3, side: 'left' });
      yield* D.note('#btn-apply-batch-template', T('Apply Template'), L('Mostra um resumo e aplica em todos os da lista.', 'Shows a summary and applies it to all in the list.'), { n: 4, side: 'below', kind: 'ok' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: mudar o tipo específico dos motores', 'Example: change the specific type of the motors'),
    *run(D) {
      yield* D.wait(300);
      const p = pageOf(D);
      Object.assign(p, { modal: 'tpl', hidden: [], fG: false, v: {} });
      yield* press(D, '#tab-edit', () => { p.tab = 'edit'; D.s.inner = {}; D.s.innerX = {}; });
      yield* press(D, '#bt-group .select2-selection', () => { p.fG = true; });
      yield* D.note('#bt-group', T('Group'), L('Escolha um só grupo. O botão só fica ativo com ele.', 'Choose a single group. The button is only enabled with it.'), { n: 1, side: 'below', kind: 'warn' });
      yield* D.note('#btn-edit-batch-template', T('Edit Specific Asset'), L('Abre a mudança dos equipamentos da lista.', 'Opens the change of the assets of the list.'), { n: 2, side: 'below' });
      D.clearNotes();
      yield* press(D, '#btn-edit-batch-template', () => { p.modal = 'editType'; D.s.inner = {}; D.s.innerX = {}; }, 700);
      yield* pickNative(D, 'batch-edit-modal-asset-type', 2);
      yield* D.note('#be-type', T('New Specific Type'), L('O tipo novo de todos os motores.', 'The new type of all the motors.'), { n: 3, side: 'below' });
      yield* D.note('#table-batch-edit-preview', L('A conferência', 'The check'), L('Como cada equipamento vai ficar.', 'How each asset will be.'), { n: 4, side: 'below' });
      yield* D.note('#confirm-batch-edit', T('Edit'), L(`Grava o tipo. Depois, aplique o template em ${B(T('Batch Apply'))}.`, `Stores the type. Then apply the template in ${B(T('Batch Apply'))}.`), { n: 5, side: 'above', kind: 'ok' });
      D.clearNotes();
      yield* closeM(D);
    },
  },
  {
    title: () => L('Exemplo: preencher a FCE em lote', 'Example: fill in the FCE in batch'),
    *run(D) {
      yield* D.wait(300);
      const p = pageOf(D);
      p.modal = null;
      yield* press(D, '#exp-batch-fce', () => { p.modal = 'bfce'; p.imported = false; }, 700);
      yield* D.note('#batch-fce-tabs', L('Os grupos', 'The groups'), L('Uma aba para cada tipo de equipamento, com os dados da ficha.', 'A tab for each type of asset, with the data of the sheet.'), { n: 1, side: 'below' });
      yield* D.note('#btn-export-batch-fce', TJ('Export'), L('Baixa a planilha. Preencha os campos no Excel, sem mudar os nomes.', 'Downloads the sheet. Fill in the fields in Excel, without changing the names.'), { n: 2, side: 'below' });
      yield* D.note('#btn-import-batch-fce', TJ('Import'), L('Envie a planilha preenchida.', 'Send the filled sheet.'), { n: 3, side: 'below' });
      D.clearNotes();
      yield* press(D, '#btn-import-batch-fce', () => { p.imported = true; D.s.inner = {}; D.s.innerX = {}; }, 900);
      yield* D.note('#bf-ch-1', TJ('Change'), L('O que mudou em cada equipamento.', 'What changed in each asset.'), { n: 4, side: 'below' });
      yield* D.note('#btn-save-batch-fce', T('Save'), L('Só agora os dados são gravados.', 'Only now the data is stored.'), { n: 5, side: 'above', kind: 'ok' });
      D.clearNotes();
      yield* closeM(D);
    },
  },
  {
    title: () => L('Exemplo: mudar a próxima coleta e a cadência', 'Example: change the next collection and the cadence'),
    *run(D) {
      yield* D.wait(300);
      const p = pageOf(D);
      p.modal = null;
      yield* press(D, '#exp-batch-collect', () => { Object.assign(p, { modal: 'collect', tab: 'next', fA: false, hidden: [], dateDone: false, cadDone: false, v: {} }); }, 700);
      yield* D.note('#tab-next', T('Next Collect'), L('A última ação e a data da próxima coleta de cada equipamento.', 'The last action and the date of the next collection of each asset.'), { n: 1, side: 'below' });
      yield* press(D, '#ca-area .select2-selection', () => { p.fA = true; });
      yield* D.note('#ca-area', T('Filters'), L('Filtre os equipamentos e escolha uma só técnica.', 'Filter the assets and choose a single technique.'), { n: 2, side: 'below' });
      yield* D.note('#ca-edit', T('Edit'), L('Muda todos os da lista.', 'Changes all in the list.'), { n: 3, side: 'below' });
      D.clearNotes();
      yield* press(D, '#ca-edit', () => { p.modal = 'collectOk'; D.s.inner = {}; D.s.innerX = {}; }, 700);
      yield* D.click('#next-collect-new-date'); p.v.date = '2027-01-15'; D.s.hover = null; yield* D.wait(400);
      yield* D.note('#cc-new', T('New Date'), L('A nova data da próxima coleta.', 'The new date of the next collection.'), { n: 4, side: 'below' });
      yield* D.note('#cc-table', L('A conferência', 'The check'), L('A data de antes e a nova.', 'The date before and the new one.'), { n: 5, side: 'below' });
      D.clearNotes();
      yield* press(D, '#cc-save', () => { p.modal = 'collect'; p.dateDone = true; }, 700);
      yield* press(D, '#tab-cad', () => { p.tab = 'cad'; });
      yield* D.note('#tab-cad', T('Change Cadence'), L('A mesma forma, para mudar de quanto em quanto tempo coletar.', 'The same way, to change how often to collect.'), { n: 6, side: 'below' });
      D.clearNotes();
      yield* press(D, '#ca-edit', () => { p.modal = 'collectOk'; D.s.inner = {}; D.s.innerX = {}; }, 700);
      yield* pickNative(D, 'change-cadence-new-cadence', 2);
      yield* D.note('#cc-new', T('New Cadence'), L('A nova cadência. Confira e salve.', 'The new cadence. Check it and save.'), { n: 7, side: 'below', kind: 'ok' });
      D.clearNotes();
      yield* closeM(D);
    },
  },
  // ------------------------------------------------------------------------------- Importar instalação
  {
    title: () => L('Exemplo: importar uma instalação em uma planta vazia', 'Example: import an installation into an empty site'),
    *run(D) {
      yield* D.wait(300);
      yield* open(D, 'tree', { ...TREE0(), empty: true });
      const p = pageOf(D);
      yield* D.note('#site-import-why', T('Import an installation?'), L('Aparece quando a planta escolhida não tem nada na árvore.', 'It shows when the chosen site has nothing in the tree.'), { n: 1, side: 'right' });
      yield* D.note('#site-import-select', T('Import an installation'), L('Traz a árvore, os dispositivos e os vínculos de um arquivo .tar.', 'Brings the tree, the devices and the links from a .tar file.'), { n: 2, side: 'above' });
      D.clearNotes();
      yield* press(D, '#site-import-select', () => { p.modal = 'siteImport'; p.imp = {}; }, 700);
      yield* D.note('#site-import-destination', T('Destination plant'), L('Confira a planta que vai receber os dados.', 'Check the site that will get the data.'), { n: 3, side: 'below', kind: 'warn' });
      yield* press(D, '#site-import-change', () => { p.imp = { file: 'instalacao-planta-demo.tar' }; }, 600);
      yield* D.note('#si-drop', L('O arquivo', 'The file'), L('Escolha o .tar da instalação, ou arraste para cá.', 'Choose the .tar of the installation, or drag it here.'), { n: 4, side: 'right' });
      yield* D.note('#site-import-submit', T('Import'), L('Começa a importação. Espere terminar sem fechar a página.', 'Starts the import. Wait until it ends without closing the page.'), { n: 5, side: 'above' });
      D.clearNotes();
      yield* press(D, '#site-import-submit', () => { p.imp = { ...p.imp, done: true }; }, 900);
      yield* D.note('#si-table', T('Import results'), L('O que entrou, o que já existia e o que falhou.', 'What came in, what already existed and what failed.'), { n: 6, side: 'left' });
      yield* D.note('#site-import-download', T('Download import result'), L('Baixe o arquivo do resultado e envie para a SEMEQ.', 'Download the result file and send it to SEMEQ.'), { n: 7, side: 'above', kind: 'warn' });
      yield* D.note('#si-close', L('Depois de importar', 'After importing'), L('Confira a calibração e os ajustes elétricos dos dispositivos antes de usar as medições.', 'Check the calibration and the electrical settings of the devices before using the measures.'), { n: 8, side: 'above', kind: 'warn' });
      D.clearNotes();
      yield* closeM(D);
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
      yield* open(D, 'assetLabel', { fo: false, lfArea: false, hidden: [], label: false });
      yield* D.note('#table-asset-label', L('Os equipamentos', 'The assets'), L('Os equipamentos da planta escolhida.', 'The assets of the chosen site.'), { n: 1, side: 'above' });
      yield* D.note('#hide-0', TJ('Black List'), L('Marcado, o equipamento fica fora da impressão.', 'Checked, the asset is left out of the print.'), { n: 2, side: 'left' });
      D.clearNotes();
      yield* openPanel(D, 'asset-label-filters', 3);
      yield* D.note('#lf-area', T('Filters'), L('Área, setor, máquina, criticidade, tipo e equipamento. A lista mostra só o que passa neles.', 'Area, sector, machine, criticality, type and asset. The list shows only what matches the filters.'), { n: 4, side: 'below' });
      yield* D.note('#btn-clear-hidden', T('Clear Black List'), L('Desmarca todos.', 'Unchecks all.'), { n: 5, side: 'below' });
      yield* D.note('#btn-clear-filter', T('Clear Filters'), L('Volta a lista inteira.', 'Brings back the whole list.'), { n: 6, side: 'below' });
      yield* D.note('#open-asset-print-params', T('Print Filtered'), L('Exporta as etiquetas da lista.', 'Exports the labels of the list.'), { n: 7, side: 'below' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: exportar as etiquetas da Área A', 'Example: export the labels of Area A'),
    *run(D) {
      const p = pageOf(D);
      p.fo = true;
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
  // ------------------------------------------------------------------------------- Vínculo Offline em Lote
  {
    title: () => L('Vínculo Offline em Lote: a tela', 'Batch Offline Link: the screen'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'pdm', 1, 'batch-link');
      yield* D.note('#sub-batch-link', T('Batch Offline Link'), L(`Fica em ${B(T('PdM Plan'))} > ${B(T('Batch Actions'))}.`, `It is in ${B(T('PdM Plan'))} > ${B(T('Batch Actions'))}.`), { n: 1, side: 'right' });
      D.clearNotes();
      yield* D.click('#sub-batch-link', { ax: 0.35 });
      yield* open(D, 'batchLink', { fo: false, hidden: [], fArea: false, linkedNow: false, modal: null, v: {}, open: null, hi: null });
      yield* D.note('#table-assets', L('Os equipamentos', 'The assets'), L('Todos os da planta, com as técnicas offline que já têm.', 'All of the site, with the offline techniques they already have.'), { n: 1, side: 'above' });
      yield* D.note('#bl-t-0', TJ('Not linked'), L('Ainda não tem coleta offline.', 'It has no offline collection yet.'), { n: 2, side: 'left' });
      yield* D.note('#bl-t-4', T('Technique'), L('Cada símbolo é uma técnica já ligada.', 'Each symbol is a technique already linked.'), { n: 3, side: 'left' });
      yield* D.note('#bl-h-0', TJ('Black List'), L('Marcado, o equipamento fica fora do vínculo.', 'Checked, the asset is left out of the link.'), { n: 4, side: 'left' });
      D.clearNotes();
      yield* openPanel(D, 'batch-link-filters', 5);
      yield* D.note('#btn-clear-hidden', T('Clear Black List'), L('Desmarca todos.', 'Unchecks all.'), { n: 6, side: 'below' });
      yield* D.note('#open-offline-link-multi', T('Offline Collect'), L('Liga a coleta a todos os da lista.', 'Links the collection to all in the list.'), { n: 7, side: 'below' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: vibração offline em toda a Área A', 'Example: offline vibration in the whole Area A'),
    *run(D) {
      const p = pageOf(D);
      p.fo = true;
      yield* D.wait(300);
      yield* press(D, '#bl-area .select2-selection', () => { p.fArea = true; });
      yield* D.note('#bl-area', T('Area'), L('Filtre a Área A.', 'Filter Area A.'), { n: 1, side: 'below' });
      yield* press(D, '#bl-h-1', () => { p.hidden = [1]; });
      yield* D.note('#bl-h-1', TJ('Black List'), L('O redutor não vai ser coletado.', 'The gearbox will not be collected.'), { n: 2, side: 'left' });
      D.clearNotes();
      yield* press(D, '#open-offline-link-multi', () => { p.modal = 'off'; p.offRemove = false; p.first = false; p.offOpen = false; p.v = {}; p.offAssets = [['MOTOR', 'SETOR A1 › MÁQUINA 01'], ['MOTOR', 'SETOR A1 › MÁQUINA 02'], ['BOMBA', 'SETOR A2 › MÁQUINA 03']]; }, 700);
      yield* pickNative(D, 'off-global-service', 1);
      yield* pickNative(D, 'off-global-cadence', 1);
      yield* D.note('#form-off-global', T('Offline Global Setup'), L('A técnica e a cadência, como na árvore.', 'The technique and the cadence, as in the tree.'), { n: 3, side: 'left' });
      yield* press(D, '#off-links-sum', () => { p.offOpen = true; });
      yield* D.note('#off-links-list', TJ('Will be linked'), L('Os três equipamentos que vão receber a coleta.', 'The three assets that will get the collection.'), { n: 4, side: 'above' });
      D.clearNotes();
      yield* press(D, '#link-off-global', () => { p.choice = TJ('This action will add offline data collect to all equipment below this level. Do you wish to continue?'); });
      yield* press(D, '#choice-yes', () => { p.choice = null; p.modal = 'res'; p.linkedNow = true; D.s.inner = {}; }, 900);
      yield* D.note('#br-0', TJ('Batch Link Results'), L('O resultado de cada equipamento: vinculado, já vinculado ou com erro.', 'The result of each asset: linked, already linked or with an error.'), { n: 5, side: 'below', kind: 'ok' });
      D.clearNotes();
      yield* press(D, '#br-close', () => { p.modal = null; });
      yield* D.note('#bl-t-0', L('Pronto', 'Done'), L('A vibração já aparece na lista.', 'The vibration already shows in the list.'), { n: 6, side: 'left', kind: 'ok' });
      D.clearNotes();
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
      yield* open(D, 'sleepTime', { fo: false, sfMachine: false, sleep: false, sleepTip: false, saved: null, v: {}, toast: null });
      yield* D.note('#sleep-0', T('Sleep Time'), L('O intervalo entre as medidas do sensor, em segundos.', 'The interval between the sensor measures, in seconds.'), { n: 1, side: 'left' });
      D.clearNotes();
      yield* openPanel(D, 'devices-filters', 2);
      yield* D.note('#sf-area', T('Filters'), L('Os mesmos da etiqueta, mais o sensor, o modelo, a versão e o sleep time.', 'The same as the label, plus the sensor, model, version and sleep time.'), { n: 3, side: 'below' });
      yield* D.note('#open-device-params-multi', T('Edit Filtered'), L('Muda o sleep time de todos os sensores da lista, menos os da lista de exclusão.', 'Changes the sleep time of all the sensors of the list, except those of the black list.'), { n: 4, side: 'below' });
      yield* D.note('#sleep-note', L('Atenção', 'Note'), L('A mudança só aparece depois da próxima medida do sensor.', 'The change only shows after the next measure of the sensor.'), { n: 5, side: 'below', kind: 'warn' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: mudar o sleep time da Máquina 01', 'Example: change the sleep time of Machine 01'),
    *run(D) {
      const p = pageOf(D);
      p.fo = true;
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
  // ------------------------------------------------------------------------------- Rotas Lógicas
  {
    title: () => L('Rotas Lógicas: a tela', 'Logical Routes: the screen'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'pdm', 2, 'logical-route-list');
      yield* D.note('#sub-logical-route-list', T('Logical Routes'), L(`Fica em ${B(T('PdM Plan'))} > ${B(T('Register'))}.`, `It is in ${B(T('PdM Plan'))} > ${B(T('Register'))}.`), { n: 1, side: 'right' });
      D.clearNotes();
      yield* D.click('#sub-logical-route-list', { ax: 0.35 });
      yield* open(D, 'routes', { newRoute: null, choice: null, toast: null });
      yield* D.note('#rt-0', L('A rota', 'The route'), L('Uma lista de equipamentos na ordem em que vão ser coletados.', 'A list of assets in the order they will be collected.'), { n: 1, side: 'right' });
      yield* D.note('#rt-info-0', L('Os dados', 'The data'), L('A técnica, quem mudou, quando e quantos equipamentos tem.', 'The technique, who changed it, when and how many assets it has.'), { n: 2, side: 'right' });
      yield* D.note('#rt-st-1', TJ('Outdated'), L('A árvore mudou depois da rota. Abra a rota, confira e salve.', 'The tree changed after the route. Open the route, check it and save.'), { n: 3, side: 'right', kind: 'warn' });
      yield* D.note('#rt-ed-0', T('Edit'), L('Abre a rota para mudar.', 'Opens the route to change it.'), { n: 4, side: 'right' });
      yield* D.note('#rt-del-0', TJ('Remove'), L('Exclui a rota, depois de confirmar. Os equipamentos não mudam.', 'Deletes the route, after confirming. The assets do not change.'), { n: 5, side: 'below' });
      yield* D.note('#route-new', `+ ${T('Route')}`, L('Cria uma rota.', 'Creates a route.'), { n: 6, side: 'left' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: criar a rota de vibração do Setor A1', 'Example: create the vibration route of Sector A1'),
    *run(D) {
      yield* D.wait(300);
      yield* D.click('#route-new');
      yield* open(D, 'routeNew', { ...TREE0(), exp: [ROOT, AREA_A, SEC_A1, MQ1, 'MÁQUINA 02 - MQ02'], items: [] });
      const p = pageOf(D);
      yield* D.note('#li-service', T('Technique'), L('Cada rota é de uma técnica. A árvore mostra só os equipamentos dela.', 'Each route is of one technique. The tree shows only its assets.'), { n: 1, side: 'right', kind: 'warn' });
      yield* D.note('#li-select-cadence', TJ('Cadence'), L('Filtre pelo período da primeira coleta e pela cadência.', 'Filter by the period of the first collection and by the cadence.'), { n: 2, side: 'right' });
      yield* typeIn(D, '#route-name', L('ROTA SETOR A1', 'ROUTE SECTOR A1'), x => { p.v.name = x; }, { cps: 12 });
      yield* D.note('#rn-name', T('Name'), L('Só letras, números, espaço, hífen e sublinhado.', 'Only letters, numbers, spaces, hyphens and underscores.'), { n: 3, side: 'below' });
      yield* D.note('#rn-legend', L('As cores', 'The colors'), L('Azul: já salvo. Verde: adicionado agora. Cinza: fora do filtro.', 'Blue: already saved. Green: added now. Grey: out of the filter.'), { n: 4, side: 'below' });
      D.clearNotes();
      yield* D.note('#rn-list', L('A rota', 'The route'), L('Arraste um equipamento, ou um nível inteiro, para cá.', 'Drag an asset, or a whole level, here.'), { n: 5, side: 'left' });
      D.clearNotes();
      yield* D.move(nodeSel(MOTOR1)); D.s.cur.down = true; yield* D.wait(200);
      yield* D.move('#rn-list'); D.s.cur.down = false; p.items = [MOTOR1]; yield* D.wait(500);
      yield* rightClick(D, SEC_A1);
      yield* D.note('#cm-choose', TJ('Choose'), L('Ou use o botão direito para adicionar todos de um nível.', 'Or use the right button to add all of a level.'), { n: 6, side: 'right' });
      D.clearNotes();
      yield* menuPick(D, 'choose', q => { q.choice = TJ('Are you sure you want to add {} assets to this route?').replace('{}', 3); });
      yield* press(D, '#choice-yes', () => { p.choice = null; p.items = [MOTOR1, GEAR1, 'MOTOR - M02']; });
      yield* D.note('#route-list-content', L('A ordem', 'The order'), L('A coleta segue esta ordem. Arraste para mudar.', 'The collection follows this order. Drag to change it.'), { n: 7, side: 'left' });
      yield* D.move('#ri-g-2'); D.s.cur.down = true; yield* D.wait(200);
      yield* D.move('#ri-g-1'); D.s.cur.down = false; p.items = [MOTOR1, 'MOTOR - M02', GEAR1]; yield* D.wait(500);
      yield* D.note('#ri-x-2', TJ('Remove'), L('O x tira o equipamento da rota.', 'The x takes the asset off the route.'), { n: 8, side: 'below' });
      D.clearNotes();
      yield* D.reveal('#save-tree');
      yield* D.note('#save-tree', T('Save'), L('Grava a rota.', 'Stores the route.'), { n: 9, side: 'below', kind: 'ok' });
      D.clearNotes();
      yield* D.click('#save-tree');
      yield* open(D, 'routes', { newRoute: L('ROTA SETOR A1', 'ROUTE SECTOR A1'), choice: null, toast: null });
      yield* D.note('#rt-0', L('Pronto', 'Done'), L('A rota nova aparece na lista.', 'The new route shows in the list.'), { n: 10, side: 'right', kind: 'ok' });
      D.clearNotes();
    },
  },
  // ------------------------------------------------------------------------------- Modelos de Relatório
  {
    title: () => L('Modelos de Relatório: a tela', 'Report Models: the screen'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'pdm', 2, 'management-report-models');
      yield* D.note('#sub-management-report-models', T('Report Models'), L(`Fica em ${B(T('PdM Plan'))} > ${B(T('Register'))}.`, `It is in ${B(T('PdM Plan'))} > ${B(T('Register'))}.`), { n: 1, side: 'right' });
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
];
