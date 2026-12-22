// The values of the example, in one place: the gateway (already on the current
// build), the address of its page on its own Wi-Fi, the portal and the Wi-Fi
// of the site. All synthetic. The password of the gateway's Wi-Fi is never
// written here: on screen it is typed masked.

const GW_ID = '08923';                              // printed on the label of the gateway
const GW_HOST = `SMQGW${GW_ID}`;                    // Wi-Fi name of the gateway
const AP_IP = '192.168.12.10';                      // gateway on its own Wi-Fi
const AP_PASS_LEN = 13;                             // only how many dots the masked field shows
const SITE_DOMAIN = 'onpremise.suaempresa.com.br';
const SITE_NET = 'REDE-PLANTA';                    // the network of the plant where the gateway is
const CFG_FILE = 'config-v1.tar';
const CFG = { plant: '1', network: SITE_NET, type: 'primary', dns: SITE_DOMAIN };

// no terminal in this manual: nothing in the text gets a line of its own
const CMD = {};
