import { createSemanticLayer } from './loader.js';
const sl = createSemanticLayer();
const chain = k => sl.sememes[k] ? sl.sememeAncestors(k).map(x=>sl.label(x)).join(' > ') : '（不存在）';
console.log('=== 修完验证 ===');
for (const k of ['medical|医','sport|体育','foot|脚','bone|骨','volleyball|排球','painful|疼痛','Catholic|天主教','UN|联合国','month|月','week|周','TenDays|旬','Attribute|属性']) {
  console.log(' ', sl.label(k).padEnd(8), '→', chain(k));
}
