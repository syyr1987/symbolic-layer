/**
 * 有机化合物层测试 —— 官能团、同分异构、反应类型
 *
 *   判据全部可验算，不靠「记住这个反应叫什么」：
 *     ① 不饱和度是纯代数，能一个个手算核对
 *     ② 官能团判序必须「长优先」—— COOH 不能被判成醇
 *     ③ 反应类型看不饱和度变化 + 产物种类数，不看反应名字
 *     ④ 不合法的分子式必须报错，不能算出个负数糊过去
 */
import {
  FUNCTIONAL_GROUP, degreeOfUnsaturation, parseOrganicFormula,
  classifyOrganic, ALKANE_ISOMER_COUNT, alkaneIsomers,
  REACTION_TYPE, organicReactionType, carbonValenceCheck,
} from './lib/chem/organic.mjs';

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log(`  ✓ ${m}`); } else { fail++; console.log(`  ✗ ${m}`); } };

/* ══════════════════════════════════════════
 * 一、官能团表：必修2 表 7-2 八类
 * ══════════════════════════════════════════ */
console.log('\n═══ 一、官能团表（必修2 表 7-2）═══\n');

ok(Object.keys(FUNCTIONAL_GROUP).length === 8, `八类有机化合物（实际 ${Object.keys(FUNCTIONAL_GROUP).length}）`);
for (const [cls, fg] of Object.entries(FUNCTIONAL_GROUP)) {
  console.log(`  ${cls}: 官能团=${fg.name}  代表物=${fg.example}`);
}
ok(FUNCTIONAL_GROUP['烷烃'].group === null, '烷烃没有官能团（性质由碳骨架决定）');
ok(FUNCTIONAL_GROUP['醇'].group === '-OH', '醇的官能团是羟基');
ok(FUNCTIONAL_GROUP['羧酸'].group === '-COOH', '羧酸的官能团是羧基');
ok(FUNCTIONAL_GROUP['酯'].group === '-COO-', '酯的官能团是酯基');

/* ══════════════════════════════════════════
 * 二、不饱和度 —— 手算核对
 * ══════════════════════════════════════════ */
console.log('\n═══ 二、不饱和度（DoU = (2C+2+N−H−X)/2）═══\n');

const CASES = [
  ['C2H6', 0, '乙烷，饱和'],
  ['CH4', 0, '甲烷，饱和'],
  ['C2H4', 1, '乙烯，一个双键'],
  ['C2H2', 2, '乙炔，一个三键'],
  ['C6H6', 4, '苯，三个双键 + 一个环'],
  ['C6H12', 1, '环己烷，一个环'],
  ['C2H5Br', 0, '溴乙烷，饱和（Br 占一个 H 位）'],
  ['C2H7N', 0, '乙胺，饱和（N 多一个 H 位）'],
  ['C3H8O', 0, '丙醇/甲乙醚，饱和'],
  ['C3H6O', 1, '丙酮/丙醛，一个羰基'],
];
for (const [f, want, why] of CASES) {
  const r = degreeOfUnsaturation(f);
  ok(r.ok && r.dou === want, `${f} DoU=${want}（${why}）→ 实际 ${r.dou}`);
}

/* 非法分子式必须报错 */
const bad1 = degreeOfUnsaturation('C3H9');
ok(!bad1.ok, 'C3H9 报错（氢太多，DoU 为负）');
console.log('    →', bad1.reason);
const bad2 = degreeOfUnsaturation('C2H5');
ok(!bad2.ok, 'C2H5 报错（DoU 非整数，分子式不合法）');
const bad3 = degreeOfUnsaturation('H2O');
ok(!bad3.ok, 'H2O 报错（没有碳，不是有机物）');

/* DoU 的 caveat 必须带上 —— 不能让人以为 DoU 定死了结构 */
const ben = degreeOfUnsaturation('C6H6');
ok(!!ben.caveat, 'DoU>0 时必须说明「不区分双键和环」');
console.log('    →', ben.caveat);

/* ══════════════════════════════════════════
 * 三、分子式解析
 * ══════════════════════════════════════════ */
console.log('\n═══ 三、分子式解析 ═══\n');

const p1 = parseOrganicFormula('C2H5Br');
ok(p1.ok && p1.counts.C === 2 && p1.counts.H === 5 && p1.counts.X === 1, 'C2H5Br → C2 H5 X1');
const p2 = parseOrganicFormula('CH3COOH');
ok(p2.ok && p2.counts.C === 2 && p2.counts.H === 4 && p2.counts.O === 2, 'CH3COOH → C2 H4 O2');
const p3 = parseOrganicFormula('(C6H10O5)n');
ok(!p3.ok, '(C6H10O5)n 报缺（重复单元不硬算）');
console.log('    →', p3.reason);
const p4 = parseOrganicFormula('C2H5NaO');
ok(!p4.ok, 'C2H5NaO 报缺（Na 不是中学有机元素）');

/* ══════════════════════════════════════════
 * 四、官能团识别 —— 判序是重点
 * ══════════════════════════════════════════ */
console.log('\n═══ 四、官能团识别（判序：长优先）═══\n');

const CLS = [
  ['CH4', '烷烃'],
  ['CH2=CH2', '烯烃'],
  ['CH#CH', '炔烃'],
  ['CH3CH2Br', '卤代烃'],
  ['CH3CH2OH', '醇'],
  ['CH3CHO', '醛'],
  ['CH3COOH', '羧酸'],
  ['CH3COOC2H5', '酯'],
];
for (const [s, want] of CLS) {
  const r = classifyOrganic(s);
  ok(r.ok && r.class === want, `${s} → ${want}（实际 ${r.class || r.reason?.slice(0, 30)}）`);
}

/* 判序的关键：COOH 不能被判成醇 */
const acetic = classifyOrganic('CH3COOH');
ok(acetic.class === '羧酸', 'CH3COOH 判羧酸，没被 OH 片段误判成醇');
ok(!acetic.classes.includes('醇'), 'CH3COOH 的类别里不含「醇」');

/* 酯不能被判成羧酸 */
const ester = classifyOrganic('CH3COOC2H5');
ok(ester.class === '酯', 'CH3COOC2H5 判酯，没被判成羧酸');

/* 多官能团要报出来，不硬选一个 */
const salicylic = classifyOrganic('HOC6H4COOH');
ok(salicylic.multi === true, '水杨酸型（同时有 OH 和 COOH）报多官能团，不硬选一个');
console.log('    →', salicylic.reason);

/* ══════════════════════════════════════════
 * 五、同分异构体数目
 * ══════════════════════════════════════════ */
console.log('\n═══ 五、同分异构体数目（只存课本给到的）═══\n');

ok(alkaneIsomers(1).count === 1, 'CH4 只有 1 种');
ok(alkaneIsomers(4).count === 2, 'C4H10 有 2 种（正丁烷、异丁烷）');
ok(alkaneIsomers(5).count === 3, 'C5H12 有 3 种（课本选必3 第 215 行明确给了）');
ok(alkaneIsomers(6).count === 5, 'C6H14 有 5 种');
ok(alkaneIsomers(8).count === 18, 'C8H18 有 18 种');

const i11 = alkaneIsomers(11);
ok(!i11.ok, 'C11 报缺（表只到 C10，不硬算）');
console.log('    →', i11.reason);

const i5 = alkaneIsomers(5);
ok(i5.source.includes('课本'), 'C5 的来源标「课本」');
ok(alkaneIsomers(8).source.includes('通行'), 'C8 的来源标「通行值，课本未列」');
ok(i5.caveat.includes('立体异构'), '必须说明「不含立体异构」');

/* ══════════════════════════════════════════
 * 六、反应类型 —— 看不饱和度变化，不看名字
 * ══════════════════════════════════════════ */
console.log('\n═══ 六、反应类型判定 ═══\n');

const r1 = organicReactionType({ reactant: 'C2H4', product: 'C2H6' });
ok(r1.ok && r1.type === '加成', `乙烯→乙烷：${r1.type}（DoU 1→0）`);

const r2 = organicReactionType({ reactant: 'C2H6', product: 'C2H5Cl', productKinds: 2 });
ok(r2.ok && r2.type === '取代', `乙烷→氯乙烷：${r2.type}（DoU 0→0，两种产物）`);

const r3 = organicReactionType({ reactant: 'C2H5OH', product: 'C2H4' });
ok(r3.ok && r3.type === '消去', `乙醇→乙烯：${r3.type}（DoU 0→1）`);

const r4 = organicReactionType({ reactant: 'C2H4', product: '[CH2-CH2]n' });
ok(r4.ok && r4.type === '加聚', `乙烯→聚乙烯：${r4.type}`);

const r5 = organicReactionType({ reactant: 'C2H6', product: 'C2H6' });
ok(!r5.ok, 'DoU 不变且只一种产物 → 报缺，不瞎判');
console.log('    →', r5.reason);

ok(Object.keys(REACTION_TYPE).length === 4, '四类基本有机反应（加成/取代/消去/加聚）');

/* ══════════════════════════════════════════
 * 七、碳价校验
 * ══════════════════════════════════════════ */
console.log('\n═══ 七、碳的四价约束 ═══\n');

const c1 = carbonValenceCheck('C3H8');
ok(c1.ok && c1.carbonBonds === 2, `C3H8：剩 4 个键用于碳碳连接（2 个 C—C）→ 实际 ${c1.carbonBonds}`);

const c2 = carbonValenceCheck('C2H6');
ok(c2.ok && c2.carbonBonds === 1, 'C2H6：1 个 C—C');

const c3 = carbonValenceCheck('C3H9');
ok(!c3.ok, 'C3H9 报错（剩余键数 3 是奇数，凑不成完整键）');
console.log('    →', c3.reason);

const c4 = carbonValenceCheck('C4H10');
ok(c4.ok, 'C4H10 合法（丁烷）');

const c5 = carbonValenceCheck('C10H22');
ok(c5.ok && c5.carbonBonds === 9, 'C10H22：9 个 C—C（直链癸烷）');

/* ══════════════════════════════════════════
 * 八、边界：有机 vs 无机的分界
 * ══════════════════════════════════════════ */
console.log('\n═══ 八、边界 ═══\n');

const e1 = parseOrganicFormula('CO2');
ok(e1.ok && e1.counts.C === 1 && e1.counts.O === 2, 'CO2 能解析（C 和 O 都是有机元素），但 DoU 算出来是 (2+2-0)/2=2 —— 所以不能只看 DoU 判有机物');
const dco2 = degreeOfUnsaturation('CO2');
console.log('    CO2 DoU:', dco2.dou, '→', dco2.reason);

const e2 = parseOrganicFormula('CaCO3');
ok(!e2.ok, 'CaCO3 报缺（Ca 不是有机元素）');

console.log(`\n═══ 有机层：${pass} 通过 / ${fail} 失败 ═══\n`);
process.exit(fail === 0 ? 0 : 1);
