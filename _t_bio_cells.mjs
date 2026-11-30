/**
 * _t_bio_cells.mjs —— 七上第二单元第一章「细胞是生命活动的基本单位」真题测试
 *
 * 判分三档（沿用第一章的规矩）：
 *   对  —— 算出来了，且与标准答案一致
 *   疑  —— 法则层算不出来（返回 null）。按 R-C28 不算错，但记为未覆盖
 *   错  —— 算出来了但答反。这才是设计问题
 *
 * 题目来源：2021-2026 各地中考真题 + 人教版教材课后练习。
 * 每道题都标了 type —— type 就是「这题该用哪条法则去算」。
 */

import { solveCells } from './bio/cells_solver.mjs';

const CASES = [
  /* ══════ 共有结构 ══════ */
  {
    id: 'C01', type: 'common', want: 'B', src: '2021西宁中考',
    stem: '荠菜的叶肉细胞与大山雀的体细胞都含有的结构是（ ）①细胞壁②细胞膜③细胞质④线粒体⑤液泡⑥细胞核⑦叶绿体',
    pair: ['荠菜', '大山雀'], codes: true,
    opts: ['A. ①②③④', 'B. ②③④⑥', 'C. ③④⑤⑥', 'D. ①③⑤⑦'],
  },
  {
    id: 'C02', type: 'common', want: 'C', src: '2025江苏泰州中考',
    stem: '“两个黄鹂鸣翠柳”诗句中描述的“黄鹂”和“柳”细胞中共有的结构是（ ）',
    pair: ['黄鹂', '柳'],
    opts: ['A. 细胞壁', 'B. 叶绿体', 'C. 线粒体', 'D. 液泡'],
  },
  {
    id: 'C03', type: 'common', want: 'B', src: '2024四川成都中考',
    stem: '动物细胞和植物细胞都有的能量转换器是（ ）',
    pair: ['动物细胞', '植物细胞'],
    opts: ['A. 叶绿体', 'B. 线粒体', 'C. 液泡', 'D. 细胞壁'],
  },

  /* ══════ 特有 / 不具有 ══════ */
  {
    id: 'C04', type: 'animalLacks', want: 'A', src: '2025河北中考',
    stem: '“一花不是春，孤雁难成行。”下列细胞结构中，雁不具有的是（ ）',
    opts: ['A. 细胞壁', 'B. 细胞膜', 'C. 细胞质', 'D. 细胞核'],
  },
  {
    id: 'C05', type: 'only', want: 'A', src: '2024广东深圳中考',
    stem: '“禾苗青青，麦浪滚滚；游鱼嬉戏，秋雁远去……”从细胞的基本结构分析，上述生物的区别是有无（ ）',
    pair: ['禾苗', '游鱼'],
    opts: ['A. 细胞壁', 'B. 细胞膜', 'C. 细胞质', 'D. 细胞核'],
  },
  {
    id: 'C06', type: 'only', want: 'A', src: '2024福建中考',
    stem: '莺、桃、竹三者结构和功能的基本单位是细胞。与莺相比，桃特有的细胞结构是（ ）',
    pair: ['桃', '莺'],
    opts: ['A. 细胞壁', 'B. 细胞膜', 'C. 细胞质', 'D. 细胞核'],
  },

  /* ══════ 结构 → 功能 ══════ */
  {
    id: 'C07', type: 'func', want: 'C', src: '2025福建中考', organelle: '叶绿体', kw: '能量转换器',
    stem: '细胞中叶绿体的功能是（ ）',
    opts: ['A. 起支持作用', 'B. 细胞控制中心', 'C. 能量转换器', 'D. 控制物质进出'],
  },

  /* ══════ 描述 → 结构 ══════ */
  {
    id: 'C08', type: 'byDesc', want: 'B', src: '2026福建厦门中考',
    stem: '植物细胞中，能将光能转变成化学能的结构是（ ）',
    opts: ['A. 线粒体', 'B. 叶绿体', 'C. 细胞核', 'D. 液泡'],
  },
  {
    id: 'C09', type: 'byDesc', want: 'C', src: '2025山东菏泽中考',
    stem: '“糖拌西红柿”时，盘中会析出许多汁液，这些汁液主要来自细胞的（ ）',
    opts: ['A. 细胞壁', 'B. 细胞膜', 'C. 液泡', 'D. 叶绿体'],
  },
  {
    id: 'C10', type: 'byDesc', want: 'B', src: '2026南京模拟',
    stem: '用水浸泡菠菜后，水不会变绿；但用开水烫菠菜后，水会变绿。这是因为开水破坏了细胞中的（ ）',
    opts: ['A. 细胞壁', 'B. 细胞膜', 'C. 细胞核', 'D. 叶绿体'],
  },
  {
    id: 'C11', type: 'byDesc', want: 'C', src: '2026成都模拟',
    stem: '克隆羊“多莉”的遗传物质全部来自供核母羊，这说明细胞中控制遗传的结构是（ ）',
    opts: ['A. 细胞膜', 'B. 细胞质', 'C. 细胞核', 'D. 线粒体'],
  },
  {
    id: 'C12', type: 'byDesc', want: 'C', src: '2021无锡中考',
    stem: '在细胞中起类似“大脑”控制作用的结构是（ ）',
    opts: ['A. 细胞膜', 'B. 细胞质', 'C. 细胞核', 'D. 线粒体'],
  },
  {
    id: 'C13', type: 'byDesc', want: 'C', src: '2025黑龙江齐齐哈尔中考（派生）',
    stem: '榨取橙汁时，汁液主要来自细胞的（ ）',
    opts: ['A. 细胞壁', 'B. 细胞质', 'C. 液泡', 'D. 细胞核'],
  },

  /* ══════ 计算 ══════ */
  {
    id: 'C14', type: 'calc', want: 'B', src: '2021鞍山中考',
    stem: '下列关于显微镜的使用及相关实验操作过程的叙述，正确的是（ ）目镜为15×、物镜为40×的镜头组合放大倍数是600倍',
    opts: [
      'A. 低倍物镜转换为高倍物镜后，调成小光圈和平面镜，使视野变亮',
      'B. 目镜为15×、物镜为40×的镜头组合放大倍数是600倍',
      'C. 调节粗准焦螺旋使物镜下降时，眼睛要看着目镜',
      'D. 观察叶片结构时，视野上方出现气泡，将玻片标本向上移动，可使气泡移出视野',
    ],
  },
  {
    id: 'C15', type: 'calcMin', want: '3号', src: '人教版教材课后练习',
    stem: '用下列四台显微镜观察洋葱鳞片叶内表皮细胞，视野中细胞数最多的是几号显微镜（ ）',
    combos: [[5, 40], [10, 40], [10, 4], [12.5, 10]],
    opts: ['1号', '2号', '3号', '4号'],
  },

  /* ══════ 陈述真伪（教材课后练习） ══════ */
  { id: 'C16', type: 'judge', want: '√', src: '教材练习', stem: '对光完成的标志是要看到明亮的圆形视野' },
  { id: 'C17', type: 'judge', want: '×', src: '教材练习', stem: '用显微镜观察英文字母“P”，看到的物像是“b”' },
  { id: 'C18', type: 'judge', want: '√', src: '教材练习', stem: '当光线较暗时，用反光镜的凹面来对光' },
  { id: 'C19', type: 'judge', want: '×', src: '教材练习', stem: '要想观察血液中的红细胞，可以将实验材料制成切片进行观察' },
  { id: 'C20', type: 'judge', want: '×', src: '教材练习', stem: '制作临时装片时，实验材料越大越有利于观察到细胞' },
  { id: 'C21', type: 'judge', want: '×', src: '教材练习', stem: '绿色植物的每个细胞都含有线粒体和叶绿体' },
  { id: 'C22', type: 'judge', want: '×', src: '教材练习', stem: '细胞中的物质都是由细胞自己制造的' },
  { id: 'C23', type: 'judge', want: '×', src: '教材练习', stem: '细胞不需要的物质一定不能通过细胞膜' },
  { id: 'C24', type: 'judge', want: '×', src: '教材练习', stem: '所有细胞都含有叶绿体和线粒体，它们是细胞中的能量转换器' },
  { id: 'C25', type: 'judge', want: '×', src: '2024河南中考', stem: '动物细胞和植物细胞都有细胞壁' },
  { id: 'C26', type: 'judge', want: '×', src: '2024河南中考', stem: '动物细胞和植物细胞都有液泡' },
  { id: 'C27', type: 'judge', want: '√', src: '2024河南中考', stem: '动植物细胞都有细胞核' },

  /* ══════ 逐项判真伪 ══════ */
  {
    id: 'C28', type: 'pickFalse', want: 'A', src: '2021西宁中考',
    stem: '下列有关显微镜使用的叙述中，错误的是（ ）',
    opts: [
      'A. 由低倍镜换上高倍镜后视野内细胞数目增多',
      'B. 目镜和物镜都能放大物像',
      'C. 对光时若视野较暗应选用凹面镜、大光圈',
      'D. 要使视野中已见物像更加清晰可略微转动细准焦螺旋',
    ],
  },
  {
    id: 'C29', type: 'pickTrue', want: 'A', src: '2021东营中考',
    stem: '下列关于显微镜及其操作的叙述，正确的是（ ）',
    opts: [
      'A. 由低倍镜换高倍镜后，视野变暗，物镜镜头与玻片间的距离变短',
      'B. 由低倍镜换高倍镜后，调节粗准焦螺旋至物像清晰',
      'C. 若将视野左上方的物像移至视野中央，应向右下方移动装片',
      'D. 使视野变亮的方法是缩小光圈或改用平面镜',
    ],
  },
  {
    id: 'C30', type: 'pickFalse', want: 'D', src: '2021广元中考',
    stem: '下列有关细胞结构与功能的叙述不正确的是（ ）',
    opts: [
      'A. 细胞膜具有选择透过性',
      'B. 线粒体是呼吸作用的主要场所',
      'C. 细胞核控制着生物的发育和遗传',
      'D. 叶绿体将光能直接储存在有机物中',
    ],
  },
  {
    id: 'C31', type: 'pickTrue', want: 'C', src: '2021锦州中考',
    stem: '下列有关动植物细胞结构的描述正确的是（ ）',
    opts: [
      'A. 动植物细胞都有细胞壁',
      'B. 液泡主要存在于动物细胞中',
      'C. 细胞核是细胞的控制中心',
      'D. 细胞膜起保护和支持的作用',
    ],
  },
  {
    id: 'C32', type: 'pickTrue', want: 'D', src: '2024河南中考',
    stem: '下列关于动植物细胞结构的叙述，正确的是（ ）',
    opts: [
      'A. 动物细胞和植物细胞都有细胞壁',
      'B. 动物细胞和植物细胞都有液泡',
      'C. 植物细胞具有叶绿体，动物细胞没有',
      'D. 动植物细胞都有细胞核',
    ],
  },
];

/* ══════════════════════════════════════════════════════════════════ */

let right = 0, doubt = 0, wrong = 0;
const doubts = [], fails = [];

console.log('══ 七上第二单元第一章 细胞 ══\n');

for (const c of CASES) {
  let r = null;
  try {
    r = solveCells(c);
  } catch (e) {
    r = { ans: null, chain: [`抛异常：${e.message}`] };
  }
  const got = r ? r.ans : null;
  let mark;
  if (got === c.want) { right++; mark = '✔'; }
  else if (got === null) { doubt++; mark = '疑'; doubts.push({ c, r }); }
  else { wrong++; mark = '✘'; fails.push({ c, got, r }); }

  const want = String(c.want).padEnd(3);
  const shown = String(got ?? '疑').padEnd(3);
  console.log(`${mark} ${c.id} [${c.type.padEnd(11)}] 期望 ${want} 实得 ${shown}  ${c.src}`);
}

console.log('\n── 汇总 ──');
const answered = right + wrong;
console.log(`硬答 ${answered}：对 ${right}，错 ${wrong}，硬答正确率 ${answered ? (right / answered * 100).toFixed(1) : '0.0'}%`);
console.log(`报疑 ${doubt}，覆盖率 ${(answered / CASES.length * 100).toFixed(1)}%`);

if (fails.length) {
  console.log('\n── 判错（设计问题，必须修） ──');
  for (const f of fails) {
    console.log(`\n✘ ${f.c.id} 期望 ${f.c.want} 实得 ${f.got}`);
    console.log(`  ${f.c.stem.slice(0, 70)}`);
    for (const s of (f.r?.chain || [])) console.log(`    · ${s}`);
  }
}

if (doubts.length) {
  console.log('\n── 报疑（法则未覆盖，记缺口） ──');
  for (const d of doubts) {
    console.log(`\n疑 ${d.c.id} 期望 ${d.c.want}`);
    console.log(`  ${d.c.stem.slice(0, 70)}`);
    for (const s of (d.r?.chain || [])) console.log(`    · ${s}`);
  }
}

/* ══════════════════════════════════════════════════════════════════
   换皮测试 —— 判 100% 到底是「会算」还是「背题面」

   把真题里的生物名、生活场景换掉，题干结构不变。
   如果换皮后还能答对，说明法则在算；如果崩了，说明记的是题面。
   这是 13:35 那条「鹈鹕骑车换皮即崩」的自我检查。
   ══════════════════════════════════════════════════════════════════ */

const SHIFTED = [
  { id: 'S01', type: 'common', want: 'C', src: '换皮自C02',
    stem: '“两个黄鹂鸣翠柳”改：麻雀和松树细胞中共有的结构是（ ）',
    pair: ['麻雀', '松树'], opts: ['A. 细胞壁', 'B. 叶绿体', 'C. 线粒体', 'D. 液泡'] },
  { id: 'S02', type: 'only', want: 'A', src: '换皮自C05',
    stem: '小麦和鲫鱼在细胞基本结构上的区别是有无（ ）',
    pair: ['小麦', '鲫鱼'], opts: ['A. 细胞壁', 'B. 细胞膜', 'C. 细胞质', 'D. 细胞核'] },
  { id: 'S03', type: 'only', want: 'A', src: '换皮自C06',
    stem: '与蝴蝶相比，苹果特有的细胞结构是（ ）',
    pair: ['苹果', '蝴蝶'], opts: ['A. 细胞壁', 'B. 细胞膜', 'C. 细胞质', 'D. 细胞核'] },
  { id: 'S04', type: 'animalLacks', want: 'A', src: '换皮自C04',
    stem: '下列细胞结构中，蚯蚓不具有的是（ ）',
    opts: ['A. 细胞壁', 'B. 细胞膜', 'C. 细胞质', 'D. 细胞核'] },
  { id: 'S05', type: 'byDesc', want: 'C', src: '换皮自C09',
    stem: '“糖拌黄瓜”时，盘中会析出许多汁液，这些汁液主要来自细胞的（ ）',
    opts: ['A. 细胞壁', 'B. 细胞膜', 'C. 液泡', 'D. 叶绿体'] },
  { id: 'S06', type: 'byDesc', want: 'B', src: '换皮自C10',
    stem: '用水浸泡青菜后，水不会变绿；但用开水烫青菜后，水会变绿。这是因为开水破坏了细胞中的（ ）',
    opts: ['A. 细胞壁', 'B. 细胞膜', 'C. 细胞核', 'D. 叶绿体'] },
  { id: 'S07', type: 'byDesc', want: 'C', src: '换皮自C11',
    stem: '克隆猴“中中”的遗传物质全部来自供核母猴，这说明细胞中控制遗传的结构是（ ）',
    opts: ['A. 细胞膜', 'B. 细胞质', 'C. 细胞核', 'D. 线粒体'] },
  { id: 'S08', type: 'byDesc', want: 'C', src: '换皮自C13',
    stem: '榨取西瓜汁时，汁液主要来自细胞的（ ）',
    opts: ['A. 细胞壁', 'B. 细胞质', 'C. 液泡', 'D. 细胞核'] },
  { id: 'S09', type: 'byDesc', want: 'B', src: '换皮自C08',
    stem: '植物细胞中，能将光能转化成化学能的结构是（ ）',
    opts: ['A. 线粒体', 'B. 叶绿体', 'C. 细胞核', 'D. 液泡'] },
  { id: 'S10', type: 'byDesc', want: 'A', src: '换皮自C12',
    stem: '细胞中起类似“司令部”指挥作用的结构是（ ）',
    opts: ['A. 细胞核', 'B. 细胞质', 'C. 细胞膜', 'D. 线粒体'] },
];

console.log('\n══ 换皮测试（判「会算」还是「背题面」） ══\n');
let sRight = 0, sDoubt = 0, sWrong = 0;
const sDoubts = [], sFails = [];

for (const c of SHIFTED) {
  let r = null;
  try { r = solveCells(c); } catch (e) { r = { ans: null, chain: [`抛异常：${e.message}`] }; }
  const got = r ? r.ans : null;
  let mark;
  if (got === c.want) { sRight++; mark = '✔'; }
  else if (got === null) { sDoubt++; mark = '疑'; sDoubts.push({ c, r }); }
  else { sWrong++; mark = '✘'; sFails.push({ c, got, r }); }
  console.log(`${mark} ${c.id} [${c.type.padEnd(11)}] 期望 ${String(c.want).padEnd(3)} 实得 ${String(got ?? '疑').padEnd(3)}  ${c.src}`);
}

console.log('\n── 换皮汇总 ──');
const sAnswered = sRight + sWrong;
console.log(`硬答 ${sAnswered}：对 ${sRight}，错 ${sWrong}，硬答正确率 ${sAnswered ? (sRight / sAnswered * 100).toFixed(1) : '0.0'}%`);
console.log(`报疑 ${sDoubt}，覆盖率 ${(sAnswered / SHIFTED.length * 100).toFixed(1)}%`);

for (const f of sFails) {
  console.log(`\n✘ ${f.c.id} 期望 ${f.c.want} 实得 ${f.got}  ${f.c.stem.slice(0, 50)}`);
  for (const s of (f.r?.chain || [])) console.log(`    · ${s}`);
}
for (const d of sDoubts) {
  console.log(`\n疑 ${d.c.id} 期望 ${d.c.want}  ${d.c.stem.slice(0, 50)}`);
  for (const s of (d.r?.chain || [])) console.log(`    · ${s}`);
}

