import fs from 'fs';
const sem = JSON.parse(fs.readFileSync('./core/sememes.json','utf8'));
const { trySchool } = await import('./school.js');
for (const [m, f] of [['conic','./school_conic.js'],['plane','./school_plane.js'],['solid','./school_solid.js'],['trig','./school_trig.js'],['prob','./school_prob.js'],['seq','./school_seq.js']]) {
  (await import(f)).setSememes(sem);
}
const QS = [
  '列联表a=20,b=10,c=15,d=25，求K^2',
  '独立性检验：a=30,b=20,c=15,d=35，问能否在犯错误概率不超过0.05的前提下认为有关',
  '独立性检验：a=25,b=25,c=25,d=25',
  'a=2，b=3，C=60°，求三角形面积',
  '已知△ABC中a=3,b=4,c=5，判断三角形形状',
  '用倒序相加法求an=n的前n项和',
  '直线y=x+1与椭圆x^2/4+y^2/3=1相交，求弦长',
  '已知椭圆x^2/4+y^2/3=1的弦AB的中点为(1,1)，求直线AB的方程',
  '已知cosα=3/5，求sin2α',
  '化简sin75°+sin15°',
  '棱长为2的正方体的外接球表面积',
  '底面半径为2高为3的圆柱的体积',
  '已知等腰三角形两边长为3和7，求周长',
  '求正五边形的内角和',
];
for (const q of QS) {
  const r = trySchool(q);
  console.log(`${(r && r.sector || 'null').padEnd(10)} ${(r && r.kind || '').padEnd(16)} ${q}`);
}
