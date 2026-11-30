/**
 * growth_solver.mjs —— 第三单元第二章「被子植物的一生」解题法则层
 *
 * 这一章的知识形态是「过程链 + 映射表 + 条件集」，还带一个真计算（发芽率）。
 * 所以主解法不是查表，是三类运算：
 *   ① 条件判定：某条件在不在「必需」集合里
 *   ② 链序判定：谁先谁后、谁变成谁
 *   ③ 映射判定：A 发育成 B，正查反查都要能算
 *
 * 设计原则沿用前几章：只做能严格算的题型，算不出来返回 null 报疑。
 */

import {
  GERM_ENV, GERM_SELF, GERM_CHAIN, GERM_MAP, GERM_RATE,
  ROOT_TIP, ROOT_GROW, BUD_MAP, BUD_TYPE, STEM_GROW,
  MINERAL, MINERAL_LAWS, SOILLESS,
  FLOWER, POLLEN, FERT_CHAIN, FERT_DEF, FRUIT_MAP, HAND_POLLEN, UNISEX, SEED_COUNT_FACT,
  developsTo, developsFrom, lackSymptom, symptomToLack, rootTipPart, germRate,
} from './growth.mjs';

/* ══════════════════════════════════════════════════════════════════
   主语归一化
   ══════════════════════════════════════════════════════════════════

   规则表的主语写的是结构名（「子房」「胚珠」「胚根」），
   但题目可能用同义说法（「子房壁」「珠被」「小白尖」）。
   这里做两件事：
     ① 把常见别名统一成规范名
     ② 把长名先替换，避免「子房壁」被「子房」抢
   ══════════════════════════════════════════════════════════════════ */

const ALIAS = [
  ['子房壁', '子房壁'],
  ['受精卵', '受精卵'],
  ['受精极核', '受精极核'],
  ['胚珠', '胚珠'],
  ['珠被', '珠被'],
  ['子房', '子房'],
  ['花药', '花药'],
  ['花丝', '花丝'],
  ['柱头', '柱头'],
  ['花柱', '花柱'],
  ['萼片', '萼片'],
  ['花托', '花托'],
  ['花柄', '花柄'],
  ['胚芽', '胚芽'],
  ['胚轴', '胚轴'],
  ['胚根', '胚根'],
  ['子叶', '子叶'],
  ['胚乳', '胚乳'],
  ['种皮', '种皮'],
  ['幼叶', '幼叶'],
  ['芽轴', '芽轴'],
  ['芽原基', '芽原基'],
  ['根冠', '根冠'],
  ['分生区', '分生区'],
  ['伸长区', '伸长区'],
  ['成熟区', '成熟区'],
  ['形成层', '形成层'],
].sort((a, b) => b[0].length - a[0].length);

/** 别名归一：把同义说法换成规范结构名，便于规则统一匹配 */
import { toNum } from './bio_calc.mjs';

export function normalizePart(s) {
  let out = String(s || '');
  /* 「小白尖」是胚根突破种皮的形象说法 */
  out = out.replace(/小白尖/g, '胚根');
  return out;
}

/* ══════════════════════════════════════════════════════════════════
   条件判定
   ══════════════════════════════════════════════════════════════════ */

const ENV_ALIAS = {
  温度: ['温度', '气温', '低温', '高温', '寒冷', '天寒地冻', '温暖'],
  水分: ['水分', '水', '浇水', '潮湿', '湿润', '干旱', '浸种'],
  空气: ['空气', '氧气', '通风', '透气', '松土', '呼吸'],
  光照: ['光照', '阳光', '见光', '光照条件', '光'],
  土壤: ['土壤', '土'],
  肥料: ['肥料', '施肥', '化肥', '无机盐'],
};

function envKey(text) {
  const s = String(text || '');
  let best = null;
  for (const [k, arr] of Object.entries(ENV_ALIAS)) {
    for (const w of arr) {
      if (s.includes(w) && (!best || w.length > best.w.length)) best = { k, w };
    }
  }
  return best ? best.k : null;
}

/** 某个环境条件是否种子萌发所必需 */
export function isEnvNeeded(text) {
  const k = envKey(text);
  if (!k) return null;
  if (GERM_ENV.must.some(m => m.name.includes(k))) return { needed: true, key: k };
  if (GERM_ENV.notMust.some(m => m.name.includes(k))) return { needed: false, key: k };
  return null;
}

/* ══════════════════════════════════════════════════════════════════
   陈述规则表
   ══════════════════════════════════════════════════════════════════

   铁律（前几章反复踩过）：
     ① 否定式规则必须排在肯定式规则前面
        「子房不发育成果实」里的「发育成」会被肯定式抓到
     ② 明确主语的规则 > 通用规则
     ③ 距离 {0,N} 要留够，中文一句话常常二十几个字
   ══════════════════════════════════════════════════════════════════ */

const RULES = [
  /* ══════ 种子萌发的条件 ══════ */
  /* 光照不是必需 —— 否定式在最前，避免「需要光照」被下面的「需要」抓到 */
  { re: /(萌发|发芽).{0,10}(需要|必须|离不开|要有).{0,6}(光照|阳光|光)/,
    truth: false, why: '光照不是种子萌发的必需条件。有的种子见光发芽率高（蚕豆、烟草），有的不见光更高（苋菜）' },
  { re: /(光照|阳光).{0,10}(不是|并非|不影响).{0,10}(萌发|发芽)|(萌发|发芽).{0,10}(不需要|无需|不必).{0,6}(光照|阳光)/,
    truth: true, why: '光照不是种子萌发的必需条件' },
  /* 语序反过来：「在光照条件下才能萌发」——光在前、萌发在后 */
  { re: /(光照|阳光).{0,12}(条件|下).{0,8}(才能|才|方可|方能).{0,4}(萌发|发芽)/,
    truth: false, why: '光照不是种子萌发的必需条件，种子在黑暗条件下也能萌发' },
  { re: /(萌发|发芽).{0,10}(需要|必须|要有).{0,6}土壤/,
    truth: false, why: '土壤不是种子萌发的必需条件，无土栽培能证明植物只需水、无机盐和固着' },
  { re: /(萌发|发芽).{0,10}(需要|必须|要有).{0,6}(肥料|施肥)/,
    truth: false, why: '萌发初期靠种子自身的营养物质，不需要外界肥料' },
  { re: /(水).{0,10}(淹没|浸没|没过).{0,8}种子/,
    truth: false, why: '水淹没种子会使种子缺乏萌发所需的空气，无法进行呼吸，种子不能萌发' },
  { re: /(适宜的温度|一定的水分|充足的空气).{0,20}(都是|均是|是).{0,10}(必需|必要|需要)/,
    truth: true, why: '适宜的温度、一定的水分和充足的空气都是种子萌发所需要的环境条件' },
  { re: /(环境条件|外界条件).{0,14}(适宜|合适|满足).{0,14}(就|便|一定).{0,6}(能|会).{0,4}萌发/,
    truth: false, why: '环境条件适宜还不够，还要自身条件：胚完整、胚是活的、已度过休眠期、子粒饱满' },

  /* ══════ 种子萌发的过程 ══════ */
  /* 否定式在前：「胚芽最先突破种皮」是错的，别被「突破种皮」抓到判成真 */
  /* 前半句对、后半句错的说法：「胚根最先突破种皮发育成茎和叶」——别只看前半句就判真 */
  { re: /(胚根).{0,12}突破种皮.{0,16}(发育成|长成).{0,4}(茎和叶|茎|叶)/,
    truth: false, why: '胚根突破种皮后发育成根，发育成茎和叶的是胚芽' },
  { re: /(胚芽|胚轴|子叶).{0,10}(最先|首先|先).{0,6}突破种皮/,
    truth: false, why: '最先突破种皮的是胚根，胚根发育成根' },
  { re: /(胚根).{0,10}(最先|首先|先).{0,6}突破种皮|(最先|首先).{0,8}突破种皮.{0,6}(是|为).{0,4}胚根/,
    truth: true, why: '种子萌发时胚根最先突破种皮，发育成根' },
  { re: /(萌发).{0,10}(先|首先|第一步).{0,8}(吸收水分|吸水)/,
    truth: true, why: '种子萌发时首先要吸收水分，随后子叶或胚乳中的营养物质转运给胚根、胚芽、胚轴' },
  { re: /(胚芽).{0,8}(发育成|长成).{0,4}根|(胚根).{0,8}(发育成|长成).{0,4}(茎和叶|叶)/,
    truth: false, why: '胚根发育成根，胚芽发育成茎和叶，两者不能颠倒' },
  { re: /(胚芽).{0,8}(发育成|长成).{0,6}(茎和叶|茎|叶)/,
    truth: true, why: '胚芽发育成芽，芽进一步发育成茎和叶' },
  { re: /(胚轴).{0,10}(发育成|伸长).{0,8}(连接根和茎|根和茎|连接)/,
    truth: true, why: '胚轴伸长，发育成连接根和茎的部位' },
  { re: /(子叶|胚乳).{0,30}(发育成|长成).{0,6}(叶|茎|根)/,
    truth: false, why: '子叶和胚乳只提供营养物质，不发育成器官' },
  /* 否定式在前：「胚芽是新植株的幼体」里的「胚」也会被下面的 /(胚)/ 抓到 */
  { re: /(胚芽|胚轴|胚根|胚乳|子叶).{0,8}(是|为).{0,8}(新植物|新植株|新个体).{0,6}(的)?(幼体|雏体)/,
    truth: false, why: '胚才是新植物的幼体；胚芽只是胚的一部分，将来发育成茎和叶' },
  { re: /(胚)(?![芽轴根乳]).{0,6}(是|为).{0,6}(新植物|新植株|新个体).{0,6}(的)?(幼体|雏体)/,
    truth: true, why: '胚是新植物的幼体，由胚芽、胚轴、胚根和子叶组成' },
  /* 出土前只呼吸不光合，有机物减少 —— 这是「先减后增」的完整说法 */
  { re: /(出土|长出叶).{0,10}(之前|以前).{0,16}(有机物).{0,8}(减少|下降|消耗)/,
    truth: true, why: '种子出土前不能进行光合作用制造有机物，只能呼吸作用消耗有机物，所以有机物不断减少' },
  { re: /(萌发).{0,16}有机物.{0,8}(一直|始终|不断).{0,4}(增加|增多)/,
    truth: false, why: '出土前只消耗不制造，有机物先减少；长出绿叶后才开始光合作用制造有机物' },

  /* ══════ 发芽率与抽样 ══════ */
  { re: /(只用|用).{0,6}(四五粒|几粒|少量|少数).{0,10}(测|测定).{0,6}发芽率/,
    truth: false, why: '样本过小准确性差，应随机抽取足量种子（一般100粒），并重复测定2次取3次平均值' },
  { re: /(挑选|挑).{0,8}(个大的|大的|饱满的|完好的).{0,10}(测|测定).{0,6}发芽率/,
    truth: false, why: '抽样必须随机，不能凭主观想法挑选样本，否则结果不能反映总体' },
  { re: /(挑选|挑).{0,8}(损坏|破损|坏的|差的|有病).{0,8}(种子)/,
    truth: false, why: '测发芽率要随机取样，不能专门挑损坏的种子，否则结果不能反映总体' },
  { re: /(发芽率|测定).{0,20}(取|用).{0,8}(最大值|最高值)/,
    truth: false, why: '应重复测定2次，取3次的平均值作为测定结果，不能取最大值' },
  { re: /(提供).{0,16}(萌发|发芽).{0,8}(所需|需要).{0,6}(的)?(环境条件|条件)/,
    truth: true, why: '测发芽率应给种子萌发提供最适宜的条件，否则检测结果不准确' },
  { re: /(发芽率).{0,20}(取|用).{0,8}(平均值|平均)/,
    truth: true, why: '重复测定2次，取3次的平均值作为测定结果' },
  { re: /(抽样检测|抽样).{0,20}(随机|避免主观)/,
    truth: true, why: '抽样检测要随机取样，避免主观因素的影响' },

  /* ══════ 幼根的生长 ══════ */
  /* 否定式在前：「只靠分生区细胞分裂」漏了体积增大 */
  { re: /(幼根|根).{0,12}(生长|长长).{0,20}(只|仅).{0,8}(靠|依靠|由于).{0,10}(分裂|分生区)/,
    truth: false, why: '幼根生长一方面靠分生区细胞分裂增加数量，另一方面靠伸长区细胞体积增大，缺一不可' },
  { re: /(只|仅).{0,6}(靠|依靠).{0,8}(伸长区).{0,10}(体积|伸长)/,
    truth: false, why: '还漏了分生区细胞分裂增加数量' },
  { re: /(幼根|根).{0,12}(生长|长长).{0,30}(分生区).{0,20}(伸长区)/,
    truth: true, why: '幼根生长靠分生区细胞分裂增加数量和伸长区细胞体积增大' },
  { re: /(根).{0,10}(生长).{0,10}(是|指).{0,8}(细胞数量).{0,8}(增多|增加)/,
    truth: false, why: '根生长既包括细胞数量增多（分生区分裂），也包括细胞体积增大（伸长区）' },
  { re: /(体积|变大|变长).{0,14}(是|属于|靠).{0,6}(细胞)?(生长|伸长)/,
    truth: true, why: '细胞体积增大是细胞生长的结果，细胞分化是形成不同组织' },
  { re: /(伸长区).{0,20}(体积).{0,8}(变大|增大|变长).{0,16}(分化).{0,6}(的)?(结果)/,
    truth: false, why: '伸长区细胞体积变大是细胞生长的结果，不是细胞分化。分化是形成不同组织' },
  { re: /(成熟区).{0,16}(是|为).{0,10}(吸收|吸水).{0,10}(水分|水和无机盐).{0,8}(的)?(主要|最主要).{0,4}部位/,
    truth: true, why: '成熟区表皮细胞向外突出形成根毛，大大增加吸收面积，是根吸收水分和无机盐的主要部位' },
  { re: /(分生区).{0,16}(分裂|产生新细胞)/,
    truth: true, why: '分生区细胞很小、排列紧密，具有很强的分裂能力，通过分裂产生新细胞' },
  { re: /(根冠).{0,12}(保护)/,
    truth: true, why: '根冠细胞比较大、排列不够整齐，像一顶帽子套在外面，具有保护作用' },

  /* ══════ 芽与茎 ══════ */
  { re: /(芽).{0,10}(都|均|全).{0,6}(能|会).{0,4}发育成.{0,4}枝条/,
    truth: false, why: '不是所有的芽都发育成枝条。按发育结果分，有叶芽、花芽、混合芽，花芽发育成花' },
  { re: /(芽).{0,10}(中有|含有|具有).{0,6}分生组织/,
    truth: true, why: '芽中有分生组织，芽发育时其细胞分裂和分化形成新的枝条' },
  { re: /(顶芽).{0,20}(顶端)/,
    truth: true, why: '顶芽着生在主干顶端或侧枝顶端；侧芽着生在主干侧面或侧枝侧面' },
  { re: /(侧芽).{0,20}(顶端)/,
    truth: false, why: '侧芽着生在主干侧面或侧枝侧面，不是顶端' },
  { re: /(幼叶).{0,8}(发育成|长成).{0,4}叶/,
    truth: true, why: '叶芽的幼叶发育成叶，芽轴发育成茎，芽原基发育成芽' },
  { re: /(芽轴).{0,8}(发育成|长成).{0,4}茎/,
    truth: true, why: '芽轴发育成茎' },
  { re: /(芽原基).{0,8}(发育成|长成).{0,4}芽/,
    truth: true, why: '芽原基发育成芽' },
  { re: /(茎).{0,16}(加粗).{0,20}(形成层).{0,10}(分裂|分化)/,
    truth: true, why: '加粗生长是茎的形成层（分生组织）细胞不断分裂和分化的结果' },
  { re: /(形成层).{0,20}(加粗)/,
    truth: true, why: '形成层细胞不断分裂和分化，使茎加粗，年轮就反映了这个过程' },
  { re: /(年轮).{0,20}(加粗|形成层)/,
    truth: true, why: '年轮反映了茎加粗生长的过程' },

  /* ══════ 无机盐 ══════ */
  { re: /(无机盐).{0,16}(只有|仅有|就是).{0,10}(含氮|氮.{0,4}磷.{0,4}钾|氮磷钾)/,
    truth: false, why: '需要量最多的是含氮、含磷、含钾的无机盐，但此外还需要许多其他无机盐，如缺硼油菜只开花不结果' },
  { re: /(微量元素|需要量.{0,4}微小).{0,20}(影响|作用).{0,6}(不大|很小|可以忽略)/,
    truth: false, why: '有些无机盐需要量十分微小，但在植物生活中同样起着十分重要的作用' },
  { re: /(肥料|施肥).{0,16}(作用|目的|是).{0,12}(提供|补充).{0,6}有机物/,
    truth: false, why: '肥料的作用主要是给植物的生长提供无机盐，有机物靠光合作用自己制造' },
  { re: /(三要素).{0,12}(是|为).{0,12}(氮、硫、磷|氮硫磷|氮磷硫|氮、磷、硫)/,
    truth: false, why: '植物营养三要素是氮、磷、钾，不是氮、硫、磷' },
  { re: /(三要素).{0,12}(是|为).{0,12}(氮、磷、钾|氮磷钾)/,
    truth: true, why: '植物需要量最多的是含氮、含磷、含钾的无机盐' },
  { re: /(植物).{0,10}(生长).{0,10}(需要|离不开).{0,6}(多种|许多种|各种).{0,4}无机盐/,
    truth: true, why: '植物的生长需要多种无机盐，除了氮磷钾外还需要许多其他种类' },
  { re: /(肥料).{0,10}(作用|目的).{0,10}(提供|补充).{0,6}无机盐/,
    truth: true, why: '肥料的作用主要是给植物的生长提供无机盐' },
  { re: /(移栽|移植).{0,20}(土团|带土)/,
    truth: true, why: '根部带土团是为了保护根毛和幼根，使根仍能吸收水分和无机盐，提高成活率' },
  { re: /(输液|打针).{0,20}(输导组织|导管)/,
    truth: true, why: '针头应插入木质部（输导组织）的导管，输入的液体含水和无机盐' },
  { re: /(无土栽培).{0,20}(营养液)/,
    truth: true, why: '无土栽培是按比例配制营养液来栽培植物，可以更合理地满足不同植物、不同生长期对无机盐的需要' },
  { re: /(过度|过量).{0,8}(施用|使用).{0,6}(化肥).{0,20}(板结|污染|缺氧)/,
    truth: true, why: '过度施用化肥会使土壤板结，化肥流入水域会使藻类大量繁殖，消耗水中氧，造成鱼虾死亡' },

  /* ══════ 花的结构与传粉 ══════ */
  { re: /(雄蕊).{0,20}(没有|不如|不重要).{0,10}雌蕊|(雄蕊).{0,20}(与|和).{0,10}(果实).{0,8}(无关|没有关系)/,
    truth: false, why: '雄蕊的花药里有花粉，花粉中的精子参与受精，与果实和种子的形成直接有关，所以雄蕊和雌蕊都是花的主要结构' },
  { re: /(花).{0,10}(的)?(主要结构|最重要).{0,10}(是|为).{0,8}(雄蕊和雌蕊|雌蕊和雄蕊)/,
    truth: true, why: '花的主要结构是雄蕊和雌蕊，二者与果实和种子的形成直接有关' },
  /* 语序反过来：「雄蕊和雌蕊是番茄花的主要结构」 */
  { re: /(雄蕊和雌蕊|雌蕊和雄蕊).{0,12}(是|为).{0,12}(主要结构|最重要)/,
    truth: true, why: '花的主要结构是雄蕊和雌蕊，二者与果实和种子的形成直接有关' },
  /* 结出果实的前提 */
  { re: /(传粉和受精|传粉、受精|传粉与受精).{0,20}(才能|才|方可).{0,8}(结|形成|发育).{0,6}果实/,
    truth: true, why: '植物必须完成传粉和受精，子房才能发育成果实' },
  /* 胚珠数：果实种子数反推。「番茄有1枚胚珠」错，因为番茄果实里有多粒种子 */
  { re: /(1|一).{0,2}(枚|个).{0,2}胚珠/,
    truth: false,
    onlyIf: (ctx, str) => {
      const m = str.match(new RegExp(`(${Object.keys(SEED_COUNT_FACT).join('|')})`));
      return !!(m && SEED_COUNT_FACT[m[1]] === 'many');
    },
    why: '一个胚珠发育成一粒种子。果实里有多粒种子的植物（如番茄、木瓜），子房里就有多枚胚珠' },
  { re: /(雌蕊).{0,10}(由|包括|包含).{0,20}(柱头|花柱|子房)/,
    truth: true, why: '雌蕊由柱头、花柱和子房组成' },
  { re: /(雄蕊).{0,10}(由|包括|包含).{0,20}(花药|花丝)/,
    truth: true, why: '雄蕊由花药和花丝组成，花药里有花粉' },
  { re: /(子房).{0,10}(内|中|里).{0,10}(有|含有).{0,6}胚珠/,
    truth: true, why: '雌蕊下部的子房里有胚珠，胚珠里有卵细胞' },
  { re: /(花药).{0,10}(里|中|内).{0,10}(有|含有).{0,6}花粉/,
    truth: true, why: '雄蕊的花药里面有花粉，花粉成熟后花药自然裂开散放出花粉' },
  { re: /(自花传粉).{0,30}(同一朵花|同一朵)/,
    truth: true, why: '一朵花的花粉落到同一朵花的柱头上，叫自花传粉；小麦、水稻、豌豆能进行自花传粉' },
  { re: /(风媒花).{0,30}(艳丽|鲜艳|香味|芳香的)/,
    truth: false, why: '风媒花一般比较小，没有艳丽的色彩和香味，但花粉多而轻盈，柱头常有分叉和黏液' },
  { re: /(虫媒花).{0,30}(蜜腺|鲜艳|芳香|气味)/,
    truth: true, why: '虫媒花靠颜色和气味吸引昆虫，子房基部还生有蜜腺' },
  { re: /(传粉).{0,10}(是|指).{0,10}花粉.{0,16}(落到|落在).{0,10}柱头/,
    truth: true, why: '花粉从花药中散放而落到雌蕊柱头上的过程，叫做传粉' },
  { re: /(受精).{0,10}(是|指).{0,16}(精子|精子和卵细胞).{0,10}(结合|融合)/,
    truth: true, why: FERT_DEF },

  /* ══════ 果实和种子的形成 ══════ */
  /* 否定式与颠倒式都排在正确映射前面 */
  /* 「子房中的胚珠发育成种子」是对的，别让「子房…发育成…种子」把它吃掉 */
  { re: /(子房)(?!.{0,8}胚珠).{0,10}(发育成|变成).{0,4}种子|(胚珠).{0,10}(发育成|变成).{0,4}果实/,
    truth: false, why: '子房发育成果实，胚珠发育成种子，两者不能颠倒' },
  { re: /(子房壁).{0,10}(发育成|变成).{0,4}种子|(胚珠).{0,10}(发育成|变成).{0,4}果皮/,
    truth: false, why: '子房壁发育成果皮，胚珠发育成种子' },
  { re: /(受精卵).{0,10}(发育成|变成).{0,4}(种子|果实|胚乳)/,
    truth: false, why: '受精卵发育成胚' },
  { re: /(子房).{0,10}(发育成|变成).{0,4}果实/,
    truth: true, why: '受精完成后只有子房继续发育成为果实' },
  { re: /(子房壁).{0,10}(发育成|变成).{0,4}果皮/,
    truth: true, why: '子房壁发育成果皮' },
  { re: /(胚珠).{0,10}(发育成|变成).{0,4}种子/,
    truth: true, why: '子房里面的胚珠发育成种子' },
  { re: /(受精卵).{0,10}(发育成|变成).{0,4}胚/,
    truth: true, why: '胚珠里面的受精卵发育成胚' },
  { re: /(果皮).{0,10}(由|是).{0,10}子房壁.{0,6}(发育|形成)/,
    truth: true, why: '果皮由子房壁发育而来' },
  { re: /(受精).{0,10}(完成后|后).{0,40}(花瓣|雄蕊|柱头|花柱).{0,20}(继续|仍|还|依然).{0,8}(发育|生长|存在)/,
    truth: false, why: '受精完成后花瓣、雄蕊、柱头和花柱都完成历史使命而纷纷凋落，只有子房继续发育' },
  { re: /(受精).{0,10}(完成后|后).{0,40}(花瓣|雄蕊|柱头|花柱).{0,20}(凋落|凋谢|脱落)/,
    truth: true, why: '受精完成后，花瓣、雄蕊以及柱头和花柱都完成了历史使命而纷纷凋落，只有子房继续发育' },
  { re: /(子房).{0,20}(不|没有).{0,6}(发育|继续发育)/,
    truth: false, why: '受精完成后子房继续发育成果实' },

  /* 种子数 = 胚珠数 */
  { re: /(种子).{0,10}(数目|数量|多少).{0,16}(取决于|由|决定于).{0,10}胚珠/,
    truth: true, why: '一个胚珠发育成一粒种子，所以种子数等于胚珠数' },
  { re: /(果实|果实中).{0,10}(有|含).{0,6}(许多|多|多粒).{0,6}种子.{0,20}(多个|多枚|许多).{0,6}胚珠/,
    truth: true, why: '果实中有多粒种子，说明子房中有多枚胚珠' },
  { re: /(种子).{0,10}(数目|数量).{0,16}(取决于|由).{0,10}(子房|子房壁)/,
    truth: false, why: '种子数取决于胚珠数，不是子房数' },

  /* 传粉不足 */
  /* 否定式在前：「玉米缺粒是因为缺少含硼的无机盐」也含「玉米…缺粒」，宽规则会先抢 */
  { re: /(缺粒|空瘪|瘪粒).{0,24}(因为|由于|是).{0,12}(缺少|缺乏|缺).{0,8}(无机盐|硼|氮|磷|钾)/,
    truth: false, why: '玉米果穗缺粒、向日葵子粒空瘪主要是传粉不足引起的，不是缺少无机盐' },
  { re: /(玉米).{0,10}(缺粒|果穗缺粒)|(向日葵).{0,10}(空瘪|子粒空瘪)/,
    truth: true, why: '玉米果穗缺粒、向日葵子粒空瘪，主要是由于传粉不足引起的' },
  { re: /(传粉不足).{0,20}(人工辅助授粉)/,
    truth: true, why: '为了弥补自然状态下传粉的不足，人们常给植物进行人工辅助授粉' },
  { re: /(阴雨|雨水过多|连绵).{0,20}(减产|产量下降|传粉不足)/,
    truth: true, why: '阴雨连绵会影响昆虫活动和风力传粉，花粉被冲刷流失，导致传粉不足而减产' },

  /* 单性花 */
  { re: /(黄瓜|南瓜|丝瓜).{0,16}(花).{0,20}(不结果|不会结果)/,
    truth: true, why: '黄瓜、南瓜、丝瓜的花是单性花，雄花只有雄蕊没有子房，不能发育成果实' },
  { re: /(雄花).{0,16}(没有|无).{0,6}子房/,
    truth: true, why: '雄花只有雄蕊，没有子房，不能发育成果实' },
];

/**
 * 判一条陈述的真伪。
 * @param {string} s    陈述
 * @param {string} stem 题干（给需要语境的规则用）
 */
export function judgeGrowthStatement(s, stem) {
  const str = normalizePart(s);
  const ctx = normalizePart(stem || '');
  for (const r of RULES) {
    const m = str.match(r.re);
    if (!m) continue;
    if (r.onlyIf && !r.onlyIf(ctx, str)) continue;
    return { truth: r.truth, hit: m[0], why: r.why };
  }
  return null;
}

/* ══════════════════════════════════════════════════════════════════
   主解法
   ══════════════════════════════════════════════════════════════════ */

export function solveGrowth(q) {
  const chain = [];
  const opts = q.opts || [];
  const type = q.type;

  /* ── 某个环境条件是不是必需 ── */
  if (type === 'germEnv') {
    const r = isEnvNeeded(q.feature || q.stem);
    if (!r) return { ans: null, chain: [`认不出「${q.feature}」属于哪类条件`] };
    const must = GERM_ENV.must.find(m => m.name.includes(r.key));
    const notMust = GERM_ENV.notMust.find(m => m.name.includes(r.key));
    chain.push(r.needed
      ? `「${r.key}」是必需条件：${must.why}`
      : `「${r.key}」不是必需条件：${notMust.why}`);
    if (!opts.length) return { ans: r.needed, chain };
    /* 选项形式：问需要什么条件，选含该条件名的那个 */
    const p = opts.findIndex(o => String(o).includes(r.key));
    if (p < 0) return { ans: r.needed, chain: [...chain, `选项里没有「${r.key}」`] };
    return { ans: 'ABCD'[p], chain: [...chain, `→ 选 ${'ABCD'[p]}`] };
  }

  /* ── 某材料能不能萌发（自身条件） ── */
  if (type === 'germSelf') {
    const s = String(q.material || q.stem || '');
    const bad = [
      { re: /大米|精米|米粉|面粉/, why: '大米是水稻种子加工后的产物，种皮和胚被破坏，只剩胚乳，没有完整的胚，不能萌发' },
      { re: /煮熟|蒸熟|炒熟|烤过|高温处理/, why: '高温使胚死亡，不能萌发' },
      { re: /干瘪|瘪粒|空壳|不饱满/, why: '干瘪的种子营养物质不足，不能萌发' },
      { re: /虫咬|被咬|咬坏|破损|切去|切除/, why: '被昆虫咬坏胚的种子不能萌发' },
      { re: /储存.{0,6}(过长|太久|多年)|陈年|陈旧/, why: '储存时间过长的种子胚已经死亡，不能萌发' },
      { re: /休眠/, why: '处于休眠期的种子即使条件适宜也不萌发' },
    ];
    const checkOne = (txt) => {
      for (const b of bad) {
        const m = String(txt).match(b.re);
        if (m) return { can: false, hit: m[0], why: b.why };
      }
      return { can: true };
    };
    /* 有选项时：逐项判，找出唯一「不能萌发」的（或唯一能萌发的） */
    if (opts.length) {
      const cannot = [], can = [];
      for (let i = 0; i < opts.length; i++) {
        const body = String(opts[i]).replace(/^[A-D][.、．]\s*/, '');
        const r0 = checkOne(body);
        chain.push(`选项 ${'ABCD'[i]}「${body}」→ ${r0.can ? '可以萌发' : `不能萌发（${r0.why}）`}`);
        (r0.can ? can : cannot).push(i);
      }
      const askCannot = /不可能|不能萌发|不会萌发/.test(String(q.stem || ''));
      const pool = askCannot ? cannot : can;
      if (pool.length === 1) return { ans: 'ABCD'[pool[0]], chain: [...chain, `唯一符合的是 ${'ABCD'[pool[0]]}`] };
      return { ans: null, chain: [...chain, pool.length ? `${pool.length} 项都符合` : '没有符合的选项'] };
    }
    const r0 = checkOne(s);
    chain.push(r0.can ? `「${s}」没有命中任何「自身条件不满足」的情形` : `「${r0.hit}」→ 自身条件不满足：${r0.why}`);
    return { ans: r0.can, chain };
  }

  /* ── 萌发过程：最先突破种皮的是 / 某结构发育成什么 ── */
  if (type === 'germProcess') {
    const s = String(q.stem || '');
    if (/最先|首先|先.{0,4}突破种皮/.test(s)) {
      chain.push('种子萌发时胚根最先突破种皮，发育成根');
      if (!opts.length) return { ans: '胚根', chain };
      const p = opts.findIndex(o => String(o).includes('胚根'));
      if (p < 0) return { ans: null, chain: [...chain, '选项里没有「胚根」'] };
      return { ans: 'ABCD'[p], chain: [...chain, `→ 选 ${'ABCD'[p]}`] };
    }
    if (/第一步|首先|先/.test(s) && /吸水|吸收水分/.test(s)) {
      chain.push('种子萌发的第一步是吸收水分');
      return { ans: '吸水', chain };
    }
    const part = q.part || (s.match(/(胚根|胚轴|胚芽|子叶|胚乳|种皮)/) || [])[1];
    if (part) {
      const to = developsTo(part);
      if (!to) return { ans: null, chain: [...chain, `「${part}」的发育去向不在表里`] };
      chain.push(`${part} → ${to}`);
      if (!opts.length) return { ans: to, chain };
      const p = opts.findIndex(o => String(o).includes(String(to).replace(/[（(].*/, '')));
      if (p < 0) return { ans: null, chain: [...chain, `选项里没有「${to}」`] };
      return { ans: 'ABCD'[p], chain: [...chain, `→ 选 ${'ABCD'[p]}`] };
    }
    return { ans: null, chain: ['题干里没抽到要问的结构'] };
  }

  /* ── 发芽率：计算 ── */
  if (type === 'germRate') {
    const r = germRate(q.germinated, q.tested);
    if (!r) return { ans: null, chain: [`参数不合法：发芽 ${q.germinated}，供检 ${q.tested}`] };
    /* rate 是数学层给的精确串：能整除就是整数，除不尽是分数。落地才转小数。 */
    const approx = toNum(r.rate);
    const shown = Number.isFinite(approx) && String(approx) !== String(r.rate)
      ? `${r.rate}%（约 ${approx.toFixed(1)}%）` : `${r.rate}%`;
    chain.push(`发芽率 = ${r.expr} = ${shown}`);
    return { ans: r.rate, chain };
  }

  /* ── 根尖某区 ── */
  if (type === 'rootTip') {
    const s = String(q.stem || '');
    /* 「四最」按问法定位，不靠选项猜 */
    const asks = [
      { re: /吸收(水分|水和无机盐).{0,10}(主要|最主要)/, part: '成熟区', why: '成熟区有大量根毛，大大增加吸收面积' },
      { re: /(分裂|细胞数目|数量增加).{0,10}(最|旺盛|主要)|细胞分裂最旺盛/, part: '分生区', why: '分生区细胞小、排列紧密，具有很强的分裂能力' },
      { re: /(伸长|生长).{0,6}(最快|迅速)|根伸长最快/, part: '伸长区', why: '伸长区细胞迅速伸长，是根伸长最快的地方' },
      { re: /(保护).{0,10}(作用)|像.{0,4}帽子/, part: '根冠', why: '根冠细胞大、排列不整齐，像帽子套在外面，起保护作用' },
    ];
    for (const a of asks) {
      const m = s.match(a.re);
      if (!m) continue;
      chain.push(`问「${m[0]}」→ ${a.part}：${a.why}`);
      if (!opts.length) return { ans: a.part, chain };
      const p = opts.findIndex(o => String(o).includes(a.part));
      if (p < 0) return { ans: null, chain: [...chain, `选项里没有「${a.part}」`] };
      return { ans: 'ABCD'[p], chain: [...chain, `→ 选 ${'ABCD'[p]}`] };
    }
    /* 问某个区的功能 */
    const part = q.part || (s.match(/(根冠|分生区|伸长区|成熟区)/) || [])[1];
    if (part) {
      const z = rootTipPart(part);
      if (!z) return { ans: null, chain: [...chain, `不认识根尖部位「${part}」`] };
      chain.push(`${part}：${z.func}`);
      return { ans: z.func, chain };
    }
    return { ans: null, chain: ['题干里没定位到问根尖哪个区'] };
  }

  /* ── 幼根为什么能长长 ── */
  if (type === 'rootGrow') {
    chain.push('幼根生长 = 分生区细胞分裂增加数量 + 伸长区细胞体积增大');
    chain.push(`两个原因：${ROOT_GROW.reasons.join('；')}`);
    if (!opts.length) return { ans: ROOT_GROW.reasons, chain };
    /* 选项里同时含分生区（或分裂）和伸长区（或体积增大）才算对 */
    const hits = [];
    for (let i = 0; i < opts.length; i++) {
      const body = String(opts[i]).replace(/^[A-D][.、．]\s*/, '');
      const a = /分生区|分裂|数量/.test(body);
      const b = /伸长区|体积|伸长/.test(body);
      chain.push(`选项 ${'ABCD'[i]}「${body}」→ 分裂增数量=${a ? '有' : '缺'}，体积增大=${b ? '有' : '缺'}`);
      if (a && b) hits.push(i);
    }
    if (hits.length === 1) return { ans: 'ABCD'[hits[0]], chain: [...chain, `→ 选 ${'ABCD'[hits[0]]}`] };
    return { ans: null, chain: [...chain, hits.length ? `${hits.length} 项都同时具备` : '没有选项同时具备两个原因'] };
  }

  /* ── 芽的结构 → 发育成什么 ── */
  if (type === 'budMap') {
    const part = q.part || (String(q.stem || '').match(/(幼叶|芽轴|芽原基)/) || [])[1];
    if (!part) return { ans: null, chain: ['题干里没抽到芽的结构'] };
    const to = BUD_MAP[part];
    chain.push(`${part} → ${to}`);
    if (!opts.length) return { ans: to, chain };
    const p = opts.findIndex(o => String(o).includes(to));
    if (p < 0) return { ans: null, chain: [...chain, `选项里没有「${to}」`] };
    return { ans: 'ABCD'[p], chain: [...chain, `→ 选 ${'ABCD'[p]}`] };
  }

  /* ── 茎加粗 ── */
  if (type === 'stemGrow') {
    chain.push(STEM_GROW.cause);
    if (!opts.length) return { ans: '形成层', chain };
    const p = opts.findIndex(o => String(o).includes('形成层'));
    if (p < 0) return { ans: null, chain: [...chain, '选项里没有「形成层」'] };
    return { ans: 'ABCD'[p], chain: [...chain, `→ 选 ${'ABCD'[p]}`] };
  }

  /* ── 缺某元素 → 症状（正查） ── */
  if (type === 'mineral') {
    const elem = String(q.elem || '').replace(/[的无机盐含盐]/g, '');
    const sym = lackSymptom(elem);
    if (!sym) return { ans: null, chain: [`不认识无机盐「${q.elem}」`] };
    chain.push(`缺${elem}：${sym.join('、')}`);
    if (!opts.length) return { ans: sym, chain };
    const p = opts.findIndex(o => sym.some(x => String(o).includes(x.replace(/^(植株|叶片|茎秆)/, ''))));
    if (p < 0) return { ans: null, chain: [...chain, '选项里没有对应症状'] };
    return { ans: 'ABCD'[p], chain: [...chain, `→ 选 ${'ABCD'[p]}`] };
  }

  /* ── 症状 → 缺什么元素（反查，支持多元素排列题） ── */
  if (type === 'mineralReverse') {
    const items = q.items || [];
    if (!items.length) return { ans: null, chain: ['没有给出要反查的症状条目'] };
    const elems = q.elems || ['氮', '磷', '钾', '硼'];
    const marks = '①②③④⑤⑥⑦⑧';
    const order = [];
    for (const it of items) {
      const r = symptomToLack(it.sym);
      if (!r) return { ans: null, chain: [...chain, `「${it.crop}：${it.sym}」反查不出元素`] };
      if (r.ambiguous) return { ans: null, chain: [...chain, `「${it.sym}」症状可对应多个元素：${r.ambiguous.join('、')}，判不出`] };
      const idx = elems.indexOf(r.elem);
      chain.push(`${it.crop}「${it.sym}」→ 缺${r.elem}（${marks[idx]}）`);
      order.push(idx);
    }
    const key = order.map(i => marks[i]).join('');
    chain.push(`四者依次缺：${key}`);
    if (!opts.length) return { ans: order.map(i => elems[i]), chain };
    const p = opts.findIndex(o => {
      const body = String(o).replace(/^[A-D][.、．]\s*/, '');
      return body.replace(/\s/g, '') === key;
    });
    if (p < 0) return { ans: null, chain: [...chain, `选项里没有「${key}」`] };
    return { ans: 'ABCD'[p], chain: [...chain, `→ 选 ${'ABCD'[p]}`] };
  }

  /* ── 花的结构 ── */
  if (type === 'flowerPart') {
    const s = String(q.stem || '');
    /* 问雌蕊/雄蕊由哪几部分组成 —— 常给编号选项 */
    const askPistil = /雌蕊/.test(s) && /(表示|组成|包括|包含)/.test(s);
    const askStamen = /雄蕊/.test(s) && /(表示|组成|包括|包含)/.test(s) && !/雌蕊/.test(s);
    if (askPistil || askStamen) {
      const want = askPistil ? ['柱头', '花柱', '子房'] : ['花药', '花丝'];
      chain.push(`${askPistil ? '雌蕊' : '雄蕊'}由${want.join('、')}组成`);
      /* 编号选项：q.map 给出「①=花药」这类映射，逐项比对 */
      const map = q.map || {};
      const okNums = Object.entries(map).filter(([, v]) => want.some(w => String(v).includes(w))).map(([k]) => k);
      chain.push(`图中属于它的编号：${okNums.join('')}`);
      const p = opts.findIndex(o => {
        const body = String(o).replace(/^[A-D][.、．]\s*/, '');
        const nums = [...body.matchAll(/[①②③④⑤⑥⑦⑧⑨]/g)].map(m => m[0]);
        if (!nums.length) return false;
        return nums.length === okNums.length && nums.every(n => okNums.includes(n));
      });
      if (p < 0) return { ans: null, chain: [...chain, '没有选项与这个组成一致'] };
      return { ans: 'ABCD'[p], chain: [...chain, `→ 选 ${'ABCD'[p]}`] };
    }
    /* 问主要结构 */
    if (/(主要结构|最重要)/.test(s)) {
      chain.push(`花的主要结构是${FLOWER.main.join('和')}：${FLOWER.mainWhy}`);
      if (!opts.length) return { ans: FLOWER.main, chain };
      const p = opts.findIndex(o => {
        const body = String(o).replace(/^[A-D][.、．]\s*/, '');
        return FLOWER.main.every(m => body.includes(m));
      });
      if (p < 0) return { ans: null, chain: [...chain, '选项里没有「雄蕊和雌蕊」'] };
      return { ans: 'ABCD'[p], chain: [...chain, `→ 选 ${'ABCD'[p]}`] };
    }
    /* 问某结构的功能 */
    const part = q.part || (s.match(/(花药|花丝|柱头|花柱|子房壁|子房|胚珠|萼片|花托|花柄)/) || [])[1];
    if (part) {
      const func = {
        花药: '里面有花粉', 花丝: '支持花药', 柱头: '接受花粉', 花柱: '连接柱头和子房',
        子房: '内有胚珠，将来发育成果实', 子房壁: '将来发育成果皮', 胚珠: '内有卵细胞，将来发育成种子',
        萼片: '保护花蕾', 花托: '着生花的各部分', 花柄: '连接花和茎',
      }[part];
      if (!func) return { ans: null, chain: [...chain, `不认识花的结构「${part}」`] };
      chain.push(`${part}：${func}`);
      return { ans: func, chain };
    }
    return { ans: null, chain: ['题干里没定位到问花的哪个结构'] };
  }

  /* ── 受精过程顺序 ── */
  if (type === 'fertOrder') {
    chain.push(`受精过程：${FERT_CHAIN.map(s => s.what).join(' → ')}`);
    chain.push(`定义：${FERT_DEF}`);
    if (!opts.length) return { ans: FERT_CHAIN.map(s => s.what), chain };
    /* 选项给一段顺序描述，检查是否与链一致 */
    const hits = [];
    for (let i = 0; i < opts.length; i++) {
      const body = String(opts[i]).replace(/^[A-D][.、．]\s*/, '');
      const idxs = [];
      for (const kw of ['柱头', '花粉管', '花柱', '子房', '胚珠', '受精卵']) {
        const at = body.indexOf(kw);
        if (at >= 0) idxs.push({ kw, at });
      }
      const sorted = idxs.every((x, j) => j === 0 || x.at > idxs[j - 1].at);
      chain.push(`选项 ${'ABCD'[i]}：${idxs.map(x => x.kw).join('→')}${sorted ? '（顺序符合）' : '（顺序错乱）'}`);
      if (sorted && idxs.length >= 3) hits.push(i);
    }
    if (hits.length === 1) return { ans: 'ABCD'[hits[0]], chain: [...chain, `→ 选 ${'ABCD'[hits[0]]}`] };
    return { ans: null, chain: [...chain, hits.length ? `${hits.length} 项顺序都符合` : '没有选项顺序符合'] };
  }

  /* ── 子房 → 果实映射（正查/反查） ── */
  if (type === 'fruitMap') {
    const s = String(q.stem || '');
    /* 反查：「果皮由什么发育来」 */
    const rev = s.match(/(果实|果皮|种子|胚).{0,10}(由|是).{0,10}(什么|哪).{0,6}(发育|形成)/);
    if (rev) {
      const from = developsFrom(rev[1]);
      if (!from) return { ans: null, chain: [`「${rev[1]}」的来源不在表里`] };
      chain.push(`${rev[1]} ← ${from}`);
      if (!opts.length) return { ans: from, chain };
      const p = opts.findIndex(o => String(o).includes(from));
      if (p < 0) return { ans: null, chain: [...chain, `选项里没有「${from}」`] };
      return { ans: 'ABCD'[p], chain: [...chain, `→ 选 ${'ABCD'[p]}`] };
    }
    /* 「能发育成果实的是（ ）」——问的是哪个结构，不是「子房发育成什么」。
       这个方向必须单独判：题干里虽然也出现了「果实」，但答案要找的是它的来源。 */
    const which = s.match(/(?:能|可以|将来|最终).{0,8}(?:发育成|变成|形成).{0,4}(果实|果皮|种子|胚).{0,6}(?:的是|的结构)/);
    if (which) {
      const from = developsFrom(which[1]);
      if (!from) return { ans: null, chain: [`「${which[1]}」的来源不在表里`] };
      chain.push(`问的是「哪个结构发育成${which[1]}」→ ${which[1]} ← ${from}`);
      if (!opts.length) return { ans: from, chain };
      const p = opts.findIndex(o => {
        const body = String(o).replace(/^[A-D][.、．]\s*/, '');
        return body.includes(from);
      });
      if (p < 0) return { ans: null, chain: [...chain, `选项里没有「${from}」`] };
      return { ans: 'ABCD'[p], chain: [...chain, `→ 选 ${'ABCD'[p]}`] };
    }
    /* 正查：「子房发育成什么」 */
    const part = q.part || (s.match(/(子房壁|子房|胚珠|受精卵|珠被)/) || [])[1];
    if (!part) return { ans: null, chain: ['题干里没抽到要问的结构'] };
    const to = developsTo(part);
    if (!to) return { ans: null, chain: [`「${part}」的发育去向不在表里`] };
    chain.push(`${part} → ${to}`);
    if (!opts.length) return { ans: to, chain };
    const p = opts.findIndex(o => {
      const body = String(o).replace(/^[A-D][.、．]\s*/, '');
      return body.includes(to);
    });
    if (p < 0) return { ans: null, chain: [...chain, `选项里没有「${to}」`] };
    return { ans: 'ABCD'[p], chain: [...chain, `→ 选 ${'ABCD'[p]}`] };
  }

  /* ── 种子数 = 胚珠数 ── */
  if (type === 'seedCount') {
    const n = Number(q.ovules);
    /* 没给胚珠数时，多半是问「果实里有很多种子，是因为有多个什么」→ 胚珠 */
    if (!Number.isFinite(n)) {
      chain.push('一个胚珠发育成一粒种子，所以果实里有多粒种子，说明子房中有多枚胚珠');
      if (!opts.length) return { ans: '胚珠', chain };
      const p0 = opts.findIndex(o => String(o).includes('胚珠'));
      if (p0 < 0) return { ans: null, chain: [...chain, '选项里没有「胚珠」'] };
      return { ans: 'ABCD'[p0], chain: [...chain, `→ 选 ${'ABCD'[p0]}`] };
    }
    chain.push('一个胚珠发育成一粒种子，所以种子数 = 胚珠数');
    chain.push(`胚珠 ${n} 个 → 种子 ${n} 粒`);
    if (!opts.length) return { ans: n, chain };
    const p = opts.findIndex(o => String(o).replace(/^[A-D][.、．]\s*/, '').includes(String(n)));
    if (p < 0) return { ans: null, chain: [...chain, `选项里没有「${n}」`] };
    return { ans: 'ABCD'[p], chain: [...chain, `→ 选 ${'ABCD'[p]}`] };
  }

  /* ── 传粉类型判定 ── */
  if (type === 'pollenType') {
    const s = String(q.stem || '');
    const plant = q.plant || '';
    const selfs = POLLEN.自花例;
    const winds = POLLEN.wind.example;
    const insects = POLLEN.insect.example;
    if (selfs.some(x => plant.includes(x) || s.includes(x))) {
      chain.push(`${plant || '该植物'}能进行自花传粉：${POLLEN.自花传粉}`);
      return { ans: '自花传粉', chain };
    }
    if (insects.some(x => plant.includes(x) || s.includes(x))) {
      chain.push(`${plant || '该植物'}是虫媒花：${POLLEN.insect.feature.join('、')}`);
      return { ans: '虫媒花', chain };
    }
    if (winds.some(x => plant.includes(x) || s.includes(x))) {
      chain.push(`${plant || '该植物'}是风媒花：${POLLEN.wind.feature.join('、')}`);
      return { ans: '风媒花', chain };
    }
    if (/蜜腺|鲜艳|芳香|气味|昆虫/.test(s)) return { ans: '虫媒花', chain: ['题干出现「蜜腺/鲜艳/芳香/昆虫」→ 虫媒花', ...chain] };
    if (/轻盈|多而|分叉|黏液|风力|风吹/.test(s)) return { ans: '风媒花', chain: ['题干出现「花粉轻盈/柱头分叉/风力」→ 风媒花', ...chain] };
    return { ans: null, chain: ['题干信息不足以判断传粉类型'] };
  }

  /* ── 人工辅助授粉 ── */
  if (type === 'handPollen') {
    chain.push(`原因：${HAND_POLLEN.why}`);
    chain.push(`方法：${HAND_POLLEN.how}`);
    if (!opts.length) return { ans: HAND_POLLEN.why, chain };
    const p = opts.findIndex(o => /传粉不足|弥补|授粉/.test(String(o)));
    if (p < 0) return { ans: null, chain: [...chain, '选项里没有与「传粉不足」相关的'] };
    return { ans: 'ABCD'[p], chain: [...chain, `→ 选 ${'ABCD'[p]}`] };
  }

  /* ── 单性花不结果 ── */
  if (type === 'unisex') {
    chain.push(UNISEX.why);
    if (!opts.length) return { ans: UNISEX.why, chain };
    const p = opts.findIndex(o => /雄花|单性|没有子房|只有雄蕊/.test(String(o)));
    if (p < 0) return { ans: null, chain: [...chain, '选项里没有与「单性花」相关的'] };
    return { ans: 'ABCD'[p], chain: [...chain, `→ 选 ${'ABCD'[p]}`] };
  }

  /* ── 单条陈述判真伪 ── */
  if (type === 'judge') {
    const r = judgeGrowthStatement(q.stem, q.stem);
    if (!r) return { ans: null, chain: [`没有规则能判「${q.stem}」`] };
    chain.push(`命中「${r.hit}」→ ${r.truth ? '正确' : '错误'}：${r.why}`);
    return { ans: r.truth ? '√' : '×', chain };
  }

  /* ── 选项里选正确/错误的 ── */
  if (type === 'pickTrue' || type === 'pickFalse') {
    const wantTrue = type === 'pickTrue';
    const hits = [];
    const unknown = [];
    for (let i = 0; i < opts.length; i++) {
      const body = String(opts[i]).replace(/^[A-D][.、．]\s*/, '');
      const r = judgeGrowthStatement(body, q.stem);
      if (!r) { chain.push(`选项 ${'ABCD'[i]}「${body}」→ 判不出`); unknown.push(i); continue; }
      chain.push(`选项 ${'ABCD'[i]}「${body}」→ ${r.truth ? '真' : '假'}（${r.why}）`);
      if (r.truth === wantTrue) hits.push(i);
    }
    if (hits.length === 1) return { ans: 'ABCD'[hits[0]], chain: [...chain, `唯一符合的是 ${'ABCD'[hits[0]]}`] };
    if (unknown.length) return { ans: null, chain: [...chain, `${unknown.length} 个选项判不出，无法唯一定位`] };
    return { ans: null, chain: [...chain, hits.length ? `${hits.length} 项同时符合` : '没有选项符合'] };
  }

  return { ans: null, chain: [`不认识的题型：${type}`] };
}
