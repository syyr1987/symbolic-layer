import { createInferencer } from './infer.js';
const I = createInferencer();
const Q = [
  ['质数属于哪个数学分支','数论'],['合数属于哪个数学分支','数论'],['整除性属于哪个数学分支','数论'],
  ['数域属于哪个数学分支','抽象代数'],['未知数属于哪个数学分支','代数'],['代数方法属于哪个数学分支','代数'],
  ['映射关系属于哪个数学分支','集合论'],['图形属于哪个数学分支','几何'],['平行属于哪个数学分支','几何'],
  ['平面属于哪个数学分支','几何'],['曲面属于哪个数学分支','几何'],['立体图形属于哪个数学分支','几何'],
  ['多面体属于哪个数学分支','几何'],['四面体属于哪个数学分支','几何'],['旋转体属于哪个数学分支','几何'],
  ['球属于哪个数学分支','几何'],['切线属于哪个数学分支','几何'],['封闭属于哪个数学分支','拓扑学'],
  ['七桥问题属于哪个数学分支','图论'],['哥德尔不完备定理属于哪个数学分支','逻辑'],
  // 门槛对照
  ['财产属于国家',null],['地租的来源是什么',null],['帝国主义是什么',null],
];
let ok=0, bad=[];
for (const [q, want] of Q) {
  const r = I.judgeWithChain(q);
  const p = r && r.pred;
  let good;
  if (want === null) good = p !== 'branch';
  else good = p === 'branch' && String(r.say).includes(want);
  if (good) ok++; else bad.push(`${q}  want=${want} got=${p} | ${String(r&&r.say||'').split('\n')[0]}`);
  console.log(`${good?'✓':'✗'} ${q}  →  ${String(r&&r.say||'').split('\n')[0]}`);
}
if (bad.length) { console.log('\n失败:'); bad.forEach(b=>console.log('  '+b)); }
console.log(`\n${ok}/${Q.length}`);
