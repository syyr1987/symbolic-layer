import { createInferencer } from './infer.js';
const I = createInferencer();
const { sememes, zh } = I.reasoner;

// 地理节点里有哪些国家带 capital
const cs = Object.keys(sememes).filter(k => sememes[k].skeleton==='geo_places' && sememes[k].level==='country' && sememes[k].capital);
console.log('带 capital 的国家:', cs.length);
for (const k of cs.slice(0,8)) console.log(' ', k, '→', sememes[k].capital);

// 有没有首都节点
console.log('\nParis 义原:', Object.keys(sememes).filter(k=>/paris|巴黎/i.test(k)));
console.log('北京义原:', Object.keys(sememes).filter(k=>/beijing|北京/i.test(k)));

console.log('\ncapitalOf 巴黎:', I.capitalOf('巴黎'));
console.log('capitalOf 北京:', I.capitalOf('北京'));

const T = [
  ['in','Beijing|北京','eastern_asia|东亚'],
  ['not','cetacea|鲸目','fish|鱼'],
  ['capitalOf','Beijing|北京','China|中国'],
  ['in','France|法国','Europe|欧洲'],
];
for (const g of T) {
  const t = I.prove(g);
  console.log('\n要证:', zh(g[1]), g[0], zh(g[2]), '→', t ? I.say(t) : '推不出来');
  if (t) for (const l of I.explain(t)) console.log('   '+l);
}
