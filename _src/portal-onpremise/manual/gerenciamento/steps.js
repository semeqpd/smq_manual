// The timeline of Management, in the order of the menu of the OnPremise portal.
// One box per item; the examples say in their title what is being done.

// the header's menu to a tool of Management, then its page
function* toTool(D, g, item, pageId, props) {
  yield* menuTo(D, 'management', g, item);
  yield* D.click(`#sub-${item}`, { ax: 0.35 });
  yield* open(D, pageId, props);
}
// press, then the state changes
function* press(D, sel, fn, ms = 600) { yield* D.click(sel); fn(); D.s.hover = null; yield* D.wait(ms); }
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

// the .tar of an import window (js/management/*/importModal.js): choose, review, confirm; texts per moment
function* importFlow(D, file, t) {
  const p = pageOf(D);
  yield* D.note('#imp-steps', L('Duas etapas', 'Two stages'), L('Primeiro você revisa o arquivo. Nada é gravado antes de confirmar.', 'First you review the file. Nothing is stored before you confirm.'), { n: 1, side: 'right' });
  if (t.lead) yield* D.note('#imp-lead', L('O que entra', 'What comes in'), t.lead, { n: 2, side: 'below', kind: 'warn' });
  yield* D.note('#imp-drop', L('O arquivo', 'The file'), t.file, { n: 3, side: 'below' });
  D.clearNotes();
  yield* press(D, '#imp-select', () => { p.imp.file = file; });
  yield* D.note('#imp-preview', T('Review file'), L('Lê o arquivo e mostra o que vai acontecer com cada item.', 'Reads the file and shows what will happen to each item.'), { n: 4, side: 'above' });
  D.clearNotes();
  yield* press(D, '#imp-preview', () => { p.imp.stage = 'review'; }, 800);
  if (t.message) yield* D.note('#imp-message', L('A revisão', 'The review'), t.message, { n: 5, side: 'above' });
  yield* t.review(D, p);
  D.clearNotes();
  yield* D.note('#imp-confirm', T('Confirm import'), L('Só agora os dados são gravados.', 'Only now the data is stored.'), { n: 9, side: 'above', kind: 'ok' });
  D.clearNotes();
  yield* press(D, '#imp-confirm', () => { p.imp.stage = 'result'; D.s.inner = {}; }, 900);
  yield* D.note('#imp-steps', T('Import results'), L('A segunda etapa: a importação terminou.', 'The second stage: the import is done.'), { n: 1, side: 'right', kind: 'ok' });
  D.clearNotes();
  yield* D.note('#imp-summary', L('O total', 'The total'), t.total, { n: 2, side: 'above' });
  if (t.csv) yield* D.note('#imp-csv', TJ('Export CSV'), L('Baixa o resultado, item por item.', 'Downloads the result, item by item.'), { n: 3, side: 'right' });
  D.clearNotes();
  yield* press(D, '#imp-close', () => { p.imp = null; p.imported = true; }, 700);
}

const STEPS = [
  // ------------------------------------------------------------------------------- Onde acessar
  {
    title: () => L('Onde está o Gerenciamento', 'Where Management is'),
    *run(D) {
      yield* D.wait(900);
      yield* D.hover('#nav-management > .nav-link', { ax: 0.4 });
      yield* D.note('#nav-management > .nav-link', T('Management'), L(`No menu de cima. Um clique abre em ${B(T('Templates'))}.`, `In the top menu. A click opens it in ${B(T('Templates'))}.`), { n: 1, side: 'below' });
      yield* D.note('#nav-management .navbar-menu-sub', L('As ferramentas', 'The tools'), L('Passe o mouse para escolher direto: Visão Geral, Cadastros, Coleta e Operações.', 'Hover to choose directly: Overview, Registers, Collection and Operations.'), { n: 2, side: 'right', point: false });
      D.clearNotes();
      yield* moduleHome(D, 'management', 'templates', TPL());
      yield* D.note('#aside-menu-toggle', L('Menu lateral', 'Side menu'), L('Muda conforme o módulo escolhido em cima.', 'It changes with the module chosen above.'), { n: 1, side: 'right' });
      yield* D.note('#table-templates_wrapper', L('Área de trabalho', 'Work area'), L('A tela da ferramenta escolhida.', 'The screen of the chosen tool.'), { n: 2, side: 'above', point: false });
      D.clearNotes();
    },
  },
  {
    title: () => L('O menu lateral', 'The side menu'),
    *run(D) {
      yield* D.wait(300);
      yield* D.note('#aside-group-registers', T('Registers'), L('Usuários, corporação, plantas, templates e rolamentos.', 'Users, corporation, sites, templates and bearings.'), { n: 1, side: 'right' });
      yield* D.note('#aside-group-collection', T('Collection'), L('Envio e baixa das coletas da MTE.', 'Upload and download of the MTE collections.'), { n: 2, side: 'right' });
      yield* D.note('#aside-group-operations', T('Operations'), L('Os dispositivos e os gateways cadastrados no portal.', 'The devices and gateways registered in the portal.'), { n: 3, side: 'right' });
      yield* D.note('#aside-group-registers', L('Em outros módulos', 'In other modules'), L(`${B(T('PdM Plan'))}: Modelos de Relatório, Etiqueta dos Equipamentos e Sleep Time. ${B(T('Analyze'))}: Status do Equipamento.`, `${B(T('PdM Plan'))}: Report Models, Asset Label and Sleep Time. ${B(T('Analyze'))}: Status Asset.`), { side: 'right', kind: 'warn', point: false });
      D.clearNotes();
    },
  },

  // ------------------------------------------------------------------------------- Visão Geral
  {
    title: () => L('Visão Geral: todas as ferramentas', 'Overview: every tool'),
    *run(D) {
      yield* D.wait(300);
      yield* toTool(D, null, 'management-overview', 'overview', {});
      yield* D.note('#ov-title', T('Overview'), L('Um atalho para todas as ferramentas do Gerenciamento.', 'A shortcut to every tool of Management.'), { n: 1, side: 'right' });
      yield* D.note('#ov-0', T('Registers'), L('O que o portal precisa ter cadastrado.', 'What the portal needs to have registered.'), { n: 2, side: 'below' });
      yield* D.note('#ov-1', T('Collection'), L('As coletas feitas com a MTE.', 'The collections made with the MTE.'), { n: 3, side: 'below' });
      yield* D.note('#ov-2', T('Operations'), L('As listas de dispositivos e gateways.', 'The lists of devices and gateways.'), { n: 4, side: 'below' });
      yield* D.note('#ov-management-list-user', L('Abrir', 'Open'), L('Clique em um item para abrir a tela dele.', 'Click an item to open its screen.'), { n: 5, side: 'right' });
      D.clearNotes();
      yield* D.click('#ov-management-list-user', { ax: 0.35 });
      yield* open(D, 'users', { tip: null, fo: false });
    },
  },

  // ------------------------------------------------------------------------------- Usuários
  {
    title: () => L('Usuários: a tela', 'Users: the screen'),
    *run(D) {
      yield* D.wait(300);
      const p = pageOf(D);
      yield* openPanel(D, 'user-filters', 1);
      yield* D.note('#uf-name', T('Filters'), L('Por nome, usuário, e-mail, perfis, nível de governança ou status.', 'By name, username, email, profiles, governance level or status.'), { n: 2, side: 'below' });
      yield* D.note('#user-create', T('Create'), L('Cria um usuário.', 'Creates a user.'), { n: 3, side: 'below' });
      yield* D.note('#table-users', L('A lista', 'The list'), L('Os usuários e os botões de ação.', 'The users and the action buttons.'), { n: 4, side: 'above', point: false });
      yield* D.hover('#u-prof-1');
      p.tip = 1;
      yield* D.note('#u-prof-1', TJ('Profiles'), L('Passe o mouse para ver os perfis.', 'Hover to see the profiles.'), { n: 5, side: 'left' });
      p.tip = null;
      yield* D.note('#u-1-edit', L('Editar', 'Edit'), L('Muda os dados do usuário.', 'Changes the user data.'), { n: 6, side: 'left' });
      yield* D.note('#u-1-hist', L('Histórico', 'History'), L('As alterações da conta.', 'The changes of the account.'), { n: 7, side: 'left' });
      yield* D.note('#u-4-del', L('Excluir', 'Delete'), L('Só antes do primeiro acesso do usuário.', 'Only before the first login of the user.'), { n: 8, side: 'left', kind: 'warn' });
      yield* D.note('#u-st-3', TJ('Status'), L('Quem já acessou não é excluído: desmarque Ativo na edição.', 'A user who has logged in is not deleted: uncheck Active in the edit.'), { n: 9, side: 'left', kind: 'warn' });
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
      yield* D.note('#cu-email', T('Email'), L('Recebe o link para criar a senha e para recuperá-la. O SMTP precisa estar configurado no Admin.', 'Receives the link to set the password and to recover it. The SMTP must be configured in Admin.'), { n: 3, side: 'left' });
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

  // ------------------------------------------------------------------------------- Corporação
  {
    title: () => L('Corporação: nome e logotipo', 'Corporation: name and logo'),
    *run(D) {
      yield* D.wait(300);
      yield* toTool(D, 0, 'management-edit-corporation', 'corp', { v: {}, logo: false, toast: null });
      const p = pageOf(D);
      yield* D.note('#form-edit-corporation', T('Corporation'), L('O portal tem uma corporação só, a da sua empresa. Aqui você muda os dados dela.', 'The portal has a single corporation, that of your company. Here you change its data.'), { n: 1, side: 'below', kind: 'warn', point: false });
      yield* D.note('#cc-name', T('Name'), L('O nome que aparece nos filtros e nas plantas.', 'The name shown in the filters and sites.'), { n: 2, side: 'below' });
      yield* D.note('#cc-logo', T('Logo'), L('Uma imagem PNG ou JPEG.', 'A PNG or JPEG image.'), { n: 3, side: 'below' });
      D.clearNotes();
      yield* press(D, '#cc-logo .custom-file-label', () => { p.logo = true; });
      yield* D.note('#cc-img', L('A prévia', 'The preview'), L('Confira a imagem antes de salvar.', 'Check the image before saving.'), { n: 4, side: 'right' });
      yield* D.note('#save-corporation', T('Save'), L('Grava o nome e o logotipo.', 'Stores the name and the logo.'), { n: 5, side: 'right', kind: 'ok' });
      D.clearNotes();
      yield* D.click('#save-corporation');
      D.s.hover = null;
      yield* toastNote(D, p, 'ok', L('Os dados da corporação foram gravados.', 'The data of the corporation was stored.'));
    },
  },

  // ------------------------------------------------------------------------------- Plantas
  {
    title: () => L('Plantas: a tela', 'Sites: the screen'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'management', 0, 'management-list-site');
      yield* D.click('#sub-management-list-site', { ax: 0.35 });
      yield* open(D, 'sites', { added: false, toast: null, fo: false });
      yield* openPanel(D, 'site-filters', 1);
      yield* D.note('#sf2-name', T('Filters'), L('Por nome, corporação, zona, segmento, país, integração ou status.', 'By name, corporation, zone, segment, country, integration or status.'), { n: 2, side: 'below' });
      yield* D.note('#site-create', T('Create'), L('Cria uma planta.', 'Creates a site.'), { n: 3, side: 'below' });
      yield* D.note('#table-sites', L('A lista', 'The list'), L('As plantas e os botões de ação.', 'The sites and the action buttons.'), { n: 4, side: 'above', point: false });
      yield* D.note('#s-0-edit', L('Editar', 'Edit'), L(`Muda os dados. ${B(T('Active'))} desmarcado inativa a planta.`, `Changes the data. ${B(T('Active'))} unchecked makes the site inactive.`), { n: 5, side: 'left', kind: 'warn' });
      yield* D.note('#s-0-hist', L('Histórico', 'History'), L('As alterações da planta.', 'The changes of the site.'), { n: 6, side: 'left' });
      yield* D.note('#s-2-del', L('Excluir', 'Delete'), L('Apaga a planta.', 'Deletes the site.'), { n: 7, side: 'left' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: criar uma planta', 'Example: create a site'),
    *run(D) {
      yield* D.wait(300);
      yield* D.click('#site-create');
      yield* open(D, 'siteForm', { edit: false, v: {}, open: null, hi: null, toast: null });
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

  // ------------------------------------------------------------------------------- Templates
  {
    title: () => L('Templates: a tela', 'Templates: the screen'),
    *run(D) {
      yield* D.wait(300);
      yield* toTool(D, 0, 'management-templates', 'templates', { search: '', tpl: null, type: false });
      yield* D.note('#table-templates', T('Templates'), L('Os parâmetros de medição de cada tipo de equipamento, por técnica.', 'The measuring parameters of each asset type, by technique.'), { n: 1, side: 'above', point: false });
      yield* D.note('#btn-add-new', T('Add New'), L('Cria um tipo de equipamento, com os seus templates.', 'Creates an asset type, with its templates.'), { n: 2, side: 'left' });
      yield* D.note('#table-templates_filter', L('Filtro', 'Filter'), L('Acha um template pelo texto.', 'Finds a template by text.'), { n: 3, side: 'left' });
      yield* D.note('#tpl-3-1', cap(T('default')), L('Dos tipos genéricos: o padrão do portal, que só pode ser consultado.', 'Of the generic types: the default of the portal, which can only be viewed.'), { n: 4, side: 'below' });
      yield* D.note('#tpl-4-1', cap(T('default')), L('Dos outros tipos: ainda igual ao padrão. Clique para abrir e ajustar.', 'Of the other types: still equal to the default. Click to open and adjust.'), { n: 5, side: 'below' });
      yield* D.note('#tpl-4-2', cap(T('custom')), L('Um template que já foi alterado.', 'A template that was already changed.'), { n: 6, side: 'below' });
      yield* D.note('#tpl-4-8', cap(T('empty')), L('Vazio: a técnica não usa template.', 'Empty: the technique has no template.'), { n: 7, side: 'left', kind: 'warn' });
      yield* D.note('#tpl-type-4', L('Editar', 'Edit'), L('Muda os nomes do tipo de equipamento.', 'Changes the names of the asset type.'), { n: 8, side: 'right' });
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
      yield* openTpl(D, 4, 1);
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
      D.clearNotes();
      yield* D.note('#lim-rms', TJ('RMS'), L('Os limites amarelo e vermelho, inferior e superior.', 'The yellow and red limits, bottom and top.'), { n: 1, side: 'left' });
      yield* D.note('#lim-pkpk', TJ('PKPK'), L('Os mesmos limites, para o pico a pico.', 'The same limits, for peak to peak.'), { n: 2, side: 'left' });
      D.clearNotes();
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
      yield* openTpl(D, 4, 2);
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
      yield* openTpl(D, 4, 5);
      yield* D.note('#tg-setups', T('Setup Description'), L('MCSA, Park, forma de onda, partida (in rush) e outros.', 'MCSA, Park, waveform, in rush and others.'), { n: 1, side: 'right' });
      yield* pickSetup(D, 2);
      yield* D.note('#num-line', L('Linhas e faixa', 'Lines and range'), L('Como na vibração.', 'As in vibration.'), { n: 2, side: 'below' });
      yield* D.note('#phase', TJ('Phase'), L('A fase do motor onde o setup é calculado: R, S ou T.', 'The motor phase where the setup is calculated: R, S or T.'), { n: 3, side: 'below' });
      yield* D.note('#type', TJ('Type'), L('Corrente (I) ou tensão (V).', 'Current (I) or voltage (V).'), { n: 4, side: 'below' });
      D.clearNotes();
      yield* D.note('#lim-spec', TJ('Limits'), L('Amarelo e vermelho de RMS, PKPK e espectro.', 'Yellow and red of RMS, PKPK and spectrum.'), { n: 5, side: 'left' });
      D.clearNotes();
      yield* closeTpl(D);
    },
  },
  {
    title: () => L('Templates (Pressão)', 'Templates (Pressure)'),
    *run(D) {
      yield* D.wait(300);
      yield* openTpl(D, 4, 7);
      yield* D.note('#lim-pressure', TJ('Pressure'), L('Os limites máximos e mínimos, amarelo e vermelho.', 'The maximum and minimum limits, yellow and red.'), { n: 1, side: 'left' });
      yield* D.note('#lim-temperature', TJ('Temperature'), L('E os da temperatura.', 'And those of temperature.'), { n: 2, side: 'left' });
      D.clearNotes();
      yield* closeTpl(D);
    },
  },

  // ------------------------------------------------------------------------------- Rolamentos
  {
    title: () => L('Rolamentos: a tela', 'Bearings: the screen'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'management', 0, 'management-bearing');
      yield* D.click('#sub-management-bearing', { ax: 0.35 });
      yield* open(D, 'bearing', { v: {}, open: null, hi: null, bm: false, added: false, toast: null, fo: false, imp: null });
      yield* D.note('#table-bearings', T('Bearing'), L('Os rolamentos e as frequências de defeito: pista externa (BPFO), pista interna (BPFI), esfera (BSF) e gaiola (FTF).', 'The bearings and their fault frequencies: outer race (BPFO), inner race (BPFI), ball (BSF) and cage (FTF).'), { n: 1, side: 'above', point: false });
      yield* D.note('#bearing-add', T('Add New'), L('Cadastra um rolamento.', 'Registers a bearing.'), { n: 2, side: 'left' });
      yield* D.note('#open-bearing-import-modal', T('Import bearings'), L('Cadastra vários de uma vez, por arquivo.', 'Registers several at once, from a file.'), { n: 3, side: 'left' });
      yield* openPanel(D, 'bearing-filters', 4, L('Clique para abrir os filtros.', 'Click to open the filters.'));
      yield* D.note('#bf2-maker', T('Filters'), L('Por fabricante ou código.', 'By manufacturer or code.'), { n: 5, side: 'below' });
      yield* D.note('#br-edit-0', L('Editar', 'Edit'), L('Muda os dados do rolamento.', 'Changes the bearing data.'), { n: 6, side: 'left' });
      yield* D.note('#br-del-0', L('Excluir', 'Delete'), L('Um rolamento vinculado a equipamentos não pode ser excluído.', 'A bearing linked to assets cannot be deleted.'), { n: 7, side: 'left', kind: 'warn' });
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
  {
    title: () => L('Exemplo: importar rolamentos de um arquivo', 'Example: import bearings from a file'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* press(D, '#open-bearing-import-modal', () => { p.imp = { stage: 'select', file: null }; });
      yield* importFlow(D, 'rolamentos.tar', {
        file: L('O arquivo .tar com os rolamentos. Arraste aqui ou selecione.', 'The .tar file with the bearings. Drag it here or select it.'),
        total: L('Inseridos, substituídos, mantidos, vinculados e inalterados.', 'Inserted, replaced, kept, linked and unchanged.'),
        *review(D, p) {
          yield* D.note('#imp-summary', L('A revisão', 'The review'), L('Quantos são novos, quantos têm conflito, quantos estão vinculados e quantos já estão iguais.', 'How many are new, in conflict, linked and already the same.'), { n: 5, side: 'above' });
          yield* D.note('#imp-conflicts', L('Se o código já existe', 'If the code already exists'), L('Escolha manter o que está no portal ou substituir pelo do arquivo.', 'Choose to keep the one in the portal or replace it with the one of the file.'), { n: 6, side: 'above' });
          yield* D.note('#imp-st-2', TJ('Keep'), L('Já existe com outros valores: segue a sua escolha acima.', 'It exists with other values: it follows your choice above.'), { n: 7, side: 'right' });
          yield* D.note('#imp-notice', TJ('Linked'), L('Um rolamento vinculado a um equipamento nunca é alterado pela importação.', 'A bearing linked to an asset is never changed by the import.'), { n: 8, side: 'above', kind: 'warn' });
        },
      });
      yield* D.note('#table-bearings', T('Bearing'), L('Os rolamentos novos já estão na lista.', 'The new bearings are already in the list.'), { side: 'above', kind: 'ok', point: false });
      D.clearNotes();
    },
  },

  // ------------------------------------------------------------------------------- MTE
  MTE_UP,
  MTE_DOWN,

  // ------------------------------------------------------------------------------- Dispositivos
  {
    title: () => L('Dispositivos: a tela', 'Devices: the screen'),
    *run(D) {
      yield* D.wait(300);
      yield* toTool(D, 2, 'management-device-list', 'devices', { v: {}, open: null, hi: null, fo: false, fSn: null, reg: false, par: null, imp: null, toast: null });
      const p = pageOf(D);
      yield* D.note('#li-site', L('A planta', 'The site'), L('Escolha a planta e clique em Pesquisar.', 'Choose the site and click Search.'), { n: 1, side: 'right' });
      yield* D.note('#dev-box', T('Devices'), L('Todos os sensores do portal: onde estão, o tipo, a base, o modelo, a versão e o número de série.', 'Every sensor of the portal: where it is, its type, base, model, version and serial number.'), { n: 2, side: 'above', point: false });
      yield* D.note('#dev-lk-0', TJ('Linked'), L('O sensor já está em um equipamento.', 'The sensor is already on an asset.'), { n: 3, side: 'left' });
      yield* D.note('#dev-lk-4', TJ('Unlinked'), L('Cadastrado, mas sem equipamento. O vínculo é feito no Plano de PdM.', 'Registered, but with no asset. The link is made in the PdM Plan.'), { n: 4, side: 'left', kind: 'warn' });
      yield* D.note('#dev-excel', TJ('Export'), L('Baixa a lista em planilha.', 'Downloads the list as a spreadsheet.'), { n: 5, side: 'right' });
      yield* openPanel(D, 'devices-filters', 6);
      D.clearNotes();
      yield* press(D, '#df-serial_number .select2-selection', () => { p.fSn = '00005'; });
      yield* D.note('#df-serial_number', T('Filters'), L('A lista mostra só o que foi escolhido. Aqui, o sensor 00005.', 'The list shows only what was chosen. Here, sensor 00005.'), { n: 7, side: 'left' });
      yield* D.note('#btn-clear-filter', T('Clear Filters'), L('Volta a lista inteira.', 'Brings back the whole list.'), { n: 8, side: 'below' });
      D.clearNotes();
      yield* press(D, '#btn-clear-filter', () => { p.fSn = null; });
      yield* D.note('#df-btns', L('Cadastrar', 'Register'), L('Um sensor por vez, ou vários por arquivo. Veja nas próximas etapas.', 'One sensor at a time, or several from a file. See the next steps.'), { n: 9, side: 'below' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: registrar um dispositivo', 'Example: register a device'),
    *run(D) {
      const p = pageOf(D), v = p.v;
      yield* D.wait(300);
      yield* press(D, '#open-device-register-modal', () => { p.reg = true; });
      yield* pickNative(D, 'reg-type', 4);
      yield* D.note('#rg-type', T('Device Type'), L('O tipo do sensor, como na etiqueta dele.', 'The type of the sensor, as on its label.'), { n: 1, side: 'right' });
      yield* D.note('#rg-base', T('Device Base'), L('Muda com o tipo. A base padrão já vem escolhida.', 'It changes with the type. The default base comes chosen.'), { n: 2, side: 'right' });
      yield* typeIn(D, '#reg-model', NEW_DEV.model, x => { v.model = x; });
      yield* typeIn(D, '#reg-version', NEW_DEV.version, x => { v.version = x; });
      yield* D.note('#rg-model', L('Modelo e versão', 'Model and version'), L('Do sensor.', 'Of the sensor.'), { n: 3, side: 'right' });
      yield* typeIn(D, '#reg-proc', NEW_DEV.proc, x => { v.proc = x; });
      yield* D.note('#rg-proc', T('Type Process'), L('A letra do tipo de processo do sensor.', 'The letter of the process type of the sensor.'), { n: 4, side: 'right' });
      yield* typeIn(D, '#reg-sn', NEW_DEV.sn, x => { v.sn = x; });
      yield* D.note('#rg-sn', T('Serial Number'), L('Não pode repetir um número já cadastrado.', 'It cannot repeat a number already registered.'), { n: 5, side: 'right', kind: 'warn' });
      yield* D.note('#register-device-btn', T('Register'), L('Todos os campos são obrigatórios.', 'Every field is required.'), { n: 6, side: 'right', kind: 'ok' });
      D.clearNotes();
      yield* press(D, '#register-device-btn', () => { p.reg = false; }, 300);
      yield* toastNote(D, p, TJ('Successfully registered the device.'), L('O sensor está pronto para ser vinculado. Atualize a página para vê-lo na lista.', 'The sensor is ready to be linked. Refresh the page to see it in the list.'));
    },
  },
  {
    title: () => L('Exemplo: enviar os parâmetros dos dispositivos', 'Example: upload the device parameters'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.note('#open-params-upload-modal', T('Device Params Upload'), L('Atualiza os parâmetros que o portal usa para cada modelo e versão de sensor.', 'Updates the parameters the portal uses for each sensor model and version.'), { n: 1, side: 'below' });
      D.clearNotes();
      yield* press(D, '#open-params-upload-modal', () => { p.par = {}; });
      yield* D.note('#latest-template-date', TJ('Latest template date'), L('A data dos parâmetros em uso. Compare antes de enviar.', 'The date of the parameters in use. Compare before uploading.'), { n: 1, side: 'above' });
      yield* D.note('#drop-zone', L('O arquivo', 'The file'), L('O .tar de parâmetros. Arraste aqui ou selecione.', 'The .tar of parameters. Drag it here or select it.'), { n: 2, side: 'below' });
      D.clearNotes();
      yield* press(D, '#btn-select-file', () => { p.par.file = true; });
      yield* D.note('#btn-upload-file', T('Submit'), L('Envia o arquivo.', 'Sends the file.'), { n: 3, side: 'above' });
      D.clearNotes();
      yield* press(D, '#btn-upload-file', () => { p.par.done = true; }, 900);
      yield* D.note('#par-0', TJ('Upload result'), L('Uma linha por versão e modelo. Inserido: parâmetros novos.', 'One row per version and model. Inserted: new parameters.'), { n: 1, side: 'above', kind: 'ok' });
      yield* D.note('#par-1', TJ('Updated'), L('Já existiam e foram atualizados.', 'They existed and were updated.'), { n: 2, side: 'above' });
      yield* D.note('#par-2', TJ('Missing parameter'), L('O arquivo está incompleto para esse modelo. Peça um novo.', 'The file is incomplete for that model. Ask for a new one.'), { n: 3, side: 'above', kind: 'warn' });
      D.clearNotes();
      yield* press(D, '#modal-params-upload .close', () => { p.par = null; });
    },
  },
  {
    title: () => L('Exemplo: importar dispositivos de um arquivo', 'Example: import devices from a file'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* press(D, '#open-device-import-modal', () => { p.imp = { stage: 'select', file: null }; });
      yield* importFlow(D, 'dispositivos.tar', {
        csv: true,
        lead: L('Os sensores entram sem vínculo com equipamentos. Os offline são ignorados.', 'The sensors come in with no link to assets. The offline ones are ignored.'),
        file: L('O arquivo .tar com os dispositivos. Arraste aqui ou selecione.', 'The .tar file with the devices. Drag it here or select it.'),
        message: L('Confira antes de confirmar.', 'Check before you confirm.'),
        total: L('Quantos o arquivo tinha, quantos ficaram de fora e quantos entraram.', 'How many the file had, how many were left out and how many came in.'),
        *review(D, p) {
          yield* D.note('#imp-summary', L('O resumo', 'The summary'), L('O total, os offline ignorados, os conflitos e os prontos para entrar.', 'The total, the offline ones ignored, the conflicts and those ready to come in.'), { n: 6, side: 'above' });
          yield* D.note('#imp-st-3', TJ('Conflict'), L('O número de série já existe no portal: esse não entra e o atual não muda.', 'The serial number already exists in the portal: this one is left out and the current one does not change.'), { n: 7, side: 'right', kind: 'warn' });
          yield* D.note('#imp-cal-0', TJ('Calibration action'), L('Se a calibração do sensor também entra.', 'Whether the calibration of the sensor also comes in.'), { n: 8, side: 'left' });
        },
      });
      yield* D.note('#dev-box', T('Devices'), L('Os novos já estão na lista, como desvinculados.', 'The new ones are already in the list, as unlinked.'), { side: 'above', kind: 'ok', point: false });
      D.clearNotes();
    },
  },

  // ------------------------------------------------------------------------------- Gateways
  {
    title: () => L('Gateways: a tela', 'Gateways: the screen'),
    *run(D) {
      yield* D.wait(300);
      yield* toTool(D, 2, 'management-gateway-list', 'gateways', { v: {}, fo: false, reg: false, imp: null, toast: null });
      yield* D.note('#gw-box', 'Gateways', L('Os gateways do portal: onde estão, a versão de hardware, o número da peça e o número de série.', 'The gateways of the portal: where they are, the hardware version, the part number and the serial number.'), { n: 1, side: 'below', point: false });
      yield* D.note('#gw-opc-0', 'OPC', L('Vinculado: o gateway tem o OPC configurado.', 'Linked: the gateway has OPC set up.'), { n: 2, side: 'below' });
      yield* D.note('#gw-lk-2', TJ('Link Status'), L('Desvinculado: cadastrado, mas ainda sem planta.', 'Unlinked: registered, but still with no site.'), { n: 3, side: 'below', kind: 'warn' });
      yield* D.note('#gw-excel', TJ('Export'), L('Baixa a lista em planilha.', 'Downloads the list as a spreadsheet.'), { n: 4, side: 'right' });
      yield* openPanel(D, 'gateways-filters', 5);
      yield* D.note('#gf-serial_number', T('Filters'), L('Por local, versão de hardware, número da peça, OPC, vínculo ou número de série.', 'By place, hardware version, part number, OPC, link or serial number.'), { n: 6, side: 'left' });
      yield* D.note('#gf-btns', L('Cadastrar', 'Register'), L('Um gateway por vez, ou vários por arquivo.', 'One gateway at a time, or several from a file.'), { n: 7, side: 'below' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: cadastrar um gateway', 'Example: register a gateway'),
    *run(D) {
      const p = pageOf(D), v = p.v;
      yield* D.wait(300);
      yield* press(D, '#open-gateway-register-modal', () => { p.reg = true; });
      yield* typeIn(D, '#reg-sn', NEW_GW.sn, x => { v.sn = x; });
      yield* D.note('#rg-sn', T('Serial Number'), L('O número da etiqueta do gateway.', 'The number on the label of the gateway.'), { n: 1, side: 'right' });
      yield* typeIn(D, '#reg-version', NEW_GW.version, x => { v.version = x; });
      yield* D.note('#rg-version', T('Gateway Version'), L('A versão de hardware.', 'The hardware version.'), { n: 2, side: 'right' });
      yield* typeIn(D, '#reg-pn', NEW_GW.pn, x => { v.pn = x; });
      yield* D.note('#rg-pn', T('Part Number'), L('O código da peça.', 'The code of the part.'), { n: 3, side: 'right' });
      yield* D.note('#register-gateway-btn', T('Register'), L('Grava o gateway.', 'Stores the gateway.'), { n: 4, side: 'right', kind: 'ok' });
      D.clearNotes();
      yield* press(D, '#register-gateway-btn', () => { p.reg = false; }, 300);
      yield* toastNote(D, p, TJ('Successfully registered the gateway.'), L('O gateway pode ser vinculado à planta no Plano de PdM.', 'The gateway can be linked to the site in the PdM Plan.'));
    },
  },
  {
    title: () => L('Exemplo: importar gateways de um arquivo', 'Example: import gateways from a file'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* press(D, '#open-gateway-import-modal', () => { p.imp = { stage: 'select', file: null }; });
      yield* importFlow(D, 'gateways.tar', {
        csv: true,
        lead: L('Os gateways entram sem vínculo e sem as configurações de OPC.', 'The gateways come in with no link and no OPC settings.'),
        file: L('O arquivo .tar com os gateways. Arraste aqui ou selecione.', 'The .tar file with the gateways. Drag it here or select it.'),
        message: L('Confira antes de confirmar.', 'Check before you confirm.'),
        total: L('Quantos o arquivo tinha, quantos ficaram de fora e quantos entraram.', 'How many the file had, how many were left out and how many came in.'),
        *review(D, p) {
          yield* D.note('#imp-summary', L('O resumo', 'The summary'), L('O total, os conflitos e os prontos para entrar.', 'The total, the conflicts and those ready to come in.'), { n: 6, side: 'above' });
          yield* D.note('#imp-st-2', TJ('Conflict'), L('O número de série já existe: esse não entra e o atual não muda.', 'The serial number already exists: this one is left out and the current one does not change.'), { n: 7, side: 'right', kind: 'warn' });
          yield* D.note('#imp-notice', L('Atenção', 'Note'), L('Só entram os que estão como Pronto.', 'Only those marked Ready come in.'), { n: 8, side: 'above', kind: 'warn' });
        },
      });
      yield* D.note('#gw-box', 'Gateways', L('Os novos já estão na lista, como desvinculados.', 'The new ones are already in the list, as unlinked.'), { side: 'below', kind: 'ok', point: false });
      D.clearNotes();
    },
  },
];
