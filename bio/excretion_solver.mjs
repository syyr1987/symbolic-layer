/**
 * bio/excretion_solver.mjs —— 第四单元第五章「人体内废物的排出」解法层
 *
 * 四节判据（照课本 p.72~p.76 抽）：
 *   第一节 排泄：细胞代谢废物 + 经内环境排出，两条都过才算；粪便不算
 *   第二节 泌尿系统：肾脏形成、输尿管输送、膀胱暂存、尿道排出——四个动词不能换
 *   第三节 尿的形成：肾小球过滤（按大小）→ 肾小管重吸收（按种类），两关分工
 *   第四节 其他途径：皮肤汗腺排尿素和水盐 + 调节体温；透析只替代第一关
 *
 * 本章六大陷阱（判据里逐条钉死）：
 *   ① 排便是排遗，不是排泄。
 *   ② 入球小动脉、出球小动脉——进出肾小球的都是小动脉。
 *   ③ 膀胱储存尿，不形成尿；形成尿的是肾脏。
 *   ④ 尿里没葡萄糖 → 肾小管全收回，不是肾小球挡住。
 *   ⑤ 尿里没蛋白质 → 肾小球挡住，才是第一关。
 *   ⑥ 汗液不只是水，还有尿素和无机盐；汗液蒸发能调节体温。
 *
 * 规则表排序原则（与前面各章一致）：
 *   ① 否定式 > 肯定式   ② 明确主语 > 语境依赖 > 通用   ③ 易混对先写「错的那个」，再写「对的那个」
 */

import {
  EXCRETION_DEF, EXCRETION_BOUNDARY, WASTE_ROUTES,
  URINARY_SYSTEM, URINE_PATH,
  NEPHRON, NEPHRON_PARTS,
  COMPOSITION, FILTRATION, REABSORPTION, URINE_FORMATION, URINE_BENEFIT,
  SWEAT_GLAND, OTHER_ROUTES,
  WATER_LOSS, DIALYSIS, TRANSPLANT,
  organOf, nephronPartOf, substanceOf, gateOf,
} from './excretion.mjs';
import { bioCalc, toNum } from './bio_calc.mjs';

const OPT = /^[A-D][.、．]\s*/;

/* ══════════════════════════════════════════════════════════════
   一、陈述规则表
   ══════════════════════════════════════════════════════════════ */

const RULES = [
  /* ── 〇、否定式先写：最常见的错，先钉死 ─────────────────── */

  /* ── 对抗补丁（成对测试暴露的「否定词包含在肯定词里」）─────
     这批错的成因都一样：假版是「不属于 / 不能完全替代 / 没有毛细血管 / 不含葡萄糖」，
     而真版的说法里恰好包含「属于 / 完全替代 / 毛细血管 / 含葡萄糖」这几个字，
     于是假版被当成真版判了。凡是「否定 + 肯定词」的句式，否定式必须先写、先命中。 */

  /* ① 「出肾小球的是小静脉」——补一个不依赖「血管」二字的语序 */
  { re: /(出肾小球|离开肾小球|流出肾小球).{0,8}(的|为|是).{0,4}(小静脉|静脉)/,
    truth: false, why: '出肾小球的是出球小动脉，不是小静脉。肾小球两端接的都是小动脉' },

  /* ② 尿液里不该有葡萄糖 */
  { re: /(尿液|排出的尿|尿量|排尿).{0,10}(?:出现|(?<![不没])(?:含|有)).{0,6}(葡萄糖)/,
    truth: false, why: '正常尿液里没有葡萄糖——原尿里的葡萄糖在肾小管被全部重吸收回血液了。尿里出现葡萄糖说明血糖过高超出肾小管回收能力' },

  /* ③ 原尿里确实有少量蛋白质，不能按「尿液无蛋白」那套判 */
  { re: /(原尿|肾小囊中的液体).{0,10}(不含|没有|无).{0,6}(蛋白质)/,
    truth: false, why: '原尿里有少量蛋白质（0.03，血浆是 8）——只剩 3/8%，绝大部分被肾小球挡住了，但不是一点没有' },

  /* ④ 尿素在尿液里比血浆里浓，不能说「低」 */
  { re: /(尿素).{0,16}(浓度).{0,12}(比|低于|少于).{0,10}(血浆|血液).{0,6}(低|小|少)/,
    truth: false, why: '尿素在尿液里的浓度是血浆的 60 倍（0.03 → 1.8），不是更低。水被收回、尿素留下，所以越往后越浓' },

  /* ⑤ 粪便不属于排泄——「不属于」里的「属于」不能被当成肯定 */
  { re: /(粪便|大便|食物残渣|排便|排遗).{0,10}(不属于|不算|不是).{0,6}(排泄)/,
    truth: true, why: '粪便的排出是排遗，不属于排泄——粪便不是细胞代谢产生的废物，也没经过血液这条内环境路径' },

  /* ⑥ 汗液蒸发与体温调节有关，说「无关」是错的 */
  { re: /(汗液|汗腺|出汗|蒸发).{0,14}(与|和|跟).{0,8}(体温).{0,8}(无关|没有关系|没关系|不影响)/,
    truth: false, why: '汗液蒸发要吸热，能带走身体一部分热量，所以汗腺有调节体温的作用——这是教材 p.75 的原话' },

  /* ⑦ 肾小管周围确实有毛细血管，说「没有」是错的 */
  { re: /(肾小管).{0,10}(周围).{0,6}(没有|无|不含).{0,8}(毛细血管)/,
    truth: false, why: '肾小管细长而曲折，周围缠绕着大量的毛细血管——重吸收的物质正是靠这些毛细血管送回血液的' },

  /* ⑧ 透析替代不了全部功能——「不能完全替代」不能按「完全替代」判 */
  { re: /(血液透析|人工肾脏|透析).{0,12}(不能|无法|不可能|难以).{0,10}(完全|彻底|全部).{0,6}(代替|替代)/,
    truth: true, why: '透析只模拟肾脏的过滤排废物这一半，替代不了肾小管的重吸收，所以替代不了全部功能' },

  /* ⑨ 「皮肤不是排泄器官，因为它不产生尿液」——判据本身就错了 */
  { re: /(皮肤).{0,12}(不是|不属于|不算).{0,8}(排泄).{0,10}(因为|理由)/,
    truth: false, why: '皮肤是排泄器官之一——它通过汗腺排出水、少量尿素和无机盐。判断是不是排泄器官看的是「排不排代谢废物」，不是「产不产生尿液」' },

  { re: /(膀胱).{0,12}(形成|产生|制造).{0,6}(尿|尿液)/,
    truth: false, why: '膀胱是暂时储存尿液的器官，不形成尿。形成尿的器官是肾脏' },
  { re: /(膀胱).{0,10}(是|属于).{0,10}(泌尿系统).{0,8}(主要器官|最主要器官)/,
    truth: false, why: '泌尿系统的主要器官是肾脏，它负责形成尿液；膀胱只是暂存' },
  { re: /(出肾小球|离开肾小球|流出肾小球).{0,10}(血管|的血管).{0,10}(为|是).{0,6}(小静脉|静脉)/,
    truth: false, why: '出肾小球的血管是出球小动脉，不是小静脉。肾小球两端接的都是小动脉' },
  { re: /(入肾小球|进入肾小球).{0,10}(血管|的血管).{0,10}(为|是).{0,6}(小静脉|静脉)/,
    truth: false, why: '入肾小球的血管是入球小动脉，是小动脉不是小静脉' },
  /* 「出球小静脉」这个词本身就不存在——肾小球两端都是小动脉 */
  { re: /(出球小静脉)/,
    truth: false, why: '没有「出球小静脉」这个结构。出肾小球的是出球小动脉——肾小球两端接的都是小动脉，这样才能维持球内高压完成过滤' },
  { re: /(入球小静脉)/,
    truth: false, why: '没有「入球小静脉」这个结构。入肾小球的是入球小动脉' },
  { re: /(肾小球).{0,8}(和|与).{0,4}(肾小管).{0,12}(过滤|滤过)/,
    truth: false, why: '起过滤作用的是肾小球和紧贴它的肾小囊内壁；肾小管管的是重吸收，不是过滤' },
  { re: /(肾小囊).{0,10}(重吸收)/,
    truth: false, why: '重吸收是肾小管的功能，肾小囊只承接过滤出来的原尿' },
  { re: /(尿液|尿).{0,10}(和|与).{0,6}(原尿).{0,10}(成分|组成).{0,6}(相同|一样|没区别|没有区别)/,
    truth: false, why: '尿液和原尿成分不同：原尿里有葡萄糖（0.1）、尿液里是 0；原尿水量 98、尿液 96；尿素原尿 0.03、尿液 1.8' },
  { re: /(粪便|大便|食物残渣|排便|排遗).{0,10}(属于|是|算|也).{0,8}排泄/,
    truth: false, why: '粪便排出叫排遗，不是排泄。粪便不是细胞代谢产生的废物，也没经过血液这条内环境路径' },
  { re: /(排泄).{0,12}(就是|指的是|等于).{0,8}(排便|排遗|拉大便)/,
    truth: false, why: '排泄排的是细胞代谢废物（二氧化碳、尿素、多余的水和无机盐），排便排的是食物残渣，两者不同' },
  { re: /(二氧化碳).{0,10}(由|通过).{0,6}(泌尿系统|肾脏|尿液).{0,6}(排出|排泄)/,
    truth: false, why: '二氧化碳由呼吸系统排出体外，不走泌尿系统' },
  { re: /(尿素).{0,10}(只能|仅能|只).{0,8}(由|通过).{0,6}(泌尿系统|肾脏|尿液)/,
    truth: false, why: '尿素主要经泌尿系统排出，但还有一部分由皮肤通过汗液排出' },
  { re: /(排尿|排尿的作用|尿).{0,14}(只|仅|仅仅|就是|只是).{0,12}(排出|排).{0,8}(废物)/,
    truth: false, why: '排尿不仅排出废物，还能调节体内水和无机盐的平衡，维持组织细胞的正常生理功能' },
  { re: /(汗液|汗).{0,10}(只|仅|仅仅|全部).{0,6}(是|含|有).{0,4}水(?!.*(尿素|无机盐|氯化钠))/,
    truth: false, why: '汗液的主要成分是水，但还含有少量的尿素和无机盐（如氯化钠）' },
  { re: /(汗腺).{0,12}(不能|没有|不).{0,6}(调节体温|散热)/,
    truth: false, why: '汗液的蒸发能带走身体一部分热量，汗腺有调节体温的作用' },
  { re: /(皮肤).{0,10}(不属于|不是).{0,6}(排泄|排泄器官|排泄途径)/,
    truth: false, why: '皮肤中的汗腺能分泌汗液排出尿素、水和无机盐，是排泄途径之一' },
  /* 「肾单位由肾小球和肾小管组成」——中间不能夹东西；夹了肾小囊就是对的，不命中 */
  { re: /(肾单位).{0,12}(由|包括|是).{0,6}(肾小球)\s*(和|与)\s*(肾小管)/,
    truth: false, why: '肾单位由肾小球、肾小囊和肾小管三部分组成，漏了肾小囊' },
  { re: /(肾小球).{0,12}(是|属于).{0,6}(囊|囊状结构|小囊)/,
    truth: false, why: '肾小球是血管球，由入球小动脉分出的毛细血管缠绕而成；肾小囊才是囊状结构，套在肾小球外面' },
  { re: /(肾脏).{0,10}(暂时|暂时性).{0,6}(储存|贮存).{0,6}(尿液|尿)/,
    truth: false, why: '暂时储存尿液的是膀胱，肾脏是形成尿液的器官' },
  { re: /(输尿管).{0,10}(储存|贮存|暂存).{0,6}(尿液|尿)/,
    truth: false, why: '输尿管只负责输送尿液，暂时储存尿液的是膀胱' },
  { re: /(尿道).{0,10}(形成|产生).{0,6}(尿液|尿)/,
    truth: false, why: '尿道只负责排出尿液，形成尿的是肾脏' },
  { re: /(原尿|肾小囊中的液体).{0,10}(不含|没有).{0,6}(葡萄糖)/,
    truth: false, why: '原尿里有葡萄糖（0.1），和血浆一样多——肾小球放它过去了；尿液里才是 0' },
  { re: /(原尿|肾小囊中的液体).{0,10}(含|有).{0,6}(葡萄糖)/,
    truth: true, why: '原尿里有葡萄糖（0.1），和血浆一样多；是到了肾小管才被全部收回' },
  /* 原尿 180 升、尿液 1.5 升，两个数不能互换 */
  { re: /(原尿|肾小囊中的液体).{0,12}(1\.5|一点五)/,
    truth: false, why: '原尿每天约 180 升，不是 1.5 升。1.5 升是每天排出的尿液量' },
  { re: /(尿液|排出的尿|尿量|排尿).{0,12}(180|一百八十)\s*升/,
    truth: false, why: '尿液每天约 1.5 升，不是 180 升。180 升是每天形成的原尿量' },
  { re: /(原尿|肾小囊中的液体).{0,10}(含|有).{0,6}(血细胞|红细胞)/,
    truth: false, why: '血细胞被肾小球挡住，进不了肾小囊，原尿里没有血细胞' },
  { re: /(尿液|排出的尿|尿量|排尿).{0,10}(含|有|出现).{0,6}(大分子)?(蛋白质)/,
    truth: false, why: '大分子蛋白质被肾小球挡住，正常尿液里没有蛋白质（表里是 0）。尿里出现蛋白质说明滤过膜可能失守' },
  { re: /(血液透析|人工肾脏|透析).{0,12}(完全|彻底|全部).{0,6}(代替|替代).{0,6}(肾脏|肾)/,
    truth: false, why: '透析只模拟肾脏的过滤排废物功能，替代不了肾小管的重吸收，所以只能替代一部分工作' },
  { re: /(肾小球).{0,10}(重吸收)/,
    truth: false, why: '重吸收是肾小管的功能；肾小球管的是过滤' },
  { re: /(肾小管).{0,10}(过滤|滤过)(?!.*(重吸收))/,
    truth: false, why: '肾小管管的是重吸收；过滤是肾小球和肾小囊内壁的功能' },

  /* ── 一、肯定式：对的表述 ───────────────────────────────── */

  /* ── 对抗补丁·肯定版（上面那批的正面说法）─────────────── */
  { re: /(二氧化碳).{0,14}(主要|大部分|通过|经).{0,12}(呼吸系统|肺).{0,10}(排出|呼出|排出体外)/,
    truth: true, why: '二氧化碳只能靠呼吸系统排出——它溶于水后以气体形式从肺呼出，泌尿系统排不了气体' },
  { re: /(尿素).{0,14}(可以|能|既|一部分).{0,14}(泌尿系统|肾脏).{0,24}(也|还|同时|一部分).{0,12}(皮肤|汗液|汗腺|汗)/,
    truth: true, why: '尿素有两条去路：主要经泌尿系统随尿液排出，也有一部分随汗液从皮肤排出——所以皮肤也算排泄途径之一' },
  { re: /(尿素).{0,16}(浓度).{0,12}(比|高于|大于).{0,10}(血浆|血液).{0,6}(高|大|浓)/,
    truth: true, why: '尿素在尿液里 1.8、血浆里 0.03——浓度是 60 倍。原因是水被肾小管收回了，尿素没被收回，剩下的水越少它就越浓' },
  { re: /(尿液|排出的尿|尿量|排尿).{0,10}(不含|没有|无|不含有).{0,6}(葡萄糖)/,
    truth: true, why: '正常尿液里没有葡萄糖——原尿里的葡萄糖在肾小管被全部重吸收回血液了' },
  { re: /(原尿|肾小囊中的液体).{0,10}(含|有).{0,6}(少量|微量|一点)?\s*(蛋白质)/,
    truth: true, why: '原尿里有少量蛋白质（0.03，血浆是 8）——大分子被肾小球挡住，只有极少量小分子蛋白滤了过去' },
  { re: /(皮肤).{0,10}(是|属于|也算).{0,6}(排泄器官|排泄途径)/,
    truth: true, why: '皮肤通过汗腺排出水、少量尿素和无机盐，属于排泄途径之一——但它不是主要途径，泌尿系统才是' },

  { re: /(排泄).{0,14}(排出|排出体外).{0,8}(废物|代谢废物|产生的废物)/,
    truth: true, why: '排泄的作用就是把细胞代谢产生的废物排出体外' },
  { re: /(尿素).{0,12}(主要).{0,10}(泌尿系统|肾脏|尿液)/,
    truth: true, why: '尿素等废物主要由泌尿系统形成尿液排出体外，还有一部分由皮肤通过汗液排出' },
  { re: /(排尿|尿量).{0,10}(越多|越多越).{0,8}(好|健康|有利|有益)/,
    truth: false, why: '排尿不是越多越好。正常成人每天约 1.5 升，过少排不净废物，过多可能是肾小管重吸收出问题或内分泌异常' },
  { re: /(出汗|汗液).{0,10}(越多|越多越).{0,8}(好|健康|有利|有益)/,
    truth: false, why: '出汗过多会同时流失水和无机盐，可能导致脱水或电解质紊乱，不是越多越好' },

  { re: /(肾小球).{0,8}(和|与).{0,6}(肾小囊).{0,12}(过滤|滤过)/,
    truth: true, why: '肾小球和紧贴着它的肾小囊内壁一起起过滤作用，把血浆中的小分子滤到肾小囊里形成原尿' },
  { re: /(肾小管).{0,10}(重吸收)/,
    truth: true, why: '肾小管有重吸收作用：全部葡萄糖、大部分水和部分无机盐被重新吸收回血液' },
  { re: /(入球小动脉).{0,20}(出球小动脉)/,
    truth: true, why: '血液由入球小动脉进入肾小球，再经出球小动脉流出——两端都是小动脉，这样才能维持球内高压完成过滤' },
  { re: /(肾小球).{0,10}(血管球|毛细血管).{0,10}(缠绕|汇集成)/,
    truth: true, why: '肾小球是血管球，由入球小动脉分出的许多毛细血管相互缠绕而成，这些毛细血管汇集成出球小动脉' },
  { re: /(肾单位).{0,12}(肾小球).{0,8}(肾小囊).{0,8}(肾小管)/,
    truth: true, why: '肾单位由肾小球、肾小囊和肾小管三部分组成' },
  { re: /(每个|一个)?(肾脏).{0,10}(100|一百万|约100万).{0,6}万?个.{0,6}(肾单位)/,
    truth: true, why: '每个肾脏包括大约 100 万个肾单位，两个肾脏约 200 万个' },
  { re: /(肾脏).{0,10}(是|属于).{0,8}(形成尿液|形成尿|泌尿系统的主要器官)/,
    truth: true, why: '肾脏是形成尿液的器官，是泌尿系统的主要器官' },
  { re: /(输尿管).{0,10}(输送)/,
    truth: true, why: '输尿管负责把肾脏形成的尿液输送到膀胱' },
  { re: /(膀胱).{0,10}(暂时|暂).{0,6}(储存|贮存)/,
    truth: true, why: '膀胱暂时储存尿液，储存到一定量时人就产生尿意' },
  { re: /(尿道).{0,10}(排出)/,
    truth: true, why: '排尿时尿液经尿道排出体外' },
  { re: /(原尿).{0,10}(180|一百八十)/,
    truth: true, why: '人体每天形成的原尿大约有 180 升' },
  { re: /(尿液|排出的尿|尿量|排尿).{0,12}(1\.5|一点五).{0,4}升/,
    truth: true, why: '人体每天排出的尿液约 1.5 升，比原尿少了许多' },
  { re: /(葡萄糖).{0,14}(全部|完全).{0,6}(重吸收|重新吸收|收回)/,
    truth: true, why: '原尿中的葡萄糖被肾小管全部重吸收回血液，所以正常尿液里没有葡萄糖' },
  { re: /(排尿).{0,14}(调节|维持).{0,10}(水|水和无机盐)/,
    truth: true, why: '排尿能调节体内水和无机盐的平衡，维持组织细胞的正常生理功能' },
  { re: /(汗液|汗腺).{0,14}(调节|带走).{0,8}(体温|热量)/,
    truth: true, why: '汗液的蒸发能带走身体一部分热量，所以汗腺还具有调节体温的作用' },
  { re: /(汗液|汗).{0,14}(尿素|无机盐|氯化钠)/,
    truth: true, why: '汗液主要成分是水，还含有少量尿素和无机盐（如氯化钠）' },
  { re: /(排泄).{0,14}(二氧化碳|尿素|多余的水|无机盐)/,
    truth: true, why: '排泄是人体将二氧化碳、尿素，以及多余的水和无机盐等排出体外的过程' },
  { re: /(肾小囊).{0,14}(原尿)/,
    truth: true, why: '肾小囊中的液体称为原尿' },
  { re: /(肾小管).{0,14}(毛细血管).{0,14}(血液|送回)/,
    truth: true, why: '肾小管周围缠绕着大量毛细血管，重吸收的物质进入这些毛细血管，送回到血液里' },
  { re: /(肾小管).{0,10}(周围).{0,10}(毛细血管)/,
    truth: true, why: '肾小管细长而曲折，周围缠绕着大量的毛细血管——这是重吸收的物质能回到血液里的结构基础' },
  { re: /(血液透析|人工肾脏|透析).{0,16}(模拟|过滤|排出废物|代替)/,
    truth: true, why: '人工肾脏根据肾脏的工作原理制成，能模拟肾脏的工作过滤血液，进行血液透析' },
  { re: /(肾移植).{0,16}(1954|默里|第一例)/,
    truth: true, why: '1954 年美国医学家默里首次成功完成第一例肾移植手术，这也是世界上第一例成功的器官移植手术' },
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

/** 题干主语注入：选项省略主语时把题干主语补回再判 */
const SUBJ = ['肾小球', '肾小囊', '肾小管', '肾脏', '输尿管', '膀胱', '尿道',
  '原尿', '尿液', '汗腺', '皮肤', '排泄', '排遗', '肾单位', '透析', '入球小动脉', '出球小动脉'];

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

/* ══════════════════════════════════════════════════════════════
   三、成分表比较（走数学层）
   ══════════════════════════════════════════════════════════════ */

/**
 * 比较某种物质在血浆 / 原尿 / 尿液里的含量，判它卡在哪一关。
 * 全部数值计算走 bioCalc，不在这里写裸算式。
 */
export function compareSubstance(name) {
  const r = substanceOf(name);
  if (!r) return null;
  const chain = [`查成分表（七下p.74）：${r.name} 血浆 ${r.plasma}、原尿 ${r.capsule}、尿液 ${r.urine}（克/100 毫升）`];

  const passRate = bioCalc('c / p * 100', { c: r.capsule, p: r.plasma || 1 });
  const concRatio = r.capsule ? bioCalc('u / c', { u: r.urine, c: r.capsule }) : null;

  chain.push(`过滤通过率 = 原尿 / 血浆 × 100% = ${passRate}%`);

  const g = gateOf(r.name);
  let verdict;
  if (g && g.gate === 'filtration') {
    verdict = `卡在第一关（肾小球）：原尿里只剩血浆的 ${passRate}%（分子大小这一关过不去）。`;
    chain.push(`→ 通过率远小于 100%，说明 ${r.name} 过不了肾小球的滤过膜`);
  } else if (g && g.gate === 'reabsorption') {
    verdict = `过了第一关、卡在第二关（肾小管）：原尿里有 ${r.capsule}，尿液里是 0，被全部收回。`;
    chain.push(`→ 通过率 ${passRate}%，第一关放行了；尿液里是 0，说明第二关全部收回`);
  } else {
    verdict = `两关都通过：原尿 ${r.capsule}、尿液 ${r.urine}，浓度变成 ${concRatio} 倍。`;
    chain.push(`→ 两关都没拦它，浓度从 ${r.capsule} 变成 ${r.urine}（${concRatio} 倍）`);
    chain.push('→ 浓度变不是因为这种物质被加减，是水被收回、它没被收回，剩下的水变少了');
  }

  return { name: r.name, plasma: r.plasma, capsule: r.capsule, urine: r.urine,
    passRate, concRatio, gate: g ? g.gate : null, at: g ? g.at : null, verdict, chain };
}

/* ══════════════════════════════════════════════════════════════
   四、水量核算（走数学层）
   ══════════════════════════════════════════════════════════════ */

export function waterBudget(state) {
  const row = WATER_LOSS.rows.find(r => String(state || '').includes(r.state.slice(0, 2)))
    || WATER_LOSS.rows[0];
  const chain = [`查失水表（七下p.76 练习2）：${row.state} 汗 ${row.sweat}、尿 ${row.urine}、呼 ${row.breath}（毫升）`];
  const total = bioCalc('s + u + b', { s: row.sweat, u: row.urine, b: row.breath });
  chain.push(`合计 = 汗 + 尿 + 呼 = ${total} 毫升`);
  const urinePct = bioCalc('u / t', { u: row.urine, t: Number(total) });
  chain.push(`排尿占总失水的 ${urinePct}（约${row.urine > row.sweat ? '八成' : '一成半'}）`);
  return { state: row.state, sweat: row.sweat, urine: row.urine, breath: row.breath,
    total, urinePct, chain };
}

/* ══════════════════════════════════════════════════════════════
   五、主入口
   ══════════════════════════════════════════════════════════════ */

export function solveExcretion(q) {
  const type = q.type;
  const opts = (q.opts || []).map(String);
  const stem = String(q.stem || '');
  const chain = [];

  /* ── 判断题：教材 p.76 练习1 那种「正确的画√，错误的画×」 ── */
  if (type === 'judge') {
    const text = q.claim || stem;
    const j = judgeStatement(text);
    if (!j) return { ans: null, chain: [`规则表没覆盖：「${String(text).slice(0, 40)}」`] };
    chain.push(j.why);
    const want = j.truth ? '√' : '×';
    const i = pickAny(opts.length ? opts : ['√', '×'], [want]);
    if (opts.length && i >= 0) return finish(opts, i, chain);
    return { ans: want, chain };
  }

  /* 否定式提问（「错误的是」「不正确的是」）优先 */
  if (type === 'pickFalse' || (opts.length && /(错误|不正确|不合理|不科学|不符合|不恰当|不对)/.test(stem))) {
    return pickByStatement(opts, true, stem, chain);
  }
  if (type === 'pickTrue') {
    return pickByStatement(opts, false, stem, chain);
  }
  if (opts.length && /(正确|合理|科学|符合)/.test(stem) && /(下列|关于|有关)/.test(stem)) {
    return pickByStatement(opts, false, stem, chain);
  }

  /* ── 排泄概念 ── */
  if (type === 'excretion') {
    chain.push(`排泄定义：${EXCRETION_DEF.text}（${EXCRETION_DEF.src}）`);
    chain.push(`判据：${EXCRETION_BOUNDARY.rule}`);

    if (/(不属于|不是|不算).{0,10}排泄/.test(stem)) {
      chain.push('要找的是不属于排泄的项');
      for (const o of opts) {
        const b = String(o).replace(OPT, '');
        const neg = EXCRETION_BOUNDARY.notExcretion.some(k => b.includes(k));
        const pos = EXCRETION_BOUNDARY.isExcretion.some(k => b.includes(k));
        if (neg) {
          chain.push(`「${b}」→ 不是细胞代谢废物、没走内环境，属于排遗，不是排泄`);
          const i = opts.indexOf(o);
          return finish(opts, i, chain);
        }
        if (pos) chain.push(`「${b}」→ 是细胞代谢废物，属于排泄`);
      }
      return { ans: null, chain: [...chain, '没有选项被判成非排泄，报疑'] };
    }

    if (/(属于|是).{0,10}排泄/.test(stem)) {
      chain.push('要找的是属于排泄的项');
      for (const o of opts) {
        const b = String(o).replace(OPT, '');
        if (EXCRETION_BOUNDARY.notExcretion.some(k => b.includes(k))) {
          chain.push(`「${b}」→ 排遗，排除`);
          continue;
        }
        if (EXCRETION_BOUNDARY.isExcretion.some(k => b.includes(k))) {
          chain.push(`「${b}」→ 细胞代谢废物经内环境排出，属于排泄`);
          return finish(opts, opts.indexOf(o), chain);
        }
      }
      return { ans: null, chain: [...chain, '没有选项被判成排泄，报疑'] };
    }

    /* 哪种废物走哪条路 */
    for (const w of WASTE_ROUTES) {
      if (stem.includes(w.waste)) {
        chain.push(`${w.waste} 的排出途径：${w.route}，形式是 ${w.form}`);
        chain.push(w.note);
        const i = pickAny(opts, w.route.split('（')[0].split('+').map(x => x.trim()));
        if (i >= 0) return finish(opts, i, chain);
      }
    }
  }

  /* ── 泌尿系统组成 ── */
  if (type === 'urinaryOrgan') {
    chain.push(`泌尿系统路径：${URINE_PATH.join(' → ')}`);
    for (const o of URINARY_SYSTEM.organs) {
      if (stem.includes(o.name)) {
        chain.push(`${o.name} 的职能是「${o.role}」（${o.src}）`);
        chain.push(o.detail);
      }
    }
    /* 问「形成尿液的器官」「储存尿液的器官」这类 */
    /* 先判「输送 / 储存 / 排出」这三种更具体的谓语，再判「形成」。
       为什么这个顺序：题干里「肾脏形成的尿液」这种定语结构会让「形成」误命中，
       而「输送」「储存」「排出」几乎不会被当定语用。 */
    const askStore = /(储存|贮存|暂存).{0,6}(尿液|尿)/.test(stem);
    const askCarry = /(输送|运输|送到).{0,8}(尿液|尿|膀胱)/.test(stem);
    const askOut = /(排出|排出体外).{0,8}(尿液|尿)/.test(stem);
    /* 「形成」只有在后面不跟「的」时才算谓语 */
    const askForm = /(形成|产生)(?!的).{0,6}(尿液|尿)/.test(stem);
    if (askCarry) {
      chain.push('问的是「谁输送尿」→ 输尿管（只负责输送，不形成也不储存）');
      return finish(opts, pickOpt(opts, '输尿管'), chain);
    }
    if (askStore) {
      chain.push('问的是「谁储存尿」→ 膀胱（只暂时储存，不形成）');
      return finish(opts, pickOpt(opts, '膀胱'), chain);
    }
    if (askOut) {
      chain.push('问的是「谁排出尿」→ 尿道');
      return finish(opts, pickOpt(opts, '尿道'), chain);
    }
    if (askForm) {
      chain.push('问的是「谁形成尿」→ 肾脏，不是膀胱');
      return finish(opts, pickOpt(opts, '肾脏'), chain);
    }
    if (/(主要器官|最主要的器官)/.test(stem)) {
      chain.push('泌尿系统的主要器官是肾脏——只有它形成尿液');
      return finish(opts, pickOpt(opts, '肾脏'), chain);
    }
  }

  /* ── 肾单位 ── */
  if (type === 'nephron') {
    chain.push(`肾单位 = ${NEPHRON.parts.join(' + ')}，${NEPHRON.count}（${NEPHRON.src}）`);
    for (const p of NEPHRON_PARTS) {
      if (stem.includes(p.name) || opts.some(o => String(o).includes(p.name))) {
        chain.push(`${p.name}：${p.structure}`);
        chain.push(`功能：${p.func}`);
        if (p.vesselNote) chain.push(p.vesselNote);
      }
    }
    if (/(入球|出球|进出|两端|血管)/.test(stem)) {
      chain.push('肾小球是血管球：入球小动脉进、出球小动脉出，两端都是小动脉');
      const i = pickAny(opts, ['入球小动脉、出球小动脉', '入球小动脉和出球小动脉',
        '都是小动脉', '两端都是小动脉', '入球小动脉', '出球小动脉']);
      if (i >= 0) return finish(opts, i, chain);
    }
    /* 问「肾小球是什么」→ 血管球，不是囊、不是管道 */
    if (/(肾小球).{0,6}(是|属于|本质)/.test(stem) && !/(肾小管|肾小囊)/.test(stem)) {
      chain.push('肾小球是血管球，由入球小动脉分出的许多毛细血管相互缠绕而成');
      chain.push('注意：囊状结构是肾小囊，细长管道是肾小管，三个不能混');
      const i = pickAny(opts, ['血管球']);
      if (i >= 0) return finish(opts, i, chain);
    }
    if (/(几部分|组成|包括|结构)/.test(stem)) {
      const want = ['肾小球', '肾小囊', '肾小管'];
      const i = opts.findIndex(o => want.every(w => String(o).includes(w)));
      if (i >= 0) { chain.push('三个部分齐全的选项才是对的'); return finish(opts, i, chain); }
    }
    if (/(多少|数量|100|万)/.test(stem)) {
      chain.push(`每个肾脏约 100 万个肾单位（${NEPHRON.src}）`);
      const i = pickAny(opts, ['100万', '一百万', '100 万']);
      if (i >= 0) return finish(opts, i, chain);
    }
  }

  /* ── 尿的形成 ── */
  if (type === 'urineFormation') {
    chain.push(`尿的形成两道关卡：`);
    chain.push(`① ${FILTRATION.name}（${FILTRATION.at}）：留下 ${FILTRATION.keeps.join('、')}，放出 ${FILTRATION.passes.join('、')} → ${FILTRATION.product} ${FILTRATION.productVolume}`);
    chain.push(`② ${REABSORPTION.name}（${REABSORPTION.at}）：收回 葡萄糖（${REABSORPTION.takesBack.葡萄糖}）、水（${REABSORPTION.takesBack.水}）、无机盐（${REABSORPTION.takesBack.无机盐}） → ${REABSORPTION.product} ${REABSORPTION.productVolume}`);

    /* 问某种物质卡在哪一关 */
    for (const r of COMPOSITION.rows) {
      if (stem.includes(r.name)) {
        const c = compareSubstance(r.name);
        chain.push(...c.chain);
        chain.push(c.verdict);
        const i = pickAny(opts, c.at ? [c.at] : ['肾小球', '肾小管']);
        if (i >= 0) return finish(opts, i, chain);
      }
    }

    if (/(过滤|滤过)/.test(stem)) {
      chain.push('过滤发生在肾小球和肾小囊内壁，按分子大小筛');
      const i = pickAny(opts, ['肾小球']);
      if (i >= 0) return finish(opts, i, chain);
    }
    if (/(重吸收|重新吸收)/.test(stem)) {
      chain.push('重吸收发生在肾小管，按种类挑');
      const i = pickAny(opts, ['肾小管']);
      if (i >= 0) return finish(opts, i, chain);
    }
    /* 问「每天形成多少原尿」→ 180 升；问「每天排出多少尿液」→ 1.5 升 */
    if (/(原尿).{0,14}(多少|几升|量|体积)/.test(stem) || /(形成).{0,10}(原尿).{0,10}(多少|几)/.test(stem)) {
      chain.push(`人体每天形成的原尿大约有 180 升（${FILTRATION.src}）`);
      chain.push('这个数看着离谱，但摊到 200 万个肾单位，每个每天只处理 0.09 毫升');
      const i = pickOpt(opts, '180');
      if (i >= 0) return finish(opts, i, chain);
    }
    if (/(尿液|尿).{0,14}(多少|几升|量|体积)/.test(stem) && !/(原尿)/.test(stem)) {
      chain.push(`人体每天排出的尿液约 1.5 升（${REABSORPTION.src}）`);
      chain.push('比原尿少得多——少掉的 178.5 升被肾小管重新吸收了');
      const i = pickOpt(opts, '1.5');
      if (i >= 0) return finish(opts, i, chain);
    }

    if (/(180|原尿)/.test(stem) && /(少|去哪|去向|重吸收|1\.5)/.test(stem)) {
      const kept = bioCalc('a - b', { a: 180, b: 1.5 });
      const rate = bioCalc('(a - b) / a * 100', { a: 180, b: 1.5 });
      chain.push(`原尿 180 升 − 尿液 1.5 升 = 重吸收 ${kept} 升`);
      chain.push(`重吸收率 = ${rate}%`);
      chain.push('少掉的水被肾小管重新吸收，进入包绕在肾小管外面的毛细血管，送回血液');
      const i = pickAny(opts, ['肾小管', '重吸收', '重新吸收']);
      if (i >= 0) return finish(opts, i, chain);
    }
  }

  /* ── 成分表比较 ── */
  if (type === 'composition') {
    chain.push(`成分表（${COMPOSITION.unit}，${COMPOSITION.src}）：`);
    for (const r of COMPOSITION.rows) {
      chain.push(`  ${r.name}：血浆 ${r.plasma} / 原尿 ${r.capsule} / 尿液 ${r.urine}`);
    }
    for (const r of COMPOSITION.rows) {
      if (stem.includes(r.name)) {
        const c = compareSubstance(r.name);
        chain.push(...c.chain.slice(1));
        chain.push(c.verdict);
      }
    }
    /* 问「尿液中不含什么」→ 找尿液里是 0、原尿里有的那种 */
    if (/(尿液|尿).{0,12}(不含|没有|不含有什么|不含哪种)/.test(stem)) {
      chain.push('查表：尿液里是 0、而原尿里有的物质，就是被肾小管全部收回的那种');
      for (const r of COMPOSITION.rows) {
        if (r.urine === 0 && r.capsule > 0) {
          chain.push(`${r.name}：原尿 ${r.capsule} → 尿液 0，被肾小管全部重吸收`);
          const i = pickOpt(opts, r.name);
          if (i >= 0) return finish(opts, i, chain);
        }
      }
    }

    /* 问「尿素浓度为什么升高」→ 水被收回、尿素不收回 */
    if (/(尿素).{0,16}(浓度|升高|增加|浓缩|变浓)/.test(stem)) {
      const c = compareSubstance('尿素');
      chain.push(...c.chain.slice(1));
      chain.push('浓度升高不等于「加进去了」，也可以是「溶剂少了」——水被收回、尿素基本不收回，剩下的液体里尿素占比自然上去');
      const i = opts.findIndex(o => {
        const b = String(o);
        return /(水).{0,10}(重吸收|收回)/.test(b) && /(尿素).{0,10}(不|基本不|很少)/.test(b);
      });
      if (i >= 0) return finish(opts, i, chain);
      const j = pickAny(opts, ['水被', '水的重吸收']);
      if (j >= 0) return finish(opts, j, chain);
    }

    if (/(血浆).{0,14}(和|与).{0,8}(原尿|肾小囊)/.test(stem) && /(不同|变化|区别|相比|比较)/.test(stem)) {
      chain.push('血浆 → 原尿 的变化说明：肾小球和肾小囊内壁有过滤作用，按分子大小筛，血细胞和大分子蛋白质被留下');
      chain.push('具体看数：血浆蛋白质 8、原尿 0.03——只剩 3/8%；血细胞在原尿里干脆没有');
      const i = pickAny(opts, ['过滤', '滤过']);
      if (i >= 0) return finish(opts, i, chain);
      const k = opts.findIndex(o => String(o).includes('蛋白质') && /(不含|没有|少)/.test(String(o)));
      if (k >= 0) return finish(opts, k, chain);
    }
    if (/(原尿).{0,14}(和|与).{0,8}(尿液)/.test(stem) && /(不同|变化|区别|相比|比较)/.test(stem)) {
      chain.push('原尿 → 尿液 的变化说明：肾小管有重吸收作用，把葡萄糖、大部分水和部分无机盐收回血液');
      chain.push('具体看数：葡萄糖 0.1 → 0（全收）；水 98 → 96（收了一部分）；尿素 0.03 → 1.8（基本不收，浓度涨 60 倍）');
      const i = pickAny(opts, ['重吸收', '重新吸收']);
      if (i >= 0) return finish(opts, i, chain);
    }
  }

  /* ── 水盐平衡 / 失水 ── */
  if (type === 'waterBalance') {
    if (/(休息|运动|失水|散失)/.test(stem)) {
      const a = waterBudget('休息');
      const b = waterBudget('运动');
      chain.push(...a.chain);
      chain.push(...b.chain);
      const diff = bioCalc('b - a', { a: Number(a.total), b: Number(b.total) });
      chain.push(`运动比休息多失水 ${diff} 毫升`);
      const sweatRatio = bioCalc('bs / as', { bs: b.sweat, as: a.sweat });
      const urineRatio = bioCalc('au / bu', { au: a.urine, bu: b.urine });
      chain.push(`汗液变成 ${sweatRatio} 倍，尿液降到 1/${urineRatio}`);
      chain.push('原因：运动产热大增，靠汗液蒸发散热；水有限，汗多了尿就少，这是体温调节优先');
      /* 选项里带具体毫升数的，先按算出来的差值对 */
      const i0 = opts.findIndex(o => {
        const m = String(o).match(/(\d+(?:\.\d+)?)/);
        if (!m) return false;
        const n = Number(m[1]);
        return n === Number(diff) || n === Number(b.total) || n === Number(a.total);
      });
      if (i0 >= 0) { chain.push(`对上了算出来的数：${String(opts[i0]).replace(OPT, '')}`); return finish(opts, i0, chain); }
      const i = pickAny(opts, ['出汗', '汗液', '汗腺', '排汗', '体温', '调节']);
      if (i >= 0) return finish(opts, i, chain);
    }
    if (/(排尿).{0,14}(调节|维持|平衡)/.test(stem) || /(调节|维持).{0,10}(水和无机盐|水盐)/.test(stem)) {
      chain.push('排尿不只是排废物，还能调节体内水和无机盐的平衡，维持组织细胞的正常生理功能');
      chain.push(`（${URINE_BENEFIT.src}）`);
      const i = opts.findIndex(o => /(水和无机盐|水盐|无机盐)/.test(String(o)));
      if (i >= 0) return finish(opts, i, chain);
    }
    if (/(排尿).{0,10}(意义|作用|好处|功能)/.test(stem)) {
      chain.push('排尿的三重意义：');
      URINE_BENEFIT.items.forEach((x, k) => chain.push(`  ${k + 1}. ${x}`));
      chain.push(`（${URINE_BENEFIT.src}）`);
      const i = opts.findIndex(o => URINE_BENEFIT.items.some(x =>
        String(o).includes('平衡') || String(o).includes('调节')));
      if (i >= 0) return finish(opts, i, chain);
    }
  }

  /* ── 其他排泄途径 ── */
  if (type === 'otherRoute') {
    chain.push(`汗腺位置：${SWEAT_GLAND.position}`);
    chain.push(`汗腺结构：${SWEAT_GLAND.parts.map(p => `${p.name}（${p.func}）`).join(' + ')}`);
    chain.push(`汗液成分：主要 ${SWEAT_GLAND.sweat.main}，还有 ${SWEAT_GLAND.sweat.minor.join('、')}`);
    chain.push(`额外功能：${SWEAT_GLAND.extraFunc}`);
    chain.push(`（${SWEAT_GLAND.src}）`);
    if (/(体温|散热|热量)/.test(stem)) {
      const i = pickAny(opts, ['体温', '散热', '热量']);
      if (i >= 0) return finish(opts, i, chain);
    }
    if (/(成分|含有|包括)/.test(stem)) {
      const i = opts.findIndex(o => String(o).includes('水') && /(尿素|无机盐|氯化钠)/.test(String(o)));
      if (i >= 0) return finish(opts, i, chain);
    }
    if (/(分布|哪里|部位)/.test(stem)) {
      const i = pickAny(opts, ['全身', '腋窝', '掌心', '足底']);
      if (i >= 0) return finish(opts, i, chain);
    }
    if (/(二氧化碳|呼吸)/.test(stem)) {
      chain.push(`教材收束段：${OTHER_ROUTES.summary}`);
      const i = pickAny(opts, ['呼吸系统']);
      if (i >= 0) return finish(opts, i, chain);
    }
  }

  /* ── 透析 / 肾移植 ── */
  if (type === 'dialysis') {
    chain.push(`为什么要透析：${DIALYSIS.why}`);
    chain.push(`人工肾脏：${DIALYSIS.how}`);
    chain.push(`频率：${DIALYSIS.frequency}（${DIALYSIS.src}）`);
    chain.push(`局限：${DIALYSIS.limits}`);
    if (/(模拟|原理|相当于|替代|代替)/.test(stem)) {
      const i = pickAny(opts, ['过滤', '滤过', '排出废物']);
      if (i >= 0) return finish(opts, i, chain);
    }
    if (/(肾移植|移植|默里|1954)/.test(stem)) {
      chain.push(`肾移植：${TRANSPLANT.when} 年，${TRANSPLANT.who}，${TRANSPLANT.what}`);
      chain.push(`障碍：${TRANSPLANT.obstacle}；问题：${TRANSPLANT.problem}`);
      const i = pickAny(opts, ['1954', '默里', '排斥']);
      if (i >= 0) return finish(opts, i, chain);
    }
    if (/(每周|几次|频率)/.test(stem)) {
      const i = pickAny(opts, ['2~3', '2-3', '两到三']);
      if (i >= 0) return finish(opts, i, chain);
    }
  }

  /* ── 兜底：按陈述逐项判 ── */
  if (opts.length) {
    chain.push('题型未识别，按陈述逐项判定');
    return pickByStatement(opts, false, stem, chain);
  }
  return { ans: null, chain: [...chain, '题干信息不足，报疑'] };
}
