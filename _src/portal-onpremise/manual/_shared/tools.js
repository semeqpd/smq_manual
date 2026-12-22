// What several manuals of the tools draw: the side filters, the Filters panel
// over a table (closed until its title is clicked, as in the portal), the
// buttons of a row, and the window that imports a .tar in two moments (review, result).

const num = v => (LANG === 'pt' ? String(v).replace('.', ',') : String(v));
const backdrop = '<div class="modal-backdrop fade show"></div>';
const boolIcon = b => b ? '<i class="fa-regular fa-square-check text-success"></i>' : '<i class="fa-regular fa-square text-secondary"></i>';
const actIcons = (id, canDel) => `<div class="container-btns-table"><button class="btn-action pointer bg-transparent border-0 outline-0 mr-3 text-warning" id="${id}-edit"><i class="fa-solid fa-pencil"></i></button><button class="btn-action pointer text-primary bg-transparent border-0 outline-0 mr-3" id="${id}-hist"><i class="fa-solid fa-clock-rotate-left"></i></button><button class="btn-action pointer bg-transparent border-0 outline-0 ${canDel ? 'text-danger' : 'text-secondary'}" id="${id}-del"${canDel ? '' : ' disabled'}><i class="fa-solid fa-trash"></i></button></div>`;

// aside-left.html with common/filters.html; extra: [[key, chosen, placeholder]]
function mgFilters(p, extra = []) {
  const s2 = (key, t, ph, multi) => `<li class="mg-t-5-f mx-wd-100" id="li-${key}">${select2(`filter_${key}`, { options: t ? [{ t, sel: true }] : [], placeholder: ph }, { cls: 'custom-select custom-select-sm custom-select-lg ht-base', multiple: !!multi })}</li>`;
  return asideFilters(`<form id="user-select-filters" name="user-select-filters" class="mx-wd-100p">
    ${s2('zone', '', TJ('All Zones'))}${s2('segment', '', TJ('All Segments'))}${s2('corp', CORP, '')}${s2('site', SITE, '')}${extra.map(e => s2(...e)).join('')}
  </form>
  <li class="nav-item mg-t-5-f mx-wd-100p"><button id="apply-user-filters" type="button" class="btn btn-primary wd-100p btn-filter">${esc(T('Search'))}</button></li>`);
}

// the Filters panel; p.fo: open. fields: [[key, label, cols, value]] each a select2 (id: pre-key)
const filterField = (pre, [key, label, cols, value]) => `<div class="form-group col-xl-${cols}" id="${pre}-${key}"><label class="d-block">${esc(label)}</label>${select2(`${pre}-sel-${key}`, { options: value ? [{ t: value, sel: true }] : [] }, { multiple: true })}</div>`;
const filterPanel = (p, cid, body) => accordion(cid, T('Filters'), body, { open: !!p.fo, border: true, bodyClass: 'filter-accordion__body' });
// opens the Filters panel cid
function* openPanel(D, cid, n, text) {
  yield* D.note(`#acc-${cid}`, T('Filters'), text || L('Clique para abrir os filtros e os botões da tela.', 'Click to open the filters and the buttons of the screen.'), { n, side: 'right' });
  yield* D.click(`#acc-${cid}`);
  pageOf(D).fo = true; D.s.hover = null;
  yield* D.wait(600);
}

// common "Export" button of DataTables, over a table drawn without its search
const dtExport = (id, label) => `<div class="dt-buttons btn-group flex-wrap mg-b-5"><button class="btn btn-secondary buttons-excel buttons-html5" id="${id}" type="button"><span>${esc(label)}</span></button></div>`;
const badge = (t, color) => `<span class="px-2 py-1 badge-pill badge-${color}">${esc(t)}</span>`;

// the import windows (devices, gateways, bearings/importModal.html). m = p.imp:
// { stage: 'select' | 'review' | 'result', file }; o: { id, title, lead, cols, rows, summary, message, level, notice, extra }
function importModal(m, o) {
  const done = m.stage === 'result', st = (id, on, t) => `<span id="imp-step-${id}" class="badge badge-${on ? 'primary' : 'secondary'}${id === 1 ? ' mg-r-10' : ''}">${id}. ${esc(t)}</span>`;
  const table = m.stage === 'select' ? '' : `
    <p id="imp-summary" class="tx-13 tx-semibold mg-t-15">${esc(o.summary)}</p>${o.extra || ''}
    <div id="imp-results" class="mg-t-15 clearfix"><h6>${esc(done ? TJ('Import results') : TJ('Pre-insertion review'))}</h6>
      ${o.csv ? dtExport('imp-csv', TJ('Export CSV')) : ''}${dtTable('imp-table', o.cols.map(t => ({ t })), o.rows, { cls: 'table table-bordered w-100 tx-12 table-sm table-hover', dom: '' })}</div>
    ${done || !o.notice ? '' : `<p id="imp-notice" class="alert alert-warning mg-t-15">${esc(o.notice)}</p>`}`;
  return `
<div class="modal fade show" id="${o.id}" tabindex="-1" role="dialog" aria-modal="true" style="display:block">
  <div class="modal-dialog modal-dialog-centered modal-80p" role="document"><div class="modal-content mx-ht-90v">
    <div class="modal-header flex-shrink-0"><h5 class="modal-title">${esc(o.title)}</h5><button type="button" class="close" aria-label="Close"><span aria-hidden="true">&times;</span></button></div>
    <div class="modal-body scroll-thin">
      <div class="d-flex flex-wrap mg-b-15" id="imp-steps">${st(1, !done, T('Review file'))}${st(2, done, T('Import results'))}</div>
      ${o.lead ? `<p class="tx-13 text-muted" id="imp-lead">${esc(o.lead)}</p>` : ''}
      <fieldset id="imp-drop" class="drop-zone d-flex align-items-center justify-content-center"><div class="w-100 text-center"><i class="fa-solid fa-cloud-upload-alt fa-2x text-muted mg-b-10"></i>
        <p class="tx-14 tx-semibold mg-b-10" id="imp-file">${esc(m.file || T('Drag and drop your file here'))}</p>
        <button type="button" id="imp-select" class="btn btn-sm btn-primary"${done ? ' disabled' : ''}><i class="fa-solid fa-folder-open mg-r-5"></i>${esc(T('Select file'))}</button>
        <p class="tx-11 text-muted mg-t-10 mg-b-0">${esc(T('Accepted formats: .tar'))}</p></div></fieldset>
      ${o.message && m.stage !== 'select' ? `<div id="imp-message" class="alert alert-${o.level} mg-t-15" role="status">${esc(o.message)}</div>` : ''}${table}
    </div>
    <div class="modal-footer flex-shrink-0"><button type="button" class="btn btn-sm btn-secondary" id="imp-close">${esc(T('Close'))}</button>${m.stage === 'select' ? `<button type="button" id="imp-preview" class="btn btn-sm btn-primary"${m.file ? '' : ' disabled'}>${esc(T('Review file'))}</button>` : ''}${m.stage === 'review' ? `<button type="button" id="imp-confirm" class="btn btn-sm btn-success">${esc(T('Confirm import'))}</button>` : ''}</div>
  </div></div>
</div>${backdrop}`;
}
