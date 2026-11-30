/**
 * 前提可达性检查。
 *
 * 补法则的时候发现一类隐性缺口：库里有法则，法则的前提却没有任何东西能产生。
 *   等腰三角形就是这样 —— 三条法则拿 isosceles_tri 当前提，
 *   可全库没有一条法则能推出 isosceles_tri，那三条永远触发不了。
 *   单看「这条法则在不在库里」是查不出来的，得看前提能不能到。
 *
 * 判据：把每条法则的 premises 谓词拎出来，看有没有法则能推它。
 *   推不了的，就是「外部输入」—— 题面必须直接给，否则整条链断在这。
 *   外部输入不是错，但必须知道有哪些，否则做题时会以为能推。
 */
import fs from 'fs';

const E = JSON.parse(fs.readFileSync(new URL('../core/sememes.json', import.meta.url), 'utf8')).entries;
const predOf = x => (/([a-z][a-z_0-9]*)\s*\(/.exec(String(x || '')) || [])[1] || '';

const laws = [];
for (const [k, v] of Object.entries(E)) {
  if (!v || typeof v !== 'object') continue;
  if (!v.concludes || !Array.isArray(v.premises)) continue;
  laws.push({ key: k, zh: v.zh, for_calc: v.for_calc || '', premises: v.premises, concludes: v.concludes });
}

const produces = new Map();   // 谓词 → 能推出它的法则
for (const L of laws) {
  const p = predOf(L.concludes);
  if (!p) continue;
  if (!produces.has(p)) produces.set(p, []);
  produces.get(p).push(L.key);
}

const need = new Map();       // 谓词 → 拿它当前提的法则
for (const L of laws) {
  for (const x of L.premises) {
    const p = predOf(x);
    if (!p) continue;
    if (!need.has(p)) need.set(p, []);
    need.get(p).push(L.key);
  }
}

const dead = [...need.keys()].filter(p => !produces.has(p)).sort();
const live = [...need.keys()].filter(p => produces.has(p)).sort();

console.log(`法则 ${laws.length} 条，涉及前提谓词 ${need.size} 个`);
console.log(`\n【可推】${live.length} 个 —— 有法则能产生，链是通的`);
for (const p of live) console.log(`  ${p.padEnd(18)} 由 ${produces.get(p).length} 条推，被 ${need.get(p).length} 条用`);

console.log(`\n【外部输入】${dead.length} 个 —— 没有法则能产生，只能由题面给`);
for (const p of dead) {
  console.log(`  ${p.padEnd(18)} 被 ${need.get(p).length} 条用：`);
  for (const k of need.get(p).slice(0, 3)) console.log(`      ${k}`);
  if (need.get(p).length > 3) console.log(`      …另 ${need.get(p).length - 3} 条`);
}

// 只在 plane_ 前缀里看死前提 —— cube 那边的原子谓词由几何对象直接给，不适用这条。
const planeDead = dead.filter(p => need.get(p).some(k => {
  const L = laws.find(x => x.key === k);
  return L && L.for_calc.startsWith('plane_');
}));
console.log(`\n其中平面几何相关的外部输入 ${planeDead.length} 个：${planeDead.join(', ')}`);
