// 推理层回归测试。
//   node test_infer.js
//
// 三段：
//   一、原子事实 —— 推理层直接证，18 条，含 5 条「应该推不出来」的反例
//   二、判断句   —— 运算层判 + 推理层补链，含 1 条推理层翻案
//   三、事件句   —— 每个参与者为什么能 / 不能坐那个位置

import { createInferencer } from './infer.js';

const I = createInferencer();
const { zh } = I.reasoner;

let pass = 0, fail = 0;
const bad = [];

function check(label, got, want, detail) {
  const ok = got === want;
  if (ok) pass++; else { fail++; bad.push(label); }
  console.log(`${ok ? '✓' : '✗'} ${label}${ok ? '' : `  ← 期望 ${want}，实际 ${got}`}${detail ? `\n    ${detail}` : ''}`);
}

// ============ 一、原子事实 ============
console.log('\n======== 一、原子事实 ========\n');

const CASES = [
  // [目标, 期望能否推出, 说明]
  [['isA', 'cetacea|鲸目', 'animate|生物'], true, '沿 up 链'],
  [['isA', 'Beijing|北京', 'China|中国'], true, '沿 up 链'],
  [['not', 'cetacea|鲸目', 'fish|鱼'], true, '哺乳纲 ⊥ 鱼'],
  [['not', 'cetacea|鲸目', 'beast|走兽'], false, '哺乳纲在民间切法里就是走兽'],
  [['not', 'Beijing|北京', 'country|国家'], true, '东亚 ⊥ 国家'],
  [['not', 'cetacea|鲸目', 'mammalia|哺乳纲'], false, '鲸目 isA 哺乳纲'],
  [['in', '巴黎', 'western_europe|西欧'], true, '首都随国家'],
  [['in', '巴黎', 'Europe|欧洲'], true, '首都随国家'],
  [['in', '东京', 'eastern_asia|东亚'], true, '首都随国家'],
  [['in', '伦敦', 'Europe|欧洲'], true, '英国 › 北欧 › 欧洲'],
  [['in', '北京', 'eastern_asia|东亚'], true, '沿 up 链'],
  [['in', '北京', 'China|中国'], true, '沿 up 链'],
  [['in', '巴黎', 'eastern_asia|东亚'], false, '法国不在东亚'],
  [['in', '北京', 'France|法国'], false, '北京不在法国'],
  [['capitalOf', '巴黎', 'France|法国'], true, '词表义项带国都'],
  [['capitalOf', '北京', 'China|中国'], true, '地理数据'],
  [['canBe', 'meet|会面', 'agent', 'human|人'], true, '会面要求施事是人'],
  [['canBe', 'meet|会面', 'agent', 'soil|土'], false, '土不是人'],
];

for (const [g, want, note] of CASES) {
  const t = I.prove(g);
  const label = `${zh(g[1])} ${g[0]} ${zh(g[2])}${g[3] ? ` (${zh(g[3])})` : ''}  [${note}]`;
  check(label, !!t, want, t ? I.say(t) : '推不出来');
}

// ============ 二、判断句 ============
console.log('\n======== 二、判断句 ========\n');

const SENTS = [
  ['鲸鱼是鱼', false, false],
  ['鲸鱼不是鱼', true, false],
  ['北京是中国的首都', true, false],
  ['巴黎是法国的首都', true, false],  // 巴黎没有骨架节点，靠词表候选的国都模式
  ['巴黎是德国的首都', false, false],
  ['巴黎在西欧', true, true],      // 运算层单步判 false，推理层翻案
  ['北京在法国', false, false],
  ['氢是最轻的元素', true, false],
];

for (const [s, want, wantFlipped] of SENTS) {
  const j = I.judgeWithChain(s);
  if (!j || j.ok === null || j.ok === undefined) {
    check(`【${s}】`, '解析失败', '有结论');
    continue;
  }
  check(`【${s}】判 ${j.ok}`, j.ok, want, j.why || j.say);
  if (wantFlipped !== undefined) {
    check(`【${s}】翻案 ${j.flipped}`, j.flipped, wantFlipped);
  }
  if (j.chain && j.chain.length) {
    for (const line of j.chain) console.log(`    ${line}`);
  }
}

// ============ 三、事件句 ============
console.log('\n======== 三、事件句 ========\n');

const EVENTS = [
  ['人在北京会面了朋友', true],
  ['石头在北京会面了朋友', false],
];

for (const [s, want] of EVENTS) {
  const e = I.eventWithChain(s);
  if (!e) { check(`【${s}】`, '解析失败', '能解析'); continue; }
  const ok = !(e.checks || []).some(c => c.ok === false);
  check(`【${s}】${ok ? '通过' : '有问题'}`, ok, want, e.say);
  for (const c of e.checks) {
    if (c.why) console.log(`    ${c.role}: ${c.why}`);
  }
}

// ============ 四、上下文消歧 ============
// 同一个词面，走哪条链由上下文定，不由候选多少定。
console.log('\n======== 四、上下文消歧 ========\n');

// 一个词面一个位置。方言不是第二个候选，是同一条链的另一种分法。
//   问哪个类都能答，只是走的路径不同。
const DISAMB = [
  // [句子, 词, 期望义原, 说明]
  ['人是哺乳动物', '人', 'homo_sapiens|人', '一个位置，不走候选二选一'],
  ['人在北京会面了朋友', '人', 'homo_sapiens|人', '同一个位置，事件句也不换'],
  ['石头在北京会面了朋友', '石头', 'rock|石', '骨架精确坐标'],
  ['北京是中国的首都', '北京', 'Beijing|北京', '骨架精确坐标，压过「专 + 市」'],
];

for (const [s, word, want, note] of DISAMB) {
  const e = I.reasoner.judgeEvent(s);
  const j = e ? null : I.reasoner.judge(s);
  const list = (e && e.words) || (j && j.words) || [];
  const w = list.find(x => x.w === word);
  const got = w ? w.pick : null;
  check(`${s} → ${word} = ${got || '?'}  [${note}]`, got, want, w ? `依据：${w.why}` : '');
}

// 方言：头尾一致，中间分法不同。问哪个类都能答。
const DIALECT = [
  ['homo_sapiens|人', 'AnimalHuman|动物', true, '民间那条也通到动物'],
  ['homo_sapiens|人', 'mammalia|哺乳纲', true, '科学那条经过哺乳纲'],
  ['human|人', 'mammalia|哺乳纲', true, '民间名字问科学类，同一个位置照样是'],
  ['human|人', 'AnimalHuman|动物', true, '民间自己那条'],
  ['homo_sapiens|人', 'human|人', true, '同一个位置的两个名字'],
];
for (const [a, b, want, note] of DIALECT) {
  const got = I.reasoner.isA(a, b);
  check(`isA(${a}, ${b}) = ${got}  [${note}]`, got, want);
}

// ============ 五、真多义词 ============
// 「打」42 个义项，单看这个词选不出来。谓词和受事一起定：
//   一条规则同时管两个位置，命中的对里取约束最具体的。
console.log('\n======== 五、真多义词：谓词和受事一起定 ========\n');

const POLY = [
  // [句子, 期望谓词, 期望受事, 说明]
  ['他打了球', 'beat|打', 'SportTool|运动器材', '球是运动器材，精确命中击打'],
  ['他打了水', 'TakeOutOfWater|捞起', 'water|水', '水是液体，取水'],
  ['他打了人', 'beat|打', 'homo_sapiens|人', '人是击打对象'],
  ['他打了鱼', 'catch|捉住', 'fish|鱼', '鱼是捕捞对象'],
];

for (const [s, wantV, wantO, note] of POLY) {
  const e = I.reasoner.judgeEvent(s);
  const v = e ? e.V : null;
  const o = e ? (e.parts.patient && e.parts.patient.id) : null;
  check(`${s} → ${v || '?'} + ${o || '?'}  [${note}]`, v === wantV && o === wantO, true,
    `期望 ${wantV} + ${wantO}`);
}

// 数据缺口：机制在，但 HowNet 没标这些动宾搭配
//   电话 → communicate|交流 没有 patient 约束
//   井   → dig|挖掘 的 patient 只有 part|部件，井的候选里没有
console.log('\n  数据缺口（机制在，词表没标）：');
for (const s of ['他打了电话', '他打了井']) {
  const e = I.reasoner.judgeEvent(s);
  console.log(`    ${s} → ${e ? e.V : 'null'}（词表没有这个搭配的受事约束）`);
}

// ============ 六、世界分层 ============
// 物质 / 动作 / 生物 / 人文。四层判据不同，不是一张平铺的表。
console.log('\n======== 六、世界分层：物质 / 动作 / 生物 / 人文 ========\n');

// 层的归属：生物是物质的一种，人文跟物质平级
const LAYERS = [
  ['human|人', 'animate|生物', true, '人 › 动物 › 生物'],
  ['human|人', 'physical|物质', true, '生物是物质的一种'],
  ['human_affairs|人文', 'physical|物质', false, '人文不挂在物质下，平级'],
  ['rock|石', 'animate|生物', false, '石头不是生物'],
  ['culture|文化', 'human_affairs|人文', true, '文化是人文'],
  ['society|社会', 'human_affairs|人文', true, '社会是人文'],
  ['law|律法', 'human_affairs|人文', true, '法律是人文'],
  ['economy|经济', 'human_affairs|人文', true, '经济是人文'],
  ['politics|政', 'human_affairs|人文', true, '政治是人文'],
];
for (const [a, b, want, note] of LAYERS) {
  const got = I.reasoner.isA(a, b);
  check(`isA(${a}, ${b}) = ${got}  [${note}]`, got, want);
}

// 人文实物：两条父链，主链物质，副链人文
const ARTIFACT = [
  ['LandVehicle|车', 'physical|物质', true, '主链：车有质量会锈'],
  ['LandVehicle|车', 'human_affairs|人文', true, '副链：车是人造的'],
  ['LandVehicle|车', 'history|历史', false, '但车不是历史'],
  ['organization|组织', 'group|群体', true, '主链：组织是群体'],
  ['organization|组织', 'human_affairs|人文', true, '副链：组织是人造的'],
  ['organization|组织', 'physical|物质', false, '组织没有质量'],
];
for (const [a, b, want, note] of ARTIFACT) {
  const got = I.reasoner.isA(a, b);
  check(`isA(${a}, ${b}) = ${got}  [${note}]`, got, want);
}

// 动作不进分类树：它靠角色关系判定，没有上位
const ACTKIND = [
  ['beat|打', 'action', '有施事/受事就是动作'],
  ['LandVehicle|车', 'object', '没有角色关系就是物'],
  ['LengthLong|长', 'attribute', '链上有 Value| 就是属性'],
  ['water|水', 'object', '水是物'],
];
for (const [k, want, note] of ACTKIND) {
  const got = I.reasoner.kindOf(k);
  check(`kindOf(${k}) = ${got}  [${note}]`, got, want);
}

// 种 / 个体 / 群体：特性挂个体，不挂群体
const INDIV = [
  ['Habit|习惯', 'individual|个体', true, '习惯是个体的'],
  ['Habit|习惯', 'group|群体', false, '群体没有习惯'],
  ['Courage|胆量', 'individual|个体', true, '胆量是个体的'],
  ['Reputation|名声', 'individual|个体', true, '名声的主体是个体'],
  ['Richness|贫富', 'individual|个体', true, '贫富是个体的生活状况'],
  ['individual|个体', 'human_affairs|人文', true, '人文那边：交互最小单位'],
  ['individual|个体', 'animate|生物', true, '生物那边：种的一个实例'],
  ['individual|个体', 'physical|物质', true, '通过生物进物质'],
  ['individual|个体', 'entity|实体', true, '两边都通到实体'],
  ['human|人', 'animate|生物', true, '种在生物概念层'],
  ['human|人', 'human_affairs|人文', false, '种不是人文层'],
  ['Habit|习惯', 'human_affairs|人文', true, '习惯通过个体进人文层'],
  ['1stPerson|我', 'individual|个体', true, '代词指代个体'],
  ['1stPerson|我', 'time|时间', false, 'HowNet 把「我」挂在 specific|特定（时间）下，错位'],
  ['3rdPerson|他', 'individual|个体', true, '「他」原本是孤根'],
  ['SocialMode|风气', 'group|群体', true, '风气是社会性的，留在群体'],
  ['organization|组织', 'group|群体', true, '组织由个体组成，是群体的一种'],
  ['family|家庭', 'individual|个体', false, '家庭不是个体'],
];
for (const [a, b, want, note] of INDIV) {
  const got = I.reasoner.isA(a, b);
  check(`isA(${a}, ${b}) = ${got}  [${note}]`, got, want);
}

// 能动性：心理动词只接受生物
const AGENT = [
  ['think|思考', 'human|人', true, '思考要求施事是人'],
  ['think|思考', 'LandVehicle|车', false, '车不会思考'],
  ['think|思考', 'army|军队', false, '军队当施事是代行，词表没标它思考'],
];
for (const [k, c, want, note] of AGENT) {
  const got = (I.reasoner.relsOf(k, 'agent') || []).some(t => t.c === c);
  check(`${k} 的施事接受 ${c} = ${got}  [${note}]`, got, want);
}

// ============ 七、接缝：一个概念跨两层 ============
console.log('\n======== 七、接缝：跨层的概念要挂两条父链 ========\n');

// 有些概念天然属于两层，只挂一边就会推错。
// 判据不是「它像哪层」，是「两层的约束它都受」。
const SEAM = [
  ['InstitutePlace|场所', 'organization|组织', true, '机构：有人有编制'],
  ['InstitutePlace|场所', 'place|地方', true, '场所：有门牌有院墙'],
  ['InstitutePlace|场所', 'human_affairs|人文', true, '走组织进人文层'],
  ['InstitutePlace|场所', 'physical|物质', true, '走地方进物质层'],
  ['component|部分', 'physical|物质', true, '实物的一部分'],
  ['part|部件', 'physical|物质', true, '部件是实物，不是抽象'],
  ['music|音乐', 'information|信息', true, '主链：声音组织成的信息'],
  ['music|音乐', 'human_affairs|人文', true, '副链：人创作的作品'],
  ['language|语言', 'InfoCarrier|信息载体', true, '主链：承载信息的符号系统'],
  ['language|语言', 'human_affairs|人文', true, '副链：人文层最核心的产物'],
  ['character|文字', 'human_affairs|人文', true, '文字通过语言进人文层'],
];
for (const [a, b, want, note] of SEAM) {
  const got = I.reasoner.isA(a, b);
  check(`isA(${a}, ${b}) = ${got}  [${note}]`, got, want);
}

// 串味：角色约束值被当成上位，会把整棵子树拖进错误的层
const SMEAR = [
  ['Property|特性', 'language|语言', false, '「词性」不是语言的一种；否则所有特性都成人文'],
  ['LengthLong|长', 'human_affairs|人文', false, '「长」不是人文产物'],
  ['LengthLong|长', 'tool|用具', false, '「长」不是用具，是长度值'],
  ['NaturalThing|天然物', 'mishap|劫难', false, '天然物不是劫难，只是会造成劫难'],
  ['Life|生命', 'group|群体', false, '生命是生物的，不是群体的'],
  ['InfoCarrier|信息载体', 'internet|因特网', false, '载体不是因特网的一种'],
];
for (const [a, b, want, note] of SMEAR) {
  const got = I.reasoner.isA(a, b);
  check(`isA(${a}, ${b}) = ${got}  [${note}]`, got, want);
}

// 角色值当 up：动作挂在它的工具 / 处所下面
const ROLEUP = [
  ['buy|买', 'InstitutePlace|场所', false, '买不是场所；「在场所买」是处所角色'],
  ['buy|买', 'commerce|商业', true, '买是商业行为'],
  ['teach|教', 'InstitutePlace|场所', false, '教不是场所'],
  ['teach|教', 'MakeOthersKnowledge|使他人感知', true, '教是使人知道'],
  ['tell|告诉', 'tool|用具', false, '告诉不是用具；「用嘴告诉」是工具角色'],
  ['tell|告诉', 'express|表示', true, '告诉是表示'],
  ['put|放置', 'AlterLocation|变空间位置', true, '放置是改变空间位置'],
  ['pick|拾起', 'hold|拿', true, '拾起是拿'],
  ['HighRank|高等', 'RankValue|等级值', true, '高等是等级值'],
  ['cover|遮盖', 'AlterAppearance|变外观', true, '遮盖是改变外观'],
];
for (const [a, b, want, note] of ROLEUP) {
  const got = I.reasoner.isA(a, b);
  check(`isA(${a}, ${b}) = ${got}  [${note}]`, got, want);
}

// ============ 八、角色值不是上位 ============
console.log('\n======== 八、角色值不是上位 ========\n');

// HowNet 的定义式是「A = B(角色) + C(角色)」，括号里是角色约束。
// 解析时按加号切，就会把角色值当成上位——「买 = 拿 + 在场所」，
// 于是「买」成了「场所」的一种。这类错会顺着子树扩散，必须清。
const ROLEVAL = [
  // 受事被当上位
  ['TakeVehicle|搭乘', 'LandVehicle|车', false, '搭乘不是车，车是它的受事'],
  ['foster|饲养', 'livestock|牲畜', false, '饲养不是牲畜'],
  ['shoot|发射', 'weapon|武器', false, '发射不是武器'],
  ['undertake|担任', 'Occupation|职位', false, '担任不是职位'],
  // 施事被当上位
  ['flow|流', 'water|水', false, '流不是水，水是它的施事'],
  ['VehicleGo|驶', 'LandVehicle|车', false, '驶不是车'],
  ['load|装载', 'LandVehicle|车', false, '装载不是车'],
  // 工具被当上位
  ['wrap|包扎', 'material|材料', false, '包扎不是材料'],
  ['diagnose|诊察', 'image|图像', false, '诊察不是图像'],
  ['DoSum|算术', 'symbol|符号', false, '算术不是符号'],
  // 处所被当上位
  ['bury|埋入', 'facilities|设施', false, '埋入不是设施'],
  ['CeaseCauseTOMove|终止他移', 'facilities|设施', false, '终止他移不是设施'],
  // 范围被当上位
  ['rest|休息', 'time|时间', false, '休息不是时间，时间是它的时长'],
  ['BecomeLess|减少', 'Price|价格', false, '减少不是价格'],
  ['Living|生活状况', 'alive|活着', false, '生活状况不是「活着」'],
  // 方式被当上位
  ['cheat|骗', 'guilty|有罪', false, '骗不是「有罪」，那是它的方式'],
  ['detain|扣住', 'guilty|有罪', false, '扣住不是「有罪」'],
  ['MakeBad|加害', 'fierce|暴', false, '加害不是「暴」，暴是它的方式'],
  // 修饰语被当上位
  ['bacteria|微生物', 'able|能', false, '微生物不是「能」，它是生物'],
  ['Demeanor|风度', 'gracious|雅', false, '风度不是「雅」'],
  ['Trueness|真伪', 'true|真', false, '真伪不是「真」'],
  // 结果被当上位
  ['ResultIn|导致', 'disease|疾病', false, '导致不是疾病，疾病是它的结果'],
  ['incur|招惹', 'suffer|遭受', false, '招惹不是遭受'],
  // 物被当上位（属性挂到了一个具体宿主上）
  ['publish|出版', 'publications|书刊', false, '出版不是书刊，书刊是它的产物'],
  ['crop|庄稼', 'material|材料', false, '庄稼不是材料，材料是它的用途'],
  ['fittings|配件', 'clothing|衣物', false, '配件不是衣物'],
  ['SportTool|运动器材', 'sport|体育', false, '运动器材不是体育，体育是它的领域'],
  ['owe|欠', 'wealth|钱财', false, '欠不是钱财，钱财是它的对象'],
  ['coupon|票证', 'wealth|钱财', false, '票证不是钱财，钱财是它代表的东西'],
];
for (const [a, b, want, note] of ROLEVAL) {
  const got = I.reasoner.isA(a, b);
  check(`isA(${a}, ${b}) = ${got}  [${note}]`, got, want);
}

// 清掉之后要能落到真正的上位
const ROLEVALOK = [
  ['TakeVehicle|搭乘', 'use|利用', true, '搭乘是使用'],
  ['flow|流', 'SelfMoveInManner|方式性自移', true, '流是自移'],
  ['wrap|包扎', 'cover|遮盖', true, '包扎是遮盖'],
  ['rest|休息', 'cease|停做', true, '休息是停做'],
  ['cheat|骗', 'deceive|欺骗', true, '骗是使人产生错误认识，不是取东西'],
  ['bacteria|微生物', 'animate|生物', true, '微生物是生物'],
  ['ResultIn|导致', 'CauseToDo|使动', true, '导致是使动'],
  ['publish|出版', 'express|表示', true, '出版是表示'],
  ['crop|庄稼', 'plant|植物', true, '庄稼是植物'],
  ['fittings|配件', 'component|部分', true, '配件是部件'],
  ['SportTool|运动器材', 'implement|器具', true, '运动器材是器具'],
  ['owe|欠', 'finance|金融', true, '欠是金融行为'],
  ['coupon|票证', 'artifact|人工物', true, '票证是人工物'],
  ['facilities|设施', 'artifact|人工物', true, '设施是人工物，不都是建筑物'],
  ['internet|因特网', 'InfoCarrier|信息载体', true, '因特网是信息载体'],
];
for (const [a, b, want, note] of ROLEVALOK) {
  const got = I.reasoner.isA(a, b);
  check(`isA(${a}, ${b}) = ${got}  [${note}]`, got, want);
}

// 属性挂宿主是合理的：属性本来就说「是谁的属性」
const HOSTOK = [
  ['Attribute|属性', 'entity|实体', true, '属性是实体的属性'],
  ['Brightness|明暗', 'physical|物质', true, '明暗是物质的属性'],
  ['SoundVolume|音量', 'sound|声', true, '音量是声音的属性'],
  ['SoundQuality|音质', 'sound|声', true, '音质是声音的属性，不只是音乐的'],
  ['SoundQuality|音质', 'human_affairs|人文', false, '音质不是人造的'],
  ['TimeLength|久暂', 'time|时间', true, '久暂是时间的属性'],
  ['RiseFall|兴衰', 'group|群体', true, '兴衰是群体的'],
];
for (const [a, b, want, note] of HOSTOK) {
  const got = I.reasoner.isA(a, b);
  check(`isA(${a}, ${b}) = ${got}  [${note}]`, got, want);
}

// ============ 九、法律：人文层的行动约束底线 ============
console.log('\n======== 九、法律：人文层的行动约束底线 ========\n');

// 规矩是人定下的，不是精神状态。
// HowNet 把 regulation|规矩 挂在 mental|精神 下——那是把「知道有规矩」当成了「规矩本身」。
// 规矩在条文里、在国家的强制力里，不在谁的脑子里。
const LAW = [
  ['regulation|规矩', 'human_affairs|人文', true, '规矩是人定下的约束'],
  ['regulation|规矩', 'mental|精神', false, '规矩不在脑子里，在条文和强制力里'],
  ['law|律法', 'human_affairs|人文', true, '法律是人文层的产物'],
  ['law|律法', 'regulation|规矩', true, '法律是规矩的一种'],
  ['agreement|条约', 'human_affairs|人文', true, '条约是国与国定的规矩'],
  ['orthodox|正统', 'human_affairs|人文', true, '正统是人为判定的'],
  ['system|制度', 'human_affairs|人文', true, '制度是人定的'],
  ['police|警', 'human_affairs|人文', true, '警察是国家机器的执行机构'],
  ['punish|处罚', 'human_affairs|人文', true, '处罚是法律的执行'],
  ['rights|权利', 'human_affairs|人文', true, '权利是制度规定的资格'],
  ['duty|责任', 'human_affairs|人文', true, '责任是制度规定的义务'],
];
for (const [a, b, want, note] of LAW) {
  const got = I.reasoner.isA(a, b);
  check(`isA(${a}, ${b}) = ${got}  [${note}]`, got, want);
}

// 罪不是行为本身，是行为经过法律判断之后落到的位置。
// 「抢」是行为，「有罪」是抢被判定之后的状态——两个不是一类东西。
const CRIME = [
  ['guilty|有罪', 'Situation|状况', true, '有罪是一种状况'],
  ['guilty|有罪', 'human_affairs|人文', true, '有罪是法律定义的'],
  ['unlawful|非法', 'Properness|适当性', true, '非法是正当性判断'],
  ['unlawful|非法', 'human_affairs|人文', true, '合法性由法律定义'],
  ['rob|抢', 'guilty|有罪', false, '抢是行为，有罪是判定结果'],
  ['rob|抢', 'take|取', true, '抢是强取'],
  ['despicable|卑劣', 'guilty|有罪', false, '卑劣是道德结论，不是法律结论'],
  ['despicable|卑劣', 'immoral|不道德', true, '卑劣是不道德的一种'],
  ['habitual|习惯性', 'guilty|有罪', false, '习惯性是频度值，不是罪'],
  ['criminal|刑事', 'guilty|有罪', false, '刑事是警务领域的事情'],
  ['criminal|刑事', 'police|警', true, '刑事属于警务'],
];
for (const [a, b, want, note] of CRIME) {
  const got = I.reasoner.isA(a, b);
  check(`isA(${a}, ${b}) = ${got}  [${note}]`, got, want);
}

// 法律和道德是同一件事的两个层级：都在约束人的行为，都在人文层。
// 区别在强制力和高度——法律是国家强制的底线，道德是舆论约束的高线。
// 两套评价体系不能互相顶替：卑劣是道德结论，有罪是法律结论。
const LAWVS = [
  ['Morality|道德', 'human_affairs|人文', true, '道德是人文层的评价体系'],
  ['Morality|道德', 'Behavior|举止', true, '道德挂在品性上（主链）'],
  ['immoral|不道德', 'Morality|道德', true, '不道德是道德评价的否定端'],
  ['despicable|卑劣', 'human_affairs|人文', true, '卑劣在人文层'],
  ['despicable|卑劣', 'Morality|道德', true, '卑劣是道德评价，走的是道德这条线'],
];
for (const [a, b, want, note] of LAWVS) {
  const got = I.reasoner.isA(a, b);
  check(`isA(${a}, ${b}) = ${got}  [${note}]`, got, want);
}

// ============ 十、骗不是罪：行为与判定的分离 ============
console.log('\n======== 十、骗不是罪：行为与判定的分离 ========\n');

// 「骗」是一种行为，行为本身不是罪。
// 罪 = 行为 + 主观恶性 + 后果，三样都够了才越过法律那条底线。
// 善意隐瞒、开玩笑同样是骗，但不损人、没后果、不越线。
const DECEIT = [
  ['cheat|骗', 'deceive|欺骗', true, '骗的本质是使人产生错误认识'],
  ['cheat|骗', 'MakeMisunderstand|使误知', true, '骗是使人误知的一种'],
  ['cheat|骗', 'take|取', false, '善意隐瞒和开玩笑不取任何东西'],
  ['deceive|欺骗', 'AlterKnowledge|变感知', true, '欺骗是改变他人知道什么'],
  ['cheat|骗', 'ActGeneral|泛动', true, '骗是动作'],
  ['cheat|骗', 'human_affairs|人文', false, '动作不在四层树里，骗没有领域归属'],
  ['TalkNonsense|瞎说', 'express|表示', true, '瞎说是表示，不是让人信假'],
  ['TalkNonsense|瞎说', 'MakeMisunderstand|使误知', false, '瞎说可以没人信'],
];
for (const [a, b, want, note] of DECEIT) {
  const got = I.reasoner.isA(a, b);
  check(`isA(${a}, ${b}) = ${got}  [${note}]`, got, want);
}

// 定罪看两维：主观恶性（故意 / 过失 / 无意）和后果（轻微 / 严重 / 极）。
// 同一件事，故意和无意判得不一样；同样故意，后果轻重判得也不一样。
const SENTENCE = [
  ['Intentionality|意图性', 'Behavior|举止', true, '意图性是品性'],
  ['unintentional|无意', 'Intentionality|意图性', true, '无意是意图性的一个值'],
  ['DegreeValue|程度值', 'PropertyValue|特性值', true, '程度值是特性值'],
  ['noncritical|轻微', 'DegreeValue|程度值', true, '轻微是后果的一档'],
  ['serious|严重', 'DegreeValue|程度值', true, '严重是后果的一档'],
  ['extreme|极', 'DegreeValue|程度值', true, '极是后果的一档'],
  ['Selfishness|私心', 'Behavior|举止', true, '私心是品性'],
  ['selfish|自私', 'Selfishness|私心', true, '自私是私心的表现'],
];
for (const [a, b, want, note] of SENTENCE) {
  const got = I.reasoner.isA(a, b);
  check(`isA(${a}, ${b}) = ${got}  [${note}]`, got, want);
}

// 改变类动作的总骨：变属性 / 变领属 / 变感知 / 变是非 四条并列，
// 各自下面才是具体动作。这四条在 HowNet 里全是孤根。
const ALTER = [
  ['AlterAttribute|变属性', 'ActGeneral|泛动', true, '变属性是动作'],
  ['AlterPossession|变领属', 'ActGeneral|泛动', true, '变领属是动作'],
  ['AlterKnowledge|变感知', 'ActGeneral|泛动', true, '变感知是动作'],
  ['AlterIsa|变是非', 'ActGeneral|泛动', true, '变是非是动作'],
  ['AlterColor|变颜色', 'AlterAppearance|变外观', true, '变颜色是变外观'],
  ['AlterBrightness|变亮度', 'AlterColor|变颜色', true, '变亮度是颜色的一个维度'],
  ['AlterProperty|变特性', 'AlterAttribute|变属性', true, '变特性是变属性'],
  ['AlterProperty|变特性', 'medical|医', false, '医是领域，不是上位'],
  ['AlterProperty|变特性', 'kill|杀害', false, '杀害是结果，不是上位'],
  ['take|取', 'AlterPossession|变领属', true, '取是变领属'],
];
for (const [a, b, want, note] of ALTER) {
  const got = I.reasoner.isA(a, b);
  check(`isA(${a}, ${b}) = ${got}  [${note}]`, got, want);
}

// ============ 汇总 ============
console.log(`\n${pass} 过 / ${fail} 挂`);
if (fail) {
  console.log('挂的：');
  for (const b of bad) console.log('  -', b);
  process.exitCode = 1;
}
