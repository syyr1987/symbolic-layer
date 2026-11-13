// 谱系图能不能说人话：给一个分科，输出「它从哪来」+「它催生了什么」。
import fs from 'fs';
const D = JSON.parse(fs.readFileSync('./core/math_lineage.json', 'utf8'));
const N = D.nodes, L = D.links.filter(l => l.rel === 'spawns');
const zh = k => (N[k] && N[k].cn) || k.split('|')[1] || k;
const whyOf = (a, b) => (D.links.find(l => l.from === a && l.to === b) || {}).why || '';

const back = new Map(), fwd = new Map();
for (const k of Object.keys(N)) { back.set(k, []); fwd.set(k, []); }
for (const l of L) { back.get(l.to).push(l.from); fwd.get(l.from).push(l.to); }

function paths(n, seen = new Set(), depth = 0) {
  const ps = (back.get(n) || []).filter(p => !seen.has(p));
  if (!ps.length || depth > 12) return [[n]];
  const out = [];
  for (const p of ps) for (const q of paths(p, new Set([...seen, n]), depth + 1)) out.push([...q, n]);
  return out;
}

// 合并同源分叉：「几何→解析几何→微积分」和「代数→解析几何→微积分」
//   不是两条来路，是一条来路的两个起点。解析几何本来就要求两者都在。
//   不合并的话，拓扑学会列出 6 条，其中一半是同一条说了两遍。
function merge(ps) {
  const groups = new Map();
  for (const p of ps) {
    const tail = p.slice(1).join('>');   // 去掉第一个节点
    if (!groups.has(tail)) groups.set(tail, { heads: [], p });
    groups.get(tail).heads.push(p[0]);
  }
  return [...groups.values()].map(g => ({ heads: [...new Set(g.heads)], p: g.p }));
}

function say(key) {
  const all = paths(key);
  const seen = new Set(); const uniq = [];
  for (const p of all.sort((a, b) => a.length - b.length)) {
    const s = p.join('>'); if (!seen.has(s)) { seen.add(s); uniq.push(p); }
  }
  const merged = merge(uniq).sort((a, b) => a.p.length - b.p.length);

  console.log(`\n【${zh(key)}从哪来】`);
  if (merged.length === 1 && merged[0].p.length === 1) {
    console.log('  它自己就是源头 —— 图上没有比它更早的东西。');
  }
  let n = 0;
  for (const m of merged) {
    if (m.p.length === 1) continue;
    if (++n > 3) break;
    const head = m.heads.map(zh).join(' + ');
    const rest = m.p.slice(1).map(zh).join(' → ');
    console.log(`  · ${head} → ${rest}`);
    // 两个起点合并时，各自那一步的 why 都要说 —— 只报一个等于说另一边没贡献。
    //   单起点时改报最后一步，那才是「它怎么成科的」。
    if (m.heads.length > 1) {
      for (const h of m.heads) {
        const w = whyOf(h, m.p[1] || key);
        if (w) console.log(`    ${zh(h)}：${w}`);
      }
    } else {
      const w = whyOf(m.p[m.p.length - 2], key);
      if (w) console.log('    ', w);
    }
  }
  if (merged.length - 1 > 3) console.log(`  …另有 ${merged.length - 1 - 3} 条更长的来路`);

  const ds = fwd.get(key) || [];
  if (ds.length) console.log(`  它催生了：${ds.map(zh).join('、')}`);
}

for (const k of ['math_analysis|数学分析', 'abstract_algebra|抽象代数', 'topology|拓扑学',
                 'set_theory|集合论', 'logic|逻辑', 'probability_theory|概率论', 'number_theory|数论']) {
  say(k);
}
