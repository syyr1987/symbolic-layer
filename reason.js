// 义原运算层。
//
// 数据层（loader）解决「词 → 义原」：一个词落在世界的哪些坐标上，候选全给。
// 这一层解决「义原 → 义原 → 语言」：在坐标之间做运算，再把结果转回话。
//
// 分三段：
//   1. 层级运算  isA / lca / disjoint / depth  —— 谁是谁的一种，谁和谁互斥
//   2. 关系运算  rel / relsOf                  —— 谁对谁做了什么（20702 条三元组）
//   3. 句子运算  analyze / say                 —— 一句进来，运算完，一句出去

import { createSemanticLayer } from './loader.js';
import { buildGraph, doEffect, renderDo, necessity } from './chain.js';
import * as leftBrain from './sememe_vector.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createReasoner(opts = {}) {
  const sl = createSemanticLayer(opts);
  const S = sl.sememes || {};

  // 人工补丁：词 → 义原。pick 时优先用它们。
  // HowNet 的 def 里 whole/domain 标的是角色不是本体 ——
  // 「酶」的 def 是 {part|部件:whole={animate|生物}}，意思是「生物的部件」，
  // 本体是 part|部件；可「选最深」那条规则会把 animate|生物 挑出来。
  // 人工挂的 enzyme|酶 才是对的，所以补丁要先于 HowNet 的统计规则。
  let wordFix = {};
  try {
    const sf = JSON.parse(fs.readFileSync(path.join(__dirname, 'lexicon/sememe_fix.json'), 'utf8')).entries || {};
    for (const [w, v] of Object.entries(sf)) {
      if (v && Array.isArray(v.add)) wordFix[w] = v.add;
    }
  } catch (e) {}
  try {
    const lf = JSON.parse(fs.readFileSync(path.join(__dirname, 'core/lexicon_fix.json'), 'utf8')).entries || {};
    for (const [w, v] of Object.entries(lf)) {
      if (Array.isArray(v)) wordFix[w] = (wordFix[w] || []).concat(v);
    }
  } catch (e) {}

  // role 三元组：义原之间的语义关系，{p: 义原, r: 关系, c: 义原, n: 频次}
  let triples = [];
  try {
    const raw = JSON.parse(fs.readFileSync(path.join(__dirname, 'core/sememe_roles.json'), 'utf8'));
    triples = raw.entries || [];
  } catch (e) { /* 没有 role 数据也能跑层级运算 */ }

  // 周期表：极值运算要按原子量比，骨架里得有 mass
  let elements = [];
  try {
    elements = JSON.parse(fs.readFileSync(path.join(__dirname, 'core/periodic_table.json'), 'utf8')).elements || [];
  } catch (e) {}
  for (const el of elements) {
    if (!el.sememe_id) {
      const k = Object.keys(S).find(x => S[x] && S[x].skeleton === 'periodic' && String(S[x].z) === String(el.z));
      if (k) el.sememe_id = k;
    }
  }

  const relIndex = new Map();      // p → [三元组]
  for (const t of triples) {
    if (!relIndex.has(t.p)) relIndex.set(t.p, []);
    relIndex.get(t.p).push(t);
  }

  const zh = k => (S[k] && S[k].zh) || (k ? String(k).split('|')[1] : '') || k;
  // 英文名。中文一个「打」对应 beat / attack / send / mix 好几个动作，
  //   看英文名才分得清是哪个——这是双语义原结构的用处。
  const en = k => (S[k] && S[k].en) || (k ? String(k).split('|')[0] : '') || k;
  const anc = k => sl.sememeAncestors(k);
  const chain = k => sl.sememeChain(k);

  // ============ 1. 层级运算 ============

  /** a 是 b 的一种（a 的祖先里有 b） */
  // 方言别名反查：human|人 → [homo_sapiens|人]
  //   一个词面一个位置，位置可以有多个名字。名字之间不是「候选二选一」，
  //   是同一条链的两种分法：头（根）和尾（具体位置）一致，中间路径不同。
  const aliasIndex = new Map();
  for (const [k, v] of Object.entries(S)) {
    if (!v) continue;
    const alts = [];
    if (v.dialect && typeof v.dialect === 'object') alts.push(...Object.values(v.dialect));
    if (v.alias) alts.push(v.alias);
    for (const a of alts) {
      if (!a || a === k) continue;
      if (!aliasIndex.has(a)) aliasIndex.set(a, []);
      aliasIndex.get(a).push(k);
    }
  }

  /** 同一个位置的其他名字（双向） */
  function aliasesOf(k) {
    const out = new Set();
    const v = S[k];
    if (v) {
      if (v.dialect && typeof v.dialect === 'object') for (const a of Object.values(v.dialect)) if (a && a !== k) out.add(a);
      if (v.alias && v.alias !== k) out.add(v.alias);
    }
    const back = aliasIndex.get(k);
    if (back) for (const a of back) if (a !== k) out.add(a);
    return [...out];
  }

  // ============ 1.5 组合定义（几何图形）============
  //
  // 图形不是义原。义原是边、角、平行、垂直、相等、封闭这些不可再分的最小单位，
  //   图形是它们的组合 —— 「平行四边形」= 四边形 + 两组对边平行。
  // 所以图形不进 up 树，只带 by（由什么构成）。is-a 从条件包含推出：
  //   a 的条件集盖得住 b 的条件集，a 就是 b 的一种。
  //   正方形不用写两条父链 —— 它的条件同时盖住矩形和菱形，两句自然都成立。

  /** 展开成一个完整条件集：sememeId -> { n, only } */
  function shapeConditions(id, guard) {
    const n = S[id];
    if (!n || n.kind !== 'shape') return null;
    if ((guard || 0) > 20) return null;
    const by = n.by || {};
    const out = new Map();
    if (by.extends) {
      const base = shapeConditions(by.extends, (guard || 0) + 1);
      if (base) for (const [k, v] of base) out.set(k, { n: v.n, only: v.only, exact: v.exact });
    }
    for (const a of (by.add || [])) {
      const cur = out.get(a.s) || { n: 0, only: false, exact: false };
      out.set(a.s, {
        n: Math.max(cur.n, a.n || 1),
        only: cur.only || !!a.only,
        exact: cur.exact || !!a.exact,
      });
    }
    return out;
  }

  /** A 的条件盖得住 B 的每一条 */
  function covers(A, B) {
    for (const [k, vb] of B) {
      const va = A.get(k);
      if (!va) return false;
      // 「恰好 n 个」和「至少 n 个」是两回事，混用会把矩形算成三角形。
      //   边数要恰好：四边形四条边，三角形三条边，四条边的不可能是三角形。
      //   性质要至少：三条边相等当然也算两条边相等，所以等边是等腰。
      // 「恰好 n」只能被同样「恰好 n」盖住。
      //   多边形是「至少 3 条边」，三角形是「恰好 3 条边」—— 数量一样，
      //   可「至少 3」比「恰好 3」宽松，盖不住。只比 n 会把多边形判成三角形。
      if (vb.exact) { if (!va.exact || va.n !== vb.n) return false; }
      else if (va.n < vb.n) return false;
      // B 说「恰好 n 个」，A 多出来也不行 —— 梯形要求只有一组对边平行，
      //   平行四边形有两组，就不该被算成梯形。
      if (vb.only && va.n !== vb.n) return false;
    }
    return true;
  }

  /** 沿 extends 走到链上最后一个不是图形定义的节点，交给树的 up 接上去 */
  function shapeRoot(id) {
    let cur = id, g = 0;
    while (S[cur] && S[cur].kind === 'shape' && S[cur].by && S[cur].by.extends && g++ < 20) {
      cur = S[cur].by.extends;
    }
    return cur;
  }

  /** 这条条件是哪个图形加的、当时怎么说的 —— 渲染时用它，比「1个平行」好读 */
  function condOn(id, sememeId) {
    const seen = new Set();
    let cur = id;
    while (cur && !seen.has(cur)) {
      seen.add(cur);
      const n = S[cur];
      if (!n || n.kind !== 'shape') break;
      for (const a of ((n.by && n.by.add) || [])) {
        if (a.s === sememeId && a.on) return a.on;
      }
      cur = (n.by && n.by.extends) || null;
    }
    return null;
  }

  /** 两个图形差在哪：各自多出来的条件 */
  function shapeDiff(a, b) {
    const ca = shapeConditions(a), cb = shapeConditions(b);
    if (!ca || !cb) return null;
    const onlyA = [], onlyB = [], shared = [];
    for (const [k, va] of ca) {
      const vb = cb.get(k);
      if (!vb) onlyA.push({ s: k, n: va.n, zh: zh(k), on: condOn(a, k) });
      else if (va.n > vb.n) onlyA.push({ s: k, n: va.n - vb.n, zh: zh(k), more: true, on: condOn(a, k) });
      else if (va.n < vb.n) onlyB.push({ s: k, n: vb.n - va.n, zh: zh(k), more: true, on: condOn(b, k) });
      else shared.push({ s: k, zh: zh(k), n: va.n });
    }
    for (const [k, vb] of cb) if (!ca.has(k)) onlyB.push({ s: k, n: vb.n, zh: zh(k), on: condOn(b, k) });
    return { onlyA, onlyB, shared };
  }

  /**
   * a 是 b 的一种。
   *
   * 方言不改变头尾，只改中间怎么切：
   *   科学  人 › 灵长目 › 哺乳纲 › 脊索动物门 › 动物界 › …
   *   民间  人 › 动物 › 生物 › …
   * 两条都通到「动物」，只是中间分法不同。所以问「人是动物」两边都能答，
   * 问「人是哺乳动物」只有科学那条能答——但答案依然是「是」，
   * 因为人这个位置就在哺乳纲下面，只是民间那条链没经过它。
   *
   * 走不通自己这条，就走别名那条，合起来才是这个位置的全部上位。
   */
  /* ------------------------------------------------------------------
   * 从 from 走到 to 的一条最短路径，只走 up。
   *
   *   以前 isA 是 anc(a).includes(b) —— 一次把全部祖先捞出来看有没有。
   *   快，但说不出中间经过了谁：答案是「有」，过程是空的。
   *   手写规则系统最要紧的一条是能回答「你怎么得出的」，所以要改成
   *   逐层走，一步一记。BFS 保证拿到的是最短那条，不是随便一条。
   * ------------------------------------------------------------------ */
  function upPath(from, to, cap = 4000) {
    if (from === to) return [from];
    const prev = new Map([[from, null]]);
    const q = [from];
    let head = 0, g = 0;
    // 用 head 指针代替 shift()：shift 每次要把整个数组前移一位，
    //   队列一长就是 O(n²)。指针推进是 O(1)。
    while (head < q.length && g++ < cap) {
      const cur = q[head++];
      const n = S[cur];
      if (!n || !Array.isArray(n.up)) continue;
      for (const u of n.up) {
        if (prev.has(u)) continue;
        prev.set(u, cur);
        if (u === to) {
          const path = [u];
          let x = cur;
          while (x !== null) { path.unshift(x); x = prev.get(x); }
          return path;
        }
        q.push(u);
      }
    }
    return null;
  }

  // 一步是不是「直接父」—— 不是就直接父的，只能是传递出来的。
  const isDirectUp = (x, y) => (((S[x] && S[x].up) || []).includes(y));

  function pushPath(trace, path) {
    if (!trace || !path) return;
    for (let i = 0; i < path.length - 1; i++) {
      trace.push({
        rule: isDirectUp(path[i], path[i + 1]) ? 'R1' : 'R3',
        from: path[i], to: path[i + 1],
      });
    }
  }

  /**
   * a 是 b 的一种。
   *
   * 四条规则，按顺序试。trace 传数组就把用过的规则记进去 ——
   *   这是 handwired 那套最要紧的能力：结论之外，得说得清是怎么来的。
   *
   *   R0  自己包含自己
   *   R1  直接父（a 的 up 里有 b）
   *   R2  领域归属（a 的 field 里有 b）—— 学科不是「一种」，是「属于」
   *   R3  传递（a 走到 b 要经过中间节点）
   *   R4  别名穿透（a 换个名字再看一遍）
   */
  function isA(a, b, trace) {
    if (!a || !b) return null;
    if (a === b) { if (trace) trace.push({ rule: 'R0', from: a, to: b }); return true; }
    // 图形走条件包含，不走父指针。
    //   两边都是图形：看条件盖不盖得住。
    //   只有 a 是图形：沿 extends 走到根，再交给树的 up 往上爬（矩形是形状）。
    const cShapeA = shapeConditions(a);
    if (cShapeA) {
      const cShapeB = shapeConditions(b);
      if (cShapeB) {
        const r = covers(cShapeA, cShapeB);
        if (trace) trace.push({ rule: 'S1', from: a, to: b, how: '条件包含' });
        return r;
      }
      const root = shapeRoot(a);
      if (root === b) { if (trace) trace.push({ rule: 'S1', from: a, to: b, how: 'extends 到根' }); return true; }
      // 学科归属也算一条 —— 「图形是几何」说的是它归几何这门学科管，
      //   不是「图形是几何的一种」。field 不走 up，所以不会被爬成概念。
      const rfld = (S[root] && S[root].field) || [];
      if (rfld.includes(b)) { if (trace) trace.push({ rule: 'S2', from: a, to: b, how: '学科归属' }); return true; }
      if (anc(root).includes(b)) { if (trace) trace.push({ rule: 'S3', from: a, to: b, how: '根再往上' }); return true; }
      return false;
    }
    // 领域归属也算一种上位 —— 「机会成本是微观经济学」说的是它属于这个学科，
    //   不是它属于这个概念的一种。学科标签已经从 up 剥到 field，这里补回来。
    //   注意 field 不参与向上穿透，所以不会顺着学科根爬到 concept|概念。
    const fld = (S[a] && S[a].field) || [];
    if (fld.includes(b)) { if (trace) trace.push({ rule: 'R2', from: a, to: b }); return true; }
    // 要不要过程，是两笔不同的账。
    //   不传 trace：走老路，一次捞全祖先再看有没有 —— 不建路径、不记前驱，
    //     常数小，跟改之前一模一样。
    //   传 trace：走 BFS 逐层，一步一记 —— 慢一点，但拿得到每一步。
    //   代价只落在需要过程的地方，不让所有调用一起背。
    if (trace) {
      const p1 = upPath(a, b);
      if (p1) { pushPath(trace, p1); return true; }
      for (const alt of aliasesOf(a)) {
        if (alt === b) { trace.push({ rule: 'R4', from: a, to: b }); return true; }
        const p2 = upPath(alt, b);
        if (p2) { trace.push({ rule: 'R4', from: a, to: alt }); pushPath(trace, p2); return true; }
      }
      return false;
    }
    if (anc(a).includes(b)) return true;
    for (const alt of aliasesOf(a)) {
      if (alt === b || anc(alt).includes(b)) return true;
    }
    return false;
  }

  /** 最近公共祖先：两条 up 链第一个重合点 */
  function lca(a, b) {
    if (!a || !b) return null;
    // 全父集合，不只看主链。多父节点（接缝、双身份）的主链只有一条，
    //   拿主链求交会把副父那半边的公共祖先全漏掉——比如道德和法律
    //   都挂在 regulation|规矩 下，但道德的主链走品性，主链求交就碰不上。
    const ca = new Set([a, ...anc(a)]);
    const cb = new Set([b, ...anc(b)]);
    let best = null, bd = -1;
    for (const k of ca) {
      if (!cb.has(k)) continue;
      const d = depth(k);
      if (d > bd) { bd = d; best = k; }
    }
    return best;
  }

  /** 互斥：有公共祖先，但谁也不是谁的下位 */
  function disjoint(a, b) {
    if (!a || !b || a === b) return false;
    if (isA(a, b) || isA(b, a)) return false;
    return !!lca(a, b);
  }

  /** 深度：到根的跳数 */
  function depth(k) { return chain(k).length; }

  /** 是否兄弟：同一父节点的不同子 */
  function siblings(a, b) {
    const pa = S[a] && S[a].up, pb = S[b] && S[b].up;
    if (!pa || !pb) return false;
    return pa.some(x => pb.includes(x)) && a !== b && !isA(a, b) && !isA(b, a);
  }

  // ============ 2. 关系运算 ============

  /** a 的全部关系，可按 role 过滤 */
  function relsOf(a, role) {
    const l = relIndex.get(a) || [];
    return role ? l.filter(t => t.r === role) : l;
  }

  /** a 和 b 之间有什么关系，正反都查，按频次排 */
  function rel(a, b) {
    const out = [];
    for (const t of relIndex.get(a) || []) if (t.c === b) out.push({ ...t, dir: 'a→b' });
    for (const t of relIndex.get(b) || []) if (t.c === a) out.push({ ...t, dir: 'b→a' });
    return out.sort((x, y) => y.n - x.n);
  }

  const ROLE_ZH = {
    agent: '施事', patient: '受事', partner: '同伴', location: '处所',
    instrument: '工具', time: '时间', content: '内容', cause: '原因',
    result: '结果', manner: '方式', domain: '领域', whole: '整体',
    modifier: '修饰', belong: '所属', RelateTo: '相关',
  };

  // ============ 3. 消歧 ============

  /**
   * 一个词多个候选时选一个。
   *
   * 不能按「关系数最多」选——越泛的义原关系越多（部件 37163、人 33631），
   * 那条规则必然把「鱼」选成「部件」。要按「越贴这个词越好」选：
   *   ① 义原名就是这个字（fish|鱼 对 鱼）
   *   ② 义原名和词互相包含（取最长的）
   *   ③ 骨架命中（taxonomy / 地理 / 元素 / 朝代 / 数系）
   *   ④ 都没有时取最深最具体的，同深看关系数
   */
  /**
   * 兜底消歧：pick 拿不准时，按句法位置和邻词的现实类别定。
   *
   * 原则是「兜底看上下文语义推理，不看词形」。
   *   一个词在句子里占哪个位置，那个位置在现实中只能放什么：
   *     主语位置放物，不放「事情黄了」这种事件
   *     系词宾语位置放物或属性值，不放动作
   *   位置先定大类，候选里符合这个类的才留下 —— 依据全来自句子。
   *
   * 只在大类筛到唯一时才返回。筛剩多个还定不了，返回 null 让调用方
   *   保留原占位 —— 宁可说不出，也不拿结构深度当语义用。
   */
  function resolveByRole(cands, role, mate) {
    if (!cands || cands.length < 2) return null;
    const kind = k => {
      const c = chain(k);
      if (c.some(x => /^Event\|事件$/.test(x))) return 'event';
      if (c.some(x => /^(AttributeValue\|属性值|ColorValue\|颜色值)$/.test(x))) return 'attr';
      if (c.some(x => /^(entity\|实体|Entity\|万物|Physical\|物质|substance\|物质实体)$/.test(x))) return 'entity';
      return null;
    };
    const want = role === 'pred' ? ['event'] : ['entity', 'attr'];
    const pool = cands.filter(k => want.includes(kind(k)));
    if (pool.length === 1) return pool[0];
    return null;
  }

  /**
   * 系词宾语的歧义收敛。
   *
   * 一个词形对多个义原，是现实里本来就是多个对象（语言歧义分成两个）。
   *   但这句话到底在说哪一个，不该由词形自己定 —— 该由句子里别的词定。
   *   「铜不是黄的」：黄有 7 个候选（事务/从事/失败/淫/姓/非法/黄），
   *   按词形自证会落到「从事」，可铜是物质、物质有颜色，
   *   在这个句法位置上「黄」只能是颜色义。
   * 这是现实约束语言，不是语言约束语言。
   */
  function refineAttrObj(SU, wObj, picked) {
    const r = sl.lookup(wObj.w);
    const cands = (r && r.sememes) || [];
    if (cands.length < 2) return picked;
    // 主语得是具体物质 —— 只有物质才有颜色、硬度、透明度这些可感属性
    const isMat = chain(SU).some(x => /^(substance\|物质实体|material\|材料|mineral\|矿物)$/.test(x));
    if (!isMat) return picked;
    // 义原名同词的优先 —— 最硬的依据，不必再推
    const same = cands.find(x => S[x] && S[x].zh === wObj.w);
    if (same) return same;
    // 否则取落在属性值/颜色值下的候选
    return cands.find(x => chain(x).some(k => /^(AttributeValue\|属性值|ColorValue\|颜色值)$/.test(k))) || picked;
  }

  /**
   * 系词宾语的泛称收敛。
   *
   * 「物」「东西」这类词，词表里跟一堆具体义混着 ——
   *   物：实体/内容/情况/物质；东西：实体/距离/人/位置/万物。
   *   词形自己定不了自己：物被「义原名近词」吸到「物质」（「物质」含「物」字，
   *   可汉语单用的「物」比「物质」泛），东西按兜底词频落到「人」。
   *   可 SU 是商品、生产资料这类社会实体时，宾语单用一个泛称词，
   *   指的就是 entity|实体 —— 它的 plain 写着「实实在在的东西」，正好是这个意思。
   *
   * 只在三件事同时成立时收敛，缺一条不动：
   *   ① 宾语词形自己定不了自己（why 是「近词」「待上下文定」这类猜出来的说法）。
   *      词形能自证的不动 —— 「人是动物」里「动物」义原名同词，那是确定的。
   *   ② 宾语候选里真有 entity|实体 这个根，才谈得上「泛称」这个可能义。
   *   ③ SU 自己的链通到 entity|实体。
   * ③ 是刹车：资本链通到 concept 不通 entity，「资本是物」照样判不是物 ——
   *   那是对的，资本是社会关系，不是货架上那件东西。
   */
  function refineGenericObj(SU, wObj, picked) {
    const why = wObj.why || '';
    if (!/近词|待上下文定|未登录/.test(why)) return picked;
    const cands = wObj.cands || [];
    if (!cands.includes('entity|实体')) return picked;
    if (!chain(SU).includes('entity|实体')) return picked;
    return 'entity|实体';
  }

  function pickCore(word) {
    const r = sl.lookup(word);
    if (!r.sememes || !r.sememes.length) return null;
    if (r.sememes.length === 1) {
      // 「只有一个候选」不等于「这个候选对」。
      //   坐标 → image|图像，就一个候选，可「图像」跟「坐标」不是一个词。
      //   以前这里直接返回，等于把「没得选」当成「选对了」——
      //   于是「坐标是什么」答成了「信息的一种」。
      //   义原名跟这个词一模一样才算确定，否则标 loose，交给上层如实说。
      const s0 = r.sememes[0];
      const same = S[s0] && S[s0].zh === String(word).trim();
      return {
        id: s0,
        why: same
          ? (r.source === 'skeleton' ? '义原名同词（骨架）' : '义原名同词')
          : `唯一候选，但义原名是「${(S[s0] && S[s0].zh) || '?'}」不是这个词`,
        loose: !same,
      };
    }

    const w = String(word).trim();

    // ⓪ 人工挂的义原里，如果 zh 跟这个词一样，就是它。
    //    这是最硬的依据：义原名同词，不需要再推。
    //    「酶 → enzyme|酶」「光合作用 → photosynthesis|光合作用」都走这条。
    //    放在 HowNet 的统计规则前面，因为统计规则会把角色里的义原当本体。
    for (const s0 of (wordFix[w] || [])) {
      if (S[s0] && S[s0].zh === w) return { id: s0, why: '人工挂载·义原名同词' };
    }

    // ① 义原名就是这个词 —— 没有比这更直接的依据。
    //   北京 → Beijing|北京，人 → homo_sapiens|人（骨架排第一，先命中）
    //   必须先于专名规则：不然「北京」会被按「专 + 市」定性成 city|市
    const exact = r.sememes.filter(s => (S[s] && S[s].zh) === w);
    if (exact.length) return { id: exact[0], why: '义原名同词' };

    // ② 专名：候选里有 ProperName|专 时，按后面的类别词定性
    //   玄奘 → 专 + 人  → 人
    //   长安 → 专 + 市  → 市
    if (r.sememes.includes('ProperName|专')) {
      for (const pref of ['human|人', 'city|市', 'place|地方']) {
        if (r.sememes.includes(pref)) return { id: pref, why: '专名定性' };
      }
    }

    // 后缀规则：字面不匹配但语义清楚的一类
    //   教室/图书馆/食堂 → 处所类
    //   老师/作家/学生 → 人
    if (/[室房楼馆厅场院园店堂]$/.test(w)) {
      for (const pref of ['room|房间', 'InstitutePlace|场所', 'place|地方']) {
        if (r.sememes.includes(pref)) return { id: pref, why: '处所后缀' };
      }
    }
    if (/[者员家师生匠手]$/.test(w) && r.sememes.includes('human|人')) {
      return { id: 'human|人', why: '人称后缀' };
    }

    const near = r.sememes.filter(s => {
      const z = (S[s] && S[s].zh) || '';
      return z && (z.includes(w) || w.includes(z));
    });
    if (near.length) {
      // 多字词优先选多字义原：教室 → 房间，不是 教。
      // 单字义原容易是动词或词根，多字词落到它上面基本都错。
      near.sort((a, b) => {
        const za = S[a].zh || '', zb = S[b].zh || '';
        const sa = (za.length === 1 && w.length > 1) ? 1 : 0;
        const sb = (zb.length === 1 && w.length > 1) ? 1 : 0;
        if (sa !== sb) return sa - sb;
        return zb.length - za.length;
      });
      return { id: near[0], why: '义原名近词' };
    }

    const sk = r.sememes.filter(s => S[s] && S[s].skeleton);
    if (sk.length) return { id: sk[0], why: '骨架命中' };

    // 兜底打分：词频优先，深度只做次判。
    //   以前是「选最深」，可深度是绝对数 —— 上层结构一改，整条分支的深度
    //   就跟着涨，底下所有词一起往上跳。把「数量」接到「数」下面之后，
    //   Quantity 分支深了 5，「屋子」就被选成了 NounUnit|名量（一屋子人）。
    //   词频来自语料，不受结构改动影响，比深度稳。
    let best = null, bd = -1, bn = -1;
    for (const s of r.sememes) {
      const d = depth(s);
      const n = (relIndex.get(s) || []).reduce((a, t) => a + t.n, 0);
      if (n > bn || (n === bn && d > bd)) { bd = d; bn = n; best = s; }
    }
    // 兜底：词形自证不出，先给个占位，但必须标出来 ——
    //   「取最深最具体」是拿结构深度猜语义，猜中了是运气。
    //   真正的定夺交给上下文（resolveByRole），这里只负责别返回空。
    return { id: best, why: `最深(${bd})·待上下文定`, loose: true };
  }

  /**
   * 判断节点：右脑选完之后，让左脑看一眼这一带还有谁。
   *
   * 为什么每次都要看，而不是判不了才看：
   *   只在「判不了」时看，等于承认「判得了的时候一定对」。
   *   可右脑判错的时候，恰恰是它最自信的时候 —— 单候选、后缀规则、深度兜底，
   *   每一条都能给出一个读起来通顺、实际答非所问的结果。
   *   左脑在这时候不说话，就永远没机会说话。
   *
   * 为什么不在 pickCore 里面直接调：
   *   pickCore 有七个返回点，每个都插一遍，等于把同一件事写七次。
   *   包一层，判断逻辑不动，只加视野。
   *
   * 分歧不自动改判。
   *   左脑的召回说不出为什么（向量那一层），拿它推翻右脑，
   *   就是用猜测替换判断。分歧要报出来让人看见，不是让机器替人决定。
   */
  function pick(word) {
    const p = pickCore(word);
    if (!p) return p;
    let v = null;
    try { v = leftBrain.viewOf(word, S, { bridge: sl.sememesOfText, sl }); } catch (e) { v = null; }
    // 全库层连线索都没有（既无上位又无共字），不挂 left。
    //   挂个空的 left 等于假装看过 —— 那是比不说更坏的事。
    if (!v || (!v.inScope && !v.hasSay)) return p;
    const pzh = (S[p.id] && S[p.id].zh) || null;
    // 一致 = 右脑选的那个义原，出现在左脑的「这一带」里。
    //   注意比的是中文名，不是 key —— 左脑返回的是 zh，两边得能对上。
    //   例外：右脑选的义原名就是这个词本身（义原名同词）时，一定算一致 ——
    //   左脑的 recall 不召回自己（自己跟自己没有「像不像」），
    //   所以「这一带」里天然没有它。拿这个判分歧，会把选对的判成选错。
    const w = String(word).trim();
    // 一致 = 右脑选的义原落在左脑给的范围里。两条路各有各的判法：
    //   数学层：坐标算出来的「这一带」
    //   全库层：上位链是结构信号（水在「液态」里）；共字是字面信号（公司共「公司」）
    // 两边都比中文名，不比 key。
    // 一致 = 右脑选的义原落在左脑给的范围里。三种来路都算：
    //   义项 root（「老师」→ human|人）
    //   上位链（水在「液态」那条链上）
    //   9 轴的这一带 / 词形共字
    // 不按 mode 分叉 —— 分区是左脑内部的事，右脑只关心对不对得上。
    const agree = pzh === w
      || (v.up || []).includes(pzh)
      || (v.senses || []).some(s => s.rootZh === pzh || s.zh === pzh || (s.chain || []).includes(pzh))
      || (v.near || []).some(x => x.zh === pzh);
    return {
      ...p,
      left: {
        mode: v.mode,
        zone: v.zone || null,
        cls: v.cls,
        axis: v.axis,
        value: v.value,
        senses: v.senses || [],
        up: v.up || [],
        near: v.near,
        pickZh: pzh,
        agree,
      },
    };
  }

  // ============ 4. 句子运算 ============

  // 助词 / 功能词类：出现在句子里不承担谓词
  const FUNC_WORDS = new Set(['FuncWord|功能词', 'LeChinese|动助', 'DeChinese|构助']);
  const isFunc = k => chain(k).some(x => FUNC_WORDS.has(x));

  /**
   * 动作的框架：这个义项能接哪些角色。
   *
   * 「打」有 30 个动词义项，本义是攻击，其余是引申（取水、搭乘、买、发送、混合……）。
   * 义项不同，框架是同一个：施事对受事施加作用。这就是「交互」——
   * 所以义项不用提前选，框架先立住，受事填进去，义项才定。
   *
   * HowNet 常省施事（beat|打 只标了 patient），但施事逻辑上必然在。
   * 这里补上，让框架完整。
   */
  const CORE_ROLES = new Set(['agent', 'patient', 'partner', 'location', 'instrument', 'content', 'result', 'cause']);
  // 「对象」的三种标法：单方面施加（patient）、作用于内容（content）、对等交互（partner）
  const OBJECT_ROLES = ['patient', 'content', 'partner', 'result'];

  function frameOf(k) {
    const roles = new Set();
    for (const t of relsOf(k)) if (CORE_ROLES.has(t.r)) roles.add(t.r);
    if (roles.has('patient') && !roles.has('agent')) roles.add('agent');
    return roles;
  }

  /** 是不是「施事 + 对象」的交互动作 */
  function isInteractive(k) {
    const f = frameOf(k);
    return f.has('agent') && OBJECT_ROLES.some(r => f.has(r));
  }

  /**
   * 义原是动作还是物。
   *
   * 这两类必须分开。「打」在中文里是同一个词面，但 42 个候选里混着两种东西：
   *   beat|打  attack|攻打  send|发送  mix|混合      ← 动作，各自是独立的义原
   *   车  武器  用具  名量  长度值  体育  农  军       ← 物 / 属性 / 领域
   * 动作义原靠英文名区分（beat / attack / send 是三个动作），
   * 中文都译成「打」，看中文名分不出来——这是双语义原结构的好处。
   *
   * 判据是角色关系：动作有施事或对象，物没有。
   */
  const ACTION_ROLES = ['agent', 'patient', 'partner', 'content', 'result'];
  function kindOf(k) {
    if (relsOf(k).some(t => ACTION_ROLES.includes(t.r))) return 'action';
    if (chain(k).some(x => /Value\|/.test(x))) return 'attribute';
    return 'object';
  }

  /**
   * 谓词和受事互相约束，一起定。
   *
   * 「打」有 42 个义项，单看这个词选不出来——打球是击打，打水是取水，
   * 打人是揍人，打信是写。不是「哪个更像打」，是「配什么受事」。
   *
   * 不预先选一个再看另一个：先选的错会传染。
   * 一条规则同时管两个位置，命中的对里取约束最窄的——
   * beat 要 5 种受事，use 要 30 多种，约束窄的更具体。
   */
  function pickPair(vWord, oWord) {
    const vc = (vWord && vWord.cands) || [];
    const oc = (oWord && oWord.cands) || [];
    if (vc.length < 2 || !oc.length) return null;

    const hits = [];
    for (const v of vc) {
      if (isFunc(v)) continue;
      const want = [...new Set(relsOf(v, 'patient').map(t => t.c))].filter(c => c && c !== '?');
      if (!want.length) continue;
      for (const o of oc) {
        const c = want.find(x => o === x || isA(o, x));
        if (c) hits.push({ v, o, n: want.length, c, exact: o === c, dep: depth(c), oi: oc.indexOf(o) });
      }
    }
    if (!hits.length) return null;

    // 排序：精确匹配 > 约束更具体（更深） > 受事义原在词表里更靠前 > 约束更窄
    //   光看「约束有几个」会选错：「编辫」只要 2 个受事（用具/人工物），
    //   「击打」要 5 个——但球正好是「运动器材」，精确命中的是击打。
    hits.sort((a, b) =>
      (b.exact - a.exact) || (b.dep - a.dep) || (a.oi - b.oi) || (a.n - b.n));
    const h = hits[0];
    return {
      v: h.v, o: h.o,
      whyV: `上下文：受事是 ${zh(h.o)}，满足「${zh(h.v)}」的受事要求 ${zh(h.c)}`,
      whyO: `上下文：「${zh(h.v)}」的受事要 ${zh(h.c)}`,
    };
  }

  /**
   * 上下文定下来之后，按约束重选义原。
   *
   * 消歧不该是「候选里哪个更像这个词」——那是脱离上下文的打分。
   * 一句话进来，结构和谓词先定，谓词知道自己要什么样的参与者，
   * 这个要求就是上下文，候选里能满足它的那个才是对的。
   *
   *   人在北京会面了朋友  → 会面的施事要 human|人 → 人 取 human|人（社会链）
   *   人是哺乳动物        → 宾语在生物世界          → 人 取 homo_sapiens|人（生物链）
   */
  function pickByRole(word, pred, role) {
    const cands = (word && word.cands) || [];
    if (cands.length < 2 || !pred || !role) return null;

    const want = [...new Set(relsOf(pred, role).map(t => t.c))].filter(c => c && c !== '?');
    if (!want.length) return null;

    // 精确匹配优先，找不到再找下位。
    //   不要一上来就用 isA：它跨方言，太宽，会跳过真正的那个候选。
    for (const c of want) {
      const exact = cands.find(k => k === c);
      if (exact) return { id: exact, why: `上下文：${zh(pred)} 的${ROLE_ZH[role] || role}要 ${zh(c)}` };
    }
    for (const c of want) {
      const sub = cands.find(k => isA(k, c));
      if (sub) return { id: sub, why: `上下文：${zh(pred)} 的${ROLE_ZH[role] || role}要 ${zh(c)} 的下位` };
    }
    return null;
  }

  /**
   * 这个词能不能当谓词——只判资格，不选义项。
   *
   * 义项不能在这里选：「打」42 个义项，光看它自己选不出来，
   * 得配着受事一起定（pickPair）。这里给的是占位，说明「它是动词」。
   */
  function pickPredicate(word) {
    const cands = (word && word.cands) || [];
    if (!cands.length) return null;

    // 必须有施事或受事约束才算动词。任意角色关系不够——
    //   「距离值」有 3 个关系（都是修饰类），不是动作。
    // 只留动作义原。物 / 属性 / 领域义原不参与动词消歧——
    //   中文一个「打」既指动作又指「打车」的车，混在一起选必错。
    const verbs = cands.filter(k => !isFunc(k) && kindOf(k) === 'action');
    if (!verbs.length) return null;
    if (verbs.length === 1) return { id: verbs[0], why: '唯一带角色关系的候选' };

    // 没有受事线索时回本义：词面同形的那个义项。
    //   「打」的 31 个动词义项里，只有 beat|打 的中文名就是「打」，
    //   其余是捞起 / 搭乘 / 买 / 发送 / 混合……都是引申。
    //   本义是攻击，引申义共用同一个框架（施事对受事施加作用），
    //   所以框架不用选，只有填进受事后义项才定下来。
    const w = String(word.w || '').trim();
    const core = verbs.find(k => S[k] && S[k].zh === w);
    if (core) return { id: core, why: '本义（词面同形）' };
    return { id: verbs[0], why: '候选里有能当谓词的义项，义项待受事定' };
  }

  /**
   * 一句进来：分词、取候选、消歧。
   * 返回的是「义原坐标序列」，不是句法树——这一层还没有句法。
   */
  function analyze(sent) {
    const r = sl.sememesOfText(sent);
    const words = r.detail.map(d => {
      // 问句成分不当实词 —— 它标的是「这句在问什么」，不是「这句说了什么」。
      //   放进去会被当成谓词或宾语：`商品有什么用` 里的「有什么」是 express（表达），
      //   于是报「商品不满足『有什么』对施事的要求（人/声/现象）」。
      //   pick 留空，下游的 content() 自然跳过它，主语宾语照常跨过去取。
      const q = sl.qwordOf(d.w);
      if (q) return { w: d.w, cands: [], pick: null, why: '问句成分', q };
      // 光杆「不」是否定助词，不是实词。
      //   「机器为什么不创造价值」切成 机器/为什么/不/创造/价值，
      //   「不」的候选里挂着不同意（not_agree），于是被当成施事，
      //   报「不是不同意，不满足『创造』对施事的要求（人）」——
      //   一句问原因的话，被读成「不同意创造了价值」。
      //   谓词判定按词面认（PREDS 里有 /^不$/），不靠 pick，所以清掉 pick 不影响否定句。
      if (d.w === '不') return { w: d.w, cands: [], pick: null, why: '否定助词' };
      const p = pick(d.w);
      return {
        w: d.w,
        cands: d.sememes,
        pick: p ? p.id : null,
        why: p ? p.why : '未登录',
        loose: !!(p && p.loose),
      };
    });
    // 「分子」是多义的：化学的 molecule|分子（保持物质性质的最小微粒）、
    //   数学的 numerator|分子（分数线上边那个数）。
    //   单说「分子」指化学的，这没错；可句子里已经有「分数」「分母」「约分」「通分」，
    //   或者干脆摆着一个「3/4」这样的分数写法，那说的就是分数上边那个数。
    //   词形自己分不出来，句子能 —— 所以消歧放在整句可见的地方，不放 pickCore 里。
    //   只在两个候选都在时才拨：候选里没有数学义，说明这个词不是它，不凭空造。
    const mathCue = words.some(x => /^(分数|分母|约分|通分)$/.test(x.w) || /^\d+\s*\/\s*\d+$/.test(x.w));
    if (mathCue) {
      for (const x of words) {
        if (x.w === '分子' && x.pick === 'molecule|分子' && (x.cands || []).includes('numerator|分子')) {
          x.pick = 'numerator|分子';
          x.why = '同形按句消歧·数学的分子';
        }
      }
    }
    return { text: sent, words, all: r.sememes, ask: sl.askKind(sent) };
  }

  /** 把运算结果转回话 */
  function say(a) {
    const lines = [];
    for (const w of a.words) {
      if (!w.pick) { lines.push(`${w.w}：未登录`); continue; }
      const c = chain(w.pick).map(zh);
      lines.push(`${w.w} → ${zh(w.pick)}（${w.why}）｜${c.join(' › ')}`);
    }
    return lines.join('\n');
  }

  // ============ 5. 句子判断：运算完，说人话 ============

  const PREDS = [
    { re: /^不是$/, kind: 'neg' },
    { re: /^不$/, kind: 'neg' },
    { re: /^(是|为)$/, kind: 'is' },
    { re: /^(位于|在|处于)$/, kind: 'loc' },
    { re: /^(属于|归于)$/, kind: 'belong' },
  ];

  /**
   * 判一句陈述句真假。
   * 做法不是查表，是运算：主语义原和宾语义原在树上是什么关系，再按谓词的极性下结论。
   * 返回 ok（真/假/判不了）+ 运算过程 + 一句人话。
   */
  // 极值用的属性表：形容词落在骨架数据的哪个字段上
  const ADJ_ATTR = {
    '轻': { key: 'mass', dir: 1, label: '原子量', word: '小' },
    '重': { key: 'mass', dir: -1, label: '原子量', word: '大' },
  };

  /**
   * 「有」字句：铁有金属光泽。
   *
   * 中文的「有」在现实里至少是三个对象：
   *   拥有  人有手、我有一本书   —— 施事是人/组织，宾语是可持有的物
   *   存在  有人、有问题        —— 无主语，或主语是处所
   *   具有  铁有金属光泽        —— 主语是物，宾语是属性
   * HowNet 只给了 own|有，还要求施事是人，所以「铁有金属光泽」被挡在门外，
   *   报「不满足『有（own）』对施事的要求（人）」。
   * 这里只认「具有」这一种：宾语落在属性维度或属性值下才算。
   * 别的「有」交回事件路径，不在这一层猜。
   */

  /**
   * 概念解读实体 —— 两棵树之间的连线。
   *
   * 为什么单独一条：实体层说「公司由部门和员工组成」，概念层说「公司是生产关系的承担者」。
   *   前一句是组成，后一句是解读。组成关系在 social_structure 里判，
   *   解读关系在这里判 —— 用的是同一套「A 是 B 的 C」句式，但表不同。
   *
   * 门禁：C 必须是角色词（承担者/人格化/转化形式/表现形式/载体/中介/所有者/出卖者/资本化）。
   *   C 不是角色词就不归这里管 —— 否则「政府是国家的一部分」会被吃进来判错。
   */

  /**
   * 跨框架对照 —— 马克思的「价值」和西方经济学的「价格」。
   *
   * 为什么放在 is-a 之前：这类句子是「A 是 B」的形状，但两个词不在同一个分类树里，
   *   交给 is-a 会判 false 而说不出为什么。这里能说清分歧在哪。
   * 为什么放在 interpretation 之后：「利润是剩余价值的转化形式」是马克思框架内部的转化，
   *   两边都承认，必须先让 interpretation 命中，不能被这里的 contested 吃掉。
   *
   * 门禁：只有 (A,B) 在建过的对照表里才算。表里只有 19 条，误伤面极小。
   */
  /**
   * 辩题 —— 「失业为什么会存在」不是问一个词的定义，是问「这件事为什么是这样」。
   *
   * 两个门槛，缺一个就会乱吃：
   *   ① 句中得有辩题的关键词（失业 / 危机 / 技术进步……）
   *   ② 句子的形态得是在求解释（为什么 / 原因 / 好坏 / 怎么看）
   * 只要关键词不要形态，「失业率是多少」会被当成辩题；只要形态不要关键词，
   * 「为什么天是蓝的」会撞进来。两个都要。
   */
  const ASK_RE = /为什么|为啥|怎么会|原因|缘于|好坏|是好是坏|好还是坏|利还是弊|怎么看|哪个对|该信谁|谁说得对|怎么解释/;

  function judgeDebate(sent) {
    const list = (sl.correspondence && sl.correspondence.debates) || [];
    if (!list.length) return null;
    if (!ASK_RE.test(sent)) return null;
    for (const d of list) {
      const keys = d.keys || [];
      if (keys.some(k => sent.includes(k))) {
        return { pred: 'debate', q: d.q, sides: d.sides, clash: d.clash,
                 verdict: d.verdict, ok: true, why: d.q };
      }
    }
    return null;
  }

  // ============ 4.5 问句分派 ============

  /**
   * 问句分派 —— 分词把「为什么/什么是/有什么」切成独立标记之后，这里才知道这句在问什么。
   *
   * 为什么要有这一层：原来的入口只有一个 —— 把句子拆成「A 是 B」判真假。
   *   问句被硬塞进这个形状，于是
   *     「商品有什么用」被读成「商品表达了什么」，报框架不符；
   *     「资本是好是坏」被读成「资本属于坏这一类」，答「不对。资本不是坏」。
   *   问的是一回事，答的是另一回事。这一层先把「在问什么」认出来。
   *
   * 现在能答的只有定义。数据里躺着 1086 条长解释、2568 条上位、54 条一句话，
   *   一条都没被组织成回答 —— 定义这一种先把它们接上。
   * 其余类型明确说「没建答法」：不假装答，也不掉回陈述句判定去答错题。
   */
  const ASK_ZH = {
    def: '定义', why: '原因', use: '用途', have: '列举', diff: '区别',
    rel: '关系', src: '来源', how: '方式', if: '假设', eval: '评价',
    yn: '是非', who: '施事',
  };

  // why / how / yn 底下压着一个陈述句，判真假仍有意义，交给主流程判完再补一句。
  //   其余类型在这里就地算 —— 算得出就答，算不出就说清查了哪张表、断在哪一步。
  const ASK_SOLO = new Set(['def', 'use', 'have', 'diff', 'rel', 'src', 'eval', 'if', 'who']);

  const REL_ZH = { produces: '产生', determines: '决定', limits: '压低' };
  const causalIn = k => ((sl.causation && sl.causation.links) || []).filter(e => e.to === k);
  const causalOut = k => ((sl.causation && sl.causation.links) || []).filter(e => e.from === k);
  const allCarry = () => (sl.interpretation && sl.interpretation.links) || [];
  const carryOf = k => allCarry().filter(l => l.a === k || l.b === k);
  const kidsOf = k => Object.keys(S).filter(x => (S[x].up || []).includes(k));
  // 组成 / 创造表 —— judgeCompose 里也有同名局部变量，这里提到外面给问句分派用。
  const SS = sl.socialStructure || {};
  const comp = SS.composition || {};
  const crea = SS.creation || {};
  const roleZh = x => (/^role_/.test(String(x || '').split('|')[0]) ? zh(x) : '');
  const groupByRole = ls => {
    const m = {};
    for (const l of ls) {
      const r = roleZh(l.as) || '相关';
      (m[r] = m[r] || []).push(zh(l.b));
    }
    return Object.entries(m).map(([r, xs]) => `${r}：${[...new Set(xs)].join('、')}`).join('；');
  };
  const endP = x => (/[。！？；]$/.test(x) ? x : `${x}。`);

  function askOf(sent) {
    return sl.askKind(sent);
  }

  /* ------------------------------------------------------------------
   * 问句的八个答法 —— 只算结构，不拼句子。
   *
   * 进和出是同一套语法的两个方向：一句问话进来认出句式，
   *   一句回答出去用的还是这个句式。句子在 say.js 里组，
   *   这里只管「算出来的是什么结构」。
   * 以前这八个算子各自拼字符串，等于在运算层又搭了一个出口 ——
   *   改一处、另一处不动，问和答就对不上，出问题也不知道改哪头。
   * ------------------------------------------------------------------ */

  const CAUSAL_N = ((sl.causation && sl.causation.links) || []).length;
  const CARRY_N = ((sl.interpretation && sl.interpretation.links) || []).length;

  /** 定义 —— 解释为主，上位接在分类树上 */
  /**
   * 规则 —— 这个概念身上挂着哪些约束。
   *
   *   用户问「分母有什么限制」，答案不该是「没有下位」。分母的限制是「不能为零」：
   *   不是「等于无穷大」，是分成 0 份这件事本身没有意义。
   *   这条规则一直在库里（domain_denominator），运算层按 for_calc 调它算定义域，
   *   可它没挂在「分母」这个概念上 —— 有规则、有概念，两头不连，
   *   于是问概念问不到规则。
   *
   *   现在两个方向都通：义原的 law 字段指过去，法则的 rule_for 指回来。
   *   任何一个方向建了就能查，不必两边都写。
   */
  function lawOf(t) {
    const node = S[t.pick] || {};
    const ids = [...new Set([
      ...(node.law || []),
      ...Object.keys(S).filter(k => S[k] && S[k].rule_for === t.pick),
    ])].filter(k => S[k]);
    if (!ids.length) return null;
    return {
      ok: true, schema: 'law', term: t.w,
      rules: ids.map(k => ({
        zh: S[k].zh || zh(k),
        note: S[k].note || null,
        form: S[k].form || null,
      })),
    };
  }

  /**
   * 同形多义：一个词形对着几个义原，每个义原各有各的解释。
   *
   *   「分子」既是化学的最小微粒（molecule|分子，挂物质实体下），
   *   也是分数线上边的数（numerator|分子，挂数之下）。
   *   只念 pick 的那一个，读者会以为另一个不存在 —— 而这两个意思日常都在用。
   *   义原库里 38 组同名义原本来就这么存在，只是以前没有地方把它们一起摆出来。
   *
   * 只在确实有两个以上、且中文名都等于这个词时才列。单义的照旧走原路，不多一层。
   */
  function sensesOf(w, cands) {
    const list = (cands || []).filter(k => S[k] && S[k].zh === w);
    if (list.length < 2) return null;
    return list.map(k => ({
      id: k,
      note: S[k].note || null,
      up: (S[k].up || [])[0] ? zh(S[k].up[0]) : null,
    }));
  }

  function defOf(t) {
    const node = S[t.pick] || {};
    // 图形没有 up 也没有课本原文，只有 by —— 定义就是它的构成条件。
    //   「矩形是什么」要答「在平行四边形的基础上加一个直角」，
    //   不是答「归在平行四边形之下」—— 后者只说了它是谁的下位，没说它是什么。
    // 图形的定义就是构成条件：从哪个图形出发、再加什么。
    //   这比人工写的 note 更本质 —— note 里「四个角都是直角的平行四边形」把推论结果
    //   写出来了，可定义只要说「在平行四边形上加一个直角」：平行四边形的对角相等、
    //   邻角互补，一个直角推得出四个直角。note 是打补丁的说法，条件式才是定义本身。
    //   所以 shape 一律走条件式，note 降级成附在后面的补充说明，不顶替定义。
    if (node.kind === 'shape') {
      const by = node.by || {};
      const baseId = by.extends || null;
      // 双父图形还有另一条路。正方形 by 只挂了矩形（矩形 + 邻边相等），
      //   可它 up 同时是矩形和菱形 —— 从菱形出发加一个直角，一样是正方形。
      //   只讲一条路等于漏了一半：读者会以为正方形只能从矩形长出来。
      //   另一条路能算：拿自己的条件集减掉那个父的条件集，多出来的就是要加的东西。
      const alts = [];
      const selfCond = shapeConditions(t.pick);
      if (selfCond) {
        for (const u of (node.up || [])) {
          if (u === baseId) continue;
          const un = S[u];
          if (!un || un.kind !== 'shape') continue;
          const uc = shapeConditions(u);
          if (!uc) continue;
          const extra = [];
          for (const [k, v] of selfCond) {
            const uv = uc.get(k);
            if (!uv) extra.push({ s: zh(k), n: v.n, on: condOn(t.pick, k) });
            else if (v.n > uv.n) extra.push({ s: zh(k), n: v.n - uv.n, on: condOn(t.pick, k) });
          }
          if (extra.length) alts.push({ base: zh(u), add: extra });
        }
      }
      return {
        ok: true, schema: 'def', term: t.w,
        shape: {
          base: by.extends ? zh(by.extends) : null,
          baseId,
          add: (by.add || []).map(a => ({
            s: zh(a.s), n: a.n || 1, on: a.on || null,
            only: !!a.only, exact: !!a.exact,
          })),
          alts,
        },
        note: node.def || node.note || node.plain || null,
      };
    }
    // def 是资料里的原文定义，note 是我自己的判断说明 —— 说「它是什么」要前者。
    const body = node.def || node.note || node.plain;
    const ups = (node.up || []).map(zh);
    const up = ups[0];
    // 这个义原是不是「这个词自己的」。
    //   pick 走「义原名同词」时，义原就是这个词，它的定义就是这个词的定义。
    //   可 pick 也可能靠后缀/专名规则推出来 —— 「老师」尾字是「师」，按人称后缀
    //   推到 human|人。这时候 human|人 的 note 是「人」的说法，不是「老师」的。
    //   不标出来，读者会以为那是老师的定义。这跟「坐标答成信息的一种」是同一个错：
    //   拿别人的定义冒充这个词的。
    const via = (t.why && !/义原名同词/.test(t.why)) ? t.why : null;
    const pickZh = (S[t.pick] && S[t.pick].zh) || null;
    // 没有解释、只有分类位置 —— 也算一条定义：它在器具之下。
    //   两个都没有才算答不上（返回 null，交给主流程）。
    if (!body) return up ? { ok: true, schema: 'def', term: t.w, up, ups, via, pickZh, left: t.left || null, how: node.how || null } : null;
    return {
      ok: true, schema: 'def', term: t.w,
      note: body, def: node.def || null,
      via, pickZh,
      left: t.left || null,
      up: up || null, ups,
      // 用法：代码里怎么用它。有 demo 就是能跑的实例，没有就是代码里那一句话。
      how: node.how || null,
      // 只有 note 和 plain 都在时才补一句口语版；body 已经用了 plain 就不重复
      plain: (node.def || node.note) && node.plain ? node.plain : null,
      // 同形多义：别的义项也摆出来，别让人以为这词只有一个意思。
      senses: sensesOf(t.w, t.cands),
    };
  }

  /** 来源 / 施事 —— 因果表里谁指向它。创造表兜底（商品由劳动创造）。 */
  function srcOf(t) {
    const ins = causalIn(t.pick);
    if (ins.length) {
      return {
        ok: true, schema: 'src', term: t.w,
        sources: ins.map(e => ({ from: zh(e.from), to: zh(e.to), rel: e.rel, why: e.why })),
      };
    }
    const cre = (crea[t.pick] || []);
    if (cre.length) return { ok: true, schema: 'src', term: t.w, creators: cre.map(zh) };
    return { ok: null, schema: 'src', term: t.w, causalTotal: CAUSAL_N };
  }

  /** 关系 —— carry 边 / 因果边 / 分类，三条都查过再说话 */
  function relOf(terms) {
    if (terms.length < 2) return null;
    const [a, b] = terms;
    const A = a.pick, B = b.pick;
    const ca = chain(A), cb = chain(B);
    const items = [];

    for (const l of allCarry()) {
      if ((l.a === A && l.b === B) || (l.a === B && l.b === A)) {
        const f = l.a === A ? a.w : b.w, o = l.a === A ? b.w : a.w;
        items.push({ kind: 'carry', from: f, to: o, role: roleZh(l.as), why: l.why || '' });
      }
    }
    for (const e of causalIn(B)) if (e.from === A) {
      items.push({ kind: 'causal', from: a.w, to: b.w, rel: e.rel, why: e.why });
    }
    for (const e of causalIn(A)) if (e.from === B) {
      items.push({ kind: 'causal', from: b.w, to: a.w, rel: e.rel, why: e.why });
    }
    if (ca.includes(B)) items.push({ kind: 'isa', sub: a.w, sup: b.w });
    if (cb.includes(A)) items.push({ kind: 'isa', sub: b.w, sup: a.w });
    // 创造与组成 —— 商品和劳动没有 carry 边，但商品由劳动创造，这是造物关系。
    if ((crea[A] || []).includes(B)) items.push({ kind: 'creation', made: a.w, by: b.w });
    if ((crea[B] || []).includes(A)) items.push({ kind: 'creation', made: b.w, by: a.w });
    if ((comp[A] || []).includes(B)) items.push({ kind: 'composition', part: b.w, whole: a.w });
    if ((comp[B] || []).includes(A)) items.push({ kind: 'composition', part: a.w, whole: b.w });

    // 没有直连时，走一跳：机器 -载体-> 固定资本，固定资本 在 资本 之下
    if (!items.length) {
      for (const l of allCarry()) {
        const other = l.a === A ? l.b : (l.b === A ? l.a : null);
        if (!other || other === B) continue;
        if (chain(other).includes(B)) {
          items.push({ kind: 'via', from: a.w, to: b.w, role: roleZh(l.as), mid: zh(other), why: l.why || '' });
        }
      }
      for (const l of allCarry()) {
        const other = l.a === B ? l.b : (l.b === B ? l.a : null);
        if (!other || other === A) continue;
        if (chain(other).includes(A)) {
          items.push({ kind: 'via', from: b.w, to: a.w, role: roleZh(l.as), mid: zh(other), why: l.why || '' });
        }
      }
    }

    if (items.length) return { ok: true, schema: 'rel', a: a.w, b: b.w, items };

    const L = lca(A, B);
    return {
      ok: null, schema: 'rel', a: a.w, b: b.w, items: [],
      carryTotal: CARRY_N, causalTotal: CAUSAL_N,
      lca: L ? zh(L) : null,
      pathA: ca.slice(0, Math.max(1, ca.indexOf(L))).map(zh).join(' › '),
      pathB: cb.slice(0, Math.max(1, cb.indexOf(L))).map(zh).join(' › '),
    };
  }

  /** 区别 —— 各自上链，找分叉点，再各给一句话 */
  function diffOf(terms) {
    if (terms.length < 2) return null;
    const [a, b] = terms;
    // 图形走条件比较，不走树路径。
    //   树只有「是……的一种」，而两个图形的区别在「各自多满足什么条件」里 ——
    //   矩形和菱形都是平行四边形下的两支，树上分不出来，条件里差一个直角和一组邻边。
    const sd = shapeDiff(a.pick, b.pick);
    if (sd) {
      return { ok: true, schema: 'shapeDiff', a: a.w, b: b.w,
               onlyA: sd.onlyA, onlyB: sd.onlyB, shared: sd.shared };
    }
    const ca = chain(a.pick), cb = chain(b.pick);
    // 分叉点取「两条主链的交集」，不用 lca。
    //   lca 走的是全父集合，多父节点会给出一个不挂在主链上的公共祖先
    //   （资本和资金都能追到概念，可概念不在资金的主链上），
    //   那样切出来的两条路径一边长一边空，读起来对不上。
    const cbSet = new Set(cb);
    const L = ca.find(x => cbSet.has(x)) || null;
    const cut = k => {
      const c = chain(k);
      const i = L ? c.indexOf(L) : -1;
      return (i > 0 ? c.slice(0, i) : c).map(zh).join(' › ');
    };
    const pa = cut(a.pick), pb = cut(b.pick);
    return {
      ok: true, schema: 'diff', a: a.w, b: b.w,
      lca: L ? zh(L) : null, pathA: pa, pathB: pb,
      chainA: ca.slice(0, 3).map(zh).join(' › '),
      chainB: cb.slice(0, 3).map(zh).join(' › '),
      plainA: (S[a.pick] && S[a.pick].plain) || null,
      plainB: (S[b.pick] && S[b.pick].plain) || null,
      // 兄弟节点：分叉点紧贴在上位，两条路径都只剩自己 —— 树上的位置分不出区别
      sibling: !!(L && pa === a.w && pb === b.w),
    };
  }

  /** 列举 —— 分类树的下位，加它承载的东西 */
  function haveOf(t) {
    const kids = kidsOf(t.pick);
    const cs = carryOf(t.pick).filter(l => l.a === t.pick);
    return {
      ok: kids.length || cs.length ? true : null,
      schema: 'list', term: t.w,
      kids: kids.map(zh),
      carry: cs.map(l => ({ as: roleZh(l.as), b: zh(l.b) })),
    };
  }

  /** 用途 —— 从它承载什么推。没有承载边就交给主流程，不硬编。 */
  function useOf(t) {
    const cs = carryOf(t.pick).filter(l => l.a === t.pick);
    if (!cs.length) return null;
    return { ok: true, schema: 'use', term: t.w, carry: cs.map(l => ({ as: roleZh(l.as), b: zh(l.b) })) };
  }

  /** 假设 —— 拿掉它，看断掉哪几条因果 */
  function ifOf(t) {
    const outs = causalOut(t.pick);
    // 这个词压根不在因果图上，和「在图里但没下游」是两回事。
    //   「如果工人不劳动」问的工人 —— 工人不在 114 个节点里，
    //   说「工人没有出边」会让读者以为工人是个孤立节点，
    //   真相是这张图根本不谈人，谈的是范畴。
    if (!outs.length && !causalIn(t.pick).length) {
      return { ok: null, schema: 'doMiss', pred: 'do', x: t.w, y: null, side: 'x' };
    }
    return {
      ok: outs.length ? true : null,
      schema: 'cond', term: t.w, causalTotal: CAUSAL_N,
      outs: outs.map(e => ({ from: zh(e.from), to: zh(e.to), rel: e.rel })),
    };
  }

  /**
   * 干预句：do(X) 之后 Y 会怎样。
   *
   * 和 ifOf 的区别是根本的，也是第 1 级和第 2 级的分界线：
   *   ifOf 问「拿掉 X，图里哪些边断了」—— 删节点，出边一起砍
   *   doOf 问「强制设定 X，Y 会不会跟着变」—— 只砍入边，保留出边
   *
   * 「如果提高劳动生产率，商品价值会降低」是后者：劳动生产率不是被删除，
   *   是被干预。以前这条走 ifOf，拿「提高」当 X 去查出边，
   *   答成「『提高』在因果表里没有出边」—— 定位在了动词上，变量被漏掉。
   *
   * 抽取规则：逗号前找图节点当 X，逗号后找图节点当 Y，都找得到才走。
   *   找不到就老实说哪个变量不在图里，不能退回动词。
   */
  let _nodeZh = null;
  const nodeZhList = () => {
    if (_nodeZh) return _nodeZh;
    _nodeZh = [];
    const seen = new Set();
    // 全图节点，不只是因果表的 —— 转化表里的「土地价格」也是图上的变量。
    const G0 = buildGraph(sl);
    for (const k of G0.g.keys()) {
      if (seen.has(k)) continue;
      seen.add(k);
      _nodeZh.push([zh(k), k]);
    }
    // 同义别名 —— 图上标「生产力」，日常说「劳动生产率」。
    //   不做这层，字面对不上就报「不在图里」，可问的正是图上最核心的变量之一。
    const al = (sl.causation && sl.causation.aliases) || {};
    for (const [k, ws] of Object.entries(al)) {
      for (const w of (ws || [])) if (w && !seen.has(w)) _nodeZh.push([w, k]);
    }
    // 长名优先 —— 不然「剩余价值」会被「价值」抢走
    _nodeZh.sort((a, b) => b[0].length - a[0].length);
    return _nodeZh;
  };
  // 泛词黑名单 —— 全图节点里有大量义原级的抽象词（存在、状态、关系……），
  //   它们几乎能匹配上任何一句话。「地租还存在吗」要是匹配到「存在」，
  //   就会去问「动地租，存在会不会变」，答的不是问的那件事。
  const STOP_ZH = new Set(['存在', '有', '是', '成为', '发生', '出现', '东西', '事物',
    '事情', '情况', '状态', '过程', '变化', '运动', '活动', '行为', '现象', '结果',
    '原因', '条件', '方式', '方法', '手段', '部分', '整体', '数量', '性质', '关系',
    '时间', '空间', '位置', '方向', '程度', '范围', '种类', '成员', '单位', '方面',
    '领域', '系统', '结构', '功能', '作用', '意义', '样子', '时候']);

  const pickNode = (txt) => {
    for (const [z, k] of nodeZhList()) {
      if (z.length < 2 || STOP_ZH.has(z)) continue;
      if (txt.includes(z)) return { zh: z, id: k };
    }
    return null;
  };

  /**
   * 反事实：已经发生的事实，换个前提会怎样。
   *
   * 和干预的分界线在否定：
   *   干预   如果提高 X，Y 会怎样      X 取一个新值，算的是效应
   *   反事实 如果 X 没发生，Y 还在吗    X 归零，算的是支撑
   *
   * 系统没有函数形式、没有外生变量，答不出「Y 会变成多少」。
   * 能答的是定性的一问：Y 的源头是不是都要过 X。
   */
  function counterfactOf(sent) {
    const m = String(sent).match(/^(如果|假如|若|要是)\s*(.+?)[，,]\s*(.+)$/);
    if (!m) return null;
    // 「当时」「当初」是时间指代，剥掉再取变量 —— 它不在图上，留着只会报缺
    const ant = m[2].replace(/^(当时|当初|那时)/, '').trim();
    const cons = m[3].trim();

    // 前件必须是否定式。不然就是干预句，交给 doOf。
    //   没有 X / X 不 Y / X 不是 Z —— 三种否定都是「X 不成立」。
    let xWord = null;
    const neg1 = ant.match(/^(?:没有|没|不存在)(.+)$/);
    const neg3 = ant.match(/^(.+?)不是(.+)$/);
    const neg2 = ant.match(/^(.+?)不(.+)$/);
    if (neg1) xWord = neg1[1].replace(/[的了着过]$/, '');
    else if (neg3) {
      // 「土地不是私有的」问的是「土地私有」这件事，不是这块地 ——
      //   拼起来查一次，查得到就用整体，查不到才退回前半句的名词。
      //   不拼的话 X 会落成「土地」，于是去算「没有土地地租还在不在」，
      //   答的是另一个问题。
      const mid = String(neg3[2] || '').replace(/的$/, '');
      const joined = neg3[1] + mid;
      xWord = nodeZhList().some(([z]) => z === joined) ? joined : neg3[1];
    }
    else if (neg2) xWord = neg2[1];
    if (!xWord) return null;

    // 后半句问的是「还在不在」或「从哪来」，问句词要剥掉再取变量 ——
    //   不剥的话「地租还存在吗」会先撞上义原「存在」。
    // 先剥标点再剥问句词 —— 标点留在尾巴上，「还存在吗」就匹配不上。
    const consClean = cons
      .replace(/[？?。！!]+$/, '')
      .replace(/^(那么|那|则)/, '')
      .replace(/(还会|会|仍会|还能|还|仍)?(存在|成立|有)(吗|么|呢|嘛)?$/, '')
      .replace(/(会)?(从|由)(哪|哪里|何处|什么地方)(来|产生)?$/, '')
      .replace(/(会)?(怎样|怎么样|如何)$/, '')
      .trim();

    const X = nodeZhList().find(([z]) => z === xWord) || null;
    // 整体优先，不做子串兜底 —— 「自由劳动力」不在图里，
    //   退成「劳动力」答的就不是问的那件事了。宁可说缺，不能换个词顶替。
    const head = consClean.replace(/^.+的/, '');
    const Yhit = nodeZhList().find(([z]) => z === head)
      || nodeZhList().find(([z]) => z === consClean);
    const Y = Yhit ? { zh: Yhit[0], id: Yhit[1] } : null;
    if (!X) {
      return { ok: null, schema: 'cfMiss', pred: 'cf',
               x: xWord, y: Y ? Y.zh : null, side: 'x' };
    }
    if (!Y) {
      return { ok: null, schema: 'cfMiss', pred: 'cf', x: X[0], y: head || consClean, side: 'y' };
    }

    const G = buildGraph(sl);
    // 等价组 —— 「工人」「员工」是同一个经济位置的两种叫法，算一条线
    const eq = k => {
      const t = (sl.causation && sl.causation.equivalent) || [];
      const out = [];
      for (const grp of t) if (grp.includes(k)) for (const x of grp) if (x !== k) out.push(x);
      return out;
    };
    const r = necessity(G, X[1], Y.id, { equiv: eq, maxHops: 8 });
    if (!r) return null;
    // ok 表示「Y 还在不在」：还有别的源头就在，全断了就不在
    return { ok: r.kind === 'substitute' ? true : r.kind === 'necessary' ? false : null,
             schema: 'counterfact', pred: 'cf', cfRes: r, G,
             x: X[0], y: Y.zh, kind: r.kind };
  }

  // 干预动词。出现它们说明这句话在设定某个变量的取值，不是在描述已发生的事。
  const DO_VERB = /^(提高|降低|增加|减少|取消|缩短|延长|改变|调整|扩大|缩小|废除|实行|建立|加强|削弱|归零|放开|限制|增加|削减)/;

  function doOf(sent) {
    const m = String(sent).match(/^(如果|假如|若|要是)\s*(.+)$/);
    if (!m) return null;
    const body = m[2].replace(/[？?。！!]$/, '');
    const parts = body.split(/[，,]/);
    if (parts.length < 2) return null;
    const ant = parts[0].trim();
    const cons = parts.slice(1).join('，');

    // 前件的变量必须整体取，不能从「劳动生产率」里抠出「劳动」——
    //   抠出来的是另一个变量，动它当然有结论，可答的不是问的那件事。
    // 两种句式：
    //   A  <干预动词><变量>      提高劳动生产率、取消社会必要劳动时间
    //   B  <变量>归<谁>所有       生产资料归社会所有
    let xWord = null;
    const mv = ant.match(DO_VERB);
    if (mv) {
      xWord = ant.slice(mv[0].length).replace(/[的了着过]$/, '');
    } else {
      const mb = ant.match(/^(.+?)归.+?(所有|公有|私有|支配)/);
      if (mb) xWord = mb[1].replace(/^(把|将)/, '');
    }
    // 抽不出变量就退回 ifOf —— 「如果货币会怎样」这种没指定怎么动的，
    //   问「拿掉它断什么」仍是合理读法。
    if (!xWord) return null;

    // 变量整体要在图里。整体不在就不算覆盖 —— 不能拿它的一部分顶替。
    const X = nodeZhList().find(([z]) => z === xWord) || null;
    const Y = pickNode(cons);
    if (!X) {
      return { ok: null, schema: 'doMiss', pred: 'do',
               x: xWord, y: Y ? Y.zh : null, side: 'x' };
    }
    if (!Y) {
      return { ok: null, schema: 'doMiss', pred: 'do', x: X[0], y: cons, side: 'y' };
    }
    const G = buildGraph(sl);
    const r = doEffect(G, X[1], Y.id, 5);
    if (!r) return null;
    return { ok: r.kind === 'direct' ? true : r.kind === 'confound' ? false : null,
             schema: 'doEffect', pred: 'do', doRes: r, G, x: X[0], y: Y.zh, kind: r.kind };
  }

  /** 评价 —— 好坏不是事实属性，这一类没有事实答案，不是没建 */
  function evalOf(t) {
    return { ok: null, schema: 'eval', term: t.w };
  }

  function answerAsk(sent) {
    const a = analyze(sent);
    const ask = a.ask;
    if (!ask) return null;
    if (!ASK_SOLO.has(ask.kind)) return null;
    // 「没有」不取作主语 —— 「如果没有货币会怎样」的主语是货币，不是「没有」。
    // 连词不参与取词 —— 「商品和货币有什么区别」里的「和」有义原（和谐），
    //   不过滤就会被当成第二个词，答成「商品和『和』在分类树上没有共同上位」。
    const SKIP_W = new Set(['没有', '和', '与', '跟', '及', '或', '的']);
    const terms = a.words.filter(w => !w.q && w.pick && !SKIP_W.has(w.w));
    if (!terms.length) return null;
    const k = ask.kind;
    const t = k === 'who' ? terms[terms.length - 1] : terms[0];
    let r = null;

    // 「借位是什么」—— 分词器不认识「借位」，把它切成「借」「位」两个单字。
    //   拿 terms[0] 去答，答的是「借」的定义，不是「借位」的。
    //   句首连着的几个单字，拼起来是一个没登录过的词。
    //   只在这个拼出来的词整个词表都查不到时才拦 —— 查得到就说明它本来是个词，
    //   该走正常路径。
    if (k === 'def') {
      const i0 = a.words.findIndex(w => !w.q && w.pick && !SKIP_W.has(w.w));
      if (i0 >= 0) {
        let j = i0, merged = '';
        while (j < a.words.length && !a.words[j].q
               && String(a.words[j].w).length === 1 && !SKIP_W.has(a.words[j].w)) {
          merged += a.words[j].w;
          j++;
        }
        if (j - i0 >= 2 && merged.length >= 2) {
          const lk = sl.lookup(merged);
          if (!lk.sememes || !lk.sememes.length) {
            return {
              ok: null, schema: 'noExact', pred: 'ask', ask,
              term: merged, roughZh: null, rough: [], words: a.words,
              splitFrom: a.words.slice(i0, j).map(w => w.w),
            };
          }
        }
      }
    }
    if (k === 'def') {
      // 选出来的义原义原名不是这个词 —— 库里没有它的精确条目。
      //   这时候 defOf 答出来的是那个义原的定义，不是这个词的。
      //   「分母」被选成「符号」，于是答成「语言是符号系统」——
      //   说的是符号，跟分母一个字的关系都没有。
      //   宁可说「库里没有」，也不能拿别人的定义冒充。
      if (t.loose) {
        const node = S[t.pick] || {};
        return {
          ok: null, schema: 'noExact', pred: 'ask', ask,
          term: t.w,
          roughZh: (S[t.pick] && S[t.pick].zh) || null,
          rough: (node.up || []).map(zh).slice(0, 2),
          words: a.words,
        };
      }
      r = defOf(t);
    }
    else if (k === 'src' || k === 'who') r = srcOf(t);
    else if (k === 'rel') r = relOf(terms);
    else if (k === 'diff') r = diffOf(terms);
    else if (k === 'have') {
      // 「X 有什么限制」问的不是它的部件，是它身上挂的规则。
      //   原来一律走 haveOf，答「分母没有下位」—— 答的不是问的那件事。
      //   先试规则，没有规则再退回部件。
      r = /限制|约束|条件|要求|规则|注意|禁忌|不能/.test(sent) ? lawOf(t) : null;
      if (!r) r = haveOf(t);
    }
    else if (k === 'use') r = useOf(t);
    else if (k === 'if') {
      // 干预句先走 do —— 它问的是「动 X，Y 变不变」，不是「拿掉 X 断哪些边」。
      //   解析不出变量才退回 ifOf，那时候「拿掉它断什么」仍是合理读法。
      // 反事实先判 —— 它带否定式，doOf 不认否定式，放后面会被 ifOf 抢走。
      r = counterfactOf(sent) || doOf(sent) || ifOf(t);
    }
    else if (k === 'eval') r = evalOf(t);
    if (!r) return null;
    // 只交结构，不交句子 —— 句子由 say.js 按 schema 组。
    //   pred 统一记作 ask（对外「这是一句回答」），schema 才是具体句式。
    return { ...r, pred: 'ask', ask, words: a.words };
  }

  function judgeCorrespond(sent) {
    const links = (sl.correspondence && sl.correspondence.links) || [];
    if (!links.length) return null;
    const a2 = analyze(sent);
    const W = a2.words;
    const content = w => w.pick && !isFunc(w.pick);
    const isi = W.findIndex(w => /^(是|为)$/.test(w.w));
    if (isi < 0) return null;
    let ai = -1, bi = -1;
    for (let i = 0; i < isi; i++) if (content(W[i])) { ai = i; break; }
    for (let i = W.length - 1; i > isi; i--) if (content(W[i])) { bi = i; break; }
    if (ai < 0 || bi < 0) return null;
    const A = W[ai].pick, B = W[bi].pick;
    if (A === B) return null;
    // 分类优先于对照：A 本来就是 B 的下位（惯例是制度、选择环境是市场），
    //   那这不是「两个框架各造一个概念」，是同一棵树里的包含。
    //   让对照先判会把 is-a 的正确结论盖成 false —— 之前「级差地租是地租」栽过一次。
    if (isA(A, B)) return null;
    // 两种条目格式：老 {marx,west}，新 {sides:{frame:key}}。判句只关心「这两个词在不在同一条里」
    const keysOf = l => l.sides
      ? Object.values(l.sides).filter(Boolean)
      : [l.marx, l.west].filter(Boolean);
    const link = links.find(l => {
      const ks = keysOf(l);
      return ks.includes(A) && ks.includes(B) && A !== B;
    });
    if (!link) return null;
    // contested / overlap 都不是「是」，same 才是
    return { kind: 'correspond', subj: W[ai].w, obj: W[bi].w, A, B,
             rel: link.rel, topic: link.topic, phenomenon: link.phenomenon,
             stance: link.stance, sides: link.sides,
             diff: link.diff, verdict: link.verdict, ok: link.rel === 'same', words: W,
             why: link.diff };
  }

  function judgeInterpret(sent) {
    const a2 = analyze(sent);
    const W = a2.words;
    const links = (sl.interpretation && sl.interpretation.links) || [];
    if (!links.length) return null;
    const content = w => w.pick && !isFunc(w.pick);
    const roleOf = x => /^(role_)/.test(String(x || '').split('|')[0]);

    // 按逗号切子句 —— 「在马克思框架里，公司是生产关系的承担者」这种状语不参与取主语
    let lo = 0, hi = W.length;
    for (let i = 0; i < W.length; i++) {
      if (/^[，,；;]$/.test(W[i].w)) { lo = i + 1; hi = W.length; }
    }
    // 切完只保留最后一个子句：把 [0,lo) 的内容词排除掉，用 lo 起点取主语
    const isi = W.findIndex((w, i) => i >= lo && /^(是|为)$/.test(w.w));
    if (isi < 0) return null;
    const di = W.findIndex((w, i) => i > isi && w.w === '的');
    if (di < 0) return null;

    // 角色：的 之后第一个角色词
    let ci = -1;
    for (let i = di + 1; i < hi; i++) if (content(W[i]) && roleOf(W[i].pick)) { ci = i; break; }
    if (ci < 0) return null;

    // 宾语：是 和 的 之间最后一个内容词
    let bi = -1;
    for (let i = di - 1; i > isi; i--) if (content(W[i])) { bi = i; break; }
    if (bi < 0) return null;

    // 主语：子句里第一个内容词（不是最后一个 —— 「公司在政治经济学里」最后是「里」）
    let ai = -1;
    for (let i = lo; i < isi; i++) if (content(W[i])) { ai = i; break; }
    if (ai < 0) return null;

    const A = W[ai].pick, B = W[bi].pick, C = W[ci].pick;
    // 主语必须在表里出现过，否则不归这里管
    if (!links.some(l => l.a === A)) return null;
    const hit = links.some(l => l.a === A && l.b === B && l.as === C);
    // 主语对、宾语对、角色不对 → 判错，要说出实际角色
    // 说错时要把对的说出来。先找同主语同宾语的角色（「商品是价值的承担者」不是表现形式），
    //   没有就退一步说这个主语实际承载的是什么（「利润是剩余价值的转化形式」不是成本价格的）。
    // alt 统一成完整短语（含宾语），渲染时直接用：X 是 <alt>。
    //   同宾语不同角色 → 「价值的承担者」；不同宾语 → 「剩余价值的转化形式」。
    const zh = x => (S[x] && S[x].zh) || x;
    const same = links.filter(l => l.a === A && l.b === B);
    const alt = same.length
      ? same.map(l => `${W[bi].w}的${zh(l.as)}`)
      : links.filter(l => l.a === A).map(l => `${zh(l.b)}的${zh(l.as)}`);
    return { kind: 'interpret', subj: W[ai].w, obj: W[bi].w, role: W[ci].w,
             A, B, C, hit, alt, words: W,
             why: (links.find(l => l.a === A && l.b === B && l.as === C) || {}).why };
  }

  /**
   * 组成与创造 —— 底层实体的两种关系。
   *
   * 为什么只有这两种：底层是现实存在的对象，对象之间的关系无非
   *   「它由什么拼成」（组成）和「谁把它做出来」（创造）。
   *   别的说法（属于、影响、代表）要么能还原成这两种，
   *   要么是上层概念层的解读，不在这层判。
   *
   * 和 is-a 的区别：政府不是国家的一种，是国家的一部分。
   *   用 is-a 判会 false，用组成判才对 —— 这是两种不同的关系，
   *   不是同一关系的两种说法。
   */
  function judgeCompose(sent) {
    const a2 = analyze(sent);
    const W = a2.words;
    const content = w => w.pick && !isFunc(w.pick);

    // 句式一：X 是 Y 的（组成）部分
    const pi = W.findIndex(w => /^(一部分|组成部分|部分)$/.test(w.w));
    if (pi > 0) {
      // 系词不算内容词 —— 不跳过的话「政府是国家的一部分」会取成「是」当主语
      const SKIP = /^(的|是|为|乃|系|了|着|过)$/;
      let si = -1, oi = -1;
      for (let i = pi - 1; i >= 0; i--) {
        if (SKIP.test(W[i].w)) continue;
        if (content(W[i])) { oi = i; break; }
      }
      for (let i = oi - 1; i >= 0; i--) {
        if (SKIP.test(W[i].w)) continue;
        if (content(W[i])) { si = i; break; }
      }
      if (si >= 0 && oi >= 0) {
        const A = W[si].pick, B = W[oi].pick;
        const parts = comp[B] || [];
        // 句式一：X 是 Y 的一部分 —— X 是部件，Y 是整体
        return { kind: 'compose', form: 'part-of', A, B, hit: parts.includes(A),
                 subj: W[si].w, obj: W[oi].w, words: W,
                 parts: parts.map(x => (S[x] && S[x].zh) || x) };
      }
    }

    // 句式二：X 由 Y 组成 / 构成 / 创造 / 制造
    const bi = W.findIndex(w => w.w === '由');
    if (bi > 0) {
      let si = -1, oi = -1, vi = -1;
      for (let i = bi - 1; i >= 0; i--) if (content(W[i])) { si = i; break; }
      for (let i = bi + 1; i < W.length; i++) if (content(W[i])) { oi = i; break; }
      for (let i = bi + 1; i < W.length; i++) if (W[i].w !== W[oi].w && content(W[i])) { vi = i; break; }
      if (si >= 0 && oi >= 0) {
        const A = W[si].pick, B = W[oi].pick;
        const vw = vi >= 0 ? W[vi].w : '';
        // 动词定关系类型：「组成」是组成，「创造/制造/生产」是创造
        const isCrea = /^(创造|制造|生产|造|做)$/.test(vw);
        const tbl = isCrea ? crea : comp;
        const list = tbl[A] || [];
        // 句式二：X 由 Y 组成 —— X 是整体，Y 是部件。方向跟句式一相反，必须分开记，
        //   否则渲染会把「国家由政府组成」说成「国家是政府的一部分」。
        return { kind: isCrea ? 'creation' : 'compose',
                 form: isCrea ? 'created-by' : 'made-up-of',
                 A, B, hit: list.includes(B),
                 subj: W[si].w, obj: W[oi].w, verb: vw, words: W,
                 parts: list.map(x => (S[x] && S[x].zh) || x) };
      }
    }
    return null;
  }

  /* ------------------------------------------------------------------
   * 形容词谓语句：X + Adj
   *
   *   「工人穷」「工资低」「铁硬」—— 汉语最日常的一种句子，没有动词，
   *   主语后面直接跟一个属性值。以前 PREDS 只认 是/为/位于/在/属于，
   *   这类句子连门都进不来，掉到 is-a 里被当名词判，判出「工人不是穷」。
   *
   * 认法：切成两段，后一段是个属性值（不是个东西）。
   *   判据两条，缺一不可：
   *     ① 它的义原链上挂着属性维度（硬›硬度›属性）
   *     ② 或者它有反义（低/高、贵/贱、凉/温）—— 属性值是成对的，
   *        名词不成对。孤根的属性值（low|低 没挂上位）只能靠这条认出来，
   *        否则「工资低」永远进不来。
   * ------------------------------------------------------------------ */

  // 属性值的链上一定有个维度。取紧贴属性值的那一层：
  //   hard › hardness › Attribute  → 硬度
  //   poor › Richness › Living › … › Attribute → 贫富
  function dimOf(id) {
    const c = chain(id);
    const i = c.findIndex(x => /^(Attribute\|属性|AttributeValue\|属性值)$/.test(x));
    if (i > 0) return zh(c[1] || c[i - 1]);
    const anto = ((S[id] && S[id].anto) || [])[0];
    if (anto) {
      const c2 = chain(anto);
      const j = c2.findIndex(x => /^(Attribute\|属性|AttributeValue\|属性值)$/.test(x));
      if (j > 0) return zh(c2[1] || c2[j - 1]);
    }
    return null;
  }

  function isAdjSememe(id) {
    if (!id) return false;
    // 图形是名词，不是形容词。
    //   形状确实是属性的一种，所以「图形」的祖先里有「属性」——
    //   可「矩形是图形」说的是归类，不是「矩形很图形」。
    //   不排掉的话，「矩形是图形」会被属性判断抢走，答成「属性表里没记这一项」。
    const kd = (S[id] && S[id].kind) || '';
    if (kd === 'shape' || kd === 'shape_root') return false;
    const c = chain(id);
    if (c.some(x => /^(Attribute\|属性|AttributeValue\|属性值|ColorValue\|颜色值|Property\|特性)$/.test(x))) return true;
    return !!(((S[id] && S[id].anto) || []).length);
  }

  /* ------------------------------------------------------------------
   * 环 —— 从某个点出发，能不能走回来
   *
   *   这不是一条新的语义关系，是一条结构性质。资本循环 G-W…P…W'-G' 之所以
   *   叫「循环」，不是因为它有三段，是因为它回到起点。三段首尾相接这件事，
   *   在图上就是一条回路。
   *
   *   一旦看出是回路，图论的定理直接落下来：有环的有向图排不出拓扑序，
   *   也就是没有「最前面那个」。资本循环没有起点 —— 这不是修辞，
   *   是结构性质算出来的。
   * ------------------------------------------------------------------ */
  function graphAdj() {
    const adj = new Map();
    for (const e of ((sl.causation && sl.causation.links) || [])) {
      if (!adj.has(e.from)) adj.set(e.from, []);
      adj.get(e.from).push(e.to);
    }
    return adj;
  }

  // 一个过程概念（资本循环）自己不在因果图上，环在它内部那几段之间。
  //   stages 记的是它经过的环节，按顺序。所以查环时：先看它自己，
  //   自己没边就看第一个环节 —— 环在哪一段上都能绕回来，从哪段查都一样。
  /* ------------------------------------------------------------------
   * 递归刹车 —— 第三次循环强行停车
   *
   *   有环的图上，「一路走到底」的递归不会自己停，它会转圈。现在有两种
   *   刹车，都不够：
   *     maxDepth  跑到 32 就停，可它停的时候不说为什么，返回一条带重复
   *               的垃圾链，调用方还以为拿到了真链，还拿它算深度。
   *     seen      见过就跳过，可它跳的时候不记 —— 看不出「这里已经转过
   *               一圈」，也看不出「转了第几圈」。
   *
   *   真正的刹车要数圈：同一个节点第几次来。
   *     第一次来   探索
   *     第二次来   确认「这是个环」
   *     第三次来   纯重复 —— 再走不会多出任何信息，强行停
   *
   *   为什么不是第一次就停：第一圈只能看出「回到原处」，看不出这东西
   *   每圈是不是在变。资本循环转一圈剩余价值变大，看两圈才看出「在长大」，
   *   第三圈确认「一直在长大」。第四圈开始是复利爆炸，没有新信息。
   *
   *   停车必须说出来。静默停跟没停一样 —— 调用方会以为走到头了。
   * ------------------------------------------------------------------ */
  const MAX_TURNS = 3;

  function walk(from, opt = {}) {
    if (!from) return null;
    // 过程概念（资本循环）自己不在因果图上，路径在它内部那几段之间。
    //   stages 记的是它经过的环节 —— 直接进去走，不用它自己的名字当起点：
    //   否则会走成「资本循环 → 货币资本 → …」，那个「资本循环」是标签不是环节。
    const st = ((S[from] && S[from].stages) || []);
    if (st.length && !(graphAdj().get(from) || []).length) return walk(st[0], opt);
    const maxTurns = opt.maxTurns || MAX_TURNS;
    const adj = graphAdj();
    const path = [from];
    const visits = new Map([[from, 1]]);
    let cur = from, stopped = null, hardCap = 0;
    while (true) {
      // 硬上限：万一图大到 200 步还没撞上重复，也得停。
      //   这是最后一道保险，不是正常路径 —— 正常路径是数圈。
      if (++hardCap > 200) { stopped = 'cap'; break; }
      const outs = adj.get(cur) || [];
      if (!outs.length) { stopped = 'end'; break; }
      const nxt = outs[0];
      const n = (visits.get(nxt) || 0) + 1;
      visits.set(nxt, n);
      path.push(nxt);
      cur = nxt;
      if (n >= maxTurns) { stopped = 'repeat'; break; }
    }
    return { from, path, visits, stopped, turns: Math.max(...visits.values()) };
  }

  function cycleOf(k) {
    if (!k) return null;
    const st = ((S[k] && S[k].stages) || []);
    if (st.length && !(graphAdj().get(k) || []).length) return cycleOf(st[0]);
    const adj = graphAdj();
    const path = [k], seen = new Set([k]);
    const dfs = (n) => {
      for (const m of (adj.get(n) || [])) {
        if (m === k) return [...path, k];
        if (seen.has(m)) continue;
        seen.add(m); path.push(m);
        const r = dfs(m);
        if (r) return r;
        path.pop(); seen.delete(m);
      }
      return null;
    };
    return dfs(k);
  }

  function judgeAdjPred(sent) {
    const a2 = analyze(sent);
    // 「有」字句归「有」字句。「钻石没有颜色」剥掉「没有」也剩两段，
    //   但问的是有没有这个属性，不是它是不是颜色 —— 抢过来会把
    //   「没有颜色」判成「不是颜色的」。
    if (a2.words.some(w => w.w === '有' || w.w === '没有')) return null;
    const W = a2.words.filter(w => w.pick && !isFunc(w.pick));
    // 只认两段。三段以上是别的结构（「铁是硬的」有系词，「工人很穷」有副词），
    //   不在这里猜 —— 猜错了比不认更糟。
    if (W.length !== 2) return null;
    const [subj, adj] = W;
    if (!isAdjSememe(adj.pick)) return null;
    // 两段都是属性值，那是并列（「穷富」），不是主谓。
    if (isAdjSememe(subj.pick)) return null;
    return {
      words: a2.words, SU: subj.pick, O: adj.pick,
      subj: subj.w, obj: adj.w, dim: dimOf(adj.pick),
      kind: 'adjPred',
    };
  }

  function judgeHave(sent) {
    const a2 = analyze(sent);
    const W = a2.words;
    // 「没有」也是这个句式，只是否定。分词把它当整词，pick 落到功能词，
    //   所以这里按词面认，不按 pick 认。
    const hi = W.findIndex(w => w.w === '有' || w.w === '没有');
    if (hi <= 0 || hi >= W.length - 1) return null;
    const content = (w) => w.pick && !isFunc(w.pick);
    let si = -1, oi = -1;
    for (let i = hi - 1; i >= 0; i--) if (content(W[i])) { si = i; break; }
    for (let i = hi + 1; i < W.length; i++) if (content(W[i])) { oi = i; break; }
    if (si < 0 || oi < 0) return null;
    const SU = W[si].pick, O = W[oi].pick;
    // 宾语得是属性：属性维度（硬度/透明度/光泽）或属性值（硬/透明/金属光泽）
    const isAttr = chain(O).some(x => /^(Attribute\|属性|AttributeValue\|属性值|ColorValue\|颜色值|Property\|特性)$/.test(x));
    if (!isAttr) return null;
    return { words: W, SU, O, subj: W[si].w, obj: W[oi].w, negated: W[hi].w === '没有' };
  }

  function judge(sent) {
    const a = analyze(sent);
    const W = a.words;

    let pi = -1, pred = null;
    for (let i = 0; i < W.length; i++) {
      const p = PREDS.find(x => x.re.test(W[i].w));
      if (p) { pi = i; pred = p; break; }
    }
    if (pi < 0) return { ok: null, why: '没找到谓词，不是陈述句', words: W };

    // A 是 [Q] 的 B：宾语取「的」之后的 B，限定语取「的」之前的 Q。
    // 「氢是最轻的元素」的宾语是「元素」，不是「轻」——「的」前是修饰语。
    // 宾语不能取到功能词。问句的「吗/呢/吧」在句末，pick 是 FuncWord|功能词，
    //   不排掉的话「苹果是水果吗」的宾语就成了「吗」，整句判 false。
    const content = (w) => w.pick && !isFunc(w.pick);
    // 「的」只有在后面还有实词时才是定语标记。
    //   「氢是最轻的元素」——的后面有「元素」，是定中结构
    //   「铁是硬的」——的后面什么都没有，这是「是……的」结构，不是定语
    const de = W.findIndex((w, i) => i > pi && w.w === '的' && W.slice(i + 1).some(content));
    let oi = -1, qi = -1;
    if (de > pi) {
      for (let i = W.length - 1; i > de; i--) if (content(W[i])) { oi = i; break; }
      for (let i = de - 1; i > pi; i--) if (content(W[i])) { qi = i; break; }
    } else {
      for (let i = W.length - 1; i > pi; i--) if (content(W[i])) { oi = i; break; }
    }
    let si = -1;
    for (let i = pi - 1; i >= 0; i--) if (content(W[i])) { si = i; break; }
    if (si < 0 || oi < 0) return { ok: null, why: '缺主语或宾语', words: W };

    // 兜底词先按句法位置收敛：主语位置只能是物，不能是事件。
    //   这一步优先于词形兜底 —— pick 说「最深」，那只是占位。
    let SU = W[si].pick;
    if (W[si].loose) SU = resolveByRole(W[si].cands, 'subj') || SU;
    let O = W[oi].pick;
    if (W[oi].loose) O = resolveByRole(W[oi].cands, 'obj', SU) || O;
    // 系词后面的宾语位置：歧义词按主语收敛，别让词形自己定
    if (pred.kind === 'is' || pred.kind === 'neg') {
      O = refineAttrObj(SU, W[oi], O);
      // 泛称收敛排在属性收敛之后。属性收敛只在 SU 是具体物质时动手（颜色、硬度），
      //   两者不会同时命中；万一撞上，以属性为准 —— 那个更具体。
      // 只在 O 还是原 pick 时收敛：resolveByRole 已经定过的，不再翻。
      if (O === W[oi].pick) O = refineGenericObj(SU, W[oi], O);
    }

    // 一个词的两层身份：概念层的范畴，实体层的实物。
    //   商品既是货架上那件东西（实体层），也是政治经济学的一个范畴（概念层）——
    //   这两层分开建义原，用 carry 边连，不挤在同一个义原里。
    //   句子说「A 是 B」，A 取哪一层，看哪一层跟 B 说得通：两层都试，说得通的那层就是这句在说的。
    //   只在原候选说不通时才换 —— 不为了凑 true 乱跳层。
    //   资本没有实体层的孪生义原（资本不是物，是社会关系），所以「资本是物」照样 false。
    // 只在「同一个东西的两层身份」之间换 —— carry 边连着的才算孪生。
    //   原来只要候选里有个 k 能 isA(k, O) 就换，等于拿候选池凑答案：
    //   Hownet 把「猫」也收成家畜，候选里有 livestock|牲畜，
    //   于是「猫是狗」把主语从 feline|猫属 换成 livestock|牲畜，
    //   跟宾语一模一样，判 true —— 猫是狗，答「对」。这比报缺危险得多。
    let swap = null;
    if (W[si].cands && W[si].cands.length > 1 && isA(SU, O) !== true) {
      const twins = new Set(carryOf(SU).map(l => (l.a === SU ? l.b : l.a)));
      const alt = W[si].cands.find(k => k !== SU && twins.has(k) && isA(k, O) === true);
      if (alt) { swap = { from: SU, to: alt }; SU = alt; }
    }

    const Q = qi >= 0 ? W[qi].pick : null;
    const subj = W[si].w, obj = W[oi].w, qual = qi >= 0 ? W[qi].w : null;
    const cs = chain(SU).map(zh), co = chain(O).map(zh);
    const L = lca(SU, O);

    let r = (SU === O) || isA(SU, O);
    // 宾语是属性值时，「是」说的不是归类，是属性成立。
    //   水是液体 —— 「液体」不是水的上位类，是水的相态值。
    //   isA(水, 液体) 为 false 不是数据错，是问错了问题：
    //   这句话问的是「水处于什么相态」，不是「水属于哪一类」。
    //   判断交给属性表（propOf），这里只标出来。
    // 图形不算属性值，哪怕它的血统里带着「属性」。
    //   形状确实是属性的一种，所以「图形」往上爬能爬到「属性」——
    //   可「矩形是图形」问的是归类，不是「矩形处于什么形状值」。
    //   不排掉的话，这句会被判成属性判断，去查属性表，答「没记这一项」。
    // 「角」同理，而且更隐蔽：angular 在 HowNet 里就是形状值，血统一路爬到属性，
    //   于是「直角是角」「补角是角」全被判成属性断言，答「属性表里没记这一项」。
    //   可角是几何对象，不是「形状」这个属性的取值 —— 直角当然是一种角。
    //   豁免只认 O 恰好是 angular 这一条，不放开整支，免得把真正的形状值也放跑。
    const okd = (S[O] && S[O].kind) || '';
    // 「数」也豁免。number|数 的链是 数 › 抽象性 › …… › 属性，
    //   于是「分子是数吗」「分母是数吗」全被判成属性断言，去查属性表，
    //   答「没记这一项」。可数不是属性，是实体 —— 抽象实体也是实体。
    //   这条链挂到属性上是数据的事，判句不能跟着它错。
    const attrO = okd !== 'shape' && okd !== 'shape_root' && O !== 'angular|角' && O !== 'number|数'
      && chain(O).some(x => /^(Attribute\|属性)$/.test(x));
    if (pred.kind === 'is' && attrO) {
      return { ok: null, why: '属性判断句，交上层按属性判断', attrAssert: true,
               words: W, pred: 'is', subj, obj, qual, SU, O, Q };
    }
    if (pred.kind === 'neg') {
      // 「A 不是 B」有两种：不属于这个类别（狗不是猫），不具备这个属性（铁不是硬的）。
      //   属性值不是类别 —— 把「铁不是硬的」读成「铁不属于『硬』这一类」，
      //   结论会是 true，可铁明明是硬的。这是用错了逻辑，不是缺数据。
      //   属性否定要走属性判断，这里没有那张表，先不猜。
      const isAttr = chain(O).some(x => /^(Attribute\|属性|AttributeValue\|属性值|Property\|特性|Measurement\|量度)$/.test(x));
      if (isAttr) {
        return { ok: null, why: '属性否定句，交上层按属性判断', attrNeg: true,
                 words: W, pred: 'neg', subj, obj, qual, SU, O, Q };
      }
      r = !r;
    }

    // 极值：A 是最 X 的 B —— 在 B 的下位集合里按属性排序，看 A 是不是第一
    const supIdx = W.findIndex((w, i) => i > pi && w.w === '最');
    let sup = null;
    if (supIdx > pi) {
      const adjW = W[supIdx + 1] ? W[supIdx + 1].w : '';
      const cfg = ADJ_ATTR[adjW];
      const pool = cfg ? elements : [];
      const cand = pool.filter(e => e.sememe_id && (e.sememe_id === O || isA(e.sememe_id, O)) && e[cfg.key] != null);
      if (cand.length) {
        const num = v => parseFloat(String(v).replace(/[[\]]/g, '')) || 0;
        const sorted = [...cand].sort((x, y) => cfg.dir * (num(x[cfg.key]) - num(y[cfg.key])));
        const top = sorted[0];
        sup = { adj: adjW, attr: cfg.key, label: cfg.label, word: cfg.word, n: cand.length, top: top.cn, topVal: top[cfg.key], isTop: top.sememe_id === SU };
      }
    }

    // 限定语单独验一次：北京是中国的首都 → 先看北京在不在中国里
    const qOk = (Q && !sup) ? ((SU === Q) || isA(SU, Q)) : null;

    // 宾语不是主语的类时，看主语是不是「扮演」这个角色。
    // 北京不是「国都」的一种，北京是中国这个国家的首都——角色关系，不是类属关系。
    //
    // 不要求限定语在类属上成立：巴黎没有骨架节点，落到 city|市，
    // isA(市, 法国) 是 false，但巴黎确实是法国的首都。首都关系本身就够。
    let roleOk = null;
    if (!isA(SU, O) && SU !== O) {
      if (rel(S, O).length) roleOk = true;
      else {
        const c = sl.countryOf(qual || '');
        if (c && c.capital) {
          // 首都城市大多没有独立义原节点（sememes['Paris|巴黎'] 不存在），
          // 从词表候选判：候选里同时有「国都」和这个国家，就是它的首都。
          //   「巴黎」→ capital|国都 + France|法国
          const cs = (sl.lookup(subj) || {}).sememes || [];
          const capEn = String(c.capital).toLowerCase();
          // 两条路任一成立即可：
          //   骨架节点自己就是这个国家记的首都（北京 → Beijing）
          //   或者词表候选里有「国都」+ 这个国家（巴黎 → 国都 + 法国）
          if (cs.some(k => S[k] && String(S[k].en || '').toLowerCase() === capEn) ||
              (cs.includes('capital|国都') && cs.includes(Q))) {
            roleOk = true;
          }
        }
      }
    }
    if (roleOk) r = true;
    if (sup) r = sup.isTop;

    const lines = [
      `主语「${subj}」→ ${zh(SU)}`,
      qual ? `限定语「${qual}」→ ${zh(Q)}` : null,
      swap ? `层切换：${zh(swap.from)} → ${zh(swap.to)}（这个词有两层身份，这句说的是${zh(swap.to)}那层）` : null,
      `宾语「${obj}」→ ${zh(O)}`,
      L ? `公共祖先：${zh(L)}` : '无公共祖先',
      `主语链：${cs.join(' › ')}`,
      `宾语链：${co.join(' › ')}`,
      `运算：isA(${zh(SU)}, ${zh(O)}) = ${isA(SU, O)}${pred.kind === 'neg' ? '，再取反' : ''} → ${r ? '成立' : '不成立'}`,
      qOk !== null ? `限定语运算：isA(${zh(SU)}, ${zh(Q)}) = ${qOk}` : null,
      roleOk !== null ? `角色运算：${subj} 在 ${qual} 里扮演 ${obj} → ${roleOk}` : null,
      sup ? `极值运算：${obj}的 ${sup.n} 个下位里按${sup.label}排，最小是 ${sup.top}（${sup.topVal}），${subj} 是否第一 → ${sup.isTop}` : null,
    ].filter(Boolean);

    const loc = pred.kind === 'loc';
    let said;
    if (r) {
      if (sup) said = `对。${subj}是最${sup.adj}的${obj}。${sup.n} 个${obj}里，${sup.top}的${sup.label} ${sup.topVal} 最${sup.word}。`;
      else if (roleOk) said = `对。${subj}就是${qual}的${obj}。`;
      else if (pred.kind === 'neg') said = `对。${subj}不是${obj}。${subj}和${obj}同属${L ? zh(L) : '一类'}，是两支，互不包含。`;
      else if (loc) said = `对。${subj}位于${obj}。${cs.join(' › ')}。`;
      else if (qual && qOk) said = `对。${subj}是${qual}的${obj}。${cs.join(' › ')}。`;
      else said = `对。${subj}是${obj}。${cs.join(' › ')}。`;
    } else {
      if (sup) said = `不对。最${sup.adj}的${obj}是${sup.top}（${sup.topVal}），不是${subj}。`;
      else if (pred.kind === 'neg') said = `不对。${subj}是${obj}的一种。${cs.join(' › ')}。`;
      else if (loc) said = `不对。${subj}不在${obj}之内。`;
      else if (qual) said = `不对。${subj}不是${qual}的${obj}。`;
      else said = `不对。${subj}不是${obj}。`;
    }

    return { ok: r, qOk, roleOk, sup, swap, pred: pred.kind, subj, obj, qual, SU, O, Q, lca: L, lines, say: said, words: W };
  }


  // ============ 6. 事件句：谁在哪对谁做了什么 ============


  /**
   * 事件句：A 在 P 谓词 了 B。
   * 不做句法树，只做三件事：
   *   1. 找谓词——有 agent 关系约束的那个词
   *   2. 按位置取施事、处所、受事
   *   3. 拿谓词自己的角色约束去校验每个参与者
   * 这一步才是「运算」：谓词知道它要什么样的施事和受事，拿参与者去比。
   */
  // 系词。「X 是 Y」是汉语最基本的判断句式。
  // 「不是」也算系词 —— 它是否定判断句的标志，不是事件谓词。
  //   不认它的话「铜不是黄的」会被 judgeEvent 读成事件句：
  //   「黄」有 engage|黄 这个动词义（事情黄了），于是判成「铜没把黄怎么样」。
  const COPULA = /^(是|为|乃|系|不是)$/;
  // 「是」粘在这些词后面就不是系词：但是、可是、还是、就是、不是、总是……
  const COPULA_NEG = /[但可还就不总若或要只]$/;

  function isCopularClause(W) {
    const i = W.findIndex(x => COPULA.test(x.w));
    if (i <= 0 || i >= W.length - 1) return false;
    // 前一个词把「是」吸走当后缀，就不是系词
    if (COPULA_NEG.test(W[i - 1].w)) return false;
    const around = [...W.slice(0, i), ...W.slice(i + 1)];
    // 句末的「的/了/着/过/吗/呢/吧」不算实词 —— 「铁是硬的」「苹果是红的」
    //   这是「是……的」结构，句尾的「的」是助词，不能因为它否掉整个判断句。
    const TAIL = /^(的|了|着|过|吗|呢|吧|啊|嘛|啦)$/;
    for (let k = 0; k < around.length; k++) {
      const x = around[k];
      if (k === around.length - 1 && TAIL.test(x.w)) continue;
      // 两端都得是实词，有一头是虚词就不成判断句
      if (!x.cands || x.cands.every(isFunc)) return false;
    }
    return true;
  }

  function judgeEvent(sent) {
    const a = analyze(sent);
    const W = a.words;

    // 「政府是组织」「光合作用是化学反应」不是事件句。
    //   汉语里「组织」「反应」这类词名词和动词同形，posOf 只看词性会把
    //   「政府是组织」读成「政府 建立 组织」——谓词选错了，整个角色框架就崩了。
    //   系词在场、两端都是实词，就是判断句，交给 judge 的类属路径。
    if (isCopularClause(W)) return null;

    // 谓词：词性是动词，或链里有「关联/事件/行动」这一类，且带 agent 约束。
    // 只靠 agent 会把「人」认成谓词——人也有 agent 关系，但人不是动作。
    // 一个词可以有好几个词性（「打」prep / classifier / verb）。
    //   只要有一个是动词，它就可能是谓词——不能只看第一个。
    const posOf = w => {
      try {
        const sn = sl.sensesOf(w);
        if (!sn || !sn.length) return null;
        return sn.map(x => x.pos).find(p => p === 'verb') || sn[0].pos || null;
      } catch (e) { return null; }
    };
    const isPred = (w, k) => posOf(w) === 'verb'
      || chain(k).some(x => /^(tie\|关联|event\|事件|Action\|行动|act\|)/.test(x));
    let vi = -1;
    for (let i = 0; i < W.length; i++) {
      // 谓词先按「候选里带角色关系」选出来，再判它是不是动作。
      //   不先选就没法判，选的时候又不能靠打分——带角色关系就是谓词的约束。
      // 系词不当事句谓词：「人是哺乳动物」是判断句，不是「人 表示 哺乳动物」
      if (PREDS.some(x => x.re.test(W[i].w))) continue;
      // 虚词不当谓词。「了」的候选里有功能词和动助，它们也带角色关系，但不是动作。
      if (W[i].cands && W[i].cands.every(isFunc)) continue;
      const pc = pickPredicate(W[i]);
      if (!pc || !pc.id) continue;
      if (!isPred(W[i].w, pc.id)) continue;
      // 有 agent 或有 patient 都算动作。HowNet 里不少动词只标受事不标施事
      //   「打」的义项只有 patient，没有 agent。
      if (!relsOf(pc.id, 'agent').length && !relsOf(pc.id, 'patient').length) continue;
      W[i].pick = pc.id; W[i].why = pc.why;
      vi = i; break;
    }
    if (vi < 0) return null;

    const V = W[vi];

    let li = -1;
    for (let i = 0; i < vi; i++) {
      if (W[i].w === '在') {
        for (let j = i + 1; j < vi; j++) if (W[j].pick) { li = j; break; }
        break;
      }
    }
    let ai = -1;
    for (let i = vi - 1; i >= 0; i--) {
      if (W[i].pick && i !== li && W[i].w !== '在') { ai = i; break; }
    }
    let bi = -1;
    for (let i = W.length - 1; i > vi; i--) {
      if (W[i].pick && W[i].w !== '了') { bi = i; break; }
    }

    const parts = {
      agent: ai >= 0 ? { w: W[ai].w, id: W[ai].pick } : null,
      location: li >= 0 ? { w: W[li].w, id: W[li].pick } : null,
      patient: bi >= 0 ? { w: W[bi].w, id: W[bi].pick } : null,
    };

    // 谓词和受事互相约束，一起定。
    //   「他打了球」：打 → beat|打（不是 remove|消除 那 40 多个），球 → SportTool|运动器材
    if (vi >= 0 && bi >= 0) {
      const pair = pickPair(W[vi], W[bi]);
      if (pair) {
        W[vi].pick = pair.v; W[vi].why = pair.whyV;
        W[bi].pick = pair.o; W[bi].why = pair.whyO;
        parts.patient.id = pair.o;
      }
    }

    // 结构定了：按谓词对每个角色的要求，重选参与者。
    //   会面的施事要 human|人 → 人 取 human|人，不是 homo_sapiens|人
    for (const [role, p] of Object.entries(parts)) {
      if (!p) continue;
      const idx = role === 'agent' ? ai : role === 'location' ? li : bi;
      const r = pickByRole(W[idx], V.pick, role);
      if (r) { W[idx].pick = r.id; W[idx].why = r.why; p.id = r.id; }
    }

    const need = {};
    for (const t of relsOf(V.pick)) {
      if (!need[t.r]) need[t.r] = [];
      need[t.r].push(t.c);
    }

    const checks = [];
    for (const [role, p] of Object.entries(parts)) {
      if (!p) continue;
      // 「见面」这类动词用的是 partner，不是 patient，语义上都是另一个人
      const want = need[role] || (role === 'patient' ? (need.partner || []) : []);
      // 处所只报告不判定：HowNet 的 location 关系噪音大（「评估」的处所是「因特网」）
      const clean = want.filter(c => c && c !== '?');
      const ok = (role === 'location' || !clean.length) ? null : clean.some(c => p.id === c || isA(p.id, c));
      checks.push({ role, w: p.w, id: p.id, want, ok });
    }

    const lines = [`谓词「${V.w}」→ ${en(V.pick)}（${zh(V.pick)}）`];
    for (const c of checks) {
      const wn = [...new Set(c.want)].filter(x => x && x !== '?').map(zh).join('/') || '无约束';
      lines.push(`${ROLE_ZH[c.role] || c.role}「${c.w}」→ ${zh(c.id)}，要求 ${wn} → ${c.ok === null ? '不要求' : (c.ok ? '符合' : '不符')}`);
    }

    const seg = [];
    if (parts.agent) seg.push(parts.agent.w);
    if (parts.location) seg.push('在' + parts.location.w);
    seg.push(V.w);
    if (parts.patient) seg.push(parts.patient.w);
    const bad = checks.filter(c => c.ok === false);

    const said = bad.length
      ? `这句有问题：${bad.map(c => `${c.w}是${zh(c.id)}，不满足「${V.w}（${en(V.pick)}）」对${ROLE_ZH[c.role] || c.role}的要求（${c.want.map(zh).join('/')}）`).join('；')}。`
      : (() => {
          // 只报核心参与者：施事 / 受事 / 同伴。
          // 处所、工具、方式这些关系 HowNet 噪音大（评估的处所是因特网），不往人话里放。
          const CORE = ['agent', 'patient', 'partner'];
          const core = CORE.filter(r => need[r]);
          const got = checks.map(c => `${ROLE_ZH[c.role] || c.role}是${zh(c.id)}`).join('，');
          const req = core.map(r => (ROLE_ZH[r] || r) + '是' + [...new Set(need[r])].filter(x => x && x !== '?').map(zh).join('/')).join('，');
          return `${seg.join('')}。${got}；「${V.w}（${en(V.pick)}）」要求${req}，都对得上。`;
        })();

    return { v: V.w, V: V.pick, parts, checks, lines, say: said, words: W };
  }

  return {
    sl, sememes: S, zh, en,
    isA, lca, disjoint, depth, siblings, chain, frameOf, isInteractive, kindOf,
    shapeConditions, shapeDiff, shapeRoot,
    rel, relsOf,
    pick, analyze, say, judge, judgeEvent, judgeHave, judgeAdjPred, cycleOf, walk, upPath, MAX_TURNS, judgeCompose, judgeInterpret, judgeCorrespond, judgeDebate,
    askOf, answerAsk,
  };
}
