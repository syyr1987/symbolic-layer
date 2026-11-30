/* ============================================================
 * 人教版化学 九年级上册 第六单元 碳和碳的氧化物 —— 测试层
 * 覆盖：36 常量 + 6 业务函数 + trapOf + TRAPS + Inferred 自检
 * ============================================================ */
import * as M from './chem_9a_u6.mjs';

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

/* ── 01 导出清单：36 常量 ── */
const CONSTS = [
  'UNIT_OPENING', 'DIAMOND', 'GRAPHITE', 'AMORPHOUS_CARBON', 'EXP_6_1', 'C60', 'CARBON_NANO', 'DIAMOND_HISTORY',
  'CARBON_STABLE', 'CARBON_O2', 'EXP_6_2', 'REDUCTION', 'TOPIC1_KNOW', 'TOPIC1_EXERCISES',
  'CO2_PREP_PRINCIPLE', 'PREP_DEVICE', 'CO2_O2_COMPARE', 'GAS_PREP_ROUTE', 'CO2_TEST', 'TOPIC2_KNOW', 'TOPIC2_EXERCISES',
  'CO2_PROPS', 'EXP_6_3_4', 'EXP_6_5', 'LIME_WATER', 'DRY_ICE', 'CO2_HEALTH', 'GREENHOUSE', 'CO_PROPS', 'CO_TOXIC', 'CO_REDUCTION',
  'TOPIC3_KNOW', 'TOPIC3_EXERCISES', 'EXP_ACT_2', 'UNIT_SUMMARY', 'UNIT_SKELETON',
];
eq(CONSTS.length, 36, '常量清单长度');
for (const k of CONSTS) ok(k in M, `01 导出缺 ${k}`);
for (const k of CONSTS) ok(M[k] !== null && M[k] !== undefined, `01 ${k} 不为空`);

/* ── 02 导出清单：6 业务函数 + trapOf + TRAPS ── */
for (const f of ['carbonOf', 'oxideOf', 'prepOf', 'reactOf', 'envOf', 'layerOf', 'trapOf']) eq(typeof M[f], 'function', `02 函数 ${f}`);
ok(Array.isArray(M.TRAPS), '02 TRAPS 是数组');
ok(M.TRAPS.length >= 250, `02 TRAPS 条数 ≥250（实际 ${M.TRAPS.length}）`);

/* ── 03 UNIT_OPENING ── */
eq(M.UNIT_OPENING.unit, '第六单元', '03 unit');
eq(M.UNIT_OPENING.title, '碳和碳的氧化物', '03 title');
eq(M.UNIT_OPENING.topics.length, 3, '03 topics 长度');
eq(M.UNIT_OPENING.topics[0], '课题1 金刚石、石墨和C60', '03 topics[0]');
eq(M.UNIT_OPENING.topics[1], '课题2 二氧化碳制取的研究', '03 topics[1]');
eq(M.UNIT_OPENING.topics[2], '课题3 二氧化碳和一氧化碳', '03 topics[2]');
has(M.UNIT_OPENING.activity, '实验活动2', '03 activity');
has(M.UNIT_OPENING.caveat, 'OCR', '03 caveat 提到 OCR');

/* ── 04 UNIT_SKELETON 三层结构 ── */
const SK = M.UNIT_SKELETON;
eq(SK.unit, '第六单元', '04 unit');
eq(SK.core, '碳和碳的氧化物', '04 core');
eq(SK.layers.length, 3, '04 layers 长度 3');
eq(SK.layers[0].name, '单质层', '04 第1层名');
eq(SK.layers[1].name, '制法层', '04 第2层名');
eq(SK.layers[2].name, '性质层', '04 第3层名');
eq(SK.layers[0].topic, '课题1 金刚石、石墨和C60', '04 单质层 topic');
eq(SK.layers[1].topic, '课题2 二氧化碳制取的研究', '04 制法层 topic');
eq(SK.layers[2].topic, '课题3 二氧化碳和一氧化碳', '04 性质层 topic');
for (const l of SK.layers) {
  short(l.name, 2, '04 层名长度');
  str(l.question, `04 ${l.name} question`);
  str(l.criterion, `04 ${l.name} criterion`);
  str(l.boundary, `04 ${l.name} boundary`);
}
has(SK.layers[0].question, '金刚石最硬', '04 单质层核心问题含金刚石最硬');
has(SK.layers[1].question, '装置凭什么这么选', '04 制法层核心问题含装置凭什么这么选');
has(SK.layers[2].question, '差一个氧原子', '04 性质层核心问题含差一个氧原子');
has(SK.layers[0].criterion, '排列方式不同', '04 单质层判据含排列方式不同');
has(SK.layers[0].criterion, '化学性质相似', '04 单质层判据含化学性质相似');
has(SK.layers[1].criterion, '发生装置', '04 制法层判据含发生装置');
has(SK.layers[1].criterion, '验满', '04 制法层判据含验满');
has(SK.layers[2].criterion, '温室效应', '04 性质层判据含温室效应');
has(SK.layers[0].boundary, '不管怎么制气体', '04 单质层边界排除制法');
has(SK.layers[1].boundary, '不展开二氧化碳有哪些性质', '04 制法层边界排除性质');
has(SK.layers[2].boundary, '不教怎么制取', '04 性质层边界排除制法');

/* ── 05 UNIT_SKELETON 主线与断链点 ── */
has(SK.oneLine, '碳单质看原子怎么排', '05 oneLine 前半');
has(SK.oneLine, '碳的氧化物看分子差几个氧', '05 oneLine 中段');
has(SK.oneLine, '性质决定用途', '05 oneLine 结论');
has(SK.thread, '原子怎么排决定它是什么单质', '05 thread 单质层链');
has(SK.thread, '分子差几个氧决定它是什么氧化物', '05 thread 性质层链');
has(SK.thread, '性质又反过来决定实验室怎么制', '05 thread 制法层链');
has(SK.thread, '结构决定性质', '05 thread 结构决定性质');
has(SK.key, '化学性质相似', '05 key 断链点①');
has(SK.key, '物理性质差异极大', '05 key 断链点①补充');
has(SK.key, '装置选择看的是反应物状态和条件', '05 key 断链点②');
has(SK.key, 'CO₂ 无毒，CO 才有毒', '05 key 断链点③');
has(SK.caveat, '教材本身没有这套层级术语', '05 caveat 声明层级是建构');
eq(SK.aInferredFlag, true, '05 aInferredFlag');

/* ── 06 TOPIC1_KNOW ── */
eq(M.TOPIC1_KNOW.length, 4, '06 长度 4');
has(M.TOPIC1_KNOW[0], '同一种元素也可以组成不同的物质', '06 [0] 同种元素不同物质');
has(M.TOPIC1_KNOW[0], '金刚石、石墨和 C60', '06 [0] 三兄弟');
has(M.TOPIC1_KNOW[1], '木炭和活性炭具有吸附性', '06 [1] 吸附性');
has(M.TOPIC1_KNOW[2], '常温下，碳的化学性质很稳定', '06 [2] 常温稳定');
has(M.TOPIC1_KNOW[2], '高温下', '06 [2] 高温活泼');
has(M.TOPIC1_KNOW[3], '性质在很大程度上决定物质的用途', '06 [3] 性质决定用途');

/* ── 07 TOPIC2_KNOW ── */
eq(M.TOPIC2_KNOW.length, 3, '07 长度 3');
has(M.TOPIC2_KNOW[0], '大理石', '07 [0] 大理石');
has(M.TOPIC2_KNOW[0], '稀盐酸', '07 [0] 稀盐酸');
has(M.TOPIC2_KNOW[1], '检验二氧化碳的方法', '07 [1] 检验方法');
has(M.TOPIC2_KNOW[2], '一般思路和方法', '07 [2] 一般思路');
has(M.TOPIC2_KNOW[2], '选择适当的反应', '07 [2] 第一步');
has(M.TOPIC2_KNOW[2], '选择合适的实验装置', '07 [2] 第二步');
has(M.TOPIC2_KNOW[2], '验证所制得的气体', '07 [2] 第三步');

/* ── 08 TOPIC3_KNOW ── */
eq(M.TOPIC3_KNOW.length, 4, '08 长度 4');
has(M.TOPIC3_KNOW[0], '不燃烧，也不支持燃烧', '08 [0] 不助燃');
has(M.TOPIC3_KNOW[0], '能与水反应', '08 [0] 与水反应');
has(M.TOPIC3_KNOW[1], '澄清石灰水变浑浊', '08 [1] 石灰水');
has(M.TOPIC3_KNOW[2], '还原性和毒性', '08 [2] CO 还原性与毒性');
has(M.TOPIC3_KNOW[3], '温室气体', '08 [3] 温室气体');

/* ── 09 DIAMOND ── */
const D = M.DIAMOND;
eq(D.name, '金刚石', '09 name');
has(D.element, '碳元素组成的单质', '09 element');
has(D.appearance, '无色透明', '09 外观无色透明');
has(D.structure, '正四面体', '09 结构正四面体');
has(D.structure, '空间网状结构', '09 结构空间网状');
has(D.hardness, '最硬的物质', '09 硬度最硬');
eq(D.uses.length, 5, '09 uses 长度 5');
has(D.uses[0], '裁玻璃', '09 用途裁玻璃');
has(D.uses[1], '切割大理石', '09 用途切割大理石');
has(D.uses[2], '加工坚硬的金属', '09 用途加工金属');
has(D.uses[3], '钻凿坚硬的岩层', '09 用途钻凿岩层');
has(D.uses[4], '钻石', '09 用途钻石');
has(D.logic, '由用途反推性质', '09 logic 用途反推');
has(D.figure, '图6-1', '09 figure');
eq(D.aInferredFlag, true, '09 aInferredFlag');
has(D.caveat, '正四面体', '09 caveat 声明正四面体是推理');

/* ── 10 GRAPHITE ── */
const G = M.GRAPHITE;
eq(G.name, '石墨', '10 name');
has(G.element, '碳元素组成的单质', '10 element');
has(G.appearance, '灰黑色', '10 外观灰黑色');
has(G.appearance, '鳞片状', '10 外观鳞片状');
has(G.feel, '很软', '10 很软');
has(G.feel, '滑腻感', '10 滑腻感');
has(G.conductivity, '导电', '10 导电性');
has(G.structure, '层状排列', '10 结构层状');
has(G.structure, '容易滑动', '10 结构易滑动');
eq(G.uses.length, 2, '10 uses 长度 2');
has(G.uses[0], '铅笔芯', '10 用途铅笔芯');
has(G.uses[1], '干电池的电极', '10 用途电极');
has(G.uses[0], '黏土', '10 铅笔芯含黏土');
eq(G.aInferredFlag, true, '10 aInferredFlag');
has(G.caveat, '层状结构解释属推理补全', '10 caveat');

/* ── 11 AMORPHOUS_CARBON ── */
const AC = M.AMORPHOUS_CARBON;
has(AC.intro, '木炭、焦炭、活性炭和炭黑', '11 intro 四成员');
has(AC.intro, '与石墨类似', '11 intro 结构类似石墨');
eq(AC.members.length, 4, '11 members 长度 4');
eq(AC.members[0].name, '木炭', '11 [0] 木炭');
eq(AC.members[1].name, '活性炭', '11 [1] 活性炭');
eq(AC.members[2].name, '焦炭', '11 [2] 焦炭');
eq(AC.members[3].name, '炭黑', '11 [3] 炭黑');
has(AC.members[0].structure, '疏松多孔', '11 木炭疏松多孔');
has(AC.members[1].structure, '孔隙比木炭更发达', '11 活性炭孔隙更发达');
has(AC.members[1].key, '吸附作用比木炭还要强', '11 活性炭吸附更强');
has(AC.members[1].key, '防毒面具', '11 活性炭滤毒罐');
has(AC.members[1].key, '脱色制白糖', '11 活性炭制糖脱色');
has(AC.members[2].key, '还原', '11 焦炭还原性');
has(AC.members[3].key, '墨', '11 炭黑制墨');
has(AC.adsorption, '吸附是物理变化', '11 吸附是物理变化');
has(AC.adsorption, '没有生成新物质', '11 吸附无新物质');
has(AC.relation, '性质在很大程度上决定物质的用途', '11 性质决定用途');
has(AC.relation, '从用途也能推测性质', '11 用途反推性质');
has(AC.discussion, '讨论物质的性质与用途之间有什么关系', '11 讨论题');
eq(AC.aInferredFlag, true, '11 aInferredFlag');
has(AC.caveat, '吸附是物理变化', '11 caveat');

/* ── 12 EXP_6_1 ── */
const E61 = M.EXP_6_1;
eq(E61.no, '实验 6-1', '12 no');
eq(E61.title, '木炭的吸附性', '12 title');
has(E61.op, '红墨水', '12 操作红墨水');
has(E61.op, '木炭', '12 操作木炭');
has(E61.see, '红色逐渐变浅', '12 现象褪色');
has(E61.why, '疏松多孔', '12 原因疏松多孔');
has(E61.note, '烘烤', '12 烘烤说明');
has(E61.conclusion, '吸附能力', '12 结论');
eq(E61.aInferredFlag, true, '12 aInferredFlag');

/* ── 13 C60 ── */
const C6 = M.C60;
eq(C6.name, 'C60', '13 name');
has(C6.molecule, '60 个碳原子', '13 60个碳原子');
has(C6.shape, '形似足球', '13 形似足球');
has(C6.shape, '很稳定', '13 分子稳定');
eq(C6.applications.length, 4, '13 applications 长度 4');
eq(C6.applications[0], '超导', '13 应用超导');
eq(C6.applications[1], '催化', '13 应用催化');
eq(C6.applications[2], '材料', '13 应用材料');
eq(C6.applications[3], '医学及生物', '13 应用医学生物');
has(C6.china, '我国的科研机构', '13 我国研究');
has(C6.figure, '图6-4', '13 figure');
has(C6.properties, '独特结构决定', '13 结构决定性质');

/* ── 14 CARBON_NANO ── */
const CN = M.CARBON_NANO;
eq(CN.era, '20 世纪 90 年代初', '14 era');
eq(CN.nanoTube.name, '碳纳米管', '14 碳纳米管名');
has(CN.nanoTube.size, '几纳米到几十纳米', '14 直径范围');
has(CN.nanoTube.size, '10⁻⁹', '14 nm 换算');
eq(CN.nanoTube.features.length, 3, '14 特征 3 条');
eq(CN.nanoTube.features[0], '尺寸小', '14 特征尺寸小');
eq(CN.nanoTube.features[1], '机械强度高', '14 特征机械强度高');
eq(CN.nanoTube.features[2], '导电性好', '14 特征导电性好');
has(CN.graphene.name, '石墨烯', '14 石墨烯名');
has(CN.graphene.name, '单层石墨片', '14 单层石墨片');
num(CN.graphene.year, 2004, '14 石墨烯年份');
has(CN.graphene.thickness, '0.335', '14 厚度 0.335nm');
has(CN.graphene.honor, '2010 年诺贝尔物理学奖', '14 诺奖');
has(CN.theme, '形态还在不断被拓展', '14 theme');
eq(CN.figure.length, 2, '14 figure 2 个');
has(CN.caveat, '石墨烯', '14 caveat');

/* ── 15 DIAMOND_HISTORY ── */
const DH = M.DIAMOND_HISTORY;
has(DH.question, '不知道金刚石是由什么组成的', '15 起点问题');
has(DH.clue, '放大镜', '15 线索放大镜');
has(DH.hypothesis, '可能被烧掉了', '15 假设');
has(DH.experiment, '充满氧气的密闭容器', '15 实验');
has(DH.experiment, '二氧化碳', '15 实验生成物');
has(DH.key, '恰好等于燃烧前后金刚石所减少的质量', '15 关键称量');
has(DH.conclusion, '碳元素组成的单质', '15 结论');
eq(DH.synthetic.era, '20 世纪 30 年代', '15 合成年代');
eq(DH.synthetic.raw, '石墨', '15 合成原料石墨');
has(DH.synthetic.condition, '高温、高压和催化剂', '15 合成条件');
has(DH.synthetic.limit, '达不到天然金刚石的水平', '15 合成局限');
has(DH.film.era, '20 世纪 80 年代', '15 薄膜年代');
has(DH.film.driver, '硅的导热性不好', '15 薄膜动因');
has(DH.film.raw, '甲烷', '15 薄膜原料甲烷');
has(DH.film.condition, '较低的温度和压力', '15 薄膜条件');
has(DH.film.advantage, '降低了金刚石的生产成本', '15 薄膜优势');
eq(DH.film.uses.length, 3, '15 薄膜用途 3 条');
has(DH.logic, '先弄清组成', '15 logic 第一步');
has(DH.logic, '再设法合成', '15 logic 第二步');
has(DH.logic, '再降成本', '15 logic 第三步');
eq(DH.aInferredFlag, true, '15 aInferredFlag');
has(DH.figure, '图6-7', '15 figure');

/* ── 16 CARBON_STABLE ── */
const CS = M.CARBON_STABLE;
has(CS.question, '字画', '16 设问字画');
has(CS.answer, '常温下，碳的化学性质不活泼', '16 答案');
has(CS.detail, '日光照射', '16 细节日光');
has(CS.detail, '水分', '16 细节水分');
has(CS.turn, '温度升高', '16 转折温度升高');
has(CS.application, '碳素墨水', '16 应用碳素墨水');
has(CS.caveat, '练习题第 5 题', '16 caveat 出处');

/* ── 17 CARBON_O2 ── */
const CO = M.CARBON_O2;
has(CO.full.condition, '氧气充足', '17 充分燃烧条件');
has(CO.full.equation, 'C + O₂', '17 充分燃烧方程式');
has(CO.full.equation, 'CO₂', '17 充分燃烧产物');
has(CO.full.phenomenon, '白光', '17 现象白光');
has(CO.full.phenomenon, '澄清石灰水变浑浊', '17 现象石灰水');
has(CO.partial.condition, '氧气不足', '17 不充分条件');
has(CO.partial.equation, '2C + O₂', '17 不充分方程式');
has(CO.partial.equation, '2CO', '17 不充分产物');
has(CO.partial.energy, '比充分燃烧少', '17 放热更少');
has(CO.key, '反应物的量会影响生成物', '17 key 反应物量影响产物');
eq(CO.aInferredFlag, true, '17 aInferredFlag');

/* ── 18 EXP_6_2 ── */
const E62 = M.EXP_6_2;
eq(E62.no, '实验 6-2', '18 no');
eq(E62.title, '用木炭还原氧化铜', '18 title');
has(E62.op, '刚烘干', '18 操作刚烘干');
has(E62.op, '混合均匀', '18 操作混合均匀');
has(E62.op, '网罩', '18 操作网罩');
has(E62.op, '先撤出导气管', '18 操作先撤导管');
has(E62.op, '冷却后', '18 操作冷却');
eq(E62.see.length, 2, '18 现象 2 条');
has(E62.see[0], '黑色粉末逐渐变成红色', '18 现象变红');
has(E62.see[1], '澄清石灰水变浑浊', '18 现象石灰水');
has(E62.why, '2CuO + C', '18 方程式');
eq(E62.ops.length, 5, '18 操作要点 5 条');
has(E62.ops[0], '刚烘干', '18 ops[0] 烘干');
has(E62.ops[1], '增大接触面积', '18 ops[1] 接触面积');
has(E62.ops[2], '提高温度', '18 ops[2] 提高温度');
has(E62.ops[3], '倒吸', '18 ops[3] 防倒吸');
has(E62.ops[4], '重新氧化', '18 ops[4] 防再氧化');
has(E62.figure, '图6-9', '18 figure');
eq(E62.aInferredFlag, true, '18 aInferredFlag');

/* ── 19 REDUCTION ── */
const RD = M.REDUCTION;
has(RD.def, '含氧化合物里的氧被夺去', '19 定义');
has(RD.def, '还原反应', '19 定义落点');
has(RD.example, '氧化铜失去氧', '19 例子');
has(RD.agent, '木炭', '19 还原剂木炭');
has(RD.agent, '还原性', '19 还原性');
has(RD.note, '不是看「有没有氧气参加」', '19 note 判据');
has(RD.note, '得氧的那一边发生氧化反应', '19 note 氧化');
has(RD.metallurgy.why, '冶金工业', '19 冶金用途');
has(RD.metallurgy.example, '2Fe₂O₃ + 3C', '19 炼铁方程式');
has(RD.highTemp.desc, '二氧化碳转变成一氧化碳', '19 高温CO2转CO');
has(RD.highTemp.equation, 'CO₂ + C', '19 高温方程式');
has(RD.highTemp.use, '煤炉', '19 煤炉应用');
has(RD.highTemp.use, '蓝色火焰', '19 蓝色火焰');
eq(RD.aInferredFlag, true, '19 aInferredFlag');

/* ── 20 TOPIC1_EXERCISES 第1-3题 ── */
const T1E = M.TOPIC1_EXERCISES;
eq(T1E.length, 7, '20 题数 7');
eq(T1E[0].no, 1, '20 第1题号');
eq(T1E[0].type, '填空', '20 第1题类型');
eq(T1E[0].aInferred, '碳', '20 第1题答案');
has(T1E[0].q, '金刚石、石墨和 C60', '20 第1题题干');
eq(T1E[1].no, 2, '20 第2题号');
eq(T1E[1].items.length, 6, '20 第2题 6 小问');
has(T1E[1].items[0].aInferred, '裁玻璃', '20 第2题(1)硬度大写用途');
has(T1E[1].items[1].aInferred, '干电池的电极', '20 第2题(2)导电写电极');
has(T1E[1].items[2].aInferred, '防毒面具', '20 第2题(3)吸附写滤毒');
has(T1E[1].items[3].aInferred, '冶金工业', '20 第2题(4)还原写冶金');
has(T1E[1].items[4].aInferred, '碳素墨水', '20 第2题(5)常温稳定写碳素墨水');
has(T1E[1].items[5].aInferred, '燃料', '20 第2题(6)放热写燃料');
eq(T1E[1].aInferredFlag, true, '20 第2题 flag');
eq(T1E[2].no, 3, '20 第3题号');
eq(T1E[2].type, '选择', '20 第3题类型');
eq(T1E[2].items.length, 4, '20 第3题 4 选项');
eq(T1E[2].aInferred, 'D', '20 第3题答案 D');
has(T1E[2].items[3].aInferred, '排列方式不同', '20 第3题D项');

/* ── 21 TOPIC1_EXERCISES 第4-7题 ── */
eq(T1E[3].no, 4, '21 第4题号');
has(T1E[3].aInferred, '层与层之间容易滑动', '21 第4题层间滑动');
has(T1E[3].aInferred, '灰黑色', '21 第4题灰黑色');
has(T1E[4].aInferred, '常温下碳的化学性质不活泼', '21 第5题碳素墨水原因');
eq(T1E[5].no, 6, '21 第6题号');
has(T1E[5].aInferred, '疏松多孔', '21 第6题疏松多孔');
has(T1E[5].aInferred, '二氧化氮', '21 第6题二氧化氮');
eq(T1E[6].no, 7, '21 第7题号');
eq(T1E[6].type, '计算', '21 第7题类型');
has(T1E[6].equation, '2CuO + C', '21 第7题方程式');
has(T1E[6].relation, '160 ∶ 12', '21 第7题质量比');
has(T1E[6].aInferred, '6 g', '21 第7题答案 6g');
has(T1E[6].caveat, '80', '21 第7题 caveat 相对分子质量');

/* ── 22 CO2_PREP_PRINCIPLE ── */
const PP = M.CO2_PREP_PRINCIPLE;
has(PP.reagent, '稀盐酸', '22 试剂稀盐酸');
has(PP.reagent, '大理石', '22 试剂大理石');
has(PP.reagent, '碳酸钙', '22 试剂碳酸钙');
has(PP.step1.desc, '碳酸', '22 第一步生成碳酸');
has(PP.step1.equation, 'CaCO₃ + 2HCl', '22 第一步方程式');
has(PP.step1.equation, 'H₂CO₃', '22 第一步产物碳酸');
has(PP.step2.desc, '很不稳定', '22 第二步碳酸不稳定');
has(PP.step2.equation, 'H₂CO₃ = CO₂↑ + H₂O', '22 第二步方程式');
eq(PP.total, 'CaCO₃ + 2HCl = CaCl₂ + CO₂↑ + H₂O', '22 总方程式');
has(PP.why, '碳酸一生成就分解', '22 合并原因');
eq(PP.notes.length, 3, '22 notes 3 条');
has(PP.notes[0], '硫酸钙微溶', '22 不用稀硫酸原因');
has(PP.notes[0], '阻止反应继续进行', '22 不用稀硫酸后果');
has(PP.notes[1], '易挥发', '22 不用浓盐酸原因');
has(PP.notes[2], '反应速率过快', '22 不用碳酸钠原因');
eq(PP.aInferredFlag, true, '22 aInferredFlag');

/* ── 23 PREP_DEVICE ── */
const PD = M.PREP_DEVICE;
eq(PD.parts.length, 2, '23 parts 2 个');
eq(PD.parts[0], '发生装置', '23 发生装置');
eq(PD.parts[1], '收集装置', '23 收集装置');
eq(PD.generator.factors.length, 2, '23 发生装置因素 2 条');
has(PD.generator.factors[0], '反应物的状态', '23 因素反应物状态');
has(PD.generator.factors[0], '固体与液体', '23 因素固液');
has(PD.generator.factors[1], '是否需要加热', '23 因素加热');
has(PD.generator.factors[1], '催化剂', '23 因素催化剂');
eq(PD.collector.rules.length, 4, '23 收集规则 4 条');
has(PD.collector.rules[0], '向上排气法', '23 向上排空气');
has(PD.collector.rules[1], '向下排气法', '23 向下排空气');
has(PD.collector.rules[2], '排水法', '23 排水法');
has(PD.collector.air, '29', '23 空气相对分子质量 29');
has(PD.collector.air, '大于 29', '23 大于29密度大');
has(PD.collector.air, '小于 29', '23 小于29密度小');
has(PD.co2, '固液常温型', '23 CO2 发生装置');
has(PD.co2, '向上排空气法', '23 CO2 收集装置');
eq(PD.aInferredFlag, true, '23 aInferredFlag');

/* ── 24 CO2_O2_COMPARE ── */
const CC = M.CO2_O2_COMPARE;
eq(CC.rows.length, 5, '24 rows 5 行');
eq(CC.rows[0], '制取原理', '24 行1 制取原理');
eq(CC.rows[1], '反应物的状态', '24 行2 反应物状态');
eq(CC.rows[2], '反应条件', '24 行3 反应条件');
eq(CC.rows[3], '气体的密度与空气的比较', '24 行4 密度比较');
eq(CC.rows[4], '是否溶于水、是否与水反应', '24 行5 溶解性');
has(CC.co2.principle, '稀盐酸', '24 CO2 原理');
has(CC.co2.density, '44 > 29', '24 CO2 密度');
has(CC.co2.water, '与水反应', '24 CO2 与水反应');
has(CC.co2.device, '向上排空气法', '24 CO2 装置');
eq(CC.o2.principle.length, 3, '24 O2 原理 3 种');
has(CC.o2.principle[0], '高锰酸钾', '24 O2 高锰酸钾');
has(CC.o2.principle[1], '氯酸钾', '24 O2 氯酸钾');
has(CC.o2.principle[2], '过氧化氢', '24 O2 过氧化氢');
has(CC.o2.density, '32 > 29', '24 O2 密度');
has(CC.o2.water, '不易溶于水', '24 O2 溶解性');
has(CC.o2.device, '排水法', '24 O2 收集可用排水法');
has(CC.difference, '只能用向上排空气法', '24 difference CO2 只能用向上排空');
has(CC.difference, '排水法和向上排空气法都能用', '24 difference O2 两种都能用');
eq(CC.aInferredFlag, true, '24 aInferredFlag');
has(CC.caveat, 'OCR', '24 caveat 声明 OCR 残缺');

/* ── 25 GAS_PREP_ROUTE ── */
const GR = M.GAS_PREP_ROUTE;
has(GR.intro, '一般思路和方法', '25 intro');
eq(GR.steps.length, 3, '25 steps 3 步');
has(GR.steps[0], '化学反应原理', '25 第一步原理');
has(GR.steps[0], '选择什么药品', '25 第一步药品');
has(GR.steps[1], '实验装置', '25 第二步装置');
has(GR.steps[1], '发生装置和收集装置', '25 第二步两装置');
has(GR.steps[2], '验证制得的气体', '25 第三步验证');
has(GR.key, '先定反应', '25 key 先定反应');
has(GR.key, '再定装置', '25 key 再定装置');
has(GR.key, '最后定验证', '25 key 最后验证');

/* ── 26 CO2_TEST ── */
const CT = M.CO2_TEST;
has(CT.test.q, '怎样检验', '26 检验设问');
has(CT.test.how, '澄清石灰水', '26 检验方法');
has(CT.test.equation, 'CO₂ + Ca(OH)₂', '26 检验方程式');
has(CT.test.caution, '不能用燃着的木条', '26 检验不能用木条');
has(CT.test.caution, '氮气', '26 检验氮气也熄灭');
has(CT.full.q, '已充满', '26 验满设问');
has(CT.full.how, '燃着的木条放在集气瓶口', '26 验满方法');
has(CT.full.caution, '不能伸入瓶内', '26 验满不能伸入');
has(CT.difference, '检验看「是不是」', '26 区别检验');
has(CT.difference, '验满看「满没满」', '26 区别验满');
has(CT.figure, '图6-13', '26 figure');
eq(CT.aInferredFlag, true, '26 aInferredFlag');

/* ── 27 TOPIC2_EXERCISES 第1-2题 ── */
const T2E = M.TOPIC2_EXERCISES;
eq(T2E.length, 6, '27 题数 6');
eq(T2E[0].no, 1, '27 第1题号');
eq(T2E[0].items.length, 4, '27 第1题 4 空');
has(T2E[0].items[0].aInferred, 'CaCO₃ + 2HCl', '27 第1题(1)原理');
eq(T2E[0].items[1].aInferred, '向上排空气法', '27 第1题(2)收集');
has(T2E[0].items[2].aInferred, '澄清石灰水', '27 第1题(3)检验');
has(T2E[0].items[3].aInferred, '燃着的木条放在集气瓶口', '27 第1题(4)验满');
eq(T2E[1].no, 2, '27 第2题号');
eq(T2E[1].type, '装置纠错', '27 第2题类型');
has(T2E[1].aInferred, '长颈漏斗', '27 第2题长颈漏斗');
has(T2E[1].aInferred, '酒精灯加热', '27 第2题酒精灯');
has(T2E[1].aInferred, '排水法', '27 第2题排水法');
has(T2E[1].caveat, 'OCR', '27 第2题 caveat');

/* ── 28 TOPIC2_EXERCISES 第3-4题 ── */
eq(T2E[2].no, 3, '28 第3题号');
eq(T2E[2].items.length, 5, '28 第3题 5 转化');
eq(T2E[2].items[0].sub, 'CO→CO₂', '28 转化1 CO→CO2');
has(T2E[2].items[0].aInferred, '化合反应', '28 转化1 化合反应');
eq(T2E[2].items[1].sub, 'CO₂→CaCO₃', '28 转化2 CO2→CaCO3');
has(T2E[2].items[1].aInferred, 'CaCO₃↓', '28 转化2 沉淀');
eq(T2E[2].items[2].sub, 'CaCO₃→CO₂', '28 转化3 CaCO3→CO2');
eq(T2E[2].items[3].sub, 'CO₂→H₂CO₃', '28 转化4 CO2→H2CO3');
eq(T2E[2].items[4].sub, 'H₂CO₃→CO₂', '28 转化5 H2CO3→CO2');
has(T2E[2].items[4].aInferred, '分解反应', '28 转化5 分解反应');
eq(T2E[3].no, 4, '28 第4题号');
eq(T2E[3].type, '开放', '28 第4题类型');
has(T2E[3].aInferred, '只有④适合实验室制取', '28 第4题结论');
has(T2E[3].aInferred, '需要高温', '28 第4题煅烧需高温');
has(T2E[3].aInferred, '反应速率适中', '28 第4题速率适中');

/* ── 29 TOPIC2_EXERCISES 第5-6题 ── */
eq(T2E[4].no, 5, '29 第5题号');
eq(T2E[4].items.length, 5, '29 第5题 5 空');
eq(T2E[4].items[0].aInferred, '石灰石和稀盐酸', '29 第5题(1)药品');
has(T2E[4].items[1].aInferred, 'CaCO₃ + 2HCl', '29 第5题(1)方程式');
eq(T2E[4].items[2].aInferred, '酒精灯', '29 第5题(2)补充酒精灯');
eq(T2E[4].items[3].aInferred, '氯酸钾和二氧化锰', '29 第5题(2)药品');
has(T2E[4].items[4].aInferred, '2KClO₃', '29 第5题(2)方程式');
eq(T2E[5].no, 6, '29 第6题号');
eq(T2E[5].type, '计算', '29 第6题类型');
has(T2E[5].equation, 'CaCO₃ + 2HCl', '29 第6题方程式');
has(T2E[5].relation, '100 ∶ 44', '29 第6题质量比');
has(T2E[5].relation, '250 g', '29 第6题已知量');
has(T2E[5].aInferred, '110 g', '29 第6题答案 110g');

/* ── 30 CO2_PROPS ── */
const CP = M.CO2_PROPS;
eq(CP.color, '无色', '30 颜色');
eq(CP.odor, '无味', '30 气味');
has(CP.density, '比空气大', '30 密度');
has(CP.density, '44 > 29', '30 密度依据');
has(CP.combustion, '不燃烧', '30 不燃烧');
has(CP.combustion, '不支持燃烧', '30 不支持燃烧');
has(CP.solubility, '能溶于水', '30 溶解性');
has(CP.solubility, '1 体积的水约能溶解 1 体积', '30 溶解度比');
has(CP.solubility, '增大压强会溶解得更多', '30 压强影响');
has(CP.application, '汽水', '30 应用汽水');
has(CP.tableNote, 'OCR', '30 tableNote 声明 OCR');
eq(CP.aInferredFlag, true, '30 aInferredFlag');

/* ── 31 EXP_6_3_4 ── */
const E34 = M.EXP_6_3_4;
eq(E34.exp3.no, '实验 6-3', '31 实验3 编号');
eq(E34.exp3.title, '倾倒二氧化碳', '31 实验3 标题');
has(E34.exp3.see, '下层蜡烛先熄灭', '31 实验3 现象下层先熄');
has(E34.exp3.why, '密度比空气大', '31 实验3 原因密度');
eq(E34.exp3.conclusion.length, 2, '31 实验3 结论 2 条');
has(E34.exp3.conclusion[0], '密度比空气大', '31 结论密度');
has(E34.exp3.conclusion[1], '不支持燃烧', '31 结论不助燃');
has(E34.exp3.figure, '图6-14', '31 实验3 figure');
eq(E34.exp4.no, '实验 6-4', '31 实验4 编号');
eq(E34.exp4.title, '二氧化碳的溶解性', '31 实验4 标题');
has(E34.exp4.op, '塑料瓶', '31 实验4 塑料瓶');
has(E34.exp4.op, '1/3', '31 实验4 三分之一水');
has(E34.exp4.see, '变瘪', '31 实验4 现象变瘪');
has(E34.exp4.why, '压强变小', '31 实验4 原因压强');
has(E34.exp4.conclusion, '能溶于水', '31 实验4 结论');
eq(E34.aInferredFlag, true, '31 aInferredFlag');

/* ── 32 EXP_6_5 ── */
const E65 = M.EXP_6_5;
eq(E65.no, '实验 6-5', '32 编号');
eq(E65.title, '二氧化碳与水的反应', '32 标题');
has(E65.material, '四朵', '32 四朵纸花');
has(E65.material, '石蕊', '32 石蕊');
has(E65.material, '紫色', '32 紫色');
eq(E65.flowers.length, 4, '32 四朵花');
num(E65.flowers[0].no, 1, '32 第1朵编号');
has(E65.flowers[0].op, '稀醋酸', '32 第1朵稀醋酸');
eq(E65.flowers[0].see, '纸花变红', '32 第1朵变红');
has(E65.flowers[1].op, '喷上水', '32 第2朵喷水');
eq(E65.flowers[1].see, '纸花不变色', '32 第2朵不变色');
has(E65.flowers[2].op, '直接放入', '32 第3朵直接放入');
eq(E65.flowers[2].see, '纸花不变色', '32 第3朵不变色');
has(E65.flowers[3].op, '喷上水后再放入', '32 第4朵喷水再放入');
eq(E65.flowers[3].see, '纸花变红', '32 第4朵变红');
has(E65.flowers[3].why, 'CO₂ + H₂O = H₂CO₃', '32 第4朵方程式');
has(E65.dry, '烘干', '32 烘干操作');
eq(E65.drySee, '红色褪去，又变回紫色。', '32 烘干现象');
has(E65.dryWhy, 'H₂CO₃ = CO₂↑ + H₂O', '32 烘干方程式');
has(E65.design, '对照', '32 对照设计');
has(E65.design, '少任何一朵', '32 少一朵结论不成立');
eq(E65.aInferredFlag, true, '32 aInferredFlag');

/* ── 33 LIME_WATER ── */
const LW = M.LIME_WATER;
has(LW.phenomenon, '变浑浊', '33 现象');
has(LW.reason, '碳酸钙沉淀', '33 原因碳酸钙');
eq(LW.equation, 'CO₂ + Ca(OH)₂ = CaCO₃↓ + H₂O', '33 方程式');
has(LW.use, '检验二氧化碳', '33 用途检验');
has(LW.caution, '碳酸氢钙', '33 caution 碳酸氢钙');
eq(LW.aInferredFlag, true, '33 aInferredFlag');
has(LW.caveat, '不属于本单元必答内容', '33 caveat 声明超纲');

/* ── 34 DRY_ICE ── */
const DI = M.DRY_ICE;
has(DI.def, '固态二氧化碳叫做「干冰」', '34 定义');
has(DI.sublimation, '不经液态直接变为气态', '34 升华定义');
has(DI.property, '吸收大量的热', '34 性质吸热');
eq(DI.uses.length, 3, '34 用途 3 条');
has(DI.uses[0], '制冷剂', '34 制冷剂');
has(DI.uses[1], '血液制品', '34 血液制品');
has(DI.uses[2], '人工降雨', '34 人工降雨');
has(DI.key, '物理变化', '34 key 物理变化');
eq(DI.aInferredFlag, true, '34 aInferredFlag');
has(DI.figure, '图6-17', '34 figure');

/* ── 35 CO2_HEALTH ── */
const CH = M.CO2_HEALTH;
has(CH.toxic, '二氧化碳本身没有毒性', '35 无毒');
has(CH.key, '不能供给呼吸', '35 不供给呼吸');
has(CH.advice, '通风换气', '35 通风建议');
has(CH.table.note, 'OCR', '35 table note 声明 OCR');
eq(CH.table.rows.length, 3, '35 表 3 行');
has(CH.table.rows[0].effect, '气闷', '35 第1档气闷');
has(CH.table.rows[1].fraction, '4~5', '35 第2档 4~5');
has(CH.table.rows[2].effect, '神志不清', '35 第3档神志不清');
has(CH.table.rows[2].effect, '死亡', '35 第3档死亡');
has(CH.caveat, '不臆造数字', '35 caveat 不臆造');

/* ── 36 GREENHOUSE ── */
const GH = M.GREENHOUSE;
has(GH.def, '温室的玻璃或塑料薄膜', '36 定义温室玻璃');
has(GH.def, '保温的作用', '36 定义保温');
has(GH.def, '叫做温室效应', '36 定义落点');
has(GH.value, '15 ℃', '36 15摄氏度');
has(GH.value, '适合人类生存', '36 适合生存');
eq(GH.gases.length, 4, '36 温室气体 4 种');
has(GH.gases[0], '二氧化碳', '36 气体二氧化碳');
has(GH.gases[1], '臭氧', '36 气体臭氧');
has(GH.gases[2], '甲烷', '36 气体甲烷');
has(GH.gases[3], '氟氯代烷', '36 气体氟氯代烷');
has(GH.gases[3], '氟利昂', '36 气体氟利昂');
has(GH.cycle.source, '呼吸', '36 循环来源呼吸');
has(GH.cycle.source, '化石燃料', '36 循环来源化石燃料');
has(GH.cycle.sink, '光合作用', '36 循环吸收光合作用');
has(GH.cycle.balance, '相对稳定', '36 循环平衡');
has(GH.rise.in, '化石能源急剧增加', '36 上升原因一');
has(GH.rise.out, '乱砍滥伐', '36 上升原因二');
has(GH.rise.result, '全球气候变暖', '36 上升结果');
eq(GH.harm.length, 4, '36 危害 4 条');
has(GH.harm[0], '冰川融化', '36 危害冰川');
has(GH.harm[1], '沙漠化', '36 危害沙漠化');
has(GH.harm[2], '极端气候', '36 危害极端气候');
has(GH.harm[3], '生物多样性', '36 危害生物多样性');
has(GH.root, '控制二氧化碳的排放量', '36 根本对策');
has(GH.measures.law, '国际公约', '36 对策法律');
has(GH.measures.law, '京都议定书', '36 对策京都议定书');
eq(GH.measures.tech.length, 4, '36 技术措施 4 条');
has(GH.measures.tech[0], '清洁能源', '36 技术清洁能源');
has(GH.measures.tech[2], '植树造林', '36 技术植树造林');
has(GH.measures.tech[3], '人工吸收二氧化碳', '36 技术人工吸收');
has(GH.measures.personal, '低碳', '36 个人低碳');
eq(GH.figure.length, 2, '36 figure 2 个');

/* ── 37 CO_PROPS ── */
const COP = M.CO_PROPS;
eq(COP.color, '没有颜色', '37 颜色');
eq(COP.odor, '没有气味', '37 气味');
eq(COP.solubility, '难溶于水', '37 溶解性');
has(COP.combustion.equation, '2CO + O₂', '37 燃烧方程式');
has(COP.combustion.phenomenon, '蓝色', '37 现象蓝色火焰');
has(COP.combustion.phenomenon, '放出大量的热', '37 现象放热');
has(COP.combustion.example, '煤炉', '37 例子煤炉');
has(COP.fuel, '水煤气', '37 燃料水煤气');
eq(COP.aInferredFlag, true, '37 aInferredFlag');
has(COP.figure, '图6-21', '37 figure');

/* ── 38 CO_TOXIC ── */
const CX = M.CO_TOXIC;
has(CX.mechanism, '血红蛋白', '38 机理血红蛋白');
has(CX.mechanism, '缺氧', '38 机理缺氧');
has(CX.toxic, '有毒', '38 有毒');
has(CX.threshold, '0.02%', '38 阈值 0.02%');
has(CX.threshold, '2~3 h', '38 阈值时间');
has(CX.prevention, '烟囱', '38 防护烟囱');
has(CX.prevention, '通风', '38 防护通风');
has(CX.firstAid, '新鲜空气', '38 急救新鲜空气');
has(CX.firstAid, '医院', '38 急救医院');
has(CX.discussion.q1, '难闻气味', '38 讨论1 难闻气味');
has(CX.discussion.a1, '没有颜色、没有气味', '38 讨论1 答案无色无味');
has(CX.discussion.q2, '煤气泄漏', '38 讨论2 泄漏');
has(CX.discussion.a2, '关闭阀门', '38 讨论2 关阀');
has(CX.discussion.a2, '开窗通风', '38 讨论2 开窗');
eq(CX.aInferredFlag, true, '38 aInferredFlag');

/* ── 39 CO_REDUCTION ── */
const CR = M.CO_REDUCTION;
has(CR.statement, '和木炭一样具有还原性', '39 陈述还原性');
has(CR.statement, '氧化铜还原成铜', '39 陈述还原氧化铜');
eq(CR.equation, 'CuO + CO =(△)= Cu + CO₂', '39 方程式');
has(CR.metallurgy, '冶金工业', '39 冶金');
has(CR.metallurgy, '炼铁', '39 炼铁');
has(CR.compare, '木炭要高温', '39 对比木炭高温');
has(CR.compare, '一氧化碳加热即可', '39 对比CO加热');
has(CR.caution, '尾气必须处理', '39 尾气处理');
has(CR.caution, '有毒', '39 尾气有毒');
eq(CR.aInferredFlag, true, '39 aInferredFlag');

/* ── 40 TOPIC3_EXERCISES 第1题 ── */
const T3E = M.TOPIC3_EXERCISES;
eq(T3E.length, 8, '40 题数 8');
eq(T3E[0].no, 1, '40 第1题号');
eq(T3E[0].items.length, 9, '40 第1题 9 空');
eq(T3E[0].items[0].aInferred, '氧气', '40 (1)氧气');
eq(T3E[0].items[1].aInferred, '二氧化碳', '40 (2)二氧化碳灭火');
eq(T3E[0].items[2].aInferred, '一氧化碳', '40 (3)一氧化碳有毒');
has(T3E[0].items[3].aInferred, '吸收二氧化碳', '40 (4)光合吸收');
has(T3E[0].items[4].aInferred, '2CO + O₂', '40 (5)CO燃烧方程式');
has(T3E[0].items[5].aInferred, 'CaCO₃↓', '40 (6)石灰水方程式');
has(T3E[0].items[6].aInferred, 'CO₂ + H₂O = H₂CO₃', '40 (7)石蕊方程式');
has(T3E[0].items[7].aInferred, '木炭也能', '40 (8)注明木炭也能');
eq(T3E[0].items[8].aInferred, '固态二氧化碳', '40 (9)干冰');

/* ── 41 TOPIC3_EXERCISES 第2-4题 ── */
eq(T3E[1].no, 2, '41 第2题号');
has(T3E[1].aInferred, '一氧化碳', '41 第2题答案CO');
has(T3E[1].q, '血红蛋白', '41 第2题题干血红蛋白');
eq(T3E[2].no, 3, '41 第3题号');
has(T3E[2].aInferred, '干冰', '41 第3题答案干冰');
has(T3E[2].aInferred, '升华吸热', '41 第3题机制升华');
eq(T3E[3].no, 4, '41 第4题号');
eq(T3E[3].type, '设计实验', '41 第4题类型');
eq(T3E[3].items.length, 2, '41 第4题 2 小问');
has(T3E[3].items[0].aInferred, '阶梯蜡烛', '41 第4题(1)阶梯蜡烛');
has(T3E[3].items[0].aInferred, '密度比空气大', '41 第4题(1)结论密度');
has(T3E[3].items[1].aInferred, '塑料瓶变瘪', '41 第4题(2)塑料瓶变瘪');

/* ── 42 TOPIC3_EXERCISES 第5-6题 ── */
eq(T3E[4].no, 5, '42 第5题号');
has(T3E[4].aInferred, '不对', '42 第5题结论不对');
has(T3E[4].aInferred, '难溶于水', '42 第5题CO难溶于水');
has(T3E[4].aInferred, '装烟囱', '42 第5题正确做法');
eq(T3E[5].no, 6, '42 第6题号');
has(T3E[5].aInferred, '碳酸钙', '42 第6题主要成分');
has(T3E[5].aInferred, '稀盐酸', '42 第6题除去除法');
has(T3E[5].aInferred, 'CO₂ + Ca(OH)₂ = CaCO₃↓ + H₂O', '42 第6题形成方程式');
has(T3E[5].aInferred, 'CaCO₃ + 2HCl', '42 第6题除去方程式');

/* ── 43 TOPIC3_EXERCISES 第7-8题 ── */
eq(T3E[6].no, 7, '43 第7题号');
eq(T3E[6].items.length, 3, '43 第7题 3 步');
eq(T3E[6].items[0].sub, '①煅烧石灰石', '43 第7题①');
has(T3E[6].items[0].aInferred, 'CaCO₃ =(高温)= CaO + CO₂↑', '43 第7题①方程式');
eq(T3E[6].items[1].sub, '②氧化钙加水', '43 第7题②');
has(T3E[6].items[1].aInferred, 'CaO + H₂O = Ca(OH)₂', '43 第7题②方程式');
eq(T3E[6].items[2].sub, '③石灰乳与二氧化碳', '43 第7题③');
has(T3E[6].items[2].aInferred, 'CO₂ + Ca(OH)₂ = CaCO₃↓ + H₂O', '43 第7题③方程式');
eq(T3E[7].no, 8, '43 第8题号');
eq(T3E[7].type, '计算', '43 第8题类型');
has(T3E[7].equation, 'CO₂ + Ca(OH)₂', '43 第8题方程式');
has(T3E[7].relation, '44 ∶ 74', '43 第8题质量比');
has(T3E[7].relation, '1.48 g', '43 第8题已知量');
has(T3E[7].aInferred, '0.88 g', '43 第8题答案 0.88g');

/* ── 44 EXP_ACT_2 ── */
const EA = M.EXP_ACT_2;
eq(EA.no, '实验活动2', '44 编号');
eq(EA.title, '二氧化碳的实验室制取与性质', '44 标题');
eq(EA.aims.length, 2, '44 目的 2 条');
has(EA.aims[0], '向上排空气法', '44 目的1 收集方法');
has(EA.aims[1], '加深对二氧化碳性质的认识', '44 目的2 性质');
ok(EA.apparatus.length >= 10, `44 仪器 ≥10（实际 ${EA.apparatus.length}）`);
ok(EA.reagents.length >= 7, `44 药品 ≥7（实际 ${EA.reagents.length}）`);
has(EA.reagents.join(''), '大理石', '44 药品大理石');
has(EA.reagents.join(''), '稀盐酸', '44 药品稀盐酸');
has(EA.reagents.join(''), '石蕊', '44 药品石蕊');
eq(EA.prep.length, 4, '44 准备步骤 4 步');
has(EA.prep[0], '气密性', '44 步骤1 气密性');
has(EA.prep[1], '15 mL', '44 步骤2 15mL');
eq(EA.props.length, 3, '44 性质实验 3 步');
has(EA.props[0], '倾倒二氧化碳', '44 性质1 倾倒');
has(EA.props[1], '石蕊', '44 性质2 石蕊');
has(EA.props[2], '澄清石灰水', '44 性质3 石灰水');
eq(EA.questions.length, 2, '44 问题 2 条');
has(EA.questions[1], '碳酸型饮料', '44 问题2 汽水');
eq(EA.figure.length, 3, '44 figure 3 个');

/* ── 45 UNIT_SUMMARY ── */
const US = M.UNIT_SUMMARY;
eq(US.sections.length, 4, '45 四部分');
has(US.sections[0], '碳及其氧化物的性质和用途', '45 一');
has(US.sections[1], '氧气和二氧化碳实验室制法的比较', '45 二');
has(US.sections[2], '本单元知识间的联系', '45 三');
has(US.sections[3], '温室效应', '45 四');
has(US.carbon.note, 'OCR', '45 carbon note OCR');
has(US.carbon.aInferred['金刚石'], '最硬', '45 表金刚石最硬');
has(US.carbon.aInferred['石墨'], '滑腻感', '45 表石墨滑腻感');
has(US.carbon.aInferred['C60'], '足球状', '45 表C60足球');
has(US.carbon.aInferred['二氧化碳'], '不燃烧也不支持燃烧', '45 表CO2不助燃');
has(US.carbon.aInferred['一氧化碳'], '毒性', '45 表CO毒性');
has(US.compare.aInferred['氧气'], '排水法', '45 比较表O2排水法');
has(US.compare.aInferred['二氧化碳'], '向上排空气法', '45 比较表CO2向上排空');
has(US.links.q, 'CaCO₃', '45 转化题题干');
has(US.links.aInferred['CaCO₃→CO₂'], 'CaCO₃ + 2HCl', '45 转化1');
has(US.links.aInferred['CO₂→CaCO₃'], 'CaCO₃↓', '45 转化2');
has(US.links.aInferred['CO₂→H₂CO₃'], 'CO₂ + H₂O = H₂CO₃', '45 转化3');
has(US.links.aInferred['H₂CO₃→CO₂'], 'H₂CO₃ = CO₂↑ + H₂O', '45 转化4');
has(US.greenhouse.q, '温室效应进一步增强', '45 温室题题干');
has(US.greenhouse.aInferred, '控制二氧化碳的排放量', '45 温室题答案');
eq(US.aInferredFlag, true, '45 aInferredFlag');

/* ══════════ 函数层 ══════════ */

/* ── 46 carbonOf 分支 1-3（金刚石 / 碳纳米管石墨烯 / 石墨） ── */
let r = M.carbonOf('金刚石');
has(r.物质, '金刚石', '46 金刚石 物质');
has(r.结构, '正四面体', '46 金刚石 结构');
has(r.性质, '最硬的物质', '46 金刚石 性质');
has(r.用途, '裁玻璃', '46 金刚石 用途');
ok(!('说明' in r), '46 金刚石 无说明键');
r = M.carbonOf('钻石');
has(r.物质, '金刚石', '46 钻石 归金刚石');
r = M.carbonOf('碳纳米管');
has(r.物质, '碳纳米管', '46 碳纳米管 物质');
has(r.结构, '0.335', '46 石墨烯厚度 0.335');
has(r.性质, '机械强度高', '46 碳纳米管 机械强度');
r = M.carbonOf('石墨烯');
has(r.物质, '石墨烯', '46 石墨烯 物质');
r = M.carbonOf('石墨');
has(r.物质, '石墨', '46 石墨 物质');
has(r.结构, '层状排列', '46 石墨 结构');
has(r.性质, '滑腻感', '46 石墨 性质');
has(r.用途, '铅笔芯', '46 石墨 用途');
has(r.性质, '导电', '46 石墨 导电');
r = M.carbonOf('灰黑色');
has(r.物质, '石墨', '46 灰黑色 归石墨');
r = M.carbonOf('铅笔芯');
has(r.用途, '铅笔芯', '46 铅笔芯 命中石墨分支');
ok(!('说明' in r), '46 铅笔芯 无说明键');

/* ── 47 carbonOf 分支 4-6（C60 / 无定形碳 / 吸附性） ── */
r = M.carbonOf('C60');
has(r.物质, 'C60', '47 C60 物质');
has(r.结构, '60 个碳原子', '47 C60 结构');
has(r.结构, '足球', '47 C60 足球');
has(r.用途, '超导', '47 C60 用途');
r = M.carbonOf('足球状分子');
has(r.物质, 'C60', '47 足球状分子 归C60');
r = M.carbonOf('活性炭');
has(r.物质, '活性炭', '47 活性炭 物质');
has(r.性质, '吸附作用比木炭还要强', '47 活性炭 吸附更强');
has(r.用途, '防毒面具', '47 活性炭 滤毒罐');
r = M.carbonOf('木炭');
has(r.物质, '木炭', '47 木炭 物质');
has(r.结构, '疏松多孔', '47 木炭 疏松多孔');
r = M.carbonOf('炭黑');
has(r.用途, '墨', '47 炭黑 制墨');
r = M.carbonOf('吸附性');
has(r.物质, '吸附性', '47 吸附性 物质');
has(r.性质, '吸附是物理变化', '47 吸附是物理变化');
has(r.用途, '脱色制白糖', '47 吸附 脱色');
r = M.carbonOf('防毒面具');
has(r.物质, '吸附性', '47 防毒面具 归吸附分支');

/* ── 48 carbonOf 分支 7-9（同种元素 / 常温稳定 / 用途反推） ── */
r = M.carbonOf('同种元素组成不同单质');
has(r.物质, '都是由碳元素组成的单质', '48 同种元素 物质');
has(r.结构, '排列方式不同', '48 同种元素 排列不同');
has(r.性质, '物理性质存在明显差异', '48 同种元素 物理差异');
has(r.性质, '化学性质相似', '48 同种元素 化学相似');
r = M.carbonOf('排列方式不同');
has(r.结构, '排列方式不同', '48 排列方式 命中');
r = M.carbonOf('碳素墨水');
has(r.物质, '常温下的化学性质', '48 碳素墨水 归常温稳定');
has(r.性质, '不活泼', '48 碳素墨水 不活泼');
r = M.carbonOf('常温下碳的化学性质不活泼');
has(r.性质, '不容易起变化', '48 常温不活泼 不易变化');
r = M.carbonOf('用途推测性质');
has(r.物质, '性质与用途的关系', '48 用途反推 物质');
has(r.性质, '性质在很大程度上决定物质的用途', '48 用途反推 决定用途');
r = M.carbonOf('完全无关的一句话用来测未匹配');
eq(r.物质, null, '48 未匹配 物质 null');
eq(r.结构, null, '48 未匹配 结构 null');
eq(r.性质, null, '48 未匹配 性质 null');
eq(r.用途, null, '48 未匹配 用途 null');
has(r.说明, '未匹配到碳单质相关内容', '48 未匹配 说明');

/* ── 49 oxideOf 分支 1-4（干冰 / CO毒性 / CO还原 / CO燃烧） ── */
r = M.oxideOf('干冰');
has(r.物质, '干冰', '49 干冰 物质');
has(r.物理性质, '吸收大量的热', '49 干冰 升华吸热');
has(r.化学性质, '物理变化', '49 干冰 物理变化');
has(r.用途或危害, '人工降雨', '49 干冰 人工降雨');
r = M.oxideOf('人工降雨');
has(r.物质, '干冰', '49 人工降雨 归干冰');
r = M.oxideOf('煤气中毒');
has(r.物质, '毒性', '49 中毒 归CO毒性');
has(r.化学性质, '血红蛋白', '49 中毒 血红蛋白');
has(r.化学性质, '0.02%', '49 中毒 0.02%');
has(r.用途或危害, '装烟囱', '49 中毒 防护烟囱');
r = M.oxideOf('血红蛋白');
has(r.物质, '毒性', '49 血红蛋白 归CO毒性');
r = M.oxideOf('CO还原氧化铜');
has(r.物质, '还原性', '49 CO还原 物质');
has(r.化学性质, 'CuO + CO =(△)= Cu + CO₂', '49 CO还原 方程式');
has(r.用途或危害, '冶金', '49 CO还原 冶金');
r = M.oxideOf('CO燃烧');
has(r.物质, '可燃性', '49 CO燃烧 物质');
has(r.化学性质, '2CO + O₂', '49 CO燃烧 方程式');
has(r.化学性质, '蓝色', '49 CO燃烧 蓝色火焰');
r = M.oxideOf('蓝色火焰');
has(r.物质, '可燃性', '49 蓝色火焰 归CO燃烧');

/* ── 50 oxideOf 分支 5-8（CO 一般 / 石灰水 / 与水 / 不助燃） ── */
r = M.oxideOf('一氧化碳');
has(r.物质, '一氧化碳', '50 CO 物质');
has(r.物理性质, '没有颜色', '50 CO 颜色');
has(r.物理性质, '难溶于水', '50 CO 溶解性');
has(r.物理性质, '28', '50 CO 相对分子质量 28');
has(r.化学性质, '还原性', '50 CO 还原性');
has(r.化学性质, '毒性', '50 CO 毒性');
r = M.oxideOf('石灰水');
has(r.物质, '氢氧化钙的反应', '50 石灰水 物质');
has(r.化学性质, 'CO₂ + Ca(OH)₂ = CaCO₃↓ + H₂O', '50 石灰水 方程式');
has(r.用途或危害, '检验二氧化碳', '50 石灰水 检验');
r = M.oxideOf('变浑浊');
has(r.物质, '氢氧化钙的反应', '50 变浑浊 归石灰水');
r = M.oxideOf('石蕊');
has(r.物质, '二氧化碳与水的反应', '50 石蕊 归与水反应');
has(r.化学性质, 'CO₂ + H₂O = H₂CO₃', '50 石蕊 方程式');
has(r.化学性质, 'H₂CO₃ = CO₂↑ + H₂O', '50 石蕊 碳酸分解');
r = M.oxideOf('碳酸');
has(r.物质, '二氧化碳与水的反应', '50 碳酸 归与水反应');
r = M.oxideOf('阶梯蜡烛');
has(r.物质, '不助燃性', '50 阶梯蜡烛 归不助燃');
has(r.化学性质, '下层蜡烛先熄灭', '50 阶梯蜡烛 下层先熄');
has(r.用途或危害, '灭火', '50 阶梯蜡烛 灭火');
r = M.oxideOf('塑料瓶变瘪');
has(r.物质, '不助燃性', '50 塑料瓶变瘪 归不助燃分支');

/* ── 51 oxideOf 分支 9-11（健康 / CO2 一般 / 对比鉴别） ── */
r = M.oxideOf('不能供给呼吸');
has(r.物质, '健康的影响', '51 健康 物质');
has(r.化学性质, '本身没有毒性', '51 健康 无毒');
has(r.化学性质, '不能供给呼吸', '51 健康 不供给呼吸');
has(r.用途或危害, '通风换气', '51 健康 通风');
r = M.oxideOf('神志不清');
has(r.物质, '健康的影响', '51 神志不清 归健康');
r = M.oxideOf('二氧化碳');
has(r.物质, '二氧化碳', '51 CO2 物质');
has(r.物理性质, '44 > 29', '51 CO2 密度依据');
has(r.物理性质, '能溶于水', '51 CO2 溶解性');
has(r.化学性质, '不支持燃烧', '51 CO2 不助燃');
has(r.化学性质, '石灰水变浑浊', '51 CO2 石灰水');
has(r.化学性质, '2CO', '51 CO2 与碳高温');
has(r.用途或危害, '灭火', '51 CO2 灭火用途');
has(r.用途或危害, '温室气体', '51 CO2 温室气体');
r = M.oxideOf('能溶于水');
has(r.物质, '二氧化碳', '51 能溶于水 归CO2一般');
r = M.oxideOf('温室');
has(r.物质, '二氧化碳', '51 温室 归CO2一般');
r = M.oxideOf('鉴别');
has(r.物质, '比较', '51 鉴别 物质');
has(r.物理性质, '多 1 个氧原子', '51 鉴别 差一个氧原子');
has(r.用途或危害, '变浑浊的是 CO₂', '51 鉴别 石灰水法');
has(r.用途或危害, '能燃烧的是 CO', '51 鉴别 点燃法');
r = M.oxideOf('完全无关的一句话用来测未匹配');
eq(r.物质, null, '51 未匹配 物质 null');
eq(r.物理性质, null, '51 未匹配 物理性质 null');
eq(r.化学性质, null, '51 未匹配 化学性质 null');
eq(r.用途或危害, null, '51 未匹配 用途或危害 null');
has(r.说明, '未匹配到碳的氧化物相关内容', '51 未匹配 说明');

/* ── 52 prepOf 分支 1-4（试剂排除 / 检验验满 / 发生 / 收集） ── */
r = M.prepOf('为什么不用稀硫酸');
has(r.气体, '试剂选择', '52 试剂排除 气体');
has(r.原理, 'CaCO₃ + 2HCl', '52 试剂排除 方程式');
has(r.检验, '硫酸钙微溶', '52 试剂排除 硫酸钙');
has(r.检验, '浓盐酸', '52 试剂排除 浓盐酸');
has(r.检验, '碳酸钠', '52 试剂排除 碳酸钠');
r = M.prepOf('浓盐酸');
has(r.气体, '试剂选择', '52 浓盐酸 归试剂排除');
r = M.prepOf('验满');
has(r.气体, '检验与验满', '52 验满 气体');
has(r.装置, '燃着的木条放在集气瓶口', '52 验满 方法');
has(r.检验, '不能伸入瓶内', '52 验满 不能伸入');
has(r.检验, '氮气', '52 验满 氮气干扰');
r = M.prepOf('检验二氧化碳');
has(r.气体, '检验与验满', '52 检验 气体');
has(r.装置, '澄清石灰水', '52 检验 石灰水');
r = M.prepOf('发生装置');
has(r.气体, '发生装置的确定', '52 发生装置 气体');
has(r.装置, '反应物的状态', '52 发生装置 因素状态');
has(r.装置, '是否需要加热', '52 发生装置 因素加热');
has(r.检验, '与生成什么气体无关', '52 发生装置 只看状态条件');
r = M.prepOf('固体与液体反应');
has(r.气体, '发生装置的确定', '52 固体与液体 归发生装置');
r = M.prepOf('向上排空气法');
has(r.气体, '收集装置的确定', '52 收集装置 气体');
has(r.装置, '向下排气法', '52 收集装置 向下');
has(r.装置, '排水法', '52 收集装置 排水');
has(r.装置, '29', '52 收集装置 空气29');
has(r.检验, '只能用向上排空气法', '52 收集装置 CO2只能向上');

/* ── 53 prepOf 分支 5-8（比较 / 一般思路 / CO2 制法 / O2 制法） ── */
r = M.prepOf('二氧化碳和氧气比较');
has(r.气体, '比较', '53 比较 气体');
has(r.原理, '高锰酸钾', '53 比较 O2高锰酸钾');
has(r.原理, '氯酸钾', '53 比较 O2氯酸钾');
has(r.原理, '过氧化氢', '53 比较 O2过氧化氢');
has(r.装置, '固固加热型', '53 比较 O2固固加热');
has(r.检验, 'O₂ 不易溶于水', '53 比较 O2溶解性');
r = M.prepOf('一般思路');
has(r.气体, '一般思路', '53 一般思路 气体');
has(r.原理, '第一步', '53 一般思路 第一步');
has(r.装置, '第二步', '53 一般思路 第二步');
has(r.检验, '第三步', '53 一般思路 第三步');
has(r.检验, '先定反应', '53 一般思路 顺序');
r = M.prepOf('制取二氧化碳');
has(r.气体, '实验室制法', '53 CO2制法 气体');
has(r.原理, 'CaCO₃ + 2HCl = CaCl₂ + CO₂↑ + H₂O', '53 CO2制法 总方程式');
has(r.装置, '固液常温型', '53 CO2制法 发生装置');
has(r.装置, '向上排空气法', '53 CO2制法 收集装置');
has(r.检验, '燃着的木条', '53 CO2制法 验满');
r = M.prepOf('稀盐酸');
has(r.气体, '实验室制法', '53 稀盐酸 归CO2制法');
r = M.prepOf('气密性');
has(r.气体, '实验室制法', '53 气密性 归CO2制法');
r = M.prepOf('制取氧气');
has(r.气体, '氧气', '53 O2制法 气体');
has(r.原理, '2KMnO₄', '53 O2制法 高锰酸钾方程式');
has(r.装置, '固固加热型', '53 O2制法 发生装置');
has(r.装置, '排水法', '53 O2制法 收集');
has(r.检验, '带火星的木条', '53 O2制法 检验');
r = M.prepOf('完全无关的一句话用来测未匹配');
eq(r.气体, null, '53 未匹配 气体 null');
eq(r.原理, null, '53 未匹配 原理 null');
eq(r.装置, null, '53 未匹配 装置 null');
eq(r.检验, null, '53 未匹配 检验 null');
has(r.说明, '未匹配到气体实验室制取相关内容', '53 未匹配 说明');

/* ── 54 reactOf 分支 1-5（定义 / 木炭还原 / 炼铁 / CO还原 / CO2+C） ── */
r = M.reactOf('还原反应');
has(r.反应, '还原反应的定义', '54 定义 反应');
has(r.方程式, '2CuO + C', '54 定义 例子方程式');
has(r.现象, '含氧化合物里的氧被夺去', '54 定义 判据原文');
has(r.类型, '不是看「有没有氧气参加」', '54 定义 判据不是氧气');
r = M.reactOf('木炭还原氧化铜');
has(r.反应, '木炭还原氧化铜', '54 木炭还原 反应');
eq(r.方程式, '2CuO + C =(高温)= 2Cu + CO₂↑', '54 木炭还原 方程式');
has(r.现象, '黑色粉末逐渐变成红色', '54 木炭还原 现象变红');
has(r.现象, '澄清石灰水变浑浊', '54 木炭还原 现象石灰水');
has(r.类型, '置换反应', '54 木炭还原 置换反应');
has(r.类型, '高温', '54 木炭还原 条件高温');
r = M.reactOf('炼铁');
has(r.反应, '冶金', '54 炼铁 反应');
eq(r.方程式, '2Fe₂O₃ + 3C =(高温)= 4Fe + 3CO₂↑', '54 炼铁 方程式');
has(r.类型, '还原反应', '54 炼铁 还原反应');
r = M.reactOf('CO还原氧化铜');
has(r.反应, '一氧化碳还原氧化铜', '54 CO还原 反应');
eq(r.方程式, 'CuO + CO =(△)= Cu + CO₂', '54 CO还原 方程式');
r = M.reactOf('一氧化碳还原氧化铜');
has(r.反应, '一氧化碳还原氧化铜', '54 一氧化碳还原 反应');
r = M.reactOf('二氧化碳和碳反应');
has(r.反应, '转变成一氧化碳', '54 CO2+C 反应');
eq(r.方程式, 'CO₂ + C =(高温)= 2CO', '54 CO2+C 方程式');
has(r.类型, '化合反应', '54 CO2+C 化合反应');

/* ── 55 reactOf 分支 6-10（CO燃烧 / 碳燃烧 / 碳酸分解 / 与水 / 石灰水） ── */
r = M.reactOf('CO燃烧');
has(r.反应, '一氧化碳燃烧', '55 CO燃烧 反应');
eq(r.方程式, '2CO + O₂ =(点燃)= 2CO₂', '55 CO燃烧 方程式');
has(r.现象, '蓝色', '55 CO燃烧 蓝色');
has(r.类型, '化合反应', '55 CO燃烧 化合');
has(r.类型, '不注 ↑', '55 CO燃烧 不注箭头');
r = M.reactOf('蓝色火焰');
has(r.反应, '一氧化碳燃烧', '55 蓝色火焰 归CO燃烧');
r = M.reactOf('碳燃烧');
has(r.反应, '碳与氧气的反应', '55 碳燃烧 反应');
has(r.方程式, 'C + O₂ =(点燃)= CO₂', '55 碳燃烧 充分');
has(r.方程式, '2C + O₂ =(点燃)= 2CO', '55 碳燃烧 不充分');
has(r.现象, '白光', '55 碳燃烧 白光');
has(r.类型, '反应物的量会影响生成物', '55 碳燃烧 量的影响');
r = M.reactOf('碳酸分解');
has(r.反应, '碳酸的分解', '55 碳酸分解 反应');
eq(r.方程式, 'H₂CO₃ = CO₂↑ + H₂O', '55 碳酸分解 方程式');
has(r.类型, '分解反应', '55 碳酸分解 分解');
r = M.reactOf('二氧化碳与水');
has(r.反应, '二氧化碳与水的反应', '55 CO2与水 反应');
eq(r.方程式, 'CO₂ + H₂O = H₂CO₃', '55 CO2与水 方程式');
has(r.现象, '石蕊纸花变红', '55 CO2与水 石蕊变红');
has(r.类型, '化合反应', '55 CO2与水 化合');
r = M.reactOf('石蕊');
has(r.反应, '二氧化碳与水的反应', '55 石蕊 归CO2与水');
r = M.reactOf('二氧化碳与石灰水');
has(r.反应, '氢氧化钙的反应', '55 石灰水 反应');
eq(r.方程式, 'CO₂ + Ca(OH)₂ = CaCO₃↓ + H₂O', '55 石灰水 方程式');
r = M.reactOf('石灰水');
has(r.反应, '氢氧化钙的反应', '55 石灰水裸词 归石灰水');

/* ── 56 reactOf 分支 11-13（碳酸钙盐酸 / 煅烧 / 类型判断） ── */
r = M.reactOf('碳酸钙与盐酸');
has(r.反应, '实验室制二氧化碳', '56 CaCO3+HCl 反应');
eq(r.方程式, 'CaCO₃ + 2HCl = CaCl₂ + CO₂↑ + H₂O', '56 CaCO3+HCl 方程式');
has(r.现象, '产生大量气泡', '56 CaCO3+HCl 现象气泡');
has(r.类型, 'H₂CO₃', '56 CaCO3+HCl 两步');
r = M.reactOf('煅烧石灰石');
has(r.反应, '工业制生石灰', '56 煅烧 反应');
eq(r.方程式, 'CaCO₃ =(高温)= CaO + CO₂↑', '56 煅烧 方程式');
has(r.类型, '分解反应', '56 煅烧 分解');
has(r.类型, 'CaO + H₂O = Ca(OH)₂', '56 煅烧 氧化钙加水');
r = M.reactOf('化合反应');
has(r.反应, '类型判断', '56 类型判断 反应');
has(r.方程式, 'CO₂ + H₂O = H₂CO₃', '56 类型 化合例');
has(r.方程式, 'CaCO₃ =(高温)= CaO + CO₂↑', '56 类型 分解例');
has(r.现象, '多变一', '56 类型 化合特征');
has(r.现象, '一变多', '56 类型 分解特征');
has(r.类型, '还原反应是另一套分类', '56 类型 还原另一套');
r = M.reactOf('完全无关的一句话用来测未匹配');
eq(r.反应, null, '56 未匹配 反应 null');
eq(r.方程式, null, '56 未匹配 方程式 null');
eq(r.现象, null, '56 未匹配 现象 null');
eq(r.类型, null, '56 未匹配 类型 null');
has(r.说明, '未匹配到碳及其氧化物的反应', '56 未匹配 说明');

/* ── 57 envOf 分支 1-4（定义 / 气体种类 / 循环 / 上升原因） ── */
r = M.envOf('温室效应');
has(r.现象, '叫做温室效应', '57 定义 现象');
has(r.原因, '15 ℃', '57 定义 15℃');
has(r.后果, '温室效应本身不是灾害', '57 定义 区分增强');
has(r.对策, '前者是地球保温和的必要条件', '57 定义 对策辨析');
r = M.envOf('15℃');
has(r.现象, '叫做温室效应', '57 15℃ 归定义');
r = M.envOf('温室气体');
has(r.现象, '臭氧', '57 气体 臭氧');
has(r.现象, '甲烷', '57 气体 甲烷');
has(r.现象, '氟利昂', '57 气体 氟利昂');
has(r.后果, '二氧化碳是排放量最大', '57 气体 CO2最主要');
r = M.envOf('碳循环');
has(r.现象, '光合作用', '57 循环 光合作用');
has(r.现象, '相对稳定', '57 循环 相对稳定');
has(r.原因, '长期大致平衡', '57 循环 平衡原因');
has(r.对策, '减少排放', '57 循环 对策减排');
has(r.对策, '增加吸收', '57 循环 对策增汇');
r = M.envOf('光合作用');
has(r.现象, '相对稳定', '57 光合作用 归循环');
r = M.envOf('二氧化碳为什么增多');
has(r.现象, '不断上升', '57 上升 现象');
has(r.原因, '化石能源急剧增加', '57 上升 原因一');
has(r.原因, '乱砍滥伐', '57 上升 原因二');
has(r.后果, '全球气候变暖', '57 上升 后果');
r = M.envOf('森林减少');
has(r.现象, '不断上升', '57 森林减少 归上升原因');

/* ── 58 envOf 分支 5-7（危害 / 低碳 / 对策） ── */
r = M.envOf('全球变暖');
has(r.后果, '冰川融化', '58 变暖 冰川');
has(r.后果, '沙漠化', '58 变暖 沙漠化');
has(r.后果, '极端气候', '58 变暖 极端气候');
has(r.后果, '生物多样性', '58 变暖 生物多样性');
r = M.envOf('冰川融化');
has(r.后果, '海平面升高', '58 冰川融化 归危害');
r = M.envOf('低碳');
has(r.现象, '较低的二氧化碳排放', '58 低碳 定义');
has(r.对策, '节约用电', '58 低碳 对策');
r = M.envOf('低碳生活');
has(r.现象, '较低的二氧化碳排放', '58 低碳生活 归低碳');
r = M.envOf('对策');
has(r.现象, '控制二氧化碳的排放量', '58 对策 根本对策');
has(r.对策, '植树造林', '58 对策 植树造林');
has(r.对策, '清洁能源', '58 对策 清洁能源');
has(r.对策, '国际公约', '58 对策 国际公约');
r = M.envOf('植树造林');
has(r.现象, '控制二氧化碳的排放量', '58 植树造林 归对策');
r = M.envOf('完全无关的一句话用来测未匹配');
eq(r.现象, null, '58 未匹配 现象 null');
eq(r.原因, null, '58 未匹配 原因 null');
eq(r.后果, null, '58 未匹配 后果 null');
eq(r.对策, null, '58 未匹配 对策 null');
has(r.说明, '未匹配到温室效应与碳循环相关内容', '58 未匹配 说明');

/* ── 59 layerOf 三态与三层归属 ── */
r = M.layerOf('收集装置');
eq(r.层, '制法层', '59 收集装置 归制法层');
has(r.核心问题, '装置凭什么这么选', '59 制法层 核心问题');
has(r.判据, '发生装置', '59 制法层 判据');
has(r.边界, '不展开二氧化碳有哪些性质', '59 制法层 边界');
r = M.layerOf('制取二氧化碳');
eq(r.层, '制法层', '59 制取二氧化碳 归制法层');
r = M.layerOf('验满');
eq(r.层, '制法层', '59 验满 归制法层');
r = M.layerOf('大理石');
eq(r.层, '制法层', '59 大理石 归制法层');
r = M.layerOf('金刚石');
eq(r.层, '单质层', '59 金刚石 归单质层');
has(r.核心问题, '金刚石最硬', '59 单质层 核心问题');
has(r.判据, '排列方式不同', '59 单质层 判据');
has(r.边界, '不管怎么制气体', '59 单质层 边界');
r = M.layerOf('吸附');
eq(r.层, '单质层', '59 吸附 归单质层');
r = M.layerOf('碳纳米管');
eq(r.层, '单质层', '59 碳纳米管 归单质层');
r = M.layerOf('二氧化碳');
eq(r.层, '性质层', '59 二氧化碳 归性质层');
has(r.核心问题, '差一个氧原子', '59 性质层 核心问题');
has(r.判据, '温室效应', '59 性质层 判据');
has(r.边界, '不教怎么制取', '59 性质层 边界');
r = M.layerOf('一氧化碳中毒');
eq(r.层, '性质层', '59 一氧化碳中毒 归性质层');
r = M.layerOf('温室效应');
eq(r.层, '性质层', '59 温室效应 归性质层');
r = M.layerOf('完全无关的一句话用来测未匹配');
eq(r.层, null, '59 未匹配 层 null');
eq(r.核心问题, null, '59 未匹配 核心问题 null');
eq(r.判据, null, '59 未匹配 判据 null');
eq(r.边界, null, '59 未匹配 边界 null');
has(r.说明, '未匹配到本单元的三层归属', '59 未匹配 说明');

/* ── 60 函数三态接口（空输入 / 匹配 / 未匹配） ── */
for (const f of ['carbonOf', 'oxideOf', 'prepOf', 'reactOf', 'envOf', 'layerOf']) {
  const fn = M[f];
  eq(fn(''), null, `60 ${f} 空串 null`);
  eq(fn(null), null, `60 ${f} null null`);
  eq(fn(undefined), null, `60 ${f} undefined null`);
  eq(fn('   '), null, `60 ${f} 纯空白 null`);
  const miss = fn('完全无关的一句话用来测未匹配');
  eq(Object.keys(miss).length, 5, `60 ${f} 未匹配 5 键`);
  eq(miss.说明 != null, true, `60 ${f} 未匹配有说明`);
}
eq(M.trapOf(''), null, '60 trapOf 空串 null');
eq(M.trapOf(null), null, '60 trapOf null null');
eq(M.trapOf('完全无关的一句话用来测未匹配'), null, '60 trapOf 未匹配 null');

/* ── 61 跨函数分工：同一句话在不同函数归到不同侧面 ── */
has(M.carbonOf('石墨').物质, '石墨', '61 石墨 carbonOf 归单质');
has(M.layerOf('石墨').层, '单质层', '61 石墨 layerOf 归单质层');
has(M.oxideOf('二氧化碳').物质, '二氧化碳', '61 CO2 oxideOf 归氧化物');
has(M.prepOf('制取二氧化碳').气体, '实验室制法', '61 制取CO2 prepOf 归制法');
eq(M.layerOf('制取二氧化碳').层, '制法层', '61 制取CO2 layerOf 归制法层');
eq(M.layerOf('二氧化碳').层, '性质层', '61 CO2 layerOf 归性质层');
has(M.reactOf('木炭还原氧化铜').方程式, '2CuO + C', '61 木炭还原 reactOf');
has(M.oxideOf('CO还原氧化铜').物质, '还原性', '61 CO还原 oxideOf 归CO');
has(M.reactOf('CO还原氧化铜').方程式, 'CuO + CO', '61 CO还原 reactOf 归反应');

/* ══════════ TRAPS ══════════ */

/* ── 62 TRAPS 总量与字段完整性 ── */
const TR = M.TRAPS;
eq(TR.length, 272, '62 TRAPS 条数 272');
const okCnt = TR.filter(t => t.ok === true).length;
const badCnt = TR.filter(t => t.ok === false).length;
eq(okCnt, 191, '62 判对 191');
eq(badCnt, 81, '62 判错 81');
eq(okCnt + badCnt, TR.length, '62 对错合计等于总数');
for (const t of TR) {
  ok(typeof t.q === 'string' && t.q.length > 0, `62 题干非空（${t.q}）`);
  ok(t.a === '对' || t.a === '错', `62 a 合法（${t.q}）`);
  ok(t.a === '对' ? t.ok === true : t.ok === false, `62 ok 与 a 一致（${t.q}）`);
  ok(typeof t.why === 'string' && t.why.length >= 6, `62 why ≥6 字符（${t.q}）`);
  ok(Object.keys(t).length === 4, `62 恰好 4 字段（${t.q}）`);
}

/* ── 63 TRAPS 题干去重 ── */
const NQ = (q) => String(q).replace(/\s/g, '');
const seenQ = new Set();
const dups = [];
for (const t of TR) {
  const k = NQ(t.q);
  if (seenQ.has(k)) dups.push(t.q);
  seenQ.add(k);
}
eq(dups.length, 0, `63 题干无重复（重复 ${dups.join(' / ')}）`);

/* ── 64 TRAPS 组1-3 抽查（碳单质 / 金刚石 / 石墨） ── */
const findT = (q) => TR.find(t => NQ(t.q) === NQ(q));
let tt = findT('金刚石、石墨和C60都是由碳元素组成的单质');
ok(tt != null, '64 三兄弟同元素 存在');
eq(tt && tt.a, '对', '64 三兄弟同元素 判对');
tt = findT('金刚石、石墨和C60的化学性质完全相同');
ok(tt != null, '64 化学性质完全相同 存在');
eq(tt && tt.a, '错', '64 化学性质完全相同 判错');
tt = findT('金刚石是天然存在的最硬的物质');
eq(tt && tt.a, '对', '64 金刚石最硬 判对');
tt = findT('石墨是一种灰黑色的有金属光泽而不透明的细鳞片状固体');
eq(tt && tt.a, '对', '64 石墨外观 判对');
tt = findT('石墨很软，有滑腻感');
eq(tt && tt.a, '对', '64 石墨滑腻 判对');
tt = findT('石墨具有优良的导电性能');
eq(tt && tt.a, '对', '64 石墨导电 判对');

/* ── 65 TRAPS 组4-6 抽查（无定形碳 / C60 / 人造金刚石） ── */
tt = findT('木炭具有疏松多孔的结构，因此具有吸附能力');
eq(tt && tt.a, '对', '65 吸附性 判对');
tt = findT('活性炭的吸附作用比木炭还要强');
eq(tt && tt.a, '对', '65 活性炭吸附更强 判对');
tt = findT('吸附是物理变化');
eq(tt && tt.a, '对', '65 吸附是物理变化 判对');
tt = findT('每个C60分子是由60个碳原子构成的');
eq(tt && tt.a, '对', '65 C60分子 判对');
tt = findT('C60是一种化合物');
eq(tt && tt.a, '错', '65 C60是单质非化合物 判错');
tt = findT('石墨转化为金刚石需要高温、高压和催化剂');
eq(tt && tt.a, '对', '65 石墨转金刚石 判对');

/* ── 66 TRAPS 组7-8 抽查（常温稳定 / 木炭还原氧化铜） ── */
tt = findT('在常温下，碳的化学性质不活泼');
eq(tt && tt.a, '对', '66 常温稳定 判对');
tt = findT('在高温条件下，碳还能使二氧化碳转变成一氧化碳，方程式为CO2 + C =(高温)= 2CO');
eq(tt && tt.a, '对', '66 高温活泼 判对');
tt = findT('含氧化合物里的氧被夺去的反应叫做还原反应');
eq(tt && tt.a, '对', '66 还原反应定义 判对');
tt = findT('木炭还原氧化铜需要高温条件');
eq(tt && tt.a, '对', '66 木炭还原条件高温 判对');
tt = findT('木炭还原氧化铜时，试管内黑色粉末逐渐变成红色');
eq(tt && tt.a, '对', '66 木炭还原现象 判对');

/* ── 67 TRAPS 组9-10 抽查（CO2 制法 / 装置选择） ── */
tt = findT('实验室里用稀盐酸与大理石或石灰石反应制取二氧化碳');
eq(tt && tt.a, '对', '67 大理石稀盐酸 判对');
tt = findT('制取二氧化碳时可用稀硫酸代替稀盐酸');
eq(tt && tt.a, '错', '67 稀硫酸不可替代 判错');
tt = findT('制取二氧化碳时可用浓盐酸代替稀盐酸');
eq(tt && tt.a, '错', '67 浓盐酸不可用 判错');
tt = findT('二氧化碳用向上排空气法收集');
eq(tt && tt.a, '对', '67 向上排空气 判对');
tt = findT('二氧化碳可以用排水法收集');
eq(tt && tt.a, '错', '67 CO2不能排水 判错');
tt = findT('确定气体发生装置时应考虑反应物的状态和反应条件');
eq(tt && tt.a, '对', '67 发生装置因素 判对');

/* ── 68 TRAPS 组11-12 抽查（CO2 性质 / 与水石灰水） ── */
tt = findT('二氧化碳不燃烧，也不支持燃烧');
eq(tt && tt.a, '对', '68 不助燃 判对');
tt = findT('二氧化碳能使澄清石灰水变浑浊');
eq(tt && tt.a, '对', '68 石灰水变浑浊 判对');
tt = findT('在通常状况下，1体积的水约能溶解1体积的二氧化碳');
eq(tt && tt.a, '对', '68 溶解性 判对');
tt = findT('碳酸能使紫色石蕊溶液变成红色');
eq(tt && tt.a, '对', '68 石蕊变红 判对');
tt = findT('干冰升华时吸收大量的热');
eq(tt && tt.a, '对', '68 干冰升华 判对');

/* ── 69 TRAPS 组13-14 抽查（温室效应 / 一氧化碳） ── */
tt = findT('因为有了温室效应，全球平均地表温度才提高到目前适合人类生存的15摄氏度');
eq(tt && tt.a, '对', '69 温室效应适度 判对');
tt = findT('能产生温室效应的气体只有二氧化碳');
eq(tt && tt.a, '错', '69 温室气体不止CO2 判错');
tt = findT('一氧化碳是一种没有颜色、没有气味的气体');
eq(tt && tt.a, '对', '69 CO物理性质 判对');
tt = findT('一氧化碳能够燃烧，燃烧时放出大量的热，火焰呈蓝色');
eq(tt && tt.a, '对', '69 CO蓝色火焰 判对');
tt = findT('一氧化碳和木炭一样具有还原性');
eq(tt && tt.a, '对', '69 CO还原性 判对');
tt = findT('一氧化碳中毒是因为它与血红蛋白结合，使血红蛋白不能再与氧气结合');
eq(tt && tt.a, '对', '69 CO毒性机理 判对');

/* ── 70 TRAPS 组15 抽查（易混辨析） ── */
tt = findT('二氧化碳有毒，一氧化碳无毒');
eq(tt && tt.a, '错', '70 CO2有毒 判错');
tt = findT('二氧化碳不能供给呼吸，所以它有毒');
eq(tt && tt.a, '错', '70 CO2无毒不供呼吸 判错');
tt = findT('二氧化碳是无色无味的气体');
eq(tt && tt.a, '对', '70 CO2无色无味 判对');
tt = findT('二氧化碳既能使澄清石灰水变浑浊，也能使紫色石蕊溶液变红');
eq(tt && tt.a, '对', '70 石灰水与石蕊都能 判对');
tt = findT('二氧化碳和一氧化碳都能使紫色石蕊溶液变红');
eq(tt && tt.a, '错', '70 CO也使石蕊变红 判错');

/* ── 71 trapOf 三级匹配与全量自命中 ── */
const selfMiss = [];
for (const t of TR) {
  const hit = M.trapOf(t.q);
  if (!hit || NQ(hit.q) !== NQ(t.q)) selfMiss.push(t.q);
}
eq(selfMiss.length, 0, `71 全量自命中 0 失败（失败 ${selfMiss.slice(0, 3).join(' / ')}）`);
eq(M.trapOf('   '), null, '71 trapOf 纯空白 null');
let hit = M.trapOf('金刚石是天然存在的最硬的物质');
eq(hit && hit.a, '对', '71 精确命中');
hit = M.trapOf('金刚石是天然存在的最硬的');
ok(hit != null, '71 包含式命中（截短）');
hit = M.trapOf('金刚石是天然存在的最硬的物质，这一点教材写得很明确');
ok(hit != null, '71 包含式命中（加长）');

/* ── 72 Inferred 自检（正向 + 反向） ── */
const forward = [];
const backward = [];
const walk = (o, path, inFlag) => {
  if (o === null || typeof o !== 'object') return;
  if (Array.isArray(o)) {
    o.forEach((v, i) => walk(v, `${path}[${i}]`, inFlag));
    return;
  }
  const self = o.aInferredFlag === true;
  const eff = self || inFlag;
  if (self && !(typeof o.caveat === 'string' && o.caveat.length > 10)) forward.push(path);
  if ('aInferred' in o && !eff) backward.push(path);
  for (const k of Object.keys(o)) walk(o[k], `${path}.${k}`, eff);
};
for (const k of Object.keys(M)) {
  if (k === 'TRAPS') continue;
  walk(M[k], k, false);
}
eq(forward.length, 0, `72 有 flag 必须有 caveat（缺 ${forward.slice(0, 3).join(' / ')}）`);
eq(backward.length, 0, `72 有 aInferred 必须在 flag 下（越界 ${backward.slice(0, 3).join(' / ')}）`);

/* ── 汇总 ── */
console.log('通过', pass, '失败', fails.length);
if (fails.length) {
  for (const f of fails) console.log('  ✗', f);
  process.exit(1);
}
