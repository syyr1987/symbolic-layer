import { createInferencer } from './infer.js';
const I = createInferencer();

console.log('═══ 一、读：量词 → 个体状态 ═══');
for (const s of ['桌上放着五根黄瓜', '他把黄瓜切成三片', '她把纸揉成一团',
  '桌上有一叠纸', '她往杯里倒了一杯水', '院子里有两棵树']) {
  const r = I.judgeWithChain(s);
  console.log(`\n${s}   → ${r.qty.ok}`);
  for (const l of r.qty.chain) console.log('   ' + l);
}

console.log('\n═══ 二、说：个体状态 → 量词 ═══');
const cases = [
  ['黄瓜', 'whole'], ['黄瓜', 'split'], ['纸', 'whole'], ['纸', 'aggregate'],
  ['木头', 'split'], ['水', 'contain'], ['蛋糕', 'split'], ['米', 'whole'],
];
for (const [w, st] of cases) {
  const r = I.sayQty(w, st, st === 'split' ? { dim: 'planar|面' } : {});
  console.log(`  ${w}／${st}  →  ${r.ok ? r.text : '× ' + r.why}`);
}

console.log('\n═══ 三、说错了怎么办：该怎么说 ═══');
for (const s of ['她有一辆黄瓜', '桌上有一根纸', '他有一块水']) {
  const r = I.judgeWithChain(s);
  console.log(`\n${s}   → ${r.qty.ok}`);
  for (const l of r.qty.chain) console.log('   ' + l);
}

console.log('\n═══ 四、生成-判读闭环 ═══');
const loop = [['黄瓜', 'split', 'planar|面'], ['纸', 'aggregate', null], ['水', 'contain', null],
  ['蛋糕', 'split', 'cubic|体'], ['木头', 'split', 'linear|线'], ['石头', 'whole', null]];
let pass = 0;
for (const [w, st, d] of loop) {
  const g = I.sayQty(w, st, d ? { dim: d } : {});
  if (!g.ok) { console.log(`  × ${w}／${st} 生成失败：${g.why}`); continue; }
  const back = I.judgeQty(`桌上有一${g.text.slice(1)}`);
  const item = back.items[0];
  const same = item && item.clf === g.clf && item.state === st;
  console.log(`  ${same ? '✓' : '×'} ${g.text.padEnd(7)} 生成[${st}] → 读回[${item ? item.state : '?'}] ${item ? item.why : ''}`);
  if (same) pass++;
}
console.log(`\n闭环 ${pass}/${loop.length}`);
