import fs from 'fs';
const base = JSON.parse(fs.readFileSync('lexicon/base_zh.json','utf8')).entries;
const S = JSON.parse(fs.readFileSync('core/sememes.json','utf8'));
const ent = S.entries || S;
const lab = k => (ent[k] && ent[k].zh) || k;

// IDF
const df = new Map();
let N=0;
for (const [w,a] of Object.entries(base)) { if(!w||!Array.isArray(a))continue; N++; for(const s of new Set(a)) df.set(s,(df.get(s)||0)+1); }
const idf = s => Math.log(N/((df.get(s)||1)+1));
const vec = w => new Map((base[w]||[]).map(s=>[s, idf(s)]));
const cos = (A,B) => {
  let dot=0,na=0,nb=0;
  for (const [s,v] of A) { na+=v*v; if(B.has(s)) dot+=v*B.get(s); }
  for (const [,v] of B) nb+=v*v;
  return na&&nb ? dot/Math.sqrt(na*nb) : 0;
};
const show = (a,b) => {
  const A=vec(a),B=vec(b);
  const common=[...A.keys()].filter(s=>B.has(s));
  console.log(`${a} ↔ ${b}  余弦=${cos(A,B).toFixed(3)}`);
  console.log(`   ${a}: ${[...A.keys()].map(lab).join(' ')}`);
  console.log(`   ${b}: ${[...B.keys()].map(lab).join(' ')}`);
  console.log(`   共义原: ${common.map(lab).join(' ') || '（无）'}`);
};
console.log('=== 义原向量 vs 词形 ===');
show('老师','教师');
show('老师','老师傅');
show('老师','医生');
show('老师','学生');
show('医生','护士');
show('警察','律师');
