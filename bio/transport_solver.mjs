/**
 * bio/transport_solver.mjs —— 第三单元第三章「绿色植物与生物圈的水循环」解法层
 *
 * 这一章几乎所有题都能落回同一条链：
 *   成熟区根毛吸水 → 导管运输 → 气孔散失（蒸腾）→ 运输/降温/增雨
 * 所以判据不写「某题答案」，只写链上每个环节的真伪。
 */

import {
  WATER_ABSORB, VESSEL, LEAF, STOMA, TRANS, WATER_CYCLE, IRRIGATION,
  transRatio, irrigationRank, TRANS_FACTORS,
} from './transport.mjs';
import { toNum } from './bio_calc.mjs';

/* ══════════════════════════════════════════════════════════════════
   陈述规则表
   排序原则：① 否定式 > 肯定式（「没有一个细胞」里的「一个细胞」会被宽规则抓到）
             ② 明确主语 > 语境依赖 > 通用
   ══════════════════════════════════════════════════════════════════ */

const RULES = [
  /* ── 导管 ── */
  { re: /(导管).{0,12}(是|由).{0,6}(一|1).{0,2}(个|条).{0,4}细胞.{0,4}(构成|组成)/,
    truth: false, why: '每一根导管都是由许多长形、管状的细胞组成的，不是一个细胞' },
  { re: /(导管).{0,12}(属于|是).{0,6}输导组织/,
    truth: true, why: '导管是水分在茎内的运输结构，属于输导组织' },
  { re: /(导管).{0,40}(没有|不含).{0,10}(细胞质|细胞核)/,
    truth: true, why: '导管细胞没有细胞质和细胞核，上下细胞间的细胞壁已经消失，形成中空的管道' },
  { re: /(根|茎|叶脉).{0,10}(吸收|运输).{0,8}水.{0,10}(通过|靠|由).{0,6}(筛管)/,
    truth: false, why: '运输水分和无机盐的是导管；筛管运输的是有机物' },
  { re: /(无机盐).{0,10}(溶解|溶于).{0,6}水.{0,12}(运输|运送)/,
    truth: true, why: '溶解在水中的无机盐「搭着便车」通过导管被运输到植物体各个部分' },

  /* ── 蒸腾作用定义 ── */
  { re: /(蒸腾).{0,20}(死亡|死的|死去).{0,10}(植物|植物体)/,
    truth: false, why: '蒸腾作用是水分从「活的」植物体表面散失的过程，死细胞不能进行蒸腾' },
  { re: /(蒸腾作用).{0,16}(主要|主要?是).{0,10}(通过|由).{0,6}(叶片|叶)/,
    truth: true, why: '蒸腾作用主要是通过叶片进行的' },
  { re: /(蒸腾作用).{0,20}(只在|仅在|仅仅在).{0,6}(白天|夜间)/,
    truth: false, why: '蒸腾作用白天夜间都能进行，只是夜间气孔缩小或闭合，蒸腾作用减弱' },

  /* ── 蒸腾散失是浪费吗 ── */
  { re: /(蒸腾).{0,24}(浪费|白费|没有意义|无意义)/,
    truth: false, why: '蒸腾作用能拉动水分与无机盐的运输、降低叶片温度、提高大气湿度增加降水，不是浪费' },
  { re: /(吸收|吸入)的?水.{0,16}(全部|都|完全).{0,8}(用于|用于?于).{0,6}(光合作用|生命活动)/,
    truth: false, why: '吸收的水只有一小部分用于光合作用等生命活动，绝大部分通过蒸腾作用散失' },
  { re: /(吸收|吸入)的?水.{0,20}(绝大部分|大部分|绝大多数).{0,12}(通过|经).{0,6}蒸腾.{0,6}散失/,
    truth: true, why: '植物吸收的水分，其余绝大部分通过蒸腾作用散失到环境中' },

  /* ── 气孔分布：上表皮 vs 下表皮 ── */
  { re: /(气孔).{0,16}(主要|大多|多).{0,6}(分布|存在).{0,6}(在)?(上表皮|叶片上表面)/,
    truth: false, why: '气孔主要分布在下表皮，下表皮的气孔比上表皮多' },
  { re: /(气孔).{0,16}(主要|大多|多).{0,6}(分布|存在).{0,6}(在)?(下表皮|叶片下表面)/,
    truth: true, why: '气孔主要分布在下表皮，下表皮的气孔比上表皮多' },

  /* ── 气孔的功能与开闭 ── */
  { re: /(气孔).{0,16}(蒸腾).{0,8}(门户|通道)|(气孔).{0,10}(是).{0,10}(蒸腾作用).{0,6}(的)?(门户)/,
    truth: true, why: '气孔是植物蒸腾作用的「门户」' },
  { re: /(气孔).{0,16}(气体交换).{0,8}(窗口|通道)|(气孔).{0,10}(是).{0,10}(气体交换).{0,6}(的)?(窗口)/,
    truth: true, why: '气孔是气体交换的「窗口」' },
  { re: /(保卫细胞).{0,20}(调节|控制|改变).{0,10}(形状|大小)/,
    truth: true, why: '保卫细胞的形状和大小能够调节，气孔既能张开，又能闭合' },
  { re: /(气孔).{0,16}(不能|无法|不可以).{0,6}(张开|闭合|关闭|调节)/,
    truth: false, why: '气孔既能张开，又能闭合，由保卫细胞调节' },
  { re: /(气孔).{0,16}(由|是).{0,10}(一|1).{0,2}(对|个).{0,6}保卫细胞/,
    truth: true, why: '气孔是由一对半月形的保卫细胞围成的空腔' },
  { re: /(表皮细胞).{0,16}(含|有).{0,6}叶绿体/,
    truth: false, why: '表皮细胞不含叶绿体；含叶绿体的是叶肉细胞和保卫细胞' },

  /* ── 叶片结构 ── */
  { re: /(叶片).{0,12}(由|分为|包括).{0,10}表皮.{0,4}叶肉.{0,4}叶脉/,
    truth: true, why: '叶片由表皮、叶肉与叶脉三部分组成' },
  { re: /(叶脉).{0,16}(有|含|内有).{0,8}(导管|筛管)/,
    truth: true, why: '叶脉内含导管和筛管，运输水分、无机盐和有机物' },
  { re: /(叶肉).{0,16}(含|有).{0,8}叶绿体/,
    truth: true, why: '叶肉细胞含叶绿体，是进行光合作用的主要部位' },

  /* ── 蒸腾作用的意义 ── */
  { re: /(蒸腾).{0,20}(降低|降).{0,8}(叶片)?(表面)?(的)?温度/,
    truth: true, why: '炎热的夏天通过蒸腾作用能降低叶片表面的温度，避免植物因气温过高被灼伤' },
  { re: /(蒸腾).{0,20}(提高|增加|加大).{0,8}(大气)?湿度/,
    truth: true, why: '蒸腾作用能够提高大气湿度，增加降水' },
  { re: /(蒸腾).{0,24}(拉动|促进|推动|提供动力).{0,14}(水分|水和无机盐|无机盐|水)/,
    truth: true, why: '蒸腾作用可以拉动水分与无机盐在体内的运输' },

  /* ── 移栽剪枝叶 ── */
  { re: /(剪去|剪掉|去除|摘除).{0,10}(枝叶|叶片|部分枝叶).{0,20}(降低|减少|减弱).{0,10}(光合作用)/,
    truth: false, why: '剪去大量枝叶是为了降低蒸腾作用，减少水分散失，不是降低光合作用' },
  { re: /(剪去|剪掉|去除|摘除).{0,10}(枝叶|叶片|部分枝叶).{0,20}(降低|减少|减弱).{0,10}(蒸腾)/,
    truth: true, why: '移栽时剪去大量枝叶，可以降低蒸腾作用，减少水分散失，提高成活率' },

  /* ── 运输方向与筛管 ── */
  { re: /(水分|水).{0,18}(通过|靠|由|经).{0,6}筛管.{0,10}(运输|运送)/,
    truth: false, why: '水分和无机盐通过导管运输；筛管运输的是有机物' },
  { re: /(导管).{0,24}(从叶到根|由叶到根|自上而下|从上往下)/,
    truth: false, why: '导管自下而上运输水分和无机盐，方向是从根到叶' },
  { re: /(筛管).{0,24}(自下而上|从下往上|由下向上)/,
    truth: false, why: '筛管自上而下运输有机物；自下而上运输水和无机盐的是导管' },
  { re: /(生漆|有机物|有机养料).{0,24}(自上而下|从上往下).{0,10}(筛管)|(筛管).{0,16}(自上而下|从上往下).{0,10}(生漆|有机物)/,
    truth: true, why: '筛管位于韧皮部，运输有机物，方向自上而下' },

  /* ── 红墨水实验与运输方向 ── */
  { re: /(红墨水|染红|红色).{0,20}(方向).{0,10}(由下向上|自下而上|从下往上)/,
    truth: true, why: '水分和无机盐由导管自下而上运输，所以红墨水由下向上移动' },
  { re: /(红墨水|水分).{0,20}(上升|向上).{0,14}(动力).{0,12}蒸腾/,
    truth: true, why: '蒸腾作用产生的拉力是水分和无机盐向上运输的主要动力' },
  { re: /(叶脉).{0,20}(最先|首先).{0,10}(出现|变).{0,6}(红色|红)/,
    truth: true, why: '叶脉内含导管，与茎中导管相连通，所以最先变红' },
  { re: /(叶柄|叶).{0,16}运输.{0,10}(红墨水|水分).{0,10}(结构).{0,8}(是|为).{0,6}筛管/,
    truth: false, why: '运输水分和无机盐的结构是导管，不是筛管' },
  { re: /(导管).{0,20}(位于|在).{0,8}韧皮部/,
    truth: false, why: '导管位于木质部；韧皮部里的是筛管' },
  { re: /(筛管).{0,20}(位于|在).{0,8}木质部/,
    truth: false, why: '筛管位于韧皮部；木质部里的是导管' },
  { re: /(水分|水).{0,16}(由|从).{0,6}(上|叶).{0,6}(向|到).{0,6}(下|根).{0,10}(运输|运)/,
    truth: false, why: '水分和无机盐由导管自下而上运输，方向是从根到叶' },
  { re: /(有机物).{0,16}(由|靠|通过).{0,6}筛管.{0,12}(自上而下|从上往下|向下)/,
    truth: true, why: '筛管位于韧皮部，运输有机物，方向自上而下' },
  { re: /(导管).{0,20}(运输).{0,10}(物质|除了水分).{0,16}(无机盐)/,
    truth: true, why: '导管除运输水分外，还运输溶解在水中的无机盐' },
  { re: /(蒸腾作用).{0,20}散失.{0,10}(的)?(水分).{0,14}(通过|靠|由).{0,6}导管/,
    truth: true, why: '蒸腾作用散失的水分是经导管运到叶片、再从气孔散失的' },

  /* ── 保卫细胞与气孔开闭的因果 ── */
  { re: /(保卫细胞).{0,24}(形态|形状|吸水|失水).{0,20}(控制|调节|决定|有关).{0,10}(气孔)/,
    truth: true, why: '保卫细胞的形态变化可以控制气孔的开闭：吸水膨胀气孔张开，失水收缩气孔闭合' },
  { re: /(气孔).{0,24}(开闭).{0,16}(与|和).{0,10}(保卫细胞).{0,14}(吸水|失水|有关)/,
    truth: true, why: '气孔的开闭与保卫细胞的吸水和失水有关' },
  { re: /(保卫细胞).{0,12}(吸水).{0,12}(气孔).{0,8}(张开|打开)/,
    truth: true, why: '保卫细胞吸水膨胀时，气孔张开' },
  { re: /(保卫细胞).{0,12}(失水).{0,12}(气孔).{0,8}(闭合|关闭)/,
    truth: true, why: '保卫细胞失水收缩时，气孔闭合' },
  { re: /(控制|调节).{0,10}(保卫细胞).{0,14}(形状|大小)/,
    truth: true, why: '植物通过控制保卫细胞的形状和大小，控制气体和水分的进出' },

  /* ── 叶片各结构的对应 ── */
  { re: /(表皮细胞).{0,20}(排列紧密).{0,20}(保护)/,
    truth: true, why: '表皮细胞排列紧密，可保护叶片内部结构' },
  { re: /(叶肉细胞).{0,20}(含|有).{0,12}叶绿体/,
    truth: true, why: '叶肉细胞内含大量叶绿体，是光合作用的主要场所' },

  /* ── 蒸腾作用的总体意义（判断题常见） ── */
  { re: /(蒸腾).{0,24}(散失).{0,12}(大量|很多).{0,10}(水分).{0,20}(有意义|重要|不是浪费|有利)/,
    truth: true, why: '蒸腾作用散失大量水分，但能拉动运输、降低温度、增加降水，对植物体有重要意义' },
  { re: /(带叶|叶片).{0,20}(温暖|光照|阳光下).{0,20}(增强|促进|加快).{0,8}(光合作用)/,
    truth: false, why: '带叶枝条放在温暖处是为了增强蒸腾作用，不是增强光合作用' },

  /* ── 农业生产措施 ── */
  { re: /(排涝|松土).{0,20}(促进|有利).{0,10}(根).{0,10}(呼吸)/,
    truth: true, why: '排涝、松土能增加土壤中的氧气，促进根的呼吸作用' },

  /* ── 反序：叶脉最先变红 ── */
  { re: /(最先|首先).{0,10}(出现|变).{0,6}(红色|红).{0,10}(是|为).{0,6}(叶脉|叶柄|茎)/,
    truth: true, why: '叶脉内含导管，与茎中导管相连通，所以最先变红' },
  /* ── 叶脉的功能合述 ── */
  { re: /(叶脉).{0,20}(导管).{0,20}(运输).{0,10}(水分|水和无机盐).{0,24}(筛管).{0,16}(运输).{0,10}(有机物)/,
    truth: true, why: '叶脉中的导管运输水分和无机盐，筛管运输有机物' },
  /* ── 导管由「许多」细胞组成，不是「一个」 ── */
  { re: /(导管).{0,20}(一个|单个|单一).{0,10}(长形|管状|细胞)/,
    truth: false, why: '每一根导管都是由许多长形、管状的细胞组成的，不是一个细胞' },
  /* ── 带叶枝条放温暖处 → 增强蒸腾 ── */
  { re: /(带叶|叶片).{0,24}(温暖|光照|阳光下).{0,24}(增强|促进|加快).{0,8}(蒸腾)/,
    truth: true, why: '带叶枝条放在温暖、有光的地方，蒸腾作用更强，实验现象更明显' },
  /* ── 装置重量减少 → 蒸腾散失水分 ── */
  { re: /(装置|量筒|整个装置).{0,24}(重量|质量).{0,14}(减少|下降|减轻).{0,24}(蒸腾)/,
    truth: true, why: '装置重量减少的主要原因是植物通过蒸腾作用散失了大量水分' },

  /* ── 「方向+结构」短语（生漆题）：方向在前、结构在后 ── */
  { re: /^(自上而下|从上往下|由上向下)\s*(筛管|韧皮部)/,
    truth: true, why: '有机物由筛管自上而下运输，生漆是有机物' },
  { re: /^(自上而下|从上往下|由上向下)\s*(导管|木质部)/,
    truth: false, why: '导管运输水分和无机盐，方向自下而上，不会自上而下' },
  { re: /^(自下而上|从下往上|由下向上)\s*(导管|木质部)/,
    truth: true, why: '水分和无机盐由导管自下而上运输' },
  { re: /^(自下而上|从下往上|由下向上)\s*(筛管|韧皮部)/,
    truth: false, why: '筛管运输有机物，方向自上而下，不是自下而上' },

  /* ── 气孔开闭的时间 ── */
  { re: /(气孔).{0,20}(只在|仅在|仅仅在).{0,8}(白天|夜晚|夜间)/,
    truth: false, why: '气孔白天张开、夜间缩小或闭合，但并非「只在」某一个时段才开闭' },
  { re: /(上表皮).{0,14}气孔.{0,14}(远)?多于.{0,8}下表皮|(上表皮).{0,12}气孔.{0,10}(数量).{0,8}(远)?(多|大)于/,
    truth: false, why: '气孔主要分布在下表皮，下表皮的气孔比上表皮多' },

  /* ── 蒸腾作用在农业生产中的应用 ── */
  { re: /(遮阳网|遮阴|遮光|覆盖).{0,18}(降低|减弱|减少).{0,8}蒸腾/,
    truth: true, why: '遮阳能减弱光照、降低叶温，从而降低蒸腾作用' },
  { re: /(喷洒|喷).{0,8}水雾.{0,20}(降低|减少|减弱).{0,8}蒸腾/,
    truth: true, why: '向植物周围喷水雾能提高空气湿度，降低蒸腾作用' },
  { re: /(通风).{0,18}(降低|减弱|减少).{0,8}蒸腾/,
    truth: false, why: '通风会加快空气流动，使蒸腾作用增强，不能降低蒸腾' },
  { re: /(阴天|傍晚).{0,16}(移栽|移植).{0,16}(降低|减少|减弱).{0,8}蒸腾|(移栽|移植).{0,20}(阴天|傍晚).{0,16}(降低|减少).{0,8}蒸腾/,
    truth: true, why: '阴天或傍晚光照弱、温度低，蒸腾作用弱，此时移栽有利于成活' },
  { re: /(大棚|温室|塑料棚).{0,20}(通风).{0,20}(增加|提高|增大).{0,8}(氧气|O2|氧的浓度)/,
    truth: false, why: '大棚通风是为了补充二氧化碳（光合作用原料），不是增加氧气浓度' },
  { re: /(大棚|温室|塑料棚).{0,20}(通风).{0,20}(补充|增加|提高).{0,8}(二氧化碳|CO2)/,
    truth: true, why: '通风能补充大棚内被光合作用消耗的二氧化碳，提高光合作用强度' },
  { re: /(合理密植).{0,20}(光照|光能利用率)/,
    truth: true, why: '合理密植能使叶片互不遮挡，充分接受光照，提高光能利用率' },

  /* ── 蒸腾作用作为现象的解释 ── */
  { re: /(树林|森林|林地).{0,24}(湿度).{0,10}(高于|大于|比.{0,6}高)/,
    truth: true, why: '树林中植物蒸腾作用散失大量水分，使空气湿度高于裸地' },
  { re: /(树林|森林|林地).{0,24}(温度).{0,10}(低于|小于|比.{0,6}低)/,
    truth: true, why: '蒸腾作用能降低叶片及周围环境温度，所以树林温度低于裸地' },
  { re: /(装置|量筒|整个装置).{0,24}(重量|质量).{0,14}(减少|下降).{0,20}(蒸腾|散失水分)/,
    truth: true, why: '装置重量减少的主要原因是植物通过蒸腾作用散失了大量水分' },
  { re: /(带叶|叶片).{0,20}(温暖|光照|阳光下).{0,20}(增强|促进|加快).{0,8}蒸腾/,
    truth: true, why: '带叶枝条放在温暖、有光的地方，蒸腾作用更强，实验现象更明显' },

  /* ── 水循环 ── */
  { re: /(绿色植物).{0,24}(全部|都|完全).{0,12}(转化|变成|变为).{0,10}(大气水|水蒸气)/,
    truth: false, why: '绿色植物只参与水循环的环节，不能把地下水「全部」转化为大气水' },
  { re: /(蒸腾作用).{0,20}散失.{0,8}(的)?(水分).{0,14}(占|是).{0,14}(吸收).{0,8}(的)?(绝大部|大部分|绝大部分)/,
    truth: true, why: '植物吸收的水分只有一小部分用于生命活动，绝大部分通过蒸腾作用散失' },
  { re: /(根系|根).{0,20}(固定|抓住|牢牢抓).{0,10}(土壤)/,
    truth: true, why: '植物的根系能固定土壤，减少水土流失' },
  /* ── 水循环 ── */
  { re: /(森林).{0,20}(保持|涵养).{0,6}(水土|水源)|(森林).{0,16}(绿色).{0,4}(水库)/,
    truth: true, why: '茎叶承接雨水减缓冲刷，枯枝落叶吸纳雨水补充地下水，一片森林就是一座绿色的水库' },
  { re: /(枯枝落叶).{0,20}(吸纳|吸收|涵蓄).{0,10}雨水/,
    truth: true, why: '枯枝落叶像厚厚的海绵，能够吸纳大量的雨水，使雨水更多地渗入地下' },

  /* ── 节水灌溉 ── */
  { re: /(滴灌).{0,20}(节水|省水).{0,16}(产量|增产|根系)/,
    truth: true, why: '滴灌不仅节水，还能为农作物根系创造良好的生活环境，提高农作物产量' },
  { re: /(大水漫灌|畦灌).{0,20}(最|更).{0,6}(节水|省水)/,
    truth: false, why: '畦灌、喷灌、滴灌用水比例约为 10∶5∶3，滴灌最节水，大水漫灌最费水' },
];

/**
 * 判断一条陈述的真伪。
 * @param {string} s 陈述
 * @param {string} [stem] 题干（补语境用）
 */
export function judgeTransportStatement(s, stem) {
  const str = String(s || '');
  for (const r of RULES) {
    const m = str.match(r.re);
    if (!m) continue;
    if (r.onlyIf && !r.onlyIf(String(stem || ''), str)) continue;
    return { truth: r.truth, hit: m[0], why: r.why };
  }
  return null;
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

export function solveTransport(q) {
  const type = q.type;
  const opts = (q.opts || []).map(String);
  const chain = [];

  /* ── 吸收部位 ── */
  if (type === 'waterAbsorb') {
    chain.push(`根吸收水分的主要部位是${WATER_ABSORB.part}`);
    chain.push(WATER_ABSORB.reason);
    if (!opts.length) return { ans: WATER_ABSORB.part, chain };
    return finish(opts, pickOpt(opts, '成熟区'), chain);
  }

  /* ── 导管 ── */
  if (type === 'vessel') {
    const ask = String(q.stem || '');
    if (/组成|构成|细胞/.test(ask)) {
      chain.push(`导管由${VESSEL.compose}组成`);
      VESSEL.features.forEach(f => chain.push(`· ${f}`));
      if (!opts.length) return { ans: VESSEL.compose, chain };
      return finish(opts, pickOpt(opts, '许多'), chain);
    }
    if (/运输|运(送|输)/.test(ask)) {
      chain.push(`导管运输${VESSEL.carries.join('和')}，属于${VESSEL.tissue}`);
      if (!opts.length) return { ans: VESSEL.carries.join('和'), chain };
      /* 问「什么结构」→ 选导管；问「运输什么物质」→ 选水和无机盐 */
      if (/结构|器官|组织|部位/.test(ask)) return finish(opts, pickOpt(opts, '导管'), chain);
      const p = opts.findIndex(o => /水/.test(o) && /无机盐/.test(o));
      return finish(opts, p, chain);
    }
    chain.push(`导管：${VESSEL.tissue}，运输${VESSEL.carries.join('和')}，分布在${VESSEL.where.join('、')}`);
    if (!opts.length) return { ans: '导管', chain };
    return finish(opts, pickOpt(opts, '导管'), chain);
  }

  /* ── 蒸腾作用定义 / 部位 ── */
  if (type === 'transDef') {
    chain.push(`蒸腾作用：${TRANS.def}`);
    chain.push(`主要器官：${TRANS.organ}`);
    if (!opts.length) return { ans: TRANS.def, chain };
    if (/部位|器官|哪里/.test(String(q.stem || ''))) {
      return finish(opts, pickOpt(opts, '叶'), chain);
    }
    return finish(opts, pickOpt(opts, '水蒸气'), chain);
  }

  /* ── 叶片结构 ── */
  if (type === 'leafStruct') {
    chain.push(`叶片由${LEAF.parts.join('、')}三部分组成`);
    for (const p of LEAF.parts) {
      const d = LEAF.detail[p];
      chain.push(`${p}：${d.功能 || d.特点}`);
    }
    if (!opts.length) return { ans: LEAF.parts.join('、'), chain };
    const p = opts.findIndex(o => LEAF.parts.every(x => String(o).includes(x)));
    if (p >= 0) return finish(opts, p, chain);
    /* 选项是「①②③④」这种组合：把题干里分条的 ①②③④ 逐条判真伪，找全真的那个 */
    const items = [...String(q.stem || '').matchAll(/[①②③④⑤]\s*([^①②③④⑤]+)/g)].map(m => m[1].trim());
    if (!items.length) return { ans: null, chain: [...chain, '选项不是结构名，题干里也没有 ①②③④ 分条'] };
    const ok = [];
    for (let i = 0; i < items.length; i++) {
      const r = judgeTransportStatement(items[i], q.stem);
      chain.push(`第 ${i + 1} 条「${items[i]}」→ ${r ? (r.truth ? '真' : '假') : '判不出'}${r ? `（${r.why}）` : ''}`);
      ok.push(r ? r.truth : null);
    }
    if (ok.some(x => x === null)) return { ans: null, chain: [...chain, '有分条判不出'] };
    const trueIdx = ok.map((v, i) => (v ? i : -1)).filter(i => i >= 0);
    /* 正确选项必须包含全部为真的分条，不能只含前几条 */
    const hit = opts.findIndex(o => {
      const body = o.replace(OPT, '');
      const nums = [...body.matchAll(/[①②③④⑤]/g)].map(m => '①②③④⑤'.indexOf(m[0]));
      return nums.length && nums.every(n => ok[n]) && trueIdx.every(t => nums.includes(t));
    });
    return finish(opts, hit, chain);
  }

  /* ── 气孔 ── */
  if (type === 'stoma') {
    const ask = String(q.stem || '');
    if (/分布|上表皮|下表皮/.test(ask)) {
      chain.push(STOMA.distribute);
      if (!opts.length) return { ans: '下表皮', chain };
      return finish(opts, pickOpt(opts, '下表皮'), chain);
    }
    if (/组成|构成|围成/.test(ask)) {
      chain.push(STOMA.compose);
      if (!opts.length) return { ans: STOMA.compose, chain };
      return finish(opts, pickOpt(opts, '保卫细胞'), chain);
    }
    chain.push(`气孔：${STOMA.compose}`);
    chain.push(`作用：${STOMA.role.join('、')}`);
    chain.push(`分布：${STOMA.distribute}`);
    chain.push(`开闭：${STOMA.control}`);
    if (!opts.length) return { ans: '气孔', chain };
    /* 问「哪个结构」→ 气孔；问「由什么围成」→ 保卫细胞 */
    return finish(opts, pickOpt(opts, '气孔'), chain);
  }

  /* ── 蒸腾作用的意义 ── */
  if (type === 'transWhy') {
    chain.push(`蒸腾作用的三条意义：`);
    TRANS.meanings.forEach(m => chain.push(`· ${m.k}：${m.v}`));
    if (!opts.length) return { ans: TRANS.meanings.map(m => m.k).join('、'), chain };
    /* 问「这种差异主要由什么生理过程造成」→ 蒸腾作用本身 */
    const pz = opts.findIndex(o => /蒸腾/.test(o));
    if (pz >= 0) return finish(opts, pz, chain);
    const key = q.key || '';
    const m = TRANS.meanings.find(x => String(key).includes(x.k) || x.v.includes(String(key)));
    if (m) return finish(opts, pickOpt(opts, m.k === '增雨' ? '降水' : m.k), chain);
    return { ans: null, chain: [...chain, '题干没指明要问哪条意义'] };
  }

  /* ── 水循环 ── */
  if (type === 'waterCycle') {
    WATER_CYCLE.roles.forEach(r => chain.push(`· ${r.k}：${r.v}`));
    chain.push(`结论：${WATER_CYCLE.conclusion}`);
    if (!opts.length) return { ans: WATER_CYCLE.conclusion, chain };
    const p = opts.findIndex(o => /促进.{0,6}(水循环|循环)|参与.{0,6}(水循环|循环)/.test(o));
    if (p >= 0) return finish(opts, p, chain);
    return { ans: null, chain: [...chain, '选项里没有「促进水循环」类表述'] };
  }

  /* ── 蒸腾量占比计算 ── */
  if (type === 'transCalc') {
    const t = q.trans, r = q.rain;
    /* 精确形式优先：1570/1950×100 保留为分数 3140/39，不落小数 */
    const exact = transRatio(t, r);
    if (exact === null) return { ans: null, chain: ['缺蒸腾量或降雨量，算不了'] };
    /* 落地才转小数：选项都是百分数，必须给出可比对的近似值 */
    const approx = toNum(exact);
    chain.push(`蒸腾量 ${t} ÷ 降雨量 ${r} × 100% = ${exact}%`);
    chain.push(`化成百分数约 ${approx.toFixed(1)}%`);
    chain.push('说明这片森林散失的水分有相当大一部分又变成了降水，蒸腾作用参与了当地的水循环');
    if (!opts.length) return { ans: `${exact}%`, chain };
    /* 选项写法五花八门（80.5% / 80.51% / 约 81%），按数值就近匹配 */
    const nums = opts.map(o => {
      const m = String(o).replace(OPT, '').match(/(-?\d+(?:\.\d+)?)\s*%/);
      return m ? Number(m[1]) : NaN;
    });
    let best = -1, bestDiff = Infinity;
    nums.forEach((n, i) => {
      if (!Number.isFinite(n)) return;
      const d = Math.abs(n - approx);
      if (d < bestDiff) { bestDiff = d; best = i; }
    });
    /* 差得太多说明选项里没有这个数，宁可报疑也不硬选 */
    if (best < 0 || bestDiff > 1) return { ans: null, chain: [...chain, '选项里没有接近该数值的百分数'] };
    return finish(opts, best, chain);
  }

  /* ── 灌溉方式比较 ── */
  if (type === 'irrigation') {
    const rank = irrigationRank();
    chain.push(`用水比例：${rank.map(x => `${x.name}${x.water}`).join(' ∶ ')}`);
    chain.push(`最节水的是${IRRIGATION.best}：${IRRIGATION.why}`);
    if (!opts.length) return { ans: IRRIGATION.best, chain };
    if (/最(节水|省水)|用水最少/.test(String(q.stem || ''))) {
      return finish(opts, pickOpt(opts, IRRIGATION.best), chain);
    }
    return finish(opts, pickOpt(opts, IRRIGATION.best), chain);
  }

  /* ── 实验分析：油滴 / A B 液面 ── */
  if (type === 'experiment') {
    const ask = String(q.stem || '');
    /* 先判「问的是油滴的作用」还是「问液面差异」，否则题干里同时出现「油滴」和「液面」时会抢 */
    const askOil = /(油滴).{0,20}(作用|目的|为什么|意义)|(作用|目的|为什么|意义).{0,20}(油滴)/.test(ask);
    if (askOil) {
      chain.push('水面上铺油滴是为了防止量筒中的水直接蒸发，排除水分自然蒸发对实验结果的干扰');
      if (!opts.length) return { ans: '防止水分蒸发', chain };
      return finish(opts, pickOpt(opts, '蒸发'), chain);
    }
    if (/液面|下降|差异/.test(ask)) {
      chain.push('A 枝条保留叶片，蒸腾作用旺盛，散失的水分多；B 枝条摘除叶片，几乎没有蒸腾作用');
      chain.push('所以 A 量筒液面下降明显，B 量筒液面几乎不下降');
      if (!opts.length) return { ans: 'A 下降多，B 几乎不下降', chain };
      return finish(opts, pickOpt(opts, 'A'), chain);
    }
    return { ans: null, chain: ['实验分析题没认出问的是油滴还是液面'] };
  }

  /* ── 移栽成活率：蒸腾越弱越容易活 ── */
  if (type === 'transApply') {
    chain.push('成活率高低取决于蒸腾强弱：蒸腾越弱，水分散失越少，越容易成活');
    const score = [];
    for (let i = 0; i < opts.length; i++) {
      const body = opts[i].replace(OPT, '');
      let sc = 0;
      const why = [];
      if (/去掉部分枝叶|剪去部分枝叶|摘除部分枝叶|去除部分枝叶/.test(body)) { sc += 2; why.push('去部分枝叶↓蒸腾 +2'); }
      if (/枝叶不做处理|保留全部枝叶/.test(body)) { sc -= 2; why.push('枝叶不处理↑蒸腾 -2'); }
      if (/阴天/.test(body)) { sc += 1; why.push('阴天↓蒸腾 +1'); }
      if (/晴天/.test(body)) { sc -= 1; why.push('晴天↑蒸腾 -1'); }
      if (/无风/.test(body)) { sc += 1; why.push('无风↓蒸腾 +1'); }
      if (/有风/.test(body)) { sc -= 1; why.push('有风↑蒸腾 -1'); }
      chain.push(`选项 ${'ABCD'[i]}「${body}」→ 得分 ${sc}（${why.join('，')}）`);
      score.push({ i, sc });
    }
    const best = Math.max(...score.map(x => x.sc));
    const top = score.filter(x => x.sc === best);
    if (top.length === 1) return finish(opts, top[0].i, chain);
    return { ans: null, chain: [...chain, `${top.length} 个选项并列最高分`] };
  }

  /* ── 判断题 ── */  /* ── 判断题 ── */
  if (type === 'judge') {
    const r = judgeTransportStatement(q.stem, q.stem);
    if (!r) return { ans: null, chain: ['没有规则能判这条陈述'] };
    chain.push(`命中「${r.hit}」→ ${r.truth ? '正确' : '错误'}：${r.why}`);
    return { ans: r.truth ? '√' : '×', chain };
  }

  /* ── 「方向 + 结构」短语型选项（生漆、染料类）── */
  const dirOpts = opts.filter(o => /^(自上而下|从上往下|由上向下|自下而上|从下往上|由下向上)\s*/.test(o.replace(OPT, '')));
  if (dirOpts.length >= 2 && dirOpts.length === opts.length) {
    const ask = String(q.stem || '');
    /* 先看题干问的是什么物质：有机物走筛管，水和无机盐走导管 */
    const organic = /(生漆|有机物|有机养料|糖|淀粉|有机物养料)/.test(ask);
    const waterish = /(水分|无机盐|红墨水|染料|矿质)/.test(ask);
    const tissue = organic ? '筛管' : (waterish ? '导管' : null);
    const dir = organic ? '自上而下' : (waterish ? '自下而上' : null);
    if (!tissue) return { ans: null, chain: [...chain, '题干没指明运输的物质，判不出方向'] };
    chain.push(`题干运输的是${organic ? '有机物' : '水分和无机盐'} → ${tissue}，方向${dir}`);
    const p = opts.findIndex(o => {
      const body = o.replace(OPT, '');
      return body.includes(tissue) && new RegExp(dir).test(body);
    });
    return finish(opts, p, chain);
  }

  /* ── 问「主要目的 / 主要原因」+ 名词型选项 ── */
  if (/(主要)?(目的|原因|作用|意义)/.test(String(q.stem || '')) &&
      opts.length && opts.every(o => String(o).replace(OPT, '').length <= 12)) {
    const ask = String(q.stem || '');
    const MAP = [
      { re: /(带叶|叶片).{0,24}(温暖|光照|阳光)|(温暖|光照).{0,24}(带叶|叶片)/, key: '蒸腾', why: '带叶枝条放在温暖处，蒸腾作用更强，实验现象更明显' },
      { re: /(装置|量筒).{0,24}(重量|质量).{0,14}(减少|下降|减轻)/, key: '蒸腾', why: '装置重量减少的主要原因是植物通过蒸腾作用散失了大量水分' },
      { re: /(排涝|松土)/, key: '呼吸', why: '排涝、松土能增加土壤中的氧气，促进根的呼吸作用' },
      { re: /(大棚|温室).{0,16}通风/, key: '光合', why: '大棚通风是为了补充二氧化碳，提高光合作用强度' },
      { re: /(移栽|移种).{0,20}(阴天|傍晚)/, key: '蒸腾', why: '阴天或傍晚光照弱、温度低，蒸腾作用弱，此时移栽有利于成活' },
      { re: /(遮阳|遮阴|遮光)/, key: '蒸腾', why: '遮阳能减弱光照、降低叶温，从而降低蒸腾作用' },
    ];
    for (const m of MAP) {
      if (!m.re.test(ask)) continue;
      const p = opts.findIndex(o => String(o).replace(OPT, '').includes(m.key));
      if (p >= 0) { chain.push(m.why); return finish(opts, p, chain); }
    }
  }

  /* ── 选正确 / 选错误 ── */
  if (type === 'pickTrue' || type === 'pickFalse') {
    /* 题干明说是「水循环的作用」，走 waterCycle，不看 type 标签 */
    if (/水循环/.test(String(q.stem || '')) && /(作用|意义)/.test(String(q.stem || ''))) {
      return solveTransport({ ...q, type: 'waterCycle' });
    }
    /* 方向按题干判：「错误的是」就是找假，不看 type 标签 */
    const askWrong = /(错误|不正确|不相符|不符合|不恰当|有误|不合理)/.test(String(q.stem || ''));
    const askRight = /(正确的是|正确的是（|正确的一项是)/.test(String(q.stem || ''));
    const want = askWrong ? false : (askRight ? true : type === 'pickTrue');
    const hits = [], misses = [], unknown = [];
    for (let i = 0; i < opts.length; i++) {
      const body = opts[i].replace(OPT, '');
      const r = judgeTransportStatement(body, q.stem);
      if (!r) { unknown.push(i); chain.push(`选项 ${'ABCD'[i]}「${body}」→ 判不出`); continue; }
      chain.push(`选项 ${'ABCD'[i]}「${body}」→ ${r.truth ? '真' : '假'}（${r.why}）`);
      (r.truth === want ? hits : misses).push(i);
    }
    if (unknown.length) {
      return { ans: null, chain: [...chain, `${unknown.length} 个选项判不出，无法唯一定位`] };
    }
    if (hits.length === 1) return finish(opts, hits[0], chain);
    return { ans: null, chain: [...chain, `${hits.length} 个选项符合`] };
  }

  return { ans: null, chain: [`不认识的题型「${type}」`] };
}

export { RULES as TRANSPORT_RULES };
