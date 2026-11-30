import io, sys, re

p = 'lib/chem/atom.mjs'
s = io.open(p, encoding='utf-8').read()
orig_len = len(s)

# ─────────────────────────────────────────────
# 改动 1：TRANSITION 黑名单 → MAIN_GROUP 白名单
# ─────────────────────────────────────────────
old1 = """const TRANSITION = new Set(['Sc', 'Ti', 'V', 'Cr', 'Mn', 'Fe', 'Co', 'Ni', 'Cu', 'Zn',
  'Y', 'Zr', 'Nb', 'Mo', 'Tc', 'Ru', 'Rh', 'Pd', 'Ag', 'Cd',
  'La', 'Ce', 'Hf', 'Ta', 'W', 'Re', 'Os', 'Ir', 'Pt', 'Au', 'Hg']);"""

new1 = """/* 主族白名单（50 个）。
 *
 * 为什么用白名单、不用黑名单：做全 118 之后，如果写「哪些是过渡金属」，
 *   漏掉一个镧系元素它就会掉进「主族」分支，被硬套八隅体上界 —— 那是最坏的结果
 *   （给一个不该有上界的元素安一个上界，等于编造）。
 *   白名单反过来：不在名单里的一律报「规律管不到」。漏了只是少算，不会编错。
 *
 * 主族 = 第 1、2 族 + 第 13~18 族：
 *   1 周期 H He
 *   2 周期 Li Be B C N O F Ne
 *   3 周期 Na Mg Al Si P S Cl Ar
 *   4 周期 K Ca Ga Ge As Se Br Kr
 *   5 周期 Rb Sr In Sn Sb Te I Xe
 *   6 周期 Cs Ba Tl Pb Bi Po At Rn
 *   7 周期 Fr Ra Nh Fl Mc Lv Ts Og
 *   共 2 + 8×6 = 50 个。
 *
 * 另外 68 个（d 区 + 镧系 + 锕系 + 超重）全部报 outOfScope ——
 *   是「这条规律管不到」，不是「缺数据」。两件事不能混，理由见 valenceScope。 */
const MAIN_GROUP = new Set([
  'H', 'He',
  'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne',
  'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar',
  'K', 'Ca', 'Ga', 'Ge', 'As', 'Se', 'Br', 'Kr',
  'Rb', 'Sr', 'In', 'Sn', 'Sb', 'Te', 'I', 'Xe',
  'Cs', 'Ba', 'Tl', 'Pb', 'Bi', 'Po', 'At', 'Rn',
  'Fr', 'Ra', 'Nh', 'Fl', 'Mc', 'Lv', 'Ts', 'Og',
]);"""

assert s.count(old1) == 1, '改动1 未唯一命中'
s = s.replace(old1, new1)

# ─────────────────────────────────────────────
# 改动 2：valenceScope 反转判断
# ─────────────────────────────────────────────
old2 = """export function valenceScope(sym) {
  if (TRANSITION.has(sym)) {
    return { inScope: false, why: 'd 区/过渡金属：化合价由 d 电子参与程度决定，跟最外层电子数没有函数关系' };
  }
  return { inScope: true, why: '主族元素：价电子数给出「最多能拿出几个电子参与成键」的上界，实际价由结合方式决定' };
}"""
new2 = """export function valenceScope(sym) {
  if (!MAIN_GROUP.has(sym)) {
    return { inScope: false, why: '非主族（d 区/镧系/锕系/超重）：化合价由 d、f 电子参与程度决定，跟最外层电子数没有函数关系' };
  }
  return { inScope: true, why: '主族元素：价电子数给出「最多能拿出几个电子参与成键」的上界，实际价由结合方式决定' };
}"""
assert s.count(old2) == 1, '改动2 未唯一命中'
s = s.replace(old2, new2)

# ─────────────────────────────────────────────
# 改动 3：SHELLS_EXTRA 整块 → AUFBAU + 例外表 + aufbauShells + SHELLS_CHECKED
# ─────────────────────────────────────────────
start_mark = "/* ══════════════════════════════════════════════\n * 事实层补充：主族元素的电子层分布（周期表常识）"
end_mark = "  Sn: { zh: '锡', Z: 50, layers: [2, 8, 18, 18, 4] },\n};"
i0 = s.index(start_mark)
i1 = s.index(end_mark) + len(end_mark)

new3 = r"""/* ══════════════════════════════════════════════
 * 电子层排布：构造原理 + 例外表
 * ══════════════════════════════════════════════
 *
 * 11-25 04:57 主人：「化学周期表是可以做的，高规律，而且不全反而破坏规律，这样不好」
 *
 * 这句话把「补数据」从需求驱动改成了**结构驱动**：
 *   周期律（同周期递变、同主族递变、最外层电子数周期重复）的载体是整张表，
 *   抽一部分不是「少知道一点」，是把规律拆散。
 *   原来 42 个元素时，第 IA 族只有 H/Li/Na/K，缺 Rb/Cs/Fr ——
 *   「同主族从上到下金属性增强」这句话说到 K 就断。
 *   第 5 周期只有 Ag I、第 6 周期只有 Pt Au Hg Ba，同周期递变根本没法讲。
 *   所以做全 118。
 *
 * 但「做全」不等于「手填 118 条」。分两层：
 *
 *   第一层｜Z + 符号 + 中文名 → data/periodic_z.json
 *     标准全集，四道自检（118 条 / 周期长度 / 惰性气体 / 族内 Z），零判断成分。
 *
 *   第二层｜电子层排布 → **就是这里**，不手填，走「规则 + 例外表」：
 *     ① 主体按构造原理（Aufbau，n+l 规则）从 Z 推出 —— 不是记忆，是规则
 *     ② 已知例外用 SHELL_EXCEPTIONS 覆盖 —— 只有 20 条，可逐条核
 *     ③ 电子数加和必须 = Z —— 写错一位立刻对不上
 *
 *   为什么不手填：排布有大量例外（Cr 是 3d5 4s1 不是 3d4 4s2，Pd 干脆 5s 空）。
 *   凭记忆手填 118 条就是「我觉得对」，正是 R-C29 要防的。
 *   走规则的好处：错只可能错在例外表那 20 条，主体 98 条由构造原理保证；
 *   而且哪条错只影响哪个元素，不会像手填那样一处错位后面全乱。
 *
 * 来源标注（三分法，别混）：
 *   from 缺省        = 课本原文抽的（图3-12 结构示意图）—— 最高优先级，绝不覆盖
 *   from:'aufbau'    = 构造原理推的（规则推的，非课本原文）
 *   from:'aufbau+exc'= 构造原理 + 例外表修正（同上，但踩过例外）
 */

/* 构造原理填充顺序：按 n+l 递增，n+l 相同则 n 小的先填。
 *   容量和必须正好 118 —— 少一个填不满 Og，多一个就溢出。下面立刻验。 */
const AUFBAU = [
  ['1s', 2], ['2s', 2], ['2p', 6], ['3s', 2], ['3p', 6],
  ['4s', 2], ['3d', 10], ['4p', 6], ['5s', 2], ['4d', 10], ['5p', 6],
  ['6s', 2], ['4f', 14], ['5d', 10], ['6p', 6],
  ['7s', 2], ['5f', 14], ['6d', 10], ['7p', 6],
];
{
  const cap = AUFBAU.reduce((a, [, c]) => a + c, 0);
  if (cap !== 118) throw new Error(`构造原理容量和 ${cap} ≠ 118`);
}

/* 已知例外：基态电子排布偏离构造原理的元素。
 *
 * 每条只写「被改动的亚层」，没写的亚层照构造原理。
 * 键是亚层名（'3d'），值是该亚层的电子数；0 表示空（Pd 的 5s 就是空）。
 *
 * 置信度（诚实记一笔，别装作都一样可靠）：
 *   高置信（教科书反复出现的经典例）：Cr Cu Pd Ag Au Pt Nb Mo
 *   中置信（数据手册常见，不同来源偶有出入）：Ru Rh La Ce Gd Ac Th Pa U Np Cm Lr
 *   中置信那批等高中教材到位后逐条核（选必2 第一章「原子结构与性质」）。
 *   核对前如果某条错了，只影响该元素自身，不影响其他 117 条 ——
 *   这正是「规则 + 例外表」比「手填 118 条」稳的地方。 */
const SHELL_EXCEPTIONS = {
  Cr: { '3d': 5,  '4s': 1 },
  Cu: { '3d': 10, '4s': 1 },
  Nb: { '4d': 4,  '5s': 1 },
  Mo: { '4d': 5,  '5s': 1 },
  Ru: { '4d': 7,  '5s': 1 },
  Rh: { '4d': 8,  '5s': 1 },
  Pd: { '4d': 10, '5s': 0 },   // 唯一的「空 s 层」，所以 Pd 只有 4 层
  Ag: { '4d': 10, '5s': 1 },
  La: { '4f': 0,  '5d': 1 },
  Ce: { '4f': 1,  '5d': 1 },
  Gd: { '4f': 7,  '5d': 1 },
  Pt: { '5d': 9,  '6s': 1 },
  Au: { '5d': 10, '6s': 1 },
  Ac: { '5f': 0,  '6d': 1 },
  Th: { '5f': 0,  '6d': 2 },
  Pa: { '5f': 2,  '6d': 1 },
  U:  { '5f': 3,  '6d': 1 },
  Np: { '5f': 4,  '6d': 1 },
  Cm: { '5f': 7,  '6d': 1 },
  Lr: { '5f': 14, '6d': 0, '7p': 1 },
};

/**
 * 从原子序数生成电子层排布。
 *
 * 这是**规则型**能力，不是数据表：给任意 Z 都能算出层电子数，不依赖谁手填过。
 * 所以做全 118 是「规则覆盖全表」，不是「多存 100 条记忆」。
 *
 * 返回 { ok, sym, Z, layers, outer, sum, exception, reason }
 *   ok 为 false 时 reason 说明哪一步对不上（加和 ≠ Z，说明例外表填错了）。
 */
export function aufbauShells(sym) {
  const pz = loadPeriodicZ();
  const isZ = typeof sym === 'number';
  const Z = isZ ? sym : pz.z?.[sym];
  const symbol = isZ
    ? Object.keys(pz.z || {}).find(k => pz.z[k] === sym) || String(sym)
    : sym;
  if (!Z) return { ok: false, sym: symbol, reason: `「${symbol}」不在周期表里（Z 未知）` };

  /* ① 按构造原理填满 Z 个电子 */
  const sub = {};
  let left = Z;
  for (const [k, cap] of AUFBAU) {
    if (left <= 0) break;
    const n = Math.min(cap, left);
    sub[k] = n;
    left -= n;
  }

  /* ② 例外覆盖（只覆盖写了的亚层，其余照构造原理） */
  const ex = SHELL_EXCEPTIONS[symbol];
  if (ex) for (const [k, n] of Object.entries(ex)) sub[k] = n;

  /* ③ 亚层合并成层；裁掉末尾空层（Pd 的 5s 空 → 只有 4 层） */
  const layers = [];
  for (const [k, n] of Object.entries(sub)) {
    const idx = Number(k[0]) - 1;
    layers[idx] = (layers[idx] || 0) + n;
  }
  while (layers.length && !layers[layers.length - 1]) layers.pop();

  const sum = layers.reduce((a, b) => a + b, 0);
  return {
    ok: sum === Z,
    sym: symbol, Z, layers,
    outer: layers[layers.length - 1],
    sum,
    exception: ex ? Object.keys(ex) : null,
    reason: sum === Z ? null : `电子层加和 ${sum} ≠ Z=${Z}（例外表填错）`,
  };
}

/* 人工核过的 6 条对照答案 —— **不进生产路径**，只给测试断言用。
 *
 *   生产路径只有一条：aufbauShells()。这 6 条是探针：
 *   如果构造原理或例外表算错了，这 6 个常见元素会立刻露馅。
 *
 *   为什么保留 Sn：库里有 why 义原、有裁决表，却没有元素身份 ——
 *   这是「内部不一致」，不是因为某道题（补上它让「氯化锡」能走通）。
 *   只补 Sn 不补 Pb：铅没有 why、没有裁决表，补了就是长脂肪。 */
export const SHELLS_CHECKED = {
  K:  [2, 8, 8, 1],
  Ca: [2, 8, 8, 2],
  Br: [2, 8, 18, 7],
  I:  [2, 8, 18, 18, 7],
  Ba: [2, 8, 18, 18, 8, 2],
  Sn: [2, 8, 18, 18, 4],
};"""

s = s[:i0] + new3 + s[i1:]

# ─────────────────────────────────────────────
# 改动 4：learnAtom 里的 SHELLS_EXTRA 循环
# ─────────────────────────────────────────────
old4_start = "  /* 周期表补的里面，主族那 5 个再补电子层分布 —— 见 SHELLS_EXTRA 的注释。"
old4_end = """      merged[sym] = { sym, zh: extra.zh, Z: extra.Z, layers: extra.layers,
                      outer: extra.layers[extra.layers.length - 1], from: 'common' };
    }
  }"""
j0 = s.index(old4_start)
j1 = s.index(old4_end) + len(old4_end)

new4 = """  /* 周期表补的元素：用构造原理生成电子层分布（规则推的，不是记忆）。
   *
   *   课本抽到的（图3-12 那 18 个）已经有 layers，绝不覆盖。
   *   生成失败（加和 ≠ Z）就记账、不采用 —— 宁可报缺，也不填一个错的。
   *
   *   11-25 04:57 主人定「周期表做全」之后，这里从「补 6 个」变成「补 100 个」：
   *     逻辑没变，还是「有 Z 没 layers → 补」，只是补法从手填换成构造原理。
   *     手填 6 个还能逐条核，手填 100 个必然出错 —— 换规则推才守得住。 */
  const pzZh = pz.zh || {};
  for (const [sym, rec] of Object.entries(merged)) {
    if (rec.layers) continue;           // 课本已经给了电子层，不动
    const a = aufbauShells(sym);
    if (!a.ok) {
      zConflicts.push(`${sym}: 构造原理生成的电子层加和 ${a.sum} ≠ Z=${rec.Z}，不采用`);
      continue;
    }
    if (a.Z !== rec.Z) {
      zConflicts.push(`${sym}: 周期表 Z=${rec.Z} ≠ 构造原理 Z=${a.Z}，不采用`);
      continue;
    }
    merged[sym] = { ...rec, zh: rec.zh || pzZh[sym], layers: a.layers, outer: a.outer,
                    from: a.exception ? 'aufbau+exc' : 'aufbau' };
  }"""

s = s[:j0] + new4 + s[j1:]

io.open(p, 'w', encoding='utf-8').write(s)
print(f'✅ atom.mjs 已改：{orig_len} → {len(s)} 字节（{len(s)-orig_len:+d}）')
print('   TRANSITION 残留:', s.count('TRANSITION'))
print('   SHELLS_EXTRA 残留:', s.count('SHELLS_EXTRA'))
print('   aufbauShells 出现:', s.count('aufbauShells'))
print('   MAIN_GROUP 出现:', s.count('MAIN_GROUP'))
