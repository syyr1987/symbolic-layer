/**
 * 推理链 —— 把散落在各表里的关系聚成一张图，做路径查找。
 *
 * 为什么要单独一层：判定是单句的（这句话对不对），推理是多跳的（这两个东西什么关系）。
 *   单句判定只需要一条边，推理需要一串边，而且要能说清中间经过了什么。
 *
 * 图的边来自五个地方，不另建表 —— 另建一份就等于同一份知识存两遍，迟早对不上：
 *   isa        S[x].up            类别
 *   partof     social_structure   组成
 *   createdby  social_structure   创造
 *   carries    interpretation     实体承载概念
 *   transforms interpretation     概念转化
 *
 * 路径是双向搜的：从「员工」出发问「剩余价值」，和从「剩余价值」出发问「员工」，
 *   走的是同一条边，只是方向不同。方向在输出时说清楚，不在图里存两份。
 */
import { createSemanticLayer } from './loader.js';

const REL = {
  isa:        { fwd: '是',        bwd: '包含' },
  produces:   { fwd: '产生',      bwd: '来自' },
  determines: { fwd: '决定',      bwd: '取决于' },
  limits:     { fwd: '压低',      bwd: '受……压低' },
  partof:     { fwd: '是……的一部分', bwd: '由……组成' },
  createdby:  { fwd: '由……创造',  bwd: '创造了' },
  carries:    { fwd: '承载',      bwd: '体现在' },
  transforms: { fwd: '转化为',    bwd: '来源于' },
};

export function buildGraph(sl) {
  const S = sl.sememes || {};
  const SS = sl.socialStructure || {};
  const IP = sl.interpretation || {};
  // 数学分科谱系的 17 个历史节点（第五公设之争、微积分、罗素悖论…）不在 sememes 里，
  //   只在 math_lineage 的 nodes 里。zh 不认识它们，谱系输出就全是裸 ID。
  const ML = sl.mathLineage || {};
  const mlNodes = ML.nodes || {};
  const zh = x => (S[x] && S[x].zh) || (mlNodes[x] && mlNodes[x].cn) || String(x).split('|')[1] || x;

  /** @type {Map<string, Array<{to:string, rel:string, as?:string, fwd:boolean, req?:string[]}>>} */
  const g = new Map();
  // req = 与节点。这条边要成立，还得有这些节点在场。
  //   默认所有入边都是「或」：任一来源在，结果就在。可有些关系是「与」——
  //   剩余价值转化为地租，得有土地所有权在场把钱截走；土地所有权收租，
  //   得有剩余价值可截。两样都在才有地租。
  //   不记这层，反事实砍掉土地所有权时会顺着「剩余价值→地租」这条答「还在」，
  //   等于说土地白送了 —— 那是把马克思专门批过的错又答了一遍。
  const add = (a, b, rel, as, req) => {
    if (!a || !b || a === b) return;
    if (!g.has(a)) g.set(a, []);
    g.get(a).push({ to: b, rel, as, fwd: true, req });
    if (!g.has(b)) g.set(b, []);
    g.get(b).push({ to: a, rel, as, fwd: false, req });
  };

  for (const [k, v] of Object.entries(S)) {
    for (const u of (v.up || [])) add(k, u, 'isa');
  }
  for (const [whole, parts] of Object.entries(SS.composition || {})) {
    for (const p of parts) add(p, whole, 'partof');
  }
  for (const [made, by] of Object.entries(SS.creation || {})) {
    for (const b of by) add(made, b, 'createdby');
  }
  for (const l of (IP.links || [])) {
    // 两种连线的方向不一样，不能一起 add(a,b)。
    //   carry     a 是实体、b 是概念（公司是生产关系的承担者）—— 实体在前
    //   transform a 是形式、b 是本体（利润是剩余价值的转化形式）—— 本体在前
    //   转化方向必须建成 本体 → 形式。建成反的话，图会以为本体依赖形式，
    //   do(地租) 就会把「土地价格是地租的资本化」这条当成入边切断，
    //   于是「提高地租，土地价格会怎样」绕五跳去答。
    if (l.kind === 'carry') add(l.a, l.b, 'carries', l.as, l.requires);
    else add(l.b, l.a, 'transforms', l.as, l.requires);
  }
  for (const l of ((sl.causation && sl.causation.links) || [])) {
    add(l.from, l.to, l.rel || 'produces', undefined, l.requires);
  }

  // 谱系图单独一张，不进 g。
  //   spawns 是历史催生，不是逻辑因果 —— 混进 g，findPath 问「几何和代数什么关系」
  //   会绕成「几何→解析几何→微积分→…」，那是谱系不是关系。
  //   necessity 那边也不会走它：SRC 里没有 spawns，只有 produces/limits/determines 那几个。
  //   两条路都堵住，反事实推理才不受影响。
  const lin = new Map();
  const addLin = (a, b, rel, why) => {
    if (!a || !b || a === b) return;
    if (!lin.has(a)) lin.set(a, []);
    // from 要存 —— 谱系是往上游爬的，反向表得靠 e.from 才建得起来。
    //   只存 to 的话 back 表里全是 undefined，walk 一步就停，输出成「拓扑学 → 」。
    lin.get(a).push({ from: a, to: b, rel, why });
    if (!lin.has(b)) lin.set(b, []);
  };
  for (const [k, v] of Object.entries(mlNodes)) if (!lin.has(k)) lin.set(k, []);
  for (const l of (ML.links || [])) addLin(l.from, l.to, l.rel || 'spawns', l.why);

  const stat = {};
  for (const [, es] of g) for (const e of es) stat[e.rel] = (stat[e.rel] || 0) + 1;

  return { g, lin, zh, stat, nodes: g.size, edgeCount: Object.values(stat).reduce((a, b) => a + b, 0) / 2 };
}

/**
 * 最短路径。Dijkstra，不是 BFS —— 因为边不等价。
 *
 * isa 权重 2：类别关系是「属于哪一类」，用来推理太弱。
 *   只走 isa 的链会从「利润」爬到「概念」再爬回「剩余劳动」，两跳就串上了，
 *   但等于说「都是概念」，什么都没说。权重压住它。
 *
 * 超级根节点不许中转：概念、实体、人文、生物、属性这些根，
 *   经过它们等于说「都是东西」。作为起点终点可以，作为中转不行。
 *
 * maxHops 默认 4 —— 超过 4 跳的链条说出来人已经听不懂，宁可说「关系太远」。
 */
const HUB = new Set([
  'concept|概念', 'entity|实体', 'human_affairs|人文', 'animate|生物',
  'inanimate|无生物', 'Attribute|属性', 'Property|特性', 'physical|物质',
  'thing|事物', 'abstract|抽象物',
  'political_economy|政治经济学', 'concept_frame|概念框架',
  'microeconomics|微观经济学', 'macroeconomics|宏观经济学',
  'social_entity|社会实体', 'social_activity|社会活动',
  'cognition_activity|认知活动', 'value_activity|价值活动',
]);
// 反向边加权的理由：carries 反向是「某概念的承载者是X」，
//   这种说法在链条里等于把已经说过的话倒过来说一遍，信息量低。
//   不压住它，员工到剩余价值会走「员工→劳动力→工人→剩余价值」，
//   中间那句「劳动力的出卖者是工人」是废话 —— 员工和工人本来就指同一个经济位置。
const WEIGHT = { isa: 2 };
const WEIGHT_REV = { carries: 1.6, transforms: 1.4, partof: 1.4 };

export function findPath(G, from, to, maxHops = 4) {
  if (from === to) return [];
  const dist = new Map([[from, 0]]);
  const hops = new Map([[from, 0]]);
  const prev = new Map();
  const done = new Set();
  const pq = [[0, from]];

  while (pq.length) {
    pq.sort((a, b) => a[0] - b[0] || a[2] - b[2]);
    const [, cur] = pq.shift();
    if (done.has(cur)) continue;
    done.add(cur);
    if (cur === to) break;
    // 超级根不许中转（起点终点例外）
    if (HUB.has(cur) && cur !== from) continue;
    const h = hops.get(cur);
    if (h >= maxHops) continue;
    for (const e of (G.g.get(cur) || [])) {
      const nd = dist.get(cur) + (e.fwd ? (WEIGHT[e.rel] || 1) : (WEIGHT_REV[e.rel] || WEIGHT[e.rel] || 1));
      const nh = h + 1;
      if (nd < (dist.get(e.to) ?? Infinity)) {
        dist.set(e.to, nd); hops.set(e.to, nh);
        prev.set(e.to, { cur, e });
        pq.push([nd, e.to, nh]);
      }
    }
  }
  if (!prev.has(to) && from !== to) return null;
  const path = [];
  let n = to;
  while (prev.get(n)) { const { cur, e } = prev.get(n); path.unshift({ from: cur, ...e }); n = cur; }
  return path;
}


/**
 * 「本来就没有这条边」—— 图里找不到路径，不等于系统坏了。
 *
 * 理论要点有一半是否定式的：土地没有价值、机器不创造价值、流通不创造价值。
 *   只说「有」的系统，遇到这类问题要么沉默，要么硬爬一条 isa 链出来
 *   （土地是实体，实体是概念…）说成「土地和概念有关系」，那是假话。
 *   所以缺边得单独记：这两者之间为什么不该有关系，以及该改问什么。
 */
export function findAbsence(sl, from, to) {
  const list = (sl.absences && sl.absences.entries) || [];
  return list.find(e => (e.a === from && e.b === to) || (e.a === to && e.b === from)) || null;
}

/**
 * 把「为什么没有」和「该改问什么」说成人话。
 *
 * 最要紧的是别把「没有」说成无条件的。理论结论都带定义前提 ——
 *   马克思说「土地没有价值」，前提是「价值」取「凝结的劳动」。
 *   不写这个前提，读者会以为自己问的那个「价值」（有用、值钱）也被否了。
 */
export function renderAbsence(G, ab) {
  const out = [];
  // 两种「没有」要分开说。
  //   definition：按定义就没有（自然土地没有价值 —— 价值就是劳动）。义原已经分开，
  //     不需要再写「取哪个义项」，写了反而是拿解释层补概念层的漏。
  //   theory：某个理论框架里的结论（机器不创造价值），必须写清前提。
  let head;
  if (ab.basis === 'definition') head = '按定义就没有：';
  else if (ab.sense) head = `这里没有直接关系 —— 前提是${ab.sense}。`;
  else head = '这里本来就没有直接关系。';
  out.push(head + ab.why);
  if (ab.contrast) out.push(`换个义项：${ab.contrast}`);
  const alt = (ab.instead || []).filter(x => x !== ab.a && x !== ab.b);
  if (alt.length >= 2) {
    const p = findPath(G, alt[0], alt[alt.length - 1], 4);
    if (p && p.length) out.push(`该走的是：${renderPath(G, p)}。`);
  }
  return out.join('\n   ');
}

/** 把路径说成人话。「利润是剩余价值的转化形式，剩余价值由剩余劳动创造」 */
export function renderPath(G, path) {
  if (!path || !path.length) return '';
  return path.map(s => {
    const A = G.zh(s.from), B = G.zh(s.to);
    const as = s.as ? G.zh(s.as) : '';
    switch (s.rel) {
      case 'isa': {
        // 概念的 up 里挂了学科（固定资本 up 政治经济学），语义是「属于该学科」不是「是一种」。
        //   说「固定资本是政治经济学」是假话 —— 固定资本是政治经济学里的一个概念。
        const isField = /^(political_economy|concept_frame|philosophy|science|art|human_affairs)\|/.test(s.fwd ? s.to : s.from);
        if (isField) return s.fwd ? `${A}属于${B}范畴` : `${A}涵盖${B}`;
        return s.fwd ? `${A}是${B}` : `${A}包含${B}`;
      }
      case 'partof':     return s.fwd ? `${A}是${B}的一部分` : `${A}由${B}组成`;
      case 'createdby':  return s.fwd ? `${A}由${B}创造` : `${A}创造了${B}`;
      case 'carries':    return s.fwd ? `${A}是${B}的${as}` : `${A}的${as}是${B}`;
      // 反向用动词「转化为」，不用「…的转化形式是…」——
      //   后者主语倒了，读者要自己倒回去才知道谁变成谁。
      // 边建成「本体 → 形式」以后，正向是派生、反向是回溯：
      //   正向（本体→形式）：剩余价值转化为利润
      //   反向（形式→本体）：利润是剩余价值的转化形式
      case 'transforms': return s.fwd ? `${A}转化为${B}` : `${A}是${B}的${as}`;
      // 反向也保持主语是链条上先出现的那个 —— 「剩余价值来自剩余劳动」，
      //   不是「剩余劳动产生剩余价值」。后一种说法主语跳了，读者要自己倒回去。
      case 'produces':   return s.fwd ? `${A}产生${B}` : `${A}来自${B}`;
      case 'determines': return s.fwd ? `${A}决定${B}` : `${A}取决于${B}`;
      case 'limits':     return s.fwd ? `${A}压低${B}` : `${A}受${B}压低`;
      default:           return `${A}-${B}`;
    }
  }).join('，');
}


/* ==========================================================================
 * 第 2 级：干预
 *
 * 第 1 级问的是「X 和 Y 有没有关系」，第 2 级问的是「动 X，Y 会不会跟着动」。
 *   这两件事在有混杂因子时不一样：
 *
 *        Z
 *       ↙ ↘
 *      X → Y
 *
 *   观察上 X 和 Y 强相关，可 Z 同时影响两者 —— 拿掉 Z 之后 X 和 Y 就没关系了。
 *   只做路径查找的系统答不出这个区别，因为它爬的 X→Y 那条路根本不是真的。
 *
 * 图方法（Pearl 的 do-calculus 第一步）：do(X) 等于把 X 的所有入边砍掉，
 *   保留出边。砍完的图上如果 X 到 Y 还有路，那这条就是 X 真正的作用路径；
 *   如果路没了，原来的相关全部来自后门。
 * ========================================================================== */

/**
 * do(X)：切断 X 的全部入边，保留出边，返回新图（不改原图）。
 *
 * 图是双向存的，一条边在两边各有一份：
 *   父节点那边是 { to: X, fwd: true }，X 这边是 { fwd: false }。
 *   两边都得删，只删一边等于砍了半条。
 */
export function doGraph(G, X) {
  const g = new Map();
  const cut = [];
  for (const [k, es] of G.g) {
    const keep = [];
    for (const e of es) {
      // X 自己的反向边 —— 指向它的父节点，这是入边
      if (k === X && e.fwd === false) { cut.push({ from: e.to, to: X, rel: e.rel }); continue; }
      // 别的节点指向 X 的正向边 —— 同一批入边的另一半
      if (e.to === X && e.fwd === true) continue;
      keep.push(e);
    }
    if (keep.length) g.set(k, keep);
  }
  return { ...G, g, cut };
}

/**
 * 干预效应：do(X) 之后，Y 还受不受 X 影响。
 *
 * 三种结果，对应三种完全不同的话：
 *   direct    原图有路、砍完还有路 —— Y 是 X 的下游，动 X 会动 Y
 *   confound  原图有路、砍完没路 —— 原来的相关全来自后门，动 X 不会动 Y
 *   none      原图就没路 —— 本来没关系，问的不是因果
 *
 * 还有一个 confound 的变体：砍完还有路，但另外还有后门 ——
 *   那就是「有真效应，但观察到的相关被混杂放大了」，要分开说。
 */
export function doEffect(G, X, Y, maxHops = 5) {
  if (!X || !Y || X === Y) return null;
  const p0 = findPath(G, X, Y, maxHops);
  const G2 = doGraph(G, X);
  const p1 = findPath(G2, X, Y, maxHops);
  const bd = backdoor(G, X, Y, maxHops);
  if (p1 && p1.length) {
    return { kind: p0 && p0.length ? 'direct' : 'direct', X, Y, path: p1, cut: G2.cut, backdoor: bd };
  }
  if (p0 && p0.length) {
    return { kind: 'confound', X, Y, observed: p0, cut: G2.cut, backdoor: bd };
  }
  return { kind: 'none', X, Y, cut: G2.cut, backdoor: bd };
}

/**
 * 后门路径：X 和 Y 的共同祖先。
 *
 * 有共同祖先就意味着存在一条 X ← Z → Y 的路，这条路不经过 X 的出边，
 *   所以观察到的 X-Y 相关里混了 Z 的贡献。干预 X 时这条路必须断，
 *   不然算出来的不是 X 的效应。
 *
 * 只往上爬 3 跳 —— 再远就不是共同原因，是同一个文明里什么都有关系。
 */
export function backdoor(G, X, Y, maxHops = 3) {
  const up = (n, max) => {
    const seen = new Set(), q = [[n, 0]], out = [];
    while (q.length) {
      const [cur, d] = q.shift();
      if (d >= max) continue;
      for (const e of (G.g.get(cur) || [])) {
        // 只走反向 —— 反向边指向父节点（造成它的东西）
        if (e.fwd) continue;
        if (seen.has(e.to)) continue;
        seen.add(e.to);
        out.push(e.to);
        q.push([e.to, d + 1]);
      }
    }
    return out;
  };
  const ax = up(X, maxHops), ay = new Set(up(Y, maxHops));
  const common = ax.filter(z => ay.has(z));
  return common.map(z => ({ z, toX: findPath(G, z, X, maxHops), toY: findPath(G, z, Y, maxHops) }));
}

/**
 * 反事实的骨架：X 是不是 Y 的必要条件。
 *
 * 反事实和干预问的不是同一件事：
 *   干预   现在动 X，Y 会怎样                          往后看，算的是效应
 *   反事实 已经知道 Y 发生了，如果 X 没发生，Y 还会不会发生   往前溯，算的是支撑
 *
 * 系统没有函数形式、没有外生变量，答不出「Y 会变成多少」。
 * 但能答定性的一问：Y 的所有来源是不是都要过 X。
 *   全要过     → X 必要，没 X 就没 Y
 *   有一条不过 → X 不必要，把那条替代来源指出来
 *
 * 等价节点必须合并算。图上「工人」「员工」是两个节点，
 *   但它们是同一经济位置的两种说法（一个阶级分析的叫法，一个组织成员的叫法），
 *   不合并就会误判「还有一个来源」，把「工人不劳动，剩余价值还在」推出来 ——
 *   而那句话在马克思框架里是错的。
 */
/** 反向邻接表：谁是谁的父。只看正向边 —— 反向边说的是「我来自谁」，不是「谁供给我」。 */
function parentsOf(G) {
  const P = new Map();
  for (const [k, es] of G.g) for (const e of es) {
    if (!e.fwd) continue;
    if (!P.has(e.to)) P.set(e.to, []);
    P.get(e.to).push(k);
  }
  return P;
}

/**
 * Y 的源头集合 —— 一路往上爬，爬到没有父节点的那些。
 *
 * 这才是「Y 靠什么撑着」的正确问法。
 *   之前用「谁到得了 Y」来找替代来源，错在两头：
 *     起点可能是 Y 的下游（资本到得了剩余价值，可资本是剩余价值变来的，不是来源）
 *     起点也可能是 X 自己的下游（劳动力 → 剩余劳动 → 剩余价值 是原来那条路自己）
 *   往上爬到根，就绕开了这两个坑。
 */
function rootsOf(G, Y, maxHops = 8, P = null) {
  const par = P || parentsOf(G);
  const roots = new Set();
  const seen = new Set([Y]);
  const q = [[Y, 0]];
  while (q.length) {
    const [n, d] = q.shift();
    const ps = par.get(n) || [];
    // 没父节点了 → 这是源头。爬得太远也停，免得一路爬到「概念」那种顶层。
    if (!ps.length || d >= maxHops) { roots.add(n); continue; }
    for (const k of ps) if (!seen.has(k)) { seen.add(k); q.push([k, d + 1]); }
  }
  return roots;
}

export function necessity(G, X, Y, opt = {}) {
  if (!X || !Y || X === Y) return null;
  const maxHops = opt.maxHops || 8;
  const eqOf = opt.equiv || (() => []);
  const same = new Set([X, ...((eqOf(X)) || [])]);

  // 来源关系 —— 谁产生谁、谁是谁的载体。
  //   isa 不算：分类树上有七千条边，「概念」到任何一个概念都有路。
  //   把它当来源，任何 X 都不会是必要条件 —— 砍掉谁，「概念」都还在旁边接着供。
  //   partof 算：零件断了整机也就没了，那是真来源。
  const SRC = new Set(['produces', 'limits', 'determines', 'converts',
                       'transforms', 'carries', 'createdby', 'partof']);
  // carries 是解读关系，多数不是来源。
  //   「工人是剩余价值的承担者」—— 承担不是产生。剩余价值是剩余劳动生产的，
  //   工人只是它落脚的实体。把这条当独立来源，砍掉「劳动力→剩余劳动」以后，
  //   会顺着「工人→剩余价值」这条 carries 直达，误判成「还剩工人这个来源」。
  //   但「工人是劳动力的出卖者」是来源 —— 出卖者提供劳动力，那是真供给。
  //   按角色词分：提供类（出卖者/载体/所有者）算，承载类（承担者/人格化/中介）不算。
  const CARRY_PROVIDE = /^role_(seller|carrier|owner|source|holder)/;
  const onlySrc = es => es.filter(e => {
    if (!SRC.has(e.rel)) return false;
    if (e.rel === 'carries') return CARRY_PROVIDE.test(String(e.as || ''));
    return true;
  });
  const Gs = { ...G, g: new Map([...G.g].map(([k, es]) => [k, onlySrc(es)])) };

  const orig = findPath(Gs, X, Y, maxHops);
  if (!orig || !orig.length) return { kind: 'none', X, Y };

  const P0 = parentsOf(Gs);
  const roots0 = rootsOf(Gs, Y, maxHops, P0);

  // 砍掉 X 和它等价节点的全部出边。等价节点是同一件事的另一种叫法，
  //   断一个等于断全部 —— 只砍 X 自己，等于假设「换个叫法就还有另一个来源」。
  // 与节点的边跟着一起断：X 不在了，那些要求 X 在场的边也不成立。
  //   正反两面都要过这个检查 —— 它们说的是同一件事的两句话。
  const g = new Map();
  for (const [k, es] of Gs.g) {
    g.set(k, es.filter(e => {
      if (same.has(k) && e.fwd === true) return false;
      if (same.has(e.to) && e.fwd === false) return false;
      if (e.req && e.req.some(r => same.has(r))) return false;
      return true;
    }));
  }
  const G2 = { ...Gs, g };
  const roots1 = rootsOf(G2, Y, maxHops);

  // 砍完还剩的真源头 —— 必须是原图里就存在的源，不能是砍出来的断口。
  //   砍掉「工人→劳动力」以后，「劳动力」也成了没有父节点的节点，
  //   可它不是源头，是断口。把断口当源头，就会答「还有员工这条路」。
  const alive = [...roots1].filter(r => roots0.has(r) && !same.has(r))
    .map(r => ({ root: r, path: findPath(G2, r, Y, maxHops) }))
    .filter(a => a.path && a.path.length)
    .sort((a, b) => a.path.length - b.path.length);
  const dead = [...roots0].filter(r => same.has(r) || !roots1.has(r));

  if (!alive.length) {
    return { kind: 'necessary', X, Y, path: orig, same: [...same],
             roots: [...roots0], dead, G: Gs };
  }
  return { kind: 'substitute', X, Y, path: orig, same: [...same],
           roots: [...roots0], dead, alive, G: Gs };
}

/** 把干预结果说成人话。 */
export function renderDo(G, r) {
  if (!r) return '';
  const X = G.zh(r.X), Y = G.zh(r.Y);
  const cutTxt = (r.cut || []).map(c => `${G.zh(c.from)}→${X}`).slice(0, 4).join('、');
  const bdTxt = (r.backdoor || []).map(b => G.zh(b.z)).slice(0, 3).join('、');
  if (r.kind === 'direct') {
    // 方向要看路径上的关系类型：produces/determines 同向，limits 反向。
    //   只说「跟着动」等于把「利率高投资少」说成「利率高投资多」，意思正好反了。
    const rev = (r.path || []).some(e => e.rel === 'limits');
    const head = rev ? `动${X}，${Y}会往反方向动。` : `动${X}，${Y}会跟着动。`;
    const out = [head, `路径：${renderPath(G, r.path)}。`];
    if (r.cut && r.cut.length) out.push(`切断的入边：${cutTxt}。`);
    // 后门是干预前的诊断，不是干预后的残留 —— do(X) 一砍入边，这些路径就断了。
    //   说「另有共同原因」会让读者以为干预之后相关还在，那是没做 do 的读法。
    if (bdTxt) out.push(`干预前${X}和${Y}有共同原因（${bdTxt}），那些路径随入边一起断了 —— 上面这条是真效应，不是相关。`);
    return out.join('\n   ');
  }
  if (r.kind === 'confound') {
    const out = [`动${X}，${Y}不会跟着动。`];
    out.push(`图上看着有关系（${renderPath(G, r.observed)}），可切断入边之后就没了 —— 这条相关全部来自共同原因。`);
    if (bdTxt) out.push(`共同原因：${bdTxt}。`);
    return out.join('\n   ');
  }
  return `图上没有${X}到${Y}的路 —— 这两者之间本来就没有因果关系，谈不上动一个另一个跟着动。`;
}

/**
 * 谱系：X 是从哪长出来的。
 *
 * 和 necessity 是两种问法，别混：
 *   necessity 问「砍掉 X，Y 还在不在」—— 那是反事实，要的是逻辑因果。
 *   lineage   问「X 从哪来」        —— 那是溯源，要的是历史催生。
 * 前者能问「如果土地不是私有的」，后者不能问「如果没人证第五公设」——
 *   非欧几何不依赖谁先想到它。所以 spawns 不进主图，也不进 SRC。
 *
 * 为什么要单独一张图而不是往 g 里加边：
 *   g 是 findPath 的地盘，问「几何和代数什么关系」时会走最短路；
 *   要是 spawns 也在里面，答案会绕成「几何→解析几何→微积分→…」，
 *   那是谱系不是关系。两张图各管各的，谁也不污染谁。
 *
 * 合并同源分叉：「几何→解析几何→…」和「代数→解析几何→…」不是两条来路，
 *   是一条来路的两个起点 —— 解析几何本来就要求两者都在。
 *   不合并的话拓扑学会列出六条，其中一半是同一条说了两遍。
 */
export function lineage(G, X, opt = {}) {
  const lin = G.lin;
  if (!lin || !lin.has(X)) return { kind: 'none', X };
  const maxHops = opt.maxHops || 12;

  const back = new Map(), fwd = new Map();
  for (const [k, es] of lin) {
    if (!fwd.has(k)) fwd.set(k, []);
    for (const e of es) {
      if (e.rel !== 'spawns') continue;
      fwd.get(k).push(e);
      if (!back.has(e.to)) back.set(e.to, []);
      back.get(e.to).push(e);
    }
  }

  // 往上爬到根。seen 防环 —— 数据层已经保证 spawns 无环，但数据是人写的，
  //   下一版加了边未必还无环，这里不能靠它。
  //   acc 是「从 X 往上爬」的顺序，push 时要倒过来 —— 谱系是从根说到 X 的，
  //   不倒的话输出成「拓扑学 → 七桥 → 几何」，方向正好反了；
  //   而且合并逻辑靠 slice(1) 去掉起点，起点在尾巴上就合并不起来。
  const paths = [];
  const walk = (n, acc, seen) => {
    const ps = (back.get(n) || []).filter(e => !seen.has(e.from));
    if (!ps.length || acc.length >= maxHops) { paths.push([...acc, n].reverse()); return; }
    for (const e of ps) walk(e.from, [...acc, n], new Set([...seen, n]));
  };
  walk(X, [], new Set([X]));

  // 合并：去掉第一个节点后尾巴相同 → 同一条来路的不同起点
  const groups = new Map();
  for (const p of paths.sort((a, b) => a.length - b.length)) {
    const tail = p.slice(1).join('>');
    if (!groups.has(tail)) groups.set(tail, { heads: [], path: p });
    groups.get(tail).heads.push(p[0]);
  }
  const merged = [...groups.values()]
    .map(g => ({ heads: [...new Set(g.heads)], path: g.path }))
    .sort((a, b) => a.path.length - b.path.length);

  // 直接上游 / 直接下游，各带 why —— 说人话要用
  const up = (back.get(X) || []).map(e => ({ node: e.from, why: e.why }));
  const down = (fwd.get(X) || []).map(e => ({ node: e.to, why: e.why }));

  // 重塑是另一回事：X 被谁改写过，X 改写谁。不进溯源，但要说。
  const reshapedBy = [], reshapedOf = [];
  for (const [k, es] of lin) {
    for (const e of es) {
      if (e.rel !== 'reshapes') continue;
      if (e.to === X) reshapedBy.push({ node: k, why: e.why });
      if (e.from === X) reshapedOf.push({ node: e.to, why: e.why });
    }
  }

  return { kind: 'lineage', X, paths, merged, up, down, reshapedBy, reshapedOf };
}

/**
 * 归属：X 算哪一科。
 *
 * 和 lineage 是两回事 ——
 *   谱系回答「从哪来」（历史催生），归属回答「算哪一科」（分类位置）。
 *   「求导从哪来」是数学分析严格化的产物；「求导属于哪一科」是数学分析。
 *   两条问题看着像，答案碰巧也一样，但走的是两张表。
 *
 * 数据不用另建：每个数学概念的 up 链最终都通到 math_object，
 *   路上第一个「分科」节点就是答案。分科清单取自谱系图的 kind=branch。
 *   所以这里只需要爬 up 链，不需要人工标归属边。
 *
 * 为什么不取路径最后一个（离 math_object 最近的）：
 *   matrix 的 up 是 linear_algebra，linear_algebra 的 up 是 algebra。
 *   取最后一个会答「代数」—— 没错，但不如「线性代数」准。
 *   取第一个命中的分科节点，答案最贴切。
 */
export function branchOf(G, X, opt = {}) {
  const ML = (opt.mathLineage || {}).nodes || {};
  const S = opt.sememes || {};
  const isBranch = k => !!(ML[k] && ML[k].kind === 'branch');

  // 〇、先查 belong 层
  //   up 是单一继承，只能走一条链。质数的 up 走数系（正整数→…→复数→数→抽象性），
  //   学科归属根本没地方放。belong 就是补这一层的：只写确定无争议的归属。
  const BL = (opt.mathLineage || {}).belong || {};
  const direct = BL[X];
  // cross：跨分支的基础概念。「数」不专属任何一科 —— 数论管整数、分析管实数复数、
  //   代数管数上的运算结构。硬归哪一科都是削足适履，得单独说。
  if (direct && direct.cross) {
    return { kind: 'branch', X, branch: null, path: [X], alts: [], self: false,
             cross: true, why: direct.why, via: 'belong' };
  }
  if (direct && isBranch(direct.branch)) {
    return {
      kind: 'branch', X, branch: direct.branch, path: [X, direct.branch],
      alts: direct.alts || [], self: false, via: 'belong', why: direct.why,
    };
  }

  // 一、沿 up 链往上爬，第一个分科节点就是答案
  const fromUp = (x) => {
    if (!S[x]) return null;
    const paths = [];
    const walk = (k, path, seen) => {
      if (seen.has(k)) return;
      if (isBranch(k)) { paths.push([...path, k]); return; }
      // 爬到某个节点，它自己不是分科，但 belong 表给了归属 —— 到这儿就到了。
      //   几何这条 up 链在 shape|图形 之后被压平成 geometric_object → math_object，
      //   中间一个 kind=branch 的节点都没有；光靠 isBranch 判，勾股定理永远爬不到几何。
      //   数据早在 belong 里，缺的是爬到那一层时回头看一眼。
      const bl = BL[k];
      if (bl && bl.cross) { paths.push([...path, k]); return; }
      if (bl && bl.branch && isBranch(bl.branch)) { paths.push([...path, k, bl.branch]); return; }
      const e = S[k];
      const ups = e ? (Array.isArray(e.up) ? e.up : (e.up ? [e.up] : [])) : [];
      for (const u of ups) {
        if (u === 'math_object|数学对象') continue;
        walk(u, [...path, k], new Set([...seen, k]));
      }
    };
    walk(x, [], new Set());
    if (!paths.length) return null;
    paths.sort((a, b) => a.length - b.length);
    const best = paths[0];
    const B = best[best.length - 1];
    // 多条 up 链可能通到同一科 —— 勾股定理既从三角形那条爬到几何，
    //   也从几何对象那条爬到几何。主答案已经说了几何，再列一遍
    //   「另有说法归几何」是自说自话。去重，并且剔掉主答案本身。
    const altSeen = new Set([B]);
    const alts = [];
    for (const p of paths.slice(1)) {
      const b = p[p.length - 1];
      if (altSeen.has(b)) continue;
      altSeen.add(b);
      alts.push(b);
      if (alts.length >= 3) break;
    }
    return {
      kind: 'branch', X: x,
      branch: B,
      path: best,
      alts: alts,
      self: best.length === 1,
    };
  };

  const r1 = fromUp(X);
  if (r1) return r1;

  // 二、up 链走不通时的兜底：X 可能是谱系图里的历史节点
  //   「微积分属于哪个分支」—— 义原库没有 calculus 这个数学概念节点，
  //   pick 落到 knowledge|知识。但谱系图里有 hist_calculus|微积分，
  //   它 spawns 出了数学分析。历史节点问「算哪一科」，答案就是它催生出的分科。
  const lin = G && G.lin;
  if (!lin) return null;
  const cn = x => (ML[x] && ML[x].cn) || (S[x] && S[x].zh) || String(x).split('|')[1] || '';
  let hit = null;
  if (ML[X] && ML[X].kind !== 'branch') hit = X;
  if (!hit) {
    const probe = (ML[X] && ML[X].cn) || (S[X] && S[X].zh)
      || (String(X).includes('|') ? String(X).split('|')[1] : String(X));
    hit = Object.keys(ML).find(k => ML[k].kind !== 'branch' && ML[k].cn === probe)
      // 「七桥问题」对不上「哥尼斯堡七桥问题」—— 口语会说短名，允许 cn 包含 probe。
      //   长度卡 3 以上：「数学」「问题」这类两字词会误命中一大片。
      || Object.keys(ML).find(k => ML[k].kind !== 'branch'
           && ML[k].cn && probe.length >= 3 && ML[k].cn.includes(probe))
      || null;
  }
  if (!hit) return null;

  const fwd = new Map();
  for (const [k, es] of lin) {
    for (const e of es) {
      if (e.rel !== 'spawns') continue;
      if (!fwd.has(k)) fwd.set(k, []);
      fwd.get(k).push(e.to);
    }
  }
  const q = [[hit, [hit]]];
  const seen = new Set([hit]);
  const found = [];
  let floor = Infinity;
  while (q.length) {
    const [n, path] = q.shift();
    if (path.length > floor) break;               // 更远的不看了
    if (path.length > 1 && isBranch(n)) {
      found.push({ branch: n, path });
      floor = path.length;
      continue;
    }
    for (const t of (fwd.get(n) || [])) {
      if (seen.has(t)) continue;
      seen.add(t);
      q.push([t, [...path, t]]);
    }
  }
  if (!found.length) return null;
  // 七桥问题同时催生了图论和拓扑学 —— 两个都是真的，不该只报一个
  return {
    kind: 'branch', X, branch: found[0].branch, path: found[0].path,
    alts: found.slice(1).map(f => f.branch), self: false, via: 'lineage',
  };
}

/**
 * 跨领域：物理对象和数学对象之间的接点。
 *
 * 和 branchOf 是两回事 ——
 *   归属问「算哪一科」，跨领域问「两边怎么接上」。
 *   简谐运动没有数学分科归属（它不是数学概念），但它和余弦、微分方程各有一处接点。
 *   拿 branchOf 去问，只会答「不在分科表里」—— 那是真话，但不是答案。
 *
 * 和 lineage 也是两回事 ——
 *   lineage 在数学内部爬 spawns，说的是「这门分科怎么长出来的」。
 *   物理在 math_lineage 里一个节点都没有，爬不到。跨领域要另走这张表。
 *
 * 方向不写死：物理问「用什么数学」、数学问「被什么物理用」，同一批边两头都能走。
 */
export function crossOf(G, X, opt = {}) {
  const CI = ((opt.crossIndex || {}).links) || [];
  if (!CI.length) return null;
  const S = opt.sememes || {};
  const zhOf = k => (S[k] && S[k].zh) || String(k).split('|')[1] || String(k);

  const hit = [];
  for (const l of CI) {
    if (l.phys === X) hit.push({ l, dir: 'phys' });
    else if (l.math === X) hit.push({ l, dir: 'math' });
  }
  // ID 对不上就按中文名再找一遍 —— 两张表各用各的命名，直接拿 pick 去比必然落空。
  if (!hit.length) {
    const probe = zhOf(X);
    if (probe) {
      for (const l of CI) {
        if (zhOf(l.phys) === probe) hit.push({ l, dir: 'phys' });
        else if (zhOf(l.math) === probe) hit.push({ l, dir: 'math' });
      }
    }
  }
  if (!hit.length) return null;

  const links = hit.map(({ l, dir }) => ({
    dir,
    phys: l.phys, math: l.math, rel: l.rel,
    phys_side: l.phys_side, math_side: l.math_side,
    why: l.why, source: l.source,
    other: dir === 'phys' ? l.math : l.phys,
  }));
  return { kind: 'cross', X, side: links[0].dir, links };
}

/**
 * 物理符号 → 中文量名。
 *
 * 法则的 symbols 里只有符号（a、v、t），问句说的是中文（加速度、速度、时间）。
 * 两边对不上，问「位移和时间什么关系」就落不了地 —— 不是知识没有，是名字对不上。
 * 这是通用约定，不是某道题的答案：换哪道题，a 还是加速度。
 */
export const SYM_ZH = {
  m: '质量', M: '天体质量', a: '加速度', v: '速度', v0: '初速度',
  v1: '速度', v2: '速度', u1: '碰后速度', u2: '碰后速度',
  t: '时间', x: '位移', y: '位移', s: '路程', d: '距离',
  F: '力', f: '摩擦力', N: '支持力', W: '功', P: '功率',
  Ek: '动能', Ep: '势能', p: '动量', I: '冲量',
  k: '劲度系数', μ: '动摩擦因数', θ: '角度', α: '角加速度',
  ω: '角速度', 'ω₀': '角速度', T: '周期', r: '半径', R: '半径',
  L: '摆长', g: '重力加速度', h: '高度', G: '引力常量',
  a_n: '向心加速度', f_max: '最大静摩擦力', v_avg: '平均速度',
  Fgx: '重力沿斜面的分量',
};

// 符号在式子里要整词匹配 —— v 不能吃掉 v0 里的那个 v。
function hasSym(form, sy) {
  const esc = sy.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[^A-Za-z0-9_])${esc}($|[^A-Za-z0-9_])`).test(form);
}

/**
 * 物理的数学形式 —— 一条法则的关系式落在哪一类数学结构上。
 *
 * 为什么要有这一层：
 *   物理不是一堆概念，是「几个属性之间的数学关系」。
 *   加速度、速度、时间、位移这四个量本身不含数学，
 *   含数学的是 v=v0+at 这个关系 —— 它对 t 是一次式。
 *   所以桥不该建在「简谐运动 ↔ 余弦」上（概念对概念，只能并置），
 *   该建在「phys_shm_x_t 的 x=A*cos(ωt) ↔ 余弦」上（关系对结构，能算）。
 *
 * 三个方向都能走：
 *   给法则     → 它自己的 math_form
 *   给物理概念 → 它名下所有法则各自的 math_form（一个概念可以有多条法则）
 *   给数学结构 → 反查哪些法则用它（余弦 ← phys_shm_x_t）
 *
 * 一个概念有几条法则，就有几个数学落点 —— 这正是「属性之间的数学关系」的意思：
 *   简谐运动有两条法则，一条是余弦（位移随时间），一条是微分方程（加速度随位移），
 *   这不是两个接点，是同一件事的两种写法。
 */
export function mathFormOf(G, X, opt = {}) {
  const S = opt.sememes || {};
  const zhOf = k => (S[k] && S[k].zh) || String(k).split('|')[1] || String(k);
  const isLaw = e => !!(e && e.for_calc && String(e.for_calc).startsWith('phys_'));
  const upsOf = e => (Array.isArray(e.up) ? e.up : (e.up ? [e.up] : []));
  // 法则的 up 里混着「适用域」这类登记信息，不是物理父类，报出来是噪声。
  const NOISE = new Set(['applicability_domain|适用域']);

  // 解析 X —— 可能是法则 key、概念 key，也可能只是一串中文名。
  let target = null;
  if (S[X]) target = X;
  else {
    const probe = zhOf(X);
    if (probe) for (const k in S) if (S[k] && S[k].zh === probe) { target = k; break; }
  }
  if (!target) return null;
  const eT = S[target];

  // 一、X 自己是法则 —— 直接报它的关系式和数学结构。
  if (isLaw(eT)) {
    if (!eT.math_form) return null;
    return {
      kind: 'mathform', X: target, self: true, dir: 'law',
      rows: [{ law: target, form: eT.form, math: eT.math_form, mathZh: zhOf(eT.math_form) }],
    };
  }

  // 二、X 是物理概念 —— 把名下所有法则的数学结构一起报。
  let rows = [];
  for (const k in S) {
    const e = S[k];
    if (!isLaw(e) || !e.math_form) continue;
    if (upsOf(e).includes(target)) {
      rows.push({ law: k, form: e.form, math: e.math_form, mathZh: zhOf(e.math_form) });
    }
  }
  // 「匀变速直线运动的位移和时间」—— 主语是「匀变速直线运动」，
  //   后面「位移和时间」指定要哪两个量之间的关系。先把 rows 按量过滤再报。
  //   不过滤的话会答出 v=v0+at（不含位移），那不是问的东西。
  if (rows.length && opt.qty && opt.qty.length) {
    const keep = rows.filter(r => opt.qty.every(q => {
      const ss = Object.keys(SYM_ZH).filter(sy => SYM_ZH[sy] === q);
      if (!ss.length) return true;           // 认不出的量不参与过滤
      return ss.some(sy => hasSym(r.form, sy));
    }));
    if (keep.length) rows = keep;
  }
  if (rows.length) return { kind: 'mathform', X: target, self: false, dir: 'concept', rows };

  // 三、X 是数学结构 —— 反查谁在用。
  //   注意要排在概念之后：一个词可能既是数学结构、又被物理概念同名借用，
  //   先问「它名下有没有法则」更贴近问法意图。
  const back = [];
  for (const k in S) {
    const e = S[k];
    if (!isLaw(e) || e.math_form !== target) continue;
    back.push({ law: k, form: e.form, phys: upsOf(e).filter(u => !NOISE.has(u)) });
  }
  if (back.length) return { kind: 'mathform', X: target, self: true, dir: 'math', rows: back };
  return null;
}

/**
 * 力学 38 条法则，数学结构一共几类。
 *
 * 这个统计本身就是答案：看着是 38 条互不相干的定律，
 * 数学上只有 11 类，而且正比 + 二次 + 一次三类就占了六成。
 * 「物理定律很多」是个错觉 —— 换的只是量的名字，不是关系的形状。
 */
export function formCensus(opt = {}) {
  const S = opt.sememes || {};
  const zhOf = k => (S[k] && S[k].zh) || String(k).split('|')[1] || String(k);
  const cnt = {};
  let total = 0;
  for (const k in S) {
    const e = S[k];
    if (!e || !e.math_form) continue;
    if (!e.for_calc || !String(e.for_calc).startsWith('phys_')) continue;
    cnt[e.math_form] = (cnt[e.math_form] || 0) + 1;
    total++;
  }
  const rows = Object.entries(cnt)
    .map(([k, v]) => ({ math: k, zh: zhOf(k), n: v }))
    .sort((a, b) => b.n - a.n);
  return { kind: 'census', total, kinds: rows.length, rows };
}

/**
 * 两个义原的区别 —— 走义原自己身上的 vs 字段。
 *
 * 为什么要单独一层：
 *   区别不是分类，也不是因果。「质量和重量有什么区别」既不能靠 isA 判
 *   （它们不是上下位），也不能靠因果（谁不产生谁）。区别是「两个东西在哪一分岔」，
 *   这一分岔必须写在义原身上，否则每次回答都是临时编。
 *
 * 为什么必须有：
 *   质量 m 和重量 Fg 差一个 g 倍。g 一变（月球、高空），同一个物体重量就变，
 *   质量不变。做题时混了，算式全对、结论全错 —— 这类错最难发现，
 *   因为每一步都「有道理」。
 *
 * 同名多义原要挑有 vs 的那个：
 *   「质量」既挂 Quality|质量（品质好坏）也挂 mass|质量（物理质量）。
 *   问区别时挑那个写了 vs 的 —— 写了 vs 说明它自己知道容易被混。
 */
export function contrastOf(G, X, Y, opt = {}) {
  const S = opt.sememes || {};
  const zhOf = k => (S[k] && S[k].zh) || String(k).split('|')[1] || String(k);
  const all = name => {
    if (!name) return [];
    if (S[name]) return [name];
    const probe = zhOf(name);
    const out = [];
    if (probe) for (const k in S) if (S[k] && S[k].zh === probe) out.push(k);
    return out;
  };
  const aC = all(X), bC = all(Y);
  if (!aC.length || !bC.length) return null;

  const hit = (a, b) => {
    const e = S[a];
    if (!e || !e.vs) return null;
    const t = e.vs[b];
    return t ? { from: a, to: b, text: t } : null;
  };
  // 双向都试，两边写了就两边都报 —— 一边说「差在单位」，另一边说「差在随不随位置变」，
  //   是同一个区别的两个说法，合起来才完整。
  const parts = [];
  for (const a of aC) for (const b of bC) {
    const p = hit(a, b);
    if (p && !parts.some(q => q.from === p.from)) parts.push(p);
  }
  if (!parts.length) return null;
  return { kind: 'contrast', A: parts[0].from, B: parts[0].to, parts };
}
