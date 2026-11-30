/* ═══════════════════════════════════════════════════════════════
   建「否定」义原 + 给可被否定的效应打标记

   为什么否定要进义原层：
     题二写「忽略粒子重力及磁场边缘效应」，gravity 词表命中「重力」，
     phys_gravity 就进了候选。想靠「命中词前 N 字内有忽略就跳过」修，
     题一「不计导体棒和导轨的电阻」里「导体棒」离「不计」只有 3 字，
     会被误杀 —— 直接丢掉 conducting_rod，整题废掉。

     距离不是作用域。否定是一个**语义操作**：它把作用域内的语义单元
     从激活集里移出去。作用域由句式定（否定词 → 句末标点），不由字符数定。

   为什么只否「效应」不否「实体」：
     「不计导体棒和导轨的电阻」里，导体棒还在（它要切割磁感线），
     被否的是「电阻」这个量，不是「导体棒」这个东西。
     所以可否定性挂在义原自己身上（negatable），不靠位置推断。

   为什么标在 gravity / friction 这两个概念义原上、而不是 phys_gravity 法则上：
     题面否定的是「重力」这件事存在，不是「重力公式」这条法则。
     法则只是这条概念在能算的时候的出口 —— 概念被否，出口自然一起撤。
   ═══════════════════════════════════════════════════════════════ */
import fs from 'fs';

const P = './core/sememes.json';
const j = JSON.parse(fs.readFileSync(P, 'utf8'));
const add = j.entries;

let n = 0;
const put = (k, v) => { add[k] = v; n++; };

put('negation|否定', {
  zh: '否定', en: 'negation',
  up: ['Attribute|属性'],
  world: 'science:physics:classical',
  layer: 'entity',
  src: 'manual',
  note: '题面声明某个效应不存在：「忽略粒子重力」「不计摩擦」「不考虑空气阻力」。它不是关键词过滤 —— 作用域由句式决定（否定词 → 句末标点），不是字符距离。「不计导体棒和导轨的电阻」里导体棒离否定词只有 3 字，但它不该被否：导体棒还在切割磁感线，被否的是「电阻」这个量。所以否定只作用于标了 negatable 的义原（力、效应这一类），不作用于实体。否定不是删除 —— 被否的义原要留在 negated 记录里，让下游知道「题面明确排除了它」，这和「词表没覆盖到」是两件完全不同的事。',
  context: { cue: ['忽略不计', '忽略', '不计', '不考虑', '无需考虑', '略去', '不记'], note: '物理关系。' },
});

/* 可被题面声明为不存在的效应。
   判据：它是「一种作用/一种效应」，题面能说「它没有」；不是「一个东西」。 */
for (const [k, why] of [
  ['gravity|重力', '「忽略粒子重力」「不计重力」是标准写法，卫星、带电粒子题几乎每道都有'],
  ['friction|摩擦力', '「不计摩擦」「光滑」的另一半说法，题一「不计它们间的摩擦」'],
]) {
  if (!add[k]) { console.log('⚠ 不存在，跳过:', k); continue; }
  add[k].negatable = true;
  add[k].note = (add[k].note ? add[k].note + ' ' : '') + `【可否定】${why}。题面声明它不存在时，它的法则从候选里撤掉。`;
  n++;
}

fs.writeFileSync(P, JSON.stringify(j, null, 2));
console.log(`写入 ${n} 处；总数 ${Object.keys(add).length}`);

// 验证
const E = JSON.parse(fs.readFileSync(P, 'utf8')).entries;
for (const k of ['negation|否定', 'gravity|重力', 'friction|摩擦力'])
  console.log(' ', k, '→ up:', (E[k].up || []).join(','), '| negatable:', E[k].negatable ?? '—');
