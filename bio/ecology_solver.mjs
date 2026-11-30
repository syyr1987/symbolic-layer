/**
 * bio/ecology_solver.mjs —— 第一单元第二章《了解生物圈》解法层
 *
 * 这一章三节各有各的判法，所以不硬套一条链：
 *   第一节 靠「因素归属 + 关系归类 + 实验变量」三张表
 *   第二节 靠「成分归属 + 食物链校验 + 富集顺序」
 *   第三节 靠「圈层限定词 + 类型别称」
 *
 * 数值一律走 ecology.mjs 里的 bioCalc 出口，这里不出现裸算式。
 */

import {
  BIOSPHERE, ECO_FACTOR, ABIOTIC_EFFECT, BIO_RELATION, ADAPT, INFLUENCE, ADAPT_CONCL,
  EXP, ECOSYSTEM, FOOD_CHAIN, BIO_ACCUM, AUTO_REG, ECO_TYPES, UNITY, BIOSPHERE2,
  bioThickness, biosphere2Hectare, landO2Share,
  bioLayerOf, ecoFactorKind, relationOf, adaptOrInfluence, ecoTypeProfile, ecoTypeByClue,
  checkFoodChain, accumOrder,
} from './ecology.mjs';
import { toNum } from './bio_calc.mjs';

/* ══════════════════════════════════════════════════════════════════
   陈述规则表
   排序原则：① 否定式 > 肯定式（「包括…的全部」里的「包括」会被宽规则抓到）
             ② 限定词齐全 > 无限定词
             ③ 明确主语 > 语境依赖 > 通用
   ══════════════════════════════════════════════════════════════════ */

const RULES = [
  /* ── 生物圈的定义 ──
     「总和」与「总称」一字之差：总和含环境，总称只有生物。 */
  { re: /(生物圈).{0,20}(所有|全部)?(生物).{0,6}(的)?(总称|总合)/,
    truth: false, why: '生物圈是地球上所有的生物与其环境的总和，只说是「所有生物的总称」漏掉了环境' },
  { re: /(生物圈).{0,24}(所有|全部).{0,6}生物.{0,12}(与|及其|和).{0,6}(其)?(生存|生活)?(的)?(环境|生存环境).{0,6}(的)?(总和|统一整体)/,
    truth: true, why: '地球上所有的生物与其环境的总和就叫生物圈' },
  { re: /(所有|全部).{0,4}生物.{0,12}(与|及其).{0,6}(其)?(环境|生存环境).{0,8}(的)?(总和|统一整体).{0,8}(叫做|称为|叫).{0,4}(生物圈)/,
    truth: true, why: '地球上所有的生物与其环境的总和就叫生物圈' },
  { re: /(所有|全部).{0,6}生物.{0,8}(及其|和|与).{0,6}(生活|生存)?(环境)/,
    truth: true, why: '生物圈包含地球上所有的生物及其生活环境，是地球上最大的生态系统' },

  /* ── 生物圈的范围 ──
     先判「全部/整个」为假，再判「底部/大部/表面」齐全为真。 */
  { re: /(生物圈).{0,40}(全部|整个|所有).{0,24}(大气圈|水圈|岩石圈)/,
    truth: false, why: '生物圈只包括大气圈的底部、水圈的大部和岩石圈的表面，不是三个圈层的全部' },
  { re: /(生物圈).{0,40}(大气圈|水圈|岩石圈).{0,16}(全部|整个)/,
    truth: false, why: '生物圈只包括大气圈的底部、水圈的大部和岩石圈的表面，不是三个圈层的全部' },
  { re: /(生物圈).{0,24}(大气圈).{0,6}(的)?(底部).{0,16}(水圈).{0,6}(的)?(大部).{0,16}(岩石圈).{0,6}(的)?(表面)/,
    truth: true, why: '生物圈的范围包括大气圈的底部、水圈的大部和岩石圈的表面' },
  { re: /(大气圈).{0,6}(的)?(底部).{0,20}(水圈).{0,6}(的)?(大部).{0,20}(岩石圈).{0,6}(的)?(表面)/,
    truth: true, why: '生物圈的范围包括大气圈的底部、水圈的大部和岩石圈的表面' },
  /* 只列三个圈层、不带限定词 → 按「全部」处理，判假 */
  { re: /(生物圈).{0,24}(包括|范围是|范围为).{0,10}(大气圈|水圈|岩石圈).{0,16}(大气圈|水圈|岩石圈).{0,16}(大气圈|水圈|岩石圈)(?!.{0,6}(底部|大部|表面))/,
    truth: false, why: '生物圈的范围要说清限定词：大气圈的底部、水圈的大部、岩石圈的表面，只说三个圈层等于说它们的全部' },
  { re: /(岩石圈).{0,6}(的)?(内部|下层|深处).{0,16}(属于|在|是).{0,10}(生物圈)/,
    truth: false, why: '岩石圈的内部环境恶劣，没有生物生存，不属于生物圈；生物圈只包括岩石圈的表面' },
  { re: /(生物圈).{0,30}(不包括|不包含).{0,16}(岩石圈).{0,6}(的)?(内部|下层)/,
    truth: true, why: '生物圈的范围包括大气圈的底部、水圈的大部和岩石圈的表面，不包括岩石圈的内部' },

  /* ── 生物圈的厚度 ── */
  { re: /(生物圈).{0,20}(10|十).{0,4}千米.{0,20}(10|十).{0,4}千米/,
    truth: true, why: '以海平面为标准划分，生物圈向上可达到约 10 千米的高度，向下可深入 10 千米左右的深度' },
  { re: /(生物圈).{0,20}(20|二十).{0,4}千米/,
    truth: true, why: '生物圈向上约 10 千米、向下约 10 千米，厚度约为 20 千米' },
  { re: /(生物圈).{0,20}(100|一百).{0,4}(米).{0,10}(范围|厚度)/,
    truth: false, why: '生物圈向上约 10 千米、向下约 10 千米，厚度约 20 千米，不是各 100 米' },

  /* ── 圈层里的生物 ── */
  { re: /(岩石圈).{0,16}(一切|所有).{0,6}陆生生物.{0,6}(的)?(立足点)/,
    truth: true, why: '岩石圈是一切陆生生物的「立足点」' },
  { re: /(水圈).{0,24}(150|一百五十).{0,4}米.{0,10}(以内|以内?的?水层)/,
    truth: true, why: '水圈中几乎到处都有生物，但大多数生物生活在距海平面 150 米以内的水层中' },
  { re: /(大气圈).{0,24}(飞翔|飞行).{0,8}(的)?(昆虫|鸟类)/,
    truth: true, why: '大气圈中生活的生物，主要是能够飞翔的昆虫和鸟类，还有细菌等微小生物' },
  { re: /(大气圈).{0,16}(整个|全部|上部).{0,10}(都|均)?(有|存在).{0,6}生物/,
    truth: false, why: '只有大气圈的底部有生物，大气圈上部温度、气压条件恶劣，不适合生物生存' },

  /* ── 生物圈是最大的生态系统 ── */
  { re: /(海洋|森林|草原|农田|湿地|城市|淡水).{0,6}生态系统.{0,12}(是|为).{0,8}(地球上)?(最大|最大的).{0,6}生态系统/,
    truth: false, why: '生物圈是地球上最大的生态系统，海洋、森林等只是生物圈中的一个类型' },
  /* 反序：选项常写「草原是地球上最大的生态系统」，类型名后直接跟「是」 */
  { re: /(海洋|森林|草原|农田|湿地|城市|淡水|荒漠|池塘|河流).{0,8}(是|为).{0,10}(地球上)?(最大|最大的).{0,8}(的)?生态系统/,
    truth: false, why: '生物圈是地球上最大的生态系统，海洋、森林等只是生物圈中的一个类型' },
  { re: /(生物圈).{0,16}(是|为).{0,10}(地球上)?(最大|最大的).{0,6}生态系统/,
    truth: true, why: '生物圈是地球上最大的生态系统，是所有生物共同的家园' },
  { re: /(生物圈).{0,20}(多种|各种).{0,8}类型.{0,6}(的)?生态系统.{0,6}(的)?(总和|统一整体)/,
    truth: true, why: '生物圈是地球上多种类型生态系统的总和，各类生态系统相互关联，共同构成这个最大的生态系统' },
  { re: /(生物圈).{0,16}(所有|全部).{0,4}生物.{0,6}(共同)?(的)?(家园)/,
    truth: true, why: '生物圈是所有生物共同的家园' },
  { re: /(生物圈).{0,20}(资源).{0,10}(取之不尽|用之不竭|无限)/,
    truth: false, why: '生物圈的资源是有限的，要合理开发和利用' },

  /* ── 生态因素 ── */
  { re: /(生态因素).{0,20}(影响).{0,10}(生物).{0,8}(的)?(生活|生存|分布)/,
    truth: true, why: '环境中影响生物的生活和分布的因素叫做生态因素' },
  { re: /(生态因素).{0,16}(分|包括).{0,10}(非生物因素).{0,10}(生物因素)/,
    truth: true, why: '生态因素可分为两类：非生物因素和生物因素' },
  { re: /(生物因素).{0,16}(影响|指).{0,10}(某种生物).{0,6}(生活|生存).{0,10}(的)?(其他生物)/,
    truth: true, why: '生物因素是指影响某种生物生活的其他生物' },
  { re: /(环境).{0,10}(仅仅|只是|仅).{0,10}(指|是).{0,10}(生物).{0,6}(生活|生存).{0,6}(的)?(地点|空间)/,
    truth: false, why: '生物的生活环境不仅是指生物的生存空间，还包括存在于它周围的各种影响因素' },
  { re: /(阳光|温度|水分|空气|土壤|湿度|光照).{0,10}(属于|是).{0,6}生物因素/,
    truth: false, why: '光、温度、水、空气、土壤、湿度属于非生物因素；生物因素是指影响某种生物生活的其他生物' },
  { re: /(蝗虫|杂草|蚜虫|鼠|兔|鸟|蛇|细菌|真菌|其他生物).{0,12}(属于|是).{0,6}非生物因素/,
    truth: false, why: '其他生物属于生物因素，非生物因素指光、温度、水、空气、土壤、湿度等' },
  { re: /(蝗虫|蚜虫|杂草|鼠|兔).{0,12}(属于|是).{0,6}(影响).{0,10}(水稻|农作物|植物).{0,8}(的)?(生物因素)/,
    truth: true, why: '蝗虫等其他生物是影响农作物生活的生物因素' },
  { re: /(环境因素).{0,16}(只|仅).{0,6}(指|包括).{0,10}(非生物因素|阳光、温度、水)/,
    truth: false, why: '环境因素包括非生物因素和生物因素两类' },

  /* ── 非生物因素的具体影响 ── */
  { re: /(海拔).{0,16}(越高|高).{0,10}(温度).{0,6}(越低|低)/,
    truth: true, why: '海拔越高温度越低，所以针叶林分布在海拔较高处，阔叶林分布在海拔较低处，这说明温度对植物分布的影响' },
  { re: /(针叶林).{0,20}(海拔).{0,6}(较高|高).{0,20}(阔叶林).{0,10}(海拔).{0,6}(较低|低)/,
    truth: true, why: '海拔越高温度越低，针叶林分布在海拔较高处、阔叶林分布在海拔较低处，说明温度影响植物分布' },
  /* 反序：题干常写「海拔较高处是针叶林，海拔较低处是阔叶林」 */
  { re: /(海拔).{0,14}(较高|高).{0,24}(针叶林).{0,40}(海拔).{0,14}(较低|低).{0,24}(阔叶林)/,
    truth: true, why: '海拔越高温度越低，针叶林分布在海拔较高处、阔叶林分布在海拔较低处，说明温度影响植物分布' },
  { re: /(针叶林).{0,40}(阔叶林).{0,40}(温度|气温)/,
    truth: true, why: '海拔越高温度越低，针叶林分布在海拔较高处、阔叶林分布在海拔较低处，说明温度影响植物分布' },
  { re: /(靠近水源|有水源|水源处).{0,16}(出现|有).{0,6}绿洲/,
    truth: true, why: '沙漠中只有靠近水源的地方出现绿洲，这说明水对植物分布的影响' },
  { re: /(山寺桃花|人间四月芳菲尽).{0,20}(温度|气温)/,
    truth: true, why: '「人间四月芳菲尽，山寺桃花始盛开」说明温度对植物开花的影响' },
  { re: /(冬眠).{0,20}(非生物因素|因素).{0,10}(主要)?(是)?(温度)/,
    truth: true, why: '蛇、蟾蜍等动物冬眠，起主要作用的非生物因素是温度' },
  { re: /(鼠妇|黄粉虫).{0,20}(阴暗|黑暗).{0,10}(角落|地方)/,
    truth: true, why: '鼠妇、黄粉虫总是在阴暗的角落里生活，说明光照影响它们的分布' },
  { re: /(惊蛰|春雨|雨雷).{0,16}(小麦|成堆|作物)/,
    truth: true, why: '「惊蛰雨雷，小麦成堆」说明水等非生物因素对农作物生长的影响' },

  /* ── 生物与生物的关系 ── */
  /* 否定式在前：「茂林之下无丰草」若被加上「互助」就是错的，必须先判这句 */
  { re: /(茂林|大树|林下).{0,12}(无|没有).{0,6}(丰草|草).{0,24}(互助|合作|共生|互惠)/,
    truth: false, why: '「茂林之下无丰草」说明树与草争夺阳光、水分和空间，是竞争关系，不是互助关系' },
  { re: /(茂林之下无丰草|林下无丰草)/,
    truth: true, why: '「茂林之下无丰草」说明树与草争夺阳光、水分和空间，是竞争关系' },
  { re: /(生物与生物|生物之间).{0,10}(最常见|最普遍).{0,10}(的)?(是)?(捕食)/,
    truth: true, why: '生物与生物之间，最常见的是捕食关系，如七星瓢虫捕食蚜虫' },
  { re: /(七星瓢虫).{0,10}(捕食|吃).{0,6}(蚜虫)/,
    truth: true, why: '七星瓢虫捕食蚜虫，两者是捕食关系' },
  { re: /(杂草|稗草).{0,20}(水稻|农作物).{0,16}(争夺|竞争)/,
    truth: true, why: '稻田中的杂草和水稻争夺阳光、养料和水分，两者是竞争关系' },
  { re: /(蚂蚁|蜜蜂).{0,20}(分工|合作)/,
    truth: true, why: '蚂蚁、蜜蜂等昆虫成百上千只生活在一起组成大「家庭」，成员之间分工合作，是合作关系' },
  { re: /(菟丝子|虱子|蛔虫).{0,16}(寄生)/,
    truth: true, why: '菟丝子、虱子、蛔虫等寄生在其他生物体上获取营养，是寄生关系' },
  { re: /(鼠).{0,6}(与|和).{0,6}(雀).{0,12}(竞争)/,
    truth: true, why: '「仓充鼠雀喜」中鼠与雀都以粮食为食，争夺食物，是竞争关系' },
  { re: /(狐).{0,6}(与|和).{0,6}(兔).{0,12}(捕食)/,
    truth: true, why: '「草尽狐兔愁」中狐以兔为食，是捕食关系' },
  { re: /(捕食|竞争|合作|寄生).{0,16}(只|仅|只能).{0,8}(有|存在).{0,6}(一种|捕食|竞争)/,
    truth: false, why: '两种生物之间可能同时存在多种关系，如鹰与蛇既有捕食关系又有竞争关系' },

  /* ── 生物对环境的适应和影响 ── */
  { re: /(骆驼刺).{0,20}(根系).{0,8}(发达)/,
    truth: true, why: '骆驼刺根系非常发达，能吸收深处的水分，是对荒漠缺水环境的适应' },
  { re: /(骆驼).{0,24}(尿液).{0,10}(少|很少).{0,20}(体温|出汗)/,
    truth: true, why: '骆驼尿液非常少、体温升高到 40.7 ℃ 才出汗，减少水分排出，是对缺水环境的适应' },
  { re: /(骆驼).{0,30}(40\.7|40度|40 ℃|40℃)/,
    truth: true, why: '骆驼体温升高到 40.7 ℃ 时才会出汗，是对荒漠缺水环境的适应' },
  { re: /(海豹).{0,20}(皮下脂肪).{0,8}(厚)/,
    truth: true, why: '海豹皮下脂肪很厚，能保温，是对寒冷海域环境的适应' },
  { re: /(蚯蚓).{0,20}(土壤).{0,10}(疏松|改良)/,
    truth: true, why: '蚯蚓在土壤中活动可以使土壤疏松，这是生物影响环境' },
  { re: /(大树底下好乘凉)/,
    truth: true, why: '「大树底下好乘凉」体现生物影响环境' },
  { re: /(千里之堤|溃于蚁穴)/,
    truth: true, why: '「千里之堤，溃于蚁穴」体现生物影响环境' },
  { re: /(塞罕坝|植树造林).{0,24}(沙尘暴|风沙).{0,10}(缓解|减少)/,
    truth: true, why: '塞罕坝植树造林缓解沙尘暴，体现生物影响环境' },
  { re: /(生物).{0,16}(只能|只).{0,8}(适应).{0,8}(环境).{0,16}(不能|不会).{0,8}(影响)/,
    truth: false, why: '生物在适应环境的同时，也影响和改变着环境' },
  { re: /(生物).{0,16}(只|仅).{0,8}(影响).{0,8}(环境).{0,16}(不能|不会).{0,8}(适应)/,
    truth: false, why: '生物必须适应环境才能生存下去，同时也影响和改变着环境' },
  { re: /(生物).{0,16}(适应环境).{0,16}(影响|改变).{0,8}环境/,
    truth: true, why: ADAPT_CONCL },
  { re: /(环境影响生物).{0,20}(生物).{0,10}(影响|改变).{0,6}环境/,
    truth: true, why: '生物与环境相互影响、相互作用，共同造就了今天欣欣向荣的生物圈' },

  /* ── 对照实验 ── */
  { re: /(对照实验).{0,30}(除了|除).{0,10}(这种|该)?条件.{0,6}(不同|不一样).{0,20}(其他|其余).{0,8}条件.{0,8}(都)?(相同)/,
    truth: true, why: '对照实验是除了这种条件不同以外，其他条件都相同的实验' },
  { re: /(对照实验).{0,24}(变量).{0,10}(可以|有|是).{0,6}(多|几|两).{0,6}(个)/,
    truth: false, why: '对照实验只能有一个变量，其他条件都必须相同' },
  { re: /(只用|仅用).{0,4}(1|一).{0,2}(只|条|个).{0,8}(鼠妇|实验动物).{0,16}(就行|可以|也行|足够)/,
    truth: false, why: '只用 1 只鼠妇会因偶然性导致结论不可靠，要用多只（10 只）来避免偶然性、减小误差' },
  { re: /(多只|多只?鼠妇|数量多|若干只).{0,24}(避免|排除|减少).{0,6}(偶然)/,
    truth: true, why: '用多只鼠妇做实验可以避免偶然性，减小误差，使结论更可信' },
  { re: /(平均值).{0,20}(减小|减少|降低).{0,6}(误差)/,
    truth: true, why: '计算全班各组的平均值能减小误差，避免单组偶然因素影响结论' },
  { re: /(计算|求).{0,10}(全班).{0,6}(各组).{0,6}(的)?(平均值)/,
    truth: true, why: '计算全班各组第 10 次数据的平均值，能减小误差，使结论更可信' },
  { re: /(实验).{0,16}(结束后|做完).{0,16}(放回).{0,10}(自然|原来).{0,6}(环境)/,
    truth: true, why: '做完实验后要把鼠妇放回适合它们生存的自然环境中' },
  { re: /(鼠妇).{0,16}(实验).{0,16}(变量).{0,10}(是)?(光照|光)/,
    truth: true, why: '鼠妇实验中只有光照不同，光照就是这个实验的变量' },
  { re: /(鼠妇).{0,20}(变量).{0,10}(是)?(温度)/,
    truth: false, why: '探究光对鼠妇分布的影响，变量是光照，温度等其他条件要保持相同' },
  { re: /(探究).{0,10}(过程|步骤).{0,10}(提出问题).{0,10}(作出假设).{0,10}(制订计划).{0,10}(实施计划).{0,10}(得出结论).{0,10}(表达和交流)/,
    truth: true, why: '科学探究的一般过程：提出问题→作出假设→制订计划→实施计划→得出结论→表达和交流' },
  { re: /(探究).{0,10}(一般)?(过程|步骤).{0,10}(作出假设).{0,10}(提出问题)/,
    truth: false, why: '科学探究的第一步是提出问题，然后才是作出假设' },

  /* ── 生态系统的概念与判断 ── */
  { re: /(生态系统).{0,24}(一定|一定?的).{0,6}(空间|区域).{0,10}(范围).{0,10}(生物).{0,10}(环境).{0,10}(统一整体)/,
    truth: true, why: '在一定的空间范围内，生物与环境所形成的统一的整体叫做生态系统' },
  { re: /(一块农田|农田).{0,10}(中|里).{0,6}(的)?(农作物).{0,12}(可以|能).{0,6}(看做|看作|算).{0,6}(一个)?(生态系统)/,
    truth: false, why: '一块农田中的农作物只有生产者，缺少消费者、分解者和非生物部分，不能看做一个生态系统' },
  { re: /(生产者|消费者|分解者).{0,10}(构成|组成).{0,10}(一个)?(完整|完全).{0,6}(的)?(生态系统)/,
    truth: false, why: '生产者、消费者和分解者只构成生物部分，完整的生态系统还必须有阳光、空气、水等非生物部分' },
  { re: /(生态系统).{0,16}(只|仅).{0,8}(包括|由).{0,10}(生物).{0,6}(部分|成分)/,
    truth: false, why: '生态系统由生物部分和非生物部分组成，缺一不可' },
  { re: /(生态系统).{0,20}(包括|由).{0,10}(生物部分).{0,10}(非生物部分)/,
    truth: true, why: '生态系统的组成成分中除了生物部分外，还有非生物部分，如阳光、空气和水等' },
  { re: /(水族箱|生态瓶|池塘|一片森林|一块草地).{0,24}(可以|能).{0,8}(看做|看作|算).{0,6}(一个)?(生态系统)/,
    truth: true, why: '只要同时具备生物部分（生产者、消费者、分解者）和非生物部分，就能看做一个生态系统' },
  { re: /(一片森林).{0,10}(中|里).{0,6}(的)?(所有|全部).{0,6}(生物).{0,12}(可以|能).{0,6}(看做|看作|算).{0,6}(一个)?(生态系统)/,
    truth: false, why: '一片森林中的全部生物只构成生物部分，缺少非生物部分，不能算一个完整的生态系统' },

  /* ── 生态系统的成分 ── */
  { re: /(植物).{0,16}(是|属于).{0,10}(生态系统中的)?(生产者)/,
    truth: true, why: '植物能通过光合作用制造有机物，是生态系统中的生产者' },
  { re: /(动物).{0,16}(是|属于).{0,10}(生态系统中的)?(消费者)/,
    truth: true, why: '动物不能自己制造有机物，直接或间接以植物为食，是消费者' },
  { re: /(细菌|真菌).{0,16}(是|属于|被称为).{0,10}(生态系统中的)?(分解者)/,
    truth: true, why: '细菌和真菌常常被称为生态系统中的分解者' },
  { re: /(分解者).{0,20}(分解).{0,16}(有机物).{0,10}(成|为).{0,8}(无机物)/,
    truth: true, why: '分解者把动植物遗体中的有机物分解成无机物，可供植物重新利用' },
  { re: /(分解者).{0,20}(分解).{0,16}(无机物).{0,10}(成|为).{0,8}(有机物)/,
    truth: false, why: '分解者是把有机物分解成无机物，方向不能反' },
  { re: /(所有|全部|一切).{0,4}细菌.{0,10}(都|均).{0,6}(是|属于).{0,6}(分解者)/,
    truth: false, why: '并非所有细菌都是分解者，如硝化细菌能利用无机物合成有机物，属于生产者' },
  { re: /(所有|全部).{0,4}植物.{0,10}(都|均).{0,6}(是|属于).{0,6}(生产者)/,
    truth: false, why: '并非所有植物都是生产者，如菟丝子寄生在其他植物上，属于消费者' },
  { re: /(生产者|消费者|分解者).{0,24}(相互依存|相互制约).{0,10}(相互制约|相互依存)?/,
    truth: true, why: '生产者、消费者和分解者之间是相互依存、相互制约的关系' },
  { re: /(消费者).{0,16}(可有可无|无关紧要|可以没有)/,
    truth: false, why: '消费者不是可有可无的，它通过摄食把物质和能量在生物间传递，与生产者、分解者相互依存、相互制约' },

  /* ── 食物链 ── */
  { re: /(食物链).{0,16}(起始|起点|开始).{0,10}(环节|部分)?(是|为).{0,6}(生产者)/,
    truth: true, why: '食物链的起始环节是生产者' },
  { re: /(食物链).{0,16}(起始|起点|开始).{0,10}(环节|部分)?(是|为).{0,6}(消费者)/,
    truth: false, why: '食物链的起始环节必须是生产者，不能是消费者' },
  { re: /(食物链).{0,20}(包括|包含|含有).{0,10}(分解者|细菌|真菌)/,
    truth: false, why: '食物链只包含生产者和消费者，不包含分解者' },
  { re: /(食物链).{0,20}(包括|包含|含有).{0,10}(非生物|阳光|空气|水)/,
    truth: false, why: '食物链只包含生产者和消费者，不包含非生物部分' },
  { re: /(食物链).{0,20}(箭头).{0,12}(指向).{0,8}(捕食者|取食者)/,
    truth: true, why: '食物链的箭头指向捕食者，表示物质和能量流动的方向' },
  { re: /(食物链).{0,20}(箭头).{0,12}(指向).{0,8}(被捕食者|生产者)/,
    truth: false, why: '食物链的箭头要指向捕食者，方向不能颠倒' },
  { re: /(食物链).{0,16}(只|仅).{0,8}(包含|包括|由).{0,10}(生产者).{0,6}(和|与).{0,6}(消费者)/,
    truth: true, why: '食物链只包含生产者和消费者，不包含分解者和非生物部分' },
  { re: /(食物网).{0,20}(多条|很多条)?(食物链).{0,10}(交错|交织|相互连接|彼此连接)/,
    truth: true, why: '在一个生态系统中往往有很多条食物链，它们彼此交错连接，形成食物网' },
  { re: /(物质和能量|能量和物质).{0,16}(沿着|沿).{0,10}(食物链).{0,10}(食物网)?(流动)/,
    truth: true, why: '生态系统中的物质和能量就是沿着食物链和食物网流动的' },
  { re: /(能量).{0,16}(最终|根本).{0,8}(来源|来自).{0,8}(太阳|太阳能|阳光)/,
    truth: true, why: '生态系统中的能量最终来自太阳能，由生产者通过光合作用固定' },
  { re: /(能量).{0,20}(单向流动|逐级递减)/,
    truth: true, why: '能量流动的特点是单向流动、逐级递减' },
  { re: /(能量).{0,20}(循环|往复).{0,8}(流动|利用)/,
    truth: false, why: '能量流动是单向流动、逐级递减的，不能循环利用；循环流动的是物质' },
  { re: /(物质).{0,20}(循环).{0,8}(利用|流动|往复)/,
    truth: true, why: '生态系统中的物质是可以循环利用的，能量则是单向流动、逐级递减' },

  /* ── 生物富集 ── */
  { re: /(有毒物质|有害物质|重金属|DDT|农药).{0,24}(沿|通过|顺着).{0,6}(食物链).{0,10}(积累|富集|积累?)/,
    truth: true, why: '当人类排放的有毒物质进入生态系统，有毒物质会通过食物链不断积累' },
  { re: /(营养级|营养级别).{0,10}(越|越高).{0,12}(积累|富集).{0,6}(越|越多)/,
    truth: true, why: '营养级别越高的生物，体内的有毒物质积累得越多' },
  { re: /(营养级|营养级别).{0,10}(越|越高).{0,12}(积累|富集).{0,6}(越|越少)/,
    truth: false, why: '营养级别越高的生物，体内的有毒物质积累得越多，不是越少' },
  { re: /(有毒物质|有害物质).{0,16}(可以|能|易).{0,6}(分解|排出)/,
    truth: false, why: '有毒物质在生物体内是难以分解、无法排出的，所以会沿食物链不断积累' },
  { re: /(食物链).{0,10}(末端|最后|最高级消费者).{0,16}(有毒物质|有害物质).{0,10}(最多|最高|最大)/,
    truth: true, why: '食物链末端营养级别最高的生物，体内积累的有毒物质最多' },
  { re: /(有毒物质).{0,16}(最终|会).{0,10}(威胁|危害).{0,10}(人类)/,
    truth: true, why: '有毒物质沿食物链积累，最终会威胁人类自身' },

  /* ── 自动调节能力 ── */
  { re: /(自动调节能力|自我调节能力).{0,12}(是|为).{0,6}(无限|无穷|没有限度)/,
    truth: false, why: '生态系统的自动调节能力是有一定限度的，外界干扰超过这个限度，生态系统就会遭到破坏' },
  { re: /(自动调节能力|自我调节能力).{0,10}(是|为).{0,6}(有限|有一定限度)/,
    truth: true, why: '生态系统的自动调节能力是有一定限度的，超过限度就会遭到破坏' },
  { re: /(自动调节能力|自我调节能力).{0,20}(一定|有限).{0,6}(的)?(限度|范围)/,
    truth: true, why: '生态系统的自动调节能力是有一定限度的，超过限度就会遭到破坏' },
  { re: /(成分|生物种类|食物网|营养结构).{0,10}(越|越?复杂).{0,12}(自动调节能力|自我调节能力).{0,6}(越|越强)/,
    truth: true, why: '生态系统的成分越复杂，其自动调节能力就越强' },
  { re: /(森林).{0,16}(自动调节能力|自我调节能力).{0,12}(强|大于|比).{0,10}(草原)/,
    truth: true, why: '一般情况下，森林生态系统比草原生态系统的自动调节能力更强一些' },
  { re: /(草原).{0,16}(自动调节能力|自我调节能力).{0,12}(强|大于|比).{0,10}(森林)/,
    truth: false, why: '森林生态系统的成分比草原复杂，自动调节能力比草原更强' },
  { re: /(生物种类|物种).{0,10}(越多|丰富).{0,12}(自动调节能力|自我调节能力).{0,6}(越强)/,
    truth: true, why: '生物种类越多、食物网越复杂，生态系统的自动调节能力越强' },
  { re: /(放牧|放养).{0,10}(牲畜|牛羊).{0,10}(太多|过多|过度).{0,20}(沙化|退化|破坏)/,
    truth: true, why: '草场上放养的牲畜太多会严重破坏草场植被，造成土地沙化，草场很难恢复原样' },
  { re: /(自动调节能力).{0,16}(与|和).{0,10}(食物链|食物网).{0,10}(复杂程度|复杂).{0,6}(有关|无关)/,
    truth: true, why: '生态系统的自动调节能力与食物链和食物网的复杂程度有关，食物网越复杂调节能力越强' },

  /* ── 生态系统类型：别称与特征 ── */
  { re: /(森林).{0,10}生态系统.{0,16}(地球之肾)/,
    truth: false, why: '有「地球之肾」之称的是湿地生态系统；森林生态系统有「绿色水库」「地球之肺」之称' },
  { re: /(湿地).{0,10}生态系统.{0,16}(地球之肺|绿色水库)/,
    truth: false, why: '有「地球之肺」「绿色水库」之称的是森林生态系统；湿地生态系统有「地球之肾」之称' },
  { re: /(湿地).{0,10}生态系统.{0,16}(地球之肾)/,
    truth: true, why: '湿地生态系统具有净化水质、蓄洪抗旱的作用，有「地球之肾」之称' },
  { re: /(森林).{0,10}生态系统.{0,20}(绿色水库|地球之肺)/,
    truth: true, why: '森林生态系统在涵养水源、保持水土、防风固沙、调节气候、净化空气等方面起重要作用，有「绿色水库」「地球之肺」之称' },
  { re: /(湿地).{0,16}(净化水质|蓄洪抗旱)/,
    truth: true, why: '湿地生态系统具有净化水质、蓄洪抗旱的作用' },
  { re: /(森林).{0,20}(涵养水源|保持水土|防风固沙|调节气候|净化空气)/,
    truth: true, why: '森林生态系统在涵养水源、保持水土、防风固沙、调节气候、净化空气等方面起着重要作用' },
  { re: /(草原).{0,20}(水土保持|防风固沙)/,
    truth: true, why: '草原在水土保持和防风固沙等方面起着重要的作用' },
  { re: /(海洋).{0,30}(70%|百分之七十).{0,16}(氧气|氧)/,
    truth: true, why: '海洋中植物每年制造的氧气占地球每年产生氧气总量的 70%' },
  /* 反序：真题写「制造的氧气占…总量的 70%」，70% 在「氧气」之后 */
  { re: /(海洋).{0,30}(氧气).{0,20}(70%|百分之七十)/,
    truth: true, why: '海洋中植物每年制造的氧气占地球每年产生氧气总量的 70%' },
  { re: /(海洋).{0,30}(吸收).{0,10}(大量)?(二氧化碳)/,
    truth: true, why: '辽阔的海平面能吸收大量二氧化碳' },
  { re: /(海洋).{0,16}(植物).{0,16}(浮游植物|微小)/,
    truth: true, why: '海洋中的植物绝大部分是微小的浮游植物' },
  { re: /(农田).{0,10}生态系统.{0,20}(农作物).{0,6}(为)?(主体)/,
    truth: true, why: '农田生态系统以农作物为主体，动植物种类相对较少' },
  { re: /(城市).{0,10}生态系统.{0,24}(人类).{0,10}(支配|主要)/,
    truth: true, why: '城市生态系统中人类起着重要的支配作用，消费者主要是人类，而不是野生动物' },
  { re: /(城市).{0,10}生态系统.{0,20}(植物).{0,10}(种类和数量多|丰富)/,
    truth: false, why: '城市生态系统中植物的种类和数量少，消费者主要是人类' },
  { re: /(草原).{0,10}生态系统.{0,20}(干旱|年降雨量很少)/,
    truth: true, why: '草原生态系统多分布在干旱地区，年降雨量很少，缺乏高大的植物' },
  { re: /(森林).{0,10}生态系统.{0,20}(较湿润|湿润).{0,16}(种类繁多)/,
    truth: true, why: '森林生态系统分布在较湿润的地区，动植物种类繁多' },
  { re: /(农田).{0,10}生态系统.{0,24}(抵抗|抗).{0,6}(旱|涝|病虫害).{0,10}(强|能力强)/,
    truth: false, why: '同野生植物相比，农作物抵抗旱、涝或病虫害的能力较差，需要投入大量的人力物力' },
  { re: /(淡水).{0,10}生态系统.{0,20}(河流|湖泊|池塘)/,
    truth: true, why: '淡水生态系统包括河流生态系统、湖泊生态系统、池塘生态系统等' },

  /* ── 生物圈是统一的整体 ── */
  { re: /(各|不同|各类).{0,6}生态系统.{0,16}(相互独立|互不相干|彼此独立|没有关联|互不关联)/,
    truth: false, why: '每一个生态系统都与周围的其他生态系统相关联，生物圈是一个统一的整体' },
  { re: /(生物圈).{0,16}(统一的整体)/,
    truth: true, why: '生物圈是一个统一的整体，是地球上最大的生态系统，是所有生物共同的家园' },
  { re: /(大气环流|水和水蒸气|全球范围内运动).{0,20}(生态系统)/,
    truth: true, why: '大气在不停地有规律地环流，水和水蒸气也在全球范围内运动，地球上所有的生态系统都受这些因素影响' },
  { re: /(鱼类).{0,6}(洄游).{0,16}(鸟类).{0,6}(迁徙)/,
    truth: true, why: '鱼类的洄游、鸟类的迁徙会经过不同的生态系统，这说明生物圈是一个统一的整体' },

  /* ── 生物圈Ⅱ号 ── */
  { re: /(生物圈Ⅱ号|生物圈2号|生物圈II号).{0,30}(成功|实现了).{0,10}(自给自足|稳定|闭环)/,
    truth: false, why: '生物圈Ⅱ号一年多以后氧气含量大幅度下降，不得不从外界泵入氧气，没有完成预定计划' },
  { re: /(生物圈Ⅱ号|生物圈2号|生物圈II号).{0,30}(氧气).{0,10}(下降|减少)/,
    truth: true, why: '一年多以后，生物圈Ⅱ号中氧气含量大幅度下降，不得不从外界泵入氧气' },
  { re: /(生物圈Ⅱ号|生物圈2号|生物圈II号).{0,40}(唯一家园|珍惜|爱护)/,
    truth: true, why: '生物圈Ⅱ号实验用事实告诉人们，迄今为止地球仍是人类和其他生物的唯一家园' },
  { re: /(地球).{0,16}(仍是|还是).{0,10}(人类).{0,10}(唯一).{0,6}(家园)/,
    truth: true, why: '迄今为止，地球仍是人类和其他生物的唯一家园，我们应该倍加珍惜和爱护' },
  { re: /(生物圈Ⅱ号|生物圈2号|生物圈II号).{0,30}(不需要|不用).{0,10}(外界|外部).{0,10}(氧气)/,
    truth: false, why: '生物圈Ⅱ号一年多以后氧气含量大幅度下降，不得不从外界泵入氧气' },

  /* ── 保护生物圈 ── */
  { re: /(保护生物圈).{0,10}(人人有责|每个公民|我们).{0,10}(责任)/,
    truth: true, why: '生物圈是所有生物共同的家园，保护生物圈人人有责' },
  { re: /(保护生物圈|保护环境).{0,16}(只是|仅仅是).{0,10}(政府|国家|环保部门).{0,10}(的)?(责任|事)/,
    truth: false, why: '保护生物圈人人有责，是每个公民的责任和义务' },
  { re: /(保护生物圈|保护环境).{0,16}(与).{0,6}(中学生|我们|个人).{0,10}(无关|关系不大)/,
    truth: false, why: '保护生物圈人人有责，中学生也能从身边小事做起' },
];

/* ══════════════════════════════════════════════════════════════════
   成分归属：给一个生物名，判它在生态系统里是什么成分
   ══════════════════════════════════════════════════════════════════ */

const ROLE_MAP = [
  { role: '生产者', kw: ['草', '植物', '树', '藻', '水稻', '小麦', '玉米', '农作物', '浮游植物', '水草', '牧草', '绿叶', '大豆', '茶树'] },
  { role: '消费者', kw: ['虫', '鸟', '鱼', '兔', '鼠', '蛇', '鹰', '狐', '狼', '羊', '牛', '人', '蚜虫', '瓢虫', '蛙', '虾', '蜘蛛', '黄鼠狼', '鼢鼠', '鸬鹚', '昆虫'] },
  { role: '分解者', kw: ['细菌', '真菌', '蘑菇', '霉菌', '食用菌', '腐生', '蚯蚓', '屎壳郎'] },
];

function roleOf(name) {
  const s = String(name || '');
  /* 蚯蚓在课本里出现在「生物影响环境」，但作为分解者也是常考点，按分解者优先 */
  for (const r of ROLE_MAP) for (const k of r.kw) if (s.includes(k)) return r.role;
  return null;
}

/* 富集题专用：选项是完整陈述句时，逐句判 */
function judgeAccumOption(body, links) {
  const b = String(body || '');
  const top = links && links.length ? links[links.length - 1] : null;

  /* 谁体内的有毒物质最多。两种语序都要认：
     「有毒物质在丁体内的浓度最高」/「丁体内的有毒物质浓度最高」 */
  const m1 = b.match(/(有毒物质|有害物质).{0,10}在([^，。的体]{1,3})(体内|身体内)?(的)?(浓度|含量|积累).{0,4}(最高|最多|最大)/);
  const m2 = b.match(/([^，。的体]{1,3})(体内|身体内).{0,8}(有毒物质|有害物质).{0,4}(浓度|含量|积累).{0,4}(最高|最多|最大)/);
  const who = m1 ? m1[2] : (m2 ? m2[1] : null);
  if (who) {
    if (top && (who.includes(top) || top.includes(who))) {
      return { truth: true, why: `营养级别越高的生物积累越多，${top}在食物链末端，体内有毒物质浓度最高` };
    }
    return { truth: false, why: `有毒物质积累最多的是食物链末端的${top}，不是「${who}」` };
  }

  /* 能量传递效率 */
  if (/(传递效率|能量传递).{0,10}(是|为).{0,6}100%/.test(b)) {
    return { truth: false, why: '能量流动是单向流动、逐级递减的，传递效率不可能达到 100%' };
  }
  if (/(传递效率|能量传递).{0,10}(是|为).{0,6}(10|20)%/.test(b)) {
    return { truth: true, why: '能量在相邻两个营养级之间的传递效率一般为 10%~20%' };
  }

  /* 成分归属：甲是生产者 / 丁是消费者 */
  const pm = b.match(/([甲乙丙丁戊])(是|为)(生产者|消费者|分解者)/);
  if (pm && links && links.includes(pm[1])) {
    const idx = links.indexOf(pm[1]);
    const real = idx === 0 ? '生产者' : '消费者';
    return {
      truth: real === pm[3],
      why: `${pm[1]}在食物链中位于第 ${idx + 1} 环，是${real}，不是${pm[3]}`,
    };
  }

  /* 「立即/马上」这类绝对化表述一律错——生态系统有自动调节能力，不会同步跳变 */
  if (/(立即|马上|立刻).{0,8}(增加|减少|消失|灭绝)/.test(b)) {
    return { truth: false, why: '生态系统具有一定的自动调节能力，某一生物数量变化后其他生物数量不会立即同步变化' };
  }
  return null;
}

/* ══════════════════════════════════════════════════════════════════
   成对关系表：「A 与 B、C 与 D 之间的关系分别是」这类复合题
   按在题干里出现的先后顺序取，别靠单个关键词撞运气
   ══════════════════════════════════════════════════════════════════ */

const PAIR = [
  { re: /(鼠).{0,4}(与|和).{0,4}(雀)/, rel: '竞争' },
  { re: /(狐).{0,4}(与|和).{0,4}(兔)/, rel: '捕食' },
  { re: /(狼).{0,4}(与|和).{0,4}(羊)/, rel: '捕食' },
  { re: /(牛).{0,4}(与|和).{0,4}(羊)/, rel: '竞争' },
  { re: /(水稻|稻).{0,4}(与|和).{0,4}(杂草|稗草)/, rel: '竞争' },
  { re: /(瓢虫).{0,4}(与|和).{0,4}(蚜虫)/, rel: '捕食' },
  { re: /(鹰).{0,4}(与|和).{0,4}(蛇)/, rel: '捕食' },
  { re: /(树|乔木).{0,4}(与|和).{0,4}(草)/, rel: '竞争' },
];

function pairRelations(text) {
  const s = String(text || '');
  const hits = [];
  for (const p of PAIR) {
    const m = s.match(p.re);
    if (m) hits.push({ at: m.index, rel: p.rel });
  }
  hits.sort((a, b) => a.at - b.at);
  return [...new Set(hits.map(h => h.rel))];
}

/* ══════════════════════════════════════════════════════════════════
   题型分派
   ══════════════════════════════════════════════════════════════════ */

const OPT = /^[A-D][.、．]\s*/;

function pickOpt(opts, key) {
  return opts.findIndex(o => String(o).replace(OPT, '').includes(key));
}

function finish(opts, idx, chain) {
  if (idx < 0) return { ans: null, chain: [...chain, '选项里没有匹配项'] };
  return { ans: 'ABCD'[idx], chain: [...chain, `→ 选 ${'ABCD'[idx]}`] };
}

/** 从题干抽主语：「关于生物圈的叙述错误的是」→「生物圈」。
 *  中考选项极爱省略主语，只写「是地球上最大的生态系统」，不补主语规则就抓不到。 */
function subjectOf(stem) {
  const s = String(stem || '');
  const m = s.match(/(?:关于|有关|对于)\s*([^，。？的]{2,12}?)\s*的(?:叙述|说法|描述|表述|判断|内容)/);
  return m ? m[1].trim() : '';
}

/** 从题干里拎出箭头串。必须排除「：」「、」等分隔符，
 *  否则「了一条食物链：甲→乙→丙→丁」会把前缀一起吃进起点。 */
function extractChain(text) {
  const s = String(text || '');
  const m = s.match(/([^，。；：、\s→]{1,6}(?:→[^，。；：、\s→]{1,6})+)/);
  return m ? m[1] : null;
}

/** 判一句陈述的真假。返回 {truth, why} 或 null。 */
export function judgeEcologyStatement(text) {
  const s = String(text || '');
  for (const r of RULES) {
    if (r.re.test(s)) return { truth: r.truth, why: r.why };
  }
  return null;
}

export function solveEcology(q) {
  const type = q.type;
  const opts = (q.opts || []).map(String);
  const stem = String(q.stem || '');
  const chain = [];

  /* ── 生物圈定义 ── */
  if (type === 'bioDef') {
    chain.push(`生物圈：${BIOSPHERE.def}`);
    if (/范围|圈层|包括/.test(stem)) {
      chain.push(`范围：${BIOSPHERE.layers.map(l => l.name + '的' + l.part).join('、')}`);
    }
    /* 问「最大的生态系统」→ 答案就是生物圈，不用看选项内容 */
    if (/(最大)/.test(stem) && /(生态系统)/.test(stem)) {
      chain.push(`生物圈是地球上最大的生态系统：${BIOSPHERE.biggest}`);
      if (!opts.length) return { ans: '生物圈', chain };
      return finish(opts, pickOpt(opts, '生物圈'), chain);
    }
    if (!opts.length) return { ans: BIOSPHERE.def, chain };
    /* 选项里找「所有生物」+「环境」同时出现的那个 */
    const p = opts.findIndex(o => {
      const b = o.replace(OPT, '');
      return /(所有|全部).{0,6}生物/.test(b) && /(环境|生存环境)/.test(b);
    });
    return finish(opts, p, chain);
  }

  /* ── 生物圈范围 ── */
  if (type === 'bioRange') {
    chain.push(`生物圈范围：${BIOSPHERE.layers.map(l => l.name + '的' + l.part).join('、')}`);
    chain.push(`向上约 ${BIOSPHERE.up} 千米、向下约 ${BIOSPHERE.down} 千米，厚度 ${bioThickness()} 千米`);
    if (/不包括|不属于/.test(stem)) {
      if (!opts.length) return { ans: '岩石圈的内部', chain };
      return finish(opts, pickOpt(opts, '岩石圈的内部'), chain);
    }
    if (!opts.length) return { ans: BIOSPHERE.layers.map(l => l.name + '的' + l.part).join('、'), chain };
    /* 选项里找限定词齐全的那条 */
    const p = opts.findIndex(o => {
      const b = o.replace(OPT, '');
      return /底部/.test(b) && /大部|大部分/.test(b) && /表面/.test(b);
    });
    if (p >= 0) return finish(opts, p, chain);
    /* 问某个圈层属于什么 → 按圈层名定位 */
    const L = bioLayerOf(stem);
    if (L) {
      const i = opts.findIndex(o => o.replace(OPT, '').includes(L.layer));
      if (i >= 0) return finish(opts, i, chain);
    }
    return { ans: null, chain: [...chain, '选项里没有限定词齐全的表述'] };
  }

  /* ── 生态因素 ── */
  if (type === 'ecoFactor') {
    chain.push(`生态因素：${ECO_FACTOR.def}`);
    chain.push(`分两类：非生物因素（${ECO_FACTOR.abiotic.slice(0, 6).join('、')}）和生物因素（影响某种生物生活的其他生物）`);
    if (!opts.length) return { ans: ECO_FACTOR.def, chain };
    /* 题干问「属于生物因素的是」→ 找其他生物；问「属于非生物因素」→ 找光温水等 */
    const wantBiotic = /(生物因素)/.test(stem) && !/(非生物因素)/.test(stem);
    const wantAbiotic = /(非生物因素)/.test(stem);
    if (wantBiotic) {
      const p = opts.findIndex(o => {
        const b = o.replace(OPT, '');
        if (ECO_FACTOR.abiotic.some(a => b === a || b === a + '分')) return false;
        return roleOf(b) !== null || /(虫|鸟|鱼|兔|鼠|蛇|鹰|菌)/.test(b);
      });
      if (p >= 0) return finish(opts, p, chain);
    }
    if (wantAbiotic) {
      const p = opts.findIndex(o => {
        const b = o.replace(OPT, '');
        return ECO_FACTOR.abiotic.some(a => b.includes(a)) && roleOf(b) === null;
      });
      if (p >= 0) return finish(opts, p, chain);
    }
    /* 反查：题干只列因素名（「阳光、温度和水」），问「属于什么」→ 数一数全是哪类 */
    if (!wantBiotic && !wantAbiotic) {
      const abioHit = ECO_FACTOR.abiotic.filter(a => stem.includes(a));
      const bioHit = /(虫|鸟|鱼|兔|鼠|蛇|鹰|杂草|蚜虫|菌)/.test(stem);
      if (abioHit.length >= 2 && !bioHit) {
        chain.push(`题干列出的${abioHit.join('、')}都属于非生物因素，它们不是生物`);
        return finish(opts, pickOpt(opts, '非生物因素'), chain);
      }
      if (bioHit && abioHit.length === 0) {
        chain.push('题干提到的是其他生物，属于生物因素');
        return finish(opts, pickOpt(opts, '生物因素'), chain);
      }
    }
    return { ans: null, chain: [...chain, '选项里没有可归入该类的因素'] };
  }

  /* ── 非生物因素对生物的影响 ── */
  if (type === 'factorEffect') {
    /* 情形 A：题干给现象，问是哪个因素 */
    for (const e of ABIOTIC_EFFECT) {
      if (e.kw.some(k => stem.includes(k))) {
        chain.push(`题干现象「${stem.slice(0, 30)}…」→ ${e.factor}（${e.why}）`);
        if (!opts.length) return { ans: e.factor, chain };
        return finish(opts, pickOpt(opts, e.factor), chain);
      }
    }
    /* 情形 B：题干给因素，问哪个现象对应它 */
    for (const e of ABIOTIC_EFFECT) {
      if (stem.includes(e.factor)) {
        chain.push(`${e.factor}对生物的影响：${e.cases[0]}`);
        if (!opts.length) return { ans: e.cases[0], chain };
        const p = opts.findIndex(o => e.kw.some(k => o.replace(OPT, '').includes(k)));
        if (p >= 0) return finish(opts, p, chain);
      }
    }
    return { ans: null, chain: [...chain, '题干现象对不上光、温度、水中的任何一类'] };
  }

  /* ── 生物与生物的关系 ── */
  if (type === 'bioRelation') {
    /* 情形 A：选项是关系名，题干给实例 */
    const optIsRel = opts.length && opts.filter(o => BIO_RELATION.some(r => String(o).replace(OPT, '').includes(r.name))).length >= 2;
    if (optIsRel) {
      /* 先看是不是「A 与 B、C 与 D 分别是」的复合题 */
      const pr = pairRelations(stem);
      if (pr.length >= 2) {
        chain.push(`题干成对出现，逐对判定：${pr.join(' → ')}`);
        const p = opts.findIndex(o => {
          const b = String(o).replace(OPT, '');
          return pr.every(r => b.includes(r));
        });
        if (p >= 0) return finish(opts, p, chain);
      }
      const r = relationOf(stem);
      if (!r) return { ans: null, chain: [...chain, '题干实例判不出关系'] };
      chain.push(`「${stem.slice(0, 30)}…」→ ${r.name}（${r.why}）`);
      return finish(opts, pickOpt(opts, r.name), chain);
    }
    /* 情形 B：题干给两个生物，问关系名；或题干给关系，问实例 */
    const r = relationOf(stem);
    if (r) {
      chain.push(`关系：${r.name}——${r.def}`);
      if (!opts.length) return { ans: r.name, chain };
      const p = opts.findIndex(o => r.eg.some(e => o.replace(OPT, '').includes(e.slice(0, 4))) || o.replace(OPT, '').includes(r.name));
      if (p >= 0) return finish(opts, p, chain);
    }
    /* 题干点名关系，选项是实例 */
    for (const rel of BIO_RELATION) {
      if (!stem.includes(rel.name)) continue;
      chain.push(`${rel.name}：${rel.def}（例：${rel.eg[0]}）`);
      if (!opts.length) return { ans: rel.eg[0], chain };
      const p = opts.findIndex(o => rel.kw.some(k => o.replace(OPT, '').includes(k)));
      if (p >= 0) return finish(opts, p, chain);
    }
    return { ans: null, chain: [...chain, '题干判不出生物间的关系'] };
  }

  /* ── 适应环境 vs 影响环境 ── */
  if (type === 'adaptInfluence') {
    const r = adaptOrInfluence(stem);
    const optIsKind = opts.length && opts.filter(o => /(适应|影响)/.test(String(o).replace(OPT, ''))).length >= 2;
    if (optIsKind) {
      if (!r) return { ans: null, chain: [...chain, '题干现象判不出是适应还是影响'] };
      chain.push(`「${stem.slice(0, 30)}…」→ 生物${r.kind}环境（${r.why}）`);
      return finish(opts, pickOpt(opts, r.kind), chain);
    }
    if (r) {
      chain.push(`「${stem.slice(0, 30)}…」→ 生物${r.kind}环境（${r.why}）`);
      if (!opts.length) return { ans: r.kind, chain };
      return finish(opts, pickOpt(opts, r.kind), chain);
    }
    return { ans: null, chain: [...chain, '题干现象判不出是适应还是影响'] };
  }

  /* ── 对照实验 ── */
  if (type === 'expDesign') {
    chain.push(`实验：${EXP.name}，变量是${EXP.variable}`);
    chain.push(`设计：${EXP.design}；两侧各 ${EXP.each} 只，共 ${EXP.total} 只，静置 ${EXP.wait} 分钟，每分钟统计一次共 ${EXP.times} 次`);
    /* 四个讨论题按题干关键词匹配 */
    for (const w of EXP.why) {
      const keys = w.q.replace(/[，、。？]/g, ' ').split(/\s+/).filter(k => k.length >= 2);
      const hit = keys.filter(k => stem.includes(k)).length;
      if (hit >= 2) {
        chain.push(`${w.q}：${w.a}`);
        if (!opts.length) return { ans: w.a, chain };
        const p = opts.findIndex(o => {
          const b = o.replace(OPT, '');
          return /(避免偶然|减小误差|偶然性)/.test(b) && /(偶然|误差)/.test(w.a)
            || /(相同|对照)/.test(b) && /(相同|对照)/.test(w.a)
            || /(光照|光)/.test(b) && /(光照|光)/.test(w.a);
        });
        if (p >= 0) return finish(opts, p, chain);
      }
    }
    if (/变量/.test(stem)) {
      if (!opts.length) return { ans: EXP.variable, chain };
      return finish(opts, pickOpt(opts, EXP.variable), chain);
    }
    if (!opts.length) return { ans: EXP.design, chain };
    /* 默认找「避免偶然性 / 减小误差」那条 */
    const p = opts.findIndex(o => /(避免|排除|减少).{0,6}(偶然)/.test(o.replace(OPT, '')));
    if (p >= 0) return finish(opts, p, chain);
    return { ans: null, chain: [...chain, '选项里没有可对应的表述'] };
  }

  /* ── 生态系统定义/判断 ── */
  if (type === 'ecoDef') {
    chain.push(`生态系统：${ECOSYSTEM.def}`);
    chain.push(`判断标准：${ECOSYSTEM.need}`);
    if (!opts.length) return { ans: ECOSYSTEM.def, chain };
    /* 问「属于生态系统的是」→ 找同时含生物和环境/非生物的选项 */
    if (/(属于|是).{0,6}(一个)?(生态系统)/.test(stem) && !/(不属于|不是)/.test(stem)) {
      const p = opts.findIndex(o => {
        const b = o.replace(OPT, '');
        const hasBio = roleOf(b) !== null || /(生物|植物|动物|鱼|草|树|微生物)/.test(b);
        /* 非生物部分只认「环境」这个词，不能靠「水/土壤」——
           「水生植物」「土壤微生物」都会误命中，把只有生物成分的选项放进来 */
        const hasEnv = /(环境)/.test(b);
        /* 没有「环境」二字的，只认「一片森林 / 一个池塘」这种自带环境的整体名词 */
        const holistic = /(一片|一个|一块|一条|一处)(森林|草原|农田|草地|湖泊|池塘|河流|沼泽|湿地|沙漠|绿地)/.test(b);
        /* 「中的所有 / 里的全部」是部分截取，不是整体 */
        const partial = /(中的|里的|内的|上的)(所有|全部)/.test(b) && !hasEnv;
        return hasBio && (hasEnv || holistic) && !partial;
      });
      if (p >= 0) return finish(opts, p, chain);
    }
    /* 问「不属于」→ 找只有生物或缺非生物的那条 */
    const p = opts.findIndex(o => {
      const b = o.replace(OPT, '');
      return /(只有|仅为|全部生物|所有生物)$/.test(b) || /(中的).{0,4}(农作物|鱼|动物|植物)$/.test(b);
    });
    if (p >= 0) return finish(opts, p, chain);
    return { ans: null, chain: [...chain, '选项里没有可判断的表述'] };
  }

  /* ── 生态系统成分 ── */
  if (type === 'ecoComp') {
    const askRole = /(属于|是).{0,8}(什么)?(成分|角色|部分)/.test(stem) || /(属于)/.test(stem);
    /* 题干点名某生物，问它是什么成分 */
    const named = ROLE_MAP.flatMap(r => r.kw).find(k => stem.includes(k));
    if (named && askRole && opts.length) {
      const role = roleOf(named);
      if (role) {
        const info = ECOSYSTEM.biotic.find(b => b.name === role);
        chain.push(`「${named}」→ ${role}（${info.who}：${info.what}）`);
        return finish(opts, pickOpt(opts, role), chain);
      }
    }
    /* 题干问「缺少什么成分」 */
    if (/(缺少|还缺|还应包括|还需要补充)/.test(stem) && opts.length) {
      chain.push(`完整生态系统：生物部分（生产者、消费者、分解者）+ 非生物部分（阳光、空气、水）`);
      const p = opts.findIndex(o => /(分解者|非生物)/.test(o.replace(OPT, '')));
      if (p >= 0) return finish(opts, p, chain);
    }
    chain.push(`生态系统成分：生产者（${ECOSYSTEM.biotic[0].who}）、消费者（${ECOSYSTEM.biotic[1].who}）、分解者（${ECOSYSTEM.biotic[2].who}），加非生物部分`);
    if (!opts.length) return { ans: '生产者、消费者、分解者和非生物部分', chain };
    return finish(opts, pickOpt(opts, '生产者'), chain);
  }

  /* ── 食物链 ── */
  if (type === 'foodChain') {
    chain.push(`食物链：${FOOD_CHAIN.def}；起始环节是${FOOD_CHAIN.start}`);
    FOOD_CHAIN.rules.forEach(r => chain.push(`· ${r}`));
    /* 情形 A：给几个候选，选正确的 */
    if (opts.length) {
      const wantRight = !/(错误|不正确|不是)/.test(stem);
      const results = opts.map(o => ({ o, r: checkFoodChain(o.replace(OPT, '')) }));
      results.forEach((x, i) => chain.push(`选项 ${'ABCD'[i]}「${x.o.replace(OPT, '')}」→ ${x.r.ok ? '正确' : '错误'}（${x.r.why}）`));
      const okIdx = results.map((x, i) => x.r.ok ? i : -1).filter(i => i >= 0);
      const badIdx = results.map((x, i) => x.r.ok ? -1 : i).filter(i => i >= 0);
      if (wantRight && okIdx.length === 1) return finish(opts, okIdx[0], chain);
      if (!wantRight && badIdx.length === 1) return finish(opts, badIdx[0], chain);
      if (wantRight && okIdx.length > 1) return { ans: null, chain: [...chain, `${okIdx.length} 条都合规，无法唯一定位`] };
      return { ans: null, chain: [...chain, '无法唯一定位'] };
    }
    /* 情形 B：给一条，判对错 */
    const r = checkFoodChain(stem);
    chain.push(r.why);
    return { ans: r.ok, chain };
  }

  /* ── 生物富集 ── */
  if (type === 'bioAccum') {
    chain.push(`生物富集：${BIO_ACCUM.def}`);
    chain.push(`规律：${BIO_ACCUM.rule}（${BIO_ACCUM.why}）`);
    /* 题干里有食物链，问谁最多 */
    const m = extractChain(stem);
    let chainParsed = m ? checkFoodChain(m) : null;
    /* 甲乙丙丁是代号不是生物名，checkFoodChain 会因为「起点不是生产者」拒掉。
       但题目既然说「构成了一条食物链」，起点就默认是生产者，按代号直接拆。 */
    if (chainParsed && !chainParsed.ok && /^[甲乙丙丁戊己庚辛]/.test(m)) {
      const links = m.split('→').map(x => x.trim()).filter(Boolean);
      chainParsed = { ok: true, links, why: `题干已声明是一条食物链，按代号拆为 ${links.join('→')}，起点视为生产者` };
    }

    /* 情形 A：选项是完整陈述句（「下列说法正确的是」）→ 逐句判，不按「谁最多」处理 */
    if (/(说法|叙述|描述|结论).{0,8}(正确|错误|不正确)/.test(stem) && opts.length) {
      const askWrong = /(错误|不正确|有误)/.test(stem);
      const want = !askWrong;
      const links = chainParsed && chainParsed.ok ? chainParsed.links : null;
      if (links) chain.push(`题干食物链：${links.join('→')}，共 ${links.length} 个营养级`);
      const hits = [], unknown = [];
      for (let i = 0; i < opts.length; i++) {
        const body = opts[i].replace(OPT, '');
        const r = judgeAccumOption(body, links) || judgeEcologyStatement(body);
        if (!r) { unknown.push(i); chain.push(`选项 ${'ABCD'[i]}「${body}」→ 判不出`); continue; }
        chain.push(`选项 ${'ABCD'[i]}「${body}」→ ${r.truth ? '真' : '假'}（${r.why}）`);
        if (r.truth === want) hits.push(i);
      }
      if (!unknown.length && hits.length === 1) return finish(opts, hits[0], chain);
      if (unknown.length) chain.push(`${unknown.length} 个选项判不出，退回去按「谁最多」处理`);
      else return { ans: null, chain: [...chain, `${hits.length} 个选项符合，无法唯一定位`] };
    }

    if (chainParsed && chainParsed.ok) {
      const order = accumOrder(chainParsed.links);
      chain.push(`食物链 ${chainParsed.links.join('→')} 中，营养级别越高积累越多，从高到低：${order.join(' > ')}`);
      if (!opts.length) return { ans: order[0], chain };
      return finish(opts, pickOpt(opts, order[0]), chain);
    }
    if (!opts.length) return { ans: BIO_ACCUM.rule, chain };
    /* 没有食物链时，找营养级别最高的生物名 */
    const TOP = ['鹰', '狐', '狼', '鸬鹚', '大鱼', '蛇', '猫头鹰', '虎'];
    const p = opts.findIndex(o => TOP.some(t => o.replace(OPT, '').includes(t)));
    if (p >= 0) return finish(opts, p, chain);
    return { ans: null, chain: [...chain, '题干里没有可解析的食物链'] };
  }

  /* ── 自动调节能力 ── */
  if (type === 'autoReg') {
    chain.push(AUTO_REG.def);
    chain.push(`规律：${AUTO_REG.rule}（${AUTO_REG.order}）`);
    chain.push(`限度：${AUTO_REG.limit}`);
    if (!opts.length) return { ans: AUTO_REG.rule, chain };
    if (/(最强|更强|最大)/.test(stem)) {
      /* 问哪个生态系统自动调节能力最强 → 森林 */
      return finish(opts, pickOpt(opts, '森林'), chain);
    }
    if (/(最弱|较弱|最小)/.test(stem)) {
      return finish(opts, pickOpt(opts, '城市'), chain);
    }
    return finish(opts, pickOpt(opts, '有限'), chain);
  }

  /* ── 生态系统类型 ── */
  if (type === 'ecoType') {
    /* 问「生物种类多样性最丰富」→ 森林，这一条几乎每年都考 */
    if (/(最丰富|多样性最高|种类最多|种类最为丰富|最为丰富)/.test(stem)) {
      chain.push('森林生态系统中动植物种类繁多，是生物种类多样性最为丰富的生态系统');
      if (!opts.length) return { ans: '森林生态系统', chain };
      return finish(opts, pickOpt(opts, '森林'), chain);
    }
    /* 情形 A：选项是类型名，题干给特征或别称 */
    const optIsType = opts.length && opts.filter(o => ECO_TYPES.some(t => String(o).replace(OPT, '').includes(t.name.replace('生态系统', '')))).length >= 2;
    if (optIsType) {
      const r = ecoTypeByClue(stem);
      if (!r) return { ans: null, chain: [...chain, '题干特征对不上七类生态系统'] };
      chain.push(`题干特征「${stem.slice(0, 40)}…」→ ${r.name}（${r.why}）`);
      return finish(opts, pickOpt(opts, r.name.replace('生态系统', '')), chain);
    }
    /* 情形 B：题干点名类型，选项是特征 → 找匹配 */
    const prof = ecoTypeProfile(stem);
    if (!prof) return { ans: null, chain: [...chain, '题干没点名生态系统类型'] };
    chain.push(`${prof.name}：${prof.where}，${prof.plant}；${prof.role}`);
    if (prof.alias.length) chain.push(`别称：${prof.alias.join('、')}`);
    if (!opts.length) return { ans: prof.role, chain };
    /* 选项里出现别的类型名，是干扰项 */
    let best = -1, bestScore = 0;
    for (let i = 0; i < opts.length; i++) {
      const b = opts[i].replace(OPT, '');
      let sc = 0;
      for (const k of prof.kw) if (b.includes(k)) sc += 2;
      for (const a of prof.alias) if (b.includes(a)) sc += 3;
      for (const t of ECO_TYPES) if (t.name !== prof.name && b.includes(t.name)) sc -= 4;
      if (sc > bestScore) { bestScore = sc; best = i; }
    }
    if (bestScore <= 0) return { ans: null, chain: [...chain, '选项里没有符合该类型特征的表述'] };
    chain.push(`选项 ${'ABCD'[best]} 与${prof.name}的特征最吻合`);
    return finish(opts, best, chain);
  }

  /* ── 数值计算 ── */
  if (type === 'ecoCalc') {
    const kind = q.kind || 'thickness';
    if (kind === 'thickness') {
      const v = bioThickness();
      chain.push(`生物圈向上约 ${BIOSPHERE.up} 千米，向下约 ${BIOSPHERE.down} 千米`);
      chain.push(`厚度 = ${BIOSPHERE.up} + ${BIOSPHERE.down} = ${v} 千米（数学层精确值）`);
      if (!opts.length) return { ans: `${v} 千米`, chain };
      const approx = toNum(v);
      const nums = opts.map(o => {
        const m = String(o).replace(OPT, '').match(/(\d+(?:\.\d+)?)\s*(千米|km)/);
        return m ? Number(m[1]) : NaN;
      });
      let best = -1, bd = Infinity;
      nums.forEach((n, i) => { if (!Number.isFinite(n)) return; const d = Math.abs(n - approx); if (d < bd) { bd = d; best = i; } });
      if (best < 0 || bd > 1) return { ans: null, chain: [...chain, '选项里没有接近该数值的千米数'] };
      return finish(opts, best, chain);
    }
    if (kind === 'landO2') {
      const v = landO2Share();
      chain.push(`海洋中植物每年制造的氧气占地球每年产生氧气总量的 70%`);
      chain.push(`陆地植物制氧占比 = 100% − 70% = ${v}%（数学层精确值）`);
      if (!opts.length) return { ans: `${v}%`, chain };
      const approx = toNum(v);
      const nums = opts.map(o => {
        const m = String(o).replace(OPT, '').match(/(\d+(?:\.\d+)?)\s*%/);
        return m ? Number(m[1]) : NaN;
      });
      let best = -1, bd = Infinity;
      nums.forEach((n, i) => { if (!Number.isFinite(n)) return; const d = Math.abs(n - approx); if (d < bd) { bd = d; best = i; } });
      if (best < 0 || bd > 1) return { ans: null, chain: [...chain, '选项里没有接近该数值的百分数'] };
      return finish(opts, best, chain);
    }
    if (kind === 'b2Area') {
      const v = biosphere2Hectare();
      chain.push(`生物圈Ⅱ号占地 ${BIOSPHERE2.area} 平方米`);
      chain.push(`换算公顷 = ${BIOSPHERE2.area} ÷ 10000 = ${v} 公顷（数学层精确值）`);
      if (!opts.length) return { ans: `${v} 公顷`, chain };
      const approx = toNum(v);
      const nums = opts.map(o => {
        const m = String(o).replace(OPT, '').match(/(\d+(?:\.\d+)?)\s*公顷/);
        return m ? Number(m[1]) : NaN;
      });
      let best = -1, bd = Infinity;
      nums.forEach((n, i) => { if (!Number.isFinite(n)) return; const d = Math.abs(n - approx); if (d < bd) { bd = d; best = i; } });
      if (best < 0 || bd > 0.1) return { ans: null, chain: [...chain, '选项里没有接近该数值的公顷数'] };
      return finish(opts, best, chain);
    }
    return { ans: null, chain: [...chain, `不认识的数值类型：${kind}`] };
  }

  /* ── 选正确 / 选错误 ── */
  if (type === 'pickTrue' || type === 'pickFalse') {
    /* 方向按题干判，不看 type 标签 */
    const askWrong = /(错误|不正确|不相符|不符合|不恰当|有误|不合理)/.test(stem);
    const want = askWrong ? false : (type === 'pickTrue');
    /* 选项常省略主语（「是地球上最大的生态系统」「包括大气圈…的全部」），
       题干里的主语要补回去再判，否则规则抓不到主语就漏判 */
    const subj = subjectOf(stem);
    if (subj) chain.push(`题干主语「${subj}」，选项省略主语的补上再判`);
    const hits = [], unknown = [];
    for (let i = 0; i < opts.length; i++) {
      const body = opts[i].replace(OPT, '');
      const text = subj && !body.startsWith(subj) ? subj + body : body;
      const r = judgeEcologyStatement(text);
      if (!r) { unknown.push(i); chain.push(`选项 ${'ABCD'[i]}「${body}」→ 判不出`); continue; }
      chain.push(`选项 ${'ABCD'[i]}「${body}」→ ${r.truth ? '真' : '假'}（${r.why}）`);
      if (r.truth === want) hits.push(i);
    }
    if (unknown.length) return { ans: null, chain: [...chain, `${unknown.length} 个选项判不出，无法唯一定位`] };
    if (hits.length === 1) return finish(opts, hits[0], chain);
    return { ans: null, chain: [...chain, `${hits.length} 个选项符合`] };
  }

  /* ── 判断题 ── */
  if (type === 'judge') {
    const target = q.claim || stem;
    const r = judgeEcologyStatement(target);
    if (!r) return { ans: null, chain: [...chain, `「${target}」判不出`] };
    chain.push(`「${target}」→ ${r.truth ? '√' : '×'}（${r.why}）`);
    return { ans: r.truth ? '√' : '×', chain };
  }

  return { ans: null, chain: [`不认识的题型「${type}」`] };
}

export { RULES as ECOLOGY_RULES };
