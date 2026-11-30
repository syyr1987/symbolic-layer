/**
 * 三角函数解集 —— 2026-11-17
 *
 * 上一轮的元认知循环（_meta_loop_1117.mjs）只能读 kind=operator 的「变换」。
 * 三角这一族不是变换，是「解集」：对称中心在 ωx+φ = kπ/2 处，结果是一族不是一个数。
 * 当初这三条的 calc_note 一字不差写着「calc 返回一个数，表达不了集合」——
 * 形态装不下，不是内容没有。所以加了 def.kind = 'solve'。
 *
 * 本脚本只做一件事：读 solve，不认名字。
 *   匹配靠 given 里的函数名（tan/sin）和题面的函数名，不靠「第 4 题该走哪条」。
 *   换一道 sin 的题，它自己会去找 sinusoid_center。
 */
import { readFileSync } from 'fs';
import { piStr } from './exact_num.js';

const LIB = JSON.parse(readFileSync(new URL('./core/sememes.json', import.meta.url), 'utf8'));
const E = LIB.entries;

/* 从库里读出所有解集型义原 —— 判据是 def.kind === 'solve'，不按名字挑 */
const SOLVES = Object.entries(E)
  .filter(([, v]) => v && v.def && v.def.kind === 'solve')
  .map(([key, v]) => ({
    key, zh: v.zh,
    given: v.def.given, unknown: v.def.unknown,
    solution: v.def.solution, free: v.def.free || [], note: v.def.note || '',
    about: v.def.about || null,
    /* given 里出现哪个三角函数名，就认哪个 —— 这是唯一的匹配依据 */
    fn: (String(v.def.given).match(/\b(tan|sin|cos)\s*\(/) || [])[1] || null,
  }));

/* ---------- 极简求值：只允许数字、四则、括号、pi、abs ---------- */
function ev(expr, bind) {
  let s = String(expr);
  for (const [k, v] of Object.entries(bind)) s = s.split(k).join(`(${v})`);
  s = s.replace(/\bpi\b/g, `(${Math.PI})`).replace(/\babs\s*\(/g, 'Math.abs(');
  if (/\?/.test(s)) return null;
  if (!/^[\d\s+\-*/().A-Za-z]+$/.test(s)) return null;
  try { const v = Function(`"use strict";return (${s})`)(); return Number.isFinite(v) ? v : null; }
  catch { return null; }
}

/* ---------- 从题面解析 A / ω / φ：'2*tan(x - pi/3)' ---------- */
function parseFn(text) {
  const m = String(text).match(/(\d+(?:\.\d+)?)?\s*\*?\s*(tan|sin|cos)\s*\(\s*([^)]*)\)/);
  if (!m) return null;
  const A = m[1] == null ? 1 : Number(m[1]);
  const fn = m[2];
  const inner = m[3].replace(/\s/g, '');
  /* 内层当成 ?w*x + ?p：x 的系数是 ω，剩下的是 φ */
  const im = inner.match(/^(-?\d*\.?\d*)\*?x(.*)$/);
  if (!im) return null;
  const w = im[1] === '' || im[1] === '+' ? 1 : im[1] === '-' ? -1 : Number(im[1]);
  let rest = im[2] || '';
  if (!rest) return { A, fn, w, p: 0 };
  const sign = rest[0] === '-' ? -1 : 1;
  rest = rest.replace(/^[+-]/, '');
  const p = sign * (ev(rest, {}) ?? NaN);
  if (!Number.isFinite(p)) return null;
  return { A, fn, w, p };
}

/* ---------- 循环本体：状态是「我知道什么、还差什么」 ---------- */
function solveTask(task) {
  const f = parseFn(task.expr);
  if (!f) return { ok: false, reason: `题面解析不了：${task.expr}` };

  const trace = [];
  trace.push({ step: '读题', detail: `y = ${f.A}·${f.fn}(${f.w}x ${f.p < 0 ? '−' : '+'} ${f.p === 0 ? '0' : piStr(Math.abs(f.p) / Math.PI)} )，要求：${task.want}` });

  /* 第一轮：按函数名匹配 given，找能给出「我要的那个量」的义原 */
  const cands = SOLVES.filter(s => s.fn === f.fn);
  if (!cands.length) return { ok: false, reason: `库里没有 ${f.fn} 型的解集义原` };
  trace.push({ step: '找料', detail: `${f.fn} 型可用解集 ${cands.length} 条：${cands.map(c => c.zh).join('、')}` });

  /* 第二轮：按 unknown 和 task.want 对上 —— want='center' 要横坐标，'period' 要周期 */
  /* 按 def.about 匹配「我要的是哪个量」—— 不看 key 名，也不看 unknown。
     about 是义原自己声明的，加一条新的（比如单调区间）自动就能被选中。 */
  const hit = cands.filter(s => s.about === task.want);
  if (!hit.length) return { ok: false, reason: `${f.fn} 型里没有能给出「${task.want}」的` };
  trace.push({ step: '选料', detail: hit.map(s => s.zh).join('、') });

  const out = [];
  for (const s of hit) {
    const rhs = String(s.solution).split('==')[1].trim();
    if (!s.free.length) {
      /* 无自由变量：单值 */
      const v = ev(rhs, { '?w': f.w, '?p': f.p });
      if (v == null) continue;
      out.push({ s, kind: 'single', v, text: piStr(v / Math.PI) });
      continue;
    }
    /* 有自由变量：枚举 ?k，按 task.constraint 筛 */
    const vals = [];
    for (let k = -6; k <= 6; k++) {
      const v = ev(rhs, { '?w': f.w, '?p': f.p, '?k': k });
      if (v == null) continue;
      vals.push({ k, v });
    }
    const pos = vals.filter(x => x.v > 1e-12);
    if (!pos.length) continue;
    pos.sort((a, b) => a.v - b.v);
    out.push({ s, kind: 'set', all: vals, best: pos[0], text: piStr(pos[0].v / Math.PI) });
  }
  if (!out.length) return { ok: false, reason: '解集算不出来' };

  trace.push({ step: '解集', detail: out.map(o => `${o.s.zh}：${o.kind === 'set' ? `${o.s.unknown} 取遍 {${o.all.filter(x=>Math.abs(x.k)<=1).map(x=>piStr(x.v/Math.PI)).join(', ')}, …}` : o.text}`).join('；') });
  return { ok: true, trace, out, f };
}

/* ---------- 题 ---------- */
const TASKS = [
  {
    name: '2025 全国一卷 4',
    expr: '2*tan(x - pi/3)',
    want: 'center',
    constraint: 'a>0',
    goal: 'min',
    expect: Math.PI / 3,
    answer: 'π/3',
  },
  /* 变体：同一套义原，换 sin、换 φ */
  { name: '变体：sin 的对称中心', expr: '3*sin(2x + pi/6)', want: 'center', constraint: 'x>0', goal: 'min', answer: '—' },
  { name: '变体：sin 的周期', expr: '3*sin(2x + pi/6)', want: 'period', constraint: '', goal: '—', answer: 'π' },
  { name: '变体：tan 的周期', expr: '2*tan(x - pi/3)', want: 'period', constraint: '', goal: '—', answer: 'π' },
  { name: '变体：sin 周期 ω=3', expr: 'sin(3x)', want: 'period', constraint: '', goal: '—', answer: '(2/3)π' },
  /* 泛化检查 ①：要「对称轴」而不是「对称中心」—— 该自己换一条义原 */
  { name: '泛化①：求对称轴', expr: '3*sin(2x + pi/6)', want: 'axis', constraint: 'x>0', goal: 'min', answer: '(1/6)π' },
  /* 泛化检查 ②：cos 型库里没有 —— 该明确报错，不该硬凑 */
  { name: '泛化②：cos 型（库里没有）', expr: '2*cos(x)', want: 'center', constraint: '', goal: 'min', answer: '应报错' },
];

console.log('库里解集型义原：' + SOLVES.length + ' 条');
for (const s of SOLVES) console.log(`  ${s.zh.padEnd(14)} fn=${s.fn} unknown=${s.unknown} free=${s.free.join(',') || '无'}`);
console.log('');

let pass = 0;
for (const t of TASKS) {
  const r = solveTask(t);
  console.log('【' + t.name + '】' + t.expr + '  求' + t.want);
  if (!r.ok) { console.log('  ✗ ' + r.reason); continue; }
  for (const s of r.trace) console.log(`  ${s.step}：${s.detail}`);
  for (const o of r.out) {
    if (o.kind === 'set') {
      console.log(`  → 解集取最小正：k=${o.best.k}，x = ${o.text}`);
      console.log(`     附近：${o.all.filter(x => Math.abs(x.k) <= 2).map(x => `k=${x.k}→${piStr(x.v / Math.PI)}`).join('  ')}`);
    } else {
      console.log(`  → ${o.s.zh} = ${o.text}`);
    }
  }
  if (t.expect != null) {
    const got = r.out.find(o => o.kind === 'set')?.best.v ?? r.out[0]?.v;
    const ok = Math.abs(got - t.expect) < 1e-9;
    if (ok) pass++;
    console.log(`  ${ok ? '✓' : '✗'} 期望 ${t.answer}，得到 ${r.out.map(o => o.text).join(' / ')}`);
  }
  console.log('');
}
console.log('真题 1 题：' + pass + '/1');
