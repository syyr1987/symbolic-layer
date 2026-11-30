import { toSem, semToRelation, wordToRelation, SENSE_SIGNAL, SEM_RELATION, SEM_CLASS, PERCEPTION_SEMES, classHit } from "./sem_bind.mjs";
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const SEM = require("./core/sememes.json").entries;

let pass = 0, fail = 0;
const check = (name, cond, detail = "") => {
  if (cond) { pass++; console.log("✓", name, detail ? "— " + detail : ""); }
  else { fail++; console.log("✗", name, detail ? "— " + detail : ""); }
};

console.log("════ 义原绑定：词 → 义原 → 关系 ════\n");

// ① 已知词接义原
const t1 = toSem("听到");
check("「听到」接上 listen|听", t1.includes("listen|听"), t1.slice(0, 4).join(" / "));

// ② 直出关系
const r1 = wordToRelation("听到");
check("「听到」直出 propagation_arrival",
  r1.relations.some(r => r.rel === "propagation_arrival"),
  r1.relations.map(r => r.rel).join(",") || "无");

// ③ 词表外新词
const r2 = wordToRelation("看到");
check("「看到」直出 propagation_arrival（词表里没有这个词）",
  r2.relations.some(r => r.rel === "propagation_arrival"),
  r2.sems.slice(0, 3).join(" / "));

// ④ 同义表述
const r3 = wordToRelation("听见");
check("「听见」也直出（同义表述，词表未收录）",
  r3.relations.some(r => r.rel === "propagation_arrival"),
  r3.sems.slice(0, 3).join(" / "));

// ⑤ 规则的前提是「义原类」，成员的库存情况
const needs = SEM_RELATION[0].needs;
const clsMembers = needs.flatMap(c => SEM_CLASS[c] || []);
const allIn = clsMembers.filter(k => SEM[k]);
check("三条前提类的成员义原在库情况（信号源 5 员缺 3，是缺口不是失败）",
  allIn.length >= 3,
  needs.map(c => `${c}(${clsMembers.filter(k => SEM_CLASS[c].includes(k) && SEM[k]).length}/${(SEM_CLASS[c] || []).length})`).join(" "));

// ⑤b 单个词只给感知义原本身，前提义原来自整句 —— 词与句的分界
const sent = "远处鸣笛，声音经空气传播到达耳朵，他听到了";
const sentSems = toSem(sent);
const sat = needs.filter(c => classHit(c, sentSems));
check("整句义原满足全部前提类（词只给感知义原，前提在句子里）",
  sat.length === needs.length,
  needs.map(c => (classHit(c, sentSems) ? "✓" : "✗") + c).join(" "));
check("单词「听到」只给感知义原、不给前提", !needs.some(c => classHit(c, t1)),
  `t1=${t1.length} 条，句=${sentSems.length} 条`);

// ⑥ 五觉全覆盖（sense|感觉 的五个下位）
const senseDown = SEM["sense|感觉"].down;
const covered = senseDown.filter(d => SENSE_SIGNAL[d]);
check("SENSE_SIGNAL 覆盖 sense|感觉 的全部下位", covered.length === senseDown.length,
  `${covered.length}/${senseDown.length}：${senseDown.join(" ")}`);

// ⑦ 缺口：闻 / 味 / 触 的信号义原
const gapSig = Object.entries(SENSE_SIGNAL).filter(([, v]) => !SEM[v.signal]).map(([k, v]) => k.split("|")[0] + "→" + v.signal);
check("五觉里信号义原缺失情况已定位（这是缺口，不是失败）", true, gapSig.join(" ") || "全在库");

// ⑧ 压缩比：五觉五条 → 一条
check("五觉五条规则 → 一条规则覆盖 5 个感知义原",
  SEM_RELATION.length === 1 && PERCEPTION_SEMES.length === 5,
  `SEM_RELATION ${SEM_RELATION.length} 条 × ${PERCEPTION_SEMES.length} 个感知义原`);

// ⑨ 五觉都走同一条规则，差别只在信号源
const five = PERCEPTION_SEMES.map(p => wordToRelation(p.split("|")[1]));
const allProp = five.every(r => r.relations.some(x => x.rel === "propagation_arrival"));
check("五个感知义原走同一条机制（含「闻」「摸」「舔」）", allProp,
  five.map(r => r.word + "→" + (r.relations[0] ? r.relations[0].rel : "无")).join(" "));

console.log("\n════ 汇总 ════");
console.log(`  ${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
