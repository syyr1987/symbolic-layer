/**
 * 曲面体的事实层 —— 从 SH.surface 生成初始事实。
 *
 * 为什么不能复用 structureFacts：
 *   那一整套是从「顶点 + 棱」长出来的：in / not_in / meet / perp_lp / len / tri，
 *   全部以「点连成线、线落在面上」为骨架。曲面体没有棱，也没有平面面 ——
 *   球连一个顶点都没有。拿它去跑 structureFacts，只会得到 0 条事实，
 *   然后闭包空转、judge 一律说「不知道」。
 *
 *   上一轮就是这么个状态：SHAPES 里加了五个曲面体，toScene 画得出来，
 *   但 solidFacts 返回空数组，面板上「事实 0 / 闭包 0」。
 *   画得出、推不动 —— 那不是世界层，是贴图。
 *
 * 所以曲面体要自己的谓词：
 *   sphere(?O, ?R)                     球，球心 O、半径 R
 *   cone(?P, ?O, ?r, ?h)               圆锥，顶点 P、底心 O、底半径 r、高 h
 *   cyl(?O, ?O1, ?r, ?h)               圆柱
 *   frustum(?O, ?O1, ?r1, ?r2, ?h)     圆台
 *   rev(?A, ?B)                        旋转轴
 *
 *   参数里既有「点名」又有「数值」，和 len(A, B, 2) 是同一种形态 ——
 *   引擎的 unify 本来就吃这个，不用改推理机。
 *
 * 为什么半径、高都写具体数而不是变量：
 *   事实层记的是「这个图形是什么」，不是「这类图形的一般性质」。
 *   一般性质在义原里（solid_cone_slant 的 calc = sqrt(r²+h²)），
 *   事实层只负责说「这个圆锥 r=1、h=2」。两者分工，不混。
 */

import { SHAPES, COORDS, lenStrOf } from './solid_prove.js';
import { vsub, vlenSq } from './solid_exact.js';

/** 数值转字符串 —— 走精确层，不用 toFixed。1 就是 "1"，不是 "1.000"。 */
const num = x => String(x);

/**
 * 两点距离的精确串。和 structureFacts 里 len 那条路用同一个函数，
 * 保证「同一个距离在任何地方都是同一个写法」—— 字符串精确匹配的前提。
 */
function distStr(C, a, b) {
  if (!C[a] || !C[b]) return null;
  return lenStrOf(vlenSq(vsub(C[a], C[b])));
}

/** 这个图形有没有曲面描述。多面体返回 false。 */
export function isSurface(kind) {
  return !!(SHAPES[kind] && SHAPES[kind].surface);
}

/**
 * 曲面体的事实。不是曲面体返回 null —— 调用方据此决定走哪条路。
 *
 * 返回 null 而不是空数组，是为了让「没有曲面」和「有曲面但推不出事实」
 * 在代码里分得开。后者是真问题，前者不是。
 */
export function surfaceFacts(kind) {
  const SH = SHAPES[kind];
  if (!SH || !SH.surface) return null;
  const s = SH.surface;
  const C = COORDS[kind];
  const facts = [];

  switch (s.type) {
    case 'sphere': {
      /* 球只有一个有名点：球心。它不在球面上（在球内部），
         所以 on_sphere 事实这里给不出来 —— 球面上的点必须由题目指定。
         这不是缺漏，是球的定义决定的：球面上任意一点都等价，
         没有哪个点是「天然该有名字」的。 */
      facts.push(`sphere(${s.c}, ${num(s.r)})`);
      break;
    }

    case 'cone': {
      /* 高 = |PO|。轴垂直底面是圆锥定义的一部分，所以这个距离就是高，
         不需要另外验证垂直 —— 定义给的，不是要证的。 */
      const h = distStr(C, s.apex, s.base);
      if (h === null) throw new Error(`圆锥 ${kind} 缺 ${s.apex} 或 ${s.base} 的坐标`);
      facts.push(`cone(${s.apex}, ${s.base}, ${num(s.r)}, ${h})`);
      break;
    }

    case 'cylinder': {
      const h = distStr(C, s.a, s.b);
      if (h === null) throw new Error(`圆柱 ${kind} 缺 ${s.a} 或 ${s.b} 的坐标`);
      facts.push(`cyl(${s.a}, ${s.b}, ${num(s.r)}, ${h})`);
      break;
    }

    case 'frustum': {
      const h = distStr(C, s.a, s.b);
      if (h === null) throw new Error(`圆台 ${kind} 缺 ${s.a} 或 ${s.b} 的坐标`);
      facts.push(`frustum(${s.a}, ${s.b}, ${num(s.r1)}, ${num(s.r2)}, ${h})`);
      break;
    }

    case 'revolution': {
      const [A, B] = s.axis;
      facts.push(`rev(${A}, ${B})`);
      /* 母线拐点。profile 是 (r, z) 二维的：r 是到轴的距离，z 是沿轴的位置。
       *
       * 起名 G0..Gn —— 旋转体没有顶点，这些是**母线折线的拐点**。
       * 它们必须有名有姓，否则 orbit 那条法则无法指称「母线上这个点」。
       *
       * 为什么不塞进 SHAPES 的 points：
       *   G0 和轴端点 O 重合、G4 和 O1 重合。塞进去会让欧拉统计口径变乱
       *   （O 本来就不在面上，再加几个重合点，V 一涨，V−E+F 就不是 2 了）。
       *   它们只需要活在事实层，不需要活在几何层。 */
      s.profile.forEach(([r], i) => {
        facts.push(`gen_pt(G${i}, ${A}, ${B}, ${r})`);
      });
      break;
    }

    default:
      throw new Error(`不认识的曲面类型 ${s.type}`);
  }

  return facts;
}
