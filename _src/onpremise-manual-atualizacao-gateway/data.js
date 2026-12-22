// The values of the example, in one place: the package, the gateway, the two
// addresses it answers on, and what boot_client prints. The addresses of the
// site network, the portal and the Wi-Fi of the site are synthetic.

const GW_ID = '08923';                              // /usr/smq/bin/Node.id
const GW_HOST = `SMQGW${GW_ID}`;                    // hostname and Wi-Fi name of the gateway
const GW_IP = '192.168.67.67';                      // gateway on the site network, before the update
const AP_IP = '192.168.12.10';                      // gateway on its own Wi-Fi
const AP_PASS = 'remotosmq1234';                    // password of the gateway's Wi-Fi
const GW_BUILD = '231';
const GW_TAR = `omega2_v1.0_b${GW_BUILD}_onpremise.tar`;
const SD = '/mnt/mmcblk0p1', SD_LINK = '/tmp/mounts/SD-P1';
const SITE_DOMAIN = 'onpremise.suaempresa.com.br';
const SITE_NET = 'REDE-FABRICA';
const CFG_FILE = 'config-v1.tar';
const CFG = { plant: '1', network: SITE_NET, type: 'primary', dns: SITE_DOMAIN };
const FPR = 'SHA256:Xq0Ptm4nLr7cV2sKb9YwHf1Ze6AuGj3DiN8oRpT5EyU';

const CMD = {
  scp: `scp ${GW_TAR} root@${GW_IP}:${SD}/`,
  ssh: `ssh root@${GW_IP}`,
  mkdir: 'mkdir -p /tmp/mounts',
  link: `[ -e ${SD_LINK} ] || ln -s ${SD} ${SD_LINK}`,
  ls: `ls ${SD_LINK}/omega2*.tar`,
  id: 'cat /usr/smq/bin/Node.id',
  cd: `cd ${SD}`,
  boot: './boot_client',
  sshAp: `ssh root@${AP_IP}`,
};

const BANNER = `

BusyBox v1.28.3 () built-in shell (ash)

.......................................................
:::'######::'########:'##::::'##:'########::'#######:::
::'##... ##: ##.....:: ###::'###: ##.....::'##.... ##::
:: ##:::..:: ##::::::: ####'####: ##::::::: ##:::: ##::
::. ######:: ######::: ## ### ##: ######::: ##:::: ##::
:::..... ##: ##...:::: ##. #: ##: ##...:::: ##:'## ##::
::'##::: ##: ##::::::: ##:.:: ##: ##::::::: ##:.. ##:::
::. ######:: ########: ##:::: ##: ########:. ##### ##::
:::......:::........::..:::::..::........:::.....:..:::
-------------------------------------------------------
`;
const bannerOf = (build, date) => `${BANNER}  Build: ${build} a0
  Date:  ${date}
-------------------------------------------------------


`;
const NEW_BUILD = bannerOf(GW_BUILD, '16:57:03 2026-11-24');
const OLD_BUILD = bannerOf('230', '11:20:41 2026-11-24');

// --- boot_client, transcribed from a real run; the long file lists are cut ------------

const BOOT_BACKUP = `
****************************************************
Create backup
****************************************************
rm -rf /tmp/mounts/SD-P1/bkp    ok
mkdir -p /tmp/mounts/SD-P1/bkp/usr/smq/    ok
sending incremental file list
./
log -> /tmp/mounts/SD-P1/usr/smq/log/
bin/
bin/BLE5_Bridge
bin/BLE5_InternalConfig
bin/BLE5_MCUControl
bin/BLE5_OPCtrigger
bin/BLE5_OTAControl
bin/BLE5_RemoteTrigger
bin/BLE5_SensorControl
bin/Node.id
bin/SensorConfig
bin/SystemCheck
bin/System_Guard
bin/check_internet.sh
bin/init_boot.sh
bin/mqttclient
bin/network
bin/node
bin/opc
bin/sqs_client
bin/version.build
config/
config/ca.crt
config/config.tar

sent 12,195,129 bytes  received 1,857 bytes  1,060,607.48 bytes/sec
total size is 12,184,428  speedup is 1.00
rsync -acv  /usr/smq/ /tmp/mounts/SD-P1/bkp/usr/smq/    ok
mkdir -p /tmp/mounts/SD-P1/bkp/www/    ok
sending incremental file list
./
favicon.ico
index.html
cgi-bin/
cgi-bin/config.cgi
cgi-bin/getinfo.cgi
cgi-bin/opc_tree.cgi
cgi-bin/upload_config.cgi
js/app.4aa873bf.js
js/vendor.c9b0a9b7.js

sent 2,463,544 bytes  received 2,104 bytes  704,470.86 bytes/sec
total size is 2,454,184  speedup is 1.00
rsync -acv  /www/ /tmp/mounts/SD-P1/bkp/www/    ok
mkdir -p /tmp/mounts/SD-P1/bkp/etc/    ok
sending incremental file list
./
banner
hosts
config/
config/iface_manager
config/mqtt_client
config/network
config/wireless

sent 799,441 bytes  received 8,665 bytes  323,242.40 bytes/sec
total size is 761,694  speedup is 0.94
rsync -acv  /etc/ /tmp/mounts/SD-P1/bkp/etc/    ok
`;

const BOOT_CONFIG = `
Found boot.config file.
Apply: rm /etc/rc.d/S80mosquitto
rm: can't remove '/etc/rc.d/S80mosquitto': No such file or directory

Apply: rm /etc/rc.d/S80console
rm: can't remove '/etc/rc.d/S80console': No such file or directory

Apply: rm /etc/rc.d/S99shellinabox
rm: can't remove '/etc/rc.d/S99shellinabox': No such file or directory

Apply: rm /usr/smq/bin/sqs_client

Filename ${SD_LINK}/${GW_TAR}
tar cmd: tar -xvzf ${SD_LINK}/${GW_TAR} -C /tmp/0bin/
bin/mv
bin/ln
bin/chmod
bin/mkdir
bin/busybox
etc/
etc/banner
etc/config/
etc/config/network
etc/config/wireless
etc/init.d/
etc/init.d/network
etc/init.d/sshd
lib/
lib/libuci.so
lib/modules/4.14.81/mt_wifi.ko
sbin/
sbin/wifi
usr/
usr/bin/openssl
usr/bin/rsync
usr/smq/bin/node
usr/smq/bin/node_ble5
usr/smq/bin/opc
usr/smq/bin/sqs_client
usr/smq/bin/version.build
www/
www/index.html
www/cgi-bin/upload_config.cgi
www/cgi-bin/getinterfaces.cgi

`;

const BOOT_COPY = [`sending incremental file list

sent 1,385 bytes  received 12 bytes  2,794.00 bytes/sec
total size is 497,138  speedup is 355.86
RSYNC CMD - rsync -acv /tmp/0/bin/  /overlay/upper/bin/
RSYNC Ok. rsync -acv /tmp/0/bin/  /overlay/upper/bin/
sending incremental file list
hosts
config/
config/iface_manager
config/mqtt_client
config/network
config/sqs
config/system
config/version
config/wireless

sent 299,400 bytes  received 377 bytes  10,900.98 bytes/sec
total size is 754,908  speedup is 2.52
RSYNC CMD - rsync -acv /tmp/0/etc/  /overlay/upper/etc/
RSYNC Ok. rsync -acv /tmp/0/etc/  /overlay/upper/etc/
sending incremental file list

sent 8,932 bytes  received 26 bytes  778.96 bytes/sec
total size is 8,072,552  speedup is 901.16
RSYNC CMD - rsync -acv /tmp/0/lib/  /overlay/upper/lib/
RSYNC Ok. rsync -acv /tmp/0/lib/  /overlay/upper/lib/
sending incremental file list
smq/bin/
smq/bin/Node.id
smq/bin/sqs_client
smq/bin/config/id.list
`, `smq/rep/
smq/rep/log/

sent 4,543,868 bytes  received 145 bytes  19,544.14 bytes/sec
total size is 29,613,790  speedup is 6.52
RSYNC CMD - rsync -acv /tmp/0/usr/  /overlay/upper/usr/
RSYNC Ok. rsync -acv /tmp/0/usr/  /overlay/upper/usr/
sending incremental file list
deleting id_val.js
./

sent 4,198 bytes  received 35 bytes  940.67 bytes/sec
total size is 2,454,156  speedup is 579.77
RSYNC CMD - rsync -acv --delete /tmp/0/www/  /www/
RSYNC Ok. rsync -acv --delete /tmp/0/www/  /www/
`];

const BOOT_MD5 = [
  ['www/cgi-bin/getinterfaces.cgi', '68a55ee4fe56adb10e62974393324736'], ['www/cgi-bin/getserverstatus.cgi', '7bc77538bcf349c36b715b78af25ded7'],
  ['www/cgi-bin/upload_config.cgi', '07d1853e64e2e286bb8d50e96ec97a2d'], ['www/js/app.4aa873bf.js', '37c401e23a5b6d4bfdade480f928c21f'],
  ['www/js/vendor.c9b0a9b7.js', '95b6f018d8e870eba2381fc9f3ac1fa1'], ['www/index.html', '07acc62ccd4943c8f265c5e7d432988f'],
  ['usr/smq/bin/version.build', 'e8116833c41bce4ebdfd2d530a24b63b'], ['usr/smq/bin/sqs_client', '14dd08a9a6fdc21c3bff29d13169fd55'],
  ['usr/smq/bin/mqttclient', 'fc32e5327e9d5d1de41fa2509f0fca34'], ['usr/smq/bin/node_ble5', 'ff895b2b530e1d83a975c47f333c2c2a'],
  ['usr/smq/bin/node', 'f00bf8a8b5abf4d1e3c3238e306d4295'], ['usr/smq/bin/opc', '70694e498c56f880a3e3a917306b6428'],
  ['usr/bin/rsync', '8bd9e5dc46972a94075373be34abb948'], ['sbin/wifi', '6e9ac85847681d3535dbe69504e0df72'],
  ['lib/libubus.so', '5fc5db6a738503abc015a43bae1a18c6'], ['etc/init.d/network', '46a09f4d85e7505e1e6ab701b649a40f'],
  ['bin/busybox', 'ee6dbc1693e584e16017190a5d4edba1'], ['bin/uclient-fetch', '3fa81be89da2997821dd63887d9b9614'],
].map(([f, m]) => `FILE USB  : /tmp/0/${f}\nFILE Local: /overlay/upper/${f}\nMD5 USB   : ${m}\nMD5 Local : ${m}                    Md5 Ok\n`).join('\n');
