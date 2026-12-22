// The manual panel beside the animation: for the step on screen, its part,
// what the step is for, the actions in order (the one the animation is
// performing is highlighted, the ones before it are ticked), explanatory
// figures and the tip / caution boxes. Also the "3 months later" interlude
// drawn over the scene. Both are pure functions of the director state, so
// scrubbing back and forth keeps them in step with the animation.

const PARTS_M = [
  { from: 0, n: 1, name: `Preparar o notebook (${OS_NAMES[OS]})`, color: '#f472b6' },
  { from: PARTF, n: 2, name: TECNICO ? 'Factory: baixar os arquivos' : 'Factory: gerar os builds', color: '#f28832' },
  { from: PART1, n: 3, name: 'Preparar o servidor', color: '#f2b944' },
  { from: PART2, n: 4, name: 'Instalar o appliance', color: '#4f8bff' },
  { from: PART3, n: 5, name: 'Primeiro acesso à console', color: '#22c55e' },
  { from: PART4, n: 6, name: 'Colocar o OnPremise no ar', color: '#a78bfa' },
  { from: PART5, n: 7, name: 'Se precisar: recuperar a senha da console', color: '#38bdf8' },
];
const partOf = i => PARTS_M.filter(p => i >= p.from).pop();

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// code longer than 32 characters (file names with a build id) may wrap
const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`(.+?)`/g, (m, c) => c.length > 32 ? `<code class="long">${c}</code>` : `<code>${c}</code>`);

const FIGURES = {
  dns: () => `
    <div class="fig">
      <h3>Como o nome vira endereço (DNS)</h3>
      <div class="flow">
        <div class="node"><b>Computador do usuário</b><span>digita <code>${SITE_DOMAIN}</code></span></div>
        <div class="arr">pergunta: “qual é o IP deste nome?”</div>
        <div class="node dns"><b>Servidor DNS da empresa</b><span>registro A: <code>${SITE_DOMAIN}</code> → <code>${IP}</code></span></div>
        <div class="arr">responde: <code>${IP}</code></div>
        <div class="node srv"><b>Appliance OnPremise</b><span><code>${IP}</code></span></div>
      </div>
      <p><b>O que pedir à TI do cliente:</b> criar no DNS interno um registro do tipo <b>A</b> com o nome escolhido apontando para o IP fixo do servidor.</p>
    </div>`,
  license: () => `
    <div class="fig">
      <h3>O que acontece quando a licença vence</h3>
      <div class="lic">
        <div class="seg ok"><b>Licença ativa</b><span>tudo funciona</span></div>
        <div class="seg grace"><b>+7 dias</b><span>ainda funciona</span></div>
        <div class="seg off"><b>Serviços parados</b><span>até ativar outra</span></div>
      </div>
      <h3>Cor da aba Licenses</h3>
      <ul class="legend">
        <li><i style="background:#80b2ff"></i>ponto azul: licença ativa</li>
        <li><i style="background:#edcf8a"></i>amarelo: vence em menos de 7 dias</li>
        <li><i style="background:#f2b075"></i>laranja: vence em menos de 48 horas</li>
        <li><i style="background:#f0b4b4"></i>vermelho: sem licença ou vencida</li>
      </ul>
    </div>`,
  install: () => `
    <div class="fig">
      <h3>As 5 fases da instalação (Activity)</h3>
      <ol class="phases">
        <li><b>Upload</b> prepara o pacote recebido</li>
        <li><b>Verify</b> confere e descompacta o pacote</li>
        <li><b>Install</b> liga os serviços da nova versão</li>
        <li><b>Check</b> confere se a nova versão ficou saudável. Se não ficar, a console volta sozinha para a situação anterior</li>
        <li><b>Done</b> pronto para uso</li>
      </ol>
    </div>`,
  retention: () => `
    <div class="fig">
      <h3>Quais backups ficam guardados</h3>
      <table class="ret">
        <tr><td>Últimos 7 dias</td><td>1 por dia</td></tr>
        <tr><td>Últimas 4 semanas</td><td>1 por semana</td></tr>
        <tr><td>Últimos 12 meses</td><td>1 por mês</td></tr>
      </table>
      <p>Por isso, depois de 3 meses, cada parte tem <b>${RETAINED.length} datas</b> na lista: os últimos dias, alguns domingos e o último dia de cada mês. São ${RETAINED.length * 4} backups no total, contando as 4 partes (os 3 da lista mais os certificados). Essas são as regras padrão do OnPremise.</p>
    </div>`,
};

const END_BOX = `
  <div class="box end"><b>Instalação concluída</b>
    <ul>
      <li>OnPremise no ar e Portal aberto como <b>admin</b>.</li>
      <li>Cadastre os usuários do cliente no Portal dentro das 72 horas.</li>
      <li>Renove a licença antes do vencimento: os dias se somam.</li>
    </ul>
  </div>`;

const guideOf = i => STEPS[i].guide || GUIDES[STEPS[i].title] || {};

// where the arrows are taking the playback: step, and the action it parks on
function destLabel(dest) {
  const g = guideOf(dest.step);
  if (dest.end) return 'fim da etapa: todos os itens concluídos';
  if (dest.act >= 0 && g.steps && g.steps[dest.act]) return `item ${dest.act + 1}: ${md(g.steps[dest.act])}`;
  return 'início da etapa';
}

function navBanner(i, nv) {
  const d = nv.dest, fwd = nv.dir > 0;
  const other = d.step !== i ? `<div class="g-nav-step">Etapa ${d.step + 1}: ${esc(STEPS[d.step].title)}</div>` : '';
  return `<div class="g-nav ${fwd ? 'fwd' : 'rev'}">
    <b>${fwd ? '▶▶ Avançando até' : '◀◀ Voltando até'}</b>${other}
    <div class="g-nav-it">${destLabel(d)}</div>
    <div class="g-nav-track"><i id="g-nav-bar"></i></div>
  </div>`;
}

// nv: null, or { dir, dest } while the arrows drive the playback. The items
// the playback still has to go through get the trail; the one it stops on
// is marked "para aqui"
function guideHTML(i, act, atEnd, nv) {
  const s = STEPS[i];
  const g = guideOf(i);
  const part = partOf(i);
  const inPart = STEPS.filter((_, k) => partOf(k) === part).length;
  const posInPart = i - part.from + 1;
  let h = nv ? navBanner(i, nv) : '';
  h += `<div class="g-part" style="--c:${part.color}"><span>Parte ${part.n} de ${PARTS_M.length}</span>${esc(part.name)}</div>`;
  h += `<div class="g-head" style="--c:${part.color}"><i>${i + 1}</i><div><small>Etapa ${posInPart} de ${inPart} desta parte</small><h1>${esc(s.title)}</h1></div></div>`;
  if (g.what) h += `<p class="g-what">${md(g.what)}</p>`;
  if (g.steps) {
    const N = g.steps.length;
    const a = atEnd ? N : act;
    // trail: [lo, hi] of item indexes still to be played (forwards) or
    // undone (backwards); stop: the item the playback parks on (N = the end
    // of this step, -1 = before its first item or in another step)
    let lo = 1, hi = 0, stop = null, endStop = false;
    if (nv) {
      const d = nv.dest;
      if (nv.dir > 0) {
        const D = d.step > i || d.end ? N : d.act;
        lo = Math.max(a, 0); hi = D - 1;
        if (d.step === i) { if (d.end) endStop = true; else stop = d.act; }
      } else {
        const D = d.step < i ? -1 : d.act;
        lo = D + 1; hi = Math.min(a, N - 1);
        if (d.step === i && D >= 0) stop = D;
      }
    }
    h += '<h2>Passo a passo</h2><ol class="g-steps' + (nv ? (nv.dir > 0 ? ' moving fwd' : ' moving rev') : '') + '">';
    if (nv && nv.dir < 0 && nv.dest.step < i) h += `<li class="out trail"><span>←</span><p>Volta para a etapa ${nv.dest.step + 1}</p></li>`;
    g.steps.forEach((t, k) => {
      const cls = [atEnd || k < act ? 'done' : k === act ? 'now' : ''];
      if (k >= lo && k <= hi) cls.push('trail');
      if (k === stop) cls.push('dest');
      h += `<li class="${cls.join(' ')}" data-k="${k}" title="Ir para este passo"><span>${k + 1}</span><p>${md(t)}</p></li>`;
    });
    if (endStop) h += '<li class="out dest"><span>✓</span><p>Fim da etapa: todos os itens concluídos</p></li>';
    if (nv && nv.dir > 0 && nv.dest.step > i) h += `<li class="out trail"><span>→</span><p>Continua na etapa ${nv.dest.step + 1}</p></li>`;
    h += '</ol>';
  }
  if (g.items) h += `<h2>${esc(g.itemsTitle || 'O que você precisa')}</h2><ul class="g-items">${g.items.map(t => `<li>${md(t)}</li>`).join('')}</ul>`;
  if (g.figure) h += FIGURES[g.figure]();
  if (g.warn) h += `<div class="box warn"><b>Atenção</b><p>${md(g.warn)}</p></div>`;
  if (g.tip) h += `<div class="box tip"><b>Dica</b><p>${md(g.tip)}</p></div>`;
  if (g.end && atEnd) h += END_BOX;
  return h;
}

let guideKey = '';
// a reader scrolling the panel is not pulled back to the action in progress
// for a few seconds
let readUntil = 0;
for (const ev of ['wheel', 'touchmove', 'keydown'])
  document.getElementById('g-body').addEventListener(ev, () => { readUntil = performance.now() + 6000; }, { passive: true });
// video: the step must fit the panel, there is no scrolling in a video. The
// text shrinks (zoom on each block) to the largest size that fits, never below 55%
function fitGuide(body) {
  const fits = z => { body.style.setProperty('--fit', z.toFixed(3)); return body.scrollHeight <= body.clientHeight + 1; };
  if (fits(1)) return;
  // the largest size that fits, to within 1%
  let lo = 0.55, hi = 1;
  for (let k = 0; k < 7; k++) { const m = (lo + hi) / 2; if (fits(m)) lo = m; else hi = m; }
  fits(lo);
}
function paintGuide(i, act, atEnd, nv) {
  const key = `${i}|${act}|${atEnd}|${nv ? `${nv.dir}:${nv.dest.step}:${nv.dest.act}:${nv.dest.end}` : ''}`;
  if (key === guideKey) return;
  const stepChanged = !guideKey.startsWith(`${i}|`);
  guideKey = key;
  const body = document.getElementById('g-body');
  body.innerHTML = guideHTML(i, act, atEnd, nv);
  if (VIDEO) { fitGuide(body); return; }
  if (stepChanged) {
    body.scrollTop = 0; readUntil = 0;
    // a jump brings its own wipe; only a step reached by playing fades in
    if (!document.getElementById('wipe') && !matchMedia('(prefers-reduced-motion: reduce)').matches)
      body.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'ease-out' });
  }
  if (performance.now() < readUntil) return;
  // keep the action being performed in view, together with the stop when
  // both fit; the destination banner sticks to the top and hides that strip
  const now = body.querySelector('.g-steps li.now');
  const dest = body.querySelector('.g-steps li.dest');
  const els = [now, dest].filter(Boolean);
  if (!els.length) return;
  const b = body.getBoundingClientRect();
  const ban = body.querySelector('.g-nav');
  const top0 = b.top + (ban ? ban.offsetHeight + 8 : 0) + 8, bot0 = b.bottom - 12;
  let top = Math.min(...els.map(e => e.getBoundingClientRect().top));
  let bot = Math.max(...els.map(e => e.getBoundingClientRect().bottom));
  if (bot - top > bot0 - top0 && now) { const r = now.getBoundingClientRect(); top = r.top; bot = r.bottom; }
  let dy = 0;
  if (bot > bot0) dy = bot - bot0;
  if (top - dy < top0) dy = top - top0;
  if (Math.abs(dy) > 2) body.scrollTo({ top: body.scrollTop + dy, behavior: stepChanged ? 'auto' : 'smooth' });
}

// how far the arrows' playback has come, 0..1 (updated every frame)
function paintNavProgress(k) {
  const bar = document.getElementById('g-nav-bar');
  if (bar) bar.style.width = `${Math.round(Math.max(0, Math.min(1, k)) * 1000) / 10}%`;
}

// --- "3 months later" ---------------------------------------------------------------

const IL_FROM = Date.UTC(2026, 11, 1), IL_TO = Date.UTC(2027, 2, 2);
let ilKey = '';
function paintInterlude(st) {
  const el = document.getElementById('interlude');
  const key = st ? `${st.k.toFixed(3)}|${st.o.toFixed(2)}` : '';
  if (key === ilKey) return;
  ilKey = key;
  if (!st) { el.classList.remove('on'); el.style.opacity = 0; return; }
  el.classList.add('on');
  el.style.opacity = st.o;
  const t = new Date(IL_FROM + (IL_TO - IL_FROM) * st.k);
  const days = Math.floor((t - IL_FROM) / 864e5);
  document.getElementById('il-date').textContent = `${p2(t.getUTCDate())}/${p2(t.getUTCMonth() + 1)}/${t.getUTCFullYear()}`;
  document.getElementById('il-bar').style.width = `${st.k * 100}%`;
  document.getElementById('il-bk').textContent = String(days);
  document.getElementById('il-days').textContent = String(days);
  el.querySelectorAll('li').forEach((li, n) => li.classList.toggle('lit', st.k >= n * 0.33));
}
