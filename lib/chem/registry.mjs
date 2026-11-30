/**
 * 化学结构算子注册表 —— 把 lib/chem 的能力接进义原库的 calc 通道
 *
 * ══ 为什么要有这一层 ══
 *   义原库（core/sememes.json）里的法则靠 calcLaw 执行。calcLaw 认四种算法：
 *   算术表达式、solve、sum、integral。前三种都是「算数」。
 *
 *   化学不算是数，是算结构：
 *     classifyMatter('NaCl')        → 由离子构成
 *     moleculeAtoms('CaCO3')        → {Ca:1, C:1, O:3}
 *     formulaFromValence(+5, -2)    → 'P2O5'
 *     solveBalance('Fe+O2→Fe3O4')   → 3, 2, 1
 *
 *   这些塞不进 evalExpr。所以义原的 def 写成
 *     { kind: 'struct', fn: 'classifyMatter', args: ['formula'] }
 *   函数本身由这里注册。义原仍然只声明「这一步用哪个函数、吃什么、吐什么」，
 *   算子表仍然不做判断 —— 判断「该不该用这条法则」是 premises 的事。
 *
 * ══ 环境从哪来 ══
 *   shells / masses / 化合价 是事实层，来自课本。这里读 data/chem_ctx.json
 *   （由 _build_chem_ctx.mjs 生成）。调用方也可以 configureChem() 换一套环境
 *   —— 测试要喂假课本时就这么干。
 */
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

import { registerStructFn } from '../../sememe_calc.js';
import {
  classifyMatter, moleculeAtoms, symbolMeaning, formulaFromValence,
} from './matter.mjs';
import {
  octetBoundFromShell, ionFromShell, formulaMicro,
} from './atom.mjs';
import { parseFormula, parseEquation, checkBalance, solveBalance } from './equation.mjs';
import { formulaFromName } from './naming.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));

let _ctx = null;

/** 换环境。不传就 lazy 读 data/chem_ctx.json。 */
export function configureChem(ctx) { _ctx = ctx; return _ctx; }

export function chemCtx() {
  if (_ctx) return _ctx;
  const p = path.join(HERE, 'data', 'chem_ctx.json');
  if (!fs.existsSync(p)) {
    throw new Error(`化学环境没建：${p} 不存在。先跑 node _build_chem_ctx.mjs（它从课本重建）`);
  }
  _ctx = JSON.parse(fs.readFileSync(p, 'utf8'));
  return _ctx;
}

/** 取一个元素的原子记录。查不到返回 null —— 不猜。 */
function atomRec(sym) {
  const c = chemCtx();
  return c.shells?.[sym] || null;
}

/* ══════════ 物质层 ══════════ */

function fnClassify(formula) { return classifyMatter(formula); }

function fnMoleculeAtoms(formula) { return moleculeAtoms(formula); }

function fnSymbolMeaning(sym) { return symbolMeaning(sym, { shells: chemCtx().shells }); }

function fnFormulaFromValence(posSym, posVal, negSym, negVal) {
  return formulaFromValence(
    { sym: posSym, valence: Number(posVal) },
    { sym: negSym, valence: Number(negVal) },
  );
}

/* ══════════ 原子层 ══════════ */

/** 质子数 = 核电荷数。原子层第一条义原的出口。 */
function fnProtonsOf(sym) {
  const r = atomRec(sym);
  if (!r) throw new Error(`「${sym}」没有质子数 —— 周期表里查不到，也不是合法元素符号`);
  return r.Z;
}

/** 核外电子数。原子不带电时等于质子数；给 charge 就算离子。 */
function fnElectronsOf(sym, charge = 0) {
  return fnProtonsOf(sym) - Number(charge);
}

/** 中子数 ≈ Ar − Z。电子质量约质子的 1/1836，忽略。 */
function fnNeutronsOf(sym) {
  const c = chemCtx();
  const r = atomRec(sym);
  const ar = c.masses?.[sym];
  if (!r) throw new Error(`「${sym}」没有质子数`);
  if (ar == null) throw new Error(`「${sym}」没有相对原子质量（附录Ⅱ 里查不到）`);
  return Math.round(ar) - r.Z;
}

/** 相对原子质量（附录Ⅱ 事实层）。 */
function fnAtomicMass(sym) {
  const m = chemCtx().masses?.[sym];
  if (m == null) throw new Error(`「${sym}」不在附录Ⅱ 相对原子质量表里`);
  return m;
}

/** 最外层电子数。没有电子层分布的（19 号以后）如实抛，不编。 */
function fnOuterElectrons(sym) {
  const r = atomRec(sym);
  if (!r) throw new Error(`「${sym}」没有原子结构数据`);
  if (r.layers == null) {
    throw new Error(`「${sym}」只有原子序数 Z=${r.Z}，课本图3-12 未给电子层分布（只画到 Ar）`);
  }
  return r.outer;
}

/** 化合价：**事实优先**。
 *
 * 原来这里顺序反了（R-C28，11-25 主人指出）：先走「最外层规则」，走不通才查表。
 *   等于把归纳出来的规律当首选、把课本印的事实当备胎，而且会把
 *   「八隅体端点」直接当化合价返回（`via:'law'`）——那就是反推。
 *
 * 正确顺序：
 *   ① 表4-2 印的 → 事实，直接用（via:'table'）
 *   ② 表里没有 → 「化合物各元素化合价代数和为 0」反推（via:'inferred'）
 *      这是**定义**层面的算法（氧化数的记账规则），合法
 *   ③ 都没有 → 报缺，不编
 *
 * 八隅体**不进这条链**，它只用来报疑：
 *   表里的价超出常态范围 → 标一笔 warn，值得看一眼；**不判错、不阻断**。
 *   为什么连「否决」都不行（11-25 03:28 主人）：
 *     「不是错，只能报疑，因为微观尺度的探索麻烦停在化合价上，
 *       我们只知道化合价是四大基本力互相作用的结果。观察到的是从常态波动一些。」
 *   从化合价再往下是四大基本力，那条链断了（R-C25），
 *   断了就没资格说「这个价不可能」。
 */
function fnValenceOf(sym) {
  const c = chemCtx();
  const book = c.valenceBySym?.[sym];

  if (book?.vals?.length) {
    const r = {
      via: book.inferred ? 'inferred' : 'table',
      ok: true, sym, valences: book.vals,
      reason: book.inferred
        ? `表4-2 没列 ${sym}，由「化合物各元素化合价代数和为 0」从 ${Object.keys(book.inferredFrom || {}).join('、')} 反推`
        : `查表4-2：${book.vals.join('、')}`,
    };
    /* 顺手做一次**报疑**检查：价超出八隅体常态范围就标出来。
     *   不阻断、不判错，理由（11-25 03:28 主人）：
     *     「不是错，只能报疑，因为微观尺度的探索麻烦停在化合价上，
     *       我们只知道化合价是四大基本力互相作用的结果。观察到的是从常态波动一些。」
     *   事实优先 + 报疑不判错，两条一起才成立：
     *     事实比归纳的规律硬（所以不阻断），
     *     归纳的规律没有资格判事实错（所以只报疑）。 */
    const ob = octetBoundFromShell(sym, c.shells);
    if (ob.ok) {
      const { maxPositive, minNegative } = ob.bound;
      const outside = book.vals.filter((x) => x > maxPositive || x < minNegative);
      if (outside.length) {
        r.warn = `表里的 ${outside.join('、')} 超出八隅体常态范围 [${minNegative}, ${maxPositive}] —— 报疑不判错，可能只是偏离常态的波动`;
      }
      r.octetBound = [minNegative, maxPositive];
    }
    return r;
  }

  const r = octetBoundFromShell(sym, c.shells);
  throw new Error(
    `「${sym}」表4-2 没有它的化合价` +
    (r.ok ? `，八隅体常态范围 [${r.bound.minNegative}, ${r.bound.maxPositive}] 给不出具体取哪个价` : `（${r.reason}）`) +
    `，也没有可反推的化合物 —— 这是缺口，不编`
  );
}

/** 离子。需要电子层分布 —— 没有就抛，不编。 */
function fnIonOf(sym) {
  const c = chemCtx();
  const r = ionFromShell(sym, c.shells);
  if (!r.ok) throw new Error(r.reason);
  return r;
}

/** 一个化学式的微观账：质子总数、相对分子质量。 */
function fnFormulaMicro(formula) {
  const c = chemCtx();
  const r = formulaMicro(formula, { shells: c.shells, masses: c.masses });
  if (!r.ok) throw new Error(r.reason);
  return r;
}

/* ══════════ 方程式层 ══════════ */

function fnParseFormula(formula) {
  const r = parseFormula(formula);
  if (!r.ok) throw new Error(r.reason);
  return r;
}

/* checkBalance 收的是 parseEquation 的结果，不是字符串 —— 这里代劳。
 *   为什么不改 equation.mjs：那个签名是它自己的约定（解析和判定分开），
 *   义原层要给的是「一个式子字符串进去，判它配没配平」。差别在接口，不在逻辑。 */
function fnCheckBalance(eq) {
  const p = typeof eq === 'string' ? parseEquation(eq) : eq;
  const r = checkBalance(p);
  if (r.pass === null) throw new Error(r.detail);
  return r;
}

function fnSolveBalance(eq) {
  const p = typeof eq === 'string' ? parseEquation(eq) : eq;
  if (!p.ok) throw new Error(p.reason);
  const r = solveBalance(p);
  if (!r.ok) throw new Error(r.reason);
  return r;
}

/** 中文名 → 化学式。元素表从 ctx 的 masses 反推（附录Ⅱ 的键就是元素符号），
 *   中文名靠 naming.mjs 自带的元素名表 —— 这里不需要额外喂表。 */
function fnFormulaFromName(zh) {
  const c = chemCtx();
  const et = c.elemTable;
  if (!et) throw new Error('没有元素中文名表（chem_ctx.json 缺 elemTable，重跑 _build_chem_ctx.mjs）');

  /* 化合价表在 chem_ctx 里按**符号**存（valenceBySym），而 formulaFromName 要按**中文名**查
   *   （它拿「铁」「亚铁」这种名字去取价）。这里用 elemTable.bySym 反查一次补成 byZh ——
   *   不重跑构建、不改数据格式，两份索引各用各的。 */
  const byZh = {};
  for (const [sym, v] of Object.entries(c.valenceBySym || {})) {
    const zh2 = et.bySym?.[sym]?.zh;
    if (zh2) byZh[zh2] = v;
  }

  const r = formulaFromName(zh, et, { valenceTable: { byZh } });
  if (!r.ok) throw new Error(r.reason);
  return r;
}

/* ══════════ 注册 ══════════
 *
 * 名字就是义原 def.fn 里写的那个。加一条新算子要两边一起改：
 *   sememe 的 def.fn  ←→  这里的 registerStructFn
 * 漏一边不会静默 —— calcStruct 找不到就抛，且把已注册的全列出来。
 */

const TABLE = {
  classifyMatter: fnClassify,
  moleculeAtoms: fnMoleculeAtoms,
  symbolMeaning: fnSymbolMeaning,
  formulaFromValence: fnFormulaFromValence,

  protonsOf: fnProtonsOf,
  electronsOf: fnElectronsOf,
  neutronsOf: fnNeutronsOf,
  atomicMassOf: fnAtomicMass,
  outerElectronsOf: fnOuterElectrons,
  valenceOf: fnValenceOf,
  ionOf: fnIonOf,
  formulaMicro: fnFormulaMicro,

  parseFormula: fnParseFormula,
  formulaFromName: fnFormulaFromName,
  checkBalance: fnCheckBalance,
  solveBalance: fnSolveBalance,
};

let _registered = false;

export function registerChemStructFns() {
  if (_registered) return Object.keys(TABLE);
  for (const [k, v] of Object.entries(TABLE)) registerStructFn(k, v);
  _registered = true;
  return Object.keys(TABLE);
}

/* 导入即注册 —— 义原库要调化学算子时，这个模块必须已经加载过。
 *   漏加载的后果是 calcStruct 抛「没有领域注册它」，不是静默算错。 */
registerChemStructFns();

export const CHEM_STRUCT_FNS = Object.keys(TABLE);
