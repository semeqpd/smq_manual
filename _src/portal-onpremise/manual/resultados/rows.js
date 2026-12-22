// The example data of Results (made up), over the plant of _shared/plant.js.
const JUSTS = () => [L('Equipamento parado', 'Asset stopped'), L('Em manutenção', 'Under maintenance'), L('Sem acesso ao ponto', 'No access to the point')];
const JUST_COLOR = ['#C62828', '#FFB347', '#DC143C'];
const GROUPS = () => [L('Rolamento', 'Bearing'), L('Desalinhamento', 'Misalignment'), L('Desbalanceamento', 'Unbalance'), L('Folga', 'Looseness'), L('Barra do rotor', 'Rotor bar')];
const GROUP_COLOR = ['#5C0000', '#FF6A00', '#7A0000', '#FF8C00', '#A00000'];
const GROUP_CAT = () => [L('Alta Frequência', 'High Frequency'), L('Excitação Dinâmica', 'Dynamic Excitation'), L('Excitação Dinâmica', 'Dynamic Excitation'), L('Excitação Dinâmica', 'Dynamic Excitation'), L('Elétrica', 'Electrical')];
const MODES = () => [L('Desgaste da pista', 'Race wear'), L('Desalinhamento angular', 'Angular misalignment'), L('Massa desbalanceada', 'Unbalanced mass'), L('Fixação solta', 'Loose fixing'), L('Barra trincada', 'Cracked bar')];

// the measures: one per asset, technique (and subtechnique) and month
const MEASURES = (() => {
  const rows = [];
  PERIODS.forEach((per, p) => ASSETS.forEach((a, i) => Object.entries(TECHS).forEach(([k, t], q) => {
    if (!t.has(a, i)) return;
    (t.subs || [null]).forEach((sub, u) => {
      const h = (i * 7 + q * 5 + p * 11 + u * 13) % 20, late = p === PERIODS.length - 1;
      const st = h < (late ? 4 : 1) ? 'pending' : h < (late ? 6 : 3) ? 'justified' : 'collected';
      rows.push({ a: i, k, sub, per, st, just: (i + p) % 3 });
    });
  })));
  return rows;
})();
// the approved reports: [asset, technique, month, status, recurrence, defect group, subtechnique]
const REPORTS = [
  [1, 'v', 0, 'closed', 0, 0], [6, 'v', 0, 'closed', 0, 2], [11, 't', 0, 'closed', 0, 3],
  [3, 'v', 1, 'closed', 0, 1], [8, 'v', 1, 'closed', 0, 0], [14, 'e', 1, 'closed', 0, 4, 'static'], [1, 'v', 1, 'closed', 1, 0],
  [12, 'v', 2, 'closed', 0, 0], [17, 'v', 2, 'closed', 0, 1], [4, 'e', 2, 'closed', 0, 4, 'dynamic'],
  [1, 'v', 3, 'closed', 2, 0], [20, 'v', 3, 'closed', 0, 2], [7, 'u', 3, 'closed', 0, 0], [10, 't', 3, 'closed', 0, 3], [15, 'v', 3, 'closed', 0, 1],
  [2, 'v', 4, 'closed', 0, 1], [9, 'v', 4, 'scheduled', 0, 0], [18, 'e', 4, 'closed', 0, 4, 'static'], [12, 'v', 4, 'scheduled', 1, 0],
  [1, 'v', 5, 'pending', 3, 0], [2, 'v', 5, 'pending', 1, 1], [7, 'v', 5, 'pending', 0, 2], [12, 'v', 5, 'scheduled', 2, 0], [4, 'e', 5, 'pending', 0, 4, 'dynamic'],
].map(([a, k, p, st, rec, grp, sub = null], i) => ({ a, k, sub, per: PERIODS[p], st, rec, grp, n: String(108 + i).padStart(6, '0'), day: 3 + (i * 5) % 11 }));

// --- ICM ------------------------------------------------------------------------------------------------
const ICM = [97.7273, 98.8636, 100, 98.8636, 100, 100];
const PRESC = [3, 3, 2, 4, 3, 2], BULL = [2, 3, 2, 4, 3, 1];
// the answers: key -> [text, color, how many]
const ANSWERS = () => ({
  success: [T('Success'), '#085E00', 9], virtual_failure: [T('Virtual Failure'), '#E67E22', 1], imprecision: [T('Imprecision'), '#D63708', 2],
  question_approved: [T('Corrective'), '#A52A2A', 0], feedback_pending: [T('Feedback Pending'), '#808080', 5], question_pending: [T('Q. Pending'), '#808080', 1],
});
const ICM_BAD = [[6, 0], [3, 1], [20, 3]];               // the closed reports answered as virtual failure / imprecision (asset, month)

// --- Recurrences: justified assets with the measure overdue: [asset, technique, cadence, days overdue, last measure] ---
const RECS = [[9, 'v', 30, 74, '2026-09-01'], [3, 'v', 30, 43, '2026-10-02'], [8, 't', 90, 31, '2026-08-15'], [17, 'v', 30, 28, '2026-10-17'], [13, 'u', 60, 19, '2026-09-26'], [21, 'v', 30, 12, '2026-11-02'], [5, 'v', 30, 6, '2026-11-08']];
// the history of the example (the last twelve months): [month, status, information]
const REC_HIST = () => [
  ['12/2026', 'justified', `10/12/2026 09:12:40 - ${JUSTS()[0]}`], ['11/2026', 'justified', `12/11/2026 08:47:05 - ${JUSTS()[0]}`], ['10/2026', 'justified', `09/10/2026 10:03:22 - ${JUSTS()[1]}`],
  ['09/2026', 'collected', '01/09/2026 14:20:31'], ['09/2026', 'report', 'Report Number: 000118 - 03/09/2026 10:15:02'], ['08/2026', 'collected', '04/08/2026 13:58:12'], ['07/2026', 'collected', '03/07/2026 14:31:47'],
];
