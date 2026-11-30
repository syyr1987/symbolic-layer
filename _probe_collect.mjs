/**
 * collect-all 观察版 —— 不改任何行为，只把「每条路都会给出什么」摊开看。
 *
 * 为什么要这个：askXxx 是 first-match，跑完就返回。一道题有几条路能接、
 *   接出来分别是什么，现有代码从来没记过。first-match 掩盖的错误
 *   在单路视角下永远看不见 —— 因为那条被选中的路自己报 ok:true。
 *
 * 判据分两档：
 *   A 档 · 强冲突：多路 ok 但 kind 不同 —— 答的是不同的东西，至少一条答非所问
 *   B 档 · 待判：多路 ok 且 kind 相同 —— 可能是同一问题的两种算法（真冗余），
 *                也可能两条路都把同一件事算错了（假冗余，最危险）
 *
 * 题源：回归题面（184 条，有选择偏差）+ 高考真题 + 各板块真实题型。
 *   回归题是「已经通过」的样本，只能给出冲突率的下界。
 */
import fs from 'fs';

const sem = JSON.parse(fs.readFileSync('./core/sememes.json', 'utf8'));

const MODS = {};
for (const [key, file, askName] of [
  ['conic', './school_conic.js', 'askConic'], ['plane', './school_plane.js', 'askPlane'],
  ['solid', './school_solid.js', 'askSolid'], ['trig', './school_trig.js', 'askTrig'],
  ['prob', './school_prob.js', 'askProb'], ['seq', './school_seq.js', 'askSequence'],
]) {
  const m = await import(file);
  m.setSememes(sem);
  MODS[key] = { m, askName };
}

/* ── 题集 ── */
const REG = JSON.parse(fs.readFileSync('/tmp/_qs_reg.json', 'utf8'));

const EXTRA = [
  // 立体几何：六种几何体 + 空间角
  '棱长为2的正方体外接球的表面积',
  '棱长为3的正方体的体积',
  '底面半径为2高为3的圆柱的体积',
  '底面半径为1高为3的圆锥的体积',
  '棱长为2的正四面体的体积',
  '长宽高分别为1,2,3的长方体的体积',
  '半径为2的球的体积',
  '半径为1的球的表面积',
  '正方体ABCD-A1B1C1D1中，求异面直线AC与BD1所成的角',
  '正方体ABCD-A1B1C1D1中，证明AC垂直于平面BB1D1D',
  // 三角：求值 / 二倍角 / 同角 / 半角 / 降幂 / 积化和差 / 和差化积 / 辅助角 / 解三角形 / 图象
  '求sin(π/6)的值',
  '求cos(π/3)的值',
  '求tan(π/4)的值',
  '求sin15°的值',
  '求sin75°的值',
  '已知sinα=3/5，求cos2α',
  '已知sinα=3/5，求sin2α',
  '已知cosα=3/5，求sin2α',
  '已知sinα=3/5，且α在第二象限，求cosα',
  '已知cosα=3/5，且α在第一象限，求sin(α/2)',
  '已知cosα=3/5，α为第三象限角，求cos(α/2)',
  '化简sin²α+cos²α',
  '化简sin2α/(1+cos2α)',
  '求sinαcosβ+cosαsinβ',
  '把sinα+cosα化成Asin(α+φ)的形式',
  '在△ABC中，a=3，b=4，C=90°，求c',
  '已知△ABC中a=3,b=4,c=5，判断三角形形状',
  'y=2sin(2x+π/3)的周期',
  'y=2sin(2x+π/3)的单调递增区间',
  // 概率统计
  '抛一枚硬币两次，求两次都正面朝上的概率',
  '从3个红球2个白球中任取1个，求取到红球的概率',
  '甲乙两人独立解一道题，甲解出概率0.6，乙解出概率0.5，求至少一人解出的概率',
  '随机变量X服从二项分布B(10,0.5)，求P(X=5)',
  '求C(5,2)',
  '求A(5,2)',
  // 数列
  '等差数列{an}中，a1=1，d=2，求a10',
  '等比数列{an}中，a1=2，q=3，求a5',
  '已知数列{an}的前n项和Sn=n^2，求an',
  '数列{an}满足a1=1，an+1=2an，求an',
  '求数列1/(1*2),1/(2*3),...的前n项和',
  '求1+2+3+...+n',
  // 圆锥曲线
  '已知椭圆x^2/4+y^2/3=1，求离心率',
  '已知双曲线x^2/4-y^2/9=1，求渐近线',
  '求抛物线y^2=4x的焦点',
  '求抛物线y^2=4x的准线',
  '直线y=x+1与椭圆x^2/4+y^2/3=1相交，求弦长',
  '已知椭圆x^2/4+y^2/3=1的弦AB的中点为(1,1)，求直线AB的方程',
  // 平面几何
  '已知等腰三角形两边长为3和7，求周长',
  '求正五边形的内角和',
  '求正五边形每个内角的度数',
];

const ALL = [...REG, ...EXTRA];

/* ── 跑 ── */
const rows = [];
for (const q of ALL) {
  const hits = [], tries = [];
  for (const [mod, { m, askName }] of Object.entries(MODS)) {
    let out;
    try { out = m.probeAll(q); } catch (e) { continue; }
    for (const { id, gated, r } of out) {
      if (!gated) continue;                       // 被准入挡住 = 真实路径上根本不会跑
      if (!r) { tries.push({ mod, id, why: 'null' }); continue; }
      if (!r.ok) { tries.push({ mod, id, why: String(r.kind || r.reason || 'fail').slice(0, 40) }); continue; }
      hits.push({ mod, id, kind: String(r.kind || ''), value: r.value, text: String(r.text || '') });
    }
  }
  if (hits.length === 0 && tries.length === 0) continue;
  // 真实 askXxx 选的是哪条 —— 用 text 精确比对认出来。
  //   认不出来（比如 askXxx 的返回经过拼装）就记 '?'，不影响统计。
  const picked = {};
  for (const [mod, { m, askName }] of Object.entries(MODS)) {
    if (!hits.some(h => h.mod === mod)) continue;
    let got = null;
    try { got = m[askName](q); } catch (e) { got = null; }
    if (!got || !got.ok) { picked[mod] = null; continue; }
    const hit = hits.find(h => h.mod === mod && h.text === String(got.text || ''));
    picked[mod] = hit ? hit.id : '?';
  }
  rows.push({ q, hits, tries, picked });
}

/* ── 统计 ── */
const answered = rows.filter(r => r.hits.length > 0);
const allFail = rows.filter(r => r.hits.length === 0);
const single = answered.filter(r => r.hits.length === 1);
const multi = answered.filter(r => r.hits.length > 1);
const strong = multi.filter(r => {
  const kinds = new Set(r.hits.map(h => h.mod + '/' + h.kind));
  return kinds.size > 1;
});
const sameKind = multi.filter(r => {
  const kinds = new Set(r.hits.map(h => h.mod + '/' + h.kind));
  return kinds.size === 1;
});

const pct = (a, b) => b ? (a / b * 100).toFixed(1) + '%' : '—';

console.log('═'.repeat(72));
console.log(`题集 ${ALL.length} 条，有路可试的 ${rows.length} 条，至少一条路 ok 的 ${answered.length} 条，全是 fail 的 ${allFail.length} 条`);
console.log('═'.repeat(72));
console.log(`单路 ok              ${String(single.length).padStart(4)}   ${pct(single.length, answered.length)}`);
console.log(`多路 ok · kind 相同   ${String(sameKind.length).padStart(4)}   ${pct(sameKind.length, answered.length)}   ← B 档，待判真/假冗余`);
console.log(`多路 ok · kind 不同   ${String(strong.length).padStart(4)}   ${pct(strong.length, answered.length)}   ← A 档，强冲突`);

const crossMod = strong.filter(r => new Set(r.hits.map(h => h.mod)).size > 1);
console.log(`其中跨板块抢题        ${String(crossMod.length).padStart(4)}   ← 两个板块都认为自己该答这道题`);
console.log('');

console.log('\n' + '─'.repeat(72));
console.log('A 档明细：多路 ok 且答的不是同一件事');
console.log('─'.repeat(72));
for (const r of strong) {
  console.log('\nQ: ' + r.q);
  const pk = r.picked || {};
  for (const h of r.hits) {
    const mark = pk[h.mod] === h.id ? ' ★真实选中' : pk[h.mod] === '?' ? ' (本板块选中，认不出是哪条)' : pk[h.mod] ? '' : '';
    console.log(`   [${h.mod}/${h.id}]  kind=${h.kind}${mark}`);
    console.log(`      ${h.text.replace(/\s+/g, ' ').slice(0, 150)}`);
  }
}

console.log('\n' + '─'.repeat(72));
console.log('B 档明细：多路 ok 且 kind 相同（同 kind 才算同一种问法）');
console.log('─'.repeat(72));
for (const r of sameKind) {
  console.log('\nQ: ' + r.q);
  for (const h of r.hits) {
    console.log(`   [${h.mod}/${h.id}]  ${String(h.text).replace(/\s+/g, ' ').slice(0, 120)}`);
  }
}

/* ── handler 覆盖 ── */
console.log('\n' + '─'.repeat(72));
console.log('各 handler 单独命中次数（看哪些从来没被独自选中）');
console.log('─'.repeat(72));
const cnt = {};
for (const r of rows) for (const h of r.hits) cnt[h.mod + '/' + h.id] = (cnt[h.mod + '/' + h.id] || 0) + 1;
for (const k of Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])) {
  console.log(`   ${k.padEnd(28)} ${cnt[k]}`);
}

/* ── 顺序敏感性：把每个表驱动板块的路由顺序反过来，答案会变多少 ──
 *
 * 这个数才是「顺序是隐式知识」的代价。
 *   多路 ok 本身无害 —— 只要排在前面的那条是对的。问题在于「对的」这件事
 *   没有任何东西保证，它就是数组里的一次手写排序。
 */
console.log('\n' + '═'.repeat(72));
console.log('顺序敏感性：把表驱动板块的路由反转，first-match 会选中另一条答案的题');
console.log('═'.repeat(72));
const tableDriven = new Set(['conic', 'plane', 'solid']);
let flip = 0, flipList = [];
for (const r of answered) {
  const byMod = {};
  for (const h of r.hits) (byMod[h.mod] ||= []).push(h);
  for (const [mod, hs] of Object.entries(byMod)) {
    if (!tableDriven.has(mod) || hs.length < 2) continue;
    if (hs[0].kind !== hs[hs.length - 1].kind) {
      flip++;
      flipList.push({ q: r.q, mod, first: hs[0].kind, last: hs[hs.length - 1].kind });
    }
  }
}
console.log(`反转后会换答案的 (题, 板块) 对：${flip}`);
for (const f of flipList) console.log(`   ${f.mod}: ${f.first} ⇄ ${f.last}   ${f.q.slice(0, 46)}`);

/* ── 准入宽度：when 写窄漏题的风险面 ──
 *   表驱动板块里，gated=false 但 handler 本身会接的情况拿不到（没跑）。
 *   所以这里只报一个上界：有多少题的所有路由都被 when 挡光了。
 */
