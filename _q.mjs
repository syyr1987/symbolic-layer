import fs from 'fs';
const idx = JSON.parse(fs.readFileSync('./core/sememe_index.json', 'utf8'));
const entries = idx.entries || idx;
const want = ['time|时间','system|制度','event|事件','country|国家','basic|基本','cardinal|基数',
  'Unit|单位','Age|年龄','lifespan|终生','collective|集体的','institution|制度','politics|政',
  'war|战争','history|历史','dynasty|朝','era|时代','period|时期','China|中国','land|土地',
  'people|人民','society|社会','government|政府','power|势力','rights|权利','law|法律',
  'Amount|多少','quantity|数量','number|数目','develop|发展','change|变化','whole|整'];
for (const w of want) {
  const hit = entries[w];
  if (hit) {
    const out = hit.out || hit.outCount || (hit.defs ? hit.defs.length : 0);
    const inn = hit.in || hit.inCount || 0;
    console.log(`${w.padEnd(22)} 存在  出${out} 入${inn}`);
  } else {
    console.log(`${w.padEnd(22)} 不存在`);
  }
}
