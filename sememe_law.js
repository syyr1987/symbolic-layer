/**
 * 义原法则查询 —— 三角、数列、解析几何各板块共用。
 *
 * 为什么抽出来：lawIndex / lawOf / lawText / lawWhy 这一套，
 * 三角板块写了一份，数列要写第二份，解析几何要写第三份。
 * 三份就是补记二十三说的「四处重复」—— 抽的是规则，不是函数。
 *
 * 各板块的差别只有一处：for_calc 的前缀不同（trig_ / seq_ / conic_）。
 * 所以工厂函数收前缀，返回一套绑定好的查询器。
 *
 * 一条重要约定：**查不到就是查不到，不许兜底。**
 * 兜底最贵的代价不是代码量，是它让「义原没接上」和「义原接上了但算错」
 * 变成同一件事 —— 补记九里修 log 就修在已经死掉的那份 if-else 上。
 */

import * as INTEGRATE from './integrate.js';

/** 把 form / identity 里的式子收拾成人写的样子。
 *
 *  ^2 写成上标、乘号去掉 —— 这两样在代码里必需，在纸上是噪音。
 *  平方要写在函数名上：tanα^2 人读成 tan(α²)，tan²α 才是 (tanα)²。
 *
 *  2026-11-13：搬球体积、表面积进义原时发现这层不够用。原来只认「字母^2」，
 *  于是 3^3 原样印成 3^3、4/3 * pi * r^3 删掉乘号后留下两个空格。
 *  补三条：数字底数的平方立方、连续空格压成一个、pi 写成 π。
 */
export function tidyFormula(s) {
  return String(s)
    .replace(/\b(sin|cos|tan)([a-zA-Zαβθ]+)\^2/g, '$1²$2')
    .replace(/([a-zA-Zαβθ])\^2/g, '$1²')
    // 数字底数：3^3 写成 3³。球体积 4πr³/3 里那个 3 就是。
    //   (?![0-9]) 是防「^23」被拆成「²3」。
    .replace(/\^2(?![0-9])/g, '²')
    .replace(/\^3(?![0-9])/g, '³')
    // 字母系数和函数之间留一个空格：a*sinu 直接去星号会变成 asinu，
    //   那个词会被读成 arcsin u。数字系数不用空格（2sinα 是标准写法）。
    .replace(/([a-zA-Z])\*(sin|cos|tan)/g, '$1 $2')
    .replace(/\*/g, '')
    // 删乘号会留下两个空格（「4/3 * pi」变成「4/3  pi」），压回一个。
    .replace(/ {2,}/g, ' ')
    // pi 写成 π；后面紧跟字母时不留空格 —— π r³ 人写 πr³。
    .replace(/\bpi\b/g, 'π')
    .replace(/π (?=[a-zA-Zα-ω])/g, 'π')
    .trim();
}

/** 造一套绑定好前缀的法则查询器。
 *
 *  @param prefixes  for_calc 的合法前缀，如 ['trig_'] 或 ['seq_', 'series_']
 */
export function makeLawSet(prefixes) {
  const P = Array.isArray(prefixes) ? prefixes : [prefixes];
  let SEM = null;
  let IDX = null;

  /** 注入义原库。各板块的 setSememes 都是这个。
   *
   *  传进来的可能是整个 sememes.json（带 block/version/count/entries），
   *  也可能只是 entries 那张表。两种都收 —— 调用方分不清这两种形状，
   *  传错了不报错，只会静默查不到任何法则，那种错最难查。
   *  （2026-11-14：askPlane 全线 not_implemented 就是栽在这里。）
   */
  function setSememes(s) {
    SEM = (s && s.entries && typeof s.entries === 'object') ? s.entries : s;
    IDX = null;
    // 积分引擎要读「不可初等积分」那张表，才知道积不出来是「数学上不可能」还是「我缺规则」。
    //   不注入它也能算，但两种「积不出来」会被说成同一句 —— 那是自欺。
    try { INTEGRATE.setSememes(SEM); } catch (_) { /* 积分引擎不在也不该拖垮法则层 */ }
  }
  function getSememes() { return SEM; }

  function lawIndex() {
    if (IDX) return IDX;
    IDX = new Map();
    if (SEM) {
      for (const [k, v] of Object.entries(SEM)) {
        if (!v || !v.for_calc) continue;
        // 收两类：
        //   ① for_calc 命中本板块前缀 —— 这个板块自己的法则；
        //   ② 带 identity 字段 —— 它们同时是别的引擎的规则（比如 solve.js 的
        //      「= 0 => …= 0」方程变形式），但换个写法就是恒等式。和差化积四条属于这类。
        //   不收「只有别的前缀、没有 identity」的：那是纯方程变形，
        //   收进来会让「二倍角公式」被当成方程求解规则去试匹配。
        //   ④ for_calc 可以写多个，逗号分隔 —— 同一条知识归两个板块。
        //   为什么需要：for_calc 原来是单值，一条知识只能归一个板块。
        //   可有些法则两边都要用：等腰三角形三线合一，平面几何要（给 AB=AC 版），
        //   立体几何也要（给 isosceles_tri 版），语义一样、说法不同。
        //   单值时写 solid_ 就只有立体拉得到，平面几何那边手里明明有这条却看不见。
        //   之前拿 bridge_ 顶过 —— 那治的是「单向转换」，治不了「两边共用」：
        //   桥接要有一个方向（有度数→承认是角），共用没有方向，就是两边都是主人。
        const fcList = String(v.for_calc).split(',').map(x => x.trim()).filter(Boolean);
        const own = fcList.some(fc => P.some(p => fc.startsWith(p)));
        const shared = fcList.some(fc => fc.startsWith('bridge_'));
        if (!own && !shared && !v.identity) continue;
        // 索引键用第一个 token：lawOf(forCalc) 按单值查，多值法则按它的主归属登记。
        IDX.set(fcList[0], { key: k, for_calc: fcList[0], for_calc_all: fcList, ...v });
      }
    }
    return IDX;
  }

  /** 查一条法则。查不到返回 null —— 调用方必须自己报错，不许兜底。 */
  function lawOf(forCalc) { return lawIndex().get(forCalc) || null; }

  /** 把 form / identity 里的占位符换成实际符号。
   *
   *  只做文本替换，不做符号运算 —— 这里要的是「把公式写出来给人看」，
   *  不是「化简它」。真正的符号运算在 calculus.js 的 AST 引擎里。
   *
   *  part：一条法则给多个量时（万能公式的 sin2/cos2/tan2），指定要印哪一支。
   *    义原用 forms 字段写分形式，form 保留「三支合写」的完整版 ——
   *    分形式是给执行器取用的，完整版是给人一眼看全的，两者不冲突。
   *    2026-11-17：加这个参数的原因是 school_trig 把 sin2α=2t/(1+t²) 手写进了
   *    parts.push —— 义原里明明有 form，执行器又抄了一遍。
   */
  function lawText(forCalc, bind, part) {
    const L = lawOf(forCalc);
    if (!L) return null;
    // identity 优先：它是恒等式形式，能直接代入印给人看。
    //   form 可能是「= 0 => …= 0」的方程变形式，那种要原样印，不能代入化简。
    let s = (part && L.forms && L.forms[part]) || L.identity || L.form;
    for (const [k, v] of Object.entries(bind || {})) {
      // 不能用 \b —— 它是「单词边界」，而「2u」里的 u 前面是数字，
      //   两个都是 \w，中间没有边界，\b u \b 匹配不上，于是 sin(2u) 里的 u 换不掉。
      //   用负向后顾排除字母就够了：前面是数字是允许的（那是系数）。
      s = s.replace(new RegExp(`(?<![a-zA-Z])${k}(?![a-zA-Z])`, 'g'), v);
    }
    // 单符号去括号：sin(u) 绑 α 之后是 sin(α)，但人写的是 sinα。
    //   复合角（sin(2x+π/3)）的括号要留着，那不是噪音。
    s = s.replace(/\b(sin|cos|tan)\(([a-zA-Zαβθωφ])\)/g, '$1$2');
    // 含 => 的是「模式 => 结论」的说明式，不是要代入的公式。
    //   tidy 会把 A*sin(w*u+φ) 收拾成 Asin(wu+φ)，读起来像 arcsin，反而更糟。
    if (s.includes('=>')) return s;
    return tidyFormula(s);
  }

  /** 依据链：正弦二倍角 ← 和角公式 ← 三角恒等式。
   *
   *  走法：每一层优先挑「带 form 的上游」——带 form 的是能算的法则，
   *  不带 form 的是概念（比如「三角恒等式」本身）。链子到概念为止。
   */
  function lawWhy(forCalc, depth = 2) {
    const L = lawOf(forCalc);
    if (!L) return '';
    const chain = [L.zh];
    let cur = L;
    for (let i = 0; i < depth; i++) {
      const from = cur.from || [];
      if (!from.length) break;
      const pick = from.find(f => SEM && SEM[f] && (SEM[f].form || SEM[f].identity)) || from[0];
      const zh = String(pick).split('|')[1];
      if (!zh || chain.includes(zh)) break;
      chain.push(zh);
      cur = (SEM && SEM[pick]) || {};
    }
    return chain.join(' ← ');
  }

  return { setSememes, getSememes, lawOf, lawText, lawWhy };
}
