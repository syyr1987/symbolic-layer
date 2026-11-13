import { createInferencer } from './infer.js';
const I = createInferencer();
const { zh, sl } = I.reasoner;

for (const [v, role, a] of [
  ['meet|会面','agent','human|人'],
  ['estimate|评估','agent','human|人'],
  ['meet|会面','agent','soil|土'],
  ['meet|会面','partner','human|人'],
]) {
  const t = I.prove(['canBe', v, role, a]);
  console.log(zh(v), role, zh(a), '→', t ? I.say(t) : '推不出来');
}

console.log('\n--- 巴黎 ---');
const lk = sl.lookup('巴黎');
console.log('lookup(巴黎):', lk && lk.sememes);
console.log('义原里含 巴黎:', Object.keys(I.reasoner.sememes).filter(k=>String(I.reasoner.sememes[k].zh).includes('巴黎')));
