/* lib/proc/trace.mjs —— 轨迹的两个出口
 *
 * 轨迹本身是数据（数组），这里只负责把它变成人看得懂的东西。
 * 两个出口各有用途：
 *   formatTrace  → 文本，看执行过程对不对（调试、验收、教学）
 *   toFlowchart  → Mermaid 结构图，看过程长什么样（讲义、教案、流程图题）
 *   toMermaid    → Mermaid 执行路径，看这一趟实际走了哪条路
 *
 * 为什么分成 toFlowchart 和 toMermaid 两个：
 *   结构图从 def 画，一次画出所有分支，哪怕这次没走到；
 *   执行路径从 trace 画，只画实际走过的路。
 *   中学算法题两样都考 —— 「画出流程图」要结构图，「写出执行过程」要执行路径。
 */

/** 轨迹 → 文本。缩进表示嵌套深度，序号是全局步数（跨递归累计）。 */
export function formatTrace(trace) {
  return (trace || [])
    .map((t) => `${'  '.repeat(t.depth || 0)}[${String(t.n).padStart(2, ' ')}] ${t.op.padEnd(8)} ${t.note}`)
    .join('\n');
}

/** Mermaid 标签转义。双引号会截断标签，换行会把语句断掉。 */
function esc(s) {
  return String(s).replace(/"/g, '#quot;').replace(/[\r\n]+/g, ' ');
}

/** 一步的标签。结构图里用，不带运行时的值 —— 结构图是「怎么写」，不是「怎么跑」。 */
function stepLabel(st) {
  switch (st.op) {
    case 'set': return `${st.var} ← ${st.expr}`;
    case 'if': return st.cond;
    case 'while': return st.cond;
    case 'for': return `${st.var} = ${st.from}..${st.to}`;
    case 'foreach': return `${st.var} ∈ ${st.in}`;
    case 'call': return `${st.var} ← ${st.proc}(...)`;
    case 'return': return `return ${st.expr}`;
    case 'break': return 'break';
    case 'continue': return 'continue';
    default: return st.op;
  }
}

/** 义原 → Mermaid 流程图（结构图）。
 *
 *  一次画出全部结构，包括这次没走到的分支 —— 这是「画流程图」那道题的答案。
 *  循环画成环：菱形出两条边，一条进 body、body 尾部回菱形，另一条出循环。
 */
export function toFlowchart(law) {
  const D = (law && law.def) || {};
  const lines = ['flowchart TD'];
  let id = 0;

  const node = (shape, label) => {
    const n = 'n' + (++id);
    const l = esc(label);
    if (shape === 'd') lines.push(`  ${n}{"${l}"}`);
    else if (shape === 'r') lines.push(`  ${n}(["${l}"])`);
    else if (shape === 'dot') lines.push(`  ${n}((" "))`);
    else lines.push(`  ${n}["${l}"]`);
    return n;
  };

  const link = (from, to) => {
    for (const f of from) lines.push(`  ${f} --> ${to}`);
  };

  /* gen 返回 { head, tails }。空段返回 null —— 空分支要单独处理，
   *   不然会连出一个悬空节点。 */
  function gen(list) {
    if (!Array.isArray(list) || !list.length) return null;
    let head = null, tails = null;
    for (const st of list) {
      const seg = genOne(st || {});
      if (!seg) continue;
      if (!head) { head = seg.head; tails = seg.tails; }
      else { link(tails, seg.head); tails = seg.tails; }
    }
    return head ? { head, tails } : null;
  }

  function genOne(st) {
    switch (st.op) {
      case 'if': {
        const d = node('d', st.cond);
        const t = gen(st.then);
        const e = gen(st.else);
        const m = node('dot');
        if (t) { link([d], t.head); link(t.tails, m); } else link([d], m);
        if (e) { link([d], e.head); link(e.tails, m); } else link([d], m);
        return { head: d, tails: [m] };
      }
      case 'while': {
        const d = node('d', st.cond);
        const b = gen(st.body);
        if (b) { link([d], b.head); link(b.tails, d); }
        /* 「不成立」的出口就是菱形本身 —— 上层从这里往后连。 */
        return { head: d, tails: [d] };
      }
      case 'for': {
        const d = node('d', `${st.var} = ${st.from}..${st.to}`);
        const b = gen(st.body);
        if (b) { link([d], b.head); link(b.tails, d); }
        return { head: d, tails: [d] };
      }
      case 'foreach': {
        const d = node('d', `${st.var} ∈ ${st.in}`);
        const b = gen(st.body);
        if (b) { link([d], b.head); link(b.tails, d); }
        return { head: d, tails: [d] };
      }
      case 'return': {
        const n = node('r', `return ${st.expr}`);
        return { head: n, tails: [n] };
      }
      default: {
        const n = node('b', stepLabel(st));
        return { head: n, tails: [n] };
      }
    }
  }

  const start = node('r', '开始');
  const body = gen(D.steps);
  if (body) { link([start], body.head); }
  else lines.push('  end["（空过程）"]');
  return lines.join('\n');
}

/** 轨迹 → Mermaid 执行路径。只画这次实际走过的路，每步一个节点。
 *
 *  跟 toFlowchart 的区别：那个画「可能怎么走」，这个画「这次怎么走的」。
 *  轨迹里有值（x = 12），所以这张图上能看到数据流动。
 */
export function toMermaid(trace) {
  const lines = ['flowchart TD'];
  const t = trace || [];
  if (!t.length) { lines.push('  empty["（没跑）"]'); return lines.join('\n'); }
  const ids = t.map((x, i) => {
    const n = 's' + (i + 1);
    const label = esc(`${x.n}. ${x.op} ${x.note}`);
    const shape = (x.op === 'while' || x.op === 'if' || x.op === 'for' || x.op === 'foreach') ? 'd' : 'b';
    if (shape === 'd') lines.push(`  ${n}{"${label}"}`);
    else lines.push(`  ${n}["${label}"]`);
    return n;
  });
  for (let i = 0; i < ids.length - 1; i++) lines.push(`  ${ids[i]} --> ${ids[i + 1]}`);
  return lines.join('\n');
}
