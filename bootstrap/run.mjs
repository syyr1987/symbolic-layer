/* run.mjs —— P5 闭环编排
 *
 *   node bootstrap/run.mjs <名字> [--spec=xxx] [--write]
 *
 * 四步：发现缺口 → 生成候选 → 验证 → 查重 → 落库。
 * 默认只出 diff 不写库 —— 落库是最后一个动作，得人看过才做。
 *
 * 这份编排的价值不在「能跑」，在「每一步都留下判据」：
 *   为什么判定有缺口、套的是哪个范式、和谁对撞了几组、为什么判定不重复。
 *   少任何一条，产物就没法被人审 —— 而「人只审 diff」是这条线的全部意义。
 */

import fs from 'node:fs';
import path from 'node:path';
import { scanOne } from './gap.mjs';
import { checkCandidate, checkComplexity, TEMPLATES } from './templates.mjs';
import { verifyBySibling, checkGrowth, norm } from './verify.mjs';
import { checkDup, similarity } from './dedupe.mjs';
import { loadLib, commit, renderDiff } from './commit.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const AUDIT = path.join(import.meta.dirname, 'audit');

const args = process.argv.slice(2);
const name = args.find(a => !a.startsWith('--'));
const specArg = (args.find(a => a.startsWith('--spec=')) || '').split('=')[1];
const write = args.includes('--write');

if (!name) {
  console.error('用法：node bootstrap/run.mjs <概念名> [--spec=specs/xxx.mjs] [--write]');
  process.exit(2);
}

const lib = loadLib();
const E = lib.entries;

const line = (s = '') => console.log(s);
const H = (s) => { line(); line('═'.repeat(64)); line(s); line('═'.repeat(64)); };

/* ── 第一步：发现缺口 ───────────────────────────────────────── */
H('① 发现缺口');
const gap = scanOne(E, name);
line(`查「${name}」：${gap.gap}`);
if (gap.conceptKey) line(`  承载它的义原：${gap.conceptKey}`);
if (gap.need) line(`  该不该有法则：${gap.need.need ? '该' : '不该'}（${gap.need.why}）`);
line(`  现有法则：${gap.laws.length ? gap.laws.join(', ') : '无'}`);

if (gap.gap === 'ok') {
  line('\n这条概念已经有法则，不需要自举。');
  process.exit(0);
}
if (gap.gap === 'not_applicable') {
  line('\n这条概念不需要法则（up 链上没挂到需要法则的根），不该补 —— 补了就是给名词硬塞行为。');
  process.exit(0);
}

/* ── 载入 spec ─────────────────────────────────────────────── */
/* spec 的定位：--spec 给了就按它找（允许只给短名 merge_sort），
 *   没给就按中文名找 specs/<中文名>.mjs。两种都没命中就报「没有候选」——
 *   这一步是「我做辅助」的位置，不能自己编一个 spec 出来假装自举成功。 */
let specPath;
if (specArg) {
  const s = specArg.endsWith('.mjs') ? specArg : `${specArg}.mjs`;
  specPath = s.includes('/') ? (s.startsWith('/') ? s : path.resolve(ROOT, s)) : path.join(import.meta.dirname, 'specs', s);
} else {
  specPath = path.join(import.meta.dirname, 'specs', `${name}.mjs`);
}
if (!fs.existsSync(specPath)) {
  line(`\n缺口确认了，但没有候选 spec（找的是 ${specPath}）。`);
  line('这一步就是「我做辅助」的位置：语义内容要有人给，符号系统只做收口。');
  process.exit(1);
}
const spec = (await import(specPath)).default;
line(`\n载入候选 spec：${path.relative(ROOT, specPath)}`);

/* ── 第二步：生成候选 ─────────────────────────────────────── */
H('② 生成候选 + 结构校验');

let stepNo = 0;
const audit = { gates: [], spec: path.relative(ROOT, specPath), at: new Date().toISOString() };

/** 概念候选：不需要 def，但要字段齐。 */
function checkConcept(c) {
  const errs = [];
  for (const f of ['zh', 'en', 'up', 'world', 'text']) if (!c[f]) errs.push(`缺字段 ${f}`);
  if (!Array.isArray(c.up) || !c.up.length) errs.push('up 要是非空数组');
  else for (const u of c.up) if (!E[u]) errs.push(`up 指向的「${u}」库里没有 —— 上位的路不能断`);
  return errs;
}

const results = [];

// 概念候选（如果缺口是 no_concept，或 spec 带了 concept 且库里还没有）
if (spec.concept && !E[spec.conceptKey]) {
  stepNo++;
  line(`\n[${stepNo}] 概念候选 ${spec.conceptKey}`);
  const errs = checkConcept(spec.concept);
  const dup = checkDup(E, { key: spec.conceptKey, zh: spec.concept.zh, en: spec.concept.en });
  line(`  字段校验：${errs.length ? '✗ ' + errs.join('；') : '✓ 通过'}`);
  line(`  查重：${dup.dup ? '✗ ' + dup.hits.map(h => `${h.kind}(${h.key})`).join('；') : '✓ 无冲突'}`);
  audit.gates.push({ step: 'concept', key: spec.conceptKey, fieldErrors: errs, dup: dup.hits });
  if (errs.length || dup.dup) { line('  拒绝落库 —— 候选不合格'); process.exit(1); }
  results.push({ key: spec.conceptKey, entry: spec.concept, kind: '概念' });
}

// 法则候选
if (spec.def) {
  stepNo++;
  line(`\n[${stepNo}] 法则候选 ${spec.lawKey}`);
  const knownProcs = new Set(Object.keys(E).filter(k => E[k] && E[k].def && E[k].def.kind === 'procedure'));
  knownProcs.add(spec.lawKey);   // 递归要 call 到自己

  const chk = checkCandidate(spec.def, { key: spec.lawKey, knownProcs });
  line(`  结构校验：${chk.ok ? '✓ 通过' : '✗ 未通过'}`);
  if (!chk.ok) for (const e of chk.errors) line(`    · ${e}`);
  line(`  范式：${chk.template ? `${chk.template}（${TEMPLATES[chk.template].zh}）` : '未匹配'}`);
  if (chk.template) {
    const cxErr = checkComplexity(chk.template, spec.def.complexity);
    line(`  复杂度声明：${cxErr ? '✗ ' + cxErr : `✓ ${spec.def.complexity}`}`);
    if (cxErr) chk.errors.push(cxErr);
  }
  audit.gates.push({ step: 'law-structure', key: spec.lawKey, template: chk.template, errors: chk.errors });

  if (chk.errors.length) { line('  拒绝落库 —— 结构不合格'); process.exit(1); }

  /* ── 第三步：验证 ───────────────────────────────────────── */
  H('③ 验证（与兄弟算法对撞）');
  const cand = { ...spec.def, zh: spec.concept ? spec.concept.zh : spec.lawKey.split('|')[1], en: spec.concept ? spec.concept.en : '' };
  const candEntry = {
    zh: cand.zh, en: cand.en, kind: '法则', symbols: spec.symbols || {},
    world: 'science:math', up: ['algorithm|算法'], def: spec.def,
    text: spec.text || '', scope: spec.scope || '', note: spec.note || '',
    src: 'bootstrap', verified: new Date().toISOString().slice(0, 10),
  };

  const v = verifyBySibling({
    E, candidate: candEntry, candidateKey: spec.lawKey,
    siblingKey: spec.verify.sibling, cases: spec.verify.cases,
  });
  line(`  对撞对象：${spec.verify.sibling}`);
  for (const r of v.results) {
    line(`    ${r.ok ? '✓' : '✗'} ${r.input}`);
    if (!r.ok) line(`       候选 ${JSON.stringify(r.got)} vs 兄弟 ${JSON.stringify(r.want)}${r.err ? ' — ' + r.err : ''}`);
  }
  line(`  结果：${v.pass}/${v.total} 组一致`);
  audit.verify = { sibling: spec.verify.sibling, pass: v.pass, total: v.total, results: v.results.map(r => ({ input: r.input, ok: r.ok })) };
  if (!v.ok) { line('  拒绝落库 —— 和兄弟对不上'); process.exit(1); }

  // 复杂度实测
  if (spec.verify.growth) {
    const g = spec.verify.growth;
    let seed = 12345;
    const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed; };
    const gen = (n) => ({ A: Array.from({ length: n }, () => (rnd() % 200) - 100) });
    const gr = checkGrowth({ E, candidate: candEntry, candidateKey: spec.lawKey, gen, n1: g.n1, n2: g.n2, expect: g.expect });
    line(`  复杂度实测：${gr.ok ? '✓' : '✗'} ${gr.why}`);
    audit.growth = gr;
    if (!gr.ok) { line('  拒绝落库 —— 实测复杂度和声明对不上'); process.exit(1); }
  }

  /* ── 第四步：查重 ───────────────────────────────────────── */
  H('④ 查重');
  const dup = checkDup(E, { key: spec.lawKey, zh: cand.zh, en: cand.en, def: spec.def });
  line(`  重键 / 重名 / 重结构：${dup.dup ? '✗ ' + dup.hits.map(h => `${h.kind}(${h.key})`).join('；') : '✓ 都没撞'}`);
  const sim = similarity(E, { def: spec.def }, spec.verify.sibling);
  if (sim) line(`  和 ${spec.verify.sibling} 的结构相似度：${sim.note}`);
  audit.dedupe = { hits: dup.hits, similarity: sim };
  if (dup.dup) { line('  拒绝落库 —— 判定为重复'); process.exit(1); }

  results.push({ key: spec.lawKey, entry: candEntry, kind: '法则' });
}

/* ── 出 diff ───────────────────────────────────────────────── */
H('⑤ 待落库的 diff（人审）');
for (const r of results) {
  line();
  line(`【${r.kind}】`);
  line(renderDiff(r.key, r.entry));
}

/* ── 落库 ─────────────────────────────────────────────────── */
H(write ? '⑥ 落库' : '⑥ 落库（未执行）');
if (!write) {
  line('这次只出 diff，没写库。审完加 --write 再跑一次。');
  line(`\n审计摘要：`);
  line(JSON.stringify({ gates: audit.gates.map(g => ({ step: g.step, ok: !(g.errors || g.fieldErrors || []).length })), verify: audit.verify && { pass: audit.verify.pass, total: audit.verify.total }, dedupe: audit.dedupe && { dup: audit.dedupe.hits.length } }, null, 1));
  process.exit(0);
}

for (const r of results) {
  const res = commit({ lib, key: r.key, entry: r.entry, audit: { ...audit, kind: r.kind }, auditDir: AUDIT });
  line(`✓ ${r.key} 已落库（${res.before.size} → ${res.after.size} 条）`);
  if (audit.__file) line(`  审计：${path.relative(ROOT, audit.__file)}`);
}
line(`\n库现在 ${Object.keys(lib.entries).length} 条，count 字段 ${lib.count}`);
