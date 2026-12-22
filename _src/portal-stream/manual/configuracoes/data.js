// Configurações (Account Settings): the parts of the manual, the example data
// shown on the portal (made up) and the state the timeline starts from.

const PARTS = [
  { n: 1, name: () => L('Onde acessar', 'Where'), from: 0, color: '#f472b6' },
  { n: 2, name: () => L('Usuário', 'User'), from: 1, color: '#f2b944' },
  { n: 3, name: () => L('Preferências', 'Preferences'), from: 3, color: '#2dd4bf' },
  { n: 4, name: () => L('Notificações', 'Notifications'), from: 9, color: '#4f8bff' },
  { n: 5, name: () => L('Central de Avisos', 'Notices center'), from: 14, color: '#a78bfa' },
];

// the user and the plant of the examples (made up)
const USER = { first: 'Usuario', last: 'Usuario', username: 'USUARIO.USUARIO', email: 'usuario.usuario@semeq.com' };
USER.fullName = `${USER.first} ${USER.last}`;
const CORP = 'SEMEQ';
const SITES = ['M-PED MOBILE', 'PLANTA DEMO'];          // plants of the corporation
const SITE = `${CORP} - ${SITES[0]}`;
const AREAS = ['ÁREA A', 'ÁREA B', 'ÁREA C'];
const PHONE_DIGITS = '11900000000';                       // typed after choosing Brasil

function INIT_STATE() {
  return {
    cur: { x: 760, y: 470, down: false },
    page: { id: 'home' },
    scroll: 0, hover: null, focus: null, caret: null, typing: false, note: null, marks: [],
    loading: false, urlTyping: null, act: -1,
  };
}

// the page on screen, from the state
function PAGE(s) {
  const p = s.page;
  const fn = { home: pageHome, user: pageUser, preferences: pagePreferences, notifications: pageNotifications, notices: pageNotices }[p.id];
  return fn(p);
}
