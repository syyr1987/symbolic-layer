/**
 * bio/trace_test.mjs —— 因果追溯引擎的固化用例
 *
 * 每个断言对应一句教材原文。跑通 = 这五句话都能从义原层推出来，
 * 而不是预先写好的答案。
 *
 * 为什么要有「反事实」这一组：
 *   追溯链如果只能回答「为什么不能」，它就只是个解释器。
 *   能回答「补上这一环够不够」，才说明它真的理解了链的结构。
 */

import {
  trace, falsify, necessity, whatIfMissing, chainText,
  DEMAND, BEHAVES, SLOT,
} from './trace.mjs';

let pass = 0, fail = 0;
const eq = (name, got, want) => {
  const g = JSON.stringify(got), w = JSON.stringify(want);
  if (g === w) { pass++; console.log(`  ✓ ${name}`); }
  else { fail++; console.log(`  ✗ ${name}\n      得到 ${g}\n      期望 ${w}`); }
};
const ok = (name, cond, detail = '') => {
  if (cond) { pass++; console.log(`  ✓ ${name}`); }
  else { fail++; console.log(`  ✗ ${name} ${detail}`); }
};

console.log('\n── 一、骨本身不能运动（八上p.46）──');
{
  const t = trace('body:骨', '主动位移');
  eq('判为不能做', t.verdict, 'deny');
  eq('缺力源和传递', t.gaps.map(g => g.cap).sort(), ['L-contract', 'L-transmit']);
  ok('有支点能力', t.rows.find(r => r.cap === 'L-pivot').ok === true);
  ok('覆盖 1/3', t.cover.have === 1 && t.cover.total === 3);
}

console.log('\n── 二、运动系统能产生运动（八上p.45~46）──');
{
  const t = trace('body:运动系统', '主动位移', { scope: 'system' });
  eq('判为能做', t.verdict, 'affirm');
  eq('力源由骨骼肌承担', t.rows.find(r => r.cap === 'L-contract').by, '骨骼肌');
  eq('传递由肌腱承担', t.rows.find(r => r.cap === 'L-transmit').by, '肌腱');
  eq('支点由骨承担', t.rows.find(r => r.cap === 'L-pivot').by, '骨');
}

console.log('\n── 三、同一块骨，两个答案不矛盾 ──');
{
  const self = trace('body:骨', '主动位移');
  const sys = trace('body:运动系统', '主动位移', { scope: 'system' });
  ok('骨自己不能动', self.verdict === 'deny');
  ok('但它承担了系统里的支点', sys.rows.find(r => r.cap === 'L-pivot').by === '骨');
}

console.log('\n── 四、骨骼肌、心肌都能收缩（八上p.46 / 七下p.60）──');
{
  eq('骨骼肌', trace('body:骨骼肌', '自身收缩').verdict, 'affirm');
  eq('心脏', trace('body:心脏', '自身收缩').verdict, 'affirm');
  eq('肌腱不能收缩', trace('body:肌腱', '自身收缩').verdict, 'deny');
  eq('骨不能收缩', trace('body:骨', '自身收缩').verdict, 'deny');
}

console.log('\n── 五、心脏「不停」跳：法则没建，必须报疑 ──');
{
  const t = trace('body:心脏', '自主节律收缩');
  eq('判为判不了', t.verdict, 'doubt');
  ok('不是 deny', t.verdict !== 'deny');
  ok('指出缺的是法则不是能力', /法则未建/.test(t.reason));
  const f = falsify('自主节律收缩');
  ok('整条链报不完整', f.chainBroken === true);
  eq('缺的法则', f.missingLaws, ['L-rhythm']);
  ok('不对单个实体下判断', f.yes.length === 0 && f.no.length === 0);
}

console.log('\n── 六、反事实：补上力源还差什么 ──');
{
  const r = whatIfMissing('body:骨', '主动位移', 'L-contract');
  eq('补上收缩后仍缺传递', r.remainingGaps, ['L-transmit']);
  ok('结论是单补不够', /不足以/.test(r.reason));
}

console.log('\n── 七、五个已建链现象，反例检验全部通过 ──');
{
  for (const p of Object.keys(DEMAND)) {
    if (!BEHAVES[p]) continue;
    const f = falsify(p);
    if (f.chainBroken) { console.log(`  - ${p} 链不完整（预期，L-rhythm 未建）`); continue; }
    ok(`${p}：无反例`, f.ok,
      `反例A ${f.counterA.length} / 反例B ${f.counterB.length} / 判不了 ${f.unknown.length}`);
  }
}

console.log('\n── 八、必要性：槽位替代者 ──');
{
  const n1 = necessity('主动位移', 'L-contract');
  ok('力源槽位目前无替代', n1.necessary === true && n1.alts.length === 0);
  ok('每个槽位都有登记', Object.keys(SLOT).every(k => Array.isArray(SLOT[k]) && SLOT[k].length));
}

console.log('\n── 九、可读链输出 ──');
{
  const s = chainText('body:骨', '主动位移');
  ok('含断点标记', /✗ 力源/.test(s) && /✗ 传递/.test(s));
  ok('含承担者标记', /✓ 支点/.test(s));
  ok('结论明确', /结论：不能做/.test(s));
}

console.log(`\n结果：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
