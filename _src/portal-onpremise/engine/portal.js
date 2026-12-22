// The frame and widgets of the OnPremise portal as HTML strings (the copy of
// ../../portal-stream/engine/portal.js with its own menus), written from the templates
// of the portal: common/templates/base.html (header, aside, footer),
// the markup select2 4 / intl-tel-input 23 / bootstrap 4 build at run time,
// and js/utils/toast.js. Every text goes through T() or TJ().

// the address of the example, the one of the installation manuals
const PORTAL_URL = 'https://onpremise.suaempresa.com.br';

const NAV = [
  { key: 'management', label: 'Management', icon: 'briefcase', path: '/management' },
  { key: 'pdm', label: 'PdM Plan', icon: 'link-2', path: '/implantation' },
  { key: 'devices', label: 'Devices', icon: 'monitor', path: '/monitoring' },
  { key: 'analyze', label: 'Analyze', icon: 'activity', path: '/analyze' },
  { key: 'planning', label: 'Planning', icon: 'file-text', path: '/prescription' },
  { key: 'results', label: 'Results', icon: 'pie-chart', path: '/results' },
  { key: 'analytics', label: 'Analytics', icon: 'bar-chart', path: '/analytics' },
];
// the header labels as the template writes them (T keeps them findable by the build)
const NAV_T = {
  Admin: () => T('Admin'), Management: () => T('Management'), 'PdM Plan': () => T('PdM Plan'), Devices: () => T('Devices'),
  Analyze: () => T('Analyze'), Planning: () => T('Planning'), Results: () => T('Results'), Analytics: () => T('Analytics'),
};

// the submenus of the header (common/menu.py): module -> groups of items; an
// item's id is the name of its page. Every label is a msgid of django.po.
const SUBMENUS = {
  admin: [['SMTP Config', 'fa-envelope', 'admin-smtp-config'], ['Application Logs', 'fa-file-lines', 'admin-application-logs'], ['Migration Logs', 'fa-file-import', 'admin-migration-logs'], ['Gateway Config', 'fa-hard-drive', 'admin-gateway-config'], ['Gateway Access Lists', 'fa-list-check', 'admin-gateway-access-lists'], ['Mobile Config', 'fa-mobile-screen', 'admin-mobile-config'], ['Queue Diagnosis', 'fa-list-ol', 'admin-queue-diagnosis']],
  management: { main: true, groups: [
    ['Registers', 'fa-database', [['Users', 'fa-users', 'management-list-user'], ['Corporation', 'fa-building', 'management-edit-corporation'], ['Sites', 'fa-industry', 'management-list-site'], ['Templates', 'fa-file-invoice', 'management-templates'], ['Bearing', 'fa-bullseye', 'management-bearing']]],
    ['Collection', 'fa-clipboard-list', [['MTE Upload', 'fa-file-upload', 'management-electrical-mte-upload'], ['MTE Download', 'fa-file-download', 'management-electrical-mte-download']]],
    ['Operations', 'fa-gears', [['Devices', 'fa-microchip', 'management-device-list'], ['Gateways', 'fa-hard-drive', 'management-gateway-list']]]] },
  pdm: { groups: [
    ['Tools', 'fa-toolbox', [['Tree', 'fa-folder-tree', 'implantation-create'], ['Asset Label', 'fa-qrcode', 'management-asset-label']]],
    ['Batch Actions', 'fa-layer-group', [['Batch Offline Link', 'fa-link', 'batch-link'], ['Sleep Time', 'fa-moon', 'management-devices']]],
    ['Register', 'fa-clipboard-list', [['Logical Routes', 'fa-route', 'logical-route-list'], ['Report Models', 'fa-receipt', 'management-report-models']]]] },
  devices: { groups: [
    ['Monitoring', 'fa-display', [['Dashboard', 'fa-ranking-star', 'monitoring-dashboard'], ['Details', 'fa-info-circle', 'monitoring-details'], ['Gateway OPC', 'fa-arrow-right-arrow-left', 'monitoring-opc']]]] },
  analyze: { groups: [
    ['Inputs', 'fa-right-to-bracket', [['Treemap', 'fa-sitemap', 'analyze-status']]],
    ['Tools', 'fa-toolbox', [['Prioritization', 'fa-bars', 'pre-prioritization'], ['Analyzer', 'fa-chart-line', 'analyzer'], ['Status Asset', 'fa-hourglass-half', 'management-batch-status-asset'], ['Reports', 'fa-file-circle-check', 'report-pending'], ['Assignment', 'fa-list-check', 'assignment']]]] },
  planning: { groups: [
    ['Inputs', 'fa-right-to-bracket', [['Treemap', 'fa-sitemap', 'report-treemap'], ['Panoramic', 'fa-panorama', 'report-panoramic']]],
    ['Tools', 'fa-toolbox', [['Prioritization', 'fa-bars', 'report-priorization'], ['Technical Questions', 'fa-bars', 'technical-opinion-prioritization'], ['General Report', 'fa-chart-simple', 'rgp'], ['DR History', 'fa-file-circle-check', 'dr-history']]]] },
  results: { groups: [
    ['Outputs', 'fa-right-from-bracket', [['Summary', 'fa-list', 'results-summary'], ['ICM', 'fa-chart-simple', 'results-icm']]],
    ['Tools', 'fa-toolbox', [['Recurrences', 'fa-clipboard-check', 'results-recurrence']]]] },
  analytics: { groups: [
    ['Outputs', 'fa-right-from-bracket', [['Collected vs. Analyzed', 'fa-sharp-duotone fa-solid fa-chart-pie', 'analytics-collected-analyzed'], ['MTE Junction Box', 'fa-sharp-duotone fa-solid fa-bolt-lightning', 'analytics-mte-junction-box']]]] },
};

// common/navbar-submenu.html; page: the page open (its item is marked)
function navSubmenu(key, page) {
  const m = SUBMENUS[key];
  if (!m) return '';
  const acc = id => (id === page ? ' submodule-accent submodule-accent-bg' : '');
  let ul = '';
  if (Array.isArray(m)) {
    ul = m.map(([label, icon, id]) => `
        <li class="nav-sub-item">
            <a href="#" id="sub-${id}" class="nav-sub-link tx-13 tx-medium rounded px-lg-3 pd-y-8${acc(id)}">
                <i class="fa-solid ${icon} fa-fw mr-2"></i>
                <span>${esc(T(label))}</span>
            </a>
        </li>`).join('');
  } else {
    if (m.main) ul += `
        <li class="nav-sub-item">
            <a href="#" id="sub-${key}-overview" class="nav-sub-link tx-13 tx-medium rounded px-lg-3 pd-y-8">
                <i class="fa-solid fa-table-cells-large fa-fw mr-2"></i>
                <span>${esc(T('Overview'))}</span>
            </a>
        </li>
        <li class="dropdown-divider my-1"></li>`;
    ul += m.groups.map(([label, icon, items], g) => `
        <li class="nav-sub-item dropright mr-lg-n2 pr-lg-2" id="subg-${key}-${g}">
            <span class="nav-sub-link tx-13 tx-medium rounded px-lg-3 pd-y-8" tabindex="0" role="button" aria-haspopup="true">
                <i class="fa-solid ${icon} fa-fw mr-2"></i>
                <span>${esc(T(label))}</span>
                <i class="fa-solid fa-chevron-right tx-10 ml-auto pl-3 d-none d-lg-inline"></i>
            </span>
            <div class="dropdown-menu rounded-lg shadow float-none m-0">${items.map(([l, ic, id]) => `
                <a href="#" id="sub-${id}" class="dropdown-item d-flex align-items-center tx-14 pd-y-8${id === page ? ' active' : ''}">
                    <i class="fa-solid ${ic} fa-fw mr-2"></i>${esc(T(l))}
                </a>`).join('')}
            </div>
        </li>`).join('');
  }
  return `
<div class="navbar-menu-sub border rounded-lg shadow p-lg-2">
    <ul>${ul}
    </ul>
</div>`;
}

// the state of the appliance license (base.html + js/common/licenseStatus.js): only administrators see it
function licenseKey() {
  return `
            <div class="opts-user-container mg-l-20" id="license-header-status">
                <button type="button" class="btn btn-link pd-0 tx-18 d-flex align-items-center" id="license-header-button">
                    <i class="fa-solid fa-key tx-primary" id="license-header-icon"></i>
                </button>
                <div class="opts-user-content rounded-lg shadow wd-250" id="license-header-tooltip" role="tooltip">
                    <div class="px-3 py-2">
                        <strong class="d-block text-white tx-13 tx-semibold" id="license-header-title">${esc(T('License active'))}</strong>
                        <span class="d-block tx-12 tx-color-03" id="license-header-message">${esc(T('The appliance license is up to date.'))}</span>
                        <p class="tx-12 tx-color-03 mg-t-10 mg-b-0" id="license-header-period">
                            ${esc(T('Active until'))}: <time id="license-header-until">${esc(L('1 de dez. de 2027, 21:00', 'Dec 1, 2027, 9:00 PM'))}</time>
                        </p>
                    </div>
                </div>
            </div>`;
}

function portalHeader(o) {
  const active = k => (o.module === k ? ' active ' : ' ');
  const items = [];
  if (o.user.admin) items.push({ key: 'admin', label: 'Admin', icon: 'user' });
  items.push(...NAV);
  const li = items.map(n => `
                    <li class="nav-item position-relative has-submenu${active(n.key)}" data-nav="${n.key}" id="nav-${n.key}">
                        <a href="#" class="nav-link font-weight-bold d-lg-flex align-items-lg-center">
                            ${fi(n.icon)}
                            ${esc(NAV_T[n.label]())}
                            <i class="fa-solid fa-chevron-down tx-10 ml-2 d-none d-lg-inline"></i>
                        </a>${navSubmenu(n.key, o.page)}
                    </li>`).join('');
  const u = o.user;
  return `
    <header class="navbar navbar-header navbar-header-fixed">
        <a href="#" id="mainMenuOpen" class="burger-menu">${fi('menu')}</a>
        <a href="#" class="navbar-brand">
            <img src="${IMG.logo}" class="img-logo-semeq" alt="logo-semeq">
        </a>
        <div id="navbarMenu" class="navbar-menu-wrapper">
            <div class="navbar-menu-header">
                <img src="${IMG.logo}" class="img-logo-semeq" alt="logo-semeq">
                <a id="mainMenuClose" href="#">${fi('x')}</a>
            </div>
            <ul class="nav navbar-menu text-nowrap">
                <li class="nav-label pd-l-20 pd-lg-l-25 d-lg-none">${esc(T('Main Navigation'))}</li>${li}
            </ul>
        </div>
        <div class="navbar-right">${o.navRight || ''}
            <div class="mg-l-20">
                <a href="#" class="notification-bell pos-relative d-flex align-items-center" title="${esc(T('Notifications'))}">
                    <i class="fa-regular fa-bell"></i>
                    <span id="notification-dot" class="pos-absolute wd-10 ht-10 rounded-circle d-none"></span>
                </a>
            </div>
${u.admin ? licenseKey() : ''}
            <div class="opts-user-container mg-l-20" id="opts-user">
                <label for="opts-user-input" class="opts-user pointer" aria-label="${esc(u.fullName)}">
                    <div class="circle-user"></div>
                    <i class="fa-regular fa-circle-user"></i>
                </label>
                <div class="opts-user-content rounded-lg shadow">
                    <input type="checkbox" id="opts-user-input" class="d-none" autocomplete="off"/>
                    <div class="px-3 py-2">
                        <div class="text-white tx-13 tx-semibold">${esc(u.fullName)}</div>
                        <div class="tx-11 tx-color-03">${esc(u.username)}</div>
                    </div>
                    <div class="dropdown-divider my-1"></div>
                    <a href="#" id="menu-account-settings" class="d-flex align-items-center rounded px-3 py-2 tx-13">
                        <i class="fa-solid fa-gear fa-fw mr-2"></i>
                        <span>${esc(T('Account Settings'))}</span>
                    </a>
                    <a id="logout-trigger" href="#" class="d-flex align-items-center rounded px-3 py-2 tx-13">
                        <i class="fa-solid fa-right-from-bracket fa-fw mr-2"></i>
                        <span>${esc(T('Logout'))}</span>
                    </a>
                </div>
            </div>
        </div>
    </header>`;
}

function portalAside(o) {
  const item = (k, icon, label) => `
                <li class="nav-item nav-menu-left${o.module === k ? ' active' : ''}">
                    <a href="#" class="nav-link">
                        ${fi(icon)}
                        <span>${esc(label)}</span>
                    </a>
                </li>`;
  return `
    <aside class="aside aside-fixed${o.asideMin ? ' minimize' : ''}">
        <div class="aside-header">
            <a href="#" class="aside-menu-link">${fi('menu')}${fi('x')}</a>
            <a href="#" class="aside-logo">
                <img src="${IMG.logo}" class="img-logo-semeq" alt="logo-semeq">
            </a>
        </div>
        <div class="aside-body ps">
            <ul class="nav nav-aside container-aside-macro-dropdown">
                <li class="nav-label nav-menu-left mg-t-25-f">${esc(T('Menu'))}</li>${item('admin', 'user', T('Admin'))}${item('management', 'briefcase', T('Management'))}${item('pdm', 'link-2', T('PdM Plan'))}${item('devices', 'monitor', T('Devices'))}${item('analyze', 'activity', T('Analyze'))}${item('planning', 'file-text', T('Planning'))}${item('results', 'pie-chart', T('Results'))}${item('analytics', 'bar-chart', T('Analytics'))}
                ${o.asideApp || ''}
            </ul>
            ${o.asideLeft || ''}
        </div>
    </aside>`;
}

function portalFooter() {
  return `
    <footer class="footer mg-t-auto">
        <div>
            <span>${esc(T('Copyright'))} &copy; ${esc(T('by Semeq'))}</span>
            <span> - ${esc(T('All Rights Reserved'))}</span>
        </div>
        <div>
            <nav class="nav">
                <a href="#" class="nav-link" id="dark">${esc(T('Dark'))}</a>
                <a href="#" class="nav-link" id="light">${esc(T('Light'))}</a>
            </nav>
        </div>
    </footer>`;
}

// the whole page: o = { module, user, asideLeft, content, overlays, submenus }
function portalPage(o) {
  return `${portalHeader(o)}${portalAside(o)}
    <div class="content content-fixed pd-10">
        <div class="container pd-x-0 pd-lg-x-10 pd-xl-x-0">${o.content}
        </div>
    </div>${portalFooter()}${o.overlays || ''}`;
}

// --- widgets ----------------------------------------------------------------------------------

// a <select class="custom-select"> with its value; w.open draws the browser's
// own list under it (it is not part of the page: SCREEN places it)
function nativeSelect(id, w, attrs = '') {
  const opts = w.options.map((t, k) => `<option value="${k}"${k === w.value ? ' selected' : ''}>${esc(t)}</option>`).join('');
  let h = `<select id="${id}" class="custom-select" autocomplete="off"${w.disabled ? ' disabled' : ''}${attrs}>${opts}</select>`;
  if (w.open) {
    h += `<div class="sim-native-list" data-anchor="#${id}">${w.options.map((t, k) =>
      `<div class="${k === (w.hi ?? w.value) ? 'hi' : ''}" data-k="${k}">${esc(t)}</div>`).join('')}</div>`;
  }
  return h;
}

// select2, as it renders a <select> (single or multiple). w = { options:
// [{t, v, sel, dis}], placeholder, disabled, open, hi (index highlighted in the
// open list), search (text typed in the open list), focus }
function select2(id, w, { multiple = false, cls = 'w-100', dropdownIn = 'body' } = {}) {
  const selected = w.options.filter(o => o.sel);
  const opts = (multiple ? '' : '<option></option>') + w.options.map(o =>
    `<option value="${esc(o.v ?? o.t)}"${o.sel ? ' selected' : ''}${o.dis ? ' disabled' : ''}>${esc(o.t)}</option>`).join('');
  const state = ['select2', 'select2-container', 'select2-container--default'];
  if (w.open) state.push('select2-container--below', 'select2-container--open');
  if (w.open || w.focus) state.push('select2-container--focus');
  if (w.disabled) state.push('select2-container--disabled');
  let sel;
  if (multiple) {
    const chips = selected.map(o => `<li class="select2-selection__choice" title="${esc(o.t)}"><span class="select2-selection__choice__remove" role="presentation">×</span>${esc(o.t)}</li>`).join('');
    const ph = !selected.length && w.placeholder ? esc(w.placeholder) : '';
    const typed = w.search ? esc(w.search) : '';
    const fieldW = !selected.length && !typed ? '100%' : `${Math.max(0.75, (w.search || '').length * 0.75 + 0.75)}em`;
    sel = `<span class="select2-selection select2-selection--multiple" role="combobox" aria-haspopup="true" aria-expanded="${!!w.open}" tabindex="-1"><ul class="select2-selection__rendered">${chips}<li class="select2-search select2-search--inline"><input class="select2-search__field" type="search" tabindex="0" autocomplete="off" role="textbox" placeholder="${ph}" value="${typed}" style="width: ${fieldW};"${w.disabled ? ' disabled' : ''}></li></ul></span>`;
  } else {
    const s = selected[0];
    const inner = s ? `<span class="select2-selection__rendered" title="${esc(s.t)}">${esc(s.t)}</span>` : `<span class="select2-selection__rendered"><span class="select2-selection__placeholder">${esc(w.placeholder || '')}</span></span>`;
    sel = `<span class="select2-selection select2-selection--single" role="combobox" aria-haspopup="true" aria-expanded="${!!w.open}" tabindex="0">${inner}<span class="select2-selection__arrow" role="presentation"><b role="presentation"></b></span></span>`;
  }
  let h = `<select id="${id}" class="${cls} select2-hidden-accessible"${multiple ? ' multiple' : ''}${w.disabled ? ' disabled' : ''} tabindex="-1" aria-hidden="true">${opts}</select><span class="${state.join(' ')}" dir="ltr" style="width: 100%;" data-s2="${id}"><span class="selection">${sel}</span><span class="dropdown-wrapper" aria-hidden="true"></span></span>`;
  if (w.open) {
    const q = (w.search || '').toLowerCase();
    const shown = w.options.map((o, k) => ({ ...o, k })).filter(o => !q || o.t.toLowerCase().includes(q));
    const lis = shown.length ? shown.map(o => {
      const c = ['select2-results__option'];
      if (o.k === w.hi) c.push('select2-results__option--highlighted');
      return `<li class="${c.join(' ')}" role="treeitem" aria-selected="${!!o.sel}"${o.dis ? ' aria-disabled="true"' : ''} data-k="${o.k}">${esc(o.t)}</li>`;
    }).join('') : `<li role="alert" aria-live="assertive" class="select2-results__option select2-results__message">${'No results found'}</li>`;
    const search = multiple ? '' : '<span class="select2-search select2-search--dropdown"><input class="select2-search__field" type="search" tabindex="0" autocomplete="off" role="searchbox"></span>';
    h += `<span class="select2-container select2-container--default select2-container--open" data-anchor="[data-s2='${id}']" data-in="${dropdownIn}"><span class="select2-dropdown select2-dropdown--below" dir="ltr">${search}<span class="select2-results"><ul class="select2-results__options" role="tree"${multiple ? ' aria-multiselectable="true"' : ''}>${lis}</ul></span></span></span>`;
  }
  return h;
}

// bootstrap 4 modal, open (no fade in the simulation)
function modal(id, { title, body, footer, size = 'modal-lg', extra = 'effect-slide-in-right' }) {
  return `
<div class="modal fade ${extra} show" id="${id}" tabindex="-1" role="dialog" aria-modal="true" style="display: block; padding-right: 0px;">
    <div class="modal-dialog modal-dialog-centered ${size}" role="document">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title">${title}</h5>
                <button type="button" class="close" data-dismiss="modal" aria-label="Close"><span aria-hidden="true">&times;</span></button>
            </div>
            <div class="modal-body">${body}</div>
            <div class="modal-footer">${footer}</div>
        </div>
    </div>
</div><div class="modal-backdrop fade show"></div>`;
}

// js/utils/toast.js, shown
function toast(title, msg, bg = 'bg-warning') {
  return `
    <div class="position-fixed p-3 universal-toast">
     <div id="live-toast" class="toast show text-white d-flex ${bg}" role="alert">
        <div class='toast-icon d-flex align-items-center tx-20 p-2'><i class="fa-solid fa-triangle-exclamation"></i></div>
        <div class='toast-content'>
            <div class="toast-header ${bg}">
                <h6 class="tx-14 mg-b-0 mg-r-auto text-white font-weight-bold">${esc(title)}</h6>
                <button type="button" class="ml-2 mb-1 close" aria-label="Close"><span aria-hidden="true" class="text-white">&times;</span></button>
            </div>
            <div class="toast-body">${esc(msg)}</div>
        </div>
     </div>
    </div>`;
}

// js/utils/choice.js: the confirmation the portal asks (OK / Cancel); msg is HTML
function choiceModal(msg) {
  return `
		<div id="live-choice" class="modal fade show" tabindex="-1" style="display: block;">
		 <div class="modal-dialog modal-dialog-centered modal-sm">
		   <div class="modal-content">
		     <div class="modal-body">
		       <p>${msg}</p>
               <div class="d-flex justify-content-end">
                 <button type="button" id="choice-no"  class="btn btn-secondary ht-36 mg-r-5">${esc(TJ('Cancel'))}</button>
                 <button type="button" id="choice-yes" class="btn btn-primary ht-36">${esc(TJ('OK'))}</button>
               </div>
		    </div>
		    </div>
		  </div>
		</div><div class="modal-backdrop fade show container-live-choice" style="z-index: 299999;"></div>`;
}

function breadcrumb(items) {
  return `
  <div class="d-sm-flex align-items-center justify-content-between mg-b-20 mg-lg-b-25 mg-xl-b-15">
    <div>
      <nav aria-label="breadcrumb">
        <ol class="breadcrumb breadcrumb-style1 mg-b-10">
          ${items.map((t, k) => k < items.length - 1 ? `<li class="breadcrumb-item"><a href="#">${esc(t)}</a></li>` : `<li class="breadcrumb-item active" aria-current="page">${esc(t)}</li>`).join('\n          ')}
        </ol>
      </nav>
    </div>
  </div>`;
}

// the side menu of a module (aside_app of <module>-base.html): its groups are
// those of the header's submenu. A page opened from the header (?aside=active)
// shows only the group of its own item.
// the side menu of each module, as its base template writes it
// (monitoring-base.html, impl-base.html, analyze-base.html): label, then
// [legend, [[label, icon, page id]]]. Its group names are not the header's.
const ASIDES = {
  admin: ['Admin', [
    ['Configuration', [['SMTP', 'fa-envelope fa-fw', 'admin-smtp-config'], ['Mobile QRCode', 'fa-qrcode fa-fw', 'admin-mobile-config']]],
    ['Gateway', [['Provisioning', 'fa-tower-broadcast fa-fw', 'admin-gateway-config'], ['Whitelist & Blacklist', 'fa-wifi fa-fw', 'admin-gateway-access-lists']]],
    ['Audit', [['Application Logs', 'fa-file-zipper fa-fw', 'admin-application-logs'], ['Migration Logs', 'fa-file-zipper fa-fw', 'admin-migration-logs'], ['Queue Diagnosis', 'fa-chart-bar fa-fw', 'admin-queue-diagnosis']]]]],
  management: ['Management', [
    ['Registers', [['Users', 'fa-users fa-fw', 'management-list-user'], ['Corporation', 'fa-building fa-fw', 'management-edit-corporation'], ['Sites', 'fa-industry fa-fw', 'management-list-site'], ['Templates', 'fa-file-invoice fa-fw', 'management-templates'], ['Bearing', 'fa-bullseye', 'management-bearing']]],
    ['Collection', [['MTE Upload', 'fa-file-upload', 'management-electrical-mte-upload'], ['MTE Download', 'fa-file-download', 'management-electrical-mte-download']]],
    ['Operations', [['Devices', 'fa-pager', 'management-device-list'], ['Gateways', 'fa-hard-drive', 'management-gateway-list']]]]],
  devices: ['Monitoring', [['Inputs', [['Dashboard', 'fa-ranking-star', 'monitoring-dashboard'], ['Details', 'fa-info-circle', 'monitoring-details'], ['Gateway OPC', 'fa-arrow-right-arrow-left', 'monitoring-opc']]]]],
  pdm: ['Pdm Plan', [
    ['Tools', [['Tree', 'fa-folder-tree fa-fw', 'implantation-create'], ['Asset Label', 'fa-qrcode fa-fw', 'management-asset-label']]],
    ['Batch Actions', [['Batch Offline Link', 'fa-link fa-fw', 'batch-link'], ['Sleep Time', 'fa-moon fa-fw', 'management-devices']]],
    ['Register', [['Logical Routes', 'fa-route fa-fw', 'logical-route-list'], ['Report Models', 'fa-receipt fa-fw', 'management-report-models']]]]],
  analyze: ['Analyze', [
    ['Inputs', [['Treemap', 'fa-sitemap fa-fw', 'analyze-status']]],
    ['Tools', [['Prioritization', 'fa-bars fa-fw', 'pre-prioritization'], ['Analyzer', 'fa-chart-line fa-fw', 'analyzer'], ['Status Asset', 'fa-hourglass-half fa-fw', 'management-batch-status-asset'], ['Reports', 'fa-file-circle-check fa-fw', 'report-pending'], ['Assignment', 'fa-list-check fa-fw', 'assignment']]],
    ['Outputs', [['Results', 'fa-chart-pie fa-fw', 'results-reports']]]]],
  planning: ['Report', [
    ['Inputs', [['Treemap', 'fa-sitemap fa-fw', 'report-treemap'], ['Panoramic', 'fa-panorama fa-fw', 'report-panoramic']]],
    ['Tools', [['Prioritization', 'fa-bars fa-fw', 'report-priorization'], ['Technical Questions', 'fa-bars fa-fw', 'technical-opinion-prioritization'], ['General Report', 'fa-chart-simple fa-fw', 'rgp'], ['DR History', 'fa-file-circle-check', 'dr-history']]]]],
  results: ['Results', [
    ['Outputs', [['Summary', 'fa-list fa-fw', 'results-summary'], ['ICM', 'fa-chart-simple', 'results-icm']]],
    ['Tools', [['Recurrences', 'fa-clipboard-check fa-fw', 'results-recurrence']]]]],
  analytics: ['Analytics', [
    ['Outputs', [['Collected vs. Analyzed', 'fa-sharp-duotone fa-solid fa-chart-pie', 'analytics-collected-analyzed'], ['MTE Junction Box', 'fa-sharp-duotone fa-solid fa-bolt-lightning', 'analytics-mte-junction-box']]]]],
};

// the side menu of module key, page open. A page opened from the header's
// submenu has ?aside=active (only the group of the page shows); one opened by
// the module's own name in the header has ?aside=full (every group).
// o: { onlyActive, closed (the Menu folded), extra: [[group, item]] added }
function appAside(title, key, page, { onlyActive = true, closed = false, extra = null } = {}) {
  const [label, groups0] = ASIDES[key];
  const groups = groups0.map(([g, items]) => [g, [...items, ...(extra || []).filter(e => e[0] === g).map(e => e[1])]]);
  return `
<li class="nav-label nav-menu-left mg-t-25-f">${esc(T(label))}</li>
<label for="aside-menu-control" id="aside-menu-toggle" class="pointer d-flex justify-content-between align-items-center aside-macro-dropdown">
    <span>${esc(T('Menu'))}</span>
    <i class="fa-solid fa-chevron-up aside-arrow" data-side="up"></i>
    <i class="fa-solid fa-chevron-down aside-arrow" data-side="down"></i>
    <i class="fa-solid fa-list-ul aside-minimize-icon"></i>
</label>
<div class="aside-list${onlyActive ? ' aside-only-active' : ''} mt-3 mb-3 content-aside-macro-dropdown">
    <input id="aside-menu-control" type="checkbox" class="d-none aside-macro-dropdown-input" autocomplete="off"${closed ? '' : ' checked'} />${groups.map(([g, items]) => `
    <fieldset class="fieldset-left p-3 mb-3" id="aside-group-${g.toLowerCase().replace(/ /g, '-')}">
        <legend class="text-sm-left pl-2 pr-2 font-weight-bold m-0">${esc(T(g))}</legend>
        <ul class="p-0 mt-n2">${items.map(([l, ic, id]) => `
            <li class="nav-item${id === page ? ' active' : ''}" id="aside-${id}">
                <a href="#" class="nav-link">
                    <div class="pr-2">
                        <i class="fa-solid ${ic}"></i>
                    </div>
                    <span>${esc(T(l))}</span>
                </a>
            </li>`).join('')}
        </ul>
    </fieldset>`).join('')}
</div>`;
}

// the ?aside= of a page and whether its side menu shows only the active group
// (a link of the side menu itself has no ?aside=: every group shows too)
const asideQ = p => (p.asideFull ? '?aside=full' : p.asideNone ? '' : '?aside=active');
const asideOpts = p => ({ onlyActive: !p.asideFull && !p.asideNone, closed: !!p.menuClosed });

// click the name of a module in the header: its default page opens, with
// every group of the side menu (?aside=full)
function* moduleHome(D, module, id, props = {}) {
  yield* D.click(`#nav-${module} > .nav-link`, { ax: 0.4 });
  yield* open(D, id, { asideFull: true, ...props });
}

// the Filters block of the aside (aside-left.html of a module); inner: its fields
function asideFilters(inner = '') {
  return `
<div class="container-aside-macro-dropdown container-aside-filters">
  <label for="aside-filters-control" class="pointer d-flex justify-content-between align-items-center aside-macro-dropdown">
    <span>${esc(T('Filters'))}</span>
    <i class="fa-solid fa-chevron-up aside-arrow" data-side="up"></i>
    <i class="fa-solid fa-chevron-down aside-arrow" data-side="down"></i>
    <i class="fa-solid fa-filter aside-minimize-icon"></i>
  </label>
  <ul class="nav nav-aside mg-b-20 mb-3 content-aside-macro-dropdown">
    <input id="aside-filters-control" type="checkbox" class="d-none aside-macro-dropdown-input" autocomplete="off" checked />${inner}
  </ul>
</div>`;
}

// DataTables (bootstrap 4 style) as it draws a table, with the texts of
// libs/datatables/languages/<lang>.json. cols: [{ t, cls }], rows: [[html]]
// (cells are HTML); o: { search (typed), id, dom: 'frtip' parts, cls }
const DT_LANG = {
  pt: { search: 'Pesquisar', info: 'Mostrando de _START_ até _END_ de _TOTAL_ registros', infoEmpty: 'Mostrando 0 até 0 de 0 registro(s)', zero: 'Nenhum registro encontrado', prev: 'Anterior', next: 'Próximo' },
  en: { search: 'Search:', info: 'Showing _START_ to _END_ of _TOTAL_ entries', infoEmpty: 'Showing 0 to 0 of 0 entries', zero: 'No matching records found', prev: 'Previous', next: 'Next' },
};
function dtTable(id, cols, rows, o = {}) {
  const t = DT_LANG[LANG], dom = o.dom ?? 'frtip';
  const head = cols.map(c => `<th class="${c.cls || 'text-center'} sorting${c.sort === false ? '_disabled' : ''}">${esc(c.t)}</th>`).join('');
  const body = rows.length
    ? rows.map((r, i) => `<tr class="${i % 2 ? 'even' : 'odd'}" data-row="${i}">${r.map((c, k) => `<td class="${cols[k]?.cls || 'text-center'}">${c}</td>`).join('')}</tr>`).join('')
    : `<tr class="odd"><td valign="top" colspan="${cols.length}" class="dataTables_empty">${esc(t.zero)}</td></tr>`;
  const info = rows.length ? t.info.replace('_START_', 1).replace('_END_', rows.length).replace('_TOTAL_', o.total ?? rows.length) : t.infoEmpty;
  const f = dom.includes('f') ? `<div class="row"><div class="col-sm-12 col-md-6"></div><div class="col-sm-12 col-md-6"><div id="${id}_filter" class="dataTables_filter"><label>${esc(t.search)}<input type="search" class="form-control form-control-sm" placeholder="" value="${esc(o.search || '')}"></label></div></div></div>` : '';
  const ip = dom.includes('i') ? `<div class="row"><div class="col-sm-12 col-md-5"><div class="dataTables_info" role="status">${esc(info)}</div></div><div class="col-sm-12 col-md-7"><div class="dataTables_paginate paging_simple_numbers"><ul class="pagination"><li class="paginate_button page-item previous disabled"><a href="#" class="page-link">${esc(t.prev)}</a></li><li class="paginate_button page-item active"><a href="#" class="page-link">1</a></li><li class="paginate_button page-item next disabled"><a href="#" class="page-link">${esc(t.next)}</a></li></ul></div></div></div>` : '';
  return `<div id="${id}_wrapper" class="dataTables_wrapper dt-bootstrap4 no-footer">${f}<div class="row"><div class="col-sm-12"><table id="${id}" class="${o.cls || 'table table-bordered table-sm table-hover tx-12'} dataTable no-footer" role="grid"><thead><tr role="row">${head}</tr></thead><tbody>${body}</tbody></table></div></div>${ip}</div>`;
}
