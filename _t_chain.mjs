import fs from 'fs';
import { learnAll } from './lib/chem/index.mjs';

const books = [
  ['化学九上','junior'],['化学九下','junior'],
  ['化学必修1','senior'],['化学必修2','senior'],
  ['化学选必1','senior'],['化学选必2','senior'],['化学选必3','senior'],
];
let base = null;
for (const [b, stage] of books) {
  const p = `ingest/clean_${b}.txt`;
  if (!fs.existsSync(p)) { console.log('##', b, '缺文件'); continue; }
  /* rawText = pdftotext -layout 的 flow 原文。
   *   化合价表（表4-2）在 flow 里是「中文名 + 符号 + 价」三列齐的，
   *   clean 把中文名整列丢了，只剩「符号一行、价一行」，只能按位置硬配，
   *   结果 C/N/S/H/P/K 全丢 —— 九上 66 个式子卡在「C 没有化合价」。
   *   所以化合价从 flow 抽，其余（句法、探测集）仍用 clean。 */
  const raw = fs.readFileSync(p.replace('clean_', 'raw/').replace('.txt', '_flow.txt'), 'utf8');
  const r = learnAll(fs.readFileSync(p,'utf8'), { base, stage, rawText: raw });
  const s = r.summary, a = r.atom.stats;
  console.log(`## ${b} [${stage}] ok=${r.ok}`);
  console.log(`   物质 ${r.matter.stats.relationsFound}/${r.matter.stats.relationsTotal}  原子 ${a.relationsFound}/${a.relationsTotal}`);
  console.log(`   式 ${s.formulasSolved}/${s.formulasProbed}  gaps=${s.gaps}  elements=${s.elements}`);
  console.log(`   masses=${a.masses}(本册${a.massesFromText}/继承${a.massesFromBase}/表${a.massesFromTable}) 冲突=${a.massConflicts}`);
  base = r;
}
