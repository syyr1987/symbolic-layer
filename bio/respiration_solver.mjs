/**
 * bio/respiration_solver.mjs —— 第四单元第三章「人体的呼吸」解法层
 *
 * 两节两套判据：
 *   呼吸道 → 一张「器官 → 结构 → 处理功能」表，考的是「谁提供温暖、谁提供清洁」
 *   肺内交换 → 一条因果链，考的是方向和先后：胸廓扩大 → 肺扩张 → 气压降低 → 吸气
 *
 * 本章三处最要命的方向问题，判据写死：
 *   ① 因果方向：胸廓扩大「导致」吸气，不是吸气「导致」胸廓扩大。
 *   ② 气压方向：吸气时肺内气压「低于」外界，呼气时「高于」外界。
 *   ③ 膈肌方向：收缩 → 膈顶部「下降」；舒张 → 膈顶部「回升」。收缩配下降。
 *
 * 还有一个高频陷阱：气管不是食物和空气的共同通道，咽才是。
 */

import {
  RESP_SYS, AIRWAY_MAP, airwayOf, AIR_TREAT, treatOf,
  PHLEGM, VOICE, LUNG, DIAPHRAGM, BREATH_MOVE, breathPhase,
  ALVEOLUS, GAS_EXCHANGE, GAS_DIFF, gasDiff,
  VITAL_CAPACITY, vitalCapacity, HEALTH, DISEASE, BOOK_JUDGE,
} from './respiration.mjs';
import { bioCalc, toNum } from './bio_calc.mjs';

/* ══════════════════════════════════════════════════════════════════
   陈述规则表
   排序原则：否定式 > 肯定式；明确主语 > 语境依赖；易混对先写错的那个。
   ══════════════════════════════════════════════════════════════════ */

const RULES = [
  /* ══ 〇、否定式（先写，压过后面所有肯定式）══ */

  { re: /(气管|喉|鼻).{0,10}(是).{0,6}(食物|食物和空气).{0,6}(共同|公共).{0,4}(通道)/,
    truth: false, why: '食物和空气的共同通道是咽，不是气管、喉或鼻' },
  { re: /(气管).{0,10}(食物和空气).{0,6}(共同)/,
    truth: false, why: '食物和空气的共同通道是咽，气管只走空气' },

  { re: /(吸气).{0,16}(胸腔容积|胸廓容积|胸腔|胸廓).{0,8}(缩小|减小)/,
    truth: false, why: '吸气时胸廓容积扩大，不是缩小；缩小是呼气' },
  { re: /(吸气).{0,20}(肺内气压|肺内气体压力|气压).{0,10}(高于|大于).{0,6}(外界|大气)/,
    truth: false, why: '吸气时肺内气压低于外界大气压，气体才被压进肺里' },
  { re: /(吸气).{0,20}(肺内气压|肺内气体压力|气压).{0,10}(增大|升高|上升)/,
    truth: false, why: '吸气时肺内气压降低，不是增大；气压增大发生在呼气时' },
  { re: /(呼气).{0,16}(胸腔容积|胸廓容积|胸腔|胸廓).{0,8}(扩大|增大)/,
    truth: false, why: '呼气时胸廓容积缩小，不是扩大；扩大是吸气' },
  { re: /(呼气).{0,20}(肺内气压|肺内气体压力|气压).{0,10}(低于|小于).{0,6}(外界|大气)/,
    truth: false, why: '呼气时肺内气压高于外界大气压，气体才被压出肺' },

  { re: /(膈肌|膈).{0,8}(收缩).{0,14}(膈顶|膈肌顶部|顶部).{0,6}(上升|回升|升高)/,
    truth: false, why: '膈肌收缩时膈顶部下降，胸廓上下径增大；膈顶部上升是膈肌舒张' },
  { re: /(膈肌|膈).{0,8}(舒张).{0,14}(膈顶|膈肌顶部|顶部).{0,6}(下降)/,
    truth: false, why: '膈肌舒张时膈顶部回升，胸廓上下径缩小' },
  { re: /(肋间肌).{0,6}(舒张).{0,16}(胸廓).{0,6}(扩大|增大)/,
    truth: false, why: '肋间肌舒张使肋骨向下向内运动、胸廓缩小；胸廓扩大靠肋间肌收缩' },

  { re: /(去除|拔掉|剪掉|拔除).{0,8}(鼻毛)/,
    truth: false, why: '鼻毛能阻挡空气中的灰尘和细菌，是呼吸道清洁空气的第一道防线，不能去除' },
  { re: /(声带).{0,6}(位于|在).{0,4}(咽)/,
    truth: false, why: '声带位于喉部，不是咽部' },
  { re: /(呼吸道).{0,14}(完全|彻底|就能完全).{0,10}(避免|防止|阻挡).{0,10}(危害|有害)/,
    truth: false, why: '呼吸道对空气的处理能力是有限的，不能完全避免空气中有害物质的危害' },
  { re: /(呼吸道).{0,10}(是|进行).{0,8}(气体交换)/,
    truth: false, why: '呼吸道只是气体进出的通道，气体交换在肺（肺泡）里进行' },

  { re: /(血液).{0,12}(氧|氧气).{0,10}(含量|浓度).{0,16}(比正常人高|高于正常|偏高)/,
    truth: false, why: '尘肺等肺病患者气体交换受阻，血液中氧含量比正常人低，不是高' },
  { re: /(血液).{0,12}(氧|氧气).{0,10}(含量).{0,6}(偏高|升高|增多)/,
    truth: false, why: '肺通气或肺换气受阻时，进入血液的氧减少，血液中氧含量应偏低' },
  { re: /(呼吸).{0,8}(频率).{0,12}(比正常人低|低于正常|降低|减少)/,
    truth: false, why: '呼吸困难时呼吸频率加快以代偿，比正常人高，不是低' },
  { re: /(白细胞).{0,10}(含量|数量).{0,8}(偏低|减少|降低)/,
    truth: false, why: '本题讨论的是气体交换障碍，与白细胞数量无关；炎症时白细胞反而增多' },

  { re: /(吸气).{0,10}(使|导致|引起|使得).{0,8}(胸廓).{0,6}(扩大|增大)/,
    truth: false, why: '是胸廓扩大导致吸气，不是吸气使胸廓扩大；顺序反了' },
  { re: /(肺活量).{0,10}(平均值|取平均)/,
    truth: false, why: '肺活量取三次测量的最大值，不取平均值' },
  { re: /(二氧化碳).{0,10}(减少|降低).{0,10}(呼出|呼出气体)/,
    truth: false, why: '呼出的气体中二氧化碳含量增加，不是减少' },
  { re: /(氧气).{0,10}(增加|增多).{0,10}(呼出|呼出气体)/,
    truth: false, why: '呼出的气体中氧气含量减少，不是增加' },
  { re: /(呼出).{0,16}(二氧化碳).{0,10}(减少|降低)/,
    truth: false, why: '呼出的气体中二氧化碳含量增加，因为组织细胞产生的二氧化碳经血液运到肺部排出' },

  { re: /(肺泡壁|毛细血管壁).{0,16}(多层|几层|数层).{0,8}(上皮细胞)/,
    truth: false, why: '肺泡壁和毛细血管壁都只由一层扁平上皮细胞构成，不是多层；壁越薄越有利于气体扩散' },
  { re: /(氧气).{0,10}(由|从).{0,6}(血液).{0,12}(扩散|进入).{0,6}(肺泡)/,
    truth: false, why: '氧气是由肺泡扩散进入血液，方向反了；进入肺泡的是二氧化碳' },
  { re: /(二氧化碳).{0,10}(由|从).{0,6}(肺泡).{0,12}(扩散|进入).{0,6}(血液)/,
    truth: false, why: '二氧化碳是由血液扩散进入肺泡，方向反了；进入血液的是氧气' },
  { re: /(咽).{0,10}(声带)/,
    truth: false, why: '声带位于喉部，不在咽部；声音是由喉部的声带发出的' },

  /* ══ 一、呼吸系统的组成 ══ */
  { re: /(呼吸系统).{0,10}(由).{0,6}(呼吸道).{0,6}(和).{0,4}(肺)/,
    truth: true, why: '呼吸系统由呼吸道和肺组成' },
  { re: /(肺).{0,12}(呼吸系统).{0,6}(主要器官)/,
    truth: true, why: '肺是呼吸系统的主要器官，是气体交换的场所' },
  { re: /(肺).{0,10}(气体交换).{0,8}(主要|场所)/,
    truth: true, why: '肺是气体交换的主要场所' },
  { re: /(咽).{0,12}(共同通道|共同|公共)/,
    truth: true, why: '咽是食物和空气的共同通道，既属于消化道又属于呼吸道' },
  { re: /(左肺).{0,6}(两叶)/, truth: true, why: '左肺有两叶，右肺有三叶' },
  { re: /(右肺).{0,6}(三叶)/, truth: true, why: '右肺有三叶，左肺有两叶' },
  { re: /(呼吸肌).{0,10}(包括|有).{0,10}(膈肌).{0,6}(和).{0,6}(肋间肌)/,
    truth: true, why: '呼吸肌包括膈肌和肋间肌，它们的收缩和舒张引起胸廓的变化' },

  /* ══ 二、呼吸道对空气的处理 ══ */
  { re: /(呼吸道).{0,20}(温暖|湿润|清洁)/,
    truth: true, why: '呼吸道使到达肺部的气体温暖、湿润、清洁，同时保证气体顺畅通过' },
  { re: /(呼吸道).{0,12}(骨|软骨).{0,10}(支架|支持)/,
    truth: true, why: '呼吸道都有骨或软骨做支架，保证气体顺畅通过' },
  { re: /(鼻毛).{0,12}(阻挡|过滤|清洁|灰尘)/,
    truth: true, why: '鼻腔前部的鼻毛能阻挡空气中的灰尘，使吸入的空气变得清洁' },
  { re: /(毛细血管).{0,10}(温暖|预热)/,
    truth: true, why: '鼻腔黏膜中分布着丰富的毛细血管，能预热吸入的冷空气' },
  { re: /(黏液).{0,10}(湿润)/,
    truth: true, why: '鼻腔和气管黏膜分泌的黏液能使吸入的空气变得湿润' },
  { re: /(腺细胞).{0,10}(黏液).{0,10}(湿润)/,
    truth: true, why: '气管壁腺细胞分泌的黏液可使气管内湿润' },
  { re: /(纤毛).{0,16}(咽|咽喉).{0,6}(方向)/,
    truth: true, why: '气管和支气管内表面的纤毛向咽喉方向不停摆动，把尘粒、细菌和黏液送到咽部' },
  { re: /(呼吸道).{0,12}(处理能力|处理).{0,6}(有限)/,
    truth: true, why: '呼吸道对空气的处理能力是有限的，因此保持空气新鲜清洁很重要' },

  /* ══ 三、呼吸运动 ══ */
  { re: /(膈肌|膈).{0,8}(收缩).{0,14}(膈顶|膈肌顶部|顶部).{0,6}(下降)/,
    truth: true, why: '膈肌收缩时膈顶部下降，胸廓上下径增大，完成吸气' },
  { re: /(膈肌|膈).{0,8}(舒张).{0,14}(膈顶|膈肌顶部|顶部).{0,6}(上升|回升)/,
    truth: true, why: '膈肌舒张时膈顶部回升，胸廓上下径缩小，完成呼气' },
  { re: /(膈肌).{0,6}(收缩)/,
    truth: true, why: '膈肌收缩使膈顶部下降、胸廓扩大，是吸气动作的一部分' },
  { re: /(肋间肌).{0,6}(收缩)/,
    truth: true, why: '肋间肌收缩使肋骨向上向外运动、胸廓扩大，是吸气动作的一部分' },
  { re: /(胸廓).{0,8}(扩大|增大).{0,10}(导致|引起|使得).{0,6}(吸气)/,
    truth: true, why: '是胸廓扩大导致吸气，不是吸气使胸廓扩大' },
  { re: /(吸气).{0,16}(肺内气压|肺内气体压力|气压).{0,10}(低于|小于)/,
    truth: true, why: '吸气时肺内气压低于外界大气压，外界气体被压入肺' },
  { re: /(呼气).{0,16}(肺内气压|肺内气体压力|气压).{0,10}(高于|大于)/,
    truth: true, why: '呼气时肺内气压高于外界大气压，肺内气体被压出' },
  { re: /(肺).{0,6}(富有).{0,4}(弹性)/,
    truth: true, why: '肺富有弹性，胸廓扩大时肺便扩张，胸廓缩小时肺便回缩' },

  /* ══ 四、肺泡与气体交换 ══ */
  { re: /(肺泡壁|毛细血管壁).{0,16}(一层).{0,8}(上皮细胞)/,
    truth: true, why: '肺泡壁和毛细血管壁都只有一层扁平上皮细胞，有利于气体交换' },
  { re: /(气体交换).{0,16}(扩散)/,
    truth: true, why: '肺泡与血液之间的气体交换通过气体扩散作用完成' },
  { re: /(扩散).{0,16}(气体交换)/,
    truth: true, why: '气体交换的原理是气体扩散作用：气体从浓度高处向浓度低处扩散' },
  { re: /(氧气).{0,20}(进入|扩散).{0,10}(血液)/,
    truth: true, why: '肺泡中的氧气透过肺泡壁和毛细血管壁进入血液' },
  { re: /(二氧化碳).{0,20}(进入|扩散).{0,10}(肺泡)/,
    truth: true, why: '血液中的二氧化碳透过毛细血管壁和肺泡壁进入肺泡，随呼气排出' },
  { re: /(静脉血).{0,10}(变成|变).{0,6}(动脉血)/,
    truth: true, why: '血液流经肺泡周围的毛细血管后，由含氧少的静脉血变成含氧多的动脉血' },
  { re: /(肺泡).{0,10}(外面|周围).{0,10}(毛细血管)/,
    truth: true, why: '肺泡外面包绕着丰富的毛细血管，有利于气体交换' },
  { re: /(通气).{0,8}(和|与).{0,8}(换气).{0,6}(受阻)/,
    truth: true, why: '肺泡内充满积液、部分肺泡塌陷，肺通气（肺与外界）和肺换气（肺泡与血液）都会受阻' },
  { re: /(肺泡).{0,14}(塌陷|积液).{0,16}(气体交换|换气).{0,6}(影响|受阻)/,
    truth: true, why: '肺泡塌陷或充满积液会阻碍肺泡与血液之间的气体交换' },

  /* ══ 五、呼出气体 ══ */
  { re: /(呼出).{0,12}(氧气|氧).{0,10}(减少|降低)/,
    truth: true, why: '呼出的气体中氧气含量减少，因为氧进入了血液被运往全身' },
  { re: /(呼出).{0,12}(二氧化碳).{0,10}(增加|增多)/,
    truth: true, why: '呼出的气体中二氧化碳含量增加，因为组织细胞产生的二氧化碳经血液运到肺部排出' },
  { re: /(石灰水).{0,10}(浑浊|变浑)/,
    truth: true, why: '二氧化碳能使澄清的石灰水变浑浊，可用来检验呼出气体中较多的二氧化碳' },

  /* ══ 六、肺活量 ══ */
  { re: /(肺活量).{0,20}(尽力吸气).{0,12}(尽力呼气)/,
    truth: true, why: '肺活量是人尽力吸气后再尽力呼气所能呼出的气体量' },
  { re: /(肺活量).{0,12}(最大值|取最大)/,
    truth: true, why: '测量肺活量取三次测量值中的最大值，反映肺的最大通气能力' },

  /* ══ 七、疾病与健康 ══ */
  { re: /(尘肺).{0,10}(职业病)/,
    truth: true, why: '尘肺是长期在粉尘比较多的场所工作的人容易患的一种职业病' },
  { re: /(有氧运动).{0,20}(强度较低|持续时间较长|节奏较缓)/,
    truth: true, why: '有氧运动的特点是强度较低、持续时间较长、节奏较缓，能使肌肉细胞不致缺氧' },
  { re: /(高压氧).{0,20}(一氧化碳|氨气|中毒)/,
    truth: true, why: '高压氧治疗对有害气体中毒特别有效，可改变体内缺氧状况' },
  { re: /(森林).{0,16}(空气).{0,8}(清洁|新鲜|湿润|氧气充足)/,
    truth: true, why: '森林中的空气清洁、湿润、氧气充足，适合进行森林浴' },
  { re: /(向上推|向上顶|推).{0,10}(橡皮膜|气球膜|橡皮薄膜).{0,20}(呼气)/,
    truth: true, why: '向上推橡皮膜相当于膈肌舒张、膈顶部上升，胸廓缩小、气球回缩，模拟呼气' },
  { re: /(放松|下拉|向下拉).{0,10}(橡皮膜|气球膜|橡皮薄膜).{0,20}(吸气)/,
    truth: true, why: '放松或下拉橡皮膜相当于膈肌收缩、膈顶部下降，胸廓扩大、气球胀大，模拟吸气' },
  { re: /(会厌软骨).{0,20}(来不及|不能|没有|未).{0,10}(盖住|盖严).{0,6}(喉口)/,
    truth: true, why: '吞咽时会厌软骨像盖子一样盖住喉口；边吃饭边说笑会厌软骨来不及盖住，食物容易进入气管引起咳嗽' },
  { re: /(口腔|嘴|口部).{0,20}(不能|无法|没有|不具备).{0,20}(温暖|湿润|清洁)/,
    truth: true, why: '鼻腔有鼻毛、黏膜和毛细血管，能使空气温暖、湿润、清洁；口腔没有这些结构，用嘴呼吸空气得不到处理，所以嗓子发干' },
  { re: /(吸气).{0,16}(胸腔容积|胸廓容积|胸腔|胸廓).{0,8}(扩大|增大)/,
    truth: true, why: '吸气时肋间肌和膈肌收缩，胸廓容积扩大，肺随之扩张，肺内气压低于外界气压，气体进入肺' },
  { re: /(胸廓).{0,8}(扩大|增大).{0,10}(导致|引起|使得|才).{0,6}(吸气)/,
    truth: true, why: '是胸廓扩大导致吸气，胸廓扩大使肺扩张、肺内气压降低，外界气体才进入肺' },
];

const OPT = /^[A-D][.、．]\s*/;

function pickOpt(opts, key) {
  return opts.findIndex(o => String(o).replace(OPT, '').includes(key));
}

function finish(opts, idx, chain) {
  if (idx < 0 || idx >= opts.length) return { ans: null, chain: [...chain, '选项里没找到对应项'] };
  return { ans: 'ABCD'[idx], chain };
}

/** 单条陈述判真伪。命中返回 {truth, why}，未命中返回 null。 */
function judgeStatement(text) {
  const s = String(text || '');
  for (const r of RULES) if (r.re.test(s)) return { truth: r.truth, why: r.why };
  return null;
}

/* ══════════════════════════════════════════════════════════════════
   呼吸方向校验：一句陈述里若自带「吸气/呼气」，就按它自己的方向核对
   ══════════════════════════════════════════════════════════════════ */

function conflictWithPhase(text, phaseName) {
  const s = String(text || '');
  if (phaseName === '吸气') {
    if (/(肋间肌|膈肌|呼吸肌).{0,10}(舒张)/.test(s)) return '吸气时呼吸肌应收缩，不是舒张';
    if (/(胸腔容积|胸廓容积|胸廓|胸腔).{0,8}(缩小|减小)/.test(s)) return '吸气时胸廓容积应扩大，不是缩小';
    if (/(肺内气压|肺内气体压力).{0,10}(高于|大于|增大|升高)/.test(s)) return '吸气时肺内气压应低于外界气压，不是高于';
    if (/(膈顶|膈肌顶部|顶部).{0,6}(上升|回升|升高)/.test(s)) return '吸气时膈顶部应下降，不是上升';
    if (/(肺|气球|小气球).{0,8}(缩小|回缩)/.test(s)) return '吸气时肺（气球）应扩张，不是缩小';
  }
  if (phaseName === '呼气') {
    if (/(肋间肌|膈肌|呼吸肌).{0,10}(收缩)/.test(s)) return '呼气时呼吸肌应舒张，不是收缩';
    if (/(胸腔容积|胸廓容积|胸廓|胸腔).{0,8}(扩大|增大)/.test(s)) return '呼气时胸廓容积应缩小，不是扩大';
    if (/(肺内气压|肺内气体压力).{0,10}(低于|小于)/.test(s)) return '呼气时肺内气压应高于外界气压，不是低于';
    if (/(膈顶|膈肌顶部|顶部).{0,6}(下降)/.test(s)) return '呼气时膈顶部应上升，不是下降';
    if (/(肺|气球|小气球).{0,8}(扩张|胀大|变大)/.test(s)) return '呼气时肺（气球）应回缩，不是扩张';
  }
  return null;
}

/** 从一句话里抽出它自带的吸气/呼气方向，再核对该句其余部分 */
function checkPhaseInside(text) {
  const s = String(text || '');
  const m = s.match(/(吸|呼)气/);
  if (!m) return null;
  const phase = m[1] === '吸' ? '吸气' : '呼气';
  const c = conflictWithPhase(s, phase);
  return c ? { truth: false, why: c } : null;
}

/** 题干没明说方向时，从选项集合里推断：出现「胸廓向外向上」就当吸气，出现「向下向内」就当呼气 */
function phaseFromOpts(opts) {
  const joined = (opts || []).map(o => String(o).replace(OPT, '')).join(' ｜ ');
  const big = /(胸廓|肋骨).{0,10}(向外|向上)/.test(joined) || /(胸廓).{0,8}(扩大|增大)/.test(joined);
  const small = /(胸廓|肋骨).{0,10}(向内|向下)/.test(joined) || /(胸廓).{0,8}(缩小|减小)/.test(joined);
  if (big && !small) return '吸气';
  if (small && !big) return '呼气';
  return null;
}

/* ══════════════════════════════════════════════════════════════════
   主入口
   ══════════════════════════════════════════════════════════════════ */

export function solveRespiration(q) {
  const type = q.type;
  const opts = (q.opts || []).map(String);
  const stem = String(q.stem || '');
  const chain = [];

  /* ── 呼吸道功能 / 不属于呼吸道功能 ── */
  if (type === 'respFunc') {
    chain.push('呼吸道的功能：保证气体顺畅通过，使到达肺部的气体温暖、湿润、清洁');
    chain.push('气体交换不是呼吸道的功能，它发生在肺（肺泡）里');
    if (!opts.length) return { ans: null, chain };

    /* 「不属于」→ 找气体交换 */
    if (/(不属于|不是|不能|除外|无关)/.test(stem)) {
      const p = opts.findIndex(o => /(气体交换|交换气体)/.test(String(o).replace(OPT, '')));
      if (p >= 0) return finish(opts, p, chain);
    }
    /* 吸烟影响哪一项 → 清洁 */
    if (/(吸烟|香烟|焦油|纤毛).{0,20}(影响)/.test(stem)) {
      chain.push('纤毛被焦油黏结后不能摆动，尘粒和细菌送不到咽部，受影响的是清洁作用');
      return finish(opts, pickOpt(opts, '清洁'), chain);
    }
    /* 其他 → 找温暖湿润清洁 */
    const p = opts.findIndex(o => /(温暖|湿润|清洁)/.test(String(o).replace(OPT, '')));
    return finish(opts, p, chain);
  }

  /* ── 气体经过的途径顺序 ── */
  if (type === 'airwayOrder') {
    /* 关键词按长度降序，保证「支气管」先于「气管」、「肺泡」先于「肺」被识别 */
    const ORDER = [['支气管', 5], ['肺泡', 6], ['气管', 4], ['鼻', 1], ['咽', 2], ['喉', 3], ['肺', 6]];
    const seqOf = (s) => {
      const parts = String(s).split(/[→\-—>、,，;；\/]+/).map(x => x.replace(OPT, '').trim()).filter(Boolean);
      const nums = [];
      for (const p of parts) {
        const hit = ORDER.find(([k]) => p.includes(k));
        if (hit) nums.push(hit[1]);
      }
      return nums;
    };
    chain.push('气体进肺的途径：鼻 → 咽 → 喉 → 气管 → 支气管 → 肺');

    /* 「最终到达的结构」→ 肺泡 */
    if (/(最终).{0,10}(到达|进入)/.test(stem)) {
      chain.push('呼吸道一再分支，最细分支的末端形成肺泡，微粒最终到达肺泡');
      return finish(opts, pickOpt(opts, '肺泡') >= 0 ? pickOpt(opts, '肺泡') : pickOpt(opts, '肺'), chain);
    }

    if (!opts.length) return { ans: null, chain };
    /* 题干已给出起点（如「经过鼻、咽、喉后」）时只查单调递增；否则要求覆盖全部六段 */
    const hasStart = /(经过|通过).{0,12}(鼻|鼻腔|咽|喉).{0,6}(后|之后)/.test(stem);
    chain.push(hasStart ? '题干已给出起点，只核对后续顺序是否递增' : '题干未给起点，需覆盖鼻→咽→喉→气管→支气管→肺全程');
    const need = [1, 2, 3, 4, 5, 6];
    const cand = [];
    for (let i = 0; i < opts.length; i++) {
      const nums = seqOf(opts[i]);
      if (nums.length < 2) continue;
      let ok = true;
      for (let k = 1; k < nums.length; k++) if (nums[k] <= nums[k - 1]) { ok = false; break; }
      if (!ok) continue;
      if (!hasStart) {
        const cover = need.every(n => nums.includes(n));
        if (!cover) continue;
      }
      cand.push(i);
    }
    chain.push(`合格选项：${cand.map(i => 'ABCD'[i]).join('、') || '（无）'}`);
    if (cand.length === 1) return finish(opts, cand[0], chain);
    return { ans: null, chain: [...chain, '候选不唯一或为空，报疑'] };
  }

  /* ── 食物和空气的共同通道 ── */
  if (type === 'commonChannel') {
    chain.push('咽是食物和空气的共同通道：空气经咽通过喉进入气管，食物经咽进入食道');
    if (!opts.length) return { ans: '咽', chain };
    return finish(opts, pickOpt(opts, '咽'), chain);
  }

  /* ── 呼吸运动：吸气/呼气时各结构的状态 ── */
  if (type === 'breathPhase') {
    const phase = breathPhase(stem) || (/(收缩)/.test(stem) && !/(舒张)/.test(stem) ? BREATH_MOVE.inhale : null);
    if (!phase) return { ans: null, chain: [...chain, '题干看不出吸气还是呼气'] };
    chain.push(`${phase.name}：${phase.rib}，${phase.ribEffect}；${phase.dia}，${phase.diaEffect}`);
    chain.push(`胸廓${phase.name === '吸气' ? '扩大' : '缩小'} → ${phase.lung} → ${phase.pressure}`);
    if (!opts.length) return { ans: null, chain };
    const want = phase.name === '吸气' ? ['收缩', '收缩'] : ['舒张', '舒张'];
    const p = opts.findIndex(o => {
      const b = String(o).replace(OPT, '');
      return b.includes(want[0]) && b.includes(want[1]);
    });
    if (p >= 0) return finish(opts, p, chain);
    return finish(opts, pickOpt(opts, want[0]), chain);
  }

  /* ── 海姆立克急救法 ── */
  if (type === 'heimlich') {
    chain.push('冲击上腹部 → 膈肌被动舒张 → 膈顶部上升 → 胸腔容积缩小 → 肺内气压增大（高于外界）→ 气流把异物推出');
    if (!opts.length) return { ans: null, chain };
    const p = opts.findIndex(o => {
      const b = String(o).replace(OPT, '');
      return /(膈顶|膈肌顶部).{0,4}(上升|回升|升高)/.test(b)
        && /(胸腔容积|胸廓容积|胸腔|胸廓).{0,4}(缩小|减小)/.test(b)
        && /(肺内气压|气压).{0,6}(增大|升高|变大|高于)/.test(b);
    });
    return finish(opts, p, chain);
  }

  /* ── 模拟实验装置 ── */
  if (type === 'modelExp') {
    chain.push('玻璃罩模拟胸廓，玻璃管模拟气管和支气管，气球模拟肺，橡皮膜模拟膈');
    chain.push('向上推橡皮膜 = 膈肌舒张、膈顶部上升 → 胸廓缩小、气球回缩 → 模拟呼气');
    chain.push('放松/下拉橡皮膜 = 膈肌收缩、膈顶部下降 → 胸廓扩大、气球胀大 → 模拟吸气');
    if (!opts.length) return { ans: null, chain };

    const cands = [];
    for (let i = 0; i < opts.length; i++) {
      const b = String(opts[i]).replace(OPT, '');
      let r = judgeStatement(b);
      if (!r) r = checkPhaseInside(b);
      if (r) cands.push({ i, ...r, text: b });
    }
    const bad = cands.filter(x => !x.truth);
    const good = cands.filter(x => x.truth);
    chain.push(`判出：对 ${good.map(x => 'ABCD'[x.i]).join('、') || '（无）'}，错 ${bad.map(x => 'ABCD'[x.i]).join('、') || '（无）'}`);
    for (const x of cands) chain.push(`${'ABCD'[x.i]}：${x.truth ? '对' : '错'} —— ${x.why}`);
    if (/(错误|不正确|不合理|不科学)/.test(stem) && bad.length === 1) return finish(opts, bad[0].i, chain);
    if (/(正确|合理|科学)/.test(stem) && !/(错误|不正确|不合理|不科学)/.test(stem) && good.length === 1) return finish(opts, good[0].i, chain);
    return { ans: null, chain: [...chain, '候选不唯一，报疑'] };
  }

  /* ── 肺泡适于气体交换的结构特点 ── */
  if (type === 'alveolus') {
    chain.push(`肺泡适于气体交换：${ALVEOLUS.cap}；${ALVEOLUS.wall}`);
    if (!opts.length) return { ans: null, chain };
    const p = opts.findIndex(o => {
      const b = String(o).replace(OPT, '');
      return /(一层|单层).{0,6}(上皮细胞)/.test(b) || /(肺泡壁|毛细血管壁)/.test(b) && /(薄|一层)/.test(b);
    });
    if (p >= 0) return finish(opts, p, chain);
    return finish(opts, pickOpt(opts, '毛细血管'), chain);
  }

  /* ── 肺泡与血液的气体交换 ── */
  if (type === 'gasExchange') {
    chain.push(`交换过程：${GAS_EXCHANGE.in}；${GAS_EXCHANGE.out}`);
    chain.push('所以血液流经肺泡周围的毛细血管后，氧增多、二氧化碳减少，由静脉血变成动脉血');
    if (!opts.length) return { ans: null, chain };
    if (/(增多|增加|升高)/.test(stem) && /(气体|成分)/.test(stem)) return finish(opts, pickOpt(opts, '氧气'), chain);
    if (/(减少|降低)/.test(stem) && /(气体|成分)/.test(stem)) return finish(opts, pickOpt(opts, '二氧化碳'), chain);
    if (/(血液).{0,10}(变化|变成|性质)/.test(stem)) return finish(opts, pickOpt(opts, '动脉血'), chain);
    return { ans: null, chain: [...chain, '题干没指明问哪一种变化'] };
  }

  /* ── 呼出气体与吸入空气的差别 ── */
  if (type === 'gasDiff') {
    chain.push(GAS_DIFF.note);
    chain.push(`氧气${GAS_DIFF.oxygen.change}（${GAS_DIFF.oxygen.why}）`);
    chain.push(`二氧化碳${GAS_DIFF.co2.change}（${GAS_DIFF.co2.why}）`);
    if (!opts.length) return { ans: null, chain };
    if (/(减少|降低)/.test(stem)) return finish(opts, pickOpt(opts, '氧'), chain);
    if (/(增加|增多|升高)/.test(stem)) return finish(opts, pickOpt(opts, '二氧化碳'), chain);
    return finish(opts, pickOpt(opts, '二氧化碳'), chain);
  }

  /* ── 肺活量 ── */
  if (type === 'vitalCapacity') {
    chain.push(VITAL_CAPACITY.def);
    chain.push(`测量取三次中的最大值，不取平均值（${VITAL_CAPACITY.src}）`);

    /* 圆气球法算肺容积：气球体积 + 肺内存留气体 1500 毫升 */
    const mC = stem.match(/(?:周长|周长为|C\s*[=＝])\s*([0-9.]+)\s*(?:厘米|cm)?/);
    const balloon = /(圆气球|气球)/.test(stem) && /(体积|容积)/.test(stem);
    if (balloon && mC) {
      const C = Number(mC[1]);
      const v = vitalCapacity(C);
      chain.push(`圆气球体积 = C³ ÷ (6 × 3.14) = ${C}³ ÷ 18.84 = ${v} 毫升`);
      if (/(肺的容积|肺容积|肺容量)/.test(stem)) {
        const keep = stem.match(/(?:存留|残留|余留|还剩|剩余).{0,10}([0-9]+)\s*毫升/) || [null, '1500'];
        const keepN = Number(keep[1]);
        const total = bioCalc(`c*c*c/(6*3.14) + ${keepN}`, { c: C });
        chain.push(`肺的容积 = 气球体积 + 肺内存留气体 = ${v} + ${keepN} = ${total} 毫升`);
        const t = toNum(total);
        const p = opts.findIndex(o => {
          const b = String(o).replace(OPT, '');
          const n = b.match(/([0-9.]+)/);
          if (!n) return false;
          return Math.abs(Number(n[1]) - t) / t < 0.02;
        });
        if (p >= 0) return finish(opts, p, chain);
        return { ans: null, chain: [...chain, `算得 ${total} 毫升，选项里没有接近的`] };
      }
      const t = toNum(v);
      const p = opts.findIndex(o => {
        const b = String(o).replace(OPT, '');
        const n = b.match(/([0-9.]+)/);
        if (!n) return false;
        return Math.abs(Number(n[1]) - t) / t < 0.02;
      });
      if (p >= 0) return finish(opts, p, chain);
      return { ans: null, chain: [...chain, `算得 ${v} 毫升，选项里没有接近的`] };
    }

    /* 三次测量取最大值 */
    const nums = [...stem.matchAll(/([0-9]{3,5})\s*毫升/g)].map(m => Number(m[1]));
    if (nums.length >= 2 && /(三次|3次|重复)/.test(stem)) {
      const mx = Math.max(...nums);
      chain.push(`三次测量值 ${nums.join('、')} 毫升，取最大值 ${mx} 毫升`);
      const p = opts.findIndex(o => {
        const b = String(o).replace(OPT, '');
        const n = b.match(/([0-9]{3,5})/);
        return n && Number(n[1]) === mx;
      });
      if (p >= 0) return finish(opts, p, chain);
    }

    if (!opts.length) return { ans: null, chain };
    const p = opts.findIndex(o => /(最大值|最大)/.test(String(o).replace(OPT, '')));
    return finish(opts, p, chain);
  }

  /* ── 呼吸曲线（频率 / 深度）── */
  if (type === 'breathCurve') {
    chain.push('呼吸频率看单位时间内曲线的峰数，呼吸深度看峰的振幅');
    chain.push('频率高、深度大 → 剧烈运动状态；频率低、深度小 → 睡眠或安静状态');
    if (!opts.length) return { ans: null, chain };
    if (/(频率).{0,20}(36|次数)/.test(stem)) {
      const m = stem.match(/([0-9.]+)\s*秒/);
      if (m) {
        const sec = Number(m[1]);
        const f = bioCalc('60 / s * 1', { s: sec });
        chain.push(`一个呼吸周期约 ${sec} 秒，频率 = 60 ÷ ${sec} = ${f} 次/分`);
      }
    }
    if (/(剧烈|运动)/.test(stem)) return finish(opts, pickOpt(opts, '运动'), chain);
    return { ans: null, chain: [...chain, '题干没给出可判的曲线特征'] };
  }

  /* ── 综合判真伪 ── */
  if (type === 'pickTrue' || type === 'pickFalse') {
    const wantFalse = type === 'pickFalse' || /(错误|不正确|不合理|不科学|不符合)/.test(stem);
    const phase = breathPhase(stem) || (() => {
      const p = phaseFromOpts(opts);
      if (!p) return null;
      return p === '吸气' ? { name: '吸气' } : { name: '呼气' };
    })();
    if (phase) chain.push(`题干指向${phase.name}`);
    if (!opts.length) return { ans: null, chain };

    const rows = [];
    for (let i = 0; i < opts.length; i++) {
      const b = String(opts[i]).replace(OPT, '');
      let r = judgeStatement(b);
      let how = r ? '规则表' : null;
      if (!r) { r = checkPhaseInside(b); if (r) how = '句内方向核对'; }
      if (!r && phase) {
        const c = conflictWithPhase(b, phase.name);
        if (c) { r = { truth: false, why: c }; how = '题干方向核对'; }
      }
      rows.push({ i, text: b, r, how });
    }

    for (const x of rows) {
      chain.push(`${'ABCD'[x.i]}：${x.r ? (x.r.truth ? '对' : '错') : '判不出'}${x.how ? `（${x.how}）` : ''}${x.r ? ` —— ${x.r.why}` : ''}`);
    }

    const target = wantFalse ? rows.filter(x => x.r && !x.r.truth) : rows.filter(x => x.r && x.r.truth);
    if (target.length === 1) return finish(opts, target[0].i, chain);
    if (target.length > 1) return { ans: null, chain: [...chain, `判${wantFalse ? '错' : '对'}的不止一个，报疑`] };
    return { ans: null, chain: [...chain, `没有判出${wantFalse ? '错' : '对'}的选项，报疑`] };
  }

  /* ── 判断题 ── */
  if (type === 'judge') {
    const text = String(q.claim || q.stem || '');
    const r = judgeStatement(text) || checkPhaseInside(text);
    if (!r) return { ans: null, chain: [...chain, '判不出真假'] };
    chain.push(r.why);
    return { ans: r.truth ? '√' : '×', chain };
  }

  return { ans: null, chain: [...chain, `未知题型：${type}`] };
}

export { judgeStatement, conflictWithPhase, checkPhaseInside };
