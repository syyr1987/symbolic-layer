/** 坐标板块端到端：题面进，答案出。
 *
 *  和 _t_coord / _t_coord2 的区别：那两个是**引擎级**探针 —— 手动塞
 *  coord(...) 事实，手动调 forwardOnce，验的是义原和守卫本身。
 *  这个是**题面级**：给一句中文，看 tryCoord 认不认得出坐标、认不认得出
 *  要求什么、推不推得出来。
 *
 *  为什么必须分开测：25.6 那个坑就是这么漏的 ——
 *  lawsFrom 没往外传 when，引擎级探针全绿（它自己读 sememes.json），
 *  产品路径上的守卫却完全失效。两层各测一遍，才挡得住这类断层。
 */

import fs from 'fs';
import { tryCoord } from './school_coord.js';

const J = JSON.parse(fs.readFileSync(new URL('./core/sememes.json', import.meta.url), 'utf8'));
void J; // 只为确认义原文件在，坐标板块自己会读

let pass = 0, fail = 0;
function ck(tag, cond, extra = '') {
  if (cond) { pass++; console.log(`  ✓ ${tag}`); }
  else { fail++; console.log(`  ✗ ${tag}${extra ? ' —— ' + extra : ''}`); }
}

const CASES = [
  // 距离
  { q: '已知A(0,0)，B(3,4)，求AB的长', ok: true, val: '5' },
  // 小数坐标进精确域就规范成分数：0.5 存 1/2，印出来也是 1/2（field.str 的口径）。
  //   不是 0.5 —— 精确域里没有小数，这是设计不是丢精度。
  { q: '已知A(0,0)，B(0.5,0)，求AB的长', ok: true, val: '1/2', tag: '小数坐标→分数' },
  { q: '已知A(1,2)，B(4,6)，求AB的长度', ok: true, val: '5', tag: '非原点' },
  // 面积
  { q: '已知A(0,0)，B(3,0)，C(0,4)，求三角形ABC的面积', ok: true, val: '6' },
  { q: '已知A(0,0)，B(1,0)，C(0,1)，求三角形ABC的面积', ok: true, val: '1/2', tag: '分数面积' },
  { q: '已知A(0,0)，B(2,0)，C(0,sqrt(3))，求三角形ABC的面积', ok: true, val: 'sqrt(3)', tag: '根式坐标' },
  // 角
  { q: '已知A(0,0)，B(1,0)，C(0,1)，求∠BAC', ok: true, val: '90' },
  { q: '已知A(0,0)，B(1,0)，C(0.5,sqrt(3)/2)，求∠BAC', ok: true, val: '60', tag: '根式角' },
  // 平行
  { q: '已知A(0,0)，B(1,1)，C(0,2)，D(1,3)，求证AB∥CD', ok: true },
  { q: '已知A(0,0)，B(0,1)，C(1,0)，D(1,2)，求证AB∥CD', ok: true, tag: '两条竖直线平行' },
  // 垂直
  { q: '已知A(0,0)，B(1,0)，C(1,1)，求证AB⊥BC', ok: true, tag: '垂直于竖直线（斜率版做不到）' },
  { q: '已知A(0,0)，B(3,0)，C(0,4)，求证AB⊥AC', ok: true, tag: '坐标轴垂直' },
  // 共线
  { q: '已知A(0,0)，B(1,1)，C(2,2)，求证A、B、C三点共线', ok: true },
  { q: '已知A(0,0)，B(1,2)，C(2,5)，求证A、B、C三点共线', ok: false, tag: '不共线不推' },
  // ── 建系：题面只给图形，坐标自己造 ──
  { q: '正方形ABCD的边长为2，以A为原点、AB为x轴建系，求C的坐标', ok: true, tag: '建系·正方形求顶点', xy: ['2', '2'] },
  { q: '正方形ABCD的边长为2，以A为原点、AB为x轴建系，求AC的长', ok: true, val: '2sqrt(2)', tag: '建系·对角线（根式还原）' },
  { q: '正方形ABCD的边长为2，以A为原点、AB为x轴建系，求三角形ABC的面积', ok: true, val: '2', tag: '建系·半个正方形面积' },
  { q: '等边三角形ABC的边长为2，以A为原点、AB为x轴建系，求C的坐标', ok: true, tag: '建系·等边三角形顶点', xy: ['1', 'sqrt(3)'] },
  { q: '等边三角形ABC的边长为2，以A为原点、AB为x轴建系，求∠BAC', ok: true, val: '60', tag: '建系·等边三角形内角' },
  { q: '矩形ABCD中AB=3，AD=4，以A为原点、AB为x轴建系，求BD的长', ok: true, val: '5', tag: '建系·矩形对角线' },
  { q: '正方形ABCD的边长为2，求C的坐标', ok: true, tag: '建系·没说建系也建', xy: ['2', '2'] },
  { q: '正方形ABCD，求C的坐标', ok: false, tag: '建系·缺边长要报缺' },
  // 建系认不出目标时交回下游，不许挡路
  { q: '正方形ABCD的边长为2，求它的面积', coord: false, tag: '建系·问法没覆盖就交回下游' },

  // 不该被认成坐标题
  { q: '已知a10=19，求以a10为半径的圆的面积', coord: false },
  { q: '已知正方体ABCD-A1B1C1D1的棱长为2，求体积', coord: false, tag: '立体题不抢' },
];

console.log('坐标板块端到端');
for (const c of CASES) {
  let r;
  try { r = tryCoord(c.q); }
  catch (e) { ck(c.tag || c.q, false, 'THROW ' + e.message); continue; }

  if (c.coord === false) {
    ck(c.tag || c.q, r === null, '不该认成坐标题，却返回了 ' + JSON.stringify(r && r.text));
    continue;
  }
  if (c.ok === false) {
    ck(c.tag || c.q, r && r.ok === false, '期望推不出来');
    continue;
  }
  if (c.xy) {
    // 坐标题：bind 里是 x、y 两个键，不是单个 value。
    // 贪婪取到最后一个右括号 —— 坐标里可能有 sqrt(3)，非贪婪会在 sqrt 的右括号处断。
    const m = r && r.ok ? /\(([^,]+),\s*(.+)\)\s*$/.exec(r.text || '') : null;
    ck(`${c.tag || c.q} = (${c.xy.join(', ')})`,
       !!m && m[1].trim() === c.xy[0] && m[2].trim() === c.xy[1],
       r ? (r.ok ? '得 ' + r.text : r.reason) : 'null');
    continue;
  }
  // 比 text 尾巴不比 value —— 长度可能是根式（2sqrt(2)），value 那边是浮点。
  //   text 是给人看的那个数，测试就该比那个。
  const got = r && r.ok ? String(r.text || '').split('：').pop().replace(/°$/, '') : '';
  ck(`${c.tag || c.q}${c.val ? ' = ' + c.val : ''}`, r && r.ok && (!c.val || got === c.val),
     r ? (r.ok ? '得 ' + got : r.reason) : 'null');
}

console.log(`\n坐标板块端到端：${pass}/${pass + fail}`);
process.exit(fail ? 1 : 0);
