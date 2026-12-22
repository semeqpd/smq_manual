// The timeline of OPC, in the order of the PDF: where it is, the OPC
// configuration, the OPC List, the OPC Tags (read, write, read and write),
// the link in the PdM Plan and the analyzer. One box per item; the examples
// say in their title what is being done.

const tid = t => tagId(t);
const pageOf = D => D.s.page;

// the portal's toast, explained while it shows
function* opcToastNote(D, t, text) {
  const p = pageOf(D);
  p.toast = t;
  yield* D.wait(450);
  yield* D.note('#live-toast', L('Pronto', 'Done'), text, { kind: 'ok', point: false, side: 'left' });
  D.unnote();
  p.toast = null;
  yield* D.wait(250);
}
const OK = msg => ({ title: TJ('Success'), msg, bg: 'bg-success' });

// type into a field of the page state: key of p (or a setter)
function* typeField(D, sel, text, set, opts = {}) {
  yield* typeIn(D, sel, text, set, { cps: 14, ...opts });
  D.s.caret = null; D.s.focus = null;
}

// the OPC page with the gateway found
const OPC_FOUND = (extra = {}) => ({ sn: GW.serial, found: true, cfg: 0, list: 0, modal: null, tags: clone(OPC_TAGS), sent: [], ...extra });

// opens a tag of OPC Tags in the configuration window
function* openTag(D, tag) {
  const p = pageOf(D);
  const t = p.tags.find(x => x.tag === tag);
  yield* D.click(`#cfg-${tid(tag)}`);
  D.s.hover = null;
  p.modal = 'tag';
  p.tagCfg = { tag, r: t.r, w: t.w };
  D.s.inner = {};
  yield* D.wait(700);
}

// the configuration window of a tag scrolls by itself
const TAGBOX = '#configTagModal .modal-content';
const inTag = (D, sel) => D.revealIn(TAGBOX, sel);

// Dispositivos: the Gateway Devices list, choose row k
function* chooseDevice(D, k, explain) {
  const p = pageOf(D), c = p.tagCfg;
  yield* inTag(D, '#selectDeviceBtn');
  yield* D.click('#selectDeviceBtn');
  D.s.hover = null;
  p.modal = 'devices';
  yield* D.wait(800);
  if (explain) {
    yield* D.note('#deviceTable thead', TJ('Gateway Devices'), L('Os pontos dos dispositivos da planta: local, técnica, ponto e setup.', 'The points of the devices of the plant: location, technique, point and setup.'), { n: 1, ax: 0.5, ay: 0.5 });
    yield* D.note('#deviceTable thead', L('Qual escolher', 'Which one'), L('Escolha o ponto e o setup pelos parâmetros que você vê no analisador.', 'Choose the point and the setup by the parameters you see in the analyzer.'), { kind: 'tip', point: false });
    yield* D.note(`#pick-${k}`, TJ('Select Device'), L('Clique na linha do ponto escolhido.', 'Click the row of the chosen point.'), { n: 2 });
  }
  D.unnote();
  yield* D.click(`#pick-${k}`);
  const d = GW_DEVICES[k];
  p.modal = 'tag';
  c.device = `${d.sn} - ${d.setup} - ${d.dir}`;
  c.writeCad = d.cad;
  c.meas = 0;
  D.s.hover = null; D.clearNotes();
  yield* D.wait(700);
}

// Measurement Type: open the list and choose k (0 RMS, 1 PKPK)
function* chooseMeasure(D, k) {
  const c = pageOf(D).tagCfg;
  yield* inTag(D, '#deviceMeasurementType');
  yield* D.click('#deviceMeasurementType');
  c.measOpen = true; c.measHi = c.meas; D.s.focus = '#deviceMeasurementType';
  yield* D.wait(700);
  const opt = `.sim-native-list [data-k="${k}"]`;
  yield* D.move(opt);
  c.measHi = k;
  yield* D.wait(250);
  yield* D.click(opt, { hover: false, before: 100 });
  c.meas = k; c.measOpen = false; c.measHi = null; D.s.focus = null;
  yield* D.wait(400);
}

// Save Changes of a tag: the toast, and OPC Tags comes back with the tag yellow
function* saveTag(D, n) {
  const p = pageOf(D), tag = p.tagCfg.tag;
  yield* inTag(D, '#saveChanges');
  if (n) yield* D.note('#saveChanges', TJ('Save Changes'), L('Envia a configuração ao gateway.', 'Sends the configuration to the gateway.'), { n });
  D.unnote();
  yield* D.click('#saveChanges');
  D.s.hover = null;
  p.modal = 'tags';
  p.tags = p.tags.map(t => (t.tag === tag ? { ...t, st: 5 } : t));
  D.clearNotes();
  yield* opcToastNote(D, OK(`Tag ${tag} ${TJ('configured successfully')}!`), L('A tag foi enviada ao gateway.', 'The tag was sent to the gateway.'));
}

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

  // ------------------------------------------------------------------------------- Configuração OPC
  {
    title: () => L('Buscar o gateway', 'Look up the gateway'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(400);
      yield* typeField(D, '#serial-number', GW.serial, v => { p.sn = v; }, { cps: 8 });
      yield* D.note('#serial-number', L('Enter', 'Enter'), L('Digite o número de série e tecle Enter.', 'Type the serial number and press Enter.'), { point: false });
      D.unnote();
      p.loadingGw = true;
      yield* D.wait(1100);
      p.loadingGw = false; p.found = true; p.cfg = null; p.list = null; p.tags = clone(OPC_TAGS); p.sent = [];
      yield* D.wait(500);
      yield* D.note('#gw-info', L('O gateway', 'The gateway'), L('Número de série, versão e data de fabricação.', 'Serial number, version and manufacturing date.'), { n: 1, ax: 0.5, side: 'below' });
      yield* D.note('#gw-location', TJ('Location'), L('A corporação e a planta onde o gateway está.', 'The corporation and the plant the gateway is in.'), { n: 2, ax: 0.5 });
      yield* D.note('#opcConfigCard', TJ('OPC Configuration'), L('1º: o endereço do servidor OPC.', '1st: the address of the OPC server.'), { n: 3, ax: 0.5, ay: 0.5, side: 'below' });
      yield* D.note('#opcListCard', TJ('OPC List'), L('2º: as tags do servidor, para enviar.', '2nd: the tags of the server, to send.'), { n: 4, ax: 0.5, ay: 0.5, side: 'below' });
      yield* D.note('#opcTagsCard', TJ('OPC Tags'), L('3º: a configuração de cada tag enviada.', '3rd: the configuration of each tag sent.'), { n: 5, ax: 0.5, ay: 0.5, side: 'below' });
      yield* D.note('#opcConfigCard-dot', L('O indicador', 'The indicator'), L('Cinza: sem configuração. Amarelo: aguardando o gateway. Verde: tudo certo.', 'Grey: not configured. Yellow: waiting for the gateway. Green: all OK.'), { kind: 'tip', point: false, side: 'below' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: configurar o servidor OPC', 'Example: set up the OPC server'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.click('#opcConfigCard', { ax: 0.5, ay: 0.5 });
      D.s.hover = null;
      p.modal = 'config'; p.cfgForm = { host: '', user: '', pass: 0 };
      yield* D.wait(700);
      yield* D.note('#host', TJ('Connection'), L('O endereço do servidor OPC do cliente. Obrigatório.', "The address of the customer's OPC server. Required."), { n: 1 });
      D.unnote();
      yield* typeField(D, '#host', OPC_HOST, v => { p.cfgForm.host = v; }, { cps: 18 });
      yield* D.note('#username', TJ('Username'), L('Opcional.', 'Optional.'), { n: 2 });
      D.unnote();
      yield* typeField(D, '#username', OPC_USER, v => { p.cfgForm.user = v; });
      yield* D.note('#password', TJ('Password'), L(`Obrigatória quando há ${B(TJ('Username'))}.`, `Required when there is a ${B(TJ('Username'))}.`), { n: 3 });
      D.unnote();
      yield* D.click('#password');
      D.s.focus = '#password'; D.s.caret = '#password'; D.s.typing = true;
      for (let k = 1; k <= OPC_PASS_LEN; k++) { p.cfgForm.pass = k; yield* D.wait(90); }
      D.s.typing = false; D.s.caret = null; D.s.focus = null;
      yield* D.note('#configInfo', TJ('Previous Configuration'), L('Antes de salvar, veja aqui a configuração anterior: quando e por quem.', 'Before saving, see the previous configuration here: when and by whom.'), { kind: 'tip', ax: 0.5, ay: 0.3 });
      yield* D.note('#saveConfig', TJ('Save Changes'), L('Envia a configuração ao gateway.', 'Sends the configuration to the gateway.'), { n: 4 });
      D.unnote();
      yield* D.click('#saveConfig');
      D.s.hover = null; p.modal = null; p.cfg = 5; D.clearNotes();
      yield* opcToastNote(D, OK('OPC Config triggered successfully!'), L('A configuração foi enviada.', 'The configuration was sent.'));
      yield* D.note('#opcConfigCard-dot', L('Aguardando', 'Waiting'), L('Amarelo até o gateway responder.', 'Yellow until the gateway answers.'), { kind: 'tip', side: 'below' });
      p.cfg = 0;
      yield* D.note('#opcConfigCard-dot', L('Configurado', 'Configured'), L('Verde: o gateway recebeu e está conectado.', 'Green: the gateway received it and is connected.'), { kind: 'ok', point: false, side: 'below' });
      D.clearNotes();
    },
  },

  // ------------------------------------------------------------------------------- Lista do OPC
  {
    title: () => L('Lista do OPC: enviar uma tag', 'OPC List: send a tag'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.click('#opcListCard', { ax: 0.5, ay: 0.5 });
      D.s.hover = null; p.modal = 'list'; p.listSearch = '';
      yield* D.wait(900);
      yield* D.note('#opc-list', TJ('OPC List'), L('As tags do servidor OPC. Pode demorar, conforme a velocidade do servidor.', 'The tags of the OPC server. It may take a while, depending on the server.'), { n: 1, ax: 0.5, ay: 0.3 });
      yield* D.note('#fetch-list', TJ('Fetch List'), L('Atualiza a lista com o servidor.', 'Refreshes the list from the server.'), { kind: 'tip' });
      yield* D.note('#opcListSearch', L('Buscar', 'Search'), L('Digite parte do nome para achar a tag.', 'Type part of the name to find the tag.'), { n: 2 });
      yield* D.note(`#badges-${tid(TAG.speed)}`, L('Permissão', 'Access'), L(`${B(TJ('Read').toUpperCase())}: leitura. ${B(TJ('Write').toUpperCase())}: escrita. As duas: leitura e escrita.`, `${B(TJ('Read').toUpperCase())}: read. ${B(TJ('Write').toUpperCase())}: write. Both: read and write.`), { n: 3 });
      yield* D.note(`#send-${tid(TAG.temp)}`, TJ('Send'), L(`Envia a tag para ${B(TJ('OPC Tags'))}, onde ela é configurada.`, `Sends the tag to ${B(TJ('OPC Tags'))}, where it is configured.`), { n: 4 });
      yield* D.note('#list-footer', L('Só as não enviadas', 'Only those not sent'), L('Uma tag enviada sai desta lista.', 'A tag sent leaves this list.'), { kind: 'tip', point: false, side: 'above' });
      D.clearNotes();
      yield* typeField(D, '#opcListSearch', 'Maquina07.Temp', v => { p.listSearch = v; }, { cps: 10 });
      yield* D.wait(300);
      yield* D.click(`#send-${tid(TAG.temp)}`);
      D.s.hover = null;
      p.sending = TAG.temp;
      yield* opcToastNote(D, OK(TJ('Tag sent successfully.')), L(`A tag foi para ${B(TJ('OPC Tags'))}.`, `The tag went to ${B(TJ('OPC Tags'))}.`));
      p.sent = [...p.sent, TAG.temp]; p.sending = null;
      p.tags = [{ tag: TAG.temp, r: true, w: false, st: null }, ...p.tags];
      yield* D.wait(400);
      yield* D.click('#opcListModal .close');
      p.modal = null; p.listSearch = ''; D.s.hover = null;
      yield* D.wait(500);
    },
  },

  // ------------------------------------------------------------------------------- Tags OPC
  {
    title: () => L('Tags OPC', 'OPC Tags'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.click('#opcTagsCard', { ax: 0.5, ay: 0.5 });
      D.s.hover = null; p.modal = 'tags';
      yield* D.wait(900);
      yield* D.note('#tags-list', TJ('OPC Tags'), L('As tags enviadas, com a permissão e o status.', 'The tags sent, with their access and status.'), { n: 1, ax: 0.5, ay: 0.2 });
      yield* D.note('#opcTagsSearch', L('Buscar', 'Search'), L('Ache a tag pelo nome, ou role a lista.', 'Find the tag by name, or scroll the list.'), { n: 2 });
      yield* D.note(`#tgd-${tid(TAG.temp)}`, L('Cinza', 'Grey'), L('Listada, ainda sem configuração de leitura ou escrita.', 'Listed, with no read or write configuration yet.'), { n: 3 });
      yield* D.note(`#tgd-${tid(TAG.curr)}`, L('Amarelo', 'Yellow'), L('Configurada e enviada ao gateway; aguardando o retorno.', 'Configured and sent to the gateway; waiting for the answer.'), { n: 4 });
      yield* D.note(`#tgd-${tid(TAG.press)}`, L('Verde', 'Green'), L('Configurada com sucesso.', 'Configured successfully.'), { n: 5 });
      yield* D.note(`#tgd-${tid(TAG.press)}`, L('Configurar de novo', 'Configure again'), L('Uma tag verde configurada de novo fica amarela até o gateway confirmar.', 'A green tag configured again turns yellow until the gateway confirms.'), { kind: 'tip', point: false });
      yield* D.note(`#cfg-${tid(TAG.temp)}`, TJ('Configure'), L('Abre a configuração da tag.', 'Opens the configuration of the tag.'), { n: 6 });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: configurar uma tag de leitura', 'Example: configure a read tag'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* openTag(D, TAG.temp);
      const c = p.tagCfg;
      yield* D.note('#tagAccess', TJ('Read').toUpperCase(), L('A permissão da tag diz quais campos aparecem.', 'The access of the tag says which fields show.'), { n: 1, point: false });
      yield* D.note('#readReference', TJ('Read telemetry tag reference'), L('Um nome amigável para a tag. Único: não pode repetir em outra tag.', 'A friendly name for the tag. Unique: it cannot repeat in another tag.'), { n: 2 });
      D.unnote();
      yield* typeField(D, '#readReference', REF.temp, v => { c.readRef = v; });
      yield* D.note('#readCadence', TJ('Read Cadence (seconds)'), L('De quantos em quantos segundos o dado é lido.', 'How often, in seconds, the data is read.'), { n: 3 });
      D.unnote();
      yield* typeField(D, '#readCadence', '600', v => { c.readCad = v; });
      yield* D.note('#prev-config', TJ('Previous Configuration'), L('A configuração anterior da tag. N/A: nunca foi configurada.', 'The previous configuration of the tag. N/A: never configured.'), { kind: 'tip', ax: 0.5, ay: 0.3 });
      yield* saveTag(D, 4);
      yield* D.note(`#tgd-${tid(TAG.temp)}`, L('Amarelo', 'Yellow'), L('Aguardando o gateway confirmar.', 'Waiting for the gateway to confirm.'), { kind: 'tip' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: configurar uma tag de escrita', 'Example: configure a write tag'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* openTag(D, TAG.vib);
      const c = p.tagCfg;
      yield* D.note('#deviceFieldset > legend', TJ('Target Device'), L('O ponto de um dispositivo cuja medição vai ser escrita no servidor OPC.', 'The point of a device whose measurement is written to the OPC server.'), { n: 1 });
      yield* D.note('#selectDeviceBtn', TJ('Devices'), L('Abre a lista para escolher o dispositivo.', 'Opens the list to choose the device.'), { n: 2 });
      D.clearNotes();
      yield* chooseDevice(D, WRITE_PICK, true);
      yield* D.note('#device', L('Escolhido', 'Chosen'), L('Número de série, setup e direção do ponto.', 'Serial number, setup and direction of the point.'), { kind: 'ok', point: false });
      yield* D.note('#writeCadence', TJ('Write Cadence (seconds)'), L('Preenchido sozinho, pela cadência do dispositivo.', 'Filled in by itself, from the cadence of the device.'), { n: 3 });
      yield* D.note('#deviceMeasurementType', TJ('Measurement Type'), L('RMS ou PKPK.', 'RMS or PKPK.'), { n: 4 });
      D.unnote();
      yield* chooseMeasure(D, 0);
      yield* inTag(D, '#writeReference');
      yield* D.note('#writeReference', TJ('Write telemetry tag reference'), L('Um nome amigável, único, para a tag.', 'A friendly, unique name for the tag.'), { n: 5 });
      D.unnote();
      yield* typeField(D, '#writeReference', REF.vibW, v => { c.writeRef = v; });
      yield* saveTag(D, 6);
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: tag de leitura e escrita', 'Example: a read and write tag'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* openTag(D, TAG.speed);
      const c = p.tagCfg;
      yield* D.note('#writeConfigForm > legend', TJ('Write Configuration'), L(`${B(TJ('Target Device'))}, ${B(TJ('Measurement Type'))} e o nome de escrita.`, `${B(TJ('Target Device'))}, ${B(TJ('Measurement Type'))} and the write name.`), { n: 1 });
      yield* inTag(D, '#readCadence');
      yield* D.note('#readConfigForm > legend', TJ('Read Configuration'), L('O nome de leitura e a cadência.', 'The read name and the cadence.'), { n: 2 });
      yield* D.note('#readConfigForm > legend', L('Independentes', 'Independent'), L('Leitura e escrita são configuradas uma independente da outra.', 'Read and write are configured independently of each other.'), { kind: 'tip', point: false });
      D.clearNotes();
      yield* chooseDevice(D, 3, false);
      yield* chooseMeasure(D, 0);
      yield* inTag(D, '#writeReference');
      yield* typeField(D, '#writeReference', REF.speedW, v => { c.writeRef = v; }, { cps: 18 });
      yield* inTag(D, '#readCadence');
      yield* typeField(D, '#readReference', REF.speedR, v => { c.readRef = v; }, { cps: 18 });
      yield* typeField(D, '#readCadence', '600', v => { c.readCad = v; });
      yield* saveTag(D, 3);
      yield* D.click('#opcTagsModal .close');
      p.modal = null; D.s.hover = null;
      yield* D.wait(500);
    },
  },

  // ------------------------------------------------------------------------------- Vínculo
  {
    title: () => L('Vincular a tag de leitura no equipamento', 'Link the read tag to the asset'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'pdm', 0, 'implantation-create');
      yield* D.note('#sub-implantation-create', T('Tree'), L(`Em ${B(T('PdM Plan'))}, abra a ${B(T('Tree'))}.`, `In ${B(T('PdM Plan'))}, open the ${B(T('Tree'))}.`), { n: 1, point: false, side: 'right' });
      D.clearNotes();
      yield* D.click('#sub-implantation-create');
      yield* open(D, 'tree', { open: [SITE, 'ÁREA B', 'SETOR B1'], active: null, menuAt: null, modal: null, linked: [...LINKED] });
      const p = pageOf(D);
      yield* D.click('#n-MAQUINA-07 .fancytree-expander');
      p.open = [...p.open, 'MÁQUINA 07']; D.s.hover = null;
      yield* D.wait(500);
      yield* D.note('#n-MOTOR-01 .fancytree-title', L('O equipamento', 'The asset'), L('Ache na árvore o equipamento da tag e clique nele com o botão direito.', 'Find the asset of the tag in the tree and right-click it.'), { n: 1 });
      D.unnote();
      p.active = 'MOTOR 01';
      D.s.cur.down = true; yield* D.wait(110); D.s.cur.down = false; D.s.cur.clickAt = D.vt;
      p.menuAt = { x: Math.round(D.s.cur.x) - 4, y: Math.round(D.s.cur.y - CHROME_TOP + (D.s.scroll || 0)) - 4 };
      const mr = SCREEN.rect(D.s, '#tree-menu');
      if (mr && mr.bottom > SCREEN.viewH()) p.menuAt.y = Math.max(D.s.scroll || 0, p.menuAt.y - Math.round(mr.height));
      yield* D.wait(500);
      yield* D.hover('#cm-telemetry', { ax: 0.3 });
      yield* D.note('#cm-telemetry', TJ('Telemetry'), L('Os dispositivos de telemetria do equipamento.', 'The telemetry devices of the asset.'), { n: 2, point: false });
      D.unnote();
      yield* D.click('#cm-telemetry', { ax: 0.3 });
      p.menuAt = null; p.modal = 'recursive'; D.s.hover = null;
      yield* D.wait(700);
      yield* D.note('#device-list-recursive', T('Linked Devices'), L('O que já está vinculado ao equipamento.', 'What is already linked to the asset.'), { n: 3, ax: 0.5 });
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
      yield* typeField(D, '#tl-name', 'TEMP MOTOR 01', v => { l.name = v; });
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
      D.s.hover = null; p.modal = 'recursive'; p.linked = [...p.linked, `${REF.temp} - TELEMETRY TAG`]; D.clearNotes();
      yield* D.wait(600);
      yield* D.note(`#lk-${p.linked.length - 1}`, L('Vinculada', 'Linked'), L('A tag aparece como um novo dispositivo de telemetria do equipamento.', 'The tag shows as a new telemetry device of the asset.'), { kind: 'ok', ax: 0.5 });
      yield* D.note(`#lk-${p.linked.length - 1}`, L('Só a leitura', 'Read only'), L('Vincule assim só as tags de leitura. A de escrita é vinculada sozinha, no equipamento do dispositivo escolhido; lá você só confere ou edita.', 'Link this way only the read tags. A write tag is linked by itself, on the asset of the chosen device; there you only check or edit it.'), { kind: 'tip', point: false });
      D.clearNotes();
    },
  },
  {
    title: () => L('Conferir os parâmetros da tag', 'Check the parameters of the tag'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      const k = p.linked.length - 1;
      yield* D.note(`#lk-${k}`, L('Parâmetros', 'Parameters'), L('Clique no dispositivo para ver ou editar os parâmetros dele.', 'Click the device to see or edit its parameters.'), { n: 1, ax: 0.5 });
      D.unnote();
      yield* D.click(`#lk-${k}`, { ax: 0.5 });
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
