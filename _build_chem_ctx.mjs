/**
 * 生成 lib/chem/data/chem_ctx.json —— 化学结构算子的默认环境
 *
 * 为什么要有这个文件：义原库里的化学法则要能被独立调用（calcLaw 只给 bind，
 * 不给「课本在哪」）。所以把课本学到的 shells / masses / valence 落成一份数据，
 * 算子读它。它不是知识来源 —— 知识来源永远是课本 + sememe 的 calc 声明，
 * 这里只是把学到的结果缓存下来。
 */
import fs from 'node:fs';
import { learnAtom } from './lib/chem/atom.mjs';
import { harvestValence, harvestElementTable } from './lib/chem/naming.mjs';
import { rsiCycle } from './lib/chem/rsi.mjs';

const t = fs.readFileSync('ingest/raw/化学九上_layout.txt', 'utf8');
const A = learnAtom(t);
const V = harvestValence(t);
const ET = harvestElementTable(t);

const valenceBySym = {};
for (const r of Object.values(V.byZh)) {
  if (!valenceBySym[r.sym]) valenceBySym[r.sym] = { vals: [], zh: r.zh };
  valenceBySym[r.sym].vals.push(...r.vals);
}
for (const k of Object.keys(valenceBySym)) {
  valenceBySym[k].vals = [...new Set(valenceBySym[k].vals)].sort((a, b) => a - b);
}

/* 用「代数和为 0」反推表里没有的化合价，一起缓存 —— 否则算子拿到 I 就查不到 */
const C = rsiCycle(t);
for (const [sym, r] of Object.entries(C.inferredValence.inferred)) {
  if (!valenceBySym[sym]) valenceBySym[sym] = { vals: [], zh: sym, inferred: true };
  valenceBySym[sym].vals = r.valences;
  valenceBySym[sym].inferredFrom = r.byFormula;
}

/* 元素表补缺：课本表3-4 只印了 27 个元素，但 shells 里有全 118 号
 *   （周期表全集 + 构造原理生成的排布，都带 zh，见 R-C30）。
 *   这些元素的「中文名 ↔ 符号」必须能查，否则「氯化锡」第一步就断在
 *   「元素不在表里」—— why 建了也永远摸不到。
 *
 * 只补 byZh/bySym，不补 ar：相对原子质量这次没用到，缺就让它缺着，
 *   真有人算 SnO2 的相对分子质量时会老实报缺，比填一个没人核过的数字好。 */
if (ET.ok) {
  let added = 0;
  for (const [sym, rec] of Object.entries(A.shells)) {
    if (!rec.zh || ET.bySym[sym]) continue;
    ET.bySym[sym] = { zh: rec.zh, sym, from: rec.from || 'shells' };
    ET.byZh[rec.zh] = ET.bySym[sym];
    ET.count = Object.keys(ET.bySym).length;
    added++;
  }
  if (added) console.log('elemTable 补缺', added, '个（来自 shells 里带 zh 的）');
}

const out = {
  _note: '化学结构算子的默认环境。知识来源是课本；这份文件只是学到的结果缓存，可重建（node _build_chem_ctx.mjs）。',
  _builtAt: new Date().toISOString(),
  shells: A.shells,
  masses: A.masses,
  valenceBySym,
  elemTable: ET.ok ? ET : null,
};
fs.writeFileSync('lib/chem/data/chem_ctx.json', JSON.stringify(out, null, 1));
console.log('shells', Object.keys(out.shells).length,
  'masses', Object.keys(out.masses).length,
  'valence', Object.keys(out.valenceBySym).length,
  'bytes', fs.statSync('lib/chem/data/chem_ctx.json').size);
