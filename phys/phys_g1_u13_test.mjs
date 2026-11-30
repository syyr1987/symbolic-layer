import * as M from './phys_g1_u13.mjs';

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

const ALL_TRAPS = [...M.TRAPS_MAGNET, ...M.TRAPS_INDUCTION, ...M.TRAPS_WAVE];

const lf = (q, layer, kq, kj, kb) => {
  const r = M.layerOf(q);
  eq(keysOf(r), LFK, `layerOf(${q}) 字段集`);
  eq(r['层'], layer, `layerOf(${q}) 层`);
  eq(r['核心问题'], kq, `layerOf(${q}) 核心问题`);
  eq(r['判据'], kj, `layerOf(${q}) 判据`);
  eq(r['边界'], kb, `layerOf(${q}) 边界`);
  return r;
};
const lfe = (q, hintSub) => {
  const r = M.layerOf(q);
  eq(keysOf(r), LFE, `layerOf(${q}) EMPTY 字段集`);
  for (const f of M.LFF) eq(r[f], null, `layerOf(${q}) ${f} 为 null`);
  has(r['说明'], hintSub, `layerOf(${q}) 说明`);
  return r;
};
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
  ['ampereRuleOf', M.ampereRuleOf], ['bTableOf', M.bTableOf], ['blackBodyOf', M.blackBodyOf],
  ['chapterSummaryOf', M.chapterSummaryOf], ['coilExperimentOf', M.coilExperimentOf], ['crossLayerOf', M.crossLayerOf],
  ['currentElementOf', M.currentElementOf], ['electricMagnetismLinkOf', M.electricMagnetismLinkOf],
  ['electromagneticFieldOf', M.electromagneticFieldOf], ['electromagneticInductionOf', M.electromagneticInductionOf],
  ['electromagneticWaveOf', M.electromagneticWaveOf], ['emCommunicationOf', M.emCommunicationOf],
  ['emEnergyOf', M.emEnergyOf], ['emSpectrumOf', M.emSpectrumOf], ['energyLevelOf', M.energyLevelOf],
  ['energyQuantumOf', M.energyQuantumOf], ['exerciseOf', M.exerciseOf], ['faradayDiscoveryOf', M.faradayDiscoveryOf],
  ['faradayDynamoOf', M.faradayDynamoOf], ['faradayStseOf', M.faradayStseOf], ['fluxChangeWaysOf', M.fluxChangeWaysOf],
  ['geomagnetismOf', M.geomagnetismOf], ['hertzExperimentOf', M.hertzExperimentOf],
  ['inductionApplicationOf', M.inductionApplicationOf], ['inductionConditionOf', M.inductionConditionOf],
  ['layerOf', M.layerOf], ['lightEmTheoryOf', M.lightEmTheoryOf], ['listenUniverseOf', M.listenUniverseOf],
  ['magnetApplicationOf', M.magnetApplicationOf], ['magnetPoleOf', M.magnetPoleOf], ['magneticFieldOf', M.magneticFieldOf],
  ['magneticFluxDensityOf', M.magneticFluxDensityOf], ['magneticFluxOf', M.magneticFluxOf],
  ['magneticInductionLineOf', M.magneticInductionLineOf], ['maxwellTheoryOf', M.maxwellTheoryOf],
  ['molecularCurrentOf', M.molecularCurrentOf], ['numberOf', M.numberOf], ['oerstedExperimentOf', M.oerstedExperimentOf],
  ['photonOf', M.photonOf], ['planckConstantOf', M.planckConstantOf], ['quantumMechanicsOf', M.quantumMechanicsOf],
  ['termOf', M.termOf], ['thermalRadiationOf', M.thermalRadiationOf], ['trapOf', M.trapOf],
  ['uniformMagneticFieldOf', M.uniformMagneticFieldOf], ['waveSpeedOf', M.waveSpeedOf],
];

const OBJ_LIST = [
  ['AMPERE_RULE', M.AMPERE_RULE], ['BLACK_BODY', M.BLACK_BODY], ['B_TABLE', M.B_TABLE],
  ['CHAPTER_SUMMARY', M.CHAPTER_SUMMARY], ['COIL_EXPERIMENT', M.COIL_EXPERIMENT], ['CONCEPT_MAP', M.CONCEPT_MAP],
  ['CROSS_LAYER', M.CROSS_LAYER], ['CURRENT_ELEMENT', M.CURRENT_ELEMENT],
  ['ELECTRIC_MAGNETISM_LINK', M.ELECTRIC_MAGNETISM_LINK], ['ELECTROMAGNETIC_FIELD', M.ELECTROMAGNETIC_FIELD],
  ['ELECTROMAGNETIC_INDUCTION', M.ELECTROMAGNETIC_INDUCTION], ['ELECTROMAGNETIC_WAVE', M.ELECTROMAGNETIC_WAVE],
  ['EM_COMMUNICATION', M.EM_COMMUNICATION], ['EM_ENERGY', M.EM_ENERGY], ['EM_SPECTRUM', M.EM_SPECTRUM],
  ['ENERGY_LEVEL', M.ENERGY_LEVEL], ['ENERGY_QUANTUM', M.ENERGY_QUANTUM], ['EXERCISES_131', M.EXERCISES_131],
  ['EXERCISES_132', M.EXERCISES_132], ['EXERCISES_133', M.EXERCISES_133], ['EXERCISES_134', M.EXERCISES_134],
  ['EXERCISES_135', M.EXERCISES_135], ['EXERCISES_REVIEW_A', M.EXERCISES_REVIEW_A],
  ['EXERCISES_REVIEW_B', M.EXERCISES_REVIEW_B], ['FARADAY_DISCOVERY', M.FARADAY_DISCOVERY],
  ['FARADAY_DYNAMO', M.FARADAY_DYNAMO], ['FARADAY_STSE', M.FARADAY_STSE], ['FLUX_CHANGE_WAYS', M.FLUX_CHANGE_WAYS],
  ['GEOMAGNETISM', M.GEOMAGNETISM], ['HERTZ_EXPERIMENT', M.HERTZ_EXPERIMENT], ['HINT', M.HINT],
  ['INDUCTION_APPLICATION', M.INDUCTION_APPLICATION], ['INDUCTION_CONDITION', M.INDUCTION_CONDITION],
  ['INTRO_131', M.INTRO_131], ['INTRO_132', M.INTRO_132], ['INTRO_133', M.INTRO_133],
  ['INTRO_134', M.INTRO_134], ['INTRO_135', M.INTRO_135], ['LAYERS', M.LAYERS], ['LFF', M.LFF],
  ['LIGHT_EM_THEORY', M.LIGHT_EM_THEORY], ['LISTEN_UNIVERSE', M.LISTEN_UNIVERSE], ['MAGNETIC_FIELD', M.MAGNETIC_FIELD],
  ['MAGNETIC_FLUX', M.MAGNETIC_FLUX], ['MAGNETIC_FLUX_DENSITY', M.MAGNETIC_FLUX_DENSITY],
  ['MAGNETIC_INDUCTION_LINE', M.MAGNETIC_INDUCTION_LINE], ['MAGNET_APPLICATION', M.MAGNET_APPLICATION],
  ['MAGNET_POLE', M.MAGNET_POLE], ['MAXWELL_THEORY', M.MAXWELL_THEORY], ['MOLECULAR_CURRENT', M.MOLECULAR_CURRENT],
  ['NMF', M.NMF], ['NUM_LIST', M.NUM_LIST], ['OBJ_OF', M.OBJ_OF], ['OERSTED_EXPERIMENT', M.OERSTED_EXPERIMENT],
  ['PHOTON', M.PHOTON], ['PLANCK_CONSTANT', M.PLANCK_CONSTANT], ['Q4F', M.Q4F],
  ['QUANTUM_MECHANICS', M.QUANTUM_MECHANICS], ['ROUTES', M.ROUTES], ['TERM_LIST', M.TERM_LIST], ['TF', M.TF],
  ['THERMAL_RADIATION', M.THERMAL_RADIATION], ['TRAPS_INDUCTION', M.TRAPS_INDUCTION],
  ['TRAPS_MAGNET', M.TRAPS_MAGNET], ['TRAPS_WAVE', M.TRAPS_WAVE],
  ['UNIFORM_MAGNETIC_FIELD', M.UNIFORM_MAGNETIC_FIELD], ['UNIT_OPENING', M.UNIT_OPENING],
  ['UNIT_SKELETON', M.UNIT_SKELETON], ['WAVE_SPEED', M.WAVE_SPEED],
];

// 0. 导出清单
eq(Object.keys(M).length, 115, '导出总数');
eq(FN_LIST.length, 46, '函数个数');
eq(OBJ_LIST.length, 69, '常量个数');
for (const [n, v] of FN_LIST) eq(typeof v, 'function', `导出函数 ${n}`);
for (const [n, v] of OBJ_LIST) ok(v !== undefined && v !== null, `导出常量 ${n}`);
for (const [n, v] of FN_LIST) ok(M[n] === v, `按名取函数 ${n} 一致`);
for (const [n, v] of OBJ_LIST) ok(M[n] === v, `按名取常量 ${n} 一致`);

// 1. 四字段常量
eq(keysOf(M.Q4F), '0,1,2,3', 'Q4F 是四元数组');
eq(M.Q4F.join(','), '对象,依据,要点,注意', 'Q4F 内容');
eq(M.LFF.join(','), '层,核心问题,判据,边界', 'LFF 内容');
eq(M.TF.join(','), '术语,定义,要点,注意', 'TF 内容');
eq(M.NMF.join(','), '对象,数值,含义,注意', 'NMF 内容');

// 2. 章扉页
eq(keysOf(M.UNIT_OPENING), '章号,章名,书页,节数,章首图,引文,引文出处,章引言,核心问题,学习路径', 'UNIT_OPENING 字段集');
eq(M.UNIT_OPENING['章号'], '第十三章', '章号');
eq(M.UNIT_OPENING['章名'], '电磁感应与电磁波初步', '章名');
eq(M.UNIT_OPENING['书页'], '103-138', '书页');
eq(M.UNIT_OPENING['节数'], 5, '节数');
has(M.UNIT_OPENING['章首图'], 'FAST', '章首图含 FAST');
has(M.UNIT_OPENING['章首图'], '500 m', '章首图含 500 m');
has(M.UNIT_OPENING['引文'], '法拉第', '引文含法拉第');
has(M.UNIT_OPENING['引文'], '麦克斯韦', '引文含麦克斯韦');
eq(M.UNIT_OPENING['引文出处'], '爱因斯坦', '引文出处');
has(M.UNIT_OPENING['章引言'], '射电望远镜', '章引言含射电望远镜');
has(M.UNIT_OPENING['章引言'], '电气化、信息化时代', '章引言含电气化信息化时代');
has(M.UNIT_OPENING['核心问题'], '磁通量', '核心问题含磁通量');
has(M.UNIT_OPENING['核心问题'], '这份能量怎么取', '核心问题含这份能量怎么取');
has(M.UNIT_OPENING['学习路径'], '奥斯特', '学习路径含奥斯特');
has(M.UNIT_OPENING['学习路径'], '法拉第', '学习路径含法拉第');

// 3. 三层
eq(M.LAYERS.length, 3, 'LAYERS 三层');
eq(M.LAYERS[0]['层'], '磁场层', '第一层名');
eq(M.LAYERS[1]['层'], '感应层', '第二层名');
eq(M.LAYERS[2]['层'], '波层', '第三层名');
for (const l of M.LAYERS) {
  eq(keysOf(l), LFK, `LAYERS.${l['层']} 字段集`);
  for (const f of M.LFF) nonEmpty(l[f], `LAYERS.${l['层']}.${f}`);
  ok(l['判据'].split('|').length >= 10, `LAYERS.${l['层']} 判据词数 ≥ 10`);
}
has(M.LAYERS[0]['判据'], '磁通量', '磁场层判据含磁通量');
has(M.LAYERS[1]['判据'], '磁通量变化', '感应层判据含磁通量变化');
has(M.LAYERS[2]['判据'], '能量子', '波层判据含能量子');
has(M.LAYERS[0]['边界'], '不追问', '磁场层边界');
has(M.LAYERS[1]['边界'], '两种实现途径', '感应层边界');
has(M.LAYERS[2]['边界'], '不再回到', '波层边界');

// 4. layerOf 逐分支
lf('磁场层', '磁场层', M.LAYERS[0]['核心问题'], M.LAYERS[0]['判据'], M.LAYERS[0]['边界']);
lf('感应层', '感应层', M.LAYERS[1]['核心问题'], M.LAYERS[1]['判据'], M.LAYERS[1]['边界']);
lf('波层', '波层', M.LAYERS[2]['核心问题'], M.LAYERS[2]['判据'], M.LAYERS[2]['边界']);
lf('磁感线', '磁场层', M.LAYERS[0]['核心问题'], M.LAYERS[0]['判据'], M.LAYERS[0]['边界']);
lf('安培定则', '磁场层', M.LAYERS[0]['核心问题'], M.LAYERS[0]['判据'], M.LAYERS[0]['边界']);
lf('磁感应强度', '磁场层', M.LAYERS[0]['核心问题'], M.LAYERS[0]['判据'], M.LAYERS[0]['边界']);
lf('磁通量', '磁场层', M.LAYERS[0]['核心问题'], M.LAYERS[0]['判据'], M.LAYERS[0]['边界']);
lf('地磁场', '磁场层', M.LAYERS[0]['核心问题'], M.LAYERS[0]['判据'], M.LAYERS[0]['边界']);
lf('电磁感应', '感应层', M.LAYERS[1]['核心问题'], M.LAYERS[1]['判据'], M.LAYERS[1]['边界']);
lf('感应电流', '感应层', M.LAYERS[1]['核心问题'], M.LAYERS[1]['判据'], M.LAYERS[1]['边界']);
lf('磁通量变化', '感应层', M.LAYERS[1]['核心问题'], M.LAYERS[1]['判据'], M.LAYERS[1]['边界']);
lf('切割磁感线', '感应层', M.LAYERS[1]['核心问题'], M.LAYERS[1]['判据'], M.LAYERS[1]['边界']);
lf('麦克斯韦', '波层', M.LAYERS[2]['核心问题'], M.LAYERS[2]['判据'], M.LAYERS[2]['边界']);
lf('电磁波', '波层', M.LAYERS[2]['核心问题'], M.LAYERS[2]['判据'], M.LAYERS[2]['边界']);
lf('电磁波谱', '波层', M.LAYERS[2]['核心问题'], M.LAYERS[2]['判据'], M.LAYERS[2]['边界']);
lf('黑体辐射', '波层', M.LAYERS[2]['核心问题'], M.LAYERS[2]['判据'], M.LAYERS[2]['边界']);
lf('能量子', '波层', M.LAYERS[2]['核心问题'], M.LAYERS[2]['判据'], M.LAYERS[2]['边界']);
lf('能级', '波层', M.LAYERS[2]['核心问题'], M.LAYERS[2]['判据'], M.LAYERS[2]['边界']);
// 跨层包含：长判据词必须赢
eq(M.layerOf('磁通量变化')['层'], '感应层', '磁通量变化 落感应层（不是磁场层）');
eq(M.layerOf('磁通量')['层'], '磁场层', '磁通量 落磁场层');
eq(M.layerOf('磁通量的变化')['层'], '感应层', '磁通量的变化 落感应层');
eq(M.layerOf('磁通量发生变化')['层'], '感应层', '磁通量发生变化 落感应层');
eq(M.layerOf('地磁场')['层'], '磁场层', '地磁场 落磁场层（不是波层的电磁场）');
eq(M.layerOf('电磁场')['层'], '波层', '电磁场 落波层');
eq(M.layerOf('电磁感应')['层'], '感应层', '电磁感应 落感应层');
eq(M.layerOf('电磁波')['层'], '波层', '电磁波 落波层');
// 未命中
lfe('光合作用', '磁场层');
lfe('细胞呼吸', '感应层');
fnNull('layerOf');

// 5. 骨架
eq(keysOf(M.UNIT_SKELETON), '三层划分,合并依据,单一判据,节次归属,边界', 'UNIT_SKELETON 字段集');
for (const f of ['三层划分', '合并依据', '单一判据', '节次归属', '边界']) nonEmpty(M.UNIT_SKELETON[f], `UNIT_SKELETON.${f}`);
has(M.UNIT_SKELETON['三层划分'], '13.1', '三层划分含 13.1');
has(M.UNIT_SKELETON['合并依据'], '同一个问题', '合并依据说明理由');
has(M.UNIT_SKELETON['单一判据'], '三问', '单一判据含三问');
has(M.UNIT_SKELETON['边界'], '安培力', '边界排除安培力');
has(M.UNIT_SKELETON['边界'], '楞次定律', '边界排除楞次定律');
has(M.UNIT_SKELETON['边界'], 'E ＝ nΔΦ/Δt', '边界排除定量定律');

// 6. 概念图
eq(keysOf(M.CONCEPT_MAP), '中心概念,上游,下游,关键量', 'CONCEPT_MAP 字段集');
for (const f of ['中心概念', '上游', '下游', '关键量']) nonEmpty(M.CONCEPT_MAP[f], `CONCEPT_MAP.${f}`);
has(M.CONCEPT_MAP['中心概念'], '电磁场', '中心概念含电磁场');

// 7. 五节导语
for (const [k, no, name] of [['INTRO_131', '13.1', '磁场 磁感线'], ['INTRO_132', '13.2', '磁感应强度 磁通量'], ['INTRO_133', '13.3', '电磁感应现象及应用'], ['INTRO_134', '13.4', '电磁波的发现及应用'], ['INTRO_135', '13.5', '能量量子化']]) {
  eq(M[k]['节号'], no, `${k}.节号`);
  eq(M[k]['节名'], name, `${k}.节名`);
  nonEmpty(M[k]['书页'], `${k}.书页`);
  nonEmpty(M[k]['问题栏目'], `${k}.问题栏目`);
  nonEmpty(M[k]['本节主线'], `${k}.本节主线`);
}
eq(keysOf(M.INTRO_131), '节号,节名,书页,引文,引文出处,问题栏目,本节主线', 'INTRO_131 含引文');
eq(keysOf(M.INTRO_132), '节号,节名,书页,问题栏目,本节主线', 'INTRO_132 无引文');
has(M.INTRO_131['引文'], '法拉第', '13.1 引文含法拉第');
has(M.INTRO_132['问题栏目'], '定量地描述', '13.2 问题栏目含定量描述');
has(M.INTRO_133['问题栏目'], '唯一的方法', '13.3 问题栏目含唯一的方法');
has(M.INTRO_134['问题栏目'], '顺风耳', '13.4 问题栏目含顺风耳');
has(M.INTRO_135['问题栏目'], '铁块', '13.5 问题栏目含铁块');

// 2.1 磁场层 13 个对象
objOf('MAGNET_POLE', Q4K, ['磁极', '同名磁极相互排斥']);
objOf('ELECTRIC_MAGNETISM_LINK', Q4K, ['奥斯特', '互不相关']);
objOf('OERSTED_EXPERIMENT', Q4K, ['南北方向', '偏转']);
objOf('MAGNETIC_FIELD', Q4K, ['客观存在', '通过磁场发生']);
objOf('MAGNETIC_INDUCTION_LINE', Q4K, ['切线方向', '磁感线']);
objOf('AMPERE_RULE', Q4K, ['右手', '弯曲的四指']);
objOf('MOLECULAR_CURRENT', Q4K, ['分子电流', '微小的磁体']);
objOf('MAGNET_APPLICATION', Q4K, ['电磁起重机', '磁浮列车']);
objOf('CURRENT_ELEMENT', Q4K, ['很短', 'Il']);
objOf('MAGNETIC_FLUX_DENSITY', Q4K, ['B ＝ F/(Il)', '只与磁场有关']);
objOf('UNIFORM_MAGNETIC_FIELD', Q4K, ['大小相等、方向相同', '除边缘外']);
objOf('MAGNETIC_FLUX', Q4K, ['Φ ＝ BS', '投影面积']);
objOf('GEOMAGNETISM', Q4K, ['磁偏角', '郑和']);

// 2.2 磁感应强度表 7 行
eq(M.B_TABLE.length, 7, 'B_TABLE 7 行');
const bNames = M.B_TABLE.map((n) => n['对象']);
eq(bNames[0], '人体器官内的磁场', 'B_TABLE 第 1 行对象');
eq(bNames[1], '地磁场在地面附近的平均值', 'B_TABLE 第 2 行对象');
has(bNames[2], 'α 磁谱仪', 'B_TABLE 第 3 行对象');
eq(bNames[3], '电动机或变压器铁芯中的磁场', 'B_TABLE 第 4 行对象');
eq(bNames[4], '核磁共振的磁场', 'B_TABLE 第 5 行对象');
eq(bNames[5], '中子星表面的磁场', 'B_TABLE 第 6 行对象');
eq(bNames[6], '原子核表面的磁场', 'B_TABLE 第 7 行对象');
eq(M.B_TABLE[0]['数值'], '10⁻¹³ 〜 10⁻⁹ T', 'B_TABLE 人体器官数值');
eq(M.B_TABLE[1]['数值'], '5×10⁻⁵ T', 'B_TABLE 地磁场数值');
eq(M.B_TABLE[2]['数值'], '0.134 6 T', 'B_TABLE 永磁体数值');
eq(M.B_TABLE[3]['数值'], '0.8 〜 1.7 T', 'B_TABLE 铁芯数值');
eq(M.B_TABLE[4]['数值'], '3 T', 'B_TABLE 核磁共振数值是整数 3');
eq(M.B_TABLE[5]['数值'], '10⁶ 〜 10⁸ T', 'B_TABLE 中子星数值');
eq(M.B_TABLE[6]['数值'], '约 10¹² T', 'B_TABLE 原子核数值');
for (const n of M.B_TABLE) {
  eq(keysOf(n), NK, `B_TABLE ${n['对象']} 字段集`);
  nonEmpty(n['含义'], `B_TABLE ${n['对象']}.含义`);
  nonEmpty(n['注意'], `B_TABLE ${n['对象']}.注意`);
}

// 2.3 13.1 习题 7 题
checkEx(M.EXERCISES_131, 'EXERCISES_131', 7);
has(M.EXERCISES_131[0].answer, '扬声器', '13.1-1 答案含扬声器');
has(M.EXERCISES_131[1].answer, '磁性', '13.1-2 答案含磁性');
has(M.EXERCISES_131[2].answer, '分类', '13.1-3 答案含分类');
has(M.EXERCISES_131[3].answer, '向下', '13.1-4 答案含向下');
has(M.EXERCISES_131[4].answer, '纸面外', '13.1-5 答案含纸面外');
has(M.EXERCISES_131[5].answer, '强', '13.1-6 答案含强');
has(M.EXERCISES_131[6].answer, '甲', '13.1-7 答案含甲');
has(M.EXERCISES_131[6].keyPoint, '地磁', '13.1-7 要点含地磁');

// 2.4 13.2 习题 4 题
checkEx(M.EXERCISES_132, 'EXERCISES_132', 4);
has(M.EXERCISES_132[0].answer, '量度式', '13.2-1 答案含量度式');
has(M.EXERCISES_132[1].answer, '1.9×10⁻³', '13.2-2 答案含 1.9×10⁻³');
has(M.EXERCISES_132[1].answer, '1.875×10⁻³', '13.2-2 答案含 1.875×10⁻³');
has(M.EXERCISES_132[2].answer, '2.4×10⁻²', '13.2-3 答案含 2.4×10⁻²');
has(M.EXERCISES_132[2].answer, '0', '13.2-3 答案含 0');
has(M.EXERCISES_132[3].answer, '乙', '13.2-4 答案含乙');
has(M.EXERCISES_132[3].answer, '丙', '13.2-4 答案含丙');
has(M.EXERCISES_132[3].keyPoint, '过原点', '13.2-4 要点含过原点');

// 3.1 感应层 8 个对象
objOf('FARADAY_DISCOVERY', Q4K, ['1822', '10 年']);
objOf('ELECTROMAGNETIC_INDUCTION', Q4K, ['电磁感应', '感应电流']);
objOf('INDUCTION_CONDITION', Q4K, ['磁通量发生变化', '产生感应电流的条件']);
objOf('FLUX_CHANGE_WAYS', Q4K, ['面积', '磁场强弱']);
objOf('COIL_EXPERIMENT', Q4K, ['线圈 A', '电流表']);
objOf('FARADAY_DYNAMO', Q4K, ['1831 年圣诞节前夕', '最早的发电机']);
objOf('INDUCTION_APPLICATION', Q4K, ['变压器', '电磁炉']);
objOf('FARADAY_STSE', Q4K, ['铁匠家庭', '戴维']);

// 3.2 13.3 习题 6 题
checkEx(M.EXERCISES_133, 'EXERCISES_133', 6);
has(M.EXERCISES_133[0].answer, '不产生感应电流', '13.3-1 答案含不产生');
has(M.EXERCISES_133[0].answer, '产生感应电流', '13.3-1 答案含产生');
has(M.EXERCISES_133[1].answer, '面积', '13.3-2 答案含面积');
has(M.EXERCISES_133[2].answer, '虚线框', '13.3-3 答案含虚线框');
has(M.EXERCISES_133[3].answer, '两种情况都有', '13.3-4 答案含两种情况都有');
has(M.EXERCISES_133[4].answer, '匀强磁场', '13.3-5 答案含匀强磁场');
has(M.EXERCISES_133[5].answer, '乙', '13.3-6 答案含乙');
has(M.EXERCISES_133[5].answer, '丁', '13.3-6 答案含丁');
has(M.EXERCISES_133[5].keyPoint, '恒定', '13.3-6 要点含恒定');

// 4.1 波层 13.4 的 9 个对象
objOf('MAXWELL_THEORY', Q4K, ['麦克斯韦', '变化的磁场']);
objOf('ELECTROMAGNETIC_FIELD', Q4K, ['不可分割', '电磁场']);
objOf('ELECTROMAGNETIC_WAVE', Q4K, ['交替产生', '由近及远']);
objOf('LIGHT_EM_THEORY', Q4K, ['等于光速', '光的电磁理论']);
objOf('HERTZ_EXPERIMENT', Q4K, ['赫兹', '1886']);
objOf('EM_SPECTRUM', Q4K, ['无线电波', 'γ 射线']);
objOf('WAVE_SPEED', Q4K, ['波长', '频率']);
objOf('EM_ENERGY', Q4K, ['微波炉', '具有能量']);
objOf('EM_COMMUNICATION', Q4K, ['电信网', '移动电话']);

// 4.2 波层 13.5 的 8 个对象
objOf('THERMAL_RADIATION', Q4K, ['一切物体', '温度']);
objOf('BLACK_BODY', Q4K, ['完全吸收', '不发生反射']);
objOf('ENERGY_QUANTUM', Q4K, ['1900 年底', '整数倍']);
objOf('PLANCK_CONSTANT', Q4K, ['6.626 070 15×10⁻³⁴', '普朗克常量']);
objOf('PHOTON', Q4K, ['爱因斯坦', '光子']);
objOf('ENERGY_LEVEL', Q4K, ['量子化', '能级']);
objOf('QUANTUM_MECHANICS', Q4K, ['20 世纪 20 年代', '量子力学']);
objOf('LISTEN_UNIVERSE', Q4K, ['科学漫步', '2.725 K']);

// 4.3 章级 2 个对象
objOf('CROSS_LAYER', Q4K, ['Φ ＝ BS', '磁通量']);
objOf('CHAPTER_SUMMARY', Q4K, ['13.1', '13.5']);

// 4.4 13.4 习题 4 题
checkEx(M.EXERCISES_134, 'EXERCISES_134', 4);
has(M.EXERCISES_134[0].answer, '0.12 m', '13.4-1 答案含 0.12 m');
has(M.EXERCISES_134[1].answer, '不需要介质', '13.4-2 答案含不需要介质');
has(M.EXERCISES_134[1].answer, '3×10⁸ m/s', '13.4-2 答案含 3×10⁸');
has(M.EXERCISES_134[2].answer, '340', '13.4-3 答案含 340');
has(M.EXERCISES_134[2].answer, '1.1×10⁻³', '13.4-3 答案含 1.1×10⁻³');
has(M.EXERCISES_134[3].answer, '300 nm', '13.4-4 答案含 300 nm');
has(M.EXERCISES_134[3].answer, '紫外线', '13.4-4 答案含紫外线');

// 4.5 13.5 习题 3 题
checkEx(M.EXERCISES_135, 'EXERCISES_135', 3);
has(M.EXERCISES_135[0].answer, '1.1×10¹⁵', '13.5-1 答案含 1.1×10¹⁵');
has(M.EXERCISES_135[0].answer, '2.7×10⁻⁷', '13.5-1 答案含 2.7×10⁻⁷');
has(M.EXERCISES_135[1].answer, '3.1×10⁻¹⁹', '13.5-2 答案含 3.1×10⁻¹⁹');
has(M.EXERCISES_135[1].answer, '5.7×10¹⁶', '13.5-2 答案含 5.7×10¹⁶');
has(M.EXERCISES_135[2].answer, '蓝星', '13.5-3 答案含蓝星');
has(M.EXERCISES_135[2].keyPoint, '短波', '13.5-3 要点含短波');

// 5.1 复习与提高 A 组 7 题
checkEx(M.EXERCISES_REVIEW_A, 'EXERCISES_REVIEW_A', 7);
has(M.EXERCISES_REVIEW_A[0].answer, '南北方向', 'A-1 答案含南北方向');
has(M.EXERCISES_REVIEW_A[0].answer, '电流的磁效应', 'A-1 答案含电流的磁效应');
has(M.EXERCISES_REVIEW_A[1].answer, '逆时针', 'A-2 答案含逆时针');
has(M.EXERCISES_REVIEW_A[1].answer, '纸面内', 'A-2 答案含纸面内');
has(M.EXERCISES_REVIEW_A[2].answer, '水平向右', 'A-3 答案含水平向右');
has(M.EXERCISES_REVIEW_A[2].keyPoint, '抵消', 'A-3 要点含抵消');
has(M.EXERCISES_REVIEW_A[3].answer, '矢量', 'A-4 答案含矢量');
has(M.EXERCISES_REVIEW_A[3].answer, '平行', 'A-4 答案含平行');
has(M.EXERCISES_REVIEW_A[4].answer, '2.0 T', 'A-5 答案含 2.0 T');
has(M.EXERCISES_REVIEW_A[4].answer, '不会发生变化', 'A-5 答案含不会发生变化');
has(M.EXERCISES_REVIEW_A[5].answer, '0.5S', 'A-6 答案含 0.5S');
has(M.EXERCISES_REVIEW_A[5].answer, '0', 'A-6 答案含 0');
has(M.EXERCISES_REVIEW_A[6].answer, 'Bl²/4', 'A-7 答案含 Bl²/4');
has(M.EXERCISES_REVIEW_A[6].keyPoint, '干扰', 'A-7 要点含干扰');

// 5.2 复习与提高 B 组 5 题
checkEx(M.EXERCISES_REVIEW_B, 'EXERCISES_REVIEW_B', 5);
has(M.EXERCISES_REVIEW_B[0].answer, 'N 极', 'B-1 答案含 N 极');
has(M.EXERCISES_REVIEW_B[0].answer, 'S 极', 'B-1 答案含 S 极');
has(M.EXERCISES_REVIEW_B[0].answer, '软磁性材料', 'B-1 答案含软磁性材料');
has(M.EXERCISES_REVIEW_B[1].answer, '先增大', 'B-2 答案含先增大');
has(M.EXERCISES_REVIEW_B[1].answer, '最小', 'B-2 答案含最小');
has(M.EXERCISES_REVIEW_B[1].keyPoint, '抵消', 'B-2 要点含抵消');
has(M.EXERCISES_REVIEW_B[2].answer, '有感应电流', 'B-3 答案含有感应电流');
has(M.EXERCISES_REVIEW_B[2].keyPoint, '瞬间', 'B-3 要点含瞬间');
has(M.EXERCISES_REVIEW_B[3].answer, '为零', 'B-4 答案含为零');
has(M.EXERCISES_REVIEW_B[3].keyPoint, '对称', 'B-4 要点含对称');
has(M.EXERCISES_REVIEW_B[4].answer, 'B0l/(l ＋ vt)', 'B-5 答案含关系式');
has(M.EXERCISES_REVIEW_B[4].keyPoint, 'Φ 不变', 'B-5 要点含 Φ 不变');

// 5.3 术语表 45 条
eq(M.TERM_LIST.length, 45, 'TERM_LIST 45 条');
for (const t of M.TERM_LIST) {
  eq(keysOf(t), TK, `术语 ${t['术语']} 字段集`);
  for (const f of M.TF) nonEmpty(t[f], `术语 ${t['术语']}.${f}`);
  eq(M.termOf(t['术语']), t, `termOf 查回 ${t['术语']}`);
}
const terms = M.TERM_LIST.map((t) => t['术语']);
eq(new Set(terms).size, 45, '术语不重复');
for (const k of ['磁极', '磁场', '磁感线', '安培定则', '磁感应强度', '磁通量', '地磁场', '电磁感应', '感应电流', '磁通量变化', '电磁场', '电磁波', '电磁波谱', '波长', '频率', '波速', '热辐射', '黑体', '能量子', '普朗克常量', '光子', '能级', '量子力学', '射电望远镜']) {
  ok(terms.includes(k), `术语含「${k}」`);
}
eq(M.termOf('磁通量变化')['术语'], '磁通量变化', 'termOf 磁通量变化 不被磁通量吃掉');
eq(M.termOf('磁通量')['术语'], '磁通量', 'termOf 磁通量 精确');
eq(M.termOf('磁感应强度')['术语'], '磁感应强度', 'termOf 磁感应强度 精确');
eq(M.termOf('电磁波谱')['术语'], '电磁波谱', 'termOf 电磁波谱 不被电磁波吃掉');
eq(M.termOf('普朗克常量')['术语'], '普朗克常量', 'termOf 普朗克常量 精确');
eq(M.termOf('量子力学')['术语'], '量子力学', 'termOf 量子力学 不被量子化吃掉');
eq(M.termOf('黑体辐射')['术语'], '黑体辐射', 'termOf 黑体辐射 不被黑体吃掉');
has(M.termOf('什么是磁通量')['术语'], '磁通量', 'termOf 查询包含术语');
eq(M.termOf('') , null, 'termOf 空 null');
eq(M.termOf('光合作用'), null, 'termOf 未命中 null');
eq(M.termOf(null), null, 'termOf null');
eq(M.termOf('   '), null, 'termOf 纯空白 null');

// 5.4 数值表 30 条
eq(M.NUM_LIST.length, 30, 'NUM_LIST 30 条');
for (const n of M.NUM_LIST) {
  eq(keysOf(n), NK, `数值 ${n['对象']} 字段集`);
  for (const f of M.NMF) nonEmpty(n[f], `数值 ${n['对象']}.${f}`);
  eq(M.numberOf(n['对象']), n, `numberOf 查回 ${n['对象']}`);
}
const nums = M.NUM_LIST.map((n) => n['对象']);
eq(new Set(nums).size, 30, '数值对象名不重复');
for (const n of M.NUM_LIST) ok(/^[^\d]/.test(n['对象']), `数值对象名不以数字开头 ${n['对象']}`);
eq(M.numberOf('普朗克常量')['数值'], '6.626 070 15×10⁻³⁴ J·s', 'numberOf 普朗克常量');
eq(M.numberOf('地磁场在地面附近的平均值')['数值'], '5×10⁻⁵ T', 'numberOf 地磁场');
eq(M.numberOf('电磁波在真空中的速度')['数值'], '3×10⁸ m/s', 'numberOf 真空光速');
eq(M.numberOf('FAST 射电望远镜的口径')['数值'], '500 m', 'numberOf FAST 口径');
eq(M.numberOf('') , null, 'numberOf 空 null');
eq(M.numberOf(null), null, 'numberOf null');
eq(M.numberOf('   '), null, 'numberOf 纯空白 null');
eq(M.numberOf('普朗克')['对象'], '普朗克常量', 'numberOf 二级：对象包含查询');
eq(M.numberOf('3×10⁸ m/s')['对象'], '电磁波在真空中的速度', 'numberOf 三级：数值精确');
eq(M.numberOf('电磁波在真空中的速度是多少')['对象'], '电磁波在真空中的速度', 'numberOf 四级：查询包含对象');
eq(M.numberOf('10⁻³⁴')['对象'], '普朗克常量', 'numberOf 五级：数值包含查询');
eq(M.numberOf('光合作用'), null, 'numberOf 全部不命中 null');

// 6.1 41 个 route 函数四分支
const camel = (k) => k.toLowerCase().replace(/_([a-z])/g, (m, c) => c.toUpperCase()) + 'Of';
const isE = (r) => r && typeof r === 'object' && !Array.isArray(r) && typeof r['说明'] === 'string';
for (const r of M.ROUTES) {
  const fn = M[camel(r.key)];
  eq(typeof fn, 'function', `route ${r.key} 函数存在`);
  const self = fn(r.name);
  ok(self !== null && typeof self === 'object', `route ${r.key} name 命中自己`);
  const probe = r.key === 'MAGNETIC_FIELD' ? '磁极' : '磁场';
  const other = fn(probe);
  ok(isE(other), `route ${r.key} 命中别人落 EMPTY`);
  has(other['说明'], '问的是', `route ${r.key} 命中别人说明含「问的是」`);
  const none = fn('光合作用');
  ok(isE(none), `route ${r.key} 完全未命中 EMPTY`);
  has(none['说明'], '没有命中', `route ${r.key} 完全未命中说明含「没有命中」`);
  for (const q of ['', '   ', null, undefined]) eq(fn(q), null, `route ${r.key} 空输入 ${JSON.stringify(q)} null`);
}
eq(M.ROUTES.length, 41, 'ROUTES 41 条');
for (const r of M.ROUTES) {
  eq(keysOf(r), 'key,name,terms,res', `ROUTES ${r.key} 字段集`);
  arr(r.terms, `ROUTES ${r.key}.terms`);
  ok(r.name.length > 0, `ROUTES ${r.key}.name 非空`);
  ok(Array.isArray(r.res) && r.res.length > 0, `ROUTES ${r.key}.res 非空`);
}
const dupMap = {};
for (const r of M.ROUTES) for (const t of r.terms) (dupMap[t] = dupMap[t] || []).push(r.key);
eq(Object.entries(dupMap).filter(([, v]) => v.length > 1).length, 0, 'ROUTES 无重复 term');
eq(M.ROUTES.length, Object.keys(M.HINT).length, 'HINT 条数等于 ROUTES 条数');
for (const r of M.ROUTES) nonEmpty(M.HINT[r.key], `HINT.${r.key}`);

// 6.2 res 兜底抽样（terms 全不命中，只靠正则）
eq(M.emSpectrumOf('波谱'), M.EM_SPECTRUM, 'res 兜底 波谱 -> EM_SPECTRUM');
eq(M.emCommunicationOf('通信'), M.EM_COMMUNICATION, 'res 兜底 通信 -> EM_COMMUNICATION');
eq(M.listenUniverseOf('天眼'), M.LISTEN_UNIVERSE, 'res 兜底 天眼 -> LISTEN_UNIVERSE');
eq(M.crossLayerOf('三层'), M.CROSS_LAYER, 'res 兜底 三层 -> CROSS_LAYER');
eq(M.chapterSummaryOf('全章'), M.CHAPTER_SUMMARY, 'res 兜底 全章 -> CHAPTER_SUMMARY');
eq(M.bTableOf('核磁共振'), M.B_TABLE, 'res 兜底 核磁共振 -> B_TABLE');
eq(M.faradayDiscoveryOf('法拉第'), M.FARADAY_DISCOVERY, 'res 兜底 法拉第 -> FARADAY_DISCOVERY');
eq(M.faradayStseOf('电气化时代'), M.FARADAY_STSE, 'res 兜底 电气化时代 -> FARADAY_STSE');
eq(M.lightEmTheoryOf('光的电磁'), M.LIGHT_EM_THEORY, 'res 兜底 光的电磁 -> LIGHT_EM_THEORY');
eq(M.planckConstantOf('普朗克常'), M.PLANCK_CONSTANT, 'res 兜底 普朗克常 -> PLANCK_CONSTANT');
eq(M.faradayDynamoOf('圆盘'), M.FARADAY_DYNAMO, 'res 兜底 圆盘 -> FARADAY_DYNAMO');
eq(M.coilExperimentOf('线圈的实验'), M.COIL_EXPERIMENT, 'res 兜底 线圈的实验 -> COIL_EXPERIMENT');

// 6.3 长词优先（短 term 不吃长问法）
eq(M.magneticFluxOf('磁通量'), M.MAGNETIC_FLUX, '磁通量 命中 MAGNETIC_FLUX');
eq(M.fluxChangeWaysOf('磁通量变化'), M.FLUX_CHANGE_WAYS, '磁通量变化 命中 FLUX_CHANGE_WAYS');
eq(M.fluxChangeWaysOf('磁通量变化的途径'), M.FLUX_CHANGE_WAYS, '磁通量变化的途径 命中 FLUX_CHANGE_WAYS');
eq(M.electromagneticWaveOf('电磁波'), M.ELECTROMAGNETIC_WAVE, '电磁波 命中 ELECTROMAGNETIC_WAVE');
eq(M.emSpectrumOf('电磁波谱'), M.EM_SPECTRUM, '电磁波谱 命中 EM_SPECTRUM');
eq(M.electromagneticFieldOf('电磁场'), M.ELECTROMAGNETIC_FIELD, '电磁场 命中 ELECTROMAGNETIC_FIELD');
eq(M.maxwellTheoryOf('电磁场理论'), M.MAXWELL_THEORY, '电磁场理论 命中 MAXWELL_THEORY');
eq(M.blackBodyOf('黑体'), M.BLACK_BODY, '黑体 命中 BLACK_BODY');
eq(M.thermalRadiationOf('热辐射'), M.THERMAL_RADIATION, '热辐射 命中 THERMAL_RADIATION');
eq(M.energyQuantumOf('能量子'), M.ENERGY_QUANTUM, '能量子 命中 ENERGY_QUANTUM');
eq(M.photonOf('光子'), M.PHOTON, '光子 命中 PHOTON');
eq(M.energyLevelOf('能级'), M.ENERGY_LEVEL, '能级 命中 ENERGY_LEVEL');
eq(M.quantumMechanicsOf('量子力学'), M.QUANTUM_MECHANICS, '量子力学 命中 QUANTUM_MECHANICS');
eq(M.energyQuantumOf('量子化'), M.ENERGY_QUANTUM, '量子化 命中 ENERGY_QUANTUM');
eq(M.oerstedExperimentOf('电流的磁效应'), M.OERSTED_EXPERIMENT, '电流的磁效应 命中 OERSTED_EXPERIMENT');
eq(M.electricMagnetismLinkOf('电与磁的联系'), M.ELECTRIC_MAGNETISM_LINK, '电与磁的联系 命中 LINK');
eq(M.inductionConditionOf('感应电流的条件'), M.INDUCTION_CONDITION, '感应电流的条件 命中 CONDITION');
eq(M.inductionConditionOf('感应电流'), M.INDUCTION_CONDITION, '感应电流 命中 CONDITION');
eq(M.electromagneticInductionOf('电磁感应'), M.ELECTROMAGNETIC_INDUCTION, '电磁感应 命中 INDUCTION');
eq(M.inductionApplicationOf('发电机'), M.INDUCTION_APPLICATION, '发电机 命中 APPLICATION');
eq(M.faradayDynamoOf('圆盘发电机'), M.FARADAY_DYNAMO, '圆盘发电机 命中 DYNAMO');
eq(M.magneticFluxDensityOf('磁感应强度'), M.MAGNETIC_FLUX_DENSITY, '磁感应强度 命中 DENSITY');
eq(M.magneticFieldOf('磁场'), M.MAGNETIC_FIELD, '磁场 命中 FIELD');
eq(M.geomagnetismOf('地磁场'), M.GEOMAGNETISM, '地磁场 命中 GEOMAGNETISM');
eq(M.uniformMagneticFieldOf('匀强磁场'), M.UNIFORM_MAGNETIC_FIELD, '匀强磁场 命中 UNIFORM');
eq(M.magneticInductionLineOf('磁感线'), M.MAGNETIC_INDUCTION_LINE, '磁感线 命中 LINE');
eq(M.waveSpeedOf('波速'), M.WAVE_SPEED, '波速 命中 WAVE_SPEED');
eq(M.waveSpeedOf('波长'), M.WAVE_SPEED, '波长 命中 WAVE_SPEED');
eq(M.waveSpeedOf('频率'), M.WAVE_SPEED, '频率 命中 WAVE_SPEED');

// 6.4 crossLayerOf 分支
eq(M.crossLayerOf('三层怎么贯通'), M.CROSS_LAYER, 'crossLayer 三层怎么贯通');
eq(M.crossLayerOf('三层靠什么串起来'), M.CROSS_LAYER, 'crossLayer 串起来');
eq(M.crossLayerOf('各层之间怎么联系起来'), M.CROSS_LAYER, 'crossLayer 联系起来');
eq(M.crossLayerOf('跨层'), M.CROSS_LAYER, 'crossLayer 跨层');
fnEmpty('crossLayerOf', '光合作用', Q4E, '没有命中');
fnNull('crossLayerOf');

// 6.5 exerciseOf 分支
eq(M.exerciseOf('13.1-1'), M.EXERCISES_131[0], 'exerciseOf 13.1-1');
eq(M.exerciseOf('13.1组1'), M.EXERCISES_131[0], 'exerciseOf 13.1组1');
eq(M.exerciseOf('13.5-3'), M.EXERCISES_135[2], 'exerciseOf 13.5-3');
eq(M.exerciseOf('A组1'), M.EXERCISES_REVIEW_A[0], 'exerciseOf A组1');
eq(M.exerciseOf('A-7'), M.EXERCISES_REVIEW_A[6], 'exerciseOf A-7');
eq(M.exerciseOf('B-1'), M.EXERCISES_REVIEW_B[0], 'exerciseOf B-1');
eq(M.exerciseOf('b-5'), M.EXERCISES_REVIEW_B[4], 'exerciseOf b-5 小写');
eq(M.exerciseOf('13.2－2'), M.EXERCISES_132[1], 'exerciseOf 全角减号');
eq(M.exerciseOf(M.EXERCISES_133[0].question), M.EXERCISES_133[0], 'exerciseOf 精确题干');
eq(M.exerciseOf('题：' + M.EXERCISES_134[0].question + ' 怎么算'), M.EXERCISES_134[0], 'exerciseOf 查询包含题干');
fnEmpty('exerciseOf', '13.1-99', EXK + ',说明', '超出范围');
fnEmpty('exerciseOf', '13.9-1', EXK + ',说明', '没有第');
fnEmpty('exerciseOf', '光合作用', EXK + ',说明', '没有找到');
fnNull('exerciseOf');

// 7.1 三组判断题逐条
eq(M.TRAPS_MAGNET.length, 20, 'TRAPS_MAGNET 20 条');
eq(M.TRAPS_INDUCTION.length, 15, 'TRAPS_INDUCTION 15 条');
eq(M.TRAPS_WAVE.length, 20, 'TRAPS_WAVE 20 条');
eq(ALL_TRAPS.length, 55, 'TRAPS 合计 55 条');
for (const t of ALL_TRAPS) {
  eq(keysOf(t), TPK, `判断题 ${t.q.slice(0, 10)} 字段集`);
  nonEmpty(t.q, `判断题题干非空`);
  nonEmpty(t.why, `判断题 ${t.q.slice(0, 10)}.why 非空`);
  ok(t.a === '对' || t.a === '错', `判断题 ${t.q.slice(0, 10)}.a 是 对/错`);
  eq(t.ok, t.a === '对', `判断题 ${t.q.slice(0, 10)}.ok 与 a 一致`);
  eq(M.trapOf(t.q), t, `trapOf 查回 ${t.q.slice(0, 10)}`);
}
const tq = ALL_TRAPS.map((t) => t.q);
eq(new Set(tq).size, 55, '判断题题干唯一');
for (const g of [M.TRAPS_MAGNET, M.TRAPS_INDUCTION, M.TRAPS_WAVE]) {
  const y = g.filter((t) => t.a === '对').length;
  const n = g.filter((t) => t.a === '错').length;
  ok(y > 0 && n > 0, `每组都有对与错（对 ${y} 错 ${n}）`);
}
eq(ALL_TRAPS.filter((t) => t.a === '对').length, 28, '全库 28 条对');
eq(ALL_TRAPS.filter((t) => t.a === '错').length, 27, '全库 27 条错');

// 7.2 trapOf 各分支
eq(M.trapOf('对')['a'], '对', 'trapOf 对 落第一条对');
eq(M.trapOf('错')['a'], '错', 'trapOf 错 落第一条错');
eq(M.trapOf(M.TRAPS_MAGNET[0].q), M.TRAPS_MAGNET[0], 'trapOf 精确第一条');
eq(M.trapOf('判断：' + M.TRAPS_INDUCTION[0].q), M.TRAPS_INDUCTION[0], 'trapOf 查询包含题干');
eq(M.trapOf('磁极'), M.TRAPS_MAGNET[0], 'trapOf 题干包含查询（磁极）');
eq(M.trapOf(''), null, 'trapOf 空 null');
eq(M.trapOf(null), null, 'trapOf null');
eq(M.trapOf('   '), null, 'trapOf 纯空白 null');
eq(M.trapOf('光合作用'), null, 'trapOf 未命中 null');

// 8. 汇总
console.log(`${pass} / ${pass + fails.length} 通过`);
if (fails.length) {
  console.log('失败项：');
  for (const f of fails) console.log('  ✗ ' + f);
  process.exit(1);
}
console.log('全部通过 ✔');
