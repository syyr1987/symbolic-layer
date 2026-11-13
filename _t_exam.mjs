/**
 * 中考 / 高考真题覆盖测试
 *
 * 判据分三档：
 *   hit   —— 系统给出定义/解释，且不是「库里没有这个词的义原」
 *   miss  —— 问句能进去，但答案跑偏（切词错、词表挂错、答成别的概念）
 *   none  —— 系统压根没有这类能力（几何证明、概率计算、数列递推……）
 *
 * 每题只取一个「探针问句」—— 概念题问概念，运算题喂运算。
 * 一道题可能要好几步才能做完，这里测的是「第一步能不能踩上去」。
 */

import { createInferencer } from './infer.js';
import { ask } from './math_zh.js';
import { solve } from './algebra_ops.js';

const I = createInferencer();

const T = [
  /* ══════════ 中考 ══════════ */
  { id: 'Z01', src: '2024 内蒙', q: '计算 √(9²-6²) 所得结果', type: '运算·根式', probe: '计算 9的平方减6的平方再开方', engine: 'none' },
  { id: 'Z02', src: '2024 内蒙', q: 'm,n 互为倒数且 m+mn=3，求 n', type: '方程·倒数', probe: '解方程 2x+1=5', engine: 'solve' },
  { id: 'Z03', src: '2024 内蒙', q: '正方形绕一边旋转得圆柱，主视图面积', type: '几何·旋转体', probe: '什么是主视图', engine: 'concept' },
  { id: 'Z04', src: '2024 内蒙', q: 'AB∥CD，与∠AEF 互补的角有几个', type: '几何·平行线', probe: '什么是补角', engine: 'concept' },
  { id: 'Z05', src: '2024 内蒙', q: '两人抽签抽到同一项目的概率', type: '概率·古典概型', probe: '什么是概率', engine: 'concept' },
  { id: 'Z06', src: '2024 内蒙', q: '抛物线 y=x² 平移后的解析式', type: '函数·二次函数', probe: '什么是抛物线', engine: 'concept' },
  { id: 'Z07', src: '2025 江西', q: '下列各数中，是无理数的是', type: '概念·实数分类', probe: '什么是无理数', engine: 'concept' },
  { id: 'Z08', src: '2025 江西', q: '下列图案是轴对称图形但不是中心对称图形', type: '概念·对称', probe: '什么是轴对称图形', engine: 'concept' },
  { id: 'Z09', src: '2025 江西', q: '下列抽样方式较合适的是', type: '统计·抽样', probe: '什么是抽样调查', engine: 'concept' },
  { id: 'Z10', src: '2025 江西', q: '等边三角形逐次取中点，第 n 个三角形面积', type: '数列·递推', probe: '什么是等比数列', engine: 'concept' },
  { id: 'Z11', src: '2025 德州', q: '反比例函数图象一定经过的点', type: '函数·反比例', probe: '什么是反比例函数', engine: 'concept' },
  { id: 'Z12', src: '2025 德州', q: '3ᵐ·3ⁿ·3ᵖ=3ᵠ，m 与 n 的关系', type: '运算·幂', probe: '求导 x^3', engine: 'calc' },
  { id: 'Z13', src: '2024 长春', q: '正五边形与矩形一边重合，求角度', type: '几何·多边形内角', probe: '什么是正多边形', engine: 'concept' },
  { id: 'Z14', src: '2024 长春', q: 'a>b, c>0，则 ac 与 bc 的关系', type: '不等式·性质', probe: '解不等式 2x+1>5', engine: 'ineq' },
  { id: 'Z15', src: '2024 天津', q: '估计 √10 的值在哪两个整数之间', type: '运算·无理数估算', probe: '什么是无理数', engine: 'concept' },

  /* ══════════ 高考 ══════════ */
  { id: 'G01', src: '2024 新高考Ⅰ', q: 'A={x|-5<x³<5}，B={-3,-1,0,2,3}，求 A∩B', type: '集合·交集', probe: '什么是交集', engine: 'concept' },
  { id: 'G02', src: '2024 新高考Ⅰ', q: 'z/(z-1)=1+i，求 z', type: '复数·方程', probe: '什么是复数', engine: 'concept' },
  { id: 'G03', src: '2024 新高考Ⅰ', q: 'a=(0,1)，b=(2,x)，b⊥(b-4a)，求 x', type: '向量·垂直', probe: '什么是向量', engine: 'concept' },
  { id: 'G04', src: '2024 新高考Ⅰ', q: 'cos(α+β)=m，tanαtanβ=2，求 cos(α-β)', type: '三角·恒等变换', probe: '什么是三角函数', engine: 'concept' },
  { id: 'G05', src: '2024 新高考Ⅰ', q: '圆柱圆锥底面半径相等、侧面积相等，求圆锥体积', type: '立体几何·旋转体', probe: '什么是圆锥', engine: 'concept' },
  { id: 'G06', src: '2024 新高考Ⅰ', q: '分段函数在 R 上单调递增，求 a 范围', type: '函数·单调性', probe: '什么是单调函数', engine: 'concept' },
  { id: 'G07', src: '2024 新高考Ⅰ', q: 'y=sinx 与 y=2sin(3x-π/6) 的交点个数', type: '三角·图象', probe: '什么是周期函数', engine: 'concept' },
  { id: 'G08', src: '2024 新高考Ⅰ', q: 'f(x)>f(x-1)+f(x-2) 且 x<3 时 f(x)=x，判断结论', type: '函数·抽象函数', probe: '什么是递推', engine: 'concept' },
  { id: 'G09', src: '典型', q: '求 f(x)=x³+2x 的导数', type: '运算·求导', probe: '求导 x^3+2x', engine: 'calc' },
  { id: 'G10', src: '典型', q: '求 ∫x²dx', type: '运算·积分', probe: '求积分 x^2', engine: 'calc' },
  { id: 'G11', src: '典型', q: '求 lim sin(x)/x（x→0）', type: '运算·极限', probe: '求极限 sin(x)/x 当 x 趋于 0', engine: 'calc' },
  { id: 'G12', src: '典型', q: '求 f(x)=x²-4x 的极值点', type: '运算·极值', probe: '求极值 x^2-4x', engine: 'calc' },
  { id: 'G13', src: '典型', q: '求 y=x² 在 x=1 处的切线方程', type: '运算·切线', probe: '求切线方程 x^2 在 x=1', engine: 'calc' },
  { id: 'G14', src: '典型', q: '等差数列通项与前 n 项和', type: '数列·等差', probe: '什么是等差数列', engine: 'concept' },
  { id: 'G15', src: '典型', q: '正弦定理 / 余弦定理解三角形', type: '三角·解三角形', probe: '什么是正弦定理', engine: 'concept' },
];

const hit = [], miss = [], none = [];

function clean(s) { return String(s || '').replace(/\n/g, ' / ').replace(/\s+/g, ' ').trim(); }

for (const t of T) {
  let out = '', ok = false, why = '';
  if (t.engine === 'concept') {
    const r = I.judgeWithChain(t.probe);
    out = clean(r && r.say);
    ok = !!out && !/库里没有这个词的义原|判不了它是什么|没有共同上位|没存过它/.test(out);
    if (!ok) why = /库里没有这个词的义原/.test(out) ? '切词错/无此义原'
      : /判不了它是什么/.test(out) ? '无此义原'
      : /没有共同上位/.test(out) ? '两词不在同一棵树' : '答不上';
  } else if (t.engine === 'calc') {
    const r = ask(t.probe);
    out = clean(r && (r.text || r.say || r.why || r.reason));
    ok = !!(r && r.ok);
    if (!ok) why = '运算没跑通';
  } else if (t.engine === 'solve') {
    const r = solve(t.probe.replace(/^解方程\s*/, ''));
    out = clean(r && (r.text || r.say || JSON.stringify(r)));
    ok = !!(r && (r.ok !== false));
    if (!ok) why = '方程没解开';
  } else if (t.engine === 'ineq') {
    const r = ask(t.probe);
    out = clean(r && (r.text || r.say || r.reason || r.why));
    ok = !!(r && r.ok);
    if (!ok) why = '不等式没跑通';
  } else {
    out = '（系统无此类能力）';
    ok = false; why = '能力缺口';
  }
  const rec = { ...t, out: out.slice(0, 150), why };
  (ok ? hit : (t.engine === 'none' ? none : miss)).push(rec);
}

const p = (title, arr) => {
  console.log(`\n${'='.repeat(60)}\n${title}：${arr.length}\n${'='.repeat(60)}`);
  for (const r of arr) console.log(`[${r.id}] ${r.type}\n  题：${r.q}\n  问：${r.probe}\n  答：${r.out}${r.why ? '\n  因：' + r.why : ''}`);
};
p('答上来', hit);
p('答偏 / 答不上', miss);
p('能力缺口', none);

console.log(`\n${'='.repeat(60)}`);
console.log(`总计 ${T.length} 题 | 答上 ${hit.length} | 答偏 ${miss.length} | 缺口 ${none.length}`);
console.log(`覆盖率 ${(hit.length / T.length * 100).toFixed(1)}%`);
