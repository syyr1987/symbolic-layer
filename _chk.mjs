import { createSemanticLayer } from './loader.js';
const sl = createSemanticLayer();
const S = sl.sememes;
const zh = k => (S[k]&&S[k].zh) || String(k).split('|')[1] || k;

// 1. 「商品有哪些」—— down 为空，反查谁 up 到商品
const kids = Object.keys(S).filter(k => (S[k].up||[]).includes('commodity|商品'));
console.log('up 到商品的下位:', kids.length, kids.slice(0,8).map(zh).join(','));

// 2. 「机器和资本是什么关系」—— carry 边
const links = sl.interpretation?.links || [];
console.log('carry 边总数:', links.length);
for (const a of ['machine|机器','commodity|商品','money|货币','means_of_production|生产资料']) {
  const out = links.filter(l => l.a===a || l.b===a).map(l=>`${zh(l.a)}-${l.as?zh(l.as):''}->${zh(l.b)}`);
  console.log('  ', zh(a), '→', out.join(' | ') || '无');
}

// 3. 「价值从哪来」—— causation
const caus = sl.causation;
console.log('causation keys:', Object.keys(caus||{}));
const ents = (caus && (caus.entries||caus.links)) || [];
console.log('因果条数:', ents.length);
const hit = ents.filter(e => [e.cause,e.effect,e.a,e.b].some(x=>String(x).includes('value')));
console.log('和价值相关:', hit.slice(0,6).map(e=>JSON.stringify(e).slice(0,120)));

// 4. 「商品有什么用」—— rel 三元组里商品做工具/用途
console.log('roles sample:', sl.roles('commodity|商品').slice(0,5));
