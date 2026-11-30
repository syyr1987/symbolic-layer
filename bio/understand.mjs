/**
 * bio/understand.mjs —— 读懂层：问题 → 人体模型 → 法则 → 解释
 *
 * 和之前的做法有什么不同：
 *
 *   旧：扫问题的字面 → 命中某条预先写好的知识 → 吐出来。
 *       问题换个说法就找不到，因为「答案」和「问题」是两条独立的字符串。
 *
 *   新：先在 body.mjs 里定位到「说的是哪个部件」，再读这个部件的属性，
 *       需要比较就自己去比，最后套上属性对应的法则生成解释。
 *       答案不是存的，是从模型里算出来的。
 *
 * 关键差别在于「答不出来」意味着什么：
 *   旧：表里没这条 → 不知道怎么办。
 *   新：模型里没这个部件，或这个部件没这个属性，或这个属性没有对应法则
 *       → 三处缺口分得清清楚楚，缺哪补哪。
 *
 * 「像」的处理：
 *   不是当成修辞忽略掉，也不是当成同义词。见到「像」就启动类比：
 *   在模型里找 A 和 B，尝试建部件对应表，看哪些关系保持、哪些不保持。
 *   保持的可以迁移结论，不保持的必须说明不能迁移。
 */

import {
  PART_MAP, BY_NAME, NAME_TABLE, PARTS, LINKS,
  propOf, cmpOf, diffProp, siblingsOf, childrenOf, parentOf,
  ancestorsOf, downstreamOf, PROP_KEYS, PROP_VALUES,
} from './body.mjs';
import { guessIsomorphism, renderGuess, isoScore } from './analogy.mjs';

import { LAW_MAP, reason } from './causal.mjs';
import { CHAINS as QUANT_CHAINS, runChain } from './registry.mjs';

/* ══════════════════════════════════════════════════════════════════
   一、属性 → 法则 的桥
   属性本身只是数值，要解释它为什么是这个值，得找管这个属性的法则。
   ══════════════════════════════════════════════════════════════════ */

/* 有些属性本身就是答案，不需要法则去解释它为什么是这个值。
   「心脏在哪」——胸腔中部偏左，说完了。硬给它配一条法则，
   配上去的那条必然是错的，因为位置不是被哪条规律决定的。
   这类属性单独列出来，explainProp 见到就不报「缺法则」。 */
/* 「功能」也进这张表。模型里 91 个部件的 props 用的是「功能」这个键名，
   问「关节的功能是什么」本来就会被 pickKey 认出来，但原来一律报「缺法则」——
   把一个完整的答案说成缺口。功能值跟位置一样，本身就是答案：
   关节的功能是「使骨与骨之间的连接既牢固又灵活」，没有哪条法则能解释
   「为什么是既牢固又灵活」，那正是它的定义。 */
export const NO_LAW_PROPS = new Set(['位置', '形态', '分类', '功能', '作用', '结构']);

export const PROP_LAWS = {
  壁厚: ['L-thick', 'L-dist', 'L-pressure', 'L-support'],
  收缩力: ['L-thick'],
  泵血距离: ['L-thick'],
  管径: ['L-tube', 'L-deform'],
  血流速度: ['L-flow', 'L-tube'],
  压力: ['L-pressure', 'L-pressure-flow'],
  弹性: ['L-pressure'],
  面积: ['L-area', 'L-count'],
  数量: ['L-count', 'L-area'],
  血压: ['L-pressure'],
  /* 长度原来还配了 L-route，不对。L-route 讲的是「相遇点必须位于起点与终点之间」，
     那是讲位置关系的，跟长度没关系——大肠 1.5 米这个数，
     能被 L-tube（阻力与长度成正比）解释，不能被相遇点解释。 */
  长度: ['L-tube', 'L-flow'],
  壁: ['L-mechanical', 'L-role'],
  内表面: ['L-area', 'L-role'],
  内含: ['L-flow', 'L-route'],
  外面: ['L-area', 'L-flow'],
  消化液: ['L-locate', 'L-ph'],
  消化: ['L-locate', 'L-enzyme'],
  吸收: ['L-area', 'L-locate'],
  /* 「作用」「功能」都清空，理由跟「位置」一样：值本身就是答案。
     L-role 讲的是「一个部件的用途由它承担哪一段决定」——这是**元层面**的道理，
     用来回答「该怎样问一个部件的作用」，不是用来解释某个部件的功能。
     贴上去的后果是：「关节的功能是使骨与骨之间的连接既牢固又灵活」
     后面接「不分工，每个部件都得从头做到尾，没有一段能做到最好」，
     两句之间没有任何推理关系，纯粹是抄了一段法则。
     真正需要这条法则的地方，是 explainWhy（问「为什么必须有某个部件」），
     那里它判断的是「前提在不在场」，不是给功能找理由。 */
  作用: [],
  功能: [],
  /* 「结构」同样清空。原来配的是 ['L-role','L-count']，
     两处都不对：L-role 讲的是「用途由位置决定」，解释不了「关节为什么分三部分」；
     L-count 讲的是「数量与总量成正比」，跟结构更没关系。
     结构值是教材对形态的描述，本身就是答案——问「关节的结构」，
     要的就是「关节面、关节囊、关节腔」这句话。 */
  结构: [],
  分类: ['L-origin'],
  支架: ['L-support', 'L-compat'],
  纤毛方向: ['L-transport'],
  细胞核: ['L-tradeoff'],
  形态: ['L-area', 'L-tradeoff'],
  特性: ['L-grad'],
  瓣膜: ['L-valve'],
  开向: ['L-valve'],
  /* 位置原来是 ['L-locate']，错了。L-locate 讲的是「反应发生的地点由酶存在的地点决定」，
     那是解释「消化液在哪起作用」的。但模型里有 28 个部件带「位置」属性，
     心脏、肺、关节头、瞳孔……它们的位置是解剖位置，没有「为什么」。
     拿消化液那条去解释「心脏在胸腔中部偏左」，就成了答非所问。 */
  位置: [],
  分布: ['L-tradeoff', 'L-locate'],
  组织类型: ['L-origin'],
  基本单位: ['L-unit'],
  单位数量: ['L-count'],
  面积2: [],
};

/**
 * 属性之间的因果配对：要解释 A 为什么是这个值，通常要看 B 是多少。
 * 壁厚 ← 泵血距离、压力、血流速度（做功大小由这几项决定）
 * 面积 ← 长度、数量（折叠和叠加）
 * 这不是答案，是「该看哪几个属性」的索引。
 */
const CAUSE_PROPS = {
  壁厚: ['泵血距离', '压力', '血流速度', '循环路径', '外面', '内含'],
  收缩力: ['泵血距离', '壁厚'],
  泵血距离: ['循环路径', '血液去向'],
  面积: ['长度', '数量', '内表面'],
  数量: ['面积', '长度'],
  管径: ['血流速度', '压力', '连通'],
  血流速度: ['管径', '压力', '壁厚'],
  压力: ['泵血距离', '壁厚'],
  弹性: ['压力', '壁厚'],
  瓣膜: ['血流方向', '压力'],
  吸收: ['面积', '内表面'],
  消化: ['消化液', '内表面'],
  细胞核: ['功能', '形态'],
  形态: ['功能'],
  功能: ['结构', '形态', '位置'],
};

/** 属性名 → 中文说明（生成句子时用） */
const PROP_LABEL = {
  壁厚: '壁的厚薄', 收缩力: '收缩力', 泵血距离: '泵血的距离',
  管径: '管径', 血流速度: '血流速度', 压力: '管内压力', 弹性: '弹性',
  面积: '表面积', 数量: '数量', 长度: '长度', 细胞核: '有没有细胞核',
  形态: '形态', 功能: '功能', 作用: '作用', 结构: '结构',
};

/* ══════════════════════════════════════════════════════════════════
   二、已知的类比（「像」义原的实体）
   每条都写清：对应表、哪些关系保持、哪些不保持。
   不保持的部分就是类比不能迁移的地方，必须说出来。
   ══════════════════════════════════════════════════════════════════ */

export const ANALOGY = [
  /* 这条是教材原文问的，不是我编的：
     八上 p.437 讨论题「关节对骨的运动有什么意义？如果用房间的门来打比方，
     它相当于门上的什么结构？」——教材让小组讨论，没给答案。
     答案的门轴不是重点，重点是「对应表怎么建」：
     骨↔门板、关节↔门轴、骨骼肌↔推门的手（手在门外，这是断掉的地方）。 */
  {
    id: 'ana:joint-door',
    a: 'body:关节', b: '外部:门轴',
    aliases: ['门', '门上', '门轴', '合页', '铰链', '门的结构'],
    map: [
      ['body:关节', '门轴（合页）'],
      ['body:骨', '门板'],
      ['body:骨骼肌', '推门的手（在门这个系统之外）'],
    ],
    keep: [
      '转动中心必须固定，其余部分绕它转',
      '转轴一旦失效，整扇门/整条肢体都动不了',
    ],
    break: [
      '门只有一个转轴、一块门板；人体的运动是成对肌肉双向牵拉，门没有这回事',
      '门是被外力推的，骨是被自己的肌肉牵的——门这个系统里没有动力源',
      '门轴只管转，不管限位；关节有韧带和关节囊限制活动范围，过了就伤',
    ],
    verdict: '「绕固定轴转动」这一点上结构同构，可以迁移「转轴坏了整个动作失效」；'
      + '不能迁移「动力从哪来」——门的动力在系统外，骨的动力在系统内。',
  },
  {
    id: 'ana:heart-pump',
    a: 'body:心脏', b: '外部:水泵',
    map: [
      ['body:左心室|body:右心室', '泵的动力腔'],
      ['body:房室瓣|body:动脉瓣', '单向阀'],
      ['心肌', '动力源'],
    ],
    keep: ['靠压差把液体推走', '必须有单向阀防止倒流'],
    break: ['水泵不会疲劳、不会自我修复', '心脏受神经和激素调节，水泵不受'],
    verdict: '结构同构，可以迁移「单向阀必不可少」；不能迁移「功率恒定」。',
  },
  {
    id: 'ana:alveolus-balloon',
    a: 'body:肺泡', b: '外部:气球',
    map: [
      ['body:肺泡', '气球内腔'],
      ['肺泡壁', '气球壁'],
    ],
    keep: ['容积随内外压差变化'],
    break: ['气球不与血液交换气体', '气球外面没有毛细血管网', '气球没有弹性回缩的生理意义'],
    verdict: '只在「容积随气压变化」这一处同构，气体交换那一整套不能迁移。',
  },
  {
    id: 'ana:vessel-pipe',
    a: 'body:动脉', b: '外部:水管',
    map: [
      ['body:动脉', '水管'],
      ['动脉壁', '管壁'],
    ],
    keep: ['管径越小阻力越大', '管内压力越高壁要越厚'],
    break: ['水管壁是刚性的，动脉壁有弹性、会主动收缩'],
    verdict: '可以迁移阻力和承压的规律，不能迁移「管径固定」。',
  },
  {
    id: 'ana:kidney-filter',
    a: 'body:肾小球', b: '外部:滤网',
    map: [
      ['body:肾小球', '滤网'],
      ['血浆中的小分子', '能过筛的颗粒'],
      ['血细胞和大分子蛋白质', '被筛掉的粗颗粒'],
    ],
    keep: ['按颗粒大小分离'],
    break: ['滤网只按孔径分，肾小球还靠血压驱动', '滤网不会把滤液再收回来，肾小管会重吸收'],
    verdict: '可以迁移「按大小筛」，不能迁移「滤过即终产物」——重吸收才是肾脏的关键。',
  },
  {
    id: 'ana:villi-root-hair',
    a: 'body:小肠绒毛', b: 'plant:根毛',
    map: [
      ['body:小肠绒毛', 'plant:根毛'],
      ['绒毛内的毛细血管', '根毛周围的土壤溶液'],
    ],
    keep: ['都是靠极大表面积提高吸收效率', '都是一层薄细胞，缩短扩散距离'],
    break: ['小肠绒毛吸收的是有机物，根毛吸收的是水和无机盐'],
    verdict: '结构同构（L-area + L-dist 同时成立），可以互相迁移「为什么表面要薄要大」。',
  },
];

/* ══════════════════════════════════════════════════════════════════
   三、定位：问题里说的是哪个部件
   ══════════════════════════════════════════════════════════════════ */

/* ── 属性名表：有些词不是部件，但指向唯一的部件 ──
   「血压」不在部件表里，可它指的是动脉的血压。血液收了别名「血」之后，
   问「血压正常范围」会被单字「血」抢去答成「血液的组织类型」——答非所问。
   所以属性名也要参与定位：先扫属性名，命中的位置抹成等长占位符，
   再在抹过的串上扫部件名，短词就不会从属性名里钻出来。

   只收「只属于一个部件」的属性名。「壁厚」属于心脏四腔和几种血管，
   指不到唯一部件，不能当定位线索——那种问题本来就该走 diff 路径去比两个部件。 */
const ATTR_OWNER = new Map();
for (const p of PARTS) {
  for (const k of Object.keys(p.props || {})) {
    if (!ATTR_OWNER.has(k)) ATTR_OWNER.set(k, []);
    ATTR_OWNER.get(k).push(p.id);
  }
}
const ATTR_TABLE = [...ATTR_OWNER.entries()]
  .filter(([, ids]) => ids.length === 1)
  .map(([k]) => k);

/* 部件名和属性名放在同一张表里按长度排，长的先占位。
   不能分两趟扫：分两趟必然有一趟吃亏。
   先扫属性名，「唾液腺」里的「唾液」会把「腺」抹掉，部件名就认不出来了；
   先扫部件名，「血压」里的「血」会被当成血液，答成「血液的组织类型」。
   合在一起按长度排就没这个问题：长的那个先占住位置，短的只能在剩下的空位里找。 */
const CANDIDATE_TABLE = [
  ...NAME_TABLE.map(n => ({ text: n, part: BY_NAME.get(n), viaAttr: false })),
  ...ATTR_TABLE.map(k => ({ text: k, part: PART_MAP.get(ATTR_OWNER.get(k)[0]), viaAttr: true })),
].sort((a, b) => b.text.length - a.text.length);

/**
 * 在问题里扫部件名。长词优先，被更长词覆盖的短词丢弃。
 * 「左心室的壁」→ 只认「左心室」，不认「心室」。
 * 「红细胞里的血红蛋白」→ 两个都认，但用位置和长度决定谁是主角。
 */
export function locate(s) {
  /* 长词先占位，占过的位置抹成等长占位符（等长是为了索引对齐）。
     同长度时部件名优先：属性名只是线索，部件名才是主角。 */
  let masked = s;
  const hits = [];
  for (const cand of CANDIDATE_TABLE) {
    let idx = masked.indexOf(cand.text);
    while (idx >= 0) {
      hits.push({
        name: cand.text, start: idx, end: idx + cand.text.length,
        part: cand.part, ...(cand.viaAttr ? { viaAttr: true } : {}),
      });
      masked = masked.slice(0, idx) + '□'.repeat(cand.text.length) + masked.slice(idx + cand.text.length);
      idx = masked.indexOf(cand.text, idx + cand.text.length);
    }
  }
  /* 去掉被更长命中完全包含的短命中 */
  const kept = hits.filter(h =>
    !hits.some(o => o !== h && o.start <= h.start && o.end >= h.end && o.end - o.start > h.end - h.start)
  );
  /* 同一个部件名重复出现只留第一次 */
  const seen = new Set();
  const uniq = [];
  for (const h of kept.sort((x, y) => x.start - y.start)) {
    const key = h.part.id + '@' + h.start;
    if (seen.has(key)) continue;
    seen.add(key);
    uniq.push(h);
  }
  return uniq;
}

/** 主部件：问题里第一个出现的部件，但若后面出现的是它的下级，则以下级为准 */
export function subjectOf(hits) {
  if (!hits.length) return null;
  let cur = hits[0].part;
  for (const h of hits.slice(1)) {
    const anc = ancestorsOf(h.part.id).map(x => x.id);
    if (anc.includes(cur.id)) cur = h.part;      // 后面的更具体
  }
  return cur;
}

/* ══════════════════════════════════════════════════════════════════
   四、抽属性词
   ══════════════════════════════════════════════════════════════════ */

/** 属性的其他说法（学生不会说「壁厚」，只会说「壁薄」） */
const PROP_ALIAS = {
  壁厚: ['壁', '厚薄', '薄厚', '壁的厚度'],
  面积: ['表面积', '大小', '接触面'],
  血流速度: ['流速', '速度快慢'],
  细胞核: ['核'],
  管径: ['粗细', '内径', '孔径'],
  数量: ['多少', '数目', '个数'],
  /* 「这么长」「那么长」也要认。「大肠有多长」能答，「大肠为什么这么长」
     原来答不上，差别就在这几个字——不是理解不了，是别名表里没写。 */
  长度: ['长短', '多长', '有多长', '多长啊', '这么长', '那么长', '挺长', '很长'],
  分类: ['几种', '哪几种', '几类', '类型', '分成几种'],
  弹性: ['软硬', '弹性大小'],
};

/** 问题里提到了哪些属性名（含别名） */
export function propsIn(s) {
  const out = [];
  for (const k of PROP_KEYS) {
    if (s.includes(k)) { out.push(k); continue; }
    if ((PROP_ALIAS[k] || []).some(a => s.includes(a))) out.push(k);
  }
  return out;
}

/**
 * 定属性。三条路，按可靠性排：
 *   ① 问题里直接出现属性名（或别名）；
 *   ② 问题里出现属性值（「薄」「快」「多」），反查这个部件哪个属性是这个值——
 *      学生问「为什么这么薄」，说的就是那个值为「薄」的属性，这条路最准；
 *   ③ 都没有，取这个部件第一个有法则可讲的属性。
 */
/* 档位词：教材用来做定性比较的那些字。
   只有这些字才值得拿来反查属性——「有」「的」「是」这类字满篇都是，
   拿它们当线索等于没有线索。 */
const GRADE_WORDS = new Set([
  '厚', '薄', '快', '慢', '长', '短', '多', '少', '高', '低',
  '大', '小', '粗', '细', '强', '弱', '宽', '窄', '深', '浅',
  '软', '硬', '直', '弯', '远', '近',
]);

export function pickKey(s, subj) {
  const keys = Object.keys(subj.props || {});
  for (const k of keys) {
    if (s.includes(k)) return k;
    if ((PROP_ALIAS[k] || []).some(a => s.includes(a))) return k;
  }
  /* 值反查只在「档位词」上做，而且要求属性值本身正好是这一档。
     原来的写法是「问题里出现某个值 + 属性值里含这个字」——
     「大肠有多长」里有个「有」，而大肠的内表面值是「有环形皱襞…」，
     于是它答成了内表面。单字到处都有，不设边界就会乱认。 */
  const vals = propValuesIn(s).filter(v => GRADE_WORDS.has(v));
  for (const v of vals) {
    for (const k of keys) {
      const pv = subj.props[k];
      const text = String(pv.v);
      if ((text === v || text.startsWith(v)) && (PROP_LAWS[k] || []).length) return k;
    }
  }
  /* 这里原来有一行兜底：没匹配到任何属性词时，随便返回第一个「有法则」的属性。
     后果是「心脏为什么必须有瓣膜」这种没提属性词的问题，
     被答成「心脏的位置是胸腔中部偏左」——答非所问，而且看不出是猜的。
     没匹配到就该返回 null，让流程往下走到因果解释或义原解释，
     不能拿「反正总得给个答案」当理由瞎认一个属性。 */
  return null;
}

/** 问题里提到了哪些属性值（厚、薄、快、慢……） */
export function propValuesIn(s) {
  return PROP_VALUES.filter(v => v && v.length >= 1 && s.includes(v));
}

/* ══════════════════════════════════════════════════════════════════
   五、生成解释
   ══════════════════════════════════════════════════════════════════ */

/**
 * 找管这个属性的法则，并按部件类型过滤。
 *
 * 这一步是「不硬凑组合」的关键：壁厚能挂四条法则，但
 *   L-thick（壁厚∝做功）只在肌肉腔室上成立；
 *   L-pressure（承压管道需壁厚）只在血管上成立；
 *   L-dist（扩散距离）讲的是交换面的薄，不是心肌的厚。
 * 四条全塞进答案就成了法则目录。法则自带 on 字段（适用范围），
 * 类型不对的直接不输出，而不是输出一堆「也有关」的话。
 */
const LAW_DIR = {
  'L-thick': 'high',        // 越厚，做功能力越强
  'L-pressure': 'high',     // 承压要更厚
  'L-support': 'high',      // 要支架
  'L-dist': 'low',          // 越薄，扩散越快
  'L-area': 'both',
  'L-flow': 'both',
  'L-tube': 'both',
  'L-valve': 'both',
  'L-count': 'both',
};

/**
 * 找管这个属性的法则，并按「部件类型」和「值的方向」两道过滤。
 *
 * 方向这层是必须的：同一个「壁厚」属性，
 *   动脉厚 → 承压要厚（L-pressure）
 *   毛细血管薄 → 扩散要短（L-dist）
 * 两条法则讲的是相反的方向。不按值的高低端筛，就会把「越薄越好」的
 * 法则拿去解释「为什么厚」，把答案写成自相矛盾。方向错了不是少一条，
 * 是说反了。
 */
function lawsForProp(key, part, dirHint) {
  const all = (PROP_LAWS[key] || []).map(id => LAW_MAP.get(id)).filter(Boolean);
  const kind = part?.kind;
  const byKind = all.filter(l => !l.on || !kind || l.on.includes(kind));
  const dir = dirHint || 'both';
  const ok = byKind.filter(l => {
    const d = LAW_DIR[l.id] || 'both';
    return d === 'both' || dir === 'both' || d === dir;
  });
  return { ok, dropped: all.filter(l => !ok.includes(l)), dir };
}

/** 数字转人话：大到 10⁴ 以上改用「万/亿」，小数最多留两位 */
export function fmtNum(v) {
  if (!Number.isFinite(v)) return String(v);
  const abs = Math.abs(v);
  if (abs >= 1e8) return (v / 1e8).toFixed(2).replace(/\.?0+$/, '') + ' 亿';
  if (abs >= 1e4) return (v / 1e4).toFixed(2).replace(/\.?0+$/, '') + ' 万';
  if (Number.isInteger(v)) return String(v);
  return String(Math.round(v * 100) / 100);
}

/**
 * 把属性值的依据码翻成人话。
 *
 * 这三个码不是标签，是三种完全不同的认识论地位：
 *   textbook  —— 教材给了数，可以算差值、算倍数
 *   no-number —— 教材只给定性描述（厚/薄、快/慢），只能排高低，不能算差值
 *   presence  —— 有/无，连高低都没有，压根不参与排序
 * 混在一起说「都是教材来的」，就会把序位当量值用。
 */
export function basisText(code) {
  return {
    textbook: '教材给了数值',
    'no-number': '教材只给定性描述，无数值',
    presence: '有/无，不分大小',
  }[code] || code || '来源未标';
}

/** 判断这个部件在某属性上处于同级的高端还是低端 */
function dirOf(part, key) {
  const self = cmpOf(part.id, key);
  if (self === undefined) return 'both';
  const sibs = siblingsOf(part.id).map(x => cmpOf(x.id, key)).filter(v => v !== undefined);
  if (!sibs.length) return 'both';
  if (self >= Math.max(...sibs)) return 'high';
  if (self <= Math.min(...sibs)) return 'low';
  return 'both';
}

/**
 * 场景一：为什么 A 的这个属性是这个值（或比同级更极端）。
 * 答案 = 属性值 + 与同级的差值 + 该属性的法则 + 结论。
 */
export function explainProp(part, key) {
  const pv = propOf(part.id, key);
  if (!pv) return null;

  const lines = [];
  const chain = [];
  lines.push(`${part.name}的${key}是「${pv.v}」。`);
  chain.push(`模型：${part.name}.${key} = ${pv.v}（${pv.src || part.src}）`);

  /* 与同级比。这一步是「更」字的来源——不是预先写好的。 */
  const sibs = siblingsOf(part.id).filter(x => cmpOf(x.id, key) !== undefined);
  if (sibs.length && typeof pv.cmp === 'number') {
    const ranked = [...sibs, part].sort((x, y) => cmpOf(y.id, key) - cmpOf(x.id, key));
    const others = sibs.map(x => `${x.name}是「${propOf(x.id, key).v}」`).join('、');
    const cmpRank = ranked.findIndex(x => x.id === part.id);
    lines.push(`同级的还有 ${others}，${part.name}在${sibs.length + 1}个里排第 ${cmpRank + 1}。`);
    /* 只打属性值原文，不打 cmpOf 的数字。
       那个数字是教材定性描述折算出来的序位，不是量到的数值——
       打进依据链里，读者会以为「差 2」是算出来的。 */
    chain.push(`比较：${ranked.map(x => `${x.name}「${propOf(x.id, key).v}」`).join(' > ')}`);
  }

  const dir = dirOf(part, key);
  /* 原因属性：解释「为什么是这个值」，答案常常在别的属性里。
     小肠面积大 → 看长度和内表面；左心室壁厚 → 看泵血距离。 */
  const causes = (CAUSE_PROPS[key] || []).filter(k => propOf(part.id, k));
  for (const ck of causes) {
    lines.push(`${part.name}的${ck}：${propOf(part.id, ck).v}。`);
    chain.push(`原因属性 ${ck} = ${propOf(part.id, ck).v}`);
  }

  const { ok: laws, dropped } = lawsForProp(key, part, dir);
  if (!laws.length) {
    /* 「位置」这类属性，值本身就是答案，不需要法则。
       以前这里一律报「缺法则」，把一个本来就完整的回答说成缺口。 */
    if (NO_LAW_PROPS.has(key)) {
      chain.push(`属性「${key}」不需要法则解释：值本身就是答案`);
      return { ans: lines.join(''), chain };
    }
    chain.push(`缺口：属性「${key}」在「${part.kind}」上没有适用法则`);
    return { ans: lines.join(''), chain, gap: `属性「${key}」缺法则` };
  }
  for (const l of laws) lines.push(`${l.form}——${l.why}`);
  chain.push(...laws.map(l => `法则 ${l.id}（${l.group}）：${l.form}`));
  const DIR_CN = { high: '偏高的一端', low: '偏低的一端', both: '中间或无可比对象' };
  chain.push(`方向：${part.name} 的${key}在同级里属于${DIR_CN[dir] || dir}`);
  if (dropped.length) chain.push(`不适用：${dropped.map(l => `${l.id}(${l.on ? '类型不符' : '方向不符'})`).join(',')}`);

  return { ans: lines.join(''), chain };
}

/**
 * 场景二：为什么 A 的某属性比 B 的更极端。
 * 差值由 diffProp 算出来，不是写好的。
 */
export function explainDiff(aPart, bPart, key) {
  const d = diffProp(aPart.id, bPart.id, key);
  if (!d) return null;
  const lines = [];
  const chain = [];
  lines.push(`${aPart.name}的${key}是「${d.aText}」，${bPart.name}的${key}是「${d.bText}」。`);

  /* 有教材数值才算差值；只有序关系就只报高低，不给数字。
     这一步是硬约束——拍了档位再相减，差值是假的。 */
  if (d.quant) {
    /* 两边都是区间时只报倍数区间。中值相除得出的小数位没有依据——
       教材给的是 4.0~5.5，不是 4.75。 */
    const bothRange = d.aRange && d.bRange && d.ratioRange;
    chain.push(`模型：${aPart.name}.${key}=「${d.aText}」，${bPart.name}.${key}=「${d.bText}」`
      + `（${basisText(d.aBasis)}）`);
    if (bothRange) {
      const [lo, hi] = d.ratioRange;
      chain.push(`倍数：按区间端点相除得 ${fmtNum(lo)}~${fmtNum(hi)} 倍；`
        + `不取中值算单点倍数——教材给的是范围，中值相除得出的小数位没有依据`);
      lines.push(`${aPart.name}约为${bPart.name}的 ${fmtNum(lo)}~${fmtNum(hi)} 倍。`);
    } else {
      chain.push(`倍数：${d.aCmp}${d.unit} ÷ ${d.bCmp}${d.unit} = ${fmtNum(d.ratio)} 倍（两边都是单点值）`);
      lines.push(`${aPart.name}是${bPart.name}的 ${fmtNum(d.ratio)} 倍。`);
    }
  } else {
    chain.push(`模型：${aPart.name}.${key}=「${d.aText}」，${bPart.name}.${key}=「${d.bText}」`
      + `（${basisText(d.aBasis)}）；只有序关系，不计算差值`);
  }

  /* 读两边的原因属性——「为什么壁厚」的答案在这些属性里，不在「厚」这个字里 */
  const causes = (CAUSE_PROPS[key] || []).filter(k =>
    propOf(aPart.id, k) || propOf(bPart.id, k)
  );
  for (const ck of causes) {
    const av = propOf(aPart.id, ck), bv = propOf(bPart.id, ck);
    if (!av && !bv) continue;
    lines.push(`${aPart.name}的${ck}：${av ? av.v : '(模型未记)'}；${bPart.name}的${ck}：${bv ? bv.v : '(模型未记)'}。`);
    chain.push(`原因属性 ${ck}：${aPart.name}=${av?.v ?? '-'} / ${bPart.name}=${bv?.v ?? '-'}`);
  }

  /* 沿连接关系找两者的差别来源：去向哪里、经过多长路径 */
  const aDown = downstreamOf(aPart.id, 2).map(x => PART_MAP.get(x.id)?.name).filter(Boolean);
  const bDown = downstreamOf(bPart.id, 2).map(x => PART_MAP.get(x.id)?.name).filter(Boolean);
  if (aDown.length) lines.push(`${aPart.name}的血液去向是${aDown.join('→')}。`);
  if (bDown.length) lines.push(`${bPart.name}的血液去向是${bDown.join('→')}。`);
  chain.push(`连接：${aPart.name}→${aDown.join('→') || '(模型未记)'}；${bPart.name}→${bDown.join('→') || '(模型未记)'}`);

  const hi = d.higher === aPart.id ? aPart : bPart;
  const { ok: laws, dropped } = lawsForProp(key, hi, 'high');
  for (const l of laws) lines.push(`${l.form}——${l.why}`);
  chain.push(...laws.map(l => `法则 ${l.id}（${l.group}）：${l.form}`));
  if (dropped.length) chain.push(`不适用：${dropped.map(l => `${l.id}(${l.on && !l.on.includes(hi.kind) ? '类型不符' : '方向不符'})`).join(',')}`);

  return { ans: lines.join(''), chain };
}

/**
 * 场景三：「A 像 B」——启动类比。
 * 找已知类比；找不到就按部件对应关系现场判断，并说明哪里断了。
 */
export function explainAnalogy(aPart, bText) {
  const chain = [];
  const b = String(bText || '').replace(/[?？吗呢。，,]$/, '');
  /* 类比表里 b 是字符串（「外部:水泵」），用包含关系认，不要求它是个模型节点 */
  /* 截出来的 b 往往带疑问词——「相当于门上的什么结构」截成「门上的什么结构」，
     直接和「门轴」比当然比不上。所以两条：
     ① 先洗掉疑问词和虚词，剩下「门上」这种核心词；
     ② 条目可以带 aliases（门/门上/合页/铰链），命中任意一个就算。 */
  const cleanB = b.replace(/(什么|哪些|哪个|啥|怎样|怎么|如何|的结构|结构|样子|东西)/g, '').replace(/[的了吗呢呀啊]$/, '');
  const hit = ANALOGY.find(x => {
    const bName = x.b.split(':').pop();
    const names = [bName, ...(x.aliases || [])];
    const hitB = names.some(n => cleanB.includes(n) || n.includes(cleanB) || b.includes(n));
    return (x.a === aPart?.id && hitB) ||
           (x.b === aPart?.id && b.includes(x.a));
  });
  if (hit) {
    const lines = [`「${PART_MAP.get(hit.a)?.name || hit.a} 像 ${hit.b.split(':').pop()}」这个类比的对应关系是：`];
    for (const [x, y] of hit.map) {
      const nm = x.split('|').map(i => PART_MAP.get(i)?.name || i).join('/');
      lines.push(`${nm} ↔ ${y}；`);
    }
    lines.push(`能迁移的是：${hit.keep.join('；')}。`);
    lines.push(`不能迁移的是：${hit.break.join('；')}。`);
    lines.push(hit.verdict);
    chain.push(`类比 ${hit.id}`);
    const law = LAW_MAP.get('L-sim');
    chain.push(`法则 L-sim（${law.group}）：${law.form}`);
    return { ans: lines.join(''), chain };
  }
  /* 没有现成类比：不是回一句「没记录」，而是当场把对应表建起来。
     表里每条都是一个具体问题（「B 上哪一部分阻止倒流」），
     不是「请分析它们像不像」——后者答不上来，前者答得上。 */
  if (aPart) {
    /* B 恰好也是模型里的部件时，两边义原集合可以直接对撞，
       重合度和「只在一边出现」的清单都是可算的。 */
    const bPart = PARTS.find(x => x.name === b || x.id === b);
    if (bPart && bPart.id !== aPart.id) {
      const sc = isoScore(aPart.id, bPart.id);
      chain.push('两边都在模型里，直接比义原集合');
      chain.push(`法则 L-sim（逻辑）：${LAW_MAP.get('L-sim').form}`);
      const out = [
        `${aPart.name} 与 ${bPart.name} 的义原重合度 ${(sc.score * 100).toFixed(0)}%`
          + `（重合 ${sc.both.length} 条 / 合计 ${sc.both.length + sc.onlyA.length + sc.onlyB.length} 条）。`,
        sc.both.length ? `两边都依赖：${sc.both.join('、')}。这几条上可以互相套。` : '',
        sc.onlyA.length ? `${aPart.name} 独有：${sc.onlyA.join('、')}。这几条不能迁到 ${bPart.name} 上。` : '',
        sc.onlyB.length ? `${bPart.name} 独有：${sc.onlyB.join('、')}。` : '',
        '重合度高不等于结构对应——义原重合只说明「依赖的功能要求有多少相同」，'
          + '谁承担这些要求、怎么连起来，还得看部件对应表。',
      ].filter(Boolean);
      return { ans: out.join(''), chain };
    }

    const g = guessIsomorphism(aPart.id, b || '它');
    if (!g) return null;
    chain.push('模型里没有现成类比，按义原现场建对应表');
    chain.push(`法则 L-sim（逻辑）：${LAW_MAP.get('L-sim').form}`);
    return {
      ans: renderGuess(g),
      chain,
      /* 不留 gap——不是缺数据，是这张表本来就该由提问的人来填。
         填的过程就是「同构猜测」本身。 */
      guess: g,
    };
  }
  return null;
}

/* ══════════════════════════════════════════════════════════════════
   六、总入口
   ══════════════════════════════════════════════════════════════════ */

/**
 * 「X 为什么不能做 Y」——答案来自法则的限制，不来自缺部件。
 *
 * 「骨骼肌为什么不能把骨复位」原来被 explainWhy 接走，
 * 答成「骨骼肌必须有骨，理由是骨承担的那一段…」——主宾颠倒，
 * 而且引的是 L-role 讲的消化道分工，跟复位毫无关系。
 *
 * 正确的答案就在 L-contract 里：「缩短产生拉力，伸长只能靠外力」——
 * 这条法则本身就排除了「推」。所以这类问题的入口是 limits。
 *
 * 顺序按 needs 排：被依赖的先说。L-antagonist needs L-contract，
 * 所以先说「只能拉不能推」，再说「所以复位要靠另一块」——
 * 反过来说就成了「因为它有拮抗肌所以它不能复位」，因果倒了。
 */
function explainCannot(subj, q) {
  if (!subj) return null;
  const own = sememeSetOf(subj.id);
  const laws = own.map(id => LAW_MAP.get(id)).filter(l => l && l.limits && l.limits.length);
  if (!laws.length) return null;

  /* 被依赖的排前面 */
  const sorted = [...laws].sort((a, b) => {
    const an = (a.needs || []).length, bn = (b.needs || []).length;
    return an - bn;
  });

  const chain = [`问的是：${subj.name} 为什么不能做某事`,
    `模型：${subj.name} 挂的法则里有 ${sorted.length} 条写了限制：${sorted.map(l => l.id).join('、')}`];
  const lines = [`${subj.name} 做不到这件事，原因不在它缺了什么零件，在它遵守的法则本身就不许：`];
  for (const law of sorted) {
    for (const lim of law.limits) lines.push(`· ${law.id}（${law.group}）：${lim}。`);
    chain.push(`限制：${law.id} → ${law.limits.join(' / ')}`);
  }
  return { ans: lines.join(''), chain };
}

/**
 * 「X 需要哪些系统配合」——遍历指向 X 的系统级边。
 *
 * 教材（八上p.48）：「运动并不是仅靠运动系统来完成的，还需要其他系统
 * 如神经系统的调节。运动所需的能量，有赖于消化系统、呼吸系统、
 * 循环系统等系统的配合。」这句话原来只写在 L-contract 的 why 里，
 * LINKS 里一条边都没有，所以问出来是 none。
 * 写在 why 里的是「能说出来」，能在图上遍历的才是「认识」。
 */
function explainDepends(subj, q) {
  if (!subj) return null;
  const deps = LINKS.filter(l => l.to === subj.id);
  if (!deps.length) return null;

  const chain = [`问的是：${subj.name} 依赖哪些系统`,
    `模型：LINKS 里指向 ${subj.id} 的边 ${deps.length} 条`];
  const lines = [`${subj.name} 不是单独干活的，模型里记了 ${deps.length} 个系统给它供东西：`];
  for (const e of deps) {
    const from = PART_MAP.get(e.from);
    if (!from) continue;
    lines.push(`· ${from.name}（${e.kind}）：${e.note || ''}。`);
    chain.push(`边：${e.from} --${e.kind}--> ${e.to}`);
  }
  return { ans: lines.join(''), chain };
}

/**
 * 「A、B、C 怎样配合完成 X」——沿 LINKS 把过程走一遍。
 *
 * 这个分支原来没有。后果是教材上明写的机制链答不出来：
 * 「骨、关节和肌肉怎样配合产生运动」答成「骨的作用是支撑身体」，
 * 问的是三者怎么串起来，答的是其中一个的用途。
 *
 * 链不是编的，是 LINKS 里现成的边：
 *   骨骼肌 --牵拉(via 肌腱)--> 骨 --绕关节转动--> 关节
 * 走一遍就是教材 p.47 那句话的顺序。每一步再挂上该部件的义原，
 * 解释「为什么必须走这一步」，而不是只报个顺序。
 */
function explainProcess(hits, s) {
  const parts = hits.map(h => h.part).filter(Boolean);
  if (parts.length < 2) return null;

  /* 去掉容器。问题里提到「运动系统」时它只是个语境，
     真正的过程发生在它的下级之间。留着它会变成
     「骨 → 运动系统」这种没有意义的边。 */
  const leafs = parts.filter(p =>
    !parts.some(o => o.id !== p.id && ancestorsOf(o.id).some(a => a.id === p.id))
  );
  if (leafs.length < 2) return null;

  const ids = new Set(leafs.map(p => p.id));
  const edges = LINKS.filter(l => ids.has(l.from) && ids.has(l.to) && l.from !== l.to);
  if (!edges.length) return null;

  /* 拓扑排序：入度为 0 的先走。同一层按问题里出现的先后，保持教材语序。 */
  const indeg = new Map(leafs.map(p => [p.id, 0]));
  for (const e of edges) indeg.set(e.to, (indeg.get(e.to) || 0) + 1);
  const order = [];
  const left = [...leafs];
  while (left.length) {
    const idx = left.findIndex(p => (indeg.get(p.id) || 0) === 0);
    const p = idx >= 0 ? left.splice(idx, 1)[0] : left.shift();
    order.push(p);
    for (const e of edges) if (e.from === p.id) indeg.set(e.to, (indeg.get(e.to) || 0) - 1);
  }

  const chain = [`问的是过程：${order.map(p => p.name).join(' → ')}`];
  const steps = [];
  for (let i = 0; i < order.length - 1; i++) {
    const a = order[i], b = order[i + 1];
    const e = edges.find(x => x.from === a.id && x.to === b.id);
    if (!e) continue;
    const via = e.via ? PART_MAP.get(e.via) : null;
    steps.push(`${a.name}${via ? '（经' + via.name + '）' : ''} ${e.kind} ${b.name}`);
    chain.push(`边：${a.id} --${e.kind}--> ${b.id}${via ? ' via ' + via.id : ''}`);
  }
  if (!steps.length) return null;

  const NUM = ['①', '②', '③', '④', '⑤', '⑥'];
  const lines = [];
  lines.push(`这个过程按 ${order.map(p => p.name).join(' → ')} 的顺序走，一共 ${steps.length} 步：`);
  steps.forEach((t, i) => lines.push(`${NUM[i] || (i + 1) + '.'} ${t}。`));

  /* 每一步背后的道理，只取这条边自己标了的义原。
     原来是「把参与部件挂的义原全倒出来」，结果是骨骼肌的
     L-count（600 多块）和 L-role（分工）也贴到「牵拉」这一步上——
     那是讲数量和分工的，跟这一步的拉力一点关系没有。
     道理必须由边指定，不能由部件全权代表。 */
  for (let i = 0; i < order.length - 1; i++) {
    const a = order[i], b = order[i + 1];
    const e = edges.find(x => x.from === a.id && x.to === b.id);
    if (!e || !e.sememe) continue;
    for (const sid of e.sememe) {
      const law = LAW_MAP.get(sid);
      if (!law) continue;
      lines.push(`· ${a.name} 到 ${b.name} 这一步，管它的是 ${sid}（${law.group}）：${law.form}。`);
      chain.push(`义原：${a.id} --${e.kind}--> ${b.id} 由 ${sid} 管`);
    }
  }

  return { ans: lines.join(''), chain };
}

/**
 * 「A 为什么必须有 X」——用 X 的义原回答，不查现成答案。
 *
 * 这个分支原来没有，结果是「心脏为什么必须有瓣膜」被当成普通属性查询，
 * 答成「心脏的作用是血液循环的动力器官」——说了个事实，没答为什么。
 *
 * 正确的答法是从义原组合出来的：
 *   瓣膜挂 L-valve（单向阀把往复的压力差变成单向流动），
 *   L-valve 的前提是 L-drive（压差驱动流动），
 *   心脏挂了 L-drive，所以前提在场——
 *   于是能说出：心脏给的是间歇的、往复的压差，不是稳定水流，
 *   不整流就每次舒张都倒流。
 *
 * 这段话没有一个字是预先写好的，全是从「瓣膜挂哪条义原」和
 * 「那条义原需要什么前提」推出来的。
 */
/**
 * 把「瓣膜」「腺体」这类类别名解析成一个可解释的对象。
 *
 * 为什么要单独做：「心脏为什么必须有瓣膜」里的「瓣膜」不是任何一个部件名
 * ——模型里只有房室瓣和动脉瓣，没有叫「瓣膜」的部件。
 * 但静脉有个属性就叫「瓣膜」（值写的是「四肢静脉内表面有静脉瓣」），
 * 于是定位表把「瓣膜」认成了静脉，答成「心脏必须有静脉」，整个跑偏。
 *
 * 类别名该按类别解析：瓣膜是两个部件共同的 kind，
 * 它们的义原并起来，就是这个类别承担的功能。
 */
function resolveKindTarget(s, subj) {
  const kinds = new Map();
  for (const p of PARTS) {
    const k = p.kind;
    if (!k || k.length < 2) continue;
    if (!s.includes(k)) continue;
    if (!kinds.has(k)) kinds.set(k, []);
    kinds.get(k).push(p);
  }
  /* 长的类别名优先：「血细胞」比「细胞」具体 */
  const cands = [...kinds.entries()].sort((a, b) => b[0].length - a[0].length);
  for (const [k, members] of cands) {
    /* 类别成员必须和主体沾边：是它的下级，或者跟它同属一个系统。
       否则「心脏为什么必须有细胞」这种问题会把全身细胞都拉进来。 */
    const related = members.filter(m =>
      m.id === subj.id
      || ancestorsOf(m.id).some(a => a.id === subj.id)
      || ancestorsOf(subj.id).some(a => a.id === m.id)
    );
    /* 原来这里还有个豁免：类别只有一个成员时也放行。
       后果是「红细胞为什么数量多」被当成问「细胞」——
       kind「细胞」只有一个成员（神经元），跟红细胞毫无关系，
       于是答成「红细胞必须有细胞」。类别名要算数，成员就得真沾边。 */
    if (!related.length) continue;
    const sems = new Set();
    for (const m of related) for (const x of m.sememes || []) sems.add(x);
    if (!sems.size) continue;
    return {
      name: k,
      kind: k,
      sememes: [...sems],
      members: related.map(m => m.name),
      synthetic: true,
    };
  }
  return null;
}

/**
 * 「A 为什么这么薄 / 这么长 / 这么多皱褶」——问的是属性值的原因。
 *
 * 这和「A 为什么需要 B」是两回事：那个问的是某个部件的存在理由，
 * 这个问的是某个尺寸为什么取这个值。肺泡薄不是为了「有个薄的东西」，
 * 是因为扩散时间与距离成正比——厚一倍，气体换完要等四倍时间。
 *
 * 所以答法是：先把形容词对到它描述的那条法则，
 * 再看这个部件有没有挂那条法则。挂了，答案就是那条法则的 why；
 * 没挂，就说明模型说不清这个值，只能老实报缺，不能硬编。
 */
const VALUE_TO_LAW = {
  薄: ['L-dist'], 细: ['L-dist'], 短: ['L-dist'],
  厚: ['L-thick'],
  /* 「既牢固又灵活」是教材讨论题里的话（八上p.46 关节对骨的运动有什么意义）。
     这两个词要能拆开答：牢固来自关节面凸凹嵌合 + 关节囊包绕（L-pivot 管），
     灵活来自关节软骨和滑液减摩（L-friction 管）。
     合成一句话答不出来，因为它是两件事拼的——这正是「组合」该做的活。 */
  牢固: ['L-pivot'],
  灵活: ['L-friction'],
  /* 「长」不是一条法则能管的事。管道长，阻力大（L-tube）；
     肠道长，停留久、吸收面积大（L-flow / L-area）。
     所以给一组候选，取这个部件真挂了的那个——
     给单条会在肠道上答成「阻力与长度成正比」，那跟吸收没关系。 */
  长: ['L-tube', 'L-flow', 'L-area'],
};

/* 「多」「大」这种泛词不能单独用：红细胞也可以「多」，
   但红细胞多不是因为表面积。要它搭配形态词才算在问面积。 */
const AREA_WORDS = ['皱褶', '绒毛', '突起', '分支', '表面积', '面积', '微绒毛', '折叠'];

function pickValueWord(q) {
  /* 「既牢固又灵活」这种要拆成两个词分别答。
     原来只返回第一个命中的词，于是只能答一半，
     或者把两个词当成一个去查法则，查不到就报缺。 */
  const hits = Object.keys(VALUE_TO_LAW).filter(w => q.includes(w));
  if (hits.length) return hits;
  if (q.includes('多') || q.includes('大')) {
    const shape = AREA_WORDS.find(w => q.includes(w));
    if (shape) return [shape];
  }
  return null;
}

export function explainWhyValue(part, q) {
  const words = pickValueWord(q);
  if (!words || !words.length) return null;
  const own = sememeSetOf(part.id);
  const chain = [`问的是：${part.name} 的「${words.join('」「')}」为什么是这个值`];

  const parts = [];
  const missing = [];
  for (const word of words) {
    const cands = AREA_WORDS.includes(word) ? ['L-area'] : (VALUE_TO_LAW[word] || []);
    const sid = cands.find(c => own.includes(c));
    chain.push(`「${word}」候选 ${cands.join(' / ')}`);
    if (!sid) {
      chain.push(`${part.name} 没挂 ${word} 的候选——这一半说不出来，报缺不硬编`);
      missing.push(word);
      continue;
    }
    const law = LAW_MAP.get(sid);
    chain.push(`${part.name} 挂了 ${sid}（${law.group}）：${law.form}`);
    parts.push(`${part.name} 的「${word}」：${law.form}。${law.why}`);
  }

  /* 一个都说不出，才整体报缺。只要有一半说得出就先答那一半——
     半截答案比空白有用，而且缺口要在 chain 里写明是哪个词。 */
  if (!parts.length) {
    return { ans: null, chain, gap: `${part.name} 缺 ${missing.join('/')} 的法则，说不出原因` };
  }
  /* 单值时不要加「这两件事同时成立」——只有一件事，那句话就成了废话。
     单值保留原来的收尾（尺寸是被功能反过来压出来的），
     多值才说「两件事同时成立」，因为那才是真的在回答「既…又…」。 */
  if (parts.length === 1) {
    return {
      ans: parts[0] + `所以这个尺寸是被功能反过来压出来的——功能要求变一点，它就跟着变，`
        + `不是先定下尺寸再去找用途。`,
      chain,
    };
  }
  return {
    ans: parts.join('　')
      + `这两件事同时成立不是巧合：它们是同一套零件分工做出来的——`
      + `一部分零件负责把位置定死，另一部分负责把阻力降到最低。`,
    chain,
  };
}

export function explainWhy(subj, target) {
  if (!subj || !target) return null;
  /* 主体和解释对象不能是同一个。「神经为什么是一束」里只有「神经」一个词，
     定位表却可能因为别的原因再吐一个同名命中，
     于是答成「神经必须有神经」——同义反复，比不答更糟。 */
  if (target.id && target.id === subj.id) return null;
  if (target.name && target.name === subj.name) return null;
  const sems = target.sememes || [];
  if (!sems.length) return null;
  const isKind = !!target.synthetic;

  const lines = [];
  const chain = [`问的是：${subj.name} 为什么必须有 ${target.name}`];
  chain.push(isKind
    ? `模型：${target.name} 是类别名，成员 ${target.members.join('、')}，合起来挂的义原 ${sems.join('、')}`
    : `模型：${target.name} 挂的义原 ${sems.join('、')}`);

  /* 前提在不在场，是这个回答能不能成立的关键。
     不在场就只能说「这个部件需要它」，说不出「为什么需要」。 */
  const subjSems = new Set(sememeSetOf(subj.id));
  const laws = [];
  for (const sid of sems) {
    const law = LAW_MAP.get(sid);
    if (!law) continue;
    laws.push(law);
    const needs = law.needs || [];
    const present = needs.filter(n => subjSems.has(n));
    const absent = needs.filter(n => !subjSems.has(n));
    chain.push(`法则 ${sid}（${law.group}）：${law.form}`
      + (needs.length
        ? `　前提 ${needs.join('、')}：${present.length ? '在场（' + present.join('、') + '）' : '不在场'}`
        : '　无前置'));
    if (absent.length) {
      chain.push(`注意：${absent.join('、')} 不在 ${subj.name} 的义原里——`
        + '这条法则在它身上说不通，答案只能停在「需要」，说不清「为什么」');
    }
  }
  if (!laws.length) return null;

  lines.push(`${subj.name} 必须有 ${target.name}，理由是 ${target.name} 承担的那件事：`);
  for (const law of laws) {
    lines.push(`· ${law.form}。`);
    lines.push(`  ${law.why}`);
  }

  /* 把「前提在场」这一步显式说出来——这才是「组合」，
     光念法则只是把法则抄一遍。 */
  const drv = laws.flatMap(l => l.needs || []).filter(n => subjSems.has(n));
  if (drv.length) {
    lines.push(`${subj.name} 这边，前提是在场的（${drv.map(n => LAW_MAP.get(n)?.form || n).join('；')}），`
      + `所以 ${target.name} 不是可有可无的配件，是这个前提逼出来的必需件。`);
  }

  return { ans: lines.join(''), chain };
}

/** 一个部件（含下级一层）的义原集合，供 explainWhy 判断前提在不在场 */
function sememeSetOf(partId) {
  const root = PART_MAP.get(partId);
  if (!root) return [];
  const set = new Set(root.sememes || []);
  for (const k of childrenOf(partId, true)) for (const s of k.sememes || []) set.add(s);
  return [...set];
}

export function understand(q) {
  const s = String(q || '').trim();
  if (!s) return { ans: null, chain: ['空问题'], type: 'none' };

  /* ⓪ 类比先行。原来是「先算后比」，结果「肺像气球」被 q:vital-capacity
     那条链抢走了——那条链确实能算肺活量，但人家问的是「像不像」，
     算出来的毫升数答不了这个问题。所以判断顺序改成：先看有没有类比，
     有就建对应表；类比这条路走不通（没定位到 A）再回去算。
     「像这样」「像这种」不是类比，排除掉。 */
  /* 「像」这个字有个坑：光学里的「物像」「成像」「实像」「虚像」「图像」「影像」
     都含「像」，但它们不是类比，是名词。不排除的话，
     「物像落在视网膜前方」会被当成「视网膜像落在视网膜前方」，然后瞎截一段词去建表。
     用后顾排除这些前缀；「像」出现在句首时后顾不生效，正好放行。 */
  const mAna = s.match(/(?<![物成图影实虚镜像])像(?!这样|这种|上述|下面)|相当于|好比|类似|如同/);
  if (mAna) {
    const hits0 = locate(s);
    const subj0 = subjectOf(hits0);
    const chain0 = [`定位：${hits0.map(h => h.name + '@' + h.start).join(' , ') || '(模型里没有这些词)'}`];
    /* B 不必是人体模型里的部件——「水泵」「气球」本来就不在人体里。 */
    const mSim = s.match(/(?:像|相当于|好比|类似|如同)\s*(?:一台|一个|一条|一只|一|一扇|一堵)?\s*([\u4e00-\u9fa5A-Za-z]{1,8})/);
    /* 截出来的词若是动词开头（「是怎么成像的」「落在视网膜」），
       说明这个「像」根本不是类比，截到的是后半句的谓语。 */
    const bRaw = mSim ? mSim[1] : '';
    const bText = /^[是在落成会能可有没不的]/.test(bRaw) ? '' : bRaw;
    if (subj0) {
      const r = explainAnalogy(subj0, bText);
      if (r) return { ...r, type: 'analogy' };
    }
    /* A 都没定位到，就别硬建表；先记下这句，落回可算链或后续分支 */
    chain0.push('类比：问题里没有能在模型里定位到的部件，无法建对应表');
    const qr0 = understandQuant(s);
    if (qr0) return qr0;
    return { ans: null, chain: chain0, type: 'analogy' };
  }

  /* ① 先看是不是可算链能回答的——能算就别用文字描述糊过去 */
  const qr = understandQuant(s);
  if (qr) return qr;

  const hits = locate(s);
  const subj = subjectOf(hits);
  const chain = [`定位：${hits.map(h => h.name + '@' + h.start).join(' , ') || '(模型里没有这些词)'}`];

  /* ②.0 「X 需要哪些系统配合」放在「定位不到部件就返回 none」之前。
     因为这类问题的主体可能是「运动」这种状态词，不是部件名——
     模型里没有叫「运动」的部件，但教材 p.48 明写着运动要靠四个系统配合。
     放在后面就会被「模型里没有这个问题提到的部件」直接截掉。
     「运动」不当别名挂进定位表：挂上去会让「运动时心率为什么会加快」
     被运动系统抢走，答成「运动系统的作用是产生运动」——问心率答运动。 */
  if (/哪些系统|什么系统|哪几个系统|靠哪些|依赖哪些|需要哪些|哪些器官配合/.test(s)) {
    const depSubj = hits[0]?.part || subj
      || (/运动/.test(s) ? PART_MAP.get('body:运动系统') : null);
    const r = explainDepends(depSubj, s);
    if (r) return { ...r, type: 'depend' };
    chain.push('系统依赖类问题，但模型里没有指向它的系统级边');
  }

  if (!subj) {
    chain.push('缺口：模型里没有这个问题提到的部件');
    return { ans: null, chain, type: 'none' };
  }

  /* ② 比较：A 的 X 比 B 的 X 更 Y / A 和 B 的 X 有什么不同 */
  const others = hits.filter(h => h.part.id !== subj.id).map(h => h.part);
  const key = pickKey(s, subj);

  if (others.length && key) {
    const other = others.find(o => propOf(o.id, key));
    if (other) {
      const r = explainDiff(subj, other, key);
      if (r) return { ...r, type: 'diff' };
    }
  }

  /* ②.6 「为什么不能 X」——问的是法则本身的限制，不是缺了哪个部件。
     这类问题原来被当成「为什么必须有 Y」，答成「骨骼肌必须有骨」——
     主宾、因果全错。问「骨骼肌为什么不能把骨复位」，
     答案不在「有没有骨」，在「收缩这条法则只产生拉力、不产生推力」。
     所以这类问题的入口是法则的 limits 字段，不是 LINKS 也不是属性。 */
  if (/为什么不能|为什么不|为什么无法|为什么没法|为什么不可以|为什么不会/.test(s)) {
    const whySubj = hits[0]?.part || subj;
    const r = explainCannot(whySubj, s);
    if (r) return { ...r, type: 'cannot' };
    chain.push('「为什么不能」类问题，但主体挂的法则没写限制');
  }

  /* ②.5 「为什么必须有 X」——这类问题问的不是属性值，是存在理由。
     必须在属性分支之前拦下来，否则「心脏为什么必须有瓣膜」会被
     当成「心脏的属性是什么」，答成「心脏的作用是血液循环的动力器官」。 */
  if (/为什么|为啥|干嘛要|为什么要/.test(s)) {
    /* 「为什么」类问题的主体不能按 subjectOf 的规则取。
       subjectOf 的逻辑是「后面出现的是前面的下级，就以下级为准」——
       那适用于「左心室的壁有多厚」，因为要答的是左心室。
       但「心脏为什么需要动脉瓣」里，动脉瓣是心脏的下级，
       按下级为准就变成「动脉瓣必须有心脏」，主宾颠倒了。
       问「A 为什么需要 B」，A 是主体，B 是解释对象，A 在前。 */
    const whySubj = hits[0]?.part || subj;
    const kindTarget = resolveKindTarget(s, whySubj);
    if (kindTarget) {
      const r = explainWhy(whySubj, kindTarget);
      if (r) return { ...r, type: 'why' };
    }
    const target = hits.find(h => h.part.id !== whySubj.id)?.part;
    if (target) {
      const r = explainWhy(whySubj, target);
      if (r) return { ...r, type: 'why' };
    }
    /* 没有第二个部件，也没有类别名：那问的是属性值本身。
       「肺泡为什么必须很薄」——薄是尺寸，不是部件。 */
    const rv = explainWhyValue(whySubj, s);
    /* 只有真答出来了才走这条。报缺的时候不能 return——
       「红细胞为什么数量多」里「多」没配形态词，explainWhyValue 报缺，
       但这个问题本身用属性法则答得很好（数量极多 + 数量与总量成正比）。
       拿一个 ans:null 把它截胡，等于把能答的问题变成答不上。 */
    if (rv && rv.ans) return { ...rv, type: 'why' };
    /* 没有第二个部件，就是问「A 为什么是这样」——落回属性或作用 */
    chain.push('为什么类问题，但问题里没有第二个部件可作解释对象');
  }

  /* ②.7 「A、B、C 怎样配合完成 X」——问的是过程链，不是某个部件的属性。
     这类问题原来一律落到 ④ 的 role 分支，答成「骨的作用是支撑身体…」，
     问的是三者怎么串起来，答的是其中一个的用途。
     过程链必须从 LINKS 走：模型里有 骨骼肌--牵拉-->骨、骨--绕关节转动-->关节
     这两条边，走一遍就是教材那句话的顺序。写在 why 里的文字推导
     和能被遍历的图是两回事——这里要的是后者。 */
  if (/怎样配合|如何配合|怎么配合|怎样产生|如何产生|怎么产生|怎样完成|如何完成|怎样形成|怎么形成|的步骤|先后顺序|按什么顺序/.test(s)) {
    const r = explainProcess(hits, s);
    if (r) return { ...r, type: 'process' };
    chain.push('过程类问题，但问题里的部件在 LINKS 里串不成链');
  }

  /* ③ 单部件属性解释 */
  if (key) {
    const r = explainProp(subj, key);
    if (r) return { ...r, type: 'prop' };
  }

  /* ④ 部件本身没有可用属性：退回它的 role / 由什么构成。
     这里必须带 props.功能 这条退路。原来只看 subj.role 字段，
     而全模型只有 5 个部件有这个字段（心脏、肺、肾、肝、小肠之类），
     其余 91 个部件的作用写在 props.功能 里。于是问「关节的作用是什么」
     明明教材上有答案（八上p.46：使骨与骨之间的连接既牢固又灵活），
     却返回 none——不是模型没记，是这条路没通到那个字段。
     role 优先于 props.功能：role 是教材原句的浓缩，还带着「由什么构成」。 */
  /* 问「由什么构成」时不能答「它的作用是…」。
     原来的模板把两件事粘在一句里：「X的作用是Y。它由Z构成。」
     问作用时后半句是补充，问构成时前半句就是答非所问——
     「心脏的结构是什么」答成「心脏的作用是血液循环的动力器官」，
     问的是零件，答的是用途。所以按问法分开。 */
  const askCompose = /构成|组成|由什么|有哪些部分|分几部分|结构|哪些部分/.test(s);
  if (askCompose) {
    const kids = childrenOf(subj.id).map(x => x.name);
    if (kids.length) {
      return {
        ans: `${subj.name}由${kids.join('、')}构成。`,
        chain: [...chain, `模型：${subj.id} 的 madeOf/children`],
        type: 'compose',
      };
    }
  }

  const roleText = subj.role || (subj.props && subj.props['功能'] && subj.props['功能'].v);
  if (roleText) {
    const kids = childrenOf(subj.id).map(x => x.name);
    return {
      ans: kids.length
        ? `${subj.name}的作用是${roleText}。它由${kids.join('、')}构成。`
        : `${subj.name}的作用是${roleText}。`,
      chain: [...chain, `模型：${subj.role ? subj.id + '.role' : subj.id + '.props.功能'}`],
      type: 'role',
    };
  }

  chain.push(`缺口：${subj.name} 在模型里没有可解释的属性`);
  return { ans: null, chain, type: 'none' };
}

export { PART_MAP, PARTS, LINKS };

/* ══════════════════════════════════════════════════════════════════
   可算链入口：答案不是查出来的，是算出来的
   ══════════════════════════════════════════════════════════════════ */

/**
 * 先在模型里定位部件，再看这个问题是不是某条可算链能回答的。
 *
 * 这里也会用到关键词（triggers），但性质不同：
 *   关键词只用来判断「问的是不是这条链能算的事」，不用来选答案。
 *   选定之后，答案由 registry.mjs 挂的 model 现算，教材里没有这段文字。
 *
 * 判据：部件对上了 + 触发词至少一个，才算命中。
 * 只有部件没触发词（问的是别的属性），或者只有触发词没部件（说的是别的系统），都不跑。
 */
export function understandQuant(q) {
  const s = String(q || '').trim();
  if (!s) return null;

  const hits = locate(s);
  const partIds = new Set(hits.map(h => h.part?.id).filter(Boolean));

  let best = null, bestScore = 0;
  for (const c of QUANT_CHAINS) {
    const partHit = (c.partIds || []).filter(id => partIds.has(id)).length;
    const trigHit = (c.triggers || []).filter(t => s.includes(t)).length;
    /* 强触发词权重更高：问「葡萄糖」和问「多少升」是两件事，
       都算「沾边」就会互相抢答，答非所问。 */
    const strongHit = (c.strongTriggers || []).filter(t => s.includes(t)).length;

    /* 两条路进来：
       ① 部件对上了 —— 老路。要求部件和触发词都命中，
          因为「心脏」这两个字能出现在无数个问题里，光有部件不够。
       ② 部件一个都没对上，但触发词自己站得住 ——
          有些问法天生不带解剖名词：「测定反应速度的尺子刻度怎么换算」
          里没有一处是器官名，但它问的确实是反射弧那条链。
          这里要求「至少一个强触发词」+「去重后至少两个触发词」，
          是为了防抢答：单个「反射」满篇都是，撑不起一条链。 */
    if (partHit) {
      if (!trigHit) continue;
    } else {
      const words = new Set();
      for (const t of [...(c.triggers || []), ...(c.strongTriggers || [])]) {
        if (s.includes(t)) words.add(t);
      }
      if (strongHit < 1 || words.size < 2) continue;
    }

    const score = partHit * 2 + trigHit + strongHit * 3;
    if (score > bestScore) { bestScore = score; best = c; }
  }
  if (!best) return null;

  const r = runChain(best.id, s);
  const chain = [
    hits.length
      ? `定位到部件：${hits.map(h => h.name).join('、')}`
      : '定位：这个问题没提任何解剖部件，是靠触发词进来的',
    `命中可算链 ${best.id}（部件对上 ${best.partIds.filter(id => partIds.has(id)).length} 个，触发词对上 ${best.triggers.filter(t => s.includes(t)).length} 个）`,
    ...r.steps.map(x => `算：${x}`),
  ];
  if (r.verified === true) chain.push(`验：通过（${r.verifyExpected || r.verifyNote}）`);
  else if (r.verified === false) chain.push(`验：不过 —— ${r.verifyNote}`);
  else chain.push(`验：${r.verifyNote}`);
  if (r.gap) chain.push(`缺：${r.gap}`);

  return {
    ans: r.answer,
    chain,
    type: 'quant',
    chainId: best.id,
    computed: r.results,
    verified: r.verified,
  };
}
