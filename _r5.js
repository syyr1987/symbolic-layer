import { createInferencer } from './infer.js';
const I = createInferencer();
const zh = I.reasoner.zh;

const TESTS = [
  ['in', 'Beijing|北京', 'eastern_asia|东亚'],
  ['in', 'Beijing|北京', 'political_geography|人文地理'],
  ['in', 'France|法国', 'Europe|欧洲'],
  ['isA', 'cetacea|鲸目', 'mammalia|哺乳纲'],
  ['not', 'cetacea|鲸目', 'fish|鱼'],
  ['not', 'cetacea|鲸目', 'beast|走兽'],
  ['capitalOf', 'Beijing|北京', 'China|中国'],
  ['in', 'Beijing|北京', 'France|法国'],
];

for (const g of TESTS) {
  const t = I.prove(g);
  console.log('\n' + '─'.repeat(50));
  console.log('要证:', zh(g[1]), g[0], zh(g[2]));
  if (!t) { console.log('  推不出来'); continue; }
  for (const l of I.explain(t)) console.log('  ' + l);
  console.log('  →', I.say(t));
}
