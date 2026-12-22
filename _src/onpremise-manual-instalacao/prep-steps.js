// Part 1: preparing the notebook, before the Factory. The steps depend on
// the system chosen on the opening card (os.js): on Windows the notebook
// gets balenaEtcher (writes the pendrives) and PuTTY from the Microsoft
// Store (the SSH terminal, with PuTTYgen to convert the Factory key to
// .ppk); on Linux it gets
// balenaEtcher and uses the ssh client of the terminal. The same choice
// switches the pendrive writing of the Factory part (etcherStep) and the
// first SSH access to the host (winSshStep).
//
// Only functions and plain data that need nothing from later files at load
// time: prepSteps(), etcherGuide() and winSshStep() are called while
// steps.js / factory-steps.js build their arrays.

// --- minimum requirements, the card over the scene --------------------------------------

const REQS = [
  { i: '2×', t: 'Dois pendrives USB', d: 'Com pelo menos 4 GB cada: as imagens da Factory têm 2,7 GB e 2,0 GB. Tudo o que estiver neles será apagado.' },
  IS_WIN
    ? { i: 'PC', t: 'Notebook com Windows 10 ou 11 (64 bits)', d: 'Com permissão de administrador, internet para os downloads e acesso à Factory. Depois, na mesma rede do servidor.' }
    : { i: 'PC', t: 'Notebook com Linux 64 bits (Ubuntu ou Debian)', d: 'Com permissão de `sudo`, internet para os downloads e acesso à Factory. Depois, na mesma rede do servidor.' },
  { i: 'ET', t: 'balenaEtcher', d: 'Grava as imagens da Factory nos dois pendrives.' },
  IS_WIN
    ? { i: 'SSH', t: 'PuTTY', d: 'Instalado pela Microsoft Store: abre o terminal do servidor pela conexão SSH. Traz junto o PuTTYgen, que prepara a chave de acesso.' }
    : { i: 'SSH', t: 'Cliente ssh (OpenSSH)', d: 'Já vem no Ubuntu e no Debian: acessa o servidor pelo terminal.' },
];

let reqsKey = '';
function paintReqs(st) {
  const el = document.getElementById('reqs');
  const key = st ? `${st.n}|${st.o.toFixed(2)}` : '';
  if (key === reqsKey) return;
  reqsKey = key;
  if (!st) { el.classList.remove('on'); return; }
  const list = document.getElementById('reqs-list');
  if (!list.children.length) list.innerHTML = REQS.map(r => `<li><i>${esc(r.i)}</i><div><b>${esc(r.t)}</b><span>${md(r.d)}</span></div></li>`).join('');
  el.classList.add('on');
  el.style.opacity = st.o;
  [...list.children].forEach((li, k) => { li.classList.toggle('lit', k <= st.n); li.classList.toggle('now', k === st.n); });
}

// --- timeline helpers --------------------------------------------------------------------

const DESK0 = {
  desk: IS_WIN ? 'win' : 'linux', app: null, icons: IS_WIN ? ['bin', 'firefox'] : [], running: [], clock: '09:40', date: IS_WIN ? '30/11/2026' : 'Nov 30',
  ptr: null, click: null, hl: null, focus: null, setup: null, etcher: null, fdlg: null, msg: null, fmt: false, uac: null, polkit: null,
  dl: null, search: null, adv: null, main: null, iconSel: null,
};
const WIN_ICONS_ALL = ['bin', 'firefox', 'etcher'];

// the browser opens empty and the address is typed into it
function* openUrl(D, url, page) {
  setPage(D, { desk: null, view: 'blank', url: '', urlEdit: '', focus: 'url', ptr: null, dl: null, scroll: 0, hl: 'url' }, true);
  yield* D.wait(700);
  for (let i = 0; i < url.length; i++) {
    D.pressKeys('nb', keyIdsFor(url[i]));
    setPage(D, { urlEdit: url.slice(0, i + 1) });
    yield* D.wait(1000 / 14 * (0.78 + D.rand() * 0.45));
  }
  D.typed();
  D.mark('input');
  yield* pageKey(D, 'Enter', 450);
  setPage(D, { urlEdit: null, focus: null, hl: null, ...page }, true);
}

// a link that downloads a file: the browser's download panel fills up
function* webDownload(D, id, name, size, ms = 1600) {
  setPage(D, { hl: id }, true);
  yield* D.wait(900);
  yield* click(D, id);
  setPage(D, { hl: null, flash: id });
  yield* D.tween(ms, k => setPage(D, { dl: { name, pct: k * 100, sub: `${Math.round(k * 100)}% of ${size}` } }));
  setPage(D, { dl: { name, pct: 100, sub: `Completed · ${size}` }, flash: null }, true);
  yield* D.wait(700);
}

// opens the downloaded file from the browser's download panel
function* openDownload(D) {
  yield* click(D, 'dl-panel');
  yield* D.wait(400);
}

// a progress bar of an installer (page.setup.pct)
function* setupBar(D, page, ms) {
  yield* D.tween(ms, k => setPage(D, { setup: { page, pct: k * 100 } }), lin);
}

// Windows asks before a program changes the system (UAC): Yes
function* uacYes(D, app, icon, vendor) {
  setPage(D, { uac: { app, icon, vendor } }, true);
  yield* D.wait(1300);
  setPage(D, { hl: 'uac-yes' });
  yield* click(D, 'uac-yes');
  setPage(D, { uac: null, hl: null }, true);
  yield* D.wait(500);
}

function* wizNext(D, id, page, wait = 1500) {
  setPage(D, { hl: id });
  yield* click(D, id);
  setPage(D, { hl: null, setup: { page } }, true);
  yield* D.wait(wait);
}

function* closeApp(D, id) {
  yield* click(D, id);
  setPage(D, { app: null, running: [] }, true);
  yield* D.wait(600);
}

// --- the steps of part 1 ---------------------------------------------------------------------

function reqsStep() {
  return {
    title: 'Requisitos mínimos',
    guide: {
      what: `Antes da Factory, prepare o **notebook** que acompanha toda a instalação. Ele grava os pendrives e, depois, acessa o servidor pela rede. Este manual mostra o notebook com **${OS_NAMES[OS]}**${VIDEO ? '.' : `: para trocar, use o botão **Notebook: ${OS_NAMES[OS]}** no alto da animação.`}`,
      items: REQS.map(r => `**${r.t}**: ${r.d}`),
      itemsTitle: 'O que você precisa',
      tip: IS_WIN
        ? 'Os dois programas são gratuitos: o balenaEtcher vem do site oficial e o PuTTY, da Microsoft Store. As próximas etapas mostram cada download e cada instalação.'
        : 'Só o balenaEtcher precisa ser baixado: o cliente `ssh` já faz parte do sistema. As próximas etapas mostram o download, a instalação e a conferência.',
      warn: 'Use pendrives sem dados importantes: a gravação apaga tudo o que houver neles.',
    },
    *run(D) {
      yield* D.wait(600);
      D.state.reqs = { n: -1, o: 0 };
      yield* D.tween(700, t => { D.state.reqs = { n: -1, o: t }; });
      yield* D.wait(500);
      // the pendrives on the bench
      D.state.reqs = { n: 0, o: 1 };
      D.mark('screen');
      yield* D.shot(() => ({ pos: V(-0.98, 1.08, 0.72), target: V(-1.22, 0.79, 0.02), drift: 0.006 }), 2600);
      yield* D.wait(2600);
      // the notebook
      D.state.reqs = { n: 1, o: 1 };
      D.mark('screen');
      yield* D.shot(() => ({ pos: V(-1.8, 1.3, 1.05), target: V(-1.76, 0.88, -0.06) }), 2200);
      yield* D.wait(2600);
      D.state.reqs = { n: 2, o: 1 };
      D.mark('screen');
      yield* D.wait(3000);
      D.state.reqs = { n: 3, o: 1 };
      D.mark('screen');
      yield* D.wait(3400);
      yield* D.tween(600, t => { D.state.reqs = { n: 3, o: 1 - t }; });
      D.state.reqs = null;
      yield* D.wait(300);
    },
  };
}

const NB_SHOT = () => ({ pos: V(-1.5, 1.18, 0.62), target: V(-1.5, 0.88, -0.06) });

function* toNotebook(D) {
  yield* D.shot(NB_SHOT, 1800, 0.15);
  D.laptop(true);
  yield* D.shot(fillNb(D), 1400);
}

const ETCHER_SITE = 'etcher.io';
const ETCHER_ALL = 'github.com/balena-io/etcher/releases/tag/v' + ETCHER_VER;

function etcherWinStep() {
  return {
    title: 'balenaEtcher: baixar e instalar',
    guide: {
      what: 'O **balenaEtcher** grava um arquivo de imagem em um pendrive e, no fim, confere se a gravação ficou idêntica ao arquivo. É com ele que as imagens da Factory viram os dois pendrives da instalação.',
      steps: [
        `Abra o navegador e acesse \`${ETCHER_SITE}\`, o site oficial do balenaEtcher.`,
        `Confira que **Windows** está marcado (se não estiver, clique nele) e clique em **Download for Windows**: baixa o instalador \`${ETCHER_WIN}\`.`,
        'Quando o download terminar, clique no arquivo, no painel de downloads do navegador, para abri-lo.',
        'O instalador não faz perguntas: instala sozinho e abre o programa. Ele está pronto: feche a janela por enquanto.',
      ],
      tip: `O site pode oferecer uma versão mais nova que a ${ETCHER_VER}: o arquivo baixado é o que termina em \`.Setup.exe\`. O programa aparece no menu Iniciar como **Etcher**.`,
    },
    *run(D) {
      yield* toNotebook(D);
      D.act(0);
      yield* openUrl(D, ETCHER_SITE, { view: 'w-etcher', url: ETCHER_SITE, etOs: 'win' });
      yield* D.wait(1800);
      D.act(1);
      setPage(D, { hl: 'eo-win' }, true);
      yield* D.wait(1400);
      yield* webDownload(D, 'eo-dl', ETCHER_WIN, '262 MB', 2600);
      D.act(2);
      yield* openDownload(D);
      setPage(D, { ...DESK0, app: 'etcher-setup', setup: { pct: 0 }, running: ['etcher'], ptr: null }, true);
      D.act(3);
      yield* D.tween(3600, k => setPage(D, { setup: { pct: k * 100 } }), lin);
      setPage(D, { app: 'etcher', etcher: {}, icons: ['bin', 'firefox', 'etcher'] }, true);
      yield* D.wait(2600);
      yield* closeApp(D, 'et-close');
      yield* D.wait(800);
    },
  };
}

function etcherLinuxStep() {
  return {
    title: 'balenaEtcher: baixar e instalar',
    guide: {
      what: 'O **balenaEtcher** grava um arquivo de imagem em um pendrive e, no fim, confere se a gravação ficou idêntica ao arquivo. É com ele que as imagens da Factory viram os dois pendrives da instalação.',
      steps: [
        `Abra o navegador e acesse \`${ETCHER_SITE}\`, o site oficial do balenaEtcher, e confira que **Linux** está marcado (se não estiver, clique nele).`,
        `Clique em **Or see all download links**: abre a lista de arquivos da versão. Em **Assets**, clique em \`${ETCHER_DEB}\`, o pacote para Ubuntu e Debian.`,
        `Abra o terminal na pasta Downloads e instale: \`sudo apt install ./${ETCHER_DEB}\`. Digite a senha do notebook quando pedir.`,
        'Abra o programa pela busca de aplicativos (tecla **Super** e digite `etcher`). Ele está pronto: feche a janela por enquanto.',
      ],
      tip: `O botão **Download for Linux** baixa um \`.zip\` com o programa solto, sem instalação: o \`.deb\` instala o Etcher e o coloca na busca de aplicativos. O \`./\` do comando é necessário: diz ao \`apt\` que o pacote é um arquivo local. Em distribuições da família Fedora, baixe o \`.rpm\` da mesma lista. A versão pode ser mais nova que a ${ETCHER_VER}.`,
    },
    *run(D) {
      const t = D.ssh;
      yield* toNotebook(D);
      D.act(0);
      yield* openUrl(D, ETCHER_SITE, { view: 'w-etcher', url: ETCHER_SITE, etOs: 'linux' });
      setPage(D, { hl: 'eo-linux' }, true);
      yield* D.wait(2000);
      D.act(1);
      setPage(D, { hl: 'eo-all' }, true);
      yield* D.wait(900);
      yield* click(D, 'eo-all');
      setPage(D, { hl: null, view: 'w-gh', url: ETCHER_ALL, scroll: 0 }, true);
      yield* D.wait(1600);
      yield* scrollTo(D, 560, 1800);
      yield* D.wait(900);
      yield* webDownload(D, 'gh-deb', ETCHER_DEB, '144 MB', 2200);
      // the browser closes: the terminal, in Downloads
      D.act(2);
      t.page = null; t.dirty = true;
      t.clear(); dlPrompt(t);
      D.mark('screen');
      yield* D.wait(900);
      yield* D.type(t, 'nb', `sudo apt install ./${ETCHER_DEB}`, { cps: 22 });
      yield* D.enter(t, 'nb', 350);
      yield* D.out(t, '[sudo] password for operator: ');
      yield* D.type(t, 'nb', 'x'.repeat(10), { cps: 12, mask: '' });
      yield* D.enter(t, 'nb', 500);
      yield* D.out(t, `Reading package lists... Done
Building dependency tree... Done
Reading state information... Done
Note, selecting 'balena-etcher' instead of './${ETCHER_DEB}'
The following NEW packages will be installed:
  balena-etcher
0 upgraded, 1 newly installed, 0 to remove and 0 not upgraded.
Get:1 /home/operator/Downloads/${ETCHER_DEB} balena-etcher amd64 ${ETCHER_VER} [150 MB]
Selecting previously unselected package balena-etcher.
Preparing to unpack .../${ETCHER_DEB} ...
Unpacking balena-etcher (${ETCHER_VER}) ...
Setting up balena-etcher (${ETCHER_VER}) ...
Processing triggers for desktop-file-utils ...
`, 14);
      dlPrompt(t);
      yield* D.wait(2200);
      // the activities search
      D.act(3);
      setPage(D, { ...DESK0, search: '', icons: ['etcher'] }, true);
      D.pressKeys('nb', ['Meta']);
      yield* D.wait(900);
      yield* typeField(D, 'search', 'etcher', { cps: 8 });
      yield* D.wait(800);
      yield* pageKey(D, 'Enter', 400);
      setPage(D, { search: null, focus: null, hl: null, app: 'etcher', etcher: {}, running: ['etcher'] }, true);
      yield* D.wait(2600);
      yield* closeApp(D, 'et-close');
      yield* D.wait(800);
    },
  };
}

// opens a program through the Start menu search (Windows key, name, Enter)
function* startOpen(D, q, res) {
  setPage(D, { hl: 'tb-start' });
  yield* click(D, 'tb-start');
  setPage(D, { hl: null, start: { q: '' } }, true);
  yield* D.wait(900);
  for (let i = 0; i < q.length; i++) {
    D.pressKeys('nb', keyIdsFor(q[i]));
    setPage(D, { start: { q: q.slice(0, i + 1), res: i >= 2 ? res : null } });
    yield* D.wait(1000 / 9 * (0.78 + D.rand() * 0.45));
  }
  D.typed();
  D.mark('input');
  setPage(D, { hl: 'sm-best' }, true);
  yield* D.wait(1200);
  yield* pageKey(D, 'Enter', 400);
  setPage(D, { start: null, hl: null }, true);
}

const STORE0 = { page: 'home', q: '', focus: false, sugg: false, btn: 'install', pct: 0 };

function puttyStep() {
  return {
    title: 'PuTTY: instalar pela Microsoft Store',
    guide: {
      what: 'O **PuTTY** é o terminal que conversa com o servidor pela conexão **SSH**: é nele que os comandos e o assistente de instalação do servidor aparecem. Ele é instalado pela **Microsoft Store**, a loja de aplicativos do Windows, publicado pelo próprio autor (**Simon Tatham**).',
      steps: [
        'Abra a **Microsoft Store** (ícone da sacola na barra de tarefas).',
        'Clique na busca, no alto, digite `putty` e escolha **PuTTY** na lista.',
        'Na página do aplicativo, confira o autor **Simon Tatham** e clique em **Instalar**.',
        'Uma janela pequena da Microsoft Store mostra **Iniciando download...** e o progresso. Se o Windows pedir permissão, clique em **Sim**.',
        'Quando o botão mudar para **Abrir**, o PuTTY está instalado: feche a Microsoft Store. O notebook está pronto para a Factory.',
      ],
      tip: 'O PuTTY da Store não cria ícone na área de trabalho: ele é aberto pelo menu Iniciar (tecla **Windows** e digite `putty`). Junto com ele vem o **PuTTYgen**, usado mais adiante para preparar a chave SSH.',
      warn: 'A Store também lista outros programas com nomes parecidos (Termius, SSH Client...): instale só o **PuTTY** de **Simon Tatham**.',
    },
    *run(D) {
      yield* D.shot(fillNb(D), 400);
      setPage(D, { ...DESK0, icons: ['bin', 'firefox', 'etcher'] }, true);
      yield* D.wait(900);
      D.act(0);
      setPage(D, { hl: 'tb-store' });
      yield* click(D, 'tb-store');
      setPage(D, { hl: null, app: 'store', store: { ...STORE0 }, running: ['store'], front: 'store' }, true);
      yield* D.wait(2200);
      D.act(1);
      yield* click(D, 'st-search');
      setPage(D, { store: { ...D.ssh.page.store, focus: true } }, true);
      yield* D.wait(450);
      const q = 'putty';
      for (let i = 0; i < q.length; i++) {
        D.pressKeys('nb', keyIdsFor(q[i]));
        setPage(D, { store: { ...D.ssh.page.store, q: q.slice(0, i + 1), sugg: i >= 2 } });
        yield* D.wait(1000 / 9 * (0.78 + D.rand() * 0.45));
      }
      D.typed();
      D.mark('input');
      setPage(D, { hl: 'st-sug0' }, true);
      yield* D.wait(1300);
      yield* click(D, 'st-sug0');
      setPage(D, { hl: null, store: { ...D.ssh.page.store, sugg: false, focus: false, page: 'app' } }, true);
      yield* D.wait(2600);
      D.act(2);
      setPage(D, { hl: 'st-install' });
      yield* D.wait(1200);
      yield* click(D, 'st-install');
      setPage(D, { hl: null, store: { ...D.ssh.page.store, btn: 'dl', pct: 0 }, storePop: { pct: 0, k: 0 } }, true);
      D.act(3);
      yield* D.tween(1600, k => setPage(D, { storePop: { pct: 0, k: k * 2 } }), lin);
      yield* D.tween(2600, k => setPage(D, { storePop: { pct: 3 + k * 97 }, store: { ...D.ssh.page.store, pct: 3 + k * 97 } }), lin);
      yield* uacYes(D, 'PuTTY (64-bit)', 'putty', 'Simon Tatham');
      yield* D.wait(900);
      D.act(4);
      setPage(D, { storePop: null, store: { ...D.ssh.page.store, btn: 'open' }, hl: 'st-install' }, true);
      yield* D.wait(2200);
      setPage(D, { hl: null });
      yield* click(D, 'st-close');
      setPage(D, { app: null, store: null, running: [], front: null }, true);
      yield* D.wait(1600);
    },
  };
}

function sshCheckStep() {
  return {
    title: 'Terminal: conferir o cliente ssh',
    guide: {
      what: 'No Linux, o acesso ao servidor é feito pelo comando `ssh` do próprio terminal (o cliente **OpenSSH**), que já vem instalado no Ubuntu e no Debian. Basta conferir que ele está lá.',
      steps: [
        'Abra o **Terminal** (atalho **Ctrl+Alt+T**).',
        'Digite `ssh -V` e pressione **Enter**: a resposta mostra a versão do OpenSSH.',
        'Se aparecer `command not found`, instale com `sudo apt install openssh-client`. O notebook está pronto para a Factory.',
      ],
      tip: 'As chaves de acesso ao servidor são baixadas mais adiante, na Factory, e protegidas com `chmod 600` logo depois de gravar os pendrives.',
    },
    *run(D) {
      const t = D.ssh;
      yield* D.shot(fillNb(D), 400);
      D.act(0);
      setPage(D, { ...DESK0, icons: ['etcher'] }, true);
      yield* D.wait(900);
      D.pressKeys('nb', ['Control', 'Alt', 't']);
      yield* D.wait(500);
      t.page = null; t.dirty = true;
      t.clear(); localPrompt(t);
      D.mark('screen');
      yield* D.wait(1000);
      D.act(1);
      yield* D.type(t, 'nb', 'ssh -V', { cps: 10 });
      yield* D.enter(t, 'nb', 400);
      yield* D.out(t, 'OpenSSH_9.6p1 Ubuntu-3ubuntu13.5, OpenSSL 3.0.13 30 Jan 2024\n');
      localPrompt(t);
      yield* D.wait(2600);
      D.act(2);
      yield* D.wait(2600);
    },
  };
}

function prepSteps() {
  return IS_WIN
    ? [reqsStep(), etcherWinStep(), puttyStep()]
    : [reqsStep(), etcherLinuxStep(), sshCheckStep()];
}

// --- Factory part: writing the two pendrives with balenaEtcher -------------------------------

function etcherGuide() {
  return {
    what: 'As duas imagens baixadas viram os pendrives da instalação. O **balenaEtcher** grava cada imagem em um pendrive e depois confere a gravação.',
    steps: [
      'Conecte o **pendrive host installer** (o verde) no notebook.',
      `Abra o **balenaEtcher**, clique em **Flash from file** e escolha, em Downloads, o arquivo que termina em \`host-installer.img\` (\`${HOST_IMG}\`).`,
      'Clique em **Select target**, marque o pendrive (**USB Flash Disk**: confira o tamanho) e clique em **Select 1**.',
      IS_WIN
        ? 'Clique em **Flash!** e confirme o aviso do Windows com **Yes**. O Etcher grava (**Flashing**) e confere (**Validating**).'
        : 'Clique em **Flash!** e digite a senha do notebook em **Authentication Required**. O Etcher grava (**Flashing**) e confere (**Validating**).',
      IS_WIN
        ? 'Em **Flash Completed!**, o Windows pode avisar **Você precisa formatar o disco na unidade E:**: clique em **Cancelar**. Retire o pendrive.'
        : 'Em **Flash Completed!**, retire o pendrive.',
      `Conecte o **pendrive VM installer** (o vermelho), clique em **Flash another** e repita com o arquivo que termina em \`deploy-stick.img\` (\`${STICK_IMG}\`).`,
      ...(IS_WIN ? [] : [`Feche o Etcher e proteja as chaves SSH no terminal, em Downloads: \`chmod 600 ${FAC_APP}-host-ssh-key ${FAC_APP}-vm-ssh-key\` (o \`ssh\` recusa chaves que outros usuários podem ler).`]),
    ],
    warn: (IS_WIN
      ? 'O Etcher apaga **todo** o pendrive escolhido: confira o tamanho antes de clicar em Flash!. Nunca clique em **Formatar disco** no aviso do Windows: isso apaga o que acabou de ser gravado. '
      : 'O Etcher apaga **todo** o pendrive escolhido: confira o tamanho antes de clicar em Flash!. ')
      + 'O pendrive host installer leva a chave de recuperação do disco dentro dele, sem criptografia: se ele se perder, gere outra chave na Factory.',
    tip: IS_WIN
      ? 'O Windows não consegue ler o conteúdo de um pendrive gravado: é normal ele não abrir no Explorador de Arquivos.'
      : 'O Etcher esconde da lista os discos internos do notebook (**Show 1 hidden**): aparecem só pendrives e cartões.',
  };
}

const DL_FILES = () => [[HOST_IMG, '2.7 GB'], [STICK_IMG, '2.0 GB'], [BUNDLE_FILE, '1.8 GB'], [LIC_FILE, '780 B']];

function* etcherFlash(D, stick, k, img, size, flashMs) {
  const tgt = IS_WIN ? 'E:\\' : '/dev/sdb';
  yield* click(D, 'et-file');
  setPage(D, { fdlg: { title: IS_WIN ? 'Abrir' : 'Select image', icon: 'etcher', path: IS_WIN ? WIN_DL : '/home/operator/Downloads', items: DL_FILES(), sel: null, name: '', filter: IS_WIN ? 'OS Images (*.img;*.iso;*.zip...)' : '' } }, true);
  yield* D.wait(900);
  yield* click(D, `fd-${k}`);
  setPage(D, { fdlg: { ...D.ssh.page.fdlg, sel: k, name: img } }, true);
  yield* D.wait(700);
  yield* click(D, 'fd-ok');
  setPage(D, { fdlg: null, etcher: { file: img, size } }, true);
  yield* D.wait(1200);
  D.act(2);
  yield* click(D, 'et-target');
  setPage(D, { etcher: { ...D.ssh.page.etcher, pick: 'off' } }, true);
  yield* D.wait(1000);
  setPage(D, { hl: 'et-t0' });
  yield* click(D, 'et-t0');
  setPage(D, { hl: null, etcher: { ...D.ssh.page.etcher, pick: 'on' } }, true);
  yield* D.wait(800);
  yield* click(D, 'et-tsel');
  setPage(D, { etcher: { ...D.ssh.page.etcher, pick: null, target: tgt } }, true);
  yield* D.wait(1000);
  D.act(3);
  setPage(D, { hl: 'et-flash' });
  yield* click(D, 'et-flash');
  setPage(D, { hl: null });
  if (IS_WIN) yield* uacYes(D, 'balenaEtcher', 'etcher', 'Balena Ltd');
  else {
    setPage(D, { polkit: true, pw: 0 }, true);
    yield* D.wait(900);
    yield* typeField(D, 'pw', 'x'.repeat(10), { cps: 12, mask: true });
    yield* D.wait(300);
    yield* click(D, 'pk-ok');
    setPage(D, { polkit: null, pw: 0, focus: null, hl: null }, true);
  }
  D.state.dd = stick;
  const e0 = D.ssh.page.etcher;
  yield* D.tween(flashMs, t => setPage(D, { etcher: { ...e0, phase: 'flash', pct: t * 100, rate: 31 + 6 * Math.sin(t * 9) } }), lin);
  yield* D.tween(flashMs * 0.6, t => setPage(D, { etcher: { ...e0, phase: 'verify', pct: t * 100 } }), lin);
  D.state.dd = null;
  setPage(D, { etcher: { ...e0, phase: 'done' } }, true);
  yield* D.wait(1400);
  D.act(4);
  if (IS_WIN) {
    setPage(D, { fmt: true }, true);
    yield* D.wait(1600);
    setPage(D, { hl: 'fmt-cancel' });
    yield* click(D, 'fmt-cancel');
    setPage(D, { fmt: false, hl: null }, true);
    yield* D.wait(600);
  }
}

function* etcherRun(D) {
  const t = D.ssh;
  yield* D.shot(fillNb(D), 400);
  // the browser closes: the desktop, with the programs of part 1
  setPage(D, { ...DESK0, icons: IS_WIN ? WIN_ICONS_ALL : ['etcher'], clock: '10:51', date: IS_WIN ? '30/11/2026' : 'Nov 30' }, true);
  yield* D.wait(900);
  D.act(0);
  yield* D.shot(D.followStick('host', 'nb', NB_VIEW()), 1800);
  yield* D.stickTo('host', 'nb', 2600);
  yield* D.wait(700);
  yield* D.shot(fillNb(D), 1500);
  D.act(1);
  yield* click(D, IS_WIN ? 'ico-etcher' : 'dock-etcher');
  setPage(D, { app: 'etcher', etcher: {}, running: ['etcher'], iconSel: null }, true);
  yield* D.wait(1300);
  yield* etcherFlash(D, 'host', 0, HOST_IMG, '2.73 GB', 5200);
  yield* D.shot(D.followStick('host', 'nb', NB_VIEW()), 1500);
  yield* D.stickBack('host', 2200);
  D.act(5);
  yield* D.shot(D.followStick('vm', 'nb', NB_VIEW()), 1200);
  yield* D.stickTo('vm', 'nb', 2600);
  yield* D.wait(500);
  yield* D.shot(fillNb(D), 1500);
  setPage(D, { hl: 'et-again' });
  yield* click(D, 'et-again');
  setPage(D, { hl: null, etcher: {} }, true);
  yield* D.wait(900);
  yield* etcherFlash(D, 'vm', 1, STICK_IMG, '2.01 GB', 3800);
  D.act(5);
  yield* D.shot(D.followStick('vm', 'nb', NB_VIEW()), 1500);
  yield* D.stickBack('vm', 2200);
  yield* D.shot(fillNb(D), 1500);
  if (!IS_WIN) {
    D.act(6);
    yield* closeApp(D, 'et-close');
    t.page = null; t.dirty = true;
    t.clear(); dlPrompt(t);
    D.mark('screen');
    yield* D.wait(800);
    yield* D.type(t, 'nb', `chmod 600 ${FAC_APP}-host-ssh-key ${FAC_APP}-vm-ssh-key`, { cps: 22 });
    yield* D.enter(t, 'nb', 300);
    dlPrompt(t);
  }
  yield* D.wait(2200);
}

// --- Host part (Windows): the first SSH access with PuTTYgen + PuTTY -------------------------

// the files in Downloads after the Factory part
const KEY_FILES = () => [
  ...TRAVEL_KEYS.map(n => [n, '1 KB']),
  [HOST_IMG, '2.7 GB'], [STICK_IMG, '2.0 GB'],
];

// the PuTTY window of the notebook terminal (term.js draws the grid in it)
function puttyWin(D, patch) {
  const t = D.ssh;
  t.win = { ...(t.win || {}), ...patch };
  t.dirty = true;
}

// maximize the PuTTY window: the whiptail wizard needs the whole screen
function* puttyMaximize(D) {
  const t = D.ssh;
  puttyWin(D, { hl: 'pt-max' });
  yield* D.wait(900);
  yield* D.tween(800, k => puttyWin(D, { ptr: { a: [760, 560], b: 'pt-max', k } }));
  yield* D.wait(140);
  D.logInput({ c: 1 });
  puttyWin(D, { click: 'pt-max' });
  yield* D.wait(200);
  puttyWin(D, { click: null, hl: null, ptr: null, max: true });
  t.resize(t.cols0, t.rows0);
  D.mark('screen');
  yield* D.wait(700);
}

// VMN, HOSTN and IP come from steps.js: read only when the steps are built
function winSshStep() {
  const dest = `sysadmin@${IP}`, PPK = `${VMN}-host-ssh-key.ppk`, PUTTY_SESSION = HOSTN;
  return {
    title: 'Notebook: acesso SSH ao host (PuTTYgen + PuTTY)',
    guide: {
      what: 'A partir de agora o trabalho é feito pelo **notebook**, conectado ao servidor pela rede. O **PuTTY** abre o terminal do servidor pela conexão **SSH** (acesso remoto seguro), usando a chave baixada da Factory. Antes, o **PuTTYgen** converte essa chave para o formato do PuTTY (`.ppk`).',
      steps: [
        'Abra o menu Iniciar (tecla **Windows**), digite `puttygen` e pressione **Enter**: abre o **PuTTY Key Generator**.',
        `No menu **Conversions**, clique em **Import key**, escolha \`${VMN}-host-ssh-key\` em Downloads e clique em **Abrir**. No aviso **PuTTYgen Notice**, clique em **OK**.`,
        `Clique em **Save private key**. No aviso sobre salvar sem senha (**passphrase**), clique em **Sim**. Salve como \`${PPK}\` em Downloads e feche o PuTTYgen.`,
        `Abra o **PuTTY** pelo menu Iniciar (digite \`putty\`). Em **Host Name (or IP address)**, digite \`${dest}\` (usuário \`sysadmin\` + IP anotado). **Port** fica \`22\` e **Connection type**, \`SSH\`.`,
        `Na árvore **Category**, abra **Connection > SSH > Auth** e clique em **Credentials**. Em **Private key file for authentication**, clique em **Browse...**, escolha \`${PPK}\` e clique em **Abrir**.`,
        `Volte em **Session**, digite \`${PUTTY_SESSION}\` em **Saved Sessions** e clique em **Save**: a conexão fica na lista para os próximos acessos.`,
        'Clique em **Open**. Na primeira conexão, o **PuTTY Security Alert** mostra a impressão digital do servidor: clique em **Accept**.',
        `A janela do PuTTY abre, pequena, e mostra \`sysadmin@${HOSTN}:~$\`: os comandos digitados nela rodam no servidor.`,
      ],
      tip: `O servidor só aceita acesso com o **arquivo de chave**: senha não funciona, o que é mais seguro. Nos próximos acessos, abra o PuTTY, clique em \`${PUTTY_SESSION}\`, em **Load** e em **Open**.`,
      warn: 'O arquivo `.ppk` é a mesma chave privada, em outro formato: guarde-o com o mesmo cuidado que as outras chaves.',
    },
    *run(D) {
      const t = D.ssh;
      yield* D.shot(NB_SHOT, 2600, 0.25);
      D.laptop(true);
      setPage(D, { ...DESK0, icons: WIN_ICONS_ALL, clock: '20:48', date: '01/12/2026' }, true);
      yield* D.wait(500);
      yield* D.shot(fillNb(D), 1600);
      // PuTTYgen: OpenSSH key -> .ppk
      D.act(0);
      yield* startOpen(D, 'puttygen', 'puttygen');
      setPage(D, { app: 'puttygen', pgen: { menu: null, key: false }, running: ['puttygen'], front: 'puttygen' }, true);
      yield* D.wait(1800);
      D.act(1);
      yield* click(D, 'pg-m-Conversions');
      setPage(D, { pgen: { menu: 'Conversions', key: false }, hl: 'pg-import' }, true);
      yield* D.wait(1100);
      yield* click(D, 'pg-import');
      setPage(D, { hl: null, pgen: { menu: null, key: false }, fdlg: { title: 'Load private key:', icon: 'puttygen', items: KEY_FILES(), sel: null, name: '', filter: 'All Files (*.*)', date: '30/11/2026 10:58' } }, true);
      yield* D.wait(1300);
      setPage(D, { hl: 'fd-0' });
      yield* click(D, 'fd-0');
      setPage(D, { hl: null, fdlg: { ...D.ssh.page.fdlg, sel: 0, name: `${VMN}-host-ssh-key` } }, true);
      yield* D.wait(900);
      yield* click(D, 'fd-ok');
      setPage(D, { fdlg: null, pgen: { menu: null, key: true }, msg: { app: 'puttygen', title: 'PuTTYgen Notice', icon: 'info', w: 400, lines: ['Successfully imported foreign key', '(OpenSSH SSH-2 private key (new format)).', 'To use this key with PuTTY, you need to', 'use the "Save private key" command to', "save it in PuTTY's own format."], buttons: [{ label: 'OK', id: 'pgn-ok', primary: true }] } }, true);
      yield* D.wait(3000);
      yield* click(D, 'pgn-ok');
      setPage(D, { msg: null }, true);
      yield* D.wait(1600);
      D.act(2);
      setPage(D, { hl: 'pg-savepriv' });
      yield* click(D, 'pg-savepriv');
      setPage(D, { hl: null, msg: { app: 'puttygen', title: 'PuTTYgen Warning', icon: 'warn', w: 380, lines: ['Are you sure you want to save this key', 'without a passphrase to protect it?'], buttons: [{ label: 'Sim', id: 'pgw-yes', primary: true }, { label: 'Não' }] } }, true);
      yield* D.wait(2400);
      yield* click(D, 'pgw-yes');
      setPage(D, { msg: null, fdlg: { title: 'Save private key as:', icon: 'puttygen', items: KEY_FILES(), sel: null, name: '', ok: 'Salvar', filter: 'PuTTY Private Key Files (*.ppk)', date: '30/11/2026 10:58' } }, true);
      yield* D.wait(900);
      const fd = name => setPage(D, { fdlg: { ...D.ssh.page.fdlg, name } });
      setPage(D, { hl: 'fd-name' });
      for (let i = 0; i < PPK.length; i++) {
        D.pressKeys('nb', keyIdsFor(PPK[i]));
        fd(PPK.slice(0, i + 1));
        yield* D.wait(1000 / 14 * (0.78 + D.rand() * 0.45));
      }
      D.typed();
      D.mark('input');
      yield* D.wait(700);
      setPage(D, { hl: null });
      yield* click(D, 'fd-ok');
      setPage(D, { fdlg: null }, true);
      yield* D.wait(1200);
      yield* click(D, 'pg-close');
      setPage(D, { app: null, pgen: null, running: [], front: null }, true);
      yield* D.wait(900);
      // PuTTY Configuration
      D.act(3);
      yield* startOpen(D, 'putty', 'putty');
      setPage(D, { app: 'putty-config', pc: { cat: 'session', ssh: false, host: '', saved: '', key: '', sessions: [], selSession: null }, running: ['putty'], front: 'putty' }, true);
      yield* D.wait(2000);
      yield* click(D, 'pc-host');
      yield* typeFieldIn(D, 'pc', 'host', 'pc-host', dest);
      setPage(D, { focus: null, hl: null });
      yield* D.wait(1400);
      D.act(4);
      setPage(D, { hl: 'pc-ssh' });
      yield* click(D, 'pc-ssh');
      setPage(D, { hl: null, pc: { ...D.ssh.page.pc, ssh: true } }, true);
      yield* D.wait(1000);
      setPage(D, { hl: 'pc-cred' });
      yield* click(D, 'pc-cred');
      setPage(D, { hl: null, pc: { ...D.ssh.page.pc, cat: 'auth' } }, true);
      yield* D.wait(1500);
      setPage(D, { hl: 'pc-browse' });
      yield* click(D, 'pc-browse');
      const files = [...KEY_FILES(), [PPK, '1 KB']];
      setPage(D, { hl: null, fdlg: { title: 'Select private key file', icon: 'putty', items: files, sel: null, name: '', filter: 'PuTTY Private Key Files (*.ppk)', date: '01/12/2026 20:49' } }, true);
      yield* D.wait(1200);
      const k = files.length - 1;
      // the .ppk is below the visible rows: the list scrolls down to it first
      yield* move(D, 'fd-list', 800);
      yield* D.wait(250);
      const scEnd = fileDlgMaxScroll(files.length);
      yield* D.tween(900, e => setPage(D, { fdlg: { ...D.ssh.page.fdlg, scroll: scEnd * e } }));
      D.mark('screen');
      yield* D.wait(500);
      setPage(D, { hl: `fd-${k}` });
      yield* click(D, `fd-${k}`);
      setPage(D, { hl: null, fdlg: { ...D.ssh.page.fdlg, sel: k, name: PPK } }, true);
      yield* D.wait(800);
      yield* click(D, 'fd-ok');
      setPage(D, { fdlg: null, pc: { ...D.ssh.page.pc, key: `${WIN_DL}\\${PPK}` }, hl: 'pc-key' }, true);
      yield* D.wait(1800);
      D.act(5);
      setPage(D, { hl: 'pc-session' });
      yield* click(D, 'pc-session');
      setPage(D, { hl: null, pc: { ...D.ssh.page.pc, cat: 'session' } }, true);
      yield* D.wait(1000);
      yield* click(D, 'pc-saved');
      yield* typeFieldIn(D, 'pc', 'saved', 'pc-saved', PUTTY_SESSION);
      setPage(D, { focus: null, hl: 'pc-save' });
      yield* D.wait(600);
      yield* click(D, 'pc-save');
      setPage(D, { hl: null, pc: { ...D.ssh.page.pc, sessions: [PUTTY_SESSION], selSession: PUTTY_SESSION } }, true);
      yield* D.wait(1500);
      D.act(6);
      setPage(D, { hl: 'pc-open' });
      yield* click(D, 'pc-open');
      setPage(D, { hl: null, app: null, pc: null }, true);
      D.link(true);
      yield* D.wait(700);
      setPage(D, { palert: true }, true);
      yield* D.wait(4200);
      setPage(D, { hl: 'pa-accept' });
      yield* click(D, 'pa-accept');
      // the PuTTY window: 80x24, in the middle of the desktop
      D.act(7);
      t.page = null;
      t.win = { title: `${IP} - PuTTY`, max: false, desk: { icons: WIN_ICONS_ALL, clock: '20:52', date: '01/12/2026' } };
      t.resize(80, 24);
      t.clear();
      D.mark('screen');
      yield* D.out(t, `Using username "sysadmin".\nAuthenticating with public key "sysadmin@${HOSTN}"\n`);
      yield* D.out(t, HOST_MOTD, 40);
      puttyWin(D, { title: `sysadmin@${HOSTN}: ~` });
      hostPrompt(t);
      yield* D.wait(2200);
    },
  };
}

// types into a field kept inside an object of the page (page[obj][key])
function* typeFieldIn(D, obj, key, hl, text, { cps = 12, pre = 450 } = {}) {
  setPage(D, { focus: hl, hl });
  if (pre) yield* D.wait(pre);
  for (let i = 0; i < text.length; i++) {
    D.pressKeys('nb', keyIdsFor(text[i]));
    setPage(D, { [obj]: { ...D.ssh.page[obj], [key]: text.slice(0, i + 1) } });
    yield* D.wait(1000 / cps * (0.78 + D.rand() * 0.45));
  }
  D.typed();
  D.mark('input');
}
