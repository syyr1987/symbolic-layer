import * as K from './bio/kidney.mjs';

console.log('=== ① 重吸收率 ===');
console.log(K.reabsorptionRate().text);

console.log('\n=== ② 滤过率（反推「肾小球滤过什么」）===');
for (const r of K.filtrationRates()) {
  console.log(`${r.name.padEnd(4)} 血浆 ${String(r.plasma).padEnd(5)} → 肾小囊 ${String(r.capsule).padEnd(6)} 通过率 ${r.rate===null?'-':(r.rate*100).toFixed(2)+'%'}`);
}

console.log('\n=== ③ 浓缩倍数（反推「肾小管重吸收什么」）===');
for (const r of K.concentrationRatios()) {
  console.log(`${r.name.padEnd(4)} 原尿 ${String(r.capsule).padEnd(6)} → 尿液 ${String(r.urine).padEnd(5)} 浓缩 ${r.ratio===null?'-':r.ratio.toFixed(2)+'倍'}`);
}

console.log('\n=== ④ 总量守恒 ===');
for (const n of ['蛋白质','葡萄糖','无机盐','尿素']) {
  const m = K.massBalance(n);
  console.log(`${n.padEnd(4)} 滤出 ${m.inPrimary.toFixed(2)}g 排出 ${m.inUrine.toFixed(2)}g 差 ${m.diff>0?'+':''}${m.diff.toFixed(2)}g  ${m.verdict}`);
}

console.log('\n=== ⑤ 肾单位负荷 ===');
console.log(K.nephronLoad().text);

console.log('\n=== ⑥ 失水账 ===');
console.log(K.waterBudget().text);

console.log('\n=== ⑦ 教材三道讨论题，由模型自己推 ===');
for (const d of K.derive()) {
  console.log(`\n问：${d.q}`);
  console.log(`算：${d.calc}`);
  console.log(`答：${d.ans}`);
}

console.log('\n=== ⑧ 自检（模型自己发现的数据问题）===');
for (const i of K.selfCheck()) console.log(`[${i.level}] ${i.where}：${i.detail}`);
