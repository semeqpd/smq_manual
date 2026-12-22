// The timeline of the Coletor 722, physical part: the collector (screen, keys, red key,
// Channel), the accelerometer cable, the case and its strap, the battery, and a hand
// that holds it and turns it on. It stops when the camera reaches the screen: the
// collector's program comes in the next part of the manual.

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
      yield* box(D, 'hand', L('Segure', 'Hold it'), L('Segure o coletor pelo lado, com o polegar na frente.', 'Hold the collector by its side, with the thumb on the front.'), { n: 1, side: 'left' });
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
];
