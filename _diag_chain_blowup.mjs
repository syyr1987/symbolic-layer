/**
 * 为什么链长会炸到 145 层。
 *
 * 松绑「前提搜不到就当题面给」之后，每条路径都能走通，于是 DFS 找到的
 * 第一条链极长 —— 而且那条链本身没有意义：它把 sq 往下展开六层，
 * 每层三个前提，堆出一百多条。
 *
 * 两个原因叠在一起：
 *   1. DFS 贪心「第一条成功」，不比较长短。短链就在旁边，但没被选中。
 *   2. chain 是「用到的法则列表」，不是「有序步骤」—— 同一个法则被两条
 *      分支用到时会重复出现。重复不代表错了，但堆一百层就是噪音。
 */
import fs from 'fs';
const j = JSON.parse(fs.readFileSync('./core/sememes.json','utf8'));
const E = j.entries;
const parse = s => { const m=String(s).match(/^([A-Za-z_][A-Za-z0-9_]*)\s*\((.*)\)\s*$/); if(!m) return {name:String(s).trim(),arity:null}; return {name:m[1],arity:m[2].split(',').filter(x=>x.trim()).length}; };
const prod = new Map();
for (const [k,e] of Object.entries(E)) if (e.concludes) { const p=parse(e.concludes); if(!prod.has(p.name)) prod.set(p.name,[]); prod.get(p.name).push({key:k,arity:p.arity,hasCalc:!!e.calc}); }

console.log('=== sq 的 11 个产出者，按搜索里的实际顺序 ===');
const ps = prod.get('sq') || [];
ps.forEach((p,i) => {
  const e = E[p.key];
  console.log(`  ${i+1}. ${p.key}`);
  console.log(`     结论：${e.concludes}`);
  console.log(`     前提：${(e.premises||[]).join('  ') || '（空）'}`);
});

console.log('\n=== 第一个被选中的是谁 ===');
const first = ps[0];
console.log(`  ${first.key}`);
console.log(`  它的前提是 ${(E[first.key].premises||[]).join('、')}`);
console.log('  → 前提又是 sq 本身，递归展开六层，每层三个前提，堆成 145 条。');
console.log('  → 但它其实只需要一层：sq ← 它自己（假定 sq 已知）。');
