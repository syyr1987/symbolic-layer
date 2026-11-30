/**
 * 图的尺子 —— 1 格 = unit 米
 *
 * 为什么单独一层：
 *   图原来每个画函数自己 auto-fit（4.2/total、3.0/h、1.15/A…），
 *   同一个 1 米在不同场景、不同参数下占的格子数完全不同。
 *   图能看，但量不出来 —— 读数区写 x = 25 m，图上那根线到底几格？
 *   对不上，图就没法校验读数，只能当插画。
 *
 * 三层分工：
 *   物理量（位移、长度、半径、振幅）→ 过 W()，按尺子走
 *   画法常量（墙在哪、弹簧多长、球离地多高、箭头多长）→ 不过 W()
 *   球半径、箭头长度这类「标注尺寸」→ 固定世界单位，或按场景比例封顶
 *
 * 最后一条最容易错：把球半径也乘尺子，unit 一大球就盖住整个画面，
 *   unit 一小球就成点。球画多大是标注问题，不是尺度问题。
 */

/* 可选档位。跨五个数量级 —— 简谐振幅 0.1 米和自由落体 20 米都得能画。 */
export const UNIT_STEPS = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100];

/* 自动挑一把尺子：让物体大约占 TARGET_CELLS 格。
   太少看不清，太多格子挤成一片。 */
export const TARGET_CELLS = 6;

export function pickUnit(spanMeters) {
  const want = Math.max(spanMeters, 1e-9) / TARGET_CELLS;
  let best = UNIT_STEPS[0], bestD = Infinity;
  for (let i = 0; i < UNIT_STEPS.length; i++) {
    const u = UNIT_STEPS[i];
    const d = Math.abs(Math.log(u / want));
    if (d < bestD) { bestD = d; best = u; }
  }
  return best;
}

/* 米 → 世界单位。物理量过这一道，画法常量不过。 */
export function toWorld(m, unit) { return m / (unit || 1); }

/* 每个场景的物理跨度（米），用来挑尺子。
   注意这里给的是「这个场景里有意义的物理尺寸」——
   不是画布多大，也不是摆件摆多远。 */
export function spanOf(scene, r) {
  if (!r) return 1;
  switch (scene) {
    case 'incline':       return r.L || 6;
    case 'uniform_accel': return Math.max(Math.abs(r.x) || 1, 0.5);
    case 'free_fall':     return Math.max(r.h || 1, 0.5);
    case 'projectile':    return Math.max(Math.abs(r.x) || 1, r.h || 1, 0.5);
    case 'circular':      return Math.max(2 * (r.r || 1), 0.5);
    case 'shm':           return Math.max(2 * Math.abs(r.A || 0.1), 0.05);
    case 'pendulum':      return Math.max(r.L || 1, 0.2);
    /* 碰撞的物理跨度是两球走过的距离之和，不是摆出来的间距。
       间距是摆件，走多远是物理 —— 尺子该由后者定。 */
    case 'collision':     return Math.max(Math.abs(r.v1 || 1) + Math.abs(r.v2 || 1), 1);
    case 'energy_slide':  return Math.max((r.h || 1) / Math.max(Math.sin((r.theta || 30) * Math.PI / 180), 1e-6), 1);
    default:              return 1;
  }
}
