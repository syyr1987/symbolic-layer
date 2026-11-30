/**
 * _t_bio_human_origin.mjs —— 第四单元第一章「人的由来」真题测试
 *
 * 真题 30 道 + 换皮 13 道。
 * 本章三节三种形态：起源考链、生殖考表、青春期考特征与数值。
 * 换皮重点：换地区、换说法、换方向（正问反问）、换主语。
 */

import { solveHumanOrigin } from './bio/human_origin_solver.mjs';

/* ══════════════════════════════════════════════════════════════════
   真题
   ══════════════════════════════════════════════════════════════════ */

const REAL = [
  /* ── 第一节 人类的起源和发展 ── */
  {
    id: 'V01', type: 'originAncestor', want: 'C', src: '2024黑龙江牡丹江中考',
    stem: '现代类人猿和人类的共同祖先是（　）',
    opts: ['A. 黑猩猩', 'B. 大猩猩', 'C. 森林古猿', 'D. 长臂猿'],
  },
  {
    id: 'V02', type: 'lucyEvidence', want: 'A', src: '2025四川成都中考',
    stem: '距今300万年前的少女露西的骨骼化石，是研究人类起源问题的直接证据。根据她的骨骼特征，可以推测出她（　）',
    opts: ['A. 能够两足直立行走', 'B. 能够制造和使用工具', 'C. 能够使用火', 'D. 能够使用语言'],
  },
  {
    id: 'V03', type: 'pickFalse', want: 'D', src: '2024云南中考',
    stem: '下列关于从猿到人的进化过程的叙述，错误的是（　）',
    opts: [
      'A. 由四肢着地逐渐发展为直立行走',
      'B. 在群体生活中产生了语言',
      'C. 制造的工具越来越复杂',
      'D. 骨骼形态始终不变',
    ],
  },
  {
    id: 'V04', type: 'evolveOrder', want: 'C', src: '2024广东揭阳期末',
    stem: '从古猿到人的进化过程，按时间先后顺序，各阶段的正确排序是（　）①古猿从树栖生活转为地面生活 ②产生了语言 ③学会制造和使用工具 ④四肢行走转为双足直立行走',
    opts: ['A. ①②③④', 'B. ①③④②', 'C. ①④③②', 'D. ④①③②'],
  },
  {
    id: 'V05', type: 'judge', want: '×', src: '2025山东济南中考模拟',
    claim: '人与猿分界的重要标志是制造工具和学会用火。',
  },
  {
    id: 'V06', type: 'factOpinion', want: 'B', src: '2025中考一轮复习·学科网',
    stem: '下列关于人类起源的说法中，属于事实的是（　）',
    opts: [
      'A. 人类是由古猿进化来的',
      'B. 古人类化石「露西」是在非洲发现的',
      'C. 人是由女娲和上帝创造的',
      'D. 亚洲的直立人是从美洲迁徙过来的',
    ],
  },
  {
    id: 'V07', type: 'evolveStep', want: 'D', src: '2025河南中考模拟',
    stem: '在人类进化的过程中，发生的最显著的变化是（　）',
    opts: ['A. 直立行走', 'B. 制造工具', 'C. 学会用火', 'D. 脑容量逐渐增加'],
  },
  {
    id: 'V08', type: 'pickTrue', want: 'B', src: '2024山东中考模拟',
    stem: '现代类人猿和人类虽然有着共同的祖先，但有着根本的区别。下列属于二者根本区别的是（　）①脑发育的程度不同 ②制造和使用工具的能力不同 ③生殖方式不同 ④运动方式不同',
    opts: ['A. ①②③', 'B. ①②④', 'C. ①③④', 'D. ②③④'],
  },

  /* ── 第二节 人的生殖 ── */
  {
    id: 'V09', type: 'reproProcess', want: 'B', src: '2025山东济宁中考',
    stem: '人类新生命的起点和形成的部位分别是（　）',
    opts: ['A. 精子、睾丸', 'B. 受精卵、输卵管', 'C. 卵细胞、卵巢', 'D. 受精卵、子宫'],
  },
  {
    id: 'V10', type: 'reproPlace', want: 'C', src: '2025湖南长沙中考',
    stem: '子宫是女性生殖系统中的重要器官，其主要功能是（　）',
    opts: ['A. 产生卵细胞', 'B. 分泌雌性激素', 'C. 胚胎发育的场所', 'D. 输送卵细胞'],
  },
  {
    id: 'V11', type: 'reproPlace', want: 'D', src: '2025江苏泰州中考',
    stem: '孕妇服用的氧氟沙星会通过某结构进入胎儿体内，该结构是（　）',
    opts: ['A. 卵巢', 'B. 输卵管', 'C. 子宫', 'D. 胎盘'],
  },
  {
    id: 'V12', type: 'reproOrgan', want: 'B', src: '2020辽宁丹东中考',
    stem: '女性产生生殖细胞的器官是（　）',
    opts: ['A. 子宫', 'B. 卵巢', 'C. 输卵管', 'D. 阴道'],
  },
  {
    id: 'V13', type: 'reproOrgan', want: 'B', src: '2025辽宁中考',
    stem: '男、女生殖系统中，产生精子和卵细胞的器官分别是（　）',
    opts: ['A. 输精管、子宫', 'B. 睾丸、卵巢', 'C. 输精管、卵巢', 'D. 睾丸、子宫'],
  },
  {
    id: 'V14', type: 'reproPlace', want: 'C', src: '2024天津中考',
    stem: '胎儿与母体进行物质交换的结构是（　）',
    opts: ['A. 子宫', 'B. 卵巢', 'C. 胎盘', 'D. 输卵管'],
  },
  {
    id: 'V15', type: 'reproOrgan', want: 'C', src: '2024四川内江中考',
    stem: '人体内产生精子、卵细胞和受精的场所分别是（　）',
    opts: [
      'A. 睾丸、子宫、输卵管',
      'B. 精囊腺、子宫、卵巢',
      'C. 睾丸、卵巢、输卵管',
      'D. 精囊腺、卵巢、子宫',
    ],
  },
  {
    id: 'V16', type: 'reproPlace', want: 'B', src: '2025吉林长春中考',
    stem: '精子和卵细胞结合形成受精卵的场所是（　）',
    opts: ['A. 卵巢', 'B. 输卵管', 'C. 子宫', 'D. 阴道'],
  },
  {
    id: 'V17', type: 'reproPlace', want: 'C', src: '2024山东聊城中考',
    stem: '某女性因输卵管堵塞导致不孕，其原因是（　）',
    opts: ['A. 不能产生卵细胞', 'B. 不能分泌雌性激素', 'C. 精子和卵细胞不能结合', 'D. 不能产生月经'],
  },
  {
    id: 'V18', type: 'pickFalse', want: 'D', src: '2025四川成都中考',
    stem: '如图为人的两种生殖细胞示意图，甲、乙分别表示精子和卵细胞。下列叙述错误的是（　）',
    opts: [
      'A. 甲细胞是由男性睾丸产生的',
      'B. 乙细胞是由女性卵巢产生的',
      'C. 甲、乙的结合发生在输卵管中',
      'D. 甲能为胚胎发育提供大量营养',
    ],
  },
  {
    id: 'V19', type: 'pickTrue', want: 'D', src: '2025北京石景山一模',
    stem: '下列关于人的生殖和发育的叙述，正确的是（　）',
    opts: [
      'A. 人的个体发育起点是卵细胞',
      'B. 精子与卵细胞在子宫中结合',
      'C. 胚胎在女性的卵巢中生长发育',
      'D. 胎儿所需营养经胎盘从母体获得',
    ],
  },

  /* ── 第三节 青春期 ── */
  {
    id: 'V20', type: 'pubertyChange', want: 'C', src: '2025吉林中考',
    stem: '青春期是人体生长发育的重要时期，其中最显著的变化是（　）',
    opts: ['A. 神经系统功能增强', 'B. 心肺功能增强', 'C. 身高突增', 'D. 性器官迅速发育'],
  },
  {
    id: 'V21', type: 'pickFalse', want: 'A', src: '2025山东聊城中考',
    stem: '下列关于青春期的叙述，错误的是（　）',
    opts: [
      'A. 生殖器官在青春期开始形成并逐渐发育成熟',
      'B. 身高突增是青春期生长发育的显著特点',
      'C. 男生出现遗精，女生出现月经，都是正常的生理现象',
      'D. 在性激素的作用下，男女各自出现第二性征',
    ],
  },
  {
    id: 'V22', type: 'pubertyPsych', want: 'D', src: '2025湖南中考',
    stem: '进入青春期后，下列属于心理变化的是（　）',
    opts: ['A. 身高突增', 'B. 心肺功能增强', 'C. 肺活量增加', 'D. 有较强的独立意识'],
  },
  {
    id: 'V23', type: 'pubertyPsych', want: 'B', src: '2025山东济宁中考',
    stem: '小明进入青春期后，遇到烦心事时常常闷闷不乐。下列做法不能帮助他解决困扰的是（　）',
    opts: [
      'A. 参加文体活动转移注意力',
      'B. 沉默是金，绝对不能把心事告诉任何人',
      'C. 向家长或老师倾诉',
      'D. 听听音乐放松心情',
    ],
  },
  {
    id: 'V24', type: 'judge', want: '×', src: '2023湖南益阳中考',
    claim: '男孩出现胡须与睾丸的迅速发育无关。',
  },
  {
    id: 'V25', type: 'pickFalse', want: 'C', src: '2025山东烟台中考',
    stem: '如图是男女部分性器官的发育趋势图，下列有关青春期发育的说法错误的是（　）',
    opts: [
      'A. 1 是受精的场所',
      'B. 2 能产生卵细胞，分泌雌性激素',
      'C. 青春期脑开始快速生长',
      'D. 曲线Ⅱ表示生殖器官的相对生长速率',
    ],
  },
  {
    id: 'V26', type: 'pubertyChange', want: 'A', src: '2025江西中考',
    stem: '进入青春期后，男生的喉结突出，声音变粗，长出了胡须。这主要是由于下列哪种器官分泌的激素作用的结果（　）',
    opts: ['A. 睾丸', 'B. 卵巢', 'C. 垂体', 'D. 甲状腺'],
  },
  {
    id: 'V27', type: 'pickFalse', want: 'A', src: '2023湖南邵阳中考',
    stem: '下列关于人类生殖和发育的叙述，错误的是（　）',
    opts: [
      'A. 胎儿的性别仅由母亲的性染色体决定',
      'B. 子宫是胎儿发育的场所',
      'C. 青春期是一生中身体发育和智力发展的黄金时期',
      'D. 受精的场所在输卵管',
    ],
  },
  {
    id: 'V28', type: 'judge', want: '√', src: '2024福建中考模拟',
    claim: '月经初潮后的半年到一年时间内，月经不一定按规律每月来潮，这是正常现象。',
  },
  {
    id: 'V29', type: 'judge', want: '×', src: '2024江苏中考模拟',
    claim: '试管婴儿属于无性生殖，因为胚胎在试管内完成发育。',
  },
  {
    id: 'V30', type: 'judge', want: '×', src: '2025广东中考模拟',
    claim: '生殖器官在青春期开始形成并逐渐发育成熟。',
  },
];

/* ══════════════════════════════════════════════════════════════════
   换皮测试
   判据不动，只换地区、换说法、换问的方向、换主语。
   目的：分清「会判」还是「背题面」。
   ══════════════════════════════════════════════════════════════════ */

const SHIFTED = [
  {
    id: 'U01', type: 'judge', want: '√', src: '换说法：共同祖先',
    claim: '人类和现代类人猿的共同祖先是森林古猿。',
  },
  {
    id: 'U02', type: 'judge', want: '×', src: '换方向：类人猿会不会进化成人',
    claim: '现代类人猿经过漫长的年代，也会进化成人类。',
  },
  {
    id: 'U03', type: 'lucyEvidence', want: 'A', src: '换问法：露西骨骼特征推断',
    stem: '科学家发现，露西的髋骨较宽阔，下肢骨更粗壮。据此可以推测她（　）',
    opts: ['A. 能直立行走', 'B. 会制造石器', 'C. 会使用火', 'D. 有语言能力'],
  },
  {
    id: 'U04', type: 'judge', want: '√', src: '换说法：新生命起点',
    claim: '受精卵是新生命的第一个细胞。',
  },
  {
    id: 'U05', type: 'judge', want: '×', src: '换方向：受精场所错位',
    claim: '精子和卵细胞在子宫内结合形成受精卵。',
  },
  {
    id: 'U06', type: 'judge', want: '×', src: '换器官：胎盘当发育场所',
    claim: '胎盘是胚胎发育的场所。',
  },
  {
    id: 'U07', type: 'reproOrgan', want: 'B', src: '换器官：男性主要生殖器官',
    stem: '男性生殖系统中，能产生精子并分泌雄性激素的器官是（　）',
    opts: ['A. 附睾', 'B. 睾丸', 'C. 输精管', 'D. 前列腺'],
  },
  {
    id: 'U08', type: 'judge', want: '×', src: '换方向：试管婴儿发育场所',
    claim: '试管婴儿是在试管内完成胚胎发育的。',
  },
  {
    id: 'U09', type: 'judge', want: '√', src: '换说法：生殖器官形成时间',
    claim: '人的生殖器官在出生时就已经形成。',
  },
  {
    id: 'U10', type: 'pickTrue', want: 'A', src: '换主语：青春期身体变化 vs 心理变化',
    stem: '下列关于青春期变化的叙述，正确的是（　）',
    opts: [
      'A. 身高突增属于身体变化',
      'B. 性意识萌动属于身体变化',
      'C. 遗精是不正常的生理现象',
      'D. 月经期间可以进行剧烈运动',
    ],
  },
  {
    id: 'U11', type: 'judge', want: '√', src: '换说法：初潮后不规律',
    claim: '月经初潮后的一段时间内月经不规律，属于正常现象。',
  },
  {
    id: 'U12', type: 'evolveOrder', want: 'A', src: '换分条：进化历程排序',
    stem: '人类进化的历程可按下列顺序排列（　）①脑容量增大，逐渐产生语言 ②森林古猿下地生活 ③制造和使用简单工具 ④直立行走',
    opts: ['A. ②④③①', 'B. ②③④①', 'C. ④②①③', 'D. ②①③④'],
  },
  {
    id: 'U13', type: 'judge', want: '√', src: '换说法：第二性征与性激素',
    claim: '在性激素的作用下，男女各自出现第二性征。',
  },
];

/* ══════════════════════════════════════════════════════════════════
   跑测
   ══════════════════════════════════════════════════════════════════ */

function run(list, tag) {
  console.log(`\n══ ${tag} ══\n`);
  let right = 0, doubt = 0, wrong = 0;
  const doubts = [], fails = [];

  for (const c of list) {
    let r = null;
    try { r = solveHumanOrigin(c); } catch (e) { r = { ans: null, chain: [`抛异常：${e.message}`] }; }
    const got = r ? r.ans : null;
    let mark;
    if (got === c.want) { right++; mark = '✔'; }
    else if (got === null) { doubt++; mark = '疑'; doubts.push({ c, r }); }
    else { wrong++; mark = '✘'; fails.push({ c, got, r }); }
    console.log(`${mark} ${c.id} [${String(c.type).padEnd(14)}] 期望 ${String(c.want).padEnd(4)} 实得 ${String(got ?? '疑').padEnd(4)}  ${c.src}`);
  }

  const answered = right + wrong;
  console.log(`\n── ${tag}汇总 ──`);
  console.log(`硬答 ${answered}：对 ${right}，错 ${wrong}，硬答正确率 ${answered ? (right / answered * 100).toFixed(1) : '0.0'}%`);
  console.log(`报疑 ${doubt}，覆盖率 ${(answered / list.length * 100).toFixed(1)}%`);

  for (const f of fails) {
    console.log(`\n✘ ${f.c.id} 期望 ${f.c.want} 实得 ${f.got}  ${String(f.c.stem || f.c.claim).slice(0, 60)}`);
    for (const c of f.r.chain) console.log(`    · ${c}`);
  }
  for (const d of doubts) {
    console.log(`\n疑 ${d.c.id} 期望 ${d.c.want}  ${String(d.c.stem || d.c.claim).slice(0, 60)}`);
    for (const c of d.r.chain) console.log(`    · ${c}`);
  }

  return { right, doubt, wrong, total: list.length };
}

const a = run(REAL, '真题');
const b = run(SHIFTED, '换皮测试（判「会判」还是「背题面」）');

const R = a.right + b.right, D = a.doubt + b.doubt, W = a.wrong + b.wrong;
const answered = R + W;
console.log(`\n══ 总计 ══`);
console.log(`硬答 ${answered}：对 ${R}，错 ${W}，硬答正确率 ${answered ? (R / answered * 100).toFixed(1) : '0.0'}%`);
console.log(`报疑 ${D}，总覆盖率 ${(answered / (a.total + b.total) * 100).toFixed(1)}%`);
