import { parseEvents } from './event.js';
import fs from 'fs';
const em = JSON.parse(fs.readFileSync('core/event_memory.json','utf8'));

// 按句聚合 gold 事件
const bySent = new Map();
for (const e of em.events) {
  const k = `${e.doc}|${e.sent}`;
  if (!bySent.has(k)) bySent.set(k, { text: e.text, gold: [] });
  bySent.get(k).gold.push(e);
}

let nGold=0, nSys=0, verbHit=0, verbSpur=0, agentOK=0, agentN=0, patOK=0, patN=0;
const rows=[];
for (const [k, g] of bySent) {
  const sys = parseEvents(g.text);
  nGold += g.gold.length; nSys += sys.length;
  const sysVerbs = sys.map(s => s.verb);
  for (const ge of g.gold) {
    const hit = sys.find(s => s.verb === ge.verb || (s.verb && ge.verb && (s.verb.includes(ge.verb) || ge.verb.includes(s.verb))));
    if (hit) verbHit++;
    // agent
    if (ge.slots.agent) {
      agentN++;
      const cand = sys.flatMap(s => (s.slots.agent||[]).map(v=>v.word));
      if (cand.includes(ge.slots.agent)) {
        const right = hit && (hit.slots.agent||[]).some(v=>v.word===ge.slots.agent);
        if (right) agentOK++;
      }
    }
    if (ge.slots.patient) {
      patN++;
      const right = hit && (hit.slots.patient||[]).some(v=>v.word===ge.slots.patient);
      if (right) patOK++;
    }
    rows.push({k, verb:ge.verb, goldAgent:ge.slots.agent||'-', sysAgent: hit?(hit.slots.agent||[]).map(v=>v.word).join('/')||'-':'—缺动词—', ok:!!hit});
  }
  // 假谓语：系统抽的动词不在 gold 里
  const goldVerbs = new Set(g.gold.map(e=>e.verb));
  verbSpur += sysVerbs.filter(v=>!goldVerbs.has(v)).length;
}
console.log(`gold 事件 ${nGold}  系统抽出 ${nSys}`);
console.log(`动词命中 ${verbHit}/${nGold} = ${(100*verbHit/nGold).toFixed(1)}%`);
console.log(`动词多余 ${verbSpur} 个（假谓语）`);
console.log(`agent 正确 ${agentOK}/${agentN} = ${(100*agentOK/agentN).toFixed(1)}%`);
console.log(`patient 正确 ${patOK}/${patN} = ${(100*patOK/patN).toFixed(1)}%`);
console.log('\n逐条：');
for (const r of rows) console.log(`  [${r.ok?'✓':'✗'}] ${r.verb.padEnd(6)} gold_agent=${r.goldAgent}  sys_agent=${r.sysAgent}`);
