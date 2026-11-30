/**
 * _t_bio_ch1_holdout.mjs —— 留出集（held-out）泛化验证
 *
 * 为什么必须有这个文件：
 *   _t_bio_ch1.mjs 的 37/37 是假的。那批题的对象名是我一条条看着题
 *   填进 KNOWN_OBJECTS 的，等于把答案背下来了 —— 这正是主人今天
 *   说的「换皮即崩」：学的是题面不是能力。
 *
 *   所以这批题全部来自另外几个来源（学科网、组卷网、21世纪教育网、
 *   各地期中期末卷），开发时没见过。跑之前一行引擎代码都不改。
 *
 * 判分分两层（这是关键）：
 *   ① 全量正确率 —— 引擎真实表现
 *   ② 逻辑正确率 —— 剔除「对象名不在已知库」的题后重算
 *      这两层的差值就是「词典不够」和「不会判」的比例。
 *      词典不够可以补，逻辑错了才是设计问题。
 *
 * 运行：node _t_bio_ch1_holdout.mjs
 */

import {
  judgeOrganism,
  classifyPhenomenon,
  isLifePhenomenon,
  criterionValid,
  parseCriterion,
  KNOWN_OBJECTS,
} from './bio/judge.mjs';

const Q = [
  /* ── 生物 / 非生物 ──────────────────────────────────── */
  { id: 'H01', type: 'pick_bio', stem: '下列属于生物的是（　）',
    options: ['木马病毒', '烤乳猪', '蘑菇', '机器人'], answer: 'C', src: '广东河源连平县期末' },
  { id: 'H02', type: 'pick_bio', stem: '自然界中生物的形态和特征多种多样，下列属于生物的是（　）',
    options: ['逐年增粗、长高的小树', '漫天飞舞的雪花', '恐龙化石', '溶洞中长高的石笋'], answer: 'A', src: '2026中考一轮复习学案·典例2' },
  { id: 'H03', type: 'pick_bio', stem: '下列对中国部分美景的表述中，包含生物的是（　）',
    options: ['黄山怪石', '吉林雾凇', '壶口瀑布', '西湖荷花'], answer: 'D', src: '学科网 1.1 认识生物 本章检测' },
  { id: 'H04', type: 'pick_group', stem: '下列选项中都属于生物的是：①水稻 ②钟乳石 ③机器人 ④珊瑚虫 ⑤蓝藻 ⑥土壤',
    options: ['①②③', '①④⑤', '①⑤⑥', '④⑤⑥'], answer: 'B', src: '学科网 1.1 认识生物 章节练习' },
  { id: 'H05', type: 'pick_group', stem: '下列都是生物的一组是（　）',
    options: ['机器猫、蛇、蚯蚓', '蘑菇、青蛙、榕树', '海豚、海象、海水', '病毒、牛奶、衣藻'], answer: 'B', src: '博山中学 2026-2027 期中' },
  { id: 'H06', type: 'pick_nocell', stem: '下面哪个选项不是由细胞构成的（　）',
    options: ['松树的叶', '松鼠的肝脏', '馒头上的霉斑', '流感病毒'], answer: 'D', src: '博山中学 2026-2027 期中' },

  /* ── 现象 → 特征 ────────────────────────────────────── */
  { id: 'H07', type: 'pick_trait', stem: '学生听到教官的口令后做出整齐划一的动作，该过程体现了生物的哪一项特征（　）',
    options: ['生物是由细胞构成的', '生物的生活需要营养', '生物能对外界刺激作出反应', '生物能生长、发育和繁殖'], answer: 'C', src: '21世纪教育网 第一单元第一章 单元卷' },
  { id: 'H08', type: 'pick_trait', stem: '俗话说"狗撵兔，差一步"，这一现象说明生物具有的特征是（　）',
    options: ['生物能进行呼吸', '生物能排除体内产生的废物', '生物有遗传和变异的特性', '生物能对外界刺激做出反应'], answer: 'D', src: '21世纪教育网 第一单元第一章 单元卷' },
  { id: 'H09', type: 'pick_trait', stem: '窗台上的小绿植渐渐向窗外有阳光的方向生长，这主要体现了生物（　）',
    options: ['能对外界刺激作出反应', '能进行呼吸', '有遗传和变异的特性', '能排出体内产生的废物'], answer: 'A', src: '21世纪教育网 第一单元第一章 单元卷' },
  { id: 'H10', type: 'pick_trait', stem: '"呦呦鹿鸣，食野之苹"描绘了鹿群在原野上悠闲吃草的场景，鹿吃草体现了（　）',
    options: ['生物的生活需要营养', '生物能进行呼吸', '生物能生长、发育和繁殖', '生物能排出废物'], answer: 'A', src: '学科网 1.1 认识生物 本章检测' },
  { id: 'H11', type: 'pick_trait', stem: '草履虫遇到食醋快速躲避，该现象体现了生物的（　）',
    options: ['应激性', '繁殖', '生长', '发育'], answer: 'A', src: '学科网 1.1 认识生物 章节练习' },
  { id: 'H12', type: 'pick_trait', stem: '变黄的杨树叶能够从树枝上脱落下来，这说明（　）',
    options: ['杨树的生活需要营养', '杨树能够排出体内的废物', '杨树能够生长和繁殖', '杨树能够呼吸'], answer: 'B', src: '博山中学 2026-2027 期中' },
  { id: 'H13', type: 'pick_trait', stem: '雨后竹笋从泥土里快速钻出，逐渐长高，这一现象体现的生物特征是（　）',
    options: ['新陈代谢', '生长', '遗传', '应激性'], answer: 'B', src: '学科网 1.1 认识生物 本章检测' },
  { id: 'H14', type: 'pick_trait', stem: '菟丝子可以用"吸盘"从其他植物获取水、无机盐和有机物，这说明生物（　）',
    options: ['能对外界刺激作出反应', '能进行呼吸', '都有遗传和变异的特性', '生活需要营养'], answer: 'D', src: '组卷网 第一章 认识生物单元测试 B卷' },
  { id: 'H15', type: 'pick_trait', stem: '家中阳台上培育的蒜苗总是向着阳光方向生长，这体现了生物基本特征中的（　）',
    options: ['能繁殖', '能进行呼吸', '能对刺激作出反应', '具有遗传的特性'], answer: 'C', src: '2025 济宁中考' },
  { id: 'H16', type: 'pick_trait', stem: '在窗台上生长的植物幼苗，一段时间后会发生向窗外弯曲的现象，该现象反映生物具有的基本特征是（　）',
    options: ['能遗传变异', '能影响环境', '能对刺激作出反应', '能生长发育和繁殖'], answer: 'C', src: '2025 枣庄中考' },
  { id: 'H17', type: 'pick_trait', stem: '"野火烧不尽，春风吹又生"体现了生物所具有的特征是（　）',
    options: ['生物的生活需要营养', '生物能进行呼吸', '生物能排出身体内产生的废物', '生物能生长和繁殖'], answer: 'D', src: '莘县古云镇中学 第一次月考' },

  /* ── 「与…相同」型 ─────────────────────────────────── */
  { id: 'H18', type: 'pick_trait', stem: '"朵朵葵花向太阳"与下列哪项属于相同的生物特征（　）',
    options: ['鲸浮出水面换气，产生雾状水柱', '含羞草被触碰后，叶片合拢', '种瓜得瓜，种豆得豆', '野火烧不尽，春风吹又生'], answer: 'B', src: '莘县古云镇中学 第一次月考' },
  { id: 'H19', type: 'pick_trait', stem: '下列生命现象中，与"春种一粒粟，秋收万颗子"所体现的生物特征相同的是（　）',
    options: ['大鱼吃小鱼，小鱼吃虾米', '点水蜻蜓款款飞', '朵朵葵花向太阳', '明月别枝惊鹊，清风半夜鸣蝉'], answer: 'B', src: '组卷网 第一章 认识生物单元测试 B卷' },
  { id: 'H20', type: 'pick_trait', stem: '下列现象中，与"河豚在遇到危险时身体会吸气膨胀成一个球体"的现象具有相同特征的是（　）',
    options: ['汗流浃背', '飞蛾扑火', '蜻蜓点水', '猛虎扑食'], answer: 'B', src: '学科网 1.1 认识生物 本章检测' },
  { id: 'H21', type: 'pick_trait', stem: '下列古诗词中，与"红豆生南国，春来发几枝"所体现的生物特征相同的是（　）',
    options: ['离离原上草，一岁一枯荣', '泥融飞燕子，沙暖睡鸳鸯', '明月别枝惊鹊，清风半夜鸣蝉', '争渡，争渡，惊起一滩鸥鹭'], answer: 'A', src: '学科网 1.1 认识生物 章节练习' },
  { id: 'H22', type: 'pick_trait', stem: '含羞草受到碰触时展开的叶片会合拢，下列生命现象中与含羞草所体现的生物特征相同的是（　）',
    options: ['植物落叶', '雄蛙鸣叫招引雌蛙抱对', '小刚躲开树上掉下来的树枝', '大鱼吃小鱼，小鱼吃虾米'], answer: 'C', src: '21世纪教育网 第一单元第一章 单元卷' },
  { id: 'H23', type: 'pick_trait', stem: '李清照《如梦令》"争渡，争渡，惊起一滩鸥鹭"，下列现象与诗句中体现的生命特征相同的是（　）',
    options: ['鲸喷出柱状水雾', '角马发现狮子后逃跑', '酵母菌长出芽体', '桂实生桂，桐实生桐'], answer: 'B', src: '组卷网 第一章 认识生物单元测试 B卷' },
  { id: 'H24', type: 'pick_trait', stem: '襄阳市的市花紫薇俗名痒痒树，手轻轻挠一下树干树叶会颤抖，下列生理现象中与此现象体现了同一生物特征的是（　）',
    options: ['人手被刺后缩回', '鲸的呼吸', '小鸡破壳而出', '幼苗长成大树'], answer: 'A', src: '组卷网 第一章 认识生物单元测试 B卷' },
  { id: 'H25', type: 'pick_trait', stem: '下列生命现象与"种瓜得瓜，种豆得豆"这一生命现象属于同类型的是（　）',
    options: ['螳螂捕蝉', '龙生龙，凤生凤', '含羞草受到触碰后叶片合拢', '金鱼吐泡泡'], answer: 'B', src: '学科网 1.1 认识生物 本章检测' },

  /* ── 生命现象 ──────────────────────────────────────── */
  { id: 'H26', type: 'pick_nonlife', stem: '下列不属于生命现象的是（　）',
    options: ['蜻蜓点水', '钢铁生锈', '公鸡打鸣', '葵花向阳'], answer: 'B', src: '博山中学 2026-2027 期中' },
  { id: 'H27', type: 'pick_nonlife', stem: '公园内的荷花盛开、碧波荡漾、野鸭戏水、鱼儿戏荷，下列描述中没有体现生命现象的是（　）',
    options: ['碧波荡漾', '荷花盛开', '野鸭戏水', '鱼儿戏荷'], answer: 'A', src: '2025 濮阳中考' },
  { id: 'H28', type: 'pick_life', stem: '下列各项能体现生命现象的是（　）',
    options: ['山青水绿', '大漠孤烟', '黄河落日', '楼影沉塘'], answer: 'A', src: '2025 济源中考' },
  { id: 'H29', type: 'pick_life', stem: '自然界因为生物的存在而丰富多彩、生机勃勃，下列能体现生命现象的是（　）',
    options: ['黄河落日', '大漠孤烟', '山青水绿', '楼影沉塘'], answer: 'C', src: '学科网 1.1 认识生物 章节练习' },
  { id: 'H30', type: 'pick_nonlife', stem: '下列诗句描绘的现象中，不包含生命现象的是（　）',
    options: ['两个黄鹂鸣翠柳，一行白鹭上青天', '几处早莺争暖树，谁家新燕啄春泥', '小荷才露尖尖角，早有蜻蜓立上头', '黄河之水天上来，奔流到海不复回'], answer: 'D', src: '学科网 1.1 认识生物 本章检测' },

  /* ── 判据有效性 ────────────────────────────────────── */
  { id: 'H31', type: 'pick_valid', stem: '某公司研制出送餐的智能机器人，下列哪项能作为判断智能机器人是不是生物的标准（　）',
    options: ['是否耗能', '能否运动', '能否说话', '能否生殖'], answer: 'D',
    subject: '机器人', want: 'valid', src: '学科网 1.1 认识生物 章节练习' },
  { id: 'H32', type: 'pick_valid', stem: '下列哪项能作为判断机器人是否属于生物的依据（　）',
    options: ['能否进行简单的动作', '能否与人对话', '能否进行学习', '能否繁殖后代'], answer: 'D',
    subject: '机器人', want: 'valid', src: '广东河源紫金县期末' },
  { id: 'H33', type: 'pick_valid', stem: '工作人员使用"机器狗"来运送铁饼，我们可根据以下哪一特征判断"机器狗"不是生物（　）',
    options: ['能否运动', '能否说话', '能否繁殖', '是否智能'], answer: 'C',
    subject: '机器人', want: 'valid', src: '21世纪教育网 第一单元第一章 单元卷' },
  { id: 'H34', type: 'pick_valid', stem: '2025世界人形机器人运动会中，能判断这些机器人不是生物的依据是机器人（　）',
    options: ['能否说话', '具有一定结构', '能否运动', '能否繁殖'], answer: 'D',
    subject: '机器人', want: 'valid', src: '学科网 1.1 认识生物 章节练习' },
  { id: 'H35', type: 'pick_valid', stem: '某科技企业研发一款生态智能机器，可利用太阳能供能、净化空气，还能模拟植物光合作用制造有机物。判断该智能机器不属于生物的主要依据是（　）',
    options: ['能否感应环境信息', '能否主动净化空气', '能否生长、繁殖后代', '能否利用太阳能'], answer: 'C',
    subject: '机器人', want: 'valid', src: '组卷网 第一章 认识生物单元测试 B卷' },

  /* ── 陈述正误 ──────────────────────────────────────── */
  { id: 'H36', type: 'pick_not_trait', stem: '下列不属于生物共同特征的是（　）',
    options: ['都能进行呼吸', '都能自由运动', '都能生长繁殖', '都需要营养'], answer: 'B', src: '组卷网 第一章 认识生物单元测试 B卷' },
  { id: 'H37', type: 'pick_not_trait', stem: '生物有区别于非生物的一些特征，下列不属于生物特征的是（　）',
    options: ['生物能生长、发育', '生物能遗传和变异', '除病毒外，生物都是由细胞构成的', '生物都能运动'], answer: 'D', src: '学科网 1.1 认识生物 章节练习' },
  { id: 'H38', type: 'pick_valid', stem: '2026年春晚《武BOT》节目中"宇树"机器人带来耍醉拳、舞长剑、后空翻表演，你认为"宇树"机器人（　）',
    options: ['能进行表演，说明它是生物', '不能生长和繁殖，不属于生物', '能模仿人类对话，属于生物对外界刺激的反应', '能充电，说明生物需要营养'], answer: 'B',
    subject: '机器人', want: 'sound', src: '学科网 1.1 认识生物 章节练习' },
];

/* ══════════════════════════════════════════════════════════════════
   解题器（与开发集同构，另加两个新题型）
   ══════════════════════════════════════════════════════════════════ */

const LET = ['A', 'B', 'C', 'D', 'E', 'F'];
const CIRCLED = '①②③④⑤⑥⑦⑧⑨⑩';

function optionToTrait(opt) {
  const o = String(opt);
  if (/应激|对外界刺激|对刺激/.test(o)) return { trait: '应激' };
  if (/呼吸|氧气|二氧化碳/.test(o)) return { trait: '呼吸' };
  if (/营养/.test(o)) return { trait: '营养' };
  if (/排出|排泄|废物/.test(o)) return { trait: '排泄' };
  if (/遗传/.test(o) && /变异/.test(o)) return { trait: '遗传变异' };
  if (/遗传/.test(o) && !/变异/.test(o)) return { trait: '遗传变异', sub: '遗传' };
  if (/变异/.test(o) && !/遗传/.test(o)) return { trait: '遗传变异', sub: '变异' };
  if (/繁殖|生殖/.test(o)) return { trait: '生长繁殖' };
  if (/生长|发育/.test(o)) return { trait: '生长繁殖' };
  if (/细胞/.test(o)) return { trait: '细胞构成' };
  return { trait: null };
}

function splitGroup(opt) {
  return String(opt).split(/[、，,]/).map(s => s.trim()).filter(Boolean);
}

function expandNumbered(stem, opt) {
  const o = String(opt).trim();
  if (!o || ![...o].every(c => CIRCLED.includes(c))) return null;
  const dict = {};
  for (const m of String(stem).matchAll(/([①②③④⑤⑥⑦⑧⑨⑩])\s*([^①②③④⑤⑥⑦⑧⑨⑩]+)/g)) {
    dict[m[1]] = m[2].trim().replace(/[。；;]$/, '');
  }
  const items = [...o].map(c => dict[c]).filter(Boolean);
  return items.length === [...o].length ? items : null;
}

/** 名字在已知库里有没有着落（精确或包含） */
function inLexicon(name) {
  const nm = String(name).replace(/[「」""''‘’"'（）()【】\[\]、，,。．\.·:：;；!！?？\s]/g, '');
  for (const k of Object.keys(KNOWN_OBJECTS)) {
    const kf = k.replace(/[「」""''‘’"'（）()【】\[\]、，,。．\.·:：;；!！?？\s]/g, '');
    if (kf.length >= 2 && nm.includes(kf)) return true;
  }
  return false;
}

function solve(q) {
  const chain = [];
  let pick = null, doubt = false, lexMiss = false;

  switch (q.type) {
    case 'pick_bio':
    case 'pick_nonbio': {
      const want = q.type === 'pick_bio' ? '生物' : '非生物';
      const rs = q.options.map((o, i) => {
        const r = judgeOrganism(o);
        const miss = !inLexicon(o);
        if (miss) lexMiss = true;
        chain.push(`${LET[i]}. ${o} → ${r.verdict}${miss ? '（库中无此名）' : ''}：${r.reason}`);
        return { i, o, r };
      });
      const hit = rs.filter(x => x.r.verdict === want);
      if (hit.length === 1) pick = LET[hit[0].i];
      else if (hit.length === 0) { doubt = true; chain.push(`无「${want}」候选 → 报疑`); }
      else { hit.sort((a, b) => b.r.conf - a.r.conf); pick = LET[hit[0].i]; chain.push('多候选取置信最高'); }
      break;
    }

    case 'pick_group': {
      const rs = q.options.map((o, i) => {
        const items = expandNumbered(q.stem, o) || splitGroup(o);
        const judged = items.map(n => {
          const r = judgeOrganism(n);
          if (!inLexicon(n)) lexMiss = true;
          return { n, r };
        });
        const allBio = judged.every(x => x.r.verdict === '生物');
        chain.push(`${LET[i]}. ${o} → ${judged.map(x => `${x.n}:${x.r.verdict}`).join(' ')}${allBio ? ' ⇒ 全生物' : ''}`);
        return { i, allBio };
      });
      const ok = rs.filter(x => x.allBio);
      if (ok.length === 1) pick = LET[ok[0].i];
      else { doubt = true; if (ok.length > 1) pick = LET[ok[0].i]; }
      break;
    }

    case 'pick_nocell': {
      const rs = q.options.map((o, i) => {
        const r = judgeOrganism(o);
        if (!inLexicon(o)) lexMiss = true;
        const cell = r.cell;
        chain.push(`${LET[i]}. ${o} → ${r.verdict}${cell === 0 ? '，无细胞结构' : cell === 1 ? '，有细胞结构' : ''}`);
        return { i, cell };
      });
      const ok = rs.filter(x => x.cell === 0);
      if (ok.length === 1) pick = LET[ok[0].i];
      else doubt = true;
      break;
    }

    case 'pick_trait': {
      const c = classifyPhenomenon(q.stem);
      chain.push(`题干：${c.trait || c.label || '未匹配'}${c.sub ? '/' + c.sub : ''} —— ${c.why}`);
      if (c.doubt || (!c.trait && !c.label)) { doubt = true; break; }

      if (/相同的是|与.*相同|与之相同|属于同类型|同一生物特征/.test(q.stem)) {
        const rs = q.options.map((o, i) => {
          const ci = classifyPhenomenon(o);
          const same = ci.trait === c.trait && (!c.sub || !ci.sub || ci.sub === c.sub);
          chain.push(`${LET[i]}. ${o} → ${ci.trait || ci.label || '未匹配'}${ci.sub ? '/' + ci.sub : ''} ${same ? '✔同' : ''}`);
          return { i, same };
        });
        const ok = rs.filter(x => x.same);
        if (ok.length === 1) pick = LET[ok[0].i];
        else { doubt = true; if (ok.length > 1) pick = LET[ok[0].i]; }
        break;
      }

      const rs = q.options.map((o, i) => {
        const t = optionToTrait(o);
        let same = t.trait === c.trait;
        if (same && c.sub && t.sub && t.sub !== c.sub) same = false;
        chain.push(`${LET[i]}. ${o} → ${t.trait || '非特征'}${t.sub ? '/' + t.sub : ''} ${same ? '✔' : ''}`);
        return { i, same };
      });
      const ok = rs.filter(x => x.same);
      if (ok.length === 1) pick = LET[ok[0].i];
      else if (ok.length === 0) { doubt = true; chain.push('无匹配 → 报疑'); }
      else pick = LET[ok[0].i];
      break;
    }

    case 'pick_life':
    case 'pick_nonlife': {
      const want = q.type === 'pick_life';
      const rs = q.options.map((o, i) => {
        const r = isLifePhenomenon(o);
        chain.push(`${LET[i]}. ${o} → ${r.isLife === null ? '疑' : r.isLife ? '生命' : '非生命'}：${r.why}`);
        return { i, isLife: r.isLife };
      });
      const hit = rs.filter(x => x.isLife === want);
      if (hit.length === 1) pick = LET[hit[0].i];
      else if (hit.length === 0) doubt = true;
      else { pick = LET[hit[0].i]; chain.push(`多候选 ${hit.map(x => LET[x.i]).join('/')}`); }
      break;
    }

    case 'pick_valid': {
      const v = q.subject ? (KNOWN_OBJECTS[q.subject] && KNOWN_OBJECTS[q.subject].v) : null;
      const rs = q.options.map((o, i) => {
        if (q.want === 'sound') {
          // 「依据 + 结论」型：只有**依据段**才做判据映射。
          // 「能充电，说明生物需要营养」里的「营养」是结论中的术语，
          // 不能反过来当成依据成立 —— 依据是「充电」，而充电不是营养。
          const parts = o.split(/说明|属于|体现|因此|所以|可见|表明|证明/);
          const basis = parts.length > 1 ? parts[0] : o;
          const p = parseCriterion(basis);
          let sound;
          if (!p.inTraits) sound = false;
          else if (p.weak) sound = p.polarity === 'can';
          else sound = true;
          chain.push(`${LET[i]}. ${o} → 依据「${basis.trim()}」→ [${p.feature || '非特征'}]${p.weak ? '(弱)' : ''} ⇒ ${sound ? '成立' : '不成立'}`);
          return { i, sound };
        }
        const c = criterionValid(o);
        chain.push(`${LET[i]}. ${o} → ${c.valid === null ? '疑' : c.valid ? '有效' : '无效'}：${c.why}`);
        return { i, valid: c.valid };
      });
      if (q.want === 'valid') {
        const ok = rs.filter(x => x.valid === true);
        if (ok.length === 1) pick = LET[ok[0].i]; else doubt = true;
      } else if (q.want === 'invalid') {
        const ok = rs.filter(x => x.valid === false);
        if (ok.length === 1) pick = LET[ok[0].i]; else doubt = true;
      } else {
        const ok = rs.filter(x => x.sound === true);
        if (ok.length === 1) pick = LET[ok[0].i]; else doubt = true;
      }
      break;
    }

    case 'pick_not_trait': {
      const rs = q.options.map((o, i) => {
        const t = optionToTrait(o);
        chain.push(`${LET[i]}. ${o} → ${t.trait || '不在七条内'}`);
        return { i, t };
      });
      const ok = rs.filter(x => !x.t.trait);
      if (ok.length === 1) pick = LET[ok[0].i]; else doubt = true;
      break;
    }

    default:
      doubt = true;
      chain.push(`未实现题型 ${q.type}`);
  }

  return { pick, doubt, chain, lexMiss };
}

/* ══════════════════════════════════════════════════════════════════
   跑
   ══════════════════════════════════════════════════════════════════ */

console.log('═'.repeat(72));
console.log('生物义原层 · 七上第一章 · 留出集泛化验证（引擎未改一行）');
console.log('═'.repeat(72));
console.log(`题数 ${Q.length}\n`);

let right = 0, wrong = 0, doubtN = 0;
const fails = [], doubts = [];

for (const q of Q) {
  const { pick, doubt, chain } = solve(q);
  const ok = pick === q.answer;
  if (doubt) { doubtN++; doubts.push({ q, pick, chain }); }
  else if (ok) right++;
  else { wrong++; fails.push({ q, pick, chain }); }
  console.log(`${doubt ? '疑' : ok ? '✔' : '✘'} ${q.id}  ${q.stem.slice(0, 36)}`);
}

const answered = right + wrong;
console.log('\n' + '─'.repeat(72));
console.log(`硬答 ${answered}：对 ${right}，错 ${wrong}，硬答正确率 ${(right / Math.max(1, answered) * 100).toFixed(1)}%`);
console.log(`报疑 ${doubtN}，覆盖率 ${(answered / Q.length * 100).toFixed(1)}%`);
console.log(`全量正确率（疑算错）${(right / Q.length * 100).toFixed(1)}%`);

if (fails.length) {
  console.log('\n【错题明细】');
  for (const f of fails) {
    console.log(`\n${f.q.id}  ${f.q.stem}`);
    console.log(`  答案 ${f.q.answer}，引擎选 ${f.pick}`);
    for (const c of f.chain) console.log(`    ${c}`);
  }
}
if (doubts.length) {
  console.log('\n【报疑明细】');
  for (const d of doubts) {
    console.log(`\n${d.q.id}  ${d.q.stem.slice(0, 46)}`);
    for (const c of d.chain) console.log(`    ${c}`);
  }
}
