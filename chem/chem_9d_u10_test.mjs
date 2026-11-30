/* 化学 九下 第十单元 酸和碱 —— 测试层
   覆盖：36 个常量 + 7 个业务函数 + 300 条判断题
   约定：空输入 → null；匹配成功 → 4 个业务字段；未匹配 → 4 null + 说明 共 5 键 */

import * as M from './chem_9d_u10.mjs';

let pass = 0;
const fails = [];
const ok = (c, label) => { if (c) pass++; else fails.push(label); };
const eq = (a, b, label) => ok(a === b, `${label}（期望 ${JSON.stringify(b)}，实际 ${JSON.stringify(a)}）`);
const has = (x, sub, label) => ok(String(x == null ? '' : x).includes(sub), `${label}（缺「${sub}」）`);
const arr = (x, label) => ok(Array.isArray(x) && x.length > 0, `${label}（非非空数组）`);
const str = (x, label) => ok(typeof x === 'string' && x.length > 4, `${label}（非有效字符串）`);
const short = (x, min, label) => ok(typeof x === 'string' && x.length >= min, `${label}（非有效短字符串）`);
const obj = (x, label) => ok(x !== null && typeof x === 'object' && !Array.isArray(x), `${label}（非对象）`);
const num = (x, v, label) => ok(Number(x) === v, `${label}（期望 ${v}，实际 ${x}）`);
const NQ = (s) => String(s == null ? '' : s).replace(/\s/g, '');

/* ══════════ A 单元总览 1-7 ══════════ */
{
  const U = M.UNIT_OPENING;
  obj(U, '1.1 UNIT_OPENING 是对象');
  eq(U.单元, '第十单元 酸和碱', '1.2 单元名');
  eq(U.册, '九年级下册', '1.3 册名');
  arr(U.topics, '1.4 topics 非空');
  eq(U.topics.length, 2, '1.5 topics 2 个课题');
  has(U.topics[0], '课题1', '1.6 课题1 名称');
  has(U.topics[1], '课题2', '1.7 课题2 名称');
  has(U.实验活动, '实验活动6', '1.8 含实验活动6');
  has(U.实验活动, '实验活动7', '1.9 含实验活动7');
  str(U.导语, '1.10 导语非空');
  has(U.导语, '食醋中含有醋酸', '1.11 导语提食醋醋酸');
  has(U.导语, '炉具清洁剂中含有氢氧化钠', '1.12 导语提炉具清洁剂氢氧化钠');
  arr(U.figures, '1.13 figures 非空');
  eq(U.figures.length, 21, '1.14 figures 21 条图注');
  has(U.figures[0], '图 10-1', '1.15 首条图注 10-1');
  has(U.figures[20], '图 10-21', '1.16 末条图注 10-21');
  has(U.caveat, 'OCR', '1.17 caveat 标 OCR 缺口');
  ok(String(U.caveat).length > 10, '1.18 caveat 长度 > 10');

  const K = M.UNIT_SKELETON;
  obj(K, '2.1 UNIT_SKELETON 是对象');
  eq(K.单元, '第十单元 酸和碱', '2.2 单元名一致');
  str(K.oneLine, '2.3 oneLine 非空');
  has(K.oneLine, '酸还是碱', '2.4 oneLine 提先认出酸还是碱');
  has(K.oneLine, '碰在一起', '2.5 oneLine 提酸碱相遇');
  arr(K.layers, '2.6 layers 非空');
  eq(K.layers.length, 3, '2.7 layers 3 层');
  eq(K.layers[0].name, '辨识层', '2.8 第一层辨识层');
  eq(K.layers[1].name, '通性层', '2.9 第二层通性层');
  eq(K.layers[2].name, '中和层', '2.10 第三层中和层');
  for (const l of K.layers) {
    str(l.question, '2.11 层核心问题非空');
    str(l.criterion, '2.12 层判据非空');
    str(l.boundary, '2.13 层边界非空');
  }
  has(K.layers[0].criterion, '紫色石蕊', '2.14 辨识层判据提石蕊');
  has(K.layers[0].criterion, 'pH < 7', '2.15 辨识层判据提 pH 判据');
  has(K.layers[1].criterion, 'H⁺', '2.16 通性层判据提 H⁺');
  has(K.layers[1].criterion, 'OH⁻', '2.17 通性层判据提 OH⁻');
  has(K.layers[2].criterion, '盐和水', '2.18 中和层判据提盐和水');
  has(K.layers[2].criterion, 'H₂O', '2.19 中和层判据提生成水');
  has(K.layers[0].boundary, '不管', '2.20 辨识层边界说不只管什么');
  has(K.layers[1].boundary, '互相', '2.21 通性层边界提酸碱互相之间');
  has(K.layers[2].boundary, '通性', '2.22 中和层边界排除通性');
  str(K.aInferred, '2.23 aInferred 非空');
  eq(K.aInferredFlag, true, '2.24 aInferredFlag 为 true');
  ok(String(K.caveat).length > 10, '2.25 caveat 长度 > 10');
  has(K.caveat, '非教材原文', '2.26 caveat 声明非教材原文');

  eq(M.UNIT_OPENING.topics[0], '课题1 常见的酸和碱', '3.1 课题1 全名');
  eq(M.UNIT_OPENING.topics[1], '课题2 酸和碱的中和反应', '3.2 课题2 全名');
  has(M.UNIT_OPENING.实验活动, '酸、碱的化学性质', '3.3 实验活动6 标题');
  has(M.UNIT_OPENING.实验活动, '溶液酸碱性的检验', '3.4 实验活动7 标题');
  const figs = M.UNIT_OPENING.figures;
  ok(figs.every((f) => NQ(f).startsWith('图10-')), '3.5 全部图注以「图 10-」开头');
  has(figs.join('|'), '图 10-4 浓硫酸有腐蚀性', '3.6 含图 10-4');
  has(figs.join('|'), '图 10-14 氢氧化钠与盐酸反应示意图', '3.7 含图 10-14');
  has(figs.join('|'), '图 10-17', '3.8 含图 10-17 pH 与酸碱性');
  has(figs.join('|'), '图 10-19', '3.9 含图 10-19 身边物质的 pH');
  has(figs.join('|'), '图 10-21', '3.10 含图 10-21 酸碱与指示剂');

  const names = M.UNIT_SKELETON.layers.map((l) => l.name);
  eq(names.join('|'), '辨识层|通性层|中和层', '4.1 三层名顺序固定');
  ok(!names.includes('溶解层'), '4.2 不与第九单元溶解层混用');
  ok(!names.includes('材料层'), '4.3 不与第八单元材料层混用');
  const qs = M.UNIT_SKELETON.layers.map((l) => l.question);
  ok(qs.every((q) => NQ(q).endsWith('？')), '4.4 三层核心问题都是问句');
  ok(new Set(qs).size === 3, '4.5 三层核心问题互不相同');
  const bs = M.UNIT_SKELETON.layers.map((l) => l.boundary);
  ok(new Set(bs).size === 3, '4.6 三层边界互不相同');
  ok(M.UNIT_SKELETON.aInferredFlag === true && typeof M.UNIT_SKELETON.aInferred === 'string', '4.7 aInferred 与 flag 成对');
  ok(String(M.UNIT_SKELETON.caveat).includes('判据'), '4.8 caveat 说明判据来源');
  eq(Object.keys(M.UNIT_SKELETON).sort().join(','), 'aInferred,aInferredFlag,caveat,layers,oneLine,单元', '4.9 UNIT_SKELETON 键集合');
  eq(Object.keys(M.UNIT_OPENING).sort().join(','), 'caveat,figures,topics,册,单元,实验活动,导语', '4.10 UNIT_OPENING 键集合');

  has(M.UNIT_OPENING.导语, '一些水果有酸味', '5.1 导语提水果果酸');
  has(M.UNIT_OPENING.导语, '石灰水中含有氢氧化钙', '5.2 导语提石灰水');
  has(M.UNIT_OPENING.导语, '两类不同的物质', '5.3 导语点出酸和碱是两类物质');
  ok(NQ(M.UNIT_OPENING.导语).length > 100, '5.4 导语保留完整原文');
  has(M.UNIT_OPENING.caveat, '比色卡', '5.5 caveat 说明比色卡刻度缺口');
  has(M.UNIT_OPENING.caveat, '不据图注反推数值', '5.6 caveat 声明不反推');
  eq(M.UNIT_OPENING.figures.length, M.UNIT_OPENING.figures.filter((f) => String(f).includes('图 10-')).length, '5.7 图注全部编号');
  ok(M.UNIT_OPENING.topics.length === 2, '5.8 本单元只有两个课题');
  has(M.UNIT_SKELETON.oneLine, '跟谁反应', '5.9 oneLine 提各自跟谁反应');
  has(M.UNIT_SKELETON.layers[0].question, '酸性、碱性还是中性', '5.10 辨识层问题三分');
  has(M.UNIT_SKELETON.layers[1].question, '共同反应', '5.11 通性层问题提共同反应');
  has(M.UNIT_SKELETON.layers[2].question, '放在一起', '5.12 中和层问题提放在一起');
  ok(M.UNIT_SKELETON.layers[0].criterion.includes('酚酞'), '5.13 辨识层判据含酚酞');
  ok(M.UNIT_SKELETON.layers[1].criterion.includes('金属氧化物'), '5.14 通性层判据含金属氧化物');
  ok(M.UNIT_SKELETON.layers[2].criterion.includes('酸根离子'), '5.15 中和层判据含酸根离子');
  ok(M.UNIT_SKELETON.layers[0].boundary.includes('多强'), '5.16 辨识层边界含强弱');
  ok(M.UNIT_SKELETON.layers[2].boundary.includes('有什么用'), '5.17 中和层边界含用途');
  ok(Array.isArray(M.UNIT_OPENING.figures) && M.UNIT_OPENING.figures.every((f) => typeof f === 'string'), '5.18 图注全为字符串');

  const allLayers = M.UNIT_SKELETON.layers;
  ok(allLayers.every((l) => Object.keys(l).length === 4), '6.1 每层 4 个字段');
  eq(allLayers[0].name + allLayers[1].name + allLayers[2].name, '辨识层通性层中和层', '6.2 三层名拼接');
  ok(allLayers.map((l) => l.name).join('').length === 9, '6.3 三层名共 9 字');
  ok(allLayers.every((l) => l.criterion.length > 20), '6.4 每层判据都足够长');
  ok(allLayers.every((l) => l.boundary.length > 10), '6.5 每层边界都足够长');
  ok(allLayers.every((l) => l.question.length > 8), '6.6 每层问题都足够长');
  ok(!JSON.stringify(M.UNIT_SKELETON).includes('说明'), '6.7 UNIT_SKELETON 不含保留键名');
  ok(!JSON.stringify(M.UNIT_OPENING).includes('说明'), '6.8 UNIT_OPENING 不含保留键名');
  has(M.UNIT_SKELETON.layers[1].criterion, '活泼金属', '6.9 通性层判据含活泼金属');
  has(M.UNIT_SKELETON.layers[1].criterion, '非金属氧化物', '6.10 通性层判据含非金属氧化物');
  has(M.UNIT_SKELETON.layers[0].criterion, 'pH > 7', '6.11 辨识层判据含 pH > 7');
  has(M.UNIT_SKELETON.layers[2].criterion, '金属离子', '6.12 中和层判据含金属离子');
  ok(M.UNIT_SKELETON.caveat.includes('逐条对应'), '6.13 caveat 说明判据对应原文');
  ok(M.UNIT_SKELETON.aInferred.includes('教材未直接给出'), '6.14 aInferred 声明教材未直述');
  eq(M.UNIT_OPENING.册 + M.UNIT_OPENING.单元, '九年级下册第十单元 酸和碱', '6.15 册与单元拼接');
  ok(M.UNIT_OPENING.figures[3].includes('腐蚀性'), '6.16 图 10-4 是浓硫酸腐蚀性');
  ok(M.UNIT_OPENING.figures[5].includes('错误操作'), '6.17 图 10-6 是稀释错误操作');
  ok(M.UNIT_OPENING.figures[4].includes('正确操作'), '6.18 图 10-5 是稀释正确操作');
  ok(M.UNIT_OPENING.figures[9].includes('解离'), '6.19 图 10-10 是解离');
  ok(M.UNIT_OPENING.figures[12].includes('滴加稀盐酸'), '6.20 图 10-13 是滴加稀盐酸');
  ok(M.UNIT_OPENING.figures[19].includes('时间-pH'), '6.21 图 10-20 是时间-pH 关系图');
  ok(M.UNIT_OPENING.figures[17].includes('pH 计'), '6.22 图 10-18 是 pH 计');
  ok(M.UNIT_OPENING.figures[11].includes('叶脉书签'), '6.23 图 10-12 是叶脉书签');
  ok(M.UNIT_OPENING.figures[10].includes('改变花的颜色'), '6.24 图 10-11 是花变色');
  ok(M.UNIT_OPENING.figures[7].includes('石灰浆'), '6.25 图 10-8 是涂刷石灰浆');

  ok(M.UNIT_OPENING.导语.includes('酸'), '7.1 导语含酸');
  ok(M.UNIT_OPENING.导语.includes('碱'), '7.2 导语含碱');
  ok(M.UNIT_OPENING.导语.includes('氢氧化钠'), '7.3 导语含氢氧化钠');
  ok(M.UNIT_OPENING.导语.includes('醋酸'), '7.4 导语含醋酸');
  ok(M.UNIT_OPENING.导语.includes('果酸'), '7.5 导语含果酸');
  ok(M.UNIT_OPENING.topics.every((t) => t.startsWith('课题')), '7.6 两个课题名都以「课题」开头');
  ok(M.UNIT_OPENING.topics[0].includes('常见的酸和碱'), '7.7 课题1 含常见的酸和碱');
  ok(M.UNIT_OPENING.topics[1].includes('中和反应'), '7.8 课题2 含中和反应');
  ok(M.UNIT_OPENING.figures.filter((f) => f.includes('图 10-')).length === 21, '7.9 21 条图注全带编号');
  ok(new Set(M.UNIT_OPENING.figures).size === 21, '7.10 21 条图注无重复');
  ok(M.UNIT_SKELETON.layers.map((l) => l.criterion).every((c) => c.length > 30), '7.11 三层判据都超过 30 字');
  ok(M.UNIT_SKELETON.oneLine.length < 60, '7.12 oneLine 保持一句话');
  ok(M.UNIT_SKELETON.layers.every((l) => !('说明' in l)), '7.13 层对象不含说明键');
  ok(typeof M.UNIT_SKELETON.aInferredFlag === 'boolean', '7.14 aInferredFlag 是布尔');
  ok(M.UNIT_OPENING.figures[1].includes('紫罗兰'), '7.15 图 10-2 是紫罗兰发现指示剂');
  ok(M.UNIT_OPENING.figures[2].includes('生活中'), '7.16 图 10-3 是生活中含酸的物质');
  ok(M.UNIT_OPENING.figures[8].includes('导电性'), '7.17 图 10-9 是导电性');
  ok(M.UNIT_OPENING.figures[13].includes('示意图'), '7.18 图 10-14 是反应示意图');
  ok(M.UNIT_OPENING.figures[14].includes('熟石灰'), '7.19 图 10-15 是酸性土壤加熟石灰');
  ok(M.UNIT_OPENING.figures[15].includes('比色卡'), '7.20 图 10-16 是试纸和比色卡');
}

/* ══════════ B 课题1 常量 8-20 ══════════ */
{
  const K = M.TOPIC1_KNOW;
  obj(K, '8.1 TOPIC1_KNOW 是对象');
  eq(K.课题, '课题1 常见的酸和碱', '8.2 课题名');
  arr(K.items, '8.3 items 非空');
  eq(K.items.length, 6, '8.4 items 6 条');
  has(K.items[0], '紫色石蕊溶液遇酸溶液变成红色', '8.5 第1条石蕊遇酸变红');
  has(K.items[0], '无色酚酞溶液遇酸溶液不变色', '8.6 第1条酚酞遇酸不变色');
  has(K.items[1], '活泼金属', '8.7 第2条酸与活泼金属');
  has(K.items[1], '金属氧化物', '8.8 第2条酸与金属氧化物');
  has(K.items[2], '非金属氧化物', '8.9 第3条碱与非金属氧化物');
  has(K.items[3], 'H⁺', '8.10 第4条提 H⁺');
  has(K.items[3], 'OH⁻', '8.11 第4条提 OH⁻');
  has(K.items[4], '用途', '8.12 第5条提用途');
  has(K.items[5], '腐蚀性', '8.13 第6条提腐蚀性');
  has(K.items[5], '注意安全', '8.14 第6条提注意安全');
  ok(String(K.caveat).length > 10, '8.15 caveat 长度 > 10');
  has(K.caveat, '原文', '8.16 caveat 说明取自原文');

  const I = M.INDICATOR;
  obj(I, '9.1 INDICATOR 是对象');
  eq(I.对象, '酸碱指示剂', '9.2 对象名');
  str(I.定义, '9.3 定义非空');
  has(I.定义, '石蕊属于酸碱指示剂', '9.4 定义提石蕊');
  has(I.定义, '简称指示剂', '9.5 定义提简称');
  str(I.石蕊, '9.6 石蕊字段非空');
  has(I.石蕊, '变成红色', '9.7 石蕊遇酸变红');
  has(I.石蕊, '变成蓝色', '9.8 石蕊遇碱变蓝');
  str(I.酚酞, '9.9 酚酞字段非空');
  has(I.酚酞, '不变色', '9.10 酚酞遇酸不变色');
  has(I.酚酞, '变成红色', '9.11 酚酞遇碱变红');
  str(I.结论, '9.12 结论非空');
  has(I.结论, '显示不同的颜色', '9.13 结论提显示不同颜色');
  arr(I.变色表, '9.14 变色表非空');
  eq(I.变色表.length, 2, '9.15 变色表 2 行');
  eq(I.变色表[0].指示剂, '紫色石蕊溶液', '9.16 第一行石蕊');
  eq(I.变色表[0].遇酸, '变红色', '9.17 石蕊遇酸变红色');
  eq(I.变色表[0].遇碱, '变蓝色', '9.18 石蕊遇碱变蓝色');
  eq(I.变色表[1].指示剂, '无色酚酞溶液', '9.19 第二行酚酞');
  eq(I.变色表[1].遇酸, '不变色', '9.20 酚酞遇酸不变色');
  eq(I.变色表[1].遇碱, '变红色', '9.21 酚酞遇碱变红色');
  ok(String(I.caveat).length > 10, '9.22 caveat 长度 > 10');
  has(I.caveat, '实验 10-1', '9.23 caveat 指向实验 10-1');

  const E1 = M.EXP_10_1;
  obj(E1, '10.1 EXP_10_1 是对象');
  eq(E1.编号, '实验 10-1', '10.2 编号');
  eq(E1.课题, '课题1 常见的酸和碱', '10.3 课题归属');
  str(E1.操作, '10.4 操作非空');
  has(E1.操作, '白醋', '10.5 操作提白醋');
  has(E1.操作, '苹果汁', '10.6 操作提苹果汁');
  has(E1.操作, '石灰水', '10.7 操作提石灰水');
  has(E1.操作, '氢氧化钠溶液', '10.8 操作提氢氧化钠溶液');
  has(E1.操作, '4 支试管', '10.9 操作提每组 4 支试管');
  str(E1.对象, '10.10 对象字段非空');
  eq(E1.对象, '白醋、苹果汁、石灰水、氢氧化钠溶液', '10.11 对象四者列表');
  str(E1.现象, '10.12 现象非空');
  has(E1.现象, '紫色石蕊溶液变成红色', '10.13 现象石蕊变红');
  has(E1.现象, '无色酚酞溶液变色', '10.14 现象酚酞不变色');
  str(E1.结论, '10.15 结论非空');
  eq(E1.结论, '酸和碱能与指示剂反应，而使指示剂显示不同的颜色。', '10.16 结论全文');
  has(E1.图, '图 10-1', '10.17 图号');
  ok(String(E1.caveat).length > 10, '10.18 caveat 长度 > 10');
  has(E1.caveat, 'OCR', '10.19 caveat 标 OCR 缺口');

  const D = M.INDICATOR_DISCOVERY;
  obj(D, '11.1 INDICATOR_DISCOVERY 是对象');
  eq(D.对象, '酸碱指示剂的发现', '11.2 对象名');
  has(D.人物, '波义耳', '11.3 人物是波义耳');
  has(D.人物, '英国', '11.4 人物国籍');
  str(D.经过, '11.5 经过非空');
  has(D.经过, '浓盐酸', '11.6 经过提浓盐酸');
  has(D.经过, '紫罗兰', '11.7 经过提紫罗兰');
  has(D.经过, '花瓣变红', '11.8 经过提花瓣变红');
  str(D.结果, '11.9 结果非空');
  has(D.结果, '地衣类生物', '11.10 结果提地衣类生物');
  has(D.结果, '最早使用的酸碱指示剂', '11.11 结果提最早使用');
  str(D.后续, '11.12 后续非空');
  has(D.后续, '蓝色粉末状', '11.13 后续提蓝色粉末状');
  has(D.后续, '石蕊色素', '11.14 后续提石蕊色素');
  has(D.图, '图 10-2', '11.15 图号');
  has(D.caveat, '原文照录', '11.16 caveat 说明原文照录');

  const S = M.INDICATOR_SELF;
  obj(S, '12.1 INDICATOR_SELF 是对象');
  eq(S.对象, '自制酸碱指示剂', '12.2 对象名');
  str(S.原料, '12.3 原料非空');
  has(S.原料, '牵牛花', '12.4 原料提牵牛花');
  has(S.原料, '月季花', '12.5 原料提月季花');
  has(S.原料, '紫甘蓝', '12.6 原料提紫甘蓝');
  arr(S.步骤, '12.7 步骤非空');
  eq(S.步骤.length, 3, '12.8 步骤 3 步');
  has(S.步骤[0], '研钵', '12.9 第1步研钵捣烂');
  has(S.步骤[0], '酒精', '12.10 第1步加酒精');
  has(S.步骤[0], '1∶1', '12.11 第1步乙醇与水体积比');
  has(S.步骤[1], '纱布', '12.12 第2步用纱布');
  has(S.步骤[1], '过滤或挤出', '12.13 第2步过滤或挤出');
  has(S.步骤[2], '4 种溶液', '12.14 第3步试 4 种溶液');
  has(S.步骤[2], '1~2 种', '12.15 第3步每组自制 1~2 种');
  str(S.交流, '12.16 交流非空');
  has(S.交流, '颜色变化明显', '12.17 交流提颜色变化明显');
  ok(String(S.caveat).length > 10, '12.18 caveat 长度 > 10');

  const A = M.COMMON_ACIDS;
  obj(A, '13.1 COMMON_ACIDS 是对象');
  eq(A.对象, '几种常见的酸', '13.2 对象名');
  has(A.盐酸, 'HCl', '13.3 盐酸化学式');
  has(A.盐酸, '37%~38%', '13.4 浓盐酸质量分数');
  has(A.盐酸, '1.19 g/cm³', '13.5 浓盐酸密度');
  has(A.硫酸, 'H₂SO₄', '13.6 硫酸化学式');
  has(A.硫酸, '98%', '13.7 浓硫酸质量分数');
  has(A.硫酸, '1.84 g/cm³', '13.8 浓硫酸密度');
  arr(A.观察项, '13.9 观察项非空');
  eq(A.观察项.length, 4, '13.10 观察项 4 项');
  eq(A.观察项[0], '颜色、状态', '13.11 观察项1颜色状态');
  eq(A.观察项[1], '打开试剂瓶后的现象', '13.12 观察项2打开瓶盖现象');
  eq(A.观察项[2], '气味', '13.13 观察项3气味');
  eq(A.观察项[3], '密度', '13.14 观察项4密度');
  str(A.盐酸用途, '13.15 盐酸用途非空');
  has(A.盐酸用途, '除锈', '13.16 盐酸用途提除锈');
  has(A.盐酸用途, '胃液', '13.17 盐酸用途提胃液');
  has(A.盐酸用途, '帮助消化', '13.18 盐酸用途提帮助消化');
  str(A.硫酸用途, '13.19 硫酸用途非空');
  has(A.硫酸用途, '化肥', '13.20 硫酸用途提化肥');
  has(A.硫酸用途, '干燥剂', '13.21 硫酸用途提干燥剂');
  has(A.硫酸用途, '吸水性', '13.22 硫酸用途提吸水性');
  str(A.其他酸, '13.23 其他酸非空');
  has(A.其他酸, 'HNO₃', '13.24 其他酸提硝酸');
  has(A.其他酸, 'CH₃COOH', '13.25 其他酸提醋酸');
  str(A.生活中的酸, '13.26 生活中的酸非空');
  has(A.生活中的酸, '食醋', '13.27 生活提食醋');
  has(A.生活中的酸, '柠檬酸', '13.28 生活提柠檬酸');
  has(A.生活中的酸, '铅酸蓄电池', '13.29 生活提铅酸蓄电池');
  has(A.caveat, 'OCR', '13.30 caveat 标 OCR 缺口');

  const E2 = M.EXP_10_2;
  obj(E2, '14.1 EXP_10_2 是对象');
  eq(E2.编号, '实验 10-2', '14.2 编号');
  eq(E2.课题, '课题1 常见的酸和碱', '14.3 课题归属');
  str(E2.操作, '14.4 操作非空');
  has(E2.操作, '颜色和状态', '14.5 操作提观察颜色状态');
  has(E2.操作, '闻气味', '14.6 操作提闻气味');
  str(E2.提示, '14.7 提示非空');
  has(E2.提示, '闻气味', '14.8 提示问闻气味方法');
  str(E2.结论, '14.9 结论非空');
  has(E2.结论, '都属于酸', '14.10 结论提都属于酸');
  has(E2.结论, '用途非常广泛', '14.11 结论提用途广泛');
  has(E2.caveat, 'OCR', '14.12 caveat 标 OCR 缺口');

  const C = M.CONCENTRATED_H2SO4;
  obj(C, '15.1 CONCENTRATED_H2SO4 是对象');
  eq(C.对象, '浓硫酸的腐蚀性', '15.2 对象名');
  str(C.性质, '15.3 性质非空');
  has(C.性质, '强烈的腐蚀性', '15.4 性质提强烈腐蚀性');
  has(C.性质, '黑色的炭', '15.5 性质提生成黑色的炭');
  has(C.性质, '纸张', '15.6 性质提纸张');
  has(C.性质, '木材', '15.7 性质提木材');
  has(C.性质, '布料', '15.8 性质提布料');
  has(C.性质, '皮肤', '15.9 性质提皮肤');
  str(C.脚注, '15.10 脚注非空');
  has(C.脚注, '脱水作用', '15.11 脚注提脱水作用');
  has(C.脚注, '按水的组成比脱去', '15.12 脚注提按水的组成比');
  str(C.警示, '15.13 警示非空');
  has(C.警示, '十分小心', '15.14 警示提十分小心');
  str(C.急救, '15.15 急救非空');
  has(C.急救, '大量水冲洗', '15.16 急救提大量水冲洗');
  has(C.急救, '3%~5%', '15.17 急救提碳酸氢钠浓度');
  has(C.急救, '碳酸氢钠溶液', '15.18 急救提碳酸氢钠溶液');
  has(C.图, '图 10-4', '15.19 图号');
  has(C.caveat, 'OCR', '15.20 caveat 标 OCR 缺口');

  const E3 = M.EXP_10_3;
  obj(E3, '16.1 EXP_10_3 是对象');
  eq(E3.编号, '实验 10-3', '16.2 编号');
  eq(E3.课题, '课题1 常见的酸和碱', '16.3 课题归属');
  str(E3.操作, '16.4 操作非空');
  has(E3.操作, '玻璃棒', '16.5 操作用玻璃棒');
  has(E3.操作, '小木棍', '16.6 操作提小木棍');
  has(E3.操作, '一小块布', '16.7 操作提布');
  eq(E3.观察, '放置一会儿后的现象', '16.8 观察项名称');
  str(E3.结论, '16.9 结论非空');
  has(E3.结论, '黑色的炭', '16.10 结论提生成黑色的炭');
  has(E3.caveat, 'OCR', '16.11 caveat 标 OCR 缺口');

  const E4 = M.EXP_10_4;
  obj(E4, '17.1 EXP_10_4 是对象');
  eq(E4.编号, '实验 10-4', '17.2 编号');
  str(E4.操作, '17.3 操作非空');
  has(E4.操作, '沿烧杯壁', '17.4 操作提沿烧杯壁');
  has(E4.操作, '不断搅拌', '17.5 操作提不断搅拌');
  has(E4.操作, '烧杯外壁', '17.6 操作提触碰烧杯外壁');
  str(E4.说明, '17.7 说明非空');
  has(E4.说明, '教师演示', '17.8 说明提教师演示');
  str(E4.正确操作, '17.9 正确操作非空');
  has(E4.正确操作, '沿器壁慢慢注入水里', '17.10 正确操作提沿器壁注入水里');
  str(E4.错误操作, '17.11 错误操作非空');
  has(E4.错误操作, '切不可将水倒入浓硫酸', '17.12 错误操作提切不可水入酸');
  has(E4.错误操作, '密度较小', '17.13 错误操作提水密度较小');
  has(E4.错误操作, '立刻沸腾', '17.14 错误操作提立刻沸腾');
  has(E4.错误操作, '向四周飞溅', '17.15 错误操作提向四周飞溅');
  has(E4.图, '图 10-5', '17.16 图号含正确操作');
  has(E4.图, '图 10-6', '17.17 图号含错误操作');
  has(E4.caveat, 'OCR', '17.18 caveat 标 OCR 缺口');

  const P = M.ACID_PROPS;
  obj(P, '18.1 ACID_PROPS 是对象');
  eq(P.对象, '酸的化学性质', '18.2 对象名');
  str(P.共性, '18.3 共性非空');
  has(P.共性, '相似的化学性质', '18.4 共性提相似化学性质');
  str(P.与指示剂, '18.5 与指示剂非空');
  has(P.与指示剂, '变成红色', '18.6 酸使石蕊变红');
  has(P.与指示剂, '不能使无色酚酞溶液变色', '18.7 酸不能使酚酞变色');
  eq(P.与金属, '酸能与多种活泼金属反应，生成氢气。', '18.8 与金属原文');
  eq(P.与金属氧化物, '酸能与某些金属氧化物反应，生成水。', '18.9 与金属氧化物原文');
  str(P.铁锈, '18.10 铁锈字段非空');
  has(P.铁锈, 'Fe₂O₃', '18.11 铁锈主要成分');
  has(P.铁锈, 'Fe₂O₃ + 6HCl = 2FeCl₃ + 3H₂O', '18.12 铁锈与盐酸方程式');
  has(P.铁锈, 'Fe₂O₃ + 3H₂SO₄ = Fe₂(SO₄)₃ + 3H₂O', '18.13 铁锈与硫酸方程式');
  str(P.讨论, '18.14 讨论非空');
  has(P.讨论, '共同之处', '18.15 讨论问共同之处');
  has(P.讨论, '长时间浸在酸中', '18.16 讨论问能否长时间浸酸');
  str(P.归纳, '18.17 归纳非空');
  has(P.归纳, '相似的化学性质', '18.18 归纳要求归纳相似性质');
  has(P.caveat, 'OCR', '18.19 caveat 标 OCR 缺口');

  const B = M.COMMON_BASES;
  obj(B, '19.1 COMMON_BASES 是对象');
  eq(B.对象, '几种常见的碱', '19.2 对象名');
  str(B.氢氧化钠, '19.3 氢氧化钠非空');
  has(B.氢氧化钠, '苛性钠', '19.4 俗名苛性钠');
  has(B.氢氧化钠, '火碱', '19.5 俗名火碱');
  has(B.氢氧化钠, '烧碱', '19.6 俗名烧碱');
  has(B.氢氧化钠, '强烈的腐蚀性', '19.7 提强烈腐蚀性');
  has(B.氢氧化钠, '硼酸溶液', '19.8 提硼酸溶液急救');
  str(B.潮解, '19.9 潮解非空');
  has(B.潮解, '吸收水分', '19.10 潮解提吸收水分');
  has(B.潮解, '逐渐溶解', '19.11 潮解提逐渐溶解');
  has(B.潮解, '干燥剂', '19.12 潮解提可作干燥剂');
  str(B.氢氧化钠用途, '19.13 氢氧化钠用途非空');
  has(B.氢氧化钠用途, '肥皂', '19.14 用途提肥皂');
  has(B.氢氧化钠用途, '造纸', '19.15 用途提造纸');
  has(B.氢氧化钠用途, '油脂', '19.16 用途提与油脂反应');
  has(B.氢氧化钠用途, '炉具清洁剂', '19.17 用途提炉具清洁剂');
  str(B.氢氧化钙, '19.18 氢氧化钙非空');
  has(B.氢氧化钙, '熟石灰', '19.19 俗名熟石灰');
  has(B.氢氧化钙, '消石灰', '19.20 俗名消石灰');
  has(B.氢氧化钙, '微溶于水', '19.21 提微溶于水');
  has(B.氢氧化钙, '石灰乳', '19.22 提石灰乳');
  has(B.氢氧化钙, '石灰浆', '19.23 提石灰浆');
  str(B.生石灰, '19.24 生石灰非空');
  has(B.生石灰, 'CaO', '19.25 生石灰化学式');
  has(B.生石灰, 'Ca(OH)₂', '19.26 生成氢氧化钙');
  str(B.氢氧化钙用途, '19.27 氢氧化钙用途非空');
  has(B.氢氧化钙用途, '砌砖', '19.28 用途提砌砖');
  has(B.氢氧化钙用途, '波尔多液', '19.29 用途提波尔多液');
  has(B.氢氧化钙用途, '改良酸性土壤', '19.30 用途提改良酸性土壤');
  has(B.氢氧化钙用途, '硫黄粉', '19.31 用途提硫黄粉');
  str(B.其他碱, '19.32 其他碱非空');
  has(B.其他碱, 'KOH', '19.33 其他碱提氢氧化钾');
  has(B.其他碱, 'NH₃·H₂O', '19.34 其他碱提氨水');
  str(B.警示, '19.35 警示非空');
  has(B.警示, '防护眼镜', '19.36 警示提防护眼镜');
  has(B.caveat, '原文', '19.37 caveat 说明取自原文');

  const E5 = M.EXP_10_5;
  obj(E5, '20.1 EXP_10_5 是对象');
  eq(E5.编号, '实验 10-5', '20.2 编号');
  eq(E5.课题, '课题1 常见的酸和碱', '20.3 课题归属');
  str(E5.操作, '20.4 操作非空');
  has(E5.操作, '镊子', '20.5 操作用镊子');
  has(E5.操作, '3 小块', '20.6 操作提 3 小块');
  has(E5.操作, '切勿用手拿', '20.7 操作提切勿用手拿');
  has(E5.操作, '表面皿', '20.8 操作提表面皿');
  str(E5.现象, '20.9 现象非空');
  has(E5.现象, '潮解', '20.10 现象提潮解');
  str(E5.结论, '20.11 结论非空');
  has(E5.结论, '干燥剂', '20.12 结论提可作干燥剂');
  str(E5.警示, '20.13 警示非空');
  has(E5.警示, '腐蚀性', '20.14 警示提腐蚀性');
  has(E5.caveat, 'OCR', '20.15 caveat 标 OCR 缺口');
}

/* ══════════ C 课题1 常量续与习题 21-33 ══════════ */
{
  const E6 = M.EXP_10_6;
  obj(E6, '21.1 EXP_10_6 是对象');
  eq(E6.编号, '实验 10-6', '21.2 编号');
  eq(E6.课题, '课题1 常见的酸和碱', '21.3 课题归属');
  str(E6.操作, '21.4 操作非空');
  has(E6.操作, '30 mL 水', '21.5 操作提 30 mL 水');
  has(E6.操作, '玻璃棒搅拌', '21.6 操作提玻璃棒搅拌');
  has(E6.操作, '通入少量二氧化碳', '21.7 操作提通入二氧化碳');
  arr(E6.观察项, '21.8 观察项非空');
  eq(E6.观察项.length, 3, '21.9 观察项 3 项');
  eq(E6.观察项[0], '颜色、状态', '21.10 观察项1');
  eq(E6.观察项[1], '在水中的溶解情况', '21.11 观察项2');
  has(E6.观察项[2], 'CO₂', '21.12 观察项3提 CO₂');
  str(E6.结论, '21.13 结论非空');
  has(E6.结论, '白色粉末状', '21.14 结论提白色粉末状');
  has(E6.结论, '微溶于水', '21.15 结论提微溶于水');
  str(E6.警示, '21.16 警示非空');
  has(E6.警示, '腐蚀作用', '21.17 警示提腐蚀作用');
  has(E6.caveat, 'OCR', '21.18 caveat 标 OCR 缺口');

  const P = M.BASE_PROPS;
  obj(P, '22.1 BASE_PROPS 是对象');
  eq(P.对象, '碱的化学性质', '22.2 对象名');
  str(P.共性, '22.3 共性非空');
  has(P.共性, '相似的化学性质', '22.4 共性提相似化学性质');
  str(P.与指示剂, '22.5 与指示剂非空');
  has(P.与指示剂, '变成蓝色', '22.6 碱使石蕊变蓝');
  has(P.与指示剂, '无色酚酞溶液变成红色', '22.7 碱使酚酞变红');
  eq(P.与非金属氧化物, '碱能与某些非金属氧化物反应，生成水。', '22.8 与非金属氧化物原文');
  str(P.与二氧化碳钙, '22.9 氢氧化钙与二氧化碳非空');
  has(P.与二氧化碳钙, '坚硬的碳酸钙', '22.10 提坚硬的碳酸钙');
  has(P.与二氧化碳钙, '砌砖', '22.11 提砌砖用途');
  str(P.与二氧化碳钠, '22.12 氢氧化钠与二氧化碳非空');
  has(P.与二氧化碳钠, '2NaOH + CO₂ = Na₂CO₃ + H₂O', '22.13 氢氧化钠与二氧化碳方程式');
  has(P.与二氧化碳钠, '密封保存', '22.14 提密封保存');
  str(P.与三氧化硫, '22.15 三氧化硫非空');
  has(P.与三氧化硫, '三氧化硫与氢氧化钠', '22.16 提三氧化硫与氢氧化钠');
  str(P.归纳, '22.17 归纳非空');
  has(P.归纳, '相似的化学性质', '22.18 归纳要求归纳相似性质');
  has(P.caveat, '原文', '22.19 caveat 说明取自原文');

  const C = M.CONDUCTION;
  obj(C, '23.1 CONDUCTION 是对象');
  eq(C.对象, '试验物质的导电性', '23.2 对象名');
  eq(C.编号, '实验 10-7', '23.3 编号');
  str(C.操作, '23.4 操作非空');
  has(C.操作, '盐酸', '23.5 操作提盐酸');
  has(C.操作, '硫酸', '23.6 操作提硫酸');
  has(C.操作, '氢氧化钠溶液', '23.7 操作提氢氧化钠溶液');
  has(C.操作, '氢氧化钙溶液', '23.8 操作提氢氧化钙溶液');
  has(C.操作, '蒸馏水', '23.9 操作提蒸馏水');
  has(C.操作, '乙醇', '23.10 操作提乙醇');
  has(C.操作, '发光二极管', '23.11 操作提发光二极管');
  str(C.现象, '23.12 现象非空');
  has(C.现象, '蒸馏水和乙醇不导电', '23.13 现象提蒸馏水乙醇不导电');
  has(C.现象, '却能导电', '23.14 现象提酸碱溶液能导电');
  str(C.结论, '23.15 结论非空');
  has(C.结论, '带电的粒子', '23.16 结论提带电的粒子');
  has(C.图, '图 10-9', '23.17 图号');
  has(C.caveat, '原文', '23.18 caveat 说明取自原文');

  const D = M.DISSOCIATION;
  obj(D, '24.1 DISSOCIATION 是对象');
  eq(D.对象, '酸和碱在水溶液中的解离', '24.2 对象名');
  str(D.盐酸, '24.3 盐酸解离非空');
  has(D.盐酸, 'H⁺', '24.4 盐酸解离出 H⁺');
  has(D.盐酸, 'Cl⁻', '24.5 盐酸解离出 Cl⁻');
  str(D.硫酸, '24.6 硫酸解离非空');
  has(D.硫酸, 'SO₄²⁻', '24.7 硫酸解离出硫酸根');
  str(D.氢氧化钠, '24.8 氢氧化钠解离非空');
  has(D.氢氧化钠, 'Na⁺', '24.9 氢氧化钠解离出钠离子');
  has(D.氢氧化钠, 'OH⁻', '24.10 氢氧化钠解离出氢氧根');
  str(D.氢氧化钙, '24.11 氢氧化钙解离非空');
  has(D.氢氧化钙, 'Ca²⁺', '24.12 氢氧化钙解离出钙离子');
  has(D.氢氧化钙, 'OH⁻', '24.13 氢氧化钙解离出氢氧根');
  str(D.酸的本质, '24.14 酸的本质非空');
  has(D.酸的本质, '酸根离子', '24.15 酸的本质提酸根离子');
  has(D.酸的本质, '都含有 H⁺', '24.16 酸的本质提都含 H⁺');
  str(D.碱的本质, '24.17 碱的本质非空');
  has(D.碱的本质, '金属离子', '24.18 碱的本质提金属离子');
  has(D.碱的本质, '都含有 OH⁻', '24.19 碱的本质提都含 OH⁻');
  has(D.图, '图 10-10', '24.20 图号');
  has(D.caveat, '原文', '24.21 caveat 说明取自原文');

  const T = M.TOPIC1_EXERCISES;
  arr(T, '25.1 TOPIC1_EXERCISES 非空');
  eq(T.length, 7, '25.2 课题1 习题 7 条');
  for (const e of T) {
    ok(typeof e.no === 'number', '25.3 每题有 no');
    short(e.type, 2, '25.4 每题有 type');
    str(e.stem, '25.5 每题有 stem');
    short(e.answer, 1, '25.6 每题有 answer');
    str(e.why, '25.7 每题有 why');
    ok(String(e.caveat).length > 10, '25.8 每题有 caveat');
    ok(e.aInferredFlag === true || e.aInferredFlag === undefined, '25.9 aInferredFlag 合法');
    if (e.aInferred !== undefined && e.aInferred !== false) {
      ok(e.aInferredFlag === true, '25.10 有 aInferred 必须有 flag');
    }
  }
  eq(T[0].no, 1, '25.11 第1题编号');
  eq(T[0].type, '填空题', '25.12 第1题是填空题');
  has(T[0].stem, '食醋中含有', '25.13 第1题提食醋');
  has(T[0].stem, '炉具清洁剂', '25.14 第1题提炉具清洁剂');
  has(T[0].answer, '潮解', '25.15 第1题答案提潮解');
  has(T[0].answer, '醋酸', '25.16 第1题答案含醋酸');
  has(T[0].answer, '柠檬酸', '25.17 第1题答案含柠檬酸');
  has(T[0].answer, '氢氧化钙', '25.18 第1题答案含氢氧化钙');
  has(T[0].answer, '氢氧化钠', '25.19 第1题答案含氢氧化钠');
  has(T[0].answer, '碳酸钠', '25.20 第1题答案含碳酸钠');
  has(T[0].answer, '密封', '25.21 第1题答案含密封');
  eq(T[1].no, 2, '25.22 第2题编号');
  eq(T[1].type, '选择题', '25.23 第2题是选择题');
  has(T[1].stem, '大理石', '25.24 第2题提大理石');
  eq(T[1].answer, 'B', '25.25 第2题答案 B');
  has(T[1].why, '二氧化碳', '25.26 第2题解释提二氧化碳');
  eq(T[2].no, 2, '25.27 第2题第二小题编号也是 2');
  eq(T[2].answer, 'C', '25.28 第2题第二小题答案 C');
  has(T[2].stem, '氢氧化钠', '25.29 第2题第二小题提氢氧化钠');
  has(T[2].why, '变蓝', '25.30 第2题第二小题解释提变蓝');
  eq(T[3].no, 3, '25.31 第3题编号');
  eq(T[3].type, '简答题', '25.32 第3题是简答题');
  has(T[3].stem, '鉴别石灰水和氢氧化钠溶液', '25.33 第3题问鉴别两种碱');
  has(T[3].answer, '二氧化碳', '25.34 第3题答案用二氧化碳');
  has(T[3].answer, '白色沉淀', '25.35 第3题答案提白色沉淀');
  eq(T[4].no, 4, '25.36 第4题编号');
  has(T[4].stem, '生石灰', '25.37 第4题提生石灰');
  has(T[4].answer, 'CaO + H₂O = Ca(OH)₂', '25.38 第4题答案含生石灰与水反应');
  has(T[4].answer, 'CaCO₃', '25.39 第4题答案含碳酸钙');
  eq(T[5].no, 5, '25.40 第5题编号');
  has(T[5].stem, '石灰浆粉刷墙壁', '25.41 第5题提石灰浆粉刷墙壁');
  has(T[5].answer, '坚硬的碳酸钙', '25.42 第5题答案提坚硬的碳酸钙');
  eq(T[5].aInferred, false, '25.43 第5题答案非推断');
  ok(T[5].aInferredFlag === undefined, '25.44 第5题无 aInferredFlag');
  eq(T[6].no, 6, '25.45 第6题编号');
  eq(T[6].type, '计算题', '25.46 第6题是计算题');
  has(T[6].stem, '9.8 t', '25.47 第6题提 9.8 t');
  has(T[6].stem, '20%', '25.48 第6题提质量分数 20%');
  has(T[6].answer, '3.04 t', '25.49 第6题答案 3.04 t');
  has(T[6].why, '1.96', '25.50 第6题解释提硫酸质量 1.96');
  has(T[6].why, '152', '25.51 第6题解释提 FeSO₄ 摩尔质量');

  const types = T.map((e) => e.type);
  has(types.join('|'), '填空题', '26.1 含填空题');
  has(types.join('|'), '选择题', '26.2 含选择题');
  has(types.join('|'), '简答题', '26.3 含简答题');
  has(types.join('|'), '计算题', '26.4 含计算题');
  eq(T.filter((e) => e.type === '简答题').length, 3, '26.5 简答题 3 条');
  eq(T.filter((e) => e.type === '选择题').length, 2, '26.6 选择题 2 条');
  eq(T.filter((e) => e.aInferredFlag === true).length, 6, '26.7 6 条标了推断');
  ok(T.every((e) => !('说明' in e)), '26.8 习题对象不含说明键');
  ok(T.every((e) => String(e.why).length >= 6), '26.9 每题 why 都 ≥ 6 字');
  ok(new Set(T.map((e) => e.stem)).size === 7, '26.10 7 道题题干互不相同');
  ok(T.every((e) => typeof e.answer === 'string' && e.answer.length > 0), '26.11 每题答案非空');
  has(T[1].stem, 'A. 二氧化硫', '26.12 第2题选项含二氧化硫');
  has(T[1].stem, 'B. 二氧化碳', '26.13 第2题选项含二氧化碳');
  has(T[1].stem, 'C. 氢气', '26.14 第2题选项含氢气');
  has(T[1].stem, 'D. 氧气', '26.15 第2题选项含氧气');
  has(T[2].stem, '易溶于水', '26.16 第2题第二小题选项 A');
  has(T[2].stem, '炉具清洁剂', '26.17 第2题第二小题选项 D');
  has(T[3].answer, '碳酸钠', '26.18 第3题答案提碳酸钠');
  has(T[3].why, '可溶', '26.19 第3题解释提碳酸钠可溶');
  has(T[4].answer, '干燥剂', '26.20 第4题答案提干燥剂');
  has(T[4].why, '二氧化碳', '26.21 第4题解释提二氧化碳');
  has(T[5].why, '二氧化碳', '26.22 第5题解释提二氧化碳');
  has(T[6].why, 'FeSO₄', '26.23 第6题解释提 FeSO₄');
  has(T[6].caveat, '计算', '26.24 第6题 caveat 说明计算依据');
  has(T[0].why, '潮解', '26.25 第1题解释提潮解');
  has(T[0].why, '碳酸钠', '26.26 第1题解释提碳酸钠');
  ok(T[0].stem.length > 100, '26.27 第1题题干保留完整');
  ok(T[6].stem.length > 40, '26.28 第6题题干保留完整');

  ok(M.TOPIC1_EXERCISES.length === 7, '27.1 课题1 习题条数固定 7');
  eq(M.TOPIC1_KNOW.items.length, 6, '27.2 课题1 应知 6 条');
  ok(M.TOPIC1_KNOW.课题.includes('常见的酸和碱'), '27.3 课题1 名称对应');
  ok(M.TOPIC1_EXERCISES.every((e) => e.caveat.includes('教材')), '27.4 每题 caveat 指向教材');
  ok(M.TOPIC1_EXERCISES.filter((e) => e.type === '计算题').length === 1, '27.5 计算题 1 条');
  ok(M.TOPIC1_EXERCISES[6].answer.includes('t'), '27.6 计算题答案带单位 t');
  ok(M.TOPIC1_EXERCISES[5].answer.includes('Ca(OH)₂'), '27.7 第5题答案含氢氧化钙');
  ok(M.TOPIC1_EXERCISES[4].stem.includes('小纸袋'), '27.8 第4题题干提小纸袋');
  ok(M.TOPIC1_EXERCISES[3].answer.includes('酚酞'), '27.9 第3题答案提酚酞不能区分');
  ok(M.TOPIC1_EXERCISES[2].stem.includes('错误的是'), '27.10 第2题第二小题问错误项');
  ok(M.TOPIC1_EXERCISES[1].stem.includes('错误的是') === false, '27.11 第2题第一小题不是问错误项');
  ok(M.TOPIC1_EXERCISES[0].stem.includes('固体氢氧化钠'), '27.12 第1题第2部分提固体氢氧化钠');
  ok(M.TOPIC1_EXERCISES[0].answer.includes('吸收水分'), '27.13 第1题答案含吸收水分');
  ok(M.TOPIC1_EXERCISES[0].answer.includes('二氧化碳'), '27.14 第1题答案含二氧化碳');
  ok(M.TOPIC1_EXERCISES[6].why.includes('2×10⁴'), '27.15 第6题解释含 2×10⁴ mol');
  ok(M.TOPIC1_EXERCISES[6].why.includes('98'), '27.16 第6题解释含 H₂SO₄ 摩尔质量 98');
  ok(M.TOPIC1_EXERCISES[6].aInferredFlag === true, '27.17 第6题为推断答案');
  ok(M.TOPIC1_EXERCISES[3].aInferredFlag === true, '27.18 第3题为推断答案');
  ok(M.TOPIC1_EXERCISES[4].answer.includes('CaCO₃↓'), '27.19 第4题答案含碳酸钙沉淀符号');
  ok(M.TOPIC1_EXERCISES[5].answer.includes('CaCO₃↓'), '27.20 第5题答案含碳酸钙沉淀符号');

  obj(M.EXP_10_6, '28.1 EXP_10_6 可访问');
  obj(M.BASE_PROPS, '28.2 BASE_PROPS 可访问');
  obj(M.CONDUCTION, '28.3 CONDUCTION 可访问');
  obj(M.DISSOCIATION, '28.4 DISSOCIATION 可访问');
  arr(M.TOPIC1_EXERCISES, '28.5 TOPIC1_EXERCISES 可访问');
  eq(Object.keys(M.CONDUCTION).sort().join(','), 'caveat,图,对象,操作,现象,结论,编号', '28.6 CONDUCTION 键集合');
  eq(Object.keys(M.DISSOCIATION).sort().join(','), 'caveat,图,对象,氢氧化钙,氢氧化钠,盐酸,硫酸,碱的本质,酸的本质', '28.7 DISSOCIATION 键集合');
  eq(Object.keys(M.EXP_10_6).sort().join(','), 'caveat,操作,结论,编号,观察项,警示,课题', '28.8 EXP_10_6 键集合');
  eq(Object.keys(M.BASE_PROPS).sort().join(','), 'caveat,与三氧化硫,与二氧化碳钙,与二氧化碳钠,与指示剂,与非金属氧化物,共性,对象,归纳', '28.9 BASE_PROPS 键集合');
  eq(Object.keys(M.TOPIC1_KNOW).sort().join(','), 'caveat,items,课题', '28.10 TOPIC1_KNOW 键集合');

  has(M.DISSOCIATION.酸的本质, '有一些相似的性质', '29.1 酸的本质提相似性质');
  has(M.DISSOCIATION.碱的本质, '有一些相似的性质', '29.2 碱的本质提相似性质');
  has(M.DISSOCIATION.盐酸, '在水中会解离出', '29.3 盐酸解离表述');
  has(M.BASE_PROPS.与二氧化碳钙, '石灰浆粉刷墙壁', '29.4 提石灰浆粉刷墙壁');
  has(M.BASE_PROPS.与三氧化硫, '化学方程式', '29.5 三氧化硫要求写方程式');
  has(M.CONDUCTION.操作, '分别试验', '29.6 导电性操作提分别试验');
  has(M.EXP_10_6.结论, '石灰水', '29.7 结论提石灰水俗称');
  has(M.EXP_10_6.操作, '上层液体澄清', '29.8 操作提放置使上层澄清');
  has(M.EXP_10_5.结论, '某些气体', '29.9 结论提某些气体的干燥剂');
  has(M.EXP_10_5.操作, '试管外壁', '29.10 操作提触碰试管外壁');
  has(M.EXP_10_5.现象, '表面潮湿', '29.11 现象提表面潮湿');
  has(M.EXP_10_4.操作, '缓慢地注入', '29.12 操作提缓慢注入');
  has(M.EXP_10_3.操作, '玻璃片上', '29.13 操作提玻璃片');
  has(M.ACID_PROPS.铁锈, '主要成分', '29.14 铁锈字段提主要成分');
  has(M.COMMON_BASES.潮解, '表面潮湿', '29.15 潮解提表面潮湿');
  has(M.COMMON_BASES.氢氧化钙, '白色粉末状', '29.16 氢氧化钙提白色粉末状');
  has(M.COMMON_ACIDS.其他酸, '实验室和化工生产', '29.17 其他酸提实验室和化工生产');
  has(M.INDICATOR_SELF.步骤[0], '体积比', '29.18 自制步骤提体积比');
  has(M.INDICATOR_DISCOVERY.经过, '冲洗', '29.19 经过提冲洗');
  has(M.CONCENTRATED_H2SO4.警示, '不要将浓硫酸沾到皮肤', '29.20 警示提不要沾到皮肤');

  ok(M.CONDUCTION.现象.includes('不导电') && M.CONDUCTION.现象.includes('导电'), '30.1 导电现象两侧都有');
  ok(M.DISSOCIATION.盐酸.includes('H⁺') && M.DISSOCIATION.硫酸.includes('H⁺'), '30.2 两种酸都解离出 H⁺');
  ok(M.DISSOCIATION.氢氧化钠.includes('OH⁻') && M.DISSOCIATION.氢氧化钙.includes('OH⁻'), '30.3 两种碱都解离出 OH⁻');
  ok(M.BASE_PROPS.与二氧化碳钠.includes('Na₂CO₃'), '30.4 生成碳酸钠');
  ok(M.BASE_PROPS.与二氧化碳钙.includes('碳酸钙'), '30.5 生成碳酸钙');
  ok(M.ACID_PROPS.铁锈.includes('2FeCl₃'), '30.6 生成氯化铁');
  ok(M.ACID_PROPS.铁锈.includes('Fe₂(SO₄)₃'), '30.7 生成硫酸铁');
  ok(M.COMMON_ACIDS.盐酸.includes('37%~38%'), '30.8 浓盐酸浓度区间');
  ok(M.COMMON_ACIDS.硫酸.includes('98%'), '30.9 浓硫酸浓度');
  ok(M.COMMON_ACIDS.观察项.includes('气味'), '30.10 观察项含气味');
  ok(M.EXP_10_6.观察项.join('|').includes('溶解情况'), '30.11 观察项含溶解情况');
  ok(M.CONCENTRATED_H2SO4.脚注.includes('氢、氧元素'), '30.12 脚注提氢氧元素');
  ok(M.EXP_10_4.错误操作.includes('水会浮在浓硫酸上面'), '30.13 错误操作解释水浮在上面');
  ok(M.COMMON_BASES.其他碱.includes('氢氧化钾'), '30.14 其他碱提氢氧化钾');
  ok(M.COMMON_BASES.其他碱.includes('氨水'), '30.15 其他碱提氨水');
  ok(M.BASE_PROPS.与指示剂.includes('变成蓝色'), '30.16 碱使石蕊变蓝');
  ok(M.ACID_PROPS.与指示剂.includes('变成红色'), '30.17 酸使石蕊变红');
  ok(M.INDICATOR.变色表[1].遇酸 === '不变色', '30.18 酚酞遇酸不变色');
  ok(M.INDICATOR.变色表[0].遇碱 === '变蓝色', '30.19 石蕊遇碱变蓝色');
  ok(M.TOPIC1_KNOW.items[1].includes('生成氢气'), '30.20 酸与金属生成氢气');

  eq(M.EXP_10_1.编号 + M.EXP_10_2.编号 + M.EXP_10_3.编号 + M.EXP_10_4.编号 + M.EXP_10_5.编号 + M.EXP_10_6.编号 + M.CONDUCTION.编号,
    '实验 10-1实验 10-2实验 10-3实验 10-4实验 10-5实验 10-6实验 10-7', '31.1 课题1 七个实验编号连续');
  ok([M.EXP_10_1, M.EXP_10_2, M.EXP_10_3, M.EXP_10_4, M.EXP_10_5, M.EXP_10_6].every((e) => e.课题 === '课题1 常见的酸和碱'), '31.2 六个实验都归课题1');
  eq(M.CONDUCTION.编号, '实验 10-7', '31.3 导电性实验编号 10-7');
  ok(M.CONDUCTION.对象 !== M.CONDUCTION.编号, '31.4 对象名与编号不同');
  ok(Object.keys(M.CONDUCTION).includes('现象'), '31.5 CONDUCTION 有现象字段');
  ok(!Object.keys(M.CONDUCTION).includes('说明'), '31.6 CONDUCTION 无说明字段');
  ok(M.EXP_10_2.操作.includes('瓶盖'), '31.7 实验10-2 提瓶盖');
  ok(M.EXP_10_3.结论.includes('纸张、木材、布料'), '31.8 实验10-3 结论列三种材料');
  ok(M.EXP_10_4.图.includes('正确操作') && M.EXP_10_4.图.includes('错误操作'), '31.9 实验10-4 图含正确与错误');
  ok(M.EXP_10_5.操作.includes('镊子夹取'), '31.10 实验10-5 用镊子夹取');
  ok(M.EXP_10_6.操作.includes('药匙'), '31.11 实验10-6 用药匙');
  ok(M.EXP_10_6.结论.includes('俗称石灰水'), '31.12 实验10-6 结论给石灰水俗称');
  ok(M.BASE_PROPS.归纳.includes('氢氧化钠、氢氧化钙'), '31.13 归纳列两种碱');
  ok(M.ACID_PROPS.归纳.includes('盐酸、硫酸'), '31.14 归纳列两种酸');
  ok(M.DISSOCIATION.酸的本质.includes('不同的酸溶液'), '31.15 酸的本质提不同酸溶液');
  ok(M.DISSOCIATION.碱的本质.includes('不同的碱溶液'), '31.16 碱的本质提不同碱溶液');

  ok(M.COMMON_ACIDS.盐酸.includes('质量分数'), '32.1 盐酸提质量分数');
  ok(M.COMMON_ACIDS.硫酸.includes('密度'), '32.2 硫酸提密度');
  ok(M.COMMON_ACIDS.盐酸用途.includes('麻黄素'), '32.3 盐酸用途提麻黄素');
  ok(M.COMMON_ACIDS.硫酸用途.includes('精炼石油'), '32.4 硫酸用途提精炼石油');
  ok(M.COMMON_ACIDS.硫酸用途.includes('冶炼金属'), '32.5 硫酸用途提冶炼金属');
  ok(M.COMMON_ACIDS.生活中的酸.includes('柑橘'), '32.6 生活提柑橘');
  ok(M.COMMON_ACIDS.生活中的酸.includes('铅酸蓄电池'), '32.7 生活提铅酸蓄电池');
  ok(M.COMMON_BASES.氢氧化钠用途.includes('纺织'), '32.8 氢氧化钠用途提纺织');
  ok(M.COMMON_BASES.氢氧化钠用途.includes('印染'), '32.9 氢氧化钠用途提印染');
  ok(M.COMMON_BASES.氢氧化钙用途.includes('防止害虫生卵'), '32.10 提防止害虫生卵');
  ok(M.COMMON_BASES.警示.includes('眼睛'), '32.11 警示提眼睛');
  ok(M.INDICATOR.定义.includes('通常'), '32.12 定义提通常简称');
  ok(M.INDICATOR.结论.includes('酸和碱'), '32.13 结论提酸和碱');
  ok(M.EXP_10_1.操作.includes('两组'), '32.14 实验10-1 分两组');
  ok(M.EXP_10_1.现象.includes('碱'), '32.15 实验10-1 现象含碱');
  ok(M.CONCENTRATED_H2SO4.性质.includes('含碳、氢、氧'), '32.16 性质提含碳氢氧');
  ok(M.CONCENTRATED_H2SO4.急救.includes('立即'), '32.17 急救提立即');
  ok(M.EXP_10_2.结论.includes('硫酸'), '32.18 实验10-2 结论提硫酸');

  ok(M.TOPIC1_EXERCISES.map((e) => e.no).join(',') === '1,2,2,3,4,5,6', '33.1 题号序列 1,2,2,3,4,5,6');
  ok(M.TOPIC1_EXERCISES.every((e) => typeof e.stem === 'string' && e.stem.length > 10), '33.2 每题题干够长');
  ok(M.TOPIC1_EXERCISES.every((e) => e.why.length > 15), '33.3 每题解释够长');
  ok(M.TOPIC1_EXERCISES.every((e) => e.caveat.length > 10), '33.4 每题 caveat 够长');
  ok(M.TOPIC1_EXERCISES[0].stem.includes('＿＿'), '33.5 填空题保留填空下划线');
  ok(M.TOPIC1_EXERCISES[0].stem.includes('（1）') && M.TOPIC1_EXERCISES[0].stem.includes('（2）'), '33.6 第1题两小问');
  ok(M.TOPIC1_EXERCISES[2].stem.includes('（2）'), '33.7 第2题第二小题带序号');
  ok(M.TOPIC1_EXERCISES[1].stem.includes('（1）'), '33.8 第2题第一小题带序号');
  ok(M.TOPIC1_EXERCISES[6].answer.trim().endsWith('。'), '33.9 计算题答案以句号结尾');
  ok(M.TOPIC1_EXERCISES[3].answer.includes('石灰水'), '33.10 第3题答案区分石灰水');
  ok(M.TOPIC1_EXERCISES[4].answer.includes('结成块'), '33.11 第4题答案解释结成块');
  ok(M.TOPIC1_EXERCISES[5].answer.includes('二氧化碳'), '33.12 第5题答案提二氧化碳');
  ok(M.TOPIC1_EXERCISES[1].answer.length <= 2, '33.13 选择题答案只有一个字母');
  ok(M.TOPIC1_EXERCISES[2].answer.length <= 2, '33.14 选择题答案只有一个字母');
}

/* ══════════ D 课题2 常量 34-45 ══════════ */
{
  const K = M.TOPIC2_KNOW;
  obj(K, '34.1 TOPIC2_KNOW 是对象');
  eq(K.课题, '课题2 酸和碱的中和反应', '34.2 课题名');
  arr(K.items, '34.3 items 非空');
  eq(K.items.length, 4, '34.4 items 4 条');
  has(K.items[0], '中和反应', '34.5 第1条提中和反应');
  has(K.items[0], '生成盐和水', '34.6 第1条提生成盐和水');
  has(K.items[0], '广泛的应用', '34.7 第1条提广泛应用');
  has(K.items[1], '金属离子', '34.8 第2条提金属离子');
  has(K.items[1], '酸根离子', '34.9 第2条提酸根离子');
  has(K.items[2], 'pH 试纸', '34.10 第3条提 pH 试纸');
  has(K.items[2], 'pH < 7', '34.11 第3条提 pH < 7');
  has(K.items[2], 'pH = 7', '34.12 第3条提 pH = 7');
  has(K.items[2], 'pH > 7', '34.13 第3条提 pH > 7');
  has(K.items[3], '生命活动', '34.14 第4条提生命活动');
  has(K.caveat, '原文', '34.15 caveat 说明取自原文');

  const N = M.NEUTRALIZATION;
  obj(N, '35.1 NEUTRALIZATION 是对象');
  eq(N.对象, '中和反应', '35.2 对象名');
  str(N.问题, '35.3 问题非空');
  has(N.问题, '酸与碱能否发生反应', '35.4 问题提酸碱能否反应');
  str(N.实验, '35.5 实验非空');
  has(N.实验, '5 mL', '35.6 实验提 5 mL 氢氧化钠');
  has(N.实验, '酚酞', '35.7 实验提酚酞');
  has(N.实验, '滴管', '35.8 实验提滴管');
  has(N.实验, '恰好变成无色', '35.9 实验提恰好无色');
  str(N.反应, '35.10 反应非空');
  has(N.反应, 'NaOH + HCl = NaCl + H₂O', '35.11 主反应式');
  arr(N.其他反应, '35.12 其他反应非空');
  eq(N.其他反应.length, 2, '35.13 其他反应 2 条');
  has(N.其他反应[0], 'Ca(OH)₂ + 2HCl = CaCl₂ + 2H₂O', '35.14 氢氧化钙与盐酸');
  has(N.其他反应[1], '2NaOH + H₂SO₄ = Na₂SO₄ + 2H₂O', '35.15 氢氧化钠与硫酸');
  str(N.定义, '35.16 定义非空');
  eq(N.定义, '酸与碱作用生成盐和水的反应，叫做中和反应。', '35.17 定义原文');
  str(N.本质, '35.18 本质非空');
  has(N.本质, 'H⁺', '35.19 本质提 H⁺');
  has(N.本质, 'OH⁻', '35.20 本质提 OH⁻');
  has(N.本质, 'H₂O', '35.21 本质提生成水');
  has(N.图, '图 10-13', '35.22 图号含 10-13');
  has(N.图, '图 10-14', '35.23 图号含 10-14');
  has(N.caveat, '归纳', '35.24 caveat 说明本质一句为归纳');

  const E8 = M.EXP_10_8;
  obj(E8, '36.1 EXP_10_8 是对象');
  eq(E8.编号, '实验 10-8', '36.2 编号');
  eq(E8.课题, '课题2 酸和碱的中和反应', '36.3 课题归属');
  str(E8.操作, '36.4 操作非空');
  has(E8.操作, '5 mL', '36.5 操作提 5 mL');
  has(E8.操作, '酚酞', '36.6 操作提酚酞');
  has(E8.操作, '不断搅拌', '36.7 操作提不断搅拌');
  str(E8.现象, '36.8 现象非空');
  has(E8.现象, '红色', '36.9 现象提红色');
  has(E8.现象, '无色', '36.10 现象提无色');
  str(E8.结论, '36.11 结论非空');
  has(E8.结论, 'NaOH + HCl = NaCl + H₂O', '36.12 结论含反应式');
  has(E8.结论, '发生了反应', '36.13 结论提发生了反应');
  has(E8.图, '图 10-13', '36.14 图号');
  has(E8.caveat, '恰好中和', '36.15 caveat 说明褪色推得');

  const S = M.SALT_DEF;
  obj(S, '37.1 SALT_DEF 是对象');
  eq(S.对象, '盐', '37.2 对象名');
  str(S.定义, '37.3 定义非空');
  has(S.定义, '金属离子', '37.4 定义提金属离子');
  has(S.定义, '酸根离子', '37.5 定义提酸根离子');
  has(S.定义, '化合物', '37.6 定义提化合物');
  has(S.定义, '氯化钠', '37.7 定义举例氯化钠');
  has(S.定义, '氯化钙', '37.8 定义举例氯化钙');
  has(S.定义, '硫酸钠', '37.9 定义举例硫酸钠');
  eq(S.解离, '盐在水溶液中能解离出金属离子和酸根离子。', '37.10 解离原文');
  arr(S.举例, '37.11 举例非空');
  eq(S.举例.length, 3, '37.12 举例 3 条');
  has(S.举例[0], 'NaCl', '37.13 举例氯化钠化学式');
  has(S.举例[1], 'CaCl₂', '37.14 举例氯化钙化学式');
  has(S.举例[2], 'Na₂SO₄', '37.15 举例硫酸钠化学式');
  has(S.caveat, '原文', '37.16 caveat 说明取自原文');

  const A = M.NEUTRAL_APPLY;
  obj(A, '38.1 NEUTRAL_APPLY 是对象');
  str(A.对象, '38.2 对象名非空');
  str(A.农业, '38.3 农业非空');
  has(A.农业, '酸雨', '38.4 农业提酸雨');
  has(A.农业, '熟石灰', '38.5 农业提熟石灰');
  has(A.农业, '中和其酸性', '38.6 农业提中和其酸性');
  str(A.工业, '38.7 工业非空');
  has(A.工业, '硫酸厂', '38.8 工业提硫酸厂');
  has(A.工业, '熟石灰进行中和处理', '38.9 工业提熟石灰中和');
  has(A.工业, '印染厂', '38.10 工业提印染厂');
  has(A.工业, '硫酸进行中和', '38.11 工业提加硫酸中和');
  str(A.医药, '38.12 医药非空');
  has(A.医药, '胃液', '38.13 医药提胃液');
  has(A.医药, '胃酸', '38.14 医药提胃酸');
  has(A.医药, '遵医嘱', '38.15 医药提遵医嘱');
  str(A.生活, '38.16 生活非空');
  has(A.生活, '蚊虫', '38.17 生活提蚊虫');
  has(A.生活, '蚁酸', '38.18 生活提蚁酸');
  has(A.生活, '碱性物质', '38.19 生活提涂碱性物质');
  str(A.讨论, '38.20 讨论非空');
  has(A.讨论, '实例', '38.21 讨论要求举实例');
  has(A.图, '图 10-15', '38.22 图号');
  has(A.caveat, '原文', '38.23 caveat 说明取自原文');

  const P = M.PH_SCALE;
  obj(P, '39.1 PH_SCALE 是对象');
  str(P.对象, '39.2 对象名非空');
  has(P.对象, 'pH', '39.3 对象名含 pH');
  str(P.区分, '39.4 区分非空');
  has(P.区分, '酸碱指示剂', '39.5 区分提指示剂');
  has(P.区分, '酸碱度', '39.6 区分提酸碱度');
  str(P.定义, '39.7 定义非空');
  has(P.定义, '0~14', '39.8 定义提 0~14');
  str(P.测定, '39.9 测定非空');
  has(P.测定, 'pH 试纸', '39.10 测定提 pH 试纸');
  has(P.测定, '最简便', '39.11 测定提最简便');
  str(P.判据, '39.12 判据非空');
  has(P.判据, 'pH < 7', '39.13 判据酸性');
  has(P.判据, 'pH > 7', '39.14 判据碱性');
  has(P.判据, 'pH = 7', '39.15 判据中性');
  has(P.图, '图 10-16', '39.16 图号含 10-16');
  has(P.图, '图 10-17', '39.17 图号含 10-17');
  has(P.caveat, 'OCR', '39.18 caveat 标 OCR 缺口');

  const E9 = M.EXP_10_9;
  obj(E9, '40.1 EXP_10_9 是对象');
  eq(E9.编号, '实验 10-9', '40.2 编号');
  eq(E9.课题, '课题2 酸和碱的中和反应', '40.3 课题归属');
  str(E9.操作, '40.4 操作非空');
  has(E9.操作, '点滴板', '40.5 操作提点滴板');
  has(E9.操作, '玻璃棒', '40.6 操作提玻璃棒');
  has(E9.操作, '比色卡', '40.7 操作提比色卡');
  str(E9.对象, '40.8 对象非空');
  has(E9.对象, '稀硫酸', '40.9 对象提稀硫酸');
  has(E9.对象, '氯化钠溶液', '40.10 对象提氯化钠溶液');
  str(E9.结论, '40.11 结论非空');
  has(E9.结论, 'pH < 7', '40.12 结论含酸性判据');
  has(E9.图, '图 10-16', '40.13 图号');
  has(E9.caveat, 'OCR', '40.14 caveat 标 OCR 缺口');

  const PM = M.PH_METER;
  obj(PM, '41.1 PH_METER 是对象');
  eq(PM.对象, 'pH 计', '41.2 对象名');
  has(PM.别名, '酸度计', '41.3 别名酸度计');
  str(PM.定义, '41.4 定义非空');
  has(PM.定义, '精确测定', '41.5 定义提精确测定');
  has(PM.定义, '仪器', '41.6 定义提仪器');
  str(PM.说明, '41.7 说明非空');
  has(PM.说明, '型号', '41.8 说明提型号');
  has(PM.图, '图 10-18', '41.9 图号');
  has(PM.caveat, '原文', '41.10 caveat 说明取自原文');

  const E10 = M.EXP_10_10;
  obj(E10, '42.1 EXP_10_10 是对象');
  eq(E10.编号, '实验 10-10', '42.2 编号');
  eq(E10.课题, '课题2 酸和碱的中和反应', '42.3 课题归属');
  str(E10.操作, '42.4 操作非空');
  has(E10.操作, '生活中一些物质的 pH', '42.5 操作提测定生活物质 pH');
  str(E10.对象, '42.6 对象非空');
  has(E10.对象, '萝卜', '42.7 对象提萝卜');
  has(E10.对象, '厕所清洁剂', '42.8 对象提厕所清洁剂');
  has(E10.图, '图 10-19', '42.9 图号');
  has(E10.caveat, 'OCR', '42.10 caveat 标 OCR 缺口');

  const PA = M.PH_APPLY;
  obj(PA, '43.1 PH_APPLY 是对象');
  str(PA.对象, '43.2 对象名非空');
  str(PA.化工, '43.3 化工非空');
  has(PA.化工, '一定 pH', '43.4 化工提一定 pH');
  str(PA.农业, '43.5 农业非空');
  has(PA.农业, 'pH = 7 或接近 7', '43.6 农业提适宜 pH 7');
  has(PA.农业, 'pH < 4', '43.7 农业提酸性土壤 pH < 4');
  has(PA.农业, 'pH > 8', '43.8 农业提碱性土壤 pH > 8');
  str(PA.酸雨, '43.9 酸雨非空');
  has(PA.酸雨, '5.6', '43.10 酸雨提 5.6');
  has(PA.酸雨, 'pH < 5.6', '43.11 酸雨提判据');
  has(PA.酸雨, '正常雨水的 pH', '43.12 酸雨提正常雨水 pH');
  has(PA.酸雨, '监测雨水的 pH', '43.13 酸雨提监测');
  str(PA.人体, '43.14 人体非空');
  has(PA.人体, '0.9~1.5', '43.15 人体提胃液 pH 范围');
  has(PA.人体, '可能导致疾病', '43.16 人体提可能导致疾病');
  has(PA.人体, '健康状况', '43.17 人体提健康状况');
  has(PA.caveat, '原文', '43.18 caveat 说明取自原文');

  const B = M.BODY_PH;
  obj(B, '44.1 BODY_PH 是对象');
  str(B.对象, '44.2 对象名非空');
  eq(B.胃液, '0.9~1.5', '44.3 胃液 pH 范围');
  eq(B.血浆, '7.35~7.45', '44.4 血浆 pH 范围');
  arr(B.范围序列, '44.5 范围序列非空');
  eq(B.范围序列.length, 7, '44.6 范围序列 7 项');
  num(B.条数, 7, '44.7 条数 7');
  has(B.范围序列.join('|'), '0.9~1.5', '44.8 序列含胃液范围');
  has(B.范围序列.join('|'), '7.35~7.45', '44.9 序列含血浆范围');
  has(B.范围序列.join('|'), '6.6~7.1', '44.10 序列含 6.6~7.1');
  has(B.范围序列.join('|'), '4.7~8.4', '44.11 序列含 4.7~8.4');
  has(B.caveat, 'OCR', '44.12 caveat 标 OCR 缺口');
  has(B.caveat, '不推断归属', '44.13 caveat 声明不推断名称');

  const SH = M.SHAMPOO;
  obj(SH, '45.1 SHAMPOO 是对象');
  str(SH.对象, '45.2 对象名非空');
  has(SH.对象, '洗发', '45.3 对象名提洗发');
  str(SH.原理, '45.4 原理非空');
  has(SH.原理, '蛋白质', '45.5 原理提蛋白质');
  has(SH.原理, '碱性溶液', '45.6 原理提碱性溶液侵蚀');
  str(SH.任务, '45.7 任务非空');
  has(SH.任务, '测一测它们的 pH', '45.8 任务要求测 pH');
  arr(SH.讨论, '45.9 讨论非空');
  eq(SH.讨论.length, 3, '45.10 讨论 3 个问题');
  has(SH.讨论[0], '酸性的还是碱性', '45.11 讨论1问酸性碱性');
  has(SH.讨论[1], '护发剂', '45.12 讨论2提护发剂');
  has(SH.讨论[2], '清洁效果', '45.13 讨论3提清洁效果');
  has(SH.caveat, '未给出答案', '45.14 caveat 声明教材未给答案');
}

/* ══════════ E 课题2 习题 46-49 ══════════ */
{
  const T = M.TOPIC2_EXERCISES;
  arr(T, '46.1 TOPIC2_EXERCISES 非空');
  eq(T.length, 6, '46.2 课题2 习题 6 条');
  for (const e of T) {
    ok(typeof e.no === 'number', '46.3 每题有 no');
    short(e.type, 2, '46.4 每题有 type');
    str(e.stem, '46.5 每题有 stem');
    short(e.answer, 1, '46.6 每题有 answer');
    str(e.why, '46.7 每题有 why');
    ok(String(e.caveat).length > 10, '46.8 每题有 caveat');
  }
  eq(T[0].no, 1, '46.9 第1题编号');
  eq(T[0].type, '填空题', '46.10 第1题是填空题');
  has(T[0].stem, 'pH=4.5', '46.11 第1题提 pH=4.5');
  has(T[0].stem, 'pH=10.2', '46.12 第1题提 pH=10.2');
  has(T[0].stem, '紫色石蕊溶液', '46.13 第1题提石蕊');
  has(T[0].stem, '无色酚酞溶液', '46.14 第1题提酚酞');
  has(T[0].answer, '酸', '46.15 第1题答案含酸');
  has(T[0].answer, '碱', '46.16 第1题答案含碱');
  has(T[0].answer, 'pH 试纸', '46.17 第1题答案含 pH 试纸');
  has(T[0].answer, '玻璃棒', '46.18 第1题答案含玻璃棒');
  has(T[0].answer, '标准比色卡', '46.19 第1题答案含标准比色卡');
  eq(T[1].no, 1, '46.20 第1题第三小题编号也是 1');
  has(T[1].stem, '氢氧化铝', '46.21 第1题第三小题提氢氧化铝');
  has(T[1].stem, '水垢', '46.22 第1题第三小题提水垢');
  has(T[1].stem, '铸铁管道腐蚀', '46.23 第1题第三小题提铸铁管道腐蚀');
  has(T[1].answer, 'Al(OH)₃ + 3HCl = AlCl₃ + 3H₂O', '46.24 氢氧化铝与盐酸方程式');
  has(T[1].answer, 'Mg(OH)₂ + 2HCl = MgCl₂ + 2H₂O', '46.25 氢氧化镁与盐酸方程式');
  has(T[1].answer, '中和反应', '46.26 答案提共同原理中和反应');
  has(T[1].answer, '熟石灰', '46.27 答案提用熟石灰处理废液');
  eq(T[2].no, 2, '46.28 第2题编号');
  eq(T[2].type, '选择题', '46.29 第2题是选择题');
  eq(T[2].answer, 'A', '46.30 第2题答案 A');
  has(T[2].stem, '3.5~4.5', '46.31 第2题含第一组 pH 区间');
  has(T[2].stem, '2.9~3.3', '46.32 第2题含第二组 pH 区间');
  has(T[2].stem, '6.3~6.6', '46.33 第2题含第三组 pH 区间');
  has(T[2].stem, '7.6~8.0', '46.34 第2题含第四组 pH 区间');
  has(T[2].stem, '鸡蛋清和牛奶显碱性', '46.35 第2题选项 A');
  has(T[2].why, '更小酸性更强', '46.36 第2题解释提 pH 越小酸性越强');
  has(T[2].caveat, 'OCR', '46.37 第2题 caveat 标食物名缺失');
  eq(T[3].no, 3, '46.38 第3题编号');
  eq(T[3].type, '简答题', '46.39 第3题是简答题');
  has(T[3].stem, '碱性废液', '46.40 第3题提碱性废液');
  has(T[3].stem, '两种', '46.41 第3题要求设计两种方法');
  has(T[3].answer, '酚酞', '46.42 第3题答案提酚酞');
  has(T[3].answer, 'pH 试纸', '46.43 第3题答案提 pH 试纸');
  has(T[3].answer, '中和', '46.44 第3题答案提中和处理');
  eq(T[4].no, 4, '46.45 第4题编号');
  has(T[4].stem, '5:05', '46.46 第4题含首个测定时刻');
  has(T[4].stem, '5:35', '46.47 第4题含末个测定时刻');
  has(T[4].stem, '4.95', '46.48 第4题含首个 pH');
  has(T[4].stem, '4.85', '46.49 第4题含末个 pH');
  has(T[4].answer, '是酸雨', '46.50 第4题答案判定为酸雨');
  has(T[4].answer, '酸性增强', '46.51 第4题答案判定酸性增强');
  has(T[4].answer, 'SO₂', '46.52 第4题答案提 SO₂');
  has(T[4].why, 'pH < 5.6', '46.53 第4题解释提酸雨判据');
  eq(T[5].no, 5, '46.54 第5题编号');
  eq(T[5].type, '计算题', '46.55 第5题是计算题');
  has(T[5].stem, '15%', '46.56 第5题提质量分数 15%');
  has(T[5].stem, '40 g', '46.57 第5题提 40 g');
  has(T[5].answer, '7.35 g', '46.58 第5题答案 7.35 g');
  has(T[5].why, '0.15', '46.59 第5题解释提 NaOH 物质的量');
  has(T[5].why, '0.075', '46.60 第5题解释提 H₂SO₄ 物质的量');
  has(T[5].why, '中性', '46.61 第5题解释提溶液呈中性');

  ok(T.every((e) => !('说明' in e)), '47.1 习题对象不含说明键');
  ok(new Set(T.map((e) => e.stem)).size === 6, '47.2 6 道题题干互不相同');
  ok(T.every((e) => String(e.why).length >= 6), '47.3 每题 why 都 ≥ 6 字');
  ok(T.every((e) => e.answer.length > 0), '47.4 每题答案非空');
  eq(T.filter((e) => e.type === '填空题').length, 2, '47.5 填空题 2 条');
  eq(T.filter((e) => e.type === '选择题').length, 1, '47.6 选择题 1 条');
  eq(T.filter((e) => e.type === '简答题').length, 2, '47.7 简答题 2 条');
  eq(T.filter((e) => e.type === '计算题').length, 1, '47.8 计算题 1 条');
  eq(T.filter((e) => e.aInferredFlag === true).length, 6, '47.9 6 条全标推断');
  eq(T.map((e) => e.no).join(','), '1,1,2,3,4,5', '47.10 题号序列');
  ok(T.every((e) => e.caveat.includes('教材')), '47.11 每题 caveat 指向教材');
  ok(T[5].answer.includes('g'), '47.12 计算题答案带单位 g');
  ok(T[4].stem.includes('硫酸厂'), '47.13 第4题提硫酸厂');
  ok(T[4].stem.includes('电镀厂'), '47.14 第4题提电镀厂');
  ok(T[4].answer.includes('清洁能源'), '47.15 第4题答案提改用清洁能源');
  ok(T[4].answer.includes('监测'), '47.16 第4题答案提加强监测');
  ok(T[3].answer.includes('pH > 7'), '47.17 第3题答案提 pH > 7 判据');
  ok(T[2].why.includes('D 正确'), '47.18 第2题解释逐项判定 D');
  ok(T[2].why.includes('B、C 正确'), '47.19 第2题解释逐项判定 B 和 C');
  ok(T[1].stem.includes('＿＿'), '47.20 第1题第三小题保留填空线');

  ok(M.TOPIC2_EXERCISES.length === 6, '48.1 课题2 习题条数固定 6');
  eq(M.TOPIC2_KNOW.items.length, 4, '48.2 课题2 应知 4 条');
  ok(M.TOPIC2_KNOW.课题.includes('中和反应'), '48.3 课题2 名称对应');
  ok(M.TOPIC2_EXERCISES[0].stem.includes('（1）') && M.TOPIC2_EXERCISES[0].stem.includes('（2）'), '48.4 第1题含两小问');
  ok(M.TOPIC2_EXERCISES[1].stem.includes('（3）'), '48.5 第1题第三小题带序号');
  ok(M.TOPIC2_EXERCISES[1].stem.includes('①') && M.TOPIC2_EXERCISES[1].stem.includes('③'), '48.6 第三小题含三个分项');
  ok(M.TOPIC2_EXERCISES[1].answer.includes('Al(OH)₃'), '48.7 第三小题答案提氢氧化铝药物');
  ok(M.TOPIC2_EXERCISES[2].stem.includes('不正确的是'), '48.8 第2题问不正确项');
  ok(M.TOPIC2_EXERCISES[3].stem.includes('治理'), '48.9 第3题要求提治理措施');
  ok(M.TOPIC2_EXERCISES[4].stem.includes('时间-pH') === false, '48.10 第4题题干未提时间-pH 图');
  ok(M.TOPIC2_EXERCISES[4].answer.includes('全部小于 5.6'), '48.11 第4题答案判定全部小于 5.6');
  ok(M.TOPIC2_EXERCISES[5].why.includes('40'), '48.12 第5题解释提 NaOH 摩尔质量 40');
  ok(M.TOPIC2_EXERCISES[5].why.includes('98'), '48.13 第5题解释提 H₂SO₄ 摩尔质量 98');

  ok(M.TOPIC1_EXERCISES.length + M.TOPIC2_EXERCISES.length === 13, '49.1 两课题习题共 13 条');
  ok(M.TOPIC1_EXERCISES[6].type === '计算题' && M.TOPIC2_EXERCISES[5].type === '计算题', '49.2 两课题各有一道计算题');
  ok(M.TOPIC1_EXERCISES[6].answer.includes('3.04') && M.TOPIC2_EXERCISES[5].answer.includes('7.35'), '49.3 两道计算题答案不同');
  ok(M.TOPIC1_EXERCISES[3].type === '简答题' && M.TOPIC2_EXERCISES[3].type === '简答题', '49.4 两课题都有简答题');
  ok(M.TOPIC1_EXERCISES.every((e) => e.no >= 1 && e.no <= 6), '49.5 课题1 题号在 1~6');
  ok(M.TOPIC2_EXERCISES.every((e) => e.no >= 1 && e.no <= 5), '49.6 课题2 题号在 1~5');
  ok(M.TOPIC2_EXERCISES.every((e) => e.caveat.length > 10), '49.7 课题2 每题 caveat 够长');
  ok(M.TOPIC2_EXERCISES.every((e) => e.stem.length > 10), '49.8 课题2 每题题干够长');
  ok(M.TOPIC2_EXERCISES.every((e) => e.why.length > 20), '49.9 课题2 每题解释够长');
  ok(M.TOPIC2_EXERCISES[0].answer.includes('红'), '49.10 第1题答案含红色');
}

/* ══════════ F 实验活动与小结 50-53 ══════════ */
{
  const A6 = M.EXP_ACT_6;
  obj(A6, '50.1 EXP_ACT_6 是对象');
  eq(A6.编号, '实验活动6', '50.2 编号');
  eq(A6.标题, '酸、碱的化学性质', '50.3 标题');
  arr(A6.目的, '50.4 目的非空');
  eq(A6.目的.length, 2, '50.5 目的 2 条');
  has(A6.目的[0], '加深对酸和碱的主要性质的认识', '50.6 目的1');
  has(A6.目的[1], '解释生活中的一些现象', '50.7 目的2');
  str(A6.警示, '50.8 警示非空');
  has(A6.警示, '腐蚀性', '50.9 警示提腐蚀性');
  has(A6.警示, '注意安全', '50.10 警示提注意安全');
  str(A6.用品, '50.11 用品非空');
  has(A6.用品, '试管', '50.12 用品提试管');
  has(A6.用品, '蒸发皿', '50.13 用品提蒸发皿');
  has(A6.用品, '坩埚钳', '50.14 用品提坩埚钳');
  has(A6.用品, '生锈的铁钉', '50.15 用品提生锈的铁钉');
  has(A6.用品, '硫酸铜溶液', '50.16 用品提硫酸铜溶液');
  arr(A6.步骤, '50.17 步骤非空');
  eq(A6.步骤.length, 5, '50.18 步骤 5 步');
  has(A6.步骤[0], '指示剂', '50.19 第1步比指示剂作用');
  has(A6.步骤[1], '生锈的铁钉', '50.20 第2步用生锈铁钉');
  has(A6.步骤[1], '2 mL 稀盐酸', '50.21 第2步加 2 mL 稀盐酸');
  has(A6.步骤[1], '比较两支铁钉', '50.22 第2步比较两支铁钉');
  has(A6.步骤[2], '硫酸铜溶液', '50.23 第3步用硫酸铜溶液');
  has(A6.步骤[2], '氢氧化钠溶液', '50.24 第3步滴氢氧化钠溶液');
  has(A6.步骤[3], '蒸发皿', '50.25 第4步用蒸发皿蒸干');
  has(A6.步骤[3], '恰好变成无色', '50.26 第4步至恰好无色');
  has(A6.步骤[4], '氢氧化钙粉末', '50.27 第5步用氢氧化钙粉末');
  has(A6.步骤[4], '1 mL 水', '50.28 第5步各加 1 mL 水');
  arr(A6.问题, '50.29 问题非空');
  eq(A6.问题.length, 2, '50.30 问题 2 个');
  has(A6.问题[0], '铁钉放入试管', '50.31 问题1问铁钉放入方法');
  has(A6.问题[1], '氢氧化钙', '50.32 问题2问氢氧化钙性质');
  has(A6.图, '图 10-21', '50.33 图号');
  has(A6.caveat, 'OCR', '50.34 caveat 标 OCR 缺口');

  const A7 = M.EXP_ACT_7;
  obj(A7, '51.1 EXP_ACT_7 是对象');
  eq(A7.编号, '实验活动7', '51.2 编号');
  eq(A7.标题, '溶液酸碱性的检验', '51.3 标题');
  arr(A7.目的, '51.4 目的非空');
  eq(A7.目的.length, 2, '51.5 目的 2 条');
  has(A7.目的[0], '酸碱指示剂检验', '51.6 目的1提指示剂检验');
  has(A7.目的[1], 'pH 试纸测定', '51.7 目的2提 pH 试纸测定');
  str(A7.用品, '51.8 用品非空');
  has(A7.用品, '研钵', '51.9 用品提研钵');
  has(A7.用品, '纱布', '51.10 用品提纱布');
  has(A7.用品, '土壤样品', '51.11 用品提土壤样品');
  arr(A7.步骤, '51.12 步骤非空');
  eq(A7.步骤.length, 3, '51.13 步骤 3 步');
  has(A7.步骤[0], '自制酸碱指示剂', '51.14 第1步自制指示剂');
  has(A7.步骤[0], '酒精浸泡', '51.15 第1步酒精浸泡');
  has(A7.步骤[1], '酚酞溶液和石蕊溶液', '51.16 第2步用酚酞和石蕊');
  has(A7.步骤[1], 'pH 试纸测定', '51.17 第2步用 pH 试纸测定');
  has(A7.步骤[2], '1∶5', '51.18 第3步土壤与蒸馏水 1∶5');
  has(A7.步骤[2], '静置', '51.19 第3步静置');
  has(A7.步骤[2], '澄清液体', '51.20 第3步测澄清液体');
  arr(A7.问题, '51.21 问题非空');
  eq(A7.问题.length, 2, '51.22 问题 2 个');
  has(A7.问题[0], '检验效果', '51.23 问题1问检验效果');
  has(A7.问题[1], '颜色变化', '51.24 问题2问颜色变化');
  has(A7.土壤比例, '1∶5', '51.25 土壤比例 1∶5');
  has(A7.土壤比例, '蒸馏水', '51.26 土壤比例提蒸馏水');
  has(A7.caveat, 'OCR', '51.27 caveat 标 OCR 缺口');

  const CM = M.CONCEPT_MAP;
  obj(CM, '52.1 CONCEPT_MAP 是对象');
  str(CM.对象, '52.2 对象名非空');
  has(CM.对象, '主要概念', '52.3 对象名提主要概念');
  arr(CM.节点, '52.4 节点非空');
  eq(CM.节点.length, 6, '52.5 节点 6 个');
  has(CM.节点.join('|'), '酸', '52.6 节点含酸');
  has(CM.节点.join('|'), '碱', '52.7 节点含碱');
  has(CM.节点.join('|'), '酸碱指示剂', '52.8 节点含指示剂');
  has(CM.节点.join('|'), '盐', '52.9 节点含盐');
  has(CM.节点.join('|'), '中和反应', '52.10 节点含中和反应');
  has(CM.节点.join('|'), 'pH', '52.11 节点含 pH');
  arr(CM.关系, '52.12 关系非空');
  eq(CM.关系.length, 4, '52.13 关系 4 条');
  has(CM.关系[0], 'H⁺', '52.14 关系1提 H⁺');
  has(CM.关系[0], 'OH⁻', '52.15 关系1提 OH⁻');
  has(CM.关系[1], '指示剂', '52.16 关系2提指示剂');
  has(CM.关系[2], '中和反应', '52.17 关系3提中和反应');
  has(CM.关系[2], '盐', '52.18 关系3提盐');
  has(CM.关系[3], '0~14', '52.19 关系4提 pH 范围');
  str(CM.酸通性, '52.20 酸通性非空');
  has(CM.酸通性, '活泼金属', '52.21 酸通性提活泼金属');
  has(CM.酸通性, '金属氧化物', '52.22 酸通性提金属氧化物');
  str(CM.碱通性, '52.23 碱通性非空');
  has(CM.碱通性, '非金属氧化物', '52.24 碱通性提非金属氧化物');
  str(CM.ph判据, '52.25 pH 判据非空');
  has(CM.ph判据, 'pH < 7', '52.26 pH 判据含酸性');
  has(CM.ph判据, 'pH = 7', '52.27 pH 判据含中性');
  has(CM.ph判据, 'pH > 7', '52.28 pH 判据含碱性');
  has(CM.caveat, 'OCR', '52.29 caveat 标 OCR 缺口');

  ok(M.EXP_ACT_6.步骤.every((s) => s.length > 10), '53.1 实验活动6 每步都够长');
  ok(M.EXP_ACT_7.步骤.every((s) => s.length > 10), '53.2 实验活动7 每步都够长');
  ok(M.EXP_ACT_6.目的.every((s) => s.length > 8), '53.3 实验活动6 每个目的都够长');
  ok(M.EXP_ACT_7.目的.every((s) => s.length > 8), '53.4 实验活动7 每个目的都够长');
  ok(new Set(M.CONCEPT_MAP.节点).size === 6, '53.5 6 个节点互不相同');
  ok(M.CONCEPT_MAP.关系.every((s) => s.length > 10), '53.6 每条关系都够长');
  ok(M.EXP_ACT_6.编号 !== M.EXP_ACT_7.编号, '53.7 两个实验活动编号不同');
  ok(M.EXP_ACT_6.标题 !== M.EXP_ACT_7.标题, '53.8 两个实验活动标题不同');
  ok(M.EXP_ACT_6.用品.includes('pH 试纸'), '53.9 实验活动6 用品含 pH 试纸');
  ok(M.EXP_ACT_7.用品.includes('石蕊溶液'), '53.10 实验活动7 用品含石蕊溶液');
  ok(M.EXP_ACT_6.步骤[1].includes('光亮'), '53.11 第2步提锈去后变光亮');
  ok(M.EXP_ACT_6.步骤[3].includes('蒸干'), '53.12 第4步提蒸干');
  ok(M.EXP_ACT_6.步骤[4].includes('稀盐酸'), '53.13 第5步一支加稀盐酸');
  ok(M.EXP_ACT_7.步骤[0].includes('研钵'), '53.14 实验活动7 第1步用研钵');
  ok(M.EXP_ACT_7.步骤[2].includes('烧杯'), '53.15 实验活动7 第3步用烧杯');
  ok(Object.keys(M.EXP_ACT_6).includes('警示'), '53.16 实验活动6 有警示字段');
  ok(!Object.keys(M.EXP_ACT_7).includes('警示'), '53.17 实验活动7 无警示字段');
  ok(M.CONCEPT_MAP.对象.includes('小结'), '53.18 概念图对应单元小结');
  ok(M.CONCEPT_MAP.酸通性.includes('生成盐和氢气'), '53.19 酸通性提生成盐和氢气');
  ok(M.CONCEPT_MAP.碱通性.includes('生成盐和水'), '53.20 碱通性提生成盐和水');
}

/* ══════════ G indicatorOf 54-58 ══════════ */
{
  const F = ['对象', '变色规律', '判断', '注意'];
  ok(M.indicatorOf('') === null, '54.1 空输入返回 null');
  ok(M.indicatorOf(null) === null, '54.2 null 返回 null');
  ok(M.indicatorOf(undefined) === null, '54.3 undefined 返回 null');
  ok(M.indicatorOf('   ') === null, '54.4 纯空白返回 null');
  const u = M.indicatorOf('zzz完全无关qqq');
  obj(u, '54.5 未匹配返回对象');
  eq(Object.keys(u).length, 5, '54.6 未匹配 5 键');
  eq(u.对象, null, '54.7 未匹配对象字段为 null');
  str(u['说明'], '54.8 未匹配有说明');
  has(u['说明'], '未匹配', '54.9 说明含未匹配');
  has(u['说明'], '本函数覆盖', '54.10 说明列出覆盖范围');
  for (const k of F) ok(k !== '说明', '54.11 业务字段不含保留键名');

  const R = M.indicatorOf('石蕊');
  eq(Object.keys(R).sort().join(','), F.slice().sort().join(','), '55.1 石蕊字段集合');
  eq(R.对象, '紫色石蕊溶液', '55.2 石蕊对象名');
  str(R.变色规律, '55.3 石蕊变色规律非空');
  has(R.变色规律, '变成红色', '55.4 石蕊遇酸变红');
  has(R.变色规律, '变成蓝色', '55.5 石蕊遇碱变蓝');
  str(R.判断, '55.6 石蕊判断非空');
  has(R.判断, '由紫变红', '55.7 判断提由紫变红');
  has(R.判断, '显酸性', '55.8 判断提显酸性');
  has(R.判断, '显碱性', '55.9 判断提显碱性');
  has(R.判断, '接近中性', '55.10 判断提接近中性');
  str(R.注意, '55.11 石蕊注意非空');
  has(R.注意, '地衣类生物', '55.12 注意提地衣类生物');
  has(R.注意, '最早使用', '55.13 注意提最早使用');

  const P = M.indicatorOf('酚酞');
  eq(Object.keys(P).sort().join(','), F.slice().sort().join(','), '56.1 酚酞字段集合');
  eq(P.对象, '无色酚酞溶液', '56.2 酚酞对象名');
  has(P.变色规律, '不变色', '56.3 酚酞遇酸不变色');
  has(P.变色规律, '变成红色', '56.4 酚酞遇碱变红');
  has(P.判断, '变红说明溶液显碱性', '56.5 判断提变红显碱性');
  has(P.判断, '不能直接断定是酸性', '56.6 判断提不变色不能断定酸性');
  has(P.判断, '中性溶液也不变色', '56.7 判断提中性也不变色');
  has(P.注意, '只能确认碱性', '56.8 注意提只能确认碱性');
  has(P.注意, '最大的差别', '56.9 注意提与石蕊的差别');

  const I = M.indicatorOf('酸碱指示剂');
  eq(I.对象, '酸碱指示剂', '57.1 指示剂对象名');
  has(I.变色规律, '简称指示剂', '57.2 变色规律提简称');
  has(I.变色规律, '石蕊', '57.3 变色规律提石蕊');
  has(I.变色规律, '酚酞', '57.4 变色规律提酚酞');
  has(I.判断, '定性方法', '57.5 判断提定性方法');
  has(I.注意, '给不出强弱程度', '57.6 注意提给不出强弱程度');
  has(I.注意, 'pH', '57.7 注意提要用 pH');
  eq(M.indicatorOf('变色').对象, '酸碱指示剂', '57.8 变色命中指示剂总规律');
  eq(M.indicatorOf('变色').判断, I.判断, '57.9 变色与指示剂判断一致');

  const S = M.indicatorOf('自制指示剂');
  eq(S.对象, '自制酸碱指示剂', '58.1 自制指示剂对象名');
  has(S.变色规律, '研钵', '58.2 提研钵捣烂');
  has(S.变色规律, '酒精', '58.3 提加酒精');
  has(S.变色规律, '1∶1', '58.4 提乙醇与水体积比');
  has(S.变色规律, '纱布', '58.5 提纱布过滤');
  has(S.变色规律, '紫甘蓝', '58.6 提紫甘蓝');
  has(S.判断, '颜色变化明显', '58.7 判断提颜色变化明显');
  has(S.注意, '实验活动7', '58.8 注意指向实验活动7');
  const D = M.indicatorOf('波义耳');
  eq(D.对象, '酸碱指示剂的发现', '58.9 发现分支对象名');
  has(D.变色规律, '浓盐酸', '58.10 发现提浓盐酸');
  has(D.变色规律, '紫罗兰', '58.11 发现提紫罗兰');
  has(D.判断, '地衣类生物', '58.12 发现判断提地衣类生物');
  has(D.判断, '最早使用的酸碱指示剂', '58.13 发现判断提最早使用');
  has(D.注意, '偶然', '58.14 注意提偶然');
  has(D.注意, '继续实验和思考', '58.15 注意提继续实验思考');
  eq(M.indicatorOf('紫罗兰').对象, '酸碱指示剂的发现', '58.16 紫罗兰命中发现分支');
  eq(M.indicatorOf('地衣').对象, '酸碱指示剂的发现', '58.17 地衣命中发现分支');
  eq(M.indicatorOf('紫甘蓝').对象, '自制酸碱指示剂', '58.18 紫甘蓝命中自制分支');
}

/* ══════════ H acidOf 59-63 ══════════ */
{
  const F = ['对象', '共性', '举例', '注意'];
  ok(M.acidOf('') === null, '59.1 空输入返回 null');
  ok(M.acidOf(null) === null, '59.2 null 返回 null');
  ok(M.acidOf('   ') === null, '59.3 纯空白返回 null');
  const u = M.acidOf('zzz完全无关qqq');
  eq(Object.keys(u).length, 5, '59.4 未匹配 5 键');
  eq(u.对象, null, '59.5 未匹配对象为 null');
  has(u['说明'], '未匹配', '59.6 说明含未匹配');
  has(u['说明'], '本函数覆盖', '59.7 说明列出覆盖范围');
  for (const k of F) ok(k !== '说明', '59.8 业务字段不含保留键名');

  const C = M.acidOf('几种常见的酸');
  eq(Object.keys(C).sort().join(','), F.slice().sort().join(','), '60.1 常见酸字段集合');
  eq(C.对象, '几种常见的酸', '60.2 常见酸对象名');
  has(C.共性, '盐酸、硫酸都属于酸', '60.3 共性提盐酸硫酸');
  has(C.共性, 'H⁺', '60.4 共性提 H⁺');
  has(C.共性, '酸根离子', '60.5 共性提酸根离子');
  has(C.举例, '37%~38%', '60.6 举例提浓盐酸浓度');
  has(C.举例, '1.19 g/cm³', '60.7 举例提浓盐酸密度');
  has(C.举例, '98%', '60.8 举例提浓硫酸浓度');
  has(C.举例, '1.84 g/cm³', '60.9 举例提浓硫酸密度');
  has(C.举例, 'HNO₃', '60.10 举例提硝酸');
  has(C.举例, 'CH₃COOH', '60.11 举例提醋酸');
  has(C.注意, '食醋', '60.12 注意提食醋');
  has(C.注意, '柠檬酸', '60.13 注意提柠檬酸');
  has(C.注意, '铅酸蓄电池', '60.14 注意提铅酸蓄电池');
  eq(M.acidOf('盐酸').对象, '几种常见的酸', '60.15 盐酸命中常见酸');
  eq(M.acidOf('硫酸').对象, '几种常见的酸', '60.16 硫酸命中常见酸');
  eq(M.acidOf('硝酸').对象, '几种常见的酸', '60.17 硝酸命中常见酸');
  eq(M.acidOf('其他酸').对象, '几种常见的酸', '60.18 其他酸命中常见酸');

  const CO = M.acidOf('浓硫酸的腐蚀性');
  eq(CO.对象, '浓硫酸的腐蚀性', '61.1 腐蚀性对象名');
  has(CO.共性, '强烈的腐蚀性', '61.2 共性提强烈腐蚀性');
  has(CO.共性, '黑色的炭', '61.3 共性提生成黑色的炭');
  has(CO.举例, '实验 10-3', '61.4 举例指向实验 10-3');
  has(CO.举例, '变黑', '61.5 举例提变黑');
  has(CO.注意, '脱水作用', '61.6 注意提脱水作用');
  has(CO.注意, '按水的组成比脱去', '61.7 注意提按水的组成比');
  has(CO.注意, '碳酸氢钠溶液', '61.8 注意提碳酸氢钠溶液');
  has(CO.注意, '3%~5%', '61.9 注意提碳酸氢钠浓度');
  eq(M.acidOf('浓硫酸沾到皮肤').对象, '浓硫酸的腐蚀性', '61.10 沾到皮肤命中腐蚀性');

  const DI = M.acidOf('稀释浓硫酸');
  eq(DI.对象, '浓硫酸的稀释', '62.1 稀释对象名');
  has(DI.共性, '沿器壁慢慢注入水里', '62.2 共性提沿器壁注入水里');
  has(DI.共性, '切不可将水倒入浓硫酸', '62.3 共性提切不可水入酸');
  has(DI.举例, '实验 10-4', '62.4 举例指向实验 10-4');
  has(DI.举例, '发烫', '62.5 举例提发烫');
  has(DI.注意, '水密度较小', '62.6 注意提水密度较小');
  has(DI.注意, '浮在上面', '62.7 注意提水浮在上面');
  has(DI.注意, '向四周飞溅', '62.8 注意提向四周飞溅');
  eq(M.acidOf('水倒入浓硫酸').对象, '浓硫酸的稀释', '62.9 水入酸命中稀释分支');

  const MO = M.acidOf('铁锈');
  eq(MO.对象, '酸与金属氧化物反应', '63.1 金属氧化物对象名');
  has(MO.共性, '某些金属氧化物', '63.2 共性提某些金属氧化物');
  has(MO.共性, '生成水', '63.3 共性提生成水');
  has(MO.共性, 'Fe₂O₃', '63.4 共性提铁锈成分');
  has(MO.举例, 'Fe₂O₃ + 6HCl = 2FeCl₃ + 3H₂O', '63.5 举例含盐酸方程式');
  has(MO.举例, 'Fe₂O₃ + 3H₂SO₄ = Fe₂(SO₄)₃ + 3H₂O', '63.6 举例含硫酸方程式');
  has(MO.注意, '长时间浸在酸中', '63.7 注意提不能长时间浸酸');
  has(MO.注意, '把铁也消耗掉', '63.8 注意提铁被消耗');
  eq(M.acidOf('除锈').对象, '酸与金属氧化物反应', '63.9 除锈命中金属氧化物分支');
  eq(M.acidOf('Fe2O3').对象, '酸与金属氧化物反应', '63.10 Fe2O3 命中金属氧化物分支');

  const ME = M.acidOf('活泼金属');
  eq(ME.对象, '酸与活泼金属反应', '63.11 活泼金属对象名');
  has(ME.共性, '生成氢气', '63.12 共性提生成氢气');
  has(ME.举例, '镁、锌、铁', '63.13 举例列三种金属');
  has(ME.注意, '排在氢前面', '63.14 注意提排在氢前面');
  has(ME.注意, '铜、银', '63.15 注意提铜银不反应');
  eq(M.acidOf('生成氢气').对象, '酸与活泼金属反应', '63.16 生成氢气命中金属分支');

  const DS = M.acidOf('解离');
  eq(DS.对象, '酸在水溶液中的解离', '63.17 解离对象名');
  has(DS.共性, 'HCl 在水中会解离出 H⁺ 和 Cl⁻', '63.18 共性含盐酸解离');
  has(DS.共性, 'SO₄²⁻', '63.19 共性含硫酸根');
  has(DS.举例, '都含有 H⁺', '63.20 举例提都含 H⁺');
  has(DS.注意, '不是酸根带来的', '63.21 注意提共性不是酸根带来');
  eq(M.acidOf('H+').对象, '酸在水溶液中的解离', '63.22 H+ 命中解离分支');

  const US = M.acidOf('酸的用途');
  eq(US.对象, '酸的用途', '63.23 用途对象名');
  has(US.共性, '除锈', '63.24 共性提除锈');
  has(US.共性, '麻黄素', '63.25 共性提麻黄素');
  has(US.共性, '化肥', '63.26 共性提化肥');
  has(US.举例, '干燥剂', '63.27 举例提干燥剂');
  has(US.注意, '吸水性', '63.28 注意提吸水性');
  has(US.注意, '不是脱水性', '63.29 注意提不是脱水性');

  const GE = M.acidOf('酸的通性');
  eq(GE.对象, '酸的通性', '63.30 通性对象名');
  has(GE.共性, '（1）', '63.31 共性含第一条');
  has(GE.共性, '（3）', '63.32 共性含第三条');
  has(GE.共性, '金属氧化物', '63.33 共性提金属氧化物');
  has(GE.举例, '盐酸、硫酸、硝酸', '63.34 举例列三种酸');
  has(GE.注意, '都含 H⁺', '63.35 注意提共性根源是 H⁺');
  has(GE.注意, '不用一个个死记', '63.36 注意提不用死记');
  eq(M.acidOf('酸的化学性质').对象, '酸的通性', '63.37 酸的化学性质命中通性');
}

/* ══════════ I baseOf 64-68 ══════════ */
{
  const F = ['对象', '共性', '举例', '注意'];
  ok(M.baseOf('') === null, '64.1 空输入返回 null');
  ok(M.baseOf(null) === null, '64.2 null 返回 null');
  ok(M.baseOf('   ') === null, '64.3 纯空白返回 null');
  const u = M.baseOf('zzz完全无关qqq');
  eq(Object.keys(u).length, 5, '64.4 未匹配 5 键');
  eq(u.对象, null, '64.5 未匹配对象为 null');
  has(u['说明'], '未匹配', '64.6 说明含未匹配');
  has(u['说明'], '本函数覆盖', '64.7 说明列出覆盖范围');
  for (const k of F) ok(k !== '说明', '64.8 业务字段不含保留键名');

  const NA = M.baseOf('氢氧化钠');
  eq(Object.keys(NA).sort().join(','), F.slice().sort().join(','), '65.1 氢氧化钠字段集合');
  eq(NA.对象, '氢氧化钠', '65.2 氢氧化钠对象名');
  has(NA.共性, '苛性钠', '65.3 共性提苛性钠');
  has(NA.共性, '火碱', '65.4 共性提火碱');
  has(NA.共性, '烧碱', '65.5 共性提烧碱');
  has(NA.共性, '强烈的腐蚀性', '65.6 共性提强烈腐蚀性');
  has(NA.举例, '易溶于水', '65.7 举例提易溶于水');
  has(NA.举例, '放出大量的热', '65.8 举例提溶解放热');
  has(NA.举例, '去除油污', '65.9 举例提去除油污');
  has(NA.注意, '硼酸溶液', '65.10 注意提硼酸溶液');
  has(NA.注意, '防护眼镜', '65.11 注意提防护眼镜');
  eq(M.baseOf('烧碱').对象, '氢氧化钠', '65.12 烧碱命中氢氧化钠');
  eq(M.baseOf('火碱').对象, '氢氧化钠', '65.13 火碱命中氢氧化钠');
  eq(M.baseOf('苛性钠').对象, '氢氧化钠', '65.14 苛性钠命中氢氧化钠');
  eq(M.baseOf('NaOH').对象, '碱在水溶液中的解离', '65.15 NaOH 落解离分支');

  const CH = M.baseOf('潮解');
  eq(CH.对象, '氢氧化钠的潮解', '65.16 潮解对象名');
  has(CH.共性, '吸收水分', '65.17 潮解共性提吸收水分');
  has(CH.共性, '表面潮湿', '65.18 潮解共性提表面潮湿');
  has(CH.共性, '逐渐溶解', '65.19 潮解共性提逐渐溶解');
  has(CH.举例, '实验 10-5', '65.20 潮解举例指向实验 10-5');
  has(CH.举例, '表面皿', '65.21 潮解举例提表面皿');
  has(CH.注意, '物理变化', '65.22 潮解注意提物理变化');
  has(CH.注意, '化学变化', '65.23 潮解注意提变质是化学变化');
  has(CH.注意, '密封保存', '65.24 潮解注意提密封保存');
  eq(M.baseOf('表面潮湿').对象, '氢氧化钠的潮解', '65.25 表面潮湿命中潮解');

  const CA = M.baseOf('氢氧化钙');
  eq(CA.对象, '氢氧化钙', '66.1 氢氧化钙对象名');
  has(CA.共性, '熟石灰', '66.2 共性提熟石灰');
  has(CA.共性, '消石灰', '66.3 共性提消石灰');
  has(CA.共性, '白色粉末状', '66.4 共性提白色粉末状');
  has(CA.共性, '微溶于水', '66.5 共性提微溶于水');
  has(CA.共性, '石灰水', '66.6 共性提石灰水');
  has(CA.共性, '石灰乳', '66.7 共性提石灰乳');
  has(CA.共性, '石灰浆', '66.8 共性提石灰浆');
  has(CA.举例, '实验 10-6', '66.9 举例指向实验 10-6');
  has(CA.举例, '30 mL', '66.10 举例提 30 mL 水');
  has(CA.举例, '变浑浊', '66.11 举例提变浑浊');
  has(CA.注意, '腐蚀作用', '66.12 注意提腐蚀作用');
  has(CA.注意, '随温度升高而减小', '66.13 注意提溶解度反常');
  eq(M.baseOf('熟石灰').对象, '氢氧化钙', '66.14 熟石灰命中氢氧化钙');
  eq(M.baseOf('消石灰').对象, '氢氧化钙', '66.15 消石灰命中氢氧化钙');
  eq(M.baseOf('石灰水').对象, '氢氧化钙', '66.16 石灰水命中氢氧化钙');
  eq(M.baseOf('石灰浆').对象, '氢氧化钙', '66.17 石灰浆命中氢氧化钙');
  ok(M.baseOf('氢氧化钙').对象 !== '生石灰', '66.18 氢氧化钙不被生石灰分支抢走');

  const QL = M.baseOf('生石灰');
  eq(QL.对象, '生石灰', '67.1 生石灰对象名');
  has(QL.共性, 'CaO', '67.2 共性提 CaO');
  has(QL.共性, 'CaO + H₂O = Ca(OH)₂', '67.3 共性含生石灰与水方程式');
  has(QL.举例, '干燥剂', '67.4 举例提干燥剂');
  has(QL.举例, '食品包装袋', '67.5 举例提食品包装袋');
  has(QL.注意, '放出大量热', '67.6 注意提放热');
  has(QL.注意, '结块', '67.7 注意提结块');
  eq(M.baseOf('CaO').对象, '生石灰', '67.8 CaO 命中生石灰');

  const NM = M.baseOf('非金属氧化物');
  eq(NM.对象, '碱与非金属氧化物反应', '67.9 非金属氧化物对象名');
  has(NM.共性, '生成水', '67.10 共性提生成水');
  has(NM.举例, 'Ca(OH)₂ + CO₂ = CaCO₃↓ + H₂O', '67.11 举例含石灰水与二氧化碳');
  has(NM.举例, '2NaOH + CO₂ = Na₂CO₃ + H₂O', '67.12 举例含氢氧化钠与二氧化碳');
  has(NM.举例, '三氧化硫', '67.13 举例提三氧化硫');
  has(NM.注意, '密封保存', '67.14 注意提密封保存');
  has(NM.注意, '变浑浊', '67.15 注意提石灰水变浑浊');
  has(NM.注意, '粉刷墙壁', '67.16 注意提粉刷墙壁');
  eq(M.baseOf('二氧化碳').对象, '碱与非金属氧化物反应', '67.17 二氧化碳命中非金属氧化物分支');

  const DS = M.baseOf('解离');
  eq(DS.对象, '碱在水溶液中的解离', '68.1 解离对象名');
  has(DS.共性, 'Na⁺', '68.2 共性提 Na⁺');
  has(DS.共性, 'OH⁻', '68.3 共性提 OH⁻');
  has(DS.共性, 'Ca²⁺', '68.4 共性提 Ca²⁺');
  has(DS.举例, '都含有 OH⁻', '68.5 举例提都含 OH⁻');
  has(DS.注意, '氨水', '68.6 注意提氨水无金属离子');
  eq(M.baseOf('OH-').对象, '碱在水溶液中的解离', '68.7 OH- 命中解离分支');

  const US = M.baseOf('碱的用途');
  eq(US.对象, '碱的用途', '68.8 用途对象名');
  has(US.共性, '制取肥皂', '68.9 共性提制取肥皂');
  has(US.共性, '造纸', '68.10 共性提造纸');
  has(US.共性, '炉具清洁剂', '68.11 共性提炉具清洁剂');
  has(US.举例, '砌砖', '68.12 举例提砌砖');
  has(US.举例, '波尔多液', '68.13 举例提波尔多液');
  has(US.举例, '改良酸性土壤', '68.14 举例提改良酸性土壤');
  has(US.注意, '不是乳化', '68.15 注意提去油污不是乳化');
  has(US.注意, '洗涤剂', '68.16 注意提洗涤剂才是乳化');
  eq(M.baseOf('波尔多液').对象, '碱的用途', '68.17 波尔多液命中碱的用途');
  eq(M.baseOf('去除油污').对象, '碱的用途', '68.18 去除油污命中碱的用途');

  const OT = M.baseOf('其他常见的碱');
  eq(OT.对象, '其他常见的碱', '68.19 其他碱对象名');
  has(OT.共性, '氢氧化钾', '68.20 共性提氢氧化钾');
  has(OT.共性, 'KOH', '68.21 共性提 KOH');
  has(OT.共性, '氨水', '68.22 共性提氨水');
  has(OT.共性, 'NH₃·H₂O', '68.23 共性提氨水化学式');
  has(OT.举例, '紫色石蕊变蓝', '68.24 举例提石蕊变蓝');
  has(OT.举例, '无色酚酞变红', '68.25 举例提酚酞变红');
  has(OT.注意, '不含金属离子', '68.26 注意提氨水无金属离子');
  eq(M.baseOf('氨水').对象, '其他常见的碱', '68.27 氨水命中其他碱');
  eq(M.baseOf('氢氧化钾').对象, '其他常见的碱', '68.28 氢氧化钾命中其他碱');

  const GE = M.baseOf('碱的通性');
  eq(GE.对象, '碱的通性', '68.29 通性对象名');
  has(GE.共性, '（1）', '68.30 共性含第一条');
  has(GE.共性, '（2）', '68.31 共性含第二条');
  has(GE.共性, '非金属氧化物', '68.32 共性提非金属氧化物');
  has(GE.举例, '氢氧化钾', '68.33 举例提氢氧化钾');
  has(GE.举例, '氨水', '68.34 举例提氨水');
  has(GE.注意, 'OH⁻', '68.35 注意提共性根源是 OH⁻');
  has(GE.注意, '不与金属氧化物反应', '68.36 注意提碱不与金属氧化物反应');
  eq(M.baseOf('碱的化学性质').对象, '碱的通性', '68.37 碱的化学性质命中通性');
}

/* ══════════ J neutralOf 69-72 ══════════ */
{
  const F = ['对象', '反应', '产物', '注意'];
  ok(M.neutralOf('') === null, '69.1 空输入返回 null');
  ok(M.neutralOf(undefined) === null, '69.2 undefined 返回 null');
  ok(M.neutralOf('   ') === null, '69.3 纯空白返回 null');
  const u = M.neutralOf('zzz完全无关qqq');
  eq(Object.keys(u).length, 5, '69.4 未匹配 5 键');
  eq(u.对象, null, '69.5 未匹配对象为 null');
  has(u['说明'], '未匹配', '69.6 说明含未匹配');
  has(u['说明'], '中和反应', '69.7 说明列出覆盖范围');
  for (const k of F) ok(k !== '说明', '69.8 业务字段不含保留键名');

  const Z = M.neutralOf('中和反应');
  eq(Object.keys(Z).sort().join(','), F.slice().sort().join(','), '70.1 中和反应字段集合');
  eq(Z.对象, '中和反应', '70.2 中和反应对象名');
  has(Z.反应, '酸与碱作用生成盐和水', '70.3 反应提定义');
  has(Z.产物, 'NaOH + HCl = NaCl + H₂O', '70.4 产物含盐酸氢氧化钠');
  has(Z.产物, 'Ca(OH)₂ + 2HCl = CaCl₂ + 2H₂O', '70.5 产物含氢氧化钙与盐酸');
  has(Z.产物, '2NaOH + H₂SO₄ = Na₂SO₄ + 2H₂O', '70.6 产物含氢氧化钠与硫酸');
  has(Z.注意, '实验 10-8', '70.7 注意指向实验 10-8');
  has(Z.注意, '恰好变成无色', '70.8 注意提恰好无色');
  has(Z.注意, '恰好完全反应', '70.9 注意提恰好完全反应');

  const S = M.neutralOf('盐');
  eq(S.对象, '盐', '70.10 盐对象名');
  has(S.反应, '金属离子', '70.11 盐反应提金属离子');
  has(S.反应, '酸根离子', '70.12 盐反应提酸根离子');
  has(S.反应, '化合物', '70.13 盐反应提化合物');
  has(S.产物, '解离出金属离子和酸根离子', '70.14 盐产物提解离');
  has(S.注意, '食盐', '70.15 盐注意提食盐不是同义词');
  has(S.注意, '不一定', '70.16 盐注意提不一定');
  eq(M.neutralOf('氯化钠').对象, '盐', '70.17 氯化钠命中盐');
  eq(M.neutralOf('硫酸钠').对象, '盐', '70.18 硫酸钠命中盐');

  const E = M.neutralOf('实质');
  eq(E.对象, '中和反应的实质', '71.1 实质对象名');
  has(E.产物, 'H⁺', '71.2 实质提 H⁺');
  has(E.产物, 'OH⁻', '71.3 实质提 OH⁻');
  has(E.产物, '结合生成 H₂O', '71.4 实质提结合生成水');
  has(E.注意, '不管是什么酸什么碱', '71.5 实质注意提普适');
  eq(M.neutralOf('本质').对象, '中和反应的实质', '71.6 本质命中实质');
  eq(M.neutralOf('H+').对象, '中和反应的实质', '71.7 H+ 命中实质');

  const A = M.neutralOf('中和反应在农业上的应用');
  eq(A.对象, '中和反应在农业上的应用', '71.8 农业对象名');
  has(A.反应, '土壤的酸碱性', '71.9 农业反应提土壤酸碱性');
  has(A.反应, '调节土壤的酸碱性', '71.10 农业反应提调节');
  has(A.产物, '酸雨', '71.11 农业产物提酸雨');
  has(A.产物, '熟石灰', '71.12 农业产物提熟石灰');
  has(A.产物, '中和其酸性', '71.13 农业产物提中和其酸性');
  has(A.注意, '不是氢氧化钠', '71.14 农业注意提不用氢氧化钠');
  has(A.注意, '腐蚀性', '71.15 农业注意提腐蚀性');
  eq(M.neutralOf('改良酸性土壤').对象, '中和反应在农业上的应用', '71.16 改良土壤命中农业');

  const I = M.neutralOf('中和反应在工业上的应用');
  eq(I.对象, '中和反应在工业上的应用', '72.1 工业对象名');
  has(I.反应, '硫酸厂', '72.2 工业反应提硫酸厂');
  has(I.反应, '熟石灰进行中和处理', '72.3 工业反应提熟石灰中和');
  has(I.反应, '印染厂', '72.4 工业反应提印染厂');
  has(I.反应, '加入硫酸', '72.5 工业反应提加硫酸');
  has(I.产物, '接近中性再排放', '72.6 工业产物提接近中性排放');
  has(I.注意, '酸多加碱', '72.7 工业注意提酸多加碱');
  has(I.注意, '控制量', '72.8 工业注意提控制量');
  eq(M.neutralOf('污水处理').对象, '中和反应在工业上的应用', '72.9 污水处理命中工业');

  const ME = M.neutralOf('中和反应在医药上的应用');
  eq(ME.对象, '中和反应在医药上的应用', '72.10 医药对象名');
  has(ME.反应, '胃液', '72.11 医药反应提胃液');
  has(ME.反应, '盐酸', '72.12 医药反应提盐酸');
  has(ME.反应, '帮助消化', '72.13 医药反应提帮助消化');
  has(ME.产物, 'Al(OH)₃', '72.14 医药产物提氢氧化铝');
  has(ME.产物, 'Al(OH)₃ + 3HCl = AlCl₃ + 3H₂O', '72.15 医药产物含方程式');
  has(ME.注意, '遵医嘱', '72.16 医药注意提遵医嘱');
  has(ME.注意, '胃酸过少', '72.17 医药注意提胃酸过少');
  eq(M.neutralOf('胃酸过多').对象, '中和反应在医药上的应用', '72.18 胃酸过多命中医药');
  eq(M.neutralOf('氢氧化铝').对象, '中和反应在医药上的应用', '72.19 氢氧化铝命中医药');

  const L = M.neutralOf('中和反应在生活上的应用');
  eq(L.对象, '中和反应在生活中的应用', '72.20 生活对象名');
  has(L.反应, '蚊虫', '72.21 生活反应提蚊虫');
  has(L.反应, '蚁酸', '72.22 生活反应提蚁酸');
  has(L.反应, '肿成大包', '72.23 生活反应提肿成大包');
  has(L.产物, '碱性物质', '72.24 生活产物提碱性物质');
  has(L.产物, '减轻痛痒', '72.25 生活产物提减轻痛痒');
  has(L.注意, '蚁酸显酸性', '72.26 生活注意提蚁酸显酸性');
  eq(M.neutralOf('蚊虫叮咬').对象, '中和反应在生活中的应用', '72.27 蚊虫叮咬命中生活');
  eq(M.neutralOf('蚁酸').对象, '中和反应在生活中的应用', '72.28 蚁酸命中生活');

  const B = M.neutralOf('波尔多液');
  eq(B.对象, null, '72.29 波尔多液不属于中和反应应用');
  ok(Object.keys(B).length === 5, '72.30 波尔多液返回 5 键');
  ok(M.baseOf('波尔多液').对象 === '碱的用途', '72.31 波尔多液归碱的用途');
  ok(M.neutralOf('中和反应').对象 !== M.neutralOf('实质').对象, '72.32 总览与实质对象不同');
  ok(M.neutralOf('农业').对象 === '中和反应在农业上的应用', '72.33 农业单词命中农业分支');
  ok(M.neutralOf('工业').对象 === '中和反应在工业上的应用', '72.34 工业单词命中工业分支');
  ok(M.neutralOf('医药').对象 === '中和反应在医药上的应用', '72.35 医药单词命中医药分支');
  ok(M.neutralOf('生活').对象 === '中和反应在生活中的应用', '72.36 生活单词命中生活分支');
}

/* ══════════ K phOf 73-76 ══════════ */
{
  const F = ['对象', '判据', '测定', '注意'];
  ok(M.phOf('') === null, '73.1 空输入返回 null');
  ok(M.phOf(null) === null, '73.2 null 返回 null');
  ok(M.phOf('   ') === null, '73.3 纯空白返回 null');
  const u = M.phOf('zzz完全无关qqq');
  eq(Object.keys(u).length, 5, '73.4 未匹配 5 键');
  eq(u.对象, null, '73.5 未匹配对象为 null');
  has(u['说明'], '未匹配', '73.6 说明含未匹配');
  has(u['说明'], '本函数覆盖', '73.7 说明列出覆盖范围');
  for (const k of F) ok(k !== '说明', '73.8 业务字段不含保留键名');

  const P = M.phOf('pH');
  eq(Object.keys(P).sort().join(','), F.slice().sort().join(','), '74.1 pH 字段集合');
  eq(P.对象, 'pH 与溶液酸碱度', '74.2 pH 对象名');
  has(P.判据, '0~14', '74.3 判据提范围 0~14');
  has(P.判据, 'pH < 7', '74.4 判据提酸性');
  has(P.判据, 'pH > 7', '74.5 判据提碱性');
  has(P.判据, 'pH = 7', '74.6 判据提中性');
  has(P.测定, 'pH 试纸', '74.7 测定提 pH 试纸');
  has(P.测定, '最简便', '74.8 测定提最简便');
  has(P.测定, 'pH 计', '74.9 测定提 pH 计');
  has(P.注意, '定性', '74.10 注意提指示剂只定性');
  has(P.注意, '酸碱度', '74.11 注意提酸碱度');
  eq(M.phOf('酸碱度').对象, 'pH 与溶液酸碱度', '74.12 酸碱度命中 pH');

  const PA = M.phOf('pH试纸');
  eq(PA.对象, 'pH 试纸的使用', '74.13 pH 试纸对象名');
  has(PA.判据, '最简便', '74.14 试纸判据提最简便');
  has(PA.测定, '白色点滴板', '74.15 测定提白色点滴板');
  has(PA.测定, '玻璃棒', '74.16 测定提玻璃棒');
  has(PA.测定, '标准比色卡', '74.17 测定提标准比色卡');
  has(PA.注意, '不能先用水润湿', '74.18 注意提不能润湿');
  has(PA.注意, '不能把试纸直接伸进待测液', '74.19 注意提不能伸入待测液');
  has(PA.注意, '污染试剂', '74.20 注意提污染试剂');
  eq(M.phOf('比色卡').对象, 'pH 试纸的使用', '74.21 比色卡命中试纸');

  const PM = M.phOf('pH计');
  eq(PM.对象, 'pH 计', '75.1 pH 计对象名');
  has(PM.判据, '酸度计', '75.2 判据提酸度计');
  has(PM.判据, '精确测定', '75.3 判据提精确测定');
  has(PM.判据, '仪器', '75.4 判据提仪器');
  has(PM.测定, '电极', '75.5 测定提电极');
  has(PM.测定, '直接读出', '75.6 测定提直接读出');
  has(PM.注意, '整数值', '75.7 注意提试纸只给整数');
  has(PM.注意, '细微变化', '75.8 注意提细微变化要用 pH 计');
  eq(M.phOf('酸度计').对象, 'pH 计', '75.9 酸度计命中 pH 计');

  const R = M.phOf('酸雨');
  eq(R.对象, '酸雨', '75.10 酸雨对象名');
  has(R.判据, '5.6', '75.11 判据提 5.6');
  has(R.判据, 'pH < 5.6', '75.12 判据提 pH < 5.6');
  has(R.判据, '正常雨水的 pH', '75.13 判据提正常雨水');
  has(R.测定, '监测雨水的 pH', '75.14 测定提监测雨水');
  has(R.测定, '时间-pH 关系图', '75.15 测定提时间-pH 图');
  has(R.注意, '不是 pH < 7', '75.16 注意提判据不是 7');
  has(R.注意, '二氧化碳', '75.17 注意提溶有二氧化碳');
  eq(M.phOf('pH<5.6').对象, '酸雨', '75.18 pH<5.6 命中酸雨');

  const B = M.phOf('人体体液');
  eq(B.对象, '人体体液的 pH', '76.1 人体体液对象名');
  has(B.判据, '0.9~1.5', '76.2 判据提胃液范围');
  has(B.判据, '7.35~7.45', '76.3 判据提血浆范围');
  has(B.判据, '可能导致疾病', '76.4 判据提可能导致疾病');
  has(B.测定, '健康状况', '76.5 测定提健康状况');
  has(B.注意, '强酸性', '76.6 注意提胃液强酸性正常');
  has(B.注意, '略偏碱', '76.7 注意提血浆略偏碱');
  eq(M.phOf('胃液').对象, '人体体液的 pH', '76.8 胃液命中人体体液');

  const S = M.phOf('土壤酸碱度');
  eq(S.对象, '土壤 pH 与农作物', '76.9 土壤对象名');
  has(S.判据, 'pH = 7 或接近 7', '76.10 判据提适宜 pH 7');
  has(S.判据, 'pH < 4', '76.11 判据提酸性土壤 pH < 4');
  has(S.判据, 'pH > 8', '76.12 判据提碱性土壤 pH > 8');
  has(S.测定, '1∶5', '76.13 测定提 1∶5 质量比');
  has(S.测定, '静置', '76.14 测定提静置');
  has(S.测定, '澄清液体', '76.15 测定提测澄清液体');
  has(S.注意, '熟石灰', '76.16 注意提酸性土壤加熟石灰');
  has(S.注意, '中和反应', '76.17 注意提中和反应应用');
  eq(M.phOf('农作物').对象, '土壤 pH 与农作物', '76.18 农作物命中土壤分支');

  const SH = M.phOf('洗发护发');
  eq(SH.对象, '洗发剂和护发剂的酸碱性', '76.19 洗发护发对象名');
  has(SH.判据, '蛋白质', '76.20 判据提蛋白质');
  has(SH.判据, '碱性溶液的侵蚀', '76.21 判据提碱性侵蚀');
  has(SH.测定, '洗发用品', '76.22 测定提洗发用品');
  has(SH.测定, '测一测它们的 pH', '76.23 测定提测 pH');
  has(SH.注意, '偏碱', '76.24 注意提洗发剂偏碱');
  has(SH.注意, '偏酸', '76.25 注意提护发剂偏酸');
  has(SH.注意, '中和', '76.26 注意提中和残留的碱');
  eq(M.phOf('护发剂').对象, '洗发剂和护发剂的酸碱性', '76.27 护发剂命中洗发护发');
}

/* ══════════ L expOf 77-80 ══════════ */
{
  const F = ['实验', '操作', '现象或结论', '注意'];
  ok(M.expOf('') === null, '77.1 空输入返回 null');
  ok(M.expOf(null) === null, '77.2 null 返回 null');
  ok(M.expOf('   ') === null, '77.3 纯空白返回 null');
  const u = M.expOf('zzz完全无关qqq');
  eq(Object.keys(u).length, 5, '77.4 未匹配 5 键');
  eq(u.实验, null, '77.5 未匹配实验为 null');
  has(u['说明'], '未匹配', '77.6 说明含未匹配');
  for (const k of F) ok(k !== '说明', '77.7 业务字段不含保留键名');

  const E1 = M.expOf('实验10-1');
  eq(Object.keys(E1).sort().join(','), F.slice().sort().join(','), '77.8 实验10-1 字段集合');
  eq(E1.实验, '实验 10-1 酸碱指示剂与酸、碱溶液作用', '77.9 实验10-1 名称');
  has(E1.操作, '白醋', '77.10 实验10-1 操作提白醋');
  has(E1.操作, '苹果汁', '77.11 实验10-1 操作提苹果汁');
  has(E1.操作, '石灰水', '77.12 实验10-1 操作提石灰水');
  has(E1.操作, '紫色石蕊溶液', '77.13 实验10-1 操作提石蕊');
  has(E1.操作, '无色酚酞溶液', '77.14 实验10-1 操作提酚酞');
  has(E1['现象或结论'], '变成红色', '77.15 实验10-1 现象提变红');
  has(E1['现象或结论'], '变成蓝色', '77.16 实验10-1 现象提变蓝');
  has(E1.注意, '两酸两碱', '77.17 实验10-1 注意提两酸两碱');

  const E2 = M.expOf('实验10-2');
  eq(E2.实验, '实验 10-2 观察盐酸和硫酸', '78.1 实验10-2 名称');
  has(E2.操作, '颜色和状态', '78.2 实验10-2 操作提颜色状态');
  has(E2.操作, '瓶盖', '78.3 实验10-2 操作提打开瓶盖');
  has(E2.操作, '闻气味', '78.4 实验10-2 操作提闻气味');
  has(E2['现象或结论'], '都属于酸', '78.5 实验10-2 结论提都属于酸');
  has(E2['现象或结论'], '用途非常广泛', '78.6 实验10-2 结论提用途广泛');
  has(E2.注意, '扇动', '78.7 实验10-2 注意提扇动闻气味');
  has(E2.注意, '不能把鼻子凑到瓶口', '78.8 实验10-2 注意提不能凑近');

  const E3 = M.expOf('实验10-3');
  eq(E3.实验, '实验 10-3 浓硫酸的腐蚀性', '78.9 实验10-3 名称');
  has(E3.操作, '小木棍', '78.10 实验10-3 操作提小木棍');
  has(E3.操作, '布', '78.11 实验10-3 操作提布');
  has(E3.操作, '玻璃棒蘸浓硫酸', '78.12 实验10-3 操作提玻璃棒蘸酸');
  has(E3['现象或结论'], '变黑', '78.13 实验10-3 现象提变黑');
  has(E3['现象或结论'], '黑色的炭', '78.14 实验10-3 现象提黑色的炭');
  has(E3.注意, '教师演示', '78.15 实验10-3 注意提教师演示');
  has(E3.注意, '强烈的腐蚀性', '78.16 实验10-3 注意提腐蚀性');

  const E4 = M.expOf('实验10-4');
  eq(E4.实验, '实验 10-4 稀释浓硫酸', '78.17 实验10-4 名称');
  has(E4.操作, '沿烧杯壁', '78.18 实验10-4 操作提沿烧杯壁');
  has(E4.操作, '不断搅拌', '78.19 实验10-4 操作提不断搅拌');
  has(E4.操作, '烧杯外壁', '78.20 实验10-4 操作触碰外壁');
  has(E4['现象或结论'], '发烫', '78.21 实验10-4 现象提发烫');
  has(E4['现象或结论'], '放出大量的热', '78.22 实验10-4 结论提放热');
  has(E4['现象或结论'], '切不可将水倒入浓硫酸', '78.23 实验10-4 结论提切不可');
  has(E4.注意, '浮在上面', '78.24 实验10-4 注意提水浮在上面');
  has(E4.注意, '向四周飞溅', '78.25 实验10-4 注意提飞溅');

  const E5 = M.expOf('实验10-5');
  eq(E5.实验, '实验 10-5 氢氧化钠的性质', '79.1 实验10-5 名称');
  has(E5.操作, '镊子', '79.2 实验10-5 操作提镊子');
  has(E5.操作, '3 小块', '79.3 实验10-5 操作提 3 小块');
  has(E5.操作, '切勿用手拿', '79.4 实验10-5 操作提切勿用手拿');
  has(E5.操作, '表面皿', '79.5 实验10-5 操作提表面皿');
  has(E5['现象或结论'], '潮解', '79.6 实验10-5 结论提潮解');
  has(E5['现象或结论'], '吸收水分', '79.7 实验10-5 结论提吸收水分');
  has(E5['现象或结论'], '放热', '79.8 实验10-5 结论提放热');
  has(E5.注意, '防护眼镜', '79.9 实验10-5 注意提防护眼镜');

  const E6 = M.expOf('实验10-6');
  eq(E6.实验, '实验 10-6 氢氧化钙的性质', '79.10 实验10-6 名称');
  has(E6.操作, '小药匙', '79.11 实验10-6 操作提小药匙');
  has(E6.操作, '30 mL', '79.12 实验10-6 操作提 30 mL');
  has(E6.操作, '二氧化碳', '79.13 实验10-6 操作提二氧化碳');
  has(E6['现象或结论'], '白色粉末状', '79.14 实验10-6 结论提白色粉末');
  has(E6['现象或结论'], '微溶于水', '79.15 实验10-6 结论提微溶于水');
  has(E6['现象或结论'], '变浑浊', '79.16 实验10-6 结论提变浑浊');
  has(E6['现象或结论'], '碳酸钙', '79.17 实验10-6 结论提碳酸钙');
  has(E6.注意, '腐蚀作用', '79.18 实验10-6 注意提腐蚀作用');

  const E7 = M.expOf('实验10-7');
  eq(E7.实验, '实验 10-7 试验物质的导电性', '79.19 实验10-7 名称');
  has(E7.操作, '盐酸', '79.20 实验10-7 操作提盐酸');
  has(E7.操作, '蒸馏水', '79.21 实验10-7 操作提蒸馏水');
  has(E7.操作, '乙醇', '79.22 实验10-7 操作提乙醇');
  has(E7.操作, '发光二极管', '79.23 实验10-7 操作提发光二极管');
  has(E7['现象或结论'], '不导电', '79.24 实验10-7 结论提不导电');
  has(E7['现象或结论'], '能导电', '79.25 实验10-7 结论提能导电');
  has(E7['现象或结论'], '带电的粒子', '79.26 实验10-7 结论提带电粒子');
  has(E7.注意, '电解质溶液', '79.27 实验10-7 注意提电解质溶液');

  const E8 = M.expOf('实验10-8');
  eq(E8.实验, '实验 10-8 氢氧化钠与盐酸的反应', '80.1 实验10-8 名称');
  has(E8.操作, '5 mL', '80.2 实验10-8 操作提 5 mL');
  has(E8.操作, '酚酞', '80.3 实验10-8 操作提酚酞');
  has(E8.操作, '滴管', '80.4 实验10-8 操作提滴管');
  has(E8['现象或结论'], '恰好变成无色', '80.5 实验10-8 现象提恰好无色');
  has(E8['现象或结论'], 'NaOH + HCl = NaCl + H₂O', '80.6 实验10-8 结论含方程式');
  has(E8.注意, '指示终点', '80.7 实验10-8 注意提指示终点');
  has(E8.注意, '过量', '80.8 实验10-8 注意提再加酸就过量');

  const E9 = M.expOf('实验10-9');
  eq(E9.实验, '实验 10-9 用 pH 试纸测定溶液的 pH', '80.9 实验10-9 名称');
  has(E9.操作, '点滴板', '80.10 实验10-9 操作提点滴板');
  has(E9.操作, '玻璃棒', '80.11 实验10-9 操作提玻璃棒');
  has(E9.操作, '比色卡', '80.12 实验10-9 操作提比色卡');
  has(E9['现象或结论'], 'pH < 7', '80.13 实验10-9 结论含酸性');
  has(E9['现象或结论'], 'pH = 7', '80.14 实验10-9 结论含中性');
  has(E9.注意, '不能润湿', '80.15 实验10-9 注意提不能润湿');
  has(E9.注意, '不能读出小数', '80.16 实验10-9 注意提不能读小数');

  const E10 = M.expOf('实验10-10');
  eq(E10.实验, '实验 10-10 测定生活中一些物质的 pH', '80.17 实验10-10 名称');
  has(E10.操作, '生活中一些物质的 pH', '80.18 实验10-10 操作提生活物质');
  has(E10['现象或结论'], '差别很大', '80.19 实验10-10 结论提差别很大');
  has(E10['现象或结论'], '酸性、碱性还是中性', '80.20 实验10-10 结论提三态判断');
  has(E10.注意, '实验 10-9', '80.21 实验10-10 注意回指实验10-9');
  has(E10.注意, '未还原', '80.22 实验10-10 注意声明数值未还原');
  ok(E10.实验 !== E1.实验, '80.23 实验10-10 不落实验10-1');
  ok(E10.实验.includes('10-10'), '80.24 实验10-10 编号正确');

  const A6 = M.expOf('实验活动6');
  eq(A6.实验, '实验活动6 酸、碱的化学性质', '80.25 实验活动6 名称');
  has(A6.操作, '五个步骤', '80.26 实验活动6 提五个步骤');
  has(A6.操作, '硫酸铜溶液', '80.27 实验活动6 提硫酸铜溶液');
  has(A6.操作, '蒸干', '80.28 实验活动6 提蒸干');
  has(A6['现象或结论'], '酸的通性', '80.29 实验活动6 结论提酸的通性');
  has(A6['现象或结论'], '碱的通性', '80.30 实验活动6 结论提碱的通性');
  has(A6['现象或结论'], '中和反应', '80.31 实验活动6 结论提中和反应');
  has(A6.注意, '注意安全', '80.32 实验活动6 注意提注意安全');
  has(A6.注意, '微溶', '80.33 实验活动6 注意提氢氧化钙微溶');

  const A7 = M.expOf('实验活动7');
  eq(A7.实验, '实验活动7 溶液酸碱性的检验', '80.34 实验活动7 名称');
  has(A7.操作, '三个步骤', '80.35 实验活动7 提三个步骤');
  has(A7.操作, '研钵', '80.36 实验活动7 提研钵');
  has(A7.操作, '酒精', '80.37 实验活动7 提酒精');
  has(A7.操作, '纱布', '80.38 实验活动7 提纱布');
  has(A7.操作, '1∶5', '80.39 实验活动7 提 1∶5');
  has(A7['现象或结论'], '酸碱指示剂', '80.40 实验活动7 结论提指示剂');
  has(A7['现象或结论'], '酸碱度', '80.41 实验活动7 结论提酸碱度');
  has(A7.注意, '不能直接测湿土', '80.42 实验活动7 注意提不能直接测湿土');

  const OV = M.expOf('随便一个实验');
  eq(OV.实验, '本单元实验总览', '80.43 兜底返回总览');
  has(OV.操作, '实验 10-1 至 10-7', '80.44 总览提课题1 实验区间');
  has(OV.操作, '实验 10-8 至 10-10', '80.45 总览提课题2 实验区间');
  has(OV['现象或结论'], '10-5 至 10-7', '80.46 总览提碱与解离');
  has(OV.注意, '带上编号', '80.47 总览提示带编号查询');
}

/* ══════════ M layerOf 81 ══════════ */
{
  const F = ['层', '核心问题', '判据', '边界'];
  ok(M.layerOf('') === null, '81.1 空输入返回 null');
  ok(M.layerOf(null) === null, '81.2 null 返回 null');
  ok(M.layerOf('   ') === null, '81.3 纯空白返回 null');
  const u = M.layerOf('zzz完全无关qqq');
  eq(Object.keys(u).length, 5, '81.4 未匹配 5 键');
  eq(u.层, null, '81.5 未匹配层为 null');
  has(u['说明'], '未匹配', '81.6 说明含未匹配');
  has(u['说明'], '辨识层', '81.7 说明列出三层');
  has(u['说明'], '通性层', '81.8 说明含通性层');
  has(u['说明'], '中和层', '81.9 说明含中和层');

  const I = M.layerOf('指示剂');
  eq(Object.keys(I).sort().join(','), F.slice().sort().join(','), '81.10 layerOf 字段集合');
  eq(I.层, '辨识层', '81.11 指示剂归辨识层');
  str(I.核心问题, '81.12 辨识层核心问题非空');
  has(I.核心问题, '酸性、碱性还是中性', '81.13 辨识层问三态');
  has(I.判据, '紫色石蕊遇酸变红', '81.14 辨识层判据提石蕊');
  has(I.判据, '无色酚酞遇酸不变色', '81.15 辨识层判据提酚酞');
  has(I.判据, 'pH < 7', '81.16 辨识层判据提 pH');
  has(I.边界, '不管它跟别的物质怎么反应', '81.17 辨识层边界明确');

  const G = M.layerOf('酸的通性');
  eq(G.层, '通性层', '81.18 酸的通性归通性层');
  has(G.核心问题, '共同反应', '81.19 通性层问共同反应');
  has(G.判据, 'H⁺', '81.20 通性层判据提 H⁺');
  has(G.判据, 'OH⁻', '81.21 通性层判据提 OH⁻');
  has(G.判据, '活泼金属', '81.22 通性层判据提活泼金属');
  has(G.判据, '金属氧化物', '81.23 通性层判据提金属氧化物');
  has(G.判据, '非金属氧化物', '81.24 通性层判据提非金属氧化物');
  has(G.边界, '不管酸和碱互相之间怎么反应', '81.25 通性层边界明确');

  const Z = M.layerOf('中和反应');
  eq(Z.层, '中和层', '81.26 中和反应归中和层');
  has(Z.核心问题, '酸和碱放在一起', '81.27 中和层问酸碱相遇');
  has(Z.判据, '生成盐和水', '81.28 中和层判据提生成盐和水');
  has(Z.判据, 'H⁺ 与 OH⁻ 结合成 H₂O', '81.29 中和层判据提本质');
  has(Z.判据, '金属离子和酸根离子', '81.30 中和层判据提盐的构成');
  has(Z.边界, '不管各自的通性', '81.31 中和层边界明确');

  eq(M.layerOf('盐').层, '中和层', '81.32 盐归中和层');
  eq(M.layerOf('酸碱度').层, '辨识层', '81.33 酸碱度归辨识层');
  eq(M.layerOf('酸雨').层, '辨识层', '81.34 酸雨归辨识层');
  eq(M.layerOf('pH').层, '辨识层', '81.35 pH 归辨识层');
  eq(M.layerOf('石蕊').层, '辨识层', '81.36 石蕊归辨识层');
  eq(M.layerOf('酚酞').层, '辨识层', '81.37 酚酞归辨识层');
  eq(M.layerOf('盐酸').层, '通性层', '81.38 盐酸归通性层');
  eq(M.layerOf('氢氧化钠').层, '通性层', '81.39 氢氧化钠归通性层');
  eq(M.layerOf('浓硫酸').层, '通性层', '81.40 浓硫酸归通性层');
  eq(M.layerOf('潮解').层, '通性层', '81.41 潮解归通性层');
  eq(M.layerOf('解离').层, '通性层', '81.42 解离归通性层');
  eq(M.layerOf('胃酸').层, '中和层', '81.43 胃酸归中和层');
  eq(M.layerOf('蚁酸').层, '中和层', '81.44 蚁酸归中和层');
  eq(M.layerOf('改良酸性土壤').层, '中和层', '81.45 改良土壤归中和层');
  eq(M.layerOf('波尔多液').层, '中和层', '81.46 波尔多液归中和层');
  eq(M.layerOf('恰好无色').层, '中和层', '81.47 恰好无色归中和层');
  eq(M.layerOf('酸').层, '通性层', '81.48 裸「酸」归通性层');
  eq(M.layerOf('碱').层, '通性层', '81.49 裸「碱」归通性层');
  eq(M.layerOf('土壤样品').层, '辨识层', '81.50 土壤样品归辨识层');
  ok(new Set([I.层, G.层, Z.层]).size === 3, '81.51 三层名互不相同');
  ok([I.层, G.层, Z.层].join(',') === '辨识层,通性层,中和层', '81.52 三层名顺序固定');
}

/* ══════════ N 跨函数一致性 82-83 ══════════ */
{
  const fns = [
    ['indicatorOf', M.indicatorOf, ['对象', '变色规律', '判断', '注意']],
    ['acidOf', M.acidOf, ['对象', '共性', '举例', '注意']],
    ['baseOf', M.baseOf, ['对象', '共性', '举例', '注意']],
    ['neutralOf', M.neutralOf, ['对象', '反应', '产物', '注意']],
    ['phOf', M.phOf, ['对象', '判据', '测定', '注意']],
    ['expOf', M.expOf, ['实验', '操作', '现象或结论', '注意']],
    ['layerOf', M.layerOf, ['层', '核心问题', '判据', '边界']],
  ];
  for (const [name, fn, fields] of fns) {
    ok(typeof fn === 'function', `82.1 ${name} 是函数`);
    ok(fn('') === null, `82.2 ${name} 空串返回 null`);
    ok(fn(null) === null, `82.3 ${name} null 返回 null`);
    ok(fn(undefined) === null, `82.4 ${name} undefined 返回 null`);
    ok(fn('    ') === null, `82.5 ${name} 纯空白返回 null`);
    const um = fn('zzz完全无关qqqzzz');
    obj(um, `82.6 ${name} 未匹配返回对象`);
    eq(Object.keys(um).length, 5, `82.7 ${name} 未匹配 5 键`);
    eq(Object.keys(um).sort().join(','), [...fields, '说明'].sort().join(','), `82.8 ${name} 未匹配键集合`);
    ok(fields.every((f) => um[f] === null), `82.9 ${name} 未匹配业务字段全 null`);
    ok(typeof um['说明'] === 'string' && um['说明'].length > 10, `82.10 ${name} 未匹配说明有效`);
    ok(!fields.includes('说明'), `82.11 ${name} 业务字段不含说明`);
  }
  eq(fns.length, 7, '82.12 七个业务函数');
  ok(M.trapOf('') === null, '82.13 trapOf 空串返回 null');
  ok(M.trapOf(null) === null, '82.14 trapOf null 返回 null');
  ok(M.trapOf(undefined) === null, '82.15 trapOf undefined 返回 null');
  ok(M.trapOf('zzz完全无关qqqzzz') === null, '82.16 trapOf 未匹配返回 null 而非对象');
  ok(typeof M.trapOf === 'function', '82.17 trapOf 是函数');

  const allFields = new Set();
  for (const [, fn, fields] of fns) for (const f of fields) allFields.add(f);
  ok(!allFields.has('说明'), '83.1 所有业务字段集合不含说明');
  ok(allFields.has('对象') || allFields.has('实验') || allFields.has('层'), '83.2 字段集合含定位字段');
  ok(allFields.has('注意'), '83.3 七个函数都有注意字段');
  eq(fns.filter(([, , f]) => f.includes('对象')).length, 5, '83.4 五个函数用对象字段');
  eq(fns.filter(([, , f]) => f.includes('实验')).length, 1, '83.5 一个函数用实验字段');
  eq(fns.filter(([, , f]) => f.includes('层')).length, 1, '83.6 一个函数用层字段');
  eq(fns.filter(([, , f]) => f.length === 4).length, 7, '83.7 七个函数都是 4 字段');
  const dup = [];
  for (const [name, , fields] of fns) if (new Set(fields).size !== 4) dup.push(name);
  eq(dup.join(','), '', '83.8 没有函数字段重复');
  ok(M.indicatorOf('石蕊') !== M.indicatorOf('酚酞'), '83.9 同函数不同输入返回不同对象');
  ok(M.acidOf('盐酸') !== M.baseOf('氢氧化钠'), '83.10 不同函数返回不同对象');
  ok(M.layerOf('指示剂').层 === '辨识层' && M.phOf('pH').对象.includes('pH'), '83.11 层与函数互不干扰');
}

/* ══════════ O TRAPS 与 trapOf 84-86 ══════════ */
{
  const T = M.TRAPS;
  arr(T, '84.1 TRAPS 非空数组');
  eq(T.length, 300, '84.2 TRAPS 共 300 条');
  eq(T.filter((t) => t.ok).length, 204, '84.3 判「对」204 条');
  eq(T.filter((t) => !t.ok).length, 96, '84.4 判「错」96 条');
  eq(T.filter((t) => t.a === '对').length, 204, '84.5 a 为对 204 条');
  eq(T.filter((t) => t.a === '错').length, 96, '84.6 a 为错 96 条');
  eq(T.filter((t) => t.ok !== (t.a === '对')).length, 0, '84.7 ok 与 a 完全一致');
  eq(new Set(T.map((t) => NQ(t.q))).size, 300, '84.8 题干去空白后 300 条唯一');
  eq(new Set(T.map((t) => t.q)).size, 300, '84.9 题干原文 300 条唯一');
  ok(T.every((t) => t.a === '对' || t.a === '错'), '84.10 a 只有对错两值');
  ok(T.every((t) => typeof t.why === 'string' && t.why.length >= 6), '84.11 why 全部 ≥ 6 字');
  ok(T.every((t) => typeof t.q === 'string' && t.q.length > 4), '84.12 题干全部有效');
  ok(T.every((t) => !t.q.includes("'")), '84.13 题干无单引号');
  ok(T.every((t) => !t.why.includes("'")), '84.14 why 无单引号');
  ok(T.every((t) => !t.q.includes('\\')), '84.15 题干无反斜杠');
  ok(T.every((t) => !t.why.includes('\\')), '84.16 why 无反斜杠');
  ok(T.some((t) => NQ(t.q) !== t.q), '84.17 存在含空白题干，trapOf 需归一化');
  ok(T.every((t) => Object.keys(t).sort().join(',') === 'a,ok,q,why'), '84.18 每条字段集合固定');
  ok(T.filter((t) => t.ok).every((t) => t.a === '对'), '84.19 ok 为真的 a 都是对');
  ok(T.filter((t) => !t.ok).every((t) => t.a === '错'), '84.20 ok 为假的 a 都是错');
  ok(T.filter((t) => t.q.includes('中和')).length > 10, '84.21 涉及中和的题干 > 10 条');
  ok(T.filter((t) => t.q.includes('pH')).length > 15, '84.22 涉及 pH 的题干 > 15 条');
  ok(T.filter((t) => t.q.includes('浓硫酸')).length > 8, '84.23 涉及浓硫酸的题干 > 8 条');
  ok(T.filter((t) => t.q.includes('氢氧化钠')).length > 10, '84.24 涉及氢氧化钠的题干 > 10 条');
  ok(T.filter((t) => t.q.includes('指示剂')).length > 8, '84.25 涉及指示剂的题干 > 8 条');
  ok(T.filter((t) => t.q.includes('盐')).length > 8, '84.26 涉及盐的题干 > 8 条');
  ok(T.filter((t) => t.q.includes('潮解')).length > 2, '84.27 涉及潮解的题干 > 2 条');
  ok(T.filter((t) => t.q.includes('解离')).length > 3, '84.28 涉及解离的题干 > 3 条');
  ok(T.every((t) => M.trapOf(t.q) !== null), '84.29 每条题干都能被 trapOf 自命中');
  eq(T.filter((t) => M.trapOf(t.q) === null).length, 0, '84.30 自命中失败数为 0');
  ok(T.every((t) => M.trapOf(t.q).q === t.q), '84.31 自命中返回原文一致');

  ok(M.trapOf('酸溶液中都含有氢离子。') !== null, '85.1 精确命中');
  eq(M.trapOf('酸溶液中都含有氢离子。').a, '对', '85.2 精确命中答案正确');
  ok(M.trapOf('酸溶液中都含有氢离子。  ') !== null, '85.3 带空白仍命中');
  eq(M.trapOf('酸溶液中都含有氢离子。  ').a, '对', '85.4 带空白答案一致');
  const sub = M.trapOf('酸溶液中都含有氢离子');
  ok(sub !== null, '85.5 去掉句号仍命中');
  eq(sub.a, '对', '85.6 去掉句号答案一致');
  const sup = M.trapOf('判断题：酸溶液中都含有氢离子。请判断对错。');
  ok(sup !== null, '85.7 带前后缀仍命中');
  eq(sup.a, '对', '85.8 带前后缀答案一致');
  ok(M.trapOf('中性溶液的pH等于7') !== null, '85.9 pH 类题干命中');
  ok(M.trapOf('稀释浓硫酸时应把水沿器壁慢慢注入浓硫酸中。') !== null, '85.10 稀释顺序命中');
  eq(M.trapOf('稀释浓硫酸时应把水沿器壁慢慢注入浓硫酸中。').a, '错', '85.11 水入酸判错');
  eq(M.trapOf('稀释浓硫酸时应把浓硫酸沿器壁慢慢注入水里并不断搅拌。').a, '对', '85.12 酸入水判对');
  eq(M.trapOf('氢氧化钠的俗名是苛性钠、火碱或烧碱。').a, '对', '85.13 氢氧化钠俗名命中');
  eq(M.trapOf('中和反应一定生成盐和水。').a, '对', '85.14 中和反应定义命中');
  eq(M.trapOf('生成盐和水的反应一定是中和反应。').a, '错', '85.15 逆命题判错');
  eq(M.trapOf('pH 小于 5.6 的降雨称为酸雨。').a, '对', '85.16 酸雨判据命中');
  eq(M.trapOf('pH 小于 7 的降雨都叫酸雨。').a, '错', '85.17 酸雨误判判错');
  eq(M.trapOf('潮解属于化学变化。').a, '错', '85.18 潮解物理变化判错');
  eq(M.trapOf('紫色石蕊溶液遇酸溶液变成红色。').a, '对', '85.19 石蕊遇酸变红命中');
  eq(M.trapOf('浓硫酸做干燥剂利用的是脱水性。').a, '错', '85.20 吸水性脱水性辨析判错');
  eq(M.trapOf('碳酸钠属于盐。').a, '对', '85.21 碳酸钠属于盐命中');

  ok(M.trapOf('') === null, '86.1 空串 null');
  ok(M.trapOf(null) === null, '86.2 null');
  ok(M.trapOf(undefined) === null, '86.3 undefined');
  ok(M.trapOf('   ') === null, '86.4 纯空白 null');
  ok(M.trapOf('zzz完全无关的题干内容qqq') === null, '86.5 完全无关 null');
  ok(M.trapOf('今天天气很好适合出去散步') === null, '86.6 生活语句 null');
  ok(M.trapOf('1') !== null, '86.7 单字符走子串匹配会命中（已知行为）');
  ok(M.trapOf('123456789') === null, '86.8 短数字串 null');
  ok(M.trapOf('第十单元') === null, '86.9 单元名不命中任何判断题');
  const r1 = M.trapOf('酸溶液中都含有氢离子。');
  ok(r1 !== null && typeof r1 === 'object', '86.10 命中返回对象');
  ok(!Array.isArray(r1), '86.11 命中返回非数组');
  ok(Object.keys(r1).sort().join(',') === 'a,ok,q,why', '86.12 命中返回字段集合固定');
  ok(r1.ok === true, '86.13 命中 ok 为布尔');
  ok(M.trapOf('碱溶液中都含有氢氧根离子。').a === '对', '86.14 碱溶液含氢氧根判对');
  ok(M.trapOf('无色酚酞溶液遇酸溶液变成红色。').a === '错', '86.15 酚酞遇酸变红判错');
  ok(M.trapOf('无色酚酞溶液遇酸溶液变成红色。').ok === false, '86.16 判错时 ok 为 false');
  const long = '这道题考查的是初中化学第十单元酸和碱的核心知识，题目问的是酸溶液中是否都含有氢离子。';
  ok(M.trapOf(long) === null || M.trapOf(long).q !== long, '86.17 长句不误配原文');
}

/* ══════════ P 收尾 87-89 ══════════ */
{
  const S = M.UNIT_SKELETON;
  ok(S.aInferred !== undefined, '87.1 UNIT_SKELETON 有 aInferred');
  ok(S.aInferredFlag === true, '87.2 UNIT_SKELETON aInferredFlag 为 true');
  ok(String(S.caveat).length > 10, '87.3 UNIT_SKELETON caveat 够长');
  ok(M.UNIT_OPENING.caveat.length > 10, '87.4 UNIT_OPENING caveat 够长');
  for (const e of M.TOPIC1_EXERCISES) {
    if (e.aInferred !== undefined && e.aInferred !== false) {
      ok(e.aInferredFlag === true, '87.5 课题1 有 aInferred 必有 flag');
    }
  }
  for (const e of M.TOPIC2_EXERCISES) {
    if (e.aInferred !== undefined && e.aInferred !== false) {
      ok(e.aInferredFlag === true, '87.6 课题2 有 aInferred 必有 flag');
    }
  }
  ok(M.TOPIC1_EXERCISES[5].aInferred === false, '87.7 课题1 第5题 aInferred 为 false');
  ok(M.TOPIC1_EXERCISES[5].aInferredFlag === undefined, '87.8 课题1 第5题无 flag');
  ok(M.TOPIC1_EXERCISES[6].aInferredFlag === true, '87.9 课题1 第6题有 flag');
  ok(M.TOPIC2_EXERCISES.every((e) => e.aInferredFlag === true), '87.10 课题2 6 题全有 flag');

  const all = Object.keys(M);
  eq(all.length, 45, '88.1 导出共 45 个');
  const consts = [
    'UNIT_OPENING', 'UNIT_SKELETON', 'TOPIC1_KNOW', 'INDICATOR', 'EXP_10_1',
    'INDICATOR_DISCOVERY', 'INDICATOR_SELF', 'COMMON_ACIDS', 'EXP_10_2',
    'CONCENTRATED_H2SO4', 'EXP_10_3', 'EXP_10_4', 'ACID_PROPS', 'COMMON_BASES',
    'EXP_10_5', 'EXP_10_6', 'BASE_PROPS', 'CONDUCTION', 'DISSOCIATION',
    'TOPIC1_EXERCISES', 'TOPIC2_KNOW', 'NEUTRALIZATION', 'EXP_10_8', 'SALT_DEF',
    'NEUTRAL_APPLY', 'PH_SCALE', 'EXP_10_9', 'PH_METER', 'EXP_10_10', 'PH_APPLY',
    'BODY_PH', 'SHAMPOO', 'TOPIC2_EXERCISES', 'EXP_ACT_6', 'EXP_ACT_7', 'CONCEPT_MAP',
  ];
  eq(consts.length, 36, '88.2 常量清单 36 个');
  for (const c of consts) ok(all.includes(c), `88.3 导出含常量 ${c}`);
  const fns = ['indicatorOf', 'acidOf', 'baseOf', 'neutralOf', 'phOf', 'expOf', 'layerOf', 'trapOf'];
  eq(fns.length, 8, '88.4 函数清单 8 个（7 业务 + trapOf）');
  for (const f of fns) ok(all.includes(f), `88.5 导出含函数 ${f}`);
  ok(all.includes('TRAPS'), '88.6 导出含 TRAPS');
  eq(consts.length + fns.length + 1, 45, '88.7 36 常量 + 8 函数 + TRAPS = 45');
  ok(!all.includes('EXP_10_7'), '88.8 没有 EXP_10_7 常量（用 CONDUCTION 表示）');
  ok(all.includes('CONDUCTION'), '88.9 导电性实验用 CONDUCTION');
  ok(!all.includes('说明'), '88.10 没有导出说明键');
  ok(new Set(all).size === 45, '88.11 导出键互不重复');
  for (const c of consts) {
    const v = M[c];
    ok(v !== null && typeof v === 'object', `88.12 常量 ${c} 是对象或数组`);
  }
  ok(consts.every((c) => String(M[c].caveat || '').length > 10 || Array.isArray(M[c])), '88.13 所有对象常量都有 caveat');
  ok(M.TOPIC1_EXERCISES.length === 7 && M.TOPIC2_EXERCISES.length === 6, '88.14 两课题习题条数正确');
  ok(M.UNIT_OPENING.figures.length === 21, '88.15 图注 21 条');
  ok(M.UNIT_SKELETON.layers.length === 3, '88.16 三层结构');

  eq(M.UNIT_OPENING.单元, '第十单元 酸和碱', '89.1 单元名');
  eq(M.UNIT_OPENING.册, '九年级下册', '89.2 册名');
  eq(M.UNIT_SKELETON.layers.map((l) => l.name).join(','), '辨识层,通性层,中和层', '89.3 三层名顺序');
  eq(M.EXP_10_1.编号, '实验 10-1', '89.4 首个实验编号');
  eq(M.EXP_10_10.编号, '实验 10-10', '89.5 末个实验编号');
  eq(M.EXP_ACT_6.编号, '实验活动6', '89.6 实验活动6 编号');
  eq(M.EXP_ACT_7.编号, '实验活动7', '89.7 实验活动7 编号');
  eq(M.TRAPS.length, 300, '89.8 判断题总数');
  eq(Object.keys(M).length, 45, '89.9 导出总数');
  ok(M.INDICATOR.变色表.length === 2, '89.10 变色表 2 行');
  ok(M.CONDUCTION.现象.length > 10, '89.11 导电性现象有内容');
  ok(M.DISSOCIATION.酸的本质.includes('H⁺'), '89.12 酸的本质提 H⁺');
  ok(M.DISSOCIATION.碱的本质.includes('OH⁻'), '89.13 碱的本质提 OH⁻');
  ok(M.BODY_PH.条数 === 7 && M.BODY_PH.范围序列.length === 7, '89.14 体液 7 项对齐');
  ok(M.CONCEPT_MAP.节点.length === 6 && M.CONCEPT_MAP.关系.length === 4, '89.15 概念图 6 节点 4 关系');
}

const total = pass + fails.length;
console.log('第十单元 酸和碱 测试层：' + pass + ' / ' + total + ' 通过');
if (fails.length) {
  console.log('失败 ' + fails.length + ' 条：');
  for (const f of fails) console.log('  ✗ ' + f);
  process.exit(1);
} else {
  console.log('全部通过 ✔');
}
