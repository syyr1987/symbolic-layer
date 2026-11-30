/* 选必3 第4章 生物技术的安全性与伦理问题 —— 测试层
   49 板块。断言一律贴合数据实际文本，不凭记忆写。
   原则：跨常量一致性用 has，精确值用 eq；短字段用 typeof 判断，空数组合法。
*/
import * as M from './hs_biosafety.mjs';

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

/* ---------- 01 导出完整性 ---------- */
{
  const names = Object.keys(M);
  eq(names.length, 42, '01 导出总数应为 42');
  const consts = names.filter((k) => k !== 'TRAPS' && typeof M[k] !== 'function');
  const fns = names.filter((k) => typeof M[k] === 'function');
  eq(consts.length, 32, '01 常量应为 32');
  eq(fns.length, 9, '01 函数应为 9（8 业务 + trapOf）');
  for (const n of ['CHAPTER_OPENING', 'TECH_ROAD', 'SECTION1_OPENING', 'GMO_ACHIEVEMENTS', 'GMO_DEBATE',
    'RATIONAL_VIEW', 'GMO_REGULATION', 'GMO_LABELING', 'SURVEY_1', 'EVIDENCE_DIFFICULTY', 'EXERCISE_1A',
    'SECTION2_OPENING', 'CLONE_TYPES', 'CLONE_DEBATE', 'CLONE_QUESTIONS', 'CHINA_CLONE_POLICY',
    'THERAPEUTIC_CLONE_REGULATION', 'NEW_TECH_WARNING', 'DESIGN_BABY', 'ETHICS_COMMITTEE', 'EXERCISE_2A',
    'SECTION3_OPENING', 'BIO_WEAPON_TYPES', 'BIO_WEAPON_HISTORY', 'BIO_WEAPON_FEATURES', 'BIO_WEAPON_THREAT',
    'BIO_WEAPON_CONVENTION', 'BIOSAFETY_DEF', 'EXERCISE_3', 'CHAPTER_SUMMARY', 'REVIEW_4', 'BIOSAFETY_SKELETON'])
    ok(M[n] !== undefined, `01 缺常量 ${n}`);
  for (const n of ['gmoAchievementOf', 'gmoEvidenceOf', 'rationalOf', 'regulationOf', 'cloneTypeOf',
    'cloneReasonOf', 'bioWeaponOf', 'layerOf', 'trapOf'])
    eq(typeof M[n], 'function', `01 缺函数 ${n}`);
}

/* ---------- 02 章首 ---------- */
{
  const c = M.CHAPTER_OPENING;
  obj(c, '02 章首应为对象');
  eq(c.scene.length, 3, '02 三个开篇场景');
  has(pick(c.scene), '转基因的标识', '02 场景1 超市标识');
  has(pick(c.scene), '克隆人', '02 场景2 克隆人');
  has(pick(c.scene), '生物武器', '02 场景3 生物武器');
  has(c.ethics, '伦，是指人与人之间的关系', '02 伦的定义');
  has(c.ethics, '理，是道德和规则', '02 理的定义');
  has(c.ethics, '伦理特指人与人之间的道德准则', '02 伦理的定义');
  has(c.doubleEdge, '双刃剑', '02 双刃剑');
  has(c.doubleEdge, '造福人类', '02 双刃剑正面');
  has(c.doubleEdge, '潜在的危害', '02 双刃剑负面');
  has(c.chain, '媒体宣传的放大效应', '02 媒体放大效应');
  has(c.chain, '焦虑的情绪', '02 公众焦虑');
  eq(c.why.length, 4, '02 四条理由');
  has(c.why[0], '绝不能一味回避', '02 理由1 不能回避');
  has(c.why[1], '还应该对社会负责', '02 理由2 科学家对社会负责');
  has(c.why[2], '立法的基础', '02 理由3 共识→立法');
  has(c.why[3], '必须要符合自己的国情', '02 理由4 符合国情');
  has(c.key, '技术能做什么，和人应该做什么', '02 收口句');
}

/* ---------- 03 科技探索之路 ---------- */
{
  const t = M.TECH_ROAD;
  eq(t.title, '生物技术发展与社会进步', '03 标题');
  eq(t.events.length, 3, '03 三个节点（本章无年份表格）');
  eq(t.events[0].year, '1953', '03 节点1 年份');
  has(t.events[0].who, '沃森', '03 节点1 沃森');
  has(t.events[0].who, '克里克', '03 节点1 克里克');
  has(t.events[0].event, 'DNA 双螺旋结构模型', '03 节点1 双螺旋');
  has(t.events[0].event, '分子生物学时代', '03 节点1 分子生物学时代');
  has(t.events[1].year, '20 世纪 70 年代', '03 节点2 年份');
  has(t.events[1].event, '基因工程', '03 节点2 基因工程');
  has(t.events[2].year, '今天', '03 节点3 年份');
  has(t.events[2].event, '传统的生命观受到了生命科学新观念的强劲冲击', '03 节点3 生命观冲击');
  str(t.trend, '03 trend');
  has(t.key, '必然冒出来的', '03 key');
}

/* ---------- 04 本章小结 ---------- */
{
  const s = M.CHAPTER_SUMMARY;
  num(s.conceptCount, 3, '04 概念数 3');
  num(s.literacyCount, 3, '04 素养数 3');
  eq(s.concepts.length, 3, '04 三条概念');
  eq(s.literacy.length, 3, '04 三条素养');
  has(s.concepts[0], '琳琅满目', '04 概念1 产品');
  has(s.concepts[0], '安全性的关注和争论', '04 概念1 争论');
  has(s.concepts[1], '产生独立生存的新个体', '04 概念2 生殖性克隆定义');
  has(s.concepts[1], '不赞成、不允许、不支持、不接受', '04 概念2 四不原则');
  has(s.concepts[2], '致病菌、病毒和生化毒剂', '04 概念3 三类');
  has(s.concepts[2], '反对生物武器及其技术和设备的扩散', '04 概念3 反对扩散');
  has(s.literacy[0], '理性地参与', '04 素养1 理性参与');
  has(s.literacy[1], '警惕用新技术研究生殖性克隆人', '04 素养1 警惕新技术');
  has(s.literacy[2], '做好应对生物武器可能带来灾难的思想和物质准备', '04 素养3 应对准备');
  has(s.key, '收的是「态度」不是「知识」', '04 key');
}

/* ---------- 05 本章骨架 ---------- */
{
  const k = M.BIOSAFETY_SKELETON;
  eq(k.layers.length, 3, '05 三层');
  eq(k.layers[0].layer, '争议层', '05 第1层名');
  eq(k.layers[1].layer, '边界层', '05 第2层名');
  eq(k.layers[2].layer, '禁区层', '05 第3层名');
  for (const l of k.layers) {
    str(l.core, '05 每层 core');
    arr(l.techniques, '05 每层 techniques');
    arr(l.applications, '05 每层 applications');
    eq(l.techniques.length, 4, `05 ${l.layer} techniques 应 4 条`);
  }
  has(k.layers[0].core, '技术本身是中性的', '05 争议层核心 中性');
  has(k.layers[0].core, '争论的根子不在数据，在价值观', '05 争议层核心 价值观');
  has(k.layers[1].core, '是否产生独立生存的新个体', '05 边界层分界线');
  has(k.layers[2].core, '不可控', '05 禁区层核心 不可控');
  has(pick(k.layers[0].applications), '政治制度、意识形态、宗教信仰', '05 争议层 价值观来源');
  has(pick(k.layers[0].applications), '国家农业转基因生物安全委员会', '05 争议层 制度兜底');
  has(pick(k.layers[1].applications), '不得超过 14 d', '05 边界层 14 d 红线');
  has(pick(k.layers[2].applications), '1984 年加入公约', '05 禁区层 1984 加入');
  has(k.oneLine, '能争论的（转基因）', '05 oneLine 第一段');
  has(k.oneLine, '划了线的（克隆人）', '05 oneLine 第二段');
  has(k.oneLine, '划成禁区的（生物武器）', '05 oneLine 第三段');
  has(k.oneLine, '社会的容忍度越低', '05 oneLine 收口');
  has(k.thread, '凭什么说安全', '05 thread 第一问');
  has(k.thread, '凭什么区分该禁与该允许', '05 thread 第二问');
  has(k.thread, '凭什么全面禁止', '05 thread 第三问');
  has(k.key, '理由站不站得住', '05 key 本章判据');
}

/* ---------- 06 第1节节首 ---------- */
{
  const s = M.SECTION1_OPENING;
  has(s.scene, '2016 年', '06 2016 中央一号文件');
  has(s.scene, '在确保安全的基础上慎重推广', '06 慎重推广');
  has(s.plan, '「十三五」国家科技创新规划', '06 十三五规划');
  has(s.plan, '生物安全性评价技术体系', '06 评价技术体系');
  has(s.system, '与国际接轨并适合我国国情', '06 评价体系');
  has(s.system, '世界上最严格的安全评价体系之一', '06 最严格之一');
  has(s.question, '转基因产品真的存在安全性问题吗', '06 设问');
  eq(s.focus.length, 3, '06 三个焦点');
  has(pick(s.focus), '转基因成果有哪些', '06 焦点1');
  has(pick(s.focus), '争论的根子在哪里', '06 焦点2');
  has(pick(s.focus), '怎么才算理性看待', '06 焦点3');
  has(s.key, '产品该怎么评价', '06 key');
}

/* ---------- 07 转基因成果 ---------- */
{
  const g = M.GMO_ACHIEVEMENTS;
  has(g.microbe.status, '研究最早、最广泛和取得实际应用成果最多的领域', '07 微生物地位');
  eq(g.microbe.why.length, 4, '07 微生物四条原因');
  has(pick(g.microbe.why), '生理结构和遗传物质简单', '07 原因1');
  has(pick(g.microbe.why), '生长繁殖快', '07 原因2');
  has(pick(g.microbe.why), '对环境因素敏感', '07 原因3');
  has(pick(g.microbe.why), '容易进行遗传物质操作', '07 原因4');
  eq(g.microbe.cases.length, 3, '07 微生物三个案例');
  has(g.microbe.cases[0].what, '双乙酰', '07 案例1 双乙酰');
  has(g.microbe.cases[0].detail, '缩短啤酒的发酵周期', '07 案例1 缩短周期');
  has(g.microbe.cases[1].what, '氨基酸', '07 案例2 氨基酸');
  has(g.microbe.cases[2].what, '药物', '07 案例3 药物');
  has(g.microbe.market, '2014 年', '07 市场年份');
  has(g.microbe.market, '1.2 万亿元', '07 市场销售额');
  has(g.animal.growth, '生长激素基因', '07 动物 生长激素');
  has(g.animal.growth, '促生长激素释放激素基因', '07 动物 促生长激素释放激素');
  has(g.animal.virus, '抗病毒的基因', '07 动物 抗病毒');
  has(g.animal.model, '1 型糖尿病模型', '07 动物模型 糖尿病');
  has(g.animal.model, '原发性高血压模型', '07 动物模型 高血压');
  has(g.plant.traits, '抗虫、抗病、抗除草剂和耐储藏', '07 植物 四类性状');
  has(g.plant.tomato, '乙烯形成酶', '07 番茄 乙烯形成酶');
  has(g.plant.countries, '2017 年', '07 国家年份');
  has(g.plant.countries, '24 个', '07 24 个国家');
  eq(g.plant.top10.length, 10, '07 前十位 10 国');
  eq(g.plant.top10[0], '美国', '07 第1 美国');
  eq(g.plant.top10[7], '中国', '07 第8 中国');
  eq(g.plant.top10[9], '玻利维亚', '07 第10 玻利维亚');
  has(g.plant.top10Note, '1×10⁶ hm²', '07 前十位门槛');
  has(g.plant.crops, '大豆和玉米最多', '07 面积最大两类');
  has(g.plant.crops, '其次是棉花和油菜', '07 其次两类');
  has(g.plant.china, '棉花、番木瓜、水稻和玉米', '07 我国发证四作物');
  has(g.plant.china, '只有转基因棉花和番木瓜获准商业化种植', '07 我国商业化仅两种');
  has(g.plant.chinaImport, '甜菜', '07 进口证书含甜菜');
  has(g.geneFlow, 'α-淀粉酶基因', '07 基因流 α-淀粉酶');
  has(g.geneFlow, '阻断淀粉储藏使花粉失去活性', '07 基因流 机制');
  has(g.geneFlow, '防止转基因花粉的传播', '07 基因流 目的');
  has(g.key, '不能靠想象', '07 key');
}

/* ---------- 08 转基因争论 ---------- */
{
  const d = M.GMO_DEBATE;
  has(d.quote, '君子和而不同', '08 和而不同');
  has(d.quote, '不随便附和', '08 和而不同释义');
  has(d.normal, '出现激烈的争论是正常的', '08 争论正常');
  has(d.root, '政治制度、意识形态、宗教信仰', '08 差异来源');
  has(d.root, '经济发展水平、历史背景、传统文化和伦理道德观念', '08 差异来源后半');
  has(d.root, '不同的价值观取向', '08 根子在价值观');
  eq(d.sidesInferred.length, 2, '08 双方论据 2 组');
  eq(d.sidesInferred[0].points.length, 3, '08 支持方 3 条');
  eq(d.sidesInferred[1].points.length, 3, '08 反对方 3 条');
  has(d.sidesInferred[0].side, '支持方', '08 支持方标签');
  has(d.sidesInferred[1].side, '反对方', '08 反对方标签');
  has(pick(d.sidesInferred[1].points), '基因污染', '08 反对方 基因污染');
  has(d.debate.purpose, '殊途同归', '08 辩论目的');
  has(d.debate.purpose, '形成共识', '08 辩论形成共识');
  has(d.debate.way, '角色扮演', '08 辩论方式');
  has(d.debate.way, '政府官员、科学家、食品供应商和消费者', '08 四种角色');
  has(d.debate.prepare, '我国有关转基因生物研究和商品化的法规和政策', '08 准备材料');
  eq(d.debate.caution.length, 8, '08 八条注意事项');
  has(pick(d.debate.caution), '区分谣言与事实，区分事实与观点', '08 注意1');
  has(pick(d.debate.caution), '舍弃矛盾的、不充分的证据', '08 注意2');
  has(pick(d.debate.caution), '精准地运用证据', '08 注意3');
  has(pick(d.debate.caution), '排除无关因素', '08 注意4');
  has(pick(d.debate.caution), '符合逻辑的推理判断', '08 注意5');
  has(pick(d.debate.caution), '言过其实', '08 注意6');
  has(pick(d.debate.caution), '洞察对方论证的陷阱和漏洞', '08 注意7');
  has(pick(d.debate.caution), '切忌进行人身攻击', '08 注意8');
  eq(d.aInferredFlag, true, '08 Inferred 标记');
  has(d.caveat, '教材设「辩论」活动但未列双方论据', '08 caveat');
}

/* ---------- 09 理性看待 ---------- */
{
  const r = M.RATIONAL_VIEW;
  has(r.neutral, '技术本身是中性的', '09 技术中性');
  has(r.neutral, '需要经过一系列的安全性评价', '09 需评价');
  has(r.neutral, '符合相应标准后才能上市', '09 达标才上市');
  has(r.notThis, '不是人云亦云', '09 不是人云亦云');
  has(r.notThis, '诋毁科学创新、造谣惑众', '09 不是诋毁造谣');
  eq(r.three.length, 3, '09 三个落点');
  has(r.three[0], '完备的相关科学知识为基础', '09 落点1 科学知识');
  has(r.three[0], '原理和操作规程', '09 落点1 原理规程');
  has(r.three[1], '政治、经济和文化等因素的影响', '09 落点2 社会因素');
  has(r.three[2], '最重要的是', '09 落点3 用「最重要的是」强调');
  has(r.three[2], '确凿的证据和严谨的逻辑', '09 落点3 证据与逻辑');
  has(r.opinion, '导向正确了，往往有利于决策者作出正确的决策', '09 舆论正面');
  has(r.opinion, '阻碍科学技术的发展', '09 舆论负面');
  has(r.key, '空喊', '09 key');
}

/* ---------- 10 法规 ---------- */
{
  const g = M.GMO_REGULATION;
  eq(g.name, '《农业转基因生物安全管理条例》', '10 条例名');
  has(g.history, '2001 年 5 月 23 日', '10 发布日');
  has(g.history, '国务院令第 304 号', '10 304 号令');
  has(g.history, '2011 年 1 月 8 日', '10 2011 修订');
  has(g.history, '2017 年 10 月 7 日', '10 2017 修订');
  has(g.article1, '保障人体健康和动植物、微生物安全', '10 第一条目的');
  has(g.article1, '保护生态环境', '10 第一条 生态');
  has(g.article2, '研究、试验、生产、加工、经营和进口、出口活动', '10 第二条适用范围');
  has(g.article3.def, '利用基因工程技术改变基因组构成', '10 第三条定义');
  has(g.article3.def, '用于农业生产或者农产品加工', '10 第三条用途');
  eq(g.article3.scope.length, 4, '10 定义含四项');
  has(g.article3.safety, '防范农业转基因生物对人类、动植物、微生物和生态环境构成的危险', '10 安全定义');
  has(g.policy, '研究上要大胆', '10 方针 研究大胆');
  has(g.policy, '推广上要慎重', '10 方针 推广慎重');
  has(g.policy, '管理上要严格', '10 方针 管理严格');
  has(g.policy, '坚持依法监管', '10 方针 依法监管');
  eq(g.rules.length, 5, '10 五个配套办法');
  has(pick(g.rules), '安全评价管理办法', '10 办法1');
  has(pick(g.rules), '进口安全管理办法', '10 办法2');
  has(pick(g.rules), '标识管理办法', '10 办法3');
  has(pick(g.rules), '加工审批办法', '10 办法4');
  has(pick(g.rules), '进出境转基因产品检验检疫管理办法', '10 办法5');
  has(g.effect, '知情权和选择权', '10 法规效果 知情权');
  has(g.effect, '最大程度地保证了', '10 法规效果 安全性');
  has(g.committee, '国家农业转基因生物安全委员会', '10 安委会');
  has(g.committee, '权威的评价机构', '10 安委会定位');
  has(g.key, '大胆研究、慎重推广、严格管理', '10 key 九字');
}

/* ---------- 11 标识 ---------- */
{
  const g = M.GMO_LABELING;
  has(g.purpose, '规范农业转基因生物的销售行为', '11 标识目的 规范销售');
  has(g.purpose, '保护消费者的知情权', '11 标识目的 知情权');
  has(g.source, '农业转基因生物标识管理办法', '11 标识来源');
  eq(g.rules.length, 3, '11 三类标注');
  has(g.rules[0].scope, '转基因动植物', '11 第1类 范围');
  has(g.rules[0].label, '转基因 ××', '11 第1类 标注');
  has(g.rules[1].scope, '直接加工品', '11 第2类 范围');
  has(g.rules[1].label, '加工原料为转基因', '11 第2类 标注');
  has(g.rules[2].scope, '检测不出转基因成分', '11 第3类 范围');
  has(g.rules[2].label, '已不再含有转基因成分', '11 第3类 标注');
  has(g.key, '也要标', '11 key 第三条易漏');
  has(g.key, '标识保护的是知情权，不是安全性', '11 key 知情权 vs 安全性');
}

/* ---------- 12 调查活动 ---------- */
{
  const s = M.SURVEY_1;
  eq(s.title, '调查转基因产品的使用情况', '12 活动标题');
  eq(s.ask.length, 2, '12 两个问题');
  has(s.ask[0], '标识符合国家的规定吗', '12 问1 标识合规');
  has(s.ask[1], '把「非转基因」作为推销的噱头', '12 问2 非转基因噱头');
  has(s.task, '科普服务的行动计划', '12 任务');
  has(s.key, '一正一反', '12 key');
}

/* ---------- 13 证据难度 ---------- */
{
  const e = M.EVIDENCE_DIFFICULTY;
  eq(e.title, '评估获取证据的难度', '13 标题');
  has(e.question, '只有证明它是安全的，才可以食用', '13 说法1');
  has(e.question, '如果没有证据表明它不安全，就可以食用', '13 说法2');
  has(e.question, '哪个获取所需证据的难度大', '13 设问');
  has(e.aInferred, '证明「安全」比证明「不安全」难得多', '13 结论');
  has(e.aInferred, '存在性命题', '13 存在性命题');
  has(e.aInferred, '全称命题', '13 全称命题');
  has(e.aInferred, '举证责任', '13 举证责任');
  eq(e.aInferredFlag, true, '13 Inferred 标记');
  has(e.caveat, '教材设此思考题但未给参考答案', '13 caveat');
  has(e.key, '谁举证', '13 key');
}

/* ---------- 14 第1节练习 ---------- */
{
  const x = M.EXERCISE_1A;
  ok(Array.isArray(x.concept.judge), '14 判断题应为数组');
  eq(x.concept.judge.length, 0, '14 本节判断题为空（OCR 未提供）');
  eq(x.concept.choice.length, 2, '14 两道选择题');
  has(x.concept.choice[0].q, '不属于理性看待转基因技术的是', '14 第1题题干');
  eq(x.concept.choice[0].options.length, 4, '14 第1题四选项');
  has(pick(x.concept.choice[0].options), '确凿的证据和严谨的逻辑', '14 第1题 A');
  has(pick(x.concept.choice[0].options), '制定相关的技术规程', '14 第1题 B');
  has(pick(x.concept.choice[0].options), '减少农业转基因技术的研发', '14 第1题 C');
  has(pick(x.concept.choice[0].options), '原理和操作规程', '14 第1题 D');
  eq(x.concept.choice[0].a, 'C', '14 第1题答案 C');
  has(x.concept.choice[0].why, '直接否定技术本身', '14 第1题解析');
  has(x.concept.choice[0].caveat, 'OCR 双栏混排', '14 第1题 caveat');
  has(x.concept.choice[1].q, '采取的措施不包括', '14 第2题题干');
  eq(x.concept.choice[1].a, '报疑', '14 第2题报疑');
  has(pick(x.concept.choice[1].options), 'OCR 缺失', '14 第2题 C 缺失标注');
  has(x.concept.choice[1].caveat, '只报疑', '14 第2题 caveat');
  eq(x.extend.length, 1, '14 一道拓展题');
  has(x.extend[0].q, '转基因甜玉米的甜度非常高', '14 拓展 甜玉米');
  has(x.extend[0].q, '彩椒、紫薯', '14 拓展 彩椒紫薯');
  has(x.extend[0].q, '凡是害虫喜欢吃的作物都是非转基因的', '14 拓展 害虫判据');
  has(x.extend[0].aInferred, '三条都不可靠', '14 拓展 结论');
  has(x.extend[0].aInferred, '充分条件', '14 拓展 充分条件错误');
  eq(x.extend[0].aInferredFlag, true, '14 拓展 Inferred 标记');
  has(x.extend[0].caveat, '未给参考答案', '14 拓展 caveat');
  has(x.key, '一体两面', '14 key');
}

/* ---------- 15 第2节节首 ---------- */
{
  const s = M.SECTION2_OPENING;
  has(s.scene, '1978 年', '15 1978 年');
  has(s.scene, '《克隆人》', '15 书名');
  has(s.scene, 'In his Image: THE CLONING OF A MAN', '15 英文原名');
  has(s.scene, '体细胞核移植到一枚去核的卵母细胞', '15 核移植');
  has(s.scene, '富商', '15 富商');
  has(s.real, '克隆羊多莉', '15 多莉');
  has(s.real, '理论上可以用在人的身上', '15 理论可用于人');
  has(s.real, '舆论哗然', '15 舆论哗然');
  eq(s.question.length, 2, '15 两个设问');
  has(s.question[0], '克隆人可能会面临哪些伦理问题', '15 问1 伦理问题');
  has(s.question[1], '如果科学家要克隆的人是你，你愿意吗', '15 问2 换位');
  has(s.key, '不再是想象', '15 key');
}

/* ---------- 16 克隆类型 ---------- */
{
  const c = M.CLONE_TYPES;
  eq(c.reproductive.name, '生殖性克隆', '16 生殖性克隆名');
  eq(c.reproductive.def, '通过克隆技术产生独立生存的新个体。', '16 生殖性克隆定义');
  has(c.reproductive.china, '禁止', '16 生殖性克隆我国态度');
  has(c.reproductive.china, '四不原则', '16 生殖性克隆四不');
  eq(c.therapeutic.name, '治疗性克隆', '16 治疗性克隆名');
  has(c.therapeutic.def, '产生特定的细胞、组织和器官', '16 治疗性克隆定义 产物');
  has(c.therapeutic.def, '修复或替代受损的细胞、组织和器官', '16 治疗性克隆定义 用途');
  has(c.therapeutic.def, '达到治疗疾病的目的', '16 治疗性克隆定义 目的');
  has(c.therapeutic.china, '允许但严格监管', '16 治疗性克隆我国态度');
  has(c.therapeutic.china, '有效监控和严格审查', '16 治疗性克隆监管');
  has(c.same, '两者都涉及体细胞核移植技术', '16 相同点');
  has(c.diff, '是否产生独立生存的新个体', '16 分界线');
  has(c.key, '判断标准不是技术，是产物', '16 key');
}

/* ---------- 17 克隆人伦理争论 ---------- */
{
  const d = M.CLONE_DEBATE;
  eq(d.pro.length, 2, '17 支持方 2 条');
  has(d.pro[0], '既然是科学，那就有它自己内在的发展规律', '17 支持方 科研规律');
  has(d.pro[1], '人的观念是可以改变的', '17 支持方 观念可变');
  eq(d.con.length, 3, '17 反对方 3 条');
  eq(d.con[0].who, '伦理学家', '17 反对方1 伦理学家');
  has(d.con[0].point, '有违人类尊严', '17 反对方1 尊严');
  has(d.con[0].point, '强制一个人共享另一个人的 DNA', '17 反对方1 共享 DNA');
  eq(d.con[0].type, '尊严', '17 反对方1 类型');
  has(d.con[1].point, '在心理上和社会地位上都不健全的人', '17 反对方2 不健全');
  has(d.con[1].point, '克隆技术的滥用', '17 反对方2 滥用');
  eq(d.con[1].type, '伦理', '17 反对方2 类型');
  eq(d.con[2].who, '生物学家', '17 反对方3 生物学家');
  eq(d.con[2].point, '克隆技术还不成熟。', '17 反对方3 技术不成熟');
  eq(d.con[2].type, '技术', '17 反对方3 类型');
  eq(d.con[2].evidence.length, 4, '17 技术不成熟四条证据');
  has(d.con[2].evidence[0], '数百枚卵', '17 证据1 数百枚卵');
  has(d.con[2].evidence[1], '着床率低、流产率高、胎儿畸形率高', '17 证据2 三高');
  has(d.con[2].evidence[2], '多莉在 7 岁时', '17 证据3 多莉 7 岁');
  has(d.con[2].evidence[2], '寿命为 10〜15 年', '17 证据3 绵羊寿命');
  has(d.con[2].evidence[3], '背道而驰', '17 证据4 与伦理背道而驰');
  has(d.dignity, '目前没有统一的答案', '17 尊严无统一定义');
  has(d.dignity, '生命是自然赋予人类去雕琢的宝石', '17 哲学家观点');
  has(d.dignity, '人格的不可侵犯', '17 尊严标志');
  has(d.key, '价值判断可以争论，事实判断可以改进', '17 key');
}

/* ---------- 18 克隆人问题 ---------- */
{
  const q = M.CLONE_QUESTIONS;
  has(q.title, '假如克隆人来了', '18 标题');
  eq(q.questions.length, 4, '18 四问');
  has(q.questions[0], '细胞核供体之间是什么关系', '18 问1 关系');
  has(q.questions[1], '心理健康有什么影响', '18 问2 心理');
  has(q.questions[2], '强制克隆人作为器官移植的供体', '18 问3 器官供体');
  has(q.questions[3], '还可能带来哪些伦理问题', '18 问4 其他');
  has(q.aInferred, '同卵双胞胎', '18 答1 同卵双胞胎式');
  has(q.aInferred, '身份认同危机', '18 答2 身份认同');
  has(q.aInferred, '人不能被当作手段', '18 答3 人是目的');
  has(q.aInferred, '基因多样性下降', '18 答4 多样性');
  eq(q.aInferredFlag, true, '18 Inferred 标记');
  has(q.caveat, '未给参考答案', '18 caveat');
  has(q.key, '第一问是「关系」', '18 key 落点1 关系');
  has(q.key, '第二问是「心理」', '18 key 落点2 心理');
  has(q.key, '第三问是「权利」', '18 key 落点3 权利');
  has(q.key, '第四问是「社会」', '18 key 落点4 社会');
}

/* ---------- 19 我国禁令 ---------- */
{
  const p = M.CHINA_CLONE_POLICY;
  has(p.meeting, '2002 年 2 月和 9 月', '19 会议时间');
  has(p.meeting, '《禁止生殖性克隆人国际公约》', '19 公约名');
  has(p.meeting, '坚决反对克隆人', '19 坚决反对');
  eq(p.fourNo.length, 4, '19 四不原则 4 条');
  eq(p.fourNo[0], '不赞成', '19 不赞成');
  eq(p.fourNo[1], '不允许', '19 不允许');
  eq(p.fourNo[2], '不支持', '19 不支持');
  eq(p.fourNo[3], '不接受', '19 不接受');
  eq(p.fourNoFull, '不赞成、不允许、不支持、不接受任何生殖性克隆人实验。', '19 四不完整表述');
  eq(p.reasons.length, 6, '19 六条理由');
  has(p.reasons[0], '没有「父母」', '19 理由1 无父母');
  has(p.reasons[0], '心理上受到伤害', '19 理由1 心理伤害');
  has(p.reasons[1], '严重生理缺陷', '19 理由2 生理缺陷');
  has(p.reasons[2], '家庭地位难以认定', '19 理由3 家庭地位');
  has(p.reasons[2], '人伦关系消亡', '19 理由3 人伦消亡');
  has(p.reasons[3], '婚姻、家庭和两性关系', '19 理由4 婚姻家庭');
  has(p.reasons[4], '对人类尊严的侵犯', '19 理由5 尊严');
  has(p.reasons[5], '基因多样性的天然属性', '19 理由6 基因多样性');
  has(p.reasons[5], '不利于人类的生存和进化', '19 理由6 生存进化');
  has(p.key, '个体', '19 key 个体层');
  has(p.key, '家庭', '19 key 家庭层');
  has(p.key, '人类', '19 key 人类层');
}

/* ---------- 20 治疗性克隆监管 ---------- */
{
  const t = M.THERAPEUTIC_CLONE_REGULATION;
  has(t.stance, '同样重视治疗性克隆所涉及的伦理问题', '20 立场');
  has(t.stance, '有效监控和严格审查', '20 监控审查');
  eq(t.assist.length, 3, '20 辅助生殖三部规章');
  has(pick(t.assist), '《人类辅助生殖技术管理办法》', '20 规章1');
  has(pick(t.assist), '《人类辅助生殖技术规范》', '20 规章2');
  has(pick(t.assist), '《人类辅助生殖技术和人类精子库伦理原则》', '20 规章3');
  eq(t.stem.length, 2, '20 干细胞两部规章');
  has(pick(t.stem), '《人胚胎干细胞研究伦理指导原则》', '20 干细胞规章1');
  has(pick(t.stem), '《干细胞临床研究管理办法（试行）》', '20 干细胞规章2');
  has(t.rule14, '不得超过 14 d', '20 14 d 红线');
  has(t.rule14, '自受精或核移植开始', '20 起算点');
  has(t.rule14, '不得将这样获得的已用于研究的人囊胚植入人或任何其他动物的生殖系统', '20 不得植入');
  has(t.purpose, '尊重国际公认的生命伦理准则', '20 立法目的');
  has(t.key, '唯一一个具体数字型伦理红线', '20 key');
}

/* ---------- 21 新技术警示 ---------- */
{
  const n = M.NEW_TECH_WARNING;
  has(n.ipsHuman, '4 种转录因子', '21 转录因子 4 种');
  has(n.ipsHuman, '成纤维细胞', '21 成纤维细胞');
  has(n.ipsHuman, '4 种小分子化合物', '21 小分子 4 种');
  has(n.ipsHuman, '化学诱导多能干细胞', '21 化学诱导多能干细胞');
  has(n.ipsAdvantage, '致癌风险', '21 避免致癌风险');
  has(n.ipsRisk, '克隆出了活体小鼠', '21 iPS 克隆小鼠');
  has(n.ipsRisk, '换成人的 iPS 细胞，不就可以克隆人了吗', '21 iPS 换人就克隆人');
  has(n.genomeProject, '2016 年', '21 基因组编写计划年份');
  has(n.genomeProject, '人类基因组编写计划', '21 计划名');
  has(n.genomeProject, '用于移植的人体器官', '21 支持者理由');
  has(n.genomeWorry, '「无父母」人类', '21 无父母人类');
  has(n.genomeWorry, '拥有相同基因组的「克隆人」', '21 相同基因组克隆人');
  has(n.otherIssue, '「设计试管婴儿」的伦理问题', '21 设计试管婴儿');
  has(n.key, '管得住「今天的技术」，管不住「明天的路径」', '21 key');
}

/* ---------- 22 设计试管婴儿 ---------- */
{
  const d = M.DESIGN_BABY;
  has(d.story, '19 岁', '22 患者 19 岁');
  has(d.story, '白血病', '22 白血病');
  has(d.story, '骨髓配型并不适合她', '22 哥哥配型不合');
  has(d.story, '植入前对胚胎进行遗传学诊断', '22 植入前遗传学诊断');
  has(d.story, '出生 2 个月后', '22 出生 2 个月');
  has(d.story, '造血干细胞', '22 造血干细胞');
  has(d.diff, '目的是「能生孩子」', '22 区别 试管婴儿目的');
  has(d.diff, '目的是「选出一个特定配型的胚胎」', '22 区别 设计试管婴儿目的');
  has(d.diff, '前者解决生育，后者解决配型', '22 区别 一句话');
  has(d.ethics, '工具', '22 伦理 工具化');
  has(d.ethics, '设计完美婴儿', '22 伦理 滑坡');
  has(d.marrow, '并不会对婴儿的健康造成损伤', '22 骨髓无害');
  has(d.marrow, '也不会给捐献者的身体健康造成损伤', '22 骨髓无害 捐献者');
  has(d.marrowWhy, '自我更新能力', '22 机制 自我更新');
  has(d.perfect, '2015 年', '22 设计完美婴儿年份');
  has(d.perfect, '基因组编辑技术', '22 基因组编辑');
  eq(d.aInferredFlag, true, '22 Inferred 标记');
  has(d.caveat, '三字段教材只设问未给参考答案', '22 caveat');
  has(d.key, '为了救一个已经存在的孩子', '22 key');
}

/* ---------- 23 伦理委员会 ---------- */
{
  const e = M.ETHICS_COMMITTEE;
  has(e.national, '国家医学伦理专家委员会', '23 国家级');
  has(e.national, '重大伦理问题', '23 国家级职责');
  has(e.local, '保护受试者的合法权益', '23 机构级 保护权益');
  has(e.local, '维护受试者的尊严', '23 机构级 尊严');
  has(e.local, '进行伦理审查', '23 机构级 审查');
  has(e.memberRule, '人数至少为 7 人', '23 至少 7 人');
  has(e.memberRule, '应当有不同性别的委员', '23 不同性别');
  has(e.memberRule, '少数民族地区应当考虑少数民族委员', '23 少数民族');
  has(e.memberRule, '非本机构的社会人士', '23 非本机构社会人士');
  has(e.example.title, '以人干细胞研究为例', '23 示例标题');
  has(e.example.size, '7〜9 名', '23 示例 7〜9 名');
  has(e.example.size, '自愿原则', '23 示例 自愿原则');
  eq(e.example.seats.length, 5, '23 五类席位');
  has(pick(e.example.seats), '本专业人员', '23 席位1 本专业');
  has(pick(e.example.seats), '相关专业人员', '23 席位2 相关专业');
  has(pick(e.example.seats), '法学专业人员', '23 席位3 法学');
  has(pick(e.example.seats), '伦理学专业人员', '23 席位4 伦理学');
  has(pick(e.example.seats), '非本机构的社会人士', '23 席位5 社会人士');
  eq(e.ask.length, 2, '23 两个设问');
  has(e.aInferred, '五种视角', '23 推理 五种视角');
  has(e.aInferred, '少任何一类，审查都会偏', '23 推理 缺一即偏');
  eq(e.aInferredFlag, true, '23 Inferred 标记');
  has(e.caveat, '未给参考答案', '23 caveat');
  has(e.key, '避免自己审自己', '23 key 非本机构');
}

/* ---------- 24 第2节练习 ---------- */
{
  const x = M.EXERCISE_2A;
  ok(Array.isArray(x.concept.judge), '24 判断题应为数组');
  eq(x.concept.judge.length, 0, '24 本节判断题为空');
  eq(x.concept.choice.length, 2, '24 两道选择题');
  has(x.concept.choice[0].q, '下列相关叙述错误的是', '24 第1题题干');
  eq(x.concept.choice[0].options.length, 4, '24 第1题四选项');
  has(pick(x.concept.choice[0].options), '两者都涉及体细胞核移植技术', '24 第1题 A');
  has(pick(x.concept.choice[0].options), '后者不会面临伦理问题', '24 第1题 C');
  eq(x.concept.choice[0].a, 'C', '24 第1题答案 C');
  has(x.concept.choice[0].why, '同样面临伦理问题', '24 第1题解析');
  has(x.concept.choice[1].q, '有关生殖性克隆人的叙述，正确的是', '24 第2题题干');
  eq(x.concept.choice[1].a, 'D', '24 第2题答案 D');
  has(pick(x.concept.choice[1].options), '我国允许生殖性克隆动物，但禁止生殖性克隆人', '24 第2题 D');
  has(x.concept.choice[1].why, '重组 DNA 技术', '24 第2题解析 重组 DNA');
  eq(x.extend.length, 1, '24 一道拓展题');
  has(x.extend[0].q, '人猪嵌合体胚胎', '24 拓展 人猪嵌合体');
  has(x.extend[0].q, '3〜4 周', '24 拓展 3〜4 周');
  has(x.extend[0].aInferred, '器官原基开始形成', '24 拓展 答1');
  has(x.extend[0].aInferred, '物种界限', '24 拓展 答2');
  has(x.extend[0].aInferred, '应当受法律约束而非彻底禁止', '24 拓展 答3');
  eq(x.extend[0].aInferredFlag, true, '24 拓展 Inferred 标记');
  has(x.extend[0].caveat, '教材未说明', '24 拓展 caveat');
  has(x.key, '后者的难度比前者高一个量级', '24 key');
}

/* ---------- 25 第3节节首 ---------- */
{
  const s = M.SECTION3_OPENING;
  has(s.scene, '2001 年秋', '25 2001 年秋');
  has(s.scene, '炭疽杆菌粉末', '25 炭疽粉末');
  has(s.scene, '两名参议员', '25 参议员');
  has(s.scene, '至少 22 人被感染', '25 22 人感染');
  has(s.scene, '5 人死亡', '25 5 人死亡');
  has(s.quote, '武器级', '25 武器级');
  has(s.quote, '莫名的恐慌', '25 恐慌');
  has(s.question, '为什么生物武器让人恐慌', '25 设问');
  has(s.key, '不成比例', '25 key');
}

/* ---------- 26 生物武器种类 ---------- */
{
  const b = M.BIO_WEAPON_TYPES;
  has(b.def, '致病菌类、病毒类和生化毒剂类', '26 三类');
  eq(b.examples.length, 4, '26 四个例子');
  eq(b.examples[0], '天花病毒', '26 天花病毒');
  eq(b.examples[1], '波特淋菌', '26 波特淋菌');
  eq(b.examples[2], '霍乱弧菌', '26 霍乱弧菌');
  eq(b.examples[3], '炭疽杆菌', '26 炭疽杆菌');
  eq(b.features.length, 2, '26 两个特点');
  eq(b.features[0], '致病能力强', '26 特点1');
  eq(b.features[1], '攻击范围广', '26 特点2');
  has(b.spread, '食物、生活必需品和带菌昆虫', '26 散布途径');
  has(b.entry, '呼吸道、消化道和皮肤', '26 侵入途径');
  has(b.entry, '也能大量损害植物', '26 损害植物');
  has(b.key, '同一个条件', '26 key');
}

/* ---------- 27 生物武器历史 ---------- */
{
  const h = M.BIO_WEAPON_HISTORY;
  has(h.japan.unit, '731 部队', '27 731 部队');
  has(h.japan.unit, '100 部队', '27 100 部队');
  has(h.japan.what, '几十座细菌武器工厂', '27 细菌武器工厂');
  has(h.japan.what, '鼠疫、霍乱、伤寒和炭疽', '27 培养病原体');
  has(h.japan.experiment, '数千名中国人做实验', '27 人体实验');
  has(h.japan.use, '20 多个地区', '27 20 多个地区');
  has(h.japan.use, '几十万老百姓死亡', '27 几十万死亡');
  has(h.japan.surrender, '把培养的细菌释放出来', '27 投降时释放细菌');
  has(h.japan.surrender, '传染病大流行', '27 传染病大流行');
  has(h.japan.condemn, '国际舆论的一致谴责', '27 国际谴责');
  has(h.usa.origin, '在日本细菌战战犯的帮助下', '27 美国获细菌武器');
  has(h.usa.smallpox, '1950 年 12 月至 1951 年 1 月', '27 天花时间');
  has(h.usa.smallpox, '约 3 500 人患上天花', '27 3500 人');
  has(h.usa.smallpox, '约 350 人死亡', '27 350 人死亡');
  has(h.usa.bomb, '1952 年初', '27 细菌弹时间');
  has(h.usa.bomb, '苍蝇、跳蚤等昆虫', '27 带菌昆虫');
  has(h.usa.bomb, '10 多种致病菌', '27 10 多种致病菌');
  has(h.usa.expand, '抚顺、安东、凤城、宽甸和临江', '27 细菌战扩大五地');
  has(h.usa.resist, '才避免了军民的重大伤亡', '27 志愿军应对');
  has(h.usa.resist, '反人类罪行', '27 控诉反人类罪行');
  has(h.legacy, '浙江等地', '27 浙江受害者');
  has(h.legacy, '烂脚病', '27 烂脚病');
  has(h.key, '已经发生过的事实', '27 key');
}

/* ---------- 28 生物武器特点 ---------- */
{
  const f = M.BIO_WEAPON_FEATURES;
  eq(f.title, '生物武器危害的特点', '28 标题');
  eq(f.ask.length, 4, '28 四问');
  has(f.ask[0], '从传播的角度来看', '28 问1 传播角度');
  has(f.ask[1], '本质差别', '28 问2 本质差别');
  has(f.ask[2], '杀伤力一定大于常规武器吗', '28 问3 反问杀伤力');
  has(f.ask[3], '禁止研发生物武器而不禁止研发常规武器', '28 问4 为何单禁生物武器');
  eq(f.aInferred.length, 4, '28 四答');
  has(f.aInferred[0], '点打击', '28 答1 点打击');
  has(f.aInferred[0], '面扩散', '28 答1 面扩散');
  has(f.aInferred[1], '活的、会繁殖的、会变异的', '28 答2 三属性');
  has(f.aInferred[2], '不一定', '28 答3 不一定');
  has(f.aInferred[2], '不可控、可自我放大、敌我不分', '28 答3 三属性');
  has(f.aInferred[3], '病原体不认国界、不认敌我', '28 答4 不认国界');
  eq(f.aInferredFlag, true, '28 Inferred 标记');
  has(f.caveat, '未给参考答案', '28 caveat');
  has(f.key, '纠正直觉', '28 key');
}

/* ---------- 29 生物武器威胁 ---------- */
{
  const t = M.BIO_WEAPON_THREAT;
  has(t.stock, '炭疽杆菌', '29 储存炭疽');
  has(t.stock, '致死率极高', '29 致死率极高');
  has(t.smallpox, '1980 年', '29 1980 消灭天花');
  has(t.smallpox, '某些国家至今仍然保存着天花病毒毒株', '29 仍保存毒株');
  has(t.smallpox, '年轻人普遍都没有接种天花疫苗', '29 未接种疫苗');
  has(t.smallpox, '后果将不堪设想', '29 后果不堪设想');
  has(t.terror, '相对容易获得', '29 容易获得');
  has(t.terror, '便于携带和施放', '29 便于携带施放');
  has(t.gm.premise, '制造各种新型的致病菌成为可能', '29 新型致病菌可能');
  has(t.gm.why, '人类从来没有接触过', '29 从未接触');
  has(t.gm.why, '无药可医', '29 无药可医');
  has(t.gm.why, '不战而胜', '29 不战而胜');
  eq(t.gm.cases.length, 4, '29 四个转基因案例');
  has(t.gm.cases[0], '鼠痘病毒', '29 案例1 鼠痘');
  has(t.gm.cases[0], '必死无疑', '29 案例1 必死无疑');
  has(t.gm.cases[1], '蜡状杆菌', '29 案例2 蜡状杆菌');
  has(t.gm.cases[1], '像炭疽杆菌一样', '29 案例2 伪装炭疽');
  has(t.gm.cases[2], '生物毒素分子的基因与流感病毒的基因拼接', '29 案例3 毒素拼流感');
  has(t.gm.cases[2], '批量生产', '29 案例3 批量生产');
  has(t.gm.cases[3], '具有某种易感基因的民族', '29 案例4 定向民族');
  has(t.gm.cases[3], '施放国的人却不易感染', '29 案例4 施放国不易感');
  has(t.key, '绕开现有防御', '29 key');
}

/* ---------- 30 公约与立场 ---------- */
{
  const c = M.BIO_WEAPON_CONVENTION;
  has(c.name, '禁止发展、生产、储存细菌（生物）及毒素武器和销毁此种武器公约', '30 公约全称');
  eq(c.short, '《禁止生物武器公约》', '30 公约简称');
  has(c.sign, '1972 年 4 月', '30 签署时间');
  has(c.sign, '苏联、美国、英国', '30 签署三国');
  has(c.effect, '1975 年 3 月生效', '30 生效时间');
  has(c.china, '1984 年 11 月', '30 我国加入时间');
  has(c.joint, '1998 年 6 月', '30 联合声明时间');
  has(c.joint, '不发展、不生产、不储存生物武器', '30 三不');
  has(c.joint, '反对生物武器及其技术和设备的扩散', '30 反对扩散');
  has(c.un, '2010 年', '30 联大年份');
  has(c.un, '第 65 届联合国大会', '30 第 65 届');
  has(c.un, '支持不断加强公约的约束力', '30 加强约束力');
  has(c.un, '全面禁止和彻底销毁生物武器', '30 全面禁止彻底销毁');
  has(c.wish, '共同期望', '30 共同期望');
  has(c.key, '承诺的范围是逐层扩大的', '30 key');
}

/* ---------- 31 生物安全定义 ---------- */
{
  const d = M.BIOSAFETY_DEF;
  eq(d.title, '生物安全', '31 标题');
  has(d.def, '有效防范和应对危险生物因子及相关因素威胁', '31 分句1 防范能力');
  has(d.def, '生物技术能够稳定健康发展', '31 分句2 技术发展');
  has(d.def, '人民生命健康和生态系统相对处于没有危险和不受威胁的状态', '31 分句3 人民与生态');
  has(d.def, '维护国家安全和持续发展的能力', '31 分句4 国家安全');
  has(d.port, '核放射性物质、生物战剂、化学毒剂', '31 口岸三类有害因子');
  has(d.port, '国门生物安全', '31 国门生物安全');
  has(d.key, '四个分句', '31 key 四分句');
}

/* ---------- 32 第3节练习 ---------- */
{
  const x = M.EXERCISE_3;
  ok(Array.isArray(x.concept.judge), '32 判断题应为数组');
  eq(x.concept.judge.length, 0, '32 本节判断题为空');
  eq(x.concept.choice.length, 2, '32 两道选择题');
  has(x.concept.choice[0].q, '不太可能用于制造生物武器的是', '32 第1题题干');
  eq(x.concept.choice[0].a, '报疑', '32 第1题报疑');
  has(pick(x.concept.choice[0].options), 'OCR 缺失', '32 第1题选项全缺标注');
  has(x.concept.choice[0].caveat, '只报疑，不判对错', '32 第1题 caveat');
  has(x.concept.choice[1].q, '原因不包括', '32 第2题题干');
  eq(x.concept.choice[1].options.length, 4, '32 第2题四选项');
  eq(x.concept.choice[1].a, 'A', '32 第2题答案 A');
  has(pick(x.concept.choice[1].options), '人体不会对它们产生免疫反应', '32 第2题 A');
  has(x.concept.choice[1].why, '表述过于绝对', '32 第2题解析');
  has(x.concept.choice[1].why, '缺少特异性免疫记忆', '32 第2题解析 免疫记忆');
  eq(x.extend.length, 1, '32 一道拓展题');
  has(x.extend[0].q, 'X 疾病（Disease X）', '32 拓展 X 疾病');
  has(x.extend[0].q, '2018 年世界卫生组织', '32 拓展 2018 WHO');
  has(x.extend[0].aInferred, '动物源性病原体跨物种传播', '32 拓展 答1');
  has(x.extend[0].aInferred, '实验室泄漏', '32 拓展 答1 实验室');
  has(x.extend[0].aInferred, '医疗系统崩溃', '32 拓展 答2');
  has(x.extend[0].aInferred, '高等级生物安全实验室', '32 拓展 答3');
  eq(x.extend[0].aInferredFlag, true, '32 拓展 Inferred 标记');
  has(x.key, '考的是思路是否成体系', '32 key');
}

/* ---------- 33 复习与提高 ---------- */
{
  const r = M.REVIEW_4;
  eq(r.nonChoice.length, 4, '33 四道非选择题');
  ok(Array.isArray(r.choice), '33 选择题应为数组');
  eq(r.choice.length, 0, '33 选择题为空（OCR 未提供）');
  has(r.nonChoice[0].q, '291 种', '33 第1题 291 种番薯');
  has(r.nonChoice[0].q, '农杆菌', '33 第1题 农杆菌');
  has(r.nonChoice[0].q, '近缘野生种中却没有发现', '33 第1题 野生种无');
  has(r.nonChoice[0].aInferred, '天然转基因作物', '33 第1题答 天然转基因');
  has(r.nonChoice[0].aInferred, '没有对照、没有剂量、没有追踪', '33 第1题答 局限');
  has(r.nonChoice[1].q, '乳腺上皮细胞', '33 第2题 乳腺上皮细胞');
  has(r.nonChoice[1].q, '1/13', '33 第2题 1/13');
  has(r.nonChoice[1].q, '4/10', '33 第2题 4/10');
  has(r.nonChoice[1].q, '14/27', '33 第2题 14/27');
  has(r.nonChoice[1].aInferred, '51.9%', '33 第2题答 51.9%');
  has(r.nonChoice[1].aInferred, '7.7%', '33 第2题答 7.7%');
  has(r.nonChoice[1].aInferred, '全能性', '33 第2题答 全能性');
  has(r.nonChoice[1].caveat, 'OCR 缺失', '33 第2题 caveat 表格首行');
  has(r.nonChoice[2].q, 'MYBPC3', '33 第3题 MYBPC3');
  has(r.nonChoice[2].q, '肥厚型心肌病', '33 第3题 肥厚型心肌病');
  has(r.nonChoice[2].aInferred, '生殖系编辑不可逆', '33 第3题答 生殖系不可逆');
  has(r.nonChoice[2].aInferred, '设计婴儿', '33 第3题答 设计婴儿');
  has(r.nonChoice[2].aInferred, '脱靶效应', '33 第3题答 脱靶');
  has(r.nonChoice[3].q, '1918 年', '33 第4题 1918');
  has(r.nonChoice[3].q, '39 000 倍', '33 第4题 39000 倍');
  has(r.nonChoice[3].q, '至少 2 000 万人丧生', '33 第4题 2000 万人');
  has(r.nonChoice[3].aInferred, '两用性研究', '33 第4题答 两用性研究');
  has(r.nonChoice[3].aInferred, '风险可控', '33 第4题答 风险可控');
  for (let i = 0; i < 4; i++) {
    eq(r.nonChoice[i].aInferredFlag, true, `33 第${i + 1}题 Inferred 标记`);
    has(r.nonChoice[i].caveat, '未给参考答案', `33 第${i + 1}题 caveat`);
  }
  has(r.key, '凭什么判断', '33 key');
}

/* ---------- 34 gmoAchievementOf ---------- */
{
  const f = M.gmoAchievementOf;
  eq(f(''), null, '34 空输入 → null');
  eq(f(null), null, '34 null → null');
  eq(f(undefined), null, '34 undefined → null');
  eq(f('   '), null, '34 纯空白 → null');
  const r1 = f('基因工程菌生产氨基酸');
  eq(r1.领域, '微生物', '34 微生物 领域');
  has(r1.内容, '研究最早、最广泛和取得实际应用成果最多的领域', '34 微生物 内容');
  has(r1.实例, '双乙酰', '34 微生物 实例');
  eq(Object.keys(r1).length, 4, '34 微生物 匹配时为 4 个业务字段');
  ok(!('说明' in r1), '34 匹配时不含 说明 键');
  eq(f('抗虫棉').领域, '植物', '34 植物 领域');
  eq(f('转基因耐储藏番茄').领域, '植物', '34 植物 番茄');
  eq(f('转基因小鼠糖尿病模型').领域, '动物', '34 动物 领域');
  eq(f('转基因家畜').领域, '动物', '34 动物 家畜');
  eq(f('啤酒酵母').领域, '微生物', '34 微生物 裸实体名酵母');
  const r5 = f('本章完全无关的描述内容');
  eq(Object.keys(r5).length, 5, '34 未匹配 5 键');
  eq([r5.领域, r5.内容, r5.实例, r5.判据].filter((v) => v === null).length, 4, '34 未匹配 4 字段全 null');
  str(r5.说明, '34 未匹配 说明');
}

/* ---------- 35 gmoEvidenceOf ---------- */
{
  const f = M.gmoEvidenceOf;
  eq(f(''), null, '35 空输入 → null');
  eq(f('  '), null, '35 纯空白 → null');
  eq(f('转基因食品可能引起过敏').类别, '食品安全', '35 食品安全');
  has(f('转基因食品可能引起过敏').落点, '致敏', '35 食品安全 落点');
  eq(f('外源基因通过花粉传播造成基因污染').类别, '生态安全', '35 生态安全');
  has(f('外源基因通过花粉传播造成基因污染').落点, '近缘野生种', '35 生态安全 落点');
  eq(f('转基因作物会破坏生物多样性').类别, '生态安全', '35 生物多样性归生态');
  eq(f('颜色不同的都是转基因').类别, '伪科学谣言', '35 伪科学谣言');
  has(f('颜色不同的都是转基因').判断, '不成立', '35 谣言 判断');
  eq(f('消费者有知情权和选择权').类别, '社会伦理', '35 社会伦理');
  has(f('消费者有知情权和选择权').判断, '标识制度', '35 社会伦理 判断');
  const r = f('这是一个与本章无关的描述内容');
  eq(Object.keys(r).length, 5, '35 未匹配 5 键');
  eq([r.类别, r.落点, r.判断, r.判据].filter((v) => v === null).length, 4, '35 未匹配 4 字段全 null');
}

/* ---------- 36 rationalOf ---------- */
{
  const f = M.rationalOf;
  eq(f(''), null, '36 空输入 → null');
  eq(f('   '), null, '36 纯空白 → null');
  eq(f('要靠确凿的证据和严谨的逻辑').是否理性, '理性', '36 理性 证据逻辑');
  eq(f('看到政治经济文化因素的影响').是否理性, '理性', '36 理性 社会因素');
  eq(f('人云亦云').是否理性, '不理性', '36 不理性 人云亦云');
  eq(f('诋毁科学创新').是否理性, '不理性', '36 不理性 诋毁');
  eq(f('减少农业转基因技术的研发').是否理性, '不理性', '36 不理性 减少研发');
  has(f('要靠确凿的证据和严谨的逻辑').依据, '三个落点', '36 理性 依据');
  has(f('诋毁科学创新').依据, '不是诋毁科学创新', '36 不理性 依据');
  const r = f('这是一个与本章无关的描述内容');
  eq(Object.keys(r).length, 5, '36 未匹配 5 键');
  eq([r.做法, r.是否理性, r.依据, r.判据].filter((v) => v === null).length, 4, '36 未匹配 4 字段全 null');
}

/* ---------- 37 regulationOf ---------- */
{
  const f = M.regulationOf;
  eq(f(''), null, '37 空输入 → null');
  eq(f('  '), null, '37 纯空白 → null');
  eq(f('《农业转基因生物安全管理条例》').层级, '行政法规', '37 条例 层级');
  eq(f('标识管理办法').层级, '配套办法', '37 五个办法 层级');
  eq(f('转基因食品要标注').层级, '标识管理', '37 标识 层级');
  eq(f('国家农业转基因生物安全委员会').层级, '评价机构', '37 安委会 层级');
  eq(f('人胚胎干细胞研究伦理指导原则').层级, '部门规章', '37 干细胞规章 层级');
  eq(f('伦理委员会').层级, '机构审查', '37 伦理委员会 层级');
  eq(f('禁止生物武器公约').层级, '国际公约', '37 公约 层级');
  has(f('囊胚培养不得超过14d').作用, '14 d', '37 14 d 归部门规章');
  has(f('标识管理办法').名称, '安全评价管理办法', '37 五个办法 名称');
  const r = f('这是一个与本章无关的描述内容');
  eq(Object.keys(r).length, 5, '37 未匹配 5 键');
  eq([r.名称, r.作用, r.层级, r.判据].filter((v) => v === null).length, 4, '37 未匹配 4 字段全 null');
}

/* ---------- 38 cloneTypeOf ---------- */
{
  const f = M.cloneTypeOf;
  eq(f(''), null, '38 空输入 → null');
  eq(f('   '), null, '38 纯空白 → null');
  eq(f('克隆人').类型, '生殖性克隆', '38 克隆人 → 生殖性');
  eq(f('生殖性').类型, '生殖性克隆', '38 裸实体名 生殖性');
  eq(f('产生独立生存的新个体').类型, '生殖性克隆', '38 产生新个体 → 生殖性');
  eq(f('治疗性克隆').类型, '治疗性克隆', '38 治疗性克隆');
  eq(f('产生用于移植的器官').类型, '治疗性克隆', '38 产生器官 → 治疗性');
  eq(f('iPS细胞').类型, '治疗性克隆', '38 iPS → 治疗性');
  has(f('克隆人').我国态度, '禁止', '38 生殖性 我国态度');
  has(f('治疗性克隆').我国态度, '允许但严格监管', '38 治疗性 我国态度');
  has(f('克隆人').判据, '只要目标是产出一个能独立生存的完整个体', '38 判据 产物');
  const r = f('这是一个与本章无关的描述内容');
  eq(Object.keys(r).length, 5, '38 未匹配 5 键');
  eq([r.类型, r.目的, r.我国态度, r.判据].filter((v) => v === null).length, 4, '38 未匹配 4 字段全 null');
}

/* ---------- 39 cloneReasonOf ---------- */
{
  const f = M.cloneReasonOf;
  eq(f(''), null, '39 空输入 → null');
  eq(f('  '), null, '39 纯空白 → null');
  has(f('社会应该允许科学家研究').立场, '支持', '39 支持方');
  eq(f('克隆技术还不成熟').立场, '反对', '39 反对方 技术');
  eq(f('有违人类尊严').立场, '反对', '39 反对方 尊严');
  eq(f('家庭地位难以认定').立场, '反对', '39 反对方 家庭');
  eq(f('破坏基因多样性').立场, '反对', '39 反对方 多样性');
  has(f('克隆技术还不成熟').落点, '技术可行性', '39 落点 技术可行性');
  has(f('有违人类尊严').落点, '人的尊严', '39 落点 尊严');
  has(f('家庭地位难以认定').落点, '家庭与人伦结构', '39 落点 家庭');
  has(f('破坏基因多样性').落点, '基因多样性', '39 落点 多样性');
  has(f('社会应该允许科学家研究').落点, '科研自由', '39 落点 科研自由');
  const r = f('这是一个与本章无关的描述内容');
  eq(Object.keys(r).length, 5, '39 未匹配 5 键');
  eq([r.立场, r.理由, r.落点, r.判据].filter((v) => v === null).length, 4, '39 未匹配 4 字段全 null');
}

/* ---------- 40 bioWeaponOf ---------- */
{
  const f = M.bioWeaponOf;
  eq(f(''), null, '40 空输入 → null');
  eq(f('   '), null, '40 纯空白 → null');
  eq(f('炭疽杆菌').类别, '种类', '40 炭疽 → 种类');
  eq(f('天花病毒').类别, '种类', '40 天花 → 种类');
  eq(f('致病能力强攻击范围广').类别, '危害特点', '40 危害特点');
  eq(f('731部队').类别, '历史使用', '40 731 → 历史使用');
  eq(f('禁止生物武器公约').类别, '国际禁止', '40 公约 → 国际禁止');
  eq(f('转基因技术改造蜡状杆菌').类别, '新型转基因致病菌', '40 转基因致病菌');
  has(f('转基因技术改造蜡状杆菌').内容, '蜡状杆菌', '40 新型 内容');
  has(f('转基因技术改造蜡状杆菌').危害, '无药可医', '40 新型 危害');
  eq(Object.keys(f('炭疽杆菌')).length, 4, '40 匹配时为 4 个业务字段');
  ok(!('说明' in f('炭疽杆菌')), '40 匹配时不应有 说明 键（说明是保留键名）');
  const r = f('这是一个与本章无关的描述内容');
  eq(Object.keys(r).length, 5, '40 未匹配 5 键');
  eq([r.类别, r.内容, r.危害, r.判据].filter((v) => v === null).length, 4, '40 未匹配 4 字段全 null');
  str(r.说明, '40 未匹配 说明');
}

/* ---------- 41 layerOf ---------- */
{
  const f = M.layerOf;
  eq(f(''), null, '41 空输入 → null');
  eq(f('  '), null, '41 纯空白 → null');
  eq(f('转基因食品标识').层, '争议层', '41 转基因标识 → 争议层');
  eq(f('基因污染').层, '争议层', '41 基因污染 → 争议层');
  eq(f('生殖性克隆人').层, '边界层', '41 克隆人 → 边界层');
  eq(f('治疗性克隆').层, '边界层', '41 治疗性克隆 → 边界层');
  eq(f('炭疽杆菌作为生物武器').层, '禁区层', '41 生物武器 → 禁区层');
  eq(f('禁止生物武器公约').层, '禁区层', '41 公约 → 禁区层');
  has(f('转基因食品标识').分界, '不设禁区', '41 争议层 分界');
  has(f('生殖性克隆人').分界, '四不原则', '41 边界层 分界');
  has(f('炭疽杆菌作为生物武器').分界, '全面禁止和彻底销毁', '41 禁区层 分界');
  const r = f('这是一个与本章无关的描述内容');
  eq(Object.keys(r).length, 5, '41 未匹配 5 键');
  eq([r.层, r.核心问题, r.分界, r.判据].filter((v) => v === null).length, 4, '41 未匹配 4 字段全 null');
}

/* ---------- 42 trapOf 逐行为 ---------- */
{
  const f = M.trapOf;
  eq(f(''), null, '42 空输入 → null');
  eq(f(null), null, '42 null → null');
  eq(f(undefined), null, '42 undefined → null');
  eq(f('    '), null, '42 纯空白 → null');
  eq(f('这是一句与任何题目都无关的话'), null, '42 未匹配 → null');
  eq(f('伦理特指人与人之间的道德准则。').a, '对', '42 精确匹配');
  eq(f('  伦理特指人与人之间的道德准则。  ').a, '对', '42 空白归一化匹配');
  eq(f('伦理特指人与人之间的道德准则').a, '对', '42 双向包含匹配（少句号）');
  eq(f('微生物生长繁殖慢，因此容易进行遗传物质操作。').a, '错', '42 精确匹配 错');
  eq(f('微生物生长繁殖慢，因此容易进行遗传物质操作。').ok, false, '42 ok 字段与 a 一致');
  eq(f('伦理特指人与人之间的道德准则。').ok, true, '42 ok 字段 true');
  str(f('伦理特指人与人之间的道德准则。').why, '42 why 非空');
  eq(Object.keys(f('伦理特指人与人之间的道德准则。')).length, 4, '42 返回 4 键 q/a/ok/why');
}

/* ---------- 43 TRAPS 自检 ---------- */
{
  const T = M.TRAPS;
  arr(T, '43 TRAPS 非空');
  const n = T.length;
  ok(n >= 180 && n <= 260, `43 条数应在 180-260（实际 ${n}）`);
  const yes = T.filter((t) => t.a === '对').length;
  const no = T.filter((t) => t.a === '错').length;
  eq(yes + no, n, '43 对错两类覆盖全部');
  ok(yes > 50, `43 对 > 50（实际 ${yes}）`);
  ok(no > 50, `43 错 > 50（实际 ${no}）`);
  ok(yes < n - 50, `43 对 < 总数-50（实际 ${yes} < ${n - 50}）`);
  const qs = T.map((t) => t.q.replace(/\s/g, ''));
  eq(new Set(qs).size, n, '43 题干无重复');
  let selfBad = 0;
  for (const t of T) { const r = M.trapOf(t.q); if (!r || r.q !== t.q) selfBad++; }
  eq(selfBad, 0, '43 全部题干自命中');
  let bad = 0;
  for (const t of T) {
    if (typeof t.q !== 'string' || t.q.length < 6) bad++;
    if (t.a !== '对' && t.a !== '错') bad++;
    if (typeof t.why !== 'string' || t.why.length < 6) bad++;
  }
  eq(bad, 0, '43 每条 q/a/why 字段完整');
  ok(T.every((t) => t.ok === (t.a === '对')), '43 ok 字段与 a 一致');
  // 抽样：三层各至少一条
  ok(T.some((t) => /转基因/.test(t.q)), '43 含争议层题干');
  ok(T.some((t) => /克隆/.test(t.q)), '43 含边界层题干');
  ok(T.some((t) => /生物武器|细菌/.test(t.q)), '43 含禁区层题干');
}

/* ---------- 44 Inferred 递归自检 ---------- */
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
  ok(flagged >= 8, `44 Inferred 字段应 ≥ 8 处（实际 ${flagged}）`);
  eq(missing.length, 0, `44 Inferred 字段均带 flag 与 caveat（问题：${missing.slice(0, 3).join('；')}）`);
  // DESIGN_BABY 的三处推理补全靠 caveat 说明，字段名不带 Inferred
  has(M.DESIGN_BABY.caveat, 'diff', '44 DESIGN_BABY caveat 列 diff');
  has(M.DESIGN_BABY.caveat, 'ethics', '44 DESIGN_BABY caveat 列 ethics');
  has(M.DESIGN_BABY.caveat, 'marrowWhy', '44 DESIGN_BABY caveat 列 marrowWhy');
}

/* ---------- 45 OCR 残缺标注齐全 ---------- */
{
  const ocr = [];
  if (!/caveat/.test(JSON.stringify(M.EXERCISE_1A.concept.choice[0]))) ocr.push('EXERCISE_1A 第1题');
  if (M.EXERCISE_1A.concept.choice[1].a !== '报疑') ocr.push('EXERCISE_1A 第2题未报疑');
  if (!M.EXERCISE_1A.concept.choice[1].caveat) ocr.push('EXERCISE_1A 第2题缺 caveat');
  if (M.EXERCISE_3.concept.choice[0].a !== '报疑') ocr.push('EXERCISE_3 第1题未报疑');
  if (!M.EXERCISE_3.concept.choice[0].caveat) ocr.push('EXERCISE_3 第1题缺 caveat');
  if (!M.REVIEW_4.nonChoice[1].caveat.includes('OCR')) ocr.push('REVIEW_4 第2题 caveat 未提 OCR');
  eq(ocr.length, 0, `45 OCR 残缺处均有 caveat 且报疑（问题：${ocr.join('；')}）`);
  eq(M.EXERCISE_1A.concept.choice[1].a, '报疑', '45 报疑而非判错');
  eq(M.EXERCISE_3.concept.choice[0].a, '报疑', '45 报疑而非判错');
  // 报疑的题不应给出 why 里的对错结论
  ok(!/正确答案是/.test(M.EXERCISE_3.concept.choice[0].why), '45 报疑题不臆造正确答案');
  eq(M.EXERCISE_1A.concept.choice.length, 2, '45 第1节两道选择题均在');
  eq(M.EXERCISE_3.concept.choice.length, 2, '45 第3节两道选择题均在');
}

/* ---------- 46 跨常量一致性 ---------- */
{
  has(M.CLONE_TYPES.reproductive.def, '独立生存的新个体', '46 生殖性定义 ↔ 骨架');
  has(pick(M.BIOSAFETY_SKELETON.layers[1].applications), '独立生存的新个体', '46 骨架边界层 ↔ 定义');
  has(M.CHAPTER_SUMMARY.concepts[1], '产生独立生存的新个体', '46 小结 ↔ 定义');
  has(M.CHINA_CLONE_POLICY.fourNoFull, '不赞成', '46 四不 ↔ 小结');
  has(M.CHAPTER_SUMMARY.concepts[1], '不赞成、不允许、不支持、不接受', '46 小结 ↔ 四不');
  has(M.CLONE_TYPES.reproductive.china, '不赞成、不允许、不支持、不接受', '46 克隆类型 ↔ 四不');
  has(M.BIO_WEAPON_CONVENTION.china, '1984 年 11 月', '46 公约 ↔ 骨架');
  has(pick(M.BIOSAFETY_SKELETON.layers[2].applications), '1984 年加入公约', '46 骨架 ↔ 公约');
  has(M.GMO_REGULATION.committee, '国家农业转基因生物安全委员会', '46 条例 ↔ 骨架');
  has(pick(M.BIOSAFETY_SKELETON.layers[0].applications), '国家农业转基因生物安全委员会', '46 骨架 ↔ 安委会');
  has(M.THERAPEUTIC_CLONE_REGULATION.rule14, '14 d', '46 14 d 在监管常量');
  has(pick(M.BIOSAFETY_SKELETON.layers[1].applications), '14 d', '46 14 d 在骨架');
  has(M.RATIONAL_VIEW.neutral, '技术本身是中性的', '46 理性 ↔ 骨架');
  has(M.BIOSAFETY_SKELETON.layers[0].core, '技术本身是中性的', '46 骨架 ↔ 理性');
  has(M.EXERCISE_2A.concept.choice[1].options[3], '我国允许生殖性克隆动物，但禁止生殖性克隆人', '46 练习 ↔ 政策');
  has(M.CLONE_TYPES.reproductive.china, '禁止', '46 克隆类型 ↔ 练习');
  has(M.BIO_WEAPON_TYPES.def, '致病菌类、病毒类和生化毒剂类', '46 种类 ↔ 小结');
  has(M.CHAPTER_SUMMARY.concepts[2], '致病菌、病毒和生化毒剂', '46 小结 ↔ 种类');
  has(M.BIO_WEAPON_CONVENTION.joint, '反对生物武器及其技术和设备的扩散', '46 公约 ↔ 小结');
  has(M.CHAPTER_SUMMARY.concepts[2], '反对生物武器及其技术和设备的扩散', '46 小结 ↔ 公约');
}

/* ---------- 47 数值与单位一致性 ---------- */
{
  const g = M.GMO_ACHIEVEMENTS;
  ok(/24/.test(g.plant.countries), '47 24 个国家');
  ok(/1\.2 万亿元/.test(g.microbe.market), '47 1.2 万亿元');
  ok(/2014/.test(g.microbe.market), '47 2014 年销售额');
  ok(/2017/.test(g.plant.countries), '47 2017 年种植国家数');
  ok(/1×10⁶/.test(g.plant.top10Note), '47 1×10⁶ hm²');
  const h = M.BIO_WEAPON_HISTORY;
  ok(/3 500/.test(h.usa.smallpox), '47 3 500 人患天花');
  ok(/350/.test(h.usa.smallpox), '47 350 人死亡');
  ok(/20 多个地区/.test(h.japan.use), '47 20 多个地区');
  ok(/几十万/.test(h.japan.use), '47 几十万死亡');
  ok(/10 多种致病菌/.test(h.usa.bomb), '47 10 多种致病菌');
  ok(/22 人/.test(M.SECTION3_OPENING.scene), '47 22 人感染');
  ok(/5 人死亡/.test(M.SECTION3_OPENING.scene), '47 5 人死亡');
  ok(/14 d/.test(M.THERAPEUTIC_CLONE_REGULATION.rule14), '47 14 d');
  ok(/至少为 7 人/.test(M.ETHICS_COMMITTEE.memberRule), '47 至少 7 人');
  ok(/7〜9 名/.test(M.ETHICS_COMMITTEE.example.size), '47 7〜9 名');
  ok(/7 岁/.test(M.CLONE_DEBATE.con[2].evidence[2]), '47 多莉 7 岁');
  ok(/10〜15 年/.test(M.CLONE_DEBATE.con[2].evidence[2]), '47 绵羊寿命 10〜15 年');
  ok(/291 种/.test(M.REVIEW_4.nonChoice[0].q), '47 291 种番薯');
  ok(/39 000 倍/.test(M.REVIEW_4.nonChoice[3].q), '47 39 000 倍');
  ok(/2 000 万人/.test(M.REVIEW_4.nonChoice[3].q), '47 2 000 万人丧生');
  ok(/1972 年 4 月/.test(M.BIO_WEAPON_CONVENTION.sign), '47 1972 年 4 月签署');
  ok(/1975 年 3 月/.test(M.BIO_WEAPON_CONVENTION.effect), '47 1975 年 3 月生效');
  ok(/1984 年 11 月/.test(M.BIO_WEAPON_CONVENTION.china), '47 1984 年 11 月加入');
  ok(/1998 年 6 月/.test(M.BIO_WEAPON_CONVENTION.joint), '47 1998 年 6 月联合声明');
  ok(/第 65 届/.test(M.BIO_WEAPON_CONVENTION.un), '47 第 65 届联大');
  ok(/1953/.test(M.TECH_ROAD.events[0].year), '47 1953 双螺旋');
  ok(/304 号/.test(M.GMO_REGULATION.history), '47 304 号国务院令');
  // 计算校验：三组重构胚成功率
  const r1 = 1 / 13, r2 = 4 / 10, r3 = 14 / 27;
  ok(Math.abs(r1 * 100 - 7.6923) < 0.01, '47 1/13 ≈ 7.69%');
  ok(Math.abs(r2 * 100 - 40) < 0.001, '47 4/10 = 40%');
  ok(Math.abs(r3 * 100 - 51.8519) < 0.01, '47 14/27 ≈ 51.85%');
  ok(r3 > r2 && r2 > r1, '47 早期胚胎细胞成功率最高（14/27 > 4/10 > 1/13）');
  ok(/51\.9%/.test(M.REVIEW_4.nonChoice[1].aInferred), '47 数据与解析 51.9% 一致');
  ok(/7\.7%/.test(M.REVIEW_4.nonChoice[1].aInferred), '47 数据与解析 7.7% 一致');
}

/* ---------- 48 三层结构完整性 ---------- */
{
  const k = M.BIOSAFETY_SKELETON;
  // 三层各对应一节
  has(k.layers[0].core, '转基因', '48 争议层 ↔ 第1节');
  has(k.layers[1].core, '克隆', '48 边界层 ↔ 第2节');
  has(k.layers[2].core, '生物武器', '48 禁区层 ↔ 第3节');
  // 三层判据各不相同
  has(k.layers[0].core, '价值观', '48 争议层判据 价值观');
  has(k.layers[1].core, '独立生存的新个体', '48 边界层判据 产物');
  has(k.layers[2].core, '不可控', '48 禁区层判据 不可控');
  // layerOf 与骨架一致
  for (const [q, want] of [['转基因', '争议层'], ['克隆', '边界层'], ['生物武器', '禁区层']]) {
    eq(M.layerOf(q).层, want, `48 layerOf(${q}) ↔ 骨架`);
  }
  // 三节各有练习
  ok(M.EXERCISE_1A && M.EXERCISE_2A && M.EXERCISE_3, '48 三节各有一套练习');
  // 三节各有节首
  ok(M.SECTION1_OPENING && M.SECTION2_OPENING && M.SECTION3_OPENING, '48 三节各有序');
  // 章首三个场景与三节一一对应
  eq(M.CHAPTER_OPENING.scene.length, 3, '48 章首三场景 ↔ 三节');
  has(M.CHAPTER_OPENING.scene[0], '转基因', '48 场景1 ↔ 第1节');
  has(M.CHAPTER_OPENING.scene[1], '克隆人', '48 场景2 ↔ 第2节');
  has(M.CHAPTER_OPENING.scene[2], '生物武器', '48 场景3 ↔ 第3节');
  // 小结三条概念与三层一一对应
  eq(M.CHAPTER_SUMMARY.concepts.length, 3, '48 小结三概念 ↔ 三层');
  has(M.CHAPTER_SUMMARY.concepts[0], '转基因', '48 概念1 ↔ 争议层');
  has(M.CHAPTER_SUMMARY.concepts[1], '克隆', '48 概念2 ↔ 边界层');
  has(M.CHAPTER_SUMMARY.concepts[2], '生物武器', '48 概念3 ↔ 禁区层');
}

/* ---------- 49 接口约定 ---------- */
{
  const fns = ['gmoAchievementOf', 'gmoEvidenceOf', 'rationalOf', 'regulationOf', 'cloneTypeOf', 'cloneReasonOf', 'bioWeaponOf', 'layerOf'];
  const fields = {
    gmoAchievementOf: ['领域', '内容', '实例', '判据'],
    gmoEvidenceOf: ['类别', '落点', '判断', '判据'],
    rationalOf: ['做法', '是否理性', '依据', '判据'],
    regulationOf: ['名称', '作用', '层级', '判据'],
    cloneTypeOf: ['类型', '目的', '我国态度', '判据'],
    cloneReasonOf: ['立场', '理由', '落点', '判据'],
    bioWeaponOf: ['类别', '内容', '危害', '判据'],
    layerOf: ['层', '核心问题', '分界', '判据'],
  };
  for (const n of fns) {
    const f = M[n];
    eq(f(''), null, `49 ${n}('') → null`);
    eq(f(null), null, `49 ${n}(null) → null`);
    eq(f(undefined), null, `49 ${n}(undefined) → null`);
    eq(f('    '), null, `49 ${n}(空白) → null`);
    const r = f('这是一个与本章任何内容都无关的描述');
    obj(r, `49 ${n} 未匹配返回对象`);
    eq(Object.keys(r).length, 5, `49 ${n} 未匹配 5 键`);
    for (const k of fields[n]) {
      ok(k in r, `49 ${n} 含业务字段 ${k}`);
      eq(r[k], null, `49 ${n}.${k} 未匹配为 null`);
    }
    str(r.说明, `49 ${n} 未匹配带 说明`);
    ok(!fields[n].includes('说明'), `49 ${n} 业务字段不得占用保留键 说明`);
  }
  eq(M.trapOf(''), null, '49 trapOf 空输入 → null（例外：不返回对象）');
  eq(M.trapOf('完全无关的题干内容'), null, '49 trapOf 未匹配 → null（例外）');
}

/* ---------- 汇总 ---------- */
console.log(`通过 ${pass}，失败 ${fails.length}`);
if (fails.length) {
  console.log('--- 失败清单 ---');
  fails.slice(0, 40).forEach((f) => console.log('  ✗ ' + f));
  if (fails.length > 40) console.log(`  ...另有 ${fails.length - 40} 条`);
}
