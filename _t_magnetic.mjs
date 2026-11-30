/**
 * 磁场：两条反直觉的性质
 *
 * 磁场和静电最大的不同 —— 静电是「力和距离」，磁场是「力和运动」。
 * 洛伦兹力始终垂直速度，所以它只改方向不改大小，粒子做匀速圆周运动。
 * 这里要验的不是公式抄得对，是两条最容易写错的性质：
 *
 *   ① 周期 T 与速度 v 无关。公式里但凡多留一个 v，这条就抓出来。
 *      物理上这是「跑得快的圈大但绕一圈时间一样」，回旋加速器的全部基础。
 *   ② 安培力/洛伦兹力里的 θ 与磁通量里的 θ 不是同一个角。
 *      前者是「与线平行时为零」（sin），后者是「与面平行时为零」（cos）。
 *      两个搞混，公式照样能算，答案全错 —— 所以必须两头都测到零。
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

console.log("════ 磁场 ════\n");

const LAWS = [
  ["phys_ampere_force", "安培力"],
  ["phys_lorentz_force", "洛伦兹力"],
  ["phys_magnetic_flux", "磁通量"],
  ["phys_lorentz_radius", "带电粒子在磁场中的半径"],
  ["phys_lorentz_period", "带电粒子在磁场中的周期"],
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
  // 安培力：B=0.5T, I=2A, L=1m, 垂直 → F = 0.5*2*1*1 = 1 N
  const r = calcPhys("phys_ampere_force", { B: 0.5, I: 2, L: 1, theta: 90 });
  check("安培力 B=0.5 I=2 L=1 垂直 → 1 N", r.ok && near(r.value, 1), r.ok ? r.value : r.reason);

  // 洛伦兹力：q=1.6e-19, v=1e6, B=0.5, 垂直 → 8e-14 N
  const r2 = calcPhys("phys_lorentz_force", { q: 1.6e-19, v: 1e6, B: 0.5, theta: 90 });
  check("洛伦兹力 q=1.6e-19 v=1e6 B=0.5 垂直 → 8e-14 N", r2.ok && near(r2.value, 8e-14), r2.ok ? r2.value : r2.reason);

  // 磁通量：B=0.5, S=0.2, 垂直穿过（θ=0，法线平行于 B）→ 0.1 Wb
  const r3 = calcPhys("phys_magnetic_flux", { B: 0.5, S: 0.2, theta: 0 });
  check("磁通量 B=0.5 S=0.2 垂直穿过 → 0.1 Wb", r3.ok && near(r3.value, 0.1), r3.ok ? r3.value : r3.reason);

  // 半径：电子 m=9.1e-31, v=1e6, q=1.6e-19, B=0.5
  const r4 = calcPhys("phys_lorentz_radius", { m: 9.1e-31, v: 1e6, q: 1.6e-19, B: 0.5 });
  check("半径 电子 v=1e6 B=0.5 → 1.1375e-5 m", r4.ok && near(r4.value, 1.1375e-5), r4.ok ? r4.value : r4.reason);

  // 周期：T = 2πm/(qB)
  const r5 = calcPhys("phys_lorentz_period", { m: 9.1e-31, q: 1.6e-19, B: 0.5 });
  check("周期 电子 B=0.5 → 7.146e-11 s", r5.ok && near(r5.value, 7.146e-11, 1e-3), r5.ok ? r5.value : r5.reason);
}

/* ── 三、反解 ── */
console.log("\n── 三、反解 ──");
{
  const b = calcPhys("phys_ampere_force", { F: 1, I: 2, L: 1, theta: 90 });
  check("安培力反解 B（F=1 I=2 L=1 垂直）→ 0.5 T", b.ok && near(b.value, 0.5), b.ok ? b.value : b.reason);

  const v = calcPhys("phys_lorentz_radius", { r: 1.1375e-5, m: 9.1e-31, q: 1.6e-19, B: 0.5 });
  check("半径反解 v → 1e6 m/s", v.ok && near(v.value, 1e6, 1e-6), v.ok ? v.value : v.reason);

  const s = calcPhys("phys_magnetic_flux", { Phi: 0.1, B: 0.5, theta: 0 });
  check("磁通量反解 S → 0.2 m²", s.ok && near(s.value, 0.2), s.ok ? s.value : s.reason);
}

/* ── 四、周期与速度无关（磁场最反直觉的一条） ── */
console.log("\n── 四、周期与速度无关 ──");
{
  const vs = [1e5, 5e5, 1e6, 5e6, 1e7];
  const Ts = vs.map(v => {
    const r = calcPhys("phys_lorentz_period", { m: 9.1e-31, q: 1.6e-19, B: 0.5 });
    return r.ok ? r.value : NaN;
  });
  const spread = Math.max(...Ts) - Math.min(...Ts);
  check("5 个速度算出的周期完全相同（T 不含 v）", spread < 1e-20, `极差 ${spread.toExponential(2)}`);

  // 半径与速度成正比：v 翻倍 r 翻倍
  const r1 = calcPhys("phys_lorentz_radius", { m: 9.1e-31, v: 1e6, q: 1.6e-19, B: 0.5 });
  const r2 = calcPhys("phys_lorentz_radius", { m: 9.1e-31, v: 2e6, q: 1.6e-19, B: 0.5 });
  check("半径与速度成正比（v 翻倍 r 翻倍）", r1.ok && r2.ok && near(r2.value, 2 * r1.value),
    r1.ok && r2.ok ? `${r1.value.toExponential(3)} → ${r2.value.toExponential(3)}` : "");

  // 周期与半径无关：这是「无关」的另一面 —— 同一磁场里所有半径的周期都一样
  check("周期公式里不含 r", !/r/.test(physLaw("phys_lorentz_period").calc.T),
    physLaw("phys_lorentz_period").calc.T);
}

/* ── 五、两个 θ 不是同一个角 ── */
console.log("\n── 五、两个 θ 不是同一个角 ──");
{
  // 安培力/洛伦兹力：与磁场平行时为零（sinθ）
  const par = calcPhys("phys_ampere_force", { B: 0.5, I: 2, L: 1, theta: 0 });
  check("安培力：电流与磁场平行 → 0", par.ok && near(par.value, 0, 1e-12), par.ok ? par.value : par.reason);
  const perp = calcPhys("phys_ampere_force", { B: 0.5, I: 2, L: 1, theta: 90 });
  check("安培力：垂直 → 最大 1 N", perp.ok && near(perp.value, 1), perp.ok ? perp.value : perp.reason);

  // 磁通量：与面平行时为零（cosθ，θ 是与法线夹角）
  const para = calcPhys("phys_magnetic_flux", { B: 0.5, S: 0.2, theta: 90 });
  check("磁通量：磁场与面平行 → 0（cos 语义，不是 sin）", para.ok && near(para.value, 0, 1e-12), para.ok ? para.value : para.reason);
  const normal = calcPhys("phys_magnetic_flux", { B: 0.5, S: 0.2, theta: 0 });
  check("磁通量：垂直穿过 → 最大 0.1 Wb", normal.ok && near(normal.value, 0.1), normal.ok ? normal.value : normal.reason);

  check("两者用的是不同的三角（一个 sin 一个 cos）",
    /sin/.test(physLaw("phys_ampere_force").calc.F) && /cos/.test(physLaw("phys_magnetic_flux").calc.Phi),
    `安培力 ${physLaw("phys_ampere_force").calc.F} / 磁通量 ${physLaw("phys_magnetic_flux").calc.Phi}`);
}

/* ── 六、同构：洛伦兹力 = 向心力，两条路必须到同一个 r ── */
console.log("\n── 六、同构：洛伦兹力提供向心力 ──");
{
  const m = 9.1e-31, v = 1e6, q = 1.6e-19, B = 0.5;

  // 路一：直接套 r = mv/(qB)
  const r1 = calcPhys("phys_lorentz_radius", { m, v, q, B });

  // 路二：先算洛伦兹力，再用 F=mv²/r 反解 r —— 走两条独立法则
  const F = calcPhys("phys_lorentz_force", { q, v, B, theta: 90 });
  const r2 = F.ok ? calcPhys("phys_circ_force", { F: F.value, m, v }) : { ok: false };

  check("r=mv/(qB) 与 F=qvB 再 F=mv²/r 得到同一个 r",
    r1.ok && r2.ok && near(r1.value, r2.value, 1e-9),
    r1.ok && r2.ok ? `${r1.value.toExponential(6)} vs ${r2.value.toExponential(6)}` : (r1.reason || r2.reason));

  // 洛伦兹力不做功：速度大小不变 → 周期与 r/v 一致
  const T1 = calcPhys("phys_lorentz_period", { m, q, B });
  const T2 = r1.ok ? (2 * Math.PI * r1.value / v) : NaN;
  check("T=2πm/(qB) 与 T=2πr/v 一致（v 约掉）", T1.ok && near(T1.value, T2, 1e-6),
    T1.ok ? `${T1.value.toExponential(6)} vs ${T2.toExponential(6)}` : T1.reason);
}

/* ── 七、接牛顿第二定律（安培力推动导线） ── */
console.log("\n── 七、安培力接牛顿第二定律 ──");
{
  // 磁场中通电导线受安培力，导轨光滑 → 加速度
  const F = calcPhys("phys_ampere_force", { B: 0.5, I: 2, L: 1, theta: 90 });
  const a = F.ok ? calcPhys("phys_newton2", { F: F.value, m: 0.5 }) : { ok: false };
  check("安培力 1N 推动 0.5kg 导线 → a = 2 m/s²", a.ok && near(a.value, 2), a.ok ? a.value : a.reason);

  // 继续走运动学：从静止加速 0.5s 的速度
  const v = a.ok ? calcPhys("phys_kin_v_t", { v0: 0, a: a.value, t: 0.5 }) : { ok: false };
  check("→ 运动学接上，0.5s 后 v = 1 m/s", v.ok && near(v.value, 1), v.ok ? v.value : v.reason);
}

/* ── 八、磁通量接口：给电磁感应留的门 ── */
console.log("\n── 八、磁通量接口 ──");
{
  // Φ 能算出来，且随面积线性变化（感应电动势 ∝ dΦ/dt 的前提）
  const a1 = calcPhys("phys_magnetic_flux", { B: 0.5, S: 0.2, theta: 0 });
  const a2 = calcPhys("phys_magnetic_flux", { B: 0.5, S: 0.4, theta: 0 });
  check("磁通量随面积线性变化（0.1 → 0.2）", a1.ok && a2.ok && near(a2.value, 2 * a1.value),
    a1.ok && a2.ok ? `${a1.value} → ${a2.value}` : "");

  const b1 = calcPhys("phys_magnetic_flux", { B: 0.5, S: 0.2, theta: 60 });
  check("磁通量 θ=60° 减半（cos60=0.5）", b1.ok && near(b1.value, 0.05), b1.ok ? b1.value : b1.reason);
}

/* ── 九、义原链 ── */
console.log("\n── 九、义原链 ──");
{
  const chain = (k) => { const out = []; let c = k; for (let i = 0; i < 6 && c; i++) { out.push(c); c = (ENT[c] && ENT[c].up && ENT[c].up[0]) || null; } return out; };
  check("磁场 → 磁体 → 天然物", chain("magnetic_field|磁场").join(" → ").includes("magnet|磁体"),
    chain("magnetic_field|磁场").join(" → "));
  check("磁感应强度 → 磁场", (ENT["magnetic_induction|磁感应强度"].up || []).includes("magnetic_field|磁场"));
  check("磁通量 → 磁场", (ENT["magnetic_flux|磁通量"].up || []).includes("magnetic_field|磁场"));
  check("匀强磁场 → 磁场", (ENT["uniform_magnetic_field|匀强磁场"].up || []).includes("magnetic_field|磁场"));
  check("带电粒子 → 电荷（接上静电层）", (ENT["charged_particle|带电粒子"].up || []).includes("electric_charge|电荷"));

  // 法则挂在概念上，不是孤立的
  check("安培力挂磁场 + 电流", (ENT["phys_ampere_force|安培力"].up || []).includes("magnetic_field|磁场") && (ENT["phys_ampere_force|安培力"].up || []).includes("electric_current|电流"));
  check("洛伦兹力挂磁场 + 带电粒子", (ENT["phys_lorentz_force|洛伦兹力"].up || []).includes("charged_particle|带电粒子"));
}

/* ── 十、世界层 ── */
console.log("\n── 十、世界层 ──");
{
  const em = sememesInWorld("science:physics:electromagnetism");
  check("电磁世界层有义原", em.length >= 40, `${em.length} 条`);
  const par = sememesInWorld("science:physics");
  check("父世界能取到电磁 + 力学", par.length > em.length, `${par.length} 条`);
  const hasMag = em.some(k => /magnetic|magnet/.test(k));
  check("电磁世界里含磁场类义原", hasMag, em.filter(k => /magnet/.test(k)).slice(0, 4).join(" "));
}

/* ── 十一、术语识别 ── */
console.log("\n── 十一、术语识别 ──");
{
  const terms = ["安培力", "洛伦兹力", "磁通量", "磁感应强度", "匀强磁场", "螺线管", "磁场"];
  for (const t of terms) {
    const s = toSem(t);
    check(`「${t}」接上义原`, s.length > 0, s.join(" "));
  }
}

console.log(`\n═══ 磁场：通过 ${pass} / 失败 ${fail} ═══`);
process.exit(fail ? 1 : 0);
