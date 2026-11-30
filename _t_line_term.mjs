/**
 * 线项 `line(A,B)` 的合一测试。
 *
 * 这一层在验一件事：**线能不能不做成字符串名字**。
 *
 *   现在的做法是 `line_of(A,B)` 拼出 `'AB'`，然后所有谓词拿字符串当参数。
 *   于是「AB 和 BA 是同一条线」只能靠 `normLine` 在生成时统一顺序，
 *   一旦某个地方漏了规范化，两条本该一样的线就成了两个不同的东西，
 *   静默不匹配 —— 闭包不长，也不报错。
 *
 *   改成 `line(A,B)` 项之后，这件事交给合一：`line(A,B)` 和 `line(B,A)`
 *   在合一里两种顺序都试。不需要谁记得规范化，也不会漏。
 *
 * 这一轮只验能力，不动主链路 —— 主链路还是字符串，所以这里必须
 *   额外验一遍「老写法没被改坏」，否则等于拆东墙补西墙。
 */

import { unify, parse } from './prove.js';

let pass = 0, fail = 0;
const ok = (c, name, extra) => {
  if (c) { pass++; console.log('  ✓', name); }
  else { fail++; console.log('  ✗', name, extra ?? ''); }
};

console.log('=== 一、parse 认得嵌套项 ===');
{
  const p = parse('perp_ll(line(A,B), line(B,C))');
  ok(p && p.pred === 'perp_ll', '外层谓词切对了');
  ok(p && p.args.length === 2, '两个参数', `得到 ${p && p.args.length}`);
  ok(p && p.args[0] === 'line(A,B)', '第一个参数是完整的 line(A,B)', `得到 ${p && p.args[0]}`);
  ok(p && p.args[1] === 'line(B,C)', '第二个参数是完整的 line(B,C)', `得到 ${p && p.args[1]}`);
}

console.log('=== 二、line 的对称合一 ===');
{
  const b = unify('perp_ll(line(A,B), line(B,C))', 'perp_ll(line(B,A), line(C,B))');
  ok(b !== null, 'line(A,B) 匹配 line(B,A)（两条都反向）', `得到 ${JSON.stringify(b)}`);
}
{
  const b = unify('perp_ll(line(?x,?y), line(?z,?w))', 'perp_ll(line(A,B), line(B,C))');
  ok(b && b['?x'] === 'A' && b['?y'] === 'B' && b['?z'] === 'B' && b['?w'] === 'C',
    '变量绑到端点', `得到 ${JSON.stringify(b)}`);
}
{
  const b = unify('perp_ll(line(?x,?y), line(B,C))', 'perp_ll(line(B,A), line(C,B))');
  ok(b !== null, '反向也能绑变量（line(B,A) 对上 line(?x,?y)）', `得到 ${JSON.stringify(b)}`);
  ok(b && ((b['?x'] === 'B' && b['?y'] === 'A') || (b['?x'] === 'A' && b['?y'] === 'B')),
    '绑出来是 B、A 两个端点', `得到 ${JSON.stringify(b)}`);
}

console.log('=== 三、不该合的别乱合 ===');
{
  ok(unify('line(A,B)', 'line(A,C)') === null, 'line(A,B) ≠ line(A,C)');
  ok(unify('line(A,B)', 'line(C,D)') === null, 'line(A,B) ≠ line(C,D)');
  ok(unify('perp_ll(line(A,B), line(B,C))', 'para_ll(line(A,B), line(B,C))') === null,
    '谓词不同不合（perp_ll vs para_ll）');
  // 顶点不能换：这条不是两元全对称，SYMMETRIC 里没有 angle，
  //   合一按字符串严格比 —— ∠BAC 和 ∠CAB 在这里合不上。
  //   这不是缺陷：角的对称性由 rotations 的 ang_eq 八种写法处理，
  //   不该在合一里做，否则 ∠BAC 和 ∠ABC 会被当成同一个角。
  ok(unify('ang_eq(A,B,C, X,Y,Z)', 'ang_eq(C,B,A, Z,Y,X)') === null,
    'angle 不在 SYMMETRIC 里，顶点顺序严格比');
}

console.log('=== 四、老写法一点没动 ===');
{
  const b = unify('perp_ll(?a, ?b)', 'perp_ll(AB, BC)');
  ok(b && b['?a'] === 'AB' && b['?b'] === 'BC', '纯字符串谓词照旧', `得到 ${JSON.stringify(b)}`);
  ok(unify('perp_ll(AB, BC)', 'perp_ll(AB, BC)') !== null, '同一条照旧成功');
  ok(unify('perp_ll(AB, BC)', 'perp_ll(AB, AD)') === null, '不同照旧失败');
  // 字符串 'AB' 不会被 parse 当成项 —— 它没有括号，parse 返回 null，
  //   走字符串比较那条路。所以老的线名字符串和新的 line() 项在同一个
  //   事实集里共存时互不干扰（也互不匹配 —— 这是有意的，迁移期要能分辨）。
  ok(parse('AB') === null, "裸线名 'AB' 不当项解析");
}

console.log('=== 五、三层嵌套 ===');
{
  // 现在用不上，但合一已经是递归的，顺手验一下别写死了两层。
  const b = unify('f(line(line(A,B), C))', 'f(line(C, line(B,A)))');
  ok(b !== null, 'line 里套 line 也能反向合', `得到 ${JSON.stringify(b)}`);
}

console.log(`\n═══ 通过 ${pass} / 失败 ${fail} ═══`);
process.exit(fail ? 1 : 0);
