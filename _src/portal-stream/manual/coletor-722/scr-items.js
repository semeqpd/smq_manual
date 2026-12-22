// the items of the system bar and of the AnyDesk window
Object.assign(SCR.items, {
  'b-any': [619, 1, 36, 34], 'b-bt': [664, 3, 22, 30], 'b-wifi': [698, 4, 32, 28], 'b-clock': [742, 7, 48, 22],
  'any-num': [27, 255, 414, 35],
});
// what a list shows only in part ends at the edge of the screen
for (const r of Object.values(SCR.items)) r[3] = Math.min(r[3], 479 - r[1]);
SCR.taps['b-any'] = [637, 18];
const X = 'x-';   // the anchor of an item of the screen: x-<item>

const ANCHORS = ['col', 'screen', 'keys', 'pwr', 'led', 'top', 'chan', 'plug', 'cable', 'sensor', 'coil', 'case', 'strap', 'door', 'bat', 'hand', 'thumb', ...Object.keys(SCR.items).map((k) => X + k)];

