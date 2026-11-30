/* 七册通检 —— 缺口统计
 *
 *   ⚠ 必须传 rawText（layout/flow 原文）。
 *   harvestValence 抽表4-2 的化合价要的是**表格结构的原文**，
 *   只给 clean 文本会抽不到 → 全部报 NO_VALENCE → 假退化。
 *   上一版这里漏传 rawText，把 114/114 的九上统计成 50/114，
 *   差点被当成义原层退化。 */
import fs from 'fs';
import { learnAll } from './lib/chem/index.mjs';

const books = [
  ['化学九上', 'junior'], ['化学九下', 'junior'],
  ['化学必修1', 'senior'], ['化学必修2', 'senior'],
  ['化学选必1', 'senior'], ['化学选必2', 'senior'], ['化学选必3', 'senior'],
];

function rawOf(b) {
  const lp = `ingest/raw/${b}_layout.txt`;
  const fp = `ingest/raw/${b}_flow.txt`;
  if (fs.existsSync(lp)) return fs.readFileSync(lp, 'utf8');
  if (fs.existsSync(fp)) return fs.readFileSync(fp, 'utf8');
  return null;
}

let base = null, totS = 0, totF = 0;
const only = process.argv[2];

for (const [b, stage] of books) {
  const r = learnAll(fs.readFileSync(`ingest/clean_${b}.txt`, 'utf8'),
    { base, stage, rawText: rawOf(b) });
  base = r;
  const s = r.rsi.stats;
  totS += s.solved; totF += s.formulas;

  if (only && !b.includes(only)) continue;
  console.log(`\n## ${b}  rsi=${s.solved}/${s.formulas} (${(s.solved / s.formulas * 100).toFixed(1)}%)  gaps=${s.failed}`);
  if (r.atom.massDetail?.conflicts?.length) {
    console.log('  原子量冲突:', r.atom.massDetail.conflicts);
  }
  for (const g of (r.rsi.gaps || []).slice(0, 8)) {
    console.log(`  [${g.type}] ${g.label} n=${g.items?.length}`);
    for (const it of (g.items || []).slice(0, 3)) {
      console.log(`     ${JSON.stringify(it).slice(0, 160)}`);
    }
  }
}
console.log(`\n══ 合计 ${totS}/${totF} (${(totS / totF * 100).toFixed(1)}%) ══`);
