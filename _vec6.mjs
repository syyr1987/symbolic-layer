/**
 * H 组 —— 向量能不能当「缺口探照灯」？
 *
 * 前面证明向量当不了法则索引（47.6% vs 规则 63.5%）。
 * 但那测的是「已有法则里挑一条」。真正想让它干的是另一件事：
 *   闭包里推不出的命题，向量能不能指出「这块该有东西」。
 *
 * 拿今天真实补掉的 6 条缺口来测 —— 那些都是几何成立、当时闭包推不出的。
 * 看它们的向量最近邻是谁：如果邻居里就有该用的法则，向量能指路；没有，就是瞎指。
 */

import fs from 'fs';

const SEM = JSON.parse(fs.readFileSync(new URL('./core/sememes.json', import.meta.url), 'utf8'));
const arr = Array.isArray(SEM.entries) ? SEM.entries : Object.values(SEM.entries);

const PRED_ARGS = {
  perp_ll: ['L','L'], para_ll: ['L','L'], meet: ['L','L'], share_vertex: ['L','L'],
  perp_lp: ['L','P'], para_lp: ['L','P'], in: ['L','P'], not_in: ['L','P'],
  perp_pp: ['P','P'], para_pp: ['P','P'],
  meet_planes: ['P','P','L'],
  point_in: ['PT','P'], midpoint: ['PT','L'], equal: ['?','?'],
};
const PRED_SEM = {
  perp_ll: '垂直', perp_lp: '垂直', perp_pp: '垂直',
  para_ll: '平行', para_lp: '平行', para_pp: '平行',
  in: '包含', not_in: '包含', point_in: '包含',
  meet: '相交', meet_planes: '相交',
  midpoint: '中点', share_vertex: '共用', equal: '相等',
};

function split(f) {
  const m = /^([a-z_]+)\((.+)\)$/.exec(String(f).trim());
  return m ? { pred: m[1], args: m[2].split(',').map(s => s.trim()) } : null;
}
function argType(s) {
  const m = String(s).match(/[A-Z]\d?/g) || [];
  if (m.length === 1) return 'PT';
  if (m.length === 2) return 'L';
  if (m.length >= 3) return 'P';
  return '-';
}

const laws = arr.filter(e => e.concludes && Array.isArray(e.premises) && e.premises.length);
const lawVecs = laws.map(e => {
  const dims = [];
  const add = (n, v = 1) => dims.push([n, v]);
  const c = split(e.concludes);
  const prems = (e.premises || []).map(split).filter(Boolean);
  add(`结论:${c.pred}`);
  const at = PRED_ARGS[c.pred] || [];
  add(`参数1:${at[0] || '-'}`); add(`参数2:${at[1] || '-'}`);
  add(`前提数:${Math.min(prems.length, 5)}`);
  const cnt = {};
  for (const p of prems) cnt[p.pred] = (cnt[p.pred] || 0) + 1;
  for (const [k, v] of Object.entries(cnt)) add(`用到:${k}`, v / Math.max(prems.length, 1));
  add(`自指:${cnt[c.pred] ? '是' : '否'}`);
  add(`图形:${e.applies_to || '通用'}`);
  if (PRED_SEM[c.pred]) add(`语义:${PRED_SEM[c.pred]}`, 2);
  const seen = new Set();
  for (const p of prems) { const s = PRED_SEM[p.pred]; if (s && !seen.has(s)) { add(`语义:${s}`, 1); seen.add(s); } }
  return dims;
});

function sim(a, b) {
  let dot = 0, na = 0, nb = 0;
  const bm = new Map(b);
  for (const [k, v] of a) { na += v * v; const w = bm.get(k); if (w) dot += v * w; }
  for (const [, v] of b) nb += v * v;
  return (!na || !nb) ? 0 : dot / Math.sqrt(na * nb);
}

// 今天真实补掉的 6 条缺口（几何成立、当时闭包推不出），加 3 条对照组
const GAPS = [
  { f: 'para_ll(AB1, DC1)',     should: '平行四边形对边平行',  note: '矩形 AB1C1D 的对边' },
  { f: 'para_ll(AD1, BC1)',     should: '平行四边形对边平行',  note: '同上，另一对' },
  { f: 'perp_lp(BC1, CDA1B1)',  should: '正方形对角线垂直+线面垂直判定', note: 'BCC1B1 是正方形' },
  { f: 'perp_lp(AD1, CDA1B1)',  should: '正方形对角线垂直+线面垂直判定', note: '同上' },
  { f: 'para_pp(ACB1, DA1C1)',  should: '面面平行判定',        note: '两个斜截面' },
  { f: 'para_lp(AC, DA1C1)',    should: '线面平行判定',        note: '要 not_in' },
];

console.log('=== 缺口命题的向量最近邻 ===\n');
for (const g of GAPS) {
  const c = split(g.f);
  const at = c.args.map(argType);
  const pv = [[`结论:${c.pred}`, 1], [`参数1:${at[0]}`, 1], [`参数2:${at[1]}`, 1]];
  if (PRED_SEM[c.pred]) pv.push([`语义:${PRED_SEM[c.pred]}`, 2]);

  const ranked = laws.map((e, i) => ({ zh: e.zh, s: sim(pv, lawVecs[i]) }))
                      .sort((a, b) => b.s - a.s).slice(0, 3);
  console.log(`${g.f}`);
  console.log(`  本该用：${g.should}　（${g.note}）`);
  console.log(`  最近邻：${ranked.map(r => `${r.zh}(${r.s.toFixed(2)})`).join('　')}`);
  const inTop = ranked.some(r => r.zh.includes(g.should.split('+')[0]) || g.should.includes(r.zh));
  console.log(`  ${inTop ? '✓ 邻居里有' : '✗ 邻居里没有'}\n`);
}
