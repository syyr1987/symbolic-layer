/**
 * 方法论层：问法也是义原。
 *
 * 现在 understand.mjs 有 8 个分支，每个分支一条硬编码正则。
 * 问题不在正则写得差，在**方法论住在代码里**——
 * 加一种问法要加一个 if，删一个就少一片能力，而系统自己看不见自己有哪些走法。
 *
 * 这里把「问法」做成义原：
 *   surface   什么话算在问这一类（原来是代码里的正则）
 *   strategy  这一类问题该怎么在图上走（原来是我脑子里想的）
 * 两个都是数据。
 *
 * 跟大模型的 attention 不是一回事：那边是 query·key 的软权重，
 * 这边是「哪些义原被这句话点亮」+「点亮之后按它自己写的走法走」。
 * 但功能上是同一个位置——决定「该关注哪儿」。
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dir = path.dirname(fileURLToPath(import.meta.url));
const DB = JSON.parse(fs.readFileSync(path.join(__dir, 'sememes.json'), 'utf8'));
const E = DB.entries;

const nm = k => (typeof k === 'string' ? (k.split('|')[1] || k) : String(k));
const val = (k, f) => { const v = E[k]?.[f]; return Array.isArray(v) ? v : (v ? [v] : []); };
const who = (target, field) => Object.keys(E).filter(k => val(k, field).includes(target));

/* 所有焦点义原 */
export const ASK_NODES = Object.keys(E).filter(k => /^ask_/.test(k));

/* ── 注意力 ──
   不是「哪个正则先命中就走哪个」（互斥、顺序敏感、谁写前面谁赢），
   是所有焦点同时被激活，按命中长度加权，返回一个排序列表。
   一个问题可以同时是「问属性」两次（既牢固又灵活），也可以同时是「问存在」+「问过程」。
   互斥路由只能走一条，加权分配能走多条再拼。 */
export function attention(q) {
  const hitMap = new Map();
  for (const k of ASK_NODES) {
    for (const s of val(k, 'surface')) {
      if (!s || !q.includes(s)) continue;
      const prev = hitMap.get(k);
      if (!prev || s.length > prev.w) hitMap.set(k, { ask: k, hit: s, w: s.length });
    }
  }
  /* 也允许义原名字本身直接激活（「问存在」这类词不太会说出口，但调试时有用） */
  return [...hitMap.values()].sort((a, b) => b.w - a.w);
}

/* ── 内置操作 ──
   不是边，是「在图上的动作」。系统可以提案新的。 */
const OPS = {
  /* 把一个整体的所有零件找出来。三种挂法都要走：
     made_of 构成 / holds 容纳 / located_in 位于。
     只走 made_of 的后果实测过：「关节为什么灵活」无人提供——
     因为关节软骨和滑液都挂在 located_in 上。 */
  parts(node) {
    /* 必须能吃数组。walk 传进来的是 frontier，frontier 天生就是数组，
       而原来这里只当字符串处理——于是 parts(['joint|关节']) 返回 [数组]，
       后面 group_by_prop 拿到一个数组元素，val(数组,'bears') 全空，
       「关节为什么既牢固又灵活」就答成空分组。
       这个 bug 只在单起点时暴露，多起点时反而因为 flatMap 拆开了看不出来。 */
    const roots = Array.isArray(node) ? node : [node];
    const seen = new Set();
    const walk = k => {
      if (typeof k !== 'string' || seen.has(k)) return [];
      seen.add(k);
      const out = [k];
      for (const c of val(k, 'made_of')) out.push(...walk(c));
      for (const c of val(k, 'holds')) out.push(...walk(c));
      for (const kk of Object.keys(E)) {
        if (seen.has(kk)) continue;
        if (val(kk, 'located_in').some(l => out.includes(l) || l === k)) out.push(...walk(kk));
      }
      return out;
    };
    const all = [];
    for (const r of roots) all.push(...walk(r));
    return [...new Set(all)];
  },

  /* 检查前提在不在手头的零件里 */
  check_present(nodes, ctx) {
    const pool = ctx.pool || [];
    return nodes.filter(p => {
      const providers = who(p, 'bears');
      return !providers.some(x => pool.includes(x));
    });
  },

  /* 按属性分组：谁提供了哪个属性 */
  group_by_prop(nodes, ctx) {
    /* 只收真正的属性。判断标准不是名单，是 up 链：
       能追到 Quality|质量 或 Attribute|属性 的才算属性。
       不过滤的后果实测过：关节软骨的 bears 里挂着「摩擦力」，
       摩擦力的 leads_to 是「磨损」，于是「磨损」也被当成一个属性列出来——
       问「关节为什么牢固」时冒出一行「磨损 ← 关节软骨」。 */
    const isProp = k => {
      const seen = new Set();
      let cur = k, guard = 0;
      while (cur && guard++ < 12) {
        if (seen.has(cur)) return false;
        seen.add(cur);
        if (cur === 'Quality|质量' || cur === 'Attribute|属性') return true;
        cur = val(cur, 'up')[0] || null;
      }
      return false;
    };
    const g = new Map();
    for (const n of nodes) {
      for (const b of val(n, 'bears')) {
        /* 直接承担，或经中间概念（嵌合 → 牢固） */
        const props = [b, ...val(b, 'leads_to')].filter(isProp);
        for (const p of props) {
          if (!g.has(p)) g.set(p, []);
          if (!g.get(p).includes(n)) g.get(p).push(n);
        }
      }
    }
    return g;
  },

  /* 展示涉及节点之间每条边上的 sememe —— 即「这一步由哪条义原管」 */
  /* 谁依赖我。跟 -leads_to 不一样：-leads_to 只认那一个字段名，
     但 bio 层给边起的名字是「调节」「供能」「供氧」「运输」——
     这些名字本身就是语义，不能因为字段名对不上就说没有依赖。
     所以这里收所有指向我的边，kind 原样带出来。 */
  dependents(nodes, ctx) {
    const out = [];
    for (const n of nodes) {
      for (const e of (ctx.edges || [])) {
        if (e.to === n) out.push({ from: e.from, to: n, kind: e.kind, sememe: e.sememe });
      }
      for (const f of ['leads_to', 'premises_node', 'located_in']) {
        for (const w of who(n, f)) out.push({ from: w, to: n, kind: f });
      }
    }
    return out;
  },

  edge_sememe(nodes, ctx) {
    const ids = new Set(nodes);
    return (ctx.edges || []).filter(e => ids.has(e.from) && ids.has(e.to) && e.sememe)
      .map(e => ({ from: e.from, to: e.to, kind: e.kind, sememe: e.sememe }));
  },

  /* 拓扑排序：把节点之间的边按方向排成顺序 */
  topo_sort(nodes, ctx) {
    const ids = new Set(nodes);
    const edges = [];
    /* 外部边先收。bio/body.mjs 的 LINKS（骨骼肌--牵拉-->骨）不在这张表里，
       但它是真的边——只是粒度更粗（部件级，不是概念级）。
       不接受外部边的后果实测过：「骨、关节和肌肉怎样配合」串不成链。 */
    for (const e of (ctx.edges || [])) {
      if (ids.has(e.from) && ids.has(e.to)) edges.push(e);
    }
    for (const [k, v] of Object.entries(E)) {
      if (!ids.has(k)) continue;
      for (const f of ['leads_to', 'made_of', 'holds']) {
        for (const t of val(k, f)) if (ids.has(t)) edges.push({ from: k, to: t, kind: f });
      }
    }
    if (!edges.length) return [];
    const indeg = new Map(nodes.map(n => [n, 0]));
    for (const e of edges) indeg.set(e.to, (indeg.get(e.to) || 0) + 1);
    const order = [], left = [...nodes];
    while (left.length) {
      const i = left.findIndex(n => (indeg.get(n) || 0) === 0);
      const n = i >= 0 ? left.splice(i, 1)[0] : left.shift();
      order.push(n);
      for (const e of edges) if (e.from === n) indeg.set(e.to, (indeg.get(e.to) || 0) - 1);
    }
    return order;
  },
};

/* ── 走 strategy ──
   返回 steps（可读的每一步）和 gaps（断在哪）。
   走不通不是失败，是诊断结果——断在第几步、为什么断，比答对更有信息。 */
export function walk(start, strategy, ctx = {}) {
  const steps = [], gaps = [];
  /* 多起点合并成一批走，不是各走各的再拼。
     各走各的后果实测过：问「骨、关节和肌肉怎样配合」时，
     topo_sort 每次只拿到一个零件，三次都说「串不成链」——
     链恰恰是三个零件之间的边，拆开就没有了。 */
  let frontier = Array.isArray(start) ? [...new Set(start)] : [start];

  for (const op of strategy) {
    const isShow = op.startsWith('?');
    const isOpt = op.startsWith('~');   /* 可选步：走不通就跳过，不算断 */
    const isRev = op.startsWith('-');
    const name = op.replace(/^[?-]/, '');

    /* 内置操作 */
    if (OPS[name]) {
      const r = OPS[name](frontier, ctx);
      if (r instanceof Map) {
        steps.push({ op: name, kind: 'op', result: r });
      } else if (Array.isArray(r)) {
        if (name === 'edge_sememe') {
          if (r.length) steps.push({ op: name, kind: 'show', edges: r });
        } else if (name === 'topo_sort') {
          if (!r.length) { gaps.push('涉及的零件之间没有边，串不成链'); }
          else { steps.push({ op: name, kind: 'order', result: r }); frontier = r; }
        } else if (name === 'dependents') {
          if (!r.length) gaps.push('没有任何东西依赖它——它在这张网里是个孤岛');
          else { steps.push({ op: name, kind: 'show', edges: r }); frontier = [...new Set(r.map(e => e.from))]; }
        } else if (name === 'check_present') {
          steps.push({ op: name, kind: 'check', result: r });
          /* 空结果不是断。「所有前提都在场」是一个结论，不是失败。
             原来把它记成 gap，于是「骨骼肌为什么不能把骨复位」在
             走到最后一步、所有前提都齐的时候被判成「断了」——最完整的那次反而算失败。 */
        } else {
          steps.push({ op: name, kind: 'set', result: r });
          frontier = r;
        }
      }
      continue;
    }

    /* 边操作。name 可以是 'a|b'，表示先试 a，空了再试 b——
       这是自检逼出来的：润滑、密封这类纯防御性概念没有 leads_to，
       只写一条边就把整类概念判成死路。 */
    const cands = name.split('|');   /* 每个候选项自带 -/? 前缀，逐个判 */
    const next = [];
    /* 反向找的时候，除了查 sememes 里的字段，还要查外部 edges。
       系统间的供养边（神经→运动系统）只存在于 bio 的 LINKS 里，
       不在 sememes 的 leads_to 上——只查字段就永远找不到「谁依赖我」。 */
    const extRev = (n, c) => (ctx.edges || [])
      .filter(e => e.to === n && (e.kind === c || !e.kind))
      .map(e => e.from);

    for (const n of frontier) {
      for (const c of cands) {
        /* 前缀要逐个候选项判断，不能整条 op 判一次。
           'leads_to|prevents|-premises_node' 整体不以 - 开头，
           原来就按正向去查一个叫「-premises_node」的字段——永远查不到，
           而且错得很安静：报的是「没有这条边」，看着像数据缺，其实是语法没实现。 */
        /* 反向要看两处：整个 op 的前缀（'-bears' 整条都是反向），
           或者候选项自己的前缀（'a|-b' 只有第二个反向）。
           原来只判候选项，而 cands 是从已经去掉前缀的 name 切出来的——
           于是 '-bears' 切成 ['bears']，反向判断永远 false，
           明明写的是反向，跑的是正向，报的错还是「没有这条边」。 */
        const cRev = isRev || c.startsWith('-');
        const cName = c.replace(/^[?-]/, '');
        /* 只收真正的节点 id（带 |）。limits 这类字段装的是整句话，
           混进节点列表会让「收缩」和「不能主动伸长」被当成同一层的东西。 */
        const raw = cRev
          ? [...new Set([...who(n, cName), ...extRev(n, cName)])]
          : val(n, cName);
        const got = raw.filter(t => typeof t === 'string' && t.includes('|'));
        if (got.length) { for (const t of got) next.push({ from: n, to: t, edge: cName }); break; }
      }
    }
    const uniq = [];
    const seen = new Set();
    for (const x of next) {
      const key = x.from + '>' + x.to;
      if (seen.has(key)) continue;
      seen.add(key); uniq.push(x);
    }

    if (!uniq.length) {
      /* 可选步和展示步一样，空了不报断。
         为什么需要这个：一条 strategy 走到第三步找到答案，第四步是加分，
         第四步走不通不该把前两步的答案一起作废。
         原来的做法是全有全无——要么整条走通，要么报断，于是「肺泡为什么必须很薄」
         明明第二步就答出来了，却因为第四步没边被判成答不了。 */
      if (isShow || isOpt) continue;   /* 展示不到不算断，只是没信息 */
      gaps.push(`走到第 ${steps.length + 1} 步「${isRev ? '反向找' : ''}${name}」断了：`
        + `${frontier.map(nm).join('、')} 没有这条边`);
      return { steps, gaps, deadAt: name, deadOn: frontier };
    }

    if (isShow) {
      /* limits / degrade_without 这类字段装的是字符串，不是节点 id。
         混在一起展示会让调用方分不清「这是个节点」还是「这是句话」。 */
      const strs = [];
      for (const n of frontier) {
        for (const v of val(n, name)) if (typeof v === 'string' && !v.includes('|')) strs.push({ from: n, text: v });
      }
      const withText = new Set(strs.map(t => t.from));
      steps.push({ op: name, kind: 'show', edges: uniq.filter(e => !withText.has(e.to)), texts: strs });
    } else {
      steps.push({ op: name, kind: isRev ? 'move_rev' : 'move', edges: uniq });
      frontier = [...new Set(uniq.map(x => x.to))];
    }
  }
  return { steps, gaps, frontier };
}

/* ── 对外：问一个问题 ──
   不选一条路，把激活的焦点全走一遍，按权重排序输出。
   这是跟 if-else 路由最根本的区别：多个焦点并存时，两个答案都出来。 */
/* ── id 解析 ──
   bio/body.mjs 用 body:骨骼肌，sememes 用 skeletal_muscle|骨骼肌。
   两套 id 指的是同一个东西——140 个部件里只有 13 个在 sememes 里有同名节点，
   剩下 127 个是「另一套 id」，这就是「另搞一个」的实证。
   这里先做最小解析：带冒号的 id 取名字部分，按名字在 sememes 里找。
   找不到就原样返回，让调用方看见「这个部件在义原层没有节点」——
   不假装解析成功，因为假装成功比解析失败更危险。 */
export function resolveId(id) {
  if (typeof id !== 'string' || !id.includes(':')) return id;
  const name = id.split(':')[1];
  for (const k of Object.keys(E)) {
    if (k.split('|')[1] === name) return k;
  }
  return id;
}

export function ask(question, start, opts = {}) {
  const rawStarts = Array.isArray(start) ? start : [start];
  const starts = rawStarts.map(resolveId);
  const unresolved = rawStarts.filter((s, i) => starts[i] === s && s.includes(':'));
  const focuses = attention(question);
  if (!focuses.length) {
    return { question, focuses: [], results: [], note: '没有任何焦点义原被激活——这句话的问法不在方法论层里' };
  }
  /* 多起点时，pool 是所有起点的零件并集——问「蚯蚓为什么不能动」时
     手头有什么，得看整只蚯蚓有什么，不是只看某一块肌肉。 */
  const pool = [...new Set(starts.flatMap(s => OPS.parts(s)))];
  /* 外部边也要过一遍 id 解析。LINKS 里写的是 body:骨，这里跑的是 bone|骨——
     不解析的话 topo_sort 拿到的 ids 和边的端点对不上，一条边都收不进来。 */
  const resolvedEdges = (opts.edges || []).map(e => ({ ...e, from: resolveId(e.from), to: resolveId(e.to) }));
  const results = [];
  for (const f of focuses) {
    const strategy = val(f.ask, 'strategy');
    /* 多起点各自走一遍，再合并。单起点就是走一遍。 */
    const r = walk(starts, strategy, { pool, starts, edges: resolvedEdges });
    results.push({ ask: f.ask, hit: f.hit, weight: f.w, ...r });
  }
  return { question, focuses, results, unresolved };
}

export { E, nm, val, who, OPS };
