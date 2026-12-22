// Part 2: the Appliance Factory, the Semeq system that produces everything
// the installation takes to the client. Built from the Factory itself
// (appliance-factory templates and the logs of real jobs, with synthetic
// names, ids and digests).
//
// Two editions (const EDITION, fixed by build.py):
//  - 'full': the Factory operator (admin) builds everything: the Global
//    actions (golden image, app package + signed update bundle), then the
//    six-step appliance wizard. Every build button enqueues a job and opens
//    its page, where the log of the builder streams until "Job finished".
//  - 'tecnico': the technician (a regular user: Dashboard, Appliances and
//    Help only) finds the appliance the Semeq team already built and only
//    downloads what goes to the site.
// Both end with the Delivery downloads and with writing the two USB sticks
// with balenaEtcher on the notebook (prep-steps.js, Windows or Linux).
//
// Only functions and plain data at the top level: the steps run after every
// file is loaded, so they may use what steps.js, webconsole.js and
// console-steps.js define.

const TECNICO = EDITION === 'tecnico';
// the names of what the Factory delivers (also used by the console pages)
const LIC_FILE = 'license_onpremise_20261130-104855-b73e1d96.smqlic';
const LIC_UUID = '3f2b8c1e-7a4d-4e9b-9c61-5d0e8a2f4b17';
const PKG_VERSION = '1.0.4';
const PKG_NAME = `onpremise-v${PKG_VERSION}.tar.gz`;
const BUNDLE_FILE = `${PKG_NAME}.bundle.tar`;
const FAC_URL = 'factory.local';
const FAC_USER = TECNICO ? 'tecnico@semeq.com' : 'operador@semeq.com';
const FAC_ADMIN = 'operador@semeq.com';      // who built the appliance the technician downloads
const FAC_APP = 'onpremise';                 // = VMN (steps.js): VM and host names come from it
const FAC_TAG = 'v1.0.4';                    // = PKG_VERSION (webconsole.js)
const FAC_TAGS = ['v1.0.4', 'v1.0.3', 'v1.0.2', 'v1.0.1'];
const FAC_CONSOLE = 'v0.9.0';
const FAC_CONSOLES = ['v0.9.0', 'v0.8.0', 'v0.7.1', 'v0.7.0'];
const FAC_B = {
  golden: '20261130-100812-3e9a71c2', app: '20261130-101842-9d04b5e1', sign: '20261130-102530-51c7a0f3',
  cred: '20261130-103115-c2e48d07', host: '20261130-103402-7a19f6bd', pkg: '20261130-104027-e6d3b958',
  stick: '20261130-104612-0f8c2a41', lic: '20261130-104855-b73e1d96', reset: '20261215-134207-5e81c0fa',
};
const FAC_GOLDEN = FAC_B.golden;
const FAC_HOST_SHA = '6b1f0c93ad2e5f81c4d07a9be35c1f28d6e4a0b97c3f5e12d8a64b0c9e7f1a35';
const FAC_STICK_SHA = '9a3e5d71b24c08f6e1d93a5b7c2f40e86d1b9a3c5e7f02d4b6a8c1e3f5d79b20';
const FAC_BUNDLE_SHA = '4e9d27a1c08b5f3e6d9a2c4b7e1f08d3a5c6b9e2f4d71a83c5e0b2d4f6a8c1e9';
const FAC_PKG_SHA = 'a7a2b31e2bba04f9c3d8e1b6a5f2c7d9e0b4a3f8c1d6e2b5a9f7c3d0e8b1a4f6';
// the download keeps the appliance name and the build id in the file name
// (the page still lists host-installer.img and deploy-stick.img)
const HOST_IMG = `${FAC_APP}-${FAC_B.host}-host-installer.img`;
const STICK_IMG = `${FAC_APP}-${FAC_B.stick}-deploy-stick.img`;
const TRAVEL_KEYS = ['host-ssh-key', 'host-ssh-key.pub', 'host-recovery-key.txt', 'host-rescue-password.txt', 'vm-ssh-key', 'vm-ssh-key.pub', 'vm-recovery-key.txt', 'vm-dashboard-password.txt'].map(f => `${FAC_APP}-${f}`);
const TRAVEL_REQUIRED = [0, 2, 7];
const TRAVEL_SIZES = ['411 bytes', '99 bytes', '57 bytes', '25 bytes', '411 bytes', '97 bytes', '57 bytes', '25 bytes'];

const uuidOf = b => { const s = b.slice(-8); return `${s}-${s.slice(0, 4)}-4${s.slice(4, 7)}-a${s.slice(1, 4)}-${s}${s.slice(2, 6)}`; };
const workDir = key => `/var/lib/appliance-factory/work/${uuidOf(FAC_B[key])}`;
const OUT = `/repo/output/${FAC_APP}`;

// an appliance already in the fleet, and the jobs it left on the dashboard
const LAB_APP = { name: 'lab-bancada', ver: 'v0.7.1', created: '2026-11-12', tags: [['creds', 'ok'], ['package', 'ok'], ['host usb', 'ok'], ['stick', 'ok']] };
const NEW_APP = { name: FAC_APP, ver: FAC_TAG, created: '2026-11-30', tags: [['creds', 'ok'], ['package', 'ok'], ['host usb', 'ok'], ['stick', 'ok']] };
const OLD_JOBS = [
  { kind: 'Build deploy stick image', app: 'lab-bancada', status: 'done', build: '20261112-161204-5d2c9e10', at: '2026-11-12 16:12' },
  { kind: 'Generate license', app: 'lab-bancada', status: 'done', build: '20261112-160931-2b7f4a86', at: '2026-11-12 16:09' },
];

const INPUTS = ['{', '  "inputs": {', '    "builder_repo_commit": "36f9c2a1e0b84d7c5a3f19e6b2d80c4a7e15f3b9",', '    "builder_repo_dirty": false,', '    "console_repo_commit": "c64d2097dce40adca720d81bf6d8681e815eacb9",', `    "golden_build_id": "${FAC_GOLDEN}"`, '  }', '}'];

// the jobs of this part: what the job page shows (parameters and the log of
// the builder, taken from real runs with this appliance's names)
const FJOBS = {
  golden: {
    kind: 'Build golden image', at: '2026-11-30 10:08',
    params: ['{', `  "console_version": "${FAC_CONSOLE}",`, '  "source_commit": "",', '  "force": false', '}'],
    log: [
      `config: disk=10G cpus=6 memory=19737MB output=output console=${FAC_CONSOLE}`,
      `console: compiling ${FAC_CONSOLE} from source (c64d2097dce4)`,
      `console: ${FAC_CONSOLE} compiled from ${FAC_CONSOLE}`,
      'sops: v3.13.3 (cached)',
      'seed.iso: 372K',
      '==> qemu.ubuntu-appliance: Retrieving ISO',
      '==> qemu.ubuntu-appliance: Copying hard drive...',
      '==> qemu.ubuntu-appliance: Starting VM, booting disk image',
      '==> qemu.ubuntu-appliance: Connected to SSH!',
      '==> qemu.ubuntu-appliance: Uploading output/appliance-console => /tmp/appliance-console',
      '==> qemu.ubuntu-appliance: Provisioning with shell script: guest/packer/provision/01-ssh-hardening.sh',
      '==> qemu.ubuntu-appliance: Provisioning with shell script: guest/packer/provision/02-systemd-services.sh',
      '==> qemu.ubuntu-appliance: Provisioning with shell script: guest/packer/provision/03-secure-boot.sh',
      '==> qemu.ubuntu-appliance: secure boot verified (SecureBoot enabled)',
      '==> qemu.ubuntu-appliance: Provisioning with shell script: guest/packer/provision/04-cleanup.sh',
      '==> qemu.ubuntu-appliance: cleanup complete',
      '==> qemu.ubuntu-appliance: Converting hard drive...',
      "Build 'qemu.ubuntu-appliance' finished after 5 minutes 31 seconds.",
      'build complete: /repo/output/appliance-golden.qcow2',
    ],
  },
  app: {
    kind: 'App package', at: '2026-11-30 10:18',
    params: ['{', `  "tag": "${FAC_TAG}",`, '  "auto_sign": true', '}'],
    log: ['dropdown.js', 'choice.js', 'datatables.js', 'toast.js', 'filtersPanelLeft.js', 'utils.js', 'fetch.js', 'cardSorting.js', 'helper.js', 'keyboard.js', 'treeFilter.js', 'customizer/editors.js', 'customizer/init.js', 'customizer/manage.js']
      .map(f => `#27 2.875 Copying '/code/portal_stream/common/static/js/utils/${f}'`),
  },
  sign: {
    kind: 'Sign update', at: '2026-11-30 10:25',
    params: ['{', '  "source": "app_package",', '  "artifact_id": 14', '}'],
    log: [
      `checksum: ${workDir('sign')}/onpremise-${FAC_TAG}.tar.gz.sha256`,
      '==> signing (may prompt for the key passphrase)',
      `signature: ${workDir('sign')}/onpremise-${FAC_TAG}.tar.gz.minisig`,
      'verified: checksum and signature are valid',
      '==> packing the upload bundle',
      `bundle: ${workDir('sign')}/onpremise-${FAC_TAG}.tar.gz.bundle.tar`,
      '==> artifacts ready:',
      'upload the bundle through the dashboard https://<host-ip>:8443',
    ],
  },
  cred: {
    kind: 'Provision appliance credentials', at: '2026-11-30 10:31',
    params: ['{', `  "name": "${FAC_APP}",`, '  "incremental": false', '}'],
    log: [
      '...+....+..+....+......+.....+....+..+............+.+.........+.....+.+......+++++++++++++++++++++++*...+.....+',
      '..+......+...+..+............+.+.................+...+......+......+...+....+..+....+.........+..+....+++++++++*',
      `info: appliance keys (generated): output/${FAC_APP}/keys (unique per appliance; deliver ${FAC_APP}_public_key.b64 to the Semeq team)`,
      'info: plaintext env: e3b9c1d27a44 (22 keys, 12 secrets generated)',
      `info: plaintext env (created): output/${FAC_APP}/vm/env (0400, keep a vault copy)`,
      'info: service URLs recomposed: DATABASE_URL, MONGO_URL, RABBITMQ_URL, PGSQL_URI',
      `info: encrypted env (written): output/${FAC_APP}/vm/env.sops.env (roundtrip verified; package.sh embeds it in the cidata)`,
    ],
  },
  host: {
    kind: 'Host USB image', at: '2026-11-30 10:34',
    params: ['{', `  "name": "${FAC_APP}",`, '  "root_size": 30,', '  "expect_serial": "",', '  "source_commit": ""', '}'],
    log: [
      'info: ISO checksum: OK (signed SHA256SUMS)',
      'info: derived ISO (cache): OK',
      '  info: autoinstall schema: validator not installed, skipping (optional)',
      'info: injecting 10 seed files into the ISO root ...',
      '  info: 10 seed files identical to their sources: OK',
      '000000 eb 63 90 90 90 90 90 90 90 90 90 90 90 90 90 90  >.c..............<',
      '000010 90 90 90 90 90 90 90 90 90 90 eb 49 24 12 0f 09  >...........I$...<',
      '  info: sector 0 (isohybrid boot, 55AA): OK',
      '  info: grub.cfg (autoinstall + serial console in the .img): OK',
      `${FAC_HOST_SHA}  ${OUT}/host/host-installer.img`,
      '',
      `info: host installer ready: ${OUT}/host/host-installer.img`,
      `  info: instance ${FAC_APP} | hostname ${FAC_APP}-host | lv-root 30G fixed | swapfile 8G`,
      `  dd it to a USB stick (NOT on the build machine): dd if=${OUT}/host/host-installer.img of=/dev/sdX bs=4M status=progress conv=fsync (or Etcher; of= is the DISK, not the partition)`,
      '  boot the server from the USB stick -> zero-touch (~20 min); the first boot asks once for the host LUKS recovery key',
      '  host credentials: instance travel/ folder (0400, never commit)',
      '  recovery key custody: vault copy (reused across rebuilds) and the USB stick, which holds the key in cleartext inside its seed. A lost USB stick means a compromised key: delete the vault copy, regenerate, re-seal the TPM',
    ],
  },
  pkg: {
    kind: 'Package deploy', at: '2026-11-30 10:40',
    params: ['{', `  "name": "${FAC_APP}",`, '  "disk_size": "auto",', '  "host_cpus": 8,', '  "host_memory_gb": 16', '}'],
    log: [
      `info: name=${FAC_APP} disk=auto (sized at install) memory=14336MB cpus=6`,
      "info: network: NAT (ADR 0001), VM 10.10.0.10 on the host bridge 'appliance0', ports 80,443,8883,8443 + 2222->22 published by DNAT on the HOST IP",
      'info: mac: 52:54:00:6e:d3:b9',
      `info: recovery key (generated): ${OUT}/travel/${FAC_APP}-vm-recovery-key.txt`,
      `info: ssh key (generated): ${OUT}/travel/${FAC_APP}-vm-ssh-key`,
      `access: ssh -i ${OUT}/travel/${FAC_APP}-vm-ssh-key -p 2222 core@<HOST-IP>`,
      `info: dashboard password (generated): ${OUT}/travel/${FAC_APP}-vm-dashboard-password.txt (change on first login)`,
      `info: console-signing key (generated): ${OUT}/vm/console-signing.key`,
      'Total translation table size: 0',
      'Total rockridge attributes bytes: 591',
      'Total directory bytes: 0',
      'Path table size(bytes): 10',
      'Max brk space used 0',
      '195 extents written (0 MB)',
      'info: cidata.iso: 392K',
      `info: package complete: ${OUT}/vm/appliance.tar.gz (1.8G)`,
      `info: sha256: ${FAC_PKG_SHA}`,
      `info: deploy.conf signed: ${OUT}/vm/deploy.conf{,.minisig}. Write the APL-DEPLOY stick next:`,
      `./scripts/host/write-deploy-stick.sh --name ${FAC_APP} --image stick.img`,
      `info: credentials (offline vault): recovery key, ssh key (+ .pub), dashboard password in ${OUT}/travel; console signing key in ${OUT}/vm`,
    ],
  },
  stick: {
    kind: 'Build deploy stick image', at: '2026-11-30 10:46',
    params: ['{', `  "name": "${FAC_APP}"`, '}'],
    log: [
      'info: source deploy.conf: signature OK (/repo/scripts/host/../../output/deploy-signing.pub)',
      `info: stick image written: ${workDir('stick')}/deploy-stick.img (label APL-DEPLOY)`,
      'info: volume label: OK (APL-DEPLOY)',
      'info: deploy.conf keys: OK (whitelist)',
      'info: deploy.conf signature: OK (/repo/scripts/host/../../output/deploy-signing.pub)',
      `info: appliance.tar.gz sha256: OK (${FAC_PKG_SHA})`,
      `info: tarball matches local packaging (${FAC_APP}): OK`,
      'info: stick check passed',
    ],
  },
  // smqcli password-reset authorize: the panel of the authorization it issued
  reset: {
    kind: 'Authorize password reset', at: '2026-12-15 13:42', noInputs: true,
    params: ['{', '  "uploaded_file": "/var/lib/appliance-factory/tmp/uploads/9f3c1a7e5b2d4860a1c9e4f70b6d8235/reset-5f0c1d2e-8b7a-4c93-9e21-6a4d3b2c1f08.smqreq"', '}'],
    log: [
      '╭──────────────────────── Password reset authorization ────────────────────────╮',
      `│ Appliance          ${FAC_APP.padEnd(58)}│`,
      `│ Request ID         ${'5f0c1d2e-8b7a-4c93-9e21-6a4d3b2c1f08'.padEnd(58)}│`,
      `│ Issued at (UTC)    ${'2026-12-15T13:42:08Z'.padEnd(58)}│`,
      `│ Redeem by (UTC)    ${'2026-12-16T13:42:08Z'.padEnd(58)}│`,
      '╰──────────────────────────────────────────────────────────────────────────────╯',
      `Output: ${workDir('reset')}/reset_${FAC_B.reset}.smqauth`,
    ],
  },
  lic: {
    kind: 'Generate license', at: '2026-11-30 10:48',
    params: ['{', `  "appliance_name": "${FAC_APP}",`, '  "activation_days": 30,', '  "validity_days": 365', '}'],
    log: [
      '╭───────────────────────────── License generated ──────────────────────────────╮',
      '│ Product                semeq-onpremise                                       │',
      `│ Appliance              ${FAC_APP.padEnd(54)}│`,
      `│ License ID             ${LIC_UUID.padEnd(54)}│`,
      '│ Issued at (UTC)        2026-11-30T10:48:56Z                                  │',
      '│ Activate before (UTC)  2026-12-30T10:48:56Z                                  │',
      '│ Coverage               365 days                                              │',
      '╰──────────────────────────────────────────────────────────────────────────────╯',
      `Output: ${workDir('lic')}/${LIC_FILE}`,
    ],
  },
};

const jobOf = (key, app = null) => ({ ...FJOBS[key], app, by: FAC_USER, build: FAC_B[key], uuid: uuidOf(FAC_B[key]) });
const jobRow = (key, status, app = null) => ({ kind: FJOBS[key].kind, app, status, build: FAC_B[key], at: FJOBS[key].at, by: FAC_ADMIN });

// the appliance as the technician finds it: every step built by the team
const BUILT_JOBS = [jobRow('lic', 'done', FAC_APP), jobRow('stick', 'done', FAC_APP), jobRow('pkg', 'done', FAC_APP), jobRow('host', 'done', FAC_APP), jobRow('cred', 'done', FAC_APP), jobRow('sign', 'done'), ...OLD_JOBS];

// wizard state right after "Create appliance", and with everything built
const W0 = { st: { cred: 'pending', host: 'pending', pkg: 'pending', stick: 'pending', lic: 'pending' }, cpus: '8', ram: '16', act: '30', val: '365' };
const W_DONE = { ...W0, st: { cred: 'done', host: 'done', pkg: 'done', stick: 'done', lic: 'done' } };

// --- timeline helpers -------------------------------------------------------------------

function dlPrompt(t) {
  t.write('operator@notebook', PAL.bgreen); t.write(':', PAL.fg); t.write('~/Downloads', PAL.bblue); t.write('$ ', PAL.fg);
}

// a job page: it opens queued (with the "enqueued" message of the button),
// the worker picks it up, the log streams while it runs, then
// "Job finished (exit 0)"
function* runJob(D, key, ms, app = null) {
  const job = jobOf(key, app);
  const notice = app ? `${job.kind} job enqueued for ${app}.` : `${job.kind} job enqueued.`;
  setPage(D, { view: 'f-job', url: `${FAC_URL}/jobs/${job.uuid}/`, job: { ...job, status: 'queued' }, notice, logN: 0, scroll: 0, barK: 0, open: null, hl: null }, true);
  yield* D.wait(1800);
  setPage(D, { job: { ...job, status: 'running' } }, true);
  yield* D.wait(500);
  yield* scrollTo(D, 'j-log', 1300, { away: true });
  const n = job.log.length;
  for (let i = 1; i <= n; i++) {
    setPage(D, { logN: i });
    D.mark('line');
    yield* D.wait(ms / n * (0.55 + D.rand() * 0.9));
  }
  setPage(D, { job: { ...job, status: 'done' }, logN: n }, true);
  yield* D.wait(2200);
}

function setW(D, key, v) {
  const w = D.ssh.page.w;
  setPage(D, { w: { ...w, st: { ...w.st, [key]: v } } }, true);
}

// a wizard step: the button enqueues the job and opens its page, with the
// log of the builder; at the end, the appliance link of the page leads back
// to the wizard, where the step shows done
function* wJob(D, key, btn, ms, card) {
  yield* click(D, btn);
  yield* runJob(D, key, ms, FAC_APP);
  yield* scrollTo(D, 0, 1100);
  yield* D.wait(400);
  setPage(D, { hl: 'j-app' }, true);
  yield* D.wait(900);
  yield* click(D, 'j-app');
  const w = D.ssh.page.w;
  setPage(D, { view: 'f-app', url: `${FAC_URL}/appliances/${FAC_APP}/`, hl: null, notice: null, job: null, logN: 0, w: { ...w, st: { ...w.st, [key]: 'done' } }, scroll: card }, true);
  yield* D.wait(2000);
}

function* fDownload(D, id, name, size) {
  yield* click(D, id);
  setPage(D, { flash: id });
  yield* D.tween(1300, k => setPage(D, { dl: { name, pct: k * 100, sub: `${Math.round(k * 100)}% of ${size}` } }));
  setPage(D, { dl: { name, pct: 100, sub: `Completed · ${size}` }, flash: null, got: [...(D.ssh.page.got || []), id] }, true);
  yield* D.wait(800);
}

const NB_VIEW = () => V(0.85, 0.62, 0.95);

// --- the steps -------------------------------------------------------------------------

function facLoginStep() {
  return {
    title: 'Factory: entrar no produtor de builds',
    guide: {
      what: TECNICO
        ? 'A **Appliance Factory** é o sistema da Semeq onde ficam os arquivos de cada cliente: as imagens dos dois pendrives, o pacote do OnPremise assinado, a licença e as chaves. A equipe da Semeq já gerou tudo: o técnico entra só para **baixar**.'
        : 'A **Appliance Factory** é o sistema da Semeq que produz tudo o que vai para o cliente: as imagens dos dois pendrives, o pacote do OnPremise assinado, a licença e as chaves. Ela roda num servidor da rede da Semeq e é usada pelo navegador.',
      steps: [
        'Abra o navegador e acesse o endereço da Factory (aqui, `https://factory.local`).',
        'Entre com seu usuário e senha da Factory e clique em **Sign in**.',
        TECNICO
          ? 'O **Dashboard** mostra os appliances cadastrados e os últimos jobs. No menu, o perfil de técnico vê só **Dashboard**, **Appliances** e **Help**.'
          : 'O **Dashboard** mostra os appliances já cadastrados, as ações globais e os últimos jobs.',
      ],
      tip: 'A Factory usa um certificado próprio: importe o certificado dela no navegador para que ele não mostre o aviso de conexão não segura.',
    },
    *run(D) {
      yield* D.wait(900);
      yield* D.shot(() => ({ pos: V(-1.5, 1.18, 0.62), target: V(-1.5, 0.88, -0.06) }), 2600, 0.25);
      D.laptop(true);
      setPage(D, { desk: null, view: 'blank', url: '', urlEdit: '', focus: 'url', ptr: null, dl: null }, true);
      yield* D.shot(fillNb(D), 1600);
      D.act(0);
      const url = `https://${FAC_URL}`;
      setPage(D, { hl: 'url' });
      yield* D.wait(700);
      for (let i = 0; i < url.length; i++) {
        D.pressKeys('nb', keyIdsFor(url[i]));
        setPage(D, { urlEdit: url.slice(0, i + 1) });
        yield* D.wait(1000 / 12 * (0.78 + D.rand() * 0.45));
      }
      D.typed();
      D.mark('input');
      yield* pageKey(D, 'Enter', 450);
      setPage(D, { view: 'f-login', url: `${FAC_URL}/accounts/login/`, urlEdit: null, focus: 'user', hl: null, user: '', pass: 0 }, true);
      yield* D.wait(1400);
      D.act(1);
      yield* typeField(D, 'user', FAC_USER, { cps: 12 });
      yield* D.wait(500);
      yield* pageKey(D, 'Tab', 300);
      setPage(D, { focus: 'pass', hl: null }, true);
      yield* typeField(D, 'pass', 'x'.repeat(14), { cps: 11, mask: true });
      yield* pageKey(D, 'Enter', 0);
      setPage(D, { press: 'signin' });
      yield* D.wait(160);
      setPage(D, { press: null });
      yield* D.wait(450);
      D.act(2);
      setPage(D, {
        view: 'f-dash', url: `${FAC_URL}/`, nav: 'dash', focus: null, hl: null, user: '', pass: 0, scroll: 0,
        apps: TECNICO ? [NEW_APP, LAB_APP] : [LAB_APP], jobs: TECNICO ? BUILT_JOBS : OLD_JOBS, active: null,
      }, true);
      yield* D.wait(3000);
      yield* scrollTo(D, TECNICO ? 'd-jobs' : 'd-global', 1600);
      yield* D.wait(2800);
      yield* scrollTo(D, 0, 1300);
      yield* D.wait(900);
    },
  };
}

// --- full edition: the operator builds everything ---------------------------------------

const FULL_STEPS = () => [
  facLoginStep(),
  {
    title: 'Golden image: a base de todo appliance',
    guide: {
      what: 'A **golden image** é o sistema base (Ubuntu com a console do appliance) do qual todo appliance é instalado. Ela é gerada **uma vez por versão da console** e reaproveitada por todos os appliances.',
      steps: [
        'Abra **Global actions**. Essa página é só para administradores.',
        'Na aba **Build golden image**, escolha a **Console version** (aqui, `v0.9.0`).',
        'Clique em **Enqueue**. Não há tela de confirmação: o job entra na fila e abre a página dele, com o **Log** do build.',
        'Aguarde a faixa verde **Job finished (exit 0)**. Leva alguns minutos.',
      ],
      tip: 'Deixe **Source commit** vazio e **Force** desmarcado: assim a Factory usa o `origin/main` e reaproveita o build anterior.',
    },
    *run(D) {
      yield* D.shot(fillNb(D), 400);
      D.act(0);
      yield* click(D, 'nav-global');
      setPage(D, { view: 'f-global', url: `${FAC_URL}/global/`, nav: 'global', gtab: 'build', scroll: 0 }, true);
      yield* D.wait(1800);
      D.act(1);
      yield* click(D, 'g-console');
      setPage(D, { open: 'g-console' }, true);
      yield* D.wait(1000);
      yield* click(D, 'g-console-o-0', { ms: 500 });
      setPage(D, { open: null, gConsole: FAC_CONSOLE, hl: 'g-console' }, true);
      yield* D.wait(1800);
      setPage(D, { hl: null });
      D.act(2);
      yield* click(D, 'g-enqueue');
      yield* runJob(D, 'golden', 9000);
      D.act(3);
      yield* D.wait(2200);
    },
  },
  {
    title: 'Pacote do OnPremise: App package e Sign update',
    guide: {
      what: 'O **App package** empacota o OnPremise de uma versão (tag) do repositório: as imagens Docker dos serviços e o arquivo de versões. Com **Auto sign**, a Factory em seguida **assina** o pacote e gera o **bundle**, o único formato que a console do appliance aceita instalar.',
      steps: [
        'Em **Global actions**, abra a aba **App package**.',
        'Escolha a **Tag** da versão (aqui, `v1.0.4`) e deixe **Auto sign** marcado.',
        'Clique em **Enqueue** e acompanhe o log do job até o fim.',
        'Um job **Sign update** entra na fila sozinho. No Dashboard, em **Recent jobs**, abra-o e aguarde o fim.',
      ],
      tip: 'O bundle (`onpremise-v1.0.4.tar.gz.bundle.tar`) é o arquivo enviado na aba **System** da console, mais adiante neste manual.',
    },
    *run(D) {
      yield* D.shot(fillNb(D), 400);
      D.act(0);
      yield* click(D, 'nav-global');
      setPage(D, { view: 'f-global', url: `${FAC_URL}/global/`, nav: 'global', gtab: 'build', scroll: 0, job: null, notice: null }, true);
      yield* D.wait(1000);
      yield* click(D, 'g-tab-app');
      setPage(D, { gtab: 'app', url: `${FAC_URL}/global/?kind=app_package` }, true);
      yield* D.wait(1400);
      D.act(1);
      yield* click(D, 'g-tag');
      setPage(D, { open: 'g-tag' }, true);
      yield* D.wait(1000);
      yield* click(D, 'g-tag-o-0', { ms: 500 });
      setPage(D, { open: null, gTag: FAC_TAG, hl: 'g-tag' }, true);
      yield* D.wait(1500);
      setPage(D, { hl: 'g-autosign' }, true);
      yield* D.wait(1800);
      setPage(D, { hl: null });
      D.act(2);
      yield* click(D, 'g-enqueue');
      yield* runJob(D, 'app', 7000);
      D.act(3);
      yield* scrollTo(D, 0, 900);
      yield* click(D, 'nav-dash');
      setPage(D, { view: 'f-dash', url: `${FAC_URL}/`, nav: 'dash', scroll: 0, job: null, notice: null, active: [jobRow('sign', 'running')], jobs: [jobRow('sign', 'running'), jobRow('app', 'done'), jobRow('golden', 'done'), ...OLD_JOBS] }, true);
      yield* D.wait(1400);
      yield* scrollTo(D, 'd-jobs', 1400);
      setPage(D, { flash: 'job-0' }, true);
      yield* D.wait(1300);
      yield* click(D, 'job-0');
      setPage(D, { flash: null });
      const job = jobOf('sign');
      setPage(D, { view: 'f-job', url: `${FAC_URL}/jobs/${job.uuid}/`, job: { ...job, status: 'running' }, notice: null, logN: 0, scroll: 0 }, true);
      yield* D.wait(900);
      yield* scrollTo(D, 'j-log', 1200, { away: true });
      for (let i = 1; i <= job.log.length; i++) { setPage(D, { logN: i }); D.mark('line'); yield* D.wait(560); }
      setPage(D, { job: { ...job, status: 'done' } }, true);
      yield* D.wait(2600);
    },
  },
  {
    title: 'Novo appliance: um por cliente',
    guide: {
      what: 'Cada cliente tem o seu **appliance** na Factory. O nome é validado uma vez e reaproveitado em todos os passos: dá nome à VM, ao servidor (`onpremise-host`) e aos arquivos de chave.',
      steps: [
        'Abra **Appliances** e clique em **New appliance**.',
        'Digite o **Name** (aqui, `onpremise`).',
        'Clique em **Create appliance**. Abre o assistente de 6 passos.',
      ],
      tip: 'O nome aceita só letras minúsculas, números, `.`, `_` e `-`, e não pode repetir o de outro appliance.',
    },
    *run(D) {
      yield* D.shot(fillNb(D), 400);
      D.act(0);
      yield* click(D, 'nav-apps');
      setPage(D, { view: 'f-list', url: `${FAC_URL}/appliances/`, nav: 'apps', scroll: 0, flash: null, job: null, notice: null }, true);
      yield* D.wait(1500);
      yield* click(D, 'a-new');
      setPage(D, { view: 'f-new', url: `${FAC_URL}/appliances/new/`, name: '', focus: 'name', scroll: 0 }, true);
      yield* D.wait(1000);
      D.act(1);
      yield* typeField(D, 'name', FAC_APP, { cps: 8 });
      yield* D.wait(1000);
      setPage(D, { hl: null });
      D.act(2);
      yield* click(D, 'n-create');
      setPage(D, { view: 'f-app', url: `${FAC_URL}/appliances/${FAC_APP}/`, focus: null, name: '', notice: `Appliance '${FAC_APP}' created.`, w: W0, scroll: 0, got: [], keysGot: 0 }, true);
      yield* D.wait(3400);
    },
  },
  {
    title: 'Passos 1 e 2: credenciais e imagem do servidor',
    guide: {
      what: 'O passo 1 gera os **segredos** do appliance (as 12 senhas e chaves dos serviços) e o par de chaves SMQ, guardados pela Factory. O passo 2 gera a imagem do **pendrive host installer**, que instala o servidor sozinho, com o disco criptografado (LUKS + TPM).',
      steps: [
        'Clique em **Provision credentials**. Não há confirmação: abre a página do job, com a mensagem **job enqueued** e o **Log** do builder rodando. Aguarde **Job finished (exit 0)**.',
        'Volte ao appliance pelo link **onpremise** no alto da página do job: o passo 1 fica **done**.',
        'Clique em **Build host USB image** e acompanhe o log até **host installer ready** e **Job finished (exit 0)**.',
        'Volte ao appliance: o passo 2 fica **done**, com o arquivo `host-installer.img`.',
      ],
      tip: 'O botão **Back** da página do job leva ao Dashboard. Se sair da página no meio do build, o job continua: o link **view log** do passo reabre o log.',
    },
    *run(D) {
      yield* D.shot(fillNb(D), 400);
      D.act(0);
      yield* wJob(D, 'cred', 'w-cred', 4200, 'fc-1');
      D.act(1);
      yield* D.wait(1200);
      D.act(2);
      yield* scrollTo(D, 'fc-2', 1300);
      yield* wJob(D, 'host', 'w-host', 10500, 'fc-2');
      D.act(3);
      yield* D.wait(1800);
    },
  },
  {
    title: 'Passos 3 e 4: pacote e pendrive de deploy',
    guide: {
      what: 'O **pacote** junta a golden image com as credenciais e uma configuração assinada (`deploy.conf`) com o tamanho da VM. O **deploy stick** embala esse pacote na imagem do segundo pendrive, o **VM installer** (rótulo `APL-DEPLOY`).',
      steps: [
        'Em **Host CPUs** e **Host RAM (GB)**, informe os do **servidor do cliente** (aqui, 8 CPUs e 16 GB).',
        'Clique em **Build package**: abre o log do job. Aguarde **package complete** e **Job finished (exit 0)** e volte ao appliance.',
        'Clique em **Build deploy stick**: o log confere a assinatura e o pacote (**stick check passed**). Volte ao appliance.',
      ],
      tip: '2 CPUs e 2 GB ficam para o servidor; o resto vai para a VM do OnPremise (aqui, 6 vCPUs e 14 GB: no log, `memory=14336MB cpus=6`).',
    },
    *run(D) {
      yield* D.shot(fillNb(D), 400);
      D.act(0);
      yield* scrollTo(D, 'fc-3', 1400);
      setPage(D, { hl: 'w-cpus' }, true);
      yield* D.wait(1400);
      setPage(D, { hl: 'w-ram' }, true);
      yield* D.wait(1400);
      setPage(D, { hl: 'w-size' }, true);
      yield* D.wait(2400);
      setPage(D, { hl: null });
      D.act(1);
      yield* wJob(D, 'pkg', 'w-pkg', 9000, 'fc-3');
      D.act(2);
      yield* scrollTo(D, 'fc-4', 1300);
      yield* wJob(D, 'stick', 'w-stick', 5200, 'fc-4');
      yield* D.wait(1200);
    },
  },
  {
    title: 'Passo 5: licença do cliente',
    guide: {
      what: 'A **licença** (arquivo `.smqlic`) é assinada pela Factory para este appliance. Ela é ativada depois, na aba **Licenses** da console.',
      steps: [
        '**Activation window**: prazo, em dias, para ativar a licença no servidor (aqui, 30).',
        '**Validity**: dias de cobertura depois da ativação (aqui, 365).',
        'Clique em **Generate license**: o log mostra o quadro **License generated** com o prazo de ativação. Volte ao appliance.',
      ],
      warn: 'Se o prazo de ativação passar antes da instalação, a licença expira sem ter sido ativada: gere outra.',
    },
    *run(D) {
      yield* D.shot(fillNb(D), 400);
      D.act(0);
      yield* scrollTo(D, 'fc-5', 1400);
      setPage(D, { hl: 'w-act' }, true);
      yield* D.wait(2000);
      D.act(1);
      setPage(D, { hl: 'w-val' }, true);
      yield* D.wait(2000);
      setPage(D, { hl: null });
      D.act(2);
      yield* wJob(D, 'lic', 'w-lic', 4200, 'fc-5');
      yield* D.wait(1200);
    },
  },
  deliveryStep(),
  { title: 'Gravar os dois pendrives (balenaEtcher)', guide: etcherGuide(), run: etcherRun },
];

// --- technician edition: everything is built, only the downloads ------------------------

const TECH_STEPS = () => [
  facLoginStep(),
  {
    title: 'Appliance do cliente: tudo pronto',
    guide: {
      what: 'Cada cliente tem o seu **appliance** na Factory, com o nome combinado com a equipe da Semeq (aqui, `onpremise`). Os 5 primeiros passos dele (credenciais, imagens, pacote e licença) já foram gerados pela equipe: o técnico só confere e baixa.',
      steps: [
        'Abra **Appliances** e clique no nome do appliance do cliente (aqui, `onpremise`).',
        'No alto da página, os passos **1 a 5** aparecem em verde (**done**). O passo **6, Delivery**, fica marcado: é ele que o técnico usa.',
        'Desça a página e confira os cartões dos passos: cada um mostra **done** e o arquivo gerado.',
      ],
      warn: 'Se algum passo não estiver **done**, não continue: peça à equipe da Semeq para gerar o que falta. O perfil de técnico não gera builds.',
    },
    *run(D) {
      yield* D.shot(fillNb(D), 400);
      D.act(0);
      yield* click(D, 'nav-apps');
      setPage(D, { view: 'f-list', url: `${FAC_URL}/appliances/`, nav: 'apps', scroll: 0, flash: null }, true);
      yield* D.wait(1600);
      setPage(D, { hl: `a-open-${FAC_APP}` }, true);
      yield* D.wait(900);
      yield* click(D, `a-open-${FAC_APP}`);
      setPage(D, { view: 'f-app', url: `${FAC_URL}/appliances/${FAC_APP}/`, hl: null, notice: null, w: W_DONE, scroll: 0, got: [], keysGot: 0 }, true);
      yield* D.wait(1400);
      D.act(1);
      setPage(D, { hl: 'w-stepper' }, true);
      yield* D.wait(3000);
      setPage(D, { hl: null });
      D.act(2);
      for (const c of ['fc-2', 'fc-3', 'fc-4', 'fc-5']) {
        yield* scrollTo(D, c, 1300);
        yield* D.wait(1300);
      }
    },
  },
  deliveryStep(),
  { title: 'Gravar os dois pendrives (balenaEtcher)', guide: etcherGuide(), run: etcherRun },
];

function deliveryStep() {
  return {
    title: 'Delivery: baixar o que vai para o cliente',
    guide: {
      what: 'O passo **6, Delivery**, reúne tudo o que vai para o cliente. Todos os downloads ficam registrados na auditoria da Factory, e cada arquivo baixado ganha a marca verde **downloaded**.',
      steps: [
        `Em **Write each USB stick**, clique em **Download** nas duas imagens: \`host-installer.img\` e \`deploy-stick.img\`. Elas chegam em Downloads com o nome do appliance e do build (por exemplo \`${HOST_IMG}\`).`,
        'Baixe o **bundle** do OnPremise (`.bundle.tar`) e a **licença** (`.smqlic`). Os dois têm a marca **required**.',
        'Em **Travel keys**, clique em **Download** na primeira chave. Abre a página **Download key**: marque **I confirm I want to download this key.** e clique em **Download**.',
        'Aparece **Download started**: clique em **Back** para voltar ao appliance. Repita para as outras 7 chaves (a animação acelera as últimas).',
      ],
      itemsTitle: 'As 8 chaves de viagem',
      items: [
        '`onpremise-host-ssh-key` (**required**) e `.pub`: acesso SSH ao servidor.',
        '`onpremise-host-recovery-key.txt` (**required**): chave de recuperação do disco do servidor, pedida no primeiro início.',
        '`onpremise-host-rescue-password.txt`: senha de resgate do servidor.',
        '`onpremise-vm-ssh-key` e `.pub`: acesso SSH à VM.',
        '`onpremise-vm-recovery-key.txt`: chave de recuperação do disco da VM.',
        '`onpremise-vm-dashboard-password.txt` (**required**): a **chave de acesso** do primeiro login na console.',
      ],
      warn: 'As chaves são **privadas**: dão acesso ao servidor e aos discos criptografados. Entregue-as apenas a quem fará a instalação, junto com o pendrive correspondente.',
    },
    *run(D) {
      yield* D.shot(fillNb(D), 400);
      D.act(0);
      yield* scrollTo(D, 'fc-6', 1600);
      yield* D.wait(2200);
      yield* fDownload(D, 'dl-host', HOST_IMG, '2.7 GB');
      yield* fDownload(D, 'dl-stick', STICK_IMG, '2.0 GB');
      D.act(1);
      yield* fDownload(D, 'dl-bundle', BUNDLE_FILE, '1.8 GB');
      yield* scrollTo(D, 'dl-bundle', 1100);
      yield* fDownload(D, 'dl-lic', LIC_FILE, '780 bytes');
      D.act(2);
      yield* scrollTo(D, 'dl-k0', 1300);
      const sc = D.ssh.page.scroll;
      yield* click(D, 'dl-k0');
      setPage(D, { view: 'f-key', url: `${FAC_URL}/keys/${FAC_APP}/${TRAVEL_KEYS[0]}/?next=/appliances/${FAC_APP}/`, keyFile: TRAVEL_KEYS[0], keyOk: false, keyDone: false, scroll: 0, dl: null }, true);
      yield* D.wait(2000);
      yield* click(D, 'k-confirm');
      setPage(D, { keyOk: true, hl: 'k-confirm' }, true);
      yield* D.wait(1200);
      setPage(D, { hl: null });
      yield* click(D, 'k-go');
      setPage(D, { keyDone: true, dl: { name: TRAVEL_KEYS[0], pct: 100, sub: `Completed · ${TRAVEL_SIZES[0]}` } }, true);
      D.act(3);
      yield* D.wait(2600);
      yield* click(D, 'k-back');
      setPage(D, { view: 'f-app', url: `${FAC_URL}/appliances/${FAC_APP}/`, scroll: sc, keysGot: 1, dl: null }, true);
      yield* D.wait(1500);
      for (let k = 1; k < TRAVEL_KEYS.length; k++) {
        setPage(D, { keysGot: k + 1, flash: `dl-k${k}`, dl: { name: TRAVEL_KEYS[k], pct: 100, sub: `Completed · ${TRAVEL_SIZES[k]}` } }, true);
        if (k === 4) yield* scrollTo(D, 'dl-k4', 900);
        yield* D.wait(520);
      }
      setPage(D, { flash: null }, true);
      yield* D.wait(1800);
      setPage(D, { dl: null }, true);
      yield* D.wait(400);
    },
  };
}

// --- recovery of the console password, on the Factory side (full edition; the
// step is placed among the last ones by console-steps.js) -------------------------------

function facResetStep() {
  return {
    title: 'Factory: autorizar a troca de senha',
    guide: {
      what: 'Aqui a equipe da SEMEQ confere o **pedido** (`.smqreq`) recebido e emite a **autorização** (`.smqauth`). Isso é feito na página do appliance do cliente, em **Data tools**.',
      steps: [
        'Na Factory, abra **Appliances**, o appliance do cliente (aqui, `onpremise`) e clique em **Data tools**.',
        'Abra a aba **Password reset**. Em **Authorize password reset**, escolha o arquivo `.smqreq` recebido.',
        'Clique em **Enqueue**. O log confere a assinatura do pedido e mostra o quadro **Password reset authorization**. Aguarde **Job finished (exit 0)**.',
        'Volte a **Data tools**, aba **Artifacts**, e clique no arquivo `.smqauth` para baixar. Envie-o a quem fez o pedido.',
      ],
      tip: '**Inspect password reset file** só mostra, no log, de qual appliance é um arquivo e os prazos dele, sem conferir a assinatura.',
      warn: 'Confirme com o cliente quem fez o pedido antes de autorizar: com esse arquivo se cria a senha de administrador da console.',
    },
    *run(D) {
      yield* D.shot(fillNb(D), 400);
      D.act(0);
      yield* openUrl(D, `https://${FAC_URL}/appliances/`, { view: 'f-list', url: `${FAC_URL}/appliances/`, clock: '10:41', date: '15/12/2026', nav: 'apps', apps: [NEW_APP, LAB_APP], scroll: 0, job: null, notice: null, hl: null });
      yield* D.wait(1200);
      yield* click(D, `a-open-${FAC_APP}`);
      setPage(D, { view: 'f-app', url: `${FAC_URL}/appliances/${FAC_APP}/`, w: W_DONE, scroll: 0 }, true);
      yield* D.wait(1300);
      yield* click(D, 'w-data');
      setPage(D, { view: 'f-tools', url: `${FAC_URL}/appliances/${FAC_APP}/data-tools/`, dtab: 'exports', dtFile: null, scroll: 0, got: [] }, true);
      yield* D.wait(1300);
      D.act(1);
      yield* click(D, 'dt-tab-reset');
      setPage(D, { dtab: 'reset', url: `${FAC_URL}/appliances/${FAC_APP}/data-tools/?group=password-reset` }, true);
      yield* D.wait(2600);
      yield* click(D, 'dt-authz-file');
      setPage(D, { files: { items: [[REQ_FILE, '1.1 KB']], sel: null } }, true);
      yield* D.wait(900);
      yield* click(D, 'file-0', { ms: 1000 });
      setPage(D, { files: { items: [[REQ_FILE, '1.1 KB']], sel: 0 } });
      yield* D.wait(400);
      setPage(D, { files: null, dtFile: REQ_FILE, hl: 'dt-authz-file' }, true);
      yield* D.wait(2200);
      setPage(D, { hl: null });
      D.act(2);
      yield* click(D, 'dt-authz-go');
      yield* runJob(D, 'reset', 3600, FAC_APP);
      D.act(3);
      yield* scrollTo(D, 0, 1000);
      yield* click(D, 'j-app');
      setPage(D, { view: 'f-app', url: `${FAC_URL}/appliances/${FAC_APP}/`, job: null, notice: null, w: W_DONE, scroll: 0 }, true);
      yield* D.wait(900);
      yield* click(D, 'w-data');
      setPage(D, { view: 'f-tools', url: `${FAC_URL}/appliances/${FAC_APP}/data-tools/`, dtab: 'exports', scroll: 0 }, true);
      yield* D.wait(700);
      yield* click(D, 'dt-tab-artifacts');
      setPage(D, { dtab: 'artifacts', url: `${FAC_URL}/appliances/${FAC_APP}/data-tools/?group=artifacts`, hl: 'dt-auth' }, true);
      yield* D.wait(2200);
      yield* fDownload(D, 'dt-auth', AUTH_FILE, '1.0 KB');
      setPage(D, { hl: null });
      yield* D.wait(2200);
      setPage(D, { dl: null, got: [] }, true);
    },
  };
}

const FACTORY_STEPS = TECNICO ? TECH_STEPS() : FULL_STEPS();
