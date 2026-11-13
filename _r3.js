import { createReasoner } from './reason.js';
const R = createReasoner();
const SENTS = [
  '鲸鱼不是鱼',
  '北京是中国的首都',
  '法国位于西欧',
  '氢是最轻的元素',
  '鲸鱼是鱼',
  '法国位于东亚',
];
for (const s of SENTS) {
  const j = R.judge(s);
  console.log('\n=== ' + s + ' ===');
  if (j.ok === null) { console.log('判不了:', j.why); continue; }
  console.log('结论:', j.ok ? '真' : '假');
  console.log('推理:');
  for (const l of j.lines) console.log('  ' + l);
  console.log('输出:', j.say);
}
