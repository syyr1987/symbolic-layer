import fs from 'fs';
import { loadClosure, judge } from './closure.js';

const cube = loadClosure('cube');
const cub  = loadClosure('cuboid');
console.log(`cube ${cube.facts.length} 条（缺口 ${cube.gaps.size}）　cuboid ${cub.facts.length} 条（缺口 ${cub.gaps.size}）\n`);

// 1. 286 条沉淀判真
let ok = 0, bad = [];
for (const g of JSON.parse(fs.readFileSync('/tmp/derived_cube.json','utf8'))) {
  const r = judge(g, cube);
  if (r.verdict === '真') ok++; else bad.push(`${g} → ${r.verdict}`);
}
console.log(`沉淀：${ok}/${286} 判真${bad.length ? '　异常：' + bad.slice(0,3).join('、') : ''}`);

// 2. 19 个「不知道」
// 19 个旧「不知道」从 refute_all.json 里捞
let unk = [];
try {
  const R = JSON.parse(fs.readFileSync('./core/refute_all.json','utf8'));
  const arr = Array.isArray(R) ? R : (R.cases || R.items || []);
  unk = arr.filter(x => (x.verdict||x.result||'') === 'unknown' || x.unknown).map(x => x.goal || x.query).filter(Boolean);
} catch (e) { console.log('（refute_all.json 读不到，跳过）'); }
if (unk.length) {
  const dist = {};
  for (const g of unk) { const v = judge(g, cube).verdict; dist[v] = (dist[v]||0)+1; }
  console.log(`${unk.length} 个旧「不知道」：${JSON.stringify(dist)}`);
}

// 3. cuboid 缺口必须判「不知道」，不能判「假」
console.log('\ncuboid 缺口判定：');
for (const g of ['para_ll(AB1, DC1)', 'para_pp(ACB1, DA1C1)', 'perp_ll(BC1, CB1)']) {
  const r = judge(g, cub);
  console.log(`  ${g} → ${r.verdict}　${r.note.slice(0,40)}`);
}

// 4. cuboid 里真不成立的，必须判「假」
console.log('\ncuboid 里真不成立（矩形对角线不垂直）：');
for (const g of ['perp_ll(AC, BD)', 'perp_ll(AC, B1D1)']) {
  const r = judge(g, cub);
  console.log(`  ${g} → ${r.verdict}`);
}

// 5. cube 里这些都是真
console.log('\ncube 里同一个命题：');
for (const g of ['perp_ll(AC, BD)', 'para_ll(AB1, DC1)']) {
  console.log(`  ${g} → ${judge(g, cube).verdict}`);
}
