/**
 * build 函数名校验 —— 挂构造函数之前先对一遍表。
 *
 * 为什么需要这个文件：
 *   forwardOnce 里读 build 的那段是
 *     const fn = law._buildFns[name];
 *     if (!fn) { ok = false; continue; }
 *   —— 函数名写错，法则等于不存在。不报错、不推结论，
 *   只在 oracle 那边多出几条缺口，很容易被误诊成「义原没写对」。
 *
 *   这个坑已经踩过两次：
 *     · trig_cos_to_ang 的 build 写成 calc(...)，可 acos 不是义原能算的，
 *       得走 acos_deg —— 题面该算出角、算不出来，查了一轮义原才发现。
 *     · sq_len 的 build 写成 sqrt(?v1)，而函数表里只有 sqrt_of。
 *       这条桥从 11-16 建起来那天起就没通过，只是题面把三边都给全时
 *       triFacts 直接写 len，永远走不到它。
 *   两次都是「该算得出的算不出 → 查 build → 对函数表」才挖出来。
 *   写错名字当场炸，比事后反推便宜一个数量级。
 *
 * 为什么单独一个文件，而不是塞进 sememe_infer.js：
 *   sememe_infer.js 依赖 sememe_calc.js，sememe_calc.js 又依赖 school_trig.js（两千行）。
 *   closure.js / law_test.js 只是要用几何那套 BUILD_FNS，为了一个校验函数
 *   把三角模块整个拉进平面几何的加载链，不值。这个文件零依赖。
 *
 * 为什么校验要传函数表、不能写死一张合并表：
 *   build 里写的是函数名，而「有哪些函数」取决于是谁在跑这条法则。
 *   几何构造（line_of / other_end / add / square）在 solid_prove.js 的 BUILD_FNS，
 *   数值计算（calc / sqrt_of / acos_deg）在 sememe_infer.js 的 INFER_FNS。
 *   对着合并表校验等于没校验 —— 名字在合并表里有、在注入表里没有，
 *   运行时照样静默跳过。必须对**这次真正要注入的那张表**。
 */

/**
 * 后注册进来的函数表。
 *
 * 为什么要这个机制，而不是让每个入口自己 import 对方：
 *   sememe_infer.js 在三角这条链上（→ sememe_calc → school_trig），
 *   而 solid_prove.js 反过来依赖 school_trig（要 parseR / sqrtRat）。
 *   让 school_trig 再 import solid_prove，就绕成一个三角环，
 *   加载顺序一变就 `Cannot access 'gcdOf' before initialization`。
 *   （这个错误实际踩到了。）
 *   所以改成注册制：谁有函数表谁往上挂，用的人只管问「现在都有哪些」。
 *   本文件只依赖 guard.js（同样零依赖），不拉任何业务模块，所以还是不成环。
 */
import { checkGuard } from './guard.js';

const _extra = {};

/** 注册一批构造函数。solid_prove.js 在顶层调这个挂 BUILD_FNS。 */
export function registerFns(fns) {
  if (fns) Object.assign(_extra, fns);
}

/** 现在注册进来的表（只读快照）。 */
export function extraFns() {
  return _extra;
}

/**
 * 把几张函数表拼成一张。
 *
 * 为什么需要拼：一个域加载的法则不是纯的。
 *   lawsFrom(sem, ['trig_']) 会顺带把 about 指向 base 层的几何法则也带进来
 *   （比如「线在面内」「三角形中位线定理」），closure 那边也会带进三角法则 ——
 *   前缀过滤只挡 for_calc，挡不住 about.layer === 'base' 这条豁免。
 *   于是实际注入的必须是合并表，否则总有一批法则静默跳过，
 *   而且跳过的恰好是「本来就不该在这个域里跑」的那批，最难察觉。
 *
 * 后传入的表覆盖先传入的同名函数。
 */
export function mergeFns(...tables) {
  const out = {};
  for (const t of tables) if (t) Object.assign(out, t);
  return out;
}

/**
 * 把函数表挂到一组法则上，挂之前校验 build 里的函数名。
 *
 * @param {Array}  laws   法则数组（义原条目）
 * @param {Object} fns    这次要注入的函数表
 * @param {string} where  出错信息里的来源标记，便于定位是哪个入口
 */
export function attachBuildFns(laws, fns, where = '') {
  const bad = [];
  for (const l of laws) {
    if (!l.build && !l.when) continue;
    const name = l.zh || l.key || l.id || '(未命名法则)';

    // 守卫先查语法。守卫写错是**静默失效** —— 永远不通过，也不报错，
    //   和 build 函数名写错是同一种病，所以在同一个地方、同一批报出来。
    //   实测教训：plane_rhombus_judge_sides_eq 的 sq(D,A, 1) 字符串比对不上，
    //   那条法则从来没推出过任何东西，一直不报错。
    // 字段叫 when 不叫 guard —— guard 是 solve.js 那套变形条件的枚举标签，
    //   这里查的是数值表达式。名字不能混，混了就会互相把对方的值判成语法错误。
    if (l.when) {
      try { checkGuard(l.when); }
      catch (e) { bad.push(`「${name}」的 when = ${l.when}：${e.message}`); }
    }

    if (!l.build) continue;
    for (const [v, expr] of Object.entries(l.build)) {
      const s = String(expr).trim();
      const m = /^([a-z_][a-z0-9_]*)\(([^()]*)\)$/i.exec(s);
      if (!m) {
        bad.push(`「${name}」的 ${v} = ${s}：不是 fn(参数) 形式（build 只认这一种，嵌套括号和算式都不行）`);
        continue;
      }
      if (typeof fns[m[1]] !== 'function') {
        bad.push(`「${name}」的 ${v} = ${s}：函数表里没有 ${m[1]}（可用：${Object.keys(fns).join(' / ')}）`);
      }
    }
  }
  if (bad.length) {
    const at = where ? `（${where}）` : '';
    throw new Error(
      `${at}有 ${bad.length} 处 build 引用了不存在的构造函数 —— forwardOnce 遇到它们会静默跳过（不报错、不推结论）：\n  `
      + bad.join('\n  ')
    );
  }
  return laws.map(l => (l.build ? { ...l, _buildFns: fns } : l));
}
