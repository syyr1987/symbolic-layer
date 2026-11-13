import { solidFacts } from './solid_prove.js';
for (const k of ['cube','cuboid']) {
  const b = new Set(solidFacts(k));
  console.log(k, {
    'perp_ll(AC,BD)': b.has('perp_ll(AC, BD)'),
    'perp_lp(AA1,ABCD)': b.has('perp_lp(AA1, ABCD)'),
    'para_ll(AB,CD)': b.has('para_ll(AB, CD)') || b.has('para_ll(AB, DC)'),
    'perp_pp(ABB1A1,ABCD)': b.has('perp_pp(ABB1A1, ABCD)'),
  });
}
