/**
 * 复数算子注册 —— 把 complex.js 的函数挂进 sememe_calc 的结构算子表。
 *
 * ══════════ 为什么复用 struct 机制，不另开一张表 ══════════
 *
 * 化学那边已经有现成的路子：义原写 def: { kind:'struct', fn, args }，
 *   sememe_calc 按 fn 名去 STRUCT_FNS 里取函数、按 args 名去 bind 里取参数。
 *   这套机制要的东西正好是复数要的东西 —— 输入是结构化的量（复数不是标量，
 *   塞不进 calc 的字符串表达式），输出也是结构化的量。
 *
 * 为复数组第二张注册表，就得再写一个 calcComplexLaw，再维护一遍参数校验，
 *   而两边逻辑一模一样。STRUCT_FNS 本来就是个通用注册表，名字里那个 struct
 *   指的是「结构算子」不是「化学结构」。
 *
 * ══════════ 为什么不走 calc 字符串 ══════════
 *
 * calc 的表达式最终落到 evalExprExact，那个求值器里只有 R（实数根式）。
 *   硬塞 i 就得让每个 R 多一个虚部，rAdd/rMul/rDiv 全跟着改 ——
 *   而它们被全库 500+ 出口调用。为 8 条复数法则去动 500 条的地基，不值。
 *
 * 所以复数的「可执行形态」就是这几个函数名，法则里写 fn 指过来。
 */
import { registerStructFn, structFnNames } from '../../sememe_calc.js';
import {
  cAdd, cSub, cMul, cDiv, cConj, cAbs, cNeg, iPow, cSqrtNegative, solveQuadratic,
  cArg, cTrigForm, cFromTrig, cPowTrig, cRootsOfUnity,
} from '../../complex.js';

const TABLE = {
  cAdd,            // 复数加法
  cSub,            // 复数减法
  cMul,            // 复数乘法
  cDiv,            // 复数除法（分母实数化）
  cConj,           // 共轭
  cAbs,            // 模
  cNeg,            // 取负
  iPow,            // i 的整数次幂
  cSqrtNegative,   // 负实数开方 → 纯虚数
  solveQuadratic,  // 二次方程求根（含复根）

  /* ── 7.3 三角表示（带星号的选学内容）──
   *
   * 为什么选学也要注册：注册不等于「必考」，只等于「这条概念真能派发」。
   *   义原层的规矩是法则必须有可执行形态，三角形式这几条在教材里有明确法则，
   *   就不能只写一句话放着。
   *
   * 注意 cArg 和 cTrigForm 的返回值不是复数：
   *   cArg 返回 R（π 的分数倍）或 null；cTrigForm 返回 { r, arg, str } 或 null。
   *   STRUCT_FNS 只是一张函数表，没规定返回类型，所以照直注册。 */
  cArg,            // 辐角主值（特殊角给精确值，其余 null）
  cTrigForm,       // 三角形式 r(cosθ+isinθ)
  cFromTrig,       // 三角形式 → 代数形式
  cPowTrig,        // 乘方（棣莫弗）
  cRootsOfUnity,   // n 次单位根（x^n = 1 的全部 n 个根）
};

let done = false;

/** 注册一次。重复 import 不会抛 —— 测试文件各自 import 一遍是常态，
 *  让它们互相踩到「已注册过」的错没有意义。 */
export function registerComplexOps() {
  if (done) return;
  const have = new Set(structFnNames());
  for (const [k, v] of Object.entries(TABLE)) {
    if (have.has(k)) continue;   // 别的领域先注册了同名的，让位
    registerStructFn(k, v);
  }
  done = true;
}

registerComplexOps();

export default TABLE;
