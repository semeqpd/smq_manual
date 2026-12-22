// Management > MTE Upload and MTE Download, shared by the manuals of Management and of MTE:
// the example data (made up; the motors of ASSETS), the pages and their steps.

const MTE_A = () => ASSETS.filter(a => a[4] === 'MOTOR');
const mteAside = (item, p) => appAside('Management', 'management', item, asideOpts(p));
// MTE (electrical): motors of the example plant
const MTE_ROWS = () => MTE_A().map((a, i) => [a[0], a[1], a[2], L('MOTOR ELÉTRICO', 'ELECTRIC MOTOR'), a[4], `MTE-0000${i + 1}`]);
const MTE_ZIP = { name: 'MEDICOES-MTE-EXEMPLO.zip', size: '2.4 MB' };
// upload results: type, file, asset, MTE id, ok
const MTE_FILES = () => [['ONLINE_AC', 'MTEONLINE_00001_AC.txt', 'MTE-00001', '1001', true], ['ONLINE_AC', 'MTEONLINE_00002_AC.txt', 'MTE-00002', '1001', true], ['OFFLINE_DC', 'OFFLINE_00003_DC.txt', 'MTE-00003', '1002', false]];

// --- Management > Collection > MTE Upload (management/mte-upload, js/management/mte-upload) ------------
function pageMteUpload(p) {
  const zone = p.file
    ? `<div id="file-info" class="file-info w-100 text-center"><i class="fa-solid fa-file-zipper fa-2x text-success mg-b-10"></i><p id="file-name" class="tx-14 tx-semibold mg-b-5">${esc(MTE_ZIP.name)}</p><p id="file-size" class="tx-12 text-muted mg-b-10">${MTE_ZIP.size}</p><div class="mg-t-10"><button type="button" id="btn-change-file" class="btn btn-sm btn-primary"><i class="fa-solid fa-folder-open mg-r-5"></i>${esc(T('Select file'))}</button></div></div>`
    : `<div class="drop-zone-content w-100 text-center"><i class="fa-solid fa-cloud-upload-alt fa-3x text-muted mg-b-10"></i><p class="tx-14 tx-semibold mg-b-5">${esc(T('Drag and drop your file here'))}</p><p class="tx-12 text-muted mg-b-10">${esc(T('or'))}</p><button type="button" id="btn-select-file" class="btn btn-sm btn-primary"><i class="fa-solid fa-folder-open mg-r-5"></i>${esc(T('Select file'))}</button><p class="tx-11 text-muted mg-t-10">${esc(T('Accepted formats: .zip'))}</p></div>`;
  const hd = (id, c, t) => `<span id="header-${id}" class="list-header-span airport-card-text-color ${c} text-center tx-uppercase tx-bold">${t}</span>`;
  const cards = p.done ? `<div id="cards-container" class="mte-cards mg-t-20"><div id="card-list-header" class="mte-card-list-header row w-100 card-list-upload d-flex align-items-center">
      ${hd('type', 'col-1', esc(T('Type')))}${hd('filename', 'col-1', esc(T('Filename')))}${hd('corporation-site', 'col-1', `${esc(T('Corporation'))} - ${esc(T('Site'))}`)}${hd('location', 'col-2', esc(T('Location')))}${hd('tag', 'col-1', esc(T('Asset')))}${hd('message', 'col-1', esc(T('Message')))}${hd('mte-id', 'col-1', esc(T('MTE ID')))}${hd('date', 'col-1', esc(T('Date')))}${hd('justification', 'col-1', esc(T('Justification')))}${hd('status', 'col-1', esc(T('Status')))}${hd('download', 'col-1', esc(T('Download')))}</div>
      <ul id="cards-list" class="mte-cards-list list-unstyled mg-t-10 pd-0">${MTE_FILES().map((f, i) => { const c = (k, t, x = '') => `<span class="${k} card-column airport-card-text-color text-center ${x}">${t}</span>`; return `<li class="airport-card shadow row w-100 mx-1" id="mte-card-${i}">${c('col-1', f[0])}${c('col-1', f[1], 'card-filename')}${c('col-1', `${CORP} - ${SITE}`)}${c('col-2', `${MTE_A()[i].slice(0, 3).join(' / ')}`)}${c('col-1', f[2])}${c('col-1', f[4] ? esc(T('File sent successfully.')) : '<i class="fa-solid fa-info-circle cursor-pointer"></i>')}${c('col-1', f[3])}${c('col-1', '15/12/2026 08:30')}${c('col-1', '-')}<span class="col-1 card-column text-center"><span class="badge ${f[4] ? 'badge-success' : 'badge-danger'} d-inline-flex align-items-center pd-y-3 pd-x-6" id="mte-st-${i}"><span>${esc(f[4] ? TJ('Success') : TJ('Error'))}</span></span></span>${c('col-1', f[4] ? '-' : `<i class="fas fa-download pointer" id="mte-err-${i}"></i>`)}</li>`; }).join('')}</ul></div>` : '';
  const content = `${crumb(T('Management'), T('MTE Upload'))}
    <div class="row"><div id="upload-section" class="col-12">
      <fieldset id="drop-zone" class="drop-zone d-flex align-items-center justify-content-center">${zone}</fieldset>
      <div class="mg-t-20 text-right">${p.done ? `<button id="btn-new-upload" type="button" class="btn btn-secondary"><i class="fa-solid fa-plus mg-r-5"></i>${esc(T('New Upload'))}</button>` : `<button id="btn-upload-file" type="button" class="btn btn-success"${p.file ? '' : ' disabled'}><i class="fa-solid fa-upload mg-r-5"></i>${esc(T('Submit'))}</button>`}</div>
      ${p.prog != null && !p.done ? `<div id="upload-progress-container" class="upload-progress mg-t-15"><div class="progress"><div class="progress-bar progress-bar-striped" style="width:${p.prog}%">${p.prog}%</div></div></div>` : ''}
      ${cards}
    </div></div>`;
  return page({ content, path: `/management/electrical-mte/upload${asideQ(p)}`, title: T('MTE Upload'), asideApp: mteAside('management-electrical-mte-upload', p) });
}

// --- Management > Collection > MTE Download (management/mte-electric-download, js/.../electric-mte-download) --
function pageMteDownload(p) {
  const sel = p.sel || [];
  const f = (key, label) => `<div class="form-group col-xl-4" id="md-${key}"><label class="d-block">${esc(T(label))}</label>${select2(`md-sel-${key}`, { options: [] }, { multiple: true })}</div>`;
  const cols = ['Area', 'Sector', 'Machine', 'Asset Type', 'Asset', 'Serial Number', 'Status'].map(t => ({ t: TJ(t).toUpperCase() })).concat([{ t: '', sort: false }]);
  const rows = MTE_ROWS().map((r, i) => [...r, 'PENDENTE', `<input type="checkbox" class="pointer" id="md-ck-${i}"${sel.includes(i) ? ' checked' : ''}>`]);
  const content = `${crumb(T('Management'), T('MTE Download'))}
    <fieldset class="form-fieldset bg-transparent d-flex flex-column mg-t-15"><legend class="text-secondary bg-transparent">${esc(T('Filters'))}</legend>
      <div class="row">${f('area', 'Area')}${f('sector', 'Sector')}${f('machine', 'Machine')}${f('sn', 'Serial Number')}${f('type', 'Asset Type')}${f('asset', 'Asset')}</div>
      <div class="row d-flex justify-content-end align-items-center mg-0"><button id="btn-clear-hidden" class="btn btn-xs btn-outline-secondary mg-l-15">${esc(T('Clear Download List'))}</button><button id="btn-clear-filter" class="btn btn-xs btn-outline-secondary mg-l-15">${esc(T('Clear Filters'))}</button><button id="btn-export" class="btn btn-xs btn-outline-primary mg-l-15">${esc(T('Download'))}</button></div>
    </fieldset>
    <div class="dynamic-data-table d-flex overflow-hidden mg-t-10">${dtTable('table-assets', cols, rows, { cls: 'table table-bordered w-100 tx-12 table-sm table-hover text-uppercase', dom: 'rt' })}</div>`;
  const overlays = p.toast ? toast(TJ('Success'), '', 'bg-success') : '';
  return page({ content, overlays, path: `/management/electrical-mte/download${asideQ(p)}`, title: T('MTE Download'), asideApp: mteAside('management-electrical-mte-download', p), asideLeft: mgFilters(p) });
}

const MTE_UP = {
    title: () => L('MTE Upload: enviar as medições', 'MTE Upload: send the measurements'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'management', 1, 'management-electrical-mte-upload');
      yield* D.click('#sub-management-electrical-mte-upload', { ax: 0.35 });
      yield* open(D, 'mteUp', { file: false, prog: null, done: false });
      const p = pageOf(D);
      yield* D.note('#drop-zone', L('O arquivo', 'The file'), L('Arraste o .zip com as medições do MTE ou clique para escolher.', 'Drag the .zip with the MTE measurements or click to choose it.'), { n: 1, side: 'below' });
      D.clearNotes();
      yield* D.click('#btn-select-file');
      p.file = true; D.s.hover = null;
      yield* D.wait(600);
      yield* D.note('#btn-upload-file', T('Submit'), L('Envia o arquivo.', 'Sends the file.'), { n: 2, side: 'left' });
      D.clearNotes();
      yield* D.click('#btn-upload-file');
      for (const x of [20, 55, 85, 100]) { p.prog = x; D.s.hover = null; yield* D.wait(300); }
      p.done = true;
      yield* D.wait(500);
      yield* D.reveal('#cards-list');
      yield* D.note('#mte-card-0', L('O resultado', 'The result'), L('Uma linha por medição: o tipo, o arquivo, o equipamento e a mensagem.', 'One row per measurement: the type, the file, the asset and the message.'), { n: 3, side: 'above' });
      yield* D.note('#mte-st-0', T('Status'), L('Sucesso: a medição entrou no portal.', 'Success: the measurement entered the portal.'), { n: 4, side: 'left', kind: 'ok' });
      yield* D.note('#mte-err-2', L('Com erro', 'With error'), L('O ícone da mensagem diz o motivo, e aqui se baixa o arquivo com o erro.', 'The message icon tells the reason, and here you download the file with the error.'), { n: 5, side: 'left', kind: 'warn' });
      yield* D.note('#btn-new-upload', T('New Upload'), L('Começa outro envio. Medições com mais de 7 dias pedem confirmação e justificativa.', 'Starts another upload. Measurements older than 7 days ask for a confirmation and a justification.'), { n: 6, side: 'left', kind: 'warn' });
      D.clearNotes();
    },
  };
const MTE_DOWN = {
    title: () => L('MTE Download: a lista para o MTE', 'MTE Download: the list for the MTE'),
    *run(D) {
      yield* D.wait(300);
      yield* menuTo(D, 'management', 1, 'management-electrical-mte-download');
      yield* D.click('#sub-management-electrical-mte-download', { ax: 0.35 });
      yield* open(D, 'mteDown', { sel: [], toast: null });
      const p = pageOf(D);
      yield* D.note('#table-assets', L('Os motores', 'The motors'), L('Os motores da planta escolhida no filtro ao lado, que podem ser medidos com o MTE.', 'The motors of the site chosen in the filter on the side, which can be measured with the MTE.'), { n: 1, side: 'above', point: false });
      yield* D.note('#md-area', T('Filters'), L('Por área, setor, conjunto, número de série, tipo ou equipamento.', 'By area, sector, machine, serial number, type or asset.'), { n: 2, side: 'below' });
      D.clearNotes();
      for (const i of [0, 1, 2]) { yield* D.click(`#md-ck-${i}`); p.sel = [...p.sel, i]; D.s.hover = null; yield* D.wait(250); }
      yield* D.note('#md-ck-0', L('Marcar', 'Select'), L('Marque os motores que vão para o MTE.', 'Select the motors that go to the MTE.'), { n: 3, side: 'left' });
      yield* D.note('#btn-clear-hidden', T('Clear Download List'), L('Desmarca todos.', 'Unselects all.'), { n: 4, side: 'below' });
      yield* D.note('#btn-export', T('Download'), L('Baixa o arquivo com os motores marcados, para carregar no MTE.', 'Downloads the file with the selected motors, to load into the MTE.'), { n: 5, side: 'left', kind: 'ok' });
      D.clearNotes();
      yield* D.click('#btn-export');
      yield* D.wait(400);
    },
  };
