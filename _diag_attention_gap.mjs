import fs from 'fs';
const j = JSON.parse(fs.readFileSync('./core/sememes.json','utf8'));
const E = j.entries;
const GIVEN = new Set(j.given_predicates||[]);
const parse = s => { const m=String(s).match(/^([A-Za-z_][A-Za-z0-9_]*)\s*\((.*)\)\s*$/); if(!m) return {name:String(s).trim(),arity:null}; return {name:m[1],arity:m[2].split(',').filter(x=>x.trim()).length}; };
const prod = new Map();
for (const [k,e] of Object.entries(E)) if (e.concludes) { const p=parse(e.concludes); if(!prod.has(p.name)) prod.set(p.name,[]); prod.get(p.name).push({k,arity:p.arity}); }

// 27 条搜不出的，各自卡在哪个谓词上
import { attention } from './sememe_attention.mjs';
const nf = [];
for (const [k,e] of Object.entries(E)) if (e.concludes) { const r=attention(e.concludes); if(!r.found) nf.push({k,c:e.concludes,e}); }

const why = new Map();
for (const {k,c,e} of nf) {
  const p = parse(c);
  const ps = prod.get(p.name)||[];
  let reason;
  if (ps.length === 0) reason = GIVEN.has(p.name) ? 'given 但 search 没查 given（bug）' : `无人产出 ${p.name}`;
  else if (!ps.some(x=>x.arity===p.arity)) reason = `arity 不符 ${p.name}（要 ${p.arity}，有 ${ps.map(x=>x.arity).join('/')}）`;
  else reason = '有产出者但上游也断了';
  why.set(reason, (why.get(reason)||0)+1);
}
console.log('=== 27 条搜不出的原因 ===');
for (const [r,c] of [...why.entries()].sort((a,b)=>b[1]-a[1])) console.log(`  ${c}  ${r}`);

console.log('\n=== 悬空谓词排行（谁最缺产出者）===');
const cnt = new Map();
for (const {c} of nf) { const p=parse(c); cnt.set(p.name,(cnt.get(p.name)||0)+1); }
for (const [n,c] of [...cnt.entries()].sort((a,b)=>b[1]-a[1])) console.log(`  ${c}  ${n}${GIVEN.has(n)?'  （已在 given）':''}`);

console.log('\n=== 全库 premises 里出现最多的谓词 ===');
const dem = new Map();
for (const [,e] of Object.entries(E)) for (const pr of (e.premises||[])) { const p=parse(pr); dem.set(p.name,(dem.get(p.name)||0)+1); }
for (const [n,c] of [...dem.entries()].sort((a,b)=>b[1]-a[1]).slice(0,15)) console.log(`  ${String(c).padStart(3)}  ${n}${prod.has(n)?'  ✓有产出者':(GIVEN.has(n)?'  （given）':'  ✗悬空')}`);
