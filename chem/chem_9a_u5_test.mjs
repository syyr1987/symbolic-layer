/* chem_9a_u5_test.mjs —— 九上第五单元「化学方程式」测试层
 * 三层：定律层 → 符号层 → 计算层
 */
import * as M from './chem_9a_u5.mjs';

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

/* ══════ 01 导出完整性 ══════ */
{
  const need = [
    'UNIT_OPENING', 'LAVOISIER', 'EXP_5_PLAN1', 'EXP_5_PLAN2', 'EXP_5_1', 'EXP_5_2',
    'MASS_CONSERVATION', 'MASS_EXPLAIN', 'MASS_HISTORY',
    'CHEM_EQ_DEF', 'EQ_INFO', 'TOPIC1_KNOW', 'TOPIC1_EXERCISES',
    'WRITE_PRINCIPLES', 'BALANCE_METHOD', 'WRITE_STEPS', 'CONDITION_SYMBOL',
    'TOPIC2_KNOW', 'TOPIC2_EXERCISES',
    'CALC_INTRO', 'CALC_STEPS', 'CALC_EX1', 'CALC_EX2', 'CALC_PRACTICE',
    'TOPIC3_KNOW', 'TOPIC3_EXERCISES', 'UNIT_SUMMARY', 'UNIT_SKELETON',
  ];
  eq(need.length, 28, '01 常量清单 28 个');
  for (const k of need) ok(k in M, `01 缺导出 ${k}`);
  const all = Object.keys(M);
  eq(all.length, 35, '01 导出总数 35');
  eq(all.filter((k) => typeof M[k] === 'function').length, 6, '01 函数 6 个');
  ok(Array.isArray(M.TRAPS), '01 TRAPS 是数组');
}

/* ══════ 02 单元扉页 ══════ */
{
  const o = M.UNIT_OPENING;
  eq(o.unit, '第五单元', '02 单元号');
  eq(o.title, '化学方程式', '02 单元名');
  eq(o.topics.length, 3, '02 课题数 3');
  eq(o.topics.map((t) => t.no).join('/'), '课题1/课题2/课题3', '02 课题号序列');
  eq(o.topics.map((t) => t.name).join('/'), '质量守恒定律/如何正确书写化学方程式/利用化学方程式的简单计算', '02 课题名序列');
  for (const t of o.topics) eq(t.page, null, `02 ${t.no} 页码未臆造`);
  has(o.caveat, '页码', '02 caveat 说明页码丢失');
}

/* ══════ 03 拉瓦锡定量实验 ══════ */
{
  const o = M.LAVOISIER;
  eq(o.who, '拉瓦锡', '03 人物');
  eq(o.year, 1774, '03 年份');
  has(o.what, '定量', '03 定性→定量');
  has(o.what, '质量', '03 提到质量关系');
  eq(o.data.reactant, '氧化汞', '03 反应物');
  has(o.data.reactantMass, '45.0', '03 氧化汞 45.0 份');
  eq(o.data.products.length, 2, '03 产物 2 种');
  eq(o.data.products.map((p) => p.name).join('/'), '汞/氧气', '03 产物名序列');
  has(o.data.products[0].mass, '41.5', '03 汞 41.5 份');
  has(o.data.products[1].mass, '3.5', '03 氧气 3.5 份');
  eq(o.sum, '41.5 + 3.5 = 45.0', '03 加法式');
  has(o.conclusion, '没有改变', '03 结论');
  has(o.question, '巧合', '03 追问句');
  has(o.caveat, 'OCR', '03 caveat 标 OCR');
}

/* ══════ 04 质量守恒定律定义 ══════ */
{
  const o = M.MASS_CONSERVATION;
  has(o.def, '参加化学反应的各物质的质量总和', '04 定义前半');
  has(o.def, '反应后生成的各物质的质量总和', '04 定义后半');
  has(o.def, '质量守恒定律', '04 定义收尾');
  eq(o.pieces.subject, '参加化学反应的各物质', '04 主体限定');
  eq(o.pieces.left, '质量总和', '04 左端');
  eq(o.pieces.right, '反应后生成的各物质的质量总和', '04 右端');
  str(o.key, '04 key 有效');
}

/* ══════ 05 适用范围与两个限定 ══════ */
{
  const sc = M.MASS_CONSERVATION.scope;
  eq(sc.length, 4, '05 适用范围 4 条');
  has(sc[0], '只适用于化学变化', '05 只适用化学变化');
  has(sc[0], '不适用于物理变化', '05 不适用物理变化');
  has(sc[1], '参加反应的', '05 参加反应限定');
  has(sc[1], '剩余', '05 剩余物不计入');
  has(sc[2], '不是某一种', '05 总和是全体');
  has(sc[3], '气体', '05 气体要算');
  has(sc[3], '沉淀', '05 沉淀要算');
}

/* ══════ 06 质量守恒讨论题 ══════ */
{
  const d = M.MASS_CONSERVATION.discussion;
  has(d.q, '两个方案', '06 讨论题问法');
  has(d.aInferred, 'm₂ = m₁', '06 答案给等式');
  eq(d.aInferredFlag, true, '06 标 flag');
  has(d.caveat, 'OCR', '06 caveat 标 OCR');
}

/* ══════ 07 微观解释三不变 ══════ */
{
  const o = M.MASS_EXPLAIN;
  has(o.core, '原子重新组合', '07 核心句');
  eq(o.threeUnchanged.length, 3, '07 三不变 3 条');
  eq(o.threeUnchanged.map((t) => t.what).join('/'), '原子的种类/原子的数目/原子的质量', '07 三不变名序列');
  eq(o.threeUnchanged[0].changed, '没有改变', '07 种类不变');
  eq(o.threeUnchanged[1].changed, '没有增减', '07 数目不增减');
  eq(o.threeUnchanged[2].changed, '没有改变', '07 质量不变');
  for (const t of o.threeUnchanged) str(t.why, `07 ${t.what} 理由有效`);
  has(o.conclusion, '必然相等', '07 结论必然相等');
  has(o.key, '分子可以拆', '07 key 分子可拆');
  has(o.key, '原子不能拆', '07 key 原子不能拆');
}

/* ══════ 08 氢气燃烧微观讨论 ══════ */
{
  const d = M.MASS_EXPLAIN.discussion;
  has(d.q, '氢气在氧气中燃烧', '08 讨论题对象');
  has(d.aInferred, '氢分子', '08 答案讲分子');
  has(d.aInferred, '种类没变', '08 答案讲原子种类不变');
  eq(d.aInferredFlag, true, '08 标 flag');
  has(d.caveat, 'OCR', '08 caveat 标 OCR');
}

/* ══════ 09 定量研究史 ══════ */
{
  const o = M.MASS_HISTORY;
  has(o.era, '18 世纪', '09 时代');
  has(o.background, '定量', '09 定性→定量');
  has(o.lavoisier, '天平', '09 拉瓦锡用天平');
  has(o.lavoisier, '拉瓦锡', '09 拉瓦锡');
  has(o.lavoisier, '不变', '09 结论不变');
  has(o.gap, '18 世纪', '09 说明 18 世纪局限');
  has(o.confirm, '一千万分之一', '09 精度一千万分之一');
  has(o.confirm, '20 世纪初', '09 时间 20 世纪初');
  str(o.key, '09 key 有效');
}

/* ══════ 10 方案一 红磷 ══════ */
{
  const o = M.EXP_5_PLAN1;
  eq(o.no, '方案一', '10 方案号');
  has(o.reaction, '磷', '10 反应物含磷');
  has(o.reaction, '五氧化二磷', '10 产物五氧化二磷');
  eq(o.expected, 'm₂ = m₁', '10 期望守恒');
  has(o.key, '气球', '10 key 讲气球');
  has(o.key, '密闭', '10 key 讲密闭');
  arr(o.steps, '10 steps 非空');
  arr(o.balanceNote, '10 balanceNote 非空');
  has(o.balanceNote.join(''), '纸片', '10 称量注意纸片');
  has(o.balanceNote.join(''), '易潮解', '10 称量注意易潮解');
  eq(o.aInferredFlag, true, '10 标 flag');
  has(o.caveat, 'OCR', '10 caveat 标 OCR');
}

/* ══════ 11 方案二 铁钉硫酸铜 ══════ */
{
  const o = M.EXP_5_PLAN2;
  eq(o.no, '方案二', '11 方案号');
  has(o.reaction.reactants, '铁', '11 反应物含铁');
  has(o.reaction.reactants, '硫酸铜', '11 反应物含硫酸铜');
  has(o.reaction.products, '铜', '11 产物含铜');
  has(o.reaction.products, '硫酸亚铁', '11 产物含硫酸亚铁');
  eq(o.reaction.equation, 'Fe + CuSO₄ = Cu + FeSO₄', '11 方程式');
  eq(o.expected, 'm₂ = m₁', '11 期望守恒');
  eq(o.aInferredFlag, true, '11 标 flag');
  has(o.caveat, 'OCR', '11 caveat 标 OCR');
  has(o.caveat, '方案二', '11 caveat 说明方案二标题丢失');
}

/* ══════ 12 实验 5-1 盐酸碳酸钠 ══════ */
{
  const o = M.EXP_5_1;
  eq(o.no, '实验 5-1', '12 实验号');
  has(o.setup, '敞口', '12 敞口装置');
  has(o.see, '气泡', '12 现象气泡');
  has(o.see, '减小', '12 现象质量减小');
  has(o.why, '二氧化碳', '12 原因二氧化碳');
  has(o.why, '逸散', '12 原因逸散');
  has(o.fix, '密闭', '12 改进密闭');
  has(o.fix, 'm₂', '12 改进后仍守恒');
  eq(o.aInferredFlag, true, '12 标 flag');
  has(o.caveat, 'OCR', '12 caveat 标 OCR');
}

/* ══════ 13 实验 5-2 镁条燃烧 ══════ */
{
  const o = M.EXP_5_2;
  eq(o.no, '实验 5-2', '13 实验号');
  has(o.reaction, '镁', '13 反应物镁');
  has(o.reaction, '氧气', '13 反应物氧气');
  has(o.reaction, '氧化镁', '13 产物氧化镁');
  has(o.setup, '敞口', '13 敞口装置');
  has(o.see, '耀眼的白光', '13 现象白光');
  has(o.see, '增大', '13 现象质量增大');
  has(o.why, '氧气的质量', '13 原因含氧气质量');
  has(o.why, '符合质量守恒定律', '13 说明仍守恒');
  has(o.teacherNote, '教师演示', '13 教师演示建议');
  has(o.teacherNote, '陶土网', '13 陶土网替代');
  eq(o.aInferredFlag, true, '13 标 flag');
  has(o.caveat, 'OCR', '13 caveat 标 OCR');
}

/* ══════ 14 化学方程式定义 ══════ */
{
  const o = M.CHEM_EQ_DEF;
  has(o.def, '用化学式来表示化学反应的式子', '14 定义');
  has(o.def, '化学方程式', '14 定义收尾');
  has(o.why, '麻烦', '14 为什么要用方程式');
  has(o.wordForm, '和', '14 文字式加号含义');
  has(o.wordForm, '生成', '14 文字式箭头含义');
  eq(o.example.word, '木炭在氧气中燃烧生成二氧化碳', '14 例句');
  eq(o.example.equation, 'C + O₂ =(点燃)= CO₂', '14 例方程式');
  eq(o.example.reactants, 'C、O₂', '14 例反应物');
  eq(o.example.products, 'CO₂', '14 例生成物');
  eq(o.example.condition, '点燃', '14 例条件');
  has(o.caveat, 'OCR', '14 caveat 标 OCR');
}

/* ══════ 15 化学方程式提供的信息 ══════ */
{
  const o = M.CHEM_EQ_DEF.massRatio;
  has(o.process, '2×16', '15 质量比算式');
  eq(o.result, '12 ∶ 32 ∶ 44', '15 质量比结果');
  has(o.read, '12 份质量', '15 读法 12 份');
  has(o.read, '32 份质量', '15 读法 32 份');
  has(o.read, '44 份质量', '15 读法 44 份');
  const it = M.EQ_INFO;
  eq(it.items.length, 6, '15 信息 6 条');
  eq(it.items.map((i) => i.what).join('/'),
    '哪些物质参加反应/通过什么条件反应/反应生成了哪些物质/参加反应的各粒子的相对数量/反应前后质量守恒/各物质之间的质量关系',
    '15 信息项序列');
  for (const i of it.items) short(i.detail, 3, `15 ${i.what} detail 有效`);
  has(it.twoSides.quality, '质', '15 质的关系');
  has(it.twoSides.quantity, '量', '15 量的关系');
}

/* ══════ 16 信息讨论三个反应 ══════ */
{
  const r = M.EQ_INFO.discussion.reactions;
  eq(r.length, 3, '16 讨论反应 3 个');
  eq(r.map((x) => x.no).join('/'), '1/2/3', '16 反应编号');
  eq(r[0].equation, 'S + O₂ =(点燃)= SO₂', '16 硫燃烧式');
  eq(r[1].equation, 'Fe + CuSO₄ = Cu + FeSO₄', '16 铁硫酸铜式');
  eq(r[2].equation, 'CuO + H₂ =(△)= Cu + H₂O', '16 氧化铜氢气式');
  const a = M.EQ_INFO.discussion.aInferred;
  eq(a.length, 3, '16 答案 3 条');
  has(a[0], '1∶1∶2', '16 硫反应质量比');
  has(a[1], '56∶160∶64∶152', '16 铁反应质量比');
  has(a[2], '80∶2∶64∶18', '16 氧化铜反应质量比');
  eq(M.EQ_INFO.discussion.aInferredFlag, true, '16 标 flag');
  has(M.EQ_INFO.discussion.caveat, 'OCR', '16 caveat 标 OCR');
}

/* ══════ 17 课题1 学完本课题 ══════ */
{
  const k = M.TOPIC1_KNOW;
  eq(k.length, 3, '17 知识点 3 条');
  has(k[0], '参加化学反应的各物质的质量总和', '17 第1条定义');
  has(k[1], '原子重新组合', '17 第2条微观');
  has(k[1], '原子的质量也没有改变', '17 第2条三不变');
  has(k[2], '化学方程式提供的信息', '17 第3条信息');
}

/* ══════ 18 课题1 练习 填空 ══════ */
{
  const e = M.TOPIC1_EXERCISES[0];
  eq(e.no, 1, '18 题号');
  eq(e.type, '填空题', '18 题型');
  has(e.q, '硫在氧气中燃烧', '18 题干对象');
  const a = e.aInferred;
  eq(a.length, 6, '18 六空');
  eq(a[0], '硫和氧气', '18 空1 反应物');
  eq(a[1], '二氧化硫', '18 空2 生成物');
  eq(a[2], '点燃', '18 空3 条件');
  eq(a[3], '32', '18 空4 硫质量');
  eq(a[4], '32', '18 空5 氧气质量');
  eq(a[5], '64', '18 空6 二氧化硫质量');
  eq(e.aInferredFlag, true, '18 标 flag');
  has(e.caveat, 'OCR', '18 caveat 标 OCR');
}

/* ══════ 19 课题1 练习 选择 ══════ */
{
  const e = M.TOPIC1_EXERCISES[1];
  eq(e.no, 2, '19 题号');
  eq(e.type, '选择题', '19 题型');
  eq(e.items.length, 4, '19 四小题');
  eq(e.aInferred, undefined, '19 答案不在题层');
  eq(e.aInferredFlag, undefined, '19 flag 不在题层');
  const it = e.items;
  eq(it[0].aInferred, '①③⑤⑥', '19(1) 原子数目等四项不变');
  eq(it[1].aInferred, 'D', '19(2) 化学反应的快慢');
  eq(it[2].aInferred, 'D', '19(3) A 与 B 质量比 5∶1');
  eq(it[3].aInferred, 'C', '19(4) 可能含氧');
  for (const x of it) { eq(x.aInferredFlag, true, `19${x.sub} 标 flag`); has(x.caveat, 'OCR', `19${x.sub} caveat 标 OCR`); }
  has(it[0].why, '分子数目', '19(1) 理由讲分子数目');
  has(it[2].why, '12', '19(3) 理由算出 12 g');
  has(it[2].why, '5∶1', '19(3) 理由给出 5∶1');
  has(it[3].why, '可能含有氧元素', '19(4) 理由给出可能含氧');
}

/* ══════ 20 课题1 练习 简答 ══════ */
{
  const e = M.TOPIC1_EXERCISES[2];
  eq(e.no, 3, '20 题号');
  eq(e.type, '简答题', '20 题型');
  const a = e.aInferred;
  eq(a.length, 3, '20 三现象');
  has(a[0], '氧气', '20(1) 铜粉讲氧气');
  has(a[0], '符合质量守恒定律', '20(1) 仍守恒');
  has(a[1], '二氧化碳', '20(2) 纸燃烧讲二氧化碳');
  has(a[1], '逸散', '20(2) 讲逸散');
  has(a[2], '高锰酸钾', '20(3) 讲高锰酸钾');
  has(a[2], '氧气', '20(3) 讲氧气逸出');
  eq(e.aInferredFlag, true, '20 标 flag');
  has(e.caveat, 'OCR', '20 caveat 标 OCR');
}

/* ══════ 21 课题1 练习 判断 ══════ */
{
  const e = M.TOPIC1_EXERCISES[3];
  eq(e.no, 4, '21 题号');
  eq(e.type, '判断题', '21 题型');
  const it = e.items;
  eq(it.length, 3, '21 三判断');
  for (const x of it) {
    has(x.aInferred, '错', `21${x.sub} 判为错`);
    eq(x.aInferredFlag, true, `21${x.sub} 标 flag`);
    has(x.caveat, 'OCR', `21${x.sub} caveat 标 OCR`);
  }
  has(it[0].aInferred, '改正', '21(1) 给出改正');
  has(it[1].aInferred, '密闭容器', '21(2) 给密闭容器方案');
  has(it[2].aInferred, '四氧化三铁', '21(3) 讲四氧化三铁');
}

/* ══════ 22 书写两原则 ══════ */
{
  const o = M.WRITE_PRINCIPLES;
  has(o.intro, '客观事实', '22 intro 提客观事实');
  eq(o.items.length, 2, '22 原则 2 条');
  eq(o.items[0].no, 1, '22 原则1 编号');
  eq(o.items[0].what, '以客观事实为基础', '22 原则1 名');
  has(o.items[0].why, '臆造', '22 原则1 理由');
  eq(o.items[1].no, 2, '22 原则2 编号');
  eq(o.items[1].what, '遵守质量守恒定律', '22 原则2 名');
  has(o.items[1].why, '种类与数目必须相等', '22 原则2 理由');
  has(o.key, '有没有这个反应', '22 key 管有没有');
  has(o.key, '平不平', '22 key 管平不平');
}

/* ══════ 23 配平概念与术语 ══════ */
{
  const o = M.BALANCE_METHOD;
  has(o.concept, '化学式前面', '23 概念讲化学式前面');
  has(o.concept, '原子', '23 概念讲原子');
  has(o.concept, '配平', '23 概念收尾');
  has(o.terms.coefficient, '写在化学式前面', '23 计量数位置');
  has(o.terms.coefficient, '1 省略不写', '23 计量数 1 省略');
  has(o.terms.subscript, '右下角', '23 角标位置');
  has(o.terms.subscript, '绝不能改', '23 角标不能改');
  has(o.key, '绝不动右下角的角标', '23 key 不动角标');
  has(o.key, '改角标等于改物质', '23 key 改角标等于改物质');
}

/* ══════ 24 碳燃烧配平例 ══════ */
{
  const c = M.BALANCE_METHOD.carbonExample;
  eq(c.equation, 'C + O₂ =(点燃)= CO₂', '24 方程式');
  num(c.atomCount.C.left, 1, '24 C 左 1');
  num(c.atomCount.C.right, 1, '24 C 右 1');
  num(c.atomCount.O.left, 2, '24 O 左 2');
  num(c.atomCount.O.right, 2, '24 O 右 2');
  num(c.atomCount.total.left, 3, '24 总原子左 3');
  num(c.atomCount.total.right, 3, '24 总原子右 3');
  has(c.conclusion, '配平', '24 结论已配平');
}

/* ══════ 25 氢气燃烧配平例 ══════ */
{
  const h = M.BALANCE_METHOD.hydrogenExample;
  has(h.before, 'H₂', '25 配平前含 H₂');
  has(h.before, '→', '25 配平前用箭头');
  num(h.atomCount.H.left, 2, '25 H 左 2');
  num(h.atomCount.H.right, 2, '25 H 右 2');
  num(h.atomCount.O.left, 2, '25 O 左 2');
  num(h.atomCount.O.right, 1, '25 O 右 1');
  has(h.problem, '氧原子数少于左边', '25 指出问题');
  has(h.fix, '2', '25 修正给出 2');
  eq(h.after, '2H₂ + O₂ =(点燃)= 2H₂O', '25 配平后方程式');
}

/* ══════ 26 最小公倍数法五步 ══════ */
{
  const m = M.BALANCE_METHOD.lcmMethod;
  has(m.name, '最小公倍数法', '26 方法名');
  has(m.why, '常用', '26 说明常用');
  eq(m.steps.length, 5, '26 五步');
  has(m.steps[0], '相差最大', '26 步1 找相差最大');
  has(m.steps[1], '10', '26 步2 最小公倍数 10');
  has(m.steps[1], '2 与 5', '26 步2 说明 2 与 5');
  has(m.steps[2], '10 ÷ 2 = 5', '26 步3 算 O₂ 前配 5');
  has(m.steps[2], '10 ÷ 5 = 2', '26 步3 算 P₂O₅ 前配 2');
  has(m.steps[3], '4 个磷原子', '26 步4 磷 4 个');
  has(m.steps[4], '相等', '26 步5 检查相等');
  const p = m.phosphorusExample;
  eq(p.before, 'P + O₂ → P₂O₅', '26 磷例配平前');
  eq(p.after, '4P + 5O₂ =(点燃)= 2P₂O₅', '26 磷例配平后');
  has(p.check, 'P 4', '26 检查 P 4');
  has(p.check, 'O 10', '26 检查 O 10');
}

/* ══════ 27 写配注三步 ══════ */
{
  const s = M.WRITE_STEPS.steps;
  eq(s.length, 3, '27 三步');
  eq(s.map((x) => x.what).join('/'), '写/配/注', '27 三步名序列');
  has(s[0].detail, '短线', '27 写 画短线');
  has(s[0].detail, '化学式', '27 写 化学式');
  has(s[1].detail, '配平', '27 配 配平');
  has(s[1].detail, '质量守恒定律', '27 配 依守恒');
  has(s[2].detail, '条件', '27 注 条件');
  has(s[2].detail, '等号', '27 注 等号');
  for (const x of s) str(x.example, `27 ${x.what} 示例有效`);
  has(M.WRITE_STEPS.key, '顺序不能颠倒', '27 key 顺序不能颠倒');
}

/* ══════ 28 条件写法 ══════ */
{
  const c = M.CONDITION_SYMBOL.condition;
  has(c.rule, '一定条件', '28 条件规则');
  has(c.where, '等号的上方', '28 条件位置');
  eq(c.common.length, 3, '28 常见条件 3 种');
  eq(c.common[0].symbol, '△', '28 加热符号');
  eq(c.common[0].meaning, '加热', '28 加热含义');
  eq(c.common[1].symbol, '点燃', '28 点燃符号');
  eq(c.common[2].symbol, '催化剂', '28 催化剂符号');
  has(c.common[2].meaning, 'MnO₂', '28 催化剂举例');
  eq(M.CONDITION_SYMBOL.aInferredFlag, true, '28 标 flag');
  has(M.CONDITION_SYMBOL.caveat, 'OCR', '28 caveat 标 OCR');
}

/* ══════ 29 上箭头规则及例外 ══════ */
{
  const u = M.CONDITION_SYMBOL.upArrow;
  has(u.rule, '生成物中有气体', '29 规则条件');
  has(u.rule, '↑', '29 规则符号');
  has(u.exception, '都有气体', '29 例外条件');
  has(u.exception, '不注', '29 例外不注');
  has(u.example, '2KMnO₄', '29 正例高锰酸钾');
  has(u.example, 'O₂↑', '29 正例注箭头');
  has(u.counterExample, 'SO₂', '29 反例二氧化硫');
  has(u.counterExample, '不注', '29 反例不注');
}

/* ══════ 30 下箭头规则及例外 ══════ */
{
  const d = M.CONDITION_SYMBOL.downArrow;
  has(d.rule, '溶液中的反应', '30 规则限溶液');
  has(d.rule, '固体', '30 规则讲固体');
  has(d.rule, '↓', '30 规则符号');
  has(d.exception, '都有固体', '30 例外条件');
  has(d.example, 'Cu(OH)₂↓', '30 例子注箭头');
  has(d.example, '沉淀', '30 例子讲沉淀');
}

/* ══════ 31 课题2 学完本课题 ══════ */
{
  const k = M.TOPIC2_KNOW;
  eq(k.length, 2, '31 知识点 2 条');
  has(k[0], '客观事实', '31 第1条原则一');
  has(k[0], '质量守恒定律', '31 第1条原则二');
  has(k[1], '化学计量数', '31 第2条计量数');
  has(k[1], '配平', '31 第2条配平');
}

/* ══════ 32 课题2 练一练与书写 ══════ */
{
  const l = M.TOPIC2_EXERCISES[0];
  eq(l.no, 0, '32 练一练编号 0');
  eq(l.type, '练一练', '32 练一练题型');
  eq(l.aInferred, '3Fe + 2O₂ =(点燃)= Fe₃O₄', '32 铁燃烧答案');
  eq(l.aInferredFlag, true, '32 练一练标 flag');
  const w = M.TOPIC2_EXERCISES[1];
  eq(w.no, 1, '32 书写题编号');
  eq(w.type, '书写化学方程式', '32 书写题题型');
  eq(w.items.length, 2, '32 书写 2 小题');
  eq(w.items[0].aInferred, '2H₂O =(通电)= 2H₂↑ + O₂↑', '32(1) 电解水');
  eq(w.items[1].aInferred, '2Mg + O₂ =(点燃)= 2MgO', '32(2) 镁燃烧');
  for (const x of w.items) { eq(x.aInferredFlag, true, `32${x.sub} 标 flag`); has(x.caveat, 'OCR', `32${x.sub} caveat 标 OCR`); }
  has(w.items[1].why, '↓', '32(2) 理由说明不用 ↓');
}

/* ══════ 33 课题2 配平四题 ══════ */
{
  const b = M.TOPIC2_EXERCISES[2];
  eq(b.no, 2, '33 配平题编号');
  eq(b.type, '配平', '33 配平题题型');
  eq(b.items.length, 4, '33 配平 4 小题');
  eq(b.items[0].aInferred, 'C₂H₄ + 3O₂ =(点燃)= 2CO₂ + 2H₂O', '33(1) C₂H₄');
  eq(b.items[1].aInferred, '2NaOH + CuSO₄ = Cu(OH)₂↓ + Na₂SO₄', '33(2) NaOH');
  eq(b.items[2].aInferred, 'Fe₂O₃ + 3H₂ =(高温)= 2Fe + 3H₂O', '33(3) Fe₂O₃+H₂');
  eq(b.items[3].aInferred, 'Fe₂O₃ + 3CO =(高温)= 2Fe + 3CO₂', '33(4) Fe₂O₃+CO');
  for (const x of b.items) { eq(x.aInferredFlag, true, `33${x.sub} 标 flag`); has(x.caveat, 'OCR', `33${x.sub} caveat 标 OCR`); }
  has(b.items[0].why, '6 个 O', '33(1) 理由算出 6 个 O');
}

/* ══════ 34 课题2 判断并说明 ══════ */
{
  const j = M.TOPIC2_EXERCISES[4];
  eq(j.no, 4, '34 判断题编号');
  eq(j.type, '判断并说明原因', '34 判断题题型');
  eq(j.items.length, 3, '34 判断 3 小题');
  for (const x of j.items) {
    has(x.aInferred, '不正确', `34${x.sub} 判为不正确`);
    eq(x.aInferredFlag, true, `34${x.sub} 标 flag`);
    has(x.caveat, 'OCR', `34${x.sub} caveat 标 OCR`);
  }
  has(j.items[0].aInferred, '没有配平', '34(1) 指出未配平');
  has(j.items[0].aInferred, '2HgO', '34(1) 给出正确写法');
  has(j.items[1].aInferred, '↑ 号用错', '34(2) 指出箭头用错');
  has(j.items[2].aInferred, '缺 ↑ 号', '34(3) 指出缺箭头');
}

/* ══════ 35 课题2 推断 X ══════ */
{
  const x = M.TOPIC2_EXERCISES[5];
  eq(x.no, 5, '35 推断题编号');
  eq(x.type, '推断', '35 推断题题型');
  eq(x.aInferred, 'CH₄（甲烷）', '35 推断结果 CH₄');
  eq(x.aInferredFlag, true, '35 标 flag');
  has(x.caveat, 'OCR', '35 caveat 标 OCR');
  ok(!x.items, '35 推断题为直接答案型，无 items');
}

/* ══════ 36 计算引入 ══════ */
{
  const c = M.CALC_INTRO;
  has(c.why, '量的计算', '36 引入讲量的计算');
  eq(c.questions.length, 2, '36 两个问题');
  has(c.questions[0], '最多', '36 问1 最多');
  has(c.questions[1], '最少', '36 问2 最少');
  has(c.value, '计划性', '36 价值讲计划性');
  has(c.value, '合理地利用资源', '36 价值讲资源');
}

/* ══════ 37 计算五步 ══════ */
{
  const s = M.CALC_STEPS.steps;
  eq(s.length, 5, '37 五步');
  eq(s.map((x) => x.what).join('/'),
    '设未知量/写出反应的化学方程式/写出相关物质的化学计量数与相对分子质量的乘积以及已知量、未知量/列出比例式，求解/简明地写出答案',
    '37 五步名序列');
  has(s[0].detail, 'x', '37 步1 设 x');
  has(s[1].detail, '配平', '37 步2 必须配平');
  has(s[2].detail, '只写', '37 步3 只写相关物质');
  has(s[3].detail, '相对分子质量', '37 步4 比例式');
  has(s[4].detail, '答', '37 步5 写答');
  has(M.CALC_STEPS.key, '化学计量数 × 相对分子质量', '37 key 强调计量数乘积');
  has(M.CALC_STEPS.key, '2×158', '37 key 给出 2×158');
}

/* ══════ 38 例题1 ══════ */
{
  const e = M.CALC_EX1;
  eq(e.no, '例题 1', '38 题号');
  has(e.q, '6.3 g', '38 题干 6.3 g');
  has(e.q, '高锰酸钾', '38 题干高锰酸钾');
  has(e.q, '保留一位小数', '38 题干保留一位小数');
  has(e.equation, '2KMnO₄', '38 方程式含 2KMnO₄');
  has(e.equation, 'O₂↑', '38 方程式含 O₂↑');
  has(e.known.value, '6.3 g', '38 已知量');
  eq(e.unknown.value, 'x', '38 未知量 x');
  has(e.relation, '2×158', '38 关系式含 2×158');
  has(e.relation, '32', '38 关系式含 32');
  has(e.solve, '0.6 g', '38 解出 0.6 g');
  has(e.answer, '答', '38 有答');
  eq(e.aInferredFlag, true, '38 标 flag');
  has(e.caveat, 'OCR', '38 caveat 标 OCR');
}

/* ══════ 39 例题2 ══════ */
{
  const e = M.CALC_EX2;
  eq(e.no, '例题 2', '39 题号');
  has(e.q, '5.6 t', '39 题干 5.6 t');
  has(e.q, '碳酸钙', '39 题干碳酸钙');
  has(e.equation, 'CaCO₃', '39 方程式含 CaCO₃');
  has(e.equation, 'CaO', '39 方程式含 CaO');
  has(e.known.value, '5.6 t', '39 已知量');
  has(e.relation, '100', '39 关系式含 100');
  has(e.relation, '56', '39 关系式含 56');
  has(e.solve, '10 t', '39 解出 10 t');
  has(e.note, '杂质', '39 note 提杂质');
  eq(e.aInferredFlag, true, '39 标 flag');
  has(e.caveat, 'OCR', '39 caveat 标 OCR');
}

/* ══════ 40 练一练 氢气氯气 ══════ */
{
  const p = M.CALC_PRACTICE;
  has(p.q, '氢气', '40 题干氢气');
  has(p.q, '氯气', '40 题干氯气');
  has(p.q, '100 g', '40 题干 100 g');
  eq(p.equation, 'H₂ + Cl₂ =(点燃)= 2HCl', '40 方程式');
  has(p.aInferred, '3 550 g', '40 氯气 3550 g');
  has(p.aInferred, '3 650 g', '40 氯化氢 3650 g');
  has(p.process, '2∶71∶73', '40 质量比 2:71:73');
  has(p.process, '71×100÷2', '40 算式氯气');
  has(p.process, '73×100÷2', '40 算式氯化氢');
  eq(p.aInferredFlag, true, '40 标 flag');
  has(p.caveat, 'OCR', '40 caveat 标 OCR');
}

/* ══════ 41 课题3 学完本课题 ══════ */
{
  const k = M.TOPIC3_KNOW;
  eq(k.length, 1, '41 知识点 1 条');
  has(k[0], '实际参加反应', '41 强调实际参加');
  has(k[0], '计算出其他', '41 讲能算出其他');
}

/* ══════ 42 课题3 练习 选择 ══════ */
{
  const e = M.TOPIC3_EXERCISES[0];
  eq(e.no, 1, '42 题号');
  eq(e.type, '选择题', '42 题型');
  eq(e.items.length, 3, '42 三小题');
  eq(e.aInferred, undefined, '42 答案不在题层');
  const it = e.items;
  eq(it[0].aInferred, 'B', '42(1) 0.5 g');
  eq(it[1].aInferred, 'D', '42(2) 108:96:204');
  eq(it[2].aInferred, 'D', '42(3) H₂O 最多');
  for (const x of it) { eq(x.aInferredFlag, true, `42${x.sub} 标 flag`); has(x.caveat, 'OCR', `42${x.sub} caveat 标 OCR`); }
  has(it[0].why, '1∶8', '42(1) 理由质量比 1:8');
  has(it[1].why, '108', '42(2) 理由 108');
  has(it[2].why, '0.889', '42(3) 理由 0.889');
}

/* ══════ 43 课题3 练习 电解水 ══════ */
{
  const e = M.TOPIC3_EXERCISES[1];
  eq(e.no, 2, '43 题号');
  eq(e.type, '计算题', '43 题型');
  has(e.q, '100 kg', '43 题干 100 kg');
  has(e.q, '电解水', '43 题干电解水');
  has(e.aInferred, '112.5 kg', '43 耗水 112.5 kg');
  has(e.aInferred, '12.5 kg', '43 氢气 12.5 kg');
  has(e.process, '36∶4∶32', '43 质量比 36:4:32');
  has(e.process, '36×100÷32', '43 算式耗水');
  has(e.process, '4×100÷32', '43 算式氢气');
  eq(e.aInferredFlag, true, '43 标 flag');
  has(e.caveat, 'OCR', '43 caveat 标 OCR');
}

/* ══════ 44 课题3 练习 锌盐酸 ══════ */
{
  const e = M.TOPIC3_EXERCISES[2];
  eq(e.no, 3, '44 题号');
  eq(e.type, '计算题', '44 题型');
  has(e.q, '6.5 g', '44 题干 6.5 g');
  has(e.q, '足量盐酸', '44 题干足量盐酸');
  has(e.aInferred, '0.2 g', '44 氢气 0.2 g');
  has(e.aInferred, '13.6 g', '44 氯化锌 13.6 g');
  has(e.process, '65∶136∶2', '44 质量比 65:136:2');
  has(e.process, '136×6.5÷65', '44 算式氯化锌');
  has(e.process, '2×6.5÷65', '44 算式氢气');
  eq(e.aInferredFlag, true, '44 标 flag');
  has(e.caveat, 'OCR', '44 caveat 标 OCR');
}

/* ══════ 45 单元小结 ══════ */
{
  const u = M.UNIT_SUMMARY;
  eq(u.sections.length, 2, '45 小结两节');
  eq(u.sections.map((s) => s.name).join('/'), '一、质量守恒定律/二、化学方程式', '45 小结节名序列');
  const s0 = u.sections[0];
  has(s0.text, '参加化学反应的各物质的质量总和', '45 第1节定义');
  has(s0.text, '＿＿', '45 第1节留填空');
  has(s0.micro, '＿＿', '45 微观句留填空');
  eq(s0.aInferred.填空1, '反应物', '45 空1');
  eq(s0.aInferred.填空2, '生成物', '45 空2');
  eq(s0.aInferred.填空3, '种类', '45 空3');
  eq(s0.aInferred.填空4, '数目', '45 空4');
  eq(s0.aInferredFlag, true, '45 第1节标 flag');
  has(s0.caveat, 'OCR', '45 第1节 caveat 标 OCR');
  const s1 = u.sections[1];
  has(s1.text, '质', '45 第2节讲质');
  has(s1.text, '量', '45 第2节讲量');
  eq(s1.conditions.length, 2, '45 第2节两条件');
  has(s1.conditions.join(''), '质量守恒定律', '45 条件含守恒');
  has(s1.conditions.join(''), '客观事实', '45 条件含客观事实');
  eq(s1.includes.length, 3, '45 第2节三包含');
  has(s1.includes.join(''), '反应条件', '45 包含条件');
  has(u.caveat, 'OCR', '45 caveat 标 OCR');
}

/* ══════ 46 单元骨架三层 ══════ */
{
  const k = M.UNIT_SKELETON;
  eq(k.unit, '第五单元 化学方程式', '46 单元名');
  eq(k.layers.length, 3, '46 三层');
  eq(k.layers.map((l) => l.name).join('/'), '定律层/符号层/计算层', '46 层名序列');
  eq(k.layers.map((l) => l.topic).join(' | '),
    '课题1 质量守恒定律 | 课题2 如何正确书写化学方程式 | 课题3 利用化学方程式的简单计算',
    '46 层对应课题');
  for (const l of k.layers) {
    str(l.question, `46 ${l.name} 核心问题`);
    str(l.content, `46 ${l.name} 内容`);
  }
  has(k.layers[0].question, '为什么', '46 定律层问为什么');
  has(k.layers[1].question, '怎么', '46 符号层问怎么');
  has(k.layers[2].question, '怎么', '46 计算层问怎么');
  has(k.core, '质量守恒定律是底', '46 core 守恒是底');
  has(k.oneLine, '方程式是守恒的写法', '46 oneLine 方程式是写法');
  has(k.oneLine, '计算是方程式的用法', '46 oneLine 计算是用法');
  has(k.oneLine, '原子不能拆', '46 oneLine 原子不能拆');
  has(k.thread, '不能跳', '46 thread 不能跳');
  has(k.key, '角标', '46 key 提角标');
  has(k.key, '计量数', '46 key 提计量数');
}

/* ══════ 47 massOf 逐行为 ══════ */
{
  const f = M.massOf;
  ok(f('') === null, '47 空输入 null');
  ok(f(null) === null, '47 null 输入 null');
  ok(f('   ') === null, '47 空白输入 null');

  const a = f('为什么质量守恒');
  eq(a.判断, '符合质量守恒定律，且能从原子层面说明原因', '47 微观解释 判断');
  has(a.依据, '原子重新组合', '47 微观解释 依据');
  has(a.微观解释, '分子可以拆', '47 微观解释 微观');
  has(a.边界, '守恒的根在原子', '47 微观解释 边界');

  const b = f('镁条燃烧后质量增大');
  eq(b.判断, '符合质量守恒定律', '47 镁条 判断');
  has(b.依据, '氧气', '47 镁条 依据讲氧气');
  has(b.边界, '漏算', '47 镁条 边界讲漏算');

  const c = f('纸燃烧后灰烬变轻');
  has(c.依据, '气体', '47 纸燃烧 依据讲气体');
  has(c.边界, '密闭容器', '47 纸燃烧 边界讲密闭');

  const d = f('密闭容器中称量');
  has(d.判断, 'm₂ = m₁', '47 密闭 判断给等式');
  has(d.边界, '瓶塞', '47 密闭 边界讲瓶塞');

  const e = f('物理变化适不适用');
  has(e.判断, '只适用于化学变化', '47 物理变化 判断');
  has(e.边界, '物质不灭', '47 物理变化 边界');

  const g = f('质量守恒定律的定义');
  has(g.依据, '参加化学反应的各物质的质量总和', '47 定义 依据');
  has(g.边界, '参加', '47 定义 边界讲参加');
  has(g.边界, '总和', '47 定义 边界讲总和');

  const u = f('完全无关的句子在这里');
  obj(u, '47 未匹配返回对象');
  eq(Object.keys(u).length, 5, '47 未匹配 5 键');
  ok(typeof u.说明 === 'string' && u.说明.length > 10, '47 未匹配有说明');
  for (const k of ['判断', '依据', '微观解释', '边界']) eq(u[k], null, `47 未匹配 ${k} 为 null`);
}

/* ══════ 48 balanceOf 逐行为 ══════ */
{
  const f = M.balanceOf;
  ok(f('') === null, '48 空输入 null');
  ok(f(null) === null, '48 null 输入 null');

  const a = f('最小公倍数法');
  eq(a.对象, '最小公倍数法', '48 最小公倍数 对象');
  has(a.判据, '10', '48 最小公倍数 判据含 10');

  const b = f('化学计量数');
  has(b.对象, '化学计量数', '48 计量数 对象');
  has(b.判据, '绝不动右下角的角标', '48 计量数 判据不动角标');

  const c = f('检查是否配平');
  has(c.判据, '逐项相等', '48 检查 判据讲逐项相等');

  const p = f('磷在氧气中燃烧');
  eq(p.计量数, '4、5、2', '48 磷 计量数');
  eq(p.方法, '4P + 5O₂ =(点燃)= 2P₂O₅', '48 磷 方程式');
  has(p.判据, '最小公倍数是 10', '48 磷 判据含 10');

  const h = f('Fe2O3 与 H2');
  eq(h.方法, 'Fe₂O₃ + 3H₂ =(高温)= 2Fe + 3H₂O', '48 氧化铁氢气 方程式');

  const co = f('Fe2O3 与 CO');
  eq(co.方法, 'Fe₂O₃ + 3CO =(高温)= 2Fe + 3CO₂', '48 氧化铁一氧化碳 方程式');

  const m = f('木炭燃烧');
  eq(m.方法, 'C + O₂ =(点燃)= CO₂', '48 木炭 方程式');

  const u = f('完全无关的句子在这里');
  eq(Object.keys(u).length, 5, '48 未匹配 5 键');
  for (const k of ['对象', '计量数', '方法', '判据']) eq(u[k], null, `48 未匹配 ${k} 为 null`);
}

/* ══════ 49 writeOf 逐行为 ══════ */
{
  const f = M.writeOf;
  ok(f('') === null, '49 空输入 null');

  const a = f('书写原则');
  has(a.规则, '两个原则', '49 原则 规则');
  has(a.要求, '客观事实', '49 原则 要求含客观事实');
  has(a.要求, '质量守恒定律', '49 原则 要求含守恒');
  has(a.判据, '有没有这个反应', '49 原则 判据');

  const b = f('书写步骤');
  has(b.规则, '写、配、注', '49 步骤 规则');
  has(b.举例, 'P + O₂', '49 步骤 举例');
  has(b.判据, '顺序不能颠倒', '49 步骤 判据');

  const u = f('↑ 号');
  has(u.规则, '↑', '49 上箭头 规则');
  has(u.要求, '都有气体', '49 上箭头 要求讲例外');
  has(u.判据, '反应物里有没有气体', '49 上箭头 判据');

  const d = f('↓ 号');
  has(d.规则, '↓', '49 下箭头 规则');
  has(d.要求, '溶液中的反应', '49 下箭头 要求限溶液');

  const c = f('反应条件');
  has(c.规则, '等号的上方', '49 条件 规则');
  has(c.举例, '△', '49 条件 举例含 △');

  const j = f('判断方程式是否正确');
  has(j.规则, '四件事', '49 判断 规则讲四件事');
  has(j.要求, '↑↓', '49 判断 要求含箭头');

  const g = f('完全无关的句子在这里');
  eq(Object.keys(g).length, 5, '49 未匹配 5 键');
  for (const k of ['规则', '要求', '举例', '判据']) eq(g[k], null, `49 未匹配 ${k} 为 null`);
}

/* ══════ 50 calcOf 逐行为 ══════ */
{
  const f = M.calcOf;
  ok(f('') === null, '50 空输入 null');

  const a = f('计算步骤');
  has(a.对象, '五步', '50 五步 对象');
  has(a.结果, '2×158', '50 五步 结果含 2×158');
  has(a.判据, '必须配平', '50 五步 判据讲配平');

  const b = f('质量比');
  has(b.对象, '质量比', '50 质量比 对象');
  has(b.结果, '12 ∶ 32 ∶ 44', '50 质量比 结果');
  has(b.判据, '乘', '50 质量比 判据讲要乘');

  const e1 = f('6.3 g 高锰酸钾');
  has(e1.对象, '例题 1', '50 例题1 对象');
  has(e1.结果, '0.6 g', '50 例题1 结果');

  const e2 = f('5.6 t 氧化钙');
  has(e2.对象, '例题 2', '50 例题2 对象');
  has(e2.结果, '10 t', '50 例题2 结果');

  const p = f('100 kg 氧气');
  has(p.结果, '112.5 kg', '50 电解水 结果耗水');
  has(p.结果, '12.5 kg', '50 电解水 结果氢气');

  const z = f('6.5 g 锌与盐酸');
  has(z.结果, '13.6 g', '50 锌 结果氯化锌');
  has(z.结果, '0.2 g', '50 锌 结果氢气');

  const cl = f('氯气');
  has(cl.结果, '3 550 g', '50 氯气 结果 3550');
  has(cl.判据, '35.5', '50 氯气 判据讲 35.5');

  const g = f('完全无关的句子在这里');
  eq(Object.keys(g).length, 5, '50 未匹配 5 键');
  for (const k of ['对象', '关系', '结果', '判据']) eq(g[k], null, `50 未匹配 ${k} 为 null`);
}

/* ══════ 51 layerOf 逐行为 ══════ */
{
  const f = M.layerOf;
  ok(f('') === null, '51 空输入 null');

  const c = f('质量比');
  eq(c.层, '计算层', '51 质量比 → 计算层');
  has(c.核心问题, '算出另一种', '51 计算层核心问题');
  has(c.边界, '定律层', '51 计算层边界提定律层');

  const s = f('配平');
  eq(s.层, '符号层', '51 配平 → 符号层');
  has(s.核心问题, '写成一个式子', '51 符号层核心问题');
  has(s.边界, '计算层', '51 符号层边界提计算层');

  const l = f('质量守恒');
  eq(l.层, '定律层', '51 质量守恒 → 定律层');
  has(l.核心问题, '为什么相等', '51 定律层核心问题');
  has(l.边界, '符号层', '51 定律层边界提符号层');

  eq(f('镁条').层, '定律层', '51 镁条 → 定律层');
  eq(f('拉瓦锡').层, '定律层', '51 拉瓦锡 → 定律层');
  eq(f('↑').层, '符号层', '51 上箭头 → 符号层');
  eq(f('计算步骤').层, '计算层', '51 计算步骤 → 计算层');
  eq(f('多少克').层, '计算层', '51 多少克 → 计算层');

  const u = f('完全无关的句子在这里');
  eq(Object.keys(u).length, 5, '51 未匹配 5 键');
  for (const k of ['层', '核心问题', '判据', '边界']) eq(u[k], null, `51 未匹配 ${k} 为 null`);
  has(u.说明, '定律层', '51 未匹配说明提三层');
}

/* ══════ 52 trapOf 逐行为 ══════ */
{
  ok(M.trapOf('') === null, '52 空输入 null');
  ok(M.trapOf(null) === null, '52 null 输入 null');
  ok(M.trapOf('   ') === null, '52 空白输入 null');
  ok(M.trapOf('完全无关的句子在这里') === null, '52 无关输入 null');

  const t = M.trapOf('质量守恒定律适用于所有的物理变化和化学变化');
  obj(t, '52 精确命中返回对象');
  eq(t.a, '错', '52 精确命中答案');
  eq(t.ok, false, '52 ok 字段为 false');
  str(t.why, '52 why 有效');

  const p = M.trapOf('质量守恒定律适用于所有的物理变化和化学变化  ');
  eq(p.q, t.q, '52 去空白后仍命中');

  const f = M.trapOf('参加化学反应的各物质的质量总和');
  obj(f, '52 片段命中返回对象');
}

/* ══════ 53 TRAPS 自检 ══════ */
{
  const T = M.TRAPS;
  arr(T, '53 TRAPS 非空');
  const n = T.length;
  eq(n, 230, '53 条数 230');
  const yes = T.filter((t) => t.ok).length;
  eq(yes, 173, '53 对 173');
  eq(n - yes, 57, '53 错 57');
  for (const t of T) {
    ok(t.a === '对' || t.a === '错', `53 答案非法：${t.q}`);
    eq(t.ok, t.a === '对', `53 ok 与 a 一致：${t.q}`);
    ok(typeof t.why === 'string' && t.why.replace(/\s/g, '').length >= 6, `53 why 过短：${t.q}`);
    str(t.q, `53 题干有效：${t.q.slice(0, 20)}`);
  }
  const seen = new Set();
  for (const t of T) {
    const k = t.q.replace(/\s/g, '');
    ok(!seen.has(k), `53 题干重复：${t.q}`);
    seen.add(k);
  }
  let bad = 0;
  for (const t of T) { const h = M.trapOf(t.q); if (!h || h.q !== t.q) bad++; }
  eq(bad, 0, '53 自命中失败 0');
}

/* ══════ 54 Inferred 递归自检 ══════ */
{
  const C = Object.keys(M).filter((k) => typeof M[k] !== 'function' && k !== 'TRAPS');
  const forward = [];
  const backward = [];
  const walk = (o, path, inFlag) => {
    if (o === null || typeof o !== 'object') return;
    if (Array.isArray(o)) { o.forEach((v, i) => walk(v, `${path}[${i}]`, inFlag)); return; }
    const self = o.aInferredFlag === true;
    const eff = self || inFlag;
    if (self && !(typeof o.caveat === 'string' && o.caveat.length > 10)) forward.push(path);
    if ('aInferred' in o && !eff) backward.push(path);
    for (const k of Object.keys(o)) walk(o[k], `${path}.${k}`, eff);
  };
  for (const k of C) walk(M[k], k, false);
  eq(forward.length, 0, `54 正向缺 caveat 0（实际 ${forward.slice(0, 5).join(' ')}）`);
  eq(backward.length, 0, `54 反向缺 flag 0（实际 ${backward.slice(0, 5).join(' ')}）`);

  const flagged = [];
  const collect = (o, path, inFlag) => {
    if (o === null || typeof o !== 'object') return;
    if (Array.isArray(o)) { o.forEach((v, i) => collect(v, `${path}[${i}]`, inFlag)); return; }
    const eff = o.aInferredFlag === true || inFlag;
    if (('aInferred' in o || o.aInferredFlag === true) && eff && !flagged.includes(path)) flagged.push(path);
    for (const k of Object.keys(o)) collect(o[k], `${path}.${k}`, eff);
  };
  for (const k of C) collect(M[k], k, false);
  ok(flagged.length >= 20, `54 有效 inferred 路径 ≥ 20（实际 ${flagged.length}）`);
  for (const need of ['MASS_CONSERVATION.discussion', 'MASS_EXPLAIN.discussion',
    'EXP_5_PLAN1', 'EXP_5_PLAN2', 'EXP_5_1', 'EXP_5_2', 'CONDITION_SYMBOL',
    'TOPIC1_EXERCISES[0]', 'TOPIC1_EXERCISES[1].items[0]', 'TOPIC1_EXERCISES[2]',
    'TOPIC1_EXERCISES[3].items[0]', 'TOPIC2_EXERCISES[0]', 'TOPIC2_EXERCISES[1].items[0]',
    'TOPIC2_EXERCISES[2].items[0]', 'TOPIC2_EXERCISES[3]', 'TOPIC2_EXERCISES[4].items[0]',
    'TOPIC2_EXERCISES[5]', 'TOPIC3_EXERCISES[0].items[0]', 'TOPIC3_EXERCISES[1]',
    'TOPIC3_EXERCISES[2]', 'CALC_EX1', 'CALC_EX2', 'CALC_PRACTICE', 'UNIT_SUMMARY.sections[0]']) {
    ok(flagged.includes(need), `54 ${need} 标了 flag`);
  }
}

/* ══════ 55 OCR 残缺标注齐全 ══════ */
{
  const needCaveat = ['UNIT_OPENING', 'LAVOISIER', 'EXP_5_PLAN1', 'EXP_5_PLAN2',
    'EXP_5_1', 'EXP_5_2', 'CHEM_EQ_DEF', 'CONDITION_SYMBOL',
    'CALC_EX1', 'CALC_EX2', 'CALC_PRACTICE', 'UNIT_SUMMARY'];
  for (const k of needCaveat) {
    ok(typeof M[k].caveat === 'string' && M[k].caveat.length > 10, `55 ${k} 有 caveat`);
    has(M[k].caveat, 'OCR', `55 ${k} caveat 标 OCR`);
  }
  eq(typeof M.MASS_CONSERVATION.caveat, 'undefined', '55 MASS_CONSERVATION 无 caveat（定义段 OCR 完整）');
  eq(typeof M.MASS_EXPLAIN.caveat, 'undefined', '55 MASS_EXPLAIN 无 caveat');
  eq(typeof M.BALANCE_METHOD.caveat, 'undefined', '55 BALANCE_METHOD 无 caveat');
  eq(typeof M.CALC_INTRO.caveat, 'undefined', '55 CALC_INTRO 无 caveat');
  eq(typeof M.WRITE_PRINCIPLES.caveat, 'undefined', '55 WRITE_PRINCIPLES 无 caveat');
  eq(typeof M.WRITE_STEPS.caveat, 'undefined', '55 WRITE_STEPS 无 caveat');
  has(M.UNIT_SUMMARY.caveat, '框架图', '55 单元小结 caveat 说明框架图');
  has(M.CHEM_EQ_DEF.caveat, '和', '55 化学方程式定义 caveat 说明标注拆散');
}

/* ══════ 56 跨常量一致性 ══════ */
{
  /* 三层名在骨架与 layerOf 之间一致 */
  const L = M.UNIT_SKELETON.layers;
  eq(M.layerOf('质量守恒').层, L[0].name, '56 layerOf 定律层与骨架一致');
  eq(M.layerOf('配平').层, L[1].name, '56 layerOf 符号层与骨架一致');
  eq(M.layerOf('质量比').层, L[2].name, '56 layerOf 计算层与骨架一致');

  /* 课题名在扉页与骨架之间一致 */
  const t = M.UNIT_OPENING.topics.map((x) => x.name);
  eq(L[0].topic, `课题1 ${t[0]}`, '56 课题1 名一致');
  eq(L[1].topic, `课题2 ${t[1]}`, '56 课题2 名一致');
  eq(L[2].topic, `课题3 ${t[2]}`, '56 课题3 名一致');

  /* 三个课题知识点条数与课题顺序对应 */
  ok(M.TOPIC1_KNOW.length > 0 && M.TOPIC2_KNOW.length > 0 && M.TOPIC3_KNOW.length > 0, '56 三课题都有知识点');

  /* 例题与练习的方程式一致 */
  eq(M.CALC_EX1.equation, '2KMnO₄ =(△)= K₂MnO₄ + MnO₂ + O₂↑', '56 例题1 方程式与教材一致');
  eq(M.CALC_EX2.equation, 'CaCO₃ =(高温)= CaO + CO₂↑', '56 例题2 方程式与教材一致');
  has(M.CALC_PRACTICE.equation, 'H₂ + Cl₂', '56 练一练方程式含 H₂+Cl₂');

  /* balanceOf 与 BALANCE_METHOD 的磷例一致 */
  eq(M.balanceOf('磷在氧气中燃烧').方法, M.BALANCE_METHOD.lcmMethod.phosphorusExample.after, '56 磷配平两处一致');

  /* massOf 与 MASS_CONSERVATION 定义一致 */
  has(M.massOf('质量守恒定律的定义').依据, M.MASS_CONSERVATION.def, '56 massOf 依据与定义一致');

  /* calcOf 与 CALC_STEPS 五步一致 */
  has(M.calcOf('计算步骤').关系, '列出比例式求解', '56 calcOf 与五步一致');

  /* writeOf 与 CONDITION_SYMBOL 一致 */
  has(M.writeOf('↑ 号').要求, M.CONDITION_SYMBOL.upArrow.exception, '56 writeOf 与上箭头例外一致');
  has(M.writeOf('↓ 号').要求, M.CONDITION_SYMBOL.downArrow.exception, '56 writeOf 与下箭头例外一致');

  /* 方案一方案二 expected 一致 */
  eq(M.EXP_5_PLAN1.expected, M.EXP_5_PLAN2.expected, '56 两方案期望一致');
}

/* ══════ 57 数值与单位一致性（代码验算） ══════ */
{
  /* 拉瓦锡加法 */
  eq(41.5 + 3.5, 45.0, '57 拉瓦锡 41.5+3.5=45.0');
  /* 碳燃烧质量比 */
  eq(2 * 16, 32, '57 O₂ 相对分子质量 32');
  eq(12 + 2 * 16, 44, '57 CO₂ 相对分子质量 44');
  /* 硫燃烧质量比 */
  eq(32 + 2 * 16, 64, '57 SO₂ 相对分子质量 64');
  /* KMnO₄ */
  eq(39 + 55 + 4 * 16, 158, '57 KMnO₄ 相对分子质量 158');
  eq(2 * 158, 316, '57 2KMnO₄ 316');
  eq(Math.round((32 * 6.3) / (2 * 158) * 10) / 10, 0.6, '57 例题1 解出 0.6 g');
  /* CaCO₃ / CaO */
  eq(40 + 12 + 3 * 16, 100, '57 CaCO₃ 相对分子质量 100');
  eq(40 + 16, 56, '57 CaO 相对分子质量 56');
  eq((100 * 5.6) / 56, 10, '57 例题2 解出 10 t');
  /* 电解水 */
  eq(2 * 18, 36, '57 2H₂O 相对分子质量 36');
  eq(2 * 2, 4, '57 2H₂ 相对分子质量 4');
  eq((36 * 100) / 32, 112.5, '57 电解水耗水 112.5 kg');
  eq((4 * 100) / 32, 12.5, '57 电解水得氢 12.5 kg');
  /* 锌与盐酸 */
  eq(65, 65, '57 Zn 相对原子质量 65');
  eq(65 + 2 * 35.5, 136, '57 ZnCl₂ 相对分子质量 136');
  eq((136 * 6.5) / 65, 13.6, '57 锌反应得 ZnCl₂ 13.6 g');
  eq((2 * 6.5) / 65, 0.2, '57 锌反应得 H₂ 0.2 g');
  /* 氢气与氯气 */
  eq(2 * 35.5, 71, '57 Cl₂ 相对分子质量 71');
  eq(2 * (1 + 35.5), 73, '57 2HCl 相对分子质量 73');
  eq((71 * 100) / 2, 3550, '57 需氯气 3550 g');
  eq((73 * 100) / 2, 3650, '57 生成氯化氢 3650 g');
  /* 铝燃烧质量比 */
  eq(4 * 27, 108, '57 4Al 108');
  eq(3 * 32, 96, '57 3O₂ 96');
  eq(2 * 102, 204, '57 2Al₂O₃ 204');
  /* 制氧效率排序 */
  const eff = { 'H₂O₂': 32 / 68, 'KMnO₄': 32 / 316, 'KClO₃': 96 / 245, 'H₂O': 32 / 36 };
  const sorted = Object.keys(eff).sort((a, b) => eff[b] - eff[a]);
  eq(sorted[0], 'H₂O', '57 制氧效率最高是 H₂O');
  eq(sorted[3], 'KMnO₄', '57 制氧效率最低是 KMnO₄');
  eq(Math.round(eff['H₂O'] * 1000) / 1000, 0.889, '57 H₂O 效率 0.889');
  /* 最小公倍数 */
  eq(2 * 5, 10, '57 2 与 5 的最小公倍数是 10');
  eq(10 / 2, 5, '57 O₂ 前配 5');
  eq(10 / 5, 2, '57 P₂O₅ 前配 2');
  /* 原子守恒验算 */
  eq(4, 2 * 2, '57 4P + 5O₂ → 2P₂O₅ 磷守恒 4=4');
  eq(5 * 2, 2 * 5, '57 4P + 5O₂ → 2P₂O₅ 氧守恒 10=10');
  eq(4, 2 * 2, '57 2H₂ + O₂ → 2H₂O 氢守恒 4=4');
  eq(2, 2, '57 2H₂ + O₂ → 2H₂O 氧守恒 2=2');
  eq(6, 3 * 2, '57 2KClO₃ → 2KCl + 3O₂ 氧守恒 6=6');
  eq(4, 2 * 2, '57 4Al + 3O₂ → 2Al₂O₃ 铝守恒 4=4');
  eq(6, 2 * 3, '57 4Al + 3O₂ → 2Al₂O₃ 氧守恒 6=6');
  eq(2 + 4, 6, '57 2NaOH + CuSO₄ 左边氧 6');
  eq(2 + 4, 6, '57 Cu(OH)₂ + Na₂SO₄ 右边氧 6');
  /* 10 g A + B → 8 C + 4 D */
  eq(8 + 4, 12, '57 生成物总质量 12 g');
  eq(12 - 10, 2, '57 参加反应 B 2 g');
  eq(10 / 2, 5, '57 A∶B = 5∶1');
}

/* ══════ 58 三层结构完整性 ══════ */
{
  const L = M.UNIT_SKELETON.layers;
  eq(L.length, 3, '58 三层');
  for (const l of L) {
    short(l.name, 3, `58 ${l.name} 层名`);
    str(l.topic, `58 ${l.name} 对应课题`);
    str(l.question, `58 ${l.name} 核心问题`);
    str(l.content, `58 ${l.name} 内容`);
  }
  /* 每一层在 layerOf 里都能被找回 */
  const probes = [
    ['定律层', ['质量守恒', '原子的种类', '拉瓦锡']],
    ['符号层', ['配平', '化学计量数', '书写']],
    ['计算层', ['质量比', '计算步骤', '比例式']],
  ];
  for (const [layer, ps] of probes) {
    for (const p of ps) eq(M.layerOf(p).层, layer, `58 layerOf(${p}) → ${layer}`);
  }
  /* 每层的内容里都能找到该层的代表词 */
  has(L[0].content, '拉瓦锡', '58 定律层含拉瓦锡');
  has(L[0].content, '原子的种类', '58 定律层含原子三不变');
  has(L[1].content, '最小公倍数法', '58 符号层含最小公倍数法');
  has(L[1].content, '↑↓', '58 符号层含箭头规则');
  has(L[2].content, '五步', '58 计算层含五步');
  has(L[2].content, '质量比', '58 计算层含质量比');
}

/* ══════ 59 接口约定 ══════ */
{
  const fns = [
    ['massOf', ['判断', '依据', '微观解释', '边界']],
    ['balanceOf', ['对象', '计量数', '方法', '判据']],
    ['writeOf', ['规则', '要求', '举例', '判据']],
    ['calcOf', ['对象', '关系', '结果', '判据']],
    ['layerOf', ['层', '核心问题', '判据', '边界']],
  ];
  for (const [name, keys] of fns) {
    const f = M[name];
    eq(typeof f, 'function', `59 ${name} 是函数`);
    /* 空 → null */
    ok(f('') === null, `59 ${name} 空输入 null`);
    ok(f(null) === null, `59 ${name} null 输入 null`);
    ok(f(undefined) === null, `59 ${name} undefined 输入 null`);
    ok(f('   ') === null, `59 ${name} 纯空白输入 null`);
    /* 匹配 → 4 个业务字段，无说明 */
    const probe = { massOf: '质量守恒', balanceOf: '配平', writeOf: '书写原则', calcOf: '计算步骤', layerOf: '质量守恒' }[name];
    const g = f(probe);
    eq(Object.keys(g).join(','), keys.join(','), `59 ${name} 匹配键 4 个`);
    ok(!('说明' in g), `59 ${name} 匹配时无 说明 键`);
    /* 未匹配 → 5 键，含说明 */
    const b = f('完全无关的句子在这里');
    eq(Object.keys(b).length, 5, `59 ${name} 未匹配 5 键`);
    eq(Object.keys(b)[4], '说明', `59 ${name} 未匹配第5键是说明`);
    ok(typeof b.说明 === 'string' && b.说明.length > 10, `59 ${name} 未匹配说明有效`);
    for (const k of keys) eq(b[k], null, `59 ${name} 未匹配 ${k} 为 null`);
    /* 业务字段不叫 说明 */
    ok(!keys.includes('说明'), `59 ${name} 业务字段不含保留键 说明`);
  }
  /* trapOf 例外：空与未匹配都 null */
  ok(M.trapOf('') === null, '59 trapOf 空 null');
  ok(M.trapOf('完全无关的句子在这里') === null, '59 trapOf 未匹配 null');
  obj(M.trapOf(M.TRAPS[0].q), '59 trapOf 命中返回对象');
}

/* ══════ 汇总 ══════ */
console.log(`\n通过 ${pass}，失败 ${fails.length}`);
if (fails.length) {
  for (const f of fails) console.log('✗', f);
  process.exit(1);
}
