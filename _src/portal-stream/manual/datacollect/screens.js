// The screens of the app, drawn from the pictures of the PDF. Every screen is a function of the view v.

const ic = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24">${DCI[n]}</svg>`;
const BARS = '<svg class="ic" viewBox="0 0 24 24"><path d="M2 7V3h4M18 3h4v4M22 17v4h-4M6 21H2v-4" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M5 7h2v10H5zM8.4 7h1v10h-1zM10.8 7h2v10h-2zM14.2 7h1v10h-1zM16.6 7h2.4v10h-2.4z"/></svg>';
const UPL = '<svg class="ic" viewBox="0 0 24 24"><path d="M5 20h14v-2H5zM5 10h4v6h6v-6h4l-7-7z"/></svg>';
const PLANE = '<svg viewBox="0 0 24 24"><path d="M21.5 2.5 2 10.6l8.1 3.3 3.3 8.1z"/></svg>';
const MARKLOGO = '<svg viewBox="0 0 24 24" fill="#fff"><path d="M6.6 3h4L6 21H2zM12.6 3h4L12 21H8zM18.6 3h3.6L17.6 21H14z"/></svg>';
const up2 = (a, b) => ({ ...a, ...b });

// --- pictures drawn here: nothing of them is a real photo ---------------------------------------

// a label with a code, only a drawing: it cannot be read
const CODE_PIC = (() => {
  let seed = 7, m = '';
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) {
    if ((x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12)) continue;
    if (rnd() < 0.48) m += `M${x} ${y}h1v1h-1z`;
  }
  const f = (x, y) => `M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5zM${x + 2} ${y + 2}h3v3h-3z`;
  return `<path d="${m}"/><path fill-rule="evenodd" d="${f(0, 0)}${f(14, 0)}${f(0, 14)}"/>`;
})();
const QR = st => `<svg style="${st}" viewBox="-2 -2 25 25"><path d="M-2-2h25v25h-25z" fill="#fff"/>${CODE_PIC}</svg>`;
const BARC = (st, num) => {
  let x = 4, m = '', seed = 11;
  while (x < 114) { seed = (seed * 16807) % 2147483647; const w = 1 + seed % 3; m += `M${x} 6h${w}v34h-${w}z`; x += w + 1 + (seed >> 5) % 3; }
  return `<svg style="${st}" viewBox="0 0 120 56"><path d="M0 0h120v56H0z" fill="#fff"/><path d="${m}"/><text x="60" y="51" font-family="Roboto" font-size="10" text-anchor="middle">${num}</text></svg>`;
};
const BOTTLE = '<svg viewBox="0 0 60 60"><path d="M0 0h60v60H0z" fill="#b9b2a4"/><path d="M0 44h60v16H0z" fill="#8d8779"/><path d="M22 8h16v7H22z" fill="#f4f4f4"/><path d="M18 17h24q4 1 4 6v28q0 4-4 4H18q-4 0-4-4V23q0-5 4-6z" fill="#eceae4"/><path d="M17 28h26v16H17z" fill="#fff"/><path d="M20 32h1v8h-1zM23 32h2v8h-2zM27 32h1v8h-1zM30 32h3v8h-3zM35 32h1v8h-1zM38 32h2v8h-2z"/></svg>';
const THERMO = k => `<svg viewBox="0 0 100 80" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="tg${k}"><stop offset="0" stop-color="#fffbd0"/><stop offset=".25" stop-color="#ffc21a"/><stop offset=".5" stop-color="#f2521b"/><stop offset=".75" stop-color="#b01473"/><stop offset="1" stop-color="#3b0a6b" stop-opacity="0"/></radialGradient></defs><path d="M0 0h100v80H0z" fill="#2a0a55"/><path d="M0 60h100v20H0z" fill="#4b1078"/><path d="M22 26h50v32H22z" fill="#a3156f"/><path d="M27 20h22v8H27zM72 36h18v10H72zM26 58h10v6H26zM58 58h10v6H58z" fill="#8a1378"/><path d="M30 30v24M38 30v24M46 30v24M54 30v24M62 30v24" stroke="#d6362f" stroke-width="2.4"/><ellipse cx="${k === 1 ? 70 : 38}" cy="41" rx="24" ry="20" fill="url(#tg${k})"/></svg>`;
// a ball valve on a pipe, with a leak
const VALVE = '<svg class="ph" viewBox="0 0 324 280" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="vw" x2="0" y2="1"><stop stop-color="#9aa3ad"/><stop offset="1" stop-color="#6c747e"/></linearGradient><linearGradient id="vp" x2="0" y2="1"><stop stop-color="#e9ecef"/><stop offset=".4" stop-color="#b5bcc4"/><stop offset="1" stop-color="#5d656f"/></linearGradient><linearGradient id="vb" x2="0" y2="1"><stop stop-color="#f7dc8a"/><stop offset=".5" stop-color="#c99a2e"/><stop offset="1" stop-color="#7d5a12"/></linearGradient></defs><path d="M0 0h324v280H0z" fill="url(#vw)"/><path d="M0 40h324M0 92h324M0 210h324M80 0v40M220 40v52M60 92v118M280 92v118M150 210v70" stroke="#5f6771" stroke-width="2" opacity=".6"/><path d="M0 142h324v46H0z" fill="url(#vp)"/><path d="M84 130h22v70H84zM218 130h22v70h-22z" fill="url(#vb)"/><path d="M106 136q56-22 112 0v58q-56 22-112 0z" fill="url(#vb)"/><path d="M152 104h20v26h-20z" fill="#8d9199"/><path d="M146 92q8-10 18-8l104-14q9 0 9 8t-9 9L170 104h-24z" fill="#cf2b2b"/><g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".75"><path d="M236 206q18 10 14 30M250 200q28 8 28 36M224 210q6 12 0 28"/></g></svg>';

// --- the frame: status bar, navigation bar, keyboard ---------------------------------------------

const stat = (dk = false) => `<div class="st${dk ? ' dk' : ''}"><span>14:32</span><span>${ic('near_me')}${ic('bluetooth')}${ic('signal_cellular_alt')}${ic('wifi')}<em><i>98</i></em><u></u></span></div>`;
const nav = (dk = false) => `<div class="nv${dk ? ' dk' : ''}"><svg viewBox="0 0 18 18"><path d="M3 5h12M3 9h12M3 13h12"/></svg><svg viewBox="0 0 18 18"><rect x="3" y="3" width="12" height="12" rx="2.5"/></svg><svg viewBox="0 0 18 18"><path d="M12 3 6 9l6 6"/></svg></div>`;
const KEYS_ABC = ['1234567890', 'qwertyuiop', 'asdfghjkl', '⇧zxcvbnm⌫', '?,_.↵'];
const KEYS_NUM = ['1234567890', '@#$_&-+()/', "=*\"':;!?⌫", 'A,_.↵'];
function keyboard(v) {
  if (!v.kb) return '';
  const lab = { '?': v.kb === 'abc' ? '?123' : '?', A: 'ABC', _: '' };
  const rows = (v.kb === 'num' ? KEYS_NUM : KEYS_ABC).map((r, i, all) => `<div>${[...r].map(c => {
    const last = i === all.length - 1, space = last && c === '_', wide = '⇧⌫A'.includes(c) || (last && c === '?');
    const hit = v.key === c || (space && v.key === ' ');
    return `<b class="${space ? 'sp' : wide ? 'w' : ''}${c === '↵' ? ' w en' : ''}${hit ? ' dn' : ''}">${last || wide ? lab[c] ?? c : c}</b>`;
  }).join('')}</div>`).join('');
  return `<div class="kb ${v.kb}" style="transform:translateY(${(1 - v.kk) * 272}px)">${rows}</div>`;
}
const kbH = v => (v.kb ? v.kk * 228 : 0);
const caret = (v, id) => (v.foc === id ? '<i class="car"></i>' : '');
const val = (v, id) => (v.val || {})[id] || '';

// --- parts -----------------------------------------------------------------------------------------

const backB = '<div class="back" id="back"><svg viewBox="0 0 16 16"><path d="M10 3 5 8l5 5"/></svg></div>';
const btn = (id, t, c = '') => `<div class="btn ${c}" id="${id}">${t}</div>`;
const dropList = (v, id, opts) => (v.dd === id ? `<div class="dd" id="dd">${opts.map((o, i) => `<div id="dd${i}">${o}</div>`).join('')}</div>` : '');

function techHead(v, acts = '') {
  const t = TECH[v.tech].name(), plan = v.plan ? ` - ${v.plan === 'g' ? L('Planejamento Geral', 'General Planning') : L('Planejamento Mensal', 'Monthly Planning')}` : '';
  return `<div class="hd">${backB}<div class="acts">${acts}</div><div class="l3" id="where">${t}${plan}<br>SEMEQ<br>${PLANT}</div></div>`;
}
const treeActs = v => (v.tech === 'oil' ? `<div id="i-base">${ic('science')}</div>` : '')
  + (v.tech === 'ult' ? '' : `<div id="i-qr">${BARS}</div>`)
  + (v.truck ? `<div id="i-truck">${ic('local_shipping')}</div>` : '')
  + `<div id="i-filter">${ic('filter_alt')}${v.nf ? `<sup>${v.nf}</sup>` : ''}</div>`;

const parentsOf = i => { const out = []; let l = TREE[i][2]; for (let k = i - 1; k >= 0 && l > 0; k--) if (TREE[k][2] < l) { out.push(k); l = TREE[k][2]; } return out; };
// an asset and what is above it add up what is below; the colour above is the one of highest priority (BADGE)
function badges(v) {
  const st = v.st || {}, rank = k => BADGE.findIndex(b => b[0] === k), out = {};
  TREE.forEach(([id, , l, kind], i) => {
    const own = st[id] || {}, below = [];
    for (let k = i + 1; k < TREE.length && TREE[k][2] > l; k++) below.push(k);
    let n = own.n || 0, c = own.c || 'pend';
    if (kind !== 'd' && !own.n) n = below.filter(k => st[TREE[k][0]]).reduce((a, k) => a + (st[TREE[k][0]].n || 0), 0);
    if (kind === 'f' && l < 3 && below.length) c = BADGE[Math.min(...below.filter(k => TREE[k][2] === 3).map(k => rank((st[TREE[k][0]] || {}).c || 'pend')))][0];
    if (kind === 'p') { const d = below.map(k => (st[TREE[k][0]] || {}).c || 'pend'); if (!own.c) c = BADGE[Math.min(...d.map(rank))][0]; }
    out[id] = { n, c };
  });
  return out;
}
function tree(v) {
  const open = v.open || [], b = badges(v), pts = v.tech === 'vib';
  return TREE.map(([id, name, l, kind], i) => {
    if (!pts && kind !== 'f') return '';
    if (parentsOf(i).some(k => !open.includes(TREE[k][0]))) return '';
    if (v.only && !v.only.includes(id)) return '';
    const g = kind === 'p' ? 'location_on' : kind === 'd' ? 'sensors' : open.includes(id) && (pts || l < 3) ? 'folder_open' : 'folder';
    return `<div class="nd" style="padding-left:${l * 22}px"><div class="hit" id="n-${id}" style="position:relative;height:40px;padding-right:8px"><span class="bdg" id="b-${id}" style="top:9px;background:${BADGE.find(x => x[0] === b[id].c)[1]}">${b[id].n || ''}</span>${ic(g)}<span>${name()}</span></div></div>`;
  }).join('');
}

// --- sheets, dialogs, drawer ------------------------------------------------------------------------

const ov = (k, a = 0.5) => `<div class="ov" style="opacity:${a * k}"></div>`;
const sheet = (top, k, html, a) => `${ov(k, a)}<div class="sh" id="sheet" style="top:${top}px;bottom:44px;transform:translateY(${(1 - k) * 100}%)">${html}</div>`;
const xBtn = st => `<div class="x" id="x" style="${st}">${ic('close')}</div>`;

const TOGGLES = {
  m: () => [
    [L('Não medidos', 'Not measured'), 0, L('Equipamentos pendentes no planejamento mensal.', 'Assets pending in the monthly planning.')],
    [L('Coletados', 'Collected'), 19, L('Equipamentos com coleta registrada no planejamento mensal.', 'Assets with a collection recorded in the monthly planning.')],
    [L('Justificados', 'Justified'), 9, L('Equipamentos com justificativa registrada no planejamento mensal.', 'Assets with a justification recorded in the monthly planning.')],
    [L('Não Enviados', 'Not Sent'), 0, L('Coletas salvas no aparelho que ainda não foram enviadas.', 'Collections saved on the device and not sent yet.')],
    [L('Não Finalizados', 'Not Finished'), 0, L('Equipamentos de vibração com pontos coletados apenas em parte.', 'Vibration assets with only part of the points collected.')],
  ],
  g: () => [
    [L('Pendentes', 'Pending'), 0, L('Equipamentos pendentes que ainda precisam ser medidos.', 'Pending assets that still have to be measured.')],
    [L('Coletados', 'Collected'), 21, L('Equipamentos coletados anteriormente e ainda dentro da cadência.', 'Assets collected before and still within the cadence.')],
    [L('Justificados', 'Justified'), 16, L('Equipamentos justificados anteriormente e ainda dentro da cadência.', 'Assets justified before and still within the cadence.')],
    ...TOGGLES.m().slice(3),
  ],
};
function filterSheet(o, v) {
  const seg = `<div class="seg" id="f-seg"><b id="f-m" class="${o.m === 'm' ? 'on' : ''}">${L('Mensal', 'Monthly')}</b><b id="f-g" class="${o.m === 'g' ? 'on' : ''}">${L('Geral', 'General')}</b></div>`;
  const sel = (id, label, opts) => `<div style="margin-top:14px"><p class="fl">${label}</p><div class="rt"><div class="fs" id="f-${id}"><span>${o[id] || L('Todos', 'All')}</span><i class="tri"></i>${dropList(v, 'f-' + id, opts)}</div></div></div>`;
  const adv = o.adv ? sel('area', 'Área'.replace('Área', L('Área', 'Area')), [L('Todos', 'All'), L('ÁREA A', 'AREA A'), L('ÁREA B', 'AREA B')]) + sel('sector', L('Setor', 'Sector'), [L('Todos', 'All'), L('SETOR A1', 'SECTOR A1')]) + sel('set', L('Conjunto', 'Set'), [L('Todos', 'All'), L('MÁQUINA 01', 'MACHINE 01')]) : '';
  return sheet(118, o.k, `<div class="bd" id="sbody" style="top:0"><div class="grab" id="grab"></div>${o.adv ? `<p class="fl" style="margin-top:24px">${L('Planejamento', 'Planning')}</p>` : '<div style="height:28px"></div>'}${seg}
    <p class="fl" style="margin-top:24px">${L('Rota Lógica', 'Logical Route')}</p><div class="rt"><div class="fs" id="f-route"><span>${o.route || ''}</span><i class="tri"></i>${dropList(v, 'f-route', [L('ROTA 01', 'ROUTE 01'), L('ROTA 02', 'ROUTE 02')])}</div><div id="f-adv">${ic('filter_alt')}</div></div>${adv}
    <div style="display:flex;justify-content:space-between;margin:16px 18px 0;padding:14px 0 12px;border-top:1px solid #eee;font:400 13px Inter"><span>${o.m === 'm' ? L('Planejamento Mensal', 'Monthly Planning') : L('Cadência', 'Cadence')}</span><span id="f-clear" style="color:#f28832">${L('Limpar Todos Filtros', 'Clear All Filters')}</span></div>
    ${TOGGLES[o.m]().map(([t, n, p], i) => `<div class="tg" id="tg${i}"><h5>${t}<i>${n}</i></h5><p>${p}</p><div class="sw${o.on === i ? ' on' : ''}" id="sw${i}"><i></i></div></div>`).join('')}</div>`, 0.35);
}

const RING = '<svg class="spin" viewBox="0 0 24 24" fill="none" stroke-width="3"><path d="M12 3a9 9 0 1 0 9 9" stroke="#ff9128" stroke-linecap="round"/></svg>';
const sensorSheet = o => sheet(558, o.k, `${RING}${xBtn('right:9px;top:9px')}<h4 style="margin:62px 0 12px;text-align:center;font:400 20px Roboto">${L('Sensores disponíveis', 'Available sensors')}</h4><div class="pill" id="sensor">SMQCOL_00001 ${ic('bluetooth')}</div>`);
const transmitSheet = (o, v) => sheet(276, o.k, `${xBtn('left:9px;top:9px')}<p style="margin-top:64px;text-align:center;font-size:15px">${L('TRANSMITINDO DADOS', 'TRANSMITTING DATA')}</p>
  <div style="display:flex;gap:10px;margin:0 37px;align-items:center" id="t-prog"><div class="bar" style="flex:1;height:32px"><i style="width:${o.p}%"></i></div><span class="pct" style="margin:0;padding:8px 12px">${Math.round(o.p)}%</span></div>
  <div style="display:flex;justify-content:space-between;margin:15px 37px 0" id="t-info"><span class="pct" style="margin:0;font-size:15px;padding:11px 22px">▮ 100%</span><span class="pct" style="margin:0;font-size:15px;padding:11px 26px">((•)) 00001</span></div>
  <div class="hr" style="margin:32px 18px 22px"></div><p style="text-align:center;font:500 14px Roboto">${L('Selecione a posição do sensor', 'Select the position of the sensor')}</p>
  <div id="poss" style="display:flex;gap:14px;margin:22px 18px 0;overflow:hidden">${[1, 2, 3, 4, 5].map(i => `<div class="pos${o.pos === i ? ' on' : ''}" id="pos${i}"><i class="pi${i}"></i></div>`).join('')}</div>`);
const doneSheet = o => sheet(397, o.k, `${xBtn('left:9px;top:9px')}<svg viewBox="0 0 92 92" style="display:block;width:92px;margin:62px auto 16px"><circle cx="46" cy="46" r="46" fill="#4caf50"/><path d="M26 47l14 14 28-30" fill="none" stroke="#fff" stroke-width="7"/></svg>
  <div id="ok-msg" style="margin:0 60px;text-align:center;font:400 16px/34px Roboto;color:#444"><b style="font:500 26px Roboto">${L('Sucesso!!!', 'Success!!!')}</b><br><b style="color:#ff9128;font-weight:500">${o.pt}</b> ${L('lido com sucesso!', 'read successfully!')}<br>${L('Sensor utilizado', 'Sensor used')}: 00001</div>${`<div class="btn s" id="to-send" style="margin:8px 58px 0;height:50px;border-radius:25px;font-size:20px;font-family:Jost">${L('Ir para Envio', 'Go to Sending')}</div>`}`);

// justification / sensitive / measures: the panel of a long press
function panelSheet(o, v) {
  const oil = v.tech === 'oil';
  const tabs = [['j', L('Justificativa', 'Justification')], ['s', L('Sensitiva', 'Sensitive')], ...(oil ? [['m', L('Medidas', 'Measures')]] : [])];
  const head = `<div class="xx" id="p-up" style="left:18px;top:24px">${UPL}</div><div class="pn" id="p-tabs">${tabs.map(([k, t]) => `<b id="p-${k}" class="${o.tab === k ? 'on' : ''}"${oil ? ' style="font-size:12.5px"' : ''}>${t}</b>`).join('')}</div>${xBtn('right:18px;top:24px')}`;
  let body = '';
  if (o.tab === 'j') body = `<div class="bd" id="sbody" style="top:86px"><div id="reasons">${REASONS.map((r, i) => `<div class="op${o.r === i ? ' on' : ''}" id="r${i}"><u></u>${r()}</div>`).join('')}</div></div>`;
  if (o.tab === 's') {
    const h = kbH(v), y = 84 + h;
    const pics = (o.pics || 0);
    body = `${o.sent ? `<div class="bub" id="bub" style="bottom:${84 + (pics ? 66 : 0) + (o.aud ? 56 : 0)}px">${o.sent}<small>22.12.26 14:32</small></div>` : ''}
      ${o.aud ? `<div class="aud" id="aud" style="bottom:${84 + (pics ? 66 : 0)}px">${ic('play_arrow').replace('<svg', '<svg style="left:22px"')}<i></i><small>0:06</small>${ic('delete').replace('<svg', '<svg style="right:15px"')}</div>` : ''}
      ${Array.from({ length: pics }, (_, i) => `<div class="th" id="pic${i}" style="left:${14 + i * 64}px;bottom:${y}px">${v.tech === 'tel' || v.tech === 'tme' ? THERMO(i + 1) : BOTTLE}<b>${ic('close')}</b></div>`).join('')}
      <div class="msg" id="msg" style="bottom:${12 + h}px"><span class="${val(v, 'msg') ? 'tx' : ''}">${val(v, 'msg') || (v.foc === 'msg' ? '' : L('Digite uma mensagem', 'Type a message'))}${caret(v, 'msg')}</span>${val(v, 'msg') || v.foc === 'msg' ? '' : `<div id="m-pic">${ic('add_photo_alternate')}</div><div id="m-mic">${ic('mic')}</div>`}</div>
      <div class="snd${v.foc === 'msg' ? ' or' : ''}" id="snd" style="bottom:${21 + h}px">${PLANE}</div>`;
  }
  if (o.tab === 'm') body = o.gone ? `<p id="none" style="position:absolute;left:100px;right:100px;top:346px;text-align:center;font:500 16px Roboto">${L('Não há medidas', 'There are no measures')}</p>`
    : `<div style="position:absolute;left:27px;right:27px;top:88px;height:76px;border-radius:15px;overflow:hidden" id="card"><div id="trash" style="${o.sw ? '' : 'visibility:hidden;'}position:absolute;right:0;top:0;bottom:0;width:56px;background:#fb2238;color:#fff;display:grid;place-items:center">${ic('delete')}</div><div style="position:absolute;left:0;top:0;bottom:0;right:${(o.sw || 0) * 56}px;border-radius:15px;background:#e2e2e2;padding:18px;color:#8a8a8a;font:400 14px Roboto"><b style="display:block;font-weight:500;font-size:17px;color:#ff9128;margin-bottom:4px">000025</b>Minimes</div></div>`;
  return sheet(159, o.k, head + body);
}
const pickerSheet = o => sheet(430, o.k, `${xBtn('right:12px;top:14px')}<h4 style="margin:20px 18px 18px;font:500 17px Roboto">${o.t}</h4><div class="gal">${(o.kind === 'thermo' ? [[THERMO(1), 'HM_00001'], [THERMO(2), 'HM_00002']] : o.kind === 'valve' ? [[VALVE.replace('class="ph"', ''), 'IMG_0001']] : [[BOTTLE, 'IMG_0001'], [BOTTLE, 'IMG_0002']]).map(([p, n], i) => `<div id="g${i}">${p}${n}</div>`).join('')}</div>`);

const MAP = (on, d) => `<svg viewBox="0 0 118 118"><defs><clipPath id="mc${d}"><circle cx="59" cy="59" r="56"/></clipPath></defs><g clip-path="url(#mc${d})"><path d="M0 0h118v118H0z" fill="#eef0f2"/><g stroke="#c9ced6" stroke-width="${d ? 1.4 : 2.4}" fill="none"><path d="M0 30 118 60M0 78 118 96M20 0 40 118M62 0 74 118M98 0 88 118M0 100 60 0"/></g>${d ? '' : '<path d="M10 0 46 118M0 66 118 34" stroke="#f3c343" stroke-width="4" fill="none"/>'}</g>${on ? '<circle cx="59" cy="59" r="57" fill="none" stroke="#1b4fa0" stroke-width="2.5"/><path d="M59 80c-9-13-13-19-13-26a13 13 0 0 1 26 0c0 7-4 13-13 26z" fill="#1b4fa0"/><circle cx="59" cy="54" r="5" fill="#fff"/>' : ''}</svg>`;
function dialog(o) {
  const b = (id, t, c = '') => `<div class="ob ${c}" id="${id}">${t}</div>`;
  const use = b('d-use', L('Durante o uso do app', 'While using the app'), 'bl') + b('d-once', L('Apenas esta vez', 'Only this time')) + b('d-no', L('Não permitir', "Don't allow"));
  const H = {
    loc: [ic('location_on'), L('Permitir que o app SEMEQ - DataCollect acesse a localização deste dispositivo?', 'Allow SEMEQ - DataCollect to access this device\'s location?'), `<div class="mapz"><div>${MAP(true, 1)}<b style="font-weight:500">${L('Exata', 'Precise')}</b></div><div>${MAP(false, 0)}${L('Aproximada', 'Approximate')}</div></div>${use}`],
    cam: [ic('photo_camera'), L('Permitir que o app SEMEQ - DataCollect tire fotos e grave vídeos?', 'Allow SEMEQ - DataCollect to take pictures and record video?'), use],
    near: [ic('near_me'), L('Permitir que SEMEQ - DataCollect encontre, conecte-se e determine a posição relativa de dispositivos por perto?', 'Allow SEMEQ - DataCollect to find, connect to and determine the relative position of nearby devices?'), b('d-yes', L('Permitir', 'Allow'), 'bl') + b('d-no', L('Não permitir', "Don't allow"))],
  }[o.t];
  return `${ov(o.k, 0.6)}<div class="dlg" id="dlg" style="transform:translateY(${(1 - o.k) * 110}%)"><div class="dic">${H[0]}</div><h4>${H[1]}</h4>${H[2]}</div>`;
}
const drawer = (o, v) => `${ov(o.k, 0.45)}<div class="drw" id="drw" style="transform:translateX(${(o.k - 1) * 100}%)"><div class="lg">${MARKLOGO}</div>${[['book', L('Manual', 'Manual'), 'man'], ['translate', L('Idioma', 'Language'), 'lang'], ...(o.rest ? [['history', L('Restaurar coleta', 'Restore collection'), 'rest']] : []), ['logout', L('Sair', 'Log out'), 'out']].map(([i, t, id], k) => `<div class="it" id="w-${id}" style="top:${78 + k * 59}px">${ic(i)}${t}</div>`).join('')}<div class="ver" id="w-ver">${L('Versão.: ', 'Version: ')}${o.rest ? '1.12.5' : '1.4.5'}</div><div class="sun" id="w-sun">${ic('light_mode')}</div></div>`;
const summary = o => `${ov(o.k, 0.6)}<div class="sm" id="sm" style="opacity:${o.k};transform:scale(${0.94 + 0.06 * o.k})"><h4>${L('Resumo do envio de óleo', 'Oil sending summary')}</h4><p style="text-align:center;margin-top:8px">${L('Enviadas: 1 | Não enviadas: 1', 'Sent: 1 | Not sent: 1')}</p>
  <div id="sm-ok"><h5><span>${L('Enviadas', 'Sent')}</span>1</h5>${L('Amostra 000025 vinculada e enviada com sucesso.', 'Sample 000025 linked and sent successfully.')}</div><hr>
  <div id="sm-no"><h5><span>${L('Não enviadas', 'Not sent')}</span>1</h5>${L('Amostra 000026 não foi vinculada. Caminho completo: ÁREA A - SETOR A1 - MÁQUINA 01 - BOMBA. Motivo: A amostra não foi cadastrada corretamente no servidor.', 'Sample 000026 was not linked. Full path: AREA A - SECTOR A1 - MACHINE 01 - PUMP. Reason: The sample was not registered correctly on the server.')}</div><hr>
  <div class="rw">${btn('sm-pdf', ic('picture_as_pdf') + L('Exportar', 'Export'))}${btn('sm-x', L('Fechar', 'Close'), 'nb')}</div></div>`;
const shareSheet = o => `${ov(o.k, 0.4)}<div class="dlg" id="share" style="bottom:48px;text-align:left;padding:18px 20px;height:330px;z-index:33;transform:translateY(${(1 - o.k) * 110}%)"><b style="font-weight:500;font-size:16px">${L('1 item', '1 item')}</b><div class="hr" style="margin:16px 0"></div><div style="display:flex;align-items:center;gap:14px" id="sh-f"><span style="width:38px;height:38px;border-radius:11px;background:#e53935;color:#fff;display:grid;place-items:center">${ic('picture_as_pdf')}</span>${L('relatorio_upload_oleo.pdf', 'relatorio_upload_oleo.pdf')}</div><div class="hr" style="margin:16px 0 30px"></div><p style="text-align:center;color:#888;font-size:12px">${L('Não há sugestões de pessoas para compartilhar', 'No suggested people to share with')}</p>
  <div style="display:flex;justify-content:space-between;margin-top:46px;font-size:11px;text-align:center">${[['near_me', 'Quick Share', '#2b6fe0'], ['business', L('Imprimir', 'Print'), '#3a9b8f'], ['bluetooth', 'Bluetooth', '#1d72e8']].map(([i, t, c]) => `<div style="width:80px"><span style="width:40px;height:40px;margin:0 auto 6px;border-radius:50%;background:${c};color:#fff;display:grid;place-items:center">${ic(i)}</span>${t}</div>`).join('')}</div></div>`;

const SHEETS = { filter: filterSheet, sensors: sensorSheet, transmit: transmitSheet, done: doneSheet, panel: panelSheet, picker: pickerSheet, dialog, drawer, summary };
const overlays = v => (v.sheet ? SHEETS[v.sheet.id](v.sheet, v) : '') + (v.top2 ? (v.top2.id === 'share' ? shareSheet(v.top2) : SHEETS[v.top2.id](v.top2, v)).replace(/class="ov"/, 'class="ov" ').replace('id="sheet"', 'id="sheet2" ') : '')
  + (v.toast ? `<div class="toast" id="toast" style="opacity:${v.toast.k}">${v.toast.t}</div>` : '');

// --- the forms ---------------------------------------------------------------------------------------

const phOf = (v, id, ph) => (v.foc === id ? '' : ph || '');
const inp = (v, id, o = {}) => `<div class="inp ${o.c || ''}" id="i-${id}"><span>${esc(val(v, id)) || phOf(v, id, o.ph)}${caret(v, id)}</span>${o.drop ? `<i class="tri k${v.dd === 'i-' + id ? ' up' : ''}"></i>` : ''}${o.drop ? dropList(v, 'i-' + id, o.drop) : ''}</div>`;
const fd = (v, id, label, o = {}) => `<div class="fd" id="fd-${id}"${o.st ? ` style="${o.st}"` : ''}><label>${label}</label>${inp(v, id, o)}</div>`;
const camB = (id, off) => `<div class="cam" id="${id}"${off ? ' style="background:#e5e5e5"' : ''}>${ic('photo_camera')}</div>`;
const saveBar = (v, big) => `<div class="savebar">${btn('save', L('Salvar', 'Save'), big ? 's big2' : 's')}</div>`;
const KINDS = () => [L('Intervenção', 'Intervention'), L('Coleta normal', 'Normal collection'), L('Coleta normal com evidência', 'Normal collection with evidence')];
const CAMS = ['HIKMICRO', 'FLIR'];
const COMPS = {
  tel: () => [L('CABO', 'CABLE'), L('DISJUNTOR', 'CIRCUIT BREAKER'), L('CONTATO', 'CONTACT')],
  tme: () => [L('BOMBA', 'PUMP'), L('MOTOR', 'MOTOR')],
  ult: () => [L('Válvula Esférica', 'Ball Valve'), L('Purgador Termodinâmico', 'Thermodynamic Steam Trap'), L('Conexão Flangeada', 'Flanged Connection')],
};
const compRow = (v, i, c) => `<div class="cmp" id="cmp${i}"><div class="pic">${v.tech === 'ult' ? VALVE.replace('class="ph"', '') : THERMO(c.p)}</div>${esc(c.t)}<b id="cx${i}">${ic('close')}</b></div>`;

function termoForm(v) {
  const el = v.tech === 'tel', fase = f => (v.fases || []).includes(f);
  const opt = el ? '' : ' (Opt.)';
  const temp = fd(v, 'temp', el ? L('Temperatura ambiente', 'Ambient temperature') : L('Temp ambiente', 'Ambient temp') + opt);
  const wind = fd(v, 'wind', L('Velocidade do vento', 'Wind speed'), { ph: 'm/s', drop: ['3', '5', '7'] });
  const load = fd(v, 'load', L('Carga Estimada', 'Estimated Load') + opt, { drop: ['40', '50', '90'] });
  const cam = fd(v, 'cam', L('Tipo de câmera', 'Camera type'), { drop: CAMS });
  return `<div class="fm">${fd(v, 'kind', L('Tipo de Coleta', 'Collection Type'), { drop: KINDS() })}<div class="hr"></div>
    ${el ? `<div class="rw">${cam}${temp}</div><div class="rw">${load}${wind}</div>` : `<div class="rw">${cam}${wind}</div><div class="rw">${load}${temp}</div>`}
    ${fd(v, 'obs', L('Observação', 'Notes'))}<div class="hr"></div>
    ${el ? `<div class="ph3" id="phases">${['R', 'S', 'T'].map(f => `<div id="ph-${f}">${f}<div class="cb o${fase(f) ? ' on' : ''}">${fase(f) ? ic('check') : ''}</div></div>`).join('')}</div>${['R', 'S', 'T'].filter(fase).map(f => `<div class="rw" id="cv-${f}">${fd(v, 'cur' + f, `${L('Corrente', 'Current')} ${f}`)}${fd(v, 'vol' + f, `${L('Tensão', 'Voltage')} ${f}`, { drop: ['127', '220', '380'] })}</div>`).join('')}` : ''}
    <div class="rw">${fd(v, 'tg', L('Termograma n°', 'Thermogram no.'))}${camB('b-cam')}</div>
    <div class="rw">${fd(v, 'comp', L('Componente', 'Component'), { drop: COMPS[v.tech]() })}${fd(v, 'desc', L('Descrição', 'Description'))}</div>
    ${btn('add', L('Adicionar Componente', 'Add Component'), 'gr s')}${(v.comps || []).map((c, i) => compRow(v, i, c)).join('')}</div>`;
}
function ultraForm(v) {
  return `<div class="fm">${fd(v, 'comp', L('Componente', 'Component'), { drop: COMPS.ult() })}${fd(v, 'spec', L('Especificação', 'Specification'), { drop: ['air', 'steam', 'gas'] })}
    <div class="img" id="img">${v.photo ? `${VALVE}<div class="rb" style="left:4px">${ic('edit')}</div><div class="rb" style="left:42px">${ic('photo_camera')}</div>` : `${ic('image')}${L('Selecionar uma imagem', 'Select an image')}`}</div>
    ${fd(v, 'fail', L('Falha encontrada', 'Failure found'), { ph: v.photo ? L('Anote aqui a falha encontrada', 'Write here the failure found') : '' })}
    <div class="rw">${fd(v, 'db', L('Decibéis', 'Decibels'))}${fd(v, 'tag', 'Tag', { ph: v.photo ? L('Tag exemplo', 'Example tag') : '' })}</div>
    ${fd(v, 'loc', L('Localização da falha', 'Location of the failure'), { ph: v.photo ? L('Anote aqui onde foi encontrada a falha', 'Write here where the failure was found') : '' })}
    ${fd(v, 'obs', L('Observação', 'Notes'), { ph: v.photo ? L('Anote aqui alguma informação relevante', 'Write here any relevant information') : '' })}
    ${btn('add', L('Adicionar Componente', 'Add Component'), 'gr s')}<div class="hr" style="margin-top:14px"></div>${(v.comps || []).map((c, i) => compRow(v, i, c)).join('')}</div>`;
}
function checkForm(v) {
  const a = v.ans || {};
  const yn = (i, k, t) => `<div class="an" id="q${i}${k}"><div class="cb o${a[i] === k ? ' on' : ''}">${a[i] === k ? ic('check') : ''}</div>${t}</div>`;
  return `<div class="fm" style="padding-top:28px">${QUESTIONS.map((q, i) => `<div class="qs" id="q${i}">${q()}<div class="rw">${yn(i, 'y', L('Sim', 'Yes'))}${yn(i, 'n', L('Não', 'No'))}</div>${a[i] === 'y' ? `<div style="margin-top:9px">${fd(v, 'obs' + i, L('Observação', 'Notes'))}<div class="fd" style="margin:0"><label>${L('Evidências', 'Evidence')}</label><div class="evd" id="evd${i}">${v.ev ? `<div class="th" id="evpic" style="left:12px;top:12px;width:80px;height:80px">${BOTTLE}<b>${ic('close')}</b></div>` : ''}<div class="plus" id="plus${i}">${ic('add')}</div>${v.evm ? `<div class="mn2" id="evm"><div id="ev-g">${ic('image')}${L('Galeria', 'Gallery')}</div><div id="ev-c">${ic('photo_camera')}${L('Câmera', 'Camera')}</div></div>` : ''}</div></div></div>` : ''}</div>`).join('')}</div>`;
}

// --- the screens --------------------------------------------------------------------------------------

const APPS = () => [['DataCollect', L('Produtividade', 'Productivity'), '#e8641b', '15 MB'], ['SmartSync', L('Negócios', 'Business'), '#123a86', ''], ['Results', L('Produtividade', 'Productivity'), '#2508e6', ''], ['iSync', L('Ferramentas', 'Tools'), '#b9b9bb', '9,8 MB']];
const appIcon = (c, st = '') => `<div class="ai" style="background:${c};${st}"><i class="lgo"></i></div>`;
const storeNav = `<div class="stn">${[['sports_esports', () => L('Jogos', 'Games')], ['apps', () => 'Apps'], ['search', () => L('Pesquisa', 'Search')], ['bookmark', () => L('Livros', 'Books')]].map(([i], k) => `<div class="${k === 2 ? 'on' : ''}">${ic(i)}@${k}</div>`).join('')}</div>`;
const sNav = () => ['Jogos|Games', 'Apps|Apps', 'Pesquisa|Search', 'Livros|Books'].reduce((h, t, k) => h.replace('@' + k, L(...t.split('|'))), storeNav);

const loginField = (v, id, icon, ph, eye) => `<div class="sel" id="i-${id}" style="height:52px;margin:0 28px 14px;padding:0 14px"><span style="flex:none;display:contents">${ic(icon)}</span><span style="color:${val(v, id) ? '#333' : '#999'};font-size:13.5px;letter-spacing:.4px">${val(v, id) ? (id === 'pass' ? '•'.repeat(val(v, id).length) : esc(val(v, id))) : phOf(v, id, ph)}${caret(v, id)}</span>${eye ? ic('visibility_off').replace('<svg', '<svg style="margin:0"') : ''}</div>`;

const SCREENS = {
  store(v) {
    return `<div class="sto">${stat(true)}<div class="back" style="top:44px;left:12px">${ic('arrow_back')}</div><div id="s-q" style="position:absolute;left:44px;top:42px;width:225px;height:32px;line-height:32px;font-size:15px;padding-left:7px">${val(v, 'q') || (v.foc === 'q' ? '' : `<span style="color:#80868b">${L('Pesquisar apps e jogos', 'Search apps and games')}</span>`)}${caret(v, 'q')}</div>
      <div style="position:absolute;right:15px;top:45px;display:flex;gap:20px">${ic('search')}${ic('mic')}</div><div style="position:absolute;left:0;right:0;top:82px;height:1px;background:#d9dbe0"></div>
      ${v.found ? APPS().map(([n, c, col, mb], i) => `<div class="ap" id="app${i}" style="top:${90 + i * 79}px;height:66px">${appIcon(col)}<h5>SEMEQ - ${n}</h5><p style="top:23px">Dev SEMEQ • ${c}</p><p style="top:42px">${i === 0 ? `${mb} &nbsp;↓ ${L('Mais de 100', '100+')}` : mb || L('Instalado', 'Installed')}</p><div class="rd">${ic('expand_more')}</div></div>`).join('') : ''}
      ${sNav()}</div>`;
  },
  app(v) {
    const row = (a, b) => `<div style="flex:1;text-align:center;font-size:11px;line-height:17px"><b style="font-weight:500;font-size:12px;display:block">${a}</b>${b}</div>`;
    const mini = (l, w) => `<div style="position:absolute;left:${l}px;top:311px;width:${w}px;height:153px;border-radius:5px;overflow:hidden;border:1px solid #ddd;background:#fff"><div style="height:52px;background:#0b3b8f;padding:16px 6px"><i class="lgo" style="display:block;height:18px"></i></div><div style="margin:14px 8px 6px;height:8px;border-radius:4px;background:#e2e2e2"></div><div style="margin:0 8px 8px;height:8px;border-radius:4px;background:#e2e2e2"></div><div style="margin:0 8px;height:9px;border-radius:4px;background:#ef7a1f"></div></div>`;
    const inst = v.inst == null ? btn('inst', L('Instalar', 'Install')) : v.inst < 100 ? `<div class="bar" id="inst" style="height:38px"><i style="width:${v.inst}%;background:#0b57d0"></i></div>` : btn('inst', L('Abrir', 'Open'));
    return `<div class="sto">${stat(true)}<div class="back" style="top:44px;left:12px">${ic('arrow_back')}</div><div style="position:absolute;right:14px;top:45px">${ic('more_vert')}</div>
      <div id="a-head" style="position:absolute;left:18px;top:88px;width:324px;height:76px">${appIcon('#e8641b', 'width:66px;height:66px;margin:4px')}<h3 style="position:absolute;left:92px;top:8px;font:400 21px Roboto;white-space:nowrap">SEMEQ - DataCollect</h3><p style="position:absolute;left:92px;top:38px;color:#0b57d0;font:500 13px Roboto">Dev SEMEQ</p></div>
      <div style="position:absolute;left:12px;right:12px;top:188px;display:flex">${row('15 MB', 'Download')}${row(L('Mais de 100', '100+'), 'Downloads')}${row(L('Livre', 'Everyone'), L('Classificação', 'Rating'))}</div>
      <div style="position:absolute;left:22px;right:22px;top:257px;--or:#0b57d0" class="iw">${inst.replace('class="btn ', 'style="height:37px;font-size:13.5px" class="btn ')}</div>${mini(22, 70)}${mini(103, 70)}${mini(184, 190)}
      <p style="position:absolute;left:22px;top:492px;font:500 16px Roboto">${L('Sobre este app', 'About this app')}</p><p style="position:absolute;left:22px;top:528px;font-size:13px;color:#5f6368">${L('Aplicativo de coleta da SEMEQ.', 'Collection app by SEMEQ.')}</p><p style="position:absolute;left:22px;top:579px;padding:6px 14px;border:1px solid #c4c7cc;border-radius:7px;font-size:13px">${L('Produtividade', 'Productivity')}</p><p style="position:absolute;left:22px;top:640px;font:500 16px Roboto">${L('Segurança dos dados', 'Data safety')}</p>${sNav()}</div>`;
  },
  login(v) {
    // with the keyboard up, the page goes up only when a field would be under it
    const e = v.ent, up = e && v.kb ? v.kk * 110 : 0;
    return `${stat()}<div style="position:absolute;left:0;right:0;top:${-up}px;height:248px;background:var(--bar);border-radius:0 0 38px 38px"><i class="lgo" style="position:absolute;left:34px;right:34px;top:${e ? 86 : 100}px;height:52px"></i>${e ? `<p id="ent-t" style="position:absolute;left:90px;right:90px;top:206px;text-align:center;color:#fff;font:600 16px Inter">${L('Modo empresarial', 'Corporate mode')}</p>` : ''}</div>
      <div style="position:absolute;left:0;right:0;top:${268 - up}px;bottom:0"><p style="text-align:center;font:400 17px/22px Inter;margin-bottom:${e ? 17 : 19}px"><b style="font-weight:600">${L('Bem-vindo!', 'Welcome!')}</b><br>${L('Entre para continuar', 'Log in to continue')}</p>
      ${e ? `<div id="ent-card" style="position:relative;margin:0 28px 17px;height:${v.cfg ? 74 : 122}px;border-radius:18px;border:1.5px solid ${v.cfg ? '#35a853' : '#f28833'};background:#e5e5e5;padding:${v.cfg ? 14 : 17}px 12px 0 82px"><span style="position:absolute;left:14px;top:${v.cfg ? 9 : 33}px;width:54px;height:54px;border-radius:12px;background:#0b103d;color:#fff;display:grid;place-items:center">${v.cfg ? ic('check') : ic('qr_code_2')}</span><b style="font:600 13.5px/20px Inter;display:block">${L('Configuração empresarial', 'Corporate setup')}</b><span style="font-size:12px;line-height:20px;color:#888">${v.cfg ? L('Configuração concluída.', 'Setup finished.') : L('Toque para escanear o QR Code', 'Tap to scan the QR Code')}</span></div>` : ''}
      ${loginField(v, 'user', 'person', L('Usuário', 'User'))}${loginField(v, 'pass', 'lock', L('Senha', 'Password'), true)}
      <div class="btn${e && !v.cfg ? ' off' : ''}" id="enter" style="margin:0 28px;height:51px;font:600 21px Inter">Login</div>
      ${e && !v.cfg ? `<p style="margin:8px 40px 0;text-align:center;font-size:12px;line-height:22px;color:#f28833">${L('Configure o modo empresarial para liberar o login.', 'Set up the corporate mode to release the login.')}</p>` : ''}
      <p style="text-align:center;margin-top:${e ? 18 : 26}px"><u id="mode" style="font:600 12px Inter;padding:4px">${e ? L('Voltar ao modo normal', 'Back to the normal mode') : L('mudar para o modo empresarial', 'switch to the corporate mode')}</u></p>
      ${v.sure ? `<p id="sure" style="margin:8px 46px 0;text-align:center;font-size:12px;line-height:22px;color:#777">${L('Tem certeza que deseja entrar no modo empresarial? Clique novamente no botão acima.', 'Are you sure you want to enter the corporate mode? Tap the button above again.')}</p>` : ''}</div>`;
  },
  qrent(v) {
    return `${stat()}<div class="hd" style="height:92px"><div class="back" style="top:50px;left:14px">${ic('arrow_back')}</div><b style="position:absolute;left:54px;top:36px;font:600 22px/26px Inter">${L('Configuração<br>empresarial', 'Corporate<br>setup')}</b></div><div style="position:absolute;left:0;right:0;top:92px;height:68px;background:#e8e8e8;display:grid;place-items:center;text-align:center;padding:0 16px;font:500 15px/21px Inter">${L('Escaneie o QR Code de configuração empresarial', 'Scan the corporate setup QR Code')}</div>
      <div style="position:absolute;left:0;right:0;top:160px;bottom:0;background:#0a0a0a"><div id="aim" style="position:absolute;left:36px;top:196px;width:288px;height:202px;border:1.5px solid #ddd;overflow:hidden">${v.code ? QR(`position:absolute;left:${74 + (1 - v.code) * 60}px;top:${32 + (1 - v.code) * 80}px;width:138px;opacity:${v.code}`) : ''}</div><p style="position:absolute;left:0;right:0;top:408px;text-align:center;color:#fff;font-size:14px">${L('Posicione aqui', 'Place it here')}</p></div>`;
  },
  home(v) {
    const u = v.tab === 'u', t = TECH[v.tech], sel = (id, i, x, opts) => `<div class="sel" id="h-${id}">${ic(i)}<span>${x}</span><i class="tri"></i>${dropList(v, 'h-' + id, opts || [])}</div>`;
    const c = v.cnt || ['0/0', '0/0', '0/0'];
    return `${stat()}<div class="hd"><div class="bg" id="menu">${ic('menu')}</div><div class="hi">${u ? 'Upload' : L('Olá', 'Hello')}<br>${u ? t.name() : USER}</div></div><div class="tabs2"><b id="t-d" class="${u ? '' : 'on'}">Download</b><b id="t-u" class="${u ? 'on' : ''}">Upload</b></div>
      ${u ? `<div class="hb"><div class="cnt" id="c0">${t.count()}<b>${c[0]}</b></div><div class="cnt" id="c1">${L('Justificativas', 'Justifications')}<b>${c[1]}</b></div><div class="cnt" id="c2">${L('Sensitivas', 'Sensitives')}<b>${c[2]}</b></div><div id="prog"><p class="pg">${L('Progresso', 'Progress')}</p><div class="bar"><i style="width:${v.p || 0}%"></i></div></div>${v.p ? `<span class="pct">${Math.round(v.p)}%</span>` : ''}<div class="btn big${v.p ? ' off' : ''}" id="send" style="position:absolute;left:14px;right:14px;bottom:30px">${v.p >= 100 ? `${L('Enviado', 'Sent')} ${ic('check')}` : L('Enviar dados', 'Send data')}</div></div>`
        : `<div class="hb">${sel('corp', 'business', v.corp || L('Corporação', 'Corporation'), ['SEMEQ'])}${sel('plant', 'location_on', v.plant || L('Planta', 'Site'), [PLANT, L('PLANTA DEMO', 'DEMO SITE')])}${sel('tech', 'settings', v.t || L('Técnica', 'Technique'), [TECH.vib, TECH.oil, TECH.tmp, TECH.ult, TECH.sen].map(x => x.name()))}${v.mode != null ? sel('mode', 'settings', v.mode || L('Modo', 'Mode'), [L('ELÉTRICA', 'ELECTRICAL'), L('MECÂNICA', 'MECHANICAL')]) : ''}
          ${v.dl != null ? `<div id="dl-p" style="position:absolute;left:28px;right:28px;bottom:112px"><div class="bar" style="height:20px"><i style="width:${v.dl}%"></i></div></div>` : ''}<div class="btn${v.dl != null ? ' off' : ''}" id="dl" style="position:absolute;left:28px;right:28px;bottom:42px">Download</div></div>`}`;
  },
  tree(v) { return `${stat()}${techHead(v, treeActs(v))}<div class="wh" id="tree"><div class="bd" id="body">${tree(v)}</div></div>`; },
  points(v) {
    const p = v.pts || {}, row = (id, t, sub) => `<div class="ck${sub ? ' s' : ''}" id="k-${id}"><div class="cb${p[id] ? ' on' : ''}">${p[id] ? ic('check') : ''}</div>${t}${sub ? '' : ic(id === 'p1' || v.exp2 ? 'expand_less' : 'expand_more')}</div>`;
    return `${stat()}${techHead(v, treeActs(v))}<div class="wh"><div style="padding-top:22px"><div class="pc" id="pc1">${row('p1', 'M1OC')}${row('v', 'V', 1)}${row('h', 'H', 1)}${row('a', 'A', 1)}</div><div class="pc" id="pc2">${row('p2', 'M2OC')}</div></div><div class="foot">${btn('pick-j', L('Selecione a justificativa', 'Select the justification'), 's')}</div></div>`.replace('class="btn s" id="pick-j"', 'class="btn" style="height:46px;font-size:18px" id="pick-j"');
  },
  scan(v) {
    const kb = v.mode === 'k', smp = v.what === 's';
    const txt = smp ? L('Escaneie o código de barras ou QRCode da amostra', 'Scan the barcode or QR code of the sample') : L('Escaneie o código de barras ou QRCode do equipamento', 'Scan the barcode or QR code of the asset');
    return `<div class="hd" style="height:36px"></div>${stat()}<div style="position:absolute;left:0;right:0;top:36px;bottom:44px;background:${kb ? '#fff' : '#9a9a9a'}"></div><div class="back" style="top:47px;left:22px;color:#111">${ic('arrow_back')}</div>
      <div id="s-cam" style="position:absolute;left:72px;top:95px;width:36px;height:36px;color:${kb ? '#555' : '#222'}">${BARS.replace('class="ic"', 'style="width:36px;height:36px" class="ic"')}</div><div id="s-kbd" style="position:absolute;left:252px;top:95px;width:36px;height:36px;color:${kb ? '#111' : '#eee'}"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="14" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M11 13h2.5v2.5H11zM15 13h2.5v2.5H15zM19 13h2.5v2.5H19zM23 13h2.5v2.5H23zM11 17h2.5v2.5H11zM15 17h2.5v2.5H15zM19 17h2.5v2.5H19zM23 17h2.5v2.5H23zM14 21.5h8.5V24H14z" fill="currentColor"/></svg></div>
      ${kb ? `<div style="position:absolute;left:0;right:0;top:172px;text-align:center"><b style="font:500 23px ${'Jost'}">${L('Insira os números de código', 'Enter the code numbers')}</b><p style="margin-top:4px;font-size:14px">${L('Os números devem estar próximos ao código', 'The numbers should be close to the code')}</p><div class="inp lv" id="i-code" style="margin:26px 52px 0"><span style="text-align:center">${val(v, 'code')}${caret(v, 'code')}</span></div></div><div class="btn" id="next" style="position:absolute;left:74px;right:74px;height:46px;bottom:${88 + kbH(v) * 0.85}px">${L('Próximo', 'Next')}</div>`
        : `<p style="position:absolute;left:14px;right:14px;top:146px;text-align:center;font:500 16px/22px Jost">${txt}</p><div class="camv"><div class="hole" id="aim" style="top:133px;height:288px">${v.code ? (smp ? BARC(`left:${30 + (1 - v.code) * 60}px;top:${90 + (1 - v.code) * 90}px;width:228px;opacity:${v.code}`, '000025') : QR(`left:${74 + (1 - v.code) * 60}px;top:${74 + (1 - v.code) * 90}px;width:140px;opacity:${v.code}`)) : ''}<u></u></div></div>`}`;
  },
  sample(v) {
    const ok = val(v, 'smp') && v.at != null;
    return `<div class="hd" style="height:36px"></div>${stat()}<div class="back" style="top:47px;left:22px;color:#111">${ic('arrow_back')}</div><div style="position:absolute;left:19px;right:18px;top:90px;font-size:17.5px;line-height:26.7px"><div id="s-where">${L('Área: ÁREA A', 'Area: AREA A')}<br>${L('Setor: SETOR A1', 'Sector: SECTOR A1')}<br>${L('Conjunto: MÁQUINA 01', 'Set: MACHINE 01')}<br>${L('Equipamento: MOTOR', 'Asset: MOTOR')}</div>
      <div id="s-smp" style="margin-top:9px">${L('Amostra', 'Sample')}<div class="rw" style="gap:18px">${`<div class="inp lv" id="i-smp" style="flex:1"><span>${val(v, 'smp')}</span></div>`}<div class="cam" id="b-cam" style="width:46px;height:46px;margin:0">${ic('photo_camera')}</div></div></div>
      <div id="s-at" style="margin-top:14px">${L('Qual foi o ponto da coleta?', 'Where was it collected?')}<div style="margin-top:12px">${SAMPLE_AT().map((t, i) => `<span class="chip${v.at === i ? ' on' : ''}" id="at${i}">${t}</span>`).join('')}</div></div></div>
      <div style="position:absolute;left:19px;right:34px;bottom:100px;font-size:17.5px;line-height:22px">${L('Deseja vincular esta amostra ao equipamento?', 'Link this sample to the asset?')}<div class="rw" style="gap:18px;margin-top:10px">${btn('no', L('Não', 'No'), 'gr s" style="flex:1;height:46px;border-radius:23px')}${btn('yes', L('Sim', 'Yes'), `s${ok ? '' : ' off'}" style="flex:1;height:46px;border-radius:23px`)}</div></div>`;
  },
  base(v) {
    const dt = (id, t) => `<div id="d-${id}" style="display:flex;align-items:center;justify-content:space-between;height:46px;border-top:2px solid #e4e0ea;font-size:17px"><span>${t}</span><span style="display:flex;gap:10px;align-items:center">${val(v, id) || '22/12/2026'}<b style="color:#ff9128">${ic('edit_calendar')}</b></span></div>`;
    return `${stat()}${techHead(v)}<div class="wh"><div class="bd" id="body" style="bottom:${kbH(v)}px"><div style="padding:36px 18px 20px;--fs:17px" class="big1"><div class="rw" style="gap:20px"><div class="fd" id="fd-smp"><label style="font-size:17px">${L('Amostra', 'Sample')}</label>${inp(v, 'smp', { c: 'lv' })}</div><div class="cam" id="b-cam" style="width:44px;height:44px;margin-top:14px">${ic('photo_camera')}</div></div>
      ${fd(v, 'lot', L('Lote', 'Batch'), { c: 'hi2' })}${fd(v, 'mkr', L('Fabricante', 'Manufacturer'), { c: 'hi2', drop: [L('GENÉRICO', 'GENERIC'), L('FABRICANTE 01', 'MANUFACTURER 01')] })}${fd(v, 'lub', L('Lubrificante', 'Lubricant'), { c: 'hi2', drop: ['MINERAL OIL - ISO VG 68', 'MINERAL OIL - ISO VG 100'] })}
      <div style="height:8px"></div>${dt('fab', L('Fabricação:', 'Manufactured:'))}${dt('due', L('Validade:', 'Expires:'))}<div style="border-top:2px solid #e4e0ea;height:22px"></div>${btn('send', L('Enviar dados', 'Send data'), 'big')}</div></div></div>`;
  },
  track(v) {
    const p = v.pg || 1, sel = v.pick || [], SM = ['000027', '000026', '000025'];
    const card = (n, on, i) => `<div class="card${on ? ' on' : ''}" id="cd${i}"><b>${n}</b>-<br><span style="display:block;margin-top:8px">SEMEQ - ${PLANT}</span>${ic('info')}</div>`;
    const tf = (id, t, icon) => `<div id="tf-${id}"><p class="tl">${t}</p><div class="tf" id="i-${id}" style="position:relative"><span style="${val(v, id) ? 'color:#333' : ''}">${val(v, id)}${caret(v, id)}</span>${icon}${id === 'car' ? dropList(v, 'i-car', [L('CORREIOS', 'POST OFFICE'), L('TRANSPORTADORA 01', 'CARRIER 01')]) : ''}</div></div>`;
    const body = p === 1 ? `<h3 style="margin-bottom:10px">${L('Selecionar amostras', 'Select samples')}</h3><div id="cards">${SM.map((n, i) => card(n, sel.includes(i), i)).join('')}</div>`
      : p === 2 ? `<h3 style="margin-bottom:16px">${L('Inserir dados do pacote', 'Enter the package data')}</h3>${tf('car', L('Transportadora', 'Carrier'), '<i class="tri" style="border-top-color:#333"></i>')}${tf('code2', L('Inserir código de rastreio', 'Enter the tracking code'), '')}${tf('date', L('Data', 'Date'), ic('calendar_month'))}`
        : `<h3 style="margin-bottom:12px">${L('Revisar pacote', 'Review the package')}</h3><div id="rev" style="font:600 12px/27px Inter;margin-bottom:8px">${L('Transportadora: CORREIOS', 'Carrier: POST OFFICE')}<br>${L('Rastreio', 'Tracking')}: 1234abcd5678<br>${L('Data', 'Date')}: 22/12/2026</div>${sel.map(i => card(SM[i], false, i)).join('')}`;
    const go = [L('Criar Novo Pacote', 'Create New Package'), L('Próximo', 'Next'), L('Enviar Pacote', 'Send Package')][p - 1];
    return `${stat()}<div class="hd"><div class="back" id="back" style="top:52px;left:20px">${backB.match(/<svg.*svg>/)[0]}</div><b style="position:absolute;left:55px;top:50px;font:600 22px Inter">Tracking</b></div><div class="wh" style="top:98px;padding:20px 17px 0">${body}<div class="btn" id="go" style="position:absolute;left:17px;right:17px;bottom:${p === 2 && v.kb ? 240 : 17}px">${go}</div></div>`;
  },
  form(v) {
    const t = v.tech === 'ult' ? `<b style="position:absolute;left:44px;top:41px;font:400 21px Jost">${L('Ultrassom', 'Ultrasound')}</b>` : `<div class="l2">${v.tech === 'sen' ? TECH.sen.name() : TECH[v.tech].name()}<br><span style="font-size:18px">MOTOR</span></div>`;
    const top = v.tech === 'ult' ? 84 : 154, big = v.tech === 'sen';
    return `${stat()}<div class="hd">${backB}${t}</div><div class="wh" style="top:${top}px"><div class="bd" id="body" style="bottom:${Math.max(kbH(v), big ? 72 : 62)}px">${v.tech === 'ult' ? ultraForm(v) : v.tech === 'sen' ? checkForm(v) : termoForm(v)}</div><div class="savebar"><div class="btn s" id="save" style="${big ? 'height:46px;border-radius:23px;font:600 20px Inter' : ''}">${L('Salvar', 'Save')}</div></div></div>`;
  },
};

const WHITE_NAV = { store: 1, app: 1, scan: 1, sample: 1 };
const layer = (v, st = '') => `<div class="ly ${v.th}" style="${st}">${SCREENS[v.scr](v)}${keyboard(v)}${overlays(v)}${nav(!!v.kb)}</div>`;
function PAGE(s) {
  const moving = s.prev && s.nk < 1;
  return {
    html: `<div id="phone"><div id="scr">${layer(s.v, moving ? `z-index:2;transform:translateX(${(1 - s.nk) * 100 * s.dir}%);box-shadow:0 0 20px rgba(0,0,0,.4)` : '')}${moving ? layer(s.prev) : ''}<div id="notch"></div></div></div>`,
    path: '/', title: 'DataCollect',
  };
}

// --- the sign of a touch: a disc that closes on the point and leaves as a ring; a long press fills a ring; a
// drag carries the disc
const STAGE = (() => {
  const el = document.createElement('div');
  el.style.cssText = 'position:absolute;inset:0;z-index:8;pointer-events:none';
  document.getElementById('screen').append(el);
  return {
    // the boxes stay beside the phone, never over it
    out: { left: 566, right: 970 },
    paint(s, vt) {
      const e = s.tap;
      let h = '';
      if (e && vt >= e.t0) {
        const dt = vt - e.t0, m = clamp01((dt - 260) / e.hold), dn = 260, x = e.x + (e.dx || 0) * m, y = e.y + (e.dy || 0) * m;
        const c = (r, w, a, f = 0) => `<circle cx="${x}" cy="${y}" r="${r}" fill="rgba(255,255,255,${f})" stroke="#0a1c50" stroke-width="${w + 3}" opacity="${a * 0.5}"/><circle cx="${x}" cy="${y}" r="${r}" fill="rgba(60,180,255,${f})" stroke="#38bdf8" stroke-width="${w}" opacity="${a}"/>`;
        if (dt < dn) h = c(34 - 18 * easeOut(dt / dn), 2.5, dt / dn, 0.25);
        else if (dt < dn + e.hold) {
          h = c(16, 2.5, 1, 0.4);
          if (e.long) { const p = 2 * Math.PI * 27; h += `<circle cx="${x}" cy="${y}" r="27" fill="none" stroke="#0a1c50" stroke-opacity=".45" stroke-width="7"/><circle cx="${x}" cy="${y}" r="27" fill="none" stroke="#f2b944" stroke-width="4.5" stroke-dasharray="${p * m} ${p}" transform="rotate(-90 ${x} ${y})"/>`; }
        } else { const u = (dt - dn - e.hold) / 460; if (u < 1) h = c(16 + 30 * easeOut(u), 4 * (1 - u) + 0.5, 1 - u); }
        if (h) h = `<svg width="1536" height="864" style="position:absolute;inset:0">${h}</svg>`;
      }
      if (el.innerHTML !== h) el.innerHTML = h;
    },
  };
})();
