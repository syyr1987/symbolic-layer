/**
 * _t_bio_open_all.mjs —— 跨章开放性问题测试
 *
 * 开放题不判对错，只判「能不能答出」。答不出就是义原层缺路径。
 */

import { answerOpen } from './bio/open_qa.mjs';

const QS = [
  /* ── 第三章 人体的呼吸 ── */
  { id: 'R01', ch: '呼吸', type: 'why', q: '为什么肺泡壁和毛细血管壁都只由一层扁平上皮细胞构成？' },
  { id: 'R02', ch: '呼吸', type: 'why', q: '为什么气管壁上的软骨要做成 C 形，而不是完整的一圈？' },
  { id: 'R03', ch: '呼吸', type: 'why', q: '为什么吸气时是胸廓先扩大，而不是先吸气再扩大胸廓？' },
  { id: 'R04', ch: '呼吸', type: 'why', q: '气管内表面的纤毛为什么只朝咽喉方向摆动？' },
  { id: 'R05', ch: '呼吸', type: 'compare', q: '鼻腔和气管有什么区别？' },
  { id: 'R06', ch: '呼吸', type: 'infer', q: '如果一个人的会厌软骨不能正常盖住喉口，会发生什么？' },
  { id: 'R07', ch: '呼吸', type: 'infer', q: '如果长期吸烟破坏了气管内表面的纤毛，会出现什么情况？' },
  { id: 'R08', ch: '呼吸', type: 'scene', q: '用嘴呼吸为什么早上起来嗓子会发干？' },
  { id: 'R09', ch: '呼吸', type: 'scene', q: '吃饭时大声说笑为什么容易呛到？' },
  { id: 'R10', ch: '呼吸', type: 'calc', q: '用圆气球法测肺活量，气球的最大周长是 30 厘米，肺活量大约是多少？' },

  /* ── 第二章 人体的营养 ── */
  { id: 'N01', ch: '营养', type: 'why', q: '为什么小肠是消化和吸收的主要场所？' },
  { id: 'N02', ch: '营养', type: 'why', q: '为什么胆汁不含消化酶，却能促进脂肪的消化？' },
  { id: 'N03', ch: '营养', type: 'why', q: '为什么淀粉的消化从口腔就开始了？' },
  { id: 'N04', ch: '营养', type: 'why', q: '为什么维生素既不供能、也不是构成细胞的主要原料，却不可缺少？' },
  { id: 'N05', ch: '营养', type: 'compare', q: '口腔和胃有什么区别？' },
  { id: 'N06', ch: '营养', type: 'infer', q: '如果一个人的胆囊被切除，吃油腻食物会有什么影响？' },
  { id: 'N07', ch: '营养', type: 'scene', q: '不吃早餐为什么上午会头晕、注意力不集中？' },
  { id: 'N08', ch: '营养', type: 'scene', q: '青少年长身体为什么要注意补充蛋白质和钙？' },

  /* ── 第一章 人的由来 ── */
  { id: 'H01', ch: '由来', type: 'why', q: '为什么受精的场所是输卵管而不是子宫？' },
  { id: 'H02', ch: '由来', type: 'why', q: '为什么胎儿和母体之间要靠胎盘交换物质，血液不能直接相通？' },
  { id: 'H03', ch: '由来', type: 'why', q: '为什么身高突增是青春期最显著的特点？' },
  { id: 'H04', ch: '由来', type: 'why', q: '为什么男孩长胡须、喉结突出，女孩骨盆宽大？' },
  { id: 'H05', ch: '由来', type: 'infer', q: '如果一个人的输卵管堵塞，会有什么后果？' },
  { id: 'H06', ch: '由来', type: 'scene', q: '青春期为什么容易和父母发生冲突？' },
  { id: 'H07', ch: '由来', type: 'calc', q: '怀孕 20 周相当于多少天？' },

  /* ── 换皮 ── */
  { id: 'X01', ch: '呼吸', type: 'why·换皮', q: '为什么肺泡外面要包绕这么多毛细血管？' },
  { id: 'X02', ch: '呼吸', type: 'why·换皮', q: '为什么呼吸道里必须有骨或软骨做支架？' },
  { id: 'X03', ch: '营养', type: 'why·换皮', q: '为什么吃饭要细嚼慢咽？' },
  { id: 'X04', ch: '营养', type: 'infer·换皮', q: '如果小肠绒毛萎缩了，会有什么后果？' },
  { id: 'X05', ch: '由来', type: 'why·换皮', q: '为什么说直立行走是从猿到人最关键的一步？' },
  { id: 'X06', ch: '呼吸', type: 'scene·换皮', q: '雾霾天为什么要戴口罩？' },
  { id: 'X07', ch: '营养', type: 'scene·换皮', q: '为什么发霉的花生不能吃？' },
];

let ok = 0, none = 0;
for (const x of QS) {
  const r = answerOpen(x.q);
  const good = !!r.ans;
  if (good) ok++; else none++;
  console.log(`\n${good ? '✔' : '✘'} ${x.id} [${x.ch}·${x.type}] ${x.q}`);
  if (good) { for (const line of String(r.ans).split('\n')) console.log(`    ${line}`); }
  else { console.log(`    （答不出）`); }
  console.log(`  ── 依据：`);
  for (const c of r.chain) console.log(`     · ${c}`);
}
console.log(`\n══ 汇总 ══`);
console.log(`共 ${QS.length} 题：能答 ${ok}，答不出 ${none}，可答率 ${(ok / QS.length * 100).toFixed(1)}%`);
