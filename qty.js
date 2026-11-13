// 量词状态路由。
//
// 因果方向：状态变化导致量词变化。量词是果，不是因。
//   输入侧  句子里出现「三片黄瓜」→ 反推黄瓜此刻处于 split / planar
//   输出侧  已知黄瓜切成了片 → 只能说「片」，说「根」就是说错了状态
//
// 概念层管这类东西共同是什么形态（黄瓜典型 linear），
// 个体层管这一个此刻是什么状态（切了就是 planar）。
// 两层不一致，就是状态变了 —— 这正是量词在做的事。

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const DOT = 'dot|点';
const LIN = 'linear|线';
const PLA = 'planar|面';
const CUB = 'cubic|体';
const FLA = 'flat|扁';
const LAY = 'layered|叠';

// 流体：没有固有形状，形态跟着容器走。
// 这不是第六种形状，是「形状由外部决定」这个性质 ——
// 水倒进杯子是杯子的形，洒在地上是面，从管里流是线，滴下来是点。
// 所以流体不能标单一维度，也不能说「没有维度」。
//
// 物理上流体含液体和气体，这里都收。但两边的量词路子不同：
// 液体一整份叫「滴」，气体叫「股」。
const FLUID = 'fluid|流体';

// 塑性体：半流体。泥、酱、面团、胶水这类。
// 和流体的差别在屈服应力 —— 不受力就保持形状，受力才变形。
// 所以能摊、能坨、能切块，就是不能滴：滴靠表面张力把液体收成球，塑性体收不成。
const PLASTIC = 'plastic|塑性';

const DIM_ZH = {
  [DOT]: '点', [LIN]: '线', [PLA]: '面', [CUB]: '体', [FLA]: '扁', [LAY]: '叠',
  [FLUID]: '流体', [PLASTIC]: '塑性',
};

// 量词是给塑性体用的。坨、团、摊、滩、块、抹、撮、堆。
const PLASTIC_CLF = new Set(['坨', '团', '摊', '滩', '块', '抹', '撮', '堆', '把']);

// 摊/滩/抹 要的是「摊得开」—— 压上去就铺平，不再回弹。
// 面团、牙膏有屈服应力，压成片会弹回来，只能坨、块、截。
// 这个差别义原里没有（屈服应力不是义原），只能手工标在 sememe_fix 里。
const SPREAD_CLF = new Set(['摊', '滩', '抹']);

// 包装类量词。半流体装进去还是它自己，形状由包装定。
const CONTAIN_CLF = new Set(['管', '瓶', '盒', '罐', '桶', '袋', '包', '筒', '杯', '碗', '缸', '箱', '筐', '勺', '瓢', '盆']);

// 量词是给流体用的。流体什么形状都能被容器定住，
// 但不是所有形状量词都认它 —— 「一滴水」成话，「一根水」不成话，
// 根量的是有固定形状的细长个体。这份名单就是这条界线。
const FLUID_CLF = new Set(['滴', '股', '丝', '缕', '片', '摊', '滩', '汪', '泓', '注']);

// 液体和气体分开认。HowNet 里液体的义原三种，气体两种。
const LIQ_SEM = new Set(['liquid|液', 'StateLiquid|液态', 'BodyFluid|体液']);
const GAS_SEM = new Set(['gas|气', 'StateGas|气态']);

const STATE_ZH = {
  whole: '整体', split: '分割', deform: '变形', aggregate: '聚合',
  contain: '盛装', wrap: '包裹',
};

/**
 * 动词义原 → 它能造成什么状态转移。
 * 动词说「怎么变的」，量词说「变成什么样」，两边对上才成立。
 */
const VERB_OP = {
  split: ['cut|切削', 'separate|分离', 'split|分割', 'Sever|断'],
  deform: ['AlterForm|变形状', 'AlterProperty|变性质'],
  aggregate: ['assemble|聚集', 'gather|聚'],
  contain: ['put|放置', 'hold|容纳'],
  wrap: ['wrap|包扎'],
};

const VERB_SET = (() => {
  const m = new Map();
  for (const [op, list] of Object.entries(VERB_OP)) {
    for (const s of list) m.set(s, op);
  }
  return m;
})();

/** 专一量词：只量一类东西，未命中说明需要语境，不是判死。 */
const STRICT_CLF = new Set([
  '辆', '匹', '艘', '顶', '座', '封', '副', '剂', '味', '轮', '尊', '幢',
  '帖', '服', '弯', '爿', '方', '令', '刀', '贯', '吊', '墩', '阙',
  '羽', '尾', '头', '峰', '瓣', '朵', '枚', '堂', '起',
]);

const NUM = /^[一二三四五六七八九十百千万两半几多0-9]+$/;

/**
 * 超泛类：几乎所有东西都在这下面，拿它当「义原对上」没有区分力。
 * 丝的 class 是 thing|万物，什么都中；用这个挑量词，等于没挑。
 */
const GENERIC_SEM = new Set([
  'thing|万物', 'entity|实体', 'physical|物质',
  'Attribute|属性', 'AttributeValue|属性值', 'Appearance|外观',
]);

/** 去掉超泛类之后还剩什么 —— 剩下的才算真约束 */
const realClass = (cls) => (cls || []).filter(k => !GENERIC_SEM.has(k));

/**
 * 度量衡量词：量的是物理量，不是个体形态。
 * 「两斤苹果」成立，可苹果没有 Weight|重量 义原 —— class 匹配永远失败。
 * 任何实体都称得出斤两、量得出长短，所以这一类命中就放行，不看名词义原。
 * money|货币 单列：钱本身也是实体，量钱不需要它有货币义原之外的属性。
 */
const MEASURE_SEM = new Set([
  'Weight|重量', 'Length|长度', 'Volume|容积', 'Bulk|体积', 'money|货币',
]);

export function createQty({ sl, sememes = {} } = {}) {
  // ============ 数据 ============

  let spec = {};
  try {
    spec = JSON.parse(fs.readFileSync(path.join(__dirname, 'core/clf_sememes.json'), 'utf8')).entries || {};
  } catch (e) {}

  let colloc = {};
  try {
    colloc = JSON.parse(fs.readFileSync(path.join(__dirname, 'lexicon/clf_colloc.json'), 'utf8')).entries || {};
  } catch (e) {}

  let dimExt = {};
  try {
    dimExt = JSON.parse(fs.readFileSync(path.join(__dirname, 'lexicon/dim_ext.json'), 'utf8')).entries || {};
  } catch (e) {}

  // 语境维度：少数词的形状不是常量，是语境的函数。
  // 「一棵菜」是植株，「一盘菜」是菜肴 —— 静态表选哪个都错。
  let dimCtx = {};
  try {
    dimCtx = JSON.parse(fs.readFileSync(path.join(__dirname, 'lexicon/dim_ctx.json'), 'utf8')).entries || {};
  } catch (e) {}

  // 名词义原人工补丁：HowNet 按最典型义项收，会漏次典型的类。
  // 「布」只有 material|材料，没有 cloth|布，于是「一匹布」判不出来。
  let semFix = {};
  try {
    semFix = JSON.parse(fs.readFileSync(path.join(__dirname, 'lexicon/sememe_fix.json'), 'utf8')).entries || {};
  } catch (e) {}

  // core/senses.json 是唯一带完整 pos 和 def 的那份
  let SE = {}, ZI = {};
  try {
    const sd = JSON.parse(fs.readFileSync(path.join(__dirname, 'core/senses.json'), 'utf8'));
    SE = sd.entries || {};
    ZI = sd.zh_index || {};
  } catch (e) {}

  // ============ 量词全集 ============

  /**
   * 手工表定 dim/state，HowNet 里 pos=classifier 的单字补齐其余。
   * 自动收的那批默认 whole，维度继承概念层。
   */
  const CLF = {};
  for (const [w, c] of Object.entries(spec)) CLF[w] = c;
  // HowNet 标了名量但不该当量词的：符号、繁体异体、生僻古单位。
  // build/clf_sememes.py 落盘时已经剔过一遍，这里同步一份 —— 表没重新生成时也能兜住。
  const AUTO_SKIP = new Set(['Ω', '℃', '℉', '塊', '圓', '噴', '呎', '哩', '坪', '埃',
    '庾', '畹', '疋', '缗', '铢', '锊', '锱', '锾', '镒', '阕', '榀', '犋', '畈',
    '茌', '荮', '蔸', '罗']);

  for (const [w, ids] of Object.entries(ZI)) {
    if (w.length !== 1 || /^[0-9]+$/.test(w) || CLF[w] || AUTO_SKIP.has(w)) continue;
    const list = Array.isArray(ids) ? ids : [ids];
    if (list.some(id => SE[id] && SE[id].pos === 'classifier')) {
      CLF[w] = { dim: null, state: 'whole', class: [], auto: true };
    }
  }

  /**
   * 反向索引：(dim, state) → 候选量词。
   * 多义量词每个义项都要进索引 —— 「块」既在 cubic/whole（石头），
   * 也在 cubic/split（蛋糕），只放第一义会让 cubic/split 这一格空掉。
   */
  const BY_STATE = new Map();
  for (const [w, c] of Object.entries(CLF)) {
    if (c.auto) continue;
    const list = c.senses ?? [c];
    for (const x of list) {
      const k = `${x.dim ?? '-'}|${x.state}`;
      if (!BY_STATE.has(k)) BY_STATE.set(k, []);
      if (!BY_STATE.get(k).includes(w)) BY_STATE.get(k).push(w);
    }
  }

  // ============ 概念层维度 ============

  /**
   * 按语境挑维度。
   * senses 按顺序试，第一个「所有条件都命中」的胜出。
   * 没写条件的条目是无条件候选，只在最后兜底。
   * 都不命中返回 null，交给 default。
   */
  function pickCtxDim(word, cx, ctx = {}) {
    const vs = ctx.verbSem || null;
    const adjs = ctx.adj || null;
    let fallback = null;
    for (const s of cx.senses || []) {
      const w = s.when || {};
      const keys = Object.keys(w);
      if (!keys.length) { if (!fallback) fallback = s.dim; continue; }
      let all = true;
      for (const k of keys) {
        if (k === 'verb') {
          // 句子里没有动词就没法用这条 —— 不能因为「没提」就当命中
          if (!vs || !w.verb.some(v => vs.includes(v))) { all = false; break; }
        } else if (k === 'adj') {
          if (!adjs || !w.adj.some(a => adjs.includes(a))) { all = false; break; }
        }
      }
      if (all) return s.dim;
    }
    return fallback;
  }

  /**
   * 概念层维度。
   *
   * ctx 是可选的语境：{ verbSem: [...], adj: [...], sense: '...' }。
   * 不传就是纯词查表 —— 老调用方不用改。
   *
   * 优先级：人工补丁 > 流体/塑性 > 语境 > 静态表 > 气体兜底。
   * 语境排在静态表前面，因为它说的正是「这一次指的是哪个东西」。
   */
  function conceptDim(word, ctx = {}) {
    // 人工补的维度优先：规则从词尾推，会把扁块状物一律推成「面」，
    // 于是「一块橡皮」「一块抹布」就判非常规了。
    const fx = semFix[word];
    if (fx && fx.dim) return fx.dim.slice();
    const kind = fluidKind(word);
    // 液体没有固有形状，从词形推出来的维度靠不住，直接归流体
    if (kind === 'liquid') return [FLUID];
    if (kind === 'plastic') return [PLASTIC];
    const cx = dimCtx[word];
    if (cx) {
      const hit = pickCtxDim(word, cx, ctx);
      if (hit) return [hit];
      if (cx.default && cx.default.length) return cx.default.slice();
    }
    const e = dimExt[word];
    if (e) return Array.isArray(e.dim) ? e.dim : [e.dim];
    // 气体有形状的（烟是线、云是团）上面已经拿到了，没形状的（空气）才归流体
    if (kind === 'gas') return [FLUID];
    return null;
  }

  /**
   * 取 def 第一层角色里的义原。
   * HowNet 的 def 是 {主类:角色={值},角色={值}} —— 只有挂在主类这一层的角色
   * 才说明「这个词是什么」，藏进第二层以后的是成分、来源、用途。
   */
  function topRoles(def) {
    const out = new Set();
    if (!def || def[0] !== '{') return out;
    let d = 0;
    for (let j = 0; j < def.length; j++) {
      const ch = def[j];
      if (ch === '{') { d++; continue; }
      if (ch === '}') { d--; continue; }
      if (d !== 1 || ch !== ':') continue;
      const m = /^:([A-Za-z]+)=\{/.exec(def.slice(j));
      if (!m) continue;
      const mm = /^([\u4e00-\u9fa5A-Za-z]+\|[^\s:{}"',]+)/.exec(def.slice(j + m[0].length));
      if (mm) out.add(mm[1]);
    }
    return out;
  }

  /** 第一层角色里有没有这个义原。 */
  function topRolesHas(word, sem) {
    const senses = (sl && sl.sensesOf) ? (sl.sensesOf(word) || []) : [];
    for (const x of senses) {
      if (x.pos !== 'noun') continue;
      if (topRoles(x.def).has(sem)) return true;
    }
    return false;
  }

  /**
   * 这个词是流体吗？液体返回 'liquid'，气体返回 'gas'，不是返回 null。
   *
   * 判据是义原挂在哪个位置，不是词属于哪一类：
   *   水   主类就是 liquid|液               → 液体
   *   汤   主类是食品，第一层角色是「液态」  → 液体
   *   汽油 主类是材料，第一层角色是「液体」  → 液体
   *   奶   主类是部件，第一层角色是「体液」  → 液体
   *   梨   主类是水果，液体藏在 OfPart 里    → 不是
   *
   * 梨这一条是关键：汁是梨细胞里的水，被细胞壁约束着，不自由流动。
   * 梨整体是固体，有固定形状 —— 说「一个梨」，不说「一滴梨」。
   * 义原挂在第几层，正好对应「这个液体是不是被结构约束住了」。
   */
  // 主类是有形具体物的义项。用来和液体义项数打平 ——
  // 「针」有个义项是「针剂」（药物 + 液态），但针本身是金属细长物，
  // 不能因为多义词里有个液体义就把整个词判成流体。
  const SOLID_ROOT = new Set([
    'tool|用具', 'implement|器具', 'fruit|水果', 'vegetable|蔬菜', 'tree|树',
    'plant|植物', 'FlowerGrass|花草', 'animal|兽', 'beast|走兽', 'livestock|牲畜',
    'person|人', 'human|人', 'building|建筑物', 'furniture|家具', 'clothing|衣物',
    'LandVehicle|车', 'shape|物形', 'metal|金属', 'stone|土石', 'part|部件',
    'fact|事情', 'computer|电脑',
  ]);

  function fluidKind(word) {
    const fx = semFix[word];
    if (fx && fx.plastic) return 'plastic';
    if (fx && fx.fluid) return 'liquid';
    if (fx && fx.dim && fx.dim.includes(FLUID)) return 'liquid';
    if (fx && fx.dim && fx.dim.includes(PLASTIC)) return 'plastic';
    const senses = (sl && sl.sensesOf) ? (sl.sensesOf(word) || []) : [];
    let liq = 0, gas = 0, solid = 0;
    for (const x of senses) {
      if (x.pos !== 'noun') continue;
      let isLiq = LIQ_SEM.has(x.root);
      let isGas = GAS_SEM.has(x.root);
      if (!isLiq && !isGas) {
        for (const k of topRoles(x.def)) {
          if (LIQ_SEM.has(k)) { isLiq = true; break; }
          if (GAS_SEM.has(k)) { isGas = true; break; }
        }
      }
      if (isLiq) liq++;
      else if (isGas) gas++;
      else if (SOLID_ROOT.has(x.root)) solid++;
    }
    // 液体义项要压过实体义项才算 —— 多义词不能靠一个边缘义项翻盘
    if (liq > solid) return 'liquid';
    if (gas > solid) return 'gas';

    // HowNet 没标出来的时候，用相态义原兜底。
    // 这是「水、冰、水蒸气都是 H2O」那条物理事实的下游用法：同一个物质，
    // 取什么相态决定形状归不归自己 —— 冰有固定形状能成块，水没有，只能靠容器。
    // 只在原判断为空时兜底，不覆盖 HowNet 已有的结论。
    const sx = semOf(word);
    const isSolid = sx.has('StateSolid|固态');
    const isLiquid = sx.has('StateLiquid|液态');
    const isGas = sx.has('StateGas|气态');
    if (isLiquid && !isSolid) return 'liquid';
    if (isGas && !isSolid && !isLiquid) return 'gas';
    return null;
  }

  /** 是不是流体。液体、气体、半流体都算 —— 它们的形状都不是自己的。 */
  /**
   * 塑性体摊不摊得开。
   *
   * 泥、酱、面糊：含水率高，压上去就铺平。
   * 面团、牙膏：屈服应力高，压成片会回弹，要变薄得靠擀、刮、挤。
   *
   * 这是流变性质，不是形状，义原体系里没有这个量 —— 只能手工标。
   * 没标过的默认能摊：宁可出「一摊」，出「一坨」更少见。
   */
  function canSpread(word) {
    const fx = semFix[word];
    if (fx && typeof fx.spread === 'boolean') return fx.spread;
    return true;
  }

  function isFluid(word) {
    return fluidKind(word) !== null;
  }

  // ============ 义原 ============

  const SEM_CACHE = new Map();

  /**
   * 一个词的全部义原，含上位闭包。
   * 石头只标了 stone|土石，靠 up 才能落到 inanimate|无生物；
   * 上溯 8 层。4 层不够：「冰」的 StateSolid 排在 H2O→substance→physical→thing→entity
   * 之后，正好被截掉，相态就认不出来。
   */
  function semOf(w) {
    if (SEM_CACHE.has(w)) return SEM_CACHE.get(w);
    const ids = ZI[w];
    let list = ids ? (Array.isArray(ids) ? ids : [ids]).map(id => SE[id]).filter(Boolean) : [];

    // 只留名词义项。多义词的动词义会污染搭配判断 ——
    // 「花」有「花费」义，那一支带 tool|用具，于是「一把花」被判成义原对上了。
    const nouns = list.filter(x => x.pos === 'noun');
    if (nouns.length) list = nouns;

    const base = new Set();
    for (const x of list) {
      if (x.root) base.add(x.root);
      const m = (x.def || '').match(/[\u4e00-\u9fa5A-Za-z]+\|[^\s:{}"']+/g) || [];
      for (const t of m) base.add(t);
    }
    // lexicon_fix 里挂的义原。loader 那边是替换语义（覆盖整个义原集），
    // 这里取并集 —— qty 的判断比 loader 宽，要用到 conceptDim、advise、
    // 搭配自检，丢义原会连带丢别的线索。牲畜那批词就是靠这里进来的：
    // 「牛」挂 bovine|牛属 之后，「一头牛」才跟「一头马」分开。
    const lfx = LEX_FIX[w];
    if (Array.isArray(lfx)) {
      for (const k of lfx) {
        base.add(k);
        if (sl && sl.sememeAncestors) {
          for (const a of (sl.sememeAncestors(k) || []).slice(0, 8)) base.add(a);
        }
      }
    }

    // 人工补的义原直接并进来，连同它的上位闭包
    const fx = semFix[w];
    if (fx && fx.add) {
      for (const k of fx.add) {
        base.add(k);
        if (sl && sl.sememeAncestors) {
          for (const a of (sl.sememeAncestors(k) || []).slice(0, 8)) base.add(a);
        }
      }
    }

    const out = new Set(base);
    if (sl && sl.sememeAncestors) {
      for (const x of base) {
        const anc = sl.sememeAncestors(x) || [];
        for (const a of anc.slice(0, 8)) out.add(a);
      }
    }

    // 人工补丁除了补，还要能删 —— HowNet 有些标注是错的（霜标成液态、
    // 雾标成气态），补上对的之后错的还在，相态就打架了。并集机制删不掉，
    // 只能显式 del。
    if (fx && fx.del) for (const k of fx.del) out.delete(k);
    SEM_CACHE.set(w, out);
    return out;
  }

  /** 动词造成了什么操作。 */
  function verbOp(word) {
    for (const s of semOf(word)) {
      const op = VERB_SET.get(s);
      if (op) return op;
    }
    return null;
  }

  // ============ 输入侧：量词 → 状态 ============

  /**
   * 一个量词字可能有几个义项，标的状态不一样。
   * 选义顺序：动词义原 → 名词义原（按命中数） → 名词概念维度 → 第一义。
   */
  function pickSense(word, clfWord, verbSem = null, wantState = null) {
    const c = CLF[clfWord];
    if (!c) return null;
    const list = c.senses ?? [c];
    if (list.length === 1) return { ...list[0], why: '单义', how: 'single' };

    // 调用方知道状态时优先按状态选。
    // 「一块木头」和「一块石头」都是块，但石头是天然块（whole），木头是砍下来的（split）——
    // 光看义原，木头有 inanimate|无生物，会被 whole 那一义抢走。
    if (wantState) {
      const same = list.filter(x => x.state === wantState);
      if (same.length === 1) return { ...same[0], why: `状态定（${same[0].note}）`, how: 'state' };
      if (same.length > 1) {
        const ns0 = semOf(word);
        let b = same[0], bn = -1;
        for (const x of same) {
          const n = (x.class || []).filter(k => ns0.has(k)).length;
          if (n > bn) { b = x; bn = n; }
        }
        return { ...b, why: `状态定+义原（${b.note}）`, how: 'state' };
      }
    }

    if (verbSem) {
      const hit = list.find(x => (x.verb || []).some(v => verbSem.includes(v)));
      if (hit) return { ...hit, why: `动词定（${hit.note}）`, how: 'verb' };
    }

    const ns = semOf(word);
    let best = null, bestN = 0;
    for (const x of list) {
      const n = (x.class || []).filter(k => ns.has(k)).length;
      if (n > bestN) { best = x; bestN = n; }
    }
    if (best && bestN > 0) return { ...best, why: `名词义原定（命中 ${bestN} 个：${best.note}）`, how: 'noun' };

    const cd = conceptDim(word, { verbSem });
    if (cd) {
      const byDim = list.filter(x => x.dim && cd.includes(x.dim));
      if (byDim.length === 1) return { ...byDim[0], why: '名词维度定', how: 'dim' };
    }
    return { ...list[0], why: '默认第一义', how: 'default' };
  }

  /**
   * 三档判定。
   *   true       常规
   *   'unusual'  非常规，要语境撑着（一辆黄瓜 = 做成玩具车形状）
   *   null       判不了
   */
  function check(word, clfWord, verbSem = null, wantState = null) {
    const r = check0(word, clfWord, verbSem, wantState);
    // 判成立就带上理据：为什么这个量词能配这类东西。
    // 用户要的是「讲得出为什么用头、为什么用匹」，不是「搭配表记着」。
    if (r && r.ok === true) {
      const m = (CLF[clfWord] || {}).motivation;
      if (m) r.basis = m;
    }
    return r;
  }

  function check0(word, clfWord, verbSem = null, wantState = null) {
    const c = CLF[clfWord];
    if (!c) return { ok: null, why: '没有这个量词' };

    const sense = pickSense(word, clfWord, verbSem, wantState);

    // ⓪ 搭配表记着这个词就用这个量词。表是事实记录，义原是推的。
    // 「香蕉」的义原里没有「细长」这种标记（细长是 conceptDim 的事，不是义原），
    // 靠 class 推不出来 —— 「三根香蕉」会掉到「泛量词没对上义原，不判」。
    // 可表里明明白白记着「根」。表里没记、或记的是别的量词，就往下走义原那条路。
    {
      const cc = colloc[word];
      if (cc && cc.default === clfWord && sense.state === 'whole') {
        return { ok: true, sense, state: 'whole', why: `搭配表记着：${word} 用「${clfWord}」` };
      }
    }

    // 度量衡和货币单位先放行，得排在「没有整体形态」之前 ——
    // 「钱」在搭配表里 default 记的是 null（钱没有「一钱」这种整体形态），
    // 可「一块钱」「五元钱」都成立。它量的是面额，跟名词是圆是扁无关。
    {
      // 用选中的那一义，不用顶层 ——「块」顶层是石头，量钱的义在第三义里。
      const cls0 = realClass(sense.class);
      if (cls0.some(k => MEASURE_SEM.has(k))) {
        return {
          ok: true, sense, state: sense.state,
          why: `度量量词：${clfWord} 量的是物理量，${word} 只要是实体就称得`,
        };
      }
    }

    // 动量词也先放行。它量的是动作次数，后面本来就不带名词宾语 ——
    // 「看过两遍」里 parse 会把「过」当成名词（过有「过错」义），
    // 拿它去对义原必然失败，可这句一点问题都没有。
    if (realClass(sense.class).some(k => k === 'ActUnit|动量')) {
      return { ok: true, sense, state: 'whole', why: `动量词：${clfWord} 量的是动作次数，不带名词` };
    }

    // 「个」没有义原约束，check 对它只能「不判」。可名词有搭配记录时，
    // 系统其实知道该用哪个 —— 桌子是「张」，鱼是「条」。
    // 这时候「一个桌子」不算错得离谱，但不地道：判非常规，并说清该用什么。
    // 没有搭配记录、或记录就是「个」的，照旧算对：一个苹果、一个学生。
    if (clfWord === '个') {
      const dft = colloc[word] && colloc[word].default;
      if (dft && dft !== '个') {
        return { ok: 'unusual', sense, state: 'whole',
          why: `${word} 通常说「一${dft}${word}」。用「个」不算错，但不如「${dft}」地道` };
      }
      return { ok: true, sense, state: 'whole',
        why: `「个」是通用量词，${word} 没有更专化的搭配` };
    }
    // 语境进维度：「炒了盘菜」的 cook 让「菜」取菜肴那个形态，
    // 「一片菜」才判得成 —— 没有语境时菜只有一个含糊的默认。
    const cd = conceptDim(word, { verbSem });

    const kd = sense.dim;
    const cc0 = colloc[word];

    // 流体：形状不是自己的，是容器或地面给的。
    // 这条必须排在「没有整体形态」之前 —— 水确实没有「一水」，
    // 但「一滴水」成立，滴是流体最小的一整份。
    // 盛装和聚合不关个体形状的事，交给下面各自的分支
    if (cd && cd.includes(FLUID) && sense.state !== 'contain' && sense.state !== 'aggregate') {
      if (kd && !FLUID_CLF.has(clfWord)) {
        return { ok: false, sense, state: sense.state,
          why: `「${clfWord}」量的是有固定形状的东西，${word} 是流体，形状不是自己的` };
      }
      if (kd === CUB) {
        return { ok: false, sense, state: sense.state,
          why: `${word} 是流体，没有块状。说「一块」得冻住或者装进模具` };
      }
      if (kd === DOT) {
        if (sense.state === 'whole') {
          return { ok: true, sense, state: 'whole',
            why: `流体：${word} 没有固有形状，「${clfWord}」是它最小的一整份` };
        }
        return { ok: false, sense, state: sense.state,
          why: `${word} 是流体，不切成点。要说小就说「滴」` };
      }
      if (kd) {
        return { ok: true, sense, state: sense.state,
          why: `流体：${word} 没有固有形状，「${clfWord}」给的${DIM_ZH[kd]}是它此刻被容器或地面定住的形状` };
      }
      // 没标维度的（杯、瓶、碗）继续往下走 contain
    }

    // 塑性体：能摊能坨能切块，就是不能滴。
    // 滴靠表面张力把液体收成球，泥有屈服应力，收不成。
    if (cd && cd.includes(PLASTIC) && sense.state !== 'contain' && sense.state !== 'aggregate') {
      // 管、瓶、盒、袋是包装，不是形状 —— 半流体装进去还是它自己
      const wrap = CONTAIN_CLF.has(clfWord);
      // 摊/滩/抹 要的是「摊得开」。摊不开的判错，不是判不了 ——
      // 面团确实不能被说成「一摊」，这是确定的错，不是语境能救的。
      if (SPREAD_CLF.has(clfWord) && !canSpread(word)) {
        const fx = semFix[word];
        return {
          ok: false, sense, state: sense.state,
          why: `${word} 摊不开 —— ${(fx && fx.spreadWhy) || '有屈服应力，压成片会回弹'}。`
             + `说「一${clfWord}${word}」不成话`,
        };
      }
      if (kd && !wrap && !PLASTIC_CLF.has(clfWord)) {
        return { ok: false, sense, state: sense.state,
          why: `${word} 是塑性体，不受力就保持形状。说「一${clfWord}」不合适 —— 它收不成${DIM_ZH[kd] || '那个形状'}，也不会流` };
      }
      if (kd) {
        return { ok: true, sense, state: sense.state,
          why: `塑性体：${word} 有屈服应力，形状能改但不会自己流，给成${DIM_ZH[kd]}就是它被外力定住的样子` };
      }
    }

    // 搭配表把 default 记成 null 是明确表态：这个词没有整体形态。
    // 走义原分支会命中「块」的 inanimate|无生物，
    // 于是「一块水」被判成成立 —— 逻辑上水确实是无生物，但没人这么说话。
    if (sense.state === 'whole' && cc0 && 'default' in cc0 && cc0.default === null) {
      return { ok: false, sense, state: 'whole',
        why: `${word} 没有整体形态，不能说「一${clfWord}${word}」，得带容器或聚合成团` };
    }

    // 聚合类：个体维度不变，只是被摞/堆/捆到一起了。
    // 一叠纸每张还是面，不能因为「叠」是 layered 就说纸变成了叠。
    if (sense.state === 'aggregate') {
      const mine = cd ? `每个还是${cd.map(d => DIM_ZH[d]).join('/')}` : '个体形态不变';
      const grp = kd ? `，只是${DIM_ZH[kd]}着摞在一起` : '';
      return { ok: true, sense, state: 'aggregate', why: `聚合：${word} ${mine}${grp}` };
    }

    // 盛装类：说的是容器，不是个体形态。
    if (sense.state === 'contain') {
      return { ok: true, sense, state: 'contain', why: `盛装：「${clfWord}」是容器，${word} 装在里面，个体形态没变` };
    }

    if (cd && kd) {
      if (cd.includes(kd)) {
        return { ok: true, sense, state: sense.state, why: `维度一致：${word} 概念层是${cd.map(d => DIM_ZH[d]).join('/')}，量词「${clfWord}」也是${DIM_ZH[kd]}` };
      }
      if (sense.state === 'whole') {
        return {
          ok: 'unusual', sense, state: sense.state,
          why: `非常规：「${clfWord}」是整体量词，要${DIM_ZH[kd]}，${word} 是${cd.map(d => DIM_ZH[d]).join('/')}。要成立得靠语境（比如形状被改过）`,
        };
      }
      return {
        ok: true, sense, state: sense.state,
        why: `状态变化：${word} 从${cd.map(d => DIM_ZH[d]).join('/')}变成${DIM_ZH[kd]}（${STATE_ZH[sense.state] || sense.state}）`,
      };
    }

    // 用选中的那个义项的 class —— 多义量词顶层只放第一义，
    // 「块」顶层管石头，管蛋糕的 class 在第二义里。
    const ns = semOf(word);
    const cls = realClass(sense.class);

    if (cls.length) {
      const hit = cls.filter(k => ns.has(k));
      if (hit.length) {
        // 义原说「能用」，语言习惯可能另有更专用的说法 ——「一头马」不算错，
        // 只是「一匹马」才是常说的。这是两件事：现实允许 vs 习惯优选。
        // 马确实头部凸显，可「匹」占了这个位置，所以「头」对它只是不地道。
        // 搭配表走到这一步一定是记了别的量词（记的就是这个量词的话，⓪ 已经返回了）。
        // 只有专属量词被挤掉才算不地道。「匹」「头」「艘」是按类专属的，
        // 换成别的明显不对；「条」「只」「根」这些本来就宽容 ——
        // 「一只狗」和「一条狗」一样常有人说，搭配表只留了最高频那个，
        // 不能因为表里记「条」就说「只」不地道。
        const dft = colloc[word] && colloc[word].default;
        const cdef = CLF[clfWord] || {};
        if (!cdef.approx && dft && dft !== clfWord && STRICT_CLF.has(dft)) {
          return {
            ok: 'unusual', sense, state: sense.state,
            why: `${word} 通常说「一${dft}${word}」。用「${clfWord}」不算错，但不如「${dft}」地道`,
          };
        }
        return { ok: true, sense, state: sense.state, why: `义原对上：${word} 有 ${hit.join('/')}` };
      }
      if (STRICT_CLF.has(clfWord)) {
        return {
          ok: 'unusual', sense, state: sense.state,
          why: `非常规：「${clfWord}」只量 ${cls.join('/')} 这类，${word} 不是，要语境撑着`,
        };
      }
      // 义原对不上，但名词有专属量词 ——「一只牛」不成话，因为「只」量小动物，
      // 牛该用「头」。这不是「不判」，是明确的不地道，说清该用什么。
      const dft2 = colloc[word] && colloc[word].default;
      const cdef2 = CLF[clfWord] || {};
      if (!cdef2.approx && dft2 && dft2 !== clfWord && STRICT_CLF.has(dft2)) {
        return {
          ok: 'unusual', sense, state: sense.state,
          why: `${word} 通常说「一${dft2}${word}」。「${clfWord}」配${word}不地道 —— ${cls.join('/')} 这一路对不上`,
        };
      }
      return { ok: null, sense, state: sense.state, why: '泛量词没对上义原，不判' };
    }
    if (STRICT_CLF.has(clfWord)) {
      return { ok: 'unusual', sense, state: sense.state, why: `非常规：「${clfWord}」只量一类，${word} 对不上，要语境撑着` };
    }
    return { ok: null, sense, state: sense.state, why: '没信息' };
  }

  // ============ 输出侧：状态 → 量词 ============

  /**
   * 状态定了，量词必须跟着走。
   * 整根（linear/whole）不能说「一片」，切了（planar/split）不能说「一根」。
   */
  function pickClf(dim, state) {
    const out = [...(BY_STATE.get(`${dim ?? '-'}|${state}`) ?? [])];
    // 不标维度的量词（辆、匹、个、只）不挑形态，任何格子都能配，一起列出来兜底。
    // 「一辆车」的「辆」就是这种 —— 它管的是车，不是形状。
    if (dim != null) {
      for (const w of (BY_STATE.get(`-|${state}`) ?? [])) {
        if (!out.includes(w)) out.push(w);
      }
    }
    return out;
  }

  // ============ 输出侧最小链路：状态 → 量词 ============

  /**
   * 状态定了，量词必须跟着走。填错就是说错了状态。
   *
   * 三步：
   *   ① 定目标维度 —— whole 取概念层典型维度；split/deform 得由调用方说清变成什么样
   *   ② 按 (维度, 状态) 查候选，用名词义原过滤
   *   ③ 自检 —— 生成出来的短语必须能过 check()，过不了就不出
   *
   * 自检这一步是关键：生成和判读用同一套规则，说得出来就得读得回去。
   */
  function sayQty(word, state, opts = {}) {
    const num = opts.num ?? '一';
    // 生成侧也要语境：调用方知道说的是「种菜」还是「炒菜」，
    // 就该把动词义原传进来，否则「菜」只能挑一个默认形态硬套。
    const cd = conceptDim(word, { verbSem: opts.verbSem, adj: opts.adj, sense: opts.sense });
    const ns = semOf(word);


    // ⓪ 先查典型搭配。义原推得出大类，推不出「根」和「缕」的区别 ——
    // 那是搭配习惯，记在表里比推出来可靠。
    {
      const cc = colloc[word];
      if (cc) {
        // 表里把 default 记成 null 是明确表态：这个词没有整体形态。
        // 水、盐、沙、土都没有「一根水」，别退到义原去瞎凑一个。
        if (state === 'whole' && 'default' in cc && cc.default === null) {
          // 流体例外：没有「一水」，但有「一滴水」。
          // 滴是最小的一整份，不能因为「没有整体形态」就一棍子打死。
          if (!isFluid(word)) {
            return { ok: false, why: `${word} 没有整体形态，说「一${word}」不成话。要说得带容器或聚合成团` };
          }
        }
        const clf = state === 'whole' ? cc.default : (cc.byState[state] || [])[0];
        // 调用方点名了维度就按维度走，但搭配表里的量词如果正好是这个维度，优先用它。
        // 冲突时以「反解能不能通过」为准 —— 调用方给的是意图，表里的是事实。
        // 「蛋糕切成片」里，片是泛量词，反解判不了；表里的「块」反解成立，就用块。
        let dimOk = !opts.dim || !CLF[clf] || CLF[clf].dim == null || CLF[clf].dim === opts.dim;
        if (!dimOk && clf) {
          const probe = check(word, clf, null, state);
          if (probe.ok === true) dimOk = true;
        }
        if (clf && dimOk) {
          const back = check(word, clf, null, state);
          const text = `${num}${clf}${word}`;
          // 搭配表本身就是依据，所以只有「明确判错」才拦。
          // 泛量词（条、个、把）没有类约束，check 只能说「不判」，
          // 那是判不了，不是不对 —— 不能因此把表里记的好搭配否掉。
          if (back.ok !== false && back.ok !== 'unusual') {
            return {
              ok: true, text, clf, dim: CLF[clf] && CLF[clf].dim, state,
              why: `${word} 此刻是${STATE_ZH[state] || state}，搭配表记着用「${clf}」`,
              selfCheck: back, via: 'colloc',
            };
          }
          // 表写错了也不能硬出，往下走义原打分
        }
      }
    }

    /** 给定维度，算这格的候选和打分 */
    function evaluate(dim, st = state) {
      const cands = pickClf(dim, st);
      if (!cands.length) return null;
      const scored = cands.map(w => {
        const list = CLF[w].senses ?? [CLF[w]];
        let hit = 0, depth = 0, clsLen = 0, matched = null, bound = false;
        for (const x of list) {
          // 只算落在当前格子里的那个义项。多义量词的义项各管一格，
          // 「把」第一义管 linear/whole（伞、刀），第二义管 aggregate（米、盐）；
          // 拿第二义的 food 去给 linear/whole 打分，就会把「鱼」配成「一把鱼」。
          if (x.state !== st) continue;
          // 不标维度的量词（辆、匹、只）是通配，任何形态的格子都算它
          if (x.dim != null && x.dim !== dim) continue;
          const c = realClass(x.class);
          if (!c.length) continue;
          bound = true;
          const m = c.filter(k => ns.has(k));
          if (!m.length) continue;
          // 命中义原的深度 —— 「LandVehicle|车」比「tool|用具」深，
          // 越深说明约束越具体。只看命中个数会让「只」这种宽量词占便宜：
          // 它 class 有 5 个，随手就能中两个。
          let d = 0;
          for (const k of m) {
            const anc = (sl && sl.sememeAncestors && sl.sememeAncestors(k)) || [];
            if (anc.length > d) d = anc.length;
          }
          if (d > depth || (d === depth && m.length > hit)) {
            depth = d; hit = m.length; clsLen = c.length; matched = x;
          }
        }
        // 不标维度的量词（个、只、把）是通配兜底，哪个格子都算它。
        // 它不该靠义原深度赢过专向量词 —— 「地毯」要出「张」，不是「把」。
        const exact = list.some(x => x.dim === dim && x.state === st);
        return { w, hit, depth, clsLen, sense: matched, generic: !bound, exact };
      });
      // 深度 → 命中数 → 原顺序。
      // class 长度不参与排序：试过升序（选「缕」不选「根」）和降序（选「盘」不选「杯」），
      // 两头都错。长度不反映专一度，只有深度反映。
      // 体没有搭配记录时，「个」比专化量词稳。
      // 「把」的 class 是 tool|用具，「枚」也是 —— 传感器、显示器、电饭锅全命中，
      // 于是「一把传感器」。可「把」是带柄器具、「枚」是小而独立的个体，
      // 义原分不出有没有柄、够不够小。宁可说「一个」，不说错的专化量词。
      // 有搭配记录的词不受影响：一辆车、一张桌子、一块石头都还照旧。
      const preferGeneric = st === 'whole' && dim === CUB && !colloc[word];
      scored.sort((a, b) =>
        (preferGeneric ? (b.w === '个') - (a.w === '个') : 0) ||
        (b.exact - a.exact) || (b.depth - a.depth) || (b.hit - a.hit));
      return { dim, cands: scored, best: scored[0] };
    }

    // ① 定目标维度
    let dims = [];
    let pickState = state;
    if (opts.dim) {
      dims = [opts.dim];
    } else if (state === 'whole') {
      if (!cd) return { ok: false, why: `${word} 没有概念层维度，定不了整根该用什么量词` };
      // 流体没有「整根」，但有一整份 —— 就是最小的一滴。
      // 所以不说「一水」，说「一滴水」。剩下的形态（片、股、杯）靠 split 和 contain 走。
      if (cd.length === 1 && cd[0] === PLASTIC) {
        // 半流体没有「整根」，一整份就是「一坨」。
        // 坨是变形态的量词，所以 whole 这一格得按 deform 找。
        dims = [CUB];
        pickState = 'deform';
      } else if (cd.length === 1 && cd[0] === FLUID) {
        // 液体一整份是「一滴」，气体是「一股」
        dims = fluidKind(word) === 'gas' ? [LIN] : [DOT];
      } else {
        // 一个类可以有多个典型形态（花是线也是点，橘子是体也是面），
        // 全试一遍再挑 —— 只取第一个会把「一朵花」逼成「一根花」。
        dims = cd;
      }
    } else if (state === 'contain') {
      // 盛装说的是容器，跟个体形状无关 —— 杯碗瓶桶都不挑形状。
      // 排在塑性之前：一管牙膏、一瓶果酱，装进去还是它自己。
      dims = [null];
    } else if (cd && cd.includes(PLASTIC)) {
      // 半流体：坨是体，摊开是面，切开是块。
      // 但摊得开的才摊得开 —— 面团、牙膏只能坨和块，别给它铺成一片。
      //
      // 这一段必须排在 split/deform 的「请说明变成什么样」之前。
      // 原来排在后面，于是塑性体的 split 永远掉进 needDim ——
      // 泥能出「一摊泥」全靠搭配表兜着，spread 标了也用不上。
      dims = state === 'split'
        ? (canSpread(word) ? [PLA, CUB] : [CUB])
        : [CUB];
    } else if (state === 'split' || state === 'deform') {
      // 流体摊开是「一片」，不是切成一粒粒 —— 那种说法用「滴」，属整体
      // 流体摊开只剩「面」这一种 —— 点是滴（属整体），体是冰（不叫水）
      const isF = cd && cd.includes(FLUID);
      const alts = [...new Set(Object.keys(DIM_ZH)
        .filter(d => d !== FLUID && pickClf(d, state).length && (!isF || d === PLA)))];
      return {
        ok: false, needDim: true,
        why: `${STATE_ZH[state] || state}得说清变成什么样，可选：${alts.map(d => DIM_ZH[d]).join('/')}`,
      };
    } else {
      dims = cd ? [cd[0]] : [null];
    }

    // 摊不开的半流体被点名要铺成面，得说清原因，不能硬出一摊
    if (cd && cd.includes(PLASTIC) && dims.includes(PLA) && !canSpread(word)) {
      const fx = semFix[word];
      return {
        ok: false,
        why: `${word} 摊不开 —— ${(fx && fx.spreadWhy) || '有屈服应力，压成片会回弹'}。`
           + `要它变薄得靠擀、刮、挤，不叫「一摊」。能说的是揉成一坨或切成块`,
      };
    }

    // ② 每个维度都算一遍，挑最好的
    const tries = dims.map(d => evaluate(d, pickState)).filter(Boolean);
    if (!tries.length) {
      return { ok: false, why: `${word} 在 ${dims.map(d => DIM_ZH[d] || d).join('/')} 这几个形态下都没有可选量词` };
    }
    // 摊得开的半流体，split 时「摊」是它的典型说法，「块」是切开才有的。
    // 义原深度反映的是量词 class 的粗细，不反映这个形态是不是这个词的常态 ——
    // 「块」的 class 比「摊」细，深度自然高，会把「一摊面糊」顶成「一块面糊」。
    const preferSpread = cd && cd.includes(PLASTIC) && state === 'split' && canSpread(word);
    tries.sort((a, b) =>
      (preferSpread ? (b.dim === PLA) - (a.dim === PLA) : 0) ||
      (b.best.depth - a.best.depth) ||
      (b.best.hit - a.best.hit) ||
      (dims.indexOf(a.dim) - dims.indexOf(b.dim)));

    // ③ 依次自检，第一个读得回去的就用
    const rejected = [];
    for (const t of tries) {
      const cands = t.cands;
      // 流体摊开就是「一片」，跟切出来的薄片是两回事。
      // 油在 HowNet 里挂着 plant|植物，比义原会输给「一瓣」——
      // 瓣是掰开的果实，油没这回事。
      // 流体的两种说法是固定的：整份叫「滴」，摊开叫「片」。
      // 别让义原去挑 —— 墨、酱油在 HowNet 里没有液体义原，
      // 滴的 class 对不上就一路掉到泛量词，出成「一把墨」。
      const fluidPick = cd && cd.includes(PLASTIC)
        ? cands.find(x => x.w === (t.dim === PLA ? '摊' : state === 'split' ? '块' : '坨'))
        : cd && cd.includes(FLUID)
          ? (state === 'split'
              // 流体铺开是「摊」不是「片」—— 一片水是水面，一摊水是洒出来的那一块。
              // 摊更常见，片留作退路。
              ? (cands.find(x => x.w === '摊') || cands.find(x => x.w === '片'))
              : cands.find(x => x.w === (fluidKind(word) === 'gas' ? '股' : '滴')))
          : null;
      // 体没有搭配记录时，「个」压过一切命中的专化量词。
      // 「把」的 class 是 tool|用具，「枚」「顶」也是 —— 传感器、显示器、电饭锅全命中，
      // 于是「一把传感器」。可「把」是带柄器具、「枚」是小而独立的个体，
      // 义原分不出有没有柄、够不够小。宁可说「一个」，不说错的专化量词。
      // 有搭配记录的词不受影响：一辆车、一张桌子、一块石头都还照旧。
      const preferGeneric = state === 'whole' && !colloc[word]
        && cd && cd.length === 1 && cd[0] === CUB;
      const best = fluidPick
        || (preferGeneric ? cands.find(x => x.w === '个') : null)
        || cands.find(x => x.hit > 0)
        || cands.find(x => x.generic);
      if (!best) {
        rejected.push(`${DIM_ZH[t.dim] || t.dim}：义原都对不上（可选 ${cands.map(x => x.w).join(' ')}）`);
        continue;
      }
      const back = check(word, best.w);
      const text = `${num}${best.w}${word}`;
      if (back.ok !== true) {
        // 「个」没有义原约束，check 只能说「不判」。不判不是错 ——
        // 一个传感器、一个显示器都是好话。泛量词不因判不出被拦。
        if (!((back.ok === null || back.ok === 'unusual') && best.w === '个')) {
          rejected.push(`${DIM_ZH[t.dim] || t.dim}：生成「${text}」，反解判成「${back.why}」`);
          continue;
        }
      }
      return {
        ok: true, text, clf: best.w, dim: t.dim, state,
        why: `${word} 此刻是${DIM_ZH[t.dim] || '—'}／${STATE_ZH[state] || state}，量词取「${best.w}」（${best.hit > 0 ? `义原对上 ${best.hit} 个，最深 ${best.depth} 层` : '退到泛量词'}）`,
        selfCheck: back, cands,
      };
    }
    return { ok: false, why: rejected.join('；'), rejected };
  }

  // ============ 句子解析 ============

  // lexicon_fix 补的词 HowNet 主表里没有，senses.json 的 zh_index 查不到 pos，
  // 于是「一块橡皮泥」「一家商店」都判「量词后面找不到名词」—— 词明明切出来了，
  // 义原也补上了，只是 isNoun 不认识它。补词条这件事本身说明它是实词。
  let LEX_FIX = {};
  try {
    const lf = JSON.parse(fs.readFileSync(path.join(__dirname, 'core/lexicon_fix.json'), 'utf8'));
    LEX_FIX = lf.entries || {};
  } catch (e) {}
  // 补词表里也有虚词（的、地、得、不是），它们不是名词。
  const FUNC_SEM = /^(DeChinese\|构助|neg\|否|be\|是|prep\|介|conj\|连|aux\|助)$/;

  function isNoun(w) {
    if (!w || w.length < 1) return false;
    const ids = ZI[w];
    if (!ids) {
      const fix = LEX_FIX[w];
      return Array.isArray(fix) && fix.length > 0 && !fix.some(x => FUNC_SEM.test(x));
    }
    const list = Array.isArray(ids) ? ids : [ids];
    return list.some(id => SE[id] && /^(noun|verb|adj)$/.test(SE[id].pos || '')) || list.some(id => SE[id] && SE[id].pos === 'noun');
  }

  // 词性。isNoun 原来是「noun/verb/adj 都算名词」，那是为了「一摊泥」——
  // 泥在 HowNet 里标的是 verb。可这么宽，「三只黑色的小狗」会把「黑色」
  // 当成名词（颜色名词），量词就对到了修饰语上。分成 posOf 才能分层取。
  function posOf(w) {
    if (!w) return null;
    const ids = ZI[w];
    if (!ids) {
      const fix = LEX_FIX[w];
      return Array.isArray(fix) && fix.length && !fix.some(x => FUNC_SEM.test(x)) ? 'noun' : null;
    }
    const list = Array.isArray(ids) ? ids : [ids];
    for (const want of ['noun', 'verb', 'adj']) {
      if (list.some(id => SE[id] && SE[id].pos === want)) return want;
    }
    return null;
  }

  /**
   * 量词后面找名词，要跳过修饰语。
   * 「一张又大又红的桌子」量词后面隔着「又大又红的」；
   * 「三只黑色的小狗」隔着的「黑色」在 HowNet 里还是 noun，会抢名词位。
   * 规则：「的」后面那个才是中心名词，「的」前面的只能当备选。
   */
  function nounAfter(tokens, from) {
    let fallback = null, sawDe = false;
    for (let k = from; k < tokens.length && k < from + 8; k++) {
      const w = tokens[k];
      if (!w) break;
      if (w === '的') { sawDe = true; continue; }
      // 「米」「车」「笔」这些既是名词又是量词（米是长度单位），
      // 不能见 CLF 就停 —— 只有纯量词才算撞到下一个数量短语。
      if (NUM.test(w) || (CLF[w] && posOf(w) !== 'noun')) break;
      if (w === '了' || w === '和' || w === '与' || w === '，' || w === '、') break;
      const p = posOf(w);
      if (p === 'noun') {
        if (sawDe) return w;                        // 「的」后面是中心名词
        if (!fallback) fallback = w;
      } else if (!fallback && p === 'verb' && !sawDe) {
        fallback = w;                               // 「一摊泥」：泥标的是 verb
      }
    }
    return fallback;
  }

  /**
   * 从句子抽数量短语。
   * 四种形态都要认：一|杯 分开、一|杯 合词、一|通电话 量词粘名词、
   * 三|四十|个 数词跨 token（三四十个人、一百来号人）。
   */
  function parseQty(text) {
    if (!sl || !sl.tokenize) return [];
    const tokens = sl.tokenize(text);
    const out = [];

    for (let i = 0; i < tokens.length; i++) {
      const t = tokens[i];
      let num = null, clfW = null, noun = null, clfAt = -1;

      // ① 合词形态：一杯、两张 —— 数词和量词粘在一个 token 里
      if (t.length >= 2 && NUM.test(t[0]) && CLF[t.slice(1)]) {
        num = t[0]; clfW = t.slice(1); clfAt = i;
      } else if (NUM.test(t)) {
        // ② 分开形态，数词段可能跨 token：「三四十个人」切成 三/四十/个人
        let j = i + 1;
        while (j < tokens.length && (NUM.test(tokens[j]) || /^[来多余]$/.test(tokens[j]))) j++;
        if (j >= tokens.length) continue;
        const nt = tokens[j];
        if (CLF[nt]) {
          num = tokens.slice(i, j).join(''); clfW = nt; clfAt = j;
        } else if (nt.length >= 2 && CLF[nt[0]] && posOf(nt.slice(1))) {
          // ③ 量词粘名词：一|通电话
          num = tokens.slice(i, j).join(''); clfW = nt[0]; noun = nt.slice(1); clfAt = j;
        } else continue;
      } else continue;

      if (!noun) noun = nounAfter(tokens, clfAt + 1);

      // 名词还没找到：优先找「把」后面的（把字句宾语前置，且「成」有一成=10% 会误抓）
      if (!noun) {
        const ba = tokens.lastIndexOf('把', i);
        if (ba >= 0) {
          for (let k = ba + 1; k < i; k++) if (posOf(tokens[k]) === 'noun') { noun = tokens[k]; break; }
        }
      }
      if (!noun) {
        for (let k = i - 1; k >= 0; k--) if (posOf(tokens[k]) === 'noun') { noun = tokens[k]; break; }
      }
      out.push({ num, clf: clfW, noun, tokens });
      i = clfAt;
    }
    return out;
  }

  /** 句子里的动词义原集合（给选义用） */
  function verbSemsOf(tokens) {
    const s = new Set();
    for (const t of tokens) {
      if (!t || t.length < 1) continue;
      const ids = ZI[t];
      if (!ids) continue;
      const list = Array.isArray(ids) ? ids : [ids];
      if (!list.some(id => SE[id] && SE[id].pos === 'verb')) continue;
      for (const x of semOf(t)) s.add(x);
    }
    return [...s];
  }

  // ============ 对外：判一句话里的数量短语 ============

  /**
   * 返回每个数量短语的状态判定 + 人话依据。
   * chain 的格式和 infer.explain 一致，能直接拼在一起给人看。
   */
  /**
   * 反过来问：这个词该怎么量。
   *
   * 判读判出「非常规」时，光说不对没用，得说该怎么说。
   *
   * 三条规矩，都是踩出来的：
   *   ① 搭配表优先。义原推得出大类，推不出「段」和「截」的区别。
   *   ② 分割只在概念维度内推。纸是面，撕成碎屑确实成了点，逻辑上成立，
   *      但没人说「一粒纸」。跨维度的切法只认表里记过的。
   *   ③ 聚合和盛装只认表，不推。散粒状物用「把」「撮」，成串的用「串」「挂」，
   *      这两种都叫 aggregate，义原分不开 —— 蛋糕有 food|食品，
   *      「把」的 aggregate 义也有 food|食品，于是一推就是「一把蛋糕」。
   */
  function advise(word, opts = {}) {
    const num = opts.num ?? '一';
    const cd = conceptDim(word, { verbSem: opts.verbSem, adj: opts.adj, sense: opts.sense });
    const cc = colloc[word];
    const out = [];

    // ① 整体
    if (cc && 'default' in cc && !cc.default && isFluid(word)) {
      // 流体没有「一水」，但有一整份 —— 一滴
      const r = sayQty(word, 'whole', { num, verbSem: opts.verbSem, adj: opts.adj });
      out.push(r.ok
        ? { state: 'whole', stateZh: '整体', text: r.text, clf: r.clf, dim: r.dim, via: 'sem' }
        : { state: 'whole', stateZh: '整体', text: null, why: '流体，得说清装在什么里或滴成多大' });
    } else if (cc && 'default' in cc) {
      if (cc.default) {
        out.push({ state: 'whole', stateZh: '整体', text: `${num}${cc.default}${word}`,
          clf: cc.default, via: 'colloc' });
      } else {
        out.push({ state: 'whole', stateZh: '整体', text: null,
          why: '没有整体形态，得带容器或聚合成团' });
      }
    } else {
      const r = sayQty(word, 'whole', { num, verbSem: opts.verbSem, adj: opts.adj });
      if (r.ok) out.push({ state: 'whole', stateZh: '整体', text: r.text, clf: r.clf, dim: r.dim, via: 'sem' });
      else if (/没有整体形态/.test(r.why || '')) {
        out.push({ state: 'whole', stateZh: '整体', text: null,
          why: isFluid(word) ? '流体，没有固有形状' : '没有整体形态，得带容器或聚合成团' });
      }
    }

    // ② 分割 / 聚合 / 盛装
    for (const st of ['split', 'aggregate', 'contain']) {
      // 键存在就听表的，哪怕是空数组 —— 空数组是明确表态「这个词没这个形态」。
      // 「一片书」「一块石头」都是从维度推出来的：书是面，切成面就是片；
      // 石头是体，砸开就是块。逻辑成立，但没人这么说话。
      const hasKey = cc && cc.byState && Object.prototype.hasOwnProperty.call(cc.byState, st);
      const fromTable = hasKey ? cc.byState[st] : null;
      // 流体的形态由外部定，表里没记不等于不行 —— 水摊开就是一片
      const fluidSplit = st === 'split' && cd && cd.includes(FLUID);
      if (hasKey && (!fromTable || !fromTable.length) && !fluidSplit) continue;
      if (fromTable && fromTable.length) {
        // 整体和盛装撞了就不重复列 —— 「一瓶酒」既是整份也是装着的
        if (out.some(x => x.text === `${num}${fromTable[0]}${word}`)) continue;
        out.push({
          state: st, stateZh: STATE_ZH[st] || st,
          text: `${num}${fromTable[0]}${word}`, clf: fromTable[0], via: 'colloc',
          alts: fromTable.slice(1).map(c => `${num}${c}${word}`),
        });
        continue;
      }
      // 只有分割能推，而且只在概念维度内切
      if (st === 'split' && cd) {
        const hits = [];
        const seen = new Set();
        const ds = fluidSplit ? [PLA] : (cd.includes(PLASTIC) ? [PLA, CUB] : cd);
        for (const d of ds) {
          const r = sayQty(word, 'split', { num, dim: d, verbSem: opts.verbSem, adj: opts.adj });
          if (r.ok && r.clf && !seen.has(r.clf)) { seen.add(r.clf); hits.push(r); }
        }
        if (hits.length) {
          out.push({
            state: 'split', stateZh: STATE_ZH.split,
            text: hits[0].text, clf: hits[0].clf, dim: hits[0].dim, via: 'sem',
            alts: hits.slice(1).map(h => h.text),
          });
        }
      }
    }

    return { word, dims: cd ? cd.map(d => DIM_ZH[d]) : null, ways: out };
  }

  function judge(sent) {
    const qs = parseQty(sent);
    if (!qs.length) return { ok: null, why: '句子里没有数量短语', items: [], chain: [] };

    const vSem = verbSemsOf(qs[0].tokens);
    const items = [];
    const chain = [];

    for (const q of qs) {
      if (!q.noun) {
        // 动量词量的是动作次数，本来就不带宾语名词 ——「每个月一次」「跑了三趟」
        // 里的「次」「趟」后面没有名词可找，这是正常形态，不是解析失败。
        const cc0 = CLF[q.clf];
        const c0 = realClass(cc0 && cc0.class);
        if (c0.some(k => k === 'ActUnit|动量')) {
          items.push({ ...q, ok: true, why: `动量词：${q.clf} 量的是动作次数，不带名词` });
          chain.push(`${q.num}${q.clf}  ⟸ 动量词，量动作次数`);
          continue;
        }
        // 度量衡和货币单位后面可以不带名词 ——「贵三万块」「重两斤」
        // 省掉的是「钱」「重量」，句子照样完整。
        if (c0.some(k => MEASURE_SEM.has(k))) {
          items.push({ ...q, ok: true, why: `度量量词：${q.clf} 量的是物理量，后面可以不带名词` });
          chain.push(`${q.num}${q.clf}  ⟸ 度量量词，不带名词也完整`);
          continue;
        }
        items.push({ ...q, ok: null, why: '量词后面找不到名词' });
        continue;
      }
      const r = check(q.noun, q.clf, vSem);
      const line = `${q.num}${q.clf}${q.noun}  ⟸ ${r.why}`;
      chain.push(line);
      items.push({ ...q, ...r, line });
    }

    // 总量取最保守的那条：有一条判不了就是判不了，有一条非常规就是非常规
    // 判错 > 非常规 > 判不了 > 成立。false 必须单独接住 ——
    // 漏了它，「一块水」会带着「不能说」的理由被算成成立。
    const oks = items.map(x => x.ok);
    const ok = oks.includes(false) ? false
      : oks.includes('unusual') ? 'unusual'
      : oks.includes(null) ? null : true;

    // 判出非常规时，光说不对没用 —— 得说该怎么说。
    // 这是判读侧和生成侧的接口：读出来觉得别扭，就把能说的全列出来。
    let advice = null;
    if (ok === 'unusual' || ok === false) {
      advice = items
        .filter(x => (x.ok === 'unusual' || x.ok === false) && x.noun)
        .map(x => {
          const a = advise(x.noun, { verbSem: vSem });
          const ways = a.ways.filter(y => y.text).map(y => y.text);
          if (!ways.length) return null;
          chain.push(`${x.noun} 该说：${ways.join('、')}`);
          return { noun: x.noun, said: x.clf, ways };
        })
        .filter(Boolean);
      if (!advice.length) advice = null;
    }

    return { ok, items, chain, advice, why: items.map(x => x.why).join('；') };
  }

  return {
    CLF, BY_STATE, STRICT_CLF,
    conceptDim, pickCtxDim, semOf, verbOp, pickSense, check, pickClf,
    sayQty, parseQty, judge, advise, isFluid, fluidKind, canSpread, FLUID, PLASTIC,
    stats: () => ({
      clf: Object.keys(CLF).length,
      auto: Object.values(CLF).filter(c => c.auto).length,
      manual: Object.values(CLF).filter(c => !c.auto).length,
      multi: Object.values(CLF).filter(c => c.senses).length,
      dim: Object.keys(dimExt).length,
      dimCtx: Object.keys(dimCtx).length,
      colloc: Object.keys(colloc).length,
    }),
  };
}
