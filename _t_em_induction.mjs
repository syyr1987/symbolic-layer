/**
 * 电磁感应 · 交流：一条定律，不是一张公式表
 *
 * 这一层的价值不在「又多了九个公式」，在于验证法则之间有推导关系：
 *
 *   ① 动生电动势 E=BLv 不是新公式，是法拉第定律的几何展开。
 *      棒扫过的面积 = L*v*dt，磁通量变化 = B*L*v*dt，除以 dt 就是 BLv。
 *      两条路必须到同一个数 —— 到不了，说明有一条写错了。
 *   ② 交流电的峰值和有效值差 √2，这决定了算功率时用哪个。
 *      用错不是精度问题，是差一倍。
 *   ③ 变压器升压必降流，因为功率守恒。不是巧合，是同一条守恒律。
 */
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const ENT = require("./core/sememes.json").entries;

import { calcPhys, setSememes, physLaw, sememesInWorld } from "./school_phys.js";
import { toSem } from "./sem_bind.mjs";

setSememes(ENT);

let pass = 0, fail = 0;
const check = (name, cond, detail = "") => {
  if (cond) { pass++; console.log("✓", name, detail ? "— " + detail : ""); }
  else { fail++; console.log("✗", name, detail ? "— " + detail : ""); }
};
const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));

console.log("════ 电磁感应 · 交流 ════\n");

const LAWS = [
  ["phys_faraday_law", "法拉第电磁感应定律"],
  ["phys_motional_emf", "动生电动势"],
  ["phys_ac_angular_freq", "角频率"],
  ["phys_ac_peak_emf", "交流电的峰值电动势"],
  ["phys_ac_instant_emf", "交流电的瞬时值"],
  ["phys_ac_rms", "交流电的有效值"],
  ["phys_transformer_voltage", "变压器电压比"],
  ["phys_transformer_current", "变压器电流比"],
  ["phys_self_induction_emf", "自感电动势"],
];

/* ── 一、法则可查 ── */
console.log("── 一、法则可查 ──");
for (const [id, name] of LAWS) {
  const L = physLaw(id);
  check(`查得到「${name}」`, !!L, L ? (L.form || "") : "physLaw 返回 null");
}

/* ── 二、正算 ── */
console.log("\n── 二、正算 ──");
{
  const f = calcPhys("phys_faraday_law", { n: 100, dPhi: 0.02, dt: 0.1 });
  check("法拉第 n=100 dΦ=0.02 dt=0.1 → 20 V", f.ok && near(f.value, 20), f.ok ? f.value : f.reason);

  const m = calcPhys("phys_motional_emf", { B: 0.5, L: 1, v: 2 });
  check("动生电动势 B=0.5 L=1 v=2 → 1 V", m.ok && near(m.value, 1), m.ok ? m.value : m.reason);

  const w = calcPhys("phys_ac_angular_freq", { f: 50 });
  check("角频率 f=50Hz → 314.159 rad/s", w.ok && near(w.value, 2 * Math.PI * 50, 1e-9), w.ok ? w.value : w.reason);

  const p = calcPhys("phys_ac_peak_emf", { n: 100, B: 0.5, S: 0.02, omega: 2 * Math.PI * 50 });
  check("峰值 n=100 B=0.5 S=0.02 ω=100π → 314.159 V", p.ok && near(p.value, 100 * 0.5 * 0.02 * 2 * Math.PI * 50), p.ok ? p.value : p.reason);

  const i0 = calcPhys("phys_ac_instant_emf", { Em: 311, omega: 2 * Math.PI * 50, t: 0 });
  check("瞬时值 t=0 → 0（从垂直位置开始）", i0.ok && near(i0.value, 0, 1e-9), i0.ok ? i0.value : i0.reason);
  const i1 = calcPhys("phys_ac_instant_emf", { Em: 311, omega: 2 * Math.PI * 50, t: 0.005 });
  check("瞬时值 t=1/4 周期 → 峰值 311", i1.ok && near(i1.value, 311, 1e-6), i1.ok ? i1.value : i1.reason);

  const r = calcPhys("phys_ac_rms", { Um: 311 });
  check("有效值 Um=311 → 219.9（约 220V）", r.ok && near(r.value, 311 / Math.SQRT2, 1e-9), r.ok ? r.value : r.reason);

  const tv = calcPhys("phys_transformer_voltage", { U1: 220, n1: 1000, n2: 100 });
  check("变压器 220V 1000匝→100匝 → 22V", tv.ok && near(tv.value, 22), tv.ok ? tv.value : tv.reason);

  const ti = calcPhys("phys_transformer_current", { I1: 0.1, n1: 1000, n2: 100 });
  check("变压器电流 0.1A 1000匝→100匝 → 1A", ti.ok && near(ti.value, 1), ti.ok ? ti.value : ti.reason);

  const si = calcPhys("phys_self_induction_emf", { L: 0.5, dI: 2, dt: 0.1 });
  check("自感 L=0.5H dI=2A dt=0.1s → 10V", si.ok && near(si.value, 10), si.ok ? si.value : si.reason);
}

/* ── 三、反解 ── */
console.log("\n── 三、反解 ──");
{
  const n = calcPhys("phys_faraday_law", { E: 20, dPhi: 0.02, dt: 0.1 });
  check("法拉第反解匝数 → 100", n.ok && near(n.value, 100), n.ok ? n.value : n.reason);

  const v = calcPhys("phys_motional_emf", { E: 1, B: 0.5, L: 1 });
  check("动生反解 v → 2 m/s", v.ok && near(v.value, 2), v.ok ? v.value : v.reason);

  const f = calcPhys("phys_ac_angular_freq", { omega: 2 * Math.PI * 50 });
  check("角频率反解 f → 50 Hz", f.ok && near(f.value, 50), f.ok ? f.value : f.reason);

  const n2 = calcPhys("phys_transformer_voltage", { U1: 220, U2: 22, n1: 1000 });
  check("变压器反解副线圈匝数 → 100", n2.ok && near(n2.value, 100), n2.ok ? n2.value : n2.reason);
}

/* ── 四、动生电动势 = 法拉第定律的特例（本层最重要的一条） ── */
console.log("\n── 四、动生电动势是法拉第定律的特例，不是新公式 ──");
{
  const B = 0.5, L = 1, v = 2, dt = 0.1;

  // 路一：直接套 E = BLv
  const direct = calcPhys("phys_motional_emf", { B, L, v });

  // 路二：走几何 —— 棒在 dt 内扫过的面积 → 磁通量变化 → 法拉第定律
  const S = L * v * dt;                    // 扫过面积
  const dPhi = B * S;                      // 磁通量变化
  const viaFaraday = calcPhys("phys_faraday_law", { n: 1, dPhi, dt });

  check("E=BLv 与「扫过面积→ΔΦ→法拉第」得到同一个值",
    direct.ok && viaFaraday.ok && near(direct.value, viaFaraday.value, 1e-9),
    direct.ok && viaFaraday.ok ? `BLv=${direct.value} vs 法拉第=${viaFaraday.value}（扫过 ${S} m²，ΔΦ=${dPhi} Wb）` : (direct.reason || viaFaraday.reason));

  // 磁通量大但不变 → 没有感应电动势
  const zero = calcPhys("phys_faraday_law", { n: 100, dPhi: 0, dt: 0.1 });
  check("磁通量不变（dΦ=0）→ 电动势为 0（是变化率不是变化量）", zero.ok && near(zero.value, 0, 1e-12), zero.ok ? zero.value : zero.reason);

  // 磁通量小但变得快 → 电动势反而大
  const fast = calcPhys("phys_faraday_law", { n: 1, dPhi: 0.001, dt: 0.0001 });
  const slow = calcPhys("phys_faraday_law", { n: 1, dPhi: 0.1, dt: 10 });
  check("小磁通量快变（10V）> 大磁通量慢变（0.01V）",
    fast.ok && slow.ok && fast.value > slow.value,
    fast.ok && slow.ok ? `${fast.value} V vs ${slow.value} V` : "");
}

/* ── 五、峰值 vs 有效值：算功率用错差一倍 ── */
console.log("\n── 五、峰值与有效值 ──");
{
  const Um = 311;
  const U = calcPhys("phys_ac_rms", { Um });

  // 同一个电阻，用有效值 vs 用峰值算功率
  const P_rms = U.ok ? Math.pow(U.value, 2) / 100 : NaN;
  const P_peak = Math.pow(Um, 2) / 100;

  check("有效值算功率 ≈ 484W（220²/100）", near(P_rms, 484, 1e-3), P_rms.toFixed(1));
  check("用峰值算会得 967W —— 差一倍，所以功率必须用有效值",
    near(P_peak / P_rms, 2, 1e-6), `${P_peak.toFixed(1)} / ${P_rms.toFixed(1)} = ${(P_peak / P_rms).toFixed(3)}`);

  // 反向：220V 有效值对应的峰值
  const back = calcPhys("phys_ac_rms", { U: 220 });
  check("220V 有效值 → 峰值 311V", back.ok && near(back.value, 220 * Math.SQRT2, 1e-9), back.ok ? back.value.toFixed(1) : back.reason);
}

/* ── 六、变压器：升压必降流，功率守恒 ── */
console.log("\n── 六、变压器功率守恒 ──");
{
  const U1 = 220, n1 = 1000, n2 = 100;
  const U2 = calcPhys("phys_transformer_voltage", { U1, n1, n2 });

  // 负载 22V / 22Ω → I2 = 1A
  const I2 = U2.ok ? U2.value / 22 : NaN;
  const I1 = calcPhys("phys_transformer_current", { I2, n1, n2 });

  const P1 = I1.ok ? U1 * I1.value : NaN;
  const P2 = I2 * U2.value;

  check("U2 = 22V", U2.ok && near(U2.value, 22), U2.ok ? U2.value : U2.reason);
  check("I2 = 1A（22V 接 22Ω）", near(I2, 1), I2);
  check("I1 = 0.1A（降压侧电流小）", I1.ok && near(I1.value, 0.1), I1.ok ? I1.value : I1.reason);
  check("输入功率 = 输出功率（220*0.1 = 22*1）", near(P1, P2, 1e-9), `${P1} W = ${P2} W`);

  // 升压场景：高压输电为什么省电
  const step = calcPhys("phys_transformer_voltage", { U1: 220, n1: 10, n2: 1000 });
  const I_high = step.ok ? (220 * 1) / step.value : NaN;   // 功率 220W 不变
  const loss_high = Math.pow(I_high, 2) * 10;              // 线路 10Ω
  const loss_low = Math.pow(1, 2) * 10;                    // 不升压时 220V/220W → 1A
  check("升压到 22000V 后线路损耗降到 1/10000", step.ok && near(loss_low / loss_high, 10000, 1e-6),
    step.ok ? `${loss_low}W → ${loss_high}W` : step.reason);
}

/* ── 七、瞬时值与简谐位移同构 ── */
console.log("\n── 七、瞬时值与简谐位移同构 ──");
{
  // 简谐位移是 x=A·cos(ωt+φ)，交流瞬时值是 e=Em·sin(ωt)。
  // 正弦和余弦不是两条结构，是同一条差一个相位：cos(ωt-π/2) = sin(ωt)。
  // 物理上「从线圈平面垂直磁场的位置开始计时」就是给余弦配 -π/2 的相位。
  const t = Math.PI / 2;
  const e = calcPhys("phys_ac_instant_emf", { Em: 1, omega: 1, t });
  const x = calcPhys("phys_shm_x_t", { A: 1, omega: 1, t, phi: -Math.PI / 2 });
  check("e=Em·sin(ωt) 与 x=A·cos(ωt-π/2) 取同一值（同一结构，只差相位）",
    e.ok && x.ok && near(e.value, x.value, 1e-9),
    e.ok && x.ok ? `e=${e.value.toFixed(6)} x=${x.value.toFixed(6)}` : (e.reason || x.reason));

  check("两条法则都落在三角函数类（正弦／余弦）",
    /^(sine|cosine)\|/.test(physLaw("phys_ac_instant_emf").math_form) &&
    /^(sine|cosine)\|/.test(physLaw("phys_shm_x_t").math_form),
    `${physLaw("phys_ac_instant_emf").math_form} ／ ${physLaw("phys_shm_x_t").math_form}`);
}

/* ── 八、接磁场层：磁通量是接口 ── */
console.log("\n── 八、接磁场层 ──");
{
  // 磁场那一步建的 phys_magnetic_flux 在这里被用上
  const Phi = calcPhys("phys_magnetic_flux", { B: 0.5, S: 0.02, theta: 0 });
  const E = Phi.ok ? calcPhys("phys_faraday_law", { n: 100, dPhi: Phi.value, dt: 0.1 }) : { ok: false };
  check("磁通量 Φ=BS → 法拉第定律（跨层串联）", Phi.ok && E.ok && near(E.value, 100 * 0.01 / 0.1),
    Phi.ok && E.ok ? `Φ=${Phi.value} Wb → E=${E.value} V` : (Phi.reason || E.reason));

  // 自感与法拉第：都是「变化率 × 系数」
  const a = physLaw("phys_faraday_law").calc.E;
  const b = physLaw("phys_self_induction_emf").calc.E;
  check("法拉第与自感是同一条结构（分子乘积分母除）",
    /\/dt$/.test(a) && /\/dt$/.test(b), `${a} ／ ${b}`);
}

/* ── 九、义原链 ── */
console.log("\n── 九、义原链 ──");
{
  const chain = (k) => { const out = []; let c = k; for (let i = 0; i < 6 && c; i++) { out.push(c); c = (ENT[c] && ENT[c].up && ENT[c].up[0]) || null; } return out; };
  check("感应电动势 → 磁通量 → 磁场（一路回到磁场层）",
    chain("induced_emf|感应电动势").join(" → ").includes("magnetic_flux|磁通量"),
    chain("induced_emf|感应电动势").join(" → "));
  check("感应电流 → 感应电动势", (ENT["induced_current|感应电流"].up || []).includes("induced_emf|感应电动势"));
  check("楞次定律 → 感应电流", (ENT["lenz_law|楞次定律"].up || []).includes("induced_current|感应电流"));
  check("自感现象 → 电磁感应现象", (ENT["self_induction|自感现象"].up || []).includes("faraday_induction|电磁感应现象"));
  check("交流电 → 感应电动势", (ENT["alternating_current|交流电"].up || []).includes("induced_emf|感应电动势"));
  check("变压器 → 用具（是装置不是物理量）", (ENT["transformer|变压器"].up || []).includes("tool|用具"));
}

/* ── 十、世界层 ── */
console.log("\n── 十、世界层 ──");
{
  const em = sememesInWorld("science:physics:electromagnetism");
  check("电磁世界层义原数", em.length >= 60, `${em.length} 条`);
  const par = sememesInWorld("science:physics");
  check("父世界包含电磁 + 力学", par.length > em.length, `${par.length} 条`);

  // 四步都在同一个世界里 —— 不是四个互不相干的模块
  const groups = {
    静电: ["electric_charge|电荷", "phys_coulomb_law|库仑定律"],
    电路: ["electric_current|电流", "phys_ohm_law|欧姆定律"],
    磁场: ["magnetic_field|磁场", "phys_lorentz_force|洛伦兹力"],
    感应: ["induced_emf|感应电动势", "phys_faraday_law|法拉第电磁感应定律"],
  };
  for (const [g, ks] of Object.entries(groups)) {
    check(`${g}层都在电磁世界里`, ks.every(k => em.includes(k)), ks.join(" "));
  }
}

/* ── 十一、术语识别 ── */
console.log("\n── 十一、术语识别 ──");
{
  const terms = ["电磁感应", "感应电动势", "感应电流", "楞次定律", "自感", "交流电", "变压器", "有效值", "峰值"];
  for (const t of terms) {
    const s = toSem(t);
    check(`「${t}」接上义原`, s.length > 0, s.join(" "));
  }
}

console.log(`\n═══ 电磁感应 · 交流：通过 ${pass} / 失败 ${fail} ═══`);
process.exit(fail ? 1 : 0);
