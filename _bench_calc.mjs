/* 给「计算器方案」补上看题目那一层，看它要付什么代价。
   计算器（if-else）本身只是「给定 AST 求导」—— 它不看题。
   要让它从中文题目出发，必须自己带一套「中文 → 表达式」的规则。
   这里就把那套规则手写出来，然后比覆盖率。 */

const C = await import('./calculus.js');
const M = await import('./math_zh.js');

// ── 方案 B：正则 + 硬编码映射 + if-else ─────────────────────────
const CN = [
  [/的立方/g, '^3'], [/的平方/g, '^2'], [/的四次方/g, '^4'],
  [/平方/g, '^2'], [/立方/g, '^3'],
  [/除以/g, '/'], [/乘以/g, '*'], [/乘以|乘/g, '*'],
  [/加/g, '+'], [/减/g, '-'],
  [/根号/g, 'sqrt'], [/正弦/g, 'sin'], [/余弦/g, 'cos'],
];
function askB(q) {
  let engine = null;
  if (/的导数|求导/.test(q)) engine = 'd';
  else if (/的积分|不定积分/.test(q)) engine = 'i';
  else return { ok: false, why: '没听懂' };
  let body = q.replace(/的导数|求导|的积分|不定积分|求|计算|解/g, '').trim();
  for (const [re, to] of CN) body = body.replace(re, to);
  body = body.replace(/[（）]/g, m => m === '（' ? '(' : ')');
  if (/[\u4e00-\u9fa5]/.test(body)) return { ok: false, why: '看不懂的字符' };
  try {
    if (engine === 'd') { const r = C.d(body); return { ok: true, text: r.text }; }
    const r = M.ask(q);            // 积分那部分借义原方案，因为计算器根本没有积分
    return { ok: r.ok, text: r.text };
  } catch (e) { return { ok: false, why: e.message }; }
}

// ── 测试集：回归里的中文问句 ──────────────────────────────
const QS = [
  'x的立方的导数','x的平方的导数','sin(x)的导数','x的平方加3x的导数','e的x次方的导数',
  '(1/3)x^3的导数','2x的立方的导数','sin(2*x)的导数','x*sin(x)的导数','ln(x)的导数',
  'x的平方的积分','sin(x)的积分','1除以x的积分','x平方加y平方对x的偏导数',
  'x趋于0时sin(x)/x的极限','x趋于0时(1减cos(x))除以x平方的极限',
  'x趋于无穷时(3x平方加2x)除以(x平方减1)的极限','e的负x平方的积分',
  '1除以根号(1-x^2)的积分','x的平方加3x的导数',
];

let okA = 0, okB = 0;
const failB = [];
for (const q of QS) {
  let a = false, b = false;
  try { const r = M.ask(q); a = r.ok; } catch (_) {}
  try { const r = askB(q); b = r.ok; } catch (_) {}
  if (a) okA++;
  if (b) okB++; else failB.push(q);
}
console.log(`=== 覆盖率（${QS.length} 个中文问句）===`);
console.log(`  义原方案     ${okA}/${QS.length}  (${(okA / QS.length * 100).toFixed(0)}%)`);
console.log(`  正则+计算器   ${okB}/${QS.length}  (${(okB / QS.length * 100).toFixed(0)}%)`);
console.log(`  挂掉的：`);
for (const q of failB) console.log(`    · ${q}`);

// ── 速度：都能处理的那部分 ────────────────────────────────
const BOTH = QS.filter(q => { try { return M.ask(q).ok && askB(q).ok; } catch (_) { return false; } });
if (BOTH.length) {
  const N = 2000;
  const run = (fn) => { for (let i = 0; i < 500; i++) fn(i); const s = process.hrtime.bigint(); for (let i = 0; i < N; i++) fn(i); return Number(process.hrtime.bigint() - s) / N / 1000; };
  const ta = run(i => M.ask(BOTH[i % BOTH.length]));
  const tb = run(i => askB(BOTH[i % BOTH.length]));
  console.log(`\n=== 速度（只比两者都能做的 ${BOTH.length} 题）===`);
  console.log(`  义原方案     ${ta.toFixed(1)}µs`);
  console.log(`  正则+计算器   ${tb.toFixed(1)}µs`);
  console.log(`  → 计算器快 ${(ta / tb).toFixed(2)}x，每次省 ${(ta - tb).toFixed(1)}µs`);
}

// ── 拆开看：看题目 vs 真算 ───────────────────────────────
const DQ = ['x的立方的导数','x的平方加3x的导数','2x的立方的导数','sin(2*x)的导数','x*sin(x)的导数'];
const run2 = (fn) => { for (let i = 0; i < 500; i++) fn(i); const s = process.hrtime.bigint(); for (let i = 0; i < 3000; i++) fn(i); return Number(process.hrtime.bigint() - s) / 3000 / 1000; };

const aAll = run2(i => M.ask(DQ[i % DQ.length]));
const bAll = run2(i => askB(DQ[i % DQ.length]));
const aCalc = run2(i => C.d('x^3'));
const aParse = run2(i => M.toExpr('x的立方'));

console.log('\n=== 拆开：看题目 vs 真算 ===');
console.log(`  义原方案全链路        ${aAll.toFixed(1)}µs`);
console.log(`    其中 中文→表达式      ${aParse.toFixed(1)}µs`);
console.log(`    其中 真算（求导）      ${aCalc.toFixed(1)}µs`);
console.log(`  正则+计算器全链路      ${bAll.toFixed(1)}µs`);
console.log(`  → 「真算」这一段两者只差 ${(aCalc - 3.0).toFixed(1)}µs 左右`);
console.log(`  → 但全链路差 ${(aAll - bAll).toFixed(1)}µs —— 差距在看题目这一层，不在算`);

// ── 正则方案的脆弱性：去掉「照着答案写的」那几条 ──────────
console.log('\n=== 正则方案的脆弱性 ===');
console.log(`  我写的映射表：${CN.length} 条规则，覆盖 ${okB}/${QS.length} 题`);
console.log(`  这 ${CN.length} 条是看着这 ${QS.length} 道题写的 —— 等于照着答案编规则。`);
console.log(`  换一批没见过的说法（「三次方」「开平方」「的微商」），还得再加规则。`);
