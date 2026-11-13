import { createSemanticLayer } from './loader.js';
const sl = createSemanticLayer();
const S = sl.sememes;
for (const k of ['commodity|商品','commodity_form|商品形式','wage|工资','wage_money|工钱','money|货币','money_form|货币形式','capital|资本','means_of_production|生产资料','machine|机器','entity|实体','concept|概念']) {
  const v = S[k] || {};
  console.log(k.padEnd(28), 'layer=' + String(v.layer).padEnd(8), 'up=' + JSON.stringify(v.up));
}
console.log('--- 词 → 候选 ---');
for (const w of ['商品','工资','货币','资本','物','东西','工钱','商品形式','货币形式']) {
  const r = sl.lookup(w);
  console.log(w.padEnd(6), JSON.stringify((r.sememes||[]).map(x=>x)));
}
console.log('义原总数', Object.keys(S).length);
