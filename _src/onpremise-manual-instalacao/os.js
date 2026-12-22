// The notebook's operating system, chosen on the "Como usar" card before the
// timeline is built: the preparation part, the writing of the pendrives and
// the SSH access to the server differ between Windows and Linux, and the
// director replays one fixed timeline. The choice is kept in localStorage;
// changing it later (Ajuda card) reloads the page with the other timeline.
//
//   ?so=windows|linux   preselects a system
//   ?step=, ?end=, ?at= (screenshots) skip the card

const OS_NAMES = { windows: 'Windows', linux: 'Linux' };

// ?video=1: recorded by ../render_video.py, which drives the time frame by frame
const VIDEO = new URLSearchParams(location.search).get('video') === '1';

function osStored() {
  const q = new URLSearchParams(location.search).get('so');
  if (OS_NAMES[q]) return q;
  try { const s = localStorage.getItem('manual-os'); if (OS_NAMES[s]) return s; } catch {}
  return 'windows';
}

// the system picker of the card: highlights the chosen system; ←/→ switch
let osPicked = osStored();
function osPaint() {
  for (const b of document.querySelectorAll('#help .os-pick button')) {
    const on = b.dataset.os === osPicked;
    b.classList.toggle('on', on);
    b.setAttribute('aria-checked', String(on));
  }
}
function osPick(os) { osPicked = os; osPaint(); }
for (const b of document.querySelectorAll('#help .os-pick button')) {
  b.addEventListener('click', e => { e.stopPropagation(); osPick(b.dataset.os); });
}
document.querySelector('#help .os-pick').addEventListener('click', e => e.stopPropagation());
osPaint();

// a different system than the one the timeline was built for: keep it and
// reload, skipping the card (it was just answered)
function osApply() {
  if (osPicked === OS) return false;
  try { localStorage.setItem('manual-os', osPicked); sessionStorage.setItem('manual-os-switch', '1'); } catch {}
  const u = new URL(location.href);
  u.searchParams.delete('so');
  location.replace(u);
  return true;
}

const OS = await (() => {
  const q = new URLSearchParams(location.search);
  let skip = q.has('step') || q.has('end') || q.has('at') || VIDEO;
  try { if (sessionStorage.getItem('manual-os-switch')) { sessionStorage.removeItem('manual-os-switch'); skip = true; } } catch {}
  if (skip) return Promise.resolve(osPicked);
  const help = document.getElementById('help');
  help.classList.add('on');
  document.getElementById('help-go').focus();
  return new Promise(resolve => {
    const done = () => {
      removeEventListener('keydown', onKey, true);
      help.removeEventListener('click', done);
      help.classList.remove('on');
      try { localStorage.setItem('manual-os', osPicked); } catch {}
      resolve(osPicked);
    };
    const onKey = e => {
      e.preventDefault();
      e.stopPropagation();
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Tab') osPick(osPicked === 'windows' ? 'linux' : 'windows');
      else if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') done();
    };
    addEventListener('keydown', onKey, true);
    help.addEventListener('click', done);
  });
})();
const IS_WIN = OS === 'windows';
