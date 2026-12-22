// The timeline of Planning: where it is, the side menu, then each tool of the menu. One box per item; the examples say in their title what
// is being done.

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
      yield* D.note('#aside-report-treemap', 'Treemap', L('A planta, com a cor da situação de cada equipamento.', 'The site, with the color of the status of each asset.'), { n: 1, side: 'right' });
      yield* D.note('#aside-report-panoramic', T('Panoramic'), L('Os equipamentos sobre uma foto da planta.', 'The assets on a picture of the site.'), { n: 2, side: 'right' });
      yield* D.note('#aside-report-priorization', T('Prioritization'), L('Os relatórios aprovados, do mais urgente ao menos urgente.', 'The approved reports, from the most to the least urgent.'), { n: 3, side: 'right' });
      yield* D.note('#aside-technical-opinion-prioritization', T('Technical Questions'), L('As dúvidas técnicas sobre os equipamentos.', 'The technical questions about the assets.'), { n: 4, side: 'right' });
      yield* D.note('#aside-rgp', T('General Report'), L('A condição de todos os equipamentos no mês.', 'The condition of all the assets in the month.'), { n: 5, side: 'right' });
      yield* D.note('#aside-dr-history', T('DR History'), L('Todos os relatórios, abertos e fechados.', 'All the reports, open and closed.'), { n: 6, side: 'right' });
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
      D.clearNotes();
      yield* D.reveal('#grid-monitor');
      yield* D.note('#grid-monitor tbody tr', L('A tabela', 'The table'), L('Os mesmos equipamentos, com o número do relatório e o status.', 'The same assets, with the report number and the status.'), { n: 5, side: 'above', point: false });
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
      yield* D.note('#btn-select-feedback', T('Feedback'), L('Abre o relatório para programar a manutenção e dar o retorno. Só aparece se houver relatório.', 'Opens the report to schedule the maintenance and give the feedback. It shows only if there is a report.'), { n: 2, side: 'left' });
      yield* D.note('#btn-select-technical-question', T('Technical Question'), L('Abre uma questão técnica do equipamento.', 'Opens a technical question about the asset.'), { n: 3, side: 'left' });
      yield* D.note('#btn-select-analyzer', T('Analyzer'), L('As medidas e os dados técnicos do equipamento.', 'The measures and the technical data of the asset.'), { n: 4, side: 'left' });
      D.clearNotes();
      pageOf(D).sel = null; D.s.hover = null;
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
      yield* D.note('#pano-back', 'Back', L('Volta ao nível de cima.', 'Goes back one level.'), { n: 4, side: 'right' });
      D.clearNotes();
      yield* D.click('#pano-back');
      p.level = 'site'; p.hoverBtn = null; D.s.hover = null;
      yield* D.wait(500);
      yield* D.hover('#pano-img'); p.hoverBtn = 'pano-img';
      yield* D.note('#pano-img', L('Trocar a foto', 'Change the picture'), L('Escolha no computador a foto deste nível.', 'Choose on the computer the picture of this level.'), { n: 5, side: 'left' });
      D.clearNotes();
      p.hoverBtn = null; D.s.hover = null;
      yield* D.note('#aside-tree', T('Tree'), L('Também leva ao nível: clique na área, no setor ou no conjunto.', 'Also takes you to the level: click the area, the sector or the machine.'), { n: 6, side: 'right', point: false });
      D.clearNotes();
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
      yield* D.note('#pano-pins', 'Save', L('Grava as posições.', 'Saves the positions.'), { n: 3, side: 'left', kind: 'ok' });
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
      yield* D.note('#li-priorization_status', T('Filters'), L('Ao lado: planta, período, situação do relatório, área, setor e rota lógica.', 'On the side: site, period, status of the report, area, sector and logical route.'), { n: 1, side: 'right' });
      yield* D.note('#status-bars', TJ('Priority (%) / Reports'), L('Os relatórios aprovados por prioridade.', 'The approved reports by priority.'), { n: 2, side: 'below' });
      yield* D.note('#action-time-bars', TJ('Time to Action (Weeks) / Reports'), L('Quanto tempo falta para agir.', 'How much time is left to act.'), { n: 3, side: 'below' });
      yield* D.note('#category-groups-bars', TJ('Failure Group Classification'), L('Os defeitos por grupo. Clicar numa barra filtra os cartões.', 'The defects by group. Clicking a bar filters the cards.'), { n: 4, side: 'below' });
      yield* D.reveal('#cards-list');
      yield* D.note('#card-0', L('Os relatórios aprovados', 'The approved reports'), L('Um cartão por relatório: número, equipamento, defeitos, tempo restante e ordem de serviço.', 'One card per report: number, asset, defects, time left and work order.'), { n: 5, side: 'above' });
      yield* D.note('#time-0', T('Time Left'), L('Em vermelho: prazo vencido.', 'In red: the deadline has passed.'), { n: 6, side: 'above', kind: 'warn' });
      D.clearNotes();
      yield* D.click('#view-0');
      pageOf(D).sel = '#view-0'; D.s.hover = null;
      yield* D.wait(500);
      yield* D.reveal('#btn-select-analyzer');
      yield* D.note('#btn-select-feedback', T('View'), L('Feedback, questão técnica ou analisador do relatório.', 'Feedback, technical question or analyzer of the report.'), { n: 7, side: 'left' });
      D.clearNotes();
      pageOf(D).sel = null; D.s.hover = null;
      yield* D.wait(300);
    },
  },
  {
    title: () => L('Exemplo: ver só a criticidade A', 'Example: see only criticality A'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.reveal('#acc-priorization-main-filters');
      yield* openPanel(D, 'priorization-main-filters', 1, L('Clique para abrir os filtros dos cartões.', 'Click to open the filters of the cards.'));
      D.clearNotes();
      yield* D.reveal('#pf-row');
      yield* D.note('#pf-row', L('Os campos', 'The fields'), L('Cada campo aceita mais de uma opção.', 'Each field takes more than one option.'), { n: 2, side: 'above', point: false });
      D.clearNotes();
      yield* pickS2(D, p, 'pf-sel-criticality', 'pfc', 0, () => { p.crit = 'A'; });
      yield* D.note('#pf-criticality', TJ('Criticality'), L('Escolha A. O filtro vale na hora.', 'Choose A. The filter applies at once.'), { n: 3, side: 'above' });
      D.clearNotes();
      yield* D.reveal('#cards-list');
      yield* D.note('#cards-list', L('O resultado', 'The result'), L('Só os relatórios dos equipamentos de criticidade A. Os gráficos também mudam.', 'Only the reports of the assets of criticality A. The charts change too.'), { n: 4, side: 'above', kind: 'ok', point: false });
      D.clearNotes();
      yield* D.reveal('#pf-criticality');
      yield* D.click('#pf-criticality .select2-selection__choice__remove');
      p.crit = null; D.s.hover = null;
      yield* D.wait(500);
      yield* D.click('#acc-priorization-main-filters');
      p.fo = false; D.s.hover = null;
      yield* D.wait(400);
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
      yield* open(D, 'rci', { v: {}, modal: false, sent: false, sched: false, coinOpen: false });
      yield* D.note('#aside-rci', T('Feedback'), L('Aparece no menu enquanto o relatório está aberto.', 'It shows in the menu while the report is open.'), { n: 1, side: 'right' });
      yield* D.note('#log-create', L('Preparação', 'Preparation'), L('Data, hora e quem preparou o relatório.', 'Date, time and who prepared the report.'), { n: 2, side: 'below' });
      yield* D.note('#btn-preview', L('Aprovação', 'Approval'), L('Data, hora e quem aprovou. Aqui se vê e se baixa o relatório.', 'Date, time and who approved it. Here you see and download the report.'), { n: 3, side: 'below' });
      yield* D.note('#log-prescription', T('Prescription'), L('As ações recomendadas.', 'The recommended actions.'), { n: 4, side: 'below' });
      yield* D.note('#act-btn-schedule', TJ('Schedule'), L('Registra a ordem de serviço da manutenção.', 'Records the work order of the maintenance.'), { n: 5, side: 'left' });
      yield* D.note('#act-btn-rci', TJ('Feedback'), L('O retorno técnico do relatório.', 'The technical feedback of the report.'), { n: 6, side: 'left' });
      yield* D.note('#act-btn-archive', TJ('Archive'), L('Tira o relatório da lista sem dar o feedback. Pede o motivo.', 'Takes the report off the list without the feedback. It asks for the reason.'), { n: 7, side: 'left', kind: 'warn' });
      yield* D.note('#rci-info', T('Asset Info'), L('O equipamento e o número do relatório.', 'The asset and the report number.'), { n: 8, side: 'left' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: programar a manutenção', 'Example: schedule the maintenance'),
    *run(D) {
      const p = pageOf(D), v = p.v;
      yield* D.wait(300);
      yield* D.click('#act-btn-schedule');
      p.smodal = true; D.s.hover = null;
      yield* D.wait(600);
      yield* D.note('#sf-fl', TJ('Functional Location'), L('Vem do cadastro do equipamento.', 'Comes from the registration of the asset.'), { n: 1, side: 'right' });
      yield* typeIn(D, '#external_os', '100022', x => { v.os = x; });
      yield* D.note('#sf-os', TJ('External WO'), L('O número da ordem de serviço. É obrigatório e aceita só números.', 'The number of the work order. It is required and takes only digits.'), { n: 2, side: 'right' });
      yield* typeIn(D, '#schedule_date', '14/12/2026', x => { v.sdate = x; });
      yield* D.note('#sf-date', TJ('Schedule date'), L('O dia da manutenção.', 'The day of the maintenance.'), { n: 3, side: 'right' });
      yield* typeIn(D, '#schedule_reason', L('Parada programada da linha.', 'Planned stop of the line.'), x => { v.sreason = x; }, { cps: 22 });
      yield* D.note('#sf-reason', TJ('Schedule reason'), L('Por que nesse dia. É opcional.', 'Why on that day. It is optional.'), { n: 4, side: 'right' });
      D.clearNotes();
      yield* D.click('#modal-save-actions');
      p.smodal = false; p.sched = true; D.s.hover = null;
      yield* D.wait(600);
      yield* D.reveal('#log-scheduled');
      yield* D.note('#log-scheduled', TJ('Scheduled'), L('A programação entra na linha do tempo, e o equipamento fica Programado no Treemap.', 'The schedule joins the timeline, and the asset becomes Scheduled on the Treemap.'), { n: 5, side: 'above', kind: 'ok', point: false });
      D.clearNotes();
      yield* D.scroll(0);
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
      yield* typeIn(D, '#intervention_time', '02:00', x => { v.itime = x; });
      yield* D.note('#rf-downtime', L('Parada e intervenção', 'Downtime and intervention'), L('Quanto tempo parou, a data e a duração da intervenção.', 'How long it stopped, the date and time of the intervention.'), { n: 2, side: 'right' });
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
      yield* D.wait(600);
      yield* D.reveal('#rci-btns');
      yield* D.note('#rci-btns', L('O feedback foi salvo', 'The feedback is saved'), L('Entra na linha do tempo e o relatório fecha. Falta aprovar, editar ou reprovar.', 'It joins the timeline and the report closes. What is left is to approve, edit or disapprove it.'), { n: 6, side: 'above', kind: 'ok' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: aprovar o feedback', 'Example: approve the feedback'),
    *run(D) {
      const p = pageOf(D), v = p.v;
      yield* D.wait(300);
      yield* D.reveal('#rci-btns');
      yield* D.click('#btn-approve-rci');
      p.okmodal = true; D.s.hover = null;
      yield* D.wait(600);
      yield* typeIn(D, '#modal-input-note', L('Manutenção conferida.', 'Maintenance checked.'), x => { v.oknote = x; }, { cps: 22 });
      yield* D.note('#ok-note', TJ('Note'), L('A observação é obrigatória.', 'The note is required.'), { n: 1, side: 'below' });
      yield* D.note('#ok-file', TJ('Attachment'), L('Uma foto ou um PDF. É opcional.', 'A picture or a PDF. It is optional.'), { n: 2, side: 'below' });
      D.clearNotes();
      yield* D.click('#modal-save-actions');
      p.okmodal = false; p.okd = true; D.s.hover = null;
      yield* D.wait(600);
      yield* D.reveal('#log-feedback-approved');
      yield* D.note('#log-feedback-approved', L('Aprovado', 'Approved'), L('A aprovação também entra na linha do tempo.', 'The approval joins the timeline too.'), { n: 3, side: 'above', kind: 'ok', point: false });
      D.clearNotes();
      yield* D.scroll(0);
      yield* D.note('#act-btn-bulletin', TJ('Bulletin'), L('Aparece depois da aprovação, para anexar o boletim da manutenção.', 'It shows after the approval, to attach the bulletin of the maintenance.'), { n: 4, side: 'left' });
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
      yield* D.note('#li-approval', T('Filters'), L('Ao lado: planta, período, área, setor, rota e a situação da questão.', 'On the side: site, period, area, sector, route and the status of the question.'), { n: 1, side: 'right' });
      yield* D.note('#tq-0', L('As questões', 'The questions'), L('Uma por equipamento: data, local, criticidade e a nota.', 'One per asset: date, place, criticality and the note.'), { n: 2, side: 'below' });
      yield* D.note('#tq-edit-0', T('Edit'), L('Muda a nota e o anexo da questão.', 'Changes the note and the attachment of the question.'), { n: 3, side: 'left' });
      yield* D.note('#tq-act-0', T('Action'), L('Aprova ou reprova a questão, depois de revisada.', 'Approves or disapproves the question, after the review.'), { n: 4, side: 'left' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: abrir uma questão técnica', 'Example: open a technical question'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'planning', 0, 'report-treemap');
      yield* D.click('#sub-report-treemap', { ax: 0.35 });
      yield* open(D, 'treemap', { v: {}, sel: null });
      yield* D.reveal('#act-1');
      yield* D.click('#act-1');
      pageOf(D).sel = 1; D.s.hover = null;
      yield* D.wait(500);
      yield* D.reveal('#btn-select-technical-question');
      yield* D.note('#btn-select-technical-question', T('Technical Question'), L('A questão nasce nas ações do equipamento: Treemap, Panorâmica ou Priorização.', 'The question starts in the actions of the asset: Treemap, Panoramic or Prioritization.'), { n: 1, side: 'left' });
      D.clearNotes();
      yield* D.click('#btn-select-technical-question');
      yield* open(D, 'tq', { v: {}, action: 'create', modal: false, viewer: false, decided: false, toast: null });
      const p = pageOf(D), v = p.v;
      yield* typeIn(D, '#input-date', '15/12/2026', x => { v.date = x; });
      yield* D.note('#question-date-container', T('Question Date'), L('O dia em que o problema foi visto.', 'The day the problem was seen.'), { n: 2, side: 'below' });
      yield* typeIn(D, '#input-note', TQ_NEW(), x => { v.note = x; }, { cps: 22 });
      yield* D.note('#tq-note', T('Note'), L('Conte o que acontece. A data e a nota são obrigatórias.', 'Tell what is going on. The date and the note are required.'), { n: 3, side: 'below' });
      yield* D.note('#tq-file', T('Attachment'), L('Uma foto ou PDF. É opcional.', 'A picture or PDF. It is optional.'), { n: 4, side: 'below' });
      D.clearNotes();
      yield* D.click('#save-technical-opinion');
      yield* toastNote(D, p, 'ok', L('A questão foi criada. O portal volta para a lista.', 'The question was created. The portal goes back to the list.'));
      yield* open(D, 'tqList', { v: {}, added: true });
      yield* D.note('#tq-1', L('Na lista', 'In the list'), L('A questão nova espera a revisão.', 'The new question waits for the review.'), { n: 5, side: 'below', kind: 'ok' });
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
      yield* open(D, 'tqList', { v: {}, added: true });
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
      yield* pickNative(D, 'modal-input-stage', 2);
      yield* typeIn(D, '#modal-input-note', L('Trocar o rolamento da bomba na próxima parada.', 'Replace the pump bearing in the next stop.'), x => { v.anote = x; }, { cps: 22 });
      yield* D.note('#tqm-top', L('Data e etapa', 'Date and stage'), L('O dia da decisão e em que etapa a questão fica.', 'The day of the decision and the stage the question is in.'), { n: 4, side: 'below' });
      yield* D.note('#tqm-note', T('Note'), L('O parecer. Para reprovar, é obrigatório.', 'The opinion. To disapprove, it is required.'), { n: 5, side: 'below' });
      yield* D.click('#tqm-pick'); v.afile = true; D.s.hover = null; yield* D.wait(400);
      yield* D.note('#tqm-file', T('Attachment'), L('Para aprovar, anexe uma foto ou um PDF.', 'To approve, attach a picture or a PDF.'), { n: 6, side: 'above', kind: 'warn' });
      D.clearNotes();
      yield* D.click('#tqm-save');
      p.modal = false; p.decided = true; D.s.hover = null;
      yield* toastNote(D, p, 'ok', L('O parecer entra na questão.', 'The opinion joins the question.'));
      yield* D.note('#approval-data-page', L('Parecer', 'Opinion'), L('Quem decidiu, quando, a etapa e a nota.', 'Who decided, when, the stage and the note.'), { n: 7, side: 'below' });
      D.clearNotes();
    },
  },

  // ------------------------------------------------------------------------------- Relatório Geral
  {
    title: () => L('Relatório Geral: a tela', 'General Report: the screen'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'planning', 1, 'rgp');
      yield* D.click('#sub-rgp', { ax: 0.35 });
      yield* open(D, 'rgp', { v: { 'select-month-rgp': 0 }, tech: 0, open: null, hi: null, pdf: null, mail: null });
      const p = pageOf(D);
      yield* D.note('#rgp-month', T('Closed Month'), L('A tela abre no mês atual. Escolha aqui outro mês.', 'The screen opens on the current month. Choose another month here.'), { n: 1, side: 'right' });
      yield* pickNative(D, 'select-month-rgp', 1);
      D.s.hover = null;
      yield* D.note('#rgp-history', T('History'), L('Ou veja um período: preencha o início e depois o fim.', 'Or see a period: fill in the start and then the end.'), { n: 2, side: 'right' });
      yield* D.note('#rgp-bars', TJ('Quantitative by Technique'), L('Os equipamentos de cada técnica por condição: normal, pendente, justificado ou intervenção.', 'The assets of each technique by condition: normal, pending, justified or intervention.'), { n: 3, side: 'below' });
      yield* D.note('#rgp-pie', T('Percent by Technique'), L('A técnica escolhida em porcentagem.', 'The chosen technique in percent.'), { n: 4, side: 'left' });
      D.clearNotes();
      yield* D.reveal('#table-rgp');
      yield* D.note('#rgp-t-0', T('Techniques'), L('A condição de cada técnica do equipamento, pela cor do ícone.', 'The condition of each technique of the asset, by the color of the icon.'), { n: 5, side: 'left' });
      yield* D.note('#rgp-excel', TJ('Export'), L('Baixa a tabela em planilha.', 'Downloads the table as a spreadsheet.'), { n: 6, side: 'below' });
      yield* D.note('#rgp-pdf', TJ('All Reports (PDF)'), L('Os relatórios do mês em PDF.', 'The reports of the month as PDF.'), { n: 7, side: 'below' });
      yield* D.note('#rgp-mail', TJ('Send RGP by Email'), L('O relatório geral de uma técnica, por e-mail.', 'The general report of one technique, by email.'), { n: 8, side: 'below' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: receber os relatórios do mês em PDF', 'Example: get the reports of the month as PDF'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.reveal('#rgp-btns');
      yield* D.note('#rgp-pdf', TJ('All Reports (PDF)'), L('Precisa de um mês fechado. Com um período, o portal não abre a janela.', 'It needs a closed month. With a period, the portal does not open the window.'), { n: 1, side: 'below', kind: 'warn' });
      D.clearNotes();
      yield* D.click('#rgp-pdf');
      p.pdf = {}; D.s.hover = null;
      yield* D.wait(600);
      yield* D.click('#sw-has-cover label'); p.pdf.cover = true; D.s.hover = null; yield* D.wait(300);
      yield* D.note('#sw-has-cover', T('Includes front and back cover'), L('Põe a capa e a contracapa no arquivo.', 'Adds the front and back cover to the file.'), { n: 2, side: 'below' });
      yield* D.note('#sw-all-reports', T('All reports'), L('Ligado, leva todos os relatórios do mês.', 'On, it takes all the reports of the month.'), { n: 3, side: 'below' });
      yield* D.click('#sw-pdf-int label'); p.pdf.int = true; D.s.hover = null; yield* D.wait(300);
      yield* D.note('#pg-int', T('Select specific reports'), L('Ou marque só os que quiser, por técnica e tipo.', 'Or mark only the ones you want, by technique and type.'), { n: 4, side: 'right' });
      D.clearNotes();
      yield* D.click('#btn-export-pdf-confirm');
      p.pdf.done = true; D.s.hover = null;
      yield* D.wait(500);
      yield* D.note('#rgp-done', L('Chega por e-mail', 'It comes by email'), L('O portal manda o arquivo para o e-mail do seu usuário em 5 a 10 minutos.', 'The portal sends the file to the email of your user in 5 to 10 minutes.'), { n: 5, side: 'right', kind: 'ok' });
      D.clearNotes();
      p.pdf = null;
      yield* D.wait(400);
    },
  },
  {
    title: () => L('Exemplo: enviar o relatório geral por e-mail', 'Example: send the general report by email'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.reveal('#rgp-btns');
      yield* D.click('#rgp-mail');
      p.mail = { tab: 'off', tech: null }; D.s.hover = null;
      yield* D.wait(600);
      yield* D.note('#rgp-tabs', 'Offline / Online', L('Coleta com coletor (offline) ou com sensores (online).', 'Collected with a collector (offline) or with sensors (online).'), { n: 1, side: 'right' });
      yield* D.click('#sw-mt-0 label'); p.mail.tech = 0; D.s.hover = null; yield* D.wait(400);
      yield* D.note('#rgp-techs', T('Select Technique'), L('Uma técnica por envio.', 'One technique for each email.'), { n: 2, side: 'right' });
      yield* D.note('#btn-send-rgp-email-confirm', TJ('Send'), L('Envia o relatório do mês escolhido na tela.', 'Sends the report of the month chosen on the screen.'), { n: 3, side: 'right' });
      D.clearNotes();
      yield* D.click('#btn-send-rgp-email-confirm');
      p.mail.done = true; D.s.hover = null;
      yield* D.wait(500);
      yield* D.note('#rgp-done', L('Enviado', 'Sent'), L('Chega no e-mail do seu usuário em 5 a 10 minutos.', 'It gets to the email of your user in 5 to 10 minutes.'), { n: 4, side: 'right', kind: 'ok' });
      D.clearNotes();
      p.mail = null;
      yield* D.wait(400);
    },
  },
  // ------------------------------------------------------------------------------- DR History
  {
    title: () => L('Histórico RDP: a tela', 'DR History: the screen'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'planning', 1, 'dr-history');
      yield* D.click('#sub-dr-history', { ax: 0.35 });
      yield* open(D, 'drHistory', { v: {}, hx: 0 });
      const p = pageOf(D);
      yield* D.note('#li-approval_date', T('Filters'), L('Ao lado: uma ou mais plantas e o período da aprovação.', 'On the side: one or more sites and the period of the approval.'), { n: 1, side: 'right' });
      yield* D.note('#dr-history-table', L('Os relatórios', 'The reports'), L('Um por linha: número, equipamento, técnica, defeitos, ordem de serviço e status.', 'One per row: number, asset, technique, defects, work order and status.'), { n: 2, side: 'below', point: false });
      D.clearNotes();
      yield* D.tween(1400, k => { p.hx = k; });
      yield* D.note('#dr-act-0', TJ('Recommended actions'), L('Passe o mouse para ler as ações.', 'Hover to read the actions.'), { n: 3, side: 'below' });
      yield* D.note('#dr-view-0', TJ('View'), L('Abre o relatório na tela de Feedback.', 'Opens the report on the Feedback screen.'), { n: 4, side: 'left' });
      D.clearNotes();
      yield* D.tween(800, k => { p.hx = 1 - k; });
    },
  },
  {
    title: () => L('Histórico RDP: filtrar e baixar', 'DR History: filter and download'),
    *run(D) {
      yield* D.wait(300);
      yield* openPanel(D, 'history-filters', 1, L('Clique para abrir os filtros da tabela.', 'Click to open the filters of the table.'));
      D.clearNotes();
      yield* D.note('#hf-site', L('Os campos', 'The fields'), L('Planta, área, setor, conjunto, tipo, equipamento, técnica, período e status.', 'Site, area, sector, machine, type, asset, technique, period and status.'), { n: 2, side: 'below' });
      yield* D.note('#btn-clear-filter', T('Clear Filters'), L('Mostra de novo todos os relatórios.', 'Shows all the reports again.'), { n: 3, side: 'below' });
      yield* D.reveal('#dr-excel');
      yield* D.note('#dr-excel', TJ('Export'), L('Baixa a lista em planilha, com mais colunas: categoria, atraso, quem criou e quem aprovou.', 'Downloads the list as a spreadsheet, with more columns: category, delay, who created and who approved.'), { n: 4, side: 'right' });
      D.clearNotes();
    },
  },
];
