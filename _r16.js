import { createInferencer } from './infer.js';
const I = createInferencer();
const R = I.reasoner;

for (const s of ['鲸鱼是鱼','巴黎在西欧']) {
  const j = R.judge(s);
  console.log(`\n【${s}】ok=${j.ok} pred=${j.pred}`);
  console.log('  S =', j.S, ' O =', j.O, ' Q =', j.Q, ' roleOk =', j.roleOk);
  console.log('  isA(S,O) =', R.isA(j.S, j.O));
  console.log('  prove not:', I.say(I.prove(['not', j.S, j.O])));
  console.log('  prove isA:', I.say(I.prove(['isA', j.S, j.O])));
  console.log('  prove in :', I.say(I.prove(['in', j.S, j.O])));
}

const e = R.judgeEvent('人在北京会面了朋友');
console.log('\n事件 parts:', JSON.stringify(e.parts, null, 1));
console.log('checks:', JSON.stringify(e.checks, null, 1));
