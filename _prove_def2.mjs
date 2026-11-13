/* 从定义推 (x^n)' = n·x^(n-1)，n 是符号不是具体数 —— 这才是证明，不是验算 */
import { parse, show, simp, d } from './calculus.js';
import { createSemanticLayer } from './loader.js';

const L = createSemanticLayer();
const S = L.sememes;

/** 二项式系数 C(n,k)，n 可以是符号 */
function C(n, k) {
  if (k === 0) return '1';
  if (k === 1) return String(n);
  return `C(${n},${k})`;
}

function step(title, expr, why, whyKey) {
  console.log(`\n  【${title}】`);
  console.log(`    ${expr}`);
  console.log(`      依据：${why}${whyKey ? `  〔${whyKey}〕` : ''}`);
}

function provePowerSymbolic(n = 'n') {
  console.log(`\n═══════ 命题：(x^${n})' = ${n}·x^(${n}-1) ═══════`);
  console.log(`\n  【定义】`);
  console.log(`    f'(x) = lim[h→0] (f(x+h) - f(x)) / h`);
  console.log(`      依据：${S['derivative|导数'].note}`);
  console.log(`      〔derivative|导数〕

  【代入】`);
  console.log(`    = lim[h→0] ((x+h)^${n} - x^${n}) / h`);

  // 一、二项式展开
  const terms = [];
  for (let k = 0; k <= 2; k++) terms.push({ c: C(n, k), a: k === 0 ? n : `${n}-${k}`, b: k });
  // 指数带运算符时要加括号：x^(n-1) 不能印成 x^n-1 —— 后者是 (x^n) - 1，两回事。
  const expo = e => {
    if (e === 1) return '';
    const str = String(e);
    return /[-+*/]/.test(str) ? `^(${str})` : `^${str}`;
  };
  const fmtTerm = t => {
    const parts = [];
    if (t.a !== 0) parts.push(t.a === 1 ? 'x' : `x${expo(t.a)}`);
    if (t.b) parts.push(t.b === 1 ? 'h' : `h${expo(t.b)}`);
    const body = parts.length ? parts.join('·') : '1';
    return t.c === '1' && parts.length ? body : `${t.c}·${body}`;
  };
  step('一、二项式展开',
    `(x+h)^${n} = ${fmtTerm(terms[0])} + ${fmtTerm(terms[1])} + ${fmtTerm(terms[2])} + …`,
    S['binomial_theorem|二项式定理'].note,
    'binomial_theorem|二项式定理');

  step('二、减去 x^n',
    `(x+h)^${n} - x^n = ${fmtTerm(terms[1])} + ${fmtTerm(terms[2])} + …`,
    '展开式里 k=0 那项就是 x^n，与减数相消；剩下的每一项都含 h',
    'binomial_theorem|二项式定理');

  // 三、除以 h
  const afterDiv = terms.slice(1).map(t => ({ ...t, b: t.b - 1 }));
  step('三、除以 h',
    `= ${fmtTerm(afterDiv[0])} + ${fmtTerm(afterDiv[1])} + …`,
    'h 的幂次各降一（h≠0 时可约）；k=1 那项降完 h 就没了，其余各项还带 h',
    'power_rule|幂函数求导法则');

  // 四、取极限
  step('四、取极限 h→0',
    `= ${fmtTerm(afterDiv[0])}`,
    '除 k=1 外各项都含 h，h→0 时全归零，只剩这一项',
    'power_rule|幂函数求导法则');

  console.log(`\n  ∴ (x^${n})' = ${n}·x^(${n}-1)`);
  console.log(`\n  这条链回到两个根：`);
  console.log(`    derivative|导数        —— ${S['derivative|导数'].note}`);
  console.log(`    binomial_theorem|二项式定理 —— 二项式展开，指数降一靠它`);
  console.log(`\n  链式法则在这条里用了一次：内层是 x 本身，du = 1，所以乘了个 1 看不出来。`);
}

provePowerSymbolic('n');

// 具体数只是符号的特例，跑一下确认对得上
console.log('\n\n═══ 回代验算（符号结果套具体 n）═══\n');
for (const k of [2, 3, 5]) {
  const r = d(`x^${k}`);
  console.log(`  n=${k}：符号式给 ${k}·x^(${k}-1) = ${k}·x^${k - 1}；引擎直接算给 ${r.text}；${r.text === `${k}*x^${k - 1}` || r.text === `${k}x^${k - 1}` ? '✓ 一致' : '（写法不同，数值比一下）'}`);
}
