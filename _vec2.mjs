/**
 * 对照实验 —— 主题维度到底是不是必需的？
 *
 * 为什么非跑这个：
 *   v1 的 100% 是同义反复（主题我标的，判据也是主题），证明不了任何事。
 *   真正的问题是：不人工标主题，光靠义原自带的结构字段，能不能自己聚出主题？
 *
 *   能 → 3597 条全自动编码，这条路走得通
 *   不能 → 每条义原都要人工标主题，3597 条做不完，得换方案
 *
 * 四个条件一起跑，才看得出主题维度贡献了多少：
 *   A 全维度      （结构 + 主题）
 *   B 去主题      （只有结构）  ← 关键
 *   C 只主题      （对照，看主题单独能分多开）
 *   D 打乱主题    （置换检验，看判据会不会被骗）
 */

import fs from 'fs';

const J = JSON.parse(fs.readFileSync(new URL('./core/sememes.json', import.meta.url), 'utf8'));
const arr = Array.isArray(J.entries) ? J.entries : Object.values(J.entries);

const PRED_ARGS = {
  perp_ll: ['L','L'], para_ll: ['L','L'], meet: ['L','L'], share_vertex: ['L','L'],
  perp_lp: ['L','P'], para_lp: ['L','P'], in: ['L','P'], not_in: ['L','P'],
  perp_pp: ['P','P'], para_pp: ['P','P'],
  meet_planes: ['P','P','L'],
  point_in: ['PT','P'], midpoint: ['PT','L'],
  equal: ['?','?'],
};

function split(f) {
  const m = /^([a-z_]+)\((.+)\)$/.exec(String(f).trim());
  if (!m) return null;
  return { pred: m[1], args: m[2].split(',').map(s => s.trim()) };
}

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

const laws = arr.filter(e => THEME_OF[e.zh]);

/** mode: 'full' | 'struct' | 'theme'；themeOverride 用于置换检验 */
function encode(e, mode, themeOverride) {
  const dims = [];
  const add = (n, v = 1) => dims.push([n, v]);
  const c = e.concludes ? split(e.concludes) : null;
  const prems = (e.premises || []).map(split).filter(Boolean);

  if (mode !== 'theme') {
    add(`结论:${c ? c.pred : 'none'}`);
    const at = c ? (PRED_ARGS[c.pred] || []) : [];
    add(`参数1:${at[0] || '-'}`);
    add(`参数2:${at[1] || '-'}`);
    const n = prems.length;
    add(`前提数:${n >= 5 ? '5+' : n}`);
    const cnt = {};
    for (const p of prems) cnt[p.pred] = (cnt[p.pred] || 0) + 1;
    for (const [k, v] of Object.entries(cnt)) add(`用到:${k}`, v / Math.max(n, 1));
    add(`自指:${c && cnt[c.pred] ? '是' : '否'}`);
    add(`图形:${e.applies_to || '通用'}`);
    if (e.only_concrete) add('仅具体');
    if (e.strict_premises) add('有严格前提');
  }

  if (mode !== 'struct') {
    const th = themeOverride ? (themeOverride[e.zh] || []) : (THEME_OF[e.zh] || []);
    for (const t of th) add(`主题:${t}`, 3);
  }
  return dims;
}

function sim(a, b) {
  let dot = 0, na = 0, nb = 0;
  const bm = new Map(b);
  for (const [k, v] of a) {
    na += v * v;
    const w = bm.get(k);
    if (w) dot += v * w;
  }
  for (const [, v] of b) nb += v * v;
  return (!na || !nb) ? 0 : dot / Math.sqrt(na * nb);
}

const themesOf = e => new Set(THEME_OF[e.zh] || []);
const predsOf = e => {
  const s = new Set();
  if (e.concludes) { const c = split(e.concludes); if (c) s.add(c.pred); }
  for (const p of (e.premises || []).map(split)) if (p) s.add(p.pred);
  return s;
};

function run(mode, themeOverride, label) {
  const vecs = laws.map(e => encode(e, mode, themeOverride));
  let strict = 0, loose = 0, total = 0;
  const misses = [];

  for (let i = 0; i < laws.length; i++) {
    const ranked = [];
    for (let j = 0; j < laws.length; j++) {
      if (i === j) continue;
      ranked.push({ j, s: sim(vecs[i], vecs[j]) });
    }
    ranked.sort((x, y) => y.s - x.s);
    for (const t of ranked.slice(0, 3)) {
      const A = laws[i], B = laws[t.j];
      const th = [...themesOf(A)].filter(x => themesOf(B).has(x));
      const pa = predsOf(A), pb = predsOf(B);
      const chain = (A.concludes && split(A.concludes) && pb.has(split(A.concludes).pred))
                 || (B.concludes && split(B.concludes) && pa.has(split(B.concludes).pred));
      const ok = th.length > 0 || chain;
      total++;
      if (ok) loose++;
      // 严格：除了对，还得真的够近（s ≥ 0.5）。0.25 的“对”是噪声碰对了。
      if (ok && t.s >= 0.5) strict++;
      else misses.push(`${A.zh} → ${B.zh}  s=${t.s.toFixed(3)} ${ok ? '(对但太远)' : '(错)'}`);
    }
  }
  console.log(`【${label}】宽松 ${loose}/${total} = ${(loose/total*100).toFixed(1)}%　严格 ${strict}/${total} = ${(strict/total*100).toFixed(1)}%`);
  return { loose: loose/total, strict: strict/total, misses };
}

console.log(`样本 ${laws.length} 条，每条看 top-3\n`);

const A = run('full',   null, 'A 全维度');
const B = run('struct', null, 'B 去主题（只有结构字段）');
const C = run('theme',  null, 'C 只主题');

// 置换检验：把主题随机打乱，看判据会不会被骗
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const names = laws.map(e => e.zh);
const perm = {};
const vals = shuffle(names.map(n => THEME_OF[n]));
names.forEach((n, i) => perm[n] = vals[i]);
const D = run('full', perm, 'D 打乱主题（置换检验）');

console.log('\n=== B（去主题）落空的近邻 ===');
for (const m of B.misses.slice(0, 20)) console.log('  ' + m);

console.log('\n=== 判读 ===');
if (B.strict >= 0.6) {
  console.log('  结构字段自己就能聚 → 全自动编码可行，3597 条能扩');
} else {
  console.log('  结构字段不够，必须人工主题 → 3597 条做不完');
  console.log(`  主题维度贡献：严格命中 ${(A.strict*100).toFixed(0)}% vs 去掉后 ${(B.strict*100).toFixed(0)}%，差 ${((A.strict-B.strict)*100).toFixed(0)}pp`);
}
if (D.strict > A.strict - 0.15) {
  console.log('  ⚠ 置换后命中率没掉多少 → 判据本身有问题，A 的分数不可信');
} else {
  console.log('  置换后明显掉分 → 判据有效，A 的分数可读');
}
