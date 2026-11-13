/**
 * 领域闭包 —— 一次算穿，之后全查表
 *
 * 为什么要有这一层：
 *   原来证一条命题走 prove()（反向链：给定结论 → 找法则 → 反查前提）。
 *   实测 198 条目标，49% 证不出，总耗时 872 秒。
 *   根因不是预算不够，是反向链反查不了中间变量 ——
 *   「一垂则全垂」长这样：para_ll(?a,?b), perp_ll(?l,?a) ⇒ perp_ll(?l,?b)
 *   要证 perp_ll(A1B1, AD)，?a 是自由的，得枚举出 ?a=AB 才行，它只试了 2 种就放弃。
 *
 *   正向闭包不需要猜：从事实出发，枚举所有法则的所有绑定，累积结论。
 *   同一个立方体，906 条结论，一轮 596 毫秒，一条不漏。
 *
 * 为什么能判「假」：
 *   闭包只装肯定结论。不在闭包里，默认可能是「假」也可能是「表达不了」。
 *   这个区别靠坐标 oracle 逐对校验过 ——
 *     线线垂直/平行 378/378 一致
 *     线面垂直       392/392 一致
 *     面面判定       190/190 一致
 *   立方体是有限闭域：8 顶点、28 条线、20 个面，所有关系都算完了。
 *   不在，就是没有。闭合世界假设在这个域里成立。
 *   出了这个域（提到立方体以外的元素）就退回「不知道」，不硬判。
 */

import fs from 'fs';
import { parse, varsOf, lawsFrom } from './prove.js';
import { solidFacts, BUILD_FNS, SHAPES } from './solid_prove.js';
import { forwardOnce } from './refute.js';
import { verifyClosure } from './oracle.js';

/**
 * 顶点名正则 —— 大写字母 + 可选数字下标。
 *
 * 以前这里是硬编码的 /A1|B1|C1|D1|A|B|C|D/g，只认正方体那八个顶点。
 * 加正四棱锥（顶点 A/B/C/D/P）时立刻崩：'PA'.match(VERT_RE) 只抓出 ['A']，
 * 长度 1，进不了「两点连线」分支，canonName 原样返回 PA，
 * inDomain 判失败 —— 同一根线写 AP 查得到、写 PA 就说「不在论域里」。
 *
 * 为什么不能保留硬编码再补一个 P：下一个图形的顶点叫什么无法预知，
 * 补一个漏一个。顶点名真实的约束只有「大写字母开头、可能带数字下标」。
 */
const VERT_RE = /[A-Z][0-9]*/g;


// 用 import.meta.url 定绝对路径 —— 不然换个工作目录调用就找不到义原了
const SEM_PATH = new URL('./core/sememes.json', import.meta.url);
const CACHE_PATH = new URL('./core/closure.json', import.meta.url);

/** 义原里带 solid_ 前缀的法则 —— 立体几何这一层。 */
/**
 * 这条法则对这个图形适用吗？
 *
 * applies_to 是义原里的图形标签：
 *   square —— 正方形的性质（对角线互相垂直）。正方体的面是正方形，吃；长方体六面全是矩形，不吃。
 *   cube   —— 正方体专属。长方体不吃 —— 那些结论（侧棱⊥底面、相邻面⊥）
 *             base + 法则能推出来，靠公理塞反而掩盖了推理链。
 *   null   —— 通用法则，谁都吃。
 */
function lawApplies(law, kind) {
  const t = law.applies_to;
  if (!t) return true;
  if (t === kind) return true;
  if (kind === 'cube' && t === 'square') return true;
  return false;
}

function loadLaws() {
  const J = JSON.parse(fs.readFileSync(SEM_PATH, 'utf8'));
  const arr = Array.isArray(J.entries) ? J.entries : Object.values(J.entries);
  return lawsFrom(arr, ['solid_']);
}

/** 对称谓词：同一个关系的两种写法。查表时两个方向都要认。 */
const SYM = new Set(['perp_ll', 'para_ll', 'meet', 'perp_pp', 'para_pp']);

function symForms(f) {
  const out = [f];
  const p = parse(f);
  if (p && SYM.has(p.pred) && p.args.length === 2 && p.args[0] !== p.args[1]) {
    out.push(`${p.pred}(${p.args[1]}, ${p.args[0]})`);
  }
  return out;
}

/**
 * 算一遍闭包。不落盘，纯计算 —— 缓存由 loadClosure 负责。
 */
export function buildClosure(kind = 'cube') {
  const base = solidFacts(kind);
  const laws = loadLaws();

  // 零前提的法则就是公理，先摊开。
  //   比如「正方形对角线互相垂直」perp_ll(AC, BD) —— 它不是从别的推出来的，
  //   是「正方形」这个概念自带的性质。不摊开的话第一轮就少一块地基。
  // 零前提 + 无变量的法则不是「公理」，是「某类图形的具体事实」——
  //   比如「正方形对角线互相垂直」写成 perp_ll(AC, BD)，把 ABCD 硬编码进去了。
  //   放进公理池就会被无条件塞进任何图形的闭包，长方体于是也得到「矩形对角线垂直」。
  //   实测：这一条让 cuboid 多出 54 条错结论，而且判「假」时不会报错，只会默默给出错的答案。
  //
  // 义原里本来就有 applies_to 标签（square / cube），按它过滤即可。
  //   正方体的面是正方形，所以 cube 吃 square 的；长方体六个面全是矩形，square 的一条都不吃。
  //   cube 标签的更严，cuboid 也不吃 —— 那些结论（侧棱⊥底面、相邻面⊥）base + 法则能推出来，
  //   靠公理塞反而掩盖了推理链。
  // 零前提 + 无变量的法则不是「公理」，是「某类图形的具体事实」——
  //   比如「正方形对角线互相垂直」写成 perp_ll(AC, BD)，把 ABCD 硬编码进去了。
  //   放进公理池就会被无条件塞进任何图形的闭包，长方体于是也得到「矩形对角线垂直」。
  //   实测：这一条让 cuboid 多出 54 条错结论，而且判「假」时不报错，只默默给错答案。
  //
  // 义原里本来就有 applies_to 标签（square / cube），按它过滤法则池即可。
  //   光过滤 axioms 不够 —— forwardOnce 对零前提法则同样会无条件展开，
  //   公理从那条路又回来了（实测：过滤了 axioms，cuboid 闭包里 perp_ll(AC, BD) 还在）。
  // 带 build 的法则要把构造函数挂上去 —— forwardOnce 读的是 law._buildFns。
  //   不挂的话，前提枚举完、算结论变量那步直接失败，法则静默跳过：
  //   不报错、不推结论，只在 oracle 那边多出几条缺口，很容易被当成「义原没写对」。
  const usable = laws.filter(l => lawApplies(l, kind))
    .map(l => (l.build ? { ...l, _buildFns: BUILD_FNS } : l));

  const axioms = [];
  for (const law of usable) {
    if (law.premises.length) continue;
    if (varsOf(law.concludes).length) continue;
    axioms.push(law.concludes);
  }

  let cur = [...new Set([...base, ...axioms])];
  const origin = new Map();     // 结论 → 法则名，回答「凭什么」
  const proofMap = new Map();   // 结论 → { law, premises }，回答「用了哪几条」
  const trace = [];             // 每轮新增多少，这条曲线就是停止条件
  let round = 0;

  while (round < 12) {
    round++;
    const added = forwardOnce(cur, usable, 20000, origin, proofMap);
    if (!added.length) break;
    cur = [...cur, ...added];
    trace.push({ round, added: added.length, total: cur.length });
  }

  // 论域：闭包能管的元素有哪些。
  //   判定「假」的前提是元素必须在这个域里 —— 出了域就只能说不知道。
  const lines = new Set();
  const planes = new Set();
  for (const f of base) {
    const m = /^in\(([^,]+), ([^)]+)\)$/.exec(f);
    if (m) { lines.add(m[1]); planes.add(m[2]); }
  }
  const verts = new Set();
  const grab = s => { for (const v of s.match(VERT_RE) || []) verts.add(v); };
  for (const l of lines) grab(l);
  for (const p of planes) grab(p);

  // ── 哨兵 ──
  // 闭包建完立刻用坐标 oracle 全量验一遍。
  //   「错结论」（闭包说有、几何说没有）说明义原里混进了不该有的法则 —— 这是逻辑错，必须炸。
  //   「缺口」（几何说有、闭包推不出）说明知识不全 —— 不能炸，但必须记下来，
  //     否则 judge 会把这些真命题判成「假」，而系统自己完全不知道。
  const domain = { verts, lines, planes };
  let check = { wrong: [], gaps: [], checked: 0, ok: true };
  try {
    check = verifyClosure(kind, { set: new Set(cur), domain });
  } catch (e) {
    // 没有坐标表（比如以后的非立方体领域）就不验，不是错误。
    check = { wrong: [], gaps: [], checked: 0, ok: true, skipped: e.message };
  }

  const gaps = new Set();
  for (const g of check.gaps) {
    gaps.add(g.goal);
    // 对称谓词两种写法都记 —— judge 查的是规范化后的写法，漏一种就会漏判。
    const p = parse(g.goal);
    if (p && SYM.has(p.pred)) gaps.add(`${p.pred}(${p.args[1]}, ${p.args[0]})`);
  }

  if (check.wrong.length) {
    const list = check.wrong.slice(0, 5).map(w => `  ${w.goal}　几何=否　闭包=是`).join('\n');
    throw new Error(
      `${kind} 闭包有 ${check.wrong.length} 条错结论 —— 义原里混进了这个图形不成立的法则：\n${list}`
    );
  }

  return { kind, facts: cur, set: new Set(cur), origin, proofMap,
           domain, trace, gaps, check };
}

/**
 * 取闭包。有缓存读缓存，没有就现算再落盘。
 * 缓存带义原文件的 mtime —— 义原改了要重算，不能拿旧闭包糊弄。
 */
export function loadClosure(kind = 'cube', { force = false } = {}) {
  const semMtime = fs.statSync(SEM_PATH).mtimeMs;

  if (!force) {
    try {
      const c = JSON.parse(fs.readFileSync(CACHE_PATH, 'utf8'));
      const e = c[kind];
      if (e && e.semMtime === semMtime) {
        return {
          kind,
          facts: e.facts,
          set: new Set(e.facts),
          origin: new Map(Object.entries(e.origin || {})),
          proofMap: new Map(Object.entries(e.proofMap || {})),
          domain: {
            verts: new Set(e.domain.verts),
            lines: new Set(e.domain.lines),
            planes: new Set(e.domain.planes),
          },
          gaps: new Set(e.gaps || []),
          trace: e.trace || [],
          cached: true,
        };
      }
    } catch { /* 没缓存就走下面 */ }
  }

  const cl = buildClosure(kind);

  let all = {};
  try { all = JSON.parse(fs.readFileSync(CACHE_PATH, 'utf8')); } catch { /* 第一次写 */ }
  all[kind] = {
    semMtime,
    facts: cl.facts,
    origin: Object.fromEntries(cl.origin),
    proofMap: Object.fromEntries(cl.proofMap),
    domain: {
      verts: [...cl.domain.verts],
      lines: [...cl.domain.lines],
      planes: [...cl.domain.planes],
    },
    trace: cl.trace,
    // 缺口要跟着缓存走 —— 不然读缓存时 gaps 丢了，judge 又会把真命题判成「假」。
    gaps: [...(cl.gaps || [])],
  };
  try { fs.writeFileSync(CACHE_PATH, JSON.stringify(all)); }
  catch { /* 只读环境写不了就算了，不影响判定 */ }

  return { ...cl, cached: false };
}

/** 一个名字是不是闭包论域里的元素（顶点 / 线 / 面）。 */
function inDomain(name, domain) {
  return domain.verts.has(name) || domain.lines.has(name) || domain.planes.has(name);
}

/**
 * 名字规范化 —— 同一个东西的两种写法要能对上。
 *
 *   「平面 BC1D」和系统里的「平面 BDC1」是同一个面，只是顶点写了不同顺序。
 *   不规范化的话，用户按自己习惯写的面名会被判「不在论域」，
 *   明明是立方体里的面，却说「我管不着」，这是误伤。
 *
 *   线的反序（B1A ↔ AB1）同理：perp_ll 本身对称不用管，
 *   但 in(B1A, ...) 这种有方向的谓词就查不到了。
 */
function canonName(name, domain) {
  if (domain.verts.has(name) || domain.lines.has(name) || domain.planes.has(name)) return name;

  const pts = name.match(VERT_RE) || [];
  if (pts.length === 2) {
    const rev = pts[1] + pts[0];
    if (domain.lines.has(rev)) return rev;
    return name;
  }
  if (pts.length >= 3) {
    const want = new Set(pts);
    for (const p of domain.planes) {
      const have = new Set(p.match(VERT_RE) || []);
      if (have.size === want.size && [...want].every(x => have.has(x))) return p;
    }
  }
  return name;
}

/**
 * 追一条结论的证明链。
 *   只记「由某法则推出」是不够的 —— 得说清用了哪几条前提，
 *   否则跟「我觉得对」没区别。追到结构事实或公理为止。
 */
export function traceChain(f, cl, depth = 0, seen = new Set(), out = []) {
  if (depth > 6 || seen.has(f)) return out;
  seen.add(f);
  const pr = cl.proofMap.get(f);
  if (!pr) { out.push({ goal: f, by: '已知', law: '结构事实或公理' }); return out; }
  out.push({ goal: f, by: 'law', law: pr.law });
  for (const p of pr.premises) traceChain(p, cl, depth + 1, seen, out);
  return out;
}

/**
 * 三值判定。这是这一层的核心 —— 不是「是/否」，是「真 / 假 / 不知道」。
 *
 *   真     ：闭包里有
 *   假     ：元素都在论域内，但闭包里没有（闭合世界：算完了就是没有）
 *   不知道 ：提到立方体以外的元素，或者说的话系统读不懂
 *
 * 为什么非要分出「不知道」：
 *   把「表达不了」当成「假」，是自欺的起点。
 *   19 个「不知道」里 8 个其实是真的（体对角线垂直斜截面），
 *   要是硬判成假，这 8 条就永远被埋了。
 */
export function judge(rawGoal, cl) {
  const p = parse(rawGoal);
  if (!p) return { verdict: '不知道', goal: rawGoal, note: '这句话读不懂，不是一条可判定的命题' };

  for (const a of p.args) {
    if (String(a).startsWith('?')) {
      return { verdict: '不知道', goal: rawGoal, note: '命题里还有变量，没落到具体元素' };
    }
  }

  // 先规范化名字，再查 —— 顺序反了就会误伤（BC1D 明明是立方体的面）
  const goal = `${p.pred}(${p.args.map(a => canonName(String(a), cl.domain)).join(', ')})`;
  const args = p.args.map(a => canonName(String(a), cl.domain));

  const outside = args.filter(a => !inDomain(a, cl.domain));
  if (outside.length) {
    return { verdict: '不知道', goal,
      note: `${outside.join('、')} 不在${SHAPES[cl.kind]?.cn || cl.kind}的论域里，这条命题超出闭包能管的范围` };
  }

  // 先看是不是已知缺口 ——
  //   坐标 oracle 说它几何上成立，但知识网络推不出来。
  //   这时候判「假」就是撒谎：它是真的，只是我们证不出。
  //   诚实的三值里，这一格属于「不知道」，不属于「假」。
  if (cl.gaps && symForms(goal).some(f => cl.gaps.has(f))) {
    return { verdict: '不知道', goal,
      note: '这条在几何上成立，但知识网络里推不出来 —— 缺的是推理路径，不是命题为假' };
  }

  const hit = symForms(goal).find(f => cl.set.has(f));
  if (hit) {
    const law = cl.origin.get(hit) || '结构事实或公理';
    return { verdict: '真', goal, fact: hit, law,
      chain: traceChain(hit, cl),
      note: `闭包里有，由「${law}」推出` };
  }

  // 「假」这个判定的强度，完全取决于有没有第二意见。
  //   有坐标 oracle 验过，才敢说「算穿了、确实没有」—— 立方体是有限闭域，
  //   8 顶点 28 条线 20 个面全枚举完了，不在就是不存在，这话站得住。
  //   没有 oracle（新加的图形还没写坐标校验，check.skipped 有值）时，
  //   「闭包不全」和「命题为假」是分不开的 —— 这时候还说「不在就是不存在」，
  //   就是拿系统的知识边界冒充世界的边界。宁可说不知道，也不能替系统吹牛。
  const kindCn = SHAPES[cl.kind]?.cn || cl.kind;
  return { verdict: '假', goal,
    note: cl.check?.skipped
      ? `闭包里没有 —— ${kindCn}还没有坐标交叉验证，这可能是真没有，也可能是知识不全`
      : `闭包算穿了也没有 —— ${kindCn}里所有元素的关系都枚举完了，不在就是不存在` };
}

/**
 * 把证明链印成人话。
 *
 * 全量展开能到五十多步（每条前提再往下追，追到公理为止）——
 * 那是给机器看的完整账，人看着只会晕。
 * 这里只留法则主干，已知事实压成一行：能看清「用了哪几个定理」就够了，
 * 具体的棱和面对角线是哪几条，列在末尾备查。
 */
export function renderChain(chain, { maxLaw = 6, maxFact = 10 } = {}) {
  if (!chain || !chain.length) return '';
  const laws = chain.filter(s => s.by === 'law');
  const facts = chain.filter(s => s.by === '已知');
  const out = [];
  laws.slice(0, maxLaw).forEach((s, i) => out.push(`  ${i + 1}. ${s.goal}　←「${s.law}」`));
  if (laws.length > maxLaw) out.push(`  ……还有 ${laws.length - maxLaw} 步`);
  if (facts.length) {
    const shown = facts.slice(0, maxFact).map(f => f.goal);
    out.push(`  依据的已知事实：${shown.join('、')}${facts.length > maxFact ? ` 等 ${facts.length} 条` : ''}`);
  }
  return out.join('\n');
}

/** 把闭包印成人话，给「为什么能判」留个账。 */
export function describeClosure(cl) {
  const cnt = {};
  for (const f of cl.facts) {
    const p = parse(f);
    if (p) cnt[p.pred] = (cnt[p.pred] || 0) + 1;
  }
  return {
    kind: cl.kind,
    total: cl.facts.length,
    byPred: cnt,
    domain: { verts: cl.domain.verts.size, lines: cl.domain.lines.size, planes: cl.domain.planes.size },
    trace: cl.trace,
    cached: !!cl.cached,
  };
}
