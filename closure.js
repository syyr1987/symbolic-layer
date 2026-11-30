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
import { surfaceFacts } from './surface_prove.js';
import { attachBuildFns, mergeFns, extraFns } from './build_check.js';
import { COMMON_BUILD_FNS } from './build_fns.js';
import { INFER_FNS, setSememes } from './sememe_infer.js';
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
  /* 这里只管「这条法则在这类图形里成不成立」，不管「前提够不够」。
   *
   *   曾经在这里加过一道 `dim: 2` 闸门，把平面定理整条挡在立体层外面。
   *   那是错的做法：门槛该写在法则的前提里，不该由调用方外挂标签。
   *   「垂直于同一直线的两直线平行」已经改成在 premises 里写
   *   in(?ab,?f) / in(?cd,?f) / in(?ef,?f) —— 三条线共面才推得动，
   *   立体层里共面的地方照样能用（正方体底面内就成立），
   *   不共面的地方前提不满足，自然不推。这比一刀切挡掉正确得多。
   *
   *   所以这条闸门现在只看 applies_to。
   */
  const t = law.applies_to;
  if (!t) return true;
  /* 两种写法都得认：老数据写字符串 'square'，新数据写数组 ['cube', 'cuboid']。
   *
   * 只认字符串的话，数组传进来 `t === kind` 永远是 false ——
   * 法则被静默跳过，闭包一条不长，而且不报错。这种失败最难查：
   * 你以为是 calc 写错了、事实没给对，实际是这道闸门根本没开。
   */
  if (Array.isArray(t)) return t.includes(kind) || (kind === 'cube' && t.includes('square'));
  if (t === kind) return true;
  if (kind === 'cube' && t === 'square') return true;
  return false;
}

function loadLaws() {
  const J = JSON.parse(fs.readFileSync(SEM_PATH, 'utf8'));
  /* calc(...) 那批法则要回义原库反查 calc 表达式 —— sememe_infer 的 SEM 是
   * 模块级变量，不注入就是 null，calcById 会抛「义原库里缺 xxx」。
   *
   * 这个缺口一直存在，只是没露头：立方体那套用的是几何构造
   * （line_of / other_end / add），一次都不碰 calc。曲面体的法则全部依赖 calc，
   * 一接上就全部静默失败 —— 事实给了，闭包一条也不长。
   * 静默的原因是 forwardOnce 里 `try { fn(...) } catch { ok = false; break; }`：
   * calc 抛异常被当成「这次绑定不成立」，跳过，不报错。
   */
  setSememes(J);
  /* 直接传对象，不要 Object.values 转成数组。
   *
   * lawsFrom 里 `sememes[v.about]` 是**按 key 查**的。传数组进去，
   *   Object.entries(数组) 给出的 key 是 '0'、'1'、'2'……，
   *   于是 `sememes['volume|体积']` 永远是 undefined，
   *   「about 指向 base 谓词」那条归属路径整条失效 ——
   *   只靠 about 归类的法则被静默跳过，不报错，闭包就是不长。
   *
   * 实测（3901 条义原）：传对象 76 条法则，传数组 63 条，差 13 条。
   * 同一个根因还有第二个症状：law.key 变成数字索引，
   *   lawWhy 拿它回查依据时查不到 —— 一条法则推出来了，却说不清凭什么。
   */
  return lawsFrom(J.entries, ['solid_']);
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
/** 退化项 —— line(A,A) 这种「同一点连成的直线」不是知识。
 *
 *   引擎没有「?a ≠ ?b」这种不等约束，法则枚举时变量可以撞成同一个点。
 *   老写法靠 normLine 拼出 'AA' 撞不上真线名，天然挡掉；项化之后
 *   line(A,A) 是个合法项，会被当成新事实收进闭包，还会继续当别的前提。
 *
 *   典型来源：「两点在面内 ⇒ 线在面内」，?a 和 ?b 能绑同一个点。
 */
function isDegenerate(f) {
  const p = parse(f);
  if (!p) return false;
  if (p.pred === 'line' && p.args.length === 2 && p.args[0] === p.args[1]) return true;
  /* 对称谓词的两边绑成同一条线 —— para_ll(line(A,B), line(A,B))。
   *
   *   「自己跟自己平行」不是知识。来源：rule_para_quad_ab_cd 里
   *   para_quad(?p,?q,?r,?s) 的四个点能被绑成退化的四边形（?p=?r 之类），
   *   于是对边成了同一条线。cube 上这样生出来 24 条，占 para_ll 的一半。
   *
   *   和 line(A,A) 是同一类问题：引擎没有不等约束，绑定会撞车。
   *   老写法靠 normLine 拼字符串，同一条线拼出同一个串，Set 一去重就只剩一条，
   *   自反那条被「自己等于自己」吃掉了；项化之后 perp_ll(a,a) 是合法项，
   *   会留下来，还会被 export3d 当结论输出。
   */
  if (p.args.length === 2 && ['perp_ll', 'para_ll', 'perp_pp', 'para_pp'].includes(p.pred)) {
    const k = (a) => {
      const m = /^line\(\s*([^,\s]+)\s*,\s*([^)\s]+)\s*\)$/.exec(String(a).trim());
      if (!m) return String(a);
      return [m[1], m[2]].sort().join('|');
    };
    if (k(p.args[0]) === k(p.args[1])) return true;
  }
  return p.args.some((a) => {
    const q = parse(a);
    return q && q.pred === 'line' && q.args.length === 2 && q.args[0] === q.args[1];
  });
}

function buildClosureRaw(kind = 'cube') {
  /* 两条路：多面体从「顶点 + 棱」长事实，曲面体从 surface 描述长事实。
   *
   * 为什么不能统一：structureFacts 的整套骨架是 in / meet / perp_lp / tri ——
   *   全部以「点连成线、线落在平面上」为前提。球连一个顶点都没有，
   *   拿它去跑只会得到 0 条事实，然后闭包空转。
   *
   * surfaceFacts 不是曲面体返回 null（不是空数组），
   *   这样「没有曲面」和「有曲面但长不出事实」在代码里分得开。 */
  const surf = surfaceFacts(kind);
  const base = surf !== null ? surf : solidFacts(kind);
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
  //   走 attachBuildFns 而不是直接 map：它会在挂之前校验 build 里的函数名，
  //   名字写错当场抛，不再静默跳过。规则见 build_check.js。
  //   表要合并：几何域同样会顺带加载三角法则（calc(...) 那批），
  //   只给 BUILD_FNS 的话它们会被判成「函数不存在」。
  //
  //   函数表要跟 sememe_infer 那边对齐：COMMON_BUILD_FNS + BUILD_FNS + INFER_FNS
  //   + extraFns()。以前只给了 BUILD_FNS + INFER_FNS，于是 COMMON 里的
  //   coord_dist_sq 在这里查不到 —— 平面坐标那条法则被当成人写错了函数名。
  //
  //   顺序不能反：BUILD_FNS 必须排在 COMMON 后面覆盖它。
  //   两边都有 line_of / other_end / add / square，但立体的 line_of
  //   用立体点序（line_of(A1, B) → BA1，不是 A1B），COMMON 那份是平面序。
  //   覆盖反了，所有线名都错位，闭包会推出一批看起来对、名字不对的结论。
  const usable = attachBuildFns(laws.filter(l => lawApplies(l, kind)),
    mergeFns(COMMON_BUILD_FNS, BUILD_FNS, INFER_FNS, extraFns()), 'closure');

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
    const raw = forwardOnce(cur, usable, 20000, origin, proofMap);

    /* 退化项不进闭包 —— line(A,A) 不是知识，是变量绑定碰撞。
     *
     *   引擎没有「?a ≠ ?b」这种不等约束。_t_line_midline 里那 4 条绑定，
     *   有 2 条是 ?e = ?f 的假绑定，只能靠调用方过滤。
     *
     *   老写法天然挡住了这件事：normLine('A','A') 拼出 'AA'，撞不上任何真线名，
     *   下一轮枚举时匹配不到，自己就消失了。项化之后 line(A,A) 是个合法项，
     *   会被当成新事实收进来。
     *
     *   触发场景是「两点在面内 ⇒ 线在面内」这条法则：?a 和 ?b 可以绑同一个点，
     *   不挡的话每个面都多出一条 in(line(A,A), 面)，而且它会继续当别的法则的前提。
     */
    const added = raw.filter((f) => !isDegenerate(f));
    if (added.length !== raw.length) {
      for (const f of raw) {
        if (!isDegenerate(f)) continue;
        origin.delete(f);
        proofMap.delete(f);
      }
    }

    if (!added.length) break;
    /* 累积时去重 —— 不去重的代价今天现了原形。
     *
     *   forwardOnce 的 binds 每步都 slice(0, cap)，cap 是 20000。
     *   criterion_lpp 有五个前提，第二步是两条 perp_ll 交叉相乘：
     *   byPred 里 perp_ll 有多少条，就是多少乘多少。
     *   不去重时 cur 从 1600 涨到 3155（实际不同的只有 1819），
     *   perp_ll 索引跟着翻倍，第二步当场撞上 cap，只留下前两万个绑定 ——
     *   于是「体对角线垂直中截面」那八条全被挤掉，而 prove 反向搜一遍就能证出来。
     *
     *   症状是「闭包缺了，但 oracle 说这是真命题」—— 看着像缺知识，
     *   实际是引擎在半路把候选截断了。以前靠 cube_edge_perp_base 这类
     *   零前提法则直接塞事实盖住，一删就露出来。
     */
    cur = [...new Set([...cur, ...added])];
    trace.push({ round, added: added.length, total: cur.length });
  }

  // 论域：闭包能管的元素有哪些。
  //   判定「假」的前提是元素必须在这个域里 —— 出了域就只能说不知道。
  /* 论域从闭包结果 cur 取，而且用 parse 不用正则。
   *
   *   这里原来有两处坑，叠在一起把 oracle 整个废掉了：
   *
   *   ① 正则 /^in\(([^,]+), ([^)]+)\)$/ 的 `[^,]+` 是「不含逗号」——
   *      线改成项之后参数是 `line(A,B)`，第一个逗号在 `line(A` 里面，
   *      正则停在那个逗号上，一条也匹配不到。实测 lines / planes 一直是空集，
   *      checked 恒等于 0。也就是说闭包的 oracle 哨兵从项化那天起就在空转，
   *      它报的「0 错 0 缺」是因为什么都没验 —— 校验器自己坏了还报平安，
   *      比缺知识更危险。
   *
   *   ② 即使正则修好，来源也不该是 base：「两点在面内 ⇒ 线在面内」补上之后，
   *      事实层不再给 in，base 里一条都没有。论域要从 cur 取。
   */
  const lines = new Set();
  const planes = new Set();
  for (const f of cur) {
    const p = parse(f);
    if (!p || p.pred !== 'in' || p.args.length !== 2) continue;
    lines.add(p.args[0]);
    planes.add(p.args[1]);
  }
  const verts = new Set();
  const grab = s => { for (const v of s.match(VERT_RE) || []) verts.add(v); };
  for (const l of lines) grab(l);
  for (const p of planes) grab(p);
  /* 曲面体的点名不在 in(...) 里 —— sphere(O, 1)、cone(P, O, 1, 2) 这些
     没有「点落在线/面上」的结构，上面的循环一条也抓不到。
     直接扫全部事实，比给每种曲面谓词写一条正则稳：
     新加一种曲面类型不用回来改这里。 */
  for (const f of cur) grab(f);

  // ── 哨兵 ──
  // 闭包建完立刻用坐标 oracle 全量验一遍。
  //   「错结论」（闭包说有、几何说没有）说明义原里混进了不该有的法则 —— 这是逻辑错，必须炸。
  //   「缺口」（几何说有、闭包推不出）说明知识不全 —— 不能炸，但必须记下来，
  //     否则 judge 会把这些真命题判成「假」，而系统自己完全不知道。
  /* ── 项归一 ──
   *
   *  注意这一段必须在哨兵之前。原来它在 check 后面，于是 verifyClosure 拿到的
   *  是未归一的 cur —— line(A,C) 和 line(C,A) 被当成两条线，
   *  perp_ll(line(A,C), line(B,P)) 在闭包里明明有（只是写成了 line(C,A)），
   *  oracle 用精确 has() 查不到，报成「知识缺口」。
   *  pyramid 那 38 个缺口里，至少一半是这么来的假缺口。
   *
   *  归一要在验之前，不然校验器和被校验的东西看的是两个世界。
   */
  /* ── 项归一 ──
   *
   *  线改成 line(A,B) 项之后，同一个命题会有多种写法同时存在：
   *    line(A,D) / line(D,A)          —— 直线没有方向
   *    perp_ll(a,b) / perp_ll(b,a)    —— 垂直没有先后
   *  它们由不同前提推出来，字符串各不相同，Set 去不掉。
   *
   *  以前不是问题，因为线是字符串，normLine 在生成时就把方向统一了。
   *  项化之后归一这一步挪到出口做 —— 推理过程中保留各种写法（每条都有
   *  自己的证明链，proofMap 要能查到），只在摊给外部看的时候收敛成一种。
   *
   *  归一的规则和 SYMMETRIC 保持一致：
   *    line(x,y)     按点的书写序排（A 在 A1 前，A1 在 B 前）
   *    perp_ll 等    两个参数按字符串排
   *  不归一的谓词（meet / in / ang_* 等）参数有语义位置，不能动。
   */
  const ORDER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const pord = (p) => {
    const i = ORDER.indexOf(String(p)[0]);
    return (i < 0 ? 999 : i) * 1000 + (String(p).length > 1 ? Number(String(p).slice(1)) || 0 : 0);
  };
  const canonArg = (a) => {
    const s = String(a);
    const m = /^line\(\s*([^,\s]+)\s*,\s*([^)\s]+)\s*\)$/.exec(s);
    if (m) return pord(m[1]) <= pord(m[2]) ? `line(${m[1]},${m[2]})` : `line(${m[2]},${m[1]})`;
    /* 面名归一 —— 同一个面的不同写法要收成一个。
     *
     *   ABCD / DABC / BDA1 / CB1D1 都是面。structureFacts 自动发现时按字母序排，
     *   法则里手写的、构造时算出来的却各写各的。
     *   in / perp_lp 是精确匹配：差一个字符推不出来，而且不报错。
     *   这一类错误这一路咬了五次（pyramid 的 DBP vs BDP 是第四次，
     *   这次是 ABCD vs DABC —— 删掉三条零前提法则之后，
     *   通用链推出来的是 DABC，而那三条硬编码写的是 ABCD，26 条事实凭空消失）。
     *
     *   只认「连续大写字母（可带数字）且至少三个顶点」的形态：
     *   单字母 R（球半径）、F（原函数）、A/B/C（直线系数）都不动；
     *   带下划线的 R_cube 不动；?alpha 这种变量不动。
     */
    /* 线段名归一 —— AB 和 line(A,B) 是同一条线。
     *
     *   这是同一类错误的第六次：pyramid 的 DBP vs BDP、ABCD vs DABC，
     *   现在轮到 AB vs line(A,B)。
     *   闭包里两种写法各存一条，in / perp_ll / para_ll 都是精确匹配，
     *   差一个字符推不出来，而且不报错。
     *
     *   实测现场：_t_coord3 的「求证 AB∥CD」。
     *   coord_para 确实推出了 para_ll(line(A,B), line(C,D))，
     *   但 parseGoal 给的 goal 是 para_ll(AB,CD) —— matchGoal 对不上，
     *   报「推不出来」。知识在、结论在、就是名字不一样。
     *
     *   两个大写字母（可带数字）就是线段：AB、A1B、AB1。
     *   三个及以上归面，单字母是点，都不在这里处理。
     */
    if (/^[A-Z][A-Z0-9]?[A-Z][A-Z0-9]?$/.test(s)) {
      const vs = s.match(/[A-Z]\d*/g);
      if (vs && vs.length === 2 && vs[0] !== vs[1]) {
        return pord(vs[0]) <= pord(vs[1]) ? `line(${vs[0]},${vs[1]})` : `line(${vs[1]},${vs[0]})`;
      }
    }
    if (/^[A-Z][A-Z0-9]*$/.test(s)) {
      const vs = s.match(/[A-Z]\d*/g);
      if (vs && vs.length >= 3) return vs.sort((x, y) => pord(x) - pord(y)).join('');
    }
    return s;
  };
  /* para_pp 也是对称的 —— 面面平行没有方向。
   *   漏掉它的时候 para_pp(ABCD, A1B1C1D1) 和 para_pp(A1B1C1D1, ABCD)
   *   在闭包里是两条不同的事实，白白多出一倍，而且看着像推重了。
   */
  const SYM_PRED = new Set(['perp_ll', 'para_ll', 'perp_pp', 'para_pp']);
  const canonTerm = (f) => {
    const p = parse(f);
    if (!p) return f;
    /* 谓词名保留原样，不能用 p.pred ——
     *   parse 里 pred 走的是 toLowerCase()，`R_cube` 会变成 `r_cube`。
     *   而 `R_cube`（外接球半径）和 `r_cube`（内切球半径）是两个不同的量，
     *   抹平之后闭包里同时出现 r_cube(0.866) 和 r_cube(0.5)，看着像推错了，
     *   实际是把两个名字并成了一个。
     *   归一归的是参数写法，不该动谓词名。
     */
    const predRaw = f.slice(0, f.indexOf('(')).trim();
    let args = p.args.map(canonArg);
    if (SYM_PRED.has(p.pred) && args.length === 2) args = [...args].sort();
    return `${predRaw}(${args.join(', ')})`;
  };
  const canonSet = [...new Set(cur.map(canonTerm))];

  const domain = { verts, lines, planes };
  let check = { wrong: [], gaps: [], checked: 0, ok: true };
  try {
    check = verifyClosure(kind, { set: new Set(canonSet), domain });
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


  return { kind, facts: cur, set: new Set(canonSet), origin, proofMap,
           domain, trace, gaps, check };
}

/* 进程内记忆化 —— 同一个 kind 只算一次。
 *
 *   cube 的闭包要 80 秒：forwardOnce 跑 20000 步全量枚举，每条法则的每个前提都要
 *   parse 一遍、unify 一遍，热点是 parse（15%）、unifyOne + unify（18%）、
 *   forwardOnce 本身（20%）。这不是哪个法则写得慢，是引擎在「挨个试」。
 *
 *   而 _t_3d 里同一个 kind 被算三次（凸包面、结论在空间里量一遍、去重前后），
 *   三次就是 240 秒，光这一个测试就能把 300 秒 timeout 吃光 —— 今天就是这么超的。
 *
 *   buildClosure 是纯函数（事实层 + 义原库 → 闭包），同样输入必然同样输出，
 *   缓存安全。loadClosure 那套带 mtime 的磁盘缓存是跨进程用的，这里只是同进程复用。
 */
const MEMO = new Map();
export function buildClosure(kind = 'cube') {
  if (!MEMO.has(kind)) MEMO.set(kind, buildClosureRaw(kind));
  return MEMO.get(kind);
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
