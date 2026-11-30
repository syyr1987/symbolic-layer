/* 七下第七章（人类活动对生物圈的影响）开放问答验收
   判据：每道题必须落到指定分支，且答案里必须出现该题的核心判据词。
   只看「能答」不算过——答成别的章的知识点就是串台，必须报错。 */
import { answerOpen } from './bio/open_qa.mjs';

const CASES = [
  { q: '为什么酸雨的判据是 pH 小于 5.6 而不是 7？',
    type: 'why', must: ['5.6', '酸'], not: ['酶', '体重'] },
  { q: '为什么正常雨水pH不到7却不是酸雨？',
    type: 'why', must: ['5.6', '正常雨水'], not: ['酶', '体重'] },
  { q: '为什么说温室效应不是污染？',
    type: 'why', must: ['温室效应', '稳定'], not: ['植被', '体重'] },
  { q: '为什么澳洲野兔会泛滥成灾？',
    type: 'scene', must: ['天敌', '繁殖'], not: ['花粉', '肾单位'] },
  { q: '为什么地中海实蝇没有侵入我国？',
    type: 'why', must: ['地中海实蝇', '禁止'], not: ['植被', '森林覆盖率'] },
  { q: '为什么水华会造成鱼虾死亡？',
    type: 'why', must: ['缺氧', '氧'], not: ['体重', '约占'] },
  { q: '为什么薇甘菊能把本地植物压死？',
    type: 'why', must: ['薇甘菊', '阳光'], not: ['没有系统', '器官'] },
  { q: '为什么退耕还林还草不能一律种乔木？',
    type: 'why', must: ['宜草则草', '乔'], not: ['花粉', '肾单位'] },
  { q: '为什么纸质贺卡不如电子贺卡环保？',
    type: 'why', must: ['木材', '电子贺卡'], not: ['肺泡', '血红蛋白'] },
  { q: '为什么生物入侵不受国界限制？',
    type: 'why', must: ['生物入侵', '定义'], not: ['肺泡', '血红蛋白'] },
  { q: '为什么垃圾分类既保护环境又能回收资源？',
    type: 'scene', must: ['可回收', '分类'], not: ['花粉', '肾单位'] },
  { q: '为什么控制酸雨的根本措施是减少排放而不是植树造林？',
    type: 'why', must: ['净化装置', '排放'], not: ['肺泡', '血红蛋白'] },
  { q: '为什么人口增长会带来资源和环境问题？',
    type: 'why', must: ['人口', '资源'], not: ['花粉', '肾单位'] },
  { q: '为什么重金属最终会危害到人？',
    type: 'why', must: ['食物链', '重金属'], not: ['体重', '约占'] },
  { q: '为什么模拟酸雨实验要设对照组？',
    type: 'why', must: ['对照', '清水'], not: ['花粉', '肾单位'] },
];

let pass = 0, fail = 0;
for (const c of CASES) {
  const r = answerOpen(c.q);
  const ans = String(r.ans || '');
  const errs = [];
  if (r.type !== c.type) errs.push(`分支 ${r.type} ≠ ${c.type}`);
  for (const m of c.must) if (!ans.includes(m)) errs.push(`缺「${m}」`);
  for (const n of c.not || []) if (ans.includes(n)) errs.push(`串台「${n}」`);
  if (errs.length) {
    fail++;
    console.log(`✘ ${c.q}`);
    console.log(`   ${errs.join('；')}`);
    console.log(`   实答：${ans.slice(0, 120).replace(/\n/g, ' ')}`);
  } else {
    pass++;
    console.log(`✔ ${c.q}`);
  }
}
console.log(`\n共 ${CASES.length} 题：对 ${pass}，错 ${fail}，通过率 ${(pass / CASES.length * 100).toFixed(1)}%`);
if (fail) process.exitCode = 1;
