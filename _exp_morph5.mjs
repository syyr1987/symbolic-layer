import { createSemanticLayer } from './loader.js';
const sl = createSemanticLayer();
const S = sl.sememes;

const PREFIX = new Set(['老','小','阿','第','初']);
const SUFFIX = new Set(['子','头','儿','者','员','们','么','巴','当']);
function split(word) {
  const cs = [...word];
  if (cs.length === 1) return { core: cs[0], affix: [], type: '单纯词' };
  let affix = [], body = cs.slice();
  while (body.length > 2 && PREFIX.has(body[0])) { affix.push({ ch: body[0], kind: '前缀' }); body = body.slice(1); }
  while (body.length > 2 && SUFFIX.has(body[body.length-1])) { affix.push({ ch: body[body.length-1], kind: '后缀' }); body = body.slice(0,-1); }
  if (body.length === 2) {
    const [a,b] = body;
    if (SUFFIX.has(b)) { affix.push({ch:b,kind:'后缀'}); return { core:a, affix, type:'派生词' }; }
    if (PREFIX.has(a)) { affix.push({ch:a,kind:'前缀'}); return { core:b, affix, type:'派生词' }; }
    return { core:b, affix, type:'复合词' };
  }
  return { core: body[body.length-1], affix, type:'多语素' };
}

// 全库字频
const zhAll = Object.values(S).filter(v=>v&&v.zh).map(v=>v.zh);
const df = new Map();
for (const z of zhAll) for (const ch of new Set(z)) df.set(ch,(df.get(ch)||0)+1);
const N = zhAll.length;
const idf = ch => Math.log(N/((df.get(ch)||1)+1));

function shareBy(chars, word, n=6) {
  const out = [];
  for (const z of zhAll) {
    if (z === word) continue;
    if (chars.some(c=>z.includes(c))) out.push(z);
  }
  // 按 idf 加权的命中数排
  return out.sort((a,b)=>chars.reduce((s,c)=>s+idf(c)*(b.includes(c)?1:0),0) - chars.reduce((s,c)=>s+idf(c)*(a.includes(c)?1:0),0)).slice(0,n);
}

const words = ['老师','房子','金子','桌子','医生','手机','政府','公司','时间','价格'];
for (const w of words) {
  const m = split(w);
  const all = [...w];
  console.log(`\n== ${w}  core=${m.core}  缀=${m.affix.map(a=>a.kind+a.ch).join(',')||'-'}`);
  console.log('  全字共: ' + shareBy(all, w, 6).join(' '));
  console.log('  core共: ' + shareBy([m.core], w, 6).join(' '));
}
