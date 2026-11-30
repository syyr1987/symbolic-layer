/**
 * 三角方程通解 —— 验的是义原层能不能出解族，以及它跟 solve.js 对不对得上。
 *
 * ── 先说清楚这个文件为什么是这么写的 ──
 * 11-25 我先新建了一套 trig_eq.js + struct 通道来做「三角方程通解」，
 *   做完才发现 11-12 就把这件事做完了，而且做得深：
 *     solve.js 1131 行，靠 AST 变形解方程，k 进 AST 不拼尾巴，
 *     sin(5x)-sin(x)=0 这种要先和差化积的也解得动，还有解族归一、区间求根、解集求交。
 *   我那套只会 sin x = a 的最基本形态，是它的极浅子集。纯重复，已撤。
 *
 *   真正缺的不是「通解」，是 atan 的精确值 —— evalExprExact 里 atan 跟 ln/exp
 *   一起归进了「保留形式」，一次表都没查过，atan(1) 出来是 atan(1) 不是 π/4。
 *   那不是「算不出」，是「没去查」。
 *
 * ── 所以这里测三件事 ──
 *   一、义原层 def.kind='solve' 能出三角方程的解族（复用 calcSolve，不新增机制）
 *   二、义原通道跟 solve.js 在同一个区间里给出同一批点（两条路不许打架）
 *   三、atan 的精确值补上了
 */
import fs from 'node:fs';
import { R, rStr, rToNum, rDiv } from './school_trig.js';
import { calcLaw, evalExprExact } from './sememe_calc.js';
import { vStr } from './exact_value.js';
import './lib/all_ops.mjs';
import { setSememes, rootsIn } from './solve.js';

const raw = JSON.parse(fs.readFileSync('./core/sememes.json', 'utf8'));
const E = raw.entries;
setSememes(E);

let pass = 0, fail = 0;
const ok = (label, got, want) => {
  if (String(got) === String(want)) { pass++; console.log(`  ✓ ${label} = ${got}`); }
  else { fail++; console.log(`  ✗ ${label}  期望 ${want}，实际 ${got}`); }
};

const n = (x) => R([{ coef: x, k: 1 }]);
const TWO_PI = 2 * Math.PI;

/** 印一个值：R 印根式，Inert 印符号（asin(1/3) 这种）。 */
const pr = (v) => (v && v.terms ? rStr(v) : vStr(v));

/** 义原通道：取 k = kk 那一行，印成「支1 | 支2」。 */
function lawAt(key, a, kk = 0) {
  const law = E[key];
  if (!law) throw new Error(`${key} 义原不存在`);
  const out = calcLaw(law, { a }, { exact: true });
  const row = out.find((o) => o.k === kk);
  if (!row) throw new Error(`${key} 没有 k=${kk} 这一行`);
  return row.v.map(pr).join(' | ');
}

/** 义原通道在 [lo, hi] 内的全部点（去重排序）。Inert 支跳过 —— 那支没有数值。 */
function lawRoots(key, a, lo, hi) {
  const law = E[key];
  const out = calcLaw(law, { a }, { exact: true });
  const seen = new Set(), pts = [];
  for (const o of out) {
    for (const v of o.v) {
      if (!v || !v.terms) continue;
      const x = rToNum(v);
      if (!Number.isFinite(x) || x < lo - 1e-9 || x > hi + 1e-9) continue;
      const k = x.toFixed(9);
      if (seen.has(k)) continue;
      seen.add(k); pts.push(x);
    }
  }
  return pts.sort((p, q) => p - q);
}

/* ══════════ 一、义原层出解族 ══════════
 *
 * 三条义原都是 def.kind='solve'，solution 写成 `?x == asin(?a) + ?k*2*pi` 这种，
 *   自由变量 ?k 交给 calcSolve 枚举。走的是 11-17 就有的通道，没有新机制。 */
console.log('\n一、义原 solve 通道出解族（k=0 那一行）');
ok('sin x = 1/2', lawAt('trig_eq_sin|正弦方程的通解', rDiv(n(1), n(2))), 'pi/6 | 5pi/6');
ok('sin x = -1/2（负值走 −α，第二支是 π−(−π/6)=7π/6）',
  lawAt('trig_eq_sin|正弦方程的通解', rDiv(n(-1), n(2))), '-pi/6 | 7pi/6');
ok('sin x = 0（两族在 0 和 π 重合）', lawAt('trig_eq_sin|正弦方程的通解', n(0)), '0 | pi');
ok('sin x = 1（两族重合）', lawAt('trig_eq_sin|正弦方程的通解', n(1)), 'pi/2 | pi/2');
ok('cos x = 1/2', lawAt('trig_eq_cos|余弦方程的通解', rDiv(n(1), n(2))), 'pi/3 | -pi/3');
ok('cos x = 0', lawAt('trig_eq_cos|余弦方程的通解', n(0)), 'pi/2 | -pi/2');
ok('cos x = -1', lawAt('trig_eq_cos|余弦方程的通解', n(-1)), 'pi | -pi');
ok('tan x = 1（一族，步长 π）', lawAt('trig_eq_tan|正切方程的通解', n(1)), 'pi/4');
ok('tan x = 0', lawAt('trig_eq_tan|正切方程的通解', n(0)), '0');

/* 非特殊值：α 写不成 π 的分数，但 asin(1/3) 本身就是精确形式，解族照给。 */
ok('sin x = 1/3（α 保留成 asin(1/3)）',
  lawAt('trig_eq_sin|正弦方程的通解', rDiv(n(1), n(3))), 'asin(1/3) | pi-asin(1/3)');
ok('cos x = 1/3', lawAt('trig_eq_cos|余弦方程的通解', rDiv(n(1), n(3))), 'acos(1/3) | -acos(1/3)');
ok('tan x = 2（atan(2) 没有初等精确值，保留符号）',
  lawAt('trig_eq_tan|正切方程的通解', n(2)), 'atan(2)');

/* ══════════ 二、跟 solve.js 对得上 ══════════
 *
 * 两条路：义原 def.kind='solve' 走 calcSolve（枚举 k），solve.js 走 AST 变形（k 进 AST）。
 *   同一个方程在同一个区间里必须给出同一批点 —— 对不上说明有一条是错的。
 *   这条检查就是防「两套并行、各说各话」的。 */
console.log('\n二、义原通道 vs solve.js（[0, 2π] 内的点必须一致）');
const CROSS = [
  ['trig_eq_sin|正弦方程的通解', rDiv(n(1), n(2)), 'sin(x)=1/2'],
  ['trig_eq_sin|正弦方程的通解', n(0), 'sin(x)=0'],
  ['trig_eq_cos|余弦方程的通解', n(0), 'cos(x)=0'],
  ['trig_eq_cos|余弦方程的通解', rDiv(n(1), n(2)), 'cos(x)=1/2'],
  ['trig_eq_tan|正切方程的通解', n(1), 'tan(x)=1'],
  ['trig_eq_tan|正切方程的通解', n(0), 'tan(x)=0'],
];
for (const [key, a, text] of CROSS) {
  const mine = lawRoots(key, a, 0, TWO_PI);
  const theirs = rootsIn(text, 0, TWO_PI).roots;
  const same = mine.length === theirs.length && mine.every((x, i) => Math.abs(x - theirs[i]) < 1e-9);
  ok(`${text} 在 [0, 2π]`, same ? mine.length : `义原 ${mine.length} 个 / solve.js ${theirs.length} 个`, mine.length);
}

/* ══════════ 三、atan 的精确值 ══════════
 *
 * 这是这轮真正补的缺口。原来 atan 跟 ln/exp 一起归进「保留形式」，一次表都没查过。 */
console.log('\n三、atan 精确值（原来一律保留成符号）');
const ex = (s) => { const v = evalExprExact(s, {}); return v && v.terms ? rStr(v) : vStr(v); };
ok('atan(1) = π/4', ex('atan(1)'), 'pi/4');
ok('atan(0) = 0', ex('atan(0)'), '0');
ok('atan(sqrt(3)) = π/3', ex('atan(sqrt(3))'), 'pi/3');
ok('atan(sqrt(3)/3) = π/6', ex('atan(sqrt(3)/3)'), 'pi/6');
ok('atan(-1) = −π/4（atan 是奇函数）', ex('atan(-1)'), '-pi/4');
ok('atan(2) 保留符号（没有初等精确值，但它本身就是精确形式）', ex('atan(2)'), 'atan(2)');
/* 反三角三兄弟现在都有表了，顺手对一遍。 */
ok('asin(1/2) = π/6', ex('asin(1/2)'), 'pi/6');
ok('acos(1/2) = π/3', ex('acos(1/2)'), 'pi/3');

/* ══════════ 四、义原层结构 ══════════ */
console.log('\n四、义原结构');
ok('三角方程概念义原存在', !!E['trigonometric_equation|三角方程'], 'true');
for (const k of ['trig_eq_sin|正弦方程的通解', 'trig_eq_cos|余弦方程的通解', 'trig_eq_tan|正切方程的通解']) {
  ok(`${k.split('|')[1]} 走 solve 通道`, E[k]?.def?.kind, 'solve');
  ok(`${k.split('|')[1]} 带自由变量 ?k`, (E[k]?.def?.free || []).join(','), '?k');
}
/* 区间筛选不另立义原 —— solve.js 的 rootsIn 已经在做，义原层重复立一条就是两个实体。 */
ok('没有重复立「区间内求解」义原', E['trig_eq_in_range|三角方程在区间内的解'] === undefined, 'true');
ok('义原条数跟 count 字段一致', Object.keys(E).length, raw.count);

console.log(`\n═══ 通过 ${pass} / 失败 ${fail} ═══`);
process.exit(fail ? 1 : 0);
