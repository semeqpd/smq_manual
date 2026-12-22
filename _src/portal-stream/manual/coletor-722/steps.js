// The timeline of the Coletor 722. First the collector itself (screen, keys, red key, Channel), the accelerometer
// cable, the case and its strap, the battery, and the hands that hold it and turn it on. Then the camera stays on
// the screen: the collector's own program (scr.js), in the order of the PDF, with a mark wherever it is touched.

// a box on an item of the screen
const sbox = (D, id, title, text, o = {}) => box(D, X + id, title, text, o);
// the start of a step on the screen: which picture, and the bar on top
function begin(D, f, bar) { kset(D, { kb: 0, bar }); show(D, f); }

const STEPS = [
  // ------------------------------------------------------------------------------- O coletor
  {
    title: () => L('Conheça o coletor', 'Meet the collector'),
    *run(D) {
      if (D.recording) { TRACK.ch = {}; TRACK.ver++; }
      yield* D.wait(1200);
      yield* box(D, 'col', L('Coletor 722', 'Collector 722'), L('Coleta os dados de vibração dos equipamentos da planta.', 'Collects the vibration data of the plant\'s assets.'), { side: 'left' });
      D.clearNotes();
      yield* cam(D, 'front', 1800);
      yield* box(D, 'screen', L('Tela', 'Screen'), L('Sensível ao toque: tudo é feito tocando nela.', 'Touch screen: everything is done by touching it.'), { n: 1, side: 'right' });
      yield* cam(D, 'keys', 1200);
      yield* box(D, 'pwr', L('Botão Power', 'Power key'), L('O botão vermelho liga e desliga o coletor.', 'The red key turns the collector on and off.'), { n: 2, side: 'right' });
      yield* box(D, 'keys', L('Setas, Voltar e Enter', 'Arrows, Back and Enter'), L('Não são usadas para ligar o coletor nem durante a coleta.', 'They are not used to turn the collector on, nor while collecting.'), { n: 3, side: 'right', kind: 'warn' });
      D.clearNotes();
      yield* cam(D, 'top', 1800);
      yield* box(D, 'chan', 'Channel', L('Entrada do cabo do acelerômetro.', 'Input of the accelerometer cable.'), { n: 4, side: 'right' });
      D.clearNotes();
    },
  },
  // ------------------------------------------------------------------------------- Cabo
  {
    title: () => L('Cabo do acelerômetro', 'Accelerometer cable'),
    *run(D) {
      yield* cam(D, 'side', 2400);
      yield* box(D, 'cable', L('Cabo', 'Cable'), L('Liga o acelerômetro ao Channel do coletor.', 'Links the accelerometer to the Channel of the collector.'), { n: 1, side: 'right' });
      yield* box(D, 'sensor', L('Acelerômetro', 'Accelerometer'), L('O sensor: fica fixado no equipamento durante a medição.', 'The sensor: it is fixed on the asset while measuring.'), { n: 2, side: 'right' });
      yield* box(D, 'plug', L('Plugue', 'Plug'), L('Encaixado no Channel, no alto do coletor.', 'Plugged into Channel, on top of the collector.'), { n: 3, side: 'left' });
      D.clearNotes();
      // example: unplugging it
      yield* cam(D, 'coil', 1400);
      kset(D, { plug: 1 }, 3400, 'lin');
      yield* D.wait(1300);
      yield* box(D, 'plug', L('Desconectar', 'Unplug'), L('Puxe o plugue reto para cima.', 'Pull the plug straight up.'), { side: 'left', ms: 2200 });
      D.unnote();
      yield* D.wait(500);
      yield* box(D, 'coil', L('Guardar', 'Store'), L('Desconectado, o cabo pode ser enrolado e guardado.', 'Unplugged, the cable can be coiled and stored.'), { kind: 'ok', side: 'right' });
      D.clearNotes();
    },
  },
  // ------------------------------------------------------------------------------- Capa e cinta
  {
    title: () => L('Capa e cinta', 'Case and strap'),
    *run(D) {
      yield* cam(D, 'over', 1600);
      yield* box(D, 'case', L('Capa', 'Case'), L('Protege o coletor. Ele é usado dentro dela.', 'Protects the collector. It is used inside it.'), { n: 1, side: 'left' });
      D.clearNotes();
      yield* cam(D, 'back', 2800);
      yield* box(D, 'strap', L('Cinta', 'Strap'), L('Presa na capa, para levar o coletor no ombro.', 'Attached to the case, to carry the collector on the shoulder.'), { n: 2, side: 'right' });
      D.clearNotes();
      // example: taking the case off
      yield* cam(D, 'caseOff', 1400);
      yield* kgo(D, { case: 1 }, 3600, 'lin');
      yield* box(D, 'case', L('Capa fora', 'Case off'), L('O coletor sai pela frente; a cinta fica com a capa.', 'The collector comes out of it; the strap stays with the case.'), { side: 'left' });
      D.clearNotes();
    },
  },
  // ------------------------------------------------------------------------------- Bateria
  {
    title: () => L('Bateria trocável', 'Replaceable battery'),
    *run(D) {
      // lifted, to see under it
      kset(D, { bat: 0.2 }, 1100, 'io');
      yield* cam(D, 'bottom', 1800);
      yield* box(D, 'door', L('Porta da bateria', 'Battery door'), L('Embaixo do coletor. Ela desliza para o lado.', 'Under the collector. It slides sideways.'), { n: 1, side: 'right' });
      D.clearNotes();
      // example: changing the battery
      kset(D, { bat: 1 }, 3600, 'lin');
      yield* cam(D, 'bat', 3600);
      yield* box(D, 'bat', L('Bateria', 'Battery'), L('Sai inteira: troque por outra carregada.', 'It comes out whole: change it for a charged one.'), { n: 2, side: 'right' });
      D.clearNotes();
      yield* kgo(D, { bat: 0 }, 3800, 'lin');
      yield* box(D, 'col', L('Pronto', 'Done'), L('Bateria no lugar e porta fechada.', 'Battery in place and door closed.'), { kind: 'ok', side: 'right', ms: 2600 });
      D.clearNotes();
      yield* cam(D, 'caseOff', 1400);
      yield* kgo(D, { case: 0 }, 3600, 'lin');
      yield* box(D, 'case', L('Capa de volta', 'Case back on'), L('Recoloque a capa antes de ir a campo.', 'Put the case back on before going to the field.'), { kind: 'ok', side: 'left', ms: 2800 });
      D.clearNotes();
    },
  },
  // ------------------------------------------------------------------------------- Ligar
  {
    title: () => L('Exemplo: ligar o coletor', 'Example: turn the collector on'),
    *run(D) {
      yield* cam(D, 'handLow', 2000);
      // the hand comes and closes on the case (0 to 0.62 of the hold), then lifts it: the camera goes up with it
      kset(D, { hold: 1 }, 3800, 'lin');
      yield* D.wait(2356);
      yield* cam(D, 'hand', 1444);
      yield* box(D, 'hand', L('Segure', 'Hold it'), L('Segure o coletor com as duas mãos, uma de cada lado, com os polegares na frente.', 'Hold the collector with both hands, one on each side, thumbs on the front.'), { n: 1, side: 'left' });
      D.clearNotes();
      // round the back: the fingers hold it from behind
      yield* cam(D, 'handBack', 2600);
      yield* D.wait(700);
      yield* cam(D, 'press', 2400);
      yield* box(D, 'pwr', L('Botão Power', 'Power key'), L('Pressione o botão vermelho.', 'Press the red key.'), { n: 2, side: 'left', ms: 2400 });
      // the thumb lifts off the face and goes over to the red key
      yield* kgo(D, { thumb: 1 }, 1100, 'lin');
      yield* kgo(D, { press: 1 }, 420, 'lin');
      kset(D, { power: 1 });
      yield* D.wait(240);
      yield* kgo(D, { press: 0 }, 420, 'lin');
      kset(D, { boot: 1 }, 5200, 'lin');
      yield* cam(D, 'held', 1500);
      yield* box(D, 'screen', L('Iniciando', 'Starting'), L('O coletor liga e carrega o programa.', 'The collector turns on and loads its program.'), { n: 3, side: 'right', kind: 'ok' });
      D.clearNotes();
      yield* cam(D, 'screen', 2600);
      kset(D, { login: 1 }, 700);
      yield* D.wait(900);
      yield* box(D, 'screen', L('Tela de login', 'Login screen'), L('Aguarde até a tela de login aparecer.', 'Wait until the login screen shows.'), { side: 'below', kind: 'ok' });
      yield* D.wait(600);
    },
  },
  // ------------------------------------------------------------------------------- Login
  {
    title: () => L('Tela de login', 'Login screen'),
    *run(D) {
      D.clearNotes();
      begin(D, 'login', 0);
      yield* cam(D, 'app', 900);
      yield* sbox(D, 'login', 'Login', L('Seu usuário.', 'Your user.'), { n: 1 });
      yield* sbox(D, 'pwd', 'Password', L('Sua senha. O olho ao lado mostra o que foi digitado.', 'Your password. The eye beside it shows what was typed.'), { n: 2 });
      yield* sbox(D, 'go', L('Prosseguir', 'Continue'), L('Entra no coletor.', 'Signs in to the collector.'), { n: 3 });
      yield* sbox(D, 'clock', L('Relógio', 'Clock'), L('Ajusta a hora do coletor.', 'Sets the time of the collector.'), { n: 4, side: 'above' });
      yield* sbox(D, 'wifi', 'Wi-Fi', L('Conecta o coletor à rede sem fio.', 'Connects the collector to the wireless network.'), { n: 5, side: 'above' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: ajustar a hora', 'Example: set the time'),
    *run(D) {
      begin(D, 'login', 0);
      yield* D.wait(300);
      yield* tap(D, 'clock', 'time');
      yield* sbox(D, 'time-fields', L('Hora, minuto e segundo', 'Hour, minute and second'), L('Toque no campo que está errado.', 'Touch the field that is wrong.'), { side: 'right' });
      D.unnote();
      yield* tap(D, 'time-mm', 'time-kb');
      kset(D, { kb: 1 });
      yield* D.wait(500);
      show(D, 'time-0');
      yield* D.wait(300);
      yield* type(D, 'time-t', '50', 320);
      yield* tap(D, 'time-out');
      kset(D, { kb: 0 }); show(D, 'time-1');
      yield* D.wait(500);
      yield* sbox(D, 'time-save', 'Salvar', L('Toque fora do teclado para fechá-lo e salve.', 'Touch outside the keyboard to close it, then save.'), { side: 'right' });
      D.unnote();
      yield* tap(D, 'time-save', 'login');
      yield* D.wait(700);
      kset(D, { bar: 1 });
      yield* sbox(D, 'b-clock', L('Hora ajustada', 'Time set'), L('Pode levar alguns instantes para a hora mudar.', 'It may take a few moments for the time to change.'), { kind: 'tip', side: 'below' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: conectar ao Wi-Fi', 'Example: connect to the Wi-Fi'),
    *run(D) {
      begin(D, 'login', 1);
      yield* D.wait(300);
      yield* tap(D, 'wifi');
      yield* play(D, 'wifi-scan');
      show(D, 'wifi');
      yield* D.wait(300);
      yield* sbox(D, 'wifi-list', L('Redes disponíveis', 'Available networks'), L('Mostra o sinal e se a rede pede senha.', 'Shows the signal and whether the network asks for a password.'), { n: 1 });
      yield* sbox(D, 'wifi-row', L('Escolha a rede', 'Choose the network'), L('Toque na rede da planta.', 'Touch the network of the plant.'), { n: 2, side: 'below' });
      D.clearNotes();
      yield* tap(D, 'wifi-row', 'wifi-pass');
      kset(D, { kb: 1 });
      yield* D.wait(500);
      yield* sbox(D, 'wifi-field', L('Senha da rede', 'Network password'), L('Digite a senha. **Mostrar** exibe o que foi digitado.', 'Type the password. **Mostrar** shows what was typed.'), { side: 'below', n: 3 });
      D.clearNotes();
      yield* type(D, 'wifi-p', 'planta-demo');
      yield* tap(D, 'wifi-ok');
      kset(D, { kb: 0 });
      yield* play(D, 'wifi-conn');
      show(D, 'wifi-on'); kset(D, { net: 1 });
      yield* D.wait(400);
      yield* sbox(D, 'wifi-state', L('Conectado', 'Connected'), L('O coletor está na rede e com internet.', 'The collector is on the network, with internet.'), { kind: 'ok', side: 'below' });
      D.clearNotes();
      yield* tap(D, 'wifi-close', 'login');
      yield* D.wait(500);
    },
  },
  {
    title: () => L('Exemplo: entrar no coletor', 'Example: sign in to the collector'),
    *run(D) {
      kset(D, { net: 1 });
      begin(D, 'login', 1);
      yield* D.wait(300);
      yield* tap(D, 'login', 'login-kb');
      kset(D, { kb: 1 });
      yield* D.wait(500);
      yield* sbox(D, 'login', 'Login', L('O teclado abre ao tocar no campo. Digite o usuário.', 'The keyboard opens when the field is touched. Type the user.'), { n: 1 });
      D.unnote();
      yield* type(D, 'user', 'usuario.usuario', 130);
      yield* tap(D, 'pwd', 'pwd-kb');
      yield* sbox(D, 'pwd', 'Password', L('Digite a senha.', 'Type the password.'), { n: 2, ms: 1800 });
      D.unnote();
      yield* type(D, 'pass', 'manual-demo', 130);
      yield* tap(D, 'login-out');
      kset(D, { kb: 0 }); show(D, 'login-full');
      yield* D.wait(500);
      yield* sbox(D, 'go', L('Prosseguir', 'Continue'), L('Toque para entrar.', 'Touch to sign in.'), { n: 3, ms: 1800 });
      D.clearNotes();
      yield* tap(D, 'go');
      yield* play(D, 'login-load');
      show(D, 'corp');
      yield* D.wait(700);
    },
  },
  // ------------------------------------------------------------------------------- Configurações
  {
    title: () => L('Depois do login', 'After signing in'),
    *run(D) {
      kset(D, { net: 1 });
      begin(D, 'corp', 2);
      yield* D.wait(400);
      yield* sbox(D, 'corp-menu', L('Configuração', 'Configuration'), L('Parâmetros gerais do coletor.', 'General parameters of the collector.'), { n: 1 });
      yield* sbox(D, 'b-bt', 'Bluetooth', L('Adiciona ou remove dispositivos sem fio.', 'Adds or removes wireless devices.'), { n: 2, side: 'below' });
      yield* sbox(D, 'b-wifi', 'Wi-Fi', L('Mostra se há rede sem fio.', 'Shows whether there is a wireless network.'), { n: 3, side: 'below' });
      yield* sbox(D, 'corp-bat', L('Bateria', 'Battery'), L('A carga do coletor.', 'The charge of the collector.'), { n: 4, side: 'below' });
      yield* sbox(D, 'corp-exit', L('Sair', 'Exit'), L('Volta para a tela de login.', 'Goes back to the login screen.'), { n: 5, side: 'below' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: configurar o coletor', 'Example: configure the collector'),
    *run(D) {
      begin(D, 'corp', 2);
      yield* D.wait(300);
      yield* tap(D, 'corp-menu');
      yield* slide(D, 'conf');
      yield* sbox(D, 'conf-pat', 'Data Collector (PAT)', L('O número de patrimônio, na etiqueta colada ao coletor.', 'The asset number, on the label of the collector.'), { n: 1, side: 'below' });
      D.unnote();
      yield* tap(D, 'conf-pat', 'pat');
      yield* keys(D, 'pat', 6);
      yield* tap(D, 'pat-ok', 'conf-1');
      yield* sbox(D, 'conf-sens', 'Sensitivity (PIEZO)', L('A sensibilidade do acelerômetro.', 'The sensitivity of the accelerometer.'), { n: 2, side: 'below' });
      D.unnote();
      yield* tap(D, 'conf-sens', 'sens');
      yield* keys(D, 'sens', 4);
      yield* tap(D, 'sens-ok', 'conf-2');
      yield* sbox(D, 'conf-save', L('Salvar', 'Save'), L('Toque no disquete para gravar.', 'Touch the diskette to save.'), { n: 3 });
      D.clearNotes();
      yield* tap(D, 'conf-save');
      yield* slide(D, 'corp', 'right');
    },
  },
  // ------------------------------------------------------------------------------- Planta e menu
  {
    title: () => L('Exemplo: escolher a corporação e a planta', 'Example: choose the corporation and the site'),
    *run(D) {
      begin(D, 'corp', 2);
      yield* D.wait(300);
      yield* sbox(D, 'corp-bar', L('Barra de rolagem', 'Scroll bar'), L('Arraste a barra azul até achar a corporação.', 'Drag the blue bar until you find the corporation.'), { side: 'left' });
      D.unnote();
      yield* drag(D, 'corp-bar0', 'corp-bar1', 'corp-s', 16, 75);
      yield* sbox(D, 'corp-semeq', L('Corporação', 'Corporation'), L('Toque nela.', 'Touch it.'), { n: 1, side: 'above', ms: 1800 });
      D.clearNotes();
      yield* tap(D, 'corp-semeq');
      yield* slide(D, 'site');
      yield* sbox(D, 'site-row', L('Planta', 'Site'), L('Faça o mesmo para escolher a planta.', 'Do the same to choose the site.'), { n: 2, side: 'below' });
      D.clearNotes();
      yield* tap(D, 'site-row');
      yield* play(D, 'site-load');
      show(D, 'menu-0');
      yield* D.wait(600);
      yield* sbox(D, 'menu-graph', 'Menu', L('Na primeira vez a planta está vazia: é preciso baixar a árvore e os pontos.', 'The first time the site is empty: its tree and points must be downloaded.'), { side: 'below' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: atualizar os dados', 'Example: update the data'),
    *run(D) {
      begin(D, 'menu-0', 3);
      yield* D.wait(300);
      yield* sbox(D, 'menu-upd', 'Update', L('Baixa a árvore e os pontos da planta. Precisa de internet.', 'Downloads the tree and the points of the site. It needs internet.'), { side: 'above' });
      D.unnote();
      yield* tap(D, 'menu-upd');
      yield* play(D, 'menu-update');
      show(D, 'menu');
      yield* D.wait(500);
      yield* sbox(D, 'menu-graph', L('Dados atualizados', 'Data updated'), L('O gráfico já mostra a situação da planta.', 'The chart already shows the situation of the site.'), { kind: 'ok', side: 'below' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Menu principal', 'Main menu'),
    *run(D) {
      begin(D, 'menu', 3);
      yield* D.wait(300);
      yield* sbox(D, 'menu-graph', L('Progresso da coleta', 'Progress of the collection'), L('**Pending**: a medir. **Measured**: medidos. **Justified**: justificados. **Total**: todos.', '**Pending**: to be measured. **Measured**: done. **Justified**: justified. **Total**: all of them.'), { n: 1, side: 'below' });
      yield* sbox(D, 'menu-line', 'Line chart', L('Abre o gráfico de linha: medições por dia.', 'Opens the line chart: measurements per day.'), { n: 2 });
      yield* sbox(D, 'menu-upd', 'Update', L('Atualiza os dados da planta.', 'Updates the data of the site.'), { n: 3, side: 'above' });
      yield* sbox(D, 'menu-mea', 'Measure', L('Abre a árvore para medir ou justificar.', 'Opens the tree to measure or justify.'), { n: 4, side: 'above' });
      yield* sbox(D, 'menu-send', 'Send', L('Envia os dados coletados. O número é o que falta enviar.', 'Sends the collected data. The number is what is still to be sent.'), { n: 5, side: 'above' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: ver as medições por dia', 'Example: see the measurements per day'),
    *run(D) {
      begin(D, 'menu', 3);
      yield* D.wait(300);
      yield* tap(D, 'menu-line');
      yield* play(D, 'line-load');
      show(D, 'line');
      yield* D.wait(300);
      yield* sbox(D, 'line-graph', L('Gráfico em linha', 'Line chart'), L('O total de medições de cada dia do mês.', 'The total of measurements of each day of the month.'), { n: 1, side: 'below' });
      yield* sbox(D, 'line-month', L('Mês', 'Month'), L('Toque na data para ver outro mês.', 'Touch the date to see another month.'), { n: 2, side: 'below' });
      D.clearNotes();
      yield* tap(D, 'line-month', 'months');
      yield* D.wait(500);
      yield* tap(D, 'months-pick', 'line-2');
      yield* D.wait(1200);
      yield* tap(D, 'menu-bar', 'menu');
      yield* D.wait(500);
    },
  },
  // ------------------------------------------------------------------------------- Coleta
  {
    title: () => L('Tela de coleta', 'Collecting screen'),
    *run(D) {
      begin(D, 'menu', 4);
      yield* D.wait(300);
      yield* tap(D, 'menu-mea');
      yield* play(D, 'meas-load');
      show(D, 'tree');
      yield* D.wait(400);
      yield* sbox(D, 'tree', L('Árvore', 'Tree'), L('Área > Setor > Conjunto > Equipamento > Pontos. Toque em um nível para abri-lo.', 'Area > Sector > Set > Asset > Points. Touch a level to open it.'), { n: 1, side: 'below' });
      D.unnote();
      for (let i = 1; i <= 4; i++) yield* tap(D, 'open' + i, 'open' + i);
      yield* frames(D, 'sc-a', 8, 60);
      yield* D.wait(300);
      yield* sbox(D, 'pts', L('Situação de cada item', 'Status of each item'), L('**P**: pendente. **M**: medido. **J**: justificado.', '**P**: pending. **M**: measured. **J**: justified.'), { n: 2, side: 'above' });
      yield* sbox(D, 'meas-filter', 'Filter', L('Escolhe o que aparece na árvore.', 'Chooses what the tree shows.'), { n: 3 });
      yield* sbox(D, 'meas-just', 'Justify', L('Registra por que não foi possível medir. Vale para qualquer nível.', 'Records why it was not possible to measure. It works for any level.'), { n: 4 });
      yield* sbox(D, 'meas-mea', 'Measure', L('Inicia a medição do ponto selecionado.', 'Starts measuring the selected point.'), { n: 5 });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: filtrar os pendentes', 'Example: filter the pending ones'),
    *run(D) {
      begin(D, 'tree', 4);
      yield* D.wait(300);
      yield* tap(D, 'meas-filter', 'filter');
      yield* sbox(D, 'filter', L('Opções', 'Options'), L('**All**: todos. **Incomplete**: ativos com pontos faltando.', '**All**: everything. **Incomplete**: assets with missing points.'), {});
      D.unnote();
      yield* tap(D, 'filter-pend', 'filter-1');
      yield* tap(D, 'filter-ok');
      yield* play(D, 'filter-load');
      show(D, 'tree-pend');
      yield* D.wait(400);
      yield* sbox(D, 'tree', L('Só os pendentes', 'Only the pending ones'), L('A árvore mostra apenas o que falta medir.', 'The tree shows only what is still to be measured.'), { kind: 'ok', side: 'below' });
      D.unnote();
      yield* tap(D, 'meas-filter2', 'filter-2');
      yield* tap(D, 'filter-ok2');
      yield* play(D, 'filter-load2');
      show(D, 'tree-all');
      yield* D.wait(500);
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: medir com o sensor Bluetooth 3D', 'Example: measure with the Bluetooth 3D sensor'),
    *run(D) {
      begin(D, 'sc-a8', 4);
      yield* D.wait(300);
      yield* sbox(D, 'pt-a', L('Ponto A', 'Point A'), L('Na coleta triaxial, selecione o ponto A.', 'In a triaxial measurement, select point A.'), { n: 1, side: 'above' });
      D.unnote();
      yield* tap(D, 'pt-a', 'pt-a');
      yield* tap(D, 'meas-mea', 'conn');
      yield* sbox(D, 'conn', L('Tipo de coleta', 'Type of measurement'), L('**Cable**: cabo. **Bluetooth**: axial. **Bluetooth 3D**: triaxial.', '**Cable**: cable. **Bluetooth**: axial. **Bluetooth 3D**: triaxial.'), { n: 2 });
      D.unnote();
      yield* tap(D, 'conn-3d', 'conn-3d');
      yield* sbox(D, 'conn-id', 'Sensor ID', L('O número da etiqueta do sensor.', 'The number on the label of the sensor.'), { n: 3 });
      D.unnote();
      yield* tap(D, 'conn-idb', 'sid');
      yield* keys(D, 'sid', 5);
      yield* tap(D, 'sid-ok', 'conn-id');
      yield* tap(D, 'conn-go', 'dir');
      yield* sbox(D, 'dir', L('Posição do sensor', 'Position of the sensor'), L('Toque na figura igual à posição em que ele está fixado.', 'Touch the picture that matches how it is fixed.'), { n: 4 });
      D.unnote();
      yield* drag(D, 'dir-bar0', 'dir-bar1', 'dir-s', 14, 90);
      yield* D.wait(300);
      push(D, 'tap', { x: SCR.taps['dir-bar1'][0], y: SCR.taps['dir-bar1'][1], x1: SCR.taps['dir-bar0'][0], y1: SCR.taps['dir-bar0'][1], ms: 700 });
      yield* D.wait(TAP.down);
      for (let i = 13; i >= 1; i--) { show(D, 'dir-s' + i); yield* D.wait(50); }
      show(D, 'dir');
      yield* D.wait(500);
      yield* tap(D, 'dir-1');
      yield* play(D, 'meas-bt', 1.4);
      show(D, 'done-a');
      yield* D.wait(500);
      yield* sbox(D, 'tree', L('Medido', 'Measured'), L('Os três pontos foram medidos de uma vez. Repita nos outros equipamentos.', 'The three points were measured at once. Repeat it on the other assets.'), { kind: 'ok', side: 'below' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: medir com o cabo', 'Example: measure with the cable'),
    *run(D) {
      begin(D, 'done-a', 4);
      yield* D.wait(300);
      yield* frames(D, 'sc-b', 8, 60);
      yield* D.wait(200);
      yield* tap(D, 'nb', 'nb');
      yield* frames(D, 'sc-c', 8, 60);
      yield* tap(D, 'pt-b', 'pt-b');
      yield* tap(D, 'meas-mea2', 'conn-b');
      yield* tap(D, "conn-cable", "conn-cable");
      yield* sbox(D, 'conn-cable', 'Cable', L('Com o cabo não é preciso informar o número do sensor.', 'With the cable there is no sensor number to type.'), { side: 'right' });
      D.unnote();
      yield* tap(D, 'conn-go2');
      yield* play(D, 'meas-cable', 1.4);
      show(D, 'done-b');
      yield* D.wait(500);
      yield* sbox(D, 'nb2', L('Um ponto por vez', 'One point at a time'), L('O cabo mede só o ponto selecionado: meça também os outros pontos do equipamento.', 'The cable measures only the selected point: measure the other points of the asset too.'), { kind: 'warn', side: 'below' });
      D.clearNotes();
    },
  },
  // ------------------------------------------------------------------------------- Justificativa
  {
    title: () => L('Exemplo: justificar pela lista', 'Example: justify from the list'),
    *run(D) {
      begin(D, 'done-b', 5);
      yield* D.wait(300);
      yield* frames(D, 'sc-d', 8, 60);
      yield* sbox(D, 'nj', L('O que não foi medido', 'What was not measured'), L('Toque no nível: área, setor, conjunto, equipamento ou ponto.', 'Touch the level: area, sector, set, asset or point.'), { n: 1, side: 'below' });
      D.unnote();
      yield* tap(D, 'nj', 'nj');
      yield* tap(D, 'meas-just');
      yield* slide(D, 'just');
      yield* sbox(D, 'just-list', L('Motivos', 'Reasons'), L('Escolha o que melhor descreve o motivo.', 'Choose the one that best describes the reason.'), { n: 2, side: 'below' });
      D.unnote();
      yield* tap(D, 'just-row', 'just-1');
      yield* sbox(D, 'just-save', 'Save', L('Toque no disquete para gravar.', 'Touch the diskette to save.'), { n: 3 });
      D.clearNotes();
      yield* tap(D, 'just-save');
      yield* play(D, 'just-load');
      show(D, 'done-j');
      yield* D.wait(500);
      yield* sbox(D, 'nj2', L('Justificado', 'Justified'), L('Tudo o que está dentro desse nível fica com **J**.', 'Everything inside that level gets **J**.'), { kind: 'ok', side: 'below' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: justificar com um texto', 'Example: justify with a text'),
    *run(D) {
      begin(D, 'done-j', 5);
      yield* D.wait(300);
      yield* frames(D, 'sc-e', 8, 60);
      yield* D.wait(200);
      yield* tap(D, 'nt', 'nt');
      yield* tap(D, 'meas-just2');
      yield* slide(D, 'just-b');
      yield* sbox(D, 'just-act', L('Texto próprio', 'Your own text'), L('Se nenhum motivo da lista servir, toque aqui para escrever.', 'If no reason of the list fits, touch here to write one.'), { n: 1 });
      D.unnote();
      yield* tap(D, 'just-act', 'note');
      yield* tap(D, 'note-field', 'note-kb');
      kset(D, { kb: 1 });
      yield* D.wait(400);
      yield* type(D, 'note-t', 'parada programada', 130);
      yield* sbox(D, 'note-field', 'Note', L('Escreva o motivo e toque em uma área vazia para fechar o teclado.', 'Write the reason and touch an empty area to close the keyboard.'), { n: 2, side: 'below' });
      D.clearNotes();
      yield* tap(D, 'note-out');
      kset(D, { kb: 0 }); show(D, 'note-full');
      yield* D.wait(400);
      yield* tap(D, 'note-save');
      yield* play(D, 'note-load');
      show(D, 'done-n');
      yield* D.wait(500);
      yield* sbox(D, 'nt2', L('Justificado', 'Justified'), L('O texto vai junto no envio dos dados.', 'The text goes along when the data is sent.'), { kind: 'ok', side: 'below' });
      D.clearNotes();
    },
  },
  // ------------------------------------------------------------------------------- Envio
  {
    title: () => L('Exemplo: enviar os dados', 'Example: send the data'),
    *run(D) {
      begin(D, 'done-n', 6);
      yield* D.wait(300);
      yield* tap(D, 'meas-back');
      yield* play(D, 'back-load');
      show(D, 'menu-s');
      yield* D.wait(300);
      yield* sbox(D, 'menu-send', 'Send', L('O número na nuvem é o que falta enviar.', 'The number on the cloud is what is still to be sent.'), { side: 'above' });
      D.unnote();
      yield* tap(D, 'menu-send');
      yield* slide(D, 'send');
      yield* sbox(D, 'send-graph', L('Situação do envio', 'Situation of the data'), L('**Local**: só no coletor. **Sent**: já enviados.', '**Local**: only in the collector. **Sent**: already sent.'), { n: 1, side: 'below' });
      yield* sbox(D, 'send-go', L('Enviar', 'Send'), L('Transmite os dados. Precisa de internet.', 'Sends the data. It needs internet.'), { n: 2 });
      D.clearNotes();
      yield* tap(D, 'send-go');
      yield* play(D, 'sending', 1.6);
      show(D, 'sent');
      yield* D.wait(500);
      yield* sbox(D, 'send-graph', L('Enviado', 'Sent'), L('O gráfico é atualizado. O equipamento com pontos faltando continua no coletor.', 'The chart is updated. The asset with missing points stays in the collector.'), { kind: 'ok', side: 'below' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: excluir uma coleta incompleta', 'Example: delete an incomplete measurement'),
    *run(D) {
      begin(D, 'sent', 6);
      yield* D.wait(300);
      yield* sbox(D, 'send-del', L('Excluir', 'Delete'), L('Apaga os dados locais, para que a coleta seja refeita.', 'Deletes the local data, so that it can be measured again.'), {});
      D.unnote();
      yield* tap(D, 'send-del', 'del');
      yield* sbox(D, 'del-ok', 'OK', L('Confirma. Tudo o que ainda não foi enviado é apagado.', 'Confirms it. Everything not sent yet is deleted.'), { kind: 'warn', side: 'above' });
      D.unnote();
      yield* tap(D, 'del-ok', 'deleted');
      yield* D.wait(500);
      yield* sbox(D, 'send-graph', L('Excluído', 'Deleted'), L('Não há mais dados só no coletor.', 'There is no more data only in the collector.'), { kind: 'ok', side: 'below' });
      D.clearNotes();
    },
  },
  // ------------------------------------------------------------------------------- Suporte
  {
    title: () => L('Suporte técnico SEMEQ', 'SEMEQ technical support'),
    *run(D) {
      begin(D, 'deleted', 6);
      yield* D.wait(300);
      yield* sbox(D, 'b-any', 'AnyDesk', L('Para pedir suporte, toque neste ícone.', 'To ask for support, touch this icon.'), { n: 1, side: 'below' });
      D.unnote();
      yield* tap(D, 'b-any', '@anydesk');
      yield* D.wait(400);
      yield* sbox(D, 'any-num', L('Número do coletor', 'Number of the collector'), L('Informe este número quando o atendente pedir.', 'Tell this number when the support agent asks for it.'), { n: 2, side: 'below' });
      D.clearNotes();
      yield* box(D, null, L('Internet', 'Internet'), L('O suporte precisa de internet. Medir, não: ela só é usada para baixar a árvore, atualizar e enviar os dados.', 'Support needs internet. Measuring does not: it is only used to download the tree, update and send the data.'), { kind: 'tip' });
      yield* D.wait(600);
    },
  },
];
