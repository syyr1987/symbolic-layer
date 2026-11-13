import { keysOf } from './relation.js';
import { createSemanticLayer } from './loader.js';
const sl = createSemanticLayer();
const pairs=[['治罪','罪'],['看书','书'],['推行','行'],['吃饭','饭'],['看病','病'],['写字','字'],['开门','门'],['做饭','饭']];
for (const [w,o] of pairs) {
  const ok=keysOf(w), ko=keysOf(o);
  const hit = ko.some(k=>ok.includes(k));
  console.log(`${w.padEnd(4)} 整词[${ok.join(',')}] 宾[${ko.join(',')}] 含宾语义原=${hit?'是→可拆':'否→不拆'}`);
}
