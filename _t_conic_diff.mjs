import * as NEWM from './school_conic.js';
import * as OLDM from './_old_conic.mjs';
import fs from 'fs';
const sem = JSON.parse(fs.readFileSync('./core/sememes.json','utf8'));
NEWM.setSememes(sem); OLDM.setSememes(sem);

const QS = [
  '椭圆x^2/4+y^2/3=1的离心率',
  '椭圆x^2/4+y^2/3=1的焦点和准线',
  '双曲线x^2/4-y^2/3=1的渐近线',
  '抛物线y^2=4x的焦点',
  '抛物线y^2=4x的准线',
  '椭圆x^2/4+y^2/3=1的长轴和短轴',
  '椭圆x^2/4+y^2/3=1',
  '双曲线x^2/4-y^2/3=1的顶点',
  '直线y=x+1与椭圆x^2/4+y^2/3=1相交，求弦长',
  '椭圆x^2/4+y^2/3=1，以(1,1)为中点的弦所在直线方程',
  '双曲线的虚轴长是实轴长的sqrt(7)倍，求离心率',
  '椭圆x^2/4+y^2/3=1的离心率是多少',
  '随便说点什么',
  '椭圆离心率',
  '抛物线y^2=4x的离心率',
  '椭圆x^2/4+y^2/3=1的顶点',
  // 2026-11-18 collect-all 探针扫出来的漏题：
  //   「弦AB的中点为(1,1)」比 when 里的「为中点」多一个「的」，匹配不上，
  //   于是落到 conic_props 去答离心率，还报 ok:true。修的是 when，不是 handler。
  '已知椭圆x^2/4+y^2/3=1的弦AB的中点为(1,1)，求直线AB的方程',
  '已知双曲线x^2/4-y^2=1，弦AB中点为(2,1)，求直线AB的方程',
];
/* 有意修复：old 把「弦AB的中点为」当成椭圆性质题，答离心率。 */
const EXPECT_FIX = [
  '已知椭圆x^2/4+y^2/3=1的弦AB的中点为(1,1)，求直线AB的方程',
  '已知双曲线x^2/4-y^2=1，弦AB中点为(2,1)，求直线AB的方程',
];

let bad=0, fixed=0;
for (const q of QS) {
  const a = OLDM.askConic(q), b = NEWM.askConic(q);
  const sa = JSON.stringify(a), sb = JSON.stringify(b);
  if (sa === sb) { console.log('same:', q, '→', ((b&&(b.text||b.reason))||'null').slice(0,50)); continue; }
  if (EXPECT_FIX.includes(q) && b && b.ok && b.kind === '中点弦' && a && a.kind !== '中点弦') {
    fixed++;
    console.log('有意修:', q);
    console.log('   old kind:', a.kind, '→', String(a.text || a.reason).slice(0, 60));
    console.log('   new kind:', b.kind, '→', String(b.text || '').slice(0, 60));
    continue;
  }
  bad++; console.log('DIFF:', q); console.log('  old:', (sa||'').slice(0,200)); console.log('  new:', (sb||'').slice(0,200));
}
console.log(bad===0 ? `无意外差异 ✓（有意修复 ${fixed} 条，其余全一致）` : `意外差异 ${bad} 条`);
