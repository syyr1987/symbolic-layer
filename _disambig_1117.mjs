/**
 * 一词多义消歧 —— 2026-11-17
 *
 * 背景：库里 64 组同名义原（分子=化学/数学、质量=物理量/性质、面积=谓词/量、
 *   相交=几何/一般、利=锋利/好处…）。11-13 的做法是在 analyze() 里写 mathCue 正则
 *   （分数|分母|约分|通分 或 \d+/\d+），命中就把「分子」从化学义拨到数学义。
 *   问题是判据长在代码里，只覆盖了 1 组，换个说法就漏。
 *
 * 本实验比四种做法，看哪种真能泛化：
 *   V1  world   —— 候选里有 world: science:math 的优先（库里现成的字段，没人读）
 *   V2  cue     —— 给义原加 context.cue 词表，比命中数
 *   V3  cue + 硬约束 —— V2 之上加「句里有数值+单位 ⟹ 必须是量度」的回退
 *   V4  结构约束 —— 不写任何词表，看候选跟句子里其他词在 up 树上的距离
 *
 * V4 是重点：它一个词都不写，全靠库里已有的 up 边。如果它不输给 V2，
 *   说明消歧不需要人写语境词表 —— 需要的只是「别的词已经把语境定下来了」。
 */
import { readFileSync } from 'fs';
import { createSemanticLayer } from './loader.js';

const LIB = JSON.parse(readFileSync(new URL('./core/sememes.json', import.meta.url), 'utf8'));
const E = LIB.entries;
const sl = createSemanticLayer({});

/* ---------- up 树距离 ---------- */
const PARENT = new Map();
for (const [k, v] of Object.entries(E)) {
  if (v && Array.isArray(v.up)) PARENT.set(k, v.up.filter(p => E[p]));
}

function ancestors(k, cap = 14) {
  const seen = new Map([[k, 0]]);
  let frontier = [k], d = 0;
  while (frontier.length && d < cap) {
    d++;
    const next = [];
    for (const x of frontier) for (const p of (PARENT.get(x) || [])) {
      if (!seen.has(p)) { seen.set(p, d); next.push(p); }
    }
    frontier = next;
  }
  return seen;
}
const ANC = new Map();
const anc = k => { if (!ANC.has(k)) ANC.set(k, ancestors(k)); return ANC.get(k); };

function dist(a, b) {
  if (a === b) return 0;
  const A = anc(a), B = anc(b);
  let best = 99;
  for (const [k, da] of A) { const db = B.get(k); if (db != null && da + db < best) best = da + db; }
  return best;
}

/* ---------- 词性过滤：虚词不当锚点 ---------- */
const FUNC = /FuncWord|功能词|DeChinese|构助|cardinal|基数|NounUnit|名量/;

/* ---------- 四种策略 ---------- */
function v1_world(cands) {
  const w = cands.find(c => E[c] && E[c].world);
  return { pick: w || cands[0], why: 'world' };
}

function v2_cue(cands, words) {
  const text = words.map(x => x.w).join('|');
  let best = null, bs = -1;
  for (const c of cands) {
    const ctx = E[c] && E[c].context;
    let s = 0;
    if (ctx && Array.isArray(ctx.cue)) for (const q of ctx.cue) if (text.includes(q)) s += 2;
    if (E[c] && E[c].world) s += 1;
    if (s > bs) { bs = s; best = c; }
  }
  return { pick: best || cands[0], why: `cue(${bs})` };
}

function v3_cue_hard(cands, words) {
  const text = words.map(x => x.w).join('|');
  const hasMeasure = /\d+\s*(千克|公斤|克|kg|平方米|公顷|平方厘米|米|秒|牛|焦)/.test(text);
  let r = v2_cue(cands, words);
  if (hasMeasure) {
    // 硬约束：句子里带数值+单位，那说的就是可测量的量，性质义必须让位
    const m = cands.find(c => isMeasure(c));
    if (m && m !== r.pick) return { pick: m, why: 'cue+硬约束(数值带单位⟹量度)' };
  }
  return r;
}
function isMeasure(k) {
  const seen = anc(k);
  return seen.has('Measurement|量度');
}

function v4_struct(cands, words, selfWord) {
  // 锚点：句子里除自己以外、每个词的候选，滤掉虚词
  const anchors = [];
  for (const x of words) {
    if (x.w === selfWord) continue;
    for (const c of (x.sememes || [])) if (!FUNC.test(c)) anchors.push(c);
  }
  if (!anchors.length) return { pick: cands[0], why: 'struct(无锚点)' };
  let best = null, bs = 1e9;
  for (const c of cands) {
    const ds = anchors.map(a => dist(c, a)).filter(d => d < 99).sort((p, q) => p - q).slice(0, 3);
    const s = ds.length ? ds.reduce((p, q) => p + q, 0) / ds.length : 99;
    if (s < bs) { bs = s; best = c; }
  }
  return { pick: best || cands[0], why: `struct(${bs.toFixed(2)})` };
}

/* ---------- 测试集：5 组同形词 × 3 句 ---------- */
const CASES = [
  ['3/4 的上面是分子',            '分子', 'numerator|分子',    '正则不中、句里无数学词'],
  ['分子由原子通过共价键结合而成',  '分子', 'molecule|分子',   ''],
  ['约分前先看分子和分母',         '分子', 'numerator|分子',    '正则能中'],
  ['这个零件的质量是 5 千克',       '质量', 'mass|质量',        ''],
  ['产品质量提高了三成',           '质量', 'Quality|质量',     '无单位'],
  ['质量越大，惯性越大',           '质量', 'mass|质量',        '无单位、cue 里没有「惯性」'],
  ['三角形 ABC 的面积是 6',        '面积', 'area|面积（谓词）',  ''],
  ['这块地占地面积约 200 平方米',   '面积', 'Area|面积',        ''],
  ['求阴影部分的面积',             '面积', 'area|面积（谓词）',  '无单位'],
  ['直线 l 与圆 C 相交于两点',      '相交', 'meet|相交',        ''],
  ['这两条路线在城西相交',          '相交', 'BeAcross|相交',    ''],
  ['两平面相交',                  '相交', 'meet|相交',        '无几何词'],
  ['这把刀很利',                  '利',   'sharp|利',         ''],
  ['他做事只看眼前的利',          '利',   'Advantage|利',     ''],
  ['利大于弊',                    '利',   'Advantage|利',     ''],
];

/* ---------- 跑 ---------- */
const STRATS = [
  ['V1 world',  (c, w, sw) => v1_world(c)],
  ['V2 cue',    (c, w, sw) => v2_cue(c, w)],
  ['V3 cue+硬', (c, w, sw) => v3_cue_hard(c, w)],
  ['V4 结构',   (c, w, sw) => v4_struct(c, w, sw)],
];

const score = Object.fromEntries(STRATS.map(([n]) => [n, 0]));
const rows = [];

for (const [sent, target, expect, note] of CASES) {
  const r = sl.sememesOfText(sent);
  const words = r.detail;
  const tw = words.find(x => x.w === target);
  if (!tw) { rows.push({ sent, target, expect, note, err: '切词没切到' }); continue; }
  const cands = (tw.sememes || []).filter(c => E[c] && E[c].zh === target);
  if (cands.length < 2) { rows.push({ sent, target, expect, note, err: `候选只有 ${cands.length} 个: ${cands.join(',') || '无'}` }); continue; }
  const row = { sent, target, expect, note, cands, res: {} };
  for (const [n, fn] of STRATS) {
    const o = fn(cands, words, target);
    row.res[n] = o;
    if (o.pick === expect) score[n]++;
  }
  rows.push(row);
}

const W = (s, n) => { s = String(s); let w = 0; for (const ch of s) w += /[\u4e00-\u9fa5]/.test(ch) ? 2 : 1; return s + ' '.repeat(Math.max(0, n - w)); };

console.log('\n组名       句子                          期望             V1              V2              V3              V4');
console.log('-'.repeat(140));
for (const r of rows) {
  if (r.err) { console.log(W(r.target, 10), W(r.sent, 30), '❌', r.err); continue; }
  const cells = STRATS.map(([n]) => {
    const p = r.res[n].pick;
    const ok = p === r.expect;
    return W((ok ? '✓' : '✗') + p.split('|')[0], 16);
  });
  console.log(W(r.target, 10), W(r.sent, 30), W(r.expect.split('|')[0], 16), cells.join(''));
}

console.log('-'.repeat(140));
console.log('命中数（共 ' + CASES.length + ' 句）');
for (const [n] of STRATS) console.log('  ' + W(n, 12) + score[n] + '/' + CASES.length);

console.log('\n候选是否齐全（lexicon_fix 有没有把两个义都挂上）：');
for (const r of rows) if (!r.err) console.log('  ' + W(r.target, 8) + (r.cands.length >= 2 ? '✓ 两个候选都在' : '✗ 只有 ' + r.cands.length + ' 个: ' + r.cands.join(',')));
