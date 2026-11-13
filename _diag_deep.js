/**
 * 深挖两个异常：合数怎么会是「属性」，地名为什么 13 步，11 步那 201 个是什么。
 */
import { createSemanticLayer } from './loader.js';
const sl = createSemanticLayer();
const S = sl.sememes;
const zh = k => (S[k] && S[k].zh) || String(k).split('|')[1] || k;
const keys = Object.keys(S).filter(k => S[k]);

const memo = new Map(), computing = new Set();
function depth(k) {
  if (memo.has(k)) return memo.get(k);
  if (computing.has(k)) return 0;
  computing.add(k);
  let d = 0;
  for (const u of (S[k].up || [])) if (S[u]) d = Math.max(d, depth(u));
  computing.delete(k);
  memo.set(k, d + 1); return d + 1;
}

function showChain(k, max = 20) {
  const out = []; let cur = k, g = 0; const seen = new Set();
  while (cur && S[cur] && g++ < max) {
    if (seen.has(cur)) { out.push('[环]'); break; }
    seen.add(cur);
    const ups = (S[cur].up || []).filter(x => S[x]);
    out.push(zh(cur) + (ups.length > 1 ? `{${ups.length}}` : ''));
    if (!ups.length) break;
    cur = ups[0];
  }
  return out.join(' › ');
}

console.log('=== 合数 的链 ===');
console.log(showChain('composite|合数'));
console.log('合数 up:', (S['composite|合数'] || {}).up);
console.log();
console.log('=== 质数 的链 ===');
console.log(showChain('prime|质数'));
console.log();
console.log('=== 北京 的链 ===');
const bj = keys.find(k => zh(k) === '北京');
console.log(bj, '→', showChain(bj));
console.log();
console.log('=== 深度=11 的 201 个，前 30 ===');
const d11 = keys.filter(k => depth(k) === 11);
console.log(d11.length, '个');
for (const k of d11.slice(0, 30)) console.log('  ' + zh(k));
console.log();
console.log('=== up=0 的孤儿，前 40 ===');
const orphan = keys.filter(k => !(S[k].up || []).filter(x => S[x]).length);
console.log(orphan.length, '个');
for (const k of orphan.slice(0, 40)) console.log('  ' + zh(k) + '  ' + k);
