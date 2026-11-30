/**
 * 反向立式引擎 —— 从事件序列到方程到解
 *
 * 为什么以「事件时刻」为核心中间表示：
 *   甲卷 24 里最难的不是方程，是 T-10 和 41-T 这两个时段。
 *   手写它们等于把建模做完了才交给引擎。改成事件序列之后，
 *   时段 = 相邻事件相减，引擎自己算，不用人写。
 *
 *   事件: 0 出发 → 10 停止加速 → T 停止鸣笛 → 41 听到
 *   时段: 10-0=10、T-10、41-T   ← 全是自动的
 *
 * 为什么要有 paths（多路径）：
 *   串联阶段（救护车先加速后匀速）是一条路径累加位移；
 *   追及相遇（甲车和乙车各自走）是两条路径并行，最后令位置相等。
 *   只支持串联，追及题就跑不了。
 *
 * 分工（R-P45）：
 *   我负责：事件序列、每条路径用什么法则、哪两个量相等、求什么
 *   引擎负责：时段、实例化、累加、令相等、求解、回代
 */
import { solveEquation, setSememes } from './solve.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ENT = JSON.parse(fs.readFileSync(path.join(__dirname, 'core/sememes.json'), 'utf8')).entries;
setSememes(ENT);

const LAW = {};
for (const v of Object.values(ENT)) if (v.for_calc) LAW[v.for_calc] = v;

// ─────────────────────────────────────────────
// 表达式实例化：从 calc 出口取模板（不是 form，R-P45⑤）
// ─────────────────────────────────────────────
export function instCalc(lawName, out, bind = {}) {
  const L = LAW[lawName];
  if (!L) return { ok: false, reason: `库里没有法则 ${lawName}` };
  if (!L.calc || typeof L.calc !== 'object') {
    return { ok: false, reason: `「${L.zh}」没有 calc 出口` };
  }
  const tpl = L.calc[out];
  if (!tpl) return { ok: false, reason: `「${L.zh}」没有「${out}」出口` };

  let s = tpl;
  // 按 key 长度倒序替换：先换 v0 再换 v，否则 v 会把 v0 拆成 (值)0
  const keys = Object.keys(bind).sort((a, b) => b.length - a.length);
  for (const k of keys) {
    const v = bind[k];
    const val = typeof v === 'number' ? String(v) : `(${v})`;
    s = s.replace(new RegExp('\\b' + k + '\\b', 'g'), val);
  }
  return { ok: true, expr: s, law: L.zh };
}

// 纯数值表达式直接算掉，别把一长串数字扔给求解器
export function evalNum(expr) {
  if (typeof expr === 'number') return expr;
  if (!/^[\d\s+\-*/().^]+$/.test(expr)) return null;
  try {
    const v = Function('"use strict";return (' + expr.replace(/\^/g, '**') + ')')();
    return Number.isFinite(v) ? v : null;
  } catch { return null; }
}

function timeVal(ev) {
  return ev.at !== undefined && ev.at !== null ? ev.at : ev.sym;
}

function spanExpr(a, b) {
  const A = timeVal(a), B = timeVal(b);
  if (typeof A === 'number' && typeof B === 'number') return B - A;
  const as = String(A), bs = String(B);
  if (A === 0) return bs;                      // 0 → T 就是 T
  if (B === 0) return `-(${as})`;
  const wrap = (x) => /^[\w.]+$/.test(x) ? x : `(${x})`;
  return `${wrap(bs)} - ${wrap(as)}`;          // T - 10、41 - T
}

// ─────────────────────────────────────────────
// 主引擎
// ─────────────────────────────────────────────
export function buildModel(model) {
  const { events, paths = [], signals = [], equal = [], ask, unknown } = model;
  const log = [];
  const say = (s) => log.push(s);
  const fail = (reason) => ({ ok: false, reason, log });

  // ① 事件与时段
  const spans = new Map();
  const spanKey = (i, j) => i + '→' + j;
  const getSpan = (i, j) => {
    const k = spanKey(i, j);
    if (!spans.has(k)) spans.set(k, spanExpr(events[i], events[j]));
    return spans.get(k);
  };
  say('① 事件：' + events.map((e, i) => `[${i}]${e.label || ''}@${timeVal(e)}`).join(' → '));
  for (let i = 0; i + 1 < events.length; i++) say(`   时段 ${spanKey(i, i + 1)} = ${getSpan(i, i + 1)}`);

  // ② 每条路径的位置
  const pathInfo = [];
  for (let pi = 0; pi < paths.length; pi++) {
    const p = paths[pi];
    let num = p.start ?? 0;
    let expr = null;
    const segs = [];
    for (const m of p.motions || []) {
      const [i, j] = m.span;
      const t = getSpan(i, j);
      const r = instCalc(m.law, m.out || 'x', { ...m.bind, t });
      if (!r.ok) return fail(r.reason);
      const n = evalNum(r.expr);
      const val = n === null ? r.expr : n;
      // 方向：自由落体向下、上抛向上，同一个位移量带不同符号。
      //   不带 sign 的话两段位移会无脑相加，相遇时刻就算错。
      const sg = m.sign === undefined ? 1 : m.sign;
      const signed = typeof val === 'number' ? sg * val
        : (sg === 1 ? String(val) : `-(${val})`);
      segs.push({ span: spanKey(i, j), law: m.law, lawZh: r.law, t, val: signed, sign: sg });
      if (typeof signed === 'number') num += signed;
      else expr = expr === null ? String(signed) : `(${expr}) + (${signed})`;
      say(`② [${p.name || '路径' + pi}] ${spanKey(i, j)} [${r.law}] t=${t} → ${signed}${sg === -1 ? '（向下）' : ''}`);
    }
    const pos = expr === null ? num : `(${num}) + (${expr})`;
    pathInfo.push({ name: p.name || '路径' + pi, segs, pos, num });
    say(`   位置 = ${pos}`);
  }

  // ③ 信号路程
  const sigInfo = [];
  for (const sg of signals) {
    const [i, j] = sg.span;
    const t = getSpan(i, j);
    const expr = `${sg.speed} * (${t})`;
    const n = evalNum(expr);
    sigInfo.push({ span: spanKey(i, j), t, val: n === null ? expr : n });
    say(`③ 信号 ${spanKey(i, j)} v=${sg.speed} t=${t} → 路程 ${n === null ? expr : n}`);
  }

  // ④ 令相等
  const resolve = (ref) => {
    if (ref === 'position') return pathInfo[0]?.pos;
    if (typeof ref === 'object' && ref !== null) {
      if (ref.path !== undefined) return pathInfo[ref.path].pos;
      if (ref.signal !== undefined) return sigInfo[ref.signal].val;
    }
    return ref;
  };
  const equations = [];
  for (const eq of equal) {
    const text = `${resolve(eq.lhs)} = ${resolve(eq.rhs)}`;
    equations.push(text);
    say(`④ 令相等：${text}`);
  }
  if (!equations.length) return fail('没有等式，无从立式');

  // ⑤ 求解
  const roots = [];
  for (const text of equations) {
    const r = solveEquation(text, unknown);
    const arr = r.solutions?.filter(s => !s.general).map(s => s.value)
      ?? (r.value !== undefined ? [r.value] : []);
    say(`⑤ 解 ${unknown}：` + (arr.length ? JSON.stringify(arr) : (r.reason || '失败')));
    if (!arr.length) return fail(`解不出 ${unknown}：${r.reason || ''}`);
    const pos = arr.filter(v => typeof v === 'number' && v > 0);
    roots.push(pos.length ? pos[0] : arr[0]);
  }
  const root = roots[0];

  // ⑥ 回代
  const back = { [unknown]: root };
  if (ask !== undefined) {
    const expr = resolve(ask);
    const sub = String(expr).replace(new RegExp('\\b' + unknown + '\\b', 'g'), String(root));
    back.value = evalNum(sub);
    say(`⑥ 回代 ${unknown}=${root} → ${sub} = ${back.value}`);
  }

  return { ok: true, root, unknown, equations, back, log };
}
