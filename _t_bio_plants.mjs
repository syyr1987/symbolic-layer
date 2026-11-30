/**
 * _t_bio_plants.mjs —— 七上第三单元第一章「生物圈中有哪些绿色植物」真题测试
 *
 * 判分三档（沿用规矩）：
 *   对  —— 算出来了，且与标准答案一致
 *   疑  —— 法则层算不出来（返回 null）。按 R-C28 不算错，但记为未覆盖
 *   错  —— 算出来了但答反。这才是设计问题
 *
 * 题目来源：2022-2026 各地中考真题 + 人教版教材课后练习。
 *
 * 换皮配比说明（上一章的血泪教训）：
 *   这一章 judge / pickTrue / pickFalse 占 11/30，全靠规则表匹配，
 *   最需要验证是不是只会背原题面。所以换皮里一半以上专打判断题。
 */

import { solvePlants } from './bio/plants_solver.mjs';

const CASES = [
  /* ══════ 四大类群的辨认 ══════ */
  {
    id: 'B01', type: 'pickGroup', want: 'A', target: '藻类植物', src: '2024河南中考',
    stem: '下列植物中，属于藻类植物的是（ ）',
    opts: ['A. 紫菜', 'B. 葫芦藓', 'C. 肾蕨', 'D. 水杉'],
  },
  {
    id: 'B02', type: 'pickGroup', want: 'A', target: '裸子植物', src: '2026福建厦门中考',
    stem: '下列植物中，被称为“活化石”的裸子植物是（ ）',
    opts: ['A. 水杉', 'B. 小麦', 'C. 桫椤', 'D. 玉米'],
  },
  {
    id: 'B03', type: 'pickSpore', want: 'A', src: '2024广东广州中考',
    stem: '下列植物中，属于孢子植物的是（ ）',
    opts: ['A. 水绵', 'B. 水稻', 'C. 银杏', 'D. 向日葵'],
  },
  {
    id: 'B04', type: 'groupOf', want: 'C', name: '银杏', src: '2022湖南湘西州中考',
    stem: '银杏有“活化石”之称，如图是银杏所结“白果”的结构示意图，据此判断银杏属于（ ）',
    opts: ['A. 苔藓植物', 'B. 蕨类植物', 'C. 裸子植物', 'D. 被子植物'],
  },
  {
    id: 'B05', type: 'pickGroupMulti', want: 'C', target: '裸子植物', src: '2024广东茂名月考',
    stem: '中国是裸子植物的故乡，以下属于裸子植物的是（ ）\n①紫菜 ②贯众 ③银杏 ④竹子 ⑤金钱松 ⑥梅花 ⑦兰花 ⑧银杉 ⑨菊花',
    items: ['紫菜', '贯众', '银杏', '竹子', '金钱松', '梅花', '兰花', '银杉', '菊花'],
    opts: ['A. ①②③', 'B. ④⑥⑦', 'C. ③⑤⑧', 'D. ⑦⑧⑨'],
  },
  {
    id: 'B06', type: 'sameGroup', want: 'C', name: '水杉', src: '2025河北中考',
    stem: '水杉是我国特有的珍稀树种，下列植物中与水杉亲缘关系最近的是（ ）',
    opts: ['A. 葫芦藓', 'B. 肾蕨', 'C. 银杏', 'D. 月季'],
  },
  {
    id: 'B07', type: 'pairGroup', want: 'B', src: '2022中考真题分类汇编',
    stem: '下列各组植物中，亲缘关系最近的是（ ）',
    opts: ['A. 海带和铁线蕨', 'B. 侧柏和油松', 'C. 大豆和苏铁', 'D. 杉树和紫菜'],
  },

  /* ══════ 器官 / 组织的有无 ══════ */
  {
    id: 'B08', type: 'organSet', want: 'A', group: '蕨类植物', src: '2024四川成都中考',
    stem: '蕨类植物具有的器官是（ ）',
    opts: ['A. 根、茎、叶', 'B. 根、茎、叶、花', 'C. 茎、叶、种子', 'D. 根、茎、叶、种子'],
  },
  {
    id: 'B09', type: 'pickFeature', want: 'A', feature: '输导组织', wantFeature: true, src: '2022中考真题分类汇编',
    stem: '下列植物中具有输导组织的是（ ）',
    opts: ['A. 铁线蕨', 'B. 紫菜', 'C. 海带', 'D. 葫芦藓'],
  },
  {
    id: 'B10', type: 'pickFeature', want: 'A', feature: ['根', '茎', '叶'], wantFeature: false, src: '2026北京模拟卷',
    stem: '下列植物中，没有根、茎、叶分化的是（ ）',
    opts: ['A. 水绵', 'B. 葫芦藓', 'C. 肾蕨', 'D. 松树'],
  },

  /* ══════ 特征组合反推类群 ══════ */
  {
    id: 'B11', type: 'byFeature', want: 'C', src: '2026武汉模拟卷',
    stem: '下列植物中，有根、茎、叶分化，但不产生种子的是（ ）',
    opts: ['A. 水绵', 'B. 葫芦藓', 'C. 肾蕨', 'D. 松树'],
  },
  {
    id: 'B12', type: 'byFeature', want: 'C', src: '2022湖南益阳中考',
    stem: '植物学家发现了三峡库区特有的一种二级保护植物。该植物根长而细，茎短而直立，叶子呈椭圆形，叶缘锯齿状，有长圆形或短线形孢子囊群。据此推测该植物属于（ ）',
    opts: ['A. 藻类植物', 'B. 苔藓植物', 'C. 蕨类植物', 'D. 被子植物'],
  },
  {
    id: 'B13', type: 'byFeature', want: 'C', src: '2022中考真题分类汇编',
    stem: '某同学观察后记录如下：①具有根、茎、叶的分化 ②叶片背面有孢子囊群。该植物属于（ ）',
    opts: ['A. 苔藓植物', 'B. 藻类植物', 'C. 蕨类植物', 'D. 裸子植物'],
  },

  /* ══════ 共同特征 ══════ */
  {
    id: 'B14', type: 'commonFeature', want: 'D', groups: ['藻类植物', '苔藓植物', '蕨类植物'], src: '2025河南中考',
    stem: '藻类植物、苔藓植物和蕨类植物的共同特征是（ ）',
    opts: ['A. 都生活在水中', 'B. 都有根、茎、叶的分化', 'C. 都能产生种子', 'D. 都靠孢子繁殖'],
  },

  /* ══════ 原因题 ══════ */
  {
    id: 'B15', type: 'why', want: 'B', whyKey: '一层细胞', src: '2025山东菏泽中考',
    stem: '苔藓植物可以作为监测空气污染程度的指示植物，这是因为（ ）',
    opts: [
      'A. 苔藓植物是低等植物',
      'B. 叶只有一层细胞，有毒气体易侵入',
      'C. 苔藓植物可以分解有毒气体',
      'D. 苔藓植物对空气污染不敏感',
    ],
  },
  {
    id: 'B16', type: 'why', want: 'B', whyKey: '输导组织', src: '2026合肥模拟卷',
    stem: '蕨类植物比苔藓植物更适应陆地环境，主要原因是蕨类植物（ ）',
    opts: [
      'A. 有真正的根，能吸收水分和无机盐',
      'B. 有输导组织，能运输水分和营养物质',
      'C. 用孢子繁殖后代',
      'D. 能进行光合作用',
    ],
  },
  {
    id: 'B17', type: 'why', want: 'B', whyKey: '果皮', src: '2025石景山模拟',
    stem: '红豆杉是我国一级保护植物，在分类中红豆杉属于裸子植物，其主要的判断依据为（ ）',
    opts: ['A. 用种子繁殖', 'B. 种子外无果皮包被', 'C. 根茎叶发达', 'D. 适合陆地生长'],
  },

  /* ══════ 逐项判真伪 ══════ */
  {
    id: 'B18', type: 'pickTrue', want: 'C', src: '2022湖南娄底中考',
    stem: '娄底作为宜居城市，绿化完善、物种丰富，对于常见植物的描述，正确的是（ ）',
    opts: [
      'A. 银杏的果皮为白色，俗称“白果”',
      'B. 油松的种子长在它的果实——球果里',
      'C. 桃树种子外面包被甜美的果皮有利于传播',
      'D. 肾蕨具有类似茎和叶的分化，有假根，茎中没有导管',
    ],
  },
  {
    id: 'B19', type: 'pickTrue', want: 'C', src: '2022中考真题分类汇编',
    stem: '下列叙述正确的是（ ）',
    opts: [
      'A. 海带是藻类植物，依靠它的根固着在浅海岩石上',
      'B. 墙藓的茎、叶内有较为发达的输导组织，能生活在阴湿的陆地上',
      'C. 肾蕨有根、茎、叶的分化，且在这些器官中有输导组织',
      'D. 银杏是最古老的裸子植物之一，其果实俗称“白果”',
    ],
  },
  {
    id: 'B20', type: 'pickFalse', want: 'B', src: '2025平顶山模拟',
    stem: '在中国传统文化中用“岁寒三友”来形容松、竹、梅，因为它们都具有不畏严寒的特点。下列关于这三种植物的说法，错误的是（ ）',
    opts: [
      'A. 都有发达的输导组织',
      'B. 种子都有果皮保护',
      'C. 都有根、茎、叶的分化',
      'D. 繁殖过程都不依赖水环境',
    ],
  },
  {
    id: 'B21', type: 'pickTrue', want: 'B', src: '2026福州模拟卷',
    stem: '下列关于孢子植物的叙述，正确的是（ ）',
    opts: [
      'A. 孢子植物包括藻类、苔藓、蕨类和种子植物',
      'B. 孢子植物不能产生种子，靠孢子繁殖后代',
      'C. 孢子植物都生活在水中',
      'D. 孢子植物都有根、茎、叶的分化',
    ],
  },

  /* ══════ 陈述真伪（教材练习 + 汇编） ══════ */
  {
    id: 'B22', type: 'judge', want: '√', src: '教材课后练习',
    stem: '松的球果不是果实。',
  },
  {
    id: 'B23', type: 'judge', want: '√', src: '教材课后练习',
    stem: '裸子植物和被子植物的种子中都有胚。',
  },
  {
    id: 'B24', type: 'judge', want: '×', src: '教材课后练习',
    stem: '裸子植物的种子比被子植物的种子能得到更好的保护。',
  },
  {
    id: 'B25', type: 'judge', want: '√', src: '2022中考真题分类汇编',
    stem: '我们目前利用的能源物质——煤，主要是由埋藏在地下的古代蕨类植物的遗体经过漫长的年代、复杂的变化逐渐形成的。',
  },
  {
    id: 'B26', type: 'judge', want: '√', src: '教材正文',
    stem: '孢子只是一个细胞，只有散落在温暖潮湿的环境中才能萌发。',
  },
  {
    id: 'B27', type: 'judge', want: '√', src: '教材正文',
    stem: '被子植物就是我们常说的绿色开花植物。',
  },
  {
    id: 'B28', type: 'judge', want: '√', src: '2022中考真题分类汇编',
    stem: '蕨类植物体内有输导组织，所以一般长得比较高大。',
  },

  /* ══════ 种子结构 ══════ */
  {
    id: 'B29', type: 'iodine', want: 'D', plant: '蚕豆', src: '2025江苏苏州中考',
    stem: '在蚕豆种子的剖面上滴一滴稀释的碘液，被染成蓝色的结构是（ ）',
    opts: ['A. ①胚根', 'B. ②胚轴', 'C. ③胚芽', 'D. ④子叶'],
  },
  {
    id: 'B30', type: 'seedAnalog', want: 'D', func: '储存营养', seed: '菜豆', src: '2025广东中考',
    stem: '下图为中药材三七的人工种子示意图。从功能判断，图中的人工胚乳相当于菜豆种子结构中的（ ）',
    opts: ['A. 胚芽', 'B. 胚轴', 'C. 胚根', 'D. 子叶'],
  },
];

/* ══════════════════════════════════════════════════════════════════
   换皮：换对象名、换主语、换说法，考的是不是同一套矩阵
   ══════════════════════════════════════════════════════════════════ */

const SHIFTED = [
  /* 换对象名 */
  { id: 'S01', type: 'pickGroup', want: 'A', target: '苔藓植物', src: '换皮自B01',
    stem: '下列植物中，属于苔藓植物的是（ ）',
    opts: ['A. 墙藓', 'B. 水绵', 'C. 肾蕨', 'D. 苏铁'] },

  { id: 'S02', type: 'sameGroup', want: 'A', name: '油松', src: '换皮自B06',
    stem: '下列植物中与油松亲缘关系最近的是（ ）',
    opts: ['A. 银杏', 'B. 肾蕨', 'C. 葫芦藓', 'D. 月季'] },

  { id: 'S03', type: 'pickFeature', want: 'A', feature: '输导组织', wantFeature: false, src: '换皮自B09（反向问）',
    stem: '下列植物中，体内没有输导组织的是（ ）',
    opts: ['A. 葫芦藓', 'B. 肾蕨', 'C. 铁线蕨', 'D. 侧柏'] },

  /* 特征反推，换成藻类 */
  { id: 'S04', type: 'byFeature', want: 'A', src: '换皮自B11',
    stem: '某植物没有根、茎、叶的分化，几乎全身都能从环境中吸收水分和无机盐。它属于（ ）',
    opts: ['A. 藻类植物', 'B. 苔藓植物', 'C. 蕨类植物', 'D. 裸子植物'] },

  /* 共同特征，换成苔藓+蕨类 */
  { id: 'S05', type: 'commonFeature', want: 'C', groups: ['苔藓植物', '蕨类植物'], src: '换皮自B14',
    stem: '苔藓植物和蕨类植物的共同特征是（ ）',
    opts: ['A. 都有输导组织', 'B. 都有真正的根', 'C. 都靠孢子繁殖', 'D. 都能产生种子'] },

  /* ── 以下专打判断题 ── */
  { id: 'S06', type: 'judge', want: '×', src: '换皮自B25（换主语）',
    stem: '煤主要是由古代的苔藓植物遗体经过漫长年代的变化形成的。' },

  { id: 'S07', type: 'judge', want: '√', src: '换皮自B26（缩短）',
    stem: '孢子是一种生殖细胞。' },

  { id: 'S08', type: 'judge', want: '×', src: '换皮自B24（换方向）',
    stem: '裸子植物的种子外面有果皮包被，所以能形成果实。' },

  { id: 'S09', type: 'judge', want: '×', src: '换皮自B22（换对象）',
    stem: '苏铁的种子长在它的果实——球果里。' },

  { id: 'S10', type: 'judge', want: '×', src: '换皮自B18-A（换对象）',
    stem: '红豆杉的果皮为红色，俗称“红豆”。' },

  { id: 'S11', type: 'pickTrue', want: 'B', src: '换皮自B18（换说法）',
    stem: '下列关于绿色植物的叙述，正确的是（ ）',
    opts: [
      'A. 海带是藻类植物，有根、茎、叶的分化',
      'B. 银杏是裸子植物，其种子俗称“白果”',
      'C. 肾蕨有假根，茎中没有导管',
      'D. 墙藓体内有输导组织，所以长得高大',
    ] },

  { id: 'S12', type: 'pickTrue', want: 'A', src: '换皮自B21（换正确项）',
    stem: '下列关于孢子植物的叙述，正确的是（ ）',
    opts: [
      'A. 孢子植物包括藻类植物、苔藓植物和蕨类植物',
      'B. 孢子植物都生活在水中',
      'C. 孢子植物都有根、茎、叶的分化',
      'D. 孢子植物都能产生种子',
    ] },

  { id: 'S13', type: 'pickFalse', want: 'B', src: '换皮自B20（换类群）',
    stem: '关于藻类植物、苔藓植物和蕨类植物，下列说法错误的是（ ）',
    opts: [
      'A. 藻类植物没有根、茎、叶的分化',
      'B. 苔藓植物有真正的根，能吸收水分和无机盐',
      'C. 蕨类植物有输导组织，一般长得比较高大',
      'D. 三者都靠孢子繁殖后代',
    ] },
];

/* ══════════════════════════════════════════════════════════════════
   判分
   ══════════════════════════════════════════════════════════════════ */

function run(list, tag) {
  console.log(`\n══ ${tag} ══\n`);
  let right = 0, doubt = 0, wrong = 0;
  const doubts = [], fails = [];

  for (const c of list) {
    let r = null;
    try { r = solvePlants(c); } catch (e) { r = { ans: null, chain: [`抛异常：${e.message}`] }; }
    const got = r ? r.ans : null;
    let mark;
    if (got === c.want) { right++; mark = '✔'; }
    else if (got === null) { doubt++; mark = '疑'; doubts.push({ c, r }); }
    else { wrong++; mark = '✘'; fails.push({ c, got, r }); }
    console.log(`${mark} ${c.id} [${String(c.type).padEnd(16)}] 期望 ${String(c.want).padEnd(3)} 实得 ${String(got ?? '疑').padEnd(3)}  ${c.src}`);
  }

  const answered = right + wrong;
  console.log(`\n── ${tag}汇总 ──`);
  console.log(`硬答 ${answered}：对 ${right}，错 ${wrong}，硬答正确率 ${answered ? (right / answered * 100).toFixed(1) : '0.0'}%`);
  console.log(`报疑 ${doubt}，覆盖率 ${(answered / list.length * 100).toFixed(1)}%`);

  for (const f of fails) {
    console.log(`\n✘ ${f.c.id} 期望 ${f.c.want} 实得 ${f.got}  ${String(f.c.stem).slice(0, 50)}`);
    for (const s of (f.r?.chain || [])) console.log(`    · ${s}`);
  }
  for (const d of doubts) {
    console.log(`\n疑 ${d.c.id} 期望 ${d.c.want}  ${String(d.c.stem).slice(0, 50)}`);
    for (const s of (d.r?.chain || [])) console.log(`    · ${s}`);
  }
  return { right, doubt, wrong };
}

const a = run(CASES, '真题');
const b = run(SHIFTED, '换皮测试（判「会算」还是「背题面」）');

const totalRight = a.right + b.right, totalDoubt = a.doubt + b.doubt, totalWrong = a.wrong + b.wrong;
const totalAnswered = totalRight + totalWrong;
console.log('\n══ 总计 ══');
console.log(`硬答 ${totalAnswered}：对 ${totalRight}，错 ${totalWrong}，硬答正确率 ${totalAnswered ? (totalRight / totalAnswered * 100).toFixed(1) : '0.0'}%`);
console.log(`报疑 ${totalDoubt}，总覆盖率 ${(totalAnswered / (CASES.length + SHIFTED.length) * 100).toFixed(1)}%`);
