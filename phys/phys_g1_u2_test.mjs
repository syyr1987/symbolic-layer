import * as M from './phys_g1_u2.mjs';

let pass = 0;
const fails = [];
const ok = (c, label) => { if (c) pass++; else fails.push(label); };
const eq = (a, b, label) => ok(a === b, `${label}（期望 ${JSON.stringify(b)}，实际 ${JSON.stringify(a)}）`);
const has = (x, sub, label) => ok(String(x == null ? '' : x).includes(sub), `${label}（缺「${sub}」）`);
const arr = (x, label) => ok(Array.isArray(x) && x.length > 0, `${label}（非非空数组）`);
const nonEmpty = (x, label) => ok(typeof x === 'string' && x.length > 0, `${label}（空字符串）`);
const keysOf = (x) => (x ? Object.keys(x).join(',') : 'null');

const LFK = '层,核心问题,判据,边界';
const LFE = '层,核心问题,判据,边界,说明';
const EXK = 'no,question,answer,keyPoint';
const TK = '术语,定义,要点,注意';
const NK = '对象,数值,含义,注意';
const TPK = 'q,a,why,ok';
const Q4K = '对象,依据,要点,注意';

const lf = (q, layer, kws) => {
  const r = M.layerOf(q);
  ok(r != null, `layerOf(${q}) 非空`);
  eq(r && r['层'], layer, `layerOf(${q}) 层名`);
  eq(keysOf(r), LFK, `layerOf(${q}) 字段集`);
  for (const k of kws) has(r && r['判据'], k, `layerOf(${q}) 判据含 ${k}`);
};
const lfe = (q, hintSub) => {
  const r = M.layerOf(q);
  eq(keysOf(r), LFE, `layerOf(${q}) EMPTY 字段集`);
  has(r && r['说明'], hintSub, `layerOf(${q}) 说明含 ${hintSub}`);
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
  ok(r != null, `${fn}(${q}) 非空`);
  eq(keysOf(r), fields, `${fn}(${q}) 字段集`);
  for (const [f, k] of kws) has(r && r[f], k, `${fn}(${q}).${f} 含 ${k}`);
};
const fnEmpty = (fn, q, fields, hintSub) => {
  const r = M[fn](q);
  eq(keysOf(r), fields + ',说明', `${fn}(${q}) EMPTY 字段集`);
  has(r && r['说明'], hintSub, `fnEmpty 说明含 ${hintSub}`);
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

// ══════ 板块 0 导出清单与函数类型 ══════
eq(M.Q4F.join(','), Q4K, 'Q4F 内容');
eq(M.LFF.join(','), LFK, 'LFF 内容');
eq(M.TF.join(','), TK, 'TF 内容');
eq(M.NMF.join(','), NK, 'NMF 内容');
ok(Array.isArray(M.Q4F) && M.Q4F.length === 4, 'Q4F 长度 4');
ok(Array.isArray(M.LFF) && M.LFF.length === 4, 'LFF 长度 4');
ok(Array.isArray(M.TF) && M.TF.length === 4, 'TF 长度 4');
ok(Array.isArray(M.NMF) && M.NMF.length === 4, 'NMF 长度 4');

eq(Object.keys(M).length, 95, '导出总数 95');
eq(Object.keys(M).filter((k) => typeof M[k] === 'function').length, 38, '函数 38 个');
eq(Object.keys(M).filter((k) => typeof M[k] !== 'function').length, 57, '非函数 57 个');

const COVER = [
  M.expPurposeOf, M.expSetupOf, M.expStepsOf, M.expTableOf, M.expDataOf, M.expGraphOf,
  M.uniformAccelOf, M.uniformAccelClassOf, M.vtLineOf, M.vtRelationOf, M.vtRelationDeriveOf,
  M.vtExample1Of, M.vtExample2Of, M.areaDisplacementOf, M.xtRelationOf, M.xvRelationOf,
  M.threeFormulasOf, M.xtExample1Of, M.xtExample2Of, M.xtExample3Of, M.microDeriveOf,
  M.aristotleOf, M.galileoLogicOf, M.newtonTubeOf, M.freeFallOf, M.gAccelOf, M.gTableOf,
  M.freeFallFormulaOf, M.freeFallPhoneOf, M.galileoMethodOf, M.stseGalileoOf,
  M.chapterSummaryOf, M.crossLayerOf, M.layerOf, M.termOf, M.numberOf, M.trapOf, M.exerciseOf,
];
eq(COVER.length, 38, '覆盖率锚点 38 个');
for (const f of COVER) eq(typeof f, 'function', '覆盖率锚点是函数');

const COVER_OBJ = [
  M.Q4F, M.LFF, M.TF, M.NMF, M.LAYERS, M.UNIT_OPENING, M.UNIT_SKELETON, M.CONCEPT_MAP,
  M.S1_INTRO, M.S2_INTRO, M.S3_INTRO, M.S4_INTRO,
  M.EXP_PURPOSE, M.EXP_SETUP, M.EXP_STEPS, M.EXP_TABLE, M.EXP_DATA, M.EXP_GRAPH, M.S1_EXERCISES,
  M.UNIFORM_ACCEL, M.UNIFORM_ACCEL_CLASS, M.VT_LINE, M.VT_RELATION, M.VT_RELATION_DERIVE,
  M.VT_EXAMPLE1, M.VT_EXAMPLE2, M.AREA_DISPLACEMENT, M.XT_RELATION, M.XV_RELATION,
  M.THREE_FORMULAS, M.XT_EXAMPLE1, M.XT_EXAMPLE2, M.XT_EXAMPLE3, M.MICRO_DERIVE,
  M.S2_EXERCISES, M.S3_EXERCISES,
  M.ARISTOTLE, M.GALILEO_LOGIC, M.NEWTON_TUBE, M.FREE_FALL, M.G_ACCEL, M.G_TABLE,
  M.FREE_FALL_FORMULA, M.FREE_FALL_PHONE, M.GALILEO_METHOD, M.STSE_GALILEO, M.S4_EXERCISES,
  M.CHAPTER_SUMMARY, M.CROSS_LAYER, M.REVIEW_A, M.REVIEW_B,
  M.TERM_LIST, M.NUM_LIST, M.TRAPS_EXP, M.TRAPS_FORMULA, M.TRAPS_FREE, M.TRAPS,
];
eq(COVER_OBJ.length, 57, '对象覆盖率锚点 57 个');
for (const o of COVER_OBJ) ok(o != null && typeof o === 'object', '对象覆盖率锚点存在');

// ══════ 板块 1 章扉页与骨架 ══════
eq(M.LAYERS.length, 3, 'LAYERS 三条');
eq(M.LAYERS.map((x) => x['层']).join(','), '探究层,规律层,特例层', 'LAYERS 层名顺序');
for (let i = 0; i < M.LAYERS.length; i++) {
  eq(keysOf(M.LAYERS[i]), LFK, `LAYERS[${i}] 字段集`);
  nonEmpty(M.LAYERS[i]['核心问题'], `LAYERS[${i}] 核心问题`);
  nonEmpty(M.LAYERS[i]['判据'], `LAYERS[${i}] 判据`);
  nonEmpty(M.LAYERS[i]['边界'], `LAYERS[${i}] 边界`);
}
has(M.LAYERS[0]['核心问题'], '匀变速', '探究层核心问题');
has(M.LAYERS[0]['判据'], '打点计时器', '探究层判据含 打点计时器');
has(M.LAYERS[0]['判据'], '纸带', '探究层判据含 纸带');
has(M.LAYERS[0]['判据'], 'v-t图像', '探究层判据含 v-t图像');
has(M.LAYERS[1]['核心问题'], '公式', '规律层核心问题');
has(M.LAYERS[1]['判据'], '三个公式', '规律层判据含 三个公式');
has(M.LAYERS[1]['判据'], '梯形', '规律层判据含 梯形');
has(M.LAYERS[1]['判据'], '微元', '规律层判据含 微元');
has(M.LAYERS[2]['核心问题'], '自由落体', '特例层核心问题');
has(M.LAYERS[2]['判据'], '重力加速度', '特例层判据含 重力加速度');
has(M.LAYERS[2]['判据'], '伽利略', '特例层判据含 伽利略');

eq(keysOf(M.UNIT_OPENING), '章,名称,册,书页,pdf页,引言,问题,sections,说明', 'UNIT_OPENING 字段集');
eq(M.UNIT_OPENING['章'], '第二章', 'UNIT_OPENING 章');
eq(M.UNIT_OPENING['名称'], '匀变速直线运动的研究', 'UNIT_OPENING 名称');
eq(M.UNIT_OPENING['册'], '必修第一册', 'UNIT_OPENING 册');
eq(M.UNIT_OPENING['书页'], 35, 'UNIT_OPENING 书页');
eq(M.UNIT_OPENING['pdf页'], 40, 'UNIT_OPENING pdf页');
has(M.UNIT_OPENING['引言'], '430 km/h', 'UNIT_OPENING 引言含 430 km/h');
has(M.UNIT_OPENING['引言'], '33 km', 'UNIT_OPENING 引言含 33 km');
has(M.UNIT_OPENING['引言'], '7 min 30 s', 'UNIT_OPENING 引言含 7 min 30 s');
has(M.UNIT_OPENING['引言'], '30 s', 'UNIT_OPENING 引言含 30 s');
has(M.UNIT_OPENING['问题'], '规律', 'UNIT_OPENING 问题含 规律');
eq(M.UNIT_OPENING['sections'].length, 4, 'UNIT_OPENING 四节');
has(M.UNIT_OPENING['sections'][0], '2.1', '节 2.1');
has(M.UNIT_OPENING['sections'][0], '探究小车', '节 2.1 标题');
has(M.UNIT_OPENING['sections'][1], '2.2', '节 2.2');
has(M.UNIT_OPENING['sections'][2], '2.3', '节 2.3');
has(M.UNIT_OPENING['sections'][3], '2.4', '节 2.4');
has(M.UNIT_OPENING['sections'][3], '自由落体', '节 2.4 自由落体');
has(M.UNIT_OPENING['说明'], '实验探究', 'UNIT_OPENING 说明含 实验探究');

eq(keysOf(M.UNIT_SKELETON), '章,三层,节归属,合并依据,单一判据', 'UNIT_SKELETON 字段集');
eq(M.UNIT_SKELETON['章'], '第二章', 'UNIT_SKELETON 章');
eq(M.UNIT_SKELETON['三层'].join(','), '探究层,规律层,特例层', 'UNIT_SKELETON 三层');
eq(M.UNIT_SKELETON['节归属'].length, 3, 'UNIT_SKELETON 节归属三条');
has(M.UNIT_SKELETON['节归属'][0], '2.1', '节归属 2.1');
has(M.UNIT_SKELETON['节归属'][1], '2.2', '节归属 2.2');
has(M.UNIT_SKELETON['节归属'][1], '2.3', '节归属 2.3');
has(M.UNIT_SKELETON['节归属'][2], '2.4', '节归属 2.4');
has(M.UNIT_SKELETON['合并依据'], '消去时间 t', '合并依据含 消去时间 t');
has(M.UNIT_SKELETON['合并依据'], '初速度为 0 的匀加速直线运动', '合并依据含 自由落体原文');
has(M.UNIT_SKELETON['合并依据'], 'v² − v0² = 2ax', '合并依据含 第三个式子');
has(M.UNIT_SKELETON['单一判据'], 'v0', '单一判据含 v0');
has(M.UNIT_SKELETON['单一判据'], 'v = v0 + at', '单一判据含 速度公式');
has(M.UNIT_SKELETON['单一判据'], '½at²', '单一判据含 位移公式');
has(M.UNIT_SKELETON['单一判据'], '2ax', '单一判据含 速度位移式');

eq(keysOf(M.CONCEPT_MAP), '核心量,三个公式,依据,注意', 'CONCEPT_MAP 字段集');
eq(M.CONCEPT_MAP['核心量'].length, 5, 'CONCEPT_MAP 五个核心量');
has(M.CONCEPT_MAP['核心量'][0], 'v0', '核心量 v0');
has(M.CONCEPT_MAP['核心量'][1], 'v 末速度', '核心量 v');
has(M.CONCEPT_MAP['核心量'][2], 'a 加速度', '核心量 a');
has(M.CONCEPT_MAP['核心量'][3], 't 时间', '核心量 t');
has(M.CONCEPT_MAP['核心量'][4], 'x 位移', '核心量 x');
eq(M.CONCEPT_MAP['三个公式'].length, 3, 'CONCEPT_MAP 三个公式');
has(M.CONCEPT_MAP['三个公式'][0], '不含 x', '公式一不含 x');
has(M.CONCEPT_MAP['三个公式'][1], '不含 v', '公式二不含 v');
has(M.CONCEPT_MAP['三个公式'][2], '不含 t', '公式三不含 t');
has(M.CONCEPT_MAP['注意'], '正方向', 'CONCEPT_MAP 注意含 正方向');
has(M.CONCEPT_MAP['注意'], '矢量式', 'CONCEPT_MAP 注意含 矢量式');

objOf('S1_INTRO', Q4K, [['对象', '2.1'], ['依据', '表格'], ['要点', '四步'], ['注意', '起点']]);
objOf('S2_INTRO', Q4K, [['对象', '2.2'], ['依据', 'C919'], ['要点', 'v = v0 + at'], ['注意', '正负号']]);
objOf('S3_INTRO', Q4K, [['对象', '2.3'], ['依据', '面积'], ['要点', '联立'], ['注意', '微元法']]);
objOf('S4_INTRO', Q4K, [['对象', '2.4'], ['依据', '亚里士多德'], ['要点', '重力加速度'], ['注意', '初速度为 0']]);

// ══════ 板块 2 探究层 2.1 ══════
objOf('EXP_PURPOSE', Q4K, [['对象', '实验目的'], ['依据', '槽码'], ['要点', 'v-t'], ['注意', '不预设结论']]);
objOf('EXP_SETUP', Q4K, [['对象', '实验装置'], ['依据', '限位孔'], ['要点', '槽码'], ['注意', '平行']]);
objOf('EXP_STEPS', Q4K, [['对象', '实验步骤'], ['依据', '启动计时器'], ['要点', '再做两次'], ['注意', '漏打点']]);
objOf('EXP_TABLE', Q4K, [['对象', '表 1'], ['依据', '0 到 6'], ['要点', '空白'], ['注意', '0.1 s']]);
objOf('EXP_DATA', Q4K, [['对象', '数据的处理'], ['依据', '平均速度'], ['要点', '描点'], ['注意', '拟合']]);
objOf('EXP_GRAPH', Q4K, [['对象', 'v-t'], ['依据', '直角坐标系'], ['要点', '倾斜的直线'], ['注意', '两侧']]);
checkEx(M.S1_EXERCISES, 'S1_EXERCISES', 2);
has(M.S1_EXERCISES[0].question, '纸带', 'S1-1 题干含 纸带');
has(M.S1_EXERCISES[0].question, '0.1 s', 'S1-1 题干含 0.1 s');
has(M.S1_EXERCISES[0].answer, '正比于', 'S1-1 答案含 正比于');
has(M.S1_EXERCISES[0].keyPoint, '纸条', 'S1-1 要点含 纸条');
has(M.S1_EXERCISES[1].question, '54', 'S1-2 题干含 54');
has(M.S1_EXERCISES[1].question, '86', 'S1-2 题干含 86');
has(M.S1_EXERCISES[1].answer, '3.6', 'S1-2 答案含 3.6');
has(M.S1_EXERCISES[1].answer, '15.0', 'S1-2 答案含 15.0');
has(M.S1_EXERCISES[1].answer, '23.9', 'S1-2 答案含 23.9');

// ══════ 板块 3 规律层 2.2 与 2.3 ══════
objOf('UNIFORM_ACCEL', Q4K, [['对象', '匀变速直线运动'], ['依据', 'C919'], ['依据', 'Δv'], ['要点', '加速度不变'], ['注意', '轨迹是直线']]);
objOf('UNIFORM_ACCEL_CLASS', Q4K, [['对象', '匀加速'], ['依据', '均匀增加'], ['要点', '同向'], ['注意', '正负号']]);
objOf('VT_LINE', Q4K, [['对象', 'v-t'], ['依据', '2.2-1'], ['要点', '斜率'], ['注意', '2.2-3']]);
objOf('VT_RELATION', Q4K, [['对象', '速度与时间'], ['依据', 'v = v0 + at'], ['要点', 'Δv'], ['注意', '初速度']]);
objOf('VT_RELATION_DERIVE', Q4K, [['对象', '推导'], ['依据', '单位时间内速度的变化量'], ['要点', '斜率'], ['注意', '由图读式']]);
objOf('VT_EXAMPLE1', Q4K, [['对象', '例题'], ['依据', '36 km/h'], ['要点', '16 m/s'], ['要点', '2.67 s'], ['注意', '坐标系']]);
objOf('VT_EXAMPLE2', Q4K, [['对象', '刹车'], ['依据', '2.2-2'], ['要点', '−6 m/s²'], ['注意', '正方向']]);
objOf('AREA_DISPLACEMENT', Q4K, [['对象', '面积'], ['依据', '梯形面积'], ['要点', '½(v0 + v)t'], ['注意', '任意形状']]);
objOf('XT_RELATION', Q4K, [['对象', '位移与时间'], ['依据', 'v0t + ½at²'], ['要点', '简化为'], ['注意', 'x − x0']]);
objOf('XV_RELATION', Q4K, [['对象', '速度与位移'], ['依据', '消去时间 t'], ['要点', '不含时间'], ['注意', '推论']]);
objOf('THREE_FORMULAS', Q4K, [['对象', '三个公式'], ['依据', '联立'], ['要点', '不含 x'], ['要点', '不含 v'], ['要点', '不含 t'], ['注意', '哪个量']]);
objOf('XT_EXAMPLE1', Q4K, [['对象', '舰载机'], ['依据', '25 m/s²'], ['要点', '96 m'], ['注意', '初速度、加速度、时间']]);
objOf('XT_EXAMPLE2', Q4K, [['对象', '着舰'], ['依据', '80 m/s'], ['要点', '−32 m/s²'], ['要点', '100 m'], ['注意', '½v0t']]);
objOf('XT_EXAMPLE3', Q4K, [['对象', '动车'], ['依据', '126 km/h'], ['要点', '−0.167 m/s²'], ['要点', '674 m'], ['注意', '不涉及时间']]);
objOf('MICRO_DERIVE', Q4K, [['对象', '位移公式'], ['依据', '2.3-4'], ['注意', '微元法'], ['注意', '另一种推导']]);
checkEx(M.S2_EXERCISES, 'S2_EXERCISES', 4);
has(M.S2_EXERCISES[0].question, '36 km/h', 'S2-1 题干含 36 km/h');
has(M.S2_EXERCISES[0].answer, '25 s', 'S2-1 答案含 25 s');
has(M.S2_EXERCISES[1].question, '72 km/h', 'S2-2 题干含 72 km/h');
has(M.S2_EXERCISES[1].answer, '8 m/s', 'S2-2 答案含 8 m/s');
has(M.S2_EXERCISES[2].question, '嫦娥三号', 'S2-3 题干含 嫦娥三号');
has(M.S2_EXERCISES[2].answer, '3.6 m/s', 'S2-3 答案含 3.6 m/s');
has(M.S2_EXERCISES[3].question, '2.2-6', 'S2-4 题干含 2.2-6');
has(M.S2_EXERCISES[3].answer, '方向相同', 'S2-4 答案含 方向相同');
has(M.S2_EXERCISES[3].answer, '方向相反', 'S2-4 答案含 方向相反');
checkEx(M.S3_EXERCISES, 'S3_EXERCISES', 6);
has(M.S3_EXERCISES[0].answer, '390 m', 'S3-1 答案含 390 m');
has(M.S3_EXERCISES[0].answer, '16 m/s', 'S3-1 答案含 16 m/s');
has(M.S3_EXERCISES[1].answer, '−4 m/s²', 'S3-2 答案含 −4 m/s²');
has(M.S3_EXERCISES[1].answer, '40.5 m', 'S3-2 答案含 40.5 m');
has(M.S3_EXERCISES[1].keyPoint, '是否已经停下', 'S3-2 要点含 是否已经停下');
has(M.S3_EXERCISES[2].answer, '位移之比', 'S3-3 答案含 位移之比');
has(M.S3_EXERCISES[3].question, '滑跃式', 'S3-4 题干含 滑跃式');
has(M.S3_EXERCISES[3].answer, '54.4', 'S3-4 答案含 54.4');
has(M.S3_EXERCISES[4].question, '神舟五号', 'S3-5 题干含 神舟五号');
has(M.S3_EXERCISES[4].answer, '41.7', 'S3-5 答案含 41.7');
has(M.S3_EXERCISES[5].question, '磨痕', 'S3-6 题干含 磨痕');
has(M.S3_EXERCISES[5].answer, '15 m/s', 'S3-6 答案含 15 m/s');

// ══════ 板块 4 特例层 2.4 ══════
objOf('ARISTOTLE', Q4K, [['对象', '亚里士多德'], ['依据', '两千年'], ['要点', '空气阻力'], ['注意', '未经检验']]);
objOf('GALILEO_LOGIC', Q4K, [['对象', '伽利略'], ['依据', '捆在一起'], ['要点', '矛盾'], ['注意', '否定']]);
objOf('NEWTON_TUBE', Q4K, [['对象', '牛顿管'], ['依据', '羽毛'], ['要点', '空气阻力'], ['注意', '控制变量']]);
objOf('FREE_FALL', Q4K, [['对象', '自由落体运动'], ['依据', '只在重力作用下'], ['要点', '初速度为零'], ['注意', '都适用于自由落体运动']]);
objOf('G_ACCEL', Q4K, [['对象', '自由落体加速度'], ['依据', '都相同'], ['要点', '竖直向下'], ['要点', '两极最大'], ['注意', '9.80665']]);
objOf('G_TABLE', Q4K, [['对象', '重力加速度'], ['依据', '9.780'], ['依据', '9.832'], ['要点', '单调增大'], ['注意', '9.794']]);
objOf('FREE_FALL_FORMULA', Q4K, [['对象', '自由落体'], ['依据', 'v0 = 0'], ['依据', 'v = gt'], ['依据', '½gt²'], ['注意', '2gx']]);
objOf('FREE_FALL_PHONE', Q4K, [['对象', '手机'], ['依据', '做一做'], ['要点', '−10 m/s²'], ['注意', '坐标轴']]);
objOf('GALILEO_METHOD', Q4K, [['对象', '伽利略'], ['依据', '冲淡'], ['要点', '外推'], ['注意', '方法论']]);
objOf('STSE_GALILEO', Q4K, [['对象', 'STSE'], ['依据', '教会'], ['要点', '社会条件'], ['注意', '没有']]);
checkEx(M.S4_EXERCISES, 'S4_EXERCISES', 6);
has(M.S4_EXERCISES[0].question, '纸片', 'S4-1 题干含 纸片');
has(M.S4_EXERCISES[1].question, '5 m', 'S4-2 题干含 5 m');
has(M.S4_EXERCISES[1].answer, '0.23 s', 'S4-2 答案含 0.23 s');
has(M.S4_EXERCISES[2].question, '2.5 s', 'S4-3 题干含 2.5 s');
has(M.S4_EXERCISES[2].answer, '偏大', 'S4-3 答案含 偏大');
has(M.S4_EXERCISES[3].answer, '0.01 s', 'S4-4 答案含 0.01 s');
has(M.S4_EXERCISES[4].answer, '9.8 m/s²', 'S4-5 答案含 9.8 m/s²');
has(M.S4_EXERCISES[4].question, '19.6', 'S4-5 题干含 19.6');
has(M.S4_EXERCISES[5].answer, '根号', 'S4-6 答案含 根号');

// ══════ 板块 5 跨层与复习 ══════
objOf('CROSS_LAYER', Q4K, [['对象', '三层'], ['依据', '探究层'], ['要点', '加速度'], ['注意', '判层']]);
const CSK = '节,书页,导语,方法,概念梳理,实验工具,研究方法,态度责任,注意';
eq(keysOf(M.CHAPTER_SUMMARY), CSK, 'CHAPTER_SUMMARY 字段集');
eq(M.CHAPTER_SUMMARY['书页'], 55, 'CHAPTER_SUMMARY 书页');
has(M.CHAPTER_SUMMARY['导语'], '实验', 'CHAPTER_SUMMARY 导语含 实验');
eq(M.CHAPTER_SUMMARY['方法'].length, 3, 'CHAPTER_SUMMARY 方法三条');
has(M.CHAPTER_SUMMARY['方法'][0], '斜率', '方法一含 斜率');
has(M.CHAPTER_SUMMARY['方法'][1], '面积', '方法二含 面积');
has(M.CHAPTER_SUMMARY['方法'][2], '公式', '方法三含 公式');
eq(M.CHAPTER_SUMMARY['概念梳理'].length, 5, 'CHAPTER_SUMMARY 概念五条');
has(M.CHAPTER_SUMMARY['概念梳理'][2], '自由落体', '概念三含 自由落体');
eq(M.CHAPTER_SUMMARY['实验工具'].length, 6, 'CHAPTER_SUMMARY 工具六条');
has(M.CHAPTER_SUMMARY['实验工具'][0], '打点计时器', '工具含 打点计时器');
has(M.CHAPTER_SUMMARY['实验工具'][4], '频闪', '工具含 频闪');
eq(M.CHAPTER_SUMMARY['研究方法'].length, 3, 'CHAPTER_SUMMARY 研究方法三条');
has(M.CHAPTER_SUMMARY['研究方法'][2], '微元', '研究方法含 微元');
has(M.CHAPTER_SUMMARY['态度责任'], '伽利略', 'CHAPTER_SUMMARY 态度含 伽利略');
has(M.CHAPTER_SUMMARY['注意'], '没有', 'CHAPTER_SUMMARY 注意说明无小结页');
checkEx(M.REVIEW_A, 'REVIEW_A', 6);
has(M.REVIEW_A[0].question, '30 m', 'RA-1 题干含 30 m');
has(M.REVIEW_A[0].answer, '40 m', 'RA-1 答案含 40 m');
has(M.REVIEW_A[0].answer, '不能', 'RA-1 答案含 不能');
has(M.REVIEW_A[1].answer, '20 m', 'RA-2 答案含 20 m');
has(M.REVIEW_A[2].answer, '45 m', 'RA-3 答案含 45 m');
has(M.REVIEW_A[2].answer, '10 m/s', 'RA-3 答案含 10 m/s');
has(M.REVIEW_A[2].answer, '25 m', 'RA-3 答案含 25 m');
has(M.REVIEW_A[3].question, '2-1', 'RA-4 题干含 2-1');
has(M.REVIEW_A[3].answer, '0.1 s', 'RA-4 答案含 0.1 s');
has(M.REVIEW_A[4].answer, '55 m/s', 'RA-5 答案含 55 m/s');
has(M.REVIEW_A[4].answer, '265 m', 'RA-5 答案含 265 m');
has(M.REVIEW_A[5].answer, '1 : 4 : 9', 'RA-6 答案含 1:4:9');
has(M.REVIEW_A[5].answer, '1 : 3 : 5', 'RA-6 答案含 1:3:5');
has(M.REVIEW_A[5].answer, 'aT²', 'RA-6 答案含 aT²');
checkEx(M.REVIEW_B, 'REVIEW_B', 6);
has(M.REVIEW_B[0].answer, '15 m/s', 'RB-1 答案含 15 m/s');
has(M.REVIEW_B[1].question, '3/5', 'RB-2 题干含 3/5');
has(M.REVIEW_B[1].answer, '24 m/s', 'RB-2 答案含 24 m/s');
has(M.REVIEW_B[2].question, '26 m', 'RB-3 题干含 26 m');
has(M.REVIEW_B[2].answer, '98 m', 'RB-3 答案含 98 m');
has(M.REVIEW_B[3].answer, '0.01 s', 'RB-4 答案含 0.01 s');
has(M.REVIEW_B[3].answer, '20 m', 'RB-4 答案含 20 m');
has(M.REVIEW_B[4].question, '20 块', 'RB-5 题干含 20 块');
has(M.REVIEW_B[5].answer, '27 s', 'RB-6 答案含 27 s');
has(M.REVIEW_B[5].answer, '225 m', 'RB-6 答案含 225 m');

// ══════ 板块 6 查询函数 ══════
const OBJFNS = [
  'expPurposeOf', 'expSetupOf', 'expStepsOf', 'expTableOf', 'expDataOf', 'expGraphOf',
  'uniformAccelOf', 'uniformAccelClassOf', 'vtLineOf', 'vtRelationOf', 'vtRelationDeriveOf',
  'vtExample1Of', 'vtExample2Of', 'areaDisplacementOf', 'xtRelationOf', 'xvRelationOf',
  'threeFormulasOf', 'xtExample1Of', 'xtExample2Of', 'xtExample3Of', 'microDeriveOf',
  'aristotleOf', 'galileoLogicOf', 'newtonTubeOf', 'freeFallOf', 'gAccelOf', 'gTableOf',
  'freeFallFormulaOf', 'freeFallPhoneOf', 'galileoMethodOf', 'stseGalileoOf',
  'chapterSummaryOf', 'crossLayerOf',
];
for (const fn of OBJFNS) fnNull(fn);
eq(OBJFNS.length, 33, '对象函数 33 个');
for (const fn of OBJFNS) eq(typeof M[fn], 'function', `${fn} 是函数`);

fnObj('expPurposeOf', '实验目的', Q4K, [['对象', '实验目的']]);
fnObj('expSetupOf', '实验装置', Q4K, [['对象', '实验装置']]);
fnObj('expStepsOf', '实验步骤', Q4K, [['对象', '实验步骤']]);
fnObj('expTableOf', '位置编号', Q4K, [['对象', '表 1']]);
fnObj('expDataOf', '数据处理', Q4K, [['对象', '数据的处理']]);
fnObj('expGraphOf', '描点', Q4K, [['对象', 'v-t']]);
fnObj('uniformAccelOf', '匀变速直线运动', Q4K, [['对象', '匀变速直线运动']]);
fnObj('uniformAccelClassOf', '匀减速', Q4K, [['对象', '匀加速']]);
fnObj('vtLineOf', '斜率不变', Q4K, [['对象', 'v-t']]);
fnObj('vtRelationOf', '速度公式', Q4K, [['对象', '速度与时间']]);
fnObj('vtRelationDeriveOf', '推导', Q4K, [['对象', '推导']]);
fnObj('vtExample1Of', '36km/h', Q4K, [['对象', '例题']]);
fnObj('vtExample2Of', '一维坐标系', Q4K, [['对象', '刹车']]);
fnObj('areaDisplacementOf', '梯形', Q4K, [['对象', '面积']]);
fnObj('xtRelationOf', '位移公式', Q4K, [['对象', '位移与时间']]);
fnObj('xvRelationOf', '2ax', Q4K, [['对象', '速度与位移']]);
fnObj('threeFormulasOf', '三个公式', Q4K, [['对象', '三个公式']]);
fnObj('xtExample1Of', '舰载机', Q4K, [['对象', '舰载机']]);
fnObj('xtExample2Of', '着舰', Q4K, [['对象', '着舰']]);
fnObj('xtExample3Of', '动车', Q4K, [['对象', '动车']]);
fnObj('microDeriveOf', '微元', Q4K, [['对象', '位移公式']]);
fnObj('aristotleOf', '亚里士多德', Q4K, [['对象', '亚里士多德']]);
fnObj('galileoLogicOf', '捆在一起', Q4K, [['对象', '伽利略']]);
fnObj('newtonTubeOf', '牛顿管', Q4K, [['对象', '牛顿管']]);
fnObj('freeFallOf', '自由落体', Q4K, [['对象', '自由落体运动']]);
fnObj('gAccelOf', '重力加速度', Q4K, [['对象', '自由落体加速度']]);
fnObj('gTableOf', '赤道', Q4K, [['对象', '重力加速度']]);
fnObj('freeFallFormulaOf', 'v=gt', Q4K, [['对象', '自由落体']]);
fnObj('freeFallPhoneOf', '传感器', Q4K, [['对象', '手机']]);
fnObj('galileoMethodOf', '斜面', Q4K, [['对象', '伽利略']]);
fnObj('stseGalileoOf', 'STSE', Q4K, [['对象', 'STSE']]);
fnObj('chapterSummaryOf', '本章小结', CSK, [['导语', '实验']]);
fnObj('crossLayerOf', '三层', Q4K, [['对象', '三层']]);

fnEmpty('expPurposeOf', 'zzzz', Q4K, '实验目的');
fnEmpty('expSetupOf', 'zzzz', Q4K, '装置');
fnEmpty('expStepsOf', 'zzzz', Q4K, '实验步骤');
fnEmpty('expTableOf', 'zzzz', Q4K, '表 1');
fnEmpty('expDataOf', 'zzzz', Q4K, '瞬时速度');
fnEmpty('expGraphOf', 'zzzz', Q4K, 'v-t');
fnEmpty('uniformAccelOf', 'zzzz', Q4K, '匀变速直线运动');
fnEmpty('uniformAccelClassOf', 'zzzz', Q4K, '匀加速');
fnEmpty('vtLineOf', 'zzzz', Q4K, 'v-t 图像');
fnEmpty('vtRelationOf', 'zzzz', Q4K, '速度与时间的关系式');
fnEmpty('vtRelationDeriveOf', 'zzzz', Q4K, '速度公式');
fnEmpty('vtExample1Of', 'zzzz', Q4K, '36 km/h');
fnEmpty('vtExample2Of', 'zzzz', Q4K, '坐标系');
fnEmpty('areaDisplacementOf', 'zzzz', Q4K, '面积');
fnEmpty('xtRelationOf', 'zzzz', Q4K, '位移与时间的关系式');
fnEmpty('xvRelationOf', 'zzzz', Q4K, '速度与位移的关系式');
fnEmpty('threeFormulasOf', 'zzzz', Q4K, '三个公式');
fnEmpty('xtExample1Of', 'zzzz', Q4K, '舰载机');
fnEmpty('xtExample2Of', 'zzzz', Q4K, '着舰');
fnEmpty('xtExample3Of', 'zzzz', Q4K, '动车');
fnEmpty('microDeriveOf', 'zzzz', Q4K, '微元法');
fnEmpty('aristotleOf', 'zzzz', Q4K, '亚里士多德');
fnEmpty('galileoLogicOf', 'zzzz', Q4K, '伽利略');
fnEmpty('newtonTubeOf', 'zzzz', Q4K, '牛顿管');
fnEmpty('freeFallOf', 'zzzz', Q4K, '自由落体运动');
fnEmpty('gAccelOf', 'zzzz', Q4K, '重力加速度');
fnEmpty('gTableOf', 'zzzz', Q4K, 'g');
fnEmpty('freeFallFormulaOf', 'zzzz', Q4K, '自由落体');
fnEmpty('freeFallPhoneOf', 'zzzz', Q4K, '手机');
fnEmpty('galileoMethodOf', 'zzzz', Q4K, '斜面');
fnEmpty('stseGalileoOf', 'zzzz', Q4K, '科学与社会');
fnEmpty('chapterSummaryOf', 'zzzz', CSK, '本章小结');
fnEmpty('crossLayerOf', 'zzzz', Q4K, '三层');

lf('打点计时器', '探究层', ['打点计时器', '纸带']);
lf('计数点', '探究层', ['计数点']);
lf('槽码', '探究层', ['槽码']);
lf('小车', '探究层', ['小车']);
lf('v-t图像', '探究层', ['v-t图像']);
lf('描点', '探究层', ['描点']);
lf('拟合', '探究层', ['拟合']);
lf('趋势线', '探究层', ['趋势线']);
lf('倾斜的直线', '探究层', ['倾斜的直线']);
lf('加速度不变', '探究层', ['加速度不变']);
lf('匀变速', '规律层', ['匀变速']);
lf('面积', '规律层', ['面积']);
lf('梯形', '规律层', ['梯形']);
lf('微元', '规律层', ['微元']);
lf('分割', '规律层', ['分割']);
lf('求和', '规律层', ['求和']);
lf('速度与时间的关系', '规律层', ['速度与时间的关系']);
lf('位移与时间的关系', '规律层', ['位移与时间的关系']);
lf('三个公式', '规律层', ['三个公式']);
lf('2ax', '规律层', ['2ax']);
lf('自由落体', '特例层', ['自由落体']);
lf('重力加速度', '特例层', ['重力加速度']);
lf('伽利略', '特例层', ['伽利略']);
lf('牛顿管', '特例层', ['牛顿管']);
lf('亚里士多德', '特例层', ['亚里士多德']);
lf('竖直向下', '特例层', ['竖直向下']);
lf('9.80665', '特例层', ['9.80665']);
lf('10m/s2', '特例层', ['10m/s2']);
lfe('zzzz', '探究层');
lfe('zzzz', '规律层');
lfe('zzzz', '特例层');
fnNull('layerOf');

fnNull('termOf');
eq(M.TERM_LIST.length, 38, 'TERM_LIST 38 条');
for (const t of M.TERM_LIST) {
  eq(keysOf(t), TK, `TERM ${t['术语']} 字段集`);
  nonEmpty(t['定义'], `TERM ${t['术语']} 定义`);
  nonEmpty(t['要点'], `TERM ${t['术语']} 要点`);
  nonEmpty(t['注意'], `TERM ${t['术语']} 注意`);
  eq(M.termOf(t['术语']), t, `termOf 精确命中 ${t['术语']}`);
}
eq(M.termOf('zzzz'), null, 'termOf 未命中 null');
eq(M.termOf('位移')['术语'], '位移', 'termOf 位移');
eq(M.termOf('速度与时间')['术语'], '速度与时间的关系式', 'termOf 二级匹配');
eq(M.termOf('位移是什么意思')['术语'], '位移', 'termOf 三级匹配');

fnNull('numberOf');
eq(M.NUM_LIST.length, 68, 'NUM_LIST 68 条');
for (const n of M.NUM_LIST) {
  eq(keysOf(n), NK, `NUM ${n['对象']} 字段集`);
  nonEmpty(n['数值'], `NUM ${n['对象']} 数值`);
  nonEmpty(n['含义'], `NUM ${n['对象']} 含义`);
  nonEmpty(n['注意'], `NUM ${n['对象']} 注意`);
  ok(!/^[0-9]/.test(n['对象']), `NUM ${n['对象']} 不以数值开头`);
  eq(M.numberOf(n['对象']), n, `numberOf 对象精确 ${n['对象']}`);
  ok(M.numberOf(n['数值']) != null, `numberOf 数值可查 ${n['数值']}`);
}
eq(M.numberOf('zzzz'), null, 'numberOf 未命中 null');
eq(M.numberOf('反应时间')['对象'], '反应时间', 'numberOf 一级对象');
eq(M.numberOf('120 m')['对象'], '晴天安全距离', 'numberOf 三级数值精确');
eq(M.numberOf('晴天安全距离是120m')['对象'], '晴天安全距离', 'numberOf 四级输入含对象');

fnNull('trapOf');
fnNull('exerciseOf');
for (const g of [[M.S1_EXERCISES, '2.1'], [M.S2_EXERCISES, '2.2'], [M.S3_EXERCISES, '2.3'], [M.S4_EXERCISES, '2.4'], [M.REVIEW_A, '复习A'], [M.REVIEW_B, '复习B']]) {
  for (const e of g[0]) eq(M.exerciseOf(`${g[1]}-${e.no}`), e, `exerciseOf ${g[1]}-${e.no}`);
}
eq(M.exerciseOf('2.5-1')['说明'] != null, true, 'exerciseOf 无此题号返回 EMPTY');
eq(M.exerciseOf('2.1-9')['说明'] != null, true, 'exerciseOf 题号超出范围返回 EMPTY');
eq(M.exerciseOf('纸带')['no'], 1, 'exerciseOf 关键词命中');
eq(M.exerciseOf('zzzz')['说明'] != null, true, 'exerciseOf 未命中 EMPTY');

// ══════ 板块 7 TRAPS ══════
eq(M.TRAPS_EXP.length, 30, 'TRAPS_EXP 30 条');
eq(M.TRAPS_FORMULA.length, 35, 'TRAPS_FORMULA 35 条');
eq(M.TRAPS_FREE.length, 35, 'TRAPS_FREE 35 条');
eq(M.TRAPS.length, 100, 'TRAPS 合计 100 条');
const cnt = (list, v) => list.filter((t) => t.a === v).length;
eq(cnt(M.TRAPS_EXP, '对'), 20, 'TRAPS_EXP 对 20');
eq(cnt(M.TRAPS_EXP, '错'), 10, 'TRAPS_EXP 错 10');
eq(cnt(M.TRAPS_FORMULA, '对'), 25, 'TRAPS_FORMULA 对 25');
eq(cnt(M.TRAPS_FORMULA, '错'), 10, 'TRAPS_FORMULA 错 10');
eq(cnt(M.TRAPS_FREE, '对'), 25, 'TRAPS_FREE 对 25');
eq(cnt(M.TRAPS_FREE, '错'), 10, 'TRAPS_FREE 错 10');
eq(cnt(M.TRAPS, '对'), 70, 'TRAPS 对 70');
eq(cnt(M.TRAPS, '错'), 30, 'TRAPS 错 30');

const seen = new Set();
for (let i = 0; i < M.TRAPS.length; i++) {
  const t = M.TRAPS[i];
  eq(keysOf(t), TPK, `TRAPS[${i}] 字段集`);
  ok(t.a === '对' || t.a === '错', `TRAPS[${i}] a 值合法`);
  ok(typeof t.why === 'string' && t.why.length >= 6, `TRAPS[${i}] why ≥6 字符`);
  eq(t.ok, t.a === '对', `TRAPS[${i}] ok 与 a 一致`);
  nonEmpty(t.q, `TRAPS[${i}] 题干非空`);
  ok(/[。？]$/.test(t.q), `TRAPS[${i}] 题干带句末标点`);
  ok(!t.q.includes("'") && !t.why.includes("'"), `TRAPS[${i}] 无单引号`);
  ok(!t.q.includes('\\') && !t.why.includes('\\'), `TRAPS[${i}] 无反斜杠`);
  const key = t.q.replace(/\s/g, '');
  ok(!seen.has(key), `TRAPS[${i}] 题干唯一`);
  seen.add(key);
  eq(M.trapOf(t.q), t, `TRAPS[${i}] trapOf 自命中`);
}
has(M.TRAPS_EXP[0].q, '打点计时器', 'TRAPS_EXP[0] 题干');
has(M.TRAPS_FORMULA[0].q, '倾斜的直线', 'TRAPS_FORMULA[0] 题干');
has(M.TRAPS_FREE[0].q, '自由落体', 'TRAPS_FREE[0] 题干');
eq(M.trapOf('打点计时器接交流电源'), M.TRAPS_EXP[0], 'trapOf 二级匹配');
eq(M.trapOf(M.TRAPS_EXP[0].q + '这句话对不对'), M.TRAPS_EXP[0], 'trapOf 三级匹配');
eq(M.trapOf('zzzz'), null, 'trapOf 未命中 null');

// ══════ 板块 8 汇总 ══════
console.log(`${pass} / ${pass + fails.length} 通过`);
if (fails.length) {
  console.log(fails.slice(0, 60).join('\n'));
  process.exit(1);
}
console.log('全部通过 ✔');
