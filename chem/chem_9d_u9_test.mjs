/* 化学 九下 第九单元 溶液 —— 测试层
   覆盖：40 个常量 + 6 个业务函数 + 294 条判断题
   约定：空输入 → null；匹配成功 → 4 个业务字段；未匹配 → 4 null + 说明 共 5 键 */

import * as M from './chem_9d_u9.mjs';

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

/* ══════════ A 单元骨架 ══════════ */

/* 1. UNIT_OPENING 基本字段 */
{
  const U = M.UNIT_OPENING;
  obj(U, '1.1 UNIT_OPENING 是对象');
  eq(U.单元, '第九单元 溶液', '1.2 单元名');
  eq(U.册, '九年级下册', '1.3 册名');
  str(U.导语, '1.4 导语');
  has(U.导语, '又苦又咸', '1.5 导语提到海水又苦又咸');
  has(U.导语, '溶解', '1.6 导语提到溶解');
  str(U.caveat, '1.7 caveat');
  has(U.caveat, 'OCR', '1.8 caveat 说明 OCR 未还原');
}

/* 2. UNIT_OPENING 三课题 */
{
  const T = M.UNIT_OPENING.topics;
  arr(T, '2.1 topics 非空数组');
  eq(T.length, 3, '2.2 三个课题');
  eq(T[0], '课题1 溶液的形成', '2.3 课题1');
  eq(T[1], '课题2 溶解度', '2.4 课题2');
  eq(T[2], '课题3 溶液的浓度', '2.5 课题3');
  for (const t of T) has(t, '课题', '2.6 课题标题格式');
}

/* 3. UNIT_OPENING 图注 */
{
  const F = M.UNIT_OPENING.figures;
  arr(F, '3.1 figures 非空数组');
  eq(F.length, 21, '3.2 图注 21 条');
  for (const f of F) has(f, '图 9-', '3.3 图注编号格式');
  has(F[0], '80 多种元素', '3.4 图 9-1 内容');
  has(F[1], '蔗糖', '3.5 图 9-2 蔗糖');
  has(F[2], '碘和高锰酸钾', '3.6 图 9-3 碘和高锰酸钾');
  has(F[3], '乙醇', '3.7 图 9-4 乙醇');
  has(F[4], '用途', '3.8 图 9-5 用途');
  has(F[5], '乳化', '3.9 图 9-6 乳化');
  has(F[6], '悬浊液', '3.10 图 9-7 悬浊液');
  has(F[12], '氢氧化钙', '3.11 图 9-13 氢氧化钙');
  has(F[13], '汽水', '3.12 图 9-14 汽水');
  has(F[16], '白糖', '3.13 图 9-17 白糖晶体');
  has(F[19], '自制汽水', '3.14 图 9-20 自制汽水');
  has(F[20], '配制', '3.15 图 9-21 配制');
}

/* 4. UNIT_OPENING 实验活动 */
{
  const U = M.UNIT_OPENING;
  has(U.实验活动, '实验活动5', '4.1 实验活动编号');
  has(U.实验活动, '一定溶质质量分数', '4.2 实验活动标题');
  has(U.实验活动, '氯化钠', '4.3 实验活动对象是氯化钠');
}

/* 5. UNIT_SKELETON 三层名 */
{
  const S = M.UNIT_SKELETON;
  obj(S, '5.1 UNIT_SKELETON 是对象');
  eq(S.单元, '第九单元 溶液', '5.2 单元名');
  const L = S.layers;
  arr(L, '5.3 layers 非空数组');
  eq(L.length, 3, '5.4 三层');
  eq(L[0].name, '溶解层', '5.5 第一层是溶解层');
  eq(L[1].name, '限度层', '5.6 第二层是限度层');
  eq(L[2].name, '浓度层', '5.7 第三层是浓度层');
}

/* 6. UNIT_SKELETON 每层四字段 */
{
  const L = M.UNIT_SKELETON.layers;
  for (const l of L) {
    str(l.question, `6.1 ${l.name} 核心问题`);
    str(l.criterion, `6.2 ${l.name} 判据`);
    str(l.boundary, `6.3 ${l.name} 边界`);
  }
  has(L[0].criterion, '1 nm', '6.4 溶解层判据提粒子直径');
  has(L[0].criterion, '100 nm', '6.5 溶解层判据提 100 nm');
  has(L[1].criterion, '饱和溶液', '6.6 限度层判据提饱和溶液');
  has(L[1].criterion, '溶解度', '6.7 限度层判据提溶解度');
  has(L[2].criterion, '质量分数', '6.8 浓度层判据提质量分数');
  has(L[2].criterion, '稀释', '6.9 浓度层判据提稀释');
}

/* 7. UNIT_SKELETON oneLine 与 flag */
{
  const S = M.UNIT_SKELETON;
  str(S.oneLine, '7.1 oneLine');
  has(S.oneLine, '质量分数', '7.2 oneLine 提质量分数');
  has(S.oneLine, '上限', '7.3 oneLine 提上限');
  eq(S.aInferredFlag, true, '7.4 aInferredFlag 为 true');
  str(S.caveat, '7.5 caveat');
  has(S.caveat, '提炼', '7.6 caveat 说明是提炼');
}

/* ══════════ B 课题1 常量 ══════════ */

/* 8. TOPIC1_KNOW */
{
  const K = M.TOPIC1_KNOW;
  obj(K, '8.1 TOPIC1_KNOW 是对象');
  eq(K.课题, '课题1 溶液的形成', '8.2 课题名');
  has(K.标题, '学完本课题', '8.3 标题');
  const I = K.items;
  arr(I, '8.4 items 非空数组');
  eq(I.length, 6, '8.5 六条');
  has(I[0], '均一的、稳定的混合物', '8.6 第 1 条是溶液定义');
  has(I[1], '溶剂', '8.7 第 2 条讲溶质溶剂');
  has(I[2], '用途', '8.8 第 3 条讲用途');
  has(I[3], '热量', '8.9 第 4 条讲热量');
  has(I[4], '乳浊液', '8.10 第 5 条讲乳浊液');
  has(I[5], '乳化', '8.11 第 6 条讲乳化');
  str(K.caveat, '8.12 caveat');
}

/* 9. SOLUTION_DEF */
{
  const D = M.SOLUTION_DEF;
  obj(D, '9.1 SOLUTION_DEF 是对象');
  eq(D.对象, '溶液', '9.2 对象是溶液');
  has(D.定义, '一种或几种物质分散到另一种物质里', '9.3 定义前半句');
  has(D.定义, '均一的、稳定的混合物', '9.4 定义后半句');
  has(D.均一, '组成完全相同', '9.5 均一判据');
  has(D.稳定, '不会分离', '9.6 稳定判据');
  has(D.稳定, '温度不变化', '9.7 稳定前提是温度不变');
  has(D.本质, '蔗糖分子', '9.8 本质提蔗糖分子');
  has(D.本质, '钠离子和氯离子', '9.9 本质提氯化钠以离子存在');
  str(D.caveat, '9.10 caveat');
}

/* 10. SOLUTE_SOLVENT */
{
  const S = M.SOLUTE_SOLVENT;
  obj(S, '10.1 SOLUTE_SOLVENT 是对象');
  has(S.溶质, '被溶解的物质', '10.2 溶质定义');
  has(S.溶剂, '能溶解其他物质', '10.3 溶剂定义');
  has(S.组成, '溶质和溶剂', '10.4 组成');
  has(S.例, '蔗糖', '10.5 例子提蔗糖');
  has(S.水, '最常用的溶剂', '10.6 水是最常用溶剂');
  has(S.其他溶剂, '汽油', '10.7 其他溶剂提汽油');
  has(S.其他溶剂, '酒精', '10.8 其他溶剂提酒精');
  has(S.液体互溶, '量多', '10.9 液体互溶按量多量少分');
  has(S.有水, '水叫做溶剂', '10.10 有水时水作溶剂');
  has(S.默认, '水溶液', '10.11 不指明溶剂默认水溶液');
  has(S.溶质形态, '固体', '10.12 溶质可以是固体');
  has(S.溶质形态, '气体', '10.13 溶质可以是气体');
  str(S.caveat, '10.14 caveat');
}

/* 11. EXP_9_1 */
{
  const E = M.EXP_9_1;
  obj(E, '11.1 EXP_9_1 是对象');
  eq(E.编号, '实验 9-1', '11.2 编号');
  eq(E.课题, '课题1 溶液的形成', '11.3 所属课题');
  has(E.操作, '20 mL 水', '11.4 操作提 20 mL 水');
  has(E.操作, '蔗糖', '11.5 操作提蔗糖');
  has(E.操作, '玻璃棒', '11.6 操作用玻璃棒搅拌');
  has(E.现象, '消失', '11.7 现象是消失');
  has(E.结论, '蔗糖溶液', '11.8 结论提蔗糖溶液');
  has(E.图, '图 9-2', '11.9 对应图注');
  str(E.caveat, '11.10 caveat');
}

/* 12. EXP_9_2 */
{
  const E = M.EXP_9_2;
  obj(E, '12.1 EXP_9_2 是对象');
  eq(E.编号, '实验 9-2', '12.2 编号');
  has(E.操作, '碘', '12.3 操作提碘');
  has(E.操作, '高锰酸钾', '12.4 操作提高锰酸钾');
  has(E.操作, '汽油', '12.5 操作提汽油');
  has(E.操作, '5 mL', '12.6 操作提 5 mL');
  has(E.现象, '碘几乎不溶于水', '12.7 现象碘不溶于水');
  has(E.现象, '高锰酸钾几乎不溶于汽油', '12.8 现象高锰酸钾不溶于汽油');
  has(E.结论, '不同溶剂', '12.9 结论提不同溶剂');
  has(E.结论, '不同的物质', '12.10 结论提不同物质');
  has(E.图, '图 9-3', '12.11 对应图注');
  str(E.caveat, '12.12 caveat');
}

/* 13. EXP_9_3 */
{
  const E = M.EXP_9_3;
  obj(E, '13.1 EXP_9_3 是对象');
  eq(E.编号, '实验 9-3', '13.2 编号');
  has(E.操作, '红墨水', '13.3 操作用红墨水显色');
  has(E.操作, '乙醇', '13.4 操作提乙醇');
  has(E.操作, '不要振荡', '13.5 操作强调先不振荡');
  has(E.操作, '滴管不要接触试管内壁', '13.6 操作提醒滴管不接触内壁');
  has(E.记录, '振荡前现象', '13.7 记录表第一栏');
  has(E.记录, '静置后现象', '13.8 记录表第三栏');
  has(E.结论, '乙醇能溶解在水中', '13.9 结论');
  has(E.结论, '乙醇为溶质', '13.10 结论判定溶质溶剂');
  has(E.图, '图 9-4', '13.11 对应图注');
  str(E.caveat, '13.12 caveat');
  has(E.caveat, 'OCR', '13.13 caveat 说明 OCR 未还原');
}

/* 14. SOLUTION_USES */
{
  const U = M.SOLUTION_USES;
  obj(U, '14.1 SOLUTION_USES 是对象');
  eq(U.对象, '溶液的用途', '14.2 对象');
  has(U.原文, '广泛的用途', '14.3 原文提广泛用途');
  const E = U.例;
  arr(E, '14.4 例非空数组');
  eq(E.length, 3, '14.5 三个例子');
  has(E[0], '无土栽培', '14.6 例 1 无土栽培');
  has(E[1], '化学实验室', '14.7 例 2 实验室');
  has(E[2], '医疗', '14.8 例 3 医疗');
  has(U.图, '图 9-5', '14.9 对应图注');
  str(U.caveat, '14.10 caveat');
}

/* 15. DISSOLVE_HEAT */
{
  const D = M.DISSOLVE_HEAT;
  obj(D, '15.1 DISSOLVE_HEAT 是对象');
  eq(D.对象, '溶解时的吸热或放热现象', '15.2 对象');
  has(D.探究, 'NaCl', '15.3 探究提 NaCl');
  has(D.探究, 'NH4NO3', '15.4 探究提 NH4NO3');
  has(D.探究, 'NaOH', '15.5 探究提 NaOH');
  has(D.探究, '温度计', '15.6 探究用温度计');
  const N = D.注意;
  arr(N, '15.7 注意非空数组');
  eq(N.length, 2, '15.8 注意两条');
  has(N[0], '用量应大致相等', '15.9 注意 1 控制用量');
  has(N[1], '腐蚀性', '15.10 注意 2 氢氧化钠腐蚀性');
  has(N[1], '溅入眼中', '15.11 注意 2 防溅入眼中');
  has(D.记录表, '加入溶质前水的温度', '15.12 记录表一栏');
  has(D.记录表, '溶质溶解后溶液的温度', '15.13 记录表另一栏');
  has(D.结论, '吸热现象', '15.14 结论提吸热');
  has(D.结论, '放热现象', '15.15 结论提放热');
  has(D.常识, '硝酸铵溶解时吸热', '15.16 常识硝酸铵吸热');
  has(D.常识, '氢氧化钠溶解时放热', '15.17 常识氢氧化钠放热');
  has(D.常识, '氯化钠溶解时温度变化不明显', '15.18 常识氯化钠不明显');
  eq(D.aInferredFlag, true, '15.19 aInferredFlag 为 true');
  str(D.caveat, '15.20 caveat');
  has(D.caveat, '提炼', '15.21 caveat 说明是提炼');
}

/* 16. EMULSION */
{
  const E = M.EMULSION;
  obj(E, '16.1 EMULSION 是对象');
  eq(E.对象, '乳化现象', '16.2 对象');
  eq(E.编号, '实验 9-4', '16.3 编号');
  has(E.操作, '植物油', '16.4 操作提植物油');
  has(E.操作, '洗涤剂', '16.5 操作提洗涤剂');
  has(E.操作, '4~5 滴', '16.6 操作提洗涤剂用量');
  has(E.操作, '是否干净', '16.7 操作比较试管内壁');
  has(E.现象, '乳状浑浊', '16.8 现象乳状浑浊');
  has(E.现象, '又分为上下两层', '16.9 现象分层');
  has(E.现象, '并没有溶解在水中', '16.10 现象强调没有溶解');
  has(E.原理, '分散成无数细小的液滴', '16.11 原理分散成小液滴');
  has(E.原理, '这种现象称为乳化', '16.12 原理给出乳化名称');
  has(E.应用, '油污', '16.13 应用提油污');
  has(E.图, '图 9-6', '16.14 对应图注');
  str(E.caveat, '16.15 caveat');
}

/* 17. SUSPENSION */
{
  const S = M.SUSPENSION;
  obj(S, '17.1 SUSPENSION 是对象');
  eq(S.对象, '乳浊液与悬浊液', '17.2 对象');
  has(S.乳浊液, '小液滴分散到液体里', '17.3 乳浊液定义');
  has(S.乳浊液, '不稳定', '17.4 乳浊液不稳定');
  has(S.悬浊液, '固体小颗粒', '17.5 悬浊液提固体小颗粒');
  has(S.悬浊液, '沉降', '17.6 悬浊液会沉降');
  has(S.用途, '钡餐', '17.7 用途提钡餐');
  has(S.用途, '硫酸钡', '17.8 钡餐是硫酸钡');
  has(S.用途, '乳胶漆', '17.9 用途提乳胶漆');
  has(S.用途, '农药', '17.10 用途提农药');
  has(S.图, '图 9-7', '17.11 对应图注');
  str(S.caveat, '17.12 caveat');
}

/* 18. PARTICLE_SIZE */
{
  const P = M.PARTICLE_SIZE;
  obj(P, '18.1 PARTICLE_SIZE 是对象');
  eq(P.对象, '溶液、乳浊液、悬浊液的粒子大小', '18.2 对象');
  has(P.溶液, '小于 1 nm', '18.3 溶液粒子小于 1 nm');
  has(P.悬浊液乳浊液, '大于 100 nm', '18.4 浊液粒子大于 100 nm');
  has(P.判断, '1 nm 到 100 nm', '18.5 判断声明分界带');
  has(P.判断, '不填', '18.6 判断声明不填名称');
  str(P.caveat, '18.7 caveat');
  has(P.caveat, '不推断', '18.8 caveat 声明不推断');
}

/* ══════════ C 课题1 习题 ══════════ */

/* 19. TOPIC1_EXERCISES 数量与字段 */
{
  const E = M.TOPIC1_EXERCISES;
  arr(E, '19.1 TOPIC1_EXERCISES 非空数组');
  eq(E.length, 8, '19.2 八个条目（第 1 题含四个选择小题）');
  for (const e of E) {
    ok(Number.isInteger(e.no), `19.3 第 ${e.no} 题有题号`);
    short(e.type, 2, `19.4 第 ${e.no} 题有题型`);
    str(e.stem, `19.5 第 ${e.no} 题有题干`);
    short(e.caveat, 10, `19.6 第 ${e.no} 题有 caveat`);
  }
  const no1 = E.filter(e => e.no === 1);
  eq(no1.length, 4, '19.7 第 1 题四个选择小题');
  for (const e of no1) eq(e.type, '选择题', '19.8 第 1 题均为选择题');
  eq(E.filter(e => e.no === 2).length, 1, '19.9 第 2 题一个条目');
  eq(E.filter(e => e.no === 3).length, 1, '19.10 第 3 题一个条目');
  eq(E.filter(e => e.no === 4).length, 1, '19.11 第 4 题一个条目');
  eq(E.filter(e => e.no === 5).length, 1, '19.12 第 5 题一个条目');
}

/* 20. TOPIC1_EXERCISES 第1题四个选择 */
{
  const E = M.TOPIC1_EXERCISES.filter(e => e.no === 1);
  has(E[0].stem, '面粉', '20.1 第 1 小题提面粉');
  eq(E[0].answer, 'B、D', '20.2 第 1 小题答案 BD');
  has(E[0].why, '悬浊液', '20.3 第 1 小题解释提悬浊液');
  has(E[1].stem, '气体、液体、固体都可以', '20.4 第 2 小题选项');
  eq(E[1].answer, 'D', '20.5 第 2 小题答案 D');
  eq(E[1].aInferredFlag, false, '20.6 第 2 小题有原文依据不标推断');
  has(E[2].stem, '均一的、稳定的液体一定是溶液', '20.7 第 3 小题题干');
  eq(E[2].answer, 'B', '20.8 第 3 小题答案 B');
  eq(E[2].aInferredFlag, true, '20.9 第 3 小题标推断');
  has(E[3].stem, '温度下降', '20.10 第 4 小题题干');
  eq(E[3].answer, 'B', '20.11 第 4 小题答案 B');
  has(E[3].why, '硝酸铵', '20.12 第 4 小题解释提硝酸铵');
}

/* 21. TOPIC1_EXERCISES 第2题填表 */
{
  const E = M.TOPIC1_EXERCISES.find(e => e.no === 2);
  obj(E, '21.1 第 2 题是对象');
  const I = E.items;
  arr(I, '21.2 填表条目非空');
  eq(I.length, 5, '21.3 五行');
  const names = I.map(x => x.溶液);
  ok(names.includes('硫酸铜溶液'), '21.4 含硫酸铜溶液');
  ok(names.includes('碳酸钠溶液'), '21.5 含碳酸钠溶液');
  ok(names.includes('澄清石灰水'), '21.6 含澄清石灰水');
  ok(names.includes('医用酒精'), '21.7 含医用酒精');
  ok(names.includes('生理盐水'), '21.8 含生理盐水');
  const cu = I.find(x => x.溶液 === '硫酸铜溶液');
  eq(cu.溶质, '硫酸铜', '21.9 硫酸铜溶液溶质');
  eq(cu.溶剂, '水', '21.10 硫酸铜溶液溶剂');
  const ca = I.find(x => x.溶液 === '澄清石灰水');
  eq(ca.溶质, '氢氧化钙', '21.11 石灰水溶质');
  const al = I.find(x => x.溶液 === '医用酒精');
  eq(al.溶质, '乙醇', '21.12 医用酒精溶质是乙醇');
  eq(al.溶剂, '水', '21.13 医用酒精溶剂是水');
  const na = I.find(x => x.溶液 === '生理盐水');
  eq(na.溶质, '氯化钠', '21.14 生理盐水溶质');
  for (const x of I) eq(x.溶剂, '水', `21.15 ${x.溶液} 溶剂是水`);
}

/* 22. TOPIC1_EXERCISES 第3-5题 */
{
  const E = M.TOPIC1_EXERCISES;
  const q3 = E.find(e => e.no === 3);
  has(q3.stem, '生理盐水', '22.1 第 3 题提生理盐水');
  has(q3.stem, '无色透明', '22.2 第 3 题提无色透明');
  has(q3.answer, '不会', '22.3 第 3 题答案');
  has(q3.answer, '稳定', '22.4 第 3 题答案提稳定');
  const q4 = E.find(e => e.no === 4);
  has(q4.stem, '提高反应速率', '22.5 第 4 题提反应速率');
  has(q4.stem, '洗涤剂', '22.6 第 4 题提洗涤剂');
  has(q4.answer, '溶解', '22.7 第 4 题答案提溶解');
  has(q4.answer, '乳化', '22.8 第 4 题答案提乳化');
  has(q4.answer, '原理不同', '22.9 第 4 题区分两种原理');
  const q5 = E.find(e => e.no === 5);
  has(q5.stem, '冰糖', '22.10 第 5 题提冰糖');
  has(q5.answer, '搅拌', '22.11 第 5 题答案提搅拌');
  has(q5.answer, '研碎', '22.12 第 5 题答案提研碎');
  has(q5.answer, '接触面积', '22.13 第 5 题答案提接触面积');
}

/* ══════════ D 课题2 常量 ══════════ */

/* 23. TOPIC2_KNOW */
{
  const K = M.TOPIC2_KNOW;
  obj(K, '23.1 TOPIC2_KNOW 是对象');
  eq(K.课题, '课题2 溶解度', '23.2 课题名');
  const I = K.items;
  arr(I, '23.3 items 非空数组');
  eq(I.length, 4, '23.4 四条');
  has(I[0], '不能继续溶解', '23.5 第 1 条是饱和溶液定义');
  has(I[1], '100 g 溶剂', '23.6 第 2 条是固体溶解度定义');
  has(I[1], '达到饱和状态', '23.7 第 2 条提饱和状态');
  has(I[2], '101 kPa', '23.8 第 3 条气体溶解度压强');
  has(I[2], '1 体积水', '23.9 第 3 条气体溶解度体积基准');
  has(I[3], '溶解度曲线', '23.10 第 4 条溶解度曲线');
  str(K.caveat, '23.11 caveat');
}

/* 24. SATURATED_DEF */
{
  const S = M.SATURATED_DEF;
  obj(S, '24.1 SATURATED_DEF 是对象');
  eq(S.对象, '饱和溶液与不饱和溶液', '24.2 对象');
  has(S.饱和, '一定温度下', '24.3 饱和定义提一定温度');
  has(S.饱和, '一定量溶剂', '24.4 饱和定义提一定量溶剂');
  has(S.饱和, '不能继续溶解', '24.5 饱和定义提不能继续溶解');
  has(S.不饱和, '还能继续溶解', '24.6 不饱和定义');
  has(S.前提, '才有确定的意义', '24.7 前提条件');
  has(S.判断, '有剩余固体', '24.8 判断依据提剩余固体');
  has(S.限度, '20 mL 水中', '24.9 限度提 20 mL 水');
  has(S.限度, '最大值', '24.10 限度提最大值');
  has(S.限度, '有一定限度的', '24.11 限度结论');
  str(S.caveat, '24.12 caveat');
  has(S.caveat, '提炼', '24.13 caveat 说明判断一条是提炼');
}

/* 25. EXP_9_5 */
{
  const E = M.EXP_9_5;
  obj(E, '25.1 EXP_9_5 是对象');
  eq(E.编号, '实验 9-5', '25.2 编号');
  eq(E.课题, '课题2 溶解度', '25.3 所属课题');
  has(E.操作, '20 mL 水', '25.4 操作提 20 mL 水');
  has(E.操作, '5 g 氯化钠', '25.5 操作提 5 g 氯化钠');
  has(E.操作, '15 mL 水', '25.6 操作提再加 15 mL 水');
  has(E.现象, '有剩余', '25.7 现象提有剩余');
  has(E.现象, '从饱和变成不饱和', '25.8 现象提饱和变不饱和');
  has(E.结论, '增加溶剂', '25.9 结论提增加溶剂');
  has(E.图, '图 9-8', '25.10 对应图注');
  str(E.caveat, '25.11 caveat');
}

/* 26. EXP_9_6 */
{
  const E = M.EXP_9_6;
  obj(E, '26.1 EXP_9_6 是对象');
  eq(E.编号, '实验 9-6', '26.2 编号');
  has(E.操作, '5 g 硝酸钾', '26.3 操作提 5 g 硝酸钾');
  has(E.操作, '加热烧杯', '26.4 操作提加热');
  has(E.操作, '冷却', '26.5 操作提冷却');
  has(E.现象, '不能全部溶解', '26.6 现象提不能全部溶解');
  has(E.现象, '烧杯底部出现了固体', '26.7 现象提底部出现固体');
  has(E.结论, '升高温度', '26.8 结论提升高温度');
  has(E.结论, '晶体的形式析出', '26.9 结论提晶体析出');
  has(E.图, '图 9-9', '26.10 对应图注');
  str(E.caveat, '26.11 caveat');
}

/* 27. SATURATION_CONVERT */
{
  const C = M.SATURATION_CONVERT;
  obj(C, '27.1 SATURATION_CONVERT 是对象');
  eq(C.对象, '饱和溶液与不饱和溶液的转化', '27.2 对象');
  has(C['不饱和变饱和'], '增加溶质', '27.3 不饱和变饱和方法 1');
  has(C['不饱和变饱和'], '蒸发溶剂', '27.4 不饱和变饱和方法 2');
  has(C['不饱和变饱和'], '降低温度', '27.5 不饱和变饱和方法 3');
  has(C['饱和变不饱和'], '增加溶剂', '27.6 饱和变不饱和方法 1');
  has(C['饱和变不饱和'], '升高温度', '27.7 饱和变不饱和方法 2');
  has(C.前提, '氢氧化钙', '27.8 前提提氢氧化钙反例');
  has(C.前提, '反过来', '27.9 前提说明方向要反过来');
  has(C.结晶, '蒸发溶剂', '27.10 结晶方法 1');
  has(C.结晶, '冷却热饱和溶液', '27.11 结晶方法 2');
  eq(C.aInferredFlag, true, '27.12 aInferredFlag 为 true');
  str(C.caveat, '27.13 caveat');
  has(C.caveat, '提炼', '27.14 caveat 说明前提一条是提炼');
}

/* 28. CRYSTALLIZATION */
{
  const C = M.CRYSTALLIZATION;
  obj(C, '28.1 CRYSTALLIZATION 是对象');
  eq(C.对象, '结晶', '28.2 对象');
  has(C.定义, '以晶体的形式析出', '28.3 定义提晶体析出');
  has(C.定义, '这一过程叫做结晶', '28.4 定义给出名称');
  has(C.方法一, '冷却', '28.5 方法一冷却');
  has(C.方法二, '蒸发溶剂', '28.6 方法二蒸发溶剂');
  has(C.图, '图 9-10', '28.7 对应图注');
  str(C.caveat, '28.8 caveat');
}

/* 29. SEA_SALT */
{
  const S = M.SEA_SALT;
  obj(S, '29.1 SEA_SALT 是对象');
  eq(S.对象, '海水晒盐', '29.2 对象');
  has(S.流程, '贮水池', '29.3 流程提贮水池');
  has(S.流程, '蒸发池', '29.4 流程提蒸发池');
  has(S.流程, '结晶池', '29.5 流程提结晶池');
  has(S.流程, '风吹和日晒', '29.6 流程提风吹日晒');
  has(S.流程, '粗盐', '29.7 流程提粗盐');
  has(S.流程, '苦卤', '29.8 流程提苦卤');
  has(S.原理, '蒸发溶剂', '29.9 原理是蒸发溶剂');
  has(S.原理, '饱和', '29.10 原理提饱和');
  has(S.副产, '苦卤', '29.11 副产提苦卤');
  has(S.副产, '化工原料', '29.12 副产提化工原料');
  str(S.caveat, '29.13 caveat');
}

/* 30. SOLUBILITY_DEF */
{
  const D = M.SOLUBILITY_DEF;
  obj(D, '30.1 SOLUBILITY_DEF 是对象');
  eq(D.对象, '固体溶解度', '30.2 对象');
  has(D.定义, '一定温度下', '30.3 定义要素 1 温度');
  has(D.定义, '100 g 溶剂', '30.4 定义要素 2 溶剂基准');
  has(D.定义, '达到饱和状态', '30.5 定义要素 3 饱和');
  has(D.定义, '所溶解的质量', '30.6 定义要素 4 质量');
  has(D.四要素, '缺一不可', '30.7 四要素缺一不可');
  has(D.默认溶剂, '水里的溶解度', '30.8 默认溶剂是水');
  has(D.例, '20 ℃', '30.9 例提 20 ℃');
  has(D.例, '36 g 氯化钠', '30.10 例提 36 g 氯化钠');
  has(D.等级表, '0.01', '30.11 等级表提 0.01');
  has(D.等级表, '难溶', '30.12 等级表提难溶');
  has(D.等级表, '易溶', '30.13 等级表提易溶');
  eq(D.aInferredFlag, true, '30.14 aInferredFlag 为 true');
  str(D.caveat, '30.15 caveat');
  has(D.caveat, 'OCR', '30.16 caveat 说明旁栏 OCR 残缺');
}

/* 31. SOLUBILITY_TABLE_9_1 结构 */
{
  const T = M.SOLUBILITY_TABLE_9_1;
  obj(T, '31.1 SOLUBILITY_TABLE_9_1 是对象');
  eq(T.表号, '表 9-1', '31.2 表号');
  has(T.标题, '几种物质在不同温度时的溶解度', '31.3 表标题');
  has(T.单位, 'g', '31.4 单位是 g');
  has(T.单位, '100 g 水', '31.5 单位基准是 100 g 水');
  const V = T.values;
  obj(V, '31.6 values 是对象');
  const keys = Object.keys(V);
  eq(keys.length, 4, '31.7 四种物质');
  ok(keys.includes('NaCl'), '31.8 含 NaCl');
  ok(keys.includes('KCl'), '31.9 含 KCl');
  ok(keys.includes('NH4Cl'), '31.10 含 NH4Cl');
  ok(keys.includes('KNO3'), '31.11 含 KNO3');
  str(T.caveat, '31.12 caveat');
  has(T.caveat, '不推断', '31.13 caveat 声明不推断温度');
}

/* 32. SOLUBILITY_TABLE_9_1 数值 */
{
  const T = M.SOLUBILITY_TABLE_9_1;
  const V = T.values, C = T.counts;
  num(V.NaCl.length, 11, '32.1 NaCl 11 个值');
  num(V.KCl.length, 11, '32.2 KCl 11 个值');
  num(V.NH4Cl.length, 11, '32.3 NH4Cl 11 个值');
  num(V.KNO3.length, 6, '32.4 KNO3 6 个值');
  num(C.NaCl, 11, '32.5 counts NaCl');
  num(C.KCl, 11, '32.6 counts KCl');
  num(C.NH4Cl, 11, '32.7 counts NH4Cl');
  num(C.KNO3, 6, '32.8 counts KNO3');
  num(V.NaCl[0], 35.7, '32.9 NaCl 首值 35.7');
  num(V.NaCl[10], 39.8, '32.10 NaCl 末值 39.8');
  num(V.KCl[0], 27.6, '32.11 KCl 首值 27.6');
  num(V.KCl[10], 56.7, '32.12 KCl 末值 56.7');
  num(V.NH4Cl[0], 29.4, '32.13 NH4Cl 首值 29.4');
  num(V.NH4Cl[10], 77.3, '32.14 NH4Cl 末值 77.3');
  num(V.KNO3[0], 13.3, '32.15 KNO3 首值 13.3');
  num(V.KNO3[5], 85.5, '32.16 KNO3 末值 85.5');
  for (const k of ['NaCl', 'KCl', 'NH4Cl', 'KNO3']) {
    for (const v of V[k]) ok(typeof v === 'number' && v > 0, `32.17 ${k} 数值均为正数`);
  }
  let inc = true;
  for (const k of ['NaCl', 'KCl', 'NH4Cl', 'KNO3']) {
    const a = V[k];
    for (let i = 1; i < a.length; i++) if (a[i] <= a[i - 1]) inc = false;
  }
  ok(inc, '32.18 四种物质数值均随列序号递增');
}

/* 33. SOLUBILITY_CURVE */
{
  const C = M.SOLUBILITY_CURVE;
  obj(C, '33.1 SOLUBILITY_CURVE 是对象');
  eq(C.对象, '溶解度曲线', '33.2 对象');
  has(C.定义, '随温度变化', '33.3 定义提随温度变化');
  has(C.画法, '纵坐标表示溶解度', '33.4 画法纵坐标');
  has(C.画法, '横坐标表示温度', '33.5 画法横坐标');
  has(C.画法, '表 9-1', '33.6 画法依据表 9-1');
  const U = C.用途;
  arr(U, '33.7 用途非空数组');
  eq(U.length, 4, '33.8 四项用途');
  has(U[0], '查出', '33.9 用途 1 查溶解度');
  has(U[1], '比较不同物质', '33.10 用途 2 比较');
  has(U[2], '受温度变化影响', '33.11 用途 3 比影响大小');
  has(U[3], '规律', '33.12 用途 4 看规律');
  has(C.图, '图 9-11', '33.13 对应图 9-11');
  has(C.图, '图 9-13', '33.14 对应图 9-13');
  str(C.caveat, '33.15 caveat');
}

/* 34. SOLUBILITY_RULES */
{
  const R = M.SOLUBILITY_RULES;
  obj(R, '34.1 SOLUBILITY_RULES 是对象');
  eq(R.对象, '固体溶解度随温度变化的规律', '34.2 对象');
  has(R.多数, '随温度的升高而增大', '34.3 多数增大');
  has(R.多数, '硝酸钾', '34.4 多数举例硝酸钾');
  has(R.少数, '影响很小', '34.5 少数影响很小');
  has(R.少数, '氯化钠', '34.6 少数举例氯化钠');
  has(R.极少数, '随温度的升高而减小', '34.7 极少数减小');
  has(R.极少数, '氢氧化钙', '34.8 极少数举例氢氧化钙');
  has(R.应用, '冷却热饱和溶液', '34.9 应用提降温结晶');
  has(R.应用, '蒸发结晶', '34.10 应用提蒸发结晶');
  eq(R.aInferredFlag, true, '34.11 aInferredFlag 为 true');
  str(R.caveat, '34.12 caveat');
}

/* 35. GAS_SOLUBILITY */
{
  const G = M.GAS_SOLUBILITY;
  obj(G, '35.1 GAS_SOLUBILITY 是对象');
  eq(G.对象, '气体的溶解度', '35.2 对象');
  has(G.表示, '常用体积来表示', '35.3 用体积表示');
  has(G.定义, '101 kPa', '35.4 定义提 101 kPa');
  has(G.定义, '1 体积水', '35.5 定义提 1 体积水');
  has(G.定义, '气体体积', '35.6 定义以气体体积计');
  has(G.例, '0.024', '35.7 例是 0.024');
  has(G.例, '氮气', '35.8 例是氮气');
  has(G.压强, '压强减小溶解度减小', '35.9 压强关系');
  has(G.压强, '汽水', '35.10 压强举汽水');
  has(G.温度, '温度升高溶解度减小', '35.11 温度关系');
  has(G.温度, '打嗝', '35.12 温度举打嗝');
  has(G.增氧, '喷向空中', '35.13 增氧举喷向空中');
  has(G.增氧, '冰面', '35.14 增氧举冰面打洞');
  has(G.脚注, '标准状况', '35.15 脚注提标准状况');
  eq(G.aInferredFlag, true, '35.16 aInferredFlag 为 true');
  str(G.caveat, '35.17 caveat');
}

/* 36. DATA_PROCESS */
{
  const D = M.DATA_PROCESS;
  obj(D, '36.1 DATA_PROCESS 是对象');
  eq(D.对象, '数据处理', '36.2 对象');
  has(D.定义, '抽取并推导', '36.3 定义提抽取推导');
  has(D.定义, '有价值', '36.4 定义提有价值');
  has(D.方法, '列表法', '36.5 方法列表法');
  has(D.方法, '作图法', '36.6 方法作图法');
  has(D.对比, '精确数值', '36.7 对比提表给精确数值');
  has(D.对比, '变化趋势', '36.8 对比提曲线看趋势');
  eq(D.aInferredFlag, true, '36.9 aInferredFlag 为 true');
  str(D.caveat, '36.10 caveat');
}

/* ══════════ E 课题2 习题 ══════════ */

/* 37. TOPIC2_EXERCISES 数量与字段 */
{
  const E = M.TOPIC2_EXERCISES;
  arr(E, '37.1 TOPIC2_EXERCISES 非空数组');
  eq(E.length, 9, '37.2 九题');
  for (const e of E) {
    ok(Number.isInteger(e.no), `37.3 第 ${e.no} 题有题号`);
    short(e.type, 2, `37.4 第 ${e.no} 题有题型`);
    str(e.stem, `37.5 第 ${e.no} 题有题干`);
    short(e.caveat, 10, `37.6 第 ${e.no} 题有 caveat`);
  }
  const nos = E.map(e => e.no);
  for (let i = 1; i <= 9; i++) ok(nos.includes(i), `37.7 含第 ${i} 题`);
}

/* 38. TOPIC2_EXERCISES 第1-2题 */
{
  const E = M.TOPIC2_EXERCISES;
  const q1 = E.find(e => e.no === 1);
  has(q1.stem, '接近饱和', '38.1 第 1 题提接近饱和');
  has(q1.stem, '三种方法', '38.2 第 1 题问三种方法');
  has(q1.answer, '增加溶质', '38.3 第 1 题答案方法 1');
  has(q1.answer, '蒸发溶剂', '38.4 第 1 题答案方法 2');
  has(q1.answer, '降低温度', '38.5 第 1 题答案方法 3');
  eq(q1.aInferredFlag, false, '38.6 第 1 题有原文依据不标推断');
  const q2 = E.find(e => e.no === 2);
  has(q2.stem, '110 g', '38.7 第 2 题提 110 g');
  has(q2.stem, '60 ℃', '38.8 第 2 题提 60 ℃');
  has(q2.answer, '100 g 水中最多能溶解 110 g', '38.9 第 2 题答案含义');
  has(q2.answer, '饱和状态', '38.10 第 2 题答案提饱和');
  eq(q2.aInferredFlag, false, '38.11 第 2 题有原文依据不标推断');
  const q3 = E.find(e => e.no === 3);
  eq(q3.aInferredFlag, true, '38.12 第 3 题标推断');
  has(q3.aInferred, 'OCR', '38.13 第 3 题说明图未还原');
  const q4 = E.find(e => e.no === 4);
  eq(q4.aInferredFlag, true, '38.14 第 4 题标推断');
  has(q4.stem, '溶解度曲线', '38.15 第 4 题提溶解度曲线');
  const q5 = E.find(e => e.no === 5);
  eq(q5.aInferredFlag, true, '38.16 第 5 题标推断');
  eq(q5.type, '选择题', '38.17 第 5 题是选择题');
}

/* 39. TOPIC2_EXERCISES 第6-9题 */
{
  const E = M.TOPIC2_EXERCISES;
  const q6 = E.find(e => e.no === 6);
  has(q6.stem, '海水', '39.1 第 6 题提海水');
  has(q6.stem, '蒸发', '39.2 第 6 题选项含蒸发');
  has(q6.answer, '蒸发', '39.3 第 6 题答案蒸发池');
  has(q6.answer, 'A、C', '39.4 第 6 题第二问答案 AC');
  has(q6.stem, '不饱和溶液', '39.5 第 6 题选项 D 是不饱和溶液');
  has(q6.why, '饱和溶液', '39.6 第 6 题解释提母液是饱和溶液');
  const q7 = E.find(e => e.no === 7);
  has(q7.stem, '汗水', '39.7 第 7 题提汗水');
  has(q7.stem, '白色', '39.8 第 7 题提白色斑迹');
  has(q7.answer, '氯化钠', '39.9 第 7 题答案提氯化钠');
  has(q7.answer, '蒸发', '39.10 第 7 题答案提蒸发');
  const q8 = E.find(e => e.no === 8);
  has(q8.stem, '蒸馏水', '39.11 第 8 题提蒸馏水');
  has(q8.stem, '不能尝', '39.12 第 8 题提醒不能尝');
  has(q8.answer, '硝酸银', '39.13 第 8 题答案用硝酸银');
  has(q8.answer, '白色沉淀', '39.14 第 8 题答案提白色沉淀');
  const q9 = E.find(e => e.no === 9);
  has(q9.stem, '气泡', '39.15 第 9 题提气泡');
  has(q9.stem, '闷热', '39.16 第 9 题提闷热');
  has(q9.answer, '温度升高', '39.17 第 9 题答案提温度');
  has(q9.answer, '氧气', '39.18 第 9 题答案提氧气');
}

/* ══════════ F 课题3 常量 ══════════ */

/* 40. TOPIC3_KNOW */
{
  const K = M.TOPIC3_KNOW;
  obj(K, '40.1 TOPIC3_KNOW 是对象');
  eq(K.课题, '课题3 溶液的浓度', '40.2 课题名');
  const I = K.items;
  arr(I, '40.3 items 非空数组');
  eq(I.length, 2, '40.4 两条');
  has(I[0], '溶质质量与溶液质量之比', '40.5 第 1 条是质量分数定义');
  has(I[0], '100%', '40.6 第 1 条含公式');
  has(I[1], '配制', '40.7 第 2 条提配制');
  str(K.caveat, '40.8 caveat');
}

/* 41. MASS_FRACTION_DEF */
{
  const M2 = M.MASS_FRACTION_DEF;
  obj(M2, '41.1 MASS_FRACTION_DEF 是对象');
  eq(M2.对象, '溶质的质量分数', '41.2 对象');
  has(M2.定义, '溶质质量与溶液质量之比', '41.3 定义');
  has(M2.公式, '溶质质量', '41.4 公式分子');
  has(M2.公式, '溶液质量', '41.5 公式分母');
  has(M2.公式, '100%', '41.6 公式乘 100%');
  has(M2.反推, '溶液质量 × 溶质的质量分数', '41.7 反推求溶质');
  has(M2.反推, '溶液质量 − 溶质质量', '41.8 反推求溶剂');
  has(M2.粗分, '颜色的深浅', '41.9 粗分按颜色深浅');
  has(M2.粗分, '比较粗略', '41.10 粗分比较粗略');
  has(M2.粗分, '不能准确地表明', '41.11 粗分不能准确表明');
  has(M2.用途, '农药', '41.12 用途举农药');
  has(M2.用途, '毒害农作物', '41.13 过浓毒害');
  has(M2.脚注, '1 mL 水的质量约为 1 g', '41.14 脚注');
  eq(M2.aInferredFlag, true, '41.15 aInferredFlag 为 true');
  str(M2.caveat, '41.16 caveat');
}

/* 42. EXP_9_7 */
{
  const E = M.EXP_9_7;
  obj(E, '42.1 EXP_9_7 是对象');
  eq(E.编号, '实验 9-7', '42.2 编号');
  eq(E.课题, '课题3 溶液的浓度', '42.3 所属课题');
  has(E.操作, '20 mL 水', '42.4 操作提 20 mL 水');
  has(E.操作, '0.1 g', '42.5 操作提 0.1 g');
  has(E.操作, '0.5 g', '42.6 操作提 0.5 g');
  has(E.操作, '2 g', '42.7 操作提 2 g');
  has(E.操作, '无水硫酸铜', '42.8 操作用无水硫酸铜');
  has(E.记录表, '溶液颜色比较', '42.9 记录表颜色栏');
  has(E.记录表, '溶质的质量分数', '42.10 记录表质量分数栏');
  has(E.结论, '颜色越深', '42.11 结论颜色越深');
  has(E.结论, '质量分数越大', '42.12 结论质量分数越大');
  has(E.图, '图 9-18', '42.13 对应图注');
  eq(E.aInferredFlag, true, '42.14 aInferredFlag 为 true');
  str(E.caveat, '42.15 caveat');
}

/* 43. EXP_9_8 */
{
  const E = M.EXP_9_8;
  obj(E, '43.1 EXP_9_8 是对象');
  eq(E.编号, '实验 9-8', '43.2 编号');
  has(E.操作, '能否全部溶解', '43.3 操作提能否全部溶解');
  has(E.操作, '水的密度可看做 1 g/cm³', '43.4 操作提水密度');
  has(E.已知, '20 ℃', '43.5 已知提 20 ℃');
  has(E.已知, '36 g', '43.6 已知提溶解度 36 g');
  has(E.辨析, '不对', '43.7 辨析给出判断');
  has(E.辨析, '136 g', '43.8 辨析提溶液质量 136 g');
  has(E.辨析, '26.5%', '43.9 辨析给出 26.5%');
  has(E.图, '图 9-19', '43.10 对应图注');
  eq(E.aInferredFlag, true, '43.11 aInferredFlag 为 true');
  str(E.caveat, '43.12 caveat');
}

/* 44. EXAMPLE_1 */
{
  const E = M.EXAMPLE_1;
  obj(E, '44.1 EXAMPLE_1 是对象');
  eq(E.编号, '例题 1', '44.2 编号');
  has(E.题目, '16%', '44.3 题目提 16%');
  has(E.题目, '150 kg', '44.4 题目提 150 kg');
  has(E.题目, '选种', '44.5 题目提选种');
  has(E.解答, '24 kg', '44.6 解答给出氯化钠 24 kg');
  has(E.解答, '126 kg', '44.7 解答给出水 126 kg');
  has(E.解答, '× 16%', '44.8 解答用乘法求溶质');
  has(E.答, '24 kg', '44.9 答提 24 kg');
  has(E.答, '126 kg', '44.10 答提 126 kg');
  str(E.caveat, '44.11 caveat');
}

/* 45. EXAMPLE_2 */
{
  const E = M.EXAMPLE_2;
  obj(E, '45.1 EXAMPLE_2 是对象');
  eq(E.编号, '例题 2', '45.2 编号');
  has(E.题目, '98%', '45.3 题目提 98%');
  has(E.题目, '20%', '45.4 题目提 20%');
  has(E.题目, '50 g', '45.5 题目提 50 g');
  has(E.分析, '溶质的质量不变', '45.6 分析是溶质质量不变');
  has(E.解答, '245 g', '45.7 解答给出 245 g');
  has(E.解答, '195 g', '45.8 解答给出需水 195 g');
  has(E.答, '195 g', '45.9 答提 195 g');
  str(E.caveat, '45.10 caveat');
}

/* 46. VOLUME_FRACTION */
{
  const V = M.VOLUME_FRACTION;
  obj(V, '46.1 VOLUME_FRACTION 是对象');
  eq(V.对象, '体积分数', '46.2 对象');
  has(V.原文, '体积分数来表示溶液的浓度', '46.3 原文');
  has(V.例, '75%', '46.4 例提 75%');
  has(V.例, '100 体积', '46.5 例提 100 体积');
  has(V.例, '75 体积的乙醇', '46.6 例提 75 体积乙醇');
  has(V.区别, '不能直接换算', '46.7 区别提不能直接换算');
  has(V.区别, '密度', '46.8 区别提需要密度');
  eq(V.aInferredFlag, true, '46.9 aInferredFlag 为 true');
  str(V.caveat, '46.10 caveat');
}

/* 47. SATURATION_WARNING */
{
  const W = M.SATURATION_WARNING;
  obj(W, '47.1 SATURATION_WARNING 是对象');
  eq(W.对象, '溶解度与质量分数的分界', '47.2 对象');
  has(W.易错, '36 g', '47.3 易错提 36 g');
  has(W.易错, '不等于', '47.4 易错提不等于');
  has(W.正确, '136 g', '47.5 正确提溶液质量 136 g');
  has(W.正确, '26.5%', '47.6 正确给出 26.5%');
  has(W.原因, '分母不同', '47.7 原因提分母不同');
  has(W.原因, '溶剂质量为基准', '47.8 原因提溶解度以溶剂为基准');
  has(W.原因, '溶液质量为基准', '47.9 原因提质量分数以溶液为基准');
  eq(W.aInferredFlag, true, '47.10 aInferredFlag 为 true');
  str(W.caveat, '47.11 caveat');
}

/* ══════════ G 课题3 习题 ══════════ */

/* 48. TOPIC3_EXERCISES 数量与字段 */
{
  const E = M.TOPIC3_EXERCISES;
  arr(E, '48.1 TOPIC3_EXERCISES 非空数组');
  eq(E.length, 8, '48.2 八题');
  for (const e of E) {
    ok(Number.isInteger(e.no), `48.3 第 ${e.no} 题有题号`);
    short(e.type, 2, `48.4 第 ${e.no} 题有题型`);
    str(e.stem, `48.5 第 ${e.no} 题有题干`);
    short(e.answer, 3, `48.6 第 ${e.no} 题有答案`);
    str(e.why, `48.7 第 ${e.no} 题有解析`);
    short(e.caveat, 10, `48.8 第 ${e.no} 题有 caveat`);
  }
  const nos = E.map(e => e.no);
  for (let i = 1; i <= 8; i++) ok(nos.includes(i), `48.9 含第 ${i} 题`);
}

/* 49. TOPIC3_EXERCISES 第1-4题 */
{
  const E = M.TOPIC3_EXERCISES;
  const q1 = E.find(e => e.no === 1);
  has(q1.stem, '40 g', '49.1 第 1 题提 40 g');
  has(q1.stem, '8.4 g', '49.2 第 1 题提 8.4 g');
  has(q1.answer, '饱和', '49.3 第 1 题判定饱和');
  has(q1.answer, '31.6 g', '49.4 第 1 题溶解度 31.6 g');
  has(q1.answer, '24.0%', '49.5 第 1 题质量分数 24.0%');
  has(q1.why, '40 g − 8.4 g', '49.6 第 1 题解析减法');
  has(q1.why, '131.6', '49.7 第 1 题解析分母 131.6');
  const q2 = E.find(e => e.no === 2);
  has(q2.stem, '35 g', '49.8 第 2 题提 35 g');
  has(q2.stem, '7 g', '49.9 第 2 题提 7 g');
  has(q2.answer, '20%', '49.10 第 2 题答案 20%');
  has(q2.why, '7 g ÷ 35 g', '49.11 第 2 题解析算式');
  const q3 = E.find(e => e.no === 3);
  has(q3.stem, '100 g', '49.12 第 3 题提 100 g');
  has(q3.stem, '98%', '49.13 第 3 题提 98%');
  has(q3.stem, '10%', '49.14 第 3 题提 10%');
  has(q3.answer, '880 g', '49.15 第 3 题答案 880 g');
  has(q3.why, '980 g', '49.16 第 3 题解析稀溶液 980 g');
  const q4 = E.find(e => e.no === 4);
  has(q4.stem, '500 mL', '49.17 第 4 题提 500 mL');
  has(q4.stem, '1.1 g/cm³', '49.18 第 4 题提密度');
  has(q4.answer, '55 g', '49.19 第 4 题氢氧化钠 55 g');
  has(q4.answer, '495 g', '49.20 第 4 题水 495 g');
  has(q4.why, '550 g', '49.21 第 4 题解析溶液 550 g');
}

/* 50. TOPIC3_EXERCISES 第5-8题 */
{
  const E = M.TOPIC3_EXERCISES;
  const q5 = E.find(e => e.no === 5);
  has(q5.stem, '13 g 锌', '50.1 第 5 题提 13 g 锌');
  has(q5.answer, '19.6%', '50.2 第 5 题答案 19.6%');
  has(q5.why, 'H2SO4', '50.3 第 5 题解析写化学式');
  has(q5.why, '19.6 g', '50.4 第 5 题解析 19.6 g');
  has(q5.why, '0.2 mol', '50.5 第 5 题解析 0.2 mol');
  const q6 = E.find(e => e.no === 6);
  has(q6.stem, '73 g', '50.6 第 6 题提 73 g');
  has(q6.stem, '20%', '50.7 第 6 题提 20%');
  has(q6.stem, '1.977 g/L', '50.8 第 6 题提密度');
  has(q6.answer, '8.8 g', '50.9 第 6 题二氧化碳 8.8 g');
  has(q6.answer, '4.45 L', '50.10 第 6 题体积 4.45 L');
  has(q6.why, '14.6 g', '50.11 第 6 题解析 HCl 14.6 g');
  has(q6.why, '0.4 mol', '50.12 第 6 题解析 0.4 mol');
  const q7 = E.find(e => e.no === 7);
  has(q7.stem, '15%~18%', '50.13 第 7 题提区间');
  has(q7.stem, '15 t', '50.14 第 7 题提日产');
  has(q7.stem, '30 天', '50.15 第 7 题提月天数');
  has(q7.answer, '67.5 t', '50.16 第 7 题下限 67.5 t');
  has(q7.answer, '81 t', '50.17 第 7 题上限 81 t');
  has(q7.why, '450 t', '50.18 第 7 题解析月产 450 t');
  const q8 = E.find(e => e.no === 8);
  has(q8.stem, '4.0 mL', '50.19 第 8 题提 4.0 mL');
  has(q8.stem, '溶液 d', '50.20 第 8 题提溶液 d');
  has(q8.answer, '0.05%', '50.21 第 8 题质量分数 0.05%');
  has(q8.answer, '2000 mL', '50.22 第 8 题体积 2000 mL');
  has(q8.why, '25%', '50.23 第 8 题解析起点 25%');
  has(q8.why, '10', '50.24 第 8 题解析稀释倍数');
}

/* ══════════ H 实验活动与小结 ══════════ */

/* 51. EXP_ACT_5 */
{
  const E = M.EXP_ACT_5;
  obj(E, '51.1 EXP_ACT_5 是对象');
  eq(E.编号, '实验活动5', '51.2 编号');
  has(E.标题, '一定溶质质量分数', '51.3 标题');
  has(E.标题, '氯化钠', '51.4 标题对象是氯化钠');
  const P = E.目的;
  arr(P, '51.5 目的非空数组');
  eq(P.length, 2, '51.6 两条目的');
  has(P[0], '练习配制', '51.7 目的 1');
  has(P[1], '概念的理解', '51.8 目的 2');
  has(E.用品, '托盘天平', '51.9 用品提托盘天平');
  has(E.用品, '量筒', '51.10 用品提量筒');
  has(E.用品, '胶头滴管', '51.11 用品提胶头滴管');
  has(E.步骤一, '6%', '51.12 步骤一是 6%');
  has(E.步骤一, '计算', '51.13 步骤一含计算');
  has(E.步骤一, '称量', '51.14 步骤一含称量');
  has(E.步骤一, '量取', '51.15 步骤一含量取');
  has(E.步骤一, '溶解', '51.16 步骤一含溶解');
  has(E.步骤一, '50 g', '51.17 步骤一提 50 g');
  has(E.步骤二, '3%', '51.18 步骤二是 3%');
  has(E.步骤二, '混匀', '51.19 步骤二含混匀');
  has(E.步骤二, '1.04 g/cm³', '51.20 步骤二提密度');
  has(E.装瓶, '标签', '51.21 装瓶要贴标签');
  has(E.装瓶, '药品名称', '51.22 标签写药品名称');
  has(E.装瓶, '质量分数', '51.23 标签写质量分数');
  has(E.图, '图 9-21', '51.24 对应图注');
  str(E.caveat, '51.25 caveat');
}

/* 52. DILUTE_BASIS */
{
  const D = M.DILUTE_BASIS;
  obj(D, '52.1 DILUTE_BASIS 是对象');
  eq(D.对象, '由浓溶液配制稀溶液', '52.2 对象');
  has(D.依据, '溶质的质量不变', '52.3 依据是溶质质量不变');
  has(D.公式, '浓溶液质量分数', '52.4 公式左侧');
  has(D.公式, '稀溶液质量分数', '52.5 公式右侧');
  has(D.公式, '=', '52.6 公式是等式');
  has(D.用水, '稀溶液质量 − 浓溶液质量', '52.7 用水算法');
  has(D.思考题, '依据', '52.8 思考题问依据');
  str(D.caveat, '52.9 caveat');
}

/* 53. CONCEPT_MAP */
{
  const C = M.CONCEPT_MAP;
  obj(C, '53.1 CONCEPT_MAP 是对象');
  eq(C.对象, '单元小结 主要概念之间的关系', '53.2 对象');
  const N = C.节点;
  arr(N, '53.3 节点非空数组');
  eq(N.length, 6, '53.4 六个节点');
  for (const k of ['溶质', '溶剂', '溶液', '不饱和溶液', '饱和溶液', '溶液中溶质的质量分数']) {
    ok(N.includes(k), `53.5 节点含 ${k}`);
  }
  const R = C.关系;
  arr(R, '53.6 关系非空数组');
  eq(R.length, 3, '53.7 三条关系');
  has(R[0], '溶质与溶剂', '53.8 关系 1');
  has(R[1], '不饱和溶液', '53.9 关系 2');
  has(R[2], '质量分数', '53.10 关系 3');
  has(C.转化, '增加溶质', '53.11 转化提增加溶质');
  has(C.转化, '升高温度', '53.12 转化提升高温度');
  has(C.转化, '结晶', '53.13 转化提结晶');
  str(C.caveat, '53.14 caveat');
}

/* ══════════ I solutionOf ══════════ */

/* 54. solutionOf 三态 */
{
  eq(M.solutionOf(''), null, '54.1 空串返回 null');
  eq(M.solutionOf(null), null, '54.2 null 返回 null');
  eq(M.solutionOf(undefined), null, '54.3 undefined 返回 null');
  eq(M.solutionOf('   '), null, '54.4 纯空白返回 null');
  const u = M.solutionOf('zzz完全无关qqq');
  obj(u, '54.5 未匹配返回对象');
  eq(Object.keys(u).length, 5, '54.6 未匹配共 5 键');
  eq(u.对象, null, '54.7 未匹配 对象 为 null');
  eq(u['定义或特征'], null, '54.8 未匹配 定义或特征 为 null');
  eq(u.判断, null, '54.9 未匹配 判断 为 null');
  eq(u.注意, null, '54.10 未匹配 注意 为 null');
  str(u['说明'], '54.11 未匹配有说明');
  const n = M.solutionOf('溶液');
  obj(n, '54.12 正常命中返回对象');
  eq(Object.keys(n).length, 4, '54.13 命中时 4 个业务字段');
  eq(n['说明'], undefined, '54.14 命中时没有 说明 键');
}

/* 55. solutionOf 溶液与溶质 */
{
  const A = M.solutionOf('溶液');
  eq(A.对象, '溶液', '55.1 对象是溶液');
  has(A['定义或特征'], '均一的、稳定的混合物', '55.2 定义');
  has(A.判断, '组成完全相同', '55.3 判断提均一');
  has(A.判断, '不会分离', '55.4 判断提稳定');
  has(A.注意, '纯净物', '55.5 注意提醒均一稳定不一定是溶液');
  const B = M.solutionOf('溶质');
  eq(B.对象, '溶质与溶剂', '55.6 对象是溶质与溶剂');
  has(B['定义或特征'], '被溶解的物质', '55.7 溶质定义');
  has(B['定义或特征'], '能溶解其他物质', '55.8 溶剂定义');
  has(B.判断, '量多', '55.9 判断提量多');
  has(B.判断, '水叫做溶剂', '55.10 判断提有水时水作溶剂');
  has(B.注意, '气体', '55.11 注意提溶质可以是气体');
  const C = M.solutionOf('溶剂');
  eq(C.对象, '溶质与溶剂', '55.12 溶剂也进溶质与溶剂分支');
  const D = M.solutionOf('硫酸铜溶液里的溶质');
  eq(D.对象, '溶质与溶剂', '55.13 具体溶液也进溶质与溶剂分支');
  const E = M.solutionOf('生理盐水');
  eq(E.对象, '溶质与溶剂', '55.14 生理盐水进溶质与溶剂分支');
}

/* 56. solutionOf 溶解性与吸热放热 */
{
  const A = M.solutionOf('碘和高锰酸钾');
  eq(A.对象, '同一种物质在不同溶剂中的溶解性', '56.1 对象');
  has(A['定义或特征'], '碘几乎不溶于水', '56.2 定义提碘');
  has(A['定义或特征'], '高锰酸钾几乎不溶于汽油', '56.3 定义提高锰酸钾');
  has(A.判断, '不同溶剂', '56.4 判断提不同溶剂');
  has(A.判断, '不同的物质', '56.5 判断提不同物质');
  has(A.注意, '实验 9-2', '56.6 注意指出出处');
  const B = M.solutionOf('溶解吸热');
  eq(B.对象, '溶解时的吸热或放热现象', '56.7 对象');
  has(B['定义或特征'], '热量的变化', '56.8 定义提热量变化');
  has(B['定义或特征'], '吸热现象', '56.9 定义提吸热');
  has(B['定义或特征'], '放热现象', '56.10 定义提放热');
  has(B.判断, '硝酸铵溶解吸热', '56.11 判断硝酸铵吸热');
  has(B.判断, '氢氧化钠溶解放热', '56.12 判断氢氧化钠放热');
  has(B.判断, '氯化钠溶解温度变化不明显', '56.13 判断氯化钠不明显');
  has(B.注意, '腐蚀性', '56.14 注意提腐蚀性');
  has(B.注意, '溅入眼中', '56.15 注意提防溅入眼中');
  const C = M.solutionOf('硝酸铵溶解');
  eq(C.对象, '溶解时的吸热或放热现象', '56.16 硝酸铵也进该分支');
  const D = M.solutionOf('氢氧化钠溶解');
  eq(D.对象, '溶解时的吸热或放热现象', '56.17 氢氧化钠也进该分支');
}

/* 57. solutionOf 乳化与浊液 */
{
  const A = M.solutionOf('乳化');
  eq(A.对象, '乳化现象', '57.1 对象是乳化现象');
  has(A['定义或特征'], '分散成无数细小的液滴', '57.2 定义提分散成小液滴');
  has(A['定义或特征'], '这种现象称为乳化', '57.3 定义给出名称');
  has(A.判断, '乳化不是溶解', '57.4 判断区分乳化与溶解');
  has(A.判断, '汽油', '57.5 判断提汽油是溶解');
  has(A.注意, '冲洗干净', '57.6 注意提能冲洗干净');
  const B = M.solutionOf('洗涤剂去油污');
  eq(B.对象, '乳化现象', '57.7 洗涤剂去油污进乳化分支');
  const C = M.solutionOf('乳浊液');
  eq(C.对象, '乳浊液', '57.8 对象是乳浊液');
  has(C['定义或特征'], '小液滴分散到液体里', '57.9 乳浊液定义');
  has(C['定义或特征'], '许多分子集合而成', '57.10 乳浊液小液滴由分子集合');
  has(C.判断, '不稳定', '57.11 乳浊液不稳定');
  has(C.判断, '又分为上下两层', '57.12 乳浊液分层');
  has(C.注意, '100 nm', '57.13 乳浊液粒子大于 100 nm');
  has(C.注意, '乳胶漆', '57.14 乳浊液举例乳胶漆');
  const D = M.solutionOf('悬浊液');
  eq(D.对象, '悬浊液', '57.15 对象是悬浊液');
  has(D['定义或特征'], '固体小颗粒', '57.16 悬浊液定义提固体小颗粒');
  has(D.判断, '沉降', '57.17 悬浊液会沉降');
  has(D.注意, '钡餐', '57.18 悬浊液举例钡餐');
  const E = M.solutionOf('钡餐');
  eq(E.对象, '悬浊液', '57.19 钡餐进悬浊液分支');
  has(E.注意, '硫酸钡', '57.20 钡餐是硫酸钡');
}

/* 58. solutionOf 粒子直径与用途 */
{
  const A = M.solutionOf('粒子直径');
  eq(A.对象, '分散粒子的直径', '58.1 对象');
  has(A['定义或特征'], '小于 1 nm', '58.2 溶液粒子小于 1 nm');
  has(A['定义或特征'], '大于 100 nm', '58.3 浊液粒子大于 100 nm');
  has(A.判断, '小于 1 nm 是溶液', '58.4 判断按直径分');
  has(A.注意, '不填', '58.5 注意声明 1~100 nm 不填');
  const B = M.solutionOf('溶液用途');
  eq(B.对象, '溶液的用途', '58.6 对象');
  has(B['定义或特征'], '广泛的用途', '58.7 定义提广泛用途');
  has(B.判断, '无土栽培', '58.8 判断提无土栽培');
  has(B.判断, '医疗', '58.9 判断提医疗');
  has(B.注意, '接触面积', '58.10 注意提接触面积');
  has(B.注意, '反应速率', '58.11 注意提反应速率');
  const C = M.solutionOf('无土栽培');
  eq(C.对象, '溶液的用途', '58.12 无土栽培进用途分支');
}

/* 59. solutionOf 未匹配 */
{
  const u = M.solutionOf('法拉第电磁感应');
  obj(u, '59.1 无关输入返回对象');
  eq(Object.keys(u).length, 5, '59.2 共 5 键');
  str(u['说明'], '59.3 有说明');
  has(u['说明'], '未匹配', '59.4 说明写未匹配');
  has(u['说明'], '覆盖', '59.5 说明列出覆盖范围');
}

/* ══════════ J saturateOf ══════════ */

/* 60. saturateOf 三态与定义 */
{
  eq(M.saturateOf(''), null, '60.1 空串返回 null');
  eq(M.saturateOf(null), null, '60.2 null 返回 null');
  eq(M.saturateOf('   '), null, '60.3 纯空白返回 null');
  const u = M.saturateOf('zzz完全无关qqq');
  eq(Object.keys(u).length, 5, '60.4 未匹配共 5 键');
  eq(u.对象, null, '60.5 未匹配 对象 为 null');
  str(u['说明'], '60.6 未匹配有说明');
  const n = M.saturateOf('饱和溶液');
  eq(Object.keys(n).length, 4, '60.7 命中时 4 个业务字段');
  eq(n.对象, '饱和溶液与不饱和溶液', '60.8 对象');
  has(n.条件, '一定温度下', '60.9 条件提一定温度');
  has(n.条件, '一定量溶剂', '60.10 条件提一定量溶剂');
  has(n.条件, '不能继续溶解', '60.11 条件提不能继续溶解');
  has(n.判断, '有剩余固体', '60.12 判断提剩余固体');
  has(n.依据, '才有确定的意义', '60.13 依据提前提条件');
  const B = M.saturateOf('不饱和溶液');
  eq(B.对象, '饱和溶液与不饱和溶液', '60.14 不饱和溶液同分支');
  has(B.条件, '还能继续溶解', '60.15 不饱和定义');
  const C = M.saturateOf('饱和溶液的定义');
  eq(C.对象, '饱和溶液与不饱和溶液', '60.16 带定义二字仍进该分支');
}

/* 61. saturateOf 转化两方向 */
{
  const A = M.saturateOf('不饱和变饱和');
  eq(A.对象, '不饱和溶液转化为饱和溶液', '61.1 对象是正向转化');
  has(A.条件, '增加溶质', '61.2 方法 1');
  has(A.条件, '蒸发溶剂', '61.3 方法 2');
  has(A.条件, '降低温度', '61.4 方法 3');
  has(A.判断, '三种方法', '61.5 判断说明三法任选其一');
  has(A.依据, '实验 9-5', '61.6 依据指出实验 9-5');
  const B = M.saturateOf('使接近饱和的硝酸钾溶液变为饱和溶液');
  eq(B.对象, '不饱和溶液转化为饱和溶液', '61.7 长句也进正向转化');
  const C = M.saturateOf('饱和变不饱和');
  eq(C.对象, '饱和溶液转化为不饱和溶液', '61.8 对象是反向转化');
  has(C.条件, '增加溶剂', '61.9 方法 1');
  has(C.条件, '升高温度', '61.10 方法 2');
  has(C.判断, '实验 9-6', '61.11 判断指出实验 9-6');
  has(C.依据, '可以变成不饱和溶液', '61.12 依据');
}

/* 62. saturateOf 结晶与晒盐 */
{
  const A = M.saturateOf('结晶');
  eq(A.对象, '结晶', '62.1 对象是结晶');
  has(A.条件, '蒸发溶剂', '62.2 条件方法 1');
  has(A.条件, '冷却热的饱和溶液', '62.3 条件方法 2');
  has(A.判断, '以晶体的形式析出', '62.4 判断提晶体析出');
  has(A.依据, '海水晒盐', '62.5 依据提海水晒盐');
  const B = M.saturateOf('析出晶体');
  eq(B.对象, '结晶', '62.6 析出晶体也进结晶分支');
  const C = M.saturateOf('海水晒盐');
  eq(C.对象, '海水晒盐', '62.7 对象是海水晒盐');
  has(C.条件, '蒸发池', '62.8 条件提蒸发池');
  has(C.条件, '结晶池', '62.9 条件提结晶池');
  has(C.判断, '先蒸发到饱和', '62.10 判断提先饱和再析出');
  has(C.依据, '苦卤', '62.11 依据提苦卤');
  const D = M.saturateOf('粗盐');
  eq(D.对象, '海水晒盐', '62.12 粗盐进晒盐分支');
  const E = M.saturateOf('苦卤');
  eq(E.对象, '海水晒盐', '62.13 苦卤进晒盐分支');
}

/* 63. saturateOf 氢氧化钙、限度、白糖晶体 */
{
  const A = M.saturateOf('氢氧化钙');
  eq(A.对象, '氢氧化钙的溶解度', '63.1 对象是氢氧化钙溶解度');
  has(A.条件, '随温度的升高而减小', '63.2 条件提随温度升高减小');
  has(A.判断, '升高温度反而会析出晶体', '63.3 判断提升温析出');
  has(A.依据, '图 9-13', '63.4 依据指出图 9-13');
  const B = M.saturateOf('溶解度随温度升高而减小');
  eq(B.对象, '氢氧化钙的溶解度', '63.5 无氢氧化钙三字也进该分支');
  const C = M.saturateOf('溶解限度');
  eq(C.对象, '溶解的限度', '63.6 对象是溶解的限度');
  has(C.条件, '有一定限度的', '63.7 条件提有限度');
  has(C.判断, '20 mL 水中', '63.8 判断提 20 mL 水');
  has(C.判断, '最大值', '63.9 判断提最大值');
  has(C.依据, '溶解度表示', '63.10 依据提用溶解度表示');
  const D = M.saturateOf('白糖晶体');
  eq(D.对象, '自制白糖晶体', '63.11 对象是自制白糖晶体');
  has(D.条件, '20 mL 开水', '63.12 条件提 20 mL 开水');
  has(D.判断, '水分缓慢蒸发', '63.13 判断提水分缓慢蒸发');
  has(D.依据, '图 9-17', '63.14 依据指出图 9-17');
}

/* 64. saturateOf 未匹配 */
{
  const u = M.saturateOf('法拉第电磁感应');
  eq(Object.keys(u).length, 5, '64.1 共 5 键');
  has(u['说明'], '未匹配', '64.2 说明写未匹配');
  has(u['说明'], '饱和', '64.3 说明列出覆盖范围');
}

/* ══════════ K solubilityOf ══════════ */

/* 65. solubilityOf 三态与固体溶解度 */
{
  eq(M.solubilityOf(''), null, '65.1 空串返回 null');
  eq(M.solubilityOf(null), null, '65.2 null 返回 null');
  eq(M.solubilityOf('   '), null, '65.3 纯空白返回 null');
  const u = M.solubilityOf('zzz完全无关qqq');
  eq(Object.keys(u).length, 5, '65.4 未匹配共 5 键');
  eq(u.对象, null, '65.5 未匹配 对象 为 null');
  str(u['说明'], '65.6 未匹配有说明');
  const n = M.solubilityOf('固体溶解度');
  eq(Object.keys(n).length, 4, '65.7 命中时 4 个业务字段');
  eq(n.对象, '固体溶解度', '65.8 对象是固体溶解度');
  has(n['定义或规律'], '一定温度下', '65.9 定义提一定温度');
  has(n['定义或规律'], '100 g 溶剂', '65.10 定义提 100 g 溶剂');
  has(n['定义或规律'], '达到饱和状态', '65.11 定义提饱和状态');
  has(n.影响因素, '缺一不可', '65.12 影响因素提四要素缺一不可');
  has(n.注意, '不指明溶剂', '65.13 注意提默认溶剂');
  has(n.注意, '36 g 氯化钠', '65.14 注意举例 36 g 氯化钠');
  eq(M.solubilityOf('溶解度').对象, '固体溶解度', '65.15 裸溶解度进定义分支');
  eq(M.solubilityOf('溶解度的定义').对象, '固体溶解度', '65.16 带定义二字仍进定义分支');
}

/* 66. solubilityOf 等级、曲线、规律 */
{
  const A = M.solubilityOf('易溶');
  eq(A.对象, '溶解度的相对大小', '66.1 易溶进等级分支');
  has(A['定义或规律'], '0.01', '66.2 等级提 0.01');
  has(A['定义或规律'], '难溶', '66.3 等级提难溶');
  has(A['定义或规律'], '易溶', '66.4 等级提易溶');
  has(A.影响因素, '20 ℃', '66.5 等级以 20 ℃ 为准');
  eq(M.solubilityOf('难溶').对象, '溶解度的相对大小', '66.6 难溶同分支');
  eq(M.solubilityOf('微溶').对象, '溶解度的相对大小', '66.7 微溶同分支');
  const B = M.solubilityOf('溶解度曲线');
  eq(B.对象, '溶解度曲线', '66.8 曲线分支');
  has(B['定义或规律'], '随温度变化', '66.9 曲线定义');
  has(B.影响因素, '纵坐标', '66.10 曲线纵坐标');
  has(B.影响因素, '横坐标', '66.11 曲线横坐标');
  has(B.注意, '查出', '66.12 曲线用途查溶解度');
  const C = M.solubilityOf('多数固体溶解度随温度升高而增大');
  eq(C.对象, '固体溶解度随温度变化的规律', '66.13 规律分支');
  has(C['定义或规律'], '随温度的升高而增大', '66.14 规律提多数增大');
  has(C['定义或规律'], '硝酸钾', '66.15 规律举硝酸钾');
  has(C['定义或规律'], '氯化钠', '66.16 规律举氯化钠');
  has(C['定义或规律'], '氢氧化钙', '66.17 规律举氢氧化钙');
  has(C.注意, '蒸发结晶', '66.18 规律应用提蒸发结晶');
  has(C.注意, '降温结晶', '66.19 规律应用提降温结晶');
  eq(M.solubilityOf('溶解度随温度升高而减小').对象, '固体溶解度随温度变化的规律', '66.19 减小写法也进规律分支');
}

/* 67. solubilityOf 气体、表9-1、数据处理、表述含义 */
{
  const A = M.solubilityOf('气体的溶解度');
  eq(A.对象, '气体的溶解度', '67.1 气体分支');
  has(A['定义或规律'], '101 kPa', '67.2 气体定义提 101 kPa');
  has(A['定义或规律'], '1 体积水', '67.3 气体定义提 1 体积水');
  has(A['定义或规律'], '体积', '67.4 气体以体积计');
  has(A.影响因素, '压强', '67.5 影响因素提压强');
  has(A.影响因素, '温度', '67.6 影响因素提温度');
  has(A.影响因素, '汽水', '67.7 影响因素举汽水');
  has(A.影响因素, '打嗝', '67.8 影响因素举打嗝');
  has(A.注意, '体积来表示', '67.8b 注意提用体积表示');
  eq(M.solubilityOf('气体溶解度').对象, '气体的溶解度', '67.9 无的也进气体分支');
  const B = M.solubilityOf('表9-1');
  eq(B.对象, '表 9-1 几种物质在不同温度时的溶解度', '67.10 表 9-1 分支');
  has(B['定义或规律'], '四种物质', '67.11 表列出四种物质');
  has(B.注意, '不推断', '67.12 表注意声明不推断温度');
  const C = M.solubilityOf('数据处理');
  eq(C.对象, '数据处理', '67.13 数据处理分支');
  has(C['定义或规律'], '抽取并推导', '67.14 数据处理定义');
  has(C['定义或规律'], '列表法', '67.15 方法列表法');
  has(C['定义或规律'], '作图法', '67.16 方法作图法');
  const D = M.solubilityOf('60℃时硝酸钾的溶解度是110g');
  eq(D.对象, '溶解度的表述含义', '67.17 具体数值进表述含义分支');
  has(D['定义或规律'], '110 g', '67.18 表述含义提 110 g');
  has(D['定义或规律'], '100 g 水', '67.19 表述含义提 100 g 水');
  eq(M.solubilityOf('110 g').对象, '溶解度的表述含义', '67.20 纯数值也进表述含义');
}

/* 68. solubilityOf 未匹配 */
{
  const u = M.solubilityOf('法拉第电磁感应');
  eq(Object.keys(u).length, 5, '68.1 共 5 键');
  has(u['说明'], '未匹配', '68.2 说明写未匹配');
  has(u['说明'], '溶解度', '68.3 说明列出覆盖范围');
}

/* ══════════ L concentrationOf ══════════ */

/* 69. concentrationOf 三态与质量分数 */
{
  eq(M.concentrationOf(''), null, '69.1 空串返回 null');
  eq(M.concentrationOf(null), null, '69.2 null 返回 null');
  eq(M.concentrationOf('   '), null, '69.3 纯空白返回 null');
  const u = M.concentrationOf('zzz完全无关qqq');
  eq(Object.keys(u).length, 5, '69.4 未匹配共 5 键');
  eq(u.对象, null, '69.5 未匹配 对象 为 null');
  str(u['说明'], '69.6 未匹配有说明');
  const n = M.concentrationOf('溶质的质量分数');
  eq(Object.keys(n).length, 4, '69.7 命中时 4 个业务字段');
  eq(n.对象, '溶质的质量分数', '69.8 对象是溶质的质量分数');
  has(n['公式或做法'], '溶质质量与溶液质量之比', '69.9 公式提定义');
  has(n['公式或做法'], '100%', '69.10 公式乘 100%');
  has(n.例题, '35 g 氯化钾溶液', '69.11 例题是蒸干氯化钾');
  has(n.例题, '20%', '69.12 例题答案 20%');
  has(n.注意, '分母是溶液质量', '69.13 注意提分母');
  has(n.注意, '不是溶剂质量', '69.14 注意区分溶剂质量');
  eq(M.concentrationOf('质量分数').对象, '溶质的质量分数', '69.15 质量分数同分支');
  eq(M.concentrationOf('浓度').对象, '溶质的质量分数', '69.16 浓度同分支');
  eq(M.concentrationOf('蒸干35g氯化钾溶液').对象, '溶质的质量分数', '69.17 蒸干写法同分支');
}

/* 70. concentrationOf 稀释与体积分数 */
{
  const A = M.concentrationOf('稀释');
  eq(A.对象, '溶液的稀释', '70.1 对象是溶液的稀释');
  has(A['公式或做法'], '溶质的质量不变', '70.2 依据是溶质质量不变');
  has(A['公式或做法'], '浓溶液质量 × 浓溶液质量分数', '70.3 等式左侧');
  has(A['公式或做法'], '稀溶液质量 × 稀溶液质量分数', '70.4 等式右侧');
  has(A.例题, '245 g', '70.5 例题给出 245 g');
  has(A.例题, '195 g', '70.6 例题给出 195 g');
  has(A.注意, '不是溶液质量不变', '70.7 注意区分溶液质量');
  const B = M.concentrationOf('体积分数');
  eq(B.对象, '体积分数', '70.8 对象是体积分数');
  has(B['公式或做法'], '体积分数来表示溶液的浓度', '70.9 体积分数原文');
  has(B.例题, '75%', '70.10 例题 75% 乙醇');
  has(B.注意, '不能直接换算', '70.11 注意提不能直接换算');
  has(B.注意, '密度', '70.12 注意提需要密度');
}

/* 71. concentrationOf 分界、配制、浓稀、例题1 */
{
  const A = M.concentrationOf('饱和溶液的浓稀');
  eq(A.对象, '溶液的浓稀', '71.1 对象是溶液的浓稀');
  has(A['公式或做法'], '粗略', '71.2 浓稀是粗略说法');
  has(A.注意, '定性描述', '71.3 注意提定性描述');
  has(A.注意, '定量描述', '71.3b 注意提定量描述');
  const B = M.concentrationOf('配制');
  eq(B.对象, '配制一定溶质质量分数的溶液', '71.4 对象是配制');
  has(B['公式或做法'], '计算', '71.5 步骤含计算');
  has(B['公式或做法'], '称量', '71.6 步骤含称量');
  has(B['公式或做法'], '量取', '71.7 步骤含量取');
  has(B['公式或做法'], '溶解', '71.8 步骤含溶解');
  has(B.注意, '标签', '71.9 注意提贴标签');
  const C = M.concentrationOf('选种');
  eq(C.对象, '例题 1 配制选种用的氯化钠溶液', '71.10 选种进例题 1 分支');
  has(C.例题, '150 kg', '71.11 例题 1 提 150 kg');
  has(C.例题, '24 kg', '71.12 例题 1 给出 24 kg');
  has(C.例题, '126 kg', '71.13 例题 1 给出 126 kg');
}

/* 72. concentrationOf 未匹配 */
{
  const u = M.concentrationOf('法拉第电磁感应');
  eq(Object.keys(u).length, 5, '72.1 共 5 键');
  has(u['说明'], '未匹配', '72.2 说明写未匹配');
  has(u['说明'], '质量分数', '72.3 说明列出覆盖范围');
}

/* ══════════ M expOf ══════════ */

/* 73. expOf 三态与实验 9-1~9-3 */
{
  eq(M.expOf(''), null, '73.1 空串返回 null');
  eq(M.expOf(null), null, '73.2 null 返回 null');
  eq(M.expOf('   '), null, '73.3 纯空白返回 null');
  const u = M.expOf('zzz完全无关qqq');
  eq(Object.keys(u).length, 5, '73.4 未匹配共 5 键');
  eq(u.实验, null, '73.5 未匹配 实验 为 null');
  str(u['说明'], '73.6 未匹配有说明');
  const n = M.expOf('实验9-1');
  eq(Object.keys(n).length, 4, '73.7 命中时 4 个业务字段');
  has(n.实验, '实验 9-1', '73.8 实验 9-1 编号');
  has(n.实验, '蔗糖溶解', '73.9 实验 9-1 名称');
  has(n.操作, '20 mL 水', '73.10 实验 9-1 操作');
  has(n.操作, '玻璃棒搅拌', '73.11 实验 9-1 提玻璃棒');
  has(n['现象或结论'], '蔗糖溶液', '73.12 实验 9-1 结论');
  has(n.注意, '没有消失', '73.13 实验 9-1 注意');
  const B = M.expOf('实验9-2');
  has(B.实验, '碘和高锰酸钾', '73.14 实验 9-2 名称');
  has(B.操作, '碘', '73.15 实验 9-2 操作提碘');
  has(B['现象或结论'], '不同溶剂', '73.16 实验 9-2 结论提不同溶剂');
  const C = M.expOf('实验9-3');
  has(C.实验, '乙醇', '73.17 实验 9-3 名称提乙醇');
  has(C['现象或结论'], '乙醇', '73.18 实验 9-3 结论提乙醇');
}

/* 74. expOf 实验 9-4~9-6 */
{
  const A = M.expOf('乳化实验');
  has(A.实验, '实验 9-4', '74.1 实验 9-4 编号');
  has(A.实验, '乳化', '74.2 实验 9-4 名称');
  has(A['现象或结论'], '乳化', '74.3 实验 9-4 结论提乳化');
  const B = M.expOf('实验9-5');
  has(B.实验, '实验 9-5', '74.4 实验 9-5 编号');
  has(B.实验, '氯化钠', '74.5 实验 9-5 名称');
  has(B.操作, '20 mL 水', '74.6 实验 9-5 操作');
  has(B['现象或结论'], '饱和', '74.7 实验 9-5 结论提饱和');
  const C = M.expOf('氯化钠溶解');
  has(C.实验, '实验 9-5', '74.8 氯化钠溶解进 9-5');
  const D = M.expOf('实验9-6');
  has(D.实验, '实验 9-6', '74.9 实验 9-6 编号');
  has(D.实验, '硝酸钾', '74.10 实验 9-6 名称');
  has(D.操作, '加热', '74.11 实验 9-6 操作提加热');
  const E = M.expOf('硝酸钾溶解');
  has(E.实验, '实验 9-6', '74.12 硝酸钾溶解进 9-6');
}

/* 75. expOf 实验 9-7、9-8、实验活动5、探究 */
{
  const A = M.expOf('实验9-7');
  has(A.实验, '实验 9-7', '75.1 实验 9-7 编号');
  has(A.实验, '硫酸铜', '75.2 实验 9-7 名称提硫酸铜');
  has(A.操作, '0.1 g', '75.3 实验 9-7 操作提 0.1 g');
  has(A.操作, '2 g', '75.4 实验 9-7 操作提 2 g');
  has(A['现象或结论'], '颜色越深', '75.5 实验 9-7 结论');
  has(A.注意, '变量控制', '75.6 实验 9-7 注意提变量控制');
  const B = M.expOf('实验9-8');
  has(B.实验, '实验 9-8', '75.7 实验 9-8 编号');
  has(B.实验, '氯化钠', '75.8 实验 9-8 名称提氯化钠');
  has(B['现象或结论'], '36 g', '75.9 实验 9-8 结论提 36 g');
  const C = M.expOf('实验活动5');
  has(C.实验, '一定溶质质量分数', '75.10 实验活动5 名称');
  has(C.操作, '6%', '75.11 实验活动5 操作提 6%');
  has(C.操作, '计算', '75.12 实验活动5 步骤含计算');
  has(C['现象或结论'], '3 g', '75.13 实验活动5 结论提 3 g');
  has(C.注意, '标签', '75.14 实验活动5 注意提标签');
  has(C.注意, 'OCR', '75.15 实验活动5 注意声明 OCR');
  const D = M.expOf('配制一定溶质质量分数');
  has(D.实验, '一定溶质质量分数', '75.16 配制写法也进实验活动5');
  const E = M.expOf('探究');
  has(E.实验, '探究', '75.17 探究分支');
  has(E.实验, '吸热或放热', '75.18 探究名称提吸热放热');
  const F = M.expOf('溶解时的吸热放热');
  has(F.实验, '探究', '75.19 吸热放热写法也进探究分支');
}

/* 76. expOf 未匹配 */
{
  const u = M.expOf('法拉第电磁感应');
  eq(Object.keys(u).length, 5, '76.1 共 5 键');
  has(u['说明'], '未匹配', '76.2 说明写未匹配');
  has(u['说明'], '实验', '76.3 说明列出覆盖范围');
}

/* ══════════ N layerOf ══════════ */

/* 77. layerOf 三态与三层 */
{
  eq(M.layerOf(''), null, '77.1 空串返回 null');
  eq(M.layerOf(null), null, '77.2 null 返回 null');
  eq(M.layerOf('   '), null, '77.3 纯空白返回 null');
  const u = M.layerOf('zzz完全无关qqq');
  eq(Object.keys(u).length, 5, '77.4 未匹配共 5 键');
  eq(u['层'], null, '77.5 未匹配 层 为 null');
  str(u['说明'], '77.6 未匹配有说明');
  const A = M.layerOf('溶液是什么');
  eq(Object.keys(A).length, 4, '77.7 命中时 4 个业务字段');
  eq(A['层'], '溶解层', '77.8 溶液进溶解层');
  has(A.核心问题, '分散', '77.9 溶解层核心问题');
  has(A.判据, '1 nm', '77.10 溶解层判据提 1 nm');
  has(A.边界, '不管', '77.11 溶解层边界');
  const B = M.layerOf('饱和溶液');
  eq(B['层'], '限度层', '77.12 饱和进限度层');
  has(B.核心问题, '最多能溶解多少', '77.13 限度层核心问题提最多');
  has(B.判据, '溶解度', '77.14 限度层判据提溶解度');
  const C = M.layerOf('质量分数');
  eq(C['层'], '浓度层', '77.15 质量分数进浓度层');
  has(C.核心问题, '溶质占多少', '77.16 浓度层核心问题');
  has(C.判据, '溶液质量', '77.17 浓度层判据提溶液质量');
  has(C.边界, '不管上限', '77.18 浓度层边界不管上限');
  eq(M.layerOf('溶解度').层, '限度层', '77.19 溶解度进限度层');
  eq(M.layerOf('结晶').层, '限度层', '77.20 结晶进限度层');
  eq(M.layerOf('乳化').层, '溶解层', '77.21 乳化进溶解层');
  eq(M.layerOf('稀释').层, '浓度层', '77.22 稀释进浓度层');
  eq(M.layerOf('配制').层, '浓度层', '77.23 配制进浓度层');
}

/* ══════════ O 跨函数 ══════════ */

/* 78. 六函数三态全量 */
{
  const F = ['solutionOf', 'saturateOf', 'solubilityOf', 'concentrationOf', 'expOf', 'layerOf'];
  for (const f of F) {
    eq(M[f](''), null, `78.1 ${f} 空串 null`);
    eq(M[f](null), null, `78.2 ${f} null 返回 null`);
    eq(M[f](undefined), null, `78.3 ${f} undefined 返回 null`);
    eq(M[f]('   '), null, `78.4 ${f} 纯空白 null`);
    const u = M[f]('zzz完全无关qqq');
    eq(Object.keys(u).length, 5, `78.5 ${f} 未匹配 5 键`);
    str(u['说明'], `78.6 ${f} 未匹配有说明`);
  }
  eq(M.trapOf(''), null, '78.7 trapOf 空串 null');
  eq(M.trapOf(null), null, '78.8 trapOf null 返回 null');
  eq(M.trapOf('zzz完全无关qqq'), null, '78.9 trapOf 未匹配 null 不返回对象');
}

/* 79. 跨函数分工不重叠 */
{
  eq(M.solutionOf('溶液').对象, '溶液', '79.1 溶液归 solutionOf');
  eq(M.saturateOf('饱和溶液').对象, '饱和溶液与不饱和溶液', '79.2 饱和归 saturateOf');
  eq(M.solubilityOf('固体溶解度').对象, '固体溶解度', '79.3 溶解度归 solubilityOf');
  eq(M.concentrationOf('溶质的质量分数').对象, '溶质的质量分数', '79.4 质量分数归 concentrationOf');
  ok(String(M.expOf('实验9-1').实验).includes('实验 9-1'), '79.5 实验归 expOf');
  eq(M.layerOf('溶液')['层'], '溶解层', '79.6 层归属归 layerOf');
  eq(M.solutionOf('溶液')['实验'], undefined, '79.7 solutionOf 无 实验 字段');
  eq(M.expOf('实验9-1').对象, undefined, '79.8 expOf 无 对象 字段');
  eq(M.layerOf('溶液').判断, undefined, '79.9 layerOf 无 判断 字段');
  const fields = {
    solutionOf: ['对象', '定义或特征', '判断', '注意'],
    saturateOf: ['对象', '条件', '判断', '依据'],
    solubilityOf: ['对象', '定义或规律', '影响因素', '注意'],
    concentrationOf: ['对象', '公式或做法', '例题', '注意'],
    expOf: ['实验', '操作', '现象或结论', '注意'],
    layerOf: ['层', '核心问题', '判据', '边界'],
  };
  const samples = {
    solutionOf: '溶液', saturateOf: '饱和溶液', solubilityOf: '固体溶解度',
    concentrationOf: '溶质的质量分数', expOf: '实验9-1', layerOf: '溶液',
  };
  for (const f of Object.keys(fields)) {
    const r = M[f](samples[f]);
    eq(Object.keys(r).sort().join('|'), fields[f].slice().sort().join('|'), `79.10 ${f} 字段集合完全一致`);
    for (const k of fields[f]) {
      ok(k !== '说明', `79.11 ${f} 业务字段不含保留键名`);
      ok(r[k] != null && String(r[k]).length > 0, `79.12 ${f}.${k} 非空`);
    }
  }
}

/* ══════════ P TRAPS ══════════ */

/* 80. TRAPS 总量与分布 */
{
  const T = M.TRAPS;
  arr(T, '80.1 TRAPS 非空数组');
  eq(T.length, 294, '80.2 共 294 条');
  eq(T.filter(t => t.ok).length, 197, '80.3 判对 197 条');
  eq(T.filter(t => !t.ok).length, 97, '80.4 判错 97 条');
  eq(T.filter(t => t.a === '对').length, 197, '80.5 a 为 对 的 197 条');
  eq(T.filter(t => t.a === '错').length, 97, '80.6 a 为 错 的 97 条');
  const s = new Set(T.map(t => NQ(t.q)));
  eq(s.size, 294, '80.7 题干去空白后无重复');
  ok(T.filter(t => t.ok).length + T.filter(t => !t.ok).length === T.length, '80.8 ok 与 a 覆盖全量');
}

/* 81. TRAPS 字段完整性 */
{
  const T = M.TRAPS;
  let bad = 0, shortWhy = 0, minWhy = 999, badA = 0, badOk = 0, badQ = 0;
  for (const t of T) {
    if (typeof t.q !== 'string' || t.q.length < 4) badQ++;
    if (t.a !== '对' && t.a !== '错') badA++;
    if (t.ok !== (t.a === '对')) badOk++;
    if (typeof t.why !== 'string' || t.why.length < 6) shortWhy++;
    if (typeof t.why === 'string' && t.why.length < minWhy) minWhy = t.why.length;
    if (Object.keys(t).length !== 4) bad++;
  }
  eq(bad, 0, '81.1 每条恰好 4 个键');
  eq(badQ, 0, '81.2 题干均有效');
  eq(badA, 0, '81.3 a 只能是 对 或 错');
  eq(badOk, 0, '81.4 ok 与 a 完全一致');
  eq(shortWhy, 0, '81.5 why 均不少于 6 字符');
  ok(minWhy >= 6, '81.6 why 最短不少于 6');
  const keys = new Set();
  for (const t of T) keys.add(Object.keys(t).sort().join('|'));
  eq(keys.size, 1, '81.7 全部条目键集合一致');
}

/* 82. TRAPS 抽查三组 */
{
  const T = M.TRAPS;
  const A = T.find(t => NQ(t.q) === NQ('溶液是一种或几种物质分散到另一种物质里形成的均一的、稳定的混合物。'));
  obj(A, '82.1 溶液定义条存在');
  eq(A.a, '对', '82.2 溶液定义条判对');
  eq(A.ok, true, '82.3 ok 为 true');
  const B = T.find(t => NQ(t.q) === NQ('饱和溶液一定是浓溶液。'));
  obj(B, '82.4 饱和溶液浓溶液条存在');
  eq(B.a, '错', '82.5 该条判错');
  has(B.why, '饱和', '82.6 该条解释提饱和');
  const C = T.find(t => NQ(t.q) === NQ('饱和溶液的浓稀与是否饱和没有必然关系。'));
  obj(C, '82.7 改写条存在');
  eq(C.a, '对', '82.8 改写条判对');
  const D = T.find(t => NQ(t.q).includes('溶解度'));
  obj(D, '82.9 含溶解度字样的条目存在');
  str(D.why, '82.10 该条解释有效');
}

/* 83. trapOf 三级匹配 */
{
  const T = M.TRAPS;
  const q0 = T[0].q;
  eq(M.trapOf(q0).a, T[0].a, '83.1 精确匹配命中');
  eq(M.trapOf('  ' + q0 + '  ').a, T[0].a, '83.2 含空白仍命中');
  const noDot = q0.replace(/。$/, '');
  eq(M.trapOf(noDot).a, T[0].a, '83.3 缺句号仍命中');
  let selfHit = 0;
  for (const t of T) { const r = M.trapOf(t.q); if (!r || r.a !== t.a) selfHit++; }
  eq(selfHit, 0, '83.4 294 条全部自命中');
  const long = T.find(t => NQ(t.q).length >= 12);
  obj(long, '83.5 存在长题干条目');
  eq(M.trapOf(NQ(long.q).slice(0, 12)).a, long.a, '83.6 长题干截前 12 字命中');
  eq(M.trapOf('zzz完全无关qqq'), null, '83.7 无关输入返回 null');
  eq(M.trapOf(''), null, '83.8 空串返回 null');
  eq(M.trapOf(null), null, '83.9 null 返回 null');
}

/* ══════════ Q Inferred 与汇总 ══════════ */

/* 84. aInferredFlag 与 caveat 一致性 */
{
  const CONST = {
    UNIT_OPENING: M.UNIT_OPENING, UNIT_SKELETON: M.UNIT_SKELETON,
    TOPIC1_KNOW: M.TOPIC1_KNOW, SOLUTION_DEF: M.SOLUTION_DEF,
    SOLUTE_SOLVENT: M.SOLUTE_SOLVENT, EXP_9_1: M.EXP_9_1, EXP_9_2: M.EXP_9_2,
    EXP_9_3: M.EXP_9_3, SOLUTION_USES: M.SOLUTION_USES, DISSOLVE_HEAT: M.DISSOLVE_HEAT,
    EMULSION: M.EMULSION, SUSPENSION: M.SUSPENSION, PARTICLE_SIZE: M.PARTICLE_SIZE,
    TOPIC2_KNOW: M.TOPIC2_KNOW, SATURATED_DEF: M.SATURATED_DEF,
    EXP_9_5: M.EXP_9_5, EXP_9_6: M.EXP_9_6, SATURATION_CONVERT: M.SATURATION_CONVERT,
    CRYSTALLIZATION: M.CRYSTALLIZATION, SEA_SALT: M.SEA_SALT,
    SOLUBILITY_DEF: M.SOLUBILITY_DEF, SOLUBILITY_TABLE_9_1: M.SOLUBILITY_TABLE_9_1,
    SOLUBILITY_CURVE: M.SOLUBILITY_CURVE, SOLUBILITY_RULES: M.SOLUBILITY_RULES,
    GAS_SOLUBILITY: M.GAS_SOLUBILITY, DATA_PROCESS: M.DATA_PROCESS,
    TOPIC3_KNOW: M.TOPIC3_KNOW, MASS_FRACTION_DEF: M.MASS_FRACTION_DEF,
    EXP_9_7: M.EXP_9_7, EXP_9_8: M.EXP_9_8, EXAMPLE_1: M.EXAMPLE_1,
    EXAMPLE_2: M.EXAMPLE_2, VOLUME_FRACTION: M.VOLUME_FRACTION,
    SATURATION_WARNING: M.SATURATION_WARNING, EXP_ACT_5: M.EXP_ACT_5,
    DILUTE_BASIS: M.DILUTE_BASIS, CONCEPT_MAP: M.CONCEPT_MAP,
  };
  const names = Object.keys(CONST);
  eq(names.length, 37, '84.1 单个常量 37 个（另 3 个为习题数组）');
  let noCaveat = 0, caveatShort = 0;
  for (const n of names) {
    const c = CONST[n];
    obj(c, `84.2 ${n} 是对象`);
    if (typeof c.caveat !== 'string') noCaveat++;
    else if (c.caveat.length <= 10) caveatShort++;
    if (c.aInferredFlag !== undefined) eq(c.aInferredFlag, true, `84.3 ${n} aInferredFlag 只出现即为 true`);
    if (c.aInferred !== undefined) ok(c.aInferredFlag === true, `84.4 ${n} 有 aInferred 必有 aInferredFlag`);
  }
  eq(noCaveat, 0, '84.5 全部常量都有 caveat');
  eq(caveatShort, 0, '84.6 caveat 均超过 10 字符');
}

/* 85. 常量总数与导出清单 */
{
  const EXPORTS = [
    'UNIT_OPENING', 'UNIT_SKELETON', 'TOPIC1_KNOW', 'SOLUTION_DEF', 'SOLUTE_SOLVENT',
    'EXP_9_1', 'EXP_9_2', 'EXP_9_3', 'SOLUTION_USES', 'DISSOLVE_HEAT', 'EMULSION',
    'SUSPENSION', 'PARTICLE_SIZE', 'TOPIC1_EXERCISES', 'TOPIC2_KNOW', 'SATURATED_DEF',
    'EXP_9_5', 'EXP_9_6', 'SATURATION_CONVERT', 'CRYSTALLIZATION', 'SEA_SALT',
    'SOLUBILITY_DEF', 'SOLUBILITY_TABLE_9_1', 'SOLUBILITY_CURVE', 'SOLUBILITY_RULES',
    'GAS_SOLUBILITY', 'DATA_PROCESS', 'TOPIC2_EXERCISES', 'TOPIC3_KNOW',
    'MASS_FRACTION_DEF', 'EXP_9_7', 'EXP_9_8', 'EXAMPLE_1', 'EXAMPLE_2',
    'VOLUME_FRACTION', 'SATURATION_WARNING', 'TOPIC3_EXERCISES', 'EXP_ACT_5',
    'DILUTE_BASIS', 'CONCEPT_MAP',
  ];
  eq(EXPORTS.length, 40, '85.1 常量清单 40 个');
  for (const n of EXPORTS) ok(M[n] !== undefined, `85.2 导出存在 ${n}`);
  const FNS = ['solutionOf', 'saturateOf', 'solubilityOf', 'concentrationOf', 'expOf', 'layerOf'];
  for (const f of FNS) eq(typeof M[f], 'function', `85.3 函数 ${f}`);
  ok(Array.isArray(M.TRAPS), '85.4 TRAPS 是数组');
  eq(typeof M.trapOf, 'function', '85.5 trapOf 是函数');
  const total = Object.keys(M).length;
  eq(total, 48, '85.6 导出总数 48（40 常量 + 6 函数 + TRAPS + trapOf）');
  eq(total, EXPORTS.length + FNS.length + 2, '85.7 导出总数与清单对账');
}

/* 86. 汇总 */
{
  const total = M.TRAPS.length
    + M.TOPIC1_EXERCISES.length
    + M.TOPIC2_EXERCISES.length
    + M.TOPIC3_EXERCISES.length;
  eq(total, 319, '86.1 判断题 294 + 习题 25 条');
  eq(M.TOPIC1_EXERCISES.length + M.TOPIC2_EXERCISES.length + M.TOPIC3_EXERCISES.length, 25, '86.2 习题共 25 条');
  ok(pass > 0, '86.3 断言已执行');
  if (fails.length) {
    console.log('失败 ' + fails.length + ' 条：');
    for (const f of fails) console.log('  ✗ ' + f);
  }
  console.log('断言 ' + (pass + fails.length) + ' · 通过 ' + pass + ' · 失败 ' + fails.length);
  if (fails.length) process.exitCode = 1;
}
