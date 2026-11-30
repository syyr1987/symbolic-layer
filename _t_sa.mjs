import { ask } from './math_zh.js';
const cases = ['已知sinα=3/5，求cosα和tanα', '已知cosα=3/5，求sinα', '已知tanα=3/4，求sinα'];
for (const c of cases) {
  const r = ask(c);
  console.log('Q:', c);
  console.log('  ', r ? JSON.stringify({ok:r.ok,kind:r.kind,text:r.text,reason:r.reason}).slice(0,400) : 'null');
}
