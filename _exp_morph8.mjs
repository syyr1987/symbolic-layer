import fs from 'fs';
const base = JSON.parse(fs.readFileSync('lexicon/base_zh.json','utf8')).entries;
const WORDS = Object.keys(base).filter(k => /^[\u4e00-\u9fa5]{2,4}$/.test(k));
const df = new Map();
for (const z of WORDS) for (const ch of new Set(z)) df.set(ch,(df.get(ch)||0)+1);
const N = WORDS.length;
const idf = ch => Math.log(N/((df.get(ch)||1)+1));

const PREFIX = new Set(['老','小','阿','第','初']);
const SUFFIX = new Set(['子','头','儿','者','员','们','么','巴','当']);
function split(word) {
  const cs = [...word];
  if (cs.length === 1) return { core: cs[0], affix: [], type: '单纯词' };
  let affix = [], body = cs.slice();
  while (body.length > 2 && PREFIX.has(body[0])) { affix.push({ch:body[0],kind:'前缀'}); body = body.slice(1); }
  while (body.length > 2 && SUFFIX.has(body[body.length-1])) { affix.push({ch:body[body.length-1],kind:'后缀'}); body = body.slice(0,-1); }
  if (body.length === 2) {
    const [a,b]=body;
    if (SUFFIX.has(b)) { affix.push({ch:b,kind:'后缀'}); return {core:a,affix,type:'派生词'}; }
    if (PREFIX.has(a)) { affix.push({ch:a,kind:'前缀'}); return {core:b,affix,type:'派生词'}; }
    return {core:b,affix,type:'复合词'};
  }
  return {core:body[body.length-1],affix,type:'多语素'};
}
function wholeShare(word) {
  const out=[];
  for(const z of WORDS){ if(z===word) continue;
    for(let i=0;i+1<word.length;i++) if(z.includes(word.slice(i,i+2))){ out.push(z); break; } }
  return out;
}
function charShare(chars, word, n=8) {
  const sc=new Map();
  for(const z of WORDS){ if(z===word) continue;
    let s=0; for(const c of chars) if(z.includes(c)) s+=idf(c);
    if(s>0) sc.set(z,s); }
  return [...sc.entries()].sort((a,b)=>b[1]-a[1]).slice(0,n).map(x=>x[0]);
}

const words=['金子','桌子','房子','老师','医生','石头','木头','刀子','老板','老虎','老鼠','学生','工人','商人','教师','厨师','律师','价格','资本','战争'];
console.log('词'.padEnd(5)+'整词共'.padEnd(4)+'构词'.padEnd(14)+'core共字');
for(const w of words){
  const ws=wholeShare(w); const m=split(w);
  const cs=charShare([m.core],w,6);
  console.log(`${w.padEnd(5)}${String(ws.length).padEnd(6)}${(m.type+'/'+m.core).padEnd(14)}${cs.join(' ')}`);
}
