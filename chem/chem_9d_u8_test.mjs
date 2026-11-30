/* 化学 九下 第八单元 金属和金属材料 —— 测试层
   对象：chem_9d_u8.mjs（事实层）
   覆盖：37 个常量 + 6 个业务函数 + TRAPS 283 条 + trapOf
   纪律：断言贴合数据实际文本，不凭记忆写；短中文字段用 short() 不用 str() */

import * as M from './chem_9d_u8.mjs';

let pass = 0;
const fails = [];
const ok = (c, label) => { if (c) pass++; else fails.push(label); };
const eq = (a, b, label) => ok(a === b, `${label}（期望 ${JSON.stringify(b)}，实际 ${JSON.stringify(a)}）`);
const has = (x, sub, label) => ok(String(x == null ? '' : x).includes(sub), `${label}（缺「${sub}」）`);
const arr = (x, label) => ok(Array.isArray(x) && x.length > 0, `${label}（非非空数组）`);
const str = (x, label) => ok(typeof x === 'string' && x.length > 4, `${label}（非有效字符串）`);
const short = (x, min, label) => ok(typeof x === 'string' && x.length >= min, `${label}（非有效短字符串）`);
const obj = (x, label) => ok(x !== null && typeof x === 'object' && !Array.isArray(x), `${label}（非对象）`);
const NQ = (s) => String(s == null ? '' : s).replace(/\s/g, '');

/* ════════════════════════════════════════════════════════════
   一、单元骨架
   ════════════════════════════════════════════════════════════ */

/* ── 板块 1 · UNIT_OPENING 三课题 ── */
{
  const U = M.UNIT_OPENING;
  obj(U, '1.1 UNIT_OPENING 是对象');
  eq(U.unit, '第八单元', '1.2 单元号');
  eq(U.title, '金属和金属材料', '1.3 单元名');
  eq(U.topics.length, 3, '1.4 三个课题');
  has(U.topics[0], '课题1', '1.5 课题1');
  has(U.topics[0], '金属材料', '1.6 课题1 标题');
  has(U.topics[1], '课题2', '1.7 课题2');
  has(U.topics[1], '金属的化学性质', '1.8 课题2 标题');
  has(U.topics[2], '课题3', '1.9 课题3');
  has(U.topics[2], '金属资源的利用和保护', '1.10 课题3 标题');
  has(U.activity, '实验活动4', '1.11 实验活动4');
  str(U.intro, '1.12 导语');
  has(U.intro, '金属材料包括纯金属以及它们的合金', '1.13 金属材料定义');
  has(U.intro, '青铜器时代', '1.14 青铜器时代');
  has(U.intro, '铁器时代', '1.15 铁器时代');
  has(U.intro, '居第二位', '1.16 铝产量居第二');
  eq(U.figures.length, 4, '1.17 四幅图');
  has(U.figures[0], '马踏飞燕', '1.18 图 8-1');
  has(U.figures[1], '铁狮子', '1.19 图 8-2');
  has(U.figures[3], '嫦娥四号', '1.20 图 8-4');
  short(U.caveat, 20, '1.21 caveat');
}

/* ── 板块 2 · UNIT_SKELETON 三层 ── */
{
  const S = M.UNIT_SKELETON;
  obj(S, '2.1 骨架是对象');
  str(S.oneLine, '2.2 一句话');
  has(S.oneLine, '性质', '2.3 一句话含性质');
  has(S.oneLine, '活动性顺序', '2.4 一句话含活动性顺序');
  has(S.oneLine, '资源保护', '2.5 一句话含资源保护');
  eq(S.layers.length, 3, '2.6 三层');
  eq(S.layers[0].name, '材料层', '2.7 第 0 层名');
  eq(S.layers[1].name, '反应层', '2.8 第 1 层名');
  eq(S.layers[2].name, '资源层', '2.9 第 2 层名');
  eq(S.layers[0].topic, '课题1 金属材料', '2.10 材料层对应课题1');
  eq(S.layers[1].topic, '课题2 金属的化学性质', '2.11 反应层对应课题2');
  eq(S.layers[2].topic, '课题3 金属资源的利用和保护', '2.12 资源层对应课题3');
  for (let i = 0; i < 3; i++) {
    str(S.layers[i].question, `2.13.${i} 第 ${i} 层核心问题`);
    str(S.layers[i].criterion, `2.14.${i} 第 ${i} 层判据`);
    short(S.layers[i].boundary, 10, `2.15.${i} 第 ${i} 层边界`);
  }
  has(S.layers[0].criterion, '铜呈紫红色', '2.16 材料层判据含铜紫红');
  has(S.layers[0].criterion, '汞除外', '2.17 材料层判据含汞除外');
  has(S.layers[0].criterion, '价格、资源', '2.18 材料层判据含非唯一因素');
  has(S.layers[1].criterion, 'K Ca Na Mg Al Zn Fe Sn Pb', '2.19 反应层判据含顺序');
  has(S.layers[1].criterion, '置换反应', '2.20 反应层判据含置换反应');
  has(S.layers[2].criterion, '还原', '2.21 资源层判据含还原');
  has(S.layers[2].criterion, '全部锈蚀', '2.22 资源层判据含全部锈蚀');
  has(S.layers[2].criterion, '四条途径', '2.23 资源层判据含四条途径');
  str(S.thread, '2.24 主线');
  has(S.thread, '材料层', '2.25 主线提材料层');
  has(S.thread, '反应层', '2.26 主线提反应层');
  has(S.thread, '资源层', '2.27 主线提资源层');
  eq(S.key.length, 3, '2.28 三条易错');
  has(S.key[0], '合金', '2.29 key1 合金');
  has(S.key[0], '加热熔合', '2.30 key1 加热熔合');
  has(S.key[1], '同一张表管三件事', '2.31 key2 一张表三件事');
  has(S.key[2], '铝比铁活泼得多', '2.32 key3 铝比铁活泼');
  has(S.key[2], '致密', '2.33 key3 致密');
  eq(S.aInferredFlag, true, '2.34 aInferredFlag');
  short(S.caveat, 20, '2.35 caveat');
  has(S.caveat, '提炼', '2.36 caveat 标注为提炼');
}

/* ════════════════════════════════════════════════════════════
   二、课题1 金属材料
   ════════════════════════════════════════════════════════════ */

/* ── 板块 3 · TOPIC1_KNOW ── */
{
  const K = M.TOPIC1_KNOW;
  eq(K.length, 4, '3.1 四条知识点');
  has(K[0], '纯金属以及它们的合金', '3.2 第 1 条定义');
  has(K[1], '汞除外', '3.3 第 2 条汞除外');
  has(K[1], '延展性', '3.4 第 2 条延展性');
  has(K[1], '密度较大', '3.5 第 2 条密度较大');
  has(K[1], '熔点较高', '3.6 第 2 条熔点较高');
  has(K[2], '不是唯一的决定因素', '3.7 第 3 条非唯一');
  has(K[2], '废料是否易于回收', '3.8 第 3 条废料回收');
  has(K[3], '加热熔合', '3.9 第 4 条加热熔合');
  has(K[3], '强度和硬度', '3.10 第 4 条强度硬度');
  has(K[3], '抗腐蚀性能', '3.11 第 4 条抗腐蚀');
  for (let i = 0; i < 4; i++) str(K[i], `3.12.${i} 第 ${i} 条非空`);
}

/* ── 板块 4 · METAL_MATERIALS ── */
{
  const V = M.METAL_MATERIALS;
  obj(V, '4.1 是对象');
  has(V.def, '纯金属以及它们的合金', '4.2 定义');
  has(V.history, '石器时代', '4.3 历史石器时代');
  has(V.history, '青铜器时代', '4.4 历史青铜器');
  has(V.history, '铁时代', '4.5 历史铁时代');
  has(V.aluminum, '100 多年前', '4.6 铝晚于铜铁');
  has(V.aluminum, '密度小', '4.7 铝密度小');
  has(V.aluminum, '居第二位', '4.8 铝产量第二');
  has(V.common, '铁锅', '4.9 生活用品铁锅');
  has(V.common, '铝丝', '4.10 生活用品铝丝');
  eq(V.figures.length, 2, '4.11 两幅图');
  has(V.figures[0], '马踏飞燕', '4.12 图 8-1');
  has(V.figures[0], '旅游标志', '4.13 图 8-1 旅游标志');
  has(V.figures[1], '953 年', '4.14 图 8-2 铸造年');
  has(V.figures[1], '40 t', '4.15 图 8-2 重约 40 t');
  short(V.caveat, 20, '4.16 caveat');
}

/* ── 板块 5 · METAL_PHYSICAL ── */
{
  const V = M.METAL_PHYSICAL;
  has(V.common, '常温下它们都是固体', '5.1 常温固体');
  has(V.common, '汞除外', '5.2 汞除外');
  has(V.common, '金属光泽', '5.3 金属光泽');
  has(V.common, '优良导体', '5.4 优良导体');
  has(V.common, '延展性', '5.5 延展性');
  has(V.special, '铜却呈紫红色', '5.6 铜紫红');
  has(V.special, '金呈黄色', '5.7 金黄');
  has(V.special, '汞却是液体', '5.8 汞液体');
  has(V.special, '差别也较大', '5.9 物理性质差别大');
  has(V.forms, '拉成丝', '5.10 拉成丝');
  has(V.forms, '压成薄片', '5.11 压成薄片');
  eq(V.figure, '图 8-3 金属的一些物理性质和用途', '5.12 图 8-3');
  short(V.caveat, 20, '5.13 caveat');
  has(V.caveat, '散落', '5.14 caveat 说明散落');
}

/* ── 板块 6 · METAL_RECORDS 九条金属之最 ── */
{
  const V = M.METAL_RECORDS;
  eq(V.title, '金属之最', '6.1 标题');
  eq(V.items.length, 9, '6.2 九条');
  const map = {};
  for (const it of V.items) map[it.item] = it.metal;
  eq(map['地壳中含量最高的金属元素'], '铝', '6.3 地壳含量最高=铝');
  eq(map['人体中含量最高的金属元素'], '钙', '6.4 人体含量最高=钙');
  eq(map['目前世界年产量最高的金属'], '铁', '6.5 年产量最高=铁');
  eq(map['导电、导热性最好的金属'], '银', '6.6 导电导热最好=银');
  eq(map['硬度最高的金属'], '铬', '6.7 硬度最高=铬');
  eq(map['熔点最高的金属'], '钨', '6.8 熔点最高=钨');
  eq(map['熔点最低的金属'], '汞', '6.9 熔点最低=汞');
  eq(map['密度最大的金属'], '锇', '6.10 密度最大=锇');
  eq(map['密度最小的金属'], '锂', '6.11 密度最小=锂');
  for (const it of V.items) { str(it.item, '6.12 条目名非空'); short(it.metal, 1, '6.13 金属名非空'); }
  short(V.caveat, 20, '6.14 caveat');
}

/* ── 板块 7 · METAL_TABLE_8_1 ── */
{
  const V = M.METAL_TABLE_8_1;
  has(V.title, '表 8-1', '7.1 表号');
  has(V.title, '物理性质', '7.2 表名');
  eq(V.columns.length, 4, '7.3 四列');
  has(V.columns[0], '银的导电性为 100', '7.4 导电性基准');
  has(V.columns[1], 'g·cm', '7.5 密度单位');
  has(V.columns[2], '℃', '7.6 熔点单位');
  has(V.columns[3], '金刚石的硬度为 10', '7.7 硬度基准');
  eq(V.extremes.length, 4, '7.8 四条极值');
  has(V.extremes[0], '100', '7.9 导电最优 100');
  has(V.extremes[1], '19.3', '7.10 密度最大 19.3');
  has(V.extremes[1], '2.70', '7.11 密度最小 2.70');
  has(V.extremes[2], '3 410', '7.12 熔点最高 3410');
  has(V.extremes[2], '232', '7.13 熔点最低 232');
  has(V.extremes[3], '4~5', '7.14 硬度最大 4~5');
  has(V.extremes[3], '1.5', '7.15 硬度最小 1.5');
  eq(V.values.length, 20, '7.16 二十个数值');
  ok(V.values.includes('100'), '7.17 含 100');
  ok(V.values.includes('7.86'), '7.18 含 7.86');
  ok(V.values.includes('2.70'), '7.19 含 2.70');
  ok(V.values.includes('3 410'), '7.20 含 3410');
  ok(V.values.includes('232'), '7.21 含 232');
  has(V.meaning, '差别较大', '7.22 表义');
  short(V.caveat, 20, '7.23 caveat');
  has(V.caveat, '不可据本表反推', '7.24 caveat 禁止反推');
  has(V.caveat, '物质名称一栏只残存', '7.25 caveat 说明 OCR 残缺');
}

/* ── 板块 8 · PROPERTY_USE ── */
{
  const V = M.PROPERTY_USE;
  has(V.core, '很大程度上决定', '8.1 性质决定用途');
  has(V.core, '不是唯一的决定因素', '8.2 非唯一');
  has(V.factors, '价格', '8.3 因素价格');
  has(V.factors, '是否美观', '8.4 因素美观');
  has(V.factors, '使用是否便利', '8.5 因素便利');
  has(V.factors, '废料是否易于回收', '8.6 因素回收');
  has(V.factors, '对环境的影响', '8.7 因素环境');
  eq(V.questions.length, 4, '8.8 四问');
  eq(V.answers.length, 4, '8.9 四答');
  has(V.questions[0], '菜刀', '8.10 问1 菜刀');
  has(V.questions[1], '银的导电性比铜的好', '8.11 问2 银铜');
  has(V.questions[2], '钨', '8.12 问3 钨');
  has(V.questions[2], '锡', '8.13 问3 锡');
  has(V.questions[3], '镀铬', '8.14 问4 镀铬');
  has(V.answers[0], '硬度', '8.15 答1 硬度');
  has(V.answers[1], '价格昂贵', '8.16 答2 银贵');
  has(V.answers[2], '3 410', '8.17 答3 钨熔点');
  has(V.answers[2], '232', '8.18 答3 锡熔点');
  has(V.answers[3], '硬度最高', '8.19 答4 铬硬度');
  eq(V.aInferredFlag, true, '8.20 aInferredFlag');
  short(V.caveat, 20, '8.21 caveat');
  has(V.caveat, '未附答案', '8.22 caveat 说明无答案');
}

/* ── 板块 9 · ALLOY_DEF ── */
{
  const V = M.ALLOY_DEF;
  has(V.def, '加热熔合', '9.1 定义含加热熔合');
  has(V.def, '具有金属特征', '9.2 定义含金属特征');
  has(V.def2, '两种或两种以上', '9.3 定义二');
  has(V.ironSteel, '生铁和钢', '9.4 生铁和钢');
  has(V.ironSteel, '2%~4.3%', '9.5 生铁含碳');
  has(V.ironSteel, '0.03%~2%', '9.6 钢含碳');
  has(V.ironSteel, '硅、锰', '9.7 生铁含硅锰');
  has(V.ironSteel, '铬、镍', '9.8 不锈钢含铬镍');
  has(V.reason, '纯铁较软', '9.9 纯铁软');
  has(V.reason, '生铁比纯铁硬', '9.10 生铁更硬');
  has(V.reason, '抗锈蚀性能也比纯铁好得多', '9.11 不锈钢抗锈');
  has(V.why, '不是纯金属', '9.12 大量用合金');
  has(V.kinds, '90 余种', '9.13 纯金属 90 余种');
  has(V.kinds, '几千种', '9.14 合金几千种');
  short(V.caveat, 20, '9.15 caveat');
}

/* ── 板块 10 · EXP_8_1 与 ALLOY_TABLE_8_2 ── */
{
  const E = M.EXP_8_1;
  eq(E.title, '实验 8-1', '10.1 实验号');
  eq(E.op.length, 3, '10.2 三步操作');
  has(E.op[0], '黄铜片', '10.3 黄铜片');
  has(E.op[1], '硬铝片', '10.4 硬铝片');
  has(E.op[2], '互相刻画', '10.5 互相刻画');
  has(E.figure, '图 8-5', '10.6 图 8-5');
  has(E.discussion, '焊锡', '10.7 焊锡');
  has(E.discussion, '伍德合金', '10.8 伍德合金');
  has(E.conclusion, '更适合于不同的用途', '10.9 结论');
  has(E.conclusion, '大多数属于合金', '10.10 大多数是合金');
  short(E.caveat, 20, '10.11 caveat');

  const T = M.ALLOY_TABLE_8_2;
  has(T.title, '表 8-2', '10.12 表号');
  eq(T.known.length, 4, '10.13 四种已知合金');
  const km = {};
  for (const k of T.known) km[k.name] = k.components;
  has(km['硬铝'], '铝', '10.14 硬铝含铝');
  has(km['硬铝'], '铜', '10.15 硬铝含铜');
  has(km['18K黄金'], '金', '10.16 18K 含金');
  has(km['焊锡'], '锡', '10.17 焊锡含锡');
  has(km['焊锡'], '铅', '10.18 焊锡含铅');
  has(km['伍德合金'], '铋', '10.19 伍德含铋');
  has(km['伍德合金'], '镉', '10.20 伍德含镉');
  eq(T.properties.length, 6, '10.21 六条性能');
  eq(T.uses.length, 8, '10.22 八条用途');
  ok(T.uses.some(u => u.includes('医疗器械')), '10.23 用途含医疗器械');
  ok(T.uses.some(u => u.includes('自行车架')), '10.24 用途含自行车架');
  ok(T.uses.some(u => u.includes('焊接金属')), '10.25 用途含焊接');
  ok(T.uses.some(u => u.includes('金饰品')), '10.26 用途含金饰品');
  short(T.caveat, 20, '10.27 caveat');
  has(T.caveat, '不可据本表反推', '10.28 caveat 禁止反推');
  has(T.caveat, '错序', '10.29 caveat 说明错序');
}

/* ── 板块 11 · TITANIUM ── */
{
  const V = M.TITANIUM;
  has(V.status, '21 世纪', '11.1 21 世纪材料');
  has(V.merit, '熔点高', '11.2 熔点高');
  has(V.merit, '4.5 g/cm', '11.3 钛密度 4.5');
  has(V.merit, '可塑性好', '11.4 可塑性');
  has(V.corrosion, '海水中数年', '11.5 海水数年');
  has(V.corrosion, '仍光亮如初', '11.6 光亮如初');
  has(V.corrosion, '远优于不锈钢', '11.7 优于不锈钢');
  has(V.use, '火箭', '11.8 用于火箭');
  has(V.use, '通信设备', '11.9 用于通信');
  has(V.body, '相容性', '11.10 人体相容性');
  has(V.body, '人造骨', '11.11 人造骨');
  has(V.figure, '图 8-6', '11.12 图 8-6');
  short(V.caveat, 20, '11.13 caveat');
}

/* ── 板块 12 · SHAPE_MEMORY 与 QUENCH_TEMPER ── */
{
  const S = M.SHAPE_MEMORY;
  has(S.def, '形状记忆效应', '12.1 形状记忆效应');
  has(S.use, '人造卫星', '12.2 用于人造卫星');
  has(S.use, '牙齿矫正器', '12.3 用于牙齿矫正器');
  has(S.example, '钛镍', '12.4 钛镍合金');
  has(S.example, '抛物面', '12.5 抛物面');
  has(S.example, '揉成一团', '12.6 低温揉团');
  has(S.example, '太阳光照射温度升高', '12.7 升温恢复');
  has(S.figure, '图 8-7', '12.8 图 8-7');
  short(S.caveat, 20, '12.9 caveat');
  has(S.caveat, '非正文', '12.10 caveat 说明非正文');

  const Q = M.QUENCH_TEMPER;
  has(Q.intro, '淬火和回火', '12.11 淬火回火');
  has(Q.intro, '硬度和耐磨性增强', '12.12 淬火硬化');
  has(Q.intro, '塑性和韧性却降低', '12.13 淬火变脆');
  has(Q.intro, '韧性可部分恢复', '12.14 回火恢复');
  has(Q.quench, '冷水中', '12.15 淬火入冷水');
  has(Q.temper, '微热片刻', '12.16 回火微热');
  has(Q.temper, '不要使钢针烧红', '12.17 回火不烧红');
  has(Q.temper, '炉灰中', '12.18 回火置炉灰');
  short(Q.caveat, 20, '12.19 caveat');
  has(Q.caveat, '缺字', '12.20 caveat 说明缺字补全');
}

/* ════════════════════════════════════════════════════════════
   三、课题2 金属的化学性质
   ════════════════════════════════════════════════════════════ */

/* ── 板块 13 · TOPIC2_KNOW ── */
{
  const K = M.TOPIC2_KNOW;
  eq(K.length, 4, '13.1 四条知识点');
  has(K[0], '难易和剧烈程度不同', '13.2 第 1 条难易不同');
  has(K[1], '一种单质与一种化合物', '13.3 第 2 条置换定义');
  has(K[2], 'K Ca Na Mg Al Zn Fe Sn Pb', '13.4 第 3 条顺序');
  has(K[2], '由强逐渐减弱', '13.5 第 3 条趋势');
  has(K[3], '判断依据', '13.6 第 4 条判断依据');
  for (let i = 0; i < 4; i++) str(K[i], `13.7.${i} 第 ${i} 条非空`);
}

/* ── 板块 14 · METAL_O2 ── */
{
  const V = M.METAL_O2;
  has(V.general, '大多数金属都能与氧气发生反应', '14.1 总述');
  has(V.general, '难易和剧烈程度是不同的', '14.2 难易不同');
  has(V.roomTemp, '镁、铝等在常温下', '14.3 镁铝常温');
  has(V.roomTemp, '致密的氧化铝', '14.4 致密氧化铝');
  has(V.roomTemp, '阻止铝进一步氧化', '14.5 阻止进一步氧化');
  has(V.roomTemp, '抗腐蚀性能', '14.6 抗腐蚀');
  has(V.highTemp, '铁、铜等', '14.7 铁铜');
  has(V.highTemp, '几乎不与氧气反应', '14.8 常温几乎不反应');
  has(V.highTemp, '高温时能与氧气反应', '14.9 高温能反应');
  has(V.gold, '真金不怕火炼', '14.10 真金不怕火炼');
  has(V.gold, '高温时也不与氧气反应', '14.11 金高温不反应');
  has(V.order, '镁、铝比较活泼', '14.12 镁铝活泼');
  has(V.order, '铁、铜次之', '14.13 铁铜次之');
  has(V.order, '金最不活泼', '14.14 金最不活泼');
  eq(V.equation, '4Al + 3O₂ = 2Al₂O₃', '14.15 铝氧化方程式');
  short(V.caveat, 20, '14.16 caveat');
  has(V.caveat, '未标注反应条件', '14.17 caveat 说明未标条件');
}

/* ── 板块 15 · ALUMINUM_FILM ── */
{
  const V = M.ALUMINUM_FILM;
  has(V.question, '抗腐蚀性能', '15.1 问题');
  has(V.answer, '致密的氧化铝', '15.2 答案致密');
  has(V.answer, '阻止铝进一步氧化', '15.3 阻止氧化');
  has(V.contrast, '覆盖铝的表面', '15.4 覆盖表面');
  has(V.contrast, '保护里层的铝', '15.5 保护里层');
  has(V.contrast, 'Fe₂O₃·xH₂O', '15.6 铁锈成分');
  has(V.contrast, '很疏松', '15.7 铁锈疏松');
  has(V.contrast, '铁制品可以全部锈蚀', '15.8 全部锈蚀');
  has(V.misread, '不是因为铝不活泼', '15.9 辨析非不活泼');
  has(V.misread, '比铁、铜活泼得多', '15.10 铝比铁铜活泼');
  has(V.caution, '钢刷', '15.11 不宜钢刷');
  has(V.caution, '破坏表面的氧化铝保护膜', '15.12 破坏保护膜');
  eq(V.equation, '4Al + 3O₂ = 2Al₂O₃', '15.13 方程式');
  eq(V.aInferredFlag, true, '15.14 aInferredFlag');
  short(V.caveat, 20, '15.15 caveat');
  has(V.caveat, '非教材原文', '15.16 caveat 标注提炼');
}

/* ── 板块 16 · EXP_METAL_ACID ── */
{
  const V = M.EXP_METAL_ACID;
  has(V.title, '金属与盐酸', '16.1 标题');
  eq(V.op.length, 4, '16.2 四步操作');
  has(V.op[0], '燃着的小木条', '16.3 木条验气');
  has(V.op[1], '比较反应的剧烈程度', '16.4 比较剧烈程度');
  has(V.op[3], '稀硫酸代替稀盐酸', '16.5 稀硫酸代替');
  obj(V.phenomenon, '16.6 现象是对象');
  has(V.phenomenon['镁'], '剧烈反应', '16.7 镁剧烈');
  has(V.phenomenon['镁'], '爆鸣声', '16.8 镁爆鸣');
  has(V.phenomenon['锌'], '反应较剧烈', '16.9 锌较剧烈');
  has(V.phenomenon['铁'], '浅绿色', '16.10 铁浅绿色');
  has(V.phenomenon['铁'], 'FeCl₂', '16.11 铁生成亚铁');
  has(V.phenomenon['铜'], '无明显现象', '16.12 铜不反应');
  eq(V.equations.length, 3, '16.13 三个方程式');
  ok(V.equations.some(e => e.includes('Mg + 2HCl')), '16.14 镁方程式');
  ok(V.equations.some(e => e.includes('Zn + 2HCl')), '16.15 锌方程式');
  ok(V.equations.some(e => e.includes('Fe + 2HCl')), '16.16 铁方程式');
  ok(V.equations.some(e => e.includes('FeCl₂')), '16.17 生成 FeCl₂');
  ok(!V.equations.some(e => e.includes('FeCl₃')), '16.18 不生成 FeCl₃');
  eq(V.figures.length, 5, '16.19 五幅图');
  has(V.figures[4], '图 8-12', '16.20 图 8-12 比较');
  has(V.conclusion, '比铜的强', '16.21 结论镁锌铁强于铜');
  has(V.conclusion, '置换出盐酸或稀硫酸中的氢', '16.22 结论置换氢');
  eq(V.questions.length, 2, '16.23 两问');
  eq(V.aInferredFlag, true, '16.24 aInferredFlag');
  short(V.caveat, 20, '16.25 caveat');
}

/* ── 板块 17 · DISPLACEMENT ── */
{
  const V = M.DISPLACEMENT;
  has(V.def, '由一种单质与一种化合物反应', '17.1 置换定义前半');
  has(V.def, '生成另一种单质和另一种化合物', '17.2 置换定义后半');
  has(V.def, '置换反应', '17.3 命名');
  has(V.feature, '一种单质与一种化合物', '17.4 特征');
  has(V.form, 'A + BC', '17.5 通式');
  has(V.compare, '化合反应', '17.6 对比化合');
  has(V.compare, '分解反应', '17.7 对比分解');
  has(V.compare, '多变一', '17.8 化合多变一');
  has(V.compare, '一变多', '17.9 分解一变多');
  has(V.compare, '单质换单质', '17.10 置换单质换单质');
  has(V.examples, '硫酸铜', '17.11 例含硫酸铜');
  short(V.caveat, 20, '17.12 caveat');
  has(V.caveat, '字母式', '17.13 caveat 说明字母式来源');
}

/* ── 板块 18 · ACTIVITY_SERIES ── */
{
  const V = M.ACTIVITY_SERIES;
  eq(V.series.length, 15, '18.1 十五个位置');
  eq(V.series[0], 'K', '18.2 第一位钾');
  eq(V.series[6], 'Fe', '18.3 第七位铁');
  eq(V.series[9], '(H)', '18.4 第十位氢');
  eq(V.series[14], 'Au', '18.5 末位金');
  eq(V.text, 'K Ca Na Mg Al Zn Fe Sn Pb (H) Cu Hg Ag Pt Au', '18.6 全文');
  has(V.trend, '由强逐渐减弱', '18.7 趋势');
  has(V.origin, '去伪存真', '18.8 来源去伪存真');
  has(V.origin, '由表及里', '18.9 来源由表及里');
  has(V.basis, '紫红色的铜', '18.10 依据铜紫红');
  has(V.basis, '置换出来', '18.11 依据置换');
  ok(!V.series.includes('Si'), '18.12 不含硅');
  ok(!V.series.includes('C'), '18.13 不含碳');
  const idxFe = V.series.indexOf('Fe');
  const idxCu = V.series.indexOf('Cu');
  ok(idxFe < idxCu, '18.14 铁在铜前');
  const idxH = V.series.indexOf('(H)');
  const idxAg = V.series.indexOf('Ag');
  ok(idxH < idxCu && idxCu < idxAg, '18.15 氢铜银顺序');
  short(V.caveat, 20, '18.16 caveat');
  has(V.caveat, '不是金属元素', '18.17 caveat 氢非金属');
}

/* ── 板块 19 · ACTIVITY_APPLY ── */
{
  const V = M.ACTIVITY_APPLY;
  has(V.intro, '工农业生产', '19.1 应用领域');
  eq(V.rules.length, 3, '19.2 三条依据');
  has(V.rules[0], '位置越靠前', '19.3 第 1 条靠前');
  has(V.rules[0], '活动性就越强', '19.4 第 1 条活动性强');
  has(V.rules[1], '位于氢前面的金属', '19.5 第 2 条氢前');
  has(V.rules[1], '盐酸、稀硫酸中的氢', '19.6 第 2 条置换氢');
  has(V.rules[2], '位于前面的金属', '19.7 第 3 条前面金属');
  has(V.rules[2], '化合物的溶液', '19.8 第 3 条化合物溶液');
  has(V.scope, '共用同一张顺序表', '19.9 同一张表');
  has(V.scope, '第 1 条比活泼性', '19.10 第 1 条角度');
  has(V.scope, '第 2 条比与酸反应', '19.11 第 2 条角度');
  has(V.scope, '第 3 条比与盐溶液反应', '19.12 第 3 条角度');
  short(V.caveat, 20, '19.13 caveat');
  has(V.caveat, '非教材原文', '19.14 caveat 标注整理');
}

/* ── 板块 20 · EXP_METAL_SALT ── */
{
  const V = M.EXP_METAL_SALT;
  has(V.title, '金属化合物溶液', '20.1 标题');
  eq(V.op.length, 3, '20.2 三步操作');
  has(V.op[0], '砂纸打磨', '20.3 砂纸打磨');
  has(V.op[0], '硫酸铜溶液', '20.4 硫酸铜');
  has(V.op[1], '硝酸银溶液', '20.5 硝酸银');
  has(V.op[2], '硫酸铝溶液', '20.6 硫酸铝');
  obj(V.phenomenon, '20.7 现象对象');
  has(V.phenomenon['铝丝硫酸铜'], '紫红色的铜', '20.8 铝置换铜');
  has(V.phenomenon['铝丝硫酸铜'], '由蓝色逐渐变无色', '20.9 溶液蓝色变无色');
  has(V.phenomenon['铜丝硝酸银'], '银白色的银', '20.10 铜置换银');
  has(V.phenomenon['铜丝硝酸银'], '变蓝色', '20.11 溶液变蓝');
  has(V.phenomenon['铜丝硫酸铝'], '无明显现象', '20.12 铜不置换铝');
  eq(V.equations.length, 2, '20.13 两个方程式');
  ok(V.equations.some(e => e.includes('2Al + 3CuSO₄')), '20.14 铝置换铜式');
  ok(V.equations.some(e => e.includes('Cu + 2AgNO₃')), '20.15 铜置换银式');
  has(V.conclusion, 'Al > Cu > Ag', '20.16 结论顺序');
  eq(V.figures.length, 2, '20.17 两幅图');
  eq(V.questions.length, 2, '20.18 两问');
  eq(V.aInferredFlag, true, '20.19 aInferredFlag');
  short(V.caveat, 20, '20.20 caveat');
}

/* ════════════════════════════════════════════════════════════
   四、课题3 金属资源的利用和保护
   ════════════════════════════════════════════════════════════ */

/* ── 板块 21 · TOPIC3_KNOW ── */
{
  const K = M.TOPIC3_KNOW;
  eq(K.length, 4, '21.1 四条知识点');
  has(K[0], '一氧化碳夺取铁矿石里的氧', '21.2 第 1 条还原原理');
  has(K[0], 'Fe₂O₃ + 3CO', '21.3 第 1 条方程式');
  has(K[0], '高温', '21.4 第 1 条高温条件');
  has(K[1], '含有杂质', '21.5 第 2 条杂质');
  has(K[2], '与空气和水', '21.6 第 3 条锈蚀条件');
  has(K[2], '隔绝了空气和水', '21.7 第 3 条隔绝');
  has(K[3], '防止金属腐蚀', '21.8 第 4 条途径1');
  has(K[3], '回收利用', '21.9 第 4 条途径2');
  has(K[3], '开采矿物', '21.10 第 4 条途径3');
  has(K[3], '代用品', '21.11 第 4 条途径4');
}

/* ── 板块 22 · METAL_RESOURCE_DIST ── */
{
  const V = M.METAL_RESOURCE_DIST;
  has(V.where, '地壳和海洋', '22.1 存在于地壳海洋');
  has(V.form, '金、银等有单质形式', '22.2 金银单质');
  has(V.form, '其余都以化合物的形式存在', '22.3 其余化合物');
  eq(V.figures.length, 2, '22.4 两幅图');
  has(V.figures[0], '图 8-15', '22.5 图 8-15 金');
  has(V.figures[1], '图 8-16', '22.6 图 8-16 银');
  obj(V.abundance, '22.7 丰度表对象');
  eq(V.abundance.unit, '质量分数/%', '22.8 丰度单位');
  eq(V.abundance.values.length, 10, '22.9 十个数值');
  eq(V.abundance.values[0], '7.73', '22.10 首值 7.73');
  eq(V.abundance.values[9], '0.000 000 5', '22.11 末值');
  has(V.mining, '开采价值', '22.12 开采价值');
  has(V.china, '钨、钼、钛、锡、锑', '22.13 我国居前元素');
  has(V.amount, '提取量最大的是铁', '22.14 提取量最大铁');
  short(V.caveat, 20, '22.15 caveat');
  has(V.caveat, '不可据本表反推', '22.16 caveat 禁止反推');
}

/* ── 板块 23 · METAL_ORES ── */
{
  const V = M.METAL_ORES;
  has(V.title, '图 8-17', '23.1 图号');
  eq(V.ores.length, 6, '23.2 六种矿石');
  const m = {};
  for (const o of V.ores) m[o.name] = o.main;
  eq(m['赤铁矿'], 'Fe₂O₃', '23.3 赤铁矿 Fe₂O₃');
  eq(m['磁铁矿'], 'Fe₃O₄', '23.4 磁铁矿 Fe₃O₄');
  eq(m['菱铁矿'], 'FeCO₃', '23.5 菱铁矿 FeCO₃');
  eq(m['铝土矿'], 'Al₂O₃', '23.6 铝土矿 Al₂O₃');
  eq(m['黄铜矿'], 'CuFeS₂', '23.7 黄铜矿 CuFeS₂');
  eq(m['辉铜矿'], 'Cu₂S', '23.8 辉铜矿 Cu₂S');
  short(V.caveat, 20, '23.9 caveat');
  has(V.caveat, '无缺字', '23.10 caveat 无缺字');
}

/* ── 板块 24 · IRON_SMELT ── */
{
  const V = M.IRON_SMELT;
  has(V.principle, '一氧化碳与氧化铁', '24.1 原理');
  has(V.experiment, '红棕色逐渐变黑', '24.2 红棕变黑');
  has(V.experiment, '澄清石灰水变浑浊', '24.3 石灰水浑浊');
  has(V.experiment, '证明有二氧化碳生成', '24.4 证明 CO₂');
  eq(V.equation, 'Fe₂O₃ + 3CO =(高温)= 2Fe + 3CO₂', '24.5 方程式');
  has(V.figure, '图 8-20', '24.6 图 8-20');
  has(V.history, '春秋战国', '24.7 春秋战国');
  has(V.history, '1 世纪起', '24.8 1 世纪');
  eq(V.historyFigures.length, 2, '24.9 两幅历史图');
  has(V.historyFigures[0], '天工开物', '24.10 天工开物');
  has(V.historyFigures[1], '1996 年', '24.11 1996 年邮票');
  has(V.production, '10 亿吨', '24.12 2020 粗钢 10 亿吨');
  short(V.caveat, 20, '24.13 caveat');
  has(V.caveat, '缺字', '24.14 caveat 说明缺字补全');
}

/* ── 板块 25 · BLAST_FURNACE ── */
{
  const V = M.BLAST_FURNACE;
  has(V.process, '铁矿石、焦炭和石灰石', '25.1 三种原料');
  has(V.process, '一氧化碳把铁从铁矿石里还原出来', '25.2 还原');
  eq(V.reactions.length, 3, '25.3 三个反应');
  ok(V.reactions.some(x => x.includes('3CO + Fe₂O₃')), '25.4 还原氧化铁');
  ok(V.reactions.some(x => x.includes('CO₂ + C')), '25.5 生成一氧化碳');
  ok(V.reactions.some(x => x.includes('C + O₂')), '25.6 焦炭燃烧');
  has(V.reactions[0], '还原氧化铁', '25.7 反应1 注解');
  has(V.reactions[1], '生成一氧化碳', '25.8 反应2 注解');
  has(V.reactions[2], '供热', '25.9 反应3 注解');
  has(V.limestone, '二氧化硅转变为炉渣', '25.10 石灰石造渣');
  has(V.complexity, '复杂的过程', '25.11 复杂过程');
  eq(V.figures.length, 2, '25.12 两幅图');
  has(V.figures[0], '图 8-21', '25.13 图 8-21');
  short(V.caveat, 20, '25.14 caveat');
  has(V.caveat, '推理补全', '25.15 caveat 标注推理补全');
}

/* ── 板块 26 · SMELT_CALC ── */
{
  const V = M.SMELT_CALC;
  has(V.principle, '含有杂质', '26.1 杂质原则');
  has(V.example, '1 000 t', '26.2 例题 1000 t');
  has(V.example, '80%', '26.3 例题 80%');
  has(V.example, '96%', '26.4 例题 96%');
  eq(V.steps.length, 3, '26.5 三步');
  has(V.steps[0], '800 t', '26.6 第一步 800 t');
  has(V.steps[1], '560 t', '26.7 第二步 560 t');
  has(V.steps[1], '2×56', '26.8 相对质量 2×56');
  has(V.steps[2], '583 t', '26.9 第三步 583 t');
  has(V.steps[2], '÷ 96%', '26.10 第三步除法');
  has(V.answer, '583 t', '26.11 答案 583 t');
  has(V.key, '先按化学方程式由氧化铁算纯铁', '26.12 关键第一步');
  has(V.key, '质量分数除法', '26.13 关键第二步');
  has(V.key, '两步换算', '26.14 两步换算');
  short(V.caveat, 20, '26.15 caveat');
  has(V.caveat, '复原步骤', '26.16 caveat 说明复原');
}

/* ── 板块 27 · RUST_CONDITION ── */
{
  const V = M.RUST_CONDITION;
  has(V.title, '铁制品锈蚀的条件', '27.1 标题');
  has(V.given, '干燥的空气中不易生锈', '27.2 干燥不易锈');
  has(V.given, '潮湿的空气中容易生锈', '27.3 潮湿易锈');
  has(V.materials, '洁净无锈的铁钉', '27.4 铁钉');
  has(V.materials, '煮沸迅速冷却的蒸馏水', '27.5 蒸馏水');
  has(V.materials, '植物油', '27.6 植物油');
  has(V.materials, '氯化钙', '27.7 干燥剂氯化钙');
  has(V.procedure, '连续观察约一周', '27.8 观察一周');
  has(V.conclusion, '铁与空气中的氧气、水蒸气', '27.9 结论氧气水蒸气');
  has(V.conclusion, '发生化学反应', '27.10 结论化学反应');
  has(V.need, '能够发生反应的物质', '27.11 条件1');
  has(V.need, '相互接触', '27.12 条件2');
  has(V.need, '生成物不会对反应起阻碍作用', '27.13 条件3');
  has(V.rust, 'Fe₂O₃·xH₂O', '27.14 铁锈成分');
  has(V.rust, '很疏松', '27.15 铁锈疏松');
  has(V.rust, '铁制品可以全部锈蚀', '27.16 全部锈蚀');
  has(V.distilled, '除去水中溶解的氧气', '27.17 蒸馏水除氧');
  has(V.figure, '图 8-23', '27.18 图 8-23');
  eq(V.aInferredFlag, true, '27.19 aInferredFlag');
  short(V.caveat, 20, '27.20 caveat');
}

/* ── 板块 28 · RUST_PREVENT ── */
{
  const V = M.RUST_PREVENT;
  has(V.principle, '寻找防止铁制品锈蚀的方法', '28.1 原则');
  has(V.methods, '涂油', '28.2 涂油');
  has(V.methods, '刷漆', '28.3 刷漆');
  has(V.methods, '镀耐磨和耐腐蚀的铬', '28.4 镀铬');
  has(V.methods, '不锈钢', '28.5 不锈钢');
  has(V.core, '与空气和水', '28.6 核心空气水');
  has(V.core, '隔绝了空气和水', '28.7 核心隔绝');
  has(V.core, '在一定程度上', '28.8 核心一定程度');
  has(V.logic, '把铁与氧气和水隔开', '28.9 统一判据');
  has(V.logic, '改变铁本身的组成', '28.10 不锈钢改变组成');
  eq(V.questions.length, 2, '28.11 两问');
  has(V.questions[1], '自行车', '28.12 问2 自行车');
  has(V.figure, '图 8-24', '28.13 图 8-24');
  eq(V.aInferredFlag, true, '28.14 aInferredFlag');
  short(V.caveat, 20, '28.15 caveat');
  has(V.caveat, '非教材原文', '28.16 caveat 标注整理');
}

/* ── 板块 29 · RESOURCE_PROTECT ── */
{
  const V = M.RESOURCE_PROTECT;
  has(V.urgency, '数以亿吨计', '29.1 亿吨计');
  has(V.urgency, '20%~40%', '29.2 报废 20%~40%');
  has(V.nonrenewable, '不能再生', '29.3 不能再生');
  eq(V.ways.length, 4, '29.4 四条途径');
  const w = V.ways.map(x => x.way);
  eq(w[0], '防止金属的腐蚀', '29.5 途径1');
  eq(w[1], '金属的回收利用', '29.6 途径2');
  eq(w[2], '有计划、合理地开采矿物', '29.7 途径3');
  eq(w[3], '寻找金属的代用品', '29.8 途径4');
  has(V.ways[1].detail, '便宜 20%', '29.9 铝罐便宜 20%');
  has(V.ways[1].detail, '95% 的能源', '29.10 节约 95% 能源');
  has(V.ways[1].detail, '50% 以上的铁', '29.11 铁回收 50%');
  has(V.ways[1].detail, '90% 以上的金', '29.12 金回收 90%');
  has(V.ways[3].detail, '塑料', '29.13 代用品塑料');
  has(V.pollution, '废旧电池', '29.14 废旧电池');
  has(V.pollution, '铅、镍、镉、汞', '29.15 四种重金属');
  has(V.pollution, '地下水和土壤', '29.16 污染地下水土壤');
  has(V.pollution, '一举两得', '29.17 一举两得');
  has(V.lead, '铅酸蓄电池', '29.18 再生铅');
  has(V.years, '图 8-25', '29.19 图 8-25');
  short(V.caveat, 20, '29.20 caveat');
}

/* ── 板块 30 · RARE_EARTH ── */
{
  const V = M.RARE_EARTH;
  has(V.def, '工业的维生素', '30.1 工业的维生素');
  has(V.def, '尖端科技领域', '30.2 尖端科技');
  has(V.def, '不可再生', '30.3 不可再生');
  has(V.reserve, '居世界第一位', '30.4 储量第一');
  has(V.reserve, '75%', '30.5 1970 年 75%');
  has(V.reserve, '55%', '30.6 2005 年 55%');
  has(V.output, '80% 以上', '30.7 产量 80%');
  has(V.output, '15~20 年', '30.8 储备 15~20 年');
  has(V.consume, '居世界第一位', '30.9 消费第一');
  has(V.consume, '50% 以上', '30.10 新材料占 50%');
  has(V.consume, '60% 以上', '30.11 出口 60%');
  has(V.problem, '低端稀土产品', '30.12 低端产品');
  has(V.problem, '乱采滥挖', '30.13 乱采滥挖');
  has(V.policy, '1999 年', '30.14 1999 配额');
  has(V.policy, '2011 年', '30.15 2011 年意见');
  has(V.task, '谈谈你的看法', '30.16 讨论任务');
  short(V.caveat, 20, '30.17 caveat');
  has(V.caveat, '估算值', '30.18 caveat 说明估算');
}

/* ════════════════════════════════════════════════════════════
   五、习题、实验活动、小结
   ════════════════════════════════════════════════════════════ */

/* ── 板块 31 · TOPIC1_EXERCISES ── */
{
  const E = M.TOPIC1_EXERCISES;
  eq(E.length, 6, '31.1 六题');
  eq(E[0].no, 1, '31.2 第 1 题号');
  eq(E[0].type, '填空', '31.3 第 1 题题型');
  eq(E[0].items.length, 3, '31.4 第 1 题三小问');
  has(E[0].items[1].sub, '铝箔', '31.5 第 1 题铝箔');
  eq(E[0].items[1].aInferred, '延展性', '31.6 铝箔答案延展性');
  eq(E[0].items[2].aInferred, '导电性', '31.7 铜插头导电性');
  eq(E[1].no, 2, '31.8 第 2 题号');
  eq(E[1].type, '判断', '31.9 第 2 题判断');
  eq(E[1].items.length, 3, '31.10 第 2 题三小问');
  eq(E[1].items[0].aInferred, '错', '31.11 地壳含量最高是铁=错');
  has(E[1].items[0].why, '铝', '31.12 理由含铝');
  eq(E[1].items[1].aInferred, '错', '31.13 钢是很纯的铁=错');
  eq(E[1].items[2].aInferred, '对', '31.14 合金抗腐蚀更好=对');
  eq(E[2].no, 3, '31.15 第 3 题号');
  has(E[2].q, '硬币', '31.16 第 3 题硬币');
  eq(E[3].no, 4, '31.17 第 4 题号');
  eq(E[3].items.length, 4, '31.18 第 4 题四小问');
  has(E[3].items[0].aInferred, '不锈钢', '31.19 手术刀不锈钢');
  has(E[3].items[3].sub, '自行车支架', '31.20 自行车支架');
  eq(E[4].no, 5, '31.21 第 5 题号');
  obj(E[4].data, '31.22 第 5 题数据');
  eq(E[4].data['熔点'], '2 500 ℃', '31.23 熔点 2500');
  eq(E[4].data['密度'], '3 g/cm³', '31.24 密度 3');
  eq(E[5].no, 6, '31.25 第 6 题号');
  eq(E[5].type, '计算', '31.26 第 6 题计算');
  has(E[5].aInferred, '0.32%', '31.27 第 6 题答案 0.32%');
  has(E[5].why, '12/44', '31.28 理由含 12/44');
  for (const e of E) {
    if (e.aInferredFlag === true) ok(true, `31.29 第 ${e.no} 题 flag`);
    else ok(typeof e.aInferred === 'string' && (e.aInferred.includes('未还原') || e.aInferred.includes('未给出')), `31.29 第 ${e.no} 题无 flag 须说明不作推断`);
    short(e.caveat, 10, `31.30 第 ${e.no} 题 caveat`);
  }
}

/* ── 板块 32 · TOPIC2_EXERCISES ── */
{
  const E = M.TOPIC2_EXERCISES;
  eq(E.length, 8, '32.1 八题');
  has(E[0].q, '铝制品却很耐腐蚀', '32.2 第 1 题铝耐腐蚀');
  has(E[0].aInferred, '致密的氧化铝薄膜', '32.3 第 1 题答案');
  has(E[0].aInferred, '破坏这层致密的氧化膜', '32.4 第 1 题钢刷');
  has(E[1].q, '波尔多液', '32.5 第 2 题波尔多液');
  has(E[1].aInferred, 'Fe + CuSO₄ = FeSO₄ + Cu', '32.6 第 2 题方程式');
  has(E[1].aInferred, '腐蚀铁制容器', '32.7 第 2 题腐蚀容器');
  eq(E[2].no, 3, '32.8 第 3 题号');
  eq(E[3].no, 4, '32.9 第 4 题号');
  has(E[3].aInferred, '2Mg + O₂', '32.10 第 4 题镁燃烧');
  has(E[3].aInferred, '铜与盐酸不反应', '32.11 第 4 题铜不反应');
  eq(E[4].no, 5, '32.12 第 5 题号');
  eq(E[4].items.length, 4, '32.13 第 5 题四小问');
  eq(E[4].items[0].aInferred, '不反应', '32.14 银与盐酸不反应');
  has(E[4].items[1].aInferred, 'Zn + CuSO₄', '32.15 锌置换铜');
  eq(E[4].items[2].aInferred, '不反应', '32.16 铜与硫酸锌不反应');
  has(E[4].items[3].aInferred, 'Al + 3AgNO₃', '32.17 铝置换银');
  eq(E[5].no, 6, '32.18 第 6 题号');
  eq(E[5].items.length, 2, '32.19 第 6 题两小问');
  has(E[5].items[1].step, '过量铁粉', '32.20 除杂加过量铁粉');
  eq(E[6].no, 7, '32.21 第 7 题号');
  eq(E[6].type, '推断', '32.22 第 7 题推断');
  eq(E[6].aInferred, 'X > Y > Z', '32.23 第 7 题答案');
  has(E[7].q, '30 g', '32.24 第 8 题 30 g');
  has(E[7].aInferred, '2.5 g', '32.25 第 8 题镁产氢 2.5 g');
  has(E[7].aInferred, '0.92 g', '32.26 第 8 题锌产氢 0.92 g');
  has(E[7].aInferred, '1.07 g', '32.27 第 8 题铁产氢 1.07 g');
  has(E[7].aInferred, '360 g', '32.28 第 8 题需镁 360 g');
  has(E[7].aInferred, '975 g', '32.29 第 8 题需锌 975 g');
  has(E[7].aInferred, '840 g', '32.30 第 8 题需铁 840 g');
  for (const e of E) {
    if (e.aInferredFlag === true) ok(true, `32.31 第 ${e.no} 题 flag`);
    else ok(typeof e.aInferred === 'string' && (e.aInferred.includes('未还原') || e.aInferred.includes('未给出')), `32.31 第 ${e.no} 题无 flag 须说明不作推断`);
    short(e.caveat, 10, `32.32 第 ${e.no} 题 caveat`);
  }
}

/* ── 板块 33 · TOPIC3_EXERCISES ── */
{
  const E = M.TOPIC3_EXERCISES;
  eq(E.length, 7, '33.1 七题');
  eq(E[0].no, 1, '33.2 第 1 题号');
  eq(E[0].items.length, 4, '33.3 第 1 题四小问');
  eq(E[0].items[0].aInferred, 'Fe₂O₃', '33.4 赤铁矿 Fe₂O₃');
  eq(E[0].items[1].aInferred, 'Fe₃O₄', '33.5 磁铁矿 Fe₃O₄');
  eq(E[0].items[2].aInferred, 'FeCO₃', '33.6 菱铁矿 FeCO₃');
  eq(E[0].items[3].aInferred, 'Al₂O₃', '33.7 铝土矿 Al₂O₃');
  eq(E[1].no, 2, '33.8 第 2 题号');
  eq(E[1].items.length, 4, '33.9 第 2 题四小问');
  has(E[1].items[0].aInferred, '不易生锈', '33.10 干燥不易锈');
  has(E[1].items[1].aInferred, '容易生锈', '33.11 潮湿易锈');
  has(E[1].items[2].aInferred, '最容易生锈', '33.12 食盐水最易锈');
  has(E[1].items[3].aInferred, '不易生锈', '33.13 植物油不易锈');
  eq(E[2].no, 3, '33.14 第 3 题号');
  eq(E[2].items.length, 2, '33.15 第 3 题两小问');
  has(E[2].items[0].aInferred, '干燥', '33.16 沙漠干燥');
  has(E[2].items[1].aInferred, '水被油膜封住', '33.17 先擦净再上油');
  eq(E[3].no, 4, '33.18 第 4 题号');
  has(E[3].q, 'ZnCO₃', '33.19 第 4 题炉甘石');
  has(E[3].q, 'Cu₂O', '33.20 第 4 题赤铜');
  has(E[3].aInferred, 'ZnCO₃ =(高温)= ZnO + CO₂', '33.21 第 4 题分解式');
  has(E[3].aInferred, '2Cu₂O + C', '33.22 第 4 题还原式');
  eq(E[4].no, 5, '33.23 第 5 题号');
  has(E[4].q, '5 000 t', '33.24 第 5 题 5000 t');
  has(E[4].q, '76%', '33.25 第 5 题 76%');
  has(E[4].aInferred, '2 714 t', '33.26 第 5 题答案');
  has(E[4].why, '112/160', '33.27 第 5 题 112/160');
  eq(E[5].no, 6, '33.28 第 6 题号');
  has(E[5].q, '2 000 t', '33.29 第 6 题 2000 t');
  has(E[5].q, '3%', '33.30 第 6 题 3%');
  has(E[5].aInferred, '2 977 t', '33.31 第 6 题答案');
  has(E[5].why, '168/232', '33.32 第 6 题 168/232');
  eq(E[6].no, 7, '33.33 第 7 题号');
  eq(E[6].type, '实践', '33.34 第 7 题实践');
  has(E[6].aInferred, '方案一', '33.35 第 7 题方案一');
  for (const e of E) { eq(e.aInferredFlag, true, `33.36 第 ${e.no} 题 flag`); short(e.caveat, 10, `33.37 第 ${e.no} 题 caveat`); }
}

/* ── 板块 34 · EXP_ACT_4 ── */
{
  const V = M.EXP_ACT_4;
  has(V.title, '实验活动4', '34.1 实验活动号');
  has(V.title, '金属的物理性质', '34.2 标题物理性质');
  eq(V.aims.length, 2, '34.3 两个目的');
  has(V.aims[0], '巩固和加深', '34.4 目的1');
  has(V.aims[1], '实验设计能力', '34.5 目的2');
  eq(V.apparatus.length, 8, '34.6 八件仪器');
  ok(V.apparatus.includes('坩埚钳'), '34.7 坩埚钳');
  ok(V.apparatus.includes('酒精灯'), '34.8 酒精灯');
  eq(V.reagents.length, 11, '34.9 十一种试剂');
  ok(V.reagents.includes('镁条'), '34.10 镁条');
  ok(V.reagents.includes('铁粉'), '34.11 铁粉');
  ok(V.reagents.includes('黄铜片（或白铜片）'), '34.12 黄铜片');
  ok(V.reagents.includes('硝酸银溶液'), '34.13 硝酸银溶液');
  eq(V.steps.length, 6, '34.14 六步');
  has(V.steps[0].see, '紫红色', '34.15 铜紫红');
  has(V.steps[1].see, '黄铜（合金）比铜（纯金属）硬', '34.16 合金比纯金属硬');
  has(V.steps[2].see, '灯泡发光', '34.17 导电性灯泡发光');
  has(V.steps[3].see, '氧化铜', '34.18 铜加热变黑');
  has(V.steps[4].see, '镁反应最剧烈', '34.19 镁最剧烈');
  has(V.steps[4].see, '铜不反应', '34.20 铜不反应');
  has(V.steps[5].see, 'Fe > Cu > Ag', '34.21 铁铜银顺序');
  eq(V.questions.length, 2, '34.22 两问');
  has(V.questions[1], '铁粉', '34.23 问2 铁粉');
  eq(V.questionAnswers.length, 2, '34.24 两答');
  has(V.questionAnswers[0], '置换反应', '34.25 答1 置换反应');
  has(V.questionAnswers[1], '灰黑色', '34.26 答2 铁粉灰黑');
  eq(V.aInferredFlag, true, '34.27 aInferredFlag');
  short(V.caveat, 20, '34.28 caveat');
  has(V.caveat, '未附答案', '34.29 caveat 说明无答案');
}

/* ── 板块 35 · UNIT_SUMMARY ── */
{
  const V = M.UNIT_SUMMARY;
  eq(V.sections.length, 3, '35.1 三节');
  has(V.sections[0], '金属材料', '35.2 节1');
  has(V.sections[1], '化学性质', '35.3 节2');
  has(V.sections[2], '利用和保护', '35.4 节3');
  obj(V.material, '35.5 material 对象');
  has(V.material.metalVsNonmetal, '非金属', '35.6 金属非金属对比');
  has(V.material.metalVsNonmetal, '有些是气体', '35.7 非金属有气体');
  has(V.material.alloyDef, '熔合', '35.8 合金定义熔合');
  has(V.material.alloyBetter, '大量使用的金属材料是合金', '35.9 大量用合金');
  obj(V.chemical, '35.10 chemical 对象');
  has(V.chemical.react, '氧气、盐酸和稀硫酸', '35.11 反应对象');
  has(V.chemical.displacement, '置换反应', '35.12 置换反应');
  has(V.chemical.forms, 'A + B = C', '35.13 化合通式');
  has(V.chemical.forms, 'A = B + C', '35.14 分解通式');
  has(V.chemical.forms, 'A + BC = AC + B', '35.15 置换通式');
  has(V.chemical.series, 'K Ca Na Mg Al Zn Fe Sn Pb', '35.16 顺序');
  obj(V.resource, '35.17 resource 对象');
  has(V.resource.smelt, '一氧化碳夺取铁矿石里的氧', '35.18 冶炼原理');
  has(V.resource.smelt, '有关杂质的计算', '35.19 杂质计算');
  has(V.resource.rust, '与空气和水', '35.20 锈蚀条件');
  has(V.resource.rust, '不锈钢', '35.21 防锈不锈钢');
  has(V.resource.protect, '防止金属腐蚀', '35.22 保护途径');
  short(V.caveat, 20, '35.23 caveat');
  has(V.caveat, '未附答案', '35.24 caveat 说明留空');
}

/* ════════════════════════════════════════════════════════════
   六、metalOf
   ════════════════════════════════════════════════════════════ */

/* ── 板块 36 · metalOf 三态与字段 ── */
{
  eq(M.metalOf(''), null, '36.1 空串返回 null');
  eq(M.metalOf(null), null, '36.2 null 返回 null');
  eq(M.metalOf(undefined), null, '36.3 undefined 返回 null');
  eq(M.metalOf('   '), null, '36.4 纯空白返回 null');
  const r = M.metalOf('铝');
  obj(r, '36.5 命中返回对象');
  eq(Object.keys(r).length, 4, '36.6 命中恰好 4 键');
  eq(Object.keys(r).join(','), '对象,性质,用途,关键提醒', '36.7 字段顺序');
  ok(!('说明' in r), '36.8 命中无 说明 键');
  const u = M.metalOf('量子计算机');
  eq(Object.keys(u).length, 5, '36.9 未匹配 5 键');
  ok('说明' in u, '36.10 未匹配有 说明');
  eq(u['对象'], null, '36.11 未匹配业务字段为 null');
  eq(u['性质'], null, '36.12 未匹配性质 null');
  eq(u['用途'], null, '36.13 未匹配用途 null');
  eq(u['关键提醒'], null, '36.14 未匹配关键提醒 null');
  has(u['说明'], '未匹配', '36.15 说明含未匹配');
  has(u['说明'], '合金', '36.16 说明列出覆盖范围');
  eq(JSON.stringify(M.metalOf('铝')), JSON.stringify(M.metalOf('铝')), '36.17 同输入结果稳定');
}

/* ── 板块 37 · metalOf 铁 ── */
{
  const r = M.metalOf('铁');
  eq(r['对象'], '铁', '37.1 对象铁');
  has(r['性质'], '银白色', '37.2 铁银白色');
  has(r['性质'], '7.86', '37.3 铁密度 7.86');
  has(r['性质'], '1 535', '37.4 铁熔点 1535');
  has(r['性质'], '延展性', '37.5 铁延展性');
  has(r['用途'], '铁锅', '37.6 铁锅');
  str(r['关键提醒'], '37.7 关键提醒非空');
  const r2 = M.metalOf('铁锅');
  eq(r2['对象'], '铁', '37.8 铁锅归铁');
  const r3 = M.metalOf('菜刀为什么用铁');
  eq(r3['对象'], '铁', '37.9 菜刀问题归铁');
}

/* ── 板块 38 · metalOf 铝 ── */
{
  const r = M.metalOf('铝');
  eq(r['对象'], '铝', '38.1 对象铝');
  has(r['性质'], '银白色', '38.2 铝银白色');
  has(r['性质'], '2.70', '38.3 铝密度 2.70');
  has(r['性质'], '延展性', '38.4 铝延展性');
  has(r['性质'], '致密的氧化铝', '38.5 铝致密氧化膜');
  has(r['用途'], '铝箔', '38.6 铝箔');
  has(r['用途'], '铝合金', '38.7 铝合金');
  has(r['用途'], '地壳中含量最高', '38.8 铝地壳最高');
  has(r['关键提醒'], '不是因为铝不活泼', '38.9 提醒非不活泼');
  has(r['关键提醒'], '铝比铁活泼得多', '38.10 提醒铝比铁活泼');
  has(r['关键提醒'], '钢刷', '38.11 提醒钢刷');
  const r2 = M.metalOf('铝箔');
  eq(r2['对象'], '铝', '38.12 铝箔归铝');
}

/* ── 板块 39 · metalOf 铜、银、金 ── */
{
  const cu = M.metalOf('铜');
  eq(cu['对象'], '铜', '39.1 对象铜');
  has(cu['性质'], '紫红色', '39.2 铜紫红');
  has(cu['性质'], '8.92', '39.3 铜密度 8.92');
  has(cu['性质'], '1 083', '39.4 铜熔点 1083');
  has(cu['性质'], '仅次于银', '39.5 铜导电仅次于银');
  has(cu['用途'], '电线', '39.6 铜用于电线');
  const cu2 = M.metalOf('铜丝');
  eq(cu2['对象'], '铜', '39.7 铜丝归铜');

  const ag = M.metalOf('银');
  eq(ag['对象'], '银', '39.8 对象银');
  has(ag['性质'], '导电、导热性最好', '39.9 银导电最好');
  has(ag['性质'], '不活泼', '39.10 银化学性质不活泼');
  has(ag['性质'], '单质形式存在', '39.11 银有单质存在');
  eq(M.metalOf('硝酸银')['对象'], null, '39.12 硝酸银不归银');

  const au = M.metalOf('金');
  eq(au['对象'], '金', '39.13 对象金');
  has(au['性质'], '黄色', '39.14 金呈黄色');
  has(au['性质'], '真金不怕火炼', '39.15 真金不怕火炼');
  has(au['性质'], '极不活泼', '39.16 金极不活泼');
}

/* ── 板块 40 · metalOf 钨铬汞 ── */
{
  const w = M.metalOf('钨');
  eq(w['对象'], '钨', '40.1 对象钨');
  has(w['性质'], '3 410', '40.2 钨熔点 3410');
  has(w['用途'], '灯丝', '40.3 钨做灯丝');
  const cr = M.metalOf('铬');
  eq(cr['对象'], '铬', '40.4 对象铬');
  has(cr['性质'], '硬度最高', '40.5 铬硬度最高');
  has(cr['用途'], '镀', '40.6 铬用于镀层');
  const hg = M.metalOf('汞');
  eq(hg['对象'], '汞', '40.7 对象汞');
  has(hg['性质'], '液态金属', '40.8 汞常温液态金属');
  has(hg['性质'], '232', '40.9 汞熔点 232');
  has(hg['用途'], '体温计', '40.10 汞用于体温计');
}

/* ── 板块 41 · metalOf 合金、生铁、钢、不锈钢 ── */
{
  const a = M.metalOf('合金');
  eq(a['对象'], '合金', '41.1 对象合金');
  has(a['性质'], '加热熔合', '41.2 合金加热熔合');
  has(a['性质'], '强度和硬度', '41.3 合金强度硬度');
  has(a['性质'], '硬度', '41.4 合金硬度');
  has(a['关键提醒'], '混合物', '41.5 提醒合金是混合物');
  has(a['关键提醒'], '拌在一起', '41.5b 提醒非拌合');
  eq(M.metalOf('合金比纯金属硬')['对象'], '合金', '41.6 合金比较归合金');

  const pig = M.metalOf('生铁');
  has(pig['对象'], '生铁', '41.7 生铁对象名');
  has(pig['性质'], '2%~4.3%', '41.8 生铁含碳');
  has(pig['性质'], '硅、锰', '41.9 生铁含硅锰');

  const st = M.metalOf('钢');
  has(st['对象'], '钢', '41.10 钢对象名');
  has(st['性质'], '0.03%~2%', '41.11 钢含碳');

  const ss = M.metalOf('不锈钢');
  eq(ss['对象'], '不锈钢', '41.12 不锈钢独立对象');
  has(ss['性质'], '铬、镍', '41.13 不锈钢含铬镍');
  has(ss['性质'], '抗锈蚀性能', '41.14 不锈钢抗锈');
  has(ss['用途'], '医疗器械', '41.15 不锈钢用于医疗器械');
  has(ss['关键提醒'], '改变金属本身', '41.16 不锈钢改变金属本身');
  has(ss['关键提醒'], '不是加隔离层', '41.17 不锈钢非隔离层');
}

/* ── 板块 42 · metalOf 钛、形状记忆、淬火回火、18K金 ── */
{
  const ti = M.metalOf('钛');
  eq(ti['对象'], '钛和钛合金', '42.1 钛对象名');
  has(ti['性质'], '4.5', '42.2 钛密度 4.5');
  has(ti['性质'], '抗腐蚀性能非常好', '42.3 钛抗腐蚀');
  has(ti['性质'], '远优于不锈钢', '42.4 钛优于不锈钢');
  has(ti['用途'], '火箭', '42.5 钛用于火箭');
  has(ti['用途'], '人造骨', '42.6 钛造人造骨');
  eq(M.metalOf('钛合金')['对象'], '钛和钛合金', '42.7 钛合金归钛');

  const sm = M.metalOf('形状记忆合金');
  eq(sm['对象'], '形状记忆合金', '42.8 形状记忆对象');
  has(sm['性质'], '形状记忆效应', '42.9 形状记忆效应');
  has(sm['用途'], '人造卫星', '42.10 用于人造卫星');
  has(sm['用途'], '牙齿矫正器', '42.11 用于牙齿矫正器');

  const q = M.metalOf('淬火');
  eq(q['对象'], '淬火和回火', '42.12 淬火对象名');
  has(q['性质'], '硬度和耐磨性增强', '42.13 淬火硬化');
  has(q['性质'], '韧性可部分恢复', '42.14 回火恢复韧性');
  eq(M.metalOf('回火')['对象'], '淬火和回火', '42.15 回火归同一分支');

  const k = M.metalOf('18K金');
  has(k['对象'], '18K', '42.16 18K 对象名');
  has(k['性质'], '75%', '42.17 18K 含金 75%');
  has(k['关键提醒'], '银、铜', '42.17b 18K 其余为银铜');
  has(k['用途'], '金饰品', '42.18 18K 用途');
}

/* ── 板块 43 · metalOf 金属之最、性质用途、总述 ── */
{
  const r = M.metalOf('金属之最');
  eq(r['对象'], '金属之最', '43.1 金属之最对象');
  has(r['性质'], '地壳中含量最高的金属元素——铝', '43.2 地壳最高铝');
  has(r['性质'], '人体中含量最高的金属元素——钙', '43.3 人体最高钙');
  has(r['性质'], '年产量最高的金属——铁', '43.4 年产量最高铁');
  has(r['性质'], '导电、导热性最好的金属——银', '43.5 导电最好银');
  has(r['性质'], '硬度最高的金属——铬', '43.6 硬度最高铬');
  has(r['性质'], '熔点最高的金属——钨', '43.7 熔点最高钨');
  has(r['性质'], '熔点最低的金属——汞', '43.8 熔点最低汞');
  has(r['性质'], '密度最大的金属——锇', '43.9 密度最大锇');
  has(r['性质'], '密度最小的金属——锂', '43.10 密度最小锂');
  has(r['关键提醒'], '铝不是铁', '43.11 提醒铝不是铁');
  eq(M.metalOf('导电性最好的金属')['对象'], '金属之最', '43.12 导电性最好归之最');

  const p = M.metalOf('性质决定用途');
  eq(p['对象'], '性质与用途的关系', '43.13 性质用途对象');
  has(p['性质'], '很大程度上决定', '43.14 性质决定用途');
  has(p['性质'], '不是唯一的决定因素', '43.15 非唯一因素');
  has(p['用途'], '价格', '43.16 考虑价格');
  has(p['用途'], '废料', '43.17 考虑废料');

  const m = M.metalOf('金属材料');
  eq(m['对象'], '金属材料', '43.18 总述对象');
  has(m['性质'], '纯金属', '43.19 含纯金属');
  has(m['性质'], '合金', '43.20 含合金');
  has(m['用途'], '石器时代', '43.21 含石器时代');
  has(m['用途'], '水龙头', '43.22 含生活用品');
}

/* ════════════════════════════════════════════════════════════
   七、reactOf
   ════════════════════════════════════════════════════════════ */

/* ── 板块 44 · reactOf 三态与字段 ── */
{
  eq(M.reactOf(''), null, '44.1 空串 null');
  eq(M.reactOf(null), null, '44.2 null');
  eq(M.reactOf('  '), null, '44.3 空白 null');
  const r = M.reactOf('铁与盐酸');
  eq(Object.keys(r).length, 4, '44.4 命中 4 键');
  eq(Object.keys(r).join(','), '反应,现象,方程式,类型', '44.5 字段顺序');
  ok(!('说明' in r), '44.6 无 说明 键');
  const u = M.reactOf('光合作用');
  eq(Object.keys(u).length, 5, '44.7 未匹配 5 键');
  eq(u['反应'], null, '44.8 未匹配反应 null');
  has(u['说明'], '未匹配', '44.9 说明含未匹配');
  has(u['说明'], '与盐溶液', '44.10 说明列覆盖范围');
}

/* ── 板块 45 · reactOf 与氧气 ── */
{
  const al = M.reactOf('铝与氧气');
  has(al['反应'], '铝与氧气的反应', '45.1 铝氧化');
  has(al['现象'], '致密的氧化铝', '45.2 铝致密氧化膜');
  has(al['现象'], '阻止铝进一步氧化', '45.3 铝阻止氧化');
  eq(al['方程式'], '4Al + 3O₂ = 2Al₂O₃', '45.4 铝方程式');
  eq(al['类型'], '化合反应', '45.5 铝化合');

  const mg = M.reactOf('镁与氧气');
  has(mg['反应'], '镁与氧气的反应', '45.6 镁氧化');
  has(mg['方程式'], '2Mg + O₂', '45.7 镁方程式');
  has(mg['现象'], '白光', '45.8 镁白光');

  const fe = M.reactOf('铁与氧气');
  has(fe['反应'], '铁与氧气的反应', '45.9 铁氧化');
  has(fe['方程式'], 'Fe₃O₄', '45.10 铁生成四氧化三铁');
  has(fe['现象'], '高温', '45.11 铁需高温');

  const cu = M.reactOf('铜与氧气');
  has(cu['反应'], '铜与氧气的反应', '45.12 铜氧化');
  has(cu['方程式'], '2Cu + O₂', '45.13 铜方程式');
  has(cu['现象'], '变黑', '45.14 铜变黑');
  has(cu['现象'], '氧化铜', '45.15 铜生成氧化铜');

  const au = M.reactOf('金与氧气');
  eq(au['反应'], '金与氧气', '45.16 金对象');
  eq(au['方程式'], '不反应', '45.17 金不反应');
  has(au['现象'], '真金不怕火炼', '45.18 金真金不怕火炼');

  const all = M.reactOf('金属与氧气');
  eq(all['反应'], '金属与氧气的反应', '45.19 总述对象');
  has(all['现象'], '难易和剧烈程度不同', '45.20 总述难易不同');
  has(all['现象'], '金即使在高温时也不反应', '45.21 总述含金');
}

/* ── 板块 46 · reactOf 与酸 ── */
{
  const mg = M.reactOf('镁与盐酸');
  has(mg['反应'], '镁与稀盐酸', '46.1 镁酸对象');
  has(mg['现象'], '剧烈', '46.2 镁剧烈');
  has(mg['方程式'], 'Mg + 2HCl', '46.3 镁方程式');
  has(mg['类型'], '置换反应', '46.4 镁置换');

  const zn = M.reactOf('锌与稀硫酸');
  has(zn['反应'], '锌与稀盐酸', '46.5 锌酸对象');
  has(zn['方程式'], 'Zn + 2HCl', '46.6 锌方程式');
  has(zn['现象'], '较剧烈', '46.7 锌较剧烈');

  const fe = M.reactOf('铁与盐酸');
  has(fe['反应'], '铁与稀盐酸', '46.8 铁酸对象');
  has(fe['现象'], '浅绿色', '46.9 铁浅绿色');
  has(fe['方程式'], 'FeCl₂', '46.10 铁生成 FeCl₂');
  has(fe['类型'], '不是 FeCl₃', '46.11 铁非 FeCl₃');

  const cu = M.reactOf('铜与盐酸');
  has(cu['反应'], '铜与稀盐酸', '46.12 铜酸对象');
  has(cu['方程式'], '不反应', '46.13 铜不反应');
  has(cu['现象'], '无明显现象', '46.14 铜无明显现象');

  const all = M.reactOf('金属与酸');
  has(all['反应'], '金属与盐酸、稀硫酸', '46.15 酸总述对象');
  has(all['现象'], '镁、锌、铁', '46.16 酸总述镁锌铁');
}

/* ── 板块 47 · reactOf 与盐溶液 ── */
{
  const al = M.reactOf('铝与硫酸铜');
  has(al['反应'], '铝丝浸入硫酸铜', '47.1 铝铜对象');
  has(al['现象'], '紫红色的铜', '47.2 铝析出铜');
  has(al['现象'], '由蓝色逐渐变无色', '47.3 蓝色变无色');
  has(al['方程式'], '2Al + 3CuSO₄', '47.4 铝铜方程式');
  has(al['类型'], '置换反应', '47.5 铝铜置换');

  const cu = M.reactOf('铜与硝酸银');
  has(cu['反应'], '铜丝浸入硝酸银', '47.6 铜银对象');
  has(cu['现象'], '银白色的银', '47.7 铜析出银');
  has(cu['现象'], '变蓝色', '47.8 溶液变蓝');
  has(cu['方程式'], 'Cu + 2AgNO₃', '47.9 铜银方程式');

  const cu2 = M.reactOf('铜与硫酸铝');
  has(cu2['反应'], '铜丝浸入硫酸铝', '47.10 铜铝对象');
  has(cu2['方程式'], '不反应', '47.11 铜不置换铝');
  has(cu2['现象'], '无明显现象', '47.12 铜铝无现象');

  const bd = M.reactOf('波尔多液');
  has(bd['反应'], '波尔多液不能用铁制容器', '47.13 波尔多液对象');
  has(bd['方程式'], 'Fe + CuSO₄', '47.14 波尔多液方程式');
  has(bd['现象'], '紫红色的铜', '47.15 波尔多液析铜');
  has(bd['类型'], '铁在铜前面', '47.16 波尔多液理由');

  const all = M.reactOf('金属与盐溶液');
  has(all['反应'], '金属与某些金属化合物溶液', '47.17 盐溶液总述');
  has(all['现象'], '活动性强的金属', '47.18 盐溶液总述活动性强');
}

/* ── 板块 48 · reactOf 置换反应定义 ── */
{
  const r = M.reactOf('置换反应');
  eq(r['反应'], '置换反应', '48.1 定义对象');
  has(r['现象'], '一种单质与一种化合物', '48.2 定义前半');
  has(r['现象'], '另一种单质和另一种化合物', '48.3 定义后半');
  has(r['方程式'], 'A + BC', '48.4 通式');
  has(r['类型'], '既不是化合反应', '48.5 类型说明');
  eq(M.reactOf('置换反应的定义')['反应'], '置换反应', '48.6 带后缀仍命中');
}

/* ════════════════════════════════════════════════════════════
   八、activityOf
   ════════════════════════════════════════════════════════════ */

/* ── 板块 49 · activityOf 三态与顺序总述 ── */
{
  eq(M.activityOf(''), null, '49.1 空串 null');
  eq(M.activityOf(null), null, '49.2 null');
  const r = M.activityOf('金属活动性顺序');
  eq(Object.keys(r).length, 4, '49.3 命中 4 键');
  eq(Object.keys(r).join(','), '对象,位置或关系,判断,依据', '49.4 字段顺序');
  ok(!('说明' in r), '49.5 无 说明 键');
  eq(r['对象'], '金属活动性顺序', '49.6 对象名');
  has(r['位置或关系'], 'K Ca Na Mg Al Zn Fe Sn Pb', '49.7 顺序全文');
  has(r['位置或关系'], '由强逐渐减弱', '49.8 趋势');
  has(r['判断'], '位置越靠前活动性越强', '49.9 判断第 1 条');
  has(r['判断'], '置换出盐酸、稀硫酸中的氢', '49.10 判断第 2 条');
  has(r['判断'], '化合物的溶液里置换出来', '49.11 判断第 3 条');
  has(r['依据'], '去伪存真', '49.12 依据去伪存真');
  has(r['依据'], '由表及里', '49.13 依据由表及里');
  eq(M.activityOf('活动性顺序表')['对象'], '金属活动性顺序', '49.14 顺序表别名命中');
  eq(M.activityOf('怎么判断金属活动性强弱')['对象'], '金属活动性顺序', '49.15 问句命中');
  const u = M.activityOf('量子纠缠');
  eq(Object.keys(u).length, 5, '49.16 未匹配 5 键');
  has(u['说明'], '未匹配', '49.17 说明含未匹配');
}

/* ── 板块 50 · activityOf 氢前氢后 ── */
{
  const r = M.activityOf('氢前金属');
  has(r['对象'], '氢在顺序中的位置', '50.1 氢位置对象');
  has(r['位置或关系'], 'H', '50.2 位置含 H');
  has(r['判断'], '氢前面', '50.3 判断氢前');
  has(r['判断'], '置换出盐酸、稀硫酸中的氢', '50.4 判断置换氢');
  has(r['依据'], '第 2 条', '50.5 依据第 2 条');
  eq(M.activityOf('氢后金属')['对象'], r['对象'], '50.6 氢后归同一分支');
  has(M.activityOf('氢后金属')['判断'], '氢后面', '50.7 氢后判断');
}

/* ── 板块 51 · activityOf 具体两两比较 ── */
{
  const fecu = M.activityOf('铁和铜');
  eq(fecu['对象'], '铁与铜的活动性比较', '51.1 铁铜对象');
  has(fecu['位置或关系'], 'Fe', '51.2 铁铜位置含 Fe');
  has(fecu['判断'], '铁', '51.3 铁铜判断');
  has(fecu['依据'], '紫红色的铜', '51.4 铁铜依据析铜');

  const cuag = M.activityOf('铜和银');
  eq(cuag['对象'], '铜与银的活动性比较', '51.5 铜银对象');
  has(cuag['判断'], '铜', '51.6 铜银判断');

  const alcu = M.activityOf('铝和铜');
  eq(alcu['对象'], '铝与铜的活动性比较', '51.7 铝铜对象');

  const zncu = M.activityOf('锌和铜');
  eq(zncu['对象'], '锌与铜的活动性比较', '51.8 锌铜对象');

  const mgal = M.activityOf('镁和铝');
  eq(mgal['对象'], '镁与铝的活动性比较', '51.9 镁铝对象');

  for (const r of [fecu, cuag, alcu, zncu, mgal]) {
    str(r['位置或关系'], '51.10 位置非空');
    str(r['判断'], '51.11 判断非空');
    short(r['依据'], 10, '51.12 依据非空');
  }
}

/* ── 板块 52 · activityOf 能否反应 ── */
{
  const r = M.activityOf('能不能反应');
  has(r['对象'], '判断金属能否', '52.1 判断对象');
  has(r['判断'], '氢', '52.2 判断含氢');
  has(r['依据'], '金属活动性顺序', '52.3 依据顺序');
  str(r['位置或关系'], '52.4 位置非空');
}

/* ════════════════════════════════════════════════════════════
   九、ironOf
   ════════════════════════════════════════════════════════════ */

/* ── 板块 53 · ironOf 三态与字段 ── */
{
  eq(M.ironOf(''), null, '53.1 空串 null');
  eq(M.ironOf(null), null, '53.2 null');
  const r = M.ironOf('铁生锈的条件');
  eq(Object.keys(r).length, 4, '53.3 命中 4 键');
  eq(Object.keys(r).join(','), '对象,原理或条件,方程式或措施,注意', '53.4 字段顺序');
  ok(!('说明' in r), '53.5 无 说明 键');
  const u = M.ironOf('量子纠缠');
  eq(Object.keys(u).length, 5, '53.6 未匹配 5 键');
  has(u['说明'], '未匹配', '53.7 说明含未匹配');
  has(u['说明'], '冶炼', '53.8 说明列覆盖范围');
}

/* ── 板块 54 · ironOf 锈蚀条件 ── */
{
  const r = M.ironOf('铁生锈的条件');
  eq(r['对象'], '铁制品锈蚀的条件', '54.1 对象名');
  has(r['原理或条件'], '氧气、水蒸气', '54.2 原理氧气水蒸气');
  has(r['原理或条件'], '发生化学反应', '54.3 原理化学反应');
  has(r['原理或条件'], '相互接触', '54.4 原理相互接触');
  has(r['原理或条件'], '不会对反应起阻碍作用', '54.5 原理生成物不阻碍');
  has(r['方程式或措施'], 'Fe₂O₃·xH₂O', '54.6 铁锈成分');
  has(r['方程式或措施'], '涂油', '54.7 措施涂油');
  has(r['注意'], '很疏松', '54.8 注意疏松');
  has(r['注意'], '可以全部锈蚀', '54.9 注意全部锈蚀');
  has(r['注意'], '致密', '54.10 注意对比铝致密');
  has(r['注意'], '最关键的一处对比', '54.11 注意标注对比');
  eq(M.ironOf('铁锈')['对象'], '铁制品锈蚀的条件', '54.12 铁锈归锈蚀');
}

/* ── 板块 55 · ironOf 防锈 ── */
{
  const r = M.ironOf('防锈');
  eq(r['对象'], '防止铁制品锈蚀', '55.1 对象名');
  has(r['原理或条件'], '隔绝了空气和水', '55.2 原理隔绝');
  has(r['原理或条件'], '直接接触', '55.3 原理直接接触');
  has(r['方程式或措施'], '刷漆', '55.4 措施刷漆');
  has(r['注意'], '镀铬', '55.5 注意镀铬');
  has(r['方程式或措施'], '不锈钢', '55.6 措施不锈钢');
  has(r['注意'], '改变铁本身的组成', '55.7 注意改变铁本身组成');
  eq(M.ironOf('怎么防止铁生锈')['对象'], '防止铁制品锈蚀', '55.8 问句归防锈');
}

/* ── 板块 56 · ironOf 高炉 ── */
{
  const r = M.ironOf('高炉炼铁');
  eq(r['对象'], '高炉炼铁', '56.1 对象名');
  has(r['原理或条件'], '铁矿石、焦炭和石灰石', '56.2 三种原料');
  has(r['原理或条件'], '一氧化碳把铁从铁矿石里还原出来', '56.3 还原原理');
  has(r['方程式或措施'], '3CO + Fe₂O₃', '56.4 还原方程式');
  has(r['方程式或措施'], 'CO₂ + C', '56.5 生成 CO 方程式');
  has(r['方程式或措施'], 'C + O₂', '56.6 焦炭燃烧方程式');
  has(r['方程式或措施'], '二氧化硅转变为炉渣', '56.7 石灰石造渣');
  has(r['注意'], '三个反应各管一件事', '56.8 注意三反应分工');
  has(r['注意'], '不参与还原', '56.9 注意石灰石不还原');
  eq(M.ironOf('焦炭')['对象'], '高炉炼铁', '56.10 焦炭归高炉');
  eq(M.ironOf('石灰石')['对象'], '高炉炼铁', '56.11 石灰石归高炉');
}

/* ── 板块 57 · ironOf 矿石 ── */
{
  const c = M.ironOf('赤铁矿');
  eq(c['对象'], '赤铁矿', '57.1 赤铁矿对象');
  has(c['原理或条件'], 'Fe₂O₃', '57.2 赤铁矿成分');
  const m = M.ironOf('磁铁矿');
  eq(m['对象'], '磁铁矿', '57.3 磁铁矿对象');
  has(m['原理或条件'], 'Fe₃O₄', '57.4 磁铁矿成分');
  const s = M.ironOf('菱铁矿');
  eq(s['对象'], '菱铁矿', '57.5 菱铁矿对象');
  has(s['原理或条件'], 'FeCO₃', '57.6 菱铁矿成分');
  const b = M.ironOf('铝土矿');
  eq(b['对象'], '铝土矿', '57.7 铝土矿对象');
  has(b['原理或条件'], 'Al₂O₃', '57.8 铝土矿成分');
  const h = M.ironOf('黄铜矿');
  eq(h['对象'], '铜矿石', '57.9 黄铜矿归铜矿石');
  has(h['原理或条件'], 'CuFeS₂', '57.10 黄铜矿成分');
  for (const r of [c, m, s, b, h]) { str(r['方程式或措施'], '57.11 措施非空'); short(r['注意'], 10, '57.12 注意非空'); }
}

/* ── 板块 58 · ironOf 冶炼原理与含杂质计算 ── */
{
  const r = M.ironOf('炼铁原理');
  eq(r['对象'], '铁的冶炼', '58.1 冶炼对象');
  has(r['原理或条件'], '一氧化碳', '58.2 原理一氧化碳');
  has(r['原理或条件'], '还原', '58.3 原理还原');
  has(r['方程式或措施'], 'Fe₂O₃ + 3CO', '58.4 冶炼方程式');

  const k = M.ironOf('含杂质的计算');
  eq(k['对象'], '含杂质的计算', '58.5 计算对象');
  has(k['原理或条件'], '含有杂质', '58.6 计算原理杂质');
  has(k['方程式或措施'], '①', '58.7 计算第一步');
  has(k['方程式或措施'], '②', '58.8 计算第二步');
  has(k['注意'], '两步不能合并', '58.9 计算不可合并');
  has(k['注意'], '1 000 t', '58.10 注意例题 1000 t');
  has(k['注意'], '800 t', '58.11 注意 800 t');
  has(k['注意'], '560 t', '58.12 注意 560 t');
  has(k['注意'], '583 t', '58.13 注意 583 t');
  has(k['注意'], '96%', '58.14 注意 96%');
}

/* ════════════════════════════════════════════════════════════
   十、resourceOf
   ════════════════════════════════════════════════════════════ */

/* ── 板块 59 · resourceOf 三态与四条途径 ── */
{
  eq(M.resourceOf(''), null, '59.1 空串 null');
  eq(M.resourceOf(null), null, '59.2 null');
  const r = M.resourceOf('保护金属资源');
  eq(Object.keys(r).length, 4, '59.3 命中 4 键');
  eq(Object.keys(r).join(','), '途径,做法,效果,依据', '59.4 字段顺序');
  ok(!('说明' in r), '59.5 无 说明 键');
  has(r['途径'], '四条有效途径', '59.6 途径名');
  has(r['做法'], '防止金属的腐蚀', '59.7 做法途径1');
  has(r['做法'], '金属的回收利用', '59.8 做法途径2');
  has(r['做法'], '有计划、合理地开采矿物', '59.9 做法途径3');
  has(r['做法'], '寻找金属的代用品', '59.10 做法途径4');
  has(r['效果'], '各管一头', '59.11 效果各管一头');
  has(r['依据'], '20%~40%', '59.12 依据 20%~40%');
  has(r['依据'], '不能再生', '59.13 依据不能再生');
  eq(M.resourceOf('四条途径')['途径'], '保护金属资源的四条有效途径', '59.14 四条途径命中');
  const u = M.resourceOf('量子纠缠');
  eq(Object.keys(u).length, 5, '59.15 未匹配 5 键');
  has(u['说明'], '未匹配', '59.16 说明含未匹配');
}

/* ── 板块 60 · resourceOf 防腐蚀与回收 ── */
{
  const r = M.resourceOf('防止金属腐蚀');
  eq(r['途径'], '防止金属的腐蚀', '60.1 防腐蚀途径名');
  has(r['做法'], '覆盖保护层', '60.2 做法覆盖保护层');
  has(r['做法'], '涂油', '60.3 做法涂油');
  has(r['做法'], '不锈钢', '60.4 做法不锈钢');
  has(r['效果'], '20%~40%', '60.5 效果 20%~40%');
  has(r['依据'], '第一条', '60.6 依据第一条');

  const re = M.resourceOf('回收利用');
  eq(re['途径'], '金属的回收利用', '60.7 回收途径名');
  has(re['做法'], '铝质饮料罐', '60.8 做法铝罐');
  has(re['做法'], '铅镍镉汞', '60.9 做法含铅镍镉汞');
  has(re['做法'], '废旧电池', '60.10 做法含废旧电池');
  has(re['效果'], '50% 以上的铁', '60.11 效果铁 50%');
  has(re['效果'], '90% 以上的金', '60.12 效果金 90%');
  eq(M.resourceOf('金属回收')['途径'], '金属的回收利用', '60.13 金属回收命中');

  const po = M.resourceOf('废旧电池');
  has(po['途径'], '废旧电池', '60.14 废旧电池途径名');
  has(po['做法'], '铅、镍、镉、汞', '60.15 做法四种重金属');
  has(po['效果'], '一举两得', '60.16 效果一举两得');
}

/* ── 板块 61 · resourceOf 开采、代用品、稀土、年限 ── */
{
  const mi = M.resourceOf('合理开采');
  eq(mi['途径'], '有计划、合理地开采矿物', '61.1 开采途径名');
  has(mi['做法'], '乱采', '61.2 做法乱采');
  has(mi['效果'], '延长', '61.3 效果延长年限');

  const su = M.resourceOf('代用品');
  eq(su['途径'], '寻找金属的代用品', '61.4 代用品途径名');
  has(su['做法'], '塑料', '61.5 做法塑料');
  has(su['做法'], '管道', '61.6 做法管道');

  const ra = M.resourceOf('稀土');
  has(ra['途径'], '稀土', '61.7 稀土途径名');
  has(ra['做法'], '工业的维生素', '61.8 做法工业的维生素');
  has(ra['效果'], '75%', '61.9 效果储量 75%');
  has(ra['依据'], '不可再生', '61.10 依据不可再生');

  const ye = M.resourceOf('可供开采的年限');
  has(ye['途径'], '有限性', '61.11 年限途径名');
  has(ye['效果'], '不能再生', '61.12 效果不能再生');
}

/* ════════════════════════════════════════════════════════════
   十一、layerOf
   ════════════════════════════════════════════════════════════ */

/* ── 板块 62 · layerOf 三层归属 ── */
{
  eq(M.layerOf(''), null, '62.1 空串 null');
  eq(M.layerOf(null), null, '62.2 null');
  const r = M.layerOf('铝的密度小');
  eq(Object.keys(r).length, 4, '62.3 命中 4 键');
  eq(Object.keys(r).join(','), '层,核心问题,判据,边界', '62.4 字段顺序');
  ok(!('说明' in r), '62.5 无 说明 键');
  eq(r['层'], '材料层', '62.6 铝密度小归材料层');
  eq(r['核心问题'], M.UNIT_SKELETON.layers[0].question, '62.7 材料层核心问题取自骨架');
  eq(r['判据'], M.UNIT_SKELETON.layers[0].criterion, '62.8 材料层判据取自骨架');
  eq(r['边界'], M.UNIT_SKELETON.layers[0].boundary, '62.9 材料层边界取自骨架');

  eq(M.layerOf('铜呈紫红色')['层'], '材料层', '62.10 铜紫红归材料层');
  eq(M.layerOf('合金的硬度比纯金属大')['层'], '材料层', '62.11 合金硬度归材料层');
  eq(M.layerOf('钨做灯丝')['层'], '材料层', '62.12 钨灯丝归材料层');

  eq(M.layerOf('铝与盐酸反应')['层'], '反应层', '62.13 铝盐酸归反应层');
  eq(M.layerOf('铁与硫酸铜溶液反应')['层'], '反应层', '62.14 铁硫酸铜归反应层');
  eq(M.layerOf('金属活动性顺序')['层'], '反应层', '62.15 活动性顺序归反应层');

  eq(M.layerOf('高炉炼铁')['层'], '资源层', '62.16 高炉炼铁归资源层');
  eq(M.layerOf('铁的冶炼')['层'], '资源层', '62.17 冶炼归资源层');
  eq(M.layerOf('铁生锈')['层'], '资源层', '62.18 铁生锈归资源层');
  eq(M.layerOf('防止金属腐蚀')['层'], '资源层', '62.19 防腐蚀归资源层');
  eq(M.layerOf('稀土资源保护')['层'], '资源层', '62.20 稀土归资源层');

  const u = M.layerOf('量子纠缠');
  eq(Object.keys(u).length, 5, '62.21 未匹配 5 键');
  has(u['说明'], '未匹配', '62.22 说明含未匹配');
  has(u['说明'], '材料层', '62.23 说明列三层');
}

/* ════════════════════════════════════════════════════════════
   十二、跨函数一致性
   ════════════════════════════════════════════════════════════ */

/* ── 板块 63 · 六个函数三态全量 ── */
{
  const fns = [['metalOf', M.metalOf], ['reactOf', M.reactOf], ['activityOf', M.activityOf],
               ['ironOf', M.ironOf], ['resourceOf', M.resourceOf], ['layerOf', M.layerOf]];
  for (const [name, fn] of fns) {
    eq(fn(''), null, `63.1 ${name} 空串 null`);
    eq(fn(null), null, `63.2 ${name} null`);
    eq(fn(undefined), null, `63.3 ${name} undefined`);
    eq(fn('   '), null, `63.4 ${name} 空白 null`);
    const u = fn('量子纠缠与暗物质');
    eq(Object.keys(u).length, 5, `63.5 ${name} 未匹配 5 键`);
    ok('说明' in u, `63.6 ${name} 未匹配有 说明`);
  }
}

/* ── 板块 64 · 同一问题不同入口的分工 ── */
{
  // 「铝」在三处各有分工，不互相抢
  eq(M.metalOf('铝')['对象'], '铝', '64.1 铝→material 归材料层');
  has(M.reactOf('铝与盐酸')['反应'], '金属与盐酸、稀硫酸', '64.2 铝盐酸→react 归酸总述');
  eq(M.layerOf('铝的密度小')['层'], '材料层', '64.3 铝密度小→layer 材料层');

  // 「铁」的四处分工
  eq(M.metalOf('铁')['对象'], '铁', '64.4 铁→metalOf');
  has(M.reactOf('铁与盐酸')['反应'], '铁与稀盐酸', '64.5 铁盐酸→reactOf');
  eq(M.ironOf('铁生锈的条件')['对象'], '铁制品锈蚀的条件', '64.6 铁生锈→ironOf');
  eq(M.layerOf('铁生锈')['层'], '资源层', '64.7 铁生锈→layerOf 资源层');

  // 「铜」的三种入口
  eq(M.metalOf('铜')['对象'], '铜', '64.8 铜→metalOf');
  has(M.reactOf('铜与硝酸银')['反应'], '铜丝浸入硝酸银', '64.9 铜硝酸银→reactOf');
  has(M.activityOf('铜和银')['对象'], '铜与银', '64.10 铜和银→activityOf');

  // 「不锈钢」只归材料层，不进反应层
  eq(M.metalOf('不锈钢')['对象'], '不锈钢', '64.11 不锈钢→metalOf');
  eq(M.layerOf('不锈钢抗腐蚀')['层'], '材料层', '64.12 不锈钢→layer 材料层');

  // 「合金」不抢反应层
  eq(M.layerOf('合金的硬度比纯金属大')['层'], '材料层', '64.13 合金硬度→材料层');
  eq(M.layerOf('合金与盐酸')['层'], '反应层', '64.14 合金与盐酸→反应层');
}

/* ════════════════════════════════════════════════════════════
   十三、TRAPS
   ════════════════════════════════════════════════════════════ */

/* ── 板块 65 · TRAPS 总量与分布 ── */
{
  arr(M.TRAPS, '65.1 TRAPS 非空数组');
  eq(M.TRAPS.length, 283, '65.2 总条数 283');
  eq(M.TRAPS.filter(t => t.a === '对').length, 206, '65.3 对 206');
  eq(M.TRAPS.filter(t => t.a === '错').length, 77, '65.4 错 77');
  eq(M.TRAPS.filter(t => t.a === '对').length + M.TRAPS.filter(t => t.a === '错').length, 283, '65.5 对错合计 283');
  ok(M.TRAPS.filter(t => t.a === '对').length > M.TRAPS.filter(t => t.a === '错').length, '65.6 对多于错');
}

/* ── 板块 66 · TRAPS 字段完整性 ── */
{
  let badKeys = 0, badOk = 0, shortWhy = 0, badA = 0, minWhy = 9999;
  const seen = new Set();
  let dup = 0;
  for (const t of M.TRAPS) {
    if (Object.keys(t).length !== 4) badKeys++;
    if (!('q' in t) || !('a' in t) || !('why' in t) || !('ok' in t)) badKeys++;
    if (t.a !== '对' && t.a !== '错') badA++;
    if (t.ok !== (t.a === '对')) badOk++;
    if (typeof t.why !== 'string' || t.why.length < 6) shortWhy++;
    if (t.why.length < minWhy) minWhy = t.why.length;
    const k = NQ(t.q);
    if (seen.has(k)) dup++;
    seen.add(k);
  }
  eq(badKeys, 0, '66.1 每条恰好 4 字段');
  eq(badA, 0, '66.2 a 只能是 对/错');
  eq(badOk, 0, '66.3 ok 与 a 一致');
  eq(shortWhy, 0, '66.4 why 全部 ≥ 6 字符');
  ok(minWhy >= 6, `66.5 why 最短 ${minWhy} ≥ 6`);
  eq(dup, 0, '66.6 题干无重复');
  eq(seen.size, 283, '66.7 唯一题干 283');
  for (const t of M.TRAPS) {
    if (typeof t.q !== 'string' || t.q.length < 3) { fails.push('66.8 题干过短'); break; }
  }
  ok(true, '66.8 题干均非空');
}

/* ── 板块 67 · TRAPS 抽查：材料层 ── */
{
  const f = (q) => M.TRAPS.find(t => NQ(t.q) === NQ(q));
  const c1 = f('铝耐腐蚀是因为铝不活泼。');
  ok(c1 !== undefined, '67.1 存在铝不活泼题');
  eq(c1.a, '错', '67.2 铝不活泼=错');
  has(c1.why, '致密氧化膜', '67.3 理由致密氧化膜');

  const c2 = f('地壳中含量最高的金属元素是铁。');
  eq(c2.a, '错', '67.4 地壳最高铁=错');
  has(c2.why, '铝', '67.5 理由铝');

  const c3 = f('合金是把几种金属简单混合在一起。');
  eq(c3.a, '错', '67.6 合金简单混合=错');
  has(c3.why, '加热熔合', '67.7 理由加热熔合');

  const c4 = f('合金是纯净物。');
  eq(c4.a, '错', '67.8 合金纯净物=错');
  has(c4.why, '混合物', '67.9 理由混合物');

  const c5 = f('铁锈能阻碍里层的铁继续反应。');
  eq(c5.a, '错', '67.10 铁锈阻碍=错');
  has(c5.why, '疏松', '67.11 理由疏松');

  const c6 = f('铁制品可以全部锈蚀。');
  eq(c6.a, '对', '67.12 全部锈蚀=对');

  const c7 = f('铝的氧化铝薄膜致密，能保护里层的铝。');
  eq(c7.a, '对', '67.13 铝膜致密=对');

  const c8 = f('铜呈紫红色，是金属颜色中的特殊例子。');
  eq(c8.a, '对', '67.14 铜紫红=对');

  const c9 = f('大多数金属是电和热的优良导体。');
  eq(c9.a, '对', '67.15 大多数导体=对');
  has(c9.why, '大多数', '67.16 理由大多数限定');

  const c10 = f('导电、导热性最好的金属是银。');
  eq(c10.a, '对', '67.17 导电最好银=对');
}

/* ── 板块 68 · TRAPS 抽查：反应层 ── */
{
  const f = (q) => M.TRAPS.find(t => NQ(t.q) === NQ(q));
  const c1 = f('铁与稀盐酸反应生成氯化铁。');
  eq(c1.a, '错', '68.1 铁生成氯化铁=错');
  has(c1.why, 'FeCl2', '68.2 理由 FeCl2');

  const c2 = f('一氧化碳还原氧化铁是置换反应。');
  eq(c2.a, '错', '68.3 CO 还原非置换=错');
  has(c2.why, '化合物', '68.4 理由化合物');

  const c3 = f('金属活动性顺序只用来判断金属能否与酸反应。');
  eq(c3.a, '错', '68.5 顺序只管酸=错');
  has(c3.why, '三件事', '68.6 理由三件事');

  const c4 = f('金属与氧气反应的难易和剧烈程度相同。');
  eq(c4.a, '错', '68.7 难易相同=错');
  has(c4.why, '不同', '68.8 理由不同');

  const c5 = f('大多数金属都能与氧气发生反应。');
  eq(c5.a, '对', '68.9 大多数能与氧=对');

  const c6 = f('银的导电性比铜好，所以银比铜活泼。');
  eq(c6.a, '错', '68.10 导电好所以活泼=错');
  has(c6.why, '物理性质', '68.11 理由物理性质');

  const c7 = f('铁片和铁粉都是银白色。');
  eq(c7.a, '错', '68.12 铁粉银白=错');
  has(c7.why, '灰黑', '68.13 理由灰黑');
}

/* ── 板块 69 · TRAPS 抽查：资源层 ── */
{
  const f = (q) => M.TRAPS.find(t => NQ(t.q) === NQ(q));
  const c1 = f('石灰石在高炉里是用来还原氧化铁的。');
  eq(c1.a, '错', '69.1 石灰石还原=错');
  has(c1.why, '造渣', '69.2 理由造渣');

  const c2 = f('含杂质的计算中，可以直接把矿石质量代入化学方程式。');
  eq(c2.a, '错', '69.3 矿石质量直接代入=错');
  has(c2.why, '纯物质', '69.4 理由纯物质');

  const c3 = f('保护金属资源的有效途径包括防止金属腐蚀。');
  eq(c3.a, '对', '69.5 途径1=对');

  const c4 = f('保护金属资源的有效途径包括金属的回收利用。');
  eq(c4.a, '对', '69.6 途径2=对');

  const c5 = f('保护金属资源的有效途径包括有计划、合理地开采矿物。');
  eq(c5.a, '对', '69.7 途径3=对');

  const c6 = f('保护金属资源的有效途径包括寻找金属的代用品。');
  eq(c6.a, '对', '69.8 途径4=对');

  const c7 = f('保护金属资源只需要防止腐蚀这一条途径。');
  eq(c7.a, '错', '69.9 只要一条=错');
  has(c7.why, '四条', '69.10 理由四条');
}

/* ── 板块 70 · trapOf 三级匹配 ── */
{
  const t1 = M.trapOf('铝耐腐蚀是因为铝不活泼。');
  obj(t1, '70.1 精确命中返回对象');
  eq(t1.a, '错', '70.2 精确命中答案');
  eq(M.trapOf('铝耐腐蚀是因为铝 不活泼。').a, '错', '70.3 含空白仍命中');
  eq(M.trapOf('铝耐腐蚀是因为铝不活泼').a, '错', '70.4 缺句号仍命中');
  eq(M.trapOf('  铝耐腐蚀是因为铝不活泼。  ').a, '错', '70.5 首尾空白仍命中');
  eq(M.trapOf(''), null, '70.6 空串 null');
  eq(M.trapOf(null), null, '70.7 null');
  eq(M.trapOf(undefined), null, '70.8 undefined');
  eq(M.trapOf('   '), null, '70.9 空白 null');
  eq(M.trapOf('这是一句完全无关的话用来测试未匹配分支'), null, '70.10 无关句 null');
  const sub = M.trapOf('合金');
  ok(sub !== null, '70.11 短词可命中');
  has(sub.q, '合金', '70.12 短词命中合金题');
  const t2 = M.trapOf('铝耐腐蚀是因为铝不活泼。这句话对不对');
  ok(t2 !== null, '70.13 长句包含题干可命中');
  eq(t2.a, '错', '70.14 长句答案正确');
}

/* ── 板块 71 · trapOf 全量自命中 ── */
{
  let miss = [];
  for (const t of M.TRAPS) {
    const h = M.trapOf(t.q);
    if (!h || NQ(h.q) !== NQ(t.q)) miss.push(t.q);
  }
  eq(miss.length, 0, '71.1 全量自命中 0 失败');
  if (miss.length) { fails.push('71.2 失败样例：' + miss.slice(0, 3).join(' / ')); }
  else { ok(true, '71.2 无失败样例'); }
  // 抽查前 30 条逐条自命中
  let bad = 0;
  for (let i = 0; i < 30; i++) {
    const h = M.trapOf(M.TRAPS[i].q);
    if (!h || h.a !== M.TRAPS[i].a) bad++;
  }
  eq(bad, 0, '71.3 前 30 条答案一致');
}

/* ════════════════════════════════════════════════════════════
   十四、Inferred 标记与导出完整性
   ════════════════════════════════════════════════════════════ */

/* ── 板块 72 · aInferredFlag 与 caveat 配对 ── */
{
  const flagged = ['UNIT_SKELETON', 'PROPERTY_USE', 'ALUMINUM_FILM', 'EXP_METAL_ACID',
                   'EXP_METAL_SALT', 'RUST_CONDITION', 'RUST_PREVENT', 'EXP_ACT_4'];
  for (const k of flagged) {
    const v = M[k];
    eq(v.aInferredFlag, true, `72.1 ${k} 有 aInferredFlag`);
    ok(typeof v.caveat === 'string' && v.caveat.length > 10, `72.2 ${k} caveat > 10 字符`);
  }
  // 习题数组元素各自带 flag 与 caveat
  for (const [name, arrName] of [['TOPIC1', 'TOPIC1_EXERCISES'], ['TOPIC2', 'TOPIC2_EXERCISES'], ['TOPIC3', 'TOPIC3_EXERCISES']]) {
    for (const e of M[arrName]) {
      if (e.aInferredFlag === true) ok(true, `72.3 ${name} 第 ${e.no} 题 flag`);
      else ok(e.aInferredFlag === undefined, `72.3 ${name} 第 ${e.no} 题 flag 只允许 true 或缺失`);
      ok(typeof e.caveat === 'string' && e.caveat.length > 10, `72.4 ${name} 第 ${e.no} 题 caveat`);
    }
  }
  // 无 flag 的常量不应有 aInferredFlag 键
  const noFlag = ['UNIT_OPENING', 'METAL_MATERIALS', 'METAL_PHYSICAL', 'METAL_RECORDS',
                  'METAL_TABLE_8_1', 'ALLOY_DEF', 'EXP_8_1', 'ALLOY_TABLE_8_2',
                  'TITANIUM', 'SHAPE_MEMORY', 'QUENCH_TEMPER', 'METAL_O2',
                  'DISPLACEMENT', 'ACTIVITY_SERIES', 'ACTIVITY_APPLY',
                  'METAL_RESOURCE_DIST', 'METAL_ORES', 'IRON_SMELT', 'BLAST_FURNACE',
                  'SMELT_CALC', 'RESOURCE_PROTECT', 'RARE_EARTH', 'UNIT_SUMMARY'];
  for (const k of noFlag) {
    ok(!('aInferredFlag' in M[k]), `72.5 ${k} 无多余 flag`);
  }
}

/* ── 板块 73 · 导出清单与常量计数 ── */
{
  const keys = Object.keys(M);
  eq(keys.length, 45, '73.1 导出 45 项');
  const fns = ['metalOf', 'reactOf', 'activityOf', 'ironOf', 'resourceOf', 'layerOf', 'trapOf'];
  for (const f of fns) eq(typeof M[f], 'function', `73.2 导出函数 ${f}`);
  arr(M.TRAPS, '73.3 导出 TRAPS');
  const consts = keys.filter(k => !fns.includes(k) && k !== 'TRAPS');
  eq(consts.length, 37, '73.4 常量 37 个');
  // 逐一点名核对
  const expect = ['ACTIVITY_APPLY', 'ACTIVITY_SERIES', 'ALLOY_DEF', 'ALLOY_TABLE_8_2',
    'ALUMINUM_FILM', 'BLAST_FURNACE', 'DISPLACEMENT', 'EXP_8_1', 'EXP_ACT_4',
    'EXP_METAL_ACID', 'EXP_METAL_SALT', 'IRON_SMELT', 'METAL_MATERIALS', 'METAL_O2',
    'METAL_ORES', 'METAL_PHYSICAL', 'METAL_RECORDS', 'METAL_RESOURCE_DIST',
    'METAL_TABLE_8_1', 'PROPERTY_USE', 'QUENCH_TEMPER', 'RARE_EARTH',
    'RESOURCE_PROTECT', 'RUST_CONDITION', 'RUST_PREVENT', 'SHAPE_MEMORY',
    'SMELT_CALC', 'TITANIUM', 'TOPIC1_EXERCISES', 'TOPIC1_KNOW', 'TOPIC2_EXERCISES',
    'TOPIC2_KNOW', 'TOPIC3_EXERCISES', 'TOPIC3_KNOW', 'UNIT_OPENING',
    'UNIT_SKELETON', 'UNIT_SUMMARY'];
  eq(expect.length, 37, '73.5 期望清单 37 项');
  for (const k of expect) ok(k in M, `73.6 存在常量 ${k}`);
  // 每个常量非空
  for (const k of expect) ok(M[k] !== null && M[k] !== undefined, `73.7 ${k} 非空`);
}

/* ════════════════════════════════════════════════════════════
   汇总
   ════════════════════════════════════════════════════════════ */
{
  const total = pass + fails.length;
  console.log(`\n断言 ${total} · 通过 ${pass} · 失败 ${fails.length}`);
  if (fails.length) {
    console.log('\n失败明细：');
    for (const f of fails.slice(0, 40)) console.log('  ✗ ' + f);
    if (fails.length > 40) console.log(`  …… 还有 ${fails.length - 40} 条`);
    process.exitCode = 1;
  } else {
    console.log('第八单元事实层全部通过。');
  }
}
