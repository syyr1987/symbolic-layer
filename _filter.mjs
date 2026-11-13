import fs from 'fs';
import { prove, lawsFrom } from './prove.js';
import { solidFacts, makeInvalid } from './solid_prove.js';
import { refute } from './refute.js';
const SEM = JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries;
const laws = lawsFrom(SEM,['solid_']).filter(l=>l.key!=='rule_line_in_face|线在面内');
const facts = solidFacts('cube');
const invalid = makeInvalid(facts);
const L=new Set();
for (const f of facts) { const m=/^in\(([^,]+), ([^)]+)\)$/.exec(f); if(m) L.add(m[1]); }
const lines=[...L].sort();
const BODY=['AC1','BD1','CA1','DB1'];
const cache=new Map();

let nRef=0, nProv=0, nUnk=0;
let tRef=0, tProv=0;
const proven=[];
for (const b of BODY) for (const x of lines) {
  if (x===b) continue;
  for (const pred of ['perp_ll','para_ll']) {
    const g=`${pred}(${b}, ${x})`;
    if (facts.includes(g)) continue;
    let t=Date.now();
    const rf=refute(g, facts, laws, {rounds:2});
    tRef+=Date.now()-t;
    if (rf.refuted) { nRef++; continue; }
    t=Date.now();
    const pr=prove(g, facts, laws, {maxDepth:4, maxNodes:2500, cache, invalid});
    tProv+=Date.now()-t;
    if (pr.ok) { nProv++; proven.push(g); } else nUnk++;
  }
}
console.log(`证伪筛掉 ${nRef} 个，${tRef}ms（均 ${(tRef/Math.max(nRef,1)).toFixed(0)}ms）`);
console.log(`剩下的证出 ${nProv} 个，${tProv}ms`);
console.log(`仍不知道 ${nUnk} 个`);
console.log(`合计 ${tRef+tProv}ms`);
console.log('证出样例:', proven.slice(0,10).join('  '));
