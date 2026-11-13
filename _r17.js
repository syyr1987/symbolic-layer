import { createInferencer } from './infer.js';
const I = createInferencer();
const R = I.reasoner;
const e = R.judgeEvent('人在北京会面了朋友');
console.log('V =', e.V);
console.log('parts =', JSON.stringify(e.parts));
for (const c of e.checks) {
  console.log(c.role, 'w=', c.w, 'id=', c.id, 'want=', c.want, 'ok=', c.ok);
}
console.log('--- 会面的 agent 约束 ---');
console.log(R.relsOf(e.V, 'agent'));
console.log(R.relsOf(e.V, 'patient'));
console.log(R.relsOf(e.V, 'partner'));
