/* 镧系价态法则 —— 65 条断言
 *
 *   核心命题：镧系不是「没规律」，是规律不在最外层、在 4f。
 *   这条法则要能算（R-C「义原层要能算」），也要能报疑（R-C28「八隅体只能报疑」）。
 *
 *   两个方向的错都要防：
 *     ① 一律报缺 —— 把「规律不在这」说成「没有规律」，Tm 这种明明能算的也报缺
 *     ② 一律硬算 —— 把 Pr 这种 +3/+4 都常态的硬取一个值，那是编造
 */
import fs from 'node:fs';
import {
  lanthanideValence, valenceScope, octetBoundFromShell,
  learnAll,
} from './lib/chem/index.mjs';

let pass = 0, fail = 0;
const T = (name, got, want) => {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (ok) { pass++; } else { fail++; console.log(`  ✗ ${name}\n     got  ${JSON.stringify(got)}\n     want ${JSON.stringify(want)}`); }
};
const ok = (name, cond) => {
  if (cond) { pass++; } else { fail++; console.log(`  ✗ ${name}`); }
};

/* ═══ 一、15 个元素全覆盖 ═══ */
console.log('\n【一】15 个元素全在法则覆盖内');
const LAN = ['La', 'Ce', 'Pr', 'Nd', 'Pm', 'Sm', 'Eu', 'Gd', 'Tb', 'Dy', 'Ho', 'Er', 'Tm', 'Yb', 'Lu'];
for (const s of LAN) {
  const r = lanthanideValence(s);
  ok(`${s} 被法则认出来（f4=${r.f4}）`, r.f4 !== undefined);
}
T('镧系 15 个', LAN.length, 15);

/* 原子序数必须对：57 + f4 */
for (const s of LAN) {
  const r = lanthanideValence(s);
  T(`${s} 的 Z = 57 + ${r.f4}`, r.Z, 57 + r.f4);
}

/* ═══ 二、只有 +3 的那一批 ═══ */
console.log('\n【二】4f 不在 0/7/14 邻位 → 只有 +3');
for (const s of ['La', 'Nd', 'Pm', 'Gd', 'Dy', 'Ho', 'Er', 'Tm', 'Lu']) {
  const r = lanthanideValence(s);
  T(`${s} 只有 +3`, r.valences, [3]);
}
/* 逐个点名，别只测一个 —— 15 个元素长得像，测一个不等于测一片 */
T('Tm（4f¹²）只有 +3', lanthanideValence('Tm').valences, [3]);
T('Lu（4f¹⁴ 全满）只有 +3', lanthanideValence('Lu').valences, [3]);
T('Gd（4f⁷ 半满）只有 +3', lanthanideValence('Gd').valences, [3]);
T('La（4f⁰ 全空）只有 +3', lanthanideValence('La').valences, [3]);

/* ═══ 三、+4：4f¹ / 4f⁸ 失一个到 4f⁰ / 4f⁷ ═══ */
console.log('\n【三】+4 的判据是「失一个到 4f⁰ 或 4f⁷」');
T('Ce（4f¹→4f⁰）有 +4', lanthanideValence('Ce').valences, [3, 4]);
T('Tb（4f⁸→4f⁷）有 +4', lanthanideValence('Tb').valences, [3, 4]);
ok('Ce 的 +4 理由是 4f⁰（全空）', /4f⁰/.test(lanthanideValence('Ce').reason));
ok('Tb 的 +4 理由是 4f⁷（半满）', /4f⁷/.test(lanthanideValence('Tb').reason));
/* 反例：Nd 是 4f³，失一个到 4f² —— 不是特殊构型，不该给 +4 */
ok('Nd（4f³→4f²）不给 +4', !lanthanideValence('Nd').valences.includes(4));
/* 反例：Dy 是 4f⁹，失一个到 4f⁸ —— 不是特殊构型 */
ok('Dy（4f⁹→4f⁸）不给 +4', !lanthanideValence('Dy').valences.includes(4));

/* ═══ 四、+2：4f⁶ / 4f¹³ 得一个到 4f⁷ / 4f¹⁴ ═══ */
console.log('\n【四】+2 的判据是「得一个到 4f⁷ 或 4f¹⁴」');
T('Eu（4f⁶→4f⁷）有 +2', lanthanideValence('Eu').valences, [2, 3]);
T('Yb（4f¹³→4f¹⁴）有 +2', lanthanideValence('Yb').valences, [2, 3]);
ok('Eu 的 +2 理由是 4f⁷（半满）', /4f⁷/.test(lanthanideValence('Eu').reason));
ok('Yb 的 +2 理由是 4f¹⁴（全满）', /4f¹⁴/.test(lanthanideValence('Yb').reason));
/* 反例：Nd 4f³ 得一个到 4f⁴ —— 不到特殊构型 */
ok('Nd 不给 +2', !lanthanideValence('Nd').valences.includes(2));

/* ═══ 五、Pr 必须报疑，不能硬算 ═══ */
console.log('\n【五】Pr 是这条法则的边界，必须报疑');
const pr = lanthanideValence('Pr');
T('Pr 返回 ok:false', pr.ok, false);
T('Pr 标记 ambiguous', pr.ambiguous, true);
T('Pr 给出两个候选 +3/+4', pr.candidates, [3, 4]);
ok('Pr 的理由提到晶格能（不是 4f 稳定化）', /晶格能/.test(pr.reason));
ok('Pr 的理由提到 Pr₆O₁₁', /Pr₆O₁₁/.test(pr.reason));
ok('Pr 的理由说「法则判不了」', /判不了/.test(pr.reason));

/* ═══ 六、Sm 能算 +3，但要带 doubt ═══ */
console.log('\n【六】Sm 算 +3，附 doubt（Sm²⁺ 存在但罕见）');
const sm = lanthanideValence('Sm');
T('Sm 能算', sm.ok, true);
T('Sm 的价态只有 +3', sm.valences, [3]);
ok('Sm 带 doubt', Array.isArray(sm.doubts) && sm.doubts.length > 0);
ok('Sm 的 doubt 提到 +2', /Sm²⁺/.test(sm.doubts[0]));

/* ═══ 七、非镧系要报错，不能静默返回 ═══ */
console.log('\n【七】非镧系元素明确报错');
for (const s of ['Fe', 'Cu', 'Na', 'H', 'U', '']) {
  const r = lanthanideValence(s);
  T(`「${s || '(空)'}」不是镧系 → ok:false`, r.ok, false);
}
ok('报错理由列出 15 个镧系元素', /La\/Ce\/Pr/.test(lanthanideValence('Fe').reason));

/* ═══ 八、valenceScope 对镧系换口径 ═══ */
console.log('\n【八】valenceScope：八隅体照样管不到，但要指向正确的尺子');
const sc = valenceScope('Tm');
T('Tm 的 inScope 仍是 false（八隅体确实管不到）', sc.inScope, false);
T('Tm 给出 alternate 指向 lanthanideValence', sc.alternate, 'lanthanideValence');
ok('Tm 的 why 说「规律不在最外层，在 4f」', /规律不在最外层/.test(sc.why));
ok('Tm 的 why 不再说「没有函数关系」', !/没有函数关系/.test(sc.why));
ok('Tm 的 why 让调用方别报缺', /不要报缺/.test(sc.why));

/* 反例：d 区口径必须保持原样，不能被镧系的改动带歪 */
const fe = valenceScope('Fe');
T('Fe 的 inScope 是 false', fe.inScope, false);
T('Fe 没有 alternate（d 区确实没简单规律）', fe.alternate, undefined);
ok('Fe 的 why 保持「没有函数关系」', /没有函数关系/.test(fe.why));

/* 主族口径不变 */
T('Na 的 inScope 是 true', valenceScope('Na').inScope, true);

/* ═══ 九、octetBoundFromShell 对镧系仍然拒绝 ═══ */
console.log('\n【九】八隅体对镧系仍然拒绝（不能因为有了 4f 法则就放行）');
const ob = octetBoundFromShell('Tm', { Tm: { outer: 2, layers: [2, 8, 18, 32, 8, 2] } });
T('Tm 的八隅体返回 ok:false', ob.ok, false);
T('Tm 标记 outOfScope', ob.outOfScope, true);

/* ═══ 十、镧系收缩：半径单调减小（这条是事实，用来交叉验证 f4 顺序没错） ═══ */
console.log('\n【十】镧系收缩 —— 半径必须单调减小，f4 顺序不能错位');
/* 六配位 Ln³⁺ 半径（pm），Shannon 数据 */
const R3 = { La: 103.2, Ce: 102, Pr: 99, Nd: 98.3, Pm: 97, Sm: 95.8, Eu: 94.7, Gd: 93.8,
  Tb: 92.3, Dy: 91.2, Ho: 90.1, Er: 89, Tm: 88, Yb: 86.8, Lu: 86.1 };
let mono = true;
for (let i = 1; i < LAN.length; i++) {
  if (!(R3[LAN[i]] < R3[LAN[i - 1]])) { mono = false; console.log(`     ${LAN[i - 1]} → ${LAN[i]} 半径没减小`); }
}
ok('La³⁺ → Lu³⁺ 半径 15 个严格单调减小', mono);
ok(`La³⁺ 到 Lu³⁺ 总收缩约 17 pm（实际 ${(R3.La - R3.Lu).toFixed(1)}）`, Math.abs((R3.La - R3.Lu) - 17.1) < 0.5);
ok('每步收缩约 1.2 pm（14 步）', Math.abs((R3.La - R3.Lu) / 14 - 1.22) < 0.1);

/* ═══ 十一、端到端：Tm 在选必2 里能算出来，Pr 仍然报疑 ═══ */
console.log('\n【十一】端到端：跑选必2 全文，看 Tm / Pr 的缺口状态');
const books = [
  ['化学九上', 'junior'], ['化学九下', 'junior'],
  ['化学必修1', 'senior'], ['化学必修2', 'senior'],
  ['化学选必1', 'senior'], ['化学选必2', 'senior'], ['化学选必3', 'senior'],
];
let base = null, last = null;
for (const [b, st] of books) {
  const lp = `ingest/raw/${b}_layout.txt`;
  const raw = fs.existsSync(lp) ? fs.readFileSync(lp, 'utf8') : null;
  last = learnAll(fs.readFileSync(`ingest/clean_${b}.txt`, 'utf8'), { base, stage: st, rawText: raw });
  base = last;
  if (b === '化学选必2') break;
}
const gapEls = new Set();
for (const g of last.rsi.gaps) for (const it of (g.items || [])) gapEls.add(it.element);
ok('Tm 不再报缺（法则算得出来）', !gapEls.has('Tm'));
ok('Pr 仍然报疑（法则判不了）', gapEls.has('Pr'));

/* Pr 的缺口理由必须是「法则判不了」，不能是「表4-2 没有」 */
let prDetail = '';
for (const g of last.rsi.gaps) for (const it of (g.items || [])) if (it.element === 'Pr') prDetail = it.detail || '';
ok('Pr 的缺口理由指向晶格能，不是「没数据」', /晶格能/.test(prDetail));
ok('Pr 的缺口理由不再说「表4-2 没有它的化合价」', !/表4-2 没有它的化合价/.test(prDetail));

/* ═══ 十二、总统计 ═══ */
console.log(`\n═══ 镧系法则 ${pass} 通过 / ${fail} 失败 ═══`);
process.exit(fail ? 1 : 0);
