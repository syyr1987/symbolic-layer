/**
 * 物理 —— 适用域这一层
 *
 * 为什么物理要单独一个文件，而不是往 school_math 里塞几条法则：
 *   数学法则一般没有适用域。勾股定理对任何直角三角形都对，不用问「什么条件下」。
 *   物理法则没有一条没有 —— 牛顿力学在 v≪c 时对，接近光速就不对，
 *   不是精度差一点，是整套框架换掉（相对论）。热力学在宏观成立，单个分子没有温度。
 *   所以物理的义原必须自己带 domain，不能靠「属于第几章」去推。
 *
 * 这一层只做三件事，不做题：
 *   ① 查 —— 按 for_calc 取法则
 *   ② 算 —— 走 calcLaw，算之前把适用域一起带出来
 *   ③ 查退化 —— 我是谁的极限 / 谁是我的极限
 *
 * 为什么「算之前把适用域带出来」：物理最容易出的错不是算错，是在不该用的地方用对了公式。
 *   F=ma 算得一点没错，可那个物体速度 0.9c —— 公式本身就不该上场。
 *   数学题算错自己会别扭，物理题算错看起来完全正常，这才是危险的地方。
 *   所以这里不把 domain 当备注，当返回值的一部分：每次算完都跟着回来。
 *
 * 不做的事：不判 domain。
 *   conditions 是自然语言（「v << c」「惯性参考系」），代码判不了。
 *   硬写一个 checkDomain 返回 true 是自欺 —— 它只会返回 true，什么也没检查。
 *   现在只做 domainGaps：告诉你「这条法则要求哪几件事，你确认了几件」。
 *   剩下的判断留给人。等条件真的结构化了再谈自动判。
 */

import { makeLawSet } from './sememe_law.js';
import { calcLaw } from './sememe_calc.js';

const LAW = makeLawSet(['phys_']);

export function setSememes(s) { LAW.setSememes(s); _LIM = null; }
export function getSememes() { return LAW.getSememes(); }

/** 取一条物理义原。查不到返回 null —— 不兜底。
 *
 *  三种名字都认，但优先级不能乱：
 *    ① for_calc（phys_newton2）—— 索引键，最快也最准
 *    ② 完整 key（newton_second_law|牛顿第二定律）—— 精确，不会撞车
 *    ③ 裸 id（newton_second_law）—— 只在**唯一匹配**时返回
 *
 *  为什么必须有 ③：牛顿第一定律没有 for_calc（它是概念不是公式），
 *    索引里根本没有它，按 for_calc 永远查不到。
 *  为什么 ③ 要求唯一：这个坑踩过四次了 ——
 *    `pythagorean_identity` 这个 id 下面挂着两条义原，按 id 前缀取会静默取到
 *    没有 form 的那条，然后 `e.form` 是 undefined。宁可返回 null 也不猜。
 */
export function physLaw(name) {
  /* zh 从 key 里取 —— entries 的键就是 `id|中文名`，对象里不重复存一份。
     不补这一步的话 L.zh 是 undefined：算得好好的，但一进 assume 失败分支
     就报「法则「undefined」的前提不成立」—— 错得没错，可看不出来是哪条法则。 */
  const zhOf = (key, v) => (v && v.zh) || String(key).split('|')[1] || key;
  const byCalc = LAW.lawOf(name);
  if (byCalc) return { ...byCalc, zh: zhOf(byCalc.key || name, byCalc) };
  const SEM = LAW.getSememes() || {};
  if (SEM[name]) return { key: name, ...SEM[name], zh: zhOf(name, SEM[name]) };
  const hits = Object.keys(SEM).filter(k => k.split('|')[0] === name);
  if (hits.length === 1) return { key: hits[0], ...SEM[hits[0]], zh: zhOf(hits[0], SEM[hits[0]]) };
  return null;
}

/* ══════════ 适用域挂在世界层上 ══════════
 *
 * 一开始把 domain 做成一整套平行字段（regime + conditions + invalid_when），
 *   结果和已有的「世界层」重复了 —— loader.js 里早就有 worldDomain / sememesInWorld，
 *   注释写的就是「世界层」，只是从来没人调过。
 *
 * 现在改成：法则只声明「我住在哪个世界」（domain.world 指向一条世界义原），
 *   通用条件写在那条世界义原上一次，所有住在里面的法则共用。
 *   法则自己只留「我特有的失效情形」，那是世界层管不到的。
 *
 * 为什么不能只有 world 名：world 是世界的**名字**，回答「在哪」；
 *   做题要的是世界的**条件**，回答「凭什么」。名字装不下三个条件同时满足，
 *   但「经典世界」这个名字正好等于那三个条件的打包 —— 于是名字指向条件，两层。
 */

/** 按世界名取那条世界义原。世界义原的标志是：world 等于自己这个名，且带 conditions。 */
export function worldLaw(worldName) {
  const SEM = LAW.getSememes() || {};
  const hits = Object.keys(SEM).filter(k => {
    const v = SEM[k];
    return v && v.world === worldName && Array.isArray(v.conditions);
  });
  if (hits.length === 1) return { key: hits[0], ...SEM[hits[0]] };
  return null;
}

/** 世界层：按世界名取义原，前缀匹配（查 science:physics 含子世界）。
 *
 *  前缀落在冒号边界上：查 science:physic 不匹配 science:physics:classical。
 *  裸 startsWith 会认错学科，而且不报错，只静默多返回几条。
 */
export function sememesInWorld(domain) {
  const SEM = LAW.getSememes() || {};
  const d = String(domain || '');
  if (!d) return [];
  return Object.keys(SEM).filter(k => {
    const w = SEM[k] && SEM[k].world;
    return w && (w === d || w.startsWith(d + ':'));
  });
}

/** 适用域的结构化形态：世界名 + 从世界层继承的条件 + 自己的失效情形。 */
export function domainOf(name) {
  const L = physLaw(name);
  if (!L || !L.domain) return null;
  const d = L.domain;
  const W = d.world ? worldLaw(d.world) : null;
  return {
    world: d.world || null,
    worldZh: W ? W.zh : null,
    // 条件从世界层读，法则自己不再抄一份 —— 抄两份就会改一处忘一处
    conditions: (W && W.conditions) || d.conditions || [],
    invalid_when: d.invalid_when || [],
  };
}

/** 适用域印成人话。 */
export function domainText(name) {
  const L = physLaw(name);
  if (!L) return null;
  const o = domainOf(name);
  if (!o) {
    // 没声明 ≠ 没有适用域。物理里没声明就是没写，不是「处处成立」。
    return `【${L.zh}】没有声明适用域 —— 这不代表处处成立，只代表还没写。`;
  }
  const lines = [`【${L.zh}】适用域：${o.worldZh || o.world || '未标注'}`];
  if (o.world) lines.push(`  世界：${o.world}`);
  if (o.conditions.length) lines.push(`  成立条件：${o.conditions.join('；')}`);
  if (o.invalid_when.length) lines.push(`  失效情形：${o.invalid_when.join('；')}`);
  return lines.join('\n');
}

/** 这条法则要求哪几件事，facts 里确认了几件。
 *
 *  facts 是 { '惯性参考系': true, 'v << c': true } 这种手工确认表。
 *  故意不做模糊匹配：条件名要一字不差。模糊匹配会让人以为确认过了。
 */
export function domainGaps(name, facts = {}) {
  const o = domainOf(name);
  if (!o) return { ok: false, missing: ['这条法则没有声明适用域'], checked: [], unknown: [] };
  const need = o.conditions;
  const checked = need.filter(c => facts[c] === true);
  const missing = need.filter(c => facts[c] !== true);
  return {
    ok: missing.length === 0,
    missing,
    checked,
    world: o.world,
    worldZh: o.worldZh,
  };
}

/** 算。返回 { ok, value, domain, law } —— 适用域每次跟着回来。
 *
 *  注意 value 可能是对象：F=ma 那条 calc 写了三个出口
 *  （F: m*a、a: F/m、m: F/a），bind 给两个就只算得出一个，
 *  但 calcLaw 会把三个都算一遍，缺符号的那个会抛。
 *  所以这里按 bind 里真给了的符号，挑能算的出口自己算一次。
 */
export function calcPhys(name, bind = {}, opts = {}) {
  const L = physLaw(name);
  if (!L) {
    /* id 撞车要单独说 —— 全库 47 组：power 既是「权力」又是「幂」，
       mass 既是「众」又是「质量」，square 既是「方」又是「平方」又是「正方形」。

       查不到时报「库里没有」是假理由（R-C27）：调用方会去补法则，
       补完才发现是撞车，白干一轮。所以撞车必须自己说出来。

       不自动挑一条 —— 试过「能算的优先」，结果 physLaw('power') 返回了
       「权力」（社会学那条也带 calc），语义完全错。宁可报错让人带中文名查。 */
    const SEM = LAW.getSememes() || {};
    const hits = Object.keys(SEM).filter(k => k.split('|')[0] === name);
    if (hits.length > 1) {
      return {
        ok: false,
        reason: `「${name}」在库里有 ${hits.length} 条同 id 义原（${hits.map(h => h.split('|')[1] || '?').join('、')}），分不清要哪条 —— 请带中文名查，例如「${hits[0]}」`,
        domain: null,
      };
    }
    return { ok: false, reason: `库里没有物理法则「${name}」`, domain: null };
  }
  if (!L.calc) {
    // 积分类法则没有闭式出口 —— 出口就是积分本身，直接交给 calcLaw 分派。
    //   不加这条分支的话，变力做功会被当成「概念不是公式」，明明能算却说不能。
    if (L.def && L.def.kind === 'integral') {
      try {
        const v = calcLaw(L, bind, opts);
        return {
          ok: true, value: v, out: L.def.result || null,
          domain: domainText(name), law: L.zh, form: L.form || null,
        };
      } catch (e) {
        return { ok: false, reason: e.message, domain: domainText(name), law: L.zh };
      }
    }
    return {
      ok: false,
      reason: `「${L.zh}」是概念不是公式 —— 它说明是什么，不给出数`,
      domain: domainText(name),
      law: L.zh,
    };
  }
  // 多出口：只留 bind 里符号齐的那些
  const c = L.calc;
  let use = null;
  if (typeof c === 'string') {
    use = c;
  } else if (c.expr) {
    use = c.expr;
  } else {
    const have = new Set(Object.keys(bind));
    // pi、e 是求值器里的常量，不是要绑定的符号。
    //   不排掉的话，任何含 π 的公式（mg·sinθ 里的角度换算就含 pi）
    //   都会被判成「凑不出出口」—— 明明只差一个常量。
    const CONST = new Set(['pi', 'e']);
    // 函数名（sin/cos/sqrt…）也不是要绑定的符号。不写死清单，看后面跟不跟左括号 ——
    //   写死清单的话，以后求值器加一个新函数，这里就会悄悄开始报「凑不出出口」。
    const isFn = (expr, id) => new RegExp('\\b' + id + '\\s*\\(').test(expr);
    /* skip：已经在 known 里的量，不要再当出口算一遍。
       BFS 里必须传 —— 否则「一条法则能给两个量」这件事永远用不上：
       光子能量给了 E、h、c，第一轮算出 freq，第二轮 freq 已在 known 里，
       整条法则被跳过，lambda 那个出口再也轮不到。
       结果就是「给了能量和光速求波长」断链，看着像缺法则。 */
    const skip = opts.skip instanceof Set ? opts.skip : null;
    for (const [k, v] of Object.entries(c)) {
      if (skip && skip.has(k)) continue;
      /* 同一个量可以有多个等价写法：E = hν 和 E = hc/λ 说的是同一个量，
         只是入口不同（题面给频率还是给波长）。写成数组，挑第一个符号齐的。

         不为这个拆成两条法则 —— 拆开之后「这是同一个量」这件事就丢了，
         读的人会以为是两条独立知识，还得自己记住它们等价。
         语义上是一条，入口是两个，实现就该支持两个入口（R-P57）。 */
      const cands = Array.isArray(v) ? v : [v];
      for (const cand of cands) {
        const expr = typeof cand === 'string' ? cand : cand.expr;
        const ids = String(expr).match(/[A-Za-z_][A-Za-z0-9_]*/g) || [];
        const need = ids.filter(i => !CONST.has(i) && !isFn(expr, i));
        if (need.every(i => have.has(i))) { use = { expr, out: k }; break; }
      }
      if (use) break;
    }
    if (!use) {
      return {
        ok: false,
        reason: `「${L.zh}」给了 ${Object.keys(bind).join('、')}，凑不出任何一个能算的出口`,
        domain: domainText(name),
        law: L.zh,
      };
    }
  }
  const one = { ...L, calc: use };
  /* assume 可以按出口声明：{ expr, for: ['Ekmax'] }，for 省略表示对所有出口生效。

     为什么需要：光电效应的「hν ≥ W0」只对「求最大初动能」有意义 ——
     求 W0 时 W0 本身就是待求量，前提里含它，判不了；而物理上求 W0 也
     不需要这个前提（给了 ν 和 Ekmax 就够，且 Ekmax ≥ 0 是必然）。
     一刀切会让「求 W0」也被挡在门口，把一条能用的路堵死。 */
  const outName = typeof use === 'object' ? use.out : null;
  const assumeFor = (L.assume || []).filter(a => {
    if (!a) return false;
    const expr = typeof a === 'string' ? a : a.expr;
    if (typeof a !== 'string' && a.for && !a.for.includes(outName)) return false;
    /* 前提里含待求量 → 判断不了，跳过。
       「L > d」这条前提是给「求条纹间距」用的；反过来求 L 时 L 本身就是待求量，
       它还没算出来，前提当然判不了。把它当失败会把一条完全能算的路堵死 ——
       而这条前提对「求 L」也没有约束意义：能算出 L，说明它本来就成立。 */
    if (outName && new RegExp('\\b' + outName + '\\b').test(String(expr))) return false;
    return true;
  });
  one.assume = assumeFor.map(a => (typeof a === 'string' ? a : a.expr));

  // symbols 要跟着裁 —— bindSymbols 要求 symbols 里每一个都给了值，
  //   多留一个没给的（比如算 F=m*a 时留着 a）就整条抛「绑定失败」。
  //   assume 里用到的符号也留着，前提判断要读它们。
  {
    const need = new Set();
    const grab = e => { for (const m of String(e).matchAll(/[A-Za-z_][A-Za-z0-9_]*/g)) need.add(m[0]); };
    grab(typeof use === 'object' ? use.expr : use);
    for (const a of one.assume) grab(a);
    const sym = {};
    for (const [k, v] of Object.entries(L.symbols || {})) if (need.has(k)) sym[k] = v;
    one.symbols = sym;
  }
  try {
    const v = calcLaw(one, bind, opts);
    return {
      ok: true,
      value: v,
      out: typeof use === 'object' ? use.out : null,
      domain: domainText(name),
      law: L.zh,
      form: L.form || null,
    };
  } catch (e) {
    return { ok: false, reason: e.message, domain: domainText(name), law: L.zh };
  }
}

/* ══════════ 退化关系 ══════════
 *
 * limit_of 是单向的：特殊的那条写「我是谁的极限」。
 *   牛顿第一定律写 limit_of: 牛顿第二定律 —— 意思是「F=0 时我退化成它」。
 * 一个字段双向可查：
 *   顺着读 → limitOf(x)  = x 是谁的极限
 *   倒着读 → limitsOf(x) = 谁是我的极限（扫全库找 limit_of === x）
 *
 * 为什么不是写两个字段（generalizes / specializes）：
 *   两个字段就要维护两处，改一处忘一处，关系迟早对不上。
 *   一个字段倒着扫一遍就够了，扫的是几百条，不是几百万条。
 */

let _LIM = null;
function limitIndex() {
  if (_LIM) return _LIM;
  const SEM = LAW.getSememes() || {};
  _LIM = new Map();
  for (const [k, v] of Object.entries(SEM)) {
    if (!v || !v.limit_of) continue;
    if (!_LIM.has(v.limit_of)) _LIM.set(v.limit_of, []);
    _LIM.get(v.limit_of).push({ key: k, zh: v.zh });
  }
  return _LIM;
}

/** x 是谁的极限。 */
export function limitOf(name) {
  const L = physLaw(name);
  if (!L) return null;
  return L.limit_of || null;
}

/** 谁是我的极限 —— 哪些法则在特定条件下退化成我。 */
export function limitsOf(name) {
  const L = physLaw(name);
  if (!L) return null;
  return limitIndex().get(L.key) || limitIndex().get(name) || [];
}

export { LAW as _LAW };
