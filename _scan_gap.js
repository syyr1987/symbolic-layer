import fs from 'fs';
import { createSemanticLayer } from './loader.js';
import { createQty } from './qty.js';

const sl = createSemanticLayer();
const Q = createQty({ sl });
const colloc = JSON.parse(fs.readFileSync('./lexicon/clf_colloc.json', 'utf8')).entries;

// 对搭配表里每个词，按它记的量词反解一遍，看义原够不够
const gaps = [];
for (const [noun, v] of Object.entries(colloc)) {
  const all = [];
  if (v.default) all.push(['whole', v.default]);
  for (const [st, list] of Object.entries(v.byState || {})) for (const c of list) all.push([st, c]);

  for (const [st, clf] of all) {
    const r = Q.check(noun, clf);
    if (r.ok === true) continue;
    gaps.push({ noun, clf, st, ok: r.ok, why: r.why });
  }
}

console.log(`搭配表 ${Object.keys(colloc).length} 词，反解失败 ${gaps.length} 条\n`);
const byReason = {};
for (const g of gaps) {
  const k = g.ok === null ? '判不了' : String(g.ok);
  (byReason[k] = byReason[k] || []).push(g);
}
for (const [k, list] of Object.entries(byReason)) {
  console.log(`── ${k}（${list.length}）`);
  for (const g of list.slice(0, 40)) console.log(`   ${g.noun}${g.clf} [${g.st}]  ${g.why}`);
  if (list.length > 40) console.log(`   …还有 ${list.length - 40} 条`);
}
