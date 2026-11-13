// 语境维度：同一个词，语境不同，出的量词该不同
import { createSemanticLayer } from './loader.js';
import { createQty } from './qty.js';

const sl = createSemanticLayer();
const Q = createQty({ sl });

const COOK = ['cook|烹调', 'eat|吃'];
const CUT = ['cut|切削', 'split|破开', 'break|折断'];
const GROW = ['planting|栽植', 'grow|成长'];

let ok = 0, bad = 0;
const show = (tag, got, want) => {
  const hit = got === want;
  hit ? ok++ : bad++;
  console.log(`${hit ? '✓' : '✗'} ${tag}  →  ${got}${hit ? '' : `   (期望 ${want})`}`);
};

console.log('=== ① conceptDim 按语境取 ===');
show('菜 无语境', (Q.conceptDim('菜') || []).join('/'), 'linear|线/cubic|体');
show('菜 +炒', (Q.conceptDim('菜', { verbSem: COOK }) || []).join('/'), 'cubic|体');
show('菜 +种', (Q.conceptDim('菜', { verbSem: GROW }) || []).join('/'), 'linear|线');
show('药 无语境', (Q.conceptDim('药') || []).join('/'), 'planar|面/dot|点');
show('药 +吃', (Q.conceptDim('药', { verbSem: COOK }) || []).join('/'), 'dot|点');
show('蛋糕 无语境', (Q.conceptDim('蛋糕') || []).join('/'), 'cubic|体');
show('蛋糕 +切', (Q.conceptDim('蛋糕', { verbSem: CUT }) || []).join('/'), 'planar|面');
show('米 无语境', (Q.conceptDim('米') || []).join('/'), 'dot|点');
show('黄瓜 不受影响', (Q.conceptDim('黄瓜') || []).join('/'), 'linear|线');

console.log('\n=== ② check：语境让判读从「判不了」变成立 ===');
const chk = (w, c, vs, want) => {
  const r = Q.check(w, c, vs);
  show(`${vs ? '[' + vs[0].split('|')[1] + '] ' : ''}${c}${w}`, String(r.ok), want);
};
chk('菜', '片', CUT, 'true');
chk('菜', '片', null, 'true');   // 片自带 split，菜默认含体，走「状态变化」
chk('蛋糕', '块', CUT, 'true');
chk('豆腐', '块', null, 'true');
chk('骨头', '根', null, 'true');

console.log('\n=== ③ sayQty：语境决定说哪个量词 ===');
const say = (w, st, o, want) => {
  const r = Q.sayQty(w, st, o);
  show(`${w}/${st}${o.verbSem ? ' +' + o.verbSem[0].split('|')[1] : ''}`, r.ok ? r.text : '×', want);
};
say('药', 'whole', { verbSem: COOK }, '一片药');   // 表里记着药片最常见，语境不推翻事实
say('蛋糕', 'split', { verbSem: CUT, dim: 'planar|面' }, '一块蛋糕');
say('米', 'whole', {}, '一粒米');
say('板', 'whole', {}, '一块板');
say('豆腐', 'whole', {}, '一块豆腐');

console.log('\n=== ④ judge：整句走一遍 ===');
for (const s of ['他把菜切了，锅里是几片菜', '种了三棵菜', '炒了一盘菜']) {
  const j = Q.judge(s);
  console.log(`  ${s}  →  ${j.ok}  ${j.items.map(x => x.line || '').join(' | ')}`);
}

console.log(`\n通过 ${ok} / 失败 ${bad}`);
