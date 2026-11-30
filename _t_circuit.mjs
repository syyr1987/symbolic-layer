/**
 * 电路：纯代数链
 *
 * 和静电不同，电路不接运动学 —— 它是一条独立的代数链。
 * 检验的重点是「串并联的结构性质」能不能被法则表达，而不只是公式算得对。
 *   并联总电阻必须小于任一分支（这条靠公式自动成立，不靠人记得）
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

console.log("════ 电路 ════\n");

const LAWS = [
  ["phys_ohm_law", "欧姆定律"],
  ["phys_resistance_law", "电阻定律"],
  ["phys_series_resistance", "串联电路电阻"],
  ["phys_parallel_resistance", "并联电路电阻"],
  ["phys_electric_power", "电功率"],
  ["phys_joule_law", "焦耳定律"],
  ["phys_electric_energy", "电功"],
  ["phys_closed_circuit_ohm", "闭合电路欧姆定律"],
];
const missing = LAWS.filter(([fc]) => !physLaw(fc));
check("8 条电路法则全部可查", missing.length === 0,
  missing.length ? missing.map(m => m[0]).join(",") : LAWS.map(l => l[1]).join(" "));

/* ── 正算 ── */
const CASES = [
  ["phys_ohm_law", { U: 6, R: 3 }, "I", 2],
  ["phys_resistance_law", { rho: 1.7e-8, L: 100, S: 1e-6 }, "R", 1.7],
  ["phys_series_resistance", { R1: 2, R2: 4 }, "R", 6],
  ["phys_parallel_resistance", { R1: 2, R2: 4 }, "R", 4 / 3],
  ["phys_electric_power", { U: 6, I: 2 }, "P", 12],
  ["phys_joule_law", { I: 2, R: 3, t: 10 }, "Q", 120],
  ["phys_electric_energy", { U: 6, I: 2, t: 10 }, "W", 120],
  ["phys_closed_circuit_ohm", { E: 12, R: 5, r: 1 }, "I", 2],
];
for (const [fc, bind, out, want] of CASES) {
  const r = calcPhys(fc, bind);
  check(`${fc} → ${out}`, r.ok && r.out === out && near(r.value, want),
    r.ok ? `${r.out} = ${r.value}` : (r.reason || "失败"));
}

/* ── 反解 ── */
const inv = calcPhys("phys_parallel_resistance", { R: 4 / 3, R2: 4 });
check("并联反解 R1", inv.ok && inv.out === "R1" && near(inv.value, 2),
  inv.ok ? `R1 = ${inv.value}` : (inv.reason || "失败"));
const inv2 = calcPhys("phys_closed_circuit_ohm", { I: 2, E: 12, R: 5 });
check("闭合电路反解内阻 r", inv2.ok && inv2.out === "r" && near(inv2.value, 1),
  inv2.ok ? `r = ${inv2.value}` : (inv2.reason || "失败"));

/* ── 结构性质：并联总电阻小于任一分支（公式自动成立，不靠人记） ── */
const par = [[2, 4], [3, 3], [10, 0.5], [1, 1]];
const allSmaller = par.every(([a, b]) => {
  const r = calcPhys("phys_parallel_resistance", { R1: a, R2: b });
  return r.ok && r.value < Math.min(a, b) + 1e-12;
});
check("并联总电阻小于任一分支（4 组）", allSmaller, par.map(([a, b]) => `${a}∥${b}`).join(" "));

/* ── 结构性质：串联分压、并联分流 ── */
// 串联 2Ω+4Ω 接 6V：U1 = 2/(2+4)*6 = 2, U2 = 4
const I = calcPhys("phys_ohm_law", { U: 6, R: 6 });
const U1 = I.ok ? calcPhys("phys_ohm_law", { I: I.value, R: 2 }) : { ok: false };
check("串联分压：阻值大的分到电压多", U1.ok && near(U1.value, 2),
  U1.ok ? `U1 = ${U1.value}（2Ω 分 2V，4Ω 分 4V）` : "断链");

// 并联 2Ω∥4Ω 接 6V：I1 = 6/2 = 3, I2 = 6/4 = 1.5
const I1 = calcPhys("phys_ohm_law", { U: 6, R: 2 });
const I2 = calcPhys("phys_ohm_law", { U: 6, R: 4 });
check("并联分流：阻值小的分到电流多", I1.ok && I2.ok && I1.value > I2.value,
  I1.ok && I2.ok ? `I1 = ${I1.value}（2Ω），I2 = ${I2.value}（4Ω）` : "断链");

/* ── 复合链：闭合电路 → 电功率 → 焦耳定律 ── */
// E=12 r=1 R=5 → I=2 → P_R = I²R = 20，P_total = EI = 24，效率 = 20/24
const i0 = calcPhys("phys_closed_circuit_ohm", { E: 12, R: 5, r: 1 });
const pr = i0.ok ? calcPhys("phys_joule_law", { I: i0.value, R: 5, t: 1 }) : { ok: false };
const pt = i0.ok ? calcPhys("phys_electric_power", { U: 12, I: i0.value }) : { ok: false };
check("闭合电路 → 外电阻发热 → 总功率（效率链）",
  pr.ok && pt.ok && near(pr.value, 20) && near(pt.value, 24),
  pr.ok && pt.ok ? `I=${i0.value} Q=${pr.value} P=${pt.value} 效率=${(pr.value / pt.value * 100).toFixed(1)}%` : "断链");

/* ── 义原链 ── */
const upOf = (k) => (ENT[k] && ENT[k].up) || [];
check("电流挂在「电」下面", upOf("electric_current|电流").includes("electricity|电"),
  upOf("electric_current|电流").join(","));
check("串联挂在电路下面", upOf("series_circuit|串联电路").includes("electric_circuit|电路"),
  upOf("series_circuit|串联电路").join(","));
check("内阻挂在电阻下面", upOf("internal_resistance|内阻").includes("Resistance|电阻"),
  upOf("internal_resistance|内阻").join(","));
check("电功率挂在功率和电两个概念下",
  upOf("electric_power|电功率").includes("PhysicsPower|功率") && upOf("electric_power|电功率").includes("electricity|电"),
  upOf("electric_power|电功率").join(","));

/* ── 世界层 ── */
const em = sememesInWorld("science:physics:electromagnetism");
check("电磁世界层已含静电 + 电路", em.length >= 30, `${em.length} 条`);

/* ── 术语 cue ── */
const TERMS = ["欧姆定律", "电阻定律", "串联", "并联", "电功率", "焦耳定律", "电功", "电动势", "内阻", "电阻率", "干路电流", "支路"];
const bad = TERMS.filter(w => toSem(w).length === 0);
check("12 个电路术语全部接上义原", bad.length === 0,
  bad.length ? "接不上：" + bad.join(",") : TERMS.join(" "));

console.log("\n════ 汇总 ════");
console.log(`  ${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
