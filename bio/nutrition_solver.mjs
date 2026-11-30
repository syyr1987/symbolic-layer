/**
 * bio/nutrition_solver.mjs —— 第四单元第二章「人体的营养」解法层
 *
 * 三节三套判据：
 *   营养物质 → 一张「物质 → 称号 → 缺乏症」矩阵，考的是称号不能互换
 *   消化吸收 → 一张「器官 → 消化液 → 酶 → 消化什么」映射，考的是「谁在哪一步做什么」
 *   合理营养 → 判据清单，考的是「全面 + 平衡 + 三餐比例 + 食品安全要点」
 *
 * 本章五大陷阱，判据都写死在最前面：
 *   ① 糖类是「主要的供能物质」，脂肪是「重要的备用能源物质」，两个称号不能互换。
 *   ② 胆汁不含消化酶，只把脂肪乳化成微小颗粒（物理性消化）。
 *   ③ 胃液中的蛋白酶只能把蛋白质初步分解（成多肽），分解成氨基酸要靠小肠。
 *   ④ 小肠是「消化和吸收」的主要器官；大肠只吸收一部分水、无机盐和维生素，不消化。
 *   ⑤ 维生素、水、无机盐不供能。
 */

import {
  NUTRIENTS, SIX, nutrientOf, roleAnswer,
  MINERAL_LACK, mineralOf, VITAMIN_LACK, vitaminOf, VITAMIN_NOTE,
  ENERGY_EXP, heatAbsorbed, energyPerGram,
  DIGEST_DEF, DIGEST_SYS, DIGEST_MAP, digestOf, DIGEST_PATH, digestPathOf,
  BILE, DUODENUM, ABSORB, absorbCompare, STEAMED_BUN,
  RATIONAL, mealEnergy, DIET_GUIDE, FOOD_SAFETY, PACKAGE_INFO, BOOK_JUDGE,
} from './nutrition.mjs';
import { toNum } from './bio_calc.mjs';

/* ══════════════════════════════════════════════════════════════════
   陈述规则表
   排序原则：① 否定式 > 肯定式（「不含消化酶」里的「消化酶」会被宽规则抓到）
             ② 明确主语 > 语境依赖 > 通用
             ③ 易混对先写错的那个，再写对的（糖类/脂肪、胃/小肠）
   ══════════════════════════════════════════════════════════════════ */

const RULES = [
  /* ══ 〇、否定式先写：不含 / 不能 / 不是 ══ */
  { re: /(胆汁).{0,16}(不含|没有|不含有).{0,6}(消化酶)/,
    truth: true, why: '胆汁不含消化酶，它把脂肪乳化成微小的颗粒，起促进脂肪分解的作用' },
  { re: /(消化液).{0,10}(中).{0,10}(不含|没有).{0,6}(消化酶)/,
    truth: true, why: '胆汁是唯一不含消化酶的消化液' },
  { re: /(胆汁).{0,20}(消化酶).{0,10}(参与|分解|消化).{0,10}(脂肪)/,
    truth: false, why: '胆汁不含消化酶，它通过乳化脂肪增大脂肪与酶的接触面积，不是靠消化酶分解脂肪' },
  { re: /(维生素|水|无机盐).{0,16}(提供|补充|供给).{0,8}(能量)/,
    truth: false, why: '水、无机盐和维生素不能为人体提供能量；能供能的是糖类、脂肪和蛋白质' },
  { re: /(维生素).{0,20}(构成细胞).{0,10}(主要原料)/,
    truth: false, why: '维生素不是构成细胞的主要原料，也不为人体提供能量，但作用不可替代' },
  { re: /(胃液|胃蛋白酶|胃).{0,24}(蛋白质).{0,10}(分解|消化).{0,8}(为|成).{0,6}(氨基酸)/,
    truth: false, why: '胃液中的蛋白酶只能把蛋白质初步分解；彻底分解成氨基酸要靠小肠中的肠液和胰液' },
  { re: /(大肠).{0,16}(消化|分解).{0,10}(蛋白质|脂肪|淀粉|食物)/,
    truth: false, why: '大肠不消化食物，只吸收一部分水、无机盐和维生素' },
  { re: /(小肠).{0,16}(只|仅).{0,8}(吸收|消化)/,
    truth: false, why: '小肠既是消化食物的主要场所，也是吸收营养物质的主要器官' },
  { re: /(脂肪).{0,20}(只有|仅).{0,10}(肠液|胰液)/,
    truth: false, why: '脂肪在小肠中由肠液、胰液和胆汁共同参与消化；胆汁虽不含酶，但能乳化脂肪促进其分解' },
  { re: /(食物多样).{0,12}(以).{0,8}(鱼|蛋|瘦肉|肉).{0,8}(为主)/,
    truth: false, why: '青少年应食物多样，谷类为主；谷类提供的能量应占膳食总能量的一半以上' },
  { re: /(碘).{0,16}(胰岛素|糖尿病)/,
    truth: false, why: '碘是合成甲状腺激素的原料，与胰岛素和糖尿病无关' },
  { re: /(水).{0,10}(含量最多).{0,8}(有机物)/,
    truth: false, why: '水是无机物，不是有机物；含量最多的有机物是蛋白质' },
  { re: /(乳糖|蔗糖|麦芽糖).{0,10}(建造|修复)/,
    truth: false, why: '建造和修复身体的重要原料是蛋白质，糖类主要提供能量' },
  { re: /(脂肪).{0,6}(主要).{0,4}(供能)/,
    truth: false, why: '脂肪是重要的备用能源物质；主要的供能物质是糖类' },

  /* ══ 一、六类营养物质的作用 ══ */
  { re: /(脂肪).{0,12}(是|为).{0,10}(主要|最主要).{0,8}(的)?(供能物质|能源物质)/,
    truth: false, why: '糖类是人体主要的供能物质；脂肪是重要的备用能源物质' },
  { re: /(糖类|淀粉).{0,12}(是|为).{0,10}(备用|贮备|储备).{0,8}(能源物质)/,
    truth: false, why: '脂肪是重要的备用能源物质；糖类是主要的供能物质' },
  { re: /(糖类|淀粉).{0,14}(是|为|是人体).{0,10}(主要|最主要).{0,8}(的)?(供能物质|能源物质)/,
    truth: true, why: '糖类是人体主要的供能物质，人体一切活动所消耗的能量主要来自糖类' },
  { re: /(脂肪).{0,14}(是|为).{0,10}(重要|主要)?(的)?(备用|贮备|储备).{0,6}(能源物质)/,
    truth: true, why: '贮存在人体内的脂肪是重要的备用能源物质' },
  { re: /(蛋白质).{0,14}(是|为).{0,12}(建造|修复|建造和修复).{0,10}(身体).{0,8}(的)?(重要原料|原料)/,
    truth: true, why: '蛋白质是建造和修复身体的重要原料，人体的生长发育以及受损细胞的修复和更新都离不开蛋白质' },
  { re: /(蛋白质).{0,20}(分解|分解?为).{0,10}(氨基酸)/,
    truth: true, why: '蛋白质在小肠中被分解成氨基酸，氨基酸被小肠吸收' },
  { re: /(水).{0,16}(是|为).{0,12}(人体细胞).{0,10}(主要成分|含量最多)/,
    truth: true, why: '水是人体细胞的主要成分之一，约占体重的 60%~70%' },
  { re: /(水).{0,16}(占体重|约占体重).{0,10}(60|70|60%~70%)/,
    truth: true, why: '水约占体重的 60%~70%' },
  { re: /(营养物质|尿素|废物).{0,20}(溶解).{0,10}(在水中|于水).{0,14}(运输)/,
    truth: true, why: '人体内的营养物质以及尿素等废物，只有溶解在水中才能运输' },
  { re: /(膳食纤维).{0,20}(第七类).{0,6}(营养素)/,
    truth: true, why: '膳食纤维具有重要的保健作用，一些科学家把它称作人体的「第七类营养素」' },
  { re: /(膳食纤维|纤维素).{0,20}(促进).{0,8}(胃肠).{0,8}(蠕动|排空)/,
    truth: true, why: '纤维素等膳食纤维能够促进胃肠的蠕动和排空，减少患大肠癌的机会' },
  { re: /(人).{0,10}(能|可以).{0,8}(消化).{0,8}(纤维素)/,
    truth: false, why: '人的肠道里没有消化纤维素的微生物，所以人无法消化纤维素' },
  { re: /(膳食纤维|纤维素).{0,16}(为|给|提供).{0,8}(人体).{0,6}(提供)?(能量)/,
    truth: false, why: '膳食纤维不能被人体消化吸收，不能为人体提供能量' },

  /* ══ 二、无机盐缺乏症 ══ */
  { re: /(缺钙|含钙).{0,20}(中老年|妇女|成人).{0,16}(骨质疏松)/,
    truth: true, why: '中老年人特别是妇女缺钙，易患骨质疏松症；儿童缺钙易患佝偻病' },
  { re: /(儿童|婴幼儿|幼儿).{0,16}(缺钙|钙).{0,16}(佝偻病)/,
    truth: true, why: '儿童缺钙易患佝偻病（鸡胸、X 形或 O 形腿）' },
  { re: /(维生素D).{0,20}(促进).{0,10}(钙|磷).{0,10}(吸收)/,
    truth: true, why: '维生素D 能促进钙、磷的吸收，所以补钙的同时应补充维生素D' },
  { re: /(缺钙).{0,16}(骨质疏松症)/,
    truth: true, why: '中老年人特别是妇女缺钙，易患骨质疏松症' },
  { re: /(缺铁|含铁).{0,20}(缺铁性贫血|贫血)/,
    truth: true, why: '铁是构成血红蛋白的一种成分，缺铁会引起缺铁性贫血' },
  { re: /(缺碘|含碘|加碘).{0,24}(地方性甲状腺肿|大脖子)/,
    truth: true, why: '碘是合成甲状腺激素的重要原料，缺碘会引起地方性甲状腺肿' },
  { re: /(缺碘).{0,24}(糖尿病|胰岛素)/,
    truth: false, why: '碘是合成甲状腺激素的原料，与胰岛素和糖尿病无关' },
  { re: /(缺锌|含锌).{0,24}(味觉|生长发育不良)/,
    truth: true, why: '缺锌会导致生长发育不良、味觉发生障碍' },
  { re: /(含磷|缺磷).{0,24}(厌食|肌无力|骨痛)/,
    truth: true, why: '缺磷会出现厌食、贫血、肌无力、骨痛等' },
  { re: /(加碘食盐).{0,20}(地方性甲状腺肿)/,
    truth: true, why: '食用加碘食盐可以补充碘，预防地方性甲状腺肿' },

  /* ══ 三、维生素缺乏症 ══ */
  { re: /(缺乏|缺少).{0,8}(维生素A).{0,16}(坏血病)/,
    truth: false, why: '缺乏维生素A 会引起夜盲症、干眼症；坏血病是缺乏维生素C 引起的' },
  { re: /(维生素A).{0,20}(夜盲症|干眼症|皮肤干燥)/,
    truth: true, why: '缺乏维生素A 会引起皮肤干燥、夜盲症、干眼症' },
  { re: /(胡萝卜素).{0,24}(转化).{0,10}(维生素A)/,
    truth: true, why: '植物性食物不含维生素A，但绿色蔬菜、水果和胡萝卜等含胡萝卜素，胡萝卜素在人体内可转化成维生素A' },
  { re: /(维生素B1).{0,24}(神经炎|脚气病|消化不良|食欲不振)/,
    truth: true, why: '缺乏维生素B1 会引起神经炎、脚气病、消化不良、食欲不振' },
  { re: /(维生素C).{0,24}(坏血病|抵抗力下降|抗坏血酸)/,
    truth: true, why: '维生素C 又叫抗坏血酸，缺乏会引起坏血病、抵抗力下降' },
  { re: /(牙龈出血|坏血病).{0,20}(维生素C|新鲜蔬菜|新鲜水果|柑橘|菠菜)/,
    truth: true, why: '坏血病是缺乏维生素C 引起的，应多吃新鲜蔬菜和水果' },
  { re: /(维生素D).{0,24}(佝偻病|骨质疏松)/,
    truth: true, why: '缺乏维生素D 会影响钙的吸收，引起佝偻病或骨质疏松症' },
  { re: /(维生素).{0,10}(大多数|多数).{0,16}(不能|无法).{0,10}(自身|人体).{0,6}(制造|合成)/,
    truth: true, why: '维生素大多数是人体自身不能制造的，只能从食物中摄取' },

  /* ══ 四、消化系统的组成 ══ */
  { re: /(消化系统).{0,16}(由|包括).{0,10}(消化道).{0,8}(和|与).{0,8}(消化腺)/,
    truth: true, why: '人体的消化系统是由消化道和消化腺组成的' },
  { re: /(肝|肝脏).{0,16}(是|为).{0,10}(人体).{0,8}(最大).{0,6}(的)?(消化腺)/,
    truth: true, why: '肝脏是人体最大的消化腺，分泌胆汁' },
  { re: /(肝|肝脏).{0,16}(分泌|产生).{0,10}(胆汁)/,
    truth: true, why: '肝脏分泌胆汁，胆汁储藏在胆囊中，经导管流入十二指肠' },
  { re: /(胆汁).{0,16}(储藏在|储存在).{0,8}(胆囊)/,
    truth: true, why: '肝脏分泌的胆汁储藏在胆囊中，经导管流入十二指肠' },
  { re: /(胰|胰腺).{0,16}(分泌|产生).{0,10}(胰液|胰岛素)/,
    truth: true, why: '胰腺分泌胰液，胰液中含有消化糖类、蛋白质和脂肪的酶，通过导管流入十二指肠' },
  { re: /(胰岛素).{0,16}(消化液|消化)/,
    truth: false, why: '胰岛素是激素，由胰岛分泌进入血液，不是消化液' },
  { re: /(唾液腺).{0,16}(分泌|产生).{0,10}(唾液)/,
    truth: true, why: '唾液腺分泌唾液，唾液中的唾液淀粉酶能初步消化淀粉' },
  { re: /(胃腺).{0,16}(分泌|产生).{0,10}(胃液)/,
    truth: true, why: '胃腺分泌胃液，胃液中含有盐酸和蛋白酶，可初步消化蛋白质' },
  { re: /(肠腺).{0,16}(分泌|产生).{0,10}(肠液)/,
    truth: true, why: '肠腺分泌肠液，肠液中含有消化糖类、蛋白质和脂肪的酶' },

  /* ══ 五、三种大分子物质的消化 ══ */
  { re: /(淀粉).{0,20}(口腔|唾液).{0,20}(开始|初步).{0,10}(消化|分解)/,
    truth: true, why: '淀粉的消化从口腔开始，唾液淀粉酶把一部分淀粉分解成麦芽糖' },
  { re: /(淀粉).{0,20}(口腔).{0,16}(全部|完全).{0,10}(分解|消化)/,
    truth: false, why: '口腔中只有一小部分淀粉被分解成麦芽糖，淀粉要到小肠才彻底分解成葡萄糖' },
  { re: /(蛋白质).{0,20}(胃|胃液|胃蛋白酶).{0,16}(初步|开始).{0,10}(消化|分解)/,
    truth: true, why: '蛋白质的消化从胃开始，胃液中的蛋白酶把蛋白质初步分解' },
  { re: /(脂肪).{0,20}(小肠).{0,16}(开始|初步)?(消化|分解)/,
    truth: true, why: '脂肪的消化从小肠开始，在小肠中被彻底分解成甘油和脂肪酸' },
  { re: /(淀粉).{0,24}(最终|彻底).{0,12}(分解|消化).{0,8}(为|成).{0,8}(葡萄糖)/,
    truth: true, why: '淀粉最终分解为葡萄糖' },
  { re: /(淀粉).{0,24}(最终|彻底).{0,12}(分解|消化).{0,8}(为|成).{0,8}(氨基酸|甘油|脂肪酸)/,
    truth: false, why: '淀粉最终分解为葡萄糖；氨基酸是蛋白质的产物，甘油和脂肪酸是脂肪的产物' },
  { re: /(蛋白质).{0,24}(最终|彻底).{0,12}(分解|消化).{0,8}(为|成).{0,8}(氨基酸)/,
    truth: true, why: '蛋白质最终分解为氨基酸' },
  { re: /(脂肪).{0,24}(最终|彻底).{0,12}(分解|消化).{0,8}(为|成).{0,8}(甘油).{0,6}(和|、).{0,6}(脂肪酸)/,
    truth: true, why: '脂肪最终分解为甘油和脂肪酸' },
  { re: /(脂肪).{0,24}(最终|彻底).{0,12}(分解|消化).{0,8}(为|成).{0,8}(葡萄糖|氨基酸)/,
    truth: false, why: '脂肪最终分解为甘油和脂肪酸' },
  { re: /(淀粉).{0,10}(遇碘|碘液).{0,10}(变蓝)/,
    truth: true, why: '淀粉遇碘变蓝，麦芽糖遇碘不变蓝' },
  { re: /(麦芽糖).{0,10}(遇碘|碘液).{0,10}(变蓝)/,
    truth: false, why: '麦芽糖遇碘不变蓝；淀粉遇碘才变蓝' },
  { re: /(唾液淀粉酶).{0,20}(淀粉).{0,10}(分解|消化).{0,8}(为|成).{0,8}(麦芽糖)/,
    truth: true, why: '唾液中的唾液淀粉酶使淀粉分解为麦芽糖' },

  /* ══ 六、吸收 ══ */
  { re: /(小肠).{0,16}(是|为).{0,10}(人体)?(吸收).{0,10}(营养物质).{0,8}(的)?(主要|最主要).{0,6}(器官|场所)/,
    truth: true, why: '小肠是人体吸收营养物质的主要器官' },
  { re: /(大肠).{0,16}(是|为).{0,10}(吸收).{0,10}(营养物质).{0,8}(的)?(主要|最主要).{0,6}(器官|场所)/,
    truth: false, why: '大肠只吸收一部分水、无机盐和维生素，不是吸收的主要器官' },
  { re: /(小肠).{0,16}(消化).{0,10}(和|与).{0,10}(吸收).{0,10}(的)?(主要).{0,6}(器官|场所)/,
    truth: true, why: '小肠是消化食物和吸收营养物质的主要器官' },
  { re: /(小肠绒毛).{0,16}(壁|毛细血管壁).{0,16}(一层).{0,6}(上皮细胞)/,
    truth: true, why: '小肠绒毛壁和毛细血管壁都只有一层上皮细胞构成，有利于吸收营养物质' },
  { re: /(皱襞|环形皱襞).{0,20}(增大|扩大|增加).{0,10}(吸收|消化)?(面积)/,
    truth: true, why: '小肠内表面的环形皱襞和小肠绒毛大大增加了消化和吸收的面积' },
  { re: /(小肠绒毛).{0,24}(毛细血管).{0,16}(有利于|便于).{0,6}(消化)/,
    truth: false, why: '小肠绒毛内分布大量毛细血管，有利于吸收营养物质，不是有利于消化' },
  { re: /(小肠).{0,10}(长).{0,8}(5|6|5~6).{0,6}(米)/,
    truth: true, why: '成人小肠的长度一般为 5~6 米，是消化道中最长的一段' },
  { re: /(大肠).{0,10}(长).{0,8}(1\.5|1~2).{0,6}(米)/,
    truth: true, why: '大肠的长度一般为 1.5 米，内表面有环形皱襞但没有绒毛状突起' },
  { re: /(水|无机盐|维生素).{0,16}(直接|不经过消化).{0,10}(被|就能).{0,8}(吸收|吸收)/,
    truth: true, why: '水、无机盐、维生素等小分子物质能够直接通过细胞膜被细胞吸收' },
  { re: /(淀粉|蛋白质|脂肪).{0,16}(直接|不经过消化).{0,10}(被|就能).{0,8}(吸收)/,
    truth: false, why: '淀粉、蛋白质和脂肪等大分子有机物必须先分解成小分子的有机物，才能被细胞吸收' },
  { re: /(维生素|无机盐|水).{0,16}(不需要|不用).{0,10}(消化).{0,10}(直接).{0,8}(吸收)/,
    truth: true, why: '水、无机盐和维生素是小分子物质，不需要消化就能被直接吸收' },

  /* ══ 七、合理营养 ══ */
  { re: /(合理营养).{0,16}(全面).{0,8}(而|和).{0,8}(平衡)/,
    truth: true, why: '合理营养是指全面而平衡的营养' },
  { re: /(全面).{0,16}(营养素).{0,12}(种类).{0,8}(齐全)/,
    truth: true, why: '「全面」是指摄取的营养素种类要齐全' },
  { re: /(平衡).{0,16}(量).{0,8}(合适|适当).{0,16}(比例).{0,6}(适当)/,
    truth: true, why: '「平衡」是指摄取的各种营养素的量要合适，比例适当' },
  { re: /(早餐).{0,10}(吃).{0,6}(得)?(少|较少).{0,20}(午餐|多吃).{0,10}(弥补|补)/,
    truth: false, why: '每日三餐要按时进食，早、中、晚餐的能量应分别占 30%、40%、30% 左右，不能靠午餐补早餐' },
  { re: /(早|中|晚).{0,4}(、).{0,4}(中|晚|早).{0,4}(、).{0,4}(晚|早|中).{0,8}(餐).{0,10}(30|40).{0,10}(30|40).{0,10}(30|40)/,
    truth: true, why: '早、中、晚餐的能量应当分别占 30%、40%、30% 左右' },
  { re: /(三餐).{0,16}(能量|比例).{0,16}(30|40)/,
    truth: true, why: '在每日摄入的总能量中，早、中、晚餐的能量应当分别占 30%、40% 和 30% 左右' },
  { re: /(肉蛋奶).{0,20}(是|为).{0,10}(人体).{0,8}(所需能量).{0,8}(的)?(主要来源)/,
    truth: false, why: '谷类（糖类）是人体所需能量的主要来源；肉蛋奶主要提供蛋白质' },
  { re: /(谷类|谷物|淀粉|主食).{0,20}(主要).{0,8}(供能|能量来源|能源)/,
    truth: true, why: '谷类富含糖类，糖类是人体主要的供能物质，所以食谱中用量最多的应是淀粉、谷物类' },
  { re: /(每).{0,4}(种).{0,6}(食物).{0,10}(都).{0,6}(含有|含).{0,8}(六类).{0,6}(营养物质)/,
    truth: false, why: '不同食物所含营养物质的种类和数量不同，没有一种食物含有全部六类营养物质' },
  { re: /(食谱|膳食).{0,16}(种类).{0,8}(多样|齐全).{0,16}(数量|量).{0,8}(适当|合适)/,
    truth: true, why: '合理营养要求营养素种类齐全、数量合适，比例适当' },

  /* ══ 八、食品安全 ══ */
  { re: /(SC).{0,16}(14).{0,6}(位)/,
    truth: true, why: '食品生产许可证编号由 SC 和 14 位阿拉伯数字组成' },
  { re: /(绿色食品).{0,24}(A ?级|AA ?级)/,
    truth: true, why: '绿色食品分为 A 级和 AA 级两类，它们的标志相似但略有区别' },
  { re: /(绿色食品).{0,24}(无污染|安全|优质)/,
    truth: true, why: '在我国，产自良好生态环境，无污染、安全、优质的食品，统称为绿色食品' },
  { re: /(食品安全法).{0,16}(2009|2015)/,
    truth: true, why: '《中华人民共和国食品安全法》自 2009 年开始施行，2015 年进行了修订' },
  { re: /(蔬菜|水果).{0,20}(浸泡|冲洗|削去外皮).{0,16}(减少|降低).{0,8}(农药)/,
    truth: true, why: '蔬菜和水果难免喷洒过农药，通过清水浸泡、冲洗，或者削去外皮，可以减少农药残留物' },
  { re: /(有虫眼|虫眼).{0,20}(农药).{0,10}(少|含量低)/,
    truth: false, why: '有虫眼的蔬菜水果未必农药少，虫眼可能是虫害后补喷农药的结果，不能作为判断依据' },
  { re: /(发霉|变质|霉变).{0,20}(剩饭|饲料|食物).{0,16}(喂养|食用)/,
    truth: false, why: '发霉、变质的食物含有毒素，不能食用，也不能用来喂养家禽家畜' },
  { re: /(防腐剂|食品添加剂).{0,20}(不能|不宜).{0,10}(常吃|长期)/,
    truth: true, why: '防腐剂是食品添加剂，长期大量食用不利于健康，不能常吃含防腐剂的食品' },
  { re: /(买肉|肉类).{0,16}(检疫).{0,6}(合格)/,
    truth: true, why: '买肉时一定要看是否是检疫合格的' },
  { re: /(快餐|餐饮).{0,16}(卫生许可证|店面是否卫生)/,
    truth: true, why: '到快餐店购买快餐时，应注意店面是否卫生，有无卫生许可证' },
  { re: /(预制菜|速食).{0,24}(不需要).{0,8}(消化).{0,8}(直接).{0,6}(吸收)/,
    truth: false, why: '预制菜中的淀粉、蛋白质和脂肪等大分子物质仍需消化后才能被吸收' },
  { re: /(方便面|速食).{0,20}(可以|能).{0,8}(经常).{0,10}(代替|替代).{0,6}(正餐)/,
    truth: false, why: '经常以方便面一类的速食食品替代正餐，不符合合理营养的基本要求，影响健康' },

  /* ══ 九、补充肯定式（放最后，只在前面都没命中时兜底）══ */
  { re: /(小肠).{0,20}(消化酶).{0,10}(种类).{0,6}(最多)/,
    truth: true, why: '小肠含有肠液、胰液（都含多种酶）和胆汁，是消化酶种类最多的器官，也是主要的消化场所' },
  { re: /(小肠).{0,10}(多种消化酶)/,
    truth: true, why: '小肠内有多种消化酶，能够消化糖类、蛋白质和脂肪等多种营养物质' },
  { re: /(肝|肝脏).{0,20}(多种组织)/,
    truth: true, why: '肝脏是器官，由多种组织构成；胆汁分泌异常会影响脂肪的消化' },
  { re: /(高烧|发烧|体温升高).{0,20}(酶).{0,10}(活性).{0,6}(降低)/,
    truth: true, why: '消化酶的活性受温度影响，体温过高会使酶活性降低，导致消化功能减弱、食欲下降' },
  { re: /(部分|初步).{0,8}(淀粉).{0,30}(唾液)/,
    truth: true, why: '部分淀粉在口腔中被唾液淀粉酶初步分解成麦芽糖' },
  { re: /(蛋白质).{0,30}(胃蛋白酶)/,
    truth: true, why: '蛋白质在胃中被胃蛋白酶初步分解' },
  { re: /(淀粉).{0,20}(碘液).{0,10}(检验|检测)/,
    truth: true, why: '淀粉遇碘变蓝，可用稀碘液检验食物中是否含淀粉' },
  { re: /(皱襞).{0,20}(面积).{0,8}(增大|扩大|增加)/,
    truth: true, why: '小肠内表面的环形皱襞和小肠绒毛使吸收面积大大增加' },
  { re: /(水|无机盐).{0,20}(大肠).{0,8}(吸收)/,
    truth: true, why: '没有被小肠吸收的水和无机盐，有一部分会被大肠吸收' },
  { re: /(吸收).{0,16}(小分子).{0,10}(主要).{0,6}(场所|器官).{0,8}(是|为).{0,8}(小肠)/,
    truth: true, why: '人体吸收小分子营养物质的主要场所是小肠' },
  { re: /(水果|蔬菜).{0,12}(提供|补充).{0,8}(维生素)/,
    truth: true, why: '蔬菜和水果富含维生素，食用可补充维生素' },
  { re: /(类别|种类).{0,12}(多样).{0,16}(数量).{0,10}(适当|合适)/,
    truth: true, why: '合理营养要求摄入食物的类别多样、数量适当' },
  { re: /(足量).{0,8}(饮水|水)/,
    truth: true, why: '每天要保证足量饮水' },
  { re: /(关注|注意).{0,16}(食品添加剂).{0,10}(使用量|用量)/,
    truth: true, why: '选购食品时要关注食品添加剂的使用量' },
  { re: /(冷藏|冷冻).{0,12}(保存|贮存)/,
    truth: true, why: '低温冷藏或冷冻可以抑制微生物繁殖，延长食品保存时间' },
  { re: /(了解).{0,12}(标准).{0,12}(选择).{0,8}(健康)/,
    truth: true, why: '了解食品安全标准体系，有助于选择健康食品' },
];

/* ══════════════════════════════════════════════════════════════════
   食物 ↔ 营养物质 ↔ 缺乏症 三向对照
   课本表 1、表 2 的「食物来源」列 + 常识食物，全部照课本口径
   ══════════════════════════════════════════════════════════════════ */

/** 物质 → 富含它的食物（按课本表列） */
const FOOD_OF = {
  含钙的无机盐: ['奶类', '奶制品', '虾皮', '豆制品', '牛奶', '深绿色蔬菜'],
  含磷的无机盐: ['瘦肉', '鱼', '奶', '豆类', '谷物', '禽蛋'],
  含铁的无机盐: ['动物肝脏', '肝脏', '瘦肉', '菠菜', '木耳'],
  含碘的无机盐: ['海带', '紫菜', '加碘食盐', '虾', '海盐'],
  含锌的无机盐: ['牡蛎', '生蚝', '瘦肉', '蛋', '坚果'],
  维生素A: ['动物肝脏', '肝脏', '鱼肝油', '胡萝卜', '玉米', '蛋黄'],
  维生素B1: ['谷物', '糙米', '全麦', '豆类', '瘦肉', '猪肉', '种皮'],
  维生素C: ['新鲜蔬菜', '新鲜水果', '柑橘', '菠菜', '蔬菜', '水果', '番茄', '青椒'],
  维生素D: ['鱼肝油', '蛋黄', '动物肝脏', '肝脏', '鸡蛋'],
};

/** 食物 → 可预防的缺乏症（有序候选，靠前的优先；同一场考试里不重复占用） */
const FOOD_SYM = {
  加碘食盐: ['地方性甲状腺肿'], 海带: ['地方性甲状腺肿'], 紫菜: ['地方性甲状腺肿'], 海盐: ['地方性甲状腺肿'],
  铁锅: ['缺铁性贫血'], 瘦肉: ['缺铁性贫血'], 木耳: ['缺铁性贫血'],
  菠菜: ['坏血病', '缺铁性贫血'],
  动物肝脏: ['夜盲症', '缺铁性贫血'], 肝脏: ['夜盲症', '缺铁性贫血'],
  胡萝卜: ['夜盲症'], 杏: ['夜盲症'], 玉米: ['夜盲症'], 蛋黄: ['夜盲症', '佝偻病'],
  鱼肝油: ['夜盲症', '佝偻病'],
  柑橘: ['坏血病'], 番茄: ['坏血病'], 青椒: ['坏血病'],
  新鲜蔬菜: ['坏血病'], 新鲜水果: ['坏血病'], 蔬菜: ['坏血病'], 水果: ['坏血病'],
  奶类: ['佝偻病'], 牛奶: ['佝偻病'], 虾皮: ['佝偻病'], 豆制品: ['佝偻病'], 奶制品: ['佝偻病'],
  谷物: ['脚气病'], 糙米: ['脚气病'], 全麦: ['脚气病'], 种皮: ['脚气病'],
};

/** 缺乏症 → 匹配用的短关键词（选项写法五花八门，用短词兜） */
const SYM_KEY = {
  地方性甲状腺肿: '甲状腺', 缺铁性贫血: '贫血', 夜盲症: '夜盲',
  坏血病: '坏血', 佝偻病: '佝偻', 骨质疏松症: '骨质疏松', 脚气病: '脚气',
};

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

function judgeStatement(text) {
  const s = String(text || '');
  for (const r of RULES) {
    if (r.re.test(s)) return { truth: r.truth, why: r.why };
  }
  return null;
}

function subjectOf(stem) {
  const s = String(stem || '');
  const m = s.match(/(?:关于|有关|对于)\s*([^，。？的]{2,12}?)\s*的(?:叙述|说法|描述|表述|判断|内容|变化|特点)/);
  return m ? m[1].trim() : '';
}

function itemsOf(text) {
  const s = String(text || '');
  const out = [];
  const re = /([①②③④⑤⑥])\s*([^①②③④⑤⑥]+)/g;
  let m;
  while ((m = re.exec(s))) out.push({ mark: m[1], text: m[2].trim().replace(/[，。；;]$/, '') });
  return out;
}

/* ══════════════════════════════════════════════════════════════════
   主入口
   ══════════════════════════════════════════════════════════════════ */

export function solveNutrition(q) {
  const type = q.type;
  const opts = (q.opts || []).map(String);
  const stem = String(q.stem || '');
  const chain = [];

  /* ── 营养物质的作用（四个称号不能互换）── */
  if (type === 'nutrientRole') {
    const r = roleAnswer(stem);
    if (r) {
      chain.push(`${r.ans}：${r.why}`);
      if (!opts.length) return { ans: r.ans, chain };
      return finish(opts, pickOpt(opts, r.ans), chain);
    }
    /* 「消瘦」「被大量消耗」→ 脂肪被消耗（课本原例：病人几天吃不下食物，身体明显消瘦） */
    if (/(消瘦|体重下降|明显变瘦)/.test(stem) && /(消耗|减少|补充)/.test(stem)) {
      chain.push('贮存在人体内的脂肪是重要的备用能源物质，几天吃不下食物时脂肪被大量消耗，身体就会明显消瘦');
      if (!opts.length) return { ans: '脂肪', chain };
      return finish(opts, pickOpt(opts, '脂肪'), chain);
    }
    /* 「能量主要来自」→ 糖类 */
    if (/(能量|能量供应).{0,12}(主要).{0,8}(来自|来源|由)/.test(stem)) {
      chain.push('糖类是人体最主要的供能物质，人体一切活动所消耗的能量主要来自糖类');
      if (!opts.length) return { ans: '糖类', chain };
      return finish(opts, pickOpt(opts, '糖类'), chain);
    }
    /* 兜底：把六个称号都摊开 */
    chain.push(`糖类：${NUTRIENTS.sugar.role}`);
    chain.push(`脂肪：${NUTRIENTS.fat.role}`);
    chain.push(`蛋白质：${NUTRIENTS.protein.role}`);
    chain.push(`水：${NUTRIENTS.water.role}`);
    chain.push(`膳食纤维：${NUTRIENTS.fiber.role}`);
    return { ans: null, chain: [...chain, '题干没指明问哪个称号'] };
  }

  /* ── 哪些物质能供能 ── */
  if (type === 'energyNutrient') {
    chain.push('能提供能量的只有糖类、脂肪和蛋白质');
    chain.push('水、无机盐和维生素不能为人体提供能量');
    if (!opts.length) return { ans: '糖类、脂肪、蛋白质', chain };
    /* 选项是 ①②③ 组合形式 */
    const items = itemsOf(stem);
    if (items.length >= 2 && opts.some(o => /[①②③④⑤⑥]/.test(String(o)))) {
      const energySet = ['糖类', '脂肪', '蛋白质'];
      const truth = {};
      for (const it of items) {
        const isEnergy = energySet.some(n => it.text.includes(n));
        truth[it.mark] = isEnergy;
        chain.push(`${it.mark}「${it.text}」→ ${isEnergy ? '能供能' : '不能供能'}`);
      }
      const need = items.filter(it => truth[it.mark]).map(it => it.mark).join('');
      chain.push(`应选的组合是：${need}`);
      const p = opts.findIndex(o => String(o).replace(OPT, '').replace(/[\s、，,]/g, '') === need);
      return finish(opts, p, chain);
    }
    /* 单问「不能供能的是」 */
    if (/(不能|不).{0,6}(提供|供给).{0,4}(能量)/.test(stem)) {
      const p = opts.findIndex(o => /(水|无机盐|维生素|食盐|盐)/.test(String(o).replace(OPT, '')));
      if (p >= 0) return finish(opts, p, chain);
    }
    return { ans: null, chain: [...chain, '题干没指明问能供能还是不能供能'] };
  }

  /* ── 缺乏症：无机盐 / 维生素 ── */
  if (type === 'lackMineral' || type === 'lackVitamin') {
    const isMineral = type === 'lackMineral';
    const table = isMineral ? MINERAL_LACK : VITAMIN_LACK;
    for (const row of table) if (row.name) chain.push(`${row.name}：${row.lack}`);
    chain.push(`注：${VITAMIN_NOTE}`);
    if (!opts.length) return { ans: null, chain };

    /* ① 缺钙 + 服钙片不见效 → 加服维生素D（促钙磷吸收） */
    if (/(钙片|补钙|缺钙)/.test(stem) && /(加服|同时|配合|一起|还需|还应|不见|无效)/.test(stem)) {
      chain.push('维生素D 能促进钙、磷的吸收，只补钙不补维生素D 效果不好');
      return finish(opts, pickOpt(opts, '维生素D'), chain);
    }

    /* ② 症状 → 物质：先找物质名（问「缺什么」），再找食物（问「多吃什么」） */
    const r = isMineral ? mineralOf(stem) : vitaminOf(stem);
    if (r) {
      chain.push(`症状对应：${r.name}（${r.why}）`);
      const direct = pickOpt(opts, r.name);
      if (direct >= 0) return finish(opts, direct, chain);
      const foods = FOOD_OF[r.name] || [];
      chain.push(`${r.name} 的食物来源：${foods.join('、')}`);
      const p = opts.findIndex(o => {
        const b = String(o).replace(OPT, '');
        return foods.some(f => b.includes(f));
      });
      if (p >= 0) return finish(opts, p, chain);
      return { ans: null, chain: [...chain, '选项里既没有该物质名，也没有它的食物来源'] };
    }

    /* ③ 食物 → 缺乏症：按题干出现顺序逐项映射，同一个病不重复占用 */
    const names = Object.keys(FOOD_SYM).sort((a, b) => b.length - a.length);
    const found = [];
    for (const n of names) {
      let i = -1;
      while ((i = stem.indexOf(n, i + 1)) >= 0) found.push({ food: n, at: i });
    }
    found.sort((a, b) => a.at - b.at);
    /* 去掉被更长食物名覆盖的短名（「肝脏」落在「动物肝脏」里） */
    const picked = [];
    let cursor = -1;
    for (const f of found) {
      if (f.at < cursor) continue;
      picked.push(f.food);
      cursor = f.at + f.food.length;
    }
    if (picked.length) {
      chain.push(`题干提到的食物：${picked.join('、')}`);
      const used = new Set();
      const want = [];
      for (const f of picked) {
        const cand = (FOOD_SYM[f] || []).find(s => !used.has(s));
        if (cand) { used.add(cand); want.push(cand); }
      }
      chain.push(`对应可预防：${want.join('、') || '（未识别）'}`);
      if (want.length) {
        const keys = want.map(w => SYM_KEY[w] || w);
        const p = opts.findIndex(o => {
          const b = String(o).replace(OPT, '');
          return keys.every(k => b.includes(k));
        });
        if (p >= 0) return finish(opts, p, chain);
        if (keys.length === 1) {
          const p2 = opts.findIndex(o => String(o).replace(OPT, '').includes(keys[0]));
          if (p2 >= 0) return finish(opts, p2, chain);
        }
        return { ans: null, chain: [...chain, '选项里没有同时含这几项的'] };
      }
    }
    return { ans: null, chain: [...chain, '题干没指明缺乏症或对应食物'] };
  }

  /* ── 消化器官：在哪、分泌什么、消化什么 ── */
  if (type === 'digestOrgan') {
    /* 先看题干点名了哪个器官 */
    const named = DIGEST_MAP.map(x => x.organ).find(o => stem.includes(o));
    if (named) {
      const d = digestOf(named);
      chain.push(`${d.organ}：消化腺是${d.gland}，消化液是${d.juice}，酶是${d.enzyme}`);
      chain.push(`作用：${d.digests}。${d.note}`);
      if (!opts.length) return { ans: d.digests, chain };
      /* 问「消化液」 */
      if (/(消化液|分泌).{0,6}(是|为|有)/.test(stem) && d.juice !== '无') {
        return finish(opts, pickOpt(opts, d.juice.split('、')[0]), chain);
      }
      /* 问「初步消化什么」 */
      if (/(初步|开始).{0,6}(消化|分解)/.test(stem)) {
        const key = /蛋白质/.test(d.digests) ? '蛋白质' : (/淀粉/.test(d.digests) ? '淀粉' : '脂肪');
        return finish(opts, pickOpt(opts, key), chain);
      }
      return finish(opts, pickOpt(opts, named), chain);
    }
    /* 问「不含消化酶的消化液」 */
    if (/(不含|没有).{0,8}(消化酶)/.test(stem)) {
      chain.push('胆汁是唯一不含消化酶的消化液，它把脂肪乳化成微小颗粒');
      return finish(opts, pickOpt(opts, '胆汁'), chain);
    }
    /* 问「与消化 X 无关 / 不参与 X 消化」的消化液 */
    const m2 = stem.match(/(与|和).{0,8}(消化).{0,8}(淀粉|蛋白质|脂肪).{0,10}(无关)/);
    const m3 = m2 ? null : stem.match(/(不参与|不参加).{0,24}(淀粉|蛋白质|脂肪).{0,14}(消化)/);
    if (m2 || m3) {
      const target = m2 ? m2[3] : m3[2];
      chain.push(`能消化${target}的消化液：`);
      const able = [];
      for (const row of DIGEST_MAP) {
        if (row.juice !== '无' && row.digests.includes(target)) able.push(row.juice);
      }
      chain.push(able.join('、') || '（无）');
      chain.push('其余消化液与该物质的消化无关');
      const p = opts.findIndex(o => {
        const b = String(o).replace(OPT, '');
        return !able.some(a => b.includes(a.split('、')[0])) && /(唾液|胃液|胆汁|肠液|胰液)/.test(b);
      });
      if (p >= 0) return finish(opts, p, chain);
    }
    /* 兜底：消化液总量最多的是小肠 */
    if (/(消化液).{0,10}(最多|含量最多)/.test(stem)) {
      chain.push('小肠内有肠液 1500 毫升、胆汁 500 毫升、胰液 1500 毫升，合计 3500 毫升，是消化液含量最多的部位');
      return finish(opts, pickOpt(opts, '小肠'), chain);
    }
    return { ans: null, chain: [...chain, '题干没指明问哪个器官'] };
  }

  /* ── 三种物质开始消化的部位 ── */
  if (type === 'digestStart') {
    chain.push('淀粉：口腔开始（唾液淀粉酶 → 麦芽糖），小肠彻底分解为葡萄糖');
    chain.push('蛋白质：胃开始（胃蛋白酶），小肠彻底分解为氨基酸');
    chain.push('脂肪：小肠开始，小肠彻底分解为甘油和脂肪酸');
    if (!opts.length) return { ans: '口腔、胃、小肠', chain };
    /* 「依次是」：按题干提到的物质顺序拼关键词，找选项里顺序一致的 */
    const order = ['淀粉', '蛋白质', '脂肪'].filter(n => stem.includes(n));
    if (/(依次|分别)/.test(stem) && order.length >= 2) {
      chain.push(`题干提到的物质顺序：${order.join('、')}`);
      const want = order.map(n => DIGEST_PATH[n].start);
      chain.push(`对应的开始消化部位：${want.join('、')}`);
      const p = opts.findIndex(o => {
        const b = String(o).replace(OPT, '').replace(/\s/g, '');
        let idx = 0;
        for (const w of want) {
          const k = b.indexOf(w, idx);
          if (k < 0) return false;
          idx = k + w.length;
        }
        return true;
      });
      if (p >= 0) return finish(opts, p, chain);
    }
    /* 单问一种物质：直接取它的 start */
    if (order.length === 1) {
      const w = DIGEST_PATH[order[0]].start;
      chain.push(`${order[0]}开始消化的部位是${w}`);
      return finish(opts, pickOpt(opts, w), chain);
    }
    return finish(opts, pickOpt(opts, '口腔'), chain);
  }

  /* ── 最终产物 ── */
  if (type === 'digestEnd') {
    const p = digestPathOf(stem);
    if (p) {
      chain.push(`${p.name}：${p.start}开始消化 → ${p.finish}彻底分解 → ${p.end}`);
      chain.push(`参与的酶：${p.enzyme}`);
      if (!opts.length) return { ans: p.end, chain };
      return finish(opts, pickOpt(opts, p.end.split('和')[0]), chain);
    }
    chain.push('淀粉 → 葡萄糖；蛋白质 → 氨基酸；脂肪 → 甘油和脂肪酸');
    if (!opts.length) return { ans: null, chain };
    return { ans: null, chain: [...chain, '题干没指明哪种物质'] };
  }

  /* ── 哪些成分能被直接吸收 ── */
  if (type === 'directAbsorb') {
    chain.push('水、无机盐、维生素等小分子物质能够直接通过细胞膜被细胞吸收');
    chain.push('淀粉、蛋白质和脂肪等大分子有机物必须先分解成小分子的有机物，才能被细胞吸收');
    if (!opts.length) return { ans: null, chain };
    const p = opts.findIndex(o => {
      const b = String(o).replace(OPT, '');
      return /(水|无机盐|食盐|盐|维生素|矿泉水)/.test(b)
        && !/(淀粉|蛋白质|脂肪|糖|肉|面|油|米饭|馒头|蛋|奶)/.test(b);
    });
    return finish(opts, p, chain);
  }

  /* ── 吸收 ── */
  if (type === 'absorbMain') {
    chain.push(ABSORB.main);
    chain.push(`理由：${ABSORB.why}`);
    chain.push(`小肠：${ABSORB.small.length}；${ABSORB.small.structure}`);
    chain.push(`大肠：${ABSORB.large.length}；${ABSORB.large.absorb}`);
    if (!opts.length) return { ans: '小肠', chain };
    /* 问「与吸收功能无关的」 */
    if (/(无关|无直接关系).{0,12}(吸收)/.test(stem) || /(吸收).{0,12}(无关|无直接关系)/.test(stem) || /(不能|不属于).{0,10}(吸收)/.test(stem)) {
      const p = opts.findIndex(o => /(消化液|消化酶|肠液|胰液)/.test(String(o).replace(OPT, '')));
      if (p >= 0) {
        chain.push('含多种消化液属于消化功能，与吸收无直接关系');
        return finish(opts, p, chain);
      }
    }
    /* 问「有利于吸收的结构特点」→ 组合题 */
    const items = itemsOf(stem);
    if (items.length >= 2 && opts.some(o => /[①②③④⑤⑥]/.test(String(o)))) {
      const truth = {};
      for (const it of items) {
        const good = /(长|皱襞|绒毛|毛细血管|薄|一层上皮细胞|表面积)/.test(it.text)
          && !/(消化液|消化酶)/.test(it.text);
        truth[it.mark] = good;
        chain.push(`${it.mark}「${it.text}」→ ${good ? '有利于吸收' : '与吸收无直接关系'}`);
      }
      const need = items.filter(it => truth[it.mark]).map(it => it.mark).join('');
      chain.push(`应选的组合是：${need}`);
      const p = opts.findIndex(o => String(o).replace(OPT, '').replace(/[\s、，,]/g, '') === need);
      return finish(opts, p, chain);
    }
    return finish(opts, pickOpt(opts, '小肠'), chain);
  }

  /* ── 胆汁 ── */
  if (type === 'bile') {
    chain.push(`胆汁由${BILE.from}分泌，储藏在${BILE.store}，经导管流入${BILE.to}`);
    chain.push(`胆汁${BILE.enzyme}，${BILE.how}，属于${BILE.kind}`);
    if (!opts.length) return { ans: BILE.how, chain };
    if (/(不含|没有).{0,8}(消化酶)/.test(stem)) return finish(opts, pickOpt(opts, '胆汁'), chain);
    if (/(乳化|微小颗粒|物理).{0,10}(消化)?/.test(stem)) return finish(opts, pickOpt(opts, '胆汁'), chain);
    return finish(opts, pickOpt(opts, '胆汁'), chain);
  }

  /* ── 消化道顺序 ── */
  if (type === 'tractOrder') {
    chain.push(`消化道：${DIGEST_SYS.tract.join('→')}`);
    chain.push(`消化腺：${DIGEST_SYS.gland.join('、')}`);
    if (!opts.length) return { ans: DIGEST_SYS.tract.join('→'), chain };
    /* 找顺序与课本一致的选项 */
    const p = opts.findIndex(o => {
      const b = String(o).replace(OPT, '').replace(/\s/g, '').replace(/食管/g, '食道');
      let idx = 0;
      for (const seg of DIGEST_SYS.tract) {
        const k = b.indexOf(seg, idx);
        if (k < 0) return false;
        idx = k + seg.length;
      }
      /* 不允许出现肝脏等消化腺插进消化道 */
      return !/(肝脏|胰|唾液腺)/.test(b);
    });
    return finish(opts, p, chain);
  }

  /* ── 合理营养 ── */
  if (type === 'rational') {
    chain.push(RATIONAL.def);
    chain.push(RATIONAL.all);
    chain.push(RATIONAL.balance);
    chain.push(RATIONAL.ratioNote);
    if (!opts.length) return { ans: RATIONAL.def, chain };
    /* 问「食谱应添加什么」→ 找食谱里缺的那一类 */
    if (/(添加|补充|增加).{0,10}(食物|蔬菜|水果)/.test(stem) || /(应该|应|需要|可|要).{0,6}(添加|增加|补充)/.test(stem)) {
      const has = {
        蔬菜: /(西蓝花|青菜|白菜|菠菜|蔬菜|凉拌|时蔬)/,
        水果: /(水果|西瓜|苹果|柑橘|香蕉)/,
        谷物: /(米饭|面条|馒头|面包|粥)/,
        蛋白: /(鱼|肉|蛋|奶|豆)/,
      };
      const missing = [];
      for (const k of Object.keys(has)) if (!has[k].test(stem)) missing.push(k);
      chain.push(`题干食谱里缺的是：${missing.join('、') || '（不缺）'}`);
      const map = { 蔬菜: '西蓝花', 水果: '水果', 谷物: '面条', 蛋白: '鸡蛋' };
      const p = opts.findIndex(o => missing.some(m => String(o).includes(map[m])));
      if (p >= 0) return finish(opts, p, chain);
    }
    /* 问「用量最多的食物」→ 淀粉、谷物类 */
    if (/(用量最多|最多).{0,10}(食物)/.test(stem)) {
      chain.push('糖类是主要的供能物质，所以食谱中用量最多的是淀粉、谷物类');
      return finish(opts, pickOpt(opts, '谷物'), chain);
    }
    /* 问「合理营养是指什么」→ 全面而平衡的营养 */
    if (/(合理营养|合理膳食|合理营养和食品安全).{0,12}(是指|指的是|就是)/.test(stem) || /(是指|指的是).{0,4}(什么)?\s*$/.test(stem)) {
      chain.push('合理营养是指全面而平衡的营养：全面指营养素种类齐全，平衡指量要合适、比例适当');
      return finish(opts, pickOpt(opts, '全面'), chain);
    }
    return { ans: null, chain: [...chain, '题干没指明问合理营养的哪一面'] };
  }

  /* ── 食品安全 ── */
  if (type === 'foodSafety') {
    chain.push(FOOD_SAFETY.def);
    chain.push(FOOD_SAFETY.sc);
    chain.push(FOOD_SAFETY.green);
    chain.push(`绿色食品：${FOOD_SAFETY.greenLevel}`);
    chain.push(`法律：${FOOD_SAFETY.law}`);
    if (!opts.length) return { ans: FOOD_SAFETY.def, chain };
    /* 问「包装上应关注哪些」→ 逐条判 */
    if (/(包装|标签).{0,16}(关注|查看|看)/.test(stem)) {
      chain.push(`应关注：${PACKAGE_INFO.join('、')}`);
      const items = itemsOf(stem);
      if (items.length >= 2 && opts.some(o => /[①②③④⑤⑥]/.test(String(o)))) {
        const truth = {};
        for (const it of items) {
          const good = /(生产日期|保质期|许可证|SC|配料|成分|厂家|储存|生产厂家)/.test(it.text);
          truth[it.mark] = good;
          chain.push(`${it.mark}「${it.text}」→ ${good ? '应关注' : '不需关注'}`);
        }
        const need = items.filter(it => truth[it.mark]).map(it => it.mark).join('');
        chain.push(`应选的组合是：${need}`);
        const p = opts.findIndex(o => String(o).replace(OPT, '').replace(/[\s、，,]/g, '') === need);
        return finish(opts, p, chain);
      }
    }
    return { ans: null, chain: [...chain, '题干没指明问食品安全的哪一面'] };
  }

  /* ── 能量计算 ── */
  if (type === 'energyCalc') {
    chain.push(`1 毫升水每升高 1 ℃ 需要吸收 4.2 焦的热量`);
    chain.push(`公式：Q = 4.2 × 水的体积(mL) × 升高的温度(℃)`);
    const ml = Number(q.ml), dt = Number(q.dt), w = Number(q.w);
    if (Number.isFinite(ml) && Number.isFinite(dt)) {
      const Q = heatAbsorbed(ml, dt);
      chain.push(`水吸收的热量 Q = 4.2 × ${ml} × ${dt} = ${Q} 焦`);
      if (Number.isFinite(w) && w > 0) {
        const e = energyPerGram(toNum(Q), w);
        chain.push(`每克食物含能量 = ${Q} ÷ ${w} = ${e} 焦/克`);
        if (!opts.length) return { ans: `${e} 焦/克`, chain };
        const p = opts.findIndex(o => String(o).replace(OPT, '').includes(String(e).replace(/^(\d+)\/.*/, '$1')));
        if (p >= 0) return finish(opts, p, chain);
      }
      if (!opts.length) return { ans: `${Q} 焦`, chain };
      const p2 = opts.findIndex(o => String(o).replace(OPT, '').includes(String(Q)));
      return finish(opts, p2, chain);
    }
    if (q.total !== undefined && q.meal) {
      const e = mealEnergy(q.total, q.meal);
      chain.push(`${q.meal}餐能量 = ${q.total} × ${RATIONAL.ratio[q.meal]}% = ${e} 千焦`);
      if (!opts.length) return { ans: e, chain };
      const p = opts.findIndex(o => String(o).replace(OPT, '').includes(String(e)));
      return finish(opts, p, chain);
    }
    return { ans: null, chain: [...chain, '缺计算参数'] };
  }

  /* ── 多选一：说法正确 / 说法错误 ── */
  if (type === 'pickTrue' || type === 'pickFalse') {
    const want = type === 'pickTrue';

    /* 选项是「①②③」组合形式：题干分条逐条判真伪，再找对应组合 */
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
    /* 先查课本原题 */
    const book = BOOK_JUDGE.find(b => String(target).includes(b.text) || b.text.includes(String(target)));
    if (book) {
      chain.push(`「${target}」→ ${book.truth ? '√' : '×'}（${book.why}）`);
      return { ans: book.truth ? '√' : '×', chain };
    }
    const r = judgeStatement(target);
    if (!r) return { ans: null, chain: [...chain, `「${target}」判不出`] };
    chain.push(`「${target}」→ ${r.truth ? '√' : '×'}（${r.why}）`);
    return { ans: r.truth ? '√' : '×', chain };
  }

  return { ans: null, chain: [...chain, `未知题型：${type}`] };
}

export { judgeStatement, subjectOf, itemsOf };
