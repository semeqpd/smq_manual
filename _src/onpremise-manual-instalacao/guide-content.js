// Manual text of parts 1 and 2 (steps.js), by step title. Plain language for
// a reader who uses technology but is not a specialist: what the step is for,
// the actions in the order the animation performs them (D.act(n) highlights
// the current one), and the cautions. **bold** and `code` are the only markup.

const GUIDES = {
  'Bancada: os dois pendrives e o notebook': {
    what: 'Antes de começar, confira o material na bancada: o servidor (ainda vazio) com monitor e teclado, um notebook na mesma rede e os **dois pendrives** gravados na Factory.',
    items: [
      '**Pendrive host installer** (o verde): instala o sistema base do servidor.',
      '**Pendrive VM installer** (o vermelho): instala o appliance OnPremise.',
      '**Notebook**: usado para acessar o servidor pela rede e abrir a console.',
      // how to use the page: only in the HTML, not in the video
      ...(VIDEO ? [] : ['Passe o mouse sobre os pendrives para ver o nome de cada um.']),
    ],
    tip: 'Tenha em mãos as chaves baixadas no Delivery da Factory: a **chave de recuperação do disco**, a **chave SSH** de acesso ao servidor e a **chave de acesso** da console. E peça à TI do cliente um **IP fixo** para o servidor.',
    warn: 'A instalação **apaga o maior disco** do servidor. Use um servidor sem dados que precisem ser preservados.',
  },
  'Servidor: pendrive host installer na porta USB': {
    what: 'O primeiro pendrive instala o sistema base no servidor. Ele é conectado com o servidor desligado.',
    steps: [
      'Conecte o **pendrive host installer** em uma porta USB do servidor.',
      'Ligue o servidor pelo botão de energia.',
      'Ligue o monitor e acompanhe a tela de inicialização.',
    ],
    tip: 'A mensagem `Press <F2> to enter Setup, <F11> for Boot Menu` aparece só por alguns segundos. Fique pronto para a próxima etapa.',
  },
  'BIOS: boot pelo pendrive': {
    what: 'O servidor precisa iniciar **pelo pendrive**, e não pelo disco interno. Para isso, usamos o menu de inicialização (Boot Menu).',
    steps: [
      'Pressione **F11** para abrir o Boot Menu.',
      'Com as setas, selecione a opção do pendrive (**USB**).',
      'Pressione **Enter**. O instalador começa sozinho em alguns segundos.',
    ],
    tip: 'A tecla do Boot Menu muda conforme o fabricante do servidor (F11, F12, F8 ou Esc). Ela aparece na própria tela de inicialização.',
  },
  'Instalação automática do host': {
    what: 'A partir daqui a instalação é **automática**: o instalador prepara o disco, protege os dados com criptografia e instala o sistema. Leva cerca de **20 minutos**.',
    steps: [
      'Não é preciso tocar no teclado: apenas acompanhe as mensagens na tela.',
      'Ao final aparece **Install complete!** e o servidor reinicia sozinho.',
    ],
    warn: 'Não desligue o servidor nem retire o pendrive durante a instalação.',
  },
  'Chave LUKS digitada pelo técnico': {
    what: 'O disco do servidor é **criptografado**: sem a chave, ninguém consegue ler os dados, nem retirando o disco. No primeiro início, o sistema pede essa chave **uma única vez**.',
    steps: [
      'Quando aparecer `Please unlock disk`, digite a **chave de recuperação do disco** (na tela aparecem só asteriscos).',
      'Pressione **Enter**.',
      'O disco é destravado e o sistema continua iniciando.',
    ],
    tip: 'Depois desta vez, o chip de segurança do servidor (**TPM**) destrava o disco sozinho a cada reinício.',
    warn: 'Guarde a chave de recuperação em local seguro. Ela é necessária se o destravamento automático deixar de funcionar.',
  },
  'Primeiro boot: configuração automática (internet)': {
    what: 'No primeiro início o servidor se configura sozinho: baixa da internet os componentes que faltam, ativa o destravamento automático do disco e aplica as regras de segurança.',
    steps: [
      'Acompanhe as fases (`phase 1` a `phase 4`). Não é preciso digitar nada.',
      'Ao final aparece **APPLIANCE HOST - INSTALLATION COMPLETE**. Logo abaixo, acima do `login:`, a tela mostra o **IP** do servidor. Anote esse IP.',
      'Retire o **pendrive host installer**: ele não é mais necessário.',
    ],
    tip: 'O endereço acima do `login:` está sempre atualizado: para consultá-lo depois, basta ligar um monitor ao servidor, sem precisar entrar. O **MAC** ajuda a TI a reservar o IP.',
    warn: 'Esta etapa precisa de **internet**. Se ficar repetindo tentativas, confira o cabo de rede e peça à TI para verificar a saída para a internet e o DNS.',
  },
  'Notebook: acesso SSH ao host': {
    what: 'A partir de agora o trabalho é feito pelo **notebook**, conectado ao servidor pela rede. **SSH** é um acesso remoto seguro, por linha de comando.',
    steps: [
      'Abra o terminal do notebook.',
      'Digite o comando `ssh` com a chave do servidor e o IP anotado (`sysadmin@IP`).',
      'Na primeira conexão, confirme digitando `yes`.',
      'Pronto: o terminal agora está “dentro” do servidor. A linha passa a mostrar `sysadmin@onpremise-host`.',
    ],
    tip: 'O servidor só aceita acesso com o **arquivo de chave** fornecido. Senha não funciona, o que é mais seguro.',
  },
  'Pendrive VM installer no servidor': {
    what: 'O segundo pendrive traz o **appliance OnPremise** (uma máquina virtual). Ao ser conectado, o servidor avisa no terminal como abrir o assistente de instalação.',
    steps: [
      'Conecte o **pendrive VM installer** no servidor.',
      'No terminal aparece o aviso `deploy stick (APL-DEPLOY) detected`.',
      ...(IS_WIN ? ['Maximize a janela do PuTTY (botão **□**, no alto, à direita): o assistente precisa de uma janela grande para caber inteiro.'] : []),
      'Digite `sudo appliance-deploy.sh --menu` e pressione **Enter**.',
    ],
  },
  'Assistente: boas-vindas': {
    what: 'O assistente guia a instalação em **4 passos**: verificar o pendrive, configurar a rede, instalar e validar. **Nada muda** até você confirmar cada passo.',
    steps: [
      'Leia a tela de boas-vindas.',
      'Com **Start** selecionado, pressione **Enter**.',
    ],
    tip: 'Nas telas do assistente: **setas** e **Tab** mudam a opção, **Enter** confirma. Uma tela parada por 2 minutos sem resposta fecha o assistente, sem fazer nada.',
  },
  'Passo 1: verificação do pendrive': {
    what: 'Antes de instalar, o assistente confere se o pendrive é **original** (assinatura) e se nenhum arquivo foi corrompido.',
    steps: [
      'Aguarde a barra chegar a 100%. Pode levar alguns minutos (até cerca de 30 em portas USB 2.0).',
    ],
    warn: 'Se a verificação falhar, não continue: peça um novo pendrive.',
  },
  'Menu principal e aviso da rede': {
    what: 'O menu mostra os 4 passos e já deixa selecionado o próximo recomendado (`<- next`). Agora é a vez da **rede**.',
    steps: [
      'Com **Configure the network** selecionado, pressione **Enter**.',
      'Leia o aviso: tenha em mãos **IP, máscara, gateway e DNS** passados pela TI do cliente.',
      'Pressione **Enter** para abrir o assistente de rede.',
    ],
    tip: 'Todas as mudanças de rede são **temporárias** até serem gravadas no passo 7. Se a conexão cair no meio, a rede anterior volta sozinha em 10 minutos.',
  },
  'Assistente de rede: IP fixo e NAT': {
    what: 'O servidor precisa de um **IP fixo** na rede do cliente: é por ele que todos vão acessar o OnPremise, então ele nunca pode mudar.',
    steps: [
      'No menu da rede, escolha **Configure** e pressione **Enter**.',
      'Escolha a placa de rede com o cabo conectado (a placa sem cabo aparece como `NO LINK`).',
      'Escolha **keep** (manter o IP atual como fixo) ou **static** (digitar o IP passado pela TI).',
      'Leia o aviso para reservar o IP e confirme **IP, gateway e DNS** (Enter aceita o valor mostrado).',
      'A configuração é aplicada de forma **temporária**, até ser gravada.',
    ],
    warn: 'Peça à TI do cliente para **reservar** o IP do servidor no roteador (DHCP). Sem isso, outro aparelho pode receber o mesmo endereço e os dois param de funcionar.',
  },
  'Validação e gravação da rede': {
    what: 'Antes de gravar, o assistente **testa a conexão**: cabo, IP, gateway, DNS, internet e a rede interna do appliance.',
    steps: [
      'Aguarde os 10 testes.',
      '`[OK]` passou. `[..]` é externo ou depende da máquina virtual, ainda não instalada, e não impede a instalação.',
      'Em **Save permanently**, confirme **Save** para gravar a configuração.',
      'Anote os endereços de acesso mostrados em **CONFIGURATION SAVED**.',
    ],
    tip: 'Em uma rede sem internet, é normal os testes de DNS e de internet aparecerem como `[..]`: os serviços do appliance funcionam mesmo assim.',
  },
  'Status da rede, nova validação e saída': {
    what: 'Opcional, mas recomendado: conferir o status e repetir a validação com a configuração já gravada.',
    steps: [
      'Escolha **Show network status** para ver a configuração gravada.',
      'Escolha **Validate connectivity** para rodar os testes de novo.',
      'Escolha **Exit** para voltar ao assistente principal.',
    ],
  },
  'Rede pronta e confirmação do deploy': {
    what: 'Com a rede pronta, o menu sugere o passo 3: **instalar a máquina virtual** do appliance.',
    steps: [
      'Confirme a mensagem **Network ready**.',
      'Com **Deploy the VM: fresh install** selecionado, pressione **Enter**.',
      'Leia o resumo. A resposta padrão é **Back** (não instalar): mude para **Deploy** com a seta e pressione **Enter**.',
    ],
    tip: 'Numa instalação nova, nenhum dado existente é tocado. Se algo der errado, o assistente para e mostra a causa. O disco de dados nunca é apagado.',
  },
  'Passo 3: deploy da VM': {
    what: 'O assistente copia o pacote do pendrive, confere a assinatura de novo, cria a máquina virtual e espera ela ligar.',
    steps: [
      'Acompanhe a barra: copiar, conferir, instalar, iniciar e aguardar o primeiro início.',
      'No final, o assistente roda os testes de rede e da máquina virtual.',
    ],
    warn: 'Leva alguns minutos. Mantenha o pendrive conectado e a sessão aberta até o fim.',
  },
  'Deploy concluído: checagens e acessos': {
    what: 'Ao final, o assistente mostra o resultado dos testes e os **endereços de acesso**.',
    steps: [
      'Confira as checagens (1/2): os itens importantes estão em `[OK]`.',
      'Anote os acessos (2/2). O endereço da **console** é `https://IP:8443`.',
      'De volta ao menu: o pendrive VM installer já pode ser retirado.',
    ],
  },
  'Passo 4: validação e opções avançadas': {
    what: 'O passo 4 repete os testes a qualquer momento, sem mudar nada. Em **Advanced** ficam o status, a restauração do disco de dados e a ajuda.',
    steps: [
      'Rode **Validate** para conferir a rede e a máquina virtual.',
      'Conheça o menu **Advanced** (Status, Restore, Help). Não é preciso usar agora.',
      'Escolha **Exit** para sair do assistente.',
      'Retire o **pendrive VM installer** (o vermelho) do servidor: a máquina virtual já está instalada e não precisa mais dele.',
    ],
    tip: '**Restore the data disk** desfaz a última instalação ou atualização da máquina virtual usando uma cópia feita antes dela. Use apenas com orientação do suporte.',
  },
};
