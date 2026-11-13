import { createSemanticLayer } from './loader.js';
const sl = createSemanticLayer();
const show = w => {
  const r = sl.lookup(w);
  console.log(w, '->', JSON.stringify((r.sememes||[]).slice(0,4)));
};
['物','东西','商品','工资','货币','资本','钱','货','产品','范畴','实体'].forEach(show);
console.log('--- interp links kind:', new Set((sl.interpretation?.links||[]).map(l=>l.kind)));
