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
let gA=0, okA=0, pronA=0, badA=0;
const bads=[], spurs=[];
for (const [k, g] of bySent) {
  const sys = parseEvents(g.text);
  const goldVerbs = new Set(g.gold.map(e=>e.verb));
  for (const s of sys) if (!goldVerbs.has(s.verb)) spurs.push(`${k} ${s.verb}`);
  for (const ge of g.gold) {
    if (!ge.slots.agent) continue;
    gA++;
    const hit = sys.find(s => s.verb === ge.verb || (s.verb&&ge.verb&&(s.verb.includes(ge.verb)||ge.verb.includes(s.verb))));
    const sa = hit ? (hit.slots.agent||[]).map(v=>v.word) : [];
    if (sa.includes(ge.slots.agent)) { okA++; continue; }
    if (sa.length && sa.every(w=>PRON.has(w))) { pronA++; continue; }
    badA++; bads.push({k, verb:ge.verb, gold:ge.slots.agent, sys:sa.join('/')||'—'});
  }
}
console.log(`gold 有 agent 的事件 ${gA}`);
console.log(`  字面正确 ${okA} (${(100*okA/gA).toFixed(1)}%)`);
console.log(`  代词指代 ${pronA} (${(100*pronA/gA).toFixed(1)}%)`);
console.log(`  错误     ${badA} (${(100*badA/gA).toFixed(1)}%)`);
console.log('\n错误明细：');
for (const b of bads) console.log(`  ${b.verb.padEnd(6)} gold=${b.gold.padEnd(10)} sys=${b.sys}`);
console.log(`\n假谓语 ${spurs.length} 个：`);
console.log('  '+spurs.join('、'));
