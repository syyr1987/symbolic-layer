/**
 * _t_symbol.mjs —— 「公式用义原写」的判据
 *
 * 用户原话：「义原里的公式应该用义原写」。
 *
 * 之前 form 里写 `u + v = v + u`，`+` 只是个字符，没有义原主人。
 * 这一节验的是：公式里出现的每个运算符，都能在符号表里查到义原。
 */
import { loadRules, 符号表, 未登记的符号, solve, 装载符号 } from './rewrite.js';

const P = './core/sememes.json';
const T = 符号表(P);
const R = loadRules(P);

let 通 = 0, 败 = 0;
const 过 = (m) => { 通++; console.log('  ✓ ' + m); };
const 挂 = (m) => { 败++; console.log('  ✗ ' + m); };

console.log('\n═══ 一、底层运算义原都在 ═══');
for (const [id, zh] of [
  ['addition', '加法'], ['subtraction', '减法'],
  ['multiplication', '乘法'], ['division', '除法'],
  ['exponentiation', '乘方'], ['square_root', '开方'],
]) {
  const hit = [...T.values()].flat().find(x => x.id === id);
  if (hit && hit.zh === zh) 过(`${id}|${zh} 有符号 ${hit.form}`);
  else 挂(`${id}|${zh} 缺失`);
}

console.log('\n═══ 二、符号能反查到义原 ═══');
for (const [sym, wantId] of [
  ['+', 'addition'], ['-', 'subtraction'], ['*', 'multiplication'],
  ['/', 'division'], ['^', 'exponentiation'], ['sqrt', 'square_root'],
]) {
  const list = T.get(sym) || [];
  if (list.some(x => x.id === wantId)) 过(`${sym} → ${wantId}（共 ${list.length} 条义原共用此符号）`);
  else 挂(`${sym} 查不到 ${wantId}`);
}

console.log('\n═══ 三、判据：所有规则 form 里的运算符都有义原主人 ═══');
const 全规则 = [...R.重写, ...R.规范];
let 漏 = [];
let 无form = 0;
for (const r of 全规则) {
  if (!r.form) { 无form++; continue; }
  const miss = 未登记的符号(r.form, T);
  if (miss.length) 漏.push(`${r.id}: ${miss.join(',')}  ← ${r.form}`);
}
if (无form > 0) 挂(`${无form} 条规则没有 form 原文，判据不成立`);
else if (漏.length === 0) 过(`${全规则.length} 条规则的 form，运算符全部能查到义原`);
else { 挂(`${漏.length} 条规则有孤儿符号`); 漏.slice(0, 8).forEach(x => console.log('      ' + x)); }

// 反证：符号表清空后，同一批 form 必须报出孤儿符号。
//   不做这一步，上面那条「全部能查到」可能只是因为函数永远返回空数组。
{
  const 空表 = new Map();
  const 孤儿 = 全规则.filter(r => r.form && 未登记的符号(r.form, 空表).length > 0).length;
  if (孤儿 === 全规则.length) 过(`反证成立：符号表清空后 ${孤儿}/${全规则.length} 条规则报孤儿符号`);
  else 挂(`反证失败：清空符号表只有 ${孤儿}/${全规则.length} 条报错，判据是假的`);
}

console.log('\n═══ 三之二、AST 里存的是义原 id，不是字符 ═══');
{
  const { parseEqStr } = await import('./rewrite.js');
  const 收集 = (e, out = []) => {
    if (!e || typeof e !== 'object') return out;
    if (e.t === 'op') { out.push(e.o); 收集(e.a, out); 收集(e.b, out); }
    else if (e.t === 'fn') { out.push(e.n); 收集(e.a, out); }
    return out;
  };
  const 义原ids = new Set([...T.values()].flat().map(x => x.id));
  const 样本 = ['2*x + 3 = 7', 'x/2 = 3', 'sqrt(x) = 3', 'ln(x) = 1', '2*(x+1) = 6', 'x^2 - 3*x + 2 = 0'];
  let 坏 = [];
  for (const s0 of 样本) {
    const eq = parseEqStr(s0);
    for (const op of 收集(eq.l)) {
      if (!义原ids.has(op)) 坏.push(`${s0} 里的 ${op}`);
    }
  }
  if (坏.length === 0) 过(`${样本.length} 个样本，AST 节点全是义原 id`);
  else { 挂(`${坏.length} 个节点还是字符`); 坏.slice(0, 6).forEach(x => console.log('      ' + x)); }

  // 兜底表是硬编码的，得防它跟义原表漂开 —— 每一项都必须在义原表里真实存在。
  const { 兜底表 } = await import('./rewrite.js');
  const 漂 = Object.entries(兜底表).filter(([sym, id]) => {
    const list = T.get(sym) || [];
    return !list.some(x => x.id === id);
  });
  if (漂.length === 0) 过(`兜底表 ${Object.keys(兜底表).length} 项，全部对得上义原表`);
  else { 挂(`兜底表有 ${漂.length} 项漂了`); 漂.forEach(([s2, i2]) => console.log(`      ${s2} → ${i2} 义原表里没有`)); }
}

console.log('\n═══ 四、operation 的六个子运算 ═══');
const ops = JSON.parse(await import('fs').then(m => m.promises.readFile(P, 'utf8'))).entries['operation|运算'];
const down = ops.down || [];
if (down.length === 6) 过('operation 挂着 6 个子运算');
else 挂(`operation 只有 ${down.length} 个子运算`);
for (const d of down) {
  const has = [...T.values()].flat().some(x => x.zh === d.split('|')[1]);
  if (!has) 挂(`${d} 没有符号`);
}

console.log('\n═══ 五、运算律指向具体运算 ═══');
const S = JSON.parse(await import('fs').then(m => m.promises.readFile(P, 'utf8'))).entries;
for (const [k, want] of [
  ['alg_add_comm|加法交换律', 'addition'],
  ['alg_mul_comm|乘法交换律', 'multiplication'],
  ['alg_rat_sub|有理数减法法则', 'subtraction'],
  ['alg_rat_div|有理数除法法则', 'division'],
  ['alg_factor|提取公因式', 'multiplication'],
]) {
  const a = (S[k]?.about || '').split('|')[0];
  if (a === want) 过(`${k.split('|')[1]} about ${want}`);
  else 挂(`${k.split('|')[1]} about=${a || '(空)'}，应为 ${want}`);
}

console.log('\n═══ 六、解方程不受影响 ═══');
for (const [eq, want] of [
  ['2*x + 3 = 7', [2]],
  ['x/2 = 3', [6]],
  ['2*x + 3*x = 10', [2]],
  ['2*x + 3 = x + 3', [0]],
  ['x^2 - 3*x + 2 = 0', [2, 1]],
  ['sqrt(x) = 3', [9]],
]) {
  const r = solve(eq, R, { maxStep: 20 });
  const ok = r.ok && want.every(w => r.值集.some(g => Math.abs(g - w) < 1e-6));
  if (ok) 过(`${eq} → [${r.值集.map(v => Math.round(v * 1e6) / 1e6).join(', ')}]`);
  else 挂(`${eq} → ${r.ok ? r.值集 : '解不动'}，应为 [${want}]`);
}

console.log(`\n═══ 通过 ${通} / 失败 ${败} ═══`);
process.exit(败 ? 1 : 0);
