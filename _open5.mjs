import { createSemanticLayer } from './loader.js';
const sl = createSemanticLayer();
const S = sl.sememes;
for (const z of ['资本','价值','剩余价值','劳动','货币','工资','商品','利润','机器']) {
  const c = (sl.lookup(z)||{}).sememes || [];
  const k = c[0];
  const n = S[k] || {};
  console.log(z, '→', k, '| plain:', n.plain||'-', '| note:', (n.note||'-').slice(0,40), '| up:', (n.up||[])[0]||'-');
}
