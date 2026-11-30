/* 用选必2 表1-1「一些元素基态原子的电子排布式」核对构造原理 + 例外表。
 *
 *   表1-1 的定位（课本第 757 行原文）：
 *     「表 1-1 是**按构造原理**写出的一些元素的基态原子
 *       的电子排布式。」
 *   所以这张表是**构造原理的金标准**，但它**不含例外**——
 *   收了违反构造原理的元素就自相矛盾。
 *   实测：表1-1 从 H(1) 到 Rb(37) 收了 17 个元素，
 *   恰好跳过 Cr(24) 和 Cu(29) —— 课本知道它们是例外，所以不放进来。
 *
 *   例外本身在正文（第 1041 行）：
 *     「由原子光谱得知有些过渡金属元素基态原子的电子排布，
 *       如 Cr 和 Cu 的最后两个能级的电子排布分别为 3d54s1 和 3d104s1，
 *       但它们不符合构造原理，可见构造原理是被理想化了的。」
 *   注意「**如**」字 —— 是举例，不是全集。课本只明文给了这 2 条。
 *   其余 18 条例外（Nb/Mo/Ru/Rh/Pd/Ag/La/Ce/Gd/Pt/Au/Ac/Th/Pa/U/Np/Cm/Lr）
 *   课本没给，属于「照课本抽、缺的报缺」，不是课本认过的。
 */

import { aufbauConfig, aufbauShells } from './lib/chem/atom.mjs';

const cases = [];
const T = (name, got, want) => cases.push({ name, got, want, ok: JSON.stringify(got) === JSON.stringify(want) });

/* ── 表1-1 逐条：17 个元素，排布式照课本原样 ── */
const TABLE_1_1 = [
  ['H',  1, '1s1'],
  ['He', 2, '1s2'],
  ['Li', 3, '1s2 2s1'],
  ['Be', 4, '1s2 2s2'],
  ['B',  5, '1s2 2s22p1'],
  ['Ne', 10, '1s2 2s22p6'],
  ['Na', 11, '1s2 2s22p6 3s1'],
  ['Mg', 12, '1s2 2s22p6 3s2'],
  ['Al', 13, '1s2 2s22p6 3s23p1'],
  ['Ar', 18, '1s2 2s22p6 3s23p6'],
  ['K',  19, '1s2 2s22p6 3s23p6 4s1'],
  ['Ca', 20, '1s2 2s22p6 3s23p6 4s2'],
  ['Sc', 21, '1s2 2s22p6 3s23p63d1 4s2'],
  ['Fe', 26, '1s2 2s22p6 3s23p63d6 4s2'],
  ['Zn', 30, '1s2 2s22p6 3s23p63d10 4s2'],
  ['Ga', 31, '1s2 2s22p6 3s23p63d10 4s24p1'],
  ['Kr', 36, '1s2 2s22p6 3s23p63d10 4s24p6'],
  ['Rb', 37, '1s2 2s22p6 3s23p63d10 4s24p6 5s1'],
];

for (const [sym, Z, want] of TABLE_1_1) {
  const r = aufbauConfig(sym);
  T(`表1-1 ${sym}(${Z})`, r.config, want);
  T(`表1-1 ${sym} Z`, r.Z, Z);
  T(`表1-1 ${sym} 电子数守恒`, r.ok, true);
}

/* ── 表1-1 的自我一致性：它跳过了 Cr 和 Cu ── */
const listed = new Set(TABLE_1_1.map(x => x[0]));
T('表1-1 不含 Cr', listed.has('Cr'), false);
T('表1-1 不含 Cu', listed.has('Cu'), false);

/* ── 正文两条例外（课本明文）── */
// 「Cr 和 Cu 的最后两个能级的电子排布分别为 3d54s1 和 3d104s1」
const cr = aufbauConfig('Cr');
T('Cr 3d5', cr.subshells.find(x => x.k === '3d').e, 5);
T('Cr 4s1', cr.subshells.find(x => x.k === '4s').e, 1);
T('Cr 走例外', cr.exception, ['3d', '4s']);
const cu = aufbauConfig('Cu');
T('Cu 3d10', cu.subshells.find(x => x.k === '3d').e, 10);
T('Cu 4s1', cu.subshells.find(x => x.k === '4s').e, 1);
T('Cu 走例外', cu.exception, ['3d', '4s']);

/* ── 书写顺序（课本第 1031 行）：Sc 应 3d1 4s2，不写 4s2 3d1 ── */
const sc = aufbauConfig('Sc');
const i3d = sc.config.indexOf('3d1');
const i4s = sc.config.indexOf('4s2');
T('Sc 3d 写在 4s 前', i3d < i4s, true);
T('Sc 不出现 4s23d1', sc.config.includes('4s23d1'), false);

/* ── 层粒度与亚层粒度必须自洽（同一份填法）── */
for (const [sym] of TABLE_1_1) {
  const c = aufbauConfig(sym);
  const sh = aufbauShells(sym);
  const fromSub = [];
  for (const it of c.subshells) {
    const idx = it.n - 1;
    fromSub[idx] = (fromSub[idx] || 0) + it.e;
  }
  while (fromSub.length && !fromSub[fromSub.length - 1]) fromSub.pop();
  T(`${sym} 层=亚层合并`, fromSub, sh.layers);
}

/* ── 全 118 个元素：电子数守恒 + 层/亚层自洽 ── */
let bad = [];
for (let Z = 1; Z <= 118; Z++) {
  const c = aufbauConfig(Z);
  if (!c.ok) { bad.push(`${Z}:加和`); continue; }
  const sh = aufbauShells(Z);
  const fromSub = [];
  for (const it of c.subshells) {
    const idx = it.n - 1;
    fromSub[idx] = (fromSub[idx] || 0) + it.e;
  }
  while (fromSub.length && !fromSub[fromSub.length - 1]) fromSub.pop();
  if (JSON.stringify(fromSub) !== JSON.stringify(sh.layers)) bad.push(`${Z}:层不一致`);
}
T('全 118 电子数守恒+层自洽', bad, []);

let p = 0, f = 0;
for (const c of cases) {
  if (c.ok) p++; else { f++; console.log(`  ✗ ${c.name}: got ${JSON.stringify(c.got)} want ${JSON.stringify(c.want)}`); }
}
console.log(`\n═══ 表1-1 核对：${p} 通过 / ${f} 失败 ═══`);
