import { createSemanticLayer } from './loader.js';
const sl = createSemanticLayer();
const S = sl.sememes;
const pe = [];
for (const [k, v] of Object.entries(S)) {
  if (!v) continue;
  const f = v.field || [];
  if (!f.some(x => /political_economy/.test(x))) continue;
  pe.push([k, v.layer || '-', (v.up || []).join('+')]);
}
console.log('政治经济学 field 义原', pe.length);
const byLayer = {};
for (const [k, l] of pe) (byLayer[l] = byLayer[l] || []).push(k.split('|')[1]);
for (const l of Object.keys(byLayer)) console.log(l, byLayer[l].length, byLayer[l].join(' '));
