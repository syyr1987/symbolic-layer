import * as M from './phys_9_u21.mjs';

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

// ══════════ 板块 0：导出清单与函数类型 ══════════

const ALL_KEYS = Object.keys(M);
eq(ALL_KEYS.length, 78, '导出总数 78');
const FN_KEYS = ALL_KEYS.filter((k) => typeof M[k] === 'function');
const OBJ_KEYS = ALL_KEYS.filter((k) => typeof M[k] !== 'function');
eq(FN_KEYS.length, 31, '函数 31 个');
eq(OBJ_KEYS.length, 47, '对象 47 个');

eq(M.Q4F.join(','), '对象,依据,要点,注意', 'Q4F 内容');
eq(M.LFF.join(','), '层,核心问题,判据,边界', 'LFF 内容');
eq(M.TF.join(','), '术语,定义,要点,注意', 'TF 内容');
eq(M.NMF.join(','), '对象,数值,含义,注意', 'NMF 内容');

eq(M.LAYERS.length, 3, 'LAYERS 三条');
eq(M.LAYERS[0]['层'], '传输层', 'LAYERS[0] 层名');
eq(M.LAYERS[1]['层'], '收发层', 'LAYERS[1] 层名');
eq(M.LAYERS[2]['层'], '波层', 'LAYERS[2] 层名');
for (const l of M.LAYERS) eq(keysOf(l), LFK, 'LAYERS 项字段集');

eq(M.S1_EXERCISES.length, 5, 'S1 五题');
eq(M.S2_EXERCISES.length, 4, 'S2 四题');
eq(M.S3_EXERCISES.length, 3, 'S3 三题');
eq(M.REVIEW_EXERCISES.length, 7, '复习七题');
eq(M.TERM_LIST.length, 41, 'TERM_LIST 41 条');
eq(M.NUM_LIST.length, 41, 'NUM_LIST 41 条');
eq(M.TRAPS_WAVE.length, 33, 'TRAPS_WAVE 33 条');
eq(M.TRAPS_LINK.length, 34, 'TRAPS_LINK 34 条');
eq(M.TRAPS_TRANS.length, 33, 'TRAPS_TRANS 33 条');
eq(M.TRAPS.length, 100, 'TRAPS 合并 100 条');

const COVER = [
  M.layerOf, M.emWaveOf, M.waveDescribeOf, M.emSpeedOf, M.emUnitOf,
  M.emFamilyOf, M.emSpectrumOf, M.microwaveOf, M.fastOf,
  M.broadcastSendOf, M.broadcastReceiveOf, M.modulationOf, M.dialBoardOf,
  M.tvSignalOf, M.tvTowerOf, M.mobileOf, M.baseStationOf, M.emExpOf,
  M.microwaveLineOf, M.relayStationOf, M.moonRelayOf, M.syncSatelliteOf,
  M.beidouOf, M.opticalFiberOf, M.waterGuideOf, M.laserApplyOf, M.emUseOf,
  M.exerciseOf, M.termOf, M.numberOf, M.trapOf,
];
eq(COVER.length, 31, '覆盖率锚点 31 个');
for (const f of COVER) eq(typeof f, 'function', '覆盖率锚点是函数');

const COVER_OBJ = [
  M.Q4F, M.LFF, M.TF, M.NMF, M.LAYERS,
  M.UNIT_OPENING, M.UNIT_SKELETON, M.CONCEPT_MAP, M.S1_INTRO, M.S2_INTRO, M.S3_INTRO,
  M.EM_WAVE_DEFINE, M.WAVE_DESCRIBE, M.EM_SPEED, M.EM_UNIT, M.EM_FAMILY,
  M.EM_SPECTRUM, M.MICROWAVE, M.FAST,
  M.BROADCAST_SEND, M.BROADCAST_RECEIVE, M.MODULATION, M.DIAL_BOARD,
  M.TV_SIGNAL, M.TV_TOWER, M.MOBILE, M.BASE_STATION, M.EM_EXP,
  M.MICROWAVE_LINE, M.RELAY_STATION, M.MOON_RELAY, M.SYNC_SATELLITE,
  M.BEIDOU, M.OPTICAL_FIBER, M.WATER_GUIDE, M.LASER_APPLY, M.EM_USE,
  M.S1_EXERCISES, M.S2_EXERCISES, M.S3_EXERCISES, M.REVIEW_EXERCISES,
  M.TERM_LIST, M.NUM_LIST,
  M.TRAPS_WAVE, M.TRAPS_LINK, M.TRAPS_TRANS, M.TRAPS,
];
eq(COVER_OBJ.length, 47, '对象覆盖率锚点 47 个');
for (const o of COVER_OBJ) ok(o != null && typeof o === 'object', '对象覆盖率锚点存在');

// ══════════ 板块 1：章扉页与骨架 ══════════

objOf('UNIT_OPENING', 'book,chapter,title,intro,sections,page_start,page_end,note', [
  ['book', '人教版'],
  ['chapter', '第二十一章'],
  ['title', '电磁波及其应用'],
  ['intro', '没有单独的章首语'],
  ['note', '第二十二章'],
]);
eq(M.UNIT_OPENING.sections.length, 3, '本章三节');
eq(M.UNIT_OPENING.sections[0], '第1节 电磁波的海洋', '第 1 节名');
eq(M.UNIT_OPENING.sections[1], '第2节 广播、电视和移动通信', '第 2 节名');
eq(M.UNIT_OPENING.sections[2], '第3节 卫星通信和光纤通信', '第 3 节名');
eq(M.UNIT_OPENING.page_start, 175, '起始书页 175');
eq(M.UNIT_OPENING.page_end, 187, '结束书页 187');

objOf('UNIT_SKELETON', 'chain,sections,singleCriterion,note', [
  ['chain', '电磁波是什么'],
  ['singleCriterion', '频率（波长）是多少'],
  ['note', '21.3'],
]);
eq(M.UNIT_SKELETON.sections.length, 3, '骨架三层');
has(M.UNIT_SKELETON.sections[0], '波层', '骨架第 1 层');
has(M.UNIT_SKELETON.sections[1], '收发层', '骨架第 2 层');
has(M.UNIT_SKELETON.sections[2], '传输层', '骨架第 3 层');
has(M.UNIT_SKELETON.singleCriterion, '信息怎么装上去又怎么取下来', '单一判据含装载取出');
has(M.UNIT_SKELETON.singleCriterion, '它靠什么路径到达对方', '单一判据含路径');

objOf('CONCEPT_MAP', 'center,branches,note', [
  ['center', '电磁波'],
  ['note', '三个模块'],
]);
eq(M.CONCEPT_MAP.branches.length, 3, '概念图三支');
has(M.CONCEPT_MAP.branches[0], '波层', '分支 1 波层');
has(M.CONCEPT_MAP.branches[1], '收发层', '分支 2 收发层');
has(M.CONCEPT_MAP.branches[2], '传输层', '分支 3 传输层');

const introOf = (name, no, title) => {
  objOf(name, 'no,title,question,answer,moral', [
    ['no', no],
    ['title', title],
    ['question', '？'],
  ]);
};
introOf('S1_INTRO', '21.1', '电磁波的海洋');
introOf('S2_INTRO', '21.2', '广播、电视和移动通信');
introOf('S3_INTRO', '21.3', '卫星通信和光纤通信');
has(M.S1_INTRO.answer, '咔咔声', 'S1_INTRO 答案含咔咔声');
has(M.S2_INTRO.moral, '两半', 'S2_INTRO 寓意含两半');
has(M.S3_INTRO.answer, '50 km', 'S3_INTRO 答案含 50 km');

// ══════════ 板块 2：波层（21.1）══════════

objOf('EM_WAVE_DEFINE', 'source,chain,demo,producer,use,note', [
  ['source', '迅速变化的电流'],
  ['chain', '电能生磁'],
  ['demo', '咔咔'],
  ['producer', '电子线路'],
  ['use', '传递信息'],
  ['note', '激起'],
]);
objOf('WAVE_DESCRIBE', 'crest,wavelength,frequency,speed,apply,note', [
  ['crest', '波峰'],
  ['wavelength', '波长'],
  ['frequency', '波峰或波谷通过'],
  ['speed', '波速'],
  ['apply', '电磁波也可用'],
  ['note', '没有写出'],
]);
objOf('EM_SPEED', 'vacuum,value,space,constant,note', [
  ['vacuum', '真空罩'],
  ['value', '30 万千米每秒'],
  ['space', '航天员'],
  ['constant', '常量'],
  ['note', '精确值'],
]);
has(M.EM_SPEED.value, '2.997 924 58', 'EM_SPEED.value 含公认值');
objOf('EM_UNIT', 'base,kilo,mega,convert,note', [
  ['base', '赫兹'],
  ['kilo', '千赫'],
  ['mega', '兆赫'],
  ['convert', '1 MHz = 10³ kHz'],
  ['note', '不要记成一万'],
]);
objOf('EM_FAMILY', 'radio,light,high,antenna,note', [
  ['radio', '数百千赫至数百兆赫'],
  ['light', '可见光'],
  ['high', 'X 射线'],
  ['antenna', '发射电磁波'],
  ['note', '大家族'],
]);
objOf('EM_SPECTRUM', 'order,axis,apps,note', [
  ['order', 'γ 射线'],
  ['axis', '10²⁰'],
  ['note', '乱码'],
]);
arr(M.EM_SPECTRUM.apps, 'EM_SPECTRUM.apps 非空数组');
eq(M.EM_SPECTRUM.apps.length, 8, 'EM_SPECTRUM.apps 八个应用');
objOf('MICROWAVE', 'define,heat,inner,note', [
  ['define', '波长在无线电波中较短'],
  ['heat', '剧烈振动'],
  ['inner', '几乎同时变熟'],
  ['note', '不是'],
]);
objOf('FAST', 'name,who,size,use,note', [
  ['name', '500 m'],
  ['who', '南仁东'],
  ['size', '世界上最大'],
  ['use', '无线电波段'],
  ['note', '光学望远镜'],
]);
checkEx(M.S1_EXERCISES, 'S1_EXERCISES', 5);
has(M.S1_EXERCISES[1].question, '刻度板', 'S1-2 题干含刻度板');
has(M.S1_EXERCISES[1].answer, '2.16×10⁸', 'S1-2 答案含 2.16×10⁸');
has(M.S1_EXERCISES[2].answer, '1.07×10³', 'S1-3 答案含 1.07×10³');
has(M.S1_EXERCISES[3].answer, '42 m', 'S1-4 答案含 42 m');
has(M.S1_EXERCISES[4].answer, '紫外线', 'S1-5 答案含紫外线');

// ══════════ 板块 3：收发层（21.2）══════════

objOf('BROADCAST_SEND', 'who,mic,modulator,antenna,note', [
  ['who', '广播电台'],
  ['mic', '话筒'],
  ['modulator', '调制器'],
  ['antenna', '天线'],
  ['note', '加载到高频电流上'],
]);
objOf('BROADCAST_RECEIVE', 'who,antenna,tuner,demod,speaker,note', [
  ['who', '收音机'],
  ['antenna', '各种各样的电磁波'],
  ['tuner', '调谐器'],
  ['demod', '解调'],
  ['speaker', '扬声器'],
  ['note', '先选台'],
]);
objOf('MODULATION', 'modulate,demodulate,why,pair,note', [
  ['modulate', '调制'],
  ['demodulate', '解调'],
  ['why', '频率很低'],
  ['pair', '相反的操作'],
  ['note', '没有单独给'],
]);
objOf('DIAL_BOARD', 'am,fm,range,max,note', [
  ['am', '×10 kHz'],
  ['fm', 'MHz'],
  ['range', '530 kHz 到 1 600 kHz'],
  ['max', '108 MHz'],
  ['note', '读数要乘 10'],
]);
objOf('TV_SIGNAL', 'video,send,receive,sound,cable,note', [
  ['video', '图像信号'],
  ['send', '摄像机'],
  ['receive', '显示器'],
  ['sound', '相似'],
  ['cable', '有线电视'],
  ['note', '两条并行链路'],
]);
objOf('TV_TOWER', 'what,why,where,note', [
  ['what', '塔尖'],
  ['why', '覆盖范围越大'],
  ['where', '中央电视塔'],
  ['note', '没有展开'],
]);
objOf('MOBILE', 'role,limit,base,smart,note', [
  ['role', '发射台'],
  ['limit', '灵敏度不高'],
  ['base', '基站'],
  ['smart', '视频通话'],
  ['note', '只收不发'],
]);
objOf('BASE_STATION', 'define,where,everest,note', [
  ['define', '固定无线电台'],
  ['where', '高大建筑物'],
  ['everest', '珠穆朗玛峰'],
  ['note', '不是产生信息'],
]);
objOf('EM_EXP', 'device,step,observe,note', [
  ['device', '发射器'],
  ['step', '波形挡'],
  ['observe', '计算机屏幕'],
  ['note', '不做定量测量'],
]);
checkEx(M.S2_EXERCISES, 'S2_EXERCISES', 4);
has(M.S2_EXERCISES[0].question, '补充完整', 'S2-1 题干含补充完整');
has(M.S2_EXERCISES[0].answer, '话筒', 'S2-1 答案含话筒');
has(M.S2_EXERCISES[1].answer, '440 Hz', 'S2-2 答案含 440 Hz');
has(M.S2_EXERCISES[2].question, '塔尖', 'S2-3 题干含塔尖');
has(M.S2_EXERCISES[3].question, '炭粒', 'S2-4 题干含炭粒');

// ══════════ 板块 4：传输层（21.3）与跨层 ══════════

objOf('MICROWAVE_LINE', 'nature,capacity,straight,note', [
  ['nature', '波长较短'],
  ['capacity', '几千、几万路电话'],
  ['straight', '绕射'],
  ['note', '一起记'],
]);
objOf('RELAY_STATION', 'why,gap,chain,note', [
  ['why', '直线传播'],
  ['gap', '50 km'],
  ['chain', '再发射到下一站'],
  ['note', '不是简单放大'],
]);
objOf('MOON_RELAY', 'distance,problem,condition,note', [
  ['distance', '38 万千米'],
  ['problem', '信号衰减'],
  ['condition', '同时见到月球'],
  ['note', '三条理由'],
]);
objOf('SYNC_SATELLITE', 'define,why,count,work,note', [
  ['define', '悬挂在空中'],
  ['why', '自转的周期相同'],
  ['count', '3 颗'],
  ['work', '地面站'],
  ['note', '几乎全部'],
]);
objOf('BEIDOU', 'what,service,position,note', [
  ['what', '自主建设'],
  ['service', '授时'],
  ['position', '空间基础设施'],
  ['note', '不能漏'],
]);
objOf('OPTICAL_FIBER', 'light,laser,why,structure,cable,note', [
  ['light', '光也是一种电磁波'],
  ['laser', '梅曼'],
  ['why', '频率单一'],
  ['structure', '多次反射'],
  ['cable', '光缆'],
  ['note', '不是靠电流'],
]);
objOf('WATER_GUIDE', 'what,show,meaning,note', [
  ['what', '塑料瓶'],
  ['show', '光斑'],
  ['meaning', '模拟'],
  ['note', '没有展开'],
]);
objOf('LASER_APPLY', 'range,bright,medical,military,atto,note', [
  ['range', '测距'],
  ['bright', '切割'],
  ['medical', '光刀'],
  ['military', '飞行器'],
  ['atto', '10⁻¹⁸ s'],
  ['note', '两个特点'],
]);
objOf('EM_USE', 'info,energy,both,note', [
  ['info', '北斗'],
  ['energy', '微波炉'],
  ['both', '传递信息和能量'],
  ['note', '传信息还是传能量'],
]);
checkEx(M.S3_EXERCISES, 'S3_EXERCISES', 3);
has(M.S3_EXERCISES[0].question, '地球静止卫星', 'S3-1 题干含地球静止卫星');
has(M.S3_EXERCISES[1].question, '天通一号', 'S3-2 题干含天通一号');
has(M.S3_EXERCISES[1].answer, '0.24 s', 'S3-2 答案含 0.24 s');
checkEx(M.REVIEW_EXERCISES, 'REVIEW_EXERCISES', 7);
has(M.REVIEW_EXERCISES[2].answer, '1.28×10¹⁶', '复习-3 答案含 1.28×10¹⁶');
has(M.REVIEW_EXERCISES[4].question, '频率都不相同', '复习-5 题干含频率都不相同');

// ══════════ 板块 5：查询函数 ══════════

for (const f of ['layerOf', 'emWaveOf', 'waveDescribeOf', 'emSpeedOf', 'emUnitOf',
  'emFamilyOf', 'emSpectrumOf', 'microwaveOf', 'fastOf', 'broadcastSendOf',
  'broadcastReceiveOf', 'modulationOf', 'dialBoardOf', 'tvSignalOf', 'tvTowerOf',
  'mobileOf', 'baseStationOf', 'emExpOf', 'microwaveLineOf', 'relayStationOf',
  'moonRelayOf', 'syncSatelliteOf', 'beidouOf', 'opticalFiberOf', 'waterGuideOf',
  'laserApplyOf', 'emUseOf', 'exerciseOf', 'termOf', 'numberOf', 'trapOf']) fnNull(f);

lf('卫星通信', '传输层', ['中继站', '3 颗地球静止卫星', '激光']);
lf('光纤通信', '传输层', ['激光', '光导纤维']);
lf('微波中继站', '传输层', ['50 km', '中继站']);
lf('同步卫星', '传输层', ['3 颗']);
lf('北斗', '传输层', ['通信卫星']);
lf('激光', '传输层', ['激光']);
lf('调制', '收发层', ['话筒', '调制器']);
lf('解调', '收发层', ['解调', '扬声器']);
lf('话筒', '收发层', ['话筒']);
lf('扬声器', '收发层', ['扬声器']);
lf('调谐器', '收发层', ['调谐器']);
lf('天线', '收发层', ['天线']);
lf('手机', '收发层', ['天线', '调谐器']);
lf('基站', '收发层', ['调制器', '解调']);
lf('电磁波', '波层', ['迅速变化的电流', '真空波速']);
lf('波长', '波层', ['波长、频率和波速']);
lf('频率', '波层', ['波长、频率和波速']);
lf('微波炉', '波层', ['迅速变化的电流']);
lf('天眼', '波层', ['迅速变化的电流']);
lf('红外线', '波层', ['迅速变化的电流']);
lfe('zzz', '波层');

const OBJ_CASES = [
  ['emWaveOf', '激起电磁波', 'EM_WAVE_DEFINE', [['source', '迅速变化的电流']]],
  ['waveDescribeOf', '波长', 'WAVE_DESCRIBE', [['wavelength', '波长']]],
  ['emSpeedOf', '真空中的波速', 'EM_SPEED', [['value', '30 万千米每秒']]],
  ['emUnitOf', '千赫', 'EM_UNIT', [['convert', '1 kHz = 10³ Hz']]],
  ['emFamilyOf', '红外线', 'EM_FAMILY', [['light', '可见光']]],
  ['emSpectrumOf', '电磁波谱', 'EM_SPECTRUM', [['axis', '10⁶']]],
  ['microwaveOf', '微波炉', 'MICROWAVE', [['heat', '剧烈振动']]],
  ['fastOf', '天眼', 'FAST', [['who', '南仁东']]],
  ['broadcastSendOf', '发射流程', 'BROADCAST_SEND', [['modulator', '调制器']]],
  ['broadcastReceiveOf', '接收流程', 'BROADCAST_RECEIVE', [['tuner', '调谐器']]],
  ['modulationOf', '调制', 'MODULATION', [['pair', '相反的操作']]],
  ['dialBoardOf', '刻度板', 'DIAL_BOARD', [['max', '108 MHz']]],
  ['tvSignalOf', '摄像机', 'TV_SIGNAL', [['video', '图像信号']]],
  ['tvTowerOf', '电视塔', 'TV_TOWER', [['what', '塔尖']]],
  ['mobileOf', '手机', 'MOBILE', [['base', '基站']]],
  ['baseStationOf', '基站', 'BASE_STATION', [['define', '固定无线电台']]],
  ['emExpOf', '拓展实验', 'EM_EXP', [['device', '发射器']]],
  ['microwaveLineOf', '微波线路', 'MICROWAVE_LINE', [['capacity', '几千、几万路电话']]],
  ['relayStationOf', '中继站', 'RELAY_STATION', [['gap', '50 km']]],
  ['moonRelayOf', '月球中继', 'MOON_RELAY', [['distance', '38 万千米']]],
  ['syncSatelliteOf', '同步卫星', 'SYNC_SATELLITE', [['count', '3 颗']]],
  ['beidouOf', '北斗', 'BEIDOU', [['service', '授时']]],
  ['opticalFiberOf', '光纤', 'OPTICAL_FIBER', [['laser', '梅曼']]],
  ['waterGuideOf', '水流导光', 'WATER_GUIDE', [['show', '光斑']]],
  ['laserApplyOf', '激光测距', 'LASER_APPLY', [['range', '测距']]],
  ['emUseOf', '传递信息', 'EM_USE', [['energy', '微波炉']]],
];
for (const [fn, q, name, kws] of OBJ_CASES) {
  const fields = Object.keys(M[name]).join(',');
  fnObj(fn, q, fields, kws);
  fnEmpty(fn, '完全对不上的词zzz', fields, '可问');
}

for (const [tag, list] of [['21.1', M.S1_EXERCISES], ['21.2', M.S2_EXERCISES], ['21.3', M.S3_EXERCISES], ['复习', M.REVIEW_EXERCISES]]) {
  for (const e of list) {
    const r = M.exerciseOf(`${tag}-${e.no}`);
    ok(r === e, `exerciseOf(${tag}-${e.no}) 命中`);
    eq(keysOf(r), EXK, `exerciseOf(${tag}-${e.no}) 字段集`);
  }
}
ok(M.exerciseOf('21.1-1') === M.S1_EXERCISES[0], 'exerciseOf 21.1-1 精确');
ok(M.exerciseOf('21.3-3') === M.S3_EXERCISES[2], 'exerciseOf 21.3-3 精确');
ok(M.exerciseOf('复习-7') === M.REVIEW_EXERCISES[6], 'exerciseOf 复习-7 精确');
ok(M.exerciseOf('祝融号') === M.S1_EXERCISES[2], 'exerciseOf 关键词 祝融号');
ok(M.exerciseOf('天通一号') === M.S3_EXERCISES[1], 'exerciseOf 关键词 天通一号');
ok(M.exerciseOf('倒车雷达') === M.REVIEW_EXERCISES[6], 'exerciseOf 关键词 倒车雷达');
fnEmpty('exerciseOf', '21.1-99', 'no,question,answer,keyPoint', '复习-6');
fnEmpty('exerciseOf', '21.4-1', 'no,question,answer,keyPoint', '复习-6');
fnEmpty('exerciseOf', 'zzz', 'no,question,answer,keyPoint', '复习-6');

for (const t of M.TERM_LIST) {
  const r = M.termOf(t['术语']);
  ok(r === t, `termOf(${t['术语']}) 命中`);
  eq(keysOf(r), TK, `termOf(${t['术语']}) 字段集`);
}
eq(M.termOf('zzz'), null, 'termOf 未匹配 null');

for (const n of M.NUM_LIST) {
  ok(M.numberOf(n['对象']) === n, `numberOf 对象正查 ${n['对象']}`);
  eq(keysOf(M.numberOf(n['对象'])), NK, `numberOf 字段集 ${n['对象']}`);
  ok(M.numberOf(n['数值']) != null, `numberOf 数值反查 ${n['数值']}`);
}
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

for (let i = 0; i < M.TRAPS_WAVE.length; i++) checkTrap(M.TRAPS_WAVE[i], 'TRAPS_WAVE', i);
for (let i = 0; i < M.TRAPS_LINK.length; i++) checkTrap(M.TRAPS_LINK[i], 'TRAPS_LINK', i);
for (let i = 0; i < M.TRAPS_TRANS.length; i++) checkTrap(M.TRAPS_TRANS[i], 'TRAPS_TRANS', i);

const cnt = (a) => [a.filter((t) => t.a === '对').length, a.filter((t) => t.a === '错').length];
eq(cnt(M.TRAPS_WAVE).join('/'), '23/10', '波层对错比 23/10');
eq(cnt(M.TRAPS_LINK).join('/'), '24/10', '收发层对错比 24/10');
eq(cnt(M.TRAPS_TRANS).join('/'), '23/10', '传输层对错比 23/10');
eq(cnt(M.TRAPS).join('/'), '70/30', '全章对错比 70/30');
eq(M.TRAPS.length, M.TRAPS_WAVE.length + M.TRAPS_LINK.length + M.TRAPS_TRANS.length, '合并长度等于三组之和');
eq(seenQ.size, 100, '题干去空白后共 100 条唯一');

ok(M.trapOf('迅速变化的电流会在空间激起电磁波。') === M.TRAPS_WAVE[0], 'trapOf 一级精确命中');
ok(M.trapOf('迅速变化的电流会在空间激起电磁波').a === '对', 'trapOf 二级包含命中');
ok(M.trapOf('前文迅速变化的电流会在空间激起电磁波。后文').a === '对', 'trapOf 三级被包含命中');
eq(M.trapOf('zzz'), null, 'trapOf 未匹配 null');

// ══════════ 板块 7：汇总 ══════════

if (fails.length) {
  for (const f of fails) console.log('FAIL ' + f);
  console.log(`${pass} / ${pass + fails.length} 通过`);
  process.exit(1);
}
console.log(`${pass} / ${pass + fails.length} 通过`);
console.log('全部通过 ✔');
