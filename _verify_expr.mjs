/**
 * 合规验证 —— 表达式引擎加 `+` `-` 和括号分组（2026-11-15）。
 *
 * 为什么加：共线（三点面积为零）要 Heron 公式
 *   16S² = 2(v1v2 + v2v3 + v3v1) − (v1² + v2² + v3²)
 * 没有加减就只能把「共线 = 面积为零」当定理写进代码，知识又漏回代码里。
 *
 * 这次动的是 calc_eval.js —— 所有义原的 def.calc 都走它，所以验证分两半：
 *   一、既有语法一个字节都不许变（拿改之前的模块逐条对比）
 *   二、新语法按数学本身算（加减、优先级、括号、前导负号、未知量）
 */
import fs from 'fs';
import { evalCalc } from './calc_eval.js';
import { createSemanticLayer } from './loader.js';

// 改之前的模块拿来逐条对比。备份文件在就用备份，临时模块不在就从备份现生成 ——
//   不把 _calc_eval_old.mjs 留在目录里（那又是一份代码副本，早晚跟真的不一致）。
const BAK = './calc_eval.js.bak.1115_preadd';
const OLD = './_calc_eval_old.mjs';
let evalCalcOld = null;
try {
  if (!fs.existsSync(OLD) && fs.existsSync(BAK)) fs.copyFileSync(BAK, OLD);
  if (fs.existsSync(OLD)) evalCalcOld = (await import(OLD)).evalCalc;
} catch (e) {
  console.log(`· 旧模块拿不到（${e.message}），跳过「既有语法不变」那一节`);
}

let allOk = true;
const chk = (tag, got, want) => {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  console.log(`${ok ? '✓' : '✗'} ${tag}  → ${JSON.stringify(got)}（期望 ${JSON.stringify(want)}）`);
  allOk &= ok;
};
// 2026-11-16：cos_sq 的公式搬进了义原（cos_sq_def），求值器要拿到义原库才认它。
const run = (calc, binds) => evalCalc(calc, binds || {}, {}, new Map(), S);

/* ══ 一、既有语法不许变 ══
 * 直接拿 sememes.json 里那 9 条真 calc，喂几组绑定，新旧两个模块逐个比。
 * 这是这次改动唯一的风险点：改的是所有义原共用的求值器。
 */
console.log('── 既有语法：新旧逐条对比 ──');
if (!evalCalcOld) {
  console.log('  · 跳过（没有 ' + BAK + '）');
}
const S = createSemanticLayer().sememes;
// 只比「加加减之前就存在」的那些 calc。含 +/- 的是这次新写的（共线），
//   旧模块本来就解析不了，拿它比毫无意义。
const allCalcs = Object.entries(S)
  .filter(([, v]) => v && v.def && v.def.calc)
  .map(([k, v]) => [k, v.def.calc]);
const calcs = allCalcs.filter(([, c]) => !/[+-]/.test(c));
const skipped = allCalcs.filter(([, c]) => /[+-]/.test(c)).map(([k]) => k);
if (skipped.length) console.log(`  · 跳过新写的那几条（含加减，旧模块解析不了）：${skipped.join('、')}`);

// 几组绑定：全未知、部分已知、直角、等腰、等边、相似
const CASES = [
  {},
  { '?v1': '25', '?v2': '16', '?v3': '9' },
  { '?v1': '25', '?v2': '25', '?v3': '16' },
  { '?v1': '16', '?v2': '16', '?v3': '16' },
  { '?ab': '25', '?bc': '16', '?ac': '9', '?de': '25', '?ef': '16', '?df': '9' },
  { '?ab': '25', '?bc': '16', '?ac': '9', '?de': '50', '?ef': '32', '?df': '18' },
  { '?ab': '25', '?bc': '16', '?ac': '9', '?de': '25', '?ef': '16', '?df': '8' },
  { '?v1': '25', '?v2': '16', '?v3': '9', '?v4': '25', '?v5': '16', '?v6': '9' },
];
if (evalCalcOld) {
  let n = 0, diff = 0;
  for (const [k, calc] of calcs) {
    for (const binds of CASES) {
      n++;
      const a = evalCalcOld(calc, binds, {}, new Map());
      const b = evalCalc(calc, binds, {}, new Map(), S);
      if (JSON.stringify(a) !== JSON.stringify(b)) {
        diff++;
        console.log(`  ✗ ${k} | ${JSON.stringify(binds)} → 旧 ${JSON.stringify(a)} / 新 ${JSON.stringify(b)}`);
      }
    }
  }
  console.log(diff === 0
    ? `  ✓ ${calcs.length} 条 calc × ${CASES.length} 组绑定 = ${n} 次求值，新旧完全一致`
    : `  ✗ ${diff}/${n} 处不一致`);
  allOk &= diff === 0;
}

/* ══ 二、新语法 ══ */
console.log('\n── 加法 / 减法 ──');
chk('25 + 16 == 41', run('?v1 + ?v2 == ?v3', { '?v1': '25', '?v2': '16', '?v3': '41' }), true);
chk('25 + 16 != 40', run('?v1 + ?v2 == ?v3', { '?v1': '25', '?v2': '16', '?v3': '40' }), false);
chk('25 - 16 == 9', run('?v1 - ?v2 == ?v3', { '?v1': '25', '?v2': '16', '?v3': '9' }), true);
chk('25 - 16 != 8', run('?v1 - ?v2 == ?v3', { '?v1': '25', '?v2': '16', '?v3': '8' }), false);
chk('三项连加 25+16+9=50', run('?v1 + ?v2 + ?v3 == ?v4', { '?v1': '25', '?v2': '16', '?v3': '9', '?v4': '50' }), true);
chk('加减混合 25+16-9=32', run('?v1 + ?v2 - ?v3 == ?v4', { '?v1': '25', '?v2': '16', '?v3': '9', '?v4': '32' }), true);

console.log('\n── 优先级：* 比 + - 紧 ──');
chk('2 + 3 * 4 == 14（不是 20）', run('2 + 3 * 4 == ?x', { '?x': '14' }), true);
chk('2 + 3 * 4 != 20', run('2 + 3 * 4 == ?x', { '?x': '20' }), false);
chk('2 * ?v1 + 2 * ?v2 == 82', run('2 * ?v1 + 2 * ?v2 == ?v3', { '?v1': '25', '?v2': '16', '?v3': '82' }), true);

console.log('\n── 括号分组 ──');
chk('(?v1 + ?v2) * 2 == 82', run('(?v1 + ?v2) * 2 == ?v3', { '?v1': '25', '?v2': '16', '?v3': '82' }), true);
chk('2 * (?v1 + ?v2) == 82', run('2 * (?v1 + ?v2) == ?v3', { '?v1': '25', '?v2': '16', '?v3': '82' }), true);
chk('(?v1 + ?v2) * 2 != 66（括号真起作用）', run('(?v1 + ?v2) * 2 == ?v3', { '?v1': '25', '?v2': '16', '?v3': '66' }), false);

console.log('\n── 前导负号 ──');
chk('-?v1 + ?v2 == 0（25,25）', run('-?v1 + ?v2 == ?v3', { '?v1': '25', '?v2': '25', '?v3': '0' }), true);
chk('-?v1 + ?v2 != 0（25,16）', run('-?v1 + ?v2 == ?v3', { '?v1': '25', '?v2': '16', '?v3': '0' }), false);

console.log('\n── 符号恒等（不是数值碰巧相等）──');
chk('v1v2 + v2v3 == v2v3 + v1v2 恒成立', run('?v1 * ?v2 + ?v2 * ?v3 == ?v2 * ?v3 + ?v1 * ?v2', { '?v1': '7', '?v2': '11', '?v3': '13' }), true);
chk('v1v2 + v2v3 == v2v3 + v1v4 不恒成立（v4=17）', run('?v1 * ?v2 + ?v2 * ?v3 == ?v2 * ?v3 + ?v1 * ?v4', { '?v1': '7', '?v2': '11', '?v3': '13', '?v4': '17' }), false);

console.log('\n── 未知量：算不了要返回 null，不能糊成 false ──');
chk('v3 未知 → null', run('?v1 + ?v2 == ?v3', { '?v1': '25', '?v2': '16' }), null);
chk('v2 未知 → null', run('?v1 - ?v2 == ?v3', { '?v1': '25', '?v3': '9' }), null);

console.log('\n── 和 cos_sq 混用 ──');
// cos_sq(x,y,z) 的第三个参数是对边：cos²∠PQR = (z − x − y)² / (4xy)。
//   3-4-5 里 C 是直角：邻边 AC=9、BC=16，对边 AB=25 → raw = 25−9−16 = 0。
chk('cos_sq(9,16,25) == 0（3-4-5 里 ∠C 直角）', run('cos_sq(?v3,?v2,?v1) == 0', { '?v1': '25', '?v2': '16', '?v3': '9' }), true);
chk('cos_sq(25,16,9) != 0（∠B 不是直角）', run('cos_sq(?v1,?v2,?v3) == 0', { '?v1': '25', '?v2': '16', '?v3': '9' }), false);
console.log('  · 注：2026-11-16 起 polyEq 只比「值」，「平方前符号」那条判据搬进了义原');
console.log('    （ang_eq / ang_supp2 的 calc 显式写 cos_sign）。上面这组新旧对比，');
console.log('    跑的就是「判据搬家前后结果一致」。');

console.log('\n── 目标：Heron 共线判据 ──');
const HERON = '2 * ?v1 * ?v2 + 2 * ?v2 * ?v3 + 2 * ?v3 * ?v1 - ?v1 * ?v1 - ?v2 * ?v2 - ?v3 * ?v3 == 0';
chk('共线 0-1-3（v=1,4,9）→ 16S²=0', run(HERON, { '?v1': '1', '?v2': '4', '?v3': '9' }), true);
chk('共线 0-1-3 换顺序（v=9,4,1）→ 仍 0', run(HERON, { '?v1': '9', '?v2': '4', '?v3': '1' }), true);
chk('3-4-5 直角（v=25,16,9）→ 16S²=576 ≠ 0', run(HERON, { '?v1': '25', '?v2': '16', '?v3': '9' }), false);
chk('等边（v=16,16,16）→ 16S²=768 ≠ 0', run(HERON, { '?v1': '16', '?v2': '16', '?v3': '16' }), false);
chk('退化：v=4,4,16（A-C 被 B 撑满）→ 0', run(HERON, { '?v1': '4', '?v2': '4', '?v3': '16' }), true);
chk('未知 v3 → null（不能判共线也不能判不共线）', run(HERON, { '?v1': '4', '?v2': '4' }), null);

console.log(`\n${allOk ? '全部通过' : '有失败'}`);
process.exit(allOk ? 0 : 1);
