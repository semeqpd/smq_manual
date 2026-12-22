// What the manuals written for the OnPremise portal share: the user and the
// site of the examples (made up), the state the timeline starts from, the page
// wrapper, the home page and a few fields. A manual gives PARTS (data.js) and
// PAGES (screens.js): page id -> function(page state).

const USER = { first: 'Usuario', last: 'Usuario', username: 'USUARIO.USUARIO', email: 'usuario.usuario@suaempresa.com.br', admin: true };
USER.fullName = `${USER.first} ${USER.last}`;
const CORP = 'SEMEQ';
const SITE = `${CORP} - M-PED MOBILE`;
const SITE2 = `${CORP} - PLANTA DEMO`;
const HOST = PORTAL_URL.replace('https://', '');

function INIT_STATE() {
  return {
    cur: { x: 760, y: 470, down: false },
    page: { id: 'home' },
    scroll: 0, hover: null, focus: null, caret: null, typing: false, note: null, marks: [],
    loading: false, urlTyping: null, act: -1,
  };
}
function PAGE(s) { const p = s.page; return (p.id === 'home' ? pageHome : PAGES[p.id])(p); }

const page = o => ({
  html: portalPage({ user: USER, module: typeof MODULE === 'undefined' ? null : MODULE, ...o, overlays: (o.overlays || '') + (o.download ? downloadBubble(o.download) : '') }),
  path: o.path, title: o.title, bodyClass: o.modalOpen ? 'modal-open' : '',
});
const pageOf = D => D.s.page;
const crumb = (...items) => `<nav aria-label="breadcrumb"><ol class="breadcrumb breadcrumb-style1">${items.map((t, i) => i < items.length - 1 ? `<li class="breadcrumb-item"><a href="#">${esc(t)}</a></li>` : `<li class="breadcrumb-item active" aria-current="page">${esc(t)}</li>`).join('')}</ol></nav>`;

// common/index.html
function pageHome() {
  const card = (label, icon) => `
    <a href="#" class="col-12 mg-lg-t-0 mg-10 card card-body card-button rounded shadow">
      <div class="d-flex justify-content-between align-content-middle align-items-center pd-x-20">
        <span class="tx-24">${esc(T(label))}</span>
        ${fi(icon)}
      </div>
    </a>`;
  const content = `
<div id="vue-app" class="container">
  <div class="d-sm-flex align-items-center justify-content-between mg-b-20 mg-lg-b-25 mg-xl-b-15">
    <div>${crumb(T('Dashboard'), T('General Indicator'))}
      <h4 class="mg-b-0 tx-spacing--1">${esc(T('Welcome to Dashboard'))}</h4>
    </div>
  </div>
  <div class="row mg-b-20 mg-lg-b-25 mg-xl-b-15">${card('Management', 'briefcase')}${card('PdM Plan', 'link-2')}${card('Devices', 'monitor')}${card('Analyze', 'activity')}${card('Planning', 'file-text')}${card('Results', 'pie-chart')}${card('Analytics', 'bar-chart')}
  </div>
</div>`;
  return page({ content, path: '/', title: 'Semeq', module: null });
}

// the browser's own bubble of a finished download, over the page's top right corner
function downloadBubble(name) {
  return `<div id="sim-download" style="position:fixed;top:8px;right:14px;z-index:400000;width:330px;background:#2b2d31;color:#e8eaed;border:1px solid #4a4d55;border-radius:10px;box-shadow:0 6px 20px rgba(0,0,0,.5);padding:12px 14px;font-size:13px;display:flex;align-items:center;gap:12px"><i class="fa-solid fa-file-arrow-down" style="font-size:20px;color:#8ab4f8"></i><div style="min-width:0"><div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(name)}</div><div style="color:#9aa0a6;font-size:12px">${esc(L('Concluído', 'Done'))}</div></div></div>`;
}
// a download explained while its bubble shows
function* downloaded(D, name, text) {
  const p = pageOf(D);
  p.download = name; D.s.hover = null;
  yield* D.wait(500);
  yield* D.note('#sim-download', L('Arquivo baixado', 'File downloaded'), text, { kind: 'ok', side: 'below', point: false });
  D.unnote();
  p.download = null;
  yield* D.wait(300);
}

// a <select class="form-control">, with the browser's list when open
const formSelect = (id, w, attrs) => nativeSelect(id, w, attrs).replace('class="custom-select"', 'class="form-control"');
const natW = (p, id, options, extra = {}) => ({ options, value: p.v[id] ?? 0, open: p.open === id, hi: p.hi, ...extra });
const field = (cls, id, label, inner, hint = '') => `
<div class="${cls} mb-4 field" id="fd-${id}"><label for="${id}">${esc(label)}</label>${inner}${hint}</div>`;
const textIn = (id, v = '', { type = 'text', ph = '', dis = false } = {}) => `<input id="${id}" class="form-control" type="${type}" autocomplete="off" value="${esc(v)}"${ph ? ` placeholder="${esc(ph)}"` : ''}${dis ? ' disabled' : ''}/>`;
