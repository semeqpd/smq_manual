// The example data of Analytics (made up), over the plant of _shared/plant.js.

// the offline links: technique or subtechnique -> short name, technique, assets
const LINKS = [
  { id: 'v', name: () => T('Vibration'), has: TECHS.v.has }, { id: 't', name: () => T('Mec. Therm'), has: TECHS.t.has },
  { id: 'es', name: () => T('MTE Sta. AC'), has: TECHS.e.has }, { id: 'ed', name: () => T('MTE Dyn. AC'), has: TECHS.e.has }, { id: 'u', name: () => T('Mec. Ult.'), has: TECHS.u.has },
];
const linkName = id => LINKS.find(l => l.id === id).name();
const MONTHS3 = PERIODS.slice(-3);
const HOUR = 3600;
// the last collection of each asset and technique: when it was collected, sent, analyzed and approved (hours)
const EVENTS = (() => {
  const out = [];
  let rep = 118;
  LINKS.forEach((l, q) => ASSETS.forEach((a, i) => {
    if (!l.has(a, i)) return;
    const h = (i * 5 + q * 7) % 12, m = h < 7 ? 2 : h < 9 ? 1 : h < 10 ? 0 : -1;
    if (m < 0) return;
    const day = m === 2 ? 1 + (i * 3 + q * 5) % 12 : 2 + (i * 5 + q * 3) % 25, hour = 8 + (i + q) % 9;
    const t0 = Date.UTC(2026, 9 + m, day, hour, (i * 13) % 60), up = [1.5, 3, 6, 2, 9, 4, 21][(i + q) % 7], an = [20, 34, 9, 51, 26, 88, 15, 40][(i * 3 + q) % 8];
    const open = m === 2 && day > 8, k = (i * 7 + q * 3) % 11, st = open ? 'pending' : k < 7 ? 'normal' : k < 9 ? 'follow-up' : 'intervention';
    const apr = st === 'intervention' ? (m === 2 && day > 4 ? 'pending' : 'approved') : null, ap = apr === 'approved' ? [5, 12, 30][(i + q) % 3] : null;
    out.push({ a: i, l: l.id, per: MONTHS3[m], st, apr, t0, up, an: open ? null : an, ap, n: st === 'pending' || st === 'normal' ? null : String(rep++).padStart(6, '0') });
  }));
  return out.sort((x, y) => x.t0 - y.t0);
})();
const stampOf = ms => new Date(ms).toISOString().slice(0, 19).replace('T', ' ');
const ST_NAMES = () => ({ pending: TJ('At Analysis'), normal: TJ('Normal'), 'follow-up': TJ('Follow-up'), intervention: TJ('Intervention') });
const ST_COLORS = { pending: '#8E8E8E', normal: '#065d00', 'follow-up': '#d69b00', intervention: '#990000' };
// js/analytics/collected-analyzed/dashboard/collectionStagesDash.js
const STAGES = () => [['up', TJ('Collection to upload'), '#0c70d4'], ['an', TJ('Upload to analysis'), '#854dee'], ['ap', TJ('RDP to approval'), '#03ffc8']];
function duration(hours) {
  if (hours == null) return '-';
  const min = Math.round(hours * 60), d = Math.floor(min / 1440), h = Math.floor((min % 1440) / 60), m = min % 60;
  return [d ? `${d} ${d === 1 ? TJ('day') : TJ('days')}` : '', h ? `${h}h` : '', m ? `${m}m` : ''].filter(Boolean).join(' ');
}

// --- the junction box of the MTE: the motors asked for in each month ---
const JB = (() => {
  const out = [], motors = ASSETS.map((a, i) => [a, i]).filter(([a]) => a.asset === 'MOTOR').map(([, i]) => i);
  PERIODS.forEach((per, p) => motors.forEach((a, k) => {
    const h = (k * 5 + p * 3) % 11;
    if (h > 6 - (p % 2)) return;
    const st = p === 5 ? ['pending', 'collected', 'pending', 'collected', 'justified', 'collected'][h] || 'collected' : h === 0 ? 'justified' : h === 3 && p > 2 ? 'pending' : 'collected';
    const mte = h % 3 !== 1, an = h % 3 !== 0, date = d => `${per}-${String(2 + (k * 3 + d) % 11).padStart(2, '0')} ${String(8 + k % 9).padStart(2, '0')}:${String((k * 17 + d * 7) % 60).padStart(2, '0')}:00`;
    out.push({ a, per, st, mte: mte ? date(0) : null, an: an ? date(2) : null });
  }));
  return out;
})();
const JB_NAMES = () => ({ collected: [TJ('Collected'), '#1E90FF'], pending: [TJ('Pending'), '#808080'], justified: [TJ('Justified'), '#8f1fff'] });
