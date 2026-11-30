/**
 * 生成 lib/chem/data/periodic_z.json —— 全 118 号元素周期表
 *
 * 为什么要做全（11-25 04:57 主人）：
 *   「化学周期表是可以做的，高规律，而且不全反而破坏规律，这样不好」
 *
 * 这条判断比「高中要用所以补」强一层：不是需求驱动，是**结构驱动**。
 *   周期表是「高规律体系」——同周期递变、同主族递变、最外层电子数周期重复，
 *   这些规律的载体是**整张表**，不是若干散点。
 *   原来 42 个元素时，第 IA 族只有 H Li Na K，缺 Rb Cs Fr，
 *   「同主族从上到下金属性增强」这句话说到 K 就断；
 *   第 5 周期只有 Ag I，第 6 周期只有 Pt Au Hg Ba，同周期递变根本没法讲。
 *   **抽样在这里不是「少知道一点」，是把规律本身拆散了。**
 *
 * 分两层，因为两层的证据性质不一样：
 *
 *   第一层｜Z + 符号 + 中文名（118 条）
 *     IUPAC 标准全集，全球唯一，没有争议，不是判断。能自动自检：
 *     Z 连续 1..118、符号唯一、中文名唯一、符号↔中文名一一对应、
 *     每周期元素数 = 2/8/8/18/18/32/32。
 *     → 直接进 json。
 *
 *   第二层｜电子层排布（118 条）
 *     这一层**不进 json**，由 atom.mjs 的 aufbauShells() 用构造原理生成 + 例外表修正。
 *     为什么不手填：排布有大量例外（Cr 是 3d⁵4s¹ 不是 3d⁴4s²，Pd 干脆 5s 空），
 *     凭记忆手填 118 条就是「我觉得对」——正是 R-C29 要防的。
 *     走「规则 + 例外表」的好处：
 *       ① 主体由构造原理推出，不是记忆；② 例外只有 ~20 条，可逐条核；
 *       ③ 和必然等于 Z（填多少就是多少），写错一位立刻对不上。
 *
 * 来源标注（沿用 SHELLS_EXTRA 那套，别混）：
 *   from:'periodic' = 周期表给的 Z（标准事实）
 *   from:'common'   = 构造原理推的排布（规则推的，非课本原文）
 *   from 缺省       = 课本原文抽的（图3-12 结构示意图）——最高优先级
 */

import fs from 'node:fs';
/* 周期长度和「Z → 第几周期」这两件事，原本是硬编码的常量表 + 一个查找循环。
 *   现在走义原过程通道（proc_period_end / proc_period_of）——
 *   它们不是数据，是规则：第 n 周期装 2·(⌊n/2⌋+1)² 个元素，
 *   代进去正好是 2/8/8/18/18/32/32。把规则写成表，等于承认没看出规律。
 *
 *   这一步是 P4「自举」的第一个落点：真活（构建周期表要用）改由义原过程算，
 *   JS 这边只负责读数据、写文件。 */
import { calcLaw, setProcLaws } from './sememe_calc.js';
import { rToNum } from './school_trig.js';
import './lib/all_ops.mjs';

const _E = JSON.parse(fs.readFileSync('./core/sememes.json', 'utf8')).entries;
setProcLaws(_E);
const _proc = (k, b) => {
  const law = _E[k];
  if (!law) throw new Error(`义原库里没有 ${k}`);
  return rToNum(calcLaw(law, b).value);
};

/* 118 号元素的符号与中文名。
 *   超重元素（104~118）的中文名是造字，字体可能缺字，但数据里是准确的。 */
const ELEMS = [
  ['H', '氢'], ['He', '氦'],
  ['Li', '锂'], ['Be', '铍'], ['B', '硼'], ['C', '碳'], ['N', '氮'], ['O', '氧'], ['F', '氟'], ['Ne', '氖'],
  ['Na', '钠'], ['Mg', '镁'], ['Al', '铝'], ['Si', '硅'], ['P', '磷'], ['S', '硫'], ['Cl', '氯'], ['Ar', '氩'],
  ['K', '钾'], ['Ca', '钙'], ['Sc', '钪'], ['Ti', '钛'], ['V', '钒'], ['Cr', '铬'], ['Mn', '锰'], ['Fe', '铁'],
  ['Co', '钴'], ['Ni', '镍'], ['Cu', '铜'], ['Zn', '锌'], ['Ga', '镓'], ['Ge', '锗'], ['As', '砷'], ['Se', '硒'],
  ['Br', '溴'], ['Kr', '氪'],
  ['Rb', '铷'], ['Sr', '锶'], ['Y', '钇'], ['Zr', '锆'], ['Nb', '铌'], ['Mo', '钼'], ['Tc', '锝'], ['Ru', '钌'],
  ['Rh', '铑'], ['Pd', '钯'], ['Ag', '银'], ['Cd', '镉'], ['In', '铟'], ['Sn', '锡'], ['Sb', '锑'], ['Te', '碲'],
  ['I', '碘'], ['Xe', '氙'],
  ['Cs', '铯'], ['Ba', '钡'], ['La', '镧'], ['Ce', '铈'], ['Pr', '镨'], ['Nd', '钕'], ['Pm', '钷'], ['Sm', '钐'],
  ['Eu', '铕'], ['Gd', '钆'], ['Tb', '铽'], ['Dy', '镝'], ['Ho', '钬'], ['Er', '铒'], ['Tm', '铥'], ['Yb', '镱'],
  ['Lu', '镥'], ['Hf', '铪'], ['Ta', '钽'], ['W', '钨'], ['Re', '铼'], ['Os', '锇'], ['Ir', '铱'], ['Pt', '铂'],
  ['Au', '金'], ['Hg', '汞'], ['Tl', '铊'], ['Pb', '铅'], ['Bi', '铋'], ['Po', '钋'], ['At', '砹'], ['Rn', '氡'],
  ['Fr', '钫'], ['Ra', '镭'], ['Ac', '锕'], ['Th', '钍'], ['Pa', '镤'], ['U', '铀'], ['Np', '镎'], ['Pu', '钚'],
  ['Am', '镅'], ['Cm', '锔'], ['Bk', '锫'], ['Cf', '锎'], ['Es', '锿'], ['Fm', '镄'], ['Md', '钔'], ['No', '锘'],
  ['Lr', '铹'], ['Rf', '𬬻'], ['Db', '𬭊'], ['Sg', '𬭳'], ['Bh', '𬭛'], ['Hs', '𬭶'], ['Mt', '鿏'], ['Ds', '𫟼'],
  ['Rg', '𬬭'], ['Cn', '鿔'], ['Nh', '鿭'], ['Fl', '𫓧'], ['Mc', '镆'], ['Lv', '𫟷'], ['Ts', '鿬'], ['Og', '鿫'],
];

/* ── 自检 1：118 条，Z 连续，符号唯一，中文名唯一 ── */
if (ELEMS.length !== 118) throw new Error(`元素表条数 ${ELEMS.length} ≠ 118`);

const z = {};
const zh = {};
const symSeen = new Set();
const zhSeen = new Set();
ELEMS.forEach(([sym, name], i) => {
  const Z = i + 1;
  if (symSeen.has(sym)) throw new Error(`符号重复：${sym}`);
  if (zhSeen.has(name)) throw new Error(`中文名重复：${name}`);
  symSeen.add(sym);
  zhSeen.add(name);
  z[sym] = Z;
  zh[sym] = name;
});

/* ── 自检 2：周期边界。每周期元素数必须是 2/8/8/18/18/32/32 ──
 *   这条能抓出「少写一个元素、后面全体错位」这类错误 —— 错一位周期就断。 */
/* 周期末尾由义原过程算 —— 不再硬编码 2/8/8/18/18/32/32。
 *   公式是 2·(⌊n/2⌋+1)²，见 proc_period_end 的 scope。 */
const PERIOD_END = [];
for (let n = 1; n <= 7; n++) PERIOD_END.push(_proc('proc_period_end|第n周期末尾原子序数', { n }));
if (PERIOD_END[PERIOD_END.length - 1] !== 118) throw new Error('周期长度加和不等于 118');

const periodOf = Z => {
  const p = _proc('proc_period_of|原子序数转周期', { Z });
  if (p === 0) throw new Error(`Z=${Z} 超出 118`);
  return p;
};

/* ── 自检 3：惰性气体必须正好在周期末尾 ──
 *   He/Ne/Ar/Kr/Xe/Rn/Og 的 Z 必须等于各周期末尾。
 *   周期表最容易错的就是「这一周期有几种元素」，用惰性气体卡一遍。 */
const NOBLE = ['He', 'Ne', 'Ar', 'Kr', 'Xe', 'Rn', 'Og'];
NOBLE.forEach((sym, i) => {
  if (z[sym] !== PERIOD_END[i]) {
    throw new Error(`惰性气体 ${sym} 的 Z=${z[sym]} ≠ 第 ${i + 1} 周期末尾 ${PERIOD_END[i]}`);
  }
});

/* ── 自检 4：碱金属/碱土金属/卤素的位置 ──
 *   主族最容易记错顺序，用「族」再卡一遍。 */
const checkFamily = (name, syms, expectZ) => {
  syms.forEach((sym, i) => {
    if (z[sym] !== expectZ[i]) throw new Error(`${name} ${sym} 的 Z=${z[sym]} ≠ 应为 ${expectZ[i]}`);
  });
};
// 第 IA 族（不含 H）：Li 3, Na 11, K 19, Rb 37, Cs 55, Fr 87
checkFamily('碱金属', ['Li', 'Na', 'K', 'Rb', 'Cs', 'Fr'], [3, 11, 19, 37, 55, 87]);
// 第 IIA 族：Be 4, Mg 12, Ca 20, Sr 38, Ba 56, Ra 88
checkFamily('碱土金属', ['Be', 'Mg', 'Ca', 'Sr', 'Ba', 'Ra'], [4, 12, 20, 38, 56, 88]);
// 第 VIIA 族（卤素）：F 9, Cl 17, Br 35, I 53, At 85, Ts 117
checkFamily('卤素', ['F', 'Cl', 'Br', 'I', 'At', 'Ts'], [9, 17, 35, 53, 85, 117]);
// 第 0 族已由自检 3 覆盖

/* ── 输出 ── */
const out = {
  _source: 'IUPAC 标准元素周期表全集（118 号）。Z = 核电荷数 = 质子数，是事实层数据，不是法则。',
  _note:
    '11-25 04:57 主人：「化学周期表是可以做的，高规律，而且不全反而破坏规律，这样不好」。' +
    '这条判断是结构驱动不是需求驱动：周期律的载体是整张表，抽一部分等于把规律拆散' +
    '（原来 42 个时第 IA 族只有 H/Na/K/Li，缺 Rb/Cs/Fr，「同主族从上到下金属性增强」说到 K 就断）。' +
    '所以做全 118。',
  _layerSplit:
    '本文件只存**第一层**：Z + 符号 + 中文名（标准全集，可自检，零判断）。' +
    '**第二层**电子层排布不进本文件，由 atom.mjs 的 aufbauShells() 用构造原理生成 + 例外表修正 —— ' +
    '排布有大量例外（Cr 是 3d5 4s1、Pd 是 5s 空），手填 118 条就是「我觉得对」，' +
    '走「规则 + 例外表」才能逐条核、且电子数加和必然等于 Z。',
  _crosscheck:
    '四道自检：①118 条、符号/中文名唯一 ②每周期 2/8/8/18/18/32/32 ' +
    '③7 个惰性气体正好落在各周期末尾 ④碱金属/碱土金属/卤素按族 Z 全对。' +
    '任一条不过，构建直接抛错，不生成文件。',
  _coverage: '全 118 号。前 36 号另有图3-12「部分原子的结构示意图」独立来源交叉验证（learnAtom 检查）。',
  _builtAt: new Date().toISOString(),
  z,
  zh,
  periodEnd: PERIOD_END,
};

fs.writeFileSync('lib/chem/data/periodic_z.json', JSON.stringify(out, null, 2) + '\n');
console.log(`✅ periodic_z.json 已生成：${ELEMS.length} 个元素`);
console.log(`   周期末尾 Z：${PERIOD_END.join(' / ')}`);
console.log(`   惰性气体：${NOBLE.map(s => s + z[s]).join(' ')}`);
console.log(`   文件大小：${fs.statSync('lib/chem/data/periodic_z.json').size} 字节`);
