import fs from 'fs';
import { prove, lawsFrom } from './prove.js';
import { factsFromShape } from './solid_prove.js';
const sem = JSON.parse(fs.readFileSync('core/sememes.json','utf8')).entries;
const laws = lawsFrom(sem, ['solid_']).filter(l => l.premises.length > 0);
const facts = factsFromShape('cube');
const POINT_RE = /[A-Z][0-9]*/g;
const ptsIn = new Map();
for (const f of facts) { const m=/^in\(([^,]+), ([^)]+)\)$/.exec(f); if(!m)continue;
  const [,l,face]=m; if(!ptsIn.has(face))ptsIn.set(face,new Set());
  for(const pt of l.match(POINT_RE)||[])ptsIn.get(face).add(pt); }
const invalid = g => { const m=/^perp_lp\(([^,]+), ([^)]+)\)$/.exec(String(g)); if(!m)return false;
  const [,l,face]=m; const pts=l.match(POINT_RE)||[]; const fp=ptsIn.get(face);
  if(!fp||pts.length!==2)return false; return pts.every(x=>fp.has(x)); };
const t0=Date.now();
const r = prove('perp_lp(AC, BB1D1D)', facts, laws, { invalid, maxNodes: 120, debug: true });
console.log('耗时', Date.now()-t0, 'ok', r.ok);
