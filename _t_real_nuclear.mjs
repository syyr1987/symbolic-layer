/**
 * 原子物理真题实测
 *
 * 真题的价值不是证明「我建得对」，是暴露语义层的缺口。
 * 所以这个文件记三样：认出了什么、算到了什么、漏了什么。
 *
 * 五道题都是真实高考题（来源写在每题注释里），只做两件事：
 *   ① 认类型：题面 → 术语 → 法则组（纯机械，应该全自动）
 *   ② 连链条：给定数值后 BFS 能不能从已知量走到目标量
 *
 * 字母题（高考大题普遍用字母而不给数值）抽不出参数，
 * 所以第②步用「代入一组数值验算」代替「解字母表达式」——
 * 验的是链条通不通，不是能不能出字母解。这个差别必须说清楚。
 *
 * 分三档，不混成一个「通过率」（R-P44①）：
 *   PASS     给法则+参数，义原层自己算对且对上官方答案
 *   COMBINE  步骤之间的相减、改名、计数、阈值比较 —— 编排层做的，不算义原层能力
 *   GAP      义原层做不到的
 */
import { segment } from './phys_lexicon.mjs';
import { calcPhys, setSememes } from './school_phys.js';
import fs from 'fs';

const ENT = JSON.parse(fs.readFileSync('./core/sememes.json', 'utf8')).entries;
setSememes(ENT);

const EV = 1.602176634e-19;
const HP = 6.62607015e-34;

let pass = 0, fail = 0, combine = 0, gap = 0;
const check = (name, cond, detail = '') => {
  if (cond) { pass++; console.log('  ✓', name, detail ? '— ' + detail : ''); }
  else { fail++; console.log('  ✗', name, detail ? '— ' + detail : ''); }
};
const comb = (name, detail) => { combine++; console.log('  ⊙ COMBINE', name, detail ? '— ' + detail : ''); };
const note = (name, detail) => { gap++; console.log('  ⚑ GAP', name, detail ? '— ' + detail : ''); };
const near = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));

function bfs(laws, known0, target, maxNodes = 4000, ctx = {}) {
  const known = { ...known0 };
  for (const [k, v] of Object.entries(ctx.alias || {})) if (k in known && !(v in known)) known[v] = known[k];
  const q = [{ known: { ...known }, path: [] }];
  const seen = new Set();
  let n = 0;
  while (q.length && n++ < maxNodes) {
    const cur = q.shift();
    if (cur.known[target] !== undefined) return { ok: true, ...cur, nodes: n };
    const key = Object.keys(cur.known).sort().map(k => k + '=' + Number(cur.known[k]).toPrecision(10)).join('|');
    if (seen.has(key)) continue;
    seen.add(key);
    for (const law of laws) {
      const r = calcPhys(law, cur.known, { skip: new Set(Object.keys(cur.known)) });
      if (!r.ok || r.out == null) continue;
      if (cur.known[r.out] !== undefined) continue;
      q.push({ known: { ...cur.known, [r.out]: r.value }, path: [...cur.path, { law, out: r.out, value: r.value }] });
    }
  }
  return { ok: false, nodes: n };
}
const show = (r) => r.ok ? r.path.map(p => `${p.out}=${Number(p.value).toPrecision(6)}`).join(' → ') : '没走到';

/* ═══════════════════════════════════════════════════════
   题一：2024·安徽卷 T1（4 分）
   图为氢原子的能级示意图，已知紫外光的光子能量大于 3.11 eV，
   当大量处于 n=3 能级的氢原子向低能级跃迁时，辐射不同频率的紫外光有（ ）
   A.1种  B.2种  C.3种  D.4种      【答案】B
   官方解析：三种 ΔE 分别 12.09 / 1.89 / 10.2 eV，其中 >3.11 的有 2 个。
   ═══════════════════════════════════════════════════════ */
console.log('═══ 题一：2024·安徽 T1（n=3 向低能级跃迁，紫外光几种）═══');
{
  const Q = '已知紫外光的光子能量大于3.11eV，当大量处于n=3能级的氢原子向低能级跃迁时，辐射不同频率的紫外光有几种';
  const s = segment(Q);
  console.log('  术语：', s.terms.map(t => t.word + '→' + t.term).join(' | '));
  console.log('  法则组：', s.laws.length, '条');
  check('认出「能级」「跃迁」「光子」',
    ['energy_level', 'transition', 'photon'].every(t => s.terms.some(x => x.term === t)));
  check('氢原子能级 + 能级跃迁都在法则组里',
    s.laws.includes('phys_hydrogen_level') && s.laws.includes('phys_energy_level_transition'));
  check('抽出 n=3', s.params.n === 3, JSON.stringify(s.params));

  /* ── 三个能级：这是原子物理真题的第一道坎 ──
     phys_hydrogen_level 的出口只有 E_n 一个符号，装不下「E3 和 E2 同时在场」。
     而真题几乎每道都要两个能级同场。这里显式做两次实例化再改名 ——
     改名是编排层的活（R-P47 的建模声明），不算义原层能力。 */
  const E = {};
  for (const n of [1, 2, 3]) {
    const r = calcPhys('phys_hydrogen_level', { n });
    check(`n=${n} → E${n}`, r.ok && near(r.value, -13.6 / (n * n), 1e-9), r.ok ? r.value.toPrecision(6) + ' eV' : '没算出来');
    E[n] = r.value;
  }
  comb('同一法则出口 E_n 装不下两个能级同场，靠实例化两次 + 改名 E_m/E_n',
    `E3=${E[3].toFixed(2)} E2=${E[2].toFixed(2)} E1=${E[1].toFixed(2)}`);

  /* ── 三个 ΔE：走跃迁法则的 E_m - E_n 入口 ── */
  const pairs = [[3, 1], [3, 2], [2, 1]];
  const dEs = {};
  for (const [m, n] of pairs) {
    const r = calcPhys('phys_energy_level_transition', { E_m: E[m], E_n: E[n] });
    dEs[m + '-' + n] = r.ok ? r.value : null;
    check(`ΔE(${m}→${n})`, r.ok && near(r.value, E[m] - E[n], 1e-9),
      r.ok ? r.value.toFixed(4) + ' eV' : '没算出来');
  }
  /* 官方解析给的三个数：12.09 / 1.89 / 10.2 */
  check('ΔE(3→1) = 12.09 eV', near(dEs['3-1'], 12.09, 1e-3), dEs['3-1']?.toFixed(4));
  check('ΔE(3→2) = 1.89 eV', near(dEs['3-2'], 1.89, 1e-3), dEs['3-2']?.toFixed(4));
  check('ΔE(2→1) = 10.2 eV', near(dEs['2-1'], 10.2, 1e-3), dEs['2-1']?.toFixed(4));

  /* 种数 = 3 是组合数 C(3,2)，阈值 3.11 eV 是题面给的常数 —— 两步都归编排层 */
  const cnt = Object.values(dEs).filter(v => v > 3.11).length;
  comb('种数 = C(3,2)=3，再逐个比 3.11 eV 阈值', `>3.11 的有 ${cnt} 个`);
  check('最终答案 = 2 种（官方答案 B）', cnt === 2, String(cnt));
}

/* ═══════════════════════════════════════════════════════
   题二：2024·重庆卷（多选）
   Hα 和 Hβ 分别为氢原子由 n=3 和 n=4 能级向 n=2 能级跃迁产生的谱线，
   则（ ）A.Hα 波长比 Hβ 小  B.Hα 频率比 Hβ 小
        C.Hβ 光子能量 3.4 eV  D.Hβ 光子不能使氢原子从基态跃迁到激发态
   【答案】BD   官方：Hβ 光子能量 = (−0.85) − (−3.40) = 2.55 eV
   ═══════════════════════════════════════════════════════ */
console.log('\n═══ 题二：2024·重庆（Hα/Hβ，Hβ 光子能量）═══');
{
  const Q = 'Hα和Hβ分别为氢原子由n=3和n=4能级向n=2能级跃迁产生的谱线，Hβ对应的光子能量为多少';
  const s = segment(Q);
  console.log('  术语：', s.terms.map(t => t.word + '→' + t.term).join(' | '));
  console.log('  参数：', JSON.stringify(s.params));
  /* 这条和题五的 ν31、题三的「1 克」是同一个根因，见文件末尾的总结。
     不补的理由：抽成数组之后，「哪两个配成一对」还是人要判的 —— 那是建模声明（R-P47），
     补一条正则等于把建模判断塞进解析层，问题只是被藏起来。 */
  note('题面「n=3 和 n=4 向 n=2」是两个跃迁，PARAM_RE 只抽到最后一个 n=2',
    '抽到 ' + JSON.stringify(s.params) + ' —— 根因见末尾：同族多实例');
  check('法则组含氢原子能级 + 跃迁',
    s.laws.includes('phys_hydrogen_level') && s.laws.includes('phys_energy_level_transition'));

  const E4 = calcPhys('phys_hydrogen_level', { n: 4 });
  check('n=4 → E4 = −0.85 eV', E4.ok && near(E4.value, -0.85, 1e-9), E4.ok ? E4.value.toPrecision(6) : '没算出来');
  const E2 = calcPhys('phys_hydrogen_level', { n: 2 });
  const dE = calcPhys('phys_energy_level_transition', { E_m: E4.value, E_n: E2.value });
  check('Hβ 光子能量 = 2.55 eV', dE.ok && near(dE.value, 2.55, 1e-3), dE.ok ? dE.value.toFixed(4) : '没算出来');

  const E1 = calcPhys('phys_hydrogen_level', { n: 1 });
  const dE21 = calcPhys('phys_energy_level_transition', { E_m: E2.value, E_n: E1.value });
  check('基态→n=2 需 10.2 eV，故 Hβ(2.55) 不能使基态氢原子跃迁',
    near(dE21.value, 10.2, 1e-3) && dE.value < dE21.value, `2.55 < ${dE21.value.toFixed(2)}`);
}

/* ═══════════════════════════════════════════════════════
   题三：2025·湖北卷（PET）
   将含放射性同位素（如 ¹⁸F）的物质注入人体参与代谢。
   ¹⁸F 的半衰期是 110 分钟。下列说法正确的是（ ）
   C. 1 克 ¹⁸F 经 110 分钟剩下 0.5 克    【答案】C
   ═══════════════════════════════════════════════════════ */
console.log('\n═══ 题三：2025·湖北（PET，半衰期 110 分钟）═══');
{
  const Q = '某放射性同位素的半衰期为110分钟，1克该同位素经110分钟后剩下多少克';
  const s = segment(Q);
  console.log('  术语：', s.terms.map(t => t.word + '→' + t.term).join(' | '));
  console.log('  参数：', JSON.stringify(s.params));
  check('认出「半衰期」→ half_life', s.terms.some(t => t.term === 'half_life'));
  check('phys_halflife 在法则组里', s.laws.includes('phys_halflife'));
  check('抽出 T_half=110（并换算成秒）', s.params.T_half === 110 * 60, JSON.stringify(s.params));
  note('「1 克」抽不到',
    '「质量」在原子物理里指样品质量、在力学里指 m —— 全局映射必撞（R-P55①），只能靠语境给');
  check('「110 分钟」这个 t 和 T_half 同值，不会互相盖掉（两个量名不同）',
    !('t' in s.params) || s.params.t === 6600, JSON.stringify(s.params));

  /* 手喂参数（编排层做的抽取），验链条本身 */
  const r = calcPhys('phys_halflife', { N0: 1, T_half: 110 * 60, t: 110 * 60 });
  check('N = N0·(1/2)^(t/T) = 0.5 克', r.ok && near(r.value, 0.5, 1e-9), r.ok ? r.value : '没算出来');
  comb('「经一个半衰期剩一半」这一步由法则算出，不是概念判断');
}

/* ═══════════════════════════════════════════════════════
   题四：2024·海南卷 T2（3 分）
   人工核反应 ²⁸Si + ¹H → X + ³⁰P 中的 X 是（ ）
   A.中子  B.质子  C.电子  D.α粒子      【答案】A
   官方：30+1 = A+30，14+1 = Z+15 → A=1, Z=0 → 中子
   ═══════════════════════════════════════════════════════ */
console.log('\n═══ 题四：2024·海南 T2（核反应配平，X 是什么）═══');
{
  const Q = '人工核反应 Si+H→X+P 中的X是什么';
  const s = segment(Q);
  console.log('  术语：', s.terms.map(t => t.word + '→' + t.term).join(' | '));
  console.log('  法则组：', s.laws.length, '条：', s.laws.join(','));
  check('认出「核反应」→ nuclear_reaction', s.terms.some(t => t.term === 'nuclear_reaction'));
  note('配平题本体上不建法则（R-P62② 的判断），机器只能认出「这是核反应」，配平要人做',
    'A=1 Z=0 是解一个二元一次方程组，不是套公式');
  check('配平题不带进 phys_halflife（不相关的法则不混进来）', !s.laws.includes('phys_halflife'));
  /* 这里要盯的是「多给一条不相关的法则」—— nuclear_reaction 挂的是 phys_mass_energy，
     而质能方程和配平毫无关系。符号不齐时算不出东西，但会污染诊断（R-P58⑤）。 */
  if (s.laws.includes('phys_mass_energy')) {
    comb('nuclear_reaction 挂着 phys_mass_energy，配平题会带进来',
      '符号不齐（m_loss/c/dE）所以算不出东西，无害但污染诊断');
  }
}

/* ═══════════════════════════════════════════════════════
   题五：2024·浙江 6 月选考 T10（3 分）
   处于 n=3 能级的原子向低能级跃迁，产生三种频率 ν31、ν32、ν21 的光。
   A. 频率为 ν31 的光，其动量为 hν31/c     【答案】B（本题选 B，A 错在表达式写法）
   官方：E3−E1 = hν31，λ31 = c/ν31，p = h/λ31 = hν31/c
   ═══════════════════════════════════════════════════════ */
console.log('\n═══ 题五：2024·浙江 6 月 T10（ν31 的光子动量）═══');
{
  const Q = '处于n=3能级的原子向低能级跃迁，产生三种频率为ν31、ν32和ν21的光，频率为ν31的光其动量为多少';
  const s = segment(Q);
  console.log('  术语：', s.terms.map(t => t.word + '→' + t.term).join(' | '));
  console.log('  法则组：', s.laws.length, '条：', s.laws.join(','));
  /* 「光」不能当 photon 的 cue —— 它和整个光学域撞。真正缺的不是 cue，
     是「ν31 这个符号指的是频率」这条身份。而 ν31/ν32/ν21 是三个不同的频率，
     引擎只有一个 freq 符号位，装不下。根因同题二，见末尾总结。 */
  note('「频率为ν31的光」既没命中 photon，ν31 也没被认成频率',
    '不是缺 cue（「光」太泛不能当 cue），是 ν31/ν32/ν21 三个不同频率挤一个 freq 符号位');
  check('认出「动量」', s.terms.some(t => t.term === 'physics_momentum'));

  /* 代入验算：取 ν31 = 2.9e15 Hz（对应 12.09 eV 的光） */
  const nu = 12.09 * EV / HP;
  const base = { freq: nu, hp: HP, c: 299792458 };
  const laws = ['phys_photon_energy', 'phys_de_broglie', 'phys_momentum'];
  const r = bfs(laws, base, 'p', 2000);
  console.log('     ', show(r));
  const want = HP * nu / 299792458;
  check('p = hν/c', r.ok && near(r.known.p, want, 1e-6), r.ok ? r.known.p.toExponential(6) : '没走到');
  comb('ν → E_ph → λ → p 这条链要三条法则接力，中间量身份由编排层给',
    'photon_energy 出 E_ph，de_broglie 吃 lambda，靠 lambda = c/ν 接上');
}

/* ═══════════════════════════════════════════════════════
   总结：四条 GAP 里三条是同一个根因，一条是真实边界
   ═══════════════════════════════════════════════════════ */
console.log('\n═══ 缺口归因 ═══');
console.log('  【同族多实例】题二的 n=3/n=4、题五的 ν31/ν32/ν21 —— 同一个根因：');
console.log('    原子物理的符号系统天生是「一族人共用一个名字 + 下标区分」，');
console.log('    而引擎的符号表是「一量一符号」。E3/E2/E1、ν31/ν32/ν21、ΔE(3→1)/(3→2)/(2→1) 都是这样。');
console.log('    现在靠编排层实例化两次再改名绕过（题一、题二、题五的数值全对），能通但不能自动化。');
console.log('    补正则治不了 —— 抽成数组之后「哪两个配一对」还是人要判，那是建模声明（R-P47）。');
console.log('  【真实边界】题四的配平 —— 本体判断「不建法则」是对的（R-P62②），');
console.log('    但它同时说明：配平不需要法则，需要方程配平器。这是新的一层，不是法则。');
console.log('  【解析层】时间单位（分钟/秒）是真缺口，已补进 UNIT + TIME_SCALE。');

console.log(`\n═══ 结果：PASS ${pass} / FAIL ${fail} / COMBINE ${combine} / GAP ${gap} ═══`);
