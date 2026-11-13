import { createSemanticLayer } from './loader.js';
import { createReasoner } from './reason.js';
const sl = createSemanticLayer();
const R = createReasoner({ sl });
for (const w of ['物','东西','钱','金银','关系']) {
  console.log(w, 'pick=', JSON.stringify(R.pick(w)));
}
console.log('--- analyze 商品是物');
const a = R.analyze ? R.analyze('商品是物') : null;
console.log(JSON.stringify(a && a.words, null, 0));
