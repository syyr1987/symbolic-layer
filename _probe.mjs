import { trySchool } from './school.js';
const qs = [
 '已知集合A={1,2,3}，B={2,3,4}，求A∩B','集合{1,2,3}的子集个数','求曲线y=x^2在点(1,1)处的切线斜率',
 '已知向量a=(1,2)，b=(3,4)，求a·b','从5个不同元素中任取3个，有多少种取法','等差数列首项2，公差3，求第5项',
 '等比数列首项1，公比2，求前4项和','椭圆x^2/25+y^2/9=1的离心率','过点(1,2)且斜率为3的直线方程',
 '棱长为3的正方体的体积','底面半径为2，高为3的圆柱，求体积','sin15°的值','cos60°的值',
 '已知cosα=1/2，求cos2α','在△ABC中，a=3，b=4，C=60°，求c','(1+2i)(3-i)','(1+i)/(1-i)',
 '圆心(1,2)半径3的圆的标准方程','已知f(x)=x^2+1，求f(3)','求y=x^2-4x+3的最小值','解不等式x^2-3x+2>0',
 '求y=x^3的导数','求∫x^2dx','求y=x^3-3x的极值','掷一枚骰子，求出现偶数点的概率','计算A(5,2)',
 '求(1+x)^5中x^2的系数','化简sin2α/(1+cos2α)','求log2(8)','求2^10','求1,2,3,4,5的平均数',
];
let okn=0, maxms=0, maxq='';
for (const q of qs) {
  const t0=Date.now(); let r;
  try { r = trySchool(q); } catch(e) { r={ok:false,reason:'异常 '+e.message}; }
  const ms=Date.now()-t0; if(ms>maxms){maxms=ms;maxq=q;}
  const good = !!(r && r.ok && r.text);
  if (good) okn++;
  console.log((good?'✓':'✗'), q, `(${ms}ms)`, good?('= '+r.text):'');
}
console.log(`\n命中 ${okn}/${qs.length}，最慢 ${maxms}ms（${maxq}）`);
process.exit(0);
