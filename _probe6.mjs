import { parseEvents, renderEvent } from './event.js';
const s='不告发奸恶者处以腰斩，告发奸恶者给予与斩获敌人首级相同的赏赐，藏匿奸恶者给予与投降敌人相同的惩罚。';
for (const e of parseEvents(s)) console.log('  '+renderEvent(e));
console.log('--- 002 句1 ---');
const s2='卫鞅下令把百姓十家编成一什，五家编成一伍，让他们互相监督检举，实行连坐，一家犯法，十家连带治罪。';
for (const e of parseEvents(s2)) console.log('  '+renderEvent(e));
