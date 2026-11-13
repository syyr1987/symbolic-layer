import { createSemanticLayer } from './loader.js';
import { createReasoner } from './reason.js';
const sl = createSemanticLayer(); const R = createReasoner();
console.log('sememes 总数:', Object.keys(sl.sememes||{}).length);
const ws=['三角形','四边形','矩形','正方形','菱形','梯形','平行四边形','多边形','曲线','椭圆','抛物线','双曲线','圆锥曲线','直线','线段','射线','周长','负数','正数','变量','常数','幂','指数','对数','标量','张量','圆锥','圆柱','球','多面体','长方体','正方体','棱柱','棱锥','平面','曲面'];
for (const w of ws) {
  const a = R.analyze(w);
  const p = ((a&&a.words)||[]).map(x=>x.pick).filter(Boolean);
  console.log(w.padEnd(6), '→', p.join(',') || '✗');
}
