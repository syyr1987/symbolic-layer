/**
 * 统一执行层（v0.1）。
 *
 * 现在的解题是「先判板块，再走那个板块的代码」：
 *   题面 → routeSector 词表 → school_xxx → 板块内 if-else 抠条件 → 算
 *
 * 问题：板块是人划的，题面不按这个分。
 *   「已知 a10 = 19，求以 a10 为半径的圆的面积」—— 前半截数列，后半截平面几何。
 *   现在第 1 问算出 a10 = 19，第 2 问却答成通项公式；把 19 直接喂进去，
 *   第二问也只在「直线与圆」板块里找，报「题面里没有能算的东西」。
 *
 * 这里倒过来：先读题面问什么（goal）、给了什么（facts），
 *   再拿 goal 去义原库里找能算它的法则。
 *
 * 为什么用义原自己的中文名（zh）匹配，而不是维护一张「题型 → 板块」的表：
 *   义原的 zh 就是这条知识的人话名字（「圆的面积」）。题面里出现这四个字，
 *   就是在这条知识上提问。名字越长越具体，优先匹配长的 ——
 *   「圆的面积」比「面积」准，「球的表面积」比「面积」准。
 *   这不是关键词表：表在义原库里，加一条义原就多一种问法，代码不用改。
 *
 * 这一层先并行跑，不替代 school_*：
 *   它答得出的题，结果要和板块代码对得上；答不出的，报缺要报得准。
 *   对得上、报得准，才谈接主路径。
 */
import { makeLawSet } from './sememe_law.js';
import { calcLaw } from './sememe_calc.js';
import { piCoefStr } from './exact_num.js';

const LAW = makeLawSet('');
let SEM = null;
let ZH_IDX = null;

export function setSememes(s) {
  SEM = (s && s.entries && typeof s.entries === 'object') ? s.entries : s;
  ZH_IDX = null;
  LAW.setSememes(SEM);
}
export function getSememes() { return SEM; }

/** 有 calc 的法则，按 zh 长度倒序 —— 长的先匹配，「圆的面积」压过「面积」。 */
function zhIndex() {
  if (ZH_IDX) return ZH_IDX;
  ZH_IDX = [];
  if (!SEM) return ZH_IDX;
  for (const [k, v] of Object.entries(SEM)) {
    if (!v || !v.for_calc || !v.calc) continue;
    // zh 里常带括号说明：「三角形面积（两边夹角）」。题面不会连括号一起说，
    //   所以匹配前去掉 —— 括号里是给人看的辨析，不是名字的一部分。
    // zh 有两种存法：字段里写，或者只写在键的「|中文名」后半截。
    //   只认字段会让一批只有键名的义原（正方体的体积那 4 条）在索引里彻底消失 ——
    //   不是算错，是问都问不到。
    const zh = String(v.zh || (k.split('|')[1] || '')).replace(/[（(][^）)]*[）)]/g, '').trim();
    if (zh.length < 2) continue;
    ZH_IDX.push({ id: k.split('|')[0], zh, law: v, len: zh.length });
  }
  ZH_IDX.sort((a, b) => b.len - a.len);
  return ZH_IDX;
}

/** 「1/2」「2」「1.5」都收。分数要单独走 —— Number('1/2') 是 NaN。 */
function num(s) {
  const v = String(s).replace(/\s+/g, '');
  if (v.includes('/')) {
    const [a, b] = v.split('/').map(Number);
    return b > 0 ? a / b : null;
  }
  const x = Number(v);
  return Number.isFinite(x) ? x : null;
}

/**
 * 从题面抽已知量。
 *
 * 只认两种写法，都是题面里真的会出现、且不会误认的：
 *   `a10 = 19`、`r = 2`     显式赋值
 *   `以 a10 为半径`、`半径为 3`  中文关系句
 *
 * 为什么只认这些：多认一种写法就多一处误判的机会，而误判出来的「已知」
 *   比缺条件更坏 —— 缺条件会报缺，错的已知会算出一个看着像答案的数。
 *   宁可少认，不够就报缺，等真遇到再补。
 */
/** 题面是不是在问这条义原 —— 按义原自己声明的问法认。
 *
 *  义原的中文名是术语（「等差数列通项」），题面是白话（「求第5项」）。
 *  靠 `t.includes(zh)` 匹配，术语名永远等不到白话问法：义原有 calc、
 *  有 symbols，题面也在问同一件事，就是认不上，报「条件不够」。
 *  问法该由义原自己声明，解析层不猜。
 *
 *  ask 写法：{"when": ["等差"], "n": "求第%项"}
 *    when  —— 必须同时出现的限定词，用来把「等差」「等比」分开（两条问法同形）。
 *    其它键 —— 符号名 → 问法模板，% 是数字占位，捕获到的就是该符号的值。
 *
 *  返回 null 表示没在问它；返回对象表示在问，对象里是顺手捕获到的值。
 */
function matchAsk(text, law) {
  const spec = law && law.ask;
  if (!spec || typeof spec !== 'object') return null;
  const t = String(text);
  for (const w of (spec.when || [])) if (!t.includes(w)) return null;
  const got = {};
  let hit = false;
  for (const [sym, pat] of Object.entries(spec)) {
    if (sym === 'when') continue;
    const esc = String(pat).replace(/[.*+?^${}()|[\]\\]/g, ch => '\\' + ch);
    let re;
    try { re = new RegExp(esc.replace('%', '(-?\\d+(?:\\.\\d+)?)')); }
    catch { continue; }
    const m = re.exec(t);
    if (!m) continue;
    hit = true;
    const v = num(m[1]);
    if (v != null) got[sym] = v;
  }
  // when 只是限定词，光有它不算问 —— 否则「等差数列首项2，公差3，求前5项和」
  //   会把「通项」也当成被问的，答出两个东西。
  return hit ? got : null;
}

/** 从题面按义原自己声明的中文量名抠数值。
 *
 *  「等差数列首项2，公差3，求第5项」—— 义原的 symbols 是 {a1,d,n}，
 *  题面里一个符号都没写。parseFacts 只认 `a1=2` 这种赋值，于是义原明明
 *  有 calc、明明算得出来，却因为「条件不够」被判死。
 *  量名不该由解析层硬猜：义原知道自己的参数在中文里叫什么，就由它声明。
 *
 *  labels 写法：{"a1": "首项", "d": "公差", "n": "第%项"}，% 是数字占位。
 *  只取第一个命中 —— 「第5项」「第8项」同时出现时，问的是哪个由题面结构定，
 *  这里不猜，留给 askedFor 那一层。
 */
function parseLabels(text, law) {
  const out = {};
  const t = String(text);
  for (const [sym, pat] of Object.entries(law.labels || {})) {
    // 标签后面没写 % 就自动补一个数字位 —— 「首项2」的标签是「首项」，
    //   数字跟在后面，不补位就只匹配到标签本身，一个数也取不到。
    let p = String(pat);
    if (!p.includes('%')) p += '%';
    const esc = p.replace(/[.*+?^${}()|[\]\\]/g, ch => '\\' + ch);
    let re;
    try { re = new RegExp(esc.replace('%', '(-?\\d+(?:\\.\\d+)?)')); }
    catch { continue; }
    const m = re.exec(t);
    if (!m) continue;
    const v = num(m[1]);
    if (v != null) out[sym] = v;
  }
  return out;
}

function parseFacts(text) {
  const t = String(text);
  const f = {};

  for (const m of t.matchAll(/([A-Za-z]\w*)\s*=\s*(-?\d+(?:\.\d+)?(?:\s*\/\s*\d+)?)/g)) {
    const v = num(m[2]);
    if (v != null) f[m[1]] = v;
  }

  // 「以 X 为半径」：X 是字母名就回 facts 里取，是数字就直接用。
  //   这一步是跨板块的关键 —— X 常常是别的板块算出来的量（a10）。
  for (const m of t.matchAll(/以\s*([A-Za-z]\w*|\d+(?:\.\d+)?)\s*为半径/g)) {
    const ref = m[1];
    const v = /^\d/.test(ref) ? Number(ref) : f[ref];
    if (v != null) f.r = v;
  }

  const mR = /半径\s*(?:为|是|等于|=|取)?\s*(\d+(?:\.\d+)?(?:\s*\/\s*\d+)?)/.exec(t);
  if (mR) {
    const v = num(mR[1]);
    if (v != null) f.r = v;
  }

  return f;
}

/** 题面问的是不是这个东西。
 *
 *  「在三角形中 a=3 b=4 C=60°，三角形面积为 6，求周长」——
 *   「三角形面积」命中了，但问的是周长，答面积就是答非所问。
 *   这类比答不出坏得多，执行层先上场之前必须先有这道关。
 *
 *  判据：zh 或它的尾词得出现在某个「求…」的捕获里。
 *   为什么也认尾词：并列问法省中心词（「求圆的面积和周长」），
 *   第二问只剩「周长」两个字。
 *   「求」后面取 20 字，够覆盖「以a10为半径的圆的面积」这种长定语。
 */
function askedFor(t, zh, passed) {
  const objs = [...t.matchAll(/求\s*([^，,。；;？?、]{1,20})/g)].map(m => m[1]);
  if (!objs.length) return false;
  // 主判据：完整名字出现在「求…」里。
  if (objs.some(o => o.includes(zh))) return true;
  // 补判据：尾词出现，**且同前缀已有完整名字通过**。
  //   为什么必须加同前缀这个条件：「棱长为2的正方体，求其体积」里
  //   「其体积」的「其」指正方体，只按尾词「体积」判会把球的体积也算进来，
  //   于是答出一个 4/3π —— 那是球的体积，不是正方体的 8。答非所问。
  //   并列问法（「求圆的面积和周长」）之所以能认，是因为「圆的面积」完整通过了，
  //   同前缀「圆的」在 passed 里。
  if (zh.length < 3) return false;
  const prefix = zh.slice(0, 2);
  if (!(passed || []).some(p => p.startsWith(prefix))) return false;
  const rest = zh.slice(prefix.length);
  if (rest.length < 2) return false;
  // 判据用「去掉公共前缀后的剩余部分」，不用尾两字。
  //   尾两字会切在词中间：「正方体的外接球半径」的尾两字是「球半」，
  //   于是「正方体的内切球半径」也被当成并列问法算进去，一个问题答出两个半径。
  //   剩余部分则是完整词块（「周长」「体的外接球半径」），题面里真出现了才算并列。
  return objs.some(o => !/[其该此它这]/.test(o) && o.includes(rest));
}

/** 题面里出现了哪些法则的中文名。长的先出。 */
function findGoals(text) {
  const t = String(text);
  const hits = [];
  const used = [];
  for (const it of zhIndex()) {
    // 白话问法也算命中 —— 见 matchAsk。
    const byAsk = matchAsk(t, it.law);
    if (!t.includes(it.zh) && !byAsk) continue;
    if (byAsk && !t.includes(it.zh)) { hits.push({ ...it, byAsk: true }); continue; }
    // 已经被更长的名字覆盖过就不算 —— 「球的表面积」命中后，
    //   「面积」不该再算一次目标：那是同一句话的两种说法，不是两个问题。
    if (used.some(u => u.includes(it.zh))) continue;
    used.push(it.zh);
    hits.push(it);
  }
  // 并列问法会省掉后一个的中心词：「求圆的面积和周长」里只有一个「圆」。
  //   补一条规则：某个名字没直接出现，但它的尾词出现了，而且已经有同前缀的
  //   名字命中（说明这一串说的都是同一个东西），那它也算被问了。
  //   只认同前缀 —— 「求圆的面积和球的半径」前缀不同，是两个东西，不串。
  for (const it of zhIndex()) {
    if (hits.includes(it)) continue;
    if (it.zh.length < 3) continue;
    const prefix = it.zh.slice(0, 2);
    const tail = it.zh.slice(-2);
    if (!t.includes(tail)) continue;
    if (!hits.some(h => h.zh.startsWith(prefix))) continue;
    hits.push(it);
  }
  // 命中了名字还不够，得是题面**问**的那个 —— 见 askedFor。
  //   两遍：先收完整名字通过的，再让尾词补并列问法省掉的那一半。
  // ask 命中说明题面就是在问它，不再过 askedFor 的名字核对。
  const passed = hits.filter(it => it.byAsk || askedFor(t, it.zh, []));
  const tails = hits.filter(it => !passed.includes(it) && askedFor(t, it.zh, passed.map(x => x.zh)));
  return [...passed, ...tails];
}

/** 把题面给的事实摊到法则的符号上。
 *
 *  名字对齐不是普遍要求：单符号 + 题面只给了一个量时，那个量就是它要的，
 *  叫什么无关 —— 「正方体的体积」要的是「那个长度」，不是「那个叫 a 的变量」。
 *  多符号必须按名对齐 —— {a,b,c} 谁是长谁是宽，只能靠名字说清。
 *
 *  names 是给印答案用的：义原内部的形参名 → 题面里的实际叫法。
 */
function resolveBind(law, facts) {
  const syms = Object.keys(law.symbols || {});
  const f = facts || {};
  const fKeys = Object.keys(f);
  const bind = {}, names = {}, missing = [];
  if (syms.length === 1 && fKeys.length === 1) {
    bind[syms[0]] = f[fKeys[0]];
    names[syms[0]] = fKeys[0];
    return { bind, names, missing };
  }
  for (const s of syms) {
    if (f[s] != null) { bind[s] = f[s]; names[s] = s; }
    else missing.push(s);
  }
  return { bind, names, missing };
}

/** 把 form 里的符号名换成题面里的实际叫法。
 *  form 写的是义原内部的形参名（V = a³）；题目里棱长叫 s 时不能照印 a，
 *  否则答案会指着题面里根本没出现过的字母说事。 */
function renderForm(form, names) {
  let f = String(form);
  for (const [local, actual] of Object.entries(names || {})) {
    if (local === actual) continue;
    const esc = local.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    f = f.replace(new RegExp(`(?<![A-Za-z0-9_])${esc}(?![A-Za-z0-9_])`, 'g'), actual);
  }
  return f;
}

/** 算一条法则：symbols 全在 facts 里才动手。缺哪个就报缺哪个，不猜。 */
function solveGoal(hit, facts) {
  const { bind, missing } = resolveBind(hit.law, facts);
  if (missing.length) {
    return {
      ok: false, kind: 'not_implemented',
      reason: `要算「${hit.zh}」还缺 ${missing.join('、')} —— 题面里没给，也没法从给的东西推出来`,
    };
  }
  let v;
  try {
    v = calcLaw(hit.law, bind);
  } catch (e) {
    return { ok: false, kind: 'not_implemented', reason: `「${hit.zh}」算不出来：${e.message}` };
  }
  // 多输出的 calc（{Sn, c2, c1}）第一个键是主答案，后面是推导中间量。
  //   直接当标量印，卷面上会出现「得 [object Object]」—— 答了等于没答，
  //   而且看着不像报错，比答不出更坏。
  if (v && typeof v === 'object' && !Array.isArray(v)) {
    const keys = Object.keys(v);
    v = keys.length ? v[keys[0]] : null;
  }
  return { ok: true, kind: hit.zh, value: v, lawId: hit.id, zh: hit.zh };
}

/** 把算出来的量印成人话。π 走 piCoefStr，和板块代码同一套印法。 */
function say(it, hit, facts) {
  const syms = Object.keys(hit.law.symbols || {});
  const { names } = resolveBind(hit.law, facts);
  const env = syms.map(s => `${names[s]} = ${facts[names[s]]}`).join('，');
  const form = hit.law.form ? `（${renderForm(hit.law.form, names)}）` : '';
  let val;
  if (typeof it.value === 'number') {
    // 印法看义原显式声明的 pi_coef，不看 calc_note 里有没有「系数」两个字。
    //   原来用正则判，结果库里 7 条 calc_note 含「系数」，只有 2 条真是 π 系数约定 ——
    //   等差数列前n项和的「c2/c1 是多项式系数」也被当成 π 系数，
    //   于是 S5 = 40 印成 40π。一句话里有「系数」不等于这个数是 π 的系数。
    //   现在库里两种约定并存且各有调用方：pi_coef=true 的是「calc 只给系数」，
    //   没标的（solid_* 那 11 条）是「calc 已经把 π 乘进去了」，直接印数值。
    val = hit.law.pi_coef ? piCoefStr(it.value) : String(it.value);
  } else {
    val = String(it.value);
  }
  return `${hit.zh}${form}：${env}，得 ${val}`;
}

/**
 * 一句进来，一个答案出去。
 *
 * 和 trySchool 的区别：不看板块、不看题型词，只看「题面里出现了哪条知识的中文名」。
 *   命中了、参数齐了 → 算；命中了、参数缺 → 报缺（说清缺哪个）；
 *   一条都没命中 → 返回 null，交回原路径（不是错，只是这一层还不会）。
 */
/** 执行层现在只有浮点印法：3√3 会印成 5.196152422706632。
 *  这不是「算错了」，是「还没接根式域」—— 能力边界，不是取舍。
 *  遇到这种就交回板块：板块有 sqrt / π 的符号印法。
 *  等执行层接上根式域，这个函数就该删。 */
export function isUglyFloat(v) {
  if (typeof v !== 'number') return false;
  if (!Number.isFinite(v) || Number.isInteger(v)) return false;
  return String(v).length > 10;
}

export function execute(text) {
  const t = String(text).trim();
  if (!t) return null;

  const goals = findGoals(t);
  if (!goals.length) return null;

  // 义原声明的中文量名先取，显式赋值后覆盖 —— 「首项2」是描述，
  //   「a1=2」是明确指定，两者都在时以明确指定为准。
  const facts = {};
  for (const hit of goals) {
    const a = matchAsk(t, hit.law);
    if (a) Object.assign(facts, a);
    Object.assign(facts, parseLabels(t, hit.law));
  }
  Object.assign(facts, parseFacts(t));
  const answers = [];
  const misses = [];

  for (const hit of goals) {
    const r = solveGoal(hit, facts);
    if (r.ok) answers.push({ ...r, text: say(r, hit, facts) });
    else misses.push(r.reason);
  }

  if (!answers.length) {
    return { ok: false, kind: 'not_implemented', sector: 'execute', reason: misses.join('；') };
  }

  // 题面问了几个、答了几个。少答就算没答完 —— 不是「答了一半也算成功」。
  //   「棱长为2的正方体，求其体积；求半径为1的球的表面积」：问了 2 个，
  //   执行层只认出「球的表面积」这一个（正方体那个写的是「其体积」，名字对不上），
  //   答一半就 ok:true 返回，会把板块的多问分解能力吃掉。
  const askedN = [...t.matchAll(/求\s*([^，,。；;？?、]{1,20})/g)].length;
  return {
    ok: true, sector: 'execute', complete: answers.length >= askedN,
    kind: answers.map(a => a.kind).join('、'),
    value: answers.length === 1 ? answers[0].value : answers.map(a => a.value),
    text: answers.map(a => a.text).join('；'),
    facts,
    ...(misses.length ? { note: misses.join('；') } : {}),
  };
}
