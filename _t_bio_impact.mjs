/**
 * _t_bio_impact.mjs —— 第四单元第七章「人类活动对生物圈的影响」验收测试
 *
 * 课本编题 40 道（V01~V40，全部带出处）+ 换皮 14 道（U01~U14）+ 对抗 22 对 + 义原层自检
 *
 * 题源说明：本章同样没有拿到成套真题，V 组全部从课本原文编（标「课本·七下 p.xx 编」），
 * 不编造年份地区。本章是全书唯一一节「社会议题型」内容，考点不在机制推演，
 * 而在判据与概念对：pH 基准、温室效应的两面、纸制品不等于环保、退耕不等于全种树。
 */

import { solveImpact } from './bio/human_impact_solver.mjs';
import {
  POPULATION_WORLD, POPULATION_CHINA, POPULATION_POLICY, HUMAN_IMPACT, ALGAE_BLOOM,
  INVASION, ACID_RAIN, ACID_RAIN_EXPERIMENT, WATER_POLLUTION, GREENHOUSE,
  RESTORE_LAND, GARBAGE_SORT, GREEN_CHOICE, ECO_PLAN,
  impactOf, invasionCaseOf, acidHarmOf, greenhouseEffectOf, greenChoiceOf,
} from './bio/human_impact.mjs';

/* ══════════════════════════════════════════════════════════════
   课本编题
   ══════════════════════════════════════════════════════════════ */

const REAL = [
  /* ── 第一节 人口增长 ── */
  { id: 'V01', type: 'population', want: 'C', src: '课本·七下 p.102 编',
    stem: '2011年，世界人口突破了：',
    opts: ['A. 10亿', 'B. 20亿', 'C. 70亿', 'D. 65亿'] },
  { id: 'V02', type: 'population', want: 'A', src: '课本·七下 p.102 资料分析编',
    stem: '1949年，我国人口数量为：',
    opts: ['A. 5.42亿', 'B. 6.72亿', 'C. 8.07亿', 'D. 13.35亿'] },
  { id: 'V03', type: 'judge', want: '√', src: '课本·七下 p.102 编',
    claim: '从20世纪中期开始至今，世界人口快速增长。', opts: [] },
  { id: 'V04', type: 'judge', want: '√', src: '课本·七下 p.102 编',
    claim: '人类出现后很长一段时期里，由于人口数量少，人类对环境的影响很有限。', opts: [] },
  { id: 'V05', type: 'judge', want: '√', src: '课本·七下 p.102~103 编',
    claim: '为了控制人口数量和提高人口素质，我国已经把计划生育列为一项基本国策。', opts: [] },
  { id: 'V06', type: 'judge', want: '√', src: '课本·七下 p.102 编',
    claim: '我国是世界第一人口大国。', opts: [] },
  { id: 'V07', type: 'judge', want: '×', src: '课本·七下 p.102 编',
    claim: '资源和环境问题都是由于人口增长过快造成的。', opts: [] },

  /* ── 第一节 人类活动影响生态环境 ── */
  { id: 'V08', type: 'impactKind', want: 'B', src: '课本·七下 p.104 图4-61 编',
    stem: '下列人类活动中，有利于改善生态环境的是：',
    opts: ['A. 滥伐森林', 'B. 建立自然保护区', 'C. 乱捕鸟类', 'D. 随意排放污水'] },
  { id: 'V09', type: 'judge', want: '√', src: '课本·七下 p.104 编',
    claim: '人类活动既有可能破坏环境，也可以改善环境。', opts: [] },
  { id: 'V10', type: 'judge', want: '×', src: '课本·七下 p.104 编',
    claim: '人类活动对环境造成的破坏都是无法修复的。', opts: [] },
  { id: 'V11', type: 'judge', want: '√', src: '课本·七下 p.104 编',
    claim: '植树造林不只为获取木材，更重要的是恢复植被、改善生态。', opts: [] },

  /* ── 第一节 水华 ── */
  { id: 'V12', type: 'algaeBloom', want: 'A', src: '课本·七下 p.104 问题3 编',
    stem: '我国不少湖泊发生严重污染，蓝藻等大量滋生形成水华，鱼虾难以生存。鱼虾死亡的直接原因是：',
    opts: ['A. 水体缺氧', 'B. 湖水变臭', 'C. 水温升高', 'D. 湖泊面积缩小'] },

  /* ── 第一节 生物入侵 ── */
  { id: 'V13', type: 'invasion', want: 'D', src: '课本·七下 p.106 编',
    stem: '下列各项中，属于生物入侵的是：',
    opts: ['A. 我国从国外引进优良品种的肉牛', 'B. 公园里栽种从南方引进的观赏植物',
      'C. 农田里喷洒农药杀死害虫', 'D. 薇甘菊在我国南方沿海迅速蔓延，当地植被受害'] },
  { id: 'V14', type: 'invasion', want: 'B', src: '课本·七下 p.106 编',
    stem: '野兔在澳大利亚以惊人速度繁殖，主要原因是：',
    opts: ['A. 野兔繁殖能力比在其他地区强', 'B. 气候适宜且缺少天敌',
      'C. 澳大利亚没有其他食草动物', 'D. 野兔的食物比其他地区多'] },
  { id: 'V15', type: 'invasion', want: 'C', src: '课本·七下 p.106 编',
    stem: '薇甘菊被称为「植物杀手」，它危害当地植物的方式是：',
    opts: ['A. 啃食当地植物的根', 'B. 分泌毒素毒死当地植物',
      'C. 缠绕或覆盖当地植物，夺走阳光和养料', 'D. 与当地植物争夺传粉昆虫'] },
  { id: 'V16', type: 'invasion', want: 'A', src: '课本·七下 p.106~107 编',
    stem: '地中海实蝇至今没有侵入我国，主要原因是：',
    opts: ['A. 我国明令禁止从疫区进口水果、禁止携带新鲜果蔬入境',
      'B. 地中海实蝇不适应我国气候', 'C. 我国没有地中海实蝇能危害的水果',
      'D. 地中海实蝇繁殖能力弱'] },
  { id: 'V17', type: 'judge', want: '×', src: '课本·七下 p.106 编',
    claim: '外来物种都是入侵物种。', opts: [] },
  { id: 'V18', type: 'judge', want: '√', src: '课本·七下 p.107 编',
    claim: '生物入侵不受时间和国界的限制。', opts: [] },

  /* ── 第二节 酸雨 ── */
  { id: 'V19', type: 'acidPH', want: 'B', src: '课本·七下 p.108 编',
    stem: '酸雨的pH：',
    opts: ['A. 等于7', 'B. 小于5.6', 'C. 大于7', 'D. 小于7'] },
  { id: 'V20', type: 'acidPH', want: 'A', src: '课本·七下 p.108 编',
    stem: '正常雨水的pH约为：',
    opts: ['A. 5.6', 'B. 7', 'C. 8.4', 'D. 0'] },
  { id: 'V21', type: 'judge', want: '×', src: '课本·七下 p.108 编',
    claim: 'pH小于7的雨水就是酸雨。', opts: [] },
  { id: 'V22', type: 'judge', want: '√', src: '课本·七下 p.108 编',
    claim: '常温下，pH等于7的溶液呈中性。', opts: [] },
  { id: 'V23', type: 'judge', want: '√', src: '课本·七下 p.108 编',
    claim: '酸雨主要是人为地向大气中排放大量酸性物质造成的。', opts: [] },
  { id: 'V24', type: 'acidHarm', want: 'A', src: '课本·七下 p.109 编',
    stem: '酸雨可以使土壤中的养分发生化学变化，从而：',
    opts: ['A. 不能被植物吸收利用', 'B. 被植物吸收得更快', 'C. 转化为氧气释放',
      'D. 变成无机盐沉积下来'] },
  { id: 'V25', type: 'judge', want: '√', src: '课本·七下 p.109 编',
    claim: '酸雨可以引起水源酸化，影响饮用，威胁人们的健康。', opts: [] },
  { id: 'V26', type: 'acidMeasure', want: 'C', src: '课本·七下 p.109 编',
    stem: '控制酸雨的根本措施是：',
    opts: ['A. 多植树造林', 'B. 把工厂搬到郊区',
      'C. 通过净化装置，减少燃烧煤、石油等燃料时污染物的排放', 'D. 下雨时减少外出'] },
  { id: 'V27', type: 'pickFalse', want: 'D', src: '课本·七下 p.110 练习1 原题',
    stem: '下列关于酸雨的叙述，不正确的是：',
    opts: ['A. 酸雨不仅影响植物的生长，还腐蚀建筑物',
      'B. 酸雨主要发生在工厂林立的城市及近郊',
      'C. 酸雨可以使河流和湖泊酸化，威胁人们的健康',
      'D. 酸雨是工厂排放的烟雾造成的，与机动车排放尾气无关'] },
  { id: 'V28', type: 'acidExperiment', want: 'B', src: '课本·七下 p.108 编',
    stem: '在「模拟探究酸雨对生物的影响」实验中，模拟酸雨是用什么配制的？',
    opts: ['A. 氢氧化钠和清水', 'B. 食醋和清水', 'C. 食盐和清水', 'D. 石灰水和清水'] },
  { id: 'V29', type: 'acidExperiment', want: 'A', src: '课本·七下 p.108 编',
    stem: '模拟探究酸雨对生物的影响时，判断酸雨是否造成危害的指标是：',
    opts: ['A. 种子的发芽率或幼苗的生长状况', 'B. 土壤的颜色变化',
      'C. 空气的湿度变化', 'D. 容器中液体的体积变化'] },
  { id: 'V30', type: 'acidExperiment', want: 'C', src: '课本·七下 p.108 编',
    stem: '探究酸雨对种子发芽的影响时，必须设置的对照组的处理是：',
    opts: ['A. 用浓度更高的酸雨处理', 'B. 不浇水', 'C. 用等量清水处理', 'D. 放在暗处'] },

  /* ── 第二节 温室效应 ── */
  { id: 'V31', type: 'greenhouse', want: 'B', src: '课本·七下 p.111 编',
    stem: '大气中的二氧化碳等气体能截留和吸收地表放散出的热量，起到类似温室玻璃的作用，这种现象叫做：',
    opts: ['A. 臭氧层空洞', 'B. 温室效应', 'C. 酸雨', 'D. 水华'] },
  { id: 'V32', type: 'judge', want: '×', src: '课本·七下 p.111 编',
    claim: '温室效应是一种环境污染现象。', opts: [] },
  { id: 'V33', type: 'judge', want: '√', src: '课本·七下 p.111 编',
    claim: '正是有了温室效应，地球才保持了相对稳定的气温，从而利于生命繁衍生息。', opts: [] },
  { id: 'V34', type: 'judge', want: '√', src: '课本·七下 p.111 编',
    claim: '近几十年来化石燃料大量开采和使用，导致温室效应增强。', opts: [] },
  { id: 'V35', type: 'greenhouse', want: 'A', src: '课本·七下 p.111 编',
    stem: '温室效应增强引起全球气候变暖，可能造成的后果是：',
    opts: ['A. 冰川加速融化，海平面上升', 'B. 地球进入冰期',
      'C. 大气中氧气含量增加', 'D. 酸雨范围缩小'] },

  /* ── 第二节 水污染 ── */
  { id: 'V36', type: 'waterPollution', want: 'C', src: '课本·七下 p.110 编',
    stem: '排入水中的有毒有害物质接触人体，可能增加基因突变的概率，从而：',
    opts: ['A. 使人体的免疫力增强', 'B. 使人的寿命延长', 'C. 诱发癌症', 'D. 使人的身高增加'] },
  { id: 'V37', type: 'waterPollution', want: 'B', src: '课本·七下 p.110 编',
    stem: '水中的汞、镉、砷等重金属污染物危害人体健康的主要途径是：',
    opts: ['A. 直接被人体的皮肤吸收', 'B. 通过食物链不断积累',
      'C. 随呼吸进入肺', 'D. 在体内被分解后产生毒素'] },
  { id: 'V38', type: 'judge', want: '√', src: '课本·七下 p.110 编',
    claim: '我国于2008年颁布了《中华人民共和国水污染防治法》。', opts: [] },
  { id: 'V39', type: 'judge', want: '×', src: '课本·七下 p.110 编',
    claim: '水污染防治应当以治理为主。', opts: [] },

  /* ── 第三节 保护生态环境的计划 ── */
  { id: 'V40', type: 'garbage', want: 'B', src: '课本·七下 p.113 编',
    stem: '在居民小区摆放不同颜色、不同标志的垃圾桶，主要意义是：',
    opts: ['A. 让小区看起来更整齐', 'B. 便于垃圾分类处理，对保护环境和回收资源都有益',
      'C. 增加环卫工人的工作量', 'D. 减少垃圾的总量'] },
  { id: 'V41', type: 'greenChoice', want: 'C', src: '课本·七下 p.113 练习1 原题',
    stem: '为了保护环境，购买下列生活用品时应当优先选择的是：',
    opts: ['A. 纸质贺卡', 'B. 含磷洗衣粉', 'C. 节能荧光灯', 'D. 一次性筷子'] },
  { id: 'V42', type: 'restoreLand', want: 'D', src: '课本·七下 p.114 编',
    stem: '我国西部地区最为突出的生态环境问题是：',
    opts: ['A. 酸雨、水华、垃圾围城', 'B. 人口过多、粮食短缺、能源不足',
      'C. 噪声污染、光污染、热污染', 'D. 水土流失、荒漠化和沙尘暴'] },
  { id: 'V43', type: 'restoreLand', want: 'A', src: '课本·七下 p.114 编',
    stem: '造成西部地区水土流失、荒漠化和沙尘暴的重要原因是：',
    opts: ['A. 毁林毁草开荒和陡坡种粮', 'B. 降水过多', 'C. 人口过少', 'D. 森林面积过大'] },
  { id: 'V44', type: 'restoreLand', want: 'C', src: '课本·七下 p.114 编',
    stem: '退耕还林还草应当遵循的原则是：',
    opts: ['A. 一律种上乔木', 'B. 全部改种牧草', 'C. 宜乔则乔、宜灌则灌、宜草则草，乔灌草结合',
      'D. 优先种植经济作物'] },
  { id: 'V45', type: 'judge', want: '×', src: '课本·七下 p.114 编',
    claim: '退耕还林还草就是把坡耕地全部种上乔木。', opts: [] },
  { id: 'V46', type: 'judge', want: '√', src: '课本·七下 p.114 编',
    claim: '全国70%以上的坡耕地集中在西北地区。', opts: [] },
];

/* ══════════════════════════════════════════════════════════════
   换皮测试：把题面换掉，看是「会判」还是「背题面」
   ══════════════════════════════════════════════════════════════ */

const SHIFTED = [
  { id: 'U01', want: '×', claim: '雨水只要 pH 不到 7，就可以叫酸雨。' },
  { id: 'U02', want: '√', claim: '没被污染的地方下的雨，pH 也达不到 7，大约在 5.6 上下。' },
  { id: 'U03', want: '×', claim: '温室效应是工业时代才出现的污染问题，没有它地球照样好好的。' },
  { id: 'U04', want: '√', claim: '煤和石油烧得越多，大气里二氧化碳越多，地球散热就越困难。' },
  { id: 'U05', want: '×', claim: '只要一个物种是从外国来的，它就算入侵物种。' },
  { id: 'U06', want: '√', claim: '澳大利亚的野兔之所以泛滥，是因为那儿没人打它、气候又合适。' },
  { id: 'U07', want: '×', claim: '地中海实蝇已经在我国定殖了。' },
  { id: 'U08', want: '√', claim: '湖泊里氮磷多了，藻类就疯长，水里的氧被耗光，鱼虾活不了。' },
  { id: 'U09', want: '×', claim: '纸做的东西都比塑料环保。' },
  { id: 'U10', want: '√', claim: '把陡坡上的耕地停下来种树或种草，是减少泥沙进黄河的办法。' },
  { id: 'U11', want: '×', claim: '退耕还林就是凡有坡的地方统统栽上树。' },
  { id: 'U12', want: '√', claim: '垃圾分类既能减少污染，也能把还能用的东西捡回来。' },
  { id: 'U13', want: '×', claim: '人类把环境弄坏了，就再也修不回来了。' },
  { id: 'U14', want: '√', claim: '酸雨不是只在厂区附近下，它飘得远，能跨地区。' },
];

/* ══════════════════════════════════════════════════════════════
   对抗测试：同一件事的真假两版，答案必须跟着翻
   ══════════════════════════════════════════════════════════════ */

const PAIRS = [
  ['酸雨的pH小于5.6。', '酸雨的pH小于7。', '酸雨判据'],
  ['正常雨水的pH约为5.6。', '正常雨水的pH等于7。', '正常雨水基准'],
  ['pH小于7的溶液呈酸性。', 'pH小于7的溶液呈中性。', 'pH酸碱分界'],
  ['温室效应能保持地球气温相对稳定。', '温室效应只会使地球气温升高，没有任何好处。', '温室效应两面'],
  ['温室效应增强是化石燃料大量使用造成的。', '温室效应增强是臭氧层被破坏造成的。', '温室效应成因'],
  ['人类活动既可能破坏环境，也可能改善环境。', '人类活动只会破坏环境。', '人类活动两面'],
  ['建立自然保护区有利于保护珍稀动植物。', '建立自然保护区只是为了发展旅游。', '自然保护区目的'],
  ['外来物种不一定都是入侵物种。', '外来物种都是入侵物种。', '外来物种与入侵种'],
  ['生物入侵不受国界的限制。', '生物入侵只发生在引进它的那个国家。', '入侵无国界'],
  ['地中海实蝇至今没有侵入我国。', '地中海实蝇已经侵入我国。', '实蝇是否入侵'],
  ['酸雨会直接危害植物的芽和叶。', '酸雨只影响土壤，对植物地上部分没有影响。', '酸雨危害部位'],
  ['控制酸雨的根本措施是减少燃烧煤、石油时的污染物排放。', '控制酸雨的根本措施是多植树造林。', '酸雨根本措施'],
  ['酸雨可以使河流和湖泊酸化，影响鱼虾等水生生物。', '酸雨只影响陆地，对水生生物没有影响。', '酸雨影响水体'],
  ['酸雨与机动车排放尾气有关。', '酸雨与机动车排放尾气无关。', '酸雨是否与尾气有关'],
  ['水华造成鱼虾死亡的直接原因是水体缺氧。', '水华造成鱼虾死亡的直接原因是湖水变臭。', '水华致死原因'],
  ['重金属会通过食物链不断积累。', '重金属排入水中后会被微生物分解掉。', '重金属去向'],
  ['水污染防治应当以预防为主。', '水污染防治应当以治理为主。', '水污染防治原则'],
  ['退耕还林还草要宜乔则乔、宜灌则灌、宜草则草。', '退耕还林还草要一律种上乔木。', '退耕原则'],
  ['纸质贺卡不如电子贺卡环保。', '纸质贺卡比电子贺卡环保。', '贺卡环保性'],
  ['含磷洗衣粉会导致水体富营养化。', '含磷洗衣粉不会造成水体富营养化。', '含磷洗衣粉'],
  ['垃圾分类对保护环境和回收资源都有益。', '垃圾分类只保护环境，不能回收资源。', '垃圾分类意义'],
  ['资源和环境问题不都是人口增长过快造成的。', '资源和环境问题都是由于人口增长过快造成的。', '人口与资源环境'],
];

/* ══════════════════════════════════════════════════════════════
   跑分
   ══════════════════════════════════════════════════════════════ */

function run(list, tag) {
  console.log(`\n══ ${tag} ══\n`);
  let right = 0, doubt = 0, wrong = 0;
  const doubts = [], fails = [];

  for (const c of list) {
    let r = null;
    try { r = solveImpact(c); } catch (e) { r = { ans: null, chain: [`抛异常：${e.message}`] }; }
    const got = r ? r.ans : null;
    let mark;
    if (got === c.want) { right++; mark = '✔'; }
    else if (got === null) { doubt++; mark = '疑'; doubts.push({ c, r }); }
    else { wrong++; mark = '✘'; fails.push({ c, got, r }); }
    console.log(`${mark} ${c.id} [${String(c.type || 'judge').padEnd(15)}] 期望 ${String(c.want).padEnd(3)} 实得 ${String(got ?? '疑').padEnd(3)}  ${c.src || ''}`);
  }

  const answered = right + wrong;
  console.log(`\n── ${tag}汇总 ──`);
  console.log(`硬答 ${answered}：对 ${right}，错 ${wrong}，硬答正确率 ${answered ? (right / answered * 100).toFixed(1) : '0.0'}%`);
  console.log(`报疑 ${doubt}，覆盖率 ${(answered / list.length * 100).toFixed(1)}%`);

  for (const f of fails) {
    console.log(`\n✘ ${f.c.id} 期望 ${f.c.want} 实得 ${f.got}  ${String(f.c.stem || f.c.claim).slice(0, 70)}`);
    for (const c of f.r.chain) console.log(`    · ${c}`);
  }
  for (const d of doubts) {
    console.log(`\n疑 ${d.c.id} 期望 ${d.c.want}  ${String(d.c.stem || d.c.claim).slice(0, 70)}`);
    for (const c of d.r.chain) console.log(`    · ${c}`);
  }

  return { right, doubt, wrong, total: list.length };
}

const a = run(REAL, '课本编题');
const b = run(SHIFTED, '换皮测试（判「会判」还是「背题面」）');

/* ══════════════════════════════════════════════════════════════
   对抗测试
   ══════════════════════════════════════════════════════════════ */

console.log('\n══ 对抗测试（同一件事的真假两版，答案必须跟着翻）══\n');
let pairOk = 0, pairBad = 0;
for (const [t, f, tag] of PAIRS) {
  const rt = solveImpact({ type: 'judge', claim: t });
  const rf = solveImpact({ type: 'judge', claim: f });
  const gt = rt ? rt.ans : null, gf = rf ? rf.ans : null;
  const good = gt === '√' && gf === '×';
  if (good) pairOk++;
  else pairBad++;
  console.log(`${good ? '✔' : '✘'} ${tag}：真版 ${String(gt ?? '疑')}，假版 ${String(gf ?? '疑')}`);
  if (!good) {
    console.log(`    真版「${t}」`);
    console.log(`    假版「${f}」`);
  }
}
console.log(`\n对抗 ${PAIRS.length} 对：翻对 ${pairOk}，没翻 ${pairBad}`);

/* ══════════════════════════════════════════════════════════════
   义原层自检
   ══════════════════════════════════════════════════════════════ */

console.log('\n══ 义原层自检 ══\n');
let ok = 0, bad = 0;
function chk(name, cond, detail = '') {
  if (cond) { ok++; console.log(`✔ ${name}`); }
  else { bad++; console.log(`✘ ${name}${detail ? ' —— ' + detail : ''}`); }
}

/* 人口：数据点单调递增 */
chk('世界人口数据点递增', POPULATION_WORLD.points.every((p, i, arr) => i === 0
  || parseFloat(p.value) > parseFloat(arr[i - 1].value)));
chk('我国人口数据点递增（跳过缺项）',
  POPULATION_CHINA.points.filter(p => p.value).every((p, i, arr) => i === 0
    || parseFloat(p.value) > parseFloat(arr[i - 1].value)));
chk('1989 年数据按 R-C29 报缺不猜', POPULATION_CHINA.points.find(p => p.year === 1989).value === null);
chk('计划生育两个目的都在', POPULATION_POLICY.goal.includes('控制人口数量')
  && POPULATION_POLICY.goal.includes('提高人口素质'));

/* 人类活动两面性 */
chk('人类活动破坏类 6 项', HUMAN_IMPACT.destroy.length === 6);
chk('人类活动改善类 5 项', HUMAN_IMPACT.improve.length === 5);
chk('植树造林归在改善类', impactOf('植树造林').kind === 'improve');
chk('滥伐森林归在破坏类', impactOf('滥伐森林').kind === 'destroy');
chk('建立自然保护区归在改善类', impactOf('自然保护区').kind === 'improve');

/* 水华：因果链不能停在「水臭」 */
chk('水华致死机制里有「缺氧」', ALGAE_BLOOM.mechanism.includes('缺氧'));
chk('水华成因是湖泊污染', ALGAE_BLOOM.cause.includes('污染'));

/* 生物入侵：定义两条件 */
chk('生物入侵定义含「迁移」与「危害」两个条件',
  INVASION.def.includes('迁移') && INVASION.def.includes('严重危害'));
chk('入侵条件拆成两条', INVASION.conditions.length === 2);
chk('三个案例都在', INVASION.cases.length === 3);
chk('野兔案例落点是「缺天敌」', INVASION.cases[0].lesson.includes('缺天敌'));
chk('薇甘菊案例落点是「抢阳光养料」', INVASION.cases[1].lesson.includes('抢养分'));
chk('地中海实蝇是「没进来」的反例', INVASION.cases[2].result.includes('没有侵入'));

/* 酸雨：三个基准必须分开 */
chk('酸雨判据是 5.6 不是 7', ACID_RAIN.ph.threshold.includes('5.6'));
chk('正常雨水 pH 约 5.6', ACID_RAIN.ph.normal.includes('5.6'));
chk('pH=7 才是中性', ACID_RAIN.ph.neutral.includes('7'));
chk('酸雨危害四条', ACID_RAIN.harms.length === 4);
chk('酸雨根本措施是减排放', ACID_RAIN.measure.includes('净化装置'));
chk('酸雨危害里含「芽和叶」', ACID_RAIN.harms.some(h => h.includes('芽') && h.includes('叶')));

/* 模拟实验：三要素 */
chk('模拟酸雨用食醋配', ACID_RAIN_EXPERIMENT.material.includes('食醋'));
chk('实验指标是发芽率或幼苗生长', ACID_RAIN_EXPERIMENT.indicator.includes('发芽率'));
chk('必须设清水对照', ACID_RAIN_EXPERIMENT.controls.some(c => c.includes('清水')));

/* 温室效应：机制 + 两面 */
chk('温室效应机制是截留地表热量', GREENHOUSE.mechanism.includes('截留'));
chk('温室效应有正面作用', GREENHOUSE.positive.includes('稳定'));
chk('温室效应增强源于化石燃料', GREENHOUSE.enhanceCause.includes('化石燃料'));
chk('全球变暖后果含冰川融化', GREENHOUSE.consequences.some(c => c.includes('冰川')));

/* 水污染 */
chk('重金属沿食物链积累', WATER_POLLUTION.chain.includes('食物链'));
chk('水污染防治原则是预防为主', WATER_POLLUTION.principle.includes('预防为主'));
chk('水污染防治法颁布年份是 2008', WATER_POLLUTION.law.includes('2008'));

/* 退耕还林还草 */
chk('西部三大生态问题', RESTORE_LAND.problems.length === 3);
chk('三大问题含水土流失/荒漠化/沙尘暴',
  RESTORE_LAND.problems.join('').includes('水土流失')
  && RESTORE_LAND.problems.join('').includes('荒漠化')
  && RESTORE_LAND.problems.join('').includes('沙尘暴'));
chk('退耕原则是宜乔宜灌宜草', RESTORE_LAND.principle.includes('宜乔')
  && RESTORE_LAND.principle.includes('宜草'));
chk('退耕原则里没有「一律种乔木」', !RESTORE_LAND.principle.includes('一律'));

/* 绿色消费：纸制品不等于环保 */
chk('电子贺卡在推荐项里', greenChoiceOf('电子贺卡').green === true);
chk('纸质贺卡不在推荐项里', greenChoiceOf('纸质贺卡').green === false);
chk('一次性筷子不在推荐项里', greenChoiceOf('一次性筷子').green === false);
chk('节能荧光灯在推荐项里', greenChoiceOf('节能荧光灯').green === true);
chk('含磷洗衣粉不在推荐项里', greenChoiceOf('含磷洗衣粉').green === false);
chk('无磷洗衣粉在推荐项里', greenChoiceOf('无磷洗衣粉').green === true);
chk('垃圾分类两个作用都在', GARBAGE_SORT.benefit.includes('保护环境')
  && GARBAGE_SORT.benefit.includes('回收资源'));
chk('调查步骤含实地调查与资料收集', ECO_PLAN.steps.length >= 4
  && ECO_PLAN.steps.some(x => x.includes('实地调查')));

/* ══════════════════════════════════════════════════════════════
   总计
   ══════════════════════════════════════════════════════════════ */

console.log('\n══ 总计 ══');
const R = a.right + b.right, W = a.wrong + b.wrong, D = a.doubt + b.doubt;
const answered = R + W;
console.log(`硬答 ${answered}：对 ${R}，错 ${W}，硬答正确率 ${answered ? (R / answered * 100).toFixed(1) : '0.0'}%`);
console.log(`报疑 ${D}，总覆盖率 ${(answered / (a.total + b.total) * 100).toFixed(1)}%`);
console.log(`义原层自检 ${ok} 对 ${bad} 错`);
console.log(`对抗测试 ${PAIRS.length} 对：翻对 ${pairOk}，没翻 ${pairBad}`);
if (W === 0 && D === 0 && bad === 0 && pairBad === 0) console.log('\n全绿。');
