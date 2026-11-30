/* ═══════════════════════════════════════════════════════════════
   建「状态变化」义原 + 「动能变化量」法则

   为什么这是语义问题、不是 BFS 问题：
     题一(3)「导体棒速度从 v0 减为 0 的过程中电阻产生的热量」。
     BFS 算出 t=0 → Q=0，我原来归因成「BFS 找到任一解就停」。
     但主人指出「可能还是语义问题」—— 对。引擎从来没把
     「从 v0 减为 0」读成一个过程（起点 v0、终点 0），
     它只看到 v0 这个符号，末态 0 完全没进来。

     更糟的是我加了全局 IDENT `v0 → v`，把末速度也当成初速度。
     phys_kin_v_t 的 symbols 本来就是 {v, v0, a, t} 两个符号 ——
     v 和 v0 从来不是同一个量，是我把它们强行捏在一起的。

   为什么「动能变化量」要单独建法则：
     「从 v0 减为 0 的过程中动能减少多少」是一个物理量，
     不是「算一次动能」能表达的 —— 扁平 known 里 Ek 只能有一个值，
     装不下「初动能 5、末动能 0」。
     ΔEk = m(v0² - v²)/2 把这个差直接做成一个符号，一句话说完。
   ═══════════════════════════════════════════════════════════════ */
import fs from 'fs';

const P = './core/sememes.json';
const j = JSON.parse(fs.readFileSync(P, 'utf8'));
const add = j.entries;
let n = 0;
const put = (k, v) => { add[k] = v; n++; };

put('state_change|状态变化', {
  zh: '状态变化', en: 'state change',
  up: ['process|过程'],
  world: 'science:physics:classical',
  layer: 'entity',
  src: 'manual',
  note: '「速度从 v0 减为 0」不是「v0 是个数」加「0 是个数」两个独立事实，是一个过程：起点 v0、终点 0。它声明的是**末态**。这和「初始时刻」正好相反 —— 那个声明起点。同一道题里两者都出现时，求哪个量用哪个时刻，绝不能混：题一(1)(2) 问「初始时刻」，该用 v0；(3) 问「从 v0 减为 0 的过程中」，该用末速 0。早先把 v0 全局归一成 v，等于把末速也当成初速，于是 v = v0 + a*t 解出 t = 0 —— 数学合法、物理荒谬。',
  context: { cue: ['从', '减为', '减小到', '变为', '变成', '降至', '增至', '增大到', '升高到'], note: '物理关系。' },
});

put('phys_kinetic_energy_change|动能变化量', {
  zh: '动能变化量', en: 'change in kinetic energy',
  up: ['phys_kinetic_energy|动能', 'state_change|状态变化'],
  world: 'science:physics:classical',
  src: 'manual', kind: '法则', for_calc: 'phys_kinetic_energy_change',
  symbols: { dEk: 'dEk', m: 'm', v0: 'v0', v: 'v' },
  calc: {
    dEk: 'm*(v0*v0-v*v)/2',
    m: '2*dEk/(v0*v0-v*v)',
    v: 'sqrt(v0*v0-2*dEk/m)',
    v0: 'sqrt(v*v+2*dEk/m)',
  },
  form: 'ΔEk = m*(v0² - v²)/2',
  math_form: 'quadratic_function|二次函数',
  domain: { world: 'science:physics:classical', invalid_when: ['m 为 0', 'v0 = v 时差量为 0（无变化）'] },
  note: '从初速 v0 变到末速 v 的过程中动能的变化量。符号用 dEk 不用 Ek —— 动能在两个时刻有两个值，扁平的量集合装不下，差量才是一个值。它和 phys_kinetic_energy 的关系是「两次相减压成一个式子」，不是特例。这条法则存在的理由很具体：题一(3)「从 v0 减为 0 的过程中产生多少热」，若只能算单点动能，就得先算初动能 5、再算末动能 0，而这两个值要同时存在于同一个已知量集合里 —— 做不到。',
  context: { cue: ['减为', '变为', '过程中', '从'], note: '物理法则。' },
});

fs.writeFileSync(P, JSON.stringify(j, null, 2));
console.log(`写入 ${n} 条；总数 ${Object.keys(add).length}`);

// 验证
import('./school_phys.js').then(async SP => {
  SP.setSememes(add);
  const cases = [
    ['v0=10, v=0, m=0.1', { v0: 10, v: 0, m: 0.1 }, 5],
    ['v0=20, v=0, m=0.1', { v0: 20, v: 0, m: 0.1 }, 20],
    ['v0=10, v=4, m=0.1', { v0: 10, v: 4, m: 0.1 }, 4.2],
    ['v0=5, v=5, m=2', { v0: 5, v: 5, m: 2 }, 0],
  ];
  for (const [name, p, want] of cases) {
    const r = SP.calcPhys('phys_kinetic_energy_change', p);
    const ok = r.ok && Math.abs(r.value - want) < 1e-9;
    console.log(' ', ok ? '✓' : '✗', name, '→', r.ok ? r.value : r.reason, '期望', want);
  }
});
