import { createInferencer } from './infer.js';
const I = createInferencer();
const { zh, sememes, chain } = I.reasoner;
console.log('UK|英国 up:', sememes['UK|英国']?.up);
console.log('UK chain:', chain('UK|英国').map(zh).join(' › '));
console.log('伦敦 在 欧洲:', (()=>{const t=I.prove(['in','伦敦','Europe|欧洲']);return t?I.say(t):'推不出来';})());

console.log('\n======== 全量 ========');
const T = [
  ['isA','cetacea|鲸目','animate|生物'],
  ['isA','Beijing|北京','China|中国'],
  ['not','cetacea|鲸目','fish|鱼'],
  ['not','cetacea|鲸目','beast|走兽'],
  ['not','Beijing|北京','country|国家'],
  ['not','cetacea|鲸目','mammalia|哺乳纲'],
  ['in','巴黎','western_europe|西欧'],
  ['in','巴黎','Europe|欧洲'],
  ['in','东京','eastern_asia|东亚'],
  ['in','伦敦','Europe|欧洲'],
  ['in','北京','eastern_asia|东亚'],
  ['in','北京','China|中国'],
  ['in','巴黎','eastern_asia|东亚'],
  ['in','北京','France|法国'],
  ['capitalOf','巴黎','France|法国'],
  ['capitalOf','北京','China|中国'],
  ['canBe','meet|会面','agent','human|人'],
  ['canBe','meet|会面','agent','soil|土'],
];
let ok=0, no=0, bad=0;
const EXP = {
  'not cetacea|鲸目 mammalia|哺乳纲': false,
  'not cetacea|鲸目 beast|走兽': false,
  'in 巴黎 eastern_asia|东亚': false,
  'in 北京 France|法国': false,
  'canBe meet|会面 agent soil|土': false,
};
for (const g of T) {
  const t = I.prove(g);
  const key = g.join(' ');
  const want = EXP[key] === undefined ? true : EXP[key];
  const got = !!t;
  const flag = got === want ? '✓' : '✗';
  if (got===want) ok++; else bad++;
  console.log(`${flag} ${zh(g[1])} ${g[0]} ${g[2] || ''} ${g[3]?'('+zh(g[3])+')':''} → ${got ? I.say(t) : '推不出来'}`);
}
console.log(`\n${ok} 对 / ${bad} 错`);
