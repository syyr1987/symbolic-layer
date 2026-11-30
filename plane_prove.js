/**
 * 平面几何证明 —— 把题面翻成「事实 + 目标」，交给 prove.js 去连。
 *
 * ── 这个文件只做两件事 ──
 *   1. 切词：从题面里认出「对象」和「关系」
 *   2. 表示：对象类型 + 关系 → 谓词
 *
 * 它不知道任何定理，也不判断任何结论。连不连得出来是 prove.js 和义原库的事。
 * 加一条新定理（等腰梯形对角线相等、圆幂定理…），只要它的结论用的是下面已有的谓词，
 * 这个文件一行都不用改。
 *
 * ── 为什么不是 per-定理 ──
 * 题面的「说法」千变万化（AB=AC / 边AB与边AC等长 / △ABC是等腰三角形），
 * 但「对象类型」就那么几种：线段、角、三角形、四边形、圆。
 * 所以映射表的行数 = 对象类型数，不是定理数。
 * 72 条平面几何法则不需要 72 个解析分支。
 *
 * ── 相等怎么表示：符号常量，不是谓词 ──
 *   AB = AC   →   sq(A,B,L1) + sq(A,C,L1)
 * 两条事实共用一个 L1，合一时自然锁死「这两个必须相等」。
 * 这是变量同一性，不是谓词 —— 也因此不需要任何一条「相等传递」的定理。
 * 同一段线只认一个 L：AB=AC 让 AB、AC 都绑 L1，后面再写 AB=AD，
 * AB 已经有 L1，于是 AD 也绑到 L1，AC=AD 自动成立。
 *
 * 用符号不用数值：L1 是代数符号，最后一步才代入。
 * 数值写进事实会让 unify 变成浮点比较，无理数当场就断。
 *
 * ── 一个限制，先认下来 ──
 * 只用大写单字母当点（A、B、C…）。题面写「点 P₁」「M'」认不出 ——
 * 那需要先做字母归一，属于「把题面读成结构」这一层，还没做。
 */

import { lawsFrom, prove, renderProof } from './prove.js';

/**
 * 平面几何的点序：A…Z。
 *
 * 为什么必须显式给：prove.js 的 DEFAULT_ORDER 是立体几何的
 * ['A','B','C','D','A1','B1','C1','D1']，里面只有四个单字母点。
 * 平面几何一上来就是 E、F、M、P、Q 这些，全都不在表里 ——
 * 不在表里的点，canonLine 拿到的 index 是 1e6（两个都是 1e6 就「相等」，
 * 于是 EF 和 FE 被当成两条不同的线，字符串精确匹配永远撞不上）。
 * 而 solid_prove 的 normLine 用 indexOf，不在表里返回 -1，
 * 排序方向正好和 canonLine 相反 —— AM 被排成 MA。
 * 两套排序不一致，同一条线在事实集里和结论里长得不一样。
 *
 * 给全 A…Z，两边就都是字母序，一致了。
 */
const PLANE_ORDER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

/**
 * 平面几何的构造函数。
 *
 * 不能直接复用 solid_prove 的 BUILD_FNS：它绑死在立体几何的 POINT_ORDER 上。
 * 平面几何只有单字母点，按字母序排就够了，和 PLANE_ORDER 完全对齐。
 */
const PLANE_BUILD_FNS = {
  line_of: (a, b) => {
    if (a === b) throw new Error(`line_of 需要两个不同的点，给的是同一个点 ${a}`);
    return PLANE_ORDER.indexOf(a) <= PLANE_ORDER.indexOf(b) ? `${a}${b}` : `${b}${a}`;
  },
  // line_of 的反向：从线段名拆出两个端点。
  //   perp_bisector(P, AB) 的 parts 要说「P 到 A、B 等距」，模板只有 ?q=AB，
  //   ?a/?b 得拆出来。两个函数分开写是因为 build 的键是「一个变量一个表达式」，
  //   一个表达式只能产一个值。
  //   顺序不重要 —— sq(P,A,v) 和 sq(P,B,v) 是对称的，谁先谁后都不影响合取。
  first_end: (seg) => {
    const pts = String(seg).match(/[A-Z][0-9]*/g);
    if (!pts || pts.length !== 2) throw new Error(`first_end 要一条线段名，给的是 ${seg}`);
    return PLANE_ORDER.indexOf(pts[0]) <= PLANE_ORDER.indexOf(pts[1]) ? pts[0] : pts[1];
  },
  second_end: (seg) => {
    const pts = String(seg).match(/[A-Z][0-9]*/g);
    if (!pts || pts.length !== 2) throw new Error(`second_end 要一条线段名，给的是 ${seg}`);
    return PLANE_ORDER.indexOf(pts[0]) <= PLANE_ORDER.indexOf(pts[1]) ? pts[1] : pts[0];
  },
};

// 2026-11-17 导出：义原的 def.build 也要用同一套函数。
//   以前它只服务法则（law.build），是 solvePlane 内部的事，不用导出。
//   现在 def 也有 build 了，测试和别的入口要能拿到同一份 —— 两套 build 函数就是两套知识。
export { PLANE_BUILD_FNS };

/* ══════════════════════════════════════════════════════════════
   第一部分：切词
   ══════════════════════════════════════════════════════════════ */

/**
 * 两个点名字符常量，区别只在要不要捕获。
 *
 * 为什么要分开：`[A-Z]{3}` 这种量词只能用在非捕获形式上。
 * 写成 `([A-Z]){3}` 只会留下最后一个字母 —— 这是个很容易踩的坑，
 * 一开始就把它拆成两个常量，比事后调捕获组编号省事。
 */
const PC = '[A-Z]';            // 不捕获
const P  = '([A-Z])';          // 捕获一个点
const SEG = '([A-Z])([A-Z])';  // 捕获一段线（两个点）

/** 从一个匹配里按顺序抠出所有大写字母。 */
const letters = (s) => String(s).match(/[A-Z]/g) || [];

/**
 * 切词规则表。
 *
 * 每一行是「一种对象类型 + 一种关系」→ 一个语义原子。
 * 顺序有意义：更具体的规则必须排在更泛的前面
 * （「∠ABC=90°」必须先于「∠ABC=∠DEF」被认出来，
 *   否则 90° 会被当成三个点去匹配角相等）。
 *
 * 每条规则的 make 返回该原子的谓词产出。这是「表示法」，不是知识 ——
 * 表示法写一次，所有用到这类对象的定理都跟着通。
 */
const RULES = [
  /* ── 角：带度数 ── */
  {
    name: '角带度数',
    re: new RegExp(`∠\\s*${PC}{3}\\s*[=＝]\\s*(\\d+(?:\\.\\d+)?)\\s*°?`, 'g'),
    make: (m) => { const [a, b, c] = letters(m[0]); return [`ang(${a},${b},${c},${m[1]})`]; },
  },
  /* ── 角：直角 ── */
  {
    name: '直角',
    re: new RegExp(`∠\\s*${PC}{3}\\s*(?:是|为|=|＝)\\s*(?:直角|90\\s*°)`, 'g'),
    make: (m) => { const [a, b, c] = letters(m[0]); return [`ang_right(${a},${b},${c})`]; },
  },
  /* ── 角：相等（两个角） ── */
  {
    name: '角相等',
    re: new RegExp(`∠\\s*${PC}{3}\\s*[=＝]\\s*∠\\s*${PC}{3}`, 'g'),
    make: (m) => { const p = letters(m[0]); return [`ang_eq(${p[0]},${p[1]},${p[2]}, ${p[3]},${p[4]},${p[5]})`]; },
  },
  /* ── 四边形：先于线段，否则「ABCD 是平行四边形」里的字母对会被线段规则抢走 ── */
  {
    name: '四边形类型',
    re: new RegExp(`四边形\\s*${PC}{4}\\s*(?:是|为)\\s*(平行四边形|矩形|菱形|正方形)`, 'g'),
    make: (m) => {
      const p = letters(m[0].replace(/平行四边形|矩形|菱形|正方形/g, ''));
      const pred = { 平行四边形: 'para_quad', 矩形: 'rect_quad', 菱形: 'rhombus_quad', 正方形: 'square_quad' }[m[1]];
      return [`${pred}(${p.join(',')})`];
    },
  },
  /* ── 三角形全等 / 相似：必须排在「三角形」之前 ──
     不然 △ABC≌△DEF 会被切成两个孤立的 tri(A,B,C) + tri(D,E,F)，
     「这两个三角形全等」这条信息当场丢失 —— 变成「有两个三角形」，
     比不认识更糟：它看起来认出了东西，其实把关系吃掉了。 */
  {
    name: '三角形全等',
    re: new RegExp(`△\\s*${PC}{3}\\s*(?:[≌]|全等于)\\s*△\\s*${PC}{3}`, 'g'),
    make: (m) => { const p = letters(m[0]); return [`congruent_tri(${p[0]},${p[1]},${p[2]}, ${p[3]},${p[4]},${p[5]})`]; },
  },
  {
    name: '三角形相似',
    re: new RegExp(`△\\s*${PC}{3}\\s*(?:[∽]|相似于)\\s*△\\s*${PC}{3}`, 'g'),
    make: (m) => { const p = letters(m[0]); return [`similar_tri(${p[0]},${p[1]},${p[2]}, ${p[3]},${p[4]},${p[5]})`]; },
  },
  /* ── 特殊三角形：也要排在「三角形」之前 ── */
  {
    name: '等腰三角形',
    re: new RegExp(`△\\s*${PC}{3}\\s*(?:是|为)\\s*等腰三角形`, 'g'),
    make: (m) => { const [a, b, c] = letters(m[0]); return [`isosceles_tri(${a},${b},${c})`]; },
  },
  {
    name: '直角三角形',
    re: new RegExp(`△\\s*${PC}{3}\\s*(?:是|为)\\s*直角三角形`, 'g'),
    make: (m) => { const [a, b, c] = letters(m[0]); return [`right_tri(${a},${b},${c})`]; },
  },
  /* ── 三角形 ── */
  {
    name: '三角形',
    re: new RegExp(`△\\s*${PC}{3}`, 'g'),
    make: (m) => { const [a, b, c] = letters(m[0]); return [`tri(${a},${b},${c})`]; },
  },
  /* ── 平行 ── */
  {
    name: '平行',
    re: new RegExp(`${SEG}\\s*[∥]\\s*${SEG}`, 'g'),
    make: (m) => [`para_ll(${m[1]}${m[2]}, ${m[3]}${m[4]})`],
  },
  /* ── 垂直 ── */
  {
    name: '垂直',
    re: new RegExp(`${SEG}\\s*[⊥]\\s*${SEG}`, 'g'),
    make: (m) => [`perp_ll(${m[1]}${m[2]}, ${m[3]}${m[4]})`],
  },
  /* ── 共线（三点） ── */
  {
    name: '三点共线',
    re: new RegExp(`${PC}\\s*[、,，]\\s*${PC}\\s*[、,，]\\s*${PC}\\s*(?:三点)?共线`, 'g'),
    make: (m) => { const [a, b, c] = letters(m[0]); return [`collinear(${a},${b},${c})`]; },
  },
  /* ── 共圆（四点） ── */
  {
    name: '四点共圆',
    re: new RegExp(`${PC}\\s*[、,，]\\s*${PC}\\s*[、,，]\\s*${PC}\\s*[、,，]\\s*${PC}\\s*(?:四点)?共圆`, 'g'),
    make: (m) => { const p = letters(m[0]); return [`concyclic(${p[0]},${p[1]},${p[2]},${p[3]})`]; },
  },
  /* ── 中点 ── */
  {
    name: '中点',
    re: new RegExp(`${P}\\s*(?:是|为)\\s*${SEG}\\s*(?:的)?中点`, 'g'),
    make: (m) => [`midpoint(${m[1]}, ${m[2]}, ${m[3]})`],
  },
  /* ── 圆上点 ── */
  {
    name: '圆上点',
    re: new RegExp(`${P}\\s*在\\s*⊙\\s*(${PC})\\s*上`, 'g'),
    make: (m) => [`on_circle(${m[1]}, ${m[2]})`],
  },
  /* ── 直径 ── */
  {
    name: '直径',
    re: new RegExp(`${SEG}\\s*(?:是|为)\\s*⊙\\s*(${PC})\\s*(?:的)?直径`, 'g'),
    make: (m) => [`diameter(${m[1]}, ${m[2]}, ${m[3]})`],
  },
  /* ── 垂直平分线 ── */
  {
    name: '垂直平分线',
    re: new RegExp(`${P}\\s*在\\s*${SEG}\\s*(?:的)?垂直平分线上`, 'g'),
    make: (m) => [`perp_bisector(${m[1]}, ${m[2]}${m[3]})`],
  },
  /* ── 角平分线 ── */
  {
    name: '角平分线',
    re: new RegExp(`${P}\\s*在\\s*∠\\s*${PC}{3}\\s*(?:的)?平分线上`, 'g'),
    make: (m) => { const p = letters(m[0]); return [`ang_bisector(${p[0]}, ${p[1]},${p[2]},${p[3]})`]; },
  },
  /* ── 角互补（邻补角 / 同旁内角 / 圆内接四边形对角） ── */
  {
    name: '角互补',
    re: new RegExp(`∠\\s*${PC}{3}\\s*(?:与|和|\\+)\\s*∠\\s*${PC}{3}\\s*(?:互补|=\\s*180\\s*°)`, 'g'),
    make: (m) => { const p = letters(m[0]); return [`ang_supp2(${p[0]},${p[1]},${p[2]}, ${p[3]},${p[4]},${p[5]})`]; },
  },
  /* ── 圆周角：圆心从 ⊙O 里取 ── */
  {
    name: '圆周角',
    re: new RegExp(`∠\\s*${PC}{3}\\s*(?:是|为)\\s*(?:⊙\\s*${PC}\\s*的\\s*)?圆周角`, 'g'),
    make: (m, ctx) => {
      const p = letters(m[0]);
      if (!ctx.circle) return [{ warn: '圆周角要说清是哪个圆上的 —— 题面里补一句「⊙O」' }];
      // 库里 inscribed_ang(?p,?a,?b,?o) 的第一个参数是顶点 —— ∠APB 的顶点是中间那个字母
      return [`inscribed_ang(${p[1]}, ${p[0]}, ${p[2]}, ${ctx.circle})`];
    },
  },
  /* ── 圆心角：顶点就是圆心，中间那个字母 ── */
  {
    name: '圆心角',
    re: new RegExp(`∠\\s*${PC}{3}\\s*(?:是|为)\\s*圆心角`, 'g'),
    // 库里 central_ang(?a,?b,?o)：前两个是弧的两端，圆心在最后
    make: (m) => { const p = letters(m[0]); return [`central_ang(${p[0]}, ${p[2]}, ${p[1]})`]; },
  },
  /* ── 等弧：弧是圆上的，圆心从 ⊙O 里取 ── */
  {
    name: '等弧',
    re: new RegExp(`弧\\s*${PC}{2}\\s*[=＝]\\s*弧\\s*${PC}{2}`, 'g'),
    make: (m, ctx) => {
      const p = letters(m[0]);
      if (!ctx.circle) return [{ warn: '等弧要说清是哪个圆上的 —— 题面里补一句「⊙O」' }];
      return [`arc_eq(${p[0]},${p[1]}, ${p[2]},${p[3]}, ${ctx.circle})`];
    },
  },
  /* ── 切线：PA 切 ⊙O 于 A ── */
  {
    name: '切线',
    re: new RegExp(`${SEG}\\s*切\\s*⊙\\s*(${PC})\\s*于\\s*(?:点)?(${PC})`, 'g'),
    make: (m) => [`tangent_at(${m[1]}${m[2]}, ${m[3]}, ${m[4]})`],
  },
  /* ── 相交：AB 与 CD 相交于 P ── */
  {
    name: '相交',
    re: new RegExp(`${SEG}\\s*(?:与|和)\\s*${SEG}\\s*相交\\s*于\\s*(?:点)?(${PC})`, 'g'),
    make: (m) => [`intersect(${m[5]}, ${m[1]}${m[2]}, ${m[3]}${m[4]})`],
  },
  /* ── 线段相等：必须最后，否则「ABCD」里的字母对会被它先吃掉 ── */
  {
    name: '线段相等',
    re: new RegExp(`${SEG}\\s*[=＝]\\s*${SEG}`, 'g'),
    // 相等不是一个谓词，是「共用同一个符号」—— 交给 symbolize 统一分配。
    make: (m) => [{ eq: [`${m[1]}${m[2]}`, `${m[3]}${m[4]}`] }],
  },
];

/**
 * 题面上下文：有些谓词需要「题目说的是哪个圆」，而圆心不一定写在每个条件里。
 *
 * 平面几何题一般只有一个圆，题面开头写一句「⊙O」就够了。
 * 所以先扫一遍把圆心记下来，后面的规则按需取用 ——
 * 取不到就明确报缺，不默认编一个圆心出来（编了会造出假事实）。
 */
function scanCtx(src) {
  const m = /⊙\s*([A-Z])/.exec(src);
  return { circle: m ? m[1] : null };
}

/**
 * 把题面切成原子断言。
 *
 * 切出来的每一条都是「对象类型 + 关系」，还没变成谓词。
 * 线段相等这一类要延后到 symbolize 里处理 —— 它需要全局的「点对 → L 符号」表，
 * 不能在单条规则里决定。
 */
export function tokenize(text) {
  const src = String(text).replace(/\s+/g, ' ').trim();
  const taken = new Array(src.length).fill(false);   // 已被更具体的规则吃掉的字符位
  const atoms = [];
  const ctx = scanCtx(src);

  for (const rule of RULES) {
    rule.re.lastIndex = 0;
    let m;
    while ((m = rule.re.exec(src)) !== null) {
      // 跳过落在已占用区间的匹配 —— 防止「ABCD 是平行四边形」里的 AB 又被线段规则认一遍
      let clash = false;
      for (let i = m.index; i < m.index + m[0].length; i++) if (taken[i]) { clash = true; break; }
      if (clash) continue;
      for (let i = m.index; i < m.index + m[0].length; i++) taken[i] = true;
      for (const o of rule.make(m, ctx)) {
        atoms.push(typeof o === 'string' ? { fact: o, from: rule.name } : { ...o, from: rule.name });
      }
    }
  }
  return { atoms, src };
}

/* ══════════════════════════════════════════════════════════════
   第二部分：表示
   ══════════════════════════════════════════════════════════════ */

/** 点对归一：AB 与 BA 是同一段。 */
const segKey = (seg) => String(seg).split('').sort().join('');

/**
 * 点对 → 符号常量。
 *
 * 这个表是「相等」能成立的唯一原因：AB 和 AC 都被 unify 到 L1，
 * 于是 sq(A,B,L1) 和 sq(A,C,L1) 同时进事实集，
 * 任何需要「AB=AC」的定理（等边对等角）前提就是这两条。
 */
function makeSymTab() {
  const segToL = new Map();
  let n = 0;
  return {
    /**
     * 让两段共用同一个符号。
     * 都没绑 → 新建一个给两边；一边绑了 → 另一边跟；都绑了 → 核对是否一致。
     * 不一致返回 null（题面自相矛盾），不覆盖 —— 覆盖会把错误藏起来。
     */
    unify(segA, segB) {
      const ka = segKey(segA), kb = segKey(segB);
      const la = segToL.get(ka), lb = segToL.get(kb);
      if (la && lb) return la === lb ? la : null;
      if (la) { segToL.set(kb, la); return la; }
      if (lb) { segToL.set(ka, lb); return lb; }
      const L = `L${++n}`;
      segToL.set(ka, L); segToL.set(kb, L);
      return L;
    },
    /** 取符号；没有就新建。求证时「设 AB = L」用这个。 */
    of(seg) {
      const k = segKey(seg);
      if (!segToL.has(k)) segToL.set(k, `L${++n}`);
      return segToL.get(k);
    },
    /** 查符号，没有返回 null —— 求证时用，不许凭空造。 */
    peek(seg) { return segToL.get(segKey(seg)) ?? null; },
  };
}

/** 原子 → 事实字符串列表。 */
function symbolize(atoms) {
  const sym = makeSymTab();
  const facts = [];
  const notes = [];

  for (const a of atoms) {
    // 切词阶段发现信息不全（比如圆周角没写是哪个圆）—— 记下来，不猜。
    if (a.warn) { notes.push(a.warn); continue; }
    if (a.fact) { facts.push(a.fact); continue; }
    if (a.eq) {
      const [l, r] = a.eq;
      const L = sym.unify(l, r);
      if (L === null) {
        notes.push(`符号冲突：${l} 与 ${r} 各自已绑不同符号，题面自相矛盾`);
        continue;
      }
      // sq 只有 3 参数带值这一种写法。2 参数的 sq(P,Q) 表示「有距离但值未知」，
      //   那是另一回事，这里不用 —— 用了就丢掉了「等于谁」这个约束。
      facts.push(`sq(${l[0]},${l[1]},${L})`);
      facts.push(`sq(${r[0]},${r[1]},${L})`);
    }
  }
  return { facts, notes, sym };
}

/* ══════════════════════════════════════════════════════════════
   第三部分：目标
   ══════════════════════════════════════════════════════════════ */

const GOAL_RULES = [
  { name: '角带度数', re: new RegExp(`∠\\s*${PC}{3}\\s*[=＝]\\s*(\\d+(?:\\.\\d+)?)\\s*°?`),
    make: (m) => { const [a,b,c] = letters(m[0]); return `ang(${a},${b},${c},${m[1]})`; } },
  { name: '直角', re: new RegExp(`∠\\s*${PC}{3}\\s*(?:是|为|=|＝)\\s*(?:直角|90\\s*°)`),
    make: (m) => { const [a,b,c] = letters(m[0]); return `ang_right(${a},${b},${c})`; } },
  { name: '角相等', re: new RegExp(`∠\\s*${PC}{3}\\s*[=＝]\\s*∠\\s*${PC}{3}`),
    make: (m) => { const p = letters(m[0]); return `ang_eq(${p[0]},${p[1]},${p[2]}, ${p[3]},${p[4]},${p[5]})`; } },
  { name: '等腰三角形', re: new RegExp(`△\\s*${PC}{3}\\s*(?:是|为)\\s*等腰三角形`),
    make: (m) => { const [a,b,c] = letters(m[0]); return `isosceles_tri(${a},${b},${c})`; } },
  { name: '直角三角形', re: new RegExp(`△\\s*${PC}{3}\\s*(?:是|为)\\s*直角三角形`),
    make: (m) => { const [a,b,c] = letters(m[0]); return `right_tri(${a},${b},${c})`; } },
  { name: '三角形全等', re: new RegExp(`△\\s*${PC}{3}\\s*(?:[≌]|全等于)\\s*△\\s*${PC}{3}`),
    make: (m) => { const p = letters(m[0]); return `congruent_tri(${p[0]},${p[1]},${p[2]}, ${p[3]},${p[4]},${p[5]})`; } },
  { name: '三角形相似', re: new RegExp(`△\\s*${PC}{3}\\s*(?:[∽]|相似于)\\s*△\\s*${PC}{3}`),
    make: (m) => { const p = letters(m[0]); return `similar_tri(${p[0]},${p[1]},${p[2]}, ${p[3]},${p[4]},${p[5]})`; } },
  { name: '四边形类型', re: new RegExp(`四边形\\s*${PC}{4}\\s*(?:是|为)\\s*(平行四边形|矩形|菱形|正方形)`),
    make: (m) => {
      const p = letters(m[0].replace(/平行四边形|矩形|菱形|正方形/g, ''));
      const pred = { 平行四边形:'para_quad', 矩形:'rect_quad', 菱形:'rhombus_quad', 正方形:'square_quad' }[m[1]];
      return `${pred}(${p.join(',')})`;
    } },
  { name: '平行', re: new RegExp(`${SEG}\\s*[∥]\\s*${SEG}`), make: (m) => `para_ll(${m[1]}${m[2]}, ${m[3]}${m[4]})` },
  { name: '垂直', re: new RegExp(`${SEG}\\s*[⊥]\\s*${SEG}`), make: (m) => `perp_ll(${m[1]}${m[2]}, ${m[3]}${m[4]})` },
  { name: '三点共线', re: new RegExp(`${PC}\\s*[、,，]\\s*${PC}\\s*[、,，]\\s*${PC}\\s*(?:三点)?共线`),
    make: (m) => { const [a,b,c] = letters(m[0]); return `collinear(${a},${b},${c})`; } },
  { name: '四点共圆', re: new RegExp(`${PC}\\s*[、,，]\\s*${PC}\\s*[、,，]\\s*${PC}\\s*[、,，]\\s*${PC}\\s*(?:四点)?共圆`),
    make: (m) => { const p = letters(m[0]); return `concyclic(${p[0]},${p[1]},${p[2]},${p[3]})`; } },
  { name: '中点', re: new RegExp(`${P}\\s*(?:是|为)\\s*${SEG}\\s*(?:的)?中点`), make: (m) => `midpoint(${m[1]}, ${m[2]}, ${m[3]})` },
  { name: '直径', re: new RegExp(`${SEG}\\s*(?:是|为)\\s*⊙\\s*(${PC})\\s*(?:的)?直径`), make: (m) => `diameter(${m[1]}, ${m[2]}, ${m[3]})` },
  { name: '垂直平分线', re: new RegExp(`${P}\\s*在\\s*${SEG}\\s*(?:的)?垂直平分线上`), make: (m) => `perp_bisector(${m[1]}, ${m[2]}${m[3]})` },
  { name: '角平分线', re: new RegExp(`${P}\\s*在\\s*∠\\s*${PC}{3}\\s*(?:的)?平分线上`),
    make: (m) => { const p = letters(m[0]); return `ang_bisector(${p[0]}, ${p[1]},${p[2]},${p[3]})`; } },
  /* ── 下面六条和 RULES 里新增的六条一一对应：能当条件说的，也得能当结论证 ── */
  { name: '角互补', re: new RegExp(`∠\\s*${PC}{3}\\s*(?:与|和|\\+)\\s*∠\\s*${PC}{3}\\s*(?:互补|=\\s*180\\s*°)`),
    make: (m) => { const p = letters(m[0]); return `ang_supp2(${p[0]},${p[1]},${p[2]}, ${p[3]},${p[4]},${p[5]})`; } },
  { name: '圆周角', re: new RegExp(`∠\\s*${PC}{3}\\s*(?:是|为)\\s*(?:⊙\\s*${PC}\\s*的\\s*)?圆周角`),
    make: (m, ctx) => {
      const p = letters(m[0]);
      if (!ctx.circle) return { warn: '圆周角要说清是哪个圆上的 —— 题面里补一句「⊙O」' };
      return `inscribed_ang(${p[1]}, ${p[0]}, ${p[2]}, ${ctx.circle})`;
    } },
  { name: '圆心角', re: new RegExp(`∠\\s*${PC}{3}\\s*(?:是|为)\\s*圆心角`),
    make: (m) => { const p = letters(m[0]); return `central_ang(${p[0]}, ${p[2]}, ${p[1]})`; } },
  { name: '等弧', re: new RegExp(`弧\\s*${PC}{2}\\s*[=＝]\\s*弧\\s*${PC}{2}`),
    make: (m, ctx) => {
      const p = letters(m[0]);
      if (!ctx.circle) return { warn: '等弧要说清是哪个圆上的 —— 题面里补一句「⊙O」' };
      return `arc_eq(${p[0]},${p[1]}, ${p[2]},${p[3]}, ${ctx.circle})`;
    } },
  { name: '切线', re: new RegExp(`${SEG}\\s*切\\s*⊙\\s*(${PC})\\s*于\\s*(?:点)?(${PC})`),
    make: (m) => `tangent_at(${m[1]}${m[2]}, ${m[3]}, ${m[4]})` },
  { name: '相交', re: new RegExp(`${SEG}\\s*(?:与|和)\\s*${SEG}\\s*相交\\s*于\\s*(?:点)?(${PC})`),
    make: (m) => `intersect(${m[5]}, ${m[1]}${m[2]}, ${m[3]}${m[4]})` },
];

/**
 * 把「求证 XXX」翻成目标谓词。
 *
 * 线段相等这一条特殊：目标不能是 sq(A,B,?v) —— 那只能证「AB 有个长度」，
 * 证不出「等于 CD」。必须落到符号上：
 *   两边都已有符号且相同 → 目标就是那一条 sq，多半已在事实里，直接成立
 *   只有一边有符号          → 目标 = 另一边绑这个符号
 *   两边都没符号            → 设左边 = 新符号 Lk，把它塞进事实，目标 = 右边绑 Lk
 * 第三种是「令 AB = x，证 CD = x」，逻辑上是换元，不是假设结论。
 */
function goalOf(text, sym, ctxSrc) {
  const src = String(text);

  const eq = new RegExp(`${SEG}\\s*[=＝]\\s*${SEG}`).exec(src);
  if (eq && !/∠|△|四边形/.test(src)) {
    const l = eq[1] + eq[2], r = eq[3] + eq[4];
    const lL = sym.peek(l), rL = sym.peek(r);
    if (lL && rL) {
      if (lL === rL) return { goal: `sq(${l[0]},${l[1]},${lL})`, note: '两边已绑同一符号，直接是事实' };
      return { error: `符号冲突：${l} 绑 ${lL}，${r} 绑 ${rL}，题面自相矛盾` };
    }
    if (lL) return { goal: `sq(${r[0]},${r[1]},${lL})`, note: `证 ${r} = ${lL}` };
    if (rL) return { goal: `sq(${l[0]},${l[1]},${rL})`, note: `证 ${l} = ${rL}` };
    const L = sym.of(l);
    return { goal: `sq(${r[0]},${r[1]},${L})`, setup: `sq(${l[0]},${l[1]},${L})`, note: `设 ${l} = ${L}，证 ${r} = ${L}` };
  }

  // 目标里也可能带圆心（圆周角、等弧），上下文从整道题里扫 ——
  //   圆心一般写在条件里（「在⊙O中」），不会重复写在求证里。
  const ctx = scanCtx(ctxSrc || src);
  for (const rule of GOAL_RULES) {
    if (!rule.re.test(src)) continue;
    const g = rule.make(rule.re.exec(src), ctx);
    if (typeof g === 'string') return { goal: g };
    return { error: g.warn || `认不出要求证什么：${src}` };
  }
  return { error: `认不出要求证什么：${src}` };
}

/* ══════════════════════════════════════════════════════════════
   第四部分：对外
   ══════════════════════════════════════════════════════════════ */

/**
 * 题面 → { facts, goal, notes }。
 *
 * 题面格式约定：用「，」「,」「;」「。」分隔条件，「求证」后面是目标。
 * 不写「已知」也认 —— 「已知」两个字对切词没有影响。
 */
export function parsePlane(text) {
  const s = String(text);
  const gi = s.search(/求证|证明|试证/);
  const givenPart = gi >= 0 ? s.slice(0, gi) : s;
  const goalPart = gi >= 0 ? s.slice(gi).replace(/^求证|^证明|^试证/, '') : '';

  const { atoms } = tokenize(givenPart);
  const { facts, notes, sym } = symbolize(atoms);

  if (!goalPart.trim()) return { facts, goal: null, notes: [...notes, '题面里没有「求证」'] };

  const g = goalOf(goalPart, sym, s);
  if (g.error) return { facts, goal: null, notes: [...notes, g.error] };

  const allFacts = g.setup ? [...facts, g.setup] : facts;
  if (g.note) notes.push(g.note);
  return { facts: allFacts, goal: g.goal, notes };
}

/**
 * 跑一道平面几何证明题。
 *
 * 连不出来就是连不出来 —— 不回落硬编码，不猜。
 * 连不出来说明知识网络缺东西，该补的是数据，不是这里。
 */
export function provePlane(text, sememes, opts = {}) {
  const parsed = parsePlane(text);
  if (!parsed.goal) {
    return { ok: false, stage: 'parse', ...parsed, reason: parsed.notes.join('；') };
  }

  const laws = lawsFrom(sememes, ['plane_']);
  const res = prove(parsed.goal, parsed.facts, laws, {
    sememes,
    maxDepth: opts.maxDepth ?? 6,
    pointOrder: PLANE_ORDER,
    buildFns: PLANE_BUILD_FNS,
    ...opts,
  });

  return {
    ok: res.ok,
    stage: res.ok ? 'proved' : 'search',
    facts: parsed.facts,
    goal: parsed.goal,
    notes: parsed.notes,
    steps: res.steps || null,
    nodes: res.nodes,
    reason: res.ok ? null : res.reason,
    text: res.ok ? renderProof(res) : null,
  };
}
