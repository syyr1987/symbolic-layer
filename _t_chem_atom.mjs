/**
 * 化学第一层（分子构成）测试
 *
 * 判据全部是**零人工**的：
 *   ① 各层电子数之和 = 核电荷数
 *   ② 核电荷数连续递增
 *   ③ 表3-1 每行 质子数 = 核外电子数
 *   ④ 表3-1 每行 质子数 + 中子数 ≈ 相对原子质量
 *   ⑤ 最外层电子数推出来的化合价，应与课本表4-2 一致
 */
import fs from 'node:fs';
import { learnAtom, octetBoundFromShell, valenceScope, reconcileValence, ionFromShell, formulaMicro, RELATIONS } from './lib/chem/atom.mjs';

const layout = fs.readFileSync('ingest/raw/化学九上_layout.txt', 'utf8');

let pass = 0, fail = 0;
const ok = (cond, msg, extra) => {
  if (cond) { pass++; console.log('  ✓', msg); }
  else { fail++; console.log('  ✗', msg, extra !== undefined ? JSON.stringify(extra) : ''); }
};

console.log('\n═══ 一、学：从课本抽原子构成 ═══\n');
const A = learnAtom(layout);
console.log('stats:', JSON.stringify(A.stats));

ok(A.ok, '整层学成功');
ok(A.stats.shells === 18, `原子结构示意图抽到 18 个（实际 ${A.stats.shells}）`);
ok(A.problems.filter(p => p.includes('不连续')).length === 0, '核电荷数连续递增（无断档）');
ok(A.problems.filter(p => p.includes('各层电子之和')).length === 0, '每个原子：各层电子数之和 = 核电荷数');
ok(A.stats.masses >= 80, `相对原子质量抽到 ≥80 个（实际 ${A.stats.masses}）`);
ok(A.stats.atomTable === 5, `表3-1 抽到 5 种原子（实际 ${A.stats.atomTable}）`);
ok(A.problems.filter(p => p.includes("≠ 核外电子数")).length === 0, '表3-1 每行质子数 = 核外电子数');
ok(A.stats.relationsFound === A.stats.relationsTotal, `义原原文全部命中（${A.stats.relationsFound}/${A.stats.relationsTotal}）`);
ok(A.zConflicts.length === 0, `图3-12 的核电荷数与周期表原子序数零冲突（${A.stats.shells} 个双源元素）`);
/* 11-25 04:57 主人定「周期表做全」—— 从 43 涨到 118。
 *
 *   这条数字以前是 43，涨一次红一次，逼人确认新加的是什么。
 *   现在不用红了：118 是**结构上限**（周期表就 118 号），不会再有第 119 个。
 *   但红的意义变了 —— 从「确认新增」变成「确认没漏」：
 *   118 条必须一条不少，少一条就是抽样，抽样破坏规律（R-C30）。 */
ok(A.stats.shellsTotal === 118, `合并后覆盖全 118 号元素的质子数（实际 ${A.stats.shellsTotal}）`);

/* 排布来源必须能分档 —— 「课本说的」和「规则推的」混成一份，
 *   以后就分不清哪句有原文撑腰了（SHELLS_EXTRA 时代的老规矩，继续守）。 */
{
  const fromBook = Object.values(A.shells).filter(r => !r.from).length;
  const fromAufbau = Object.values(A.shells).filter(r => r.from === 'aufbau' || r.from === 'aufbau+exc').length;
  ok(fromBook === 18, `图3-12 抽到的 18 个带原文、没被覆盖（实际 ${fromBook}）`);
  ok(fromAufbau === 100, `构造原理补的 100 个标了 from:'aufbau'（实际 ${fromAufbau}）`);
  ok(fromBook + fromAufbau === 118, '两档加起来正好 118，没有第三种来源混进来');
}

/* 构造原理对**主族零例外** —— 这不是巧合，正是八隅体规则能对主族成立的原因。
 *   例外（Cr/Cu/Pd/La/Au/Lr…）全部落在 d 区、f 区。
 *   所以「主族价态边界可从最外层电子数推」这句话，现在覆盖 50 个而不是 5 个。 */
{
  const main = Object.keys(A.shells).filter(s => valenceScope(s).inScope);
  const mainExc = main.filter(s => (A.shells[s].from || '').includes('exc'));
  ok(main.length === 50, `主族 50 个（实际 ${main.length}）`);
  ok(mainExc.length === 0, `主族零例外 —— 例外全在 d/f 区（实际主族例外 ${mainExc.length} 个）`);
}

console.log('\n  原子结构前 18 号：');
for (const [sym, r] of Object.entries(A.shellDetail)) {
  console.log(`    ${sym.padEnd(3)} Z=${String(r.Z).padStart(2)}  层=${r.layers.join(',')}  最外层=${r.outer}`);
}

console.log('\n═══ 二·前、周期律（118 条零人工验证 —— 这就是「高规律」） ═══\n');
/* 11-25 04:57 主人：「化学周期表是可以做的，高规律，而且不全反而破坏规律，这样不好」
 *
 *   这句话能不能兑现，不看我说了什么，看能不能**自动验**。
 *   下面五条全是零人工判据：不需要谁告诉我答案，只要表是完整的，规律必须自己成立。
 *   这也正是「做全」的意义 —— 只有 42 个的时候，第 ③④ 条根本验不了：
 *   第 IA 族只有 H/Li/Na/K，「同主族最外层相同」验了等于没验。 */

const pz = JSON.parse(fs.readFileSync('lib/chem/data/periodic_z.json', 'utf8'));
const allSyms = Object.keys(pz.z);
const periodOf = z => pz.periodEnd.findIndex(e => z <= e) + 1;

/* ① 层数 = 周期数。
 *   Pd 是唯一例外：4d¹⁰5s⁰，5s 空层被裁掉，所以只有 4 层却排在第 5 周期。
 *   把它单独挑出来不是为了放过它，是为了**记住它** —— 它证明「构造原理 + 例外表」
 *   这条路真的踩到了真实的例外，不是编了一套自洽的假规则。 */
{
  const bad = allSyms.filter(s => s !== 'Pd' && A.shells[s].layers.length !== periodOf(pz.z[s]));
  ok(bad.length === 0,
    `① 层数 = 周期数（118 条，Pd 除外 —— 5s 空所以只有 4 层；不符 ${bad.length}：${bad.slice(0, 5).join(',')}）`);
}

/* ② 每层电子数 ≤ 2n² —— 这条对 118 条全成立，包括 d、f 区 */
{
  const bad = [];
  for (const s of allSyms) {
    A.shells[s].layers.forEach((n, i) => { if (n > 2 * (i + 1) ** 2) bad.push(`${s}第${i + 1}层=${n}>${2 * (i + 1) ** 2}`); });
  }
  ok(bad.length === 0, `② 每层电子数不超过 2n²（不符 ${bad.length}：${bad.slice(0, 3).join(' ')}）`);
}

/* ③ 同主族最外层电子数相同 —— 主族规律的核心，缺一族就断 */
const FAMS = {
  IA: ['Li', 'Na', 'K', 'Rb', 'Cs', 'Fr'],
  IIA: ['Be', 'Mg', 'Ca', 'Sr', 'Ba', 'Ra'],
  IIIA: ['B', 'Al', 'Ga', 'In', 'Tl'],
  IVA: ['C', 'Si', 'Ge', 'Sn', 'Pb'],
  VA: ['N', 'P', 'As', 'Sb', 'Bi'],
  VIA: ['O', 'S', 'Se', 'Te', 'Po'],
  VIIA: ['F', 'Cl', 'Br', 'I', 'At'],
};
{
  const bad = [];
  for (const [f, list] of Object.entries(FAMS)) {
    const outers = list.map(s => A.shells[s].outer);
    if (new Set(outers).size !== 1) bad.push(`${f}=${outers.join('/')}`);
  }
  ok(bad.length === 0, `③ 同主族最外层电子数相同（7 个族 × 5~6 个元素，不符 ${bad.length}：${bad.join(' ')}）`);
}

/* ④ 同周期最外层电子数 1→8 递增 —— 第 2、3 周期最干净，先验这两个 */
{
  const p2 = ['Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne'].map(s => A.shells[s].outer);
  const p3 = ['Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar'].map(s => A.shells[s].outer);
  ok(JSON.stringify(p2) === '[1,2,3,4,5,6,7,8]', `④ 第 2 周期最外层 1→8（实际 ${p2.join(',')}）`);
  ok(JSON.stringify(p3) === '[1,2,3,4,5,6,7,8]', `④ 第 3 周期最外层 1→8（实际 ${p3.join(',')}）`);
}

/* ⑤ 主族 50 个全部能算八隅体上界 —— 这是「周期表做全」的直接收益。
 *   原来只有 K/Ca/Br/I/Ba 5 个能算（其余主族「有价没层」），现在 50 个全通。
 *   而 68 个非主族照样报「规律管不到」—— **有排布 ≠ 能用**，
 *   这两件事必须分开：前者是数据齐不齐，后者是规律成不成立。 */
{
  const main = allSyms.filter(s => valenceScope(s).inScope);
  const canBound = main.filter(s => octetBoundFromShell(s, A.shells).ok);
  const nonMain = allSyms.filter(s => !valenceScope(s).inScope);
  const nonMainOk = nonMain.filter(s => octetBoundFromShell(s, A.shells).ok);
  ok(main.length === 50 && canBound.length === 50, `⑤ 主族 50/50 都能算八隅体上界（实际 ${canBound.length}）`);
  ok(nonMain.length === 68 && nonMainOk.length === 0, `⑤ 非主族 68 个一个都不算 —— 有排布也不硬套（实际误算 ${nonMainOk.length}）`);
}

console.log('\n═══ 二、算：八隅体只给上界，不给化合价（R-C28） ═══\n');
/* 主人 11-25 02:42：「分子最外层共享到 8 电子是**结果**，怎么结合是有各种情况的，
 *   不能反推化学价，很多他就是有两三种价。」
 *
 * 所以这一组验的不是「Na 推出来 +1」，而是：
 *   ① 上界报对了（Na 的界是 [0,1]，Cl 的界是 [-1,7]）
 *   ② 它**没有**冒充价态清单（Cl 只有 [-1,7] 两个端点，但氯实际有五种价）
 *   ③ 稀有气体给 0 界 —— 它不成键 */
const bounds = [
  ['Na', { maxPositive: 1, minNegative: -7 }, 'metal'],
  ['Mg', { maxPositive: 2, minNegative: -6 }, 'metal'],
  ['Al', { maxPositive: 3, minNegative: -5 }, 'metal'],
  ['O',  { maxPositive: 6, minNegative: -2 }, 'nonmetal'],
  ['Cl', { maxPositive: 7, minNegative: -1 }, 'nonmetal'],
  ['H',  { maxPositive: 1, minNegative: -1 }, 'nonmetal'],
  ['Ar', { maxPositive: 0, minNegative: 0 }, 'noble'],
  ['He', { maxPositive: 0, minNegative: 0 }, 'noble'],
];
for (const [sym, want, type] of bounds) {
  const v = octetBoundFromShell(sym, A.shells);
  const hit = v.ok && v.bound.maxPositive === want.maxPositive && v.bound.minNegative === want.minNegative
              && v.type === type;
  ok(hit, `${sym} 最外层 ${A.shells[sym]?.outer} → 上界 [${v.bound?.minNegative}, ${v.bound?.maxPositive}] type=${v.type}（期望 [${want.minNegative}, ${want.maxPositive}] ${type}）`);
}
const clB = octetBoundFromShell('Cl', A.shells);
ok(clB.extremes.length === 2 && clB.extremes.includes(-1) && clB.extremes.includes(7),
   `Cl 的 extremes 只有 ${JSON.stringify(clB.extremes)} 两个端点 —— 而氯实际有 −1/+1/+3/+5/+7 五种价，八隅体给不出中间三个`);
ok(!('valences' in clB), '返回里没有 valences 这个字段 —— 名字本身就不能暗示「这是它的价态清单」');

console.log('\n═══ 三、算：原子 → 离子 ═══\n');
const naIon = ionFromShell('Na', A.shells);
ok(naIon.ok && naIon.ion === 'Na+', `Na → ${naIon.ion}（质子 ${naIon.protons}，电子 ${naIon.electrons}）`);
ok(naIon.protons === 11 && naIon.electrons === 10, 'Na+ 质子 11 电子 10（核电荷数 ≠ 核外电子数）');

const clIon = ionFromShell('Cl', A.shells);
ok(clIon.ok && clIon.ion === 'Cl−', `Cl → ${clIon.ion}（质子 ${clIon.protons}，电子 ${clIon.electrons}）`);
ok(clIon.protons === 17 && clIon.electrons === 18, 'Cl− 质子 17 电子 18（核电荷数 < 核外电子数 = 阴离子）');

console.log('\n═══ 四、算：化学式的微观账 ═══\n');
const h2o = formulaMicro('H2O', A);
console.log('  H2O:', JSON.stringify({ protons: h2o.protons, mass: h2o.mass, missing: h2o.missing }));
ok(h2o.protons === 10, 'H2O 质子总数 = 10（2×1 + 8）');
ok(Math.abs(h2o.mass - 18.015) < 0.05, `H2O 相对分子质量 ≈ 18.02（实际 ${h2o.mass?.toFixed(3)}）`);

const nacl = formulaMicro('NaCl', A);
console.log('  NaCl:', JSON.stringify({ protons: nacl.protons, mass: nacl.mass }));
ok(nacl.protons === 28, 'NaCl 质子总数 = 28（11 + 17）');
ok(Math.abs(nacl.mass - 58.44) < 0.1, `NaCl 相对分子质量 ≈ 58.44（实际 ${nacl.mass?.toFixed(3)}）`);

const co2 = formulaMicro('CO2', A);
console.log('  CO2:', JSON.stringify({ protons: co2.protons, mass: co2.mass }));
ok(co2.protons === 22, 'CO2 质子总数 = 22（6 + 2×8）');

// 缺口：图3-12 只到 Ar，Ca 以后的质子数没有
const caco3 = formulaMicro('CaCO3', A);
console.log('  CaCO3:', JSON.stringify({ protons: caco3.protons, mass: caco3.mass, missing: caco3.missing }));
ok(caco3.protons === 50, `CaCO3 质子总数 = 50（20 + 6 + 3×8，Ca 靠周期表补）`);
ok(Math.abs(caco3.mass - 100.09) < 0.1, `CaCO3 相对分子质量 ≈ 100.09（实际 ${caco3.mass?.toFixed(2)}）`);

const fe2o3 = formulaMicro('Fe2O3', A);
ok(fe2o3.protons === 76, 'Fe2O3 质子总数 = 76（2×26 + 3×8）');
/* 判据用**课本口径**，不用精确值。
 *   learnAtom 默认 stage='junior'，九上表3-4 给的是整数近似（Fe 56、O 16），
 *   所以 Fe₂O₃ = 2×56 + 3×16 = 160.00 才是课本给的答案。
 *   159.69 是 IUPAC 精确值（Fe 55.845），那是高中附录Ⅵ 的口径 ——
 *   拿高中的尺子量初中的表，会把对的判成错的。 */
ok(Math.abs(fe2o3.mass - 160.0) < 0.01,
  `Fe2O3 相对分子质量 = 160.00（课本整数近似：2×56 + 3×16，实际 ${fe2o3.mass?.toFixed(2)}）`);

console.log('\n═══ 六、学科边界 vs 工程缺口：两个理由不能混 ═══\n');
/* 原来 octetBoundFromShell（当时还叫 valenceFromShell）先判 `!rec.layers`、后判过渡金属。
 *   而 Fe/Cu/Mn 在数据里恰好都没有 layers，于是它们永远走第一条，
 *   报的理由是「缺电子层分布」——**这是假的**：就算补上，最外层规则对 d 区也不成立。
 *
 * 为什么这不是小事：错误的理由会诱导错误的动作。看到「缺数据」就会去补数据，
 *   补完才撞上「规则管不到」，白干一轮；更糟的是中途有人信了补数据的结果
 *   （Fe 最外层 2 → +2），会得到「铁只有 +2」这种**看着算成功了其实全错**的结论。
 *
 * 所以这里钉三条：① d 区不管有没有 layers 都是同一个理由；② 主族缺数据是能补的；
 *   ③ 补上之后真的能推（K/Ca 的边界 = 表值）。 */
const feNo = octetBoundFromShell('Fe', { Fe: { sym: 'Fe', Z: 26, layers: null, outer: null } });
const feHas = octetBoundFromShell('Fe', { Fe: { sym: 'Fe', Z: 26, layers: [2, 8, 14, 2], outer: 2 } });
ok(!feNo.ok && feNo.outOfScope === true, 'Fe 没有电子层时：报的是「规则管不到」，不是「缺数据」');
ok(!feHas.ok && feHas.outOfScope === true, 'Fe 补上电子层之后，理由一模一样（补数据不能把不能推变成能推）');
ok(/过渡金属/.test(feNo.reason) && /过渡金属/.test(feHas.reason), '两条理由都是「过渡金属」');
ok(!/缺电子层/.test(feNo.reason), 'Fe 的理由里不能出现「缺电子层」这种诱导补数据的说法');

const sc = valenceScope('Fe'), scC = valenceScope('C');
ok(sc.inScope === false && scC.inScope === true, 'valenceScope：Fe 管不到、C 管得到');

/* 主族但缺数据 → outOfScope:false，这是能补的工程缺口，必须和上面区分开。
 *   造一个假的主族元素（Ba 拿掉 layers）来验，不动真实数据。 */
const baNo = octetBoundFromShell('Ba', { Ba: { sym: 'Ba', Z: 56, layers: null, outer: null } });
ok(!baNo.ok && baNo.outOfScope === false, 'Ba 缺电子层时：outOfScope=false（能补的工程缺口）');
ok(/补上就能/.test(baNo.reason), 'Ba 的理由明确说「补上就能算」——和 Fe 的「补也给不出」分开');

console.log('\n═══ 七、对账：表4-2 的价态 vs 八隅体上界（同源检查，不是验证） ═══\n');
/* 这一步的定位必须说准，否则会变成循环论证（R-C28）。
 *
 *   表4-2 是**事实**（课本印的）。
 *   八隅体上界是从**同一批事实**里归纳出来的。
 *   拿归纳物去「校验」它的来源，只能发现抄写错，不能证明规律对。
 *
 * 所以能验的只有一条**必要条件**：表里每个价态都必须落在上界内。
 *   落在界外 → 记一笔「偏离常态」，报疑不判错、不阻断（11-25 03:28 再收一层）。
 *   落在界内 → 什么也没证明，只是没被报疑。
 *
 * 特别注意：**不许再说「推出来了」。** N 的 +2/+3/+4 全在界内，
 *   八隅体一个都给不出；Cl 的 +1/+3/+5 同理。上界永远给不出中间价。 */
const R = reconcileValence(A.shells, JSON.parse(fs.readFileSync('lib/chem/data/chem_ctx.json', 'utf8')).valenceBySym);
console.log('  counts:', JSON.stringify(R.counts));
console.log(' ', R.verdict);
ok(/同源一致/.test(R.verdict), `verdict 说的是「同源一致」，不是「表已被规则校验」（实际：${R.verdict.slice(0, 12)}…）`);
ok(/同源检查/.test(R.caveat || ''), '返回值里带着 caveat，谁读结果都会看到「这是同源检查」');
ok(R.outliers.length === 0, `表里价态没有一个落在常态范围外（离群 ${R.outliers.length} 个）`,
   R.outliers.map(c => `${c.sym}: ${c.outside} 超出 [${c.octetBound}]`));
ok(/离群/.test(R.verdict) === false, `verdict 用「同源一致」，不用「矛盾」这种判错口径`);

/* ══ 界外只报疑，不判错、不阻断（11-25 03:28 主人再收一层） ══
 *
 *   主人原话：「不是错，只能报疑，因为微观尺度的探索麻烦停在化合价上，
 *     我们只知道化合价是四大基本力互相作用的结果。观察到的是从常态波动一些。」
 *
 *   真实表里现在没有界外数据（17 主族全在界内），所以这条分支**从来没被跑过**。
 *   不跑就等于没有——造一份假表来验：给 Cl 塞一个 +8（常态范围是 [−1, 7]）。
 *
 *   要验三件事：
 *     ① 报疑：归口是 outlier，字段名不叫 contradiction
 *     ② 不判错：verdict 里不许出现「错」；caveat2 明说没资格说「不可能」
 *     ③ 不阻断：化合价本身照样返回、照样能用 —— 事实比归纳的规律硬 */
const fakeVal = {
  ...JSON.parse(fs.readFileSync('lib/chem/data/chem_ctx.json', 'utf8')).valenceBySym,
  Cl: { vals: [-1, 1, 5, 7, 8] },   // +8 超出常态上界 +7
};
const Rf = reconcileValence(A.shells, fakeVal);
const clf = Rf.rows.find(r => r.sym === 'Cl');
ok(clf.verdict === 'outlier', `Cl 塞进 +8 → 归口 outlier（实际 ${clf.verdict}）`);
ok(clf.outside.length === 1 && clf.outside[0] === 8, '只把那一个越界的 +8 标出来，界内的不动');
ok(!/必有一错|数据错|表错/.test(Rf.verdict), `verdict 里不许出现判错表述（实际：${Rf.verdict.slice(0, 20)}…）`);
ok(/不是错/.test(Rf.verdict), 'verdict 明确写「不是错」—— 把「判错」这个动作本身否掉');
ok(/离群|偏离常态/.test(Rf.verdict), 'verdict 说的是「离群/偏离常态」，不是「矛盾」');
ok(/没资格说/.test(Rf.caveat2 || ''), 'caveat2 明说「没资格说不可能」——这是不能判错的根本理由');
ok('contradictions' in Rf === false, '旧字段名 contradictions 已删（名字会诱导人去改数据）');
ok(R.counts['data-missing'] === undefined || R.counts['data-missing'] === 0,
   '没有「主族但缺电子层」的元素了（SHELLS_EXTRA 补了 K/Ca/Br/I/Ba）', R.counts);
ok(R.counts['no-atom-record'] === undefined, '没有「主族但原子结构表里没记录」的元素', R.counts);

/* 过渡金属必须全部归 table-only，不能混进 within ——
 *   一旦混进去，就等于声称「Fe 的 +3 是从最外层推出来的」，那是编。 */
const tm = R.rows.filter(r => r.verdict === 'table-only').map(r => r.sym).sort();
ok(tm.length === 7, `7 个过渡金属归 table-only（实际 ${tm.length}：${tm.join(',')}）`, tm);
ok(tm.includes('Fe') && tm.includes('Cu') && tm.includes('Mn'), 'Fe/Cu/Mn 都在 table-only 里');
ok(!tm.includes('K') && !tm.includes('Ca'), 'K/Ca 是主族，不在 table-only 里');

/* 单值元素：表里只有一个价、且恰好等于上界端点。
 *   这叫「经验吻合」—— 主族元素在典型化合物里确实取到最外层电子数这个端点。
 *   但**不是推导**：八隅体说不了「Na 一定是 +1」，它只说「Na 最多 +1」；
 *   表4-2 说了「就是 +1」，那才是事实来源。两边对上只能说明归纳没归纳歪。 */
const single = R.rows.filter(r => r.verdict === 'within' && r.notGivenByOctet.length === 0
                                  && r.vals.length === 1 && r.vals[0] !== 0);
ok(single.length >= 9, `${single.length} 个单值元素的表值恰好落在上界端点上（经验吻合，不是推导）`,
   single.map(d => `${d.sym}${d.vals[0]}`).join(' '));
for (const [sym, want] of [['K', 1], ['Ca', 2], ['Na', 1], ['Al', 3], ['Mg', 2]]) {
  const row = R.rows.find(r => r.sym === sym);
  ok(row && row.octetBound[1] === want && row.vals.length === 1 && row.vals[0] === want,
     `${sym}：上界端点 +${want}，表4-2 也是 +${want} —— 两边对上（经验吻合，不是推导）`);
}

/* 常态范围只能报疑，连否决都不行：这些元素的中间价在界内，但常态范围给不出。 */
const notGiven = R.rows.filter(r => r.notGivenByOctet?.length > 0);
ok(notGiven.length === 6, `6 个多价元素的中间价「界内但八隅体给不出」（实际 ${notGiven.length}）`,
   notGiven.map(r => `${r.sym}${r.notGivenByOctet}`).join(' '));
const nRow = R.rows.find(r => r.sym === 'N');
ok(nRow.notGivenByOctet.includes(2) && nRow.notGivenByOctet.includes(3) && nRow.notGivenByOctet.includes(4),
   'N 的 +2/+3/+4 在界内，但八隅体给不出 —— 「界内」绝不等于「推出来了」');
const nv = octetBoundFromShell('N', A.shells);
ok(!nv.extremes.includes(2) && !nv.extremes.includes(3) && !nv.extremes.includes(4),
   `octetBoundFromShell(N) 的 extremes 只有 ${JSON.stringify(nv.extremes)}，不硬凑中间价`);

/* 同一条「报疑不判错」在算子入口也要成立：
 *   fnValenceOf 拿到界外的价，必须**照样返回化合价**，只多一条 warn。
 *   如果它在这里抛错或拒绝返回值，那就是在判错 —— 事实被归纳物挡在门外。 */
const Reg = await import('./lib/chem/registry.mjs');
const { calcStruct } = await import('./sememe_calc.js');
Reg.configureChem({ shells: { Cl: { sym: 'Cl', Z: 17, layers: [2, 8, 7], outer: 7 } },
                    masses: {}, valenceBySym: { Cl: { vals: [-1, 1, 5, 7, 8] } } });
const fv = calcStruct({ zh: '测试', def: { kind: 'struct', fn: 'valenceOf', args: ['sym'] } }, { sym: 'Cl' });
Reg.configureChem(null);   // 恢复真环境，后面的断言还要用
ok(fv.ok === true && fv.valences.includes(8), 'fnValenceOf 界外仍返回化合价（不阻断）—— 事实比归纳的规律硬');
ok(/报疑不判错/.test(fv.warn || ''), `warn 说的是「报疑不判错」（实际：${(fv.warn || '').slice(0, 30)}…）`);
ok(!/必有一错|数据错|表错/.test(fv.warn || ''), 'warn 里没有判错表述');

/* 反向对照：氯五种价、铁两种价 —— 八隅体连「有两种」都解释不了。
 *   这一条是 R-C28 最直接的证据，主人原话「很多他就是有两三种价」。 */
const clRow = R.rows.find(r => r.sym === 'Cl');
ok(clRow.vals.length >= 4, `Cl 表里 ${clRow.vals.length} 种价（${clRow.vals.join('、')}）—— 八隅体只给两个端点`);
const feRow = R.rows.find(r => r.sym === 'Fe');
ok(feRow.verdict === 'table-only' && feRow.vals.length >= 2,
   `Fe 表里 ${feRow.vals.join('、')} 两种价，八隅体连「有两种」都解释不了（table-only）`);

console.log('\n═══ 五、义原原文核对 ═══\n');
for (const r of A.relations) {
  console.log(`  ${r.found ? '✓' : '✗'} ${r.name}`);
  console.log(`      ${r.text.slice(0, 60)}...`);
}

console.log(`\n═══ 结果：${pass} 通过 / ${fail} 失败 ═══\n`);
if (A.problems.length) {
  console.log('问题清单：');
  for (const p of A.problems) console.log('  ·', p);
}
process.exit(fail ? 1 : 0);
