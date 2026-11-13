import { createSemanticLayer } from './loader.js';
import { createReasoner } from './reason.js';
const sl = createSemanticLayer(); const R = createReasoner();
for (const s of ['素数','微积分','微积分属于哪个数学分支','素数属于哪个数学分支']) {
  const a = R.analyze(s);
  console.log(s, '→', JSON.stringify(((a&&a.words)||[]).map(w=>({w:w.w,pick:w.pick}))));
}
console.log('\nsememes 里有 calculus 吗:', Object.keys(sl.sememes).filter(k=>/calcul|微积分/.test(k)));
console.log('mathLineage 里 calculus:', Object.keys(sl.mathLineage.nodes).filter(k=>/calcul|微积分/.test(k)));
