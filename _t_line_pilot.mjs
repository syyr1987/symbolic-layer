/**
 * 试点：把线做成项 `line(A,B)` 之后，一条法则还能不能从真实事实里推出来。
 *
 * 验的是这个链条：
 *   事实层给 `perp_ll(AD, AB)`、`in(AD, ABCD)` 这种字符串
 *   → 转成 `perp_ll(line(A,D), line(A,B))`、`in(line(A,D), ABCD)`
 *   → 项形式的法则能匹配上、能推、结论对
 *
 * 选 `plane_perp_same_line_para` 是因为它最刁：前提里三个变量要落在同一个面上，
 * 转成项之后 `?a`、`?b`、`?c`、`?d`、`?e`、`?f` 六个端点变量加一个面变量，
 * 稍有闪失就会推出一堆 `para_ll(line(A,B), line(A,D))` 这种一眼假的。
 *
 * 为什么值得走这一步：
 *   现在 46 条法则的 build 都在调 `line_of(A,B)` 拼 `'AB'`。
 *   拼出来的名字一旦漏了规范化（立体点序 A1B 不是 BA1），
 *   两条本该一样的线就成了两个东西，静默不匹配 —— 闭包不长，还不报错。
 *   改成项之后，这件事由合一的对称规则兜着，不需要谁记得规范化。
 */

import { readFileSync } from 'fs';
import { parse, unify, instantiate } from './prove.js';
import { solidFacts } from './solid_prove.js';
import { forwardOnce } from './refute.js';

/** 义原表 —— corner 三条法则从这里读，不在测试里另抄一份。 */
const SEM = JSON.parse(readFileSync(new URL('./core/sememes.json', import.meta.url), 'utf8')).entries;

/** 把线名字符串换成 line(A,B) 项。面名、点名不动。
 *
 *  不能按「长度等于 2」判断 —— 正方体有点 A1、B1，线 AA1 长三个字符。
 *  按点名拆：拿每个点名当前缀试，剩下的那半也得是点名，才算一条线。
 *
 *    'AB'   → A + B     ✓
 *    'AA1'  → A + A1    ✓（A1 是点名）
 *    'A1B1' → A1 + B1   ✓
 *    'ABCD' → A + BCD   ✗（BCD 不是点名）→ 面名，不动
 *    'ABP'  → A + BP    ✗ → 面名，不动
 *    'A'    → 没剩         → 点名，不动
 *
 *  歧义检查：一个串如果能拆成两种点对（点集里有 A、AB 这种），就直接报错不猜。
 *  现在不会遇到，但写出来免得以后加图形时静默拆错。
 */
function toTermFacts(facts, points) {
  const PS = new Set(points);
  const P = [...PS].sort((a, b) => b.length - a.length); // 长的先试，A1 优先于 A
  const conv = (a) => {
    const s = String(a);
    const hits = [];
    for (const p of P) {
      if (!s.startsWith(p)) continue;
      const rest = s.slice(p.length);
      if (rest && PS.has(rest)) hits.push([p, rest]);
    }
    if (hits.length > 1) throw new Error(`线名 ${s} 拆法不唯一：${JSON.stringify(hits)}`);
    if (hits.length === 1) return `line(${hits[0][0]},${hits[0][1]})`;
    return s;
  };
  return facts.map(f => {
    const p = parse(f);
    if (!p) return f;
    return `${p.pred}(${p.args.map(conv).join(', ')})`;
  });
}

const CUBE_PTS = ['A', 'B', 'C', 'D', 'A1', 'B1', 'C1', 'D1'];

const raw = solidFacts('cube');
const rawArr = Array.isArray(raw) ? raw : raw.facts;

/* 先补上 corner 推出来的邻棱垂直，再测「垂直于同一直线 ⇒ 平行」。
 *
 *   事实层只给 12 条手工挑的邻棱垂直，另 12 对要靠 corner 推。
 *   正方体 8 个顶点各是一个 corner（三条棱两两垂直），每个推 3 对，共 24 对；
 *   手写那 12 条缺的正好是「不在顶点 A 上」的那些 —— CD⊥AD、BB1⊥AB 之类。
 *
 *   不补这一步，plane_perp_same_line_para 的前提凑不齐：
 *   要推 AB∥CD 得有 CD⊥AD，而原始事实里没有。
 *   这个测试以前报红，看着像「法则坏了」，实际是喂进去的事实不够 ——
 *   测一条依赖闭包的法则，却只给了未闭合的原始事实。
 *
 *   法则从义原库读、不在这里重写：要验的是「义原里的 corner 三条能不能
 *   把事实补齐」，自己抄一份等于自己测自己。
 */
const CORNER_LAWS = ['rule_corner_perp1', 'rule_corner_perp2', 'rule_corner_perp3']
  .map((id) => {
    const hit = Object.entries(SEM).find(([k]) => k.startsWith(id + '|'));
    if (!hit) throw new Error(`义原库缺 ${id}`);
    const v = hit[1];
    return { premises: v.premises, concludes: v.concludes };
  });
const termFactsRaw = toTermFacts(rawArr, CUBE_PTS);
// forwardOnce 只返回「本轮新推出来的」，原始事实得自己拼回去 ——
//   只接返回值的话，744 条原始事实（含 96 条 in）全丢，in 直接变 0 条。
const termFacts = [...termFactsRaw, ...forwardOnce(termFactsRaw, CORNER_LAWS, 500)];

console.log('=== 一、事实转换 ===');
console.log('原始:', rawArr.filter(x => /^perp_ll\(/.test(x)).slice(0, 4).join('  '));
console.log('项式:', termFacts.filter(x => /^perp_ll\(/.test(x)).slice(0, 4).join('  '));
console.log('总数', rawArr.length, '→', termFacts.length);

const idx = {};
for (const f of termFacts) {
  const p = parse(f);
  if (!p) continue;
  (idx[p.pred] ||= []).push(f);
}
console.log('perp_ll 条数', (idx.perp_ll || []).length, '| in 条数', (idx.in || []).length);

/* 项形式的「垂直于同一直线的两直线平行」。
 *
 *   注意 ?f 改名成 ?pl —— 旧式里 ?f 既当线 ef 的端点、又当平面变量，
 *   是历史遗留的命名冲突。转成项之后端点必须是独立变量，冲突必须消掉。
 *   这一条正是「机械转换不行」的证据：变量语义变了，改名要人来做。
 */
const LAW = {
  name: 'plane_perp_same_line_para（项形式）',
  premises: [
    'perp_ll(line(?a,?b), line(?e,?f))',
    'perp_ll(line(?c,?d), line(?e,?f))',
    'in(line(?a,?b), ?pl)',
    'in(line(?c,?d), ?pl)',
    'in(line(?e,?f), ?pl)',
  ],
  concludes: 'para_ll(line(?a,?b), line(?c,?d))',
};

console.log('\n=== 二、逐前提枚举 ===');
/* 逐前提枚举，两条硬规则：
 *
 *   一、?ab 和 ?cd 不能是同一条线。
 *      不挡的话，`perp_ll(AD, AB)` 一条事实就能同时喂给 ?ab 和 ?cd，
 *      绑定全是 `para_ll(AD, AD)` 这种自反结论，把 BUILD_CAP 占满，
 *      真正想要的绑定一条都进不来。
 *      实测不加这条，48 条绑定里 8 条自反、其余也在截断时被挤掉。
 *
 *   二、挡的时候要用合一，不能用字符串比。
 *      `line(A,D)` 和 `line(D,A)` 字符串不等，但它是同一条线 ——
 *      这正是改项形式之后新出现的等价关系，漏了就等于没改。
 *
 *   这条约束在原版（字符串线名）里也有，只是被 normLine 在生成时
 *   顺手统一了顺序，字符串相等就挡住了。换成项之后要显式写。
 */
let binds = [{}];
for (const prem of LAW.premises) {
  const pred = parse(prem).pred;
  const cands = idx[pred] || [];
  const next = [];
  for (const b of binds) {
    const pat = instantiate([prem], b)[0];
    for (const f of cands) {
      const nb = unify(pat, f);
      if (!nb) continue;
      const m = { ...b, ...nb };
      // 项形式的变量是端点（?a ?b ?c ?d），不是整条线（?ab ?cd）——
      //   所以判「同一条线」要把端点拼回项再合一，不能直接比变量。
      //   这一步正是「机械转换不行」的第二个证据：变量语义从「线」变成「端点」，
      //   所有依赖变量名的判断都得重写。
      if (m['?a'] !== undefined && m['?c'] !== undefined) {
        const l1 = `line(${m['?a']},${m['?b']})`;
        const l2 = `line(${m['?c']},${m['?d']})`;
        if (unify(l1, l2)) continue;
      }
      next.push(m);
    }
  }
  /* 截断上限放宽到 4000。
   *
   *   原来是 48，理由是「别让自反结论把 BUILD_CAP 占满」。但 48 这个数
   *   是在 perp_ll 只有 12 条事实时定的 —— 补上 corner 推出来的邻棱垂直后
   *   事实涨到 54 条，48 条绑定根本装不下所有组合，AB∥CD 那组直接被挤掉，
   *   只剩 AD∥BC 出来，看着像「推出来一半」。
   *
   *   真正的冗余源是 symmetic 谓词存了正反两份：perp_ll(X,Y) 和 perp_ll(Y,X)
   *   各占一条，所以每个有效组合都重复两遍以上。与其压上限，不如让它全展开、
   *   最后靠 Set 去重 —— 这道题 5 步枚举，每步几十到几百，不设上限也就几千条。
   */
  binds = next.slice(0, 4000);
  console.log(`  ${prem.padEnd(38)} → ${binds.length} 条绑定`);
  if (process.env.DBG) for (const b of binds) console.log('      ', `${b['?a']}${b['?b']} | ${b['?c']}${b['?d']} | 垂 ${b['?e']}${b['?f']} | 面 ${b['?pl']}`);
}

console.log('\n=== 三、结论 ===');
const concl = [...new Set(binds.map(b => instantiate([LAW.concludes], b)[0]))];
console.log('推出', concl.length, '条:');
console.log(' ', concl.join('\n  '));

/* 手工核对：正方体里哪些线对是「共面 + 都垂直于同一条线」。
 *
 *   底面对边：AB ⊥ AD，CD ⊥ AD（正方形），AB 和 CD 都在底面 → AB ∥ CD ✓
 *   侧棱：AA1 ⊥ AB，BB1 ⊥ AB（都垂直底面边 AB）→ 但 AA1 和 BB1 共面（面 ABB1A1）✓
 *
 *   不该出现的：AB 和 AD 虽然共面、虽然都垂直某条线（AD ⊥ AB 自己不算），
 *   但它们互相垂直 —— 如果这里冒出 para_ll(line(A,B), line(A,D))，就是错的。
 */
/* 判断「结论里有这一条」—— 要把两种无序都归一化掉。
 *
 *   一是线名内部两点无序：line(A,B) 和 line(B,A) 是同一条线。
 *   二是 para_ll 两个参数无序：AB∥CD 和 CD∥AB 是同一件事。
 *
 *   原来只做了「把两个 line 同时翻转」这一种替换，于是
 *     para_ll(line(A,B), line(D,C))     ← 实际推出来的
 *     para_ll(line(A,B), line(C,D))     ← 期望的
 *   判不出来 —— 只翻了第二个 line 的第一个，第一个没翻，两个都对不上。
 *   结论其实推对了，是核对写错了，报了个假红。
 */
const canon = (s) => {
  const p = parse(s);
  if (!p) return s;
  const fix = (a) => {
    const m = /^line\((\w+),(\w+)\)$/.exec(a);
    if (!m) return a;
    const [x, y] = [m[1], m[2]].sort();
    return `line(${x},${y})`;
  };
  return `${p.pred}(${p.args.map(fix).sort().join(',')})`;
};
const has = (x) => concl.some(c => canon(c) === canon(x));

let pass = 0, fail = 0;
const ok = (c, name, extra) => {
  if (c) { pass++; console.log('  ✓', name); }
  else { fail++; console.log('  ✗', name, extra ?? ''); }
};

console.log('\n=== 四、核对 ===');
ok(has('para_ll(line(A,B), line(C,D))'), 'AB ∥ CD（底面对边）');
ok(has('para_ll(line(A,A1), line(B,B1))'), 'AA1 ∥ BB1（侧棱）');
ok(!has('para_ll(line(A,B), line(A,D))'), '没有 AB ∥ AD（它们垂直）');
ok(!has('para_ll(line(A,B), line(B,C))'), '没有 AB ∥ BC（它们垂直）');

// 每条结论都在同一个面里 —— 这是这条法则的前提，结论也该带着这个性质。
let allCoplanar = true;
for (const b of binds) {
  const pl = b['?pl'];
  if (!pl) { allCoplanar = false; break; }
}
ok(allCoplanar, '每条绑定都落在一个具体的面上');

console.log(`\n═══ 通过 ${pass} / 失败 ${fail} ═══`);
process.exit(fail ? 1 : 0);
