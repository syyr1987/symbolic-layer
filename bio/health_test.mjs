/**
 * health_test.mjs —— 八下第八单元第二、三章测试
 */
import {
  MEDICINE, FIRST_AID, HEALTH, LIFESTYLE, SKELETON, TRAPS,
  bleedingTypeOf, canBuyWithoutRx, healthDimOf, hazardOf, trapOf,
} from './health.mjs';

let pass = 0, fail = 0;
const ok = (c, m) => c ? (pass++, true) : (fail++, console.log('  ✗', m), false);
const eq = (a, b, m) => ok(a === b, `${m}（期望 ${JSON.stringify(b)}，实得 ${JSON.stringify(a)}）`);
const deep = (a, b, m) => eq(JSON.stringify(a), JSON.stringify(b), m);

console.log('── 一、安全用药 ──');

ok(/根据病人的病情、体质和药物的作用/.test(MEDICINE.def), '安全用药定义');
eq(MEDICINE.fiveAppropriate.length, 4, '定义里四个「适当」');
ok(/病情/.test(MEDICINE.fiveAppropriate.join()), '含「病情」');
ok(/体质/.test(MEDICINE.fiveAppropriate.join()), '含「体质」');

/* 处方药 / 非处方药 */
eq(MEDICINE.kinds.length, 2, '两类药');
eq(MEDICINE.kinds[0].name, '处方药', '第一类：处方药');
eq(MEDICINE.kinds[1].abbr, 'OTC', '非处方药 OTC');
eq(MEDICINE.kinds[1].abbrFrom, 'over the counter', 'OTC = over the counter');
ok(/自我诊断、自我治疗的小伤小病/.test(MEDICINE.kinds[1].scope), 'OTC 范围：自我诊断自我治疗');
eq(MEDICINE.kinds[1].classes.length, 2, 'OTC 分甲类乙类');
ok(/执业药师指导/.test(MEDICINE.kinds[1].classes[0].where), '甲类：须执业药师指导');
ok(/超市、宾馆、百货商店/.test(MEDICINE.kinds[1].classes[1].where), '乙类：可在超市等处销售');
eq(MEDICINE.kinds[1].classes[0].color, '红色标识', '甲类红色');
eq(MEDICINE.kinds[1].classes[1].color, '绿色标识', '乙类绿色');

/* 说明书 */
eq(MEDICINE.instruction.items.length, 8, '说明书八项');
ok(MEDICINE.instruction.items.includes('不良反应（副作用）'), '含不良反应');
ok(MEDICINE.instruction.items.includes('生产日期和有效期'), '含有效期');
ok(/无论是处方药还是非处方药/.test(MEDICINE.instruction.must), '处方药非处方药都要读说明书');

/* 不良反应 */
eq(MEDICINE.adverse.examples.length, 2, '两个不良反应例子');
ok(/青霉素/.test(MEDICINE.adverse.examples[0].drug), '例①青霉素');
ok(/过敏性休克/.test(MEDICINE.adverse.examples[0].reaction), '青霉素：过敏性休克');
ok(/阿司匹林/.test(MEDICINE.adverse.examples[1].drug), '例②阿司匹林');
ok(/胃肠溃疡、出血或穿孔/.test(MEDICINE.adverse.examples[1].reaction), '阿司匹林：胃肠溃疡出血穿孔');
ok(/不是「药有问题」/.test(MEDICINE.adverse.key), '不良反应不是药有问题');

/* 小药箱 */
ok(/少而精/.test(MEDICINE.kit.travel.principle), '旅行药箱：少而精');
deep(MEDICINE.kit.travel.criteria, ['用法简单', '携带方便', '疗效确切'], '三个标准');
ok(/一定要及时就医/.test(MEDICINE.kit.travel.limit), '小药箱有边界：要就医');

console.log('── 二、急救 ──');

ok(/先判断有无呼吸和意识/.test(FIRST_AID.order), '第一步是判断，不是动手');
eq(FIRST_AID.call.number, '120', '急救电话 120');

/* CPR 顺序改动 */
eq(FIRST_AID.cpr.orderChange.when, '2010 年', '顺序改动 2010 年');
eq(FIRST_AID.cpr.orderChange.from, 'A-B-C', '原来 A-B-C');
eq(FIRST_AID.cpr.orderChange.to, 'C-A-B', '改成 C-A-B');
ok(/胸外按压/.test(FIRST_AID.cpr.orderChange.detail), 'C = 胸外按压');
ok(/开放气道/.test(FIRST_AID.cpr.orderChange.detail), 'A = 开放气道');
ok(/人工呼吸/.test(FIRST_AID.cpr.orderChange.detail), 'B = 人工呼吸');

/* 前提：安全 */
ok(/关闭气源、电源/.test(FIRST_AID.cpr.precondition), '前提：关气源电源');
ok(/救人的人也会倒/.test(FIRST_AID.cpr.safetyFirst), '为什么先关电源');

/* 按压参数 */
eq(FIRST_AID.cpr.compression.points.位置, '胸骨下段约 1/3 处', '按压位置');
eq(FIRST_AID.cpr.compression.points.手法.成人, '用双手掌根', '成人双手掌根');
eq(FIRST_AID.cpr.compression.points.手法.儿童, '用单手掌根', '儿童单手掌根');
eq(FIRST_AID.cpr.compression.points.速度, '每分钟 100~120 次', '按压速度');
eq(FIRST_AID.cpr.compression.points.深度.成人, '5~6 厘米', '成人深度 5~6 厘米');
eq(FIRST_AID.cpr.compression.points.深度.儿童, '大约 5 厘米', '儿童深度约 5 厘米');
ok(/1\/4~1\/3/.test(FIRST_AID.cpr.compression.effect), '按压输出量 1/4~1/3');

/* 人工呼吸 */
eq(FIRST_AID.cpr.breathing.method, '口对口吹气法', '口对口吹气法');
eq(FIRST_AID.cpr.breathing.steps.length, 3, '人工呼吸三步');
ok(/胸廓随着吹气而起伏/.test(FIRST_AID.cpr.breathing.valid), '有效标志：胸廓起伏');
ok(/每次持续 1 秒以上/.test(FIRST_AID.cpr.breathing.steps[2]), '每次吹气 1 秒以上');

/* 节奏 */
eq(FIRST_AID.cpr.ratio, '30:2', '按压:吹气 = 30:2');
eq(FIRST_AID.cpr.successSigns.length, 3, '抢救有效三个标志');
ok(/颈动脉有搏动/.test(FIRST_AID.cpr.successSigns.join()), '标志：颈动脉搏动');
ok(/专门培训/.test(FIRST_AID.cpr.limit), '必须经过专门培训');

/* 出血 */
eq(FIRST_AID.bleeding.kinds.length, 2, '内出血 / 外出血');
eq(FIRST_AID.bleeding.kinds[0].name, '内出血', '内出血');
ok(/不易诊断/.test(FIRST_AID.bleeding.kinds[0].feature), '内出血不易诊断');

eq(FIRST_AID.bleeding.external.length, 3, '三种外出血');
deep(FIRST_AID.bleeding.external.map(b => b.name), ['毛细血管出血', '静脉出血', '动脉出血'], '三种出血名称');
eq(FIRST_AID.bleeding.external[0].color, '红色', '毛细血管：红色');
eq(FIRST_AID.bleeding.external[0].flow, '从伤口渗出', '毛细血管：渗出');
eq(FIRST_AID.bleeding.external[1].color, '暗红色', '静脉：暗红色');
eq(FIRST_AID.bleeding.external[1].flow, '缓慢而连续不断地从伤口流出', '静脉：连续流');
eq(FIRST_AID.bleeding.external[2].color, '鲜红色', '动脉：鲜红色');
ok(/喷出|一股一股/.test(FIRST_AID.bleeding.external[2].flow), '动脉：喷出或一股一股');

ok(/近心端/.test(FIRST_AID.bleeding.compressPoint), '止血扎近心端');
ok(/4~6 分钟/.test(FIRST_AID.bleeding.goldenTime), '黄金时间 4~6 分钟');
eq(FIRST_AID.bleeding.goldenTimeCaveat !== undefined, true, 'OCR 截断已标 caveat');

/* bleedingTypeOf */
eq(bleedingTypeOf('鲜红色', '从伤口喷出'), '动脉出血', '鲜红喷出 → 动脉');
eq(bleedingTypeOf('暗红色', '缓慢而连续不断地流出'), '静脉出血', '暗红连续 → 静脉');
eq(bleedingTypeOf('红色', '从伤口渗出'), '毛细血管出血', '红色渗出 → 毛细血管');
eq(bleedingTypeOf('随便', '随便'), null, '判不出来返回 null');

/* canBuyWithoutRx */
eq(canBuyWithoutRx('非处方药'), '能，按说明书服用', '非处方药能自己买');
eq(canBuyWithoutRx('处方药'), '不能，必须凭处方', '处方药要凭处方');
eq(canBuyWithoutRx('随便'), null, '判不出来返回 null');

console.log('── 三、健康定义 ──');

ok(/身体上、心理上和社会适应方面的良好状态/.test(HEALTH.who.def), 'WHO 健康定义三方面');
ok(/不仅仅是没有疾病或者不虚弱/.test(HEALTH.who.def), '不仅仅是没病');
eq(HEALTH.three.length, 3, '健康三方面');
deep(HEALTH.three.map(t => t.name), ['身体上', '心理上', '社会适应'], '三方面名称');

ok(/忽略了人的心理状态/.test(HEALTH.oldView.flaw), '旧观点错在忽略心理');
ok(/对社会的适应能力/.test(HEALTH.oldView.flaw), '旧观点错在忽略社会适应');

/* 情绪 */
ok(/心情愉快是儿童青少年心理健康的核心/.test(HEALTH.mindCore), '心理健康核心 = 心情愉快');
eq(HEALTH.emotion.length, 3, '情绪调节三法');
deep(HEALTH.emotion.map(e => e.name), ['转移注意力', '宣泄烦恼', '自我安慰'], '三法名称');
ok(/避免伤害别人/.test(HEALTH.emotion[1].limit), '宣泄有边界：不伤害别人');
ok(/找一个适当的理由来安慰自己/.test(HEALTH.emotion[2].how), '自我安慰 = 找适当理由');

/* 自评 */
eq(HEALTH.selfTest.items, 24, '自评 24 项');
eq(HEALTH.selfTest.grades.length, 4, '四档评价');
ok(/85~100/.test(HEALTH.selfTest.grades[0].range), '85~100 良好');
ok(/三方面都得看/.test(HEALTH.selfTest.design), '自评要覆盖三方面');
ok(/体重（千克）/.test(HEALTH.selfTest.bmi.formula), 'BMI 公式');
ok(/21\.9/.test(HEALTH.selfTest.bmi.standard['13 岁男生']), '13 岁男生超重线 21.9');
ok(/22\.6/.test(HEALTH.selfTest.bmi.standard['13 岁女生']), '13 岁女生超重线 22.6');
ok(/分性别、分年龄/.test(HEALTH.selfTest.bmi.note), 'BMI 分性别分年龄');

/* healthDimOf */
eq(healthDimOf('我至少有一两个好朋友'), '社会适应', '「有好朋友」→ 社会适应');
eq(healthDimOf('我大多数时候感到心情愉快'), '心理上', '「心情愉快」→ 心理上');
eq(healthDimOf('我的体重在正常范围内'), '身体上', '「体重正常」→ 身体上');
eq(healthDimOf('随便一句'), null, '判不出来返回 null');

console.log('── 四、生活方式 ──');

ok(/日常生活中所遵循的各种行为习惯/.test(LIFESTYLE.def), '生活方式定义');
ok(/饮食习惯、起居习惯、娱乐活动/.test(LIFESTYLE.def), '含饮食、起居、娱乐');

/* 死因结构变化 */
eq(LIFESTYLE.shift.then.when, '1957 年', '旧数据 1957');
eq(LIFESTYLE.shift.now.when, '2009 年', '新数据 2009');
ok(/恶性肿瘤/.test(LIFESTYLE.shift.now.top), '2009 头位：恶性肿瘤');
ok(/传染病/.test(LIFESTYLE.shift.then.top), '1957 有传染病');
ok(/主要疾病变了/.test(LIFESTYLE.shift.answer), '答案：主要疾病变了');
eq(LIFESTYLE.shift.caveat !== undefined, true, '表格数值 OCR 串行已标 caveat');

/* 生活方式病 */
deep(LIFESTYLE.disease.name, ['生活方式病', '现代文明病'], '两个别名');
ok(/恶性肿瘤、心脑血管疾病、糖尿病/.test(LIFESTYLE.disease.what), '三类代表病');
ok(/不靠病原体传播/.test(LIFESTYLE.disease.mechanism), '机制：不靠病原体，靠行为累积');

/* 四类危害 */
eq(LIFESTYLE.hazards.length, 4, '四类危害行为');
deep(LIFESTYLE.hazards.map(h => h.name), ['吸烟', '酗酒', '吸毒', '网瘾'], '四类名称');

const smoke = LIFESTYLE.hazards[0];
deep(smoke.substances, ['尼古丁', '焦油'], '烟草两种主要有害物');
ok(/4000 种/.test(smoke.data), '烟草化学物质超 4000 种');
ok(/250 种/.test(smoke.data), '至少 250 种有害');
ok(/50 多种/.test(smoke.data), '50 多种可致癌');

const alcohol = LIFESTYLE.hazards[1];
eq(alcohol.substance, '酒精（乙醇）', '酒精 = 乙醇');
ok(alcohol.harm.some(h => /心脑血管疾病和肝脏疾病/.test(h)), '酗酒伤肝和心脑血管');
ok(alcohol.harm.some(h => /骨质疏松/.test(h)), '酗酒伤骨骼');
ok(/不只影响神经系统/.test(alcohol.notOnlyNerve), '酗酒不只影响神经系统');

const drug = LIFESTYLE.hazards[2];
ok(drug.harm.some(h => /损害人的神经系统/.test(h)), '吸毒损害神经系统');
ok(drug.harm.some(h => /降低人体的免疫功能/.test(h)), '吸毒降低免疫功能');
ok(drug.harm.some(h => /呼吸麻痹/.test(h)), '吸毒致呼吸麻痹');

const net = LIFESTYLE.hazards[3];
ok(net.harm.some(h => /免疫力低下/.test(h)), '网瘾致免疫力低下');

/* 时点 */
ok(/儿童和青少年时期形成/.test(LIFESTYLE.timing), '不健康生活方式在青少年期形成');
eq(LIFESTYLE.timingCases.length, 3, '三个例子');
ok(/从儿童和青少年时期开始/.test(LIFESTYLE.timingConclusion), '健康生活方式要从青少年开始');
eq(LIFESTYLE.good.length, 4, '健康生活方式四项');
ok(/合理营养，平衡膳食/.test(LIFESTYLE.good.join()), '含合理营养');

/* 无烟日 */
eq(LIFESTYLE.noTobaccoDay.date, '每年的 5 月 31 日', '世界无烟日 5 月 31 日');

/* 水蚤实验 */
ok(/水蚤心率/.test(LIFESTYLE.experiment.question), '实验问题：水蚤心率');
eq(LIFESTYLE.experiment.difficulties.length, 3, '三个设计难点');
ok(/浓度梯度/.test(LIFESTYLE.experiment.logic), '为什么要多个浓度：看趋势');

/* hazardOf */
eq(hazardOf('尼古丁'), '吸烟', '尼古丁 → 吸烟');
eq(hazardOf('酒精中毒'), '酗酒', '酒精 → 酗酒');
eq(hazardOf('吸食冰毒'), '吸毒', '冰毒 → 吸毒');
eq(hazardOf('沉湎网络'), '网瘾', '网络 → 网瘾');
eq(hazardOf('随便'), null, '判不出来返回 null');

console.log('── 五、骨架 ──');

eq(SKELETON.escalation.length, 3, '三章三级递进');
ok(/外敌/.test(SKELETON.escalation[0].target), '第一章：外敌病原体');
ok(/意外/.test(SKELETON.escalation[1].target), '第二章：意外');
ok(/长期的行为习惯/.test(SKELETON.escalation[2].target), '第三章：长期行为习惯');
ok(/战场从「病原体」转到了「生活方式」/.test(SKELETON.line), '主线：战场从病原体转到生活方式');
ok(/慢慢攒出来的/.test(SKELETON.whyLast), '第三章为什么是终点');
ok(/健康 = 身体上、心理上和社会适应方面的良好状态/.test(SKELETON.definitionShift.to), '定义升级');
ok(/先判断再动手/.test(SKELETON.oneCriterion), '一条判据：先判断再动手');

console.log('── 六、易错点 ──');

ok(TRAPS.length >= 14, `易错题 ${TRAPS.length} 道（≥14）`);

eq(TRAPS.find(t => /新药、贵药、进口药/.test(t.q)).answer, false, '新药贵药不更好');
eq(TRAPS.find(t => /中药是纯天然的草药/.test(t.q)).answer, false, '中药也有副作用');
eq(TRAPS.find(t => /疑似药物不良反应/.test(t.q)).answer, 'D', '不良反应处理选 D');
eq(TRAPS.find(t => /接着服用上次没用完的药/.test(t.q)).answer, '不可以', '剩药不能接着吃');
eq(TRAPS.find(t => /心肺复苏的正确顺序/.test(t.q)).answer, 'B', 'CPR 顺序 C-A-B');
eq(TRAPS.find(t => /立即用手拉开触电者/.test(t.q)).answer, 'C', '触电先关电源');
eq(TRAPS.find(t => /止血带应扎在出血点的/.test(t.q)).answer, 'A', '止血带扎近心端');
eq(TRAPS.find(t => /静脉出血时，血液的颜色和流法是/.test(t.q)).answer, 'B', '静脉：暗红连续流');
eq(TRAPS.find(t => /健康就是指没有疾病或者不虚弱/.test(t.q)).answer, false, '健康不只是没病');
eq(TRAPS.find(t => /只会影响人的神经系统/.test(t.q)).answer, false, '酗酒不只伤神经');
eq(TRAPS.find(t => /照样活八九十岁/.test(t.q)).answer, false, '个体案例不能推翻统计');
ok(/幸存者偏差/.test(TRAPS.find(t => /照样活八九十岁/.test(t.q)).why), '反驳要点：幸存者偏差');
eq(TRAPS.find(t => /宣泄烦恼时可以不分场合/.test(t.q)).answer, false, '宣泄要有边界');
eq(TRAPS.find(t => /慢性病都是成年以后才得的/.test(t.q)).answer, false, '慢性病风险在青少年期埋下');

/* 判断题都要有解释 */
for (const t of TRAPS) {
  ok(t.why && t.why.length > 10, `「${t.q.slice(0, 14)}…」有解释`);
}

const r = trapOf('健康就是指没有疾病或者不虚弱');
ok(r !== null, 'trapOf 命中');
eq(r.answer, false, 'trapOf 返回答案');
eq(trapOf('随便问一句'), null, '不在表里返回 null');

console.log(`\n${fail === 0 ? '✅' : '❌'} ${pass} 通过 / ${fail} 失败`);
process.exit(fail === 0 ? 0 : 1);
