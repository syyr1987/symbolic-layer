import * as M from './phys_xb1_u2.mjs';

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

const ALL_TRAPS = [...M.TRAPS_VIB, ...M.TRAPS_RESTORING, ...M.TRAPS_FORCED];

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
  'mechVibOf', 'springOscOf', 'equilibriumOf', 'displacementVOf', 'xtGraphOf',
  'simpleHarmonicOf', 'amplitudeOf', 'fullVibOf', 'periodVOf', 'frequencyOf',
  'omegaOf', 'phaseOf', 'phaseDiffOf', 'expressionOf', 'restoringOf',
  'fEqKxOf', 'vibEnergyOf', 'ampEnergyOf', 'simplePendulumOf', 'pendRestoringOf',
  'pendPeriodOf', 'huygensOf', 'measureGOf', 'lengthMeasureOf', 'periodMeasureOf',
  'graphDataOf', 'errorAnalysisOf', 'naturalOf', 'dampedOf', 'energyLossOf',
  'drivingOf', 'forcedOf', 'forcedFreqOf', 'resonanceOf', 'resonanceCurveOf',
  'resonanceAppOf', 'resonanceAvoidOf', 'vibControlOf', 'musicScaleOf', 'sciClockOf',
  'dataTableOf', 'scaleTableOf', 'crossLayerOf', 'layerOf', 'exerciseOf',
  'termOf', 'numberOf', 'trapOf',
];

const OBJ_LIST = [
  'MECH_VIB', 'SPRING_OSC', 'EQUILIBRIUM', 'DISPLACEMENT_V', 'XT_GRAPH',
  'SIMPLE_HARMONIC', 'AMPLITUDE', 'FULL_VIB', 'PERIOD_V', 'FREQUENCY',
  'OMEGA', 'PHASE', 'PHASE_DIFF', 'EXPRESSION', 'RESTORING',
  'F_EQ_KX', 'VIB_ENERGY', 'AMP_ENERGY', 'SIMPLE_PENDULUM', 'PEND_RESTORING',
  'PEND_PERIOD', 'HUYGENS', 'MEASURE_G', 'LENGTH_MEASURE', 'PERIOD_MEASURE',
  'GRAPH_DATA', 'ERROR_ANALYSIS', 'NATURAL', 'DAMPED', 'ENERGY_LOSS',
  'DRIVING', 'FORCED', 'FORCED_FREQ', 'RESONANCE', 'RESONANCE_CURVE',
  'RESONANCE_APP', 'RESONANCE_AVOID', 'VIB_CONTROL', 'MUSIC_SCALE', 'SCI_CLOCK',
  'CROSS_LAYER', 'CHAPTER_SUMMARY', 'UNIT_OPENING', 'UNIT_SKELETON', 'CONCEPT_MAP',
  'SCALE_TABLE', 'DATA_TABLE_NOTE',
  'SECTION_21', 'SECTION_22', 'SECTION_23', 'SECTION_24', 'SECTION_25', 'SECTION_26',
  'HINT', 'OBJ_OF',
];

const ARR_LIST = [
  'DATA_TABLE', 'EXERCISES_21', 'EXERCISES_22', 'EXERCISES_23', 'EXERCISES_24',
  'EXERCISES_25', 'EXERCISES_26', 'EXERCISES_REVIEW_A', 'EXERCISES_REVIEW_B',
  'LAYERS', 'TERM_LIST', 'NUM_LIST', 'ROUTES',
  'TRAPS_VIB', 'TRAPS_RESTORING', 'TRAPS_FORCED', 'TRAPS',
  'Q4F', 'LFF', 'TF', 'NMF',
];

// 板块 0：导出清单核对
const ALL_EXPORT = [...FN_LIST, ...OBJ_LIST, ...ARR_LIST];
eq(ALL_EXPORT.length, 124, '三类清单合计 124');
eq(new Set(ALL_EXPORT).size, 124, '三类清单无重复');
const actual = Object.keys(M);
eq(actual.length, 124, '实际导出 124');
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

// 板块 1：章扉页 + 三层 + layerOf + 跨层 + 骨架 + 概念图
eq(keysOf(M.UNIT_OPENING), '章号,章名,书页,节数,章首图,引文,引文出处,章引言,核心问题,学习路径', 'UNIT_OPENING 字段集');
eq(M.UNIT_OPENING['章号'], '第二章', '章号');
eq(M.UNIT_OPENING['章名'], '机械振动', '章名');
eq(M.UNIT_OPENING['书页'], '31-60', '书页');
eq(M.UNIT_OPENING['节数'], 6, '节数是数字 6');
has(M.UNIT_OPENING['章首图'], '小提琴', '章首图提到小提琴');
has(M.UNIT_OPENING['引文'], '科学是一种方法', '引文');
eq(M.UNIT_OPENING['引文出处'], '费恩曼', '引文出处');
has(M.UNIT_OPENING['章引言'], '机械运动是最常见的运动', '章引言含机械运动');
has(M.UNIT_OPENING['章引言'], '地震', '章引言提到地震');
has(M.UNIT_OPENING['核心问题'], '是不是简谐运动', '核心问题含简谐判据追问');
has(M.UNIT_OPENING['核心问题'], '回复力从哪来', '核心问题含成因追问');
has(M.UNIT_OPENING['核心问题'], '能量损耗和外力驱动', '核心问题含受迫追问');
nonEmpty(M.UNIT_OPENING['学习路径'], '学习路径非空');

eq(M.LAYERS.length, 3, '三层');
eq(M.LAYERS.map((l) => l['层']).join(','), '简谐层,回复力层,受迫层', '三层名称与顺序');
for (const l of M.LAYERS) eq(keysOf(l), LFK, `LAYERS ${l['层']} 字段集`);
has(M.LAYERS[0]['判据'], '机械振动', '简谐层判据含机械振动');
has(M.LAYERS[0]['判据'], '弹簧振子', '简谐层判据含弹簧振子');
has(M.LAYERS[0]['判据'], '简谐运动', '简谐层判据含简谐运动');
has(M.LAYERS[0]['判据'], '振幅', '简谐层判据含振幅');
has(M.LAYERS[0]['判据'], '相位差', '简谐层判据含相位差');
has(M.LAYERS[1]['判据'], '回复力', '回复力层判据含回复力');
has(M.LAYERS[1]['判据'], '单摆', '回复力层判据含单摆');
has(M.LAYERS[1]['判据'], '周期公式', '回复力层判据含周期公式');
has(M.LAYERS[2]['判据'], '阻尼振动', '受迫层判据含阻尼振动');
has(M.LAYERS[2]['判据'], '驱动力', '受迫层判据含驱动力');
has(M.LAYERS[2]['判据'], '共振', '受迫层判据含共振');
const ALL_KW = [];
for (const l of M.LAYERS) for (const k of l['判据'].split('|')) ALL_KW.push(k);
eq(new Set(ALL_KW).size, ALL_KW.length, '三层判据词全局不重复');
for (const l of M.LAYERS) {
  ok(l['核心问题'].length > 10, `LAYERS ${l['层']} 核心问题有内容`);
  nonEmpty(l['边界'], `LAYERS ${l['层']} 边界非空`);
}

// layerOf
fnNull('layerOf');
eq(M.layerOf('简谐层')['层'], '简谐层', 'layerOf 直接命中层名');
eq(M.layerOf('回复力层')['层'], '回复力层', 'layerOf 回复力层名');
eq(M.layerOf('受迫层')['层'], '受迫层', 'layerOf 受迫层名');
eq(M.layerOf('机械振动是什么')['层'], '简谐层', 'layerOf 机械振动');
eq(M.layerOf('弹簧振子的模型')['层'], '简谐层', 'layerOf 弹簧振子');
eq(M.layerOf('平衡位置在哪')['层'], '简谐层', 'layerOf 平衡位置');
eq(M.layerOf('振动图像怎么画')['层'], '简谐层', 'layerOf 振动图像');
eq(M.layerOf('简谐运动的判据')['层'], '简谐层', 'layerOf 简谐运动');
eq(M.layerOf('振幅是多大')['层'], '简谐层', 'layerOf 振幅');
eq(M.layerOf('全振动怎么数')['层'], '简谐层', 'layerOf 全振动');
eq(M.layerOf('周期与频率的关系')['层'], '简谐层', 'layerOf 周期');
eq(M.layerOf('圆频率是什么')['层'], '简谐层', 'layerOf 圆频率');
eq(M.layerOf('初相怎么定')['层'], '简谐层', 'layerOf 相位');
eq(M.layerOf('相位差怎么算')['层'], '简谐层', 'layerOf 相位差');
eq(M.layerOf('回复力方向指向哪')['层'], '回复力层', 'layerOf 回复力');
eq(M.layerOf('F ＝ -kx 是什么意思')['层'], '回复力层', 'layerOf F=-kx');
eq(M.layerOf('动能和势能怎么转化')['层'], '回复力层', 'layerOf 动能和势能');
eq(M.layerOf('单摆的摆长怎么量')['层'], '回复力层', 'layerOf 单摆');
eq(M.layerOf('摆角很小是多小')['层'], '回复力层', 'layerOf 摆角很小');
eq(M.layerOf('周期公式怎么来的')['层'], '回复力层', 'layerOf 周期公式');
eq(M.layerOf('惠更斯做了什么')['层'], '回复力层', 'layerOf 惠更斯');
eq(M.layerOf('秒摆多长')['层'], '回复力层', 'layerOf 秒摆');
eq(M.layerOf('摆球质量影响周期吗')['层'], '回复力层', 'layerOf 摆球质量');
eq(M.layerOf('固有频率由什么决定')['层'], '受迫层', 'layerOf 固有频率');
eq(M.layerOf('阻尼振动振幅为什么减小')['层'], '受迫层', 'layerOf 阻尼振动');
eq(M.layerOf('能量损失有哪两条途径')['层'], '受迫层', 'layerOf 能量损失');
eq(M.layerOf('驱动力是什么')['层'], '受迫层', 'layerOf 驱动力');
eq(M.layerOf('受迫振动稳定后频率是多少')['层'], '受迫层', 'layerOf 受迫振动');
eq(M.layerOf('驱动力的频率决定什么')['层'], '受迫层', 'layerOf 驱动力的频率');
eq(M.layerOf('共振的条件')['层'], '受迫层', 'layerOf 共振');
eq(M.layerOf('共振曲线怎么读')['层'], '受迫层', 'layerOf 共振曲线');
eq(M.layerOf('转速计的原理')['层'], '受迫层', 'layerOf 转速计');
eq(M.layerOf('塔科马桥为什么塌')['层'], '受迫层', 'layerOf 塔科马');
eq(M.layerOf('调谐质量阻尼器怎么减振')['层'], '受迫层', 'layerOf 调谐质量阻尼器');
fnEmpty('layerOf', '光合作用的暗反应发生在细胞的哪个部位', LFE, '没有命中');
has(M.layerOf('光合作用的暗反应发生在细胞的哪个部位')['说明'], '判据词', 'layerOf 未命中说明提判据词');

// crossLayerOf
fnNull('crossLayerOf');
eq(keysOf(M.CROSS_LAYER), '简谐层到回复力层,回复力层到受迫层,简谐层到受迫层,实验一支的独立地位', 'CROSS_LAYER 字段集');
has(M.CROSS_LAYER['简谐层到回复力层'], '为什么长这样', '跨层简谐到回复力');
has(M.CROSS_LAYER['简谐层到回复力层'], 'F ＝ -kx', '跨层含受力判据');
has(M.CROSS_LAYER['回复力层到受迫层'], '固有频率', '跨层回复力到受迫含固有频率');
has(M.CROSS_LAYER['回复力层到受迫层'], '退到幕后', '跨层含固有频率退到幕后');
has(M.CROSS_LAYER['简谐层到受迫层'], '响应结果', '跨层简谐到受迫含响应结果');
has(M.CROSS_LAYER['实验一支的独立地位'], '2.5', '跨层实验一支提到 2.5');
eq(M.crossLayerOf('跨层怎么贯通'), M.CROSS_LAYER, 'crossLayerOf(跨层)');
for (const q of ['把三层串起来', '三层之间什么关系', '层与层怎么联系', '两层怎么接上']) {
  eq(M.crossLayerOf(q), M.CROSS_LAYER, `crossLayerOf(${q}) 命中`);
}
fnEmpty('crossLayerOf', '光合作用的暗反应发生在细胞的哪个部位', '简谐层到回复力层,回复力层到受迫层,简谐层到受迫层,实验一支的独立地位,说明', '问的不是跨层关系');

// UNIT_SKELETON
eq(keysOf(M.UNIT_SKELETON), '节,复习,习题总数', 'UNIT_SKELETON 字段集');
eq(M.UNIT_SKELETON['节'].length, 6, '骨架六节');
eq(M.UNIT_SKELETON['节'].map((s) => s['号']).join(','), '2.1,2.2,2.3,2.4,2.5,2.6', '骨架节号');
eq(M.UNIT_SKELETON['节'].map((s) => s['名']).join(','), '简谐运动,简谐运动的描述,简谐运动的回复力和能量,单摆,实验：用单摆测量重力加速度,受迫振动 共振', '骨架节名');
eq(M.UNIT_SKELETON['节'].map((s) => s['书页']).join(','), '32-35,36-42,43-45,46-50,51-53,54-58', '骨架书页');
for (const s of M.UNIT_SKELETON['节']) eq(keysOf(s), '号,名,书页', `骨架 ${s['号']} 字段集`);
eq(M.UNIT_SKELETON['复习']['A组'], '书页 59', 'A 组书页');
eq(M.UNIT_SKELETON['复习']['B组'], '书页 60', 'B 组书页');
eq(M.UNIT_SKELETON['习题总数'], 35, '习题总数 35');

// CONCEPT_MAP
eq(keysOf(M.CONCEPT_MAP), '根,主链,分支,跨层', 'CONCEPT_MAP 字段集');
eq(M.CONCEPT_MAP['根'], '机械振动', '概念图根');
eq(M.CONCEPT_MAP['主链'].length, 12, '主链 12 项');
eq(M.CONCEPT_MAP['主链'][0], '机械振动', '主链起点');
eq(M.CONCEPT_MAP['主链'][1], '弹簧振子', '主链第二项');
has(M.CONCEPT_MAP['主链'].join(''), '回复力 F＝-kx', '主链含受力判据');
has(M.CONCEPT_MAP['主链'].join(''), '测重力加速度', '主链含测 g');
eq(M.CONCEPT_MAP['主链'][11], '共振', '主链终点是共振');
eq(M.CONCEPT_MAP['分支'].length, 6, '概念图六分支');
for (const b of M.CONCEPT_MAP['分支']) {
  eq(keysOf(b), '名,内容', '分支字段集');
  nonEmpty(b['名'], '分支名非空');
  nonEmpty(b['内容'], '分支内容非空');
}
eq(M.CONCEPT_MAP['分支'].map((b) => b['名']).join(','), '描述一支,成因一支,单摆一支,实验一支,现实一支,拓展一支', '六分支名称');
has(M.CONCEPT_MAP['分支'][5]['内容'], '4:5:6', '拓展一支含大三和弦比');
has(M.CONCEPT_MAP['跨层'], '受迫层', '概念图跨层说明到受迫层');
// 板块 2：40 个 Q4 业务对象的字段集与依据原文关键字
objOf('MECH_VIB', Q4K, ['钟摆的来回摆动', '在一个位置附近的往复运动', '简称振动']);
objOf('SPRING_OSC', Q4K, ['套在光滑的杆上', '弹簧的质量与小球相比可以忽略', '弹簧振子', '平衡位置']);
objOf('EQUILIBRIUM', Q4K, ['合力为 0', '平衡位置', '原来静止时的位置']);
objOf('DISPLACEMENT_V', Q4K, ['平衡位置为坐标原点', '位移—时间图像', '位置坐标']);
objOf('XT_GRAPH', Q4K, ['频闪', '底片', 'x-t 图像']);
objOf('SIMPLE_HARMONIC', Q4K, ['遵从正弦函数的规律', '正弦曲线', '最基本的振动']);
objOf('AMPLITUDE', Q4K, ['离开平衡位置的最大距离', '振幅', '振幅的两倍']);
objOf('FULL_VIB', Q4K, ['一次全振动', '完整的振动过程', '不管以哪里作为开始研究的起点']);
objOf('PERIOD_V', Q4K, ['完成一次全振动所需要的时间', '周期']);
objOf('FREQUENCY', Q4K, ['完成全振动的次数与所用时间之比', '赫兹', '1 Hz ＝ 1 s⁻¹']);
objOf('OMEGA', Q4K, ['圆频率', 'ω ＝ 2π/T', 'ω ＝ 2πf']);
objOf('PHASE', Q4K, ['相位', '初相位', '哪个状态']);
objOf('PHASE_DIFF', Q4K, ['相位差', '超前', '落后']);
objOf('EXPRESSION', Q4K, ['x ＝ Asin', '初相位', '任意时刻 t 的位移']);
objOf('RESTORING', Q4K, ['回复力', '回到平衡位置', '牛顿运动定律']);
objOf('F_EQ_KX', Q4K, ['F ＝ -kx', '与位移方向相反', '指向平衡位置', '简谐运动']);
objOf('VIB_ENERGY', Q4K, ['动能与势能之和', '机械能守恒定律', '理想化的模型']);
objOf('AMP_ENERGY', Q4K, ['最大弹性势能', '振幅越大', '机械能越大']);
objOf('SIMPLE_PENDULUM', Q4K, ['细线的长度不可改变', '球的直径与线的长度相比也可以忽略', '理想化模型']);
objOf('PEND_RESTORING', Q4K, ['mgsinθ', 'sinθ ≈ θ', 'F ＝ -mg/l·x', '摆角很小']);
objOf('PEND_PERIOD', Q4K, ['摆长越长', '与摆球的质量无关', '与振幅无关']);
objOf('HUYGENS', Q4K, ['惠更斯', '二次方根成正比', '1629']);
objOf('MEASURE_G', Q4K, ['g ＝ 4π²l/T²', '测量重力加速度', '摆角较小']);
objOf('LENGTH_MEASURE', Q4K, ['摆线长度和小球半径之和', '球心与悬挂点', '游标卡尺']);
objOf('PERIOD_MEASURE', Q4K, ['停表', '多次全振动', '通过计算求出']);
objOf('GRAPH_DATA', Q4K, ['重力加速度', '平均值', '处理实验数据']);
objOf('ERROR_ANALYSIS', Q4K, ['哪种方法比较好', '原因', '重力加速度值']);
objOf('NATURAL', Q4K, ['弹簧振子与单摆', '没有外力干预', '固有频率', '仅由系统自身的性质决定']);
objOf('DAMPED', Q4K, ['振幅随时间逐渐减小', '摩擦力', '黏滞力', '阻尼振动']);
objOf('ENERGY_LOSS', Q4K, ['摩擦阻力', '机械能逐渐转化为内能', '辐射', '机械能减少']);
objOf('DRIVING', Q4K, ['周期性的外力', '驱动力', '补偿系统的能量损耗']);
objOf('FORCED', Q4K, ['受迫振动', '驱动力作用下的振动', '扬声器纸盆']);
objOf('FORCED_FREQ', Q4K, ['等于驱动力的频率', '与物体的固有频率无关', '达到稳定后']);
objOf('RESONANCE', Q4K, ['共振', '振幅达到最大', '固有频率']);
objOf('RESONANCE_CURVE', Q4K, ['振幅 A 与驱动力频率 f 之间的关系', 'f₀', '固有频率']);
objOf('RESONANCE_APP', Q4K, ['转速计', '钢片', '共振']);
objOf('RESONANCE_AVOID', Q4K, ['避免共振', '桥梁', '发动机']);
objOf('VIB_CONTROL', Q4K, ['调谐质量阻尼器', '塔科马', '弹簧、阻尼器和质量块']);
objOf('MUSIC_SCALE', Q4K, ['音阶', '大三和弦', '4:5:6', '10:12:15']);
objOf('SCI_CLOCK', Q4K, ['日晷', '水钟', '时间频率标准', '可持续运转']);

// 40 个对象的对象名与 ROUTES.name 一致
eq(Object.keys(M.OBJ_OF).length, 40, 'OBJ_OF 40 条');
for (const r of M.ROUTES) eq(M.OBJ_OF[r.key]['对象'], r.name, `OBJ_OF.${r.key} 对象名与 route 名一致`);

// CHAPTER_SUMMARY
eq(keysOf(M.CHAPTER_SUMMARY), '一条主线,三个判据,四个参数,两条公式,一个反直觉,现实两层', 'CHAPTER_SUMMARY 字段集');
has(M.CHAPTER_SUMMARY['一条主线'], '2.1', '主线含 2.1');
has(M.CHAPTER_SUMMARY['一条主线'], '2.6', '主线含 2.6');
has(M.CHAPTER_SUMMARY['一条主线'], '放回现实', '主线收在放回现实');
has(M.CHAPTER_SUMMARY['三个判据'], '正弦曲线', '判据含图像判据');
has(M.CHAPTER_SUMMARY['三个判据'], 'F ＝ -kx', '判据含受力判据');
has(M.CHAPTER_SUMMARY['三个判据'], 'f驱 ＝ f固', '判据含共振判据');
has(M.CHAPTER_SUMMARY['四个参数'], '振幅 A', '参数含振幅');
has(M.CHAPTER_SUMMARY['四个参数'], '初相 φ', '参数含初相');
has(M.CHAPTER_SUMMARY['四个参数'], 'ω ＝ 2π/T ＝ 2πf', '参数含圆频率关系');
has(M.CHAPTER_SUMMARY['两条公式'], '2π√(l/g)', '公式含单摆周期');
has(M.CHAPTER_SUMMARY['两条公式'], '与摆球质量、振幅都无关', '公式强调无关性');
has(M.CHAPTER_SUMMARY['一个反直觉'], '等于驱动力的频率', '反直觉含受迫频率');
has(M.CHAPTER_SUMMARY['一个反直觉'], '与固有频率无关', '反直觉含与固有频率无关');
has(M.CHAPTER_SUMMARY['现实两层'], '阻尼振动', '现实两层含阻尼');
has(M.CHAPTER_SUMMARY['现实两层'], '受迫振动', '现实两层含受迫');

// SCALE_TABLE
eq(keysOf(M.SCALE_TABLE), '表名,出处,唱名,频率比,频率,单位,和弦', 'SCALE_TABLE 字段集');
eq(M.SCALE_TABLE['唱名'].length, 8, '音阶表 8 个唱名');
eq(M.SCALE_TABLE['唱名'][0], 'do', '第一个唱名是 do');
has(M.SCALE_TABLE['唱名'][7], '高', '第八个唱名是高音 do');
eq(M.SCALE_TABLE['频率比'].length, 8, '频率比 8 项');
eq(M.SCALE_TABLE['频率比'][0], '1:1', 'do 的频率比为 1:1');
eq(M.SCALE_TABLE['频率比'][7], '2:1', '高音 do 的频率比为 2:1');
eq(M.SCALE_TABLE['频率'].length, 8, '频率 8 项');
eq(M.SCALE_TABLE['频率'][0], 264, '中音 do 264 Hz');
eq(M.SCALE_TABLE['频率'][7], 528, '高音 do 528 Hz');
eq(M.SCALE_TABLE['频率'][7], M.SCALE_TABLE['频率'][0] * 2, '高音 do 正好是中音 do 的 2 倍');
for (let i = 1; i < 8; i++) ok(M.SCALE_TABLE['频率'][i] > M.SCALE_TABLE['频率'][i - 1], `音阶频率递增 ${i}`);
eq(M.SCALE_TABLE['单位'], 'Hz', '音阶表单位 Hz');
has(M.SCALE_TABLE['出处'], '2.2', '音阶表出处 2.2');
has(M.SCALE_TABLE['表名'], 'C 调音阶', '音阶表表名');
eq(M.SCALE_TABLE['和弦'].length, 2, '两个和弦');
eq(keysOf(M.SCALE_TABLE['和弦'][0]), '名,组成,频率比,数值,听感', '和弦字段集');
eq(M.SCALE_TABLE['和弦'][0]['名'], '大三和弦', '第一个是大三和弦');
eq(M.SCALE_TABLE['和弦'][0]['频率比'], '4:5:6', '大三和弦比 4:5:6');
eq(M.SCALE_TABLE['和弦'][1]['名'], '小三和弦', '第二个是小三和弦');
eq(M.SCALE_TABLE['和弦'][1]['频率比'], '10:12:15', '小三和弦比 10:12:15');
has(M.SCALE_TABLE['和弦'][0]['听感'], '和谐', '大三和弦听感更和谐');
has(M.SCALE_TABLE['和弦'][0]['组成'], 'do', '大三和弦组成含 do');

// DATA_TABLE
eq(M.DATA_TABLE.length, 2, '两张数据表');
for (const t of M.DATA_TABLE) eq(keysOf(t), '表名,出处,列,行,数据,说明', `DATA_TABLE ${t['表名']} 字段集`);
has(M.DATA_TABLE[0]['表名'], '能量', '第一张是能量表');
eq(M.DATA_TABLE[0]['列'].join(','), '位置,Q,Q→O,O,O→P,P', '能量表列');
eq(M.DATA_TABLE[0]['行'].join(','), '位移的大小,速度的大小,动能,弹性势能,机械能', '能量表行');
eq(M.DATA_TABLE[0]['数据'], null, '能量表数据为 null（教材留空）');
has(M.DATA_TABLE[0]['出处'], '2.3', '能量表出处 2.3');
has(M.DATA_TABLE[0]['说明'], '不代填', '能量表说明强调不代填');
has(M.DATA_TABLE[1]['表名'], '音阶', '第二张是音阶表');
eq(M.DATA_TABLE[1]['列'].length, 9, '音阶表 9 列（含唱名表头）');
eq(M.DATA_TABLE[1]['行'].length, 2, '音阶表 2 行');
eq(M.DATA_TABLE[1]['数据'].length, 2, '音阶表数据 2 行');
eq(M.DATA_TABLE[1]['数据'][0].length, 8, '音阶表比值行 8 项');
eq(M.DATA_TABLE[1]['数据'][1].length, 8, '音阶表频率行 8 项');
eq(M.DATA_TABLE[1]['数据'][0][7], '2:1', '音阶表比值行末项 2:1');
eq(M.DATA_TABLE[1]['数据'][1][0], 264, '音阶表频率行首项 264');
eq(M.DATA_TABLE[1]['数据'][1][7], 528, '音阶表频率行末项 528');
has(M.DATA_TABLE[1]['说明'], '两倍', '音阶表说明提到两倍');

// DATA_TABLE_NOTE
eq(keysOf(M.DATA_TABLE_NOTE), '本册本章表数,有数值的表,填空表,要点,易错', 'DATA_TABLE_NOTE 字段集');
eq(M.DATA_TABLE_NOTE['本册本章表数'], 2, '本章表数 2');
eq(M.DATA_TABLE_NOTE['有数值的表'], 1, '有数值的表 1');
eq(M.DATA_TABLE_NOTE['填空表'], 1, '填空表 1');
eq(M.DATA_TABLE_NOTE['本册本章表数'], M.DATA_TABLE_NOTE['有数值的表'] + M.DATA_TABLE_NOTE['填空表'], '表数＝有值＋填空');
has(M.DATA_TABLE_NOTE['要点'], '不代填', '要点强调不代填');
has(M.DATA_TABLE_NOTE['要点'], '忠实原文', '要点提到忠实原文');
has(M.DATA_TABLE_NOTE['易错'], '机械能', '易错提到机械能一行');
has(M.DATA_TABLE_NOTE['易错'], '位移的大小', '易错提到位移的大小');
// 板块 3：40 个 route 函数的自命中 / 命中别人 / 未命中 / 空输入
const { pickRoute, NN } = await import('../lib/phys/route.mjs');

const reach = {};
for (const r of M.ROUTES) {
  const cands = r.terms.filter((t) => { const h = pickRoute(t, M.ROUTES); return h && h.key === r.key; });
  cands.sort((a, b) => NN(b).length - NN(a).length);
  reach[r.key] = cands[0];
}
for (const r of M.ROUTES) nonEmpty(reach[r.key], `${r.key} 至少有一个可达专用词`);

eq(M.mechVibOf(reach['MECH_VIB']), M.MECH_VIB, 'mechVibOf 自命中');
eq(M.springOscOf(reach['SPRING_OSC']), M.SPRING_OSC, 'springOscOf 自命中');
eq(M.equilibriumOf(reach['EQUILIBRIUM']), M.EQUILIBRIUM, 'equilibriumOf 自命中');
eq(M.displacementVOf(reach['DISPLACEMENT_V']), M.DISPLACEMENT_V, 'displacementVOf 自命中');
eq(M.xtGraphOf(reach['XT_GRAPH']), M.XT_GRAPH, 'xtGraphOf 自命中');
eq(M.simpleHarmonicOf(reach['SIMPLE_HARMONIC']), M.SIMPLE_HARMONIC, 'simpleHarmonicOf 自命中');
eq(M.amplitudeOf(reach['AMPLITUDE']), M.AMPLITUDE, 'amplitudeOf 自命中');
eq(M.fullVibOf(reach['FULL_VIB']), M.FULL_VIB, 'fullVibOf 自命中');
eq(M.periodVOf(reach['PERIOD_V']), M.PERIOD_V, 'periodVOf 自命中');
eq(M.frequencyOf(reach['FREQUENCY']), M.FREQUENCY, 'frequencyOf 自命中');
eq(M.omegaOf(reach['OMEGA']), M.OMEGA, 'omegaOf 自命中');
eq(M.phaseOf(reach['PHASE']), M.PHASE, 'phaseOf 自命中');
eq(M.phaseDiffOf(reach['PHASE_DIFF']), M.PHASE_DIFF, 'phaseDiffOf 自命中');
eq(M.expressionOf(reach['EXPRESSION']), M.EXPRESSION, 'expressionOf 自命中');
eq(M.restoringOf(reach['RESTORING']), M.RESTORING, 'restoringOf 自命中');
eq(M.fEqKxOf(reach['F_EQ_KX']), M.F_EQ_KX, 'fEqKxOf 自命中');
eq(M.vibEnergyOf(reach['VIB_ENERGY']), M.VIB_ENERGY, 'vibEnergyOf 自命中');
eq(M.ampEnergyOf(reach['AMP_ENERGY']), M.AMP_ENERGY, 'ampEnergyOf 自命中');
eq(M.simplePendulumOf(reach['SIMPLE_PENDULUM']), M.SIMPLE_PENDULUM, 'simplePendulumOf 自命中');
eq(M.pendRestoringOf(reach['PEND_RESTORING']), M.PEND_RESTORING, 'pendRestoringOf 自命中');
eq(M.pendPeriodOf(reach['PEND_PERIOD']), M.PEND_PERIOD, 'pendPeriodOf 自命中');
eq(M.huygensOf(reach['HUYGENS']), M.HUYGENS, 'huygensOf 自命中');
eq(M.measureGOf(reach['MEASURE_G']), M.MEASURE_G, 'measureGOf 自命中');
eq(M.lengthMeasureOf(reach['LENGTH_MEASURE']), M.LENGTH_MEASURE, 'lengthMeasureOf 自命中');
eq(M.periodMeasureOf(reach['PERIOD_MEASURE']), M.PERIOD_MEASURE, 'periodMeasureOf 自命中');
eq(M.graphDataOf(reach['GRAPH_DATA']), M.GRAPH_DATA, 'graphDataOf 自命中');
eq(M.errorAnalysisOf(reach['ERROR_ANALYSIS']), M.ERROR_ANALYSIS, 'errorAnalysisOf 自命中');
eq(M.naturalOf(reach['NATURAL']), M.NATURAL, 'naturalOf 自命中');
eq(M.dampedOf(reach['DAMPED']), M.DAMPED, 'dampedOf 自命中');
eq(M.energyLossOf(reach['ENERGY_LOSS']), M.ENERGY_LOSS, 'energyLossOf 自命中');
eq(M.drivingOf(reach['DRIVING']), M.DRIVING, 'drivingOf 自命中');
eq(M.forcedOf(reach['FORCED']), M.FORCED, 'forcedOf 自命中');
eq(M.forcedFreqOf(reach['FORCED_FREQ']), M.FORCED_FREQ, 'forcedFreqOf 自命中');
eq(M.resonanceOf(reach['RESONANCE']), M.RESONANCE, 'resonanceOf 自命中');
eq(M.resonanceCurveOf(reach['RESONANCE_CURVE']), M.RESONANCE_CURVE, 'resonanceCurveOf 自命中');
eq(M.resonanceAppOf(reach['RESONANCE_APP']), M.RESONANCE_APP, 'resonanceAppOf 自命中');
eq(M.resonanceAvoidOf(reach['RESONANCE_AVOID']), M.RESONANCE_AVOID, 'resonanceAvoidOf 自命中');
eq(M.vibControlOf(reach['VIB_CONTROL']), M.VIB_CONTROL, 'vibControlOf 自命中');
eq(M.musicScaleOf(reach['MUSIC_SCALE']), M.MUSIC_SCALE, 'musicScaleOf 自命中');
eq(M.sciClockOf(reach['SCI_CLOCK']), M.SCI_CLOCK, 'sciClockOf 自命中');

// 最长专用词优先：术语包含关系自动消歧
eq(M.naturalOf('固有周期'), M.NATURAL, '固有周期命中 NATURAL 而非 PERIOD_V');
eq(M.naturalOf('固有频率'), M.NATURAL, '固有频率命中 NATURAL 而非 FREQUENCY');
eq(M.pendRestoringOf('单摆的回复力'), M.PEND_RESTORING, '单摆的回复力命中 PEND_RESTORING 而非 RESTORING');
eq(M.forcedFreqOf('受迫振动的频率'), M.FORCED_FREQ, '受迫振动的频率命中 FORCED_FREQ 而非 FREQUENCY');
eq(M.ampEnergyOf('振幅越大'), M.AMP_ENERGY, '振幅越大命中 AMP_ENERGY 而非 AMPLITUDE');
eq(M.resonanceCurveOf('共振曲线'), M.RESONANCE_CURVE, '共振曲线命中 RESONANCE_CURVE 而非 RESONANCE');
eq(M.pendPeriodOf('单摆的周期'), M.PEND_PERIOD, '单摆的周期命中 PEND_PERIOD 而非 PERIOD_V');
eq(M.vibEnergyOf('简谐运动的能量'), M.VIB_ENERGY, '简谐运动的能量命中 VIB_ENERGY 而非 SIMPLE_HARMONIC');
eq(M.lengthMeasureOf('摆长的测量'), M.LENGTH_MEASURE, '摆长的测量命中 LENGTH_MEASURE 而非 PEND_PERIOD');
eq(M.periodMeasureOf('周期的测量'), M.PERIOD_MEASURE, '周期的测量命中 PERIOD_MEASURE 而非 PERIOD_V');

// 命中别人：说明必须写「问的是」
const crossCases = [
  ['amplitudeOf', '振幅与机械能的关系', '问的是'],
  ['frequencyOf', '受迫振动的频率是多少', '问的是'],
  ['restoringOf', '单摆的回复力怎么算', '问的是'],
  ['periodVOf', '单摆的周期公式', '问的是'],
  ['resonanceOf', '共振曲线怎么读', '问的是'],
  ['simpleHarmonicOf', '简谐运动的能量守恒', '问的是'],
  ['forcedOf', '受迫振动的频率', '问的是'],
  ['pendPeriodOf', '固有周期是什么', '问的是'],
];
for (const [fn, q, sub] of crossCases) {
  const o = M[fn](q);
  ok(o && typeof o === 'object' && typeof o['说明'] === 'string', `${fn}(${q}) 返回 EMPTY`);
  has(o['说明'], sub, `${fn}(${q}) 说明`);
  eq(o['依据'], null, `${fn}(${q}) 依据为 null`);
}
eq(M.amplitudeOf('振幅与机械能的关系')['说明'].includes('振幅与机械能'), true, 'amplitudeOf 跨对象说明点名对方');
eq(M.frequencyOf('受迫振动的频率是多少')['说明'].includes('受迫振动的频率'), true, 'frequencyOf 跨对象说明点名对方');

// 未命中：说明必须写「没有命中」
const MISS = '光合作用的暗反应发生在细胞的哪个部位';
for (const fn of ['mechVibOf', 'springOscOf', 'simpleHarmonicOf', 'naturalOf', 'resonanceOf', 'sciClockOf']) {
  const o = M[fn](MISS);
  has(o['说明'], '没有命中', `${fn}(MISS) 说明含「没有命中」`);
  eq(o['说明'].includes('问的是'), false, `${fn}(MISS) 说明不含「问的是」`);
}
has(M.mechVibOf(MISS)['说明'], '机械振动', 'mechVibOf 未命中说明点出本对象名');

// 空输入：一律 null
fnNull('mechVibOf'); fnNull('springOscOf'); fnNull('equilibriumOf'); fnNull('displacementVOf');
fnNull('xtGraphOf'); fnNull('simpleHarmonicOf'); fnNull('amplitudeOf'); fnNull('fullVibOf');
fnNull('periodVOf'); fnNull('frequencyOf'); fnNull('omegaOf'); fnNull('phaseOf');
fnNull('phaseDiffOf'); fnNull('expressionOf'); fnNull('restoringOf'); fnNull('fEqKxOf');
fnNull('vibEnergyOf'); fnNull('ampEnergyOf'); fnNull('simplePendulumOf'); fnNull('pendRestoringOf');
fnNull('pendPeriodOf'); fnNull('huygensOf'); fnNull('measureGOf'); fnNull('lengthMeasureOf');
fnNull('periodMeasureOf'); fnNull('graphDataOf'); fnNull('errorAnalysisOf'); fnNull('naturalOf');
fnNull('dampedOf'); fnNull('energyLossOf'); fnNull('drivingOf'); fnNull('forcedOf');
fnNull('forcedFreqOf'); fnNull('resonanceOf'); fnNull('resonanceCurveOf'); fnNull('resonanceAppOf');
fnNull('resonanceAvoidOf'); fnNull('vibControlOf'); fnNull('musicScaleOf'); fnNull('sciClockOf');

// res 正则分支
eq(M.xtGraphOf('画 x-t 图像'), M.XT_GRAPH, 'xtGraphOf 正则命中 x-t 图像');
eq(M.pendRestoringOf('F=mg sinθ'), M.PEND_RESTORING, 'pendRestoringOf 正则命中 mg sinθ');
eq(M.pendPeriodOf('T=2π√(l/g)'), M.PEND_PERIOD, 'pendPeriodOf 正则命中周期公式');

// HINT 与 OBJ_OF 覆盖
eq(Object.keys(M.HINT).length, 40, 'HINT 40 条');
eq(Object.keys(M.OBJ_OF).length, 40, 'OBJ_OF 40 条');
for (const r of M.ROUTES) {
  nonEmpty(M.HINT[r.key], `HINT.${r.key} 非空`);
  ok(M.OBJ_OF[r.key], `OBJ_OF.${r.key} 存在`);
  ok(M.ROUTES.filter((x) => x.key === r.key).length === 1, `ROUTES ${r.key} 唯一`);
  nonEmpty(r.name, `ROUTES ${r.key}.name`);
  arr(r.terms, `ROUTES ${r.key}.terms`);
  ok(r.terms.every((t) => typeof t === 'string' && t.length > 0), `ROUTES ${r.key}.terms 全非空`);
}
eq(M.ROUTES.length, 40, 'ROUTES 40 条');
// 板块 4：8 组 35 题
checkEx(M.EXERCISES_21, 'EXERCISES_21', 2);
checkEx(M.EXERCISES_22, 'EXERCISES_22', 5);
checkEx(M.EXERCISES_23, 'EXERCISES_23', 4);
checkEx(M.EXERCISES_24, 'EXERCISES_24', 4);
checkEx(M.EXERCISES_25, 'EXERCISES_25', 2);
checkEx(M.EXERCISES_26, 'EXERCISES_26', 5);
checkEx(M.EXERCISES_REVIEW_A, 'EXERCISES_REVIEW_A', 7);
checkEx(M.EXERCISES_REVIEW_B, 'EXERCISES_REVIEW_B', 6);
eq(2 + 5 + 4 + 4 + 2 + 5 + 7 + 6, 35, '35 题合计');
eq(M.UNIT_SKELETON['习题总数'], 35, '骨架题数与实际一致');

// 题干关键片段
has(M.EXERCISES_21[0]['question'], '拖动白纸', '2.1-1 含拖动白纸');
has(M.EXERCISES_21[0]['question'], '5×10⁻²', '2.1-1 含纸速');
has(M.EXERCISES_21[1]['question'], '图 2.1-6', '2.1-2 含图号');
has(M.EXERCISES_21[1]['question'], '前 2 s 内运动的路程', '2.1-2 问路程');
has(M.EXERCISES_21[1]['answer'], '20 cm', '2.1-2 答案 20 cm');

has(M.EXERCISES_22[0]['question'], '第一次经过 M 点', '2.2-1 含 M 点');
has(M.EXERCISES_22[0]['answer'], '16 s', '2.2-1 答案含 16 s');
has(M.EXERCISES_22[0]['answer'], '16/3', '2.2-1 答案含 16/3 s');
has(M.EXERCISES_22[1]['question'], '3asin(8πbt', '2.2-2 含表达式');
has(M.EXERCISES_22[1]['answer'], '1:3', '2.2-2 振幅比 1:3');
has(M.EXERCISES_22[1]['answer'], '4b', '2.2-2 频率 4b Hz');
has(M.EXERCISES_22[2]['question'], '图 2.2-8', '2.2-3 含图号');
has(M.EXERCISES_22[2]['answer'], 'π/2', '2.2-3 相位差 π/2');
has(M.EXERCISES_22[3]['question'], '乙的相位比甲落后 π/4', '2.2-4 含落后 π/4');
has(M.EXERCISES_22[3]['answer'], 'x甲', '2.2-4 答案给甲的表达式');
has(M.EXERCISES_22[3]['answer'], '0.5πt', '2.2-4 答案含 0.5πt');
has(M.EXERCISES_22[4]['question'], '图 2.2-9', '2.2-5 含图号');
has(M.EXERCISES_22[4]['answer'], '-0.5sin(5πt)', '2.2-5 甲表达式');
has(M.EXERCISES_22[4]['answer'], '0.2cos(2.5πt)', '2.2-5 乙表达式');

has(M.EXERCISES_23[0]['question'], '倾角为 θ 的光滑斜面', '2.3-1 含斜面');
has(M.EXERCISES_23[0]['answer'], '-kx', '2.3-1 答案用 F=-kx');
has(M.EXERCISES_23[1]['question'], '木筷', '2.3-2 含木筷');
has(M.EXERCISES_23[1]['question'], '光滑圆弧面', '2.3-2 含圆弧面');
has(M.EXERCISES_23[1]['answer'], 'ρgS', '2.3-2 木筷 k=ρgS');
has(M.EXERCISES_23[1]['answer'], 'mg/R', '2.3-2 圆弧 k=mg/R');
has(M.EXERCISES_23[2]['question'], '2 m/s²', '2.3-3 含加速度 2');
has(M.EXERCISES_23[2]['answer'], '4 cm', '2.3-3 距 A 4 cm');
has(M.EXERCISES_23[2]['answer'], '6 cm', '2.3-3 距 B 6 cm');
has(M.EXERCISES_23[3]['question'], '图 2.3-5', '2.3-4 含图号');
has(M.EXERCISES_23[3]['answer'], '0.4', '2.3-4 答案含 0.4 s');
has(M.EXERCISES_23[3]['answer'], '1.4', '2.3-4 速度答案含 1.4 s');

has(M.EXERCISES_24[0]['question'], '自由落体加速度变为原来的 1/2', '2.4-1 含 g 变 1/2');
has(M.EXERCISES_24[0]['answer'], '√2', '2.4-1 答案 √2T');
has(M.EXERCISES_24[1]['question'], '秒摆', '2.4-2 含秒摆');
has(M.EXERCISES_24[1]['question'], '1.6 m/s²', '2.4-2 含月球 g');
has(M.EXERCISES_24[1]['answer'], '0.99', '2.4-2 摆长约 0.99 m');
has(M.EXERCISES_24[1]['answer'], '50', '2.4-2 答案含 50 次');
has(M.EXERCISES_24[2]['question'], '图 2.4-7', '2.4-3 含图号');
has(M.EXERCISES_24[2]['answer'], '1 : 4', '2.4-3 摆长比 1:4');
has(M.EXERCISES_24[3]['question'], '图 2.4-8', '2.4-4 含图号');
has(M.EXERCISES_24[3]['answer'], '2.3', '2.4-4 最大偏角 2.3°');

has(M.EXERCISES_25[0]['question'], '摆线要选择细些的', '2.5-1 含 A 选项');
has(M.EXERCISES_25[0]['question'], 't/50', '2.5-1 含 E 选项');
has(M.EXERCISES_25[0]['answer'], 'A', '2.5-1 答案含 A');
has(M.EXERCISES_25[0]['answer'], 'C', '2.5-1 答案含 C');
has(M.EXERCISES_25[1]['question'], '图 2.5-4', '2.5-2 含图号');
has(M.EXERCISES_25[1]['question'], '0.5', '2.5-2 含 a 列首值');
has(M.EXERCISES_25[1]['question'], '2.45', '2.5-2 含 b 列末值');
has(M.EXERCISES_25[1]['answer'], '4', '2.5-2 常数 4');
has(M.EXERCISES_25[1]['answer'], 'Q²/P', '2.5-2 单位 Q²/P');

has(M.EXERCISES_26[0]['question'], 'T 形支架', '2.6-1 含 T 形支架');
has(M.EXERCISES_26[0]['question'], '4 s 的周期', '2.6-1 含圆盘周期 4 s');
has(M.EXERCISES_26[0]['answer'], '0.25', '2.6-1 答案 0.25 Hz');
has(M.EXERCISES_26[1]['question'], '图 2.6-7', '2.6-2 含图号');
has(M.EXERCISES_26[1]['answer'], 'C 发生共振', '2.6-2 答案提 C 共振');
has(M.EXERCISES_26[2]['question'], '1.5 s', '2.6-3 含固有周期 1.5 s');
has(M.EXERCISES_26[2]['question'], '8 m', '2.6-3 含凸起间隔 8 m');
has(M.EXERCISES_26[2]['answer'], '5.3', '2.6-3 答案 5.3 m/s');
has(M.EXERCISES_26[3]['question'], '图 2.6-8', '2.6-4 含图号');
has(M.EXERCISES_26[3]['answer'], '2.8', '2.6-4 摆长约 2.8 m');
has(M.EXERCISES_26[4]['question'], '图 2.6-9', '2.6-5 含图号');
has(M.EXERCISES_26[4]['answer'], '势能', '2.6-5 答案比势能');

has(M.EXERCISES_REVIEW_A[0]['question'], '通过平衡位置时', 'A1 含通过平衡位置');
has(M.EXERCISES_REVIEW_A[0]['answer'], '速度', 'A1 答案含速度');
has(M.EXERCISES_REVIEW_A[1]['question'], '10 次全振动', 'A2 含 10 次全振动');
has(M.EXERCISES_REVIEW_A[1]['question'], '80 cm', 'A2 含路程 80 cm');
has(M.EXERCISES_REVIEW_A[1]['answer'], '0.2', 'A2 周期 0.2 s');
has(M.EXERCISES_REVIEW_A[1]['answer'], '5 Hz', 'A2 频率 5 Hz');
has(M.EXERCISES_REVIEW_A[1]['answer'], '2 cm', 'A2 振幅 2 cm');
has(M.EXERCISES_REVIEW_A[2]['question'], '图 2-1', 'A3 含图号');
has(M.EXERCISES_REVIEW_A[3]['question'], '摆钟走得慢了', 'A4 含摆钟走慢');
has(M.EXERCISES_REVIEW_A[3]['answer'], '调短', 'A4 答案把摆长调短');
has(M.EXERCISES_REVIEW_A[4]['question'], '半径为 R 的光滑球面', 'A5 含球面半径 R');
has(M.EXERCISES_REVIEW_A[4]['answer'], 'mg/R', 'A5 答案含 mg/R');
has(M.EXERCISES_REVIEW_A[5]['question'], '自由下落', 'A6 含自由下落');
has(M.EXERCISES_REVIEW_A[5]['answer'], '自由下落', 'A6 答案判自由下落先到');
has(M.EXERCISES_REVIEW_A[6]['question'], '图 2-3', 'A7 含图号');
has(M.EXERCISES_REVIEW_A[6]['answer'], '1.25', 'A7 频率 1.25 Hz');
has(M.EXERCISES_REVIEW_A[6]['answer'], 'G', 'A7 答案提 G 点');

has(M.EXERCISES_REVIEW_B[0]['question'], '0.2 kg', 'B1 含质量');
has(M.EXERCISES_REVIEW_B[0]['question'], '1.5 cm', 'B1 含高度 1.5 cm');
has(M.EXERCISES_REVIEW_B[0]['question'], '200 s', 'B1 含 200 s');
has(M.EXERCISES_REVIEW_B[1]['question'], 'R₁', 'B2 含 R₁');
has(M.EXERCISES_REVIEW_B[1]['answer'], 'R₁/R₂', 'B2 答案含 R₁/R₂');
has(M.EXERCISES_REVIEW_B[2]['question'], 'l-T² 图像', 'B3 含 l-T² 图像');
has(M.EXERCISES_REVIEW_B[2]['question'], '图 2-4', 'B3 含图号');
has(M.EXERCISES_REVIEW_B[2]['answer'], '4π²', 'B3 答案含 4π²');
has(M.EXERCISES_REVIEW_B[3]['question'], '图 2-5', 'B4 含图号');
has(M.EXERCISES_REVIEW_B[3]['answer'], '5sin(0.5πt)', 'B4 答案表达式');
has(M.EXERCISES_REVIEW_B[3]['answer'], '500', 'B4 路程 500 cm');
has(M.EXERCISES_REVIEW_B[4]['question'], '图 2-6', 'B5 含图号');
has(M.EXERCISES_REVIEW_B[4]['question'], '力传感器', 'B5 含力传感器');
has(M.EXERCISES_REVIEW_B[4]['answer'], '1.6', 'B5 摆长 1.6 m');
has(M.EXERCISES_REVIEW_B[4]['answer'], '0.05', 'B5 质量 0.05 kg');
has(M.EXERCISES_REVIEW_B[5]['question'], '共振筛', 'B6 含共振筛');
has(M.EXERCISES_REVIEW_B[5]['question'], '54 r/min', 'B6 含转速');
has(M.EXERCISES_REVIEW_B[5]['answer'], '0.9', 'B6 驱动力频率 0.9 Hz');

// exerciseOf：编号写法
eq(M.exerciseOf('2.1-1'), M.EXERCISES_21[0], 'exerciseOf(2.1-1)');
eq(M.exerciseOf('2.1-2'), M.EXERCISES_21[1], 'exerciseOf(2.1-2)');
eq(M.exerciseOf('2.2-5'), M.EXERCISES_22[4], 'exerciseOf(2.2-5)');
eq(M.exerciseOf('2.3-1'), M.EXERCISES_23[0], 'exerciseOf(2.3-1)');
eq(M.exerciseOf('2.4-4'), M.EXERCISES_24[3], 'exerciseOf(2.4-4)');
eq(M.exerciseOf('2.5-2'), M.EXERCISES_25[1], 'exerciseOf(2.5-2)');
eq(M.exerciseOf('2.6-5'), M.EXERCISES_26[4], 'exerciseOf(2.6-5)');
eq(M.exerciseOf('A-1'), M.EXERCISES_REVIEW_A[0], 'exerciseOf(A-1)');
eq(M.exerciseOf('A-7'), M.EXERCISES_REVIEW_A[6], 'exerciseOf(A-7)');
eq(M.exerciseOf('B-1'), M.EXERCISES_REVIEW_B[0], 'exerciseOf(B-1)');
eq(M.exerciseOf('B-6'), M.EXERCISES_REVIEW_B[5], 'exerciseOf(B-6)');
// 带「组」的写法
eq(M.exerciseOf('A组1'), M.EXERCISES_REVIEW_A[0], 'exerciseOf(A组1)');
eq(M.exerciseOf('B组6'), M.EXERCISES_REVIEW_B[5], 'exerciseOf(B组6)');
eq(M.exerciseOf('2.3组-1'), M.EXERCISES_23[0], 'exerciseOf(2.3组-1)');
eq(M.exerciseOf('a1'), M.EXERCISES_REVIEW_A[0], 'exerciseOf 小写 a1');
eq(M.exerciseOf('b-6'), M.EXERCISES_REVIEW_B[5], 'exerciseOf 小写 b-6');
// 空格与全角破折号归一化
eq(M.exerciseOf(' 2.3 - 1 '), M.EXERCISES_23[0], 'exerciseOf 带空格');
eq(M.exerciseOf('2.3－1'), M.EXERCISES_23[0], 'exerciseOf 全角减号');
// 题干精确匹配
eq(M.exerciseOf(M.EXERCISES_23[0]['question']), M.EXERCISES_23[0], 'exerciseOf(2.3-1 完整题干)');
eq(M.exerciseOf(M.EXERCISES_REVIEW_B[4]['question']), M.EXERCISES_REVIEW_B[4], 'exerciseOf(B5 完整题干)');
// 题干包含
has(M.exerciseOf('把图 2.3-2 中倾角为 θ 的光滑斜面上的小球沿斜面拉下一段距离，然后松开。假设空气阻力可忽略不计，试证明小球的运动是简谐运动。')['question'], '光滑斜面', 'exerciseOf 完整题干命中');
// 空输入
for (const q of ['', '   ', null, undefined]) eq(M.exerciseOf(q), null, `exerciseOf(${JSON.stringify(q)}) 为 null`);
// 越界与无此节
const bad1 = M.exerciseOf('2.3-9');
ok(bad1 && typeof bad1['说明'] === 'string', 'exerciseOf(2.3-9) 返回 EMPTY');
has(bad1['说明'], '超出范围', 'exerciseOf 越界说明');
const bad2 = M.exerciseOf('2.9-1');
ok(bad2 && typeof bad2['说明'] === 'string', 'exerciseOf(2.9-1) 返回 EMPTY');
has(bad2['说明'], '没有第', 'exerciseOf 无此节说明');
const bad3 = M.exerciseOf('随便问点什么');
ok(bad3 && typeof bad3['说明'] === 'string', 'exerciseOf(无关) 返回 EMPTY');
has(bad3['说明'], '2.3-1', 'exerciseOf 无关说明给出写法示例');
eq(bad1['question'], null, 'exerciseOf 越界 EMPTY 题干为 null');
// 板块 5：TERM_LIST 28 条 + termOf
eq(M.TERM_LIST.length, 28, 'TERM_LIST 28 条');
for (let i = 0; i < M.TERM_LIST.length; i++) {
  const t = M.TERM_LIST[i];
  eq(keysOf(t), TK, `TERM_LIST[${i}] 字段集`);
  for (const f of ['术语', '定义', '要点', '注意']) nonEmpty(t[f], `TERM_LIST[${i}].${f}`);
}
const TERMS = M.TERM_LIST.map((t) => t['术语']);
eq(new Set(TERMS).size, TERMS.length, '术语不重复');
eq(TERMS.slice(0, 5).join(','), '调谐质量阻尼器,位移—时间图像,机械振动,弹簧振子,平衡位置', '前五条术语');
eq(TERMS[TERMS.length - 1], '共振筛', '最后一条术语');

// 一级：术语精确
for (const name of TERMS) {
  const t = M.termOf(name);
  ok(t && t['术语'] === name, `termOf(${name}) 精确自命中`);
}
eq(M.termOf('调谐质量阻尼器')['定义'].length > 10, true, 'termOf 返回带定义');
has(M.termOf('机械振动')['定义'], '往复运动', '机械振动定义含往复运动');
has(M.termOf('弹簧振子')['定义'], '小球和弹簧组成的系统', '弹簧振子定义含系统');
has(M.termOf('简谐运动')['定义'], '正弦', '简谐运动定义含正弦');
has(M.termOf('振幅')['定义'], '最大距离', '振幅定义含最大距离');
has(M.termOf('全振动')['定义'], '完整的振动过程', '全振动定义含完整振动过程');
has(M.termOf('圆频率')['定义'], '2π', '圆频率定义含 2π');
has(M.termOf('相位')['定义'], 'ωt', '相位定义含 ωt');
has(M.termOf('回复力')['定义'], '平衡位置', '回复力定义含平衡位置');
has(M.termOf('单摆')['定义'], '理想化模型', '单摆定义含理想化模型');
has(M.termOf('固有频率')['定义'], '只由摆长与重力加速度决定', '固有频率定义含决定因素');
has(M.termOf('阻尼振动')['定义'], '逐渐减小', '阻尼振动定义含逐渐减小');
has(M.termOf('受迫振动')['定义'], '驱动力', '受迫振动定义含驱动力');
has(M.termOf('共振')['定义'], '最大', '共振定义含最大');
has(M.termOf('秒摆')['定义'], '2 s', '秒摆定义含 2 s');
has(M.termOf('惠更斯')['定义'], '1629', '惠更斯定义含生卒年');
has(M.termOf('共振筛')['定义'], '偏心轮', '共振筛定义含偏心轮');

// 二级：查询包含术语
has(M.termOf('什么是机械振动的定义')['术语'], '机械振动', 'termOf 二级查询包含');
has(M.termOf('简谐运动到底怎么判断')['术语'], '简谐运动', 'termOf 二级简谐运动');
has(M.termOf('调谐质量阻尼器怎么减振')['术语'], '调谐质量阻尼器', 'termOf 二级长术语优先');
has(M.termOf('相位差怎么算')['术语'], '相位差', 'termOf 相位差先于相位');
has(M.termOf('初相位是什么')['术语'], '初相位', 'termOf 初相位先于初相');
has(M.termOf('固有频率和固有振动的关系')['术语'], '固有振动', 'termOf 固有振动优先（更长）');
has(M.termOf('共振曲线的峰在哪')['术语'], '共振曲线', 'termOf 共振曲线先于共振');
has(M.termOf('振动图像怎么画')['术语'], '振动图像', 'termOf 振动图像');

// 三级：术语包含查询
has(M.termOf('阻尼')['术语'], '阻尼', 'termOf 三级：阻尼命中含阻尼的术语');
has(M.termOf('受迫')['术语'], '受迫振动', 'termOf 三级：受迫→受迫振动');
has(M.termOf('位移—时间')['术语'], '位移—时间图像', 'termOf 三级：位移—时间→位移—时间图像');

// 空输入与未命中
for (const q of ['', '   ', null, undefined]) eq(M.termOf(q), null, `termOf(${JSON.stringify(q)}) 为 null`);
eq(M.termOf('光合作用的暗反应发生在细胞的哪个部位'), null, 'termOf 未命中返回 null');
eq(M.termOf('量子纠缠'), null, 'termOf 无关返回 null');
// 板块 6：NUM_LIST 35 条 + numberOf
eq(M.NUM_LIST.length, 35, 'NUM_LIST 35 条');
for (let i = 0; i < M.NUM_LIST.length; i++) {
  const n = M.NUM_LIST[i];
  eq(keysOf(n), NK, `NUM_LIST[${i}] 字段集`);
  for (const f of ['对象', '数值', '含义', '注意']) nonEmpty(n[f], `NUM_LIST[${i}].${f}`);
  ok(!/^[0-9]/.test(n['对象']), `NUM_LIST[${i}] 对象名不以数值开头`);
}
const NOBJ = M.NUM_LIST.map((n) => n['对象']);
eq(new Set(NOBJ).size, NOBJ.length, '对象名不重复');

// 一级：对象精确
for (const name of NOBJ) {
  const n = M.numberOf(name);
  ok(n && n['对象'] === name, `numberOf(${name}) 精确自命中`);
}
eq(M.numberOf('秒摆的周期')['数值'], '2 s', '秒摆周期 2 s');
eq(M.numberOf('秒摆的摆长')['数值'], '约 1 m（0.99 m）', '秒摆摆长约 1 m');
eq(M.numberOf('标准重力加速度')['数值'], '9.8 m/s²', '标准 g');
eq(M.numberOf('月球表面重力加速度')['数值'], '1.6 m/s²', '月球 g');
eq(M.numberOf('共振筛偏心轮转速')['数值'], '54 r/min', '共振筛转速');
eq(M.numberOf('塔科马桥的跨度')['数值'], '850 m', '塔科马跨度');
eq(M.numberOf('音阶中音 do 的频率')['数值'], '264 Hz', '中音 do');
eq(M.numberOf('音阶高音 do 的频率')['数值'], '528 Hz', '高音 do');
eq(M.numberOf('大三和弦的频率比')['数值'], '4:5:6', '大三和弦比');
eq(M.numberOf('小三和弦的频率比')['数值'], '10:12:15', '小三和弦比');
has(M.numberOf('b² 与 a 的比值')['数值'], '4', 'b²/a 常数 4');
has(M.numberOf('b² 与 a 的比值')['数值'], 'Q²/P', 'b²/a 单位 Q²/P');
eq(M.numberOf('一次全振动的路程')['数值'], '4A', '一次全振动路程 4A');
eq(M.numberOf('弹簧振子的运动范围与振幅的关系')['数值'], '2A', '运动范围 2A');
eq(M.numberOf('共振的条件')['数值'], 'f驱 ＝ f固', '共振条件');
eq(M.numberOf('频闪仪闪光间隔')['数值'], '0.05 s', '频闪 0.05 s');
eq(M.numberOf('数码相机拍摄间隔')['数值'], '0.04 s', '数码相机 0.04 s');
eq(M.numberOf('惠更斯的生卒年')['数值'], '1629—1695', '惠更斯生卒年');
has(M.numberOf('冷原子喷泉钟的精度')['数值'], '3 亿年', '喷泉钟精度');

// 二级：对象包含查询
eq(M.numberOf('秒摆的周期是')['对象'], '秒摆的周期', 'numberOf 二级：秒摆的周期是');
eq(M.numberOf('标准重力加速度是多少')['对象'], '标准重力加速度', 'numberOf 二级：标准重力加速度是多少');
eq(M.numberOf('一次全振动的路程是多长')['对象'], '一次全振动的路程', 'numberOf 二级：一次全振动的路程是多长');

// 三级：数值精确
eq(M.numberOf('0.05 s')['对象'], '频闪仪闪光间隔', 'numberOf 三级：0.05 s');
eq(M.numberOf('850 m')['对象'], '塔科马桥的跨度', 'numberOf 三级：850 m');
eq(M.numberOf('54 r/min')['对象'], '共振筛偏心轮转速', 'numberOf 三级：54 r/min');
eq(M.numberOf('4:5:6')['对象'], '大三和弦的频率比', 'numberOf 三级：4:5:6');
eq(M.numberOf('1.6 m/s²')['对象'], '月球表面重力加速度', 'numberOf 三级：1.6 m/s²');

// 四级：查询包含对象
eq(M.numberOf('我想知道标准重力加速度的数值')['对象'], '标准重力加速度', 'numberOf 四级：查询包含对象');
eq(M.numberOf('请告诉我塔科马桥的跨度到底多少')['对象'], '塔科马桥的跨度', 'numberOf 四级：塔科马跨度');

// 空输入与未命中
for (const q of ['', '   ', null, undefined]) eq(M.numberOf(q), null, `numberOf(${JSON.stringify(q)}) 为 null`);
eq(M.numberOf('光合作用的暗反应发生在细胞的哪个部位'), null, 'numberOf 未命中返回 null');
// 板块 7：TRAPS 62 条 + trapOf
eq(M.TRAPS_VIB.length, 19, 'TRAPS_VIB 19 条');
eq(M.TRAPS_RESTORING.length, 23, 'TRAPS_RESTORING 23 条');
eq(M.TRAPS_FORCED.length, 20, 'TRAPS_FORCED 20 条');
eq(M.TRAPS_VIB.length + M.TRAPS_RESTORING.length + M.TRAPS_FORCED.length, 62, '三组合计 62');
eq(M.TRAPS.length, 62, 'TRAPS 合并 62 条');
eq(ALL_TRAPS.length, 62, 'ALL_TRAPS 展开 62 条');
for (let i = 0; i < M.TRAPS.length; i++) eq(M.TRAPS[i], ALL_TRAPS[i], `TRAPS[${i}] 与展开一致`);

for (let i = 0; i < M.TRAPS.length; i++) {
  const t = M.TRAPS[i];
  eq(keysOf(t), TPK, `TRAPS[${i}] 字段集`);
  nonEmpty(t['q'], `TRAPS[${i}].q`);
  ok(t['a'] === '对' || t['a'] === '错', `TRAPS[${i}].a 为对或错（实际 ${t['a']}）`);
  eq(t['ok'], t['a'] === '对', `TRAPS[${i}].ok 与 a 一致`);
  nonEmpty(t['why'], `TRAPS[${i}].why`);
}
const TRAPQ = M.TRAPS.map((t) => t['q']);
eq(new Set(TRAPQ).size, TRAPQ.length, '陷阱题干不重复');
const nT = M.TRAPS.filter((t) => t['a'] === '对').length;
const nF = M.TRAPS.filter((t) => t['a'] === '错').length;
eq(nT + nF, 62, '对错合计 62');
ok(nT > 0 && nF > 0, '对错两类都有');
ok(nF > nT, '错项多于对项（陷阱题以纠错为主）');

// 一级：题干精确
for (const q of TRAPQ) {
  const t = M.trapOf(q);
  ok(t && t['q'] === q, `trapOf(${q}) 精确自命中`);
}
// 「对」「错」单字
for (const v of ['对', '错']) {
  const t = M.trapOf(v);
  ok(t && t['a'] === v, `trapOf(${v}) 返回 a 为 ${v} 的条目`);
}
// 二级：查询包含题干
has(M.trapOf('机械振动是物体或物体的一部分在一个位置附近的往复运动。这句话对吗')['q'], '往复运动', 'trapOf 二级：查询包含完整题干');
has(M.trapOf('简谐运动的振动图像是一条正弦曲线。对不对')['q'], '正弦曲线', 'trapOf 二级：正弦曲线');
has(M.trapOf('振幅是振动物体离开平衡位置的最大距离。这个说法正确吗')['q'], '最大距离', 'trapOf 二级：振幅最大距离');
// 三级：题干包含查询
eq(M.trapOf('振幅是矢量')['q'], '振幅是矢量，向右为正、向左为负。', 'trapOf 三级：振幅是矢量');
has(M.trapOf('回复力')['q'], '回复力', 'trapOf 三级：回复力命中含回复力的题干');
has(M.trapOf('阻尼振动')['q'], '阻尼振动', 'trapOf 三级：阻尼振动');
has(M.trapOf('共振')['q'], '共振', 'trapOf 三级：共振');

// 关键陷阱内容抽查
const findTrap = (sub) => M.TRAPS.find((t) => t['q'].includes(sub));
has(findTrap('最简单')['why'], '最基本', '「最简单」陷阱的 why 指出教材只说最基本');
eq(findTrap('最简单')['a'], '错', '「最简单」陷阱判错');
has(findTrap('回复力是一种新的性质力')['why'], '效果', '回复力性质陷阱的 why 指出是效果力');
has(findTrap('摆长就是摆线的长度')['why'], '半径', '摆长陷阱的 why 指出要加球半径');
has(findTrap('等于物体的固有频率')['why'], '驱动力', '受迫频率陷阱的 why 指向驱动力');
has(findTrap('振幅会无限增大')['why'], '最大值', '共振振幅陷阱的 why 指出最大值');
has(findTrap('周期也逐渐减小')['why'], '振幅', '阻尼周期陷阱的 why 指向振幅');
has(findTrap('塔科马')['why'], '振动控制', '塔科马陷阱的 why 提到振动控制');
has(findTrap('调谐质量阻尼器')['why'], '抵消', '阻尼器陷阱的 why 指向抵消驱动力');
has(findTrap('车速越小')['why'], '共振', '车速陷阱的 why 提到共振');
has(findTrap('摆角很小')['why'], '-kx', '摆角陷阱的 why 提到 -kx 形式');
has(findTrap('测一次全振动')['why'], '多次', '测周期陷阱的 why 提到多次');
has(findTrap('赫兹就是')['why'], 's⁻¹', '赫兹陷阱的 why 指出 s⁻¹');
has(findTrap('速度为零')['why'], '最大', '平衡位置速度陷阱的 why 指出最大');
has(findTrap('所有系统误差')['why'], '截距', 'l-T² 陷阱的 why 提到截距');

// 空输入与未命中
for (const q of ['', '   ', null, undefined]) eq(M.trapOf(q), null, `trapOf(${JSON.stringify(q)}) 为 null`);
eq(M.trapOf('光合作用的暗反应发生在细胞的哪个部位'), null, 'trapOf 未命中返回 null');
eq(M.trapOf('量子纠缠'), null, 'trapOf 无关返回 null');
// 板块 8：六节导语 / 表格查询 / 显式引用
const SEC_K = '号,名,书页,导语,小节,核心';
for (const [s, no, name, pages, nSub] of [
  [M.SECTION_21, '2.1', '简谐运动', '32-35', 4],
  [M.SECTION_22, '2.2', '简谐运动的描述', '36-42', 5],
  [M.SECTION_23, '2.3', '简谐运动的回复力和能量', '43-45', 2],
  [M.SECTION_24, '2.4', '单摆', '46-50', 4],
  [M.SECTION_25, '2.5', '实验：用单摆测量重力加速度', '51-53', 5],
  [M.SECTION_26, '2.6', '受迫振动 共振', '54-58', 8],
]) {
  eq(keysOf(s), SEC_K, `${no} 节字段集`);
  eq(s['号'], no, `${no} 号`);
  eq(s['名'], name, `${no} 名`);
  eq(s['书页'], pages, `${no} 书页`);
  nonEmpty(s['导语'], `${no} 导语`);
  eq(s['小节'].length, nSub, `${no} 小节数`);
  nonEmpty(s['核心'], `${no} 核心`);
}
has(M.SECTION_21['导语'], '钟摆的来回摆动', '2.1 导语原文');
has(M.SECTION_21['导语'], '这些运动的共同点是什么？', '2.1 导语问句');
has(M.SECTION_22['导语'], '如何描述简谐运动的这种独特性', '2.2 导语原文');
has(M.SECTION_23['导语'], '小球的受力满足什么特点', '2.3 导语原文');
has(M.SECTION_24['导语'], '小球的摆动是否为简谐运动', '2.4 导语原文');
has(M.SECTION_25['导语'], '重力加速度的分布', '2.5 导语原文');
has(M.SECTION_26['导语'], '摩擦盆耳', '2.6 导语原文');
eq(M.SECTION_21['小节'][0], '机械振动', '2.1 第一节机械振动');
eq(M.SECTION_22['小节'][0], '振幅', '2.2 第一节振幅');
eq(M.SECTION_22['小节'][4], '科学漫步 乐音和音阶', '2.2 含科学漫步');
eq(M.SECTION_24['小节'][3], '科学漫步 从日晷到原子钟', '2.4 含科学漫步');
eq(M.SECTION_26['小节'][7], '科学漫步 振动控制技术', '2.6 含科学漫步');
has(M.SECTION_23['核心'], 'F ＝ -kx', '2.3 核心含受力判据');
has(M.SECTION_24['核心'], '2π√(l/g)', '2.4 核心含周期公式');
has(M.SECTION_25['核心'], '4π²l/T²', '2.5 核心含反解式');
has(M.SECTION_26['核心'], '共振', '2.6 核心含共振');
// 六节书页连续
eq(M.SECTION_21['书页'], '32-35', '2.1 书页');
eq(M.SECTION_26['书页'], '54-58', '2.6 书页');
// 骨架与 SECTION 一致
for (const sk of M.UNIT_SKELETON['节']) {
  const sec = M['SECTION_' + sk['号'].replace('.', '')];
  ok(sec, `SECTION_${sk['号']} 存在`);
  eq(sec['名'], sk['名'], `${sk['号']} 骨架名与 SECTION 一致`);
  eq(sec['书页'], sk['书页'], `${sk['号']} 骨架书页与 SECTION 一致`);
}

// 表格查询函数
fnNull('scaleTableOf');
fnNull('dataTableOf');
eq(M.scaleTableOf('音阶表'), M.SCALE_TABLE, 'scaleTableOf(音阶表)');
eq(M.scaleTableOf('乐音和音阶的频率'), M.SCALE_TABLE, 'scaleTableOf(乐音)');
eq(M.scaleTableOf('大三和弦的频率比'), M.SCALE_TABLE, 'scaleTableOf(和弦)');
eq(M.scaleTableOf('唱名有哪些'), M.SCALE_TABLE, 'scaleTableOf(唱名)');
const st = M.scaleTableOf('光合作用的暗反应发生在细胞的哪个部位');
ok(st && typeof st['说明'] === 'string', 'scaleTableOf 未命中返回 EMPTY');
has(st['说明'], '问的不是音阶表', 'scaleTableOf 未命中说明');
eq(M.dataTableOf('能量表'), M.DATA_TABLE, 'dataTableOf(能量表)');
eq(M.dataTableOf('本章有几张表格'), M.DATA_TABLE, 'dataTableOf(表格)');
eq(M.dataTableOf('实验数据'), M.DATA_TABLE, 'dataTableOf(数据)');
eq(M.dataTableOf('光合作用的暗反应发生在细胞的哪个部位'), null, 'dataTableOf 未命中返回 null');

// 显式引用：40 个 Q4 业务对象
const OBJ_REF = [
  M.MECH_VIB, M.SPRING_OSC, M.EQUILIBRIUM, M.DISPLACEMENT_V, M.XT_GRAPH,
  M.SIMPLE_HARMONIC, M.AMPLITUDE, M.FULL_VIB, M.PERIOD_V, M.FREQUENCY,
  M.OMEGA, M.PHASE, M.PHASE_DIFF, M.EXPRESSION, M.RESTORING,
  M.F_EQ_KX, M.VIB_ENERGY, M.AMP_ENERGY, M.SIMPLE_PENDULUM, M.PEND_RESTORING,
  M.PEND_PERIOD, M.HUYGENS, M.MEASURE_G, M.LENGTH_MEASURE, M.PERIOD_MEASURE,
  M.GRAPH_DATA, M.ERROR_ANALYSIS, M.NATURAL, M.DAMPED, M.ENERGY_LOSS,
  M.DRIVING, M.FORCED, M.FORCED_FREQ, M.RESONANCE, M.RESONANCE_CURVE,
  M.RESONANCE_APP, M.RESONANCE_AVOID, M.VIB_CONTROL, M.MUSIC_SCALE, M.SCI_CLOCK,
];
eq(OBJ_REF.length, 40, '显式对象引用 40 个');
for (const o of OBJ_REF) {
  ok(o && typeof o === 'object' && !Array.isArray(o), '显式引用是对象');
  eq(keysOf(o), Q4K, '显式引用四字段');
}

// 显式引用：8 个数组 + 6 个节 + 6 个章节级对象
const ARR_REF = [
  M.DATA_TABLE, M.EXERCISES_21, M.EXERCISES_22, M.EXERCISES_23, M.EXERCISES_24,
  M.EXERCISES_25, M.EXERCISES_26, M.EXERCISES_REVIEW_A, M.EXERCISES_REVIEW_B,
  M.LAYERS, M.TERM_LIST, M.NUM_LIST, M.ROUTES,
  M.TRAPS_VIB, M.TRAPS_RESTORING, M.TRAPS_FORCED, M.TRAPS,
  M.Q4F, M.LFF, M.TF, M.NMF,
];
eq(ARR_REF.length, 21, '显式数组引用 21 个');
for (const a of ARR_REF) ok(Array.isArray(a), '显式引用是数组');

// 全库一致性：ROUTES 顺序与 OBJ_OF 键序一致
eq(M.ROUTES.map((r) => r.key).join(','), Object.keys(M.OBJ_OF).join(','), 'ROUTES 键序与 OBJ_OF 一致');
eq(Object.keys(M.HINT).join(','), M.ROUTES.map((r) => r.key).join(','), 'HINT 键序与 ROUTES 一致');

// 汇总
console.log(`选必1 第二章 机械振动 测试层：${pass + fails.length} / ${pass} 通过`);
if (fails.length) {
  for (const f of fails) console.log('  ✗ ' + f);
  process.exit(1);
}
