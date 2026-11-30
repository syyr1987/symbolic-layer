import io

p = '_t_chem_atom.mjs'
s = io.open(p, encoding='utf-8').read()

anchor = "console.log('\\n═══ 二、算：八隅体只给上界，不给化合价（R-C28） ═══\\n');"
assert s.count(anchor) == 1, '插入锚点未唯一命中'

block = r"""console.log('\n═══ 二·前、周期律（118 条零人工验证 —— 这就是「高规律」） ═══\n');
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

"""

s = s.replace(anchor, block + anchor)
io.open(p, 'w', encoding='utf-8').write(s)
print('✅ 周期律测试组已插入 _t_chem_atom.mjs')
