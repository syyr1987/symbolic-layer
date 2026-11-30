/**
 * _t_bio_ch1.mjs —— 生物义原层第一章「认识生物」真题验收
 *
 * 用真实中考/期中真题测，不用自编题。
 * 依据主人 11-26 15:21 的要求：「先跑一部分然后真题测试一下看看」。
 *
 * 判分口径（重要）：
 *   引擎输出三值：生物 / 非生物 / 疑。
 *   「疑」不算错也不算对 —— 单独统计。因为 R-C28 说报疑 > 否决 > 判错，
 *   把「疑」算成错会逼着引擎硬猜，那才是真错。
 *   最终看两个数：硬答对率（答了的里面对了多少）和覆盖率（多少题敢答）。
 *
 * 运行：node _t_bio_ch1.mjs
 */

import {
  judgeOrganism,
  classifyPhenomenon,
  isLifePhenomenon,
  criterionValid,
  parseCriterion,
  selfCheck,
  KNOWN_OBJECTS,
} from './bio/judge.mjs';
import { TRAITS, SOURCE_TEXT } from './bio/sememes.mjs';

/* ══════════════════════════════════════════════════════════════════
   真题集
   ══════════════════════════════════════════════════════════════════ */

const Q = [
  /* ── 一、选出属于 / 不属于生物的 ───────────────────── */
  { id: 'Q01', type: 'pick_nonbio', stem: '下列选项中不是生物的是（　）',
    options: ['大雁', '草履虫', '机器人', '木耳'], answer: 'C',
    src: '七年级生物第一单元真题' },

  { id: 'Q02', type: 'pick_nonbio', stem: '下列不属于生物的是（　）',
    options: ['生石花', '新型冠状病毒', '始祖鸟化石', '蛇莓'], answer: 'C',
    src: '第一单元第一章 单元卷·人教版七上' },

  { id: 'Q03', type: 'pick_bio', stem: '下列各项属于生物的是（　）',
    options: ['恐龙化石', '蘑菇', '珊瑚虫的骨骼', '会弹琴的机器人'], answer: 'B',
    src: '初一生物 生物的特征 试题' },

  { id: 'Q04', type: 'pick_bio', stem: '下列各项属于生物的是（　）',
    options: ['地里钻出的竹笋', '恐龙的化石', '不断长大的钟乳石', '珊瑚礁'], answer: 'A',
    src: '初一生物 生物的特征 试题' },

  { id: 'Q05', type: 'pick_bio', stem: '下列各选项中，属于生物的是（　）',
    options: ['机器人', '钟乳石', '珊瑚虫', '汽车'], answer: 'C',
    src: '初一生物 生物的特征 试题' },

  { id: 'Q06', type: 'pick_bio', stem: '下列属于生物的一项是（　）',
    options: ['珊瑚', '钟乳石', '机器人', '珊瑚虫'], answer: 'D',
    src: '初一生物 生物的特征 试题' },

  { id: 'Q07', type: 'pick_bio', stem: '下列各项属于生物的是（　）',
    options: ['通过网络传播的"熊猫烧香"病毒', '引起人和动物生病的H1N1病毒', '进行足球赛的智能机器人', '在我国东北发现的猛犸化石'], answer: 'B',
    src: '初一生物 生物的特征 试题' },

  { id: 'Q08', type: 'pick_bio', stem: '下列属于生物的是（　）',
    options: ['能与人交流的智能机器人', '岩洞里慢慢长大的钟乳石', '能使计算机瘫痪的木马病毒', '叶子看起来像石头但能开花的生石花'], answer: 'D',
    src: '第一单元第一章 单元卷·人教版七上' },

  { id: 'Q09', type: 'pick_bio', stem: '下列描述中属于生物的是（　）',
    options: ['海洋中千姿百态的珊瑚', '溶洞中不断生长的钟乳石', '引起急性呼吸道感染的支原体', '在网络上传播的电脑病毒'], answer: 'C',
    src: '第一单元第一章 单元卷·人教版七上' },

  { id: 'Q10', type: 'pick_bio', stem: '下列属于生物的是（　）',
    options: ['馒头上长出的"白毛"', '海底美丽的珊瑚礁', '呼啸的台风"桦加沙"', '慢慢生长的钟乳石'], answer: 'A',
    src: '25-26七上·广东佛山顺德区·期末' },

  /* ── 二、组合选择题 ─────────────────────────────────── */
  { id: 'Q11', type: 'pick_group', stem: '下列全属于生物的一组是（　）',
    options: ['克隆羊、月季、孔雀', '试管婴儿、禽流感病毒、恐龙化石', '珊瑚、智能机器人、熊猫', '转基因大豆、钟乳石、大肠杆菌'], answer: 'A',
    src: '第一单元第一章 单元卷·人教版七上' },

  { id: 'Q12', type: 'pick_group', stem: '下列都是生物的是（　）',
    options: ['机器人、蜻蜓、钟乳石', '蘑菇、珊瑚虫、松鼠', '珊瑚礁石、菊花、水草', '枯枝、鱼、树'], answer: 'B',
    src: '山东淄博博山区一中 2026-2027 期中 初一生物 A 卷' },

  { id: 'Q13', type: 'pick_group', stem: '下列物体中属于生物的是：①阳光 ②松树 ③空气 ④细菌 ⑤金鱼 ⑥水 ⑦病毒 ⑧土壤 ⑨珊瑚虫 ⑩藻类',
    options: ['①③⑤⑦⑨', '②④⑥⑧', '②④⑤⑦⑨⑩', '①③⑥⑧'], answer: 'C',
    src: '初一生物 生物的特征 试题' },

  /* ── 三、现象 → 特征归属 ────────────────────────────── */
  { id: 'Q14', type: 'pick_trait', stem: '含羞草的叶子被碰后会合拢，这说明生物具有（　）',
    options: ['呼吸', '生长现象', '繁殖能力', '应激性'], answer: 'D',
    src: '七年级生物第一单元真题' },

  { id: 'Q15', type: 'pick_trait', stem: '"离离原上草，一岁一枯荣"这种生命现象说明生物具有哪种特征（　）',
    options: ['能生长繁殖', '排除体内废物', '呼吸', '对外界刺激作出反应'], answer: 'A',
    src: '山东淄博博山区一中 期中 A 卷' },

  { id: 'Q16', type: 'pick_trait', stem: '人在剧烈运动后会排汗，说明生物具有的特征是（　）',
    options: ['能进行呼吸', '生活需要营养', '能排出体内产生的废物', '能生长和繁殖'], answer: 'C',
    src: '山东淄博博山区一中 期中 A 卷' },

  { id: 'Q17', type: 'pick_trait', stem: '"种瓜得瓜，种豆得豆"体现生物哪一个特征（　）',
    options: ['遗传', '变异', '繁殖', '应激性'], answer: 'A',
    src: '1.1.2 生物的特征 知识点及同步练习' },

  { id: 'Q18', type: 'pick_trait', stem: '鲸浮出水面喷出雾状水柱，该现象说明生物（　）',
    options: ['需要营养', '能进行呼吸', '能生长', '能变异'], answer: 'B',
    src: '1.1.2 生物的特征 知识点及同步练习' },

  { id: 'Q19', type: 'pick_trait', stem: '"一母生九子，连母十个样"说明生物具有（　）',
    options: ['遗传', '变异', '繁殖', '呼吸'], answer: 'B',
    src: '1.1.2 生物的特征 知识点及同步练习' },

  { id: 'Q20', type: 'pick_trait', stem: '种子萌发长成大树，体现生物的（　）',
    options: ['生长、发育和繁殖', '排出废物', '需要营养', '遗传变异'], answer: 'A',
    src: '1.1.2 生物的特征 知识点及同步练习' },

  { id: 'Q21', type: 'pick_trait', stem: '向日葵花盘向着太阳转动，体现生物（　）',
    options: ['对外界刺激作出反应', '繁殖', '排出废物', '需要营养'], answer: 'A',
    src: '1.1.2 生物的特征 知识点及同步练习' },

  { id: 'Q22', type: 'pick_trait', stem: '"春种一粒粟，秋收万颗子"体现生物（　）',
    options: ['生长繁殖', '呼吸', '排出废物', '应激性'], answer: 'A',
    src: '1.1.2 生物的特征 知识点及同步练习' },

  { id: 'Q23', type: 'pick_trait', stem: '螳螂捕蝉，黄雀在后蕴含着生物与生物之间的捕食关系，说明生物（　）',
    options: ['能进行呼吸', '能排出废物', '生活需要营养', '能对外界刺激作出反应'], answer: 'C',
    src: '第一单元第一章 单元卷·提升卷' },

  { id: 'Q24', type: 'pick_trait', stem: '清代诗人袁枚"苔花如米小，也学牡丹开"，其中包含的生物特征与下列现象相同的是（　）',
    options: ['兔子发现狼之后迅速奔跑', '大树底下好乘凉', '葫芦藓产生孢子繁殖后代', '企鹅生活在南极冰原'], answer: 'C',
    src: '七年级生物第一单元真题' },

  { id: 'Q25', type: 'pick_trait', stem: '"争渡，争渡，惊起一滩鸥鹭"这句古诗体现的生物特征是（　）',
    options: ['生活需要营养', '能生长和繁殖', '能对外界刺激作出反应', '都有遗传和变异的特性'], answer: 'C',
    src: '第一单元第一章 单元测试·基础卷' },

  { id: 'Q26', type: 'pick_trait', stem: '牵牛花又称"勤娘子"，通常清晨开放，傍晚关闭，这种现象说明生物具有的特征是（　）',
    options: ['能生长和繁殖', '能对外界刺激作出反应', '能进行呼吸', '生活需要营养'], answer: 'B',
    src: '第一单元第一章 单元测试·基础卷' },

  { id: 'Q27', type: 'pick_trait', stem: '"几处早莺争暖树，谁家新燕啄春泥"体现生物具有的基本特征是（　）',
    options: ['需要营养', '能进行呼吸', '能繁殖', '能排出体内产生的废物'], answer: 'C',
    src: '第一单元第一章 单元测试·基础卷' },

  { id: 'Q28', type: 'pick_trait', stem: '河豚在遇到危险时身体会吸气膨胀成一个球体，这一现象说明生物能（　）',
    options: ['进行呼吸', '生长和繁殖', '对外界刺激作出反应', '排出体内废物'], answer: 'C',
    src: '第一章 认识生物 单元测试·提升卷' },

  /* ── 四、生命现象判定 ──────────────────────────────── */
  { id: 'Q29', type: 'pick_life', stem: '下列属于生命现象的是（　）',
    options: ['鲤鱼戏水', '波光粼粼', '层峦叠嶂', '云蒸霞蔚'], answer: 'A',
    src: '山东淄博博山区一中 期中 A 卷' },

  { id: 'Q30', type: 'pick_nonlife', stem: '下列不属于生命现象的是（　）',
    options: ['千里之堤毁于蚁穴', '点水蜻蜓款款飞', '流水前波让后波', '葵花朵朵向太阳'], answer: 'C',
    src: '第一单元第一章 单元卷·人教版七上' },

  { id: 'Q31', type: 'pick_nonlife', stem: '下列不属于生命现象的是（　）',
    options: ['夏季蝉鸣鸟叫', 'DeepSeek写文章', '秋季落叶纷飞', '运动后汗流浃背'], answer: 'B',
    src: '第一单元第一章 单元测试·基础卷' },

  { id: 'Q32', type: 'pick_nonlife', stem: '下列不能体现生命特征的是（　）',
    options: ['青蛙排出代谢废物', '含羞草受到触碰叶片会合拢', '病毒能繁殖后代', '钟乳石慢慢变大'], answer: 'D',
    src: '山东淄博博山区一中 期中 A 卷' },

  /* ── 五、判据有效性 ────────────────────────────────── */
  { id: 'Q33', type: 'pick_valid', stem: '在陕西机器人展馆，有一名叫"小七"的机器人助手，"小七"不属于生物，主要原因是它（　）',
    options: ['不能运动', '不需要进行维护和升级', '不能生长和繁殖', '不能对人的指令做出反应'], answer: 'C',
    subject: '机器人', want: 'valid',
    src: '第一单元第一章 单元卷·人教版七上' },

  { id: 'Q34', type: 'pick_valid', stem: '2021年2月电视剧《你好，安怡》热播，剧中的"安怡"是具有情感程序的机器人，但人类依旧认为她不是生物，以下不能作为判断依据的是（　）',
    options: ['"安怡"不是由细胞组成的', '"安怡"不能生长和繁殖', '"安怡"不需要营养', '"安怡"不能进行呼吸'], answer: 'A',
    subject: '机器人', want: 'invalid',
    src: '七年级生物第一单元真题' },

  { id: 'Q35', type: 'pick_valid', stem: '小红在户外登山时发现在有些岩石上有一些"斑点"，她不能确定这些斑点是不是生物？下列叙述正确的是（　）',
    options: ['这些斑点不是生物，因为它们不会动', '这些斑点不是生物，因为岩石是不会长出东西来的', '这些斑点不是生物，因为用肉眼观察它们看起来像泥土', '这些斑点是生物，因为用显微镜观察时发现它们具有细胞结构'], answer: 'D',
    subject: null, want: 'sound',
    src: '第一单元第一章 单元测试·提升卷' },

  /* ── 六、陈述正误 ──────────────────────────────────── */
  { id: 'Q36', type: 'pick_statement', stem: '关于生物，下列说法正确的是（　）',
    options: [
      '动物都能对外界刺激作出反应，而大多数植物不能',
      '化石保存了古代生物的一些特点，所以也是一种生物',
      '生物所需要的一些营养都是从外界环境中吸收的',
      '大多数生物需要吸入氧气，并呼出二氧化碳',
    ], answer: 'D',
    src: '第一单元第一章 单元测试·基础卷' },

  { id: 'Q37', type: 'pick_not_trait', stem: '下列不是生物具有的共同特征的是（　）',
    options: ['生物能生长和繁殖', '生物能对外界刺激作出反应', '生物都以其他生物为食', '生物都有遗传和变异的特性'], answer: 'C',
    src: '第一单元第一章 单元测试·基础卷' },
];

/* ══════════════════════════════════════════════════════════════════
   解题器
   ══════════════════════════════════════════════════════════════════ */

const LET = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

/** 选项文本 → 特征键（含遗传/变异的细分） */
function optionToTrait(opt) {
  const o = String(opt);
  if (/应激|对外界刺激|对刺激/.test(o)) return { trait: '应激' };
  if (/呼吸|氧气|二氧化碳/.test(o)) return { trait: '呼吸' };
  if (/营养/.test(o)) return { trait: '营养' };
  if (/排出|排泄|废物/.test(o)) return { trait: '排泄' };
  if (/遗传/.test(o) && /变异/.test(o)) return { trait: '遗传变异' };
  if (/^遗传$|遗传$/.test(o) && !/变异/.test(o)) return { trait: '遗传变异', sub: '遗传' };
  if (/变异/.test(o) && !/遗传/.test(o)) return { trait: '遗传变异', sub: '变异' };
  if (/繁殖|生殖/.test(o)) return { trait: '生长繁殖' };
  if (/生长|发育/.test(o)) return { trait: '生长繁殖' };
  if (/细胞/.test(o)) return { trait: '细胞构成' };
  return { trait: null };
}

/** 从组合选项里拆出生物名列表 */
function splitGroup(opt) {
  return String(opt).split(/[、，,]/).map(s => s.trim()).filter(Boolean);
}

/**
 * 展开编号式选项。
 * 题干：「下列物体中属于生物的是：①阳光 ②松树 ③空气 ④细菌 …」
 * 选项：「②④⑤⑦⑨⑩」→ 展开成 ['松树','细菌','金鱼','病毒','珊瑚虫','藻类']
 */
const CIRCLED = '①②③④⑤⑥⑦⑧⑨⑩';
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

function solve(q) {
  const chain = [];
  let pick = null, doubt = false;

  switch (q.type) {
    /* ── 单选：选出生物 / 非生物 ── */
    case 'pick_bio':
    case 'pick_nonbio': {
      const want = q.type === 'pick_bio' ? '生物' : '非生物';
      const rs = q.options.map((o, i) => {
        const r = judgeOrganism(o);
        chain.push(`${LET[i]}. ${o} → ${r.verdict}${r.conf < 1 ? `(${r.conf})` : ''}：${r.reason}`);
        return { i, o, r };
      });
      const hit = rs.filter(x => x.r.verdict === want);
      if (hit.length === 1) { pick = LET[hit[0].i]; }
      else if (hit.length === 0) { doubt = true; chain.push(`没有选项被判为「${want}」→ 报疑`); }
      else {
        hit.sort((a, b) => b.r.conf - a.r.conf);
        pick = LET[hit[0].i];
        chain.push(`多个候选，取置信度最高者：${hit[0].o}`);
      }
      break;
    }

    /* ── 组合题：选全为生物的一组 ── */
    case 'pick_group': {
      const rs = q.options.map((o, i) => {
        const items = expandNumbered(q.stem, o) || splitGroup(o);
        const judged = items.map(n => ({ n, r: judgeOrganism(n) }));
        const allBio = judged.every(x => x.r.verdict === '生物');
        const anyDoubt = judged.some(x => x.r.verdict === '疑');
        chain.push(`${LET[i]}. ${o} → ${judged.map(x => `${x.n}:${x.r.verdict}`).join(' ')}${allBio ? ' ⇒ 全为生物' : ''}${anyDoubt ? '（含疑）' : ''}`);
        return { i, o, allBio, anyDoubt };
      });
      const ok = rs.filter(x => x.allBio);
      if (ok.length === 1) pick = LET[ok[0].i];
      else { doubt = true; chain.push(`全生物组候选 ${ok.length} 个 → ${ok.length === 0 ? '报疑' : '取第一个'}`); if (ok.length > 1) pick = LET[ok[0].i]; }
      break;
    }

    /* ── 现象 → 特征 ── */
    case 'pick_trait': {
      const c = classifyPhenomenon(q.stem);
      chain.push(`题干归类：${c.trait || c.label || '未匹配'}${c.sub ? '/' + c.sub : ''} —— ${c.why}`);
      if (c.doubt || (!c.trait && !c.label)) { doubt = true; break; }

      // 若题干是「与下列相同的是」，需要对每个选项也归类后比对
      if (/相同的是|与.*相同|与之相同/.test(q.stem)) {
        const rs = q.options.map((o, i) => {
          const ci = classifyPhenomenon(o);
          const same = ci.trait === c.trait && (!c.sub || ci.sub === c.sub || !ci.sub);
          chain.push(`${LET[i]}. ${o} → ${ci.trait || ci.label || '未匹配'}${ci.sub ? '/' + ci.sub : ''} ${same ? '✔ 同' : ''}`);
          return { i, same, ci };
        });
        const ok = rs.filter(x => x.same);
        if (ok.length === 1) pick = LET[ok[0].i];
        else doubt = true;
        break;
      }

      // 普通题：找选项里特征一致的
      const rs = q.options.map((o, i) => {
        const t = optionToTrait(o);
        let same = t.trait === c.trait;
        if (same && c.sub && t.sub && t.sub !== c.sub) same = false;
        chain.push(`${LET[i]}. ${o} → ${t.trait || '非特征'}${t.sub ? '/' + t.sub : ''} ${same ? '✔' : ''}`);
        return { i, same };
      });
      const ok = rs.filter(x => x.same);
      if (ok.length === 1) pick = LET[ok[0].i];
      else if (ok.length === 0) { doubt = true; chain.push('没有匹配选项 → 报疑'); }
      else { pick = LET[ok[0].i]; chain.push(`多个匹配，取第一个`); }
      break;
    }

    /* ── 生命现象 ── */
    case 'pick_life':
    case 'pick_nonlife': {
      const want = q.type === 'pick_life';
      const rs = q.options.map((o, i) => {
        const r = isLifePhenomenon(o);
        chain.push(`${LET[i]}. ${o} → ${r.isLife === null ? '疑' : r.isLife ? '生命现象' : '非生命现象'}：${r.why}`);
        return { i, o, r };
      });
      const hit = rs.filter(x => x.r.isLife === want);
      if (hit.length === 1) pick = LET[hit[0].i];
      else if (hit.length === 0) { doubt = true; chain.push('无候选 → 报疑'); }
      else {
        pick = LET[hit[0].i];
        chain.push(`多个候选（${hit.map(x => LET[x.i]).join('/')}），取第一个`);
      }
      break;
    }

    /* ── 判据有效性 ── */
    case 'pick_valid': {
      const v = q.subject ? (KNOWN_OBJECTS[q.subject] && KNOWN_OBJECTS[q.subject].v) : null;
      const rs = q.options.map((o, i) => {
        if (q.want === 'sound') {
          // 判「结论+依据是否站得住」：依据必须是有效判据
          const p = parseCriterion(o);
          const negConclusion = /不是生物/.test(o);
          let sound;
          if (!p.inTraits) sound = false;
          else if (p.weak) sound = p.polarity === 'can'; // 弱特征只能作正向证据
          else sound = true;
          chain.push(`${LET[i]}. ${o} → 依据[${p.feature || '非特征'}]${p.weak ? '(弱)' : ''}${p.polarity === 'cannot' ? '否定' : '肯定'} ⇒ ${sound ? '成立' : '不成立'}`);
          return { i, sound };
        }
        const c = criterionValid(o, v);
        chain.push(`${LET[i]}. ${o} → ${c.valid === null ? '疑' : c.valid ? '有效判据' : '无效'}：${c.why}`);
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

    /* ── 陈述正误：与教材原文做字符 n-gram 比对 ── */
    case 'pick_statement': {
      const corpus = SOURCE_TEXT.sections.flatMap(s => s.lines).join('。');
      const grams = s => {
        const out = new Set();
        const clean = String(s).replace(/[，。、；：「」（）()"' ]/g, '');
        for (let i = 0; i < clean.length - 1; i++) out.add(clean.slice(i, i + 2));
        return out;
      };
      const C = grams(corpus);
      const rs = q.options.map((o, i) => {
        const O = grams(o);
        let inter = 0;
        for (const g of O) if (C.has(g)) inter++;
        const jac = inter / Math.max(1, O.size);
        // 绝对化词：与教材「绝大多数」「一些」等保留表述冲突
        const abs = /(都|所有|全部|一定|必须)/.test(o) && !/绝大多数/.test(o);
        chain.push(`${LET[i]}. 教材重合度 ${(jac * 100).toFixed(0)}%${abs ? '，含绝对化表述' : ''}`);
        return { i, jac, abs };
      });
      // 优先取重合度高且无绝对化的
      const ok = rs.filter(x => x.jac >= 0.5 && !x.abs).sort((a, b) => b.jac - a.jac);
      if (ok.length >= 1) pick = LET[ok[0].i];
      else { doubt = true; chain.push('没有与教材重合度足够的选项 → 报疑'); }
      break;
    }

    /* ── 选出「不是七条特征」的选项 ── */
    case 'pick_not_trait': {
      const rs = q.options.map((o, i) => {
        const t = optionToTrait(o);
        chain.push(`${LET[i]}. ${o} → ${t.trait || '不在七条特征内'}`);
        return { i, t };
      });
      const ok = rs.filter(x => !x.t.trait);
      if (ok.length === 1) pick = LET[ok[0].i];
      else doubt = true;
      break;
    }

    default:
      doubt = true;
      chain.push(`未实现的题型：${q.type}`);
  }

  return { pick, doubt, chain };
}

/* ══════════════════════════════════════════════════════════════════
   跑
   ══════════════════════════════════════════════════════════════════ */

const sc = selfCheck();
console.log('═'.repeat(72));
console.log('生物义原层 · 七上第一章「认识生物」真题验收');
console.log('═'.repeat(72));
console.log(`义原自检：${sc.ok ? '通过' : '失败 ' + sc.errs.join('; ')}`);
console.log(`特征条数：${TRAITS.length}（核心 ${TRAITS.filter(t => t.strength === 'core').length} + 弱 1）`);
console.log(`已知对象：${Object.keys(KNOWN_OBJECTS).length} 个`);
console.log(`真题：${Q.length} 道\n`);

let right = 0, wrong = 0, doubtN = 0;
const fails = [], doubts = [];

for (const q of Q) {
  const { pick, doubt, chain } = solve(q);
  const ok = pick === q.answer;
  if (doubt) { doubtN++; doubts.push({ q, pick, chain }); }
  else if (ok) right++;
  else { wrong++; fails.push({ q, pick, chain }); }

  const mark = doubt ? '疑' : ok ? '✔' : '✘';
  console.log(`${mark} ${q.id}  ${q.stem.slice(0, 34)}`);
  if (!ok && !doubt) {
    console.log(`    引擎选 ${pick}，答案 ${q.answer}`);
    for (const c of chain) console.log(`      ${c}`);
  }
}

console.log('\n' + '─'.repeat(72));
console.log(`硬答 ${right + wrong} 题：对 ${right}，错 ${wrong}，硬答正确率 ${(right / Math.max(1, right + wrong) * 100).toFixed(1)}%`);
console.log(`报疑 ${doubtN} 题，覆盖率 ${((right + wrong) / Q.length * 100).toFixed(1)}%`);
console.log(`全量正确率（疑算错）${(right / Q.length * 100).toFixed(1)}%`);

if (fails.length) {
  console.log('\n【错题明细】');
  for (const f of fails) {
    console.log(`\n${f.q.id}  ${f.q.stem}`);
    console.log(`  选项：${f.q.options.map((o, i) => LET[i] + '.' + o).join('  ')}`);
    console.log(`  答案 ${f.q.answer}，引擎选 ${f.pick}`);
    for (const c of f.chain) console.log(`    ${c}`);
  }
}

if (doubts.length) {
  console.log('\n【报疑明细】');
  for (const d of doubts) {
    console.log(`\n${d.q.id}  ${d.q.stem.slice(0, 50)}`);
    for (const c of d.chain) console.log(`    ${c}`);
  }
}

process.exit(wrong === 0 ? 0 : 1);
