/**
 * levels_solver.mjs —— 「细胞怎样构成生物体」解题法则层
 *
 * 这一章考的不是数值，是**归属和顺序**：
 *   某结构属于哪一层次 · 某组织属于动植物哪一类 · 某器官是营养还是生殖
 *   分裂过程谁先谁后 · 动植物层次差在哪
 *
 * 设计原则同 cells_solver：只做能严格算的题型，算不出来返回 null → 报疑。
 * 报疑 > 乱猜（R-C28）。
 */

import {
  TISSUES, TISSUE_DEF, LEVELS, PLANT_ORGANS, SYSTEM,
  UNICELLULAR, PARAMECIUM, CANCER, CELL_ACTIVITIES, CHROMOSOME,
  tissue, tissueKind, plantOrganKind, parameciumPart,
  layerOfObject, LAYER_RANK,
} from './levels.mjs';

/* ══════════════════════════════════════════════════════════════════
   功能 → 组织的语义映射

   这一章的应用题几乎都是「给功能，问是哪种组织」。
   难点在「保护」：动物是上皮组织，植物是保护组织。
   靠语境判 —— 题干出现「根/茎/叶/表皮/植物」就走植物。
   ══════════════════════════════════════════════════════════════════ */

const FUNC_TO_TISSUE = [
  { re: /收缩|舒张|产生运动|肌细胞/, tissue: '肌肉组织',
    why: '肌肉组织主要由肌细胞构成，具有收缩和舒张功能，能使机体产生运动' },
  { re: /感受刺激|传导神经冲动|神经冲动|调节和控制/, tissue: '神经组织',
    why: '神经组织主要由神经细胞构成，能感受刺激、传导神经冲动，起调节和控制作用' },
  { re: /支持|连接|营养(?!组织)|骨组织|血液|软骨/, tissue: '结缔组织',
    why: '结缔组织具有支持、连接、保护、营养等功能，骨组织、血液等都属于结缔组织' },
  { re: /分泌|腺上皮|皮肤上皮|保护体表|消化液/, tissue: '上皮组织',
    why: '上皮组织由上皮细胞构成，具有保护、分泌等功能' },
  { re: /分裂(能力|产生新细胞)|终生保持分裂|细胞核大.{0,6}细胞质浓|分生区|(枝条|茎|植株|芽).{0,12}(伸长|变粗|加粗|长高)|迅速伸长变粗/, tissue: '分生组织',
    why: '分生组织的细胞小、细胞壁薄、细胞核大、细胞质浓，终生保持分裂能力；枝条能不断伸长变粗，靠的就是芽尖和茎内的分生组织' },
  { re: /储藏营养|液泡较大|细胞壁薄|果肉|贮藏营养/, tissue: '营养组织',
    why: '营养组织的细胞壁薄、液泡较大，有储藏营养物质的功能' },
  { re: /导管|筛管|运输水和无机盐|运输有机物|藕断丝连|丝丝缕缕|纤维|输导/, tissue: '输导组织',
    why: '导管运输水和无机盐，筛管运输有机物，它们都属于输导组织；藕断丝连的丝、甘蔗折断时的纤维都是输导组织' },
  { re: /支撑|细胞壁增厚|支持作用.{0,6}植物/, tissue: '机械组织',
    why: '机械组织的细胞壁增厚，对植物体起支撑和保护作用' },
];

/* 植物语境：出现这些词，且命中「保护」时走保护组织而不是上皮组织 */
const PLANT_CONTEXT = /植物|根|茎|叶|表皮|果皮|种皮|花柄|叶柄|枝条|树皮/;

/** 把功能描述折回组织 */
export function tissueForDesc(desc) {
  const s = String(desc || '');
  const isPlant = PLANT_CONTEXT.test(s);

  /* 「保护」在两界都出现，先按语境分流 */
  if (/保护/.test(s) && isPlant && !/分泌|腺|消化液/.test(s)) {
    return { tissue: '保护组织',
      why: '根、茎、叶表面的表皮细胞构成保护组织，具有保护内部柔嫩部分的功能' };
  }

  for (const r of FUNC_TO_TISSUE) {
    if (r.re.test(s)) return { tissue: r.tissue, why: r.why };
  }
  return null;
}

/* ══════════════════════════════════════════════════════════════════
   陈述真伪规则

   这一章的判断题规律和上一章一样：绝对化 + 忽略边界 = 错。
   另外多了一类「层次混淆」——把单细胞生物说成分化的结果、
   把植物说成有系统、把细胞说成随机堆砌。
   ══════════════════════════════════════════════════════════════════ */

const STATEMENT_RULES = [
  /* ── 细胞生长 / 分裂 ── */
  { re: /持续生长|无限(制)?(地)?(长大|生长)|不断长大而不分裂|能够无限制地生长|一直生长下去/,
    truth: false, why: '细胞不能无限制地长大，一部分细胞长到一定的大小就会进行分裂' },
  { re: /染色体.{0,10}先复制.{0,10}(再|然后).{0,10}(均等|平均)分配|染色体.{0,10}复制加倍.{0,10}均等/,
    truth: true, why: '细胞分裂时染色体先复制加倍，再均分成完全相同的两份，分别进入两个新细胞' },
  { re: /体细胞.{0,14}染色体数目(各不相同|不同|不一样)/,
    truth: false, why: '多细胞生物体内体细胞中的染色体数目是相同的、恒定的' },
  { re: /细胞(质|膜).{0,8}先.{0,6}(分裂|分开|分成)|先.{0,6}细胞质.{0,6}(分|分裂)/,
    truth: false, why: '细胞分裂时细胞核先由一个分成两个，随后细胞质才分成两份' },
  { re: /分裂(后|之后).{0,14}遗传物质(发生|改变|不同|减少)|新细胞.{0,10}遗传物质.{0,6}(改变|不同|减半)/,
    truth: false, why: '新细胞与原细胞所含的遗传物质是一样的' },

  /* ── 细胞分化 ── */
  { re: /分化.{0,16}(遗传物质|染色体).{0,8}(改变|变化|不同)/,
    truth: false, why: '细胞分化只是形态、结构、生理功能发生差异，遗传物质不变' },
  { re: /(细胞|细胞群).{0,8}随机堆砌|随机(地)?堆(砌|积)/,
    truth: false, why: '多细胞生物体内的细胞不是随机堆砌，而是按一定次序构成组织、器官、系统' },

  /* ── 组织 ── */
  { re: /同一(个)?(器官|受精卵).{0,20}(不同|不一样).{0,6}组织/,
    truth: true, why: '同一器官内可以含多种组织，如胃由上皮、肌肉、结缔、神经四种组织构成' },
  { re: /同一(个)?受精卵.{0,30}染色体(数量|数目).{0,6}(一样|相同)/,
    truth: true, why: '同一受精卵经分裂和分化产生的细胞，染色体数目相同（分化不改变遗传物质）' },
  { re: /植物体.{0,10}(有|具有|包含).{0,4}系统/,
    truth: false, why: '植物体没有系统这一层次，其结构层次为细胞→组织→器官→植物体' },
  /* 换个说法：主语写成具体的植物名，或写成「也同样具有系统」。
     主语不能用宽泛的「植物」——「植物体相比，熊猫特有的结构层次是系统」
     这种句子里的「有」是「特有」的一部分，不是谓语。 */
  { re: /(柳树|杨树|桃树|油菜|水稻|小麦|玉米|棉花|番茄|菠菜|萝卜|白菜).{0,24}(也)?(同样|一样)?(具有|含有|有).{0,6}系统|同样具有系统/,
    truth: false, why: '植物体没有系统这一层次，只有细胞→组织→器官→植物体' },
  { re: /动物体.{0,10}(没有|不具有).{0,4}系统/,
    truth: false, why: '动物体有系统这一层次，结构层次为细胞→组织→器官→系统→个体' },

  /* ── 器官 ── */
  { re: /(花|果实|种子).{0,8}营养器官/,
    truth: false, why: '花、果实、种子是生殖器官；根、茎、叶才是营养器官' },
  { re: /(根|茎|叶).{0,8}生殖器官/,
    truth: false, why: '根、茎、叶是营养器官；花、果实、种子才是生殖器官' },

  /* ── 单细胞生物 ── */
  { re: /草履虫.{0,20}(分裂和分化|细胞分化).{0,6}结果|单细胞生物.{0,14}分化/,
    truth: false, why: '草履虫是单细胞生物，一个细胞就是一个个体，不存在细胞分化' },
  { re: /多细胞生物的细胞.{0,8}(一定|必然).{0,8}比单细胞生物.{0,6}大/,
    truth: false, why: '细胞大小与生物体是单细胞还是多细胞没有必然关系' },
  { re: /单细胞生物.{0,20}(不能|无法).{0,10}(独立|完成).{0,8}(生活|生命活动)/,
    truth: false, why: '单细胞生物的一个细胞就能完成营养、呼吸、排泄、运动、生殖等各项生命活动' },
  { re: /单细胞生物.{0,16}(能|可以).{0,8}对外界刺激.{0,6}(作出)?反应|草履虫.{0,16}(能|会).{0,8}对外界刺激.{0,6}(作出)?反应/,
    truth: true, why: '草履虫能对外界的有利刺激或有害刺激作出反应（趋向肉汁、逃避食盐）' },

  /* ── 癌细胞 ── */
  { re: /癌细胞.{0,14}(分裂(慢|缓慢)|不能分裂|不再分裂)/,
    truth: false, why: '癌细胞分裂非常快，并且可以不断分裂，形成肿瘤' },
  { re: /癌变.{0,14}(遗传特性|遗传物质).{0,6}(改变|变化)/,
    truth: true, why: '细胞癌变的实质是细胞遗传特性的改变' },
  { re: /癌细胞.{0,14}(不会|不能).{0,6}(转移|侵入)/,
    truth: false, why: '癌细胞可侵入邻近的正常组织，并通过血液、淋巴等转移到远处的组织和器官' },

  /* ── 染色体 ── */
  { re: /染色体.{0,12}(由|是).{0,6}DNA.{0,6}和.{0,4}蛋白质.{0,4}(组成|构成)/,
    truth: true, why: '染色体是由DNA和蛋白质两种物质组成的' },
  { re: /染色体.{0,10}是.{0,4}遗传物质.{0,4}载体|遗传物质的载体.{0,6}染色体/,
    truth: true, why: 'DNA是遗传物质，染色体上有DNA，因此染色体是遗传物质的载体' },
  { re: /染色体.{0,10}(就是|等于|即是).{0,4}DNA(?!.{0,4}和)/,
    truth: false, why: '染色体由DNA和蛋白质组成，染色体不等于DNA' },

  /* ══════════════════════════════════════════════════════════════
     第二轮补齐 —— 来自 2021~2026 真题的表述
     顺序原则：带 onlyIf 的语境规则放前面，通用的放后面
     ══════════════════════════════════════════════════════════════ */

  /* ── 缢裂这件事，先看选项自己点没点明是动物还是植物 ──
     顺序不能反：题干可能同时出现「动、植物细胞」，
     这时候只能靠选项里的主语来定，不能让题干里的「植物」抢先。 */
  { re: /动物细胞(膜)?.{0,24}(向内)?(凹陷|缢裂)/,
    truth: true,
    onlyIf: (s, b) => !/植物细胞/.test(b),
    why: '动物细胞分裂时细胞膜从细胞中部向内凹陷，缢裂成两个细胞' },
  { re: /植物细胞.{0,24}(缢裂|向内凹陷)/,
    truth: false, why: '植物细胞分裂不在中央缢裂，而是在原来的细胞中央形成新的细胞膜和新的细胞壁' },
  /* 语境依赖：只说「缢裂」没点明主语，靠题干判。题干出现植物对象就判假 */
  { re: /向内凹陷.{0,12}缢裂|缢裂成两个|细胞膜.{0,10}(从)?中部.{0,8}凹陷/,
    truth: false,
    onlyIf: (s, b) => /植物|油菜|树|水稻|小麦|玉米|番茄|柳|甘蔗|棉花|大豆|花生|白菜|萝卜/.test(s)
      && !/动物细胞|动物体|人体|鱼|蛙|鼠|兔|狗|猫/.test(b),
    why: '植物细胞分裂不在中央缢裂，而是在原来的细胞中央形成新的细胞膜和新的细胞壁；向内凹陷缢裂是动物细胞的方式' },

  /* 分裂使数目增多 / 分化形成组织 —— 基础正命题 */
  { re: /细胞分裂.{0,8}(使|导致|让).{0,8}细胞(的)?(数目|数量)(增多|增加)/,
    truth: true, why: '细胞分裂就是一个细胞分成两个细胞，结果是细胞数目增多' },
  { re: /(细胞分裂|细胞分化|分裂|分化).{0,14}(形成|产生).{0,6}(不同|多种).{0,4}组织/,
    truth: true, why: '细胞分化的结果是形成不同的组织' },
  { re: /细胞生长.{0,10}(使|导致|让).{0,8}细胞(数目|数量)增多/,
    truth: false, why: '细胞生长使细胞体积增大，使细胞数目增多的是细胞分裂' },

  /* 染色体复制并均分 */
  { re: /染色体.{0,10}(会)?复制.{0,6}(并|再|然后|后).{0,8}(均分|平均分配|均等分配)/,
    truth: true, why: '细胞分裂时染色体先复制加倍，再均分成完全相同的两份，分别进入两个新细胞' },
  { re: /染色体.{0,10}变化.{0,4}(最|最为)(明显|显著)|变化最明显的.{0,6}(是)?染色体/,
    truth: true, why: '细胞分裂过程中，染色体的变化最明显：先复制加倍，再均分到两个子细胞' },
  { re: /(遗传物质|染色体).{0,12}先复制.{0,8}(后|再|然后).{0,8}(均分|平均分配|均等分配)/,
    truth: true, why: '细胞分裂时遗传物质先复制后均分，保证新细胞与原细胞的遗传物质相同' },

  /* 分裂顺序：细胞核先分 */
  { re: /(第一步|首先|最先|先).{0,12}细胞核.{0,16}分成两个|细胞核.{0,10}(先)?(由)?一个.{0,6}分成两个/,
    truth: true, why: '细胞分裂时细胞核先由一个分成两个，随后细胞质分成两份' },

  /* 动植物分裂方式差异 */
  { re: /动物细胞.{0,16}细胞膜.{0,16}(向内)?(凹陷|缢裂)|细胞膜.{0,10}(从)?(细胞)?中部.{0,8}向内凹陷/,
    truth: true, why: '动物细胞分裂时细胞膜从细胞中部向内凹陷，缢裂成两个细胞' },
  { re: /植物细胞.{0,16}(形成|产生).{0,8}新的细胞膜|形成新的细胞膜.{0,10}细胞壁|新的细胞膜和(新的)?细胞壁/,
    truth: true, why: '植物细胞分裂时在原来的细胞中央形成新的细胞膜和新的细胞壁' },
  { re: /(动物细胞|植物细胞).{0,6}和.{0,6}(动物细胞|植物细胞).{0,12}分裂.{0,8}(过程)?(相同|一样|完全相同)/,
    truth: false, why: '动物细胞靠细胞膜内陷缢裂，植物细胞靠形成新的细胞膜和细胞壁，两者分裂过程不同' },
  { re: /(鱼|动物|人).{0,16}没有.{0,10}细胞膜.{0,8}(凹陷|内陷)|(鱼|动物|人).{0,16}细胞膜.{0,8}(不|没有).{0,6}(凹陷|内陷)/,
    truth: false, why: '动物细胞分裂时细胞膜会从中央向内凹陷缢裂' },

  /* 子细胞染色体 */
  { re: /(子细胞|新细胞|两个新细胞|产生的两个).{0,20}染色体.{0,12}(形态|数目|数量).{0,10}(不同|不一样|不相同)/,
    truth: false, why: '两个子细胞中染色体的形态和数目完全相同，与原细胞也一样' },
  { re: /新细胞.{0,12}染色体(数量|数目).{0,8}(减半|减少|一半)/,
    truth: false, why: '细胞分裂后新细胞的染色体数目与原细胞相同，不会减半' },

  /* 结构层次：植物无系统 */
  { re: /(树|植物|樱桃|柳树|油菜).{0,10}和.{0,10}(鱼|动物|人).{0,24}结构层次(相同|一样)/,
    truth: false, why: '植物体没有系统这一层次，动物体有，两者结构层次不同' },
  { re: /(熊猫|动物|人体).{0,24}特有.{0,12}(结构层次|层次).{0,6}(是|为)?系统|特有的结构层次是系统/,
    truth: true, why: '动物体有系统这一层次，植物体没有，所以系统是动物特有的结构层次' },
  { re: /只与.{0,12}(细胞)?(生长|分裂).{0,12}(有关|相关)|仅与.{0,12}(细胞)?(生长|分裂)/,
    truth: false, why: '生物体由小长大与细胞的生长、分裂和分化都分不开，不能只说其中两项' },

  /* 分裂分化旺盛 / 离不开分裂分化 */
  { re: /(生长|发育).{0,12}(分裂|分化).{0,12}(旺盛|活跃)|细胞分裂和细胞分化旺盛/,
    truth: true, why: '幼苗生长时期细胞分裂和细胞分化都很旺盛' },
  { re: /离不开.{0,12}(细胞)?分裂.{0,8}(和|与).{0,8}(细胞)?分化/,
    truth: true, why: '受精卵发育成新个体，离不开细胞分裂和细胞分化' },
  { re: /正在进行.{0,8}(分裂|分化)/,
    truth: true, why: '多细胞生物体内随时有细胞在进行分裂和分化' },

  /* 组织功能 */
  { re: /(血液|骨组织|软骨|肌腱|韧带).{0,12}(属于|是).{0,8}结缔组织/,
    truth: true, why: '结缔组织包括骨组织、血液、软骨、肌腱等，具有支持、连接、保护、营养等功能' },
  { re: /肌肉组织.{0,12}(具有|有).{0,8}(收缩|舒张)/,
    truth: true, why: '肌肉组织主要由肌细胞构成，具有收缩和舒张的功能' },
  { re: /神经组织.{0,12}(由|主要由).{0,8}神经细胞.{0,6}(构成|组成)/,
    truth: true, why: '神经组织主要由神经细胞构成，能感受刺激、传导神经冲动' },
  { re: /皮肤.{0,20}(属于|是).{0,8}(保护)?组织/,
    truth: false, why: '皮肤由上皮组织、结缔组织、神经组织等多种组织构成，是人体最大的器官，不是一种组织' },
  { re: /营养组织.{0,12}(储藏|贮藏|储存).{0,8}(有机物|营养物质)|含有叶绿体的营养组织.{0,12}光合作用/,
    truth: true, why: '营养组织的细胞壁薄、液泡较大，能储藏营养物质；含叶绿体的营养组织还能进行光合作用' },
  { re: /藕断丝连.{0,14}(营养|保护|分生|机械)组织/,
    truth: false, why: '藕断丝连的丝是导管，属于输导组织' },
  /* 跨类群混淆：把植物的保护组织说成上皮组织 */
  { re: /(洋葱|植物|叶|茎|根|果皮|种皮).{0,14}表皮.{0,12}(属于|是|构成).{0,8}上皮组织/,
    truth: false, why: '植物没有上皮组织。根、茎、叶表面的表皮细胞构成的是保护组织；上皮组织是动物体的组织' },
  /* 跨类群混淆：把输导组织说成机械/营养组织 */
  { re: /(导管|筛管).{0,12}(属于|是).{0,8}(机械|营养|保护|分生)组织/,
    truth: false, why: '导管和筛管都是输导组织：导管运输水和无机盐，筛管运输有机物' },

  /* 器官归属 */
  { re: /(花|果实|种子).{0,10}(是|属于).{0,6}生殖器官/,
    truth: true, why: '花、果实、种子与植物的生殖有关，是生殖器官' },
  { re: /(脱氧核糖核酸|DNA).{0,16}(有|含有|携带).{0,10}全部信息/,
    truth: true, why: 'DNA上有指导生物发育的全部信息' },

  /* 单细胞生物 */
  { re: /草履虫.{0,14}(通过|经|经过).{0,8}细胞分化|草履虫.{0,14}细胞分化.{0,12}形成/,
    truth: false, why: '草履虫是单细胞生物，靠细胞分裂产生新个体，不存在细胞分化' },
  { re: /水绵.{0,30}(根|茎|叶)/,
    truth: false, why: '水绵是藻类植物，没有根、茎、叶的分化' },
  { re: /同一(个)?受精卵.{0,30}(遗传物质|染色体).{0,10}(不同|各不相同|不一样)/,
    truth: false, why: '同一受精卵经分裂和分化产生的细胞，遗传物质完全相同' },
];

/* ══════════════════════════════════════════════════════════════════
   主解法
   ══════════════════════════════════════════════════════════════════ */

/**
 * @param {object} q
 *   q.type  layerOrder | layerDiff | tissueKind | funcToTissue | tissueToFunc
 *           | organKind | divisionOrder | divisionDiff | organTissue
 *           | paramecium | judge | pickTrue | pickFalse
 * @returns {{ans:string|null, chain:string[]}}
 */
export function solveLevels(q) {
  const type = q.type;
  const opts = q.opts || [];
  const chain = [];

  /* ── 结构层次顺序 ── */
  if (type === 'layerOrder') {
    const kind = q.kind || '动物';
    const lv = LEVELS[kind];
    if (!lv) return { ans: null, chain: [`不认识「${kind}」的层次链`] };
    chain.push(`${kind}体结构层次（小→大）：${lv.join(' → ')}`);
    if (!opts.length) return { ans: lv.join(' → '), chain };

    /* 「植物体」「人体」「动物体」都归一成「个体」再比 */
    const norm = (n) => {
      const s = String(n).replace(/[。；;，,\s（）()]/g, '');
      if (/^(植物体|动物体|人体|人|动物|植物|生物体|个体|成)$/.test(s)) return '个体';
      return s;
    };

    for (let i = 0; i < opts.length; i++) {
      const raw = String(opts[i]).replace(/^[A-D][.、．]\s*/, '');
      let names = null;
      if (/[→>]|->/.test(raw)) {
        names = raw.split(/\s*(?:→|->|>)\s*/).map(norm).filter(Boolean);
      } else {
        const c = expandLayerCodes(q.stem, raw);
        names = c ? c.map(norm) : null;
      }
      if (!names || !names.length) continue;
      chain.push(`选项 ${'ABCD'[i]}「${names.join('→')}」`);
      if (names.length === lv.length && names.every((n, j) => n === lv[j])) {
        return { ans: 'ABCD'[i], chain: [...chain, `与正确层次链一致 → 选 ${'ABCD'[i]}`] };
      }
    }
    return { ans: null, chain: [...chain, '没有选项与正确层次链一致'] };
  }

  /* ── 动植物层次差异 ── */
  if (type === 'layerDiff') {
    const a = LEVELS.动物, p = LEVELS.植物;
    const diff = a.filter(x => !p.includes(x));
    chain.push(`动物：${a.join('→')}`);
    chain.push(`植物：${p.join('→')}`);
    chain.push(`差在：${diff.join('、')}（植物没有这一层次）`);
    if (!opts.length) return { ans: diff.join('、'), chain };
    for (let i = 0; i < opts.length; i++) {
      if (diff.some(d => opts[i].includes(d))) {
        chain.push(`选项 ${'ABCD'[i]} 命中「${diff.find(d => opts[i].includes(d))}」→ 选 ${'ABCD'[i]}`);
        return { ans: 'ABCD'[i], chain };
      }
    }
    return { ans: null, chain: [...chain, '选项里没找到差异层次'] };
  }

  /* ── 某组织属于动物还是植物 ── */
  if (type === 'tissueKind') {
    const t = tissue(q.name);
    if (!t) return { ans: null, chain: [`认不出「${q.name}」是哪一种组织`] };
    chain.push(`「${t.name}」属于${t.kind}组织`);
    return { ans: t.kind, chain };
  }

  /* ── 功能 → 组织 ── */
  if (type === 'funcToTissue') {
    const r = tissueForDesc(q.stem);
    if (!r) return { ans: null, chain: ['题干的功能描述未能折回任何组织'] };
    chain.push(`描述「${q.stem}」→ ${r.tissue}：${r.why}`);
    const idx = opts.findIndex(o => String(o).includes(r.tissue));
    if (idx < 0) return { ans: null, chain: [...chain, `选项里没有「${r.tissue}」`] };
    return { ans: 'ABCD'[idx], chain: [...chain, `→ 选 ${'ABCD'[idx]}`] };
  }

  /* ── 组织 → 功能 ── */
  if (type === 'tissueToFunc') {
    const t = tissue(q.name);
    if (!t) return { ans: null, chain: [`认不出「${q.name}」`] };
    chain.push(`${t.name}的功能：${t.func.join('、')}`);
    for (let i = 0; i < opts.length; i++) {
      const hit = t.func.find(f => opts[i].includes(f));
      if (hit) {
        chain.push(`选项 ${'ABCD'[i]} 命中「${hit}」→ 选 ${'ABCD'[i]}`);
        return { ans: 'ABCD'[i], chain };
      }
    }
    if (!opts.length) return { ans: t.func.join('、'), chain };
    return { ans: null, chain: [...chain, '选项里没找到对应功能'] };
  }

  /* ── 植物器官：营养 or 生殖 ── */
  if (type === 'organKind') {
    const k = plantOrganKind(q.name);
    if (!k) return { ans: null, chain: [`「${q.name}」不是绿色开花植物的六大器官之一`] };
    chain.push(`「${q.name}」→ ${k}`);
    chain.push(`营养器官：${PLANT_ORGANS.营养器官.join('、')}；生殖器官：${PLANT_ORGANS.生殖器官.join('、')}`);
    return { ans: k, chain };
  }

  /* ── 细胞分裂过程排序 ── */
  if (type === 'divisionOrder') {
    chain.push('细胞分裂顺序：① 细胞核先由一个分成两个');
    chain.push('② 细胞质分成两份，每份各含有一个细胞核');
    chain.push('③ 动物细胞细胞膜从中央向内凹陷缢裂；植物细胞在中央形成新的细胞膜和细胞壁');
    chain.push('核心：细胞核先分，细胞质后分');
    return { ans: '细胞核先分→细胞质后分→形成两个新细胞', chain };
  }

  /* ── 动植物分裂差异 ── */
  if (type === 'divisionDiff') {
    chain.push('动物细胞：细胞膜从细胞的中部向内凹陷，缢裂为两个细胞');
    chain.push('植物细胞：在原来的细胞中央，形成新的细胞膜和新的细胞壁');
    if (!opts.length) return { ans: '动物靠细胞膜内陷缢裂，植物靠形成新细胞膜和新细胞壁', chain };
    for (let i = 0; i < opts.length; i++) {
      if (/内陷|缢裂/.test(opts[i])) {
        chain.push(`选项 ${'ABCD'[i]} 提到内陷缢裂 → 动物细胞 → 选 ${'ABCD'[i]}`);
        return { ans: 'ABCD'[i], chain };
      }
    }
    return { ans: null, chain: [...chain, '选项里没找到分裂方式差异'] };
  }

  /* ── 某器官由哪些组织构成 ── */
  if (type === 'organTissue') {
    const { ANIMAL_ORGAN_EG } = q;
    const name = q.name;
    const known = {
      大脑: ['神经组织', '结缔组织'],
      胃: ['上皮组织', '肌肉组织', '结缔组织', '神经组织'],
      心脏: ['肌肉组织', '结缔组织', '神经组织', '上皮组织'],
      皮肤: ['上皮组织', '结缔组织', '神经组织'],
    };
    const comp = known[name];
    if (!comp) return { ans: null, chain: [`「${name}」的组织构成未收录`] };
    chain.push(`${name} 由 ${comp.join('、')} 构成`);
    if (!opts.length) return { ans: comp.join('、'), chain };
    /* 多选：逐项判该组织在不在构成里 */
    const hits = [];
    for (let i = 0; i < opts.length; i++) {
      const hit = comp.find(c => opts[i].includes(c));
      chain.push(`选项 ${'ABCD'[i]}${hit ? ` 含「${hit}」✓` : ' 不含构成组织 ✗'}`);
      if (hit) hits.push('ABCD'[i]);
    }
    return { ans: hits.join(''), chain };
  }

  /* ── 草履虫结构功能 ── */
  if (type === 'paramecium') {
    const f = parameciumPart(q.name);
    if (!f) return { ans: null, chain: [`草履虫没有收录「${q.name}」这个结构`] };
    chain.push(`${q.name}：${f}`);
    return { ans: f, chain };
  }

  /* ── 分裂 n 次：细胞数 2^n，染色体数不变 ── */
  if (type === 'calcDivision') {
    const stem = String(q.stem || '');
    const m = stem.match(/分裂\s*(\d+)\s*次/);
    if (!m) return { ans: null, chain: ['题干里没抽到分裂次数'] };
    const n = Number(m[1]);
    const count = Math.pow(2, n);
    chain.push(`分裂 ${n} 次 → 细胞数 = 2^${n} = ${count} 个`);

    /* 染色体数：题干给的原始数目不变 */
    const chrom = stem.match(/(\d+)\s*(对|条)\s*染色体/);
    if (!chrom) {
      chain.push('题干没给染色体数目，只能报细胞数');
      return { ans: `${count}个`, chain };
    }
    const num = chrom[1], unit = chrom[2];
    chain.push(`染色体数：分裂前 ${num}${unit} → 每个新细胞仍是 ${num}${unit}`);
    chain.push('依据：染色体先复制加倍，再均分成完全相同的两份，新细胞与原细胞染色体数目相同');
    const want = `${count}个`;
    const wantChrom = `${num}${unit}`;
    if (opts.length) {
      /* 选项常写成「16 个、8 条」，中间有空格，比对前先抹掉空白 */
      const flat = (s) => String(s).replace(/\s+/g, '');
      for (let i = 0; i < opts.length; i++) {
        const o = flat(opts[i]);
        if (o.includes(want) && o.includes(wantChrom)) {
          chain.push(`选项 ${'ABCD'[i]} 同时命中「${want}」和「${wantChrom}」→ 选 ${'ABCD'[i]}`);
          return { ans: 'ABCD'[i], chain };
        }
      }
      return { ans: null, chain: [...chain, '没有选项同时满足细胞数和染色体数'] };
    }
    return { ans: `${count}个，${wantChrom}`, chain };
  }

  /* ── 某对象属于哪一结构层次 ──
   * 两种问法：
   *   q.name 给定，选项是层次名（细胞/组织/器官/个体）→ 直接定位选项
   *   q.targetLayer 给定，选项是具体对象 → 逐个判层次，挑唯一的那个
   */
  if (type === 'layerOf') {
    if (q.targetLayer) {
      const want = q.targetLayer;
      chain.push(`目标层次：${want}`);
      const hits = [];
      for (let i = 0; i < opts.length; i++) {
        const raw = String(opts[i]).replace(/^[A-D][.、．]\s*/, '');
        const o = layerOfObject(raw);
        chain.push(`选项 ${'ABCD'[i]}「${raw}」→ ${o ? o.layer + `（${o.w}）` : '未收录'}`);
        if (o && o.layer === want) hits.push({ i, o });
      }
      if (hits.length === 1) {
        chain.push(`唯一属于${want}的是 ${'ABCD'[hits[0].i]}`);
        return { ans: 'ABCD'[hits[0].i], chain };
      }
      if (hits.length > 1) return { ans: null, chain: [...chain, `有 ${hits.length} 项都属于${want}，无法唯一定位`] };
      return { ans: null, chain: [...chain, `没有选项属于${want}`] };
    }

    const target = q.name || q.stem;
    const t = layerOfObject(target);
    if (!t) return { ans: null, chain: [`「${target}」的层次未收录`] };
    chain.push(`「${t.w}」→ ${t.layer}层次`);
    if (!opts.length) return { ans: t.layer, chain };
    const idx = opts.findIndex(o => String(o).includes(t.layer));
    if (idx < 0) return { ans: null, chain: [...chain, `选项里没有「${t.layer}」`] };
    return { ans: 'ABCD'[idx], chain: [...chain, `→ 选 ${'ABCD'[idx]}`] };
  }

  /* ── 与某对象同层次的是哪一项 ── */
  if (type === 'sameLayer') {
    /* 基准对象优先取 q.name；没传就从题干里抽「与"X"…同一结构层次」的 X */
    let base = q.name;
    if (!base) {
      const s = String(q.stem || '');
      const m = s.match(/与\s*[“"「]?([^”"」与，,。]{1,8}?)[”"」]?\s*(?:属于|是|同属|同为)?\s*同一(个)?(结构)?层次/)
        || s.match(/与\s*[“"「]?([^”"」与，,。]{1,8}?)[”"」]?\s*同属/);
      if (m) base = m[1];
    }
    const a = layerOfObject(base);
    if (!a) return { ans: null, chain: [`「${base}」的层次未收录`] };
    chain.push(`基准「${a.w}」→ ${a.layer}`);
    const hits = [];
    for (let i = 0; i < opts.length; i++) {
      const o = layerOfObject(opts[i]);
      chain.push(`选项 ${'ABCD'[i]}「${opts[i]}」→ ${o ? o.layer : '未收录'}`);
      if (o && o.layer === a.layer) hits.push({ i, o });
    }
    if (hits.length === 1) {
      chain.push(`唯一同层次的是 ${'ABCD'[hits[0].i]}（同为${a.layer}）`);
      return { ans: 'ABCD'[hits[0].i], chain };
    }
    if (hits.length > 1) return { ans: null, chain: [...chain, `有 ${hits.length} 项同为${a.layer}，无法唯一定位`] };
    return { ans: null, chain: [...chain, '选项里没有同层次的对象'] };
  }

  /* ── 选出单细胞生物 / 能独立完成各项生命活动的细胞 ── */
  if (type === 'pickUnicellular') {
    const hits = [];
    for (let i = 0; i < opts.length; i++) {
      const body = String(opts[i]).replace(/^[A-D][.、．]\s*/, '');
      const isMember = UNICELLULAR.members.some(m => body.includes(m) && !body.includes('的'));
      /* 「人的肌肉细胞」「玉米的根毛细胞」带「的」，是多细胞生物的单个细胞 */
      const isBodyCell = /的.{0,8}细胞/.test(body);
      chain.push(`选项 ${'ABCD'[i]}「${body}」→ ${isMember ? '单细胞生物' : (isBodyCell ? '多细胞生物的单个细胞' : '判不出')}`);
      if (isMember) hits.push('ABCD'[i]);
    }
    if (hits.length === 1) {
      chain.push(`${hits[0]} 是单细胞生物，一个细胞就能完成各项生命活动`);
      return { ans: hits[0], chain };
    }
    return { ans: null, chain: [...chain, `命中了 ${hits.length} 项，无法唯一定位`] };
  }

  /* ── 草履虫应激性实验：能证明什么 / 不能证明什么 ── */
  if (type === 'parameciumExp') {
    chain.push('实验现象：草履虫逃离食盐水（有害刺激）、趋向葡萄糖溶液（有利刺激）');
    chain.push('能证明：草履虫能运动、具有应激性、环境能影响生物');
    chain.push('不能证明：草履虫是单细胞生物 —— 这要靠显微镜观察身体结构，运动实验证明不了');
    const idx = opts.findIndex(o => String(o).includes('单细胞生物'));
    if (idx < 0) return { ans: null, chain: [...chain, '选项里没有「单细胞生物」这一项'] };
    chain.push(`→ 选 ${'ABCD'[idx]}`);
    return { ans: 'ABCD'[idx], chain };
  }

  /* ── 陈述真伪 ── */
  if (type === 'judge') {
    const s = String(q.stem || '');
    for (const r of STATEMENT_RULES) {
      const m = s.match(r.re);
      if (m) return { ans: r.truth ? '√' : '×', chain: [`陈述「${m[0]}」→ ${r.truth ? '正确' : '错误'}：${r.why}`] };
    }
    return { ans: null, chain: ['没有规则能判这条陈述'] };
  }

  /* ── 逐项判真伪，选唯一为真/为假的一项 ── */
  if (type === 'pickTrue' || type === 'pickFalse') {
    const want = type === 'pickTrue';
    const stemAll = String(q.stem || '');
    const hits = [];
    let unknown = 0;
    for (let i = 0; i < opts.length; i++) {
      const body = String(opts[i]).replace(/^[A-D][.、．]\s*/, '');
      let verdict = null, why = '';
      for (const r of STATEMENT_RULES) {
        const m = body.match(r.re);
        if (!m) continue;
        /* onlyIf：语境不符就跳过这条规则，继续试下一条。
           第二个参数是选项正文 —— 选项自己已经点明「动物细胞」时，
           不能因为题干同时提到植物就按植物判。 */
        if (r.onlyIf && !r.onlyIf(stemAll, body)) continue;
        verdict = r.truth; why = r.why; break;
      }
      if (verdict === null) unknown++;
      const short = body.length > 26 ? body.slice(0, 26) + '…' : body;
      chain.push(`选项 ${'ABCD'[i]}「${short}」→ ${verdict === null ? '判不出' : (verdict ? '真' : '假')}${why ? '（' + why + '）' : ''}`);
      if (verdict === want) hits.push({ i, why });
    }
    if (unknown > 0) return { ans: null, chain: [...chain, `${unknown} 个选项判不出，无法唯一定位`] };
    if (hits.length === 1) return { ans: 'ABCD'[hits[0].i], chain: [...chain, `唯一符合的是 ${'ABCD'[hits[0].i]}`] };
    return { ans: null, chain: [...chain, `有 ${hits.length} 个选项同时符合，规则不够细`] };
  }

  return { ans: null, chain: [`题型「${type}」未覆盖`] };
}

/** 把「①②③④⑤」这类编号展开成层次名 */
export function expandLayerCodes(stem, codes) {
  const map = {};
  const re = /([①②③④⑤⑥⑦⑧⑨⑩])\s*([\u4e00-\u9fa5]{1,6})/g;
  let m;
  while ((m = re.exec(String(stem || '')))) { map[m[1]] = m[2]; }
  const out = [];
  for (const ch of String(codes || '')) { if (map[ch]) out.push(map[ch]); }
  return out.length ? out : null;
}

/** 在选项里找含某关键词的项 */
export function pickByKeyword(opts, kw) {
  const list = opts || [];
  for (let i = 0; i < list.length; i++) {
    if (String(list[i]).includes(kw)) return { i, opt: list[i] };
  }
  return null;
}
