/**
 * bio/human_origin_solver.mjs —— 第四单元第一章「人的由来」解法层
 *
 * 三节三套判据：
 *   起源 → 一条链（森林古猿→直立行走→工具→火→脑→语言），考的是顺序和「某一步说明什么」
 *   生殖 → 两套器官表 + 一条过程链，考的是「谁的器官」和「哪一步在哪发生」
 *   青春期 → 特征表，考的是「哪些是身体变化、哪些是心理变化」和「由什么激素引起」
 *
 * 本章三大陷阱，判据都写死在最前面：
 *   ① 人猿分界的标志是「直立行走」，不是制造工具、不是用火。
 *   ② 受精场所在「输卵管」，胚胎发育场所在「子宫」，物质交换器官是「胎盘」——三者不能互换。
 *   ③ 生殖器官「出生时已形成」，青春期是「迅速发育」，不是「开始形成」。
 */

import {
  HUMAN_ORIGIN, CLOSEST_APE, EVOLVE, FACT_OPINION, factOrOpinion,
  REPRO_SYS, reproPart, isMainOrgan, REPRO_PROCESS, pregDays, pregDaysBook,
  PUBERTY, PUBERTY_TABLE, pubertyHormone, isEmbryoPlace, nextStep, stepIndex,
} from './human_origin.mjs';

/* ══════════════════════════════════════════════════════════════════
   陈述规则表
   排序原则：① 否定式 > 肯定式
             ② 明确主语 > 语境依赖 > 通用
             ③ 易混对（子宫/胎盘/输卵管）先写「错的那个」，再写「对的那个」
   ══════════════════════════════════════════════════════════════════ */

const RULES = [
  /* ══ 〇、跨节通用（放最前，避免被更宽的规则吃掉）══ */

  /* 「是身体变化」必须排在「是心理变化」前面：肯定式先定真，再判否定 */
  { re: /(身高突增|肺活量|心脏收缩能力|体重).{0,12}(是|属于|为).{0,8}(身体变化|身体上的变化)/,
    truth: true, why: '身高突增、肺活量增加、心脏收缩能力增强都是身体变化，不是心理变化' },
  { re: /(性意识|独立意识|性心理).{0,12}(属于|是|为).{0,8}(身体变化|身体上的变化)/,
    truth: false, why: '性意识萌动、独立意识增强属于心理变化，不是身体变化' },
  { re: /(月经).{0,16}(剧烈运动|长跑|游泳|冷水浴)/,
    truth: false, why: '月经期间可以进行适当的运动，但要避免剧烈运动' },
  { re: /(生殖器官).{0,16}(出生|出生时).{0,12}(已形成|已经形成|就已形成|就形成|就已发育)/,
    truth: true, why: '生殖器官在出生时就已经形成，青春期只是迅速发育并逐渐成熟' },
  { re: /(生殖方式).{0,10}(不同|差异)/,
    truth: false, why: '人和现代类人猿都是胎生哺乳，生殖方式相同，不是根本区别' },
  { re: /(胚胎|胎儿).{0,16}(卵巢).{0,10}(中|内)?(生长发育|发育|生长)/,
    truth: false, why: '胚胎发育的场所是子宫，卵巢是产生卵细胞和分泌雌性激素的器官' },
  { re: /(营养|营养物质).{0,16}(经|通过).{0,10}(胎盘).{0,14}(获得|来自|从母体)/,
    truth: true, why: '胎儿通过胎盘、脐带从母体获得所需要的营养物质和氧' },
  { re: /(青春期).{0,16}(脑).{0,10}(开始快速生长|才开始快速生长|开始发育)/,
    truth: false, why: '脑的快速生长在青春期之前就已开始；青春期是神经系统的功能明显增强' },

  /* ══ 一、人类的起源 ══ */

  /* 共同祖先：先否掉「由现代类人猿进化来」这类错说法 */
  { re: /(人|人类).{0,12}(由|从|是).{0,6}(现代类人猿|类人猿).{0,10}(进化|进化而来|变来)/,
    truth: false, why: '人类和现代类人猿有共同的祖先森林古猿，不是由现代类人猿进化来的' },
  { re: /(现代类人猿).{0,14}(也能|会|可以|将).{0,8}(进化|进化成).{0,6}(人|人类)/,
    truth: false, why: '现代类人猿缺乏相应的条件，不会再进化为人类' },
  { re: /(共同祖先).{0,12}(是|为|是).{0,8}(森林古猿)/,
    truth: true, why: '人类和现代类人猿的共同祖先是森林古猿' },
  { re: /(森林古猿).{0,12}(是|为).{0,10}(共同祖先)/,
    truth: true, why: '人类和现代类人猿的共同祖先是森林古猿' },
  { re: /(共同祖先).{0,12}(是|为).{0,8}(黑猩猩|大猩猩|猩猩|长臂猿|狒狒|猕猴)/,
    truth: false, why: '共同祖先是森林古猿；黑猩猩只是与现代人类亲缘关系最近的现生类人猿' },
  { re: /(达尔文).{0,20}(进化论).{0,20}(建立者|创立者)/,
    truth: true, why: '19 世纪进化论的建立者达尔文提出人类和类人猿的共同祖先是森林古猿' },

  /* 人猿分界：这一条必须最先判，因为后面「制造工具/用火」的错说法靠它兜底 */
  { re: /(人猿分界|人与猿分界|人猿的分界|人猿分界线).{0,12}(标志|标准|分界).{0,8}(是|为|在于).{0,10}(制造工具|用火|使用火|语言|脑容量)/,
    truth: false, why: '人与猿分界的标志是直立行走；制造工具、用火、语言都是直立行走之后才出现的' },
  { re: /(人猿分界|人与猿分界|人猿的分界|人猿分界线).{0,12}(标志|标准|分界).{0,8}(是|为|在于).{0,10}(直立行走)/,
    truth: true, why: '直立行走是人猿分界的重要标志，它使前肢解放出来' },
  { re: /(直立行走).{0,16}(标志|分界|关键|首要|第一步)/,
    truth: true, why: '直立行走是人猿分界的重要标志，前肢因此解放出来' },
  { re: /(人猿分界|人与猿分界).{0,16}(制造工具|用火).{0,10}(标志|标准)/,
    truth: false, why: '人与猿分界的标志是直立行走，不是制造工具和用火' },

  /* 露西：骨骼证据只支持「直立行走」 */
  { re: /(露西).{0,24}(制造工具|制造和使用工具|人工取火|使用火|使用语言)/,
    truth: false, why: '露西的骨骼化石只能说明她能够直立行走，不能说明她会制造工具、取火或使用语言' },
  { re: /(露西).{0,24}(下肢骨).{0,10}(粗壮|粗长|更粗)/,
    truth: true, why: '露西的下肢骨更粗壮，髋骨较宽阔，有利于直立行走' },
  { re: /(露西).{0,24}(髋骨|骨盆).{0,10}(宽阔|较宽)/,
    truth: true, why: '露西的髋骨较宽阔，下肢骨更粗壮，说明她能够直立行走' },
  { re: /(露西).{0,24}(直立行走)/,
    truth: true, why: '露西的骨骼特征说明她已经能够直立行走' },
  { re: /(化石).{0,12}(是|为).{0,12}(研究).{0,10}(人类起源|生物进化).{0,10}(的)?(直接证据|重要证据)/,
    truth: true, why: '化石是石化了的遗体、遗物、遗迹，是研究人类起源问题的直接证据' },

  /* 进化的原因与链条 */
  { re: /(森林).{0,10}(大量消失|大面积消失|消失).{0,20}(下地|地面生活|下到地面)/,
    truth: true, why: '森林大量消失，一部分森林古猿不得不下地生活' },
  { re: /(地壳运动|地形).{0,12}(剧烈).{0,16}(气候).{0,10}(剧烈)?变化/,
    truth: true, why: '地壳运动剧烈、气候剧烈变化，使东非大裂谷地区的热带丛林变成了稀树草原' },
  { re: /(稀树草原).{0,20}(热带丛林|森林).{0,10}(变成|变为)/,
    truth: true, why: '东非大裂谷地区原先的热带丛林，有一部分变成了稀树草原' },
  { re: /(东非大裂谷).{0,10}(\d{3,5}).{0,4}(千米|公里)/,
    truth: true, why: '东非大裂谷全长 6 000 多千米' },
  { re: /(用火).{0,20}(营养|熟食).{0,16}(脑).{0,6}(发育)/,
    truth: true, why: '用火烧烤食物改善了身体的营养，有利于脑的发育' },
  { re: /(工具).{0,20}(复杂).{0,16}(促进|促进?了).{0,8}(脑).{0,6}(发育)/,
    truth: true, why: '复杂而精巧的工具的制造和使用，促进了脑的发育' },
  { re: /(语言).{0,16}(群体生活|集体生活|群体).{0,10}(产生|出现)/,
    truth: true, why: '在群体生活中产生了语言，丰富的语言使相互之间能更好地交流与合作' },
  { re: /(脑容量|脑的重量|脑).{0,12}(逐渐)?(增加|增大|发达|完善)/,
    truth: true, why: '在人类进化过程中，脑容量逐渐增加，这是最显著的变化之一' },
  { re: /(骨骼形态).{0,12}(始终不变|没有变化|保持不变)/,
    truth: false, why: '从猿到人的进化过程中骨骼形态发生了明显变化：下肢骨更粗壮、骨盆变宽、脑颅变大' },
  { re: /(人类).{0,12}(从自然界的弱者).{0,12}(变成|成为).{0,6}(强者)/,
    truth: true, why: '经过漫长的岁月，人类从自然界的弱者逐渐变成了强者' },
  { re: /(人类).{0,20}(能够|可以).{0,10}(改变|改造).{0,10}(生物圈|自然).{0,6}(的面貌|的能力)/,
    truth: true, why: '人类现在已经强大到能够改变生物圈的面貌，应当更加理智地发展和运用改造自然的能力' },

  /* 现代类人猿与人的根本区别：脑、工具、运动方式；生殖方式不是区别 */
  { re: /(生殖方式).{0,20}(人与|人类与).{0,10}(类人猿|现代类人猿).{0,10}(根本区别|区别)/,
    truth: false, why: '人和现代类人猿都是胎生哺乳，生殖方式不是根本区别；区别在脑发育程度、制造和使用工具的能力、运动方式' },

  /* ══ 二、人的生殖 ══ */

  /* 先判「不是主要生殖器官」的错说法，再判对的 */
  { re: /(子宫).{0,12}(是|为).{0,10}(女性).{0,6}(最主要|主要|主要?的).{0,6}(性器官|生殖器官)/,
    truth: false, why: '卵巢是女性最主要的生殖器官；子宫是胚胎发育的场所' },
  { re: /(卵巢).{0,12}(是|为).{0,10}(女性).{0,6}(最主要|主要|主要?的).{0,6}(性器官|生殖器官)/,
    truth: true, why: '卵巢是女性的主要生殖器官，能产生卵细胞并分泌雌性激素' },
  { re: /(睾丸).{0,12}(是|为).{0,10}(男性).{0,6}(最主要|主要|主要?的).{0,6}(性器官|生殖器官)/,
    truth: true, why: '睾丸是男性的主要生殖器官，能产生精子并分泌雄性激素' },
  { re: /(输精管|附睾|前列腺|精囊腺).{0,12}(是|为).{0,10}(男性).{0,6}(最主要|主要).{0,6}(性器官|生殖器官)/,
    truth: false, why: '男性的主要生殖器官是睾丸；附睾贮存和输送精子，输精管输送精子，前列腺和精囊腺分泌黏液' },

  /* 受精 / 发育 / 物质交换：三个场所不能混 */
  { re: /(受精).{0,10}(的)?(场所|部位|地点|地方).{0,8}(是|为|在).{0,8}(子宫)/,
    truth: false, why: '受精的场所是输卵管；子宫是胚胎发育的场所' },
  { re: /(受精).{0,10}(的)?(场所|部位|地点|地方).{0,8}(是|为|在).{0,8}(输卵管)/,
    truth: true, why: '精子和卵细胞在输卵管内结合形成受精卵' },
  { re: /(精子).{0,10}(与|和).{0,6}(卵细胞).{0,10}(在|于).{0,8}(子宫).{0,6}(中|内|里)?(结合|相遇)/,
    truth: false, why: '精子与卵细胞在输卵管中结合，不是在子宫中' },
  { re: /(精子).{0,10}(与|和).{0,6}(卵细胞).{0,10}(在|于).{0,8}(输卵管).{0,6}(中|内|里)?(结合|相遇)/,
    truth: true, why: '精子和卵细胞在输卵管内结合形成受精卵' },
  { re: /(胎盘).{0,14}(是|为).{0,10}(胚胎|胎儿).{0,8}(发育).{0,8}(的)?(场所|地方)/,
    truth: false, why: '胚胎发育的场所是子宫；胎盘是胎儿和母体交换物质的器官' },
  { re: /(子宫).{0,14}(是|为).{0,10}(胚胎|胎儿).{0,8}(发育).{0,8}(的)?(场所|地方)/,
    truth: true, why: '子宫是胚胎发育的场所' },
  { re: /(胎盘).{0,16}(交换物质|物质交换|物质交换的器官|物质交换的场所)/,
    truth: true, why: '胎盘呈扁圆形，是胎儿和母体交换物质的器官' },
  { re: /(羊水).{0,16}(物质交换)/,
    truth: false, why: '羊水对胎儿有保护作用；物质交换的器官是胎盘' },
  { re: /(脐带).{0,12}(是|为).{0,12}(物质交换).{0,8}(的)?(器官|场所)/,
    truth: false, why: '脐带是连接胎儿与胎盘的通道；物质交换的器官是胎盘' },
  { re: /(子宫内膜).{0,16}(物质交换)/,
    truth: false, why: '子宫内膜是胚泡着床的地方；物质交换的器官是胎盘' },
  { re: /(胎儿).{0,20}(通过|经).{0,10}(胎盘).{0,6}(和|、)?(脐带)?.{0,12}(获得|从母体获得).{0,10}(营养)/,
    truth: true, why: '胎儿通过胎盘、脐带从母体获得所需要的营养物质和氧' },
  { re: /(胎儿).{0,20}(产生|排出).{0,10}(二氧化碳|废物|代谢废物).{0,16}(胎盘|母体)/,
    truth: true, why: '胎儿产生的二氧化碳等废物，通过胎盘经母体排出' },
  { re: /(胎儿).{0,12}(直接).{0,10}(与|和).{0,6}(母体).{0,10}(血液).{0,6}(相通|混合)/,
    truth: false, why: '胎儿和母体的血液并不直接相通，是通过胎盘上的绒毛进行物质交换' },

  /* 新生命的起点 */
  { re: /(受精卵).{0,10}(是|为).{0,14}(新生命).{0,10}(第一个细胞|起点)/,
    truth: true, why: '受精卵是新生命的第一个细胞，是个体发育的起点' },
  { re: /(新生命|个体发育).{0,10}(的)?(起点).{0,8}(是|为).{0,8}(受精卵)/,
    truth: true, why: '受精卵是新生命的第一个细胞，是个体发育的起点' },
  { re: /(新生命|个体发育).{0,10}(的)?(起点).{0,8}(是|为).{0,8}(卵细胞|精子|胚泡)/,
    truth: false, why: '新生命的起点是受精卵，不是卵细胞、精子或胚泡' },
  { re: /(受精卵).{0,10}(是|属于).{0,8}(生殖细胞)/,
    truth: false, why: '人的生殖细胞只包括精子和卵细胞，受精卵是新生命的第一个细胞，不是生殖细胞' },

  /* 输卵管堵塞 */
  { re: /(输卵管).{0,12}(堵塞|不通|阻塞).{0,20}(不能|无法).{0,8}(产生卵细胞|产生雌性激素)/,
    truth: false, why: '输卵管堵塞不影响卵巢产生卵细胞和分泌雌性激素，影响的是精子和卵细胞不能结合' },
  { re: /(输卵管).{0,12}(堵塞|不通|阻塞).{0,20}(不能|无法).{0,8}(结合|受精)/,
    truth: true, why: '输卵管是精子和卵细胞结合的场所，堵塞后二者不能结合，造成不孕' },

  /* 试管婴儿 */
  { re: /(试管婴儿).{0,20}(体外受精)/,
    truth: true, why: '试管婴儿是用人工方法让卵细胞和精子在体外受精' },
  { re: /(试管婴儿).{0,20}(试管内|体外).{0,16}(完成|发育)/,
    truth: false, why: '试管婴儿是体外受精、体内发育：早期胚胎移植到子宫后，在子宫内完成发育' },
  { re: /(试管婴儿).{0,20}(在试管内|在体外).{0,10}(完成发育|发育成|发育诞生)/,
    truth: false, why: '试管婴儿是体外受精、体内发育：早期胚胎移植到子宫后，在子宫内完成发育' },
  { re: /(试管婴儿).{0,20}(无性生殖|不属于有性生殖)/,
    truth: false, why: '试管婴儿经过精子和卵细胞结合形成受精卵，属于有性生殖' },

  /* 时间节点 */
  { re: /(38\s*周|266\s*天).{0,12}(发育成熟|成熟|产出)/,
    truth: true, why: '从形成受精卵开始到第 38 周（266 天）时，胎儿就发育成熟了' },
  { re: /(8\s*周).{0,12}(胎儿|呈现出人的形态)/,
    truth: true, why: '在 8 周左右时发育成胎儿，已经呈现出人的形态' },
  { re: /(分娩).{0,20}(阴道).{0,10}(产出)/,
    truth: true, why: '成熟的胎儿和胎盘从母体的阴道产出，这个过程叫做分娩' },

  /* ══ 三、青春期 ══ */

  /* 「开始形成」是错的说法，必须先判 */
  { re: /(生殖器官).{0,16}(青春期|进入青春期).{0,12}(开始形成|才形成|形成)/,
    truth: false, why: '生殖器官在出生时就已经形成，青春期是迅速发育并逐渐成熟，不是「开始形成」' },
  { re: /(脑).{0,16}(青春期|进入青春期).{0,12}(开始快速生长|才开始快速生长|开始发育)/,
    truth: false, why: '脑的快速生长在青春期之前就已开始；青春期是神经系统的功能明显增强、趋于完善' },
  { re: /(青春期).{0,16}(最显著|显著).{0,8}(的)?(变化|特点|特征).{0,8}(是|为).{0,8}(声音变粗|心肺功能增强|肺活量增加|体重增加)/,
    truth: false, why: '青春期最显著的特点是身高突增' },
  { re: /(身高突增).{0,12}(是|为).{0,12}(青春期).{0,10}(的)?(显著特点|显著特征|显著变化)/,
    truth: true, why: '身高突增是青春期的一个显著特点' },
  { re: /(青春期).{0,16}(最显著|显著).{0,8}(的)?(变化|特点|特征).{0,8}(是|为).{0,8}(身高突增)/,
    truth: true, why: '青春期最显著的变化是身高突增' },

  /* 遗精 / 月经：正常生理现象 */
  { re: /(遗精|月经).{0,16}(不正常|病态|异常|疾病|羞耻|丢人)/,
    truth: false, why: '遗精和月经都是正常的生理现象' },
  { re: /(遗精).{0,14}(正常|生理现象)/,
    truth: true, why: '遗精是指男孩进入青春期后有时在睡梦中精液自尿道排出的现象，是正常的生理现象' },
  { re: /(月经).{0,14}(正常|生理现象)/,
    truth: true, why: '月经是卵巢和子宫内膜周期性变化的结果，是正常的生理现象' },
  { re: /(月经).{0,16}(卵巢|子宫内膜).{0,10}(周期性).{0,6}(变化)/,
    truth: true, why: '月经来潮与卵巢和子宫内膜的周期性变化有关' },
  { re: /(月经).{0,20}(初潮).{0,16}(不规律|没规律|不一定按规律).{0,12}(正常)/,
    truth: true, why: '月经初潮时卵巢功能不稳定，半年到一年内月经不一定按规律来潮，属正常现象' },

  /* 第二性征与激素 */
  { re: /(胡须|喉结|声音变粗|声调较低).{0,20}(与|和).{0,10}(睾丸).{0,10}(无关|没有关系)/,
    truth: false, why: '男性第二性征的出现与睾丸分泌的雄性激素有关' },
  { re: /(胡须|喉结|声音变粗|声调较低).{0,20}(睾丸|雄性激素)/,
    truth: true, why: '男性第二性征表现为胡须腋毛生长、喉结突出、声音变粗声调较低，由睾丸分泌的雄性激素引起' },
  { re: /(骨盆).{0,10}(宽大|增宽|变宽).{0,16}(雌性激素|卵巢)/,
    truth: true, why: '女性第二性征表现为骨盆宽大等，由卵巢分泌的雌性激素引起' },
  { re: /(第二性征).{0,16}(性激素).{0,10}(作用|引起|促进)/,
    truth: true, why: '在性激素的作用下，男女各自出现第二性征' },
  { re: /(青春期).{0,16}(是|为).{0,20}(黄金时期)/,
    truth: true, why: '青春期是一生中身体发育和智力发展的黄金时期' },
  { re: /(神经系统|心脏|肺).{0,16}(功能).{0,10}(明显增强|增强)/,
    truth: true, why: '青春期神经系统以及心脏和肺等器官的功能也明显增强' },

  /* 心理变化：身体变化不能算心理变化 */
  { re: /(身高突增|心脏收缩能力增强|肺活量增加|体重迅速增长).{0,12}(属于|是).{0,6}(心理变化)/,
    truth: false, why: '身高突增、心脏收缩能力增强、肺活量增加都是身体变化，不是心理变化' },
  { re: /(独立意识|性意识).{0,16}(萌动|增强|形成|较强)/,
    truth: true, why: '青春期心理变化表现为独立意识增强、性意识开始萌动' },
  { re: /(性意识).{0,20}(异性).{0,16}(疏远|接近|依恋).{0,10}(正常)/,
    truth: true, why: '性意识萌动表现为从初期与异性疏远到逐渐愿意接近，都是正常的心理变化' },
  { re: /(青春期).{0,16}(心事|困扰|烦恼).{0,20}(绝对|千万).{0,10}(不能|不要).{0,10}(告诉|倾诉)/,
    truth: false, why: '遇到烦心事应合理宣泄、适当倾诉，与师长密切交流，而不是绝对不告诉任何人' },

  /* 年龄差异 */
  { re: /(女孩|女生).{0,16}(青春期|身高增长|身高突增).{0,16}(比|早于).{0,6}(男孩|男生).{0,6}(早)/,
    truth: true, why: '女孩身高增长速度加快的年龄一般比男孩早两年左右' },
  { re: /(男孩|男生).{0,16}(青春期).{0,16}(比|早于).{0,6}(女孩|女生).{0,6}(早)/,
    truth: false, why: '女孩进入青春期的年龄一般比男孩早' },

  /* ══ 四、跨章干扰项（遗传/性别决定）══ */
  { re: /(胎儿).{0,10}(性别).{0,16}(仅|只).{0,10}(由|取决于).{0,10}(母亲|母方)/,
    truth: false, why: '胎儿的性别由受精时精子携带的性染色体决定，不是仅由母亲决定' },
  { re: /(同卵双胞胎).{0,20}(遗传物质).{0,10}(完全相同).{0,16}(性状).{0,10}(也?完全相同)/,
    truth: false, why: '同卵双胞胎遗传物质相同，但性状还受环境影响，不会完全相同' },

  /* ══ 五、人与类人猿的根本区别（①②③④ 组合题的素材）══ */
  { re: /(脑).{0,10}(发育).{0,10}(程度|水平).{0,8}(不同|差异)/,
    truth: true, why: '人和现代类人猿的脑发育程度不同，人的大脑更发达' },
  { re: /(制造和使用工具|制造工具|使用工具).{0,10}(能力|本领).{0,8}(不同|差异)/,
    truth: true, why: '人能制造和使用复杂工具，现代类人猿只能使用天然工具，能力不同' },
  { re: /(运动方式).{0,10}(不同|差异)/,
    truth: true, why: '人能直立行走，现代类人猿以树栖为主、不能真正直立行走，运动方式不同' },

  /* ══ 六、补：语序反过来的几条 ══ */
  { re: /(性激素).{0,16}(作用).{0,24}(第二性征)/,
    truth: true, why: '在性激素的作用下，男女各自出现第二性征' },
  { re: /(四肢着地).{0,24}(直立行走)/,
    truth: true, why: '从猿到人的进化过程中，由四肢着地逐渐发展为直立行走' },
  { re: /(群体生活|集体生活|群体).{0,14}(产生|出现).{0,8}(了)?(语言)/,
    truth: true, why: '在群体生活中产生了语言' },
  { re: /(工具).{0,10}(越来越|逐渐|日益).{0,8}(复杂)/,
    truth: true, why: '古人类制造的工具越来越复杂，这又促进了脑的发育' },
  { re: /(结合|受精).{0,12}(发生在|在|于).{0,12}(输卵管)/,
    truth: true, why: '精子和卵细胞在输卵管内结合形成受精卵' },
  { re: /(由|来自|产生于).{0,10}(男性|男).{0,8}(睾丸).{0,10}(产生|分泌)?/,
    truth: true, why: '精子由睾丸产生，睾丸还分泌雄性激素' },
  { re: /(由|来自|产生于).{0,10}(女性|女).{0,8}(卵巢).{0,10}(产生|分泌)?/,
    truth: true, why: '卵细胞由卵巢产生，卵巢还分泌雌性激素' },
  /* 精子只提供细胞核，早期胚胎营养来自卵细胞的卵黄 */
  { re: /(精子|精细胞).{0,14}(为|给).{0,12}(胚胎|受精卵|发育).{0,12}(提供).{0,8}(大量|主要|丰富)?(营养)/,
    truth: false, why: '精子只为卵细胞提供细胞核（遗传物质），胚胎早期发育的营养来自卵细胞的卵黄' },
  { re: /(为|给).{0,10}(胚胎|受精卵).{0,12}(提供).{0,10}(大量|主要|丰富).{0,6}(营养)/,
    truth: false, why: '胚胎早期发育的营养来自卵细胞的卵黄，精子只提供细胞核' },
];

/* ══════════════════════════════════════════════════════════════════
   工具
   ══════════════════════════════════════════════════════════════════ */

const OPT = /^[A-D][.、．]\s*/;

function pickOpt(opts, key) {
  const k = String(key || '');
  return opts.findIndex(o => String(o).replace(OPT, '').includes(k));
}

function finish(opts, idx, chain) {
  if (idx < 0 || idx >= opts.length) return { ans: null, chain: [...chain, '选项里没找到对应项'] };
  return { ans: 'ABCD'[idx], chain };
}

/** 判一句话的真伪。规则按表序逐条试，第一条命中即返回。 */
function judgeStatement(text) {
  const s = String(text || '');
  for (const r of RULES) {
    if (r.re.test(s)) return { truth: r.truth, why: r.why };
  }
  return null;
}

/** 从题干抽主语：「关于青春期的叙述错误的是」→「青春期」。
 *  中考选项极爱省略主语，只写「是身体发育的黄金时期」，不补主语规则就抓不到。 */
function subjectOf(stem) {
  const s = String(stem || '');
  const m = s.match(/(?:关于|有关|对于)\s*([^，。？的]{2,12}?)\s*的(?:叙述|说法|描述|表述|判断|内容|变化|特点)/);
  return m ? m[1].trim() : '';
}

/** 题干里拎出 ①②③④ 分条。排序题和组合判断题都用得上。 */
function itemsOf(text) {
  const s = String(text || '');
  const out = [];
  const re = /([①②③④⑤⑥])\s*([^①②③④⑤⑥]+)/g;
  let m;
  while ((m = re.exec(s))) out.push({ mark: m[1], text: m[2].trim().replace(/[，。；;]$/, '') });
  return out;
}

/** 进化链定位：把题干里的分条文字对到链上某一步，返回序号（1 起）。对不上返回 null。 */
const STEP_KW = [
  { i: 1, re: /(树栖|下地|地面生活|转为地面)/ },
  { i: 2, re: /(直立行走|双足直立|四肢行走转为)/ },
  { i: 3, re: /(制造|使用工具|工具)/ },
  { i: 4, re: /(用火|火的使用|使用火|取火)/ },
  { i: 5, re: /(脑|脑容量)/ },
  { i: 6, re: /(语言)/ },
];

function chainPos(text) {
  const s = String(text || '');
  for (const k of STEP_KW) if (k.re.test(s)) return k.i;
  return null;
}

/* ══════════════════════════════════════════════════════════════════
   主入口
   ══════════════════════════════════════════════════════════════════ */

export function solveHumanOrigin(q) {
  const type = q.type;
  const opts = (q.opts || []).map(String);
  const stem = String(q.stem || '');
  const chain = [];

  /* ── 共同祖先 ── */
  if (type === 'originAncestor') {
    chain.push(`人类和现代类人猿的共同祖先：${HUMAN_ORIGIN.ancestor}`);
    chain.push(`提出者：${HUMAN_ORIGIN.darwin.name}（${HUMAN_ORIGIN.darwin.book}）`);
    if (!opts.length) return { ans: HUMAN_ORIGIN.ancestor, chain };
    /* 问「亲缘关系最近」→ 黑猩猩；问「共同祖先」→ 森林古猿 */
    if (/(亲缘关系最近|最近亲|关系最近)/.test(stem)) {
      chain.push(`现生类人猿中与人类亲缘关系最近的是${CLOSEST_APE}`);
      return finish(opts, pickOpt(opts, CLOSEST_APE), chain);
    }
    return finish(opts, pickOpt(opts, HUMAN_ORIGIN.ancestor), chain);
  }

  /* ── 进化链顺序 ── */
  if (type === 'evolveOrder') {
    EVOLVE.chain.forEach((s, i) => chain.push(`${i + 1}. ${s.step}：${s.why}`));
    const items = itemsOf(stem);
    if (!items.length) return { ans: null, chain: [...chain, '题干里没有 ①②③④ 分条'] };
    const keyed = items.map(it => ({ ...it, pos: chainPos(it.text) }));
    for (const k of keyed) chain.push(`${k.mark}「${k.text}」→ 链上第 ${k.pos || '?'} 步`);
    if (keyed.some(k => k.pos === null)) return { ans: null, chain: [...chain, '有分条对不上进化链'] };
    /* 按链上顺序排好的 mark 串 */
    const sorted = [...keyed].sort((a, b) => a.pos - b.pos).map(k => k.mark).join('');
    chain.push(`按时间先后应为：${sorted}`);
    if (!opts.length) return { ans: sorted, chain };
    const p = opts.findIndex(o => {
      const body = String(o).replace(OPT, '').replace(/[\s、，,]/g, '');
      return body === sorted;
    });
    return finish(opts, p, chain);
  }

  /* ── 进化链某一步 ── */
  if (type === 'evolveStep') {
    EVOLVE.chain.forEach((s, i) => chain.push(`${i + 1}. ${s.step}：${s.why}`));
    chain.push(`人猿分界的标志：${EVOLVE.keyStep}`);
    if (!opts.length) return { ans: EVOLVE.keyStep, chain };
    /* 问「标志/分界」→ 直立行走 */
    if (/(标志|分界|关键|第一步)/.test(stem)) return finish(opts, pickOpt(opts, EVOLVE.keyStep), chain);
    /* 问「最显著的变化」→ 脑容量增加 */
    if (/(最显著|最明显).{0,10}(变化)/.test(stem)) return finish(opts, pickOpt(opts, '脑'), chain);
    /* 问「下地生活的原因」→ 森林大量消失 */
    if (/(下地|地面生活).{0,12}(原因|主要原因)/.test(stem)) return finish(opts, pickOpt(opts, '森林'), chain);
    /* 问「语言产生的原因」→ 群体生活 */
    if (/(语言).{0,12}(原因|最主要)/.test(stem)) return finish(opts, pickOpt(opts, '群体'), chain);
    /* 问「用火的意义」→ 改善营养，促进脑发育 */
    if (/(用火|火).{0,12}(意义|作用|好处)/.test(stem)) return finish(opts, pickOpt(opts, '脑'), chain);
    return finish(opts, pickOpt(opts, EVOLVE.keyStep), chain);
  }

  /* ── 露西化石 ── */
  if (type === 'lucyEvidence') {
    const L = EVOLVE.lucy;
    chain.push(`${L.name}：${L.age} 万年前，发现于${L.where}`);
    chain.push(`骨骼特征：${L.feature}`);
    chain.push(`能推测出的能力：直立行走（不能推测制造工具、取火、语言）`);
    if (!opts.length) return { ans: '直立行走', chain };
    if (/(不能|无法|推不出|不足以).{0,10}(说明|推测|证明)/.test(stem)) {
      /* 反向问：哪个推不出 */
      const p = opts.findIndex(o => /(制造工具|使用工具|人工取火|使用火|语言)/.test(String(o).replace(OPT, '')));
      if (p >= 0) return finish(opts, p, chain);
    }
    return finish(opts, pickOpt(opts, '直立行走'), chain);
  }

  /* ── 事实与观点 ── */
  if (type === 'factOpinion') {
    const want = /(观点)/.test(stem) ? '观点' : '事实';
    chain.push(`事实：${FACT_OPINION.fact}`);
    chain.push(`观点：${FACT_OPINION.opinion}`);
    chain.push(`本次要找的是「${want}」`);
    if (!opts.length) return { ans: want, chain };
    const hits = [];
    for (let i = 0; i < opts.length; i++) {
      const body = String(opts[i]).replace(OPT, '');
      const r = factOrOpinion(body);
      chain.push(`选项 ${'ABCD'[i]}「${body}」→ ${r ? r.kind : '判不出'}${r ? `（${r.why}）` : ''}`);
      if (r && r.kind === want) hits.push(i);
    }
    if (hits.length === 1) return finish(opts, hits[0], chain);
    if (hits.length === 0) return { ans: null, chain: [...chain, `没有一个选项判为「${want}」`] };
    return { ans: null, chain: [...chain, `有 ${hits.length} 个选项都判为「${want}」，报疑`] };
  }

  /* ── 生殖器官功能 ── */
  if (type === 'reproOrgan') {
    /* 先处理「分别是」——一题干几项，选项是一串器官。
       例：产生精子、卵细胞和受精的场所分别是 → 睾丸、卵巢、输卵管。
       不能只按「睾丸」找选项，A 里也含睾丸。 */
    if (/(分别)/.test(stem)) {
      const keys = [];
      if (/(产生精子|精子)/.test(stem)) keys.push('睾丸');
      if (/(产生卵细胞|卵细胞|卵子)/.test(stem)) keys.push('卵巢');
      if (/(受精)/.test(stem)) keys.push('输卵管');
      if (/(胚胎|胎儿).{0,10}(发育)/.test(stem)) keys.push('子宫');
      if (/(物质交换)/.test(stem)) keys.push('胎盘');
      if (keys.length >= 2) {
        chain.push(`题干一次问了 ${keys.length} 项：${keys.join('、')}`);
        chain.push(`要选同时含这 ${keys.length} 项的选项，只含一项的都是陷阱`);
        const p = opts.findIndex(o => {
          const b = String(o).replace(OPT, '');
          return keys.every(k => b.includes(k));
        });
        if (p >= 0) return finish(opts, p, chain);
      }
    }
    /* 先看题干问的是哪个器官 */
    const named = ['睾丸', '卵巢', '子宫', '输卵管', '阴道', '附睾', '输精管', '前列腺', '精囊腺', '阴囊']
      .find(n => stem.includes(n));
    if (named) {
      const p = reproPart(named);
      if (p) chain.push(`${p.name}：${p.func}`);
      const m = isMainOrgan(named);
      if (m) chain.push(m.yes ? `是主要生殖器官（${m.why}）` : `不是主要生殖器官（${m.why}）`);
      if (!opts.length) return { ans: p ? p.func : null, chain };
      /* 问「功能是」→ 按功能关键词找选项 */
      if (/(功能|作用)/.test(stem) && p) {
        const keys = p.func.replace(/，/g, '|').split('|').map(x => x.replace(/^.*?([产输贮排保分]).*$/, '$1'));
        const hit = opts.findIndex(o => {
          const b = String(o).replace(OPT, '');
          return p.func.split('，').some(f => b.includes(f.slice(0, 4))) || b.includes(p.func);
        });
        if (hit >= 0) return finish(opts, hit, chain);
      }
      /* 问「哪个是主要生殖器官」→ 睾丸/卵巢 */
      if (/(主要|最主要)/.test(stem)) {
        return finish(opts, pickOpt(opts, p && p.sex === 'male' ? '睾丸' : '卵巢'), chain);
      }
      return finish(opts, pickOpt(opts, named), chain);
    }
    /* 问「产生精子/卵细胞的器官」 */
    if (/(产生精子|产生精细胞)/.test(stem)) {
      chain.push('精子由睾丸产生，睾丸还分泌雄性激素');
      if (!opts.length) return { ans: '睾丸', chain };
      return finish(opts, pickOpt(opts, '睾丸'), chain);
    }
    if (/(产生卵细胞|产生卵子|产生生殖细胞)/.test(stem)) {
      const isFemale = /(女性|女|卵巢|雌)/.test(stem) || !/(男性|男)/.test(stem);
      chain.push(isFemale ? '卵细胞由卵巢产生，卵巢还分泌雌性激素' : '精子由睾丸产生');
      if (!opts.length) return { ans: isFemale ? '卵巢' : '睾丸', chain };
      return finish(opts, pickOpt(opts, isFemale ? '卵巢' : '睾丸'), chain);
    }
    /* 兜底：把两套表都摊开 */
    chain.push(`男性主要生殖器官：${REPRO_SYS.male.main}（${REPRO_SYS.male.func.join('、')}）`);
    chain.push(`女性主要生殖器官：${REPRO_SYS.female.main}（${REPRO_SYS.female.func.join('、')}）`);
    if (!opts.length) return { ans: '睾丸和卵巢', chain };
    return { ans: null, chain: [...chain, '题干没指明问哪个器官'] };
  }

  /* ── 场所类：受精 / 发育 / 物质交换 ── */
  if (type === 'reproPlace') {
    chain.push(`受精场所：${REPRO_PROCESS.fertilize.where}`);
    chain.push(`胚胎发育场所：子宫`);
    chain.push(`物质交换器官：${REPRO_PROCESS.placenta.def}`);
    if (!opts.length) return { ans: null, chain };

    /* 题干直接点名了器官（「子宫的主要功能是」「输卵管堵塞导致不孕」）：
       按这个器官自己的功能去找选项，不能一律往「胎盘」兜。 */
    const ORGAN_FUNC = {
      子宫: /(胚胎|胎儿).{0,8}(发育)/,
      胎盘: /(交换物质|物质交换)/,
      输卵管: /(输送卵细胞|受精|结合)/,
      卵巢: /(产生卵细胞|分泌雌性激素)/,
      阴道: /(产出|分娩|通道|精子进入)/,
      羊水: /羊水/,
      脐带: /脐带/,
      附睾: /(贮存|输送精子)/,
      输精管: /输送精子/,
    };
    const named = Object.keys(ORGAN_FUNC).find(k => stem.includes(k));
    if (named) {
      const p = reproPart(named);
      chain.push(`题干点名了「${named}」：${p ? p.func : '按课本表述判'}`);
      const hit = opts.findIndex(o => ORGAN_FUNC[named].test(String(o).replace(OPT, '')));
      if (hit >= 0) return finish(opts, hit, chain);
      /* 反向问（「不是因为子宫的哪项功能」）时按器官名兜底 */
      return finish(opts, pickOpt(opts, named), chain);
    }

    if (/(物质交换)/.test(stem)) {
      chain.push('胎盘呈扁圆形，绒毛内有毛细血管，通过绒毛与母体血液进行物质交换');
      return finish(opts, pickOpt(opts, '胎盘'), chain);
    }
    if (/(受精|结合|相遇)/.test(stem) && !/(发育)/.test(stem)) {
      chain.push(REPRO_PROCESS.fertilize.path);
      return finish(opts, pickOpt(opts, '输卵管'), chain);
    }
    if (/(发育).{0,10}(场所|地方|部位)/.test(stem) || /(胚胎|胎儿).{0,10}(发育)/.test(stem)) {
      return finish(opts, pickOpt(opts, '子宫'), chain);
    }
    if (/(产出|分娩|通道)/.test(stem)) return finish(opts, pickOpt(opts, '阴道'), chain);
    return finish(opts, pickOpt(opts, '胎盘'), chain);
  }

  /* ── 生殖过程链 ── */
  if (type === 'reproProcess') {
    REPRO_PROCESS.steps.forEach((s, i) => chain.push(`${i + 1}. ${s}`));
    chain.push(`孕期：${REPRO_PROCESS.weeks} 周 = ${pregDaysBook()} 天`);
    if (!opts.length) return { ans: '受精卵→胚泡→胚胎→胎儿→新生儿', chain };
    /* 「起点和形成的部位分别是」：两个都要对上，只含受精卵的选项是陷阱 */
    if (/(起点).{0,24}(部位|场所|位置|地方)/.test(stem) || /(部位|场所|位置).{0,24}(起点)/.test(stem)) {
      chain.push('新生命的起点是受精卵，形成的部位是输卵管，两项都要对上');
      const p = opts.findIndex(o => {
        const b = String(o).replace(OPT, '');
        return /受精卵/.test(b) && /输卵管/.test(b);
      });
      if (p >= 0) return finish(opts, p, chain);
    }
    /* 问起点 */
    if (/(起点|第一个细胞)/.test(stem)) return finish(opts, pickOpt(opts, '受精卵'), chain);
    /* 问胚泡着床在哪 */
    if (/(胚泡).{0,16}(附着|着床|植入)/.test(stem)) return finish(opts, pickOpt(opts, '子宫内膜'), chain);
    /* 问羊水 */
    if (/(羊水)/.test(stem)) return finish(opts, pickOpt(opts, '羊水'), chain);
    return finish(opts, pickOpt(opts, '受精卵'), chain);
  }

  /* ── 青春期变化 ── */
  if (type === 'pubertyChange') {
    chain.push(PUBERTY.height);
    chain.push(PUBERTY.hormone);
    chain.push(PUBERTY.organ);
    chain.push(`男性第二性征：${PUBERTY.sexChar.male.join('、')}`);
    chain.push(`女性第二性征：${PUBERTY.sexChar.female.join('、')}`);
    if (!opts.length) return { ans: '身高突增', chain };
    if (/(最显著|显著).{0,10}(变化|特点|特征)/.test(stem)) {
      return finish(opts, pickOpt(opts, '身高突增'), chain);
    }
    if (/(遗精)/.test(stem)) {
      chain.push(PUBERTY.emission.def);
      return finish(opts, pickOpt(opts, '遗精'), chain);
    }
    if (/(月经)/.test(stem)) {
      chain.push(PUBERTY.menstruation.trigger);
      return finish(opts, pickOpt(opts, '月经'), chain);
    }
    /* 问「分泌激素促进某特征的器官」 */
    const feat = ['胡须', '喉结', '声音变粗', '月经', '乳房', '骨盆'].find(f => stem.includes(f));
    if (feat) {
      const h = pubertyHormone(feat);
      if (h) {
        chain.push(`「${feat}」由${h.from}分泌的${h.hormone}引起：${h.why}`);
        return finish(opts, pickOpt(opts, h.from), chain);
      }
    }
    return finish(opts, pickOpt(opts, '身高突增'), chain);
  }

  /* ── 青春期心理 ── */
  if (type === 'pubertyPsych') {
    chain.push(`心理变化：${PUBERTY.psych.change}`);
    chain.push(`性意识：${PUBERTY.psych.sexAware}`);
    chain.push(`关键期：${PUBERTY.psych.key}`);
    if (!opts.length) return { ans: PUBERTY.psych.key, chain };
    /* 问「属于心理变化的是」→ 独立意识/性意识 */
    if (/(心理变化)/.test(stem)) {
      const p = opts.findIndex(o => /(独立意识|性意识|心事|烦恼|情绪)/.test(String(o).replace(OPT, '')));
      if (p >= 0) return finish(opts, p, chain);
    }
    /* 问「不能帮助解决困扰的是」→ 绝对化表述 */
    if (/(不能|不正确|错误).{0,10}(帮助|解决)/.test(stem)) {
      const p = opts.findIndex(o => /(绝对|千万|不能告诉|憋在心里|沉默)/.test(String(o).replace(OPT, '')));
      if (p >= 0) return finish(opts, p, chain);
    }
    return { ans: null, chain: [...chain, '题干没指明要问心理变化的哪一面'] };
  }

  /* ── 多选一：说法正确 / 说法错误 ── */
  if (type === 'pickTrue' || type === 'pickFalse') {
    const want = type === 'pickTrue';

    /* 选项是「①②③」组合形式：题干分条逐条判真伪，再找对应组合。
       例：人与类人猿的根本区别 ①②④（③生殖方式不是区别）。 */
    const items = itemsOf(stem);
    const isCombo = opts.some(o => /[①②③④⑤⑥]/.test(String(o)));
    if (items.length >= 2 && isCombo) {
      chain.push(`题干分 ${items.length} 条，逐条判真伪，再找组合`);
      const truth = {};
      for (const it of items) {
        const r = judgeStatement(it.text);
        truth[it.mark] = r ? r.truth : null;
        chain.push(`${it.mark}「${it.text}」→ ${r ? (r.truth ? '真' : '假') : '判不出'}${r ? `（${r.why}）` : ''}`);
      }
      const need = items.filter(it => truth[it.mark] === want).map(it => it.mark).join('');
      chain.push(`应选的组合是：${need}`);
      const p = opts.findIndex(o => {
        const body = String(o).replace(OPT, '').replace(/[\s、，,]/g, '');
        return body === need;
      });
      if (p >= 0) return finish(opts, p, chain);
      return { ans: null, chain: [...chain, `选项里没有「${need}」这个组合`] };
    }

    const subj = subjectOf(stem);
    if (subj) chain.push(`题干主语「${subj}」，选项省略主语的补上再判`);
    const hits = [], unknown = [];
    for (let i = 0; i < opts.length; i++) {
      const body = String(opts[i]).replace(OPT, '');
      const text = subj && !body.startsWith(subj) ? subj + body : body;
      const r = judgeStatement(text);
      chain.push(`选项 ${'ABCD'[i]}「${body}」→ ${r ? (r.truth ? '真' : '假') : '判不出'}${r ? `（${r.why}）` : ''}`);
      if (!r) unknown.push('ABCD'[i]);
      else if (r.truth === want) hits.push(i);
    }
    if (hits.length === 1) return finish(opts, hits[0], chain);
    if (hits.length === 0) return { ans: null, chain: [...chain, `没有一个选项判为「${want ? '真' : '假'}」${unknown.length ? `，另有 ${unknown.join('、')} 判不出` : ''}`] };
    return { ans: null, chain: [...chain, `有 ${hits.length} 个选项都判为「${want ? '真' : '假'}」，报疑`] };
  }

  /* ── 判断题 ── */
  if (type === 'judge') {
    const target = q.claim || stem;
    const r = judgeStatement(target);
    if (!r) return { ans: null, chain: [...chain, `「${target}」判不出`] };
    chain.push(`「${target}」→ ${r.truth ? '√' : '×'}（${r.why}）`);
    return { ans: r.truth ? '√' : '×', chain };
  }

  return { ans: null, chain: [...chain, `未知题型：${type}`] };
}

export { judgeStatement, subjectOf, itemsOf, chainPos };
