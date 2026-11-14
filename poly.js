/**
 * 多元多项式 —— 让「边长」成为符号。
 *
 * 为什么要有这一层：
 *   field.js 能算 a+b√n，但坐标里的 a 是具体的数。正方体边长 1，算出来的
 *   「AC ⊥ BD」是 dot = -1+1 = 0 —— 结论对，但只对边长 1 成立。
 *   题目问的是「正方体 AC ⊥ BD」，对任意边长都成立。用 1 去算，算完还得
 *   在脑子里把 1 换成 a，再说「所以对任意边长成立」—— 这一步是人在补，不是系统在推。
 *
 *   把边长当符号，dot 算出来是 -a²+a²，系数全零。零多项式就是「对任意 a 成立」。
 *   这才是「解出通解公式化简后最后一步才代入数值」—— 通解本身就是答案，
 *   代入是可选的后处理，不是必经之路。
 *
 * 数域边界（诚实说，不夸大）：
 *   系数是有理数（field.js 的 a+b√n，n=1 时不带根号）。
 *   所以这一版支持 Q[a,b,c]，也就是「边长是符号、坐标里没有根号」的图形：
 *     正方体（边长 a）、长方体（a, b, c）、正四棱锥（底边 a、高 h）。
 *
 *   不支持「a√3/2」这种 —— 符号 a 乘 √3，需要系数本身是多项式（Q[a][√3]），
 *   也就是把 field 的 a、b 从有理数换成多项式。那是下一层，不在这里假装能做。
 *   菱形底（∠BAD = 60°，坐标带 a√3/2）就卡在这条边界上。
 *
 * 为什么判零够用，不需要开方：
 *   三个判据都是齐次的，全在多项式环里：
 *     垂直 = dot(u,v) 是零多项式
 *     平行 = cross(u,v) 是零多项式
 *     等长 = dot(u,u) - dot(v,v) 是零多项式
 *   开方只在「求长度」时才需要，而求长度不是判定。所以 L2b 不需要根式，
 *   只需要多项式 —— 这也解释了为什么 L2a 那条「一个坐标系只能有一个 n」
 *   在这里不是限制：根本没有 n。
 */

import * as D from './field.js';
import { F } from './algebra_ops.js';

export const CONCEPTS = ['多项式', '通解', '符号', '系数', '零多项式'];

/** 规模上限 —— 超了就抛错，不静默截断。截断的多项式判零会给出错答案。 */
export const LIMITS = { vars: 4, deg: 8, terms: 2000 };

const F0 = F(0), F1 = F(1);

const keyOf = idx => idx.join(',');

/** 零多项式。terms 为空就是零 —— 不存零系数项。 */
export function zero(vars = []) {
  return { vars: [...vars], terms: new Map() };
}

/** 常数多项式。系数为零就退化成零多项式。 */
export function constant(c, vars = []) {
  const v = D.isZero(c) ? null : c;
  const terms = new Map();
  if (v) terms.set(keyOf(new Array(vars.length).fill(0)), v);
  return { vars: [...vars], terms };
}

/** 单个变量，如 varOf('a', ['a','b']) → a */
export function varOf(name, vars) {
  const vs = vars || [name];
  const i = vs.indexOf(name);
  if (i < 0) throw new Error(`变量 ${name} 不在 ${vs.join('、')} 里`);
  const idx = new Array(vs.length).fill(0);
  idx[i] = 1;
  const terms = new Map();
  terms.set(keyOf(idx), D.rat(F1));
  return { vars: [...vs], terms };
}

/**
 * 变量表对齐 —— 两个多项式的变量集合取并集，指数向量按新顺序重排。
 *   不对齐就没法逐项相加：'a^2' 在 ['a'] 里是 [2]，在 ['a','b'] 里是 [2,0]。
 */
function align(p, q) {
  if (p.vars.length === q.vars.length && p.vars.every((v, i) => v === q.vars[i])) {
    return [p, q, p.vars];
  }
  const vars = [...p.vars];
  for (const v of q.vars) if (!vars.includes(v)) vars.push(v);
  if (vars.length > LIMITS.vars) {
    throw new Error(`变量太多：${vars.join('、')}，上限 ${LIMITS.vars} 个`);
  }
  const remap = poly => {
    const map = poly.vars.map(v => vars.indexOf(v));
    const out = new Map();
    for (const [k, c] of poly.terms) {
      const old = k === '' ? [] : k.split(',').map(Number);
      const idx = new Array(vars.length).fill(0);
      old.forEach((e, i) => { idx[map[i]] = e; });
      out.set(keyOf(idx), c);
    }
    return { vars, terms: out };
  };
  return [remap(p), remap(q), vars];
}

const degOf = idx => idx.reduce((s, x) => s + x, 0);

export function add(p, q) {
  const [a, b, vars] = align(p, q);
  const out = new Map(a.terms);
  for (const [k, c] of b.terms) {
    const cur = out.get(k);
    const nv = cur ? D.add(cur, c) : c;
    if (D.isZero(nv)) out.delete(k); else out.set(k, nv);
  }
  return { vars, terms: out };
}

export const sub = (p, q) => add(p, neg(q));

export function neg(p) {
  const out = new Map();
  for (const [k, c] of p.terms) out.set(k, D.neg(c));
  return { vars: [...p.vars], terms: out };
}

export function mul(p, q) {
  const [a, b, vars] = align(p, q);
  const out = new Map();
  for (const [k1, c1] of a.terms) {
    const e1 = k1 === '' ? [] : k1.split(',').map(Number);
    for (const [k2, c2] of b.terms) {
      const e2 = k2 === '' ? [] : k2.split(',').map(Number);
      const idx = e1.map((x, i) => x + e2[i]);
      if (degOf(idx) > LIMITS.deg) {
        throw new Error(`次数超过上限 ${LIMITS.deg} —— 这不是算错，是这个图形不该有这么高次的多项式`);
      }
      const k = keyOf(idx);
      const c = D.mul(c1, c2);
      const cur = out.get(k);
      const nv = cur ? D.add(cur, c) : c;
      if (D.isZero(nv)) out.delete(k); else out.set(k, nv);
      if (out.size > LIMITS.terms) {
        throw new Error(`项数超过上限 ${LIMITS.terms} —— 多项式爆了，判零结果不可信`);
      }
    }
  }
  return { vars, terms: out };
}

export const scale = (p, c) => (D.isZero(c) ? zero(p.vars) : mul(p, constant(c, p.vars)));

export const pow = (p, n) => {
  if (n < 0 || !Number.isInteger(n)) throw new Error(`幂次要非负整数，给的是 ${n}`);
  let acc = constant(D.rat(F1), p.vars);
  for (let i = 0; i < n; i++) acc = mul(acc, p);
  return acc;
};

/** 判零 —— 精确。零多项式 = 对任意取值都成立。 */
export const isZeroP = p => p.terms.size === 0;

export function eqP(p, q) {
  return isZeroP(sub(p, q));
}

/** 总次数。零多项式的次数记作 -1，不是 0 —— 和「常数 1」区分开。 */
export function degP(p) {
  if (isZeroP(p)) return -1;
  let d = 0;
  for (const k of p.terms.keys()) {
    const idx = k === '' ? [] : k.split(',').map(Number);
    d = Math.max(d, degOf(idx));
  }
  return d;
}

/**
 * 代入数值 —— 通解算完之后的那一步，可选。
 *   不传某个变量就抛错，不猜 0：漏给一个变量当成 0，会算出一个看起来正常、
 *   实际是特例的数。这种错最难查。
 */
export function subst(p, env) {
  let acc = D.rat(F0);
  for (const [k, c] of p.terms) {
    const idx = k === '' ? [] : k.split(',').map(Number);
    let term = c;
    for (let i = 0; i < p.vars.length; i++) {
      const e = idx[i] || 0;
      if (!e) continue;
      const name = p.vars[i];
      const v = env[name];
      if (v === undefined) throw new Error(`没给 ${name} 的值 —— 代入要全给，不拿 0 顶替`);
      let pw = D.rat(F1);
      for (let j = 0; j < e; j++) pw = D.mul(pw, v);
      term = D.mul(term, pw);
    }
    acc = D.add(acc, term);
  }
  return acc;
}

/**
 * 人话。
 *   系数 1 和 -1 在非常数项里省略 —— 写 "a^2" 不写 "1a^2"。
 *   按次数从高到低排，同次按指数向量字典序 —— 只为了读起来稳定，不影响判定。
 */
export function str(p) {
  if (isZeroP(p)) return '0';
  const items = [];
  for (const [k, c] of p.terms) {
    const idx = k === '' ? [] : k.split(',').map(Number);
    items.push({ idx, c, deg: degOf(idx) });
  }
  items.sort((x, y) => {
    if (y.deg !== x.deg) return y.deg - x.deg;
    for (let i = 0; i < Math.max(x.idx.length, y.idx.length); i++) {
      const d = (y.idx[i] || 0) - (x.idx[i] || 0);
      if (d) return d;
    }
    return 0;
  });
  let out = '';
  for (const { idx, c } of items) {
    const cs = D.str(c);
    const isOne = cs === '1', isNegOne = cs === '-1';
    const varPart = idx.map((e, i) => (e === 0 ? '' : e === 1 ? p.vars[i] : `${p.vars[i]}^${e}`)).join('');

    // 常数项必须写系数 —— 早期版本在这里写成了「系数 1 就省略」，
    //   于是常数 1 被渲染成空字符串，poly_field 里 √3 的 B 部分是常数 1，
    //   拼出来就成了 "*√3"。系数 1 只在有变量的时候才省略。
    let body;
    if (!varPart) body = cs;
    else if (isOne) body = varPart;
    else if (isNegOne) body = '-' + varPart;
    else body = `${cs}*${varPart}`;

    if (!out) out = body;
    else if (body.startsWith('-')) out += ' - ' + body.slice(1);
    else out += ' + ' + body;
  }
  return out;
}

export const strOf = (p, name = '') => (name ? `${name} = ${str(p)}` : str(p));
