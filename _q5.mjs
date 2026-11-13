import { createSemanticLayer } from './loader.js';
const sl = createSemanticLayer();
for (const w of ['物','东西','钱','关系','金银','本钱','货币形式','商品形式']) {
  const r = sl.lookup(w);
  console.log(w, '=>', JSON.stringify((r.sememes||[]).map(k=>({k, zh: (sl.sememes[k]||{}).zh, layer:(sl.sememes[k]||{}).layer}))));
}
console.log('--- 首都 (lexicon_fix 例)');
const r2 = sl.lookup('首都');
console.log(JSON.stringify(r2.sememes));
console.log('zh:', (sl.sememes['capital|国都']||{}).zh);
