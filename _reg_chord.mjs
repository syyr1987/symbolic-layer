/**
 * 弦长公式：第四条自带算法的义原法则，也是第一条「明显需要另一条法则」的。
 *
 * 挑它的理由：前三条（距离、韦达、递推）都能自己算完，谁也用不上谁。
 * 弦长不一样 —— 它的核心一步是「|x1-x2| = sqrt(Δ)/|a|」，那正是韦达定理
 * 的结论。也就是说这条法则的推导里，必须站上另一条法则。
 *
 * 这一轮要验的就是这件事：一条法则的 calc 能不能吃到另一条法则的输出。
 * 结论先摆在这儿：数值上能串（calcLaw 的返回值直接喂给下一条的 bind），
 * 但库里没有任何东西能描述「谁依赖谁」—— premises 是谓词形式，而
 * chord_length 原来的 premises 是空的。补上谓词之后，「串不串得通」
 * 才第一次变成可以机器查的问题（见 _reg_closure_pred.mjs）。
 *
 * 另一个设计上的坑：derive 里必须把 x1、x2 显式解出来，才能验
 * 「两根之差 = sqrt(Δ)/|a|」—— 随机取两个数当 x1、x2 的话，它们不会
 * 满足那个二次方程，等式根本不成立。所以 derive 里有三步纯属验证脚手架，
 * 实际用公式时是跳过的。这不是取巧：韦达定理那边也是这么做的，一致。
 */
import fs from 'fs';
import { calcLaw, verifyDerive, verifyDeriveSteps, evalExpr } from './sememe_calc.js';

const j = JSON.parse(fs.readFileSync('./core/sememes.json', 'utf8'));
const law = j.entries['chord_length|弦长公式'];
if (!law) { console.log('✗ 义原库里没有 chord_length|弦长公式'); process.exit(1); }

let ok = 0, bad = 0;
const chk = (name, got, want, tol = 1e-9) => {
  const scale = Math.max(1, Math.abs(want));
  const pass = Math.abs(got - want) <= tol * scale;
  pass ? ok++ : bad++;
  console.log(`${pass ? '✓' : '✗'} ${name}　得 ${got}　应为 ${want}`);
};
const chkTrue = (name, cond, extra = '') => {
  cond ? ok++ : bad++;
  console.log(`${cond ? '✓' : '✗'} ${name}${extra ? `　${extra}` : ''}`);
};

console.log('=== 结构 ===');
{
  const kinds = law.derive.map(s => s.kind || 'construct');
  const nC = kinds.filter(k => k === 'construct').length;
  const nI = kinds.filter(k => k === 'identity').length;
  const nD = kinds.filter(k => k === 'define').length;
  chkTrue('共 7 步：1 构造 + 3 命名 + 3 等式', law.derive.length === 7 && nC === 1 && nD === 3 && nI === 3,
    `实际 构造${nC} 命名${nD} 等式${nI}`);
  chkTrue('calc 是单式（不是一组量）', typeof law.calc.expr === 'string');
  chkTrue('calc 声明了 from=6（指向最后一步）', law.calc.from === 6, `实际 ${law.calc.from}`);
  chkTrue('两个根都带 check（验证「这个名字真的是根」）',
    law.derive[2].check && law.derive[3].check);
}

console.log('\n=== 推导链逐步验证 ===');
{
  const steps = verifyDeriveSteps(law);
  let si = 0;
  for (const s of steps) {
    si++;
    const pass = s.verified !== false;
    pass ? ok++ : bad++;
    const tail = s.verified === null ? `　${s.note}`
      : s.verified ? '' : `　${s.note || JSON.stringify(s.counterexample)}`;
    console.log(`${pass ? '✓' : '✗'} 第 ${si} 步（${s.kind}）${tail}`);
  }
}

console.log('\n=== 链的连贯性：上一步的产出真的被下一步用上 ===');
{
  // 第 5 步（index 4）的结论是 |x1-x2| = s/|a|；第 6 步（index 5）的 rhs 里
  //   用的是 abs(x1-x2)；第 7 步（index 6）的 rhs 又是第 6 步的 lhs。
  //   这条链是这条法则真正的骨架 —— 不是「一堆各自成立的等式」，是一串。
  const s4 = law.derive[4], s5 = law.derive[5], s6 = law.derive[6];
  // 这条链不是「上一步 rhs 等于下一步 lhs」那种一条直线 ——
  //   第 5 步给出「差 = s/|a|」，第 6、7 步各自从「差 × 斜率因子」出发，
  //   一个写成距离式、一个写成判别式式。两步的 rhs 是同一个式子，
  //   靠它把「距离」和「判别式」接起来。硬连成一条直线就只能造假式子。
  // 比的时候先去掉空格 —— 表达式里的空格是人写的时候的手感，不是知识。
  //   硬比字符串会因为 abs(x1 - x2) 和 abs(x1-x2) 判不相等，那是假警报。
  const norm = x => x.replace(/\s+/g, '');
  chkTrue('第 5 步给出的「差」出现在第 6 步的 rhs 里',
    norm(s5.rhs).includes(norm(s4.lhs)), `${s4.lhs} ⊂ ${s5.rhs}`);
  chkTrue('第 6 步和第 7 步的 rhs 是同一个式子（差 × 斜率因子）', s6.rhs === s5.rhs,
    `${s6.rhs} vs ${s5.rhs}`);
  chkTrue('第 7 步的 lhs 就是 calc 的表达式', s6.lhs === law.calc.expr);
}

console.log('\n=== calc ↔ 推导链对账 ===');
{
  const r = verifyDerive(law, { quad: { a: 5, b: 8, c: 0 }, line: { k: 1 } });
  chkTrue('calc 与推导最后一步是同一个式子', r.ok, `calc=${r.fast}　推导=${r.slow}`);
}

console.log('\n=== 真题一：椭圆 x²/4 + y² = 1，直线 y = x + 1 ===');
{
  // 联立：x²/4 + (x+1)² = 1 → (5/4)x² + 2x = 0 → 5x² + 8x = 0
  // a=5 b=8 c=0，Δ=64，s=8，|x1-x2| = 8/5
  // 交点是 (0,1) 和 (-8/5,-3/5)，弦长 = sqrt((8/5)²+(8/5)²) = (8/5)√2
  const chord = calcLaw(law, { quad: { a: 5, b: 8, c: 0 }, line: { k: 1 } });
  chk('弦长', chord, (8 / 5) * Math.SQRT2);
  // 手算对账：真的解出两个根再算距离
  const x1 = 0, x2 = -8 / 5;
  const y1 = x1 + 1, y2 = x2 + 1;
  chk('与「解出两个根再算距离」一致', chord, Math.hypot(x1 - x2, y1 - y2));
}

console.log('\n=== 真题二：圆 x² + y² = 5，直线 y = 2x ===');
{
  // 联立：x² + 4x² = 5 → 5x² - 5 = 0，a=5 b=0 c=-5，Δ=100，s=10
  // |x1-x2| = 10/5 = 2，交点 (1,2)、(-1,-2)，弦长 = 2√5
  const chord = calcLaw(law, { quad: { a: 5, b: 0, c: -5 }, line: { k: 2 } });
  chk('弦长', chord, 2 * Math.sqrt(5));
  chk('与两点距离一致', chord, Math.hypot(2, 4));
}

console.log('\n=== 真题三：a 为负 —— 验绝对值不是装饰 ===');
{
  // 方程 -x² + 2x = 0 与 x² - 2x = 0 同根（0 和 2），但 a 一负一正。
  // 漏掉 abs(a) 的写法在 a>0 时看不出错，a<0 立刻符号翻转。
  const neg = calcLaw(law, { quad: { a: -1, b: 2, c: 0 }, line: { k: 0 } });
  const pos = calcLaw(law, { quad: { a: 1, b: -2, c: 0 }, line: { k: 0 } });
  chk('a=-1 时弦长 = 2（k=0 时弦长就是两根之差）', neg, 2);
  chk('a=+1 时同样的弦长', pos, 2);
  chkTrue('两个方程同根，弦长必须相同', Math.abs(neg - pos) < 1e-12);
}

console.log('\n=== 前提 ===');
{
  const chkThrow = (name, f, mustContain) => {
    let caught = false, msg = '';
    try { f(); } catch (e) { caught = true; msg = e.message; }
    const has = caught && (!mustContain || msg.includes(mustContain));
    has ? ok++ : bad++;
    console.log(`${has ? '✓' : '✗'} ${name}　${caught ? (has ? '抛错且信息对得上' : `抛错但信息不对：${msg}`) : '居然算出来了'}`);
    if (caught && has) console.log(`    ${msg}`);
  };
  chkThrow('Δ<0（直线和曲线根本不相交）：入口就挡',
    () => calcLaw(law, { quad: { a: 1, b: 0, c: 1 }, line: { k: 1 } }), 'b^2 - 4*a*c >= 0');
  chkThrow('a=0（联立后不是二次方程）：入口就挡',
    () => calcLaw(law, { quad: { a: 0, b: 1, c: 1 }, line: { k: 1 } }), 'a != 0');
  chkThrow('Δ<0 时错误信息带上代入的值',
    () => calcLaw(law, { quad: { a: 2, b: 1, c: 3 }, line: { k: 1 } }), '代入');
}

console.log('\n=== 反向验证：故意改错，看验证器抓不抓 ===');
{
  const mut = [
    ['calc 漏掉 sqrt(1+k^2)（只算了横向的差）', l => { l.calc.expr = 'sqrt(b^2 - 4*a*c)/abs(a)'; }],
    ['calc 漏掉 abs(a)（a<0 时符号翻）', l => { l.calc.expr = 'sqrt(b^2 - 4*a*c)/a*sqrt(1 + k^2)'; }],
    ['calc 把判别式写成 b^2 + 4ac', l => { l.calc.expr = 'sqrt(b^2 + 4*a*c)/abs(a)*sqrt(1 + k^2)'; }],
    ['calc 漏掉 sqrt，直接乘判别式', l => { l.calc.expr = '(b^2 - 4*a*c)/abs(a)*sqrt(1 + k^2)'; }],
    ['第 5 步「差」写成 s/a（漏绝对值）', l => { l.derive[4].rhs = 's/a'; }],
    ['第 5 步「差」写成 s/abs(b)', l => { l.derive[4].rhs = 's/abs(b)'; }],
    ['第 6 步斜率项写成 1-k^2', l => { l.derive[5].rhs = 'abs(x1-x2)*sqrt(1 - k^2)'; }],
    ['第 6 步把横坐标的差写成和', l => { l.derive[5].lhs = 'sqrt((x1-x2)^2 + (k*(x1+x2))^2)'; }],
    ['第 7 步 rhs 里把 abs(x1-x2) 写成 x1-x2', l => { l.derive[6].rhs = '(x1-x2)*sqrt(1 + k^2)'; }],
    ['s 写成 sqrt(b^2 + 4ac)', l => { l.derive[1].expr = 'sqrt(b^2 + 4*a*c)'; }],
    ['x1 写成 (-b - s)/(2a)（和 x2 对调）', l => { l.derive[2].expr = '(-b - s)/(2*a)'; }],
  ];
  for (const [name, mut_] of mut) {
    const l = JSON.parse(JSON.stringify(law));
    mut_(l);
    let caught = false, msg = '';
    try {
      const steps = verifyDeriveSteps(l);
      const badStep = steps.find(s => s.verified === false);
      if (badStep) { caught = true; msg = `第 ${badStep.step} 步`; }
      else {
        // 逐步全过，还得看 calc 对账
        // 这里特意用 a<0 且 c≠0 的方程（-5x²-8x+2=0）：
        //   a=5、c=0 时 |a| 和 a 是同一个数、4ac 恒为 0，
        //   「漏 abs(a)」和「b²+4ac」这两种错根本显不出来 ——
        //   测不出错不是验证器弱，是取值把差别抹平了。
        try { const r = verifyDerive(l, { quad: { a: -5, b: -8, c: 2 }, line: { k: 1 } }); if (!r.ok) { caught = true; msg = 'calc 对账不符'; } }
        catch (e) { caught = true; msg = e.message; }
      }
    } catch (e) { caught = true; msg = e.message; }
    caught ? ok++ : bad++;
    console.log(`${caught ? '✓' : '✗'} ${name}　${caught ? `抓到（${msg}）` : '漏掉'}`);
  }
}

console.log(`\n${bad === 0 ? '全部通过' : '有失败'}：${ok}/${ok + bad}`);
process.exit(bad === 0 ? 0 : 1);
