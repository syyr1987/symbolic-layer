/**
 * 注意力：给定目标，从 3739 条义原里只挑出「能接上这个目标」的那几条。
 *
 * 为什么叫注意力而不是搜索：这个函数不试错、不打分、不枚举。
 * 它只沿一条线索走 —— 谁的结论能当谁的 premise。走不到就返回 null，
 * 走到了就是一条链。注意力在这里的形态是「只投向能产出目标的法则」，
 * 剩下的 3735 条根本不被看见。
 *
 * 为什么现在能做：以前法则没有算法，搜出一条链也执行不了 —— 那只是
 * 一张纸。现在有四条带 calc 的法则，链搜出来能直接跑，搜错搜对立刻见分晓。
 * 机制不是先设计好再用的，是被「有东西可搜」逼出来的。
 *
 * 三条边界（和 sememe_vector.js 开头那段一致）：
 *   1. 这一层只输出「先看这几条」，不判断对错。判定仍在 calc 和 verifyDerive。
 *   2. 排序偏好「有 calc 的」优先 —— 但这是偏好，不是判定：
 *      没 calc 的法则照样能进链，只是链上有一步跑不动，会明说。
 *   3. 谓词只按「名 + 参数个数」匹配。变量怎么对上还没解决，
 *      所以链是「逻辑依赖链」，不是「数据流图」。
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

/** 反向搜一条链：要得到 pred，先得有什么。返回 null 表示这条路走不通。 */
function search(pred, givenPreds, depth, seen) {
  const p = parse(pred);
  if (GIVEN.has(p.name) || givenPreds.has(p.name)) return [];
  if (depth <= 0) return null;

  // 注意力就在这里：同一目标有多个产出者时，先试「有 calc 的」。
  //   这不是打分，是一个确定的偏好 —— 能算的优先于只能说的。
  const cands = (producers.get(p.name) || [])
    .filter(c => c.arity === p.arity)
    .sort((a, b) => (b.e.calc ? 1 : 0) - (a.e.calc ? 1 : 0));

  for (const c of cands) {
    if (seen.has(c.key)) continue;           // 防环：一条法则不在同一条链上出现两次
    const nextSeen = new Set(seen); nextSeen.add(c.key);
    const parts = [];
    let ok = true;
    for (const pr of (c.e.premises || [])) {
      const sub = search(pr, givenPreds, depth - 1, nextSeen);
      if (sub === null) { ok = false; break; }
      parts.push(...sub);
    }
    if (!ok) continue;
    return [...parts, c.key];
  }
  return null;
}

/** 对外的入口：给一个目标谓词，返回一条链（从根到目标）。 */
export function attention(targetPred, opts = {}) {
  const given = new Set(opts.given || []);
  const chain = search(targetPred, given, opts.depth || 6, new Set());
  if (chain === null) return { found: false, target: targetPred, chain: [] };
  const steps = chain.map(k => {
    const e = E[k];
    return {
      key: k, zh: e.zh, for_calc: e.for_calc || null,
      hasCalc: !!e.calc, hasDerive: !!e.derive,
      concludes: e.concludes || null,
      premises: e.premises || [],
    };
  });
  return {
    found: true, target: targetPred, chain: steps,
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

  console.log('\n=== 目标谓词根本没人产出 ===');
  {
    const r = attention('chord(?a, ?b, ?c, ?k, ?len)');
    chk('返回 found=false，而不是硬凑一条链', !r.found, `chain=${r.chain.length}`);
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
  }

  console.log(`\n${bad === 0 ? '全部通过' : '有失败'}：${ok}/${ok + bad}`);
  process.exit(bad === 0 ? 0 : 1);
}
