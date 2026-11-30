/**
 * bio/bio_calc.mjs —— 生物义原层的计算出口（唯一）
 *
 * 主人 11-25 定：**数学是唯一计算层**，其他学科不许自己算浮点数。
 *   原话：「解题都不需要算尽的而是取表示精确，小数反而是不够精确落地的时候才算的」
 *
 * 所以生物里的计算——叶圆片称重、蒸腾占比、发芽率、净积累量、树林吸收量——
 * 一律先写成表达式，交给数学层求值：
 *   · bioCalc  走 evalExprExact，能化简就化简，化简不了保留精确形式（分数、根式）
 *   · bioNum   走 evalExpr，只有必须比较大小/排序时才用
 *
 * solver 层不许再出现裸的 `a * b / c` 这类算式，一律写表达式字符串。
 */

import { evalExprExact, evalExpr } from '../sememe_calc.js';
import { vStr } from '../exact_value.js';

/** 把数字或精确串统一成字符串形式（evalExprExact 只吃字符串） */
function normEnv(env) {
  const e = {};
  for (const [k, v] of Object.entries(env || {})) {
    if (v === undefined || v === null) continue;
    e[k] = typeof v === 'number' ? String(v) : String(v);
  }
  return e;
}

/**
 * 精确求值。返回精确串：整数就给整数，除不尽给分数（如 3140/39），
 * 开不尽给根式（如 2*sqrt(2)）。
 */
export function bioCalc(expr, env = {}) {
  return vStr(evalExprExact(expr, normEnv(env)));
}

/** 浮点求值。只在必须比较大小、排序、判阈值时用；展示仍用 bioCalc。 */
export function bioNum(expr, env = {}) {
  return evalExpr(expr, normEnv(env));
}

/** 精确串 → 浮点。用于「先算精确结果，再判大小」的场景。 */
export function toNum(exactStr) {
  const s = String(exactStr).trim();
  const m = s.match(/^(-?\d+)\/(\d+)$/);
  if (m) return Number(m[1]) / Number(m[2]);
  const n = Number(s);
  return Number.isFinite(n) ? n : NaN;
}
