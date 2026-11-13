import { createInferencer } from './infer.js';
const I = createInferencer();
const R = I.reasoner;
console.log('isA(北京,中国) =', R.isA('Beijing|北京','China|中国'));
console.log('anc(北京) =', R.sl.sememeAncestors('Beijing|北京'));
console.log('chain(北京) =', R.chain('Beijing|北京'));
console.log('checkFact:', I.checkFact(['isA','Beijing|北京','China|中国']));
