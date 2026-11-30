/* 通解化验收：斜抛 / φ / 变速圆周
 * 核心判据：
 *   ① θ=0 显式传了必须退化成原来的平抛，数值一字不差
 *   ② θ≠0 必须算得对（对答案，不是对公式）
 *   ③ φ≠0 必须算得对
 *   ④ 不传 θ/φ 必须报错，不许猜（无退化出口）
 */
import fs from 'fs';
import { setSememes, calcPhys, physLaw } from './school_phys.js';

const SEM = JSON.parse(fs.readFileSync(new URL('./core/sememes.json', import.meta.url), 'utf8'));
setSememes(SEM);


let pass = 0, fail = 0;
const close = (a, b, eps = 1e-6) => Math.abs(a - b) < eps;
function chk(name, law, bind, want, eps = 1e-6) {
  const r = calcPhys(law, bind);
  if (!r.ok) { console.log(`✗ ${name}  报错：${r.reason}`); fail++; return; }
  if (!close(r.value, want, eps)) {
    console.log(`✗ ${name}  got=${r.value}  want=${want}  out=${r.out}`); fail++;
  } else { console.log(`✓ ${name}  = ${typeof r.value === 'number' ? +r.value.toFixed(6) : r.value}  [${r.out}]`); pass++; }
}
function chkFail(name, law, bind) {
  const r = calcPhys(law, bind);
  if (r.ok) { console.log(`✗ ${name}  竟然算出来了：${r.value}  out=${r.out} —— 参数没给全却给了答案，等于在猜`); fail++; }
  else { console.log(`✓ ${name}  如实报错：${r.reason}`); pass++; }
}

console.log('\n═══ 一、θ=0 退化：必须与原平抛一字不差 ═══');
chk('proj_x 平抛 x', 'phys_proj_x', { v0: 5, theta: 0, t: 2 }, 10);
chk('proj_x 平抛 t', 'phys_proj_x', { x: 10, v0: 5, theta: 0 }, 2);
chk('proj_y 平抛 y', 'phys_proj_y', { v0: 0, theta: 0, g: 10, t: 2 }, 20);
chk('proj_y 平抛 t', 'phys_proj_y', { v0: 0, theta: 0, y: 20, g: 10 }, 2);
chk('proj_v 平抛 v', 'phys_proj_v', { v0: 5, theta: 0, g: 10, t: 2 }, Math.sqrt(425));
chk('proj_v 平抛 v0', 'phys_proj_v', { v: 25, theta: 0, g: 10, t: 2 }, 15);
chk('proj_v 平抛 t', 'phys_proj_v', { v: 25, v0: 15, theta: 0, g: 10 }, 2);
chk('proj_v 平抛 g', 'phys_proj_v', { v: 25, v0: 15, theta: 0, t: 2 }, 10);

console.log('\n═══ 二、不传 θ/φ 必须报错，不许猜（R-P39 只有一条式子）═══');
// 退化出口的毛病：需要的符号少，calcPhys 按字典顺序挑必然抢先，
// 结果是「用户传了 θ 也可能走了特例」—— 公式被悄悄换掉还不报错。
// 删掉之后只剩通解一条路：参数缺了报错，缺什么说什么。
chkFail('proj_x 无θ', 'phys_proj_x', { v0: 5, t: 2 });
chkFail('proj_y 无θ', 'phys_proj_y', { g: 10, t: 2 });
chkFail('proj_v 无θ', 'phys_proj_v', { v0: 5, g: 10, t: 2 });
chkFail('shm 无φ', 'phys_shm_x_t', { A: 0.1, omega: 2, t: 0 });
// 但显式传 0 必须能算 —— 平抛/从振幅处起，都是 θ=0、φ=0 的正常用法
chk('proj_x 显式θ=0', 'phys_proj_x', { v0: 5, theta: 0, t: 2 }, 10);
chk('shm 显式φ=0', 'phys_shm_x_t', { A: 0.1, omega: 2, t: 0, phi: 0 }, 0.1);

console.log('\n═══ 三、斜抛算得对不对（对答案）═══');
// 题：v0=20 仰角30° 从 h=5m 抛出，g=10，求落地时间
// 手算：y=5（下落 5m），竖直初速向上 20sin30=10
//   5 = -10t + 5t²  →  t² - 2t - 1 = 0  →  t = 1+√2 = 2.4142136
chk('斜抛 落地时间', 'phys_proj_y', { y: 5, v0: 20, theta: 30, g: 10 }, 1 + Math.SQRT2, 1e-6);
// 同一时刻的水平位移：x = 20cos30 * 2.4142136 = 17.3205 * 2.4142 = 41.8167
chk('斜抛 水平射程', 'phys_proj_x', { v0: 20, theta: 30, t: 1 + Math.SQRT2 }, 20 * Math.cos(Math.PI / 6) * (1 + Math.SQRT2), 1e-6);
// 落地速度：vx = 17.3205，vy = 10 - 10*2.4142 = -14.142
//   v = √(300 + 200) = √500 = 22.3607
chk('斜抛 落地速度', 'phys_proj_v', { v0: 20, theta: 30, g: 10, t: 1 + Math.SQRT2 }, Math.sqrt(500), 1e-6);

// 题：v0=20 仰角30° 从地面抛回地面，y=0 → t = 2*v0sinθ/g = 2*10/10 = 2
chk('斜抛 落回地面', 'phys_proj_y', { y: 0, v0: 20, theta: 30, g: 10 }, 2, 1e-6);
// 反解 g：v0=20 θ=30 y=5 t=2.4142136 → g 应回到 10
chk('反解 g', 'phys_proj_y', { y: 5, v0: 20, theta: 30, t: 1 + Math.SQRT2 }, 10, 1e-6);

// 反解 θ 按 R-P09 不给：符号需求与反解 t 完全重合，calcPhys 会互抢；且 θ=0 时 θ 不可辨识
{
  let bad = 0;
  for (const law of ['phys_proj_x', 'phys_proj_y', 'phys_proj_v']) {
    if (Object.keys(physLaw(law).calc || {}).includes('theta')) { console.log(`✗ ${law} 仍有 theta 出口`); bad++; }
    if (!/θ 只作输入/.test(physLaw(law).calc_note || '')) { console.log(`✗ ${law} 撤了 theta 出口但 calc_note 没说理由`); bad++; }
  }
  if (bad) fail += bad; else { console.log('✓ theta 反解不给，三条都写明理由'); pass++; }
}

console.log('\n═══ 四、φ 通解 ═══');
// φ=0：从振幅处释放，t=0 在 x=A
chk('φ=0 t=0 在振幅', 'phys_shm_x_t', { A: 0.1, omega: 2, t: 0, phi: 0 }, 0.1);
// φ=-π/2：从平衡位置向正方向，t=0 在 x=0
chk('φ=-π/2 t=0 在平衡', 'phys_shm_x_t', { A: 0.1, omega: 2, t: 0, phi: -Math.PI / 2 }, 0);
// φ=-π/2，t=π/4（ωt=π/2）：x = A*cos(0) = A
chk('φ=-π/2 t=π/4 到振幅', 'phys_shm_x_t', { A: 0.1, omega: 2, t: Math.PI / 4, phi: -Math.PI / 2 }, 0.1);
// 不传 φ 不猜（R-P39）
chkFail('无φ 不许猜', 'phys_shm_x_t', { A: 0.1, omega: 2, t: 0 });
// 反解 φ 按 R-P09 不给：acos 只给主值 [0,π]，φ 与 -φ 同 cos，至少两个解。
// 结构性验证：calc 里不该有 phi 出口，且 calc_note 必须写明理由。
{
  const L = physLaw('phys_shm_x_t');
  const hasPhi = Object.keys(L.calc || {}).includes('phi');
  const said = /phi/.test(L.calc_note || '') || /φ/.test(L.calc_note || '');
  if (hasPhi) { console.log('✗ calc 里仍有 phi 出口，违反 R-P09'); fail++; }
  else if (!said) { console.log('✗ 撤了 phi 出口但 calc_note 没说理由'); fail++; }
  else { console.log('✓ phi 反解不给，理由已写入 calc_note'); pass++; }
}

console.log('\n═══ 五、变速圆周挂载 ═══');
const L = physLaw('phys_kin_theta_t');
console.log(L.up[0] === 'variable_circular_motion|变速圆周运动' ? `✓ up[0] = ${L.up[0]}` : `✗ up[0] = ${L.up[0]}`);
L.up[0] === 'variable_circular_motion|变速圆周运动' ? pass++ : fail++;
chk('θ 匀速（α=0）', 'phys_kin_theta_t', { omega0: 2, alpha: 0, t: 3 }, 6);
chk('θ 变速（α=2）', 'phys_kin_theta_t', { omega0: 2, alpha: 2, t: 3 }, 15);

console.log(`\n${fail === 0 ? '全部通过' : '有失败'}：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
