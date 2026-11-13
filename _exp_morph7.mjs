import fs from 'fs';
const base = JSON.parse(fs.readFileSync('lexicon/base_zh.json','utf8')).entries;
const WORDS = Object.keys(base).filter(k => /^[\u4e00-\u9fa5]{2,4}$/.test(k));
console.log('词表:', WORDS.length, '｜「老挝」在词表?', !!base['老挝'], '｜「老师」在词表?', !!base['老师']);

const df = new Map();
for (const z of WORDS) for (const ch of new Set(z)) df.set(ch,(df.get(ch)||0)+1);
const N = WORDS.length;
const idf = ch => Math.log(N/((df.get(ch)||1)+1));

/** 整词共 = 词的任意连续2字出现在候选里；单字共 = 只共1字（按idf加权） */
function recall2(word, n = 10) {
  const out = [];
  for (const z of WORDS) {
    if (z === word) continue;
    let whole = 0;
    for (let i = 0; i + 1 < word.length; i++) if (z.includes(word.slice(i, i+2))) { whole = 1; break; }
    let single = 0;
    for (const ch of new Set(word)) if (z.includes(ch)) single += idf(ch);
    if (whole || single > 0) out.push({ z, whole, single });
  }
  // 整词共绝对优先，单字共只在整词共不足时补位
  const W = out.filter(x=>x.whole).sort((a,b)=>b.single-a.single).map(x=>x.z);
  const S = out.filter(x=>!x.whole).sort((a,b)=>b.single-a.single).map(x=>x.z);
  return { whole: W.slice(0,n), single: S.slice(0,3) };
}

for (const w of ['老师','房子','金子','医生','手机','政府','公司','时间','价格','失业','苹果']) {
  const r = recall2(w);
  console.log(`\n== ${w}`);
  console.log('  整词共: ' + r.whole.join(' '));
  console.log('  单字共: ' + r.single.join(' '));
}
