/** 平面坐标板块：题面直接给坐标的题。
 *
 *  为什么单独一个板块而不是塞进 school_plane.js：
 *    school_plane.js 认的是「等腰三角形」「圆的半径」这类**性质词**，
 *    它手里没有坐标，也不会算距离平方。坐标题走的是另一条路 ——
 *    从坐标出发，用 build 把数值算出来，再把数值贴回谓词。
 *    两条路的输入形态就不一样，混在一个文件里会互相干扰判据。
 *
 *  这一版只做「题面直接给坐标」（`A(0,0)`）。
 *    「建系」—— 从几何条件造坐标系（以 A 为原点、AB 为 x 轴）—— 还没做。
 *    那是 build 的第二种用途：不是算变量，是**换表示**。现在 47 条 build
 *    里全是「造新对象」，一条换表示的都没有。
 *
 *  坐标值一律转成根式域认的写法：
 *    `1.5` → `3/2`（decToFrac，在 build_fns 里）
 *    `√3`  → `sqrt(3)`（parseR 不认 `√`，只认 `sqrt(...)`）
 *    这两个转换看着琐碎，但少一个就是静默失效：build 返回 null，
 *    forwardOnce 判 ok=false 跳过，不报错、不出结论，看起来像「这题不会」。
 */

import fs from 'fs';
import { derive, explain } from './derive.js';
import { lawsFrom } from './prove.js';
import { attachBuildFns, mergeFns } from './build_check.js';
import { setSememes as setInferSememes } from './sememe_infer.js';
import { COMMON_BUILD_FNS } from './build_fns.js';
import { INFER_FNS } from './sememe_infer.js';
import { parseR, rStr, rMul, rDiv, rat } from './school_trig.js';

const SEM = new URL('./core/sememes.json', import.meta.url);

// ── 数值写法 ──
// 一个坐标分量能长什么样：整数、小数、分数、√n、sqrt(n)，都可带负号。
// 注意 `sqrt(3)/2` 这种：根号后面还跟着分母。漏了这段，`C(0.5,sqrt(3)/2)`
//   整条正则匹配不上 —— 不是解析出错，是那个点**根本没被抽出来**，
//   于是「认出 2 个坐标点」而不是 3 个，报的错还像是「条件不够」。
//   实测：等边三角形第三点 C(0.5, sqrt(3)/2) 求 60° 角，就是这么断的。
const NUM = String.raw`-?(?:\d+(?:\.\d+)?(?:\/\d+)?|√\d+(?:\/\d+)?|sqrt\(\d+\)(?:\/\d+)?)`;
const PT_RE = new RegExp(
  String.raw`([A-Z][A-Z0-9]{0,2})\s*[（(]\s*(${NUM})\s*[,，]\s*(${NUM})\s*[)）]`,
  'g'
);

/** 坐标分量 → 根式域认的串。 */
function normNum(s) {
  const t = String(s).trim();
  // √3 → sqrt(3)、√3/2 → sqrt(3)/2
  const m = /^√(\d+)(?:\/(\d+))?$/.exec(t);
  if (m) return m[2] ? `sqrt(${m[1]})/${m[2]}` : `sqrt(${m[1]})`;
  // sqrt(n)/m 原样留着 —— parseR 认这个写法，转了反而多一层。
  //
  // 小数**不能**在这里转分数。
  //   试过：转成 1/2 之后 coord_dist_sq 的 calc 拿到的是字符串 '1/2'，
  //   sememe_infer 的 toNum 走 Number('1/2') = NaN，整条算不出。
  //   事实集里必须留 0.5 让 calc 能算，分数是**印答案时**的事 ——
  //   见 sayFrac。这是「算用小数、印用分数」两条路，混在一起两头都不对。
  return t;
}

/** 抽坐标。返回 `{ pts: [{name,x,y}], facts: string[] }`。
 *
 *  为什么要求「至少两个点」：一个 `B(3,4)` 可能是二项分布 B(n,p)，
 *    也可能是一个孤零零的坐标，后者什么都算不了。两个点才算坐标题。
 */
export function parseCoords(raw) {
  const pts = [];
  const seen = new Set();
  for (const m of String(raw).matchAll(PT_RE)) {
    const name = m[1];
    if (seen.has(name)) continue;   // 同一个点写两遍，取第一次
    seen.add(name);
    pts.push({ name, x: normNum(m[2]), y: normNum(m[3]) });
  }
  return { pts, facts: coordFacts(pts) };
}

/** 点表 → 坐标事实。抽成函数是因为建系那条路也要用 ——
 *  第一版 buildCoords 只返回 pts 没返回 facts，tryCoord 拿着 undefined 去跑 derive，
 *  连「求 C 的坐标」这种第 0 轮就该匹配上的都报「推不出来」。
 *  症状是「认出 4 个坐标点，但推不出来」，看着像推理断了，实际是事实集是空的。 */
function coordFacts(pts) {
  return pts.map(p => `coord(${p.name}, ${p.x}, ${p.y})`);
}

// ── 建系：从图形条件造坐标 ──
//
//  和 parseCoords 的区别是方向：那个是「题面已经给了坐标」，这个是「题面只给了图形」。
//  前者是读，后者是造。
//
//  为什么放在这里而不写成义原：
//    义原是「已知坐标推几何」，建系是「已知几何造坐标」，方向相反。
//    更要紧的是 —— 义原的 concludes 是模板，`coord(?p, ?a, ?b)` 里的坐标值
//    必须是变量、靠 build 填；而建系算出来的常常是**常量**（正方形边长 2 →
//    A 就是 (0,0)），build 填不进去。硬写就只能一条法则钉死一个数字，
//    边长一变就得再加一条，那不是知识，是查表。
//
//  也不写成「通用投影计算」（点 P 到两条轴的有向距离）：
//    那需要知道每个点相对轴的几何位置，而题面给的是「正方形 ABCD」这种
//    整体描述 —— 得先认形状、再按形状的顶点关系摆位。认出形状是题面解析，
//    不是推理，放这里正合适。

/** 顶点序列重排：给定原点 O 和 x 轴正方向上的相邻顶点 N，返回从 O 起的绕行序列。
 *
 *  「相邻」和「方向」两件事都要对：N 不是 O 的邻居 → 这条 x 轴不成立；
 *  N 是 O 的**上一个**顶点 → 那是顺时针建系，把序列反过来同样成立
 *  （数学上等价，只是 y 轴指向另一侧，正方形/矩形/等边三角形都对称，结果一样）。
 */
function ringFrom(verts, O, N) {
  const i = verts.indexOf(O);
  if (i < 0) return null;
  const n = verts.length;
  if (verts[(i + 1) % n] === N) {
    return verts.slice(i).concat(verts.slice(0, i));
  }
  if (verts[(i - 1 + n) % n] === N) {
    const rev = verts.slice().reverse();
    const j = rev.indexOf(O);
    return rev.slice(j).concat(rev.slice(0, j));
  }
  return null;
}

/** 根式域的乘除，返回规范串。边长可能是小数，先交给 parseR（它认分数，不认小数）。 */
const rMulS = (a, b) => {
  const A = parseR(a), B = parseR(b);
  if (!A || !B) return null;
  const r = rMul(A, B);
  return r ? rStr(r) : null;
};
const rDivS = (a, b) => {
  const A = parseR(a), B = parseR(b);
  if (!A || !B) return null;
  const r = rDiv(A, B);
  return r ? rStr(r) : null;
};
const rHalf = a => rDivS(a, '2');

/** 边长参数：`边长 2`、`边长为2`、`AB=2`。 */
function grabNum(q, ...pats) {
  for (const re of pats) {
    const m = re.exec(q);
    if (m) return m[1];
  }
  return null;
}

/**
 * 建系。认不出图形返回 null（不是错，只是这题不该走坐标）。
 * 认出图形但缺参数，返回 `{ err }` —— 说清缺什么，比一句「算不出来」有用。
 */
export function buildCoords(raw) {
  const q = String(raw);

  // 立体题不走平面建系。判据看题面有没有立体词 —— 和 tryCoord 里那条同源。
  if (/正方体|长方体|棱锥|棱柱|棱台|侧棱|底面|二面角/.test(q)) return null;

  // 原点与 x 轴：题面明说就听题面的，没说就按「第一个点为原点、第一条边为 x 轴」。
  const om = /以\s*([A-Z])\s*为\s*原点/.exec(q);
  const xm = /([A-Z])([A-Z])\s*(?:所在直线)?\s*为\s*[xX]\s*轴/.exec(q);
  const oName = om ? om[1] : null;
  const xPair = xm ? [xm[1], xm[2]] : null;

  // ── 正方形 ──
  const sqm = /正方形\s*([A-Z])\s*([A-Z])\s*([A-Z])\s*([A-Z])/.exec(q);
  if (sqm) {
    const verts = [sqm[1], sqm[2], sqm[3], sqm[4]];
    const a = grabNum(q, /边长\s*(?:为|=|是)?\s*(\d+(?:\.\d+)?)/, /边长为?\s*(\d+(?:\.\d+)?)/);
    if (!a) return { err: `认出正方形 ${verts.join('')}，但没给边长 —— 坐标要有个尺度才定得下来` };
    const O = oName || verts[0];
    const N = xPair ? xPair[1] : (O === verts[0] ? verts[1] : verts[(verts.indexOf(O) + 1) % 4]);
    const ring = ringFrom(verts, O, N);
    if (!ring) {
      return { err: `「以 ${O} 为原点、${O}${N} 为 x 轴」摆不出正方形 ${verts.join('')} —— ${N} 不是 ${O} 的相邻顶点` };
    }
    const pts = [
      { name: ring[0], x: '0', y: '0' },
      { name: ring[1], x: a, y: '0' },
      { name: ring[2], x: a, y: a },
      { name: ring[3], x: '0', y: a },
    ];
    return { pts, how: `正方形 ${verts.join('')}，边长 ${a}，以 ${O} 为原点、${O}${N} 为 x 轴` };
  }

  // ── 矩形 ──
  const rcm = /矩形\s*([A-Z])\s*([A-Z])\s*([A-Z])\s*([A-Z])/.exec(q);
  if (rcm) {
    const verts = [rcm[1], rcm[2], rcm[3], rcm[4]];
    // 两条边：优先 AB / AD 这种显式写法，其次「长 a 宽 b」。
    let w = grabNum(q, new RegExp(`${verts[0]}${verts[1]}\\s*=\\s*(\\d+(?:\\.\\d+)?)`));
    let h = grabNum(q, new RegExp(`${verts[0]}${verts[3]}\\s*=\\s*(\\d+(?:\\.\\d+)?)`));
    if (!w || !h) {
      const lw = grabNum(q, /长\s*(?:为|=|是)?\s*(\d+(?:\.\d+)?)/);
      const wd = grabNum(q, /宽\s*(?:为|=|是)?\s*(\d+(?:\.\d+)?)/);
      if (lw && wd) { w = w || lw; h = h || wd; }
    }
    if (!w || !h) {
      return { err: `认出矩形 ${verts.join('')}，但两条边没给全 —— 长宽都要有，少一个坐标就定不下来` };
    }
    const O = oName || verts[0];
    const N = xPair ? xPair[1] : (O === verts[0] ? verts[1] : verts[(verts.indexOf(O) + 1) % 4]);
    const ring = ringFrom(verts, O, N);
    if (!ring) {
      return { err: `「以 ${O} 为原点、${O}${N} 为 x 轴」摆不出矩形 ${verts.join('')} —— ${N} 不是 ${O} 的相邻顶点` };
    }
    const pts = [
      { name: ring[0], x: '0', y: '0' },
      { name: ring[1], x: w, y: '0' },
      { name: ring[2], x: w, y: h },
      { name: ring[3], x: '0', y: h },
    ];
    return { pts, how: `矩形 ${verts.join('')}，${verts[0]}${verts[1]}=${w}、${verts[0]}${verts[3]}=${h}，以 ${O} 为原点、${O}${N} 为 x 轴` };
  }

  // ── 等边三角形 ──
  const eqm = /等边三角形\s*([A-Z])\s*([A-Z])\s*([A-Z])/.exec(q);
  if (eqm) {
    const verts = [eqm[1], eqm[2], eqm[3]];
    const a = grabNum(q, /边长\s*(?:为|=|是)?\s*(\d+(?:\.\d+)?)/, /边长为?\s*(\d+(?:\.\d+)?)/);
    if (!a) return { err: `认出等边三角形 ${verts.join('')}，但没给边长` };
    const O = oName || verts[0];
    const N = xPair ? xPair[1] : (O === verts[0] ? verts[1] : verts[(verts.indexOf(O) + 1) % 3]);
    const ring = ringFrom(verts, O, N);
    if (!ring) return { err: `「以 ${O} 为原点、${O}${N} 为 x 轴」摆不出三角形 ${verts.join('')}` };
    // 高 = a·√3/2。走根式域，边长 2 时出来就是 sqrt(3)，不是 1.7320508075688772。
    const hx = rHalf(a);
    const hy = rMulS(rHalf(a), 'sqrt(3)');
    if (!hx || !hy) return { err: `等边三角形边长 ${a} 转不成根式，算不出高` };
    const pts = [
      { name: ring[0], x: '0', y: '0' },
      { name: ring[1], x: a, y: '0' },
      { name: ring[2], x: hx, y: hy },
    ];
    return { pts, how: `等边三角形 ${verts.join('')}，边长 ${a}，以 ${O} 为原点、${O}${N} 为 x 轴` };
  }

  return null;
}

// ── 目标抽取 ──
// 顺序有讲究：面积要排在长度前面，因为「求三角形ABC的面积」里也含 ABC 三个字母，
// 长度那条如果先跑，可能把 ABC 当成某个两点名。
const GOALS = [
  // 求某点的坐标。建系题最常见的问法，而且是**不需要推理**的一步 ——
  //   坐标已经在事实里了，derive 第 0 轮直接匹配上。
  //   放在最前是因为它最短最明确，「求 C 的坐标」不该被任何别的规则截胡。
  { re: /求\s*(?:点\s*)?([A-Z])\s*(?:的)?\s*坐标/, goal: m => `coord(${m[1]},?x,?y)` },
  // 三角形面积
  { re: /(?:三角形|△)\s*([A-Z])\s*([A-Z])\s*([A-Z])\s*(?:的)?面积/, goal: m => `area(${m[1]},${m[2]},${m[3]},?v)` },
  // 角：∠BAC / 角BAC，顶点在中间
  { re: /[∠角]\s*([A-Z])\s*([A-Z])\s*([A-Z])/, goal: m => `ang(${m[1]},${m[2]},${m[3]},?v)` },
  // 平行：AB∥CD
  { re: /([A-Z][A-Z0-9]?)\s*(?:∥|\/\/|平行于|平行)\s*([A-Z][A-Z0-9]?)/, goal: m => `para_ll(${m[1]},${m[2]})` },
  // 垂直：AB⊥CD
  { re: /([A-Z][A-Z0-9]?)\s*(?:⊥|垂直于|垂直)\s*([A-Z][A-Z0-9]?)/, goal: m => `perp_ll(${m[1]},${m[2]})` },
  // 三点共线
  { re: /([A-Z])\s*[、,，]\s*([A-Z])\s*[、,，]\s*([A-Z])\s*(?:三点)?共线/, goal: m => `collinear(${m[1]},${m[2]},${m[3]})` },
  // 两点距离：求AB的长 / 求AB长度 / 求线段AB
  { re: /(?:求|计算)\s*(?:线段)?\s*([A-Z][A-Z0-9]?)\s*(?:的)?\s*(?:长度|长|长是多少)/, goal: m => `len(${m[1]},?v)` },
  // 兜底：求AB（两字母，不带单位）
  { re: /(?:求|计算)\s*([A-Z])\s*([A-Z])\s*(?:的)?\s*(?:长度|长)/, goal: m => `len(${m[1]},${m[2]},?v)` },
];

/** 从题面认目标。认不出返回 null（不是错，只是这题不是这几类）。 */
export function parseGoal(raw) {
  const t = String(raw);
  for (const g of GOALS) {
    const m = g.re.exec(t);
    if (m) {
      // `len(AB,?v)` 那条把 `AB` 当一个整体传进去，需要拆成两个点。
      //   拆不出来就跳过这条 —— 宁可不认，也不能认错。
      let goal;
      try { goal = g.goal(m); } catch { continue; }
      const m2 = /^len\(([A-Z][A-Z0-9]?),/.exec(goal);
      if (m2 && m2[1].length === 2) {
        goal = `len(${m2[1][0]},${m2[1][1]},?v)`;
      }
      /* para_ll / perp_ll 的参数也是线段名 —— AB 要拆成 line(A,B)。
       *
       *   事实层统一写 line(A,B)（canonArg 会把 AB 收成这个），
       *   而这里 goal 写的是 para_ll(AB,CD)，matchGoal 是纯字符串比对，
       *   对不上就报「推不出来」—— 知识在、结论在、就是名字不一样。
       *   「求证 AB∥CD」「AB⊥BC」这一类全栽在这里。
       *   和 len 那条是同一个病，只是当时只补了 len。
       */
      const m3 = /^(para_ll|perp_ll)\(([^()]*)\)$/.exec(goal);
      if (m3) {
        const seg = (t) => {
          const v = t.trim();
          if (/^line\(/.test(v)) return v;
          // 两个点，每个是「大写字母 + 可选数字」：AB、A1B、A1B1。
          //   不能用 v[0]/v.slice(1) 拆 —— A1B 会拆成 A 和 1B。
          const vs = v.match(/[A-Z][0-9]*/g);
          if (vs && vs.length === 2 && vs.join('') === v) return `line(${vs[0]},${vs[1]})`;
          return v;
        };
        const parts = m3[2].split(',');
        if (parts.length === 2) goal = `${m3[1]}(${seg(parts[0])}, ${seg(parts[1])})`;
      }
      return { goal, matched: m[0] };
    }
  }
  return null;
}

// ── 法则表 ──
let LAWS = null;

/** 装载坐标题要用的法则。
 *
 *  为什么要逐条 attachBuildFns 而不是整批：
 *    全库 3878 条义原里有立体专用的 build（line_of 用立体点序 A1B），
 *    那些函数在立体域注册，这里没有。整批校验会当场炸掉整条装载。
 *    逐条试、缺函数的跳过，坐标题本来也用不上它们。
 *
 *  但 `coord_` 前缀的**不许**跳过 —— 那是这个板块的立身之本，
 *    它的 build 挂不上就必须炸，不能静默变成「这题不会」。
 */
function loadCoordLaws() {
  if (LAWS) return LAWS;
  const J = JSON.parse(fs.readFileSync(SEM, 'utf8'));
  /* 必须先把义原库交给 sememe_infer —— 它的 calc 构造函数靠 for_calc 反查义原。
   *
   *   漏这一步的后果不是报错，是**整片静默失效**：
   *   `calc` 查不到 id 就抛，refute.js 的 try/catch 把异常吃掉当「算不出」，
   *   于是所有用 calc(...) 的 build 全部跳过。
   *   coord_dist_sq 的 build 就是 calc(coord_dist_sq, ?x1, ?y1, ?x2, ?y2) ——
   *   结果「求 AB 的长」这类题全线推不出来，而 attachBuildFns 只查函数名 calc
   *   在不在表里（在，INFER_FNS 有），查不出这个问题。
   *   closure.js:100 和 loader.js:1712 都设了，只有这个板块漏了。
   *   实测 _t_coord3 从 16/25 回到 25/25。
   */
  setInferSememes(J);
  /* 只收坐标板块自己要用的法则 —— coord_ 那 9 条，加一条 sq_len 把平方折成长度。
   *
   *   以前这里收的是 lawsFrom(J.entries, [])，全库 189 条。
   *   当时 calc 还没接上，用 calc 的法则全被 catch 掉、什么都不产，
   *   所以看着没毛病。setInferSememes 一接上，立体几何那 25 条以 sq 为前提的
   *   法则开始真的推了：坐标给 4 个点 → 6 条 sq → 这 25 条链式组合，
   *   一轮 398、二轮 2274、三轮 6557 条，第 4 轮就跑不完。
   *   「求证 AB∥CD」这种一步就完的题，卡在 12 轮前向链上。
   *
   *   这不是 cap 能救的 —— cap 截断只影响某一步的绑定数，而这里是每轮
   *   真的多出几千条新事实，下一轮要在更大的集合上重新枚举。
   *   正确的做法是别把不相干的法则放进来：坐标题不需要立体几何。
   */
  const all = lawsFrom(J.entries, []).filter(
    l => /^coord_/.test(l.key) || l.key === 'sq_len|边长平方求长度'
  );
  const fns = mergeFns(COMMON_BUILD_FNS, INFER_FNS);
  const out = [];
  for (const l of all) {
    try {
      out.push(attachBuildFns([l], fns, 'school_coord')[0]);
    } catch (e) {
      if (/^coord_/.test(l.key)) {
        throw new Error(`坐标义原「${l.zh}」的 build 挂不上：${e.message}`);
      }
    }
  }
  LAWS = out;
  return LAWS;
}

/** 整数的平方根化成最简根式：8 → 2sqrt(2)，50 → 5sqrt(2)，4 → 2。
 *
 *  为什么不直接用 rStr(parseR('sqrt(8)'))：它只做运算，不做**开方化简** ——
 *  实测 sqrt(8) 原样返回 sqrt(8)。而卷面上写的是 2√2。
 */
function radicalOf(n) {
  let a = 1, b = Number(n);
  for (let i = 2; i * i <= b; i++) {
    while (b % (i * i) === 0) { b /= i * i; a *= i; }
  }
  if (b === 1) return String(a);
  return a === 1 ? `sqrt(${b})` : `${a}sqrt(${b})`;
}

/** 长度印根式：从 sq_len 的前提 sq(?p,?q,?s) 反推。
 *
 *  为什么需要这一步：sq_len 的 build 是 sqrt_of，走浮点 ——
 *  正方形对角线 2√2 会被算成 2.828427125 进事实集。
 *  那不是算错，是**印法丢了**：长度这个量本来是根式，中途过了一次浮点。
 *
 *  为什么不在 sq_len 里改：它被立体域共用，改那里影响面太大。
 *  而这里能拿到 proofMap —— 谁推的、用哪条前提，都记着。
 *  能从 sq 反推就反推，反推不出才印小数（比如三边给的是 3、4、5，
 *  勾股定理直接给整数 5，走不到这条）。
 */
function lenRadical(res, fact) {
  const pf = res.proofMap.get(fact);
  if (!pf) return null;
  for (const p of pf.premises || []) {
    const m = /^sq\(([^,]+),\s*([^,]+),\s*([^)]+)\)$/.exec(String(p).trim());
    if (!m) continue;
    const v = m[3].trim();
    if (/^\d+$/.test(v)) return radicalOf(v);
  }
  return null;
}

/** 印长度/面积：小数折成分数。
 *
 *  为什么不在事实集里就存分数：calc 那边 toNum 走 Number()，
 *  '1/2' 转不了，整条算不出。所以算的时候用 0.5，印的时候折回 1/2。
 *
 *  只对有限小数折 —— 0.5 → 1/2、0.25 → 1/4。
 *  无限小数（角度那种 18.434948...）原样交给 sayNum，
 *  硬折成连分数只会印出一串没意义的数字。
 */
function sayFrac(v) {
  if (v == null) return '?';
  const s = String(v);
  if (/^-?\d+\/\d+$/.test(s)) return s;
  const d = /^(-?)(\d+)\.(\d+)$/.exec(s);
  if (!d || d[3].length > 9) return sayNum(v);
  const den = Math.pow(10, d[3].length);
  let num = Number(d[2] + d[3]);
  if (d[1] === '-') num = -num;
  let a = Math.abs(num), b = den;
  while (b) { const r = a % b; a = b; b = r; }
  const g = a || 1;
  const n2 = num / g, d2 = den / g;
  return d2 === 1 ? String(n2) : `${n2}/${d2}`;
}

/** 印答案。长度给小数也保留根式 —— 5 印 5，√13 印 √13。 */
function sayNum(v) {
  if (v == null) return '?';
  const s = String(v);
  if (/^\d+$/.test(s)) return s;
  const n = Number(s);
  if (Number.isFinite(n)) {
    // 整数就别印小数点了：5.000000000000001 → 5
    const r = Math.round(n * 1e9) / 1e9;
    return String(r);
  }
  return s;
}

/**
 * 坐标板块主入口。认不出坐标题返回 null。
 */
export function tryCoord(raw) {
  const q = String(raw).trim();

  // 两条路进来：题面已经给了坐标，或者题面只给了图形、要自己建系。
  //   先试前者 —— 显式坐标最可靠，能抽到就不该去猜图形。
  let pts = [], facts = [], how = '', fromExplicit = false;
  const explicit = parseCoords(q);
  if (explicit.pts.length >= 2) {
    pts = explicit.pts; facts = explicit.facts; how = '题面直接给了坐标';
    fromExplicit = true;
  } else {
    const built = buildCoords(q);
    if (!built) return null;          // 既没坐标也没图形 —— 不是坐标题
    if (built.err) {
      // 认出图形但缺参数。这是**能力内的缺口**，要报出来，不能装看不见。
      return {
        input: q, task: '坐标', sector: 'coord', ok: false,
        reason: `认出是建系题，但 ${built.err}`,
      };
    }
    pts = built.pts; facts = coordFacts(built.pts); how = built.how;
  }
  if (pts.length < 2) return null;

  const g = parseGoal(q);
  if (!g) {
    // 建系出来的坐标，认不出目标就交回下游。
    //   题面可能本来就是平面几何的题，只是恰好提到「正方形 ABCD」——
    //   「正方形 ABCD 的边长为 2，求它的面积」不该被坐标板块挡在门口
    //   报一句「没认出要求什么」。下游的平面几何板块能答。
    //   显式坐标不一样：题面都写 A(0,0) 了，那就是坐标题，
    //   认不出问法要明说 —— 否则用户不知道系统到底看见没看见那些坐标。
    if (!fromExplicit) return null;
    return {
      input: q, task: '坐标', sector: 'coord', ok: false,
      reason: `认出 ${pts.length} 个坐标点（${how}），但没认出要求什么 —— 现在会求距离、面积、角、某点坐标，也会判平行、垂直、共线`,
    };
  }

  // 立体题的 A1 这种点会和平面点混在一起。判据不看点名，看题面有没有立体词 ——
  //   坐标板块只处理平面，立体建系另有路。
  if (/正方体|长方体|棱锥|棱柱|棱台|侧棱|底面|二面角/.test(q)) return null;

  const laws = loadCoordLaws();
  const res = derive(facts, laws, { goal: g.goal, rounds: 12 });

  if (!res.ok) {
    return {
      input: q, task: '坐标', sector: 'coord', ok: false,
      reason: `认出 ${pts.length} 个坐标点、要求「${g.matched}」，但推不出来`,
    };
  }

  const bind = res.hit.bind;
  const v = bind.v;
  const chain = explain(res, facts);

  // 印法按谓词分。角度带 °，面积和长度不带单位（卷面通常也不带）。
  let text;
  if (res.hit.pred === 'coord') {
    // 坐标是**一对**值，不是单个。bind 里存的是 x 和 y 两个键。
    text = `${g.matched}：(${sayNum(bind.x)}, ${sayNum(bind.y)})`;
  } else if (res.hit.pred === 'ang') {
    text = `${g.matched}：${sayNum(v)}°`;
  } else if (res.hit.pred === 'area') {
    text = `${g.matched}：${sayFrac(v)}`;
  } else if (res.hit.pred === 'len') {
    text = `${g.matched}：${lenRadical(res, res.hit.fact) || sayFrac(v)}`;
  } else if (res.hit.pred === 'para_ll') {
    // 文案跟着法则走，不跟着旧版本走 —— 这两条从斜率改成坐标之后，
    //   还印「斜率相等」就是在骗人：竖直线根本没有斜率，而它照样成立。
    text = `${g.matched}：成立（两条线的方向向量共线）`;
  } else if (res.hit.pred === 'perp_ll') {
    text = `${g.matched}：成立（两条线的方向向量点积为 0）`;
  } else if (res.hit.pred === 'collinear') {
    text = `${g.matched}：成立（三点共线）`;
  } else {
    text = `${g.matched}：${sayNum(v)}`;
  }

  return {
    input: q, task: '坐标', sector: 'coord', ok: true, kind: '坐标',
    value: v, text,
    facts, goal: g.goal, hit: res.hit.fact,
    how, rounds: res.rounds,
    // 推导链：从已知坐标到答案，中间经过了哪几条义原。
    //   不是装饰 —— 用户看不出 5 是怎么来的时，这条链子就是「凭什么」。
    chain: chain.map(c => ({ fact: c.fact, law: c.law, depth: c.depth })),
  };
}
