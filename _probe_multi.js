/**
 * 多义量词选义验证
 *
 * 选义顺序：动词义原 → 名词义原类 → 名词概念维度 → 默认第一义
 * 有些歧义光看名词分不出（一团纸 / 一团面），必须靠动词。
 */
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createSemanticLayer } from './loader.js';

const DIR = fileURLToPath(new URL('.', import.meta.url));
const spec = JSON.parse(fs.readFileSync(DIR + 'core/clf_sememes.json', 'utf8')).entries;
const dimExt = JSON.parse(fs.readFileSync(DIR + 'lexicon/dim_ext.json', 'utf8')).entries;
const SD = JSON.parse(fs.readFileSync(DIR + 'core/senses.json', 'utf8'));
const SE = SD.entries, ZI = SD.zh_index;
const sl = createSemanticLayer();

/** 一个词的全部义原。core/senses.json 的 def 里才是全的，senses_zh 缺字段。 */
const SEM_CACHE = new Map();
function semOf(w) {
  if (SEM_CACHE.has(w)) return SEM_CACHE.get(w);
  const ids = ZI[w];
  const s = new Set();
  if (ids) {
    for (const id of (Array.isArray(ids) ? ids : [ids])) {
      const x = SE[id];
      if (!x) continue;
      if (x.root) s.add(x.root);
      const m = (x.def || '').match(/[\u4e00-\u9fa5A-Za-z]+\|[^\s:{}\"']+/g) || [];
      for (const t of m) s.add(t);
    }
  }
  // 上位闭包：石头只标 stone|土石，靠 up 才能落到 inanimate|无生物。
  // 只上溯 4 层，再往上就全是 thing/entity 这种泛类，加进去反而稀释信号。
  const out = new Set(s);
  for (const x of s) {
    for (const a of (sl.sememeAncestors(x) || []).slice(0, 4)) out.add(a);
  }
  SEM_CACHE.set(w, out);
  return out;
}

const conceptDim = (w) => {
  const d = dimExt[w]?.dim ?? null;
  return d ? (Array.isArray(d) ? d : [d]) : null;
};

const nounSem = semOf;

function pickSense(word, clfWord, verbSem = null) {
  const c = spec[clfWord];
  if (!c) return null;
  const list = c.senses ?? [c];
  if (list.length === 1) return { ...list[0], why: '单义' };

  if (verbSem && verbSem.length) {
    const hit = list.find((x) => (x.verb || []).some((v) => verbSem.includes(v)));
    if (hit) return { ...hit, why: '动词定' };
  }
  // 按匹配数取最多的那个；平手取靠前的（class 数组顺序即专一度）
  const ns = nounSem(word);
  let best = null, bestN = 0;
  for (const x of list) {
    const n = (x.class || []).filter((k) => ns.has(k)).length;
    if (n > bestN) { best = x; bestN = n; }
  }
  if (best && bestN > 0) return { ...best, why: `名词义原定(${bestN}命中)` };
  const cd = conceptDim(word);
  if (cd) {
    const byDim = list.filter((x) => x.dim && cd.includes(x.dim));
    if (byDim.length === 1) return { ...byDim[0], why: '名词维度定' };
  }
  return { ...list[0], why: '默认第一义' };
}

const CASES = [
  ['一块石头', '块', '石头', null],
  ['一块蛋糕', '块', '蛋糕', null],
  ['一块木头', '块', '木头', null],
  ['一块豆腐', '块', '豆腐', null],
  ['一把伞', '把', '伞', null],
  ['一把盐', '把', '盐', null],
  ['一把米', '把', '米', null],
  ['一把刀', '把', '刀', null],
  ['一团面', '团', '面', null],
  ['一团纸', '团', '纸', null],
  ['她把纸揉成一团', '团', '纸', ['AlterForm|变形状']],
  ['把面粉揉成一团', '团', '面粉', ['AlterForm|变形状']],
  ['一股烟', '股', '烟', null],
  ['一股敌人', '股', '敌人', null],
];

console.log('选义验证\n');
let ok = 0, guess = 0;
for (const [label, c, n, verb] of CASES) {
  const s = pickSense(n, c, verb);
  const cd = conceptDim(n);
  const tag = s.why === '默认第一义' ? '?' : '✓';
  if (tag === '✓') ok++; else guess++;
  console.log(`${tag} ${label.padEnd(10)} → ${(s.dim ?? '—').padEnd(11)} ${s.state.padEnd(9)}  [${s.why}]  ${s.note}`);
}
console.log(`\n确定 ${ok} / 靠默认 ${guess}`);
