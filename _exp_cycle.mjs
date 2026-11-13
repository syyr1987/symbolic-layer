import { createSemanticLayer } from './loader.js';
const sl = createSemanticLayer();
// 全库找 up 链循环
const S = sl.sememes;
let cycles=0; const seen=new Set();
for (const k of Object.keys(S)) {
  const path=[]; const pos=new Map();
  let cur=k, guard=0;
  while (cur && guard++<50) {
    if (pos.has(cur)) {
      const cyc = path.slice(pos.get(cur));
      const key=[...cyc].sort().join('|');
      if (!seen.has(key)) { seen.add(key); cycles++; console.log('循环:', cyc.map(x=>sl.label(x)).join(' → '), '→', sl.label(cur)); }
      break;
    }
    pos.set(cur, path.length); path.push(cur);
    const ups = S[cur] && S[cur].up;
    cur = ups && ups.length ? ups[0] : null;
  }
}
console.log('循环数:', cycles);
console.log('');
console.log('社会实体 up:', (S['social_entity|社会实体']?.up||[]).map(x=>sl.label(x)));
console.log('组织 up:', (S['organization|组织']?.up||[]).map(x=>sl.label(x)));
console.log('群体 up:', (S['group|群体']?.up||[]).map(x=>sl.label(x)));
console.log('万物 up:', (S['thing|万物']?.up||[]).map(x=>sl.label(x)));
console.log('实体 up:', (S['entity|实体']?.up||[]).map(x=>sl.label(x)));
