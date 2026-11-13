import fs from 'fs';
const bz = JSON.parse(fs.readFileSync('lexicon/base_zh.json','utf8'));
const ents = bz.entries || bz;
console.log('条目数', Object.keys(ents).length);
for (const w of ['巴黎','伦敦','东京','柏林','莫斯科','华盛顿','纽约']) {
  console.log(w, '→', JSON.stringify(ents[w]));
}
