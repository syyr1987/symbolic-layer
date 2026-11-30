/* 化学 必修1 第一章 物质及其变化 —— 测试层
   覆盖：34 个常量 + 7 个业务函数 + 300 条判断题
   约定：空输入 → null；匹配成功 → 4 个业务字段；未匹配 → 4 null + 说明 共 5 键 */

import * as M from './chem_g1_u1.mjs';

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
  obj(U, '1.1 是对象');
  eq(Object.keys(U).sort().join(','), '主线,位置,册,单元,课题,caveat'.split(',').sort().join(','), '1.2 键集合');
  eq(U.单元, '第一章 物质及其变化', '1.3 单元名');
  eq(U.册, '必修1', '1.4 册名');
  eq(U.课题.length, 3, '1.5 三个课题');
  eq(U.课题[0], '第一节 物质的分类及转化', '1.6 第一节名');
  eq(U.课题[1], '第二节 离子反应', '1.7 第二节名');
  eq(U.课题[2], '第三节 氧化还原反应', '1.8 第三节名');
  str(U.主线, '1.9 主线非空');
  has(U.主线, '分好类', '1.10 主线提分好类');
  has(U.主线, '上亿种物质', '1.10b 主线提上亿种物质');
  has(U.主线, '离子', '1.11 主线提离子');
  has(U.主线, '电子', '1.12 主线提电子');
  str(U.位置, '1.13 位置非空');
  has(U.位置, '初中', '1.14 位置提初中');
  ok(U.caveat.length > 10, '1.15 caveat 超过 10 字');
}

/* ===== 板块 2 UNIT_SKELETON ===== */
{
  const S = M.UNIT_SKELETON;
  obj(S, '2.1 是对象');
  eq(S.单元, '第一章 物质及其变化', '2.2 单元名一致');
  eq(S.layers.length, 3, '2.3 三层');
  eq(S.layers.map((l) => l.name).join(','), '分类层,离子层,氧化层', '2.4 三层名');
  for (const l of S.layers) {
    eq(Object.keys(l).sort().join(','), 'name,判据,边界,核心问题'.split(',').sort().join(','), `2.5 ${l.name} 键集合`);
    eq(l.name.length, 3, `2.6 ${l.name} 层名三字`);
    str(l.核心问题, `2.7 ${l.name} 核心问题非空`);
    str(l.判据, `2.8 ${l.name} 判据非空`);
    str(l.边界, `2.9 ${l.name} 边界非空`);
    has(l.核心问题, '？', `2.10 ${l.name} 核心问题带问号`);
  }
  has(S.layers[0].核心问题, '怎么分', '2.11 分类层问怎么分');
  has(S.layers[0].判据, '同素异形体', '2.12 分类层判据提同素异形体');
  has(S.layers[1].核心问题, '导电', '2.13 离子层问导电');
  has(S.layers[1].判据, '电解质', '2.14 离子层判据提电解质');
  has(S.layers[2].核心问题, '电子', '2.15 氧化层问电子');
  has(S.layers[2].判据, '化合价', '2.16 氧化层判据提化合价');
  has(S.layers[0].边界, '离子', '2.17 分类层边界排除离子');
  has(S.layers[1].边界, '化合价', '2.18 离子层边界排除化合价');
  has(S.layers[2].边界, '电子', '2.19 氧化层边界只谈电子');
  str(S.oneLine, '2.20 一句话非空');
  str(S.aInferred, '2.21 aInferred 非空');
  eq(S.aInferredFlag, true, '2.22 aInferredFlag 为 true');
  ok(S.caveat.length > 10, '2.23 caveat 超过 10 字');
}

/* ===== 板块 3 CONCEPT_MAP ===== */
{
  const C = M.CONCEPT_MAP;
  obj(C, '3.1 是对象');
  eq(C.对象, '整理与提升', '3.2 对象名');
  eq(Object.keys(C).length, 7, '3.3 七个键');
  obj(C.一分类, '3.4 一分类是对象');
  eq(C.一分类.标题, '一、物质的分类', '3.5 一分类标题');
  eq(C.一分类.任务.length, 2, '3.6 一分类两个任务');
  has(C.一分类.任务[0], '组成和性质', '3.7 任务1提组成和性质');
  has(C.一分类.任务[1], '直径', '3.8 任务2提直径');
  has(C.一分类.空, '1 nm', '3.9 空提 1 nm');
  has(C.一分类.空, '100 nm', '3.10 空提 100 nm');
  obj(C.二反应分类, '3.11 二反应分类是对象');
  eq(C.二反应分类.角度.length, 3, '3.12 三个分类角度');
  has(C.二反应分类.角度.join('|'), '电子转移', '3.13 角度提电子转移');
  has(C.二反应分类.空, '氧化还原反应', '3.14 空提氧化还原');
  obj(C.三转化, '3.15 三转化是对象');
  has(C.三转化.单质到盐, '碱性氧化物', '3.16 转化链提碱性氧化物');
  has(C.三转化.单质到盐, '酸性氧化物', '3.17 转化链提酸性氧化物');
  obj(C.四离子, '3.18 四离子是对象');
  has(C.四离子.宏观现象, 'NaCl', '3.19 宏观现象提 NaCl');
  has(C.四离子.微观实质, '电离', '3.20 微观实质提电离');
  has(C.四离子.两个方程式, 'Ba2+', '3.21 方程式提 Ba2+');
  obj(C.五氧化还原, '3.22 五氧化还原是对象');
  eq(C.五氧化还原.概念发展.length, 3, '3.23 概念发展三阶段');
  has(C.五氧化还原.概念发展[0], '得氧', '3.24 阶段1得氧失氧');
  has(C.五氧化还原.概念发展[1], '化合价', '3.25 阶段2化合价');
  has(C.五氧化还原.概念发展[2], '电子转移', '3.26 阶段3电子转移');
  has(C.五氧化还原.氧化剂, '还原', '3.27 氧化剂被还原');
  has(C.五氧化还原.还原剂, '氧化', '3.28 还原剂被氧化');
  ok(C.caveat.length > 10, '3.29 caveat 超过 10 字');
  has(C.caveat, '非教材原文', '3.30 caveat 声明非原文');
}

/* ===== 板块 4 TOPIC1_KNOW ===== */
{
  const K = M.TOPIC1_KNOW;
  obj(K, '4.1 是对象');
  eq(K.课题, '第一节 物质的分类及转化', '4.2 课题名');
  arr(K.items, '4.3 items 非空数组');
  eq(K.items.length, 4, '4.4 四条结论');
  for (const it of K.items) str(it, '4.5 每条结论非空');
  has(K.items[0], '组成和性质', '4.6 第1条提组成和性质');
  has(K.items[1], '同素异形体', '4.7 第2条提同素异形体');
  has(K.items[2], '丁达尔效应', '4.8 第3条提丁达尔效应');
  has(K.items[3], '元素在化学变化中不会改变', '4.9 第4条提元素不改变');
  ok(K.caveat.length > 10, '4.10 caveat 超过 10 字');
}

/* ===== 板块 5 SUBSTANCE_CLASS ===== */
{
  const S = M.SUBSTANCE_CLASS;
  obj(S, '5.1 是对象');
  eq(Object.keys(S).length, 12, '5.2 十二个键');
  eq(S.对象, '物质的分类', '5.3 对象名');
  str(S.目的, '5.4 目的非空');
  has(S.目的, '组成', '5.5 目的提组成');
  has(S.目的, '结构', '5.6 目的提结构');
  has(S.目的, '性质', '5.7 目的提性质');
  has(S.目的, '用途', '5.8 目的提用途');
  has(S.组成分类, '元素组成', '5.9 组成分类提元素组成');
  has(S.树状, '树状分类法', '5.10 树状分类法');
  has(S.树状, '组成', '5.11 树状按组成');
  has(S.交叉, 'Na2CO3', '5.12 交叉提 Na2CO3');
  has(S.交叉, '钠盐', '5.13 交叉提钠盐');
  has(S.交叉, '碳酸盐', '5.14 交叉提碳酸盐');
  has(S.性质分类, '酸性氧化物', '5.15 性质分类提酸性氧化物');
  has(S.性质分类, '碱性氧化物', '5.16 性质分类提碱性氧化物');
  has(S.经验规律, '大多数非金属氧化物', '5.17 经验规律提非金属');
  has(S.经验规律, '大多数金属氧化物', '5.18 经验规律提金属');
  has(S.其他依据, '结构', '5.19 其他依据提结构');
  has(S.分类定义, '共同点和差异点', '5.20 分类定义');
  has(S.分类作用, '本质特征', '5.21 分类作用提本质特征');
  has(S.标准可变, '标准', '5.22 标准可变提标准');
  has(S.标准可变, '微观', '5.23 标准可变提微观');
  ok(S.caveat.length > 10, '5.24 caveat 超过 10 字');
  has(S.caveat, '图', '5.25 caveat 提图');
}

/* ===== 板块 6 ALLOTROPE ===== */
{
  const A = M.ALLOTROPE;
  obj(A, '6.1 是对象');
  eq(Object.keys(A).length, 6, '6.2 六个键');
  eq(A.对象, '同素异形体', '6.3 对象名');
  has(A.定义, '同一种元素', '6.4 定义提同一种元素');
  has(A.定义, '性质不同', '6.5 定义提性质不同');
  has(A.定义, '单质', '6.6 定义提单质');
  has(A.碳, '金刚石', '6.7 碳提金刚石');
  has(A.碳, '石墨', '6.8 碳提石墨');
  has(A.碳, 'C60', '6.9 碳提 C60');
  has(A.氧, '臭氧', '6.10 氧提臭氧');
  has(A.氧, 'O3', '6.11 氧提 O3');
  has(A.前提, '单质', '6.12 前提提单质');
  has(A.前提, '化合物', '6.13 前提排除化合物');
  ok(A.caveat.length > 10, '6.14 caveat 超过 10 字');
}

/* ===== 板块 7 OXIDE_CLASS ===== */
{
  const O = M.OXIDE_CLASS;
  obj(O, '7.1 是对象');
  eq(Object.keys(O).length, 6, '7.2 六个键');
  eq(O.对象, '酸性氧化物与碱性氧化物', '7.3 对象名');
  has(O.酸性, 'CO2', '7.4 酸性提 CO2');
  has(O.酸性, 'SO3', '7.5 酸性提 SO3');
  has(O.酸性, '与碱反应生成盐和水', '7.6 酸性判据');
  has(O.碱性, 'CaO', '7.7 碱性提 CaO');
  has(O.碱性, 'MgO', '7.8 碱性提 MgO');
  has(O.碱性, '与酸反应生成盐和水', '7.9 碱性判据');
  has(O.经验规律, '大多数', '7.10 经验规律提大多数');
  has(O.注意, '大多数', '7.11 注意提大多数');
  has(O.注意, '例外', '7.12 注意提例外');
  ok(O.caveat.length > 10, '7.13 caveat 超过 10 字');
}

/* ===== 板块 8 DISPERSION ===== */
{
  const D = M.DISPERSION;
  obj(D, '8.1 是对象');
  eq(Object.keys(D).length, 10, '8.2 十个键');
  eq(D.对象, '分散系', '8.3 对象名');
  has(D.定义, '混合物', '8.4 定义提混合物');
  has(D.定义, '粒子形式分散', '8.5 定义提粒子形式分散');
  has(D.分散质, '被分散成粒子', '8.6 分散质定义');
  has(D.分散剂, '另一种物质', '8.7 分散剂定义');
  has(D.溶液, '溶质是分散质', '8.8 溶液提溶质是分散质');
  has(D.溶液, '溶剂是分散剂', '8.9 溶液提溶剂是分散剂');
  has(D.浊液, '小液滴', '8.10 浊液提小液滴');
  has(D.浊液, '固体小颗粒', '8.11 浊液提固体小颗粒');
  has(D.分类判据, '直径', '8.12 分类判据提直径');
  has(D.三类, '小于 1 nm', '8.13 三类提小于 1 nm');
  has(D.三类, '大于 100 nm', '8.14 三类提大于 100 nm');
  has(D.三类, '1~100 nm', '8.15 三类提 1~100 nm');
  has(D.共同点, '混合物', '8.16 共同点提混合物');
  ok(D.caveat.length > 10, '8.17 caveat 超过 10 字');
}

/* ===== 板块 9 COLLOID_CLASS ===== */
{
  const C = M.COLLOID_CLASS;
  obj(C, '9.1 是对象');
  eq(Object.keys(C).length, 7, '9.2 七个键');
  eq(C.对象, '胶体的分类', '9.3 对象名');
  has(C.判据, '分散剂', '9.4 判据提分散剂');
  has(C.液溶胶, '液体', '9.5 液溶胶提液体');
  has(C.液溶胶, 'Fe(OH)3', '9.6 液溶胶提 Fe(OH)3');
  has(C.气溶胶, '气体', '9.7 气溶胶提气体');
  has(C.气溶胶, '雾', '9.8 气溶胶提雾');
  has(C.固溶胶, '固体', '9.9 固溶胶提固体');
  has(C.固溶胶, '玻璃', '9.10 固溶胶提玻璃');
  has(C.外观, '透明', '9.11 外观提透明');
  has(C.外观, '丁达尔效应', '9.12 外观提丁达尔效应');
  ok(C.caveat.length > 10, '9.13 caveat 超过 10 字');
}

/* ===== 板块 10 TYNDALL ===== */
{
  const T = M.TYNDALL;
  obj(T, '10.1 是对象');
  eq(Object.keys(T).length, 9, '10.2 九个键');
  eq(T.对象, '丁达尔效应', '10.3 对象名');
  has(T.实验, 'FeCl3', '10.4 实验提 FeCl3');
  has(T.实验, '饱和', '10.5 实验提饱和');
  has(T.实验, '5~6 滴', '10.6 实验提 5~6 滴');
  has(T.实验, '红褐色', '10.7 实验提红褐色');
  has(T.现象, '通路', '10.8 现象提通路');
  has(T.现象, 'CuSO4', '10.9 现象提 CuSO4');
  has(T.定义, '散射', '10.10 定义提散射');
  has(T.用途, '区分胶体和溶液', '10.11 用途提区分');
  has(T.原理, '400~760 nm', '10.12 原理提可见光波长');
  has(T.原理, '小于可见光的波长', '10.13 原理提小于可见光波长');
  has(T.生活实例, '窗隙', '10.14 生活实例提窗隙');
  has(T.生活实例, '放映机', '10.15 生活实例提放映机');
  has(T.发现, '1869', '10.16 发现提 1869');
  has(T.发现, '丁达尔', '10.17 发现提丁达尔');
  ok(T.caveat.length > 10, '10.18 caveat 超过 10 字');
}

/* ===== 板块 11 ACID_BASE_SALT ===== */
{
  const A = M.ACID_BASE_SALT;
  obj(A, '11.1 是对象');
  eq(Object.keys(A).length, 7, '11.2 七个键');
  eq(A.对象, '酸、碱、盐的通性', '11.3 对象名');
  has(A.相似性来源, '相似', '11.4 相似性来源');
  has(A.微观解释, 'H+', '11.5 微观解释提 H+');
  has(A.微观解释, 'OH-', '11.6 微观解释提 OH-');
  has(A.微观解释, '碳酸根离子', '11.7 微观解释提碳酸根');
  arr(A.酸的通性, '11.8 酸的通性非空数组');
  eq(A.酸的通性.length, 4, '11.9 酸的通性四条');
  has(A.酸的通性.join('|'), '活泼金属', '11.10 酸与活泼金属');
  has(A.酸的通性.join('|'), '碱性氧化物', '11.11 酸与碱性氧化物');
  has(A.反应类型, '置换反应', '11.12 反应类型提置换');
  has(A.反应类型, '复分解反应', '11.13 反应类型提复分解');
  has(A.讨论, '反应类型', '11.14 讨论提反应类型');
  ok(A.caveat.length > 10, '11.15 caveat 超过 10 字');
}

/* ===== 板块 12 TRANSFORM ===== */
{
  const T = M.TRANSFORM;
  obj(T, '12.1 是对象');
  eq(Object.keys(T).length, 8, '12.2 八个键');
  eq(T.对象, '物质的转化', '12.3 对象名');
  has(T.基本依据, '元素是不会改变的', '12.4 基本依据提元素不改变');
  has(T.单质到盐, '碱性氧化物', '12.5 单质到盐提碱性氧化物');
  has(T.单质到盐, '酸性氧化物', '12.6 单质到盐提酸性氧化物');
  has(T.钙链, 'Ca', '12.7 钙链提 Ca');
  has(T.钙链, 'CaSO4', '12.8 钙链提 CaSO4');
  has(T.碳链, 'CO2', '12.9 碳链提 CO2');
  has(T.碳链, 'CaCO3', '12.10 碳链提 CaCO3');
  has(T.制碱法, '碱性氧化物与水', '12.11 制碱法提碱性氧化物与水');
  has(T.制碱法, '盐与另一种碱', '12.12 制碱法提盐与碱');
  has(T.图, '图 1-7', '12.13 图注提图 1-7');
  ok(T.caveat.length > 10, '12.14 caveat 超过 10 字');
}

/* ===== 板块 13 INDUSTRY_CHOICE ===== */
{
  const I = M.INDUSTRY_CHOICE;
  obj(I, '13.1 是对象');
  eq(Object.keys(I).length, 6, '13.2 六个键');
  eq(I.对象, '工业制取物质的选择', '13.3 对象名');
  has(I.考虑因素, '原料来源', '13.4 考虑因素提原料来源');
  has(I.考虑因素, '成本', '13.5 考虑因素提成本');
  has(I.考虑因素, '设备', '13.6 考虑因素提设备');
  has(I.制碱实例, '电解饱和食盐水', '13.7 制碱实例提电解');
  has(I.制碱实例, 'Na2O', '13.8 制碱实例提 Na2O');
  has(I.制碱实例, '成本高', '13.9 制碱实例提成本高');
  has(I.历史方法, 'Na2CO3', '13.10 历史方法提 Na2CO3');
  has(I.启示, '成本', '13.11 启示提成本');
  ok(I.caveat.length > 10, '13.12 caveat 超过 10 字');
}

/* ===== 板块 14 TOPIC1_EXERCISES ===== */
{
  const E = M.TOPIC1_EXERCISES;
  arr(E, '14.1 是非空数组');
  eq(E.length, 8, '14.2 八道题');
  for (let i = 0; i < E.length; i++) {
    const e = E[i];
    eq(e.no, i + 1, `14.3 第${i + 1}题编号`);
    ok(typeof e.type === 'string' && e.type.length >= 2, `14.4 第${i + 1}题题型`);
    str(e.stem, `14.5 第${i + 1}题题干`);
    ok(typeof e.answer === 'string' && e.answer.length >= 2, `14.6 第${i + 1}题答案`);
    str(e.why, `14.7 第${i + 1}题解析`);
    ok(e.caveat === undefined || e.caveat.length > 10, `14.8 第${i + 1}题 caveat 合规`);
  }
  has(E[0].answer, 'O3', '14.9 第1题答案提 O3');
  has(E[1].answer, '含氧酸', '14.10 第2题答案提含氧酸');
  has(E[2].answer, '1~100 nm', '14.11 第3题答案提 1~100 nm');
  has(E[3].answer, 'FeCl3', '14.12 第4题答案提 FeCl3');
  has(E[4].answer, 'BaSO4', '14.13 第5题答案提 BaSO4');
  has(E[5].answer, 'Cu(OH)2', '14.14 第6题答案提 Cu(OH)2');
  has(E[6].answer, 'MgCl2', '14.15 第7题答案提 MgCl2');
  has(E[7].answer, 'CaO', '14.16 第8题答案提 CaO');
  eq(E.filter((e) => e.aInferredFlag === true).length, 8, '14.17 八题均标 aInferred');
  for (const e of E) ok(typeof e.aInferred === 'string' && e.aInferred.length > 0, `14.18 第${e.no}题 aInferred 非空字符串`);
}

/* ===== 板块 15 TOPIC2_KNOW ===== */
{
  const K = M.TOPIC2_KNOW;
  obj(K, '15.1 是对象');
  eq(K.课题, '第二节 离子反应', '15.2 课题名');
  arr(K.items, '15.3 items 非空数组');
  eq(K.items.length, 4, '15.4 四条结论');
  for (const it of K.items) str(it, '15.5 每条结论非空');
  has(K.items[0], '电解质', '15.6 第1条提电解质');
  has(K.items[1], '电离方程式', '15.7 第2条提电离方程式');
  has(K.items[2], '离子方程式', '15.8 第3条提离子方程式');
  has(K.items[3], '相同的离子', '15.9 第4条提相同的离子');
  ok(K.caveat.length > 10, '15.10 caveat 超过 10 字');
}

/* ===== 板块 16 ELECTROLYTE ===== */
{
  const E = M.ELECTROLYTE;
  obj(E, '16.1 是对象');
  eq(Object.keys(E).length, 9, '16.2 九个键');
  eq(E.对象, '电解质', '16.3 对象名');
  has(E.实验, '实验 1-2', '16.4 实验编号');
  has(E.实验, '熔融的 NaCl', '16.5 实验提熔融的 NaCl');
  has(E.定义, '水溶液里或熔融状态下', '16.6 定义提两个状态');
  has(E.定义, '化合物', '16.7 定义提化合物');
  has(E.两个条件, '化合物', '16.8 两个条件提化合物');
  has(E.两个条件, '满足其一', '16.9 两个条件提满足其一');
  has(E.导电原因, '电离', '16.10 导电原因提电离');
  has(E.导电原因, '自由移动的离子', '16.11 导电原因提自由移动的离子');
  has(E.熔融态, '克服了离子间的相互作用', '16.12 熔融态提克服相互作用');
  has(E.固体不导电, '不能自由移动', '16.13 固体不导电提不能自由移动');
  has(E.判据, '不一定导电', '16.14 判据提不一定导电');
  has(E.判据, '不一定是电解质', '16.15 判据提不一定是电解质');
  ok(E.caveat.length > 10, '16.16 caveat 超过 10 字');
}

/* ===== 板块 17 CONDUCT ===== */
{
  const C = M.CONDUCT;
  obj(C, '17.1 是对象');
  eq(Object.keys(C).length, 7, '17.2 七个键');
  eq(C.对象, '溶液导电能力强弱', '17.3 对象名');
  has(C.决定因素, '浓度', '17.4 决定因素提浓度');
  has(C.决定因素, '电荷', '17.5 决定因素提电荷');
  has(C.浓度, '离子浓度越大', '17.6 浓度提越大越强');
  has(C.电荷, '电荷越多', '17.7 电荷提越多越强');
  has(C.应用, 'Ba(OH)2', '17.8 应用提 Ba(OH)2');
  has(C.应用, '先减弱后增强', '17.9 应用提先减弱后增强');
  has(C.应用, '恰好完全中和', '17.10 应用提恰好完全中和');
  has(C.辨析, 'BaSO4', '17.11 辨析提 BaSO4');
  has(C.辨析, '仍是电解质', '17.12 辨析提仍是电解质');
  ok(C.caveat.length > 10, '17.13 caveat 超过 10 字');
}

/* ===== 板块 18 IONIZATION ===== */
{
  const I = M.IONIZATION;
  obj(I, '18.1 是对象');
  eq(Object.keys(I).length, 8, '18.2 八个键');
  eq(I.对象, '电离与电离方程式', '18.3 对象名');
  has(I.定义, '自由移动的离子的过程', '18.4 定义提过程');
  has(I.NaCl水溶液, '水合钠离子', '18.5 NaCl水溶液提水合离子');
  has(I.电离方程式, 'NaCl = Na+ + Cl-', '18.6 电离方程式原文');
  has(I.多元酸, 'H2SO4 = 2H+ + SO4^2-', '18.7 多元酸方程式');
  has(I.书写规则, '左边写电解质的化学式', '18.8 书写规则提左边');
  has(I.书写规则, '电荷守恒', '18.9 书写规则提电荷守恒');
  has(I.表示意义, '数目关系', '18.10 表示意义提数目关系');
  ok(I.caveat.length > 10, '18.11 caveat 超过 10 字');
}

/* ===== 板块 19 ACID_BASE_ESSENCE ===== */
{
  const A = M.ACID_BASE_ESSENCE;
  obj(A, '19.1 是对象');
  eq(Object.keys(A).length, 8, '19.2 八个键');
  eq(A.对象, '酸、碱的本质', '19.3 对象名');
  has(A.酸, '全部是氢离子', '19.4 酸提全部是氢离子');
  has(A.碱, '全部是氢氧根离子', '19.5 碱提全部是氢氧根离子');
  has(A.盐, '酸根阴离子', '19.6 盐提酸根阴离子');
  has(A.关键, '全部', '19.7 关键提全部');
  has(A.关键, 'NaHSO4', '19.8 关键提 NaHSO4');
  has(A.模型, '阿伦尼乌斯', '19.9 模型提阿伦尼乌斯');
  has(A.模型, '电离模型', '19.10 模型提电离模型');
  has(A.发展, '简化模拟', '19.11 发展提简化模拟');
  ok(A.caveat.length > 10, '19.12 caveat 超过 10 字');
}

/* ===== 板块 20 ION_REACTION ===== */
{
  const I = M.ION_REACTION;
  obj(I, '20.1 是对象');
  eq(Object.keys(I).length, 7, '20.2 七个键');
  eq(I.对象, '离子反应', '20.3 对象名');
  has(I.实验, '实验 1-3', '20.4 实验编号');
  has(I.实验, 'KCl', '20.5 实验提 KCl');
  has(I.实验, 'BaCl2', '20.6 实验提 BaCl2');
  has(I.现象分析, '没有发生化学反应', '20.7 现象分析提无反应');
  has(I.现象分析, '没有参加反应', '20.8 现象分析提旁观离子');
  has(I.定义, '离子之间的反应', '20.9 定义提离子之间的反应');
  has(I.实质, '浓度减小', '20.10 实质提浓度减小');
  has(I.条件, '沉淀', '20.11 条件提沉淀');
  has(I.条件, '气体', '20.12 条件提气体');
  has(I.条件, '水', '20.13 条件提水');
  ok(I.caveat.length > 10, '20.14 caveat 超过 10 字');
}

/* ===== 板块 21 ION_EQ_WRITE ===== */
{
  const W = M.ION_EQ_WRITE;
  obj(W, '21.1 是对象');
  eq(Object.keys(W).length, 8, '21.2 八个键');
  eq(W.对象, '离子方程式的书写', '21.3 对象名');
  has(W.定义, '实际参加反应的离子符号', '21.4 定义提实际参加');
  arr(W.四步, '21.5 四步非空数组');
  eq(W.四步.length, 4, '21.6 四步');
  has(W.四步[0], '写', '21.7 第一步写');
  has(W.四步[1], '拆', '21.8 第二步拆');
  has(W.四步[2], '删', '21.9 第三步删');
  has(W.四步[3], '查', '21.10 第四步查');
  has(W.示例, 'Ba2+ + SO4^2- = BaSO4', '21.11 示例提离子方程式');
  has(W.拆的原则, '难溶', '21.12 拆的原则提难溶');
  has(W.拆的原则, '易溶且易电离', '21.13 拆的原则提易溶易电离');
  has(W.意义, '同一类型的离子反应', '21.14 意义提同一类型');
  has(W.中和, 'H+ + OH- = H2O', '21.15 中和提实质式');
  ok(W.caveat.length > 10, '21.16 caveat 超过 10 字');
}

/* ===== 板块 22 ION_CONDITION ===== */
{
  const C = M.ION_CONDITION;
  obj(C, '22.1 是对象');
  eq(Object.keys(C).length, 8, '22.2 八个键');
  eq(C.对象, '离子共存与反应条件', '22.3 对象名');
  has(C.复分解条件, '生成沉淀', '22.4 复分解条件提生成沉淀');
  has(C.复分解条件, '满足其一', '22.5 复分解条件提满足其一');
  has(C.共存判据, '不能大量共存', '22.6 共存判据提不能大量共存');
  has(C.常见沉淀, 'BaSO4', '22.7 常见沉淀提 BaSO4');
  has(C.常见沉淀, 'AgCl', '22.8 常见沉淀提 AgCl');
  has(C.常见沉淀, 'Cu(OH)2', '22.9 常见沉淀提 Cu(OH)2');
  has(C.常见气体, 'CO2', '22.10 常见气体提 CO2');
  has(C.常见水, 'H2O', '22.11 常见水提 H2O');
  has(C.电荷守恒, '电荷总数必须相等', '22.12 电荷守恒');
  ok(C.caveat.length > 10, '22.13 caveat 超过 10 字');
}

/* ===== 板块 23 TOPIC2_EXERCISES ===== */
{
  const E = M.TOPIC2_EXERCISES;
  arr(E, '23.1 是非空数组');
  eq(E.length, 10, '23.2 十道题');
  for (let i = 0; i < E.length; i++) {
    const e = E[i];
    eq(e.no, i + 1, `23.3 第${i + 1}题编号`);
    ok(typeof e.type === 'string' && e.type.length >= 2, `23.4 第${i + 1}题题型`);
    str(e.stem, `23.5 第${i + 1}题题干`);
    ok(typeof e.answer === 'string' && e.answer.length >= 2, `23.6 第${i + 1}题答案`);
    str(e.why, `23.7 第${i + 1}题解析`);
    ok(e.caveat === undefined || e.caveat.length > 10, `23.8 第${i + 1}题 caveat 合规`);
  }
  has(E[0].answer, '熔融状态', '23.9 第1题答案提熔融状态');
  eq(E[1].answer, 'C。', '23.10 第2题答案 C');
  eq(E[2].answer, 'B。', '23.11 第3题答案 B');
  eq(E[3].answer, 'D。', '23.12 第4题答案 D');
  has(E[4].answer, 'Fe2(SO4)3', '23.13 第5题答案提 Fe2(SO4)3');
  has(E[5].answer, '不反应', '23.14 第6题答案提不反应');
  has(E[6].answer, 'Cu(OH)2', '23.15 第7题答案提 Cu(OH)2');
  has(E[7].answer, 'Zn + 2H+', '23.16 第8题答案提 Zn + 2H+');
  has(E[8].answer, '②④', '23.17 第9题答案提 ②④');
  has(E[9].answer, '难溶', '23.18 第10题答案提难溶');
  has(E[9].stem, '摩擦剂', '23.19 第10题题干提摩擦剂');
}

/* ===== 板块 24 TOPIC3_KNOW ===== */
{
  const K = M.TOPIC3_KNOW;
  obj(K, '24.1 是对象');
  eq(K.课题, '第三节 氧化还原反应', '24.2 课题名');
  arr(K.items, '24.3 items 非空数组');
  eq(K.items.length, 4, '24.4 四条结论');
  for (const it of K.items) str(it, '24.5 每条结论非空');
  has(K.items[0], '同时发生', '24.6 第1条提同时发生');
  has(K.items[1], '重要特征', '24.7 第2条提重要特征');
  has(K.items[2], '本质', '24.8 第3条提本质');
  has(K.items[2], '共用电子对偏移', '24.9 第3条提共用电子对偏移');
  has(K.items[3], '还原剂', '24.10 第4条提还原剂');
  ok(K.caveat.length > 10, '24.11 caveat 超过 10 字');
}

/* ===== 板块 25 REDOX_DEF ===== */
{
  const R = M.REDOX_DEF;
  obj(R, '25.1 是对象');
  eq(Object.keys(R).length, 8, '25.2 八个键');
  eq(R.对象, '氧化还原反应', '25.3 对象名');
  has(R.初中视角, '得到氧', '25.4 初中视角提得到氧');
  has(R.定义, '同时发生', '25.5 定义提同时发生');
  has(R.本质定义, '化合价', '25.6 本质定义提化合价');
  has(R.本质定义, '重要特征', '25.7 本质定义提重要特征');
  eq(R.英文, 'oxidation-reduction reaction。', '25.8 英文名');
  has(R.同时性, '不是分别发生', '25.9 同时性提不是分别发生');
  has(R.局限, '不完善和不全面', '25.10 局限提不完善');
  ok(R.caveat.length > 10, '25.11 caveat 超过 10 字');
}

/* ===== 板块 26 VALENCE ===== */
{
  const V = M.VALENCE;
  obj(V, '26.1 是对象');
  eq(Object.keys(V).length, 8, '26.2 八个键');
  eq(V.对象, '化合价升降与氧化还原', '26.3 对象名');
  has(V.判据, '化合价升高', '26.4 判据提化合价升高');
  has(V.碳还原氧化铜, '2CuO + C', '26.5 碳还原氧化铜提方程式');
  has(V.碳还原氧化铜, '+4', '26.6 碳还原氧化铜提 +4');
  has(V.一氧化碳还原氧化铁, 'Fe2O3', '26.7 提 Fe2O3');
  has(V.无氧参与, 'Fe + CuSO4', '26.8 无氧参与提 Fe + CuSO4');
  has(V.无氧参与, '+2', '26.9 无氧参与提 +2');
  has(V.口诀, '升失氧', '26.10 口诀提升失氧');
  has(V.口诀, '降得还', '26.11 口诀提降得还');
  has(V.提醒, '宏观特征', '26.12 提醒提宏观特征');
  ok(V.caveat.length > 10, '26.13 caveat 超过 10 字');
}

/* ===== 板块 27 ELECTRON_TRANSFER ===== */
{
  const E = M.ELECTRON_TRANSFER;
  obj(E, '27.1 是对象');
  eq(Object.keys(E).length, 7, '27.2 七个键');
  eq(E.对象, '电子转移与氧化还原的本质', '27.3 对象名');
  has(E.本质, '电子得失', '27.4 本质提电子得失');
  has(E.本质, '共用电子对偏移', '27.5 本质提共用电子对偏移');
  has(E.钠与氯气, '最外层 1 个电子', '27.6 钠与氯气提钠最外层');
  has(E.钠与氯气, '8 电子稳定结构', '27.7 钠与氯气提 8 电子稳定结构');
  has(E.钠与氯气, '电子得失', '27.8 钠与氯气提电子得失');
  has(E.氢气与氯气, '共用电子对偏向氯原子', '27.9 氢气与氯气提偏向氯');
  has(E.氢气与氯气, '偏移', '27.10 氢气与氯气提偏移');
  has(E.微观判据, '化合价升高', '27.11 微观判据提化合价升高');
  has(E.数目, '得失电子总数相等', '27.12 数目提得失电子总数相等');
  ok(E.caveat.length > 10, '27.13 caveat 超过 10 字');
}

/* ===== 板块 28 FOUR_TYPES ===== */
{
  const F = M.FOUR_TYPES;
  obj(F, '28.1 是对象');
  eq(Object.keys(F).length, 9, '28.2 九个键');
  eq(F.对象, '四种基本反应类型与氧化还原反应的关系', '28.3 对象名');
  eq(F.四种类型.length, 4, '28.4 四种类型');
  eq(F.四种类型.join(','), '化合反应,分解反应,置换反应,复分解反应', '28.5 四种类型名');
  has(F.置换, '一定是氧化还原反应', '28.6 置换提一定');
  has(F.复分解, '一定不是氧化还原反应', '28.7 复分解提一定不是');
  has(F.化合, '可能', '28.8 化合提可能');
  has(F.分解, '可能', '28.9 分解提可能');
  has(F.关系图, '图 1-14', '28.10 关系图提图 1-14');
  has(F.交叉分类, '交叉关系', '28.11 交叉分类提交叉关系');
  ok(F.caveat.length > 10, '28.12 caveat 超过 10 字');
}

/* ===== 板块 29 OXIDANT_REDUCTANT ===== */
{
  const O = M.OXIDANT_REDUCTANT;
  obj(O, '29.1 是对象');
  eq(Object.keys(O).length, 10, '29.2 十个键');
  eq(O.对象, '氧化剂与还原剂', '29.3 对象名');
  has(O.还原剂, '化合价升高', '29.4 还原剂提化合价升高');
  has(O.氧化剂, '化合价降低', '29.5 氧化剂提化合价降低');
  has(O.电子流向, '从还原剂转移到氧化剂', '29.6 电子流向');
  has(O.还原性, '本身被氧化', '29.7 还原性提本身被氧化');
  has(O.氧化性, '本身被还原', '29.8 氧化性提本身被还原');
  has(O.参加方式, '反应物', '29.9 参加方式提反应物');
  has(O.示例, 'CuO', '29.10 示例提 CuO');
  has(O.记忆, '反着说', '29.11 记忆提反着说');
  ok(O.caveat.length > 10, '29.12 caveat 超过 10 字');
}

/* ===== 板块 30 COMMON_AGENTS ===== */
{
  const C = M.COMMON_AGENTS;
  obj(C, '30.1 是对象');
  eq(Object.keys(C).length, 5, '30.2 五个键');
  eq(C.对象, '常用氧化剂与还原剂', '30.3 对象名');
  arr(C.常用氧化剂, '30.4 常用氧化剂非空数组');
  eq(C.常用氧化剂.length, 6, '30.5 常用氧化剂六种');
  eq(C.常用氧化剂.join(','), 'O2,Cl2,浓硫酸,HNO3,KMnO4,FeCl3', '30.6 常用氧化剂清单');
  arr(C.常用还原剂, '30.7 常用还原剂非空数组');
  eq(C.常用还原剂.length, 5, '30.8 常用还原剂五类');
  has(C.常用还原剂.join('|'), 'Al', '30.9 还原剂提 Al');
  has(C.常用还原剂.join('|'), 'Zn', '30.10 还原剂提 Zn');
  has(C.常用还原剂.join('|'), 'CO', '30.11 还原剂提 CO');
  has(C.常用还原剂.join('|'), 'KI', '30.12 还原剂提 KI');
  has(C.依据, '高价', '30.13 依据提高价');
  ok(C.caveat.length > 10, '30.14 caveat 超过 10 字');
}

/* ===== 板块 31 REDOX_APPLY ===== */
{
  const R = M.REDOX_APPLY;
  obj(R, '31.1 是对象');
  eq(Object.keys(R).length, 7, '31.2 七个键');
  eq(R.对象, '氧化还原反应的应用', '31.3 对象名');
  has(R.广泛存在, '生产和生活', '31.4 广泛存在提生产生活');
  arr(R.实例, '31.5 实例非空数组');
  eq(R.实例.length, 7, '31.6 七个实例');
  has(R.实例.join('|'), '金属的冶炼', '31.7 实例提金属冶炼');
  has(R.实例.join('|'), '光合作用', '31.8 实例提光合作用');
  has(R.实例.join('|'), '食物的腐败', '31.9 实例提食物腐败');
  has(R.两面性, '正、负两方面', '31.10 两面性提正负');
  has(R.催化转化器, '2CO + 2NO', '31.11 催化转化器提方程式');
  has(R.催化转化器, '氧化还原反应', '31.12 催化转化器提氧化还原');
  has(R.作用, '减少汽车尾气污染', '31.13 作用提减少污染');
  ok(R.caveat.length > 10, '31.14 caveat 超过 10 字');
}

/* ===== 板块 32 SCIENCE_HISTORY ===== */
{
  const S = M.SCIENCE_HISTORY;
  obj(S, '32.1 是对象');
  eq(Object.keys(S).length, 4, '32.2 四个键');
  eq(S.对象, '氧化还原反应概念的发展', '32.3 对象名');
  arr(S.阶段, '32.4 阶段非空数组');
  eq(S.阶段.length, 3, '32.5 三个阶段');
  for (const st of S.阶段) {
    eq(Object.keys(st).sort().join(','), '人物,内容,时期,视角'.split(',').sort().join(','), `32.6 ${st.时期} 键集合`);
    str(st.时期, `32.7 ${st.时期} 时期非空`);
    str(st.人物, `32.8 ${st.时期} 人物非空`);
    str(st.内容, `32.9 ${st.时期} 内容非空`);
    str(st.视角, `32.10 ${st.时期} 视角非空`);
  }
  has(S.阶段[0].时期, '1774', '32.11 第一阶段 1774');
  has(S.阶段[0].人物, '拉瓦锡', '32.12 第一阶段拉瓦锡');
  has(S.阶段[0].内容, '氧化学说', '32.13 第一阶段提氧化学说');
  has(S.阶段[1].时期, '1852', '32.14 第二阶段 1852');
  has(S.阶段[1].人物, '弗兰克兰', '32.15 第二阶段弗兰克兰');
  has(S.阶段[1].内容, '化合价', '32.16 第二阶段提化合价');
  has(S.阶段[2].时期, '1897', '32.17 第三阶段 1897');
  has(S.阶段[2].人物, '汤姆孙', '32.18 第三阶段汤姆孙');
  has(S.阶段[2].内容, '电子', '32.19 第三阶段提电子');
  has(S.启示, '不完善', '32.20 启示提不完善');
  ok(S.caveat.length > 10, '32.21 caveat 超过 10 字');
}

/* ===== 板块 33 EXPERIMENTS ===== */
{
  const E = M.EXPERIMENTS;
  obj(E, '33.1 是对象');
  eq(Object.keys(E).length, 4, '33.2 四个键');
  eq(E.对象, '本章实验', '33.3 对象名');
  arr(E.列表, '33.4 列表非空数组');
  eq(E.列表.length, 3, '33.5 三个实验');
  eq(E.列表.map((x) => x.编号).join(','), '实验 1-1,实验 1-2,实验 1-3', '33.6 实验编号顺序');
  for (const x of E.列表) {
    eq(Object.keys(x).sort().join(','), '名称,操作,注意,结论,现象,编号'.split(',').sort().join(','), `33.7 ${x.编号} 键集合`);
    str(x.名称, `33.8 ${x.编号} 名称非空`);
    str(x.操作, `33.9 ${x.编号} 操作非空`);
    str(x.现象, `33.10 ${x.编号} 现象非空`);
    str(x.结论, `33.11 ${x.编号} 结论非空`);
    str(x.注意, `33.12 ${x.编号} 注意非空`);
  }
  has(E.列表[0].操作, '沸水', '33.13 实验1-1提沸水');
  has(E.列表[0].现象, '通路', '33.14 实验1-1提通路');
  has(E.列表[1].操作, '熔融的 NaCl', '33.15 实验1-2提熔融 NaCl');
  has(E.列表[1].结论, '自由移动的离子', '33.16 实验1-2提自由移动的离子');
  has(E.列表[2].操作, 'BaCl2', '33.17 实验1-3提 BaCl2');
  has(E.列表[2].结论, 'BaSO4', '33.18 实验1-3提 BaSO4');
  has(E.总览, '分类层', '33.19 总览提分类层');
  has(E.总览, '离子层', '33.20 总览提离子层');
  has(E.总览, '氧化层', '33.21 总览提氧化层');
  ok(E.caveat.length > 10, '33.22 caveat 超过 10 字');
}

/* ===== 板块 34 TOPIC3_EXERCISES ===== */
{
  const E = M.TOPIC3_EXERCISES;
  arr(E, '34.1 是非空数组');
  eq(E.length, 13, '34.2 十三道题');
  for (let i = 0; i < E.length; i++) {
    const e = E[i];
    eq(e.no, i + 1, `34.3 第${i + 1}题编号`);
    ok(typeof e.type === 'string' && e.type.length >= 2, `34.4 第${i + 1}题题型`);
    str(e.stem, `34.5 第${i + 1}题题干`);
    ok(typeof e.answer === 'string' && e.answer.length >= 2, `34.6 第${i + 1}题答案`);
    str(e.why, `34.7 第${i + 1}题解析`);
    ok(e.caveat === undefined || e.caveat.length > 10, `34.8 第${i + 1}题 caveat 合规`);
  }
  has(E[0].answer, '分解反应', '34.9 第1题提分解反应');
  has(E[1].answer, '氧化剂', '34.10 第2题提氧化剂');
  has(E[2].answer, 'Fe2O3', '34.11 第3题提 Fe2O3');
  has(E[3].answer, '①②③', '34.12 第4题答案');
  has(E[4].answer, '置换反应', '34.13 第5题提置换反应');
  eq(E[5].answer, 'C。', '34.14 第6题答案 C');
  has(E[6].answer, '还原剂的是 C', '34.15 第7题答案');
  eq(E[7].answer, 'C。', '34.16 第8题答案 C');
  eq(E[8].answer, 'D。', '34.17 第9题答案 D');
  has(E[9].answer, 'HgO 既是氧化剂又是还原剂', '34.18 第10题提 HgO 双重角色');
  has(E[10].answer, '既是氧化剂又是还原剂', '34.19 第11题提双重角色');
  has(E[11].answer, '+6', '34.20 第12题提 +6');
  has(E[12].answer, '拉瓦锡', '34.21 第13题提拉瓦锡');
}

/* ===== 板块 35 classOf 三态与分支 ===== */
{
  const f = M.classOf;
  eq(f(''), null, '35.1 空串返回 null');
  eq(f(null), null, '35.2 null 返回 null');
  eq(f(undefined), null, '35.3 undefined 返回 null');
  eq(f('   '), null, '35.4 纯空白返回 null');
  const cases = [
    ['同素异形体', '同素异形体', '35.5'],
    ['金刚石', '同素异形体', '35.6'],
    ['石墨', '同素异形体', '35.7'],
    ['C60', '同素异形体', '35.8'],
    ['臭氧', '同素异形体', '35.9'],
    ['O3', '同素异形体', '35.10'],
    ['混合物', '混合物', '35.11'],
    ['NaCl溶液', '混合物', '35.12'],
    ['空气', '混合物', '35.13'],
    ['酸性氧化物', '酸性氧化物', '35.14'],
    ['CO2', '酸性氧化物', '35.15'],
    ['SO3', '酸性氧化物', '35.16'],
    ['碱性氧化物', '碱性氧化物', '35.17'],
    ['CaO', '碱性氧化物', '35.18'],
    ['MgO', '碱性氧化物', '35.19'],
    ['氧化物', '氧化物', '35.20'],
    ['有机物', '有机化合物', '35.21'],
    ['无机物', '无机化合物', '35.22'],
    ['单质', '单质', '35.23'],
    ['Fe', '单质', '35.24'],
    ['化合物', '化合物', '35.25'],
    ['盐', '盐', '35.26'],
    ['碳酸钠', '盐', '35.27'],
    ['纯碱', '盐', '35.28'],
    ['碳酸钙', '盐', '35.29'],
    ['硫酸铜', '盐', '35.30'],
    ['碱', '碱', '35.31'],
    ['氢氧化钠', '碱', '35.32'],
    ['氢氧化钙', '碱', '35.33'],
    ['酸', '酸', '35.34'],
    ['硫酸', '酸', '35.35'],
    ['盐酸', '酸', '35.36'],
    ['碳酸', '酸', '35.37'],
  ];
  for (const [q, want, tag] of cases) eq(f(q).对象, want, `${tag} ${q} → ${want}`);
  eq(f('氢氧化钠').对象, '碱', '35.38 氢氧化钠不被氧化钠抢走');
  eq(f('氢氧化钙').对象, '碱', '35.39 氢氧化钙不被氧化钙抢走');
  eq(f('SO3').对象, '酸性氧化物', '35.40 SO3 不被 O3 抢走');
  eq(f('NaCl溶液').对象, '混合物', '35.41 溶液归混合物');
  eq(Object.keys(f('单质')).sort().join(','), '判据,对象,是什么,注意'.split(',').sort().join(','), '35.42 命中键集合固定');
  ok(!('说明' in f('单质')), '35.43 命中不含说明');
  const miss = f('量子力学与广义相对论');
  obj(miss, '35.44 未命中返回对象');
  eq(Object.keys(miss).length, 5, '35.45 未命中 5 个键');
  eq(Object.values(miss).filter((v) => v === null).length, 4, '35.46 未命中 4 个 null');
  has(miss.说明, '本函数覆盖', '35.47 未命中说明含本函数覆盖');
  has(miss.说明, '同素异形体', '35.48 未命中说明列举覆盖范围');
  eq(f('一氧化碳').对象, null, '35.49 一氧化碳未命中返回 null 字段');
  eq(f('Fe').说明, undefined, '35.50 命中时说明键为 undefined');
  str(f('Fe').是什么, '35.51 是什么非空');
  str(f('Fe').判据, '35.52 判据非空');
  str(f('Fe').注意, '35.53 注意非空');
}

/* ===== 板块 36 dispersionOf 三态与分支 ===== */
{
  const f = M.dispersionOf;
  eq(f(''), null, '36.1 空串返回 null');
  eq(f(null), null, '36.2 null 返回 null');
  eq(f(undefined), null, '36.3 undefined 返回 null');
  eq(f('   '), null, '36.4 纯空白返回 null');
  const cases = [
    ['丁达尔效应', '丁达尔效应', '36.5'],
    ['激光', '丁达尔效应', '36.6'],
    ['分散质', '分散质', '36.7'],
    ['分散剂', '分散剂', '36.8'],
    ['分散系', '分散系', '36.9'],
    ['液溶胶', '液溶胶', '36.10'],
    ['气溶胶', '气溶胶', '36.11'],
    ['固溶胶', '固溶胶', '36.12'],
    ['胶体', '胶体', '36.13'],
    ['Fe(OH)3胶体', '胶体', '36.14'],
    ['浊液', '乳浊液或悬浊液', '36.15'],
    ['乳浊液', '乳浊液或悬浊液', '36.16'],
    ['悬浊液', '乳浊液或悬浊液', '36.17'],
    ['溶液', '溶液', '36.18'],
  ];
  for (const [q, want, tag] of cases) eq(f(q).对象, want, `${tag} ${q} → ${want}`);
  eq(Object.keys(f('胶体')).sort().join(','), '判据,对象,是什么,注意'.split(',').sort().join(','), '36.19 命中键集合固定');
  ok(!('说明' in f('胶体')), '36.20 命中不含说明');
  const miss = f('量子力学与广义相对论');
  eq(Object.keys(miss).length, 5, '36.21 未命中 5 个键');
  has(miss.说明, '丁达尔效应', '36.22 未命中说明提丁达尔');
  str(f('胶体').是什么, '36.23 是什么非空');
  str(f('胶体').判据, '36.24 判据非空');
  str(f('胶体').注意, '36.25 注意非空');
}

/* ===== 板块 37 ionOf 三态与分支 ===== */
{
  const f = M.ionOf;
  eq(f(''), null, '37.1 空串返回 null');
  eq(f(null), null, '37.2 null 返回 null');
  eq(f(undefined), null, '37.3 undefined 返回 null');
  eq(f('   '), null, '37.4 纯空白返回 null');
  const cases = [
    ['离子方程式', '离子方程式', '37.5'],
    ['离子反应', '离子反应', '37.6'],
    ['电离方程式', '电离方程式', '37.7'],
    ['电解质', '电解质', '37.8'],
    ['电离', '电离', '37.9'],
    ['离子共存', '离子共存', '37.10'],
    ['复分解反应', '复分解反应', '37.11'],
    ['导电', '溶液导电', '37.12'],
  ];
  for (const [q, want, tag] of cases) eq(f(q).对象, want, `${tag} ${q} → ${want}`);
  eq(f('电离方程式').对象, '电离方程式', '37.13 电离方程式不被电离抢走');
  eq(f('离子方程式').对象, '离子方程式', '37.14 离子方程式不被离子反应抢走');
  eq(Object.keys(f('电解质')).sort().join(','), '注意,对象,是什么,条件'.split(',').sort().join(','), '37.15 命中键集合固定');
  ok(!('说明' in f('电解质')), '37.16 命中不含说明');
  const miss = f('量子力学与广义相对论');
  eq(Object.keys(miss).length, 5, '37.17 未命中 5 个键');
  has(miss.说明, '电解质', '37.18 未命中说明提电解质');
  str(f('电解质').是什么, '37.19 是什么非空');
  str(f('电解质').条件, '37.20 条件非空');
  str(f('电解质').注意, '37.21 注意非空');
}

/* ===== 板块 38 redoxOf 三态与分支 ===== */
{
  const f = M.redoxOf;
  eq(f(''), null, '38.1 空串返回 null');
  eq(f(null), null, '38.2 null 返回 null');
  eq(f(undefined), null, '38.3 undefined 返回 null');
  eq(f('   '), null, '38.4 纯空白返回 null');
  const cases = [
    ['氧化还原反应', '氧化还原反应', '38.5'],
    ['氧化剂', '氧化剂', '38.6'],
    ['还原剂', '还原剂', '38.7'],
    ['氧化性', '氧化性', '38.8'],
    ['还原性', '还原性', '38.9'],
    ['置换反应', '置换反应', '38.10'],
    ['复分解反应', '复分解反应', '38.11'],
    ['化合反应', '化合反应', '38.12'],
    ['分解反应', '分解反应', '38.13'],
    ['四种基本反应类型', '四种基本反应类型与氧化还原反应的关系', '38.14'],
    ['化合价', '化合价升降', '38.15'],
    ['电子转移', '电子转移', '38.16'],
    ['氧化反应', '氧化反应', '38.17'],
    ['还原反应', '还原反应', '38.18'],
  ];
  for (const [q, want, tag] of cases) eq(f(q).对象, want, `${tag} ${q} → ${want}`);
  eq(f('氧化还原反应').对象, '氧化还原反应', '38.19 氧化还原不被氧化反应抢走');
  eq(f('氧化剂').对象, '氧化剂', '38.20 氧化剂不被氧化反应抢走');
  eq(f('还原剂').对象, '还原剂', '38.21 还原剂不被还原反应抢走');
  eq(Object.keys(f('氧化剂')).sort().join(','), '判据,对象,是什么,注意'.split(',').sort().join(','), '38.22 命中键集合固定');
  ok(!('说明' in f('氧化剂')), '38.23 命中不含说明');
  const miss = f('量子力学与广义相对论');
  eq(Object.keys(miss).length, 5, '38.24 未命中 5 个键');
  has(miss.说明, '氧化剂', '38.25 未命中说明提氧化剂');
  str(f('氧化剂').是什么, '38.26 是什么非空');
  str(f('氧化剂').判据, '38.27 判据非空');
  str(f('氧化剂').注意, '38.28 注意非空');
}

/* ===== 板块 39 expOf 三态与分支 ===== */
{
  const f = M.expOf;
  eq(f(''), null, '39.1 空串返回 null');
  eq(f(null), null, '39.2 null 返回 null');
  eq(f(undefined), null, '39.3 undefined 返回 null');
  eq(f('   '), null, '39.4 纯空白返回 null');
  const cases = [
    ['实验1-1', '实验 1-1 Fe(OH)3 胶体的制备与丁达尔效应', '39.5'],
    ['丁达尔效应', '实验 1-1 Fe(OH)3 胶体的制备与丁达尔效应', '39.6'],
    ['实验1-2', '实验 1-2 物质导电性测试', '39.7'],
    ['导电性', '实验 1-2 物质导电性测试', '39.8'],
    ['实验1-3', '实验 1-3 Na2SO4 溶液与 BaCl2 溶液的反应', '39.9'],
    ['BaCl2', '实验 1-3 Na2SO4 溶液与 BaCl2 溶液的反应', '39.10'],
    ['实验', '本章实验总览', '39.11'],
  ];
  for (const [q, want, tag] of cases) eq(f(q).实验, want, `${tag} ${q} → ${want}`);
  eq(Object.keys(f('实验')).sort().join(','), '实验,操作,注意,现象或结论'.split(',').sort().join(','), '39.12 命中键集合固定');
  ok(!('说明' in f('实验')), '39.13 命中不含说明');
  const miss = f('量子力学与广义相对论');
  eq(Object.keys(miss).length, 5, '39.14 未命中 5 个键');
  has(miss.说明, '实验 1-1', '39.15 未命中说明提实验 1-1');
  str(f('实验1-1').操作, '39.16 操作非空');
  str(f('实验1-1').现象或结论, '39.17 现象或结论非空');
  str(f('实验1-1').注意, '39.18 注意非空');
}

/* ===== 板块 40 layerOf 三态与分支 ===== */
{
  const f = M.layerOf;
  eq(f(''), null, '40.1 空串返回 null');
  eq(f(null), null, '40.2 null 返回 null');
  eq(f(undefined), null, '40.3 undefined 返回 null');
  eq(f('   '), null, '40.4 纯空白返回 null');
  const cases = [
    ['单质', '分类层', '40.5'],
    ['化合物', '分类层', '40.6'],
    ['同素异形体', '分类层', '40.7'],
    ['氧化物', '分类层', '40.8'],
    ['分散系', '分类层', '40.9'],
    ['胶体', '分类层', '40.10'],
    ['丁达尔效应', '分类层', '40.11'],
    ['溶液', '分类层', '40.12'],
    ['盐酸', '分类层', '40.13'],
    ['电解质', '离子层', '40.14'],
    ['电离', '离子层', '40.15'],
    ['离子方程式', '离子层', '40.16'],
    ['导电', '离子层', '40.17'],
    ['氧化还原', '氧化层', '40.18'],
    ['氧化剂', '氧化层', '40.19'],
    ['还原剂', '氧化层', '40.20'],
    ['化合价', '氧化层', '40.21'],
    ['电子转移', '氧化层', '40.22'],
  ];
  for (const [q, want, tag] of cases) eq(f(q).层, want, `${tag} ${q} → ${want}`);
  eq(f('氧化物').层, '分类层', '40.23 氧化物归分类层不被氧化层抢走');
  eq(Object.keys(f('单质')).sort().join(','), '判据,层,核心问题,边界'.split(',').sort().join(','), '40.24 命中键集合固定');
  ok(!('说明' in f('单质')), '40.25 命中不含说明');
  const miss = f('量子力学与广义相对论');
  eq(Object.keys(miss).length, 5, '40.26 未命中 5 个键');
  has(miss.说明, '分类层', '40.27 未命中说明提分类层');
  str(f('单质').核心问题, '40.28 核心问题非空');
  str(f('单质').判据, '40.29 判据非空');
  str(f('单质').边界, '40.30 边界非空');
}

/* ===== 板块 41 六函数三态全量对撞 ===== */
{
  const FNS = {
    classOf: ['对象', '是什么', '判据', '注意'],
    dispersionOf: ['对象', '是什么', '判据', '注意'],
    ionOf: ['对象', '是什么', '条件', '注意'],
    redoxOf: ['对象', '是什么', '判据', '注意'],
    expOf: ['实验', '操作', '现象或结论', '注意'],
    layerOf: ['层', '核心问题', '判据', '边界'],
  };
  const probes = ['单质', '胶体', '电解质', '氧化剂', '实验1-1', '氧化还原'];
  for (const name of Object.keys(FNS)) {
    const f = M[name];
    ok(typeof f === 'function', `41.1 ${name} 是函数`);
    eq(f(''), null, `41.2 ${name} 空串 → null`);
    eq(f(null), null, `41.3 ${name} null → null`);
    eq(f(undefined), null, `41.4 ${name} undefined → null`);
    eq(f('  \t '), null, `41.5 ${name} 纯空白 → null`);
    const miss = f('量子力学与广义相对论');
    eq(Object.keys(miss).length, 5, `41.6 ${name} 未命中 5 键`);
    eq(miss.说明 === null || miss.说明 === undefined, false, `41.7 ${name} 未命中说明非空`);
    for (const fld of FNS[name]) eq(miss[fld], null, `41.8 ${name} 未命中 ${fld} 为 null`);
    ok(!(name in M && typeof M[name] !== 'function'), `41.9 ${name} 可调用`);
  }
  for (const p of probes) {
    const hits = Object.keys(FNS).filter((n) => M[n](p) && M[n](p)[FNS[n][0]] !== null && M[n](p)[FNS[n][0]] !== undefined);
    ok(hits.length >= 1, `41.10 探测词 ${p} 至少被一个函数命中（实际 ${hits.join('/')}）`);
  }
  for (const name of Object.keys(FNS)) {
    const key = FNS[name][0];
    ok(M[name](probes[0])[key] !== undefined, `41.11 ${name} 命中时 ${key} 有值`);
  }
  let crossOk = 0;
  for (const name of Object.keys(FNS)) {
    const r = M[name]('量子力学与广义相对论');
    if (Object.keys(r).length === 5 && r.说明.length > 10) crossOk++;
  }
  eq(crossOk, 6, '41.12 六函数未命中形态全部一致');
}

/* ===== 板块 42 字段集合一致性 ===== */
{
  const spec = {
    classOf: '判据,对象,是什么,注意',
    dispersionOf: '判据,对象,是什么,注意',
    ionOf: '注意,对象,是什么,条件',
    redoxOf: '判据,对象,是什么,注意',
    expOf: '实验,操作,注意,现象或结论',
    layerOf: '判据,层,核心问题,边界',
  };
  const hit = { classOf: '单质', dispersionOf: '胶体', ionOf: '电解质', redoxOf: '氧化剂', expOf: '实验1-1', layerOf: '单质' };
  for (const name of Object.keys(spec)) {
    const want = spec[name].split(',').sort().join(',');
    eq(Object.keys(M[name](hit[name])).sort().join(','), want, `42.1 ${name} 命中字段集合`);
    eq(Object.keys(M[name]('量子力学与广义相对论')).sort().join(','), want.split(',').concat('说明').sort().join(','), `42.2 ${name} 未命中字段集合`);
    ok(!Object.keys(M[name](hit[name])).includes('说明'), `42.3 ${name} 命中不含说明`);
    ok(Object.keys(M[name]('量子力学与广义相对论')).includes('说明'), `42.4 ${name} 未命中含说明`);
  }
  const allFields = new Set();
  for (const name of Object.keys(spec)) for (const f of Object.keys(M[name]('量子力学与广义相对论'))) allFields.add(f);
  ok(!allFields.has('说明') === false, '42.5 说明在字段集合中');
  eq(allFields.size, 12, '42.6 全库字段并集 12 个');
  ok(M.TRAPS.every((t) => Object.keys(t).sort().join(',') === 'a,ok,q,why'), '42.7 TRAPS 字段集合固定');
}

/* ===== 板块 43 TRAPS 300 条 ===== */
{
  const T = M.TRAPS;
  arr(T, '43.1 TRAPS 非空数组');
  eq(T.length, 300, '43.2 三百条');
  eq(T.filter((t) => t.a === '对').length, 205, '43.3 对 205 条');
  eq(T.filter((t) => t.a === '错').length, 95, '43.4 错 95 条');
  ok(T.every((t) => t.a === '对' || t.a === '错'), '43.5 a 只有对错两种');
  ok(T.every((t) => t.ok === (t.a === '对')), '43.6 ok 与 a 一致');
  ok(T.every((t) => typeof t.why === 'string' && t.why.length >= 6), '43.7 why 均不少于 6 字符');
  ok(T.every((t) => typeof t.q === 'string' && t.q.length > 0), '43.8 q 均非空');
  ok(T.every((t) => !t.q.includes("'") && !t.q.includes('\\')), '43.9 q 无单引号反斜杠');
  ok(T.every((t) => !t.why.includes("'") && !t.why.includes('\\')), '43.10 why 无单引号反斜杠');
  const NQf = (x) => String(x).replace(/\s/g, '');
  eq(new Set(T.map((t) => NQf(t.q))).size, 300, '43.11 题干去空白后全唯一');
  ok(T.every((t) => NQf(t.q).length > 0), '43.12 题干去空白后非空');
  const lens = T.map((t) => NQf(t.q).length);
  ok(Math.min(...lens) >= 5, '43.13 最短题干不少于 5 字');
  ok(Math.max(...lens) <= 80, '43.14 最长题干不超过 80 字');
  ok(T.every((t) => t.why.length <= 200), '43.15 why 不超过 200 字');
}

/* ===== 板块 44 trapOf 三级匹配 ===== */
{
  const f = M.trapOf;
  eq(f(''), null, '44.1 空串返回 null');
  eq(f(null), null, '44.2 null 返回 null');
  eq(f(undefined), null, '44.3 undefined 返回 null');
  eq(f('   '), null, '44.4 纯空白返回 null');
  eq(f('量子力学与广义相对论完全无关'), null, '44.5 完全无关返回 null');
  let selfHit = 0;
  for (const t of M.TRAPS) {
    const r = f(t.q);
    if (r && r.q === t.q) selfHit++;
  }
  eq(selfHit, 300, '44.6 三百条题干全部自命中');
  const first = M.TRAPS[0];
  eq(f(first.q).q, first.q, '44.7 一级精确命中');
  eq(f(' ' + first.q + ' ').q, first.q, '44.8 空白归一后精确命中');
  const longT = M.TRAPS.find((t) => t.q.replace(/\s/g, '').length >= 20);
  ok(longT !== undefined, '44.9 存在长题干样本');
  if (longT) eq(f(longT.q.slice(0, 10)).q, longT.q, '44.10 三级前十字命中');
  const shortT = M.TRAPS.find((t) => t.q.replace(/\s/g, '').length >= 10);
  ok(f(shortT.q.slice(2, 10)) !== null, '44.11 二级包含命中');
  ok(f(first.q).ok === (first.a === '对'), '44.12 命中项 ok 正确');
  ok(typeof f(first.q).why === 'string', '44.13 命中项带 why');
}

/* ===== 板块 45 aInferred 与 aInferredFlag 配对 ===== */
{
  const found = [];
  const walk = (v, path) => {
    if (v === null || typeof v !== 'object') return;
    if (Array.isArray(v)) {
      v.forEach((x, i) => walk(x, path + '[' + i + ']'));
      return;
    }
    if ('aInferredFlag' in v || 'aInferred' in v) found.push({ path, v });
    for (const k of Object.keys(v)) walk(v[k], path + '.' + k);
  };
  for (const k of Object.keys(M)) walk(M[k], k);
  ok(found.length >= 8, `45.1 存在 aInferred 标注项（实际 ${found.length}）`);
  for (const { path, v } of found) {
    ok(v.aInferredFlag === true, `45.2 ${path} 有 aInferred 时 flag 为 true`);
    ok(typeof v.aInferred === 'string' && v.aInferred.length > 0, `45.3 ${path} aInferred 是非空字符串`);
    ok(v.aInferred !== false, `45.4 ${path} aInferred 不是 false`);
  }
  ok(M.UNIT_SKELETON.aInferredFlag === true, '45.5 UNIT_SKELETON 标注了推导');
  str(M.UNIT_SKELETON.aInferred, '45.6 UNIT_SKELETON aInferred 非空');
  eq(M.TOPIC1_EXERCISES.filter((e) => e.aInferredFlag === true).length, 8, '45.7 分类层八题全标注');
}

/* ===== 板块 46 常量清单对账 ===== */
{
  const FNS = ['classOf', 'dispersionOf', 'expOf', 'ionOf', 'layerOf', 'redoxOf', 'trapOf', 'TRAPS'];
  const consts = Object.keys(M).filter((k) => !FNS.includes(k)).sort();
  eq(consts.length, 34, '46.1 三十四个常量');
  const want = [
    'ACID_BASE_ESSENCE', 'ACID_BASE_SALT', 'ALLOTROPE', 'COLLOID_CLASS', 'COMMON_AGENTS',
    'CONCEPT_MAP', 'CONDUCT', 'DISPERSION', 'ELECTROLYTE', 'ELECTRON_TRANSFER',
    'EXPERIMENTS', 'FOUR_TYPES', 'INDUSTRY_CHOICE', 'IONIZATION', 'ION_CONDITION',
    'ION_EQ_WRITE', 'ION_REACTION', 'OXIDANT_REDUCTANT', 'OXIDE_CLASS', 'REDOX_APPLY',
    'REDOX_DEF', 'SCIENCE_HISTORY', 'SUBSTANCE_CLASS', 'TOPIC1_EXERCISES', 'TOPIC1_KNOW',
    'TOPIC2_EXERCISES', 'TOPIC2_KNOW', 'TOPIC3_EXERCISES', 'TOPIC3_KNOW', 'TRANSFORM',
    'TYNDALL', 'UNIT_OPENING', 'UNIT_SKELETON', 'VALENCE',
  ].sort();
  eq(consts.join(','), want.join(','), '46.2 常量清单逐字对账');
  eq(Object.keys(M).length, 42, '46.3 共四十二个导出');
  for (const f of ['classOf', 'dispersionOf', 'expOf', 'ionOf', 'layerOf', 'redoxOf', 'trapOf']) eq(typeof M[f], 'function', `46.4 ${f} 是函数`);
  arr(M.TRAPS, '46.5 TRAPS 是数组');
  for (const c of consts) ok(M[c] !== null && M[c] !== undefined, `46.6 ${c} 有值`);
}

/* ===== 板块 47 三层归属与函数一致 ===== */
{
  const L = M.UNIT_SKELETON.layers;
  eq(L.map((x) => x.name).join(','), '分类层,离子层,氧化层', '47.1 三层顺序');
  eq(M.layerOf('单质').层, L[0].name, '47.2 单质归分类层');
  eq(M.layerOf('电解质').层, L[1].name, '47.3 电解质归离子层');
  eq(M.layerOf('氧化还原').层, L[2].name, '47.4 氧化还原归氧化层');
  for (const l of L) {
    const probe = { 分类层: '胶体', 离子层: '电离', 氧化层: '化合价' }[l.name];
    const r = M.layerOf(probe);
    eq(r.核心问题, l.核心问题, `47.5 ${l.name} 核心问题与骨架一致`);
    eq(r.判据, l.判据, `47.6 ${l.name} 判据与骨架一致`);
    eq(r.边界, l.边界, `47.7 ${l.name} 边界与骨架一致`);
  }
  has(M.EXPERIMENTS.总览, L[0].name, '47.8 实验总览含分类层');
  has(M.EXPERIMENTS.总览, L[1].name, '47.9 实验总览含离子层');
  has(M.EXPERIMENTS.总览, L[2].name, '47.10 实验总览含氧化层');
  eq(M.UNIT_SKELETON.单元, '第一章 物质及其变化', '47.11 单元名');
  str(M.UNIT_SKELETON.oneLine, '47.12 oneLine 非空');
  ok(M.UNIT_SKELETON.caveat.length > 10, '47.13 caveat 超过 10 字');
  ok(M.UNIT_SKELETON.aInferredFlag === true, '47.14 层名为推导已标注');
}

/* ===== 板块 48 单元整体覆盖 ===== */
{
  const topicKnows = [M.TOPIC1_KNOW, M.TOPIC2_KNOW, M.TOPIC3_KNOW];
  eq(topicKnows.length, 3, '48.1 三个课题');
  for (const k of topicKnows) {
    obj(k, '48.2 课题对象');
    str(k.课题, '48.3 课题名非空');
    arr(k.items, '48.4 items 非空');
    ok(k.caveat.length > 10, '48.5 caveat 超过 10 字');
  }
  const exs = [M.TOPIC1_EXERCISES, M.TOPIC2_EXERCISES, M.TOPIC3_EXERCISES];
  eq(exs.map((e) => e.length).join(','), '8,10,13', '48.6 三节习题数 8/10/13');
  eq(exs.reduce((a, e) => a + e.length, 0), 31, '48.7 习题合计 31 题');
  let noOk = 0;
  for (const e of exs) for (let i = 0; i < e.length; i++) if (e[i].no === i + 1) noOk++;
  eq(noOk, 31, '48.8 三十一题编号连续');
  const allConsts = Object.keys(M).filter((k) => !['classOf', 'dispersionOf', 'expOf', 'ionOf', 'layerOf', 'redoxOf', 'trapOf', 'TRAPS'].includes(k));
  let caveatOk = 0;
  let caveatBad = 0;
  for (const c of allConsts) {
    const v = M[c];
    if (v && typeof v === 'object' && !Array.isArray(v) && 'caveat' in v) {
      if (typeof v.caveat === 'string' && v.caveat.length > 10) caveatOk++;
      else caveatBad++;
    }
  }
  eq(caveatBad, 0, '48.9 所有 caveat 均超过 10 字');
  ok(caveatOk >= 20, `48.10 至少二十个常量带 caveat（实际 ${caveatOk}）`);
  eq(M.CONCEPT_MAP !== null && typeof M.CONCEPT_MAP === 'object', true, '48.11 概念图存在');
  str(M.UNIT_OPENING.单元, '48.12 单元开篇有单元名');
  ok(M.TRANSFORM !== null && typeof M.TRANSFORM === 'object', '48.13 转化关系存在');
  ok(M.INDUSTRY_CHOICE !== null && typeof M.INDUSTRY_CHOICE === 'object', '48.14 工业选择存在');
  ok(M.TYNDALL !== null && typeof M.TYNDALL === 'object', '48.15 丁达尔存在');
  ok(M.ALLOTROPE !== null && typeof M.ALLOTROPE === 'object', '48.16 同素异形体存在');
  ok(M.OXIDE_CLASS !== null && typeof M.OXIDE_CLASS === 'object', '48.17 氧化物分类存在');
  ok(M.ACID_BASE_SALT !== null && typeof M.ACID_BASE_SALT === 'object', '48.18 酸碱盐存在');
  ok(M.CONDUCT !== null && typeof M.CONDUCT === 'object', '48.19 导电性存在');
  ok(M.IONIZATION !== null && typeof M.IONIZATION === 'object', '48.20 电离存在');
}

const total = pass + fails.length;
console.log('必修1 第一章 物质及其变化 测试层：' + pass + ' / ' + total + ' 通过');
if (fails.length) {
  console.log('失败 ' + fails.length + ' 条：');
  for (const f of fails) console.log('  ✗ ' + f);
  process.exit(1);
} else {
  console.log('全部通过 ✔');
}
