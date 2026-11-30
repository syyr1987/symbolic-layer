/* 九上第三单元「物质构成的奥秘」—— 测试层
   54 板块。断言一律贴合数据实际文本，不凭记忆写。
*/
import * as M from './chem_9a_u3.mjs';

let pass = 0;
const fails = [];
const ok = (c, label) => { if (c) pass++; else fails.push(label); };
const eq = (a, b, label) => ok(a === b, `${label}（期望 ${JSON.stringify(b)}，实际 ${JSON.stringify(a)}）`);
const has = (x, sub, label) => ok(String(x == null ? '' : x).includes(sub), `${label}（缺「${sub}」）`);
const arr = (x, label) => ok(Array.isArray(x) && x.length > 0, `${label}（非非空数组）`);
const str = (x, label) => ok(typeof x === 'string' && x.length > 4, `${label}（非有效字符串）`);
const obj = (x, label) => ok(x !== null && typeof x === 'object' && !Array.isArray(x), `${label}（非对象）`);
const num = (x, v, label) => ok(Number(x) === v, `${label}（期望 ${v}，实际 ${x}）`);
const short = (x, min, label) => ok(typeof x === 'string' && x.length >= min, `${label}（非有效短字符串）`);

/* ── 01 导出完整性 ── */
{
  const names = Object.keys(M);
  eq(names.length, 39, '01 导出总数应为 39');
  const fns = names.filter((k) => typeof M[k] === 'function');
  eq(fns.length, 7, '01 函数应为 7');
  const consts = names.filter((k) => k !== 'TRAPS' && typeof M[k] !== 'function');
  eq(consts.length, 31, '01 常量应为 31');
  for (const n of ['particleOf', 'atomPartOf', 'ionOf', 'elementOf', 'symbolOf', 'layerOf', 'trapOf']) {
    eq(typeof M[n], 'function', `01 ${n} 应为函数`);
  }
  arr(M.TRAPS, '01 TRAPS 非空');
}

/* ── 02 单元扉页 ── */
{
  const u = M.UNIT_OPENING;
  eq(u.unit, '第三单元', '02 单元号');
  eq(u.title, '物质构成的奥秘', '02 单元名');
  eq(u.topics.length, 3, '02 三个课题');
  eq(u.topics[0].name, '分子和原子', '02 课题1 名');
  eq(u.topics[1].name, '原子的结构', '02 课题2 名');
  eq(u.topics[2].name, '元素', '02 课题3 名');
  for (const t of u.topics) short(t.no, 3, `02 ${t.name} 有课题号`);
  has(u.lead, '万物是由什么形成的', '02 引言');
}

/* ── 03 生活现象引子 ── */
{
  const l = M.LIFE_PHENOMENA;
  has(l.intro, '走过花圃会闻到花香', '03 引子 花香');
  has(l.intro, '湿的衣服经过晾晒就会变干', '03 引子 晾衣');
  has(l.intro, '糖块放到水里', '03 引子 糖块');
  eq(l.items.length, 3, '03 三条现象');
  has(l.items[0].particle, '花香分子扩散', '03 现象1 微观解释');
  has(l.items[1].particle, '水分子在不断运动', '03 现象2 微观解释');
  has(l.items[2].particle, '糖分子扩散到水分子之间的间隔', '03 现象3 微观解释');
  for (const x of l.items) str(x.see, `03 ${x.see.slice(0, 6)} 有现象描述`);
  has(l.role, '经验起点', '03 引子定位');
}

/* ── 04 实验 3-1 ── */
{
  const e = M.EXP_3_1;
  eq(e.no, '实验 3-1', '04 实验号');
  has(e.op, '品红', '04 操作 品红');
  has(e.op, '静置', '04 操作 静置');
  has(e.see, '品红在静置的水中会扩散', '04 现象');
  has(e.conclusion, '物质是由分子、原子等微观粒子构成的', '04 结论');
  has(e.history, '看不见的微小粒子构成的设想', '04 历史 设想');
  has(e.history, '证明了物质是由分子、原子等微观粒子构成的', '04 历史 证实');
  has(e.modern, '还能移动原子', '04 现代 移动原子');
  eq(e.figures.length, 2, '04 两张图');
  has(e.figures.join(''), '扫描隧道显微镜', '04 图 扫描隧道显微镜');
  has(e.figure, '品红在水中扩散', '04 图号');
}

/* ── 05 粒子性质：质量体积很小 ── */
{
  const p = M.PARTICLE_PROPS.list[0];
  eq(p.name, '质量和体积都很小', '05 性质名');
  has(p.text, '通常分子的质量和体积都很小', '05 原文');
  has(p.evidence, '3×10⁻²⁶ kg', '05 证据 水分子质量');
  has(p.evidence, '1.67×10²¹', '05 证据 一滴水分子数');
  has(p.analogy, '10 亿人', '05 类比 10 亿人');
  has(p.analogy, '3 万多年', '05 类比 3 万年');
}

/* ── 06 粒子性质：不断运动 ── */
{
  const p = M.PARTICLE_PROPS.list[1];
  eq(p.name, '不断运动', '06 性质名');
  has(p.text, '总是在不断运动着', '06 原文');
  has(p.evidence, '花香', '06 证据 花香');
  has(p.evidence, '湿衣服', '06 证据 晾衣');
  has(p.evidence, '品红', '06 证据 品红');
  has(p.temperature, '受热的情况下，分子能量增大，运动速率加快', '06 温度影响');
}

/* ── 07 粒子性质：有间隔 ── */
{
  const p = M.PARTICLE_PROPS.list[2];
  eq(p.name, '之间有间隔', '07 性质名');
  has(p.text, '分子之间有间隔', '07 原文');
  has(p.evidence, '气体可压缩储存于钢瓶中', '07 证据 钢瓶');
  has(p.evidence, '分子间的间隔减小', '07 证据 间隔减小');
  has(p.states, '固态、液态和气态', '07 三态');
  has(p.thermal, '热胀冷缩', '07 热胀冷缩');
  has(p.thermal, '间隔受热时增大', '07 热胀机制');
  eq(M.PARTICLE_PROPS.list.length, 3, '07 三条性质');
  has(M.PARTICLE_PROPS.key, '同一件事的三个侧面', '07 key');
}

/* ── 08 分子运动现象实验 ── */
{
  const e = M.MOLECULE_MOTION_EXP;
  eq(e.title, '分子运动现象', '08 标题');
  eq(e.steps.length, 3, '08 三步');
  has(e.steps[0], '20 mL 蒸馏水', '08 步骤1 蒸馏水');
  has(e.steps[0], '5~6 滴酚酞溶液', '08 步骤1 酚酞');
  has(e.steps[1], '慢慢滴加浓氨水', '08 步骤2 氨水');
  has(e.steps[2], '5 mL 浓氨水', '08 步骤3 浓氨水');
  has(e.steps[2], '罩住', '08 步骤3 罩住');
  has(e.figure, '图 3-4', '08 图号');
  has(e.design, '空白对照', '08 设计 对照');
  has(e.conclusion, '分子在不断运动', '08 结论');
  eq(e.aInferredFlag, true, '08 flag');
  has(e.caveat, '设计意图', '08 caveat');
}

/* ── 09 物理变化中分子不变 ── */
{
  const p = M.MOLECULE_ATOM.physicalChange;
  has(p.rule, '分子本身没有发生变化', '09 规则');
  eq(p.examples.length, 2, '09 两例');
  has(p.examples[0], '水分子没有变成其他分子', '09 例1');
  has(p.examples[1], '品红分子和水分子都没有变成其他分子', '09 例2');
}

/* ── 10 化学变化中分子变 ── */
{
  const c = M.MOLECULE_ATOM.chemicalChange;
  has(c.rule, '一种物质的分子会变成其他物质的分子', '10 规则');
  eq(c.examples.length, 2, '10 两例');
  has(c.examples[0], '过氧化氢分子就变成了水分子和氧分子', '10 例1');
  has(c.examples[1], '生成了氯化氢分子', '10 例2');
  has(c.examples[1], '性质不再保持', '10 例2 性质');
}

/* ── 11 分子定义（有定语） ── */
{
  const m = M.MOLECULE_ATOM.moleculeDef;
  eq(m.def, '由分子构成的物质，分子是保持其化学性质的最小粒子。', '11 分子定义');
  has(m.def, '由分子构成的物质', '11 定义含定语');
  has(m.note, '不是所有物质都由分子构成', '11 定语说明');
  has(m.note, '汞由原子构成', '11 反例 汞');
  has(m.note, '氯化钠由离子构成', '11 反例 氯化钠');
}

/* ── 12 分子由原子构成 ── */
{
  const m = M.MOLECULE_ATOM.moleculeComposition;
  has(m.rule, '分子是由原子构成的', '12 规则');
  has(m.sameKind, '同种原子构成', '12 同种原子');
  has(m.diffKind, '大多数分子由两种或两种以上原子构成', '12 不同种原子');
  eq(m.examples.length, 4, '12 四个分子');
  eq(m.examples.map((x) => x.formula).join('|'), 'O₂|H₂|CO₂|NH₃', '12 四个化学式');
  has(m.examples[2].atoms, '1 个碳原子 + 2 个氧原子', '12 CO₂ 组成');
  has(m.examples[3].atoms, '1 个氮原子 + 3 个氢原子', '12 NH₃ 组成');
  has(m.figure, '图 3-5', '12 图号');
}

/* ── 13 原子定义 ── */
{
  const a = M.MOLECULE_ATOM.atomDef;
  eq(a.def, '原子是化学变化中的最小粒子。', '13 原子定义');
  has(a.rule, '分子可以分成原子，原子又可以结合成新的分子', '13 规则');
  eq(a.examples.length, 2, '13 两例');
  has(a.examples[1], '氧化汞分子会分解成氧原子和汞原子', '13 例 氧化汞');
  has(a.examples[1], '每 2 个氧原子结合成 1 个氧分子', '13 例 2 个氧原子');
  has(a.conclusion, '原子的种类不会发生变化', '13 结论');
  has(a.figure, '图 3-6', '13 图号');
}

/* ── 14 氢气氯气讨论 ── */
{
  const d = M.MOLECULE_ATOM.discussion;
  has(d.q, '氢气在氯气中燃烧生成氯化氢', '14 问题');
  has(d.figure, '图 3-7', '14 图号');
  has(d.answer, '变化的是分子，原子没有变成别的原子', '14 答案');
  eq(d.aInferredFlag, true, '14 flag');
  has(d.caveat, '教材未给参考答案', '14 caveat');
  has(M.MOLECULE_ATOM.key, '两个「最小」必须分清', '14 key');
}

/* ── 15 课题1 学完本课题你应该知道 ── */
{
  const k = M.TOPIC1_KNOW;
  eq(k.length, 4, '15 四条');
  has(k[0], '这些粒子处于不停的运动之中', '15 条1');
  has(k[1], '物理变化中，分子不会变成其他分子', '15 条2 物理');
  has(k[1], '化学变化中，分子会变成其他分子', '15 条2 化学');
  has(k[1], '保持该物质化学性质的最小粒子', '15 条2 分子定义');
  has(k[2], '原子又可以结合成新的分子', '15 条3');
  has(k[3], '原子不能再分', '15 条4');
  has(k[3], '化学变化中的最小粒子', '15 条4 定位');
}

/* ── 16 课题1 练习 ── */
{
  const ex = M.TOPIC1_EXERCISES;
  eq(ex.length, 4, '16 四题');
  eq(ex[0].type, '填空题', '16 第1题 题型');
  eq(ex[0].table.rows.length, 3, '16 第1题 表三行');
  eq(ex[0].table.rows[0].type, '物理变化', '16 第1题 冰→水 示例答案');
  eq(ex[0].table.rows[1].type, '', '16 第1题 木炭→二氧化碳 留空');
  eq(ex[0].aInferred['3-木炭'], '化学变化', '16 第1题 木炭 补答案');
  eq(ex[0].aInferred['3-过氧化氢'], '化学变化', '16 第1题 过氧化氢 补答案');
  eq(ex[0].aInferred['1-1'], '间隔', '16 第1题(1) 空1');
  eq(ex[0].aInferred['2-1'], '分子', '16 第1题(2) 空1');
  eq(ex[0].aInferred['2-2'], '原子', '16 第1题(2) 空2');
  has(ex[0].caveat, 'OCR 残缺', '16 第1题 caveat');
  eq(ex[1].items.length, 6, '16 第2题 六小问');
  has(ex[1].items[5].q, '混合物与纯净物有什么不同', '16 第2题(6) 拆回');
  has(ex[1].items[0].aInferred, '间隔变大', '16 第2题(1) 答案');
  has(ex[1].caveat, '挤到第 (5) 小题句尾', '16 第2题 caveat');
  eq(ex[2].items.length, 2, '16 第3题 两小题');
  eq(ex[2].items[0].aInferred, 'C', '16 第3题(1) C');
  eq(ex[2].items[1].aInferred, 'B', '16 第3题(2) B');
  has(ex[2].caveat, '配图', '16 第3题 caveat 图缺失');
  has(ex[3].caveat, '开放题', '16 第4题 caveat');
}

/* ── 17 原子很小 ── */
{
  const a = M.ATOM_SIZE;
  eq(a.text, '原子的体积很小。', '17 原文');
  has(a.analogy, '乒乓球跟地球相比', '17 类比');
  has(a.figure, '图 3-8', '17 图号');
  has(a.lead, '被逐步揭示出来的', '17 引出结构');
}

/* ── 18 原子的构成 ── */
{
  const a = M.ATOM_STRUCTURE;
  has(a.composition, '居于原子中心的原子核与核外电子', '18 构成');
  has(a.nucleus, '一般由质子和中子构成', '18 原子核');
  has(a.nucleus, '一般', '18 原子核含「一般」');
  eq(a.charges.length, 3, '18 三种粒子');
  eq(a.charges[0].particle, '质子', '18 质子');
  has(a.charges[0].charge, '1 个单位的正电荷', '18 质子电荷');
  eq(a.charges[1].particle, '电子', '18 电子');
  has(a.charges[1].charge, '1 个单位的负电荷', '18 电子电荷');
  eq(a.charges[2].particle, '中子', '18 中子');
  eq(a.charges[2].charge, '中子不带电', '18 中子不带电');
  has(a.neutralWhy, '电荷数量相等，电性相反', '18 不显电性原因');
  eq(a.equation, '核电荷数 = 质子数 = 核外电子数', '18 等式');
  has(a.equationWhy, '就等于核内的质子数', '18 等式来源');
  has(a.figure, '图 3-9', '18 图号');
  eq(a.tableTitle, '几种原子的构成', '18 表名');
  has(a.tableCaveat, 'OCR 残缺', '18 表 caveat');
  eq(a.aInferredFlag, true, '18 flag');
}

/* ── 19 核外电子排布 ── */
{
  const e = M.ELECTRON_SHELL;
  has(e.sizeAnalogy, '体育场中的一只蚂蚁', '19 类比');
  has(e.space, '作高速的运动', '19 高速运动');
  has(e.energy, '离核越远，电子的能量越高', '19 能量规律');
  has(e.energy, '离核近的电子能量较低', '19 能量规律反面');
  has(e.shells, '离核最近的电子层为第一层', '19 第一层');
  has(e.shells, '离核最远的也叫最外层', '19 最外层');
  eq(e.name, '核外电子的这种分层运动又叫做分层排布。', '19 名称');
  has(e.maxShells, '最少的只有一层，最多的有七层', '19 层数范围');
  has(e.outerRule, '最外层电子数不超过 8 个', '19 最外层规则');
  has(e.outerRule, '只有一层的，电子不超过 2 个', '19 单层规则');
  has(e.diagram, '原子结构示意图', '19 示意图');
  has(e.figure, '图 3-10', '19 图号 分层');
  has(e.oxygenFigure, '图 3-11', '19 图号 氧原子');
  has(e.allFigure, '图 3-12', '19 图号 部分原子');
}

/* ── 20 1-18 号电子层数据 ── */
{
  const d = M.ELECTRON_SHELL.shellData;
  eq(d.length, 18, '20 十八个元素');
  eq(d[0].z, 1, '20 第1个 核电荷数 1');
  eq(d[0].shells.join(''), '1', '20 氢 1');
  eq(d[1].z, 2, '20 第2个 核电荷数 2');
  eq(d[1].shells.join(''), '2', '20 氦 2');
  eq(d[2].shells.join(','), '2,1', '20 锂 2,1');
  eq(d[7].shells.join(','), '2,6', '20 氧 2,6');
  eq(d[9].shells.join(','), '2,8', '20 氖 2,8');
  eq(d[10].shells.join(','), '2,8,1', '20 钠 2,8,1');
  eq(d[16].shells.join(','), '2,8,7', '20 氯 2,8,7');
  eq(d[17].shells.join(','), '2,8,8', '20 氩 2,8,8');
  for (const x of d) {
    const total = x.shells.reduce((s, v) => s + v, 0);
    eq(total, x.z, `20 ${x.z} 号元素各层电子数之和等于核电荷数`);
    ok(x.shells[x.shells.length - 1] <= 8, `20 ${x.z} 号元素最外层不超过 8`);
  }
  has(M.ELECTRON_SHELL.shellDataNote, '图 3-12', '20 数据来源说明');
}

/* ── 21 最外层电子数与化学性质 ── */
{
  const o = M.OUTER_ELECTRONS;
  has(o.nobleGas, '最外层都有 8 个电子', '21 稀有气体 8 电子');
  has(o.nobleGas, '氦为 2 个电子', '21 氦 2 电子');
  has(o.nobleGas, '相对稳定的结构', '21 稳定结构');
  has(o.metal, '最外层电子一般都少于 4 个', '21 金属少于 4');
  has(o.metal, '易失去电子', '21 金属失电子');
  has(o.nonMetal, '最外层电子一般都多于 4 个', '21 非金属多于 4');
  has(o.nonMetal, '易得到电子', '21 非金属得电子');
  has(o.trend, '趋于达到相对稳定的结构', '21 趋势');
  has(o.key, '最外层有几个电子', '21 key');
}

/* ── 22 离子 ── */
{
  const i = M.ION;
  has(i.example, '钠原子的最外层有 1 个电子', '22 钠 1 个');
  has(i.example, '氯原子的最外层有 7 个电子', '22 氯 7 个');
  has(i.example, '电子转移到氯原子的最外层上', '22 电子转移');
  has(i.chargeChange, '失去 1 个电子而带上 1 个单位的正电荷', '22 钠带正电');
  has(i.chargeChange, '得到 1 个电子而带上 1 个单位的负电荷', '22 氯带负电');
  eq(i.def, '这种带电的原子叫做离子。', '22 离子定义');
  has(i.cation, '阳离子', '22 阳离子');
  has(i.cation, 'Na⁺', '22 钠离子符号');
  has(i.anion, '阴离子', '22 阴离子');
  has(i.anion, 'Cl⁻', '22 氯离子符号');
  has(i.formation, '带相反电荷', '22 形成氯化钠');
  eq(i.conclusion, '离子也是构成物质的粒子。', '22 结论');
  has(i.notation, '右上角的「+」「-」表示电性', '22 符号读法');
  has(i.figure, '图 3-13', '22 图号');
  has(i.key, '只动电子，不动原子核', '22 key');
}

/* ── 23 相对原子质量 ── */
{
  const r = M.RELATIVE_ATOMIC_MASS;
  has(r.why, '1.67×10⁻²⁷ kg', '23 为什么 氢质量');
  has(r.why, '2.657×10⁻²⁶ kg', '23 为什么 氧质量');
  has(r.why, '书写和使用都不方便', '23 为什么 不方便');
  has(r.standard, '以一种碳原子质量的 1/12 为标准', '23 标准');
  has(r.standard, '相对原子质量（符号为 Ar）', '23 符号 Ar');
  has(r.standardNote, '含有 6 个质子和 6 个中子', '23 碳-12');
  has(r.standardNote, '1.66×10⁻²⁷ kg', '23 碳-12 的 1/12');
  has(r.values, '氢的相对原子质量约为 1', '23 氢 Ar');
  has(r.values, '氧的相对原子质量约为 16', '23 氧 Ar');
  has(r.unit, '单位是 1', '23 单位');
  has(r.unit, '不是 g 或 kg', '23 单位不是 g');
  has(r.massConcentration, '质量主要集中在原子核上', '23 质量集中');
  eq(r.particleMass.proton, '1.672 6 × 10⁻²⁷ kg', '23 质子质量');
  eq(r.particleMass.neutron, '1.674 9 × 10⁻²⁷ kg', '23 中子质量');
  has(r.particleMass.electron, '1/1 836', '23 电子质量');
  has(r.approximate, '附录Ⅱ', '23 附录');
  has(r.figure, '图 3-14', '23 图号');
  has(r.caveat, 'OCR 残缺', '23 caveat');
  eq(r.aInferredFlag, true, '23 flag');
}

/* ── 24 张青莲 ── */
{
  const z = M.ZHANG_QINGLIAN;
  eq(z.name, '张青莲', '24 姓名');
  eq(z.title, '中国科学院院士', '24 头衔');
  num(z.year, 1983, '24 年份');
  has(z.role, '国际原子量委员会委员', '24 职务');
  has(z.work, '铟、铱、锑、铕、铈、铒、锗、锌、镝', '24 九种元素');
  has(z.work, '国际新标准', '24 国际标准');
  num(z.count, 9, '24 九种');
  has(z.figure, '图 3-15', '24 图号');
  has(z.figure, '1908—2006', '24 生卒年');
}

/* ── 25 课题2 学完本课题你应该知道 ── */
{
  const k = M.TOPIC2_KNOW;
  eq(k.length, 4, '25 四条');
  has(k[0], '原子核和核外电子', '25 条1 构成');
  has(k[0], '核电荷数 = 质子数 = 核外电子数', '25 条1 等式');
  has(k[1], '分层排布', '25 条2');
  has(k[2], '带电的原子叫做离子', '25 条3');
  has(k[3], '1/12 作为标准', '25 条4');
}

/* ── 26 课题2 练习 ── */
{
  const ex = M.TOPIC2_EXERCISES;
  eq(ex.length, 6, '26 六题');
  eq(ex[0].aInferred['1-2'], '汞原子', '26 第1题(1) 汞');
  eq(ex[0].aInferred['1-3'], '钠离子和氯离子', '26 第1题(1) 氯化钠');
  eq(ex[0].aInferred['2-2'], '阳', '26 第1题(2) 阳离子');
  eq(ex[0].aInferred['2-4'], '阴', '26 第1题(2) 阴离子');
  eq(ex[0].aInferred['4-1'], '少于', '26 第1题(4) 金属少于 4');
  eq(ex[0].aInferred['4-5'], '2', '26 第1题(4) 氦 2');
  eq(ex[0].aInferred['4-6'], '8', '26 第1题(4) 稀有气体 8');
  ok(!('3-1' in ex[0].aInferred), '26 第1题(3) 图缺失不代答');
  has(ex[0].caveat, '配图', '26 第1题 caveat 图缺失');
  has(ex[0].caveat, '第 (5) 小题的表格内容全部丢失', '26 第1题 caveat 表缺失');
  eq(ex[1].items.length, 4, '26 第2题 四小题');
  eq(ex[1].items.map((x) => x.aInferred).join(''), 'BBBD', '26 第2题答案序列');
  has(ex[1].items[2].why, '单位是 1', '26 第2题(3) 为什么');
  eq(ex[1].items[3].options.length, 2, '26 第2题(4) 只剩两选项');
  has(ex[1].caveat, 'A、B 两个选项', '26 第2题 caveat 选项缺失');
  has(ex[2].aInferred, '电子在核外空间作高速运动', '26 第3题 答案');
  has(ex[3].caveat, '不代答', '26 第4题 caveat');
  has(ex[4].aInferred, '钠的原子最多', '26 第5题 答案');
  has(ex[5].aInferred, '55.9', '26 第6题 答案');
}

/* ── 27 元素概念 ── */
{
  const e = M.ELEMENT_CONCEPT;
  has(e.intro, '一百多种', '27 一百多种');
  has(e.intro, '26 个', '27 字母类比');
  eq(e.examples.length, 2, '27 两个例子');
  has(e.examples[0], '碳酸钙', '27 例 碳酸钙');
  has(e.examples[0], '碳、氧、钙', '27 例 三元素');
  has(e.examples[1], '都含有氧元素', '27 例 都含氧');
  has(e.reasoning, '原子核内都含有 8 个质子', '27 推理 8 个质子');
  eq(e.def, '元素是质子数（即核电荷数）相同的一类原子的总称。', '27 元素定义');
  has(e.invariance, '元素也不会改变', '27 化学变化中不变');
  has(e.figure, '图 3-16', '27 图号');
  has(e.discussion.q, '元素是否发生了变化', '27 讨论题');
  eq(e.discussion.reactions.length, 2, '27 两个反应');
  eq(e.discussion.aInferredFlag, true, '27 flag');
  has(e.key, '元素的判据只有一个：质子数', '27 key');
}

/* ── 28 地壳元素 ── */
{
  const c = M.CRUST_ELEMENTS;
  eq(c.most, '氧元素', '28 含量最多');
  has(c.mostFraction, '接近 50%', '28 氧的质量分数');
  eq(c.second, '硅元素', '28 第二位');
  has(c.figure, '图 3-17', '28 图号');
  has(c.caveat, 'OCR 残缺', '28 caveat');
  has(c.caveat, '不臆造', '28 不臆造');
  eq(c.aInferredFlag, true, '28 flag');
}

/* ── 29 生物细胞元素 ── */
{
  const c = M.CELL_ELEMENTS;
  eq(c.title, '生物细胞中的元素', '29 标题');
  has(c.text, '元素组成（元素种类和质量分数）均相近', '29 原文');
  has(c.traceElements, '铜、锌、硒、钼、氟、氯、碘、钴、锰、铁', '29 微量元素');
  has(c.caveat, 'OCR 残缺', '29 caveat');
  has(c.caveat, '不臆造对应关系', '29 不臆造');
  eq(c.aInferredFlag, true, '29 flag');
}

/* ── 30 物质构成总括 ── */
{
  const m = M.MATTER_COMPOSITION;
  has(m.text, '都是由原子、分子或离子构成的', '30 三种粒子');
  has(m.propertyLink, '最外层电子的数目有关', '30 性质关联');
  has(m.figure, '图 3-18', '30 图号');
  has(m.key, '三个层次一一对应', '30 key');
}

/* ── 31 元素符号 ── */
{
  const e = M.ELEMENT_SYMBOL;
  has(e.why, '十分麻烦', '31 为什么要符号');
  has(e.rule, '第一个字母（大写）', '31 首字母大写');
  has(e.rule, '附加一个小写字母', '31 加小写');
  has(e.rule, 'Cu 表示铜元素', '31 例 Cu');
  has(e.rule, 'Cl 表示氯元素', '31 例 Cl');
  has(e.rule, 'Ca 表示钙元素', '31 例 Ca');
  has(e.writing, '第二个字母必须小写', '31 书写规则');
  has(e.meaning, '表示一种元素，还表示这种元素的一个原子', '31 两层含义');
  has(e.meaningExample, '「O」既表示氧元素，又表示氧元素的一个原子', '31 例 O');
  has(e.figure, '图 3-19', '31 图号');
  has(e.key, '两层含义', '31 key');
}

/* ── 32 常见元素表（OCR） ── */
{
  const t = M.ELEMENT_TABLE;
  has(t.title, '一些常见元素的名称、符号和相对原子质量', '32 表名');
  eq(t.columns.length, 3, '32 三列');
  eq(t.pairs.length, 3, '32 三对可确认');
  eq(t.pairs[0].symbol, 'Cl', '32 Cl');
  num(t.pairs[0].ar, 35.5, '32 Cl 35.5');
  eq(t.pairs[1].symbol, 'Cu', '32 Cu');
  num(t.pairs[1].ar, 63.5, '32 Cu 63.5');
  eq(t.pairs[2].symbol, 'Zn', '32 Zn');
  num(t.pairs[2].ar, 65, '32 Zn 65');
  ok(t.symbolsSeen.length >= 15, `32 读到至少 15 个符号（实际 ${t.symbolsSeen.length}）`);
  has(t.symbolsSeen.join(''), 'Al', '32 读到 Al');
  has(t.symbolsSeen.join(''), 'Hg', '32 读到 Hg');
  has(t.caveat, 'OCR 严重残缺', '32 caveat');
  has(t.caveat, '不臆造对应关系', '32 不臆造');
  eq(t.aInferredFlag, true, '32 flag');
}

/* ── 33 符号史与中文偏旁 ── */
{
  const s = M.SYMBOL_HISTORY;
  has(s.dalton.text, '图形加字母', '33 道尔顿符号');
  has(s.dalton.text, '未能被广泛采用', '33 未采用');
  has(s.dalton.figure, '图 3-20', '33 图号');
  eq(s.chineseRule.rules.length, 4, '33 四条偏旁规律');
  eq(s.chineseRule.rules[0].radical, '「钅」字旁', '33 钅');
  eq(s.chineseRule.rules[0].kind, '金属元素', '33 钅→金属');
  eq(s.chineseRule.rules[1].kind, '固态非金属元素', '33 石→固态非金属');
  eq(s.chineseRule.rules[2].kind, '气态非金属元素', '33 气→气态非金属');
  eq(s.chineseRule.rules[3].kind, '液态非金属元素', '33 氵→液态非金属');
  has(s.chineseRule.exception, '汞例外', '33 汞例外');
  has(s.chineseRule.exception, '通常状况下它是液态', '33 汞液态');
  has(s.key, '汞这个例外', '33 key');
}

/* ── 34 元素周期表 ── */
{
  const p = M.PERIODIC_TABLE;
  has(p.intro, '超级市场', '34 类比');
  has(p.origin, '根据元素的原子结构和性质', '34 排列依据');
  has(p.structure, '7 个横行，18 个纵列', '34 结构');
  has(p.period, '每一个横行叫做一个周期', '34 周期');
  has(p.group, '每一个纵列叫做一个族', '34 族');
  has(p.group, '8、9、10 三个纵列共同组成一个族', '34 族特例');
  has(p.atomicNumber, '按元素原子核电荷数递增的顺序', '34 原子序数');
  has(p.atomicNumberRule, '原子序数与元素原子核电荷数在数值上相同', '34 序数规则');
  has(p.colorZone, '金属元素、非金属元素和稀有气体元素', '34 分区');
  has(p.colorZone, '相对原子质量', '34 标相对原子质量');
  has(p.value, '重要工具', '34 价值');
  has(p.value, '尚不能完全掌握', '34 局限');
  has(p.figure, '图 3-21', '34 图号');
  has(p.caveat, 'OCR 残缺', '34 caveat');
  eq(p.aInferredFlag, true, '34 flag');
}

/* ── 35 查找元素活动 ── */
{
  const q = M.PERIODIC_TABLE_QUERY;
  eq(q.title, '在元素周期表中查找元素', '35 标题');
  eq(q.tasks.length, 2, '35 两个任务');
  has(q.tasks[0], '图 3-17', '35 任务1 引用');
  has(q.tasks[1], '每周期开头', '35 任务2');
  has(q.answer.first, '开头的是金属元素', '35 答案 开头');
  has(q.answer.first, '结尾是稀有气体元素', '35 答案 结尾');
  has(q.answer.meaning, '周期性的重复', '35 答案 周期含义');
  eq(q.aInferredFlag, true, '35 flag');
  has(q.caveat, '推断', '35 caveat 标推断');
}

/* ── 36 道尔顿资料卡片 ── */
{
  const d = M.DALTON_CARD;
  eq(d.title, '原子的猜想与证实', '36 标题');
  has(d.lead, '1808 年', '36 年份');
  has(d.lead, '《化学哲学新体系》', '36 书名');
  eq(d.daltonPoints.length, 3, '36 道尔顿三条');
  has(d.daltonPoints[0], '原子是不可分割的', '36 条1');
  has(d.daltonPoints[1], '同种原子的形状、质量和性质都是相同的', '36 条2');
  has(d.daltonPoints[2], '结合物的质量等于所含原子的质量之和', '36 条3');
  eq(d.figures.length, 6, '36 六位人物');
  eq(d.figures[0].who, '德谟克利特', '36 人物1');
  has(d.figures[0].view, '不可分割', '36 德谟克利特 原子含义');
  eq(d.figures[1].who, '波义耳', '36 人物2');
  has(d.figures[1].view, '《怀疑派化学家》', '36 波义耳 书名');
  has(d.figures[1].view, '1661 年', '36 波义耳 年份');
  eq(d.figures[2].who, '拉瓦锡', '36 人物3');
  has(d.figures[2].view, '物质不灭定律', '36 拉瓦锡');
  eq(d.figures[3].who, '里希特', '36 人物4');
  has(d.figures[3].view, '酸碱当量定律', '36 里希特');
  eq(d.figures[4].who, '普鲁斯特', '36 人物5');
  has(d.figures[4].view, '定组成定律', '36 普鲁斯特');
  eq(d.figures[5].who, '道尔顿', '36 人物6');
  has(d.figures[5].view, '倍比定律', '36 倍比定律');
  has(d.note, '凝结了许多人辛勤劳动的成果', '36 结语');
}

/* ── 37 课题3 学完本课题你应该知道 ── */
{
  const k = M.TOPIC3_KNOW;
  eq(k.length, 3, '37 三条');
  has(k[0], '具有相同质子数的一类原子的总称', '37 条1');
  has(k[1], '国际通用的符号', '37 条2');
  has(k[1], '正确地记忆和书写', '37 条2 要求');
  has(k[2], '元素周期表是学习和研究化学的重要工具', '37 条3');
}

/* ── 38 课题3 练习 ── */
{
  const ex = M.TOPIC3_EXERCISES;
  eq(ex.length, 6, '38 六题');
  has(ex[0].aInferred['1-1'], '氧元素', '38 第1题(1) O 含义');
  eq(ex[0].aInferred['1-2'], '2 个氢原子', '38 第1题(1) 2H');
  has(ex[0].aInferred['2-1'], '原子序数 8', '38 第1题(2) 氧');
  has(ex[0].aInferred['2-2'], '原子序数 6', '38 第1题(2) 碳');
  eq(ex[1].items.length, 5, '38 第2题 五小题');
  eq(ex[1].items.map((x) => x.aInferred).join(''), 'DAADB', '38 第2题答案序列');
  eq(ex[1].items[4].aInferred, 'B', '38 第2题(5) B 铈非金属错');
  has(ex[1].items[4].why, '钅', '38 第2题(5) 偏旁判据');
  has(ex[1].caveat, 'OCR 残缺', '38 第2题 caveat');
  eq(ex[2].aInferred, 'N、Cl、S、P、Mn、Cu、Au', '38 第3题 符号');
  eq(ex[3].aInferred, '氦、氟、硅、钾、银、汞', '38 第4题 名称');
  eq(ex[4].aInferred, 'Cu、Zn、Ag、Cl、Ca', '38 第5题 改错');
  has(ex[5].aInferred, '钙 Ca', '38 第6题 20 钙');
  has(ex[5].aInferred, '铁 Fe', '38 第6题 26 铁');
  has(ex[5].aInferred, '碘 I', '38 第6题 53 碘');
}

/* ── 39 单元小结 ── */
{
  const u = M.UNIT_SUMMARY;
  eq(u.sections.length, 2, '39 两部分');
  eq(u.sections[0].name, '物质构成的基本概念', '39 部分1 名');
  has(u.sections[0].structure, '分子（构成粒子，微观）', '39 部分1 微观');
  has(u.sections[0].structure, '元素（化学组成，宏观）', '39 部分1 宏观');
  eq(u.sections[0].blanks.length, 1, '39 部分1 一处留白');
  eq(u.sections[1].name, '物质的构成', '39 部分2 名');
  eq(u.sections[1].items.length, 4, '39 部分2 四项');
  has(u.sections[1].items.join(''), '阳离子', '39 部分2 阳离子');
  has(u.sections[1].items.join(''), '元素周期表', '39 部分2 周期表');
  has(u.caveat, 'OCR 残缺', '39 caveat');
  has(u.caveat, '不代填', '39 不代填');
  eq(u.aInferredFlag, true, '39 flag');
}

/* ── 40 单元骨架 ── */
{
  const s = M.UNIT_SKELETON;
  eq(s.unit, '第三单元 物质构成的奥秘', '40 单元名');
  has(s.core, '分子、原子等微观粒子构成', '40 core 粒子');
  has(s.core, '核电荷数 = 质子数 = 核外电子数', '40 core 等式');
  has(s.core, '最外层电子数决定化学性质', '40 core 最外层');
  has(s.core, '元素是质子数相同的一类原子的总称', '40 core 元素');
  has(s.core, '7 周期 18 纵列', '40 core 周期表');
  has(s.core, '首字母大写、次字母小写', '40 core 符号规则');
  eq(s.layers.length, 4, '40 四层');
  eq(s.layers[0].name, '粒子层', '40 层1');
  eq(s.layers[1].name, '结构层', '40 层2');
  eq(s.layers[2].name, '元素层', '40 层3');
  eq(s.layers[3].name, '符号层', '40 层4');
  has(s.layers[0].question, '凭什么说它存在', '40 层1 问题');
  has(s.layers[1].question, '原子里面是什么', '40 层2 问题');
  has(s.layers[2].question, '一百多种元素', '40 层3 问题');
  has(s.layers[3].question, '怎么排才有用', '40 层4 问题');
  has(s.oneLine, '递进', '40 oneLine');
  has(s.thread, '凭什么', '40 thread');
  has(s.key, '三件事', '40 key');
}

/* ── 41 particleOf 逐行为 ── */
{
  const f = M.particleOf;
  eq(f(''), null, '41 空串 → null');
  const cases = [
    ['1 个水分子的质量约是 3×10-26 kg', '质量和体积都很小'],
    ['分子的质量和体积都很小', '质量和体积都很小'],
    ['10 亿人来数一滴水里的水分子', '质量和体积都很小'],
    ['走过花圃会闻到花香', '不断运动'],
    ['湿衣服经过晾晒就会变干', '不断运动'],
    ['品红在静置的水中会扩散', '不断运动'],
    ['用热水时品红扩散更快', '不断运动'],
    ['浓氨水使酚酞变红', '不断运动'],
    ['气体可压缩储存于钢瓶中', '之间有间隔'],
    ['6000 L 氧气装入 40 L 钢瓶', '之间有间隔'],
    ['物体的热胀冷缩现象', '之间有间隔'],
    ['分子之间有间隔', '之间有间隔'],
    ['过氧化氢分子分解成水分子和氧分子', '化学变化中分子可分'],
    ['氧化汞分子分解成氧原子和汞原子', '化学变化中分子可分'],
    ['在化学变化中分子可以分成原子', '化学变化中分子可分'],
    ['原子是化学变化中的最小粒子', '化学变化中原子不可分'],
    ['化学变化中原子种类不会发生变化', '化学变化中原子不可分'],
    ['水在蒸发时水分子没有变成其他分子', '物理变化中分子本身不变'],
    ['由分子构成的物质在发生物理变化时分子本身没有发生变化', '物理变化中分子本身不变'],
  ];
  for (const [q, exp] of cases) eq(f(q).粒子性质, exp, `41 particleOf(${q})`);
  has(f('走过花圃会闻到花香').边界, '不等于', '41 运动 边界');
  has(f('气体可压缩储存于钢瓶中').说明什么, '间隔变化', '41 间隔 说明');
  has(f('原子是化学变化中的最小粒子').边界, '化学变化中', '41 原子不可分 边界');
  eq(Object.keys(f('分子之间有间隔')).length, 4, '41 匹配时 4 键');
  has(f('这是完全无关的一句话').说明, '未匹配', '41 未匹配 说明');
}

/* ── 42 atomPartOf 逐行为 ── */
{
  const f = M.atomPartOf;
  eq(f(''), null, '42 空串 → null');
  const cases = [
    ['每个质子带 1 个单位的正电荷', '质子'],
    ['质子位于原子核内', '质子'],
    ['中子不带电', '中子'],
    ['原子核一般由质子和中子构成', '原子核'],
    ['原子核居于原子中心', '原子核'],
    ['每个电子带 1 个单位的负电荷', '电子'],
    ['核外电子分层排布', '电子'],
    ['电子在核外作高速运动', '电子'],
    ['原子不显电性', '原子'],
    ['为什么整个原子不显电性', '原子'],
    ['带电的原子叫做离子', '离子'],
    ['钠离子 Na+', '离子'],
    ['阳离子和阴离子', '离子'],
  ];
  for (const [q, exp] of cases) eq(f(q).粒子, exp, `42 atomPartOf(${q})`);
  has(f('每个质子带 1 个单位的正电荷').位置, '原子核内', '42 质子 位置');
  has(f('每个电子带 1 个单位的负电荷').位置, '核外', '42 电子 位置');
  has(f('原子不显电性').判据, '数量相等', '42 原子 判据');
  eq(Object.keys(f('中子不带电')).length, 4, '42 匹配时 4 键');
}

/* ── 43 ionOf 逐行为 ── */
{
  const f = M.ionOf;
  eq(f(''), null, '43 空串 → null');
  const cases = [
    ['钠原子失去 1 个电子', '阳离子'],
    ['金属原子最外层少于 4 个电子易失去电子', '阳离子'],
    ['带正电的原子叫做阳离子', '阳离子'],
    ['钠离子 Na+', '阳离子'],
    ['氯原子得到 1 个电子', '阴离子'],
    ['非金属原子最外层多于 4 个电子易得到电子', '阴离子'],
    ['带负电的原子叫做阴离子', '阴离子'],
    ['氯离子 Cl-', '阴离子'],
    ['核电荷数少于核外电子数的一定是', '阴离子'],
    ['原子不显电性', '原子'],
    ['核电荷数等于质子数等于核外电子数', '原子'],
    ['离子也是构成物质的粒子', '离子（未区分阴阳）'],
  ];
  for (const [q, exp] of cases) eq(f(q).类型, exp, `43 ionOf(${q})`);
  has(f('钠原子失去 1 个电子').判据, '质子数 > 核外电子数', '43 阳离子 判据');
  has(f('氯原子得到 1 个电子').判据, '核电荷数少于核外电子数', '43 阴离子 判据');
  has(f('钠原子失去 1 个电子').形成, 'Na⁺', '43 阳离子 形成');
  eq(Object.keys(f('钠原子失去 1 个电子')).length, 4, '43 匹配时 4 键');
}

/* ── 44 elementOf 逐行为 ── */
{
  const f = M.elementOf;
  eq(f(''), null, '44 空串 → null');
  const cases = [
    ['氧元素', '氧元素'], ['氧分子和二氧化碳分子中都含氧原子', '氧元素'], ['氧气 O2', '氧元素'],
    ['氢元素', '氢元素'], ['质子数为 1 的所有氢原子', '氢元素'],
    ['碳元素', '碳元素'], ['碳酸钙是由碳、氧、钙三种元素组成的', '碳元素'],
    ['硅元素', '硅元素'], ['钙元素', '钙元素'], ['氯元素', '氯元素'],
    ['氯化氢是由氢、氯两种元素组成的', '氯元素'],
    ['元素是质子数相同的一类原子的总称', '按质子数判定（未指定具体元素）'],
    ['化学变化中元素也不会改变', '按质子数判定（未指定具体元素）'],
  ];
  for (const [q, exp] of cases) eq(f(q).元素, exp, `44 elementOf(${q})`);
  num(f('氧元素').质子数, 8, '44 氧 质子数 8');
  num(f('氢元素').质子数, 1, '44 氢 质子数 1');
  num(f('碳元素').质子数, 6, '44 碳 质子数 6');
  num(f('氯元素').质子数, 17, '44 氯 质子数 17');
  num(f('钙元素').质子数, 20, '44 钙 质子数 20');
  eq(f('氧元素').符号, 'O', '44 氧 符号');
  has(f('氧元素').判据, '8 个质子', '44 氧 判据');
  eq(Object.keys(f('氧元素')).length, 4, '44 匹配时 4 键');
}

/* ── 45 symbolOf 逐行为 ── */
{
  const f = M.symbolOf;
  eq(f(''), null, '45 空串 → null');
  const nameCases = [
    ['H', '氢'], ['氢元素', '氢'],
    ['O', '氧'], ['氧元素', '氧'],
    ['C', '碳'], ['碳元素', '碳'],
    ['Cu', '铜'], ['铜元素', '铜'],
    ['Cl', '氯'], ['氯元素', '氯'],
    ['Ca', '钙'], ['钙元素', '钙'],
    ['Hg', '汞'], ['汞元素', '汞'], ['水银', '汞'],
    ['He', '氦'], ['氦', '氦'],
  ];
  for (const [q, exp] of nameCases) eq(f(q).名称, exp, `45 symbolOf(${q}).名称`);
  const kindCases = [
    ['氢元素', '气态非金属元素'], ['氧元素', '气态非金属元素'],
    ['碳元素', '固态非金属元素'], ['铜元素', '金属元素'], ['钙元素', '金属元素'],
    ['氯元素', '气态非金属元素'], ['Hg', '金属元素（通常状况下为液态）'],
    ['He', '稀有气体元素'], ['氦', '稀有气体元素'],
  ];
  for (const [q, exp] of kindCases) eq(f(q).类别, exp, `45 symbolOf(${q}).类别`);
  has(f('铜元素').判据, '小写字母 u', '45 铜 判据含大小写');
  has(f('Hg').判据, '唯一例外', '45 汞 判据含例外');
  has(f('大写').判据, '第二个字母必须小写', '45 书写规则');
  has(f('偏旁').类别, '钅金属', '45 偏旁规则');
  eq(Object.keys(f('氢元素')).length, 4, '45 匹配时 4 键');
}

/* ── 46 layerOf 逐行为 ── */
{
  const f = M.layerOf;
  eq(f(''), null, '46 空串 → null');
  const cases = [
    ['元素周期表共有 7 个横行 18 个纵列', '符号层'],
    ['原子序数与核电荷数在数值上相同', '符号层'],
    ['每一个横行叫做一个周期', '符号层'],
    ['元素符号的第二个字母必须小写', '符号层'],
    ['元素中文名称造字有偏旁规律', '符号层'],
    ['元素是质子数相同的一类原子的总称', '元素层'],
    ['地壳中含量最多的是氧元素', '元素层'],
    ['一百多种元素组成的上亿种物质', '元素层'],
    ['不同种元素最本质的区别是质子数不同', '元素层'],
    ['原子核一般由质子和中子构成', '结构层'],
    ['核外电子分层排布', '结构层'],
    ['最外层电子数决定化学性质', '结构层'],
    ['钠原子失去电子成为钠离子', '结构层'],
    ['相对原子质量以碳12质量的1/12为标准', '结构层'],
    ['原子结构示意图', '结构层'],
    ['分子总是在不断运动', '粒子层'],
    ['分子之间有间隔', '粒子层'],
    ['品红在静置的水中会扩散', '粒子层'],
    ['在化学变化中分子可以分成原子', '粒子层'],
    ['分子是保持物质化学性质的最小粒子', '粒子层'],
    ['走过花圃会闻到花香', '粒子层'],
  ];
  for (const [q, exp] of cases) eq(f(q).层, exp, `46 layerOf(${q})`);
  has(f('元素周期表共有 7 个横行 18 个纵列').核心问题, '怎么排', '46 符号层 问题');
  has(f('元素是质子数相同的一类原子的总称').核心问题, '一百多种', '46 元素层 问题');
  has(f('原子核一般由质子和中子构成').核心问题, '原子里面', '46 结构层 问题');
  has(f('分子总是在不断运动').核心问题, '凭什么说它存在', '46 粒子层 问题');
  eq(Object.keys(f('分子总是在不断运动')).length, 4, '46 匹配时 4 键');
}

/* ── 47 trapOf 逐行为 ── */
{
  const f = M.trapOf;
  eq(f(''), null, '47 空串 → null');
  eq(f(null), null, '47 null → null');
  eq(f(undefined), null, '47 undefined → null');
  eq(f('   '), null, '47 空白 → null');
  eq(f('完全无关的题干内容'), null, '47 未匹配 → null');
  eq(f('分子是保持物质化学性质的最小粒子。').a, '错', '47 精确命中 错项');
  eq(f('  原子是化学变化中的最小粒子。  ').a, '对', '47 去空白命中 对项');
  eq(f('相对原子质量的单位是 g。').a, '错', '47 单位错项命中');
  ok(f('分子是保持物质化学性质的最小粒子。').ok === false, '47 ok 字段 false');
  ok(f('原子是化学变化中的最小粒子。').ok === true, '47 ok 字段 true');
}

/* ── 48 TRAPS 自检 ── */
{
  const T = M.TRAPS;
  const n = T.length;
  eq(n, 219, '48 条数 219');
  const yes = T.filter((t) => t.a === '对').length;
  const no = T.filter((t) => t.a === '错').length;
  eq(yes + no, n, '48 对错两类覆盖全部');
  eq(yes, 120, '48 对 120');
  eq(no, 99, '48 错 99');
  ok(yes > 50, '48 对 > 50');
  ok(no > 40, '48 错 > 40');
  const qs = T.map((t) => t.q.replace(/\s/g, ''));
  eq(new Set(qs).size, n, '48 题干无重复');
  let selfBad = 0;
  for (const t of T) { const r = M.trapOf(t.q); if (!r || r.q !== t.q) selfBad++; }
  eq(selfBad, 0, '48 全部题干自命中');
  let bad = 0;
  for (const t of T) {
    if (typeof t.q !== 'string' || t.q.length < 6) bad++;
    if (t.a !== '对' && t.a !== '错') bad++;
    if (typeof t.why !== 'string' || t.why.length < 6) bad++;
  }
  eq(bad, 0, '48 每条 q/a/why 字段完整');
  ok(T.every((t) => t.ok === (t.a === '对')), '48 ok 字段与 a 一致');
}

/* ── 49 Inferred 递归自检 ── */
{
  let flagged = 0;
  const missing = [];
  const walk = (o, p, ctx) => {
    if (o === null || typeof o !== 'object') return;
    const c = {
      flag: ctx.flag || o.aInferredFlag === true,
      caveat: ctx.caveat || (typeof o.caveat === 'string' && o.caveat.length > 4),
    };
    if (Array.isArray(o)) { o.forEach((x, i) => walk(x, `${p}[${i}]`, c)); return; }
    for (const [k, v] of Object.entries(o)) {
      if (/Inferred/.test(k) && k !== 'aInferredFlag') {
        flagged++;
        if (!c.flag) missing.push(`${p}.${k} 缺 aInferredFlag`);
        if (!c.caveat) missing.push(`${p}.${k} 缺 caveat`);
      }
      walk(v, `${p}.${k}`, c);
    }
  };
  for (const k of Object.keys(M)) {
    if (k === 'TRAPS' || typeof M[k] === 'function') continue;
    walk(M[k], k, { flag: false, caveat: false });
  }
  ok(flagged >= 20, `49 Inferred 字段应 ≥ 20 处（实际 ${flagged}）`);
  eq(missing.length, 0, `49 Inferred 字段均带 flag 与 caveat（问题：${missing.slice(0, 3).join('；')}）`);

  const noCaveat = [];
  const walk2 = (o, p) => {
    if (o === null || typeof o !== 'object') return;
    if (!Array.isArray(o) && o.aInferredFlag === true && !(typeof o.caveat === 'string' && o.caveat.length > 4)) noCaveat.push(p);
    if (Array.isArray(o)) { o.forEach((x, i) => walk2(x, `${p}[${i}]`)); return; }
    for (const [k, v] of Object.entries(o)) walk2(v, `${p}.${k}`);
  };
  for (const k of Object.keys(M)) {
    if (k === 'TRAPS' || typeof M[k] === 'function') continue;
    walk2(M[k], k);
  }
  eq(noCaveat.length, 0, `49 凡 aInferredFlag 必配 caveat（问题：${noCaveat.slice(0, 3).join('；')}）`);
}

/* ── 50 OCR 残缺标注齐全 ── */
{
  const targets = [
    ['MOLECULE_MOTION_EXP', M.MOLECULE_MOTION_EXP],
    ['MOLECULE_ATOM.discussion', M.MOLECULE_ATOM.discussion],
    ['ATOM_STRUCTURE', M.ATOM_STRUCTURE],
    ['RELATIVE_ATOMIC_MASS', M.RELATIVE_ATOMIC_MASS],
    ['TOPIC1_EXERCISES[0]', M.TOPIC1_EXERCISES[0]],
    ['TOPIC1_EXERCISES[1]', M.TOPIC1_EXERCISES[1]],
    ['TOPIC1_EXERCISES[2]', M.TOPIC1_EXERCISES[2]],
    ['TOPIC2_EXERCISES[0]', M.TOPIC2_EXERCISES[0]],
    ['TOPIC2_EXERCISES[1]', M.TOPIC2_EXERCISES[1]],
    ['CRUST_ELEMENTS', M.CRUST_ELEMENTS],
    ['CELL_ELEMENTS', M.CELL_ELEMENTS],
    ['ELEMENT_TABLE', M.ELEMENT_TABLE],
    ['PERIODIC_TABLE', M.PERIODIC_TABLE],
    ['UNIT_SUMMARY', M.UNIT_SUMMARY],
    ['ELEMENT_CONCEPT.discussion', M.ELEMENT_CONCEPT.discussion],
    ['PERIODIC_TABLE_QUERY', M.PERIODIC_TABLE_QUERY],
  ];
  for (const [n, o] of targets) ok(typeof o.caveat === 'string' && o.caveat.length > 10, `50 ${n} 有 caveat`);
  const ocrList = [
    ['ATOM_STRUCTURE', M.ATOM_STRUCTURE],
    ['RELATIVE_ATOMIC_MASS', M.RELATIVE_ATOMIC_MASS],
    ['TOPIC1_EXERCISES[0]', M.TOPIC1_EXERCISES[0]],
    ['TOPIC1_EXERCISES[2]', M.TOPIC1_EXERCISES[2]],
    ['TOPIC2_EXERCISES[0]', M.TOPIC2_EXERCISES[0]],
    ['TOPIC2_EXERCISES[1]', M.TOPIC2_EXERCISES[1]],
    ['CRUST_ELEMENTS', M.CRUST_ELEMENTS],
    ['CELL_ELEMENTS', M.CELL_ELEMENTS],
    ['ELEMENT_TABLE', M.ELEMENT_TABLE],
    ['PERIODIC_TABLE', M.PERIODIC_TABLE],
    ['UNIT_SUMMARY', M.UNIT_SUMMARY],
  ];
  for (const [n, o] of ocrList) has(o.caveat, 'OCR', `50 ${n} caveat 提到 OCR`);
  const noFake = [
    ['ATOM_STRUCTURE', M.ATOM_STRUCTURE],
    ['CRUST_ELEMENTS', M.CRUST_ELEMENTS],
    ['CELL_ELEMENTS', M.CELL_ELEMENTS],
    ['ELEMENT_TABLE', M.ELEMENT_TABLE],
    ['PERIODIC_TABLE', M.PERIODIC_TABLE],
    ['UNIT_SUMMARY', M.UNIT_SUMMARY],
  ];
  for (const [n, o] of noFake) {
    ok(/不臆造|不代填|不代答/.test(o.caveat), `50 ${n} caveat 明确不臆造/不代填`);
  }
  // 关键残缺点必须写明
  has(M.ATOM_STRUCTURE.tableCaveat, '全部内容在文本中丢失', '50 原子构成表 内容丢失');
  has(M.TOPIC2_EXERCISES[0].caveat, '配图', '50 课题2 练习1 配图缺失');
  has(M.TOPIC2_EXERCISES[1].caveat, 'A、B 两个选项', '50 课题2 练习2 选项缺失');
  has(M.TOPIC1_EXERCISES[2].caveat, '配图', '50 课题1 练习3 配图缺失');
  has(M.ELEMENT_TABLE.caveat, '符号与数值的对应关系已丢失', '50 元素表 对应关系丢失');
}

/* ── 51 跨常量一致性 ── */
{
  // 分子定义：MOLECULE_ATOM 与 TOPIC1_KNOW 一致
  has(M.MOLECULE_ATOM.moleculeDef.def, '保持其化学性质的最小粒子', '51 分子定义 正文');
  has(M.TOPIC1_KNOW[1], '保持该物质化学性质的最小粒子', '51 分子定义 学完本课题');
  // 原子定义：MOLECULE_ATOM 与 TOPIC1_KNOW 一致
  has(M.MOLECULE_ATOM.atomDef.def, '化学变化中的最小粒子', '51 原子定义 正文');
  has(M.TOPIC1_KNOW[3], '化学变化中的最小粒子', '51 原子定义 学完本课题');
  // 核电荷数等式：ATOM_STRUCTURE 与 TOPIC2_KNOW 与 UNIT_SKELETON 一致
  eq(M.ATOM_STRUCTURE.equation, '核电荷数 = 质子数 = 核外电子数', '51 等式 结构层');
  has(M.TOPIC2_KNOW[0], '核电荷数 = 质子数 = 核外电子数', '51 等式 学完本课题');
  has(M.UNIT_SKELETON.core, '核电荷数 = 质子数 = 核外电子数', '51 等式 骨架');
  // 相对原子质量标准：RELATIVE_ATOMIC_MASS 与 TOPIC2_KNOW 一致
  has(M.RELATIVE_ATOMIC_MASS.standard, '1/12 为标准', '51 Ar 标准 正文');
  has(M.TOPIC2_KNOW[3], '1/12 作为标准', '51 Ar 标准 学完本课题');
  // 元素定义：ELEMENT_CONCEPT 与 TOPIC3_KNOW 一致
  has(M.ELEMENT_CONCEPT.def, '质子数（即核电荷数）相同的一类原子的总称', '51 元素定义 正文');
  has(M.TOPIC3_KNOW[0], '具有相同质子数的一类原子的总称', '51 元素定义 学完本课题');
  // 元素符号两层含义：ELEMENT_SYMBOL 与 symbolOf 一致
  has(M.ELEMENT_SYMBOL.meaning, '表示一种元素，还表示这种元素的一个原子', '51 符号含义 正文');
  has(M.symbolOf('氧元素').判据, '也表示氧元素的一个原子', '51 符号含义 函数');
  // 周期表结构：PERIODIC_TABLE 与 UNIT_SKELETON 一致
  has(M.PERIODIC_TABLE.structure, '7 个横行，18 个纵列', '51 周期表结构 正文');
  has(M.UNIT_SKELETON.core, '7 周期 18 纵列', '51 周期表结构 骨架');
  // 原子序数：PERIODIC_TABLE 与 layerOf 一致
  has(M.PERIODIC_TABLE.atomicNumberRule, '在数值上相同', '51 原子序数 正文');
  // 最外层电子：OUTER_ELECTRONS 与 ION 一致
  has(M.OUTER_ELECTRONS.metal, '易失去电子', '51 金属失电子 性质');
  has(M.ION.example, '钠原子的最外层有 1 个电子', '51 钠失电子 实例');
  // 离子：ION 与 atomPartOf 一致
  has(M.ION.def, '带电的原子', '51 离子定义 正文');
  has(M.atomPartOf('带电的原子叫做离子').电荷, '带电的原子', '51 离子定义 函数');
  // 地壳元素：CRUST_ELEMENTS 与 TRAPS 一致
  ok(M.TRAPS.some((t) => t.q.includes('地壳中含量最多的元素是氧元素')), '51 TRAPS 覆盖地壳氧');
  // 元素符号书写：ELEMENT_SYMBOL 与 symbolOf 一致
  has(M.ELEMENT_SYMBOL.writing, '第二个字母必须小写', '51 书写规则 正文');
  has(M.symbolOf('大写').判据, '第二个字母必须小写', '51 书写规则 函数');
}

/* ── 52 数值与单位一致性 ── */
{
  // 粒子质量
  has(M.PARTICLE_PROPS.list[0].evidence, '3×10⁻²⁶', '52 水分子质量 3×10⁻²⁶');
  has(M.PARTICLE_PROPS.list[0].evidence, '1.67×10²¹', '52 一滴水 1.67×10²¹');
  has(M.PARTICLE_PROPS.list[0].analogy, '3 万多年', '52 3 万多年');
  // 实验用量
  has(M.MOLECULE_MOTION_EXP.steps[0], '20 mL', '52 蒸馏水 20 mL');
  has(M.MOLECULE_MOTION_EXP.steps[0], '5~6 滴', '52 酚酞 5~6 滴');
  has(M.MOLECULE_MOTION_EXP.steps[2], '5 mL', '52 浓氨水 5 mL');
  // 原子质量
  has(M.RELATIVE_ATOMIC_MASS.why, '1.67×10⁻²⁷', '52 氢原子 1.67×10⁻²⁷');
  has(M.RELATIVE_ATOMIC_MASS.why, '2.657×10⁻²⁶', '52 氧原子 2.657×10⁻²⁶');
  has(M.RELATIVE_ATOMIC_MASS.standardNote, '1.66×10⁻²⁷', '52 碳-12 的 1/12 1.66×10⁻²⁷');
  has(M.RELATIVE_ATOMIC_MASS.particleMass.electron, '1 836', '52 电子 1/1836');
  // 电子层上限
  has(M.ELECTRON_SHELL.outerRule, '不超过 8 个', '52 最外层 8');
  has(M.ELECTRON_SHELL.outerRule, '不超过 2 个', '52 单层 2');
  has(M.ELECTRON_SHELL.maxShells, '七层', '52 最多七层');
  // 张青莲九种元素
  num(M.ZHANG_QINGLIAN.count, 9, '52 张青莲 9 种');
  // 地壳氧 50%
  has(M.CRUST_ELEMENTS.mostFraction, '50%', '52 地壳氧 50%');
  // 周期表
  has(M.PERIODIC_TABLE.structure, '7 个横行', '52 7 横行');
  has(M.PERIODIC_TABLE.structure, '18 个纵列', '52 18 纵列');
  // 相对原子质量
  has(M.RELATIVE_ATOMIC_MASS.values, '约为 1', '52 氢 Ar 1');
  has(M.RELATIVE_ATOMIC_MASS.values, '约为 16', '52 氧 Ar 16');
  num(M.ELEMENT_TABLE.pairs[0].ar, 35.5, '52 Cl 35.5');
  num(M.ELEMENT_TABLE.pairs[1].ar, 63.5, '52 Cu 63.5');
  // 电子层数据自洽（已在 20 板块覆盖），此处再验极值
  const d = M.ELECTRON_SHELL.shellData;
  eq(Math.max(...d.map((x) => x.shells.length)), 3, '52 1-18 号最多三层');
  eq(Math.min(...d.map((x) => x.shells.length)), 1, '52 1-18 号最少一层');
  eq(d.filter((x) => x.shells.length === 1).length, 2, '52 只有 2 个元素是单层（H、He）');
}

/* ── 53 四层结构完整性 ── */
{
  const L = M.UNIT_SKELETON.layers;
  eq(L.length, 4, '53 四层');
  const names = L.map((x) => x.name);
  eq(new Set(names).size, 4, '53 层名互不重复');
  for (const l of L) {
    ok(typeof l.name === 'string' && l.name.length >= 3, `53 ${l.name} 有名字`);
    str(l.topic, `53 ${l.name} 有对应课题`);
    str(l.question, `53 ${l.name} 有核心问题`);
    str(l.content, `53 ${l.name} 有内容`);
  }
  ok(L[0].topic.includes('课题1'), '53 层1 对应课题1');
  ok(L[1].topic.includes('课题2'), '53 层2 对应课题2');
  ok(L[2].topic.includes('课题3'), '53 层3 对应课题3');
  ok(L[3].topic.includes('课题3'), '53 层4 对应课题3');
  // 层与函数判据一致
  eq(M.layerOf('分子总是在不断运动').层, L[0].name, '53 layerOf 粒子层与骨架层1 一致');
  eq(M.layerOf('原子核一般由质子和中子构成').层, L[1].name, '53 layerOf 结构层与骨架层2 一致');
  eq(M.layerOf('元素是质子数相同的一类原子的总称').层, L[2].name, '53 layerOf 元素层与骨架层3 一致');
  eq(M.layerOf('元素周期表共有 7 个横行 18 个纵列').层, L[3].name, '53 layerOf 符号层与骨架层4 一致');
}

/* ── 54 接口约定 ── */
{
  const fns = ['particleOf', 'atomPartOf', 'ionOf', 'elementOf', 'symbolOf', 'layerOf'];
  const fields = {
    particleOf: ['粒子性质', '证据', '说明什么', '边界'],
    atomPartOf: ['粒子', '电荷', '位置', '判据'],
    ionOf: ['类型', '形成', '电荷', '判据'],
    elementOf: ['元素', '质子数', '符号', '判据'],
    symbolOf: ['符号', '名称', '类别', '判据'],
    layerOf: ['层', '核心问题', '判据', '边界'],
  };
  for (const n of fns) {
    const f = M[n];
    eq(f(''), null, `54 ${n}('') → null`);
    eq(f(null), null, `54 ${n}(null) → null`);
    eq(f(undefined), null, `54 ${n}(undefined) → null`);
    eq(f('    '), null, `54 ${n}(空白) → null`);
    const r = f('这是一个与本章任何内容都无关的描述');
    obj(r, `54 ${n} 未匹配返回对象`);
    eq(Object.keys(r).length, 5, `54 ${n} 未匹配 5 键`);
    for (const k of fields[n]) {
      ok(k in r, `54 ${n} 含业务字段 ${k}`);
      eq(r[k], null, `54 ${n}.${k} 未匹配为 null`);
    }
    str(r.说明, `54 ${n} 未匹配带 说明`);
    ok(!fields[n].includes('说明'), `54 ${n} 业务字段不得占用保留键 说明`);
  }
  eq(M.trapOf(''), null, '54 trapOf 空输入 → null（例外：不返回对象）');
  eq(M.trapOf('完全无关的题干内容'), null, '54 trapOf 未匹配 → null（例外）');
}

/* ── 结果 ── */
console.log('');
if (fails.length === 0) {
  console.log(`通过 ${pass}，失败 0`);
} else {
  console.log(`通过 ${pass}，失败 ${fails.length}`);
  for (const f of fails) console.log('  ✗ ' + f);
  process.exitCode = 1;
}
