/**
 * 证伪 —— 假设目标成立，看能不能推出矛盾。
 *
 * 为什么需要这个：
 *   `prove` 说「证不出来」，只等于「没找到路」。用户没法判断这条到底是不成立，
 *   还是知识库不够。两者混在一起，缺口报告就没有诊断价值 —— 你分不清
 *   是该补定理，还是该告诉用户「这条本来就错」。
 *
 * 反证法把这件事分开：
 *   假设成立 + 推出矛盾  → 确定不成立
 *   假设成立 + 推不出矛盾 → 仍然不知道（可能不成立，也可能缺知识）
 *
 * 矛盾从哪来：
 *   不是靠深推。深推是危险的 —— 假设本身是假的，从假前提推出来的东西也未必可信，
 *   推得越深越容易撞出「假矛盾」。所以只在浅层找「结构上不可能同时成立」的组合。
 *
 *   ① 自己跟自己：perp_ll(X, X)、para_ll(X, X)、meet(X, X) —— 恒假
 *   ② 在面内 vs 不在面内：in(X, α) 与 not_in(X, α) 不能同时成立
 *   ③ 线在面内却垂直于该面：perp_lp(X, α) 与 in(X, α) —— 垂直于一个平面，
 *      至少得从平面里穿出去，整条线躺在里面是不可能的
 *   ④ 同一条线同时平行和垂直同一个平面：para_lp(X, α) 与 perp_lp(X, α)
 *
 * 这四条都是「结构矛盾」，不依赖任何额外定理，所以结论可靠。
 */

import { parse, instantiate, varsOf, unify } from './prove.js';
import { evalGuard } from './guard.js';

/** 对易谓词 —— 假设 X ⊥ Y 的时候，Y ⊥ X 也一起假设。 */
const SYM = new Set(['perp_ll', 'para_ll', 'meet', 'perp_pp', 'para_pp', 'sq']);

/**
 * 环状谓词 —— 参数是四边形的四个顶点，绕一圈回到起点。
 *
 * 同一个四边形的四种环旋转写法在几何上是同一件事，但作为绑定入口它们不一样：
 *   rect_quad(?p,?q,?r,?s) 从 (A,B,C,D) 出发只能绑出 AB ⊥ BC，
 *   从 (B,C,D,A) 出发才能绑出 BC ⊥ CD。
 * 所以「库里存几条环序」不是书写重复问题，是「给下游几个入口」的问题 ——
 * 这也是 quadParas 里那个 rots = isRect ? 4 : 2 的来源。
 *
 * 但那个参数是把答案写在上游：上游得预先知道「矩形要四个入口、平行四边形要两个」。
 * 加一种四边形就要回来改一次，而且猜错就是静默少推。
 * 改成匹配时展开 —— 上游只存一条，谁要用几个入口，自己在匹配时转。
 */
const CYCLIC = new Set(['para_quad', 'rect_quad', 'rhombus_quad', 'square_quad']);

/** 参数必须互不相同的谓词。
 *
 *  和 CYCLIC 那条（四边形四个顶点互不相同）同一个理由，只是判据不是形状。
 *  midpoint(?m,?p,?q) 是「M 是 PQ 的中点」，三个点重一个就不是中点；
 *  collinear(?p,?q,?r) 是「三点共线」，三点重一个就是「一点」。
 *
 *  ang 的第四个参数是度数不是点，但 Set 判的是「所有参数两两不同」，
 *  度数和点名字符串永远不同，所以混在一起判不会误伤。
 *
 *  为什么不做成通用规则「结论里任何变量重复就扔」：
 *  congruent_tri(A,B,C, A,B,C) 是合法的（三角形和自己全等），
 *  sq(A,A,v) 也是合法的（零距离）。通用规则会误杀。
 */
const DISTINCT = new Set(['midpoint', 'collinear', 'ang', 'perp_ll', 'para_ll']);

/** 四元环状谓词的全部环旋转。非环状谓词原样返回。 */
function rotations(f) {
  const p = parse(f);
  if (!p || !CYCLIC.has(p.pred) || p.args.length !== 4) return [f];
  const out = [];
  for (let i = 0; i < 4; i++) {
    const a = [0, 1, 2, 3].map(k => p.args[(i + k) % 4]);
    out.push(`${p.pred}(${a.join(', ')})`);
  }
  return out;
}

/** 把一条事实连同它的反序版本一起塞进数组。 */
function withSym(f) {
  const out = [f];
  const p = parse(f);
  // 反转的是「前两个参数」，不是「整个参数表」。
  //   sq 是三参数（两点 + 长度平方），距离相等没有方向 —— sq(A,C,1) 和
  //   sq(C,A,1) 是同一条。以前这里写死 args.length === 2，sq 落不进来，
  //   于是 SSS 判定要 sq(?r,?p, ?v3) 时，事实里明明存着 sq(A,C,1)，
  //   字符串对不上，证明链断在最后一步，报「缺事实」—— 其实不缺，是没认出来。
  if (p && SYM.has(p.pred) && p.args.length >= 2 && p.args[0] !== p.args[1]) {
    const a = p.args.slice();
    [a[0], a[1]] = [a[1], a[0]];
    out.push(`${p.pred}(${a.join(', ')})`);
  }
  return out;
}

/**
 * 在一组事实里找结构矛盾。
 * 返回第一条矛盾，没有就返回 null。
 */
export function findContradiction(facts, origin = null) {
  const set = new Set(facts);

  // 面名 → 顶点集合。只从 in 事实反推，不额外造数据。
  const ptsOf = new Map();
  for (const f of facts) {
    const m = /^in\(([^,]+), ([^)]+)\)$/.exec(f);
    if (!m) continue;
    if (!ptsOf.has(m[2])) ptsOf.set(m[2], new Set());
    for (const x of m[1].match(/A1|B1|C1|D1|A|B|C|D/g) || []) ptsOf.get(m[2]).add(x);
  }

  for (const f of facts) {
    const p = parse(f);
    if (!p) continue;

    // ① 自己跟自己
    if (SYM.has(p.pred) && p.args.length === 2 && p.args[0] === p.args[1]) {
      return { fact: f, kind: 'self',
               why: `${p.args[0]} 和它自己谈不上${p.pred.split('_')[0] === 'perp' ? '垂直' : '这种关系'}` };
    }

    // ② 在面内 vs 不在面内
    if (p.pred === 'in' && p.args.length === 2) {
      const neg = `not_in(${p.args[0]}, ${p.args[1]})`;
      if (set.has(neg)) {
        return { fact: f, kind: 'in_notin',
                 why: `${p.args[0]} 不能既在 ${p.args[1]} 内又不在 ${p.args[1]} 内` };
      }
    }

    // ③ 线在面内，却垂直于这个面
    if (p.pred === 'perp_lp' && p.args.length === 2) {
      const inF = `in(${p.args[0]}, ${p.args[1]})`;
      if (set.has(inF)) {
        return { fact: f, kind: 'in_plane',
                 why: `${p.args[0]} 整条都在 ${p.args[1]} 里，不可能垂直于它` };
      }
    }

    // ④ 两条线平行，却又相交 —— 相交的线不平行（重合除外，但重合不是「相交于一点」）
    if (p.pred === 'para_ll' && p.args.length === 2 && p.args[0] !== p.args[1]) {
      const meetF = `meet(${p.args[0]}, ${p.args[1]})`;
      if (set.has(meetF)) {
        // 如果这条平行是推出来的，把依据带上 —— 光说「相交不可能平行」，
        //   用户不知道这条平行是假设一路推出来的，会觉得莫名其妙。
        const src = origin && origin.get(f);
        return { fact: f, kind: 'para_meet',
                 why: src
                   ? `由「${src}」推出 ${p.args[0]} ∥ ${p.args[1]}，可它们相交于一点，不可能平行`
                   : `${p.args[0]} 和 ${p.args[1]} 相交，不可能平行` };
      }
    }

    // ⑤ 同两个对象，既平行又垂直 —— 平行和垂直是互斥的两种位置关系
    if ((p.pred === 'perp_ll' || p.pred === 'perp_pp') && p.args.length === 2) {
      const parPred = p.pred === 'perp_ll' ? 'para_ll' : 'para_pp';
      const p1 = `${parPred}(${p.args[0]}, ${p.args[1]})`;
      const p2 = `${parPred}(${p.args[1]}, ${p.args[0]})`;
      const parF = set.has(p1) ? p1 : (set.has(p2) ? p2 : null);
      if (parF) {
        const src = origin && origin.get(parF);
        return { fact: f, kind: 'perp_para_same',
                 why: src
                   ? `由「${src}」推出 ${p.args[0]} ∥ ${p.args[1]}，可已知它们垂直，平行和垂直不能同时成立`
                   : `${p.args[0]} 和 ${p.args[1]} 已经平行，不可能同时垂直` };
      }
    }

    // ⑥ 两个面有公共顶点，却说它们平行
    //    过同一个点的两个不同平面必然相交 —— 这是欧氏几何的基本事实，不需要定理。
    //    正方体里大量斜截面和白给的面共用顶点，这条能把「某条线垂直于斜截面」的假设卡死。
    if (p.pred === 'para_pp' && p.args.length === 2 && p.args[0] !== p.args[1]) {
      const A = ptsOf.get(p.args[0]), B = ptsOf.get(p.args[1]);
      if (A && B) {
        const shared = [...A].filter(x => B.has(x));
        if (shared.length) {
          return { fact: f, kind: 'para_pp_meet',
                   why: `${p.args[0]} 和 ${p.args[1]} 都过 ${shared[0]}，过同一点的两个平面必然相交，不可能平行` };
        }
      }
    }

    // ⑦ 同一条线，同时平行和垂直同一个面
    if (p.pred === 'perp_lp' && p.args.length === 2) {
      const parF = `para_lp(${p.args[0]}, ${p.args[1]})`;
      if (set.has(parF)) {
        return { fact: f, kind: 'perp_para',
                 why: `${p.args[0]} 不可能同时平行和垂直于 ${p.args[1]}` };
      }
    }
  }
  return null;
}

/**
 * 从一组事实出发正向推一轮。
 *
 * 只推「结论变量全都来自前提」的法则 —— 这类推出来的结论是确定的，
 * 不会凭空造出新对象。带 build 的（中位线那种）也走这条路，因为它们算的是
 * 由前提唯一确定的线，不会引入无关的东西。
 *
 * 不做多轮：反证靠的是撞上结构矛盾，不是推得越深越好。推太深，
 * 假前提会污染出一堆假结论，反而把「假矛盾」当成真矛盾。
 */
export function forwardOnce(facts, laws, cap = 400, origin = null, proofMap = null) {
  const set = new Set(facts);

  // 规范化写法 —— 只用于「前提已经完全实例化」时的存在性判断。
  //
  //   为什么要单独建一个：前提全实例化时没有变量可绑，只能问「这条事实在不在库里」，
  //   而这一步原来是拿字符串直接比。字符串的格式不统一：
  //     instantiate 生成  sq(D,A, 1)     —— 逗号后无空格
  //     事实层生成        sq(D, A, 1)    —— 逗号后有空格
  //   语义完全一样，字符串比对却是 false。
  //
  //   代价是实打实的：plane_rhombus_judge_sides_eq（四条边相等 ⇒ 菱形）的第四个前提
  //   sq(?s,?p,?v1) 绑完之后必然全实例化，于是这条判定定理从来没推出过任何东西 ——
  //   不是知识没写，是引擎比对不上，而且不报错、不报警，静默跳过。
  //   菱形底棱锥的「AC ⊥ BD」就是这么断的：没有 rhombus_quad，prop_rhombus_diag_perp
  //   就无从触发，整条链在第一步就没了。
  //
  //   不改成「事实统一用某种格式」的原因：事实有手工写的、有生成的、有从题面抽的，
  //   格式统一只能靠约定，约定就会破。按 parse 结果比，是唯一不看书写习惯的办法。
  const canon = f => {
    const p = parse(f);
    if (!p) return f;
    let args = p.args;
    // 环状谓词再往前一步：四种环旋转是同一个几何事实，归一成字典序最小的那种。
    //   这样 sq(A, B, 1) 和 sq(A,B, 1) 认得出是同一条，
    //   para_quad(A,B,C,D) 和 para_quad(B,C,D,A) 也认得出是同一条。
    //   存储层只留一个代表，推理入口由 rotations 在匹配时补齐 ——
    //   两件事分开：存几条是书写问题，能绑几次是推理问题，不该混在一起。
    if (CYCLIC.has(p.pred) && args.length === 4) {
      let best = args;
      let bestKey = args.join(',');
      for (let i = 1; i < 4; i++) {
        const a = [0, 1, 2, 3].map(k => args[(i + k) % 4]);
        const k2 = a.join(',');
        if (k2 < bestKey) { best = a; bestKey = k2; }
      }
      args = best;
    }
    return `${p.pred}(${args.join(',')})`;
  };
  const normSet = new Set(facts.map(canon));

  // 按谓词建索引。不建的话每个前提都要把所有事实 parse 一遍，
  //   `criterion_lpp` 有 5 个前提、每轮新增三四百条事实，光 parse 就吃掉大半时间。
  const byPred = new Map();
  const idxAdd = f => {
    const p = parse(f);
    if (!p) return;
    if (!byPred.has(p.pred)) byPred.set(p.pred, []);
    byPred.get(p.pred).push(f);
  };
  for (const f of facts) idxAdd(f);

  /* 前提按选择性自动排序 —— 不靠写法则的人凭几何直觉排。
   *
   *   forwardOnce 每步 binds = next.slice(0, cap)，某步绑定数一超 cap，
   *   后面的绑定就被砍掉。而绑定的顺序完全由 premises 数组顺序决定 ——
   *   同一个合取式，写得顺序不同，能推出的结论可以不一样。合取可交换，
   *   但「枚举代价」不可交换。
   *
   *   这不是理论风险，是踩过的：
   *     criterion_lpp 原来是 perp_ll / perp_ll / meet / in / in。
   *     正方体里 perp_ll 有一千多条，前两步自由交叉就是一亿多组，
   *     一截只剩前十几个 ?l，体对角线 AC1 排在后面直接被挤掉。
   *     八个「体对角线垂直中截面」的结论在闭包里凭空消失，
   *     而 prove 反向搜一遍就能证出来 —— 看着像缺知识，实际是引擎截断。
   *     同一个病 criterion_ppar 也有（两条 in 交叉，三万六超 cap）。
   *
   *   贪心：每步选代价最小的前提。
   *     代价 = 谓词索引条数 × 环旋转数 × 2^未绑变量数
   *   完全实例化的前提记 0.5 —— 它不枚举，只是查一下在不在。
   *
   *   排序只影响枚举顺序，不改变语义：合取式换序结论一样。
   *   所以这一步是安全的优化，不是「猜哪条法则有用」。
   */
  const orderPremises = (premises) => {
    const n = premises.length;
    if (n <= 1) return premises;
    const used = new Array(n).fill(false);
    const bound = new Set();
    const out = [];
    for (let step = 0; step < n; step++) {
      let best = -1;
      let bestCost = Infinity;
      for (let i = 0; i < n; i++) {
        if (used[i]) continue;
        const p = parse(premises[i]);
        if (!p) { best = i; bestCost = -1; break; }
        const free = varsOf(premises[i]).filter(v => !bound.has(v)).length;
        let cost;
        if (free === 0) cost = 0.5;
        else {
          const cnt = (byPred.get(p.pred) || []).length;
          const rot = CYCLIC.has(p.pred) ? 4 : 1;
          cost = cnt * rot * Math.pow(2, free);
        }
        if (cost < bestCost) { bestCost = cost; best = i; }
      }
      if (best < 0) break;
      used[best] = true;
      out.push(premises[best]);
      for (const v of varsOf(premises[best])) bound.add(v);
    }
    for (let i = 0; i < n; i++) if (!used[i]) out.push(premises[i]);
    return out;
  };

  const added = [];
  for (const law of laws) {
    // 只用「前提少」的法则做正向推。
    //   判定定理（线面垂直判定、面面垂直判定）有 4-5 个前提，正向枚举是组合爆炸，
    //   而且它们推出来的东西假前提会一路污染。反证要的是快、准，
    //   不是把整条定理树都正着跑一遍。
    if (law.premises.length > 7) continue;
    let binds = [{}];
    for (const prem of orderPremises(law.premises)) {
      const next = [];
      for (const b of binds) {
        const inst = instantiate([prem], b)[0];
        if (!varsOf(inst).length) {
          if (normSet.has(canon(inst))) next.push(b);
          continue;
        }
        const sp = parse(inst);
        if (!sp) continue;
        for (const f of byPred.get(sp.pred) || []) {
          // 环状谓词要四种旋转都试一遍 —— 一个四边形事实就是四个绑定入口。
          for (const ff of rotations(f)) {
            const nb = unify(inst, ff);
            if (nb) next.push({ ...b, ...nb });
          }
        }
      }
      binds = next.slice(0, cap);
      if (!binds.length) break;
    }
    if (!binds.length) continue;
    for (const b of binds) {
      const full = { ...b };
      // 守卫：前提绑上了还不够，还得满足条件。
      //   比如 coord_perp 要推 perp_ll(?ab,?cd)，两条斜率绑上了，
      //   还得 k1·k2 = -1 —— 光有斜率推不出垂直，斜率这个表示本身不含这件事。
      //
      //   为什么不塞进 build 抛异常：那样判断混进了构造函数（build 是「算变量」，
      //   判断不属于它），而且枚举组合是几十乘几十，满足条件的可能只有一对，
      //   上千次里九百多次抛异常。异常变成常规控制流之后，真异常就没人看得见了。
      //
      //   字段叫 when 不叫 guard：guard 已经被 solve.js 占了 252 条，
      //   那是「解方程变形规则能不能用」的枚举标签（u_has_var / c_pos），
      //   读的是 bind 里的 AST 树。这里是「推理结论成不成立」的数值条件，
      //   读的是 full 里的数字。两个消费者、两种数据，挤一个字段会互相拆台：
      //   guardOk 会把表达式当成不认识的标签，evalGuard 会把 u_has_var 当成语法错误。
      //
      //   守卫不通过就 continue，不记 origin、不进 added —— 它什么都没推出来。
      //   不 catch：语法错误应该在装载时被 checkGuard 拦住，跑到这里还抛，
      //   说明有人绕过了装载检查，那就该炸。
      if (law.when && !evalGuard(law.when, full)) continue;
      if (law.build) {
        let ok = true;
        for (const [v, expr] of Object.entries(law.build)) {
          const m = /^([a-z_][a-z0-9_]*)\(([^()]*)\)$/i.exec(String(expr).trim());
          const fn = m && (law._buildFns || {})[m[1]];
          if (!fn) { ok = false; break; }
          const args = m[2].split(',').map(x => x.trim()).filter(Boolean)
            .map(x => (varsOf(x).length ? full[x] : x));
          if (args.some(x => x === undefined || x === null || x === '')) { ok = false; break; }
          try { full[v] = fn(...args); } catch { ok = false; break; }
        }
        if (!ok) continue;
      }
      const concl = instantiate([law.concludes], full)[0];
      if (varsOf(concl).length) continue;         // 还有变量 —— 不是确定结论
      // 把这条结论用到的前提也记下来 —— 只记法则名的话，
      //   能说「由『一垂则全垂』推出」，却说不出「用了哪两条事实」，
      //   等于给了结论不给理由。闭包要能回答「凭什么」，就得存这一层。
      const prems = law.premises.map(pr => instantiate([pr], full)[0]);

      // 自反结论直接扔掉。
      //   这不是「推出了矛盾」，是「这次绑定把两个变量绑成了同一条线」——
      //   比如 rule_perp_lp_ll 把 ?a 和 ?b 都绑成 AB，就会算出 perp_ll(AB, AB)。
      //   那是绑定的退化，不是逻辑矛盾。收进来会把假矛盾当成真矛盾。
      const cp = parse(concl);
      if (cp && SYM.has(cp.pred) && cp.args.length === 2 && cp.args[0] === cp.args[1]) continue;

      // 四边形的四个顶点必须互不相同 —— 和上一条同源：这不是推出了新东西，
      //   是绑定退化了。sq 事实是双向的（sq(P,B) 和 sq(B,P) 都有），
      //   于是「四条边相等 ⇒ 菱形」能绑出 P,B,P,D 这种只有三个点的东西，
      //   甚至 B,P,B,P 这种只有两个点的。它们不是四边形，却被塞进闭包，
      //   再被下游当成前提，一路污染。
      //   实测：菱形底棱锥加这条判定法则后，垃圾 quad 比真 quad 多一个量级。
      if (cp && /_quad$/.test(cp.pred) && new Set(cp.args).size !== cp.args.length) continue;

      // 参数必须互不相同的谓词 —— 和上一条完全同源，只是「互不相同」这件事
      //   不是按形状（quad）而是按语义定的，所以单独一张表。
      //   前向链枚举 coord(?p,..)、coord(?q,..)、coord(?m,..) 三个前提时，
      //   题面只给一条 coord(A,0,0) 的情况下三个变量都能绑到它，
      //   于是推出 midpoint(A, A, A)。那不是「A 是 A 和 A 的中点」这种废话 ——
      //   是「这三个点根本没被区分开」，一条毫无信息量的事实进了闭包，
      //   再被下游当成前提，和 quad 那条一样的污染路径。
      //   实测：coord_midpoint 加进来的第一轮就吐了 midpoint(A,A,A) /
      //   midpoint(B,B,B) / midpoint(M,M,M) 三条垃圾；coord_collinear 同理会吐
      //   collinear(A,A,A)。
      if (cp && DISTINCT.has(cp.pred) && new Set(cp.args).size !== cp.args.length) continue;

      for (const c of withSym(concl)) {
        // 判存在性走规范化，不走字符串 —— 和前提那一侧同一条原则。
        //   set 里可能存着 "rhombus_quad(D, A, B, C)"（正方形来源带空格），
        //   这里推出来的是 "rhombus_quad(D,A,B,C)"（instantiate 生成不带空格），
        //   set.has 判不出来，同一个几何事实就存了两份。
        if (!normSet.has(canon(c))) {
          set.add(c);
          // 新事实要同步进规范化集合 —— normSet 原来只在函数开头建一次，
          //   于是「同一轮里刚推出来的结论」在规范化视角下仍然不存在，
          //   后面别的法则再用同样含义、不同写法把它推一遍，就重复入库了。
          //   实测：补了「邻边相等的平行四边形是菱形」之后，正方体闭包多出 24 条
          //   rhombus_quad，全部是既有 24 条的无空格版本（instantiate 生成
          //   "rhombus_quad(D,A,B,C)"，正方形来源是 "rhombus_quad(D, A, B, C)"）——
          //   同一个几何事实，闭包里存了两份。
          normSet.add(canon(c));
          idxAdd(c);
          added.push(c);
          if (origin) origin.set(c, law.zh || law.key);
          if (proofMap) proofMap.set(c, { law: law.zh || law.key, premises: prems });
        }
      }
    }
  }
  return added;
}

/**
 * 反证。
 *
 * @param {string} goal    假设成立的目标
 * @param {string[]} facts 已知事实
 * @param {object[]} laws  法则
 * @param {object} opts    { rounds: 正向推几轮，默认 1；buildFns }
 */
export function refute(goal, facts, laws, opts = {}) {
  const rounds = opts.rounds ?? 1;

  // 带构造的法则需要构造函数，透传给 forwardOnce
  const lawsWithBuild = laws.map(l => l.build ? { ...l, _buildFns: opts.buildFns || {} } : l);

  // 公理先摊开。前提为空的法则是无条件成立的（正方体侧棱垂直底面、正方形对角线垂直
  //   这类定义性质），不需要推 —— 但 solidFacts 出于分层原则不把它们放进事实集，
  //   导致反证时「BB1 ⊥ ABCD」这种最基本的东西都要先正向推几轮才拿得到。
  //   反证要的是快速撞矛盾，公理直接给。
  const axioms = [];
  for (const law of laws) {
    if (law.premises.length) continue;
    const c = law.concludes;
    if (varsOf(c).length) continue;
    axioms.push(...withSym(c));
  }

  let cur = [...facts, ...axioms, ...withSym(goal)];
  const origin = new Map();          // 推出来的结论 → 用了哪条法则

  // 第 0 轮：假设本身就和已知直接冲突
  const bad0 = findContradiction(cur);
  if (bad0) return { refuted: true, rounds: 0, ...bad0 };

  for (let r = 1; r <= rounds; r++) {
    const added = forwardOnce(cur, lawsWithBuild, 400, origin);
    if (!added.length) break;
    cur = [...cur, ...added];
    const bad = findContradiction(cur, origin);
    if (bad) return { refuted: true, rounds: r, ...bad };
  }

  return { refuted: false, rounds };
}

export function renderRefute(res, goal) {
  if (!res.refuted) {
    return `${goal}：假设成立也推不出矛盾 —— 不能判定它是错的，只能说不成立的可能性没法排除`;
  }
  const r = res.rounds === 0 ? '假设本身就和已知冲突' : `假设成立后推 ${res.rounds} 轮`;
  return `${goal}：不成立 —— ${r}，${res.why}`;
}
