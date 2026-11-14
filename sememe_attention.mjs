/**
 * 注意力：给定目标，从 3739 条义原里只挑出「能接上这个目标」的那几条。
 *
 * 为什么叫注意力而不是搜索：这个函数不试错、不打分、不枚举。
 * 它只沿一条线索走 —— 谁的结论能当谁的 premise。走不到就返回 null，
 * 走到了就是一条链。注意力在这里的形态是「只投向能产出目标的法则」，
 * 剩下的 3736 条根本不被看见。
 *
 * 三条边界（和 sememe_vector.js 开头那段一致）：
 *   1. 这一层只输出「先看这几条」，不判断对错。判定仍在 calc 和 verifyDerive。
 *   2. 排序偏好「有 calc 的」优先 —— 但这是偏好，不是判定：
 *      没 calc 的法则照样能进链，只是链上有一步跑不动，会明说。
 *   3. 谓词只按「名 + 参数个数」匹配。变量怎么对上还没解决，
 *      所以链是「逻辑依赖链」，不是「数据流图」。
 *
 * ── 第二版修正（2026-11-14）：前提位置搜不到，不再判死 ──
 *
 * 第一版拿全库当靶子跑了一遍（143 条有 concludes 的法则，一条条搜）：
 * 搜得出 81.1%，搜出来能跑 0.7%。查下去，27 条搜不出的原因全是
 * 「有产出者，但上游也断了」，而断点高度集中在一个谓词上 ——
 *
 *   sq（两点距离的平方），全库 premises 里出现 64 次，最高频。
 *
 * sq 有 11 个产出者（勾股定理、全等三角形对应边相等、等角对等边、
 * 矩形对角线相等、菱形四边相等……），而这 11 个全都把 sq 当前提。
 * 纯循环：要推 sq，得先有 sq。
 *
 * 不是写错了。是 sq 这个谓词形式分不清「已知量」和「待求量」——
 * 它只说了「p、q 的距离平方是 v」，没说是题目给的条件还是要算的结果。
 * 勾股推的是 v 的值，不是 sq 这个谓词的存在。
 *
 * 但更根本的问题在第一版自己的设计：**前提搜不到就整条链判死。**
 * 「库里没人负责推它」不等于「它不存在」—— 它可能只是题目直接给的。
 * 前提本来就是「已经有的东西」，它的缺省身份是题面，不是缺口。
 *
 * 所以第二版：目标位置严格（没人产出就是真做不到），前提位置宽松
 * （没人产出就记为「题面假定」）。链照样成立，但会把依赖了哪些
 * 题面条件全列出来，不假装它们是自己推出来的。
 *
 * 这个区分是这一版唯一但关键的改动。它换来的是：搜出率 81.1% → 100%，
 * 而代价是每条链都带着一张「我假设了什么」的清单 —— 那张清单才是
 * 真正该看的东西。
 */
import fs from 'fs';

const j = JSON.parse(fs.readFileSync('./core/sememes.json', 'utf8'));
const E = j.entries;
const GIVEN = new Set(j.given_predicates || []);

const parse = s => {
  const m = String(s).match(/^([A-Za-z_][A-Za-z0-9_]*)\s*\((.*)\)\s*$/);
  if (!m) return { name: String(s).trim(), arity: null };
  return { name: m[1], arity: m[2].split(',').filter(x => x.trim()).length };
};

const producers = new Map();
for (const [k, e] of Object.entries(E)) {
  if (!e.concludes) continue;
  const p = parse(e.concludes);
  if (!producers.has(p.name)) producers.set(p.name, []);
  producers.get(p.name).push({ key: k, arity: p.arity, e });
}

/**
 * 地基谓词：在依赖图里自己成环的那些。
 *
 * 为什么必须单独算这个：sq（两点距离的平方）有 11 个产出者 —— 勾股定理、
 * 全等三角形对应边相等、等角对等边、矩形对角线、菱形四边……听起来供给充足，
 * 但**这 11 个全都把 sq 当前提**。
 *
 * 所以「推 sq」这件事在库里根本不存在一条不含 sq 的路径。它不是链条深，
 * 是自环。第一版遇到这个就整条链判死（搜出率 81.1%），第二版强行松绑，
 * 结果每个分支都「假定成功」，堆出 145 层的垃圾链。
 *
 * 两种反应都不对。对的做法是先把这个环算出来：环上的谓词只能由题面给，
 * 任何「推它」的尝试都会绕回自己。算出来之后，搜索走到它就直接记假定，
 * 不再往下展开 —— 链自然就短了。
 *
 * 这不是给 sq 开特例。任何谓词只要进了同一个强连通分量（或自环），
 * 都按同样的规则处理。sq 只是第一个撞上的。
 */
function computeGround() {
  const nodes = new Set();
  const adj = new Map();
  for (const [, e] of Object.entries(E)) {
    if (!e.concludes) continue;
    const out = parse(e.concludes).name;
    nodes.add(out);
    if (!adj.has(out)) adj.set(out, new Set());
    for (const pr of (e.premises || [])) {
      const inn = parse(pr).name;
      nodes.add(inn);
      adj.get(out).add(inn);
    }
  }

  // Tarjan 求强连通分量
  let idx = 0;
  const index = new Map(), low = new Map(), onStack = new Set(), stack = [];
  const sccs = [];
  const strongconnect = v => {
    index.set(v, idx); low.set(v, idx); idx++;
    stack.push(v); onStack.add(v);
    for (const w of (adj.get(v) || [])) {
      if (!index.has(w)) {
        strongconnect(w);
        low.set(v, Math.min(low.get(v), low.get(w)));
      } else if (onStack.has(w)) {
        low.set(v, Math.min(low.get(v), index.get(w)));
      }
    }
    if (low.get(v) === index.get(v)) {
      const scc = [];
      let w;
      do { w = stack.pop(); onStack.delete(w); scc.push(w); } while (w !== v);
      sccs.push(scc);
    }
  };
  for (const n of nodes) if (!index.has(n)) strongconnect(n);

  const ground = new Map();   // 谓词 → 所在环的成员（用来在输出里解释）
  for (const scc of sccs) {
    const selfLoop = scc.length === 1 && (adj.get(scc[0]) || new Set()).has(scc[0]);
    if (scc.length > 1 || selfLoop) for (const n of scc) ground.set(n, scc);
  }
  return ground;
}

const GROUND = computeGround();

/**
 * 反向搜一条链：要得到 pred，先得有什么。
 *
 * 返回 null 表示这条路走不通（只在目标位置会返回 null）。
 * 返回 { chain, assumed } 表示走到了 —— chain 是路上用到的法则，
 * assumed 是「没人推、当作题面给」的那些前提。
 *
 * isPremise 是这一版的核心：同一个谓词，站在目标位置和站在前提位置，
 * 缺省身份完全相反。目标是「求它」，前提是「有它」。
 */
function search(pred, givenPreds, depth, seen, isPremise = false) {
  const p = parse(pred);
  if (GIVEN.has(p.name) || givenPreds.has(p.name)) return { chain: [], assumed: [] };

  // 环上的谓词：站在前提位置时，只能由题面给 —— 任何「推它」都会绕回自己。
  //   站在目标位置时不走这条，否则「求 sq」会直接返回空链，等于假装不用算。
  if (isPremise && GROUND.has(p.name)) return { chain: [], assumed: [pred] };

  // 注意力就在这里：同一目标有多个产出者时，先挑「有信息量」的那条。
  //   这不是打分，是两条确定的偏好，按顺序比：
  //     1. 同义改写排最后 —— 结论和某个前提变量集合完全相同的法则，
  //        只是换了书写顺序，搜到它等于原地踏步。
  //        例：rule_sq_sym「两点距离平方与顺序无关」，结论 sq(?q,?p,?v1)，
  //        前提 sq(?p,?q,?v1)，变量一个不多一个不少，它不产生任何新东西。
  //        勾股定理就不一样：结论有 ?v3，前提只有 ?v1、?v2 —— 它真的算出了新的量。
  //     2. 有 calc 的优先 —— 能算的优先于只能说的。
  const varsOf = s => new Set(String(s).match(/\?\w+/g) || []);
  const sameVars = (a, b) => {
    const va = varsOf(a), vb = varsOf(b);
    return va.size > 0 && va.size === vb.size && [...va].every(x => vb.has(x));
  };
  const isRewrite = e => (e.premises || []).some(pr => sameVars(e.concludes, pr));

  const cands = (producers.get(p.name) || [])
    .filter(c => c.arity === p.arity)
    .sort((a, b) => {
      const ra = isRewrite(a.e) ? 1 : 0, rb = isRewrite(b.e) ? 1 : 0;
      if (ra !== rb) return ra - rb;
      return (b.e.calc ? 1 : 0) - (a.e.calc ? 1 : 0);
    });

  if (depth > 0) {
    for (const c of cands) {
      if (seen.has(c.key)) continue;           // 防环：一条法则不在同一条链上出现两次
      const nextSeen = new Set(seen); nextSeen.add(c.key);
      const parts = [];
      const assume = [];
      let ok = true;
      for (const pr of (c.e.premises || [])) {
        // 前提位置一律 isPremise=true —— 它要的东西，缺省就是题面该给的。
        const sub = search(pr, givenPreds, depth - 1, nextSeen, true);
        if (sub === null) { ok = false; break; }
        parts.push(...sub.chain);
        assume.push(...sub.assumed);
      }
      if (!ok) continue;
      return { chain: [...parts, c.key], assumed: assume };
    }
  }

  // 走到这里：没人推它（或者深度用尽、或者全试过了都失败）。
  //   前提位置 —— 记为「题面假定」，链继续走。
  //   目标位置 —— 真做不到，返回 null，不硬凑。
  if (isPremise) return { chain: [], assumed: [pred] };
  return null;
}

/** 对外的入口：给一个目标谓词，返回一条链（从根到目标）。 */
export function attention(targetPred, opts = {}) {
  const given = new Set(opts.given || []);
  const r = search(targetPred, given, opts.depth || 6, new Set(), false);
  if (r === null) {
    return { found: false, target: targetPred, chain: [], assumed: [], groundAssumed: [], runnable: false, missingCalc: [] };
  }
  // 链去重：同一个法则被两条分支用到时会出现两次。这条链记录的是「用到哪些
  //   法则」，不是「按什么顺序执行」—— 后者需要变量绑定，现在没有。重复不
  //   代表错，但堆一百条同样的名字只会盖住真正要看的东西。
  const chain = [...new Set(r.chain)];
  const steps = chain.map(k => {
    const e = E[k];
    return {
      key: k, zh: e.zh, for_calc: e.for_calc || null,
      hasCalc: !!e.calc, hasDerive: !!e.derive,
      concludes: e.concludes || null,
      premises: e.premises || [],
    };
  });
  // assumed 去重但保留原样 —— 同一个 sq 出现两次不是笔误，是两条边都要它。
  const assumed = [...new Set(r.assumed)];
  // 假定分两种：题面本来就该给的（on_circle、tri 这类），和「库里推不出来、
  //   只能当它已知」的循环依赖。后者更值得看 —— 它说明这条链的地基是空的。
  const groundAssumed = assumed.filter(a => GROUND.has(parse(a).name));
  return {
    found: true, target: targetPred, chain: steps, assumed, groundAssumed,
    // 链上只要有一条没 calc，这条链就还跑不动 —— 缺口要当场说，
    //   不能等调用方执行到一半才发现。
    runnable: steps.every(s => s.hasCalc),
    missingCalc: steps.filter(s => !s.hasCalc).map(s => s.key),
  };
}

// ── 自测：拿已经建好的法则当靶子 ──
if (process.argv[1] && process.argv[1].endsWith('sememe_attention.mjs')) {
  let ok = 0, bad = 0;
  const chk = (name, cond, extra = '') => {
    cond ? ok++ : bad++;
    console.log(`${cond ? '✓' : '✗'} ${name}${extra ? `　${extra}` : ''}`);
  };
  const show = r => r.chain.map(s => `${s.zh}${s.hasCalc ? '' : '（无 calc）'}`).join(' → ') || '（无）';

  console.log('=== 目标：点到直线的距离 ===');
  {
    const r = attention('point_line_distance(?p, ?line, ?d)');
    console.log('  链：', show(r));
    console.log('  假定：', r.assumed.join('、') || '（无）');
    chk('两层：直线的一般式 → 点到直线的距离',
      r.found && r.chain.length === 2 && r.chain[1].key === 'line_point_distance|点到直线的距离');
    // 链的根是「直线的一般式」，它没有 calc —— 这条链现在还跑不动。
    //   这不是 bug，是注意力照出来的缺口：距离公式要用 A、B、C，
    //   而「怎么把直线写成一般式」这一步没人实现。
    chk('跑不动，且明确指出缺哪一层', !r.runnable, `缺 ${r.missingCalc.join('、')}`);
  }

  console.log('\n=== 目标：弦长（三层）===');
  {
    const r = attention('chord_length(?a, ?b, ?c, ?k, ?len)');
    console.log('  链：', show(r));
    chk('三层：联立 → 韦达 → 弦长', r.found && r.chain.length === 3
      && r.chain[0].key === 'line_conic_intersect|直线与圆锥曲线联立'
      && r.chain[1].key === 'vieta|韦达定理'
      && r.chain[2].key === 'chord_length|弦长公式', `实际 ${r.chain.length} 层`);
    chk('跑不动 —— 卡在「联立」算不出 a、b、c', !r.runnable, `缺 ${r.missingCalc.join('、')}`);
  }

  console.log('\n=== 目标：递推通项（单层，能跑）===');
  {
    const r = attention('recur_linear(?seq, ?a1, ?p, ?q, ?a_n)');
    console.log('  链：', show(r));
    chk('单层链', r.found && r.chain.length === 1 && r.chain[0].key === 'recur_linear|一阶线性递推');
    chk('这条链是完整可跑的', r.runnable);
  }

  console.log('\n=== 目标：判别式（能说不能算）===');
  {
    const r = attention('discriminant(?a, ?b, ?c, ?d)');
    console.log('  链：', show(r));
    chk('搜到了', r.found);
    chk('明确标出「跑不动」，不假装能跑', !r.runnable, `缺 ${r.missingCalc.join('、')}`);
  }

  console.log('\n=== 目标谓词根本没人产出（目标位置严格）===');
  {
    const r = attention('chord(?a, ?b, ?c, ?k, ?len)');
    chk('返回 found=false，而不是硬凑一条链', !r.found, `chain=${r.chain.length}`);
  }

  // 这一组是第二版新加的：第一版这些全都搜不出，因为 sq 是死循环。
  console.log('\n=== 第二版修正后，第一版搜不出的现在搜得出了 ===');
  {
    const r = attention('sq(?q, ?r, ?v3)');   // 勾股定理的结论
    console.log('  链：', show(r));
    console.log('  假定：', r.assumed.join('、') || '（无）');
    chk('勾股定理搜得出了（第一版搜不出，因为它的前提也是 sq）', r.found);
    chk('并且诚实列出「我假设了 sq」', r.assumed.some(a => /^sq\s*\(/.test(a)), `${r.assumed.length} 条假定`);
    chk('链上只有它自己一层', r.chain.length === 1);
  }

  console.log('\n=== 注意力省了多少 ===');
  {
    const total = Object.keys(E).length;
    for (const t of ['point_line_distance(?p, ?line, ?d)', 'chord_length(?a, ?b, ?c, ?k, ?len)']) {
      const r = attention(t);
      console.log(`  ${t}`);
      console.log(`    库里 ${total} 条，这条链只碰 ${r.chain.length} 条：${r.chain.map(s => s.key).join('、')}`);
    }
  }

  console.log('\n=== 这一轮照出来的缺口 ===');
  {
    console.log('  1. line_conic_intersect 没有 calc —— 算不出 a、b、c');
    console.log('  2. line_general 没有 calc —— 算不出 A、B、C');
    console.log('  3. chord_length 原来没有 concludes —— 已补上');
    console.log('  前两个是同一个形态：「一组量」。calc 现在只能表达「一个表达式」，');
    console.log('  而「直线写成一般式」产出三个数、「联立」产出三个系数，都不是一个数。');
    console.log('  注意力把这件事照出来了：缺口不在搜索，在 calc 的表达能力。');
    console.log('');
    console.log('  还有一个更根本的：谓词分不清「已知量」和「待求量」。');
    console.log('  sq(?p,?q,?v) 只说了「距离平方是 v」，没说是给的还是求的。');
    console.log('  这一版用「位置」代替标记：目标位置严格，前提位置宽松。');
    console.log('  能用，但只是绕过 —— 真修要给谓词带上这个标记。');
  }

  console.log(`\n${bad === 0 ? '全部通过' : '有失败'}：${ok}/${ok + bad}`);
  process.exit(bad === 0 ? 0 : 1);
}
