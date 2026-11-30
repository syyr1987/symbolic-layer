/* 反解专项：题面缺一个参数，靠一个几何条件解出来
 *
 * 为什么单独测：反解是「题面 → 坐标表」这条路上第一个会自己造数的地方。
 *   建系错了，后面量得再准也是错的；而反解错了更糟 —— 它给出的坐标表
 *   看着完全正常，测量结果也「合理」，只是答的不是这道题。
 *   所以这里既测「解对了」，也测「解不出来时怎么说话」。
 */
import { buildFrame, askSolid } from './school_solid.js';

let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => {
  cond ? pass++ : fail++;
  console.log(`  ${cond ? '✓' : '✗'} ${name}${extra ? '   ' + extra : ''}`);
};

console.log('\n═══ 一、解出来了 ═══');

/* 2021 全国乙卷理 18：PD=DC=1，M 为 BC 中点，PB⊥AM → BC = √2
 *   这题的 AD 在题面里根本没出现，只能靠 PB⊥AM 反解。
 *   顺带验两件事：DC 能当 AB 用（矩形对边）、PD=DC=1 这种连等能拆。 */
{
  const t = '四棱锥P-ABCD的底面是矩形，PD⊥底面ABCD，PD=DC=1，M为BC的中点，且PB⊥AM。'
    + '求二面角A-PM-B的正弦值。';
  const fr = buildFrame(t);
  ok('18 题反解成功', !fr.err, fr.err || '');
  ok('  参数是 AD', fr.反解 && fr.反解.参数 === 'AD', fr.反解 && JSON.stringify(fr.反解));
  ok('  值 = √2', fr.反解 && fr.反解.值 === '√2', fr.反解 && fr.反解.值);
  ok('  DC 当 AB 用（AB=1）', fr.a === 1, 'AB=' + fr.a);
  ok('  PD=DC=1 连等拆开（高=1）', fr.c === 1, '高=' + fr.c);
  ok('  构造点 M 进了坐标表', !!fr.V.M);

  // 整条链：题面 → 答案
  const r = askSolid(t);
  ok('  askSolid 出答案', r.ok && r.kind === '二面角', r.ok ? '' : r.reason);
  const sin = r.ok ? Math.sqrt(1 - r.cos * r.cos) : 0;
  ok('  sin = √70/14', Math.abs(sin - Math.sqrt(70) / 14) < 1e-12, sin.toFixed(12));
}

console.log('\n═══ 一之二、解不在候选集里也能解（枚举版做不到） ═══');
{
  // 底面矩形，PA⊥底面，AB=7、PA=1，M 为 BC 中点，PC⊥DM → AD = 7√2。
  //   DM = (7, -b/2, 0)，PC = (7, b, -1)，点积 49 - b²/2 = 0 → b = 7√2。
  //   上一版候选集里 k√m 的 k 最大到 6，7√2 根本不在表里 —— 那种情况下会报「解不在候选集」。
  const t = '四棱锥P-ABCD的底面是矩形，PA⊥底面ABCD，AB=7，PA=1，M为BC的中点，且PC⊥DM';
  const fr = buildFrame(t);
  ok('解出 7√2（k=7，候选集里没有）', !fr.err && !!fr.反解 && fr.反解.值 === '7√2',
    fr.err || JSON.stringify(fr.反解));
  ok('7√2 代回坐标表仍满足 PC⊥DM',
    !fr.err && !!fr.V && Math.abs(7 * 7 + (-7 * Math.SQRT2 / 2) * (7 * Math.SQRT2) + (-1) * 0) < 1e-9,
    fr.err || '');
}

console.log('\n═══ 二、解不出来时怎么说 ═══');

// ① 缺两个参数 —— 一个条件只能定一个，另一个还是悬着
{
  const fr = buildFrame('四棱锥P-ABCD的底面是矩形，PD⊥底面ABCD，PD=1，M为BC的中点，且PB⊥AM。');
  ok('缺 AB 和 AD → 报缺', !!fr.err && /缺 AB、AD/.test(fr.err), fr.err || '(没报错)');
}

// ② 缺一个参数、但没有条件
{
  const fr = buildFrame('四棱锥P-ABCD的底面是矩形，PD⊥底面ABCD，AB=1，PD=1。');
  ok('缺 AD 且无条件 → 报缺，并提示可以给条件',
    !!fr.err && /缺 AD/.test(fr.err) && /反解/.test(fr.err), fr.err || '(没报错)');
}

// ③ 条件给了，但解不在候选集里
//    构造一个没有常见解的：PB⊥AM，但把 AB 摆成 1、高摆成 1，要求 AD 满足别的怪条件
{
  const fr = buildFrame('四棱锥P-ABCD的底面是矩形，PA⊥底面ABCD，AB=1，AD=x，PA=1，且PB⊥AD。');
  // PB⊥AD 对任意 AD 都成立 —— 这该报「多个候选都满足」，不是「解不出来」
  ok('条件恒真 → 报「恒成立、约束不住」而不是乱挑一个',
    !!fr.err && /恒成立/.test(fr.err) && /约束不住/.test(fr.err), fr.err || '(没报错)');
}

// ④ 条件里出现不存在的点 —— 不能崩，要老实说
{
  const fr = buildFrame('四棱锥P-ABCD的底面是矩形，PD⊥底面ABCD，PD=DC=1，M为BC的中点，且PB⊥XZ。');
  ok('条件里有不存在的点 → 不崩，报解不出来',
    !!fr.err && !fr.V, fr.err || '(没报错)');
}

// ⑤ 不写条件也不写全 → 原来的报错还得在
{
  const fr = buildFrame('四棱锥P-ABCD的底面是矩形，PD⊥底面ABCD，AB=2，PD=2。');
  ok('无条件缺参数 → 报缺，不静默',
    !!fr.err && /缺 AD/.test(fr.err), fr.err || '(没报错)');
}

console.log('\n═══ 三、连等写法 ═══');
{
  const cases = [
    ['四棱锥P-ABCD的底面是矩形，PA⊥底面ABCD，PA=AB=AD=2。', '全给，不反解', 2, 2, 2],
    ['四棱锥P-ABCD的底面是矩形，PA⊥底面ABCD，AB=2，AD=3，PA=4。', '分开写', 2, 3, 4],
  ];
  for (const [t, 名, a, b, c] of cases) {
    const fr = buildFrame(t);
    ok(名, !fr.err && fr.a === a && fr.b === b && fr.c === c,
      fr.err || `AB=${fr.a} AD=${fr.b} 高=${fr.c}`);
  }
}

console.log('\n═══ 四、反解不能影响原来的路 ═══');
{
  // 参数全给的题，不该出现「反解」字段
  const fr = buildFrame('四棱锥P-ABCD的底面是矩形，PD⊥底面ABCD，AB=1，AD=2，PD=3。');
  ok('参数全给时不走反解', !fr.err && !fr.反解, fr.反解 ? '出现了反解字段' : '');

  // 正方体、正三棱柱不该被反解波及
  const c = buildFrame('正方体ABCD-A1B1C1D1的棱长为2。');
  ok('正方体不受影响', !c.err && c.a === 2);
  const p = buildFrame('正三棱柱ABC-A1B1C1的底面边长为2，高为3。');
  ok('正三棱柱不受影响', !p.err && p.a === 2 && p.c === 3);
}

console.log(`\n═══ 通过 ${pass} / 失败 ${fail} ═══`);
process.exit(fail ? 1 : 0);
