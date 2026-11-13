import { createInferencer } from './infer.js';
const I = createInferencer();
const { sememes, zh, relsOf } = I.reasoner;

// geo_places 的 level 分布
const lv = {};
for (const k of Object.keys(sememes)) {
  const v = sememes[k];
  if (v.skeleton !== 'geo_places') continue;
  lv[v.level||'?'] = (lv[v.level||'?']||0)+1;
}
console.log('geo_places level:', lv);

// 几个国家节点的字段
for (const k of ['China|中国','France|法国']) {
  console.log(k, JSON.stringify(sememes[k]).slice(0,300));
}

// 角色约束
for (const v of ['meet|会面','criticize|批评','estimate|评估']) {
  const ag = relsOf(v,'agent').map(t=>t.c);
  console.log('\n'+v, 'agent→', ag.slice(0,5));
}
console.log('\ncanBe(会面,agent,人):', (()=>{const t=I.prove(['canBe','meet|会面','agent','human|人']);return t?I.say(t):'推不出来';})());
console.log('canBe(会面,agent,土石):', (()=>{const t=I.prove(['canBe','meet|会面','agent','soil|土']);return t?I.say(t):'推不出来';})());
