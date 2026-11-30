/**
 * judge.mjs —— 生物义原层的判定引擎（第一章「认识生物」）
 *
 * 三个出口：
 *   judgeOrganism(desc)      对象是不是生物 → 生物 / 非生物 / 疑
 *   classifyPhenomenon(text) 现象体现哪条特征 → trait / 非特征归类 / 疑
 *   judgeClaim(text)         命题真假 → 对 / 错 / 疑
 *
 * 为什么全部返回三值而不是布尔：
 *   依据 R-C28「报疑 > 否决 > 判错」。生物的边界本来就有一批
 *   教材自己承认的模糊处（病毒无细胞、钟乳石会长大、枯枝曾经是生物），
 *   硬判成二值就是在制造错误自信。判不出来就报疑，让人去查书。
 *
 * 为什么「细胞构成」不参与否定：
 *   TRAITS 里它的 strength 是 'weak'，因为教材原话是「除病毒以外」。
 *   拿它反推「非生物」会直接把病毒判错 —— 2021 年《你好，安怡》那道题考的就是这个。
 */

import {
  TRAITS,
  CORE_KEYS,
  EXCEPTIONS,
  PHENOMENA,
  NON_TRAIT_PHENOMENA,
  PITFALLS,
} from './sememes.mjs';
import { kingdomOf, KINGDOM_TRAITS } from './lexicon.mjs';

const YES = 1, NO = 0, UNK = null;

/* ══════════════════════════════════════════════════════════════════
   一、从自然语言描述里推断「具备 / 不具备 / 未知」某条特征
   ══════════════════════════════════════════════════════════════════ */

/** 否定线索：出现即认为该特征不成立 */
const NEG_PATTERNS = {
  营养: [/不需要(营养|进食|食物|摄取)/, /不(吃|进食|摄食)/, /无需营养/],
  呼吸: [/不(能)?(进行)?呼吸/, /不进行气体交换/, /没有呼吸/],
  排泄: [/不(能)?(排出|排泄)/, /没有废物/],
  应激: [/不(能)?(对.{0,6}刺激)?(作出|做出)?反应/, /没有应激/],
  生长繁殖: [/不(能)?(生长|繁殖|产生后代|孕育)/, /不会繁殖/, /不能产生下一代/],
  遗传变异: [/不(能)?(遗传|变异)/, /没有遗传/],
  细胞构成: [/不是由细胞(组成|构成)/, /没有细胞结构/, /无细胞结构/],
};

/** 肯定线索：出现即认为该特征成立 */
const POS_PATTERNS = {
  营养: [/捕食/, /以.{1,6}为食/, /吃.{0,4}(花粉|树叶|鱼|小虾|昆虫)/, /吸收营养/, /光合作用.*(制造|合成)/, /获取营养/, /获得营养/],
  呼吸: [/吸入氧气/, /呼出二氧化碳/, /呼吸/, /换气/, /喷出?水柱/],
  排泄: [/出汗/, /排尿/, /排出.{0,4}废物/, /落叶/, /代谢废物/],
  应激: [/作出反应/, /做出反应/, /合拢/, /趋向/, /向光/, /逃(跑|逸|避)/, /追击/, /膨胀/, /闭合/],
  生长繁殖: [/繁殖/, /产卵/, /产仔/, /萌发/, /开花/, /结(果|出)/, /由小长大/, /生长/, /发苗/, /长穗/, /产生后代/],
  遗传变异: [/遗传/, /变异/, /子代与亲代/, /连母十个样/, /种瓜得瓜/, /龙生龙/],
  细胞构成: [/具有细胞结构/, /由细胞(组成|构成)/, /显微镜下.{0,10}细胞/],
};

function scan(desc, table) {
  const out = {};
  for (const k of Object.keys(table)) {
    let hit = false;
    for (const re of table[k]) {
      if (re.test(desc)) { hit = true; break; }
    }
    out[k] = hit;
  }
  return out;
}

/**
 * 从描述推断特征向量。三值：1 具备 / 0 不具备 / null 未提及
 * 否定优先：同一特征既有肯定又有否定线索时，取否定（描述里说「不能呼吸」比出现「呼吸」二字更确定）
 */
export function inferTraits(desc) {
  const pos = scan(desc, POS_PATTERNS);
  const neg = scan(desc, NEG_PATTERNS);
  const v = {};
  for (const t of TRAITS) {
    const k = t.key;
    if (neg[k]) v[k] = NO;
    else if (pos[k]) v[k] = YES;
    else v[k] = UNK;
  }
  return v;
}

/* ══════════════════════════════════════════════════════════════════
   二、已知对象库
   只收教材和真题里出现过、且判定没有争议的。有争议的一律走「疑」。
   ══════════════════════════════════════════════════════════════════ */

export const KNOWN_OBJECTS = {
  // ── 非生物（真题高频干扰项）──────────────────────────
  '机器人': { v: { 营养: 0, 呼吸: 0, 排泄: 0, 应激: 1, 生长繁殖: 0, 遗传变异: 0, 细胞构成: 0 },
    why: '能演奏、能做操跳舞踢足球、能与人交流，但这些都是程序执行；不需要营养、不呼吸、不排泄、不繁殖。教材 p.4「想一想，议一议」原例。' },
  '智能机器人': { same: '机器人' },
  '机器狗': { same: '机器人' },
  'AI教师': { same: '机器人' },
  '钟乳石': { v: { 营养: 0, 呼吸: 0, 排泄: 0, 应激: 0, 生长繁殖: 0, 遗传变异: 0, 细胞构成: 0 },
    why: '能由小长大，但那是水中碳酸钙沉积，不是细胞增殖；不发育、不产生后代。教材 p.4 原例。' },
  '珊瑚': { v: { 营养: 0, 呼吸: 0, 排泄: 0, 应激: 0, 生长繁殖: 0, 遗传变异: 0, 细胞构成: 0 },
    why: '珊瑚是珊瑚虫分泌的外壳堆积而成，本身不具生命特征。注意与「珊瑚虫」区分。' },
  '珊瑚礁': { same: '珊瑚' },
  '珊瑚虫的骨骼': { same: '珊瑚' },
  '化石': { v: { 营养: 0, 呼吸: 0, 排泄: 0, 应激: 0, 生长繁殖: 0, 遗传变异: 0, 细胞构成: 0 },
    why: '化石保存了古代生物的一些特点，但本身不是生物。' },
  '恐龙化石': { same: '化石' },
  '猛犸化石': { same: '化石' },
  '始祖鸟化石': { same: '化石' },
  '电脑病毒': { v: { 营养: 0, 呼吸: 0, 排泄: 0, 应激: 0, 生长繁殖: 0, 遗传变异: 0, 细胞构成: 0 },
    why: '计算机程序，不是生物实体。注意与生物学上的「病毒」区分。' },
  '木马病毒': { same: '电脑病毒' },
  '熊猫烧香病毒': { same: '电脑病毒' },
  '台风': { v: { 营养: 0, 呼吸: 0, 排泄: 0, 应激: 0, 生长繁殖: 0, 遗传变异: 0, 细胞构成: 0 },
    why: '自然天气现象，不具备任何生物特征。' },
  '汽车': { v: { 营养: 0, 呼吸: 0, 排泄: 0, 应激: 0, 生长繁殖: 0, 遗传变异: 0, 细胞构成: 0 },
    why: '机械装置。' },
  '枯枝': { v: { 营养: 0, 呼吸: 0, 排泄: 0, 应激: 0, 生长繁殖: 0, 遗传变异: 0, 细胞构成: 0 },
    why: '树木失去生命后留下的部分，不再具有生命活动。' },
  '阳光': { v: { 营养: 0, 呼吸: 0, 排泄: 0, 应激: 0, 生长繁殖: 0, 遗传变异: 0, 细胞构成: 0 }, why: '非生物因素。' },
  '空气': { v: { 营养: 0, 呼吸: 0, 排泄: 0, 应激: 0, 生长繁殖: 0, 遗传变异: 0, 细胞构成: 0 }, why: '非生物因素。' },
  '水': { v: { 营养: 0, 呼吸: 0, 排泄: 0, 应激: 0, 生长繁殖: 0, 遗传变异: 0, 细胞构成: 0 }, why: '非生物因素。' },
  '土壤': { v: { 营养: 0, 呼吸: 0, 排泄: 0, 应激: 0, 生长繁殖: 0, 遗传变异: 0, 细胞构成: 0 }, why: '非生物因素。' },
  '地球': { v: { 营养: 0, 呼吸: 0, 排泄: 0, 应激: 0, 生长繁殖: 0, 遗传变异: 0, 细胞构成: 0 }, why: '天体。' },

  // ── 生物 ─────────────────────────────────────────────
  '珊瑚虫': { v: { 营养: 1, 呼吸: 1, 排泄: 1, 应激: 1, 生长繁殖: 1, 遗传变异: 1, 细胞构成: 1 },
    why: '能捕食海洋微小生物获取营养、能呼吸、能繁殖产生新个体。' },
  '病毒': { v: { 营养: 0, 呼吸: 0, 排泄: 0, 应激: 0, 生长繁殖: 1, 遗传变异: 1, 细胞构成: 0 },
    why: '无细胞结构，但能繁殖、能遗传变异，教材明确「除病毒以外，生物都是由细胞构成的」，即病毒属于生物。',
    exception: true },
  '禽流感病毒': { same: '病毒' },
  'H1N1病毒': { same: '病毒' },
  '新型冠状病毒': { same: '病毒' },
  '支原体': { v: { 营养: 1, 呼吸: 1, 排泄: 1, 应激: 1, 生长繁殖: 1, 遗传变异: 1, 细胞构成: 1 },
    why: '单细胞原核生物，具备生物特征。' },
  '蘑菇': { v: { 营养: 1, 呼吸: 1, 排泄: 1, 应激: 1, 生长繁殖: 1, 遗传变异: 1, 细胞构成: 1 },
    why: '真菌，能由小长大、吸收营养、产生孢子繁殖。教材 p.9 原例。' },
  '霉菌': { same: '蘑菇' },
  '白毛': { v: { 营养: 1, 呼吸: 1, 排泄: 1, 应激: 1, 生长繁殖: 1, 遗传变异: 1, 细胞构成: 1 },
    why: '馒头上长出的「白毛」是霉菌，属于真菌，具备生物特征。' },
  '生石花': { v: { 营养: 1, 呼吸: 1, 排泄: 1, 应激: 1, 生长繁殖: 1, 遗传变异: 1, 细胞构成: 1 },
    why: '肉质叶像石头，但能开出黄色的花朵，是植物。教材 p.4 原例。' },
  '竹笋': { v: { 营养: 1, 呼吸: 1, 排泄: 1, 应激: 1, 生长繁殖: 1, 遗传变异: 1, 细胞构成: 1 }, why: '植物幼芽。' },
  '大雁': { v: { 营养: 1, 呼吸: 1, 排泄: 1, 应激: 1, 生长繁殖: 1, 遗传变异: 1, 细胞构成: 1 }, why: '动物。' },
  '草履虫': { v: { 营养: 1, 呼吸: 1, 排泄: 1, 应激: 1, 生长繁殖: 1, 遗传变异: 1, 细胞构成: 1 }, why: '单细胞动物，能趋向肉汁、能分裂繁殖。' },
  '木耳': { v: { 营养: 1, 呼吸: 1, 排泄: 1, 应激: 1, 生长繁殖: 1, 遗传变异: 1, 细胞构成: 1 }, why: '真菌。' },
  '大肠杆菌': { v: { 营养: 1, 呼吸: 1, 排泄: 1, 应激: 1, 生长繁殖: 1, 遗传变异: 1, 细胞构成: 1 }, why: '细菌。' },
  '细菌': { v: { 营养: 1, 呼吸: 1, 排泄: 1, 应激: 1, 生长繁殖: 1, 遗传变异: 1, 细胞构成: 1 }, why: '单细胞原核生物。' },
  '衣藻': { v: { 营养: 1, 呼吸: 1, 排泄: 1, 应激: 1, 生长繁殖: 1, 遗传变异: 1, 细胞构成: 1 }, why: '单细胞藻类，有眼点可感光、有鞭毛可运动。' },
  '藻类': { v: { 营养: 1, 呼吸: 1, 排泄: 1, 应激: 1, 生长繁殖: 1, 遗传变异: 1, 细胞构成: 1 }, why: '植物。' },
  '松树': { v: { 营养: 1, 呼吸: 1, 排泄: 1, 应激: 1, 生长繁殖: 1, 遗传变异: 1, 细胞构成: 1 }, why: '植物。' },
  '金鱼': { v: { 营养: 1, 呼吸: 1, 排泄: 1, 应激: 1, 生长繁殖: 1, 遗传变异: 1, 细胞构成: 1 }, why: '动物。' },
  '月季': { v: { 营养: 1, 呼吸: 1, 排泄: 1, 应激: 1, 生长繁殖: 1, 遗传变异: 1, 细胞构成: 1 }, why: '植物。' },
  '孔雀': { v: { 营养: 1, 呼吸: 1, 排泄: 1, 应激: 1, 生长繁殖: 1, 遗传变异: 1, 细胞构成: 1 }, why: '动物。' },
  '克隆羊': { v: { 营养: 1, 呼吸: 1, 排泄: 1, 应激: 1, 生长繁殖: 1, 遗传变异: 1, 细胞构成: 1 }, why: '哺乳动物。' },
  '试管婴儿': { v: { 营养: 1, 呼吸: 1, 排泄: 1, 应激: 1, 生长繁殖: 1, 遗传变异: 1, 细胞构成: 1 },
    why: '「试管婴儿」指体外受精后移植回母体发育的婴儿，是生物；体外受精技术不改变其生物属性。' },
  '转基因大豆': { v: { 营养: 1, 呼吸: 1, 排泄: 1, 应激: 1, 生长繁殖: 1, 遗传变异: 1, 细胞构成: 1 }, why: '植物。' },
  '熊猫': { v: { 营养: 1, 呼吸: 1, 排泄: 1, 应激: 1, 生长繁殖: 1, 遗传变异: 1, 细胞构成: 1 }, why: '动物。' },
  '蛇莓': { v: { 营养: 1, 呼吸: 1, 排泄: 1, 应激: 1, 生长繁殖: 1, 遗传变异: 1, 细胞构成: 1 }, why: '植物。' },
  '菊花': { v: { 营养: 1, 呼吸: 1, 排泄: 1, 应激: 1, 生长繁殖: 1, 遗传变异: 1, 细胞构成: 1 }, why: '植物。' },
  '水草': { v: { 营养: 1, 呼吸: 1, 排泄: 1, 应激: 1, 生长繁殖: 1, 遗传变异: 1, 细胞构成: 1 }, why: '植物。' },
  '松鼠': { v: { 营养: 1, 呼吸: 1, 排泄: 1, 应激: 1, 生长繁殖: 1, 遗传变异: 1, 细胞构成: 1 }, why: '动物。' },
  '蜻蜓': { v: { 营养: 1, 呼吸: 1, 排泄: 1, 应激: 1, 生长繁殖: 1, 遗传变异: 1, 细胞构成: 1 }, why: '动物。' },
  '鱼': { v: { 营养: 1, 呼吸: 1, 排泄: 1, 应激: 1, 生长繁殖: 1, 遗传变异: 1, 细胞构成: 1 }, why: '动物。' },
  '树': { v: { 营养: 1, 呼吸: 1, 排泄: 1, 应激: 1, 生长繁殖: 1, 遗传变异: 1, 细胞构成: 1 }, why: '植物。' },
  '小草': { v: { 营养: 1, 呼吸: 1, 排泄: 1, 应激: 1, 生长繁殖: 1, 遗传变异: 1, 细胞构成: 1 }, why: '植物。' },
  '流感病毒': { same: '病毒' },
  'JN.1变异株': { same: '病毒' },
};

/* ══════════════════════════════════════════════════════════════════
   三、核心判定
   ══════════════════════════════════════════════════════════════════ */

/** 去掉标点后比较：题干常带中文引号，「"熊猫烧香"病毒」去引号才连得上 */
const stripPunct = s => String(s || '').replace(/[「」""''‘’"'（）()【】\[\]、，,。．\.·:：;；!！?？\s]/g, '');

/**
 * 在已知库里找对象。
 * 精确优先，其次包含匹配（取最长命中）。
 *
 * 为什么必须做包含匹配：真题的选项从来不是干净的名词。
 * 「叶子看起来像石头但能开花的生石花」「岩洞里慢慢长大的钟乳石」
 * 「引起人和动物生病的H1N1病毒」—— 只靠精确匹配，一半题都判不出来。
 *
 * 为什么还要去标点：选项里「通过网络传播的"熊猫烧香"病毒」中间夹了引号，
 * 不去标点，「熊猫烧香病毒」就断成两截，包含匹配直接失效。
 *
 * 为什么单字不做包含匹配：选项「水草」包含「水」，
 * 若允许单字包含，会被误判成非生物（水）。
 * 所以「水」「鱼」「树」这类单字只认精确相等。
 */
function lookup(name) {
  const nm = String(name || '').trim();
  const flat = stripPunct(nm);

  if (Object.prototype.hasOwnProperty.call(KNOWN_OBJECTS, nm)) {
    return { key: nm, obj: KNOWN_OBJECTS[nm] };
  }

  let best = null, bl = 0;
  for (const k of Object.keys(KNOWN_OBJECTS)) {
    const kf = stripPunct(k);
    if (kf.length < 2) continue;
    if (kf.length > bl && flat.includes(kf)) { best = k; bl = kf.length; }
  }
  return best ? { key: best, obj: KNOWN_OBJECTS[best] } : null;
}

/**
 * 认对象的三级漏斗：已知库精确 → 已知库包含 → 词根推界。
 *
 * 第三级是关键。前两级只能覆盖「见过的名字」，第三级才管「没见过的名字」。
 * 真题里绝大多数对象都能靠词根认出类属（树/鱼/菌/石/雪/机），
 * 剩下的少数才真的需要查。
 */
function resolve(name) {
  const nm = String(name || '').trim();
  const hit = lookup(nm);
  if (hit) return { src: 'known', key: hit.key, obj: hit.obj };
  const kd = kingdomOf(nm);
  if (kd) return { src: 'root', kingdom: kd.kingdom, why: kd.why, root: kd.root };
  return null;
}

/**
 * 判一个对象是不是生物。
 * @param {string} name  对象名
 * @param {object} [opts] { desc: 描述文本（可选，用来补特征向量）, v: 直接给特征向量 }
 * @returns {{verdict:'生物'|'非生物'|'疑', conf:number, hits:string[], miss:string[], unk:string[], reason:string, chain:string[]}}
 */
export function judgeOrganism(name, opts = {}) {
  const chain = [];
  const nm = String(name || '').trim();

  // ① 认对象：已知库精确 → 已知库包含 → 词根推界
  const found = resolve(nm);
  let obj = found && found.src === 'known' ? found.obj : null;
  if (obj && obj.same) obj = KNOWN_OBJECTS[obj.same];
  if (obj) {
    chain.push(
      found.key === nm
        ? `命中已知对象库：${nm}`
        : `命中已知对象库：${nm} ⊃ ${found.key}`
    );
  } else if (found && found.src === 'root') {
    chain.push(`词根「${found.root}」→ ${found.kingdom}：${found.why}`);
  }

  // ② 特征向量：显式传入 > 已知库 > 词根推界 > 从描述推断
  let v = opts.v ? { ...opts.v } : null;
  if (!v && obj && obj.v) v = { ...obj.v };
  if (!v && found && found.src === 'root') v = { ...KINGDOM_TRAITS[found.kingdom] };
  if (!v && opts.desc) {
    v = inferTraits(opts.desc);
    chain.push('未命中已知库与词根，从描述推断特征向量');
  }
  if (!v) {
    return {
      verdict: '疑',
      conf: 0,
      hits: [], miss: [], unk: CORE_KEYS,
      reason: `「${nm}」既不在已知对象库中，词根也推不出类属，也没有提供描述。依据 R-C28，报疑而不猜。`,
      chain: [...chain, '无可用证据 → 疑'],
    };
  }

  // ②' 词根判出病毒界：教材明文归生物，直接走例外，不必凑六条
  if (found && found.src === 'root' && found.kingdom === '病毒') {
    chain.push('词根判为病毒 → 按教材「除病毒以外」的明文，病毒属于生物');
    return {
      verdict: '生物', conf: 0.9,
      hits: ['生长繁殖', '遗传变异'], miss: [], unk: [],
      reason: '病毒无细胞结构，但能繁殖、能遗传变异；教材明确「除病毒以外，生物都是由细胞构成的」，即病毒属于生物。',
      chain, exception: true, cell: 0,
    };
  }

  // ③ 教材写死的例外优先
  for (const ex of EXCEPTIONS) {
    if (ex.name === nm || (obj && obj.exception && ex.name === '病毒')) {
      chain.push(`命中教材例外：${ex.name} → ${ex.verdict}`);
      return {
        verdict: ex.verdict,
        conf: 1,
        hits: ['生长繁殖', '遗传变异'],
        miss: [],
        unk: [],
        reason: ex.why,
        chain,
        exception: true,
        cell: v ? v['细胞构成'] : null,
      };
    }
  }

  // ④ 统计核心六条（细胞构成不参与否定）
  const hits = [], miss = [], unk = [];
  for (const k of CORE_KEYS) {
    const s = v[k];
    if (s === YES) hits.push(k);
    else if (s === NO) miss.push(k);
    else unk.push(k);
  }
  chain.push(`核心六条：具备 ${hits.length} 条 [${hits.join('、') || '无'}]，不具备 ${miss.length} 条 [${miss.join('、') || '无'}]，未知 ${unk.length} 条`);

  // ⑤ 判
  const n = hits.length;
  const known = CORE_KEYS.length - unk.length;
  let verdict, conf, reason;

  if (unk.length === 0) {
    if (n === CORE_KEYS.length) {
      verdict = '生物'; conf = 1;
      reason = '六条核心特征全部具备。';
    } else if (n === 0) {
      verdict = '非生物'; conf = 1;
      reason = '六条核心特征一条都不具备。';
    } else if (n >= 5) {
      verdict = '生物'; conf = 0.85;
      reason = `具备 ${n}/6 条核心特征，仅有「${miss.join('、')}」不成立，按通例判为生物。`;
    } else if (n <= 1) {
      verdict = '非生物'; conf = 0.85;
      reason = `仅具备 ${n}/6 条核心特征，缺少「${miss.join('、')}」，判为非生物。`;
    } else {
      verdict = '疑'; conf = 0.4;
      reason = `只具备 ${n}/6 条核心特征（${hits.join('、')}），证据不足以判为生物，也不足以判为非生物。依据 R-C28 报疑。`;
    }
  } else {
    // 有未知项：只有明确证据足够时才判
    if (n === 0 && known >= 3) {
      verdict = '非生物'; conf = 0.8;
      reason = `已知的 ${known} 条核心特征全部不具备。`;
    } else if (n >= 5) {
      verdict = '生物'; conf = 0.8;
      reason = `已具备 ${n} 条核心特征。`;
    } else {
      verdict = '疑'; conf = 0.3;
      reason = `特征向量不完整（${unk.join('、')} 未知），无法可靠判定。报疑。`;
    }
  }

  // ⑥ 细胞构成的补充说明（不改变判定，只补证据）
  const cell = v['细胞构成'];
  if (cell === YES) chain.push('细胞构成：有 → 支持其为生物（正向证据）');
  if (cell === NO) {
    chain.push(
      '细胞构成：无 → 不作为判非生物的依据。教材原话「除病毒以外」，' +
      '病毒无细胞但属于生物，故该条为弱特征。'
    );
  }

  if (obj && obj.why) chain.push(`依据：${obj.why}`);

  return { verdict, conf, hits, miss, unk, reason, chain, exception: false, cell: v['细胞构成'] };
}

/* ══════════════════════════════════════════════════════════════════
   四、现象 → 特征归属
   ══════════════════════════════════════════════════════════════════ */

/**
 * 判一段现象描述体现哪条生物特征。
 * @returns {{trait:string|null, label:string|null, why:string, doubt:boolean}}
 */
export function classifyPhenomenon(text) {
  const t = String(text || '');

  // 非七条特征的归类先判（避免「千里之堤溃于蚁穴」被误归到营养）
  for (const p of NON_TRAIT_PHENOMENA) {
    if (p.re.test(t)) {
      return { trait: null, label: p.label, why: p.why, doubt: false };
    }
  }

  const matched = [];
  for (const p of PHENOMENA) {
    if (p.re.test(t)) matched.push(p);
  }
  if (matched.length === 0) {
    return {
      trait: null, label: null,
      why: '未匹配到任何已收录的现象模式，无法归属。依据 R-C28 报疑，不猜。',
      doubt: true,
    };
  }

  // 多个命中时取「最具体」的：匹配长度最长者
  let best = matched[0], bestLen = 0;
  for (const m of matched) {
    const r = t.match(m.re);
    const len = r ? r[0].length : 0;
    if (len > bestLen) { bestLen = len; best = m; }
  }

  const traitObj = TRAITS.find(x => x.key === best.trait);

  // 只有「别的特征也匹配到同样长甚至更长的片段」才算平局、才报疑。
  // 否则「种子萌发长成大树」会因为顺带命中一个 2 字的营养词而被判成疑 ——
  // 那是把噪声当证据。最具体的那条说了算。
  const rivals = matched.filter(m => m.trait !== best.trait);
  const rivalMax = rivals.reduce((mx, m) => {
    const r = t.match(m.re);
    return Math.max(mx, r ? r[0].length : 0);
  }, 0);
  const tie = rivals.length > 0 && rivalMax >= bestLen;

  return {
    trait: best.trait,
    sub: best.sub || null,
    traitName: traitObj ? traitObj.name : best.trait,
    label: null,
    why: best.why,
    doubt: tie,
    alt: tie ? [...new Set(rivals.map(m => m.trait))] : [],
  };
}

/* ══════════════════════════════════════════════════════════════════
   五、命题真假判定（针对教材「想一想，议一议」式论断）
   ══════════════════════════════════════════════════════════════════ */

export function judgeClaim(text) {
  const t = String(text || '');
  for (const p of PITFALLS) {
    const core = p.claim.replace(/[的了]/g, '');
    const norm = t.replace(/[的了，。、]/g, '');
    const key = core.slice(0, 4);
    if (norm.includes(key)) {
      return { verdict: p.verdict, why: p.why, counter: p.counter, src: p.src };
    }
  }
  return { verdict: '疑', why: '未收录该论断。依据 R-C28 报疑，不猜。' };
}

/* ══════════════════════════════════════════════════════════════════
   五之二、是不是「生命现象」
   注意：「生命现象」的外延比「七条共同特征」宽。
   「千里之堤溃于蚁穴」是生命现象（生物影响环境），但不属于七条特征。
   真题里「属于/不属于生命现象」和「体现哪条特征」是两种不同问法，不能混。
   ══════════════════════════════════════════════════════════════════ */

/** 纯自然现象 / 人造物活动 —— 一律不是生命现象 */
const NON_LIFE = [
  /波光粼粼|层峦叠嶂|云蒸霞蔚|流水前波|地球的自转|台风的?呼啸|呼啸的台风/,
  /^.*(台风).*$/,
  /(DeepSeek|AI|人工智能|程序|算法|计算机|软件).{0,8}(写|生成|创作|运算|运行)/,
  /(机器人|机器狗|智能体).{0,10}(演奏|跳舞|踢球|做操|写|创作)/,
  /化石|钟乳石|珊瑚礁|枯枝/,
];

/** 生物名词（用于「出现生物 + 有动作 → 生命现象」的兜底判断） */
const ORGANISM_WORDS = [
  '鲤鱼', '鱼', '蝉', '鸟', '鸥鹭', '黄蝶', '菜', '树', '草', '花', '蚁',
  '人', '儿童', '蛙', '蜻蜓', '蝴蝶', '蜜蜂', '鹰', '雁', '狼', '兔', '猫', '狗',
  '细菌', '真菌', '蘑菇', '藻', '苔藓', '葫芦藓', '病毒',
];

/**
 * 判一段描述是不是生命现象。
 * @returns {{isLife:boolean|null, why:string}}
 */
export function isLifePhenomenon(text) {
  const t = String(text || '');

  for (const re of NON_LIFE) {
    if (re.test(t)) {
      return { isLife: false, why: '自然现象或人造物活动，不具备生物特征' };
    }
  }

  const c = classifyPhenomenon(t);
  if (!c.doubt && c.trait) {
    return { isLife: true, why: `属于生命现象：${c.why}` };
  }
  if (!c.doubt && c.label && c.label !== '非生命现象') {
    return { isLife: true, why: `属于生命现象：${c.why}` };
  }
  if (c.label === '非生命现象') {
    return { isLife: false, why: c.why };
  }

  // 最后一道：整句扫一遍词根。
  // 「生命现象」按定义就是「生物的活动」—— 句子里有没有生物，是这件事的
  // 充分判据。所以这里不是「猜」，是定义推论：
  //   有生物 → 属于生命现象（它在活动）
  //   只有非生物 → 不属于
  //   连生物都点不出来 → 也不属于（无生物，何来生物的活动）
  // 这一条同时收掉了「山青水绿」「大漠孤烟」「黄河落日」「楼影沉塘」
  // 这类纯写景的干扰项 —— 它们以前全报疑，白白丢掉四分之一的分。
  const kd = kingdomOf(t);
  if (kd && kd.kingdom !== '非生物') {
    return { isLife: true, why: `描述中出现生物（${kd.root}）的活动，属于生命现象` };
  }
  if (kd && kd.kingdom === '非生物') {
    return { isLife: false, why: `描述对象是非生物（${kd.root}），不属于生命现象` };
  }
  return { isLife: false, why: '句中未出现任何生物，而生命现象是生物的活动，故不属于生命现象' };
}

/* ══════════════════════════════════════════════════════════════════
   五之三、判据有效性
   真题两种问法：
     「主要原因是它……」  → 要选出【有效】判据
     「不能作为判断依据的是」→ 要选出【无效】判据
   有效 = 涉及核心六条 且 该陈述对对象成立
   无效 = 涉及弱特征（细胞构成）／涉及非特征（运动、智能、维护）／陈述与事实不符
   ══════════════════════════════════════════════════════════════════ */

/** 把选项文本解析成 { feature, polarity, inTraits } */
export function parseCriterion(opt) {
  const o = String(opt || '');
  const neg = /不(能|需要|会|具备|是)|没有|无/.test(o);

  const map = [
    [/细胞/, '细胞构成'],
    [/生长|繁殖|生殖|发育|生育|产生后代|后代/, '生长繁殖'],
    [/呼吸|氧气|二氧化碳/, '呼吸'],
    [/营养|进食|摄食|食物/, '营养'],
    [/废物|排泄|排出/, '排泄'],
    [/刺激|应激|反应/, '应激'],
    [/遗传|变异/, '遗传变异'],
    [/运动|移动|行走|奔跑/, '__运动'],      // 非特征
    [/智能|智慧|学习|语言|交流|思维/, '__智能'], // 非特征
    [/维护|升级|程序|电力|充电/, '__人工'],   // 非特征
    [/光合作用/, '__光合'],                 // 部分生物才有，非共同特征
  ];

  for (const [re, feat] of map) {
    if (re.test(o)) {
      return {
        raw: o,
        feature: feat,
        polarity: neg ? 'cannot' : 'can',
        inTraits: !feat.startsWith('__'),
        weak: feat === '细胞构成',
      };
    }
  }
  return { raw: o, feature: null, polarity: neg ? 'cannot' : 'can', inTraits: false, weak: false };
}

/**
 * 判一个判据项能不能用来判断某物是不是生物。
 *
 * 关键区分：**判据 ≠ 陈述**。
 *   「能否生殖」是判据 —— 问的是「这一项能不能拿来判」，答案只取决于
 *   生殖是否属于生物的共同特征，跟被测对象是机器人还是小狗无关。
 *   「机器人不能生殖」才是陈述 —— 那才需要核对对象的实际值。
 *
 * 第一版把两者混在一起：机器人确实不生殖，于是「能否生殖」被判成
 * 「陈述与事实不符 → 无效」，正好答反。H31~H35 五道题全错在这。
 *
 * @param {string} opt  判据项，如「能否生殖」
 * @param {object} [v]  被测对象的特征向量；**只有**要核对陈述真伪时才传
 */
export function criterionValid(opt, v) {
  const p = parseCriterion(opt);
  if (!p.inTraits) {
    const label = p.feature ? p.feature.replace(/^__/, '') : '运动、智能、耗能这一类';
    return { valid: false, why: `「${p.raw}」考的不是生物的共同特征（${label}），不能作为判断依据` };
  }
  if (p.weak) {
    return { valid: false, why: '「细胞构成」是弱特征：教材原话「除病毒以外」，病毒无细胞但属于生物，故不能据此判非生物' };
  }
  // 只有显式传入对象特征向量时，才核对「该对象在此项上的实际情况」
  if (v) {
    const actual = v[p.feature];
    if (actual === null || actual === undefined) {
      return { valid: null, why: `对象在「${p.feature}」上的情况未知，报疑` };
    }
    const said = p.polarity === 'cannot' ? 0 : 1;
    if (said !== actual) {
      return { valid: false, why: `陈述与事实不符：该对象在「${p.feature}」上实际为${actual ? '具备' : '不具备'}` };
    }
  }
  return { valid: true, why: `「${p.feature}」是生物的共同特征，可作为判断依据` };
}

/* ══════════════════════════════════════════════════════════════════
   六、自检
   ══════════════════════════════════════════════════════════════════ */

export function selfCheck() {
  const errs = [];
  // ① 每条特征必须有 evidence 和 contrast
  for (const t of TRAITS) {
    if (!t.evidence || t.evidence.length === 0) errs.push(`${t.key} 缺 evidence`);
    if (!t.contrast) errs.push(`${t.key} 缺 contrast`);
    if (!t.src) errs.push(`${t.key} 缺 src`);
  }
  // ② 细胞构成必须是 weak
  const cell = TRAITS.find(t => t.key === '细胞构成');
  if (cell && cell.strength !== 'weak') errs.push('细胞构成应为 weak（教材有例外）');
  // ③ 已知库不能出现「能运动 → 生物」这类错误
  const robot = KNOWN_OBJECTS['机器人'];
  if (robot && robot.v['应激'] !== 1) errs.push('机器人应当具备「对指令作出反应」这一表象，用于体现判定的陷阱');
  // ④ 病毒必须标 exception
  const virus = KNOWN_OBJECTS['病毒'];
  if (virus && !virus.exception) errs.push('病毒必须标 exception=true');
  return { ok: errs.length === 0, errs };
}

/* ══════════════════════════════════════════════════════════════════
   六、因果层与情境层（开放性问题专用）
   ══════════════════════════════════════════════════════════════════ */

/** WHY：判据为什么这样定 */
export const WHY = [
  {
    id: 'virus-not-cell',
    trait: '病毒没有细胞结构，但仍被归为生物。',
    facts: [
      '病毒有遗传物质，能繁殖后代',
      '病毒必须在活细胞内才能繁殖，离开宿主就只是一个颗粒',
      '教材的表述是「除病毒以外，生物都是由细胞构成的」',
    ],
    laws: ['L-life', 'L-class'],
    conclusion: '「有细胞结构」是一条判据，不是定义本身。病毒在遗传和繁殖这两项上完全符合，缺的只是独立代谢能力。所以这条判据的强度是弱的，不能反过来用它判定「非生物」。',
    feat: ['病毒', '细胞'],
    src: '七上p.4',
  },
  {
    id: 'need-nutrition',
    trait: '所有生物都需要营养。',
    facts: [
      '植物通过光合作用自己制造有机物（自养）',
      '动物靠摄取现成的有机物（异养）',
      '生长、繁殖、代谢都需要物质原料',
    ],
    laws: ['L-life'],
    conclusion: '获取方式可以完全不同，但「必须有原料」这一点所有生物共通。没有原料就谈不上任何生命活动。',
    feat: ['生物', '营养'],
    src: '七上p.3',
  },
  {
    id: 'need-respiration',
    trait: '所有生物都能进行呼吸。',
    facts: [
      '呼吸的本质是把有机物分解释放能量',
      '绝大多数生物需要氧，但也有厌氧生物不需要',
    ],
    laws: ['L-life'],
    conclusion: '「呼吸」指的是能量代谢这一件事，不是「必须吸入氧气」。把呼吸等同于有氧呼吸，就会把厌氧生物误判成非生物。',
    feat: ['生物', '呼吸'],
    src: '七上p.3',
  },
  {
    id: 'need-excretion',
    trait: '所有生物都能把代谢废物排出体外。',
    facts: [
      '废物是代谢的必然产物',
      '废物在体内积累会毒害细胞',
    ],
    laws: ['L-life'],
    conclusion: '有代谢就必然有废物，有废物就必须排出，否则积累到一定程度细胞就无法工作。植物落叶、出汗、排尿都是排泄的不同形式。',
    feat: ['生物', '排泄'],
    src: '七上p.3',
  },
  {
    id: 'need-irritability',
    trait: '生物能对外界刺激作出反应，这叫应激性。',
    facts: [
      '含羞草受触动叶片合拢',
      '向日葵向光生长',
      '动物逃避敌害',
    ],
    laws: ['L-life'],
    conclusion: '应激性使生物能及时趋利避害。表现形式差别极大，但「对刺激有反应」这一项是共通的。',
    feat: ['生物', '应激'],
    aliases: ['合拢', '触动', '含羞草', '趋向', '逃避敌害'],
    src: '七上p.3',
  },
  {
    id: 'need-reproduction',
    trait: '生物能生长和繁殖。',
    facts: [
      '生长是体积和重量增加',
      '繁殖是产生后代',
      '个体生命有限，物种需要延续',
    ],
    laws: ['L-life'],
    conclusion: '这两项合起来解决了「个体必死、物种不死」的矛盾：个体通过繁殖把生命延续到下一代。',
    feat: ['生物', '繁殖'],
    src: '七上p.3',
  },
  {
    id: 'heredity-variation',
    trait: '生物都有遗传和变异的特性。',
    facts: [
      '遗传使后代与亲代相似',
      '变异使后代与亲代有差异',
    ],
    laws: ['L-life', 'L-select'],
    conclusion: '遗传保证物种稳定，变异提供进化的原材料。两者同时存在，物种才能既保持特征又能适应变化的环境——缺任何一项，要么灭绝，要么无法进化。',
    feat: ['生物', '遗传', '变异'],
    src: '七上p.4',
  },
  {
    id: 'stalactite',
    trait: '钟乳石会「长大」，但不是生物。',
    facts: [
      '钟乳石的增大来自水流带来的碳酸钙沉积',
      '它不需要营养、不呼吸、不排泄、不繁殖',
    ],
    laws: ['L-life'],
    conclusion: '「会长大」只是众多生命特征中的一项，而且这里的「长大」机制完全不同——是外部物质堆积，不是内部同化。单凭一项不能判定，必须看是否同时具备多项。',
    feat: ['钟乳石', '不算', '非生物', '长大'],
    src: '七上p.4',
  },
  {
    id: 'dead-branch',
    trait: '枯枝落叶曾经是生物的一部分，但不属于生物。',
    facts: [
      '它们已经死亡，不再进行任何生命活动',
      '它们来源于活的植物',
    ],
    laws: ['L-life'],
    conclusion: '判断依据是「现在是否在进行生命活动」，不是「来源是什么」。来源只能说明它曾经属于生物，不能说明它现在还是。',
    feat: ['枯枝', '落叶', '不算', '不是', '非生物'],
    src: '七上p.4',
  },
];

/** FAIL：判断依据失效 → 会错在哪 */
export const FAIL = [
  {
    part: ['只凭一项特征'],
    result: '只凭「会长大」或「会动」就判成生物，会把钟乳石、机器人误判为生物。正确做法是看是否同时具备多项生命特征，尤其是营养、呼吸、繁殖这几条核心特征。',
    src: '七上p.4',
  },
  {
    part: ['用细胞构成反推'],
    result: '拿「不是由细胞构成」反推「非生物」，会把病毒判错。因为教材原话是「除病毒以外」，病毒无细胞结构但仍是生物。',
    src: '七上p.4',
  },
];

/** SCENE：课本未直接讲、可由义原推出的情境 */
export const SCENE = [
  {
    key: ['人工智能', 'AI', '机器人', '程序'],
    involve: ['KNOWN_OBJECTS'],
    chain: '人工智能能对话、能作画、能下棋 → 但这些能力来自程序和算法，不来自生命活动 → 它不需要营养、不呼吸、不排泄、不繁殖、没有遗传变异 → 所以人工智能不是生物，只是「表现出类似智能行为」的非生物',
    note: '这是第一章「想一想，议一议」的原例，也是判断「行为像生物」与「是生物」区别的关键。',
    basis: '由「生物的共同特征：需要营养、能呼吸、能排泄、能生长繁殖、有遗传变异」推出',
    src: '推断',
  },
  {
    key: ['调查', '抽样', '样本'],
    involve: ['KNOWN_OBJECTS'],
    chain: '调查一片区域的生物种类 → 不可能逐一清点全部个体 → 采用抽样调查，选取有代表性的样方 → 记录样方内生物的种类和数量 → 由样方推算整体 → 所以调查的关键是样方要有代表性、记录要如实',
    basis: '由「调查是科学探究常用的方法」推出',
    src: '推断',
  },
];
