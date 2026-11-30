/**
 * 阶段 1 对撞：sememe_vector 的数值内核 vs 可微版
 *
 * 对撞的是算法，不是调用 —— 原版未导出的 charDelta / cosine / literalScore
 * 在这里照抄源码复现一份，两条路各走各的，比结果。
 *
 * 判据（规划里定的）：相对误差 < 1e-12，且分类结论完全一致。
 */

import fs from 'node:fs';
import {
  AXES, DIM, CHAR_HINTS, vecOf, vecOfWord, euclid, classify,
} from '../sememe_vector.js';
import {
  encodeWord, charDeltaHW, clampHW, buildVecTable, vecAt,
  cosineHW, euclidHW, literalScoreHW, classifyScoresHW, argmaxClass,
} from './sememe_vector_hw.mjs';

// ── 原版复现（照抄源码，只搬出图外用）──
const V = (abs, dyn, qty, spa, tmp, ent, dis, cmp, hum) => ({ abs, dyn, qty, spa, tmp, ent, dis, cmp, hum });
const ZERO = () => V(0, 0, 0, 0, 0, 0, 0, 0, 0);
function addInto(t, d, w = 1) { for (const a of AXES) t[a.key] += (d[a.key] || 0) * w; return t; }
function clamp(v) { return V(...AXES.map(a => { const x = v[a.key]; if (x > 1) return 1; if (x < -1) return -1; return x; })); }
function charDelta(word) { const d = ZERO(); for (const ch of String(word)) { const h = CHAR_HINTS[ch]; if (h) addInto(d, h, 1); } return d; }
function cosine(a, b) {
  let dot = 0, na = 0, nb = 0;
  for (const ax of AXES) { const x = a[ax.key], y = b[ax.key]; dot += x * y; na += x * x; nb += y * y; }
  if (na === 0 || nb === 0) return 0;
  return dot / Math.sqrt(na * nb);
}
function literalScore(a, b) {
  const A = [...String(a)], B = [...String(b)];
  const setB = new Set(B);
  let common = 0, samePos = 0;
  for (let i = 0; i < A.length; i++) { if (setB.has(A[i])) common++; if (B[i] === A[i]) samePos++; }
  if (!common) return -Infinity;
  const ratio = common / Math.max(A.length, B.length);
  return ratio * 10 + samePos * 2 - Math.abs(A.length - B.length);
}

const toArr = v => AXES.map(a => v[a.key] || 0);
const maxAbs = (a, b) => { let m = 0; for (let i = 0; i < a.length; i++) m = Math.max(m, Math.abs(a[i] - b[i])); return m; };

// ── 数据 ──
const raw = JSON.parse(fs.readFileSync(new URL('../core/sememes.json', import.meta.url), 'utf8'));
const S = raw.entries || raw;
const keys = Object.keys(S);
console.log(`义原 ${keys.length} 条`);

const words = [];
for (const k of keys) { const z = S[k] && S[k].zh; if (z && z.length >= 2 && words.length < 120) words.push(z); }

const tbl = buildVecTable(S);
console.log(`建表 ${tbl.n} × ${tbl.dim}`);

const report = [];
function check(name, diff, extra = '') {
  const ok = diff < 1e-12;
  report.push({ name, diff, ok, extra });
  console.log(`${ok ? '✅' : '❌'} ${name}  最大差 ${diff.toExponential(3)} ${extra}`);
}

// ① charDelta
{
  let m = 0;
  for (const w of words) {
    const a = toArr(charDelta(w));
    const b = Array.from(charDeltaHW(encodeWord(w)));
    m = Math.max(m, maxAbs(a, b));
  }
  check('charDelta', m, `(${words.length} 词)`);
}

// ② vecOfWord
{
  let m = 0;
  const base = [0.5, 0, 0, 0, 0, 0.3, 0, 0, 0];
  for (const w of words) {
    const a = toArr(vecOfWord(w, S));
    const cd = charDeltaHW(encodeWord(w));
    const raw = new Float64Array(DIM);
    for (let j = 0; j < DIM; j++) raw[j] = base[j] + cd[j];
    const b = Array.from(clampHW(raw));
    m = Math.max(m, maxAbs(a, b));
  }
  check('vecOfWord', m, `(${words.length} 词)`);
}

// ③ vecOf 全表
{
  let m = 0;
  const cache = new Map();
  for (let i = 0; i < keys.length; i++) {
    const a = toArr(vecOf(keys[i], S, cache));
    const b = Array.from(vecAt(tbl, i));
    m = Math.max(m, maxAbs(a, b));
  }
  check('vecOf 全表', m, `(${keys.length} 条)`);
}

// ④ cosine
{
  let m = 0;
  const cache = new Map();
  for (let i = 0; i < 300; i++) {
    const k1 = keys[(i * 7) % keys.length];
    const k2 = keys[(i * 13 + 5) % keys.length];
    const a = vecOf(k1, S, cache), b = vecOf(k2, S, cache);
    m = Math.max(m, Math.abs(cosine(a, b) - cosineHW(vecAt(tbl, tbl.idx.get(k1)), vecAt(tbl, tbl.idx.get(k2)))));
  }
  check('cosine', m, '(300 对)');
}

// ⑤ euclid
{
  let m = 0;
  const cache = new Map();
  for (let i = 0; i < 300; i++) {
    const k1 = keys[(i * 11) % keys.length];
    const k2 = keys[(i * 17 + 3) % keys.length];
    const a = vecOf(k1, S, cache), b = vecOf(k2, S, cache);
    m = Math.max(m, Math.abs(euclid(a, b) - euclidHW(vecAt(tbl, tbl.idx.get(k1)), vecAt(tbl, tbl.idx.get(k2)))));
  }
  check('euclid', m, '(300 对)');
}

// ⑥ literalScore
{
  let m = 0, negOk = 0, negTot = 0;
  for (let i = 0; i < words.length; i++) {
    for (let j = 1; j <= 6; j++) {
      const a = words[i], b = words[(i * 5 + j * 3) % words.length];
      const orig = literalScore(a, b);
      const A = [...String(a)], B = [...String(b)];
      const setB = new Set(B);
      let common = 0, samePos = 0;
      for (let t = 0; t < A.length; t++) { if (setB.has(A[t])) common++; if (B[t] === A[t]) samePos++; }
      const hw = literalScoreHW(common, samePos, A.length, B.length);
      if (orig === -Infinity) { negTot++; if (hw < -1e8) negOk++; }
      else m = Math.max(m, Math.abs(orig - hw));
    }
  }
  check('literalScore 数值', m, `(${words.length * 6} 对)`);
  const negPass = negOk === negTot;
  console.log(`${negPass ? '✅' : '❌'} literalScore 哨兵  无共字 ${negTot} 对，哨兵命中 ${negOk}`);
  report.push({ name: 'literalScore 哨兵', diff: negPass ? 0 : 1, ok: negPass, extra: '' });
}

// ⑦ classify
{
  let bad = 0, tot = 0;
  const cases = [];
  for (const w of words) {
    const c = classify(w, S);
    const key = keys.find(k => S[k] && S[k].zh === w);
    const v = key ? Array.from(vecAt(tbl, tbl.idx.get(key))) : null;
    if (!v) continue;
    const axis = argmaxClass(classifyScoresHW(v));
    const cls = axis ? { spa: '空间类', dyn: '动作类', qty: '数量类', ent: '实体类', dis: '离散类', cmp: '复合类', tmp: '时间类', hum: '人文类', abs: '抽象类' }[axis] : '说不清';
    tot++;
    if (cls !== c.cls) { bad++; if (cases.length < 5) cases.push(`${w}: 原=${c.cls} 新=${cls}`); }
  }
  console.log(`${bad === 0 ? '✅' : '❌'} classify  ${tot - bad}/${tot} 一致${cases.length ? ' | ' + cases.join('; ') : ''}`);
  report.push({ name: 'classify', diff: bad, ok: bad === 0, extra: `${tot - bad}/${tot}` });
}

const fails = report.filter(r => !r.ok);
console.log(`\n${fails.length === 0 ? '全部通过' : `失败 ${fails.length} 项`}`);
process.exit(fails.length === 0 ? 0 : 1);
