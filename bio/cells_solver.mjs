/**
 * cells_solver.mjs —— 细胞章的解题法则层
 *
 * 与 judge.mjs（第一章「是不是生物」）平行的第二套解法层。
 * 第一章的法则类型是 judge（判据）；这一章是：
 *   common（共有结构）· only（特有结构）· calc（放大倍数）
 *   byFunc（功能→结构）· byFuncRev（结构→功能）
 *
 * 设计原则：**只做能严格算的题型**。
 *   算不出来的（显微镜操作正误、图示识图）一律返回 null → 测试报疑。
 *   报疑 > 乱猜（R-C28）。
 */

import {
  CELL_COMPARE, MATTER, MICROSCOPE, SLIDE,
  magnification, structure, organelleFunc, hasStructure,
} from './cells.mjs';
import { ROOTS, kingdomOf } from './lexicon.mjs';

/* ══════════════════════════════════════════════════════════════════
   一、生物 → 类群
   ══════════════════════════════════════════════════════════════════ */

/**
 * 判断一个生物名属于植物还是动物。
 *
 * 复用 lexicon 的 ROOTS（顺序即优先级，八级不变），只是把「界」再细分一层。
 * lexicon 里植物和动物的 k 都是「生物」，靠 why 的首词区分。
 * 这样不用改 lexicon，类群细分只在这一处。
 */
export function groupOf(name) {
  const s = String(name || '');
  if (!s) return null;
  // 「动物细胞」「植物细胞」这类抽象说法，直接按字面判，不走词根表
  if (/动物细胞|动物体细胞/.test(s)) return { group: '动物', root: '动物细胞' };
  if (/植物细胞|植物体细胞/.test(s)) return { group: '植物', root: '植物细胞' };
  // 其余一律走 kingdomOf（例外表 + 最长匹配），保证和第一章同一套判断
  const kd = kingdomOf(s);
  if (!kd) return null;
  const w = kd.why || '';
  let group = '非生物';
  if (w.startsWith('植物')) group = '植物';
  else if (w.startsWith('动物')) group = '动物';
  else if (w.startsWith('真菌')) group = '真菌';
  else if (w.startsWith('细菌')) group = '细菌';
  else if (w.startsWith('病毒')) group = '病毒';
  return { group, root: kd.root };
}

/* ══════════════════════════════════════════════════════════════════
   二、描述 → 结构（语义映射）
   ══════════════════════════════════════════════════════════════════ */

/**
 * 给一段功能描述或生活现象，反查它指向哪个细胞结构。
 *
 * 这张表是这一章最要紧的东西 —— 中考试题几乎不直接问「液泡的功能」，
 * 而是问「糖拌西红柿的汁液从哪来」「开水烫菠菜水变绿说明破坏了什么」。
 * 能不能把生活现象折回结构，就是会不会这一章的分水岭。
 */
const DESC_TO_STRUCT = [
  {
    re: /光能[^，。]{0,8}(转变|转化|变成)[^，。]{0,8}化学能|光合作用|制造有机物|合成有机物|生产车间/,
    organelle: '叶绿体',
    why: '叶绿体把光能转变成化学能，储存在它制造的有机物中',
  },
  {
    re: /化学能[^，。]{0,8}释放|释放[^，。]{0,6}能量|呼吸作用|动力工厂|发动机|为细胞[^，。]{0,6}(提供能量|供能)|供细胞利用|分解[^，。]{0,6}有机物/,
    organelle: '线粒体',
    why: '线粒体把有机物中储存的化学能释放出来，供细胞利用',
  },
  {
    re: /控制物质进出|选择透过|挡在[^，。]{0,4}外|不让[^，。]{0,6}(进入|通过)|(开水|烫|煮)[^。]{0,20}变绿|重金属[^。]{0,12}(没有|未)/,
    organelle: '细胞膜',
    why: '细胞膜能控制物质的进出',
  },
  {
    re: /保护和支持|支持和保护|支持作用|最外层|保持[^，。]{0,6}形态|不会[^，。]{0,6}涨破/,
    organelle: '细胞壁',
    why: '细胞壁起保护和支持细胞的作用',
  },
  {
    re: /遗传信息|控制中心|控制着生物的发育|控制遗传|控制.{0,4}遗传|细胞的控制|类似.{0,4}(大脑|司令部|指挥部|指挥中心|总指挥)|统一指挥|指挥.{0,4}(和)?控制/,
    organelle: '细胞核',
    why: '细胞核是细胞的控制中心，控制着生物的发育和遗传',
  },
  {
    re: /汁液|果汁|甜味|糖分|甘甜|刺激性物质|花青素|色素|味道|细胞液|有特定的颜色/,
    organelle: '液泡',
    why: '液泡内的细胞液中溶解着糖类、色素等多种物质',
  },
];

/**
 * 陈述真伪规则。
 *
 * 这一章教材课后练习和中考判断题大量考「绝对化表述」：
 *   「植物细胞都有叶绿体」—— 错，只有绿色部分
 *   「细胞不需要的物质一定不能通过细胞膜」—— 错，控制不是绝对的
 *   「所有细胞都含叶绿体和线粒体」—— 错
 * 规律很稳：凡是「都/所有/一定/每个」+ 边界条件被忽略的，基本都是错的。
 */
const STATEMENT_RULES = [
  { re: /都(有|含有|具有)细胞壁|动植物细胞都有细胞壁/, truth: false, why: '动物细胞没有细胞壁，植物细胞才有' },
  { re: /都(有|含有|具有)液泡/, truth: false, why: '动物细胞通常没有液泡，液泡是植物细胞的结构' },
  { re: /(植物细胞|绿色植物).{0,6}每个细胞.{0,8}(都)?(含有|有)?.{0,4}叶绿体|植物细胞(都)?(具有|含有|有)叶绿体|所有.{0,4}细胞.{0,6}都含有?叶绿体/, truth: false, why: '只有植物体绿色部分的细胞才有叶绿体，如洋葱鳞片叶内表皮细胞、根细胞就没有' },
  { re: /都(有|含有|具有)细胞核/, truth: true, why: '动植物细胞都有细胞核（哺乳动物成熟红细胞等极少数例外不在初中范围）' },
  { re: /物质都是由细胞自己制造/, truth: false, why: '细胞需要的物质有的自己制造，有的从外界吸收' },
  { re: /不需要的物质一定不能通过细胞膜/, truth: false, why: '细胞膜控制物质进出不是绝对的，有些不需要的物质也可能进入' },
  { re: /材料越大越有利于|实验材料越大/, truth: false, why: '观察的材料必须薄而透明，光才能透过' },
  { re: /红细胞.{0,12}切片|血液.{0,10}制成切片/, truth: false, why: '血液是液体材料，应制成涂片' },
  { re: /["“]?P["”]?.{0,12}["“]?b["”]?/, truth: false, why: '显微镜成倒像（旋转180°），P 的倒像是 d，不是 b' },
  { re: /对光完成的标志.{0,12}明亮的圆形视野/, truth: true, why: '教材原话：以通过目镜看到明亮的圆形视野为宜' },
  { re: /光线较暗.{0,14}(凹面|大光圈)/, truth: true, why: '凹面镜聚光、大光圈进光多，能使视野变亮' },
  { re: /下降镜筒.{0,12}(注视|看着)(物镜|侧面)/, truth: true, why: '防止物镜压碎玻片标本' },

  /* ── 显微镜操作（中考高频，正误混杂） ── */
  { re: /高倍镜.{0,12}细胞数目(增多|变多)|放大倍数越大.{0,10}细胞(数目)?越多/, truth: false, why: '放大倍数越大，视野范围越小，看到的细胞数目越少' },
  { re: /目镜和物镜.{0,8}放大/, truth: true, why: '目镜和物镜都能放大物像，放大倍数 = 目镜 × 物镜' },
  { re: /(视野|光线)较暗.{0,16}(凹面|大光圈)/, truth: true, why: '凹面镜聚光、大光圈进光多，能使视野变亮' },
  { re: /细准焦螺旋.{0,10}(清晰|更清晰)|(清晰|更清晰).{0,16}细准焦螺旋/, truth: true, why: '细准焦螺旋用于小幅调焦，使物像更清晰' },
  { re: /高倍镜.{0,20}(视野变暗|距离变短)/, truth: true, why: '换高倍镜后视野变暗，物镜镜头变长、与玻片距离变短' },
  { re: /高倍镜.{0,14}粗准焦螺旋/, truth: false, why: '换高倍镜后只能用细准焦螺旋调焦，用粗准焦会压碎玻片或损坏镜头' },
  { re: /左上方.{0,14}向右下方移动/, truth: false, why: '物像在左上方，说明标本实际在左上方，应向左上方移动装片（偏哪往哪移）' },
  { re: /(缩小光圈|改用平面镜|小光圈.{0,4}平面镜).{0,10}(变亮|增亮)|(变亮|增亮).{0,16}(缩小光圈|平面镜)/, truth: false, why: '缩小光圈、改用平面镜会减少进光，使视野变暗，不是变亮' },

  /* ── 结构与功能（逐项判断题） ── */
  { re: /细胞膜.{0,8}(选择透过|控制物质进出)/, truth: true, why: '细胞膜具有选择透过性，能控制物质进出' },
  { re: /线粒体.{0,10}(呼吸作用|能量转换|供能|提供能量)/, truth: true, why: '线粒体是呼吸作用的主要场所，是能量转换器' },
  { re: /细胞核.{0,10}(控制中心|控制着生物|控制.{0,4}发育)/, truth: true, why: '细胞核是细胞的控制中心，控制着生物的发育和遗传' },
  { re: /叶绿体.{0,10}(直接储存|直接贮存|储存光能)/, truth: false, why: '叶绿体先把光能转变成化学能，再把化学能储存在制造的有机物中，不是直接储存光能' },
  { re: /液泡.{0,10}(主要存在|只存在).{0,6}动物/, truth: false, why: '液泡是植物细胞的结构，动物细胞通常没有' },
  { re: /细胞膜.{0,6}(保护和支持|支持和保护)/, truth: false, why: '起保护和支持作用的是细胞壁，细胞膜的功能是控制物质进出' },
  { re: /细胞壁.{0,10}(控制物质进出)/, truth: false, why: '控制物质进出的是细胞膜，细胞壁起保护和支持作用' },
];

/** 描述 → 结构 */
export function structFor(desc) {
  const d = String(desc || '');
  if (!d) return null;
  for (const r of DESC_TO_STRUCT) {
    const m = d.match(r.re);
    if (m) return { organelle: r.organelle, why: r.why, hit: m[0] };
  }
  return null;
}

/* ══════════════════════════════════════════════════════════════════
   三、选项工具
   ══════════════════════════════════════════════════════════════════ */

/** 在选项里找含某关键词的项，返回 { i, opt } */
export function pickByKeyword(opts, kw) {
  const list = opts || [];
  for (let i = 0; i < list.length; i++) {
    if (String(list[i]).includes(kw)) return { i, opt: list[i] };
  }
  return null;
}

/** 把「②③④⑥」这类编号组合展开成结构名数组 */
export function expandCodes(stem, codes) {
  const map = {};
  const re = /([①②③④⑤⑥⑦⑧⑨⑩])\s*([\u4e00-\u9fa5]{2,6})/g;
  let m;
  while ((m = re.exec(String(stem || '')))) {
    map[m[1]] = m[2];
  }
  const out = [];
  for (const ch of String(codes || '')) {
    if (map[ch]) out.push(map[ch]);
  }
  return out.length ? out : null;
}

/* ══════════════════════════════════════════════════════════════════
   四、主解法
   ══════════════════════════════════════════════════════════════════ */

/**
 * @param {object} q
 *   q.type  common | only | calc | byDesc | func | matter
 *   q.stem  题干
 *   q.opts  选项数组（含 "A. xxx" 前缀也可）
 *   q.pair  [生物A, 生物B]（common/only 用）
 *   q.codes 选项是否为编号组合（common 用）
 * @returns {{ans:string, chain:string[]}|null}  null = 算不出来，报疑
 */
export function solveCells(q) {
  const type = q.type;
  const opts = q.opts || [];
  const chain = [];

  /* ── 共有结构 ── */
  if (type === 'common') {
    const [a, b] = q.pair || [];
    const ga = groupOf(a), gb = groupOf(b);
    if (!ga || !gb) return { ans: null, chain: [`认不出「${!ga ? a : b}」的类群`] };
    chain.push(`${a} → ${ga.group}（词根「${ga.root}」）`);
    chain.push(`${b} → ${gb.group}（词根「${gb.root}」）`);
    const isPlantAnimal = (ga.group === '植物' && gb.group === '动物') || (ga.group === '动物' && gb.group === '植物');
    if (!isPlantAnimal) {
      return { ans: null, chain: [...chain, '两者不是一植一动，共有结构不能直接用动植物对照表'] };
    }
    const common = CELL_COMPARE.共有;
    chain.push(`动植物细胞共有：${common.join('、')}`);

    if (q.codes) {
      // 选项是编号组合，需要展开比对
      for (let i = 0; i < opts.length; i++) {
        const names = expandCodes(q.stem, opts[i].replace(/^[A-D][.、．]\s*/, ''));
        if (!names) continue;
        chain.push(`选项 ${'ABCD'[i]}「${names.join('')}」→ ${names.join('、')}`);
        const same = names.length === common.length && names.every(n => common.includes(n));
        if (same) return { ans: 'ABCD'[i], chain: [...chain, `与共有结构完全一致 → 选 ${'ABCD'[i]}`] };
      }
      return { ans: null, chain: [...chain, '没有选项与共有结构完全一致'] };
    }

    // 单项选项：找只属于共有的那一项
    for (let i = 0; i < opts.length; i++) {
      const t = opts[i];
      const hit = common.find(n => t.includes(n));
      if (!hit) continue;
      const isPlantOnly = CELL_COMPARE.植物特有.some(n => t.includes(n));
      if (isPlantOnly) continue;
      chain.push(`选项 ${'ABCD'[i]}「${hit}」属于共有结构 → 选 ${'ABCD'[i]}`);
      return { ans: 'ABCD'[i], chain };
    }
    return { ans: null, chain: [...chain, '选项里没找到共有结构'] };
  }

  /* ── 特有 / 不具有 ── */
  if (type === 'only') {
    const [plant, animal] = q.pair || [];
    const gp = groupOf(plant), ga = groupOf(animal);
    if (!gp || !ga) return { ans: null, chain: [`认不出「${!gp ? plant : animal}」的类群`] };
    chain.push(`${plant} → ${gp.group}；${animal} → ${ga.group}`);
    const isPlantAnimal = (gp.group === '植物' && ga.group === '动物') || (gp.group === '动物' && ga.group === '植物');
    if (!isPlantAnimal) return { ans: null, chain: [...chain, '两者不是一植一动'] };

    // 「X 不具有的」：X 是动物 → 答案在植物特有里
    // 「与 X 相比 Y 特有的」：Y 是植物 → 答案在植物特有里
    const target = ga.group === '动物' && gp.group === '植物'
      ? (q.ask === 'animalLacks' ? CELL_COMPARE.植物特有 : CELL_COMPARE.植物特有)
      : null;
    if (!target) return { ans: null, chain: [...chain, '反向（植物相对动物特有）在教材中无对应，报疑'] };
    chain.push(`植物特有：${target.join('、')}`);

    for (let i = 0; i < opts.length; i++) {
      const hit = target.find(n => opts[i].includes(n));
      if (hit) {
        chain.push(`选项 ${'ABCD'[i]}「${hit}」是植物特有，动物细胞没有 → 选 ${'ABCD'[i]}`);
        return { ans: 'ABCD'[i], chain };
      }
    }
    return { ans: null, chain: [...chain, '选项里没找到植物特有结构'] };
  }

  /* ── 放大倍数 ── */
  if (type === 'calc') {
    const m = String(q.stem).match(/目镜[^0-9]{0,8}(\d+(?:\.\d+)?)\s*[×xX][^0-9]{0,10}物镜[^0-9]{0,8}(\d+(?:\.\d+)?)/)
      || String(q.stem).match(/物镜[^0-9]{0,8}(\d+(?:\.\d+)?)\s*[×xX][^0-9]{0,10}目镜[^0-9]{0,8}(\d+(?:\.\d+)?)/);
    if (!m) return { ans: null, chain: ['题干里没抽到目镜/物镜倍数'] };
    const [a, b] = m[1] === undefined ? [] : [m[1], m[2]];
    const times = magnification(a, b);
    chain.push(`放大倍数 = 目镜 ${a}× × 物镜 ${b}× = ${times}×`);
    const idx = opts.findIndex(o => String(o).includes(String(times)));
    if (idx < 0) return { ans: null, chain: [...chain, `选项里没有 ${times} 倍`] };
    chain.push(`选项 ${'ABCD'[idx]} 含 ${times} → 选 ${'ABCD'[idx]}`);
    return { ans: 'ABCD'[idx], chain };
  }

  /* ── 动物不具有的结构 ── */
  if (type === 'animalLacks') {
    const target = CELL_COMPARE.植物特有;
    chain.push(`动物细胞不具有的，就是植物特有结构：${target.join('、')}`);
    for (let i = 0; i < opts.length; i++) {
      const hit = target.find(n => opts[i].includes(n));
      if (hit) {
        chain.push(`选项 ${'ABCD'[i]}「${hit}」→ 选 ${'ABCD'[i]}`);
        return { ans: 'ABCD'[i], chain };
      }
    }
    return { ans: null, chain: [...chain, '选项里没有植物特有结构'] };
  }

  /* ── 放大倍数最小（视野中细胞最多） ── */
  if (type === 'calcMin') {
    const list = (q.combos || []).map(([a, b], i) => ({ i, times: magnification(a, b), a, b }));
    if (!list.length) return { ans: null, chain: ['没有给出镜头组合'] };
    chain.push(`各组合倍数：${list.map(x => `${x.a}×${x.b}=${x.times}`).join('，')}`);
    const min = list.reduce((x, y) => (y.times < x.times ? y : x));
    chain.push(`最小 ${min.times}× → 放大倍数最小、视野范围最大、看到的细胞最多`);
    return { ans: `${min.i + 1}号`, chain };
  }

  /* ── 逐项判真伪，选唯一为真/为假的一项 ── */
  if (type === 'pickTrue' || type === 'pickFalse') {
    const want = type === 'pickTrue';
    const hits = [];
    let unknown = 0;
    for (let i = 0; i < opts.length; i++) {
      const body = String(opts[i]).replace(/^[A-D][.、．]\s*/, '');
      let verdict = null, why = '';
      for (const r of STATEMENT_RULES) {
        const m = body.match(r.re);
        if (m) { verdict = r.truth; why = r.why; break; }
      }
      if (verdict === null) unknown++;
      const short = body.length > 26 ? body.slice(0, 26) + '…' : body;
      chain.push(`选项 ${'ABCD'[i]}「${short}」→ ${verdict === null ? '判不出' : (verdict ? '真' : '假')}${why ? '（' + why + '）' : ''}`);
      if (verdict === want) hits.push({ i, why });
    }
    if (unknown > 0) return { ans: null, chain: [...chain, `${unknown} 个选项判不出，无法唯一定位`] };
    if (hits.length === 1) {
      chain.push(`唯一符合的是 ${'ABCD'[hits[0].i]} → 选 ${'ABCD'[hits[0].i]}`);
      return { ans: 'ABCD'[hits[0].i], chain };
    }
    return { ans: null, chain: [...chain, `有 ${hits.length} 个选项同时符合，规则不够细`] };
  }

  /* ── 陈述真伪 ── */
  if (type === 'judge') {
    const s = String(q.stem || '');
    for (const r of STATEMENT_RULES) {
      const m = s.match(r.re);
      if (m) {
        chain.push(`陈述「${m[0]}」→ ${r.truth ? '正确' : '错误'}：${r.why}`);
        return { ans: r.truth ? '√' : '×', chain };
      }
    }
    return { ans: null, chain: ['没有规则能判这条陈述'] };
  }

  /* ── 描述 → 结构 ── */
  if (type === 'byDesc') {
    const s = structFor(q.stem);
    if (!s) return { ans: null, chain: ['题干描述未能折回任何细胞结构'] };
    chain.push(`描述「${s.hit}」→ ${s.organelle}：${s.why}`);
    const p = pickByKeyword(opts, s.organelle);
    if (!p) return { ans: null, chain: [...chain, `选项里没有「${s.organelle}」`] };
    chain.push(`→ 选 ${'ABCD'[p.i]}`);
    return { ans: 'ABCD'[p.i], chain };
  }

  /* ── 结构 → 功能 ── */
  if (type === 'func') {
    const s = structure(q.organelle);
    if (!s) return { ans: null, chain: [`义原层没有「${q.organelle}」`] };
    const f = organelleFunc(q.organelle);
    if (!f) return { ans: null, chain: [`「${q.organelle}」没有登记 func 法则`] };
    chain.push(`${q.organelle} 的功能：${f}`);
    const kw = q.kw || null;
    if (kw) {
      const p = pickByKeyword(opts, kw);
      if (p) { chain.push(`→ 选 ${'ABCD'[p.i]}`); return { ans: 'ABCD'[p.i], chain }; }
    }
    return { ans: null, chain: [...chain, '需要 kw 才能定位选项'] };
  }

  /* ── 物质分类 ── */
  if (type === 'matter') {
    const name = String(q.substance || '').trim();
    const inInorg = MATTER.无机物.members.includes(name);
    const inOrg = MATTER.有机物.members.includes(name);
    if (!inInorg && !inOrg) return { ans: null, chain: [`「${name}」不在教材列举的物质里`] };
    const kind = inInorg ? '无机物' : '有机物';
    chain.push(`${name} → ${kind}`);
    const p = pickByKeyword(opts, kind);
    if (!p) return { ans: null, chain: [...chain, `选项里没有「${kind}」`] };
    return { ans: 'ABCD'[p.i], chain };
  }

  return { ans: null, chain: [`题型「${type}」未覆盖`] };
}
