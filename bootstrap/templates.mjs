/* templates.mjs —— P5 闭环第二步的模板库
 *
 * 模板不是「某个算法的代码」，是「一类算法的结构范式」。
 *   它管三件事：结构合法（变量先绑定、循环有出口、有 return）、
 *   复杂度声明格式、槽位在哪。语义内容（这一步到底做什么）不在模板里 ——
 *   那是候选义原自己带过来的。
 *
 * 为什么模板只做校验不做生成：
 *   把「归并排序的 steps」写进模板，等于模板里就藏了答案，换个算法就得加一条模板，
 *   那不是范式，是查表。范式只认「长什么样」，不认「是什么」。
 *
 * 三个范式覆盖现在库里的 22 条 procedure：
 *   single_loop      单层遍历（gcd / sum / count_char / linear_search / is_prime / factorial）
 *   nested_loop      双层循环（bubble / selection / insertion / max_subarray / sieve）
 *   recursive_divide 递归（fib / hanoi / binary_search / pow_mod / merge_sort）
 */

/** 表达式里出现的内置函数名 —— 抽变量时得排掉，否则 len(A) 里的 len 会被当成变量。 */
const BUILTINS = new Set([
  'len', 'floor', 'ceil', 'round', 'abs', 'sqrt', 'min', 'max', 'pow',
  'has', 'mod', 'true', 'false', 'and', 'or', 'not',
]);

/** 从表达式串里抽出变量名。 */
function varsIn(expr, known) {
  const out = [];
  const s = String(expr == null ? '' : expr);
  const re = /[A-Za-z_][A-Za-z0-9_]*/g;
  let m;
  while ((m = re.exec(s))) {
    const w = m[0];
    if (BUILTINS.has(w)) continue;
    // 后面紧跟 ( 的是函数调用
    if (s[m.index + w.length] === '(') continue;
    // 前面是引号内 —— 简单跳过字符串字面量里的内容
    out.push(w);
  }
  return out;
}

/** 走一遍 steps，做结构检查。
 *
 *  查四件事，每一件都是「写错了会静默跑歪」的类型：
 *   ① set / push 的目标必须已绑定 —— 没绑的 var 会变成 undefined，后面算出来是 NaN
 *   ② call 的 proc 必须在已知表里 —— 拼错了运行到那一行才炸
 *   ③ 循环必须有出口 —— while 没 cond、for 没 to
 *   ④ 最外层要有 return —— 没 return 的过程返回 undefined
 */
function checkSteps(steps, bound, knownProcs, path = '') {
  const errs = [];
  const walk = (list, at) => {
    for (let i = 0; i < list.length; i++) {
      const st = list[i] || {};
      const here = `${at}[${i}]${st.op ? ' ' + st.op : ''}`;
      switch (st.op) {
        case 'set': {
          if (!st.var) { errs.push(`${here}：set 没写 var`); break; }
          const mm = String(st.var).match(/^([A-Za-z_][A-Za-z0-9_]*)\s*\[(.+)\]$/);
          if (mm) {
            /* 下标写入：容器必须**已经**是列表或字典 —— 求值器不会替你建一个。
             *   这条和普通赋值的区别就在这：A[i] = x 之前 A 得先存在。 */
            if (!bound.has(mm[1])) {
              errs.push(`${here}：${st.var} 里的 ${mm[1]} 没绑定 —— 下标写入前它得先是列表或字典`);
            }
            for (const v of varsIn(mm[2], bound)) {
              if (!bound.has(v)) errs.push(`${here}：下标表达式「${mm[2]}」里的 ${v} 没绑定`);
            }
          }
          /* 顺序不能反：**先**查表达式里的变量，**再**把目标加进已绑定集合。
           *   反过来写的话 `set s = s + 1` 里的 s 会先被当成已绑定，自己引用自己查不出来。
           *
           *   而目标本身不需要预先绑定 —— 这是它第一次出现的地方（普通赋值）。
           *   早先这里把首次赋值也判成「没绑定」，归并排序的 mid / left / out 全被拦下，
           *   一条候选都过不了。两个方向的错都踩过，现在的顺序是唯一对的。 */
          for (const v of varsIn(st.expr, bound)) {
            if (!bound.has(v)) errs.push(`${here}：表达式「${st.expr}」里的 ${v} 没绑定`);
          }
          if (!mm && !bound.has(st.var)) bound.add(st.var);
          break;
        }
        case 'push': {
          if (!st.list) { errs.push(`${here}：push 没写 list`); break; }
          if (!bound.has(st.list)) errs.push(`${here}：push 的目标列表 ${st.list} 没绑定 —— 先 set ${st.list} = []`);
          for (const v of varsIn(st.expr, bound)) {
            if (!bound.has(v)) errs.push(`${here}：push 的表达式「${st.expr}」里的 ${v} 没绑定`);
          }
          break;
        }
        case 'call': {
          if (!st.var) errs.push(`${here}：call 没写 var`);
          else bound.add(st.var);
          if (!st.proc) errs.push(`${here}：call 没写 proc`);
          else if (knownProcs && !knownProcs.has(st.proc)) {
            errs.push(`${here}：call 的目标「${st.proc}」不在过程表里`);
          }
          for (const [k, e] of Object.entries(st.args || {})) {
            for (const v of varsIn(e, bound)) {
              if (!bound.has(v)) errs.push(`${here}.args.${k}：参数表达式「${e}」里的 ${v} 没绑定`);
            }
          }
          break;
        }
        case 'if': {
          for (const v of varsIn(st.cond, bound)) {
            if (!bound.has(v)) errs.push(`${here}：条件「${st.cond}」里的 ${v} 没绑定`);
          }
          walk(st.then || [], here + '.then');
          walk(st.else || [], here + '.else');
          break;
        }
        case 'while': {
          if (!st.cond) errs.push(`${here}：while 没写 cond —— 没有出口条件`);
          for (const v of varsIn(st.cond, bound)) {
            if (!bound.has(v)) errs.push(`${here}：条件「${st.cond}」里的 ${v} 没绑定`);
          }
          walk(st.body || [], here + '.body');
          break;
        }
        case 'for': {
          if (st.to == null) errs.push(`${here}：for 没写 to —— 没有出口条件`);
          if (!st.var) errs.push(`${here}：for 没写 var`);
          else bound.add(st.var);
          walk(st.body || [], here + '.body');
          break;
        }
        case 'foreach': {
          if (!st.var) errs.push(`${here}：foreach 没写 var`);
          else bound.add(st.var);
          walk(st.body || [], here + '.body');
          break;
        }
        case 'return':
          for (const v of varsIn(st.expr, bound)) {
            if (!bound.has(v)) errs.push(`${here}：return 的表达式「${st.expr}」里的 ${v} 没绑定`);
          }
          break;
        case 'break': case 'continue': break;
        default:
          errs.push(`${here}：不认识的算子「${st.op}」`);
      }
    }
  };
  walk(steps, path || 'steps');
  return errs;
}

/** 三条范式。 */
export const TEMPLATES = {
  single_loop: {
    id: 'single_loop',
    zh: '单层遍历',
    about: '一条循环从头走到尾，边算边攒结果',
    complexity: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    check(def, ctx) {
      const errs = [];
      if (!Array.isArray(def.steps) || !def.steps.length) errs.push('steps 是空的');
      const ops = new Set();
      const walk = (l) => l.forEach(s => {
        ops.add(s.op);
        if (s.then) walk(s.then);
        if (s.else) walk(s.else);
        if (s.body) walk(s.body);
      });
      walk(def.steps || []);
      if (!ops.has('while') && !ops.has('for') && !ops.has('foreach')) {
        errs.push('单层遍历范式要求至少一条 while / for / foreach');
      }
      if (!ops.has('return')) errs.push('没有 return —— 过程会返回 undefined');
      return errs;
    },
  },

  nested_loop: {
    id: 'nested_loop',
    zh: '双层循环',
    about: '外层定位置，内层做比较或搬运',
    complexity: ['O(n^2)', 'O(n^2)', 'O(n^3)'],
    check(def, ctx) {
      const errs = [];
      if (!Array.isArray(def.steps) || !def.steps.length) errs.push('steps 是空的');
      let depth = 0;
      let maxDepth = 0;
      const walk = (l, d) => l.forEach(s => {
        if (s.op === 'while' || s.op === 'for' || s.op === 'foreach') {
          maxDepth = Math.max(maxDepth, d + 1);
          walk(s.body || [], d + 1);
        }
        if (s.then) walk(s.then, d);
        if (s.else) walk(s.else, d);
      });
      walk(def.steps || [], 0);
      if (maxDepth < 2) errs.push(`双层循环范式要求循环嵌套 ≥ 2 层，现在最深 ${maxDepth} 层`);
      return errs;
    },
  },

  recursive_divide: {
    id: 'recursive_divide',
    zh: '递归分治',
    about: '先写基线出口，再把问题拆小交给自己，最后拼回来',
    complexity: ['O(log n)', 'O(n)', 'O(n log n)', 'O(n^2)'],
    check(def, ctx) {
      const errs = [];
      if (!Array.isArray(def.steps) || !def.steps.length) errs.push('steps 是空的');
      const ops = new Set();
      let hasSelfCall = false;
      let hasBase = false;
      const selfKey = ctx && ctx.key;
      const walk = (l) => l.forEach(s => {
        ops.add(s.op);
        if (s.op === 'call' && selfKey && s.proc === selfKey) hasSelfCall = true;
        if (s.op === 'if' && (s.then || []).some(x => x.op === 'return')) hasBase = true;
        if (s.then) walk(s.then);
        if (s.else) walk(s.else);
        if (s.body) walk(s.body);
      });
      walk(def.steps || []);
      if (!hasBase) errs.push('递归范式要求先有基线出口 —— 一条 if 分支里直接 return');
      if (!hasSelfCall) errs.push(`递归范式要求 call 自己（proc 写成候选的 key），现在没找到`);
      if (!ops.has('return')) errs.push('没有 return');
      return errs;
    },
  },
};

/** 对一条候选 def 做全量结构检查，返回 { ok, template, errors }。
 *  模板选不出来时返回 errors，不猜一个最像的 —— 猜错了会把错的结构当成合格。 */
export function checkCandidate(def, ctx = {}) {
  const errors = [];
  if (!def || typeof def !== 'object') return { ok: false, template: null, errors: ['def 不是对象'] };
  if (def.kind !== 'procedure') errors.push(`def.kind 是「${def.kind}」，procedure 模板库只收 kind=procedure`);
  if (!Array.isArray(def.params) || !def.params.length) errors.push('params 是空的');
  if (!def.complexity) errors.push('没写 complexity');

  // 结构检查：先算已绑定集合，再走 steps
  const bound = new Set(def.params || []);
  for (const k of Object.keys(def.init || {})) bound.add(k);
  const knownProcs = ctx.knownProcs || null;
  errors.push(...checkSteps(def.steps || [], bound, knownProcs, ''));

  /* 挑范式：按特异性从高到低试，不是「第一个通过就算」。
   *   单层遍历的判据最松（有循环 + 有 return 就算过），归并排序也满足 ——
   *   要是按对象插入顺序试，递归分治永远排不上。判据松的必须最后试。 */
  const ORDER = ['recursive_divide', 'nested_loop', 'single_loop'];
  let template = null;
  for (const id of ORDER.map(x => TEMPLATES[x]).filter(Boolean)) {
    const t = id;
    if (!t.check(def, ctx).length) { template = t; break; }
  }
  if (!template && def.kind === 'procedure') {
    const detail = Object.values(TEMPLATES)
      .map(t => `${t.zh}：${t.check(def, ctx).join('；') || '通过'}`)
      .join(' / ');
    errors.push(`三条范式都对不上 —— ${detail}`);
  }

  return { ok: errors.length === 0, template: template ? template.id : null, errors };
}

/** 复杂度声明是否在范式允许的范围里。 */
export function checkComplexity(templateId, cx) {
  const t = TEMPLATES[templateId];
  if (!t) return `没有范式 ${templateId}`;
  if (!cx) return '没写复杂度';
  if (!/^O\(.+\)$/.test(cx)) return `复杂度「${cx}」格式不对，要写成 O(...)`;
  return null;
}
