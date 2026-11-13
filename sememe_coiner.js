// 义原造词器
//
// 用户给一个库里没有的词，系统自己判断能不能建。
//
// 三步：
//   ① 拆词   —— 从已有义原里找出构词模式，把新词拆成槽位
//   ② 查出处 —— 每个部件的槽值在库里有没有先例；没有就明说没有
//   ③ 查能力 —— 有没有模块能算这个东西
//
// 第三条曾经被我当成门槛：算不了的就不建。这是错的。
//
//   义原是「世界里的位置」，不是「我会不会算」的清单。
//   二元一次方程在数学上存在 —— 系统暂时解不了它（一个方程两个未知数，
//   解不唯一），但那是能力缺口，不是这个概念不存在。
//   把能力边界当成世界边界，库里就会缺一块，而且缺得没有理由。
//
//   所以能力只做标注：能算的标出求解器，算不了的标「还没有模块」。
//   位置先建对，以后加了求解器，义原不用重写。
//
// 真正的门槛是另外两条：
//   拆不开的词不建 —— 它不属于这个构词体系，硬拼出来是编的。
//   父类定不下来的不建 —— 位置都没有，建了是悬空的。
//
// 第二条是为了不吹牛。
//   「二元」这个槽值在方程族里从没出现过，系统要说「这是新槽值」，
//   而不是假装它跟「一元」一样有出处。

import fs from 'fs';
import { fileURLToPath } from 'url';
import { createSemanticLayer } from './loader.js';
import * as alg from './algebra_ops.js';
import * as quad from './quadratic.js';
import * as sys from './system.js';
import * as gx from './geometry_exact.js';
import * as fld from './field.js';
import * as calc from './calculus.js';
import * as integ from './integrate.js';
import * as lim from './limit.js';

// 所有声明了自己能力的模块。新模块接进来只要加一行。
// 运算层声明的能力。新引擎挂上 CAPABILITY 就自动进这张表 ——
//   这样 findGaps 才能回答「算得出来但说不出来」这个问题。
const CAPS = [alg.CAPABILITY, quad.CAPABILITY, sys.CAPABILITY, calc.CAPABILITY, integ.CAPABILITY, lim.CAPABILITY];

const NUM = { 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10 };
const NUM_ZH = { 1: '一', 2: '二', 3: '三', 4: '四', 5: '五', 6: '六', 7: '七', 8: '八', 9: '九', 10: '十' };
const NUM_EN = { 1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five' };

// 「组」「集」这类后缀，会把一个东西变成它的集合 —— 集合不是成员的下位。
const COLLECTIVE = ['方程组', '方程集', '不等式组', '式组'];

/** 「X元Y次Z」——这是从库里长出来的模式，不是我拍脑袋定的 */
const PAT = /^([一二两三四五六七八九十])(元)([一二三四五六七八九十])(次)(.+)$/;

// ─────────────────────────── ① 拆词 ───────────────────────────

/**
 * 从库里已有的中文名里，找出「X元Y次Z」这一族。
 *   一个词不算模式 —— 「一元一次方程」单独存在，说明不了什么。
 *   两个以上同结构的词，才说明「元数」「次数」是可替换的槽位。
 */
export function discoverPattern(S = allSememes()) {
  const fam = [];
  for (const k of Object.keys(S)) {
    const v = S[k];
    if (!v || !v.zh) continue;
    const m = v.zh.match(PAT);
    if (!m) continue;
    fam.push({
      key: k, zh: v.zh, en: v.en || '',
      unknowns: NUM[m[1]], degree: NUM[m[3]], tail: m[5],
      up: v.up || [],
    });
  }
  if (fam.length < 2) {
    return { ok: false, why: `库里「X元Y次Z」结构只有 ${fam.length} 个词，一个词算不上模式 —— 看不出哪个字能换` };
  }
  // 槽位：元数和次数是不是真的变过？都只取过一个值，那就不是槽位
  const uSet = new Set(fam.map(f => f.unknowns));
  const dSet = new Set(fam.map(f => f.degree));
  const tSet = new Set(fam.map(f => f.tail));
  return {
    ok: true,
    family: fam,
    slots: {
      unknowns: [...uSet].sort(),      // 元数出现过哪些值
      degree: [...dSet].sort(),        // 次数出现过哪些值
      tail: [...tSet],                 // 尾巴出现过哪些
    },
    // 哪个槽是真槽位：出现过两个以上不同的值，才算「换得动」
    flexible: {
      unknowns: uSet.size > 1,
      degree: dSet.size > 1,
      tail: tSet.size > 1,
    },
  };
}

/** 把新词按模式拆成槽位 */
export function splitWord(word) {
  const m = String(word).match(PAT);
  if (!m) {
    return { ok: false, why: `「${word}」套不上「X元Y次Z」这个模式 —— 拆不开就拼不了` };
  }
  return {
    ok: true,
    unknowns: NUM[m[1]],
    degree: NUM[m[3]],
    tail: m[5],
    unknownWord: m[1],
    degreeWord: m[3],
  };
}

// ─────────────────────────── ② 查出处 ───────────────────────────

/**
 * 每个槽值的出处。
 *   有先例 → 报先例（「一次」出自一元一次方程）
 *   没先例 → 明说是新的，不说成「显然可用」
 */
export function traceParts(parts, pat, S = allSememes()) {
  const ev = [];

  const hasU = pat.family.filter(f => f.unknowns === parts.unknowns);
  ev.push({
    part: `${parts.unknownWord}元`,
    kind: '槽值',
    found: hasU.length > 0,
    from: hasU.map(f => f.zh),
    note: hasU.length
      ? `${hasU.length} 个先例：${hasU.map(f => f.zh).join('、')}`
      : `方程族里从没出现过「${parts.unknownWord}元」—— 这是新槽值。「${parts.unknownWord}」本身是数词，用法上说得通，但在这个族里没有先例`,
  });

  const hasD = pat.family.filter(f => f.degree === parts.degree);
  ev.push({
    part: `${parts.degreeWord}次`,
    kind: '槽值',
    found: hasD.length > 0,
    from: hasD.map(f => f.zh),
    note: hasD.length
      ? `${hasD.length} 个先例：${hasD.map(f => f.zh).join('、')}`
      : `方程族里从没出现过「${parts.degreeWord}次」`,
  });

  // 尾要单独查：库里有没有「方程组」这个词
  const tailExact = Object.keys(S).filter(k => S[k] && S[k].zh === parts.tail);
  const isCollective = COLLECTIVE.includes(parts.tail);
  const baseTail = isCollective ? parts.tail.replace(/组$|集$/, '') : parts.tail;
  const baseExact = Object.keys(S).filter(k => S[k] && S[k].zh === baseTail);

  ev.push({
    part: parts.tail,
    kind: isCollective ? '尾巴（集合）' : '尾巴',
    found: tailExact.length > 0,
    from: tailExact.map(k => S[k].zh),
    note: tailExact.length
      ? `库里已有「${parts.tail}」`
      : isCollective
        ? `库里没有「${parts.tail}」，但「${baseTail}」有（${baseExact.length} 个）。「${parts.tail}」= 「${baseTail}」+「组」，加了个「组」，说的是「一堆${baseTail}」`
        : `库里没有「${parts.tail}」`,
  });

  return { evidence: ev, isCollective, baseTail, baseExists: baseExact.length > 0 };
}

// ─────────────────────────── ③ 查能力 ───────────────────────────

/**
 * 有没有模块能算这个东西。
 *   只做标注，不做门槛 —— 见文件头。
 */
export function checkAbility(parts, isCollective, caps = CAPS) {
  const kind = isCollective ? 'system' : 'single';
  const hit = caps.find(c => c.kind === kind && c.unknowns === parts.unknowns && c.degree === parts.degree);
  if (hit) return { ok: true, cap: hit, note: `${hit.solver} 能处理` };
  const sameKind = caps.filter(c => c.kind === kind);
  const why = sameKind.length
    ? `${kind === 'system' ? '方程组层' : '单个方程层'}现在只有 ${sameKind.map(c => `${c.unknowns} 未知数/${c.degree} 次`).join('、')}，` +
      `还没有「${parts.unknowns} 未知数/${parts.degree} 次」这一档 —— 概念存在，求解器还没写`
    : `还没有模块能处理${kind === 'system' ? '方程组' : '单个方程'}`;
  return { ok: false, cap: null, note: why };
}

// ─────────────────────────── 父类 ───────────────────────────

/**
 * 父类该是谁。
 *
 * 最直觉的写法是直接挂「方程」。这是错的：
 *   方程组是方程的集合，不是方程。
 *   isA(二元一次方程组, 方程) 为真，就等于说「二元一次方程组是一种方程」—— 不对。
 *
 * 判断方法看尾巴：尾巴带了「组」，语义类别就变了 ——
 *   从「一个东西」变成「一堆东西」。
 * 这时候父类不能是那个东西本身，得是它的上一层，中间补一个「XX组」。
 */
export function inferParent(parts, isCollective, baseTail, S = allSememes()) {
  if (!isCollective) {
    // 普通尾巴：用同族里出现最多的父类 —— 不自己另立门户
    const fam = arguments[4] || [];
    const cnt = {};
    for (const f of fam) for (const u of (f.up || [])) cnt[u] = (cnt[u] || 0) + 1;
    const top = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0];
    if (top) return { ok: true, up: [top[0]], created: null, why: `同族 ${fam.length} 个义原里，${top[1]} 个挂在 ${S[top[0]] ? S[top[0]].zh : top[0]}` };
    const baseKey = Object.keys(S).find(k => S[k] && S[k].zh === baseTail);
    if (baseKey) return { ok: true, up: [baseKey], created: null };
    return { ok: false, why: `「${baseTail}」不在库里，父类无从谈起` };
  }

  // 集合：先看「XX组」在不在
  const groupZh = baseTail + '组';
  const groupKey = Object.keys(S).find(k => S[k] && S[k].zh === groupZh);
  if (groupKey) return { ok: true, up: [groupKey], created: null };

  // 不在 → 得先建。它挂谁？
  //   不能挂 baseTail，也不能挂 baseTail 的父类 —— 父类往往是「形式层」。
  //   方程是等式（a = b 这种形式），方程组不是等式（它是 {a=b, c=d} 这种形式）。
  //   所以要从 baseTail 往上走，跳过所有形式层，找到「研究对象」那一层。
  const baseKey = Object.keys(S).find(k => S[k] && S[k].zh === baseTail);
  if (!baseKey) return { ok: false, why: `「${baseTail}」不在库里` };
  const baseUp = climbPastForm(baseKey, S);
  if (!baseUp) return { ok: false, why: `「${baseTail}」上溯不到可挂的层` };

  return {
    ok: true,
    up: [groupKey || `${baseTail === '方程' ? 'equation_system' : 'x_system'}|${groupZh}`],
    created: {
      key: `${baseTail === '方程' ? 'equation_system' : 'x_system'}|${groupZh}`,
      zh: groupZh,
      en: baseTail === '方程' ? 'equation system' : 'system',
      up: [baseUp],
      note: `一堆${baseTail}放在一起。它不是${baseTail} —— 它是${baseTail}的集合，` +
            `成员是${baseTail}，自己不是。所以父类不能是${baseTail}，得往上走一层（${S[baseUp] ? S[baseUp].zh : baseUp}）。`,
    },
    why: `「${groupZh}」库里没有，要新建一层。它挂 ${S[baseUp] ? S[baseUp].zh : baseUp}，不挂 ${baseTail}`,
  };
}

/**
 * 从某个义原往上走，跳过「形式层」，找到能容纳集合的那一层。
 *
 *   方程 ⊂ 等式 ⊂ 式子 ⊂ 代数 ⊂ 数学对象 ⊂ 概念
 *          ↑形式  ↑形式   ↑学科   ↑最宽
 *
 *   等式、式子是「长什么样」，方程组不长那样。
 *   代数是「研究什么」，方程组是代数研究的对象之一 —— 挂这里才对。
 */
const FORM_LAYER = new Set(['equality|等式', 'expression|式子', 'inequality|不等式']);

function climbPastForm(key, S) {
  let cur = (S[key] && (S[key].up || [])[0]) || null;
  let guard = 0;
  while (cur && guard++ < 12) {
    if (!FORM_LAYER.has(cur)) return cur;
    const nxt = (S[cur] && (S[cur].up || [])[0]) || null;
    if (!nxt) return cur;
    cur = nxt;
  }
  return cur;
}

// ─────────────────────────── 英文名 ───────────────────────────

/**
 * 英文名从同族义原的 en 里推，不是自己编。
 *   linear equation in one variable  →  linear system in two variables
 *   模板：{次数词} {尾巴词} in {元数词} variables
 */
export function inferEn(parts, isCollective, pat) {
  const ref = pat.family.find(f => f.en) || null;
  if (!ref) return { ok: false, en: '', short: '', note: '同族里没有一个带英文名，模板无从谈起' };
  const m = ref.en.match(/^(\w+)\s+(\w+)\s+in\s+(\w+)\s+variables?$/i);
  if (!m) return { ok: false, en: '', short: '', note: `「${ref.zh}」的 en（${ref.en}）套不上模板` };

  // 次数词从族里学，不照抄 —— 「一元三次方程」抄成 linear 就错了
  const degMap = {};
  for (const f of pat.family) {
    if (!f.en) continue;
    const mm = f.en.match(/^(\w+)\s+/);
    if (mm) degMap[f.degree] = mm[1];
  }
  const degWord = degMap[parts.degree];
  if (!degWord) {
    return {
      ok: false, en: '', short: '',
      note: `「${parts.degreeWord}次」的英文词库里没有先例（只学到 ${Object.entries(degMap).map(([d, w]) => `${d}次=${w}`).join('、')}）—— 不硬编`,
    };
  }

  const tailWord = isCollective ? 'system' : m[2];
  const numWord = NUM_EN[parts.unknowns] || String(parts.unknowns);
  return {
    ok: true,
    en: `${degWord} ${tailWord} in ${numWord} variables`,
    short: `${degWord}_${tailWord}`,
    note: `次数词 ${degWord} 是从「${pat.family.filter(f => f.degree === parts.degree && f.en)[0]?.zh || ref.zh}」学来的`,
  };
}

/**
 * 短名要唯一。库里已经有一个 linear_equation（一元一次方程），
 *   二元一次方程不能也叫这个名字 —— 撞名就等于把两个不同的东西塞进一个位置。
 * 撞了就补上变量数：linear_equation_in_two_variables。
 */
function uniqueShort(short, unknowns, S) {
  const taken = Object.keys(S).some(k => k.split('|')[0] === short);
  if (!taken) return short;
  // 撞名说明这两个义原的差别就在「几个未知数」上，那就把这一点写进名字
  return `${short}_in_${NUM_EN[unknowns] || unknowns}_variables`;
}

// ─────────────────────────── 主入口 ───────────────────────────

function allSememes() {
  return createSemanticLayer().sememes;
}

/**
 * 给一个库里没有的词，看系统能不能自己把它建成义原。
 *   不写盘。产出提案，人看过再决定。
 */
const PAT_CACHE = new WeakMap();
function cachedPattern(S) {
  if (PAT_CACHE.has(S)) return PAT_CACHE.get(S);
  const p = discoverPattern(S);
  PAT_CACHE.set(S, p);
  return p;
}

export function coin(word, opts = {}) {
  const S = opts.sememes || allSememes();
  const log = [];

  // 已经在库里就不用建
  const exists = Object.keys(S).find(k => S[k] && S[k].zh === word);
  if (exists) return { ok: false, reason: '已在库里', key: exists };

  // ① 拆词
  const pat = cachedPattern(S);
  if (!pat.ok) return { ok: false, reason: '发现不了构词模式', why: pat.why };
  log.push(`模式：「X元Y次Z」—— 从 ${pat.family.length} 个已有义原里长出来的（${pat.family.map(f => f.zh).join('、')}）`);

  const parts = splitWord(word);
  if (!parts.ok) return { ok: false, reason: '拆不开', why: parts.why };
  log.push(`拆词：${parts.unknownWord}元 → ${parts.unknowns} 个未知数；${parts.degreeWord}次 → 最高 ${parts.degree} 次；尾巴「${parts.tail}」`);

  // ② 查出处
  const tr = traceParts(parts, pat, S);
  for (const e of tr.evidence) log.push(`出处·${e.part}：${e.note}`);
  log.push(tr.isCollective
    ? `尾巴判断：「${parts.tail}」不是「${tr.baseTail}」—— 加了个「组」，说的是「一堆${tr.baseTail}」。集合不是成员的下位。`
    : `尾巴判断：「${parts.tail}」就是${tr.baseTail}本身，语义类别没变`);

  // ③ 查能力（标注，不是门槛）
  const ab = checkAbility(parts, tr.isCollective);
  log.push(ab.ok
    ? `能力：${ab.cap.solver} 能处理「${ab.cap.unknowns} 个未知数、${ab.cap.degree} 次」—— 建了立刻有人用`
    : `能力：${ab.note}`);

  // 父类
  const par = inferParent(parts, tr.isCollective, tr.baseTail, S, pat.family);
  if (!par.ok) return { ok: false, reason: '父类定不下来', why: par.why, log };
  log.push(par.created ? `父类：「${parts.tail}」库里没有，要新建 ${par.created.key}，挂 ${par.created.up[0]}` : `父类：直接挂 ${par.up[0]}`);

  // 英文名
  const en = inferEn(parts, tr.isCollective, pat);
  log.push(`英文名：${en.ok ? `${en.en}（${en.note}）` : en.note}`);

  // key 用短名，跟库里 linear_equation / quadratic_equation 一个风格；
  //   完整短语放 en 字段，跟库里 linear equation in one variable 一个风格。
  const key = `${en.ok ? uniqueShort(en.short, parts.unknowns, S) : 'undetermined'}|${word}`;

  return {
    ok: true,
    word,
    key,
    entry: {
      zh: word,
      en: en.ok ? en.en : '',
      // 英文名推不出来就空着，不硬编 —— 空着是「待定」，硬编是「编错了」
      enUndetermined: !en.ok,
      up: par.up,
      note: buildNote(parts, tr, ab, par),
    },
    newParents: par.created ? [par.created] : [],
    evidence: tr.evidence,
    capability: ab.ok
      ? { ok: true, solver: ab.cap.solver, unknowns: ab.cap.unknowns, degree: ab.cap.degree }
      : { ok: false, note: ab.note },
    log,
  };
}

function buildNote(parts, tr, ab, par) {
  const u = parts.unknowns === 2 ? '两' : parts.unknownWord;
  const head = tr.isCollective
    ? `一组${tr.baseTail}：${u}个未知数，每个${tr.baseTail}的最高次数都是${parts.degreeWord}。`
    : `一个${tr.baseTail}：${u}个未知数，最高次数${parts.degreeWord}。`;
  return head + (ab.ok
    ? `能被 ${ab.cap.solver} 处理。`
    : `本系统还没有求解器能处理它 —— 概念在这里，算法还没到。`);
}

// ─────────────────────────── 找缺口 ───────────────────────────

/**
 * 自己找缺口 —— 第二版。
 *
 * 第一版是从词法走的：把同父类的兄弟逐字对齐，抽出槽位，做笛卡尔积。
 *   结果是垃圾。
 *   扁形动物门 + 刺胞动物门 对齐，第 2 字「形」和「胞」成了槽位，
 *   组合出「扁胞动物门」「线胞动物门」「环胞动物门」—— 一个都不存在。
 *
 * 教训：构词法能拼出词，拼不出「这个词该不该存在」。
 *   判断该不该存在要靠语义，而语义不在字面上。
 *   所以词法穷举这条路，走不通。
 *
 * 第二版从两条硬路走：
 *   A. 能力 → 义原：有模块能算，库里该有对应义原
 *   B. 概念 → 义原：模块用到了这个概念，库里该有
 *
 * B 这条路是这一版新加的，也是真能出东西的：
 *   quadratic.js 的每一步都在说「配方」「完全平方」，可库里根本没有「配方」这个义原。
 *   代码天天用的词，义原体系里查不到 —— 这就是缺口。
 */

/** A 路：每个能力声明，库里有没有对应义原 */
export function gapsFromCapability(S = allSememes(), caps = CAPS) {
  const out = [];
  for (const c of caps) {
    const [key, zh] = String(c.name).split('|');
    const has = !!S[c.name] || Object.values(S).some(v => v && v.zh === zh);
    out.push({
      kind: 'capability',
      concept: zh,
      key: c.name,
      have: has,
      solver: c.solver,
      note: has ? '库里已有，且能算' : '有模块能算，但库里没有这个义原 —— 算得出来却说不出来',
    });
  }
  return out;
}

/** B 路：模块声明的概念，库里有没有 */
export function gapsFromConcepts(mods, S = allSememes()) {
  const zhSet = new Set(Object.values(S).filter(Boolean).map(v => v.zh));
  const byConcept = new Map();
  for (const [name, m] of Object.entries(mods)) {
    for (const c of (m.CONCEPTS || [])) {
      if (!byConcept.has(c)) byConcept.set(c, { concept: c, have: zhSet.has(c), usedBy: [] });
      byConcept.get(c).usedBy.push(name);
    }
  }
  const out = [];
  for (const v of byConcept.values()) {
    out.push({
      kind: 'concept',
      concept: v.concept,
      have: v.have,
      usedBy: v.usedBy,
      note: v.have
        ? '库里已有'
        : `${v.usedBy.join('、')} 天天在用这个词，库里却查不到 —— 代码能跑，义原解释不了它在干什么`,
    });
  }
  return out.sort((a, b) => Number(a.have) - Number(b.have) || b.usedBy.length - a.usedBy.length);
}

/**
 * 汇总：库里缺什么。
 *   只列，不建。建不建由人定。
 */
export function findGaps(opts = {}) {
  const S = opts.sememes || allSememes();
  const mods = opts.modules || {};

  const caps = Object.values(mods).map(m => m && m.CAPABILITY).filter(Boolean);
  const cap = gapsFromCapability(S, caps.length ? caps : CAPS);
  const con = gapsFromConcepts(mods, S);

  const capMiss = cap.filter(x => !x.have);
  const conMiss = con.filter(x => !x.have);
  const conHave = con.filter(x => x.have);

  return {
    capability: { all: cap, missing: capMiss },
    concept: { all: con, missing: conMiss, present: conHave },
    summary:
      `能力路：${cap.length} 个能力声明，${capMiss.length} 个库里没有对应义原。` +
      `概念路：${con.length} 个模块用到的概念，${conMiss.length} 个库里没有（${conHave.length} 个已有）。`,
  };
}

// ─────────────────────────── 通用族 ───────────────────────────

/**
 * 通用族的拼词判断。
 *
 * coin() 只认「X元Y次Z」那一个模式 —— 因为那一族有完整的语义判断链。
 *   可库里还有 90 多个别的族（三角形、植物门、价值形式……），
 *   coin() 见到它们只会说「拆不开」。
 *
 * 所以补这一条：按族的结构判断，不按硬编码的模式判断。
 *   拆得开吗 → 能，因为词就是从族拼出来的
 *   部件有出处吗 → 有，槽值全来自族内
 *   父类定得下吗 → 就是族自己的父类
 *   有模块能用吗 → 查不到就说查不到
 *
 * 一条要写清的边界：
 *   「有没有模块能用」对数学族是「能不能算」，
 *   对国家名/植物门那些，是「有没有数据能查」。
 *   这一版只认求解器，所以非数学族的能力栏一律是「无」——
 *   不是它们没用，是这套判断还没覆盖到它们的用法。
 */
export function coinGeneric(word, fam, S) {
  if (word.length !== fam.len) {
    return { ok: false, reason: '长度对不上族的骨架', why: `${word} 是 ${word.length} 字，族是 ${fam.len} 字` };
  }
  for (let i = 0; i < fam.len; i++) {
    const slot = fam.slots.find(sl => sl.pos === i);
    if (slot && !slot.values.includes(word[i])) {
      return { ok: false, reason: `第 ${i + 1} 个字「${word[i]}」不在族的槽位里`, why: `族里这一位只出现过 ${slot.values.join('/')}` };
    }
  }

  const sample = fam.members.slice(0, 3).map(m => m.zh).join('、');
  const slotDesc = fam.slots.map(sl => `第${sl.pos + 1}字可换（${sl.values.join('/')}）`).join('，');
  const cap = checkAbility({ unknowns: 0, degree: 0 }, false);   // 非数学族，求解器一定查不到

  return {
    ok: true,
    word,
    key: `undetermined|${word}`,
    entry: {
      zh: word,
      en: '',
      enUndetermined: true,
      up: [fam.parent],
      note: `「${fam.parentZh}」这一族里的一个位置。族里已有 ${sample}${fam.members.length > 3 ? ' 等' : ''}，` +
            `它换的是${slotDesc.replace(/第(\d+)字可换/g, '第$1字')}。` +
            (cap.ok ? '' : `本系统还没有模块能处理它 —— 位置在这儿，用法还没接上。`),
    },
    newParents: [],
    evidence: fam.slots.map(sl => ({
      part: `第${sl.pos + 1}字「${word[sl.pos]}」`,
      kind: '槽值',
      found: true,
      note: `族内出现过（${sl.values.join('/')}）`,
    })),
    capability: cap.ok ? { ok: true, solver: cap.cap.solver } : { ok: false, note: cap.note },
    log: [
      `族：「${fam.parentZh}」下 ${fam.members.length} 个成员，骨架固定 ${(fam.fixedRatio * 100).toFixed(0)}%`,
      `槽位：${slotDesc}`,
      cap.ok ? `能力：${cap.cap.solver}` : `能力：${cap.note}`,
    ],
    generic: true,
  };
}

// ─────────────────────── 概念驱动建义原（第二入口）───────────────────────

/**
 * 上一版 coin() 只认「X元Y次Z」这一种构词模式。
 * 「配方」「消元」这类词没有构词族可套 —— 拆不开，也没有同族兄弟可类比。
 *
 * 这条路换一个问法：不问「这个词怎么拼出来的」，问「这个词是什么东西」。
 *   是方法（拿它做点什么），还是对象（一个东西，能数、能求值）。
 *
 * 判断类型这一步，系统判不准。
 *   中文复合词的结构（偏正 / 动宾）要看语义才知道，光看字面分不出来：
 *     判别式 → 判别的式子（偏正，中心语「式」在后）→ 名词
 *     移项   → 移动项（动宾，中心语「移」在前）→ 动词
 *     两个词尾都是名词性的字，结构却相反。
 *
 * 所以这里不假装判得准，用两个间接判据投票：
 *   ① 动作字扫描 —— 词里有没有「移、合、消、代、配、化」这类动作语素
 *   ② 尾字倾向   —— 最后一个字是名词性还是动作性
 *
 * 两个一致 → 采纳，note 记「两判据一致」。
 * 有分歧   → 标 ambiguous，取判据①（动作字最接近「这个词在干什么」），note 写清分歧。
 * 判不出   → 不建，返回 unknown 交人判。
 *
 * 宁可标，不可编。
 */

/** 动作语素 —— 出现在词里，大概率是在说「干一件事」 */
const ACTION_MORPHEME = ['移', '合', '并', '消', '代', '配', '化', '解', '求', '算', '设', '作', '变', '转', '换', '拆', '补', '加', '减', '开', '约', '通'];

/** 名词性尾字 —— 做词尾时是「一个东西」 */
const NOUN_TAIL = new Set(['式', '数', '点', '积', '心', '号', '域', '形', '体', '面', '线', '角', '量', '值', '率', '集', '组', '表', '图', '根', '项', '元', '方']);

/** 动作性尾字 —— 做词尾时是「一个动作」 */
const VERB_TAIL = new Set(['化', '法', '入', '算', '解', '求', '证']);

/** 模块名 → 领域。模块名是事实，不是判断 */
const MODULE_DOMAIN = {
  algebra_ops: 'algebra', quadratic: 'algebra', system: 'algebra',
  geometry_exact: 'geometry', geometry_ops: 'geometry',
  field: 'number', ratio: 'number', arithmetic_ops: 'number',
};

/** 领域 → 对象类的落点（都在库里已有的层） */
const DOMAIN_OBJECT_PARENT = {
  algebra: 'algebra|代数',
  geometry: 'geometry|几何',
  number: 'number|数',
};

/**
 * 一个概念被多个模块用到时，算它属于哪个领域。
 *
 * 取最具体的那个，不取第一个。
 *   理由：几何层、数域层用的是它们本来的概念；
 *   代数层借用几何（比如方程组用交点验证），是为了交叉校验，不是本源。
 *   所以 geometry > number > algebra —— 代数最宽，放最后。
 */
const DOMAIN_PRIORITY = ['geometry', 'number', 'algebra'];

function pickDomain(usedBy) {
  const doms = new Set((usedBy || []).map(m => MODULE_DOMAIN[m]).filter(Boolean));
  for (const d of DOMAIN_PRIORITY) if (doms.has(d)) return d;
  return null;
}

/** 方法类要新造的那一层 */
const METHOD_LAYER = {
  key: 'algebraic_method|代数方法',
  zh: '代数方法',
  en: 'algebraic method',
  up: ['operation|运算'],
  note: '对代数式做变形的方法 —— 给一个式子，改写成另一个等价的式子。'
    + '不是求值：开方、乘方是给数算数，配方、消元是给式子改写。差一档，所以单独一层。',
};

/** 判据①：动作字扫描 */
function voteByMorpheme(word) {
  const hits = ACTION_MORPHEME.filter(m => word.includes(m));
  if (hits.length) {
    return { by: '动作字', kind: 'method', why: `含动作语素「${hits.join('、')}」—— 说的是干一件事，不是一个东西` };
  }
  // 没有动作语素不等于就是对象 —— 只能弃权。
  //   要是一没动作字就判对象，那所有判不出的词都会被硬塞成对象，
  //   unknown 这条路就永远走不到了。宁可弃权，不硬判。
  return { by: '动作字', kind: null, why: '一个动作语素都没有 —— 这一票弃权，不反推它是对象' };
}

/** 判据②：尾字倾向 */
function voteByTail(word) {
  const tail = word[word.length - 1];
  if (VERB_TAIL.has(tail)) return { by: '尾字', kind: 'method', why: `尾字「${tail}」是动作性的` };
  if (NOUN_TAIL.has(tail)) return { by: '尾字', kind: 'object', why: `尾字「${tail}」是名词性的` };
  return { by: '尾字', kind: null, why: `尾字「${tail}」判不出来` };
}

/**
 * 判类型。
 * 返回 kind = method / object / unknown，加 ambiguous 标记。
 * ambiguous 为真时，note 里说清分歧在哪 —— 不藏着。
 */
export function judgeKind(word) {
  const votes = [voteByMorpheme(word), voteByTail(word)];
  const kinds = votes.map(v => v.kind).filter(Boolean);
  const uniq = [...new Set(kinds)];

  if (uniq.length === 0) {
    return { kind: 'unknown', votes, agree: false, ambiguous: false, note: '两个判据全判不出来 —— 不建，交人判' };
  }
  if (uniq.length === 1) {
    const t = uniq[0] === 'method' ? '方法' : '对象';
    const silent = votes.filter(v => !v.kind).map(v => v.by);
    const spoke = votes.filter(v => v.kind).map(v => v.by);
    return {
      kind: uniq[0], votes, agree: true, ambiguous: false,
      // 只有一票说了话不叫「一致」—— 叫「另一票弃权」。
      //   说成「一致」是夸大，得如实说是几个判据给的结论。
      note: silent.length
        ? `判成${t}（${silent.join('、')}弃权，只有${spoke.join('、')}给了意见）`
        : `${kinds.length} 个判据一致判成${t}`,
    };
  }
  const methodN = kinds.filter(k => k === 'method').length;
  const objectN = kinds.filter(k => k === 'object').length;
  const kind = methodN >= objectN ? 'method' : 'object';
  const dissent = votes.filter(v => v.kind && v.kind !== kind).map(v => `${v.by}说${v.kind === 'method' ? '方法' : '对象'}（${v.why}）`);
  return {
    kind, votes, agree: false, ambiguous: true,
    note: `判据有分歧：${dissent.join('；')}。取「${kind === 'method' ? '方法' : '对象'}」，这一条是猜的`,
  };
}

/**
 * 定父类。
 *   方法 → algebraic_method|代数方法（库里没有就这次建）
 *   对象 → 按模块的领域落点
 *
 * 这一层比 coin() 的父类推导简单，因为它不靠构词法 —— 靠的是「这是什么东西」。
 */
export function inferConceptParent(word, kind, domain, S = allSememes()) {
  if (kind === 'method') {
    // 「方法」不是一类，是两类，差一档：
    //   减法、除法、开方 —— 给数算数，算完还是一个数。算术运算。
    //   配方、消元、移项 —— 给式子改写，改完是另一个式子。代数变形。
    //
    // 判据用领域，不用词形：
    //   算数层（arithmetic_ops / ratio）里的方法是算术运算，直接挂「运算」。
    //   代数层里的方法是代数变形，挂「代数方法」。
    //   领域是模块名决定的 —— 模块名是事实，不是猜的。
    if (domain === 'number' && S['operation|运算']) {
      return { ok: true, up: ['operation|运算'], created: null, why: '算术运算 —— 给数算数，算完还是数，直接挂「运算」' };
    }
    if (S[METHOD_LAYER.key]) {
      return { ok: true, up: [METHOD_LAYER.key], created: null, why: `挂 ${METHOD_LAYER.zh}（库里已有）` };
    }
    return {
      ok: true,
      up: [METHOD_LAYER.key],
      created: { ...METHOD_LAYER },
      why: `「${METHOD_LAYER.zh}」库里没有，要新建一层，挂 ${S[METHOD_LAYER.up[0]] ? S[METHOD_LAYER.up[0]].zh : METHOD_LAYER.up[0]}`,
    };
  }
  if (kind === 'object') {
    // 尾字「式」→ 它是某种式子。
    //   汉语偏正结构中心语在后：判别式 = 判别的式子，等式 = 相等关系的式子。
    //   这条是语言事实，不是猜的，所以优先于领域。
    if (word.endsWith('式') && S['expression|式子']) {
      return { ok: true, up: ['expression|式子'], created: null, why: '尾字「式」—— 它是某种式子，挂「式子」' };
    }
    const pk = DOMAIN_OBJECT_PARENT[domain] || 'math_object|数学对象';
    if (!S[pk]) return { ok: false, why: `领域「${domain}」的落点 ${pk} 不在库里` };
    return { ok: true, up: [pk], created: null, why: `对象，按领域「${domain}」挂 ${S[pk].zh}` };
  }
  return { ok: false, why: '类型判不出来，父类无从谈起' };
}

/**
 * 英文名。
 *
 * 这里必须说清：这 15 个词是标准数学术语，英文名是查的标准译名，
 *   不是像「二元一次方程组」那样从构词族里推出来的。
 * 推得出和查得到是两回事，不能混着说。
 */
const EN_KNOWN = {
  '配方': 'completing the square',
  '完全平方': 'perfect square',
  '判别式': 'discriminant',
  '消元': 'elimination',
  '代入': 'substitution',
  '移项': 'transposition',
  '合并同类项': 'combining like terms',
  '系数': 'coefficient',
  '交点': 'intersection point',
  '叉积': 'cross product',
  '点积': 'dot product',
  '重心': 'centroid',
  '数域': 'number field',
  '根号': 'radical sign',
  '有理化': 'rationalization',
  // 下面这两个是 discoverConcepts 从代码里自己抽出来的，不是上一轮那 15 个。
  //   它们的英文名同样是查的标准译名 —— subtraction / division，不是推的。
  '减法': 'subtraction',
  '除法': 'division',
};

function slug(en) {
  return String(en).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
}

function buildConceptNote(word, jk, domain) {
  const t = jk.kind === 'method' ? '方法' : '对象';
  let s = `一个${t}：${word}。`;
  if (jk.kind === 'method') {
    // 方法分两类，说的不是一件事：
    //   算术运算（减法、除法）—— 给两个数，算出一个数。
    //   代数变形（配方、消元）—— 给一个式子，改写成另一个等价的式子。
    // 一句话盖两类，等于把「算」说成「改」—— 减法的 note 里写着
    //   「改写成另一个等价的式子」，是错的。
    s += domain === 'number'
      ? '给数算数 —— 拿它算出一个结果，算完还是一个数。'
      : '给一个式子，改写成另一个等价的式子 —— 不是求值，是改写。';
  }
  // jk.note 自己已经写清了「一致」还是「有分歧、这一条是猜的」，
  //   这里不再补一句 —— 补了就变成「这一条是猜的（这一条是猜的）」。
  s += `判成${t}的依据：${jk.note}。`;
  return s;
}

/**
 * 概念驱动建义原 —— 主入口。
 *
 * opts:
 *   sememes  用哪个库（默认现加载）
 *   module   哪个模块在用它（决定领域）
 *   domain   直接给领域，覆盖 module 推断
 *   capability 有对应求解器就写名字，没有就空着
 */
export function coinConcept(word, opts = {}) {
  const S = opts.sememes || allSememes();
  const domain = opts.domain || MODULE_DOMAIN[opts.module] || null;

  const exists = Object.keys(S).find(k => S[k] && S[k].zh === word);
  if (exists) return { ok: false, reason: '已在库里', key: exists };

  const log = [];

  // ① 判类型
  const jk = judgeKind(word);
  log.push(`类型：${jk.note}`);
  for (const v of jk.votes) log.push(`  判据·${v.by}：${v.why}`);
  if (jk.kind === 'unknown') {
    return { ok: false, reason: '类型判不出来', why: jk.note, log, needHuman: true };
  }

  // ② 定父类
  const par = inferConceptParent(word, jk.kind, domain, S);
  if (!par.ok) return { ok: false, reason: '父类定不下来', why: par.why, log };
  log.push(`父类：${par.why}`);

  // ③ 英文名
  const en = EN_KNOWN[word] || '';
  log.push(en
    ? `英文名：${en}（标准译名，查来的，不是从构词族推的）`
    : '英文名：没有标准译名，空着');

  const key = en ? `${slug(en)}|${word}` : `undetermined|${word}`;
  const cap = opts.capability || null;
  // 没查过就说没查过。
  //   写「概念，无独立求解器」是在断言「它没有实现」——
  //   可减法在 field.js 有 sub、arithmetic_ops.js 有 sub，
  //   是有的。没查不等于没有。
  log.push(cap ? `能力：${cap}` : '能力：未查 —— 用它的模块没有声明 CAPABILITY，不能因为没声明就说它没有实现');

  return {
    ok: true,
    word, key,
    kind: jk.kind,
    kindNote: jk.note,
    kindAmbiguous: !!jk.ambiguous,
    votes: jk.votes,
    domain,
    entry: {
      zh: word,
      en,
      enUndetermined: !en,
      up: par.up,
      note: buildConceptNote(word, jk, domain),
    },
    newParents: par.created ? [par.created] : [],
    evidence: jk.votes.map(v => ({ part: word, kind: v.by, found: v.kind !== null, note: v.why })),
    capability: cap ? { ok: true, note: cap } : { ok: false, note: '未查 —— 模块没有声明 CAPABILITY' },
    log,
  };
}

/**
 * 批量补缺口。
 *
 * 关键：用一个模拟库逐个累积。
 *   第一个方法词会新建 algebraic_method，第二个方法词就不该再建一遍。
 *   拿原库快照去跑，每个词都以为那层还不存在，就会重复新建。
 */
export function coinGaps(gaps, opts = {}) {
  const base = opts.sememes || allSememes();
  const sim = { ...base };
  const proposals = [];
  const skipped = [];
  for (const g of gaps) {
    const modName = (g.usedBy && g.usedBy[0]) || '';
    const r = coinConcept(g.concept, {
      sememes: sim,
      module: modName,
      domain: opts.domains ? opts.domains[g.concept] : (pickDomain(g.usedBy) || undefined),
      capability: opts.capabilities ? opts.capabilities[g.concept] : undefined,
    });
    if (r.ok) {
      proposals.push(r);
      sim[r.key] = r.entry;
      for (const np of r.newParents) sim[np.key] = np;
    } else {
      skipped.push({ concept: g.concept, reason: r.reason, why: r.why, needHuman: !!r.needHuman });
    }
  }
  return { proposals, skipped };
}

/**
 * 一批提案一起落盘。
 *   逐个走 commit 的检查，但只备份一次、只写一次文件。
 *   任何一条不通过，整批不写 —— 半批写进去比不写更糟。
 *
 * 注意两套库不能混：
 *   写入只写 sememes_ext.json（E 是它的 entries）。
 *   但查上溯必须用 loader 合并后的完整库 ——
 *     operation|运算、number|数 这些底层义原不在 sememes_ext 里，
 *     拿 sememes_ext 的 entries 当全集，一查就断在半路。
 */
export function commitBatch(proposals, opts = {}) {
  if (!proposals || !proposals.length) return { ok: false, why: '没有提案' };

  const fileUrl = opts.file || new URL('./core/sememes_ext.json', import.meta.url);
  const file = fileUrl instanceof URL ? fileURLToPath(fileUrl) : String(fileUrl);
  const raw = fs.readFileSync(file, 'utf8');
  const db = JSON.parse(raw);
  const E = db.entries;

  // 模拟库：完整库（合并后） + 这批要新建的父类 + 这批要写的条目
  const full = opts.sememes || allSememes();
  const sim = {};
  for (const [k, v] of Object.entries(full)) sim[k] = v;

  const plannedParents = new Map();
  for (const p of proposals) {
    if (!p || !p.ok) return { ok: false, why: `提案不成立：${p && p.word}` };
    if (E[p.key] || sim[p.key]) return { ok: false, why: `${p.key} 已经在库里了` };
    for (const np of p.newParents || []) {
      if (E[np.key]) continue;
      if (!plannedParents.has(np.key)) plannedParents.set(np.key, np);
    }
  }
  for (const [k, np] of plannedParents) sim[k] = np;
  for (const p of proposals) sim[p.key] = p.entry;

  // 父类得在
  const missing = [];
  for (const np of plannedParents.values()) {
    for (const u of np.up || []) if (!sim[u]) missing.push(`${np.key} → ${u}`);
  }
  for (const p of proposals) {
    for (const u of p.entry.up || []) if (!sim[u]) missing.push(`${p.key} → ${u}`);
  }
  if (missing.length) return { ok: false, why: `父类不在库里，也不是这次建的：${missing.join('、')}` };

  // 干跑上溯
  //   seen 每层复制一份，不共用 —— 共用的话第一个分支走过的节点会毒到第二个分支，
  //   明明有路也被判成走不通。
  const reachesRoot = (k, seen = new Set()) => {
    if (ROOTS.has(k)) return true;
    if (seen.has(k)) return false;
    const next = new Set(seen);
    next.add(k);
    return ((sim[k] && sim[k].up) || []).some(u => reachesRoot(u, next));
  };
  const dangling = proposals.filter(p => !reachesRoot(p.key)).map(p => p.key);
  if (dangling.length) return { ok: false, why: `干跑上溯走不到根：${dangling.join('、')}` };

  // 备份
  let backup = null;
  if (opts.backup !== false) {
    const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    backup = file.replace(/sememes_ext\.json$/, `sememes_ext.json.bak_concept_${ts}`);
    fs.copyFileSync(file, backup);
  }

  // 写
  const written = [];
  for (const [k, np] of plannedParents) {
    E[k] = { zh: np.zh, en: np.en, up: np.up, src: 'coined', note: np.note };
    written.push(k);
  }
  for (const p of proposals) {
    E[p.key] = {
      zh: p.entry.zh, en: p.entry.en, up: p.entry.up, src: 'coined',
      note: p.entry.note, capability: p.capability,
      kind: p.kind,
      coined_from: (p.evidence || []).map(e => `${e.part}·${e.kind}：${e.note}`),
    };
    written.push(p.key);
  }
  db.count = Object.keys(E).length;
  fs.writeFileSync(file, JSON.stringify(db, null, 2) + '\n', 'utf8');

  return { ok: true, written, backup, count: db.count, parents: [...plannedParents.keys()] };
}

// ─────────────────────── 给义原补「用法」 ───────────────────────

/**
 * 一个概念只有名字和位置，还是空壳。
 *
 *   库里现在知道「配方是代数方法的一种」，
 *   但不知道「配方就是把 ax²+bx+c 变成 a(x+p)²+q」。
 *   知道它是什么，不知道它干什么 —— 位置对了，内容还是空的。
 *
 * 「用法」不能我手写。手写就是替它想。
 * 只能从两个地方抽：
 *   ① 代码里 —— 模块在哪儿用了这个词，那一行说了什么
 *   ② 流程里 —— solve 系列的 steps 里，有没有哪一步就是在说这个词
 *
 * 抽出来的「用法」：
 *   {
 *     in: 'quadratic.js',             在哪个文件
 *     where: '第 182 行 · solveQuadratic',   在哪
 *     what: '加 (B/2)²：把左边配成完全平方',  一句话：干什么
 *     demo: { input, step: {why, rule, expr} },  一个能跑的实例
 *     missing: [...]                   哪些没抽到
 *   }
 *
 * missing 必须留着。抽不到就说抽不到，不能空着假装有。
 */

const MODULE_FILES = {
  algebra_ops: 'algebra_ops.js',
  quadratic: 'quadratic.js',
  system: 'system.js',
  geometry_exact: 'geometry_exact.js',
  field: 'field.js',
  // 底层两块也得扫 —— 不扫的话「减法」「除法」这种只在这两块里讲的词，
  //   会以「出现 1 次」的身份混进 B 级，看起来像随口一提，其实讲了很多遍。
  arithmetic_ops: 'arithmetic_ops.js',
  ratio: 'ratio.js',
};

const SRC_CACHE = new Map();
function readModuleSrc(name) {
  if (SRC_CACHE.has(name)) return SRC_CACHE.get(name);
  const f = MODULE_FILES[name];
  if (!f) { SRC_CACHE.set(name, null); return null; }
  try {
    const src = fs.readFileSync(fileURLToPath(new URL(`./${f}`, import.meta.url)), 'utf8');
    SRC_CACHE.set(name, src);
    return src;
  } catch {
    SRC_CACHE.set(name, null);
    return null;
  }
}

/**
 * 一行有多像「在说这个词是干什么的」。
 *   注释 > why 字符串 > 普通代码。
 *   声明行（export const CONCEPTS = [...]）直接扣死 ——
 *   那行只是把词列出来，一个字都没说它干什么。
 */
function scoreLine(line) {
  const t = line.trim();
  let s = 0;
  if (/^\/\//.test(t) || /^\*/.test(t) || /^\/\*/.test(t)) s += 3;
  if (/\bwhy:/.test(t)) s += 3;
  if (/(就是|等于|指的是|把|变成|写成)/.test(t)) s += 1;
  if (/^\s*export const CONCEPTS/.test(line)) s -= 50;
  if (t.length < 10) s -= 2;
  return s;
}

/** 从一行代码里剥出人话 */
function cleanLine(line) {
  let t = line.trim();
  t = t.replace(/^\/\*+\s*/, '').replace(/^\/\/\s*/, '').replace(/^\*\s*/, '');
  t = t.replace(/\*\/\s*$/, '');
  t = t.replace(/^why:\s*[`'"]/, '').replace(/[`'"],?\s*$/, '');
  t = t.replace(/^note:\s*[`'"]/, '');
  t = t.replace(/^[①②③④⑤⑥⑦⑧⑨⑩]\s*/, '');   // 编号不是解释
  t = t.replace(/\s*←.*$/, '');   // 行尾「← 这一轮补的」这类批注，不是解释本身
  return t.trim();
}

/**
 * 一行里同时说了好几个词的时候，取含这个词的最短那一段。
 *
 *   「二元一次方程组不是新东西 —— 它就是两条直线求交点。」
 *   对「交点」取后半句，对「方程组」取前半句。
 *   不切的话，三个词拿到同一句，看起来像三份一样的说明。
 */
function extractClause(line, word) {
  const t = cleanLine(line);
  if (!t.includes(word)) return t;
  const parts = t.split(/——|：|，|。|；|:|,/).map(x => x.trim()).filter(Boolean);
  const hit = parts.filter(p => p.includes(word));
  if (!hit.length) return t;
  hit.sort((a, b) => a.length - b.length);
  // 切出来太短（「是消元」「然后开方」）就没信息了，退回整行
  return hit[0].length >= 8 ? hit[0] : t;
}

/** 哪个函数里 —— 从行号往上找最近的 export function */
function enclosingFn(lines, idx) {
  for (let i = idx; i >= 0; i--) {
    const m = lines[i].match(/^export function (\w+)/);
    if (m) return m[1];
  }
  return null;
}

/**
 * 从代码里找这个词的用法。
 *   找出所有出现位置，打分，取最高分的那个。
 */
export function howFromCode(word, moduleName) {
  const src = readModuleSrc(moduleName);
  if (!src) return { ok: false, why: `读不到 ${moduleName} 的源码` };
  const lines = src.split('\n');
  const cands = [];
  for (let i = 0; i < lines.length; i++) {
    if (!lines[i].includes(word)) continue;
    cands.push({ idx: i, line: lines[i], score: scoreLine(lines[i]) });
  }
  if (!cands.length) return { ok: false, why: `${MODULE_FILES[moduleName]} 里没有「${word}」` };
  cands.sort((a, b) => b.score - a.score || a.idx - b.idx);
  const best = cands[0];
  if (best.score <= 0) return { ok: false, why: `${MODULE_FILES[moduleName]} 里「${word}」只出现在不解释它的行上` };
  const fn = enclosingFn(lines, best.idx);
  return {
    ok: true,
    in: MODULE_FILES[moduleName],
    where: `第 ${best.idx + 1} 行${fn ? ` · ${fn}` : ''}`,
    what: extractClause(best.line, word),
    score: best.score,
    alternatives: cands.slice(1, 3).map(c => `第 ${c.idx + 1} 行：${cleanLine(c.line)}`),
  };
}

/** 每个模块拿什么例子跑 —— 例子必须是能跑的，不能编 */
const DEMO_CASES = {
  algebra_ops: { input: '2x+3=7', run: () => alg.solve('2x+3=7') },
  quadratic: { input: 'x^2+2x-3=0', run: () => quad.solveQuadratic('x^2+2x-3=0') },
  system: { input: 'x+y=3 / x-y=1', run: () => sys.solveSystem('x+y=3', 'x-y=1') },
};

/**
 * 从流程里找这个词 —— solve 的 steps 里有没有哪一步就是在说它。
 *   找到就带上那一步（why / rule / expr），这是最硬的用法：
 *   不是描述它，是它真的在那一步出现过。
 */
export function howFromSteps(word, moduleName) {
  const c = DEMO_CASES[moduleName];
  if (!c) return { ok: false, why: `${moduleName} 没有可跑的演示流程` };
  let r;
  try { r = c.run(); } catch (e) { return { ok: false, why: `演示跑失败：${e.message}` }; }
  if (!r || !r.ok || !Array.isArray(r.steps)) return { ok: false, why: '演示没有返回步骤' };
  const hit = r.steps.find(s => String(s.why || '').includes(word)
    || String(s.rule || '').includes(word)
    || String(s.expr || '').includes(word));
  if (!hit) {
    return {
      ok: false,
      why: `演示（${c.input}）的 ${r.steps.length} 步里，没有一步直接说「${word}」`,
      stepCount: r.steps.length,
    };
  }
  return { ok: true, input: c.input, step: { why: hit.why, rule: hit.rule, expr: hit.expr } };
}

/**
 * 合起来：这个词的用法。
 *   两路都跑，有一路成就有一路的内容，都没有就明说都没有。
 */
export function buildHow(word, moduleName) {
  const code = howFromCode(word, moduleName);
  const flow = howFromSteps(word, moduleName);
  const missing = [];
  if (!code.ok) missing.push(`代码位置：${code.why}`);
  if (!flow.ok) missing.push(`流程实例：${flow.why}`);
  const how = {};
  if (code.ok) { how.in = code.in; how.where = code.where; how.what = code.what; }
  if (flow.ok) { how.demo = { input: flow.input, step: flow.step }; }
  if (missing.length) how.missing = missing;
  return {
    ok: Object.keys(how).length > 0 && (code.ok || flow.ok),
    how: Object.keys(how).length ? how : null,
    missing,
    code, flow,
  };
}

/**
 * 给库里已有的概念补「用法」。
 *
 * 不新建义原，只往已有条目上加 how 字段。
 * 一次备份、一次写盘。
 */
export function attachHow(words, opts = {}) {
  const fileUrl = opts.file || new URL('./core/sememes_ext.json', import.meta.url);
  const file = fileUrl instanceof URL ? fileURLToPath(fileUrl) : String(fileUrl);
  const raw = fs.readFileSync(file, 'utf8');
  const db = JSON.parse(raw);
  const E = db.entries;

  const done = [];
  const skipped = [];
  for (const item of words) {
    const word = typeof item === 'string' ? item : item.concept;
    const modName = typeof item === 'string'
      ? (opts.modules || {})[word] || null
      : ((item.usedBy && item.usedBy[0]) || null);
    const key = Object.keys(E).find(k => E[k] && E[k].zh === word);
    if (!key) { skipped.push({ word, why: '库里没有这个词' }); continue; }
    if (!modName) { skipped.push({ word, why: '不知道哪个模块在用' }); continue; }
    const b = buildHow(word, modName);
    if (!b.ok) { skipped.push({ word, why: b.missing.join('；') }); continue; }
    E[key].how = b.how;
    E[key].how_from = modName;
    done.push({ word, key, how: b.how });
  }

  if (!done.length) return { ok: false, why: '没有一个能补', skipped };

  let backup = null;
  if (opts.backup !== false) {
    const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    backup = file.replace(/sememes_ext\.json$/, `sememes_ext.json.bak_how_${ts}`);
    fs.copyFileSync(file, backup);
  }
  fs.writeFileSync(file, JSON.stringify(db, null, 2) + '\n', 'utf8');
  return { ok: true, done, skipped, backup };
}

// ──────────────── 从代码里自己找概念（第三入口） ────────────────

/**
 * 前两个入口的词都是外面给的：
 *   第一入口 coin()      —— 给它一个词，它按构词族拼。
 *   第二入口 coinConcept() —— 给它一个词，它判类型、找父类。
 *
 * 两个入口都跳过了最难的一步：**词从哪来**。
 *   上一轮的 findGaps 看起来是「自己找缺口」，但找的依据是
 *   模块里写着 CONCEPTS = ['配方', ...] —— 词是模块里写死的，
 *   它只是核对了库里有没有。那不是「看代码看出这里缺一个概念」。
 *
 * 这一入口补的就是这一步：不给词表，只给源码，自己读出来。
 *
 *
 * 怎么读 —— 四道闸门，一道不过就丢：
 *
 *   ① 句法槽位：概念出现的地方有固定句式。
 *        「X 是 Y」「把 X 配成」「X 为零」「X 的值」「求 X」「X 不能」
 *      这是中文里下定义、讲用法最常见的几种说法。
 *      不在这些槽位上的字，不知道它在说什么，不要。
 *
 *   ② 功能词：代词、连词、副词、助词、方位词，都是封闭集。
 *        「这不」「是不」「这就」「它就」全是这类拼起来的碎片。
 *      语言事实，不是猜的 —— 封闭集可以穷举。
 *
 *   ③ 粘连：跨词边界的碎片。
 *        「平方永远是域里的数」会抽出「平方永远」——
 *        「永远」本身也是候选，那「平方永远」就是「平方」+「永远」粘起来的。
 *      含另一个更短候选的，丢掉。
 *
 *   ④ 类型 + 实现：两条都要过。
 *        类型判不出（judgeKind 返回 unknown）→ 不知道它是什么，不要。
 *        代码里找不到实现（buildHow 失败）→ 只是嘴上说说，没有真东西，不要。
 *
 * 四道全过才算缺口。全过的还要分级：
 *   出现 ≥2 次 → A 级。反复用到，是真的在用这个词。
 *   只出现 1 次 → B 级。可能是随口一提，也可能是漏网的，列出来给人看。
 *
 *
 * 一条边界，必须说清：
 *   抽出来的词是**它自己从文本里读出来的**，这一步是真的。
 *   但「读出来的是不是概念」仍然靠 judgeKind 的词形判据 ——
 *   而词形判据上一轮已经被证明不可靠（判别式 vs 移项，词尾一样结构相反）。
 *   所以 B 级必须留给人看，A 级才敢自动走。
 *   这不是偷懒，是承认哪一步自己能定、哪一步自己定不了。
 */

/** 功能词：代词、连词、副词、助词、方位、不定指 —— 都是封闭集 */
const FUNC_CHARS = new Set(
  ('这那就 是不的了在有没和与或也都很太最更再只才已正将会可能要该被把从到对为以因所如若则但而且其之此'
    + '它们我你他她它个些么什怎哪来去出上下来过起给让某每各另本该样种跟同及')
    .split(''),
);

/** 方位词：出现在句子里，但不是概念 */
const DIR_WORDS = ['左边', '右边', '上边', '下边', '前面', '后面', '里面', '外面', '中间', '两边', '一边', '上下', '左右'];

/**
 * 句法槽位。
 *   每一条都是「概念会出现在这里」的位置，不是随便截一段。
 *   长度卡 2-4 字：数学概念基本都在这个范围（判别式 3、方向向量 4、减法 2）。
 */
const SLOT_PATTERNS = [
  /([\u4e00-\u9fa5]{2,4})(?:就)?是(?![不是])/g,          // X 是 Y —— 下定义
  /把([\u4e00-\u9fa5]{2,4})(?:配成|变成|化成|拆开|孤立|提出来)/g,  // 把 X 怎么样
  /([\u4e00-\u9fa5]{2,4})为零/g,
  /([\u4e00-\u9fa5]{2,4})的值/g,
  /([\u4e00-\u9fa5]{2,4})的逆/g,
  /求([\u4e00-\u9fa5]{2,4})/g,
  /([\u4e00-\u9fa5]{2,4})已经/g,
  /([\u4e00-\u9fa5]{2,4})不能/g,
  /([\u4e00-\u9fa5]{2,4})必须/g,
];

/**
 * 把一个模块的「人话」抽出来。
 *   只取注释行和 why/note/rule 字符串 —— 那些是写给人看的解释文本，用词比随手注释规范。
 *   代码本身（x = y + 1）没有中文，抽不出东西。
 */
function humanText(moduleName) {
  const src = readModuleSrc(moduleName);
  if (!src) return null;
  const out = [];
  for (const line of src.split('\n')) {
    const t = line.trim();
    if (/^\/\//.test(t) || /^\*/.test(t) || /^\/\*/.test(t)) {
      out.push(t.replace(/^\/[\/\*]+\s*/, '').replace(/^\*\s*/, ''));
    } else {
      const m = t.match(/(?:why|note|rule):\s*[`'"]((?:[^`'"\\]|\\.)+)/);
      if (m) out.push(m[1]);
    }
  }
  return out.join('\n');
}

/** 从一个模块的文本里抽候选，带出现次数 */
function extractCandidates(text) {
  const cnt = new Map();
  for (const p of SLOT_PATTERNS) {
    p.lastIndex = 0;
    let m;
    while ((m = p.exec(text))) {
      const w = m[1];
      if (w.length >= 2) cnt.set(w, (cnt.get(w) || 0) + 1);
    }
  }
  return cnt;
}

/**
 * 四道闸门 + 分级。
 *
 * 返回的 dropped 里每一条都记了死在哪一关 ——
 *   不记的话，下次看到候选少了也不知道是被谁砍的，只能瞎猜。
 */
export function discoverConcepts(opts = {}) {
  const S = opts.sememes || allSememes();
  const modules = opts.modules || MODULE_FILES;
  const modNames = Object.keys(modules);

  const zhSet = new Set(Object.values(S).filter(Boolean).map(v => v.zh));

  // ① 抽
  const cnt = new Map();
  const perModule = {};
  for (const m of modNames) {
    const text = humanText(m);
    if (!text) continue;
    perModule[m] = extractCandidates(text);
    for (const [w, c] of perModule[m]) cnt.set(w, (cnt.get(w) || 0) + c);
  }

  const dropped = { func: [], dir: [], glue: [], known: [], noKind: [], noImpl: [] };

  // ② 功能词 + 方位词
  let stage2 = [];
  for (const [w, c] of cnt) {
    if (DIR_WORDS.includes(w)) { dropped.dir.push(w); continue; }
    if ([...w].some(ch => FUNC_CHARS.has(ch))) { dropped.func.push(w); continue; }
    stage2.push([w, c]);
  }

  // ③ 粘连
  const wordSet = new Set(stage2.map(([w]) => w));
  const stage3 = [];
  for (const [w, c] of stage2) {
    const glued = [...wordSet].some(v => v !== w && v.length < w.length && w.includes(v));
    if (glued) dropped.glue.push(w); else stage3.push([w, c]);
  }

  // ④ 库里已有 / 类型 / 实现
  const A = [], B = [], C = [];
  // 每个词被哪些模块用到 —— 父类归属要用它算领域
  const usedByOf = w => modNames.filter(m => perModule[m] && perModule[m].has(w));
  for (const [w, c] of stage3) {
    if (zhSet.has(w)) { dropped.known.push(w); continue; }
    let hit = null;
    for (const m of modNames) {
      const b = buildHow(w, m);
      if (b.ok) { hit = { module: m, what: b.how.what || (b.how.demo && b.how.demo.step.why), how: b.how }; break; }
    }
    const jk = judgeKind(w);
    const usedBy = usedByOf(w);
    const domain = pickDomain(usedBy);

    // 类型判不出，但代码里确实有实现 —— 这是词形判据失灵，不是「不是概念」。
    //   例：「分母」。动作字表里没有「分」，尾字表里没有「母」，
    //   两票全弃权 → unknown。可它在 algebra_ops / quadratic / system 里
    //   被反复用，代码里还有 den 这个字段。它当然是概念。
    //   这类不能静默丢掉 —— 丢掉就等于说「我的判据永远对」，那是假的。
    if (jk.kind === 'unknown') {
      if (hit) {
        C.push({
          concept: w, count: c, kind: 'unknown', ambiguous: true,
          kindNote: jk.note, module: hit.module, what: hit.what, how: hit.how,
          usedBy, domain,
        });
      } else {
        dropped.noKind.push(w);
      }
      continue;
    }

    if (!hit) { dropped.noImpl.push(w); continue; }
    const item = {
      concept: w, count: c, kind: jk.kind, ambiguous: !!jk.ambiguous,
      kindNote: jk.note, module: hit.module, what: hit.what, how: hit.how,
      usedBy, domain,
    };
    (c >= 2 ? A : B).push(item);
  }

  const byCount = (x, y) => y.count - x.count || x.concept.length - y.concept.length;
  A.sort(byCount); B.sort(byCount); C.sort(byCount);

  return {
    ok: true,
    levelA: A,
    levelB: B,
    levelC: C,
    dropped,
    scanned: modNames,
    rawCandidates: cnt.size,
  };
}

// ─────────────────────────── 落盘 ───────────────────────────

const ROOTS = new Set(['concept|概念', 'entity|实体']);

/**
 * 把提案真写进义原库。
 *
 * 写之前要做三件检查，缺一件都不写：
 *   ① key 不能撞 —— 撞了就是把两个不同的东西塞进一个位置
 *   ② 父类得在 —— 要么库里已有，要么这次一起建
 *   ③ 干跑一遍上溯 —— 新义原能不能走到根。走不到就是悬空的
 *
 * 写之前备份。写坏了好退回来。
 */
export function commit(proposal, opts = {}) {
  if (!proposal || !proposal.ok) return { ok: false, why: '提案本身不成立，不写' };

  const fileUrl = opts.file || new URL('./core/sememes_ext.json', import.meta.url);
  const file = fileUrl instanceof URL ? fileURLToPath(fileUrl) : String(fileUrl);
  const raw = fs.readFileSync(file, 'utf8');
  const db = JSON.parse(raw);
  const E = db.entries;

  // ① key 不能撞
  if (E[proposal.key]) return { ok: false, why: `${proposal.key} 已经在库里了` };
  for (const np of proposal.newParents || []) {
    if (E[np.key]) return { ok: false, why: `要新建的 ${np.key} 已经在库里了` };
  }

  // ② 父类得在（库里已有 or 这次一起建）
  const willCreate = new Set((proposal.newParents || []).map(np => np.key));
  const known = new Set(Object.keys(E));
  const allUps = [
    ...(proposal.newParents || []).flatMap(np => np.up || []),
    ...(proposal.entry.up || []),
  ];
  const missing = allUps.filter(u => !known.has(u) && !willCreate.has(u));
  if (missing.length) return { ok: false, why: `父类不在库里，也不是这次建的：${missing.join('、')}` };

  // ③ 干跑：模拟写入后的上溯
  const sim = {};
  for (const [k, v] of Object.entries(E)) sim[k] = v;
  for (const np of proposal.newParents || []) sim[np.key] = np;
  sim[proposal.key] = proposal.entry;

  const reachesRoot = (k, seen = new Set()) => {
    if (ROOTS.has(k)) return true;
    if (seen.has(k)) return false;
    seen.add(k);
    const up = (sim[k] && sim[k].up) || [];
    return up.some(u => reachesRoot(u, seen));
  };
  if (!reachesRoot(proposal.key)) {
    return { ok: false, why: '干跑上溯走不到根 —— 挂上去也是悬空的' };
  }
  const chain = [];
  let cur = proposal.key, guard = 0;
  while (cur && !ROOTS.has(cur) && guard++ < 20) {
    chain.push(cur);
    cur = (sim[cur] && sim[cur].up && sim[cur].up[0]) || null;
  }
  if (cur) chain.push(cur);

  // ④ 备份
  let backup = null;
  if (opts.backup !== false) {
    const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    backup = file.replace(/sememes_ext\.json$/, `sememes_ext.json.bak_coiner_${ts}`);
    fs.copyFileSync(file, backup);
  }

  // ⑤ 写
  const written = [];
  for (const np of proposal.newParents || []) {
    E[np.key] = {
      zh: np.zh, en: np.en, up: np.up, src: 'coined',
      note: np.note,
    };
    written.push(np.key);
  }
  E[proposal.key] = {
    zh: proposal.entry.zh,
    en: proposal.entry.en,
    up: proposal.entry.up,
    src: 'coined',
    note: proposal.entry.note,
    capability: proposal.capability,
    coined_from: (proposal.evidence || []).map(e => `${e.part}←${e.note}`),
  };
  written.push(proposal.key);

  db.count = Object.keys(E).length;
  fs.writeFileSync(file, JSON.stringify(db, null, 2) + '\n', 'utf8');

  return {
    ok: true,
    written,
    backup,
    chain,
    chainText: chain.map(k => (sim[k] && sim[k].zh) || k).join(' ⊂ '),
    count: db.count,
  };
}

/**
 * 写完自证：重新加载，看新义原是不是真的进了世界。
 *   光写进 json 不算数 —— 加载不出来等于没写。
 */
export function verifyCommitted(key) {
  const sl = createSemanticLayer();
  const S = sl.sememes;
  if (!S[key]) return { ok: false, why: '写进文件了，但加载不出来' };
  const anc = sl.sememeAncestors(key) || [];
  const toConcept = anc.includes('concept|概念');
  const toEntity = anc.includes('entity|实体');
  return {
    ok: true,
    zh: S[key].zh,
    up: S[key].up,
    ancestors: anc,
    reachesConcept: toConcept,
    reachesEntity: toEntity,
    reachable: toConcept || toEntity,
  };
}

// ─────────────────────────── 自测 ───────────────────────────

if (import.meta.url === `file://${process.argv[1]}`) {
  const show = (r) => {
    console.log(`\n${r.ok ? '✅ 能建' : '❌ 不建'}：${r.word || ''}`);
    for (const l of r.log || []) console.log('  ·', l);
    if (!r.ok) console.log('  原因：', r.reason, r.why ? `—— ${r.why}` : '');
    if (r.ok) {
      console.log('  提案：', JSON.stringify({ key: r.key, ...r.entry }, null, 2).replace(/\n/g, '\n  '));
      if (r.newParents.length) console.log('  需先建：', JSON.stringify(r.newParents, null, 2).replace(/\n/g, '\n  '));
    }
  };
  for (const w of ['二元一次方程组', '三元一次方程组', '二元二次方程组', '二元一次方程', '一元三次方程']) {
    show(coin(w));
  }
}
