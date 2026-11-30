/**
 * bio/vegetation_solver.mjs —— 第三单元第六章《爱护植被，绿化祖国》解法层
 *
 * 这一章没有链条，只有四张表：
 *   ① 植被类型表（气候 ↔ 类型 ↔ 植物特征）
 *   ② 国情数值表（人均森林 0.145 公顷、人工林 6169 万公顷、吸碳 8%）
 *   ③ 问题与法规表（森林/草原/沙化、森林法/草原法/植树节）
 *   ④ 行为对错表（爱护植被 vs 破坏植被）
 * 判据一律落在表上，不写「某题答案」。
 *
 * 数值计算一律走 bioCalc（数学层），本文件不出现裸乘除。
 */

import {
  VEGETATION, VEG_TYPES, FOREST, VEG_PROBLEM, VEG_LAW, ARBOR_DAY,
  PROJECT, PLANTATION, FOREST_CARBON, DESIGN, DESIGN_WINDOW, GREEN_ACT,
  vegDef, vegClassify, vegProfile, greenAct, projectRole,
  worldPerCapita, worldPlantation,
} from './vegetation.mjs';
import { bioCalc, toNum } from './bio_calc.mjs';

const OPT = /^[A-DＡ-Ｄ][.．、:：)）]\s*/;

function finish(opts, idx, chain) {
  if (idx == null || idx < 0) return { ans: null, chain: [...chain, '没找到符合的选项'] };
  return { ans: 'ABCD'[idx], chain };
}

function pickOpt(opts, kw) {
  return opts.findIndex(o => String(o).replace(OPT, '').includes(kw));
}

/* ══════════════════════════════════════════════════════════════════
   陈述规则表
   排序：① 否定式 > 肯定式  ② 明确主语 > 通用  ③ 数值 > 定性
   ══════════════════════════════════════════════════════════════════ */

const RULES = [
  /* ── 植被定义 ── */
  { re: /(植被).{0,10}(是|指).{0,10}(一|1).{0,2}(种|株|棵).{0,4}(植物|树)/,
    truth: false, why: '植被是一个地区内生长的所有植物，不是某一种、某一株植物' },
  { re: /(一|1).{0,2}个地区.{0,10}(所有|全部).{0,8}植物.{0,8}(叫做|称为|叫|称为?为).{0,6}(植被)/,
    truth: true, why: '一个地区内生长的所有植物叫做这个地区的植被' },
  { re: /(植被).{0,16}(一|1).{0,2}个地区.{0,8}(所有|全部).{0,6}植物/,
    truth: true, why: '一个地区内生长的所有植物叫做这个地区的植被' },
  { re: /(河流|湖泊|池塘).{0,10}(属于|是|称为).{0,6}植被/,
    truth: false, why: '河流、湖泊是水体，不是植被；植被是一个地区内生长的所有植物' },

  /* ── 我国植被主体 ──
     注意：「我国」前缀是可选的。选项常写成「森林占据主体」「人均森林面积高」，
     不带主语，规则若强制要求「我国」就会漏判。 */
  { re: /(荒漠|草原).{0,6}(占|居于|处于|成为).{0,4}(主体|主要地位)/,
    truth: false, why: '在我国的植被中，森林占据了主体，不是荒漠也不是草原' },
  { re: /(森林).{0,10}(占据|占|是).{0,4}(主体|主要地位)/,
    truth: true, why: '在我国的植被中，森林占据了主体' },
  { re: /(少林|缺林少绿).{0,4}(国家)/,
    truth: true, why: '我国仍然是一个少林国家' },
  { re: /(人均森林面积).{0,10}(高|多|居世界前列|充足|丰富)/,
    truth: false, why: '我国人均森林面积仅 0.145 公顷，不足世界人均占有量的 1/4，是少林国家' },
  { re: /(人均森林面积).{0,16}(不足|不到|少于|低于).{0,10}(世界).{0,10}(1\/4|四分之一|¼)/,
    truth: true, why: '我国人均森林面积 0.145 公顷，不足世界人均占有量的 1/4' },
  { re: /(植物种类).{0,8}(丰富|繁多)/,
    truth: true, why: '我国植物种类丰富，但仍是一个少林国家' },
  /* 否定式在前：「利用不合理」里的「合理」会被下面那条宽规则抓到 */
  { re: /(森林资源).{0,10}(利用).{0,6}(不|不够|欠).{0,4}(合理|科学|充分)/,
    truth: true, why: '长期以来我国对森林资源的利用不够合理，伐优留劣甚至乱砍滥伐' },
  { re: /(森林资源).{0,10}(利用).{0,10}(合理|科学|充分)/,
    truth: false, why: '长期以来我国对森林资源的利用不够合理，伐优留劣甚至乱砍滥伐' },
  { re: /(伐优留劣|乱砍滥伐).{0,20}(衰退|退化|荒山)/,
    truth: true, why: '伐优留劣、乱砍滥伐使森林生态系统呈现衰退趋势，即使在适宜植物生长的地区也出现荒山' },

  /* ── 草原与沙化 ── */
  { re: /(过度放牧).{0,20}(退化|沙化|沙漠)/,
    truth: true, why: '过度放牧使许多草场退化、沙化' },
  { re: /(土地沙漠化).{0,20}(威胁|危害).{0,10}(农业生产|人类生活)/,
    truth: true, why: '土地沙漠化已对农业生产和人类生活构成了严重威胁' },
  { re: /(土地沙漠化|沙漠化).{0,12}(比较)?(严重)/,
    truth: true, why: '我国是土地沙漠化比较严重的国家之一' },
  { re: /(我国).{0,10}(土地沙漠化).{0,10}(不严重|很少|不存在)/,
    truth: false, why: '我国是土地沙漠化比较严重的国家之一' },
  { re: /(放牧).{0,10}(越|越多|强度越大).{0,10}(好|有利)/,
    truth: false, why: '过度放牧会使草场退化、沙化，放牧要有度' },

  /* ── 法规与节日 ──
     反序也要认：「1984年颁布森林法」把年份写在前，只写「森林法…1984」会漏。 */
  { re: /(植树节).{0,10}(3月12日|三月十二日|3\.12)/,
    truth: true, why: '我国将每年的 3 月 12 日定为全国的植树节' },
  { re: /(3月12日|三月十二日).{0,12}(植树节)/,
    truth: true, why: '3 月 12 日是全国植树节' },
  /* 兜底：提到植树节但日期不是 3 月 12 日 */
  { re: /(植树节).{0,12}([0-9]{1,2}月[0-9]{1,2}日|[一二三四五六七八九十]{1,2}月[一二三四五六七八九十]{1,3}日)/,
    truth: false, why: '全国植树节是 3 月 12 日' },
  { re: /([0-9]{1,2}月[0-9]{1,2}日).{0,12}(植树节)/,
    truth: false, why: '全国植树节是 3 月 12 日' },
  { re: /(1984|一九八四).{0,24}(森林法)/,
    truth: true, why: '我国于 1984 年颁布《中华人民共和国森林法》' },
  { re: /(森林法).{0,10}(1984|一九八四)/,
    truth: true, why: '我国于 1984 年颁布《中华人民共和国森林法》' },
  { re: /(1985|一九八五).{0,24}(草原法)/,
    truth: true, why: '我国于 1985 年颁布《中华人民共和国草原法》' },
  { re: /(草原法).{0,10}(1985|一九八五)/,
    truth: true, why: '我国于 1985 年颁布《中华人民共和国草原法》' },
  { re: /(退耕还林).{0,10}(条例).{0,12}(2003|二〇〇三)/,
    truth: true, why: '《退耕还林条例》自 2003 年 1 月 20 日起执行' },
  { re: /(2003|二〇〇三).{0,24}(退耕还林).{0,6}(条例)/,
    truth: true, why: '《退耕还林条例》自 2003 年 1 月 20 日起执行' },
  { re: /(没有|未|尚未).{0,10}(颁布|制定).{0,10}(森林法|草原法|退耕还林)/,
    truth: false, why: '我国已相继颁布《森林法》《草原法》和《退耕还林条例》' },
  { re: /(退耕还林|退牧还草|退耕还草|退耕还湖)/,
    truth: true, why: '退耕还林、还草、还湖和退牧还草是我国保护植被、走可持续发展道路的措施' },
  { re: /(义务植树).{0,10}(3.{0,2}5.{0,2}棵|三.{0,2}五.{0,2}棵)/,
    truth: true, why: '倡导每个公民每年义务植树 3~5 棵' },

  /* ── 三北防护林 ── */
  { re: /(三北).{0,10}(防护林).{0,16}(减少|降低).{0,6}降雨/,
    truth: false, why: '三北防护林不会减少降雨，它通过蒸腾作用还能提高大气湿度、增加降水' },
  { re: /(三北).{0,10}(防护林).{0,16}(提供|生产).{0,8}(木材)/,
    truth: false, why: '三北防护林是生态工程，主要作用是防风固沙、调节气候、保持水土、维持碳氧平衡，不是为了提供木材' },
  { re: /(三北).{0,12}(防护林|工程).{0,40}(绿色万里长城|绿色长城)/,
    truth: true, why: '三北防护林被誉为防风治沙的「绿色万里长城」' },

  /* ── 森林的生态作用 ── */
  { re: /(森林).{0,16}(陆地).{0,10}(最大).{0,10}(储碳库|吸碳器)/,
    truth: true, why: '森林可以看成是陆地上最大的「储碳库」和最经济的「吸碳器」' },
  { re: /(植树造林|造林|种树).{0,20}(防风固沙|保持水土|减少水土流失|固定土壤|涵养水源)/,
    truth: true, why: '植树造林能防风固沙、固定土壤、减少水土流失，涵养水源' },
  { re: /(森林).{0,20}(防风固沙|保持水土|调节气候|涵养水源)/,
    truth: true, why: '森林能防风固沙、保持水土、调节气候、涵养水源' },
  { re: /(森林).{0,16}(净化空气|吸附粉尘|消除污染)/,
    truth: true, why: '森林能净化空气、吸附粉尘' },
  { re: /(植树造林).{0,16}(增加|提高).{0,8}(大气)?(降水|湿度)/,
    truth: true, why: '植物蒸腾作用能提高大气湿度、增加降水' },
  { re: /(合理灌溉|适时浇水|浇水).{0,24}(提高|促进|增加).{0,12}(根).{0,10}(吸收|吸水)/,
    truth: true, why: '合理灌溉能为植物提供充足水分，促进根部吸水，有利于成活和生长' },
  { re: /(号召|倡导|动员).{0,12}(全员|全民|大家|公众).{0,8}(参与|参加).{0,6}(植树|绿化)/,
    truth: true, why: '号召全员参与植树能扩大绿化面积，是合理做法' },

  /* ── 绿化设计原则 ── */
  /* 否定式在前：「不宜种植」里的「宜」会被下面那条宽规则抓到 */
  { re: /(临窗|窗前|教学楼|窗边).{0,20}(不宜|不要|避免|不应|不能).{0,8}(种|栽|植).{0,8}(高大).{0,6}(乔木|树)/,
    truth: true, why: '教学楼临窗处不宜种植高大的乔木，以免影响室内的通风和采光' },
  { re: /(临窗|窗前|教学楼|窗边).{0,16}(宜|适合|应该|应|可以).{0,8}(种|栽|植).{0,6}(高大).{0,6}(乔木|树)/,
    truth: false, why: '教学楼临窗处不宜种植高大的乔木，以免影响室内的通风和采光' },
  { re: /(校园绿化).{0,20}(名贵).{0,10}(花草|树木|树种)/,
    truth: false, why: '校园绿化最好不要选用名贵的花草树木，要结合学校实际情况' },
  { re: /(校园绿化).{0,20}(疏密相间|高低|色彩).{0,10}(搭配)/,
    truth: true, why: '绿化树种在形态选择和空间安排上要注意高低、大小和色彩的搭配，做到疏密相间、协调自然' },
  { re: /(校园绿化).{0,20}(生长周期).{0,10}(春有花开|四季|夏有树荫)/,
    truth: true, why: '应注意花草树木的生长周期，尽量使校园春有花开、夏有树荫、秋有花果、冬季有绿' },
  { re: /(种).{0,6}(越多|越密).{0,6}(越).{0,4}(好|好)/,
    truth: false, why: '种得过密会争夺阳光、水分和养分，影响植物生长，要合理搭配' },
  { re: /(单位面积).{0,16}(种植|栽).{0,6}(数量).{0,10}(越多|越密).{0,6}(好)/,
    truth: false, why: '单位面积内种植数量过多会导致植物竞争阳光、水分和养分，影响生长' },
  { re: /(不需要|不必|无须).{0,10}(注重|考虑|讲究).{0,10}(空间).{0,6}(搭配)/,
    truth: false, why: '绿化必须注重空间搭配，做到疏密相间、协调自然' },

  /* ── 爱护植被的行为 ── */
  { re: /(浪费纸张)/,
    truth: false, why: '浪费纸张会增加木材消耗，导致更多树木被砍伐' },
  { re: /(一次性木筷|一次性筷子|一次性碗筷)/,
    truth: false, why: '使用一次性木筷会加剧木材需求，导致森林减少' },
  { re: /(在|给).{0,6}(树).{0,6}(上)?(刻字|刻名|留念)/,
    truth: false, why: '在树上刻字会伤害树木，影响其正常生长' },
  { re: /(只种|仅种|只栽).{0,10}(经济价值|经济树种)/,
    truth: false, why: '只种有经济价值的树种会降低生物多样性，影响生态系统的稳定性' },
  { re: /(放生).{0,10}(巴西龟|福寿螺|外来)/,
    truth: false, why: '随意放生外来物种会造成生物入侵，破坏本地生态平衡' },
  { re: /(焚烧).{0,6}(秸秆|垃圾)/,
    truth: false, why: '焚烧秸秆或垃圾会污染大气、破坏土壤结构' },
  { re: /(加强绿化管理|植树造林|参加植树|义务植树)/,
    truth: true, why: '这是爱护植被、绿化祖国的具体行动' },
  { re: /(节约用纸|双面用纸|使用再生纸)/,
    truth: true, why: '节约用纸能减少木材消耗，间接保护森林' },
  { re: /(爱护花草|不攀折|不践踏|绕一绕)/,
    truth: true, why: '爱护花草树木是每个人的责任和义务' },
  { re: /(绿色出行|低碳生活|垃圾分类)/,
    truth: true, why: '绿色出行、低碳生活、垃圾分类都有利于保护生态环境' },
  { re: /((植被).{0,8}(保护)|(保护|爱护).{0,6}(植被)).{0,16}(主要|只是|仅仅是|就是|全靠).{0,12}(政府|国家|林业).{0,12}(的)?(责任|事情|工作)/,
    truth: false, why: '爱护植被是每个公民的责任和义务，要从我做起' },
  { re: /(植被).{0,16}(与).{0,8}(中学生|学生|个人|我们).{0,10}(关系不大|无关|没关系)/,
    truth: false, why: '爱护植被是每个公民的责任和义务，要从我做起' },
];

/** 判一句陈述的真伪。stem 用于语境闸门（本章暂不需要，保留接口一致）。 */
export function judgeVegStatement(text, stem = '') {
  const s = String(text).replace(/\s/g, '');
  for (const r of RULES) {
    const m = s.match(r.re);
    if (!m) continue;
    if (r.onlyIf && !r.onlyIf(stem, s)) continue;
    if (r.truth === null) return { truth: null, hit: m[0], why: r.why };
    return { truth: r.truth, hit: m[0], why: r.why };
  }
  return null;
}

/* ══════════════════════════════════════════════════════════════════
   题型分派
   ══════════════════════════════════════════════════════════════════ */

export function solveVegetation(q) {
  const type = q.type || 'judge';
  const opts = q.opts || [];
  const stem = String(q.stem || '');
  const chain = [];

  /* ── 植被定义 ── */
  if (type === 'vegDef') {
    chain.push(VEGETATION.def);
    if (!opts.length) return { ans: VEGETATION.def, chain };
    /* 问「不能称为植被」→ 找水体/单株；问「能称为」→ 找类型名 */
    if (/(不能|不属于|不是).{0,6}(称为|叫|属于).{0,4}植被/.test(stem)) {
      const p = opts.findIndex(o => VEGETATION.notVeg.some(k => String(o).replace(OPT, '').includes(k)));
      chain.push('植被是一个地区内所有植物的整体，河流、湖泊是水体，单株植物也构不成植被');
      return finish(opts, p, chain);
    }
    const p = opts.findIndex(o => VEG_TYPES.some(t => String(o).replace(OPT, '').includes(t.name)));
    return finish(opts, p, chain);
  }

  /* ── 植被类型：给气候/特征 → 判类型；给类型 → 判特征 ── */
  if (type === 'vegType') {
    /* 情形 A：选项是类型名，题干给气候或植物特征 → 反查 */
    const optIsType = opts.length && opts.filter(o => VEG_TYPES.some(t => String(o).replace(OPT, '').includes(t.name))).length >= 2;
    if (optIsType) {
      const r = vegClassify(stem);
      if (!r) return { ans: null, chain: [...chain, '题干的气候/植物特征对不上六大植被类型'] };
      chain.push(`题干特征「${stem.slice(0, 40)}…」→ ${r.name}（${r.why}）`);
      const p = pickOpt(opts, r.name);
      return finish(opts, p, chain);
    }
    /* 情形 B：题干给类型名，选项是该类型的特点 → 找完整匹配的那条 */
    const prof = vegProfile(stem);
    if (!prof) return { ans: null, chain: [...chain, '题干没点名植被类型'] };
    chain.push(`${prof.name}：${prof.climate}，${prof.plant}`);
    /* 优先找同时含气候关键词和植物关键词的选项 */
    const climateKeys = String(prof.climate).split(/[，,、]/).map(x => x.trim()).filter(x => x.length >= 2);
    let best = -1, bestScore = 0;
    for (let i = 0; i < opts.length; i++) {
      const body = String(opts[i]).replace(OPT, '');
      let sc = 0;
      for (const k of climateKeys) if (body.includes(k)) sc += 2;
      for (const k of prof.kw) if (body.includes(k)) sc += 1;
      /* 选项里出现别的类型名，说明是干扰项 */
      for (const t of VEG_TYPES) if (t.name !== prof.name && body.includes(t.name)) sc -= 3;
      if (sc > bestScore) { bestScore = sc; best = i; }
    }
    if (bestScore <= 0) return { ans: null, chain: [...chain, '选项里没有符合该类型特点的表述'] };
    chain.push(`选项 ${'ABCD'[best]} 与${prof.name}的气候和植物特征最吻合`);
    return finish(opts, best, chain);
  }

  /* ── 我国森林国情（数值型） ── */
  if (type === 'forestStat') {
    chain.push(`我国植被中占据主体的是${FOREST.main}`);
    chain.push(`我国是${FOREST.status}：人均森林面积 ${FOREST.perCapita} 公顷，不足世界人均占有量的 ${FOREST.worldRatio}`);
    const w = worldPerCapita();
    chain.push(`反推世界人均森林面积 > ${FOREST.perCapita} × 4 = ${w} 公顷（数学层精确值）`);
    if (!opts.length) return { ans: FOREST.status, chain };
    const askWrong = /(错误|不正确|不相符|不符合)/.test(stem);
    const hits = [], unknown = [];
    for (let i = 0; i < opts.length; i++) {
      const body = String(opts[i]).replace(OPT, '');
      const r = judgeVegStatement(body, stem);
      if (!r || r.truth === null) { unknown.push(i); chain.push(`选项 ${'ABCD'[i]}「${body}」→ 判不出`); continue; }
      chain.push(`选项 ${'ABCD'[i]}「${body}」→ ${r.truth ? '真' : '假'}（${r.why}）`);
      if (r.truth === !askWrong) hits.push(i);
    }
    if (unknown.length) return { ans: null, chain: [...chain, `${unknown.length} 个选项判不出`] };
    if (hits.length === 1) return finish(opts, hits[0], chain);
    return { ans: null, chain: [...chain, `${hits.length} 个选项符合`] };
  }

  /* ── 数值计算 ── */
  if (type === 'vegCalc') {
    const kind = q.kind || 'worldPerCapita';
    if (kind === 'worldPerCapita') {
      const v = worldPerCapita();
      chain.push(`我国人均森林面积 0.145 公顷，不足世界人均的 1/4`);
      chain.push(`世界人均森林面积 > 0.145 × 4 = ${v} 公顷（数学层精确值，解题到分数就停）`);
      if (!opts.length) return { ans: `${v} 公顷`, chain };
      const approx = toNum(v);
      chain.push(`落地比大小：约 ${approx} 公顷`);
      const nums = opts.map(o => {
        const m = String(o).replace(OPT, '').match(/(\d+(?:\.\d+)?)\s*公顷/);
        return m ? Number(m[1]) : NaN;
      });
      let best = -1, bd = Infinity;
      nums.forEach((n, i) => { if (!Number.isFinite(n)) return; const d = Math.abs(n - approx); if (d < bd) { bd = d; best = i; } });
      if (best < 0 || bd > 0.5) return { ans: null, chain: [...chain, '选项里没有接近该数值的公顷数'] };
      return finish(opts, best, chain);
    }
    if (kind === 'worldPlantation') {
      const v = worldPlantation();
      chain.push(`我国人工林面积 ${PLANTATION.area} 万公顷，占全球人工林面积的 ${PLANTATION.worldShare}%`);
      chain.push(`全球人工林面积 = ${PLANTATION.area} ÷ ${PLANTATION.worldShare}% = ${v} 万公顷（数学层精确值）`);
      if (!opts.length) return { ans: `${v} 万公顷`, chain };
      const approx = toNum(v);
      chain.push(`落地比大小：约 ${approx.toFixed(1)} 万公顷`);
      const nums = opts.map(o => {
        const m = String(o).replace(OPT, '').match(/(\d+(?:\.\d+)?)\s*万公顷/);
        return m ? Number(m[1]) : NaN;
      });
      let best = -1, bd = Infinity;
      nums.forEach((n, i) => { if (!Number.isFinite(n)) return; const d = Math.abs(n - approx); if (d < bd) { bd = d; best = i; } });
      if (best < 0 || bd > 100) return { ans: null, chain: [...chain, '选项里没有接近该数值的万公顷数'] };
      return finish(opts, best, chain);
    }
    return { ans: null, chain: [...chain, `不认识的数值类型：${kind}`] };
  }

  /* ── 植被问题 ── */
  if (type === 'vegProblem') {
    for (const p of VEG_PROBLEM) chain.push(`${p.who}：${p.what}`);
    if (!opts.length) return { ans: VEG_PROBLEM.map(p => p.who).join('、'), chain };
    const askWrong = /(错误|不正确|不相符|不符合)/.test(stem);
    const hits = [], unknown = [];
    for (let i = 0; i < opts.length; i++) {
      const body = String(opts[i]).replace(OPT, '');
      const r = judgeVegStatement(body, stem);
      if (!r || r.truth === null) { unknown.push(i); chain.push(`选项 ${'ABCD'[i]}「${body}」→ 判不出`); continue; }
      chain.push(`选项 ${'ABCD'[i]}「${body}」→ ${r.truth ? '真' : '假'}（${r.why}）`);
      if (r.truth === !askWrong) hits.push(i);
    }
    if (unknown.length) return { ans: null, chain: [...chain, `${unknown.length} 个选项判不出`] };
    if (hits.length === 1) return finish(opts, hits[0], chain);
    return { ans: null, chain: [...chain, `${hits.length} 个选项符合`] };
  }

  /* ── 法规与节日 ── */
  if (type === 'vegLaw') {
    for (const l of VEG_LAW) chain.push(`${l.name}（${l.year}年）—— ${l.what}`);
    chain.push(`植树节：每年 ${ARBOR_DAY.date}，${ARBOR_DAY.duty}`);
    if (!opts.length) return { ans: ARBOR_DAY.date, chain };
    const askWrong = /(错误|不正确|不相符|不符合)/.test(stem);
    const hits = [], unknown = [];
    for (let i = 0; i < opts.length; i++) {
      const body = String(opts[i]).replace(OPT, '');
      const r = judgeVegStatement(body, stem);
      if (!r || r.truth === null) { unknown.push(i); chain.push(`选项 ${'ABCD'[i]}「${body}」→ 判不出`); continue; }
      chain.push(`选项 ${'ABCD'[i]}「${body}」→ ${r.truth ? '真' : '假'}（${r.why}）`);
      if (r.truth === !askWrong) hits.push(i);
    }
    if (unknown.length) return { ans: null, chain: [...chain, `${unknown.length} 个选项判不出`] };
    if (hits.length === 1) return finish(opts, hits[0], chain);
    return { ans: null, chain: [...chain, `${hits.length} 个选项符合`] };
  }

  /* ── 三北防护林作用边界 ── */
  if (type === 'projectRole') {
    chain.push(`${PROJECT.name}（${PROJECT.alias}）：${PROJECT.what}`);
    chain.push(`作用是：${PROJECT.roles.join('、')}`);
    chain.push(`不是：${PROJECT.notRoles.join('、')}`);
    if (!opts.length) return { ans: PROJECT.roles.join('、'), chain };
    const askCannot = /(不属于|不是|不能|没有|无关)/.test(stem);
    const hits = [];
    for (let i = 0; i < opts.length; i++) {
      const body = String(opts[i]).replace(OPT, '');
      const r = projectRole(body);
      if (!r) { chain.push(`选项 ${'ABCD'[i]}「${body}」→ 认不出是不是防护林的作用`); continue; }
      chain.push(`选项 ${'ABCD'[i]}「${body}」→ ${r.is ? '是' : '不是'}（${r.why}）`);
      if (r.is === !askCannot) hits.push(i);
    }
    if (hits.length === 1) return finish(opts, hits[0], chain);
    return { ans: null, chain: [...chain, `${hits.length} 个选项符合`] };
  }

  /* ── 校园绿化设计 ── */
  if (type === 'design') {
    for (const d of DESIGN) chain.push(`原则${d.no}：${d.text}`);
    chain.push(`推论：${DESIGN_WINDOW.rule}，${DESIGN_WINDOW.why}`);
    if (!opts.length) return { ans: DESIGN.map(d => `原则${d.no}`).join('、'), chain };
    const askWrong = /(错误|不正确|不相符|不符合|不合理)/.test(stem);
    const hits = [], unknown = [];
    for (let i = 0; i < opts.length; i++) {
      const body = String(opts[i]).replace(OPT, '');
      const r = judgeVegStatement(body, stem);
      if (!r || r.truth === null) { unknown.push(i); chain.push(`选项 ${'ABCD'[i]}「${body}」→ 判不出`); continue; }
      chain.push(`选项 ${'ABCD'[i]}「${body}」→ ${r.truth ? '真' : '假'}（${r.why}）`);
      if (r.truth === !askWrong) hits.push(i);
    }
    if (unknown.length) return { ans: null, chain: [...chain, `${unknown.length} 个选项判不出`] };
    if (hits.length === 1) return finish(opts, hits[0], chain);
    return { ans: null, chain: [...chain, `${hits.length} 个选项符合`] };
  }

  /* ── 行为对错（选合理的 / 选不合理的） ── */
  if (type === 'greenAct') {
    if (!opts.length) return { ans: null, chain: [...chain, '没有选项'] };
    /* 问「不合理/错误的是」→ 找 bad；问「合理/正确的是」→ 找 good */
    const askWrong = /(错误|不正确|不相符|不合理|不利于|不属于)/.test(stem);
    const hits = [], unknown = [];
    for (let i = 0; i < opts.length; i++) {
      const body = String(opts[i]).replace(OPT, '');
      let r = greenAct(body);
      if (!r) {
        const j = judgeVegStatement(body, stem);
        if (j && j.truth !== null) r = { ok: j.truth, why: j.why };
      }
      if (!r) { unknown.push(i); chain.push(`选项 ${'ABCD'[i]}「${body}」→ 判不出是爱护还是破坏`); continue; }
      chain.push(`选项 ${'ABCD'[i]}「${body}」→ ${r.ok ? '爱护植被' : '破坏植被'}（${r.why}）`);
      if (r.ok === !askWrong) hits.push(i);
    }
    if (unknown.length) return { ans: null, chain: [...chain, `${unknown.length} 个选项判不出`] };
    if (hits.length === 1) return finish(opts, hits[0], chain);
    return { ans: null, chain: [...chain, `${hits.length} 个选项符合`] };
  }

  /* ── 选正确 / 选错误 ── */
  if (type === 'pickTrue' || type === 'pickFalse') {
    const askWrong = /(错误|不正确|不相符|不符合|不恰当|有误|不合理)/.test(stem);
    const askRight = /(正确的是|正确的一项是)/.test(stem);
    const want = askWrong ? false : (askRight ? true : type === 'pickTrue');
    const hits = [], unknown = [];
    for (let i = 0; i < opts.length; i++) {
      const body = String(opts[i]).replace(OPT, '');
      const r = judgeVegStatement(body, stem);
      if (!r || r.truth === null) { unknown.push(i); chain.push(`选项 ${'ABCD'[i]}「${body}」→ 判不出`); continue; }
      chain.push(`选项 ${'ABCD'[i]}「${body}」→ ${r.truth ? '真' : '假'}（${r.why}）`);
      if (r.truth === want) hits.push(i);
    }
    if (unknown.length) return { ans: null, chain: [...chain, `${unknown.length} 个选项判不出`] };
    if (hits.length === 1) return finish(opts, hits[0], chain);
    return { ans: null, chain: [...chain, `${hits.length} 个选项符合`] };
  }

  /* ── 判断题（单句） ── */
  if (type === 'judge') {
    const target = q.claim || stem;
    const r = judgeVegStatement(target, stem);
    if (!r) return { ans: null, chain: [...chain, `「${target}」判不出`] };
    chain.push(`「${target}」→ ${r.truth ? '√' : '×'}（${r.why}）`);
    return { ans: r.truth ? '√' : '×', chain };
  }

  return { ans: null, chain: [...chain, `不认识的题型：${type}`] };
}
