// The timeline of Planning, in the order of the PDF: where it is, the side
// menu, then each tool. One box per item; the examples say in their title what
// is being done.

const pageOf = D => D.s.page;

const STEPS = [
  // ------------------------------------------------------------------------------- Onde acessar
  {
    title: () => L('Onde está o Planejamento', 'Where Planning is'),
    *run(D) {
      yield* D.wait(900);
      yield* D.hover('#nav-planning > .nav-link', { ax: 0.4 });
      yield* D.note('#nav-planning > .nav-link', T('Planning'), L(`No menu de cima. Abre no ${B('Treemap')}.`, `In the top menu. It opens on the ${B('Treemap')}.`), { n: 1, side: 'below' });
      D.clearNotes();
      yield* moduleHome(D, 'planning', 'treemap', { v: {}, sel: null });
      yield* D.note('#navbarMenu', L('Menu de cima', 'Top menu'), L('Os módulos do portal.', 'The modules of the portal.'), { n: 1, side: 'below', point: false });
      yield* D.note('#aside-menu-toggle', L('Menu lateral', 'Side menu'), L('Muda conforme o módulo escolhido em cima.', 'It changes with the module chosen above.'), { n: 2, side: 'right' });
      yield* D.note('#content-indicator', L('Área de trabalho', 'Work area'), L('A tela da ferramenta escolhida.', 'The screen of the chosen tool.'), { n: 3, side: 'below', point: false });
      D.clearNotes();
    },
  },
  {
    title: () => L('O menu lateral', 'The side menu'),
    *run(D) {
      yield* D.wait(300);
      yield* D.note('#aside-report-treemap', 'Treemap', L('As plantas por cor de status dos relatórios.', 'The site colored by the status of the reports.'), { n: 1, side: 'right' });
      yield* D.note('#aside-report-geolocation', T('Geolocation'), L('Os equipamentos num mapa.', 'The assets on a map.'), { n: 2, side: 'right' });
      yield* D.note('#aside-report-panoramic', T('Panoramic'), L('Os equipamentos sobre uma foto da planta.', 'The assets on a picture of the site.'), { n: 3, side: 'right' });
      yield* D.note('#aside-report-priorization', T('Prioritization'), L('Os relatórios aprovados, para dar o retorno.', 'The approved reports, to give the feedback.'), { n: 4, side: 'right' });
      yield* D.note('#aside-technical-opinion-prioritization', T('Technical Questions'), L('As questões técnicas por equipamento.', 'The technical questions by asset.'), { n: 5, side: 'right' });
      yield* D.note('#aside-rgp', T('General Report'), L('A situação geral da planta.', 'The general status of the site.'), { n: 6, side: 'right' });
      yield* D.note('#aside-exporter-export', T('Oil Export'), L('Baixa os dados das amostras de óleo.', 'Downloads the oil sample data.'), { n: 7, side: 'right' });
      yield* D.note('#aside-dr-history', T('DR History'), L('O histórico dos relatórios.', 'The history of the reports.'), { n: 8, side: 'right' });
      D.clearNotes();
    },
  },
  // ------------------------------------------------------------------------------- Treemap
  {
    title: () => L('Treemap: a tela', 'Treemap: the screen'),
    *run(D) {
      yield* D.wait(300);
      yield* D.note('#li-zone', T('Filters'), L('Zona, segmento, corporação, planta, período e tipo de dispositivo.', 'Zone, segment, corporation, site, period and device type.'), { n: 1, side: 'right' });
      yield* D.note('#li-level', TJ('Select Treemap Level'), L('Quantos níveis o treemap mostra.', 'How many levels the treemap shows.'), { n: 2, side: 'right' });
      yield* D.note('#chart-status', TJ('Assets'), L('Quantos equipamentos há em cada status. Clicar numa barra filtra.', 'How many assets are in each status. Clicking a bar filters.'), { n: 3, side: 'right' });
      yield* D.note('#treemap', 'Treemap', L('A planta: área, setor, conjunto e equipamento, na cor do status.', 'The site: area, sector, machine and asset, in the color of the status.'), { n: 4, side: 'below', point: false });
      yield* D.reveal('#grid-monitor');
      yield* D.note('#grid-monitor', L('A tabela', 'The table'), L('Os mesmos equipamentos, com o número do relatório e o status.', 'The same assets, with the report number and the status.'), { n: 5, side: 'above', point: false });
      D.clearNotes();
      yield* D.scroll(0);
    },
  },
  {
    title: () => L('Treemap: as cores', 'Treemap: the colors'),
    *run(D) {
      yield* D.wait(300);
      const bar = k => `#status-svg [data-bar="${k}"]`;
      yield* D.note(bar(0), ST_NAME(0), L('Cinza: equipamento parado.', 'Gray: the asset is stopped.'), { n: 1, side: 'right' });
      yield* D.note(bar(1), T('Closed'), L('Verde escuro: teve relatório, já concluído.', 'Dark green: it had a report, already closed.'), { n: 2, side: 'right' });
      yield* D.note(bar(2), T('Normal'), L('Verde: sem relatório aberto.', 'Green: no open report.'), { n: 3, side: 'right' });
      yield* D.note(bar(3), T('Follow-Up'), L('Amarelo: follow-up aberto, condição em acompanhamento.', 'Yellow: an open follow-up, the condition is watched.'), { n: 4, side: 'right' });
      yield* D.note(bar(4), T('Pending'), L('Vermelho escuro: relatório aberto.', 'Dark red: an open report.'), { n: 5, side: 'right', kind: 'warn' });
      yield* D.note(bar(5), T('Scheduled'), L('Vermelho claro: relatório aberto com a manutenção agendada.', 'Light red: an open report with the maintenance scheduled.'), { n: 6, side: 'right' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Treemap: as ações', 'Treemap: the actions'),
    *run(D) {
      yield* D.wait(300);
      yield* D.reveal('#act-1');
      yield* D.note('#act-1', T('Actions'), L('Abre as opções do equipamento.', 'Opens the options of the asset.'), { n: 1, side: 'left' });
      yield* D.click('#act-1');
      pageOf(D).sel = 1; D.s.hover = null;
      yield* D.wait(500);
      yield* D.reveal('#btn-select-analyzer');
      yield* D.note('#btn-select-feedback', T('Feedback'), L('O retorno técnico de um relatório.', 'The technical feedback of a report.'), { n: 2, side: 'left' });
      yield* D.note('#btn-select-technical-question', T('Technical Question'), L('Abre uma questão técnica do equipamento.', 'Opens a technical question about the asset.'), { n: 3, side: 'left' });
      yield* D.note('#btn-select-analyzer', T('Analyzer'), L('As medidas e os dados técnicos do equipamento.', 'The measures and the technical data of the asset.'), { n: 4, side: 'left' });
      D.clearNotes();
      pageOf(D).sel = null; D.s.hover = null;
      yield* D.wait(300);
    },
  },

  // ------------------------------------------------------------------------------- Geolocalização
  {
    title: () => L('Geolocalização', 'Geolocation'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'planning', 0, 'report-geolocation');
      yield* D.click('#sub-report-geolocation', { ax: 0.35 });
      yield* open(D, 'geo', { v: {}, pop: null, sel: null });
      const p = pageOf(D);
      yield* D.note('#geo-zoom', T('Geolocation'), L('Os equipamentos no mapa. Precisa da latitude e da longitude de cada um no Plano de PdM.', 'The assets on the map. It needs the latitude and longitude of each one in the PdM Plan.'), { n: 1, side: 'right', kind: 'warn' });
      yield* D.note('#li-criticality', T('Extras'), L('Filtra por criticidade e por caso. Abaixo, a árvore da planta.', 'Filters by criticality and by case. Below, the tree of the site.'), { n: 2, side: 'right' });
      D.clearNotes();
      yield* D.hover('#geo-m-0');
      p.pop = 0;
      yield* D.wait(500);
      yield* D.note('#geo-pop', L('Passar o mouse', 'Hovering'), L('Mostra onde fica o equipamento.', 'Shows where the asset is.'), { n: 3, side: 'right' });
      D.clearNotes();
      p.pop = null;
      yield* D.hover('#geo-m-1');
      yield* D.note('#geo-m-1', L('Ponto vermelho', 'Red dot'), L('Equipamento com relatório aberto. Clique para abrir as opções.', 'An asset with an open report. Click to open the options.'), { n: 4, side: 'right', kind: 'warn' });
      D.clearNotes();
      yield* D.click('#geo-m-1');
      p.sel = '#geo-m-1'; D.s.hover = null;
      yield* D.wait(500);
      yield* D.note('#dropdown-select-type', L('As opções', 'The options'), L('Feedback, questão técnica ou analisador.', 'Feedback, technical question or analyzer.'), { n: 5, side: 'right' });
      D.clearNotes();
      p.sel = null; D.s.hover = null;
      yield* D.wait(300);
    },
  },
  // ------------------------------------------------------------------------------- Panorâmica
  {
    title: () => L('Panorâmica', 'Panoramic'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'planning', 0, 'report-panoramic');
      yield* D.click('#sub-report-panoramic', { ax: 0.35 });
      yield* open(D, 'pano', { v: {}, level: 'site', pos: {}, editPins: false, hoverBtn: null, toast: null, sel: null });
      const p = pageOf(D);
      yield* D.note('#pin-1', T('Panoramic'), L('Uma foto da planta com os marcadores das áreas.', 'A picture of the site with the markers of the areas.'), { n: 1, side: 'below' });
      yield* D.note('#pin-0', L('Marcador vermelho', 'Red marker'), L('Há relatório aberto dentro dele. Clique para entrar.', 'There is an open report inside it. Click to go in.'), { n: 2, side: 'right', kind: 'warn' });
      D.clearNotes();
      yield* D.click('#pin-0 .marker-pin');
      p.level = 'area'; D.s.hover = null;
      yield* D.wait(600);
      yield* D.note('#pin-0', 'ÁREA A', L('A foto da área, com os setores.', 'The picture of the area, with the sectors.'), { n: 3, side: 'right' });
      yield* D.hover('#pano-back'); p.hoverBtn = 'pano-back';
      yield* D.note('#pano-back', 'Back', L('Volta ao nível de cima.', 'Goes back one level.'), { n: 4, side: 'left' });
      D.clearNotes();
      yield* D.click('#pano-back');
      p.level = 'site'; p.hoverBtn = null; D.s.hover = null;
      yield* D.wait(500);
      yield* D.hover('#pano-img'); p.hoverBtn = 'pano-img';
      yield* D.note('#pano-img', L('Trocar a foto', 'Change the picture'), L('Escolhe a imagem de fundo na galeria.', 'Picks the background image from the gallery.'), { n: 5, side: 'left' });
      D.clearNotes();
      p.hoverBtn = null;
    },
  },
  {
    title: () => L('Exemplo: mover um marcador', 'Example: move a marker'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.hover('#pano-pins'); p.hoverBtn = 'pano-pins';
      yield* D.note('#pano-pins', TJ('Edit'), L('Libera os marcadores para mover.', 'Lets the markers be moved.'), { n: 1, side: 'left' });
      D.clearNotes();
      yield* D.click('#pano-pins');
      p.editPins = true; D.s.hover = null;
      yield* D.wait(400);
      yield* D.move('#pin-2 .marker-pin');
      D.s.cur.down = true;
      yield* D.tween(1200, k => { p.pos = { 2: [72 - 14 * k, 66 - 12 * k] }; D.s.cur.x = D.s.cur.x; });
      yield* D.move('#pin-2 .marker-pin', { ms: 200 });
      D.s.cur.down = false;
      yield* D.note('#pin-2', L('Arrastar', 'Drag'), L('Leve o marcador até o lugar certo na foto.', 'Take the marker to the right place in the picture.'), { n: 2, side: 'right' });
      yield* D.hover('#pano-pins');
      yield* D.note('#pano-pins', T('Save'), L('Grava as posições.', 'Saves the positions.'), { n: 3, side: 'left', kind: 'ok' });
      D.clearNotes();
      yield* D.click('#pano-pins');
      p.editPins = false; p.hoverBtn = null; D.s.hover = null;
      yield* toastNote(D, p, 'ok', L('O marcador fica no novo lugar.', 'The marker stays in its new place.'));
    },
  },

  // ------------------------------------------------------------------------------- Priorização
  {
    title: () => L('Priorização: a tela', 'Prioritization: the screen'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'planning', 1, 'report-priorization');
      yield* D.click('#sub-report-priorization', { ax: 0.35 });
      yield* open(D, 'prio', { v: {}, sel: null });
      yield* D.note('#status-bars', TJ('Priority (%) / Reports'), L('Os relatórios aprovados por prioridade.', 'The approved reports by priority.'), { n: 1, side: 'below' });
      yield* D.note('#action-time-bars', TJ('Time to Action (Weeks) / Reports'), L('Quanto tempo falta para agir.', 'How much time is left to act.'), { n: 2, side: 'below' });
      yield* D.note('#category-groups-bars', TJ('Failure Group Classification'), L('Os defeitos por grupo. Clicar numa barra filtra os cartões.', 'The defects by group. Clicking a bar filters the cards.'), { n: 3, side: 'below' });
      yield* D.reveal('#cards-list');
      yield* D.note('#card-0', L('Os relatórios aprovados', 'The approved reports'), L('Um cartão por relatório: número, equipamento, defeitos, tempo restante e ordem de serviço.', 'One card per report: number, asset, defects, time left and work order.'), { n: 4, side: 'above' });
      yield* D.note('#time-0', T('Time Left'), L('Em vermelho: prazo vencido.', 'In red: the deadline has passed.'), { n: 5, side: 'above', kind: 'warn' });
      D.clearNotes();
      yield* D.click('#view-0');
      pageOf(D).sel = '#view-0'; D.s.hover = null;
      yield* D.wait(500);
      yield* D.reveal('#btn-select-analyzer');
      yield* D.note('#btn-select-feedback', T('View'), L('Feedback, questão técnica ou analisador do relatório.', 'Feedback, technical question or analyzer of the report.'), { n: 6, side: 'left' });
      D.clearNotes();
      pageOf(D).sel = null; D.s.hover = null;
      yield* D.wait(300);
    },
  },

  // ------------------------------------------------------------------------------- Feedback
  {
    title: () => L('Feedback: a tela', 'Feedback: the screen'),
    *run(D) {
      yield* D.wait(300);
      yield* D.click('#view-1');
      pageOf(D).sel = '#view-1'; D.s.hover = null;
      yield* D.wait(400);
      yield* D.click('#btn-select-feedback');
      yield* open(D, 'rci', { v: {}, modal: false, sent: false, coinOpen: false, toast: null, sel: null });
      yield* D.note('#aside-rci', T('Feedback'), L('Aparece no menu enquanto o relatório está aberto.', 'It shows in the menu while the report is open.'), { n: 1, side: 'right' });
      yield* D.note('#log-create', L('Preparação', 'Preparation'), L('Data, hora e quem preparou o relatório.', 'Date, time and who prepared the report.'), { n: 2, side: 'below' });
      yield* D.note('#btn-preview', L('Aprovação', 'Approval'), L('Data, hora e quem aprovou. Aqui se vê e se baixa o relatório.', 'Date, time and who approved it. Here you see and download the report.'), { n: 3, side: 'below' });
      yield* D.note('#log-prescription', T('Prescription'), L('As ações recomendadas.', 'The recommended actions.'), { n: 4, side: 'below' });
      yield* D.note('#act-btn-schedule', TJ('Schedule'), L('Programa a manutenção no sistema do cliente.', 'Schedules the maintenance in the customer system.'), { n: 5, side: 'left' });
      yield* D.note('#act-btn-rci', TJ('Feedback'), L('O retorno técnico do relatório.', 'The technical feedback of the report.'), { n: 6, side: 'left' });
      yield* D.note('#rci-info', T('Asset Info'), L('O equipamento e o número do relatório.', 'The asset and the report number.'), { n: 7, side: 'left' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: dar o feedback', 'Example: give the feedback'),
    *run(D) {
      const p = pageOf(D), v = p.v;
      yield* D.wait(300);
      yield* D.click('#act-btn-rci');
      p.modal = true; D.s.hover = null;
      yield* D.wait(600);
      for (const [k, yes] of [['problem_found', true], ['other_defect', false], ['wrong_spec', false], ['other_action', false]]) {
        yield* D.click(`#${k}-${yes ? 'y' : 'n'}`); v[k] = yes; D.s.hover = null; yield* D.wait(200);
      }
      yield* D.note('#rq-problem_found', L('As perguntas', 'The questions'), L('Sim ou não: o defeito se confirmou, havia outros, o componente era outro, houve outras intervenções.', 'Yes or no: was the defect confirmed, were there others, was it another component, were there other interventions.'), { n: 1, side: 'below' });
      D.clearNotes();
      yield* D.revealIn('#modal-actions-content', '#rf-stars');
      yield* typeIn(D, '#downtime', '02:30', x => { v.downtime = x; });
      yield* typeIn(D, '#intervention_date', '14/12/2026', x => { v.idate = x; });
      yield* typeIn(D, '#intervention_time', '07:00', x => { v.itime = x; });
      yield* D.note('#rf-downtime', L('Parada e intervenção', 'Downtime and intervention'), L('Quanto tempo parou, a data e a hora da intervenção.', 'How long it stopped, the date and time of the intervention.'), { n: 2, side: 'right' });
      yield* D.click('#star-4'); v.stars = 4; D.s.hover = null;
      yield* D.note('#rf-stars', L('Avaliação', 'Rating'), L('De 1 a 5 estrelas.', 'From 1 to 5 stars.'), { n: 3, side: 'right' });
      D.clearNotes();
      yield* D.revealIn('#modal-actions-content', '#rf-note');
      yield* D.click('#cost-coin'); p.coinOpen = true; D.s.hover = null; yield* D.wait(400);
      yield* D.click('#coin-0'); p.coinOpen = false; v.coin = TJ('Brazilian real'); D.s.hover = null;
      yield* typeIn(D, '#cost-value', '12.500,00', x => { v.cost = x; });
      yield* D.note('#rf-cost', L('Custo evitado', 'Avoided cost'), L('A moeda e o valor que a ação planejada evitou.', 'The currency and the amount the planned action avoided.'), { n: 4, side: 'above' });
      yield* typeIn(D, '#rci-note', L('Rolamento trocado na parada programada.', 'Bearing replaced in the planned stop.'), x => { v.note = x; }, { cps: 22 });
      yield* D.note('#rf-note', TJ('Note'), L('Observações livres.', 'Free notes.'), { n: 5, side: 'above' });
      D.clearNotes();
      yield* D.click('#modal-save-actions');
      p.modal = false; p.sent = true; D.s.hover = null;
      yield* toastNote(D, p, 'ok', L('O feedback entra na linha do tempo.', 'The feedback joins the timeline.'));
      yield* D.reveal('#rci-btns');
      yield* D.note('#rci-btns', L('Aprovar o feedback', 'Approve the feedback'), L('Quem pode aprovar aprova, edita ou reprova o feedback.', 'Who can approve approves, edits or disapproves the feedback.'), { n: 6, side: 'above' });
      D.clearNotes();
    },
  },

  // ------------------------------------------------------------------------------- Questões Técnicas
  {
    title: () => L('Questões Técnicas: a tela', 'Technical Questions: the screen'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'planning', 1, 'technical-opinion-prioritization');
      yield* D.click('#sub-technical-opinion-prioritization', { ax: 0.35 });
      yield* open(D, 'tqList', { v: {} });
      yield* D.note('#li-zone', T('Filters'), L('Use os filtros ao lado para achar as questões.', 'Use the filters on the side to find the questions.'), { n: 1, side: 'right' });
      yield* D.note('#tq-0', L('As questões', 'The questions'), L('Uma por equipamento: data, local, criticidade e a nota.', 'One per asset: date, place, criticality and the note.'), { n: 2, side: 'below' });
      yield* D.note('#tq-edit-0', T('Edit'), L('Muda a nota e o anexo da questão.', 'Changes the note and the attachment of the question.'), { n: 3, side: 'left' });
      yield* D.note('#tq-act-0', T('Action'), L('Aprova ou reprova a questão, depois de revisada.', 'Approves or disapproves the question, after the review.'), { n: 4, side: 'left' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: editar uma questão técnica', 'Example: edit a technical question'),
    *run(D) {
      yield* D.wait(300);
      yield* D.click('#tq-edit-0');
      yield* open(D, 'tq', { v: {}, action: 'edit', modal: false, viewer: false, decided: false, toast: null });
      const p = pageOf(D), v = p.v;
      yield* D.note('#tq-info', T('Asset Info'), L('O equipamento da questão.', 'The asset of the question.'), { n: 1, side: 'left' });
      const base = TQS()[0][2];
      yield* typeIn(D, '#input-note', L(' Ruído some com a bomba em carga baixa.', ' The noise goes away at low load.'), x => { v.note = base + x; }, { cps: 22 });
      yield* D.note('#tq-note', T('Note'), L('O texto da questão.', 'The text of the question.'), { n: 2, side: 'below' });
      yield* D.click('#input-file'); v.file = true; D.s.hover = null; yield* D.wait(400);
      yield* D.note('#tq-file', T('Attachment'), L('Uma foto ou PDF que explique a questão.', 'A picture or PDF that explains the question.'), { n: 3, side: 'below' });
      yield* D.note('#save-technical-opinion', T('Save'), L('Grava as mudanças.', 'Saves the changes.'), { n: 4, side: 'left', kind: 'ok' });
      D.clearNotes();
      yield* D.click('#save-technical-opinion');
      yield* toastNote(D, p, 'ok', L('A questão foi atualizada.', 'The question was updated.'));
    },
  },
  {
    title: () => L('Exemplo: dar o parecer da questão', 'Example: give the opinion on the question'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'planning', 1, 'technical-opinion-prioritization');
      yield* D.click('#sub-technical-opinion-prioritization', { ax: 0.35 });
      yield* open(D, 'tqList', { v: {} });
      yield* D.click('#tq-act-0');
      yield* open(D, 'tq', { v: {}, action: 'action', modal: false, viewer: false, decided: false, toast: null });
      const p = pageOf(D), v = p.v;
      yield* D.click('#view-attachment');
      p.viewer = true; D.s.hover = null;
      yield* D.wait(500);
      yield* D.note('#tq-photo', T('View Attachment'), L('Veja a nota e o anexo antes de decidir.', 'See the note and the attachment before deciding.'), { n: 1, side: 'right' });
      D.clearNotes();
      yield* D.click('#viewer-close'); p.viewer = false; D.s.hover = null; yield* D.wait(300);
      yield* D.note('#tq-approve', T('Approve'), L('Valida a questão e pede o parecer.', 'Validates the question and asks for the opinion.'), { n: 2, side: 'below' });
      yield* D.note('#tq-disapprove', T('Disapprove'), L('Invalida a questão, com o motivo.', 'Invalidates the question, with the reason.'), { n: 3, side: 'below' });
      D.clearNotes();
      yield* D.click('#tq-approve');
      p.modal = true; D.s.hover = null;
      yield* D.wait(500);
      yield* typeIn(D, '#modal-input-decision-date', '15/12/2026', x => { v.adate = x; });
      yield* pickNative(D, 'modal-input-stage', 2);
      yield* typeIn(D, '#modal-input-note', L('Trocar o rolamento da bomba na próxima parada.', 'Replace the pump bearing in the next stop.'), x => { v.anote = x; }, { cps: 22 });
      yield* D.note('#tqm-stage', L('O parecer', 'The opinion'), L('A data, a etapa e o motivo da decisão. O anexo é opcional.', 'The date, the stage and the reason of the decision. The attachment is optional.'), { n: 4, side: 'right' });
      D.clearNotes();
      yield* D.click('#tqm-save');
      p.modal = false; p.decided = true; D.s.hover = null;
      yield* toastNote(D, p, 'ok', L('O parecer entra na questão.', 'The opinion joins the question.'));
      yield* D.note('#approval-data-page', L('Parecer', 'Opinion'), L('Quem decidiu, quando, a etapa e a nota.', 'Who decided, when, the stage and the note.'), { n: 5, side: 'below' });
      D.clearNotes();
    },
  },

  // ------------------------------------------------------------------------------- Relatório Geral
  {
    title: () => L('Relatório Geral', 'General Report'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'planning', 1, 'rgp');
      yield* D.click('#sub-rgp', { ax: 0.35 });
      yield* open(D, 'rgp', { v: {}, month: false, tech: 0, open: null, hi: null });
      const p = pageOf(D);
      yield* D.note('#rgp-history', T('History'), L('O período do relatório: datas de início e fim...', 'The period of the report: start and end dates...'), { n: 1, side: 'right' });
      yield* pickNative(D, 'select-month-rgp', 1);
      p.month = true; D.s.hover = null;
      yield* D.note('#rgp-month', T('Closed Month'), L('...ou um mês fechado.', '...or a closed month.'), { n: 2, side: 'right' });
      yield* D.note('#rgp-bars', TJ('Quantitative by Technique'), L('Os equipamentos de cada técnica por condição: normal, pendente, justificado ou intervenção.', 'The assets of each technique by condition: normal, pending, justified or intervention.'), { n: 3, side: 'below' });
      yield* D.note('#rgp-pie', T('Percent by Technique'), L('A técnica escolhida em porcentagem.', 'The chosen technique in percent.'), { n: 4, side: 'left' });
      yield* D.reveal('#table-rgp');
      yield* D.note('#rgp-t-0', T('Techniques'), L('A condição de cada técnica do equipamento, pela cor do ícone.', 'The condition of each technique of the asset, by the color of the icon.'), { n: 5, side: 'left' });
      yield* D.note('#rgp-btns', TJ('Export'), L('Baixa a tabela, todos os relatórios em PDF ou envia o relatório geral por e-mail.', 'Downloads the table, all the reports as PDF, or sends the general report by email.'), { n: 6, side: 'right' });
      D.clearNotes();
    },
  },
  // ------------------------------------------------------------------------------- Exportar Óleo
  {
    title: () => L('Exportar Óleo', 'Oil Export'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'planning', 1, 'exporter-export');
      yield* D.click('#sub-exporter-export', { ax: 0.35 });
      yield* open(D, 'oilExport', { v: {}, mode: 'daily', groups: [] });
      const p = pageOf(D), v = p.v;
      yield* D.note('#ox-type', L('Intervalo', 'Range'), L(`${B(T('Daily'))}: as amostras de um dia. ${B(T('Period'))}: entre duas datas.`, `${B(T('Daily'))}: the samples of one day. ${B(T('Period'))}: between two dates.`), { n: 1, side: 'right' });
      yield* D.click('#export-type-period'); p.mode = 'period'; D.s.hover = null; yield* D.wait(300);
      yield* typeIn(D, '#export-gt', '01/12/2026', x => { v.gt = x; });
      yield* typeIn(D, '#export-lt', '15/12/2026', x => { v.lt = x; });
      yield* D.note('#ox-dates', L('As datas', 'The dates'), L('O começo e o fim do período.', 'The start and end of the period.'), { n: 2, side: 'right' });
      yield* D.click('#grp-motor'); p.groups = ['motor']; D.s.hover = null; yield* D.wait(300);
      yield* D.note('#ox-groups', TJ('Asset Type'), L('Motor, compressor ou os dois.', 'Motor, compressor or both.'), { n: 3, side: 'right' });
      yield* D.note('#btn-export-data', T('Download Files'), L('Baixa os dados em .csv.', 'Downloads the data as .csv.'), { n: 4, side: 'right', kind: 'ok' });
      D.clearNotes();
      yield* D.click('#btn-export-data');
      yield* D.wait(400);
    },
  },
  // ------------------------------------------------------------------------------- DR History
  {
    title: () => L('Histórico RDP (DR History)', 'DR History'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'planning', 1, 'dr-history');
      yield* D.click('#sub-dr-history', { ax: 0.35 });
      yield* open(D, 'drHistory', { v: {}, hx: 0, sel: null });
      const p = pageOf(D);
      yield* D.note('#hf-site', T('Filters'), L('Planta, área, setor, conjunto, tipo, equipamento, técnicas, período e status.', 'Site, area, sector, machine, type, asset, techniques, period and status.'), { n: 1, side: 'below' });
      yield* D.note('#btn-clear-filter', T('Clear Filters'), L('Mostra todos os relatórios.', 'Shows all the reports.'), { n: 2, side: 'below' });
      yield* D.note('#dr-excel', TJ('Export'), L('Baixa a lista em planilha.', 'Downloads the list as a spreadsheet.'), { n: 3, side: 'right' });
      yield* D.reveal('#dr-history-table');
      yield* D.note('#dr-history-table', L('O histórico', 'The history'), L('Cada relatório: número, técnica de referência, defeitos, ordem de serviço, quem aprovou e quando.', 'Each report: number, reference technique, defects, work order, who approved and when.'), { n: 4, side: 'above', point: false });
      D.clearNotes();
      yield* D.tween(1400, k => { p.hx = k; });
      yield* D.note('#dr-view-0', TJ('View'), L('Na ponta direita: abre o relatório.', 'At the far right: opens the report.'), { n: 5, side: 'left' });
      D.clearNotes();
      yield* D.tween(800, k => { p.hx = 1 - k; });
    },
  },
];
