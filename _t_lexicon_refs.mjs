/**
 * 术语表引用体检
 *
 * TERMS 里每条术语都带一个 laws 列表，写的是法则 id。
 * 这些 id 是手写的字符串 —— 手写就会写错，而写错**不报错**：
 * calcPhys 只返回 {ok:false, reason:'库里没有物理法则'}，BFS 静默跳过，
 * 表现为「这条法则明明有，但就是没被用上」。
 *
 * 真题实测就是这么抓到两个的：
 *   phys_newton2 / phys_newton3  →  真名 newton_second_law / newton_third_law
 * 其中 phys_newton3 在老的力学术语里就写错了，一直没暴露。
 *
 * 所以这个体检单独成文件，每次全量都跑一遍。
 */
import { TERMS, segment } from './phys_lexicon.mjs';
import fs from 'fs';

const ENT = JSON.parse(fs.readFileSync('./core/sememes.json', 'utf8')).entries;
const ids = new Set(Object.keys(ENT).map(k => k.split('|')[0]));

let pass = 0, fail = 0;
const ok = (name, cond, detail = '') => {
  if (cond) { pass++; console.log('  ✓', name, detail ? '— ' + detail : ''); }
  else { fail++; console.log('  ✗', name, detail ? '— ' + detail : ''); }
};

console.log('═══ 术语表引用体检 ═══');

/* 一、laws 里的每个 id 都必须在库里真实存在 */
{
  const bad = new Map();
  for (const t of TERMS) {
    for (const l of (t.laws || [])) {
      if (!ids.has(l)) {
        if (!bad.has(l)) bad.set(l, new Set());
        bad.get(l).add(t.term);
      }
    }
  }
  ok('TERMS 引用的 law id 全部存在',
    bad.size === 0,
    bad.size
      ? [...bad].map(([l, ts]) => `${l}（被 ${[...ts].join('/')} 引用）`).join('；')
      : `${TERMS.length} 条术语的 laws 引用全部有效`);
}

/* 二、同一 term 分多条挂（牛顿三定律、圆周运动、卫星、碰撞、简谐）是合法的 ——
   分章节组织，laws 不同。但 segment 去重时必须把它们合并，不能丢后一条。
   这里逐条验证：把某个 term 的所有关键词拼成假题面，产出的 laws 要盖住并集。 */
{
  const byTerm = new Map();
  for (const t of TERMS) {
    if (!byTerm.has(t.term)) byTerm.set(t.term, []);
    byTerm.get(t.term).push(t);
  }
  const dups = [...byTerm].filter(([, arr]) => arr.length > 1);
  const broken = [];
  for (const [term, arr] of dups) {
    const fake = arr.flatMap(t => t.w).join('，');
    const got = new Set(segment(fake).laws);
    const want = new Set(arr.flatMap(t => t.laws || []));
    const lost = [...want].filter(l => !got.has(l));
    if (lost.length) broken.push(`${term} 丢了 ${lost.join(',')}`);
  }
  ok('分多条挂的 term，segment 合并后不丢 laws',
    broken.length === 0,
    broken.length
      ? broken.join('；')
      : `${dups.length} 个分条 term（${dups.map(([t]) => t).join(' ')}）合并后 laws 完整`);
}

/* 三、每条术语都要有 laws，且不能为空 —— 空 laws 等于命中了什么也推不出来。

   例外：语境声明类术语（带 alias 的）。它不提供法则，提供的是「这句话怎么理解」——
   「初始时刻」声明的是 t=0，此时当前速度就是初速度，于是 v0 可以当 v 用。
   这类术语的正确性由 segment 的 alias 断言管，不由 laws 管。 */
/* 第二类例外：纯定性概念术语。它们的本体就是「这件事是什么」，没有可算的量 ——
   横波/纵波讲振动方向和能否偏振，叠加讲位移矢量相加，多普勒课本只要求定性判断。
   给它们硬塞一条法则，等于承认「有公式但用不上」，比空着更坏（R-P60⑤ 同一个判断）。
   判据是「本体上有没有公式」，不是「测试想过」—— 所以这里是显式白名单，不是通配。 */
const CONCEPT_ONLY = new Set([
  'transverse_wave',      // 横波：振动方向垂直传播方向，只有横波能偏振
  'longitudinal_wave',    // 纵波：振动方向平行传播方向，声波是纵波
  'wave_superposition',   // 波的叠加：位移矢量和，高中不要求计算
  'doppler_effect',       // 多普勒：课本只要求定性，完整公式依赖介质是否运动
  /* ── 原子物理这四条，理由各不相同，都不是「懒得挂」──
     atomic_nucleus：A = Z + N 是加法记账，不是「几个量之间的代数关系」。
       写成 calc 只能写成 A = Z + N 这种左边右边都已知的废式，没有出口可求。
     nuclide：核素/同位素的定义是「Z 同 N 不同」，一个判断条件，没有量。
     alpha_decay / beta_decay：核心是核反应方程配平（质量数守恒、电荷数守恒），
       那是「两边对一下」的动作 —— 左边右边都是已知数，没有待求量。
       这和 atomic_nucleus 是同一个判断：**记账不是公式**。
     注意这不是把「没公式的都放过」—— 是显式列名。radioactivity 明明也是定性概念，
     但挂了 phys_halflife（衰变快慢要算），所以不在白名单里。 */
  'atomic_nucleus',
  'nuclide',
  'alpha_decay',
  'beta_decay',
]);
{
  const empty = TERMS.filter(t => !Array.isArray(t.laws) || t.laws.length === 0);
  const ctxOnly = empty.filter(t => t.alias);
  const conceptOnly = empty.filter(t => !t.alias && CONCEPT_ONLY.has(t.term));
  const bad = empty.filter(t => !t.alias && !CONCEPT_ONLY.has(t.term));
  ok('每条术语都带 laws（语境声明类、纯定性概念类除外）', bad.length === 0,
    bad.length ? bad.map(t => t.term).join(' ')
      : `全部有${ctxOnly.length ? `；语境类 ${ctxOnly.map(t => t.term).join(' ')} 靠 alias 断言管` : ''}`
        + `${conceptOnly.length ? `；纯定性概念 ${conceptOnly.map(t => t.term).join(' ')} 本体上没有公式` : ''}`);
}

/* 四、laws 里引用的 id 必须真的是法则（kind=法则），不能引到概念义原上 */
{
  const byId = new Map();
  for (const [k, v] of Object.entries(ENT)) byId.set(k.split('|')[0], v);
  const notLaw = new Set();
  for (const t of TERMS) {
    for (const l of (t.laws || [])) {
      const v = byId.get(l);
      if (v && v.kind !== '法则') notLaw.add(`${l}(${v.kind})`);
    }
  }
  ok('laws 只引法则，不引概念义原', notLaw.size === 0,
    notLaw.size ? [...notLaw].join(' ') : '全部是法则');
}

/* 五、反向覆盖：库里 88 条 phys_ 法则，有多少条被至少一条术语引用得到 */
{
  const used = new Set();
  for (const t of TERMS) for (const l of (t.laws || [])) used.add(l);
  const physLaws = [...ids].filter(id => id.startsWith('phys_'));
  const unref = physLaws.filter(id => !used.has(id));
  /* 不要求全覆盖 —— 有些法则靠别的法则的中间量被间接用到。
     但覆盖率太低说明术语表还没接完，值得看一眼。 */
  const rate = (physLaws.length - unref.length) / physLaws.length;
  ok('phys_ 法则被术语直接引用的比例 > 60%',
    rate > 0.6,
    `${physLaws.length} 条中被直接引用 ${physLaws.length - unref.length} 条（${(rate * 100).toFixed(0)}%）` +
    (unref.length ? `；未被直接引用：${unref.slice(0, 8).join(' ')}${unref.length > 8 ? ' …' : ''}` : ''));
}

console.log(`\n═══ 通过 ${pass} / 失败 ${fail} ═══`);
process.exit(fail ? 1 : 0);
