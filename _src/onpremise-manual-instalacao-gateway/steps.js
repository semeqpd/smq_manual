// The installation of a gateway that already runs the current build, step by
// step: the portal makes the configuration file, the notebook joins the
// gateway's own Wi-Fi and the file goes in through the gateway's page. No
// update and no terminal. Each step has its manual text (`guide`; plain
// language, **bold** and `code` are the only markup) and a generator that
// plays it; D.act(n) highlights the n-th action while the animation performs
// it. Windows and Linux differ only in the desktop and the Wi-Fi list (os.js).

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
function* loading(D, msg, ms) {
  yield* D.tween(ms, k => setPage(D, { loading: msg, spin: k * ms / 1100 }), lin);
  setPage(D, { loading: null }, true);
}

const REQS = [
  { i: 'PC', t: `Notebook com ${OS_NAMES[OS]}`, d: 'Com **Wi-Fi** e acesso ao portal pela rede da planta.' },
  { i: 'WEB', t: 'Usuário e senha do portal OnPremise', d: 'Com permissão para **Provisionamento** do gateway.' },
  { i: 'NET', t: 'Nome e senha da rede de conexão da planta', d: 'A rede da planta onde o gateway se encontra: os dois vão dentro do arquivo de configuração.' },
  { i: 'TAR', t: 'O arquivo de configuração do gateway', d: `\`${CFG_FILE}\`, gerado no portal logo no começo.` },
  { i: 'IP', t: 'IP, usuário e senha da página do gateway', d: `Na rede do gateway, a página fica em \`${AP_IP}\` e pede usuário e senha.` },
  { i: 'AP', t: 'Senha do Wi-Fi do gateway', d: 'A rede do gateway se chama `SMQGW` seguido do ID da etiqueta.' },
];

const STEPS = [
  {
    title: 'O que você precisa',
    guide: {
      what: 'Este manual instala um gateway que **já está com a build atualizada**: o portal gera o arquivo de configuração e ele é enviado pela página do próprio gateway. Não há atualização nem comandos.',
      items: REQS.map(r => `**${r.t}**: ${r.d}`),
      tip: 'Mantenha o gateway ligado na energia do começo ao fim.',
    },
    *run(D) {
      D.state.ap = true; D.state.fresh = true;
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
    title: 'Entrar no portal',
    guide: {
      what: 'O arquivo de configuração é gerado no portal OnPremise. Faça isso com o notebook ainda na **rede da planta**, com acesso ao portal.',
      steps: [
        `Abra o navegador e digite o endereço do portal (no exemplo, \`https://${SITE_DOMAIN}\`).`,
        'Em **Username**, digite o seu usuário do portal.',
        'Em **Password**, digite a sua senha.',
        'Clique em **Sign In**.',
      ],
      tip: 'O usuário precisa ter permissão de **Provisionamento** do gateway. Se o menu **Admin** não aparecer, peça a permissão ao administrador do portal.',
    },
    *run(D) {
      yield* D.shot(NB_SHOT, 1700, 0.1);
      D.laptop(true);
      setPage(D, DESK0, true);
      yield* D.shot(fillNb(D), 1400);
      D.act(0);
      yield* openUrl(D, `https://${SITE_DOMAIN}`, { view: 'portal-login', url: `${SITE_DOMAIN}/accounts/login/`, tabTitle: 'Login', tabIcon: 'favicon', plUser: '', plPass: 0 });
      yield* D.wait(1200);
      D.act(1);
      yield* click(D, 'pl-user');
      yield* typeField(D, 'plUser', 'usuario', { cps: 9 });
      yield* D.wait(500);
      D.act(2);
      setPage(D, { hl: null });
      yield* click(D, 'pl-pass', { ms: 450 });
      yield* typeField(D, 'plPass', 'x'.repeat(10), { cps: 11, mask: true });
      yield* D.wait(500);
      D.act(3);
      setPage(D, { hl: 'pl-go', focus: null });
      yield* click(D, 'pl-go');
      setPage(D, { hl: null, plBusy: true }, true);
      yield* D.wait(900);
      setPage(D, { plBusy: false, view: 'portal', url: `${SITE_DOMAIN}/administration/gateway/config`, tabTitle: 'Provisionamento', plant: '', netname: '', netpw: 0, pwIn: false, toast: null, scroll: 0 }, true);
      yield* D.wait(1400);
    },
  },
  {
    title: 'Portal: gerar o arquivo de configuração',
    guide: {
      what: 'O portal gera um arquivo `.tar` criptografado com tudo o que o gateway precisa para falar com o OnPremise: planta, rede, endereço e certificados.',
      steps: [
        'No menu, vá em **Admin > Gateway > Provisionamento**.',
        'Em **Planta**, escolha a planta do gateway.',
        `Em **Rede**, digite o nome da rede de conexão da planta onde o gateway se encontra (no exemplo, \`${SITE_NET}\`). Deixe o **Tipo** em **Primária**.`,
        'Marque **Incluir a senha no arquivo**: só assim o campo **Senha** é liberado.',
        'Em **Senha**, digite a senha dessa rede.',
        'Confira **Protocolo** e **DNS**: já vêm com o endereço do próprio portal.',
        `Clique em **Gerar arquivo**. O navegador baixa o \`${CFG_FILE}\`.`,
      ],
      tip: 'Com a senha incluída no arquivo, o gateway aplica tudo de uma vez, sem perguntar a senha da rede.',
      warn: 'Gere o arquivo **agora**. Mais adiante o notebook fica conectado só no Wi-Fi do gateway, sem acesso ao portal.',
    },
    *run(D) {
      yield* D.shot(fillNb(D), 300);
      D.act(0);
      setPage(D, { hl: 'portal-menu' }, true);
      yield* D.wait(2000);
      D.act(1);
      setPage(D, { hl: null });
      yield* click(D, 'plant');
      setPage(D, { focus: 'plant', plantOpen: true }, true);
      yield* D.wait(700);
      yield* click(D, 'plant-1');
      setPage(D, { plantOpen: false, plant: 'Planta 1', hl: 'plant' }, true);
      yield* D.wait(1100);
      D.act(2);
      setPage(D, { hl: null, focus: null });
      yield* click(D, 'netname');
      yield* typeField(D, 'netname', SITE_NET, { cps: 11 });
      yield* D.wait(1500);
      D.act(3);
      setPage(D, { hl: null, focus: null });
      yield* click(D, 'portal-pwbox', { ms: 600 });
      setPage(D, { pwIn: true, hl: 'portal-pass' }, true);
      yield* D.wait(1100);
      D.act(4);
      setPage(D, { hl: null });
      yield* click(D, 'netpw', { ms: 500 });
      yield* typeField(D, 'netpw', 'x'.repeat(12), { cps: 10, mask: true });
      yield* D.wait(1300);
      setPage(D, { hl: null, focus: null });
      D.act(5);
      setPage(D, { hl: 'portal-dns' }, true);
      yield* scrollTo(D, 70, 700);
      yield* D.wait(1900);
      D.act(6);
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
    title: 'Conectar no Wi-Fi do gateway',
    guide: {
      what: 'O gateway é acessado pelo **Wi-Fi dele mesmo**. O nome da rede é `SMQGW` seguido do ID impresso na etiqueta do gateway.',
      steps: [
        `Confira o **ID** na etiqueta do gateway (no exemplo, \`${GW_ID}\`).`,
        IS_WIN ? 'Clique no ícone de **Wi-Fi**, ao lado do relógio, para abrir a lista de redes.' : 'Clique no ícone de **Wi-Fi**, no canto da tela, e abra a lista de redes.',
        `Escolha a rede com o ID do **seu** gateway: \`${GW_HOST}\``,
        'Digite a **senha do Wi-Fi do gateway**. Ela fica escondida na tela.',
        `Clique em **${IS_WIN ? 'Avançar' : 'Conectar'}** e aguarde aparecer **${IS_WIN ? 'Conectado' : 'Conectada'}**.`,
      ],
      tip: 'Pode haver outros gateways por perto, com nomes parecidos: confira o número antes de conectar.',
      warn: 'Enquanto estiver nessa rede, o notebook fica sem internet e sem o portal. Se ele voltar sozinho para outra rede, conecte de novo.',
    },
    *run(D) {
      D.act(0);
      yield* D.shot(GW_SHOT, 1800, 0.08);
      yield* D.wait(2600);
      yield* D.shot(NB_SHOT, 1500);
      setPage(D, { ...DESK0, clock: '14:12' }, true);
      yield* D.shot(fillNb(D), 1200);
      D.act(1);
      setPage(D, { hl: 'tray-wifi' });
      yield* click(D, 'tray-wifi');
      setPage(D, { hl: null, app: 'wifi' }, true);
      yield* D.wait(1300);
      D.act(2);
      setPage(D, { hl: 'net-2' }, true);
      yield* D.wait(1300);
      yield* click(D, 'net-2');
      setPage(D, { hl: null, wifiAsk: GW_HOST, wpass: 0 }, true);
      yield* D.wait(900);
      D.act(3);
      yield* typeField(D, 'wpass', 'x'.repeat(AP_PASS_LEN), { cps: 9, mask: true });
      yield* D.wait(1900);
      D.act(4);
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
        'Clique em **UPLOAD** e aguarde.',
        'Aparece **Settings saved successfully!**: clique em **OK**.',
      ],
      tip: `Se aparecer a janela **Network password**, a senha não foi incluída no arquivo: digite a senha da rede da planta (\`${SITE_NET}\`) e clique em **APPLY**.`,
    },
    *run(D) {
      yield* D.shot(fillNb(D), 300);
      D.act(0);
      setPage(D, { hl: 'gw-file' }, true);
      yield* D.wait(900);
      yield* click(D, 'gw-file');
      const dlg = { title: IS_WIN ? 'Abrir' : 'Enviar arquivo', icon: 'firefox', path: IS_WIN ? 'C:\\Users\\operator\\Downloads' : '/home/operator/Downloads', items: [[CFG_FILE, '20 KB']], sel: null, name: '', filter: '*.tar' };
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
      yield* loading(D, 'Sending command, please wait ...', 1500);
      D.act(3);
      setPage(D, { gwFile: null, cfg: CFG, okDlg: true, okK: 0, reboot: true }, true);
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
        `Aguarde alguns minutos. O gateway sobe conectado em \`${SITE_NET}\`, falando com o portal. Volte o notebook para a rede da planta.`,
      ],
      warn: 'Se algum dado estiver errado, não reinicie: volte o notebook para a rede da planta, gere outro arquivo no portal, reconecte no Wi-Fi do gateway e faça o UPLOAD de novo. Bolinha **vermelha** em Certificate indica que o arquivo veio sem o certificado do portal.',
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
      setPage(D, { ...DESK0, clock: '14:31' }, true);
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
  { from: 0, n: 1, name: 'Antes de começar', color: '#f472b6', tab: 'PREPARAR' },
  { from: 1, n: 2, name: 'Gerar o arquivo no portal', color: '#f2b944', tab: 'PORTAL' },
  { from: 3, n: 3, name: 'Encontrar o gateway', color: '#2dd4bf', tab: 'WI-FI' },
  { from: 4, n: 4, name: 'Configurar pela página', color: '#4f8bff', tab: 'PÁGINA' },
];
