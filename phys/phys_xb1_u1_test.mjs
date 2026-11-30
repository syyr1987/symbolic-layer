import * as M from './phys_xb1_u1.mjs';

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
const Q4E = '对象,依据,要点,注意,说明';

const ALL_TRAPS = [...M.TRAPS_MOMENTUM, ...M.TRAPS_CONSERVATION, ...M.TRAPS_COLLISION];

const objOf = (name, fields, kws) => {
  const o = M[name];
  const fl = Array.isArray(fields) ? fields : fields.split(',');
  eq(keysOf(o), fields, `${name} 字段集`);
  for (const f of fl) nonEmpty(o[f], `${name}.${f}`);
  for (const k of kws) has(o['依据'], k, `${name}.依据 含「${k}」`);
  return o;
};
const fnObj = (fn, q, fields, kws) => {
  const o = M[fn](q);
  const fl = Array.isArray(fields) ? fields : fields.split(',');
  eq(keysOf(o), fields, `${fn}(${q}) 字段集`);
  for (const f of fl) nonEmpty(o[f], `${fn}(${q}).${f}`);
  for (const k of kws) has(o['依据'], k, `${fn}(${q}).依据 含「${k}」`);
  return o;
};
const fnEmpty = (fn, q, fields, hintSub) => {
  const o = M[fn](q);
  const fl = Array.isArray(fields) ? fields : fields.split(',');
  eq(keysOf(o), fields, `${fn}(${q}) EMPTY 字段集`);
  for (const f of fl) if (f !== '说明') eq(o[f], null, `${fn}(${q}) ${f} 为 null`);
  has(o['说明'], hintSub, `${fn}(${q}) 说明`);
  return o;
};
const fnNull = (fn) => {
  for (const q of ['', '   ', null, undefined]) eq(M[fn](q), null, `${fn}(${JSON.stringify(q)}) 为 null`);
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

const FN_LIST = [
  'momentumOf', 'momentumUnitOf', 'momentumVectorOf', 'momentumChangeOf', 'momentumVsKeOf',
  'beforeAfterOf', 'invariantOf', 'impulseOf', 'impulseUnitOf', 'theoremOf',
  'netImpulseOf', 'impulseVsWorkOf', 'cushionOf', 'systemOf', 'internalOf',
  'externalOf', 'conservationOf', 'conditionOf', 'universalOf', 'vectorLawOf',
  'frameOf', 'verifyOf', 'airTrackOf', 'inclineOf', 'elasticOf',
  'inelasticOf', 'perfectOf', 'headOnOf', 'formulaOf', 'caseEqualOf',
  'caseHeavyOf', 'caseLightOf', 'recoilOf', 'rocketOf', 'rocketDvOf',
  'multistageOf', 'abstractOf', 'chapterSummaryOf', 'dataTableOf', 'crossLayerOf',
  'layerOf', 'exerciseOf', 'termOf', 'numberOf', 'trapOf',
];

const OBJ_LIST = [
  'MOMENTUM', 'MOMENTUM_UNIT', 'MOMENTUM_VECTOR', 'MOMENTUM_CHANGE', 'MOMENTUM_VS_KE',
  'BEFORE_AFTER', 'INVARIANT', 'IMPULSE', 'IMPULSE_UNIT', 'THEOREM',
  'NET_IMPULSE', 'IMPULSE_VS_WORK', 'CUSHION', 'SYSTEM', 'INTERNAL',
  'EXTERNAL', 'CONSERVATION', 'CONDITION', 'UNIVERSAL', 'VECTOR_LAW',
  'FRAME', 'VERIFY', 'AIR_TRACK', 'INCLINE', 'ELASTIC',
  'INELASTIC', 'PERFECT', 'HEAD_ON', 'FORMULA', 'CASE_EQUAL',
  'CASE_HEAVY', 'CASE_LIGHT', 'RECOIL', 'ROCKET', 'ROCKET_DV',
  'MULTISTAGE', 'ABSTRACT', 'CROSS_LAYER', 'CHAPTER_SUMMARY',
  'UNIT_OPENING', 'UNIT_SKELETON', 'CONCEPT_MAP', 'DATA_TABLE_NOTE',
  'SECTION_11', 'SECTION_12', 'SECTION_13', 'SECTION_14', 'SECTION_15', 'SECTION_16',
  'HINT', 'OBJ_OF',
];

const ARR_LIST = [
  'DATA_TABLE', 'EXERCISES_11', 'EXERCISES_12', 'EXERCISES_13', 'EXERCISES_14',
  'EXERCISES_15', 'EXERCISES_16', 'EXERCISES_REVIEW_A', 'EXERCISES_REVIEW_B',
  'LAYERS', 'TERM_LIST', 'NUM_LIST', 'ROUTES',
  'TRAPS_MOMENTUM', 'TRAPS_CONSERVATION', 'TRAPS_COLLISION',
  'Q4F', 'LFF', 'TF', 'NMF',
];

// 板块 0：导出清单核对
const ALL_EXPORT = [...FN_LIST, ...OBJ_LIST, ...ARR_LIST];
eq(ALL_EXPORT.length, 116, '三类清单合计 116');
eq(new Set(ALL_EXPORT).size, 116, '三类清单无重复');
const actual = Object.keys(M);
eq(actual.length, 116, '实际导出 116');
const missExport = ALL_EXPORT.filter((k) => !(k in M));
const extraExport = actual.filter((k) => !ALL_EXPORT.includes(k));
eq(missExport.join(','), '', '清单里的导出都存在');
eq(extraExport.join(','), '', '没有清单外的导出');
for (const f of FN_LIST) eq(typeof M[f], 'function', `${f} 是函数`);
for (const o of OBJ_LIST) ok(M[o] && typeof M[o] === 'object' && !Array.isArray(M[o]), `${o} 是对象`);
for (const a of ARR_LIST) ok(Array.isArray(M[a]), `${a} 是数组`);

// 字段集常量
ok(M.Q4F.every((x) => typeof x === 'string'), 'Q4F 是字符串数组');
eq(M.Q4F.join(','), Q4K, 'Q4F 四字段');
eq(M.LFF.join(','), LFK, 'LFF 四字段');
eq(M.TF.join(','), TK, 'TF 四字段');
eq(M.NMF.join(','), NK, 'NMF 四字段');
// 板块 1：章扉页 + 三层 + layerOf + 跨层 + 骨架 + 概念图 + 六节导语
eq(keysOf(M.UNIT_OPENING), '章号,章名,书页,节数,章首图,引文,引文出处,章引言,核心问题,学习路径', 'UNIT_OPENING 字段集');
eq(M.UNIT_OPENING['章号'], '第一章', '章号');
eq(M.UNIT_OPENING['章名'], '动量守恒定律', '章名');
eq(M.UNIT_OPENING['书页'], '1-30', '书页');
eq(M.UNIT_OPENING['节数'], 6, '节数是数字 6');
has(M.UNIT_OPENING['章首图'], '冰壶', '章首图提到冰壶');
has(M.UNIT_OPENING['引文'], '走向科学进步', '引文');
eq(M.UNIT_OPENING['引文出处'], '霍耳顿', '引文出处');
has(M.UNIT_OPENING['章引言'], '动量守恒定律是自然界中最普遍、最基本的规律之一', '章引言含普适性表述');
has(M.UNIT_OPENING['核心问题'], '总动量变不变', '核心问题含守恒追问');
nonEmpty(M.UNIT_OPENING['学习路径'], '学习路径非空');

eq(M.LAYERS.length, 3, '三层');
eq(M.LAYERS.map((l) => l['层']).join(','), '动量层,守恒层,碰撞层', '三层名称与顺序');
for (const l of M.LAYERS) eq(keysOf(l), LFK, `LAYERS ${l['层']} 字段集`);
has(M.LAYERS[0]['判据'], '动量定理', '动量层判据含动量定理');
has(M.LAYERS[1]['判据'], '动量守恒', '守恒层判据含动量守恒');
has(M.LAYERS[1]['判据'], '系统', '守恒层判据含系统');
has(M.LAYERS[2]['判据'], '动能损失', '碰撞层判据含动能损失');
has(M.LAYERS[2]['判据'], '反冲', '碰撞层判据含反冲');
const ALL_KW = [];
for (const l of M.LAYERS) for (const k of l['判据'].split('|')) ALL_KW.push(k);
eq(new Set(ALL_KW).size, ALL_KW.length, '三层判据词全局不重复');
for (const l of M.LAYERS) {
  ok(l['核心问题'].length > 10, `LAYERS ${l['层']} 核心问题有内容`);
  nonEmpty(l['边界'], `LAYERS ${l['层']} 边界非空`);
}

// layerOf
fnNull('layerOf');
eq(M.layerOf('动量层')['层'], '动量层', 'layerOf 直接命中层名');
eq(M.layerOf('守恒层')['层'], '守恒层', 'layerOf 守恒层名');
eq(M.layerOf('碰撞层')['层'], '碰撞层', 'layerOf 碰撞层名');
eq(M.layerOf('动量是多少')['层'], '动量层', 'layerOf 动量');
eq(M.layerOf('冲量的方向')['层'], '动量层', 'layerOf 冲量');
eq(M.layerOf('动量定理怎么用')['层'], '动量层', 'layerOf 动量定理');
eq(M.layerOf('缓冲为什么能减小力')['层'], '动量层', 'layerOf 缓冲');
eq(M.layerOf('动量与动能的区别')['层'], '动量层', 'layerOf 动量与动能');
eq(M.layerOf('动量守恒的条件')['层'], '守恒层', 'layerOf 动量守恒');
eq(M.layerOf('系统的内力与外力')['层'], '守恒层', 'layerOf 系统');
eq(M.layerOf('气垫导轨怎么调水平')['层'], '守恒层', 'layerOf 气垫导轨');
eq(M.layerOf('斜槽实验要注意什么')['层'], '守恒层', 'layerOf 斜槽');
eq(M.layerOf('弹性碰撞')['层'], '碰撞层', 'layerOf 弹性碰撞');
eq(M.layerOf('完全非弹性碰撞动能损失多少')['层'], '碰撞层', 'layerOf 完全非弹性碰撞');
eq(M.layerOf('正碰的公式')['层'], '碰撞层', 'layerOf 正碰');
eq(M.layerOf('反冲现象是什么')['层'], '碰撞层', 'layerOf 反冲');
eq(M.layerOf('多级火箭怎么提高速度')['层'], '碰撞层', 'layerOf 多级火箭');
fnEmpty('layerOf', '电场强度的定义是什么', LFE, '没有命中');
has(M.layerOf('电场强度的定义是什么')['说明'], '动量层', 'layerOf 未命中说明列出三层');

// crossLayerOf
fnNull('crossLayerOf');
eq(keysOf(M.CROSS_LAYER), Q4K, 'CROSS_LAYER 字段集');
eq(keysOf(M.crossLayerOf('三层怎么贯通')), Q4K, 'crossLayerOf 命中字段集');
has(M.crossLayerOf('三层怎么贯通')['要点'], '动量层', 'crossLayerOf 要点含动量层');
has(M.crossLayerOf('三层怎么贯通')['要点'], '守恒层', 'crossLayerOf 要点含守恒层');
has(M.crossLayerOf('三层怎么贯通')['要点'], '碰撞层', 'crossLayerOf 要点含碰撞层');
eq(M.crossLayerOf('三层怎么贯通')['对象'], '三层贯通', 'crossLayerOf 对象名');
for (const q of ['把三层串起来', '跨层怎么走', '各层之间什么关系', '层与层怎么联系']) {
  eq(M.crossLayerOf(q)['对象'], '三层贯通', `crossLayerOf(${q}) 命中`);
}
fnEmpty('crossLayerOf', '电场强度的定义是什么', Q4E, '没有命中');

// UNIT_SKELETON
eq(keysOf(M.UNIT_SKELETON), '节,复习,习题总数', 'UNIT_SKELETON 字段集');
eq(M.UNIT_SKELETON['节'].length, 6, '骨架六节');
eq(M.UNIT_SKELETON['节'].map((s) => s['号']).join(','), '1.1,1.2,1.3,1.4,1.5,1.6', '骨架节号');
eq(M.UNIT_SKELETON['节'].map((s) => s['名']).join(','), '动量,动量定理,动量守恒定律,实验：验证动量守恒定律,弹性碰撞和非弹性碰撞,反冲现象 火箭', '骨架节名');
eq(M.UNIT_SKELETON['节'].map((s) => s['书页']).join(','), '2-5,6-9,10-14,15-20,21-24,25-28', '骨架书页');
for (const s of M.UNIT_SKELETON['节']) eq(keysOf(s), '号,名,书页', `骨架 ${s['号']} 字段集`);
eq(M.UNIT_SKELETON['复习']['A组'], '书页 29', 'A 组书页');
eq(M.UNIT_SKELETON['复习']['B组'], '书页 30', 'B 组书页');
eq(M.UNIT_SKELETON['习题总数'], 41, '习题总数 41');

// CONCEPT_MAP
eq(keysOf(M.CONCEPT_MAP), '根,主链,分支,跨层', 'CONCEPT_MAP 字段集');
eq(M.CONCEPT_MAP['根'], '动量守恒定律', '概念图根');
has(M.CONCEPT_MAP['主链'], '动量 p ＝ mv', '主链含动量');
has(M.CONCEPT_MAP['主链'], '反冲与火箭', '主链到反冲与火箭');
eq(M.CONCEPT_MAP['分支'].length, 6, '概念图六分支');
for (const b of M.CONCEPT_MAP['分支']) nonEmpty(b, '概念图分支非空');
has(M.CONCEPT_MAP['跨层'], '碰撞层', '概念图跨层说明到碰撞层');

// 六节导语
const SEC = [
  ['SECTION_11', '1.1 动量', '动量 p ＝ mv', '不涉及力与时间的关系'],
  ['SECTION_12', '1.2 动量定理', '动量定理', '不涉及系统'],
  ['SECTION_13', '1.3 动量守恒定律', '动量守恒', '不讨论动能损失'],
  ['SECTION_14', '1.4 实验：验证动量守恒定律', '实验检验', '不提出新的规律'],
  ['SECTION_15', '1.5 弹性碰撞和非弹性碰撞', '弹性碰撞', '不再论证守恒条件'],
  ['SECTION_16', '1.6 反冲现象 火箭', '反冲', '不再重新推导弹性碰撞公式'],
];
for (const [name, obj, kw, edge] of SEC) {
  const o = M[name];
  eq(keysOf(o), Q4K, `${name} 字段集`);
  eq(o['对象'], obj, `${name} 对象名`);
  has(o['依据'], kw, `${name} 依据含「${kw}」`);
  nonEmpty(o['要点'], `${name} 要点非空`);
  has(o['注意'], edge, `${name} 注意划边界`);
}
// 板块 2：动量层 13 Q4 + DATA_TABLE + 1.1 习题 2 + 1.2 习题 6
const L1 = [
  ['MOMENTUM', '动量', ['质量和速度的乘积', 'p ＝ mv']],
  ['MOMENTUM_UNIT', '动量的单位', ['千克米每秒', 'kg·m/s']],
  ['MOMENTUM_VECTOR', '动量的矢量性', ['动量是矢量', '方向与速度的方向相同']],
  ['MOMENTUM_CHANGE', '动量变化量', ['坐标轴的方向', '碰撞后的动量减去碰撞前的动量']],
  ['MOMENTUM_VS_KE', '动量与动能', ['动量与动能概念的不同', '力对时间的累积效应']],
  ['BEFORE_AFTER', '碰撞前与碰撞后', ['即将发生碰撞的那一时刻', '碰撞刚结束的那一时刻']],
  ['INVARIANT', '寻求碰撞中的不变量', ['什么量会是不变的', '质量与速度的乘积之和却基本不变']],
  ['IMPULSE', '冲量', ['力与力的作用时间的乘积叫作力的冲量', 'I ＝ FΔt']],
  ['IMPULSE_UNIT', '冲量的单位', ['牛秒', 'N·s']],
  ['THEOREM', '动量定理', ['所受力的冲量等于它在这个过程始末的动量变化量', '动量定理']],
  ['NET_IMPULSE', '合力的冲量', ['合力的冲量', '各个力的冲量的矢量和']],
  ['IMPULSE_VS_WORK', '冲量与功', ['力对时间的累积效应', '力对空间的累积效应']],
  ['CUSHION', '缓冲', ['作用的时间短，物体受的力就大', '柔软材料包装']],
];
for (const [name, obj, kws] of L1) {
  const o = objOf(name, Q4K, kws);
  eq(o['对象'], obj, `${name} 对象名`);
  ok(o['注意'].length > 5, `${name}.注意 有内容`);
}
fnObj('momentumOf', '动量的大小怎么算', Q4K, ['p ＝ mv']);
fnObj('momentumUnitOf', '动量的单位是什么', Q4K, ['kg·m/s']);
fnObj('momentumVectorOf', '动量是矢量吗', Q4K, ['动量是矢量']);
fnObj('momentumVectorOf', '动量的方向', Q4K, ['方向与速度的方向相同']);
fnObj('momentumChangeOf', '动量变化量怎么算', Q4K, ['碰撞后的动量减去碰撞前的动量']);
fnObj('momentumVsKeOf', '动量与动能有什么区别', Q4K, ['力对时间的累积效应']);
fnObj('beforeAfterOf', '碰撞前和碰撞后分别指哪一时刻', Q4K, ['即将发生碰撞的那一时刻']);
fnObj('invariantOf', '碰撞中的不变量是什么', Q4K, ['质量与速度的乘积之和却基本不变']);
fnObj('impulseUnitOf', '冲量的单位是什么', Q4K, ['牛秒']);
fnObj('theoremOf', '动量定理的内容', Q4K, ['动量定理']);
fnObj('netImpulseOf', '合力的冲量怎么算', Q4K, ['各个力的冲量的矢量和']);
fnObj('impulseVsWorkOf', '冲量与功有什么区别', Q4K, ['力对空间的累积效应']);
fnObj('cushionOf', '缓冲为什么能减小力', Q4K, ['柔软材料包装']);

// DATA_TABLE
eq(M.DATA_TABLE.length, 3, 'DATA_TABLE 三行');
for (const r of M.DATA_TABLE) eq(keysOf(r), Q4K, `DATA_TABLE ${r['对象']} 字段集`);
eq(M.DATA_TABLE.map((r) => r['对象']).join(','), '第 1 次,第 2 次,第 3 次', 'DATA_TABLE 行名');
has(M.DATA_TABLE[0]['要点'], '0.519', '第 1 行 m1');
has(M.DATA_TABLE[0]['要点'], '0.307', '第 1 行 v′');
has(M.DATA_TABLE[1]['要点'], '0.718', '第 2 行 m2');
has(M.DATA_TABLE[2]['要点'], '0.572', '第 3 行 v');
for (const r of M.DATA_TABLE) {
  has(r['注意'], '基本相等', `DATA_TABLE ${r['对象']} 注意含基本相等`);
  has(r['注意'], '损失', `DATA_TABLE ${r['对象']} 注意含动能损失`);
}
eq(keysOf(M.DATA_TABLE_NOTE), Q4K, 'DATA_TABLE_NOTE 字段集');
has(M.DATA_TABLE_NOTE['要点'], '粘在一起', '数据表说明提到粘在一起');
has(M.DATA_TABLE_NOTE['依据'], '质量与速度的乘积之和却基本不变', '数据表说明直引原文');
fnNull('dataTableOf');
eq(M.dataTableOf('两辆小车的质量和碰撞前后的速度').length, 3, 'dataTableOf 命中返回三行');
eq(M.dataTableOf('数据表里的数据').length, 3, 'dataTableOf 数据表');
eq(M.dataTableOf('表中的数据是什么').length, 3, 'dataTableOf 表中的数据');
const dtEmpty = M.dataTableOf('电场强度的定义是什么');
eq(keysOf(dtEmpty), Q4E, 'dataTableOf 未命中字段集');
has(dtEmpty['说明'], '没有命中', 'dataTableOf 未命中说明');

// 1.1 习题
checkEx(M.EXERCISES_11, 'EXERCISES_11', 2);
has(M.EXERCISES_11[0]['question'], '动量与动能概念的不同', '1.1-1 题干');
has(M.EXERCISES_11[0]['answer'], '12 kg·m/s', '1.1-1 答案含 12');
has(M.EXERCISES_11[0]['answer'], '2 倍', '1.1-1 动量 2 倍');
has(M.EXERCISES_11[0]['answer'], '4 倍', '1.1-1 动能 4 倍');
has(M.EXERCISES_11[1]['question'], 'F 随时间 t 变化的图像', '1.1-2 题干');
has(M.EXERCISES_11[1]['answer'], '4 N·s', '1.1-2 冲量 4');
has(M.EXERCISES_11[1]['keyPoint'], '代数相加', '1.1-2 要点含代数相加');

// 1.2 习题
checkEx(M.EXERCISES_12, 'EXERCISES_12', 6);
has(M.EXERCISES_12[0]['question'], '恒定拉力 F', '1.2-1 题干');
has(M.EXERCISES_12[0]['answer'], '只有 D', '1.2-1 只有 D 对');
has(M.EXERCISES_12[1]['question'], '屈腿', '1.2-2 题干');
has(M.EXERCISES_12[1]['answer'], '延长', '1.2-2 延长作用时间');
has(M.EXERCISES_12[2]['question'], '铁锤', '1.2-3 题干');
has(M.EXERCISES_12[2]['answer'], '200 N', '1.2-3 第一问 200 N');
has(M.EXERCISES_12[2]['answer'], '205 N', '1.2-3 第二问 205 N');
has(M.EXERCISES_12[3]['question'], '反向的作用力', '1.2-4 题干');
has(M.EXERCISES_12[3]['answer'], '30 N', '1.2-4 F=30 N');
has(M.EXERCISES_12[4]['question'], '蹦床', '1.2-5 题干');
has(M.EXERCISES_12[4]['answer'], '1080', '1.2-5 冲量 1080');
has(M.EXERCISES_12[4]['answer'], '1950 N', '1.2-5 平均力 1950 N');
has(M.EXERCISES_12[4]['answer'], '1560 N·s', '1.2-5 重力冲量 1560');
has(M.EXERCISES_12[5]['question'], '4 岁儿童', '1.2-6 题干');
has(M.EXERCISES_12[5]['answer'], '1.9', '1.2-6 答案含 1.9');
// 板块 3：守恒层 11 Q4 + 1.3 习题 6 + 1.4 习题 2
const L2 = [
  ['SYSTEM', '系统', ['力学系统', '简称系统']],
  ['INTERNAL', '内力', ['系统中物体间的作用力', '内力']],
  ['EXTERNAL', '外力', ['系统以外的物体施加给系统内物体的力', '外力']],
  ['CONSERVATION', '动量守恒定律', ['所受外力的矢量和为 0', '总动量保持不变']],
  ['CONDITION', '守恒条件', ['远小于爆炸时的作用力', '满足动量守恒定律']],
  ['UNIVERSAL', '动量守恒的普适性', ['只涉及过程始末两个状态', '牛顿运动定律不再适用']],
  ['VECTOR_LAW', '动量守恒的矢量性', ['动量守恒定律的表达式是矢量式']],
  ['FRAME', '动量守恒的参考系', ['同一惯性参考系']],
  ['VERIFY', '验证动量守恒的实验', ['需要测量物体的质量', '碰撞前后各自的速度']],
  ['AIR_TRACK', '气垫导轨方案', ['利用气垫导轨来减小摩擦力', '数字计时器']],
  ['INCLINE', '斜槽平抛方案', ['斜槽末端小球碰撞', '平抛运动的知识']],
];
for (const [name, obj, kws] of L2) {
  const o = objOf(name, Q4K, kws);
  eq(o['对象'], obj, `${name} 对象名`);
  ok(o['注意'].length > 5, `${name}.注意 有内容`);
}
fnObj('systemOf', '什么是系统', Q4K, ['力学系统']);
fnObj('internalOf', '什么是内力', Q4K, ['系统中物体间的作用力']);
fnObj('externalOf', '什么是外力', Q4K, ['系统以外的物体施加']);
fnObj('conservationOf', '动量守恒定律的内容', Q4K, ['总动量保持不变']);
fnObj('conditionOf', '动量守恒的条件是什么', Q4K, ['所受外力的矢量和为 0']);
fnObj('universalOf', '动量守恒的普适性', Q4K, ['牛顿运动定律不再适用']);
fnObj('vectorLawOf', '动量守恒的矢量性', Q4K, ['矢量式']);
fnObj('frameOf', '参考系怎么选', Q4K, ['同一惯性参考系']);
fnObj('verifyOf', '验证动量守恒的实验怎么做', Q4K, ['需要测量物体的质量']);
fnObj('airTrackOf', '气垫导轨方案', Q4K, ['数字计时器']);
fnObj('inclineOf', '斜槽平抛方案', Q4K, ['平抛运动的知识']);

// 1.3 习题
checkEx(M.EXERCISES_13, 'EXERCISES_13', 6);
has(M.EXERCISES_13[0]['question'], '甲推乙', '1.3-1 题干');
has(M.EXERCISES_13[0]['answer'], '10 : 9', '1.3-1 速度比 10:9');
has(M.EXERCISES_13[0]['answer'], '仍然等于 0', '1.3-1 总动量仍为 0');
has(M.EXERCISES_13[1]['question'], '同一直线上沿同一方向运动', '1.3-2 题干');
has(M.EXERCISES_13[1]['answer'], '7.4', '1.3-2 v′=7.4');
has(M.EXERCISES_13[2]['question'], '子弹', '1.3-3 题干');
has(M.EXERCISES_13[2]['answer'], '88', '1.3-3 (1) 88');
has(M.EXERCISES_13[2]['answer'], '83', '1.3-3 (2) 83');
has(M.EXERCISES_13[3]['question'], '7 节车厢', '1.3-4 题干');
has(M.EXERCISES_13[3]['answer'], '0.05', '1.3-4 v=0.05');
has(M.EXERCISES_13[4]['question'], '相向运动', '1.3-5 题干');
has(M.EXERCISES_13[4]['answer'], '3 : 5', '1.3-5 质量比 3:5');
has(M.EXERCISES_13[5]['question'], '沙袋', '1.3-6 题干');
has(M.EXERCISES_13[5]['answer'], 'cosθ', '1.3-6 答案含 cosθ');
has(M.EXERCISES_13[5]['keyPoint'], '动量守恒', '1.3-6 要点含动量守恒');

// 1.4 习题
checkEx(M.EXERCISES_14, 'EXERCISES_14', 2);
has(M.EXERCISES_14[0]['question'], '平衡摩擦力', '1.4-1 题干');
has(M.EXERCISES_14[0]['answer'], 'BC', '1.4-1 碰前选 BC');
has(M.EXERCISES_14[0]['answer'], 'DE', '1.4-1 碰后选 DE');
has(M.EXERCISES_14[0]['answer'], '1.712', '1.4-1 v=1.712');
has(M.EXERCISES_14[0]['answer'], '1.14', '1.4-1 v′=1.14');
has(M.EXERCISES_14[1]['question'], '小球 1 的质量为 m', '1.4-2 题干');
has(M.EXERCISES_14[1]['answer'], 'v1′', '1.4-2 影响 v1′');
has(M.EXERCISES_14[1]['answer'], 'm1v1', '1.4-2 答案含 m1v1');
// 板块 4：碰撞层 13 Q4 + 1.5 习题 5 + 1.6 习题 4
const L3 = [
  ['ELASTIC', '弹性碰撞', ['碰撞前后动能不变', '弹性碰撞']],
  ['INELASTIC', '非弹性碰撞', ['碰撞后动能减少', '橡皮泥']],
  ['PERFECT', '完全非弹性碰撞', ['碰撞后两个物体粘在一起', 'Ek′ ＝ ½Ek']],
  ['HEAD_ON', '正碰', ['两球心的连线在同一条直线上', '对心碰撞或一维碰撞']],
  ['FORMULA', '弹性正碰公式', ['(m1 － m2)/(m1 ＋ m2) · v1', '2m1/(m1 ＋ m2) · v1']],
  ['CASE_EQUAL', '等质量特例', ['m1 ＝ m2', 'v1′ ＝ 0，v2′ ＝ v1']],
  ['CASE_HEAVY', '入射球质量远大特例', ['m1 >> m2', 'v2′ ≈ 2v1']],
  ['CASE_LIGHT', '入射球质量远小特例', ['m1 << m2', 'v1′ ≈ －v1']],
  ['RECOIL', '反冲', ['炮身则向后退', '反冲']],
  ['ROCKET', '火箭', ['宋代就发明了火箭', '喷出气流的反冲作用']],
  ['ROCKET_DV', '火箭速度增量', ['mΔv ＋ Δmu ＝ 0', '燃气的动量是 Δmu']],
  ['MULTISTAGE', '多级火箭', ['质量比', '喷气速度通常在 2 000 ~ 5 000 m/s']],
  ['ABSTRACT', '抽象与概括', ['运用抽象、概括等方法', '选取简单特例进行分析']],
];
for (const [name, obj, kws] of L3) {
  const o = objOf(name, Q4K, kws);
  eq(o['对象'], obj, `${name} 对象名`);
  ok(o['注意'].length > 5, `${name}.注意 有内容`);
}
fnObj('elasticOf', '什么是弹性碰撞', Q4K, ['碰撞前后动能不变']);
fnObj('inelasticOf', '什么是非弹性碰撞', Q4K, ['碰撞后动能减少']);
fnObj('perfectOf', '完全非弹性碰撞', Q4K, ['碰撞后两个物体粘在一起']);
fnObj('headOnOf', '什么是正碰', Q4K, ['对心碰撞或一维碰撞']);
fnObj('formulaOf', '弹性正碰公式是什么', Q4K, ['2m1/(m1 ＋ m2) · v1']);
fnObj('caseEqualOf', '等质量特例会怎样', Q4K, ['v1′ ＝ 0，v2′ ＝ v1']);
fnObj('caseHeavyOf', '重物体碰轻物体', Q4K, ['v2′ ≈ 2v1']);
fnObj('caseLightOf', '轻物体碰重物体', Q4K, ['v1′ ≈ －v1']);
fnObj('recoilOf', '什么是反冲', Q4K, ['炮身则向后退']);
fnObj('rocketOf', '火箭靠什么原理飞行', Q4K, ['喷出气流的反冲作用']);
fnObj('rocketDvOf', '火箭的速度增量怎么算', Q4K, ['mΔv ＋ Δmu ＝ 0']);
fnObj('multistageOf', '多级火箭为什么要分级', Q4K, ['质量比']);
fnObj('abstractOf', '抽象与概括的方法', Q4K, ['选取简单特例进行分析']);

// 1.5 习题
checkEx(M.EXERCISES_15, 'EXERCISES_15', 5);
has(M.EXERCISES_15[0]['question'], '气垫导轨', '1.5-1 题干');
has(M.EXERCISES_15[0]['answer'], '0.0667', '1.5-1 v=0.0667');
has(M.EXERCISES_15[0]['answer'], '4.2', '1.5-1 动能损失 4.2');
has(M.EXERCISES_15[1]['question'], '塑料球', '1.5-2 题干');
has(M.EXERCISES_15[1]['answer'], '－6', '1.5-2 塑料球 -6');
has(M.EXERCISES_15[1]['answer'], '4 m/s', '1.5-2 钢球 4');
has(M.EXERCISES_15[2]['question'], '中子', '1.5-3 题干');
has(M.EXERCISES_15[2]['answer'], '质量较小', '1.5-3 选质量较小');
has(M.EXERCISES_15[3]['question'], '未知粒子', '1.5-4 题干');
has(M.EXERCISES_15[3]['answer'], 'mH', '1.5-4 m1=mH');
has(M.EXERCISES_15[4]['question'], '3m', '1.5-5 题干');
has(M.EXERCISES_15[4]['answer'], '1.72', '1.5-5 第一问 1.72');
has(M.EXERCISES_15[4]['answer'], '0.52', '1.5-5 第二问 0.52');

// 1.6 习题
checkEx(M.EXERCISES_16, 'EXERCISES_16', 4);
has(M.EXERCISES_16[0]['question'], '长征五号', '1.6-1 题干');
has(M.EXERCISES_16[0]['answer'], '还会增加', '1.6-1 还会增加');
has(M.EXERCISES_16[1]['question'], '航天员', '1.6-2 题干');
has(M.EXERCISES_16[1]['answer'], '0.15', '1.6-2 0.15 kg');
has(M.EXERCISES_16[2]['question'], '人造地球卫星', '1.6-3 题干');
has(M.EXERCISES_16[2]['answer'], '7.3', '1.6-3 卫星 7.3');
has(M.EXERCISES_16[2]['answer'], '5.5', '1.6-3 壳体 5.5');
has(M.EXERCISES_16[2]['answer'], '离心', '1.6-3 卫星离心');
has(M.EXERCISES_16[2]['answer'], '近心', '1.6-3 壳体近心');
has(M.EXERCISES_16[3]['question'], '皮划艇', '1.6-4 题干');
has(M.EXERCISES_16[3]['answer'], '0.067', '1.6-4 (1) 0.067');
has(M.EXERCISES_16[3]['answer'], '0.67', '1.6-4 (2) 0.67');
has(M.EXERCISES_16[3]['answer'], '40 N', '1.6-4 (3) 40 N');
// 板块 5：复习 A 8 + B 8 + TERM_LIST + NUM_LIST + termOf/numberOf 分支
checkEx(M.EXERCISES_REVIEW_A, 'EXERCISES_REVIEW_A', 8);
has(M.EXERCISES_REVIEW_A[0]['question'], '水泥桩', 'A-1 题干');
has(M.EXERCISES_REVIEW_A[0]['answer'], '8 m/s', 'A-1 落地速度 8');
has(M.EXERCISES_REVIEW_A[0]['answer'], '1.92×10⁵', 'A-1 冲击力 1.92×10⁵');
has(M.EXERCISES_REVIEW_A[1]['question'], '滑行时间', 'A-2 题干含滑行时间');
has(M.EXERCISES_REVIEW_A[1]['answer'], '质量大的物体滑行时间短', 'A-2 结论');
has(M.EXERCISES_REVIEW_A[2]['question'], '三个小球', 'A-3 题干');
has(M.EXERCISES_REVIEW_A[2]['answer'], '动量相同', 'A-3 落地动量相同');
has(M.EXERCISES_REVIEW_A[2]['answer'], 'a 最大', 'A-3 Δp a 最大');
has(M.EXERCISES_REVIEW_A[2]['answer'], 'b 最小', 'A-3 Δp b 最小');
has(M.EXERCISES_REVIEW_A[3]['question'], '水平抛出', 'A-4 题干');
has(M.EXERCISES_REVIEW_A[3]['answer'], '53°', 'A-4 53°');
has(M.EXERCISES_REVIEW_A[4]['question'], '糍粑', 'A-5 题干');
has(M.EXERCISES_REVIEW_A[4]['answer'], '3960', 'A-5 3960 N');
has(M.EXERCISES_REVIEW_A[5]['question'], '两个粒子', 'A-6 题干');
has(M.EXERCISES_REVIEW_A[5]['answer'], '速度相同', 'A-6 距离最近时速度相同');
has(M.EXERCISES_REVIEW_A[6]['question'], '位移', 'A-7 题干');
has(M.EXERCISES_REVIEW_A[6]['answer'], '3 kg', 'A-7 m2=3 kg');
has(M.EXERCISES_REVIEW_A[6]['answer'], '弹性', 'A-7 弹性碰撞');
has(M.EXERCISES_REVIEW_A[7]['question'], '直杆', 'A-8 题干');
has(M.EXERCISES_REVIEW_A[7]['answer'], '100 m', 'A-8 100 m');

checkEx(M.EXERCISES_REVIEW_B, 'EXERCISES_REVIEW_B', 8);
has(M.EXERCISES_REVIEW_B[0]['question'], 'F ＝ 5t', 'B-1 题干');
has(M.EXERCISES_REVIEW_B[0]['answer'], '10 N·s', 'B-1 I=10 N·s');
has(M.EXERCISES_REVIEW_B[1]['question'], '水平力拉', 'B-2 题干');
has(M.EXERCISES_REVIEW_B[1]['answer'], '2μmg', 'B-2 F=2μmg');
has(M.EXERCISES_REVIEW_B[2]['question'], '高空坠物', 'B-3 题干');
has(M.EXERCISES_REVIEW_B[2]['answer'], '31.9', 'B-3 v≈31.9');
has(M.EXERCISES_REVIEW_B[2]['answer'], '5.1×10²', 'B-3 F≈5.1×10²');
has(M.EXERCISES_REVIEW_B[3]['question'], '水枪', 'B-4 题干');
has(M.EXERCISES_REVIEW_B[3]['answer'], 'ρSv²', 'B-4 F=ρSv²');
has(M.EXERCISES_REVIEW_B[4]['question'], '小船', 'B-5 题干');
has(M.EXERCISES_REVIEW_B[4]['answer'], 'm ＋ m′', 'B-5 分母 m ＋ m′');
has(M.EXERCISES_REVIEW_B[5]['question'], '弹性小球', 'B-6 题干');
has(M.EXERCISES_REVIEW_B[5]['answer'], 'EP', 'B-6 含 EP');
has(M.EXERCISES_REVIEW_B[6]['question'], '长木板 A', 'B-7 题干');
has(M.EXERCISES_REVIEW_B[6]['answer'], '2 m/s', 'B-7 vA=2 m/s');
has(M.EXERCISES_REVIEW_B[7]['question'], '木块 A 和 B', 'B-8 题干');
has(M.EXERCISES_REVIEW_B[8 - 1]['answer'], 'm0', 'B-8 含 m0');

// TERM_LIST
eq(M.TERM_LIST.length, 22, 'TERM_LIST 22 条');
for (const t of M.TERM_LIST) {
  eq(keysOf(t), TK, `TERM ${t['术语']} 字段集`);
  ok(t['术语'].length >= 2, `TERM ${t['术语']} 术语至少 2 字`);
  ok(t['定义'].length > 5, `TERM ${t['术语']} 定义有内容`);
  nonEmpty(t['要点'], `TERM ${t['术语']} 要点非空`);
  nonEmpty(t['注意'], `TERM ${t['术语']} 注意非空`);
}
const termNames = M.TERM_LIST.map((t) => t['术语']);
eq(new Set(termNames).size, 22, 'TERM_LIST 术语唯一');
for (let i = 1; i < termNames.length; i++) ok(termNames[i - 1].length >= termNames[i].length, `TERM_LIST 第 ${i + 1} 项按长度降序`);
eq(termNames.join(','), '质量与速度的乘积,完全非弹性碰撞,动量守恒定律,非弹性碰撞,动量变化量,弹性碰撞,动量定理,对心碰撞,一维碰撞,反冲现象,守恒条件,喷气速度,多级火箭,质量比,动量,冲量,正碰,反冲,内力,外力,系统,火箭', 'TERM_LIST 顺序');

fnNull('termOf');
eq(M.termOf('动量定理')['术语'], '动量定理', 'termOf 精确');
eq(M.termOf('完全非弹性碰撞')['术语'], '完全非弹性碰撞', 'termOf 完全非弹性碰撞');
eq(M.termOf('动量守恒定律')['术语'], '动量守恒定律', 'termOf 动量守恒定律');
eq(M.termOf('什么是反冲现象')['术语'], '反冲现象', 'termOf 查询包含术语');
eq(M.termOf('质量比是什么')['术语'], '质量比', 'termOf 质量比');
eq(M.termOf('电场强度'), null, 'termOf 无关词返回 null');

// NUM_LIST
eq(M.NUM_LIST.length, 39, 'NUM_LIST 39 条');
for (const n of M.NUM_LIST) {
  eq(keysOf(n), NK, `NUM ${n['对象']} 字段集`);
  ok(!/^[\d０-９]/.test(n['对象']), `NUM ${n['对象']} 不以数值开头`);
  nonEmpty(n['数值'], `NUM ${n['对象']} 数值非空`);
  nonEmpty(n['含义'], `NUM ${n['对象']} 含义非空`);
  nonEmpty(n['注意'], `NUM ${n['对象']} 注意非空`);
}
eq(new Set(M.NUM_LIST.map((n) => n['对象'])).size, 39, 'NUM_LIST 对象名唯一');

fnNull('numberOf');
eq(M.numberOf('动量的单位')['对象'], '动量的单位', 'numberOf 一级精确');
eq(M.numberOf('动量的单位是')['对象'], '动量的单位', 'numberOf 二级对象包含');
eq(M.numberOf('1.712')['对象'], '题1.4-1的碰前速度', 'numberOf 三级数值精确');
eq(M.numberOf('纸带 BC 段长度是多少')['对象'], '纸带 BC 段长度', 'numberOf 四级查询包含对象');
eq(M.numberOf('2 000 ~ 5 000')['对象'], '火箭喷气速度的常见范围', 'numberOf 五级数值包含');
eq(M.numberOf('电场强度的定义'), null, 'numberOf 无关词返回 null');
// 板块 6：40 个 route 命中 + res 兜底 + 长词优先 + exerciseOf
const ROUTE_CASES = [
  ['momentumOf', '动量的定义', '动量'],
  ['momentumUnitOf', '动量的单位', '动量的单位'],
  ['momentumVectorOf', '动量的矢量性', '动量的矢量性'],
  ['momentumChangeOf', '动量的变化量', '动量变化量'],
  ['momentumVsKeOf', '动量与动能的区别', '动量与动能'],
  ['beforeAfterOf', '碰撞前与碰撞后', '碰撞前与碰撞后'],
  ['invariantOf', '寻求碰撞中的不变量', '寻求碰撞中的不变量'],
  ['impulseOf', '冲量的定义', '冲量'],
  ['impulseUnitOf', '冲量的单位', '冲量的单位'],
  ['theoremOf', '动量定理', '动量定理'],
  ['netImpulseOf', '合外力的冲量', '合力的冲量'],
  ['impulseVsWorkOf', '力对时间的累积', '冲量与功'],
  ['cushionOf', '延长作用时间', '缓冲'],
  ['systemOf', '力学系统', '系统'],
  ['internalOf', '系统内物体间的作用力', '内力'],
  ['externalOf', '系统以外的物体施加', '外力'],
  ['conservationOf', '外力的矢量和为0', '动量守恒定律'],
  ['conditionOf', '动量守恒的适用条件', '守恒条件'],
  ['universalOf', '动量守恒的普适性', '动量守恒的普适性'],
  ['vectorLawOf', '动量守恒的矢量性', '动量守恒的矢量性'],
  ['frameOf', '同一参考系', '动量守恒的参考系'],
  ['verifyOf', '验证动量守恒定律', '验证动量守恒的实验'],
  ['airTrackOf', '气垫导轨方案', '气垫导轨方案'],
  ['inclineOf', '斜槽平抛方案', '斜槽平抛方案'],
  ['elasticOf', '弹性碰撞', '弹性碰撞'],
  ['inelasticOf', '非弹性碰撞', '非弹性碰撞'],
  ['perfectOf', '完全非弹性碰撞', '完全非弹性碰撞'],
  ['headOnOf', '同一条直线', '正碰'],
  ['formulaOf', '碰后速度的表达式', '弹性正碰公式'],
  ['caseEqualOf', '等质量特例', '等质量特例'],
  ['caseHeavyOf', '重物体碰轻物体', '入射球质量远大特例'],
  ['caseLightOf', '轻物体碰重物体', '入射球质量远小特例'],
  ['recoilOf', '反冲现象', '反冲'],
  ['rocketOf', '反冲原理的应用', '火箭'],
  ['rocketDvOf', '喷出燃气的速度', '火箭速度增量'],
  ['multistageOf', '多级火箭', '多级火箭'],
  ['abstractOf', '选取简单特例', '抽象与概括'],
  ['crossLayerOf', '三层贯通', '三层贯通'],
  ['chapterSummaryOf', '本章贯通', '本章贯通'],
];
eq(ROUTE_CASES.length, 39, 'route 命中用例 39 条（不含 DATA_TABLE）');
for (const [fn, q, name] of ROUTE_CASES) {
  const o = M[fn](q);
  ok(o && typeof o === 'object', `${fn}(${q}) 返回对象`);
  eq(o['对象'], name, `${fn}(${q}) 对象名`);
  eq(keysOf(o), Q4K, `${fn}(${q}) 字段集`);
}
eq(M.dataTableOf('两辆小车的质量和碰撞前后的速度').length, 3, 'dataTableOf 命中三行');

// 全部 45 个函数的空输入
for (const fn of FN_LIST) fnNull(fn);

// res 正则兜底（terms 全不命中，靠 res）
eq(M.momentumOf('动量')['对象'], '动量', 'res 兜底 /^动量$/ → 动量');
eq(M.momentumChangeOf('Δp 是多少')['对象'], '动量变化量', 'res 兜底 /Δp/ → 动量变化量');
eq(M.impulseOf('冲量的方向')['对象'], '冲量', 'res 兜底 /冲量的?方向/ → 冲量');
eq(M.systemOf('系统')['对象'], '系统', 'res 兜底 /系统/ → 系统');
eq(M.theoremOf('I=Δp')['对象'], null, 'res 兜底时 /Δp/ 先归动量变化量');
has(M.theoremOf('I=Δp')['说明'], '问的是', 'theoremOf(I=Δp) 说明含「问的是」');

// 长词优先（短词不得抢长词）
eq(M.formulaOf('弹性正碰公式')['对象'], '弹性正碰公式', '弹性正碰公式 不被正碰抢');
eq(M.headOnOf('正碰')['对象'], '正碰', '正碰 单独命中');
eq(M.perfectOf('完全非弹性碰撞')['对象'], '完全非弹性碰撞', '完全非弹性碰撞 不被非弹性碰撞抢');
eq(M.inelasticOf('非弹性碰撞')['对象'], '非弹性碰撞', '非弹性碰撞 不被弹性碰撞抢');
eq(M.elasticOf('弹性碰撞')['对象'], '弹性碰撞', '弹性碰撞 单独命中');
eq(M.verifyOf('验证动量守恒定律')['对象'], '验证动量守恒的实验', '验证动量守恒定律 不被动量守恒定律抢');
eq(M.conservationOf('动量守恒定律')['对象'], '动量守恒定律', '动量守恒定律 单独命中');
eq(M.conditionOf('动量守恒的条件')['对象'], '守恒条件', '动量守恒的条件 不被动量守恒定律抢');
eq(M.multistageOf('多级火箭')['对象'], '多级火箭', '多级火箭 不被火箭抢');
eq(M.rocketOf('火箭')['对象'], '火箭', '火箭 单独命中');
eq(M.momentumUnitOf('动量的单位')['对象'], '动量的单位', '动量的单位 不被动量抢');
eq(M.momentumChangeOf('动量变化量')['对象'], '动量变化量', '动量变化量 不被动量抢');
eq(M.momentumVectorOf('动量的矢量性')['对象'], '动量的矢量性', '动量的矢量性 不被动量抢');
eq(M.rocketDvOf('火箭速度增量')['对象'], '火箭速度增量', '火箭速度增量 不被火箭抢');
eq(M.caseEqualOf('质量相等')['对象'], '等质量特例', '质量相等 → 等质量特例');
eq(M.crossLayerOf('三层')['对象'], '三层贯通', '三层 → 三层贯通');
eq(M.momentumOf('动量守恒')['说明'], M.momentumOf('动量守恒')['说明'], '说明可重复读取');

// 命中别人时的说明含「问的是」
for (const [fn, q, other] of [
  ['momentumOf', '动量守恒', '动量守恒定律'],
  ['elasticOf', '非弹性碰撞', '非弹性碰撞'],
  ['rocketOf', '多级火箭', '多级火箭'],
  ['headOnOf', '弹性正碰公式', '弹性正碰公式'],
  ['systemOf', '系统不受外力', '动量守恒定律'],
  ['momentumOf', '动量定理', '动量定理'],
  ['impulseOf', '冲量的单位', '冲量的单位'],
]) {
  const o = M[fn](q);
  eq(o['对象'], null, `${fn}(${q}) 对象为 null`);
  eq(keysOf(o), Q4E, `${fn}(${q}) EMPTY 字段集`);
  has(o['说明'], '问的是', `${fn}(${q}) 说明含「问的是」`);
  has(o['说明'], other, `${fn}(${q}) 说明点出「${other}」`);
}

// chapterSummaryOf
eq(keysOf(M.CHAPTER_SUMMARY), Q4K, 'CHAPTER_SUMMARY 字段集');
has(M.CHAPTER_SUMMARY['要点'], '一条主线', 'CHAPTER_SUMMARY 要点含一条主线');
has(M.CHAPTER_SUMMARY['注意'], '动量守恒定律', 'CHAPTER_SUMMARY 注意提守恒定律地位');

// exerciseOf
eq(M.exerciseOf('1.1-1')['no'], 1, 'exerciseOf 1.1-1');
eq(M.exerciseOf('1.2-6')['no'], 6, 'exerciseOf 1.2-6');
eq(M.exerciseOf('1.3-1')['no'], 1, 'exerciseOf 1.3-1');
eq(M.exerciseOf('1.3－1')['no'], 1, 'exerciseOf 全角连字符');
eq(M.exerciseOf('1.3—1')['no'], 1, 'exerciseOf 破折号');
eq(M.exerciseOf('1.4-2')['no'], 2, 'exerciseOf 1.4-2');
eq(M.exerciseOf('1.5-5')['no'], 5, 'exerciseOf 1.5-5');
eq(M.exerciseOf('1.6-4')['no'], 4, 'exerciseOf 1.6-4');
eq(M.exerciseOf('A组1')['no'], 1, 'exerciseOf A组1');
eq(M.exerciseOf('A-1')['no'], 1, 'exerciseOf A-1');
eq(M.exerciseOf('A组8')['no'], 8, 'exerciseOf A组8');
eq(M.exerciseOf('B组8')['no'], 8, 'exerciseOf B组8');
eq(M.exerciseOf('B-8')['no'], 8, 'exerciseOf B-8');
eq(M.exerciseOf('1.3-1')['question'], M.EXERCISES_13[0]['question'], 'exerciseOf 1.3-1 与数组首项一致');
eq(M.exerciseOf('B-8')['question'], M.EXERCISES_REVIEW_B[7]['question'], 'exerciseOf B-8 与数组末项一致');
const exOver = M.exerciseOf('1.7-1');
eq(keysOf(exOver), 'no,question,answer,keyPoint,说明', 'exerciseOf 越界字段集');
has(exOver['说明'], '没有第 1 题', 'exerciseOf 越界说明');
const exBad = M.exerciseOf('1.3');
eq(keysOf(exBad), 'no,question,answer,keyPoint,说明', 'exerciseOf 无连字符字段集');
has(exBad['说明'], '请写成', 'exerciseOf 无连字符说明');
// 板块 7：TRAPS 逐条 + trapOf 分支 + 汇总
eq(M.TRAPS_MOMENTUM.length, 13, 'TRAPS_MOMENTUM 13 条');
eq(M.TRAPS_CONSERVATION.length, 13, 'TRAPS_CONSERVATION 13 条');
eq(M.TRAPS_COLLISION.length, 14, 'TRAPS_COLLISION 14 条');
eq(ALL_TRAPS.length, 40, 'TRAPS 合计 40 条');
const TRAP_GROUPS = [
  ['TRAPS_MOMENTUM', M.TRAPS_MOMENTUM],
  ['TRAPS_CONSERVATION', M.TRAPS_CONSERVATION],
  ['TRAPS_COLLISION', M.TRAPS_COLLISION],
];
for (const [name, list] of TRAP_GROUPS) {
  for (let i = 0; i < list.length; i++) {
    const t = list[i];
    eq(keysOf(t), TPK, `${name}[${i}] 字段集`);
    ok(t['a'] === '对' || t['a'] === '错', `${name}[${i}] a 是 对/错`);
    eq(t['ok'], t['a'] === '对', `${name}[${i}] ok 与 a 一致`);
    ok(t['q'].length > 5, `${name}[${i}] 题干有内容`);
    ok(t['why'].length > 15, `${name}[${i}] why 有内容`);
  }
}
eq(new Set(ALL_TRAPS.map((t) => t['q'])).size, 40, 'TRAPS 题干唯一');
const nTrue = ALL_TRAPS.filter((t) => t['a'] === '对').length;
const nFalse = ALL_TRAPS.filter((t) => t['a'] === '错').length;
eq(nTrue, 19, '对 19 条');
eq(nFalse, 21, '错 21 条');
ok(nTrue >= 3 && nFalse >= 3, '对错各有至少 3 条');

// trapOf 四分支
fnNull('trapOf');
eq(M.trapOf('对')['a'], '对', 'trapOf 对 → 首条对');
eq(M.trapOf('错')['a'], '错', 'trapOf 错 → 首条错');
eq(M.trapOf(M.TRAPS_MOMENTUM[0]['q'])['q'], M.TRAPS_MOMENTUM[0]['q'], 'trapOf 二级精确');
eq(M.trapOf(M.TRAPS_CONSERVATION[0]['q'])['q'], M.TRAPS_CONSERVATION[0]['q'], 'trapOf 守恒组精确');
eq(M.trapOf(M.TRAPS_COLLISION[13]['q'])['q'], M.TRAPS_COLLISION[13]['q'], 'trapOf 碰撞组末条精确');
eq(M.trapOf('判断：动量是标量，只有大小没有方向。')['q'], '动量是标量，只有大小没有方向。', 'trapOf 三级查询包含题干');
eq(M.trapOf('动量是标量')['q'], '动量是标量，只有大小没有方向。', 'trapOf 四级题干包含查询');
eq(M.trapOf('电场强度的定义是什么'), null, 'trapOf 无关返回 null');

// 各组 why 至少半数直引教材
for (const [name, list] of TRAP_GROUPS) {
  const cited = list.filter((t) => t['why'].includes('教材')).length;
  ok(cited * 2 >= list.length, `${name} 至少半数 why 直引教材（实际 ${cited}/${list.length}）`);
}


// 显式覆盖：对象与函数逐一引用（覆盖率脚本按 M.XXX 文本核对）
const OBJ_REF = [
  M.MOMENTUM, M.MOMENTUM_UNIT, M.MOMENTUM_VECTOR, M.MOMENTUM_CHANGE, M.MOMENTUM_VS_KE,
  M.BEFORE_AFTER, M.INVARIANT, M.IMPULSE, M.IMPULSE_UNIT, M.THEOREM,
  M.NET_IMPULSE, M.IMPULSE_VS_WORK, M.CUSHION, M.SYSTEM, M.INTERNAL,
  M.EXTERNAL, M.CONSERVATION, M.CONDITION, M.UNIVERSAL, M.VECTOR_LAW,
  M.FRAME, M.VERIFY, M.AIR_TRACK, M.INCLINE, M.ELASTIC,
  M.INELASTIC, M.PERFECT, M.HEAD_ON, M.FORMULA, M.CASE_EQUAL,
  M.CASE_HEAVY, M.CASE_LIGHT, M.RECOIL, M.ROCKET, M.ROCKET_DV,
  M.MULTISTAGE, M.ABSTRACT, M.CROSS_LAYER, M.CHAPTER_SUMMARY,
  M.SECTION_11, M.SECTION_12, M.SECTION_13, M.SECTION_14, M.SECTION_15, M.SECTION_16,
  M.DATA_TABLE_NOTE,
];
eq(OBJ_REF.length, 46, '显式对象引用 46 个（Q4 字段集）');
ok([M.UNIT_OPENING, M.UNIT_SKELETON, M.CONCEPT_MAP].every(Boolean), '显式引用章扉页/骨架/概念图');
for (const o of OBJ_REF) eq(keysOf(o), Q4K, `显式对象 ${o['对象']} 字段集`);
const MAP_REF = [M.HINT, M.OBJ_OF];
for (const m of MAP_REF) ok(m && typeof m === 'object', '显式引用映射表');
eq(Object.keys(M.HINT).length, 40, 'HINT 40 条');
eq(Object.keys(M.OBJ_OF).length, 39, 'OBJ_OF 39 条');
eq(M.ROUTES.length, 40, 'ROUTES 40 条');
for (const r of M.ROUTES) {
  nonEmpty(r['key'], 'ROUTES key 非空');
  nonEmpty(r['name'], `ROUTES ${r['key']} name 非空`);
  arr(r['terms'], `ROUTES ${r['key']} terms 非空`);
  has(M.HINT[r['key']], '只管', `HINT ${r['key']} 含「只管」`);
  if (r['key'] !== 'DATA_TABLE') eq(M.OBJ_OF[r['key']]['对象'], r['name'], `OBJ_OF ${r['key']} 对象名与 ROUTES 一致`);
}
eq(new Set(M.ROUTES.map((r) => r['key'])).size, 40, 'ROUTES key 唯一');

const FN_REF = [
  M.momentumOf, M.momentumUnitOf, M.momentumVectorOf, M.momentumChangeOf, M.momentumVsKeOf,
  M.beforeAfterOf, M.invariantOf, M.impulseOf, M.impulseUnitOf, M.theoremOf,
  M.netImpulseOf, M.impulseVsWorkOf, M.cushionOf, M.systemOf, M.internalOf,
  M.externalOf, M.conservationOf, M.conditionOf, M.universalOf, M.vectorLawOf,
  M.frameOf, M.verifyOf, M.airTrackOf, M.inclineOf, M.elasticOf,
  M.inelasticOf, M.perfectOf, M.headOnOf, M.formulaOf, M.caseEqualOf,
  M.caseHeavyOf, M.caseLightOf, M.recoilOf, M.rocketOf, M.rocketDvOf,
  M.multistageOf, M.abstractOf, M.chapterSummaryOf,
];
eq(FN_REF.length, 38, '显式函数引用 38 个');
for (const f of FN_REF) eq(typeof f, 'function', '显式引用 route 函数');

// 汇总
console.log(`选必1 第一章 动量守恒定律 测试层：${pass + fails.length} / ${pass} 通过`);
if (fails.length) {
  for (const f of fails) console.log('  ✗ ' + f);
  process.exit(1);
}
