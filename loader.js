/**
 * semantic-layer / loader.js
 *
 * 分块加载器。每块独立 JSON，带 depends 声明；按需组合，缺块降级不崩。
 *
 * 对外只暴露一个接口：
 *     const sl = await createSemanticLayer({ blocks: ['core', 'base_en', 'business'] })
 *     sl.lookup('handling')
 *     // → { word:'handling', lemma:'handle', sememes:['tool|用具',...], tags:[], source:'morph' }
 *
 * 查询链路（短路式，命中即返回）：
 *     1. 归一化（小写 / 撇号缩略展开 / 连字符保留原样但记录拆分）
 *     2. base 直查（base_en / base_zh）
 *     3. 封闭类 / 时间词（不参与概念匹配，标 tag）
 *     4. 缩写表（business.abbr）
 *     5. 词形还原（morphology 规则 → 候选 → 逐个查 base）
 *     6. 复合词拆解（DP 切分 → 各段义原并集）
 *     7. 专名/角色/标识（标 tag，不给义原）
 *     8. 兜底 unknown
 *
 * 设计原则：
 *   - 词形还原不预计算，运行时生成候选再查表。规则可以写得宽，
 *     过度还原会被「候选查不到」自动否掉，不会污染词表。
 *   - 专名不给义原。硬挂 human|人 之类的通用义原只会污染匹配。
 *   - 每步都记录 source，出问题能追到是哪一层判的。
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
// 加载完要把义原表注入推理引擎 —— 见文件末尾 setSememes 调用处的说明。
import { setSememes } from './sememe_infer.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));

/* ------------------------------------------------------------------ 归一化 */

// 撇号缩略：先整体替换，再切词。顺序重要——n't 必须在 't 之前
const CONTRACTIONS = [
  [/\bwo['’]n['’]t\b/g, 'will not'],
  [/\bcan['’]t\b/g, 'can not'],
  [/\bsha['’]n['’]t\b/g, 'shall not'],
  [/\bai['’]n['’]t\b/g, 'is not'],
  [/n['’]t\b/g, ' not'],
  [/['’]re\b/g, ' are'],
  [/['’]ve\b/g, ' have'],
  [/['’]ll\b/g, ' will'],
  [/['’]d\b/g, ' would'],
  [/['’]m\b/g, ' am'],
  [/['’]s\b/g, ''],
];

// 常见拼写错误 / 非标准写法
const TYPO = {
  teh: 'the', adn: 'and', recieve: 'receive', seperate: 'separate',
  occured: 'occurred', thier: 'their', definately: 'definitely',
  wich: 'which', taht: 'that', jsut: 'just',
};

// 可剥离前缀：拆复合词时允许 2 字符段（rework → re + work）
const PREFIXES = new Set([
  're', 'un', 'de', 'pre', 'post', 'non', 'over', 'under', 'multi', 'auto',
  'self', 'co', 'sub', 'inter', 'intra', 'anti', 'pro', 'mis', 'dis',
  'out', 'up', 'down', 'semi', 'quasi', 'meta', 'micro', 'macro', 'hyper',
  'ultra', 'mini', 'mid', 'trans', 'cross', 'bi', 'tri', 'mono', 'poly',
  'pre', 'ex', 'in', 'im', 'il', 'ir',
]);

// 标识类模式：版本号 / 百分位 / 编号
const IDENT_PATTERNS = [
  /^v\d+$/,
  /^p\d{2}$/,
  /^[a-z]{1,4}\d+$/,
  /^\d+[a-z]{1,3}$/,
  /^[a-z]+_\d+$/,
];

/**
 * 正反问归一化：「有没有 / 是不是 / 能不能 / 会不会 / 要不要」。
 *
 * 中文的 A-不-A 是一个疑问句式，不是一个否定。原样喂下去，「有没有」会被切成
 *   「有」+「没」，「没」在候选里挑个最深的义原（spill|溢出），整句就散了。
 *   归一的办法是把中间的「不」去掉，还原成「有 / 是 / 能 / 会 / 要」，
 *   疑问由句末的疑问标记承担，不靠动词形态。
 *
 *   土地有没有价值 → 土地有价值（问的是「有没有」，答的也是「有 / 没有」）
 */
const A_NOT_A = [
  [/有没有/g, '有'], [/是不是/g, '是'], [/能不能/g, '能'],
  [/会不会/g, '会'], [/要不要/g, '要'], [/对不对/g, '对'],
  [/该不该/g, '该'], [/用不用/g, '用'], [/需不需要/g, '需要'],
];

export function normalizeText(text) {
  let s = String(text || '').toLowerCase();
  for (const [re, rep] of CONTRACTIONS) s = s.replace(re, rep);
  for (const [re, rep] of A_NOT_A) s = s.replace(re, rep);
  // 连字符统一：a-b 拆成 a b（保留原词也存一份，见 lookup）
  return s;
}

// 中文词典，由 createSemanticLayer 注入。未注入时中文按单字切。
let ZH_DICT = null;
/** 词 → 词性列表（按义项顺序去重）。切词后做边界校验要用 */
let ZH_POS = null;

/** 调试用只读接口：拿到词典本体，用于离线追踪切词决策 */
export function _zhDict() { return ZH_DICT; }
const ZH_MAX_WORD = 10;

/**
 * 左边界校验：逆向最大匹配只管右边界，退到短候选时会跨过真词的边界。
 *   「农民用锄头」→ 农/民用/锄头 —— 农民用 不是词，退到 民用，可「民」是借来的。
 *   「老师给学生」→ 老师/给/学/生发/书 —— 学生发 不是词，退到 生发，可「生」是借来的。
 * 民用（民用航空）、生发（生发水）都是真词，所以匹配器看不出自己跨了边界。
 *
 * 三条同时满足才重组：
 *   1. 前一个词是单字，且主要作名词（能当主语）—— 排掉 不/好/和/我
 *   2. 前字 + 本词首字 在词典里
 *   3. 本词没有名词义项，且拆掉首字后剩下的不是纯名词
 *      —— 排掉「风险」（本身就是名词）和「下雨」（雨是纯名词，天+下雨 本来就对）
 */
function fixLeftBoundary(toks) {
  if (!ZH_POS || !ZH_DICT) return toks;
  const posOf = w => ZH_POS.get(w) || [];
  const out = [];
  for (const t of toks) {
    const prev = out[out.length - 1];
    if (prev && prev.length === 1 && t.length >= 2) {
      const pp = posOf(prev);
      const tp = posOf(t);
      const rp = posOf(t.slice(1));
      if (pp[0] === 'noun' && !tp.includes('noun') && rp.length &&
          !(rp.length === 1 && rp[0] === 'noun')) {
        const merged = prev + t[0];
        if (ZH_DICT.has(merged)) {
          out[out.length - 1] = merged;
          out.push(t.slice(1));
          continue;
        }
      }
    }
    out.push(t);
  }
  return out;
}

function zhSegment(s) {
  if (!ZH_DICT) return [...s];
  // 逆向最大匹配：中文右边界比左边界稳（「和风险」→ 和 + 风险，正向会切出「和风」）
  const out = [];
  let i = s.length;
  while (i > 0) {
    // 尾缀功能词先单独切。
    //   逆向从右往左吃，「接地」「现在」都是真词，于是
    //   「间接地」被切成 间 / 接地、「出现在」被切成 出 / 现在 ——
    //   助词和介词反客为主，把前面的动词拆了。地/在/于 几乎总在词尾单独成词。
    //   判据：剥掉末字后，前面至少还剩两字，且末尾 2-4 字里有词条
    //   （「直接或间接」→ 间接 在词典，剥；「现在」→ 只剩「现」，不剥）。
    //   注：字符集里只有「地在乎」没有「于」，这是有意的不是笔误 ——
    //   试过补上「于」，「存在于」→存在/于 是对的，可「集中于」也被拆成 集中/于，
    //   而「集中于」是词典词，整体匹配才是对的。拆「X于」需要一张「V于」复合词白名单
    //   （集中于/取决于/致力于/有利于…），本轮不做，记在遗留清单。
    //
    // 名词例外：「殖民地」「目的地」「根据地」的「地」是词根不是助词。
    //   光看「末尾有词条」分不开 —— 「半殖民地」里「殖民」是词（该剥？不），
    //   「间接地」里「接地」也是词（该剥）。两个都满足旧判据，一剥就把名词切碎。
    //   差别在词性：真词根所在的那个词是名词，跨边界的假词是动词
    //   （接地=接电线，动词；殖民地=名词）。所以按词性放行。
    if (i > 2 && '地在乎'.includes(s[i - 1])) {
      const head = s.slice(0, i - 1);
      // 名词词根例外：含这个「地」的最长词条是名词 → 它是词根，不能剥。
      //   只认最长的那个命中词，因为它覆盖的区间最大、最可信。
      let nounRoot = false;
      for (let L = 4; L >= 2; L--) {
        if (head.length < L) continue;
        const cand = head.slice(-L) + s[i - 1];
        if (!ZH_DICT.has(cand)) continue;
        const pos = (ZH_POS && ZH_POS.get(cand)) || [];
        nounRoot = pos.includes('noun');
        break;
      }
      if (!nounRoot) {
        let tailOk = false;
        for (let L = 4; L >= 2 && !tailOk; L--) {
          if (head.length >= L && ZH_DICT.has(head.slice(-L))) tailOk = true;
        }
        if (tailOk) { out.unshift(s[i - 1]); i -= 1; continue; }
      }
    }
    let hit = null;
    const maxL = Math.min(ZH_MAX_WORD, i);
    for (let L = maxL; L >= 1; L--) {
      const cand = s.slice(i - L, i);
      if (ZH_DICT.has(cand)) { hit = cand; break; }
    }
    if (hit) {
      // 否定/半前缀要吸进来：「不」+「透明的」=「不透明的」，「半」+「透明的」=「半透明的」。
      //   逆向最大匹配先吃右边，「透明的」被切走后剩「不」单独成词，
      //   否定信息就丢了 —— 「铁是不透明的」会被读成「铁是透明的」，判反。
      const pre = i - hit.length - 1;
      if (pre >= 0 && '不半无没非'.includes(s[pre]) && ZH_DICT.has(s[pre] + hit)) {
        hit = s[pre] + hit;
      }
      out.unshift(hit); i -= hit.length;
    }
    else { out.unshift(s[i - 1]); i -= 1; }
  }
  return fixLeftBoundary(out);
}

function segRaw(s) {
  const out = [];
  // 中英分流：连续汉字整段走分词器，拉丁词走原有规则。
  // 数字必须单独匹配 —— 原来的正则只有汉字和拉丁字母，
  // 阿拉伯数字整段被丢掉：「公元前5世纪」→ 公元前/世纪，
  // 「1840年鸦片战争」→ 年/鸦片战争。历史文本的时间全靠数字，丢了就无从谈起。
  for (const raw of s.match(/[\u4e00-\u9fa5]+|\d+(?:[.,]\d+)*|[a-z][a-z0-9'’\-]*/g) || []) {
    if (/[\u4e00-\u9fa5]/.test(raw)) {
      out.push(...zhSegment(raw));
      continue;
    }
    if (/^\d/.test(raw)) { out.push(raw.replace(/,/g, '')); continue; }
    const w = raw.replace(/['’]+$/, '');
    if (!w) continue;
    out.push(TYPO[w] || w);
  }
  return out;
}

/* ---------------------------------------------------------------- 问句成分 */

/**
 * 问句成分 —— 一句话在问什么，靠这些词标出来。
 *
 * 为什么要单独切：原来的最大匹配只看词表，问句词要么被切碎，要么被当成实词去撞动词框架。
 *   「商品为什么是劳动产品」→ 商品 / 为 / 什么是 / 劳动产品
 *      「为什么是」被拆成「为」+「什么是」。判对了也是歪打正着 ——
 *      它靠「为」当系词，问的原因被整个吞掉，答出来是「对。商品是劳动产品。」
 *   「商品有什么用」→ 商品 / 有什么 / 用
 *      「有什么」在 HowNet 里是 express（表达）谓词，于是报
 *      「商品不满足『有什么(express)』对施事的要求（人/声/现象）」——
 *      一个问用途的问句，被读成「商品表达了什么」。
 *   「机器为什么不创造价值」→ 机器 / 为什么不 / 创造 / 价值
 *      「为什么不」成了一个词条，谓词位置空出来。
 *   「商品和货币有什么区别」→ 撞同一个 express 谓词。
 *
 * 做法：分词时先把问句词整体切出来，标上意图。它们不是实词 ——
 *   不进分类树，不承担谓词；下游按标记跳过、按标记分派答法。
 * 长词优先：「有什么用」先于「有什么」，「是什么关系」先于「是什么」，
 *   否则「有什么区别」会先被「有什么」吃掉一半，剩下「区别」当宾语。
 */
export const QWORDS = {
  // 问定义
  '指的是什么': 'def', '是什么意思': 'def', '什么意思': 'def', '什么是': 'def',
  '是什么': 'def', '是啥': 'def', '指什么': 'def', '指啥': 'def',
  // 问原因
  '什么原因': 'why', '为什么': 'why', '为啥': 'why', '怎么会是': 'why', '怎么会': 'why',
  // 问用途
  '用来干什么': 'use', '干什么用': 'use', '有什么用': 'use', '干嘛用': 'use', '干什么': 'use',
  // 问有什么 / 列举
  '有哪几种': 'have', '哪几种': 'have', '有哪些': 'have', '什么种类': 'have', '有什么': 'have',
  // 问区别
  '有什么区别': 'diff', '什么区别': 'diff', '有什么不同': 'diff', '什么不同': 'diff',
  '差别在哪': 'diff', '差在哪': 'diff',
  // 问关系
  '是什么关系': 'rel', '有什么关系': 'rel', '什么关系': 'rel',
  // 问来源
  '从哪里来': 'src', '从哪儿来': 'src', '从哪来': 'src', '哪里来': 'src', '哪来的': 'src', '从哪': 'src',
  // 问方式 / 后果
  '会怎样': 'how', '怎么样': 'how', '怎样': 'how', '怎么': 'how', '如何': 'how',
  // 问施事
  '谁': 'who',
  // 假设
  '如果': 'if', '假如': 'if', '要是': 'if', '倘若': 'if',
  // 评价
  '是好还是坏': 'eval', '好事还是坏事': 'eval', '是好是坏': 'eval', '好还是坏': 'eval', '利还是弊': 'eval',
  // 是非问
  '是不是': 'yn', '能不能': 'yn', '会不会': 'yn', '该不该': 'yn', '有没有': 'yn',
};

const QW_SORTED = Object.keys(QWORDS).sort((a, b) => b.length - a.length);

/** 从 i 开始能匹配到的最长问句词，没有则 null */
function matchQW(s, i) {
  for (const q of QW_SORTED) if (s.startsWith(q, i)) return q;
  return null;
}

/** 这个词是不是问句成分；是则返回意图类型（def/why/use/have/diff/rel/src/how/if/eval/yn） */
export function qwordOf(w) {
  return Object.prototype.hasOwnProperty.call(QWORDS, w) ? QWORDS[w] : null;
}

/** 这句话在问什么 —— { kind, word, at }，不是问句则 null */
export function askKind(text) {
  const toks = tokenize(text, null);
  for (let i = 0; i < toks.length; i++) {
    const k = qwordOf(toks[i]);
    if (k) return { kind: k, word: toks[i], at: i };
  }
  // 句末「吗」也是非是问，可它是语气词不是问句词 —— 切不出来，只能看句尾。
  //   不收的话「矩形是四边形吗」整句没有 ask，掉回陈述句路径，答不上。
  if (/吗[？?。\s]*$/.test(normalizeText(text))) {
    return { kind: 'yn', word: '吗', at: toks.length };
  }
  return null;
}

/**
 * vocab 是词表里已登录的词。为什么要它：
 *   「名义GDP」「M1」这种中英混写，分流正则会把它们拆成「名义」+「gdp」，
 *   然后「名义」查不到义项，「gdp」也查不到，整词作废。
 *   词表里明明登录了整词，却因为切分在先而用不上 —— 切分和查表必须倒过来。
 * 只认长度 >= 2 的词：单字交给 zhSegment，否则「不透明的」会被「不」切断，
 *   否定前缀的特殊处理就失效了。
 * 问句词在最前面先切：它标的是「这句在问什么」，优先级高于任何实词切分。
 */
export function tokenize(text, vocab) {
  const s = normalizeText(text);
  const useVocab = !!(vocab && vocab.size);
  const out = [];
  let buf = '';
  const flush = () => { if (buf) { out.push(...segRaw(buf)); buf = ''; } };
  let i = 0;
  while (i < s.length) {
    const qw = matchQW(s, i);
    if (qw) { flush(); out.push(qw); i += qw.length; continue; }
    if (useVocab) {
      let hit = null;
      for (let L = Math.min(24, s.length - i); L >= 2; L--) {
        const cand = s.slice(i, i + L);
        if (vocab.has(cand)) { hit = cand; break; }
      }
      if (hit) { flush(); out.push(hit); i += hit.length; continue; }
    }
    buf += s[i]; i += 1;
  }
  flush();
  return fixCrossAmbiguity(out, vocab);
}

/**
 * 交叉歧义回退 —— 逆向最大匹配先吃右边，会把「因素来分析」切成 因/素来/分析。
 *
 * 「素来」是副词，正好卡在「素」这个位置上；「因素」是名词，本该整体。
 * 两个都是真词，匹配器看不出自己跨了边界。差别在词性：
 *   被错吃进来的那个词是副词/连词（只作状语，不指称对象）
 *   正确切分里 前单字 + 后词首字 合起来是名词
 * 两个条件同时成立才反悔，名词不碰（「从来年」的「来年」是名词，不动）。
 *
 * 为什么放在 tokenize 而不放在 event.js 的 fixTokens：
 *   check3 这类校验拿的是 sl.tokenize 的结果，fixTokens 只在解析路径里跑。
 *   规则留在 fixTokens，分词层就还是错的，gold 和系统会按两种切法对齐。
 */
function fixCrossAmbiguity(toks, vocab) {
  if (!ZH_POS || !ZH_DICT) return toks;
  const out = [];
  for (let i = 0; i < toks.length; i++) {
    const a = toks[i], b = toks[i + 1];
    if (a && b && a.length === 1 && b.length === 2) {
      const head = a + b[0];
      const bs = ZH_POS.get(b) || [];
      const hs = ZH_POS.get(head) || [];
      if (ZH_DICT.has(head)
          && bs.length && bs.every(p => p === 'adv' || p === 'conj')
          && hs.includes('noun')) {
        out.push(head, b[1]); i++; continue;
      }
    }
    // 单字 + 双字：合首字成词、剩下一字也是词，且那个单字自己不成名词，重切。
    //   「两条直线平行」被切成 直 / 线上 —— 逆向匹配从右往左吃，先命中 线上，
    //   左边只剩个「直」。可 直线 和 上 都是词，直线 还带义原（straight_line）。
    //   判据里那个「不成名词」是关键：成名词的单字多半是真词根（「地」在「殖民地」），
    //   拆开就散了；不成名词的（直、斜、底）基本是黏在后面的修饰字，拆了才对。
    if (a && b && a.length === 1 && b.length === 2) {
      const head = a + b[0];
      const tail = b[1];
      const as = ZH_POS.get(a) || [];
      // vocab 里的词是术语（lexicon_fix 手工登录的），术语优先整体成词：
      //   底边 是词，可「底」单独也是名词，光看 POS 分不开 ——
      //   「底边上的中线」于是切成 底 / 边上 / 的 / 中线。术语进了词表就该先认它。
      const isTerm = !!(vocab && vocab.has(head));
      // 反过来也得护住：后面那个双字本身就是登录过的术语时，不许拆。
      //   「木头有光泽」切出 木头 / 有 / 光泽 是对的，可这条规则会拿「有」+「光」
      //   拼出「有光」（base_zh 里正好有这个词），把「光泽」拆成「有光」+「泽」——
      //   一个手工登录的术语，被一个碰巧存在的二字词切成了两半。
      //   判据和上面 isTerm 同源：术语是人工认定的整体，词表说了算，不由词频说了算。
      const bIsTerm = !!(vocab && vocab.has(b));
      if (!bIsTerm && ZH_DICT.has(head) && ZH_DICT.has(tail) && (isTerm || !as.includes('noun'))) {
        out.push(head, tail); i++; continue;
      }
    }
    out.push(a);
  }
  return out;
}

/* ------------------------------------------------------------------ 加载器 */

function readBlock(dir, rel) {
  const p = path.join(dir, rel + '.json');
  if (!fs.existsSync(p)) return null;
  try {
    return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch (e) {
    console.warn(`[semantic-layer] 块解析失败 ${rel}: ${e.message}`);
    return null;
  }
}

// 块名 → 相对路径
const BLOCK_PATHS = {
  core: ['core/sememes', 'core/sememe_index'],
  chars: ['core/chars'],
  xinhua: ['core/xinhua_chars', 'core/radicals'],
  roles: ['core/sememe_roles'],
  senses: ['core/senses'],
  base_en: ['lexicon/base_en'],
  base_zh: ['lexicon/base_zh'],
  morphology: ['lexicon/morphology'],
  closed_class: ['lexicon/closed_class'],
  datetime: ['lexicon/datetime'],
  business: ['domain/business'],
  taxonomy: ['core/taxonomy'],
  periodic: ['core/periodic_table'],
  history: ['core/history_math'],
  geo_natural: ['core/geo_natural'],
  geo_places: ['core/geo_places'],
  // sememes_ext 已废弃：2026-11-12 起内容并入 core/sememes。
  //   保留空壳只为兼容老脚本传 blocks: ['sememes_ext'] 时不报「未知块」。
  sememes_ext: [],
  instances: ['core/instances'],
  shape_defs: ['core/shape_defs'],
  world_dialects: ['core/world_dialects'],
  grammar_zh: ['core/grammar_zh'],
  grammar_en: ['core/grammar_en'],
  lexicon_fix: ['core/lexicon_fix'],
  physical_props: ['core/physical_props'],
  social_structure: ['core/social_structure'],
  interpretation: ['core/interpretation'],
  causation: ['core/causation'],
  correspondence: ['core/correspondence'],
  absences: ['core/absences'],
  math_lineage: ['core/math_lineage'],
  // 跨领域接点：物理 ↔ 数学。单开一块，不并进 math_lineage ——
  //   那边全是数学分科/问题/事件，物理一个节点都没有。
  cross_index: ['core/cross_index'],
  // 演算记忆跟 math_lineage 同在事件层，但分开两个块 ——
  //   那边是人类数学史，这边是我算过的。混在一起会让「我算过」变成「数学史上成立」。
  calc_memory: ['core/calc_memory'],
};

// 依赖闭包：要 A 就自动带上 A 依赖的
const DEPS = {
  base_en: ['core'],
  base_zh: ['core', 'chars'],
  chars: ['core'],
  xinhua: ['core'],
  roles: ['core'],
  senses: ['core', 'roles'],
  morphology: ['base_en'],
  business: ['base_en', 'morphology'],
  closed_class: [],
  datetime: [],
  taxonomy: [],
  periodic: [],
  history: [],
  geo_natural: ['core'],
  geo_places: ['core'],
  shape_defs: ['core'],
  world_dialects: ['core'],
  grammar_zh: [],
  grammar_en: [],
  lexicon_fix: ['core'],
  physical_props: ['core'],
  social_structure: ['core'],
  interpretation: ['core'],
  causation: ['core'],
  correspondence: ['core'],
  absences: ['core'],
  math_lineage: ['core'],
  cross_index: ['core'],
  calc_memory: [],
  core: [],
};

function resolveBlocks(want) {
  const seen = new Set();
  const stack = [...want];
  while (stack.length) {
    const b = stack.pop();
    if (seen.has(b)) continue;
    if (!BLOCK_PATHS[b]) {
      console.warn(`[semantic-layer] 未知块 ${b}，跳过`);
      continue;
    }
    seen.add(b);
    for (const d of DEPS[b] || []) stack.push(d);
  }
  return [...seen];
}

export function createSemanticLayer(opts = {}) {
  const dir = opts.dir || HERE;
  const want = opts.blocks || ['core', 'chars', 'xinhua', 'roles', 'senses', 'taxonomy', 'periodic', 'history', 'geo_natural', 'geo_places', 'instances', 'shape_defs', 'lexicon_fix', 'physical_props', 'social_structure', 'interpretation', 'causation', 'correspondence', 'absences', 'math_lineage', 'cross_index', 'calc_memory', 'world_dialects', 'grammar_zh', 'grammar_en', 'base_en', 'base_zh', 'morphology', 'closed_class', 'datetime', 'business'];
  const blocks = resolveBlocks(want);

  const data = {};
  const missing = [];
  for (const b of blocks) {
    for (const rel of BLOCK_PATHS[b]) {
      const d = readBlock(dir, rel);
      if (d) data[rel] = d;
      else missing.push(rel);
    }
  }

  const baseEn = data['lexicon/base_en']?.entries || {};
  const baseZh = data['lexicon/base_zh']?.entries || {};
  const charData = data['core/chars']?.entries || {};
  const xinhuaChars = data['core/xinhua_chars']?.entries || {};
  const radicalMap = data['core/radicals']?.entries || {};
  const roleTriples = data['core/sememe_roles']?.entries || [];
  const roleList = data['core/sememe_roles']?.roles || [];
  const sensesData = data['core/senses']?.entries || {};
  const zhSenseIndex = data['core/senses']?.zh_index || {};
  // 课本骨架分类树：66 个节点，按需展开，不碰 GBIF 全量两万多个科
  const taxonNodes = data['core/taxonomy']?.nodes || [];
  const taxonById = {};
  const taxonByName = {};   // 中文名 / 拉丁名 → id
  for (const t of taxonNodes) {
    taxonById[t.id] = t;
    if (t.cn) taxonByName[t.cn] = t.id;
    if (t.latin) taxonByName[t.latin.toLowerCase()] = t.id;
  }
  // 元素周期表：118 个，课本覆盖 32 个
  const elements = data['core/periodic_table']?.elements || [];
  const elByZ = {}, elBySymbol = {}, elByCn = {}, elByEn = {};
  for (const e of elements) {
    elByZ[e.z] = e;
    if (e.symbol) elBySymbol[e.symbol.toLowerCase()] = e;
    if (e.cn) elByCn[e.cn] = e;
    if (e.en) elByEn[e.en.toLowerCase()] = e;
  }
  // 历史朝代 / 数系：两棵小骨架
  const hm = data['core/history_math'] || {};
  // 地理是两层，不是一块：
  //   geo_natural 自然地理（气候带/地形/干湿区），按自然规律切
  //   geo_places  人文地理（大洲/地区/国家/行政区），按人的组织切
  const gn = data['core/geo_natural'] || {};
  const skeletons = {
    dynasty: hm.dynasty || [],
    number: hm.number || [],
    geo_natural: gn.entries || [],
  };
  const skelIdx = {};
  for (const [kind, list] of Object.entries(skeletons)) {
    skelIdx[kind] = { byId: {}, byCn: {} };
    for (const n of list) {
      skelIdx[kind].byId[n.id] = n;
      if (n.cn) skelIdx[kind].byCn[n.cn] = n;
    }
  }
  // 义原 → 它在 role 三元组里的位置。世界坐标的反查表。
  const semRoleIdx = {};
  for (const e of roleTriples) {
    (semRoleIdx[e.p] = semRoleIdx[e.p] || { out: [], in: [] }).out.push(e);
    (semRoleIdx[e.c] = semRoleIdx[e.c] || { out: [], in: [] }).in.push(e);
  }
  const biz = data['domain/business'] || { abbr: {}, sememe_override: {}, proper_nouns: [] };
  // 词→义原的修正：lexicon_fix 在前，业务 override 在后（业务域可以压过通用修正）
  const lexFix = data['core/lexicon_fix']?.entries || {};
  const override = { ...lexFix, ...(biz.sememe_override || {}) };
  // normalizeText 会把输入转小写，「M1」到 lookup 时已经是「m1」，
  //   词表 key 却是「M1」，查不到。补一份小写别名 —— 中文不受影响。
  for (const [k, v] of Object.entries({ ...override })) {
    const lk = k.toLowerCase();
    if (lk !== k && !(lk in override)) override[lk] = v;
  }
  // 词表已登录的词，供 tokenize 做整体切分（中英混写词必须靠它）
  const vocabSet = new Set(Object.keys(override));
  // 中文分词词典：base_zh 13.5 万词条 + override 里的中文词（工作流/合规 这类 HowNet 没有的）
  ZH_DICT = new Set(Object.keys(baseZh));
  for (const w of Object.keys(override)) {
    if (/[\u4e00-\u9fa5]/.test(w)) ZH_DICT.add(w);
  }
  // 词性表：切词后的边界校验要判「前一个字是不是名词」「这个词有没有名词义项」。
  //   只收中文词，13 万词规模，构建一次几毫秒。
  ZH_POS = new Map();
  for (const [w, nos] of Object.entries(zhSenseIndex)) {
    if (!/[\u4e00-\u9fa5]/.test(w)) continue;
    const ps = [];
    for (const no of nos) {
      const s = sensesData[no];
      if (s && s.pos && !ps.includes(s.pos)) ps.push(s.pos);
    }
    if (ps.length) ZH_POS.set(w, ps);
  }
  // 义原 = HowNet 基底 + 课本骨架扩展（生物分类/元素/朝代/数系/地理）
  // 扩展义原带 src:'textbook' 与 world 域标记（science:biology / sociology:history 等）
  // 物理属性承载：物 → 属性维度 → 值
  const physicalProps = data['core/physical_props']?.entries || {};
  const socialStructure = data['core/social_structure'] || {};
  const interpretation = data['core/interpretation'] || {};
  const causation = data['core/causation'] || {};
  const correspondence = data['core/correspondence'] || {};
  // 数学分科谱系。单独一块，不并进 causation —— 里面的 spawns 是历史催生，
  //   不是逻辑因果，混进 causation 会让反事实推理问出「没有第五公设之争，
  //   非欧几何还存在吗」这种不能这么问的问题。见 core/math_lineage.json 的 note。
  const mathLineage = data['core/math_lineage'] || {};
  // 跨领域接点：物理侧的什么，靠数学侧的什么算出来。见 core/cross_index.json 的 note ——
  //   这张表不写「A 属于 B」，只写「各自在干什么 + 为什么能接上」。
  const crossIndex = data['core/cross_index'] || {};
  // 演算记忆：跟 mathLineage 同一个层（都记「发生过的事」），但两块数据互不相通。
  //   谁想读数学史就读 mathLineage，谁想读我算过什么就读 calcMemory —— 没有一条路能同时拿到。
  const calcMemory = data['core/calc_memory'] || null;
  const absences = data['core/absences'] || { entries: [] };
  // 义原只有一套。2026-11-12 起 HowNet 原始库与自建义原物理合并进 core/sememes.json，
  //   src 字段标记条目原始来源（hownet / manual / textbook / coined / ext）。
  //   sememesExt 这个名字保留下来，指的是「非 HowNet 来源的自建义原」——
  //   分词词典和中文名反查只认它们，理由见下面的注释。
  const sememesBase = data['core/sememes']?.entries || {};
  const sememesExt = {};
  for (const [k, v] of Object.entries(sememesBase)) {
    if (v && v.src && v.src !== 'hownet') sememesExt[k] = v;
  }
  const instances = data['core/instances']?.entries || {};
  // 义原名也要进分词词典。
  //   词典原来只收 base_zh 和 override 的中文词，于是「土地改良」被切成
  //   「土地 + 改良」——「改良」单独看是 improve（改良），整句谓语就变成「改良」，
  //   主语变成「土地」，句子散掉。术语是整体概念，切开就没了。
  //   加进来之后，tokenize 和 sememesOfText 用同一份词典，两边切分才对得上。
  //   sememesOfText 走的是 tokenize(text, vocabSet) 那条分支，只看 vocabSet 不看 ZH_DICT，
  //   所以两份都要补，否则 sl.tokenize 和 analyze 会切出两种结果。
  //   只补 ext（课本骨架新增的术语：土地改良、相对过剩人口…）。
  //   base 那 957 个是 HowNet 原有的，base_zh 已经覆盖；全塞进 vocabSet 反而会把
  //   「一部分」先切成「部分」——最长匹配从 vocabSet 里先命中短词，剩下的「一」
  //   再被 segRaw 单切出来，句式就散了。
  for (const v of Object.values(sememesExt)) {
    const z = v && v.zh;
    if (z && z.length >= 2 && /[\u4e00-\u9fa5]/.test(z)) { ZH_DICT.add(z); vocabSet.add(z); }
  }

  // 实例表（商鞅、秦始皇、井田制…）也要进分词词典。
  //   lookup 认得这些词，可分词阶段不认 —— 「秦始皇建立了统一的多民族国家」
  //   被切成 秦 / 始 / 皇：始 落到 FuncWord，皇 干脆没有义原，
  //   一个完整的人名散成朝代名 + 虚词 + 空。
  //   实例是整体概念，切开就丢了「这是一个人」这个信息。
  for (const w of Object.keys(instances)) {
    if (w.length >= 2 && /[\u4e00-\u9fa5]/.test(w)) { ZH_DICT.add(w); vocabSet.add(w); }
  }
  // patches 已物理合并进条目（2026-11-12）——
  //   原 sememes_ext.json 的 756 条 patch 现在是条目自身的字段：patched=true 标记改过，
  //   patch_note 记录为什么改。加载时不再有覆盖这一步，也没有两套义原并存。
  const sememePatches = {};
  const sememes = { ...sememesBase };
  // 几何图形的组合式定义。
  //   这些不是义原 —— 义原是边、角、平行、垂直、相等、封闭，图形是义原的组合。
  //   所以它们不进 up 树（up 留空），只带 by（由什么构成）。
  //   is-a 由条件包含推出，不由父指针给出：条件盖得住就是子类。
  //   正方形不用写两条父链 —— 它的条件同时盖住矩形和菱形，两句自然都成立。
  const shapeDefs = data['core/shape_defs']?.entries || {};
  // 组合式定义：kind=shape + by（extends 父图形、add 新增条件）。
  //   reason.js 的 shapeConditions 只认 kind === 'shape' 且有 by 的节点 ——
  //   缺这两个字段，图形就退回纯 up 链，答不出「矩形和菱形差在哪」。
  //   所以已有义原节点也要补上，不能「存在就跳过」：
  //   几何补节点那轮建了 rectangle/rhombus/square 等义原，如果在这里被跳过，
  //   它们的 by 永远进不了 sememes，条件对比就成了空转。
  for (const [k, v] of Object.entries(shapeDefs)) {
    const def = {
      kind: 'shape',
      by: { extends: v.extends || null, add: v.add || [] },
    };
    if (sememes[k]) {
      Object.assign(sememes[k], def);
      if (!sememes[k].zh && v.zh) sememes[k].zh = v.zh;
      if (!sememes[k].en && v.en) sememes[k].en = v.en;
    } else {
      sememes[k] = { zh: v.zh, en: v.en, up: [], ...def, src: 'shape_defs' };
    }
  }
  // 图形名也是词，分词词典要收。
  //   不收的话「正方形是矩形吗」会被切成「正方」+「形」，整句散掉。
  const shapeZhIndex = new Map();
  for (const [k, v] of Object.entries(shapeDefs)) {
    const z = v && v.zh;
    if (!z) continue;
    if (!shapeZhIndex.has(z)) shapeZhIndex.set(z, k);
    if (z.length >= 2 && /[\u4e00-\u9fa5]/.test(z)) { ZH_DICT.add(z); vocabSet.add(z); }
  }
  // 手工义原的中文名也要进分词词典。
  //   base_zh 那 13.5 万词条是 HowNet 时代就有的词，后来手工补的义原它不认识：
  //   「两条直线平行」被切成 两/条/直/线上/平行 —— 直线明明有义原（straight_line|直线），
  //   但那个义原的 src 是 manual，不在 base_zh 里，分词阶段就看不见它。
  //   判据用 src：hownet 来的 base_zh 已覆盖，不重复加（加了反而让最长匹配先吃短词，
  //   见上面 ext 那段注释）；其余来源都是后来补的术语，必须补。
  for (const v of Object.values(sememes)) {
    if (!v || v.src === 'hownet') continue;
    const z = v.zh;
    if (z && z.length >= 2 && /[\u4e00-\u9fa5]/.test(z)) { ZH_DICT.add(z); vocabSet.add(z); }
  }
  for (const [k, p] of Object.entries(sememePatches)) {
    if (sememes[k]) sememes[k] = { ...sememes[k], ...p, patched: true };
  }
  // 骨架义原按中文名反查。
  // 新建的义原（Beijing|北京、western_europe|西欧）HowNet 词表里根本没有，
  // base 只能给出泛义原（北京→中国/专/国都/市/地方）。要靠义原自己的中文名接回词。
  const skeletonZhIndex = new Map();
  for (const k of Object.keys(sememes)) {
    const v = sememes[k];
    if (v.skeleton && v.zh && !skeletonZhIndex.has(v.zh)) skeletonZhIndex.set(v.zh, k);
  }
  // 扩展义原按中文名反查。
  // 和骨架同一个道理：新建义原 HowNet 词表里没有（化合物、化学反应、蛋白质），
  // 只能靠义原自己的中文名接回词，否则 lookup 只给泛义原（化合物 → 化学物）。
  // 只对 sememes_ext 生效 —— HowNet 原有 2192 条的 zh 重复太多（「变」「物」各占几十个），
  // 全覆盖会把拆词结果污染掉。
  const extZhIndex = new Map();
  for (const [k, v] of Object.entries(sememesExt)) {
    if (v && v.zh && sememes[k] && !extZhIndex.has(v.zh)) extZhIndex.set(v.zh, k);
  }
  // 扩展义原的中文名也是词，要进分词词典。
  // 不进的话「纯净物」被切成「纯净」+「物」，「单质」切成「单」+「质」——
  // 句子里根本没有这个词，pick 再准也接不上。
  for (const zh of extZhIndex.keys()) {
    if (/[\u4e00-\u9fa5]/.test(zh)) ZH_DICT.add(zh);
  }
  // 人工补丁里的词同理：碳水化合物、官能团、肽键，HowNet 词典里没有。
  try {
    const sfx = JSON.parse(fs.readFileSync(path.join(__dirname, 'lexicon/sememe_fix.json'), 'utf8')).entries || {};
    for (const w of Object.keys(sfx)) {
      if (/[\u4e00-\u9fa5]/.test(w)) ZH_DICT.add(w);
    }
  } catch (e) {}

  // 动宾结构被 HowNet 收成了复合词，切分会把谓语和宾语吞成一个形容词。
  //   「有价值」→ precious|珍，于是「土地有没有价值」切成「土地 / 有价值」，
  //   价值这个概念整个消失，判定也就无从下手。
  //   这类词必须拆开：有 + 价值，让受事约束去选「有」该取哪个义项
  //   （own|有 要求受事是可占有的东西，价值不是 —— 这时候才轮到「有」的疑问形式）。
  //   剔的是分词词典，不是词条本身：单独查「有价值」照样能查到 precious|珍。
  const ZH_SPLIT = new Set([
    '有价值', '有用处', '有意义', '有好处', '有影响', '有作用',
    '起作用', '发生作用', '产生作用', '发挥价值',
    // 「社会政治」在 HowNet 里是独立词条（social politics），可中文里几乎不单用。
    //   「中国封建社会政治的基本特征」逆向最大匹配先吃到 4 字的「社会政治」，
    //   把前面的「封建社会」拆成「封建」+ 借来的「社会」，语义整个错位。
    //   剔出词典后切成 封建社会 / 政治，两边都是完整的词。
    '社会政治',
    // 「占主导地位」在 HowNet 里整条是 able|能 —— 完全错，主导是 primary|主。
    //   拆成 占 + 主导 + 地位：占（occupy）拿走宾语，主导说明性质，地位是落点。
    '占主导地位',
    // 「在一起」整条挂 BeMember|隶属（是成员），可它只是「一起」加了介词。
    //   拆成 在 + 一起，一起本身就是 together|共同。
    '在一起',
    // 「不可克服」是「不可+X」能产结构，整体切会把否定吃掉。拆成 不可 + 克服。
    '不可克服',
    // 「地上」整条是位置词，可它常在「大地/土地 + 上」里借走那个地：
    //   中华大地上的各民族 → 中华 / 大 / 地上 / 的。拆开后 大地 才拿得回来。
    '地上',
    // 「拥有大量」是 动词+形容词+量，整条切会把「拥有」和「大量」都吃掉。
    '拥有大量', '有大量',
    // 「但同时」整条进词典，「但」和「同时」都是独立虚词，合起来并不成词。
    '但同时',
  ]);
  for (const w of ZH_SPLIT) ZH_DICT.delete(w);

  // 世界方言：界门纲目科属种是世界通用语，飞禽走兽虫鱼是汉语民间方言。
  // 方言不是标签，是一整套切法，有自己完整的 up 链，只是不参与标准语层级。
  const dialectBlock = data['core/world_dialects'] || {};
  const dialectSplits = dialectBlock.dialects || {};
  // 语法层：语言规则独立于世界规则，各语言一套，互不通用
  const grammarZh = data['core/grammar_zh'] || {};
  const grammarEn = data['core/grammar_en'] || {};
  const sememeIndex = data['core/sememe_index']?.entries || {};
  const morph = data['lexicon/morphology'] || { suffix_rules: [], irregular: {} };
  const closed = data['lexicon/closed_class']?.classes || {};
  const dt = data['lexicon/datetime'] || {};

  // 封闭类词 → 类别名
  const closedMap = new Map();
  for (const [cls, words] of Object.entries(closed)) {
    for (const w of words) closedMap.set(w, cls);
  }
  // 时间词 → tag
  const dtMap = new Map();
  for (const [k, tag] of [['weekdays', 'weekday'], ['weekday_abbr', 'weekday'],
    ['months', 'month'], ['month_abbr', 'month'], ['relative', 'relative_time'],
    ['units', 'time_unit'], ['placeholders', 'date_placeholder']]) {
    for (const w of dt[k] || []) dtMap.set(w, tag);
  }

  const properSet = new Set(biz.proper_nouns || []);
  const roleSet = new Set(biz.roles || []);
  const identSet = new Set(biz.identifiers || []);
  const abbr = biz.abbr || {};
  const compounds = biz.compounds || {};

  const IRREGULAR = morph.irregular || {};
  const RULES = (morph.suffix_rules || []).slice().sort((a, b) => b.suffix.length - a.suffix.length);

  const stats = { base: 0, zh: 0, closed: 0, datetime: 0, abbr: 0, morph: 0, compound: 0, proper: 0, unknown: 0, cache: 0 };
  const cache = new Map();

  /* ---------------------------------------------------------- 词形候选 */

  function undouble(s) {
    if (s.length >= 2 && s[s.length - 1] === s[s.length - 2] && !'aeiou'.includes(s[s.length - 1])) {
      return s.slice(0, -1);
    }
    return null;
  }

  function morphCandidates(w) {
    const out = [];
    if (IRREGULAR[w]) out.push(IRREGULAR[w]);
    for (const r of RULES) {
      const suf = r.suffix;
      if (!w.endsWith(suf)) continue;
      const stemLen = w.length - suf.length;
      if (stemLen < (r.min_stem || 3)) continue;
      const stem = w.slice(0, stemLen) + (r.repl || '');
      out.push(stem);
      if (r.add_e) out.push(stem + 'e');
      if (r.undouble) {
        const u = undouble(stem);
        if (u) {
          out.push(u);
          if (r.add_e) out.push(u + 'e');
        }
      }
    }
    // 前缀剥离：rework → work, unblock → block, deescalate → escalate
    for (let L = 2; L <= 5 && L < w.length - 2; L++) {
      const pre = w.slice(0, L);
      if (PREFIXES.has(pre)) out.push(w.slice(L));
    }
    return out;
  }

  /* ---------------------------------------------------------- 复合词切分 */

  function splitCompound(w) {
    const n = w.length;
    if (n < 5) return null;
    const INF = 99;
    const best = new Array(n + 1).fill(INF);
    const prev = new Array(n + 1).fill(-1);
    best[0] = 0;
    for (let i = 0; i < n; i++) {
      if (best[i] === INF) continue;
      for (let j = i + 2; j <= Math.min(n, i + 14); j++) {
        const seg = w.slice(i, j);
        // 2 字符段只接受前缀；其余段要能直查或经词形还原查到
        const ok = seg.length === 2
          ? PREFIXES.has(seg)
          : !!segSememes(seg);
        if (ok && best[i] + 1 < best[j]) {
          best[j] = best[i] + 1;
          prev[j] = i;
        }
      }
    }
    if (best[n] === INF || best[n] < 2) return null;
    const parts = [];
    let cur = n;
    while (cur > 0) {
      const p = prev[cur];
      parts.push(w.slice(p, cur));
      cur = p;
    }
    return parts.reverse();
  }

  /**
   * 用义项 def 的根义原校正义原顺序。
   *
   * HowNet 的义原数组是 def 树遍历顺序，根不保证在第一位：
   *   「多年」def = {time|时间:TimeSect={year|年}, quantity={many|多}}
   *   数组却是 [many|多, time|时间, year|年]
   * 取 [0] 就把时间词当成数量词，「公元前」当成专名，「鸦片战争」当成国家，
   * 「中央集权」当成动物。义原管「发生了什么」，根义原才是这个词的类，
   * 必须排在最前 —— 否则下游按 sememes[0] 判槽位全错。
   */
  function orderByRoot(w, arr) {
    const nos = zhSenseIndex[w];
    if (!nos || !nos.length) return arr;
    const roots = [];
    for (const no of nos) {
      const s = sensesData[no];
      if (s && s.root && !roots.includes(s.root)) roots.push(s.root);
    }
    if (!roots.length) return arr;
    const front = roots.filter(r => arr.includes(r));
    if (!front.length) return arr;
    return [...front, ...arr.filter(x => !front.includes(x))];
  }

  function sememesOfKnown(w) {
    // override 优先级最高：人工校准过的词，压过 HowNet 原始义原
    if (override[w]) return override[w];
    // 数字按形给义原，不靠词表枚举。
    //   HowNet 只收了 0-99 和几个整百整千，四位年份全在表外：
    //   「1840」查不到任何义原，「公元前5世纪到1840年」的时间轴断在 1840。
    //   而历史文本的年代、人口、田亩全是四位以上数字 —— 数字是开放集合，
    //   枚举必然漏，只能按字形判：纯数字串一律是基数。
    if (/^\d+(?:\.\d+)?$/.test(w)) return ['cardinal|基数'];
    if (baseEn[w]) return orderByRoot(w, baseEn[w]);
    if (baseZh[w]) return orderByRoot(w, baseZh[w]);
    if (abbr[w]) {
      const acc = [];
      for (const x of abbr[w].split(/\s+/)) {
        let s = baseEn[x] || baseZh[x];
        if (!s) {
          for (const c of morphCandidates(x)) {
            s = baseEn[c] || baseZh[c];
            if (s) break;
          }
        }
        if (s) acc.push(...s);
      }
      if (acc.length) return [...new Set(acc)];
    }
    return null;
  }

  // 段判定：直查 + 词形还原 + 前缀剥离，供复合词切分用
  function segSememes(seg) {
    const s = sememesOfKnown(seg);
    if (s) return s;
    for (const c of morphCandidates(seg)) {
      const t = sememesOfKnown(c);
      if (t) return t;
    }
    return null;
  }

  /* ---------------------------------------------------------- 汉语构词 */

  /**
   * 词 = 字的组合。
   *
   * 字义是同一个字的所有义项集合（核：果核 / 核心 / 核对），不是单一义，
   * 所以组合不是简单并集：先取交集作为「高置信核心」（审核 → 审有 check、核有 check），
   * 交集为空时退回并集做宽召回（测试 → measure/guess + try/exam）。
   *
   * 有任一字不认识就返回 null —— 宁可 unknown，也不拿残缺的字拼一个假义原。
   */
  function charCompose(w) {
    if (!/^[\u4e00-\u9fa5]+$/.test(w) || w.length < 2) return null;
    const sets = [];
    for (const c of w) {
      const e = charData[c];
      if (!e || !Array.isArray(e.sememes) || !e.sememes.length) return null;
      sets.push(new Set(e.sememes));
    }
    let inter = new Set(sets[0]);
    const union = new Set(sets[0]);
    for (const s of sets.slice(1)) {
      inter = new Set([...inter].filter(x => s.has(x)));
      for (const x of s) union.add(x);
    }
    return { core: [...inter], all: [...union], chars: [...w] };
  }

  /* ---------------------------------------------------------- 主查询 */

  // 具体实体表：词 → { isa, note }。lookup 用，切词后合并也用。
  const instanceIndex = new Map();
  for (const [w, v] of Object.entries(instances)) {
    if (v && v.isa) instanceIndex.set(w, v);
  }

  function lookup(raw) {
    const w0 = String(raw || '').toLowerCase().replace(/['’]+$/, '');
    if (!w0) return { word: '', sememes: [], tags: [], source: 'empty' };
    if (cache.has(w0)) { stats.cache++; return cache.get(w0); }

    let res = null;

    // 1. 人工校准的义原直挂（优先级最高，压过 HowNet 拆词噪音）
    if (override[w0]) {
      // 修正值排首位（推理取首义原），HowNet 原有义项接在后面。
      //   只给修正值会把「这个词的义原集合里有 X」判成「没有」——
      //   宽松指标和「认不认识这个概念」都会失真，语料一换就冒出假真缺。
      const baseRoots = [];
      for (const no of (zhSenseIndex[w0] || [])) {
        const sd = Array.isArray(sensesData) ? sensesData[no] : sensesData[no];
        if (sd && sd.root) baseRoots.push(sd.root);
      }
      const merged = [...new Set([...(override[w0] || []), ...baseRoots])];
      res = { word: w0, lemma: w0, sememes: merged, tags: ['override'], source: 'override' };
      stats.override = (stats.override || 0) + 1;
    }

    // 1.5 具体实体挂靠。义原只有 2192 个，商鞅、秦孝公、连坐、腰斩这些具体东西
    //     在 HowNet 里没有位置，只能挂到最近的类型义原下面。
    //     挂上了才能判「能不能当施事」—— 人是 human|人，制度是 system|制度。
    if (!res) {
      const inst = instanceIndex.get(w0);
      if (inst) {
        res = {
          word: w0, lemma: w0, sememes: [inst.isa], tags: ['instance'],
          source: 'instance', isa: inst.isa, note: inst.note || null,
        };
        stats.instance = (stats.instance || 0) + 1;
      }
    }

    // 2. 骨架义原：中文名就是词本身（北京 → Beijing|北京，西欧 → western_europe|西欧）。
    //    新建义原不在 HowNet 词表里，必须靠义原自己的中文名接回词，
    //    否则 base 只给泛义原（北京 → 中国/专/国都/市/地方），精确坐标就丢了。
    //
    //    骨架命中就只给骨架：一个词面一个位置。
    //    方言不是第二个候选，是同一条链的另一种分法（头尾一致，中间不同），
    //    由义原的 dialect 字段记着，运算时走另一条路径，不在这里并列成候选。
    if (!res) {
      const sk = skeletonZhIndex.get(w0);
      if (sk) {
        res = { word: w0, lemma: w0, sememes: [sk], tags: ['skeleton'], source: 'skeleton' };
        stats.skeleton = (stats.skeleton || 0) + 1;
      }
    }

    // 2.5 扩展义原：义原的中文名就是这个词（化合物 → compound|化合物，
    //     化学反应 → chemical_reaction|化学反应）。放在 base 之前，
    //     因为 base 只给泛义原，精确坐标会丢。
    if (!res) {
      const ex = extZhIndex.get(w0);
      if (ex) {
        res = { word: w0, lemma: w0, sememes: [ex], tags: ['ext'], source: 'ext' };
        stats.ext = (stats.ext || 0) + 1;
      }
    }

    // 2.6 图形定义：图形不是义原，可它也是词，也得有自己的位置。
    //     不接这一步，「矩形」「梯形」会掉进 HowNet 拆词 ——
    //     「等边三角形」被切成「等边」+「三角」+「形」，整句就散了。
    if (!res) {
      const sh = shapeZhIndex.get(w0);
      if (sh) {
        res = { word: w0, lemma: w0, sememes: [sh], tags: ['shape'], source: 'shape' };
        stats.shape = (stats.shape || 0) + 1;
      }
    }

    // 3. 缩写表优先于 base：base 里短词的义原噪音大（ip → AnimalHuman|动物），
    //    abbr 是人工维护的，每条都确认过。展开拿不到义原时才回落 base。
    if (!res && abbr[w0]) {
      const acc = [];
      for (const x of abbr[w0].split(/\s+/)) {
        let s = sememesOfKnown(x);
        if (!s) {
          for (const c of morphCandidates(x)) {
            s = sememesOfKnown(c);
            if (s) break;
          }
        }
        if (s) acc.push(...s);
      }
      if (acc.length) {
        res = {
          word: w0, lemma: abbr[w0], sememes: [...new Set(acc)],
          tags: ['abbr'], source: 'abbr',
        };
        stats.abbr++;
      }
    }

    // 3. base 直查
    if (!res) {
      const direct = sememesOfKnown(w0);
      if (direct) {
        res = { word: w0, lemma: w0, sememes: direct, tags: [], source: 'base' };
        stats.base++;
      }
    }

    // 4. 封闭类 / 时间词
    if (!res && closedMap.has(w0)) {
      res = { word: w0, lemma: w0, sememes: [], tags: ['closed:' + closedMap.get(w0)], source: 'closed' };
      stats.closed++;
    }
    if (!res && dtMap.has(w0)) {
      res = { word: w0, lemma: w0, sememes: [dt.sememe || 'time|时间'], tags: [dtMap.get(w0)], source: 'datetime' };
      stats.datetime++;
    }

    // 5. 词形还原
    if (!res) {
      for (const c of morphCandidates(w0)) {
        const s = sememesOfKnown(c);
        if (s) {
          res = { word: w0, lemma: c, sememes: s, tags: ['inflected'], source: 'morph' };
          stats.morph++;
          break;
        }
      }
    }

    // 6. 复合词
    if (!res) {
      const parts = splitCompound(w0);
      if (parts) {
        const acc = [];
        for (const p of parts) {
          const s = segSememes(p);
          if (s) acc.push(...s);
        }
        if (acc.length) {
          res = { word: w0, lemma: w0, parts, sememes: [...new Set(acc)], tags: ['compound'], source: 'compound' };
          stats.compound++;
        }
      }
    }

    // 7. 预生成的复合词快照
    if (!res && compounds[w0]) {
      res = {
        word: w0, lemma: w0, parts: compounds[w0].parts,
        sememes: compounds[w0].sememes, tags: ['compound'], source: 'compound',
      };
      stats.compound++;
    }

    // 8. 连字符词拆段（in-thread / sign-off / cash-positioning）
    if (!res && w0.includes('-')) {
      const segs = w0.split('-').filter(x => x.length >= 2);
      const acc = [];
      for (const seg of segs) {
        const r = lookup(seg);
        if (r.sememes.length) acc.push(...r.sememes);
      }
      if (acc.length) {
        res = { word: w0, lemma: w0, parts: segs, sememes: [...new Set(acc)], tags: ['hyphen'], source: 'compound' };
        stats.compound++;
      }
    }

    // 9. 专名 / 角色 / 标识（不给义原）
    if (!res) {
      if (roleSet.has(w0)) res = { word: w0, lemma: w0, sememes: [], tags: ['ROLE'], source: 'proper' };
      else if (properSet.has(w0)) res = { word: w0, lemma: w0, sememes: [], tags: ['PROPER'], source: 'proper' };
      else if (identSet.has(w0) || IDENT_PATTERNS.some(re => re.test(w0))) {
        res = { word: w0, lemma: w0, sememes: [], tags: ['IDENT'], source: 'proper' };
      }
      if (res) stats.proper++;
    }

    // 10. 汉语构词兜底：整词查不到、也切不开时，才按字义交集给一个近似。
    //     只认交集——交集为空说明这几个字没有共同义项，并集只会是噪音堆。
    //     位置必须在最后：否则会盖掉 override / 词级 / 专名判定，
    //     把「该分词查的词」变成「整词一堆杂义」。
    if (!res) {
      const cc = charCompose(w0);
      if (cc && cc.core.length) {
        res = {
          word: w0, lemma: w0, chars: cc.chars,
          sememes: cc.core, core: cc.core, all: cc.all,
          tags: ['char_compose'], source: 'char',
        };
        stats.char = (stats.char || 0) + 1;
      }
    }

    // 11. 兜底
    if (!res) {
      res = { word: w0, lemma: w0, sememes: [], tags: ['UNKNOWN'], source: 'unknown' };
      stats.unknown++;
    }

    cache.set(w0, res);
    return res;
  }

  /* ---------------------------------------------------------- 文本级 */

  function sememesOfText(text) {
    const acc = new Set();
    const detail = [];
    for (const w of tokenize(text, vocabSet)) {
      const r = lookup(w);
      if (r.sememes.length) {
        for (const s of r.sememes) acc.add(s);
        detail.push({ w, sememes: r.sememes, source: r.source });
      }
    }
    return { sememes: [...acc], detail };
  }

  // 查询扩展：给定词，返回同义原的其他词（可限定语言、限条数）
  function expand(raw, { limit = 20, lang = 'en', minOverlap = 1 } = {}) {
    const r = lookup(raw);
    if (!r.sememes.length) return [];
    const hits = new Map();
    for (const s of r.sememes) {
      const bucket = sememeIndex[s] || {};
      for (const w of bucket[lang] || []) {
        if (w === r.word || w === r.lemma) continue;
        hits.set(w, (hits.get(w) || 0) + 1);
      }
    }
    return [...hits.entries()]
      .filter(([, n]) => n >= minOverlap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([w, n]) => ({ word: w, overlap: n }));
  }

  // 义原关系（上下位/反义）
  function related(raw, kind = 'up') {
    const r = lookup(raw);
    const out = new Set();
    for (const s of r.sememes) {
      const node = sememes[s];
      if (!node) continue;
      for (const x of node[kind] || []) out.add(x);
    }
    return [...out];
  }

  /**
   * 按义原区分度排序，取最显著的 n 个。
   *
   * 为什么需要：HowNet 的 merge 会把一个词所有义项合并（will → die|死 + text|语文），
   * 直接并集噪音大。这里用 TF/IDF 思路——义原越少词共享（df 小），越有区分度。
   * 下游做匹配时优先用 salient，需要全貌时用 sememesOfText。
   */
  // 虚词类义原：几乎每个句子都有，区分度为零，排序时剔除
  const STOP_SEMEMES = new Set([
    'FuncWord|功能词', 'DeChinese|构助', 'LeChinese|动助', 'MaChinese|语助',
    'NounUnit|名量', 'ActUnit|动量', 'entity|实体', 'thing|万物',
    'part|部件', 'human|人', 'fact|事情',
  ]);

  function salientSememes(text, n = 12) {
    const acc = new Map();
    for (const w of tokenize(text, vocabSet)) {
      const r = lookup(w);
      // 单字中文义项噪音极大（把 → HoldInArm|搂抱，帮 → vehicle|交通工具），降权
      const wgt = /[\u4e00-\u9fa5]/.test(w) && w.length === 1 ? 0.2 : 1;
      for (const s of r.sememes) acc.set(s, (acc.get(s) || 0) + wgt);
    }
    return [...acc.entries()]
      .filter(([s]) => !STOP_SEMEMES.has(s))
      .map(([sememe, tf]) => {
        const b = sememeIndex[sememe] || {};
        const df = (b.en?.length || 0) + (b.zh?.length || 0);
        return { sememe, label: label(sememe), tf, df, score: tf / Math.log(2 + df) };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, n);
  }

  /**
   * 义原的中文名。义原 key 是 "English|中文"，中文名以 core/sememes 的 zh 字段为准。
   * 汉语做主干的入口就在这里——所有对外展示、人工审查都走中文名。
   */
  function label(sememe) {
    const node = sememes[sememe];
    if (node && node.zh) return node.zh;
    const s = String(sememe);
    const i = s.indexOf('|');
    return i >= 0 ? s.slice(i + 1) : s;
  }

  /**
   * 新华字典的字信息：拼音/部首/笔画/本义/义原。
   * 和 charData（HowNet 单字词条）互补——charData 是 HowNet 标注的义原，
   * xinhuaChars 是字典编纂的释义加推算义原，后者覆盖 14809 字（前者只有 6354）。
   */
  function charInfo(c) {
    if (typeof c !== 'string' || c.length !== 1) return null;
    const x = xinhuaChars[c];
    if (!x) return null;
    return {
      char: c,
      pinyin: x.py || null,
      radical: x.rad || null,
      strokes: x.st || null,
      original: x.by || null,      // 本义，仅 29% 的字有
      sememes: x.sem || [],
      labels: (x.sem || []).map(label),
    };
  }

  /**
   * 字的部首对应的义原。部首是汉语天然的语义类符，
   * 但实测 conf 只有 0.05-0.15（同一部首下字的义原极分散），
   * 所以这是弱先验，不能当硬上位边用。
   */
  function radicalOf(c) {
    const info = charInfo(c);
    if (!info || !info.radical) return null;
    const r = radicalMap[info.radical];
    if (!r) return null;
    return {
      radical: info.radical,
      sememe: r.sem,
      label: label(r.sem),
      alt: (r.alt || []).map(label),
      conf: r.conf,
      chars: r.n,
    };
  }

  /**
   * 一个词的所有义项。这是「世界里的点」——词只是标签，义项才是实体。
   * 打 = 51 个义项，每个义项一棵义原树，这才是词的真实位置。
   */
  /** 义原是不是动作义：沿首上位链找 act|行动 */
  function isActSem(k) {
    let cur = k;
    for (let i = 0; i < 12; i++) {
      if (cur === 'act|行动') return true;
      const s = sememes[cur];
      if (!s || !s.up || !s.up.length) return false;
      cur = s.up[0];
    }
    return false;
  }

  function sensesOf(w) {
    const nos = zhSenseIndex[w] || [];
    // override 新增的词不在 HowNet senses 表里，pos 无从查。
    //   不合成的话 sensesOf 返回空，splitVerb 判不了词性 ——
    //   「农民租种地主的土地」的「租种」整句丢谓语，只剩「交纳」当主事件。
    //   按首义原是不是动作义推：planting|栽植 是动作 → 动词；
    //   class|阶级 不是动作 → 名词。
    if (!nos.length) {
      const ov = override[w];
      if (ov && ov.length) {
        return ov.map((k, i) => ({
          no: -(i + 1), zh: w, en: '', pos: isActSem(k) ? 'verb' : 'noun',
          def: '', root: k, rootLabel: label(k), synthetic: true,
        }));
      }
      return [];
    }
    return nos.map(no => {
      const s = sensesData[no];
      if (!s) return null;
      return {
        no, zh: s.zh, en: s.en, pos: s.pos, def: s.def,
        root: s.root, rootLabel: label(s.root),
      };
    }).filter(Boolean);
  }

  /**
   * 一个义原在世界里的位置：它作为父义原挂在哪些 role 上，
   * 又作为子义原被哪些 role 挂住。这是定位，不是关系密度。
   */
  function worldOf(sememe) {
    if (!sememes[sememe]) return null;
    const idx = semRoleIdx[sememe] || { out: [], in: [] };
    return {
      sememe,
      label: label(sememe),
      out: idx.out.map(e => ({ role: e.r, to: e.c, toLabel: label(e.c), n: e.n })),
      in: idx.in.map(e => ({ role: e.r, from: e.p, fromLabel: label(e.p), n: e.n })),
    };
  }

  /** role 词表：世界里 100 种位置关系 */
  function roles() { return roleList.map(r => ({ role: r.role, n: r.n })); }

  /**
   * 按中文名或拉丁名定位一个分类单元。
   * 返回它自己 + 从「生物」下来的完整路径（界门纲目科属种）。
   */
  function taxonOf(name) {
    const id = taxonByName[name] || taxonByName[String(name || '').toLowerCase()];
    if (!id) return null;
    return { ...taxonById[id], path: taxonPath(id) };
  }

  /** 从根到该节点的中文名路径 */
  function taxonPath(id) {
    const out = [];
    let cur = id;
    let guard = 0;
    while (cur && taxonById[cur] && guard++ < 32) {
      out.push(taxonById[cur].cn || taxonById[cur].latin);
      cur = taxonById[cur].parent;
    }
    return out.reverse();
  }

  /** 查元素：原子序数 / 符号 / 中文名 / 英文名都能查 */
  function elementOf(q) {
    if (typeof q === 'number' || /^\d+$/.test(String(q))) return elByZ[Number(q)] || null;
    const k = String(q || '').toLowerCase();
    return elBySymbol[k] || elByCn[String(q)] || elByEn[k] || null;
  }

  /** 按周期/族取元素 */
  function elementsIn({ period, group, block, textbook } = {}) {
    return elements.filter(e =>
      (period == null || e.period === period) &&
      (group == null || e.group === group) &&
      (block == null || e.block === block) &&
      (textbook == null || e.textbook === textbook)
    ).map(e => ({ z: e.z, symbol: e.symbol, cn: e.cn, en: e.en, period: e.period, group: e.group }));
  }

  /** 查骨架节点：kind = dynasty / number / geo */
  function skelOf(kind, name) {
    const idx = skelIdx[kind];
    if (!idx) return null;
    const n = idx.byCn[name] || idx.byId[name];
    if (!n) return null;
    return { ...n, path: skelPath(kind, n.id) };
  }

  /** 骨架路径（从根到该节点） */
  function skelPath(kind, id) {
    const idx = skelIdx[kind];
    if (!idx) return [];
    const out = []; let cur = id; let g = 0;
    while (cur && idx.byId[cur] && g++ < 64) {
      out.push(idx.byId[cur].cn); cur = idx.byId[cur].parent;
    }
    return out.reverse();
  }

  /** 某骨架的全部节点，可按父节点过滤 */
  function skelChildren(kind, id) {
    const list = skeletons[kind] || [];
    return list.filter(n => n.parent === id)
      .map(n => ({ id: n.id, cn: n.cn, anchor: n.anchor }));
  }

  /** 某节点下的直接子节点 */
  function taxonChildren(id) {
    return taxonNodes.filter(t => t.parent === id)
      .map(t => ({ id: t.id, cn: t.cn, latin: t.latin, rank: t.rank }));
  }

  // 子义原索引：从 up 反向构建，替代数据里的 down 字段。
  //   数据里的 down 不是子类 —— 车.down 是「装载/驶/搭乘」，用具.down 是「测量/装饰/擦拭」，
  //   这些是 HowNet 的语义角色关联和用法，不是 is-a。而且 down 跟 up 有 12.6% 对不上
  //   （1823 条 down 边里 230 条的子义原 up 不认它），因为它俩是两套独立存储的数据。
  //   运行时原来根本不读 down（全库 grep 只有英文前缀表里有个 'down'）。
  //   取子类一律走这里：children 由 up 反向推，天然跟 up 一致。
  const childrenIdx = {};
  for (const [k, v] of Object.entries(sememes)) {
    if (!v || !Array.isArray(v.up)) continue;
    for (const u of v.up) {
      if (!sememes[u]) continue;
      (childrenIdx[u] = childrenIdx[u] || []).push(k);
    }
  }

  /** 某义原的直接子义原（由 up 反向构建，跟 up 严格一致） */
  function childrenOf(sememe) {
    if (!sememes[sememe]) return null;
    return {
      sememe,
      label: label(sememe),
      children: (childrenIdx[sememe] || []).map(c => ({ sememe: c, label: label(c) })),
    };
  }

  /** 义原的 up 链：从该义原走到根（走第一个 up） */
  function sememeChain(sememe, maxDepth = 32) {
    const out = []; let cur = sememe; let g = 0;
    // 刹车：up 链自己成环时，不跑到 maxDepth 才停 —— 认出重复就停。
    //   跑到上限才停，会返回一条带重复的链，调用方看不出它是环，
    //   还会拿它算深度（深度虚高）。认出重复停，链的长度就是环的长度。
    const seen = new Set();
    while (cur && g++ < maxDepth) {
      if (seen.has(cur)) break;
      seen.add(cur);
      out.push(cur);
      const n = sememes[cur];
      if (!n || !Array.isArray(n.up) || !n.up.length) break;
      cur = n.up[0];
    }
    return out;
  }

  /** 义原的全部祖先（走所有 up，不只是第一个） */
  function sememeAncestors(sememe, maxDepth = 256) {
    const seen = new Set(); const stack = [sememe]; let g = 0;
    while (stack.length && g++ < maxDepth) {
      const cur = stack.pop();
      if (!cur || seen.has(cur)) continue;
      seen.add(cur);
      const n = sememes[cur];
      if (n && Array.isArray(n.up)) stack.push(...n.up);
    }
    seen.delete(sememe);
    return [...seen];
  }

  /**
   * 人文层有两个维度：
   *   'space' 空间 → 地理（大洲/地区/国家/行政区）
   *   'time'  时间 → 历史（朝代/时期/事件）
   * 不在人文层返回 null。
   */
  function humanDim(sememe) {
    const anc = sememeAncestors(sememe);
    if (anc.includes('history|历史')) return 'time';
    if (anc.includes('political_geography|人文地理')) return 'space';
    return null;
  }

  /** 人文层节点，按维度过滤：'space' | 'time' | 不传取全部 */
  function humanLayer(dim) {
    return Object.keys(sememes).filter(k => {
      const d = humanDim(k);
      return d && (!dim || d === dim);
    });
  }

  /** 某义原是否被 patch 修正过 up */
  function isPatched(sememe) {
    return !!sememes[sememe]?.patched;
  }

  /**
   * 地理有两层，这里分开给：
   *   'natural' 自然地理 → 气候带/地形/干湿区的义原
   *   'human'   人文地理 → 大洲/地区/国家/省级的义原
   * 不传则两层都返回，带 layer 字段区分。
   */
  function geoLayer(layer) {
    const nat = skeletons.geo_natural
      .map(n => n.sememe_id).filter(Boolean)
      .map(k => ({ layer: 'natural', id: k, zh: sememes[k]?.zh, up: sememes[k]?.up }));
    const hum = Object.keys(sememes)
      .filter(k => sememes[k].skeleton === 'geo_places' && sememes[k].level)
      .map(k => ({ layer: 'human', id: k, zh: sememes[k].zh, level: sememes[k].level, up: sememes[k].up }));
    if (layer === 'natural') return nat;
    if (layer === 'human') return hum;
    return [...nat, ...hum];
  }

  /** 大洲 / 地区 / 国家 / 中国大区 / 省级，按 level 过滤 */
  function placesIn(level) {
    return Object.keys(sememes).filter(k => {
      const v = sememes[k];
      return v.skeleton === 'geo_places' && (!level || v.level === level);
    });
  }

  /** 国家查询：按 ISO2/ISO3/中文名/英文名 */
  function countryOf(q) {
    if (!q) return null;
    const s0 = String(q).trim();
    const up = s0.toUpperCase();
    for (const k of Object.keys(sememes)) {
      const v = sememes[k];
      if (v.skeleton !== 'geo_places' || v.level !== 'country') continue;
      if (v.iso2 === up || v.iso3 === up || v.zh === s0 || (v.en || '').toLowerCase() === s0.toLowerCase()) {
        return { id: k, ...v };
      }
    }
    return null;
  }

  /** 该义原是否是某套世界方言里的说法（如 beast|走兽 是 folk_zh 方言词） */
  function isDialectWord(sememe, dialectId) {
    for (const [id, d] of Object.entries(dialectSplits)) {
      if (dialectId && id !== dialectId) continue;
      if (d.splits && Object.prototype.hasOwnProperty.call(d.splits, sememe)) return true;
    }
    return false;
  }

  /** 义原在各套世界方言里的说法：哺乳纲 → { folk_zh: 'beast|走兽' } */
  function dialectOf(sememe) {
    const n = sememes[sememe];
    return n?.dialect || null;
  }

  /** 方言词覆盖哪些标准分类：走兽 → ['哺乳纲'] */
  function dialectCovers(word, dialectId = 'folk_zh') {
    return dialectSplits[dialectId]?.splits?.[word]?.covers || [];
  }

  /** 列出所有世界方言 */
  function dialects() {
    return Object.entries(dialectSplits).map(([id, d]) => ({
      id, name: d.name, note: d.note, words: Object.keys(d.splits || {}),
    }));
  }

  /** 标准语定义 */
  function standardTaxonomy() {
    return dialectBlock.standard || null;
  }

  /** 同一位置在标准语与方言里的两套说法（目前只有「人」） */
  function dualOf(name) {
    return dialectBlock.dual?.[name] || null;
  }

  /** 义原的世界规则域：science:biology / science:chemistry / sociology:history … */
  function worldDomain(sememe) {
    const n = sememes[sememe];
    if (!n) return null;
    return n.world || null;
  }

  /** 义原的造词逻辑：radical:钅 / suffix:纲 / compound / monosyllable / null */
  function morphOf(sememe) {
    const n = sememes[sememe];
    if (!n) return null;
    return n.morph || null;
  }

  /**
   * 中文词表 —— 语言区共字必须在这个库上跑，不是在义原库上。
   *
   * 义原库只有 3230 个义原名，里面没有「师」「桌」「刀」——
   * 拿词面去和义原名共字，「老师」就只能共到「老挝」，那是跨区串味。
   * 词表有 13.3 万个中文词条，「小学老师」「中学老师」都在里面，
   * 整词共一次就够，「老挝」根本进不来。
   */
  let _zhWords = null;
  function zhWords() {
    if (_zhWords) return _zhWords;
    _zhWords = Object.keys(baseZh).filter(k => /^[\u4e00-\u9fa5]{2,4}$/.test(k));
    return _zhWords;
  }

  /**
   * 中文构词分析 —— 这个词怎么造出来的，中心语素是哪个。
   *
   * 中文没有屈折变化，新概念靠「旧字组合」或「部首标类属」表达（grammarZh 自己写的 note）。
   * 但库里只有义原级的构词数据（102 个形声、67 个类属后缀），日常词一个字都没有。
   * 所以日常词按汉语构词法的位置先验判：
   *   派生词 —— 剥掉前缀/后缀，剩下的是语素（老师→师、房子→房、刀子→刀）
   *   复合词 —— 偏正占绝大多数，中心在后（汽车→车、手机→机、教师→师）
   * 动宾（失业）会判错，所以 unsure 标出来 —— 判不准就说判不准，不硬给。
   *
   * 语法层的类属后缀（界/门/纲/目/科/数/带/区）标 solid，
   * 那是数据里写死的，不是猜的；日常缀（子/头/儿）标 false，是常识推断。
   */
  function wordMorph(word) {
    const w = String(word || '');
    if (!/^[\u4e00-\u9fa5]+$/.test(w)) return null;
    const cs = [...w];
    if (cs.length === 1) return { word: w, type: '单纯词', core: w, affix: [], unsure: false };

    const gf = (grammarZh && grammarZh.layers && grammarZh.layers.morphology && grammarZh.layers.morphology.word_formation) || {};
    const rankSfx = new Set((gf.suffix && gf.suffix.suffixes || []).map(x => x.sfx));
    const rankPfx = new Set((gf.prefix && gf.prefix.prefixes) || []);
    const DAILY_SFX = new Set(['子', '头', '儿', '者', '员', '们', '么', '巴', '当']);
    const DAILY_PFX = new Set(['老', '小', '阿', '第', '初']);

    const affix = [];
    let body = cs.slice();
    while (body.length > 2 && (DAILY_PFX.has(body[0]) || rankPfx.has(body[0]))) {
      affix.push({ ch: body[0], kind: '前缀', solid: rankPfx.has(body[0]) });
      body = body.slice(1);
    }
    while (body.length > 2 && (DAILY_SFX.has(body[body.length - 1]) || rankSfx.has(body[body.length - 1]))) {
      const ch = body[body.length - 1];
      affix.push({ ch, kind: '后缀', solid: rankSfx.has(ch) });
      body = body.slice(0, -1);
    }

    if (body.length === 1) {
      return { word: w, type: affix.length ? '派生词' : '单纯词', core: body[0], affix, unsure: false };
    }
    if (affix.length) {
      // 剥过缀，剩下的整块就是语素 —— 「哺乳纲」的语素是「哺乳」不是「乳」，
      // 「非金属」的语素是「金属」不是「属」。取末字会把它切成两半。
      return { word: w, type: '派生词', core: body.join(''), affix, unsure: false };
    }
    if (body.length === 2) {
      const [a, b] = body;
      if (DAILY_SFX.has(b) || rankSfx.has(b)) {
        affix.push({ ch: b, kind: '后缀', solid: rankSfx.has(b) });
        return { word: w, type: '派生词', core: a, affix, unsure: false };
      }
      if (DAILY_PFX.has(a) || rankPfx.has(a)) {
        affix.push({ ch: a, kind: '前缀', solid: rankPfx.has(a) });
        return { word: w, type: '派生词', core: b, affix, unsure: false };
      }
    }
    // 偏正默认中心在后。动宾（失业）会判错 —— 这是已知误差，不假装没有。
    return { word: w, type: '复合词', core: body[body.length - 1], affix, unsure: true };
  }

  /** 世界层：按世界规则域取义原。
   *
   *  前缀匹配，不是精确匹配 —— 查 `science:physics` 要能查到 `science:physics:classical`。
   *  世界是分层的：物理下面分经典世界、相对论世界、量子世界。
   *  问「物理有哪些」的时候，不该因为物理下面分了子世界就一条都查不到。
   *  和 for_calc 的前缀匹配同一个道理：分类是树，查询从上往下扫。
   *
   *  但前缀必须落在冒号边界上：查 `science:physic` 不能匹配 `science:physics:classical`。
   *  按字符串 startsWith 裸匹配会认错学科，这种错不会报错，只会静默多返回几条。
   */
  function sememesInWorld(domain) {
    const d = String(domain || '');
    if (!d) return [];
    return Object.keys(sememes).filter(k => {
      const w = sememes[k].world;
      if (!w) return false;
      return w === d || w.startsWith(d + ':');
    });
  }

  /** 语言层：取某条语法规则，如 grammar('zh','morphology.word_formation.suffix') */
  function grammar(lang, path) {
    const g = lang === 'en' ? grammarEn : grammarZh;
    if (!path) return g;
    // 规则都挂在 layers 下，路径可省略 layers 前缀
    const p = g.layers && g.layers[path.split('.')[0]] ? 'layers.' + path : path;
    return p.split('.').reduce((o, k) => (o == null ? null : o[k]), g);
  }

  /** 量词查询：给定名词义原，返回可搭配的量词（语法层单向依赖世界层） */
  function classifiersFor(sememe) {
    const rules = grammarZh?.layers?.classifier?.rules || [];
    const n = sememes[sememe];
    if (!n) return [];
    const hit = rules.filter(r => r.world && r.world === n.world);
    return hit.length ? hit : rules.filter(r => r.clf === '个');
  }

  // 把义原表注入推理引擎。
  //   sememe_infer 的 calcById / lawOfCalc 全靠模块级 SEM；不注入它一直是 null，
  //   lawOfCalc 永远返回 null，义原里写的 calc 从来没被执行过（2026-11-19 查 sq_len 时发现）。
  //   加载器是唯一握着完整义原表的地方，注入点放这里 —— 调用方 createSemanticLayer()
  //   之后就能直接 calcById，不用再记一步。
  setSememes(sememes);

  return {
    sememes,
    physicalProps,
    socialStructure,
    interpretation,
    causation,
    correspondence,
    mathLineage,
    crossIndex,
    calcMemory,
    absences,
    lookup,
    instances: instanceIndex,
    // 对外暴露的 tokenize 必须带 vocabSet —— 不带就等于绕开词表做纯字典分词，
    //   手工登录的术语（底边、直角边、互余）全部被切碎，跟 sememesOfText 切出两种结果。
    tokenize: (t) => tokenize(t, vocabSet),
    qwordOf,
    askKind,
    QWORDS,
    sememesOfText,
    salientSememes,
    expand,
    related,
    charCompose,
    charInfo,
    radicalOf,
    sensesOf,
    worldOf,
    roles,
    taxonOf,
    taxonPath,
    taxonChildren,
    elementOf,
    elementsIn,
    skelOf,
    skelPath,
    skelChildren,
    sememeChain,
    sememeAncestors,
    childrenOf,
    humanDim,
    humanLayer,
    isPatched,
    geoLayer,
    placesIn,
    countryOf,
    isDialectWord,
    dialectOf,
    dialectCovers,
    dialects,
    standardTaxonomy,
    dualOf,
    worldDomain,
    morphOf,
    wordMorph,
    zhWords,
    sememesInWorld,
    grammar,
    classifiersFor,
    label,
    get stats() { return { ...stats }; },
    get blocks() { return Object.keys(data); },
    get missing() { return missing; },
    size: {
      baseEn: Object.keys(baseEn).length,
      baseZh: Object.keys(baseZh).length,
      chars: Object.keys(charData).length,
      xinhuaChars: Object.keys(xinhuaChars).length,
      radicals: Object.keys(radicalMap).length,
      roleTriples: roleTriples.length,
      roleTypes: roleList.length,
      senses: Object.keys(sensesData).length,
      zhSenses: Object.keys(zhSenseIndex).length,
      sememes: Object.keys(sememes).length,
      sememesHownet: Object.keys(sememes).filter((k) => sememes[k]?.src === 'hownet').length,
      sememesManual: Object.keys(sememes).filter((k) => sememes[k]?.src !== 'hownet').length,
      sememesPatched: Object.keys(sememes).filter((k) => sememes[k]?.patched).length,
      grammarZhRules: Object.keys(grammarZh.layers || {}).length,
      grammarEnRules: Object.keys(grammarEn.layers || {}).length,
      worldDialects: Object.keys(dialectSplits).length,
      dialectWords: Object.values(dialectSplits).reduce((a, d) => a + Object.keys(d.splits || {}).length, 0),
      taxa: taxonNodes.length,
      elements: elements.length,
      dynasties: skeletons.dynasty.length,
      numbers: skeletons.number.length,
      geoNatural: skeletons.geo_natural.length,
      geoPlaces: (data['core/geo_places']?.countries?.length || 0)
        + (data['core/geo_places']?.continents?.length || 0)
        + (data['core/geo_places']?.regions?.length || 0)
        + (data['core/geo_places']?.cn_regions?.length || 0)
        + (data['core/geo_places']?.cn_provinces?.length || 0),
      abbr: Object.keys(abbr).length,
      compounds: Object.keys(compounds).length,
    },
  };
}
