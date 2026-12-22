// Shared by every Portal Stream manual: the URL options, the language and the
// two kinds of text.
//
//   ?lang=pt|en   language of the manual and of the portal (else the card asks)
//   ?video=1      recorded by ../render_video.py (no controls, time driven by it)
//   ?step=N, ?end=1, ?at=MS   open at step N (its end, or MS into it)
//
// L(pt, en): text of the manual. T('msgid') / TJ('msgid'): text of the portal,
// as Django shows it (T: templates, django.po; TJ: scripts, djangojs.po). In
// English: en_US where it has a text, else the msgid itself.

const Q = new URLSearchParams(location.search);
const VIDEO = Q.get('video') === '1';
const LANGS = { pt: 'Português', en: 'English' };
let LANG = 'pt';

const L = (pt, en) => (LANG === 'en' ? en : pt);
const T = s => (LANG === 'pt' ? PO.T[s] ?? s : PO.EN_T[s] ?? s);
const TJ = s => (LANG === 'pt' ? PO.TJ[s] ?? s : PO.EN_TJ[s] ?? s);

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// a feather icon as feather.replace() writes it
const fi = (name, cls = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-${name}${cls ? ' ' + cls : ''}">${FEATHER[name]}</svg>`;

const clamp01 = t => Math.max(0, Math.min(1, t));
const easeInOut = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = t => 1 - Math.pow(1 - t, 3);
const clone = o => JSON.parse(JSON.stringify(o));
