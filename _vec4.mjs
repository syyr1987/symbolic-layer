/**
 * F 组 —— 向量相似度能不能预测「法则真的连着用」？
 *
 * 前面 A~E 的判据都是我标的主题，随机基线 49%，说服力有限。
 * 这里换成完全客观的判据：闭包里每条结论的证明用了哪条法则（proofMap），
 *   于是能统计出「法则 A 的结论被法则 B 当前提用」的真实频次。
 *
 *   共现高 = 推理上真的相邻（客观，来自运行数据）
 *   向量近 = 我们认为它们像
 *
 *   两者正相关 → 向量能当推理索引（探照灯）
 *   不相关     → 向量只是语义分类，当不了索引
 *
 * 同时做置换检验：打乱语义极性，看相关性掉不掉。
 */

import fs from 'fs';

const SEM = JSON.parse(fs.readFileSync(new URL('./core/sememes.json', import.meta.url), 'utf8'));
const arr = Array.isArray(SEM.entries) ? SEM.entries : Object.values(SEM.entries);
const CL = JSON.parse(fs.readFileSync(new URL('./core/closure.json', import.meta.url), 'utf8'));

const PRED_ARGS = {
  perp_ll: ['L','L'], para_ll: ['L','L'], meet: ['L','L'], share_vertex: ['L','L'],
  perp_lp: ['L','P'], para_lp: ['L','P'], in: ['L','P'], not_in: ['L','P'],
  perp_pp: ['P','P'], para_pp: ['P','P'],
  meet_planes: ['P','P','L'],
  point_in: ['PT','P'], midpoint: ['PT','L'], equal: ['?','?'],
};
const PRED_SEM = {
  perp_ll: '垂直', perp_lp: '垂直', perp_pp: '垂直',
  para_ll: '平行', para_lp: '平行', para_pp: '平行',
  in: '包含', not_in: '包含', point_in: '包含',
  meet: '相交', meet_planes: '相交',
  midpoint: '中点', share_vertex: '共用', equal: '相等',
};

function split(f) {
  const m = /^([a-z_]+)\((.+)\)$/.exec(String(f).trim());
  return m ? { pred: m[1], args: m[2].split(',').map(s => s.trim()) } : null;
}

/** 只要跟推理结构有关的法则（有 concludes/premises 的） */
const laws = arr.filter(e => e.concludes && Array.isArray(e.premises) && e.premises.length);
const lawNames = laws.map(e => e.zh);

function encode(e, useSem = true) {
  const dims = [];
  const add = (n, v = 1) => dims.push([n, v]);
  const c = split(e.concludes);
  const prems = (e.premises || []).map(split).filter(Boolean);

  add(`结论:${c.pred}`);
  const at = PRED_ARGS[c.pred] || [];
  add(`参数1:${at[0] || '-'}`);
  add(`参数2:${at[1] || '-'}`);
  add(`前提数:${Math.min(prems.length, 5)}`);
  const cnt = {};
  for (const p of prems) cnt[p.pred] = (cnt[p.pred] || 0) + 1;
  for (const [k, v] of Object.entries(cnt)) add(`用到:${k}`, v / Math.max(prems.length, 1));
  add(`自指:${cnt[c.pred] ? '是' : '否'}`);
  add(`图形:${e.applies_to || '通用'}`);
  if (e.only_concrete) add('仅具体');
  if (e.strict_premises) add('有严格前提');

  if (useSem) {
    if (PRED_SEM[c.pred]) add(`语义:${PRED_SEM[c.pred]}`, 2);
    const seen = new Set();
    for (const p of prems) {
      const s = PRED_SEM[p.pred];
      if (s && !seen.has(s)) { add(`语义:${s}`, 1); seen.add(s); }
    }
  }
  return dims;
}

function sim(a, b) {
  let dot = 0, na = 0, nb = 0;
  const bm = new Map(b);
  for (const [k, v] of a) { na += v * v; const w = bm.get(k); if (w) dot += v * w; }
  for (const [, v] of b) nb += v * v;
  return (!na || !nb) ? 0 : dot / Math.sqrt(na * nb);
}

// ── 客观共现：A 的结论被 B 当前提用了多少次（cube + cuboid 合并）──
const cooc = new Map();
const bump = (a, b) => {
  if (!a || !b || a === b) return;
  const k = [a, b].sort().join(' || ');
  cooc.set(k, (cooc.get(k) || 0) + 1);
};
for (const kind of ['cube', 'cuboid']) {
  const pm = CL[kind]?.proofMap || {};
  for (const [, pr] of Object.entries(pm)) {
    if (!pr || !pr.law) continue;
    for (const p of (pr.premises || [])) {
      const pp = pm[p];
      if (pp && pp.law) bump(pr.law, pp.law);
    }
  }
}

const pairs = [...cooc.entries()]
  .map(([k, v]) => { const [a, b] = k.split(' || '); return { a, b, n: v }; })
  .filter(p => lawNames.includes(p.a) && lawNames.includes(p.b));

console.log(`法则 ${laws.length} 条；真实共现对 ${pairs.length} 对\n`);
console.log('=== 共现次数最高的 12 对（客观：推理上真的连着用）===');
pairs.sort((x, y) => y.n - x.n);
for (const p of pairs.slice(0, 12)) console.log(`  ${String(p.n).padStart(3)}  ${p.a} ↔ ${p.b}`);

// ── Spearman 秩相关 ──
function spearman(xs, ys) {
  const rank = a => {
    const idx = a.map((v, i) => [v, i]).sort((p, q) => p[0] - q[0]);
    const r = new Array(a.length);
    let i = 0;
    while (i < idx.length) {
      let j = i;
      while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++;
      const avg = (i + j) / 2 + 1;
      for (let k = i; k <= j; k++) r[idx[k][1]] = avg;
      i = j + 1;
    }
    return r;
  };
  const rx = rank(xs), ry = rank(ys);
  const n = xs.length;
  const mx = rx.reduce((a, b) => a + b, 0) / n, my = ry.reduce((a, b) => a + b, 0) / n;
  let num = 0, dx = 0, dy = 0;
  for (let i = 0; i < n; i++) {
    num += (rx[i] - mx) * (ry[i] - my);
    dx += (rx[i] - mx) ** 2; dy += (ry[i] - my) ** 2;
  }
  return num / Math.sqrt(dx * dy);
}

function evaluate(useSem, label) {
  const vecs = laws.map(e => encode(e, useSem));
  const idx = Object.fromEntries(lawNames.map((n, i) => [n, i]));
  const cs = [], ss = [];
  for (const p of pairs) {
    cs.push(p.n);
    ss.push(sim(vecs[idx[p.a]], vecs[idx[p.b]]));
  }
  const rho = spearman(cs, ss);
  console.log(`\n【${label}】与共现次数的 Spearman ρ = ${rho.toFixed(3)}　（${pairs.length} 对）`);

  // 分开看：共现 ≥5 的「强相关对」和 =1 的「弱相关对」，向量分不分得开
  const strong = pairs.filter(p => p.n >= 5).map(p => sim(vecs[idx[p.a]], vecs[idx[p.b]]));
  const weak = pairs.filter(p => p.n === 1).map(p => sim(vecs[idx[p.a]], vecs[idx[p.b]]));
  const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
  console.log(`   共现≥5 的对（${strong.length} 对）平均相似度 ${avg(strong).toFixed(3)}`);
  console.log(`   共现=1 的对（${weak.length} 对）平均相似度 ${avg(weak).toFixed(3)}`);
  console.log(`   差 ${(avg(strong) - avg(weak)).toFixed(3)}`);
  return { rho, gap: avg(strong) - avg(weak), strong: avg(strong), weak: avg(weak) };
}

const withSem = evaluate(true, '结构 + 谓词语义');
const noSem = evaluate(false, '只有结构字段');

// ── 置换检验：随机打乱语义极性 ──
const semVals = Object.values(PRED_SEM);
const semKeys = Object.keys(PRED_SEM);
let permRhos = [];
for (let t = 0; t < 200; t++) {
  const shuffled = [...semVals].sort(() => Math.random() - 0.5);
  const permMap = Object.fromEntries(semKeys.map((k, i) => [k, shuffled[i]]));
  // 临时替换
  const backup = { ...PRED_SEM };
  for (const k of semKeys) PRED_SEM[k] = permMap[k];
  const vecs = laws.map(e => encode(e, true));
  const idx = Object.fromEntries(lawNames.map((n, i) => [n, i]));
  const cs = pairs.map(p => p.n);
  const ss = pairs.map(p => sim(vecs[idx[p.a]], vecs[idx[p.b]]));
  permRhos.push(spearman(cs, ss));
  Object.assign(PRED_SEM, backup);
}
permRhos.sort((a, b) => a - b);
const mean = permRhos.reduce((a, b) => a + b, 0) / permRhos.length;
console.log(`\n【置换检验】打乱语义映射 200 次，ρ 均值 ${mean.toFixed(3)}，95% 区间 [${permRhos[10].toFixed(3)}, ${permRhos[189].toFixed(3)}]`);
console.log(`   真实 ρ=${withSem.rho.toFixed(3)} ${withSem.rho > permRhos[189] ? '→ 落在置换分布之外，相关性不是偶然' : '→ 落在置换分布内，相关性可能是噪声'}`);

console.log('\n=== 判读 ===');
console.log(withSem.rho >= 0.4 && withSem.rho > permRhos[189]
  ? '  向量能预测推理相邻 → 可以当索引/探照灯用'
  : withSem.rho >= 0.2
  ? '  弱预测，只能粗筛，不能单独决定'
  : '  预测不了推理相邻 → 向量只能做语义分类，当不了推理索引');
