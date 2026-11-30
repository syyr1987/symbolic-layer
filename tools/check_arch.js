/* ══════════ 架构一致性校验 ══════════
 *
 * 见 docs/架构_组合义原.md 第 2.3 节：义原挂 criterion/prop，法则标 about/role，
 *   两边必须一致。改一边漏一边是这类双向引用最常见的坏法，所以要有机器查。
 *
 * 查十三件事：
 *   1. 义原 criterion/prop 列的 key 存在，且那些法则的 about 指回来
 *   2. 法则 about 指向的义原存在，且 role 出现在对方的列表里
 *   3. pred + arity 与模板里的实际参数个数一致
 *   4. def.parts 只引用基础义原（layer=base）—— 否则组合结构会绕成环
 *   5. 结构谓词不该再进事实集（提示级）
 *   6. 中文名不能撞车 —— 自建义原盖住别的自建义原，或盖住 shape_defs 的图形名
 *   7. def.calc 里出现的每个 ?变量 都得有来源（parts 里绑出来的）
 *   8. def.also 里的变量必须来自 pred 模板，参数个数要对得上（2026-11-16 加）
 *   9. def.parts 里的变量也必须来自 pred 模板，?v1 这种值变量除外（2026-11-16 加）
 *  10. def.build 的键不能和模板变量重名，且必须真被 parts 用到（2026-11-17 加）
 *  11. 法则级 calc 的公式得是引擎读得懂的（2026-11-16 加）
 *  12. build 表达式里的函数名得是引擎认得的（2026-11-16 加）
 *  13. def.calc 里的函数名得在 calc_eval 的 FUNCS 里（2026-11-16 加）
 *
 * 跑法：node tools/check_arch.js
 */

const fs = require('fs');
const path = require('path');

// 允许传一个 sememes.json 路径覆盖（做「这条检查真的会报吗」的反向验证用）：
//   node tools/check_arch.js /tmp/sememes_bad.json
const SEM_PATH = process.argv[2] || path.join(__dirname, '..', 'core', 'sememes.json');
const J = JSON.parse(fs.readFileSync(SEM_PATH, 'utf8'));
const E = J.entries;
const problems = [];
const warn = [];

/* ── 1 & 2. 双向引用一致 ── */
for (const [k, v] of Object.entries(E)) {
  for (const field of ['criterion', 'prop']) {
    for (const lawKey of (v[field] || [])) {
      if (!E[lawKey]) { problems.push(`${k}.${field} 指向不存在的义原 ${lawKey}`); continue; }
      if (E[lawKey].about !== k) {
        problems.push(`${lawKey}.about = ${E[lawKey].about || '(空)'}，但它在 ${k}.${field} 里`);
      }
    }
  }
  if (!v.about) continue;
  const host = E[v.about];
  if (!host) { problems.push(`${k}.about 指向不存在的义原 ${v.about}`); continue; }
  if (v.role === 'criterion' && !(host.criterion || []).includes(k)) {
    problems.push(`${k} 的 role=criterion，但没列在 ${v.about}.criterion 里`);
  }
  if (v.role === 'prop' && !(host.prop || []).includes(k)) {
    problems.push(`${k} 的 role=prop，但没列在 ${v.about}.prop 里`);
  }
  if (v.role === 'definition' && (host.criterion || []).includes(k)) {
    problems.push(`${k} 的 role=definition，却被列进了 criterion —— 定义不是判定`);
  }
}

/* ── 3. arity 与模板参数个数 ── */
for (const [k, v] of Object.entries(E)) {
  if (!v.pred || !v.arity) continue;
  const re = new RegExp(`(?:^|\\W)${v.pred}\\(([^)]*)\\)`);
  const srcs = [v.concludes, ...(v.premises || [])].filter(Boolean);
  for (const src of srcs) {
    const m = re.exec(String(src));
    if (!m) continue;
    const n = m[1].split(',').length;
    if (n !== v.arity) {
      problems.push(`${k}: 模板里 ${v.pred} 有 ${n} 个参数，arity 写的是 ${v.arity} —— ${src}`);
    }
  }
}

/* ── 4. def.parts 必须一路落到基础层（允许嵌套，禁止成环） ──
 *
 *  原来的规则是「parts 只能引用 base 谓词」，理由写的是「否则会绕成环」。
 *  但这两件事不是一回事：嵌套是定义的自然性质（矩形 = 平行四边形 + 直角），
 *  成环才是真问题。把嵌套也禁掉，等于逼着每个定义把自己摊平到基础层 ——
 *  矩形的 parts 得同时写出「两组对边平行」和「三条边的平方」，重复一遍
 *  平行四边形的内容，还得用现有语法把「平行 + cos²=0」拼成一条 calc。
 *
 *  所以改成：允许引用任何谓词，但必须能一路走到 base，路上不能回到自己。
 *  这样「矩形 = 平行四边形 + 直角」可以原样写，环仍然被挡住。
 */
const basePreds = new Set(
  Object.values(E).filter(x => x.layer === 'base' && x.pred).map(x => x.pred)
);

// pred -> 它的 def.parts 引用了哪些谓词
const predDef = new Map();
for (const v of Object.values(E)) {
  if (!v.pred || !v.def || !Array.isArray(v.def.parts)) continue;
  const refs = [];
  for (const part of v.def.parts) {
    const m = /^(\w+)\(/.exec(part);
    if (m) refs.push(m[1]);
  }
  predDef.set(v.pred, refs);
}

/** 从 pred 出发能不能落到 base。path 是当前这条路径上的节点，回溯时移除 ——
 *  两条分支都指向同一个谓词不算环，只有回到自己才算。 */
function reachesBase(pred, path = new Set()) {
  if (basePreds.has(pred)) return 'ok';
  if (path.has(pred)) return 'cycle';
  if (!predDef.has(pred)) return 'dangling';
  path.add(pred);
  for (const r of predDef.get(pred)) {
    const st = reachesBase(r, path);
    if (st !== 'ok') return st;
  }
  path.delete(pred);
  return 'ok';
}

for (const [k, v] of Object.entries(E)) {
  if (!v.def || !Array.isArray(v.def.parts)) continue;
  for (const part of v.def.parts) {
    const m = /^(\w+)\(/.exec(part);
    if (!m) { problems.push(`${k}.def.parts 解析不了：${part}`); continue; }
    const st = reachesBase(m[1]);
    if (st === 'cycle') {
      problems.push(`${k}.def.parts 引用 ${m[1]}，绕成环了：${part}`);
    } else if (st === 'dangling') {
      problems.push(`${k}.def.parts 引用 ${m[1]}，但它既不是基础谓词、也没有 def —— 落不到底：${part}`);
    }
  }
}

/* ── 5. 结构谓词不该再进事实集（提示级） ── */
for (const [k, v] of Object.entries(E)) {
  if (v.layer !== 'derived' || !v.def) continue;
  if (v.premises && !v.about) {
    warn.push(`${k} 是推理义原且有 premises，但没标 about —— 它到底是法则还是义原？`);
  }
}

/* ── 6. 中文名不能撞车（2026-11-15 加） ──
 *
 * loader.js 的 extZhIndex 是「非 HowNet 来源的自建义原，按中文名反查」，
 * 建成方式是先到先得：
 *   for (const [k,v] of Object.entries(E)) if (!extZhIndex.has(v.zh)) extZhIndex.set(v.zh, k)
 * 同一个中文名被两条自建义原占了，谁在 sememes.json 里排前面谁赢，
 * 后面那条在分词和概念层里彻底看不见 —— 不报错，只是悄悄变错。
 *
 * 而且 extZhIndex（loader 第 2.5 步）优先于 shapeZhIndex（第 2.6 步），
 * 所以自建义原还会盖住 core/shape_defs.json 里的图形定义。
 *
 * 2026-11-15 就栽在这上面：新建 equilateral_tri|等边三角形 盖住了
 *   shape_defs 里的 equilateral_triangle|等边三角形，图形组合层推不出
 *   「等边是等腰」，judgeWithChain 直接答「不对。等边三角形不是等腰三角形。」
 *   抓到它的是 _reg_base 里 11-10 就写下的老用例，新写的 7 条 prove() 实验一条都没抓到。
 *
 * 只报危险的那种：赢家是谓词、被挡的不是谓词。
 *   「概念在前、谓词在后」是正常写法（rectangle|矩形 对 rect_quad|矩形），
 *   两边都不当谓词用，谁赢都一样 —— 现有 21 组同名里绝大多数属于这种。
 */
const extZh = new Map();      // zh -> 第一个占用它的自建义原 key
const extZhAll = new Map();   // zh -> 全部占用者
for (const [k, v] of Object.entries(E)) {
  if (!v || !v.src || v.src === 'hownet' || !v.zh) continue;
  if (!extZh.has(v.zh)) extZh.set(v.zh, k);
  if (!extZhAll.has(v.zh)) extZhAll.set(v.zh, []);
  extZhAll.get(v.zh).push(k);
}
const isPred = k => { const v = E[k]; return !!(v && (v.kind === 'predicate' || v.pred)); };
for (const [zh, ks] of extZhAll) {
  if (ks.length < 2) continue;
  const winner = ks[0];
  if (!isPred(winner)) continue;
  const shadowed = ks.slice(1).filter(k => !isPred(k));
  if (shadowed.length) {
    problems.push(`中文名「${zh}」被谓词 ${winner} 先占了，非谓词 ${shadowed.join('、')} 在分词层看不见`);
  }
}
// 跨表：shape_defs 的图形名被自建义原盖住
try {
  const SD = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'core', 'shape_defs.json'), 'utf8')).entries || {};
  for (const [k, v] of Object.entries(SD)) {
    const z = v && v.zh;
    if (!z) continue;
    const w = extZh.get(z);
    if (w && w !== k) {
      problems.push(`图形定义 ${k} 的中文名「${z}」被自建义原 ${w} 盖住了 —— 分词解析到 ${w}，图形组合层推不出 is-a`);
    }
  }
} catch (e) {
  warn.push(`读不到 core/shape_defs.json，跨表中文名检查跳过：${e.message}`);
}

/* 模板变量 = 谓词模板的前 arity 个变量（ang_right(p,q,r) 里的 ?p ?q ?r）。
 * 第 7、8、10 项都要用，定义放最前面。 */
const NAMES8 = ['p', 'q', 'r', 's', 't', 'u', 'v', 'w'];

/* ── 7. calc 里的变量必须有来源（2026-11-15 加） ──
 *
 * calc 型定义最容易出的错不是算式写错，是「变量根本没绑上」：
 *   parts 少写一条 sq、或者 calc 里手滑写成 ?v4，算的时候那个量取不到值，
 *   evalTerm 返回 null，整个 calc 静默变成「算不了」—— 不报错，退回搜索，
 *   结果就是「明明该判 true 的判不出来」或者「该判 false 的没判」。
 *
 * prove.js 里 sq part 的两个作用要分开看：
 *   sq(?p,?q, ?v1)  → ?p / ?q 是点变量，?v1 是这条边的平方的值变量
 *   非 sq part 的参数 → 全是点变量
 * 所以 calc 里的每个 ?变量，必须能在「点变量集合」或「值变量集合」里找到来源。
 *
 * 这条检查正是 _verify_tri.mjs 实验 2 和实验 3 的静态版：
 *   实验 2 把 calc 改成 ?v1 == ?v3（?v3 没被 parts 绑定）→ 现在会被这里直接挡住
 *   实验 3 删掉 equilateral_triangle 的 ?v3 part      → 同样会被挡住
 * 实验得跑一遍才看得见，这条是读数据就看得见。
 */
const POINT_VAR = /^\?[A-Za-z0-9_]+$/;
for (const [k, v] of Object.entries(E)) {
  const d = v && v.def;
  if (!d || !d.calc) continue;
  /* 定义式条目（impl + `?s := ...`）跳过这一项 —— 2026-11-16 加。
   * 它的变量是**形参**，由调用处的实参按位置绑，parts 里当然没有：
   *   cos_sq_def 的 ?x/?y/?z 是「三条边的平方」这三个位置，不是某条 sq 的输出。
   * 要查的是「形参个数 = 实参个数」，那是另一件事，不在这里。 */
  if (v.impl) continue;
  const pointVars = new Set();
  const valueVars = new Set();
  for (const part of (d.parts || [])) {
    const m = /^(\w+)\(([^)]*)\)/.exec(part);
    if (!m) continue;
    const args = m[2].split(',').map(x => x.trim()).filter(x => POINT_VAR.test(x));
    if (m[1] === 'sq') {
      if (args[0]) pointVars.add(args[0]);
      if (args[1]) pointVars.add(args[1]);
      if (args[2]) valueVars.add(args[2]);
    } else {
      for (const a of args) pointVars.add(a);
    }
  }
  /* 模板变量也是合法来源 —— 它由 goal 传进来，天生绑好了。
   * 2026-11-16 加：sin_sq/cos_sq/tan_sq 的 calc 直接引用 arity 第四位的值变量 ?s，
   * 而 ?s 不可能是任何 part 的输出（没有谓词能算出「比值」这个量）。
   * 原来这里只认 parts，会把「已经绑好的变量」误报成「没绑上」。 */
  const tplVars7 = new Set(NAMES8.slice(0, v.arity || 0).map(x => '?' + x));
  /* 操作型义原（kind: 'operator'）的变量由 params 声明 —— 2026-11-17 加。
   * 它的 calc 写成 `?x -> ?x'`，没有谓词参数可查，也没有 arity 模板可套：
   * 偶函数的 ?x 就是「自变量」本身，不属于任何 part 的输出。
   * 不认这一类，even_function / periodic_function 的变换会被误报成「没绑上」。 */
  const opVars = new Set(Array.isArray(v.params) ? v.params : []);
  const used = new Set([...String(d.calc).matchAll(/\?[A-Za-z0-9_]+/g)].map(m => m[0]));
  const missing = [...used].filter(u => !pointVars.has(u) && !valueVars.has(u) && !tplVars7.has(u) && !opVars.has(u));
  if (missing.length) {
    problems.push(`${k}.def.calc 用到 ${missing.join('、')}，但 parts 里没有绑定它 —— 算式会静默算成 null（calc: ${d.calc}）`);
  }
}

/* ── 8. def.also 的变量必须来自 pred 模板（2026-11-16 加） ──
 *
 * `def.also` 是「定义成立时这些也成立」的等价面，反读按它往外读事实。
 * 它跟 calc 一样有个静默失败模式：变量名写错（?p?z、?P?q）不报错，
 * 只是 unify 绑不上、`inst.includes('?')` 为真、这条永远读不出来 ——
 * 而读不出来跟「本来就没有这条知识」在外部表现上一模一样。
 *
 * 模板变量就是 ang_right(p,q,r) 这种写法里的 ?p ?q ?r，
 * 也就是 NAMES 取前 arity 个。also 里出现的每个 ?变量都必须在这个集合里。
 *
 * 顺带查参数个数：also 里写的谓词参数个数得跟那个谓词的 arity 对上，
 * 否则 parse 出来是另一条命题，读出来的事实没人认。
 */
const predArity = new Map();
for (const v of Object.values(E)) {
  if (v && v.pred && v.arity) predArity.set(v.pred, v.arity);
}
for (const [k, v] of Object.entries(E)) {
  const d = v && v.def;
  if (!d || !Array.isArray(d.also)) continue;
  if (!v.pred || !v.arity) {
    problems.push(`${k}.def.also 有内容，但这条义原没标 pred/arity —— 反读不知道拿什么模板去绑`);
    continue;
  }
  const tplVars = new Set(NAMES8.slice(0, v.arity).map(x => '?' + x));
  for (const ex of d.also) {
    const m = /^(\w+)\(([^()]*)\)$/.exec(String(ex).trim());
    if (!m) { problems.push(`${k}.def.also 解析不了：${ex}`); continue; }
    const pred = m[1];
    if (!predArity.has(pred)) {
      problems.push(`${k}.def.also 引用不存在的谓词 ${pred}`);
    } else {
      const n = m[2].split(',').map(x => x.trim()).filter(Boolean).length;
      if (n !== predArity.get(pred)) {
        problems.push(`${k}.def.also 里 ${pred} 有 ${n} 个参数，但 ${pred} 的 arity 是 ${predArity.get(pred)} —— ${ex}`);
      }
    }
    const vars = [...String(ex).matchAll(/\?[A-Za-z0-9_]+/g)].map(x => x[0]);
    const bad = vars.filter(x => !tplVars.has(x));
    if (bad.length) {
      problems.push(`${k}.def.also 用到 ${bad.join('、')}，但 ${v.pred} 的模板只有 ${[...tplVars].join('、')} —— 反读时绑不上，这条永远读不出来`);
    }
  }
}

/* ── 9. def.parts 的变量也必须来自 pred 模板（2026-11-16 加） ──
 *
 * 第 8 项查 also，这一项查 parts —— 同一个坑，parts 这边更隐蔽。
 *
 * 反读实例化 parts 时，绑定表只含模板变量（NAMES 取前 arity 个）。
 * 所以 parts 里写 `on_circle(?p,?o)` 而模板是 diameter(?p,?q,?r) 时，
 * ?o 永远绑不上，实例化完残留 `?o`，出口② 判定「还有变量」直接跳过 ——
 * 这条 part 一条事实都读不出来，而且不报错。
 *
 * 实测踩过：diameter 的 parts 写成 ?o（语义上第三个参数就是圆心，看着很对），
 * 反读读 0 条，外部表现跟「diameter 压根没定义」一样。
 *
 * 例外：值变量是「输出」，不属于模板，必须放行。
 * 怎么认：出现在某个 `sq(..., ?x)` 第三个参数位置的变量就是值变量。
 * 不能只认 ?v1 这种写法 —— ang_eq 的 parts 用的是 ?ab/?bc/?ac（边长名），
 * 名字不统一是历史遗留，但语义上都是 sq 的值，硬按名字卡会误报。
 */
for (const [k, v] of Object.entries(E)) {
  const d = v && v.def;
  if (!d || !Array.isArray(d.parts)) continue;
  if (!v.pred || !v.arity) {
    problems.push(`${k}.def.parts 有内容，但这条义原没标 pred/arity —— 反读不知道拿什么模板去绑`);
    continue;
  }
  const tplVars = new Set(NAMES8.slice(0, v.arity).map(x => '?' + x));
  // build 算出来的变量也是「输出」，和值变量同级 —— 2026-11-17 加。
  //   没有这条豁免，`tangent_at` 的 parts 里 ?op、`perp_bisector` 的 ?a/?b
  //   会被判成「模板里没有，反读绑不上」，可它们恰恰是反读时算出来的。
  const buildVars = new Set(Object.keys(d.build || {}));
  // 先把值变量挑出来：sq 的第三个参数位置
  const valVars = new Set();
  for (const part of d.parts) {
    const m = /^sq\(([^()]*)\)$/.exec(String(part).trim());
    if (!m) continue;
    const args = m[1].split(',').map(x => x.trim());
    if (args.length === 3 && args[2].startsWith('?')) valVars.add(args[2]);
  }
  for (const part of d.parts) {
    const m = /^(\w+)\(([^()]*)\)$/.exec(String(part).trim());
    if (!m) { problems.push(`${k}.def.parts 解析不了：${part}`); continue; }
    const pred = m[1];
    if (predArity.has(pred)) {
      const n = m[2].split(',').map(x => x.trim()).filter(Boolean).length;
      if (n !== predArity.get(pred)) {
        problems.push(`${k}.def.parts 里 ${pred} 有 ${n} 个参数，但 ${pred} 的 arity 是 ${predArity.get(pred)} —— ${part}`);
      }
    }
    const vars = [...String(part).matchAll(/\?[A-Za-z0-9_]+/g)].map(x => x[0]);
    const bad = vars.filter(x => !tplVars.has(x) && !valVars.has(x) && !buildVars.has(x));
    if (bad.length) {
      problems.push(`${k}.def.parts 用到 ${bad.join('、')}，但 ${v.pred} 的模板只有 ${[...tplVars].join('、')} —— 反读时绑不上，这条 part 永远读不出来`);
    }
  }
}

/* ── 10. def.build 的键不能和模板变量重名，且必须真被 parts 用到（2026-11-17 加） ──
 *
 * 两个都是静默失效，不报错但结果错：
 *
 *   a) build 的键和模板变量重名 —— 模板先绑好 ?p，build 又去算 ?p，
 *      算出来的值把模板绑的覆盖掉。`perp_bisector` 模板是 (?p,?q)，
 *      build 要是手滑写成 ?p，`?p = first_end(?q)` 就把点覆盖成端点了，
 *      整个定义指向别的东西，而且不报错。
 *
 *   b) build 算出来的变量 parts 里一个都没用 —— 白算，而且通常说明
 *      这个 build 是抄别处抄来的、跟本定义无关。
 */
for (const [k, v] of Object.entries(E)) {
  const d = v && v.def;
  if (!d || !d.build || typeof d.build !== 'object') continue;
  if (!v.pred || !v.arity) {
    problems.push(`${k}.def.build 有内容，但这条义原没标 pred/arity`);
    continue;
  }
  const tplVars = new Set(NAMES8.slice(0, v.arity).map(x => '?' + x));
  const used = new Set(
    (d.parts || []).flatMap(p => [...String(p).matchAll(/\?[A-Za-z0-9_]+/g)].map(x => x[0]))
  );
  for (const key of Object.keys(d.build)) {
    if (tplVars.has(key)) {
      problems.push(`${k}.def.build 的键 ${key} 和模板变量重名 —— 算出来会把模板绑的值覆盖掉，静默出错`);
    }
    if (!used.has(key)) {
      problems.push(`${k}.def.build 算出了 ${key}，但 def.parts 里没用到 —— 白算`);
    }
  }
}

/* ── 11. 法则级 calc 的公式得是引擎读得懂的（2026-11-16 加） ──
 *
 * 注意这里是**法则**的 `calc`（顶层字段，`a*b*sin(rad(C))/2` 那种），
 * 和 `def.calc`（第 7 项查的那个，`?v1 * ?v2 == ?v3` 的多项式判等）不是一套语法。
 *
 * 第九批之前 `calc(...)` 压根没实现，所以这一整类错误从没暴露过：
 * 公式里写个 `^`、写个 `abs`、符号少一个，都是 `evalBuild` 里 catch 吞成 null，
 * **整条法则产不出结论，和「本来就没这条知识」一个样。**
 *
 * 查四件事：
 *   a) 公式里的函数名在 `build_fns.js` 的 `FORMULA_FNS` 里
 *   b) 公式里的符号都在 `symbols` 里（少一个就永远算不出）
 *   c) `symbols` 的值必须是键名本身 —— 它会被当 env 用，写成 `line.A` 这种路径就取不到
 *   d) `symbols` 的键数要和 build 里 `calc(标签, 实参...)` 的实参数对上
 *
 * a 查全部有公式的法则（写错了将来加 build 就跑不通）；
 * b/c/d 只查「build 里真有 calc(...)」的那 8 条 —— 没有 build 的法则，
 *   `symbols` 只是说明性文字（`line_point_distance` 就写成 `line.A`），不该误报。
 */
const FORMULA_FN_NAMES = new Set(['rad', 'sin', 'cos', 'tan', 'sqrt', 'abs', 'min', 'pow']);

for (const [k, v] of Object.entries(E)) {
  if (typeof v.calc !== 'string' || v.calc.includes('=')) continue;

  const calls = [...v.calc.matchAll(/([A-Za-z_][A-Za-z0-9_]*)\s*\(/g)].map(m => m[1]);
  const badFn = [...new Set(calls)].filter(x => !FORMULA_FN_NAMES.has(x));
  if (badFn.length) {
    problems.push(`${k}.calc 用到 ${badFn.join('、')}，但 build_fns.js 的 FORMULA_FNS 只有 ${[...FORMULA_FN_NAMES].join('、')} —— 这条公式永远算不出（被 catch 吞成 null）`);
  }

  const buildCalc = Object.values(v.build || {}).filter(x => /^calc\s*\(/i.test(String(x).trim()));
  if (!buildCalc.length) continue;

  const syms = v.symbols || {};
  const symKeys = Object.keys(syms);
  if (!symKeys.length) {
    problems.push(`${k}.build 里有 calc(...) 但这条没有 symbols —— evalLawCalc 拿不到实参，永远返回 null`);
    continue;
  }

  const ids = [...v.calc.replace(/[A-Za-z_][A-Za-z0-9_]*\s*\(/g, '(')
    .matchAll(/([A-Za-z_][A-Za-z0-9_]*)/g)].map(m => m[1]);
  const badId = [...new Set(ids)].filter(x => !symKeys.includes(x));
  if (badId.length) {
    problems.push(`${k}.calc 用到符号 ${badId.join('、')}，但 symbols 只有 ${symKeys.join('、')} —— 永远算不出`);
  }

  const badVal = symKeys.filter(x => syms[x] !== x);
  if (badVal.length) {
    problems.push(`${k}.symbols 的值不是键名本身（${badVal.map(x => `${x}=${syms[x]}`).join('、')}）—— symbols 会被当 env 用，写路径取不到值`);
  }

  for (const expr of buildCalc) {
    const inner = String(expr).trim().replace(/^calc\s*\(/i, '').replace(/\)$/, '');
    const argc = inner.split(',').map(x => x.trim()).filter(Boolean).length - 1; // 去掉第一个标签
    if (argc !== symKeys.length) {
      problems.push(`${k}.build 的 calc(...) 传了 ${argc} 个实参，但 symbols 有 ${symKeys.length} 个 —— evalLawCalc 直接返回 null`);
    }
  }
}

/* ── 12. build 表达式里的函数名得是引擎认得的（2026-11-16 加） ──
 *
 * `evalBuild` 的查找是三级：`调用方传的 > COMMON_BUILD_FNS > MATH_FNS`，
 *   三级都没有就返回 null —— `catch` 一吞，整条法则产不出结论，
 *   **和「本来就没这条知识」一个样，不报错。**
 *
 * 第十一批就撞在这里：`sq_len` 的 build 写 `sqrt(?v1)`，`sqrtR` 明明已经存在，
 *   但它只注册在 `FORMULA_FNS`（`calc` 公式那套），`COMMON_BUILD_FNS` 里没有。
 *   义原写对了、法则立起来了、这条检查当时也不存在 —— 跑起来静默 null。
 *
 * 这是第三次同一个形状（第九批 `calc` 没实现、第十批 `^`/`abs`/`min` 读不进去）。
 *   所以补上这条：**函数名写错，机器当场报，不等跑题时才发现。**
 *
 * 名字清单是硬编码的，改 `build_fns.js` 的 `COMMON_BUILD_FNS` 或 `prove.js` 的
 *   `MATH_FNS` 必须同步改这里。为什么不在这个脚本里 import 那两个文件：
 *   `check_arch.js` 是 CommonJS（`require`），`build_fns.js` 是 ESM（`export`），
 *   直接 require 会炸。硬编码 + 注释说清同步义务，比引一个不稳定的加载路径实在。
 */
const BUILD_FN_NAMES = new Set([
  // build_fns.js 的 COMMON_BUILD_FNS
  'line_of', 'first_end', 'second_end', 'other_ends', 'other_end', 'shared_point',
  'add', 'sub', 'mul', 'div', 'square', 'sqrt',
  // prove.js 的 MATH_FNS（纯有理数域那四个）
  'ratio', 'ratio_add', 'ratio_sub', 'ratio_mul',
  // calc(...) —— 走义原里记的 law.calc，不走函数表
  'calc',
]);

for (const [k, v] of Object.entries(E)) {
  if (!v.build || typeof v.build !== 'object') continue;
  for (const [varName, expr] of Object.entries(v.build)) {
    const m = /^([A-Za-z_][A-Za-z0-9_]*)\s*\(/.exec(String(expr).trim());
    if (!m) {
      problems.push(`${k}.build["${varName}"] = ${JSON.stringify(expr)} —— 不是「函数(参数)」的形态，evalBuild 直接返回 null`);
      continue;
    }
    const fn = m[1].toLowerCase();
    if (!BUILD_FN_NAMES.has(fn)) {
      problems.push(`${k}.build["${varName}"] 用到 ${fn}，但 evalBuild 查的 COMMON_BUILD_FNS / MATH_FNS 里没有它 —— 这条 build 永远返回 null`);
      continue;
    }
    // calc(...) 还要义原自己记着公式，否则 evalLawCalc 拿不到东西
    if (fn === 'calc' && !(typeof v.calc === 'string' && v.calc.trim())) {
      problems.push(`${k}.build 用 calc(...) 但这条没有 law.calc 公式 —— evalLawCalc 直接返回 null`);
    }
  }
}

/* ── 13. def.calc 里的函数名得在 calc_eval 的 FUNCS 里（2026-11-16 加） ──
 *
 * 和 12 是同一个形状，换了个入口：12 查 `build`，这里查 `def.calc`。
 *   两者都是「义原里写了名字，引擎按名字查表」，查不到都返回 null ——
 *   `catch` 一吞，这条法则产不出结论，**和「本来就没这条知识」一个样**。
 *
 * 第十三批就撞在这里：`sin2`/`cos2`/`tan2` 改名成 `*_sq`，
 *   库里 `ang_eq` / `ang_right` / `ang_supp2` 的 `def.calc` 改成 `cos_sq(...)`，
 *   要是 `calc_eval.js` 的 `FUNCS` 表没跟着改，三条角判定全部静默失效 ——
 *   而 `_verify_expr` 会报「8/104 处不一致」，看起来像新代码坏了。
 *
 * 名字清单硬编码，理由同 12：`check_arch.js` 是 CommonJS，`calc_eval.js` 是 ESM。
 *   改 `calc_eval.js` 的 `FUNCS` 必须同步改这里。
 */
const CALC_FN_NAMES = new Set(['cos_sq', 'cos_sign', 'sq']);

for (const [k, v] of Object.entries(E)) {
  const c = v.def && v.def.calc;
  if (typeof c !== 'string') continue;
  // 一条法则里同一个坏名字可能出现两次（`cos_sqq(a,b,c) == cos_sqq(d,e,f)`），
  //   按名字去重，一条法则报一行，不然 5 条法则报出 8 行看着像 8 条坏了。
  const bad = new Set();
  for (const m of c.matchAll(/([A-Za-z_][A-Za-z0-9_]*)\s*\(/g)) {
    if (!CALC_FN_NAMES.has(m[1])) bad.add(m[1]);
  }
  if (bad.size) {
    problems.push(`${k}.def.calc 用到 ${[...bad].join(' / ')}(...)，但 calc_eval 的 FUNCS 里没有它 —— 这条 calc 永远返回 null（静默失效）`);
  }
}

/* ── 输出 ── */
const derived = Object.values(E).filter(x => x.layer === 'derived' && x.def).length;
/* 定义式条目（有 impl，calc 写 `?s := ...`）不是谓词，单列 —— 2026-11-16 第十七批加。
 *   它们 layer: base，混进「基础谓词」会让这个数字失真：cos_sq_def 是公式不是关系，
 *   以后余弦/正弦/正切各来一条，基础谓词会虚涨。数清楚比数大重要。 */
const defs = Object.values(E).filter(x => x.impl).length;
const base = Object.values(E).filter(x => x.layer === 'base' && !x.impl).length;
const linked = Object.values(E).filter(x => x.about).length;

console.log(`义原 ${J.count} 条：基础谓词 ${base}，定义式 ${defs}，推理义原 ${derived}，挂了归属的法则 ${linked}`);
if (warn.length) console.log('\n提示：\n' + warn.map(s => '  · ' + s).join('\n'));
if (problems.length) {
  console.log(`\n✗ ${problems.length} 处不一致：\n` + problems.map(s => '  · ' + s).join('\n'));
  process.exit(1);
}
console.log('\n✓ 架构一致');
