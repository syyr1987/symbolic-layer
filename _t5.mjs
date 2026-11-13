import fs from 'fs';
import { trySchool, setSchoolSememes } from './school.js';
import { ask as askMath } from './math_zh.js';
const sl = JSON.parse(fs.readFileSync('./core/sememes.json','utf8'));
setSchoolSememes(sl.entries);
const qs = [
 '求集合A={1,2,3}与B={2,3,4}的交集',
 '求集合A={1,2,3}与B={2,3,4}的并集',
 '同时抛两枚硬币，求恰有一枚正面的概率',
 '从1,2,3,4,5中任取2个数，求两数之和为偶数的概率',
 '甲乙两人独立解一道题，概率分别为0.6和0.5，求至少一人解出的概率',
 '袋中有2个红球3个白球，有放回地取2次，求两次都是红球的概率',
 '求复数(1+i)/(1-i)',
 '求 x^3-3x 的单调区间',
 '求 1/(x-1) 的定义域',
 '求函数y=x^2-2x+3的最小值',
];
for (const q of qs) {
  let r=null; try{r=trySchool(q);}catch(e){r={err:e.message}}
  if (!r) { try{const a=askMath(q); r = typeof a==='string'?{ok:true,text:a}:a;}catch(e){} }
  console.log(q,'\n  →', r? (r.ok===false?'[缺]'+r.reason:r.text||r).toString().slice(0,150):'null');
}
