/** 单领域题的 sector 判定摸底：词表缺口在哪 */
import fs from 'fs';
const sem = JSON.parse(fs.readFileSync('./core/sememes.json','utf8'));
const { trySchool } = await import('./school.js');
for (const f of ['./school_conic.js','./school_plane.js','./school_solid.js','./school_trig.js','./school_prob.js','./school_seq.js','./school_line.js','./school_vec.js']) {
  (await import(f)).setSememes(sem);
}
const CASES = [
  // [题面, 期望板块, 为什么这条要测]
  ['在△ABC中，a=3，b=4，C=60°，求外接圆半径', 'triangle', '「△ABC」不在三角词表，被「半径」抢'],
  ['已知三角形三边长分别为3,4,5，求面积', 'triangle', '裸「三角形」三角/平面几何都不收'],
  ['已知三角形三边长分别为3,4,5，求外接圆半径', 'triangle', '同上 + 半径'],
  ['在△ABC中，A=30°，B=45°，a=2，求b', 'triangle', '纯△ABC写法'],
  ['三角形ABC中，sinA=1/2，求A', 'triangle', '三角形ABC写法'],
  ['已知tanα=2，求sin2α', 'triangle', 'tan 不在词表，靠「二倍角」'],
  ['已知tanα=2，求sinαcosα', 'triangle', '无三角专属词'],
  ['在△ABC中，a=3，b=4，c=5，求cosC', 'triangle', '余弦定理词不在'],
  ['求半径为2的圆的面积', 'line', '真·直线与圆'],
  ['已知圆x^2+y^2=4，求圆心和半径', 'line', '真·直线与圆'],
  ['棱长为2的正方体的外接球半径', 'solid', '「半径」在 line，长词「外接球」应赢'],
  ['底面半径为2的圆柱的体积', 'solid', '「半径」vs「圆柱」，圆柱2字 vs 半径2字 → 看顺序'],
  ['圆锥的母线长为3，底面半径为1，求体积', 'solid', '同上'],
  ['已知球的半径为2，求其体积', 'solid', '「半径」vs「球」1字 → 半径赢？'],
  ['求半径为2的球的表面积', 'solid', '同上'],
  ['已知椭圆x^2/4+y^2/3=1的离心率，求焦点坐标', 'conic', '「焦点」也在 line? 不在，conic有'],
  ['抛物线y^2=4x的焦点到准线的距离', 'conic', '「距离」vs「焦点」'],
  ['已知等差数列{an}中a1=1，d=2，求a10', 'sequence', '标准'],
  ['等比数列{an}中a1=2，q=3，求S5', 'sequence', '「S5」不在词表'],
  ['数列{an}满足a1=1，an+1=2an，求通项', 'sequence', '「数列」裸词不在，靠「通项公式」'],
  ['求1+2+3+...+100', 'sequence', '一个词都没有'],
  ['抛一枚硬币两次，求两次都正面朝上的概率', 'prob', '标准'],
  ['从3红2白中任取2个，求都是红球的概率', 'prob', '标准'],
  ['随机变量X服从二项分布B(10,0.5)，求P(X=5)', 'prob', '二项分布词在'],
  ['已知向量a=(1,2)，b=(3,4)，求a·b', 'vector', '「向量」在'],
  ['已知|a|=2，|b|=3，a与b夹角60°，求a·b', 'vector', '「夹角」不在向量词表'],
];
let bad = 0;
for (const [q, want, why] of CASES) {
  const r = trySchool(q); const s = r && r.sector;
  const got = s || null;
  const ok = got === want;
  if (!ok) bad++;
  console.log(`${ok ? '✓' : '✗'} want=${want.padEnd(9)} got=${String(got).padEnd(9)} ${q}`);
  if (!ok) console.log(`      ↳ ${why}`);
}
console.log(`\n${CASES.length - bad}/${CASES.length} 判对`);
