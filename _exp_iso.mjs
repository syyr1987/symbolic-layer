import { createSemanticLayer } from './loader.js';
const sl = createSemanticLayer();
const all = Object.keys(sl.sememes).filter(k => k !== '');
let both0=0, out0in=0, in0out=0, ok=0;
const iso=[];
for (const k of all) {
  const w = sl.worldOf(k); if (!w) continue;
  const o = w.out.length, i = w.in.length;
  if (o===0 && i===0) { both0++; if (iso.length<60) iso.push(sl.label(k)); }
  else if (o===0) out0in++;
  else if (i===0) in0out++;
  else ok++;
}
const N=all.length;
console.log(`义原总数 ${N}`);
console.log(`  彻底孤立 (out=0 且 in=0): ${both0}  ${(both0/N*100).toFixed(1)}%`);
console.log(`  只被用不用人 (out=0,in>0): ${out0in}  ${(out0in/N*100).toFixed(1)}%`);
console.log(`  只用不被用 (in=0,out>0): ${in0out}  ${(in0out/N*100).toFixed(1)}%`);
console.log(`  双向都有        : ${ok}  ${(ok/N*100).toFixed(1)}%`);
console.log(`\n彻底孤立样本:`);
console.log(iso.join(' '));
