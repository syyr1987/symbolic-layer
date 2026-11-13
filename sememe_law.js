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

  /** 注入义原库。各板块的 setSememes 都是这个。 */
  function setSememes(s) { SEM = s; IDX = null; }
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
        const own = P.some(p => v.for_calc.startsWith(p));
        if (!own && !v.identity) continue;
        IDX.set(v.for_calc, { key: k, ...v });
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
   */
  function lawText(forCalc, bind) {
    const L = lawOf(forCalc);
    if (!L) return null;
    // identity 优先：它是恒等式形式，能直接代入印给人看。
    //   form 可能是「= 0 => …= 0」的方程变形式，那种要原样印，不能代入化简。
    let s = L.identity || L.form;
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
