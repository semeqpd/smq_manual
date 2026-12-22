// The timeline of Results: where it is, the side menu, then each tool of the menu. One box per item; the examples say in their title what is
// being done.

// opens the window of a chart from one of its bars, and closes it
function* openGrid(D, bar, grid) {
  yield* D.click(bar);
  pageOf(D).grid = grid; pageOf(D).fo = false; D.s.hover = null;
  yield* D.wait(700);
}
function* closeGrid(D) {
  D.clearNotes();
  yield* D.click('#grid-close');
  pageOf(D).grid = null; pageOf(D).fo = false; D.s.hover = null;
  yield* D.wait(500);
}
const bar = (chart, k, i) => `#${chart}-svg [data-bar="${k}-${i}"]`;

const STEPS = [
  // ------------------------------------------------------------------------------- Onde acessar
  {
    title: () => L('Onde estão os Resultados', 'Where Results are'),
    *run(D) {
      yield* D.wait(900);
      yield* D.hover('#nav-results > .nav-link', { ax: 0.4 });
      yield* D.note('#nav-results > .nav-link', T('Results'), L(`No menu de cima. Abre no ${B('Resumo')}.`, `In the top menu. It opens on the ${B('Summary')}.`), { n: 1, side: 'below' });
      D.clearNotes();
      yield* moduleHome(D, 'results', 'summary', { v: {}, months: 1, hist: 0, svc: null, view: 'asset', grid: null });
      yield* D.note('#navbarMenu', L('Menu de cima', 'Top menu'), L('Os módulos do portal.', 'The modules of the portal.'), { n: 1, side: 'below', point: false });
      yield* D.note('#aside-menu-toggle', L('Menu lateral', 'Side menu'), L('Muda conforme o módulo escolhido em cima.', 'It changes with the module chosen above.'), { n: 2, side: 'right' });
      yield* D.note('#chart-collect', L('Área de trabalho', 'Work area'), L('Os gráficos da ferramenta escolhida.', 'The charts of the chosen tool.'), { n: 3, side: 'below', point: false });
      D.clearNotes();
    },
  },
  {
    title: () => L('O menu lateral', 'The side menu'),
    *run(D) {
      yield* D.wait(300);
      yield* D.note('#aside-results-summary', T('Summary'), L('Coletas, relatórios e defeitos, mês a mês.', 'Measures, reports and defects, month by month.'), { n: 1, side: 'right' });
      yield* D.note('#aside-results-icm', 'ICM', L('O acerto das análises, conforme os feedbacks.', 'How accurate the analyses are, according to the feedbacks.'), { n: 2, side: 'right' });
      yield* D.note('#aside-results-recurrence', T('Recurrences'), L('Equipamentos justificados com a coleta atrasada.', 'Justified assets with the measure overdue.'), { n: 3, side: 'right' });
      D.clearNotes();
    },
  },
  // ------------------------------------------------------------------------------- Resumo
  {
    title: () => L('Resumo: os filtros', 'Summary: the filters'),
    *run(D) {
      yield* D.wait(300);
      yield* D.note('#li-sites', T('Site'), L('Uma ou mais plantas. Acima: zona, segmento e corporação.', 'One or more sites. Above: zone, segment and corporation.'), { n: 1, side: 'right' });
      yield* D.note('#li-area', L('Área e setor', 'Area and sector'), L('Limitam os gráficos a uma parte da planta.', 'Limit the charts to a part of the site.'), { n: 2, side: 'right' });
      yield* D.note('#li-logical_route', L('Rota lógica', 'Logical route'), L('Só os equipamentos de uma rota.', 'Only the assets of a route.'), { n: 3, side: 'right' });
      yield* D.note('#li-extended_period', L('Mês final', 'Last month'), L('O último mês mostrado nos gráficos.', 'The last month shown in the charts.'), { n: 4, side: 'right' });
      yield* D.note('#li-history', T('History'), L('Quantos meses para trás, a partir do mês final.', 'How many months back, from the last month.'), { n: 5, side: 'right' });
      yield* D.note('#li-device_type', L('Tipo de dispositivo', 'Device type'), L('Online, offline ou os dois.', 'Online, offline or both.'), { n: 6, side: 'right' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: ver os últimos 6 meses', 'Example: see the last 6 months'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.reveal('#li-history');
      yield* pickS2(D, p, 'filter_history', 'history', 3, k => { p.hist = k; });
      yield* D.note('#li-history', T('Last 6 Months'), L('Escolha o período.', 'Choose the period.'), { n: 1, side: 'right' });
      yield* D.reveal('#apply-user-filters');
      yield* D.note('#apply-user-filters', T('Search'), L('Os gráficos só mudam depois de buscar.', 'The charts change only after the search.'), { n: 2, side: 'right', kind: 'warn' });
      D.clearNotes();
      yield* D.click('#apply-user-filters');
      D.s.loading = true; D.s.hover = null;
      yield* D.wait(700);
      D.s.loading = false; p.months = 6;
      yield* D.wait(400);
      yield* D.note('#chart-collect', L('Mês a mês', 'Month by month'), L('Agora cada gráfico mostra os seis meses.', 'Now each chart shows the six months.'), { n: 3, side: 'below', kind: 'ok', point: false });
      D.clearNotes();
    },
  },
  {
    title: () => L('Resumo: técnicas e medições', 'Summary: techniques and measures'),
    *run(D) {
      yield* D.wait(300);
      yield* D.note('#chart-service', TJ('Total assets / Technique'), L('Quantos equipamentos têm cada técnica.', 'How many assets have each technique.'), { n: 1, side: 'below', point: false });
      yield* D.note('#chart-collect', TJ('Measurement Status'), L('Os ensaios de cada mês, por situação.', 'The tests of each month, by status.'), { n: 2, side: 'below', point: false });
      D.clearNotes();
      yield* D.note(bar('chart-collect', 'collected0', 5), TJ('Collected'), L('Azul: medido no mês.', 'Blue: measured in the month.'), { n: 1, side: 'left' });
      yield* D.note(bar('chart-collect', 'pending0', 5), TJ('Not Measured'), L('Cinza: ainda sem medição.', 'Gray: not measured yet.'), { n: 2, side: 'left', kind: 'warn' });
      yield* D.note(bar('chart-collect', 'justified0', 5), TJ('Justified'), L('Roxo: não medido, com o motivo informado.', 'Purple: not measured, with the reason given.'), { n: 3, side: 'left' });
      yield* D.note('#chart-collect-svg [data-pt="1-4"]', TJ('Percent (%)'), L('As linhas mostram a porcentagem de coletados e de justificados.', 'The lines show the percentage of collected and justified.'), { n: 4, side: 'left' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Resumo: relatórios e justificativas', 'Summary: reports and justifications'),
    *run(D) {
      yield* D.wait(300);
      yield* D.reveal('#chart-report');
      yield* D.note('#chart-report', TJ('Diagnosis'), L('Os relatórios aprovados em cada mês. O total fica em cima da barra.', 'The reports approved in each month. The total is over the bar.'), { n: 1, side: 'above', point: false });
      D.clearNotes();
      yield* D.note(bar('chart-report', 'r0', 5), TJ('Pending'), L('Cinza: esperando a manutenção.', 'Gray: waiting for the maintenance.'), { n: 1, side: 'left', kind: 'warn' });
      yield* D.note(bar('chart-report', 'r1', 5), TJ('Scheduled'), L('Laranja: já tem ordem de serviço.', 'Orange: it already has a work order.'), { n: 2, side: 'left' });
      yield* D.note(bar('chart-report', 'r2', 3), TJ('Closed'), L('Verde: manutenção feita e feedback dado.', 'Green: maintenance done and feedback given.'), { n: 3, side: 'left', kind: 'ok' });
      D.clearNotes();
      yield* D.note('#chart-justifications', TJ('Justified'), L('Os motivos de não medir. Cada cor é uma justificativa.', 'The reasons for not measuring. Each color is a justification.'), { n: 4, side: 'above', point: false });
      D.clearNotes();
    },
  },
  {
    title: () => L('Resumo: defeitos e taxa de falha', 'Summary: defects and failure rate'),
    *run(D) {
      yield* D.wait(300);
      yield* D.reveal('#chart-failures');
      yield* D.note('#chart-failures', TJ('Index of Defect'), L('Os defeitos dos relatórios, por grupo.', 'The defects of the reports, by group.'), { n: 1, side: 'above', point: false });
      yield* D.note('#chart-recurrence', TJ('Failure Rate'), L('Os relatórios do mês e a porcentagem de equipamentos com relatório.', 'The reports of the month and the percentage of assets with a report.'), { n: 2, side: 'above', point: false });
      D.clearNotes();
      yield* D.note(bar('chart-recurrence', 'q2', 5), TJ('Reports'), L('Amarelo: primeiro relatório do equipamento.', 'Yellow: first report of the asset.'), { n: 1, side: 'left' });
      yield* D.note(bar('chart-recurrence', 'q1', 5), 'R1-R2', L('Laranja: o relatório se repetiu uma ou duas vezes.', 'Orange: the report was repeated once or twice.'), { n: 2, side: 'left' });
      yield* D.note(bar('chart-recurrence', 'q0', 5), 'R3+', L('Vermelho: repetiu três vezes ou mais. Olhe primeiro.', 'Red: repeated three times or more. Look at it first.'), { n: 3, side: 'left', kind: 'warn' });
      D.clearNotes();
      yield* D.scroll(0);
    },
  },
  {
    title: () => L('Exemplo: ver só uma técnica', 'Example: see only one technique'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.note(bar('chart-service', 's0', 0), techName('v'), L('Clique na barra da técnica.', 'Click the bar of the technique.'), { n: 1, side: 'right' });
      D.clearNotes();
      yield* D.click(bar('chart-service', 's0', 0));
      p.svc = 'v'; D.s.hover = null;
      yield* D.wait(600);
      yield* D.note('#filter-by', T('FILTERED BY: '), L('Aqui fica a técnica escolhida. Os outros gráficos mostram só ela.', 'The chosen technique is shown here. The other charts show only it.'), { n: 2, side: 'below', kind: 'ok' });
      D.clearNotes();
      yield* D.click(bar('chart-service', 's0', 0));
      p.svc = null; D.s.hover = null;
      yield* D.wait(500);
      yield* D.note('#filter-by', TJ('All').toUpperCase(), L('Clique de novo na mesma barra para voltar a todas.', 'Click the same bar again to go back to all of them.'), { n: 3, side: 'below' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Resumo: a técnica elétrica', 'Summary: the electrical technique'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.click(bar('chart-service', 's0', 2));
      p.svc = 'e'; D.s.hover = null;
      yield* D.wait(600);
      yield* D.note('#chart-collect-view', TJ('Asset'), L('Só na técnica elétrica: conta cada equipamento uma vez.', 'Only in the electrical technique: it counts each asset once.'), { n: 1, side: 'right' });
      D.clearNotes();
      yield* D.click('#chart-collect-view');
      p.view = 'subservice'; D.s.hover = null;
      yield* D.wait(500);
      yield* D.note('#chart-collect', TJ('Subtechnique'), L('Separa o ensaio estático do dinâmico.', 'Separates the static test from the dynamic one.'), { n: 2, side: 'below', point: false });
      D.clearNotes();
      yield* D.click(bar('chart-service', 's0', 2));
      p.svc = null; p.view = 'asset'; D.s.hover = null;
      yield* D.wait(500);
    },
  },
  {
    title: () => L('Exemplo: ver o que não foi medido no mês', 'Example: see what was not measured in the month'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.note(bar('chart-collect', 'pending0', 5), TJ('Not Measured'), L('Clique na barra do mês.', 'Click the bar of the month.'), { n: 1, side: 'left' });
      D.clearNotes();
      yield* openGrid(D, bar('chart-collect', 'pending0', 5), { type: 'collect', st: 'pending', per: '2026-12' });
      yield* D.note('#grid-to-export', T('Overview'), L('Os equipamentos daquela barra, com a técnica e o status.', 'The assets of that bar, with the technique and the status.'), { n: 2, side: 'above', point: false });
      D.clearNotes();
      yield* openPanel(D, 'summary-filters', 3, L('Clique para filtrar a tabela.', 'Click to filter the table.'));
      D.clearNotes();
      yield* D.reveal('#gf-status');
      yield* D.note('#gf-status', T('Status'), L('O status e o mês já vêm preenchidos pela barra clicada.', 'The status and the month come filled in by the clicked bar.'), { n: 4, side: 'above' });
      yield* D.note('#btn-clear-filter', T('Clear Filters'), L('Mostra todos os status e meses.', 'Shows all the status and months.'), { n: 5, side: 'above' });
      D.clearNotes();
      yield* D.reveal('#acc-summary-filters');
      yield* D.click('#acc-summary-filters'); p.fo = false; D.s.hover = null;
      yield* D.wait(400);
      yield* D.note('#go-0', TJ('View'), L('Abre o equipamento no Analisador.', 'Opens the asset in the Analyzer.'), { n: 6, side: 'left' });
      yield* D.note('#grid-excel', TJ('Export'), L('Baixa a tabela em planilha.', 'Downloads the table as a spreadsheet.'), { n: 7, side: 'right' });
      yield* closeGrid(D);
    },
  },
  {
    title: () => L('Exemplo: abrir um relatório pendente', 'Example: open a pending report'),
    *run(D) {
      yield* D.wait(300);
      yield* D.reveal('#chart-report');
      yield* D.note(bar('chart-report', 'r0', 5), TJ('Pending'), L('Clique na parte cinza da barra.', 'Click the gray part of the bar.'), { n: 1, side: 'left' });
      D.clearNotes();
      yield* openGrid(D, bar('chart-report', 'r0', 5), { type: 'report', st: 'pending', per: '2026-12' });
      yield* D.note('#grid-to-export thead th:nth-child(11)', L('Os relatórios', 'The reports'), L('Com número, ordem de serviço, tempo de ação e datas.', 'With number, work order, action time and dates.'), { n: 2, side: 'above' });
      yield* D.note('#go-0', TJ('Feedback'), L('Abre o relatório na tela de Feedback, no Planejamento.', 'Opens the report on the Feedback screen, in Planning.'), { n: 3, side: 'left' });
      yield* closeGrid(D);
      yield* D.reveal('#chart-recurrence');
      yield* D.note(bar('chart-recurrence', 'q0', 5), L('Os outros gráficos', 'The other charts'), L('Toda barra abre a mesma janela, com os itens dela.', 'Every bar opens the same window, with its items.'), { n: 4, side: 'left' });
      D.clearNotes();
      yield* openGrid(D, bar('chart-recurrence', 'q0', 5), { type: 'rec', st: 'R3+', per: '2026-12' });
      yield* D.note('#grid-to-export', TJ('Recurrence'), L('Aqui, os equipamentos com três repetições ou mais.', 'Here, the assets with three repetitions or more.'), { n: 5, side: 'above', point: false });
      yield* closeGrid(D);
      yield* D.scroll(0);
    },
  },
  // ------------------------------------------------------------------------------- ICM
  {
    title: () => L('ICM: a tela', 'ICM: the screen'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'results', 0, 'results-icm');
      yield* D.click('#sub-results-icm', { ax: 0.35 });
      yield* open(D, 'icm', { v: {}, grid: null });
      yield* D.note('#li-history', T('Filters'), L('Ao lado: planta, mês final, histórico, dispositivo e rota lógica.', 'On the side: site, last month, history, device and logical route.'), { n: 1, side: 'right' });
      yield* D.note('#chart-history-icm', TJ('ICM - History'), L('O ICM de cada mês.', 'The ICM of each month.'), { n: 2, side: 'below', point: false });
      yield* D.note('#chart-current-icm', L('ICM médio', 'Average ICM'), L('A média do período.', 'The average of the period.'), { n: 3, side: 'left', point: false });
      D.clearNotes();
      yield* D.note('#chart-feedback', 'Feedbacks', L('As respostas dos feedbacks, por condição do equipamento.', 'The answers of the feedbacks, by condition of the asset.'), { n: 4, side: 'right', point: false });
      yield* D.note('#chart-tech-opinion', TJ('Questions'), L('Quantos feedbacks e questões técnicas há em cada resposta.', 'How many feedbacks and technical questions there are in each answer.'), { n: 5, side: 'above', point: false });
      D.clearNotes();
      yield* D.reveal('#chart-prescription');
      yield* D.note('#chart-prescription', TJ('Prescriptions'), L('As prescrições feitas no mês.', 'The prescriptions made in the month.'), { n: 6, side: 'above', point: false });
      yield* D.note('#chart-bulletin', TJ('Bulletins'), L('Os boletins feitos no mês.', 'The bulletins made in the month.'), { n: 7, side: 'above', point: false });
      D.clearNotes();
      yield* D.scroll(0);
    },
  },
  {
    title: () => L('ICM: como ler', 'ICM: how to read it'),
    *run(D) {
      const st = k => `#chart-current-icm-svg [data-step="${k}"]`;
      yield* D.wait(300);
      yield* D.note(st(2), L('Verde', 'Green'), L('De 99% a 100%.', 'From 99% to 100%.'), { n: 1, side: 'left', kind: 'ok' });
      yield* D.note(st(1), L('Amarelo', 'Yellow'), L('De 98% a 99%.', 'From 98% to 99%.'), { n: 2, side: 'left' });
      yield* D.note(st(0), L('Vermelho', 'Red'), L('Abaixo de 98%.', 'Below 98%.'), { n: 3, side: 'left', kind: 'warn' });
      D.clearNotes();
      yield* D.note('#chart-history-icm-svg [data-pt="0-0"]', L('Por que cai', 'Why it drops'), L('Começa em 100% e cai quando um feedback aprovado aponta erro na análise.', 'It starts at 100% and drops when an approved feedback points to an error in the analysis.'), { n: 4, side: 'right', kind: 'warn' });
      yield* D.note('#chart-history-icm-svg [data-pt="0-2"]', '100%', L('Nenhum erro apontado no mês.', 'No error pointed out in the month.'), { n: 5, side: 'below', kind: 'ok' });
      D.clearNotes();
    },
  },
  {
    title: () => L('ICM: as respostas', 'ICM: the answers'),
    *run(D) {
      const q = k => bar('chart-tech-opinion', `q${k}`, k);
      yield* D.wait(300);
      yield* D.reveal('#chart-tech-opinion');
      yield* D.note(q(0), T('Success'), L('O defeito existia e era o indicado.', 'The defect existed and was the one reported.'), { n: 1, side: 'right', kind: 'ok' });
      yield* D.note(q(1), T('Virtual Failure'), L('A manutenção não achou problema.', 'The maintenance found no problem.'), { n: 2, side: 'right' });
      yield* D.note(q(2), T('Imprecision'), L('Havia problema, mas diferente do indicado.', 'There was a problem, but different from the reported one.'), { n: 3, side: 'right' });
      yield* D.note(q(4), T('Feedback Pending'), L('Feedback enviado, esperando aprovação.', 'Feedback sent, waiting for approval.'), { n: 4, side: 'left' });
      yield* D.note(q(5), T('Q. Pending'), L('Questão técnica esperando aprovação.', 'Technical question waiting for approval.'), { n: 5, side: 'left' });
      D.clearNotes();
      yield* D.note('#chart-tech-opinion', T('Corrective'), L('Questão técnica aprovada: a falha não tinha sido apontada. É a que mais baixa o ICM.', 'Approved technical question: the failure had not been pointed out. It lowers the ICM the most.'), { n: 6, side: 'above', kind: 'warn', point: false });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: ver os casos de imprecisão', 'Example: see the cases of imprecision'),
    *run(D) {
      yield* D.wait(300);
      yield* D.reveal('#chart-tech-opinion');
      yield* D.note(bar('chart-tech-opinion', 'q2', 2), T('Imprecision'), L('Clique na barra.', 'Click the bar.'), { n: 1, side: 'right' });
      D.clearNotes();
      yield* openGrid(D, bar('chart-tech-opinion', 'q2', 2), { type: 'question', key: 'imprecision' });
      yield* D.note('#grid-filters', T('Filters'), L('Nesta janela os filtros ficam sempre abertos.', 'In this window the filters are always open.'), { n: 2, side: 'below', point: false });
      yield* D.note('#go-0', TJ('Action'), L('Abre o feedback ou a questão técnica do equipamento.', 'Opens the feedback or the technical question of the asset.'), { n: 3, side: 'left' });
      yield* closeGrid(D);
      yield* D.note('#chart-feedback-svg [data-sun="0-1"]', 'Feedbacks', L('A fatia de fora abre a mesma lista.', 'The outer slice opens the same list.'), { n: 4, side: 'right' });
      D.clearNotes();
    },
  },
  {
    title: () => L('ICM: prescrições e boletins', 'ICM: prescriptions and bulletins'),
    *run(D) {
      yield* D.wait(300);
      yield* D.reveal('#chart-prescription');
      yield* D.note(bar('chart-prescription', 'b0', 3), TJ('Prescriptions'), L('A barra: quantas foram feitas.', 'The bar: how many were made.'), { n: 1, side: 'left' });
      yield* D.note('#chart-prescription-svg [data-pt="0-3"]', TJ('Approved RDPs'), L('A linha azul: os relatórios aprovados, para comparar.', 'The blue line: the approved reports, to compare.'), { n: 2, side: 'right' });
      D.clearNotes();
      yield* openGrid(D, bar('chart-bulletin', 'b0', 5), { type: 'bull', per: '2026-12' });
      yield* D.note('#grid-to-export', TJ('Bulletins'), L('Clicar na barra lista os equipamentos do mês.', 'Clicking the bar lists the assets of the month.'), { n: 3, side: 'above', point: false });
      yield* D.note('#go-0', 'Feedback', L('Abre o relatório.', 'Opens the report.'), { n: 4, side: 'left' });
      yield* closeGrid(D);
      yield* D.scroll(0);
    },
  },
  // ------------------------------------------------------------------------------- Recorrências
  {
    title: () => L('Recorrências: a tela', 'Recurrences: the screen'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'results', 1, 'results-recurrence');
      yield* D.click('#sub-results-recurrence', { ax: 0.35 });
      yield* open(D, 'recurrences', { v: {}, hist: null, tech: null });
      const col = k => `#recurrence-table thead th:nth-child(${k})`;
      yield* D.note('#recurrence-table tbody tr', T('Recurrences'), L('Equipamentos justificados cuja coleta passou do prazo. Só coleta offline.', 'Justified assets whose measure is past the deadline. Only offline collection.'), { n: 1, side: 'below', point: false });
      D.clearNotes();
      yield* D.note(col(8), TJ('Cadence'), L('De quantos em quantos dias se deve medir.', 'Every how many days it must be measured.'), { n: 2, side: 'below' });
      yield* D.note(col(9), TJ('Overdue'), L('Dias de atraso.', 'Days overdue.'), { n: 3, side: 'below', kind: 'warn' });
      yield* D.note(col(10), TJ('Last Collect'), L('A data da última medição.', 'The date of the last measure.'), { n: 4, side: 'below' });
      yield* D.note('#hist-0', TJ('History'), L('O que houve no equipamento no último ano.', 'What happened to the asset in the last year.'), { n: 5, side: 'left' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: ver o histórico de um equipamento', 'Example: see the history of an asset'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.click('#hist-0');
      p.hist = 0; D.s.hover = null;
      yield* D.wait(700);
      yield* D.note('#rec-hist tbody', T('History'), L('Um registro por linha, do mais novo ao mais antigo.', 'One record per row, from the newest to the oldest.'), { n: 1, side: 'right', point: false });
      D.clearNotes();
      yield* D.note('#rh-0 .badge', TJ('Justified'), L('Não foi medido. Ao lado, a data e o motivo.', 'It was not measured. Next to it, the date and the reason.'), { n: 2, side: 'left' });
      yield* D.note('#rh-3 .badge', TJ('Collected'), L('Foi medido nesta data.', 'It was measured on this date.'), { n: 3, side: 'left' });
      yield* D.note('#rh-go-3', T('Action'), L('Abre a medida no Analisador.', 'Opens the measure in the Analyzer.'), { n: 4, side: 'right' });
      yield* D.note('#rh-4 .badge', T('Report'), L('Teve relatório. O ícone da linha abre o relatório.', 'It had a report. The icon of the row opens the report.'), { n: 5, side: 'left' });
      D.clearNotes();
      yield* D.click('#rec-close');
      p.hist = null; D.s.hover = null;
      yield* D.wait(500);
    },
  },
  {
    title: () => L('Exemplo: filtrar por técnica e baixar a lista', 'Example: filter by technique and download the list'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* openPanel(D, 'recurrence-filters', 1, L('Clique para abrir os filtros da tabela.', 'Click to open the filters of the table.'));
      D.clearNotes();
      yield* D.note('#rf-row', L('Os campos', 'The fields'), L('Cada campo aceita mais de uma opção.', 'Each field takes more than one option.'), { n: 2, side: 'below', point: false });
      D.clearNotes();
      yield* pickS2(D, p, 'rf-sel-service', 'rfs', REC_TECHS().indexOf(techName('v')), k => { p.tech = REC_TECHS()[k]; });
      yield* D.note('#rf-service', T('Technique'), L('A tabela muda na hora.', 'The table changes at once.'), { n: 3, side: 'above', kind: 'ok' });
      yield* D.note('#btn-clear-filter', T('Clear Filters'), L('Mostra de novo a lista toda.', 'Shows the whole list again.'), { n: 4, side: 'below' });
      yield* D.reveal('#rec-excel');
      yield* D.note('#rec-excel', TJ('Export'), L('Baixa a lista em planilha.', 'Downloads the list as a spreadsheet.'), { n: 5, side: 'right' });
      D.clearNotes();
      yield* D.click('#rec-excel');
      yield* downloaded(D, `${L('Recorrência', 'Recurrence')} - 2026-12-14.xlsx`, L('A planilha tem as linhas da tabela.', 'The spreadsheet has the rows of the table.'));
    },
  },
];
