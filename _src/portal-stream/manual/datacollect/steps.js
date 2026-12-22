// The timeline of the DataCollect manual, in the order of the PDF. Each step starts from its own view (start), so a
// step never depends on the one before it.

// --- what the steps do on the phone ------------------------------------------------------------
const setv = (D, f) => { D.s.v = { ...D.s.v, ...f }; };
const setVal = (D, id, t) => setv(D, { val: { ...(D.s.v.val || {}), [id]: t } });
function start(D, v) { D.s.v = v; D.s.prev = null; D.s.nk = 1; D.s.tap = null; D.s.focus = null; D.s.inner = {}; D.s.innerX = {}; D.clearNotes(); }

// another screen slides in (dir -1: going back)
function* goTo(D, v, dir = 1) {
  D.clearNotes();
  D.s.prev = D.s.v; D.s.v = v; D.s.dir = dir; D.s.nk = 0; D.s.inner = {}; D.s.innerX = {};
  yield* D.tween(300, e => { D.s.nk = e; }, easeOut);
  D.s.prev = null; D.s.nk = 1;
  yield* D.wait(350);
}
// a sheet, a dialog or the drawer (where: 'sheet', or 'top2' over a sheet)
function* openS(D, o, where = 'sheet') {
  setv(D, { [where]: { ...o, k: 0 } });
  yield* D.tween(320, e => { setv(D, { [where]: { ...D.s.v[where], k: e } }); }, easeOut);
  yield* D.wait(250);
}
function* closeS(D, where = 'sheet') {
  D.unnote(); D.s.marks = [];
  yield* D.tween(240, e => { setv(D, { [where]: { ...D.s.v[where], k: 1 - e } }); });
  setv(D, { [where]: null });
  yield* D.wait(250);
}
const setS = (D, f, where = 'sheet') => setv(D, { [where]: { ...D.s.v[where], ...f } });

// a touch on an item; o.long: press and hold; o.dx/dy: drag it
function* touch(D, sel, o = {}) {
  D.unnote();
  if (o.reveal !== false) yield* D.reveal(sel);
  const p = SCREEN.pos(D.s, sel, o.ax ?? 0.5, o.ay ?? 0.5), hold = o.long ? 1000 : o.hold || 110;
  D.s.tap = { x: p.x, y: p.y, t0: D.vt, hold, long: !!o.long, dx: o.dx || 0, dy: o.dy || 0 };
  yield* D.wait(260);
  if (!o.dx && !o.dy) D.s.focus = sel;
  yield* D.wait(hold);
  D.s.focus = null;
  yield* D.wait(o.after ?? 180);
}
const box = (D, sel, title, text, o = {}) => D.note(sel, title, text, { point: false, ...o });

// the soft keyboard comes up, the text is typed with the keys lit, and it goes down
function* typeOn(D, id, text, o = {}) {
  yield* touch(D, o.sel || '#i-' + id);
  setv(D, { foc: id, kb: o.kb || 'abc', kk: 0 });
  yield* D.tween(240, e => setv(D, { kk: e }), easeOut);
  yield* D.reveal(o.sel || '#i-' + id, { margin: 12 });
  let t = '';
  for (const c of text) {
    t += c;
    const key = c.normalize('NFD')[0].toLowerCase();
    setVal(D, id, t); setv(D, { key: key === ' ' ? ' ' : key });
    yield* D.wait(75);
    setv(D, { key: null });
    yield* D.wait(45);
  }
  yield* D.wait(250);
  if (!o.keep) yield* kbDown(D);
}
function* kbDown(D) {
  yield* D.tween(200, e => setv(D, { kk: 1 - e }));
  setv(D, { kb: null, foc: null });
  yield* D.wait(180);
}
// a drop-down list: opens, the option i is touched
function* pick(D, sel, i, set) {
  yield* touch(D, sel);
  setv(D, { dd: sel.slice(1) });
  yield* D.wait(450);
  yield* touch(D, '#dd' + i);
  const text = SCREEN.doc.querySelector('#dd' + i)?.textContent || '';
  setv(D, { dd: null });
  set(text);
  yield* D.wait(250);
}
const pickF = (D, id, i) => pick(D, '#i-' + id, i, t => setVal(D, id, t));

const homeV = (tech, o = {}) => ({ scr: 'home', th: 'b', tech, tab: 'd', corp: 'SEMEQ', plant: PLANT, ...o });
const treeV = (tech, o = {}) => ({ scr: 'tree', th: 'b', tech, open: [], st: {}, ...o });

// --- parts shared by the techniques --------------------------------------------------------------

function* openTree(D, ids) { for (const id of ids) { yield* touch(D, '#n-' + id, { ax: 0.4 }); setv(D, { open: [...D.s.v.open, id] }); yield* D.wait(260); } }

function* levelNote(D, what) {
  yield* box(D, '#n-mot', L('Pressione e segure', 'Press and hold'), L(`Segure o nível desejado: Área, Setor, Conjunto ou Equipamento.`, 'Hold the level you want: Area, Sector, Set or Asset.'), { n: 1 });
  yield* touch(D, '#n-mot', { long: true });
  D.clearNotes();
  yield* openS(D, { id: 'panel', tab: what });
}

// a justification: long press, reason, X
function* justify(D, tech, st) {
  start(D, treeV(tech, { open: OPEN3, st: st || {} }));
  yield* D.wait(600);
  yield* levelNote(D, 'j');
  yield* box(D, '#p-j', L('Aba Justificativa', 'Justification tab'), L('Mostra os motivos disponíveis.', 'Shows the available reasons.'));
  yield* box(D, '#reasons', L('Motivo', 'Reason'), L('Toque em uma das opções da lista.', 'Touch one of the options of the list.'), { n: 1 });
  yield* touch(D, '#r0');
  setS(D, { r: 0 });
  yield* D.wait(500);
  yield* box(D, '#p-up', L('Enviar agora', 'Send now'), L('Atalho para enviar a justificativa logo após escolher o motivo.', 'Shortcut to send the justification right after choosing the reason.'), { n: 2, kind: 'tip' });
  yield* box(D, '#x', L('Concluir', 'Finish'), L('O **X** fecha a tela e conclui a justificativa.', 'The **X** closes the screen and finishes the justification.'), { n: 3 });
  yield* touch(D, '#x');
  yield* closeS(D);
  setv(D, { st: { ...D.s.v.st, mot: { c: 'juser' } } });
  yield* box(D, '#b-mot', L('Justificado', 'Justified'), L('O equipamento fica com a bolinha rosa.', 'The asset gets the pink dot.'), { kind: 'ok' });
  D.clearNotes();
}

// a sensitive: long press, message, up to two pictures and an audio, X
function* sensitive(D, tech, text) {
  start(D, treeV(tech, { open: OPEN3 }));
  yield* D.wait(600);
  yield* levelNote(D, 'j');
  yield* touch(D, '#p-s');
  setS(D, { tab: 's' });
  yield* D.wait(400);
  yield* box(D, '#msg', L('Mensagem', 'Message'), L('Digite o que foi observado no equipamento.', 'Type what was observed on the asset.'), { n: 1 });
  yield* box(D, '#m-pic', L('Imagem', 'Picture'), L('Inclui até duas imagens por mensagem.', 'Adds up to two pictures per message.'), { n: 2 });
  yield* box(D, '#m-mic', L('Áudio', 'Audio'), L('Grava um áudio por mensagem.', 'Records one audio per message.'), { n: 3 });
  yield* box(D, '#snd', L('Enviar mensagem', 'Send message'), L('Inclui a mensagem na sensitiva.', 'Adds the message to the sensitive.'), { n: 4 });
  D.clearNotes();
  yield* touch(D, '#m-pic');
  const kind = tech === 'tel' ? 'thermo' : 'bottle';
  yield* openS(D, { id: 'picker', kind, t: L('Selecionar imagem', 'Select image') }, 'top2');
  yield* touch(D, '#g0');
  yield* closeS(D, 'top2');
  setS(D, { pics: 1 });
  yield* box(D, '#pic0', L('Imagem anexada', 'Picture attached'), L('O **X** sobre ela retira a imagem.', 'The **X** on it removes the picture.'));
  D.clearNotes();
  yield* touch(D, '#m-mic', { hold: 900 });
  setS(D, { aud: true });
  yield* box(D, '#aud', L('Áudio anexado', 'Audio attached'), L('Toque para ouvir. A lixeira apaga.', 'Touch to listen. The trash can deletes it.'));
  D.clearNotes();
  yield* typeOn(D, 'msg', text, { sel: '#msg', keep: true });
  yield* touch(D, '#snd');
  yield* kbDown(D);
  setVal(D, 'msg', '');
  setS(D, { sent: text });
  yield* box(D, '#bub', L('Sensitiva registrada', 'Sensitive recorded'), L('A mensagem aparece com a data e a hora.', 'The message shows with its date and time.'), { kind: 'ok' });
  yield* box(D, '#p-up', L('Enviar agora', 'Send now'), L('Atalho para enviar a sensitiva sem passar pela aba Upload.', 'Shortcut to send the sensitive without the Upload tab.'), { kind: 'tip' });
  yield* box(D, '#x', L('Concluir', 'Finish'), L('O **X** fecha a tela e conclui a ação.', 'The **X** closes the screen and finishes.'));
  yield* touch(D, '#x');
  yield* closeS(D);
  D.clearNotes();
}

// back arrow, Upload tab, the counters, "Enviar dados", and Download again
function* upload(D, tech, cnt, what, where, from, o = {}) {
  start(D, from);
  yield* D.wait(500);
  yield* box(D, '#back', L('Voltar', 'Back'), L('Depois das coletas, volte à página principal.', 'After collecting, go back to the main page.'));
  yield* touch(D, '#back');
  const th = o.th || 'b', tn = TECH[tech].name();
  yield* goTo(D, homeV(tech, { t: tn, th }), -1);
  yield* touch(D, '#t-u');
  setv(D, { tab: 'u', cnt });
  yield* D.wait(500);
  yield* box(D, '#c0', TECH[tech].count(), what, { n: 1 });
  yield* box(D, '#c1', L('Justificativas', 'Justifications'), L('Número de justificativas registradas.', 'Number of justifications recorded.'), { n: 2 });
  yield* box(D, '#c2', L('Sensitivas', 'Sensitives'), L('Quantidade de sensitivas feitas.', 'Number of sensitives made.'), { n: 3 });
  yield* box(D, '#prog', L('Progresso', 'Progress'), L('Mostra o andamento do envio.', 'Shows how the sending is going.'), { n: 4 });
  yield* box(D, '#send', L('Enviar dados', 'Send data'), L('Toque e aguarde até o fim.', 'Touch it and wait until the end.'), { n: 5 });
  D.clearNotes();
  yield* touch(D, '#send');
  const tot = cnt.map(c => +c.split('/')[1]);
  yield* D.tween(2200, e => setv(D, { p: Math.max(1, e * 100), cnt: tot.map(t => `${Math.round(e * t)}/${t}`) }), t => t);
  yield* D.wait(400);
  if (o.summary) return;
  yield* box(D, '#send', L('Enviado', 'Sent'), where, { kind: 'ok' });
  yield* box(D, '#t-d', L('Atualize a árvore', 'Update the tree'), L('Volte à aba Download e baixe a árvore de novo.', 'Go back to the Download tab and download the tree again.'), { kind: 'tip' });
  D.clearNotes();
}

const inPortal = () => L('Os dados já ficam disponíveis para análise no Portal Stream.', 'The data is now available for analysis in Portal Stream.');

// the reader of codes, with the camera and with the keyboard (asset)
function* scanAsset(D, tech) {
  start(D, treeV(tech));
  yield* D.wait(500);
  yield* box(D, '#i-qr', L('Leitor de código', 'Code reader'), L('Localiza o equipamento pela etiqueta.', 'Finds the asset by its label.'), { n: 1 });
  D.clearNotes();
  yield* touch(D, '#i-qr');
  yield* goTo(D, { scr: 'scan', th: 'b', tech, mode: 'c', what: 'e' });
  yield* box(D, '#aim', L('Escaneie', 'Scan'), L('Aponte a câmera para o QR Code ou o código de barras do equipamento.', 'Point the camera at the QR code or barcode of the asset.'), { n: 1 });
  yield* box(D, '#s-kbd', L('Teclado', 'Keyboard'), L('Para digitar o ID do ponto em vez de ler o código.', 'To type the ID of the point instead of reading the code.'), { n: 2 });
  D.clearNotes();
  yield* touch(D, '#s-kbd');
  setv(D, { mode: 'k' });
  yield* D.wait(500);
  yield* box(D, '#i-code', L('Código', 'Code'), L('Digite os números que ficam perto do código.', 'Type the numbers next to the code.'), { n: 1 });
  D.clearNotes();
  yield* typeOn(D, 'code', '000001', { kb: 'num', keep: true });
  yield* touch(D, '#next');
  yield* kbDown(D);
}

// --- thermography and ultrasound: a picture through the camera icon
function* attach(D, sel, kind, i, after) {
  yield* touch(D, sel);
  yield* openS(D, { id: 'picker', kind, t: L('Selecionar imagem', 'Select image') });
  yield* touch(D, '#g' + i);
  yield* closeS(D);
  after();
  yield* D.wait(300);
}
const formV = (tech, o = {}) => ({ scr: 'form', th: 'b', tech, val: tech === 'ult' ? {} : { kind: KINDS()[0] }, ...o });

const STEPS = [
  // ------------------------------------------------------------------------------- Instalar
  {
    title: () => L('Baixar e instalar o aplicativo', 'Download and install the app'),
    *run(D) {
      start(D, { scr: 'store', th: 'b' });
      yield* D.wait(900);
      yield* box(D, '#s-q', L('Busque na loja', 'Search the store'), L('Na loja do Android ou do iOS, busque por **semeq** ou **DataCollect**.', 'In the Android or iOS store, search for **semeq** or **DataCollect**.'), { n: 1 });
      yield* box(D, null, L('Celulares compatíveis', 'Compatible phones'), L('Android 10 ou superior; iOS 17.2 ou superior.', 'Android 10 or later; iOS 17.2 or later.'), { kind: 'tip' });
      D.clearNotes();
      yield* typeOn(D, 'q', 'semeq', { sel: '#s-q' });
      setv(D, { found: true });
      yield* D.wait(500);
      yield* box(D, '#app0', 'SEMEQ - DataCollect', L('Toque no aplicativo do ícone laranja.', 'Touch the app with the orange icon.'), { n: 2 });
      yield* touch(D, '#app0');
      yield* goTo(D, { scr: 'app', th: 'b' });
      yield* box(D, '#inst', L('Instalar', 'Install'), L('Toque e aguarde até o fim da instalação.', 'Touch it and wait for the installation to finish.'), { n: 3 });
      D.clearNotes();
      yield* touch(D, '#inst');
      yield* D.tween(2000, e => setv(D, { inst: e * 100 }), t => t);
      yield* box(D, '#inst', L('Pronto para abrir', 'Ready to open'), L('Se houver uma versão nova na loja, o aplicativo pede a atualização ao ser aberto.', 'If there is a newer version in the store, the app asks for the update when opened.'), { kind: 'ok' });
      D.clearNotes();
    },
  },
  // ------------------------------------------------------------------------------- Login
  {
    title: () => L('Entrar no aplicativo', 'Log in to the app'),
    *run(D) {
      start(D, { scr: 'login', th: 'n' });
      yield* D.wait(600);
      yield* box(D, '#i-user', L('Usuário', 'User'), L('O mesmo do Portal Stream.', 'The same as in Portal Stream.'), { n: 1 });
      yield* box(D, '#i-pass', L('Senha', 'Password'), L('Também a do Portal Stream.', 'Also the one of Portal Stream.'), { n: 2 });
      yield* box(D, '#enter', 'Login', L('Entra e abre a página de Download.', 'Logs in and opens the Download page.'), { n: 3 });
      D.clearNotes();
      yield* typeOn(D, 'user', USER);
      yield* typeOn(D, 'pass', 'xxxxxxxx');
      yield* touch(D, '#enter');
      yield* openS(D, { id: 'dialog', t: 'loc' });
      yield* box(D, '#d-use', L('Durante o uso do app', 'While using the app'), L('Aceite a localização com esta opção. A pergunta só aparece no primeiro uso.', 'Accept the location with this option. The question only shows on the first use.'), { kind: 'warn' });
      yield* touch(D, '#d-use');
      yield* closeS(D);
      yield* goTo(D, homeV('vib', { t: '', corp: '', plant: '' }));
      yield* box(D, null, L('Nada disponível no aplicativo?', 'Nothing available in the app?'), L('Seu usuário precisa de ajuste nas permissões: fale com o responsável da sua conta.', 'Your user needs a change in its permissions: talk to the person in charge of your account.'), { kind: 'warn' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Login no modo empresarial (On-Premise)', 'Log in with the corporate mode (On-Premise)'),
    *run(D) {
      start(D, { scr: 'login', th: 'n' });
      yield* D.wait(500);
      yield* box(D, null, L('Quando usar', 'When to use it'), L('Quando a empresa usa um servidor próprio. Tenha em mãos o QR Code de configuração.', 'When the company uses its own server. Have the setup QR Code at hand.'), { kind: 'tip' });
      yield* box(D, '#mode', L('Mudar o modo', 'Switch the mode'), L('Toque em **mudar para o modo empresarial**.', 'Touch **switch to the corporate mode**.'), { n: 1 });
      yield* touch(D, '#mode');
      setv(D, { sure: true });
      yield* D.wait(400);
      yield* box(D, '#sure', L('Confirme', 'Confirm'), L('O aplicativo pergunta. Toque de novo no mesmo botão.', 'The app asks. Touch the same button again.'), { n: 2 });
      D.clearNotes();
      yield* touch(D, '#mode');
      setv(D, { sure: false, ent: true });
      yield* D.wait(500);
      yield* box(D, '#enter', L('Login bloqueado', 'Login blocked'), L('Só é liberado depois da leitura do QR Code.', 'It is only released after the QR Code is read.'), { kind: 'warn' });
      yield* box(D, '#ent-card', L('Configuração empresarial', 'Corporate setup'), L('Toque para abrir a câmera.', 'Touch it to open the camera.'), { n: 3 });
      D.clearNotes();
      yield* touch(D, '#ent-card');
      yield* openS(D, { id: 'dialog', t: 'cam' });
      yield* box(D, '#d-use', L('Acesso à câmera', 'Access to the camera'), L('Permita, para ler o código.', 'Allow it, to read the code.'));
      yield* touch(D, '#d-use');
      yield* closeS(D);
      yield* goTo(D, { scr: 'qrent', th: 'n' });
      yield* box(D, '#aim', L('Aponte para o QR Code', 'Point at the QR Code'), L('A leitura é automática.', 'It is read automatically.'), { n: 4 });
      D.clearNotes();
      yield* D.tween(900, e => setv(D, { code: Math.max(0.01, e) }));
      yield* D.wait(600);
      yield* goTo(D, { scr: 'login', th: 'n', ent: true, cfg: true }, -1);
      yield* box(D, '#ent-card', L('Configuração concluída.', 'Setup finished.'), L('Agora preencha usuário e senha.', 'Now fill in the user and the password.'), { kind: 'ok' });
      D.clearNotes();
      yield* typeOn(D, 'user', USER);
      yield* typeOn(D, 'pass', 'xxxxxxxx');
      yield* box(D, '#enter', 'Login', L('Toque para entrar.', 'Touch it to log in.'), { n: 5 });
      yield* touch(D, '#enter');
      D.clearNotes();
    },
  },
  {
    title: () => L('Voltar ao modo normal', 'Back to the normal mode'),
    *run(D) {
      start(D, { scr: 'login', th: 'n', ent: true, cfg: true });
      yield* D.wait(500);
      yield* box(D, '#mode', L('Voltar ao modo normal', 'Back to the normal mode'), L('Toque uma vez e toque de novo para confirmar.', 'Touch it once, and again to confirm.'), { n: 1 });
      yield* box(D, '#ent-card', L('A configuração é apagada', 'The setup is erased'), L('Para usar o modo empresarial outra vez, leia o QR Code novamente.', 'To use the corporate mode again, read the QR Code again.'), { kind: 'warn' });
      D.clearNotes();
      yield* touch(D, '#mode');
      yield* D.wait(500);
      yield* touch(D, '#mode');
      setv(D, { ent: false, cfg: false });
      yield* D.wait(500);
      yield* box(D, null, L('QR Code inválido ou expirado?', 'Invalid or expired QR Code?'), L('Peça um novo ao responsável da sua conta.', 'Ask the person in charge of your account for a new one.'), { kind: 'tip' });
      D.clearNotes();
    },
  },
  // ------------------------------------------------------------------------------- Configurações
  {
    title: () => L('Menu de configurações', 'Settings menu'),
    *run(D) {
      start(D, homeV('vib', { t: TECH.vib.name() }));
      yield* D.wait(500);
      yield* box(D, '#menu', L('Menu', 'Menu'), L('Toque no ícone no alto da página principal.', 'Touch the icon at the top of the main page.'));
      yield* touch(D, '#menu');
      yield* openS(D, { id: 'drawer' });
      yield* box(D, '#w-man', L('Manual', 'Manual'), L('Baixa o manual do aplicativo em PDF.', 'Downloads the manual of the app as a PDF.'), { n: 1 });
      yield* box(D, '#w-lang', L('Idioma', 'Language'), L('Troca entre português e inglês. O padrão é o idioma do celular.', 'Switches between Portuguese and English. The default is the language of the phone.'), { n: 2 });
      yield* box(D, '#w-out', L('Sair', 'Log out'), L('Sai da sua conta.', 'Leaves your account.'), { n: 3 });
      yield* box(D, '#w-ver', L('Versão', 'Version'), L('A versão instalada.', 'The installed version.'), { n: 4 });
      yield* box(D, '#w-sun', L('Modo claro ou escuro', 'Light or dark mode'), L('Alterna a aparência do aplicativo.', 'Switches the look of the app.'), { n: 5, side: 'right' });
      yield* closeS(D);
    },
  },
  // ------------------------------------------------------------------------------- Download
  {
    title: () => L('Baixar a árvore da planta', 'Download the tree of the site'),
    *run(D) {
      start(D, homeV('vib', { t: '', corp: '', plant: '' }));
      yield* D.wait(500);
      yield* box(D, null, L('Internet', 'Internet'), L('O celular precisa estar conectado para baixar a árvore.', 'The phone must be connected to download the tree.'), { kind: 'warn' });
      yield* box(D, '#h-corp', L('Corporação', 'Corporation'), L('Escolha a sua empresa.', 'Choose your company.'), { n: 1 });
      yield* box(D, '#h-plant', L('Planta', 'Site'), L('Onde serão feitas as coletas.', 'Where the collections will be made.'), { n: 2 });
      yield* box(D, '#h-tech', L('Técnica', 'Technique'), L('O tipo de coleta: vibração, óleo, temperatura...', 'The type of collection: vibration, oil, temperature...'), { n: 3 });
      D.clearNotes();
      yield* pick(D, '#h-corp', 0, t => setv(D, { corp: t }));
      yield* pick(D, '#h-plant', 0, t => setv(D, { plant: t }));
      yield* pick(D, '#h-tech', 0, t => setv(D, { t }));
      yield* box(D, '#dl', 'Download', L('Toque para baixar a árvore.', 'Touch it to download the tree.'), { n: 4 });
      D.clearNotes();
      yield* touch(D, '#dl');
      yield* openS(D, { id: 'dialog', t: 'near' });
      yield* box(D, '#d-yes', L('Permitir', 'Allow'), L('Aceite, para o aplicativo encontrar os sensores.', 'Accept it, so the app can find the sensors.'), { kind: 'warn' });
      yield* touch(D, '#d-yes');
      yield* closeS(D);
      yield* D.tween(1800, e => setv(D, { dl: e * 100 }), t => t);
      yield* goTo(D, treeV('vib'));
      yield* box(D, '#tree', L('Árvore baixada', 'Tree downloaded'), L('As áreas da planta aparecem na tela.', 'The areas of the site show on the screen.'), { kind: 'ok' });
      D.clearNotes();
    },
  },
  // ------------------------------------------------------------------------------- Filtros
  {
    title: () => L('Filtro Mensal', 'Monthly filter'),
    *run(D) {
      start(D, treeV('vib', { th: 'n', plan: 'm' }));
      yield* D.wait(500);
      yield* box(D, '#i-filter', L('Filtros', 'Filters'), L('Toque no ícone no alto da tela.', 'Touch the icon at the top of the screen.'));
      yield* touch(D, '#i-filter');
      yield* openS(D, { id: 'filter', m: 'm' });
      yield* box(D, '#f-m', L('Mensal', 'Monthly'), L('Só os equipamentos programados para o mês atual. É o padrão após o download.', 'Only the assets planned for the current month. It is the default after the download.'), { n: 1 });
      yield* box(D, '#tg0', L('Não medidos', 'Not measured'), L('Pendentes no planejamento do mês.', 'Pending in the planning of the month.'), { n: 2 });
      yield* box(D, '#tg1', L('Coletados', 'Collected'), L('Com coleta registrada no mês.', 'With a collection recorded in the month.'), { n: 3 });
      yield* box(D, '#tg2', L('Justificados', 'Justified'), L('Com justificativa registrada no mês.', 'With a justification recorded in the month.'), { n: 4 });
      yield* box(D, '#tg3', L('Não Enviados', 'Not Sent'), L('Coletas salvas no celular, ainda não enviadas.', 'Collections saved on the phone, not sent yet.'), { n: 5 });
      yield* box(D, '#tg4', L('Não Finalizados', 'Not Finished'), L('Equipamentos de vibração com só parte dos pontos coletada.', 'Vibration assets with only part of the points collected.'), { n: 6 });
      yield* box(D, '#f-clear', L('Limpar Todos Filtros', 'Clear All Filters'), L('Retira tudo o que foi filtrado.', 'Removes everything that was filtered.'), { n: 7 });
      D.clearNotes();
    },
  },
  {
    title: () => L('Filtro Geral', 'General filter'),
    *run(D) {
      start(D, treeV('vib', { th: 'n', plan: 'm', sheet: { id: 'filter', m: 'm', k: 1 } }));
      yield* D.wait(500);
      yield* touch(D, '#f-g');
      setS(D, { m: 'g' }); setv(D, { plan: 'g' });
      yield* D.wait(400);
      yield* box(D, '#f-g', L('Geral', 'General'), L('Todos os ativos: coletados, justificados e em atraso.', 'All the assets: collected, justified and late.'), { n: 1 });
      yield* box(D, '#tg0', L('Pendentes', 'Pending'), L('Ainda precisam ser medidos.', 'They still have to be measured.'), { n: 2 });
      yield* box(D, '#tg1', L('Coletados', 'Collected'), L('Já coletados e ainda dentro da cadência.', 'Already collected and still within the cadence.'), { n: 3 });
      yield* box(D, '#tg2', L('Justificados', 'Justified'), L('Já justificados e ainda dentro da cadência.', 'Already justified and still within the cadence.'), { n: 4 });
      yield* box(D, '#tg3', L('Não Enviados', 'Not Sent'), L('Salvos no celular, ainda não enviados.', 'Saved on the phone, not sent yet.'), { n: 5 });
      yield* box(D, '#tg4', L('Não Finalizados', 'Not Finished'), L('Com só parte dos pontos de vibração coletada.', 'With only part of the vibration points collected.'), { n: 6 });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: filtrar por rota lógica', 'Example: filter by logical route'),
    *run(D) {
      start(D, treeV('vib', { th: 'n', plan: 'm', sheet: { id: 'filter', m: 'm', k: 1 } }));
      yield* D.wait(500);
      yield* box(D, '#f-route', L('Rota Lógica', 'Logical Route'), L('Escolha uma rota já cadastrada no Portal Stream.', 'Choose a route already registered in Portal Stream.'), { n: 1 });
      D.clearNotes();
      yield* pick(D, '#f-route', 0, t => setS(D, { route: t }));
      yield* box(D, '#f-adv', L('Mais filtros', 'More filters'), L('Este ícone abre os filtros de área, setor e conjunto.', 'This icon opens the filters of area, sector and set.'), { n: 2 });
      D.clearNotes();
      yield* touch(D, '#f-adv');
      setS(D, { adv: true });
      yield* D.wait(500);
      yield* box(D, '#f-area', L('Área', 'Area'), L('Selecione a área desejada.', 'Select the area you want.'), { n: 3 });
      yield* box(D, '#f-sector', L('Setor', 'Sector'), L('Refina a busca, se necessário.', 'Refines the search, if needed.'), { n: 4 });
      yield* box(D, '#f-set', L('Conjunto', 'Set'), L('Refina ainda mais.', 'Refines it further.'), { n: 5 });
      D.clearNotes();
      yield* pick(D, '#f-area', 1, t => setS(D, { area: t }));
      yield* box(D, '#grab', L('Feche os filtros', 'Close the filters'), L('Arraste a tela para baixo.', 'Drag the screen down.'), { kind: 'tip' });
      yield* touch(D, '#grab', { dy: 330, hold: 520, after: 0 });
      yield* closeS(D);
      setv(D, { nf: 1, only: ['a'] });
      yield* box(D, '#i-filter', L('Filtro ativo', 'Filter on'), L('O número mostra que há filtro aplicado.', 'The number shows that a filter is applied.'), { kind: 'ok' });
      D.clearNotes();
    },
  },
  // ------------------------------------------------------------------------------- Vibração
  {
    title: () => L('Vibração: conheça a tela', 'Vibration: meet the screen'),
    *run(D) {
      start(D, treeV('vib'));
      yield* D.wait(500);
      yield* box(D, '#where', L('Onde você está', 'Where you are'), L('Técnica, corporação e planta que foram baixadas.', 'Technique, corporation and site that were downloaded.'), { n: 1 });
      yield* box(D, '#i-qr', L('Leitor de QR Code', 'QR Code reader'), L('Localiza um equipamento pela etiqueta.', 'Finds an asset by its label.'), { n: 2 });
      yield* box(D, '#i-filter', L('Filtros', 'Filters'), L('Escolhem o que aparece na árvore.', 'They choose what the tree shows.'), { n: 3 });
      yield* box(D, '#tree', L('Árvore', 'Tree'), L('Áreas, setores, conjuntos, equipamentos e pontos da planta.', 'Areas, sectors, sets, assets and points of the site.'), { n: 4 });
      D.clearNotes();
    },
  },
  {
    title: () => L('Navegar na árvore', 'Browse the tree'),
    *run(D) {
      start(D, treeV('vib'));
      yield* D.wait(500);
      yield* box(D, '#n-a', L('Toque para abrir', 'Touch to open'), L('Cada toque no nome abre o nível de baixo.', 'Each touch on the name opens the level below.'));
      D.clearNotes();
      yield* openTree(D, ['a', 'a1', 'm1', 'mot']);
      yield* box(D, '#n-p1', L('Pontos', 'Points'), L('Dentro do equipamento ficam os pontos cadastrados.', 'Inside the asset are its registered points.'), { n: 1 });
      D.clearNotes();
      yield* openTree(D, ['p1']);
      yield* box(D, '#n-p1v', L('V: vertical', 'V: vertical'), L('Uma das três direções do ponto.', 'One of the three directions of the point.'), { n: 1 });
      yield* box(D, '#n-p1h', L('H: horizontal', 'H: horizontal'), '', { n: 2 });
      yield* box(D, '#n-p1a', L('A: axial', 'A: axial'), '', { n: 3 });
      yield* box(D, '#n-mot', L('Para recolher', 'To collapse'), L('Toque de novo no mesmo nome.', 'Touch the same name again.'), { kind: 'tip' });
      D.clearNotes();
      yield* touch(D, '#n-mot', { ax: 0.4 });
      setv(D, { open: OPEN3 });
      yield* D.wait(900);
    },
  },
  {
    title: () => L('Achar o ponto por QR Code ou teclado', 'Find the point by QR Code or keyboard'),
    *run(D) {
      yield* scanAsset(D, 'vib');
      yield* goTo(D, treeV('vib', { open: [...OPEN3, 'mot'] }), -1);
      yield* box(D, '#n-mot', L('Árvore aberta no equipamento', 'Tree open at the asset'), L('Pelo QR Code o resultado é o mesmo.', 'With the QR Code the result is the same.'), { kind: 'ok' });
      yield* box(D, null, L('Etiquetas', 'Labels'), L('O QR Code só funciona se os equipamentos da planta estiverem etiquetados.', 'The QR Code only works if the assets of the site are labeled.'), { kind: 'warn' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: coleta triaxial', 'Example: triaxial collection'),
    *run(D) {
      start(D, treeV('vib', { open: [...OPEN3, 'mot'] }));
      yield* D.wait(500);
      yield* box(D, null, 'Bluetooth', L('Ative o Bluetooth do celular antes de começar.', 'Turn on the Bluetooth of the phone before you start.'), { kind: 'warn' });
      yield* box(D, '#n-p1', L('Triaxial', 'Triaxial'), L('Um toque no ponto mede V, H e A ao mesmo tempo.', 'One touch on the point measures V, H and A at the same time.'), { n: 1 });
      D.clearNotes();
      yield* touch(D, '#n-p1', { ax: 0.4 });
      yield* openS(D, { id: 'sensors' });
      yield* box(D, '#sensor', L('Sensores disponíveis', 'Available sensors'), L('Toque no sensor que será usado.', 'Touch the sensor to be used.'), { n: 2 });
      D.clearNotes();
      yield* touch(D, '#sensor');
      yield* closeS(D);
      yield* openS(D, { id: 'transmit', p: 0 });
      yield* D.tween(1200, e => setS(D, { p: 19 * e }), t => t);
      yield* box(D, '#t-prog', L('A coleta começa sozinha', 'The collection starts by itself'), L('A barra mostra a transmissão dos dados.', 'The bar shows the data being transmitted.'), { n: 3 });
      yield* box(D, '#t-info', L('Sensor', 'Sensor'), L('Bateria e número do sensor conectado.', 'Battery and number of the connected sensor.'), { n: 4 });
      yield* box(D, '#poss', L('Posição do sensor', 'Position of the sensor'), L('Toque na figura igual à instalação. Sem isso a coleta não termina.', 'Touch the picture that matches the installation. Without it the collection does not finish.'), { n: 5 });
      D.clearNotes();
      yield* touch(D, '#pos2');
      setS(D, { pos: 2 });
      yield* D.tween(1800, e => setS(D, { p: 19 + 81 * e }), t => t);
      yield* D.wait(300);
      yield* closeS(D);
      yield* openS(D, { id: 'done', pt: 'M1OC' });
      yield* box(D, '#ok-msg', L('Sucesso', 'Success'), L('Os dados do ponto foram lidos.', 'The data of the point was read.'), { kind: 'ok' });
      yield* box(D, '#to-send', L('Ir para Envio', 'Go to Sending'), L('Abre a aba Upload para enviar agora.', 'Opens the Upload tab to send now.'), { n: 1 });
      yield* box(D, '#x', L('Nova coleta', 'New collection'), L('O **X** volta à árvore.', 'The **X** goes back to the tree.'), { n: 2 });
      yield* touch(D, '#x');
      yield* closeS(D);
      setv(D, { st: { p1: { c: 'rec', n: 3 } } });
      yield* D.wait(1200);
    },
  },
  {
    title: () => L('Exemplo: coleta unidirecional', 'Example: one-direction collection'),
    *run(D) {
      start(D, treeV('vib', { open: [...OPEN3, 'mot'] }));
      yield* D.wait(500);
      yield* box(D, '#n-p1', L('Unidirecional', 'One direction'), L('Cada direção é medida sozinha. Toque no ponto para ver as três.', 'Each direction is measured alone. Touch the point to see the three of them.'), { n: 1 });
      D.clearNotes();
      yield* openTree(D, ['p1']);
      yield* box(D, '#n-p1v', L('Escolha a direção', 'Choose the direction'), L('Um toque em V, H ou A inicia a coleta dela.', 'One touch on V, H or A starts its collection.'), { n: 2 });
      D.clearNotes();
      yield* touch(D, '#n-p1v');
      yield* openS(D, { id: 'sensors' });
      yield* touch(D, '#sensor');
      yield* closeS(D);
      yield* openS(D, { id: 'transmit', p: 0 });
      yield* touch(D, '#pos1');
      setS(D, { pos: 1 });
      yield* D.tween(1800, e => setS(D, { p: 100 * e }), t => t);
      yield* closeS(D);
      yield* openS(D, { id: 'done', pt: 'V' });
      yield* D.wait(700);
      yield* touch(D, '#x');
      yield* closeS(D);
      setv(D, { st: { p1v: { c: 'rec', n: 1 } } });
      yield* box(D, '#n-p1v', L('V coletada', 'V collected'), L('Repita em H e em A.', 'Do the same for H and A.'), { kind: 'ok' });
      yield* box(D, null, L('Os três eixos são obrigatórios', 'The three axes are mandatory'), L('Se algum não puder ser coletado, justifique.', 'If one of them cannot be collected, justify it.'), { kind: 'warn' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Vibração: enviar os dados', 'Vibration: send the data'),
    *run(D) {
      yield* upload(D, 'vib', ['0/3', '0/1', '0/1'], L('Total de coletas feitas.', 'Total of collections made.'), inPortal(), treeV('vib', { open: [...OPEN3, 'mot'], st: { p1: { c: 'rec', n: 3 } } }));
    },
  },
  {
    title: () => L('Indicadores de coleta', 'Collection indicators'),
    *run(D) {
      const all = {};
      for (const p of ['p1', 'p2']) { all[p] = { c: 'rec', n: 3 }; for (const d of 'vha') all[p + d] = { c: 'rec', n: 1 }; }
      start(D, treeV('vib', { open: [...OPEN3, 'mot', 'p1', 'p2'], st: all }));
      yield* D.wait(500);
      yield* box(D, '#n-p1v', L('Bolinha com número', 'Dot with a number'), L('Mostra quantas coletas foram feitas ali.', 'Shows how many collections were made there.'), { n: 1 });
      yield* box(D, '#n-p1', L('Ponto: 3', 'Point: 3'), L('Uma coleta triaxial vale 3: V, H e A.', 'One triaxial collection counts 3: V, H and A.'), { n: 2 });
      yield* box(D, '#n-mot', L('Equipamento: 6', 'Asset: 6'), L('Dois pontos com coleta triaxial: 3 + 3.', 'Two points with a triaxial collection: 3 + 3.'), { n: 3 });
      yield* box(D, '#n-a', L('Níveis acima', 'Levels above'), L('Também somam as coletas de baixo.', 'They also add up the collections below.'), { n: 4 });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: justificar um equipamento', 'Example: justify an asset'),
    *run(D) { yield* justify(D, 'vib'); },
  },
  {
    title: () => L('Exemplo: justificar pontos', 'Example: justify points'),
    *run(D) {
      start(D, treeV('vib', { open: [...OPEN3, 'mot'] }));
      yield* D.wait(500);
      yield* box(D, '#n-p1', L('Pressione e segure o ponto', 'Press and hold the point'), L('Para quando não dá para coletar todos os pontos.', 'For when not all the points can be collected.'));
      yield* touch(D, '#n-p1', { long: true });
      yield* goTo(D, treeV('vib', { scr: 'points', pts: {} }));
      yield* box(D, '#pc1', L('Pontos e direções', 'Points and directions'), L('Marque o ponto ou só as direções que serão justificadas.', 'Tick the point, or only the directions to be justified.'), { n: 1 });
      D.clearNotes();
      for (const k of ['v', 'a']) { yield* touch(D, '#k-' + k, { ax: 0.13 }); setv(D, { pts: { ...D.s.v.pts, [k]: 1 } }); yield* D.wait(150); }
      yield* touch(D, '#k-p2', { ax: 0.1 });
      setv(D, { pts: { ...D.s.v.pts, p2: 1 } });
      yield* box(D, '#k-p2', L('Ponto inteiro', 'Whole point'), L('Marcar o ponto já inclui H, V e A.', 'Ticking the point already includes H, V and A.'), { kind: 'tip' });
      yield* box(D, '#pick-j', L('Selecione a justificativa', 'Select the justification'), L('Abre a lista de motivos.', 'Opens the list of reasons.'), { n: 2 });
      D.clearNotes();
      yield* touch(D, '#pick-j');
      yield* openS(D, { id: 'panel', tab: 'j' });
      yield* touch(D, '#r1');
      setS(D, { r: 1 });
      yield* box(D, '#r1', L('Motivo escolhido', 'Reason chosen'), L('Feche para voltar à árvore.', 'Close it to go back to the tree.'), { n: 1 });
      yield* touch(D, '#x');
      yield* closeS(D);
      yield* goTo(D, treeV('vib', { open: [...OPEN3, 'mot', 'p1'], st: { p1v: { c: 'juser' }, p1a: { c: 'juser' }, p2: { c: 'juser' } } }), -1);
      yield* D.wait(1500);
    },
  },
  {
    title: () => L('Exemplo: registrar uma sensitiva', 'Example: record a sensitive'),
    *run(D) { yield* sensitive(D, 'vib', L('Ruido no mancal', 'Noise in the bearing')); },
  },
  // ------------------------------------------------------------------------------- Óleo
  {
    title: () => L('Óleo: conheça a tela', 'Oil: meet the screen'),
    *run(D) {
      start(D, treeV('oil'));
      yield* D.wait(500);
      yield* box(D, '#i-base', 'Baseline', L('Relaciona uma amostra a um lubrificante.', 'Relates a sample to a lubricant.'), { n: 1 });
      yield* box(D, '#i-qr', L('Leitor de QR Code', 'QR Code reader'), L('Localiza um equipamento pela etiqueta.', 'Finds an asset by its label.'), { n: 2 });
      yield* box(D, '#i-filter', L('Filtros', 'Filters'), L('Escolhem o que aparece na árvore.', 'They choose what the tree shows.'), { n: 3 });
      yield* box(D, '#tree', L('Árvore', 'Tree'), L('Os equipamentos da planta.', 'The assets of the site.'), { n: 4 });
      D.clearNotes();
    },
  },
  {
    title: () => L('Óleo: selecionar o equipamento', 'Oil: select the asset'),
    *run(D) {
      start(D, treeV('oil'));
      yield* D.wait(500);
      yield* box(D, '#tree', L('Pela árvore', 'From the tree'), L('Abra os níveis e toque uma vez no equipamento.', 'Open the levels and touch the asset once.'));
      D.clearNotes();
      yield* openTree(D, OPEN3);
      yield* D.wait(500);
      yield* scanAsset(D, 'oil');
      yield* goTo(D, { scr: 'sample', th: 'b', tech: 'oil', val: {} });
      yield* box(D, '#s-where', L('Equipamento selecionado', 'Asset selected'), L('Pela árvore, pelo QR Code ou pelo teclado, a tela de vínculo se abre.', 'From the tree, the QR Code or the keyboard, the link screen opens.'), { kind: 'ok' });
      yield* box(D, null, L('Etiquetas', 'Labels'), L('O QR Code só funciona se os equipamentos da planta estiverem etiquetados.', 'The QR Code only works if the assets of the site are labeled.'), { kind: 'warn' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: vincular uma amostra', 'Example: link a sample'),
    *run(D) {
      start(D, treeV('oil', { open: OPEN3 }));
      yield* D.wait(500);
      yield* touch(D, '#n-mot', { ax: 0.4 });
      yield* goTo(D, { scr: 'sample', th: 'b', tech: 'oil', val: {} });
      yield* box(D, '#s-smp', L('Amostra', 'Sample'), L('O código de barras do frasco. Toque na câmera para ler.', 'The barcode of the bottle. Touch the camera to read it.'), { n: 1 });
      yield* box(D, '#s-at', L('Ponto da coleta', 'Collection point'), L('De onde o óleo foi retirado.', 'Where the oil was taken from.'), { n: 2 });
      D.clearNotes();
      yield* touch(D, '#b-cam');
      yield* goTo(D, { scr: 'scan', th: 'b', tech: 'oil', mode: 'c', what: 's' });
      yield* box(D, '#s-kbd', L('Ou digite', 'Or type it'), L('O teclado também serve para informar o número da amostra.', 'The keyboard can also be used to enter the sample number.'), { kind: 'tip' });
      D.clearNotes();
      yield* D.tween(900, e => setv(D, { code: Math.max(0.01, e) }));
      yield* D.wait(600);
      yield* goTo(D, { scr: 'sample', th: 'b', tech: 'oil', val: { smp: '000025' } }, -1);
      yield* touch(D, '#at0');
      setv(D, { at: 0 });
      yield* D.wait(300);
      yield* box(D, '#yes', L('Confirme', 'Confirm'), L('Revise os dados e toque em **Sim**.', 'Check the data and touch **Yes**.'), { n: 3 });
      yield* touch(D, '#yes');
      yield* goTo(D, treeV('oil', { open: OPEN3, st: { mot: { c: 'rec', n: 1 } } }), -1);
      yield* box(D, '#n-mot', L('Amostra vinculada', 'Sample linked'), L('O número 1 indica um vínculo no equipamento.', 'The number 1 shows one link on the asset.'), { kind: 'ok' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: excluir um vínculo', 'Example: delete a link'),
    *run(D) {
      start(D, treeV('oil', { open: OPEN3, st: { mot: { c: 'rec', n: 1 } } }));
      yield* D.wait(500);
      yield* box(D, '#n-mot', L('Pressione e segure', 'Press and hold'), L('Um toque longo no equipamento abre as opções.', 'A long touch on the asset opens the options.'), { n: 1 });
      yield* touch(D, '#n-mot', { long: true });
      D.clearNotes();
      yield* openS(D, { id: 'panel', tab: 'j' });
      yield* box(D, '#p-m', L('Medidas', 'Measures'), L('Mostra os vínculos já feitos.', 'Shows the links already made.'));
      yield* touch(D, '#p-m');
      setS(D, { tab: 'm' });
      yield* D.wait(400);
      yield* box(D, '#card', L('Vínculo', 'Link'), L('Número da amostra e ponto da coleta. Arraste para a esquerda.', 'Sample number and collection point. Drag it to the left.'), { n: 1 });
      D.clearNotes();
      yield* touch(D, '#card', { ax: 0.75, dx: -90, hold: 420, after: 0 });
      yield* D.tween(220, e => setS(D, { sw: e }), easeOut);
      yield* box(D, '#trash', L('Lixeira', 'Trash can'), L('Toque para excluir.', 'Touch it to delete.'), { n: 2, side: 'right' });
      D.clearNotes();
      yield* touch(D, '#trash');
      setS(D, { gone: true });
      yield* D.wait(300);
      yield* box(D, '#none', L('Vínculo excluído', 'Link deleted'), '', { kind: 'ok' });
      yield* box(D, null, L('Só antes do Upload', 'Only before the Upload'), L('Depois do envio, os vínculos não aparecem mais em Medidas.', 'After sending, the links no longer show in Measures.'), { kind: 'warn' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Óleo: indicadores de coleta', 'Oil: collection indicators'),
    *run(D) {
      start(D, treeV('oil', { open: OPEN3, st: { mot: { c: 'jsys' }, bom: { c: 'jsys', n: 1 }, red: { c: 'jsys' }, ven: { c: 'jsys' } } }));
      yield* D.wait(500);
      yield* box(D, '#n-bom', L('Bolinha com número', 'Dot with a number'), L('Quantos vínculos foram feitos no equipamento.', 'How many links were made on the asset.'), { n: 1 });
      yield* box(D, '#n-a', L('Níveis acima', 'Levels above'), L('Somam os vínculos de baixo.', 'They add up the links below.'), { n: 2 });
      D.clearNotes();
    },
  },
  {
    title: () => L('Óleo: justificativa', 'Oil: justification'),
    *run(D) { yield* justify(D, 'oil'); },
  },
  {
    title: () => L('Óleo: sensitiva', 'Oil: sensitive'),
    *run(D) { yield* sensitive(D, 'oil', L('Oleo escuro', 'Dark oil')); },
  },
  {
    title: () => L('Exemplo: enviar uma baseline', 'Example: send a baseline'),
    *run(D) {
      start(D, treeV('oil'));
      yield* D.wait(500);
      yield* box(D, null, L('O que é a baseline', 'What the baseline is'), L('A referência do lubrificante novo, antes do uso: limpo e com todas as propriedades.', 'The reference of the new lubricant, before use: clean and with all its properties.'), { kind: 'tip' });
      yield* touch(D, '#i-base');
      yield* goTo(D, { scr: 'base', th: 'b', tech: 'oil', val: {} });
      yield* box(D, '#fd-smp', L('Amostra', 'Sample'), L('Número da amostra que recebe a baseline.', 'Number of the sample that gets the baseline.'), { n: 1 });
      yield* box(D, '#fd-lot', L('Lote', 'Batch'), L('Número do lote do lubrificante.', 'Batch number of the lubricant.'), { n: 2 });
      yield* box(D, '#fd-mkr', L('Fabricante', 'Manufacturer'), L('Lista dos fabricantes disponíveis.', 'List of the available manufacturers.'), { n: 3 });
      yield* box(D, '#fd-lub', L('Lubrificante', 'Lubricant'), L('Lista dos lubrificantes disponíveis.', 'List of the available lubricants.'), { n: 4 });
      yield* box(D, '#d-fab', L('Fabricação', 'Manufactured'), L('Data de fabricação do lubrificante.', 'Date the lubricant was made.'), { n: 5 });
      yield* box(D, '#d-due', L('Validade', 'Expires'), L('Data de validade.', 'Expiry date.'), { n: 6 });
      D.clearNotes();
      yield* typeOn(D, 'smp', '000025', { kb: 'num' });
      yield* typeOn(D, 'lot', '123', { kb: 'num' });
      yield* pickF(D, 'mkr', 0);
      yield* pickF(D, 'lub', 1);
      yield* touch(D, '#d-fab', { ax: 0.95 });
      setVal(D, 'fab', '01/12/2026');
      yield* touch(D, '#d-due', { ax: 0.95 });
      setVal(D, 'due', '01/12/2028');
      yield* D.wait(300);
      yield* box(D, '#send', L('Enviar dados', 'Send data'), L('Conclui o envio da baseline.', 'Finishes sending the baseline.'), { kind: 'ok' });
      yield* touch(D, '#send');
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: registrar o transporte (Tracking)', 'Example: record the shipping (Tracking)'),
    *run(D) {
      start(D, treeV('oil', { th: 'n', truck: true, st: { ven: { c: 'jsys' } } }));
      yield* D.wait(500);
      yield* box(D, '#i-truck', 'Tracking', L('Registra e acompanha o envio das amostras ao laboratório.', 'Records and follows the shipping of the samples to the laboratory.'));
      yield* touch(D, '#i-truck');
      yield* goTo(D, { scr: 'track', th: 'n', pg: 1, pick: [], val: {} });
      yield* box(D, '#cards', L('Selecionar amostras', 'Select samples'), L('Toque em cada amostra que vai no pacote.', 'Touch each sample that goes in the package.'), { n: 1 });
      D.clearNotes();
      for (const i of [1, 2]) { yield* touch(D, '#cd' + i); setv(D, { pick: [...D.s.v.pick, i] }); yield* D.wait(200); }
      yield* box(D, '#go', L('Criar Novo Pacote', 'Create New Package'), L('Confira as amostras e toque.', 'Check the samples and touch it.'), { n: 2 });
      yield* touch(D, '#go');
      yield* goTo(D, { ...D.s.v, pg: 2 });
      yield* box(D, '#tf-car', L('Transportadora', 'Carrier'), L('Meio de transporte utilizado.', 'Means of transport used.'), { n: 1 });
      yield* box(D, '#tf-code2', L('Código de rastreio', 'Tracking code'), L('Informado no envio.', 'Given when shipping.'), { n: 2 });
      yield* box(D, '#tf-date', L('Data', 'Date'), L('Dia da postagem.', 'Day it was posted.'), { n: 3 });
      D.clearNotes();
      yield* pick(D, '#i-car', 0, t => setVal(D, 'car', t));
      yield* typeOn(D, 'code2', '1234abcd5678');
      yield* touch(D, '#i-date', { ax: 0.93 });
      setVal(D, 'date', '22/12/2026');
      yield* D.wait(400);
      yield* touch(D, '#go');
      yield* goTo(D, { ...D.s.v, pg: 3 });
      yield* box(D, '#rev', L('Revisar pacote', 'Review the package'), L('Confira os dados e as amostras.', 'Check the data and the samples.'), { n: 1 });
      yield* box(D, '#go', L('Enviar Pacote', 'Send Package'), L('Conclui o registro.', 'Finishes the record.'), { kind: 'ok' });
      yield* touch(D, '#go');
      D.clearNotes();
    },
  },
  {
    title: () => L('Óleo: enviar, ver o resumo e exportar', 'Oil: send, see the summary and export'),
    *run(D) {
      yield* upload(D, 'oil', ['0/2', '0/0', '0/0'], L('Quantidade de vínculos feitos.', 'Number of links made.'), '', treeV('oil', { open: OPEN3, st: { mot: { c: 'rec', n: 1 }, bom: { c: 'rec', n: 1 } } }), { summary: true });
      setv(D, { cnt: ['1/2', '0/0', '0/0'] });
      yield* openS(D, { id: 'summary' });
      yield* box(D, '#sm-ok', L('Enviadas', 'Sent'), L('Amostras que chegaram com sucesso.', 'Samples that arrived successfully.'), { n: 1 });
      yield* box(D, '#sm-no', L('Não enviadas', 'Not sent'), L('Mostra o equipamento e o motivo.', 'Shows the asset and the reason.'), { n: 2 });
      yield* box(D, '#sm-pdf', L('Exportar', 'Export'), L('Gera um relatório em PDF com o resumo.', 'Makes a PDF report with the summary.'), { n: 3 });
      yield* touch(D, '#sm-pdf');
      D.clearNotes();
      yield* openS(D, { id: 'share' }, 'top2');
      yield* box(D, '#sh-f', L('Relatório em PDF', 'PDF report'), L('Fica salvo em Downloads/DataCollect e pode ser compartilhado.', 'It is saved in Downloads/DataCollect and can be shared.'), { kind: 'ok' });
      yield* closeS(D, 'top2');
      yield* touch(D, '#sm-x');
      yield* closeS(D);
      yield* box(D, '#t-d', L('Atualize a árvore', 'Update the tree'), L('Volte à aba Download e baixe a árvore de novo.', 'Go back to the Download tab and download the tree again.'), { kind: 'tip' });
      yield* box(D, null, 'SemeqLab', L('As amostras enviadas já ficam disponíveis no sistema do laboratório.', 'The samples sent are now available in the system of the laboratory.'), { kind: 'tip' });
      D.clearNotes();
    },
  },
  // ------------------------------------------------------------------------------- Termografia
  {
    title: () => L('Termografia: baixar a árvore', 'Thermography: download the tree'),
    *run(D) {
      start(D, homeV('tmp', { t: '', mode: null }));
      yield* D.wait(500);
      yield* box(D, '#h-tech', L('Técnica', 'Technique'), L('Escolha **TEMPERATURA**.', 'Choose **TEMPERATURE**.'), { n: 1 });
      D.clearNotes();
      yield* pick(D, '#h-tech', 2, t => setv(D, { t, mode: '' }));
      yield* box(D, '#h-mode', L('Modo', 'Mode'), L('Aparece só na termografia: elétrica ou mecânica.', 'It only shows for thermography: electrical or mechanical.'), { n: 2 });
      D.clearNotes();
      yield* pick(D, '#h-mode', 0, t => setv(D, { mode: t }));
      yield* box(D, '#dl', 'Download', L('Com internet, toque e aguarde a árvore.', 'With internet, touch it and wait for the tree.'), { n: 3 });
      D.clearNotes();
      yield* touch(D, '#dl');
      yield* D.tween(1600, e => setv(D, { dl: e * 100 }), t => t);
      yield* goTo(D, treeV('tel'));
      yield* D.wait(1200);
    },
  },
  {
    title: () => L('Termografia: tipo de coleta', 'Thermography: collection type'),
    *run(D) {
      start(D, formV('tel', { th: 'n' }));
      yield* D.wait(500);
      yield* box(D, '#fd-kind', L('Tipo de Coleta', 'Collection Type'), L('Define o que precisa ser preenchido.', 'Sets what has to be filled in.'));
      yield* touch(D, '#i-kind');
      setv(D, { dd: 'i-kind' });
      yield* D.wait(400);
      yield* box(D, '#dd0', L('Intervenção', 'Intervention'), L('O padrão: todas as informações são preenchidas.', 'The default: all the information is filled in.'), { n: 1 });
      yield* box(D, '#dd1', L('Coleta normal', 'Normal collection'), L('Sinaliza que está tudo como esperado. Os outros campos são opcionais.', 'Shows that all is as expected. The other fields are optional.'), { n: 2 });
      yield* box(D, '#dd2', L('Coleta normal com evidência', 'Normal collection with evidence'), L('Todos os campos são obrigatórios. Use quando for preciso gerar laudo.', 'All the fields are mandatory. Use it when a report has to be issued.'), { n: 3 });
      D.clearNotes();
      yield* touch(D, '#dd0');
      setv(D, { dd: null });
      yield* D.wait(500);
    },
  },
  {
    title: () => L('Termografia elétrica: campos', 'Electrical thermography: fields'),
    *run(D) {
      start(D, formV('tel', { fases: ['R'] }));
      yield* D.wait(500);
      const f = [
        ['#fd-cam', L('Tipo de câmera', 'Camera type'), L('Modelo da câmera termográfica.', 'Model of the thermal camera.')],
        ['#fd-temp', L('Temperatura ambiente', 'Ambient temperature'), L('Em °C, entre 33 e 35.', 'In °C, between 33 and 35.')],
        ['#fd-load', L('Carga Estimada', 'Estimated Load'), L('De 40 a 90, com o equipamento funcionando.', 'From 40 to 90, with the asset running.')],
        ['#fd-wind', L('Velocidade do vento', 'Wind speed'), L('No momento da medição. Máximo de 7 m/s.', 'At the time of the measurement. Maximum of 7 m/s.')],
        ['#fd-obs', L('Observação', 'Notes'), L('Texto livre.', 'Free text.')],
        ['#phases', 'R - S - T', L('As três fases do sistema elétrico. Marque as medidas.', 'The three phases of the electrical system. Tick the ones measured.')],
        ['#fd-curR', L('Corrente', 'Current'), L('Em amperes, na fase marcada.', 'In amperes, on the ticked phase.')],
        ['#fd-volR', L('Tensão', 'Voltage'), L('Em volts.', 'In volts.')],
        ['#fd-tg', L('Termograma n°', 'Thermogram no.'), L('A imagem da câmera termográfica.', 'The image of the thermal camera.')],
        ['#fd-comp', L('Componente', 'Component'), L('O que foi analisado: disjuntor, contato...', 'What was analyzed: circuit breaker, contact...')],
        ['#fd-desc', L('Descrição', 'Description'), L('Detalha o componente ou o local.', 'Details the component or the place.')],
      ];
      let n = 1;
      for (const [s, t, x] of f) yield* box(D, s, t, x, { n: n++ });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: coleta de termografia elétrica', 'Example: electrical thermography collection'),
    *run(D) {
      start(D, treeV('tel', { open: OPEN3 }));
      yield* D.wait(500);
      yield* touch(D, '#n-mot', { ax: 0.4 });
      yield* goTo(D, formV('tel'));
      yield* pickF(D, 'cam', 0);
      yield* typeOn(D, 'temp', '33,5', { kb: 'num' });
      yield* pickF(D, 'load', 1);
      yield* pickF(D, 'wind', 1);
      yield* typeOn(D, 'obs', L('Teste', 'Test'));
      yield* touch(D, '#ph-R', { ay: 0.7 });
      setv(D, { fases: ['R'] });
      yield* D.wait(300);
      yield* typeOn(D, 'curR', '20', { kb: 'num' });
      yield* pickF(D, 'volR', 0);
      yield* box(D, '#cv-R', L('Corrente e tensão', 'Current and voltage'), L('Informe os valores de cada fase marcada.', 'Enter the values of each ticked phase.'), { n: 1 });
      yield* box(D, '#b-cam', L('Anexe o termograma', 'Attach the thermogram'), L('Abra a pasta onde as imagens foram salvas.', 'Open the folder where the images were saved.'), { n: 2 });
      D.clearNotes();
      yield* attach(D, '#b-cam', 'thermo', 0, () => setVal(D, 'tg', 'HM_00001'));
      yield* pickF(D, 'comp', 0);
      yield* typeOn(D, 'desc', '1', { kb: 'num' });
      yield* box(D, '#add', L('Adicionar Componente', 'Add Component'), L('Inclui o termograma na coleta.', 'Adds the thermogram to the collection.'), { n: 3 });
      yield* touch(D, '#add');
      D.clearNotes();
      setv(D, { fases: [], comps: [{ t: 'HM_00001 1', p: 1 }], val: { ...D.s.v.val, tg: '', comp: '', desc: '', curR: '', volR: '' } });
      yield* D.wait(300);
      yield* box(D, '#cmp0', L('Termograma incluído', 'Thermogram added'), L('Para outros, repita as fases, a imagem e o componente.', 'For others, repeat the phases, the image and the component.'), { kind: 'ok' });
      yield* box(D, '#cx0', L('Excluir', 'Delete'), L('O **x** retira o termograma antes do envio.', 'The **x** removes the thermogram before sending.'), { kind: 'warn' });
      yield* box(D, '#save', L('Salvar', 'Save'), L('Toque depois de incluir todos.', 'Touch it after adding them all.'), { n: 4 });
      yield* touch(D, '#save');
      yield* goTo(D, treeV('tel', { open: OPEN3, st: { mot: { c: 'rec', n: 1 } } }), -1);
      yield* D.wait(900);
    },
  },
  {
    title: () => L('Termografia mecânica: campos', 'Mechanical thermography: fields'),
    *run(D) {
      start(D, formV('tme'));
      yield* D.wait(500);
      const f = [
        ['#fd-cam', L('Tipo de câmera', 'Camera type'), L('Modelo da câmera termográfica.', 'Model of the thermal camera.')],
        ['#fd-wind', L('Velocidade do vento', 'Wind speed'), L('No momento da medição. Máximo de 7 m/s.', 'At the time of the measurement. Maximum of 7 m/s.')],
        ['#fd-load', L('Carga Estimada (opcional)', 'Estimated Load (optional)'), L('Porcentagem de carga elétrica no momento da medição.', 'Percentage of electrical load at the time of the measurement.')],
        ['#fd-temp', L('Temp ambiente (opcional)', 'Ambient temp (optional)'), L('Em °C, entre 33 e 35.', 'In °C, between 33 and 35.')],
        ['#fd-obs', L('Observação', 'Notes'), L('Texto livre.', 'Free text.')],
        ['#fd-tg', L('Termograma n°', 'Thermogram no.'), L('A imagem da câmera termográfica.', 'The image of the thermal camera.')],
        ['#fd-comp', L('Componente', 'Component'), L('O que foi analisado.', 'What was analyzed.')],
        ['#fd-desc', L('Descrição', 'Description'), L('Detalha o componente ou o local.', 'Details the component or the place.')],
      ];
      let n = 1;
      for (const [s, t, x] of f) yield* box(D, s, t, x, { n: n++ });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: coleta de termografia mecânica', 'Example: mechanical thermography collection'),
    *run(D) {
      start(D, treeV('tme', { open: OPEN3 }));
      yield* D.wait(500);
      yield* touch(D, '#n-mot', { ax: 0.4 });
      yield* goTo(D, formV('tme'));
      yield* pickF(D, 'cam', 0);
      yield* pickF(D, 'wind', 1);
      yield* pickF(D, 'load', 1);
      yield* typeOn(D, 'temp', '33,5', { kb: 'num' });
      yield* typeOn(D, 'obs', L('Teste', 'Test'));
      yield* box(D, null, L('Pode mudar depois', 'It can be changed later'), L('Estes campos podem ser alterados mesmo após incluir o componente.', 'These fields can be changed even after adding the component.'), { kind: 'tip' });
      yield* box(D, '#b-cam', L('Anexe o termograma', 'Attach the thermogram'), L('Abra a pasta onde as imagens foram salvas.', 'Open the folder where the images were saved.'), { n: 1 });
      D.clearNotes();
      yield* attach(D, '#b-cam', 'thermo', 1, () => setVal(D, 'tg', 'HM_00002'));
      yield* pickF(D, 'comp', 0);
      yield* typeOn(D, 'desc', '1', { kb: 'num' });
      yield* box(D, '#add', L('Adicionar Componente', 'Add Component'), L('Inclui o termograma. Repita para cada imagem.', 'Adds the thermogram. Repeat for each image.'), { n: 2 });
      yield* touch(D, '#add');
      D.clearNotes();
      setv(D, { comps: [{ t: 'HM_00002 1', p: 2 }], val: { ...D.s.v.val, tg: '', comp: '', desc: '' } });
      yield* D.wait(300);
      yield* box(D, '#cx0', L('Excluir', 'Delete'), L('O **x** retira o termograma antes do envio.', 'The **x** removes the thermogram before sending.'), { kind: 'warn' });
      yield* box(D, '#save', L('Salvar', 'Save'), L('Conclui a coleta do equipamento.', 'Finishes the collection of the asset.'), { kind: 'ok' });
      yield* touch(D, '#save');
      yield* goTo(D, treeV('tme', { open: OPEN3, st: { mot: { c: 'rec', n: 1 } } }), -1);
      yield* D.wait(900);
    },
  },
  {
    title: () => L('Termografia: enviar os dados', 'Thermography: send the data'),
    *run(D) { yield* upload(D, 'tme', ['0/1', '0/0', '0/0'], L('Quantidade de termogramas registrados.', 'Number of thermograms recorded.'), inPortal(), treeV('tme', { open: OPEN3, st: { mot: { c: 'rec', n: 1 } } })); },
  },
  {
    title: () => L('Termografia: indicadores e justificativa', 'Thermography: indicators and justification'),
    *run(D) {
      start(D, treeV('tme', { open: OPEN3, st: { mot: { n: 1 } } }));
      yield* D.wait(500);
      yield* box(D, '#n-mot', L('Bolinha com número', 'Dot with a number'), L('Quantos registros foram feitos no equipamento.', 'How many records were made on the asset.'), { n: 1 });
      yield* box(D, '#n-a', L('Níveis acima', 'Levels above'), L('Somam os registros de baixo.', 'They add up the records below.'), { n: 2 });
      yield* justify(D, 'tme');
    },
  },
  {
    title: () => L('Termografia: sensitiva', 'Thermography: sensitive'),
    *run(D) { yield* sensitive(D, 'tel', L('Cabo aquecido', 'Hot cable')); },
  },
  // ------------------------------------------------------------------------------- Ultrassom
  {
    title: () => L('Ultrassom de vazamento: conheça a tela', 'Leak ultrasound: meet the screen'),
    *run(D) {
      start(D, treeV('ult', { st: { mot: { c: 'jsys', n: 1 }, bom: { c: 'jsys' }, red: { c: 'jsys' } } }));
      yield* D.wait(500);
      yield* box(D, '#where', L('Onde você está', 'Where you are'), L('Técnica, corporação e planta que foram baixadas.', 'Technique, corporation and site that were downloaded.'), { n: 1 });
      yield* box(D, '#i-filter', L('Filtros', 'Filters'), L('Escolhem o que aparece na árvore.', 'They choose what the tree shows.'), { n: 2 });
      yield* box(D, '#tree', L('Árvore', 'Tree'), L('Os equipamentos da planta.', 'The assets of the site.'), { n: 3 });
      D.clearNotes();
    },
  },
  {
    title: () => L('Ultrassom de vazamento: campos', 'Leak ultrasound: fields'),
    *run(D) {
      start(D, formV('ult'));
      yield* D.wait(500);
      const f = [
        ['#fd-comp', L('Componente', 'Component'), L('Válvula esférica, purgador, conexão...', 'Ball valve, steam trap, connection...')],
        ['#fd-spec', L('Especificação', 'Specification'), L('O que passa no componente: ar, vapor ou gás.', 'What flows through the component: air, steam or gas.')],
        ['#img', L('Imagem', 'Image'), L('Da galeria ou da câmera.', 'From the gallery or the camera.')],
        ['#fd-fail', L('Falha encontrada', 'Failure found'), L('Descreva a falha.', 'Describe the failure.')],
        ['#fd-db', L('Decibéis', 'Decibels'), L('O valor medido no componente.', 'The value measured on the component.')],
        ['#fd-tag', 'Tag', L('A identificação do componente.', 'The identification of the component.')],
        ['#fd-loc', L('Localização da falha', 'Location of the failure'), L('Descreva o local.', 'Describe the place.')],
        ['#fd-obs', L('Observação', 'Notes'), L('Outras informações relevantes.', 'Other relevant information.')],
      ];
      let n = 1;
      for (const [s, t, x] of f) yield* box(D, s, t, x, { n: n++ });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: coleta de ultrassom', 'Example: ultrasound collection'),
    *run(D) {
      start(D, formV('ult'));
      yield* D.wait(500);
      yield* pickF(D, 'comp', 0);
      yield* pickF(D, 'spec', 1);
      yield* box(D, '#img', L('Inclua a imagem', 'Add the image'), L('Anexe uma imagem salva ou tire uma foto na hora.', 'Attach a saved image or take a picture right then.'), { n: 1 });
      D.clearNotes();
      yield* attach(D, '#img', 'valve', 0, () => setv(D, { photo: true }));
      yield* D.wait(500);
      yield* typeOn(D, 'fail', L('Vazamento', 'Leak'));
      yield* typeOn(D, 'db', '35,00', { kb: 'num' });
      yield* typeOn(D, 'tag', 'tag 01');
      yield* typeOn(D, 'loc', L('Haste', 'Stem'));
      yield* typeOn(D, 'obs', L('Teste', 'Test'));
      yield* box(D, '#add', L('Adicionar Componente', 'Add Component'), L('Inclui a coleta. Repita para cada componente.', 'Adds the collection. Repeat for each component.'), { n: 2 });
      yield* touch(D, '#add');
      D.clearNotes();
      setv(D, { photo: false, val: {}, comps: [{ t: `${COMPS.ult()[0]} 1`, p: 1 }] });
      yield* D.wait(300);
      yield* box(D, '#cx0', L('Excluir', 'Delete'), L('O **x** retira a coleta antes do envio.', 'The **x** removes the collection before sending.'), { kind: 'warn' });
      yield* box(D, '#save', L('Salvar', 'Save'), L('Toque depois de incluir todas.', 'Touch it after adding them all.'), { kind: 'ok' });
      yield* touch(D, '#save');
      yield* goTo(D, treeV('ult', { open: OPEN3, st: { mot: { c: 'rec', n: 1 } } }), -1);
      yield* D.wait(900);
    },
  },
  {
    title: () => L('Ultrassom de vazamento: enviar os dados', 'Leak ultrasound: send the data'),
    *run(D) { yield* upload(D, 'ult', ['0/1', '0/1', '0/0'], L('Quantidade de coletas registradas.', 'Number of collections recorded.'), inPortal(), treeV('ult', { open: OPEN3, st: { mot: { c: 'rec', n: 1 } } })); },
  },
  // ------------------------------------------------------------------------------- Sensitiva
  {
    title: () => L('Sensitiva: responder o checklist', 'Sensitive: answer the checklist'),
    *run(D) {
      start(D, treeV('sen', { th: 'n', open: OPEN3 }));
      yield* D.wait(500);
      yield* box(D, '#n-mot', L('Selecione o equipamento', 'Select the asset'), L('Toque nele para abrir as perguntas.', 'Touch it to open the questions.'));
      yield* touch(D, '#n-mot', { ax: 0.4 });
      yield* goTo(D, formV('sen', { th: 'n', val: {}, ans: {} }));
      yield* box(D, '#q0', L('Sete perguntas', 'Seven questions'), L('Sobre a condição geral do ativo. Responda **Sim** ou **Não**.', 'About the general condition of the asset. Answer **Yes** or **No**.'), { n: 1 });
      yield* box(D, null, L('Todas são obrigatórias', 'All of them are mandatory'), L('Se alguma ficar sem resposta ou incompleta, o aplicativo avisa.', 'If one is left unanswered or incomplete, the app tells you.'), { kind: 'warn' });
      D.clearNotes();
      for (const i of [0, 1, 2]) { yield* touch(D, `#q${i}n`, { ax: 0.16 }); setv(D, { ans: { ...D.s.v.ans, [i]: 'n' } }); yield* D.wait(200); }
    },
  },
  {
    title: () => L('Exemplo: resposta Sim, com evidência', 'Example: answering Yes, with evidence'),
    *run(D) {
      start(D, formV('sen', { th: 'n', val: {}, ans: { 0: 'n', 1: 'n', 2: 'n' } }));
      yield* D.wait(500);
      yield* touch(D, '#q3y', { ax: 0.16 });
      setv(D, { ans: { ...D.s.v.ans, 3: 'y' } });
      yield* D.wait(400);
      yield* box(D, '#fd-obs3', L('Observação', 'Notes'), L('Obrigatória quando a resposta é Sim.', 'Mandatory when the answer is Yes.'), { n: 1 });
      yield* box(D, '#evd3', L('Evidências', 'Evidence'), L('Também obrigatórias: inclua uma imagem.', 'Also mandatory: add an image.'), { n: 2 });
      D.clearNotes();
      yield* typeOn(D, 'obs3', L('Cheiro de queimado', 'Burning smell'));
      yield* touch(D, '#plus3');
      setv(D, { evm: true });
      yield* D.wait(350);
      yield* box(D, '#ev-g', L('Galeria', 'Gallery'), L('Anexa uma imagem já salva no celular.', 'Attaches an image already saved on the phone.'), { n: 3 });
      yield* box(D, '#ev-c', L('Câmera', 'Camera'), L('Tira a foto na hora.', 'Takes the picture right then.'), { n: 4 });
      D.clearNotes();
      yield* touch(D, '#ev-g');
      setv(D, { evm: false });
      yield* openS(D, { id: 'picker', kind: 'bottle', t: L('Selecionar imagem', 'Select image') });
      yield* touch(D, '#g0');
      yield* closeS(D);
      setv(D, { ev: true });
      yield* D.wait(500);
      for (const i of [4, 5, 6]) { yield* touch(D, `#q${i}n`, { ax: 0.16 }); setv(D, { ans: { ...D.s.v.ans, [i]: 'n' } }); yield* D.wait(150); }
      yield* box(D, '#save', L('Salvar', 'Save'), L('Com as sete respondidas, toque para concluir.', 'With the seven answered, touch it to finish.'), { kind: 'ok' });
      yield* touch(D, '#save');
      D.clearNotes();
    },
  },
  {
    title: () => L('Sensitiva: enviar os dados', 'Sensitive: send the data'),
    *run(D) { yield* upload(D, 'sen', ['0/1', '0/0', '0/0'], L('Total de registros feitos.', 'Total of records made.'), L('Os registros foram enviados.', 'The records were sent.'), treeV('sen', { th: 'n', open: OPEN3, st: { mot: { c: 'rec', n: 1 } } }), { th: 'n' }); },
  },
  // ------------------------------------------------------------------------------- Restaurar
  {
    title: () => L('Restaurar coletas', 'Restore collections'),
    *run(D) {
      start(D, homeV('oil', { th: 'n', tab: 'u' }));
      yield* D.wait(500);
      yield* touch(D, '#menu');
      yield* openS(D, { id: 'drawer', rest: true });
      yield* box(D, '#w-rest', L('Restaurar coleta', 'Restore collection'), L('Recupera as coletas em caso de perda ou inconsistência dos dados.', 'Recovers the collections if data is lost or inconsistent.'), { n: 1 });
      yield* closeS(D);
      yield* openS(D, { id: 'summary' });
      yield* box(D, '#sm-no', L('Se o envio falhar', 'If the sending fails'), L('O aplicativo guarda uma cópia da coleta. Nada se perde e ela pode ser recuperada depois.', 'The app keeps a copy of the collection. Nothing is lost and it can be recovered later.'), { n: 1 });
      yield* closeS(D);
    },
  },
  // ------------------------------------------------------------------------------- Regras
  {
    title: () => L('Cores das bolinhas da árvore', 'Colors of the dots of the tree'),
    *run(D) {
      // one asset, in each state
      const S = [
        ['pend', L('Pendente: cinza', 'Pending: gray'), L('Coleta pendente e com prazo expirado.', 'Collection pending and past its due date.')],
        ['juser', L('Justificado pelo usuário: rosa', 'Justified by the user: pink'), L('Justificado por você, no aplicativo.', 'Justified by you, in the app.')],
        ['jsys', L('Justificado: roxo', 'Justified: purple'), L('Já tinha uma justificativa, vinda do sistema.', 'It already had a justification, from the system.')],
        ['obs', L('Coletado, obsoleto: azul bem desbotado', 'Collected, obsolete: very faded blue'), L('Coletado há muito tempo.', 'Collected a long time ago.')],
        ['late', L('Coletado, atrasado: azul desbotado', 'Collected, late: faded blue'), L('Coletado com atraso.', 'Collected late.')],
        ['mod', L('Coletado, moderado: azul claro', 'Collected, moderate: light blue'), L('Coletado dentro de um período moderado.', 'Collected within a moderate period.')],
        ['rec', L('Coletado, recente: azul', 'Collected, recent: blue'), L('Coletado recentemente.', 'Collected recently.')],
        ['ok', L('Normal: verde', 'Normal: green'), L('Coletado dentro do prazo e sem inconformidade.', 'Collected on time and with no nonconformity.')],
      ];
      start(D, treeV('vib', { open: OPEN3, st: { bom: { c: 'juser' } } }));
      yield* D.wait(500);
      yield* box(D, null, L('Ordem de prioridade', 'Order of priority'), L('São oito estados. A seguir, do mais prioritário para o menos.', 'There are eight states. Next, from the highest priority to the lowest.'), { kind: 'tip' });
      let n = 1;
      for (const [c, t, x] of S) {
        setv(D, { st: { ...D.s.v.st, mot: { c } } });
        D.s.marks = [];
        yield* box(D, '#n-mot', t, x, { n: n++ });
      }
      D.clearNotes();
    },
  },
  {
    title: () => L('Regras de mudança de estado', 'Rules for changing the state'),
    *run(D) {
      start(D, treeV('vib', { open: OPEN3 }));
      yield* D.wait(500);
      yield* box(D, '#n-mot', L('Pendente', 'Pending'), L('Pode ser justificado ou coletado.', 'It can be justified or collected.'), { n: 1 });
      D.s.marks = [];
      setv(D, { st: { mot: { c: 'juser' } } });
      yield* box(D, '#n-mot', L('Justificado', 'Justified'), L('A justificativa do usuário só vale se for feita durante o uso do aplicativo.', 'The justification of the user only counts if made while using the app.'), { n: 2 });
      D.s.marks = [];
      setv(D, { st: { mot: { c: 'rec', n: 3 } } });
      yield* box(D, '#n-mot', L('Coletado depois', 'Collected afterwards'), L('Perde a justificativa e passa a ser só coletado.', 'It loses the justification and becomes only collected.'), { n: 3 });
      D.s.marks = [];
      setv(D, { st: { mot: { c: 'late' } } });
      yield* box(D, '#n-mot', L('Com o tempo', 'As time goes by'), L('O azul muda conforme o tempo desde a coleta.', 'The blue changes with the time since the collection.'), { n: 4 });
      setv(D, { st: { mot: { c: 'rec', n: 3 }, bom: { c: 'juser' }, red: { c: 'juser' }, ven: { c: 'juser' } } });
      D.s.marks = [];
      yield* box(D, '#n-a', L('Níveis acima', 'Levels above'), L('Mostram o estado de maior prioridade entre os de baixo.', 'They show the state with the highest priority among the ones below.'), { n: 5 });
      D.clearNotes();
    },
  },
];
