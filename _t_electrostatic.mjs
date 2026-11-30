/**
 * 静电学：义原 + 法则 + 与力学的同构
 *
 * 这一轮不是「加几条公式」，是检验一件事：
 *   电磁学能不能沿用力学那套结构 —— 概念义原 + 法则义原 + for_calc + calc。
 *   判据不是「公式算得对」（那是计算器的事），是「换一道同类题命中的是同一批义原」。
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
const near = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));

console.log("════ 静电学 ════\n");

/* ── ① 法则都在库里，能查到 ── */
const LAWS = [
  ["phys_coulomb_law", "库仑定律"],
  ["phys_electric_field_strength", "电场强度"],
  ["phys_electric_field_point_charge", "点电荷的场强"],
  ["phys_electric_potential_energy", "电势能"],
  ["phys_potential_difference_def", "电势差定义"],
  ["phys_potential_difference_field", "匀强电场的电势差"],
  ["phys_electric_work", "电场力做功"],
  ["phys_capacitance", "电容"],
];
const missing = LAWS.filter(([fc]) => !physLaw(fc));
check("8 条静电法则全部可查", missing.length === 0,
  missing.length ? missing.map(m => m[0]).join(",") : LAWS.map(l => l[1]).join(" "));

/* ── ② 每条法则的 calc 真能算 ── */
const CASES = [
  ["phys_coulomb_law", { k: 9e9, q1: 1e-6, q2: 2e-6, r: 0.1 }, "F", 9e9 * 1e-6 * 2e-6 / 0.01],
  ["phys_electric_field_strength", { F: 1.8, q: 2e-6 }, "E", 9e5],
  ["phys_electric_field_point_charge", { k: 9e9, Q: 4e-6, r: 0.2 }, "E", 9e5],
  ["phys_electric_potential_energy", { q: 2e-6, phi: 300 }, "Ep", 6e-4],
  ["phys_potential_difference_def", { phi1: 500, phi2: 200 }, "U", 300],
  ["phys_potential_difference_field", { E: 1e4, d: 0.02 }, "U", 200],
  ["phys_electric_work", { q: 2e-6, U: 300 }, "W", 6e-4],
  ["phys_capacitance", { Q: 4e-6, U: 200 }, "C", 2e-8],
];
for (const [fc, bind, out, want] of CASES) {
  const r = calcPhys(fc, bind);
  const ok = r.ok && r.out === out && near(r.value, want);
  check(`${fc} → ${out}`, ok, r.ok ? `${r.out} = ${r.value}` : (r.reason || "失败"));
}

/* ── ③ 逆解也能走：同一个 calc 反着算 ── */
const inv = calcPhys("phys_coulomb_law", { F: 1.8, k: 9e9, q1: 1e-6, q2: 2e-6 });
check("库仑定律反解 r", inv.ok && inv.out === "r" && near(inv.value, 0.1),
  inv.ok ? `r = ${inv.value}` : (inv.reason || "失败"));

const inv2 = calcPhys("phys_capacitance", { C: 2e-8, U: 200 });
check("电容反解 Q", inv2.ok && inv2.out === "Q" && near(inv2.value, 4e-6),
  inv2.ok ? `Q = ${inv2.value}` : (inv2.reason || "失败"));

/* ── ④ 义原链：电荷 → 电 ── */
const upOf = (k) => (ENT[k] && ENT[k].up) || [];
check("电荷挂在「电」下面", upOf("electric_charge|电荷").includes("electricity|电"),
  upOf("electric_charge|电荷").join(","));
check("点电荷挂在电荷下面", upOf("point_charge|点电荷").includes("electric_charge|电荷"),
  upOf("point_charge|点电荷").join(","));
check("匀强电场挂在电场下面", upOf("uniform_electric_field|匀强电场").includes("electric_field|电场"),
  upOf("uniform_electric_field|匀强电场").join(","));

/* ── ⑤ 世界层能按前缀把电磁学整块取出来 ── */
const em = sememesInWorld("science:physics:electromagnetism");
check("电磁世界层能整块取出", em.length >= 14, `${em.length} 条`);
const physAll = sememesInWorld("science:physics");
check("父世界 science:physics 前缀能同时含力学与电磁",
  physAll.length > em.length, `${physAll.length} 条（含电磁 ${em.length}）`);

/* ── ⑥ 术语 cue 接得上义原（换一道题也命中同一批） ── */
const TERMS = ["库仑定律", "电场强度", "场强", "板间电压", "电场力做功", "电容", "匀强电场", "点电荷"];
const bad = TERMS.filter(w => toSem(w).length === 0);
check("8 个电磁术语全部接上义原", bad.length === 0,
  bad.length ? "接不上：" + bad.join(",") : TERMS.join(" "));

/* ── ⑦ 同构检验：库仑力直接接牛顿第二定律 ── */
// 两个点电荷 q1=1e-6 q2=2e-6 r=0.1，求 q2 的加速度（m=0.01kg）
const f = calcPhys("phys_coulomb_law", { k: 9e9, q1: 1e-6, q2: 2e-6, r: 0.1 });
const a = f.ok ? calcPhys("phys_newton2", { F: f.value, m: 0.01 }) : { ok: false };
check("库仑力 → 牛顿第二定律（同构，不是新链）",
  a.ok && near(a.value, 1.8 / 0.01),
  a.ok ? `F=${f.value} → a=${a.value}` : "断链");

/* ── ⑧ 同构检验：匀强电场中偏转 = 平抛 ── */
// 带电粒子 q=1e-6 m=1e-8 以 v0=1000 水平进入 E=1e4 的匀强电场，板长 L=0.1，求偏转位移
const F2 = calcPhys("phys_electric_field_strength", { E: 1e4, q: 1e-6 });
const a2 = F2.ok ? calcPhys("phys_newton2", { F: F2.value, m: 1e-8 }) : { ok: false };
const t2 = a2.ok ? calcPhys("phys_kin_x_t", { v0: 1000, a: 0, t: 0.1 / 1000 }) : { ok: false };
const y2 = a2.ok ? calcPhys("phys_kin_x_t", { v0: 0, a: a2.value, t: 0.1 / 1000 }) : { ok: false };
check("匀强电场偏转 = 水平匀速 + 竖直匀加速（复用运动学）",
  y2.ok && near(y2.value, 0.5 * a2.value * (0.1 / 1000) ** 2),
  y2.ok ? `a=${a2.value} y=${y2.value}` : "断链");

console.log("\n════ 汇总 ════");
console.log(`  ${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
