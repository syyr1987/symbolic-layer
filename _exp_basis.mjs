import { createSemanticLayer } from './loader.js';
const sl = createSemanticLayer();
const all = Object.keys(sl.sememes).filter(k => k !== '');
let out0=0, outLow=0, outHigh=0, in0=0;
const buckets = {0:0,'1-2':0,'3-9':0,'10-49':0,'50+':0};
const leaf = [];
for (const k of all) {
  const w = sl.worldOf(k); if (!w) continue;
  const o = w.out.length, i = w.in.length;
  if (o === 0) { out0++; if (leaf.length < 40) leaf.push(sl.label(k)); }
  if (i === 0) in0++;
  if (o === 0) buckets[0]++;
  else if (o <= 2) buckets['1-2']++;
  else if (o <= 9) buckets['3-9']++;
  else if (o <= 49) buckets['10-49']++;
  else buckets['50+']++;
}
const N = all.length;
console.log(`义原总数 ${N}`);
for (const [b,n] of Object.entries(buckets)) console.log(`  out=${b.padEnd(6)} ${String(n).padStart(5)}  ${(n/N*100).toFixed(1)}%`);
console.log(`  in=0     ${String(in0).padStart(5)}  ${(in0/N*100).toFixed(1)}%`);
console.log(`\nout=0 的义原样本（前40）:`);
console.log(leaf.join(' '));
