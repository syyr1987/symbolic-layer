import { createSemanticLayer } from './loader.js';
import { createReasoner } from './reason.js';
const sl = createSemanticLayer();
const R = createReasoner({ sl });
const { chain, isA } = R;
for (const k of ['commodity|商品','product|劳动产品','social_entity|社会实体','human_affairs|人文','entity|实体','physical|物质','thing|万物','concept|概念','fixed_capital|固定资本','capital|资本','machine|机器','money|货币','wealth|钱财','artifact|人工物','gold|金']) {
  console.log(k, '=>', chain(k).join(' › '));
}
console.log('--- isA checks');
console.log('social_entity isA physical:', isA('social_entity|社会实体','physical|物质'));
console.log('product isA physical:', isA('product|劳动产品','physical|物质'));
console.log('machine isA capital:', isA('machine|机器','capital|资本'));
console.log('money isA wealth:', isA('money|货币','wealth|钱财'));
