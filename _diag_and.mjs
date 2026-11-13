import { createSemanticLayer } from './loader.js';
import { createInferencer } from './infer.js';
const sl = createSemanticLayer();
const I  = createInferencer();
const qs = [
  '如果土地不是私有的，地租会存在吗',      // 砍所有权 → 应不存在
  '如果没有剩余价值，地租会存在吗',        // 砍剩余价值 → 应不存在
  '如果土地不是私有的，土地价格会存在吗',  // 地租没了，地价也该没
  '如果土地不是私有的，绝对地租会存在吗',  // 绝对地租来自所有权垄断 → 应不存在
  '如果土地不是私有的，级差地租会存在吗',  // 级差来自土地差异，不来自所有权 → 应还在
];
for (const q of qs) {
  const r = I.judgeWithChain(q);
  console.log('\n' + q);
  console.log('  ' + String(r && r.say || '(空)').split('\n').join('\n  '));
}
