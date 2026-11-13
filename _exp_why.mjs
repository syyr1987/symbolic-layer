import { createSemanticLayer } from './loader.js';
const sl = createSemanticLayer();
console.log('=== 核心义原的 up 链与定义状况 ===');
for (const k of ['Occupation|职位','education|教育','medical|医','police|警','law|律法','human|人','teach|教','doctor|医治']) {
  const up = sl.sememeAncestors ? sl.sememeAncestors(k) : null;
  const ch = sl.sememeChain ? sl.sememeChain(k, 5) : null;
  const n = sl.sememes[k] || {};
  console.log(`\n【${sl.label(k)}】`);
  console.log(`  up: ${JSON.stringify(n.up||[])}`);
  console.log(`  def: ${n.def ? JSON.stringify(n.def).slice(0,120) : '（无）'}`);
  console.log(`  note: ${n.note ? String(n.note).slice(0,80) : '（无）'}`);
}
