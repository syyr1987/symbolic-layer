import { segment } from './phys_lexicon.mjs';

const STEMS = {
  '2024全国甲卷·24': '为抢救病人，一辆救护车紧急出发，鸣着笛沿水平直路从 t=0 时由静止开始做匀加速运动，加速度大小 a=2 m/s²，在 t1=10 s 时停止加速开始做匀速运动，之后某时刻救护车停止鸣笛，t2=41 s 时在救护车出发处的人听到救护车发出的最后的鸣笛声。已知声速 v0=340 m/s',
  '2025河南卷·14': '在一段水平光滑直道上每间隔 l1=3m 铺设有宽度为 l2=2.4m 的防滑带。在最左端防滑带的左边缘静止有质量为 m1=2kg 的小物块 P，另一质量为 m2=4kg 的小物块 Q 以 v0=7m/s 的速度向右运动并与 P 发生正碰，且碰撞时间极短。已知碰撞后瞬间 P 的速度大小为 v=7m/s，P、Q 与防滑带间的动摩擦因数均为 μ=0.5，重力加速度大小 g=10',
};

let allOk = true;
for (const [name, stem] of Object.entries(STEMS)) {
  const r = segment(stem);
  console.log('\n════════ ' + name + ' ════════');
  console.log('【术语】');
  for (const t of r.terms) console.log('  ' + t.word.padEnd(8) + ' → ' + t.term.padEnd(30) + ' [' + t.ch + ']');
  console.log('【关系原语】');
  if (!r.relations.length) console.log('  （无）');
  for (const x of r.relations) console.log('  ' + x.word.padEnd(6) + ' → ' + x.rel.padEnd(22) + ' ' + x.mean);
  console.log('【状态/建模假设】');
  if (!r.states.length) console.log('  （无）');
  for (const x of r.states) console.log('  ' + x.word.padEnd(6) + ' → ' + JSON.stringify(x.set) + '  ' + x.mean);
  console.log('【参数】', JSON.stringify(r.params));
  if (r.cnQuantities.length) console.log('【中文量（无符号）】', JSON.stringify(r.cnQuantities));
  console.log('【激活法则组】', r.laws.join(', '));
}

// ── 断言：看切得对不对
console.log('\n════════ 断言 ════════');
function check(name, cond, msg) {
  console.log((cond ? '  ✓ ' : '  ✗ ') + name + '：' + msg);
  if (!cond) allOk = false;
}
const a = segment(STEMS['2024全国甲卷·24']);
check('甲卷·运动类型', a.terms.some(t => t.term === 'uniformly_accelerated_motion') && a.terms.some(t => t.term === 'uniform_linear_motion'), '认出匀加速 + 匀速两种运动');
check('甲卷·声波', a.terms.some(t => t.term === 'wave_speed'), '认出鸣笛/声速');
check('甲卷·初速度', a.states.some(s => s.set.v0 === 0), '由静止 → v0=0');
check('甲卷·参数 a', a.params.a === 2, 'a=2');
check('甲卷·参数 t1/t2', a.params.t1 === 10 && a.params.t2 === 41, 't1=10, t2=41');
check('甲卷·参数声速', a.params.v0 === 340, 'v0=340');
check('甲卷·关系', a.relations.some(r => r.rel === 'propagation_arrival'), '听到 → 传播到达');

const b = segment(STEMS['2025河南卷·14']);
check('河南·碰撞', b.terms.some(t => t.term === 'collision'), '认出正碰');
check('河南·摩擦', b.terms.some(t => t.term === 'friction'), '认出防滑带/动摩擦因数');
check('河南·参数 m1/m2', b.params.m1 === 2 && b.params.m2 === 4, 'm1=2, m2=4');
check('河南·参数 v0', b.params.v0 === 7, 'v0=7');
check('河南·参数 μ', b.params.mu === 0.5, 'μ=0.5');
check('河南·参数 g', b.params.g === 10, 'g=10');
check('河南·参数 l1/l2', b.params.l1 === 3 && b.params.l2 === 2.4, 'l1=3, l2=2.4');

console.log('\n' + (allOk ? '全部通过' : '有失败项'));
process.exit(allOk ? 0 : 1);
