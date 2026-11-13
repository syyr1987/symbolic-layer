import fs from 'fs';
import { createSemanticLayer } from './loader.js';
import { createQty } from './qty.js';
const Q = createQty({ sl: createSemanticLayer() });
const colloc = JSON.parse(fs.readFileSync('./lexicon/clf_colloc.json', 'utf8')).entries;

let ok = 0, no = 0, wrong = 0;
const fails = [];
for (const [w, v] of Object.entries(colloc)) {
  const r = Q.sayQty(w, 'whole');
  // 流体例外：表里 default=null 是「没有一水」，但有一整份「一滴水」
  if (r.ok) { ok++; if (r.clf !== v.default && !Q.isFluid(w)) wrong++; }
  else { no++; fails.push(`${w}  ${r.why.slice(0, 40)}`); }
}
console.log(`whole 全量 ${Object.keys(colloc).length}：成立 ${ok} / 不出 ${no} / 与表不符 ${wrong}`);
console.log('不出的前 12 条：');
for (const f of fails.slice(0, 12)) console.log('  ' + f);
console.log('\n统计', JSON.stringify(Q.stats()));
