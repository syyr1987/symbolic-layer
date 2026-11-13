/**
 * 定理发现 —— 把一个图形上所有能证的关系全挖一遍。
 *
 * 不做抽象，只做枚举：枚举所有原子目标，逐个跑证明，把证出来的记下来。
 * 抽象的活儿留给后面判断 —— 机器负责穷举，人负责看出哪条值得变成定理。
 */
import fs from 'fs';
import { prove } from './prove.js';
import { solidFacts, makeInvalid } from './solid_prove.js';
import { lawsFrom } from './prove.js';

const SEM = JSON.parse(fs.readFileSync('./core/sememes.json', 'utf8')).entries;
const kind = process.argv[2] || 'cube';
const onlyArg = process.argv[3] || null;   // 只跑某类谓词

const facts = solidFacts(kind);
// 不按「前提是否为空」过滤。
//   cube_edge_perp_base、square_diag_perp、cube_faces_perp、cube_edges_parallel
//   这几条前提为空、结论全常量 —— 它们是正方体的定义性质，不是噪音。
//   全常量结论在 allBinds 里走 unify，只在目标完全一致时匹配，不会乱绑。
//   之前一刀切成 premises.length > 0，等于把「侧棱垂直底面」这条公理扔了，
//   于是 AA1 ⊥ 平面 ABCD 得靠别的路径绕出来。
const laws = lawsFrom(SEM, ['solid_'])
  .filter(l => !l.applies_to || l.applies_to === kind)
  .filter(l => l.key !== 'rule_line_in_face|线在面内');

const lines = new Set(), planes = new Set();
for (const f of facts) {
  const m = /^in\(([^,]+),\s*([^)]+)\)$/.exec(f);
  if (m) { lines.add(m[1].trim()); planes.add(m[2].trim()); }
}
const L = [...lines].sort(), P = [...planes].sort();
console.log(`图形 ${kind}：${L.length} 条线，${P.length} 个面，${facts.length} 条事实，${laws.length} 条法则`);

const PREDS = {
  perp_lp: () => L.flatMap(x => P.map(y => [`perp_lp(${x}, ${y})`, x, y])),
  para_lp: () => L.flatMap(x => P.map(y => [`para_lp(${x}, ${y})`, x, y])),
  perp_ll: () => L.flatMap((x, i) => L.slice(i + 1).map(y => [`perp_ll(${x}, ${y})`, x, y])),
  para_ll: () => L.flatMap((x, i) => L.slice(i + 1).map(y => [`para_ll(${x}, ${y})`, x, y])),
  perp_pp: () => P.flatMap((x, i) => P.slice(i + 1).map(y => [`perp_pp(${x}, ${y})`, x, y])),
  para_pp: () => P.flatMap((x, i) => P.slice(i + 1).map(y => [`para_pp(${x}, ${y})`, x, y])),
};

const ALL = ['perp_lp','para_lp','perp_ll','para_ll','perp_pp','para_pp'];
const only = onlyArg ? [onlyArg] : ALL;
const cache = new Map();
const invalid = makeInvalid(facts);
const targets = [];
for (const pred of only) targets.push(...PREDS[pred]());

// 迭代加深 —— 每轮把证出来的结论并进事实池，下一轮直接用。
//
//   这是 RSI 的核心机制：证出来的东西不能扔。
//   `AC1 ⊥ 平面 A1BD` 直接证要 23 秒还失败，因为搜索得同时扛住
//   「AC1 ⊥ BD」和「AC1 ⊥ BA1」两条十几步的链，中途还要试一堆不成立的组合。
//   但先把这两条单独证出来、当成已知事实喂进去，目标本身只要 6 步 15ms。
//
//   顺序是：浅的先证 → 沉淀 → 深的用沉淀过的浅结论。
//   和人的做法一样：先记住几个常用结论，再拿它们拼复杂证明。
const SYMPRED = new Set(['perp_ll', 'para_ll', 'meet', 'perp_pp', 'para_pp']);
function addWithSym(set, f) {
  set.add(f);
  const m = /^(\w+)\(([^,]+), ([^)]+)\)$/.exec(f);
  if (m && SYMPRED.has(m[1])) set.add(`${m[1]}(${m[3]}, ${m[2]})`);
}

const pool = new Set(facts);
const found = [];
const t0 = Date.now();
const rounds = [];
for (let d = 3; d <= 4; d++) {
  const fresh = [];
  for (const [goal] of targets) {
    if (pool.has(goal)) continue;
    const res = prove(goal, [...pool], laws, { maxDepth: d, maxNodes: 4000, cache, invalid });
    if (res.ok) {
      fresh.push({ goal, steps: res.steps.length, depth: d,
                   by: [...new Set(res.steps.filter(s => s.by !== 'fact').map(s => s.by))] });
    }
  }
  if (!fresh.length) break;
  for (const f of fresh) { addWithSym(pool, f.goal); found.push(f); }
  rounds.push({ d, n: fresh.length });
  process.stderr.write(`  轮 ${d}：新增 ${fresh.length}，池 ${pool.size}\n`);
}
const ms = Date.now() - t0;
console.log(`枚举 ${targets.length} 个目标，证出 ${found.length} 个，耗时 ${ms}ms`);
console.log(`迭代轮次：${rounds.map(r => `d${r.d}=${r.n}`).join('  ')}`);
console.log(`事实池：${facts.length} → ${pool.size}\n`);


found.sort((a, b) => a.steps - b.steps || a.goal.localeCompare(b.goal));
const bySteps = {};
for (const f of found) (bySteps[f.steps] ||= []).push(f);

for (const [k, arr] of Object.entries(bySteps).sort((a, b) => a[0] - b[0])) {
  console.log(`── ${k} 步（${arr.length} 个）`);
  for (const f of arr.slice(0, 40)) console.log(`   ${f.goal}   [${f.by.join(' / ')}]`);
  if (arr.length > 40) console.log(`   ... 还有 ${arr.length - 40} 个`);
}
fs.writeFileSync(`/tmp/discover_${kind}${onlyArg ? '_' + onlyArg : ''}.json`, JSON.stringify(found, null, 1));
