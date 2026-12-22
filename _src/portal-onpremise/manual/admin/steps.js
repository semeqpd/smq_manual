// The timeline of Admin, in the order of the header's menu. One box per item;
// the examples say in their title what is being done.

// the header's menu to a tool of Admin, then its page
function* toTool(D, item, pageId, props) {
  yield* menuTo(D, 'admin', null, item);
  yield* D.click(`#sub-${item}`, { ax: 0.35 });
  yield* open(D, pageId, props);
}
// check or uncheck / press, then the state changes
function* press(D, sel, fn, ms = 500) { yield* D.click(sel); fn(); D.s.hover = null; yield* D.wait(ms); }
const blur = D => { D.s.focus = null; D.s.caret = null; };

const STEPS = [
  // ------------------------------------------------------------------------------- Onde acessar
  {
    title: () => L('Onde está o Admin', 'Where Admin is'),
    *run(D) {
      yield* D.wait(900);
      yield* D.note('#nav-admin > .nav-link', T('Admin'), L('No menu de cima. Só aparece para o administrador.', 'In the top menu. Only the administrator sees it.'), { n: 1, side: 'below' });
      D.clearNotes();
      yield* menuTo(D, 'admin', null, 'admin-smtp-config');
      yield* D.note('#nav-admin .navbar-menu-sub', L('As ferramentas', 'The tools'), L('Passe o mouse em Admin e escolha a ferramenta.', 'Hover Admin and choose the tool.'), { n: 1, side: 'right', point: false });
      D.clearNotes();
      yield* D.click('#sub-admin-smtp-config', { ax: 0.35 });
      yield* open(D, 'smtp', SMTP_STATE());
    },
  },
  {
    title: () => L('O menu lateral', 'The side menu'),
    *run(D) {
      yield* D.wait(300);
      yield* D.note('#aside-group-configuration', T('Configuration'), L('O servidor de e-mail e o QR Code do aplicativo.', 'The e-mail server and the QR code of the app.'), { n: 1, side: 'right' });
      yield* D.note('#aside-group-gateway', T('Gateway'), L('O arquivo de configuração do gateway e as listas de sensores.', 'The configuration file of the gateway and the sensor lists.'), { n: 2, side: 'right' });
      yield* D.note('#aside-group-audit', T('Audit'), L('Os logs para o suporte e as filas do sistema.', 'The logs for the support and the queues of the system.'), { n: 3, side: 'right' });
      D.clearNotes();
    },
  },
  {
    title: () => L('A licença no cabeçalho', 'The license in the header'),
    *run(D) {
      yield* D.wait(300);
      yield* D.hover('#license-header-button');
      yield* D.wait(500);
      yield* D.note('#license-header-icon', L('A chave da licença', 'The license key'), L('Só o administrador vê. A cor mostra a situação: azul é ativa.', 'Only the administrator sees it. The color shows the state: blue is active.'), { n: 1, side: 'left', point: false });
      yield* D.note('#license-header-tooltip', L('Situação e validade', 'State and validity'), L('Amarelo: vence em menos de 7 dias. Laranja: em menos de 48 horas. Vermelho: vencida.', 'Yellow: it expires within 7 days. Orange: within 48 hours. Red: expired.'), { n: 2, side: 'left', point: false });
      yield* D.note('#license-header-tooltip', L('Para renovar', 'To renew'), L('A licença é renovada na console do appliance, não no portal.', 'The license is renewed in the appliance console, not in the portal.'), { side: 'left', kind: 'warn', point: false });
      D.clearNotes(); D.s.hover = null;
      yield* D.move({ x: 900, y: 420 });
    },
  },

  // ------------------------------------------------------------------------------- SMTP
  {
    title: () => L('Configuração SMTP: a tela', 'SMTP Config: the screen'),
    *run(D) {
      yield* D.wait(300);
      yield* D.note('#smtp-lead', T('SMTP Config'), L('O servidor que envia os e-mails do portal: acesso de usuários novos, senhas e notificações.', 'The server that sends the e-mails of the portal: access of new users, passwords and notifications.'), { n: 1, side: 'below' });
      yield* D.note('#fd-backend', T('Mode'), L(`${B(T('SMTP'))} envia de verdade. ${B(T('Console (log only)'))} só registra no log, não envia.`, `${B(T('SMTP'))} really sends. ${B(T('Console (log only)'))} only writes to the log, nothing is sent.`), { n: 2, side: 'below' });
      yield* D.note('#fd-status', T('Status'), L('Liga ou desliga o envio.', 'Turns the sending on or off.'), { n: 3, side: 'right' });
      yield* D.note('#fd-host', T('Host'), L('O endereço do servidor de e-mail da empresa.', "The address of the company's e-mail server."), { n: 4, side: 'below' });
      yield* D.note('#fd-port', T('Port'), L('A porta: a TI informa.', 'The port: the IT team tells it.'), { n: 5, side: 'below' });
      yield* D.note('#fd-security', T('Security'), L('A proteção da conexão: nenhuma, STARTTLS ou SSL/TLS.', 'The protection of the connection: none, STARTTLS or SSL/TLS.'), { n: 6, side: 'left' });
      yield* D.note('#fd-username', L('Usuário e senha', 'Username and password'), L('A conta que envia, se o servidor pedir.', 'The account that sends, if the server asks for it.'), { n: 7, side: 'above' });
      yield* D.note('#fd-timeout', T('Timeout (s)'), L('Quantos segundos esperar pela resposta do servidor.', 'How many seconds to wait for the server.'), { n: 8, side: 'left' });
      yield* D.note('#smtp-sender', T('Sender'), L('O e-mail e o nome que aparecem para quem recebe.', 'The e-mail and the name the reader sees.'), { n: 9, side: 'above' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: configurar o servidor de e-mail', 'Example: set up the e-mail server'),
    *run(D) {
      const p = pageOf(D), f = p.f;
      yield* D.wait(300);
      yield* D.scroll(0);
      yield* typeIn(D, '#host', SMTP.host, t => { f.host = t; });
      yield* D.note('#fd-host', T('Host'), L('Digite o endereço do servidor.', 'Type the address of the server.'), { n: 1, side: 'below', point: false });
      yield* D.note('#fd-security', T('Security'), L('Escolha a opção que a TI indicar. Aqui, porta 587 com STARTTLS.', 'Choose what the IT team tells you. Here, port 587 with STARTTLS.'), { n: 2, side: 'left' });
      D.unnote();
      yield* typeIn(D, '#username', SMTP.user, t => { f.username = t; });
      yield* typeIn(D, '#password', SMTP_PASS, t => { f.password = t; });
      yield* D.note('#fd-password', T('Password'), L('Depois de salva, a senha não aparece mais. Deixe em branco para manter a mesma.', 'Once saved, the password is not shown again. Leave it blank to keep it.'), { n: 3, side: 'below', point: false });
      D.unnote();
      yield* typeIn(D, '#from_email', SMTP.from, t => { f.from_email = t; });
      yield* typeIn(D, '#from_name', SMTP.name, t => { f.from_name = t; });
      yield* D.note('#smtp-sender', T('Sender'), L('Quem recebe vê este nome e este e-mail.', 'The reader sees this name and this e-mail.'), { n: 4, side: 'above', point: false });
      blur(D);
      yield* D.note('#save-smtp-config', T('Save'), L('Grava. Já vale para o próximo e-mail, sem reiniciar nada.', 'Stores it. It is used from the next e-mail on, with no restart.'), { n: 5, side: 'above' });
      D.clearNotes();
      yield* D.click('#save-smtp-config');
      f.password = ''; p.stored = true; D.s.hover = null;
      yield* toastNote(D, p, 'saved', L('A configuração foi salva.', 'The settings were saved.'));
    },
  },
  {
    title: () => L('Exemplo: enviar um e-mail de teste', 'Example: send a test e-mail'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.note('#open-test-email', T('Send test email'), L('Confere se o servidor aceita o envio.', 'Checks that the server accepts the message.'), { n: 1, side: 'above' });
      D.clearNotes();
      yield* press(D, '#open-test-email', () => { p.test = true; }, 600);
      yield* D.note('#test-lead', L('Usa o que está na tela', 'It uses what is on the screen'), L('Dá para testar antes de salvar.', 'You can test before you save.'), { n: 1, side: 'right' });
      D.unnote();
      yield* typeIn(D, '#test-recipient', USER.email, t => { p.to = t; });
      yield* D.note('#fd-recipient', T('Recipient'), L('Um e-mail seu, para conferir a chegada.', 'An e-mail of yours, to see it arrive.'), { n: 2, side: 'right', point: false });
      blur(D); D.unnote();
      yield* D.click('#send-test-email');
      D.s.hover = null;
      yield* D.wait(900);
      p.sent = true; p.tested = true;
      yield* D.note('#test-result', L('O resultado', 'The result'), L('Se falhar, a mensagem do servidor aparece aqui.', 'If it fails, the message of the server shows here.'), { n: 3, side: 'right', kind: 'ok' });
      D.clearNotes();
      yield* press(D, '#test-close', () => { p.test = null; });
      yield* D.note('#last-test-info', L('O último teste', 'The last test'), L('A data e o resultado ficam ao lado dos botões.', 'The date and the result stay beside the buttons.'), { n: 1, side: 'above' });
      D.clearNotes();
    },
  },

  // ------------------------------------------------------------------------------- Logs
  {
    title: () => L('Logs da aplicação: baixar para o suporte', 'Application Logs: download for the support'),
    *run(D) {
      yield* D.wait(300);
      yield* toTool(D, 'admin-application-logs', 'logs', { kind: 'application', start: '2026-12-01', end: '2026-12-15' });
      const p = pageOf(D);
      yield* D.note('#period-fieldset', T('Application Logs'), L('Os registros do portal. O suporte da SEMEQ pode pedir este arquivo.', 'The records of the portal. The SEMEQ support may ask for this file.'), { n: 1, side: 'below', point: false });
      yield* D.note('#fd-start', T('Start Date'), L('Já vem com o período que tem registros.', 'It comes with the period that has records.'), { n: 2, side: 'below' });
      yield* D.note('#fd-end', T('End Date'), L('Igual ou depois da data inicial.', 'The same as the start date or later.'), { n: 3, side: 'below' });
      yield* D.note('#request-btn', T('Request'), L('Gera e baixa o arquivo.', 'Builds and downloads the file.'), { n: 4, side: 'right' });
      D.clearNotes();
      yield* press(D, '#request-btn', () => { p.busy = true; }, 1100);
      p.busy = false;
      yield* downloaded(D, 'application-logs-20261201-20261215.zip', L('O arquivo é protegido: só a SEMEQ consegue abrir. Envie-o ao suporte.', 'The file is protected: only SEMEQ can open it. Send it to the support.'));
    },
  },
  {
    title: () => L('Logs de migração', 'Migration Logs'),
    *run(D) {
      yield* D.wait(300);
      yield* toTool(D, 'admin-migration-logs', 'logs', { kind: 'migration', start: '2026-12-01', end: '2026-12-03' });
      const p = pageOf(D);
      yield* D.note('#period-fieldset', T('Migration Logs'), L('Os registros da importação dos dados de uma planta para este portal.', 'The records of the import of the data of a site into this portal.'), { n: 1, side: 'below', point: false });
      yield* D.note('#fd-end', T('End Date'), L('Aqui, a data final tem de ser depois da inicial.', 'Here, the end date must be after the start date.'), { n: 2, side: 'below', kind: 'warn' });
      yield* D.note('#request-btn', T('Request'), L('Baixa o arquivo, também protegido. Sem registros no período, o portal avisa.', 'Downloads the file, also protected. With no records in the period, the portal says so.'), { n: 3, side: 'right' });
      D.clearNotes();
      yield* press(D, '#request-btn', () => { p.busy = true; }, 900);
      p.busy = false;
      yield* downloaded(D, 'migration-logs-20261201-20261203.zip', L('Envie ao suporte da SEMEQ quando ele pedir.', 'Send it to the SEMEQ support when asked.'));
    },
  },

  // ------------------------------------------------------------------------------- Configuração do gateway
  {
    title: () => L('Configuração do gateway: a tela', 'Gateway Config: the screen'),
    *run(D) {
      yield* D.wait(300);
      yield* toTool(D, 'admin-gateway-config', 'gwConfig', GW_STATE());
      yield* D.note('#gw-lead', T('Gateway Provisioning'), L('Gera o arquivo que ensina o gateway a falar com este portal.', 'Builds the file that teaches the gateway to talk to this portal.'), { n: 1, side: 'below' });
      yield* D.note('#gw-impl', T('Implantation'), L('A planta onde o gateway está.', 'The site where the gateway is.'), { n: 2, side: 'below' });
      yield* D.note('#gw-net', T('Network'), L('A rede de conexão da planta: nome, prioridade e senha.', 'The connection network of the site: name, priority and password.'), { n: 3, side: 'above' });
      yield* D.note('#gw-send', T('Sending'), L('O endereço deste portal. Já vem preenchido.', 'The address of this portal. It comes filled in.'), { n: 4, side: 'above' });
      yield* D.note('#gw-net', L('Campo em branco', 'A blank field'), L('Não vai para o arquivo: o gateway mantém o valor que já tem.', 'It is not written to the file: the gateway keeps its current value.'), { side: 'above', kind: 'warn', point: false });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: gerar o arquivo do gateway', 'Example: build the file of the gateway'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.scroll(0);
      yield* pickNative(D, 'plant', 1);
      yield* D.note('#fd-plant', T('Plant'), L('Escolha a planta do gateway.', 'Choose the site of the gateway.'), { n: 1, side: 'right', point: false });
      D.unnote();
      yield* typeIn(D, '#network', GW_NET, t => { p.f.network = t; });
      yield* D.note('#fd-network', T('Network'), L('O nome exato da rede.', 'The exact name of the network.'), { n: 2, side: 'below', point: false });
      yield* D.note('#fd-network_type', T('Type'), L('Primária é a rede usada primeiro. As outras são reserva.', 'Primary is the network used first. The others are backup.'), { n: 3, side: 'below' });
      yield* D.note('#include-label', T('Include the password in the file'), L('Marque primeiro: só então o campo Senha é liberado.', 'Tick it first: only then is the Password field enabled.'), { n: 4, side: 'below', kind: 'warn' });
      D.unnote();
      yield* press(D, '#include-label', () => { p.incl = true; });
      yield* typeIn(D, '#network_pass', 'xxxxxxxxxx', t => { p.f.pass = t; });
      yield* D.note('#fd-network_pass', T('Password'), L('A senha dessa rede.', 'The password of that network.'), { n: 5, side: 'left', point: false });
      blur(D);
      yield* D.note('#fd-dns', T('DNS'), L('O endereço que o gateway usa para chegar ao portal.', 'The address the gateway uses to reach the portal.'), { n: 6, side: 'above' });
      yield* D.note('#download-gateway-config', T('Generate file'), L('Gera e baixa o arquivo.', 'Builds and downloads the file.'), { n: 7, side: 'above' });
      D.clearNotes();
      yield* D.click('#download-gateway-config');
      p.files = 3; D.s.hover = null;
      yield* D.wait(500);
      yield* toastNote(D, p, true, L('O arquivo foi gerado.', 'The file was built.'));
      yield* downloaded(D, 'config-v3.tar', L('Envie este arquivo na página do gateway. O passo a passo está no manual de instalação do gateway.', 'Upload this file on the page of the gateway. The gateway installation manual has the steps.'));
    },
  },
  {
    title: () => L('O histórico de arquivos', 'The file history'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.note('#open-gateway-history', T('History'), L('Todos os arquivos já gerados.', 'Every file already built.'), { n: 1, side: 'above' });
      D.clearNotes();
      yield* press(D, '#open-gateway-history', () => { p.hist = true; }, 600);
      yield* D.note('#hist-table', L('A lista', 'The list'), L('Do mais novo para o mais antigo. Cada arquivo gerado ganha um número.', 'Newest first. Each file built gets a number.'), { n: 1, side: 'below', point: false });
      yield* D.note('#fd-hsearch', T('Search'), L('Acha um arquivo pelo nome.', 'Finds a file by name.'), { n: 2, side: 'left' });
      yield* D.note('#hist-dl-0', TJ('Download'), L('Baixa o arquivo de novo.', 'Downloads the file again.'), { n: 3, side: 'right' });
      D.clearNotes();
      yield* press(D, '#hist-close', () => { p.hist = false; });
    },
  },

  // ------------------------------------------------------------------------------- Listas de acesso
  {
    title: () => L('Listas de acesso: consultar o gateway', 'Access lists: read the gateway'),
    *run(D) {
      yield* D.wait(300);
      yield* toTool(D, 'admin-gateway-access-lists', 'access', ACC_STATE());
      const p = pageOf(D);
      yield* D.note('#acc-lead', T('Gateway Access Lists'), L('Os sensores que o gateway coleta e os que ele ignora.', 'The sensors the gateway collects and the ones it ignores.'), { n: 1, side: 'below' });
      yield* D.note('#fd-gateway', T('Gateway'), L('Aparecem os gateways vinculados às suas plantas.', 'The gateways linked to your sites are listed.'), { n: 2, side: 'below' });
      D.clearNotes();
      yield* pickNative(D, 'gateway', 1);
      yield* D.note('#search-sensors', T('Search'), L('O portal pergunta ao gateway, que precisa estar ligado e conectado.', 'The portal asks the gateway, which must be on and connected.'), { n: 1, side: 'right' });
      D.clearNotes();
      yield* press(D, '#search-sensors', () => { p.busy = true; }, 700);
      yield* D.note('#sensors-loading', L('Aguarde a resposta', 'Wait for the answer'), L('Até 10 segundos.', 'Up to 10 seconds.'), { side: 'right', point: false });
      D.clearNotes();
      p.busy = false; p.lists = { whitelist: ['00001', '00002', '00003'], blacklist: ['00009'] };
      yield* D.wait(500);
      yield* D.note('#acc-whitelist', T('White list'), L('Os sensores que este gateway coleta.', 'The sensors this gateway collects.'), { n: 1, side: 'above', point: false });
      yield* D.note('#acc-blacklist', T('Black list'), L('Os sensores que este gateway ignora.', 'The sensors this gateway ignores.'), { n: 2, side: 'above', point: false });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: adicionar um sensor à lista', 'Example: add a sensor to the list'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.note('#addrow-whitelist', T('Sensor id'), L('O número de série do sensor, só números.', 'The serial number of the sensor, digits only.'), { n: 1, side: 'above' });
      D.clearNotes();
      yield* D.click(`${S2('add-whitelist')} .select2-selection`);
      p.add.whitelist = { open: true, typed: '' }; D.s.focus = D.s.caret = '#add-field'; D.s.typing = true;
      yield* D.wait(900);
      yield* D.type(t => { p.add.whitelist.typed = t; }, '00004', { cps: 6 });
      D.s.typing = false;
      yield* D.wait(500);
      yield* D.note('.select2-results__option', L('Escolha o sensor', 'Choose the sensor'), L('A lista mostra os sensores cadastrados no portal. Ao escolher, ele já é gravado no gateway.', 'The list shows the sensors registered in the portal. Choosing one writes it to the gateway at once.'), { n: 1, side: 'right' });
      D.clearNotes();
      yield* D.click('.select2-results__option', { ax: 0.3 });
      p.add.whitelist = null; blur(D); D.s.hover = null; p.busy = true;
      yield* D.wait(1200);
      p.busy = false; p.lists.whitelist.push('00004');
      yield* toastNote(D, p, 'saved', L('O gateway confirmou a lista nova.', 'The gateway confirmed the new list.'));
      yield* D.note('#row-whitelist-3', L('O sensor na lista', 'The sensor on the list'), L('A lista é lida de volta do gateway.', 'The list is read back from the gateway.'), { n: 1, side: 'above' });
      yield* D.note('#rm-whitelist-3', TJ('Remove from the list'), L('Tira o sensor da lista do gateway, sem pedir confirmação.', "Takes the sensor off the gateway's list, with no confirmation."), { n: 2, side: 'left', kind: 'warn' });
      yield* D.note('#addbtn-whitelist', T('Add'), L('Use para um número que ainda não está cadastrado. O mesmo sensor não pode ficar nas duas listas.', 'Use it for a number not registered yet. The same sensor cannot be on both lists.'), { n: 3, side: 'above' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Reiniciar o gateway', 'Reboot the gateway'),
    *run(D) {
      const p = pageOf(D);
      yield* D.wait(300);
      yield* D.note('#reboot-row', T('Reboot gateway'), L('O gateway fica fora do ar por cerca de 2 minutos.', 'The gateway stays offline for about 2 minutes.'), { n: 1, side: 'above', kind: 'warn', point: false });
      D.clearNotes();
      yield* press(D, '#reboot-gateway', () => { p.ask = true; }, 600);
      yield* D.note('#live-choice .modal-content', L('A confirmação', 'The confirmation'), L('OK reinicia. Cancelar desiste.', 'OK reboots. Cancel gives up.'), { n: 1, side: 'right', point: false });
      D.clearNotes();
      yield* press(D, '#choice-yes', () => { p.ask = false; p.lists = null; });
      yield* toastNote(D, p, 'reboot', L('O comando foi enviado. Aguarde e pesquise de novo.', 'The command was sent. Wait, then search again.'));
    },
  },

  // ------------------------------------------------------------------------------- Configuração móvel
  {
    title: () => L('Configuração móvel: o QR Code do aplicativo', 'Mobile Config: the QR code of the app'),
    *run(D) {
      yield* D.wait(300);
      yield* toTool(D, 'admin-mobile-config', 'mobile', { issued: '2026-12-01T21:20:41.512034', seed: 4711, busy: false });
      const p = pageOf(D);
      yield* D.note('#qr-code-container', T('Mobile QR Code'), L('Leia com o aplicativo no celular: ele passa a usar este portal.', 'Scan it with the app on the phone: it starts using this portal.'), { n: 1, side: 'left', point: false });
      yield* D.note('#mb-host', T('Host'), L('O endereço do portal gravado no QR Code.', 'The address of the portal stored in the QR code.'), { n: 2, side: 'below' });
      yield* D.note('#mb-issued', T('Issued At'), L('Quando este QR Code foi gerado.', 'When this QR code was built.'), { n: 3, side: 'below' });
      yield* D.note('#update-config-btn', T('Update Config'), L('Gera outro QR Code. Use se o endereço do portal mudar.', 'Builds another QR code. Use it if the address of the portal changes.'), { n: 4, side: 'below' });
      D.clearNotes();
      yield* press(D, '#update-config-btn', () => { p.busy = true; }, 900);
      p.busy = false; p.seed = 90210; p.issued = '2026-12-15T09:50:03.204871';
      yield* D.note('#mb-issued', L('QR Code novo', 'New QR code'), L('A data mudou: leia este QR Code nos celulares.', 'The date changed: scan this QR code on the phones.'), { n: 1, side: 'below', kind: 'ok' });
      yield* D.note('#qr-code-container', L('Cuidado', 'Careful'), L('O QR Code dá acesso ao portal pelo aplicativo. Mostre só a quem vai usar.', 'The QR code gives the app access to the portal. Show it only to those who will use it.'), { side: 'left', kind: 'warn', point: false });
      D.clearNotes();
    },
  },

  // ------------------------------------------------------------------------------- Diagnóstico de filas
  {
    title: () => L('Diagnóstico de filas: a tela', 'Queue Diagnosis: the screen'),
    *run(D) {
      yield* D.wait(300);
      yield* toTool(D, 'admin-queue-diagnosis', 'queues', {});
      const p = pageOf(D);
      yield* D.note('#cards-list', T('Queue Diagnosis'), L('As medições passam por estas filas até chegar à análise.', 'The measurements go through these queues on the way to the analysis.'), { n: 1, side: 'below', point: false });
      yield* D.note('#q-processing-name', T('Queue'), L('Processamento trata as medições recebidas. Pré-análise identifica o que olhar primeiro.', 'Processing handles the measurements received. Pre-Analysis finds what to look at first.'), { n: 2, side: 'below' });
      yield* D.hover('#q-processing-d');
      p.tip = 'processing';
      yield* D.wait(300);
      yield* D.note('#q-processing-d', T('Description'), L('Passe o mouse para ler o que a fila faz.', 'Hover it to read what the queue does.'), { n: 3, side: 'below', point: false });
      p.tip = null; D.s.hover = null;
      yield* D.note('#q-processing-r', T('Under Retry Count'), L('Mensagens que o sistema está tentando de novo, sozinho.', 'Messages the system is trying again, by itself.'), { n: 4, side: 'below' });
      yield* D.note('#q-processing-f', T('Failed Message Count'), L('Mensagens que falharam em todas as tentativas. O normal é zero.', 'Messages that failed every attempt. Zero is the normal.'), { n: 5, side: 'below', kind: 'warn' });
      D.clearNotes();
    },
  },
  {
    title: () => L('Exemplo: exportar as mensagens com falha', 'Example: export the failed messages'),
    *run(D) {
      yield* D.wait(300);
      yield* D.note('#q-processing-x', TJ('Export failure messages'), L('Baixa as mensagens que falharam nesta fila.', 'Downloads the messages that failed in this queue.'), { n: 1, side: 'left' });
      D.clearNotes();
      yield* D.click('#q-processing-x');
      yield* D.wait(500);
      yield* downloaded(D, 'dead-messages-processing-queue.tar', L('O arquivo é protegido. Envie-o ao suporte da SEMEQ.', 'The file is protected. Send it to the SEMEQ support.'));
    },
  },
];
