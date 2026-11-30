/* ══════════ 一次性迁移：组合义原架构落地 ══════════
 *
 * 见 docs/架构_组合义原.md 第五节「第 1 步：义原结构落地」。
 *
 * 只加字段，不改任何代码 —— 这一步的验收标准就是「回归全绿」，
 *   说明新字段没有被任何旧逻辑误读。
 *
 * 跑法：node tools/migrate_combo_arch.js
 */

const fs = require('fs');
const path = require('path');

const P = path.join(__dirname, '..', 'core', 'sememes.json');
const J = JSON.parse(fs.readFileSync(P, 'utf8'));
const E = J.entries;

const before = Object.keys(E).length;
const log = [];
const must = (k, why) => { if (!E[k]) throw new Error(`缺义原 ${k}（${why}）`); };

/* ── 1. 新增 sq|边长平方 ──
 * 基础义原。为什么用平方不用长度：长度会引入无理数（√2），
 *   平方在有理数域里封闭，精确域能算到底。
 */
E['sq|边长平方'] = {
  zh: '边长平方',
  en: 'squared distance',
  kind: 'predicate',
  pred: 'sq',
  arity: 3,
  layer: 'base',
  up: ['Quantity|数量'],
  world: 'science:math',
  note: '两点间距离的平方。sq(A,B,v) 表示 AB² = v。'
      + '用平方而不是长度，是因为平方在有理数域里封闭 —— 边长 √2 会让精确计算掉进无理数，平方不会。'
      + '这是整个平面几何计算层的度量基元。',
  src: 'manual',
};
log.push('新增 sq|边长平方');

/* ── 2. 新增 ang_eq|角相等 ──
 * 推理义原。不是基础的 —— 它由三个边长平方经余弦定理组合而成。
 */
E['ang_eq|角相等'] = {
  zh: '角相等',
  en: 'equal angles',
  kind: 'predicate',
  pred: 'ang_eq',
  arity: 6,
  layer: 'derived',
  up: ['angular|角'],
  world: 'science:math',
  note: '∠PQR = ∠STU。'
      + '不是基础义原 —— 由边长平方经余弦定理组合而成：'
      + 'cos²∠PQR = (sq(P,R)−sq(P,Q)−sq(Q,R))² / (4·sq(P,Q)·sq(Q,R))。'
      + '角相等 ⟺ cos² 相等（三角形内角在 (0,π)，cos 单调，符号由分子决定）。'
      + '把角当基础，正反就只能各写一条定理；拆成边长平方，正反都是同一个公式的推论。',
  def: {
    kind: 'composite',
    parts: [
      'sq(?p,?q, ?ab)', 'sq(?q,?r, ?bc)', 'sq(?r,?p, ?ac)',
      'sq(?s,?t, ?de)', 'sq(?t,?u, ?ef)', 'sq(?u,?s, ?df)',
    ],
    calc: 'cos2(?ab,?bc,?ac) == cos2(?de,?ef,?df)',
    formula: 'cos²∠PQR = (sq(P,R) − sq(P,Q) − sq(Q,R))² / (4·sq(P,Q)·sq(Q,R))',
  },
  src: 'manual',
};
log.push('新增 ang_eq|角相等');

/* ── 3. congruent_triangle 补 pred / def / criterion / prop ── */
must('congruent_triangle|全等三角形', '全等三角形是这一族的主体');
const CONG = 'congruent_triangle|全等三角形';
Object.assign(E[CONG], {
  kind: 'predicate',
  pred: 'congruent_tri',
  arity: 6,
  layer: 'derived',
  def: {
    kind: 'composite',
    parts: [
      'sq(?p,?q, ?v1)', 'sq(?s,?t, ?v1)',
      'sq(?q,?r, ?v2)', 'sq(?t,?u, ?v2)',
      'sq(?r,?p, ?v3)', 'sq(?u,?s, ?v3)',
    ],
    calc: '所有 parts 同时成立',
    note: '三组对应边相等就是全等 —— SSS 不是定理，是定义的展开。',
  },
  // 判定：用更少的前提推出全等。这些才是真定理，因为它们要解方程。
  criterion: [
    'plane_congruent_sas|边角边判定全等',
    'plane_congruent_asa|角边角判定全等',
    'plane_congruent_aas|角角边判定全等',
    'plane_congruent_hl|斜边直角边判定全等',
  ],
  // 性质：全等的直接推论，不需要证明。
  prop: [
    'plane_congruent_prop_side|全等三角形对应边相等',
    'plane_congruent_prop_angle|全等三角形对应角相等',
  ],
});
log.push('congruent_triangle 补 pred/def/criterion/prop');

/* ── 4. 7 条法则补 about / role ──
 * sss 的 role 是 definition 而不是 criterion —— 它的前提就是定义本身，
 *   把它当判定定理，等于把「A ⟺ A」当知识存下来。
 */
const ROLES = {
  'plane_congruent_sss|边边边判定全等': 'definition',
  'plane_congruent_sas|边角边判定全等': 'criterion',
  'plane_congruent_asa|角边角判定全等': 'criterion',
  'plane_congruent_aas|角角边判定全等': 'criterion',
  'plane_congruent_hl|斜边直角边判定全等': 'criterion',
  'plane_congruent_prop_side|全等三角形对应边相等': 'prop',
  'plane_congruent_prop_angle|全等三角形对应角相等': 'prop',
};
for (const [k, role] of Object.entries(ROLES)) {
  must(k, '全等法则');
  E[k].about = CONG;
  E[k].role = role;
}
log.push(`7 条全等法则补 about/role`);

/* ── 5. 相似三角形先挂 pred，def 留到第 4 步 ── */
must('similar_triangle|相似三角形', '相似三角形');
Object.assign(E['similar_triangle|相似三角形'], {
  kind: 'predicate', pred: 'similar_tri', arity: 6, layer: 'derived',
});
log.push('similar_triangle 补 pred（def 留到第 4 步）');

/* ── 写回 ── */
J.count = Object.keys(E).length;
fs.writeFileSync(P, JSON.stringify(J, null, 1) + '\n');

console.log(log.map(s => '  ✓ ' + s).join('\n'));
console.log(`\n义原数：${before} → ${J.count}`);
