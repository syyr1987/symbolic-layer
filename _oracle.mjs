import fs from 'fs';
import { solidFacts, makeInvalid } from './solid_prove.js';

const C = { A:[0,0,0], B:[1,0,0], C:[1,1,0], D:[0,1,0], A1:[0,0,1], B1:[1,0,1], C1:[1,1,1], D1:[0,1,1] };
const PT = /A1|B1|C1|D1|A|B|C|D/g;
const sub=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]];
const cross=(u,v)=>[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
const dot=(u,v)=>u[0]*v[0]+u[1]*v[1]+u[2]*v[2];

// 面名 → 顶点集合（从 in 事实反推）
const facts = solidFacts('cube');
const ptsIn = new Map();
for (const f of facts) {
  const m = /^in\(([^,]+), ([^)]+)\)$/.exec(f);
  if (!m) continue;
  if (!ptsIn.has(m[2])) ptsIn.set(m[2], new Set());
  for (const x of m[1].match(PT)||[]) ptsIn.get(m[2]).add(x);
}
const normal = face => {
  const ps = [...ptsIn.get(face)];
  if (ps.length < 3) return null;
  const [a,b,c] = ps.slice(0,3).map(x=>C[x]);
  const n = cross(sub(b,a), sub(c,a));
  const L = Math.hypot(...n);
  return L < 1e-9 ? null : n.map(x=>x/L);
};
const dirOf = line => { const [a,b] = line.match(PT); return sub(C[b], C[a]); };

// 线面垂直 = 线方向与法向平行，不是垂直。
//   法向已归一化，所以 |d·n| 应该等于 |d|。写成「点积≈0」是把线线垂直的判据套上来了。
const isPerpLP = (l,p) => {
  const n = normal(p); if (!n) return null;
  const d = dirOf(l); if (!d) return null;
  return Math.abs(Math.abs(dot(d,n)) - Math.hypot(...d)) < 1e-9;
};

const lines=[...new Set([...ptsIn.values()].flatMap(s=>[...s]))];
const L=new Set(), P=new Set();
for (const f of facts) { const m=/^in\(([^,]+), ([^)]+)\)$/.exec(f); if(m){L.add(m[1]);P.add(m[2]);} }

const D = JSON.parse(fs.readFileSync('/tmp/refute_all.json','utf8'));
const unknown = D.unknown;
// 顺带核对：证出来的 36 个，坐标必须也判垂直
let pbad = 0;
for (const g of D.proven) {
  const m = /^perp_lp\(([^,]+), ([^)]+)\)$/.exec(g);
  const r = m && isPerpLP(m[1], m[2]);
  if (r === false) { pbad++; console.log('  证出但坐标说不垂直:', g); }
}
console.log(`证出的 ${D.proven.length} 个，坐标判不垂直的 ${pbad} 个`);
// 证伪的 409 个，坐标必须都判不垂直
let rbad = 0;
for (const x of D.refuted) {
  const m = /^perp_lp\(([^,]+), ([^)]+)\)$/.exec(x.g);
  const r = m && isPerpLP(m[1], m[2]);
  if (r === true) { rbad++; console.log('  证伪但坐标说垂直:', x.g, '←', x.why); }
}
console.log(`证伪的 ${D.refuted.length} 个，坐标判垂直（误证伪）的 ${rbad} 个`);
console.log('');
let t=0,f=0,nul=0;
const wrong=[];
for (const g of unknown) {
  const m = /^perp_lp\(([^,]+), ([^)]+)\)$/.exec(g);
  if (!m) continue;
  const r = isPerpLP(m[1], m[2]);
  if (r === null) { nul++; continue; }
  if (r) { t++; wrong.push(g); } else f++;
}
console.log(`不知道的 ${unknown.length} 个里：`);
console.log(`  坐标判定真的垂直 ${t}  ← 说明「不知道」里藏着真结论，是知识不够`);
console.log(`  坐标判定不垂直 ${f}    ← 反证漏掉的真·假命题`);
console.log(`  判不了 ${nul}`);
if (wrong.length) console.log(`\n真垂直但没证出：\n${wrong.join('\n')}`);
