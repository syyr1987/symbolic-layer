/**
 * _t_bio_levels.mjs —— 七上第二单元第二章「细胞怎样构成生物体」真题测试
 *
 * 判分三档（沿用规矩）：
 *   对  —— 算出来了，且与标准答案一致
 *   疑  —— 法则层算不出来（返回 null）。按 R-C28 不算错，但记为未覆盖
 *   错  —— 算出来了但答反。这才是设计问题
 *
 * 题目来源：2021-2026 各地中考真题 + 人教版教材课后练习。
 */

import { solveLevels } from './bio/levels_solver.mjs';

const CASES = [
  /* ══════ 细胞分裂 / 生长 / 分化 ══════ */
  {
    id: 'L01', type: 'pickFalse', want: 'D', src: '2025湖北武汉中考',
    stem: '下列关于细胞分裂和分化的叙述，错误的是（ ）',
    opts: [
      'A. 细胞分裂使细胞数目增多',
      'B. 细胞分化形成不同的组织',
      'C. 细胞分裂过程中染色体会复制并均分',
      'D. 细胞分化后细胞内的遗传物质发生变化',
    ],
  },
  {
    id: 'L02', type: 'pickFalse', want: 'D', src: '2023四川自贡中考',
    stem: '如图为动、植物细胞的分裂示意图，下列叙述错误的是（ ）',
    opts: [
      'A. 动、植物细胞分裂的第一步都是细胞核由一个分成两个',
      'B. 动物细胞膜从细胞中部向内凹陷将细胞质缢裂为两部分',
      'C. 植物细胞形成新的细胞膜和细胞壁将细胞质分成两部分',
      'D. 细胞分裂产生的两个子细胞中染色体的形态和数目不同',
    ],
  },
  {
    id: 'L03', type: 'pickTrue', want: 'A', src: '2022辽宁营口中考',
    stem: '下列关于细胞生长、分裂和分化叙述正确的是（ ）',
    opts: [
      'A. 细胞分裂过程中，染色体的变化最明显',
      'B. 细胞生长使细胞数目增多',
      'C. 动物细胞和植物细胞分裂的过程相同',
      'D. 细胞分化导致细胞内的遗传物质发生变化',
    ],
  },
  {
    id: 'L04', type: 'pickTrue', want: 'A', src: '2023内蒙古赤峰中考',
    stem: '小树能够长成参天大树，小鱼可以长成大鱼，下列有关叙述正确的是（ ）',
    opts: [
      'A. 树的细胞分裂时，细胞核中的遗传物质先复制后均分',
      'B. 树和鱼是多细胞生物，其结构层次相同',
      'C. 鱼的细胞分裂时，没有细胞膜凹陷现象的发生',
      'D. 小树和小鱼由小长大，只与细胞的生长与分裂有关',
    ],
  },
  {
    id: 'L05', type: 'pickFalse', want: 'A', src: '2021内蒙古呼和浩特中考',
    stem: '油菜是呼和浩特的主要油料作物之一。下图表示油菜植株的生长发育过程，下面有关说法错误的是（ ）',
    opts: [
      'A. 细胞核内的染色体复制后均分，细胞膜从中部向内凹陷，缢裂成两个细胞',
      'B. 经过细胞的分裂、分化，形成了不同的组织',
      'C. 油菜储藏有机物的组织主要是营养组织，含有叶绿体的营养组织还能进行光合作用',
      'D. 油菜的花是生殖器官，其细胞内的脱氧核糖核酸上有指导油菜发育的全部信息',
    ],
  },
  {
    id: 'L06', type: 'pickFalse', want: 'A', src: '2024河北中考',
    stem: '下列有关细胞分裂和细胞分化的说法，错误的是（ ）',
    opts: [
      'A. 一个草履虫通过细胞分化形成两个草履虫',
      'B. 幼苗生长时，细胞分裂和细胞分化旺盛',
      'C. 受精卵形成新个体离不开细胞分裂和细胞分化',
      'D. 此时我们身体内有些细胞正在进行分裂或分化',
    ],
  },
  {
    id: 'L07', type: 'judge', want: '×', src: '教材课后练习',
    stem: '细胞能够从周围环境中吸收营养物质而持续生长。',
  },
  {
    id: 'L08', type: 'judge', want: '√', src: '教材课后练习',
    stem: '细胞分裂过程中染色体先复制加倍再均等分配到两个子细胞中。',
  },
  {
    id: 'L09', type: 'judge', want: '×', src: '教材课后练习',
    stem: '多细胞生物体内有很多体细胞，体细胞中的染色体数目各不相同。',
  },

  /* ══════ 分裂次数计算 ══════ */
  {
    id: 'L10', type: 'calcDivision', want: 'C', src: '2026中考一轮（通用版）',
    stem: '番茄体细胞中有24条染色体，一个体细胞连续分裂5次，形成的新细胞数、一个新细胞中的染色体数分别为（ ）',
    opts: ['A. 5个，12条', 'B. 16个，24条', 'C. 32个，24条', 'D. 10个，48条'],
  },
  {
    id: 'L11', type: 'calcDivision', want: 'A', src: '中考真题（玉米）',
    stem: '玉米体细胞的细胞核中含有10对染色体，其一个细胞连续分裂4次后形成的新细胞数目和细胞核内的染色体数是（ ）',
    opts: ['A. 16个和10对', 'B. 8个和10对', 'C. 16个和40对', 'D. 8个和40对'],
  },
  {
    id: 'L12', type: 'calcDivision', want: 'B', src: '中考真题（洋葱）',
    stem: '洋葱体细胞中有16条染色体，1个细胞连续分裂3次后形成的新细胞数目和一个新细胞中的染色体数是（ ）',
    opts: ['A. 6个，16条', 'B. 8个，16条', 'C. 8个，48条', 'D. 6个，8条'],
  },

  /* ══════ 结构层次 ══════ */
  {
    id: 'L13', type: 'layerOf', want: 'C', src: '2024江苏南京中考', targetLayer: '器官',
    stem: '下列结构层次中，属于器官的是（ ）',
    opts: ['A. 番茄果肉细胞', 'B. 番茄果肉', 'C. 番茄果实', 'D. 一株番茄'],
  },
  {
    id: 'L14', type: 'layerDiff', want: 'D', src: '2026福建厦门中考',
    stem: '人体具有而绿色开花植物不具有的结构层次是（ ）',
    opts: ['A. 细胞', 'B. 组织', 'C. 器官', 'D. 系统'],
  },
  {
    id: 'L15', type: 'layerOrder', want: 'B', src: '2025山东菏泽中考', kind: '植物',
    stem: '绿色开花植物体的结构层次从微观到宏观依次是（ ）',
    opts: [
      'A. 细胞→组织→器官→系统→个体',
      'B. 细胞→组织→器官→个体',
      'C. 细胞→器官→组织→系统→个体',
      'D. 组织→细胞→器官→个体',
    ],
  },
  {
    id: 'L16', type: 'layerOf', want: 'C', src: '2026河北中考', name: '葡萄种子',
    stem: '葡萄籽是葡萄的种子，它含有的花青素可以保护细胞免受紫外线的伤害。葡萄种子在绿色开花植物体的结构层次中属于（ ）',
    opts: ['A. 细胞', 'B. 组织', 'C. 器官', 'D. 个体'],
  },
  {
    id: 'L17', type: 'layerOf', want: 'B', src: '2023甘肃陇南中考', name: '苹果',
    stem: '苹果是一种常见的水果，它属于植物体的（ ）',
    opts: ['A. 细胞', 'B. 器官', 'C. 组织', 'D. 系统'],
  },
  {
    id: 'L18', type: 'layerOf', want: 'C', src: '2022山东威海中考', name: '茶叶',
    stem: '茶叶由茶树的嫩叶加工而成。从植物体的结构层次看，茶叶属于（ ）',
    opts: ['A. 细胞', 'B. 组织', 'C. 器官', 'D. 系统'],
  },
  {
    id: 'L19', type: 'sameLayer', want: 'B', src: '2022山东淄博中考', name: '槐米',
    stem: '《本草纲目》记载：槐米（槐的花）有解毒、明目等功效。与槐米同属一个结构层次的是（ ）',
    opts: ['A. 叶肉', 'B. 皮肤', 'C. 神经元', 'D. 大熊猫'],
  },
  {
    id: 'L20', type: 'sameLayer', want: 'C', src: '2026重庆模拟卷', name: '胃',
    stem: '下列选项中，与“胃”属于同一结构层次的是（ ）',
    opts: ['A. 血液', 'B. 神经元', 'C. 皮肤', 'D. 口腔上皮'],
  },
  {
    id: 'L21', type: 'layerOrder', want: 'A', src: '2024黑龙江牡丹江中考', kind: '植物',
    stem: '樱桃树的结构层次从微观到宏观依次是（ ）',
    opts: [
      'A. 细胞→组织→器官→植物体',
      'B. 组织→细胞→器官→植物体',
      'C. 细胞→器官→组织→植物体',
      'D. 组织→器官→细胞→植物体',
    ],
  },
  {
    id: 'L22', type: 'judge', want: '×', src: '教材课后练习',
    stem: '多细胞生物体内细胞是随机堆砌在一起的。',
  },
  {
    id: 'L23', type: 'judge', want: '√', src: '教材课后练习',
    stem: '胃腺细胞和胃壁肌肉细胞在同一器官内，却属于不同的组织。',
  },
  {
    id: 'L24', type: 'judge', want: '√', src: '教材课后练习',
    stem: '同一受精卵经细胞的分裂和分化，所产生的细胞内的染色体数量是一样的。',
  },

  /* ══════ 组织 ══════ */
  {
    id: 'L25', type: 'funcToTissue', want: 'C', src: '2026中考一轮（通用版）',
    stem: '心脏通过心房与心室的收缩和舒张为人体内的血液运输提供动力，由此可知，心脏中起收缩和舒张作用的组织主要是（ ）',
    opts: ['A. 上皮组织', 'B. 神经组织', 'C. 肌肉组织', 'D. 结缔组织'],
  },
  {
    id: 'L26', type: 'pickTrue', want: 'C', src: '2024四川达州中考',
    stem: '如图表示植物体的不同结构层次，下列说法正确的是（ ）',
    opts: [
      'A. 图中a过程产生的新细胞染色体数量减半',
      'B. “藕断丝连”中的丝来自植物体的营养组织',
      'C. 同图中所示植物体相比，熊猫特有的结构层次是系统',
      'D. 水绵是多细胞植物，同成一样由根茎叶等器官组成',
    ],
  },
  {
    id: 'L27', type: 'funcToTissue', want: 'D', src: '教材课后练习',
    stem: '“藕断丝连”是常见的现象，这里的“丝”来自植物体的什么组织（ ）',
    opts: ['A. 保护组织', 'B. 营养组织', 'C. 分生组织', 'D. 输导组织'],
  },
  {
    id: 'L28', type: 'funcToTissue', want: 'A', src: '2026中考一轮（柳树）',
    stem: '“一树春风千万枝，嫩于金色软于丝。”早春时节，柳树的枝条能快速长出嫩绿新芽，枝条迅速伸长变粗，这主要是因为柳树枝条中存在（ ）',
    opts: ['A. 分生组织', 'B. 营养组织', 'C. 保护组织', 'D. 输导组织'],
  },
  {
    id: 'L29', type: 'layerOf', want: 'B', src: '2026广州模拟卷', name: '芹菜茎中的筋',
    stem: '从结构层次上看，芹菜茎中的“筋”属于（ ）',
    opts: ['A. 细胞', 'B. 组织', 'C. 器官', 'D. 系统'],
  },
  {
    id: 'L30', type: 'pickFalse', want: 'C', src: '2026中考一轮（人体组织）',
    stem: '由形态相似、结构功能相同的细胞组合在一起构成了组织。关于人体组织的叙述，错误的是（ ）',
    opts: [
      'A. 血液和骨组织属于结缔组织',
      'B. 肌肉组织具有收缩和舒张的功能',
      'C. 皮肤的分泌物具有杀菌作用，皮肤属于保护组织',
      'D. 神经组织主要由神经细胞构成，能够接受刺激后产生兴奋和传导兴奋',
    ],
  },
  {
    id: 'L31', type: 'organTissue', want: 'ABC', src: '教材课后练习',
    stem: '皮肤在人体表面起到保护作用，当皮肤划破时人会感到疼痛，有时会流血。皮肤中可能包含了哪几种组织（ ）',
    name: '皮肤',
    opts: ['A. 上皮组织', 'B. 神经组织', 'C. 结缔组织', 'D. 肌肉组织'],
  },

  /* ══════ 单细胞生物 ══════ */
  {
    id: 'L32', type: 'pickUnicellular', want: 'A', src: '2022山东威海中考',
    stem: '下列细胞中，可以独立完成营养、呼吸、排泄、运动等各种复杂生命活动的是（ ）',
    opts: ['A. 草履虫', 'B. 人的肌肉细胞', 'C. 玉米的根毛细胞', 'D. 洋葱鳞片叶内表皮细胞'],
  },
  {
    id: 'L33', type: 'parameciumExp', want: 'A', src: '2024山东枣庄中考',
    stem: '在洁净的载玻片中央滴一滴草履虫培养液，在A处滴一滴质量分数为5％的食盐水溶液，B处滴一滴质量分数为5％的葡萄糖溶液，用牙签分别划通，发现草履虫最终都向B运动。该实验不能证明的是（ ）',
    opts: [
      'A. 草履虫是单细胞生物',
      'B. 草履虫能够运动',
      'C. 草履虫具有应激性',
      'D. 环境能够影响生物',
    ],
  },
  {
    id: 'L34', type: 'pickUnicellular', want: 'A', src: '2025福建中考',
    stem: '以下属于单细胞生物的是（ ）',
    opts: ['A. 衣藻', 'B. 肾蕨', 'C. 香菇', 'D. 蛔虫'],
  },
  {
    id: 'L35', type: 'judge', want: '×', src: '教材课后练习',
    stem: '草履虫具有比较复杂的结构，这是细胞分裂和分化的结果。',
  },
  {
    id: 'L36', type: 'judge', want: '×', src: '教材课后练习',
    stem: '多细胞生物的细胞一定比单细胞生物大。',
  },
  {
    id: 'L37', type: 'paramecium', want: '靠纤毛的摆动在水中旋转前进', src: '教材正文',
    stem: '草履虫靠什么结构、怎样运动？',
    name: '纤毛',
  },
  {
    id: 'L38', type: 'paramecium', want: '氧的摄入、二氧化碳的排出都通过表膜', src: '教材正文',
    stem: '草履虫的气体交换通过什么结构进行？',
    name: '表膜',
  },
  {
    id: 'L39', type: 'paramecium', want: '不能消化的食物残渣，从胞肛排出', src: '教材正文',
    stem: '草履虫不能消化的食物残渣从哪里排出？',
    name: '胞肛',
  },
  {
    id: 'L40', type: 'paramecium', want: '把体内多余的水分和废物收集起来，排到体外', src: '教材正文',
    stem: '草履虫体内多余的水分和废物由什么结构收集并排出？',
    name: '收集管',
  },
];

/* ══════════════════════════════════════════════════════════════════ */

let right = 0, doubt = 0, wrong = 0;
const doubts = [], fails = [];

console.log('══ 七上第二单元第二章 细胞怎样构成生物体 ══\n');

for (const c of CASES) {
  let r = null;
  try {
    r = solveLevels(c);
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
  console.log(`${mark} ${c.id} [${c.type.padEnd(12)}] 期望 ${want} 实得 ${shown}  ${c.src}`);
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
   换皮测试 —— 判「会算」还是「背题面」

   把真题里的对象、场景换掉，题干结构不变。
   换皮还能答对 → 法则在算；崩了 → 记的是题面。
   ══════════════════════════════════════════════════════════════════ */

const SHIFTED = [
  { id: 'S01', type: 'layerOf', want: 'C', src: '换皮自L16', name: '西瓜籽',
    stem: '西瓜籽在绿色开花植物体的结构层次中属于（ ）',
    opts: ['A. 细胞', 'B. 组织', 'C. 器官', 'D. 个体'] },
  { id: 'S02', type: 'layerOf', want: 'B', src: '换皮自L17', name: '梨',
    stem: '梨是一种常见的水果，它属于植物体的（ ）',
    opts: ['A. 细胞', 'B. 器官', 'C. 组织', 'D. 系统'] },
  { id: 'S03', type: 'layerOf', want: 'C', src: '换皮自L18', name: '烟叶',
    stem: '烟叶由烟草的叶片加工而成。从植物体的结构层次看，烟叶属于（ ）',
    opts: ['A. 细胞', 'B. 组织', 'C. 器官', 'D. 系统'] },
  { id: 'S04', type: 'sameLayer', want: 'B', src: '换皮自L19', name: '菊花',
    stem: '菊花有清肝明目等功效。与菊花同属一个结构层次的是（ ）',
    opts: ['A. 果肉', 'B. 肺', 'C. 神经细胞', 'D. 一只猫'] },
  { id: 'S05', type: 'sameLayer', want: 'C', src: '换皮自L20', name: '心脏',
    stem: '下列选项中，与“心脏”属于同一结构层次的是（ ）',
    opts: ['A. 软骨', 'B. 红细胞', 'C. 肝脏', 'D. 皮肤上皮'] },
  { id: 'S06', type: 'funcToTissue', want: 'C', src: '换皮自L25',
    stem: '膀胱通过壁内平滑肌的收缩和舒张将尿液排出体外，起收缩和舒张作用的组织主要是（ ）',
    opts: ['A. 上皮组织', 'B. 神经组织', 'C. 肌肉组织', 'D. 结缔组织'] },
  { id: 'S07', type: 'funcToTissue', want: 'D', src: '换皮自L27',
    stem: '折断甘蔗时出现的“丝丝缕缕”的纤维，这些纤维来自植物体的什么组织（ ）',
    opts: ['A. 保护组织', 'B. 营养组织', 'C. 分生组织', 'D. 输导组织'] },
  { id: 'S08', type: 'calcDivision', want: 'B', src: '换皮自L10',
    stem: '水稻体细胞中有24条染色体，一个体细胞连续分裂4次，形成的新细胞数、一个新细胞中的染色体数分别为（ ）',
    opts: ['A. 4个，24条', 'B. 16个，24条', 'C. 16个，12条', 'D. 8个，24条'] },
  { id: 'S09', type: 'pickUnicellular', want: 'A', src: '换皮自L34',
    stem: '以下属于单细胞生物的是（ ）',
    opts: ['A. 变形虫', 'B. 苔藓', 'C. 木耳', 'D. 蚯蚓'] },
  { id: 'S10', type: 'judge', want: '×', src: '换皮自L24',
    stem: '同一受精卵经细胞的分裂和分化，所产生的细胞内的遗传物质各不相同。' },

  /* ── 第二批：专打判断题。这一章 judge/pickTrue/pickFalse 占 14 道，
        靠规则表匹配，最需要验证是不是只会背原题面。 ── */
  { id: 'S11', type: 'judge', want: '×', src: '换皮自L07',
    stem: '只要外界条件适宜，细胞就可以无限制地生长下去。' },
  { id: 'S12', type: 'judge', want: '√', src: '换皮自L08',
    stem: '细胞分裂时，染色体复制后平均分成完全相同的两份，分别进入两个新细胞。' },
  { id: 'S13', type: 'pickFalse', want: 'D', src: '换皮自L01',
    stem: '关于细胞分裂与细胞分化，下列说法错误的是（ ）',
    opts: [
      'A. 细胞分裂使细胞的数量增加',
      'B. 细胞分化产生了不同的组织',
      'C. 分裂时染色体先复制再均分到两个子细胞',
      'D. 细胞分化以后细胞里的遗传物质发生了变化',
    ] },
  { id: 'S14', type: 'judge', want: '×', src: '换皮自L05-A（把主语点明）',
    stem: '植物细胞分裂时，细胞膜从细胞中部向内凹陷，缢裂成两个细胞。' },
  { id: 'S15', type: 'judge', want: '×', src: '换皮自L04-B',
    stem: '人体具有系统这一结构层次，柳树也同样具有系统这一结构层次。' },
  { id: 'S16', type: 'funcToTissue', want: 'A', src: '换皮自L28',
    stem: '水稻的茎能不断长高、加粗，这主要与茎中哪一组织有关（ ）',
    opts: ['A. 分生组织', 'B. 保护组织', 'C. 输导组织', 'D. 机械组织'] },
  { id: 'S17', type: 'layerOf', want: 'C', src: '换皮自L16',
    stem: '花生米在绿色开花植物体的结构层次中属于（ ）',
    opts: ['A. 细胞', 'B. 组织', 'C. 器官', 'D. 系统'] },
  { id: 'S18', type: 'sameLayer', want: 'C', src: '换皮自L20',
    stem: '与“肝脏”属于同一结构层次的是（ ）',
    opts: ['A. 血液', 'B. 口腔上皮', 'C. 心脏', 'D. 神经元'] },
  { id: 'S19', type: 'judge', want: '×', src: '换皮自L30-C',
    stem: '皮肤能分泌汗液和皮脂，具有保护作用，因此皮肤属于保护组织。' },
  { id: 'S20', type: 'calcDivision', want: 'B', src: '换皮自L10',
    stem: '某种生物的体细胞中有 8 条染色体，连续分裂 4 次后，形成的新细胞数目和每个新细胞中的染色体数分别是（ ）',
    n: 4, chrom: 8,
    opts: ['A. 8 个、8 条', 'B. 16 个、8 条', 'C. 16 个、4 条', 'D. 8 个、4 条'] },
  { id: 'S21', type: 'pickTrue', want: 'A', src: '跨类群混淆（人造）',
    stem: '下列关于组织的叙述，正确的是（ ）',
    opts: [
      'A. 血液和骨组织都属于结缔组织',
      'B. 皮肤覆盖在体表，属于保护组织',
      'C. 洋葱鳞片叶表皮属于上皮组织',
      'D. 植物体内的导管属于机械组织',
    ] },
];

console.log('\n══ 换皮测试（判「会算」还是「背题面」） ══\n');
let sRight = 0, sDoubt = 0, sWrong = 0;
const sDoubts = [], sFails = [];

for (const c of SHIFTED) {
  let r = null;
  try { r = solveLevels(c); } catch (e) { r = { ans: null, chain: [`抛异常：${e.message}`] }; }
  const got = r ? r.ans : null;
  let mark;
  if (got === c.want) { sRight++; mark = '✔'; }
  else if (got === null) { sDoubt++; mark = '疑'; sDoubts.push({ c, r }); }
  else { sWrong++; mark = '✘'; sFails.push({ c, got, r }); }
  console.log(`${mark} ${c.id} [${c.type.padEnd(12)}] 期望 ${String(c.want).padEnd(3)} 实得 ${String(got ?? '疑').padEnd(3)}  ${c.src}`);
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
