import { createSemanticLayer } from './loader.js';
import { createQty } from './qty.js';

const sl = createSemanticLayer();
const Q = createQty({ sl });

// 输出侧最小链路：给词 + 状态，看能不能说出该用的量词
const CASES = [
  ['黄瓜', 'whole', {}],
  ['黄瓜', 'split', { dim: 'planar|面' }],
  ['黄瓜', 'split', { dim: 'cubic|体' }],
  ['黄瓜', 'split', { dim: 'linear|线' }],
  ['纸', 'whole', {}],
  ['纸', 'split', { dim: 'planar|面' }],
  ['纸', 'aggregate', { dim: 'layered|叠' }],
  ['木头', 'whole', {}],
  ['木头', 'split', { dim: 'linear|线' }],
  ['绳子', 'whole', {}],
  ['绳子', 'split', { dim: 'linear|线' }],
  ['面条', 'whole', {}],
  ['蛋糕', 'split', { dim: 'cubic|体' }],
  ['豆腐', 'split', { dim: 'cubic|体' }],
  ['石头', 'whole', {}],
  ['米', 'split', { dim: 'dot|点' }],
  ['水', 'contain', { dim: 'cubic|体' }],
  ['衣服', 'whole', {}],
  ['书', 'whole', {}],
  ['花', 'whole', {}],
  ['树', 'whole', {}],
  ['鱼', 'whole', {}],
  ['车', 'whole', {}],
  ['黄瓜', 'split', {}],          // 不给维度，应该要维度
  ['黄瓜', 'whole', { num: '三' }],
];

let ok = 0, bad = 0;
for (const [w, st, o] of CASES) {
  const r = Q.sayQty(w, st, o);
  if (r.ok) {
    ok++;
    console.log(`✓ ${r.text.padEnd(6)} ← ${r.why}`);
  } else {
    bad++;
    console.log(`× ${w}/${st}  ${r.why}`);
  }
}
console.log(`\n成立 ${ok} / 不出 ${bad}`);
