import * as M from './phys_9_u20.mjs';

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
  has(r && r['说明'], hintSub, `${fn}(${q}) 说明含 ${hintSub}`);
};
const fnNull = (fn) => {
  eq(M[fn](''), null, `${fn} 空串 null`);
  eq(M[fn](null), null, `${fn} null`);
  eq(M[fn](undefined), null, `${fn} undefined`);
  eq(M[fn]('   '), null, `${fn} 纯空白`);
};

// ══════════ 板块 0：导出清单与函数类型 ══════════

const ALL_KEYS = Object.keys(M);
eq(ALL_KEYS.length, 84, '导出总数 84');
const FN_KEYS = ALL_KEYS.filter((k) => typeof M[k] === 'function');
const OBJ_KEYS = ALL_KEYS.filter((k) => typeof M[k] !== 'function');
eq(FN_KEYS.length, 33, '函数 33 个');
eq(OBJ_KEYS.length, 51, '对象 51 个');

eq(keysOf(M.Q4F), '0,1,2,3', 'Q4F 是 4 元数组');
eq(M.Q4F.join(','), '对象,依据,要点,注意', 'Q4F 内容');
eq(M.LFF.join(','), '层,核心问题,判据,边界', 'LFF 内容');
eq(M.TF.join(','), '术语,定义,要点,注意', 'TF 内容');
eq(M.NMF.join(','), '对象,数值,含义,注意', 'NMF 内容');

eq(M.LAYERS.length, 3, 'LAYERS 三条');
eq(M.LAYERS[0]['层'], '电磁互作层', 'LAYERS[0] 层名');
eq(M.LAYERS[1]['层'], '电生磁层', 'LAYERS[1] 层名');
eq(M.LAYERS[2]['层'], '磁场层', 'LAYERS[2] 层名');
for (const l of M.LAYERS) eq(keysOf(l), LFK, 'LAYERS 项字段集');

eq(M.S1_EXERCISES.length, 6, 'S1 六题');
eq(M.S2_EXERCISES.length, 6, 'S2 六题');
eq(M.S3_EXERCISES.length, 4, 'S3 四题');
eq(M.S4_EXERCISES.length, 5, 'S4 五题');
eq(M.S6_EXERCISES.length, 6, 'S6 六题');
eq(M.REVIEW_EXERCISES.length, 7, '复习七题');
eq(M.TERM_LIST.length, 38, 'TERM_LIST 38 条');
eq(M.NUM_LIST.length, 39, 'NUM_LIST 39 条');
eq(M.TRAPS_FIELD.length, 33, 'TRAPS_FIELD 33 条');
eq(M.TRAPS_EM.length, 34, 'TRAPS_EM 34 条');
eq(M.TRAPS_INTER.length, 33, 'TRAPS_INTER 33 条');
eq(M.TRAPS.length, 100, 'TRAPS 合并 100 条');

const COVER = [
  M.layerOf, M.magnetBasicOf, M.magnetHistoryOf, M.magneticFieldOf, M.fieldLineOf,
  M.geoFieldOf, M.magnetizeWayOf, M.magnetApplyOf, M.oerstedOf, M.currentFieldOf,
  M.solenoidOf, M.ampereRuleOf, M.electromagnetOf, M.emFactorOf, M.emAdvantageOf,
  M.emApplyOf, M.relayOf, M.relayUseOf, M.forceOnWireOf, M.coilRotateOf,
  M.commutatorOf, M.motorPartOf, M.motorEnergyOf, M.speakerOf, M.diyMotorOf,
  M.inductionOf, M.generatorOf, M.acDcOf, M.magRecordOf, M.exerciseOf,
  M.termOf, M.numberOf, M.trapOf,
];
eq(COVER.length, 33, '覆盖率锚点 33 个');
for (const f of COVER) eq(typeof f, 'function', '覆盖率锚点是函数');

const COVER_OBJ = [
  M.Q4F, M.LFF, M.TF, M.NMF, M.LAYERS,
  M.UNIT_OPENING, M.UNIT_SKELETON, M.CONCEPT_MAP, M.S1_INTRO, M.S2_INTRO, M.S3_INTRO,
  M.MAGNET_BASIC, M.MAGNET_HISTORY, M.MAGNETIC_FIELD, M.FIELD_LINES, M.GEO_FIELD,
  M.MAGNETIZE_WAY, M.MAGNET_APPLY,
  M.OERSTED, M.CURRENT_FIELD, M.SOLENOID, M.AMPERE_RULE, M.ELECTROMAGNET,
  M.EM_FACTORS, M.EM_ADVANTAGE, M.EM_APPLY, M.RELAY, M.RELAY_USE,
  M.FORCE_ON_WIRE, M.COIL_ROTATE, M.COMMUTATOR, M.MOTOR_PARTS, M.MOTOR_ENERGY,
  M.SPEAKER, M.DIY_MOTOR, M.INDUCTION, M.GENERATOR, M.AC_DC, M.MAG_RECORD,
  M.S1_EXERCISES, M.S2_EXERCISES, M.S3_EXERCISES, M.S4_EXERCISES, M.S6_EXERCISES,
  M.REVIEW_EXERCISES, M.TERM_LIST, M.NUM_LIST,
  M.TRAPS_FIELD, M.TRAPS_EM, M.TRAPS_INTER, M.TRAPS,
];
eq(COVER_OBJ.length, 51, '对象覆盖率锚点 51 个');
for (const o of COVER_OBJ) ok(o != null && typeof o === 'object', '对象覆盖率锚点存在');

// ══════════ 板块 1：章扉页与骨架 ══════════

objOf('UNIT_OPENING', 'book,chapter,title,intro,sections,page_start,page_end,note', [
  ['book', '人教版'],
  ['chapter', '第二十章'],
  ['title', '电与磁'],
  ['intro', '磁场'],
  ['note', '六节'],
]);
eq(M.UNIT_OPENING.sections.length, 6, '本章六节');
eq(M.UNIT_OPENING.sections[0], '第1节 磁现象 磁场', '第 1 节名');
eq(M.UNIT_OPENING.sections[2], '第3节 电磁铁 电磁继电器', '第 3 节名');
eq(M.UNIT_OPENING.sections[4], '第5节 跨学科实践：制作简易直流电动机', '第 5 节名');
eq(M.UNIT_OPENING.sections[5], '第6节 磁生电', '第 6 节名');
eq(M.UNIT_OPENING.page_start, 147, '起始书页 147');
eq(M.UNIT_OPENING.page_end, 174, '结束书页 174');

objOf('UNIT_SKELETON', 'chain,sections,singleCriterion,note', [
  ['chain', '电流产生磁场'],
  ['singleCriterion', '磁场从哪来'],
  ['note', '20.3'],
]);
eq(M.UNIT_SKELETON.sections.length, 3, '骨架三层');
has(M.UNIT_SKELETON.sections[0], '磁场层', '骨架第 1 层');
has(M.UNIT_SKELETON.sections[1], '电生磁层', '骨架第 2 层');
has(M.UNIT_SKELETON.sections[2], '电磁互作层', '骨架第 3 层');
has(M.UNIT_SKELETON.singleCriterion, '电流与磁场之间有没有力的作用', '单一判据含力的作用');
has(M.UNIT_SKELETON.singleCriterion, '已知的是哪两个方向', '单一判据含两个方向');

objOf('CONCEPT_MAP', 'center,branches,note', [
  ['center', '电与磁'],
  ['note', '三个模块'],
]);
eq(M.CONCEPT_MAP.branches.length, 3, '概念图三分支');
has(M.CONCEPT_MAP.branches[0], '磁场层', '分支 1 磁场层');
has(M.CONCEPT_MAP.branches[1], '电生磁层', '分支 2 电生磁层');
has(M.CONCEPT_MAP.branches[2], '电磁互作层', '分支 3 电磁互作层');

objOf('S1_INTRO', 'no,title,question,answer,moral', [
  ['no', '20.1'],
  ['title', '磁现象 磁场'],
  ['question', '推开'],
  ['answer', '磁场'],
]);
objOf('S2_INTRO', 'no,title,question,answer,moral', [
  ['no', '20.2-20.3'],
  ['title', '电磁铁'],
  ['answer', '奥斯特'],
  ['answer', '1820'],
]);
objOf('S3_INTRO', 'no,title,question,answer,moral', [
  ['no', '20.4-20.6'],
  ['title', '电动机'],
  ['answer', '切割磁感线'],
  ['moral', '电动机'],
]);

// ══════════ 板块 2：磁场层（20.1）══════════

objOf('MAGNET_BASIC', 'define,poles,interaction,magnetize,note', [
  ['define', '铁、钴、镍'],
  ['poles', '磁极'],
  ['poles', '南极'],
  ['interaction', '同名磁极相互排斥'],
  ['interaction', '异名磁极相互吸引'],
  ['magnetize', '磁化'],
  ['note', '中间最弱'],
]);
objOf('MAGNET_HISTORY', 'ancient,south,book,shen,note', [
  ['ancient', '春秋'],
  ['ancient', '天然磁铁矿石'],
  ['south', '司南'],
  ['book', '论衡'],
  ['book', '王充'],
  ['shen', '沈括'],
  ['shen', '400 多年'],
  ['note', '沈括'],
]);
objOf('MAGNETIC_FIELD', 'define,direction,exist,note', [
  ['define', '看不见摸不着'],
  ['define', '磁针偏转'],
  ['direction', '北极'],
  ['exist', '力的作用'],
  ['note', '不是南极'],
]);
objOf('FIELD_LINES', 'what,rule,direction,note', [
  ['what', '磁感线'],
  ['rule', '切线'],
  ['rule', '磁场方向'],
  ['direction', 'N 极出发'],
  ['direction', '回到 S 极'],
  ['note', '假想'],
]);
objOf('GEO_FIELD', 'what,shape,offset,shen,animal,note', [
  ['what', '地磁场'],
  ['shape', '条形磁体'],
  ['offset', '并不重合'],
  ['shen', '沈括'],
  ['animal', '绿海龟'],
  ['animal', '鸽子'],
  ['note', '地理北极'],
]);
objOf('MAGNETIZE_WAY', 'define,byMagnet,byCurrent,use,note', [
  ['define', '获得磁性'],
  ['byMagnet', '磁体附近'],
  ['byCurrent', '通电螺线管'],
  ['use', '指南针'],
  ['note', '现象'],
]);
objOf('MAGNET_APPLY', 'compass,animal,storage,note', [
  ['compass', '指南针'],
  ['animal', '鸽子'],
  ['storage', '硬盘'],
  ['note', '硬磁材料'],
]);

const checkEx = (list, name, n) => {
  eq(list.length, n, `${name} 题数 ${n}`);
  for (let i = 0; i < list.length; i++) {
    const e = list[i];
    eq(keysOf(e), EXK, `${name}[${i}] 字段集`);
    eq(e.no, i + 1, `${name}[${i}] 题号`);
    nonEmpty(e.question, `${name}[${i}] 题干`);
    nonEmpty(e.answer, `${name}[${i}] 答案`);
    nonEmpty(e.keyPoint, `${name}[${i}] keyPoint`);
    ok(/[。？]$/.test(e.question), `${name}[${i}] 题干带句末标点`);
  }
};

checkEx(M.S1_EXERCISES, 'S1', 6);
has(M.S1_EXERCISES[0].question, '门吸', 'S1-1 题干含门吸');
has(M.S1_EXERCISES[1].question, '弹簧测力计', 'S1-2 题干含弹簧测力计');
has(M.S1_EXERCISES[1].answer, '先变大后变小', 'S1-2 答案先变大后变小');
has(M.S1_EXERCISES[2].question, '钢棒', 'S1-3 题干含钢棒');
has(M.S1_EXERCISES[2].answer, '中间', 'S1-3 答案用中间磁性最弱');
has(M.S1_EXERCISES[3].question, '20.1-11', 'S1-4 题干含图号');
has(M.S1_EXERCISES[3].answer, 'N 极', 'S1-4 答案标 N 极');
has(M.S1_EXERCISES[4].question, '蹄形磁体', 'S1-5 题干含蹄形磁体');
has(M.S1_EXERCISES[4].answer, '蹄形磁体', 'S1-5 答案含蹄形磁体');
has(M.S1_EXERCISES[5].question, '针尖指北', 'S1-6 题干含针尖指北');
has(M.S1_EXERCISES[5].answer, 'N 极', 'S1-6 答案 N 极');

// ══════════ 板块 3：电生磁层（20.2 + 20.3）══════════

objOf('OERSTED', 'who,when,phenomenon,conclusion,note', [
  ['who', '丹麦'],
  ['who', '奥斯特'],
  ['when', '1820'],
  ['phenomenon', '偏转'],
  ['phenomenon', '断电'],
  ['conclusion', '电流方向'],
  ['note', '第一次'],
]);
objOf('CURRENT_FIELD', 'define,direction,compare,note', [
  ['define', '电流的磁效应'],
  ['direction', '改变'],
  ['compare', '永磁体'],
  ['note', '奥斯特'],
]);
objOf('SOLENOID', 'define,field,poles,why,note', [
  ['define', '线圈'],
  ['field', '条形磁体'],
  ['poles', '对调'],
  ['why', '叠加'],
  ['note', '线圈'],
]);
objOf('AMPERE_RULE', 'rule,use,name,note', [
  ['rule', '右手'],
  ['rule', '四指'],
  ['rule', '拇指'],
  ['use', '反推'],
  ['name', '右手螺旋定则'],
  ['note', '左手'],
]);
objOf('ELECTROMAGNET', 'define,strong,factors,example,note', [
  ['define', '铁芯'],
  ['strong', '大大增强'],
  ['factors', '匝数'],
  ['factors', '电流越大'],
  ['example', '起重机'],
  ['example', '几吨'],
  ['note', '永磁体'],
]);
objOf('EM_FACTORS', 'current,turns,core,method,note', [
  ['current', '电流越大'],
  ['turns', '匝数越多'],
  ['core', '铁芯'],
  ['method', '一次只改变一个因素'],
  ['note', '大头针'],
]);
objOf('EM_ADVANTAGE', 'onoff,strength,poles,note', [
  ['onoff', '通断电'],
  ['strength', '电流大小'],
  ['poles', '改变电流方向'],
  ['note', '永磁体'],
]);
objOf('EM_APPLY', 'crane,valve,maglev,note', [
  ['crane', '起重机'],
  ['valve', '洗衣机'],
  ['maglev', '磁悬浮列车'],
  ['maglev', '摩擦'],
  ['note', '电动机'],
]);
objOf('RELAY', 'define,structure,circuit,principle,note', [
  ['define', '开关'],
  ['structure', '衔铁'],
  ['structure', '弹簧'],
  ['structure', '触点'],
  ['circuit', '低压控制电路'],
  ['circuit', '高压工作电路'],
  ['principle', 'D、E'],
  ['principle', 'B、C'],
  ['note', 'B、C'],
]);
objOf('RELAY_USE', 'safe,auto,remote,note', [
  ['safe', '危险'],
  ['auto', '自动控制'],
  ['remote', '远处'],
  ['note', '弱电'],
]);

checkEx(M.S2_EXERCISES, 'S2', 6);
has(M.S2_EXERCISES[0].question, '20.2-1', 'S2-1 题干含图号');
has(M.S2_EXERCISES[0].answer, '东西', 'S2-1 答案导线东西放置');
has(M.S2_EXERCISES[1].question, '20.2-7', 'S2-2 题干含图号');
has(M.S2_EXERCISES[1].answer, '右端为 N 极', 'S2-2 答案右端 N 极');
has(M.S2_EXERCISES[2].question, '20.2-8', 'S2-3 题干含图号');
has(M.S2_EXERCISES[2].answer, '上端为 N 极', 'S2-3 乙图上端 N 极');
has(M.S2_EXERCISES[3].question, '20.2-9', 'S2-4 题干含图号');
has(M.S2_EXERCISES[3].answer, '右臂为 N 极', 'S2-4 丙图右臂 N 极');
has(M.S2_EXERCISES[4].question, '20.2-10', 'S2-5 题干含图号');
has(M.S2_EXERCISES[4].answer, '向右偏转', 'S2-5 答案向右偏转');
has(M.S2_EXERCISES[5].question, '20.2-11', 'S2-6 题干含图号');
has(M.S2_EXERCISES[5].answer, 'B 端', 'S2-6 答案 B 端指北');

checkEx(M.S3_EXERCISES, 'S3', 4);
has(M.S3_EXERCISES[0].question, '大头针', 'S3-1 题干含大头针');
has(M.S3_EXERCISES[0].answer, '电流越小电磁铁磁性越弱', 'S3-1 答案电流越小磁性越弱');
has(M.S3_EXERCISES[0].answer, '匝数越多', 'S3-1 答案匝数越多');
has(M.S3_EXERCISES[1].question, '水位自动报警器', 'S3-2 题干含水位自动报警器');
has(M.S3_EXERCISES[1].answer, '绿灯亮', 'S3-2 答案绿灯亮');
has(M.S3_EXERCISES[1].answer, '红灯亮', 'S3-2 答案红灯亮');
has(M.S3_EXERCISES[2].question, '直流电铃', 'S3-3 题干含直流电铃');
has(M.S3_EXERCISES[2].answer, '往复', 'S3-3 答案往复');
has(M.S3_EXERCISES[3].question, 'GMR', 'S3-4 题干含 GMR');
has(M.S3_EXERCISES[3].answer, '变亮', 'S3-4 答案变亮');

// ══════════ 板块 4：电磁互作层（20.4 + 20.5 + 20.6）══════════

objOf('FORCE_ON_WIRE', 'phenomenon,direction,reverse,both,note', [
  ['phenomenon', '受到力的作用'],
  ['direction', '电流的方向'],
  ['direction', '磁场的方向'],
  ['reverse', '相反'],
  ['both', '不变'],
  ['note', '蹄形磁体'],
]);
objOf('COIL_ROTATE', 'balance,rotate,return,note', [
  ['balance', '平衡位置'],
  ['balance', '方向相反'],
  ['rotate', '顺时针'],
  ['rotate', '惯性'],
  ['return', '阻碍'],
  ['note', '阻碍'],
]);
objOf('COMMUTATOR', 'what,structure,function,note', [
  ['what', '铜半环'],
  ['structure', '电刷'],
  ['structure', '彼此绝缘'],
  ['function', '电流方向'],
  ['note', '关键'],
]);
objOf('MOTOR_PARTS', 'main,rotor,stator,real,note', [
  ['main', '线圈和磁体'],
  ['rotor', '转动'],
  ['stator', '固定不动'],
  ['real', '换向片'],
  ['note', '机械能'],
]);
objOf('MOTOR_ENERGY', 'input,output,path,note', [
  ['input', '电能'],
  ['output', '机械能'],
  ['path', '受力转动'],
  ['note', '发电机'],
]);
objOf('SPEAKER', 'parts,principle,ac,use,note', [
  ['parts', '纸盆'],
  ['parts', '永磁体'],
  ['principle', '相反方向运动'],
  ['ac', '交变电流'],
  ['ac', '来回振动'],
  ['use', '耳机'],
  ['note', '声信号'],
]);
objOf('DIY_MOTOR', 'coil,support,magnet,key,note', [
  ['coil', '3 cm'],
  ['coil', '2 cm'],
  ['support', '硬金属丝'],
  ['magnet', '强磁体'],
  ['key', '半周'],
  ['key', '惯性'],
  ['note', '刮漆'],
]);
objOf('INDUCTION', 'who,when,condition,name,note', [
  ['who', '法拉第'],
  ['who', '英国'],
  ['when', '1831'],
  ['condition', '切割磁感线'],
  ['condition', '闭合电路'],
  ['name', '感应电流'],
  ['note', '十年'],
]);
objOf('GENERATOR', 'parts,principle,energy,real,note', [
  ['parts', '转子'],
  ['parts', '定子'],
  ['principle', '电磁感应'],
  ['energy', '机械能转化为电能'],
  ['real', '线圈不动'],
  ['real', '电磁铁代替永磁体'],
  ['note', '白鹤滩'],
]);
objOf('AC_DC', 'ac,dc,freq,note', [
  ['ac', '交变电流'],
  ['ac', '周期性变化'],
  ['dc', '直流'],
  ['dc', '方向不改变'],
  ['freq', '50 Hz'],
  ['note', '100 次'],
]);
objOf('MAG_RECORD', 'soft,hard,tape,play,note', [
  ['soft', '软磁材料'],
  ['soft', '很容易消失'],
  ['hard', '硬磁材料'],
  ['hard', '记录信息'],
  ['tape', '小颗粒'],
  ['tape', '磁化'],
  ['play', '感应电流'],
  ['play', '扬声器'],
  ['note', '硬盘'],
]);

checkEx(M.S4_EXERCISES, 'S4', 5);
has(M.S4_EXERCISES[0].question, '20.4-2', 'S4-1 题干含图号');
has(M.S4_EXERCISES[0].answer, '正、负极对调', 'S4-1 答案对调电源');
has(M.S4_EXERCISES[0].answer, '磁极对调', 'S4-1 答案对调磁极');
has(M.S4_EXERCISES[1].question, '换向器', 'S4-2 题干含换向器');
has(M.S4_EXERCISES[1].answer, '线圈和磁体', 'S4-2 答案线圈和磁体');
has(M.S4_EXERCISES[2].question, '单刀双掷开关', 'S4-3 题干含单刀双掷开关');
has(M.S4_EXERCISES[2].answer, '触点 b', 'S4-3 答案触点 b');
has(M.S4_EXERCISES[2].answer, '触点 d', 'S4-3 答案触点 d');
has(M.S4_EXERCISES[3].question, '5.5 kW', 'S4-4 题干含额定功率');
has(M.S4_EXERCISES[3].answer, '25 A', 'S4-4 答案 25 A');
has(M.S4_EXERCISES[3].answer, '11 kW·h', 'S4-4 答案 11 kW·h');
has(M.S4_EXERCISES[4].question, '五个', 'S4-5 题干含五个');

checkEx(M.S6_EXERCISES, 'S6', 6);
has(M.S6_EXERCISES[0].question, '20.6-9', 'S6-1 题干含图号');
has(M.S6_EXERCISES[0].answer, '第三幅', 'S6-1 答案第三幅');
has(M.S6_EXERCISES[0].answer, '第四幅', 'S6-1 答案第四幅');
has(M.S6_EXERCISES[1].answer, '电磁感应', 'S6-2 答案电磁感应');
has(M.S6_EXERCISES[2].answer, '摇得越快灯泡越亮', 'S6-3 答案越快越亮');
has(M.S6_EXERCISES[3].question, '动圈式话筒', 'S6-4 题干含动圈式话筒');
has(M.S6_EXERCISES[3].answer, '电磁感应', 'S6-4 答案电磁感应');
has(M.S6_EXERCISES[4].answer, '100 次', 'S6-5 答案 100 次');
has(M.S6_EXERCISES[5].answer, '风力发电机', 'S6-6 答案风力发电机');

checkEx(M.REVIEW_EXERCISES, 'REVIEW', 7);
has(M.REVIEW_EXERCISES[0].question, '指南鱼', '复习-1 题干含指南鱼');
has(M.REVIEW_EXERCISES[0].answer, '地磁场', '复习-1 答案地磁场磁化');
has(M.REVIEW_EXERCISES[1].answer, '右端为 N 极', '复习-2 答案右端 N 极');
has(M.REVIEW_EXERCISES[2].answer, '同心圆', '复习-3 答案同心圆');
has(M.REVIEW_EXERCISES[3].answer, '纸面内', '复习-4 答案纸面内');
has(M.REVIEW_EXERCISES[4].answer, '随温度升高而减小', '复习-5 答案电阻随温度减小');
has(M.REVIEW_EXERCISES[5].answer, '电磁感应', '复习-6 答案电磁感应');
has(M.REVIEW_EXERCISES[5].answer, '磁体和线圈', '复习-6 答案磁体和线圈');
has(M.REVIEW_EXERCISES[6].answer, '电能转化为机械能', '复习-7 答案电动机能量转化');
has(M.REVIEW_EXERCISES[6].answer, '机械能转化为电能', '复习-7 答案发电机能量转化');

// ══════════ 板块 5：查询函数 ══════════

const FNS = [
  'layerOf', 'magnetBasicOf', 'magnetHistoryOf', 'magneticFieldOf', 'fieldLineOf',
  'geoFieldOf', 'magnetizeWayOf', 'magnetApplyOf', 'oerstedOf', 'currentFieldOf',
  'solenoidOf', 'ampereRuleOf', 'electromagnetOf', 'emFactorOf', 'emAdvantageOf',
  'emApplyOf', 'relayOf', 'relayUseOf', 'forceOnWireOf', 'coilRotateOf',
  'commutatorOf', 'motorPartOf', 'motorEnergyOf', 'speakerOf', 'diyMotorOf',
  'inductionOf', 'generatorOf', 'acDcOf', 'magRecordOf', 'exerciseOf',
  'termOf', 'numberOf', 'trapOf',
];
for (const f of FNS) fnNull(f);

// layerOf 三层 + EMPTY
lf('磁场层', '磁场层', ['磁感线', 'N 极']);
lf('磁现象', '磁场层', ['磁感线']);
lf('地磁场', '磁场层', ['磁感线']);
lf('永磁体', '磁场层', ['磁感线']);
lf('电生磁', '电生磁层', ['安培定则']);
lf('奥斯特', '电生磁层', ['安培定则']);
lf('螺线管', '电生磁层', ['安培定则']);
lf('电磁继电器', '电生磁层', ['安培定则']);
lf('电磁互作层', '电磁互作层', ['通电导体受力方向']);
lf('电动机', '电磁互作层', ['通电导体受力方向']);
lf('发电机', '电磁互作层', ['通电导体受力方向']);
lf('电磁感应', '电磁互作层', ['通电导体受力方向']);
lf('换向器', '电磁互作层', ['通电导体受力方向']);
lfe('磁场', '磁场层');
lfe('zzz', '磁场层');

// 磁场层七函数
fnObj('magnetBasicOf', '磁极', 'define,poles,interaction,magnetize,note', [['poles', '南极'], ['interaction', '排斥']]);
fnEmpty('magnetBasicOf', 'zzz', 'define,poles,interaction,magnetize,note', '磁极在哪');
fnObj('magnetHistoryOf', '司南', 'ancient,south,book,shen,note', [['south', '勺状'], ['book', '论衡']]);
fnEmpty('magnetHistoryOf', 'zzz', 'ancient,south,book,shen,note', '司南是什么');
fnObj('magneticFieldOf', '磁场方向', 'define,direction,exist,note', [['direction', '北极']]);
fnEmpty('magneticFieldOf', 'zzz', 'define,direction,exist,note', '磁场方向怎样规定');
fnObj('fieldLineOf', '磁感线', 'what,rule,direction,note', [['direction', 'N 极出发']]);
fnEmpty('fieldLineOf', 'zzz', 'what,rule,direction,note', '磁感线是什么');
fnObj('geoFieldOf', '地磁场', 'what,shape,offset,shen,animal,note', [['shape', '条形磁体'], ['animal', '绿海龟']]);
fnEmpty('geoFieldOf', 'zzz', 'what,shape,offset,shen,animal,note', '地磁场是什么形状');
fnObj('magnetizeWayOf', '磁化', 'define,byMagnet,byCurrent,use,note', [['byCurrent', '通电螺线管']]);
fnEmpty('magnetizeWayOf', 'zzz', 'define,byMagnet,byCurrent,use,note', '磁化是什么');
fnObj('magnetApplyOf', '指南针', 'compass,animal,storage,note', [['storage', '硬盘']]);
fnEmpty('magnetApplyOf', 'zzz', 'compass,animal,storage,note', '指南针靠什么指北');

// 电生磁层十函数
fnObj('oerstedOf', '奥斯特', 'who,when,phenomenon,conclusion,note', [['when', '1820'], ['who', '丹麦']]);
fnEmpty('oerstedOf', 'zzz', 'who,when,phenomenon,conclusion,note', '奥斯特是哪国人');
fnObj('currentFieldOf', '电流磁场', 'define,direction,compare,note', [['define', '电流的磁效应']]);
fnEmpty('currentFieldOf', 'zzz', 'define,direction,compare,note', '与地磁场怎样比较');
fnObj('solenoidOf', '螺线管', 'define,field,poles,why,note', [['field', '条形磁体'], ['why', '叠加']]);
fnEmpty('solenoidOf', 'zzz', 'define,field,poles,why,note', '两端极性由什么决定');
fnObj('ampereRuleOf', '安培定则', 'rule,use,name,note', [['rule', '右手'], ['name', '右手螺旋定则']]);
fnEmpty('ampereRuleOf', 'zzz', 'rule,use,name,note', '用哪只手');
fnObj('electromagnetOf', '电磁铁', 'define,strong,factors,example,note', [['define', '铁芯'], ['example', '起重机']]);
fnEmpty('electromagnetOf', 'zzz', 'define,strong,factors,example,note', '铁芯用什么材料');
fnObj('emFactorOf', '匝数', 'current,turns,core,method,note', [['turns', '匝数越多'], ['method', '一次只改变一个因素']]);
fnEmpty('emFactorOf', 'zzz', 'current,turns,core,method,note', '哪些因素决定');
fnObj('emAdvantageOf', '优点', 'onoff,strength,poles,note', [['onoff', '通断电'], ['poles', '改变电流方向']]);
fnEmpty('emAdvantageOf', 'zzz', 'onoff,strength,poles,note', '好在哪');
fnObj('emApplyOf', '起重机', 'crane,valve,maglev,note', [['valve', '洗衣机'], ['maglev', '磁悬浮列车']]);
fnEmpty('emApplyOf', 'zzz', 'crane,valve,maglev,note', '磁悬浮列车');
fnObj('relayOf', '电磁继电器', 'define,structure,circuit,principle,note', [['principle', 'B、C'], ['structure', '衔铁']]);
fnEmpty('relayOf', 'zzz', 'define,structure,circuit,principle,note', '接线柱怎样连');
fnObj('relayUseOf', '自动控制', 'safe,auto,remote,note', [['auto', '自动控制'], ['safe', '危险']]);
fnEmpty('relayUseOf', 'zzz', 'safe,auto,remote,note', '用在哪里');

// 电磁互作层十一函数
fnObj('forceOnWireOf', '受力方向', 'phenomenon,direction,reverse,both,note', [['both', '不变'], ['reverse', '相反']]);
fnEmpty('forceOnWireOf', 'zzz', 'phenomenon,direction,reverse,both,note', '怎样使它反向');
fnObj('coilRotateOf', '平衡位置', 'balance,rotate,return,note', [['rotate', '顺时针'], ['return', '阻碍']]);
fnEmpty('coilRotateOf', 'zzz', 'balance,rotate,return,note', '为什么转到平衡位置就停下');
fnObj('commutatorOf', '换向器', 'what,structure,function,note', [['what', '铜半环'], ['structure', '电刷']]);
fnEmpty('commutatorOf', 'zzz', 'what,structure,function,note', '起什么作用');
fnObj('motorPartOf', '转子', 'main,rotor,stator,real,note', [['main', '线圈和磁体'], ['stator', '固定不动']]);
fnEmpty('motorPartOf', 'zzz', 'main,rotor,stator,real,note', '转子');
fnObj('motorEnergyOf', '电动机能量', 'input,output,path,note', [['input', '电能'], ['output', '机械能']]);
fnEmpty('motorEnergyOf', 'zzz', 'input,output,path,note', '中间经过哪一步');
fnObj('speakerOf', '扬声器', 'parts,principle,ac,use,note', [['parts', '纸盆'], ['ac', '交变电流']]);
fnEmpty('speakerOf', 'zzz', 'parts,principle,ac,use,note', '通交变电流');
fnObj('diyMotorOf', '漆包线', 'coil,support,magnet,key,note', [['key', '半周'], ['magnet', '强磁体']]);
fnEmpty('diyMotorOf', 'zzz', 'coil,support,magnet,key,note', '只刮半周漆');
fnObj('inductionOf', '电磁感应', 'who,when,condition,name,note', [['when', '1831'], ['condition', '切割磁感线']]);
fnEmpty('inductionOf', 'zzz', 'who,when,condition,name,note', '产生感应电流的条件');
fnObj('generatorOf', '发电机', 'parts,principle,energy,real,note', [['real', '电磁铁代替永磁体'], ['note', '白鹤滩']]);
fnEmpty('generatorOf', 'zzz', 'parts,principle,energy,real,note', '大型发电机怎样转动');
fnObj('acDcOf', '交流', 'ac,dc,freq,note', [['freq', '50 Hz'], ['note', '100 次']]);
fnEmpty('acDcOf', 'zzz', 'ac,dc,freq,note', '每秒方向变几次');
fnObj('magRecordOf', '磁带', 'soft,hard,tape,play,note', [['soft', '软磁材料'], ['play', '感应电流']]);
fnEmpty('magRecordOf', 'zzz', 'soft,hard,tape,play,note', '软磁与硬磁');

// exerciseOf 全量题号
const EX_SPEC = [
  [M.S1_EXERCISES, '20.1'],
  [M.S2_EXERCISES, '20.2'],
  [M.S3_EXERCISES, '20.3'],
  [M.S4_EXERCISES, '20.4'],
  [M.S6_EXERCISES, '20.6'],
  [M.REVIEW_EXERCISES, '复习'],
];
for (const [list, tag] of EX_SPEC) {
  for (const e of list) {
    const r = M.exerciseOf(`${tag}-${e.no}`);
    ok(r === e, `exerciseOf(${tag}-${e.no}) 命中`);
    eq(keysOf(r), EXK, `exerciseOf(${tag}-${e.no}) 字段集`);
  }
}
ok(M.exerciseOf('20.1-1') === M.S1_EXERCISES[0], 'exerciseOf 20.1-1 精确');
ok(M.exerciseOf('20.6-6') === M.S6_EXERCISES[5], 'exerciseOf 20.6-6 精确');
ok(M.exerciseOf('复习-7') === M.REVIEW_EXERCISES[6], 'exerciseOf 复习-7 精确');
ok(M.exerciseOf('门吸') === M.S1_EXERCISES[0], 'exerciseOf 关键词 门吸');
ok(M.exerciseOf('感应电流') === M.S6_EXERCISES[0], 'exerciseOf 关键词 感应电流');
fnEmpty('exerciseOf', '20.5-1', 'no,question,answer,keyPoint', '复习-8');
fnEmpty('exerciseOf', '20.1-99', 'no,question,answer,keyPoint', '复习-8');
fnEmpty('exerciseOf', 'zzz', 'no,question,answer,keyPoint', '复习-8');

// termOf 全量
for (const t of M.TERM_LIST) {
  const r = M.termOf(t['术语']);
  ok(r === t, `termOf(${t['术语']}) 命中`);
  eq(keysOf(r), TK, `termOf(${t['术语']}) 字段集`);
}
eq(M.termOf('zzz'), null, 'termOf 未匹配 null');

// numberOf 全量正反查
for (const n of M.NUM_LIST) {
  ok(M.numberOf(n['对象']) === n, `numberOf 对象正查 ${n['对象']}`);
  eq(keysOf(M.numberOf(n['对象'])), NK, `numberOf 字段集 ${n['对象']}`);
}
eq(M.numberOf('50 Hz').数值, '50 Hz', 'numberOf 50 Hz 反查命中我国电网频率');
eq(M.numberOf('1831 年').数值, '1831 年', 'numberOf 1831 年反查');
eq(M.numberOf('100 次').数值, '100 次', 'numberOf 100 次反查');
eq(M.numberOf('zzz'), null, 'numberOf 未匹配 null');

// ══════════ 板块 6：TRAPS 全量校验 ══════════

const seenQ = new Set();
const checkTrap = (t, tag, i) => {
  eq(keysOf(t), TPK, `${tag}[${i}] 字段集`);
  ok(t.a === '对' || t.a === '错', `${tag}[${i}] a 只能是 对 或 错`);
  ok(typeof t.why === 'string' && t.why.length >= 6, `${tag}[${i}] why 至少 6 字符`);
  eq(t.ok, t.a === '对', `${tag}[${i}] ok 与 a 一致`);
  ok(/。$/.test(t.q), `${tag}[${i}] 题干带句号`);
  const s = t.q.replace(/\s/g, '');
  ok(s.length > 0, `${tag}[${i}] 题干去空白非空`);
  ok(!t.q.includes("'"), `${tag}[${i}] 题干无单引号`);
  ok(!t.q.includes('\\'), `${tag}[${i}] 题干无反斜杠`);
  ok(!t.why.includes("'"), `${tag}[${i}] why 无单引号`);
  ok(!t.why.includes('\\'), `${tag}[${i}] why 无反斜杠`);
  ok(M.trapOf(t.q) === t, `${tag}[${i}] trapOf 自命中`);
  ok(!seenQ.has(s), `${tag}[${i}] 题干跨组唯一`);
  seenQ.add(s);
};

for (let i = 0; i < M.TRAPS_FIELD.length; i++) checkTrap(M.TRAPS_FIELD[i], 'TRAPS_FIELD', i);
for (let i = 0; i < M.TRAPS_EM.length; i++) checkTrap(M.TRAPS_EM[i], 'TRAPS_EM', i);
for (let i = 0; i < M.TRAPS_INTER.length; i++) checkTrap(M.TRAPS_INTER[i], 'TRAPS_INTER', i);

const cnt = (a) => [a.filter((t) => t.a === '对').length, a.filter((t) => t.a === '错').length];
eq(cnt(M.TRAPS_FIELD).join('/'), '23/10', '磁场层对错比 23/10');
eq(cnt(M.TRAPS_EM).join('/'), '24/10', '电生磁层对错比 24/10');
eq(cnt(M.TRAPS_INTER).join('/'), '23/10', '电磁互作层对错比 23/10');
eq(cnt(M.TRAPS).join('/'), '70/30', '全章对错比 70/30');
eq(M.TRAPS.length, M.TRAPS_FIELD.length + M.TRAPS_EM.length + M.TRAPS_INTER.length, '合并长度等于三组之和');
eq(seenQ.size, 100, '题干去空白后共 100 条唯一');

// trapOf 三级匹配
ok(M.trapOf('磁体能够吸引铁、钴、镍等物质。') === M.TRAPS_FIELD[0], 'trapOf 一级精确命中');
ok(M.trapOf('磁体能够吸引铁').a === '对', 'trapOf 二级包含命中');
ok(M.trapOf('前文磁体能够吸引铁、钴、镍等物质。后文').a === '对', 'trapOf 三级被包含命中');
eq(M.trapOf('zzz'), null, 'trapOf 未匹配 null');

// ══════════ 板块 7：汇总 ══════════

if (fails.length) {
  for (const f of fails) console.log('FAIL ' + f);
  console.log(`${pass} / ${pass + fails.length} 通过`);
  process.exit(1);
}
console.log(`${pass} / ${pass + fails.length} 通过`);
console.log('全部通过 ✔');
