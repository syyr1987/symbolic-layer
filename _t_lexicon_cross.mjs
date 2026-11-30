import { segment } from './phys_lexicon.mjs';

// 三道没见过的课本典型题（不是高考真题，故意换章节）
const NEW = {
  '斜面（必修一·力的分解）':
    '质量为 m=2kg 的物块从倾角 θ=30° 的光滑斜面顶端由静止开始下滑，斜面长 L=4m，重力加速度 g=10 m/s²，求物块滑到斜面底端时的速度大小。',
  '平抛（必修二·抛体）':
    '一小球以 v0=5m/s 的速度从 h=1.8m 高的水平桌面边缘水平抛出，不计空气阻力，g=10 m/s²，求小球落地时的水平位移和落地速度大小。',
  '动量守恒（选必一·碰撞）':
    '质量为 m1=1kg 的小球以 v1=4m/s 的速度在光滑水平面上向右运动，与静止的 m2=3kg 小球发生正碰，碰后两球粘在一起，求碰后共同速度和碰撞中损失的动能。',
  '简谐（选必一·振动）':
    '一弹簧振子的劲度系数 k=100N/m，振子质量 m=0.5kg，振幅 A=0.1m，求振动周期和最大速度。',
};

for (const [name, stem] of Object.entries(NEW)) {
  const r = segment(stem);
  console.log('\n════════ ' + name + ' ════════');
  console.log('  术语: ' + (r.terms.map(t => t.word + '→' + t.term).join(', ') || '（无）'));
  console.log('  状态: ' + (r.states.map(s => s.word + '→' + JSON.stringify(s.set)).join(', ') || '（无）'));
  console.log('  关系: ' + (r.relations.map(x => x.word + '→' + x.rel).join(', ') || '（无）'));
  console.log('  参数: ' + JSON.stringify(r.params));
  console.log('  无符号量: ' + (r.cnQuantities.length ? JSON.stringify(r.cnQuantities) : '（无）'));
  console.log('  法则组: ' + (r.laws.join(', ') || '（无）'));
}
