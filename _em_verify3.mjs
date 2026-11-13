import { parseEvents } from './event.js';
import fs from 'fs';
const em = JSON.parse(fs.readFileSync('core/event_memory.json','utf8'));
const bySent = new Map();
for (const e of em.events) {
  const k = `${e.doc}|${e.sent}`;
  if (!bySent.has(k)) bySent.set(k, { text: e.text, gold: [] });
  bySent.get(k).gold.push(e);
}
const PRON = new Set(['他','他们','其','之','者','人','自己']);
function score(field){
  let g=0,ok=0,pr=0,bad=0; const bads=[];
  for (const [k,grp] of bySent) {
    const sys = parseEvents(grp.text);
    const usedEv = new Set();
    for (const ge of grp.gold) {
      const gv = ge.slots[field];
      if (!gv) continue;
      g++;
      // 同一句里同动词可能出现多次（三个「给予」），必须按出现顺序配对，
      //   否则第二个 gold 事件永远对到第一个 sys 事件，错判成抽取错误。
      const hit = sys.find(s => !usedEv.has(s) && (s.verb===ge.verb || (s.verb&&ge.verb&&(s.verb.includes(ge.verb)||ge.verb.includes(s.verb)))));
      if (hit) usedEv.add(hit);
      const sa = hit ? (hit.slots[field]||[]).map(v=>v.word) : [];
      const gword = typeof gv === 'string' ? gv : (Array.isArray(gv)?gv.map(x=>x.word||x).join('/'):String(gv));
      if (sa.includes(gword)) { ok++; continue; }
      if (sa.length && sa.every(w=>PRON.has(w))) { pr++; continue; }
      bad++; bads.push(`${ge.verb} gold=${gword} sys=${sa.join('/')||'—'}`);
    }
  }
  return {g,ok,pr,bad,bads};
}
for (const f of ['agent','patient']) {
  const r = score(f);
  console.log(`${f}  分母${r.g}  字面${r.ok}(${(100*r.ok/r.g).toFixed(1)}%)  代词${r.pr}  错${r.bad}`);
  for (const b of r.bads) console.log(`    ${b}`);
}
// 动词召回
let vg=0, vhit=0;
const spurs=[];
for (const [k,grp] of bySent) {
  const sys = parseEvents(grp.text);
  const gv = new Set(grp.gold.map(e=>e.verb));
  for (const s of sys) if (!gv.has(s.verb)) spurs.push(`${k} ${s.verb}`);
  for (const v of gv) { vg++; if (sys.some(s=>s.verb===v||(s.verb&&(s.verb.includes(v)||v.includes(s.verb))))) vhit++; }
}
console.log(`\n动词召回 ${vhit}/${vg} = ${(100*vhit/vg).toFixed(1)}%`);
console.log(`假谓语 ${spurs.length}：${spurs.join('、')}`);
