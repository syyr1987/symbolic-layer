/**
 * 跨章节检查：第三单元（原子结构示意图）× 第四单元（表4-2 化合价）
 *
 * ══ 这个检查能证明什么、不能证明什么（R-C28） ══
 *
 *   原来这个文件的头注释写的是「两条独立路径的会合」——
 *   说图3-12 在 54 页、表4-2 在 90 页，不同的人在不同章节写下，
 *   所以「用最外层推出来的价和表4-2 对得上」是独立验证。
 *
 *   主人 11-25 02:42 指出这个说法不成立：
 *     「分子最外层共享到 8 电子是**结果**，怎么结合是有各种情况的，
 *       不能反推化学价，很多他就是有两三种价。」
 *
 *   为什么不是独立验证：
 *     ① 两处数据是同一套课本、同一个知识体系里写的，「主族最高正价 = 最外层电子数」
 *        本来就是课本自己归纳出来的规律，再拿它去对表，是**同源检查**。
 *     ② 八隅体是结合之后的**结果**。原子先按某种方式结合（离子/共价/配位/歧化），
 *        结合后电子重排到 8 才成为结果；化合价是结合方式在账面上的记账（氧化数）。
 *        把结果当原因去「推」价，方向反了。
 *     ③ 多价是常态不是例外：Fe +2/+3、Cu +1/+2、N −3~+5、Cl −1/+1/+5/+7、
 *        Mn +2~+7。八隅体连「有两种价」这件事都解释不了。
 *
 *   所以这个检查只剩一条合法判据：**连「否决」都不行，只能报疑。**
 *     （11-25 03:28 主人再收一层：「不是错，只能报疑，因为微观尺度的探索麻烦
 *       停在化合价上，我们只知道化合价是四大基本力互相作用的结果。
 *       观察到的是从常态波动一些。」）
 *     表里的价越出常态范围 → 记一笔「偏离常态」，值得单独看一眼；**不判错、不阻断**。
 *       为什么不能判错：从化合价再往下就是四大基本力，那条链断了（R-C25），
 *       断了就没资格说「这个价不可能」。
 *     表里的价落在范围内 → 什么也没证明。
 *     表里的最高正价恰好等于范围端点 → 经验吻合（主族元素在典型化合物里
 *       确实失掉最外层全部电子），但这**不是推导**，八隅体从来只说「通常最多」。
 *
 * ══ 为什么不能要求「表 ⊆ 上界端点」 ══
 *
 *   Cl 的上界端点是 +7/−1，表里有 +1/+5 —— 那些是最外层电子部分失去，
 *   不对应稳定结构，上界给不出来。要求表是端点的子集必然失败。
 *
 * ══ 为什么也不能要求「上界 ⊆ 表」 ══
 *
 *   O 的上界 +6，但表里根本没有正价 —— 氧在 OF₂ 里才 +2，最高就 +2。
 *   上界**连「能取到」都不保证**。这是最重要的一条：上界是天花板，不是清单。
 */
import fs from 'node:fs';
import { learnAtom, octetBoundFromShell } from './lib/chem/atom.mjs';
import { harvestValence } from './lib/chem/naming.mjs';

const layout = fs.readFileSync('ingest/raw/化学九上_layout.txt', 'utf8');

let pass = 0, fail = 0;
const ok = (cond, msg, extra) => {
  if (cond) { pass++; console.log('  ✓', msg); }
  else { fail++; console.log('  ✗', msg, extra !== undefined ? JSON.stringify(extra) : ''); }
};

const A = learnAtom(layout);
const V = harvestValence(layout);

console.log('\n═══ 原子结构（图3-12） ═══');
console.log('  抽到:', Object.keys(A.shells).length, '个元素');
console.log('  相对原子质量:', Object.keys(A.masses).length, '个');

console.log('\n═══ 化合价表（表4-2） ═══');
console.log('  抽到:', V.count, '个元素');
for (const [zh, r] of Object.entries(V.byZh || {})) {
  console.log(`    ${zh}(${r.sym}) ${JSON.stringify(r.vals)}`);
}

console.log('\n═══ 交叉：表4-2 的价 vs 八隅体常态范围（只能报疑，连否决都不行） ═══\n');

const rows = [];
const outliers = [];
let checked = 0;

for (const [zh, rec] of Object.entries(V.byZh || {})) {
  const sym = rec.sym;
  const v = octetBoundFromShell(sym, A.shells);

  if (!v.ok) {
    rows.push({ zh, sym, status: 'skip', note: v.reason });
    continue;
  }

  const book = rec.vals;
  const { maxPositive, minNegative } = v.bound;
  checked++;
  rows.push({ zh, sym, bound: v.bound, book, outer: v.outer, extremes: v.extremes });

  /* 判据一：**越界只报疑**。
   *   注意这不是「必须红」的硬判据 —— 界外不是错，是偏离常态。
   *   所以这里记成一条「离群」，而不是一条失败断言。 */
  const outside = book.filter((x) => x > maxPositive || x < minNegative);
  if (outside.length) {
    console.log(`  · ${zh}(${sym}) 表里 ${outside.join('、')} 超出常态范围 [${minNegative}, ${maxPositive}] —— 报疑不判错`);
    outliers.push({ zh, sym, outside });
  } else {
    pass++; console.log(`  ✓ ${zh}(${sym}) 最外层${v.outer} 常态范围 [${minNegative}, ${maxPositive}]，表里 ${JSON.stringify(book)} 无一越界`);
  }

  /* 判据二（软，只记不红）：最高正价恰好等于上界端点 = 经验吻合。
   *   这不是「推出来了」，只是「归纳没归纳歪」。 */
  const pos = book.filter((x) => x > 0);
  if (pos.length) {
    const maxBook = Math.max(...pos);
    console.log(maxBook === maxPositive
      ? `  · ${zh}(${sym}) 表里最高正价 +${maxBook} 恰在常态范围端点（经验吻合）`
      : `  · ${zh}(${sym}) 表里最高正价 +${maxBook} 低于常态端点 +${maxPositive}（常态范围不保证能取到，正常）`);
  }
}

/* ══ 上界不是清单：三条铁证 ══ */

/* ① 常态范围能取到，但表里一个价都没列全 —— Cl 常态上端 +7，表里 +1/+5 是中间价。 */
const cl = rows.find((r) => r.sym === 'Cl');
ok(cl && cl.book.length >= 4,
  `Cl 常态端点 ${JSON.stringify(cl?.extremes)}，表里却有 ${cl?.book.length} 种价（${cl?.book.join('、')}）—— 中间价八隅体给不出`);

/* ② 常态范围取不到 —— O 的上端 +6，表里连正价都没有。这是最硬的反例：
 *    如果「上界 = 能取到的价」，氧就该有 +6，可它最高只有 +2（OF₂）。 */
const o = rows.find((r) => r.sym === 'O');
ok(o && o.bound.maxPositive === 6 && o.book.every((x) => x <= 0),
  `O 常态范围上端 +${o?.bound.maxPositive}，但表里 ${JSON.stringify(o?.book)} 一个正价都没有 —— 连「能取到」都不保证`);

/* ③ 八隅体根本给不出「有两种」 —— Fe 走 skip，两种价全来自表。 */
const fe = rows.find((r) => r.sym === 'Fe');
ok(!fe || fe.status === 'skip',
  'Fe 走 skip（过渡金属，常态范围管不到）—— 它的 +2/+3 只能来自表4-2');

console.log('\n  ── 跳过（八隅体管不到）──');
for (const r of rows.filter((x) => x.status === 'skip')) {
  console.log(`    ${r.zh}(${r.sym}): ${r.note}`);
}

console.log(`\n═══ 结果：${pass} 通过 / ${fail} 失败（实际比对 ${checked} 个元素，离群 ${outliers.length} 个） ═══`);
if (outliers.length) {
  console.log('  离群（报疑不判错，值得单独看，不是数据错）：');
  for (const o of outliers) console.log(`    ${o.zh}(${o.sym}): ${o.outside.join('、')}`);
}
console.log('');
console.log('  注意：这里比对通过**不等于**「表被规则验证了」。');
console.log('  两处数据同源，八隅体常态范围是从同一批事实归纳的；');
console.log('  拿归纳物校验来源只能发现抄写错，不能证明规律对（R-C28）。\n');

// ── 附带：这个检查还顺手回答了课本习题 ──
console.log('═══ 顺手：课本习题「核电荷数少于核外电子数的一定是」 ═══');
console.log('  原子：Z = p = e → 相等');
console.log('  阳离子：失电子 → e < Z → 核电荷数 > 核外电子数');
console.log('  阴离子：得电子 → e > Z → 核电荷数 < 核外电子数');
console.log('  ⇒ 答案：阴离子。这条不需要记，从「原子得失电子」直接推出来。\n');

process.exit(fail ? 1 : 0);
