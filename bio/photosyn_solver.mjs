/**
 * 生物七上 第三单元第四~五章 解法层
 *
 * 核心原则：
 *   1. 光合和呼吸是两个互为逆反应的式子，判题时先看题干问的是哪一个
 *      ——「消耗二氧化碳、放出氧气」= 光合；「消耗氧气、放出二氧化碳」= 呼吸
 *   2. 实验题的判据是「这一步在控制什么变量 / 排除什么干扰」，不是背步骤
 *   3. 银边天竺葵、彩叶草这类「部分细胞没有叶绿体」的材料，天然自带
 *      叶绿体这个变量，所以能验证叶绿体是场所，但不能验证 CO2 和 O2
 *   4. 呼吸作用只发生在活细胞里 —— 大米（胚被破坏）、煮熟的种子都不行
 */

import {
  PHOTOSYN, PHOTO_EXP, PHOTO_EVID, LIGHT_BUBBLE, ORGANIC_USE, DENSITY,
  RESP, RESP_EXP, RESP_APP, COMPARE, CARBON_BALANCE, BEDROOM, SWEET_MELON,
  photoRole, respRole, compareDim, netGain, forestGauge, bubbleTrend,
} from './photosyn.mjs';

const OPT = /^[A-D][.、．]\s*/;

function pickOpt(opts, key) {
  return opts.findIndex(o => String(o).replace(OPT, '').includes(key));
}

function finish(opts, idx, chain) {
  if (idx < 0) return { ans: null, chain: [...chain, '选项里没有匹配项'] };
  return { ans: 'ABCD'[idx], chain: [...chain, `→ 选 ${'ABCD'[idx]}`] };
}

/* ─────────────────────────────────────────────────────────────
   陈述判定规则表
   顺序即优先级：否定式 > 明确主语 > 语境依赖 > 通用
   ───────────────────────────────────────────────────────────── */
const RULES = [
  /* ═══ 一、光合作用的基本事实 ═══ */

  /* 「叶绿素是场所」——叶绿素是色素，场所是叶绿体。这条几乎每年都考。 */
  { re: /(叶绿素).{0,16}(是|为).{0,10}(光合作用).{0,8}(的)?(主要)?(场所|部位)/,
    truth: false, why: '叶绿体才是光合作用的场所；叶绿素只是叶绿体中的色素，负责吸收光能' },
  { re: /(叶绿体).{0,16}(是|为).{0,10}(光合作用).{0,8}(的)?(主要)?(场所|部位)/,
    truth: true, why: '叶绿体是光合作用的场所，既是生产有机物的「车间」，也是将光能转变为化学能的「能量转换器」' },

  /* 「每个细胞都能进行光合作用」——只有含叶绿体的绿色部分细胞才行。 */
  { re: /(每个|所有|全部|任何).{0,6}(植物)?(细胞).{0,10}(都|均).{0,6}(能|可以|能够).{0,6}(进行)?(光合作用)/,
    truth: false, why: '只有含叶绿体的绿色部分细胞才能进行光合作用，根细胞等没有叶绿体，不能进行光合作用' },
  { re: /(每个|所有|全部|任何).{0,6}(活)?(细胞).{0,10}(都|均).{0,6}(能|可以|能够).{0,6}(进行)?(呼吸作用)/,
    truth: true, why: '呼吸作用是生物的共同特征，任何活细胞都在不停地进行呼吸作用' },

  /* 「把有机物里的能量全部释放出来」——光合是储存，不是释放。 */
  { re: /(光合作用).{0,20}(实质|本质).{0,16}(释放|放出).{0,10}(能量)/,
    truth: false, why: '光合作用的实质是合成有机物、把光能转变为化学能储存起来；释放能量的是呼吸作用' },
  { re: /(光合作用).{0,20}(实质|本质).{0,20}(合成|制造).{0,6}有机物.{0,20}(储存|贮藏).{0,6}能量/,
    truth: true, why: '光合作用的实质是合成有机物，把光能转变为化学能储存在有机物中' },
  { re: /(光合作用).{0,24}(将|把).{0,6}光能.{0,10}(储存|贮藏|转变).{0,10}(在)?(它)?(所)?(制造|合成).{0,6}(的)?有机物/,
    truth: true, why: '光合作用把光能转变为化学能，储存在它所制造的有机物中' },

  /* 光是必需条件 —— 这是绿叶实验的核心结论。 */
  { re: /(光).{0,12}(是).{0,10}(绿色植物|植物).{0,10}(制造|合成).{0,6}有机物.{0,8}(不可缺少|必需|必不可少|必要).{0,6}(的)?条件/,
    truth: true, why: '绿叶实验的遮光部分没有产生淀粉，说明光是绿色植物制造有机物不可缺少的条件' },
  { re: /(光).{0,12}(不是|并非).{0,10}(光合作用).{0,8}(必需|必要|不可缺少)/,
    truth: false, why: '光是光合作用不可缺少的条件，没有光就不能进行光合作用' },

  /* 原料 / 产物。 */
  { re: /(光合作用).{0,16}(原料).{0,10}(是|为).{0,10}(水|二氧化碳)/,
    truth: true, why: '光合作用的原料是水和二氧化碳' },
  { re: /(光合作用).{0,16}(产物).{0,10}(是|为|有).{0,12}(有机物|淀粉|氧气)/,
    truth: true, why: '光合作用的产物是有机物（如淀粉）和氧气' },
  { re: /(光合作用).{0,20}(释放|放出|产生).{0,8}(二氧化碳)/,
    truth: false, why: '光合作用消耗二氧化碳、释放氧气；释放二氧化碳的是呼吸作用' },
  { re: /(呼吸作用).{0,20}(释放|放出|产生).{0,8}(氧气)/,
    truth: false, why: '呼吸作用消耗氧气、释放二氧化碳；释放氧气的是光合作用' },
  { re: /(光合作用).{0,20}(消耗|吸收).{0,8}(氧气)/,
    truth: false, why: '光合作用消耗二氧化碳、释放氧气；消耗氧气的是呼吸作用' },

  /* 叶绿体的双重身份。 */
  { re: /(叶绿体).{0,20}(车间).{0,20}(能量转换器)/,
    truth: true, why: '叶绿体既是生产有机物的「车间」，也是将光能转变为化学能的「能量转换器」' },
  { re: /(线粒体).{0,20}(能量转换器)/,
    truth: true, why: '线粒体也是植物细胞内的能量转换器，是呼吸作用的主要场所' },

  /* 有机物的运输 —— 筛管，不是导管。 */
  { re: /(光合作用).{0,16}(制造|合成).{0,6}(的)?有机物.{0,20}(经|通过|由).{0,6}导管/,
    truth: false, why: '光合作用制造的有机物经筛管运输；导管运输的是水和无机盐' },
  { re: /(光合作用).{0,16}(制造|合成).{0,6}(的)?有机物.{0,20}(经|通过|由).{0,6}筛管/,
    truth: true, why: '光合作用制造的有机物经筛管运输到植物体各处，为细胞的生命活动提供能量，并参与构建植物细胞' },

  /* ═══ 二、绿叶在光下制造有机物 —— 实验步骤与目的 ═══ */

  /* 暗处理。 */
  { re: /(暗处理|黑暗处|暗处).{0,24}(目的|作用|是|为了).{0,16}(消耗|耗尽|运走|转运).{0,10}(原有|原来|叶片中).{0,10}(的)?(淀粉|有机物)/,
    truth: true, why: '暗处理的目的是让叶片中原有的淀粉运走耗尽，排除原有淀粉对实验结果的干扰' },
  { re: /(暗处理|黑暗处|暗处).{0,24}(目的|作用|是|为了).{0,16}(让|使).{0,8}(植物|叶片).{0,8}(休息|休眠)/,
    truth: false, why: '暗处理不是为了植物休息，而是让叶片中原有的淀粉运走耗尽' },
  { re: /(暗处理|黑暗处|暗处).{0,24}(消耗|耗尽).{0,10}(原有|原来|叶片中).{0,10}(的)?(淀粉|有机物)/,
    truth: true, why: '暗处理能消耗掉叶片中原有的淀粉（有机物），避免干扰实验结果' },

  /* 酒精脱色。 */
  /* 双重否定＝肯定，必须排在「酒精…直接加热」之前 */
  { re: /(不可|不能|不得|不要|不应).{0,8}(直接).{0,4}(加热)/,
    truth: true, why: '酒精是易燃、易挥发的物质，直接加热容易引起燃烧，必须隔水（水浴）加热' },
  { re: /(直接).{0,6}(加热|放进|放入).{0,20}(酒精)|(酒精).{0,20}(直接).{0,10}(加热|加热)/,
    truth: false, why: '酒精不能直接加热，必须隔水（水浴）加热' },
  { re: /(酒精).{0,16}(脱色|隔水|水浴).{0,16}(必须|需要|要).{0,6}(隔水|水浴)/,
    truth: true, why: '酒精是易燃、易挥发的物质，直接加热容易引起燃烧，必须隔水（水浴）加热' },
  { re: /(脱色|酒精).{0,24}(目的|作用|是|为了).{0,16}(溶解|去掉|除去).{0,10}(叶绿素)/,
    truth: true, why: '脱色的目的是溶解叶片中的叶绿素，使叶片变成黄白色，便于观察颜色变化' },
  { re: /(脱色|酒精).{0,24}(目的|作用).{0,16}(溶解|去掉).{0,10}(叶黄素)/,
    truth: false, why: '脱色溶解的是叶绿素，不是叶黄素' },
  { re: /(酒精).{0,24}(溶解).{0,10}(叶绿素)/,
    truth: true, why: '叶绿素能溶解在酒精中，所以用酒精脱色' },

  /* 碘液 —— 检验淀粉，不是葡萄糖。 */
  { re: /(碘液|碘酒).{0,24}(检验|检测|证明).{0,12}(葡萄糖)/,
    truth: false, why: '碘液检验的是淀粉，淀粉遇碘变蓝；不是检验葡萄糖' },
  { re: /(碘液|碘酒).{0,24}(检验|检测|证明).{0,12}(淀粉)/,
    truth: true, why: '碘液用于检验淀粉，淀粉遇碘变蓝' },
  { re: /(淀粉).{0,10}(遇|与).{0,6}(碘).{0,10}(变蓝|蓝色)/,
    truth: true, why: '淀粉遇碘变蓝，这是淀粉的特性' },
  /* 变蓝的原因只能是淀粉，不能是「吸收碘液」——否定式必须排在下面肯定式之前 */
  { re: /(变蓝|蓝色).{0,24}(因为|是由于|原因是|是).{0,20}(吸收).{0,10}(碘液|碘酒)/,
    truth: false, why: '见光部分变蓝是因为光合作用产生了淀粉，淀粉遇碘变蓝；不是叶片吸收了碘液' },
  { re: /(见光部分).{0,20}(变蓝|变成蓝色)/,
    truth: true, why: '见光部分进行了光合作用产生淀粉，滴加碘液后变蓝' },
  { re: /(遮光|不见光|未遮光).{0,16}(部分).{0,12}(变蓝)/,
    truth: null, why: '「遮光部分变蓝」是错的，「未遮光部分变蓝」是对的，需要看题干具体写法' },

  /* 遮光对照 —— 变量是光，不是温度。 */
  { re: /(黑纸片|遮光).{0,24}(变量).{0,10}(是|为).{0,6}(温度)|(黑纸片|遮光).{0,24}(温度).{0,8}(为|是|作为).{0,6}(变量)/,
    truth: false, why: '黑纸片遮光形成的对照，变量是光，不是温度' },
  { re: /(黑纸片|遮光).{0,24}(变量).{0,10}(是|为).{0,6}(光)/,
    truth: true, why: '遮光部分与见光部分形成对照，变量是光' },
  { re: /(黑纸片|遮光).{0,24}(目的|作用|是|为了).{0,16}(形成|设置|构成).{0,10}(对照)/,
    truth: true, why: '用黑纸片把叶片的一部分遮盖起来，是为了形成见光与不见光的对照，变量是光' },

  /* 光照时间 —— 不是越长越好。 */
  { re: /(光照|照射).{0,16}(时间).{0,10}(越长|越久).{0,16}(现象).{0,10}(越明显|越好)/,
    truth: false, why: '光照时间过长时，叶片制造的淀粉会通过运输、呼吸作用被消耗，实验现象不会更明显，甚至可能变弱' },

  /* 实验能验证什么 / 不能验证什么。 */
  { re: /(绿叶在光下制造有机物|该实验|此实验|本实验).{0,30}(说明|证明|验证).{0,16}(产生|释放).{0,8}(氧气)/,
    truth: false, why: '绿叶在光下制造有机物的实验只能证明淀粉是产物、光是条件，不能证明产生氧气（氧气要用金鱼藻实验）' },
  { re: /(银边|白斑|彩叶|银边天竺葵).{0,30}(说明|证明|验证).{0,16}(叶绿体).{0,16}(场所)/,
    truth: true, why: '银边部分没有叶绿体、不变蓝，绿色部分有叶绿体、变蓝，说明叶绿体是光合作用的场所' },
  { re: /(银边|白斑|彩叶).{0,30}(说明|证明|验证).{0,16}(二氧化碳).{0,16}(原料)/,
    truth: false, why: '银边天竺葵的变量是叶绿体，不能验证二氧化碳是原料（那要用氢氧化钠溶液）' },

  /* 氢氧化钠。 */
  { re: /(氢氧化钠).{0,16}(吸收|消耗).{0,10}(二氧化碳)/,
    truth: true, why: '氢氧化钠溶液能够吸收二氧化碳，用于设置「有无二氧化碳」的对照' },
  { re: /(氢氧化钠).{0,24}(变量).{0,10}(是|为).{0,6}(清水)/,
    truth: false, why: '甲组放氢氧化钠溶液（吸收二氧化碳）、乙组放等量清水，变量是二氧化碳，不是清水' },
  { re: /(探究|验证).{0,16}(二氧化碳).{0,16}(是).{0,10}(光合作用).{0,8}(的)?(产物)/,
    truth: false, why: '二氧化碳是光合作用的原料，不是产物' },

  /* ═══ 三、呼吸作用 ═══ */

  /* 只发生在活细胞 —— 大米、煮熟种子都不行。 */
  { re: /(大米|煮熟|沸水烫过|晒干|烘干).{0,20}(种子|豆苗)?.{0,16}(能|可以|能够).{0,8}(进行)?(呼吸作用)/,
    truth: false, why: '呼吸作用只发生在活细胞中；大米（胚已被破坏）和煮熟的种子细胞已死亡，不能进行呼吸作用' },
  { re: /(活细胞).{0,20}(才能|才能进行).{0,8}(呼吸作用)/,
    truth: true, why: '呼吸作用只发生在活细胞中，死细胞不能进行呼吸作用' },

  /* 三个实验的现象与结论对应。 */
  { re: /(蜡烛).{0,16}(熄灭).{0,24}(说明|证明).{0,16}(产生|放出).{0,8}(二氧化碳)/,
    truth: false, why: '蜡烛熄灭说明瓶内缺少氧气，是呼吸作用消耗了氧气；产生二氧化碳要靠澄清石灰水变浑浊来证明' },
  { re: /(蜡烛).{0,16}(熄灭).{0,24}(说明|证明).{0,16}(消耗|吸收).{0,8}(氧气)/,
    truth: true, why: '甲瓶里蜡烛熄灭是因为瓶里缺少氧，氧被萌发的种子吸收了' },
  { re: /(石灰水).{0,16}(变浑浊).{0,24}(说明|证明).{0,16}(产生|放出).{0,8}(二氧化碳)/,
    truth: true, why: '二氧化碳具有使澄清石灰水变浑浊的特性，说明种子萌发时放出了二氧化碳' },
  { re: /(温度计|温度).{0,16}(升高).{0,24}(说明|证明).{0,16}(释放|产生).{0,8}(能量|热量)/,
    truth: true, why: '种子萌发时有机物发生变化释放出能量，一部分能量以热能的形式散失了，所以温度升高' },
  { re: /(呼吸作用).{0,20}(释放|产生).{0,10}(能量).{0,20}(一部分|部分).{0,10}(热能)/,
    truth: true, why: '呼吸作用释放的能量一部分用于生命活动，一部分以热能形式散失' },

  /* 呼吸作用的实质与场所。 */
  { re: /(呼吸作用).{0,20}(主要).{0,10}(在|位于).{0,8}(线粒体)/,
    truth: true, why: '呼吸作用主要在线粒体内进行' },
  { re: /(呼吸作用).{0,20}(实质|本质).{0,16}(分解).{0,6}有机物.{0,16}(释放).{0,6}能量/,
    truth: true, why: '呼吸作用的实质就是有机物分解，释放能量' },
  { re: /(呼吸作用).{0,20}(只在|仅在).{0,8}(夜间|夜晚|无光)/,
    truth: false, why: '呼吸作用有光无光都能进行，白天夜里都在进行' },
  { re: /(光合作用).{0,20}(只在|仅在).{0,8}(夜间|夜晚)/,
    truth: false, why: '光合作用需要光，只能在有光时进行，夜间不能进行' },

  /* ═══ 四、生产应用 ═══ */

  /* 抑制呼吸 = 低温、干燥、低氧。 */
  { re: /(充入|充).{0,8}(氮气|二氧化碳).{0,24}(降低|减少).{0,10}(氧).{0,16}(抑制).{0,10}(呼吸作用)/,
    truth: true, why: '充入氮气或二氧化碳降低氧含量，是为了抑制呼吸作用，减少有机物消耗，延长保存时间' },
  { re: /(贮藏|储存|储藏).{0,12}(粮食|种子|黄豆).{0,16}(低温).{0,6}(潮湿)/,
    truth: false, why: '储存粮食应保持低温、干燥、低氧；潮湿会促进呼吸作用，导致霉变' },
  { re: /(贮藏|储存|储藏).{0,12}(粮食|种子).{0,16}(干燥).{0,6}(低温)/,
    truth: true, why: '贮藏粮食时保持干燥和低温，是为了降低呼吸作用强度，减少有机物消耗' },
  { re: /(贮藏|储存|储藏).{0,12}(水果|蔬菜).{0,16}(降低).{0,10}(温度|氧浓度)/,
    truth: true, why: '贮藏水果、蔬菜时降低温度或氧浓度，是为了降低呼吸作用强度' },

  /* 促进呼吸 = 松土、排水。 */
  { re: /(松土|排涝|排水).{0,16}(抑制).{0,10}(呼吸作用)/,
    truth: false, why: '松土、排水能增加土壤中的氧气，是促进根的呼吸作用，不是抑制' },
  { re: /(松土|排涝|排水).{0,16}(促进|保证|有利).{0,10}(根).{0,10}(呼吸作用)/,
    truth: true, why: '农田适时松土、遇涝害时排水，都是为了使植物的根得到充分的氧气，保证呼吸作用的正常进行' },
  { re: /(窖|地窖).{0,16}(通风孔).{0,20}(散热|排出二氧化碳|防止腐烂)/,
    truth: true, why: '储藏甘薯、白菜的窖留有通风孔，是为了散发热量、排出二氧化碳，防止腐烂' },

  /* 合理密植。 */
  { re: /(合理密植).{0,24}(提高).{0,10}(光能利用率)/,
    truth: true, why: '合理密植能使叶片互不遮挡，充分接受光照，提高光能利用率' },
  { re: /(合理密植).{0,24}(保证).{0,16}(叶片).{0,16}(充分).{0,10}(接受光照)/,
    truth: true, why: '合理密植可以保证作物的叶片都能充分地接受光照，又不互相遮挡' },
  { re: /(种植|栽种).{0,10}(过密).{0,20}(有利|提高|促进)/,
    truth: false, why: '种植过密会使植株叶片互相遮挡，影响光合作用，降低产量' },

  /* 移栽 —— 减弱蒸腾。 */
  { re: /(剪|去掉|摘除).{0,8}(部分)?(枝叶).{0,20}(减弱).{0,10}(蒸腾)/,
    truth: true, why: '剪去部分枝叶能减弱蒸腾作用，减少水分散失，有利于植株成活' },
  { re: /(傍晚|阴天).{0,10}(移栽|移植).{0,20}(减弱).{0,10}(蒸腾)/,
    truth: true, why: '阴天或傍晚光照弱、温度低，蒸腾作用弱，此时移栽有利于成活' },
  { re: /(带土|土坨).{0,10}(移栽).{0,20}(保护).{0,10}(幼根|根毛)/,
    truth: true, why: '带土移栽能保护幼根和根毛，有利于根吸收水分和无机盐' },
  { re: /(秸秆还田).{0,20}(无机盐|肥料)/,
    truth: true, why: '秸秆还田后分解产生无机盐，能为植物生长提供无机盐' },

  /* 大棚 / 温室。 */
  { re: /(大棚|温室).{0,20}(增加|提高|补充).{0,10}(二氧化碳).{0,16}(光合作用)/,
    truth: true, why: '增加大棚内二氧化碳浓度能提高光合作用强度，从而提高产量' },
  { re: /(晚上|夜间).{0,16}(升温|提高温度).{0,20}(增强).{0,10}(呼吸作用).{0,20}(提高|增加).{0,10}(产量)/,
    truth: false, why: '夜间适当降温能减弱呼吸作用、减少有机物消耗；升温会增强呼吸作用，反而降低产量' },
  { re: /(昼夜温差).{0,10}(大).{0,20}(有机物).{0,10}(积累).{0,10}(多)/,
    truth: true, why: '昼夜温差大：白天光合作用强、制造有机物多，夜间温度低、呼吸作用弱、消耗少，有机物积累多' },

  /* ═══ 五、碳—氧平衡 ═══ */

  { re: /(碳.{0,2}氧平衡).{0,20}(光合作用).{0,20}(起|有).{0,10}(重要|主要).{0,10}(作用)/,
    truth: true, why: '绿色植物通过光合作用不断消耗大气中的二氧化碳、又将氧气排放到大气中，对维持碳—氧平衡起了重要作用' },
  { re: /(温室效应).{0,20}(二氧化碳).{0,10}(浓度).{0,10}(增加|升高)/,
    truth: true, why: '大气中二氧化碳浓度不断增加，对气候的影响日益加剧，导致温室效应愈演愈烈' },
  { re: /(植树造林|保护森林).{0,24}(碳.{0,2}氧平衡)/,
    truth: true, why: '保护现有森林、大力植树造林，能充分发挥绿色植物消耗二氧化碳、制造氧气的功能' },
  { re: /(呼吸作用).{0,20}(维持).{0,10}(碳.{0,2}氧平衡).{0,20}(主要|重要)/,
    truth: false, why: '维持碳—氧平衡主要靠绿色植物的光合作用，不是呼吸作用' },
  { re: /(绿色植物).{0,20}(只|仅仅).{0,10}(释放|产生).{0,8}(氧气)/,
    truth: false, why: '绿色植物既进行光合作用释放氧气，也进行呼吸作用消耗氧气，不能只说释放' },

  /* ═══ 五之二、实验设计的细节判据 ═══ */

  /* 暗处理不能省。 */
  { re: /(无需|不需要|不必|不用).{0,10}(暗处理|放在黑暗处)/,
    truth: false, why: '实验前必须暗处理，耗尽叶片原有淀粉，否则无法判断变蓝是原有淀粉还是光下新制造的' },
  { re: /(暗处理).{0,24}(消耗|耗尽).{0,10}(营养物质|有机物|淀粉)/,
    truth: true, why: '暗处理的目的是让叶片通过呼吸作用消耗掉原有的淀粉（营养物质），避免干扰实验结果' },

  /* 氢氧化钠组不变蓝。 */
  { re: /(甲装置|甲组|氢氧化钠).{0,24}(不变蓝|未变蓝|不会变蓝)/,
    truth: true, why: '甲装置中二氧化碳被氢氧化钠吸收，叶片无法进行光合作用产生淀粉，滴加碘液后不变蓝' },

  /* 石灰水只证二氧化碳，不证氧气。 */
  { re: /(石灰水).{0,24}(说明|证明|表明).{0,16}(消耗|需要|吸收).{0,8}(氧气)/,
    truth: false, why: '澄清石灰水变浑浊只能说明产生了二氧化碳；证明消耗氧气要看蜡烛熄灭' },

  /* 温度升高 + 有机物减少。 */
  { re: /(温度).{0,12}(升高).{0,24}(有机物).{0,12}(含量).{0,10}(减少|下降)/,
    truth: true, why: '呼吸作用释放能量使温度升高，同时分解有机物，所以有机物含量减少' },

  /* 筛管不运水。 */
  { re: /(筛管).{0,14}(运输).{0,10}(水分|水|无机盐)/,
    truth: false, why: '筛管运输有机物；水分和无机盐由导管运输' },

  /* 蒸腾夜间也进行。 */
  { re: /(晚上|夜间).{0,20}(不进行|不能进行|不产生).{0,12}(蒸腾)/,
    truth: false, why: '蒸腾作用白天夜间都在进行，只是夜间较弱；夜间不进行的只有光合作用' },

  /* 变量是叶绿体，不是叶绿素。 */
  { re: /(变量).{0,10}(是|为|分别是).{0,10}(叶绿素)/,
    truth: false, why: '银边天竺葵的变量是叶绿体（银边部分没有叶绿体），不是叶绿素' },
  { re: /(变量).{0,10}(是|为|分别是).{0,12}(光).{0,10}(叶绿体)/,
    truth: true, why: '银边天竺葵实验有两组对照：遮光与见光（变量是光）、银边与绿色（变量是叶绿体）' },

  /* 四项基本事实的正向表述。 */
  { re: /(光).{0,10}(是).{0,10}(光合作用).{0,10}(的)?(条件)/,
    truth: true, why: '光是光合作用的条件' },
  { re: /(淀粉).{0,10}(是).{0,10}(光合作用).{0,10}(的)?(产物)/,
    truth: true, why: '淀粉是光合作用的产物之一' },
  { re: /(二氧化碳).{0,10}(是).{0,10}(光合作用).{0,10}(的)?(原料)/,
    truth: true, why: '二氧化碳是光合作用的原料' },
  { re: /(水).{0,10}(是).{0,10}(光合作用).{0,10}(的)?(原料)/,
    truth: true, why: '水是光合作用的原料' },

  { re: /([甲乙丙丁])([甲乙丙丁])?(两处|两区)?.{0,10}(对照).{0,20}(说明|证明).{0,10}(光).{0,10}(条件|必要)/,
    truth: true, why: '遮光处与见光处形成对照，变量是光，说明光是光合作用的必要条件' },

  /* ── 碘液变蓝的因果 ── */
  { re: /(变蓝).{0,20}(因为|是由于|原因是).{0,16}(吸收).{0,8}(碘液)/,
    truth: false, why: '见光部分变蓝是因为光合作用产生了淀粉，淀粉遇碘变蓝；不是叶片吸收了碘液' },
  { re: /(见光|未遮光|曝光).{0,10}(吸收).{0,8}(碘液|碘酒)/,
    truth: false, why: '碘液只是显色剂，变蓝的原因是叶片里有淀粉' },
  { re: /(碘液|碘酒).{0,10}(遇光|见光|光照).{0,10}(变蓝|变色)/,
    truth: false, why: '碘液遇淀粉变蓝，不是遇光变蓝' },
  { re: /(见光|未遮光|曝光).{0,12}(产生|合成|制造).{0,10}(淀粉)/,
    truth: true, why: '见光部分进行了光合作用，产生了淀粉，所以滴加碘液后变蓝' },
  { re: /(见光|未遮光).{0,10}(产生|释放).{0,8}(氧气)/,
    truth: false, why: '变蓝只能说明产生了淀粉，不能说明产生氧气；氧气要用金鱼藻实验验证',
    onlyIf: (stem) => /(对该现象|这一现象|变蓝).{0,24}(解释|原因)|(解释|原因).{0,16}(变蓝)/.test(stem) },
  { re: /(见光|未遮光).{0,10}(产生|释放).{0,8}(氧气)/,
    truth: true, why: '光合作用确实产生氧气' },

  /* ── 暗处理与各步骤目的（不依赖「暗处理」三字出现）── */
  { re: /(目的|作用).{0,14}(让|使|把|将).{0,16}(淀粉|有机物).{0,12}(运走|转运|耗尽|消耗)/,
    truth: true, why: '暗处理的目的是让叶片中原有的淀粉运走耗尽，排除原有淀粉对实验结果的干扰' },
  { re: /(目的|作用).{0,10}(是|为|就是)?.{0,8}(消耗|耗尽|运走|转运).{0,12}(叶片中|原有|原来|叶片内).{0,8}(的)?(淀粉|有机物)/,
    truth: true, why: '暗处理的目的是让叶片中原有的淀粉运走耗尽，排除原有淀粉对实验结果的干扰' },
  { re: /(淀粉|有机物).{0,12}(运走|转运).{0,10}(并)?(耗尽|消耗)/,
    truth: true, why: '暗处理让叶片中原有的淀粉运走耗尽' },
  { re: /(避免|排除|防止|减少|消除).{0,14}(叶绿素).{0,14}(干扰|影响)/,
    truth: true, why: '脱色是为了避免叶绿素颜色对实验现象的干扰，便于观察碘液显色' },
  { re: /(脱色|酒精|隔水加热|水浴).{0,28}(目的|作用).{0,18}(溶解|去掉|除去).{0,10}(叶黄素)/,
    truth: false, why: '溶解的是叶绿素，不是叶黄素' },
  { re: /(黑暗处|暗处|黑暗).{0,14}(一昼夜|24小时|一天)/,
    truth: true, why: '实验前要把植物放到黑暗处一昼夜，让叶片中原有的淀粉运走耗尽' },
  { re: /(黑纸片).{0,20}(夹紧|遮盖|遮住|盖住)/,
    truth: true, why: '用黑纸片把叶片的一部分从上下两面遮盖起来，形成见光与不见光的对照' },
  { re: /(酒精).{0,10}(脱色|褪色)/,
    truth: true, why: '用酒精水浴加热脱色，溶解叶绿素，使叶片变成黄白色' },
  { re: /(水浴|隔水).{0,12}(加热).{0,20}(叶片).{0,12}(绿色).{0,12}(变成|变为|褪成).{0,8}(黄白色)/,
    truth: true, why: '酒精溶解了叶绿素，叶片由绿色变成黄白色' },
  { re: /([a-zA-Z])(、|,|和)([a-zA-Z]).{0,8}(区域|处).{0,8}(形成|构成).{0,6}(对照)/,
    truth: true, why: '两个区域除一个变量外其他条件相同，构成一组对照实验' },

  /* ── 实验结论的表述 ── */
  { re: /(证明|说明|表明).{0,20}(光合作用).{0,16}(场所|部位).{0,10}(是|为).{0,8}叶绿体/,
    truth: true, why: '银边部分没有叶绿体、不变蓝，绿色部分变蓝，说明光合作用的场所是叶绿体' },
  { re: /(变量).{0,10}(是|为).{0,8}(清水|水)/,
    truth: false, why: '氢氧化钠与清水这组对照的变量是「有无二氧化碳」，清水只是对照组的溶剂' },
  { re: /(石灰水|乙实验|乙装置).{0,26}(说明|证明|表明).{0,18}(消耗|需要|吸收).{0,10}(氧气)/,
    truth: false, why: '澄清石灰水变浑浊说明产生了二氧化碳；证明消耗氧气要看蜡烛熄灭' },

  /* ── 呼吸作用实质与场所 ── */
  { re: /(有机物).{0,8}(分解).{0,12}(释放|放出).{0,8}能量/,
    truth: true, why: '呼吸作用的实质是有机物分解，释放能量' },
  { re: /(呼吸作用).{0,12}(主要)?(场所|部位).{0,8}(是|为).{0,8}线粒体/,
    truth: true, why: '呼吸作用的主要场所是线粒体' },
  { re: /(光合作用).{0,12}(场所|部位).{0,8}(是|为).{0,8}叶绿体/,
    truth: true, why: '光合作用的场所是叶绿体' },
  { re: /(光能).{0,10}(转变成|转化为|转变成|变成).{0,10}(化学能)/,
    truth: true, why: '光合作用把光能转变成化学能，储存在有机物中' },
  { re: /(降低|减少|减小).{0,12}(氧).{0,20}(抑制).{0,12}(呼吸作用)/,
    truth: true, why: '降低氧浓度能抑制呼吸作用，减少有机物消耗，延长保存时间' },

  { re: /(光合作用).{0,12}(为|给|向).{0,10}(呼吸作用).{0,12}(提供|提供).{0,12}(有机物|氧气)/,
    truth: true, why: '光合作用为呼吸作用提供有机物和氧气，呼吸作用为光合作用提供二氧化碳和水，两者相互依存' },
  { re: /(呼吸作用).{0,12}(为|给|向).{0,10}(光合作用).{0,12}(提供).{0,12}(二氧化碳|水)/,
    truth: true, why: '呼吸作用为光合作用提供二氧化碳和水' },

  /* ── 卧室绿植 ── */
  { re: /(卧室).{0,24}(摆放|放置|放).{0,12}(多盆|很多|大量|绿色植物).{0,20}(有利于|有益于|有益健康|对身体好)/,
    truth: false, why: '夜间植物只进行呼吸作用，与人争夺氧气、增加二氧化碳，卧室摆放多盆不利于健康' },

  /* ═══ 六、卧室绿植 / 昼夜 ═══ */

  { re: /(卧室|居室|室内).{0,20}(摆放|放置).{0,10}(多盆|大量).{0,10}(绿色植物).{0,20}(科学|合理)/,
    truth: false, why: '夜间植物不能进行光合作用，只进行呼吸作用，会与人争夺氧气、增加二氧化碳浓度，所以在卧室摆多盆绿植不科学' },
  { re: /(夜间|晚上).{0,20}(植物).{0,20}(只|仅).{0,10}(进行).{0,10}(呼吸作用)/,
    truth: true, why: '夜间没有光，植物不能进行光合作用，只进行呼吸作用' },

  /* ═══ 七、光照强度与产量（有最适，不是越多越好） ═══ */

  { re: /(光照).{0,10}(越).{0,6}(充分|强).{0,20}(光合作用强度).{0,10}(越).{0,6}(大)/,
    truth: null, why: '光合作用强度随光照增强先升后降，存在最适光照；「越充分越大」只在最适点之前成立' },
  { re: /(影响).{0,10}(产量).{0,10}(的).{0,6}(只有|仅有).{0,10}(光照)/,
    truth: false, why: '影响产量的因素是多方面的，除光照强度外，还有二氧化碳浓度、温度、水、无机盐等' },
  { re: /(适当遮阴|适度遮阴).{0,20}(提高).{0,10}(产量)/,
    truth: null, why: '适当遮阴能否提高产量取决于作物耐阴性和当地光照强度，需要看具体数据' },

  /* ═══ 八、光合与呼吸的关系 ═══ */

  { re: /(光合作用).{0,20}(呼吸作用).{0,20}(相互依存|相互联系|互相依存)/,
    truth: true, why: '光合作用为呼吸作用提供有机物和氧气，呼吸作用为光合作用提供二氧化碳和水，两者相互依存' },
  { re: /(光合作用).{0,20}(和|与).{0,10}(呼吸作用).{0,20}(没有|毫无).{0,10}(关系|联系)/,
    truth: false, why: '光合作用和呼吸作用相互依存，有密切的联系' },
  { re: /(光合作用).{0,16}(储存|贮藏).{0,8}能量.{0,20}(呼吸作用).{0,16}(释放).{0,8}能量/,
    truth: true, why: '光合作用储存能量，呼吸作用释放能量' },
];

/* 陈述判定主函数。 */
import { bioCalc } from './bio_calc.mjs';

export function judgeStatement(text, stem = '') {
  const s = String(text).replace(/\s/g, '');
  for (const r of RULES) {
    const m = s.match(r.re);
    if (!m) continue;
    /* onlyIf 是语境闸门：返回 false 说明这条规则在当前题干下不适用，跳过 */
    if (r.onlyIf && !r.onlyIf(stem, s)) continue;
    if (r.truth === null) return { truth: null, hit: m[0], why: r.why };
    return { truth: r.truth, hit: m[0], why: r.why };
  }
  return null;
}

/* ─────────────────────────────────────────────────────────────
   主入口
   ───────────────────────────────────────────────────────────── */
export function solvePhotosyn(q) {
  const type = q.type;
  const opts = (q.opts || []).map(String);
  const chain = [];
  const stem = String(q.stem || '');

  /* ── 光合作用的原料 / 条件 / 场所 / 产物 ── */
  if (type === 'photoRole') {
    const role = q.role || (/原料/.test(stem) ? '原料' : /条件/.test(stem) ? '条件'
      : /场所|部位/.test(stem) ? '场所' : /产物/.test(stem) ? '产物' : /实质/.test(stem) ? '实质' : '');
    const v = photoRole(role);
    if (!v) return { ans: null, chain: ['题干没指明要问光合作用的哪一项（原料/条件/场所/产物）'] };
    chain.push(`光合作用：二氧化碳 + 水 —光能/叶绿体→ 有机物（储存着能量）+ 氧气`);
    chain.push(`→ ${role}：${v.join('、')}`);
    if (!opts.length) return { ans: v.join('、'), chain };
    const keys = v.map(x => String(x).replace(/（.*?）/g, '').replace(/等/g, ''));
    let p = opts.findIndex(o => keys.some(k => String(o).replace(OPT, '').includes(k)));
    if (p < 0 && role === '场所') p = pickOpt(opts, '叶绿体');
    if (p < 0 && role === '条件') p = pickOpt(opts, '光');
    return finish(opts, p, chain);
  }

  /* ── 呼吸作用的原料 / 场所 / 产物 ── */
  if (type === 'respRole') {
    const role = q.role || (/原料/.test(stem) ? '原料' : /场所|部位/.test(stem) ? '场所'
      : /产物/.test(stem) ? '产物' : /实质/.test(stem) ? '实质' : '');
    const v = respRole(role);
    if (!v) return { ans: null, chain: ['题干没指明要问呼吸作用的哪一项'] };
    chain.push(`呼吸作用：有机物（储存着能量）+ 氧气 —线粒体→ 二氧化碳 + 水 + 能量`);
    chain.push(`→ ${role}：${v.join('、')}`);
    if (!opts.length) return { ans: v.join('、'), chain };
    let p = opts.findIndex(o => v.some(k => String(o).replace(OPT, '').includes(String(k))));
    if (p < 0 && role === '场所') p = pickOpt(opts, '线粒体');
    return finish(opts, p, chain);
  }

  /* ── 绿叶实验：某一步的目的 ── */
  if (type === 'photoExp') {
    const stepKey = q.step || stem;
    const map = [
      { re: /(暗处理|黑暗处|暗处|一昼夜)/, n: 1 },
      { re: /(黑纸片|遮光|遮盖)/, n: 2 },
      { re: /(酒精|脱色|水浴|隔水)/, n: 4 },
      { re: /(碘液|碘酒|染色)/, n: 5 },
      { re: /(漂洗|清水冲)/, n: 5 },
    ];
    const hit = map.find(m => m.re.test(String(stepKey)));
    if (!hit) return { ans: null, chain: ['认不出题干问的是实验的哪一步'] };
    const st = PHOTO_EXP.steps.find(x => x.n === hit.n);
    chain.push(`第 ${st.n} 步：${st.act}`);
    chain.push(`目的：${st.why}`);
    if (!opts.length) return { ans: st.why, chain };
    const KEY = { 1: ['淀粉', '耗尽', '运走', '排除'], 2: ['对照', '变量', '光'], 4: ['叶绿素', '溶解', '黄白色'], 5: ['淀粉', '变蓝', '碘'] }[hit.n];
    const p = opts.findIndex(o => KEY.some(k => String(o).replace(OPT, '').includes(k)));
    return finish(opts, p, chain);
  }

  /* ── 绿叶实验：结果与结论 ── */
  if (type === 'photoExpResult') {
    chain.push(`结果：${PHOTO_EXP.result}`);
    chain.push(`结论：${PHOTO_EXP.conclusion.join('；')}`);
    if (!opts.length) return { ans: PHOTO_EXP.conclusion.join('；'), chain };
    /* 问「能得出什么结论」→ 找淀粉/光；问「现象」→ 找变蓝/不变蓝 */
    if (/现象/.test(stem)) {
      const p = opts.findIndex(o => /见光.{0,10}变蓝|变蓝.{0,10}遮光.{0,10}不变/.test(String(o)));
      return finish(opts, p, chain);
    }
    const p = opts.findIndex(o => /(淀粉).{0,20}(产物)|(光).{0,20}(条件|必需|不可缺少)/.test(String(o)));
    return finish(opts, p, chain);
  }

  /* ── 区域变蓝表（银边天竺葵 / 彩叶草 / 遮光区）── */
  if (type === 'expRegion') {
    const regs = q.regions || [];
    if (!regs.length) return { ans: null, chain: ['没给区域定义（每个区域是否有叶绿体、是否见光）'] };
    const blue = {};
    for (const r of regs) {
      const b = !!(r.chloro && r.light);
      blue[r.name] = b;
      chain.push(`${r.name}：${r.chloro ? '有' : '无'}叶绿体、${r.light ? '见光' : '遮光'} → ${b ? '变蓝' : '不变蓝'}`);
    }
    /* 每个选项：若含区域断言就按表判，否则退到通用规则 */
    const hits = [], unknown = [];
    const askWrong = /(错误|不正确|不相符)/.test(stem);
    for (let i = 0; i < opts.length; i++) {
      const body = opts[i].replace(OPT, '');
      let judged = null, why = '';
      /* 按「，」切段，段内区域名共享同一个「变蓝 / 不变蓝」断言 */
      const segs = body.split(/[，,；;]/);
      let okAll = true, hitAny = false;
      for (const seg of segs) {
        const names = [...seg.matchAll(/[甲乙丙丁]|\b[a-dA-D]\b/g)].map(m => m[0]);
        if (!names.length) continue;
        const neg = /(不|未|没有).{0,4}(变蓝|变成蓝色)|未变蓝/.test(seg);
        const pos = !neg && /(变蓝|变成蓝色)/.test(seg);
        if (!pos && !neg) continue;
        hitAny = true;
        for (const n of names) {
          if (!(n in blue)) { okAll = null; break; }
          const want = pos;
          if (blue[n] !== want) { okAll = false; why = `${n}处实际${blue[n] ? '变蓝' : '不变蓝'}`; }
        }
        if (okAll === null) break;
      }
      if (hitAny && okAll !== null) {
        judged = okAll;
        if (!why) why = '各处颜色与实验结果一致';
      }
      if (judged === null) {
        const r = judgeStatement(body, stem);
        if (!r || r.truth === null) { unknown.push(i); chain.push(`选项 ${'ABCD'[i]}「${body}」→ 判不出`); continue; }
        judged = r.truth; why = r.why;
      }
      chain.push(`选项 ${'ABCD'[i]}「${body}」→ ${judged ? '真' : '假'}（${why}）`);
      if (judged === !askWrong) hits.push(i);
    }
    if (unknown.length) return { ans: null, chain: [...chain, `${unknown.length} 个选项判不出`] };
    if (hits.length === 1) return finish(opts, hits[0], chain);
    return { ans: null, chain: [...chain, `${hits.length} 个选项符合`] };
  }

  /* ── 这个实验能验证什么 / 不能验证什么 ── */
  if (type === 'expScope') {
    /* scope 是这个实验能验证的因子集合；银边实验只能验证光、叶绿体、淀粉 */
    const scope = q.scope || ['光', '叶绿体', '淀粉'];
    chain.push(`本实验能验证的因子：${scope.join('、')}`);
    const FACTOR = [
      { re: /(光).{0,12}(条件|必需|不可缺少)/, k: '光' },
      { re: /(叶绿体).{0,12}(场所|部位)/, k: '叶绿体' },
      { re: /(淀粉).{0,12}(产物)/, k: '淀粉' },
      { re: /(二氧化碳).{0,12}(原料)/, k: '二氧化碳' },
      { re: /(氧气).{0,12}(产物)/, k: '氧气' },
      { re: /(水).{0,10}(原料)/, k: '水' },
    ];
    const askCannot = /(不能|无法|不可以).{0,6}(验证|证明)/.test(stem);
    const hits = [];
    for (let i = 0; i < opts.length; i++) {
      const body = opts[i].replace(OPT, '');
      const f = FACTOR.find(x => x.re.test(body));
      if (!f) { chain.push(`选项 ${'ABCD'[i]}「${body}」→ 认不出涉及的因子`); continue; }
      const can = scope.includes(f.k);
      chain.push(`选项 ${'ABCD'[i]}「${body}」→ 涉及${f.k}，${can ? '本实验能验证' : '本实验不能验证'}`);
      if (can === !askCannot) hits.push(i);
    }
    if (hits.length === 1) return finish(opts, hits[0], chain);
    return { ans: null, chain: [...chain, `${hits.length} 个选项符合`] };
  }

  /* ── 光合作用发现史与证据实验 ── */
  if (type === 'photoEvid') {
    if (/普利斯特利/.test(stem)) {
      PHOTO_EVID.priestley.cases.forEach(c => chain.push(`${c.setup} → ${c.result}`));
      chain.push(`结论：${PHOTO_EVID.priestley.conclusion}`);
      if (!opts.length) return { ans: PHOTO_EVID.priestley.conclusion, chain };
      const p = opts.findIndex(o => /(更新|净化|污浊|更新空气)/.test(String(o)));
      return finish(opts, p, chain);
    }
    if (/氢氧化钠|二氧化碳.{0,10}(原料|必需)/.test(stem)) {
      chain.push(PHOTO_EVID.naoh.key);
      chain.push(PHOTO_EVID.naoh.design);
      chain.push(`结论：二氧化碳是光合作用必需的原料`);
      if (!opts.length) return { ans: '二氧化碳', chain };
      const p = opts.findIndex(o => /二氧化碳/.test(String(o).replace(OPT, '')));
      return finish(opts, p, chain);
    }
    if (/金鱼藻|卫生香|助燃|气泡/.test(stem)) {
      chain.push(PHOTO_EVID.elodea.result);
      chain.push(`原因：${PHOTO_EVID.elodea.why}`);
      chain.push(`结论：${PHOTO_EVID.elodea.conclusion}`);
      if (!opts.length) return { ans: '氧气', chain };
      const p = opts.findIndex(o => /氧气|助燃/.test(String(o)));
      return finish(opts, p, chain);
    }
    return { ans: null, chain: [...chain, '认不出是哪个证据实验'] };
  }

  /* ── 光照强度与气泡数 ── */
  if (type === 'bubbleTrend') {
    if (q.distances && q.bubbles) {
      const r = bubbleTrend(q.distances, q.bubbles);
      chain.push(`数据：${q.distances.map((d, i) => `${d}cm→${q.bubbles[i]}个`).join('，')}`);
      chain.push(`趋势：${r.trend}`);
      chain.push(`结论：${r.conclusion}`);
      if (!opts.length) return { ans: r.conclusion, chain };
    } else {
      chain.push(LIGHT_BUBBLE.rule);
      chain.push(`结论：${LIGHT_BUBBLE.conclusion}`);
      if (!opts.length) return { ans: LIGHT_BUBBLE.conclusion, chain };
    }
    const p = opts.findIndex(o => /光照.{0,12}(强度).{0,16}(影响|有关)|距离.{0,10}(越近).{0,10}(越多)/.test(String(o)));
    return finish(opts, p, chain);
  }

  /* ── 叶圆片称重：2 小时光合制造量 ── */
  if (type === 'photoCalc') {
    /* 三步取片：a 暗处理24h后；b 光照2h后；c 再黑暗2h后
       设光合制造 x，呼吸消耗 r（每 2 小时相同）
       b = a + x - r
       c = b - r  ⇒  r = b - c
       x = b - a + r = b - a + b - c = 2b - c - a */
    const a = Number(q.a), b = Number(q.b), c = Number(q.c);
    if (Number.isFinite(a) && Number.isFinite(b) && Number.isFinite(c)) {
      /* 算式交给数学层求值，solver 不自己乘减 */
      const xStr = bioCalc('2*b-c-a', { a, b, c });
      chain.push('叶圆片①（a）是暗处理后的初始重量，不含新合成的有机物');
      chain.push('叶圆片②（b）= a + 2h光合制造量 − 2h呼吸消耗量');
      chain.push('叶圆片③（c）= b − 2h呼吸消耗量 ⇒ 2h呼吸消耗量 = b − c');
      chain.push(`2h光合制造量 = b − a + (b − c) = 2b − c − a = ${xStr}`);
      if (!opts.length) return { ans: '2b-c-a', chain };
      /* 选项常写成表达式（2b-c-a）而不是数值，两种形态都要认 */
      const norm = t => String(t).replace(OPT, '').replace(/\s/g, '').replace(/×/g, '*').toLowerCase();
      const SYM = '2b-c-a';
      const p = opts.findIndex(o => {
        const b0 = norm(o);
        return b0 === norm(SYM) || b0 === xStr;
      });
      return finish(opts, p, chain);
    }
    return { ans: null, chain: [...chain, '没给 a/b/c 三个重量，算不了'] };
  }

  /* ── 呼吸作用实验 ── */
  if (type === 'respExp') {
    const which = /温度|暖水瓶|温度计/.test(stem) ? 'thermo'
      : /石灰水|浑浊/.test(stem) ? 'lime'
      : /蜡烛|燃烧/.test(stem) ? 'candle' : null;
    if (!which) return { ans: null, chain: ['认不出是呼吸作用的哪个实验'] };
    const e = RESP_EXP[which];
    chain.push(`${e.name}：${e.setup}`);
    chain.push(`现象：${e.result}`);
    chain.push(`原因：${e.why}`);
    if (!opts.length) return { ans: e.why, chain };
    const KEY = { thermo: ['能量', '热能', '温度'], lime: ['二氧化碳', '石灰水'], candle: ['氧气', '氧'] }[which];
    const p = opts.findIndex(o => KEY.some(k => String(o).replace(OPT, '').includes(k)));
    return finish(opts, p, chain);
  }

  /* ── 哪些材料能进行呼吸作用（活细胞判定） ── */
  if (type === 'respMaterial') {
    chain.push('呼吸作用只发生在活细胞中，死细胞不能进行呼吸作用');
    const DEAD = /^(大米|煮熟的|沸水烫过|烘干|晒干的|干种子)/;
    const ok = [], dead = [], unknown = [];
    for (let i = 0; i < opts.length; i++) {
      const body = opts[i].replace(OPT, '').replace(/[①②③④⑤⑥]/g, '').trim();
      if (/大米|煮熟|沸水|烘干|晒干|死亡/.test(body)) { dead.push(i); chain.push(`「${body}」→ 死细胞，不能呼吸`); }
      else if (body) { ok.push(i); chain.push(`「${body}」→ 活细胞，能呼吸`); }
      else unknown.push(i);
    }
    /* 选项是组合（①②③）时按分条判 */
    if (unknown.length || !ok.length) {
      const items = [...stem.matchAll(/[①②③④⑤⑥]\s*([^①②③④⑤⑥]+)/g)].map(m => m[1].trim());
      if (items.length) {
        chain.length = 1;
        const alive = items.map(t => !/大米|煮熟|沸水|烘干|晒干|死亡/.test(t));
        items.forEach((t, i) => chain.push(`第 ${i + 1} 条「${t}」→ ${alive[i] ? '活细胞，能呼吸' : '死细胞，不能呼吸'}`));
        const p = opts.findIndex(o => {
          const nums = [...String(o).replace(OPT, '').matchAll(/[①②③④⑤⑥]/g)].map(m => '①②③④⑤⑥'.indexOf(m[0]));
          return nums.length && nums.every(n => alive[n]);
        });
        return finish(opts, p, chain);
      }
    }
    if (ok.length === 1) return finish(opts, ok[0], chain);
    return { ans: null, chain: [...chain, '选项不是材料名，也找不到分条'] };
  }

  /* ── 呼吸作用的应用措施 ── */
  if (type === 'respApp') {
    chain.push(`促进：${RESP_APP.promote.cases.join('、')} —— ${RESP_APP.promote.why}`);
    chain.push(`抑制：贮藏粮食保持干燥和低温；贮藏水果蔬菜降低温度或氧浓度 —— ${RESP_APP.inhibit.why}`);
    if (!opts.length) return { ans: '促进：松土、排水；抑制：低温干燥低氧', chain };
    const askPromote = /(促进|增强|保证|有利).{0,12}(呼吸)/.test(stem);
    const askInhibit = /(抑制|减弱|降低|减少).{0,12}(呼吸)/.test(stem);
    if (askPromote) {
      const p = opts.findIndex(o => /(松土|排涝|排水|通风)/.test(String(o)));
      if (p >= 0) return finish(opts, p, chain);
    }
    if (askInhibit) {
      const p = opts.findIndex(o => /(低温|干燥|低氧|充入氮气|充入二氧化碳)/.test(String(o)));
      if (p >= 0) return finish(opts, p, chain);
    }
    /* 问「抑制什么」→ 呼吸作用；问「温度怎么变」→ 降低 */
    if (/抑制\s*(（|\()\s*(）|\))/.test(stem) || /主要是为了抑制/.test(stem)) {
      const q1 = opts.findIndex(o => /呼吸作用/.test(String(o)));
      if (q1 >= 0) { chain.push('降低氧含量、低温、干燥都是为了让呼吸作用变弱'); return finish(opts, q1, chain); }
    }
    if (/温度/.test(stem) && /(抑制|减弱|降低).{0,6}呼吸作用/.test(stem)) {
      const q2 = opts.findIndex(o => /^(降低|下降|降温)/.test(String(o).replace(OPT, '').trim()));
      if (q2 >= 0) { chain.push('低温能抑制呼吸作用，减少有机物消耗，有利于积累有机物'); return finish(opts, q2, chain); }
    }
    const p = opts.findIndex(o => /(低温|干燥|低氧|松土|排水|通风)/.test(String(o)));
    return finish(opts, p, chain);
  }

  /* ── 光合 vs 呼吸 对比 ── */
  if (type === 'compare') {
    const ALIAS = { 场所: '部位', 地点: '部位', 位置: '部位' };
    const raw = q.dim || (COMPARE.dims.find(d => stem.includes(d)) || '');
    const dim = ALIAS[raw] || raw;
    const c = compareDim(dim);
    chain.push('光合作用：二氧化碳 + 水 —光能/叶绿体→ 有机物（储存着能量）+ 氧气');
    chain.push('呼吸作用：有机物（储存着能量）+ 氧气 —线粒体→ 二氧化碳 + 水 + 能量');
    if (c) {
      const fmt = v => Array.isArray(v) ? v.join('、') : v;
      chain.push(`对比「${c.dim}」：光合=${fmt(c.photo)}；呼吸=${fmt(c.resp)}`);
      if (!opts.length) return { ans: `光合：${fmt(c.photo)}；呼吸：${fmt(c.resp)}`, chain };
      const p = opts.findIndex(o => String(o).replace(OPT, '').includes(String(fmt(c.photo))));
      return finish(opts, p, chain);
    }
    chain.push(`联系：${COMPARE.link}`);
    if (!opts.length) return { ans: COMPARE.link, chain };
    const p = opts.findIndex(o => /(相互依存|互相依存|提供有机物|提供二氧化碳)/.test(String(o)));
    return finish(opts, p, chain);
  }

  /* ── 碳—氧平衡 ── */
  if (type === 'carbonBalance') {
    chain.push(`碳—氧平衡：${CARBON_BALANCE.def}`);
    CARBON_BALANCE.consume.forEach(x => chain.push(`消耗氧、排放二氧化碳：${x.who}`));
    CARBON_BALANCE.produce.forEach(x => chain.push(`消耗二氧化碳、排放氧气：${x.who}`));
    chain.push(`作用：${CARBON_BALANCE.role}`);
    if (!opts.length) return { ans: CARBON_BALANCE.role, chain };
    /* 问「什么维持平衡」→ 光合作用；问「措施」→ 植树造林/减少排放 */
    if (/措施|做法|怎么办|如何/.test(stem)) {
      const p = opts.findIndex(o => /(植树造林|保护森林|减少.{0,6}排放|低碳)/.test(String(o)));
      return finish(opts, p, chain);
    }
    if (/温室效应|气候|二氧化碳浓度/.test(stem)) {
      const p = opts.findIndex(o => /(温室效应|二氧化碳)/.test(String(o)));
      return finish(opts, p, chain);
    }
    const p = opts.findIndex(o => /(光合作用)/.test(String(o)));
    return finish(opts, p, chain);
  }

  /* ── 卧室绿植 ── */
  if (type === 'bedroom') {
    chain.push(`问题：${BEDROOM.question}`);
    chain.push(`答案：${BEDROOM.answer}`);
    chain.push(`原因：${BEDROOM.why}`);
    if (!opts.length) return { ans: BEDROOM.answer, chain };
    const p = opts.findIndex(o => /(不科学|不合理|不赞同)/.test(String(o)));
    return finish(opts, p, chain);
  }

  /* ── 甜瓜含糖量推理 ── */
  if (type === 'sweetMelon') {
    SWEET_MELON.steps.forEach((x, i) => chain.push(`${i + 1}. ${x}`));
    chain.push(`结论：${SWEET_MELON.conclusion}`);
    if (!opts.length) return { ans: SWEET_MELON.conclusion, chain };
    const p = opts.findIndex(o => /(夜间|晚上).{0,16}(温度低|低温).{0,20}(呼吸).{0,10}(弱|少)|昼夜温差大/.test(String(o)));
    return finish(opts, p, chain);
  }

  /* ── 合理密植 ── */
  if (type === 'density') {
    chain.push(`过稀：${DENSITY.tooSparse}`);
    chain.push(`过密：${DENSITY.tooDense}`);
    chain.push(`正解：${DENSITY.right} —— ${DENSITY.goal}`);
    if (!opts.length) return { ans: DENSITY.right, chain };
    const p = opts.findIndex(o => /(合理密植)/.test(String(o)));
    return finish(opts, p, chain);
  }

  /* ── 有机物用途 ── */
  if (type === 'organicUse') {
    chain.push(`构建：${ORGANIC_USE.build.whole}`);
    ORGANIC_USE.build.cell.forEach(c => chain.push(`· ${c.part} 的主要成分 ${c.main} 是有机物`));
    chain.push(`供能：${ORGANIC_USE.energy.how}`);
    chain.push(`养育其他生物：${ORGANIC_USE.feed.role}`);
    if (!opts.length) return { ans: ORGANIC_USE.build.whole, chain };
    const p = opts.findIndex(o => /(构建|组成|组成成分|有机物)/.test(String(o)));
    return finish(opts, p, chain);
  }

  /* ── 判断题 ── */
  if (type === 'judge') {
    const r = judgeStatement(stem, stem);
    if (!r) return { ans: null, chain: ['没有规则能判这条陈述'] };
    if (r.truth === null) return { ans: null, chain: [`命中「${r.hit}」但需要看具体数据：${r.why}`] };
    chain.push(`命中「${r.hit}」→ ${r.truth ? '正确' : '错误'}：${r.why}`);
    return { ans: r.truth ? '√' : '×', chain };
  }

  /* ── 选正确 / 选错误 ── */
  if (type === 'pickTrue' || type === 'pickFalse') {
    const askWrong = /(错误|不正确|不相符|不符合|不恰当|有误|不合理)/.test(stem);
    const askRight = /(正确的是|正确的一项是)/.test(stem);
    const want = askWrong ? false : (askRight ? true : type === 'pickTrue');
    const hits = [], unknown = [];
    for (let i = 0; i < opts.length; i++) {
      const body = opts[i].replace(OPT, '');
      const r = judgeStatement(body, stem);
      if (!r || r.truth === null) {
        unknown.push(i);
        chain.push(`选项 ${'ABCD'[i]}「${body}」→ 判不出${r ? `（${r.why}）` : ''}`);
        continue;
      }
      chain.push(`选项 ${'ABCD'[i]}「${body}」→ ${r.truth ? '真' : '假'}（${r.why}）`);
      if (r.truth === want) hits.push(i);
    }
    if (unknown.length) return { ans: null, chain: [...chain, `${unknown.length} 个选项判不出，无法唯一定位`] };
    if (hits.length === 1) return finish(opts, hits[0], chain);
    return { ans: null, chain: [...chain, `${hits.length} 个选项符合`] };
  }

  return { ans: null, chain: [`不认识的题型「${type}」`] };
}

export { RULES as PHOTOSYN_RULES };
