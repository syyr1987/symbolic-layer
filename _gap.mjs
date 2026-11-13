import fs from 'fs';
import { solidFacts } from './solid_prove.js';

/* 「不知道」的分类器
 *
 * 19 个目标既证不出也证不伪。这不是一个数，是一张地图 —— 它标出投影的边界在哪。
 * 本脚本用坐标 oracle 判真值，然后看每个「假但证不出伪」的卡在哪一步。
 *
 * oracle 只做诊断，不进推理链。
 */

const C = {A:[0,0,0],B:[1,0,0],C:[1,1,0],D:[0,1,0],A1:[0,0,1],B1:[1,0,1],C1:[1,1,1],D1:[0,1,1]};
const sub=(a,b)=>a.map((x,i)=>x-b[i]);
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
const norm=v=>{const l=Math.hypot(...v);return l? v.map(x=>x/l):null;};

const facts = solidFacts('cube');
const ptsOf = new Map();
for (const f of facts) {
  const m=/^in\(([^,]+), ([^)]+)\)$/.exec(f);
  if(!m) continue;
  if(!ptsOf.has(m[2])) ptsOf.set(m[2], []);
  for (const x of m[1].match(/A1|B1|C1|D1|A|B|C|D/g)||[]) 
    if(!ptsOf.get(m[2]).includes(x)) ptsOf.get(m[2]).push(x);
}
const normal = p => {
  const v = ptsOf.get(p); if(!v||v.length<3) return null;
  return norm(cross(sub(C[v[1]],C[v[0]]), sub(C[v[2]],C[v[0]])));
};
const dirOf = l => {
  const m=/^(A1|B1|C1|D1|A|B|C|D)(A1|B1|C1|D1|A|B|C|D)$/.exec(l);
  if(!m) return null;
  return norm(sub(C[m[2]], C[m[1]]));
};
// 线面垂直 = 线方向平行于法向。法向已归一化，所以 |d·n| 应等于 |d|=1。
const isPerpLP = (l,p) => {
  const n=normal(p), d=dirOf(l);
  if(!n||!d) return null;
  return Math.abs(Math.abs(dot(d,n)) - 1) < 1e-9;
};
const angleLP = (l,p) => {
  const n=normal(p), d=dirOf(l);
  if(!n||!d) return null;
  return Math.acos(Math.min(1,Math.abs(dot(d,n)))) * 180/Math.PI;
};
const planeNormal = p => normal(p);

const r = JSON.parse(fs.readFileSync('/tmp/refute_all.json','utf8'));
const unk = r.unknown;

// 去重：AC1 和 CA1 是同一条线，BDA1 和 A1DB 是同一个面
const seen = new Set(); const uniq=[];
for (const g of unk) {
  const m=/^perp_lp\(([^,]+), ([^)]+)\)$/.exec(g);
  const l = [m[1].slice(0,2), m[1].slice(2)].sort().join('-');
  const p = [...new Set(m[2].match(/A1|B1|C1|D1|A|B|C|D/g))].sort().join('');
  const k = l+'|'+p;
  if(seen.has(k)) continue; seen.add(k);
  uniq.push(g);
}
console.log(`19 个不知道，去对称后 ${uniq.length} 个\n`);

const t=[]; const f=[];
for (const g of uniq) {
  const m=/^perp_lp\(([^,]+), ([^)]+)\)$/.exec(g);
  const l=m[1], p=m[2];
  const truth = isPerpLP(l,p);
  const ang = angleLP(l,p);
  const isDiag = /^(A|B|C|D)(C1|D1|A1|B1)$/.test(l) || /^(A1|B1|C1|D1)(C|D|A|B)$/.test(l);
  const isBodyDiag = ['AC1','CA1','BD1','DB1','A1C','C1A','B1D','D1B'].includes(l);
  const tag = isBodyDiag ? '体对角线' : (isDiag ? '侧面对角线' : '棱/其他');
  (truth ? t : f).push({g, l, p, ang: ang.toFixed(1), tag});
}

console.log(`真垂直 ${t.length} 个（沉淀后能证出）：`);
for(const x of t) console.log(`  ${x.g}   夹角偏差 ${(90-parseFloat(x.ang)).toFixed(1)}°  [${x.tag}]`);

console.log(`\n真不垂直 ${f.length} 个（证伪失败）：`);
for(const x of f) console.log(`  ${x.g}   线与面法向夹角 ${x.ang}°（90° 才垂直）  [${x.tag}]`);

// 平面之间的法向关系 —— 看「假但证不出伪」卡在哪
console.log('\n斜截面的法向关系（这是证伪失败的根）：');
const planes = [...new Set(f.map(x=>x.p))];
for (let i=0;i<planes.length;i++) for (let j=i+1;j<planes.length;j++) {
  const n1=planeNormal(planes[i]), n2=planeNormal(planes[j]);
  if(!n1||!n2) continue;
  const par = Math.abs(Math.abs(dot(n1,n2))-1) < 1e-9;
  const ang = (Math.acos(Math.min(1,Math.abs(dot(n1,n2))))*180/Math.PI).toFixed(1);
  const shared = (ptsOf.get(planes[i])||[]).filter(x=>(ptsOf.get(planes[j])||[]).includes(x));
  if(!par && !shared.length) 
    console.log(`  ${planes[i]} vs ${planes[j]}：法向夹角 ${ang}°，无公共顶点 → 既不能证平行，也不能证相交`);
}
