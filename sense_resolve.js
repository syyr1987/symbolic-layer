/**
 * 义项接入口：一个意思一个义原。
 *
 * 词只是标签，义项才是世界里的点。「大」有 23 个义项，每个义项一个义原表达式，
 * 带 pos 和 role 约束。消歧不是猜，是拿义项自带的约束去和上下文对。
 *
 * 分三层：
 *   1. parseDef   —— 把 "{Size|尺寸:host={physical|物质}}" 解成树
 *   2. resolve    —— 中文词 → 全部义项（含约束）
 *   3. pick       —— 给上下文，按约束相容性挑义项
 */

import { createSemanticLayer } from './loader.js';

const sl = createSemanticLayer();

/* ==================== 1. def 语法解析 ==================== */

/**
 * def 的语法（OpenHowNet sense_tree）：
 *
 *   {root|根:role={子|子},role2="值|值",role3={a|a}{b|b}}
 *   {a|a};{b|b}                       分号并列多个表达式
 *   {part|部件:whole={家具|家具:{放|放:loc={~}}}}   嵌套
 *   {BeNear|靠近:partner={?}}          占位
 *
 * 要点：
 *   - 一个 role 后可以跟多个 {} 并列，中间没有逗号
 *   - 引号里是字面值，不是义原
 *   - {~} 是回指（指向父节点），{?} 是未指定
 */
export function parseDef(src) {
  const s = String(src || '');
  let i = 0;

  const skipWs = () => { while (i < s.length && /\s/.test(s[i])) i++; };

  function value() {
    skipWs();
    if (s[i] === '{') return node();
    if (s[i] === '"') {
      i++;
      let buf = '';
      while (i < s.length && s[i] !== '"') buf += s[i++];
      i++;
      return { t: 'lit', v: buf };
    }
    let buf = '';
    while (i < s.length && !'{}:,";'.includes(s[i])) buf += s[i++];
    buf = buf.trim();
    if (buf === '?') return { t: 'hole' };
    if (buf === '~') return { t: 'ref' };
    return { t: 'sem', v: buf };
  }

  function node() {
    i++;                       // 吃掉 {
    skipWs();
    const head = value();      // 根义原
    const roles = [];
    skipWs();
    if (s[i] === ':') {
      i++;
      for (;;) {
        skipWs();
        if (i >= s.length || s[i] === '}') break;
        let name = '';
        while (i < s.length && s[i] !== '=' && s[i] !== ',' && s[i] !== '}') name += s[i++];
        name = name.trim();
        if (!name) break;
        const vals = [];
        if (s[i] === '=') {
          i++;
          for (;;) {
            skipWs();
            if (i >= s.length) break;
            if (s[i] === ',' || s[i] === '}') break;
            if (s[i] === '{' || s[i] === '"' || /[A-Za-z~?]/.test(s[i])) vals.push(value());
            else break;
          }
        }
        roles.push({ role: name, vals });
        skipWs();
        if (s[i] === ',') { i++; continue; }
        break;
      }
    }
    skipWs();
    if (s[i] === '}') i++;
    return { t: 'node', head, roles };
  }

  const out = [];
  for (;;) {
    skipWs();
    if (i >= s.length) break;
    out.push(value());
    skipWs();
    if (s[i] === ';') { i++; continue; }
    break;
  }
  return out;
}

/** 从树里抽出全部 (role, 义原) 约束 —— 这是消歧的依据 */
export function constraintsOf(nodes, role = 'root') {
  const out = [];
  for (const n of nodes || []) {
    if (!n) continue;
    if (n.t === 'sem') { out.push({ role, sem: n.v }); continue; }
    if (n.t === 'node') {
      if (n.head && n.head.t === 'sem') out.push({ role, sem: n.head.v });
      for (const r of n.roles) out.push(...constraintsOf(r.vals, r.role));
    }
  }
  return out;
}

/* ==================== 2. 中文词 → 义项 ==================== */

/** 义原的祖先链（不含自己） */
function ancestors(k, max = 12) {
  const out = [];
  let cur = k;
  for (let i = 0; i < max; i++) {
    const s = sl.sememes[cur];
    if (!s || !s.up || !s.up.length) break;
    cur = s.up[0];
    out.push(cur);
  }
  return out;
}

/**
 * 一个词的全部义项，每个义项带上解析好的树和约束。
 * 这就是「一个意思一个义原」的落地：23 个义项 = 23 个意思 = 23 个义原表达式。
 */
export function resolve(word) {
  const ss = sl.sensesOf(word);
  return ss.map(s => {
    const tree = s.def ? parseDef(s.def) : [];
    return {
      no: s.no,
      word: s.zh || word,
      en: s.en,
      pos: s.pos,
      def: s.def,
      root: s.root,
      rootLabel: s.rootLabel,
      tree,
      cons: constraintsOf(tree),
    };
  });
}

/* ==================== 3. 约束相容性 + 挑义项 ==================== */

/**
 * a 是不是 b 的上位，是则返回距离；不是返回 -1。
 *
 * 为什么不用「有共同祖先」：那太松。苹果和「年龄」的共同祖先是「生物」，
 * 于是「苹果很大」里的「大」被判成「年龄大」—— 方向不对，距离也太远。
 * 约束是有方向的：host={physical|物质} 说的是「这东西得是物质」，
 * 不是「它俩沾亲」。
 */
function distUp(a, b, max = 12) {
  let cur = b;
  for (let d = 1; d <= max; d++) {
    const s = sl.sememes[cur];
    if (!s || !s.up || !s.up.length) return -1;
    cur = s.up[0];
    if (cur === a) return d;
  }
  return -1;
}

/**
 * 约束义原 a 能不能管住上下文义原 b。
 * a 必须是 b 的上位，且距离不超过 maxDist —— 太远的上位没有约束力
 * （「生物」管不住「苹果」的具体用法，「物质」更是）。
 */
export function compatible(a, b, maxDist = 3) {
  if (!a || !b) return false;
  if (a === b) return true;
  const d = distUp(a, b);
  return d > 0 && d <= maxDist;
}

/**
 * 给上下文，挑义项。
 *
 * 打分逻辑只有一条：义项的 role 约束里，有多少能和上下文词的义原相容。
 *   「苹果很大」→ 苹果是 physical → {Size|尺寸:host={physical|物质}} 命中
 *   「年龄很大」→ 年龄是 animate 域 → {AgeOlder|龄大} 命中
 *
 * 一个义项都没命中时，不硬选 —— 原样返回全部候选，让人或上层去判。
 */
export function pick(word, ctx = [], opts = {}) {
  const cands = resolve(word);
  if (!cands.length) return { word, ok: false, reason: '这个词没有义项', cands: [] };
  if (!ctx.length) return { word, ok: false, reason: '没给上下文，无法消歧', cands };

  // 上下文词的义原（含祖先）
  const ctxSems = new Set();
  for (const w of ctx) {
    for (const k of (sl.lookup(w).sememes || [])) {
      ctxSems.add(k);
      for (const a of ancestors(k)) ctxSems.add(a);
    }
  }
  if (!ctxSems.size) return { word, ok: false, reason: '上下文词都没查到义原', cands };

  const scored = cands.map(c => {
    // root 约束不算：它是这个词自己的义原，不是外部条件
    const real = c.cons.filter(x => x.role !== 'root');
    let hit = 0;
    for (const con of real) {
      for (const cs of ctxSems) {
        if (compatible(con.sem, cs)) { hit++; break; }
      }
    }
    // 没有写 role 约束的义项给中性分。
    // 不能因为没约束就判它不相容 —— 「fast|快」就是裸的，它照样能用。
    const base = real.length ? hit / real.length : 0.5;
    // 调用方知道词性时（「很+大」是形容词），用它压一压名词义项
    const posBonus = opts.pos && c.pos === opts.pos ? 0.15 : 0;
    return { ...c, hit, total: real.length, score: base + posBonus };
  });

  scored.sort((a, b) => b.score - a.score || b.hit - a.hit);

  const top = scored[0];
  // 全零分说明有约束的义项一条都没对上 —— 不假装选对了
  if (top.score === 0) {
    return { word, ok: false, reason: '没有任何义项的约束能和上下文相容', cands: scored };
  }
  // 给 top3：义原约束能做排除，做不了唯一裁决。
  //   剩下那一步（语用上成不成立）留给上层，别假装义原能判。
  return { word, ok: true, best: top, top3: scored.slice(0, 3), cands: scored };
}

export { sl, ancestors };
