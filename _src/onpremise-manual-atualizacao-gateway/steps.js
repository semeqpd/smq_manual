// The update, step by step. Each step has its manual text (`guide`; plain
// language, **bold** and `code` are the only markup) and a generator that
// plays it; D.act(n) highlights the n-th action while the animation performs
// it. Windows and Linux use the same commands: only the prompt, the desktop
// and the Wi-Fi list change (os.js).

const fillNb = D => D.fill(D.w.nbScreen, D.w.nbScreenSize, 1.03);
const NB_SHOT = () => ({ pos: V(-0.37, 1.2, 0.82), target: V(-0.42, 0.88, 0) });
const BOTH_SHOT = () => ({ pos: V(0.28, 1.32, 2.4), target: V(0.28, 0.95, 0) });
const GW_SHOT = () => ({ pos: V(0.62, 1.04, 1.0), target: V(0.78, 0.89, 0.02) });
// the gateway to the right of the card that covers the left of the scene
const GW_SIDE = () => ({ pos: V(0.46, 1.1, 1.62), target: V(0.56, 0.9, 0) });

const DESK0 = {
  desk: IS_WIN ? 'win' : 'linux', app: null, icons: IS_WIN ? ['bin', 'firefox', 'terminal'] : [], running: [], clock: '14:05', date: IS_WIN ? '09/12/2026' : '9 dez',
  ptr: null, click: null, hl: null, focus: null, view: null, url: null, urlEdit: null, fdlg: null, dl: null,
  wifiOn: SITE_NET, wifiBusy: null, wifiAsk: null, wpass: '',
};
const WEB0 = { desk: null, view: 'blank', url: '', urlEdit: '', focus: 'url', hl: 'url', ptr: null, click: null, dl: null, fdlg: null, scroll: 0, tabTitle: 'Nova aba', tabIcon: null, insecure: false };

function localPrompt(t) {
  if (IS_WIN) t.write('PS C:\\Users\\operator\\Downloads> ', PAL.fg);
  else { t.write('operator@notebook', PAL.bgreen); t.write(':', PAL.fg); t.write('~/Downloads', PAL.bblue); t.write('$ ', PAL.fg); }
}
const gwPrompt = (t, dir = '~') => t.write(`root@${GW_HOST}:${dir}# `, PAL.fg);

// the browser opens empty and the address is typed into it
function* openUrl(D, url, page) {
  setPage(D, WEB0, true);
  yield* D.wait(700);
  for (let i = 0; i < url.length; i++) {
    D.pressKeys('nb', keyIdsFor(url[i]));
    setPage(D, { urlEdit: url.slice(0, i + 1) });
    yield* D.wait(1000 / 16 * (0.78 + D.rand() * 0.45));
  }
  D.mark('input');
  yield* D.wait(900);
  yield* pageKey(D, 'Enter', 450);
  setPage(D, { urlEdit: null, focus: null, hl: null, ...page }, true);
}

// the page closes and the terminal shows, as it was left
function* toTerminal(D, { clear = false } = {}) {
  const t = D.ssh;
  t.page = null; t.dirty = true;
  if (clear) { t.clear(); localPrompt(t); }
  D.mark('screen');
  yield* D.wait(800);
}

function* cmd(D, s, { cps = 20, hold = 650, after = 300 } = {}) {
  yield* D.type(D.ssh, 'nb', s, { cps });
  yield* D.wait(hold);
  yield* D.enter(D.ssh, 'nb', after);
}

// password prompt: nothing is echoed while it is typed
function* password(D, ip) {
  yield* D.out(D.ssh, `root@${ip}'s password: `);
  yield* D.wait(700);
  yield* D.type(D.ssh, 'nb', 'x'.repeat(10), { cps: 12, mask: '' });
  yield* D.enter(D.ssh, 'nb', 600);
}

const PQ_WARN = `** WARNING: connection is not using a post-quantum key exchange algorithm.
** This session may be vulnerable to "store now, decrypt later" attacks.
** The server may need to be upgraded. See https://openssh.com/pq.html
`;

function* hostKey(D, ip) {
  const t = D.ssh;
  yield* D.out(t, `The authenticity of host '${ip} (${ip})' can't be established.
ED25519 key fingerprint is: ${FPR}
Are you sure you want to continue connecting (yes/no/[fingerprint])? `, 14);
  yield* D.wait(1100);
  yield* cmd(D, 'yes', { cps: 7 });
  yield* D.out(t, `Warning: Permanently added '${ip}' (ED25519) to the list of known hosts.\n`);
}

function* loading(D, msg, ms) {
  yield* D.tween(ms, k => setPage(D, { loading: msg, spin: k * ms / 1100 }), lin);
  setPage(D, { loading: null }, true);
}

const REQS = [
  { i: 'TAR', t: 'O pacote de atualização', d: `\`${GW_TAR}\`, na pasta Downloads do notebook.` },
  { i: 'PC', t: `Notebook com ${OS_NAMES[OS]}`, d: 'Na **mesma rede** do gateway e com **Wi-Fi**: no fim, ele conecta direto na rede do gateway.' },
  { i: 'IP', t: 'IP e senha de root do gateway', d: `No exemplo, o gateway está em \`${GW_IP}\`.` },
  { i: 'WEB', t: 'Acesso ao portal OnPremise', d: 'Com permissão para **Provisionamento** do gateway: o portal gera o arquivo de configuração.' },
  { i: 'SSID', t: 'Nome e senha do Wi-Fi da fábrica', d: 'A rede em que o gateway vai trabalhar depois de atualizado.' },
];

const STEPS = [
  {
    title: 'O que você precisa',
    guide: {
      what: `Este manual atualiza o **gateway** para a build ${GW_BUILD}: o pacote vai pela rede, é instalado por comando e, depois do reinício, o gateway é configurado pela página dele.`,
      items: REQS.map(r => `**${r.t}**: ${r.d}`),
      warn: `O pacote completo também troca as configurações do sistema (\`/etc\`), inclusive as de rede. Por isso o gateway **não volta no mesmo IP**: ele é reencontrado pelo Wi-Fi dele e configurado de novo.`,
      tip: 'Mantenha o gateway ligado na energia do começo ao fim.',
    },
    *run(D) {
      D.link('lan');
      yield* D.wait(500);
      yield* D.shot(GW_SIDE, 2000);
      yield* D.tween(600, t => { D.state.reqs = { n: -1, o: t }; });
      for (let n = 0; n < REQS.length; n++) {
        D.state.reqs = { n, o: 1 };
        D.mark('screen');
        yield* D.wait(2600);
      }
      yield* D.tween(600, t => { D.state.reqs = { n: REQS.length - 1, o: 1 - t }; });
      D.state.reqs = null;
      yield* D.wait(200);
    },
  },
  {
    title: 'Portal: gerar o arquivo de configuração',
    guide: {
      what: 'O portal gera um arquivo `.tar` criptografado com tudo o que o gateway precisa para falar com o OnPremise: fábrica, rede, endereço e certificados. Ele é usado no fim, na página do gateway.',
      steps: [
        `Abra o portal (\`https://${SITE_DOMAIN}\`) e vá em **Admin > Gateway > Provisionamento**.`,
        'Em **Fábrica**, escolha a fábrica do gateway.',
        `Em **Rede**, digite o nome do Wi-Fi da fábrica (no exemplo, \`${SITE_NET}\`). Deixe o **Tipo** em **Primária**.`,
        'Confira **Protocolo** e **DNS**: já vêm com o endereço do próprio portal.',
        `Clique em **Gerar arquivo**. O navegador baixa o \`${CFG_FILE}\`.`,
      ],
      tip: 'A senha do Wi-Fi pode ficar fora do arquivo: o gateway pergunta na hora de aplicar. Para gravá-la no arquivo, marque **Incluir a senha no arquivo**.',
      warn: 'Gere o arquivo **agora**. Mais adiante o notebook fica conectado só no Wi-Fi do gateway, sem acesso ao portal.',
    },
    *run(D) {
      yield* D.shot(NB_SHOT, 1700, 0.1);
      D.laptop(true);
      setPage(D, DESK0, true);
      yield* D.shot(fillNb(D), 1400);
      D.act(0);
      yield* openUrl(D, `https://${SITE_DOMAIN}`, { view: 'portal', url: `${SITE_DOMAIN}/administration/gateway/config`, tabTitle: 'Provisionamento', tabIcon: 'favicon', plant: '', netname: '', toast: null });
      setPage(D, { hl: 'portal-menu' });
      yield* D.wait(2000);
      D.act(1);
      setPage(D, { hl: null });
      yield* click(D, 'plant');
      setPage(D, { focus: 'plant', plantOpen: true }, true);
      yield* D.wait(700);
      yield* click(D, 'plant-1');
      setPage(D, { plantOpen: false, plant: 'Fábrica 1', hl: 'plant' }, true);
      yield* D.wait(1100);
      D.act(2);
      setPage(D, { hl: null, focus: null });
      yield* scrollTo(D, 260, 1000);
      yield* click(D, 'netname');
      yield* typeField(D, 'netname', SITE_NET, { cps: 11 });
      yield* D.wait(1500);
      D.act(3);
      setPage(D, { focus: null, hl: 'portal-dns' }, true);
      yield* scrollTo(D, 400, 900);
      yield* D.wait(1900);
      D.act(4);
      setPage(D, { hl: 'portal-gen' }, true);
      yield* D.wait(600);
      yield* click(D, 'portal-gen');
      setPage(D, { hl: null });
      yield* D.wait(500);
      setPage(D, { toast: `Arquivo de configuração gerado. ${CFG_FILE}`, dl: null }, true);
      yield* D.wait(1500);
      setPage(D, { toast: null, dl: { name: CFG_FILE, pct: 100, sub: 'Concluído' } }, true);
      yield* D.wait(2200);
    },
  },
  {
    title: 'Enviar o pacote para o gateway',
    guide: {
      what: 'O comando `scp` copia o pacote do notebook para o **cartão SD** do gateway, pela rede.',
      steps: [
        `Abra o ${IS_WIN ? '**PowerShell**' : '**Terminal**'} na pasta Downloads, onde está o pacote.`,
        `Envie o pacote, trocando o IP pelo do seu gateway: \`${CMD.scp}\``,
        'Digite a **senha de root** do gateway. Nada aparece na tela enquanto você digita: é normal.',
        'Aguarde chegar a **100%**.',
      ],
      tip: 'Passe o mouse no comando, na tela ou aqui no manual, e clique para copiar.',
      warn: `Na primeira conexão, o terminal pergunta se você confia no endereço: digite \`yes\` e pressione **Enter**.`,
    },
    *run(D) {
      const t = D.ssh;
      yield* D.shot(fillNb(D), 300);
      D.act(0);
      setPage(D, { ...DESK0, clock: '14:12' }, true);
      yield* D.wait(700);
      yield* click(D, IS_WIN ? 'ico-terminal' : 'dock-terminal');
      yield* toTerminal(D, { clear: true });
      D.act(1);
      yield* cmd(D, CMD.scp, { cps: 24, hold: 1400 });
      yield* hostKey(D, GW_IP);
      yield* D.out(t, PQ_WARN, 30);
      D.act(2);
      yield* password(D, GW_IP);
      D.act(3);
      const line = (pct, mb, eta, end) => `\r${GW_TAR.padEnd(70)}${String(pct).padStart(5)}%${`${mb}MB`.padStart(8)}   2.1MB/s   ${eta}${end ? '    ' : ' ETA'}`;
      D.gw('busy');
      yield* D.shot(BOTH_SHOT, 1500);
      yield* D.tween(3600, k => { t.write(line(Math.floor(k * 100), Math.floor(k * 17), `00:0${Math.ceil(8 * (1 - k))}`)); }, lin);
      t.write(line(100, 17, '00:08', true) + '\n');
      D.gw('on');
      localPrompt(t);
      D.mark('line');
      yield* D.shot(fillNb(D), 1300);
      yield* D.wait(1500);
    },
  },
  {
    title: 'Entrar no gateway por SSH',
    guide: {
      what: 'O **SSH** abre um terminal dentro do gateway. Os próximos comandos são executados nele, e não no notebook.',
      steps: [
        `Conecte no mesmo IP: \`${CMD.ssh}\``,
        'Digite a **senha de root** e pressione **Enter**.',
        `Pronto: a linha passa a mostrar \`root@${GW_HOST}\`. O quadro de entrada mostra a **Build** instalada hoje.`,
      ],
      tip: 'O aviso `post-quantum key exchange` é só informativo: aparece em versões novas do `ssh` e não impede a conexão.',
    },
    *run(D) {
      const t = D.ssh;
      yield* D.shot(fillNb(D), 300);
      D.act(0);
      yield* cmd(D, CMD.ssh, { hold: 1000 });
      yield* D.out(t, PQ_WARN, 30);
      D.act(1);
      yield* password(D, GW_IP);
      D.act(2);
      yield* D.out(t, OLD_BUILD, 60);
      gwPrompt(t);
      yield* D.wait(2600);
    },
  },
  {
    title: 'Conferir o pacote e anotar o ID',
    guide: {
      what: 'O instalador procura o pacote em `/tmp/mounts/SD-P1`. Estes comandos preparam esse caminho e conferem se há **um único** pacote no cartão.',
      steps: [
        `Crie a pasta, se ela não existir: \`${CMD.mkdir}\``,
        `Crie o atalho para o cartão SD, só se faltar: \`${CMD.link}\``,
        `Liste os pacotes. Tem que aparecer **só um**: \`${CMD.ls}\``,
        `Mostre o ID do gateway e **anote**: \`${CMD.id}\``,
      ],
      tip: `O ID aparece colado na linha seguinte (\`${GW_ID}root@...\`): são os números antes de \`root\`. Ele faz parte do nome do Wi-Fi do gateway: \`${GW_HOST}\`.`,
      warn: `Se a lista mostrar mais de um pacote, tire os antigos antes de continuar: \`mkdir -p ${SD}/old\` e depois \`mv ${SD}/NOME_DO_PACOTE_ANTIGO.tar ${SD}/old/\`.`,
    },
    *run(D) {
      const t = D.ssh;
      yield* D.shot(fillNb(D), 300);
      D.act(0);
      yield* cmd(D, CMD.mkdir);
      gwPrompt(t);
      yield* D.wait(500);
      D.act(1);
      yield* cmd(D, CMD.link, { cps: 24, hold: 1000 });
      gwPrompt(t);
      yield* D.wait(500);
      D.act(2);
      yield* cmd(D, CMD.ls);
      yield* D.out(t, `${SD_LINK}/${GW_TAR}\n`);
      gwPrompt(t);
      yield* D.wait(1800);
      D.act(3);
      yield* cmd(D, CMD.id);
      t.write(GW_ID, PAL.amber);
      gwPrompt(t);
      D.mark('line');
      yield* D.wait(2600);
    },
  },
  {
    title: 'Instalar a atualização',
    guide: {
      what: 'O `boot_client` faz tudo sozinho: guarda uma cópia do sistema atual no cartão SD, instala o pacote, confere cada arquivo e **reinicia o gateway** no final.',
      steps: [
        `Entre na pasta do cartão SD: \`${CMD.cd}\``,
        `Inicie a instalação: \`${CMD.boot}\``,
        '**Create backup**: a cópia do sistema atual vai para a pasta `bkp` do cartão.',
        'O pacote é aberto e copiado para o sistema (`RSYNC Ok`). A cópia de `/usr` é a mais longa e pode parecer parada.',
        'Cada arquivo é conferido (`Md5 Ok`). No fim aparece `Files verified`.',
        '`Preparing to reboot`: o gateway reinicia e a conexão SSH cai. É o esperado.',
      ],
      warn: 'Não feche o terminal, não desligue o notebook e não tire o gateway da energia durante a instalação.',
      tip: `Para fazer os dois primeiros passos de uma vez: \`${CMD.cd} && ${CMD.boot}\`. Mensagens \`No such file or directory\` são normais: são itens que já não existiam.`,
    },
    *run(D) {
      const t = D.ssh;
      yield* D.shot(fillNb(D), 300);
      D.act(0);
      yield* cmd(D, CMD.cd, { cps: 14 });
      gwPrompt(t, SD);
      yield* D.wait(500);
      D.act(1);
      yield* cmd(D, CMD.boot, { cps: 12, hold: 1000 });
      D.gw('busy');
      D.act(2);
      yield* D.out(t, BOOT_BACKUP, 22);
      yield* D.wait(500);
      D.act(3);
      yield* D.out(t, BOOT_CONFIG, 26);
      yield* D.out(t, BOOT_COPY[0], 22);
      // the long copy: a look at the gateway at work
      yield* D.shot(BOTH_SHOT, 1500);
      yield* D.wait(1800);
      yield* D.shot(fillNb(D), 1300);
      yield* D.out(t, BOOT_COPY[1], 16);
      yield* D.wait(400);
      D.act(4);
      yield* D.out(t, BOOT_MD5, 30);
      yield* D.out(t, 'Files verified 1902\n', 4);
      yield* D.wait(1500);
      D.act(5);
      yield* D.out(t, `\nPreparing to reboot.ls: /usr/smq/rep/route: No such file or directory
ls: /usr/smq/bin/ota/: No such file or directory
ifconfig: 3g-wan: error fetching interface information: Device not found
`, 8);
      gwPrompt(t, SD);
      yield* D.wait(900);
      D.link(null); D.gw('boot');
      yield* D.out(t, `Connection to ${GW_IP} closed by remote host.\nConnection to ${GW_IP} closed.\n`, 8);
      localPrompt(t);
      yield* D.wait(2200);
    },
  },
  {
    title: 'Aguardar de 5 a 6 minutos',
    guide: {
      what: 'O gateway está reiniciando com a versão nova. Espere de **5 a 6 minutos** antes de tentar conectar.',
      steps: [
        'Deixe o gateway ligado e não aperte nenhum botão.',
        `Quando ele terminar de subir, a rede Wi-Fi \`${GW_HOST}\` aparece na lista do notebook.`,
      ],
      warn: 'Não tire o gateway da energia neste período, mesmo que ele pareça parado.',
    },
    *run(D) {
      D.act(0);
      yield* D.shot(GW_SIDE, 1800, 0.08);
      yield* D.tween(500, t => { D.state.wait = { k: 0, o: t }; });
      yield* D.tween(8200, k => { D.state.wait = { k: k * 5 / 6, o: 1 }; }, lin);
      D.act(1);
      D.gw('on'); D.state.ap = true; D.state.fresh = true;
      D.mark('screen');
      yield* D.tween(2800, k => { D.state.wait = { k: (5 + k) / 6, o: 1 }; }, lin);
      yield* D.wait(1700);
      yield* D.tween(500, t => { D.state.wait = { k: 1, o: 1 - t }; });
      D.state.wait = null;
      yield* D.wait(200);
    },
  },
  {
    title: 'Conectar no Wi-Fi do gateway',
    guide: {
      what: 'Depois da atualização, a rede do gateway volta ao padrão e ele é acessado pelo **Wi-Fi dele mesmo**. O nome da rede é `SMQGW` seguido do ID que você anotou.',
      steps: [
        IS_WIN ? 'Clique no ícone de **Wi-Fi**, ao lado do relógio, para abrir a lista de redes.' : 'Clique no ícone de **Wi-Fi**, no canto da tela, e abra a lista de redes.',
        `Escolha a rede com o ID do **seu** gateway: \`${GW_HOST}\``,
        `Digite a senha da rede: \`${AP_PASS}\``,
        `Clique em **${IS_WIN ? 'Avançar' : 'Conectar'}** e aguarde aparecer **${IS_WIN ? 'Conectado' : 'Conectada'}**.`,
      ],
      tip: 'Pode haver outros gateways por perto, com nomes parecidos: confira o número antes de conectar.',
      warn: 'Enquanto estiver nessa rede, o notebook fica sem internet e sem o portal. Se ele voltar sozinho para outra rede, conecte de novo.',
    },
    *run(D) {
      yield* D.shot(NB_SHOT, 1500);
      setPage(D, { ...DESK0, clock: '14:31' }, true);
      yield* D.shot(fillNb(D), 1200);
      D.act(0);
      setPage(D, { hl: 'tray-wifi' });
      yield* click(D, 'tray-wifi');
      setPage(D, { hl: null, app: 'wifi' }, true);
      yield* D.wait(1300);
      D.act(1);
      setPage(D, { hl: 'net-2' }, true);
      yield* D.wait(1300);
      yield* click(D, 'net-2');
      setPage(D, { hl: null, wifiAsk: GW_HOST }, true);
      yield* D.wait(900);
      D.act(2);
      yield* typeField(D, 'wpass', AP_PASS, { cps: 9 });
      yield* D.wait(1900);
      D.act(3);
      setPage(D, { hl: null, focus: null });
      yield* click(D, 'wifi-go');
      setPage(D, { wifiAsk: null, wifiBusy: GW_HOST, wifiOn: null }, true);
      yield* D.wait(1800);
      setPage(D, { wifiBusy: null, wifiOn: GW_HOST }, true);
      D.link('wifi');
      yield* D.wait(1100);
      yield* D.shot(BOTH_SHOT, 1600);
      yield* D.wait(1700);
    },
  },
  {
    title: 'Conferir a versão por SSH',
    guide: {
      what: `Na rede do gateway, o endereço dele é sempre \`${AP_IP}\`. Entre por SSH para confirmar que a versão nova está no ar.`,
      steps: [
        `No terminal do notebook: \`${CMD.sshAp}\``,
        'Confirme o endereço novo digitando `yes`.',
        'Digite a **senha de root**.',
        `Confira o quadro de entrada: **Build: ${GW_BUILD}**. Depois saia com \`exit\`.`,
      ],
      tip: 'Se a conexão não abrir, o gateway ainda pode estar subindo: confirme que o notebook continua no Wi-Fi dele, espere mais um minuto e repita o comando.',
      warn: 'O pacote completo também traz as senhas do sistema: se a senha de root deste gateway tinha sido trocada, vale a que vem no pacote.',
    },
    *run(D) {
      const t = D.ssh;
      yield* D.shot(fillNb(D), 1300);
      yield* click(D, IS_WIN ? 'ico-terminal' : 'dock-terminal');
      yield* toTerminal(D, { clear: true });
      D.act(0);
      yield* cmd(D, CMD.sshAp, { hold: 1000 });
      D.act(1);
      yield* hostKey(D, AP_IP);
      yield* D.out(t, PQ_WARN, 30);
      D.act(2);
      yield* password(D, AP_IP);
      D.act(3);
      const [head, tail] = NEW_BUILD.split(`  Build: ${GW_BUILD} a0`);
      yield* D.out(t, head, 60);
      t.write(`  Build: ${GW_BUILD} a0`, PAL.amber);
      yield* D.out(t, tail, 40);
      gwPrompt(t);
      yield* D.wait(2400);
      yield* cmd(D, 'exit', { cps: 8 });
      yield* D.out(t, `Connection to ${AP_IP} closed.\n`);
      localPrompt(t);
      yield* D.wait(1000);
    },
  },
  {
    title: 'Abrir a página do gateway',
    guide: {
      what: 'O restante da configuração é feito no navegador, na página do próprio gateway.',
      steps: [
        `Ainda no Wi-Fi do gateway, abra o navegador e digite \`http://${AP_IP}\``,
        'Entre com o **usuário** e a **senha** da página do gateway e clique em **LOGIN**.',
        'No menu da esquerda, clique em **Upload Config**. Confira, no alto do menu, se o **ID** é o do seu gateway.',
      ],
      tip: 'O navegador mostra **Não seguro** porque a página é local, sem HTTPS. É o esperado nessa rede. As bandeiras no rodapé trocam o idioma da página.',
    },
    *run(D) {
      yield* D.shot(fillNb(D), 300);
      D.act(0);
      yield* openUrl(D, `http://${AP_IP}`, { view: 'gw-login', url: `${AP_IP}/#/login`, insecure: true, tabTitle: 'Gateway Configuration', tabIcon: 'favicon', guser: '', gpass: 0, cfg: null, gwFile: null, reboot: false, pwDlg: false, okDlg: false, notify: null, loading: null });
      yield* D.wait(1500);
      D.act(1);
      yield* click(D, 'guser');
      yield* typeField(D, 'guser', 'usuario', { cps: 9 });
      setPage(D, { hl: null });
      yield* D.wait(300);
      yield* click(D, 'gpass', { ms: 450 });
      yield* typeField(D, 'gpass', 'x'.repeat(8), { cps: 11, mask: true });
      setPage(D, { hl: 'glogin', focus: null });
      yield* D.wait(500);
      yield* click(D, 'glogin');
      setPage(D, { hl: null, view: 'gw-home', url: `${AP_IP}/#/home` }, true);
      yield* D.wait(1700);
      D.act(2);
      setPage(D, { hl: 'menu-gw-upload' });
      yield* click(D, 'menu-gw-upload');
      setPage(D, { hl: null, view: 'gw-upload', url: `${AP_IP}/#/upload_config` }, true);
      yield* D.wait(1800);
    },
  },
  {
    title: 'Enviar o arquivo do portal',
    guide: {
      what: `Agora entra o arquivo gerado no começo. A página aceita só arquivos \`.tar\` gerados pelo portal.`,
      steps: [
        'Clique em **Configuration file (.tar)**.',
        `Na pasta Downloads, escolha o \`${CFG_FILE}\` e clique em **Abrir**.`,
        'Clique em **UPLOAD**.',
        `Digite a senha do Wi-Fi da fábrica (\`${SITE_NET}\`) e clique em **APPLY**.`,
        'Aparece **Settings saved successfully!**: clique em **OK**.',
      ],
      tip: 'Se a senha foi incluída no arquivo, a janela **Network password** não aparece: o gateway aplica direto.',
      warn: `Não confunda os arquivos: aqui vai o \`${CFG_FILE}\` do portal, e não o pacote de atualização \`omega2_...tar\`.`,
    },
    *run(D) {
      yield* D.shot(fillNb(D), 300);
      D.act(0);
      setPage(D, { hl: 'gw-file' }, true);
      yield* D.wait(900);
      yield* click(D, 'gw-file');
      const dlg = { title: IS_WIN ? 'Abrir' : 'Enviar arquivo', icon: 'firefox', path: IS_WIN ? 'C:\\Users\\operator\\Downloads' : '/home/operator/Downloads', items: [[CFG_FILE, '20 KB'], [GW_TAR, '17 MB']], sel: null, name: '', filter: '*.tar' };
      setPage(D, { hl: null, fdlg: dlg }, true);
      yield* D.wait(1000);
      D.act(1);
      yield* click(D, 'fd-0');
      setPage(D, { fdlg: { ...dlg, sel: 0, name: CFG_FILE } }, true);
      yield* D.wait(800);
      yield* click(D, 'fd-ok');
      setPage(D, { fdlg: null, gwFile: CFG_FILE }, true);
      yield* D.wait(1200);
      D.act(2);
      setPage(D, { hl: 'gw-send' });
      yield* click(D, 'gw-send');
      setPage(D, { hl: null });
      yield* loading(D, 'Sending command, please wait ...', 1700);
      setPage(D, { gwFile: null, cfg: CFG, pwDlg: true, netpass: 0 }, true);
      yield* D.wait(1300);
      D.act(3);
      yield* click(D, 'netpass');
      yield* typeField(D, 'netpass', 'x'.repeat(12), { cps: 10, mask: true });
      yield* D.wait(500);
      setPage(D, { hl: 'net-apply', focus: null });
      yield* click(D, 'net-apply');
      setPage(D, { hl: null, pwDlg: false });
      yield* loading(D, 'Sending command, please wait ...', 2300);
      D.act(4);
      setPage(D, { okDlg: true, okK: 0, reboot: true }, true);
      yield* D.tween(700, k => setPage(D, { okK: k }));
      yield* D.wait(1700);
      setPage(D, { hl: 'gw-ok' });
      yield* click(D, 'gw-ok');
      setPage(D, { hl: null, okDlg: false }, true);
      yield* D.wait(900);
    },
  },
  {
    title: 'Conferir e reiniciar',
    guide: {
      what: 'A página mostra o que foi carregado no gateway. As mudanças só passam a valer depois de **reiniciar**.',
      steps: [
        `Confira o quadro **Configuration already loaded on the gateway**: **Plant**, **Network**, **DNS** e **Certificate** com a bolinha **verde**.`,
        'Na barra amarela do rodapé, clique em **Restart now**.',
        'Aparece **Restarting the gateway**. O Wi-Fi do gateway cai: é o esperado.',
        `Aguarde alguns minutos. O gateway sobe conectado em \`${SITE_NET}\`, falando com o portal. Volte o notebook para a rede da fábrica.`,
      ],
      warn: 'Se algum dado estiver errado, não reinicie: volte o notebook para a rede da fábrica, gere outro arquivo no portal, reconecte no Wi-Fi do gateway e faça o UPLOAD de novo. Bolinha **vermelha** em Certificate indica que o arquivo veio sem o certificado do portal.',
      tip: '**REPROCESS SETTINGS** aplica de novo o arquivo já carregado. **CLEAN CONFIG** apaga o arquivo do gateway, mas não desfaz o que já foi aplicado.',
      end: true,
    },
    *run(D) {
      yield* D.shot(fillNb(D), 300);
      D.act(0);
      setPage(D, { hl: 'cfg-info' }, true);
      yield* D.wait(3600);
      D.act(1);
      setPage(D, { hl: 'gw-restart' }, true);
      yield* D.wait(900);
      yield* click(D, 'gw-restart');
      D.act(2);
      setPage(D, { hl: null, reboot: false, notify: 'Restarting the gateway. Wait a few minutes and access it again.' }, true);
      yield* D.wait(2600);
      D.link(null); D.gw('boot'); D.state.ap = false;
      yield* D.shot(BOTH_SHOT, 1700);
      yield* D.wait(2200);
      D.act(3);
      D.gw('on'); D.state.fresh = false;
      setPage(D, { ...DESK0, clock: '14:46' }, true);
      D.link('lan');
      yield* D.shot(GW_SHOT, 1800);
      yield* D.wait(2600);
      yield* D.shot(BOTH_SHOT, 1800);
      yield* D.wait(1200);
    },
  },
];

// where each part starts
const PARTS_M = [
  { from: 0, n: 1, name: 'Preparar os arquivos', color: '#f472b6', tab: 'PREPARAR' },
  { from: 2, n: 2, name: 'Instalar a atualização', color: '#f2b944', tab: 'ATUALIZAR' },
  { from: 7, n: 3, name: 'Reencontrar o gateway', color: '#2dd4bf', tab: 'WI-FI' },
  { from: 9, n: 4, name: 'Configurar pela página', color: '#4f8bff', tab: 'PÁGINA' },
];
