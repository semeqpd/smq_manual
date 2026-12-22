// Parts 3 to 5: the appliance console 0.9.0 in the notebook browser. Part 3 is
// the first access (login with the access key, forced password change, first
// screen); part 4 puts the OnPremise online in the order the console asks for
// in "What to do next" (license, address, upload, install) and shows
// Monitoring, which appears only once the app runs, and the portal sign-in;
// part 5 recovers a forgotten console password. Every step carries its manual text (`guide`); D.act(n)
// highlights the n-th action of that text while the animation performs it.

// --- timeline helpers -------------------------------------------------------------------

function setPage(D, patch, mark = false) {
  D.ssh.page = { ...D.ssh.page, ...patch };
  D.ssh.dirty = true;
  if (mark) D.mark('screen');
}

// types into a page field: text fields show the characters, password fields
// (mask) only count them
function* typeField(D, name, text, { cps = 12, mask = false, pre = 450 } = {}) {
  setPage(D, { focus: name, hl: name });
  if (pre) yield* D.wait(pre);
  D.maskKeys = mask;
  for (let i = 0; i < text.length; i++) {
    D.pressKeys('nb', keyIdsFor(text[i]));
    setPage(D, { [name]: mask ? i + 1 : text.slice(0, i + 1) });
    const base = 1000 / cps;
    yield* D.wait(base * (0.78 + D.rand() * 0.45));
  }
  D.maskKeys = false;
  D.typed();
  D.mark('input');
}

// a key on a page; Enter right after typing waits PRE_ENTER first
function* pageKey(D, id, after = 250) {
  if (id === 'Enter') yield* D.preEnter();
  else if (id === 'Tab') D.typedAt = -1e9;
  D.pressKeys('nb', [id]);
  yield* D.wait(after);
}

const lin = t => t;

// the mouse pointer glides from where it is to an element (or a point)
function* move(D, target, ms = 750) {
  const ptr = D.ssh.page.ptr;
  const a = ptr ? ptr.b : [930, 600];
  yield* D.tween(ms, k => setPage(D, { ptr: { a, b: target, k } }));
}

function* click(D, target, { ms = 750, hold = 200 } = {}) {
  yield* move(D, target, ms);
  yield* D.wait(140);
  D.logInput({ c: 1 });
  setPage(D, { click: target });
  yield* D.wait(hold);
  setPage(D, { click: null });
  D.mark('screen');
}

// the pointer moves up to the top edge of the screen, out of the content
function* away(D, ms = 700) {
  const ptr = D.ssh.page.ptr;
  if (!ptr || (ptr.b && typeof ptr.b === 'object' && 'top' in ptr.b)) return;
  yield* move(D, { top: ptr.b }, ms);
}

// the page scrolls to a card (or a number of px, or 'end'). The pointer
// stays where it is on the screen while the page moves under it; with
// { away } it first goes up to the top edge, out of what is being read
function* scrollTo(D, target, ms = 1300, { away: off = false } = {}) {
  if (off) yield* away(D);
  const s = D.ssh.page.scroll;
  const ptr = D.ssh.page.ptr;
  if (ptr && typeof ptr.b === 'string') {
    const pinned = { id: ptr.b, sc: s ?? 0 };
    setPage(D, { ptr: { a: pinned, b: pinned, k: 1 } });
  }
  const a = s && typeof s === 'object' ? s.b : (s ?? 0);
  yield* D.tween(ms, k => setPage(D, { scroll: { a, b: target, k } }));
  setPage(D, { scroll: target });
  D.mark('screen');
}

// a job in progress: the sliding bar keeps moving
function* working(D, ms, patch = () => ({})) {
  const k0 = D.ssh.page.barK || 0;
  yield* D.tween(ms, t => setPage(D, { barK: k0 + t * ms / 1100, ...patch(t) }), lin);
}

// the file manager opens on Downloads and the operator drags one file onto a
// drop zone (the zone lights up under the file)
function* dragFile(D, items, index, zone) {
  setPage(D, { files: { items, sel: null } }, true);
  yield* D.wait(700);
  yield* move(D, `file-${index}`, 900);
  setPage(D, { files: { items, sel: index } });
  yield* D.wait(350);
  setPage(D, { drag: items[index][0] });
  yield* move(D, zone, 1400);
  setPage(D, { dropHot: zone });
  yield* D.wait(450);
  setPage(D, { drag: null, dropHot: null, files: null });
  D.mark('screen');
}

const LIC_NONE = { tone: 'danger', label: 'Not activated', msg: 'No license has been activated on this appliance yet.', since: '—', until: '—', checked: '01/12/2026, 21:00:03' };
const LIC_ACTIVE = { tone: 'active', label: 'Active', msg: 'The appliance license is up to date.', since: '1 de dez. de 2026', until: '1 de dez. de 2027', checked: '01/12/2026, 21:07:33' };
const DOWNLOADS = [[LIC_FILE, '780 B'], [BUNDLE_FILE, '1.8 GB']];

// state of the signed-in console right after the password change
const CONSOLE0 = {
  view: 'app', tab: 'system', scroll: 0, busy: false, next: false, monTab: false, notice: 'Password saved.',
  ptr: null, click: null, hover: null, glow: null, flash: null, files: null, drag: null, dropHot: null, dl: null,
  appState: 'none', saved: null, siteHost: '', siteDomain: '', siteBusy: false, siteMsg: null,
  upPct: null, upMsg: null, staged: [], job: null, actDone: false, actMsg: null, healthMsg: null,
  lic: LIC_NONE, licRows: [], licResult: null, licPreview: false, licBusy: false,
};

// the services starting during the first install, newest first (Monitoring
// "Events, last hour")
const START_EVENTS = [
  ['21:13:41', 'Reverse Proxy'], ['21:13:39', 'Portal'], ['21:13:37', 'Pre-analysis'], ['21:13:36', 'Processing'],
  ['21:13:33', 'API Gateway'], ['21:13:30', 'Scheduler'], ['21:13:28', 'MQTT Broker'], ['21:13:27', 'Message Queue'],
  ['21:13:22', 'Certificate Authority'], ['21:13:20', 'File Storage'], ['21:13:18', 'Document Store'], ['21:13:16', 'Database'],
].map(([t, s]) => [t, s, 'Started']);

// --- the steps -----------------------------------------------------------------------

const PART3 = STEPS.length;
const CONSOLE_URL = `${IP}:8443`;
const fillNb = D => D.fill(D.w.nbScreen, D.w.nbScreenSize, 1.03);

STEPS.push(
  {
    title: 'Console do appliance: login com a chave (porta 8443)',
    guide: {
      what: 'A **console do appliance** é uma página web: é por ela que o OnPremise é instalado, a licença é ativada, o sistema é acompanhado e os backups são cuidados. Ela abre em qualquer navegador da rede do cliente.',
      steps: [
        IS_WIN ? 'Encerre o acesso remoto: digite `exit` no PuTTY e pressione Enter. A janela do PuTTY fecha sozinha.' : 'Encerre o acesso remoto: digite `exit` duas vezes no terminal.',
        'Abra o navegador e digite `https://192.168.67.67:8443` (o IP do servidor seguido de `:8443`).',
        `Usuário: \`admin\`. Senha: a **chave de acesso**, que está no arquivo \`${FAC_APP}-vm-dashboard-password.txt\` baixado no Delivery da Factory (uma chave de 24 caracteres, como \`xxxxxxxxxxxxxxxxxxxxxxxx\`). Abra o arquivo, copie a chave e cole no campo **Password**.`,
        'Clique em **Sign in** (ou pressione Enter).',
      ],
      tip: 'O navegador mostra um aviso de “conexão não segura” ao abrir a console. É esperado: a console usa um certificado próprio. Clique em **Avançado → Aceitar o risco e continuar**.',
    },
    *run(D) {
      const t = D.ssh;
      // the camera stays on the notebook from the end of the VM wizard
      yield* D.shot(fillNb(D), 500);
      // the VM is configured: the first exit ends the SSH session (the beam
      // goes out) and drops back to the notebook shell; the second one
      // closes the terminal, and only then the browser opens
      D.act(0);
      yield* D.type(t, 'nb', 'exit', { cps: 10 });
      yield* D.preEnter();
      D.pressKeys('nb', ['Enter']);
      t.write('\n');
      D.link(false);
      yield* D.wait(260);
      if (IS_WIN) {
        // PuTTY closes its window with the session (Only on clean exit)
        t.win = null;
        setPage(D, { ...DESK0, icons: WIN_ICONS_ALL, clock: '21:04', date: '01/12/2026' }, true);
        yield* D.wait(1300);
      } else {
        yield* D.out(t, `logout\nConnection to ${IP} closed.\n`);
        localPrompt(t);
        yield* D.wait(1400);
        yield* D.type(t, 'nb', 'exit', { cps: 10 });
        yield* D.enter(t, 'nb', 300);
      }
      yield* D.wait(400);
      D.act(1);
      setPage(D, { desk: null, ptr: null, view: 'blank', url: '', urlEdit: '', focus: 'url' }, true);
      yield* D.wait(900);
      const url = `https://${CONSOLE_URL}`;
      setPage(D, { hl: 'url' });
      for (let i = 0; i < url.length; i++) {
        D.pressKeys('nb', keyIdsFor(url[i]));
        setPage(D, { urlEdit: url.slice(0, i + 1) });
        yield* D.wait(1000 / 12 * (0.78 + D.rand() * 0.45));
      }
      D.typed();
      D.mark('input');
      yield* pageKey(D, 'Enter', 450);
      setPage(D, { view: 'login', url: CONSOLE_URL, urlEdit: null, focus: 'user', hl: null }, true);
      yield* D.wait(1300);
      D.act(2);
      yield* typeField(D, 'user', 'admin', { cps: 9 });
      yield* D.wait(400);
      yield* pageKey(D, 'Tab', 300);
      setPage(D, { focus: 'pass', hl: null, note: true }, true);
      yield* D.wait(1800);
      yield* typeField(D, 'pass', ACCESS_KEY, { cps: 16, mask: true });
      yield* D.wait(1800);
      D.act(3);
      yield* D.preEnter();
      D.pressKeys('nb', ['Enter']);
      setPage(D, { press: 'signin' });
      yield* D.wait(160);
      setPage(D, { press: null });
      yield* D.wait(500);
    },
  },
  {
    title: 'Primeiro acesso: troca obrigatória da senha',
    guide: {
      what: 'No primeiro acesso a console **obriga** a criar uma senha nova antes de mostrar qualquer outra tela. A partir daqui, o acesso passa a ser feito com essa senha.',
      steps: [
        '**Current password** já vem preenchido com a chave usada no login.',
        'Em **New password**, digite a nova senha (mínimo de 12 caracteres).',
        'Repita a mesma senha em **Repeat the new password**.',
        'Clique em **Save password**.',
      ],
      warn: 'Guarde a nova senha em local seguro e entregue ao responsável do cliente. Ela fica gravada no disco criptografado do appliance e continua valendo mesmo se a máquina virtual for reinstalada.',
    },
    *run(D) {
      yield* D.shot(fillNb(D), 500);
      // must_change: the console keeps the key typed at the login as the
      // current password and accepts nothing but the password change
      D.act(0);
      setPage(D, { view: 'change', user: '', pass: 0, cur: ACCESS_KEY.length, nw: 0, nw2: 0, focus: 'nw', hl: null, note: true }, true);
      yield* D.wait(4200);
      D.act(1);
      yield* typeField(D, 'nw', 'x'.repeat(NEW_PW_LEN), { cps: 13, mask: true });
      yield* D.wait(500);
      yield* pageKey(D, 'Tab', 300);
      D.act(2);
      yield* typeField(D, 'nw2', 'x'.repeat(NEW_PW_LEN), { cps: 13, mask: true });
      yield* D.wait(1200);
      D.act(3);
      yield* D.preEnter();
      D.pressKeys('nb', ['Enter']);
      setPage(D, { press: 'save' });
      yield* D.wait(160);
      setPage(D, { press: null });
      yield* D.wait(600);
    },
  },
  {
    title: 'Console do appliance: primeira tela',
    guide: {
      what: 'Esta é a tela principal, aba **System**. Ainda não há nada instalado, e a própria console diz, em **What to do next**, o que fazer em seguida.',
      steps: [
        '**Installed release**, no alto, resume a situação: ainda sem aplicação instalada.',
        'O botão **What to do next** abre um quadro com a próxima tarefa: agora, ativar a licença.',
        'A aba **Licenses** em vermelho também avisa que ainda não há licença ativa.',
        'Role a página para conhecer os cartões: **Network address** (endereço) e **Update package** (envio do pacote), ainda bloqueado.',
      ],
      tip: 'A ordem que a console pede: **1) licença**, **2) endereço** e **3) pacote do OnPremise**. As próximas etapas seguem essa ordem.',
    },
    *run(D) {
      yield* D.shot(fillNb(D), 500);
      D.act(0);
      setPage(D, { ...CONSOLE0, url: CONSOLE_URL }, true);
      yield* D.wait(1400);
      setPage(D, { flash: 'release' });
      yield* D.wait(2800);
      setPage(D, { flash: null });
      D.act(1);
      yield* click(D, 'btn-next', { ms: 1100 });
      setPage(D, { next: true }, true);
      yield* D.wait(3600);
      yield* click(D, 'btn-next', { ms: 300 });
      setPage(D, { next: false }, true);
      D.act(2);
      setPage(D, { glow: 'tab-license' });
      yield* D.wait(3000);
      setPage(D, { glow: null });
      D.act(3);
      yield* scrollTo(D, 'card-address', 1600, { away: true });
      yield* D.wait(3000);
      yield* scrollTo(D, 'end', 1800);
      setPage(D, { flash: 'card-update' });
      yield* D.wait(3500);
      setPage(D, { flash: null });
    },
  },
);

const PART4 = STEPS.length;

STEPS.push(
  {
    title: 'Licença: adicionar e ativar o arquivo .smqlic',
    guide: {
      what: 'Sem licença ativa, a console não deixa instalar nem ligar o OnPremise. A licença é um arquivo **.smqlic** enviado pela SEMEQ e emitido para **este** appliance: arquivo de outro appliance é recusado.',
      steps: [
        'Clique em **What to do next** e em **Review license** (ou abra a aba **Licenses**). O vermelho indica que ainda não há licença ativa.',
        'Arraste o arquivo **.smqlic** para a área tracejada (ou clique nela e escolha o arquivo).',
        'A console confere o arquivo e mostra **Review license**: produto e quantos dias serão adicionados.',
        'Clique em **Activate license**.',
        'Pronto: **System license** fica **Active**, com as datas de início e de fim. A aba deixa de ficar vermelha. As licenças já usadas ficam em **License history**.',
      ],
      figure: 'license',
      tip: 'As licenças se somam: uma licença nova ativada antes do fim da atual tem os dias somados **depois** da cobertura existente. Renovar cedo não faz perder dias.',
      warn: 'O appliance confere a licença de hora em hora. Se ela vencer, o OnPremise continua funcionando por mais **7 dias**. Depois disso os serviços são parados até que uma nova licença seja ativada.',
    },
    *run(D) {
      yield* D.shot(fillNb(D), 500);
      D.act(0);
      yield* scrollTo(D, 0, 1200);
      yield* click(D, 'btn-next', { ms: 1000 });
      setPage(D, { next: true }, true);
      yield* D.wait(1900);
      yield* click(D, 'next-go');
      setPage(D, { next: false, tab: 'license', scroll: 0, notice: null }, true);
      yield* D.wait(3600);
      D.act(1);
      yield* dragFile(D, DOWNLOADS, 0, 'license-drop');
      setPage(D, { licBusy: true, licResult: { kind: '', title: 'Checking license', text: `Uploading and validating ${LIC_FILE}...` } }, true);
      yield* working(D, 1400);
      D.act(2);
      setPage(D, { licBusy: false, licPreview: true, licResult: { kind: 'ok', title: 'License validated', text: "Review the license details below. Confirming activation adds these days after the appliance's existing license coverage." } }, true);
      yield* D.wait(1000);
      yield* scrollTo(D, 'card-lic-add', 1300, { away: true });
      yield* D.wait(4200);
      D.act(3);
      yield* click(D, 'lic-activate');
      setPage(D, { licPreview: false, licBusy: true, busy: true, licResult: { kind: '', title: 'License saved', text: 'Updating the appliance and portal license states...' } }, true);
      yield* working(D, 2000);
      D.act(4);
      setPage(D, {
        licBusy: false, busy: false, lic: LIC_ACTIVE,
        licResult: { kind: 'ok', title: 'License activated', text: 'The license was saved and the appliance and portal states were updated.' },
        licRows: [{ uuid: LIC_UUID, active: true, until: '01/12/2027, 21:07:31' }],
      }, true);
      yield* D.wait(2200);
      yield* scrollTo(D, 0, 1300, { away: true });
      setPage(D, { flash: 'card-lic-status' });
      yield* D.wait(4200);
      setPage(D, { flash: null });
    },
  },
  {
    title: 'Endereço do appliance e DNS',
    guide: {
      what: 'Aqui se define o endereço que as pessoas vão usar para abrir o OnPremise. O **IP** é obrigatório. O **nome** (domínio) é opcional, mais fácil de lembrar, mas só funciona se o **DNS** da empresa souber para qual IP ele aponta.',
      steps: [
        'Clique em **What to do next** e em **Configure address**. A console abre a aba **System** no cartão **Network address**.',
        'Clique em **Use the address in my browser**: o IP usado para abrir a console é preenchido sozinho.',
        'Se a empresa tiver um nome para o servidor, digite-o em **Domain name** (ex.: `onpremise.suaempresa.com.br`). Sem nome, deixe vazio.',
        'Clique em **Save**. O endereço fica guardado e é usado automaticamente na primeira instalação.',
        'No topo da página, **Address** passa a mostrar o IP e o nome.',
      ],
      figure: 'dns',
      warn: 'Peça à TI do cliente para criar o registro no DNS **antes** de divulgar o nome. Enquanto isso não for feito, os computadores não encontram o OnPremise pelo nome. Nesse caso, use o IP.',
      tip: 'Dá para trocar o endereço depois: salve o novo valor e clique em **Apply to the running app**.',
    },
    *run(D) {
      yield* D.shot(fillNb(D), 500);
      D.act(0);
      yield* click(D, 'btn-next', { ms: 1000 });
      setPage(D, { next: true }, true);
      yield* D.wait(1900);
      yield* click(D, 'next-go');
      setPage(D, { next: false, tab: 'system', scroll: 0, licResult: null, notice: null }, true);
      yield* scrollTo(D, 'card-address', 1300);
      setPage(D, { flash: 'card-address' });
      yield* D.wait(1600);
      setPage(D, { flash: null });
      D.act(1);
      yield* click(D, 'site-detect', { ms: 1100 });
      setPage(D, { siteHost: IP, hl: 'siteHost' }, true);
      yield* D.wait(1800);
      D.act(2);
      yield* click(D, 'site-domain');
      setPage(D, { hl: null });
      yield* typeField(D, 'siteDomain', SITE_DOMAIN, { cps: 15 });
      yield* D.wait(900);
      D.act(3);
      yield* click(D, 'site-save');
      setPage(D, { focus: null, hl: null, siteBusy: true, siteMsg: ['', 'Saving...'] });
      yield* working(D, 900);
      setPage(D, { siteBusy: false, saved: { host: IP, domain: SITE_DOMAIN }, siteMsg: ['ok', 'Address saved.'] }, true);
      yield* D.wait(3200);
      D.act(4);
      yield* scrollTo(D, 0, 1600, { away: true });
      setPage(D, { hl: 'sys-address' });
      yield* D.wait(3600);
      setPage(D, { hl: null });
    },
  },
  {
    title: 'System: enviar o pacote do OnPremise',
    guide: {
      what: 'O OnPremise chega como um **arquivo de atualização** assinado pela SEMEQ (termina em `.bundle.tar`). A primeira instalação segue exatamente o mesmo caminho de todas as atualizações futuras.',
      steps: [
        'Na aba **System**, clique em **What to do next** e em **Go to upload** (ou role até **Update package**). A área de envio agora está liberada.',
        'Arraste o arquivo `.bundle.tar` para a área tracejada (ou clique e escolha o arquivo).',
        'Aguarde o envio: a barra mostra a porcentagem e a velocidade.',
        'A console confere se o arquivo é original (assinatura da SEMEQ). Se estiver tudo certo, ele aparece em **Ready to install**.',
      ],
      warn: 'Não feche nem recarregue a aba do navegador durante o envio: isso cancela o envio.',
      tip: 'Um arquivo alterado ou corrompido é recusado já no envio, e nada é instalado. Em **Ready to install**, **Remove** descarta um pacote que não será usado.',
    },
    *run(D) {
      yield* D.shot(fillNb(D), 500);
      D.act(0);
      yield* click(D, 'btn-next', { ms: 1000 });
      setPage(D, { next: true }, true);
      yield* D.wait(1900);
      yield* click(D, 'next-go');
      setPage(D, { next: false, siteMsg: null }, true);
      yield* scrollTo(D, 'card-update', 1500);
      setPage(D, { flash: 'card-update' });
      yield* D.wait(1600);
      setPage(D, { flash: null });
      D.act(1);
      yield* dragFile(D, DOWNLOADS, 1, 'drop');
      D.act(2);
      setPage(D, { upPct: 0, upMsg: ['', `Uploading ${BUNDLE_FILE}...`] }, true);
      yield* D.tween(5200, k => {
        const pct = Math.round(k * 100);
        setPage(D, { upPct: pct, upMsg: ['', `Uploading ${BUNDLE_FILE}... ${pct}% · ${(38 + 6 * hnoise(Math.floor(k * 40), 5)).toFixed(1)} MB/s`] });
      }, lin);
      D.mark('screen');
      D.act(3);
      setPage(D, { upMsg: ['', 'Checking the file on the appliance...'] }, true);
      yield* D.wait(2200);
      setPage(D, {
        upPct: null, upMsg: ['ok', `Ready to install: version ${PKG_VERSION}. Press Install when you are ready.`],
        staged: [{ name: PKG_NAME, meta: `Version ${PKG_VERSION} · 1843.2 MB` }],
      }, true);
      yield* D.wait(4200);
    },
  },
  {
    title: 'Primeiro deploy: instalar e acompanhar',
    guide: {
      what: 'Ao clicar em **Install**, a console prepara e liga todos os serviços do OnPremise. Ela mesma confere se a nova versão ficou saudável. Se algo der errado, volta sozinha para a situação anterior.',
      steps: [
        'Clique em **Install** no pacote listado em **Ready to install**.',
        'Acompanhe em **Activity**, no topo da página. Leva alguns minutos e não é preciso fazer nada.',
        'Ao terminar aparece **The new version is now running.**',
        '**State** fica **Running** e **Open the appliance** mostra o link do OnPremise para os usuários.',
        '**Check the appliance** confirma, a qualquer momento, que o sistema está respondendo.',
      ],
      figure: 'install',
      tip: 'Nas próximas atualizações, **Go back to the previous version** volta para a versão anterior com um clique. Na primeira instalação esse botão fica desativado porque ainda não existe versão anterior.',
    },
    *run(D) {
      yield* D.shot(fillNb(D), 500);
      D.act(0);
      yield* click(D, 'staged-install', { ms: 1000 });
      setPage(D, { busy: true, upMsg: null, actMsg: ['', `Starting the install of ${PKG_NAME}...`] }, true);
      yield* scrollTo(D, 0, 1400, { away: true });
      D.act(1);
      setPage(D, { flash: 'card-activity' });
      const phases = [
        [0, 'Preparing the update...', 1200], [1, 'Checking the update...', 1500], [1, 'Unpacking the update...', 1500],
        [1, 'Preparing the install...', 800], [1, 'Fetching the appliance secrets...', 700], [1, 'Unlocking the appliance secrets...', 700],
        [2, 'Applying the appliance configuration...', 900],
        ...[1, 4, 7, 10, 12, 14].map(n => [2, `Loading the application images... (${n}/14 images)`, 480]),
        [2, 'Installing the new version...', 2400],
        [3, 'Checking the new version is healthy...', 2600], [4, 'Finishing up...', 900],
      ];
      for (const [step, text, ms] of phases) {
        setPage(D, { actMsg: null, job: { step, text } }, true);
        yield* working(D, ms);
      }
      D.act(2);
      setPage(D, {
        busy: false, job: null, actDone: true, actMsg: ['ok', 'The new version is now running.'],
        appState: 'running', lastUpdate: DT_INSTALL, portal: `https://${SITE_DOMAIN}`, staged: [],
        siteMsg: null, monTab: true, portalPass: true,
      }, true);
      yield* D.wait(3600);
      D.act(3);
      setPage(D, { flash: 'release' });
      yield* D.wait(2200);
      setPage(D, { flash: 'card-status' });
      yield* move(D, 'portal-link', 1100);
      yield* D.wait(2800);
      setPage(D, { flash: null });
      D.act(4);
      yield* click(D, 'btn-health');
      setPage(D, { healthMsg: ['', 'Checking...'] }, true);
      yield* D.wait(1100);
      setPage(D, { healthMsg: ['ok', 'The appliance is responding.'] }, true);
      yield* D.wait(2600);
      setPage(D, { glow: 'tab-monitor' });
      yield* D.wait(1600);
    },
  },
  {
    title: 'Monitoring: a saúde do sistema',
    guide: {
      what: 'A aba **Monitoring** só aparece depois que o OnPremise está rodando. Ela mostra, ao vivo, se o servidor está folgado ou sobrecarregado e se cada parte do sistema está funcionando.',
      steps: [
        'Os quadros do topo resumem o servidor: processador (**CPU**), memória, carga, espaço do disco de dados e do sistema, leitura/escrita em disco.',
        'O gráfico mostra os últimos 15 minutos de CPU (azul) e memória (verde). Passe o mouse sobre ele para ver os valores de cada momento.',
        'Em **Services**, cada parte do OnPremise aparece com o seu status. **Healthy** e **Running** significam que está funcionando.',
        'Em **Events**, a última hora: serviços que iniciaram, pararam, reiniciaram ou ficaram sem memória.',
        '**Download 24 h report**, abaixo do gráfico, baixa um relatório das últimas 24 horas, útil para enviar ao suporte.',
      ],
      tip: 'Os anéis de CPU e memória ficam **amarelos** a partir de 70% de uso e **vermelhos** a partir de 90%. Vermelho frequente é sinal para avisar o suporte.',
      warn: 'A marca **out of memory** ao lado de um serviço indica que ele ficou sem memória. Se aparecer, baixe o relatório de 24 h e envie ao suporte.',
    },
    *run(D) {
      yield* D.shot(fillNb(D), 500);
      const live = function* (ms) {
        for (let t = 0; t < ms; t += 1000) {
          setPage(D, { monT: (D.ssh.page.monT || 0) + 1 });
          yield* D.wait(Math.min(1000, ms - t));
        }
      };
      D.act(0);
      yield* click(D, 'tab-monitor', { ms: 1000 });
      setPage(D, { tab: 'monitor', scroll: 0, glow: null, healthMsg: null, monT: 0, monClock: 21 * 3600 + 5 * 60, dataPct: 2.4, events: START_EVENTS, flash: 'kpis' }, true);
      yield* live(4500);
      setPage(D, { flash: null });
      D.act(1);
      yield* move(D, 'chart', 900);
      yield* D.tween(3600, k => setPage(D, { chartHover: 30 + k * 125, ptr: { a: 'chart-hover', b: 'chart-hover', k: 1 } }));
      yield* live(1500);
      setPage(D, { chartHover: null, ptr: { a: 'chart', b: 'chart', k: 1 } });
      D.act(2);
      yield* scrollTo(D, 'card-svc', 1600, { away: true });
      yield* live(5000);
      D.act(3);
      yield* scrollTo(D, 'card-evt', 1600);
      yield* live(4000);
      D.act(4);
      yield* scrollTo(D, 'mon-bar', 1600);
      yield* click(D, 'mon-report');
      setPage(D, { reportBusy: true }, true);
      yield* live(1400);
      setPage(D, { reportBusy: false, dl: { name: 'appliance-report-20261202-0021.html', sub: 'Completed — 1.4 MB' } }, true);
      yield* live(3600);
      setPage(D, { dl: null });
      yield* live(1000);
    },
  },
  {
    title: 'Portal: copiar a senha do admin e entrar',
    guide: {
      what: 'Na instalação, a console cria o primeiro usuário do **Portal** do OnPremise, o `admin`, com uma senha aleatória. Essa senha não aparece na tela: o botão **Copy portal password** a copia para a área de transferência, para colar no login do Portal.',
      steps: [
        'Volte à aba **System**. Em **Maintenance and portal access**, clique em **Copy portal password**.',
        'A mensagem confirma a cópia e mostra até quando a senha pode ser copiada: **Portal password for admin copied. It stops being available at ...**',
        `Abra o Portal no navegador: \`https://${IP}\`.`,
        'Em **Username**, digite `admin`. Em **Password**, cole a senha com **Ctrl+V**.',
        'Clique em **Sign In**: o Portal abre como administrador.',
      ],
      warn: 'A senha só pode ser copiada até o horário mostrado na mensagem: **72 horas depois da instalação**. Depois disso o botão some e a console apaga a cópia guardada. Entre no Portal dentro desse prazo e, já logado, cadastre os usuários do cliente.',
      tip: 'Como a console usa um certificado próprio, o navegador mostra um aviso de “conexão não segura” ao abrir o Portal pelo IP. É esperado: clique em **Avançado → Aceitar o risco e continuar**.',
      end: true,
    },
    *run(D) {
      yield* D.shot(fillNb(D), 500);
      D.act(0);
      yield* click(D, 'tab-system', { ms: 1000 });
      setPage(D, { tab: 'system', scroll: 0, healthMsg: null, flash: 'card-status' }, true);
      yield* D.wait(1600);
      setPage(D, { flash: null, hl: 'btn-portal-pass' }, true);
      yield* D.wait(1200);
      yield* click(D, 'btn-portal-pass');
      setPage(D, { hl: null }, true);
      yield* D.wait(500);
      D.act(1);
      setPage(D, { healthMsg: ['ok', `Portal password for admin copied. It stops being available at ${DT_PORTAL_EXP}.`] }, true);
      yield* away(D);
      yield* D.wait(6500);
      D.act(2);
      yield* openUrl(D, `https://${IP}`, { view: 'portal', url: `https://${IP}/login/`, plUser: '', plPass: 0, plBusy: false, focus: 'plUser' });
      yield* D.wait(2400);
      D.act(3);
      yield* typeField(D, 'plUser', 'admin', { cps: 9 });
      setPage(D, { hl: null });
      yield* D.wait(500);
      yield* click(D, 'pl-pass');
      setPage(D, { focus: 'plPass', hl: 'plPass' }, true);
      yield* D.wait(700);
      D.pressKeys('nb', ['Control', 'v']);
      setPage(D, { plPass: 20 }, true);
      yield* D.wait(1600);
      D.act(4);
      setPage(D, { hl: 'pl-go', focus: null });
      yield* D.wait(900);
      yield* click(D, 'pl-go');
      setPage(D, { hl: null, plBusy: true }, true);
      yield* D.wait(1200);
      // signed in: the portal opens as ADMIN
      setPage(D, { plBusy: false, portalIn: true, url: `https://${IP}/`, ptr: null }, true);
      yield* D.wait(3200);
    },
  },
);

// --- if needed: recover the password of the console ------------------------------------------

const PART5 = STEPS.length;
// request created 15/12/2026, 10:31:07 (UTC-3); authorization issued 10:42:08.
// Each one is valid for 24 hours
const REQ_UNTIL = '16 de dez. de 2026, 10:31:07 BRT', AUTH_UNTIL = '16 de dez. de 2026, 10:42:08 BRT';

STEPS.push(
  {
    title: 'Esqueci a senha da console: baixar o pedido',
    guide: {
      what: 'Use esta parte **só se a senha da console for esquecida**. Nada é reinstalado: a console gera um **pedido assinado** (`.smqreq`), a SEMEQ devolve uma **autorização** (`.smqauth`) e com ela se cria a senha nova.',
      steps: [
        `Abra a console (\`https://${CONSOLE_URL}\`) e, na tela de login, clique em **Forgot password?**.`,
        'Em **Request file**, clique em **Download request file**. O arquivo `.smqreq` vai para a pasta Downloads.',
        '**Deadline for SEMEQ to issue authorization** mostra até quando o pedido vale: 24 horas.',
        TECNICO ? 'Envie o arquivo `.smqreq` para a equipe da SEMEQ e aguarde o arquivo `.smqauth`.' : 'O arquivo `.smqreq` deve chegar à SEMEQ, que emite a autorização na Factory (próxima etapa).',
      ],
      tip: 'Clicar de novo em **Download request file** baixa o mesmo pedido. Se o prazo passar, **Generate new request** cria outro e cancela a autorização emitida para o anterior.',
    },
    *run(D) {
      yield* D.shot(fillNb(D), 500);
      D.act(0);
      yield* openUrl(D, `https://${CONSOLE_URL}`, { ...CONSOLE0, view: 'login', url: CONSOLE_URL, portalIn: false, user: '', pass: 0, note: false, clock: '10:31', date: '15/12/2026', loginMsg: null, notice: null, reqMsg: null, reqUntil: null, authBusy: false, focus: 'user' });
      yield* D.wait(1500);
      setPage(D, { hl: 'lg-forgot', focus: null }, true);
      yield* D.wait(1300);
      yield* click(D, 'lg-forgot');
      setPage(D, { hl: null, view: 'reset', scroll: 0 }, true);
      yield* D.wait(3000);
      D.act(1);
      yield* click(D, 'rs-download', { ms: 1000 });
      setPage(D, { reqMsg: 'Request file downloaded.', reqUntil: REQ_UNTIL, dl: { name: REQ_FILE, pct: 100, sub: 'Completed · 1.1 KB' } }, true);
      yield* D.wait(3200);
      D.act(2);
      setPage(D, { dl: null, flash: 'rs-deadline' }, true);
      yield* away(D);
      yield* D.wait(3600);
      setPage(D, { flash: null });
      D.act(3);
      setPage(D, { files: { items: [[REQ_FILE, '1.1 KB']], sel: 0 } }, true);
      yield* D.wait(3600);
      setPage(D, { files: null }, true);
      yield* D.wait(400);
    },
  },
  ...(TECNICO ? [] : [facResetStep()]),
  {
    title: 'Console: enviar a autorização e criar a senha nova',
    guide: {
      what: 'Com o arquivo `.smqauth` recebido da SEMEQ, volte à mesma tela da console. A autorização só serve para **este** appliance e para o último pedido gerado.',
      steps: [
        'Em **Reset password**, arraste o arquivo `.smqauth` para **Authorization file** (ou clique na área e escolha o arquivo).',
        'A console confere o arquivo: **Authorization file verified**, com o prazo para usar (24 horas depois da emissão).',
        'Digite a senha nova (mínimo de 12 caracteres) e repita em **Confirm new password**.',
        'Clique em **Save new password**.',
        'Aparece **Password reset. Sign in with your new password.** Entre com o usuário `admin` e a senha nova.',
      ],
      tip: 'A autorização vale para **uma única troca**. Ao salvar, todas as sessões abertas da console são encerradas. O OnPremise continua funcionando normalmente.',
      warn: 'Se a console recusar o arquivo, ele venceu ou é de outro pedido: use **Generate new request** e peça uma nova autorização.',
    },
    *run(D) {
      yield* D.shot(fillNb(D), 500);
      D.act(0);
      setPage(D, { ...CONSOLE0, notice: null, clock: '10:44', date: '15/12/2026', view: 'reset', url: CONSOLE_URL, nav: null, job: null, reqMsg: 'Request file downloaded.', reqUntil: REQ_UNTIL }, true);
      yield* D.wait(1800);
      yield* dragFile(D, [[AUTH_FILE, '1.0 KB'], [REQ_FILE, '1.1 KB']], 0, 'rs-drop');
      setPage(D, { authBusy: true }, true);
      yield* D.wait(1300);
      D.act(1);
      setPage(D, { authBusy: false, view: 'resetpw', scroll: 0, useBy: AUTH_UNTIL, rnw: 0, rnw2: 0, focus: 'rnw', flash: 'rp-verified' }, true);
      yield* away(D);
      yield* D.wait(3600);
      setPage(D, { flash: null });
      D.act(2);
      yield* scrollTo(D, 'end', 900);
      yield* typeField(D, 'rnw', 'x'.repeat(NEW_PW_LEN), { cps: 13, mask: true });
      yield* D.wait(400);
      yield* pageKey(D, 'Tab', 300);
      yield* typeField(D, 'rnw2', 'x'.repeat(NEW_PW_LEN), { cps: 13, mask: true });
      yield* D.wait(900);
      D.act(3);
      setPage(D, { focus: null, hl: null });
      yield* click(D, 'rp-go');
      yield* D.wait(400);
      D.act(4);
      setPage(D, { view: 'login', scroll: 0, rnw: 0, rnw2: 0, user: '', pass: 0, focus: 'user', loginMsg: ['ok', 'Password reset. Sign in with your new password.'] }, true);
      yield* away(D);
      yield* D.wait(2200);
      yield* typeField(D, 'user', 'admin', { cps: 9 });
      yield* pageKey(D, 'Tab', 300);
      yield* typeField(D, 'pass', 'x'.repeat(NEW_PW_LEN), { cps: 13, mask: true });
      yield* D.wait(500);
      yield* D.preEnter();
      D.pressKeys('nb', ['Enter']);
      setPage(D, { press: 'signin' });
      yield* D.wait(160);
      setPage(D, {
        press: null, ...CONSOLE0, notice: null, loginMsg: null, focus: null, hl: null, lic: LIC_ACTIVE, licRows: [{ uuid: LIC_UUID, active: true }],
        saved: { host: IP, domain: SITE_DOMAIN }, siteHost: IP, siteDomain: SITE_DOMAIN, appState: 'running', monTab: true, lastUpdate: DT_INSTALL, portal: `https://${SITE_DOMAIN}`, portalPass: false,
      }, true);
      yield* D.wait(3600);
    },
  },
);
