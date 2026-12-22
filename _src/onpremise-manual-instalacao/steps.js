// The installer steps, after the factory part (factory-steps.js; console-steps.js appends the console parts). The host part has no recording: it is built from the
// real messages of the zero-touch installer (user-data-host-autoinstall,
// appliance-host-setup.sh). Part 2 (VM installer) is transcribed literally from
// the screen recording of a real deploy (secrets replaced: IP, gateway, keys);
// the network assistant follows the same answers as the recording, drawn as
// the whiptail dialogs appliance-net-setup now shows (it was plain text).

const IP = '192.168.67.67';
const GW = '192.168.67.1';
const VMN = 'onpremise';
const HOSTN = 'onpremise-host';
const PKG = 'a7a2b31e2bba';
const FPR = 'SHA256:Xq0Ptm4nLr7cV2sKb9YwHf1Ze6AuGj3DiN8oRpT5EyU';
// part 1 (prep-steps.js, by the chosen system) and the factory part come first
const PREP_STEPS = prepSteps();
const PARTF = PREP_STEPS.length;
const PART1 = PARTF + FACTORY_STEPS.length;
const PART2 = PART1 + 6; // from here on, the VM installer (recording)

const CON = { fg: '#bbbbbb', bg: '#000000', ok: '#22b33a', white: '#f2f2f2', grey: '#8a8a8a', orange: '#e95420', red: '#e5534b' };

// --- shell prompts ---------------------------------------------------------------

function hostPrompt(t) {
  t.write(`sysadmin@${HOSTN}`, PAL.bgreen); t.write(':', PAL.fg); t.write('~', PAL.bblue); t.write('$ ', PAL.fg);
}
function localPrompt(t) {
  t.write('operator@notebook', PAL.bgreen); t.write(':', PAL.fg); t.write('~', PAL.bblue); t.write('$ ', PAL.fg);
}

// --- network assistant (appliance-net-setup, whiptail) -------------------------

const NET_BT = 'Appliance host network';

function netMenu(configured, sel) {
  const state = configured
    ? 'Current state: configured (enp1s0 / static)\nports 80,443,8883,8443 + 2222->22'
    : 'Current state: NOT CONFIGURED YET (appliance network pending)';
  return {
    kind: 'menu', backtitle: NET_BT, title: 'Appliance — Host network', cancel: 'Exit',
    text: `${state}

NAT mode (ADR 0001): the appliance host stays on the client network and
publishes the VM ports via DNAT. The VM lives on the private network
appliance0 (10.10.0.1 -> 10.10.0.10) and NEVER shows up on the
client router.`,
    items: [
      ['1', 'Configure / reconfigure the network (assistant)'],
      ['2', 'Show network status'],
      ['3', 'Validate connectivity (10 checks)'],
      ['4', 'Exit'],
    ],
    sel, focus: 0,
  };
}

const NIC_MENU = sel => ({
  kind: 'menu', backtitle: NET_BT, title: 'Step 1 of 7 — Network interface', cancel: 'Cancel',
  text: 'Pick the interface cabled to the CLIENT network (NO LINK = no cable):',
  items: [['1', `enp1s0       100 Mb/s | current IP: ${IP}`], ['2', 'wlo1         - Mb/s | current IP: -  << NO LINK']],
  sel, focus: 0,
});

const MODE_MENU = sel => ({
  kind: 'menu', backtitle: NET_BT, title: 'Step 2 of 7 — IP address', cancel: 'Cancel',
  text: `This server needs a FIXED IP address on the client network: the
appliance services are reached through it, so it must never change.
Ask the client IT team for: a free IP + mask, the gateway and the DNS.

keep pre-fills step 3 with the current values; you confirm each one.`,
  items: [['1', 'static — type the fixed IP, gateway and DNS (recommended)'], ['2', `keep   — make ${IP}/24 fixed (gateway ${GW})`]],
  sel, focus: 0,
});

const RESERVE = `${IP} was handed out by the client router (DHCP).
Ask the client IT team to RESERVE it for this server (or take it out of the
DHCP pool): otherwise the router may later give the same address to another
device and both stop working.`;

const NET_INPUTS = [
  { title: 'Step 3 of 7 — Fixed IP', text: 'IP address + mask of NIC enp1s0, in CIDR format (e.g.: 192.168.1.50/24). Enter accepts the value shown:', value: `${IP}/24` },
  { title: 'Step 3 of 7 — Gateway', text: `Gateway of network ${IP}/24 (usually the router, e.g.: 192.168.1.1). Leave empty for an isolated network (no default route):`, value: GW },
  { title: 'Step 3 of 7 — DNS', text: 'DNS servers, separated by spaces (default: 1.1.1.1 8.8.8.8). Leave empty on an isolated network:', value: GW },
];

const APPLIED = `The changes went in in a REVERSIBLE way:

snapshot saved in /var/lib/appliance (nft ruleset + previous netplan)
nft table 'appliance' loaded (DNAT 80,443,8883,8443 + ssh 2222->22)
netplan applied — 600s watchdog running (confirm keeps the config)

Nothing is final yet: the change is KEPT only if you SAVE at step 7.
If you stop before that (or SSH drops), it is undone by itself within
10 minutes. Validating next (step 5).`;

const SAVE_Q = `The whole validation passed.

Save PERMANENTLY (survives a reboot)?
 - netplan: /etc/netplan/90-appliance-net.yaml
 - sysctl:  /etc/sysctl.d/90-appliance-forward.conf
 - nftables: /etc/nftables.d/appliance.conf (+ include, service enabled)
 - ports: 80,443,8883,8443 + 2222->22 of VM 10.10.0.10`;

const SAVED = `Host network configured and PERSISTED.

Service access (from any PC on the client network):
   HTTPS    https://${IP}
   HTTP     http://${IP}
   MQTT     ${IP}:8883
   VM SSH:  ssh -p 2222 core@${IP}
            (the VM ssh key, kept on the build machine)

Private network: appliance0 10.10.0.1/24  ->  VM 10.10.0.10
(the HOST sshd stays on 22; 2222 opens the VM SSH)

NEXT STEP (VM deploy, if not done yet):
   cd /opt/appliance && sudo ./install-qemu.sh

Review or adjust later: sudo appliance-net-setup
Operations log: /var/log/appliance-net-setup.log`;

const NET_STATUS = `configured (stamp): yes
config: /etc/appliance/net.conf:
    # host appliance network config — generated by appliance-net-setup
    NIC="enp1s0"
    MODE="static"
    CIDR="${IP}/24"
    GW="${GW}"
    DNS="${GW}"
    GUEST_IP="10.10.0.10"
    PUBLIC_TCP="80,443,8883,8443"
    SSH_PUB_PORT="2222"
bridge appliance0: appliance0       DOWN           10.10.0.1/24
nft table 'appliance': loaded
ip_forward: 1
VM 10.10.0.10: no answer
detailed validation: sudo appliance-net-setup --validate-only`;

// "please wait" gauge with no real progress (ui_busy_start): the bar creeps
// toward 95% so it reads as alive; net = the assistant's [Ns] clock, else the
// deploy wizard's [0m00s]
function* busy(D, title, text, secs, ms, net = true) {
  for (let e = 0; e <= secs; e++) {
    const clock = net ? `${e}s` : `${Math.floor(e / 60)}m${String(e % 60).padStart(2, '0')}s`;
    D.dlg({ kind: 'gauge', backtitle: net ? NET_BT : undefined, title, text: `${text}  [${clock}]`, pct: Math.floor(95 * e / (e + 10)) }, e === 0);
    yield* D.wait(ms / (secs + 1));
  }
}

const netValidation = ipNote => `${checks(ipNote, false, tuiCheck).join('\n')}

Everything on the HOST side passed. [..] items are re-checked after
the VM deploy ('sudo ./install-qemu.sh').`;

const tuiCheck = (icon, n, label, desc) => `${icon} ${String(n).padStart(2)}. ${label.padEnd(26)} ${desc}`;
const dlgCheck = (icon, n, label, desc) => `${icon} ${String(n).padStart(2)}. ${label.padEnd(24)} ${desc}`;

function checks(ipNote, vmDeployed, fmt) {
  const rows = [
    ['[OK]', 1, 'NIC link enp1s0', 'connected'],
    ['[OK]', 2, 'NIC IPv4', `${IP} (${ipNote})`],
    ['[OK]', 3, 'Default route', `via ${GW} dev enp1s0`],
    ['[..]', 4, 'Gateway reachable', `gateway ${GW} did not answer ping — confirm the router address (may block ICMP; services on the LAN still work)`],
    ['[..]', 5, 'DNS resolution', 'no external DNS — expected on an isolated network (appliance services unaffected)'],
    ['[..]', 6, 'Internet access', 'no internet access — expected on an isolated network (appliance services unaffected)'],
    ['[OK]', 7, 'Bridge appliance0', '10.10.0.1/24 up'],
    ['[OK]', 8, 'IPv4 forwarding', 'ip_forward=1'],
    ['[OK]', 9, "nft table 'appliance'", 'DNAT active (tcp 80,443,8883,8443 + 2222->22)'],
    vmDeployed
      ? ['[OK]', 10, 'VM + services', '10.10.0.10 up; 2 guest port(s) listening (external test: reach https://<HOST-IP> on the LAN)']
      : ['[..]', 10, 'VM', 'waiting for the VM deploy (run sudo ./install-qemu.sh)'],
  ];
  return rows.map(r => fmt(...r));
}

// --- whiptail texts (appliance-deploy.sh) ----------------------------------------

const WELCOME = `A deploy stick (APL-DEPLOY) is plugged into this server. This
wizard installs or updates the appliance VM in 4 steps:

  1. Verify the stick  read-only; minutes (up to ~30 on USB 2.0)
  2. Network           fixed IP + NAT; first time only (~5 min)
  3. Deploy            install or update the VM
  4. Validate          read-only network + VM checks (<1 min)

Nothing changes until you confirm a step. A screen left unanswered
for 120s closes the wizard (nothing further is done).

Start with step 1 (verify the stick)?`;

function overview(net, dep, val) {
  return `VM ${VMN} | package ${PKG} | server IP ${IP}

 [OK] 1. Stick     verified (signature + checksum)
 [${net ? 'OK' : '  '}] 2. Network   ${net ? 'configured (bridge appliance0 + NAT)' : 'not configured yet (needed before the deploy)'}
 [${dep ? 'OK' : '  '}] 3. Deploy    ${dep ? 'this package is deployed' : `fresh install of VM ${VMN}`}
 [${val ? 'OK' : '  '}] 4. Validate  ${val ? 'all checks passed' : 'not run yet'}

The next recommended step is selected. Nothing changes until you confirm.`;
}

function mainMenu(stage, sel) {
  const next = { net: '2', deploy: '3', done: 'X' }[stage];
  const it = (tag, label) => [tag, tag === next ? `${label}   <- next` : label];
  return {
    kind: 'menu', title: `Appliance deploy — VM ${VMN}`, cancel: 'Exit',
    text: overview(stage !== 'net', stage === 'done', stage === 'done'),
    items: [
      it('2', 'Configure the network'),
      it('3', stage === 'done' ? 'Deploy the VM (already deployed)' : 'Deploy the VM: fresh install'),
      it('4', 'Validate network + VM (read-only)'),
      ['A', 'Advanced: status, rollback, help'],
      it('X', 'Exit'),
    ],
    sel, focus: 0,
  };
}

const NET_BEFORE = `The network assistant opens next (same kind of screens, 7 steps). It:
  - sets a FIXED IP for this server on the client network
    (have ready: IP + mask, gateway and DNS from the client IT team)
  - creates the private network of the VM (appliance0) and the NAT

Safety: every change is TEMPORARY until you save it at its step 7.
If you stop before that, or your SSH session drops, the previous network
comes back by itself within 10 minutes.

When it is done, choose Exit in its menu to come back here.`;

const CONFIRM = `VM ${VMN} | package ${PKG} | version 0.1.1 | build manual-20261201

FRESH INSTALL (there is no VM ${VMN} yet):
  - copies the package to /opt/appliance (several minutes)
  - creates the VM disks and starts VM ${VMN}
  - no existing data is touched

On any error the wizard stops and shows the cause (the data disk is
never deleted). Keep the stick plugged and this session open.

Start the deploy?`;

const DONE_CHECKS = `VM ${VMN} was installed and started (package ${PKG}).

${checks('static', true, dlgCheck).join('\n')}

All checks passed ([..] = external or still starting; not blocking).`;

const DONE_ACCESS = `From any PC on the client network:
  Web:        https://${IP}
  Dashboard:  https://${IP}:8443  (self-signed certificate)
  MQTT TLS:   ${IP}:8883
  VM SSH:     ssh -p 2222 core@${IP}  (VM key, build machine)
  Published:  80,443,8883,8443 + 2222->22

Final check, from a workstation with the appliance-build repo:
  ./guest/ops/smoke-test.sh ${IP} --ssh-port 2222 \\
    --ssh-key output/${VMN}/travel/${VMN}-vm-ssh-key

You can unplug the stick now.`;

const VALIDATION = `${checks('static', true, dlgCheck).join('\n')}

Everything on the server side passed.
[..] = waiting for the VM or an external service (DNS/internet): not blocking.`;

const ADVANCED = sel => ({
  kind: 'menu', title: 'Advanced options', text: 'Status and Help are read-only.', cancel: 'Back',
  items: [['S', 'Status: deploy, network, snapshot (read-only)'], ['R', 'Restore the data disk (rollback last deploy)'], ['H', 'Help: what each step and option does']],
  sel, focus: 0,
});

// --- host console helpers (physical monitor, 100x28) -----------------------------

function okLine(t, text) {
  t.write('[  ', CON.fg); t.write('OK', CON.ok); t.write('  ] ', CON.fg); t.write(text + '\n', CON.fg);
}
function* okLines(D, lines, lps = 18) {
  for (const l of lines) {
    if (l.startsWith('  ')) D.con.write(`         ${l.trim()}\n`, CON.fg);
    else okLine(D.con, l);
    D.mark('line');
    yield* D.wait(1000 / lps * (0.6 + D.rand() * 0.8));
  }
}

let logClock = 0;
const logTs = () => { const s = 11 + logClock++; return `[2026-12-01T19:${String(2 + Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}+00:00]`; };

function* hostLog(D, lines, lps = 9) {
  for (const l of lines) {
    if (l.startsWith('|')) D.con.write(l.slice(1) + '\n', CON.fg);
    else D.con.write(`${logTs()} ${l}\n`, l.includes('phase') ? CON.white : CON.fg);
    D.mark('line');
    yield* D.wait(1000 / lps * (0.5 + D.rand()));
  }
}

function fakeRecoveryKey(D) {
  const abc = 'abcdefghijklmnopqrstuvwxyz0123456789';
  const group = () => Array.from({ length: 4 }, () => abc[Math.floor(D.rand() * abc.length)]).join('');
  return Array.from({ length: 5 }, group).join('-');
}

function drawBootMenu(t, sel, hl = false) {
  t.clear(); t.color(CON.fg, CON.bg);
  const items = ['UEFI OS (NVMe SSD 1TB)', 'UEFI: USB Flash Disk 1.00, Partition 1', 'Enter Setup'];
  const W = 52, L = Math.floor((t.cols - W) / 2), T = 6, box = '#a8a8a8', ink = '#0a0a40', hi = '#1c3aa9';
  const row = (y, s, f = ink, b = box) => { t.at(L, y); t.write(s.padEnd(W).slice(0, W), f, b); };
  row(T, '┌' + '─'.repeat(W - 2) + '┐');
  row(T + 1, '│' + 'Please select boot device:'.padStart(39).padEnd(W - 2) + '│');
  row(T + 2, '├' + '─'.repeat(W - 2) + '┤');
  items.forEach((it, i) => {
    row(T + 3 + i, '│' + ' '.repeat(W - 2) + '│');
    t.at(L + 1, T + 3 + i); t.write((' ' + it).padEnd(W - 2), i === sel ? '#ffffff' : ink, i === sel ? hi : box, hl && i === sel);
  });
  row(T + 6, '├' + '─'.repeat(W - 2) + '┤');
  row(T + 7, '│' + '↑ and ↓ to move selection'.padStart(38).padEnd(W - 2) + '│');
  row(T + 8, '│' + 'ENTER to select boot device'.padStart(39).padEnd(W - 2) + '│');
  row(T + 9, '│' + 'ESC to boot using defaults'.padStart(38).padEnd(W - 2) + '│');
  row(T + 10, '└' + '─'.repeat(W - 2) + '┘');
  t.at(0, t.rows - 1); t.cursorOn = false;
}

function drawGrub(t, secs) {
  t.clear(); t.color(CON.fg, CON.bg); t.cursorOn = false;
  const L = 6, W = t.cols - 12;
  t.at(0, 2); t.write('GNU GRUB  version 2.12'.padStart(Math.floor(t.cols / 2) + 11) + '\n');
  t.at(L, 4); t.write('┌' + '─'.repeat(W - 2) + '┐');
  const entries = ['*Try or Install Ubuntu Server', ' Boot from next volume', ' UEFI Firmware Settings'];
  for (let i = 0; i < 12; i++) {
    t.at(L, 5 + i); t.write('│');
    const e = entries[i] || '';
    t.write(e.padEnd(W - 2), i === 0 ? '#000000' : CON.fg, i === 0 ? CON.fg : CON.bg);
    t.write('│');
  }
  t.at(L, 17); t.write('└' + '─'.repeat(W - 2) + '┘');
  const help = ['Use the ↑ and ↓ keys to select which entry is highlighted.', "Press enter to boot the selected OS, `e' to edit the commands", "before booting or `c' for a command-line."];
  help.forEach((h, i) => { t.at(11, 19 + i); t.write(h); });
  t.at(8, 23); t.write(`The highlighted entry will be executed automatically in ${secs}s. `);
}

const SUBIQUITY = [
  'configuring apt',
  'curtin command in-target',
  'installing system',
  '  executing curtin install initial step',
  '  executing curtin install partitioning step',
  '    curtin command install',
  '      configuring storage',
  "        running 'curtin block-meta simple'",
  '          curtin command block-meta',
  '            removing previous storage devices',
  '            configuring disk: disk0',
  '            configuring partition: part-bios',
  '            configuring partition: part-esp',
  '            configuring format: fmt-esp',
  '            configuring partition: part-boot',
  '            configuring format: fmt-boot',
  '            configuring partition: part-luks',
  '            configuring dm_crypt: crypt-luks',
  '            configuring lvm_volgroup: vg-app',
  '            configuring lvm_partition: lv-root',
  '            configuring format: fmt-root',
  '            configuring lvm_partition: lv-app',
  '            configuring format: fmt-app',
  '            configuring mount: mnt-root',
  '            configuring mount: mnt-esp',
  '            configuring mount: mnt-boot',
  '            configuring mount: mnt-app',
  '  executing curtin install extract step',
  '    curtin command install',
  '      writing install sources to disk',
  "        running 'curtin extract'",
  '          curtin command extract',
  '            acquiring and extracting image from cp:///tmp/tmp6x1nqv2k/mount',
  '  executing curtin install curthooks step',
  '    curtin command install',
  '      configuring installed system',
  "        running 'curtin curthooks'",
  '          curtin command curthooks',
  '            configuring apt configuring apt',
  '            installing missing packages',
  '            configuring iscsi service',
  '            configuring raid (mdadm) service',
  '            installing kernel',
  '            setting up swap',
  '            apply networking config',
  '            writing etc/fstab',
  '            configuring multipath',
  '            updating packages on target system',
  '            configuring pollinate user-agent on target',
  '            updating initramfs configuration',
  '            configuring target system bootloader',
  '            installing grub to target devices',
  'finalizing installation',
  '  running \'curtin hook\'',
  '    curtin command hook',
  '  executing late commands',
  'final system configuration',
  '  configuring cloud-init',
  '  calculating extra packages to install',
  '  installing openssh-server',
  '  restoring apt configuration',
  'copying logs to installation target',
];

function drawSubiquityFrame(t, title) {
  t.clear(); t.cursorOn = false;
  t.at(0, 0); t.write(' '.repeat(t.cols), CON.white, CON.orange);
  t.at(Math.floor((t.cols - title.length) / 2), 0); t.write(title, CON.white, CON.orange);
  t.at(0, 2); t.color(CON.fg, CON.bg);
}

function* subiquity(D) {
  const t = D.con;
  drawSubiquityFrame(t, 'Installing system');
  const view = [];
  const spin = '|/-\\';
  const paint = (active, s) => {
    for (let r = 2; r < t.rows - 2; r++) { t.at(0, r); t.write(' '.repeat(t.cols)); }
    const vis = view.slice(-(t.rows - 5));
    vis.forEach((l, i) => {
      t.at(2, 2 + i);
      const last = i === vis.length - 1 && active;
      t.write(l + (last ? ` ${spin[s % 4]}` : ''), last ? CON.white : CON.fg);
    });
  };
  let s = 0;
  for (const line of SUBIQUITY) {
    view.push(line);
    const heavy = /extracting|installing kernel|updating packages|installing grub|openssh/.test(line);
    for (let k = 0; k < (heavy ? 6 : 1); k++) {
      paint(true, s++);
      if (!k) D.mark('line');
      yield* D.wait(heavy ? 150 : 95);
    }
  }
  paint(false, 0);
  drawSubiquityFrame(t, 'Install complete!');
  view.push('reboot requested by autoinstall');
  paint(false, 0);
  D.mark('line');
  yield* D.wait(900);
}

// what the host prints when a session opens (banner + Ubuntu motd)
const HOST_MOTD = `Authorized access only. All activity is monitored and logged.
Welcome to Ubuntu 26.04.1 LTS (GNU/Linux 7.0.0-44-generic x86_64)

 * Documentation:  https://docs.ubuntu.com
 * Management:     https://landscape.canonical.com
 * Support:        https://ubuntu.com/pro

 System information as of Tue Dec  1 20:49:12 UTC 2026

  System load:  0.13               Temperature:             56.0 C
  Usage of /:   38.3% of 29.36GB   Processes:               192
  Memory usage: 1%                 Users logged in:         0
  Swap usage:   0%                 IPv4 address for enp1s0: ${IP}

Expanded Security Maintenance for Applications is not enabled.

0 updates can be applied immediately.

1 additional security update can be applied with ESM Apps.
Learn more about enabling ESM Apps service at https://ubuntu.com/esm



The programs included with the Ubuntu system are free software;
the exact distribution terms for each program are described in the
individual files in /usr/share/doc/*/copyright.

Ubuntu comes with ABSOLUTELY NO WARRANTY, to the extent permitted by
applicable law.

`;

// --- the steps ----------------------------------------------------------------------

const STEPS = [
  ...PREP_STEPS,
  ...FACTORY_STEPS,
  {
    title: 'Bancada: os dois pendrives e o notebook',
    *run(D) {
      // from the notebook of the factory part back to the whole room
      yield* D.shot(() => ({ pos: V(0.5, 2.5, 3.6), target: V(0.1, 0.75, -0.1) }), 2400, 0.2);
      yield* D.wait(500);
      yield* D.shot(() => ({ pos: V(-1.0, 1.28, 1.05), target: V(-1.28, 0.8, 0.0) }), 2600);
      yield* D.wait(700);
      yield* D.shot(() => ({ pos: V(-0.98, 1.08, 0.72), target: V(-1.22, 0.79, 0.02), drift: 0.006 }), 2200);
      yield* D.wait(1400);
    },
  },
  {
    title: 'Servidor: pendrive host installer na porta USB',
    *run(D) {
      const w = D.w;
      D.cam(D.followStick('host', 0), 2000);
      yield* D.wait(400);
      D.act(0);
      yield* D.stickTo('host', 0, 3400);
      yield* D.shot(() => { const p = w.ports[0].getWorldPosition(V(0, 0, 0)); return { pos: p.clone().add(V(0.12, 0.06, 0.32)), target: p.clone().add(V(-0.02, -0.01, 0)), drift: 0.003 }; }, 1300);
      yield* D.wait(900);
      yield* D.shot(() => ({ pos: V(1.62, 1.12, 0.62), target: V(1.6, 0.98, -0.1), drift: 0.004 }), 1500);
      yield* D.wait(300);
      D.act(1);
      D.power(true);
      yield* D.wait(700);
      D.act(2);
      D.monitor(true);
      D.con.clear(); D.con.cursorOn = false;
      yield* D.wait(500);
      D.con.at(2, 25); D.con.write('Press <F2> to enter Setup, <F11> for Boot Menu', CON.grey); D.mark('screen');
      yield* D.shot(() => ({ pos: V(1.3, 1.45, 1.3), target: V(1.42, 0.98, -0.2) }), 1800);
      yield* D.wait(600);
    },
  },
  {
    title: 'BIOS: boot pelo pendrive',
    *run(D) {
      yield* D.shot(() => ({ pos: V(1.1, 1.42, 1.0), target: V(1.11, 1.0, -0.2), drift: 0.004 }), 1400);
      D.act(0);
      yield* D.key('srv', 'F11', 500);
      D.con.at(2, 26); D.con.write('Entering Boot Menu ...', CON.fg); D.mark('line');
      yield* D.wait(900);
      drawBootMenu(D.con, 0); D.mark('screen');
      yield* D.wait(1300);
      D.act(1);
      yield* D.key('srv', 'Down', 600);
      drawBootMenu(D.con, 1, true); D.mark('screen');
      yield* D.wait(900);
      D.act(2);
      yield* D.key('srv', 'Enter', 400);
      D.con.clear(); D.busy(true);
      yield* D.wait(700);
      for (let s = 3; s >= 1; s--) { drawGrub(D.con, s); D.mark('screen'); yield* D.wait(650); }
    },
  },
  {
    title: 'Instalação automática do host',
    *run(D) {
      D.busy(true);
      yield* D.shot(D.fill(D.w.monScreen, D.w.monScreenSize, 1.04), 1800);
      D.con.clear(); D.con.cursorOn = false;
      D.act(0);
      D.con.write('Booting `Try or Install Ubuntu Server\'\n\n', CON.fg); D.mark('line');
      yield* D.wait(500);
      yield* okLines(D, [
        'Started systemd-journald.service - Journal Service.',
        'Finished systemd-udev-trigger.service - Coldplug All udev Devices.',
        'Started systemd-udevd.service - Rule-based Manager for Device Events and Files.',
        'Reached target local-fs.target - Local File Systems.',
        'Finished casper-md5check.service - casper-md5check Verify Live ISO checksums.',
        'Started systemd-networkd.service - Network Configuration.',
        'Reached target network.target - Network.',
        'Finished cloud-init-local.service - Cloud-init: Local Stage (pre-network).',
        'Reached target network-online.target - Network is Online.',
        'Finished cloud-init.service - Cloud-init: Network Stage.',
        'Started snapd.service - Snap Daemon.',
        '  Starting snap.subiquity.subiquity-server.service - Subiquity, the installer for Ubuntu Server...',
        'Started snap.subiquity.subiquity-server.service - Subiquity, the installer for Ubuntu Server.',
        'Reached target multi-user.target - Multi-User System.',
      ], 14);
      yield* D.wait(400);
      yield* subiquity(D);
      D.act(1);
      D.con.clear();
      yield* okLines(D, ['Stopped target network-online.target - Network is Online.', 'Reached target reboot.target - System Reboot.'], 6);
      D.con.write('reboot: Restarting system\n', CON.fg); D.mark('line');
      yield* D.wait(700);
      D.con.clear();
      D.busy(false);
      yield* D.wait(600);
    },
  },
  {
    title: 'Chave LUKS digitada pelo técnico',
    *run(D) {
      const t = D.con;
      yield* D.shot(D.fill(D.w.monScreen, D.w.monScreenSize, 1.04), 600);
      t.clear(); t.cursorOn = false;
      yield* D.wait(500);
      yield* D.out(t, 'Loading Linux 7.0.0-44-generic ...\nLoading initial ramdisk ...\n', 2, CON.fg);
      yield* D.wait(400);
      t.write('Please unlock disk cg-host: ', CON.white); D.mark('line');
      t.cursorOn = true; t.cursorShape = 'underline';
      yield* D.wait(1100);
      yield* D.shot(() => ({ pos: V(1.1, 1.4, 0.98), target: V(1.11, 1.0, -0.2), drift: 0.003 }), 1700);
      yield* D.wait(400);
      // the keyboard plays a made-up key in the recovery-key format (never a
      // real one); the screen only ever shows the asterisks
      D.act(0);
      yield* D.type(t, 'srv', fakeRecoveryKey(D), { cps: 9, mask: '*', color: CON.white });
      yield* D.wait(500);
      D.act(1);
      yield* D.preEnter();
      D.pressKeys('srv', ['Enter']);
      t.write('\n'); t.cursorOn = false; t.cursorShape = 'block';
      yield* D.wait(400);
      yield* D.shot(D.fill(D.w.monScreen, D.w.monScreenSize, 1.04), 1500);
      D.act(2);
      t.write('cryptsetup: cg-host: set up successfully\n', CON.fg); D.mark('line');
      yield* D.wait(600);
      yield* okLines(D, ['Started systemd-journald.service - Journal Service.', 'Reached target cryptsetup.target - Local Encrypted Volumes.', 'Mounted boot.mount - /boot.', 'Mounted boot-efi.mount - /boot/efi.', 'Mounted opt-appliance.mount - /opt/appliance.', 'Reached target local-fs.target - Local File Systems.'], 5);
      yield* D.wait(600);
    },
  },
  {
    title: 'Primeiro boot: configuração automática (internet)',
    *run(D) {
      const t = D.con;
      logClock = 0;
      yield* D.shot(D.fill(D.w.monScreen, D.w.monScreenSize, 1.04), 600);
      t.clear(); t.cursorOn = false;
      D.busy(true);
      yield* okLines(D, [
        'Started systemd-journald.service - Journal Service.',
        'Reached target local-fs.target - Local File Systems.',
        'Started systemd-networkd.service - Network Configuration.',
        'Reached target network-online.target - Network is Online.',
        'Started ssh.service - OpenBSD Secure Shell server.',
        '  Starting appliance-host-setup.service - Appliance host - first-boot setup (deps, swap, TPM enroll, baseline)...',
      ], 10);
      D.act(0);
      D.net(true);
      yield* hostLog(D, [
        'appliance host setup (first boot)',
        'phase 1: host dependencies',
        '  packages missing - waiting for network (max 120s)...',
        '|Hit:1 http://archive.ubuntu.com/ubuntu resolute InRelease',
        '|Get:2 http://archive.ubuntu.com/ubuntu resolute-updates InRelease [136 kB]',
        '|Get:3 http://security.ubuntu.com/ubuntu resolute-security InRelease [136 kB]',
        '|Reading package lists...',
        '|The following NEW packages will be installed:',
        '|  age aide aide-common apparmor-utils auditd avahi-daemon cryptsetup-initramfs jq libvirt-clients',
        '|  libvirt-daemon-system minisign ovmf qemu-system-x86 qemu-utils swtpm swtpm-tools tpm2-tools whiptail',
        '|Get:1 http://archive.ubuntu.com/ubuntu resolute/main amd64 qemu-system-x86 amd64 [14.2 MB]',
        '|Get:2 http://archive.ubuntu.com/ubuntu resolute/main amd64 libvirt-daemon-system amd64 [62.4 kB]',
        '|Get:3 http://archive.ubuntu.com/ubuntu resolute/main amd64 ovmf all [6,101 kB]',
        '|Get:4 http://archive.ubuntu.com/ubuntu resolute/main amd64 swtpm amd64 [41.9 kB]',
        '|Get:5 http://archive.ubuntu.com/ubuntu resolute/main amd64 whiptail amd64 [24.6 kB]',
        '|Fetched 38.7 MB in 6s (6,412 kB/s)',
        '|Setting up qemu-system-x86 ...',
        '|Setting up libvirt-daemon-system ...',
        '|Setting up swtpm ...',
        '|Setting up whiptail ...',
        '  dependencies OK',
        'phase 2: swapfile',
        '  creating /swapfile with 8192MB (desired 8G, floor 6G free)',
        '  swapfile active: /swapfile (8388604 KB)',
        'phase 3: host LUKS TPM unlock (best-effort)',
        '  installer keyfile present (/root/.appliance-rk) - no second typed prompt',
        '  LUKS header backup encrypted (/root/host-luks-header.bin.age)',
        '  TPM enrolled successfully',
        '  crypttab and initramfs updated (tpm2-device=auto,nofail)',
        '  installer keyfile (/root/.appliance-rk) consumed and destroyed',
        '  LUKS enrolled in TPM (PCR 7) - future reboots are automatic',
        'phase 3.5: removing /var/log/installer (installer artifacts with the recovery key in cleartext)',
        '  /var/log/installer removed',
        'phase 3.6: ssh key-only + serial console (SOL)',
        '  ssh restarted (key-only, AllowUsers sysadmin)',
        '  sysadmin password locked (console belongs to rescue)',
        '  grub serial/SOL enabled (effective on next boot)',
        'phase 3.7: host baseline (sysctl + auditd + apparmor)',
        '  sysctl cfg written (/etc/sysctl.d/99-appliance-host.conf)',
        '  audit rules loaded',
        '  journald cap written (/etc/systemd/journald.conf.d/99-appliance.conf)',
        'phase 3.8: system package update',
        '  12 package(s) to upgrade - running full-upgrade',
        '  upgrade done (effective on the next natural reboot)',
        '  aide baseline building in background (post-upgrade state)',
        'phase 4: final report',
      ], 9);
      D.act(1);
      yield* D.out(t, ` APPLIANCE HOST - INSTALLATION COMPLETE
 Host:    ${HOSTN}

  *** NETWORK NOT CONFIGURED - run: sudo appliance-net-setup
  (or plug a USB stick labelled APL-DEPLOY and answer the menu)
  *** LUKS header backup at /root/host-luks-header.bin.age (encrypted, age)
`, 9, CON.white);
      yield* D.wait(500);
      yield* hostLog(D, ['=== DONE (stamp: /var/lib/appliance-host/.setup-done - SETUP_VERSION=1) ==='], 4);
      okLine(t, 'Finished appliance-host-setup.service - Appliance host - first-boot setup (deps, swap, TPM enroll, baseline).'); D.mark('line');
      // /etc/issue: the host address above the login prompt, always current
      yield* D.out(t, `\nAppliance host: ${HOSTN}\nIP: ${IP}\nMAC: a4:bf:01:3e:72:9c\nSSH: sysadmin@${HOSTN}.local (same L2) or sysadmin@${IP}\n`, 6, CON.white);
      yield* D.out(t, `${HOSTN} login: `, 6, CON.fg);
      t.cursorOn = true;
      D.busy(false);
      yield* D.wait(4200);
      yield* D.shot(() => { const p = D.w.ports[0].getWorldPosition(V(0, 0, 0)); return { pos: p.clone().add(V(0.3, 0.12, 0.6)), target: p.clone().add(V(-0.08, -0.04, 0)), drift: 0.003 }; }, 1800);
      D.act(2);
      yield* D.stickBack('host', 2400);
      yield* D.shot(() => ({ pos: V(0.9, 1.55, 1.75), target: V(1.3, 0.98, -0.15) }), 1800);
    },
  },
  IS_WIN ? winSshStep() : {
    title: 'Notebook: acesso SSH ao host',
    *run(D) {
      const t = D.ssh;
      yield* D.shot(() => ({ pos: V(-1.5, 1.18, 0.62), target: V(-1.5, 0.88, -0.06) }), 2600, 0.25);
      D.act(0);
      D.laptop(true);
      t.clear(); localPrompt(t);
      yield* D.wait(500);
      yield* D.shot(D.fill(D.w.nbScreen, D.w.nbScreenSize, 1.03), 1600);
      D.act(1);
      yield* D.type(t, 'nb', `ssh -i Downloads/${VMN}-host-ssh-key sysadmin@${IP}`, { cps: 24 });
      yield* D.wait(300);
      yield* D.enter(t, 'nb', 300);
      D.link(true);
      yield* D.out(t, `The authenticity of host '${IP} (${IP})' can't be established.
ED25519 key fingerprint is ${FPR}.
This key is not known by any other names.
Are you sure you want to continue connecting (yes/no/[fingerprint])? `);
      yield* D.wait(1200);
      D.act(2);
      yield* D.type(t, 'nb', 'yes', { cps: 8 });
      yield* D.enter(t, 'nb', 500);
      yield* D.out(t, `Warning: Permanently added '${IP}' (ED25519) to the list of known hosts.\n`);
      yield* D.out(t, HOST_MOTD, 40);
      D.act(3);
      hostPrompt(t);
      yield* D.wait(1200);
    },
  },
  {
    title: 'Pendrive VM installer no servidor',
    *run(D) {
      const t = D.ssh, w = D.w;
      yield* D.shot(D.followStick('vm', 0), 2200);
      D.act(0);
      yield* D.stickTo('vm', 0, 3400);
      yield* D.shot(() => { const p = w.ports[0].getWorldPosition(V(0, 0, 0)); return { pos: p.clone().add(V(0.12, 0.06, 0.32)), target: p.clone().add(V(-0.02, -0.01, 0)), drift: 0.003 }; }, 1300);
      yield* D.wait(900);
      yield* D.shot(D.fill(w.nbScreen, w.nbScreenSize, 1.03), 2600, 0.35);
      const notice = `
*** appliance-deploy: deploy stick (APL-DEPLOY) detected ***
To install or update the appliance, run in THIS terminal:
    sudo appliance-deploy.sh --menu
A guided wizard opens; nothing changes until you confirm a step.

`;
      D.act(1);
      yield* D.out(t, notice);
      yield* D.wait(600);
      yield* D.out(t, notice);
      yield* D.wait(1600);
      yield* D.enter(t, 'nb', 400);
      hostPrompt(t);
      yield* D.wait(500);
      if (IS_WIN) { D.act(2); yield* puttyMaximize(D); }
      D.act(IS_WIN ? 3 : 2);
      yield* D.type(t, 'nb', 'sudo appliance-deploy.sh --menu', { cps: 13 });
      yield* D.wait(500);
      yield* D.enter(t, 'nb', 500);
    },
  },
  {
    title: 'Assistente: boas-vindas',
    *run(D) {
      yield* D.shot(D.fill(D.w.nbScreen, D.w.nbScreenSize, 1.03), 500);
      D.act(0);
      D.dlg({ kind: 'yesno', title: 'Welcome', text: WELCOME, yes: 'Start', no: 'Exit', focus: 0 });
      yield* D.wait(5200);
      D.act(1);
      yield* D.key('nb', 'Enter', 200);
    },
  },
  {
    title: 'Passo 1: verificação do pendrive',
    *run(D) {
      const title = 'Step 1 of 4 — Verifying the stick';
      yield* D.shot(D.fill(D.w.nbScreen, D.w.nbScreenSize, 1.03), 500);
      yield* D.flash(120);
      D.act(0);
      yield* D.gauge(title, [{ text: 'Checking the signature of the stick against this server', pct: 0, t0: 0, t1: 1, ms: 1300 }]);
      // 1%..99% between 0m02s and 1m28s in the recording; played back in ~8s
      for (let p = 1; p <= 99; p += p < 90 ? 2 : 1) {
        const sec = Math.round(2 + (p - 1) * 86 / 98);
        D.dlg({ kind: 'gauge', title, text: `Reading the whole package to check its checksum: ${p}%  [${Math.floor(sec / 60)}m${String(sec % 60).padStart(2, '0')}s]`, pct: p }, false);
        if (p % 10 < 2) D.mark('screen');
        yield* D.wait(p < 90 ? 150 : 110);
      }
      yield* D.wait(500);
    },
  },
  {
    title: 'Menu principal e aviso da rede',
    *run(D) {
      const t = D.ssh;
      yield* D.shot(D.fill(D.w.nbScreen, D.w.nbScreenSize, 1.03), 500);
      yield* D.flash(120);
      D.act(0);
      D.dlg(mainMenu('net', 0));
      yield* D.wait(4200);
      yield* D.key('nb', 'Enter', 120);
      yield* D.flash(320);
      D.act(1);
      D.dlg({ kind: 'msg', title: 'Step 2 — Network: before you start', text: NET_BEFORE });
      yield* D.wait(5600);
      yield* D.key('nb', 'Enter', 120);
      D.act(2);
      yield* D.flash(260, { exit: true });
      t.clear();
      yield* D.wait(300);
      D.dlg(netMenu(false, 0));
      yield* D.wait(1200);
    },
  },
  {
    title: 'Assistente de rede: IP fixo e NAT',
    *run(D) {
      yield* D.shot(D.fill(D.w.nbScreen, D.w.nbScreenSize, 1.03), 500);
      D.act(0);
      yield* D.wait(1500);
      yield* D.key('nb', 'Enter', 120);
      yield* D.flash(200);
      D.act(1);
      D.dlg(NIC_MENU(0));
      yield* D.wait(2600);
      yield* D.key('nb', 'Enter', 120);
      yield* D.flash(200);
      D.act(2);
      D.dlg(MODE_MENU(0));
      yield* D.wait(3600);
      yield* D.key('nb', 'Down', 120); D.dlg(MODE_MENU(1));
      yield* D.wait(1200);
      yield* D.key('nb', 'Enter', 120);
      yield* D.flash(200);
      D.act(3);
      D.dlg({ kind: 'msg', backtitle: NET_BT, title: 'Step 2 of 7 — Reserve the address', text: RESERVE });
      yield* D.wait(3400);
      yield* D.key('nb', 'Enter', 120);
      // step 3: the fields come pre-filled with the current lease; Enter accepts
      for (const f of NET_INPUTS) {
        yield* D.flash(200);
        D.dlg({ kind: 'input', backtitle: NET_BT, focus: 0, ...f });
        yield* D.wait(1900);
        yield* D.key('nb', 'Enter', 120);
      }
      yield* D.flash(200);
      D.act(4);
      const title = 'Step 4 of 7 — Applying (reversible)';
      const g = (pct, msg, e, mark) => D.dlg({ kind: 'gauge', backtitle: NET_BT, title, text: `${msg}  [${e}s]`, pct }, mark);
      g(5, 'applying…', 0, true);
      yield* D.wait(700);
      g(45, 'applying the configuration (netplan apply)', 1, false);
      yield* D.wait(1100);
      g(100, 'done', 2, false);
      yield* D.wait(700);
      yield* D.flash(200);
      D.dlg({ kind: 'msg', backtitle: NET_BT, title: 'Step 4 of 7 — Applied (temporary)', text: APPLIED });
      yield* D.wait(2600);
    },
  },
  {
    title: 'Validação e gravação da rede',
    *run(D) {
      yield* D.shot(D.fill(D.w.nbScreen, D.w.nbScreenSize, 1.03), 500);
      D.act(0);
      yield* D.wait(800);
      yield* D.key('nb', 'Enter', 120);
      yield* D.flash(150);
      yield* busy(D, 'Validating the connectivity', 'running the 10 checks (cable, IP, gateway, DNS, bridge, NAT, VM)', 4, 2000);
      yield* D.flash(150);
      D.act(1);
      D.dlg({ kind: 'msg', backtitle: NET_BT, title: 'Connectivity validation', text: netValidation('detected') });
      yield* D.wait(4600);
      yield* D.key('nb', 'Enter', 120);
      yield* D.flash(200);
      D.act(2);
      D.dlg({ kind: 'yesno', backtitle: NET_BT, title: 'Step 7 of 7 — Save permanently', text: SAVE_Q, yes: 'Save', no: "Don't save", focus: 0 });
      yield* D.wait(3200);
      yield* D.key('nb', 'Enter', 120);
      yield* D.flash(150);
      yield* busy(D, 'Step 7 of 7 — Saving', 'writing netplan, sysctl and nftables (survives a reboot)', 2, 1300);
      yield* D.flash(150);
      D.act(3);
      D.dlg({ kind: 'msg', backtitle: NET_BT, title: 'CONFIGURATION SAVED', text: SAVED });
      yield* D.wait(5200);
      yield* D.key('nb', 'Enter', 120);
      yield* D.flash(200);
      // after a save the menu pre-selects Exit
      D.dlg(netMenu(true, 3));
      yield* D.wait(1400);
    },
  },
  {
    title: 'Status da rede, nova validação e saída',
    *run(D) {
      yield* D.shot(D.fill(D.w.nbScreen, D.w.nbScreenSize, 1.03), 500);
      yield* D.wait(600);
      yield* D.key('nb', 'Up', 120); D.dlg(netMenu(true, 2));
      yield* D.wait(450);
      yield* D.key('nb', 'Up', 120); D.dlg(netMenu(true, 1));
      yield* D.wait(900);
      yield* D.key('nb', 'Enter', 120);
      yield* D.flash(150);
      D.act(0);
      yield* busy(D, 'Network status', 'reading the network state', 2, 1100);
      yield* D.flash(150);
      D.dlg({ kind: 'msg', backtitle: NET_BT, title: 'Network status', text: NET_STATUS });
      yield* D.wait(4600);
      yield* D.key('nb', 'Enter', 120);
      yield* D.flash(200);
      D.dlg(netMenu(true, 3));
      D.act(1);
      yield* D.wait(1200);
      yield* D.key('nb', 'Up', 120); D.dlg(netMenu(true, 2));
      yield* D.wait(900);
      yield* D.key('nb', 'Enter', 120);
      yield* D.flash(150);
      yield* busy(D, 'Validating the connectivity', 'running the 10 checks (cable, IP, gateway, DNS, bridge, NAT, VM)', 4, 2000);
      yield* D.flash(150);
      D.dlg({ kind: 'msg', backtitle: NET_BT, title: 'Connectivity validation', text: netValidation('static') });
      yield* D.wait(4200);
      yield* D.key('nb', 'Enter', 120);
      yield* D.flash(200);
      D.act(2);
      D.dlg(netMenu(true, 3));
      yield* D.wait(1400);
      yield* D.key('nb', 'Enter', 200);
    },
  },
  {
    title: 'Rede pronta e confirmação do deploy',
    *run(D) {
      const t = D.ssh;
      yield* D.shot(D.fill(D.w.nbScreen, D.w.nbScreenSize, 1.03), 500);
      // Exit of the assistant: it clears the screen, says bye and hands back
      // to the wizard. Every step ends on a dialog, so the blank in between is
      // a blink here instead of the frame the playback holds at a step end
      D.whipSsh.close(); D.curDlg = null;
      t.clear();
      t.write('Bye — to configure later: sudo appliance-net-setup.\n');
      yield* D.flash(600, { exit: true });
      D.act(0);
      D.dlg({ kind: 'msg', title: 'Step 2 — Network ready', text: 'The network is configured (bridge appliance0 + NAT).\n\nNext: step 3 (Deploy).' });
      yield* D.wait(2600);
      yield* D.key('nb', 'Enter', 120);
      yield* D.flash(260);
      D.act(1);
      D.dlg(mainMenu('deploy', 1));
      yield* D.wait(3200);
      yield* D.key('nb', 'Enter', 120);
      yield* D.flash(200);
      D.act(2);
      const c = { kind: 'yesno', title: 'Step 3 — Confirm the deploy', text: CONFIRM, yes: 'Deploy', no: 'Back', focus: 1 };
      D.dlg(c);
      yield* D.wait(4200);
      yield* D.key('nb', 'Left', 100);
      D.dlg({ ...c, focus: 0 });
      yield* D.wait(1300);
      yield* D.key('nb', 'Enter', 120);
    },
  },
  {
    title: 'Passo 3: deploy da VM',
    *run(D) {
      const title = `Step 3 of 4 — Deploying VM ${VMN}`;
      yield* D.shot(D.fill(D.w.nbScreen, D.w.nbScreenSize, 1.03), 500);
      yield* D.flash(250);
      D.act(0);
      D.busy(true);
      yield* D.gauge(title, [
        { text: 'Checking free space and the VM state', pct: 2, t0: 0, t1: 0, ms: 700 },
        { text: 'Copying the package from the stick (several minutes)', pct: 5, t0: 3, t1: 45, ms: 3000 },
        { text: 'Checking the signature and the files of the package', pct: 30, t0: 46, t1: 97, ms: 3000 },
        { text: 'Installing the VM', pct: 60, t0: 98, t1: 150, ms: 3000 },
        { text: 'Starting the VM', pct: 75, t0: 152, t1: 152, ms: 700 },
        { text: 'Waiting for the VM to boot (can take a few minutes)', pct: 85, t0: 154, t1: 219, ms: 3400 },
      ]);
      yield* D.flash(300);
      D.act(1);
      yield* busy(D, 'Validating', 'running the network + VM checks (read-only)', 3, 1400, false);
      D.busy(false);
    },
  },
  {
    title: 'Deploy concluído: checagens e acessos',
    *run(D) {
      yield* D.shot(D.fill(D.w.nbScreen, D.w.nbScreenSize, 1.03), 500);
      yield* D.flash(150);
      D.act(0);
      D.dlg({ kind: 'msg', title: 'Deploy finished — checks (1/2)', text: DONE_CHECKS });
      yield* D.wait(6500);
      yield* D.key('nb', 'Enter', 120);
      yield* D.flash(200);
      D.act(1);
      D.dlg({ kind: 'msg', title: 'Deploy finished — access (2/2)', text: DONE_ACCESS });
      yield* D.wait(6000);
      yield* D.key('nb', 'Enter', 120);
      yield* D.flash(200);
      D.act(2);
      D.dlg(mainMenu('done', 4));
      yield* D.wait(1500);
    },
  },
  {
    title: 'Passo 4: validação e opções avançadas',
    *run(D) {
      const t = D.ssh;
      yield* D.shot(D.fill(D.w.nbScreen, D.w.nbScreenSize, 1.03), 500);
      yield* D.wait(500);
      yield* D.key('nb', 'Up', 120); D.dlg(mainMenu('done', 3));
      yield* D.wait(450);
      yield* D.key('nb', 'Up', 120); D.dlg(mainMenu('done', 2));
      yield* D.wait(900);
      yield* D.key('nb', 'Enter', 120);
      yield* D.flash(200);
      D.act(0);
      yield* busy(D, 'Validating', 'running the network + VM checks (read-only)', 3, 1400, false);
      yield* D.flash(150);
      D.dlg({ kind: 'msg', title: 'Step 4 — Validation (read-only)', text: VALIDATION });
      yield* D.wait(5500);
      yield* D.key('nb', 'Enter', 120);
      yield* D.flash(240);
      D.dlg(mainMenu('done', 3));
      yield* D.wait(1500);
      yield* D.key('nb', 'Enter', 120);
      yield* D.flash(240);
      D.act(1);
      D.dlg(ADVANCED(0));
      yield* D.wait(1600);
      yield* D.key('nb', 'Down', 120); D.dlg(ADVANCED(1));
      yield* D.wait(900);
      yield* D.key('nb', 'Down', 120); D.dlg(ADVANCED(2));
      yield* D.wait(1000);
      yield* D.key('nb', 'Tab', 120); D.dlg({ ...ADVANCED(2), focus: 1 });
      yield* D.wait(700);
      yield* D.key('nb', 'Tab', 120); D.dlg({ ...ADVANCED(2), focus: 2 });
      yield* D.wait(900);
      yield* D.key('nb', 'Enter', 120);
      yield* D.flash(240);
      D.dlg(mainMenu('done', 4));
      yield* D.wait(1600);
      yield* D.key('nb', 'Enter', 120);
      D.act(2);
      yield* D.flash(900, { exit: true });
      t.clear(); hostPrompt(t);
      yield* D.wait(1500);
      // the VM is installed: the red stick (VM installer) comes out of the server
      yield* D.shot(() => { const p = D.w.ports[0].getWorldPosition(V(0, 0, 0)); return { pos: p.clone().add(V(0.3, 0.12, 0.6)), target: p.clone().add(V(-0.08, -0.04, 0)), drift: 0.003 }; }, 2000);
      D.act(3);
      yield* D.wait(500);
      yield* D.stickBack('vm', 2600);
      yield* D.wait(700);
      yield* D.shot(D.fill(D.w.nbScreen, D.w.nbScreenSize, 1.03), 2000, 0.2);
      yield* D.wait(900);
    },
  },
];
