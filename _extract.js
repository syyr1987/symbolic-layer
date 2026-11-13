// 文章 → 义原候选　v0.1
//   确定性抽取：只认定义句的句法模式，不猜、不打分。
//   它不说「这条有 0.6 的把握」——要么句子里写着「X 是指 Y」，要么没有。
//   抽出来的是候选，写不写由人定。
import { createSemanticLayer } from './loader.js';
const sl = createSemanticLayer(); const S = sl.sememes;
const zhOf = k => (S[k] && S[k].zh) || String(k).split('|')[1] || k;

// 中文名 → 义原（取第一个）
const zhIndex = new Map();
for (const [k, v] of Object.entries(S)) {
  if (v && v.zh && !zhIndex.has(v.zh)) zhIndex.set(v.zh, k);
}

const SPLIT = /[。！？；\n]+/;
// 句法模式：左是被定义的术语，右是定义。只收这四种，别的句式一律不认。
const PATTERNS = [
  { name:'所谓X即Y', re: /^所谓(.{2,14}?)[，,：:]?\s*(?:就是|即|是指|指的是)(.{2,80})$/ },
  { name:'X是指Y',   re: /^(.{2,14}?)(?:是指|指的是|就是|即)(.{2,80})$/ },
  { name:'X是Y的一种', re: /^(.{2,14}?)(?:是|属于)(.{2,40}?)(?:的一种|之一|的一个|的一个方面|的一个环节|的形式)$/ },
  { name:'X是一种Y',  re: /^(.{2,14}?)(?:是|属于)(?:一种|一类|一个|一项|一门)(.{2,50})$/ },
  { name:'X，即Y',    re: /^(.{2,14}?)[，,](?:即|也就是)(.{2,80})$/ },
  // 论述文最常用的格式其实是冒号，不是「是指」。
  //   「符号世界模型（symbolic world model）：模型能把陌生环境压缩成符号」
  //   中文写作者习惯先抛术语、括注英文、再用冒号解释 —— 这四种句式里一条都没覆盖。
  { name:'X（英文）：Y', re: /^(.{2,14}?)[（(][A-Za-z\s\-]{1,40}[）)][：:]\s*(.{2,120})$/ },
  { name:'X：Y',       re: /^(.{2,12}?)[：:]\s*(.{2,120})$/ },
  // 数学课本的主力句式：术语在后面。
  //   「两组对边分别平行的四边形叫做平行四边形」
  //   方向跟前面所有句式都相反 —— 左项是定义，右项才是术语。
  { name:'Y叫做X',    re: /^(.{4,100}?)(?:叫做|称为|称之为)(.{2,14})$/, swap: true },
  // 「统称」方向相反：左边每一项的父是右边那一个，不是右边那一个的父是左边各项。
  //   「整数和分数统称有理数」→ 整数→有理数、分数→有理数（两条边）
  { name:'A和B统称C', re: /^(.{4,80}?)(?:统称|统称为)(.{2,14})$/, merge: true },
];

// 论述文里「X：Y」这个格式九成不是定义 —— 是「判断：展开」。
//   所以左项必须真的是个名词短语：不能是代词开头，不能含谓词和虚词。
//   这一条收紧之后，命中会少很多，但留下的基本是真的。
const NOT_TERM_HEAD = /^(这|那|它|他|她|我|你|我们|你们|它们|他们|大家|谁|有人|有的|其中|所谓|换句话说|也就是说|总的来说|简单说|具体说|反过来说|因此|所以|但是|不过|而且|其实|总之|结论是|答案是|原因是|问题是)/;
// 只看词尾。「有」在词首是名词（有理数、有机物、所有权），在词尾才是谓词。
//   之前按「含」判，把「有理数」整类误杀了。
const PRED_TAIL = /[是有在会能要给让被把就都还也很太不了着过么呢吗吧个些]$/;
function isTerm(x) {
  // 括注是术语的一部分（知识层（领域本体）），判之前先剥掉。
  const base = x.replace(/[（(][^）)]*[）)]/g, '').trim();
  if (!base || base.length < 2 || base.length > 10) return false;
  if (NOT_TERM_HEAD.test(base)) return false;
  if (PRED_TAIL.test(base)) return false;
  if (/[，,、；;。：:！？?（）()「」“”"\/0-9]/.test(base)) return false;
  return true;
}
// 定义右项：不能以数字开头（那是分数不是定义），不能是箭头流。
function isDef(y) {
  if (!y || y.length < 2) return false;
  if (/^[0-9]/.test(y)) return false;
  if (/→/.test(y)) return false;
  return true;
}

// 论述文的脏东西要先洗掉：粗体会让「**评测」变成一个带星号的术语，
//   标题号和列表符号会让整段变成一个长句。
function clean(text) {
  return text
    .replace(/```[\s\S]*?```/g, '\n')
    .replace(/^\s*#{1,6}\s*/gm, '')
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/^\s*>\s?/gm, '')
    .replace(/\*\*|__|\*|`/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\|/g, '，');
}

// 定义文字里出现过的、库里已有的义原 —— 只作候选列出，不下结论。
//   确定性系统不下模糊结论：它把所有可锚的点摆出来，选哪个由人定。
function anchors(def) {
  const out = [];
  let toks = [];
  try { toks = sl.tokenize(def, null) || []; } catch (e) { toks = []; }
  const push = w => {
    if (!w || !zhIndex.has(w)) return false;
    const id = zhIndex.get(w);
    if (!out.find(o => o.id === id)) out.push({ id, w });
    return true;
  };
  for (const t of toks) {
    const w = typeof t === 'string' ? t : (t.w || t.word || t.text || '');
    push(w);
  }
  // 分词切出来的复合词库里没有（「语义网络」），可它的部件在库里。
  //   退回滑窗，最长优先，命中的片段跳过，避免「语义」和「义网」都算一遍。
  const flat = def.replace(/[，,、；;。：:（）()「」“”]/g, '');
  for (let i = 0; i < flat.length; i++) {
    for (let L = 4; L >= 2; L--) {
      const w = flat.slice(i, i + L);
      if (w.length === L && push(w)) { i += L - 1; break; }
    }
  }
  return out;
}

// 从定义里认上位词。
//   只认「…的+名词」这一种结构 —— 「而获得的剩余价值」「的资本价值构成」。
//   不认动宾结构：「剩余价值转化为资本」里的「资本」是宾语，不是上位词。
//   这两者句法不同，混在一起认，就会把「资本积累」判成「资本」的一种。
function tailNoun(s, known) {
  const t = s.trim();
  // 句末最长命中，2 到 8 字。
  //   先查库；库里没有，再查本篇已抽出的术语 —— 新领域（几何）整层都不在库，
  //   可它自己内部是闭合的（平行四边形 ← 四边形 ← 图形）。
  for (let L = 8; L >= 2; L--) {
    const cand = t.slice(-L);
    if (cand.length !== L) continue;
    if (zhIndex.has(cand)) return { id: zhIndex.get(cand), how: '句末名词', inLib: true };
    if (known && known.has(cand)) return { id: 'NEW:' + cand, how: '句末名词·同篇新词', inLib: false };
  }
  return null;
}

// 从定义里认上位词。
//   「…的+名词」：修饰结构，中心词就是上位词。
//   不认动宾：「剩余价值转化为资本」里的「资本」是宾语 —— 混着认会把「资本积累」判成「资本的一种」。
//   并列要拆：「整数和分数统称有理数」是两个上位词，取句末只会拿到「分数」。
function upsFromY(def, known) {
  const t = def.trim().replace(/[「」“”"'（）()]/g, '');
  // 一、先认「…的+名词」。修饰结构里中心词最可靠，优先于一切启发式。
  //   「两组对边分别平行的四边形」→ 四边形
  //   「有一个角是直角的平行四边形」→ 平行四边形（同篇新词）
  const m = t.match(/的([^的，,、；;]{2,10})$/);
  if (m) {
    const c = m[1];
    if (zhIndex.has(c)) return [{ id: zhIndex.get(c), how: '的+名词', inLib: true }];
    if (known && known.has(c)) return [{ id: 'NEW:' + c, how: '的+名词·同篇新词', inLib: false }];
  }
  // 二、并列要拆。「整数和分数统称有理数」是两个上位词，取句末只会拿到「分数」。
  const parts = t.split(/[和与及]/).map(x => x.trim()).filter(x => x.length >= 2);
  if (parts.length > 1) {
    const out = [];
    for (const part of parts) { const u = tailNoun(part, known); if (u) out.push(u); }
    if (out.length) return out;
  }
  // 三、不再兜底。
  //   「剩余价值转化为资本」句末也是名词，可「资本」是宾语不是上位词。
  //   句法上分不开，就不认 —— 宁缺，不错。
  return [];
}

export function extract(text, opt = {}) {
  const minLen = opt.minLen || 2, maxLen = opt.maxLen || 14;
  const sentences = clean(text).replace(/^\s*\d+[.、)]\s*/gm, '').split(SPLIT).map(s => s.trim()).filter(Boolean);

  // 第一遍：认出「术语 + 定义」的句子，把术语收进集合。
  //   第二遍抽 up 时，这个集合就是「同篇新词」的字典 —— 没有它，新领域整层抽不出边。
  const prelim = [], skipped = [];
  const termSet = new Set();
  for (const sent of sentences) {
    let hit = null;
    for (const p of PATTERNS) {
      const m = sent.match(p.re);
      if (m) {
        hit = { p: p.name, x: m[1].trim(), y: m[2].trim(), swap: !!p.swap, merge: !!p.merge };
        if (hit.swap) { const t = hit.x; hit.x = hit.y; hit.y = t; }
        break;
      }
    }
    if (!hit) continue;
    if (hit.merge) {
      const cat = hit.y;
      if (!isTerm(cat)) { skipped.push([sent, '统称项不是名词: ' + cat]); continue; }
      termSet.add(cat);
      const members = hit.x.split(/[和与及、]/).map(z => z.trim()).filter(z => z.length >= 2);
      let ok = 0;
      for (const mem of members) {
        if (!isTerm(mem)) continue;
        termSet.add(mem);
        prelim.push({ sent, x: mem, y: '', p: hit.p, fixedUp: cat });
        ok++;
      }
      if (!ok) skipped.push([sent, '统称左边没有名词']);
      continue;
    }
    let { x, y } = hit;
    if (x.length < minLen || x.length > maxLen) { skipped.push([sent, '术语长度不合']); continue; }
    x = x.replace(/[，,、；;：:。]+$/, '').trim();
    if (!isTerm(x)) { skipped.push([sent, '左项不是名词短语: ' + x]); continue; }
    if (!isDef(y)) { skipped.push([sent, '右项不是定义']); continue; }
    termSet.add(x);
    prelim.push({ sent, x, y, p: hit.p });
  }

  // 定义句末尾的「…的X」里的 X 也是被定义的对象，只是没单独成句。
  //   但只收反复出现的 —— 「四边形」在四个定义里当中心词，是这一层的类；
  //   「资本价值构成」「必然产物」只出现一次，是落脚点不是类。
  const freqY = new Map();
  for (const it of prelim) {
    const mm = it.y.match(/的([^的，,、；;]{2,10})$/);
    if (mm) freqY.set(mm[1], (freqY.get(mm[1]) || 0) + 1);
  }
  for (const [w, c] of freqY) if (c >= 2) termSet.add(w);

  // 第二遍
  const found = [];
  for (const it of prelim) {
    const ups = it.fixedUp
      ? [{ id: zhIndex.has(it.fixedUp) ? zhIndex.get(it.fixedUp) : 'NEW:' + it.fixedUp,
           how: '统称', inLib: zhIndex.has(it.fixedUp) }]
      : upsFromY(it.y, termSet);
    const known = zhIndex.get(it.x);
    found.push({
      term: it.x, known: known || null, def: it.y,
      ups,
      up: ups.length ? ups[0].id : null,
      upHow: ups.length ? ups.map(u => u.how).join('+') : null,
      anchors: ups.length ? [] : anchors(it.y),
      pattern: it.p, sentence: it.sent,
    });
  }
  return { sentences: sentences.length, found, skipped };
}

// CLI
if (process.argv[1] && process.argv[1].endsWith('_extract.js')) {
  const fs = await import('fs');
  const path = process.argv[2];
  if (!path) { console.log('用法: node _extract.js <文章.txt>'); process.exit(0); }
  const text = fs.readFileSync(path, 'utf8');
  const r = extract(text);
  console.log(`分句 ${r.sentences}，命中 ${r.found.length}，跳过 ${r.skipped.length}\n`);
  for (const f of r.found) {
    const tag = f.known ? `已在库(${f.known})` : '新术语';
    const nm = id => id && id.startsWith('NEW:') ? id.slice(4) + '(新)' : zhOf(id);
    const up = f.ups && f.ups.length ? `→ ${f.ups.map(u => nm(u.id)).join(' + ')} [${f.upHow}]`
      : (f.anchors.length ? `→ 无明确上位，候选锚点: ${f.anchors.slice(0,5).map(a=>zhOf(a.id)).join(' / ')}`
                          : '→ 定义里一个库内词都没有');
    console.log(`【${f.term}】${tag}  ${up}   (${f.pattern})`);
    if (!f.known) console.log(`    定义原文: ${f.def.slice(0,60)}`);
  }
  if (r.skipped.length) {
    console.log('\n--- 跳过 ---');
    for (const [s, why] of r.skipped.slice(0, 10)) console.log(`  ${why}: ${s.slice(0, 40)}`);
  }
}
