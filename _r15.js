import { createInferencer } from './infer.js';
const I = createInferencer();

const SENTS = [
  '鲸鱼是鱼',
  '鲸鱼不是鱼',
  '北京是中国的首都',
  '巴黎在西欧',
  '北京在法国',
  '氢是最轻的元素',
];

console.log('======== 判断句 + 推导链 ========');
for (const s of SENTS) {
  const j = I.judgeWithChain(s);
  console.log(`\n【${s}】`);
  if (!j || j.ok === null) { console.log('  ', j && j.why); continue; }
  console.log('  判：', j.ok);
  console.log('  说：', j.say);
  if (j.why) console.log('  因：', j.why);
  if (j.chain && j.chain.length) console.log('  链：\n' + j.chain.map(x => '    ' + x).join('\n'));
}

console.log('\n======== 事件句 + 角色链 ========');
for (const s of ['人在北京会面了朋友', '石头在北京会面了朋友']) {
  const e = I.eventWithChain(s);
  console.log(`\n【${s}】`);
  if (!e) { console.log('   解析不出事件'); continue; }
  console.log('  说：', e.say);
  for (const c of e.checks) {
    if (c.why) console.log(`  ${c.role}: ${c.why}`);
  }
}
