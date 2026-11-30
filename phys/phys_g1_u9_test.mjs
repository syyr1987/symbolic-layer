// 物理事实层测试 · 必修3 第九章 静电场及其应用
import * as M from './phys_g1_u9.mjs';

let pass = 0;
const fails = [];
const ok = (c, label) => { if (c) pass++; else fails.push(label); };
const eq = (a, b, label) => ok(a === b, `${label}（期望 ${JSON.stringify(b)}，实际 ${JSON.stringify(a)}）`);
const has = (x, sub, label) => ok(String(x == null ? '' : x).includes(sub), `${label}（缺「${sub}」）`);
const arr = (x, label) => ok(Array.isArray(x) && x.length > 0, `${label}（非空数组）`);
const nonEmpty = (x, label) => ok(typeof x === 'string' && x.length > 0, `${label}（空字符串）`);
const keysOf = (x) => (x ? Object.keys(x).join(',') : 'null');

const LFK = '层,核心问题,判据,边界';
const LFE = '层,核心问题,判据,边界,说明';
const EXK = 'no,question,answer,keyPoint';
const TK = '术语,定义,要点,注意';
const NK = '对象,数值,含义,注意';
const TPK = 'q,a,why,ok';
const Q4K = '对象,依据,要点,注意';

const lf = (q, layer, kq, kj, kb) => {
  const r = M.layerOf(q);
  eq(keysOf(r), LFK, `layerOf(${q}) 字段集`);
  eq(r && r['层'], layer, `layerOf(${q}) 层`);
  for (const k of kq) has(r && r['核心问题'], k, `layerOf(${q}).核心问题`);
  for (const k of kj) has(r && r['判据'], k, `layerOf(${q}).判据`);
  for (const k of kb) has(r && r['边界'], k, `layerOf(${q}).边界`);
};
const lfe = (q, hintSub) => {
  const r = M.layerOf(q);
  eq(keysOf(r), LFE, `layerOf(${q}) 未命中字段集`);
  for (const f of ['层', '核心问题', '判据', '边界']) eq(r && r[f], null, `layerOf(${q}).${f} null`);
  has(r && r['说明'], hintSub, `layerOf(${q}).说明`);
};
const objOf = (name, fields, kws) => {
  const o = M[name];
  ok(o != null, `${name} 存在`);
  eq(keysOf(o), fields, `${name} 字段集`);
  const filled = (x) =>
    typeof x === 'string' ? x.length > 0 : Array.isArray(x) ? x.length > 0 : typeof x === 'number';
  for (const f of fields.split(',')) ok(filled(o && o[f]), `${name}.${f} 非空`);
  for (const [f, k] of kws) has(o && o[f], k, `${name}.${f} 含 ${k}`);
};
const fnObj = (fn, q, fields, kws) => {
  const r = M[fn](q);
  eq(keysOf(r), fields, `${fn}(${q}) 字段集`);
  const filled = (x) =>
    typeof x === 'string' ? x.length > 0 : Array.isArray(x) ? x.length > 0 : typeof x === 'number';
  for (const f of fields.split(',')) ok(filled(r && r[f]), `${fn}(${q}).${f} 非空`);
  for (const [f, k] of kws) has(r && r[f], k, `${fn}(${q}).${f} 含 ${k}`);
  return r;
};
const fnEmpty = (fn, q, fields, hintSub) => {
  const r = M[fn](q);
  eq(keysOf(r), fields + ',说明', `${fn}(${q}) 未命中字段集`);
  for (const f of fields.split(',')) eq(r && r[f], null, `${fn}(${q}).${f} null`);
  has(r && r['说明'], hintSub, `${fn}(${q}).说明`);
};
const fnNull = (fn) => {
  eq(M[fn](''), null, `${fn} 空串 null`);
  eq(M[fn](null), null, `${fn} null`);
  eq(M[fn](undefined), null, `${fn} undefined`);
  eq(M[fn]('   '), null, `${fn} 纯空白`);
};
const checkEx = (list, name, n) => {
  eq(list.length, n, `${name} ${n} 题`);
  for (let i = 0; i < list.length; i++) {
    const e = list[i];
    eq(keysOf(e), EXK, `${name}[${i}] 字段集`);
    eq(e.no, i + 1, `${name}[${i}] 题号连续`);
    nonEmpty(e.question, `${name}[${i}] 题干非空`);
    nonEmpty(e.answer, `${name}[${i}] 答案非空`);
    nonEmpty(e.keyPoint, `${name}[${i}] 要点非空`);
    ok(/[。？]$/.test(e.question), `${name}[${i}] 题干带句末标点`);
  }
};

// ── 0. 导出清单与函数类型 ──
const EXPECT_OBJ = [
  'Q4F', 'LFF', 'TF', 'NMF',
  'UNIT_OPENING', 'LAYERS', 'UNIT_SKELETON', 'CONCEPT_MAP', 'ROUTES',
  'S1_INTRO', 'S2_INTRO', 'S3_INTRO', 'S4_INTRO',
  'CHARGE_CONCEPT', 'CHARGE_QUANTITY', 'FRICTION_ELECTRIFICATION', 'CONDUCTOR_INSULATOR',
  'ELECTROSTATIC_INDUCTION', 'INDUCTION_ELECTRIFICATION', 'ELECTROSCOPE', 'CHARGE_CONSERVATION', 'ELEMENTARY_CHARGE',
  'COULOMB_QUALITATIVE', 'POINT_CHARGE', 'COULOMB_LAW', 'COULOMB_FORMULA', 'COULOMB_TORSION',
  'CHARGE_HALVING', 'COULOMB_MAGNITUDE', 'COULOMB_SUPERPOSITION', 'COULOMB_EXAMPLES',
  'ELECTRIC_FIELD', 'TEST_CHARGE', 'FIELD_STRENGTH', 'POINT_CHARGE_FIELD', 'FIELD_SUPERPOSITION',
  'FIELD_LINE', 'FIELD_LINE_FEATURES', 'UNIFORM_FIELD', 'RATIO_DEFINITION',
  'ELECTROSTATIC_EQUILIBRIUM', 'CHARGE_DISTRIBUTION', 'POINT_DISCHARGE', 'LIGHTNING_ROD',
  'ELECTROSTATIC_SHIELDING', 'ELECTROSTATIC_APPLICATIONS', 'STATIC_HAZARD',
  'CROSS_LAYER', 'CHAPTER_SUMMARY',
  'S1_EXERCISES', 'S2_EXERCISES', 'S3_EXERCISES', 'S4_EXERCISES', 'REVIEW_A', 'REVIEW_B',
  'TERM_LIST', 'NUM_LIST', 'TRAPS_PROP', 'TRAPS_INTER', 'TRAPS_FIELD',
];
const EXPECT_FN = [
  'chargeConceptOf', 'chargeQuantityOf', 'frictionElectrificationOf', 'conductorInsulatorOf',
  'electrostaticInductionOf', 'inductionElectrificationOf', 'electrometerOf', 'chargeConservationOf', 'elementaryChargeOf',
  'coulombQualitativeOf', 'pointChargeOf', 'coulombLawOf', 'coulombFormulaOf', 'coulombTorsionOf',
  'chargeHalvingOf', 'coulombMagnitudeOf', 'coulombSuperpositionOf', 'coulombExamplesOf',
  'electricFieldOf', 'testChargeOf', 'fieldStrengthOf', 'pointChargeFieldOf', 'fieldSuperpositionOf',
  'fieldLineOf', 'fieldLineFeaturesOf', 'uniformFieldOf', 'ratioDefinitionOf',
  'electrostaticEquilibriumOf', 'chargeDistributionOf', 'pointDischargeOf', 'lightningRodOf',
  'electrostaticShieldingOf', 'electrostaticApplicationsOf', 'staticHazardOf',
  'crossLayerObjectOf', 'chapterSummaryOf',
  'layerOf', 'crossLayerOf', 'exerciseOf', 'termOf', 'numberOf', 'trapOf',
];
const COVER = [
  M.chargeConceptOf, M.chargeQuantityOf, M.frictionElectrificationOf, M.conductorInsulatorOf,
  M.electrostaticInductionOf, M.inductionElectrificationOf, M.electrometerOf, M.chargeConservationOf, M.elementaryChargeOf,
  M.coulombQualitativeOf, M.pointChargeOf, M.coulombLawOf, M.coulombFormulaOf, M.coulombTorsionOf,
  M.chargeHalvingOf, M.coulombMagnitudeOf, M.coulombSuperpositionOf, M.coulombExamplesOf,
  M.electricFieldOf, M.testChargeOf, M.fieldStrengthOf, M.pointChargeFieldOf, M.fieldSuperpositionOf,
  M.fieldLineOf, M.fieldLineFeaturesOf, M.uniformFieldOf, M.ratioDefinitionOf,
  M.electrostaticEquilibriumOf, M.chargeDistributionOf, M.pointDischargeOf, M.lightningRodOf,
  M.electrostaticShieldingOf, M.electrostaticApplicationsOf, M.staticHazardOf,
  M.crossLayerObjectOf, M.chapterSummaryOf,
  M.layerOf, M.crossLayerOf, M.exerciseOf, M.termOf, M.numberOf, M.trapOf,
];
const COVER_OBJ = [
  M.Q4F, M.LFF, M.TF, M.NMF,
  M.UNIT_OPENING, M.LAYERS, M.UNIT_SKELETON, M.CONCEPT_MAP,
  M.S1_INTRO, M.S2_INTRO, M.S3_INTRO, M.S4_INTRO,
  M.CHARGE_CONCEPT, M.CHARGE_QUANTITY, M.FRICTION_ELECTRIFICATION, M.CONDUCTOR_INSULATOR,
  M.ELECTROSTATIC_INDUCTION, M.INDUCTION_ELECTRIFICATION, M.ELECTROSCOPE, M.CHARGE_CONSERVATION, M.ELEMENTARY_CHARGE,
  M.COULOMB_QUALITATIVE, M.POINT_CHARGE, M.COULOMB_LAW, M.COULOMB_FORMULA, M.COULOMB_TORSION,
  M.CHARGE_HALVING, M.COULOMB_MAGNITUDE, M.COULOMB_SUPERPOSITION, M.COULOMB_EXAMPLES,
  M.ELECTRIC_FIELD, M.TEST_CHARGE, M.FIELD_STRENGTH, M.POINT_CHARGE_FIELD, M.FIELD_SUPERPOSITION,
  M.FIELD_LINE, M.FIELD_LINE_FEATURES, M.UNIFORM_FIELD, M.RATIO_DEFINITION,
  M.ELECTROSTATIC_EQUILIBRIUM, M.CHARGE_DISTRIBUTION, M.POINT_DISCHARGE, M.LIGHTNING_ROD,
  M.ELECTROSTATIC_SHIELDING, M.ELECTROSTATIC_APPLICATIONS, M.STATIC_HAZARD,
  M.CROSS_LAYER, M.CHAPTER_SUMMARY,
  M.S1_EXERCISES, M.S2_EXERCISES, M.S3_EXERCISES, M.S4_EXERCISES, M.REVIEW_A, M.REVIEW_B,
  M.TERM_LIST, M.NUM_LIST, M.TRAPS_PROP, M.TRAPS_INTER, M.TRAPS_FIELD,
];

eq(Object.keys(M).length, 102, '导出总数 102');
eq(EXPECT_OBJ.length, 60, 'EXPECT_OBJ 60 项');
eq(EXPECT_FN.length, 42, 'EXPECT_FN 42 项');
eq(COVER.length, 42, 'COVER 42 项');
eq(COVER_OBJ.length, 59, 'COVER_OBJ 59 项');
for (const k of EXPECT_OBJ) ok(M[k] !== undefined && typeof M[k] !== 'function', `导出 ${k} 存在且非函数`);
for (const k of EXPECT_FN) ok(typeof M[k] === 'function', `导出 ${k} 是函数`);
for (const f of COVER) ok(typeof f === 'function', 'COVER 项是函数');
for (const o of COVER_OBJ) ok(o !== undefined, 'COVER_OBJ 项存在');
const fnNames = Object.keys(M).filter((k) => typeof M[k] === 'function');
eq(fnNames.length, 42, '实测函数 42 个');
for (const k of fnNames) ok(EXPECT_FN.includes(k), `实测函数 ${k} 在清单内`);
const objNames = Object.keys(M).filter((k) => typeof M[k] !== 'function');
eq(objNames.length, 60, '实测非函数 60 个');
for (const k of objNames) ok(EXPECT_OBJ.includes(k), `实测非函数 ${k} 在清单内`);

// 四字段常量内容
eq(M.Q4F.join(','), '对象,依据,要点,注意', 'Q4F 内容');
eq(M.LFF.join(','), '层,核心问题,判据,边界', 'LFF 内容');
eq(M.TF.join(','), '术语,定义,要点,注意', 'TF 内容');
eq(M.NMF.join(','), '对象,数值,含义,注意', 'NMF 内容');
for (const f of M.Q4F) nonEmpty(f, `Q4F 项 ${f}`);
for (const f of M.LFF) nonEmpty(f, `LFF 项 ${f}`);
for (const f of M.TF) nonEmpty(f, `TF 项 ${f}`);
for (const f of M.NMF) nonEmpty(f, `NMF 项 ${f}`);

// ── 1. 章扉页与骨架 ──
objOf('UNIT_OPENING', '章号,章名,书页,节数,引文,引文出处,节首引文,节首引文作者,核心问题,学习路径', [
  ['章号', '第九章'],
  ['章名', '静电场及其应用'],
  ['书页', '1-24'],
  ['引文', '海滩上玩耍的男孩'],
  ['引文', '尚待发现的真理的大海'],
  ['引文出处', '牛顿'],
  ['节首引文', '直到库仑定律发表的时候'],
  ['节首引文作者', '劳厄'],
  ['核心问题', '电荷从哪来'],
  ['核心问题', '这个力靠什么传递'],
  ['学习路径', '库仑定律'],
  ['学习路径', '静电平衡'],
]);
eq(M.UNIT_OPENING['节数'], 4, 'UNIT_OPENING.节数 为数字 4');

// ROUTES 路由表自检：同一个词不能归属两个对象，否则又退化成短词抢长词
eq(M.ROUTES.length, 36, 'ROUTES 36 项');
{
  const own = new Map();
  for (const r of M.ROUTES) {
    ok(typeof r.key === 'string' && r.key.length > 0, `ROUTES ${r.key} key 非空`);
    ok(typeof r.name === 'string' && r.name.length > 0, `ROUTES ${r.key} name 非空`);
    arr(r.terms, `ROUTES ${r.key} terms 非空`);
    for (const t of r.terms) {
      const tt = String(t).replace(/\s/g, '');
      if (!own.has(tt)) own.set(tt, []);
      own.get(tt).push(r.key);
    }
  }
  const dup = [...own.entries()].filter(([, ks]) => new Set(ks).size > 1);
  eq(dup.length, 0, 'ROUTES 零重复归属');
  ok(own.size >= 140, `ROUTES 词总数 ${own.size} >= 140`);
}

eq(M.LAYERS.length, 3, 'LAYERS 3 层');
eq(keysOf(M.LAYERS), '0,1,2', 'LAYERS 数组长度 3');
for (let i = 0; i < 3; i++) eq(keysOf(M.LAYERS[i]), LFK, `LAYERS[${i}] 字段集`);
eq(M.LAYERS[0]['层'], '电荷层', 'LAYERS[0].层');
eq(M.LAYERS[1]['层'], '作用层', 'LAYERS[1].层');
eq(M.LAYERS[2]['层'], '场层', 'LAYERS[2].层');
has(M.LAYERS[0]['核心问题'], '带多少', 'LAYERS[0].核心问题');
has(M.LAYERS[0]['核心问题'], '电荷从哪来到哪去', 'LAYERS[0].核心问题');
has(M.LAYERS[0]['判据'], '元电荷', 'LAYERS[0].判据');
has(M.LAYERS[0]['判据'], '验电器', 'LAYERS[0].判据');
has(M.LAYERS[0]['边界'], '不管电荷之间有多大的力', 'LAYERS[0].边界');
has(M.LAYERS[1]['核心问题'], '有多大的力', 'LAYERS[1].核心问题');
has(M.LAYERS[1]['核心问题'], '沿什么方向', 'LAYERS[1].核心问题');
has(M.LAYERS[1]['判据'], '库仑', 'LAYERS[1].判据');
has(M.LAYERS[1]['判据'], '扭秤', 'LAYERS[1].判据');
has(M.LAYERS[1]['判据'], '平方反比', 'LAYERS[1].判据');
has(M.LAYERS[1]['边界'], '不解释这个力靠什么传递', 'LAYERS[1].边界');
has(M.LAYERS[2]['核心问题'], '靠什么传递', 'LAYERS[2].核心问题');
has(M.LAYERS[2]['核心问题'], '导体放进电场会变成什么样', 'LAYERS[2].核心问题');
has(M.LAYERS[2]['判据'], '静电屏蔽', 'LAYERS[2].判据');
has(M.LAYERS[2]['判据'], '静电除尘', 'LAYERS[2].判据');
has(M.LAYERS[2]['边界'], '不再回到库仑定律逐个算力', 'LAYERS[2].边界');
for (let i = 0; i < 3; i++) ok(!/9\.[1-4]/.test(M.LAYERS[i]['判据']), `LAYERS[${i}].判据 不含节号`);

objOf('UNIT_SKELETON', '三层划分,合并依据,单一判据,节次归属,边界', [
  ['三层划分', '电荷层'],
  ['三层划分', '作用层'],
  ['三层划分', '场层'],
  ['合并依据', '9.3'],
  ['合并依据', '9.4'],
  ['合并依据', '场怎么描述'],
  ['单一判据', '这个物体带电吗'],
  ['单一判据', '有多大的力'],
  ['单一判据', '靠什么传递'],
  ['节次归属', '9.1 独立归电荷层'],
  ['节次归属', '9.2 独立归作用层'],
  ['节次归属', '9.3 与 9.4 合并归场层'],
  ['边界', '静止电荷产生的静电场'],
  ['边界', '真空中的静止点电荷'],
]);

objOf('CONCEPT_MAP', '中心概念,上游,下游,关键量', [
  ['中心概念', '静电场'],
  ['上游', '电荷量'],
  ['上游', '元电荷'],
  ['下游', '库仑定律'],
  ['下游', '电场强度'],
  ['下游', '静电平衡'],
  ['关键量', '9.0×10⁹ N·m²/C²'],
  ['关键量', 'N/C'],
]);

// ── 1b. 四节 INTRO ──
objOf('S1_INTRO', '节号,节名,书页,核心问题,问题情境,电荷的发现,两种电荷,电荷量,摩擦起电,微观解释,导体与绝缘体,静电感应,感应起电,静电感应实验,验电器,静电计,电荷守恒定律,普遍表述,元电荷,元电荷数值,比荷,注意', [
  ['节号', '9.1'],
  ['节名', '电荷'],
  ['书页', '2-5'],
  ['核心问题', '摩擦可以使物体带电'],
  ['电荷的发现', '泰勒斯'],
  ['电荷的发现', '顿牟掇芥'],
  ['电荷的发现', '吉尔伯特'],
  ['电荷的发现', 'electricity'],
  ['两种电荷', '富兰克林'],
  ['两种电荷', '自然界的电荷只有两种'],
  ['电荷量', '库仑'],
  ['电荷量', '负电荷的电荷量为负值'],
  ['摩擦起电', '使物体带电的方式称为摩擦起电'],
  ['微观解释', '电中性'],
  ['微观解释', '得到电子而带负电'],
  ['导体与绝缘体', '自由电子'],
  ['导体与绝缘体', '几乎不存在能自由移动的电荷'],
  ['静电感应', '靠近带电体的一端带异种电荷'],
  ['感应起电', '利用静电感应使金属导体带电'],
  ['静电感应实验', '两片金属箔'],
  ['静电感应实验', '金属箔又闭合'],
  ['验电器', '检测物体是否带电'],
  ['静电计', '把金属箔换成指针'],
  ['电荷守恒定律', '既不会创生，也不会消灭'],
  ['电荷守恒定律', '电荷的总量保持不变'],
  ['普遍表述', '正电子'],
  ['普遍表述', '代数和保持不变'],
  ['元电荷', '最小的电荷量'],
  ['元电荷', '整数倍'],
  ['元电荷数值', '1.602 176 634×10⁻¹⁹ C'],
  ['元电荷数值', '1.60×10⁻¹⁹ C'],
  ['比荷', '9.11×10⁻³¹ kg'],
  ['比荷', '1.76×10¹¹ C/kg'],
  ['注意', '转移的是电子而不是质子'],
]);

objOf('S2_INTRO', '节号,节名,书页,核心问题,问题情境,定性结论,类比猜想,库仑扭秤,扭秤结论,电荷量平分,库仑定律,公式,静电力常量,点电荷,数量级感受,例题1,静电力叠加,例题2,注意', [
  ['节号', '9.2'],
  ['节名', '库仑定律'],
  ['书页', '6-9'],
  ['核心问题', '定量关系'],
  ['问题情境', '铁架台'],
  ['定性结论', '随着电荷量的增大而增大'],
  ['定性结论', '随着距离的增大而减小'],
  ['类比猜想', '平方反比'],
  ['库仑扭秤', '细银丝'],
  ['库仑扭秤', '扭转悬丝'],
  ['扭秤结论', 'F ∝ 1/r²'],
  ['电荷量平分', 'q/2'],
  ['电荷量平分', 'q/4'],
  ['库仑定律', '与它们的电荷量的乘积成正比'],
  ['库仑定律', '作用力的方向在它们的连线上'],
  ['库仑定律', '静电力或库仑力'],
  ['公式', 'F ＝ k q1q2/r²'],
  ['公式', '同种时作用力为斥力'],
  ['静电力常量', '9.0×10⁹ N·m²/C²'],
  ['点电荷', '可以忽略'],
  ['数量级感受', '一百万吨'],
  ['数量级感受', '几百库仑'],
  ['例题1', '5.3×10⁻¹¹ m'],
  ['例题1', '8.2×10⁻⁸ N'],
  ['例题1', '3.6×10⁻⁴⁷ N'],
  ['例题1', '2.3×10³⁹'],
  ['静电力叠加', '矢量和'],
  ['例题2', '50 cm'],
  ['例题2', '0.144 N'],
  ['例题2', '0.25 N'],
  ['注意', '真空中的静止点电荷'],
  ['注意', '木髓小球'],
]);

objOf('S3_INTRO', '节号,节名,书页,核心问题,问题情境,电场,场的物质性,静电场,试探电荷,场源电荷,思考与讨论,比值推演,电场强度,单位,方向,点电荷的电场,电场叠加,球形带电体等效,电场线,电场线特点,典型电场线,电场线是假想的,匀强电场,匀强电场实例,比值定义法,注意', [
  ['节号', '9.3'],
  ['节名', '电场 电场强度'],
  ['书页', '10-17'],
  ['核心问题', '靠什么传递'],
  ['问题情境', '头发会竖起来'],
  ['电场', '法拉第'],
  ['电场', '看不见、摸不着'],
  ['场的物质性', '物质存在的一种形式'],
  ['静电场', '静止电荷产生的电场'],
  ['试探电荷', '不影响原来要研究的电场'],
  ['试探电荷', '体积很小'],
  ['场源电荷', '激发电场的带电体'],
  ['思考与讨论', '比值 F/q'],
  ['比值推演', 'F1/q1 ＝ F2/q2 ＝ kQ/r²'],
  ['电场强度', 'E ＝ F/q'],
  ['单位', 'N/C'],
  ['方向', '正电荷在该点所受的静电力的方向相同'],
  ['方向', '负电荷'],
  ['点电荷的电场', 'E ＝ kQ/r²'],
  ['点电荷的电场', '沿半径向外'],
  ['点电荷的电场', '沿半径向内'],
  ['电场叠加', '矢量和'],
  ['球形带电体等效', 'r > R'],
  ['电场线', '切线方向'],
  ['电场线', '较密'],
  ['电场线', '较疏'],
  ['电场线特点', '不相交'],
  ['电场线特点', '终止于无限远或负电荷'],
  ['典型电场线', '辐射状'],
  ['电场线是假想的', '蓖麻油'],
  ['匀强电场', '大小相等、方向相同'],
  ['匀强电场', '间隔相等的平行线'],
  ['匀强电场实例', '平行金属板'],
  ['匀强电场实例', '除边缘外'],
  ['比值定义法', '密度 ρ'],
  ['比值定义法', '速度 v'],
  ['注意', '定义式'],
]);

objOf('S4_INTRO', '节号,节名,书页,核心问题,问题情境,静电平衡,静电平衡结论,电荷分布,空气的电离,尖端放电,避雷针,电晕,静电屏蔽,金属网屏蔽,静电危害,静电吸附,静电除尘,静电喷漆,静电复印,注意', [
  ['节号', '9.4'],
  ['节名', '静电的防止与利用'],
  ['书页', '18-22'],
  ['核心问题', '导体放进电场会变成什么样'],
  ['问题情境', '静电释放器'],
  ['静电平衡', '静电感应'],
  ['静电平衡', '自由电子不再发生定向移动'],
  ['静电平衡结论', '内部的电场强度处处为 0'],
  ['电荷分布', '外表面'],
  ['电荷分布', '越尖锐的位置'],
  ['空气的电离', '正负电荷分离'],
  ['尖端放电', '与尖端上的电荷中和'],
  ['尖端放电', '从尖端失去电荷'],
  ['避雷针', '粗导线'],
  ['避雷针', '中和空气中的电荷'],
  ['电晕', '绿色光晕'],
  ['静电屏蔽', '空腔'],
  ['静电屏蔽', '处处为 0'],
  ['金属网屏蔽', '金属网也能起到屏蔽作用'],
  ['金属网屏蔽', '两条导线'],
  ['静电危害', '瓦斯爆炸'],
  ['静电危害', '麻醉剂爆炸'],
  ['静电吸附', '吸附在电极上'],
  ['静电除尘', '板状收集器 A'],
  ['静电除尘', '线状电离器 B'],
  ['静电除尘', '漏斗'],
  ['静电喷漆', '雾化器'],
  ['静电喷漆', '正极的工件'],
  ['静电复印', '有机光导体鼓'],
  ['静电复印', 'OPC'],
  ['静电复印', '充电、曝光、显影、转印、放电'],
  ['注意', '不是外场消失了'],
  ['注意', '不等于「内部没有电荷」'],
]);

// ── 2. 电荷层（9.1）常量 + 对象函数 + 习题 ──
objOf('CHARGE_CONCEPT', Q4K, [
  ['对象', '电荷与两种电荷'],
  ['依据', '泰勒斯'],
  ['依据', '顿牟掇芥'],
  ['依据', '吉尔伯特'],
  ['依据', 'electricity'],
  ['要点', '富兰克林'],
  ['要点', '正电荷'],
  ['要点', '负电荷'],
  ['要点', '自然界的电荷只有两种'],
  ['注意', '实验事实'],
]);
objOf('CHARGE_QUANTITY', Q4K, [
  ['对象', '电荷量'],
  ['依据', '电荷的多少'],
  ['依据', '用 Q 表示'],
  ['要点', '库仑'],
  ['要点', '符号是 C'],
  ['要点', '正值'],
  ['要点', '负值'],
  ['注意', '1881 年第 1 届国际电学大会'],
  ['注意', '1 A 恒定电流在 1 s'],
  ['注意', '代数量'],
]);
objOf('FRICTION_ELECTRIFICATION', Q4K, [
  ['对象', '摩擦起电'],
  ['依据', '质子'],
  ['依据', '中子'],
  ['依据', '电中性'],
  ['要点', '原子核的结构一般是很稳定的'],
  ['要点', '束缚较弱'],
  ['要点', '得到电子而带负电'],
  ['要点', '失去电子的物体则带正电'],
  ['注意', '转移的是电子，不是质子'],
]);
objOf('CONDUCTOR_INSULATOR', Q4K, [
  ['对象', '导体与绝缘体的微观模型'],
  ['依据', '微观结构不同'],
  ['要点', '自由电子'],
  ['要点', '带正电的离子'],
  ['要点', '平衡位置附近振动而不移动'],
  ['要点', '只有自由电子穿梭其中'],
  ['要点', '几乎不存在能自由移动的电荷'],
  ['注意', '简化描述'],
  ['注意', '也是一个物理模型'],
]);
objOf('ELECTROSTATIC_INDUCTION', Q4K, [
  ['对象', '静电感应'],
  ['依据', '绝缘柱支持的导体 A 和 B'],
  ['依据', '带电体 C 移近导体 A'],
  ['依据', '金属箔张开'],
  ['要点', '趋向或远离带电体'],
  ['要点', '靠近带电体的一端带异种电荷'],
  ['要点', '远离带电体的一端带同种电荷'],
  ['注意', '等量异种'],
  ['注意', '不是带电体把电荷传给了导体'],
]);
objOf('INDUCTION_ELECTRIFICATION', Q4K, [
  ['对象', '感应起电'],
  ['依据', '利用静电感应使金属导体带电'],
  ['要点', '金属箔仍张开'],
  ['要点', '分别带上了异种电荷'],
  ['要点', '重新中和'],
  ['要点', '都不带电'],
  ['注意', '先后顺序决定结果'],
  ['注意', '不需要带电体与导体接触'],
]);
objOf('ELECTROSCOPE', Q4K, [
  ['对象', '验电器与静电计'],
  ['依据', '18 世纪'],
  ['依据', '两片金属箔'],
  ['依据', '绝缘的瓶塞'],
  ['要点', '带同种电荷相互排斥而张开'],
  ['要点', '换成指针'],
  ['要点', '静电计'],
  ['注意', '不能测出电荷量的具体数值'],
  ['注意', '比较电荷量的相对多少'],
]);
objOf('CHARGE_CONSERVATION', Q4K, [
  ['对象', '电荷守恒定律'],
  ['依据', '从导体的一部分转移到另一部分'],
  ['依据', '都没有创造电荷'],
  ['要点', '既不会创生，也不会消灭'],
  ['要点', '电荷的总量保持不变'],
  ['注意', '高能光子'],
  ['注意', '正电子'],
  ['注意', '代数和保持不变'],
  ['注意', '与外界没有电荷交换的系统'],
]);
objOf('ELEMENTARY_CHARGE', Q4K, [
  ['对象', '元电荷与比荷'],
  ['依据', '最小电荷量'],
  ['依据', '质子、正电子所带的电荷量与它相同'],
  ['要点', '用 e 表示'],
  ['要点', '整数倍'],
  ['要点', '不能连续变化'],
  ['要点', '密立根'],
  ['要点', '1.602 176 634×10⁻¹⁹ C'],
  ['要点', '1.60×10⁻¹⁹ C'],
  ['注意', '不是「一种叫元电荷的粒子」'],
  ['注意', '9.11×10⁻³¹ kg'],
  ['注意', '1.76×10¹¹ C/kg'],
]);

fnObj('chargeConceptOf', '电荷', Q4K, [['对象', '电荷与两种电荷'], ['要点', '自然界的电荷只有两种']]);
fnObj('chargeConceptOf', '富兰克林', Q4K, [['对象', '电荷与两种电荷']]);
fnObj('chargeQuantityOf', '电荷量', Q4K, [['对象', '电荷量'], ['要点', '库仑']]);
fnObj('chargeQuantityOf', '电荷的多少', Q4K, [['对象', '电荷量']]);
fnObj('frictionElectrificationOf', '摩擦起电', Q4K, [['对象', '摩擦起电']]);
fnObj('frictionElectrificationOf', '得到电子', Q4K, [['对象', '摩擦起电']]);
fnObj('conductorInsulatorOf', '导体', Q4K, [['对象', '导体与绝缘体的微观模型']]);
fnObj('conductorInsulatorOf', '绝缘体', Q4K, [['对象', '导体与绝缘体的微观模型']]);
fnObj('electrostaticInductionOf', '静电感应', Q4K, [['对象', '静电感应']]);
fnObj('inductionElectrificationOf', '感应起电', Q4K, [['对象', '感应起电']]);
fnObj('electrometerOf', '验电器', Q4K, [['对象', '验电器与静电计']]);
fnObj('electrometerOf', '静电计', Q4K, [['对象', '验电器与静电计']]);
fnObj('chargeConservationOf', '电荷守恒定律', Q4K, [['对象', '电荷守恒定律']]);
fnObj('chargeConservationOf', '代数和', Q4K, [['对象', '电荷守恒定律']]);
fnObj('elementaryChargeOf', '元电荷', Q4K, [['对象', '元电荷与比荷']]);
fnObj('elementaryChargeOf', '比荷', Q4K, [['对象', '元电荷与比荷']]);

fnEmpty('chargeConceptOf', '电荷量', Q4K, '问的是「电荷量」');
fnEmpty('chargeConceptOf', '光合作用', Q4K, '没有命中「电荷与两种电荷」的任何专用词');
fnEmpty('chargeQuantityOf', '光合作用', Q4K, '请改问');
fnEmpty('frictionElectrificationOf', '光合作用', Q4K, '请改问');
fnEmpty('conductorInsulatorOf', '光合作用', Q4K, '请改问');
fnEmpty('electrostaticInductionOf', '光合作用', Q4K, '请改问');
fnEmpty('inductionElectrificationOf', '光合作用', Q4K, '请改问');
fnEmpty('electrometerOf', '光合作用', Q4K, '请改问');
fnEmpty('chargeConservationOf', '光合作用', Q4K, '请改问');
fnEmpty('elementaryChargeOf', '光合作用', Q4K, '请改问');

for (const f of ['chargeConceptOf', 'chargeQuantityOf', 'frictionElectrificationOf', 'conductorInsulatorOf', 'electrostaticInductionOf', 'inductionElectrificationOf', 'electrometerOf', 'chargeConservationOf', 'elementaryChargeOf']) fnNull(f);

checkEx(M.S1_EXERCISES, 'S1_EXERCISES', 4);
has(M.S1_EXERCISES[0].question, '金属门把手', 'S1_EXERCISES[0] 题干');
has(M.S1_EXERCISES[0].answer, '静电感应', 'S1_EXERCISES[0] 答案');
has(M.S1_EXERCISES[0].keyPoint, '摩擦起电', 'S1_EXERCISES[0] 要点');
has(M.S1_EXERCISES[1].question, '-1.0×10⁻⁸ C', 'S1_EXERCISES[1] 题干');
has(M.S1_EXERCISES[1].answer, '电子是由 B 转移到 A', 'S1_EXERCISES[1] 答案');
has(M.S1_EXERCISES[1].answer, '6.25×10¹⁰', 'S1_EXERCISES[1] 答案电子数');
has(M.S1_EXERCISES[1].keyPoint, '电子数', 'S1_EXERCISES[1] 要点');
has(M.S1_EXERCISES[2].question, '虚线 1', 'S1_EXERCISES[2] 题干');
has(M.S1_EXERCISES[2].question, '虚线 2', 'S1_EXERCISES[2] 题干');
has(M.S1_EXERCISES[2].answer, 'QA', 'S1_EXERCISES[2] 答案');
has(M.S1_EXERCISES[2].keyPoint, '代数和为 0', 'S1_EXERCISES[2] 要点');
has(M.S1_EXERCISES[3].question, '元电荷', 'S1_EXERCISES[3] 题干');
has(M.S1_EXERCISES[3].answer, '都不正确', 'S1_EXERCISES[3] 答案');
has(M.S1_EXERCISES[3].answer, '1.60×10⁻¹⁹ C', 'S1_EXERCISES[3] 答案');
has(M.S1_EXERCISES[3].keyPoint, '量子化', 'S1_EXERCISES[3] 要点');

// ── 3. 作用层（9.2）常量 + 对象函数 + 习题 ──
objOf('COULOMB_QUALITATIVE', Q4K, [
  ['对象', '电荷之间作用力的定性规律'],
  ['依据', '铁架台'],
  ['依据', 'P1、P2、P3'],
  ['依据', '丝线'],
  ['要点', '随着电荷量的增大而增大'],
  ['要点', '随着距离的增大而减小'],
  ['注意', '定性结论'],
  ['注意', '不能从定性规律直接外推出平方反比'],
]);
objOf('POINT_CHARGE', Q4K, [
  ['对象', '点电荷'],
  ['依据', '大小、形状以及电荷分布'],
  ['要点', '比它们自身的大小大得多'],
  ['要点', '可以忽略'],
  ['要点', '带电的点'],
  ['注意', '类似于力学中的质点'],
  ['注意', '理想化模型'],
  ['注意', '不是「电荷量很小的电荷」'],
]);
objOf('COULOMB_LAW', Q4K, [
  ['对象', '库仑定律'],
  ['依据', '扭秤实验'],
  ['依据', '卡文迪什'],
  ['依据', '普里斯特利'],
  ['要点', '真空中两个静止点电荷'],
  ['要点', '与它们的电荷量的乘积成正比'],
  ['要点', '与它们的距离的二次方成反比'],
  ['要点', '作用力的方向在它们的连线上'],
  ['要点', '静电力或库仑力'],
  ['注意', '适用条件是真空中的静止点电荷'],
]);
objOf('COULOMB_FORMULA', Q4K, [
  ['对象', '库仑定律的公式与静电力常量'],
  ['依据', 'F ＝ k q1q2/r²'],
  ['依据', '比例系数'],
  ['要点', '9.0×10⁹ N·m²/C²'],
  ['要点', '斥力'],
  ['要点', '引力'],
  ['注意', '绝对值'],
  ['注意', '方向另外判断'],
]);
objOf('COULOMB_TORSION', Q4K, [
  ['对象', '库仑扭秤实验'],
  ['依据', '细银丝'],
  ['依据', '绝缘棒'],
  ['依据', '悬丝处于自然状态'],
  ['要点', '接触 A'],
  ['要点', '带同种电荷'],
  ['要点', '扭转悬丝使 A 回到初始位置'],
  ['要点', '悬丝扭转的角度'],
  ['要点', 'F 与 r 的二次方成反比'],
  ['注意', '木髓小球'],
  ['注意', '作为假设提出的'],
]);
objOf('CHARGE_HALVING', Q4K, [
  ['对象', '电荷量的平分方法'],
  ['依据', '还不知道怎样测量物体所带的电荷量'],
  ['要点', '一个带电、一个不带电'],
  ['要点', '互相接触'],
  ['要点', '作用力相等'],
  ['要点', 'q/2、q/4、q/8'],
  ['注意', '两个金属球完全相同'],
  ['注意', '带异种电荷接触时要先求代数和再平分'],
]);
objOf('COULOMB_MAGNITUDE', Q4K, [
  ['对象', '库仑的数量级'],
  ['依据', '两个电荷量为 1 C 的点电荷在真空中相距 1 m'],
  ['依据', '9.0×10⁹ N'],
  ['要点', '一百万吨'],
  ['要点', '几乎不可能'],
  ['要点', '不到百万分之一库仑'],
  ['要点', '几百库仑'],
  ['注意', '1 C 是极大的电荷量'],
]);
objOf('COULOMB_SUPERPOSITION', Q4K, [
  ['对象', '静电力的叠加'],
  ['依据', '不因第三个点电荷的存在而改变'],
  ['要点', '矢量和'],
  ['要点', '许多点电荷组成'],
  ['要点', '电荷分布'],
  ['注意', '不是代数和'],
  ['注意', '平行四边形定则'],
]);
objOf('COULOMB_EXAMPLES', Q4K, [
  ['对象', '库仑定律的两个例题'],
  ['依据', '5.3×10⁻¹¹ m'],
  ['依据', '50 cm'],
  ['依据', '2.0×10⁻⁶ C'],
  ['要点', '8.2×10⁻⁸ N'],
  ['要点', '3.6×10⁻⁴⁷ N'],
  ['要点', '2.3×10³⁹'],
  ['要点', '0.144 N'],
  ['要点', '0.25 N'],
  ['要点', '2F1cos30°'],
  ['注意', '只适用于微观带电粒子'],
]);

fnObj('coulombQualitativeOf', '定性', Q4K, [['对象', '电荷之间作用力的定性规律']]);
fnObj('coulombQualitativeOf', '同种电荷', Q4K, [['对象', '电荷之间作用力的定性规律']]);
fnObj('pointChargeOf', '点电荷', Q4K, [['对象', '点电荷']]);
fnObj('pointChargeOf', '理想化模型', Q4K, [['对象', '点电荷']]);
fnObj('coulombLawOf', '库仑定律', Q4K, [['对象', '库仑定律']]);
fnObj('coulombLawOf', '平方反比', Q4K, [['对象', '库仑定律']]);
fnObj('coulombFormulaOf', '公式', Q4K, [['对象', '库仑定律的公式与静电力常量']]);
fnObj('coulombFormulaOf', '静电力常量', Q4K, [['对象', '库仑定律的公式与静电力常量']]);
fnObj('coulombTorsionOf', '扭秤', Q4K, [['对象', '库仑扭秤实验']]);
fnObj('coulombTorsionOf', '悬丝', Q4K, [['对象', '库仑扭秤实验']]);
fnObj('chargeHalvingOf', '平分', Q4K, [['对象', '电荷量的平分方法']]);
fnObj('chargeHalvingOf', 'q/2', Q4K, [['对象', '电荷量的平分方法']]);
fnObj('coulombMagnitudeOf', '数量级', Q4K, [['对象', '库仑的数量级']]);
fnObj('coulombMagnitudeOf', '一百万吨', Q4K, [['对象', '库仑的数量级']]);
fnObj('coulombSuperpositionOf', '叠加', Q4K, [['对象', '静电力的叠加']]);
fnObj('coulombSuperpositionOf', '矢量和', Q4K, [['对象', '静电力的叠加']]);
fnObj('coulombExamplesOf', '例题', Q4K, [['对象', '库仑定律的两个例题']]);
fnObj('coulombExamplesOf', '氢原子', Q4K, [['对象', '库仑定律的两个例题']]);

fnEmpty('pointChargeOf', '点电荷的电场', Q4K, '问的是「点电荷的电场」');
fnEmpty('coulombQualitativeOf', '光合作用', Q4K, '请改问');
fnEmpty('pointChargeOf', '光合作用', Q4K, '请改问');
fnEmpty('coulombLawOf', '光合作用', Q4K, '请改问');
fnEmpty('coulombFormulaOf', '光合作用', Q4K, '请改问');
fnEmpty('coulombTorsionOf', '光合作用', Q4K, '请改问');
fnEmpty('chargeHalvingOf', '光合作用', Q4K, '请改问');
fnEmpty('coulombMagnitudeOf', '光合作用', Q4K, '请改问');
fnEmpty('coulombSuperpositionOf', '光合作用', Q4K, '请改问');
fnEmpty('coulombExamplesOf', '光合作用', Q4K, '请改问');

for (const f of ['coulombQualitativeOf', 'pointChargeOf', 'coulombLawOf', 'coulombFormulaOf', 'coulombTorsionOf', 'chargeHalvingOf', 'coulombMagnitudeOf', 'coulombSuperpositionOf', 'coulombExamplesOf']) fnNull(f);

checkEx(M.S2_EXERCISES, 'S2_EXERCISES', 5);
has(M.S2_EXERCISES[0].question, '3q/8', 'S2_EXERCISES[0] 题干');
has(M.S2_EXERCISES[0].answer, 'q/2', 'S2_EXERCISES[0] 答案');
has(M.S2_EXERCISES[0].keyPoint, '平分', 'S2_EXERCISES[0] 要点');
has(M.S2_EXERCISES[1].question, '球心相距 3r', 'S2_EXERCISES[1] 题干');
has(M.S2_EXERCISES[1].answer, '电荷中心距离大于 3r', 'S2_EXERCISES[1] 答案');
has(M.S2_EXERCISES[1].keyPoint, '只适用于点电荷', 'S2_EXERCISES[1] 要点');
has(M.S2_EXERCISES[2].question, '不带电的同样的金属小球 C', 'S2_EXERCISES[2] 题干');
has(M.S2_EXERCISES[2].answer, 'F/8', 'S2_EXERCISES[2] 答案');
has(M.S2_EXERCISES[2].keyPoint, '带符号算', 'S2_EXERCISES[2] 要点');
has(M.S2_EXERCISES[3].question, '正方形的每个顶点', 'S2_EXERCISES[3] 题干');
has(M.S2_EXERCISES[3].answer, '√2', 'S2_EXERCISES[3] 答案');
has(M.S2_EXERCISES[3].keyPoint, '对角线', 'S2_EXERCISES[3] 要点');
has(M.S2_EXERCISES[4].question, '13 cm', 'S2_EXERCISES[4] 题干');
has(M.S2_EXERCISES[4].answer, '12 cm', 'S2_EXERCISES[4] 答案');
has(M.S2_EXERCISES[4].keyPoint, 'mg tanθ', 'S2_EXERCISES[4] 要点');

// ── 4. 场层（9.3）常量 + 对象函数 + 习题 ──
objOf('ELECTRIC_FIELD', Q4K, [
  ['对象', '电场'],
  ['依据', '法拉第'],
  ['依据', '19 世纪 30 年代'],
  ['要点', '看不见、摸不着的'],
  ['要点', '性质来认识它'],
  ['要点', '电荷 A 的电场对电荷 B 的作用'],
  ['注意', '客观存在'],
  ['注意', '具有能量'],
  ['注意', '物质存在的一种形式'],
  ['注意', '力线'],
]);
objOf('TEST_CHARGE', Q4K, [
  ['对象', '试探电荷与场源电荷'],
  ['依据', '将电荷放入电场中'],
  ['依据', '从电荷所受的静电力入手'],
  ['要点', '电荷量和体积都很小'],
  ['要点', '不影响原来要研究的电场'],
  ['要点', '便于用它来研究电场各点的性质'],
  ['要点', '场源电荷'],
  ['要点', '源电荷'],
  ['注意', '两个不同要求'],
]);
objOf('FIELD_STRENGTH', Q4K, [
  ['对象', '电场强度'],
  ['依据', 'F1/q1 ＝ F2/q2 ＝ kQ/r²'],
  ['要点', '跟该点的试探电荷的电荷量无关'],
  ['要点', '与产生电场的场源电荷的电荷量 Q'],
  ['要点', 'E ＝ F/q'],
  ['注意', '矢量'],
  ['注意', '正电荷在该点所受的静电力的方向相同'],
  ['注意', 'N/C'],
  ['注意', '1 N/C ＝ 1 N/1 C'],
]);
objOf('POINT_CHARGE_FIELD', Q4K, [
  ['对象', '点电荷的电场'],
  ['依据', '最简单的场源电荷'],
  ['依据', 'E ＝ kQ/r²'],
  ['要点', '球面上各点的电场强度大小相等'],
  ['要点', '沿半径向外'],
  ['要点', '沿半径向内'],
  ['注意', '定义式'],
  ['注意', '只对点电荷的场成立'],
]);
objOf('FIELD_SUPERPOSITION', Q4K, [
  ['对象', '电场强度的叠加'],
  ['依据', '等于各点电荷单独对这个点电荷的静电力的矢量和'],
  ['要点', '矢量和'],
  ['要点', '分成若干小块'],
  ['要点', '足够小就可以看成点电荷'],
  ['注意', '均匀带电球体'],
  ['注意', '球心'],
  ['注意', 'r > R'],
]);
objOf('FIELD_LINE', Q4K, [
  ['对象', '电场线'],
  ['依据', '法拉第采用了一个简洁的方法来描述电场'],
  ['要点', '有方向的曲线'],
  ['要点', '切线方向表示该点的电场强度方向'],
  ['要点', '电场线较密'],
  ['要点', '电场线较疏'],
  ['注意', '不是实际存在的线'],
  ['注意', '假想的线'],
  ['注意', '蓖麻油'],
]);
objOf('FIELD_LINE_FEATURES', Q4K, [
  ['对象', '电场线的特点'],
  ['依据', '等量异种点电荷的电场线图'],
  ['依据', '等量同种点电荷的电场线图'],
  ['要点', '从正电荷或无限远出发'],
  ['要点', '终止于无限远或负电荷'],
  ['要点', '不相交'],
  ['要点', '不可能有两个方向'],
  ['注意', '单值性'],
  ['注意', '一般不与电场线重合'],
]);
objOf('UNIFORM_FIELD', Q4K, [
  ['对象', '匀强电场'],
  ['依据', '大小相等、方向相同'],
  ['要点', '应该是平行的'],
  ['要点', '疏密程度应该是相同的'],
  ['要点', '间隔相等的平行线'],
  ['注意', '平行金属板'],
  ['注意', '除边缘外'],
  ['注意', '边缘处电场线会弯曲发散'],
]);
objOf('RATIO_DEFINITION', Q4K, [
  ['对象', '用比值定义物理量'],
  ['依据', '用物理量之比表示研究对象的某种性质'],
  ['要点', '密度 ρ'],
  ['要点', '速度 v'],
  ['要点', '电场强度 E'],
  ['注意', '比较'],
  ['注意', '由研究对象本身决定'],
]);

fnObj('electricFieldOf', '电场', Q4K, [['对象', '电场']]);
fnObj('electricFieldOf', '法拉第', Q4K, [['对象', '电场']]);
fnObj('testChargeOf', '试探电荷', Q4K, [['对象', '试探电荷与场源电荷']]);
fnObj('testChargeOf', '场源电荷', Q4K, [['对象', '试探电荷与场源电荷']]);
fnObj('fieldStrengthOf', '电场强度', Q4K, [['对象', '电场强度']]);
fnObj('fieldStrengthOf', 'N/C', Q4K, [['对象', '电场强度']]);
fnObj('pointChargeFieldOf', '点电荷的电场', Q4K, [['对象', '点电荷的电场']]);
fnObj('pointChargeFieldOf', 'kQ/r', Q4K, [['对象', '点电荷的电场']]);
fnObj('fieldSuperpositionOf', '电场的叠加', Q4K, [['对象', '电场强度的叠加']]);
fnObj('fieldSuperpositionOf', '球形带电体', Q4K, [['对象', '电场强度的叠加']]);
fnObj('fieldLineOf', '电场线', Q4K, [['对象', '电场线']]);
fnObj('fieldLineOf', '切线方向', Q4K, [['对象', '电场线']]);
fnObj('fieldLineFeaturesOf', '电场线的特点', Q4K, [['对象', '电场线的特点']]);
fnObj('fieldLineFeaturesOf', '不相交', Q4K, [['对象', '电场线的特点']]);
fnObj('uniformFieldOf', '匀强电场', Q4K, [['对象', '匀强电场']]);
fnObj('uniformFieldOf', '平行金属板', Q4K, [['对象', '匀强电场']]);
fnObj('ratioDefinitionOf', '比值', Q4K, [['对象', '用比值定义物理量']]);
fnObj('ratioDefinitionOf', '比值定义', Q4K, [['对象', '用比值定义物理量']]);

fnEmpty('electricFieldOf', '电场强度', Q4K, '问的是「电场强度」');
fnEmpty('electricFieldOf', '光合作用', Q4K, '请改问');
fnEmpty('testChargeOf', '光合作用', Q4K, '请改问');
fnEmpty('fieldStrengthOf', '光合作用', Q4K, '请改问');
fnEmpty('pointChargeFieldOf', '光合作用', Q4K, '请改问');
fnEmpty('fieldSuperpositionOf', '光合作用', Q4K, '请改问');
fnEmpty('fieldLineOf', '电场线的特点', Q4K, '问的是「电场线的特点」');
fnEmpty('fieldLineOf', '光合作用', Q4K, '请改问');
fnEmpty('fieldLineFeaturesOf', '光合作用', Q4K, '请改问');
fnEmpty('uniformFieldOf', '光合作用', Q4K, '请改问');
fnEmpty('ratioDefinitionOf', '光合作用', Q4K, '请改问');

for (const f of ['electricFieldOf', 'testChargeOf', 'fieldStrengthOf', 'pointChargeFieldOf', 'fieldSuperpositionOf', 'fieldLineOf', 'fieldLineFeaturesOf', 'uniformFieldOf', 'ratioDefinitionOf']) fnNull(f);

checkEx(M.S3_EXERCISES, 'S3_EXERCISES', 7);
has(M.S3_EXERCISES[0].question, '不放试探电荷', 'S3_EXERCISES[0] 题干');
has(M.S3_EXERCISES[0].answer, '只有 B 正确', 'S3_EXERCISES[0] 答案');
has(M.S3_EXERCISES[0].keyPoint, '比值定义', 'S3_EXERCISES[0] 要点');
has(M.S3_EXERCISES[1].question, 'nF', 'S3_EXERCISES[1] 题干');
has(M.S3_EXERCISES[1].answer, '1/n', 'S3_EXERCISES[1] 答案');
has(M.S3_EXERCISES[1].answer, 'EA/EC = n', 'S3_EXERCISES[1] 答案');
has(M.S3_EXERCISES[2].question, '重力场', 'S3_EXERCISES[2] 题干');
has(M.S3_EXERCISES[2].answer, 'g = G/m', 'S3_EXERCISES[2] 答案');
has(M.S3_EXERCISES[3].question, '电场线一定是带电粒子在电场中运动的轨迹', 'S3_EXERCISES[3] 题干');
has(M.S3_EXERCISES[3].answer, '不对', 'S3_EXERCISES[3] 答案');
has(M.S3_EXERCISES[4].question, '图 9.3-11', 'S3_EXERCISES[4] 题干');
has(M.S3_EXERCISES[4].answer, 'B 点处电场线最密', 'S3_EXERCISES[4] 答案');
has(M.S3_EXERCISES[4].keyPoint, '切线方向', 'S3_EXERCISES[4] 要点');
has(M.S3_EXERCISES[5].question, '绝缘轻绳', 'S3_EXERCISES[5] 题干');
has(M.S3_EXERCISES[5].answer, 'tan30°', 'S3_EXERCISES[5] 答案');
has(M.S3_EXERCISES[5].keyPoint, '三力平衡', 'S3_EXERCISES[5] 要点');
has(M.S3_EXERCISES[6].question, '4.0×10⁻⁸ C', 'S3_EXERCISES[6] 题干');
has(M.S3_EXERCISES[6].answer, '12 cm', 'S3_EXERCISES[6] 答案');
has(M.S3_EXERCISES[6].keyPoint, '同向相加、反向相减', 'S3_EXERCISES[6] 要点');

// ── 4b. 贯通层 ──
objOf('CROSS_LAYER', Q4K, [
  ['对象', '三层怎么串'],
  ['依据', '电荷层'],
  ['依据', '作用层'],
  ['依据', '场层'],
  ['要点', '电荷从哪来到哪去'],
  ['要点', 'F ＝ kq1q2/r²'],
  ['要点', 'E ＝ F/q'],
  ['要点', 'E ＝ kQ/r²'],
  ['注意', '电荷 → 力 → 场'],
  ['注意', '力的传递者'],
]);
objOf('CHAPTER_SUMMARY', Q4K, [
  ['对象', '本章主线'],
  ['依据', '摩擦起电和静电感应'],
  ['要点', '电荷 → 力 → 场'],
  ['要点', '元电荷 e 的整数倍'],
  ['要点', '电荷守恒'],
  ['要点', '与距离的二次方成反比'],
  ['要点', '矢量叠加'],
  ['要点', '内部场强为 0'],
  ['注意', '静止电荷产生的静电场'],
]);
fnObj('crossLayerObjectOf', '三层', Q4K, [['对象', '三层怎么串']]);
fnObj('crossLayerObjectOf', '推理链', Q4K, [['对象', '三层怎么串']]);
fnObj('chapterSummaryOf', '主线', Q4K, [['对象', '本章主线']]);
fnObj('chapterSummaryOf', '总结', Q4K, [['对象', '本章主线']]);
fnEmpty('crossLayerObjectOf', '光合作用', Q4K, '请改问');
fnEmpty('chapterSummaryOf', '光合作用', Q4K, '请改问');
fnNull('crossLayerObjectOf');
fnNull('chapterSummaryOf');

// ── 5. 场层（9.4）常量 + 对象函数 + 习题 ──
objOf('ELECTROSTATIC_EQUILIBRIUM', Q4K, [
  ['对象', '静电平衡'],
  ['依据', '不带电的金属导体'],
  ['依据', '静电感应'],
  ['依据', '感应出负电荷和正电荷'],
  ['要点', '方向相反的电场 E′'],
  ['要点', '内部的电场减弱'],
  ['要点', 'E ＝ 0'],
  ['要点', '自由电子不再发生定向移动'],
  ['要点', '静电平衡状态'],
  ['注意', '内部的电场强度处处为 0'],
  ['注意', '不是外场消失了'],
]);
objOf('CHARGE_DISTRIBUTION', Q4K, [
  ['对象', '静电平衡时电荷的分布'],
  ['依据', '导体内部没有净电荷'],
  ['要点', '只分布在导体的外表面'],
  ['要点', '越尖锐的位置'],
  ['要点', '电荷的密度'],
  ['要点', '周围的电场强度越大'],
  ['注意', '不等于「内部没有电荷」'],
  ['注意', '尖端电荷密度大是尖端放电的前提'],
]);
objOf('POINT_DISCHARGE', Q4K, [
  ['对象', '尖端放电'],
  ['依据', '空气的电离'],
  ['依据', '空气中残留的带电粒子'],
  ['依据', '与空气分子碰撞'],
  ['要点', '带负电的自由电子'],
  ['要点', '失去电子而带正电的离子'],
  ['要点', '奔向尖端'],
  ['要点', '与尖端上的电荷中和'],
  ['要点', '从尖端失去电荷'],
  ['注意', '尽量光滑'],
  ['注意', '电晕'],
  ['注意', '微弱的放电现象'],
]);
objOf('LIGHTNING_ROD', Q4K, [
  ['对象', '避雷针'],
  ['依据', '尖锐的金属棒'],
  ['依据', '粗导线'],
  ['依据', '埋在地下的金属板'],
  ['要点', '与云层相反的电荷'],
  ['要点', '尖端放电'],
  ['要点', '不断向大气释放'],
  ['要点', '中和空气中的电荷'],
  ['注意', '尖端放电持续中和'],
]);
objOf('ELECTROSTATIC_SHIELDING', Q4K, [
  ['对象', '静电屏蔽'],
  ['依据', '空腔导体'],
  ['依据', '电荷只分布在导体的外表面'],
  ['要点', '内表面没有电荷'],
  ['要点', '导体壳壁 W'],
  ['要点', '不会进入空腔之内'],
  ['要点', '处处为 0'],
  ['要点', '金属壳的这种作用'],
  ['注意', '不一定要用密封的金属容器'],
  ['注意', '金属网也能起到屏蔽作用'],
  ['注意', '两条导线'],
]);
objOf('ELECTROSTATIC_APPLICATIONS', Q4K, [
  ['对象', '静电的利用：除尘、喷漆、复印'],
  ['依据', '向着电极运动'],
  ['依据', '吸附在电极上'],
  ['要点', '板状收集器 A'],
  ['要点', '线状电离器 B'],
  ['要点', '距 B 越近电场强度越大'],
  ['要点', '漏斗'],
  ['要点', '雾化器'],
  ['要点', '正极的工件'],
  ['要点', '有机光导体鼓'],
  ['要点', 'OPC'],
  ['要点', '充电、曝光、显影、转印、放电'],
  ['注意', '极性相反的电极'],
]);
objOf('STATIC_HAZARD', Q4K, [
  ['对象', '静电的危害与防止'],
  ['依据', '带来很多方便'],
  ['依据', '甚至造成危害'],
  ['要点', '麻醉剂爆炸'],
  ['要点', '瓦斯爆炸'],
  ['要点', '纸张吸附在一起'],
  ['要点', '印染质量下降'],
  ['要点', '达不到预定纯度'],
  ['注意', '放电火花'],
  ['注意', '静电释放器'],
  ['注意', '保持环境湿度'],
]);

fnObj('electrostaticEquilibriumOf', '静电平衡', Q4K, [['对象', '静电平衡']]);
fnObj('electrostaticEquilibriumOf', '自由电子不再', Q4K, [['对象', '静电平衡']]);
fnObj('chargeDistributionOf', '电荷的分布', Q4K, [['对象', '静电平衡时电荷的分布']]);
fnObj('chargeDistributionOf', '外表面', Q4K, [['对象', '静电平衡时电荷的分布']]);
fnObj('pointDischargeOf', '尖端放电', Q4K, [['对象', '尖端放电']]);
fnObj('pointDischargeOf', '空气的电离', Q4K, [['对象', '尖端放电']]);
fnObj('lightningRodOf', '避雷针', Q4K, [['对象', '避雷针']]);
fnObj('lightningRodOf', '雷击', Q4K, [['对象', '避雷针']]);
fnObj('electrostaticShieldingOf', '静电屏蔽', Q4K, [['对象', '静电屏蔽']]);
fnObj('electrostaticShieldingOf', '金属网', Q4K, [['对象', '静电屏蔽']]);
fnObj('electrostaticApplicationsOf', '静电除尘', Q4K, [['对象', '静电的利用：除尘、喷漆、复印']]);
fnObj('electrostaticApplicationsOf', '静电复印', Q4K, [['对象', '静电的利用：除尘、喷漆、复印']]);
fnObj('staticHazardOf', '静电的危害', Q4K, [['对象', '静电的危害与防止']]);
fnObj('staticHazardOf', '防止静电', Q4K, [['对象', '静电的危害与防止']]);

fnEmpty('electrostaticEquilibriumOf', '电荷的分布', Q4K, '问的是「静电平衡时电荷的分布」');
fnEmpty('electrostaticEquilibriumOf', '光合作用', Q4K, '请改问');
fnEmpty('chargeDistributionOf', '光合作用', Q4K, '请改问');
fnEmpty('pointDischargeOf', '光合作用', Q4K, '请改问');
fnEmpty('lightningRodOf', '光合作用', Q4K, '请改问');
fnEmpty('electrostaticShieldingOf', '光合作用', Q4K, '请改问');
fnEmpty('electrostaticApplicationsOf', '光合作用', Q4K, '请改问');
fnEmpty('staticHazardOf', '光合作用', Q4K, '请改问');

for (const f of ['electrostaticEquilibriumOf', 'chargeDistributionOf', 'pointDischargeOf', 'lightningRodOf', 'electrostaticShieldingOf', 'electrostaticApplicationsOf', 'staticHazardOf']) fnNull(f);

checkEx(M.S4_EXERCISES, 'S4_EXERCISES', 5);
has(M.S4_EXERCISES[0].question, '印刷厂', 'S4_EXERCISES[0] 题干');
has(M.S4_EXERCISES[0].answer, '湿度', 'S4_EXERCISES[0] 答案');
has(M.S4_EXERCISES[0].keyPoint, '导走', 'S4_EXERCISES[0] 要点');
has(M.S4_EXERCISES[1].question, '蚊香', 'S4_EXERCISES[1] 题干');
has(M.S4_EXERCISES[1].answer, '锯条附近电场强度最大', 'S4_EXERCISES[1] 答案');
has(M.S4_EXERCISES[1].keyPoint, '尖端电荷密度大', 'S4_EXERCISES[1] 要点');
has(M.S4_EXERCISES[2].question, '超高压输电线', 'S4_EXERCISES[2] 题干');
has(M.S4_EXERCISES[2].answer, '静电屏蔽', 'S4_EXERCISES[2] 答案');
has(M.S4_EXERCISES[3].question, '点火器', 'S4_EXERCISES[3] 题干');
has(M.S4_EXERCISES[3].answer, '钉尖形', 'S4_EXERCISES[3] 答案');
has(M.S4_EXERCISES[3].keyPoint, '做尖', 'S4_EXERCISES[3] 要点');
has(M.S4_EXERCISES[4].question, '话筒线', 'S4_EXERCISES[4] 题干');
has(M.S4_EXERCISES[4].answer, '金属编织网', 'S4_EXERCISES[4] 答案');

// ── 5b. 复习与提高 ──
checkEx(M.REVIEW_A, 'REVIEW_A', 6);
has(M.REVIEW_A[0].question, '两片金属箔会张开', 'REVIEW_A[0] 题干');
has(M.REVIEW_A[0].answer, '同种电荷相互排斥', 'REVIEW_A[0] 答案');
has(M.REVIEW_A[0].keyPoint, '力矩', 'REVIEW_A[0] 要点');
has(M.REVIEW_A[1].question, '相互接触的金属导体', 'REVIEW_A[1] 题干');
has(M.REVIEW_A[1].answer, '先分开', 'REVIEW_A[1] 答案');
has(M.REVIEW_A[1].keyPoint, '先后顺序', 'REVIEW_A[1] 要点');
has(M.REVIEW_A[2].question, '偏角分别为', 'REVIEW_A[2] 题干');
has(M.REVIEW_A[2].answer, 'α = β', 'REVIEW_A[2] 答案');
has(M.REVIEW_A[2].keyPoint, '作用力与反作用力', 'REVIEW_A[2] 要点');
has(M.REVIEW_A[3].question, '第三个带电小球', 'REVIEW_A[3] 题干');
has(M.REVIEW_A[3].answer, '0.1 m', 'REVIEW_A[3] 答案');
has(M.REVIEW_A[3].answer, '负电', 'REVIEW_A[3] 答案');
has(M.REVIEW_A[3].keyPoint, '两同夹异', 'REVIEW_A[3] 要点');
has(M.REVIEW_A[4].question, '竖直平行板', 'REVIEW_A[4] 题干');
has(M.REVIEW_A[4].answer, '3.0×10⁻⁹ C', 'REVIEW_A[4] 答案');
has(M.REVIEW_A[4].keyPoint, 'tanθ', 'REVIEW_A[4] 要点');
has(M.REVIEW_A[5].question, '导体棒原来不带电', 'REVIEW_A[5] 题干');
has(M.REVIEW_A[5].answer, 'kq/(R + l/2)²', 'REVIEW_A[5] 答案');
has(M.REVIEW_A[5].keyPoint, '等大反向', 'REVIEW_A[5] 要点');

checkEx(M.REVIEW_B, 'REVIEW_B', 6);
has(M.REVIEW_B[0].question, '永动机', 'REVIEW_B[0] 题干');
has(M.REVIEW_B[0].answer, '不是永动机', 'REVIEW_B[0] 答案');
has(M.REVIEW_B[0].keyPoint, '机械功', 'REVIEW_B[0] 要点');
has(M.REVIEW_B[1].question, '分配给', 'REVIEW_B[1] 题干');
has(M.REVIEW_B[1].answer, 'Q/2', 'REVIEW_B[1] 答案');
has(M.REVIEW_B[1].answer, 'kQ²/(4r²)', 'REVIEW_B[1] 答案');
has(M.REVIEW_B[1].keyPoint, '积最大', 'REVIEW_B[1] 要点');
has(M.REVIEW_B[2].question, '正方形的四个顶点', 'REVIEW_B[2] 题干');
has(M.REVIEW_B[2].answer, '2√2', 'REVIEW_B[2] 答案');
has(M.REVIEW_B[2].answer, '负', 'REVIEW_B[2] 答案');
has(M.REVIEW_B[2].keyPoint, '等大反向', 'REVIEW_B[2] 要点');
has(M.REVIEW_B[3].question, '带电薄板', 'REVIEW_B[3] 题干');
has(M.REVIEW_B[3].answer, 'kq/(9d²)', 'REVIEW_B[3] 答案');
has(M.REVIEW_B[3].answer, '10kq/(9d²)', 'REVIEW_B[3] 答案');
has(M.REVIEW_B[3].keyPoint, '等大反向', 'REVIEW_B[3] 要点');
has(M.REVIEW_B[4].question, '中垂线上', 'REVIEW_B[4] 题干');
has(M.REVIEW_B[4].answer, 'F1', 'REVIEW_B[4] 答案');
has(M.REVIEW_B[4].answer, 'F2', 'REVIEW_B[4] 答案');
has(M.REVIEW_B[4].keyPoint, '分量', 'REVIEW_B[4] 要点');
has(M.REVIEW_B[5].question, '图 9-9 乙', 'REVIEW_B[5] 题干');
has(M.REVIEW_B[5].answer, '40 N/C', 'REVIEW_B[5] 答案');
has(M.REVIEW_B[5].answer, '2.5 N/C', 'REVIEW_B[5] 答案');
has(M.REVIEW_B[5].answer, '0.2 m', 'REVIEW_B[5] 答案');
has(M.REVIEW_B[5].keyPoint, '斜率', 'REVIEW_B[5] 要点');

// ── 6. TERM_LIST 全量 ──
const TERMS = [
  ['电荷', '琥珀'], ['电荷量', '电荷的多少'], ['摩擦起电', '使物体带电的方式'], ['正电荷', '玻璃棒'],
  ['负电荷', '橡胶棒'], ['自由电子', '外层电子'], ['导体', '自由移动的电荷'], ['绝缘体', '几乎不存在'],
  ['静电感应', '靠近带电体'], ['感应起电', '利用静电感应'], ['验电器', '金属箔'], ['静电计', '指针'],
  ['电荷守恒定律', '既不会创生'], ['元电荷', '最小电荷量'], ['比荷', '电子的质量'],
  ['点电荷', '大得多'], ['库仑定律', '静止点电荷'], ['静电力', '库仑力'], ['静电力常量', '比例系数'],
  ['库仑扭秤', '细银丝'], ['电场', '看不见摸不着'], ['静电场', '静止电荷产生的电场'], ['试探电荷', '体积都很小'],
  ['场源电荷', '激发电场的带电体'], ['电场强度', '电荷量之比'], ['电场线', '切线方向'], ['匀强电场', '大小相等、方向相同'],
  ['静电平衡', '自由电子不再定向移动'], ['空气的电离', '正负电荷分离'], ['尖端放电', '从尖端失去'],
  ['电晕', '绿色光晕'], ['静电屏蔽', '处处为 0'], ['静电除尘', '收集器'], ['静电喷漆', '沉积在表面'],
  ['静电复印', '有机光导体鼓'],
];
eq(M.TERM_LIST.length, 35, 'TERM_LIST 35 条');
eq(TERMS.length, 35, 'TERMS 清单 35 条');
for (let i = 0; i < TERMS.length; i++) {
  const t = M.TERM_LIST[i];
  eq(keysOf(t), TK, `TERM_LIST[${i}] 字段集`);
  eq(t['术语'], TERMS[i][0], `TERM_LIST[${i}] 术语`);
  has(t['定义'], TERMS[i][1], `TERM_LIST[${i}].定义`);
  nonEmpty(t['要点'], `TERM_LIST[${i}].要点`);
  nonEmpty(t['注意'], `TERM_LIST[${i}].注意`);
}

// ── 7. NUM_LIST 全量 ──
const NUMS = [
  ['元电荷 e 的公认值', '1.602 176 634×10⁻¹⁹ C'],
  ['元电荷 e 的计算取值', '1.60×10⁻¹⁹ C'],
  ['电子的质量 me', '9.11×10⁻³¹ kg'],
  ['电子的比荷 e/me', '1.76×10¹¹ C/kg'],
  ['静电力常量 k', '9.0×10⁹ N·m²/C²'],
  ['两个 1 C 点电荷相距 1 m 的静电力', '9.0×10⁹ N'],
  ['梳子与衣袖摩擦后所带的电荷量', '不到百万分之一库仑'],
  ['闪电前云层中积累的电荷量', '可达几百库仑'],
  ['例题 1 中氢原子核与电子的距离', '5.3×10⁻¹¹ m'],
  ['例题 1 中电子与质子之间的静电力', '8.2×10⁻⁸ N'],
  ['例题 1 中电子与质子之间的万有引力', '3.6×10⁻⁴⁷ N'],
  ['例题 1 中静电力与万有引力之比', '2.3×10³⁹'],
  ['例题 2 中等边三角形的边长', '50 cm'],
  ['例题 2 中每个点电荷的电荷量', '2.0×10⁻⁶ C'],
  ['例题 2 中每个点电荷受到的单个静电力', '0.144 N'],
  ['例题 2 中每个点电荷受到的合力', '0.25 N'],
  ['练习 9.1-2 中 A 带上的电荷量', '-1.0×10⁻⁸ C'],
  ['练习 9.1-2 中转移的电子数', '6.25×10¹⁰ 个'],
  ['练习 9.2-1 中球 B 最终带的电荷量', '3q/8'],
  ['练习 9.2-3 中 C 与 A、B 接触后 A、B 间的静电力', 'F/8'],
  ['练习 9.2-3 中距离加倍后 A、B 间的静电力', 'F/32'],
  ['练习 9.2-4 中每个电荷受到的合力', '(2√2 + 1)kq²/(2a²)'],
  ['练习 9.2-5 中悬线的长度', '13 cm'],
  ['练习 9.2-5 中两球平衡时的距离', '10 cm'],
  ['练习 9.2-5 中每个小球的质量', '0.6 g'],
  ['练习 9.2-5 中每个小球所带的电荷量', '5.3×10⁻⁸ C'],
  ['练习 9.3-2 中 A 点与 B 点的电场强度之比', '1/n'],
  ['练习 9.3-2 中 A 点与 C 点的电场强度之比', 'n'],
  ['练习 9.3-6 中小球的质量', '1.0×10⁻³ kg'],
  ['练习 9.3-6 中小球所带的电荷量', '2.0×10⁻⁸ C'],
  ['练习 9.3-6 中悬线与竖直方向的夹角', '30°'],
  ['练习 9.3-6 中匀强电场的电场强度', '2.9×10⁵ N/C'],
  ['练习 9.3-7 中 Q1 的电荷量', '4.0×10⁻⁸ C'],
  ['练习 9.3-7 中 Q2 的电荷量', '-1.0×10⁻⁸ C'],
  ['练习 9.3-7 中两电荷的坐标', '0 和 6 cm'],
  ['练习 9.3-7 中电场强度为 0 的位置', 'x ＝ 12 cm'],
  ['练习 9.3-7 中电场强度沿 x 正方向的区域', '0 < x < 12 cm'],
  ['复习 A-4 中第三个小球距 Q 的距离', '0.1 m'],
  ['复习 A-4 中第三个小球的电荷量', '9Q/16'],
  ['复习 A-5 中绝缘线的长度', '2.0 m'],
  ['复习 A-5 中小球的质量', '4.5×10⁻³ kg'],
  ['复习 A-5 中小球偏离竖直位置的距离', '2.0 cm'],
  ['复习 A-5 中两板间的电场强度', '1.5×10⁵ N/C'],
  ['复习 A-5 中小球的电荷量', '3.0×10⁻⁹ C'],
  ['复习 A-6 中感应电荷在 O 点产生的电场强度', 'kq/(R + l/2)²'],
  ['复习 B-2 中两球的最大静电力', 'kQ²/(4r²)'],
  ['复习 B-3 中 B 点电荷的电荷量', '-2√2q'],
  ['复习 B-4 中带电薄板在 B 点产生的电场强度', 'kq/(9d²)'],
  ['复习 B-4 中 B 点的合电场强度', '10kq/(9d²)'],
  ['复习 B-5 中 q 所受静电力 F1', '2kQqx/(x² + l²/4) 的 3/2 次方'],
  ['复习 B-5 中 q 所受静电力 F2', 'kQql/(x² + l²/4) 的 3/2 次方'],
  ['复习 B-5 中 F2 大于 F1 的条件', 'x < l/2'],
  ['复习 B-6 中 A 点的电场强度', '40 N/C'],
  ['复习 B-6 中 B 点的电场强度', '2.5 N/C'],
  ['复习 B-6 中 A、B 的电场强度之比', '16'],
  ['复习 B-6 中 Q 的坐标', '0.2 m'],
];
eq(M.NUM_LIST.length, 56, 'NUM_LIST 56 条');
eq(NUMS.length, 56, 'NUMS 清单 56 条');
for (let i = 0; i < NUMS.length; i++) {
  const n = M.NUM_LIST[i];
  eq(keysOf(n), NK, `NUM_LIST[${i}] 字段集`);
  eq(n['对象'], NUMS[i][0], `NUM_LIST[${i}] 对象`);
  eq(n['数值'], NUMS[i][1], `NUM_LIST[${i}] 数值`);
  nonEmpty(n['含义'], `NUM_LIST[${i}].含义`);
  nonEmpty(n['注意'], `NUM_LIST[${i}].注意`);
  ok(!/^[0-9]/.test(n['对象']), `NUM_LIST[${i}] 对象名不以数值开头`);
}

// ── 8. TRAPS 全量 ──
eq(M.TRAPS_PROP.length, 13, 'TRAPS_PROP 13 条');
eq(M.TRAPS_INTER.length, 12, 'TRAPS_INTER 12 条');
eq(M.TRAPS_FIELD.length, 12, 'TRAPS_FIELD 12 条');
const GROUPS = [['TRAPS_PROP', M.TRAPS_PROP, 3], ['TRAPS_INTER', M.TRAPS_INTER, 5], ['TRAPS_FIELD', M.TRAPS_FIELD, 5]];
const ALLQ = [];
for (const [name, arr, rightCnt] of GROUPS) {
  let r = 0;
  for (let i = 0; i < arr.length; i++) {
    const t = arr[i];
    eq(keysOf(t), TPK, `${name}[${i}] 字段集`);
    ok(t['a'] === '对' || t['a'] === '错', `${name}[${i}] a 只能是 对/错`);
    eq(t['ok'], t['a'] === '对', `${name}[${i}] ok 与 a 一致`);
    nonEmpty(t['q'], `${name}[${i}] 题干非空`);
    nonEmpty(t['why'], `${name}[${i}] 理由非空`);
    ok(t['why'].length >= 6, `${name}[${i}] 理由长度 >= 6`);
    ok(/[。？]$/.test(t['q']), `${name}[${i}] 题干带句末标点`);
    if (t['a'] === '对') r++;
    ALLQ.push(t['q']);
  }
  eq(r, rightCnt, `${name} 判「对」${rightCnt} 条`);
}
eq(ALLQ.length, 37, 'TRAPS 合计 37 条');
eq(new Set(ALLQ).size, 37, 'TRAPS 题干唯一 37 条');
eq(ALLQ.filter((q) => M.TRAPS_PROP.some((t) => t.q === q)).length, 13, 'TRAPS_PROP 题干可回溯');

// ── 9. 查询函数逐分支 ──
const Q_0 = ['带多少', '电荷从哪来到哪去'];
const J_0 = ['电荷', '起电', '元电荷', '比荷', '验电器', '守恒', '导体', '绝缘体'];
const B_0 = ['不管电荷之间有多大的力', '也不管这个力靠什么传递'];
const Q_1 = ['有多大的力', '沿什么方向'];
const J_1 = ['库仑', '点电荷', '静电力常量', '扭秤', '平方反比'];
const B_1 = ['只管两个点电荷之间的力怎么算', '不解释这个力靠什么传递'];
const Q_2 = ['靠什么传递', '这个位置的场有多强', '导体放进电场会变成什么样'];
const J_2 = ['电场', '场强', '电场线', '匀强', '静电平衡', '尖端放电', '静电屏蔽'];
const B_2 = ['只管场的描述与导体在场中的行为', '不再回到库仑定律逐个算力'];
lf('电荷层', '电荷层', Q_0, J_0, B_0);
lf('作用层', '作用层', Q_1, J_1, B_1);
lf('场层', '场层', Q_2, J_2, B_2);
for (const q of ['电荷量', '电荷守恒定律', '元电荷', '静电感应', '验电器', '自由电子', '电荷']) lf(q, '电荷层', [], J_0, []);
for (const q of ['库仑定律', '点电荷', '扭秤', '平方反比', '静电力常量', '静电力']) lf(q, '作用层', [], J_1, []);
for (const q of ['电场强度', '电场线', '匀强电场', '静电平衡', '尖端放电', '静电屏蔽', '静电除尘', '避雷针', '电荷的分布', '点电荷的电场']) lf(q, '场层', [], J_2, []);
lfe('光合作用', '没有命中任何一层的判据');
lfe('阿基米德原理', '没有命中任何一层的判据');
fnNull('layerOf');

const cl = M.crossLayerOf('三层');
eq(keysOf(cl), Q4K, 'crossLayerOf(三层) 字段集');
eq(cl['对象'], '三层怎么串', 'crossLayerOf(三层) 对象');
has(cl['要点'], '库仑定律', 'crossLayerOf(三层).要点');
has(cl['要点'], 'E ＝ F/q', 'crossLayerOf(三层).要点');
has(cl['注意'], '电荷 → 力 → 场', 'crossLayerOf(三层).注意');
has(cl['注意'], '力的传递者', 'crossLayerOf(三层).注意');
eq(M.crossLayerOf('推理链')['对象'], '三层怎么串', 'crossLayerOf(推理链)');
eq(M.crossLayerOf('跨层')['对象'], '三层怎么串', 'crossLayerOf(跨层)');
const cs = M.crossLayerOf('主线');
eq(keysOf(cs), Q4K, 'crossLayerOf(主线) 字段集');
eq(cs['对象'], '本章主线', 'crossLayerOf(主线) 对象');
has(cs['要点'], '电荷 → 力 → 场', 'crossLayerOf(主线).要点');
eq(M.crossLayerOf('总结')['对象'], '本章主线', 'crossLayerOf(总结)');
eq(M.crossLayerOf('这一章')['对象'], '本章主线', 'crossLayerOf(这一章)');
fnEmpty('crossLayerOf', '光合作用', Q4K, '问的不是三层关系或本章主线');
fnNull('crossLayerOf');

const EXF = 'no,question,answer,keyPoint';
fnObj('exerciseOf', '9.1-1', EXF, [['question', '金属门把手']]);
fnObj('exerciseOf', '9.1-4', EXF, [['question', '元电荷']]);
fnObj('exerciseOf', '9.2-1', EXF, [['question', '3q/8']]);
fnObj('exerciseOf', '9.2-5', EXF, [['question', '13 cm']]);
fnObj('exerciseOf', '9.3-1', EXF, [['question', '不放试探电荷']]);
fnObj('exerciseOf', '9.3-7', EXF, [['question', '4.0×10⁻⁸ C']]);
fnObj('exerciseOf', '9.4-5', EXF, [['question', '话筒线']]);
fnObj('exerciseOf', 'A-1', EXF, [['question', '两片金属箔会张开']]);
fnObj('exerciseOf', 'A组6', EXF, [['question', '导体棒原来不带电']]);
fnObj('exerciseOf', 'B-1', EXF, [['question', '永动机']]);
fnObj('exerciseOf', 'B组6', EXF, [['question', '图 9-9 乙']]);
fnObj('exerciseOf', '9.1－2', EXF, [['question', '-1.0×10⁻⁸ C']]);
fnObj('exerciseOf', '门把手', EXF, [['question', '金属门把手']]);
fnObj('exerciseOf', '虚线1', EXF, [['question', '虚线 1']]);
fnObj('exerciseOf', '球心相距', EXF, [['question', '球心相距 3r']]);
fnObj('exerciseOf', '正方形的每个顶点', EXF, [['question', '每个顶点']]);
fnObj('exerciseOf', '13cm', EXF, [['question', '13 cm']]);
fnObj('exerciseOf', '重力场', EXF, [['question', '重力场']]);
fnObj('exerciseOf', '绝缘轻绳', EXF, [['question', '绝缘轻绳']]);
fnObj('exerciseOf', '印刷厂', EXF, [['question', '印刷厂']]);
fnObj('exerciseOf', '话筒线', EXF, [['question', '话筒线']]);
fnObj('exerciseOf', '偏角分别为', EXF, [['question', '偏角分别为']]);
fnObj('exerciseOf', '永动机', EXF, [['question', '永动机']]);
fnObj('exerciseOf', '正方形的四个顶点', EXF, [['question', '四个顶点']]);
fnObj('exerciseOf', '带电薄板', EXF, [['question', '带电薄板']]);
fnObj('exerciseOf', '中垂线上', EXF, [['question', '中垂线']]);
fnEmpty('exerciseOf', '9.1-9', EXF, '没有命中任何一道练习');
fnEmpty('exerciseOf', '9.9-1', EXF, '没有命中任何一道练习');
fnEmpty('exerciseOf', '光合作用', EXF, '没有命中任何一道练习');
fnNull('exerciseOf');

for (let i = 0; i < M.TERM_LIST.length; i++) {
  const t = M.TERM_LIST[i];
  eq(M.termOf(t['术语']), t, `termOf 精确 ${t['术语']}`);
  eq(M.termOf('什么是' + t['术语']), t, `termOf 包含 ${t['术语']}`);
}
eq(M.termOf('电场线'), M.TERM_LIST[25], 'termOf 电场线 不抢静电场的场');
eq(M.termOf('静电力常量'), M.TERM_LIST[18], 'termOf 静电力常量 不抢静电力');
eq(M.termOf('电荷守恒定律'), M.TERM_LIST[12], 'termOf 电荷守恒定律 不抢电荷');
eq(M.termOf('静电屏蔽'), M.TERM_LIST[31], 'termOf 静电屏蔽');
eq(M.termOf('光合作用'), null, 'termOf 未命中 null');
eq(M.termOf('呼吸作用'), null, 'termOf 未命中 null 2');
fnNull('termOf');

for (let i = 0; i < M.NUM_LIST.length; i++) {
  const n = M.NUM_LIST[i];
  eq(M.numberOf(n['对象']), n, `numberOf 按对象名 ${n['对象']}`);
}
eq(M.numberOf('静电力常量 k'), M.NUM_LIST[4], 'numberOf 静电力常量 k');
eq(M.numberOf('9.0×10⁹ N·m²/C²'), M.NUM_LIST[4], 'numberOf 按数值');
eq(M.numberOf('光合作用'), null, 'numberOf 未命中 null');
fnNull('numberOf');

for (const [name, arr] of GROUPS) {
  for (const t of arr) {
    eq(M.trapOf(t['q']), t, `trapOf 精确 ${t['q'].slice(0, 10)}`);
    eq(M.trapOf('判断：' + t['q']), t, `trapOf 输入含题干 ${t['q'].slice(0, 10)}`);
  }
}
ok(M.trapOf('对') !== null && M.trapOf('对')['ok'] === true, 'trapOf 对 返回判对的条目');
ok(M.trapOf('错') !== null && M.trapOf('错')['ok'] === false, 'trapOf 错 返回判错的条目');
eq(M.trapOf('光合作用'), null, 'trapOf 未命中 null');
fnNull('trapOf');

// ── 10. 汇总 ──
console.log(`${pass} / ${pass + fails.length} 通过`);
if (fails.length) {
  for (const f of fails.slice(0, 30)) console.log('  ✗ ' + f);
  process.exit(1);
}
console.log('全部通过 ✔');
