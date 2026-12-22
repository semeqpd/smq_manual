// The timeline of Analyze, in the order of the menu of the OnPremise portal. One box per item;
// the examples say in their title what is being done.

const AZ_STATE = () => ({ point: 0, tlHover: null, added: [], opt: false, modal: null, choice: null, toast: null, harm: false, menuClosed: false, filtersClosed: false, searchText: '', found: false });
// the options panel: open it and click one of its buttons (the window key)
function* optOpen(D, btn, key) {
  const p = pageOf(D);
  if (!p.opt) {
    yield* D.click('#dfSettingsShow');
    p.opt = true; D.s.hover = null;
    yield* D.wait(400);
  }
  yield* D.click(btn);
  p.modal = key; D.s.hover = null;
  if (key === 'fce') p.opt = false;                 // the FCE closes the panel
  yield* D.wait(600);
}
// close a window and the panel
// the panel is over the windows: Options (O) hides it
function* optHide(D) {
  const p = pageOf(D);
  if (!p.opt) return;
  yield* D.click('#dfSettingsShow');
  p.opt = false; D.s.hover = null;
  yield* D.wait(400);
}
// (the panel is over the windows: close it first)
function* optClose(D, sel) {
  const p = pageOf(D);
  if (p.opt) {
    yield* D.click('#dfSettingsShow');
    p.opt = false; D.s.hover = null;
    yield* D.wait(400);
  }
  yield* D.click(`${sel} .close`);
  p.modal = null; D.s.hover = null;
  yield* D.wait(400);
}
const PRIO_STATE = () => ({ menuClosed: false, filtersClosed: false, dashClosed: false, cfOpen: false, treeOpen: false, tip: null });
const PENDING_STATE = () => ({ v: {}, open: null, hi: null, menuClosed: false, filtersClosed: false, menu: null, tip: null, prev: null, mode: null, approve: false, isCase: false, comment: '', done: [], toast: null });
const RESULTS_STATE = () => ({ menuClosed: true, filtersClosed: false, menu: null, tip: null });
const STATUS = () => ({ v: { history: 5, device_type: 2, pre_analysis: 0, level: 0 }, open: null, hi: null, zoom: null, tmHover: null, search: '', searchGo: '', modebar: null, techOpen: false });

// a filter of the aside: open it and choose option k
function* pickFilter(D, key, k) {
  const p = pageOf(D);
  yield* pickS2(D, p, `filter_${key}`, key, k, () => { p.v[key] = k; }, { hi: p.v[key] });
}

// Search: the page loads again with the filters
function* search(D) {
  const p = pageOf(D);
  yield* D.click('#apply-user-filters');
  D.s.loading = true;
  yield* D.wait(600);
  D.s.loading = false; p.zoom = null; p.tmHover = null;
  yield* D.wait(500);
}

const STEPS = [
  // ------------------------------------------------------------------------------- Onde acessar
  {
    title: () => L('Onde está a Análise', 'Where Analyze is'),
    *run(D) {
      yield* D.wait(900);
      yield* D.hover('#nav-analyze > .nav-link', { ax: 0.4 });
      yield* D.note('#nav-analyze > .nav-link', T('Analyze'), L(`Clique em ${B(T('Analyze'))}, no menu de cima. Abre o ${B(T('Treemap'))}.`, `Click ${B(T('Analyze'))} in the top menu. The ${B(T('Treemap'))} opens.`), { n: 1, side: 'below' });
      D.clearNotes();
      yield* moduleHome(D, 'analyze', 'status', STATUS());
      yield* D.note('#dropdown-service', T('Technique'), L(`A técnica da análise. Aqui, ${B(TECH())}.`, `The technique of the analysis. Here, ${B(TECH())}.`), { n: 1, side: 'left' });
      D.clearNotes();
      yield* D.click('#dropdown-service');
      pageOf(D).techOpen = true; D.s.hover = null;
      yield* D.wait(500);
      yield* D.note('#tech-menu', L('As técnicas', 'The techniques'), L('Troque a técnica aqui: o Treemap, o Analisador e as listas mudam junto.', 'Change the technique here: the Treemap, the Analyzer and the lists change with it.'), { n: 1, side: 'left' });
      D.clearNotes();
      yield* D.click('#dropdown-service');
      pageOf(D).techOpen = false; D.s.hover = null;
      yield* D.wait(400);
      yield* D.note('#aside-group-inputs', T('Inputs'), L(`${B(T('Treemap'))}: a visão da planta, com indicadores e a lista.`, `${B(T('Treemap'))}: the view of the plant, with indicators and the list.`), { n: 2 });
      if (pageOf(D).menuClosed) {
        yield* D.click('#aside-menu-toggle');
        pageOf(D).menuClosed = false; D.s.hover = null;
        yield* D.wait(500);
      }
      yield* D.note('#aside-pre-prioritization', T('Prioritization'), L('O que analisar primeiro, pela pré-análise da IA.', 'What to analyze first, by the AI pre-analysis.'), { n: 3 });
      yield* D.note('#aside-analyzer', T('Analyzer'), L('Os gráficos de cada ponto, para analisar e abrir relatórios.', 'The charts of each point, to analyze and open reports.'), { n: 4 });
      yield* D.note('#aside-management-batch-status-asset', T('Status Asset'), L('Muda o status de vários equipamentos de uma vez, com uma justificativa.', 'Changes the status of several assets at once, with a justification.'), { n: 5 });
      yield* D.note('#aside-report-pending', T('Reports'), L('Os relatórios abertos, para aprovar.', 'The open reports, to approve.'), { n: 6 });
      yield* D.note('#aside-assignment', T('Assignment'), L('Os equipamentos a analisar de cada analista.', 'The assets each analyst has to analyze.'), { n: 7 });
      yield* D.note('#aside-group-outputs', T('Outputs'), L(`${B(T('Results'))}: os relatórios aprovados.`, `${B(T('Results'))}: the approved reports.`), { n: 8 });
      yield* D.note('#li-site', L('A planta', 'The plant'), L('Em qualquer tela, escolha a corporação e a planta.', 'On any screen, choose the corporation and the plant.'), { n: 9, kind: 'warn' });
      D.clearNotes();
      yield* D.wait(300);
    },
  },

  // ------------------------------------------------------------------------------- Treemap
  {
    title: () => L('Treemap: os filtros', 'Treemap: the filters'),
    *run(D) {
      yield* D.wait(300);
      yield* D.note('#aside-menu-toggle', T('Menu'), L('Clique para recolher o menu e ver os filtros.', 'Click to fold the menu and see the filters.'), { n: 1 });
      D.clearNotes();
      yield* D.click('#aside-menu-toggle');
      pageOf(D).menuClosed = true; D.s.hover = null;
      yield* D.wait(500);
      yield* D.note('#li-history', L('Período', 'Period'), L('De 1 hora a 24 meses.', 'From 1 hour to 24 months.'), { n: 2 });
      yield* D.note('#li-device_type', L('Equipamentos', 'Assets'), L(`${B(T('Online'))}, ${B(T('Offline'))} ou ${B(T('Both'))}.`, `${B(T('Online'))}, ${B(T('Offline'))} or ${B(T('Both'))}.`), { n: 3 });
      yield* D.note('#li-pre_analysis', L('Cores', 'Colors'), L(`O status do equipamento, a pré-análise da IA (${B(T('AI Pre Analysis'))}) ou o ${B(T('Follow-up'))}.`, `The asset status, the AI pre-analysis (${B(T('AI Pre Analysis'))}) or the ${B(T('Follow-up'))}.`), { n: 4 });
      yield* D.note('#apply-user-filters', T('Search'), L('Aplica os filtros.', 'Applies the filters.'), { n: 5 });
      yield* D.note('#li-level', L('Níveis', 'Levels'), L('De 2 a 5 níveis no treemap.', 'From 2 to 5 levels in the treemap.'), { n: 6 });
      D.clearNotes();
    },
  },
  {
    title: () => L('Treemap: os indicadores', 'Treemap: the indicators'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.note('#chart-status', TJ('Assets'), L('Quantos estão em alarme, alerta, normal ou parados. Clique numa barra para filtrar a lista.', 'How many are in alarm, alert, normal or stopped. Click a bar to filter the list.'), { n: 1 });
      yield* D.note('#chart-status-device', TJ('Devices'), L('Sensores com bateria baixa, sinal baixo ou parados.', 'Sensors with low battery, low signal or stopped.'), { n: 2 });
      yield* D.hover('#chart-status', { ax: 0.9, ay: 0.08 });
      p.modebar = 'status';
      yield* D.wait(300);
      yield* D.note('#modebar-status', L('Baixar a imagem', 'Download the picture'), L('No canto de cima do gráfico.', 'At the top corner of the chart.'), { n: 3 });
      p.modebar = null; D.s.hover = null; D.clearNotes();
      yield* D.note('#treemap-svg', T('Treemap'), L('A planta por nível. A cor é o status da última medida.', 'The plant by level. The color is the status of the last measure.'), { n: 4, ax: 0.5, ay: 0.5 });
      yield* D.note('#btn-tm-full', L('Tela cheia', 'Fullscreen'), L('O treemap e os indicadores ocupam a tela toda.', 'The treemap and the indicators take the whole screen.'), { n: 5, side: 'left' });
      D.clearNotes();
      yield* D.click('#btn-tm-full');
      p.full = true; D.s.hover = null;
      yield* D.wait(700);
      yield* D.note('#btn-tm-side', L('Indicadores', 'Indicators'), L('Esconde ou mostra os indicadores ao lado.', 'Hides or shows the indicators on the side.'), { n: 6, side: 'right' });
      yield* D.note('#btn-tm-reload', L('Atualizar sozinho', 'Auto reload'), L('Atualiza de tempos em tempos. Clique no tempo para mudar.', 'Reloads from time to time. Click the time to change it.'), { n: 7, side: 'left' });
      D.clearNotes();
      yield* D.click('#btn-tm-full');
      p.full = false; D.s.hover = null;
      yield* D.wait(600);
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: ver o treemap em 3 níveis', 'Example: see the treemap in 3 levels'),
    *run(D) {
      yield* D.wait(300);
      yield* pickFilter(D, 'level', 2);
      yield* D.wait(400);
      yield* D.note('#treemap-svg', `3 ${TJ('Levels')}`, L('A planta, as áreas e os setores.', 'The plant, the areas and the sectors.'), { n: 1, ax: 0.5, ay: 0.5 });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: ver o status da pré-análise', 'Example: see the pre-analysis status'),
    *run(D) {
      yield* D.wait(300);
      yield* pickFilter(D, 'pre_analysis', 1);
      yield* search(D);
      yield* D.note('#chart-status', T('AI Pre Analysis'), L('Vermelho, laranja, amarelo, normal ou parado.', 'Red, orange, yellow, normal or stopped.'), { n: 1 });
      yield* D.note('#treemap-svg', L('As cores', 'The colors'), L('Agora vêm da pré-análise da IA, que aprende com a planta.', 'They now come from the AI pre-analysis, which learns from the plant.'), { n: 2, ax: 0.5, ay: 0.5 });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: filtrar pelo treemap', 'Example: filter by the treemap'),
    *run(D) {
      const p = pageOf(D);
      const sel = '[data-node="ÁREA A/SETOR A1"]';
      yield* D.wait(300);
      yield* D.hover(sel, { ax: 0.5, ay: 0.5 });
      p.tmHover = 'ÁREA A/SETOR A1';
      yield* D.wait(700);
      yield* D.click(sel, { ax: 0.5, ay: 0.5 });
      p.tmHover = null; p.zoom = 'ÁREA A/SETOR A1';
      yield* D.wait(600);
      yield* D.note('#treemap-svg', L('Clique numa parte', 'Click a part'), L('O treemap abre nela. Clique de novo para voltar.', 'The treemap opens it. Click again to go back.'), { n: 1, ax: 0.5, ay: 0.5 });
      D.clearNotes();
      yield* D.reveal('#grid-box');
      yield* D.note('#grid-scroll', L('A lista', 'The list'), L('Mostra só os equipamentos dessa parte.', 'Shows only the assets of that part.'), { n: 2 });
      D.clearNotes();
    },
  },
  {
    title: () => L('Treemap: a lista', 'Treemap: the list'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.scroll(0, 500);
      yield* D.click('[data-node="ÁREA A/SETOR A1"]', { ax: 0.5, ay: 0.5 });
      p.zoom = null; D.s.hover = null;
      yield* D.wait(500);
      yield* D.reveal('#grid-box');
      yield* D.note('#grid-export', 'Export', L('Baixa a lista em Excel.', 'Downloads the list in Excel.'), { n: 1 });
      yield* D.note('#grid-search', L('Pesquisar', 'Search'), L('Busca em todas as colunas. Tecle Enter.', 'Searches every column. Press Enter.'), { n: 2, side: 'left' });
      yield* D.note('#lnk-a2', TJ('Analyzer'), L('Abre o equipamento no Analisador.', 'Opens the asset in the Analyzer.'), { n: 3, side: 'left' });
      D.clearNotes();
    },
  },

  // ------------------------------------------------------------------------------- Analisador
  {
    title: () => L('Analisador: a tela', 'Analyzer: the screen'),
    *run(D) {
      yield* D.wait(300);
      yield* D.click('#lnk-a2', { ax: 0.5, ay: 0.5 });
      yield* open(D, 'analyzer', AZ_STATE());
      yield* D.note('#timeline-box', L('Linha do tempo', 'Timeline'), L('Os eventos do equipamento no período.', 'The events of the asset in the period.'), { n: 1, side: 'below' });
      yield* D.note('#vel-t-Y', L('Gráficos', 'Charts'), L('Tendência e espectro de cada direção: X, Y e Z.', 'Trend and spectrum of each direction: X, Y and Z.'), { n: 2, side: 'above' });
      yield* D.note('#panel-filters-tl', L('Filtro e navegação', 'Filter and navigation'), L('O período e as teclas para trocar de dispositivo, ponto e medida.', 'The period and the keys to change device, point and measure.'), { n: 3, side: 'left' });
      yield* D.note('#side-btns', L('Ferramenta de Análise', 'Analysis Tool'), L('Normal, Follow-up, Relatório e as outras ações.', 'Normal, Follow-up, Report and the other actions.'), { n: 4, side: 'left' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Analisador: a linha do tempo', 'Analyzer: the timeline'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      const sym = [
        ['measures', L('Cada medição feita.', 'Each measure taken.')],
        ['pre', L('A pré-análise. A cor é o status.', 'The pre-analysis. The color is the status.')],
        ['notes', L('Uma nota inserida.', 'A note added.')],
        ['reports', L('Um relatório aberto.', 'A report opened.')],
        ['adjust', L('Um ajuste de limites.', 'A limit adjustment.')],
      ];
      for (const [i, [k, text]] of sym.entries()) yield* D.note(`#tl-leg-${k}`, TL_SERIES()[i][1], text, { n: i + 1, side: 'below' });
      D.clearNotes();
      const last = `[data-ev="measures-${AZ_TL.measures.length - 1}"]`;
      yield* D.hover(last);
      p.tlHover = { k: 'measures', i: AZ_TL.measures.length - 1 };
      yield* D.wait(400);
      yield* D.note('#tl-tip', L('Detalhes', 'Details'), L('Passe o mouse num ícone para ver os detalhes.', 'Hover an icon to see its details.'), { n: 6, side: 'left' });
      D.clearNotes(); p.tlHover = null; D.s.hover = null;
      yield* D.note('#analyzer-title', 'Breadcrumb', L('O caminho do equipamento e os seus pontos.', 'The path of the asset and its points.'), { n: 7, side: 'below' });
      yield* D.click('#bc-P2---MOTOR-LOA');
      p.point = 1; D.s.loading = true;
      yield* D.wait(500);
      D.s.loading = false;
      yield* D.note('#bc-P2---MOTOR-LOA', L('Trocar de ponto', 'Change the point'), L('Clique num ponto para ver os dados dele.', 'Click a point to see its data.'), { n: 8, side: 'below' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Analisador: o filtro da linha do tempo', 'Analyzer: the timeline filter'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.note('#timeline-filter', L('Lupa', 'Magnifier'), L('Abre o filtro da linha do tempo.', 'Opens the timeline filter.'), { n: 1, side: 'right' });
      D.clearNotes();
      yield* D.click('#timeline-filter');
      p.modal = 'search'; D.s.hover = null;
      yield* D.wait(500);
      yield* D.note('#f-start', L('Data', 'Date'), L('A data inicial e a final.', 'The start and the end date.'), { n: 2, side: 'below' });
      yield* D.note('#f-type', T('Event Type'), L('Notas, pré-análises, relatórios ou ajustes de limites.', 'Notes, pre-analyses, reports or limit adjustments.'), { n: 3, side: 'below' });
      yield* D.note('#f-text', T('Search Text'), L('Busca pelo texto.', 'Searches by text.'), { n: 4, side: 'below' });
      D.clearNotes();
      yield* typeIn(D, '#input-event-text', L('folga', 'loose'), v => { p.searchText = v; });
      yield* D.click('#filter-button');
      p.found = true; D.s.focus = null; D.s.caret = null;
      yield* D.wait(500);
      yield* D.note('#found-0', T('List Found'), L('Os eventos que batem com a busca.', 'The events that match the search.'), { n: 5, side: 'below' });
      D.clearNotes();
      yield* D.click('#search-close');
      p.modal = null; p.found = false; p.searchText = ''; D.s.hover = null;
      yield* D.wait(500);
      yield* D.note('#filters-modal-btn', T('Filters'), L('Outros filtros da linha do tempo.', 'More filters of the timeline.'), { n: 6, side: 'right' });
      D.clearNotes();
      yield* D.click('#filters-modal-btn');
      p.modal = 'filters'; D.s.hover = null;
      yield* D.wait(500);
      yield* D.note('#fc-conn', T('Filters'), L('Medidas triggadas, clusters, equipamento em carga, tag de referência e conexão.', 'Triggered measures, clusters, asset on load, reference tag and connection.'), { n: 6, side: 'right' });
      D.clearNotes();
      yield* D.click('#filters-modal .close');
      p.modal = null; D.s.hover = null;
      yield* D.wait(400);
    },
  },
  {
    title: () => L('Analisador: os gráficos', 'Analyzer: the charts'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.note('#vel-t-X', L('Tendência', 'Trend'), L('O valor global (RMS) de cada medida. Amarelo: alerta. Vermelho: alarme.', 'The overall value (RMS) of each measure. Yellow: alert. Red: alarm.'), { n: 1, side: 'right' });
      yield* D.note('#vel-s-X', L('Espectro', 'Spectrum'), L('As frequências da última medida.', 'The frequencies of the last measure.'), { n: 2, side: 'right' });
      yield* D.note('#button-vel-s-X', TJ('Details'), L('Abre o gráfico grande, com os cursores.', 'Opens the large chart, with the cursors.'), { n: 3, side: 'above' });
      D.clearNotes();
      yield* D.click('#button-vel-s-X');
      p.modal = 'detail'; D.s.hover = null;
      yield* D.wait(600);
      yield* D.revealIn('#modal-detail', '#combo-cursors');
      yield* D.note('#combo-cursors', L('Cursores', 'Cursors'), L('Harmônicas, bandas laterais, cascata, rolamento e referências. A letra é o atalho.', 'Harmonics, side bands, waterfall, bearing and references. The letter is the shortcut.'), { n: 4, side: 'above' });
      D.clearNotes();
      yield* D.click('#cur-multiples label');
      p.harm = true; D.s.hover = null;
      yield* D.wait(400);
      yield* D.revealIn('#modal-detail', '#md-spectrum');
      yield* D.note('#harm-1', L('Harmônicas', 'Harmonics'), L('Marca 1x, 2x, 3x... a rotação.', 'Marks 1x, 2x, 3x... the speed.'), { n: 5, side: 'right' });
      yield* D.note('#md-table', L('Tabela', 'Table'), L('A frequência e a amplitude de cada marca.', 'The frequency and the amplitude of each mark.'), { n: 6, side: 'left' });
      yield* D.note('#md-spectrum', L('Mover o cursor', 'Move the cursor'), L('Esquerda: a ou ←. Direita: d ou →.', 'Left: a or ←. Right: d or →.'), { n: 7, point: false, side: 'right' });
      D.clearNotes();
      yield* D.click('#modal-detail .close');
      p.modal = null; p.harm = false; D.s.hover = null;
      yield* D.wait(500);
      yield* D.click('#aside-menu-toggle');
      p.menuClosed = true; D.s.hover = null;
      yield* D.wait(300);
      yield* D.click('#aside-filters-toggle');
      p.filtersClosed = true; D.s.hover = null;
      yield* D.wait(400);
      yield* D.note('#aside-tree', T('Tree'), L('Navegue por outros equipamentos e pontos.', 'Go to other assets and points.'), { n: 8, side: 'right' });
      D.clearNotes();
    },
  },

  // ------------------------------------------------------------------------------- Ferramenta do Analisador
  {
    title: () => L('Ferramenta do Analisador', 'Analyzer tool'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.note('#dfSettingsShow', `${T('Options')} (O)`, L('Abre a ferramenta. Atalho: O.', 'Opens the tool. Shortcut: O.'), { n: 1, side: 'left' });
      D.clearNotes();
      yield* D.click('#dfSettingsShow');
      p.opt = true; D.s.hover = null;
      yield* D.wait(500);
      const items = [
        ['#carousel-image-equip', T('Images'), L('As fotos do equipamento. Clique para ampliar.', 'The photos of the asset. Click to enlarge.')],
        ['#btn-normal', T('Normal'), L('Define o status do equipamento como normal.', 'Sets the asset status to normal.')],
        ['#btn-follow-up', T('Follow-up'), L('Cria uma análise em acompanhamento.', 'Creates an analysis to follow up.')],
        ['#btn-prepare-report', T('Report'), L('Abre um relatório (RDP).', 'Opens a report (RDP).')],
        ['#btn-prepare-no-measure-report', T('Report - No Measure'), L('Abre um relatório sem uma medida.', 'Opens a report without a measure.')],
        ['#btn-notes', T('Notes'), L('Adiciona uma nota na linha do tempo.', 'Adds a note to the timeline.')],
        ['#open-modal-fce', 'FCE', L('A ficha de cadastro do equipamento.', 'The registration form of the asset.')],
        ['#btn-modal-tutor', T('Limits'), L('Ajusta os limites de alerta e alarme.', 'Adjusts the alert and alarm limits.')],
        ['#btn-modal-cluster', T('Clusters'), L('Agrupa as medidas em clusters.', 'Groups the measures in clusters.')],
        ['#btn-analyze-tools', T('Analyze Tools'), L('Ferramentas que ajudam na análise.', 'Tools that help the analysis.')],
        ['#btn-trigger-measure', T('Trigger Measure'), L('Pede uma medição agora, nos sensores que aceitam.', 'Requests a measure now, on the sensors that allow it.')],
        ['#opt-closed', T('Last Reports'), L('Os últimos relatórios, fechados e abertos. Passe o mouse para ver o resumo.', 'The last reports, closed and open. Hover to see the summary.')],
      ];
      for (const [i, [sel, t, text]] of items.entries()) yield* D.note(sel, t, text, { n: i + 2, side: 'left' });
      D.clearNotes();
      yield* D.click('#dfSettingsShow');
      p.opt = false; D.s.hover = null;
      yield* D.wait(500);
      yield* D.note('#side-btns', L('Atalhos', 'Shortcuts'), L(`${B(T('Normal'))} (N), ${B(T('Follow-up'))} (L) e ${B(T('Report'))} (R) também ficam aqui.`, `${B(T('Normal'))} (N), ${B(T('Follow-up'))} (L) and ${B(T('Report'))} (R) are here too.`), { n: 14, side: 'left' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: marcar como Normal', 'Example: set as Normal'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.click('#btn-normal-float');
      p.choice = 'normal'; D.s.hover = null;
      yield* D.wait(500);
      yield* D.note('#live-choice .modal-content', T('Normal'), L(`Confirme com ${B(TJ('OK'))}.`, `Confirm with ${B(TJ('OK'))}.`), { n: 1, side: 'right' });
      yield* D.note('#choice-yes', L('Atenção', 'Attention'), L('Depois de aceito, o Normal não pode ser revertido.', 'Once accepted, Normal cannot be undone.'), { n: 2, kind: 'warn', side: 'below' });
      D.clearNotes();
      yield* D.click('#choice-yes');
      p.choice = null; p.added = [...p.added, 'normal']; D.s.hover = null;
      yield* toastNote(D, p, 'saved', L('A pré-análise foi salva.', 'The pre-analysis was saved.'));
      yield* D.note(`[data-ev="pre-${AZ_TL.pre.length}"]`, L('Na linha do tempo', 'On the timeline'), L('Um losango verde marca a análise normal.', 'A green diamond marks the normal analysis.'), { n: 3, side: 'below' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: marcar Follow-up', 'Example: set Follow-up'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.click('#btn-follow-up-float');
      p.choice = 'follow'; D.s.hover = null;
      yield* D.wait(500);
      yield* D.note('#live-choice .modal-content', T('Follow-up'), L(`Confirme com ${B(TJ('OK'))}.`, `Confirm with ${B(TJ('OK'))}.`), { n: 1, side: 'right' });
      D.clearNotes();
      yield* D.click('#choice-yes');
      p.choice = null; p.added = [...p.added, 'follow']; D.s.hover = null;
      yield* toastNote(D, p, 'saved', L('A pré-análise foi salva.', 'The pre-analysis was saved.'));
      yield* D.note(`[data-ev="pre-${AZ_TL.pre.length + 1}"]`, L('Na linha do tempo', 'On the timeline'), L('Um losango amarelo marca o follow-up.', 'A yellow diamond marks the follow-up.'), { n: 2, side: 'below' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: adicionar uma nota', 'Example: add a note'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.click('#dfSettingsShow');
      p.opt = true; D.s.hover = null;
      yield* D.wait(400);
      yield* D.click('#btn-notes');
      p.modal = 'notes'; D.s.hover = null;
      yield* D.wait(500);
      yield* D.note('#div-radios-notes', L('Tipo', 'Type'), L(`${B(T('Generic'))}: observações gerais. ${B(T('Justification'))}: para fundamentar decisões. ${B(T('Sensitive'))}: inspeções sensoriais.`, `${B(T('Generic'))}: general remarks. ${B(T('Justification'))}: to support decisions. ${B(T('Sensitive'))}: sensory inspections.`), { n: 1, side: 'right' });
      D.clearNotes();
      yield* typeIn(D, '#input-generic', L('Folga no acoplamento. Verificar na próxima parada.', 'Loose coupling. Check at the next stop.'), v => { p.noteText = v; }, { cps: 22 });
      yield* D.click('#save-content');
      p.modal = null; p.noteText = ''; p.added = [...p.added, 'note']; D.s.focus = null; D.s.caret = null; D.s.hover = null;
      yield* toastNote(D, p, 'note', L('A nota foi salva.', 'The note was saved.'));
      yield* D.click('#dfSettingsShow');
      p.opt = false; D.s.hover = null;
      yield* D.wait(400);
      yield* D.note(`[data-ev="notes-${AZ_TL.notes.length}"]`, L('Na linha do tempo', 'On the timeline'), L('Uma cruz marca a nota.', 'A cross marks the note.'), { n: 2, side: 'below' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Ferramenta do Analisador: Triggar Medida', 'Analyzer tool: Trigger Measure'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.click('#dfSettingsShow');
      p.opt = true; D.s.hover = null;
      yield* D.wait(400);
      yield* D.note('#btn-trigger-measure', T('Trigger Measure'), L('Pede uma medição agora, sem esperar o próximo intervalo.', 'Requests a measure now, without waiting for the next interval.'), { n: 1, side: 'left' });
      yield* D.note('#btn-trigger-measure', L('Atenção', 'Attention'), L('O equipamento precisa de um dispositivo que aceite o disparo.', 'The asset needs a device that accepts the trigger.'), { kind: 'warn', side: 'left' });
      D.clearNotes();
      yield* D.click('#btn-trigger-measure');
      p.prompt = true; D.s.hover = null;
      yield* D.wait(500);
      yield* D.note('#sim-prompt', L('O gateway', 'The gateway'), L('Digite o número de série do gateway. O atual aparece entre colchetes.', 'Type the serial number of the gateway. The current one shows in brackets.'), { n: 2, side: 'right' });
      D.clearNotes();
      yield* D.type(v => { p.promptText = v; }, AZ.gw, { cps: 8 });
      yield* D.wait(300);
      yield* D.click('#prompt-ok');
      p.prompt = false; p.promptText = ''; D.s.hover = null;
      yield* toastNote(D, p, 'trigger', L('O pedido foi enviado. A medida aparece na linha do tempo quando chegar.', 'The request was sent. The measure shows on the timeline when it arrives.'));
      yield* D.click('#dfSettingsShow');
      p.opt = false; D.s.hover = null;
      yield* D.wait(400);
    },
  },
  {
    title: () => L('Ferramenta do Analisador: Ferramenta de Análise', 'Analyzer tool: Analyze Tools'),
    *run(D) {
      yield* D.wait(300);
      yield* optOpen(D, '#btn-analyze-tools', 'tools');
      yield* optHide(D);
      yield* D.note('#tools-tab', L('Ferramentas', 'Tools'), L('Frequência de interesse, referência de rotação e sobreposição.', 'Interest frequency, rotation reference and overlay.'), { n: 1, side: 'below' });
      yield* D.note('#fi-dev', T('Device - Point'), L('Troca o sensor e o ponto, para comparar.', 'Changes the sensor and the point, to compare.'), { n: 2, side: 'below' });
      yield* D.note('#fi-set', T('Setup'), L('Os parâmetros do gráfico.', 'The parameters of the chart.'), { n: 3, side: 'below' });
      yield* D.revealIn('#modal-analyze-tools', '#fi-limits');
      yield* D.note('#fi-limits', L('Faixa de frequência', 'Frequency band'), L('O nome, as frequências e os limites amarelo e vermelho da faixa.', 'The name, the frequencies and the yellow and red limits of the band.'), { n: 4, side: 'above' });
      D.clearNotes();
      yield* optClose(D, '#modal-analyze-tools');
    },
  },
  {
    title: () => L('Ferramenta do Analisador: Clusters', 'Analyzer tool: Clusters'),
    *run(D) {
      yield* D.wait(300);
      yield* optOpen(D, '#btn-modal-cluster', 'cluster');
      yield* optHide(D);
      yield* D.note('#form-fieldset', T('Filters'), L('Por dispositivo, cluster ou nome.', 'By device, cluster or name.'), { n: 1, side: 'below' });
      yield* D.note('#cl-table', L('Os clusters', 'The clusters'), L('Os grupos de medidas de cada dispositivo, com o mesmo jeito de operar.', 'The groups of measures of each device that run the same way.'), { n: 2, side: 'above' });
      yield* D.note('#cl-edit-0', L('Editar', 'Edit'), L('Dá um nome ao cluster.', 'Names the cluster.'), { n: 3, side: 'left' });
      D.clearNotes();
      yield* optClose(D, '#modal-cluster');
    },
  },
  {
    title: () => L('Exemplo: editar o FCE', 'Example: edit the FCE'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      p.fce = {};
      yield* optOpen(D, '#open-modal-fce', 'fce');
      yield* D.note('#fields-dynamic', 'FCE', L('A ficha do equipamento. Os campos mudam com o grupo do equipamento.', 'The form of the asset. The fields change with the group of the asset.'), { n: 1, side: 'right', point: false });
      D.clearNotes();
      yield* typeIn(D, '#fce-manufacturer', L('FABRICANTE EXEMPLO', 'SAMPLE MAKER'), v => { p.fce = { manufacturer: v }; }, { cps: 18 });
      D.s.focus = null; D.s.caret = null;
      yield* D.revealIn('#modal-detail-info', '#fce-attach');
      yield* D.note('#fce-attach', cap(T('attachments')), L('Até 3 arquivos: esquemas, manuais e imagens.', 'Up to 3 files: diagrams, manuals and images.'), { n: 2, side: 'above' });
      yield* D.note('#save-information', T('Save changes'), L('Salva a ficha.', 'Saves the form.'), { n: 3, side: 'above' });
      D.clearNotes();
      yield* D.click('#save-information');
      p.modal = null; D.s.hover = null;
      yield* toastNote(D, p, 'fce', L('O FCE foi salvo.', 'The FCE was saved.'));
    },
  },
  {
    title: () => L('Exemplo: ajustar os limites', 'Example: adjust the limits'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      p.limits = null;
      yield* optOpen(D, '#btn-modal-tutor', 'limits');
      yield* D.click('#dfSettingsShow');
      p.opt = false; D.s.hover = null;
      yield* D.wait(400);
      yield* D.note('#lm-history', T('History'), L('O período: de 15 dias a 6 meses.', 'The period: from 15 days to 6 months.'), { n: 1, side: 'below' });
      yield* D.note('#lm-point', T('Device - Point'), L('Troca o ponto do dispositivo.', 'Changes the point of the device.'), { n: 2, side: 'below' });
      yield* D.note('#tendency', L('Tendência', 'Trend'), L('As medidas com os limites atuais.', 'The measures with the current limits.'), { n: 3, side: 'below' });
      yield* D.revealIn('#modal-adjust-limit', '#lm-table');
      yield* D.note('#heatmap', L('Mapa', 'Map'), L('As últimas medidas de cada setup. A cor mostra o quanto chegou perto do limite.', 'The last measures of each setup. The color shows how close it came to the limit.'), { n: 4, side: 'right', point: false });
      yield* D.note('#lm-table', L('Amarelo e Vermelho', 'Yellow and Red'), L('Os limites de alerta (A) e alarme (V) de cada setup. Clique e altere.', 'The alert (Y) and alarm (R) limits of each setup. Click and change them.'), { n: 5, side: 'left' });
      D.clearNotes();
      const k = 0;
      yield* typeIn(D, `#lim-red-${k}`, num('7.5'), v => { p.limits = { [k]: v }; }, { cps: 6 });
      D.s.focus = null; D.s.caret = null;
      yield* D.note('#ia-adjust', T('Automatic Adjustment'), L('Sugere os limites a partir das medidas.', 'Suggests the limits from the measures.'), { n: 6, side: 'below' });
      yield* D.note('#save-limit', T('Save Limits'), L('Salva os limites.', 'Saves the limits.'), { n: 7, side: 'below' });
      D.clearNotes();
      yield* D.click('#save-limit');
      p.modal = null; p.added = [...p.added, 'adjust']; D.s.hover = null;
      yield* toastNote(D, p, 'limits', L('Os limites foram salvos. Um quadrado marca o ajuste na linha do tempo.', 'The limits were saved. A square marks the adjustment on the timeline.'));
      if (p.opt) { yield* D.click('#dfSettingsShow'); p.opt = false; D.s.hover = null; yield* D.wait(400); }
    },
  },

  // ------------------------------------------------------------------------------- Relatório (RDP)
  {
    title: () => L('Relatório (RDP): as três áreas', 'Report (RDP): the three areas'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.note('#btn-prepare-report-float', `${T('Report')} (R)`, L('Abre um relatório (RDP) do equipamento.', 'Opens a report (RDP) of the asset.'), { n: 1, side: 'left' });
      D.clearNotes();
      yield* D.click('#btn-prepare-report-float');
      p.modal = 'rdp'; p.rdp = { cat: null, mode: null, action: null, ev: false, note: '' }; p.v = { action_time: 0 }; D.s.hover = null;
      yield* D.wait(700);
      yield* D.note('#general-info', T('General Information'), L('Os dados do equipamento. Não são editáveis: use para conferir.', 'The data of the asset. They cannot be edited: use them to check.'), { n: 2, side: 'below', point: false });
      D.clearNotes();
      yield* D.note('#evidenceDefectsHeader', T('Defects detected and evidences'), L('O problema e os gráficos que o mostram.', 'The problem and the charts that show it.'), { n: 3, side: 'above' });
      yield* D.revealIn('#modal-report-form', '#recommendationsHeader');
      yield* D.note('#recommendationsHeader', T('Recommendations'), L('As ações e os testes sugeridos.', 'The suggested actions and tests.'), { n: 4, side: 'above' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Relatório (RDP): defeitos e evidências', 'Report (RDP): defects and evidences'),
    *run(D) {
      const p = pageOf(D), r = p.rdp;
      yield* D.wait(300);
      yield* D.revealIn('#modal-report-form', '#rdp-defect');
      yield* D.note('#rdp-cat', TJ('Categories - Groups'), L('A categoria e o grupo da falha.', 'The category and the group of the failure.'), { n: 1, side: 'below' });
      D.clearNotes();
      yield* pickS2(D, r, 'rdp-cat-sel', 'cat', 0, k => { r.cat = k; });
      yield* D.note('#rdp-mode', TJ('Modes'), L('O modo de falha, conforme a categoria.', 'The failure mode, by the category.'), { n: 2, side: 'below' });
      D.clearNotes();
      yield* pickS2(D, r, 'rdp-mode-sel', 'mode', 0, k => { r.mode = k; });
      yield* D.note('#rdp-add-ev', TJ('Add Evidence'), L('Escolha um gráfico do analisador como evidência.', 'Choose a chart of the analyzer as evidence.'), { n: 3, side: 'right' });
      D.clearNotes();
      yield* D.click('#rdp-add-ev');
      r.ev = true; D.s.hover = null;
      yield* D.wait(600);
      yield* D.revealIn('#modal-report-form', '#rdp-ev-card');
      yield* D.note('#rdp-ev-card', L('A evidência', 'The evidence'), L('O gráfico entra no relatório.', 'The chart goes into the report.'), { n: 4, side: 'above', point: false });
      yield* D.note('#rdp-ev-edit', TJ('Click for change'), L('Edita o gráfico: desenhe, escreva e destaque, como num editor de imagens.', 'Edits the chart: draw, write and highlight, as in an image editor.'), { n: 5, side: 'left' });
      yield* D.revealIn('#modal-report-form', '#rdp-add-defect');
      yield* D.note('#rdp-add-defect', L('Mais defeitos', 'More defects'), L('O + adiciona outro defeito, com as suas evidências.', 'The + adds another defect, with its evidences.'), { n: 6, side: 'right' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Relatório (RDP): recomendações', 'Report (RDP): recommendations'),
    *run(D) {
      const p = pageOf(D), r = p.rdp;
      yield* D.wait(300);
      yield* D.revealIn('#modal-report-form', '#rdp-action');
      yield* D.note('#rdp-action', T('Suggested actions'), L('A ação recomendada.', 'The recommended action.'), { n: 1, side: 'below' });
      D.clearNotes();
      yield* pickS2(D, r, 'rdp-action-sel', 'action', 0, k => { r.action = k; });
      yield* D.note('#rdp-action-add', L('Mais ações', 'More actions'), L('O + adiciona outra recomendação.', 'The + adds another recommendation.'), { n: 2, side: 'left' });
      yield* D.revealIn('#modal-report-form', '#rdp-test');
      yield* D.note('#rdp-test', T('Complementary Tests'), L('Os testes que ajudam a confirmar. O + adiciona mais.', 'The tests that help to confirm. The + adds more.'), { n: 3, side: 'above' });
      D.clearNotes();
      yield* D.revealIn('#modal-report-form', '#rdp-note');
      yield* D.note('#rdp-time', T('Action Time'), L('Imediato, de 1 a 4 semanas ou personalizado.', 'Immediate, 1 to 4 weeks or custom.'), { n: 4, side: 'above' });
      D.clearNotes();
      yield* D.click('#action_time');
      p.open = 'action_time'; p.hi = 0; D.s.focus = '#action_time';
      yield* D.wait(700);
      yield* D.move('.sim-native-list [data-k="3"]');
      p.hi = 3;
      yield* D.wait(250);
      yield* D.click('.sim-native-list [data-k="3"]', { hover: false, before: 120 });
      p.v.action_time = 3; p.open = null; p.hi = null; D.s.focus = null;
      yield* D.wait(400);
      yield* typeIn(D, '#rdp-note-text', L('Programar na próxima parada.', 'Plan it for the next stop.'), v => { r.note = v; }, { cps: 20 });
      D.s.focus = null; D.s.caret = null;
      yield* D.revealIn('#modal-report-form', '#btn-preview');
      yield* D.note('#btn-preview', T('Preview'), L('Antes de salvar, confira o relatório na prévia.', 'Before saving, check the report in the preview.'), { n: 5, kind: 'warn', side: 'left' });
      yield* D.note('#btn-create-report', T('Save'), L('Abre o relatório.', 'Opens the report.'), { n: 6, side: 'above' });
      D.clearNotes();
      yield* D.click('#btn-create-report');
      p.modal = null; p.added = [...p.added, 'report']; D.s.hover = null;
      yield* toastNote(D, p, 'rdp', L('O relatório foi criado.', 'The report was created.'));
      yield* D.note(`[data-ev="reports-${AZ_TL.reports.length}"]`, L('Na linha do tempo', 'On the timeline'), L('Um círculo marca o relatório.', 'A circle marks the report.'), { n: 7, side: 'below' });
      D.clearNotes();
    },
  },

  // ------------------------------------------------------------------------------- Priorização
  {
    title: () => L('Priorização: a tela', 'Prioritization: the screen'),
    *run(D) {
      yield* D.wait(300);
      if (pageOf(D).menuClosed) {
        yield* D.click('#aside-menu-toggle');
        pageOf(D).menuClosed = false; D.s.hover = null;
        yield* D.wait(500);
      }
      yield* D.note('#aside-pre-prioritization', T('Prioritization'), L('No menu da Análise.', 'In the Analyze menu.'), { n: 1, side: 'right' });
      D.clearNotes();
      yield* D.click('#aside-pre-prioritization');
      yield* open(D, 'prio', PRIO_STATE());
      yield* D.note('#status-bars', TJ('Priority (%) / Pre Analysis'), L('As pré-análises por faixa de prioridade (GUT). Clique numa barra para filtrar.', 'The pre-analyses by priority range (GUT). Click a bar to filter.'), { n: 2, side: 'below' });
      yield* D.note('#status-pa-bars', TJ('Status / Pre Analysis'), L('Quantas estão vermelhas e quantas laranjas.', 'How many are red and how many orange.'), { n: 3, side: 'below' });
      yield* D.note('#service-bars', TJ('Technique / Pre Analysis'), L('Quantas há por técnica.', 'How many there are by technique.'), { n: 4, side: 'below' });
      yield* D.note('#acc-priorization-dashboard', cap(T('dashboards')), L('Recolhe ou mostra os gráficos.', 'Hides or shows the charts.'), { n: 5, side: 'right' });
      yield* D.note('#prio-head', L('A lista', 'The list'), L('Como um painel de aeroporto: o que analisar primeiro fica no topo.', 'Like an airport board: what to analyze first is at the top.'), { n: 6, side: 'below' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Priorização: os filtros', 'Prioritization: the filters'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.click('#aside-menu-toggle');
      p.menuClosed = true; D.s.hover = null;
      yield* D.wait(500);
      yield* D.note('#li-zone', L('Zona e Segmento', 'Zone and Segment'), L('A região e o segmento: limitam as corporações.', 'The region and the segment: they narrow the corporations.'), { n: 1, side: 'right' });
      yield* D.note('#li-corp', L('Corporação e Planta', 'Corporation and Site'), L('Uma corporação; uma ou mais plantas dela.', 'One corporation; one or more of its sites.'), { n: 2, side: 'right' });
      yield* D.note('#li-history', L('Período', 'Period'), L('O intervalo de tempo.', 'The time range.'), { n: 3, side: 'right' });
      yield* D.note('#li-device_type', L('Tipo de Coleta', 'Collection Type'), L('Online, Offline ou Ambos.', 'Online, Offline or Both.'), { n: 4, side: 'right' });
      yield* D.note('#li-tree_status', L('Pré-Análises', 'Pre-Analyses'), L('Todas ou só as pendentes.', 'All or only the pending ones.'), { n: 5, side: 'right' });
      D.clearNotes();
      yield* D.click('#acc-priorization-main-filters');
      p.cfOpen = true; D.s.hover = null;
      yield* D.wait(600);
      yield* D.note('#priorization-main-filters', T('Filters'), L('Filtram a lista e os gráficos. Cada escolha limita as próximas.', 'They filter the list and the charts. Each choice narrows the next ones.'), { n: 6, side: 'below', point: false });
      yield* D.note('#cf-status', 'GUT', L('A faixa de prioridade.', 'The priority range.'), { n: 7, side: 'above' });
      yield* D.note('#cf-criticality', T('Criticality'), L('A criticidade do equipamento: A, B ou C.', 'The criticality of the asset: A, B or C.'), { n: 8, side: 'above' });
      yield* D.note('#cf-openRdp', TJ('Open RDP'), L('Se já há um relatório aberto.', 'Whether a report is already open.'), { n: 9, side: 'left' });
      D.clearNotes();
      yield* D.click('#acc-priorization-main-filters');
      p.cfOpen = false; D.s.hover = null;
      yield* D.wait(400);
      yield* D.click('#aside-filters-toggle');
      p.filtersClosed = true; D.s.hover = null;
      yield* D.wait(400);
      yield* D.click('#aside-tree label');
      p.treeOpen = true; D.s.hover = null;
      yield* D.wait(500);
      yield* D.note('#aside-tree', T('Tree'), L('Também filtra pela árvore: clique num nível.', 'It also filters by the tree: click a level.'), { n: 10, side: 'right' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Priorização: a lista', 'Prioritization: the list'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.note('#prio-0', L('A cor da borda', 'The border color'), L('A prioridade (GUT): quanto mais vermelha, mais urgente.', 'The priority (GUT): the redder, the more urgent.'), { n: 1, side: 'below', point: false });
      yield* D.hover('#prio-asset-0');
      p.tip = { k: 'asset', i: 0 };
      yield* D.note('#prio-asset-0', T('Asset No Singular'), L('Com o mouse, o local completo.', 'With the mouse, the full location.'), { n: 2, side: 'below' });
      p.tip = null;
      yield* D.hover('#prio-def-0');
      p.tip = { k: 'def', i: 0 };
      yield* D.note('#prio-def-0', T('Defect'), L('O grupo do defeito. Com o mouse, a categoria.', 'The group of the defect. With the mouse, the category.'), { n: 3, side: 'below' });
      p.tip = null;
      yield* D.hover('#prio-svc-1');
      p.tip = { k: 'svc', i: 1 };
      yield* D.note('#prio-svc-1', T('Technique'), L('Em vermelho: já há um relatório (RDP) aberto.', 'In red: a report (RDP) is already open.'), { n: 4, side: 'below' });
      p.tip = null; D.s.hover = null;
      yield* D.note('#prio-1', L('Já analisada', 'Already analyzed'), L('A borda destacada marca a pré-análise que já foi analisada.', 'The highlighted border marks a pre-analysis already analyzed.'), { n: 5, side: 'below', point: false });
      yield* D.note('#prio-az-0', T('Analyzer'), L('Acesso rápido: abre o equipamento no Analisador.', 'Quick access: opens the asset in the Analyzer.'), { n: 6, side: 'left' });
      D.clearNotes();
      yield* D.click('#prio-az-0');
      yield* open(D, 'analyzer', AZ_STATE());
      yield* D.wait(600);
    },
  },

  // ------------------------------------------------------------------------------- Status do Equipamento
  {
    title: () => L('Status do Equipamento: a tela', 'Status Asset: the screen'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'analyze', 1, 'management-batch-status-asset');
      yield* D.note('#sub-management-batch-status-asset', T('Status Asset'), L(`Fica em ${B(T('Analyze'))} > ${B(T('Tools'))}.`, `It is in ${B(T('Analyze'))} > ${B(T('Tools'))}.`), { n: 1, side: 'right' });
      D.clearNotes();
      yield* D.click('#sub-management-batch-status-asset', { ax: 0.35 });
      yield* open(D, 'statusAsset', { fo: false, bfSvc: false, bfArea: false, bs: false, v: {}, open: null, hi: null, toast: null });
      yield* D.note('#li-asset_status', L('Status', 'Status'), L(`${B(TJ('All status'))} ou só os ${B(TJ('Justified'))}.`, `${B(TJ('All status'))} or only the ${B(TJ('Justified'))} ones.`), { n: 1, side: 'right' });
      yield* D.note('#table-batch', L('Os equipamentos', 'The assets'), L('Uma linha por equipamento e técnica.', 'One row per asset and technique.'), { n: 2, side: 'below', point: false });
      D.clearNotes();
      yield* openPanel(D, 'batch-filters', 3);
      D.clearNotes();
      yield* D.note('#bf-service', T('Filters'), L('Técnica, subtécnica, área, setor, conjunto, tipo, equipamento e criticidade: escolha o grupo que vai mudar.', 'Technique, subtechnique, area, sector, machine, type, asset and criticality: choose the group that will change.'), { n: 4, side: 'below' });
      yield* D.note('#btn-clear-filter', T('Clear Filters'), L('Limpa os filtros.', 'Clears the filters.'), { n: 5, side: 'below' });
      yield* D.note('#open-modal-batch-status', T('Edit Filtered'), L('Abre a edição do status dos equipamentos da lista.', 'Opens the status edit of the assets of the list.'), { n: 6, side: 'below' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: justificar a temperatura da Área A', 'Example: justify the temperature of Area A'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.click('#bf-service .select2-selection');
      p.bfSvc = true; D.s.hover = null;
      yield* D.wait(500);
      yield* D.click('#bf-area .select2-selection');
      p.bfArea = true; D.s.hover = null;
      yield* D.wait(500);
      yield* D.note('#bf-service', L('Técnica e área', 'Technique and area'), L('Temperatura, na Área A.', 'Temperature, in Area A.'), { n: 1, side: 'below' });
      D.clearNotes();
      yield* D.click('#open-modal-batch-status');
      p.bs = true; D.s.hover = null;
      yield* D.wait(700);
      yield* pickNative(D, 'action', 0);
      yield* D.note('#bs-action', T('Action'), L(`${B(T('Justify'))}, ${B(T('Analyze'))} (analisado como normal) ou ${B(T('Cancel Justification'))}.`, `${B(T('Justify'))}, ${B(T('Analyze'))} (analyzed as normal) or ${B(T('Cancel Justification'))}.`), { n: 2, side: 'right' });
      yield* pickNative(D, 'justification', 0);
      yield* D.note('#bs-just', T('Justification'), L('O motivo.', 'The reason.'), { n: 3, side: 'right' });
      yield* D.note('#batch-status-date-group', T('Date'), L('A data do novo status.', 'The date of the new status.'), { n: 4, side: 'right' });
      yield* D.note('#bs-summary', T('Total by Area'), L('O resumo: quantos equipamentos mudam em cada área.', 'The summary: how many assets change in each area.'), { n: 5, side: 'right' });
      yield* D.note('#save-batch-status', T('Save'), L('Aplica o novo status.', 'Applies the new status.'), { n: 6, side: 'right', kind: 'ok' });
      D.clearNotes();
      yield* D.click('#save-batch-status');
      p.bs = false; D.s.hover = null;
      yield* toastNote(D, p, 'ok', L('O status dos equipamentos foi alterado.', 'The status of the assets was changed.'));
    },
  },

  // ------------------------------------------------------------------------------- Relatórios
  {
    title: () => L('Relatórios: a tela', 'Reports: the screen'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'analyze', 1, 'report-pending');
      yield* D.note('#sub-report-pending', T('Reports'), L('Os relatórios abertos.', 'The open reports.'), { n: 1, side: 'right' });
      D.clearNotes();
      yield* D.click('#sub-report-pending', { ax: 0.35 });
      yield* open(D, 'pending', PENDING_STATE());
      yield* D.note('#status-bars', L('Prioridade', 'Priority'), L('Os relatórios por faixa de prioridade (GUT).', 'The reports by priority range (GUT).'), { n: 2, side: 'below' });
      yield* D.note('#approval-status-bars', T('Status'), L('Pendentes ou com alterações solicitadas.', 'Pending or with changes requested.'), { n: 3, side: 'below' });
      yield* D.note('#category-groups-bars', L('Categoria de Falhas', 'Failure Category'), L('Os defeitos por categoria e grupo.', 'The defects by category and group.'), { n: 4, side: 'below' });
      yield* D.note('#acc-pending-main-filters', T('Filters'), L('Os mesmos filtros da Priorização. Os gráficos também filtram.', 'The same filters as Prioritization. The charts filter too.'), { n: 5, side: 'right' });
      D.clearNotes();
      const p = pageOf(D);
      yield* D.click('#aside-menu-toggle');
      p.menuClosed = true; D.s.hover = null;
      yield* D.wait(500);
      yield* D.note('#li-report_status', T('Status'), L('Só os pendentes ou só os reprovados.', 'Only the pending or only the disapproved ones.'), { n: 6, side: 'right' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Relatórios: a lista', 'Reports: the list'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.hover('#def-1-0');
      p.tip = { k: 'def', i: 1 };
      yield* D.note('#rep-def-1', T('Defects'), L('Um ícone por categoria. Com o mouse, o grupo.', 'One icon per category. With the mouse, the group.'), { n: 1, side: 'below' });
      p.tip = null;
      yield* D.hover('#rep-st-2');
      p.tip = { k: 'st', i: 2 };
      yield* D.note('#rep-st-2', T('Status'), L('Pendente ou com alteração solicitada. Com o mouse, os detalhes.', 'Pending or with a change requested. With the mouse, the details.'), { n: 2, side: 'below' });
      p.tip = null; D.s.hover = null;
      D.clearNotes();
      yield* D.click('#rep-act-0');
      p.menu = 0; D.s.hover = null;
      yield* D.wait(500);
      yield* D.note('#btn-pending-option-1', T('Actions'), L('Abre o relatório para Aprovar, Reprovar ou Solicitar Alterações.', 'Opens the report to Approve, Disapprove or Request Changes.'), { n: 3, side: 'left' });
      yield* D.note('#btn-pending-option-2', T('Edit Report'), L('Só para os pendentes. Os relatórios abertos pela IA não são editáveis.', 'Only for pending ones. Reports opened by the AI cannot be edited.'), { n: 4, side: 'left', kind: 'warn' });
      yield* D.note('#btn-pending-option-3', T('Preview PDF Report'), L('Mostra o PDF.', 'Shows the PDF.'), { n: 5, side: 'left' });
      yield* D.note('#btn-pending-option-4', T('Download PDF Report'), L('Baixa o PDF.', 'Downloads the PDF.'), { n: 6, side: 'left' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: aprovar um relatório', 'Example: approve a report'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.click('#btn-pending-option-1');
      p.menu = null; p.prev = 0; p.mode = null; D.s.hover = null;
      yield* D.wait(800);
      yield* D.note('#prev-list', T('Preview'), L('O relatório como será emitido.', 'The report as it will be issued.'), { n: 1, side: 'right', point: false });
      yield* D.revealIn('#modal-preview', '#prev-approve');
      yield* D.note('#prev-approve', T('Approve'), L('Aprova o relatório.', 'Approves the report.'), { n: 2, side: 'above' });
      D.clearNotes();
      yield* D.click('#prev-approve');
      p.approve = true; D.s.hover = null;
      yield* D.wait(600);
      yield* D.note('#approve-case-label', TJ('Case'), L('Marque se o relatório for um possível caso.', 'Tick it if the report is a possible case.'), { n: 3, side: 'below' });
      yield* D.note('#choice-yes', TJ('OK'), L('Confirma. Aprovar não pode ser desfeito.', 'Confirms. Approving cannot be undone.'), { n: 4, kind: 'warn', side: 'below' });
      D.clearNotes();
      yield* D.click('#choice-yes');
      p.approve = false; p.prev = null; p.done = ['000124']; D.s.hover = null;
      yield* toastNote(D, p, 'ok', L('O relatório aprovado vai para Resultados.', 'The approved report goes to Results.'));
    },
  },
  {
    title: () => L('Reprovar ou solicitar alterações', 'Disapprove or request changes'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.click('#rep-act-0');
      p.menu = 0; D.s.hover = null;
      yield* D.wait(400);
      yield* D.click('#btn-pending-option-1');
      p.menu = null; p.prev = 1; p.mode = null; D.s.hover = null;
      yield* D.wait(700);
      yield* D.revealIn('#modal-preview', '#prev-disapprove');
      yield* D.click('#prev-disapprove');
      p.mode = 'disapprove'; D.s.hover = null;
      yield* D.wait(600);
      yield* D.note('#prev-info', T('Disapprove'), L('Reprovar é definitivo: não pode ser desfeito.', 'Disapproving is final: it cannot be undone.'), { n: 1, kind: 'warn', side: 'above' });
      D.clearNotes();
      yield* pickNative(D, 'key-comment', 1);
      yield* D.note('#key-comment', L('O motivo', 'The reason'), L('Obrigatório. O texto embaixo é opcional.', 'Required. The text below is optional.'), { n: 2, side: 'right' });
      yield* D.note('#prev-back', T('Back'), L('Volta sem reprovar.', 'Goes back without disapproving.'), { n: 3, side: 'above' });
      D.clearNotes();
      yield* D.click('#prev-back');
      p.mode = null; p.v['key-comment'] = 0; D.s.hover = null;
      yield* D.wait(500);
      yield* D.revealIn('#modal-preview', '#prev-changes');
      yield* D.click('#prev-changes');
      p.mode = 'changes'; D.s.hover = null;
      yield* D.wait(600);
      yield* D.note('#prev-comment', T('Request Changes'), L('Escreva o que adicionar, tirar ou mudar. O texto é obrigatório.', 'Write what to add, remove or change. The text is required.'), { n: 4, side: 'above' });
      D.clearNotes();
      yield* D.click('#prev-back');
      p.mode = null; D.s.hover = null;
      yield* D.wait(400);
      yield* D.click('#modal-preview .close');
      p.prev = null; D.s.hover = null;
      yield* D.wait(500);
    },
  },

  // ------------------------------------------------------------------------------- Atribuição
  {
    title: () => L('Atribuição: a tela', 'Assignment: the screen'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'analyze', 1, 'assignment');
      yield* D.note('#sub-assignment', T('Assignment'), L('Quem analisa o quê, e o que ainda está pendente.', 'Who analyzes what, and what is still pending.'), { n: 1, side: 'right' });
      D.clearNotes();
      yield* D.click('#sub-assignment', { ax: 0.35 });
      yield* open(D, 'assign', { fo: false, to: {}, open: null, hi: null, toast: null, menuClosed: true, filtersClosed: false });
      const p = pageOf(D);
      yield* D.note('#pending-total', T('TOTAL PENDING: ').replace(/:\s*$/, ''), L('Quantas medidas ainda faltam analisar.', 'How many measures are still to be analyzed.'), { n: 1, side: 'below' });
      yield* D.note('#grid-assign tbody tr:nth-child(1)', L('Um grupo', 'A group'), L('Cada linha junta os equipamentos de uma planta com o mesmo status de pré-análise.', 'Each row groups the assets of a site with the same pre-analysis status.'), { n: 2, side: 'below', point: false });
      yield* D.note('#grid-assign tbody tr:nth-child(1) td:nth-child(3)', TJ('Pending'), L('As medidas do grupo que faltam analisar.', 'The measures of the group still to be analyzed.'), { n: 3, side: 'below' });
      yield* D.note('#grid-assign tbody tr:nth-child(1) td:nth-child(4)', TJ('Oldest Pending Measure'), L('A mais antiga vem primeiro.', 'The oldest one comes first.'), { n: 4, side: 'below' });
      yield* D.note('#grid-assign tbody tr:nth-child(1) td:nth-child(5)', TJ('Pre-analysis Status'), L('A cor que a pré-análise deu.', 'The color given by the pre-analysis.'), { n: 5, side: 'below' });
      D.clearNotes();
      yield* D.note('#li-assigned_to_me', T('Assigned to me'), L('Nos filtros ao lado, mostra só o que foi atribuído a você.', 'In the side filters, shows only what was assigned to you.'), { n: 6, side: 'right' });
      D.clearNotes();
      yield* openPanel(D, 'assignment-filters', 7, L('Corporação, planta, status e analista.', 'Corporation, site, status and analyst.'));
      yield* D.note('#asf-assigned_to_name', T('Assigned to'), L('Mostra só os grupos de um analista.', 'Shows only the groups of one analyst.'), { n: 8, side: 'below' });
      D.clearNotes();
      yield* D.click('#acc-assignment-filters');
      p.fo = false; D.s.hover = null;
      yield* D.wait(500);
    },
  },
  {
    title: () => L('Exemplo: atribuir a um analista', 'Example: assign to an analyst'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.note('#asg-to-0', TJ('Assigned to'), L('Clique e escolha o analista. O “-” tira a atribuição.', 'Click and choose the analyst. The “-” removes the assignment.'), { n: 1, side: 'below' });
      D.clearNotes();
      yield* pickS2(D, p, 'asg-0', 'asg-0', 1, () => { p.to = { ...p.to, 0: 0 }; });
      yield* toastNote(D, p, 'ok', L('Salva na hora: todos os equipamentos da linha ficam com esse analista.', 'Saved at once: every asset of the row goes to that analyst.'));
      yield* D.note('#asg-az-0', TJ('Analyzer'), L('Abre o Analisador já na medida mais antiga do grupo, só com os equipamentos pendentes.', 'Opens the Analyzer at the oldest measure of the group, with only the pending assets.'), { n: 2, side: 'left' });
      D.clearNotes();
      yield* D.click('#asg-az-0');
      yield* open(D, 'analyzer', AZ_STATE());
      yield* D.wait(700);
    },
  },

  // ------------------------------------------------------------------------------- Resultados
  {
    title: () => L('Resultados: a tela', 'Results: the screen'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      if (p.menuClosed) {
        yield* D.click('#aside-menu-toggle');
        p.menuClosed = false; D.s.hover = null;
        yield* D.wait(500);
      }
      yield* D.note('#aside-results-reports', T('Results'), L('Os relatórios aprovados.', 'The approved reports.'), { n: 1, side: 'right' });
      D.clearNotes();
      yield* D.click('#aside-results-reports');
      yield* open(D, 'results', RESULTS_STATE());
      yield* D.note('#card-list-header', L('A lista', 'The list'), L('Os relatórios aprovados, com a data da aprovação.', 'The approved reports, with the approval date.'), { n: 2, side: 'below' });
      yield* D.note('#locations-pie', L('Por local', 'By location'), L('Com uma planta escolhida nos filtros, clique num local para filtrar.', 'With a site chosen in the filters, click a location to filter.'), { n: 3, side: 'left' });
      yield* D.note('#dates-bars', L('Data de aprovação', 'Approval date'), L('Há quantas semanas foram aprovados. Clique numa barra para filtrar.', 'How many weeks ago they were approved. Click a bar to filter.'), { n: 4, side: 'left' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Resultados: abrir o relatório', 'Results: open the report'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.note('#res-btn-0', T('View'), L('As opções do relatório.', 'The options of the report.'), { n: 1, side: 'left' });
      D.clearNotes();
      yield* D.click('#res-btn-0');
      p.menu = 0; D.s.hover = null;
      yield* D.wait(500);
      yield* D.note('#btn-select-feedback', T('Feedback'), L('Abre o relatório e o retorno sobre ele.', 'Opens the report and the feedback on it.'), { n: 2, side: 'left' });
      yield* D.note('#btn-select-technical-question', T('Technical Question'), L('Abre uma pergunta técnica sobre o equipamento.', 'Opens a technical question about the asset.'), { n: 3, side: 'left' });
      yield* D.note('#btn-select-analyzer', T('Analyzer'), L('Link direto do relatório para o Analisador.', 'Direct link from the report to the Analyzer.'), { n: 4, side: 'left' });
      D.clearNotes();
      yield* D.click('#btn-select-analyzer');
      p.menu = null;
      yield* open(D, 'analyzer', AZ_STATE());
      yield* D.wait(900);
    },
  },
];
