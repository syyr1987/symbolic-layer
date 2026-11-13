/**
 * 手工向量实验 —— 义原能不能靠手工分配的维度自己聚出主题
 *
 * 为什么做这个：
 *   今天的哨兵靠全量扫描（1600 项）找缺口，领域一大就 O(n²) 跑不动。
 *   如果义原能被编码成「每一维都有名字」的向量，近邻就能当探照灯，
 *   只扫可疑区域，把 O(n²) 降到只扫邻近。
 *
 * 关键约束：维度必须有名字。
 *   3597 维黑盒等于回到不可审计 —— 不知道为什么近，就不知道为什么推荐。
 *   这里每一维都写成 `组:值`，近邻的「为什么近」可以直接打印出来。
 */

import fs from 'fs';

const J = JSON.parse(fs.readFileSync(new URL('./core/sememes.json', import.meta.url), 'utf8'));
const arr = Array.isArray(J.entries) ? J.entries : Object.values(J.entries);

// ── 谓词 → 参数类型。向量里「参数是线还是面」全靠这张表 ──
const PRED_ARGS = {
  perp_ll: ['L','L'], para_ll: ['L','L'], meet: ['L','L'], share_vertex: ['L','L'],
  perp_lp: ['L','P'], para_lp: ['L','P'], in: ['L','P'], not_in: ['L','P'],
  perp_pp: ['P','P'], para_pp: ['P','P'],
  meet_planes: ['P','P','L'],
  point_in: ['PT','P'], midpoint: ['PT','L'],
  equal: ['?','?'],
};

const PREDS = ['perp_ll','para_ll','meet','perp_lp','para_lp','perp_pp','para_pp',
               'in','not_in','meet_planes','point_in','midpoint','share_vertex','equal','other','none'];
const ARGT = ['L','P','PT','-'];            // 线 / 面 / 点 / 无
const THEMES = ['垂直','平行','判定','性质','传递','结构事实','度量','平面内'];

/** 解析 `pred(a, b)`，拿谓词名和参数列表。 */
function split(f) {
  const m = /^([a-z_]+)\((.+)\)$/.exec(String(f).trim());
  if (!m) return null;
  return { pred: m[1], args: m[2].split(',').map(s => s.trim()) };
}

/**
 * 主题标签 —— 这一段是**手工**的，也就是「手工分配权重」真正动手的地方。
 *
 * 为什么不自动推：这 25 条里 19 条 up 只有 theorem|定理，靠上位义原分不开
 *   「线面垂直判定」和「线面平行判定」。要分开只能看语义，语义目前只能人工标。
 *   20 条能人工标，3597 条不能 —— 这是这条路真实的上限，先记着。
 */
const THEME_OF = {
  '线面垂直判定':                 ['垂直','判定'],
  '面面垂直判定':                 ['垂直','判定'],
  '线面平行判定':                 ['平行','判定'],
  '面面平行判定':                 ['平行','判定'],
  '线面平行性质':                 ['平行','性质'],
  '正方形对角线互相垂直':         ['垂直','结构事实'],
  '正方体侧棱垂直底面':           ['垂直','结构事实'],
  '正方体对棱平行':               ['平行','结构事实'],
  '正方体相邻面垂直':             ['垂直','结构事实'],
  '线面垂直推线线垂直':           ['垂直','性质'],
  '平行传递':                     ['平行','传递'],
  '一垂则全垂':                   ['垂直','平行','性质'],
  '线在面内':                     ['平面内'],
  '平行线一垂则面垂':             ['垂直','平行'],
  '面面平行性质':                 ['平行','性质'],
  '面面平行推线面平行':           ['平行','性质'],
  '三角形中位线定理':             ['平行','平面内'],
  '面面垂直性质':                 ['垂直','性质'],
  '垂直于同一平面的两直线平行':   ['垂直','平行'],
  '同一条线垂直于两个平面则两平面平行': ['垂直','平行'],
  '球的体积':                     ['度量'],
  '球的表面积':                   ['度量'],
  '二面角':                       ['度量'],
  '线面角':                       ['度量'],
  '异面直线所成角':               ['度量'],
};

/** 编码成向量 + 维度名。每一维的名字就是「为什么近」的理由。 */
function encode(e) {
  const dims = [];   // [名字, 值]
  const add = (name, v = 1) => dims.push([name, v]);

  const c = e.concludes ? split(e.concludes) : null;
  const prems = (e.premises || []).map(split).filter(Boolean);

  // ── 1. 结论谓词 ──
  add(`结论:${c && PREDS.includes(c.pred) ? c.pred : 'none'}`);

  // ── 2. 结论参数类型 ──
  const at = c ? (PRED_ARGS[c.pred] || []) : [];
  add(`参数1:${at[0] || '-'}`);
  add(`参数2:${at[1] || '-'}`);

  // ── 3. 前提条数 ──
  const n = prems.length;
  add(`前提数:${n >= 5 ? '5+' : n}`);

  // ── 4. 前提谓词（multi-hot，按条数归一）──
  const cnt = {};
  for (const p of prems) cnt[p.pred] = (cnt[p.pred] || 0) + 1;
  for (const [k, v] of Object.entries(cnt)) add(`用到:${k}`, v / Math.max(n, 1));

  // ── 5. 结论谓词是否出现在前提里 ──
  //     区分「传递型」（结论=前提同谓词，如平行传递）和「转换型」（谓词变了）。
  add(`自指:${c && cnt[c.pred] ? '是' : '否'}`);

  // ── 6. 图形标签 ──
  add(`图形:${e.applies_to || '通用'}`);
  if (e.only_concrete) add('仅具体');
  if (e.strict_premises) add('有严格前提');

  // ── 7. 主题（手工，权重 ×3 —— 谓词完全不同的两条只能靠主题才近）──
  for (const t of (THEME_OF[e.zh] || [])) add(`主题:${t}`, 3);

  return dims;
}

/** 余弦相似度 + 逐维贡献（用来解释「为什么近」）。 */
function sim(a, b) {
  const m = new Map();
  for (const [k, v] of a) m.set(k, (m.get(k) || 0) + v * v);
  let dot = 0; const contrib = [];
  const bm = new Map(b);
  for (const [k, v] of a) {
    const w = bm.get(k);
    if (w) { dot += v * w; contrib.push([k, v * w]); }
  }
  let na = 0, nb = 0;
  for (const [, v] of a) na += v * v;
  for (const [, v] of b) nb += v * v;
  if (!na || !nb) return { s: 0, why: [] };
  contrib.sort((x, y) => y[1] - x[1]);
  return { s: dot / Math.sqrt(na * nb), why: contrib.slice(0, 3) };
}

const laws = arr.filter(e => THEME_OF[e.zh]);
const vecs = laws.map(encode);
const themesOf = e => new Set(THEME_OF[e.zh] || []);
const predsOf  = e => {
  const s = new Set();
  const c = e.concludes ? split(e.concludes) : null;
  if (c) s.add(c.pred);
  for (const p of (e.premises || []).map(split)) if (p) s.add(p.pred);
  return s;
};

console.log(`样本 ${laws.length} 条\n`);

let hit = 0, total = 0;
const rows = [];

for (let i = 0; i < laws.length; i++) {
  const ranked = [];
  for (let j = 0; j < laws.length; j++) {
    if (i === j) continue;
    ranked.push({ j, ...sim(vecs[i], vecs[j]) });
  }
  ranked.sort((x, y) => y.s - x.s);
  const top = ranked.slice(0, 3);

  // 命中判据（先定后跑）：
  //   主题有交集 → 同族命中
  //   一方结论谓词出现在另一方前提里 → 推理链命中
  let hits = 0;
  const topStr = top.map(t => {
    const A = laws[i], B = laws[t.j];
    const th = [...themesOf(A)].filter(x => themesOf(B).has(x));
    const pa = predsOf(A), pb = predsOf(B);
    const chain = (A.concludes && split(A.concludes) && pb.has(split(A.concludes).pred))
               || (B.concludes && split(B.concludes) && pa.has(split(B.concludes).pred));
    const ok = th.length > 0 || chain;
    if (ok) hits++;
    return { ...t, name: B.zh, th, chain, ok };
  });
  total += 3; hit += hits;
  rows.push({ name: laws[i].zh, hits, top: topStr });
}

console.log('=== 每条法则的 top-3 近邻 ===\n');
for (const r of rows) {
  console.log(`${r.name}　命中 ${r.hits}/3`);
  for (const t of r.top) {
    const tag = t.ok ? (t.th.length ? `同族[${t.th.join('+')}]` : '推理链') : '✗ 落空';
    const why = t.why.map(([k, v]) => `${k}(${v.toFixed(2)})`).join(' ');
    console.log(`   ${t.s.toFixed(3)}  ${t.name.padEnd(24, '　')} ${tag}`);
    console.log(`          因为：${why}`);
  }
  console.log('');
}

console.log(`=== 总命中率 ${hit}/${total} = ${(hit / total * 100).toFixed(1)}% ===`);

// 判据（跑之前就写死了）：
//   ≥70% → 维度设计有效，扩到全库
//   50~70% → 调维度
//   <50%  → 方向不对，停
const rate = hit / total;
console.log(rate >= 0.7 ? '→ 有效，可以扩'
          : rate >= 0.5 ? '→ 半有效，需要调维度'
          : '→ 不行，方向有问题');
