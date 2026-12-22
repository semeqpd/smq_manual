// The timeline of Configurações (Account Settings), in the order of the PDF:
// where it is, each screen and what its items are for (one box per item), and
// the examples, whose title says what is being done. Labels of the portal come
// from T() / TJ(), so the boxes name them as the portal shows them.

const USER_PAGE = () => ({ first: USER.first, last: USER.last, email: USER.email, country: 'us', digits: '' });
const NEW_MODAL = () => ({ open: null, sites: [], areas: [], crit: [], status: [], cadence: [] });

// the example notification: corporation and plant, then the channel, then the
// area (choosing the channel loads the areas again)
function* corpAndSite(D, m, n0) {
  yield* D.note(S2('modal-select-corp'), T('Corporation'), L('Escolha uma ou mais corporações.', 'Choose one or more corporations.'), { n: n0, point: false });
  yield* pickS2(D, m, 'modal-select-corp', 'corp', 0, () => { m.corp = true; });
  yield* D.note(S2('modal-select-site'), T('Site'), L(`Escolha uma ou mais plantas. ${B(T('All'))} coloca todas as plantas da corporação.`, `Choose one or more plants. ${B(T('All'))} adds every plant of the corporation.`), { n: n0 + 1, point: false });
  yield* pickS2(D, m, 'modal-select-site', 'site', 0, () => { m.sites = [0]; });
}
function* allAreas(D, m, n) {
  yield* D.note(S2('modal-select-area'), T('Area'), L(`Com uma planta, escolha as áreas ou clique em ${B(T('All'))}.`, `With one plant, choose the areas or click ${B(T('All'))}.`), { n, point: false });
  yield* D.click('#select-all-areas');
  m.areas = AREAS.map((_, k) => k);
  D.s.hover = null;
  yield* D.wait(600);
}
function* saveNotification(D, n, rows) {
  yield* D.note('#save-config', T('Save'), L('Grava a notificação.', 'Saves the notification.'), { n });
  yield* D.click('#save-config');
  D.s.page.modal = null; D.s.hover = null; D.clearNotes();
  yield* toastNote(D, D.s.page, 'created', L('Notificação criada.', 'Notification created.'));
  const all = [...D.s.page.rows, ...rows];
  yield* open(D, 'notifications', { rows: all, f: {} });
  yield* D.note(`#item-${rows[0].id}`, L('Na lista', 'In the list'), L('A nova notificação aparece na lista.', 'The new notification shows in the list.'), { kind: 'ok', ax: 0.5 });
}

// --- steps -----------------------------------------------------------------------------------------

const STEPS = [
  // ---------------------------------------------------------------------------------- Onde acessar
  {
    title: () => L('Onde acessar as Configurações', 'Where to find the settings'),
    *run(D) {
      yield* D.wait(900);
      yield* D.hover('#opts-user .opts-user');
      yield* D.wait(500);
      yield* D.note('#menu-account-settings', T('Account Settings'), L('No canto superior direito, no menu do seu usuário.', 'At the top right, in the menu of your user.'), { n: 1 });
      yield* D.note('#logout-trigger', T('Logout'), L('Para sair do portal, use este mesmo menu.', 'To leave the portal, use this same menu.'), { n: 2 });
      D.clearNotes();
      yield* D.click('#menu-account-settings');
      yield* open(D, 'user', USER_PAGE());
      yield* D.note('#aside-user', T('User'), L('Nome, sobrenome, e-mail e telefone.', 'First name, last name, email and phone.'), { n: 1 });
      yield* D.note('#aside-preferences', T('Preferences'), L('Idioma, unidades, filtros e a tela inicial de cada módulo.', 'Language, units, filters and the first screen of each module.'), { n: 2 });
      yield* D.note('#aside-notifications', T('Notifications'), L('Avisos por SMS, e-mail ou aplicativo.', 'Notices by SMS, email or app.'), { n: 3 });
      yield* D.note('#aside-notices', T('Notices center'), L('Avisos de relatório no sino do portal.', 'Report notices on the portal bell.'), { n: 4 });
      D.clearNotes();
      yield* D.wait(300);
    },
  },

  // ---------------------------------------------------------------------------------- Usuário
  {
    title: () => L('A tela Usuário', 'The User screen'),
    *run(D) {
      yield* D.wait(400);
      yield* D.note('#id_first_name', T('First Name'), L('Seu nome.', 'Your first name.'), { n: 1 });
      yield* D.note('#id_last_name', T('Last Name'), L('Seu sobrenome.', 'Your last name.'), { n: 2 });
      yield* D.note('#id_first_name', L('Atenção', 'Caution'), L(`Não coloque nome do meio em ${B(T('First Name'))} ou ${B(T('Last Name'))}.`, `Do not put a middle name in ${B(T('First Name'))} or ${B(T('Last Name'))}.`), { kind: 'warn', point: false, side: 'below' });
      yield* D.note('#email', T('Email'), L('O e-mail da sua conta.', 'The email of your account.'), { n: 3 });
      yield* D.note('#iti-anchor', T('Phone'), L('Primeiro escolha o país na bandeira; depois digite o DDD e o número do celular.', 'First choose the country on the flag; then type the area code and the mobile number.'), { n: 4 });
      yield* D.note('#save-user-settings', T('Save Changes'), L('Grava as alterações.', 'Saves the changes.'), { n: 5 });
      D.clearNotes();
      yield* D.wait(300);
    },
  },
  {
    title: () => L('Exemplo: cadastrar o celular', 'Example: add your mobile number'),
    *run(D) {
      const p = D.s.page;
      yield* D.wait(400);
      yield* D.note('.iti__selected-country', L('1. A bandeira', '1. The flag'), L('Clique na bandeira para escolher o país do número.', 'Click the flag to choose the country of the number.'), { side: 'below' });
      D.unnote();
      yield* D.click('.iti__selected-country');
      p.itiOpen = true; p.itiHi = 0;
      yield* D.wait(700);
      yield* typeIn(D, '.iti__search-input', L('Bras', 'Braz'), v => { p.itiSearch = v; }, { cps: 8 });
      yield* D.note('#iti-br', L('2. O país', '2. The country'), L('Digite o nome do país e clique nele.', 'Type the country name and click it.'), { ax: 0.4, ay: 0.5 });
      D.unnote();
      yield* D.click('#iti-br');
      p.country = 'br'; p.itiOpen = false; p.itiSearch = ''; D.s.caret = null; D.s.hover = null;
      yield* D.wait(500);
      yield* typeIn(D, '#id_phone', PHONE_DIGITS, v => { p.digits = v; }, { cps: 9 });
      D.s.caret = null; D.s.focus = null;
      yield* D.note('#iti-anchor', L('3. O número', '3. The number'), L('DDD e número do celular. O formato é o do país escolhido.', 'Area code and mobile number, in the format of the chosen country.'), { point: false });
      yield* D.note('#save-user-settings', L('4. Salvar', '4. Save'), L(`Clique em ${B(T('Save Changes'))}.`, `Click ${B(T('Save Changes'))}.`));
      D.unnote();
      yield* D.click('#save-user-settings');
      D.s.hover = null;
      yield* toastNote(D, p, true, L('Telefone cadastrado.', 'Phone saved.'));
    },
  },

  // ---------------------------------------------------------------------------------- Preferências
  {
    title: () => L('A tela Preferências', 'The Preferences screen'),
    *run(D) {
      yield* D.wait(300);
      yield* D.click('#aside-preferences a');
      yield* open(D, 'preferences', { v: { ...PREF_DEFAULT, language: LANG === 'pt' ? 1 : 0 } });
      yield* D.note('#card-system > legend', T('System'), L('Idioma e unidades do portal.', 'Language and units of the portal.'), { n: 1 });
      yield* D.note('#card-filters > legend', T('Filters'), L('Períodos e modos de exibição que os painéis e relatórios usam ao abrir.', 'Periods and display modes the dashboards and reports open with.'), { n: 2 });
      yield* D.note('#card-screens > legend', T('Main Screens'), L('A tela que cada módulo abre primeiro.', 'The screen each module opens first.'), { n: 3 });
      yield* D.note('#card-analyzer > legend', T('Analyzer'), L('Como o analisador abre.', 'How the analyzer opens.'), { n: 4 });
      yield* D.note('#save-preferences-settings', T('Save Changes'), L(`Depois de alterar, não esqueça de clicar em ${B(T('Save Changes'))}.`, `After changing, remember to click ${B(T('Save Changes'))}.`), { kind: 'warn' });
      D.clearNotes();
      yield* D.scroll(0);
    },
  },
  {
    title: () => L('Preferências: Sistema', 'Preferences: System'),
    *run(D) {
      yield* D.wait(300);
      const langs = PREF.language().map(o => o.replace(/ \(.*\)/, '')).join(', ');
      yield* D.note('#language', T('Language'), L(`O idioma do portal: ${langs}.`, `The language of the portal: ${langs}.`), { n: 1 });
      yield* D.note('#unit_system', T('Unit System'), `${PREF.unit_system().join(', ')}.`, { n: 2 });
      D.clearNotes();
      yield* D.wait(200);
    },
  },
  {
    title: () => L('Preferências: Filtros', 'Preferences: Filters'),
    *run(D) {
      yield* D.wait(300);
      const tl = PREF.default_time_timeline(), side = PREF.default_time_side_left();
      yield* D.note('#default_time_timeline', T('History Timeline'), L(`Período carregado no analisador: de ${tl[0]} a ${tl.at(-1)}.`, `Period loaded in the analyzer: from ${tl[0]} to ${tl.at(-1)}.`), { n: 1 });
      yield* D.note('#default_pre_analysis', T('Treemap Status'), L(`O que o treemap mostra: ${PREF.default_pre_analysis().join(' ou ')}.`, `What the treemap shows: ${PREF.default_pre_analysis().join(' or ')}.`), { n: 2 });
      yield* D.note('#default_time_side_left', T('History Side'), L(`Período da barra lateral: de ${side[0]} a ${side.at(-1)}.`, `Period of the side bar: from ${side[0]} to ${side.at(-1)}.`), { n: 3 });
      yield* D.note('#default_view_mode', T('Device Type'), `${PREF.default_view_mode().join(', ')}.`, { n: 4 });
      yield* D.note('#origin_service', T('Origin Technique'), L('A técnica que já vem filtrada.', 'The technique filtered by default.'), { n: 5 });
      yield* D.note('#site_exclusion_enabled', T('Enable site exclusion in the report screen search'), L(`Com ${B(T('Yes'))}, o botão ao lado escolhe plantas que ficam fora da busca de relatórios.`, `With ${B(T('Yes'))}, the button beside it chooses plants left out of the report search.`), { n: 6 });
      D.clearNotes();
      yield* D.wait(200);
    },
  },
  {
    title: () => L('Preferências: Telas Principais', 'Preferences: Main Screens'),
    *run(D) {
      yield* D.wait(300);
      yield* D.note('#card-screens > legend', T('Main Screens'), L('Para cada módulo do menu superior, escolha a tela que abre primeiro.', 'For each module of the top menu, choose the screen it opens first.'), { point: false });
      yield* D.note('#analyze_main_screen', T('Analyze'), L(`Ex.: ${PREF.analyze_main_screen().slice(0, 4).join(', ')}…`, `E.g. ${PREF.analyze_main_screen().slice(0, 4).join(', ')}…`), { n: 1 });
      D.clearNotes();
      yield* D.wait(200);
    },
  },
  {
    title: () => L('Preferências: Analisador', 'Preferences: Analyzer'),
    *run(D) {
      yield* D.wait(300);
      yield* D.note('#open_hint_on_load', T('Open Offline Hint On Load'), L(`Com ${B(T('Yes'))}, a dica abre junto com o analisador.`, `With ${B(T('Yes'))}, the hint opens with the analyzer.`), { n: 1 });
      yield* D.note('#default_cursors', T('Default Cursors'), L(`Cursores com que o espectro abre: ${PREF.default_cursors().join(' ou ')}.`, `Cursors the spectrum opens with: ${PREF.default_cursors().join(' or ')}.`), { n: 2 });
      yield* D.note('#default_reference_tag', T('Filter Timeline by default Reference Tag'), L(`Com ${B(T('Yes'))}, a linha do tempo de vibração vem filtrada pela tag de referência do equipamento.`, `With ${B(T('Yes'))}, the vibration timeline is filtered by the reference tag of the asset.`), { n: 3 });
      yield* D.note('#advance_after_analysis', T('Proceed to the next asset after analysis'), L(`Com ${B(T('Yes'))}, depois de salvar a análise, abre o próximo equipamento.`, `With ${B(T('Yes'))}, after the analysis is saved, the next asset opens.`), { n: 4 });
      D.clearNotes();
      yield* D.wait(200);
    },
  },
  {
    title: () => L(`Exemplo: abrir ${T('Analyze')} em ${PREF.analyze_main_screen()[1]}`, `Example: open ${T('Analyze')} in ${PREF.analyze_main_screen()[1]}`),
    *run(D) {
      const p = D.s.page;
      const scr = PREF.analyze_main_screen()[1];
      yield* D.wait(300);
      yield* D.note('#analyze_main_screen', L('1. Escolha a tela', '1. Choose the screen'), L(`Em ${B(T('Analyze'))}, abra a lista e escolha ${B(scr)}.`, `In ${B(T('Analyze'))}, open the list and choose ${B(scr)}.`));
      D.unnote();
      yield* pickNative(D, 'analyze_main_screen', 1, { look: 1300 });
      yield* D.note('#save-preferences-settings', L('2. Salvar', '2. Save'), L(`Clique em ${B(T('Save Changes'))}.`, `Click ${B(T('Save Changes'))}.`));
      D.unnote();
      yield* D.click('#save-preferences-settings');
      D.s.hover = null;
      yield* toastNote(D, p, 'saved', L(`Agora ${B(T('Analyze'))} abre em ${B(scr)}.`, `${B(T('Analyze'))} now opens in ${B(scr)}.`));
    },
  },

  // ---------------------------------------------------------------------------------- Notificações
  {
    title: () => L('A tela Notificações', 'The Notifications screen'),
    *run(D) {
      yield* D.wait(300);
      yield* D.scroll(0);
      yield* D.click('#aside-notifications a');
      yield* open(D, 'notifications', { rows: NOTIF_ROWS(), f: {} });
      yield* D.note('#list-header', L('Notificações cadastradas', 'Configured notifications'), L('Cada linha: planta, área, criticidade, tipo, status, canal e cadência.', 'Each row: plant, area, criticality, type, status, channel and cadence.'), { n: 1, point: false, side: 'above' });
      yield* D.note('#notif-filters > legend', T('Filters'), L('Encontre uma notificação por planta, área, criticidade, tipo, status, canal ou cadência.', 'Find a notification by plant, area, criticality, type, status, channel or cadence.'), { n: 2 });
      yield* D.note('#btn-clear-filter', `${T('Clear')} ${T('Filters')}`, L('Volta a lista inteira.', 'Shows the whole list again.'), { n: 3 });
      yield* D.note('#btn-delete-filtered', T('Delete Filtered'), L('Exclui todas as notificações da lista filtrada.', 'Deletes every notification of the filtered list.'), { n: 4 });
      yield* D.note('#item-11 .del', L('Excluir', 'Delete'), L(`Em ${B(T('Actions'))}, o ${B('X')} vermelho exclui a notificação.`, `In ${B(T('Actions'))}, the red ${B('X')} deletes the notification.`), { n: 5 });
      yield* D.note('#open-modal', T('Add New'), L('Abre o cadastro de uma nova notificação.', 'Opens the form of a new notification.'), { n: 6 });
      D.clearNotes();
      yield* D.wait(200);
    },
  },
  {
    title: () => L('Os campos de uma notificação', 'The fields of a notification'),
    *run(D) {
      yield* D.wait(300);
      yield* D.click('#open-modal');
      D.s.page.modal = NEW_MODAL(); D.s.hover = null;
      yield* D.wait(800);
      const o = { point: false };
      yield* D.note(S2('modal-select-corp'), T('Corporation'), L('Uma ou mais corporações.', 'One or more corporations.'), { ...o, n: 1 });
      yield* D.note(S2('modal-select-site'), T('Site'), L(`Uma ou mais plantas; ${B(T('All'))} coloca todas.`, `One or more plants; ${B(T('All'))} adds them all.`), { ...o, n: 2 });
      yield* D.note(S2('modal-select-area'), T('Area'), L('Abre quando uma única planta está escolhida.', 'Opens when a single plant is chosen.'), { ...o, n: 3 });
      yield* D.note(S2('modal-select-channel'), T('Channel'), L(`Como o aviso chega: ${B('SMS')}, ${B('E-mail')} ou ${B(TJ('Mobile App'))} (Smart Results).`, `How the notice arrives: ${B('SMS')}, ${B('E-mail')} or ${B(TJ('Mobile App'))} (Smart Results).`), { ...o, n: 4 });
      yield* D.note(S2('modal-select-cadence'), T('Cadence (Days)'), L(`Com que frequência chega. Vem como ${B(TJ('As Published'))}.`, `How often it arrives. It starts as ${B(TJ('As Published'))}.`), { ...o, n: 5 });
      yield* D.note(S2('modal-select-type'), T('Type'), L(`${B(TJ('Report'))} ou ${B(TJ('Pre Analysis'))}.`, `${B(TJ('Report'))} or ${B(TJ('Pre Analysis'))}.`), { ...o, n: 6 });
      yield* D.note(S2('modal-select-status'), T('Status'), [L(`${TJ('Report')}: ${B(TJ('Approved'))} e/ou ${B(TJ('Created'))}.`, `${TJ('Report')}: ${B(TJ('Approved'))} and/or ${B(TJ('Created'))}.`), L(`${TJ('Pre Analysis')}: ${B(TJ('Orange'))} e/ou ${B(TJ('Red'))}.`, `${TJ('Pre Analysis')}: ${B(TJ('Orange'))} and/or ${B(TJ('Red'))}.`)], { ...o, n: 7 });
      yield* D.note(S2('modal-select-criticality'), T('Criticality'), L(`As classes de equipamento que geram o aviso: ${B(`${TJ('Class')} A, B, C`)}.`, `The asset classes that raise the notice: ${B(`${TJ('Class')} A, B, C`)}.`), { ...o, n: 8 });
      yield* D.note(null, L('Pré-análise e relatório', 'Pre-analysis and report'), L('Para receber os dois, cadastre uma notificação para cada tipo.', 'To get both, add one notification for each type.'), { kind: 'tip' });
      D.clearNotes();
      yield* D.click('#add-config-modal .modal-footer .btn-secondary');
      D.s.page.modal = null; D.s.hover = null;
      yield* D.wait(500);
    },
  },
  {
    title: () => L('Exemplo: notificação por SMS', 'Example: a notification by SMS'),
    *run(D) {
      yield* D.wait(300);
      yield* D.click('#open-modal');
      const m = D.s.page.modal = NEW_MODAL(); D.s.hover = null;
      yield* D.wait(700);
      yield* corpAndSite(D, m, 1);
      yield* D.note(S2('modal-select-channel'), T('Channel'), L(`Escolha ${B('SMS')}.`, `Choose ${B('SMS')}.`), { n: 3, point: false });
      yield* pickS2(D, m, 'modal-select-channel', 'channel', 0, () => { Object.assign(m, { channel: 'sms', type: 'report', status: ['approved'], cadence: [0] }); });
      yield* D.note(S2('modal-select-type'), L('Preenchidos sozinhos', 'Filled in by themselves'), L(`${B(T('Type'))}, ${B(T('Status'))} e ${B(T('Cadence (Days)'))}.`, `${B(T('Type'))}, ${B(T('Status'))} and ${B(T('Cadence (Days)'))}.`), { kind: 'tip', point: false });
      yield* allAreas(D, m, 4);
      yield* D.note(S2('modal-select-criticality'), T('Criticality'), L('Escolha as classes dos equipamentos.', 'Choose the asset classes.'), { n: 5, point: false });
      yield* pickS2(D, m, 'modal-select-criticality', 'crit', 2, () => { m.crit = ['A']; });
      yield* saveNotification(D, 6, [{ id: 21, area: null, criticality: 'A', type: 'report', status: 'approved', channel: 'sms', cadence: 0 }]);
      yield* D.note(null, 'SMS', L('Sempre que um relatório é publicado, chega um SMS no celular cadastrado em Usuário.', 'Every time a report is published, an SMS goes to the mobile number in User.'), { kind: 'tip' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: notificação pelo aplicativo', 'Example: a notification by the app'),
    *run(D) {
      yield* D.wait(300);
      yield* D.click('#open-modal');
      const m = D.s.page.modal = NEW_MODAL(); D.s.hover = null;
      yield* D.wait(700);
      yield* corpAndSite(D, m, 1);
      yield* D.note(S2('modal-select-channel'), T('Channel'), L(`Escolha ${B(TJ('Mobile App'))}.`, `Choose ${B(TJ('Mobile App'))}.`), { n: 3, point: false });
      yield* pickS2(D, m, 'modal-select-channel', 'channel', 2, () => { Object.assign(m, { channel: 'push', cadence: [0] }); });
      yield* D.note(S2('modal-select-type'), T('Type'), L(`${B(TJ('Report'))} ou ${B(TJ('Pre Analysis'))}. Aqui: ${B(TJ('Pre Analysis'))}.`, `${B(TJ('Report'))} or ${B(TJ('Pre Analysis'))}. Here: ${B(TJ('Pre Analysis'))}.`), { n: 4, point: false });
      yield* pickS2(D, m, 'modal-select-type', 'type', 1, () => { m.type = 'pre-analysis'; m.status = []; });
      yield* D.note(S2('modal-select-status'), T('Status'), [L(`${TJ('Pre Analysis')}: ${B(TJ('Orange'))} e/ou ${B(TJ('Red'))}.`, `${TJ('Pre Analysis')}: ${B(TJ('Orange'))} and/or ${B(TJ('Red'))}.`), L(`${TJ('Report')}: ${B(TJ('Approved'))} e/ou ${B(TJ('Created'))}.`, `${TJ('Report')}: ${B(TJ('Approved'))} and/or ${B(TJ('Created'))}.`)], { n: 5, point: false });
      yield* pickS2(D, m, 'modal-select-status', 'status', 2, () => { m.status = ['orange']; }, { hi: 2 });
      yield* pickS2(D, m, 'modal-select-status', 'status', 3, () => { m.status = ['orange', 'red']; }, { hi: 3 });
      yield* D.note(S2('modal-select-cadence'), L('Preenchida sozinha', 'Filled in by itself'), `${B(T('Cadence (Days)'))}: ${TJ('As Published')}.`, { kind: 'tip', point: false });
      yield* allAreas(D, m, 6);
      yield* D.note(S2('modal-select-criticality'), T('Criticality'), L('Escolha as classes dos equipamentos.', 'Choose the asset classes.'), { n: 7, point: false });
      yield* pickS2(D, m, 'modal-select-criticality', 'crit', 2, () => { m.crit = ['A']; });
      yield* saveNotification(D, 8, ['orange', 'red'].map((st, k) => ({ id: 31 + k, area: null, criticality: 'A', type: 'pre_analysis', status: st, channel: 'push', cadence: 0 })));
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: notificação por e-mail', 'Example: a notification by email'),
    *run(D) {
      yield* D.wait(300);
      yield* D.click('#open-modal');
      const m = D.s.page.modal = NEW_MODAL(); D.s.hover = null;
      yield* D.wait(700);
      yield* corpAndSite(D, m, 1);
      yield* D.note(S2('modal-select-channel'), T('Channel'), L(`Escolha ${B('E-mail')}.`, `Choose ${B('E-mail')}.`), { n: 3, point: false });
      yield* pickS2(D, m, 'modal-select-channel', 'channel', 1, () => { Object.assign(m, { channel: 'email', type: 'report', status: ['approved'], cadence: [] }); });
      yield* D.note(S2('modal-select-type'), T('Type'), L(`${B(TJ('Report'))} (ou ${B(TJ('Devices'))}). O ${B(T('Status'))} vem do tipo.`, `${B(TJ('Report'))} (or ${B(TJ('Devices'))}). The ${B(T('Status'))} comes from the type.`), { n: 4, point: false });
      const cads = ['Daily', 'Weekly', 'Biweekly', 'Monthly'].map(TJ).join(', ');
      yield* D.note(S2('modal-select-cadence'), T('Cadence (Days)'), L(`${cads}. Aqui: ${B(TJ('Weekly'))}.`, `${cads}. Here: ${B(TJ('Weekly'))}.`), { n: 5, point: false });
      yield* pickS2(D, m, 'modal-select-cadence', 'cadence', 2, () => { m.cadence = [168]; }, { hi: 1 });
      yield* allAreas(D, m, 6);
      yield* D.note(S2('modal-select-criticality'), T('Criticality'), L('Escolha as classes dos equipamentos.', 'Choose the asset classes.'), { n: 7, point: false });
      yield* pickS2(D, m, 'modal-select-criticality', 'crit', 2, () => { m.crit = ['A']; });
      yield* saveNotification(D, 8, [{ id: 41, area: null, criticality: 'A', type: 'report', status: 'approved', channel: 'email', cadence: 168 }]);
      D.clearNotes();
    },
  },

  // ---------------------------------------------------------------------------------- Central de Avisos
  {
    title: () => L('Central de Avisos: adicionar', 'Notices center: add'),
    *run(D) {
      yield* D.wait(300);
      yield* D.scroll(0);
      yield* D.click('#aside-notices a');
      yield* open(D, 'notices', { rows: [] });
      yield* D.note('#btn-add-sites', T('Add Configurations'), L('Escolha quais eventos de relatório viram aviso no sino do portal.', 'Choose which report events become notices on the portal bell.'), { n: 1 });
      yield* D.note('#nc-filters > legend', T('Filters'), L('Encontre uma configuração por corporação, planta, área ou evento.', 'Find a configuration by corporation, plant, area or event.'), { n: 2 });
      D.clearNotes();
      yield* D.click('#btn-add-sites');
      const m = D.s.page.modal = { open: null, sites: [], areas: [], events: [] }; D.s.hover = null;
      yield* D.wait(700);
      yield* D.note(S2('notices-modal-corporation'), T('Corporation'), L('Escolha a corporação.', 'Choose the corporation.'), { n: 1, point: false });
      yield* pickS2(D, m, 'notices-modal-corporation', 'corp', 0, () => { m.corp = true; });
      yield* D.note(S2('notices-modal-site'), T('Site'), L('Escolha uma ou mais plantas.', 'Choose one or more plants.'), { n: 2, point: false });
      yield* pickS2(D, m, 'notices-modal-site', 'site', 0, () => { m.sites = [0]; });
      yield* D.note(S2('notices-modal-area'), T('Area'), L('Opcional: em branco, vale para a planta inteira.', 'Optional: left blank, it covers the whole plant.'), { n: 3, point: false });
      yield* D.note('#report-events', T('Report Events'), L('Marque os eventos que geram aviso.', 'Tick the events that raise a notice.'), { n: 4, point: false, side: 'above' });
      for (const k of ['reproved', 'approved']) {
        yield* D.click(`label[for="report-event-${k}"]`);
        m.events = [...m.events, k];
        D.s.hover = null;
        yield* D.wait(300);
      }
      yield* D.note('#save-notices-config', T('Save'), L('Fica ativo com uma planta e um evento.', 'Active with a plant and an event.'), { n: 5 });
      yield* D.click('#save-notices-config');
      D.s.page.modal = null; D.s.hover = null; D.clearNotes();
      D.s.page.rows = [{ id: 1, site: 0, area: null, events: ['reproved', 'approved'] }];
      yield* toastNote(D, D.s.page, 'saved', L('Configuração salva.', 'Configuration saved.'));
      yield* D.note('#nc-1', L('Na lista', 'In the list'), L('A configuração aparece na lista.', 'The configuration shows in the list.'), { kind: 'ok', ax: 0.5 });
      D.clearNotes();
    },
  },
  {
    title: () => L('Central de Avisos: editar, excluir e o sino', 'Notices center: edit, delete and the bell'),
    *run(D) {
      yield* D.wait(300);
      yield* D.note('#nc-1 .notices-center-edit', T('Edit'), L('Muda os eventos. Corporação, planta e área ficam fixas.', 'Changes the events. Corporation, plant and area stay fixed.'), { n: 1 });
      yield* D.note('#nc-1 .notices-center-delete', T('Delete'), L('Exclui a configuração, depois de confirmar.', 'Deletes the configuration, after you confirm.'), { n: 2 });
      yield* D.note('.notification-bell', L('O sino', 'The bell'), L('Os avisos chegam aqui, no alto do portal.', 'The notices arrive here, at the top of the portal.'), { n: 3 });
      D.clearNotes();
      yield* D.wait(1200);
    },
  },
];
