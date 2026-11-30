/**
 * 跨领域索引 —— 物理和数学在哪一处接上
 *
 * 测四件事：
 *   ① 数学内部跨分科：一个概念能不能同时报出两科（切线 → 几何 + 分析）
 *   ② 不专属任何一科：基础对象该说「各科共用」，不该硬归（数）
 *   ③ 不是数学概念：问分科问不到时，说「不在分科表里」，不许说「它不是分支」
 *   ④ 物理 ↔ 数学：接点表两头都能走，且 why 说得清为什么能接上
 *
 * 第 ③ 条是重点。改之前它答「不对，简谐运动不是分支」——
 * 把「查不到它的分科」说成了「它不是分支」，前者是知识边界，后者是分类判断，
 * 两句话不是一回事。自信的错答比不知道更糟。
 */

import { createInferencer } from './infer.js';

const INF = createInferencer();
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log(`  ✓ ${name}`); }
  else { fail++; console.log(`  ✗ ${name}${extra !== undefined ? `  → ${JSON.stringify(extra)}` : ''}`); }
}
function sec(t) { console.log(`\n── ${t} ──`); }
const ask = q => { try { return INF.judgeWithChain(q); } catch (e) { return { err: e.message }; } };

/* ═════ 一、数学内部跨分科 ═════ */
sec('一、一个概念同时站两科');
{
  const r = ask('切线属于哪个数学分支');
  ok('切线 → 几何', r && r.pred === 'branch' && /属于几何/.test(r.say), r && r.say);
  ok('切线 另有说法归数学分析', /另有说法归数学分析/.test(r.say), r && r.say);

  const r2 = ask('实数属于哪个数学分支');
  ok('实数 → 数学分析', /属于数学分析/.test(r2.say), r2 && r2.say);
  ok('实数 另有说法归数论', /另有说法归数论/.test(r2.say), r2 && r2.say);

  const r3 = ask('对数属于哪个数学分支');
  ok('对数 → 代数', /属于代数/.test(r3.say), r3 && r3.say);
  ok('对数 另有说法归数学分析', /另有说法归数学分析/.test(r3.say), r3 && r3.say);
}

/* ═════ 二、不专属任何一科 ═════ */
sec('二、基础对象不硬归');
{
  const r = ask('数属于哪个数学分支');
  ok('数 → 不属于任何单一分科', /不属于任何单一分科/.test(r.say), r && r.say);
  ok('数 说清了为什么', /数论研究整数|削足适履/.test(r.say), r && r.say);
}

/* ═════ 三、问分科问不到时，不许错答 ═════ */
sec('三、不是数学概念要说清楚');
{
  const r = ask('简谐运动属于哪个数学分支');
  ok('简谐运动 → 不在分科表里', r && r.ok === null && /不在数学分科表里/.test(r.say), r && r.say);
  ok('简谐运动 不许说「不是分支」', !/不是分支/.test(r.say), r && r.say);

  const r2 = ask('向心加速度属于哪个数学分支');
  ok('向心加速度 → 不在分科表里', /不在数学分科表里/.test(r2.say), r2 && r2.say);
  ok('向心加速度 不许说「不是分支」', !/不是分支/.test(r2.say), r2 && r2.say);
}

/* ═════ 四、同名多义原 ═════ */
sec('四、同名多义原要走通的那条链');
{
  const r = ask('勾股定理属于哪个数学分支');
  ok('勾股定理 → 几何', r && r.ok === true && /属于几何/.test(r.say), r && r.say);
  ok('勾股定理 路径是三角形那条', /三角形/.test(r.say), r && r.say);
  ok('勾股定理 不重复报同一科', !/另有说法归几何/.test(r.say), r && r.say);

  const r2 = ask('极限属于哪个数学分支');
  ok('极限 → 数学分析', /属于数学分析/.test(r2.say), r2 && r2.say);
  const r3 = ask('导数属于哪个数学分支');
  ok('导数 → 数学分析', /属于数学分析/.test(r3.say), r3 && r3.say);
}

/* ═════ 五、物理 → 数学 ═════ */
sec('五、物理用到什么数学');
{
  const r = ask('简谐运动用到什么数学');
  ok('简谐运动 → cross', r && r.pred === 'cross' && r.ok === true, r && r.pred);
  ok('简谐运动 报出余弦', /余弦/.test(r.say), r && r.say);
  ok('简谐运动 报出微分方程', /微分方程/.test(r.say), r && r.say);
  ok('简谐运动 说清是「数学来解」不是「属于」', /数学来解/.test(r.say), r && r.say);
  ok('简谐运动 带出处', /出处：phys_shm/.test(r.say), r && r.say);

  const r2 = ask('平抛运动和数学有什么关系');
  ok('平抛 → 抛物线', /抛物线/.test(r2.say), r2 && r2.say);
  ok('平抛 → 说清消参这一步', /消参|消 t|换成 x/.test(r2.say), r2 && r2.say);

  const r3 = ask('单摆用到什么数学');
  ok('单摆 → 圆周率', /圆周率/.test(r3.say), r3 && r3.say);
  ok('单摆 → 说清 2π 来自转一圈', /转一圈/.test(r3.say), r3 && r3.say);

  const r4 = ask('斜面用到什么数学');
  ok('斜面 → 三角函数', /三角函数/.test(r4.say), r4 && r4.say);
  ok('斜面 → 说清投影', /投影/.test(r4.say), r4 && r4.say);
}

/* ═════ 六、反向：数学被物理用在哪 ═════ */
sec('六、数学在物理里的位置');
{
  const r = ask('余弦和物理有什么关系');
  ok('余弦 → 简谐运动', r && r.pred === 'cross' && /简谐运动/.test(r.say), r && r.say);
  ok('余弦 说的是「在物理里的接点」', /在物理里的接点/.test(r.say), r && r.say);

  const r2 = ask('抛物线在物理里怎么用');
  ok('抛物线 → 平抛运动', r2 && r2.pred === 'cross' && /平抛运动/.test(r2.say), r2 && r2.say);
}

/* ═════ 七、跨领域同一性 ═════ */
sec('七、A 的轨迹是 B');
{
  const r = ask('平抛运动的轨迹是抛物线');
  ok('平抛轨迹是抛物线 → 对', r && r.ok === true, r && r.say);
  ok('说清为什么不是分类', /消参|二次式/.test(r.say), r && r.say);
  ok('不再说「轨迹是信息」', !/轨迹是信息/.test(r.say), r && r.say);
}

/* ═════ 八、不该被截走的句子 ═════ */
sec('八、不越界');
{
  const r = ask('财产属于国家');
  ok('「财产属于国家」不被归属问句截走', !r || !/分科|分支/.test(String(r.say)), r && r.say);
}

console.log(`\n${'─'.repeat(46)}`);
console.log(`  跨领域索引：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
