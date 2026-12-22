// The pages of Account Settings, from portal_stream (main):
//   common/templates/common/index.html                      (home)
//   common/templates/common/account_settings/aside-left.html
//   .../user.html, preferences.html (+ implantation/modal-sites-to-exclude.html),
//   .../notifications.html + modal.html, notices_center*.html
// and what their scripts do (js/account/...). p is the page state.

const page = (o) => ({
  html: portalPage({ user: { ...USER, admin: false }, ...o }),
  path: o.path, title: o.title, bodyClass: o.modalOpen ? 'modal-open' : '',
});

// --- home --------------------------------------------------------------------------------------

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
    <div>
      <nav aria-label="breadcrumb">
        <ol class="breadcrumb breadcrumb-style1 mg-b-10">
          <li class="breadcrumb-item"><a href="#">${esc(T('Dashboard'))}</a></li>
          <li class="breadcrumb-item active" aria-current="page">${esc(T('General Indicator'))}</li>
        </ol>
      </nav>
      <h4 class="mg-b-0 tx-spacing--1">${esc(T('Welcome to Dashboard'))}</h4>
    </div>
  </div>
  <div class="row mg-b-20 mg-lg-b-25 mg-xl-b-15">${card('Management', 'briefcase')}${card('PdM Plan', 'link-2')}${card('Devices', 'monitor')}${card('Analyze', 'activity')}${card('Planning', 'file-text')}${card('Results', 'pie-chart')}${card('Analytics', 'bar-chart')}
  </div>
</div>`;
  return page({ content, path: '/', title: 'Semeq' });
}

// --- the menu of Account Settings ------------------------------------------------------------

function settingsAside(active) {
  const item = (key, icon, label) => `
              <li class="nav-item${active === key ? ' active' : ''}" id="aside-${key}">
                  <a href="#" class="nav-link">
                      <div class="pr-2">
                          <i class="fa-solid ${icon} fa-fw"></i>
                      </div>
                      <span>${esc(T(label))}</span>
                  </a>
              </li>`;
  return `
<li class="nav-label nav-menu-left mg-t-25-f">${esc(T('Report'))}</li>
<div class="container-aside-macro-dropdown nav-aside">
  <label for="aside-menu-control" class="pointer d-flex justify-content-between align-items-center aside-macro-dropdown">
    <span>${esc(T('Menu'))}</span>
    <i class="fa-solid fa-chevron-up aside-arrow" data-side="up"></i>
    <i class="fa-solid fa-chevron-down aside-arrow" data-side="down"></i>
    <i class="fa-solid fa-list-ul aside-minimize-icon"></i>
  </label>
  <div class="aside-list mt-3 mb-3 content-aside-macro-dropdown">
      <input id="aside-menu-control" type="checkbox" class="d-none aside-macro-dropdown-input" autocomplete="off" checked />
      <fieldset class="fieldset-left p-3 mb-3">
          <ul class="p-0 mg-0">${item('user', 'fa-user', 'User')}${item('preferences', 'fa-sliders', 'Preferences')}${item('notifications', 'fa-envelope', 'Notifications')}${item('notices', 'fa-bell', 'Notices center')}
          </ul>
      </fieldset>
  </div>
</div>`;
}

// --- User ----------------------------------------------------------------------------------------

const COUNTRY_LIST = {
  pt: [['af', 'Afeganistão', '93'], ['za', 'África do Sul', '27'], ['al', 'Albânia', '355'], ['de', 'Alemanha', '49'], ['ad', 'Andorra', '376'], ['ao', 'Angola', '244'], ['ai', 'Anguila', '1'], ['ag', 'Antígua e Barbuda', '1'], ['sa', 'Arábia Saudita', '966'], ['dz', 'Argélia', '213'], ['ar', 'Argentina', '54']],
  en: [['af', 'Afghanistan', '93'], ['al', 'Albania', '355'], ['dz', 'Algeria', '213'], ['as', 'American Samoa', '1'], ['ad', 'Andorra', '376'], ['ao', 'Angola', '244'], ['ai', 'Anguilla', '1'], ['ag', 'Antigua & Barbuda', '1'], ['ar', 'Argentina', '54'], ['am', 'Armenia', '374'], ['aw', 'Aruba', '297']],
};
const COUNTRY = { us: { pt: 'Estados Unidos', en: 'United States', dial: '1', ph: '(201) 555-0123' }, br: { pt: 'Brasil', en: 'Brazil', dial: '55', ph: '(11) 96123-4567' } };
const ITI = { pt: { search: 'Procurar' }, en: { search: 'Search' } };

// as intl-tel-input formats a Brazilian mobile number while it is typed
function formatBR(d) {
  if (!d) return '';
  if (d.length <= 2) return `(${d}`;
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7, 11)}`;
}

function pageUser(p) {
  const c = COUNTRY[p.country];
  const ph = p.country === 'br' ? formatBR(p.digits) : p.digits;
  let dropdown = '';
  if (p.itiOpen) {
    const q = (p.itiSearch || '').toLowerCase();
    const list = q ? [['br', COUNTRY.br[LANG], '55']].filter(x => x[1].toLowerCase().startsWith(q)) : COUNTRY_LIST[LANG];
    dropdown = `<div class="iti iti--container iti--inline-dropdown" data-anchor="#iti-anchor"><div id="iti-0__dropdown-content" class="iti__dropdown-content" style="width: 239px;"><input type="text" class="iti__search-input" placeholder="${ITI[LANG].search}" value="${esc(p.itiSearch || '')}" autocomplete="off"><ul class="iti__country-list" role="listbox">${list.map(([k, n, d], i) =>
      `<li class="iti__country iti__standard${i === (p.itiHi ?? 0) ? ' iti__highlight' : ''}" role="option" data-country-code="${k}" id="iti-${k}"><div class="iti__flag-box"><div class="iti__flag iti__${k}"></div></div><span class="iti__country-name">${esc(n)}</span><span class="iti__dial-code">+${d}</span></li>`).join('')}</ul></div></div>`;
  }
  const content = `
<div id="vue-app">${breadcrumb(['Portal Semeq', T('User')])}
  <div class="form-group col-md-4">
    <h4>${esc(T('User'))}</h4>
    <form id="form-user-settings">
      <div class="form-group">
        <div class="row">
          <div class="col-6">
            <div><label for="id_first_name" class="mt-3">${esc(T('First Name'))}*</label></div>
            <div><input id="id_first_name" name="first_name" type="text" maxlength="150" class="form-control" autocomplete="off" value="${esc(p.first)}"/></div>
          </div>
          <div class="col-6">
            <div><label for="id_last_name" class="mt-3">${esc(T('Last Name'))}*</label></div>
            <div><input id="id_last_name" name="last_name" type="text" maxlength="150" class="form-control" autocomplete="off" value="${esc(p.last)}"/></div>
          </div>
        </div>
        <div class="row">
          <div class="col-md-7">
            <div><label for="email" class="mt-3">${esc(T('Email'))}*</label></div>
            <div><input id="email" name="email" type="email" maxlength="254" class="form-control" autocomplete="off" value="${esc(p.email)}"/></div>
          </div>
          <div class="col-md-5">
            <div><label for="id_phone" class="mt-3">${esc(T('Phone'))}*</label></div>
            <div id="iti-anchor"><div class="iti iti--allow-dropdown iti--show-flags ht-base iti--inline-dropdown"><div class="iti__country-container"><button type="button" class="iti__selected-country" aria-expanded="${!!p.itiOpen}" title="${esc(c[LANG])}: +${c.dial}"><div class="iti__selected-country-primary"><div class="iti__flag iti__${p.country}"></div><div class="iti__arrow${p.itiOpen ? ' iti__arrow--up' : ''}" aria-hidden="true"></div></div></button></div><input id="id_phone" name="phone" type="tel" maxlength="25" class="form-control iti__tel-input" autocomplete="off" placeholder="${c.ph}" value="${esc(ph)}" style="padding-left: 52px;"></div></div>
          </div>
        </div>
      </div>
      <button id="save-user-settings" type="submit" class="btn btn-success">${esc(T('Save Changes'))}</button>
    </form>
  </div>
</div>`;
  const overlays = dropdown + (p.toast ? toast(TJ('Successfully Update'), TJ('User settings have been updated successfully'), 'bg-success') : '');
  return page({ content, overlays, path: '/account/settings/user', title: T('Account Settings'), asideLeft: settingsAside('user') });
}

// --- Preferences -------------------------------------------------------------------------------

// the choices of each <select>, in the order the view gives them
const PREF = {
  language: () => [`${T('English')} (en-us)`, `${T('Portuguese')} (pt-br)`, `${T('Spanish')} (es)`, `${T('Simplified Chinese')} (zh-hans)`],
  unit_system: () => [T('Metric'), T('Imperial'), T('Mixed')],
  default_time_timeline: () => ['24 Hours', '2 Days', '7 Days', '15 Days', 'One Month', '2 Months', '3 Months', '6 Months'].map(T),
  default_pre_analysis: () => [T('AI Pre Analysis'), T('Asset Status')],
  default_time_side_left: () => ['Last 1 Hour', 'Last 3 Hours', 'Last 6 Hours', 'Last 10 hours', 'Last 12 Hours', 'Last 24 Hours', 'Last 2 Days', 'Last 3 Days', 'Last 7 Days', 'Last 15 Days', 'Last Month', 'Last 2 Months', 'Last 3 Months'].map(T),
  default_view_mode: () => [T('Online'), T('Offline'), T('Both')],
  origin_service: () => L(['VIBRAÇÃO', 'TEMPERATURA', 'TELEMETRIA', 'ELÉTRICA', 'ÓLEO', 'PRESSÃO', 'ULTRASSOM', 'SENSITIVA'], ['VIBRATION', 'TEMPERATURE', 'TELEMETRY', 'ELECTRIC', 'OIL', 'PRESSURE', 'ULTRASOUND', 'SENSITIVE']),
  site_exclusion_enabled: () => [T('No'), T('Yes')],
  management_main_screen: () => ['Bearing', 'Devices Monitor', 'MTE Upload', 'MTE Download'].map(T),
  pdm_main_screen: () => ['Tree', 'Merge', 'Batch Link'].map(T),
  devices_main_screen: () => ['Dashboard', 'Details', 'OPC', 'External API'].map(T),
  analyze_main_screen: () => ['Treemap', 'Prioritization', 'Analyzer', 'Reports', 'Assignment', 'Results'].map(T),
  planning_main_screen: () => ['Geolocation', 'Panoramic', 'Treemap', 'Prioritization', 'Technical Questions', 'General Report', 'Oil Export', 'DR HIstory'].map(T),
  results_main_screen: () => ['Summary', 'ICM', 'Recurrence'].map(T),
  analytics_main_screen: () => ['Collected vs. Analyzed', 'MTE Junction Box'].map(T),
  open_hint_on_load: () => [T('No'), T('Yes')],
  default_cursors: () => [T('No Cursors'), T('Order Analysis')],
  default_reference_tag: () => [T('No'), T('Yes')],
  advance_after_analysis: () => [T('No'), T('Yes')],
};
const PREF_DEFAULT = {
  language: 1, unit_system: 0, default_time_timeline: 0, default_pre_analysis: 1, default_time_side_left: 5, default_view_mode: 2,
  origin_service: 0, site_exclusion_enabled: 0, management_main_screen: 0, pdm_main_screen: 0, devices_main_screen: 0,
  analyze_main_screen: 0, planning_main_screen: 0, results_main_screen: 0, analytics_main_screen: 0,
  open_hint_on_load: 0, default_cursors: 0, default_reference_tag: 0, advance_after_analysis: 0,
};

function pagePreferences(p) {
  const sel = (id, extra = '') => nativeSelect(id, { options: PREF[id](), value: p.v[id], open: p.open === id, hi: p.hi }, extra);
  const group = (id, label, req = true) => `
                <div class="col-6">
                  <div class="form-group">
                    <label for="${id}">${esc(label)}${req ? '*' : ''}</label>
                    ${sel(id)}
                  </div>
                </div>`;
  const screen = (id, icon, label) => `
                <div class="col-6">
                  <div class="form-group">
                    <label for="${id}" class="d-flex align-items-center">
                      ${fi(icon)}
                      ${esc(label)}
                    </label>
                    ${sel(id)}
                  </div>
                </div>`;
  const content = `
<div id="vue-app">
  <div class="container-fluid mt-4">
    <form id="form-preferences-settings">
      <div class="row">
        <div class="col-lg-6">
          <div class="preferences-card">
            <fieldset class="fieldset-left-preferences p-3 mb-3" id="card-system">
              <legend class="text-lg-center pl-2 pr-2 font-weight-bold">${esc(T('System'))}</legend>
              <div class="row">${group('language', T('Language'))}${group('unit_system', T('Unit System'))}
              </div>
            </fieldset>
          </div>
          <div class="preferences-card mt-4">
            <fieldset class="fieldset-left-preferences p-3 mb-3" id="card-filters">
              <legend class="text-lg-center pl-2 pr-2 font-weight-bold">${esc(T('Filters'))}</legend>
              <div class="row">${group('default_time_timeline', T('History Timeline'))}${group('default_pre_analysis', T('Treemap Status'))}
              </div>
              <div class="row">${group('default_time_side_left', T('History Side'))}${group('default_view_mode', T('Device Type'))}
              </div>
              <div class="row">${group('origin_service', T('Origin Technique'))}
                <div class="col-6">
                  <div class="form-group">
                    <label for="site_exclusion_enabled">${esc(T('Enable site exclusion in the report screen search'))}*</label>
                    <div class="input-group">
                        ${sel('site_exclusion_enabled')}
                      <div class="input-group-append">
                        <button type="button" class="btn btn-primary btn-uppercase d-flex align-items-center justify-content-center" id="add-site-to-exclude"${p.v.site_exclusion_enabled ? '' : ' disabled'}>
                            <i class="far fa-edit"></i>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </fieldset>
          </div>
        </div>
        <div class="col-lg-6">
          <div class="preferences-card main-screens-card">
            <fieldset class="fieldset-left-preferences p-3 mb-3" id="card-screens">
              <legend class="text-lg-center pl-2 pr-2 font-weight-bold">${esc(T('Main Screens'))}</legend>
              <div class="row">${screen('management_main_screen', 'briefcase', T('Management'))}${screen('pdm_main_screen', 'link-2', T('PdM Plan'))}
              </div>
              <div class="row">${screen('devices_main_screen', 'monitor', T('Devices'))}${screen('analyze_main_screen', 'activity', T('Analyze'))}
              </div>
              <div class="row">${screen('planning_main_screen', 'file-text', T('Planning'))}${screen('results_main_screen', 'pie-chart', T('Results'))}
              </div>
              <div class="row">${screen('analytics_main_screen', 'bar-chart', T('Analytics'))}
              </div>
            </fieldset>
          </div>
          <div class="preferences-card vibration-analyzer-card">
            <fieldset class="fieldset-left-preferences p-3 mb-3" id="card-analyzer">
              <legend class="text-lg-center pl-2 pr-2 font-weight-bold">${esc(T('Analyzer'))}</legend>
              <div class="row">${group('open_hint_on_load', T('Open Offline Hint On Load'), false)}
                <div class="col-6">
                  <div class="form-group">
                    <label for="default_cursors" class="d-flex align-items-center">
                      ${esc(T('Default Cursors'))}
                    </label>
                    ${sel('default_cursors')}
                  </div>
                </div>${group('default_reference_tag', T('Filter Timeline by default Reference Tag'), false)}${group('advance_after_analysis', T('Proceed to the next asset after analysis'), false)}
              </div>
          </fieldset>
          </div>
        </div>
      </div>
      <button id="save-preferences-settings" type="submit" class="btn btn-success px-5">
          ${esc(T('Save Changes'))}
      </button>
    </form>
  </div>
</div>`;
  let overlays = '';
  if (p.exclusion) overlays += exclusionModal(p.exclusion);
  if (p.toast === 'saved') overlays += toast(TJ('Successfully Update'), TJ('User settings have been updated successfully'), 'bg-success');
  if (p.toast === 'exclusion') overlays += toast(TJ('Configuration saved'), TJ('Site exclusion configuration saved successfully.'), 'bg-success');
  return page({ content, overlays, path: '/account/settings/preferences', title: T('Preferences'), asideLeft: settingsAside('preferences'), modalOpen: !!p.exclusion });
}

// implantation/modal-sites-to-exclude.html
function exclusionModal(x) {
  const corps = select2('exclusion-corporations', { placeholder: TJ('Corporation'), options: [{ t: CORP, sel: x.corp }], open: x.open === 'corp', hi: 0 }, { multiple: true, cls: 'custom-select w-100' });
  const sites = select2('exclusion-plants', { placeholder: TJ('Site'), disabled: !x.corp, options: x.corp ? SITES.map((s, k) => ({ t: s, sel: x.sites.includes(k) })) : [], open: x.open === 'sites', hi: x.hi ?? 0 }, { multiple: true, cls: 'custom-select w-100' });
  return `
<div class="modal fade show" id="modal-sites-to-exclude" tabindex="-1" role="dialog" style="display: block;">
  <div class="modal-dialog modal-dialog-centered modal-lg" role="document">
    <div class="modal-content">
      <div class="modal-header">
        <h5 class="modal-title" id="modal-sites-to-exclude-title">${esc(T('Site exclusions'))}</h5>
        <button type="button" class="close" data-dismiss="modal" aria-label="${esc(T('Close'))}"><span aria-hidden="true">&times;</span></button>
      </div>
      <form id="form-sites-to-exclude">
        <div class="modal-body">
          <fieldset class="border rounded p-3">
            <div class="form-group">
              <label for="exclusion-corporations">${esc(T('Corporations'))}</label>
              ${corps}
            </div>
            <div class="form-group mb-0">
              <label for="exclusion-plants">${esc(T('Plants'))}</label>
              ${sites}
            </div>
          </fieldset>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-dismiss="modal">${esc(T('Cancel'))}</button>
          <button type="button" class="btn btn-success" id="save-sites-to-exclude">${esc(T('Save'))}</button>
        </div>
      </form>
    </div>
  </div>
</div><div class="modal-backdrop fade show"></div>`;
}

// --- Notifications ----------------------------------------------------------------------------------

// js/account/notifications/list.js: the texts of each value
const NTXT = {
  cadence: { 0: () => TJ('As Published'), 24: () => TJ('Daily'), 168: () => TJ('Weekly'), 360: () => TJ('Biweekly'), 720: () => TJ('Monthly') },
  channel: { sms: () => 'SMS', email: () => 'E-mail', push: () => TJ('Mobile App') },
  status: { approved: () => TJ('Approved'), pending: () => TJ('Created'), orange: () => TJ('Orange'), red: () => TJ('Red'), stopped: () => TJ('Stopped') },
  type: { report: () => TJ('Report'), pre_analysis: () => TJ('Pre Analysis'), devices: () => TJ('Devices') },
};
const crit = c => (c ? `${TJ('Class')} ${c}` : TJ('No Criticality'));

// the configurations of the example list
function NOTIF_ROWS() {
  return [
    { id: 11, area: null, criticality: 'A', type: 'report', status: 'pending', channel: 'push', cadence: 0 },
    { id: 12, area: null, criticality: 'A', type: 'report', status: 'approved', channel: 'push', cadence: 0 },
    { id: 13, area: null, criticality: 'B', type: 'pre_analysis', status: 'red', channel: 'push', cadence: 0 },
    { id: 14, area: null, criticality: 'A', type: 'report', status: 'approved', channel: 'email', cadence: 168 },
  ];
}

// which rows the filters leave (as filterList: every filter with values must match)
function notifShown(p) {
  return p.rows.filter(r => Object.entries(p.f || {}).every(([k, vals]) => !vals.length || vals.includes(String(k === 'site' ? 'site' : k === 'area' ? (r.area || 'all') : r[k]))));
}

const FILTERS = ['site', 'area', 'criticality', 'type', 'status', 'channel', 'cadence'];

function filterOptions(p, k) {
  const vals = [...new Set(p.rows.map(r => (k === 'site' ? 'site' : k === 'area' ? r.area || 'all' : String(r[k]))))];
  const text = v => (k === 'site' ? SITE : k === 'area' ? (v === 'all' ? TJ('All') : v) : k === 'criticality' ? crit(v === 'null' ? null : v) : NTXT[k][v]());
  return vals.map(v => ({ t: text(v), v, sel: (p.f?.[k] || []).includes(v) }));
}

function pageNotifications(p) {
  const fsel = (k, col, label) => `
      <div class="form-group col-${col}">
        <label class="d-block">${esc(T(label))}</label>
        ${select2(`select-${k}`, { placeholder: '...', options: filterOptions(p, k), open: p.open === k, hi: p.hi ?? 0 }, { multiple: true, cls: 'w-100 pd-5 filter-select' })}
      </div>`;
  const shown = new Set(notifShown(p).map(r => r.id));
  const rows = p.rows.length ? p.rows.map(c => `
                <li id="item-${c.id}" class="row bd-b pd-b-10 pd-t-10 mg-0${shown.has(c.id) ? '' : ' d-none'}${(p.removing || []).includes(c.id) ? ' card-disappear bg-danger' : ''}">
                  <span class="col-2 text-center tx-16 font-weight-normal">${esc(SITE)}</span>
                  <span class="col-2 text-center tx-16 font-weight-normal">${esc(c.area || TJ('All'))}</span>
                  <span class="col-1 text-center tx-16 font-weight-normal">${esc(crit(c.criticality))}</span>
                  <span class="col-1 text-center tx-16 font-weight-normal">${esc(NTXT.type[c.type]())}</span>
                  <span class="col-1 text-center tx-16 font-weight-normal">${esc(NTXT.status[c.status]())}</span>
                  <span class="col-2 text-center tx-16 font-weight-normal">${esc(NTXT.channel[c.channel]())}</span>
                  <span class="col-2 text-center tx-16 font-weight-normal">${esc(NTXT.cadence[c.cadence]())}</span>
                  <div class="col-1 text-center">
                    <button id="${c.id}" class="btn btn-sm btn-danger del"><i class="fa-solid fa-x tx-10"></i></button>
                  </div>
                </li>`).join('') : `
      <li id="empty-msg" class="w-100"><p class="text-center tx-16 font-weight-bold">${esc(T('No configurations.'))}</p></li>`;
  const content = `${breadcrumb(['Portal Semeq', T('Notifications')])}
<div id="body-notification" class="=justify-content-center w-100 pd-10">
  <div class="d-flex justify-content-between">
    <h4 class="text-center">${esc(T('Notifications'))}</h4>
    <button id="open-modal" class="btn-add-new btn btn-sm pd-x-5 btn-success btn-uppercase mg-l-0 mg-b-5">${fi('plus', 'wd-10 mg-r-5')} ${esc(T('Add New'))}</button>
  </div>
  <fieldset class="form-fieldset bg-transparent d-flex flex-column mg-t-15" id="notif-filters">
    <legend class="text-secondary bg-transparent">${esc(T('Filters'))}</legend>
    <div class="row">${fsel('site', 6, 'Site')}${fsel('area', 6, 'Area')}${fsel('criticality', 2, 'Criticality')}${fsel('type', 2, 'Type')}${fsel('status', 2, 'Status')}${fsel('channel', 3, 'Channel')}${fsel('cadence', 3, 'Cadence (Days)')}
    </div>
    <div class="row d-flex justify-content-end align-items-center mg-0">
      <button id="btn-clear-filter" class="btn btn-xs btn-outline-secondary mg-l-15">${esc(T('Clear'))} ${esc(T('Filters'))}</button>
      <button id="btn-delete-filtered" class="btn btn-xs btn-outline-danger mg-l-15">${esc(T('Delete Filtered'))}</button>
    </div>
  </fieldset>
  <div class="bd rounded mg-t-15" id="notif-list">
    <div id="list-header" class="row w-100 bd-b pd-b-5 pd-t-5 mg-0">
      <span class="col-2 text-center tx-16 font-weight-bold">${esc(T('Site'))}</span>
      <span class="col-2 text-center tx-16 font-weight-bold">${esc(T('Area'))}</span>
      <span class="col-1 text-center tx-16 font-weight-bold">${esc(T('Criticality'))}</span>
      <span class="col-1 text-center tx-16 font-weight-bold">${esc(T('Type'))}</span>
      <span class="col-1 text-center tx-16 font-weight-bold">${esc(T('Status'))}</span>
      <span class="col-2 text-center tx-16 font-weight-bold">${esc(T('Channel'))}</span>
      <span class="col-2 text-center tx-16 font-weight-bold">${esc(T('Cadence'))}</span>
      <span class="col-1 text-center tx-16 font-weight-bold">${esc(T('Actions'))}</span>
    </div>
    <div id="config-list-div" class="mg-t-10">
      <ul id="config-list" class="pd-0">${rows}
      </ul>
    </div>
  </div>
</div>`;
  let overlays = '';
  if (p.modal) overlays += notifModal(p.modal);
  if (p.choice) overlays += choiceModal(esc(TJ('Are you sure you want to delete this notification configuration?')));
  if (p.toast === 'created') overlays += toast(TJ('Success'), T('Notifications configurations has been created'), 'bg-success');
  if (p.toast === 'required') overlays += toast(TJ('All fields are required!'), TJ('Sorry! At least one option for each selection is required, except Corporation.'));
  return page({ content, overlays, path: '/account/settings/notifications', title: T('Notifications'), asideLeft: settingsAside('notifications'), modalOpen: !!(p.modal || p.choice) });
}

// common/templates/common/account_settings/modal.html; m: the modal state
// (channel, type, status[], cadence[], criticality[], corp, sites[], areas[],
// open: the select open, hi: its highlighted option)
function notifModal(m) {
  const ph = TJ('Select one or more option...');
  const w = (id, options, extra = {}) => ({ placeholder: ph, options, open: m.open === id, hi: m.hi ?? 0, ...extra });
  const ch = m.channel;
  // what the channel allows (js/account/notifications/modal.js)
  const typeDis = { sms: ['pre-analysis', 'devices'], email: ['pre-analysis'], push: ['devices'] }[ch] || [];
  const statusDis = m.type === 'report' && ch === 'push' ? ['red', 'orange', 'stopped'] : m.type === 'pre-analysis' && ch === 'push' ? ['pending', 'approved', 'stopped'] : ch === 'push' ? ['stopped'] : [];
  const lockType = !ch || ch === 'sms';
  const lockStatus = ch !== 'push';
  const lockCad = ch !== 'email';
  const channel = select2('modal-select-channel', w('channel', [{ t: '', v: '' }, { t: 'SMS', v: 'sms' }, { t: 'E-mail', v: 'email' }, { t: TJ('Mobile App'), v: 'push' }].map(o => ({ ...o, sel: o.v !== '' && o.v === ch })).filter(o => o.v !== '')), { cls: 'w-100 config-option' });
  const cadence = select2('modal-select-cadence', w('cadence', [[0, 'As Published'], [24, 'Daily'], [168, 'Weekly'], [360, 'Biweekly'], [720, 'Monthly']].map(([v, t]) => ({ t: TJ(t), v, sel: (m.cadence || []).includes(v), dis: ch === 'email' && v === 0 })), { disabled: lockCad }), { multiple: true, cls: 'w-100 config-option pd-x-5' });
  const type = select2('modal-select-type', w('type', [['report', 'Report'], ['pre-analysis', 'Pre Analysis'], ['devices', 'Devices']].map(([v, t]) => ({ t: TJ(t), v, sel: m.type === v, dis: typeDis.includes(v) })), { disabled: lockType }), { cls: 'w-100 config-option' });
  const status = select2('modal-select-status', w('status', [['approved', 'Approved'], ['pending', 'Created'], ['orange', 'Orange'], ['red', 'Red'], ['stopped', 'Stopped']].map(([v, t]) => ({ t: TJ(t), v, sel: (m.status || []).includes(v), dis: statusDis.includes(v) })), { disabled: lockStatus }), { multiple: true, cls: 'w-100 config-option' });
  const critic = select2('modal-select-criticality', w('crit', [['ALL', TJ('All Assets')], ['null', TJ('No Criticality')], ['A', `${TJ('Class')} A`], ['B', `${TJ('Class')} B`], ['C', `${TJ('Class')} C`]].map(([v, t]) => ({ t, v, sel: (m.crit || []).includes(v) }))), { multiple: true, cls: 'w-100 config-option' });
  const corp = select2('modal-select-corp', w('corp', [{ t: CORP, v: 'corp', sel: !!m.corp }]), { multiple: true, cls: 'w-100' });
  const site = select2('modal-select-site', w('site', SITES.map((s, k) => ({ t: `${CORP} - ${s}`, v: k, sel: (m.sites || []).includes(k) }))), { multiple: true, cls: 'w-100 config-option pd-x-5' });
  const oneSite = (m.sites || []).length === 1;
  const area = select2('modal-select-area', w('area', oneSite ? AREAS.map((a, k) => ({ t: a, v: k, sel: (m.areas || []).includes(k) })) : [], { disabled: !oneSite }), { multiple: true, cls: 'w-100 config-option pd-x-5' });
  const req = ' <span class="text-danger">*</span>';
  const body = `
                <div class="row">
                    <div class="col-6">
                        <div class="form-group"><label class="d-block">${esc(T('Channel'))}${req}</label>${channel}</div>
                        <div class="form-group"><label class="d-block">${esc(T('Cadence (Days)'))}${req}</label>${cadence}</div>
                        <div class="form-group"><label class="d-block">${esc(T('Type'))}${req}</label>${type}</div>
                        <div class="form-group select-status"><label class="d-block">${esc(T('Status'))}${req}</label>${status}</div>
                        <div class="form-group"><label class="d-block">${esc(T('Criticality'))}${req}</label>${critic}</div>
                    </div>
                    <div class="col-6">
                        <div class="form-group"><label class="d-block">${esc(T('Corporation'))}</label>${corp}</div>
                        <div class="form-group select-site"><label class="d-block">${esc(T('Site'))}${req}</label>
                            <div class="d-flex align-items-center"><div class="flex-grow-1 mg-r-10 select-wrapper">${site}</div><button id="select-all-sites" class="btn btn-secondary flex-shrink-0">${esc(T('All'))}</button></div>
                        </div>
                        <div class="form-group select-area"><label class="d-block">${esc(T('Area'))}${req}</label>
                            <div class="d-flex align-items-center"><div class="flex-grow-1 mg-r-10 select-wrapper">${area}</div><button id="select-all-areas" class="btn btn-secondary flex-shrink-0">${esc(T('All'))}</button></div>
                        </div>
                    </div>
                </div>`;
  const footer = `<button class="btn btn-secondary" data-dismiss="modal">${esc(T('Close'))}</button><button id="save-config" class="btn btn-primary">${esc(T('Save'))}</button>`;
  return modal('add-config-modal', { title: esc(T('Add Notifications Configuration')), body, footer });
}

// --- Notices center ------------------------------------------------------------------------------------

const EVENTS = [['created', 'Created', 'Report created'], ['requested_changes', 'Changes requested', 'Report changes requested'], ['edited', 'Edited', 'Report edited'], ['reproved', 'Disapproved', 'Report disapproved'], ['approved', 'Approved', 'Report approved']];

function pageNotices(p) {
  const fsel = (id, label, options) => `
    <div class="form-group col-12 col-md-6">
      <label class="d-block" for="${id}">${esc(label)}</label>
      ${select2(id, { placeholder: '...', options, open: p.open === id, hi: p.hi ?? 0 }, { multiple: true, cls: 'w-100 pd-5 notices-center-filter' })}
    </div>`;
  const has = p.rows.length > 0;
  const rows = has ? p.rows.map(r => `
        <li class="row align-items-center bd-b pd-b-10 pd-t-10 mg-0" id="nc-${r.id}">
          <span class="col-3 text-center tx-16 font-weight-normal">${esc(CORP)}</span>
          <span class="col-3 text-center tx-16 font-weight-normal">${esc(SITES[r.site])}</span>
          <span class="col-5 text-center tx-16 font-weight-normal">${esc(r.area == null ? T('All') : AREAS[r.area])}</span>
          <div class="col-1 text-center">
  <button type="button" class="pointer text-warning bg-transparent border-0 outline-0 mr-3 notices-center-edit" title="${esc(T('Edit'))}"><i class="fa-solid fa-pencil" aria-hidden="true"></i></button>
  <button type="button" class="pointer text-danger bg-transparent border-0 outline-0 notices-center-delete" title="${esc(T('Delete'))}"><i class="fa-solid fa-trash" aria-hidden="true"></i></button>
          </div>
        </li>`).join('') : `
        <li id="notices-center-empty-row" class="w-100"><p class="text-center tx-16 font-weight-bold">${esc(T('No configurations.'))}</p></li>`;
  const content = `
<div id="notices-center-settings" class="w-100 pd-10">
  <div class="d-sm-flex align-items-start justify-content-between mg-b-20">
    <div><h4 class="mg-b-5">${esc(T('Notices center'))}</h4></div>
    <button id="btn-add-sites" type="button" class="btn-add-new btn btn-sm btn-success btn-uppercase">${fi('plus', 'wd-10 mg-r-5')} ${esc(T('Add Configurations'))}</button>
  </div>
<fieldset class="form-fieldset bg-transparent d-flex flex-column" id="nc-filters">
  <legend class="text-secondary bg-transparent">${esc(T('Filters'))}</legend>
  <div class="row">${fsel('select-corporation', T('Corporation'), has ? [{ t: CORP }] : [])}${fsel('select-site', T('Site'), has ? [{ t: SITES[0] }] : [])}${fsel('select-area', T('Area'), [])}${fsel('select-notification-event', T('Notification events'), EVENTS.map(e => ({ t: T(e[2]) })))}
  </div>
  <div class="row d-flex justify-content-end align-items-center mg-0">
    <button id="btn-clear-filter" type="button" class="btn btn-xs btn-outline-secondary mg-l-15">${esc(T('Clear'))} ${esc(T('Filters'))}</button>
    <button id="btn-delete-filtered" type="button" class="btn btn-xs btn-outline-danger mg-l-15">${esc(T('Delete Filtered'))}</button>
  </div>
</fieldset>
  <div class="bd rounded mg-t-15">
    <div id="config-list-div">
    <div class="row w-100 bd-b pd-b-5 pd-t-5 mg-0">
      <span class="col-3 text-center tx-16 font-weight-bold">${esc(T('Corporation'))}</span>
      <span class="col-3 text-center tx-16 font-weight-bold">${esc(T('Site'))}</span>
      <span class="col-5 text-center tx-16 font-weight-bold">${esc(T('Area'))}</span>
      <span class="col-1 text-center tx-16 font-weight-bold">${esc(T('Actions'))}</span>
    </div>
    <div class="mg-t-10">
      <ul id="notices-center-list" class="pd-0">${rows}
      </ul>
    </div>
    </div>
  </div>
</div>`;
  let overlays = '';
  if (p.modal) overlays += noticesModal(p.modal);
  if (p.toast === 'saved') overlays += toast(TJ('Success'), TJ('Notification configuration saved successfully.'), 'bg-success');
  if (p.toast === 'updated') overlays += toast(TJ('Success'), TJ('Notification configuration updated successfully.'), 'bg-success');
  return page({ content, overlays, path: '/account/settings/notices-center', title: T('Notices center'), asideLeft: settingsAside('notices'), modalOpen: !!p.modal });
}

// notices_center_modal.html; m = { edit, corp, sites[], areas[], events[], open, hi }
function noticesModal(m) {
  const w = (id, options, extra = {}) => ({ placeholder: '...', options, open: m.open === id, hi: m.hi ?? 0, ...extra });
  const oneSite = (m.sites || []).length === 1;
  const corp = select2('notices-modal-corporation', w('corp', [{ t: CORP, sel: !!m.corp }], { disabled: !!m.edit }), { multiple: true, cls: 'w-100 notices-modal-select' });
  const site = select2('notices-modal-site', w('site', m.corp ? SITES.map((s, k) => ({ t: s, sel: (m.sites || []).includes(k) })) : [], { disabled: !!m.edit }), { multiple: true, cls: 'w-100 notices-modal-select pd-x-5' });
  const areaOpts = m.edit ? [{ t: m.areas?.length ? AREAS[m.areas[0]] : T('All'), sel: true }] : oneSite ? AREAS.map((a, k) => ({ t: a, sel: (m.areas || []).includes(k) })) : (m.sites || []).length > 1 ? [{ t: TJ('All'), sel: true }] : [];
  const area = select2('notices-modal-area', w('area', areaOpts, { disabled: !!m.edit || !oneSite }), { multiple: true, cls: 'w-100 notices-modal-select pd-x-5' });
  const allOn = EVENTS.every(e => (m.events || []).includes(e[0]));
  const some = (m.events || []).length > 0;
  const checks = EVENTS.map(([v, t]) => `
            <div class="col-12 col-md-4">
              <div class="custom-control custom-checkbox mg-b-15">
                <input id="report-event-${v}" type="checkbox" class="custom-control-input report-event-option" value="${v}"${(m.events || []).includes(v) ? ' checked' : ''}>
                <label class="custom-control-label" for="report-event-${v}">${esc(T(t))}</label>
              </div>
            </div>`).join('');
  const canSave = some && (m.edit || (m.sites || []).length > 0);
  const body = `
        <div class="row">
          <div class="form-group col-12">
            <label class="d-block">${esc(T('Corporation'))}</label>
            <div class="w-100 overflow-hidden">${corp}</div>
          </div>
        </div>
        <div class="row">
          <div class="form-group col-12 col-md-6">
            <label class="d-block">${esc(T('Site'))} <span class="text-danger">*</span></label>
            <div class="d-flex align-items-center">
              <div class="flex-grow-1 mg-r-10 select-wrapper overflow-hidden">${site}</div>
              <button id="select-all-notices-sites" type="button" class="btn btn-secondary flex-shrink-0${m.edit ? ' d-none' : ''}">${esc(T('All'))}</button>
            </div>
          </div>
          <div class="form-group col-12 col-md-6">
            <label class="d-block">${esc(T('Area'))}</label>
            <div class="d-flex align-items-center">
              <div class="flex-grow-1 mg-r-10 select-wrapper overflow-hidden">${area}</div>
              <button id="select-all-notices-areas" type="button" class="btn btn-secondary flex-shrink-0${m.edit ? ' d-none' : ''}"${oneSite ? '' : ' disabled'}>${esc(T('All'))}</button>
            </div>
          </div>
        </div>
        <div class="mg-t-5">
          <div class="d-flex align-items-center mg-b-5">
            <label class="font-weight-bold mg-b-0">${esc(T('Report Events'))} <span class="text-danger">*</span></label>
            <div class="custom-control custom-checkbox mg-l-15">
              <input id="report-event-select-all" type="checkbox" class="custom-control-input"${allOn ? ' checked' : ''}>
              <label class="custom-control-label" for="report-event-select-all">${esc(T('Select all'))}</label>
            </div>
          </div>
          <p class="tx-color-03 mg-b-15">${esc(T('Select the events you want to receive notifications for.'))}</p>
          <div class="row" id="report-events">${checks}
          </div>
        </div>`;
  const footer = `<button type="button" class="btn btn-secondary" data-dismiss="modal">${esc(T('Close'))}</button>
        <button id="save-notices-config" type="button" class="btn btn-primary"${canSave ? '' : ' disabled'}>${esc(T('Save'))}</button>`;
  return modal('add-notices-config-modal', { title: esc(m.edit ? TJ('Edit notification configuration') : T('Add Notifications Configuration')), body, footer });
}
