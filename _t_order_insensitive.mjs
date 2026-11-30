/* 前提顺序不敏感 —— 引擎级的回归防线。
 *
 * 为什么单独测这个：
 *   合取式的前提是可交换的，但「枚举代价」不可交换。
 *   forwardOnce 每步 binds = next.slice(0, cap)，某一步绑定数一超 cap，
 *   后面的绑定就被砍掉。于是同一个法则，前提写得顺序不同，能推出的结论
 *   可以不一样 —— 而且不报错，静默少几条。
 *
 *   这个坑踩过两次：
 *     criterion_lpp  两条 perp_ll 交叉，正方体里一千多条，一乘一亿多，
 *                    截断后体对角线被挤掉，八个结论凭空消失。
 *     criterion_ppar 两条 in 交叉，三万六超 cap，同一个病。
 *   两次都是「闭包缺了，但 prove 反向一搜就能证」—— 看着像缺知识，
 *   实际是引擎在半路把候选截断了。
 *
 *   现在 forwardOnce 内部按选择性自动排序（代价 = 谓词条数 × 旋转 × 2^未绑变量），
 *   所以外部传入的顺序不该再有任何影响。这个测试就是守这条不变式：
 *   把每条法则的前提随机打乱，闭包必须一模一样。
 *
 *   它不验证几何对不对（那是 _t_3d / _t_surface 的事），只验证
 *   「引擎对书写顺序免疫」这一条。以后谁改了 forwardOnce 的绑定逻辑，
 *   这里立刻会红。
 */

import { forwardOnce } from './refute.js';
import { lawsFrom } from './prove.js';
import { createSemanticLayer } from './loader.js';

const S = createSemanticLayer().sememes;
const laws = lawsFrom(S, ['plane_', 'thm_', 'prop_', 'solid_']).filter(l => l.premises.length >= 2);

/* 一组能让多条法则同时触发的事实：正方体底面 + 一条侧棱 + 一个中截面。
 * 故意混着不同长度的前提（2 条、3 条、5 条），让排序算法真的要做选择。 */
const FACTS = [
  'perp_lp(line(A,A1), ABCD)',
  'in(line(A,A1), ABB1A1)',
  'in(line(B,D), ABCD)',
  'in(line(A,C), ABCD)',
  'in(line(A,B), ABCD)',
  'in(line(B,C), ABCD)',
  'meet(line(A,C), line(B,D))',
  'meet(line(A,B), line(B,C))',
  'perp_ll(line(A,C), line(B,D))',
  'perp_ll(line(A,C), line(A1,B))',
  'perp_ll(line(A,B), line(B,C))',
  'in(line(A1,B), BDA1)',
  'in(line(B,D), BDA1)',
  'meet(line(A1,B), line(B,D))',
  'para_ll(line(A,B), line(C,D))',
  'para_ll(line(C,D), line(A1,B1))',
];

/* cap 故意压到 8 —— 这是调出来的，不是拍的。
 *
 *   用生产值 20000：这点事实撞不到截断，顺序怎么打乱都一样。
 *   压到 300、压到 20：还是撞不到，把 orderPremises 改成 return 原样照样全绿。
 *   只有 8 能逼出真实截断 —— 关掉排序时 8 轮里必有两三轮红，
 *   少的正是 perp_lp(line(A,C), BDA1) 那条体对角线垂直中截面。
 *
 *   所以这个数字守的是「机制」不是「规模」：只要 binding 一被 cap 截断，
 *   排序就必须让结论不受影响。事实集不变、cap 不变，结论就稳定。 */
const CAP = 8;

function run(lawList) {
  let cur = FACTS.slice();
  for (let i = 0; i < 5; i++) {
    const raw = forwardOnce(cur, lawList, CAP, null, null);
    const set = new Set(cur);
    const add = raw.filter(f => !set.has(f));
    if (!add.length) break;
    cur = [...new Set([...cur, ...add])];
  }
  return [...new Set(cur)].sort();
}

let ok = 0, fail = 0;
const say = (pass, name, extra = '') => {
  console.log(`${pass ? '✓' : '✗'} ${name}${extra ? '  ' + extra : ''}`);
  pass ? ok++ : fail++;
};

const base = run(laws);
say(base.length > FACTS.length, '基准闭包能长出来', `基线 ${FACTS.length} → ${base.length} 条`);

/* 打乱 5 轮。每轮把所有法则的 premises 随机重排，
 * 闭包必须跟基准逐条相同 —— 不是「条数相同」，是集合相等。 */
const ROUNDS = 8;
for (let r = 0; r < ROUNDS; r++) {
  const shuffled = laws.map(l => {
    const p = l.premises.slice();
    for (let i = p.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [p[i], p[j]] = [p[j], p[i]];
    }
    return { ...l, premises: p };
  });
  const got = run(shuffled);
  const same = got.length === base.length && got.every((f, i) => f === base[i]);
  const missing = same ? [] : base.filter(f => !got.includes(f));
  const extra = same ? [] : got.filter(f => !base.includes(f));
  say(same, `打乱第 ${r + 1} 轮：闭包完全一致`,
    same ? `${got.length} 条` : `少 ${missing.length} 多 ${extra.length}：${[...missing, ...extra].slice(0, 3).join(' | ')}`);
}

console.log(`\n═══ 通过 ${ok} / 失败 ${fail} ═══`);
process.exit(fail ? 1 : 0);
