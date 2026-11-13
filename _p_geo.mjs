import { createSemanticLayer } from './loader.js';
import { createReasoner } from './reason.js';
const sl = createSemanticLayer(); const R = createReasoner();
for (const s of ['三角形','四边形','矩形','正方形','圆','曲线','椭圆','多边形','周长','负数','变量','常数','幂','对数']) {
  const a = R.analyze(s);
  console.log(s.padEnd(6), '→', ((a&&a.words)||[]).map(w=>`${w.w}=>${w.pick}`).join(', '));
}
