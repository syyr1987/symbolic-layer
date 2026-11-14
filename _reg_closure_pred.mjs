/**
 * 谓词闭合性检查：一条法则的每个前提，库里有没有别的法则能把它产出来。
 *
 * 为什么要有这个检查：前四条法则（距离、韦达、递推、弦长）各自都能算，
 * 但「各自能算」和「串起来能算」是两件事。串不起来的原因不在算法，
 * 在谓词层 —— 一条法则说「我需要 quadratic_equation(?eq,?a,?b,?c)」，
 * 如果库里没有任何法则 concludes 这个谓词，那这个前提就是悬空的：
 * 它说的是「只要有人给我 a、b、c」，而没人负责给。
 *
 * 这就是「一到计算就搞出计算层」的另一种形态：谓词层写满了需求，
 * 但没人写供给，于是真正的供给只能由调用方在外面用 if-else 补。
 *
 * 这个检查只查「名 + 参数个数」对得上，不查参数类型和绑定 —— 后者需要
 * 类型系统，现在没有。所以它是个必要条件，不是充分条件：闭合了不代表
 * 一定能串（变量怎么对上还没解决），但悬空了一定串不起来。
 */
import fs from 'fs';

const j = JSON.parse(fs.readFileSync('./core/sememes.json', 'utf8'));
const E = j.entries;

const parsePred = s => {
  const m = String(s).match(/^([A-Za-z_][A-Za-z0-9_]*)\s*\((.*)\)\s*$/);
  if (!m) return { name: String(s).trim(), arity: null };
  const args = m[2].split(',').map(x => x.trim()).filter(Boolean);
  return { name: m[1], arity: args.length };
};

const producers = new Map();   // 谓词名 → [{key, arity}]
const demands = new Map();     // 谓词名 → [{key, arity}]
let nConc = 0, nPrem = 0;

for (const [k, e] of Object.entries(E)) {
  if (e.concludes) {
    const p = parsePred(e.concludes);
    nConc++;
    if (!producers.has(p.name)) producers.set(p.name, []);
    producers.get(p.name).push({ key: k, arity: p.arity });
  }
  for (const pr of (e.premises || [])) {
    const p = parsePred(pr);
    nPrem++;
    if (!demands.has(p.name)) demands.set(p.name, []);
    demands.get(p.name).push({ key: k, arity: p.arity });
  }
}

// 基础谓词是题面给的，不是缺供给。不分开就会把「点在圆上」算成缺产出者 ——
//   闭合率被严重低估，而真正缺的那几条反而淹在里面看不见。
const GIVEN = new Set(j.given_predicates || []);

let closed = 0, arityBad = 0, given = 0, dangling = 0;
const danglingBy = new Map();
for (const [name, ds] of demands) {
  const ps = producers.get(name) || [];
  for (const d of ds) {
    if (ps.some(p => p.arity === d.arity)) closed++;
    else if (ps.length) arityBad++;
    else if (GIVEN.has(name)) given++;
    else {
      dangling++;
      if (!danglingBy.has(name)) danglingBy.set(name, []);
      danglingBy.get(name).push(d.key);
    }
  }
}

let ok = 0, bad = 0;
const chkTrue = (name, cond, extra = '') => {
  cond ? ok++ : bad++;
  console.log(`${cond ? '✓' : '✗'} ${name}${extra ? `　${extra}` : ''}`);
};

console.log('=== 谓词层规模 ===');
console.log(`  法则 ${Object.keys(E).length} 条，带 concludes 的 ${nConc} 条，带 premises 的 ${demands.size ? [...demands.values()].reduce((a, b) => a + b.length, 0) : 0} 条需求`);
console.log(`  前提需求共 ${nPrem} 条：闭合 ${closed}，题面给定 ${given}，参数个数不符 ${arityBad}，悬空 ${dangling}`);
if (nPrem) {
  const pct = (closed / nPrem * 100).toFixed(1);
  const pct2 = ((closed + given) / nPrem * 100).toFixed(1);
  console.log(`  其中「有产出者」${pct}%，「有产出者或本来就是题面」${pct2}%`);
}

console.log('\n=== 悬空最多的谓词（前 12）===');
const top = [...danglingBy.entries()].sort((a, b) => b[1].length - a[1].length).slice(0, 12);
for (const [name, ks] of top) {
  console.log(`  ${name}　${ks.length} 条需求，0 个产出者　例：${ks[0]}`);
}

console.log('\n=== 这一轮关心的那条链 ===');
{
  // 直线与椭圆交于 A、B 求弦长，人是怎么算的：
  //   联立 → 二次方程系数 a、b、c → 韦达给 |x1-x2| → 乘 sqrt(1+k²)
  const chain = [
    ['line_conic_intersect|直线与圆锥曲线联立', 'quadratic_equation'],
    ['vieta|韦达定理', 'vieta'],
    ['chord_length|弦长公式', 'vieta'],
  ];
  for (const [key, need] of chain) {
    const e = E[key];
    const ps = producers.get(need) || [];
    console.log(`  ${key}`);
    if (e.premises && e.premises.length) {
      for (const pr of e.premises) {
        const p = parsePred(pr);
        const prod = (producers.get(p.name) || []);
        const hit = prod.some(x => x.arity === p.arity);
        console.log(`    需要 ${pr}　→　${hit ? `有产出者：${prod.filter(x => x.arity === p.arity).map(x => x.key).join('、')}` : '悬空'}`);
      }
    } else {
      console.log(`    没有声明前提`);
    }
    if (e.concludes) console.log(`    产出 ${e.concludes}`);
  }

  const c1 = (producers.get('quadratic_equation') || []).some(p => p.arity === 4);
  const c2 = (producers.get('vieta') || []).some(p => p.arity === 6);
  chkTrue('「联立」产出的 quadratic_equation 能被「韦达」当前提用', c1);
  chkTrue('「韦达」产出的 vieta(?a,?b,?c,?sum,?product,?diff) 能被「弦长」当前提用', c2);
  chkTrue('这条链三层全部闭合（联立 → 韦达 → 弦长）', c1 && c2);
}

console.log('\n=== 但闭合不等于能自动串 ===');
{
  // 诚实地说清楚这一轮验到了哪一步、没验到哪一步。
  console.log('  闭合检查只回答「有没有人产出这个谓词」，不回答：');
  console.log('    1. 变量怎么对上 —— 联立的 ?a 和韦达的 ?a 是同一个 a 吗？没有绑定机制。');
  console.log('    2. 谁先跑 —— 没有依赖图，没有拓扑排序，调用顺序仍由调用方决定。');
  console.log('    3. 参数类型 —— 没有类型系统，?eq 是方程还是数都分不出来。');
  console.log('  所以「串」目前是：人按谓词链写代码，机器能检查这条链闭不闭合。');
  console.log('  自动调度是下一步的事，不是这一轮假装做到了的事。');
}

console.log(`\n${bad === 0 ? '全部通过' : '有失败'}：${ok}/${ok + bad}`);
process.exit(bad === 0 ? 0 : 1);
