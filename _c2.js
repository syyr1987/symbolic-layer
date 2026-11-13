import { createInferencer } from './infer.js';
const I = createInferencer();
const R = I.reasoner;

function show(s) {
  const j = R.judge(s);
  const e = R.judgeEvent(s);
  const list = e ? e.words : (j && j.words);
  console.log(`\n【${s}】${e ? '（事件句）' : '（判断句）'}`);
  if (!list) { console.log('  解析失败'); return; }
  for (const w of list) {
    console.log(`  ${w.w.padEnd(4)} → ${String(w.pick).padEnd(18)} (${w.why})`);
  }
}

show('人是哺乳动物');
show('人在北京会面了朋友');
show('石头在北京会面了朋友');
