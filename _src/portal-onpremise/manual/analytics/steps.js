// The timeline of Analytics: where it is, the side menu, then each tool of the menu. One box per item; the examples say in their title what
// is being done.

function* openGrid(D, sel, grid, at) {
  yield* D.click(sel, at);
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
const slice = (chart, k) => `#${chart}-svg [data-slice="${k}"]`;
const evWith = (f, test) => EVENTS.findIndex(test || (e => e[f] > LIMIT[f]));

const STEPS = [
  // ------------------------------------------------------------------------------- Onde acessar
  {
    title: () => L('Onde está o Analytics', 'Where Analytics is'),
    *run(D) {
      yield* D.wait(900);
      yield* D.hover('#nav-analytics > .nav-link', { ax: 0.4 });
      yield* D.note('#nav-analytics > .nav-link', T('Analytics'), L('No menu de cima, o último item.', 'In the top menu, the last item.'), { n: 1, side: 'below' });
      D.clearNotes();
      yield* menuTo(D, 'analytics', 0, 'analytics-collected-analyzed');
      yield* D.click('#sub-analytics-collected-analyzed', { ax: 0.35 });
      yield* open(D, 'collected', { v: {}, link: null, per: null, grid: null, tip: null });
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
      yield* D.note('#aside-analytics-collected-analyzed', T('Collected vs. Analyzed'), L('O que foi coletado com coletor e o que já foi analisado.', 'What was collected with a collector and what was already analyzed.'), { n: 1, side: 'right' });
      yield* D.note('#aside-analytics-mte-junction-box', T('MTE Junction Box'), L('As coletas de MTE pedidas na caixa de ligação do motor.', 'The MTE collections requested at the junction box of the motor.'), { n: 2, side: 'right' });
      D.clearNotes();
    },
  },
  // ------------------------------------------------------------------------------- Coletado vs. Analisado
  {
    title: () => L('Coletado vs. Analisado: os filtros', 'Collected vs. Analyzed: the filters'),
    *run(D) {
      yield* D.wait(300);
      yield* D.note('#li-corp', T('Corporation'), L('Obrigatória.', 'Required.'), { n: 1, side: 'right', kind: 'warn' });
      yield* D.note('#li-sites', T('Site'), L('Uma ou mais plantas.', 'One or more sites.'), { n: 2, side: 'right' });
      yield* D.note('#li-period', L('Mês final', 'Last month'), L('O último mês mostrado.', 'The last month shown.'), { n: 3, side: 'right' });
      yield* D.note('#li-history', T('History'), L('Quantos meses para trás.', 'How many months back.'), { n: 4, side: 'right' });
      yield* D.note('#apply-user-filters', T('Search'), L('Carrega os gráficos com os filtros.', 'Loads the charts with the filters.'), { n: 5, side: 'right' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Coletado vs. Analisado: vínculos e coletas', 'Collected vs. Analyzed: links and collections'),
    *run(D) {
      yield* D.wait(300);
      yield* D.note('#chart-offline-service', TJ('Offline links / Subtechnique'), L('Quantos equipamentos têm coleta offline em cada técnica.', 'How many assets have offline collection in each technique.'), { n: 1, side: 'below', point: false });
      yield* D.note('#chart-collect', TJ('Collected vs. Analyzed'), L('A última coleta de cada equipamento e técnica, no mês em que foi feita.', 'The last collection of each asset and technique, in the month it was made.'), { n: 2, side: 'below', point: false });
      D.clearNotes();
      yield* D.note(bar('chart-collect', 'c0', 2), TJ('At Analysis'), L('Cinza: coletado, esperando a análise.', 'Gray: collected, waiting for the analysis.'), { n: 1, side: 'left', kind: 'warn' });
      yield* D.note(bar('chart-collect', 'a0', 2), TJ('Normal'), L('Verde: analisado, sem defeito.', 'Green: analyzed, no defect.'), { n: 2, side: 'left', kind: 'ok' });
      yield* D.note(bar('chart-collect', 'a1', 2), TJ('Follow-up'), L('Amarelo: analisado, em acompanhamento.', 'Yellow: analyzed, being watched.'), { n: 3, side: 'left' });
      yield* D.note(bar('chart-collect', 'a2', 2), TJ('Intervention'), L('Vermelho: analisado, precisa de manutenção.', 'Red: analyzed, it needs maintenance.'), { n: 4, side: 'left' });
      D.clearNotes();
      yield* D.note('#chart-collect-svg [data-pt="0-1"]', TJ('Total'), L('A linha azul soma as coletas do mês.', 'The blue line adds up the collections of the month.'), { n: 5, side: 'left' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Coletado vs. Analisado: as proporções', 'Collected vs. Analyzed: the shares'),
    *run(D) {
      yield* D.wait(300);
      yield* D.reveal('#chart-analyzed-share');
      yield* D.note('#chart-analyzed-share', TJ('Collected vs. Analyzed'), L('No centro: quantas coletas já foram analisadas, do total.', 'In the center: how many collections were already analyzed, out of the total.'), { n: 1, side: 'left', point: false });
      D.clearNotes();
      yield* D.reveal('#chart-report-approval');
      yield* D.note('#chart-report-approval', TJ('Intervention RDP approved vs. pending'), L('Os relatórios de intervenção: já aprovados e esperando aprovação.', 'The intervention reports: already approved and waiting for approval.'), { n: 2, side: 'left', point: false });
      D.clearNotes();
    },
  },
  {
    title: () => L('Coletado vs. Analisado: o tempo de cada etapa', 'Collected vs. Analyzed: the time of each stage'),
    *run(D) {
      const p = pageOf(D), i = EVENTS.findIndex(e => e.ap != null && e.an > 30 && e.up > 5);
      yield* D.wait(300);
      yield* D.reveal('#chart-collect-stage');
      yield* D.note('#chart-collect-stage', TJ('Collection stages'), L('Uma coluna por coleta. Quanto mais alta, mais demorou.', 'One column per collection. The taller, the longer it took.'), { n: 1, side: 'below', point: false });
      D.clearNotes();
      const seg = f => `#chart-collect-stage-svg [data-dot="${f}-${i}"]`;
      yield* D.note(seg('up'), TJ('Collection to upload'), L('Azul: da coleta até o envio ao portal.', 'Blue: from the collection to the upload to the portal.'), { n: 1, side: 'right' });
      yield* D.note(seg('an'), TJ('Upload to analysis'), L('Roxo: do envio até a análise.', 'Purple: from the upload to the analysis.'), { n: 2, side: 'right' });
      yield* D.note(seg('ap'), TJ('RDP to approval'), L('Verde: do relatório até a aprovação.', 'Green: from the report to the approval.'), { n: 3, side: 'right' });
      D.clearNotes();
      const dot = `#chart-collect-stage-svg [data-dot="an-${i}"]`;
      yield* D.hover(dot);
      p.tip = { sel: dot, i };
      yield* D.wait(400);
      yield* D.note('#ev-tip', L('Passe o mouse', 'Hover'), L('Mostra o equipamento e o tempo de cada etapa.', 'Shows the asset and the time of each stage.'), { n: 4, side: 'right', point: false });
      D.clearNotes();
      p.tip = null; D.s.hover = null;
      yield* D.wait(300);
    },
  },
  {
    title: () => L('Coletado vs. Analisado: a linha do tempo', 'Collected vs. Analyzed: the timeline'),
    *run(D) {
      const p = pageOf(D), late = evWith('an'), mk = (f, i) => `#chart-analytics-stage-times-svg [data-tl="${f}-${i}"]`, k = EVENTS.findIndex(e => e.ap != null && e.ap <= 24);
      yield* D.wait(300);
      yield* D.reveal('#chart-analytics-stage-times');
      yield* D.note('#chart-analytics-stage-times', TJ('Collection stages timeline'), L('Em que dia cada etapa foi feita.', 'On which day each stage was done.'), { n: 1, side: 'above', point: false });
      D.clearNotes();
      yield* D.note(mk('co', k), TJ('Collection'), L('Linha de baixo: a coleta.', 'Bottom line: the collection.'), { n: 1, side: 'right' });
      yield* D.note(mk('up', k), TJ('Upload'), L('Envio ao portal.', 'Upload to the portal.'), { n: 2, side: 'right' });
      yield* D.note(mk('an', k), TJ('Analysis'), L('Análise feita.', 'Analysis done.'), { n: 3, side: 'right' });
      yield* D.note(mk('ap', k), TJ('RDP approval'), L('Linha de cima: relatório aprovado.', 'Top line: report approved.'), { n: 4, side: 'right' });
      D.clearNotes();
      yield* D.hover(mk('an', late));
      p.tip = { sel: mk('an', late), i: late, limit: LIMIT.an };
      yield* D.wait(400);
      yield* D.note('#ev-tip', TJ('Alert limit'), L('Marca amarela: a etapa passou do limite. Envio 16 h, análise 3 dias, aprovação 1 dia.', 'Yellow mark: the stage went past the limit. Upload 16 h, analysis 3 days, approval 1 day.'), { n: 5, side: 'right', kind: 'warn', point: false });
      D.clearNotes();
      p.tip = null; D.s.hover = null;
      yield* D.scroll(0);
    },
  },
  {
    title: () => L('Exemplo: ver uma técnica em um mês', 'Example: see one technique in one month'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.note(bar('chart-offline-service', 'l0', 0), linkName('v').toUpperCase(), L('Clique na barra da técnica.', 'Click the bar of the technique.'), { n: 1, side: 'right' });
      D.clearNotes();
      yield* D.click(bar('chart-offline-service', 'l0', 0));
      p.link = 'v'; D.s.hover = null;
      yield* D.wait(600);
      yield* D.note(bar('chart-collect', 'a0', 2), '2026-12', L('Depois, na barra do mês.', 'Then the bar of the month.'), { n: 2, side: 'left' });
      D.clearNotes();
      yield* D.click(bar('chart-collect', 'a0', 2));
      p.per = '2026-12'; D.s.hover = null;
      yield* D.wait(600);
      yield* D.note('#filter-by', T('FILTERED BY: '), L('Aqui aparecem a técnica e o mês. Os gráficos de baixo seguem os dois.', 'The technique and the month show here. The charts below follow both.'), { n: 3, side: 'below', kind: 'ok' });
      D.clearNotes();
      yield* D.click(bar('chart-collect', 'a0', 2));
      p.per = null; D.s.hover = null;
      yield* D.wait(400);
      yield* D.click(bar('chart-offline-service', 'l0', 0));
      p.link = null; D.s.hover = null;
      yield* D.wait(500);
      yield* D.note('#filter-by', TJ('All').toUpperCase(), L('Clicar de novo nas mesmas barras tira os filtros.', 'Clicking the same bars again removes the filters.'), { n: 4, side: 'below' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: ver o que falta analisar', 'Example: see what is left to analyze'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.reveal('#chart-analyzed-share');
      yield* D.note(slice('chart-analyzed-share', 3), TJ('At Analysis'), L('Clique na fatia cinza.', 'Click the gray slice.'), { n: 1, side: 'left' });
      D.clearNotes();
      yield* openGrid(D, slice('chart-analyzed-share', 3), { type: 'status', value: 'pending' });
      yield* D.note('#grid-to-export', T('Overview'), L('As coletas daquela fatia, com a data de cada uma.', 'The collections of that slice, with the date of each one.'), { n: 2, side: 'above', point: false });
      D.clearNotes();
      yield* openPanel(D, 'collected-analyzed-grid-filters', 3, L('Clique para filtrar a tabela.', 'Click to filter the table.'));
      D.clearNotes();
      yield* D.reveal('#gf-status');
      yield* D.note('#gf-status', T('Analysis Status'), L('Já vem preenchido pela fatia clicada.', 'It comes filled in by the clicked slice.'), { n: 4, side: 'above' });
      yield* D.note('#btn-clear-filter', T('Clear Filters'), L('Mostra todas as coletas.', 'Shows all the collections.'), { n: 5, side: 'above' });
      D.clearNotes();
      yield* D.reveal('#acc-collected-analyzed-grid-filters');
      yield* D.click('#acc-collected-analyzed-grid-filters'); p.fo = false; D.s.hover = null;
      yield* D.wait(400);
      yield* D.note('#go-0', TJ('View'), L('Abre essa medida no Analisador.', 'Opens that measure in the Analyzer.'), { n: 6, side: 'left' });
      yield* D.note('#grid-excel', TJ('Export'), L('Baixa a tabela em planilha.', 'Downloads the table as a spreadsheet.'), { n: 7, side: 'right' });
      yield* closeGrid(D);
    },
  },
  {
    title: () => L('Exemplo: achar relatórios e etapas em atraso', 'Example: find delayed reports and stages'),
    *run(D) {
      const late = evWith('an');
      yield* D.wait(300);
      yield* D.reveal('#chart-report-approval');
      yield* D.note(slice('chart-report-approval', 1), TJ('Pending'), L('Os relatórios de intervenção sem aprovação.', 'The intervention reports not approved yet.'), { n: 1, side: 'left', kind: 'warn' });
      D.clearNotes();
      yield* openGrid(D, slice('chart-report-approval', 1), { type: 'approval', value: 'pending' });
      yield* D.note('#grid-to-export', TJ('Report approval'), L('Com a data e o número de cada relatório.', 'With the date and the number of each report.'), { n: 2, side: 'above', point: false });
      yield* closeGrid(D);
      const mk = `#chart-analytics-stage-times-svg [data-tl="an-${late}"]`;
      yield* D.note(mk, TJ('Analysis'), L('Clique em uma marca da etapa.', 'Click a mark of the stage.'), { n: 3, side: 'right' });
      D.clearNotes();
      yield* openGrid(D, mk, { type: 'stage', value: 'an' });
      yield* D.note('#grid-to-export thead th:nth-child(10)', TJ('Upload to analysis'), L('O tempo de cada etapa. Clique no título para ordenar.', 'The time of each stage. Click the title to sort.'), { n: 4, side: 'above' });
      yield* closeGrid(D);
      yield* D.scroll(0);
    },
  },
  // ------------------------------------------------------------------------------- Caixa de Ligação MTE
  {
    title: () => L('Caixa de Ligação MTE: a tela', 'MTE Junction Box: the screen'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'analytics', 0, 'analytics-mte-junction-box');
      yield* D.click('#sub-analytics-mte-junction-box', { ax: 0.35 });
      yield* open(D, 'junction', { v: {}, grid: null });
      yield* D.note('#li-history', T('Filters'), L('Os mesmos da tela anterior: corporação, planta, mês final e histórico.', 'The same as the previous screen: corporation, site, last month and history.'), { n: 1, side: 'right' });
      yield* D.note('#chart-mte-junction-box', TJ('MTE Junction Box'), L('Os motores com coleta pedida na caixa de ligação, mês a mês.', 'The motors with a collection requested at the junction box, month by month.'), { n: 2, side: 'below', point: false });
      D.clearNotes();
      const c = 'chart-mte-junction-box';
      yield* D.note(bar(c, 'collected0', 5), TJ('Collected'), L('Azul: a coleta pedida foi feita.', 'Blue: the requested collection was made.'), { n: 1, side: 'left', kind: 'ok' });
      yield* D.note(bar(c, 'pending0', 5), TJ('Pending'), L('Cinza: pedida e ainda não feita.', 'Gray: requested and not made yet.'), { n: 2, side: 'left', kind: 'warn' });
      yield* D.note(bar(c, 'justified0', 5), TJ('Justified'), L('Roxo: não foi feita, com o motivo informado.', 'Purple: it was not made, with the reason given.'), { n: 3, side: 'left' });
      yield* D.note(`#${c}-svg [data-pt="0-3"]`, TJ('Percent (%)'), L('As linhas mostram a porcentagem de coletados e de justificados.', 'The lines show the percentage of collected and justified.'), { n: 4, side: 'left' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: ver as coletas pendentes do mês', 'Example: see the pending collections of the month'),
    *run(D) {
      const p = pageOf(D), th = k => `#grid-to-export thead th:nth-child(${k})`;
      yield* D.wait(300);
      yield* D.note(bar('chart-mte-junction-box', 'pending0', 5), TJ('Pending'), L('Clique na barra do mês.', 'Click the bar of the month.'), { n: 1, side: 'left' });
      D.clearNotes();
      yield* openGrid(D, bar('chart-mte-junction-box', 'pending0', 5), { per: '2026-12', st: 'pending' });
      yield* D.note('#grid-to-export tbody tr', T('Overview'), L('Os motores daquela barra.', 'The motors of that bar.'), { n: 2, side: 'below', point: false });
      yield* D.note(th(9), TJ('MTE request'), L('Pedida na coleta com o MTE. Ao lado, a data.', 'Requested during the collection with the MTE. Next to it, the date.'), { n: 3, side: 'above' });
      yield* D.note(th(11), TJ('Analyst request'), L('Pedida por quem analisou. Ao lado, a data.', 'Requested by whoever analyzed it. Next to it, the date.'), { n: 4, side: 'above' });
      yield* D.note('#go-0', TJ('View'), L('Abre o motor no Analisador.', 'Opens the motor in the Analyzer.'), { n: 5, side: 'left' });
      D.clearNotes();
      yield* openPanel(D, 'mte-grid-filters', 6, L('Área, setor, conjunto, tipo, equipamento, mês e status.', 'Area, sector, machine, type, asset, month and status.'));
      D.clearNotes();
      yield* D.reveal('#acc-mte-grid-filters');
      yield* D.click('#acc-mte-grid-filters'); p.fo = false; D.s.hover = null;
      yield* D.wait(400);
      yield* D.note('#grid-excel', TJ('Export'), L('Baixa a tabela em planilha.', 'Downloads the table as a spreadsheet.'), { n: 7, side: 'right' });
      D.clearNotes();
      yield* D.click('#grid-excel');
      yield* downloaded(D, 'report_2026-12.xlsx', L('A planilha tem as linhas da tabela.', 'The spreadsheet has the rows of the table.'));
      yield* closeGrid(D);
    },
  },
];
