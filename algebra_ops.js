// 方程不是套公式解出来的，是「等式两边同做一件事」推出来的。
//
// 算数那一层解决了「怎么算」：走进位规则，不查表。
// 这一层解决「不知道的数怎么算」：把等式当成一台天平 ——
//   两边同加、同减、同乘、同除（非零），天平不倒。
//   于是能把未知数一点点孤立出来。
//
//   2x + 3 = 7
//     两边同减 3    →  2x = 4
//     两边同除 2    →  x = 2
//
// 每一步都是「两边同做一件事」。「移项变号」是这条规则用熟之后的简写，
//   不是原理 —— 记住简写就只会做见过的题，记住天平什么题都能推。
//
// 分层边界：
//   算数层（arithmetic_ops）管「数怎么表示、怎么算」，用数位串 + 基数。
//   代数层管「不知道的数怎么求」，内部用有理数（分子/分母整数对）。
//   这一层不重做整数四则 —— 整数四则在下一层，这里只是把它的结果拿来用。

/* ---------------- 有理数：永远是约分后的整数对 ---------------- */

function gcd(a, b) {
  a = Math.abs(a); b = Math.abs(b);
  while (b) { const t = a % b; a = b; b = t; }
  return a || 1;
}

/** 造一个有理数，自动约分、自动把负号放分子 */
/**
 * 能力声明。
 *
 * 义原能不能建，门槛不是「词能不能拼」，是「有没有模块能算」。
 *   一个义原建出来却没人能用，那它只是装饰。
 * 所以每个计算模块自己声明它能处理什么，造词器按这张表查。
 */
export const CAPABILITY = {
  name: 'linear_equation|一元一次方程',
  kind: 'single',      // single = 一个方程、一个未知数
  unknowns: 1,
  degree: 1,
  solver: 'solve',
};

/**
 * 这个模块用到的概念。
 *
 * 为什么要声明：代码里天天用的词，库里可能根本没有。
 *   库里缺了它，义原体系就解释不了这个模块在干什么。
 * 声明出来，造词器就能反查 —— 用到的概念，库里该有。
 */
export const CONCEPTS = ['移项', '合并同类项', '未知数', '系数', '等式', '一元一次方程', '整式方程'];

export function F(n, d = 1) {
  if (d === 0) throw new Error('分母不能是 0');
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(n, d);
  return { n: n / g, d: d / g };
}

export const F0 = F(0), F1 = F(1);

const addF = (a, b) => F(a.n * b.d + b.n * a.d, a.d * b.d);
const subF = (a, b) => F(a.n * b.d - b.n * a.d, a.d * b.d);
const mulF = (a, b) => F(a.n * b.n, a.d * b.d);
const divF = (a, b) => (b.n === 0 ? (() => { throw new Error('不能除以 0'); })() : F(a.n * b.d, a.d * b.n));
const negF = a => F(-a.n, a.d);
const isZero = a => a.n === 0;

/** 有理数 → 人话。整数就直接写，分数写成分数 */
export function fStr(a) {
  if (a.d === 1) return String(a.n);
  return `${a.n}/${a.d}`;
}

/* ---------------- 一条式子的写法 ---------------- */

/** 一边：a·x + b */
const side = (a, b) => ({ a, b });

/** 一边写成人话：2x+3、x-5、-x、4 */
function sideStr(s, v = 'x') {
  const parts = [];
  if (!isZero(s.a)) {
    if (s.a.d === 1 && s.a.n === 1) parts.push(v);
    else if (s.a.d === 1 && s.a.n === -1) parts.push(`-${v}`);
    else parts.push(`${fStr(s.a)}${v}`);
  }
  if (!isZero(s.b)) {
    const t = fStr(s.b);
    if (parts.length && s.b.n > 0) parts.push(`+${t}`);
    else parts.push(t);
  }
  return parts.join('') || '0';
}

/* ---------------- 解析：把 "2x+3=7" 拆成两边 ---------------- */

/** 一边的字符串 → { a, b } */
function parseSide(raw) {
  const s = raw.replace(/\s+/g, '');
  let a = F0, b = F0;
  if (!s) return side(a, b);
  const parts = s.match(/[+-]?[^+-]+/g) || [];
  for (const p of parts) {
    const sign = p[0] === '-' ? -1 : 1;
    const body = p.replace(/^[+-]/, '');
    const val = (t) => {
      if (t.includes('/')) {
        const [n, d] = t.split('/');
        return F(Number(n), Number(d));
      }
      // 小数当分数处理：0.5 就是 5/10，0.25 就是 25/100。
      //   不用 parseFloat —— 0.1 在二进制里除不尽，一进浮点就丢了精确性。
      //   分子分母都是整数，约分后就是精确值。
      if (t.includes('.')) {
        const [ip, fp = ''] = t.split('.');
        const d = Math.pow(10, fp.length);
        const n = Number((ip || '0') + fp) * (ip && ip[0] === '-' ? -1 : 1);
        return F(n, d);
      }
      return F(Number(t));
    };
    if (/x/i.test(body)) {
      const coef = body.replace(/x/gi, '');
      // 「x/2」是「1/2 · x」—— 系数只写了分母，分子是省略的 1。
      //   不补这个 1，x/2 会被解析成 0·x，整条方程就判成无解了。
      const c = coef === '' ? F1 : val(coef.startsWith('/') ? '1' + coef : coef);
      a = addF(a, mulF(F(sign), c));
    } else {
      b = addF(b, mulF(F(sign), val(body)));
    }
  }
  return side(a, b);
}

/** "2x+3=7" → { L:{a,b}, R:{a,b}, v:'x' } */
export function parseEquation(eq, v = 'x') {
  const m = String(eq).replace(/\s+/g, '').match(/^(.+?)=(.+)$/);
  if (!m) throw new Error(`「${eq}」不是一个等式`);
  return { L: parseSide(m[1]), R: parseSide(m[2]), v };
}

/* ---------------- 解：只用「两边同做一件事」 ---------------- */

/**
 * 解一元一次方程。
 * 不套 x = (d-b)/(a-c) 这个公式 —— 那个公式本身是下面两步的结果。
 * 返回每一步做了什么、为什么能做、做完式子长什么样。
 */
export function solve(eq, v = 'x') {
  const { L, R } = parseEquation(eq, v);
  const steps = [];

  // 两边 x 的系数先合到一起：两边同减右边那一份
  let a = L.a, b = L.b, c = R.a, d = R.b;
  if (!isZero(c)) {
    const before = `${sideStr({ a, b }, v)} = ${sideStr({ a: c, b: d }, v)}`;
    a = subF(a, c);
    d = subF(d, F0);
    c = F0;
    steps.push({
      why: '两边同减同一个含未知数的项',
      rule: '两边同减，等式仍成立',
      expr: `${before}  →  ${sideStr({ a, b }, v)} = ${sideStr({ a: F0, b: d }, v)}`,
    });
  }

  // 常数项挪到另一边：两边同减 b
  if (!isZero(b)) {
    const before = `${sideStr({ a, b }, v)} = ${fStr(d)}`;
    d = subF(d, b);
    b = F0;
    steps.push({
      why: '两边同减常数项',
      rule: '两边同减，等式仍成立',
      expr: `${before}  →  ${sideStr({ a, b }, v)} = ${fStr(d)}`,
    });
  }

  // 系数化 1：两边同除 a
  if (isZero(a)) {
    return { ok: false, reason: isZero(d) ? '两边恒等 —— 任何数都是解，不是方程' : '两边矛盾 —— 无解', steps };
  }
  const x = divF(d, a);
  if (a.n !== 1 || a.d !== 1) {
    steps.push({
      why: `两边同除 ${fStr(a)}`,
      rule: '两边同除一个非零数，等式仍成立',
      expr: `${coefStr(a)}${v} = ${fStr(d)}  →  ${v} = ${fStr(x)}`,
    });
  } else {
    steps.push({
      why: '系数已经是 1，不用再除',
      rule: '无需操作',
      expr: `${v} = ${fStr(d)}`,
    });
  }

  return { ok: true, x, steps, check: verify(eq, x, v) };
}

/** 把解代回去，两边算出来一样才算解对了 —— 这是唯一的验证方式 */
export function verify(eq, x, v = 'x') {
  const { L, R } = parseEquation(eq, v);
  const lv = addF(mulF(L.a, x), L.b);
  const rv = addF(mulF(R.a, x), R.b);
  return { lv, rv, ok: lv.n === rv.n && lv.d === rv.d };
}

/** 系数写成人话：1x 写 x，-1x 写 -x */
function coefStr(a) {
  if (a.d === 1 && a.n === 1) return '';
  if (a.d === 1 && a.n === -1) return '-';
  return fStr(a);
}

/* ---------------- 说给人听 ---------------- */

export function explain(eq, v = 'x') {
  const r = solve(eq, v);
  if (!r.ok) return `${eq}：${r.reason}。`;
  const out = [`${eq}`, ''];
  for (const s of r.steps) {
    out.push(`  ${s.why}（${s.rule}）`);
    out.push(`    ${s.expr}`);
  }
  out.push('');
  out.push(`  ${v} = ${fStr(r.x)}`);
  out.push(`  代回去：左边 = ${fStr(r.check.lv)}，右边 = ${fStr(r.check.rv)}${r.check.ok ? '，相等' : '，不等 —— 解错了'}`);
  return out.join('\n');
}
