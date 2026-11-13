// 自改提案器 v0.1
//   它只做三件事：自己发现不一致、自己生成候选、自己算影响面。
//   不写数据。写不写由人定。
import { createSemanticLayer } from './loader.js';
const sl = createSemanticLayer(); const S = sl.sememes;
const zh = k => (S[k]&&S[k].zh)||String(k).split('|')[1]||k;
const keys = Object.keys(S).filter(k=>S[k]);
const ROOT = { entity:'entity|实体', concept:'concept|概念' };
const kidsOf = u => keys.filter(k=>(S[k].up||[]).includes(u));
function descendants(u, seen=new Set()) {
  if (seen.has(u)) return 0; seen.add(u);
  let n = 0;
  for (const c of kidsOf(u)) n += 1 + descendants(c, seen);
  return n;
}
function reaches(k, root) {
  if (k === root) return true;
  return (sl.sememeAncestors(k) || []).includes(root);
}
const proposals = [];
for (const k of keys) {
  const v = S[k], L = v.layer;
  if (!L || !ROOT[L] || k === ROOT[L]) continue;
  if (reaches(k, ROOT[L])) continue;
  // 它挂在哪儿？能到哪个根？
  const up = (v.up || []).filter(x => S[x]);
  const hits = Object.entries(ROOT).filter(([, r]) => reaches(k, r)).map(([l]) => l);
  proposals.push({
    k, zh: zh(k), layer: L, up, hits,
    kids: kidsOf(k).length, desc: descendants(k),
    note: v.note || '',
  });
}
console.log(`=== 自改提案：layer 与结构冲突 ${proposals.length} 条 ===\n`);
for (const p of proposals) {
  const conflict = p.hits.length
    ? `标的 ${p.layer} 层，实际挂在 ${p.hits.join('/')} 树上`
    : `标的 ${p.layer} 层，但两边都到不了`;
  console.log(`【${p.zh}】 ${conflict}`);
  console.log(`  up = ${p.up.map(zh).join(', ') || '(空)'}`);
  console.log(`  影响面：子 ${p.kids} / 全部后代 ${p.desc}`);
  if (p.hits.length) {
    console.log(`  方案 A（改标签）：layer ${p.layer} → ${p.hits[0]}　改动 1 个字段，不动结构`);
    console.log(`  方案 B（改结构）：up 改挂 ${ROOT[p.layer]}　动 1 条边，波及 ${p.desc} 个后代的全部上溯`);
  } else {
    console.log(`  方案 A：up 直接挂 ${ROOT[p.layer]}　动 1 条边，波及 ${p.desc} 个后代`);
  }
  if (p.note) console.log(`  note: ${p.note.slice(0, 90)}`);
  console.log();
}
const byLayer = {};
for (const p of proposals) byLayer[p.layer] = (byLayer[p.layer] || 0) + 1;
console.log('按层汇总:', JSON.stringify(byLayer));
console.log('其中「挂在别的树上」:', proposals.filter(p => p.hits.length).length);
console.log('其中「两边都到不了」:', proposals.filter(p => !p.hits.length).length);
