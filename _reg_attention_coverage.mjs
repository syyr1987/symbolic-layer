/**
 * 注意力机制到底能覆盖多少 —— 拿全库当靶子，不是拿我挑的那几道。
 *
 * 上面那个自测只测了四条法则，而那四条全是我自己刚建的。这种测法说明不了
 * 任何事：我照着靶子造的箭，当然射得中靶子。
 *
 * 这里换成「拿库里所有带 concludes 的法则当目标」，一条条搜。
 * 搜得出、搜不出、搜出来能不能跑，三个数摆出来，才知道这东西是通用的
 * 还是只为那几道题定制的。
 */
import fs from 'fs';
import { attention } from './sememe_attention.mjs';

const j = JSON.parse(fs.readFileSync('./core/sememes.json', 'utf8'));
const E = j.entries;
const total = Object.keys(E).length;
const forCalc = Object.entries(E).filter(([, e]) => e.for_calc);
const withConc = Object.entries(E).filter(([, e]) => e.concludes);

console.log('=== 库的规模 ===');
console.log(`  义原总数            ${total}`);
console.log(`  带 for_calc         ${forCalc.length}  ← 「声明了可被算法调用」`);
console.log(`  带 concludes         ${withConc.length}  ← 只有这些能被搜到（搜索靠结论反查）`);
console.log(`  for_calc 里有 concludes 的  ${forCalc.filter(([, e]) => e.concludes).length} / ${forCalc.length}`);
console.log(`  既没 for_calc 也没 concludes 的  ${total - new Set([...forCalc, ...withConc].map(([k]) => k)).size}`);

let found = 0, runnable = 0;
const lenDist = new Map();
const notFound = [];
for (const [k, e] of withConc) {
  const r = attention(e.concludes);
  if (!r.found) { notFound.push({ k, c: e.concludes, hasCalc: !!e.calc }); continue; }
  found++;
  lenDist.set(r.chain.length, (lenDist.get(r.chain.length) || 0) + 1);
  if (r.runnable) runnable++;
}

console.log('\n=== 拿全库当靶子：能搜出链的比例 ===');
const n = withConc.length;
console.log(`  搜得出链    ${found}/${n}  ${(found / n * 100).toFixed(1)}%`);
console.log(`  搜出来能跑  ${runnable}/${n}  ${(runnable / n * 100).toFixed(1)}%   ← 每层都有 calc 才算能跑`);
console.log(`  链长分布    ${[...lenDist.entries()].sort((a, b) => a[0] - b[0]).map(([l, c]) => `${l}层×${c}`).join('  ')}`);

console.log('\n=== 搜不出的，前 12 条（看是不是同一个原因）===');
for (const x of notFound.slice(0, 12)) {
  console.log(`  ${x.k}　结论=${x.c}${x.hasCalc ? '（自己有 calc）' : ''}`);
}

// 把搜不出的原因归类：是上游没 concludes（链条根本不存在），
//   还是上游有 conclusions 但自己没 calc（链条在但跑不动）。
console.log('\n=== 能跑的那几条是谁 ===');
for (const [k, e] of withConc) {
  const r = attention(e.concludes);
  if (r.found && r.runnable) console.log(`  ${k}　链长 ${r.chain.length}：${r.chain.map(s => s.zh).join(' → ')}`);
}

console.log('\n=== 一句话 ===');
console.log(`  机制不认题，只认谓词 —— 但它能搜到的东西，受限于「有没有人写 concludes」。`);
console.log(`  ${total} 条义原里只有 ${withConc.length} 条写了结论，剩下 ${total - withConc.length} 条对它是不存在的。`);
