// 推理层。
//
// 运算层（reason.js）做单步：A 是不是 B，A 和 B 互斥吗，这句对不对。
// 这一层做多步：从已知事实推出新事实，并把每一步的依据记下来。
//
// 做法是目标导向的反向链：
//   要证 in(巴黎, 西欧) → 找能推出 in 的规则 → 递归证明前提 → 到底层事实为止
// 好处是不用把整张图铺开，只走和结论相关的路径。

import { createReasoner } from './reason.js';
import { createQty } from './qty.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { render as renderSay } from './say.js';
import { buildGraph, findPath, renderPath, findAbsence, renderAbsence, lineage, branchOf, crossOf, mathFormOf, formCensus, SYM_ZH, contrastOf } from './chain.js';
import { traceOrbit } from './solar_trace.js';
import { setSememes as setPhysSememes } from './school_phys.js';
import * as leftBrain from './sememe_vector.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * 左脑提示：库里没有这个词时，补一句「它像什么」。
 *
 * 三条硬规矩：
 *   ① 只报字面或对偶命中的 —— 共用字、尾字对偶，读者能自己看出这条线索怎么来的。
 *      纯向量召回的不报：说不出为什么像的线索，只是让读者多背一个包袱。
 *   ② 明说「只是像，不是判定」。左脑不做判断，这是它的定位，不是谦辞。
 *   ③ 出错就闭嘴。左脑是辅助，它挂了不该让整个回答跟着挂。
 */
function leftBrainHint(word, sl) {
  try {
    if (!word || !sl) return null;
    return leftBrain.possibilities(word, sl.sememes, { n: 5 });
  } catch (e) {
    return null;
  }
}

export function createInferencer(opts = {}) {
  const R = createReasoner(opts);
  const { isA, disjoint, lca, rel, relsOf, zh, sememes, sl } = R;

  // 物理法则集要拿义原库才建得起来 —— 不注入的话 calcPhys 一条法则都找不到，
  //   报「库里没有物理法则 phys_xxx」。这种错不抛异常，只会静默算出 null，
  //   所以必须在建实例时无条件注入一次。
  setPhysSememes(sememes);

  // 中文名 → 义原 ID 的索引，第一次问归属时建。
  //   同一个中文名挂着多个义原（勾股定理、动量、面积都这样），
  //   分词只 pick 到一个，另一条链可能才是通到分科的那条。
  let ZH_IX = null;


  /**
   * 「这两者之间本来就不该有关系」—— 土地没有价值、机器不创造价值。
   *
   * 为什么单句判定也要查这张表：不查的话，「土地有价值」会落进谓词框架，
   *   判出「土地不满足『有（own）』对施事的要求（人）」。读者以为系统只是语法没看懂，
   *   其实这句话在理论上就是错的 —— 错在把土地当成了价值的承担者。
   *   链路层和单句层共用一张表，才不会一边说「本来就没有」，一边说「语法不懂」。
   */
  function absenceOf(aWord, bWord) {
    const list = (sl.absences && sl.absences.entries) || [];
    if (!list.length) return null;
    const idOf = w => {
      const r = sl.lookup(w);
      return (r.sememes || [])[0] || null;
    };
    const A = idOf(aWord), B = idOf(bWord);
    if (!A || !B) return null;
    return list.find(e => (e.a === A && e.b === B) || (e.a === B && e.b === A)) || null;
  }

  const znOf = x => (sememes[x] && sememes[x].zh) || String(x).split('|')[1] || x;

  /**
   * 因果图节点集合。90 条边的两端，缓存一次 ——
   *   判断某个词是不是图里的变量，不该每次遍历边表。
   */
  let _causalNodes = null;
  let _causalG = null;
  const causalGraph = () => (_causalG || (_causalG = buildGraph(sl)));
  const causalNodes = () => {
    if (_causalNodes) return _causalNodes;
    // 取全图节点，不只是因果表的 ——
    //   「土地价格」只在转化表里（土地价格是地租的资本化），
    //   只认因果表的话，「地租产生土地价格」会被判成「不在图里」，
    //   而「提高地租，土地价格会怎样」会匹配到泛的「价格」，绕一大圈。
    _causalNodes = new Set(causalGraph().g.keys());
    return _causalNodes;
  };

  /**
   * 一般因果命题：「A 产生 B」问的是图上 A 到 B 有没有路。
   *
   * 为什么不交给谓词框架：框架先校验义原约束，判的是「A 有没有资格当这个动词的施事」。
   *   可「具体劳动产生使用价值」问的不是资格，是这两个范畴之间的因果关系 ——
   *   具体劳动不是人不是场所不是虫，框架一律判不合格，
   *   于是图上明明有这条边，却答成「这句有问题」。
   *
   * 顺序上先查缺边再查路径：显式声明过的「没有」压过隐式爬出来的「有」。
   *   机器创造价值 —— 图上能爬出机器→固定资本→资本→价值，可劳动价值论恰恰否认这条。
   */
  // 方向性动词也要收 —— 「生产力压低价值量」问的是同一个问题：
  //   图上这两个变量之间是什么关系。不收它，句子会掉回谓词框架，
  //   被 MakeLower 的受事要求（力量/部件）拦成「这句有问题」。
  const CAUSAL_V = new Set(['产生', '创造', '决定', '形成', '导致', '引起', '带来',
    '造成', '生成', '派生', '压低', '抬高', '提高', '降低', '增加', '减少',
    '缩短', '延长', '扩大', '缩小', '限制', '制约']);
  function judgeCausalProp(toks, ids) {
    const nodes = causalNodes();
    if (!nodes.size) return null;
    let pi = -1;
    for (let k = 0; k < toks.length; k++) if (CAUSAL_V.has(toks[k])) { pi = k; break; }
    if (pi <= 0 || pi >= toks.length - 1) return null;
    const A = ids[pi - 1], B = ids[pi + 1];
    if (!A || !B || A === B) return null;
    // 两端都得是图里的变量 —— 不然「老师批改作业」也会被当成因果命题。
    if (!nodes.has(A) || !nodes.has(B)) return null;
    const ab = findAbsence(sl, A, B);
    if (ab) {
      return { ok: false, kind: 'causalProp', A, B, absence: ab,
               schema: 'valueAbsence', basis: ab.basis, sense: ab.sense,
               why: ab.why, contrast: ab.contrast };
    }
    const G = causalGraph();
    const p = findPath(G, A, B, 4);
    if (p && p.length) {
      // 句子说的谓词和图上记的关系类型可能不是一回事 ——
      //   「生产力决定价值量」里说是决定，图上记的是压低。
      //   笼统回一句「有」，读者会当成「对，是决定」。要先把差别点出来。
      const said = toks[pi];
      const r0 = p[0].rel;
      const ZH_R = { produces: '产生', determines: '决定', limits: '压低', converts: '转化' };
      const mismatch = ZH_R[r0] && said !== ZH_R[r0]
        && !(said === '提高' || said === '增加') && !(said === '降低' || said === '减少');
      // 输出用句子里的原词，不用图节点名 ——
      //   问「劳动生产率压低价值量」，答「生产力压低价值量」，
      //   读者会以为换了个东西，其实系统刚把两者认成同一个变量。
      let pt = renderPath(G, p);
      const wa = toks[pi - 1], wb = toks[pi + 1];
      if (wa && wa !== znOf(A)) pt = pt.split(znOf(A)).join(wa);
      if (wb && wb !== znOf(B)) pt = pt.split(znOf(B)).join(wb);
      return { ok: true, kind: 'causalProp', A, B, path: p,
               schema: 'pathYes', pathText: pt,
               said, relZh: ZH_R[r0] || r0, mismatch };
    }
    return { ok: false, kind: 'causalProp', A, B,
             schema: 'pathNo', a: znOf(A), b: znOf(B) };
  }

  /**
   * 「X 有没有价值」「X 创造价值」—— 价值归属句。
   *
   * 为什么单开一条：这类句子的谓语是「有」或「创造」，但问的不是
   *   「谁拥有什么」「谁干了什么」，是「X 里头有没有凝结的人类劳动」。
   *   丢给谓词框架会判出「土地不满足 own 对施事的要求（人）」，
   *   读者以为系统只是语法没看懂，其实是在问一个实质问题。
   *
   * 另一个坑：judgeEvent 自己那套切分会把「土地改良」切成「土地 + 改良」，
   *   谓语变成「改良（improve）」，整句就散了。所以这里不走谓词框架，
   *   直接用 tokenize 的整词结果去查图：A → value 有没有边。
   */
  function judgeValueAttrib(sent) {
    const toks = (sl.tokenize(sent) || []).filter(t => /[^\s，。？！,.?!]/.test(t));
    if (toks.length < 2) return null;
    const ids = toks.map(t => {
      const r = sl.lookup(t);
      return (r.sememes || [])[0] || null;
    });
    // 宾语是「价值」或「价格」都算 —— 两者问的是同一类问题：
    //   X 凭什么有这个数。价值追到劳动，价格可能追到所有权。
    const vi = ids.findIndex(x => x === 'value|价值' || x === 'price|价格');
    if (vi <= 0) {
      // 宾语不是价值/价格时，退一步看是不是一般的因果命题 ——
      //   「具体劳动产生使用价值」「劳动力产生剩余劳动」问的和价值归属同一类事，
      //   都是图上两个节点之间有没有路。以前这条门只对 value|价格 开，
      //   别的节点一律掉到谓词框架，被义原约束拦成「不满足产生对施事的要求」——
      //   图是对的，路是通的，门是关的。
      // 只认因果谓词，且两端都得是图里的节点，否则「老师批改作业」也会撞进来。
      return judgeCausalProp(toks, ids);
    }
    const B = ids[vi];
    const A = ids[0];
    if (!A || A === B) return null;
    // 中间只能是否定/系词/创造类，别的谓词不归这里管
    const MID = new Set(['有', '没有', '没', '含有', '包含', '含', '创造', '产生', '形成', '决定', '是', '的']);
    if (!toks.slice(1, vi).every(t => MID.has(t))) return null;

    // 缺边优先于路径。图里能爬出一条 isa 链（机器→固定资本→资本→价值）
    //   不等于这条关系成立 —— 机器创造价值在劳动价值论里恰恰是否定的。
    //   显式声明过的「没有」，压过隐式爬出来的「有」。
    const ab = findAbsence(sl, A, B);
    if (ab) {
      return { ok: false, kind: 'valueAttrib', A, B, absence: ab,
               schema: 'valueAbsence', basis: ab.basis, sense: ab.sense,
               why: ab.why, contrast: ab.contrast };
    }
    const G = buildGraph(sl);
    const p = findPath(G, A, B, 4);
    if (p && p.length) {
      return { ok: true, kind: 'valueAttrib', A, B, path: p,
               schema: 'pathYes', pathText: renderPath(G, p) };
    }
    return { ok: false, kind: 'valueAttrib', A, B,
             schema: 'pathNo', a: znOf(A), b: znOf(B) };
  }

  // 量词状态路由：量词说个体此刻是什么状态，是状态变化的果。
  // 单独一层，不混进类属推理 —— 类属管「是什么」，量词管「现在什么样」。
  const QTY = createQty({ sl, sememes });

  // ============ 底层事实 ============

  // 中文词表：首都城市没有独立义原，但词表里给了「巴黎 → 法国/专/国都/市/地方」这种候选
  let baseZh = {};
  try {
    baseZh = JSON.parse(fs.readFileSync(path.join(__dirname, 'lexicon/base_zh.json'), 'utf8')).entries || {};
  } catch (e) {}

  /**
   * 某城市是哪个国家的首都。
   * 两条路：
   *   ① 词表候选里同时有 capital|国都 和某个国家义原 —— 词表直给
   *   ② 义原的英文名对上国家的 capital 字段 —— 骨架数据直给
   */
  function capitalOf(city) {
    const c = String(city || '').trim();
    if (!c) return null;

    // ① 词表
    const cands = baseZh[c];
    if (Array.isArray(cands) && cands.includes('capital|国都')) {
      for (const x of cands) {
        const v = sememes[x];
        if (v && v.skeleton === 'geo_places' && v.level === 'country') {
          return { country: x, via: 'lexicon' };
        }
      }
    }

    // ② 义原英文名
    const cityZh = (sememes[c] && sememes[c].zh) ? sememes[c].zh : c;
    const cityEns = Object.keys(sememes)
      .filter(k => sememes[k].zh === cityZh)
      .map(k => String(sememes[k].en || '').toLowerCase())
      .filter(Boolean);
    if (cityEns.length) {
      for (const k of Object.keys(sememes)) {
        const v = sememes[k];
        if (v.skeleton !== 'geo_places' || v.level !== 'country') continue;
        if (!v.capital) continue;
        if (cityEns.includes(String(v.capital).toLowerCase())) {
          return { country: k, capitalEn: v.capital, via: 'skeleton' };
        }
      }
    }
    return null;
  }

  /**
   * 原子事实检查。
   * 谓词统一成几个：
   *   isA(x,y)       x 是 y 的一种 / x 在 y 里面
   *   disjoint(x,y)  x 和 y 互斥
   *   capitalOf(x,y) x 是 y 的首都
   *   rel(x,r,y)     x 和 y 有 r 关系
   */
  function checkFact(g) {
    const [p, a, b] = g;
    if (p === 'isA') {
      if (a === b) return { p, a, b, via: 'same' };
      if (isA(a, b)) return { p, a, b, via: 'up', chain: R.chain(a) };
      return null;
    }
    if (p === 'disjoint') {
      return disjoint(a, b) ? { p, a, b, via: 'siblings', lca: lca(a, b) } : null;
    }
    if (p === 'capitalOf') {
      const r = capitalOf(a);
      if (r && (r.country === b || sememes[r.country]?.zh === b || sememes[b]?.zh === sememes[r.country]?.zh)) {
        return { p, a, b, via: r.via || 'geo' };
      }
      return null;
    }
    if (p === 'rel') {
      const rs = rel(a, b);
      return rs.length ? { p, a, b, via: 'role', detail: rs[0] } : null;
    }
    return null;
  }

  // ============ 规则 ============
  // head 是要证的结论，body 是前提。'?x' 是变量。

  const RULES = [
    {
      name: '类属传递',
      head: ['isA', '?x', '?z'],
      body: [['isA', '?x', '?y'], ['isA', '?y', '?z']],
    },
    {
      name: '互斥否定',
      head: ['not', '?x', '?z'],
      body: [['isA', '?x', '?y'], ['disjoint', '?y', '?z']],
    },
    {
      name: '角色约束',
      head: ['canBe', '?v', '?role', '?a'],
      body: [['roleWant', '?v', '?role', '?c'], ['isA', '?a', '?c']],
    },
  ];

  // in 和 isA 在地理上是一回事，统一到 isA 去查
  const ALIAS = { in: 'isA' };

  // 这几个谓词的 a、b 是「东西」，要能接受中文词面
  const RESOLVE_ARGS = new Set(['isA', 'disjoint', 'capitalOf', 'not']);

  /**
   * 词面 → 义原 key。
   * 上层传「北京」也能用，不必先自己查 key。
   * 只在无歧义时才换：唯一候选，或候选里只有一个义原的中文名和词面完全相同。
   */
  function resolve(x) {
    const s = String(x == null ? '' : x).trim();
    if (!s || sememes[s]) return s;
    try {
      const r = sl.lookup(s);
      if (r && Array.isArray(r.sememes) && r.sememes.length) {
        if (r.sememes.length === 1) return r.sememes[0];
        const exact = r.sememes.filter(k => sememes[k] && sememes[k].zh === s);
        if (exact.length === 1) return exact[0];
      }
    } catch (e) {}
    return s;
  }

  function subst(g, sub) {
    return g.map(x => (typeof x === 'string' && x.startsWith('?') && sub[x] !== undefined ? sub[x] : x));
  }

  function matchHead(head, goal) {
    const sub = {};
    for (let i = 0; i < head.length; i++) {
      const h = head[i], g = goal[i];
      if (typeof h === 'string' && h.startsWith('?')) {
        if (sub[h] === undefined) sub[h] = g;
        else if (sub[h] !== g) return null;
      } else if (h !== g) return null;
    }
    return sub;
  }

  /** 目标导向证明，返回带推导步骤的结果 */
  function prove(goal, depth = 0, seen = new Set()) {
    // 先把 in 归一成 isA，再把中文词面换成义原 key
    let g0 = ALIAS[goal[0]] ? [ALIAS[goal[0]], ...goal.slice(1)] : goal.slice();
    if (RESOLVE_ARGS.has(g0[0])) g0 = [g0[0], resolve(g0[1]), resolve(g0[2])];

    const key = JSON.stringify(g0);
    if (depth > 14 || seen.has(key)) return null;
    seen.add(key);

    const f = checkFact(g0);
    if (f) return { ok: true, goal: g0, fact: f, steps: [] };

    // 首都随国家：巴黎是法国首都，法国在西欧 → 巴黎在西欧
    //   放在这里直接算，不走规则匹配——规则里的 ?y 需要枚举，反向链没有做变量枚举
    if (g0[0] === 'isA') {
      const [, x, z] = g0;
      const cap = capitalOf(x);
      if (cap) {
        const sub = prove(['in', cap.country, z], depth + 1, new Set(seen));
        if (sub && sub.ok) {
          return {
            ok: true, goal: g0, rule: '首都随国家',
            steps: [
              { ok: true, goal: ['capitalOf', x, cap.country], fact: { p: 'capitalOf', a: x, b: cap.country, via: cap.via }, steps: [] },
              sub,
            ],
          };
        }
      }
    }

    // 否定：沿祖先链找和 z 互斥的那一支
    //   鲸目不是鱼 → 鲸目 › 哺乳纲，哺乳纲和鱼互斥
    if (g0[0] === 'not') {
      const [, x, z] = g0;
      // x 本身就是 z 的一种，不能说「不是」。先挡掉，免得绕到更远的祖先上凑出一条链。
      //   用主链而不是全祖先：anc 会沿多父展开，把「中国的地理身份」和「中国的国家身份」
      //   混在一起，导致「北京 isA 国家」这种假继承。
      if (x === z || R.chain(x).includes(z)) return null;
      const dx = sememes[x] && sememes[x].dialect;
      if (dx && typeof dx === 'object' && Object.values(dx).includes(z)) return null;
      for (const y of R.chain(x).slice(1)) {   // 跳过自己，从父开始
        if (y === z) return null;
        if (disjoint(y, z)) {
          return {
            ok: true, goal: g0, rule: '互斥否定',
            steps: [
              { ok: true, goal: ['isA', x, y], fact: { p: 'isA', a: x, b: y, via: 'up' }, steps: [] },
              { ok: true, goal: ['disjoint', y, z], fact: { p: 'disjoint', a: y, b: z, via: 'siblings', lca: lca(y, z) }, steps: [] },
            ],
          };
        }
      }
      return null;
    }

    // 角色约束：谓词要什么样的参与者，给定参与者能不能顶上
    //   canBe(会面, agent, 人) → 会面的 agent 要求是人，人是人 ✓
    if (g0[0] === 'canBe') {
      const [, v, role, a] = g0;
      const want = [...new Set(relsOf(v, role).map(t => t.c))].filter(x => x && x !== '?');
      for (const c of want) {
        if (a === c || isA(a, c)) {
          return {
            ok: true, goal: g0, rule: '角色约束',
            steps: [
              { ok: true, goal: ['roleWant', v, role, c], fact: { p: 'roleWant', v, role, c, via: 'role' }, steps: [] },
              { ok: true, goal: ['isA', a, c], fact: { p: 'isA', a, b: c, via: a === c ? 'same' : 'up' }, steps: [] },
            ],
          };
        }
      }
      return null;
    }

    // roleWant 是规则专用的原子，直接算
    if (g0[0] === 'roleWant') {
      const [, v, role, c] = g0;
      const hit = relsOf(v, role).some(t => t.c === c);
      if (hit) return { ok: true, goal: g0, fact: { p: 'roleWant', v, role, c, via: 'role' }, steps: [] };
      return null;
    }

    for (const r of RULES) {
      const sub = matchHead(r.head, goal);
      if (!sub) continue;
      const kids = [];
      let ok = true;
      for (const pre of r.body) {
        const pg = subst(pre, sub);
        const res = prove(pg, depth + 1, new Set(seen));
        if (!res || !res.ok) { ok = false; break; }
        kids.push(res);
      }
      if (ok) return { ok: true, goal: g0, rule: r.name, steps: kids };
    }
    return null;
  }

  /** 把证明树转成人话 */
  function explain(tree, indent = 0) {
    const pad = '  '.repeat(indent);
    const [p, a, b] = tree.goal;
    const label = {
      in: '在', isA: '是', not: '不是', disjoint: '互斥', capitalOf: '的首都是',
    }[p] || p;
    const line = `${pad}${zh(a)} ${label} ${zh(b)}`;
    if (tree.fact) {
      const f = tree.fact;
      let why = '';
      if (f.via === 'up') why = '（沿 up 链）';
      else if (f.via === 'same') why = '（同一个）';
      else if (f.via === 'geo') why = '（地理数据）';
      else if (f.via === 'siblings') why = `（同属 ${zh(f.lca)}，不同支）`;
      else if (f.via === 'role') why = '（role 三元组）';
      return [line + why];
    }
    const out = [`${line}  ⟸ ${tree.rule}`];
    for (const s of tree.steps) out.push(...explain(s, indent + 1));
    return out;
  }

  /** 一句人话版 */
  // 角色中文名。role 是英文键，输出要能读。
  const ROLE_ZH = {
    agent: '施事', patient: '受事', partner: '同伴', location: '处所',
    instrument: '工具', time: '时间', content: '内容', cause: '原因',
    result: '结果', manner: '方式', domain: '领域', whole: '整体',
    modifier: '修饰', belong: '所属', RelateTo: '相关',
  };

  function say(tree) {
    if (!tree || !tree.ok) return '推不出来。';
    if (tree.fact) {
      const f = tree.fact;
      if (f.via === 'up') return `成立。${zh(tree.goal[1])} 沿 up 链一路上到 ${zh(tree.goal[2])}：${R.chain(tree.goal[1]).map(zh).join(' › ')}。`;
      if (f.via === 'siblings') return `成立。${zh(tree.goal[1])} 和 ${zh(tree.goal[2])} 同属 ${zh(f.lca)}，是两支，互不包含。`;
      if (f.via === 'lexicon') return `成立。词表里 ${zh(tree.goal[1])} 的义项带「国都」，对应的国家是 ${zh(tree.goal[2])}。`;
      if (f.via === 'skeleton' || f.via === 'geo') return `成立。地理数据里记着 ${zh(tree.goal[2])} 的首都是 ${zh(tree.goal[1])}。`;
      if (f.via === 'same') return `成立。${zh(tree.goal[1])} 就是 ${zh(tree.goal[2])}。`;
      if (f.via === 'role') return `成立。${zh(tree.goal[1])} 和 ${zh(tree.goal[2])} 之间有 ${ROLE_ZH[f.detail && f.detail.r] || '关系'} 关系。`;
      return '成立。';
    }
    if (tree.rule === '互斥否定') {
      const [, x, z] = tree.goal;
      const y = tree.steps[1].goal[1];
      return `成立。${zh(x)} 归在 ${zh(y)} 下，${zh(y)} 和 ${zh(z)} 同属 ${zh(lca(y, z))} 但分成两支，互不包含，所以 ${zh(x)} 不是 ${zh(z)}。`;
    }
    if (tree.rule === '角色约束') {
      const [, v, role, a] = tree.goal;
      const c = tree.steps[1].goal[2];
      return `成立。「${zh(v)}」要求${ROLE_ZH[role] || role}是 ${zh(c)}，${zh(a)} 就是 ${zh(c)}。`;
    }
    if (tree.rule === '首都随国家') {
      const [, x, z] = tree.goal;
      const y = tree.steps[0].goal[2];
      return `成立。${zh(x)} 是 ${zh(y)} 的首都，${zh(y)} 又在 ${zh(z)} 里面，所以 ${zh(x)} 在 ${zh(z)} 里面。`;
    }
    const parts = tree.steps.map(s => say(s)).filter(x => x && !x.startsWith('推不出来'));
    return `成立。因为${parts.join('；')}`;
  }

  /**
   * 判断句 + 推导链。
   * 运算层判真假，推理层补「为什么」——判对了要能说清依据，判错了要能说清反证。
   */
  /**
   * 同一性：问的不是「是不是一种」，是「是不是同一个东西」。
   *
   * 「冰是水」判 false 在类属上没错——冰不是水的一种。但答「不是」是错的：
   * 冰就是水，只是固态的水。这里缺的不是义原，是一类关系。
   *   类属（is-a）：A 是 B 的一种 —— 狗是动物
   *   同一（identity）：A 和 B 是同一个东西的两种形态 —— 冰和水
   * 判断依据：两者共享同一个具体物质基底，但带着不同的相态。
   */
  const ABSTRACT_NODE = /^(entity\|实体|thing\|万物|physical\|物质|substance\|物质实体|Attribute\|属性|Property\|特性|Quality\|质量)$/;
  const PHASE_NODE = /^(StateSolid\|固态|StateLiquid\|液态|StateGas\|气态)$/;

  // 相态不在 chain 上（chain 只走第一个父，第一位留给了 H2O），
  // 要从全部祖先里捞。
  function phaseOf(x) {
    // 先看自己的直接父 —— 相态就挂在这一层，而且 ancestors 只走第一个父，
    // 第二位的相态它会漏掉。
    const direct = (sememes[x] && sememes[x].up) || [];
    const hit = direct.find(k => PHASE_NODE.test(k));
    if (hit) return hit;
    const all = [x, ...(sl.sememeAncestors(x) || [])];
    return all.find(k => PHASE_NODE.test(k)) || null;
  }

  function sameSubstance(a, b) {
    if (!a || !b || a === b) return null;
    const ca = sl.sememeChain(a) || [], cb = sl.sememeChain(b) || [];
    if (!ca.length || !cb.length) return null;
    // 两条链共有的具体节点，最靠前的就是最具体的基底
    const shared = ca.filter(x => cb.includes(x) && !ABSTRACT_NODE.test(x));
    if (!shared.length) return null;
    const base = shared[0];
    const sa = phaseOf(a), sb = phaseOf(b);
    // 必须两边都有相态，且相态不同 —— 相态一样就是同一个东西，没有「两种形态」可说
    if (!sa || !sb || sa === sb) return null;
    return { base, aState: sa, bState: sb };
  }

  /**
   * 构成：X 由 Y 构成。
   *   「雾是水」不成立，但不能只说「不对」。雾由水构成，每一颗小水滴都是水，
   *   合起来才是雾。这是第三类关系，和 is-a、identity 都不同：
   *     is-a     雾是一种悬浮物   分类，两边都是类
   *     identity 冰是水           同一个东西的两种形态
   *     made-of  雾由水构成       只有一边是，另一边是成分
   */
  /**
   * 属性：X 是硬的、铁是银白色的。
   *   「铁是硬的」不是分类 —— 铁不是一种硬。属性值本身有 up 指向维度
   *   （hard → hardness），拿宾语那条链去对上物身上记的维度，就知道问的是哪一项。
   */
  function propOf(a, b) {
    const tbl = (sl.physicalProps || {})[a];
    if (!tbl) return null;
    const cb = sl.sememeChain(b) || [b];
    for (const [dim, val] of Object.entries(tbl)) {
      if (!dim.includes('|')) continue;   // mohs 这类数值字段不是属性维度
      // 反过来也要认：问的是维度的父类（「铁有颜色」问 Color|颜色，
      //   表里记的是 ColorValue|颜色值），维度在 b 下面也算命中。
      if (dim !== b && !cb.includes(dim) && !(sl.sememeAncestors(dim) || []).includes(b)) continue;
      // 反向也认：问「水是液体」，表里值是 StateLiquid|液态，
      //   而 liquid|液体 是 液态 的下位 —— 说的是同一个相态，只是粒度不同。
      //   只认正向会判成 false，等于说「水不是液体」。
      return { dim, val, hit: (val === b || isA(val, b) || isA(b, val)) };
    }
    return null;
  }

  // 属性比较。硬度有多个标度 —— 莫氏给矿物，Janka 给木材，布氏/洛氏给工程金属。
  //   三级 fallback：
  //     ① 同标度都有精确值 → 比数字（铁4.0 vs 铅1.5）
  //     ② 标度不同 → 比跨标度粗档（铁3档 vs 木2档）。粗档问的是"什么能划动它"，
  //        所有硬度标度最终都在回答这个问题，所以这是公共尺子
  //     ③ 粗档也相同 → 说不出。只差一点的时候粗档分不出来，硬判就是猜
  //   精确值不可换算不等于完全不可比 —— 差距大时粗档就够判了。
  const HARD_RANK = { 'soft|软': 1, 'hard|硬': 2, 'very_hard|很硬': 3 };

  function harderThan(a, b) {
    const P = sl.physicalProps || {};
    const ta = P[a], tb = P[b];
    if (!ta || !tb) return null;
    const ma = ta.mohs, mb = tb.mohs;
    if (typeof ma === 'number' && typeof mb === 'number') {
      if (ma === mb) return null;
      return { dim: 'hardness|硬度', by: 'mohs', va: ma, vb: mb, harder: ma > mb };
    }
    // 粗档可以是数字，也可以是 [min,max] 区间。区间不重叠才判 ——
    //   钢跨 3-5 档，拿一个数跟玻璃(4档)比就是瞎猜。
    const span = (v) => (Array.isArray(v) ? v
      : (typeof v === 'number' ? [v, v] : null));
    const ra = span(ta.hard_class), rb = span(tb.hard_class);
    if (ra && rb) {
      if (ra[0] > rb[1]) return { dim: 'hardness|硬度', by: 'class', va: ra, vb: rb, harder: true };
      if (ra[1] < rb[0]) return { dim: 'hardness|硬度', by: 'class', va: ra, vb: rb, harder: false };
      return null;   // 区间重叠，分不出来
    }
    const ha = ta['hardness|硬度'], hb = tb['hardness|硬度'];
    if (!ha || !hb) return null;
    const qa = HARD_RANK[ha], qb = HARD_RANK[hb];
    if (!qa || !qb || qa === qb) return null;
    return { dim: 'hardness|硬度', by: 'qual', va: ha, vb: hb, harder: qa > qb };
  }

  // 同一维度上比任意值：目前只有硬度有可比数据
  function compareProp(a, b, dim) {
    if (!dim || dim === 'hardness|硬度') return harderThan(a, b);
    return null;
  }

  function madeOf(a, b) {
    const v = sememes[a];
    if (!v || !Array.isArray(v.made_of) || !v.made_of.length) return null;
    const cb = sl.sememeChain(b) || [];
    const hit = v.made_of.find(m => m === b || cb.includes(m));
    return hit ? { base: hit } : null;
  }

  function judgeWithChain(sent, noAsk = false) {
    // 区别 —— 「质量和重量有什么区别」「正弦和余弦的区别」。
    //   必须抢在最前面，原因和谱系段一样：这类句子带「和」「的」「是」，
    //   掉进任何一条陈述句判定都会被读成「X 是 Y」或谓词结构，答出「不满足要求」。
    //   区别既不是分类也不是因果：两者不是上下位，谁也不产生谁。
    //   区别是「在哪一分岔」，必须写在义原身上（vs 字段），否则每次回答都是临时编。
    {
      const s10 = sent.replace(/[？?。！!]/g, '');
      let mA = /^(.*?)(?:和|与|跟)(.*?)有什么(?:区别|不同|差异|差别)/.exec(s10);
      if (!mA) mA = /^(.*?)(?:和|与|跟)(.*?)(?:怎么|如何)(?:区分|分辨)/.exec(s10);
      if (!mA) mA = /^(.*?)(?:和|与|跟)(.*?)(?:之间)?(?:的)?(?:区别|不同|差异|差别)/.exec(s10);
      const a10 = mA && mA[1] ? mA[1].replace(/^(请问|那么|所以|那)/, '').trim() : '';
      const b10 = mA && mA[2] ? mA[2].replace(/[的了吗呢]$/, '').trim() : '';
      if (a10 && b10) {
        const g10 = causalGraph();
        const ct10 = contrastOf(g10, a10, b10, { sememes });
        if (ct10) {
          return { ok: true, pred: 'contrast', schema: 'contrast', r: ct10, G: g10,
                   say: renderSay({ schema: 'contrast', r: ct10, G: g10 }) };
        }
      }
    }

    // 太阳系 —— 「地球公转周期是多少」「地球绕太阳一圈要多久」。
    //   这一段不引入任何新知识：走的是万有引力→向心力→线速度→周期四条已有法则。
    //   行星的质量和轨道半径是外部实测参数，挂在义原的 facts 上，不是算出来的。
    //   为什么值得单独一段：地面上的题参数是人给的、答案当场能看见；
    //     太阳系离一亿公里以上，它给的答案却要跟天文观测对得上 —— 对上了才算真会算。
    {
      const s11 = sent.replace(/[？?。！!]/g, '');
      let m11 = /^(.*?)(?:绕太阳|绕日)?(?:的)?(?:公转)(?:周期|速度|轨道半径)(?:是|为|有|要|需要)?(?:多少|多长|多久|几[天年])/.exec(s11);
      if (!m11) m11 = /^(.*?)(?:绕太阳|绕日)(?:转|跑)?(?:一圈|一周)(?:要|需要)?(?:多久|多长时间|多少天|多少年)/.exec(s11);
      if (!m11) m11 = /^(.*?)(?:的)?(?:公转)?(?:周期|轨道速度)(?:是|为)(?:多少|多长|多久)/.exec(s11);
      const sub11 = m11 && m11[1] ? m11[1].replace(/^(请问|那么|所以|那)/, '').trim() : '';
      if (sub11) {
        const a11 = R.analyze(sub11);
        const w11 = ((a11 && a11.words) || []).filter(w => w.pick);
        const hit11 = w11.length ? w11[w11.length - 1].pick : null;
        // 整串先试，分词后试 —— 和 mathform 段同一个道理。
        const tr11 = traceOrbit(sememes, sub11) || (hit11 && traceOrbit(sememes, hit11));
        if (tr11 && tr11.ok) {
          return { ok: true, pred: 'solar', schema: 'solar', r: tr11, G: causalGraph(),
                   say: renderSay({ schema: 'solar', r: tr11, G: causalGraph() }) };
        }
      }
    }

    // 谱系 —— 「拓扑学从哪来」「抽象代数是怎么来的」。
    //   这不是因果也不是分类，问的是历史来路，要走 math_lineage 那张图。
    //   必须抢在最前面，两个原因：
    //     这类句子带「是」「的」，掉进任何一条陈述句判定都会被读成「X 是 Y」
    //       然后答「不对」—— 可它压根不是在问 X 是不是 Y。
    //     也不能让 ask 接走：ask 会把「从哪来」当 src（来源），去因果表里找边，
    //       答成「因果表里没有指向它的边」—— 边不在因果表里，在谱系表里。
    if (/从哪(儿)?来|从哪(儿)?长出来|怎么来的|是怎么来|的来路|的来源|的来历/.test(sent)) {
      const bare = sent.replace(/[？?。！!]/g, '')
        .replace(/(从哪(儿)?来|从哪(儿)?长出来|怎么来的|是怎么来|的来路|的来源|的来历).*$/, '')
        .replace(/^(请问|那么|所以|那|说起来)/, '');
      const a5 = R.analyze(bare);
      const w5 = ((a5 && a5.words) || []).filter(w => w.pick);
      let hit5 = w5.length ? w5[w5.length - 1].pick : null;
      // 词面对不上就按中文名再找一遍。
      //   「微积分」在义原库挂在 calculus 那条下，谱系图里却是 hist_calculus|微积分
      //   —— 两张表各用各的 ID，直接拿 pick 去 lin.has() 必然落空。
      //   这不是分词错，是两个库的命名空间没对齐，按 cn 反查最省事。
      const g5 = causalGraph();
      if (!hit5 || !g5.lin.has(hit5)) {
        const MLn = (sl.mathLineage && sl.mathLineage.nodes) || {};
        const found = Object.keys(MLn).find(k => (MLn[k].cn || '') === bare.trim());
        if (found) hit5 = found;
      }
      if (hit5 && g5.lin.has(hit5)) {
        const lr = lineage(g5, hit5);
        return { ok: true, pred: 'lineage', schema: 'lineage', r: lr, G: g5,
                 say: renderSay({ schema: 'lineage', r: lr, G: g5 }) };
      }
    }

    // 问归属 —— 「求导属于哪个数学分支」。
    //   这不是陈述句，是问句。reason.js 的 belong 句式会把它读成
    //   「求导属于[分支]」这个类别，再判 isA(求导, 分支) = false，
    //   答出「不对。求导不是分支。」—— 自信的错答，比不知道更糟。
    //   数据一直都在：每个数学概念的 up 链最终通到 math_object，
    //   路上第一个分科节点就是答案。缺的从来不是数据，是问句没被认出来。
    //   门槛卡在「分支/学科/科目/门」上：不问分支的「属于」原样放行，
    //   「财产属于国家」不该被这条截走。
    if (/属于(哪个|什么|哪一?)(数学)?(分支|学科|科目|门)|是哪个(数学)?(分支|学科)|归哪一?(科|门|分支)|哪个(数学)?分支的/.test(sent)) {
      const bare6 = sent.replace(/[？?。！!]/g, '')
        .replace(/(属于|是|归).*$/, '')
        .replace(/^(请问|那么|所以|那)/, '').trim();
      const a6 = R.analyze(bare6);
      // 「分支」自己会被切成 branch|支，句尾取最后一个词就取到它 —— 先剔问句模板词再取
      const SKIP6 = new Set(['branch|支', 'BelongTo|属于', 'FuncWord|功能词', 'NounUnit|名量',
                             'math|数学', 'knowledge|知识', 'symbol|符号', 'Quantity|数量']);
      const w6 = ((a6 && a6.words) || []).filter(w => w.pick && !SKIP6.has(w.pick));
      const hit6 = w6.length ? w6[w6.length - 1].pick : null;
      const g6 = causalGraph();
      const o6 = { sememes, mathLineage: sl.mathLineage };
      // 概念节点缺失时（如「微积分」义原库里只有 knowledge|知识）按中文名再兜一次
      let br6 = (hit6 && branchOf(g6, hit6, o6)) || branchOf(g6, bare6, o6);
      // 同名兜底：一个中文名可能挂着两个义原。
      //   勾股定理既是 theorem|定理 下的 pythagorean_theorem（这条链不通分科），
      //   也是 triangle|三角形 下的 thm_pythagoras（这条通几何）。
      //   分词只 pick 到一个，走不通就以为「没有归属」—— 缺的是哪条链能走，不是这个知识没有。
      if (!br6) {
        const cn6 = (hit6 && sememes[hit6] && sememes[hit6].zh) || bare6;
        if (cn6) {
          if (!ZH_IX) {
            ZH_IX = new Map();
            for (const k in sememes) {
              const z = sememes[k] && sememes[k].zh;
              if (!z) continue;
              if (!ZH_IX.has(z)) ZH_IX.set(z, []);
              ZH_IX.get(z).push(k);
            }
          }
          for (const sib of (ZH_IX.get(cn6) || [])) {
            if (sib === hit6) continue;
            const b6 = branchOf(g6, sib, o6);
            if (b6 && (b6.branch || b6.cross)) { br6 = b6; break; }
          }
        }
      }
      if (br6) {
        return { ok: true, pred: 'branch', schema: 'branch', r: br6, G: g6,
                 say: renderSay({ schema: 'branch', r: br6, G: g6 }) };
      }
      // 问句认出来了，可这个词不在分科表里 —— 不能放它掉下去。
      //   下面 belong 句式会把它读成「X 属于[分支]」，判 isA(X, 分支) = false，
      //   答「不对，简谐运动不是分支」。这是把「查不到它的分科」说成了
      //   「它不是分支」—— 前者是知识边界，后者是分类判断，两句话不是一回事。
      //   物理概念问数学分科尤其容易撞上：简谐运动的 up 走「运动」那条链，
      //   根本不通数学，branchOf 必然返回 null。
      const miss6 = { kind: 'branch', X: hit6 || bare6, branch: null, unknown: true };
      return { ok: null, pred: 'branch', schema: 'branch', r: miss6, G: g6,
               say: renderSay({ schema: 'branch', r: miss6, G: g6 }) };
    }

    // 跨领域 —— 「简谐运动用到什么数学」「余弦和物理什么关系」。
    //   这既不是归属（简谐运动不归数学任何一科），也不是谱系（数学史里没有物理节点）。
    //   问的是两门课在哪一处接上，走 core/cross_index.json 那张表。
    //   放在归属后面：问「属于哪个分支」的句子先被上面截走，不会落到这里。
    {
      const s7 = sent.replace(/[？?。！!]/g, '');
      let m7 = /^(.*?)(?:和|与)(?:数学|物理)(?:有什么|是什么|的)?(?:关系|接点|联系)/.exec(s7);
      if (!m7) m7 = /^(.*?)(?:用到|用了|用)(?:什么|哪些|哪)(?:数学|数学工具|数学知识)/.exec(s7);
      if (!m7) m7 = /^(.*?)(?:靠)(?:什么|哪些)数学/.exec(s7);
      if (!m7) m7 = /^(.*?)在物理里(?:怎么|如何)(?:用|用上|用得到|派上用场)/.exec(s7);
      const head7 = m7 && m7[1] ? m7[1].replace(/^(请问|那么|所以|那)/, '').trim() : '';
      if (head7) {
        const a7 = R.analyze(head7);
        const w7 = ((a7 && a7.words) || []).filter(w => w.pick);
        const hit7 = w7.length ? w7[w7.length - 1].pick : null;
        const g7 = causalGraph();
        const o7 = { sememes, crossIndex: sl.crossIndex, mathLineage: sl.mathLineage };
        const cr7 = (hit7 && crossOf(g7, hit7, o7)) || crossOf(g7, head7, o7);
        if (cr7) {
          return { ok: true, pred: 'cross', schema: 'cross', r: cr7, G: g7,
                   say: renderSay({ schema: 'cross', r: cr7, G: g7 }) };
        }
      }
    }

    // 数学形式 —— 「简谐运动的数学形式是什么」「余弦是哪条法则的关系式」。
    //   上一段（cross）问「两门课在哪接上」，答的是 why，给人看。
    //   这一段问「这条关系落在哪一类数学结构上」，答的是结构名，能拿去算。
    //   物理不是一堆概念，是几个属性之间的数学关系 ——
    //   加速度、速度、时间、位移这四个量本身不含数学，含数学的是 v=v0+at 这个式子。
    //   所以桥不在概念上，在关系上。放在 cross 后面：讲道理的问法先被上面截走。
    {
      const s9 = sent.replace(/[？?。！!]/g, '');
      // 力学总账先截 —— 问的是分布，不是某一个对象。
      if (/^力学.*(?:几类|多少类|哪些|什么).*(?:数学|结构|函数)/.test(s9)
        || /^力学(?:的)?(?:法则|定律|公式).*(?:数学结构|几类|多少类)/.test(s9)) {
        const cen = formCensus({ sememes });
        if (cen && cen.total) {
          return { ok: true, pred: 'census', schema: 'census', r: cen, G: causalGraph(),
                   say: renderSay({ schema: 'census', r: cen, G: causalGraph() }) };
        }
      }
      let m9 = /^(.*?)(?:的)?(?:数学形式|数学结构|函数形式|关系式)(?:是|为|属于)(?:什么|啥|哪一类|哪种|哪类)/.exec(s9);
      if (!m9) m9 = /^(.*?)(?:是|属于)(?:什么|哪种|哪一类|哪类)(?:数学)?(?:函数|数学结构|关系式)/.exec(s9);
      if (!m9) m9 = /^(.*?)(?:落到|对应)(?:哪一类|哪种|什么)(?:数学|函数|结构)/.exec(s9);
      if (!m9) m9 = /^(.*?)(?:是|对应|属于)(?:哪条|哪些|哪个|什么)(?:物理)?(?:法则|定律|公式|关系式)/.exec(s9);
      const head9 = m9 && m9[1] ? m9[1].replace(/^(请问|那么|所以|那)/, '').trim() : '';
      if (head9) {
        // 「匀变速直线运动的位移和时间」—— 整串拿去查必然落空。
        //   真主语是「匀变速直线运动」，「的位移和时间」是在指定要哪两个量之间的关系。
        //   这正是「物理是几个属性之间有数学关系」的落点：问的不是概念，是量对。
        let subj9 = head9, qty9 = null;
        const mq9 = /^(.+?)的(.+)$/.exec(head9);
        if (mq9) {
          const parts = mq9[2].split(/和|与|跟|、/).map(s => s.trim()).filter(Boolean);
          // 只有切出来的每段都是物理量名、且不止一段时才认这个切法。
          //   「匀变速直线运动的位移和时间」—— 两个量，是真在指定量对，切。
          //   「斜面上的支持力」—— 只有「支持力」一个量，这是「修饰语+的+中心词」，
          //     中心词本身就是主语，切了就把主语切没了（问支持力答成「上」）。
          const QTY = new Set(Object.values(SYM_ZH));
          if (parts.length >= 2 && parts.every(p => QTY.has(p))) {
            subj9 = mq9[1].trim(); qty9 = parts;
          }
        }
        const a9 = R.analyze(subj9);
        const w9 = ((a9 && a9.words) || []).filter(w => w.pick);
        const hit9 = w9.length ? w9[w9.length - 1].pick : null;
        const g9 = causalGraph();
        const o9 = { sememes, qty: qty9 };
        // 整串先试，分词结果后试 —— 分词会把「重力沿斜面的分量」切成「斜面」，
        //   于是问分量答成斜面，主语整个错了。整串能精确命中义原时，那个才是主语。
        const mf9 = mathFormOf(g9, subj9, o9) || (hit9 && mathFormOf(g9, hit9, o9));
        if (mf9) {
          return { ok: true, pred: 'mathform', schema: 'mathform', r: mf9, G: g9,
                   say: renderSay({ schema: 'mathform', r: mf9, G: g9 }) };
        }
      }
    }

    // 先看是不是事件句。是的话走事件链——不然「人在北京会面了朋友」
    // 会被判断句的读法读成「人位于朋友」。
    // 「有」字句先走：铁有金属光泽。这不是「拥有」——
    //   own|有 要求施事是人，铁不是人，走事件路径会直接报错。
    //   宾语是属性维度/属性值时，说的就是「具有属性」。
    const hv = R.judgeHave(sent);
    if (hv) {
      const pr = propOf(hv.SU, hv.O);
      if (!pr) return { ...hv, ok: null, say: null, pred: 'have' };
      // 问的是维度本身（铁有硬度）→ 有这个维度就算有；
      //   问的是具体值（铁有金属光泽）→ 得比对上
      const zz = x => (sememes[x] && sememes[x].zh) || String(x).split('|')[1] || x;
      const isDim = pr.dim === hv.O;
      // 值是「无」类的一律算没有，不管问的是维度还是具体值。
      //   「钻石有颜色」——无色在分类上确实是颜色的下位（isA 返回 true），
      //   可「无色」说的就是没有颜色，分类对不代表语用对。
      //   「木头有光泽」同理，无光泽也是光泽的一个值。
      const none = /^无/.test(zz(pr.val));
      const has = none ? false : (isDim ? true : pr.hit);
      const said = renderSay({ pred: 'have', subj: hv.subj, obj: hv.obj, has, val: zz(pr.val) });
      // 「没有」把结论翻过来。措辞交给 say —— 它要知道原句是肯定还是否定，
      //   不然「钻石没有颜色」会被回成「不对。钻石没有颜色」。
      const fin = hv.negated ? !has : has;
      const said2 = renderSay({ pred: 'have', subj: hv.subj, obj: hv.obj,
        has, val: zz(pr.val), negated: hv.negated });
      return { ...hv, ok: fin, say: said2, pred: 'have', have: { ...pr, has: fin } };
    }

    // 概念解读实体 —— 两棵树之间的连线。员工是劳动力的出卖者、利润是剩余价值的转化形式。
    //   不是 is-a：员工不是劳动力的一种。放 is-a 之前判，否则被读成类别句判 false。
    const ip = R.judgeInterpret(sent);
    if (ip) {
      const said = renderSay({ pred: 'interpret', subj: ip.subj, obj: ip.obj,
        role: ip.role, hit: ip.hit, alt: ip.alt });
      return { ...ip, ok: ip.hit, say: said, pred: 'interpret' };
    }

    // 辩驳 —— 「失业为什么会存在」「危机为什么会来」。
    //   放在对照之前：辩题是「谁能解释什么」的整层问法，比对两个词的范围更高一层。
    //   必须有疑问形态才触发，否则「失业率是多少」也会被吃进来。
    const db = R.judgeDebate(sent);
    if (db) {
      const said = renderSay({ pred: 'debate', q: db.q, sides: db.sides,
        clash: db.clash, verdict: db.verdict });
      return { ...db, ok: true, say: said, pred: 'debate' };
    }

    // 问句分派 —— 「什么是商品」「商品有什么用」「资本是好是坏」。
    //   这类句子没有「A 是 B」的形状，掉进陈述句判定只会答错题：
    //     「资本是好是坏」→「不对。资本不是坏。资本是凝在东西里的劳动」。
    //   放在辩题之后：有数据支撑的「为什么」必须先走辩题，那是真在解释。
    //   放在对照/组成/is-a 之前：这几条都要求句子里有谓词，
    //     问句剥掉问句词之后本来就不该按陈述句读。
    // 结构性质 / 路径这两类问法必须抢在 ask 之前 —— 「怎么走」会被 ask 认成
    //   how，「起点」会被判成「有」字句。它们问的不是过程也不是拥有，
    //   是图上的形状。认出来就走，认不出来原样放行，不挡别的句式。
    // 「为什么说 X 是 Y」—— 要的是步骤，不是一个「是」字。
    //   这条必须抢在 ask 之前：ask 会把它当 why，剥掉问句词判一句，
    //   答成「因果表里没有指向它的边」，答非所问。
    if (/为什么说|怎么得出|凭什么说/.test(sent)) {
      const rest = sent.replace(/^.*?(为什么说|怎么得出|凭什么说)/, '').replace(/[？?。！!，,]$/, '');
      const a4 = R.analyze(rest);
      const W4 = a4.words.filter(w => w.pick);
      const at = W4.findIndex(w => /^(是|为|属于|归于)$/.test(w.w));
      if (at > 0 && W4[at + 1]) {
        const zz3 = x => (sememes[x] && sememes[x].zh) || String(x).split('|')[1] || x;
        const A4 = W4[at - 1].pick, B4 = W4[at + 1].pick;
        const tr4 = [];
        const ok4 = R.isA(A4, B4, tr4);
        return { ok: ok4, pred: 'whyIsA',
                 say: renderSay({ schema: 'whyIsA', a: zz3(A4), b: zz3(B4), ok: ok4,
                   steps: tr4.map(x => ({ rule: x.rule, from: zz3(x.from), to: zz3(x.to) })) }) };
      }
    }

    if (/起点|终点|怎么走|走到哪|转几圈|一直转/.test(sent)) {
      const a3 = R.analyze(sent);
      const subj = a3.words.find(w => w.pick
        && !/^(起点|终点|有|没有|是|的|吗|呢|怎么|走|到|哪|转|几|圈|一直|下去|能|会)$/.test(w.w));
      if (subj) {
        const zz2 = x => (sememes[x] && sememes[x].zh) || String(x).split('|')[1] || x;
        // 起点/终点问的是结构性质：它在不在回路上。
        if (/起点|终点/.test(sent)) {
          const cyc = R.cycleOf(subj.pick);
          return { ok: !!cyc, pred: 'cycle', subj: subj.w, cycle: cyc,
                   say: renderSay({ schema: 'cycle', term: subj.w,
                     cycle: cyc ? cyc.map(zz2) : null,
                     isProcess: !!(sememes[subj.pick] && (sememes[subj.pick].stages || []).length),
                     want: /终点/.test(sent) ? '终点' : '起点' }) };
        }
        // 怎么走问的是路径：走一遍，带刹车。走不出东西就不接这条 ——
        //   「人怎么走」是问腿，不是问因果链。
        const w2 = R.walk(subj.pick);
        if (w2 && w2.path.length > 1) {
          return { ok: true, pred: 'walk', subj: subj.w, walk: w2,
                   say: renderSay({ schema: 'walk', term: subj.w,
                     path: w2.path.map(zz2), stopped: w2.stopped }) };
        }
      }
    }

    const ask = noAsk ? null : R.askOf(sent);
    if (ask) {
      // 算得出就返回算的结果；算不出时 answerAsk 会给一句「查了哪张表、断在哪」，
      //   那也是一句回答，不能当成没答又掉回陈述句判定。
      const solo = R.answerAsk(sent);
      if (solo) {
        // 出口只有一个：算出来的只是结构，句子一律在这里组。
        //   以前八个答法各自在运算层拼串，等于又开了一个出口 ——
        //   改一处、另一处不动，问和答就对不上。
        // 右脑判不了 —— 让位给左脑，不是补一句，是整条路交出去。
        //   右脑管确定性，左脑管可能性，两条路并列。
        //   右脑答不了却还占着开头说「不知道」，左脑只能在后面挂尾巴，
        //   读者拿到的就还是「不知道」加一句附注，而不是一张可能性单子。
        if (solo.schema === 'noExact') {
          const pb = leftBrainHint(solo.term, sl);
          if (pb && pb.inScope && pb.cands.length) {
            return { ...solo, say: renderSay({ schema: 'possibility', ...pb, term: solo.term, roughZh: solo.roughZh }) };
          }
        }
        return { ...solo, say: renderSay(solo) };
      }
      // why / how / yn 底下压着一个陈述句 —— 判真假仍有意义。
      //   剥掉问句词再判一次，判出来就答，后面挂一句「问的那一层还没有」。
      if (solo === null) {
        const rest = sent.replace(ask.word, '');
        const r2 = rest !== sent ? judgeWithChain(rest, true) : null;
        // 判得出来就答，判不出来但有话可说（数据没覆盖）也答 —— 空着不说
        //   比说「答不上」更糟：用户分不清是没数据还是不会答。
        if (r2 && r2.say) {
          // 是非问判出真假就是答完了。再挂一句「我只能判，不能替你确认」是自相矛盾 ——
          //   前面刚说了「对。矩形是平行四边形，所以矩形是四边形」，后面说不确认。
          if (ask.kind === 'yn' && r2.ok !== null) return { ...r2, ask };
          // 底下那句本身就没判出来，原因更谈不上。两种 tail 不能混用 ——
          //   说「我只能判这句本身对不对」等于声称判过了。
          const tail = r2.ok === null
            ? (ask.kind === 'why'
                ? '你问的是原因 —— 可底下这句本身就没数据可判，原因更谈不上。'
                : ask.kind === 'how'
                  ? '你问的是会怎样 —— 可底下这句本身就没数据可判，过程更谈不上。'
                  : '底下这句本身就没数据可判。')
            : (ask.kind === 'why'
                ? `你问的是原因 —— 因果表 ${((sl.causation && sl.causation.links) || []).length} 条里没有指向这一条的直接来源，我只能判这句本身对不对。`
                : ask.kind === 'how'
                  ? '你问的是会怎样 —— 这一步的过程在因果表里没有记录，我只能判这句本身成不成立。'
                  : '这是非问 —— 我只能判，不能替你确认。');
          return { ...r2, ask, say: renderSay({ schema: 'askTail', body: r2.say, tail }) };
        }
        const kindZh = ask.kind === 'why' ? '原因' : ask.kind === 'how' ? '方式' : '是非';
        return { ok: null, pred: 'ask', ask, say: renderSay({ schema: 'askFail', kindZh }) };
      }
      return solo;
    }

    // 「X 有起点吗」—— 问的不是拥有，是结构性质。
    //   资本循环不是人，没资格当 own 的施事，走「有」字句只会报「不满足要求」。
    //   它问的是：这个东西在因果图上是不是一条回路。是回路就没有起点。
    // 形容词谓语句：工人穷 / 工资低 / 铁硬。
    //   主语后面直接跟一个属性值，没有动词 —— 以前这类句子连门都进不来，
    //   掉到 is-a 里被当名词判，判出「工人不是穷」。
    //   现在认出来了，走属性表：有记录就判，没记录就是没数据。
    //   没数据不等于假 —— 拿缺数据当反证，比不回答更糟。
    const ap = R.judgeAdjPred(sent);
    if (ap) {
      const zz = x => (sememes[x] && sememes[x].zh) || String(x).split('|')[1] || x;
      const pr = propOf(ap.SU, ap.O);
      if (!pr) {
        return { ...ap, ok: null, pred: 'adjPred',
                 say: renderSay({ schema: 'propMiss', subj: ap.subj, obj: ap.obj, dim: ap.dim }) };
      }
      const none = /^无/.test(zz(pr.val));
      const has = none ? false : pr.hit;
      return { ...ap, ok: has, pred: 'adjPred',
               say: renderSay({ pred: 'prop', subj: ap.subj, obj: ap.obj, val: zz(pr.val), hit: has }) };
    }

    // 跨框架对照 —— 马克思的「价值」和西方经济学的「价格」。
    //   放在 is-a 之前：这类句子是「A 是 B」的形状，但两个词不在同一棵分类树里，
    //   交给 is-a 只会判 false 而说不出为什么。
    //   放在 interpretation 之后：框架内部的转化必须先命中，不能被 contested 吃掉。
    const co = R.judgeCorrespond(sent);
    if (co) {
      // sides/topic/A/B 必须一起传 —— 多框架条目靠 sides 判断该取哪一方的立场，
      //   漏传就会退回「马克思/西方」写死的两方措辞，把演化经济学说成马克思。
      const said = renderSay({ pred: 'correspond', subj: co.subj, obj: co.obj,
        rel: co.rel, topic: co.topic, phenomenon: co.phenomenon, stance: co.stance,
        sides: co.sides, A: co.A, B: co.B, diff: co.diff, verdict: co.verdict });
      return { ...co, ok: co.ok, say: said, pred: 'correspond' };
    }

    // 组成与创造 —— 底层实体的两种关系。政府是国家的一部分、商品由劳动创造。
    //   这两种关系不是 is-a：政府不是国家的一种，是国家的一部分。
    //   放 is-a 之前判，否则会被读成类别句判 false。
    const cp = R.judgeCompose(sent);
    if (cp) {
      const said = renderSay({ pred: cp.kind, form: cp.form, subj: cp.subj, obj: cp.obj,
        hit: cp.hit, parts: cp.parts, verb: cp.verb });
      return { ...cp, ok: cp.hit, say: said, pred: cp.kind };
    }

    // 价值归属句先走 —— 它的谓语是「有/创造」，但问的是凝结劳动，不是拥有关系。
    const vj = judgeValueAttrib(sent);
    if (vj) return { ...vj, say: renderSay(vj) };

    const ev = R.judgeEvent(sent);
    if (ev) {
      // 「土地有价值」「机器创造价值」—— 先看这两者之间是不是本来就不该有关系。
      //   查得到就直接照表说，别拿谓词框架硬套。
      const pr = ev.parts || {};
      const aw = (pr.agent && pr.agent.w) || (pr.patient && pr.patient.w);
      const bw = (pr.patient && pr.patient.w) || (pr.result && pr.result.w);
      const ab = (aw && bw && aw !== bw) ? absenceOf(aw, bw) : null;
      if (ab) {
        // 别只说「没有」。理论结论都带定义前提 —— 不写前提，读者会以为自己
        //   问的那个意思也被否了（「土地有价值啊，自然资源的价值不是价值吗」）。
        const head = ab.sense ? `没有 —— 前提是${ab.sense}。` : '没有。';
        const tail = ab.contrast ? `换个义项：${ab.contrast}` : '';
        return { ...ev, ok: false, absence: ab,
                 say: head + ab.why + (tail ? '\n' + tail : '') };
      }
      return { ...eventWithChain(sent), kind: 'event' };
    }

    const j = R.judge(sent);
    // 「铁是硬的」—— 宾语位置那个「的」是形容词谓语标记，不是名词。
    //   分词把它单独切成一个词，又按「最深」挑了 part|部件
    //   （来自「有的放矢」的靶心义，现代汉语里是化石级用法），
    //   于是 O 落到 part|部件，属性表里拿「的」去查维度永远查不到，
    //   输出「铁不是的」—— 话说残了，比答错还难解释。
    //   这里把宾语拨回前一个词，但只在它确实是属性值时才拨：
    //   前一跳的 up 链要能通到 Attribute|属性。
    //   「这本书是我的」不能拨 —— 「我」不是属性值，拨了就把名词性「我的」也吃了。
    if (j && j.obj === '的') {
      const ws = (j.words || []).filter(w => w && w.pick);
      const prev = ws[ws.length - 2];
      if (prev && prev.pick && prev.w !== '是') {
        const chain = sl.sememeChain(prev.pick) || [];
        if (chain.includes('Attribute|属性')) {
          j.obj = prev.w;
          j.O = prev.pick;
          // 「不是」句不能在这里打开 attrAssert —— 打开了就等于把
          //   「铁不是硬的」判成「铁是硬的」，方向整个反掉。
          //   否定走下面那条 attrNeg 分支，让它自己取反。
          // 否定句要显式走 attrNeg：光靠 pred==='neg' 不会进属性分支，
          //   会掉到普通否定 —— 输出「对。铁不是的。铁和的同属物质，是两支」，
          //   结论碰巧对（铁确实不是硬的），但理由是拿分类讲的，讲的不是这件事。
          if (j.pred === 'neg') j.attrNeg = true;
          else j.attrAssert = true;
        }
      }
    }
    // 属性否定句：「铁不是硬的」不是「铁不属于硬这一类」，是「铁不具备硬这个属性」。
    //   属性值不是类别 —— 用类别逻辑会判反，铁明明是硬的，却判成 true。
    //   这里换成属性判断再取反：查铁在硬度维度上记的是什么，跟宾语比。
    // 属性判断句：「水是液体」「铜是红的」。宾语是属性值不是类别，
    //   走 isA 必然 false —— 不是数据错，是问错了问题。
    //   换成属性判断：查主语在这个维度上记的是什么，跟宾语比。
    if (j && j.attrAssert) {
      const pr = propOf(j.SU, j.O);
      // 查不到不是「判为假」，是「没有这一项」。
      //   工人是穷的 —— 属性表里只有铁水木这些物的硬度颜色相态，
      //   社会意义上的人根本没有那张表。判 false 等于说「工人不穷」，
      //   那是拿缺数据当反证。空着不说更糟：用户看到一个 ok=null 的空回答，
      //   分不清是「不成立」还是「没数据」。
      if (!pr) return { ...j, ok: null, say: renderSay({ schema: 'propMiss', subj: j.subj, obj: j.obj }) };
      const z = x => (sememes[x] && sememes[x].zh) || String(x).split('|')[1] || x;
      // 相态、颜色这类值本身是名词，说「水是液体」不说「水是液体的」；
      //   硬、软、透明这类形容词才带「的」。
      // 相态值（固态、液体）是名词，说「水是液体」；颜色值是形容词（红、白），
      //   要说「铜是红的」。ColorValue 不能进这一条，进了就把「的」吞了。
      const nounVal = /^(PhysicState|StateSolid|StateLiquid|StateGas)/.test(pr.dim || '')
                   || /^(StateSolid|StateLiquid|StateGas)/.test(pr.val || '');
      const said = renderSay({ pred: 'prop', subj: j.subj, obj: j.obj,
        val: z(pr.val), hit: pr.hit, noAdj: nounVal });
      return { ...j, ok: pr.hit, say: said, prop: pr };
    }
    if (j && j.attrNeg) {
      const pr = propOf(j.SU, j.O);
      if (!pr) return { ...j, ok: null, say: renderSay({ schema: 'propMiss', subj: j.subj, obj: j.obj }) };
      const z = x => (sememes[x] && sememes[x].zh) || String(x).split('|')[1] || x;
      const holds = !pr.hit;      // 「不是」= 该属性不成立
      const nounVal = /^(PhysicState|StateSolid|StateLiquid|StateGas)/.test(pr.dim || '')
                   || /^(StateSolid|StateLiquid|StateGas)/.test(pr.val || '');
      const said = renderSay({
        pred: 'propNeg', subj: j.subj, obj: j.obj,
        val: z(pr.val), holds, noAdj: nounVal,
      });
      return { ...j, ok: holds, say: said, propNeg: { ...pr, holds } };
    }
    // 「冰不是水」判 true 没错 —— 冰不是液态的水。但理由不是「分属两支」，
    //   是同一堆分子的两种排列。措辞得跟着改，不然把同一性说成了分类。
    if (j && j.ok === true && j.pred === 'neg') {
      const idt = sameSubstance(j.SU, j.O);
      if (idt) {
        const zz = x => (sememes[x] && sememes[x].zh) || String(x).split('|')[1] || x;
        j.say = `对。${j.subj}不是${zz(idt.bState)}的${j.obj}。${j.subj}和${j.obj}是同一种物质，只是形态不同。`;
      }
    }
    // 「X 的轨迹是 Y」—— 跨领域的同一性，不是分类。
    //   轨迹不是抛物线的一种，轨迹的形式才是抛物线。走 isA 会答「轨迹是信息」——
    //   主语被切成「轨迹」了，真正的主语是「平抛运动的轨迹」。
    //   答案在 cross_index 的 form_is 边上：那条边说的就是「X 的形式是 Y」。
    if (j && j.ok === false && (j.pred === 'is' || j.pred === 'isA')) {
      const s8 = String(sent).replace(/[？?。！!]/g, '');
      const mcf = /^(.+?)的(轨迹|图像|形式|曲线)是(.+)$/.exec(s8);
      if (mcf) {
        const A8 = mcf[1].trim(), K8 = mcf[2], B8 = mcf[3].trim();
        const g8 = causalGraph();
        const o8 = { sememes, crossIndex: sl.crossIndex };
        const cA = crossOf(g8, A8, o8);
        const hit8 = cA && cA.links.find(l => l.rel === 'form_is'
          && (g8.zh(l.other) === B8 || String(l.other).split('|')[1] === B8));
        if (hit8) {
          return { ...j, ok: true,
            say: `对。${A8}的${K8}就是${B8}。${hit8.why}` };
        }
      }
    }

    if (!j || j.ok === null || j.ok === undefined) return j;

    const { SU, O, pred, roleOk, subj, obj, qual } = j;

    // 先按「这句话说的事」去证，不看运算层的初判。
    // 运算层是单步，遇到「巴黎在西欧」这种要跨一步的会判错，推理层能补上。
    const P = (pred === 'neg') ? 'not' : (pred === 'loc' ? 'in' : 'isA');

    // 词面优先：推理层的 resolve 和 capitalOf 能处理中文，pick 有时会落到更宽的类
    //   巴黎 没有自己的义原节点，pick 落到 city|市；但词面走词表能拿到「法国首都」
    let tree = prove([P, subj, obj]);
    if (!tree) tree = prove([P, SU, O]);

    // 肯定句证不出来 → 反证「它不是」，用来解释为什么判错
    let counter = null;
    if (!tree && pred !== 'neg') {
      counter = prove(['not', subj, obj]) || prove(['not', SU, O]);
    }

    // 首都这种角色句：类属证不出来时看是不是首都关系
    //   「北京是中国的首都」——限定语「中国」才是国家，宾语「首都」是角色
    if (!tree && roleOk) {
      if (qual) tree = prove(['capitalOf', subj, qual]) || prove(['capitalOf', SU, j.Q]);
      if (!tree) {
        const cap = capitalOf(subj) || capitalOf(SU);
        if (cap && (cap.country === O || sememes[cap.country]?.zh === obj)) {
          tree = prove(['capitalOf', subj, obj]) || prove(['capitalOf', SU, O]);
        }
      }
    }

    // 推理层证成了但运算层判错 → 以推理层为准，翻过来
    let ok = tree ? true : j.ok;
    const flipped = !!tree && j.ok === false;

    // 翻案时运算层那句还是旧结论，要换掉
    let said = j.say;
    if (flipped && tree) {
      const body = say(tree).replace(/^成立。/, '');
      said = (pred === 'loc') ? `对。${subj}在${obj}。${body}`
        : (pred === 'neg') ? `对。${subj}不是${obj}。${body}`
        : `对。${subj}是${obj}。${body}`;
    }

    const chain = tree ? explain(tree) : (counter ? explain(counter) : []);

    // 类属证不出来，但两者是同一物质的不同形态 —— 这时候不能只答「不是」。
    //   「冰是水」问的是同一性，不是类属。答「不是」字面上就错了。
    //   句子交给 say.js 用语法规则组，不在这里写死 ——
    //   冰是水、霜是水、雪是水共用同一套句式，只换论元。
    const zn = x => (sememes[x] && sememes[x].zh) || String(x).split('|')[1] || x;
    // 义原名不一定是人话：H2O 的义原名是「水分子」，可说「冰是固态的水分子」别扭。
    const PLAIN = { 'H2O|水分子': '水' };
    // 口语名优先从义原自己的 plain 字段取。
    //   为什么要单独一层：「失业是社会实体」不算错，但没人这么说话。
    //   义原名是分类用的（社会实体 / 社会过程 / 概念），说给人听要换成
    //   「实打实存在的东西」「真在发生的事」。这一层只影响措辞，不参与推理。
    const plain = x => (sememes[x] && sememes[x].plain) || PLAIN[x] || zn(x);

    let identity = null, made = null, prop = null;

    if (ok === false && (pred === 'is' || pred === 'isA')) {
      // ① 同一物质的不同形态 —— 冰是水
      const idt = sameSubstance(SU, O);
      if (idt) {
        const r = renderSay({
          pred: 'identity', subj, obj,
          base: plain(idt.base),
          phaseA: zn(idt.aState),
          phaseB: zn(idt.bState),
          baseIsObj: (O === 'water|水'),
        });
        if (r) { identity = idt; said = r; }
      } else {
        // ② 构成 —— 雾由水构成，但雾不是水
        const md = madeOf(SU, O);
        if (md) {
          const r = renderSay({
            pred: 'made_of', subj, obj: plain(md.base),
            sole: (sememes[SU].made_of || []).length === 1,
          });
          if (r) { made = md; said = r; }
        } else {
          // ③ 属性 —— 铁是硬的。属性值有 up 指向维度，靠这条链对上物身上记的项。
          const pr = propOf(SU, O);
          if (pr) {
            const r = renderSay({ pred: 'prop', subj, obj, val: plain(pr.val), hit: pr.hit });
            if (r) { prop = pr; said = r; if (pr.hit) ok = true; }
          } else {
            // ④ 都不成立 —— 说不对，再说它是什么。不甩一条链。
            const c = sl.sememeChain(SU) || [];
            const cls = (c[1] && !ABSTRACT_NODE.test(c[1]) && plain(c[1]) !== obj) ? plain(c[1]) : null;
            const r = renderSay({ pred: 'not', subj, obj, cls });
            if (r) said = r;
          }
        }
      }
    } else if (ok === true && (pred === 'is' || pred === 'isA')) {
      // 类属成立 —— 从已知推到结论：冰是水，水是化合物，所以冰是化合物。
      //   不输出「冰 › 水分子 › 化合物 › …」，那是数据结构转储不是话。
      const c = sl.sememeChain(SU) || [];
      const i = c.indexOf(O);
      // 中间那一跳取「离主语最近的上位」，不取「离宾语最近的下位」——
      //   说「商品是劳动产品，劳动产品是实实在在的东西」，
      //   不说「商品是人做的事，人做的事是实实在在的东西」：后者是链上最粗的那层，说了等于没说。
      let mid = (i > 1) ? c[1] : null;
      if (mid && (plain(mid) === subj || plain(mid) === obj)) mid = null;
      // 宾语用词面：说「糖类是碳水化合物」，不说「糖类是糖类」。
      //   只有词面是义原名（水分子）时才换成好说的那个（水）。
      let objZh = (plain(O) === zn(O)) ? obj : plain(O);
      // 宾语和主语撞了就说义原名：「水是水分子」不能变成「水是水」
      if (objZh === subj) objZh = obj;
      const r = renderSay({ pred: 'is', subj, obj: objZh, mid: mid ? plain(mid) : null });
      if (r) said = r;
    }

    // 主语换层了（商品 ↔ 商品形式、工资 ↔ 工钱）——
    //   这两层是分开建的两个义原，只说「是」就把它们抹成一句话了。
    //   要把两层都摆出来，再点明这句说的是哪一层。
    if (j.swap) {
      const cat = k => ((sl.sememeChain(k) || []).includes('concept|概念'));
      const A = zn(j.swap.to), B = zn(j.swap.from);
      const ent = cat(j.swap.to) ? B : A;
      const con = cat(j.swap.to) ? A : B;
      said = ok
        ? `对。${subj}分两层看：实物层是${ent}，范畴层是${con}。这句说的是${cat(j.swap.to) ? '范畴' : '实物'}那一层。`
        : `不对。${subj}就是${obj}。${subj}分两层看：实物层是${ent}，范畴层是${con}。`;
    }

    // 数量短语单独判：它说的不是「是什么」，是「此刻什么样」。
    // 两件事都成立时并到一条链里；量词判不了就不掺和类属结论。
    const qty = QTY.judge(sent);

    return {
      ...j,
      ok,
      flipped,
      say: said,
      chain: qty.chain.length ? [...chain, ...qty.chain] : chain,
      qty,
      identity,
      made,
      prop,
      why: tree ? say(tree) : (counter ? `不对。${say(counter).replace(/^成立。/, '')}` : null),
    };
  }

  /**
   * 事件句 + 角色推导链。
   * 每个参与者为什么能 / 不能坐那个位置，逐条给依据。
   */
  function eventWithChain(sent) {
    const e = R.judgeEvent(sent);
    if (!e) return e;
    const chains = (e.checks || []).map(c => {
      const role = c.role;
      const a = c.id;
      let t = a ? prove(['canBe', e.V, role, a]) : null;
      // 「见面」这类动词用的是 partner 不是 patient，语义上都是另一个人
      if (!t && a && role === 'patient') t = prove(['canBe', e.V, 'partner', a]);
      return { ...c, chain: t ? explain(t) : [], why: t ? say(t) : null };
    });
    return { ...e, checks: chains, qty: QTY.judge(sent) };
  }

  return {
    reasoner: R,
    prove, explain, say, capitalOf, checkFact, resolve, RULES,
    judgeWithChain, eventWithChain,
    judgeQty: QTY.judge, qty: QTY,
    // 属性比较：铁比铅硬
    harderThan, compareProp,
    // 生成侧：状态 → 量词。说得出，就得读得回去。
    sayQty: QTY.sayQty,
    // 反过来：这个词该怎么量。判出非常规时用得上。
    adviseQty: QTY.advise,
    // 便捷入口
    inferIn: (a, b) => prove(['in', a, b]),
    inferIsA: (a, b) => prove(['isA', a, b]),
    inferNot: (a, b) => prove(['not', a, b]),
    inferCapital: (a, b) => prove(['capitalOf', a, b]),
  };
}
