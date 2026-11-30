/* 化学 必修1 第二章 海水中的重要元素——钠和氯 —— 测试层
   对象：chem_g1_u2.mjs
   三层：钠层 / 氯层 / 计量层
   约定：空输入 → null；匹配成功 → 4 个业务字段；未匹配 → 4 null + 说明 共 5 键；trapOf 例外 */

import * as M from './chem_g1_u2.mjs';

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

/* ===== 板块 1 UNIT_OPENING ===== */
{
  const U = M.UNIT_OPENING;
  obj(U, '1.1 UNIT_OPENING 是对象');
  eq(Object.keys(U).sort().join(','), '位置,单元,册,主线,caveat,课题'.split(',').sort().join(','), '1.2 键集合');
  eq(U.单元, '第二章 海水中的重要元素——钠和氯', '1.3 单元名逐字');
  eq(U.册, '必修1', '1.4 册次');
  arr(U.课题, '1.5 课题是数组');
  eq(U.课题.length, 3, '1.6 三个课题');
  eq(U.课题[0], '第一节 钠及其化合物', '1.7 第一节标题');
  eq(U.课题[1], '第二节 氯及其化合物', '1.8 第二节标题');
  eq(U.课题[2], '第三节 物质的量', '1.9 第三节标题');
  has(U.主线, '80 多种元素', '1.10 主线提 80 多种元素');
  has(U.主线, '典型的金属元素', '1.11 主线提典型金属元素');
  has(U.主线, '典型的非金属元素', '1.12 主线提典型非金属元素');
  has(U.主线, '物质的量', '1.13 主线提物质的量');
  has(U.位置, '第一章', '1.14 位置提第一章');
  has(U.位置, '物质的量', '1.15 位置提物质的量');
  ok(typeof U.caveat === 'string' && U.caveat.length > 10, '1.16 caveat 有效');
  has(U.caveat, '未直接命名', '1.17 caveat 说明层名为归纳');
}

/* ===== 板块 2 UNIT_SKELETON ===== */
{
  const S = M.UNIT_SKELETON;
  obj(S, '2.1 UNIT_SKELETON 是对象');
  eq(Object.keys(S).sort().join(','), 'aInferred,aInferredFlag,caveat,oneLine,单元,layers'.split(',').sort().join(','), '2.2 键集合');
  eq(S.单元, '第二章 海水中的重要元素——钠和氯', '2.3 单元名一致');
  str(S.oneLine, '2.4 oneLine 有效');
  arr(S.layers, '2.5 layers 是非空数组');
  eq(S.layers.length, 3, '2.6 三层');
  eq(S.layers.map((l) => l.name).join(','), '钠层,氯层,计量层', '2.7 三层名逐字');
  for (const L of S.layers) {
    eq(Object.keys(L).sort().join(','), 'name,判据,核心问题,边界'.split(',').sort().join(','), `2.8 ${L.name} 键集合`);
    str(L.核心问题, `2.9 ${L.name} 核心问题`);
    str(L.判据, `2.10 ${L.name} 判据`);
    str(L.边界, `2.11 ${L.name} 边界`);
    has(L.核心问题, '？', `2.12 ${L.name} 核心问题是问句`);
  }
  has(S.layers[0].核心问题, '活泼', '2.13 钠层核心问题提活泼');
  has(S.layers[0].判据, '1 个电子', '2.14 钠层判据提 1 个电子');
  has(S.layers[0].判据, 'Na2O2', '2.15 钠层判据提 Na2O2');
  has(S.layers[0].判据, '焰色', '2.16 钠层判据提焰色');
  has(S.layers[1].核心问题, '漂白', '2.17 氯层核心问题提漂白');
  has(S.layers[1].判据, '7 个电子', '2.18 氯层判据提 7 个电子');
  has(S.layers[1].判据, 'HClO', '2.19 氯层判据提 HClO');
  has(S.layers[1].判据, 'MnO2', '2.20 氯层判据提 MnO2');
  has(S.layers[2].核心问题, '宏观', '2.21 计量层核心问题提宏观');
  has(S.layers[2].判据, 'n = m/M', '2.22 计量层判据提 n=m/M');
  has(S.layers[2].判据, 'cB = nB/V', '2.23 计量层判据提 cB=nB/V');
  eq(S.aInferredFlag, true, '2.24 aInferredFlag 为 true');
  str(S.aInferred, '2.25 aInferred 是字符串');
  has(S.aInferred, '三节', '2.26 aInferred 说明按三节切分');
  ok(typeof S.caveat === 'string' && S.caveat.length > 10, '2.27 caveat 有效');
}

/* ===== 板块 3 CONCEPT_MAP ===== */
{
  const C = M.CONCEPT_MAP;
  obj(C, '3.1 CONCEPT_MAP 是对象');
  eq(Object.keys(C).sort().join(','), 'caveat,一性质与转化,二计量关系,对象'.split(',').sort().join(','), '3.2 键集合');
  eq(C.对象, '整理与提升', '3.3 对象是整理与提升');
  obj(C.一性质与转化, '3.4 一性质与转化是对象');
  eq(C.一性质与转化.标题, '一、物质的性质及转化', '3.5 标题一逐字');
  has(C.一性质与转化.原子结构, '原子结构', '3.6 原子结构提问');
  has(C.一性质与转化.原子结构答案, '最外层 1 个电子', '3.7 原子结构答案提钠');
  has(C.一性质与转化.原子结构答案, '最外层 7 个电子', '3.8 原子结构答案提氯');
  has(C.一性质与转化.钠的转化, 'Na2O2', '3.9 钠的转化提 Na2O2');
  has(C.一性质与转化.钠的转化, 'NaHCO3', '3.10 钠的转化提 NaHCO3');
  has(C.一性质与转化.氯的转化, 'Cl(-1)', '3.11 氯的转化提 -1 价');
  has(C.一性质与转化.氯的转化, 'Cl(+1)', '3.12 氯的转化提 +1 价');
  obj(C.二计量关系, '3.13 二计量关系是对象');
  eq(C.二计量关系.标题, '二、宏观物质与微观粒子间的计量关系', '3.14 标题二逐字');
  has(C.二计量关系.物质的量, 'n = m/M', '3.15 计量关系提 n=m/M');
  has(C.二计量关系.物质的量, 'n = N/NA', '3.16 计量关系提 n=N/NA');
  has(C.二计量关系.物质的量浓度, 'cB = nB/V', '3.17 计量关系提 cB=nB/V');
  ok(typeof C.caveat === 'string' && C.caveat.length > 10, '3.18 caveat 有效');
  has(C.caveat, '填空', '3.19 caveat 说明教材留空');
}

/* ===== 板块 4-6 三个 TOPIC_KNOW ===== */
{
  const K = M.TOPIC1_KNOW;
  obj(K, '4.1 TOPIC1_KNOW 是对象');
  eq(Object.keys(K).sort().join(','), 'caveat,items,课题'.split(',').sort().join(','), '4.2 键集合');
  eq(K.课题, '第一节 钠及其化合物', '4.3 课题逐字');
  arr(K.items, '4.4 items 是非空数组');
  eq(K.items.length, 5, '4.5 五条结论');
  has(K.items[0], '1 个电子', '4.6 第一条提 1 个电子');
  has(K.items[0], '还原性', '4.7 第一条提还原性');
  has(K.items[1], '银白色', '4.8 第二条提银白色');
  has(K.items[1], '氧化钠', '4.9 第二条提氧化钠');
  has(K.items[2], '淡黄色', '4.10 第三条提淡黄色');
  has(K.items[3], '剧烈反应', '4.11 第四条提剧烈反应');
  has(K.items[3], '碱性', '4.12 第四条提碱性');
  has(K.items[4], '焰色试验', '4.13 第五条提焰色试验');
  has(K.items[4], '定性分析', '4.14 第五条提定性分析');
  ok(typeof K.caveat === 'string' && K.caveat.length > 10, '4.15 caveat 有效');

  const K2 = M.TOPIC2_KNOW;
  obj(K2, '5.1 TOPIC2_KNOW 是对象');
  eq(Object.keys(K2).sort().join(','), 'caveat,items,课题'.split(',').sort().join(','), '5.2 键集合');
  eq(K2.课题, '第二节 氯及其化合物', '5.3 课题逐字');
  eq(K2.items.length, 5, '5.4 五条结论');
  has(K2.items[0], '7 个电子', '5.5 第一条提 7 个电子');
  has(K2.items[0], '氧化性', '5.6 第一条提氧化性');
  has(K2.items[1], '苍白色火焰', '5.7 第二条提苍白色火焰');
  has(K2.items[1], 'H2', '5.8 第二条提氢气燃烧');
  has(K2.items[2], '次氯酸', '5.9 第三条提次氯酸');
  has(K2.items[2], '褪色', '5.10 第三条提褪色');
  has(K2.items[3], '不稳定', '5.11 第四条提次氯酸不稳定');
  has(K2.items[4], 'Ca(ClO)2', '5.12 第五条提漂白粉有效成分');
  ok(typeof K2.caveat === 'string' && K2.caveat.length > 10, '5.13 caveat 有效');

  const K3 = M.TOPIC3_KNOW;
  obj(K3, '6.1 TOPIC3_KNOW 是对象');
  eq(Object.keys(K3).sort().join(','), 'caveat,items,课题'.split(',').sort().join(','), '6.2 键集合');
  eq(K3.课题, '第三节 物质的量', '6.3 课题逐字');
  eq(K3.items.length, 5, '6.4 五条结论');
  has(K3.items[0], '物质的量', '6.5 第一条提物质的量');
  has(K3.items[1], '6.02×10^23', '6.6 第二条提阿伏加德罗常数');
  has(K3.items[2], '摩尔质量', '6.7 第三条提摩尔质量');
  has(K3.items[3], '气体摩尔体积', '6.8 第四条提气体摩尔体积');
  has(K3.items[3], '温度和压强', '6.9 第四条提温度和压强');
  has(K3.items[4], 'cB', '6.10 第五条提 cB');
  ok(typeof K3.caveat === 'string' && K3.caveat.length > 10, '6.11 caveat 有效');
}

/* ===== 板块 7 SODIUM_ELEMENT ===== */
{
  const S = M.SODIUM_ELEMENT;
  obj(S, '7.1 SODIUM_ELEMENT 是对象');
  eq(S.对象, '钠单质', '7.2 对象逐字');
  eq(Object.keys(S).sort().join(','), 'caveat,与水反应,与水结论,原子结构,存在,实验2_1,实验2_2,常温氧化,安全,灭火,物理性质,现象2_1,现象2_2,结论2_1,结论2_2,对象'.split(',').sort().join(','), '7.3 键集合');
  has(S.存在, '都以化合物的形式存在', '7.4 存在提都以化合物形式存在');
  has(S.存在, 'NaCl', '7.5 存在提 NaCl');
  has(S.存在, 'Na2SO4', '7.6 存在提 Na2SO4');
  has(S.原子结构, '1 个电子', '7.7 原子结构提 1 个电子');
  has(S.原子结构, '还原性', '7.8 原子结构提还原性');
  has(S.物理性质, '银白色', '7.9 物理性质提银白色');
  has(S.物理性质, '97.8', '7.10 物理性质提熔点');
  has(S.物理性质, '883', '7.11 物理性质提沸点');
  has(S.物理性质, '0.971', '7.12 物理性质提密度');
  has(S.实验2_1, '镊子', '7.13 实验2-1 提镊子');
  has(S.现象2_1, '很快变暗', '7.14 现象2-1 提很快变暗');
  has(S.结论2_1, '氧化钠', '7.15 结论2-1 提氧化钠');
  has(S.常温氧化, '4Na + O2 = 2Na2O', '7.16 常温氧化方程式');
  has(S.常温氧化, '煤油', '7.17 常温氧化提煤油保存');
  has(S.现象2_2, '淡黄色', '7.18 现象2-2 提淡黄色');
  has(S.结论2_2, 'Na2O2', '7.19 结论2-2 提 Na2O2');
  has(S.与水反应, '2Na + 2H2O = 2NaOH + H2↑', '7.20 与水反应方程式');
  has(S.与水结论, '放出热量', '7.21 与水结论提放热');
  has(S.与水结论, '碱性', '7.22 与水结论提碱性');
  has(S.安全, '镊子', '7.23 安全提镊子');
  has(S.安全, '不要近距离俯视', '7.24 安全提不要近距离俯视');
  has(S.灭火, '沙土', '7.25 灭火提沙土');
  ok(typeof S.caveat === 'string' && S.caveat.length > 10, '7.26 caveat 有效');
  has(S.caveat, '配图', '7.27 caveat 说明配图丢失');
}

/* ===== 板块 8 SODIUM_OXIDE ===== */
{
  const S = M.SODIUM_OXIDE;
  obj(S, '8.1 SODIUM_OXIDE 是对象');
  eq(Object.keys(S).sort().join(','), 'caveat,分类,对象,实验2_3,注意,氧化钠与水,氧化钠颜色,现象2_3,用途,过氧化钠与二氧化碳,过氧化钠与水,过氧化钠颜色'.split(',').sort().join(','), '8.2 键集合');
  has(S.分类, '氧化物', '8.3 分类提氧化物');
  has(S.氧化钠颜色, '白色', '8.4 氧化钠是白色');
  has(S.过氧化钠颜色, '淡黄色', '8.5 过氧化钠是淡黄色');
  has(S.氧化钠与水, '2NaOH', '8.6 氧化钠与水提 NaOH');
  has(S.过氧化钠与水, '2Na2O2 + 2H2O = 4NaOH + O2↑', '8.7 过氧化钠与水方程式');
  has(S.过氧化钠与二氧化碳, '2Na2O2 + 2CO2 = 2Na2CO3 + O2', '8.8 过氧化钠与 CO2 方程式');
  has(S.实验2_3, '带火星的木条', '8.9 实验2-3 提带火星木条');
  has(S.现象2_3, '复燃', '8.10 现象2-3 提复燃');
  has(S.用途, '氧气的来源', '8.11 用途提氧气的来源');
  has(S.用途, '潜水艇', '8.12 用途提潜水艇');
  has(S.注意, '既被氧化', '8.13 注意提既被氧化');
  has(S.注意, '又被还原', '8.14 注意提又被还原');
  ok(typeof S.caveat === 'string' && S.caveat.length > 10, '8.15 caveat 有效');
}

/* ===== 板块 9 CARBONATE ===== */
{
  const C = M.CARBONATE;
  obj(C, '9.1 CARBONATE 是对象');
  eq(Object.keys(C).sort().join(','), 'caveat,与酸,外观,对象,水合,水合物种类,溶解与热效应,热稳定性,实验2_5,碱性,鉴别'.split(',').sort().join(','), '9.2 键集合');
  has(C.外观, '白色粉末', '9.3 外观提白色粉末');
  has(C.外观, '细小的白色晶体', '9.4 外观提细小的白色晶体');
  has(C.溶解与热效应, '放热', '9.5 溶解与热效应提放热');
  has(C.溶解与热效应, '吸热', '9.6 溶解与热效应提吸热');
  has(C.水合物种类, 'Na2CO3·H2O', '9.7 水合物提一水合物');
  has(C.水合物种类, 'Na2CO3·10H2O', '9.8 水合物提十水合物');
  has(C.碱性, '碱性', '9.9 碱性提碱性');
  has(C.热稳定性, '2NaHCO3', '9.10 热稳定性提碳酸氢钠分解');
  has(C.热稳定性, '不易发生分解', '9.11 热稳定性提碳酸钠不易分解');
  has(C.鉴别, '加热', '9.12 鉴别提加热法');
  has(C.鉴别, '碳酸钠和碳酸氢钠', '9.13 鉴别提两种碳酸盐');
  ok(typeof C.caveat === 'string' && C.caveat.length > 10, '9.14 caveat 有效');
}

/* ===== 板块 10 FLAME_TEST ===== */
{
  const F = M.FLAME_TEST;
  obj(F, '10.1 FLAME_TEST 是对象');
  eq(Object.keys(F).sort().join(','), 'caveat,定义,实验2_6,注意,用途,钠焰色,钾焰色,蓝色钴玻璃,洗涤,对象'.split(',').sort().join(','), '10.2 键集合');
  has(F.定义, '定性分析', '10.3 定义提定性分析');
  has(F.定义, '特征颜色', '10.4 定义提特征颜色');
  has(F.钠焰色, '黄色', '10.5 钠焰色是黄色');
  has(F.钾焰色, '紫色', '10.6 钾焰色是紫色');
  has(F.蓝色钴玻璃, '黄色的光', '10.7 蓝色钴玻璃滤黄光');
  has(F.实验2_6, '铂丝', '10.8 实验2-6 提铂丝');
  has(F.洗涤, '盐酸', '10.9 洗涤用盐酸');
  has(F.用途, '烟花', '10.10 用途提烟花');
  ok(typeof F.caveat === 'string' && F.caveat.length > 10, '10.11 caveat 有效');
}

/* ===== 板块 11 HOU_DEBANG ===== */
{
  const H = M.HOU_DEBANG;
  obj(H, '11.1 HOU_DEBANG 是对象');
  eq(Object.keys(H).sort().join(','), 'caveat,人物,优势,成果,改进动因,精神,结果,西迁,回国,对象'.split(',').sort().join(','), '11.2 键集合');
  has(H.人物, '侯德榜', '11.3 人物提侯德榜');
  has(H.成果, '红三角', '11.4 成果提红三角牌纯碱');
  has(H.成果, '金奖', '11.5 成果提万国博览会金奖');
  has(H.优势, '转化率', '11.6 优势提转化率');
  has(H.优势, '流程', '11.7 优势提流程');
  has(H.优势, '污染', '11.8 优势提污染');
  ok(typeof H.caveat === 'string' && H.caveat.length > 10, '11.9 caveat 有效');
}

/* ===== 板块 12 SODIUM_TRANSFORM ===== */
{
  const S = M.SODIUM_TRANSFORM;
  obj(S, '12.1 SODIUM_TRANSFORM 是对象');
  eq(Object.keys(S).sort().join(','), 'caveat,注意,盐到盐,线索,对象,氧化物到碱,氧化物到盐,单质到氧化物,单质到碱,链条'.split(',').sort().join(','), '12.2 键集合');
  has(S.线索, '类别', '12.3 线索提类别');
  has(S.单质到氧化物, 'Na2O', '12.4 单质到氧化物提 Na2O');
  has(S.单质到碱, 'NaOH', '12.5 单质到碱提 NaOH');
  has(S.氧化物到碱, 'NaOH', '12.6 氧化物到碱提 NaOH');
  has(S.氧化物到盐, 'Na2CO3', '12.7 氧化物到盐提 Na2CO3');
  has(S.链条, 'Na', '12.8 链条提 Na');
  has(S.链条, 'NaHCO3', '12.9 链条提 NaHCO3');
  ok(typeof S.caveat === 'string' && S.caveat.length > 10, '12.10 caveat 有效');
}

/* ===== 板块 13 SODIUM_USE ===== */
{
  const U = M.SODIUM_USE;
  obj(U, '13.1 SODIUM_USE 是对象');
  eq(Object.keys(U).sort().join(','), 'caveat,安全,对象,氯化钠,焰色,纯碱,碳酸盐,过氧化钠'.split(',').sort().join(','), '13.2 键集合');
  has(U.过氧化钠, '氧气的来源', '13.3 过氧化钠用途提氧气的来源');
  has(U.碳酸盐, '食用碱', '13.4 碳酸盐提食用碱');
  has(U.碳酸盐, '工业用碱', '13.5 碳酸盐提工业用碱');
  has(U.纯碱, '化工原料', '13.6 纯碱提化工原料');
  has(U.氯化钠, '电解', '13.7 氯化钠提电解');
  has(U.焰色, '烟花', '13.8 焰色提烟花');
  ok(typeof U.caveat === 'string' && U.caveat.length > 10, '13.9 caveat 有效');
}

/* ===== 板块 14 TOPIC1_EXERCISES ===== */
{
  const E = M.TOPIC1_EXERCISES;
  arr(E, '14.1 第一节习题是非空数组');
  eq(E.length, 6, '14.2 共六题');
  eq(E.map((e) => e.no).join(','), '1,2,3,4,5,6', '14.3 题号连续');
  for (const e of E) {
    ok(typeof e.type === 'string' && e.type.length >= 2, `14.4 第${e.no}题题型`);
    str(e.stem, `14.5 第${e.no}题题干`);
    ok(typeof e.answer === 'string' && e.answer.length >= 2, `14.6 第${e.no}题答案`);
    str(e.why, `14.7 第${e.no}题 why`);
    ok(typeof e.caveat === 'string' && e.caveat.length > 10, `14.8 第${e.no}题 caveat`);
    ok(!('说明' in e), `14.9 第${e.no}题不含保留键说明`);
  }
  has(E[1].stem, 'Na2O2', '14.10 第2题题干提 Na2O2');
  has(E[1].answer, '焰色试验', '14.11 第2题答案提焰色试验');
  has(E[1].why, '401', '14.12 第2题 why 提 401 kg');
  eq(E[1].aInferredFlag, true, '14.13 第2题 aInferredFlag 为 true');
  str(E[1].aInferred, '14.14 第2题 aInferred 是字符串');
}

/* ===== 板块 15 CHLORINE_ELEMENT ===== */
{
  const C = M.CHLORINE_ELEMENT;
  obj(C, '15.1 CHLORINE_ELEMENT 是对象');
  eq(Object.keys(C).sort().join(','), 'caveat,与非金属,与金属,存在,对象,原子结构,实验2_7,方程式2_7,有毒,物理性质,现象2_7,燃烧再认识'.split(',').sort().join(','), '15.2 键集合');
  has(C.存在, '海水', '15.3 存在提海水');
  has(C.原子结构, '7 个电子', '15.4 原子结构提 7 个电子');
  has(C.原子结构, '得到 1 个电子', '15.5 原子结构提得到 1 个电子');
  has(C.物理性质, '黄绿色', '15.6 物理性质提黄绿色');
  has(C.物理性质, '-101', '15.7 物理性质提熔点');
  has(C.物理性质, '-34.6', '15.8 物理性质提沸点');
  has(C.物理性质, '3.214', '15.9 物理性质提密度');
  has(C.与金属, '2Na + Cl2', '15.10 与金属提钠');
  has(C.与金属, '2Fe + 3Cl2', '15.11 与金属提铁');
  has(C.与金属, 'Cu + Cl2', '15.12 与金属提铜');
  has(C.与非金属, '非金属单质', '15.13 与非金属提非金属单质');
  has(C.与非金属, '化合反应', '15.14 与非金属提化合反应');
  has(C.现象2_7, '苍白色', '15.15 现象2-7 提苍白色');
  has(C.燃烧再认识, '不一定需要氧气', '15.16 燃烧再认识提不一定需要氧气');
  has(C.有毒, '有毒', '15.17 有毒提有毒');
  ok(typeof C.caveat === 'string' && C.caveat.length > 10, '15.18 caveat 有效');
}

/* ===== 板块 16 CHLORINE_WATER ===== */
{
  const C = M.CHLORINE_WATER;
  obj(C, '16.1 CHLORINE_WATER 是对象');
  eq(Object.keys(C).sort().join(','), 'caveat,与水反应,可逆符号,实验2_8,对象,数字化实验,结论2_8,消毒改进,溶解性,次氯酸不稳定,次氯酸氧化性,次氯酸漂白,次氯酸弱酸性'.split(',').sort().join(','), '16.2 键集合');
  has(C.溶解性, '2 体积', '16.3 溶解性提 2 体积');
  has(C.与水反应, 'Cl2 + H2O', '16.4 与水反应方程式');
  has(C.与水反应, 'HClO', '16.5 与水反应提 HClO');
  has(C.可逆符号, '可逆', '16.6 可逆符号提可逆');
  has(C.次氯酸氧化性, '强氧化性', '16.7 提强氧化性');
  has(C.次氯酸弱酸性, '很弱的酸', '16.8 提很弱的酸');
  has(C.次氯酸不稳定, '2HClO', '16.9 提次氯酸分解');
  has(C.次氯酸不稳定, '光照', '16.10 提光照');
  has(C.结论2_8, '次氯酸', '16.11 结论2-8 提次氯酸');
  has(C.数字化实验, '传感器', '16.12 数字化实验提传感器');
  ok(typeof C.caveat === 'string' && C.caveat.length > 10, '16.13 caveat 有效');
}

/* ===== 板块 17 BLEACH ===== */
{
  const B = M.BLEACH;
  obj(B, '17.1 BLEACH 是对象');
  eq(Object.keys(B).sort().join(','), 'caveat,由来,失效,对象,注意,次氯酸盐,漂白液,漂白液稳定性,漂白粉,用途,漂粉精'.split(',').sort().join(','), '17.2 键集合');
  has(B.由来, '氯水', '17.3 由来提最初用氯水');
  has(B.漂白粉, 'Ca(ClO)2', '17.4 漂白粉提 Ca(ClO)2');
  has(B.漂白粉, 'CaCl2', '17.5 漂白粉提 CaCl2');
  has(B.漂白液, 'NaClO', '17.6 漂白液提 NaClO');
  has(B.失效, 'CO2', '17.7 失效提 CO2');
  has(B.失效, 'HClO', '17.8 失效提 HClO');
  has(B.用途, '漂白', '17.9 用途提漂白');
  has(B.用途, '消毒', '17.10 用途提消毒');
  ok(typeof B.caveat === 'string' && B.caveat.length > 10, '17.11 caveat 有效');
}

/* ===== 板块 18 CL2_LAB ===== */
{
  const L = M.CL2_LAB;
  obj(L, '18.1 CL2_LAB 是对象');
  eq(Object.keys(L).sort().join(','), 'caveat,发生装置,安全,对象,尾气处理,收集装置,方法,方程式,装置组成,连接顺序,除杂装置'.split(',').sort().join(','), '18.2 键集合');
  has(L.方程式, 'MnO2 + 4HCl', '18.3 方程式提 MnO2 与浓盐酸');
  has(L.方程式, 'MnCl2', '18.4 方程式提 MnCl2');
  has(L.方法, '浓盐酸', '18.5 方法提浓盐酸');
  has(L.方法, '主要方法', '18.6 方法提主要方法');
  has(L.除杂装置, '依据气体', '18.7 除杂提依据气体性质');
  has(L.收集装置, '密度', '18.8 收集提密度');
  has(L.尾气处理, 'NaOH', '18.9 尾气处理提 NaOH');
  has(L.安全, '有毒', '18.10 安全提有毒');
  ok(typeof L.caveat === 'string' && L.caveat.length > 10, '18.11 caveat 有效');
}

/* ===== 板块 19 CL_ION_TEST ===== */
{
  const I = M.CL_ION_TEST;
  obj(I, '19.1 CL_ION_TEST 是对象');
  eq(Object.keys(I).sort().join(','), 'caveat,原理,实验2_9,对象,干扰,操作顺序,注意,现象2_9,离子方程式'.split(',').sort().join(','), '19.2 键集合');
  has(I.原理, '稀硝酸', '19.3 原理提稀硝酸');
  has(I.离子方程式, 'Cl- + Ag+', '19.4 离子方程式提 Cl- 与 Ag+');
  has(I.离子方程式, 'Ag2CO3', '19.5 离子方程式提 Ag2CO3');
  has(I.干扰, 'CO3^2-', '19.6 干扰提碳酸根');
  has(I.操作顺序, '稀硝酸', '19.7 操作顺序提稀硝酸');
  has(I.现象2_9, '白色沉淀', '19.8 现象2-9 提白色沉淀');
  ok(typeof I.caveat === 'string' && I.caveat.length > 10, '19.9 caveat 有效');
}

/* ===== 板块 20 CL_DISCOVERY ===== */
{
  const D = M.CL_DISCOVERY;
  obj(D, '20.1 CL_DISCOVERY 是对象');
  eq(Object.keys(D).sort().join(','), 'caveat,命名,启示,对象,时间跨度,戴维,舍勒'.split(',').sort().join(','), '20.2 键集合');
  has(D.舍勒, '舍勒', '20.3 提舍勒');
  has(D.戴维, '1810', '20.4 戴维提 1810 年');
  has(D.命名, '绿色', '20.5 命名提绿色');
  has(D.启示, '先于它的确认', '20.6 启示提发现先于确认');
  ok(typeof D.caveat === 'string' && D.caveat.length > 10, '20.7 caveat 有效');
}

/* ===== 板块 21 CHLORINE_USE ===== */
{
  const U = M.CHLORINE_USE;
  obj(U, '21.1 CHLORINE_USE 是对象');
  eq(Object.keys(U).sort().join(','), 'caveat,两面性,化工原料,安全,对象,替代消毒剂,消毒,漂白'.split(',').sort().join(','), '21.2 键集合');
  has(U.消毒, '自来水', '21.3 消毒提自来水');
  has(U.漂白, '漂白', '21.4 漂白提漂白');
  has(U.化工原料, '盐酸', '21.5 化工原料提盐酸');
  has(U.两面性, '毒气', '21.6 两面性提毒气');
  ok(typeof U.caveat === 'string' && U.caveat.length > 10, '21.7 caveat 有效');
}

/* ===== 板块 22 TOPIC2_EXERCISES ===== */
{
  const E = M.TOPIC2_EXERCISES;
  arr(E, '22.1 第二节习题是非空数组');
  eq(E.length, 8, '22.2 共八题');
  eq(E.map((e) => e.no).join(','), '1,2,3,4,5,6,7,8', '22.3 题号连续');
  for (const e of E) {
    ok(typeof e.type === 'string' && e.type.length >= 2, `22.4 第${e.no}题题型`);
    str(e.stem, `22.5 第${e.no}题题干`);
    ok(typeof e.answer === 'string' && e.answer.length >= 2, `22.6 第${e.no}题答案`);
    str(e.why, `22.7 第${e.no}题 why`);
    ok(typeof e.caveat === 'string' && e.caveat.length > 10, `22.8 第${e.no}题 caveat`);
  }
  has(E[0].answer, '需回课本核对', '22.9 第1题标需回课本核对');
  eq(E[0].aInferredFlag, true, '22.10 第1题 aInferredFlag');
  has(E[7].answer, '开放题', '22.11 第8题标开放题');
  has(E[7].answer, '无标准答案', '22.12 第8题标无标准答案');
}

/* ===== 板块 23 CL_VALENCE ===== */
{
  const V = M.CL_VALENCE;
  obj(V, '23.1 CL_VALENCE 是对象');
  eq(Object.keys(V).sort().join(','), 'caveat,与水反应,与碱反应,价态对应,判据,实验室制法,对象,线索'.split(',').sort().join(','), '23.2 键集合');
  has(V.线索, '+1', '23.3 线索提 +1 价');
  has(V.线索, '-1', '23.4 线索提 -1 价');
  has(V.价态对应, 'HClO', '23.5 价态对应提 HClO');
  has(V.价态对应, 'NaClO', '23.6 价态对应提 NaClO');
  has(V.与水反应, '既是氧化剂又是还原剂', '23.7 与水反应提既是氧化剂又是还原剂');
  has(V.与碱反应, '2Cl2 + 2Ca(OH)2', '23.8 与碱反应提石灰乳反应');
  has(V.实验室制法, 'MnO2', '23.9 制法提 MnO2');
  has(V.判据, '升', '23.10 判据提化合价升');
  ok(typeof V.caveat === 'string' && V.caveat.length > 10, '23.11 caveat 有效');
}

/* ===== 板块 24 MOLE ===== */
{
  const O = M.MOLE;
  obj(O, '24.1 MOLE 是对象');
  eq(O.对象, '物质的量', '24.2 对象逐字');
  eq(Object.keys(O).sort().join(','), 'caveat,公式,单位,国际单位制,定义,对象,引入动因,规定,计量对象,粒子数与质量,阿伏加德罗常数'.split(',').sort().join(','), '24.3 键集合');
  has(O.引入动因, '可称量', '24.4 引入动因提可称量');
  has(O.引入动因, '难以称量', '24.5 引入动因提难以称量');
  has(O.定义, '集合体', '24.6 定义提集合体');
  has(O.定义, 'n', '24.7 定义提符号 n');
  has(O.单位, 'mol', '24.8 单位提 mol');
  has(O.规定, '6.02×10^23', '24.9 规定提 6.02×10^23');
  has(O.阿伏加德罗常数, 'NA', '24.10 提符号 NA');
  has(O.阿伏加德罗常数, 'mol^-1', '24.11 提单位 mol^-1');
  has(O.公式, 'n = N / NA', '24.12 公式逐字');
  has(O.计量对象, '原子', '24.13 计量对象提原子');
  has(O.计量对象, 'SO4^2-', '24.14 计量对象提硫酸根');
  has(O.粒子数与质量, '粒子数是相同的', '24.15 提粒子数相同');
  has(O.粒子数与质量, '质量也不同', '24.16 提质量不同');
  has(O.国际单位制, '7 个基本物理量', '24.17 提 7 个基本物理量');
  ok(typeof O.caveat === 'string' && O.caveat.length > 10, '24.18 caveat 有效');
  has(O.caveat, '核对', '24.19 caveat 提核对');
}

/* ===== 板块 25 MOLAR_MASS ===== */
{
  const O = M.MOLAR_MASS;
  obj(O, '25.1 MOLAR_MASS 是对象');
  eq(Object.keys(O).sort().join(','), 'caveat,例题1,公式,实例,常见值,数值规律,定义,对象,注意'.split(',').sort().join(','), '25.2 键集合');
  has(O.定义, '单位物质的量', '25.3 定义提单位物质的量');
  has(O.公式, 'n = m / M', '25.4 公式逐字');
  has(O.数值规律, '相对分子质量', '25.5 数值规律提相对分子质量');
  has(O.常见值, '23 g/mol', '25.6 常见值提钠 23');
  has(O.常见值, '74.5 g/mol', '25.7 常见值提 KCl 74.5');
  has(O.常见值, '71 g/mol', '25.8 常见值提 Cl2 71');
  has(O.常见值, '60 g/mol', '25.9 常见值提碳酸根 60');
  ok(typeof O.caveat === 'string' && O.caveat.length > 10, '25.10 caveat 有效');
}

/* ===== 板块 26 MOLAR_VOLUME ===== */
{
  const O = M.MOLAR_VOLUME;
  obj(O, '26.1 MOLAR_VOLUME 是对象');
  eq(Object.keys(O).sort().join(','), 'caveat,三因素,公式,数值,数据,引入动因,定义,对象,固液规律,气体规律,注意,阿伏加德罗定律'.split(',').sort().join(','), '26.2 键集合');
  has(O.定义, '单位物质的量', '26.3 定义提单位物质的量');
  has(O.公式, 'Vm = V / n', '26.4 公式逐字');
  has(O.数值, '22.4', '26.5 数值提 22.4');
  has(O.数值, '24.5', '26.6 数值提 24.5');
  has(O.数值, '标准状况', '26.7 数值提标准状况');
  has(O.三因素, '粒子数目', '26.8 三因素提粒子数目');
  has(O.三因素, '粒子之间的距离', '26.9 三因素提粒子之间的距离');
  has(O.固液规律, '非常小的', '26.10 固液规律提距离非常小');
  has(O.阿伏加德罗定律, '相同数目的粒子', '26.11 提相同数目的粒子');
  has(O.注意, '标准状况', '26.12 注意提标准状况');
  ok(typeof O.caveat === 'string' && O.caveat.length > 10, '26.13 caveat 有效');
}

/* ===== 板块 27 MOLAR_CONC ===== */
{
  const O = M.MOLAR_CONC;
  obj(O, '27.1 MOLAR_CONC 是对象');
  eq(Object.keys(O).sort().join(','), 'caveat,例题2,公式,单位,定义,对象,引入动因,应用,注意,举例,计量便利'.split(',').sort().join(','), '27.2 键集合');
  has(O.定义, '单位体积', '27.3 定义提单位体积');
  has(O.公式, 'cB = nB / V', '27.4 公式逐字');
  has(O.单位, 'mol/L', '27.5 单位提 mol/L');
  has(O.注意, '溶液体积', '27.6 注意提溶液体积');
  has(O.注意, '不是溶剂', '27.7 注意提不是溶剂体积');
  has(O.计量便利, '非常便利', '27.8 计量便利提非常便利');
  ok(typeof O.caveat === 'string' && O.caveat.length > 10, '27.9 caveat 有效');
}

/* ===== 板块 28 SOLUTION_PREP ===== */
{
  const S = M.SOLUTION_PREP;
  obj(S, '28.1 SOLUTION_PREP 是对象');
  eq(Object.keys(S).sort().join(','), 'caveat,俯仰视,仪器,使用注意,实验2_10,对象,标记,洒出后果,洗涤理由,称量精度,步骤,构造,需称质量'.split(',').sort().join(','), '28.3 键集合');
  has(S.仪器, '容量瓶', '28.4 仪器提容量瓶');
  has(S.仪器, '1000 mL', '28.5 仪器提 1000 mL');
  has(S.构造, '细颈', '28.6 构造提细颈');
  has(S.构造, '梨形', '28.7 构造提梨形');
  has(S.标记, '20 ℃', '28.8 标记提 20 摄氏度');
  has(S.标记, '凹液面', '28.9 标记提凹液面');
  has(S.使用注意, '漏水', '28.10 使用注意提漏水');
  has(S.使用注意, '细绳', '28.11 使用注意提细绳');
  has(S.使用注意, '纸条', '28.12 使用注意提纸条');
  has(S.步骤, '玻璃棒', '28.13 步骤提玻璃棒');
  has(S.步骤, '胶头滴管', '28.14 步骤提胶头滴管');
  has(S.步骤, '标签', '28.15 步骤提标签');
  has(S.需称质量, '5.85', '28.16 需称质量提 5.85 g');
  has(S.洗涤理由, '偏低', '28.17 洗涤理由提偏低');
  has(S.洒出后果, '小', '28.18 洒出后果提偏小');
  has(S.俯仰视, '仰视', '28.19 俯仰视提仰视');
  has(S.俯仰视, '俯视', '28.20 俯仰视提俯视');
  ok(typeof S.caveat === 'string' && S.caveat.length > 10, '28.21 caveat 有效');
  has(S.caveat, '提问形式', '28.22 caveat 说明教材以提问形式呈现');
}

/* ===== 板块 29 DILUTION ===== */
{
  const D = M.DILUTION;
  obj(D, '29.1 DILUTION 是对象');
  eq(Object.keys(D).sort().join(','), 'caveat,公式,动因,依据,实例,对象,量取'.split(',').sort().join(','), '29.2 键集合');
  has(D.公式, 'c(浓溶液)·V(浓溶液)', '29.3 公式逐字');
  has(D.依据, '物质的量', '29.4 依据提物质的量不变');
  has(D.量取, '量筒', '29.5 量取提量筒');
  ok(typeof D.caveat === 'string' && D.caveat.length > 10, '29.6 caveat 有效');
}

/* ===== 板块 30 MEASURE_RELATIONS ===== */
{
  const R = M.MEASURE_RELATIONS;
  obj(R, '30.1 MEASURE_RELATIONS 是对象');
  eq(Object.keys(R).sort().join(','), 'caveat,中心,四式,常数,桥梁,注意,对象'.split(',').sort().join(','), '30.2 键集合');
  arr(R.四式, '30.3 四式是数组');
  eq(R.四式.length, 4, '30.4 四式共四条');
  eq(R.四式.join(' | '), 'n = m / M | n = N / NA | n = V / Vm | cB = nB / V', '30.5 四式逐字');
  has(R.中心, 'n', '30.6 中心提 n');
  has(R.桥梁, '宏观', '30.7 桥梁提宏观');
  has(R.桥梁, '微观', '30.8 桥梁提微观');
  has(R.常数, '6.02×10^23', '30.9 常数提阿伏加德罗常数');
  has(R.常数, '22.4', '30.10 常数提 22.4');
  has(R.注意, '只对应', '30.11 注意提只对应标准状况');
  ok(typeof R.caveat === 'string' && R.caveat.length > 10, '30.12 caveat 有效');
}

/* ===== 板块 31 TOPIC3_EXERCISES ===== */
{
  const E = M.TOPIC3_EXERCISES;
  arr(E, '31.1 第三节习题是非空数组');
  eq(E.length, 10, '31.2 共十题');
  eq(E.map((e) => e.no).join(','), '1,2,3,4,5,6,7,8,9,10', '31.3 题号连续');
  for (const e of E) {
    ok(typeof e.type === 'string' && e.type.length >= 2, `31.4 第${e.no}题题型`);
    str(e.stem, `31.5 第${e.no}题题干`);
    ok(typeof e.answer === 'string' && e.answer.length >= 2, `31.6 第${e.no}题答案`);
    str(e.why, `31.7 第${e.no}题 why`);
    ok(typeof e.caveat === 'string' && e.caveat.length > 10, `31.8 第${e.no}题 caveat`);
  }
  has(E[1].answer, 'B', '31.9 第2题答案 B');
  has(E[1].why, '1∶2', '31.10 第2题 why 提 1 比 2');
  has(E[2].answer, 'B', '31.11 第3题答案 B');
  has(E[2].why, '0.03', '31.12 第3题 why 提 0.03');
  has(E[3].answer, '70.2', '31.13 第4题提 70.2');
  has(E[3].answer, '109.8', '31.14 第4题提 109.8');
  has(E[3].answer, '正常', '31.15 第4题结论正常');
  has(E[4].answer, '偏低', '31.16 第5题答案偏低');
  has(E[5].answer, '13.9', '31.17 第6题答案 13.9 mL');
  has(E[6].answer, '224', '31.18 第7题答案 224');
  has(E[6].answer, '140', '31.19 第7题答案 140');
  has(E[6].answer, '35', '31.20 第7题答案 35');
  has(E[7].answer, '2.0×10^-4', '31.21 第8题答案 2.0×10^-4');
  has(E[7].answer, '7.1×10^-5', '31.22 第8题答案 7.1×10^-5');
  has(E[8].answer, '0.2 mol', '31.23 第9题答案 0.2 mol');
  has(E[8].answer, '0.4 mol', '31.24 第9题答案 0.4 mol');
  has(E[9].answer, '开放题', '31.25 第10题标开放题');
  has(E[3].caveat, '未附答案', '31.26 第4题 caveat 提未附答案');
  eq(E[3].aInferredFlag, true, '31.27 第4题 aInferredFlag');
  eq(E[5].aInferredFlag, true, '31.28 第6题 aInferredFlag');
  eq(E[6].aInferredFlag, true, '31.29 第7题 aInferredFlag');
}

/* ===== 板块 32 REVIEW_EXERCISES ===== */
{
  const E = M.REVIEW_EXERCISES;
  arr(E, '32.1 复习与提高是非空数组');
  eq(E.length, 12, '32.2 共十二题');
  eq(E.map((e) => e.no).join(','), '1,2,3,4,5,6,7,8,9,10,11,12', '32.3 题号连续');
  for (const e of E) {
    ok(typeof e.type === 'string' && e.type.length >= 2, `32.4 第${e.no}题题型`);
    str(e.stem, `32.5 第${e.no}题题干`);
    ok(typeof e.answer === 'string' && e.answer.length >= 2, `32.6 第${e.no}题答案`);
    str(e.why, `32.7 第${e.no}题 why`);
    ok(typeof e.caveat === 'string' && e.caveat.length > 10, `32.8 第${e.no}题 caveat`);
  }
  has(E[0].answer, 'B', '32.9 第1题答案 B');
  has(E[1].answer, 'B', '32.10 第2题答案 B');
  has(E[2].answer, 'C', '32.11 第3题答案 C');
  has(E[3].answer, 'C', '32.12 第4题答案 C');
  has(E[4].answer, 'Na2CO3', '32.13 第5题答案 Na2CO3');
  has(E[4].answer, 'CaCO3', '32.14 第5题离子方程式提 CaCO3');
  has(E[5].answer, '0.25 mol', '32.15 第6题提 0.25 mol');
  has(E[5].answer, '5.6 L', '32.16 第6题提 5.6 L');
  has(E[5].answer, '22∶21', '32.17 第6题提 22 比 21');
  has(E[6].answer, 'X = H', '32.18 第7题提 X 为 H');
  has(E[6].answer, 'Y = O', '32.19 第7题提 Y 为 O');
  has(E[6].answer, 'Z = Cl', '32.20 第7题提 Z 为 Cl');
  has(E[7].answer, 'ClO- + Cl- + 2H+', '32.21 第8题提归中离子方程式');
  has(E[8].answer, '稀盐酸', '32.22 第9题提稀盐酸方案');
  has(E[8].answer, '焰色', '32.23 第9题提焰色不能区分');
  has(E[9].answer, 'CaCO3 + 2H+', '32.24 第10题提制 CO2 离子方程式');
  has(E[9].answer, 'NaHCO3', '32.25 第10题提碳酸氢钠除杂');
  has(E[10].answer, '氧化', '32.26 第11题提氧化');
  has(E[11].answer, '60.0%', '32.27 第12题答案 60.0%');
  has(E[11].why, '13.00', '32.28 第12题 why 提平均 13.00 mL');
  eq(E[11].aInferredFlag, true, '32.29 第12题 aInferredFlag');
}

/* ===== 板块 33 EXPERIMENTS ===== */
{
  const E = M.EXPERIMENTS;
  obj(E, '33.1 EXPERIMENTS 是对象');
  eq(Object.keys(E).sort().join(','), 'caveat,列表,总览,对象'.split(',').sort().join(','), '33.2 键集合');
  arr(E.列表, '33.3 列表是非空数组');
  eq(E.列表.length, 11, '33.4 共十一个实验');
  eq(E.列表.map((x) => x.编号).join(','), '实验 2-1,实验 2-2,实验 2-3,实验 2-4,实验 2-5,实验 2-6,实验 2-7,实验 2-8,实验 2-9,实验 2-10,实验活动 1', '33.5 实验编号顺序');
  for (const x of E.列表) {
    eq(Object.keys(x).sort().join(','), '名称,操作,注意,结论,现象,编号'.split(',').sort().join(','), `33.6 ${x.编号} 键集合`);
    ok(typeof x.名称 === 'string' && x.名称.length >= 2, `33.7 ${x.编号} 名称`);
    str(x.操作, `33.8 ${x.编号} 操作`);
    str(x.现象, `33.9 ${x.编号} 现象`);
    str(x.结论, `33.10 ${x.编号} 结论`);
    str(x.注意, `33.11 ${x.编号} 注意`);
  }
  has(E.列表[0].操作, '镊子', '33.12 实验2-1 提镊子');
  has(E.列表[1].现象, '淡黄色', '33.13 实验2-2 提淡黄色');
  has(E.列表[2].操作, '带火星', '33.14 实验2-3 提带火星木条');
  has(E.列表[3].现象, '白色粉末', '33.15 实验2-4 提白色粉末');
  has(E.列表[4].结论, '2NaHCO3', '33.16 实验2-5 提碳酸氢钠分解');
  has(E.列表[5].操作, '铂丝', '33.17 实验2-6 提铂丝');
  has(E.列表[6].现象, '苍白色', '33.18 实验2-7 提苍白色火焰');
  has(E.列表[7].结论, '次氯酸', '33.19 实验2-8 提次氯酸');
  has(E.列表[8].结论, 'AgCl', '33.20 实验2-9 提 AgCl');
  has(E.列表[9].结论, '定容', '33.21 实验2-10 提定容');
  has(E.列表[10].名称, '配制一定物质的量浓度', '33.22 实验活动1 名称');
  has(E.总览, '钠层', '33.23 总览提钠层');
  has(E.总览, '氯层', '33.24 总览提氯层');
  has(E.总览, '计量层', '33.25 总览提计量层');
  ok(typeof E.caveat === 'string' && E.caveat.length > 10, '33.26 caveat 有效');
}

/* ===== 板块 34 HISTORY_CARDS ===== */
{
  const H = M.HISTORY_CARDS;
  obj(H, '34.1 HISTORY_CARDS 是对象');
  eq(Object.keys(H).sort().join(','), 'caveat,化学与职业,科学史话,科学技术社会,研究与实践,资料卡片,对象'.split(',').sort().join(','), '34.2 键集合');
  has(H.科学史话, '侯德榜', '34.3 科学史话提侯德榜');
  has(H.科学史话, '联合制碱法', '34.4 科学史话提联合制碱法');
  arr(H.资料卡片, '34.5 资料卡片是数组');
  eq(H.资料卡片.length, 4, '34.6 四张资料卡片');
  for (let i = 0; i < H.资料卡片.length; i++) str(H.资料卡片[i], `34.7 第${i + 1}张资料卡片`);
  has(H.资料卡片[0], '1810', '34.8 第一张提 1810');
  has(H.资料卡片[0], '绿', '34.9 第一张提绿色');
  has(H.资料卡片[1], '7 个基本单位', '34.10 第二张提 7 个基本单位');
  has(H.资料卡片[2], '漏水', '34.11 第三张提漏水');
  has(H.资料卡片[3], '焰色', '34.12 第四张提焰色');
  has(H.科学技术社会, '传感器', '34.13 提传感器');
  has(H.科学技术社会, '次氯酸', '34.14 提次氯酸');
  has(H.化学与职业, '水质检验员', '34.15 提水质检验员');
  has(H.化学与职业, '饮用水', '34.16 提饮用水');
  has(H.研究与实践, '纯碱', '34.17 提纯碱');
  ok(typeof H.caveat === 'string' && H.caveat.length > 10, '34.18 caveat 有效');
}

/* ===== 板块 35 六函数三态 ===== */
const FNS = {
  sodiumOf: ['对象', '是什么', '判据', '注意'],
  chlorineOf: ['对象', '是什么', '判据', '注意'],
  moleOf: ['对象', '是什么', '公式', '注意'],
  compareOf: ['对象', '对比项', '差异', '注意'],
  expOf: ['实验', '操作', '现象或结论', '注意'],
  layerOf: ['层', '核心问题', '判据', '边界'],
};
for (const name of Object.keys(FNS)) {
  const f = M[name];
  eq(typeof f, 'function', `35.1 ${name} 是函数`);
  eq(f(''), null, `35.2 ${name} 空串 → null`);
  eq(f(null), null, `35.3 ${name} null → null`);
  eq(f(undefined), null, `35.4 ${name} undefined → null`);
  eq(f('   '), null, `35.5 ${name} 纯空白 → null`);
  const miss = f('量子力学与广义相对论');
  obj(miss, `35.6 ${name} 未命中返回对象`);
  eq(Object.keys(miss).length, 5, `35.7 ${name} 未命中 5 键`);
  for (const fld of FNS[name]) eq(miss[fld], null, `35.8 ${name} 未命中 ${fld} 为 null`);
  str(miss['说明'], `35.9 ${name} 未命中说明有效`);
  eq(Object.keys(miss).sort().join(','), [...FNS[name], '说明'].sort().join(','), `35.10 ${name} 未命中键集合`);
  const HITWORD = { sodiumOf: '氢氧化钠', chlorineOf: '氯气', moleOf: '物质的量', compareOf: '氯气和氯水', expOf: '实验 2-1', layerOf: '钠层' };
  const hit = f(HITWORD[name]);
  if (name !== 'compareOf' && name !== 'expOf' && name !== 'layerOf') {
    obj(hit, `35.11 ${name} 命中返回对象`);
    ok(!('说明' in hit), `35.12 ${name} 命中不含说明键`);
    eq(Object.keys(hit).sort().join(','), FNS[name].slice().sort().join(','), `35.13 ${name} 命中键集合`);
  }
}

/* ===== 板块 36 六函数分支 ===== */
{
  const f = M.sodiumOf;
  eq(f('过氧化钠').对象, '过氧化钠', '36.1 过氧化钠命中过氧化钠');
  eq(f('Na2O2').对象, '过氧化钠', '36.2 Na2O2 命中过氧化钠');
  eq(f('氧化钠').对象, '氧化钠', '36.3 氧化钠命中氧化钠');
  eq(f('氢氧化钠').对象, '氢氧化钠', '36.4 氢氧化钠不被氧化钠抢走');
  eq(f('NaOH').对象, '氢氧化钠', '36.5 NaOH 命中氢氧化钠');
  eq(f('烧碱').对象, '氢氧化钠', '36.6 烧碱命中氢氧化钠');
  eq(f('碳酸钠').对象, '碳酸钠', '36.7 碳酸钠命中碳酸钠');
  eq(f('纯碱').对象, '碳酸钠', '36.8 纯碱命中碳酸钠');
  eq(f('苏打').对象, '碳酸钠', '36.9 苏打命中碳酸钠');
  eq(f('碳酸氢钠').对象, '碳酸氢钠', '36.10 碳酸氢钠命中碳酸氢钠');
  eq(f('小苏打').对象, '碳酸氢钠', '36.11 小苏打命中碳酸氢钠');
  eq(f('焰色试验').对象, '焰色试验', '36.12 焰色命中焰色试验');
  eq(f('侯德榜').对象, '侯德榜和侯氏制碱法', '36.13 侯德榜命中');
  eq(f('侯氏制碱法').对象, '侯德榜和侯氏制碱法', '36.14 侯氏制碱法命中');
  eq(f('氯化钠').对象, '氯化钠', '36.15 氯化钠命中氯化钠');
  eq(f('钠').对象, '钠单质', '36.16 钠兜底命中钠单质');
  eq(f('金属钠').对象, '钠单质', '36.17 金属钠命中钠单质');
  has(f('过氧化钠').判据, '2Na2O2 + 2CO2', '36.18 过氧化钠判据提与 CO2 反应');
  has(f('碳酸氢钠').判据, '2NaHCO3', '36.19 碳酸氢钠判据提分解');
  has(f('焰色试验').判据, '蓝色钴玻璃', '36.20 焰色判据提蓝色钴玻璃');
  has(f('钠').注意, '煤油', '36.21 钠注意提煤油');

  const g = M.chlorineOf;
  eq(g('次氯酸钠').对象, '次氯酸钠', '36.22 次氯酸钠命中');
  eq(g('NaClO').对象, '次氯酸钠', '36.23 NaClO 命中次氯酸钠');
  eq(g('次氯酸').对象, '次氯酸', '36.24 次氯酸不被次氯酸钠抢走');
  eq(g('HClO').对象, '次氯酸', '36.25 HClO 命中次氯酸');
  eq(g('次氯酸钙').对象, '次氯酸钙', '36.26 次氯酸钙命中');
  eq(g('Ca(ClO)2').对象, '次氯酸钙', '36.27 Ca(ClO)2 命中次氯酸钙');
  eq(g('漂白粉').对象, '漂白粉', '36.28 漂白粉命中漂白粉');
  eq(g('漂白液').对象, '漂白液', '36.29 漂白液命中漂白液');
  eq(g('氯水').对象, '氯水', '36.30 氯水命中氯水');
  eq(g('氯离子').对象, '氯离子', '36.31 氯离子命中氯离子');
  eq(g('Cl-').对象, '氯离子', '36.32 Cl- 命中氯离子');
  eq(g('盐酸').对象, '盐酸', '36.33 盐酸命中盐酸');
  eq(g('HCl').对象, '盐酸', '36.34 HCl 命中盐酸');
  eq(g('氯化钠').对象, '氯化钠', '36.35 氯化钠命中氯化钠');
  eq(g('二氧化锰').对象, '氯气的实验室制法', '36.36 二氧化锰命中实验室制法');
  eq(g('氯气').对象, '氯气', '36.37 氯气命中氯气');
  eq(g('Cl2').对象, '氯气', '36.38 Cl2 命中氯气');
  has(g('漂白粉').注意, '不含氯气分子', '36.39 漂白粉注意提不含氯气分子');
  has(g('氯离子').判据, 'AgCl', '36.40 氯离子判据提 AgCl');
  has(g('氯水').判据, 'HClO', '36.41 氯水判据提 HClO');

  const h = M.moleOf;
  eq(h('物质的量浓度').对象, '物质的量浓度', '36.42 物质的量浓度命中');
  eq(h('cB').对象, '物质的量浓度', '36.43 cB 命中物质的量浓度');
  eq(h('物质的量').对象, '物质的量', '36.44 物质的量不被浓度抢走');
  eq(h('摩尔质量').对象, '摩尔质量', '36.45 摩尔质量命中');
  eq(h('气体摩尔体积').对象, '气体摩尔体积', '36.46 气体摩尔体积命中');
  eq(h('Vm').对象, '气体摩尔体积', '36.47 Vm 命中气体摩尔体积');
  eq(h('阿伏加德罗常数').对象, '阿伏加德罗常数', '36.48 阿伏加德罗常数命中');
  eq(h('容量瓶').对象, '容量瓶', '36.49 容量瓶命中容量瓶');
  eq(h('稀释').对象, '溶液的稀释', '36.50 稀释命中溶液的稀释');
  eq(h('配制溶液').对象, '配制一定物质的量浓度的溶液', '36.51 配制溶液命中');
  has(h('物质的量浓度').公式, 'cB = nB / V', '36.52 浓度公式逐字');
  has(h('气体摩尔体积').注意, '24.5', '36.53 气体摩尔体积注意提 24.5');
  has(h('容量瓶').注意, '漏水', '36.54 容量瓶注意提漏水');
  has(h('物质的量').公式, 'n = N / NA', '36.55 物质的量公式含 N/NA');

  const c = M.compareOf;
  eq(c('碳酸钠和碳酸氢钠').对象, '碳酸钠与碳酸氢钠的对比', '36.56 碳酸盐对比命中');
  eq(c('氧化钠与过氧化钠').对象, '氧化钠与过氧化钠的对比', '36.57 钠的氧化物对比命中');
  eq(c('氯气和氯水').对象, '氯气与氯水的对比', '36.58 氯气氯水对比命中');
  eq(c('摩尔质量与相对分子质量').对象, '摩尔质量与相对分子质量的对比', '36.59 摩尔质量对比命中');
  eq(c('气体摩尔体积和摩尔体积').对象, '气体摩尔体积与摩尔体积的对比', '36.60 摩尔体积对比命中');
  eq(c('钠和钾的焰色').对象, '钠与钾的焰色对比', '36.61 焰色对比命中');
  has(c('碳酸钠和碳酸氢钠').差异, '热稳定性', '36.62 碳酸盐对比提热稳定性');
  has(c('氧化钠与过氧化钠').差异, '淡黄色', '36.63 钠的氧化物对比提淡黄色');
  has(c('氯气和氯水').差异, '混合物', '36.64 氯气氯水对比提混合物');
  has(c('钠和钾的焰色').注意, '元素的性质', '36.65 焰色对比提元素的性质');

  const e = M.expOf;
  eq(e('实验 2-1').实验, '实验 2-1 钠的切割与表面变化', '36.66 实验2-1 精确命中');
  eq(e('实验 2-10').实验, '实验 2-10 配制 100 mL 1.00 mol/L NaCl 溶液', '36.67 实验2-10 不被 2-1 抢走');
  eq(e('实验活动 1').实验, '实验活动 1 配制一定物质的量浓度的溶液', '36.68 实验活动1 命中');
  eq(e('焰色试验').实验, '实验 2-6 焰色试验', '36.69 用名称命中实验2-6');
  eq(e('氯离子的检验').实验, '实验 2-9 氯离子的检验', '36.70 用名称命中实验2-9');
  has(e('实验 2-8').注意, '有毒', '36.71 实验2-8 注意提有毒');
  has(e('实验 2-5').操作, '加热', '36.72 实验2-5 操作提加热');

  const L = M.layerOf;
  eq(L('钠层').层, '钠层', '36.73 钠层命中钠层');
  eq(L('氯层').层, '氯层', '36.74 氯层命中氯层');
  eq(L('计量层').层, '计量层', '36.75 计量层命中计量层');
  eq(L('钠').层, '钠层', '36.76 钠归钠层');
  eq(L('过氧化钠').层, '钠层', '36.77 过氧化钠归钠层');
  eq(L('碳酸氢钠').层, '钠层', '36.78 碳酸氢钠归钠层');
  eq(L('氯气').层, '氯层', '36.79 氯气归氯层');
  eq(L('次氯酸').层, '氯层', '36.80 次氯酸归氯层');
  eq(L('漂白粉').层, '氯层', '36.81 漂白粉归氯层');
  eq(L('物质的量').层, '计量层', '36.82 物质的量归计量层');
  eq(L('摩尔质量').层, '计量层', '36.83 摩尔质量归计量层');
  eq(L('容量瓶').层, '计量层', '36.84 容量瓶归计量层');
  eq(L('氧化物').层, null, '36.85 氧化物不在本章三层内');
  eq(L('量子力学').层, null, '36.86 未命中层为 null');
  has(L('钠层').边界, '不管氯', '36.87 钠层边界提不管氯');
  has(L('计量层').边界, '不管具体物质', '36.88 计量层边界提不管具体物质');
}

/* ===== 板块 37 六函数对撞 ===== */
{
  eq(M.sodiumOf('氯化钠').对象, '氯化钠', '37.1 sodiumOf 认得氯化钠');
  eq(M.chlorineOf('氯化钠').对象, '氯化钠', '37.2 chlorineOf 也认得氯化钠');
  eq(M.sodiumOf('氯气').对象, null, '37.3 sodiumOf 不认氯气');
  eq(M.chlorineOf('氯').对象, '氯气', '37.4 chlorineOf 含氯兜底');
  eq(M.layerOf('氯化钠').层, '钠层', '37.5 氯化钠归钠层');
  eq(M.moleOf('氯化钠').对象, null, '37.6 moleOf 不认氯化钠');
  eq(M.sodiumOf('物质的量').对象, null, '37.7 sodiumOf 不认物质的量');
  eq(typeof M.expOf('量子力学').说明, 'string', '37.8 expOf 未命中含说明');
  eq(M.trapOf('氯气是黄绿色气体').a, '对', '37.9 trapOf 认得氯气颜色');
  eq(M.trapOf('氯气是无色气体').a, '错', '37.10 trapOf 认得氯气无色的错误');
  eq(M.trapOf('物质的量是一个单位').a, '错', '37.11 trapOf 认得物质的量单位的错误');
  eq(M.trapOf('容量瓶是细颈、梨形的平底玻璃瓶').a, '对', '37.12 trapOf 认得容量瓶构造');
}

/* ===== 板块 38 全库字段集合 ===== */
{
  const all = new Set();
  for (const name of Object.keys(FNS)) {
    const r = M[name]('量子力学');
    for (const k of Object.keys(r)) all.add(k);
  }
  eq(all.size, 14, '38.1 六函数字段并集 14 个');
  eq([...all].sort().join(','), '公式,判据,实验,对比项,对象,层,差异,操作,是什么,核心问题,注意,现象或结论,说明,边界'.split(',').sort().join(','), '38.2 字段并集逐字');
  ok(all.has('说明'), '38.3 含保留键说明');
  for (const name of Object.keys(FNS)) {
    const flds = FNS[name];
    eq(flds.length, 4, `38.4 ${name} 四个业务字段`);
    ok(!flds.includes('说明'), `38.5 ${name} 业务字段不含说明`);
  }
  const uniq = new Set(Object.values(FNS).flat());
  eq(uniq.size, 13, '38.6 六个函数共 13 个不同业务字段');
}

/* ===== 板块 39 TRAPS 基本 ===== */
{
  const R = M.TRAPS;
  arr(R, '39.1 TRAPS 是非空数组');
  eq(R.length, 300, '39.2 共三百条');
  eq(R.filter((t) => t.a === '对').length, 205, '39.3 二百零五条对');
  eq(R.filter((t) => t.a === '错').length, 95, '39.4 九十五条错');
  ok(R.every((t) => t.ok === (t.a === '对')), '39.5 ok 与 a 一致');
  ok(R.every((t) => Object.keys(t).sort().join(',') === 'a,ok,q,why'), '39.6 字段集合固定');
  ok(R.every((t) => t.a === '对' || t.a === '错'), '39.7 a 只有对错两值');
  ok(R.every((t) => typeof t.why === 'string' && t.why.length >= 6), '39.8 why 均不少于 6 字符');
  ok(R.every((t) => typeof t.q === 'string' && t.q.length >= 4), '39.9 题干均不少于 4 字符');
  ok(R.every((t) => !/['\\]/.test(t.q) && !/['\\]/.test(t.why)), '39.10 题干与 why 无单引号反斜杠');
  const qs = R.map((t) => NQ(t.q));
  eq(new Set(qs).size, 300, '39.11 三百条题干全唯一');
}

/* ===== 板块 40 TRAPS 内容覆盖 ===== */
{
  const R = M.TRAPS;
  const hit = (sub) => R.filter((t) => t.q.includes(sub)).length;
  ok(hit('钠') > 20, '40.1 含钠的题干超过 20 条');
  ok(hit('氯') > 20, '40.2 含氯的题干超过 20 条');
  ok(hit('物质的量') > 10, '40.3 含物质的量的题干超过 10 条');
  ok(hit('容量瓶') > 5, '40.4 含容量瓶的题干超过 5 条');
  ok(hit('摩尔') > 5, '40.5 含摩尔的题干超过 5 条');
  ok(hit('焰色') > 3, '40.6 含焰色的题干超过 3 条');
  ok(hit('碳酸') > 5, '40.7 含碳酸的题干超过 5 条');
  ok(hit('过氧化钠') > 3, '40.8 含过氧化钠的题干超过 3 条');
  ok(hit('次氯酸') > 3, '40.9 含次氯酸的题干超过 3 条');
  ok(hit('漂白') > 3, '40.10 含漂白的题干超过 3 条');
  ok(hit('阿伏加德罗') > 2, '40.11 含阿伏加德罗的题干超过 2 条');
  ok(hit('气体摩尔体积') > 2, '40.12 含气体摩尔体积的题干超过 2 条');
  ok(hit('标准状况') > 3, '40.13 含标准状况的题干超过 3 条');
  ok(hit('稀释') > 1, '40.14 含稀释的题干超过 1 条');
  ok(hit('侯氏') + hit('侯德榜') > 1, '40.15 含侯氏制碱的题干超过 1 条');
  const layers = [
    R.filter((t) => /钠|Na|碳酸|过氧化|焰色|侯/.test(t.q)).length,
    R.filter((t) => /氯|Cl|次氯酸|漂白|盐酸|氯化/.test(t.q)).length,
    R.filter((t) => /物质的量|摩尔|mol|容量瓶|稀释|阿伏加德罗/.test(t.q)).length,
  ];
  ok(layers[0] >= 60, '40.16 钠层题干至少 60 条');
  ok(layers[1] >= 50, '40.17 氯层题干至少 50 条');
  ok(layers[2] >= 50, '40.18 计量层题干至少 50 条');
}

/* ===== 板块 41 trapOf 三级匹配 ===== */
{
  const R = M.TRAPS;
  eq(M.trapOf(''), null, '41.1 空串 → null');
  eq(M.trapOf(null), null, '41.2 null → null');
  eq(M.trapOf(undefined), null, '41.3 undefined → null');
  eq(M.trapOf('   '), null, '41.4 纯空白 → null');
  eq(M.trapOf('量子力学与广义相对论'), null, '41.5 未命中 → null');
  let selfHit = 0;
  let selfWrong = 0;
  for (const t of R) {
    const r = M.trapOf(t.q);
    if (r && NQ(r.q) === NQ(t.q)) selfHit++;
    else selfWrong++;
  }
  eq(selfHit, 300, '41.6 三百条题干全部自命中');
  eq(selfWrong, 0, '41.7 无一条自命中错位');
  const sp = M.trapOf('  氯气是黄绿色气体  ');
  ok(sp !== null && sp.a === '对', '41.8 前后空白不影响匹配');
  const sp2 = M.trapOf('氯 气 是 黄 绿 色 气 体');
  ok(sp2 !== null && sp2.a === '对', '41.9 中间空白不影响匹配');
  const long = M.trapOf('氯气是黄绿色气体，这是它的物理性质之一，需要记住');
  ok(long !== null, '41.10 题干被包含时仍能命中');
  eq(M.trapOf('容量瓶是细颈、梨形的平底玻璃瓶').a, '对', '41.11 顿号题干命中');
}

/* ===== 板块 42 aInferred 配对 ===== */
{
  const groups = ['TOPIC1_EXERCISES', 'TOPIC2_EXERCISES', 'TOPIC3_EXERCISES', 'REVIEW_EXERCISES'];
  let withA = 0;
  let bad = 0;
  for (const g of groups) {
    for (const e of M[g]) {
      const hasA = 'aInferred' in e;
      const hasF = 'aInferredFlag' in e;
      if (hasA !== hasF) bad++;
      if (hasA) {
        withA++;
        if (typeof e.aInferred !== 'string' || e.aInferred.length < 6) bad++;
        if (e.aInferredFlag !== true) bad++;
      }
    }
  }
  eq(bad, 0, '42.1 aInferred 与 aInferredFlag 全部配对且有效');
  ok(withA >= 10, '42.2 至少十条题带 aInferred');
  eq(M.UNIT_SKELETON.aInferredFlag, true, '42.3 UNIT_SKELETON 带 aInferredFlag');
  str(M.UNIT_SKELETON.aInferred, '42.4 UNIT_SKELETON.aInferred 是字符串');
}

/* ===== 板块 43 caveat 全覆盖 ===== */
{
  const consts = Object.keys(M).filter((k) => !['sodiumOf', 'chlorineOf', 'moleOf', 'compareOf', 'expOf', 'layerOf', 'trapOf', 'TRAPS'].includes(k));
  let noCaveat = [];
  for (const k of consts) {
    const v = M[k];
    if (Array.isArray(v)) continue;
    if (!('caveat' in v)) { noCaveat.push(k); continue; }
    if (typeof v.caveat !== 'string' || v.caveat.length <= 10) noCaveat.push(k + '(短)');
  }
  eq(noCaveat.join(','), '', '43.1 所有对象常量都有有效 caveat');
  const groups = ['TOPIC1_EXERCISES', 'TOPIC2_EXERCISES', 'TOPIC3_EXERCISES', 'REVIEW_EXERCISES'];
  let bad = [];
  for (const g of groups) {
    for (const e of M[g]) {
      if (typeof e.caveat !== 'string' || e.caveat.length <= 10) bad.push(`${g}-${e.no}`);
    }
  }
  eq(bad.join(','), '', '43.2 所有习题都有有效 caveat');
}

/* ===== 板块 44 常量对账 ===== */
{
  const FNSK = ['sodiumOf', 'chlorineOf', 'moleOf', 'compareOf', 'expOf', 'layerOf', 'trapOf', 'TRAPS'];
  const consts = Object.keys(M).filter((k) => !FNSK.includes(k)).sort();
  eq(consts.length, 34, '44.1 三十四个常量');
  const want = [
    'BLEACH', 'CARBONATE', 'CHLORINE_ELEMENT', 'CHLORINE_USE', 'CHLORINE_WATER', 'CL2_LAB',
    'CL_DISCOVERY', 'CL_ION_TEST', 'CL_VALENCE', 'CONCEPT_MAP', 'DILUTION', 'EXPERIMENTS',
    'FLAME_TEST', 'HISTORY_CARDS', 'HOU_DEBANG', 'MEASURE_RELATIONS', 'MOLAR_CONC',
    'MOLAR_MASS', 'MOLAR_VOLUME', 'MOLE', 'REVIEW_EXERCISES', 'SODIUM_ELEMENT',
    'SODIUM_OXIDE', 'SODIUM_TRANSFORM', 'SODIUM_USE', 'SOLUTION_PREP', 'TOPIC1_EXERCISES',
    'TOPIC1_KNOW', 'TOPIC2_EXERCISES', 'TOPIC2_KNOW', 'TOPIC3_EXERCISES', 'TOPIC3_KNOW',
    'UNIT_OPENING', 'UNIT_SKELETON',
  ].sort();
  eq(consts.join(','), want.join(','), '44.2 常量清单逐字对账');
  eq(Object.keys(M).length, 42, '44.3 共四十二个导出');
  eq(Object.keys(M).filter((k) => typeof M[k] === 'function').length, 7, '44.4 七个函数');
  eq(Object.keys(M).filter((k) => Array.isArray(M[k])).length, 5, '44.5 五个数组常量');
}

/* ===== 板块 45 三层归属 ===== */
{
  const L = M.UNIT_SKELETON.layers;
  eq(L.length, 3, '45.1 三层');
  const sod = ['SODIUM_ELEMENT', 'SODIUM_OXIDE', 'CARBONATE', 'FLAME_TEST', 'HOU_DEBANG', 'SODIUM_TRANSFORM', 'SODIUM_USE', 'TOPIC1_KNOW', 'TOPIC1_EXERCISES'];
  const chl = ['CHLORINE_ELEMENT', 'CHLORINE_WATER', 'BLEACH', 'CL2_LAB', 'CL_ION_TEST', 'CL_DISCOVERY', 'CHLORINE_USE', 'TOPIC2_KNOW', 'TOPIC2_EXERCISES', 'CL_VALENCE'];
  const mea = ['MOLE', 'MOLAR_MASS', 'MOLAR_VOLUME', 'MOLAR_CONC', 'SOLUTION_PREP', 'DILUTION', 'MEASURE_RELATIONS', 'TOPIC3_KNOW', 'TOPIC3_EXERCISES'];
  eq(sod.length, 9, '45.2 钠层九个常量');
  eq(chl.length, 10, '45.3 氯层十个常量');
  eq(mea.length, 9, '45.4 计量层九个常量');
  eq(sod.length + chl.length + mea.length + 6, 34, '45.5 三层加公共六常量等于三十四');
  for (const k of sod) ok(M[k] !== undefined, `45.6 钠层常量 ${k} 存在`);
  for (const k of chl) ok(M[k] !== undefined, `45.7 氯层常量 ${k} 存在`);
  for (const k of mea) ok(M[k] !== undefined, `45.8 计量层常量 ${k} 存在`);
  for (const k of ['UNIT_OPENING', 'UNIT_SKELETON', 'CONCEPT_MAP', 'EXPERIMENTS', 'HISTORY_CARDS', 'REVIEW_EXERCISES']) {
    ok(M[k] !== undefined, `45.9 公共常量 ${k} 存在`);
  }
}

/* ===== 板块 46 整体覆盖 ===== */
{
  const E = [...M.TOPIC1_EXERCISES, ...M.TOPIC2_EXERCISES, ...M.TOPIC3_EXERCISES, ...M.REVIEW_EXERCISES];
  eq(E.length, 36, '46.1 全章共三十六题');
  const types = new Set(E.map((e) => e.type));
  ok(types.size >= 4, '46.2 题型至少四种');
  ok(types.has('选择'), '46.3 含选择题');
  ok(types.has('计算'), '46.4 含计算题');
  ok(types.has('简答'), '46.5 含简答题');
  const lens = E.map((e) => NQ(e.stem).length);
  ok(Math.min(...lens) >= 10, '46.6 最短题干不少于 10 字');
  ok(Math.max(...lens) > 100, '46.7 最长题干超过 100 字');
  eq(M.EXPERIMENTS.列表.length, 11, '46.8 十一个实验');
  eq(M.HISTORY_CARDS.资料卡片.length, 4, '46.9 四张资料卡片');
  eq(M.UNIT_SKELETON.layers.length, 3, '46.10 三层');
  eq(M.TRAPS.length, 300, '46.11 三百条判断题');
  eq(M.MEASURE_RELATIONS.四式.length, 4, '46.12 四个计量关系式');
}

/* ===== 板块 47 与第一章的接口一致性 ===== */
{
  const f = M.ionOf;
  if (f) {
    eq(Object.keys(f('量子力学')).length, 5, '47.1 第一章 ionOf 同样 5 键');
  }
  eq(Object.keys(M.layerOf('量子力学')).length, 5, '47.2 layerOf 未命中 5 键');
  eq(Object.keys(M.layerOf('钠层')).length, 4, '47.3 layerOf 命中 4 键');
  eq(Object.keys(M.expOf('实验 2-1')).length, 4, '47.4 expOf 命中 4 键');
  eq(Object.keys(M.sodiumOf('钠')).length, 4, '47.5 sodiumOf 命中 4 键');
  eq(Object.keys(M.moleOf('物质的量')).length, 4, '47.6 moleOf 命中 4 键');
  eq(Object.keys(M.compareOf('氯气和氯水')).length, 4, '47.7 compareOf 命中 4 键');
}

/* ===== 板块 48 汇总输出 ===== */
const total = pass + fails.length;
console.log('必修1 第二章 海水中的重要元素——钠和氯 测试层：' + pass + ' / ' + total + ' 通过');
if (fails.length) {
  console.log('失败 ' + fails.length + ' 条：');
  for (const f of fails) console.log('  ✗ ' + f);
  process.exit(1);
} else {
  console.log('全部通过 ✔');
}
