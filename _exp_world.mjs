import { createSemanticLayer } from './loader.js';
const sl = createSemanticLayer();
const show = (k) => {
  const w = sl.worldOf(k);
  if (!w) { console.log(`\n【${k}】不在义原库`); return; }
  console.log(`\n【${w.label}】 out=${w.out.length} in=${w.in.length}`);
  const agg = (arr, key, lb) => {
    const m = new Map();
    for (const e of arr) { const t = `${e.role}→${e[lb]}`; m.set(t, (m.get(t)||0)+e.n); }
    return [...m.entries()].sort((a,b)=>b[1]-a[1]).slice(0,8);
  };
  if (w.out.length) console.log('  out:', agg(w.out,'to','toLabel').map(([t,n])=>`${t}(${n})`).join(' '));
  if (w.in.length)  console.log('  in :', agg(w.in,'from','fromLabel').map(([t,n])=>`${t}(${n})`).join(' '));
};
for (const k of ['human|人','Occupation|职位','education|教育','doctor|医治','medical|医','teach|教','furniture|家具','animal|兽','plant|植物','food|食物']) show(k);
