/**
 * 法则单测 —— 每条法则一个最小用例。
 *
 * 为什么不用闭包验：
 *   闭包只会说「有缺口」，说不出哪条坏了。今天那个 _buildFns 没挂的 bug，
 *   闭包静默跳过带 build 的法则，不报错、不推结论，只在 oracle 那边多出两条缺口，
 *   看起来像「义原写错了」，实际是执行路径漏了。
 *   单测直接测单条法则：前提给进去，结论出不出来。定位精确到条。
 *
 * 为什么在建设期用它替代闭包：
 *   闭包 884ms/次，而且缓存带 semMtime，义原一改就失效 —— 建设期天天改义原，
 *   等于每次都要重建，缓存形同虚设。单测几百毫秒，改完立刻能跑。
 *   等义原稳定、且有真实查询需求时，再恢复全量闭包。
 *
 * 用例是自动生成的，不手写：
 *   从义原的 premises 收集变量，按 VAR_TYPE 给具体名字，实例化就是前提事实。
 *   结论里那些 build 出来的变量不用管 —— 那是法则自己的活，算不出来就是法则坏了。
 *
 * 自动生成测什么、测不出什么：
 *   能测 —— 语法对不对、build 能不能算、前提满足时结论出不出来。
 *   测不出 —— 前提在现实中能不能被满足。比如「线在面内」前提是 point_in，
 *            而事实层根本不产 point_in，这条永远触发不了。
 *            所以额外列了 KNOWN_DEAD，把这类「法则本身没错、但接不上现实」的单独标出来。
 */

import fs from 'fs';
import { forwardOnce } from './refute.js';
import { lawsFrom, parse, unify, instantiate, varsOf } from './prove.js';
import { solidFacts, BUILD_FNS } from './solid_prove.js';
import { attachBuildFns, mergeFns } from './build_check.js';
import { INFER_FNS } from './sememe_infer.js';

const SEM_PATH = new URL('./core/sememes.json', import.meta.url);

/**
 * 变量名 → 具体元素。按 VAR_TYPE 分三类。
 *
 * 为什么 ?a 和 ?ab 都给 'AB' 不会撞：
 *   它们从不出现在同一条法则里。?a/?b/?c 是关系法则里的通用线名，
 *   ?ab/?cd 是四边形法则里的边名。分开写只是为了可读。
 */
const BIND = {
  // 点
  p: 'A', q: 'B', r: 'C', s: 'D', e: 'E', f: 'F', g: 'G',
  // 线（关系法则）
  a: 'AB', b: 'BC', c: 'CD', d: 'DA', l: 'L', m: 'M',
  // 面
  alpha: 'P1', beta: 'P2', gamma: 'P3', plane: 'P0',
  // 四边形边与对角线（概念法则，多数由 build 算出，少数出现在前提里）
  ab: 'AB', ac: 'AC', bc: 'BC', cd: 'CD', ef: 'EF',
  pq: 'AB', qr: 'BC', pr: 'AC', qs: 'BD', ps: 'AD',
  // 度量变量 —— 长度的平方。故意不用 a/b/c：那几个在 VAR_TYPE 里是「线」，
  //   绑出来是 'AB' 这种线名，塞进 sq() 的第三位就成了 sq(A, B, AB)，纯垃圾。
  v1: '1', v2: '1', v3: '2',
};

/**
 * 已知接不上现实的法则 —— 法则本身没错，但前提在当前体系里永远满足不了。
 *   写在这里是为了让报告区分「坏了」和「暂时用不上」，
 *   否则每次都报红，看久了就没人看了。
 */
const KNOWN_DEAD = new Map([
  // 当前没有。线在面内已经修好 —— 前提改用 ?p/?q（点）、结论靠 build 的 line_of 定线，
  // 事实层也补上了 point_in，三个问题一起解决。
]);

/** 给一条法则造最小用例：把前提里的变量替换成具体元素。 */
function makeCase(law) {
  const bind = {};
  const vars = new Set();
  for (const p of law.premises) for (const v of varsOf(p)) vars.add(v);

  for (const v of vars) {
    const name = v.replace(/^\?/, '');
    if (!BIND[name]) return { error: `变量 ${v} 没有绑定` };
    bind[v] = BIND[name];
  }

  return { facts: instantiate(law.premises, bind), bind };
}

/**
 * 跑一条法则，看结论出不出来。
 *
 * 判定不是「结果里有没有这个字符串」—— 结论里可能带 build 变量，
 *   具体值要等法则自己算出来才知道。所以用 unify 去匹配，
 *   再要求前提里出现过的变量在匹配结果里保持一致，
 *   否则 perp_ll(?l, ?a) 会匹配上任意一条 perp_ll，等于没测。
 */
function runOne(law) {
  if (!law.premises.length) return { status: 'axiom', note: '零前提公理，不靠推理' };

  // 先查结论变量有没有来源 —— 这是「空壳法则」的通用特征。
  //   结论里出现一个变量，它既不在前提里，又没在 build 里声明怎么算，
  //   那它永远算不出来，这条法则写进去等于没写。
  //   线在面内就是这么一条：前提是 point_in(?a, ?alpha)，结论是 in(?ab, ?alpha)，
  //   ?ab 凭空冒出来 —— 以前只知道它「被排除了」，说不清为什么坏。
  const preVars = new Set();
  for (const p of law.premises) for (const v of varsOf(p)) preVars.add(v);
  const buildVars = new Set(Object.keys(law.build || {}));
  const orphan = varsOf(law.concludes).filter(v => !preVars.has(v) && !buildVars.has(v));
  if (orphan.length) {
    return {
      status: KNOWN_DEAD.has(law.key) ? 'dead' : 'fail',
      note: `结论变量 ${orphan.join('、')} 既不在前提里、也没在 build 里声明 —— 永远算不出来`,
    };
  }

  const c = makeCase(law);
  if (c.error) return { status: 'fail', note: c.error };

  // 挂构造函数时顺带校验 build 里的函数名 —— 名字写错当场抛，
  //   不再「法则静默跳过、只报个莫名其妙的 fail」。规则见 build_check.js。
  //   表要合并：这里同样会拿到三角法则，只给 BUILD_FNS 会误判成函数不存在。
  const usable = law.build ? attachBuildFns([law], mergeFns(BUILD_FNS, INFER_FNS), 'law_test')[0] : law;
  const origin = new Map();
  const proofMap = new Map();

  let out;
  try {
    out = forwardOnce(c.facts, [usable], 500, origin, proofMap);
  } catch (e) {
    return { status: 'fail', note: `执行报错：${e.message}` };
  }

  const hit = out.find(f => {
    const b = unify(law.concludes, f);
    if (!b) return false;
    for (const [k, v] of Object.entries(c.bind)) {
      if (b[k] !== undefined && b[k] !== v) return false;
    }
    return true;
  });

  if (!hit) {
    return {
      status: 'fail',
      note: `结论没推出来　前提 ${JSON.stringify(c.facts)}`,
      facts: c.facts,
    };
  }

  if (KNOWN_DEAD.has(law.key)) return { status: 'dead', note: KNOWN_DEAD.get(law.key), hit };

  return { status: 'pass', hit, facts: c.facts };
}

/** 全量跑一遍。 */
export function runAll(sememes) {
  const laws = lawsFrom(sememes, ['solid_']);
  const results = laws.map(law => ({ law, ...runOne(law) }));
  const tally = { pass: 0, fail: 0, axiom: 0, dead: 0 };
  for (const r of results) tally[r.status]++;
  return { laws, results, tally };
}

/** 人看的报告。 */
export function report({ results, tally }) {
  const out = [];
  out.push(`━━ 法则单测 ━━　共 ${results.length} 条`);
  out.push(`  ✓ 通过 ${tally.pass}　✗ 失败 ${tally.fail}　⊘ 公理 ${tally.axiom}　⊘ 已知死法则 ${tally.dead}`);
  out.push('');

  const fails = results.filter(r => r.status === 'fail');
  if (fails.length) {
    out.push('━━ 失败 ━━');
    for (const r of fails) out.push(`  ✗ ${r.law.zh}\n      ${r.note}`);
    out.push('');
  }

  const deads = results.filter(r => r.status === 'dead');
  if (deads.length) {
    out.push('━━ 已知死法则（法则没错，接不上现实）━━');
    for (const r of deads) out.push(`  ⊘ ${r.law.zh}\n      ${r.note}`);
    out.push('');
  }

  out.push('━━ 通过明细 ━━');
  for (const r of results.filter(x => x.status === 'pass')) {
    out.push(`  ✓ ${r.law.zh.padEnd(18, '　')} ${r.law.concludes}　← ${r.hit}`);
  }

  return out.join('\n');
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  const J = JSON.parse(fs.readFileSync(SEM_PATH, 'utf8'));
  const t0 = performance.now();
  const r = runAll(J.entries);
  const dt = performance.now() - t0;
  console.log(report(r));
  console.log(`\n耗时 ${dt.toFixed(0)}ms`);
}
