import { createInferencer } from './infer.js';
const I = createInferencer();
const R = I.reasoner;
const { zh } = R;

const SENTS = [
  '人是哺乳动物',
  '人是动物',
  '人在北京会面了朋友',
  '人会说话',
  '鲸鱼是哺乳动物',
  '鲸鱼不是鱼',
];

for (const s of SENTS) {
  const a = R.analyze(s);
  console.log(`\n【${s}】`);
  for (const w of a.words) {
    const cands = (w.cands || []).map(zh).join(' / ');
    console.log(`  ${w.w.padEnd(4)} → ${zh(w.pick)}  （${w.why}）  候选: ${cands}`);
  }
}
