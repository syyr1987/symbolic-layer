import { createSemanticLayer } from './loader.js';
const sl = createSemanticLayer();
for (const k of ['AnimalHuman|动物','human|人','animate|生物','physical|物质','fact|事情','Occupation|职位','social_activity|社会活动','human_affairs|人文']) {
  const c = sl.childrenOf(k);
  if (!c) { console.log(k,'（不存在）'); continue; }
  console.log(c.label+'('+c.children.length+'):', c.children.map(x=>x.label).join(' '));
}
