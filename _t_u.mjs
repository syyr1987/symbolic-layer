import { ask } from './math_zh.js';
for (const q of ['已知tanα=3/4，求sin2α','已知tanα=2，求sin2α']) {
  const r = ask(q);
  console.log('Q:',q,'\n  ', r ? (r.text||r.reason) : 'null');
}
