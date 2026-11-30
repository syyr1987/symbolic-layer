/**
 * bio/blood_solver.mjs —— 第四单元第四章「人体内物质的运输」解法层
 *
 * 四节判据（照课本 p.51~p.70 抽）：
 *   第一节 血液：血浆 + 三种血细胞；红细胞运氧、白细胞吞噬、血小板止血凝血
 *   第二节 血管：动脉送出去、静脉送回来、毛细血管做交换
 *   第三节 心脏：四腔四管两瓣膜 + 体循环肺循环两条链 + 动脉血/静脉血只看含氧量
 *   第四节 输血：同型为原则；AB 受容、O 供容（少量缓慢）；成分输血缺什么补什么
 *
 * 本章六大陷阱（判据里逐条钉死）：
 *   ① 动脉里不一定流动脉血，静脉里不一定流静脉血——肺循环里两者正好相反。
 *      判动脉血/静脉血只看含氧量，不看血管名称。
 *   ② 左心室壁最厚，因为要把血液泵到全身；右心室只泵到肺，壁薄。
 *   ③ 心房连静脉、心室连动脉，四个腔一一对应，不能张冠李戴。
 *   ④ 血红蛋白在含氧高的地方与氧结合，在含氧低的地方与氧分离——方向不能反。
 *   ⑤ 成熟红细胞没有细胞核，白细胞有；血小板最小且无核。
 *   ⑥ 安全输血以输同型血为原则；O 型只能少量、缓慢输给其他血型，不能当「万能输血」大量用。
 *
 * 规则表排序原则（与前三章一致）：
 *   ① 否定式 > 肯定式   ② 明确主语 > 语境依赖 > 通用   ③ 易混对先写「错的那个」，再写「对的那个」
 */

import {
  BLOOD_DEF, PLASMA, BLOOD_CELLS, BLOOD_COUNT, HEMOGLOBIN,
  VESSELS, VESSEL_NOTE, HEART, HEART_LINKS, VALVE, HEART_BEAT,
  CIRCULATION, CIRCUIT_NOTE, BLOOD_KIND,
  BLOOD_VOLUME, ABO, TRANSFUSE, COMPONENT,
  PULSE, BP, HARVEY,
  cellOf, vesselOf, circuitOf, canTransfuse, bloodVolume, harveyFlow, cardiacOutput,
} from './blood.mjs';
import { bioCalc, toNum } from './bio_calc.mjs';

const OPT = /^[A-D][.、．]\s*/;

/* ══════════════════════════════════════════════════════════════
   一、陈述规则表
   ══════════════════════════════════════════════════════════════ */

const RULES = [
  /* ── 〇、否定式先写 ─────────────────────────────────────── */

  /* 血液成分 */
  { re: /(血液).{0,10}(由|包括|组成).{0,8}(血浆).{0,6}(和|与).{0,4}(红细胞)(?!.{0,6}(白细胞|血小板|血细胞))/,
    truth: false, why: '血液由血浆和血细胞组成，血细胞包括红细胞、白细胞和血小板三种，不只有红细胞' },
  { re: /(成熟).{0,8}(红细胞).{0,8}(和|与).{0,6}(白细胞).{0,8}(没有|无).{0,4}(细胞核)/,
    truth: false, why: '成熟的红细胞没有细胞核，但白细胞有细胞核' },
  { re: /(白细胞).{0,10}(没有|无).{0,6}(细胞核)/,
    truth: false, why: '白细胞有细胞核，是三种血细胞中唯一有核的' },
  { re: /(血小板).{0,10}(?<!没)(有|具有|含有).{0,6}(细胞核)/,
    truth: false, why: '血小板没有细胞核，形状不规则，是最小的血细胞' },
  { re: /(血浆).{0,12}(主要成分|主要).{0,8}(是).{0,6}(蛋白质)/,
    truth: false, why: '血浆中约 90% 是水，其余主要是蛋白质；主要成分是水，不是蛋白质' },
  { re: /(红细胞).{0,12}(数量|数目).{0,8}(最少)/,
    truth: false, why: '红细胞数量最多；数量最少的是白细胞' },
  { re: /(白细胞).{0,12}(数量|数目).{0,8}(最多)/,
    truth: false, why: '白细胞数量最少；数量最多的是红细胞' },
  { re: /(白细胞).{0,10}(体积|个头|个儿).{0,6}(最小)/,
    truth: false, why: '白细胞体积最大；体积最小的是血小板' },
  { re: /(血小板).{0,10}(体积|个头|个儿).{0,6}(最大)/,
    truth: false, why: '血小板体积最小；体积最大的是白细胞' },
  { re: /(红细胞).{0,10}(呈|是|形状).{0,8}(圆球|球形|球状|圆形)/,
    truth: false, why: '红细胞呈两面凹的圆盘状，不是球形；两面凹能扩大与氧的接触面积' },
  { re: /(血红蛋白).{0,10}(含|含有).{0,6}(镁|钙|锌)/,
    truth: false, why: '血红蛋白是一种含铁的蛋白质，含的是铁，不是镁、钙、锌' },
  { re: /(血红蛋白).{0,16}(含氧|氧含量|氧气).{0,8}(低|少|较低).{0,12}(与氧|和氧).{0,6}(结合)/,
    truth: false, why: '血红蛋白在含氧高的地方与氧结合，在含氧低的地方与氧分离，方向反了' },
  { re: /(血红蛋白).{0,16}(含氧|氧含量|氧气).{0,8}(高|多|较高).{0,12}(与氧|和氧).{0,6}(分离)/,
    truth: false, why: '血红蛋白在含氧高的地方与氧结合，不是分离；含氧低的地方才分离' },
  { re: /(炎症).{0,12}(红细胞|血小板).{0,8}(增多|增加|升高)/,
    truth: false, why: '人体出现炎症时明显增多的是白细胞，不是红细胞或血小板' },
  { re: /(高原).{0,18}(红细胞).{0,8}(减少|降低|变少)/,
    truth: false, why: '高原空气稀薄、含氧量低，为适应缺氧环境，体内红细胞数量会增多而不是减少' },
  { re: /(白细胞).{0,10}(偏低|减少|过少).{0,18}(止血|凝血)/,
    truth: false, why: '止血凝血靠血小板；白细胞偏低影响的是防御功能，不是止血' },
  { re: /(贫血).{0,10}(是|由|因为).{0,10}(白细胞|血小板)/,
    truth: false, why: '贫血是红细胞数量过少或血红蛋白含量过低引起的，与白细胞、血小板无关' },

  /* 血管 */
  { re: /(毛细血管).{0,12}(管壁).{0,8}(最厚|较厚|厚)/,
    truth: false, why: '毛细血管管壁最薄，只由一层扁平上皮细胞构成；管壁最厚的是动脉' },
  { re: /(静脉).{0,10}(管壁).{0,8}(最厚|比动脉厚)/,
    truth: false, why: '静脉管壁较薄、弹性较小；管壁最厚的是动脉' },
  { re: /(动脉).{0,12}(血流|流速|速度).{0,8}(最慢|较慢)/,
    truth: false, why: '动脉血流速度最快；最慢的是毛细血管' },
  { re: /(静脉).{0,12}(血流|流速|速度).{0,8}(最快)/,
    truth: false, why: '静脉血流速度较慢；最快的是动脉' },
  { re: /(毛细血管).{0,12}(血流|流速|速度).{0,8}(最快)/,
    truth: false, why: '毛细血管血流速度最慢，这样才便于与组织细胞充分进行物质交换' },
  { re: /(动脉).{0,12}(管腔|内径).{0,8}(最大)/,
    truth: false, why: '动脉管径由大变小、管腔相对较小；静脉管径由小变大、管腔较大' },
  { re: /(四肢|下肢|上肢|手臂).{0,12}(静脉).{0,14}(动脉瓣)/,
    truth: false, why: '四肢静脉内表面是静脉瓣，不是动脉瓣；动脉里没有瓣膜' },
  { re: /(心房).{0,10}(心室).{0,10}(静脉瓣)/,
    truth: false, why: '心房和心室之间是房室瓣，静脉瓣在四肢静脉内表面' },
  { re: /(静脉瓣).{0,16}(心房|心室).{0,12}(之间)/,
    truth: false, why: '静脉瓣位于四肢静脉内表面；心房与心室之间的是房室瓣' },

  /* 动脉血 / 静脉血 —— 只看含氧量，不看血管名称 */
  { re: /(?<![主肺])(动脉)(里|中|内)?(流|流动|含有|流淌)(的)?(是)?(动脉血)/,
    truth: false, why: '动脉里不一定流动脉血。肺动脉里流的是静脉血，判动脉血/静脉血只看含氧量，不看血管名称' },
  { re: /(?<![肺])(静脉)(里|中|内)?(流|流动|含有|流淌)(的)?(是)?(静脉血)/,
    truth: false, why: '静脉里不一定流静脉血。肺静脉里流的是动脉血，判动脉血/静脉血只看含氧量' },
  { re: /(肺动脉).{0,12}(流|内流|里流|含有).{0,8}(动脉血)/,
    truth: false, why: '肺动脉里流的是静脉血——它把右心室的缺氧血送到肺去换气' },
  { re: /(肺静脉).{0,12}(流|内流|里流|含有).{0,8}(静脉血)/,
    truth: false, why: '肺静脉里流的是动脉血——它在肺里换过气，含氧丰富' },
  { re: /(动脉血).{0,12}(含氧).{0,8}(少|低|较少)/,
    truth: false, why: '动脉血是含氧丰富、颜色鲜红的血；含氧少、颜色暗红的是静脉血' },
  { re: /(静脉血).{0,12}(含氧).{0,8}(多|高|丰富)/,
    truth: false, why: '静脉血是含氧较少、颜色暗红的血；含氧丰富的是动脉血' },

  /* 心脏 */
  { re: /(右心室).{0,12}(壁|腔壁).{0,8}(最厚)/,
    truth: false, why: '左心室壁最厚，因为它要把血液泵到全身；右心室只泵到肺，壁薄' },
  { re: /(左心房).{0,12}(连|通|连接).{0,8}(主动脉)/,
    truth: false, why: '左心房连肺静脉；连主动脉的是左心室' },
  { re: /(右心房).{0,12}(连|通|连接).{0,8}(肺动脉)/,
    truth: false, why: '右心房连上腔静脉和下腔静脉；连肺动脉的是右心室' },
  { re: /(左心室).{0,12}(连|通|连接).{0,8}(肺静脉)/,
    truth: false, why: '左心室连主动脉；连肺静脉的是左心房' },
  { re: /(右心室).{0,12}(连|通|连接).{0,8}(上下腔静脉|上腔静脉|下腔静脉)/,
    truth: false, why: '右心室连肺动脉；连上、下腔静脉的是右心房' },
  { re: /(心脏).{0,12}(位于|在).{0,12}(胸腔).{0,8}(中央偏右|右侧)/,
    truth: false, why: '心脏位于胸腔中央偏左下方，在两肺之间，大小与本人的拳头相近' },
  { re: /(心脏).{0,10}(主要).{0,8}(由|是).{0,8}(上皮组织|结缔组织)/,
    truth: false, why: '心脏主要由肌肉组织构成，心脏壁主要由心肌组成' },
  { re: /(心室).{0,10}(收缩).{0,14}(房室瓣).{0,8}(打开)/,
    truth: false, why: '心室收缩时房室瓣关闭、动脉瓣打开；心房收缩时房室瓣才打开' },

  /* 输血与血量 */
  { re: /(O型).{0,18}(万能).{0,12}(可以|可|能).{0,8}(大量|随意|随便)/,
    truth: false, why: 'O 型血不是万能血。只能少量、缓慢输给其他血型，大量输注会因血浆中的抗 A、抗 B 抗体引发溶血' },
  { re: /(大量|快速|迅速).{0,12}(输入|输给|输).{0,8}(O型)/,
    truth: false, why: '异型输血只能少量、缓慢。大量快速输入 O 型血会引发凝集反应和溶血反应' },
  { re: /(AB型).{0,22}(输给|献血给).{0,8}(任何|所有|其他血型)/,
    truth: false, why: 'AB 型血的人可以接受任何血型，但只能输给 AB 型血的人' },
  { re: /(18).{0,4}(~|～|-|—).{0,4}(60|65).{0,4}(周岁).{0,10}(献血)/,
    truth: false, why: '我国提倡 18~55 周岁的健康公民自愿献血' },
  { re: /(一次|每次).{0,10}(献血).{0,10}(800|1000|1200)/,
    truth: false, why: '健康成年人每次献血 200~300 毫升（不超过 400 毫升）不会影响健康' },
  { re: /(一次失血).{0,10}(不超过).{0,8}(800|1000|1200).{0,6}(毫升).{0,10}(恢复|不影响)/,
    truth: false, why: '一次失血不超过 400 毫升，丧失的血浆和血细胞可在短期内通过自身调节恢复到正常水平' },
  { re: /(血量).{0,16}(体重).{0,8}(1%|2%|3%|5%|10%|20%)/,
    truth: false, why: '成年人的血量大致相当于本人体重的 7%~8%' },

  /* 其他 */
  { re: /(脉搏).{0,12}(是|属于|来自).{0,8}(静脉)/,
    truth: false, why: '脉搏是动脉的搏动。心脏收缩时血液冲击动脉壁，使动脉管壁出现扩张和回位的搏动' },
  { re: /(毛细血管).{0,12}(只允许).{0,8}(白细胞|血浆).{0,6}(单行通过)/,
    truth: false, why: '毛细血管内径很小，只允许红细胞单行通过' },

  { re: /(心室).{0,10}(收缩).{0,16}(血液).{0,12}(由|从).{0,8}(静脉).{0,10}(离开)/,
    truth: false, why: '心室收缩时血液由动脉离开心脏，不是由静脉离开；静脉是回心的' },
  { re: /(采血|抽血|输液|打点滴|针头).{0,26}(毛细血管)/,
    truth: false, why: '采血、输液扎的是静脉，不是毛细血管。静脉分布较浅、压力较小、血流较慢，便于操作' },
  { re: /(大量|快速|迅速).{0,14}(输入|输给|输).{0,12}([AB]{1,2}\s*型)/,
    truth: false, why: '异型输血只能少量、缓慢进行。大量快速输入异型血会引发凝集反应和溶血反应' },
  { re: /(化验|检验|报告单).{0,24}(红细胞).{0,14}(增多|增加|升高)/,
    truth: false, why: '炎症时增多的是白细胞，不是红细胞；红细胞增多与炎症无关' },
  { re: /(红细胞).{0,26}(吞噬)/,
    truth: false, why: '吞噬病原体是白细胞的功能；红细胞负责运输氧' },
  { re: /(所有|任何).{0,12}(公民).{0,12}(均可|都可以|都能).{0,10}(献血)/,
    truth: false, why: '我国提倡 18~55 周岁的健康公民自愿献血，有传染病等不符合健康要求的人不能献血' },
  { re: /(白细胞).{0,22}(不|没有).{0,10}(参与|具有).{0,12}(防御)/,
    truth: false, why: '白细胞正是负责防御和保护的：它能变形穿过毛细血管壁，包围、吞噬病菌' },

  /* ── 一、血液成分与功能 ─────────────────────────────────── */
  { re: /(血液).{0,10}(由|包括).{0,8}(血浆).{0,8}(和|与).{0,6}(血细胞)/,
    truth: true, why: '血液由血浆和血细胞组成，血细胞包括红细胞、白细胞和血小板' },
  { re: /(血浆).{0,16}(水).{0,8}(90%|约占|主要成分|最多)/,
    truth: true, why: '血浆中约 90% 是水，其余主要是蛋白质，还有少量葡萄糖、无机盐等' },
  { re: /(血浆).{0,18}(运载血细胞|运输养料|运输营养物质|运输废物)/,
    truth: true, why: '血浆的主要作用是运载血细胞，运输维持人体生命活动所需的物质和体内产生的废物' },
  { re: /(红细胞).{0,16}(两面凹|双面凹)/,
    truth: true, why: '红细胞呈两面凹的圆盘状，扩大了与氧的接触面积，有利于运输氧' },
  { re: /(红细胞).{0,18}(成熟).{0,10}(没有|无).{0,6}(细胞核)/,
    truth: true, why: '成熟的红细胞没有细胞核，一般只能生存 120 天左右，由骨髓不断产生新的来补充' },
  { re: /(红细胞).{0,18}(血红蛋白).{0,12}(运输氧|运氧|运输氧气)/,
    truth: true, why: '红细胞富含血红蛋白，血红蛋白在含氧高处与氧结合、低处与氧分离，使红细胞能运输氧' },
  { re: /(血红蛋白).{0,18}(含铁|含有铁)/,
    truth: true, why: '血红蛋白是一种含铁的蛋白质，所以缺铁会引起贫血，应多吃含铁和蛋白质丰富的食物' },
  { re: /(血红蛋白).{0,22}(含氧|氧含量|氧气).{0,8}(高|多).{0,14}(结合)/,
    truth: true, why: '血红蛋白在含氧高的地方容易与氧结合，在含氧低的地方容易与氧分离' },
  { re: /(血红蛋白).{0,22}(含氧|氧含量|氧气).{0,8}(低|少).{0,14}(分离)/,
    truth: true, why: '血红蛋白在含氧低的地方容易与氧分离，把氧释放给组织细胞利用' },
  { re: /(白细胞).{0,16}(吞噬|包围)/,
    truth: true, why: '白细胞能通过变形穿过毛细血管壁，集中到病菌入侵部位，将病菌包围、吞噬' },
  { re: /(白细胞).{0,14}(有|具有).{0,6}(细胞核)/,
    truth: true, why: '白细胞有细胞核，是三种血细胞中唯一有核的' },
  { re: /(白细胞).{0,22}(炎症|感染).{0,12}(增多|增加|升高)/,
    truth: true, why: '白细胞数量高于正常值，很可能是身体有了炎症' },
  { re: /(血小板).{0,18}(止血|凝血)/,
    truth: true, why: '血小板在伤口处聚集，释放与血液凝固有关的物质，形成凝血块堵塞伤口而止血' },
  { re: /(血小板).{0,12}(没有|无).{0,6}(细胞核)/,
    truth: true, why: '血小板没有细胞核，形状不规则，是三种血细胞中最小的' },
  { re: /(红细胞).{0,12}(数量|数目).{0,8}(最多)/,
    truth: true, why: '红细胞数量最多；白细胞最少；血小板较多但比红细胞少' },
  { re: /(白细胞).{0,12}(体积|个头|个儿).{0,8}(最大)/,
    truth: true, why: '白细胞体积最大；红细胞中等；血小板最小' },
  { re: /(血小板).{0,12}(体积|个头|个儿).{0,8}(最小)/,
    truth: true, why: '血小板体积最小，形状不规则，在光学显微镜下一般不易观察到' },
  { re: /(贫血).{0,18}(红细胞|血红蛋白).{0,12}(少|低|不足|低于)/,
    truth: true, why: '红细胞数量过少或血红蛋白含量过低都会引起贫血' },
  { re: /(贫血).{0,22}(铁|蛋白质).{0,12}(丰富|多|吃)/,
    truth: true, why: '血红蛋白含铁，贫血的人应多吃含铁和蛋白质丰富的食物' },

  /* ── 二、血管 ───────────────────────────────────────────── */
  { re: /(动脉).{0,12}(管壁).{0,8}(较厚|厚)/,
    truth: true, why: '动脉管壁较厚、弹性大，血流速度快，能把血液从心脏送到身体各部分' },
  { re: /(动脉).{0,16}(弹性).{0,8}(大)/,
    truth: true, why: '动脉管壁较厚、弹性大，能承受心脏泵血时的压力' },
  { re: /(动脉).{0,16}(血流|流速|速度).{0,8}(快)/,
    truth: true, why: '动脉血流速度快；静脉较慢；毛细血管最慢' },
  { re: /(毛细血管).{0,18}(一层).{0,8}(扁平上皮细胞|上皮细胞)/,
    truth: true, why: '毛细血管管壁非常薄，只由一层扁平上皮细胞构成，便于物质交换' },
  { re: /(毛细血管).{0,18}(单行通过)/,
    truth: true, why: '毛细血管内径很小，只允许红细胞单行通过' },
  { re: /(毛细血管).{0,18}(物质交换)/,
    truth: true, why: '毛细血管数量最多、分布最广、管壁最薄、血流最慢，便于血液与组织细胞充分进行物质交换' },
  { re: /(毛细血管).{0,16}(血流|流速|速度).{0,8}(最慢)/,
    truth: true, why: '毛细血管血流速度最慢，为物质交换留出时间' },
  { re: /(静脉).{0,12}(管壁).{0,8}(较薄|薄)/,
    truth: true, why: '静脉管壁较薄、弹性较小、血流速度较慢，把血液从全身送回心脏' },
  { re: /(四肢|下肢|上肢).{0,14}(静脉).{0,14}(静脉瓣)/,
    truth: true, why: '四肢静脉的内表面通常具有静脉瓣，防止血液倒流' },
  { re: /(静脉瓣).{0,16}(防止|阻止).{0,10}(血液倒流|倒流)/,
    truth: true, why: '静脉瓣的作用是防止血液倒流，保证血液只能从身体各部分流回心脏' },
  { re: /(青筋).{0,12}(静脉)/,
    truth: true, why: '手臂上的「青筋」是分布较浅的静脉' },
  { re: /(输液|抽血|采血|打点滴|针头).{0,16}(静脉)/,
    truth: true, why: '输液、抽血都扎静脉：静脉分布较浅、压力较小、血流较慢，便于操作' },
  { re: /(脉搏).{0,12}(动脉)/,
    truth: true, why: '脉搏是动脉的搏动，在体表浅动脉（如腕部桡动脉）上可以摸到' },

  /* ── 三、心脏与循环 ─────────────────────────────────────── */
  { re: /(左心室).{0,12}(壁|腔壁).{0,8}(最厚)/,
    truth: true, why: '左心室壁最厚，与它收缩时把血液输送到全身、输送距离最长相适应' },
  { re: /(左心室).{0,12}(连|通|连接).{0,8}(主动脉)/,
    truth: true, why: '左心室连通主动脉，体循环从这里开始' },
  { re: /(右心室).{0,12}(连|通|连接).{0,8}(肺动脉)/,
    truth: true, why: '右心室连通肺动脉，肺循环从这里开始' },
  { re: /(左心房).{0,12}(连|通|连接).{0,8}(肺静脉)/,
    truth: true, why: '左心房连通肺静脉，接收肺循环回流的含氧丰富的血' },
  { re: /(右心房).{0,12}(连|通|连接).{0,8}(上下腔静脉|上腔静脉|下腔静脉)/,
    truth: true, why: '右心房连通上腔静脉和下腔静脉，接收体循环回流的血' },
  { re: /(房室瓣).{0,18}(心房).{0,8}(流向|流入).{0,8}(心室)/,
    truth: true, why: '房室瓣朝心室方向开，使血液只能由心房流向心室' },
  { re: /(房室瓣).{0,18}(防止|阻止).{0,10}(倒流)/,
    truth: true, why: '房室瓣有防止血液倒流的作用，保证血液只能由心房流向心室' },
  { re: /(动脉瓣).{0,18}(心室).{0,8}(流向|流入).{0,8}(动脉)/,
    truth: true, why: '动脉瓣朝动脉方向开，使血液只能由心室流向动脉' },
  { re: /(心脏).{0,12}(主要).{0,10}(肌肉组织|心肌)/,
    truth: true, why: '心脏主要由肌肉组织构成，心脏壁主要由心肌组成，是推动血液运输的动力器官' },
  { re: /(心脏).{0,16}(胸腔).{0,12}(偏左)/,
    truth: true, why: '心脏位于胸腔中央偏左下方，在两肺之间，大小与本人的拳头相近' },
  { re: /(体循环).{0,12}(起点|开始|出发).{0,8}(左心室)/,
    truth: true, why: '体循环：左心室→主动脉→全身各级动脉→毛细血管网→各级静脉→上、下腔静脉→右心房' },
  { re: /(肺循环).{0,12}(起点|开始|出发).{0,8}(右心室)/,
    truth: true, why: '肺循环：右心室→肺动脉→肺部毛细血管网→肺静脉→左心房' },
  { re: /(体循环).{0,14}(终点|结束|回到|流回).{0,8}(右心房)/,
    truth: true, why: '体循环的终点是右心房' },
  { re: /(肺循环).{0,14}(终点|结束|回到|流回).{0,8}(左心房)/,
    truth: true, why: '肺循环的终点是左心房' },
  { re: /(体循环).{0,40}(动脉血).{0,12}(变|变成).{0,8}(静脉血)/,
    truth: true, why: '体循环中血液流经组织细胞周围的毛细血管网，把氧交给细胞，动脉血变成静脉血' },
  { re: /(肺循环).{0,40}(静脉血).{0,12}(变|变成).{0,8}(动脉血)/,
    truth: true, why: '肺循环中血液在肺泡处获得氧、排出二氧化碳，静脉血变成动脉血' },
  { re: /(主动脉).{0,12}(流|内流|里流|含有).{0,8}(动脉血)/,
    truth: true, why: '主动脉里流动脉血——它刚从肺循环换过气的左心室泵出' },
  { re: /(肺动脉).{0,12}(流|内流|里流|含有).{0,8}(静脉血)/,
    truth: true, why: '肺动脉里流静脉血——它把右心室的缺氧血送到肺去换气' },
  { re: /(肺静脉).{0,12}(流|内流|里流|含有).{0,8}(动脉血)/,
    truth: true, why: '肺静脉里流动脉血——它在肺里换过气，含氧丰富' },
  { re: /(上下腔静脉|上腔静脉|下腔静脉).{0,12}(流|内流|里流|含有).{0,8}(静脉血)/,
    truth: true, why: '上、下腔静脉里流静脉血——它们把全身组织用过的缺氧血送回右心房' },
  { re: /(冠脉|冠状动脉).{0,18}(心脏).{0,12}(自身|自己).{0,10}(营养|氧)/,
    truth: true, why: '冠脉循环给心脏自身输送氧和营养物质并运走废物；心肌不能直接靠心腔里的血供氧' },
  { re: /(冠脉|冠状动脉).{0,20}(狭窄|堵塞|硬化)/,
    truth: true, why: '冠状动脉狭窄或堵塞会使心肌缺血，引起冠心病（心绞痛、心肌梗死）' },

  /* ── 四、输血与血量 ─────────────────────────────────────── */
  { re: /(输血).{0,16}(同型血).{0,12}(原则)/,
    truth: true, why: '安全输血应以输同型血为原则；异型输血只在紧急、无同型血时少量缓慢进行' },
  { re: /(AB型).{0,18}(接受).{0,8}(任何血型)/,
    truth: true, why: 'AB 型血的人可以接受任何血型的血，但只能输给 AB 型血的人' },
  { re: /(O型).{0,18}(少量|缓慢).{0,12}(输给)/,
    truth: true, why: '紧急情况下 O 型血可以少量、缓慢地输给其他血型的人，但不能大量输注' },
  { re: /(成分输血|缺什么补什么)/,
    truth: true, why: '成分输血以「缺什么补什么」为原则，选择性地输入某一成分，提高治疗效果' },
  { re: /(一次失血).{0,12}(不超过).{0,8}(400).{0,8}(毫升)/,
    truth: true, why: '健康成年人一次失血不超过 400 毫升，丧失的血浆和血细胞可在短期内恢复' },
  { re: /(血量).{0,18}(体重).{0,10}(7%|8%)/,
    truth: true, why: '成年人的血量大致相当于本人体重的 7%~8%，约 4.5 升' },
  { re: /(18).{0,4}(~|～|-|—).{0,4}(55).{0,6}(周岁)/,
    truth: true, why: '我国提倡 18~55 周岁的健康公民自愿献血' },
  { re: /(献血).{0,12}(200).{0,8}(~|～|-|—).{0,8}(300|400)/,
    truth: true, why: '健康成年人每次献血 200~300 毫升（一般不超过 400 毫升）不会影响健康' },
  { re: /(心率).{0,12}(脉搏).{0,12}(一致|相同)/,
    truth: true, why: '一分钟脉搏的次数与心率一致，因为脉搏就是心脏搏动传到动脉壁的结果' },
  { re: /(血液).{0,18}(运输).{0,26}(防御).{0,14}(保护)/,
    truth: true, why: '血液不仅具有运输作用，还具有防御和保护作用' },
  { re: /(红细胞).{0,18}(运输氧气|运输氧|运氧)/,
    truth: true, why: '红细胞富含血红蛋白，具有运输氧的功能' },
  { re: /(心肌).{0,18}(收缩).{0,16}(舒张).{0,16}(搏动)/,
    truth: true, why: '心肌收缩和舒张形成心脏的搏动，心脏是推动血液运输的动力器官' },
  { re: /(心脏).{0,18}(推动).{0,14}(血液).{0,14}(动力)/,
    truth: true, why: '心脏是推动血液运输的动力器官' },
  { re: /(全血).{0,18}(血浆).{0,14}(血细胞)/,
    truth: true, why: '全血包含血浆和各种血细胞' },
  { re: /(献血量|献血).{0,24}(不会|不影响).{0,12}(健康|身体)/,
    truth: true, why: '健康成年人每次献血 200~300 毫升不会影响健康，失去的血浆和血细胞会很快恢复' },
  { re: /(毛细血管).{0,18}(数量最多|分布最广)/,
    truth: true, why: '毛细血管数量最多、分布最广，遍布全身各处组织中' },
  { re: /(红细胞|血红蛋白).{0,20}(低|少|不足).{0,26}(贫血)/,
    truth: true, why: '红细胞数量过少或血红蛋白含量过低都会引起贫血' },
  { re: /(白细胞).{0,18}(正常).{0,26}(不|没有).{0,12}(炎症)/,
    truth: true, why: '白细胞数量在正常范围内，说明身体没有炎症' },
  { re: /(血红蛋白).{0,26}(铁|蛋白质).{0,14}(丰富|多)/,
    truth: true, why: '血红蛋白含铁，血红蛋白偏低应多吃含铁和蛋白质丰富的食物' },
  { re: /(经过|通过).{0,12}心脏.{0,10}(2次|两次)/,
    truth: true, why: '药物随血液先经体循环回右心、再经肺循环到左心，然后由体循环送达全身，共经过心脏 2 次' },
  { re: /(左心室).{0,12}(壁).{0,16}(比|厚于).{0,14}(右心室)/,
    truth: true, why: '左心室要把血液泵到全身，右心室只泵到肺，所以左心室壁比右心室壁厚' },
];

/* ══════════════════════════════════════════════════════════════
   二、工具函数
   ══════════════════════════════════════════════════════════════ */

function pickOpt(opts, key) {
  return opts.findIndex(o => String(o).replace(OPT, '').includes(key));
}

function pickAny(opts, keys) {
  for (const k of keys) {
    const i = pickOpt(opts, k);
    if (i >= 0) return i;
  }
  return -1;
}

function finish(opts, idx, chain) {
  if (idx < 0 || idx >= opts.length) return { ans: null, chain: [...chain, '选项里没找到对应项'] };
  return { ans: 'ABCD'[idx], chain };
}

/** 逐条跑规则表，返回第一个命中的判断 */
function judgeStatement(text) {
  const s = String(text || '').replace(OPT, '');
  for (const r of RULES) {
    if (r.re.test(s)) return { truth: r.truth, why: r.why };
  }
  return null;
}

/** 化验单解析：抽出各项目的测定值和参考范围 */
function parseLab(stem) {
  const s = String(stem).replace(/（/g, '(').replace(/）/g, ')').replace(/～/g, '~');
  const out = {};
  for (const k of ['血红蛋白', '红细胞', '白细胞', '血小板']) {
    const re = new RegExp(
      k + '\\s*[:：]?\\s*([0-9]+(?:\\.[0-9]+)?).{0,24}?\\(\\s*([0-9]+(?:\\.[0-9]+)?)\\s*[~\\-—]\\s*([0-9]+(?:\\.[0-9]+)?)'
    );
    const m = s.match(re);
    if (m) out[k] = { v: Number(m[1]), lo: Number(m[2]), hi: Number(m[3]) };
  }
  return out;
}

/** 从化验单偏差推结论关键词 */
function labConclusion(stem) {
  const lab = parseLab(stem);
  const hits = [];
  for (const [k, d] of Object.entries(lab)) {
    if (d.v < d.lo) hits.push({ k, dir: 'low' });
    else if (d.v > d.hi) hits.push({ k, dir: 'high' });
  }
  if (!hits.length) return { hits, keys: [] };
  const keys = [];
  for (const h of hits) {
    if ((h.k === '红细胞' || h.k === '血红蛋白') && h.dir === 'low') keys.push('贫血');
    if (h.k === '白细胞' && h.dir === 'high') keys.push('炎症');
    if (h.k === '血小板' && h.dir === 'low') keys.push('凝血', '止血');
    if (h.k === '血小板' && h.dir === 'high') keys.push('血栓');
  }
  return { hits, keys };
}

/** 血液成分功能映射 */
const FUNC_MAP = [
  { keys: ['吞噬', '包围', '防御', '病菌', '病原体'], cell: '白细胞' },
  { keys: ['止血', '凝血', '凝固', '凝血块'], cell: '血小板' },
  { keys: ['运输氧', '运氧', '携带氧', '运输氧气', '运输部分二氧化碳'], cell: '红细胞' },
  { keys: ['运载血细胞', '运输养料', '运输营养物质', '运输废物', '运输代谢废物'], cell: '血浆' },
];

/** 三种血管的关键词识别 */
const VESSEL_KEYS = [
  { keys: ['青筋', '输液', '抽血', '采血', '打点滴', '针头', '瓣膜', '静脉瓣', '分支流向主干', '送回心脏', '运回心脏'], name: '静脉' },
  { keys: ['单行通过', '一层扁平上皮细胞', '物质交换', '连通于最小的动脉', '最慢', '数量最多', '分布最广'], name: '毛细血管' },
  { keys: ['脉搏', '搏动', '主干流向分支', '喷射', '从心脏送到', '运向全身', '最快', '弹性大'], name: '动脉' },
];

/* ══════════════════════════════════════════════════════════════
   三、主入口
   ══════════════════════════════════════════════════════════════ */

/* 题干主语注入：选项省略主语时（如题干「关于毛细血管的叙述」+ 选项「数量最多，分布最广」），
   把题干的主语补回选项前面再判，否则这些选项永远判不出。 */
const SUBJ = ['毛细血管', '动脉', '静脉', '红细胞', '白细胞', '血小板', '血浆',
  '血红蛋白', '左心室', '右心室', '左心房', '右心房', '房室瓣', '静脉瓣', '心脏'];

function judgeWithSubject(text, stem) {
  const b = String(text).replace(OPT, '');
  const j = judgeStatement(b);
  if (j) return j;
  if (SUBJ.some(s => b.includes(s))) return null;
  const subs = SUBJ.filter(s => String(stem).includes(s));
  if (subs.length !== 1) return null;
  return judgeStatement(subs[0] + b);
}

/** 按陈述逐项判定，返回唯一命中项 */
function pickByStatement(opts, wantFalse, stem, chain) {
  chain.push(wantFalse ? '要找的是错误项' : '要找的是正确项');
  const judged = [];
  for (let i = 0; i < opts.length; i++) {
    const j = judgeWithSubject(opts[i], stem);
    if (!j) continue;
    judged.push({ i, truth: j.truth, why: j.why, text: String(opts[i]).replace(OPT, '') });
  }
  for (const x of judged) chain.push(`${'ABCD'[x.i]}「${x.text}」→ ${x.truth ? '对' : '错'}：${x.why}`);
  const hit = judged.filter(x => x.truth === !wantFalse);
  if (hit.length === 1) return finish(opts, hit[0].i, chain);
  if (hit.length > 1) {
    chain.push(`符合条件的有多项（${hit.map(x => 'ABCD'[x.i]).join('、')}），报疑`);
    return { ans: null, chain };
  }
  return { ans: null, chain: [...chain, '没有一个选项被判出，报疑'] };
}

export function solveBlood(q) {
  const type = q.type;
  const opts = (q.opts || []).map(String);
  const stem = String(q.stem || '');
  const claim = String(q.claim || '');
  const chain = [];

  /* 否定式提问（「错误的是」「不正确的是」）优先：不管 type 是什么，都按「找错误项」处理。
     否则具体题型分支会抢先把某个正确项挑出来。 */
  if (opts.length && /(错误|不正确|不合理|不科学|不符合|不恰当|不对)/.test(stem)) {
    return pickByStatement(opts, true, stem, chain);
  }

  /* ── 血液成分与功能 ─────────────────────────────────── */
  if (type === 'bloodComponent') {
    chain.push('血液 = 血浆 + 血细胞（红细胞、白细胞、血小板）');
    const text = stem + ' ' + opts.map(o => String(o).replace(OPT, '')).join(' ');
    for (const f of FUNC_MAP) {
      if (f.keys.some(k => stem.includes(k))) {
        chain.push(`题干指向「${f.keys.find(k => stem.includes(k))}」→ ${f.cell}`);
        const i = pickOpt(opts, f.cell);
        if (i >= 0) return finish(opts, i, chain);
      }
    }
    /* 「不属于血液功能」→ 找出不属于的那个 */
    if (/(不属于|不是).{0,10}(血液).{0,10}(功能|作用)/.test(stem)) {
      chain.push('血液有运输、防御和保护作用；「进行气体交换」是肺的功能，不属于血液');
      const i = pickAny(opts, ['气体交换', '消化', '呼吸']);
      if (i >= 0) return finish(opts, i, chain);
    }
    /* 问「组成」→ 血浆和血细胞 */
    if (/(组成|成分|由什么|包括)/.test(stem)) {
      const i = pickAny(opts, ['血浆和血细胞', '血浆和血细胞组成']);
      if (i >= 0) return finish(opts, i, chain);
    }
    /* 炎症 → 白细胞增多 */
    if ((/(炎症|阑尾炎|感染|发烧|发热)/.test(stem) && /(高于|增多|增加|升高|明显)/.test(stem))
      || /(白细胞).{0,20}(高于|增多|增加|升高)/.test(stem)) {
      chain.push('人体出现炎症时，白细胞会穿过毛细血管壁集中到病菌入侵部位吞噬病菌，数量明显增多');
      const i = pickOpt(opts, '白细胞');
      if (i >= 0) return finish(opts, i, chain);
      /* 问的是「可能患什么」而不是「哪种细胞」时，答炎症 */
      const j = pickAny(opts, ['炎症', '发炎', '感染']);
      if (j >= 0) return finish(opts, j, chain);
    }
    void text;
  }

  /* ── 某种血细胞的特征 ───────────────────────────────── */
  if (type === 'cellOf') {
    const target = ['红细胞', '白细胞', '血小板', '血浆'].find(n => stem.includes(n));
    if (target) chain.push(`题干问的是${target}`);
    const c = target && cellOf(target);
    if (c) chain.push(`${c.name}：${c.count}、${c.shape}、${c.nucleus}、${c.func}`);
    for (let i = 0; i < opts.length; i++) {
      const j = judgeStatement(opts[i]);
      if (j && j.truth) {
        chain.push(`「${String(opts[i]).replace(OPT, '')}」——${j.why}`);
        return finish(opts, i, chain);
      }
    }
  }

  /* ── 血红蛋白 ───────────────────────────────────────── */
  if (type === 'hemoglobin') {
    chain.push('血红蛋白：一种含铁的蛋白质，在含氧高的地方与氧结合，在含氧低的地方与氧分离');
    for (let i = 0; i < opts.length; i++) {
      const j = judgeStatement(opts[i]);
      if (j && j.truth) {
        chain.push(`「${String(opts[i]).replace(OPT, '')}」——${j.why}`);
        return finish(opts, i, chain);
      }
    }
  }

  /* ── 血常规化验单推断 ───────────────────────────────── */
  if (type === 'bloodCount') {
    const { hits, keys } = labConclusion(stem);
    if (!hits.length) {
      chain.push('题干里没解析出可比较的化验数值，转按陈述判定');
    } else {
      for (const h of hits) {
        chain.push(`${h.k}${h.dir === 'low' ? '低于' : '高于'}参考值 → ${h.dir === 'low' ? '偏低' : '偏高'}`);
      }
      if (keys.length) chain.push(`结论指向：${keys.join(' / ')}`);
      const i = pickAny(opts, keys);
      if (i >= 0) return finish(opts, i, chain);
      return { ans: null, chain: [...chain, '化验结论在选项里没有对应项，报疑'] };
    }
  }

  /* ── 三种血管 ───────────────────────────────────────── */
  if (type === 'vesselOf') {
    const target = ['毛细血管', '动脉', '静脉'].find(n => stem.includes(n));
    if (target) {
      const v = vesselOf(target);
      chain.push(`${v.name}：${v.dir}；${v.wall}；${v.elastic}；${v.speed}；${v.func}`);
      /* 直接问「某血管的作用/功能」时按方向取关键词 */
      if (/(作用|功能|主要)/.test(stem) || /(是|为)$/.test(stem.trim())) {
        const key = v.name === '静脉' ? '送回心脏'
          : v.name === '动脉' ? '送到身体各部分' : '物质交换';
        const i = pickOpt(opts, key);
        if (i >= 0) {
          chain.push(`${v.name}的功能：${v.func}`);
          return finish(opts, i, chain);
        }
      }
    }
    for (let i = 0; i < opts.length; i++) {
      const j = judgeStatement(opts[i]);
      if (j && j.truth) {
        chain.push(`「${String(opts[i]).replace(OPT, '')}」——${j.why}`);
        return finish(opts, i, chain);
      }
    }
  }

  /* ── 判断血管类型 ───────────────────────────────────── */
  if (type === 'vesselIdentify') {
    const text = stem + ' ' + opts.map(o => String(o).replace(OPT, '')).join(' ');
    for (const v of VESSEL_KEYS) {
      const hit = v.keys.find(k => text.includes(k));
      if (hit) {
        chain.push(`出现「${hit}」→ ${v.name}`);
        const i = pickOpt(opts, v.name);
        if (i >= 0) return finish(opts, i, chain);
      }
    }
    chain.push('题干里没有可定位的血管特征词，转按陈述判定');
  }

  /* ── 心脏四腔与连管 ─────────────────────────────────── */
  if (type === 'heartChamber') {
    /* 体循环/肺循环的起点、终点 */
    if (/(体循环).{0,10}(起点|开始|出发)/.test(stem)) {
      chain.push('体循环起点：左心室');
      return finish(opts, pickOpt(opts, '左心室'), chain);
    }
    if (/(肺循环).{0,10}(起点|开始|出发)/.test(stem)) {
      chain.push('肺循环起点：右心室');
      return finish(opts, pickOpt(opts, '右心室'), chain);
    }
    /* 壁最厚 */
    if (/(壁|腔壁).{0,6}(最厚)/.test(stem) || /(最厚).{0,10}(腔|壁)/.test(stem)) {
      chain.push('左心室要把血液泵到全身，输送距离最长，所以壁最厚');
      return finish(opts, pickOpt(opts, '左心室'), chain);
    }
    /* 体循环的动力来源 */
    if (/(体循环).{0,16}(动力)/.test(stem)) {
      chain.push('左心室是体循环的起点，直接通过主动脉向全身供血，是体循环的动力源');
      return finish(opts, pickOpt(opts, '左心室'), chain);
    }
    /* 某腔连什么血管 */
    for (const l of HEART_LINKS) {
      if (stem.includes(l.chamber)) {
        chain.push(`${l.chamber}连通${l.vessel}`);
        const i = pickAny(opts, [l.vessel, l.vessel.replace('和', '、')]);
        if (i >= 0) return finish(opts, i, chain);
        /* 反向问：某血管连哪个腔 */
      }
    }
    for (const l of HEART_LINKS) {
      const vs = l.vessel.split('和');
      if (vs.some(v => v && stem.includes(v))) {
        chain.push(`${l.vessel}连通${l.chamber}`);
        const i = pickOpt(opts, l.chamber);
        if (i >= 0) return finish(opts, i, chain);
      }
    }
    for (let i = 0; i < opts.length; i++) {
      const j = judgeStatement(opts[i]);
      if (j && j.truth) {
        chain.push(`「${String(opts[i]).replace(OPT, '')}」——${j.why}`);
        return finish(opts, i, chain);
      }
    }
  }

  /* ── 瓣膜 ───────────────────────────────────────────── */
  if (type === 'valve') {
    chain.push('房室瓣：心房与心室之间，朝心室开，防止血液倒流回心房');
    chain.push('动脉瓣：心室与动脉之间，朝动脉开，防止血液倒流回心室');
    chain.push('静脉瓣：四肢静脉内表面，防止血液倒流回身体各部分');
    for (let i = 0; i < opts.length; i++) {
      const j = judgeStatement(opts[i]);
      if (j && j.truth) {
        chain.push(`「${String(opts[i]).replace(OPT, '')}」——${j.why}`);
        return finish(opts, i, chain);
      }
    }
  }

  /* ── 循环路径 ───────────────────────────────────────── */
  if (type === 'circuitPath') {
    /* 起点 / 终点 */
    for (const c of CIRCULATION) {
      if (c.name === '冠脉循环') continue;
      if (stem.includes(c.name)) {
        chain.push(`${c.name}：${c.path}`);
        if (/(起点|开始|出发)/.test(stem)) return finish(opts, pickOpt(opts, c.start), chain);
        if (/(终点|结束|回到|流回)/.test(stem)) return finish(opts, pickOpt(opts, c.end), chain);
        if (/(变|变成|变化)/.test(stem)) {
          chain.push(c.change);
          const key = /动脉血/.test(c.change.slice(0, 12)) ? '静脉血' : '动脉血';
          return finish(opts, pickOpt(opts, key), chain);
        }
      }
    }
    /* 药物到达某处经过心脏几次 */
    if (/(经过|通过).{0,10}心脏.{0,6}(几次|多少次)/.test(stem) || /(几次|多少次).{0,8}心脏/.test(stem)) {
      chain.push('药物经小肠吸收或静脉注射后，先随体循环回到右心，再经肺循环到左心，然后由体循环送达全身');
      chain.push('除肺部外，药物到达全身其他部位都要经过心脏 2 次');
      const i = pickAny(opts, ['2次', '两次', '2 次']);
      if (i >= 0) return finish(opts, i, chain);
    }
    /* 药物最先到达哪个腔 */
    if (/(最先|首先|第一个).{0,12}(到达|进入).{0,12}(心脏|哪个腔|哪个心腔)/.test(stem)) {
      if (/(肺|呼吸道|肺泡)/.test(stem)) {
        chain.push('药物经肺进入血液 → 肺静脉 → 左心房，所以最先到达左心房');
        return finish(opts, pickOpt(opts, '左心房'), chain);
      }
      chain.push('口服或静脉注射的药物随静脉血回流 → 上、下腔静脉 → 右心房，所以最先到达右心房');
      return finish(opts, pickOpt(opts, '右心房'), chain);
    }
    for (let i = 0; i < opts.length; i++) {
      const j = judgeStatement(opts[i]);
      if (j && j.truth) {
        chain.push(`「${String(opts[i]).replace(OPT, '')}」——${j.why}`);
        return finish(opts, i, chain);
      }
    }
  }

  /* ── 动脉血 / 静脉血 ─────────────────────────────────── */
  if (type === 'bloodKind') {
    chain.push('判动脉血还是静脉血只看含氧量，不看血管名称');
    chain.push('含氧丰富、颜色鲜红 = 动脉血；含氧较少、颜色暗红 = 静脉血');
    const RULE = [
      { keys: ['肺动脉'], kind: '静脉血' },
      { keys: ['肺静脉'], kind: '动脉血' },
      { keys: ['主动脉'], kind: '动脉血' },
      { keys: ['上下腔静脉', '上腔静脉', '下腔静脉'], kind: '静脉血' },
      { keys: ['左心房', '左心室'], kind: '动脉血' },
      { keys: ['右心房', '右心室'], kind: '静脉血' },
    ];
    for (const r of RULE) {
      const hit = r.keys.find(k => stem.includes(k));
      if (hit) {
        chain.push(`「${hit}」里流${r.kind}`);
        const i = pickOpt(opts, r.kind);
        if (i >= 0) return finish(opts, i, chain);
      }
    }
    for (let i = 0; i < opts.length; i++) {
      const j = judgeStatement(opts[i]);
      if (j && j.truth) {
        chain.push(`「${String(opts[i]).replace(OPT, '')}」——${j.why}`);
        return finish(opts, i, chain);
      }
    }
  }

  /* ── 冠脉循环 ───────────────────────────────────────── */
  if (type === 'coronary') {
    const c = circuitOf('冠脉');
    if (c) {
      chain.push(`冠脉循环：${c.path}`);
      chain.push(c.why);
    }
    for (let i = 0; i < opts.length; i++) {
      const j = judgeStatement(opts[i]);
      if (j && j.truth) {
        chain.push(`「${String(opts[i]).replace(OPT, '')}」——${j.why}`);
        return finish(opts, i, chain);
      }
    }
  }

  /* ── 输血 ───────────────────────────────────────────── */
  if (type === 'transfuse') {
    chain.push('安全输血以输同型血为原则');
    chain.push('AB 型可接受任何血型，但只能输给 AB 型；O 型可少量缓慢输给任何血型，但只能接受 O 型');
    /* 直接问「以输什么血为原则」 */
    if (/(原则)/.test(stem) && /(同型血|什么血|哪种血)/.test(stem)) {
      const i = pickOpt(opts, '同型血');
      if (i >= 0) return finish(opts, i, chain);
    }
    /* AB 型能接受什么 */
    if (/(AB型).{0,18}(接受|可接受|能接受)/.test(stem)) {
      chain.push('AB 型血的人红细胞上同时有 A、B 抗原，血浆中既无抗 A 也无抗 B 抗体，所以可接受任何血型');
      const i = pickAny(opts, ['任何血型', '所有血型', '任何']);
      if (i >= 0) return finish(opts, i, chain);
    }
    /* 血型推理：给受血者/供血者关系 */
    const mA = stem.match(/([ABO]{1,2})\s*型/g);
    if (mA && /(可以|能|输给|接受)/.test(stem)) {
      const types = [...new Set(mA.map(x => x.replace(/\s*型/, '')))];
      chain.push(`题干涉及血型：${types.join('、')}`);
      /* 找出「可以输给」的组合 */
      const mPair = stem.match(/([ABO]{1,2})\s*型.{0,12}(?:输给|输血给|献血给).{0,8}([ABO]{1,2})\s*型/);
      if (mPair) {
        const r = canTransfuse(mPair[2], mPair[1]);
        chain.push(`${mPair[1]} 型输给 ${mPair[2]} 型：${r ? '可以' : '不可以'}`);
      }
    }
    /* 成分输血配对 */
    if (/(烧伤|血浆)/.test(stem) || /(贫血|红细胞悬液)/.test(stem) || /(血小板)/.test(stem)) {
      if (/(大面积烧伤)/.test(stem)) {
        chain.push('大面积烧伤丢失的主要是血浆 → 输血浆');
        const i = pickOpt(opts, '血浆');
        if (i >= 0) return finish(opts, i, chain);
      }
      if (/(严重贫血|贫血患者)/.test(stem)) {
        chain.push('严重贫血缺的是红细胞 → 输浓缩的红细胞悬液');
        const i = pickAny(opts, ['红细胞']);
        if (i >= 0) return finish(opts, i, chain);
      }
      if (/(血小板减少|血友病|不易凝血)/.test(stem)) {
        chain.push('血小板减少或血友病 → 输浓缩的血小板悬液');
        const i = pickAny(opts, ['血小板']);
        if (i >= 0) return finish(opts, i, chain);
      }
    }
    for (let i = 0; i < opts.length; i++) {
      const j = judgeStatement(opts[i]);
      if (j && j.truth) {
        chain.push(`「${String(opts[i]).replace(OPT, '')}」——${j.why}`);
        return finish(opts, i, chain);
      }
    }
  }

  /* ── 血量计算 ───────────────────────────────────────── */
  if (type === 'bloodVolume') {
    chain.push(BLOOD_VOLUME.def);
    chain.push(`成年人血量约占体重 ${BLOOD_VOLUME.ratio}`);
    const mW = stem.match(/([0-9]+(?:\.[0-9]+)?)\s*(?:千克|公斤|kg)/);
    if (mW) {
      const w = Number(mW[1]);
      const b = bloodVolume(w);
      chain.push(`下限 = ${w} × 7% × 1000 = ${b.low} 毫升`);
      chain.push(`上限 = ${w} × 8% × 1000 = ${b.high} 毫升`);
      const lo = toNum(b.low), hi = toNum(b.high);
      const p = opts.findIndex(o => {
        const t = String(o).replace(OPT, '');
        const ns = [...t.matchAll(/([0-9]+(?:\.[0-9]+)?)/g)].map(m => Number(m[1]));
        if (!ns.length) return false;
        return ns.some(n => Math.abs(n - lo) / lo < 0.03) || ns.some(n => Math.abs(n - hi) / hi < 0.03);
      });
      if (p >= 0) return finish(opts, p, chain);
      return { ans: null, chain: [...chain, `算得 ${b.low}~${b.high} 毫升，选项里没有接近的`] };
    }
    /* 没给体重，问区间本身 */
    const p = opts.findIndex(o => {
      const t = String(o).replace(OPT, '');
      return /(7%).{0,4}(8%)/.test(t) || /(7%~8%|7％~8％)/.test(t);
    });
    if (p >= 0) return finish(opts, p, chain);
  }

  /* ── 心率 / 脉搏 ─────────────────────────────────────── */
  if (type === 'pulse') {
    chain.push(PULSE.def);
    chain.push('脉搏是动脉的搏动，一分钟脉搏次数与心率一致');
    const mB = stem.match(/([0-9]+)\s*次\s*\/?\s*分/);
    if (mB && /(脉搏|心率)/.test(stem)) {
      chain.push(`心率 = ${mB[1]} 次/分，所以脉搏也是 ${mB[1]} 次/分`);
      const p = opts.findIndex(o => String(o).replace(OPT, '').includes(mB[1]));
      if (p >= 0) return finish(opts, p, chain);
    }
    for (let i = 0; i < opts.length; i++) {
      const j = judgeStatement(opts[i]);
      if (j && j.truth) {
        chain.push(`「${String(opts[i]).replace(OPT, '')}」——${j.why}`);
        return finish(opts, i, chain);
      }
    }
  }

  /* ── 血压 ───────────────────────────────────────────── */
  if (type === 'bp') {
    chain.push(`收缩压正常范围 ${BP.systolic}；舒张压正常范围 ${BP.diastolic}`);
    chain.push(`≥${BP.high} 为高血压，<${BP.low} 为低血压`);
    const mS = stem.match(/([0-9]+(?:\.[0-9]+)?)\s*\/\s*([0-9]+(?:\.[0-9]+)?)\s*(?:千帕|kPa)/);
    if (mS) {
      const s = Number(mS[1]), d = Number(mS[2]);
      chain.push(`测得收缩压 ${s} 千帕、舒张压 ${d} 千帕`);
      let concl = '正常';
      if (s >= 18.7 || d >= 12) concl = '高血压';
      else if (s < 12 || d < 6.7) concl = '低血压';
      chain.push(`→ ${concl}`);
      const i = pickOpt(opts, concl);
      if (i >= 0) return finish(opts, i, chain);
    }
    for (let i = 0; i < opts.length; i++) {
      const j = judgeStatement(opts[i]);
      if (j && j.truth) {
        chain.push(`「${String(opts[i]).replace(OPT, '')}」——${j.why}`);
        return finish(opts, i, chain);
      }
    }
  }

  /* ── 哈维式流量计算 ─────────────────────────────────── */
  if (type === 'harveyCalc') {
    chain.push(HARVEY.story);
    const mG = stem.match(/([0-9]+(?:\.[0-9]+)?)\s*克/);
    const mB = stem.match(/([0-9]+(?:\.[0-9]+)?)\s*次\s*\/?\s*分/) || stem.match(/([0-9]+(?:\.[0-9]+)?)\s*次/);
    if (mG && mB) {
      const g = Number(mG[1]), b = Number(mB[1]);
      const perHour = harveyFlow(g, b);
      chain.push(`每小时泵血 = 每次搏出量 × 心率 × 60 分钟 ÷ 1000 = ${g} × ${b} × 60 ÷ 1000 = ${perHour} 千克`);
      const target = toNum(perHour);
      const p = opts.findIndex(o => {
        const t = String(o).replace(OPT, '');
        const ns = [...t.matchAll(/([0-9]+(?:\.[0-9]+)?)/g)].map(m => Number(m[1]));
        return ns.some(n => Math.abs(n - target) / target < 0.03);
      });
      if (p >= 0) return finish(opts, p, chain);
      return { ans: null, chain: [...chain, `算得 ${perHour} 千克，选项里没有接近的`] };
    }
    chain.push('题干里没同时给出每次搏出量和心率，报疑');
    return { ans: null, chain };
  }

  /* ── 判断式与综合陈述 ───────────────────────────────── */
  if (type === 'judge') {
    const text = claim || stem;
    const j = judgeStatement(text);
    if (!j) return { ans: null, chain: [...chain, `规则表没覆盖：「${text.slice(0, 40)}」`] };
    chain.push(j.why);
    const want = j.truth ? '√' : '×';
    const i = pickAny(opts.length ? opts : ['√', '×'], [want]);
    if (opts.length && i >= 0) return finish(opts, i, chain);
    return { ans: want, chain };
  }

  if (type === 'pickTrue' || type === 'pickFalse') {
    const wantFalse = type === 'pickFalse' || /(错误|不正确|不合理|不科学|不符合|错误的是)/.test(stem);
    return pickByStatement(opts, wantFalse, stem, chain);
  }

  /* ── 血红蛋白的特性 ─────────────────────────────────── */
  if (type === 'hemoglobin') {
    chain.push('血红蛋白：一种含铁的蛋白质，在含氧高的地方与氧结合，在含氧低的地方与氧分离');
    const i = opts.findIndex(o => {
      const b = String(o).replace(OPT, '');
      const hi = /(含氧|氧气|氧).{0,8}(高|多)/.test(b);
      const lo = /(含氧|氧气|氧).{0,8}(低|少)/.test(b);
      const bind = /结合/.test(b);
      const sep = /分离|分开|脱离/.test(b);
      if (!(hi && lo && bind && sep)) return false;
      /* 方向不能反：先「高→结合」，后「低→分离」 */
      return b.indexOf('结合') < b.indexOf('分离');
    });
    if (i >= 0) return finish(opts, i, chain);
    return { ans: null, chain: [...chain, '选项里没有「高结合、低分离」的表述'] };
  }

  /* ── 兜底：有选项就按「找正确项」试一遍 ─────────────── */
  if (opts.length) {
    chain.push(`未知题型「${type}」，按陈述判定兜底`);
    const judged = [];
    for (let i = 0; i < opts.length; i++) {
      const j = judgeStatement(opts[i]);
      if (!j) continue;
      judged.push({ i, truth: j.truth, why: j.why, text: String(opts[i]).replace(OPT, '') });
    }
    for (const x of judged) chain.push(`${'ABCD'[x.i]}「${x.text}」→ ${x.truth ? '对' : '错'}：${x.why}`);
    const hit = judged.filter(x => x.truth);
    if (hit.length === 1) return finish(opts, hit[0].i, chain);
    return { ans: null, chain: [...chain, `兜底判定命中 ${hit.length} 项，报疑`] };
  }

  return { ans: null, chain: [...chain, `未知题型：${type}`] };
}

/* 供外部复用 */
export { judgeStatement, parseLab, labConclusion, BLOOD_DEF, BLOOD_CELLS, VESSELS, HEART_LINKS, CIRCULATION };
export { cellOf, vesselOf, circuitOf, canTransfuse, bloodVolume, harveyFlow, cardiacOutput, toNum, bioCalc };
