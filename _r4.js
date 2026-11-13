import { createReasoner } from './reason.js';
const R = createReasoner();
for (const s of ['唐太宗在长安接见了玄奘','老师在教室批评了学生','石头在长安接见了玄奘']) {
  const e = R.judgeEvent(s);
  console.log('\n=== ' + s + ' ===');
  if (!e) { console.log('没识别出事件'); continue; }
  for (const l of e.lines) console.log('  ' + l);
  console.log('输出:', e.say);
}
