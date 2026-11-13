/**
 * 义原覆盖自检 —— 不问「推得对不对」，只问「该有的有没有」。
 *
 * 为什么需要这一层：
 *   oracle 全量扫描能发现「几何成立但闭包推不出」，那是事后查漏。
 *   它发现不了的是一种情况：某个格子本来就空着，而当前图形恰好用不上，
 *   于是 1600 项全过、0 缺口，看起来完好无损，实际上缺一整类定理。
 *   今天补「平行四边形对边平行」之前就是这样 —— 正方体靠正方形对角线绕过去了，
 *   只有换成长方体才露馅。
 *
 * 判据是课本的骨架，不是课本的清单：
 *   三种对象对（线线 / 线面 / 面面）× 两个方向（判定 = 低维→高维，性质 = 高维→低维）
 *   × 两种关系（平行 / 垂直）= 12 个格子。
 *   这个骨架是结构性的，不用读课本就能推出来；课本只是在每个格子里填了几条定理。
 *
 * 空格 = 缺口。不对称 = 嫌疑。
 *   「线面垂直」有两条性质，「面面垂直」只有一条 —— 这种不对称值得看一眼，
 *   但**不一定是错**：数学本来就不对称，硬凑对称会造出假定理。
 *   所以这里只报，不判。
 */

import fs from 'fs';
import { lawsFrom, parse } from './prove.js';

const SEM_PATH = new URL('./core/sememes.json', import.meta.url);

/** 谓词 → [对象对, 关系]。概念谓词（para_quad 这些）不参与矩阵。 */
const PRED_AXIS = {
  para_ll: ['线线', '平行'], perp_ll: ['线线', '垂直'],
  para_lp: ['线面', '平行'], perp_lp: ['线面', '垂直'],
  para_pp: ['面面', '平行'], perp_pp: ['面面', '垂直'],
};

/** 维度序：线线 < 线面 < 面面。判定往上走，性质往下走。 */
const LEVEL = { 线线: 0, 线面: 1, 面面: 2 };

/** 概念谓词 —— 前提里只有它们，说明这条法则吃的是「这是个什么图形」，不是「已知什么关系」。
 *  平行四边形对边平行、矩形邻边垂直、三线合一都属于这一档：
 *  它们不是从别的关系推出来的，是从概念本身推出来的。 */
const CONCEPT_PREDS = new Set([
  'para_quad', 'rect_quad', 'square_quad', 'rhombus_quad',
  'isosceles_tri', 'midpoint', 'share_vertex', 'equal',
]);

const AXES = ['线线', '线面', '面面'];
const RELS = ['平行', '垂直'];

/**
 * 一条法则在矩阵里落在哪一格。
 *
 * 结论定「对象对 + 关系」，前提里出现的**最高**层级定方向：
 *   前提比结论低 → 判定（低维推高维）
 *   前提比结论高 → 性质（高维推低维）
 *   同层         → 传递律
 *
 * 用「最高」而不是「最低」：面面垂直性质的前提里有 perp_pp（面面）、也有 perp_ll（线线，
 * 那是 AB⊥CD 这条辅助条件），按最低算会判成「混合」。真正起作用的是那条 perp_pp。
 */
function cellOf(law) {
  const c = parse(law.concludes);
  if (!c || !PRED_AXIS[c.pred]) return null;
  const [axis, rel] = PRED_AXIS[c.pred];

  const preLevels = [];
  let hasConcept = false;
  for (const p of law.premises) {
    const pp = parse(p);
    if (!pp) continue;
    if (PRED_AXIS[pp.pred]) preLevels.push(LEVEL[PRED_AXIS[pp.pred][0]]);
    else if (CONCEPT_PREDS.has(pp.pred)) hasConcept = true;
  }

  const cLevel = LEVEL[axis];
  let kind;
  if (!law.premises.length) kind = '公理/结构';
  else if (!preLevels.length && hasConcept) kind = '概念推论';
  else if (!preLevels.length) kind = '公理/结构';
  else {
    const maxPre = Math.max(...preLevels);
    if (maxPre < cLevel) kind = '判定';
    else if (maxPre > cLevel) kind = '性质';
    else kind = '同层/传递';
  }
  return { axis, rel, kind };
}


export function audit(sememes) {
  const laws = lawsFrom(sememes, ['solid_']);
  const grid = new Map();          // "线面|平行|判定" → [法则]
  const loose = [];                // 概念谓词等，不进矩阵

  for (const law of laws) {
    const cell = cellOf(law);
    if (!cell) { loose.push(law); continue; }
    const key = `${cell.axis}|${cell.rel}|${cell.kind}`;
    if (!grid.has(key)) grid.set(key, []);
    grid.get(key).push(law);
  }
  return { laws, grid, loose };
}

export function render(auditResult) {
  const { grid, loose, laws } = auditResult;
  const out = [];
  out.push(`义原法则 ${laws.length} 条，进矩阵 ${laws.length - loose.length} 条，概念/结构 ${loose.length} 条\n`);

  for (const rel of RELS) {
    out.push(`━━ ${rel} ━━`);
    for (const axis of AXES) {
      const cells = ['判定', '性质', '同层/传递', '概念推论', '公理/结构']
        .map(k => [k, grid.get(`${axis}|${rel}|${k}`) || []])
        .filter(([, v]) => v.length);
      if (!cells.length) {
        out.push(`  【${axis}】✗ 空 —— 这一类一条法则都没有`);
        continue;
      }
      for (const [kind, list] of cells) {
        out.push(`  【${axis}·${kind}】${list.length} 条`);
        for (const l of list) out.push(`      ${l.zh}`);
      }
    }
    out.push('');
  }

  if (loose.length) {
    // 三类东西不进矩阵，因为 12 格只管「平行 / 垂直」这一对关系：
    //   ① 概念事实（正方形是矩形、菱形是平行四边形）—— 管的是"是什么"，不是"什么关系"
    //   ② 位置关系（线在面内 in、不在面内 not_in、相交 meet）—— 第三种关系，
    //      既不是平行也不是垂直。硬塞进 12 格会把「线在面内」判成线面平行的亲戚，
    //      而它其实是所有线面判定的前提条件。
    //   ③ 零前提公理 —— 没有前提就没有方向，谈不上判定还是性质
    out.push('━━ 概念 / 位置 / 公理（不进 12 格矩阵）━━');
    for (const l of loose) out.push(`  ${l.zh}　${l.concludes}`);
  }
  return out.join('\n');
}

/** 空格、不对称、重复 —— 只报，不判。
 *
 *  只报「整格空」，不报「有判定无性质」。
 *    后者看着像缺口，其实是分类口径的必然结果：格子由**结论**定，
 *    而性质是高维推低维 —— 「面面平行的性质」结论是 para_lp（线面），
 *    自然落在【线面·性质】里，面面格子里就只剩判定。
 *    把这种当缺口报，等于逼着自己去凑一条不存在的高维性质，是造假定。
 *
 *  同理「线线·无判定」也不报：线线平行/垂直是最底层对象对，
 *    没有更低维的东西能推它，只能从概念来（中位线、平行四边形、三线合一）。
 *    矩阵里那一栏的「概念推论」就是它的判定。
 */
export function suspects(auditResult) {
  const { grid, laws } = auditResult;
  const out = [];

  // 同一结论有多条法则在管 —— 不算错，但通常是历史遗留：
  //   旧版把某条写成零前提公理，新版改成带概念的法则，两条并存的后果是
  //   proofMap 只记先到的那个，另一条永远看不见，看起来像没生效。
  // 判据必须是「结论 + 前提」都一样 —— 只看结论会把「面面平行判定」和
  //   「同一条线垂直于两个平面则两平面平行」判成重复，那是两条不同的判定路径，
  //   结论形式相同是正常的，不是历史遗留。
  const byShape = new Map();
  for (const l of laws) {
    const k = l.concludes + ' || ' + l.premises.join(' & ');
    if (!byShape.has(k)) byShape.set(k, { concl: l.concludes, names: [] });
    byShape.get(k).names.push(l.zh);
  }
  for (const { concl, names } of byShape.values()) {
    if (names.length > 1) out.push(`重复：${concl}  ← ${names.join(' / ')}`);
  }
  for (const rel of RELS) {
    for (const axis of AXES) {
      const has = ['判定', '性质', '同层/传递', '概念推论', '公理/结构']
        .some(k => (grid.get(`${axis}|${rel}|${k}`) || []).length);
      if (!has) out.push(`${rel}·${axis}：整格空着`);
    }
  }
  return out;
}

/**
 * 概念层级自检 —— 检查「正方形 ⊂ 菱形 ⊂ 平行四边形」这类包含链有没有断。
 *
 * 为什么要单独查这一层：
 *   12 格矩阵管的是「关系」（平行/垂直），管不了「概念」（这是不是正方形）。
 *   而概念的包含链一断，性质就传不下去 —— 「正方形对角线垂直」说不出为什么，
 *   就是因为缺了「正方形是菱形」这一环。结论照旧推得出（直接挂在正方形上），
 *   但原因链短了一截，系统只知道是这样、不知道为什么会这样。
 *
 * 判据：每条包含链从最具体的概念出发，能不能走到最一般的那个。
 */
const CHAINS = [
  ['square_quad', 'rect_quad', 'para_quad'],
  ['square_quad', 'rhombus_quad', 'para_quad'],
  ['rhombus_quad', 'para_quad'],
  ['rect_quad', 'para_quad'],
];

export function conceptChains(auditResult) {
  const { laws } = auditResult;
  // 概念包含边：前提只有一个概念谓词、结论也是概念谓词，就是一条包含边
  const edges = new Map();
  for (const l of laws) {
    if (l.premises.length !== 1) continue;
    const pre = parse(l.premises[0]), con = parse(l.concludes);
    if (!pre || !con) continue;
    if (!CONCEPT_PREDS.has(pre.pred) || !CONCEPT_PREDS.has(con.pred)) continue;
    if (pre.pred === con.pred) continue;
    if (!edges.has(pre.pred)) edges.set(pre.pred, []);
    edges.get(pre.pred).push({ to: con.pred, by: l.zh });
  }

  const out = [];
  for (const chain of CHAINS) {
    let cur = chain[0];
    const path = [cur];
    const steps = [];
    let ok = true;
    for (let i = 1; i < chain.length; i++) {
      const e = (edges.get(cur) || []).find(x => x.to === chain[i]);
      if (!e) { ok = false; break; }
      steps.push(e.by);
      cur = chain[i];
      path.push(cur);
    }
    out.push({ chain, ok, path, steps });
  }
  return out;
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  const J = JSON.parse(fs.readFileSync(SEM_PATH, 'utf8'));
  const r = audit(J.entries);
  console.log(render(r));
  const s = suspects(r);
  console.log('\n━━ 空格与不对称（只报不判）━━');
  if (!s.length) console.log('  无');
  else for (const x of s) console.log(`  ⚠ ${x}`);

  console.log('\n━━ 概念包含链（断了就传不下去）━━');
  for (const c of conceptChains(r)) {
    const t = c.chain.join(' → ');
    console.log(c.ok ? `  ✓ ${t}` : `  ✗ ${t}　断在 ${c.path[c.path.length-1]}`);
    if (c.ok) console.log(`      经由：${c.steps.join(' → ')}`);
  }
}
