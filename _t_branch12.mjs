import { createInferencer } from './infer.js';
const I = createInferencer();
const Q = [
  '求导属于哪个数学分支','矩阵属于哪个数学分支','拓扑学属于哪个数学分支',
  '素数属于哪个数学分支','图属于哪个数学分支','顶点属于哪个数学分支',
  '连通图属于哪个数学分支','有向无环图属于哪个数学分支','群属于哪个数学分支',
  '随机变量属于哪个数学分支','整除性属于哪个数学分支','微积分属于哪个数学分支',
  // 门槛对照：不该被吃掉
  '财产属于国家','地租的来源是什么',
];
let ok=0;
for (const q of Q) {
  const r = I.judgeWithChain(q);
  const p = r && r.pred;
  const good = q.includes('分支') ? p==='branch' : p!=='branch';
  if (good) ok++;
  console.log(`${good?'✓':'✗'} 【${q}】 pred=${p}`);
  if (r && r.say) console.log('   ' + String(r.say).split('\n').join('\n   '));
}
console.log(`\n${ok}/${Q.length}`);
