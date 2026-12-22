// What the steps of every manual do on the portal: open a page, choose in a
// <select> or a select2, type into a field, show the portal's toast.

const B = s => `**${s}**`;
const S2 = id => `[data-s2="${id}"]`;

// opens another page of the portal (the tab shows it loading)
function* open(D, id, props = {}, ms = 520) {
  const s = D.s;
  D.clearNotes();
  s.loading = true; s.hover = null; s.focus = null; s.caret = null;
  yield* D.wait(ms);
  s.page = { id, ...props };
  s.scroll = 0; s.inner = {}; s.innerX = {}; s.loading = false;
  yield* D.wait(400);
}

// a <select> of the page: open its list, choose option k
function* pickNative(D, id, k, { look = 900 } = {}) {
  const p = D.s.page;
  yield* D.reveal('#' + id);
  yield* D.click('#' + id);
  p.open = id; p.hi = p.v[id]; D.s.focus = '#' + id;
  yield* D.wait(look);
  const opt = `.sim-native-list [data-k="${k}"]`;
  yield* D.move(opt);
  p.hi = k;
  yield* D.wait(260);
  yield* D.click(opt, { hover: false, before: 120 });
  p.v[id] = k; p.open = null; p.hi = null; D.s.focus = null;
  yield* D.wait(500);
}

// a select2 of state st: open it, choose option k, apply(k)
function* pickS2(D, st, id, key, k, apply, { look = 700, hi = 0 } = {}) {
  yield* D.click(`${S2(id)} .select2-selection`);
  st.open = key; st.hi = hi;
  yield* D.wait(look);
  const opt = `.select2-results__option[data-k="${k}"]`;
  yield* D.move(opt);
  st.hi = k;
  yield* D.wait(220);
  yield* D.click(opt, { hover: false, before: 120 });
  apply(k);
  st.open = null; st.hi = null; D.s.hover = null;
  yield* D.wait(450);
}

// click a field and type into it
function* typeIn(D, sel, text, set, opts) {
  yield* D.click(sel);
  D.s.focus = sel; D.s.caret = sel; D.s.typing = true;
  yield* D.wait(250);
  yield* D.type(set, text, opts);
  D.s.typing = false;
  yield* D.wait(300);
}

// the toast of the portal, explained while it shows
function* toastNote(D, p, kind, text) {
  p.toast = kind;
  yield* D.wait(500);
  yield* D.note('#live-toast', L('Pronto', 'Done'), text, { kind: 'ok', point: false, side: 'left' });
  D.unnote();
  p.toast = null;
  yield* D.wait(300);
}


// the header's menu: hover the module, then its group (g: index; null for a
// menu without groups), and click the item (its page id)
function* menuTo(D, module, g, item) {
  yield* D.hover(`#nav-${module} > .nav-link`, { ax: 0.5 });
  yield* D.wait(450);
  if (g != null) {
    yield* D.hover(`#subg-${module}-${g} > .nav-sub-link`, { ax: 0.4 });
    yield* D.wait(400);
  }
  yield* D.move(`#sub-${item}`, { ax: 0.35 });
  D.s.hover = `#sub-${item}`;
  yield* D.wait(250);
}
