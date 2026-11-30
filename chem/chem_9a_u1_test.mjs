/* 九上第一单元「走进化学世界」—— 测试层
   54 板块。断言一律贴合数据实际文本，不凭记忆写。
   原则：跨常量一致性用 has，精确值用 eq；短字段用 typeof 判断，空数组合法。
*/
import * as M from './chem_9a_u1.mjs';

let pass = 0;
const fails = [];
const ok = (c, label) => { if (c) pass++; else fails.push(label); };
const eq = (a, b, label) => ok(a === b, `${label}（期望 ${JSON.stringify(b)}，实际 ${JSON.stringify(a)}）`);
const has = (x, sub, label) => ok(String(x == null ? '' : x).includes(sub), `${label}（缺「${sub}」）`);
const arr = (x, label) => ok(Array.isArray(x) && x.length > 0, `${label}（非非空数组）`);
const str = (x, label) => ok(typeof x === 'string' && x.length > 4, `${label}（非有效字符串）`);
const obj = (x, label) => ok(x !== null && typeof x === 'object' && !Array.isArray(x), `${label}（非对象）`);
const num = (x, v, label) => ok(Number(x) === v, `${label}（期望 ${v}，实际 ${x}）`);
const pick = (x) => (Array.isArray(x) ? x.join('') : String(x == null ? '' : x));

/* ── 01 导出完整性 ── */
{
  const names = Object.keys(M);
  eq(names.length, 37, '01 导出总数应为 37');
  const consts = names.filter((k) => k !== 'TRAPS' && typeof M[k] !== 'function');
  const fns = names.filter((k) => typeof M[k] === 'function');
  eq(consts.length, 29, '01 常量应为 29');
  eq(fns.length, 7, '01 函数应为 7（6 业务 + trapOf）');
  for (const n of ['changeOf', 'propertyOf', 'inquiryOf', 'operationOf', 'labSafetyOf', 'layerOf', 'trapOf']) {
    eq(typeof M[n], 'function', `01 ${n} 应为函数`);
  }
}

/* ── 02 单元扉页 ── */
{
  const u = M.UNIT_OPENING;
  eq(u.unit, '第一单元', '02 单元号');
  eq(u.title, '走进化学世界', '02 单元名');
  eq(u.topics.length, 3, '02 三个课题');
  eq(u.topics[0].name, '物质的变化和性质', '02 课题1 名');
  eq(u.topics[1].name, '化学是一门以实验为基础的科学', '02 课题2 名');
  eq(u.topics[2].name, '走进化学实验室', '02 课题3 名');
  num(u.topics[0].page, 6, '02 课题1 页码');
  num(u.topics[1].page, 11, '02 课题2 页码');
  num(u.topics[2].page, 17, '02 课题3 页码');
  eq(u.activity.name, '氧气的实验室制取与性质', '02 实验活动1 名');
  num(u.activity.page, 45, '02 实验活动1 页码');
}

/* ── 03 课题1 引言 ── */
{
  const t = M.TOPIC1_INTRO;
  eq(t.no, '课题1', '03 课题号');
  has(t.lead, '大到宇宙中的星体', '03 引言 星体');
  has(t.lead, '肉眼看不见的粒子', '03 引言 粒子');
  has(t.body, '不断变化的物质世界', '03 引言 变化的物质世界');
  has(t.question, '本质区别', '03 引言 设问');
  has(t.method, '颜色、状态、气味', '03 方法导引 观察项');
}

/* ── 04 实验 1-1 ── */
{
  const e = M.EXP_1_1;
  eq(e.no, '实验 1-1', '04 实验号');
  eq(e.steps.length, 4, '04 四个小实验');
  eq(e.steps[0].name, '水的沸腾', '04 (1) 水的沸腾');
  eq(e.steps[1].name, '胆矾的研碎', '04 (2) 胆矾研碎');
  has(e.steps[2].name, '氢氧化钠', '04 (3) 氢氧化钠');
  has(e.steps[3].name, '稀盐酸', '04 (4) 稀盐酸');
  eq(e.steps[0].newSubstance, false, '04 (1) 无新物质');
  eq(e.steps[1].newSubstance, false, '04 (2) 无新物质');
  eq(e.steps[2].newSubstance, true, '04 (3) 有新物质');
  eq(e.steps[3].newSubstance, true, '04 (4) 有新物质');
  eq(e.tableFields.length, 4, '04 记录表四列');
  has(e.tableFields.join(''), '变化前的物质', '04 表列 变化前');
  has(e.tableFields.join(''), '变化时发生的现象', '04 表列 现象');
  has(e.tableFields.join(''), '变化后的物质', '04 表列 变化后');
  has(e.tableFields.join(''), '有无新物质生成', '04 表列 新物质');
  has(e.caveat, 'OCR 残缺', '04 OCR caveat');
  eq(e.aInferredFlag, true, '04 aInferredFlag');
}

/* ── 05 物理变化 ── */
{
  const p = M.CHANGE_TYPES.physical;
  eq(p.name, '物理变化', '05 名称');
  eq(p.def, '没有生成其他物质的变化', '05 定义');
  eq(p.examples.length, 5, '05 五个例子');
  has(p.examples.join(''), '汽油挥发', '05 例 汽油挥发');
  has(p.examples.join(''), '铁水铸成锅', '05 例 铁水铸成锅');
  has(p.examples.join(''), '蜡烛受热熔化', '05 例 蜡烛熔化');
  has(p.note, '并没有生成其他物质', '05 说明句');
}

/* ── 06 化学变化 ── */
{
  const c = M.CHANGE_TYPES.chemical;
  eq(c.name, '化学变化', '06 名称');
  eq(c.alias, '化学反应', '06 别名');
  eq(c.def, '生成其他物质的变化', '06 定义');
  eq(c.examples.length, 4, '06 四个例子');
  has(c.examples.join(''), '木柴燃烧', '06 例 木柴燃烧');
  has(c.examples.join(''), '铁的生锈', '06 例 铁生锈');
  has(c.feature, '其他物质生成', '06 基本特征');
  has(c.feature, '颜色改变', '06 特征 颜色改变');
  has(c.feature, '放出气体', '06 特征 放出气体');
  has(c.feature, '生成沉淀', '06 特征 生成沉淀');
  has(c.energy, '能量的变化', '06 能量变化');
  has(c.energy, '吸热', '06 吸热');
  has(c.energy, '放热', '06 放热');
  has(c.energy, '发光', '06 发光');
}

/* ── 07 判据与现象的边界 ── */
{
  const j = M.CHANGE_TYPES.judge;
  eq(j.criterion, '有无新物质生成', '07 判据');
  has(j.phenomenonRole, '帮助', '07 现象只是帮助判断');
  has(j.phenomenonRole, '是否发生', '07 现象与判断的关系');
  has(j.caveat, '不是判据本身', '07 caveat 明说现象不是判据');
  has(j.caveat, '常表现为', '07 caveat 引原文「常表现为」');
}

/* ── 08 化学变化中的物理变化 ── */
{
  has(M.CHANGE_TYPES.relation, '会同时发生物理变化', '08 关系句');
  has(M.CHANGE_TYPES.relationExample, '石蜡受热熔化是物理变化', '08 例 石蜡熔化');
  has(M.CHANGE_TYPES.relationExample, '石蜡燃烧生成水和二氧化碳', '08 例 石蜡燃烧');
}

/* ── 09 化学性质 ── */
{
  const c = M.PROPERTY_TYPES.chemical;
  eq(c.name, '化学性质', '09 名称');
  eq(c.def, '物质在化学变化中表现出来的性质', '09 定义');
  eq(c.examples.length, 5, '09 五个例子');
  has(c.examples.join(''), '铁能在潮湿的空气中生锈', '09 例 铁生锈');
  has(c.examples.join(''), '铜能在潮湿的空气中生成铜绿', '09 例 铜生铜绿');
  has(c.examples.join(''), '碳能在空气中燃烧', '09 例 碳燃烧');
}

/* ── 10 物理性质 ── */
{
  const p = M.PROPERTY_TYPES.physical;
  eq(p.name, '物理性质', '10 名称');
  eq(p.def, '物质不需要发生化学变化就表现出来的性质', '10 定义');
  eq(p.items.length, 7, '10 七项内容');
  for (const it of ['颜色', '状态', '气味', '硬度', '熔点', '沸点', '密度']) {
    ok(p.items.includes(it), `10 项 ${it}`);
  }
  eq(p.examples.length, 3, '10 三个例子');
  has(p.examples.join(''), '无色、无味的气体', '10 例 氧气');
  has(p.examples.join(''), '蓝色的固体', '10 例 胆矾');
}

/* ── 11 性质的条件与压强 ── */
{
  const p = M.PROPERTY_TYPES;
  has(p.condition, '注明条件', '11 要注明条件');
  has(p.condition, '固态的冰会变成液态的水', '11 条件例 冰化水');
  has(p.pressure, '大气压强', '11 压强');
  has(p.pressure, '沸点就会降低', '11 压强小沸点降低');
  has(p.pressure, '101 kPa', '11 标准大气压强 101 kPa');
  has(p.pressureFootnote, '101.325 kPa', '11 脚注精确值');
  has(p.use, '用途都是由它们的性质决定的', '11 性质决定用途');
}

/* ── 12 物理性质表（OCR 残缺） ── */
{
  const t = M.PHYS_PROPS_TABLE;
  has(t.title, '101 kPa', '12 表题带压强条件');
  eq(t.columns.length, 3, '12 三列表头');
  has(t.columns.join(''), '颜色和状态', '12 列 颜色状态');
  has(t.columns.join(''), '熔点', '12 列 熔点');
  has(t.columns.join(''), '沸点', '12 列 沸点');
  eq(t.values.length, 6, '12 六个数值');
  eq(t.values[0], 1535, '12 值1');
  eq(t.values[2], 660.37, '12 值3');
  eq(t.values[4], -218.4, '12 值5');
  has(t.caveat, 'OCR 残缺', '12 OCR caveat');
  has(t.caveat, '不臆造', '12 不臆造对应');
  eq(t.aInferredFlag, true, '12 flag');
}

/* ── 13 实验 1-2 ── */
{
  const e = M.EXP_1_2;
  eq(e.no, '实验 1-2', '13 实验号');
  eq(e.steps.length, 2, '13 两步');
  has(e.steps[0], '氧气和一集气瓶二氧化碳', '13 步骤1 取样');
  has(e.steps[1], '小木条', '13 步骤2 木条');
  has(e.discuss, '物理性质', '13 讨论 物理性质');
  has(e.discuss, '化学性质', '13 讨论 化学性质');
  has(e.tip, '扇动', '13 提示 扇闻');
}

/* ── 14 课题1 学完本课题你应该知道 ── */
{
  eq(M.TOPIC1_KNOW.length, 3, '14 三条');
  has(M.TOPIC1_KNOW[0], '分子、原子层次', '14 条1 层次');
  has(M.TOPIC1_KNOW[1], '物理变化', '14 条2 物理变化');
  has(M.TOPIC1_KNOW[1], '化学反应', '14 条2 化学反应');
  has(M.TOPIC1_KNOW[2], '化学性质', '14 条3 化学性质');
  has(M.TOPIC1_KNOW[2], '物理性质', '14 条3 物理性质');
}

/* ── 15 课题1 练习 ── */
{
  const ex = M.TOPIC1_EXERCISES;
  eq(ex.length, 4, '15 四题');
  eq(ex[0].items.length, 10, '15 第1题十小题');
  has(ex[0].items[0].text, '铁生锈', '15 第1题(1)');
  has(ex[0].items[0].aInferred, '化学变化', '15 第1题(1) 判化学变化');
  has(ex[0].items[1].aInferred, '物理变化', '15 第1题(2) 判物理变化');
  has(ex[0].items[8].aInferred, '化学变化', '15 第1题(9) 酿酒判化学变化');
  eq(ex[0].aInferredFlag, true, '15 第1题 flag');
  has(ex[0].caveat, '教材未给参考答案', '15 第1题 caveat');
  has(ex[1].aInferred, '有没有生成其他物质', '15 第2题 判据');
  has(ex[2].caveat, '开放题', '15 第3题 caveat');
  has(ex[3].caveat, '开放题', '15 第4题 caveat');
}

/* ── 16 课题2 引言 ── */
{
  const t = M.TOPIC2_INTRO;
  eq(t.no, '课题2', '16 课题号');
  eq(t.name, '化学是一门以实验为基础的科学', '16 课题名');
  has(t.lead, '以实验为基础', '16 引言 以实验为基础');
  has(t.history, '炼丹术士', '16 历史 炼丹术士');
  has(t.history, '炼金术士', '16 历史 炼金术士');
  has(t.history, '哲人石', '16 历史 哲人石');
  has(t.history, '过滤、蒸馏', '16 历史 过滤蒸馏');
  has(t.lavoisier, '拉瓦锡', '16 拉瓦锡');
  has(t.lavoisier, '天平', '16 拉瓦锡 天平');
  has(t.route, '一条重要途径', '16 实验是重要途径');
  eq(t.figures.length, 3, '16 三张图');
}

/* ── 17 蜡烛探究三阶段 ── */
{
  const c = M.CANDLE_INQUIRY;
  has(c.material, '石蜡和棉线烛芯', '17 材料');
  has(c.principle, '除味觉以外的所有感官', '17 除味觉以外');
  eq(c.stages.length, 3, '17 三阶段');
  eq(c.stages[0].stage, '点燃前', '17 阶段1');
  eq(c.stages[1].stage, '燃着时', '17 阶段2');
  eq(c.stages[2].stage, '熄灭后', '17 阶段3');
  eq(c.stages[0].steps.length, 2, '17 点燃前两步');
  eq(c.stages[1].steps.length, 3, '17 燃着时三步');
  eq(c.stages[2].steps.length, 2, '17 熄灭后两步');
  has(c.stages[0].steps[1], '浮在水面上', '17 密度判断法');
  has(c.stages[1].steps[1], '火柴梗', '17 火柴梗测温度');
  has(c.stages[2].steps[1], '白烟', '17 白烟');
  eq(c.tableFields.length, 3, '17 表格三列');
  eq(c.figures.length, 4, '17 四张图');
}

/* ── 18 蜡烛探究答案 ── */
{
  const a = M.CANDLE_INQUIRY.answers;
  has(a.flameLayers, '外焰', '18 火焰三层 外焰');
  has(a.flameLayers, '内焰', '18 火焰三层 内焰');
  has(a.flameLayers, '焰心', '18 火焰三层 焰心');
  eq(a.hottest, '外焰', '18 温度最高 外焰');
  eq(a.coldest, '焰心', '18 温度最低 焰心');
  has(a.dryBeaker, '水雾', '18 干燥烧杯 水雾');
  has(a.dryBeaker, '水', '18 干燥烧杯 生成水');
  has(a.limewater, '变浑浊', '18 石灰水 变浑浊');
  has(a.limewater, '二氧化碳', '18 石灰水 二氧化碳');
  has(a.whiteSmoke, '石蜡', '18 白烟 石蜡');
  eq(a.aInferredFlag, true, '18 flag');
  has(a.caveat, '非本课题原文', '18 caveat');
  eq(M.CANDLE_INQUIRY.aInferredFlag, true, '18 父级 flag');
  has(M.CANDLE_INQUIRY.caveat, '教材本课题未直接写出', '18 父级 caveat');
}

/* ── 19 探究报告格式 ── */
{
  const r = M.INQUIRY_REPORT;
  has(r.title, '探究（或实验）报告', '19 报告标题');
  eq(r.fields.length, 7, '19 七个字段');
  for (const f of ['姓名', '目的', '用品', '步骤和方法', '结论', '问题和建议']) {
    has(r.fields.join(''), f, `19 字段 ${f}`);
  }
  has(r.rule, '也可以自己设计报告的格式', '19 可自设计格式');
}

/* ── 20 化学学习三关注 ── */
{
  const f = M.CHEM_LEARNING_FEATURES;
  eq(f.length, 3, '20 三个特点');
  eq(f[0].name, '关注物质的性质', '20 特点1');
  eq(f[1].name, '关注物质的变化', '20 特点2');
  has(f[2].name, '关注物质变化的过程', '20 特点3');
  has(f[2].detail, '而不是孤立地关注', '20 特点3 不孤立');
  has(f[0].detail, '物理性质', '20 特点1 物理性质');
  has(f[0].detail, '化学性质', '20 特点1 化学性质');
}

/* ── 21 呼出气体探究（已知信息） ── */
{
  const b = M.BREATH_INQUIRY;
  has(b.title, '吸入的空气与呼出的气体', '21 标题');
  eq(b.given.length, 4, '21 四条已知');
  has(b.given[0], '白色浑浊液', '21 已知1 浑浊');
  has(b.given[0], '二氧化碳越多', '21 已知1 越多越');
  has(b.given[1], '带有火星的木条复燃', '21 已知2 复燃');
  has(b.given[2], '燃着的木条熄灭', '21 已知3 熄灭');
  has(b.given[3], '氮气、氧气', '21 已知4 空气成分');
  has(b.watch, '氧气、二氧化碳、水蒸气', '21 观察三项');
}

/* ── 22 呼出气体探究（步骤） ── */
{
  const b = M.BREATH_INQUIRY;
  eq(b.steps.length, 5, '22 五步');
  has(b.steps[0].act, '两个空集气瓶', '22 步骤1 空气样品');
  has(b.steps[1].act, '倒立在水槽内', '22 步骤2 排水法');
  has(b.steps[1].act, '不要倒吸', '22 步骤2 不倒吸');
  has(b.steps[2].act, '燃着的小木条', '22 步骤3 木条');
  has(b.steps[3].act, '相同滴数', '22 步骤4 相同滴数');
  has(b.steps[4].act, '哈气', '22 步骤5 哈气');
  has(b.question, '初步结论', '22 设问');
  arr(b.footnotes, '22 脚注');
  has(b.footnotes[0], '毛玻璃', '22 脚注 毛玻璃');
}

/* ── 23 呼出气体探究（结论） ── */
{
  const a = M.BREATH_INQUIRY.answers;
  has(a.co2, '比空气高', '23 二氧化碳高');
  has(a.o2, '比空气低', '23 氧气低');
  has(a.h2o, '比空气高', '23 水蒸气高');
  eq(a.aInferredFlag, true, '23 flag');
  has(a.caveat, '未给参考答案', '23 caveat');
  eq(M.BREATH_INQUIRY.aInferredFlag, true, '23 父级 flag');
}

/* ── 24 课题2 学完本课题你应该知道 ── */
{
  eq(M.TOPIC2_KNOW.length, 2, '24 两条');
  has(M.TOPIC2_KNOW[0], '探究价值的问题', '24 条1');
  has(M.TOPIC2_KNOW[1], '如实记录', '24 条2 如实记录');
  has(M.TOPIC2_KNOW[1], '填写报告', '24 条2 填写报告');
}

/* ── 25 课题2 练习 ── */
{
  const ex = M.TOPIC2_EXERCISES;
  eq(ex.length, 3, '25 三题');
  has(ex[0].aInferred, '物理变化', '25 第1题 物理变化');
  has(ex[0].aInferred, '化学变化', '25 第1题 化学变化');
  eq(ex[0].aInferredFlag, true, '25 第1题 flag');
  eq(ex[1].tableHead.length, 4, '25 第2题 四列表格');
  has(ex[1].tableHead.join(''), '猜想', '25 表头 猜想');
  has(ex[1].tableHead.join(''), '实验证据', '25 表头 证据');
  has(ex[1].tableHead.join(''), '结论与解释', '25 表头 结论');
  has(ex[1].tableHead.join(''), '讨论', '25 表头 讨论');
  has(ex[1].aInferred, '提出问题', '25 第2题 环节链');
  has(ex[2].caveat, '操作题', '25 第3题 caveat');
}

/* ── 26 课题3 引言 ── */
{
  const t = M.TOPIC3_INTRO;
  eq(t.no, '课题3', '26 课题号');
  eq(t.name, '走进化学实验室', '26 课题名');
  has(t.lead, '科学探究的重要手段', '26 实验是手段');
  has(t.lead, '重要场所', '26 实验室是场所');
  has(t.rule, '首先应该仔细阅读实验室规则', '26 先读规则');
  has(t.rule, '重要保证', '26 规则是保证');
  has(t.task, '正确、快速、安全', '26 三个要求');
  eq(t.figures.length, 4, '26 四张图');
}

/* ── 27 药品取用规则 ── */
{
  const d = M.DRUG_RULES;
  has(d.title, '实验室化学药品取用规则', '27 标题');
  eq(d.rules.length, 3, '27 三条规则');
  has(d.rules[0], '不能用手接触药品', '27 规则1 不用手');
  has(d.rules[0], '不得尝任何药品的味道', '27 规则1 不尝');
  has(d.rules[1], '1~2 mL', '27 规则2 液体最少量');
  has(d.rules[1], '盖满试管底部', '27 规则2 固体最少量');
  has(d.rules[2], '不能放回原瓶', '27 规则3 不回瓶');
  has(d.rules[2], '指定的容器', '27 规则3 指定容器');
  has(d.why, '易燃、易爆、有腐蚀性或有毒', '27 原因');
}

/* ── 28 固体取用 ── */
{
  const s = M.SOLID_TAKING;
  has(s.container, '广口瓶', '28 广口瓶');
  has(s.tool, '药匙', '28 药匙');
  has(s.tool, '镊子', '28 镊子');
  has(s.tool, '擦拭干净', '28 擦拭');
  has(s.block.op, '先把容器横放', '28 块状 先横放');
  has(s.block.op, '慢慢地竖立', '28 块状 慢慢竖立');
  has(s.block.why, '打破容器', '28 块状 目的');
  has(s.powder.op, '试管倾斜', '28 粉末 倾斜');
  has(s.powder.op, '纸槽', '28 粉末 纸槽');
  has(s.powder.why, '沾在管口和管壁上', '28 粉末 目的');
  has(s.experiment, '碳酸钠粉末', '28 实验 碳酸钠');
}

/* ── 29 液体取用（倾倒） ── */
{
  const l = M.LIQUID_TAKING;
  has(l.container, '细口瓶', '29 细口瓶');
  has(l.container, '倾倒法', '29 倾倒法');
  has(l.pour.op, '紧挨着试管口', '29 瓶口紧挨');
  has(l.pour.op, '塞子要倒放', '29 塞子倒放');
  has(l.pour.op, '朝向手心', '29 标签朝手心');
  eq(l.pour.discuss.length, 4, '29 四个讨论题');
  eq(l.pour.aInferred.length, 4, '29 四条推定答案');
  eq(l.pour.aInferredFlag, true, '29 flag');
  has(l.pour.caveat, '未给参考答案', '29 caveat');
}

/* ── 30 液体取用（量取） ── */
{
  const m = M.LIQUID_TAKING.measure;
  has(m.op, '量筒必须放平', '30 量筒放平');
  has(m.op, '凹液面的最低处', '30 凹液面最低处');
  has(m.discuss, '仰视或俯视', '30 讨论 仰视俯视');
  has(m.aInferred, '仰视读数偏小', '30 仰视偏小');
  has(m.aInferred, '俯视读数偏大', '30 俯视偏大');
  eq(m.aInferredFlag, true, '30 flag');
}

/* ── 31 液体取用（滴管） ── */
{
  const d = M.LIQUID_TAKING.dropper;
  has(d.op, '橡胶胶帽在上', '31 胶帽在上');
  has(d.op, '不要平放或倒置', '31 不平放倒置');
  has(d.op, '立即用清水冲洗干净', '31 冲洗');
  has(d.op, '滴瓶上的滴管不要用水冲洗', '31 滴瓶不冲');
  has(d.op, '严禁用未经清洗的滴管', '31 严禁混用');
  has(M.LIQUID_TAKING.experiment, '酚酞溶液', '31 实验 酚酞');
}

/* ── 32 酒精灯 ── */
{
  const a = M.ALCOHOL_LAMP;
  has(a.title, '酒精灯的使用方法', '32 标题');
  eq(a.rules.length, 4, '32 四条规则');
  has(a.rules[0].text, '绝对禁止向燃着的酒精灯里添加酒精', '32 规则1');
  has(a.rules[1].text, '绝对禁止用酒精灯引燃另一只酒精灯', '32 规则2');
  has(a.rules[2].text, '灯帽盖灭', '32 规则3 灯帽盖灭');
  has(a.rules[2].text, '不可用嘴去吹', '32 规则3 不吹');
  has(a.rules[3].text, '湿抹布扑盖', '32 规则4 湿抹布');
  has(a.question, '最先炭化', '32 设问 炭化');
  eq(a.answer.firstCharred, '外焰', '32 答案 最先炭化外焰');
  eq(a.answer.hottest, '外焰', '32 答案 最热外焰');
  eq(a.answer.useForHeating, '外焰', '32 答案 加热用外焰');
  eq(a.answer.aInferredFlag, true, '32 flag');
}

/* ── 33 加热 ── */
{
  const h = M.HEATING;
  has(h.lead, '最常见的反应条件', '33 加热是常见条件');
  eq(h.rules.length, 5, '33 五条');
  has(h.rules[0], '试管外壁应该干燥', '33 规则1 干燥');
  has(h.rules[0], '1/3', '33 规则1 不超 1/3');
  has(h.rules[1], '由试管底部套上、取下', '33 规则2 试管夹');
  has(h.rules[2], '均匀受热', '33 规则3 均匀受热');
  has(h.rules[2], '外焰固定加热', '33 规则3 外焰');
  has(h.rules[3], '不要对着自己或他人', '33 规则4 试管口');
  has(h.rules[4], '不能立即接触冷水', '33 规则5 不碰冷水');
  has(h.experiment, '1/4~1/3', '33 实验 夹持位置');
}

/* ── 34 连接装置 ── */
{
  const t = M.TUBE_CONNECT;
  eq(t.steps.length, 4, '34 四步');
  has(t.steps[0].name, '玻璃管插入带孔橡胶塞', '34 步骤1');
  has(t.steps[0].op, '用水润湿', '34 步骤1 润湿');
  has(t.steps[0].why, '刺伤手掌', '34 步骤1 目的');
  has(t.steps[1].name, '连接玻璃管和胶皮管', '34 步骤2');
  has(t.steps[2].name, '塞橡胶塞', '34 步骤3');
  has(t.steps[2].why, '压破容器', '34 步骤3 目的');
  has(t.steps[3].name, '检查装置的气密性', '34 步骤4');
  has(t.steps[3].op, '紧握试管', '34 步骤4 紧握');
  has(t.steps[3].op, '气泡冒出', '34 步骤4 气泡');
  has(t.steps[3].op, '说明装置不漏气', '34 步骤4 不漏气');
  eq(t.steps[3].aInferredFlag, true, '34 步骤4 flag');
  eq(t.figures.length, 4, '34 四张图');
}

/* ── 35 洗涤 ── */
{
  const w = M.WASHING;
  has(w.why, '会影响实验效果', '35 为什么洗');
  has(w.method, '半试管水', '35 半试管水');
  has(w.method, '试管刷', '35 试管刷');
  has(w.method, '用力不能过猛', '35 不用力过猛');
  has(w.standard, '既不聚成水滴', '35 标准 不聚成水滴');
  has(w.standard, '也不成股流下', '35 标准 不成股流下');
  has(w.store, '指定的地方', '35 存放');
  has(w.experiment, '整理实验桌', '35 实验 整理');
}

/* ── 36 安全提示 ── */
{
  const s = M.SAFETY_NOTES;
  has(s.eye, '立即用水冲洗', '36 眼睛 冲洗');
  has(s.eye, '切不可用手揉眼睛', '36 眼睛 不揉');
  has(s.eye, '防护眼镜', '36 防护眼镜');
  has(s.fire, '湿抹布扑盖', '36 着火 湿抹布');
  has(s.smell, '扇动', '36 闻气 扇动');
}

/* ── 37 课题3 学完本课题你应该知道 ── */
{
  eq(M.TOPIC3_KNOW.length, 2, '37 两条');
  has(M.TOPIC3_KNOW[0], '遵守实验室规则', '37 条1');
  has(M.TOPIC3_KNOW[0], '注意安全', '37 条1 安全');
  has(M.TOPIC3_KNOW[1], '正确的操作是实验成功的重要保证', '37 条2');
}

/* ── 38 课题3 练习 ── */
{
  const ex = M.TOPIC3_EXERCISES;
  eq(ex.length, 3, '38 三题');
  eq(ex[0].a, '报疑', '38 第1题 报疑');
  has(ex[0].caveat, 'OCR 残缺', '38 第1题 caveat');
  eq(ex[1].a, '报疑', '38 第2题 报疑');
  eq(ex[1].options.length, 4, '38 第2题 四选项');
  has(ex[1].caveat, '无法判定', '38 第2题 caveat');
  has(ex[2].caveat, '操作题', '38 第3题 caveat');
}

/* ── 39 单元小结 ── */
{
  const u = M.UNIT_SUMMARY;
  eq(u.items.length, 5, '39 五条');
  has(u.items[0], '分子、原子层次', '39 条1');
  has(u.items[1], '没有生成其他物质的变化叫做物理变化', '39 条2 物理变化');
  has(u.items[1], '生成其他物质的变化叫做化学变化', '39 条2 化学变化');
  has(u.items[2], '物理性质', '39 条3 物理性质');
  has(u.items[2], '化学性质', '39 条3 化学性质');
  has(u.items[3], '科学探究是学习化学的重要途径', '39 条4');
  has(u.items[4], '基本保证', '39 条5');
  eq(u.blanks.length, 2, '39 两处填空说明');
  has(u.caveat, '填空形式', '39 caveat');
  eq(u.aInferredFlag, true, '39 flag');
}

/* ── 40 骨架 ── */
{
  const s = M.UNIT_SKELETON;
  eq(s.unit, '第一单元 走进化学世界', '40 单元名');
  has(s.core, '有没有生成新物质', '40 core 判据');
  eq(s.layers.length, 4, '40 四层');
  eq(s.layers[0].name, '变化层', '40 层1');
  eq(s.layers[1].name, '性质层', '40 层2');
  eq(s.layers[2].name, '方法层', '40 层3');
  eq(s.layers[3].name, '操作层', '40 层4');
  has(s.layers[0].question, '有没有生成新物质', '40 层1 问题');
  has(s.layers[1].question, '化学变化中表现出来', '40 层2 问题');
  has(s.layers[2].question, '凭什么说这个结论可靠', '40 层3 问题');
  has(s.layers[3].question, '怎么做才安全', '40 层4 问题');
  has(s.oneLine, '递进', '40 oneLine');
  has(s.thread, '凭什么', '40 thread');
  has(s.key, '背定义', '40 key 误解');
  has(s.key, '分辨力', '40 key 正解');
}

/* ── 41 changeOf 逐行为 ── */
{
  const f = M.changeOf;
  eq(f(''), null, '41 空串 → null');
  eq(f(null), null, '41 null → null');
  eq(f(undefined), null, '41 undefined → null');
  eq(f('   '), null, '41 空白 → null');
  const cases = [
    ['铁生锈', '化学变化'], ['纸张燃烧', '化学变化'], ['以粮食为原料酿酒', '化学变化'],
    ['石灰石遇到盐酸后生成二氧化碳和水', '化学变化'], ['木柴燃烧', '化学变化'],
    ['石蜡熔化', '物理变化'], ['酒精挥发', '物理变化'], ['水变成水蒸气', '物理变化'],
    ['潮湿的衣服被晒干了', '物理变化'], ['雪融化', '物理变化'], ['铁水铸成锅', '物理变化'],
    ['汽油挥发', '物理变化'], ['向窗玻璃上哈气出现水雾', '物理变化'],
  ];
  for (const [q, exp] of cases) eq(f(q).类型, exp, `41 changeOf(${q})`);
  has(f('铁生锈').判据, '有没有生成其他物质', '41 化学 判据');
  has(f('铁生锈').边界, '常表现为', '41 化学 边界');
  has(f('石蜡熔化').判据, '有没有生成其他物质', '41 物理 判据');
  eq(Object.keys(f('铁生锈')).length, 4, '41 匹配时 4 个业务字段');
  ok(!('说明' in f('铁生锈')), '41 匹配时不含 说明');
  has(f('这是完全无关的一句话').说明, '未匹配', '41 未匹配带 说明');
}

/* ── 42 propertyOf 逐行为 ── */
{
  const f = M.propertyOf;
  eq(f(''), null, '42 空串 → null');
  const cases = [
    ['铁能在潮湿的空气中生锈', '化学性质'], ['碳能在空气中燃烧', '化学性质'],
    ['铜能在潮湿的空气中生成铜绿', '化学性质'], ['硫酸铜溶液可与氢氧化钠溶液反应', '化学性质'],
    ['澄清石灰水能使二氧化碳变浑浊', '化学性质'],
    ['氧气是一种无色、无味的气体', '物理性质'], ['胆矾是一种蓝色的固体', '物理性质'],
    ['石蜡质软', '物理性质'], ['水的沸点是 100 ℃', '物理性质'], ['酒精易挥发', '物理性质'],
  ];
  for (const [q, exp] of cases) eq(f(q).类型, exp, `42 propertyOf(${q})`);
  has(f('铁能在潮湿的空气中生锈').定义, '化学变化中表现出来', '42 化学 定义');
  has(f('石蜡质软').定义, '不需要发生化学变化', '42 物理 定义');
  has(f('石蜡质软').边界, '注明条件', '42 物理 边界');
  eq(Object.keys(f('石蜡质软')).length, 4, '42 匹配时 4 键');
  has(f('这是完全无关的一句话').说明, '未匹配', '42 未匹配 说明');
}

/* ── 43 inquiryOf 逐行为 ── */
{
  const f = M.inquiryOf;
  eq(f(''), null, '43 空串 → null');
  const cases = [
    ['人体吸入的空气与呼出的气体有什么不同', '提出问题'],
    ['猜想呼出气体中二氧化碳更多', '猜想与假设'],
    ['取两个空集气瓶用玻璃片盖好', '设计并实施实验'],
    ['观察并记录现象', '收集证据'],
    ['对比两块玻璃片上的现象', '比较与分析'],
    ['得出初步结论', '得出结论'],
    ['与同学交流实验的体会', '讨论与反思'],
    ['按格式写出探究报告', '写探究报告'],
  ];
  for (const [q, exp] of cases) eq(f(q).环节, exp, `43 inquiryOf(${q})`);
  has(f('观察并记录现象').判据, '系统', '43 收集证据 判据');
  has(f('对比两块玻璃片上的现象').判据, '两组对照', '43 比较 判据');
  eq(Object.keys(f('观察并记录现象')).length, 4, '43 匹配时 4 键');
}

/* ── 44 operationOf 逐行为 ── */
{
  const f = M.operationOf;
  eq(f(''), null, '44 空串 → null');
  const cases = [
    ['用药匙取少量碳酸钠粉末', '固体药品的取用'],
    ['把细口瓶的塞子倒放在桌子上', '液体药品的取用'],
    ['用量筒量取 2 mL 稀盐酸', '液体药品的取用'],
    ['用灯帽盖灭酒精灯', '酒精灯的使用'],
    ['试管里的液体不应超过试管容积的 1/3', '给物质加热'],
    ['把玻璃管口用水润湿', '连接仪器装置'],
    ['检查装置的气密性', '连接仪器装置'],
    ['用试管刷刷洗试管', '洗涤玻璃仪器'],
  ];
  for (const [q, exp] of cases) eq(f(q).类别, exp, `44 operationOf(${q})`);
  has(f('用药匙取少量碳酸钠粉末').目的, '防止打破容器', '44 固体 目的');
  has(f('用灯帽盖灭酒精灯').目的, '防失火', '44 酒精灯 目的');
  has(f('试管里的液体不应超过试管容积的 1/3').目的, '防炸裂', '44 加热 目的');
  has(f('检查装置的气密性').要点, '气泡', '44 气密性 要点');
  has(f('用试管刷刷洗试管').边界, '既不聚成水滴', '44 洗涤 边界');
  eq(Object.keys(f('用灯帽盖灭酒精灯')).length, 4, '44 匹配时 4 键');
}

/* ── 45 labSafetyOf 逐行为 ── */
{
  const f = M.labSafetyOf;
  eq(f(''), null, '45 空串 → null');
  const cases = [
    ['眼睛里溅进了药液要立即用水冲洗', '药液溅入眼睛'],
    ['洒出的酒精在桌上燃烧起来用湿抹布扑盖', '酒精洒出后着火'],
    ['用手轻轻地在瓶口扇动闻气体', '吸入或吞入有毒药品'],
    ['不能用手接触药品', '药品腐蚀或污染皮肤'],
    ['实验剩余药品不能放回原瓶', '剩余药品污染原试剂或造成危害'],
    ['如果没有说明用量按最少量取用', '取用过量造成浪费或危险'],
    ['试管口不要对着自己或他人', '加热时液体冲出伤人'],
  ];
  for (const [q, exp] of cases) eq(f(q).风险, exp, `45 labSafetyOf(${q})`);
  has(f('眼睛里溅进了药液要立即用水冲洗').原理, '角膜', '45 眼睛 原理');
  has(f('洒出的酒精在桌上燃烧起来用湿抹布扑盖').原理, '隔绝空气', '45 着火 原理');
  has(f('洒出的酒精在桌上燃烧起来用湿抹布扑盖').判据, '不能用水浇', '45 着火 判据');
  has(f('实验剩余药品不能放回原瓶').判据, '三条禁令', '45 剩余药品 判据');
  eq(Object.keys(f('不能用手接触药品')).length, 4, '45 匹配时 4 键');
}

/* ── 46 layerOf 逐行为 ── */
{
  const f = M.layerOf;
  eq(f(''), null, '46 空串 → null');
  const cases = [
    ['用药匙取固体药品', '操作层'], ['检查装置的气密性', '操作层'],
    ['探究蜡烛及其燃烧', '方法层'], ['观察并记录现象', '方法层'],
    ['胆矾是一种蓝色的固体', '性质层'], ['化学性质', '性质层'],
    ['石蜡熔化是物理变化', '变化层'], ['以粮食为原料酿酒', '变化层'],
  ];
  for (const [q, exp] of cases) eq(f(q).层, exp, `46 layerOf(${q})`);
  has(f('用药匙取固体药品').核心问题, '安全', '46 操作层 问题');
  has(f('探究蜡烛及其燃烧').核心问题, '可靠', '46 方法层 问题');
  has(f('化学性质').核心问题, '化学变化中表现出来', '46 性质层 问题');
  has(f('石蜡熔化是物理变化').核心问题, '新物质', '46 变化层 问题');
  eq(Object.keys(f('化学性质')).length, 4, '46 匹配时 4 键');
}

/* ── 47 trapOf 逐行为 ── */
{
  const f = M.trapOf;
  eq(f(''), null, '47 空串 → null');
  eq(f(null), null, '47 null → null');
  eq(f(undefined), null, '47 undefined → null');
  eq(f('   '), null, '47 空白 → null');
  eq(f('完全无关的题干内容'), null, '47 未匹配 → null');
  eq(f('没有生成其他物质的变化叫做物理变化。').a, '对', '47 精确命中');
  eq(f('  没有生成其他物质的变化叫做物理变化  ').a, '对', '47 去空白命中');
  eq(f('汽油挥发属于化学变化。').a, '错', '47 错项命中');
  ok(f('没有生成其他物质的变化叫做物理变化。').ok === true, '47 ok 字段');
  ok(f('汽油挥发属于化学变化。').ok === false, '47 ok 字段 false');
}

/* ── 48 TRAPS 自检 ── */
{
  const T = M.TRAPS;
  const n = T.length;
  eq(n, 188, '48 条数 188');
  const yes = T.filter((t) => t.a === '对').length;
  const no = T.filter((t) => t.a === '错').length;
  eq(yes + no, n, '48 对错两类覆盖全部');
  eq(yes, 123, '48 对 123');
  eq(no, 65, '48 错 65');
  ok(yes > 60, '48 对 > 60');
  ok(no > 30, '48 错 > 30');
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
  ok(flagged >= 10, `49 Inferred 字段应 ≥ 10 处（实际 ${flagged}）`);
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
    ['EXP_1_1', M.EXP_1_1],
    ['PHYS_PROPS_TABLE', M.PHYS_PROPS_TABLE],
    ['UNIT_SUMMARY', M.UNIT_SUMMARY],
    ['TOPIC3_EXERCISES[0]', M.TOPIC3_EXERCISES[0]],
    ['TOPIC3_EXERCISES[1]', M.TOPIC3_EXERCISES[1]],
  ];
  for (const [n, o] of targets) {
    has(o.caveat, 'OCR', `50 ${n} caveat 提到 OCR`);
  }
  eq(M.TOPIC3_EXERCISES[0].a, '报疑', '50 仪器图题 报疑');
  eq(M.TOPIC3_EXERCISES[1].a, '报疑', '50 操作正误题 报疑');
  has(M.TOPIC3_EXERCISES[0].caveat, '不臆造', '50 仪器图题 不臆造');
  has(M.PHYS_PROPS_TABLE.caveat, '不臆造', '50 物理性质表 不臆造');
}

/* ── 51 跨常量一致性 ── */
{
  // 物理变化的例子在 CHANGE_TYPES 与 TOPIC1_EXERCISES 中应一致
  has(M.TOPIC1_EXERCISES[0].items[3].text, '酒精挥发', '51 练习第1题含酒精挥发');
  has(M.CHANGE_TYPES.physical.examples.join(''), '汽油挥发', '51 变化类型含汽油挥发');
  // 化学变化的特征句在 CHANGE_TYPES 与 TRAPS 中应一致
  has(M.CHANGE_TYPES.chemical.feature, '常表现为颜色改变', '51 特征句');
  ok(M.TRAPS.some((t) => t.q.includes('常表现为颜色改变')), '51 TRAPS 覆盖特征句');
  // 判据在 CHANGE_TYPES 与 UNIT_SKELETON 中一致
  has(M.UNIT_SKELETON.core, '有没有生成新物质', '51 骨架 core 与判据一致');
  has(M.CHANGE_TYPES.judge.criterion, '新物质', '51 判据 含新物质');
  // 101 kPa 在 PROPERTY_TYPES 与 PHYS_PROPS_TABLE 中一致
  has(M.PROPERTY_TYPES.pressure, '101 kPa', '51 性质 101 kPa');
  has(M.PHYS_PROPS_TABLE.title, '101 kPa', '51 表题 101 kPa');
  // 三关注在 CHEM_LEARNING_FEATURES 与 UNIT_SKELETON 中一致
  has(M.UNIT_SKELETON.layers[2].content, '关注性质', '51 骨架 方法层含关注性质');
  eq(M.CHEM_LEARNING_FEATURES.length, 3, '51 三关注');
  // 1/3 在 HEATING 与 TRAPS 中一致
  has(M.HEATING.rules[0], '1/3', '51 加热 1/3');
  ok(M.TRAPS.some((t) => t.q.includes('1/3')), '51 TRAPS 覆盖 1/3');
  // 酒精灯四条规则在 TRAPS 中都有覆盖
  ok(M.TRAPS.some((t) => t.q.includes('添加酒精')), '51 TRAPS 覆盖 添加酒精');
  ok(M.TRAPS.some((t) => t.q.includes('引燃另一只')), '51 TRAPS 覆盖 引燃另一只');
  ok(M.TRAPS.some((t) => t.q.includes('灯帽盖灭')), '51 TRAPS 覆盖 灯帽盖灭');
  ok(M.TRAPS.some((t) => t.q.includes('湿抹布')), '51 TRAPS 覆盖 湿抹布');
}

/* ── 52 数值与单位一致性 ── */
{
  num(M.UNIT_OPENING.topics[0].page, 6, '52 课题1 页 6');
  num(M.UNIT_OPENING.topics[1].page, 11, '52 课题2 页 11');
  num(M.UNIT_OPENING.topics[2].page, 17, '52 课题3 页 17');
  num(M.UNIT_OPENING.activity.page, 45, '52 实验活动1 页 45');
  ok(M.UNIT_OPENING.topics[1].page > M.UNIT_OPENING.topics[0].page, '52 课题页码递增 1');
  ok(M.UNIT_OPENING.topics[2].page > M.UNIT_OPENING.topics[1].page, '52 课题页码递增 2');
  ok(M.UNIT_OPENING.activity.page > M.UNIT_OPENING.topics[2].page, '52 实验活动在最后');
  // 物理性质表的数值
  ok(Math.abs(M.PHYS_PROPS_TABLE.values[0] - 1535) < 1e-9, '52 值 1535');
  ok(Math.abs(M.PHYS_PROPS_TABLE.values[2] - 660.37) < 1e-9, '52 值 660.37');
  ok(Math.abs(M.PHYS_PROPS_TABLE.values[4] + 218.4) < 1e-9, '52 值 -218.4');
  ok(Math.abs(M.PHYS_PROPS_TABLE.values[5] + 182.9) < 1e-9, '52 值 -182.9');
  ok(M.PHYS_PROPS_TABLE.values.filter((v) => v < 0).length === 2, '52 两个负值');
  ok(M.PHYS_PROPS_TABLE.values.filter((v) => v > 1000).length === 3, '52 三个大于 1000');
  // 1/3 与 1/4~1/3
  has(M.HEATING.rules[0], '1/3', '52 1/3');
  has(M.HEATING.experiment, '1/4~1/3', '52 1/4~1/3');
  // 1~2 mL
  has(M.DRUG_RULES.rules[1], '1~2 mL', '52 1~2 mL');
  // 101 kPa / 101.325 kPa
  has(M.PROPERTY_TYPES.pressure, '101 kPa', '52 101 kPa');
  has(M.PROPERTY_TYPES.pressureFootnote, '101.325 kPa', '52 101.325 kPa');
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
  ok(L[1].topic.includes('课题1'), '53 层2 对应课题1');
  ok(L[2].topic.includes('课题2'), '53 层3 对应课题2');
  ok(L[3].topic.includes('课题3'), '53 层4 对应课题3');
  // 层与函数判据一致
  eq(M.layerOf('用药匙取固体药品').层, L[3].name, '53 layerOf 操作层与骨架层4 一致');
  eq(M.layerOf('探究蜡烛及其燃烧').层, L[2].name, '53 layerOf 方法层与骨架层3 一致');
  eq(M.layerOf('化学性质').层, L[1].name, '53 layerOf 性质层与骨架层2 一致');
  eq(M.layerOf('石蜡熔化是物理变化').层, L[0].name, '53 layerOf 变化层与骨架层1 一致');
}

/* ── 54 接口约定 ── */
{
  const fns = ['changeOf', 'propertyOf', 'inquiryOf', 'operationOf', 'labSafetyOf', 'layerOf'];
  const fields = {
    changeOf: ['类型', '判据', '例证', '边界'],
    propertyOf: ['类型', '定义', '例证', '边界'],
    inquiryOf: ['环节', '动作', '产出', '判据'],
    operationOf: ['类别', '要点', '目的', '边界'],
    labSafetyOf: ['风险', '规则', '原理', '判据'],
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
