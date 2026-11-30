import fs from 'node:fs';
const E = JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries;
const isProc = v => v.def && v.def.kind === 'procedure';
// algorithm 家族的成员
const fam = Object.keys(E).filter(k => (E[k].up||[]).includes('algorithm|算法') || k.startsWith('proc_'));
console.log('algorithm 家族共', fam.length);
for (const k of fam) {
  const v = E[k];
  console.log(`${isProc(v)?'[P]':'[ ]'} ${k}   ${(v.up||[]).join(',')}`);
}
