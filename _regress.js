import { createInferencer } from './infer.js';
const I = createInferencer();

console.log('=== 类属推理没被破坏 ===');
for (const s of ['巴黎是法国的首都', '巴黎在西欧', '狗是动物', '北京是中国的首都']) {
  const r = I.judgeWithChain(s);
  console.log((r && r.ok ? '✓' : '×'), s, '|', (r && r.say || '').slice(0, 40));
}

console.log('\n=== 量词信号 ===');
for (const s of ['他把黄瓜切成三片', '桌上有一叠纸', '她有一辆黄瓜']) {
  const r = I.judgeWithChain(s);
  console.log(s, '→ qty.ok =', r && r.qty && r.qty.ok);
  for (const l of (r && r.qty && r.qty.chain) || []) console.log('   ' + l);
}
