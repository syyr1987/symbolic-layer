import { createSemanticLayer } from './loader.js';
import { createInferencer } from './infer.js';

const sl = createSemanticLayer();
const I = createInferencer();

const qs = [
  '拓扑学从哪来',
  '数学分析是怎么来的',
  '抽象代数从哪来',
  '概率论从哪来',
  '逻辑从哪来',
  '集合论从哪来',
  '数论从哪来',
  // 不该被谱系吃掉的
  '资本从哪来',
  '地租的来源是什么',
];

for (const q of qs) {
  const r = I.judgeWithChain(q);
  console.log('\n' + '─'.repeat(60));
  console.log('Q:', q, '| pred =', r && r.pred);
  console.log(String((r && r.say) || '(空)').split('\n').map(s => '  ' + s).join('\n'));
}
