/**
 * 物理世界层 —— 量带身份，同族多实例共存
 *
 * 这一层补的是什么
 * ────────────────
 * 义原层的符号表是「一量一符号」：`{ E_n: -3.4 }`。
 * 原子物理的符号系统却是「一族人共用一个名字 + 下标区分」：
 *   E3 / E2 / E1、ν31 / ν32 / ν21、ΔE(3→1) / ΔE(3→2) / ΔE(2→1)
 * 符号表装不下「E3 和 E2 同时在场」，而真题几乎每道都要两个能级同场。
 *
 * 上一轮（R-P63）靠编排层「实例化两次再改名」绕过：算 E3 得到 -1.51，
 * 手改成 E_m；算 E2 得到 -3.4，手改成 E_n；再喂给跃迁法则。
 * 能通，但每一步都要人写。三条 GAP 全在这。
 *
 * 这一层的答案是：**量不是数，是带身份的实例。**
 *   符号表回答「E_n 现在是多少」
 *   世界回答「E3 算过、E2 算过、它们之间的差也算过，各是哪一步算出来的」
 *
 * 为什么放在世界层
 * ────────────────
 * 几何世界层（world_geom.js）早就在用「点名区分实例」了：
 *   measureShape('cube', { kind:'dist', points:['A','C1'] })
 * 顶点名 A、A1、B1 就是身份，A 和 A1 天然共存，没人觉得这是问题。
 * 物理这边一直用符号表，于是同一个「一族人」只能活一个。
 *
 * **同一个机制，几何用对了，物理没用上。这就是要整合的东西。**
 *
 * 接口和几何世界层对齐（world_geom.js 开头就写了「将来物理也装这一层，
 * 接口形状不变 —— 变的只是实例里装什么」）：
 *   build(name, given)            造世界（给定题面已知量）
 *   spawn(world, law, bind, opts) 在世界里算一步，产出一个实例
 *   measure(world, query)         在世界里量一个量（= 找实例或 spawn）
 *   verify(world)                 对账：每个实例能不能用它的 bind 重算一遍
 *
 * 关键区别：几何的实例是坐标（静态），物理的实例是「算过的一步」（有来历）。
 * 所以物理的实例必须带 law 和 bind —— 不带就丢了身份，又变回一个数。
 *
 * 引用
 * ────
 * bind 里的值可以是 `'@E3'`，表示「引用世界里 id 为 E3 的实例的值」。
 * 这就是「同族多实例」的落点：跃迁法则吃两个能级，这两个能级不是两个数，
 * 是两个实例的引用。数一旦变成数，身份就丢了 —— 12.09 是哪来的？E3−E1 还是别的？
 * 世界里保留身份，才能回答「这两个数能不能相减」。
 *
 * 不动的东西
 * ──────────
 * 123 条法则一条不改，calc/symbols 语义不改，calcPhys 不改。
 * 这一层只是**换了一种调用方式**：把「符号→数」换成「id→实例→数」。
 */

import { calcPhys, physLaw, setSememes } from './school_phys.js';
import { inferFamilies } from './phys_dim.js';
import fs from 'fs';

/* ══════════ 零、把库装进来（惰性）══════════
 *
 * 和 world_geom.js 的 ensureSem() 同一个理由：不在模块顶层读库。
 * 顶层读会让「谁先 import 谁赢」决定库的状态 —— 测试文件里 setSememes 换个顺序，
 * 结果就变。惰性加载保证第一次真正用法则时才装，装完缓存。
 */
let _FAM = null;
/** 同类关系（哪些符号是同一类量）—— 从公式结构推，不是人标注的。
 *  缓存：推一次要扫 120 条法则的 400 多个表达式，每题都推没必要。 */
export function families() {
  if (!_FAM) _FAM = inferFamilies(ensureSem());
  return _FAM;
}

let _ENT = null;
function ensureSem() {
  if (_ENT) return _ENT;
  _ENT = JSON.parse(fs.readFileSync(new URL('./core/sememes.json', import.meta.url), 'utf8')).entries;
  setSememes(_ENT);
  return _ENT;
}

/* ══════════ 一、造世界 ══════════ */

/**
 * 造一个世界。
 *   name  世界名，对齐 sememes 的 world 字段（science:physics:quantum 等）
 *   given 题面给的量。可以是 { n:3 }，也可以是 { E3: -1.51 } 这种带名给的。
 *
 * given 和 entities 分开存，因为它们是两件事：
 *   given 是「题面说的」，不可推导、不可重算，错了只能改题面
 *   entities 是「世界里算出来的」，每一步都有来历，可以 verify 重算
 * 混在一起的话，对账时会把题面给的数当成推导结果去重算，必然失败。
 */
/* ══════════ 世界的常量 ══════════
 *
 * 常量不属于题面，属于世界。
 *
 * 「半衰期为 110 分钟」是题面给的，「普朗克常量 = 6.626e-34」不是 —— 后者
 * 换一道题还是这个数，它挂在「量子世界」上。上一轮实测（_t_real_nuclear.mjs）
 * 是手工往 base 里塞 hp 和 c 的，每题都要记得塞，忘一次就报「凑不出出口」，
 * 看起来像缺法则。
 *
 * 常量按世界分装：量子世界有 hp/c，力学世界有 g/G，热学有 k/R/NA。
 * 不分装的话，把 g 带进量子世界，「凑得出出口」的判定会变宽 —— 一条本该
 * 缺参报错的法则被悄悄算出一个错值，比报错难查得多。
 *
 * e 不在表里：求值器里 e 是自然对数底（R-P42），元电荷必须走别名。
 */
const WORLD_CONST = {
  'science:physics:quantum': {
    hp: 6.62607015e-34, c: 299792458, hbar: 1.054571817e-34,
    me: 9.1093837015e-31, eV: 1.602176634e-19,
  },
  'science:physics:classical': { g: 9.8, G: 6.67430e-11 },
  'science:physics:thermodynamics': { k: 1.380649e-23, R: 8.314462618, NA: 6.02214076e23 },
  'science:physics:electromagnetism': { k: 8.9875517923e9, eps0: 8.8541878128e-12, mu0: 1.25663706212e-6 },
  'science:physics:optics': { c: 299792458 },
  'science:physics:nuclear': { hp: 6.62607015e-34, c: 299792458, eV: 1.602176634e-19, u: 1.66053906660e-27 },
};

export function build(name = 'science:physics:classical', given = {}) {
  return { name, const: { ...(WORLD_CONST[name] || {}) }, given: { ...given }, entities: [], seq: 0 };
}

/** 世界自带哪些常量 —— 让调用方能看一眼，不用猜。 */
export function constantsOf(name) {
  return { ...(WORLD_CONST[name] || {}) };
}

/* ══════════ 二、引用与查找 ══════════ */

/** '@E3' → E3 的值。找不到就抛，不返回 undefined ——
 *  undefined 混进 calcPhys 会被当成「这个符号没给」，报的是「凑不出出口」，
 *  看起来像缺法则，实际是引用写错了（R-P60② 同一类）。 */
export function readRef(world, ref) {
  const id = ref.startsWith('@') ? ref.slice(1) : ref;
  const e = find(world, id);
  if (e) return e.value;
  if (world.given && id in world.given) return world.given[id];
  if (world.const && id in world.const) return world.const[id];
  throw new Error(`世界里没有「${id}」（既不是实例、已知量，也不是常量）`);
}

/**
 * 把 bind 里的一个值解析成数。
 *
 * 三种写法：
 *   3.5                          直接给数
 *   '@E3'                        引用实例的值
 *   { ref: '@dE31', scale: EV }  引用 + 换算
 *
 * 为什么第三种要保留成对象、不能提前乘好：乘完就变成一个数，身份没了 ——
 * 对账时不知道这个数是从 dE31 来的还是从别处来的，也不知道它被乘过什么。
 * 保留 {ref, scale} 之后，verify 能按同样的方式重算一遍，身份和换算都留痕。
 *
 * 换算为什么必须显式：ΔE 的出口单位是 eV（E_n = −13.6/n²），hp 是 J·s。
 * 直接相除是 eV/(J·s)，量纲错，数差 1e19 倍，但 calc 不会报错 —— 它只认符号。
 * 这是**量纲**问题，世界层不替你猜单位，只提供「引用 + 换算」这个写法。
 */
export function resolveVal(world, v) {
  if (typeof v === 'string' && v.startsWith('@')) return readRef(world, v);
  if (v && typeof v === 'object' && typeof v.ref === 'string') {
    let x = readRef(world, v.ref);
    if (v.scale != null) x *= v.scale;
    if (v.offset != null) x += v.offset;
    return x;
  }
  return v;
}

export function find(world, id) {
  return world.entities.find(e => e.id === id) || null;
}

/** 同族：同一条法则产出的所有实例。题一要三个能级，就是 entitiesOf(world, 'phys_hydrogen_level')。 */
export function entitiesOf(world, law) {
  return world.entities.filter(e => e.law === law);
}

/** 提供同一个输出量的所有实例（可能是同族的不同下标，也可能是不同法则的巧合）。 */
export function family(world, out) {
  return world.entities.filter(e => e.out === out);
}

/* ══════════ 三、造实例 ══════════ */

/**
 * 在世界里算一步。
 *
 *   law  法则名
 *   bind 绑定。值是数，或者是 '@id' 引用
 *   opts.id    实例身份。不给就自动生成（law@参数），题面写了 E3 就该给 'E3'
 *   opts.skip  不当作出口去算的符号（透传给 calcPhys，一般不用）
 *
 * 返回 { ok, entity }。失败不抛，把原因带回来 —— 世界里「这一步算不出」是正常情况，
 * 搜索时要靠它判断分支，抛异常会让整棵树断掉。
 */
export function spawn(world, law, bind, opts = {}) {
  ensureSem();
  const L = physLaw(law);
  if (!L) return { ok: false, reason: `库里没有法则「${law}」` };

  /* 常量先垫底，题面给的量覆盖它，bind 再覆盖 —— 三层顺序不能反。
     反了的话，「题面说 g=10」会被世界默认的 9.8 盖掉，
     算出来的数看着对，其实用的是另一个 g。 */
  const resolved = { ...(world.const || {}), ...(world.given || {}) };
  try {
    for (const [k, v] of Object.entries(bind)) resolved[k] = resolveVal(world, v);
  } catch (e) {
    return { ok: false, reason: e.message };
  }

  const r = calcPhys(law, resolved, opts.skip ? { skip: opts.skip } : {});
  if (!r.ok || r.out == null) return { ok: false, reason: r.reason || '算不出出口' };

  const id = opts.id || `${law}@${JSON.stringify(resolved)}`;
  const entity = {
    id,
    law,
    bind: { ...bind },
    resolved,
    out: r.out,
    value: r.value,
    form: r.form || L.form || null,
    zh: L.zh || law.split('|')[1] || law,
  };
  world.entities.push(entity);
  world.seq++;
  return { ok: true, entity, ...r };
}

/**
 * 在世界里量一个量。
 *
 * 和 spawn 的差别只在语义：spawn 是「算一步」，measure 是「我要这个量」。
 * 世界里已经有同 id 的实例就直接返回，不重算 —— 这是「世界」和「每次重算」的差别：
 * 重算会得到一个新实例，同一个量在世界里出现两次，对账时说不清哪个是真的。
 */
export function measure(world, law, bind, opts = {}) {
  const id = opts.id;
  if (id) {
    const e = find(world, id);
    if (e) return { ok: true, entity: e, cached: true };
  }
  return spawn(world, law, bind, opts);
}

/* ══════════ 四、同族批量造 ══════════ */

/**
 * 一次造一族实例 —— 这是题一「三个能级」最常用的写法。
 *
 *   familyOf(world, 'phys_hydrogen_level', { n: [1,2,3] }, idFn)
 *
 * idFn 决定身份。默认用「主参数值」，即 n=3 → 'E3'。
 * 题面写 E3、E2、E1 时，id 就该是 E3、E2、E1 —— 身份来自题面，不是引擎编的。
 */
export function familyOf(world, law, axes, idFn) {
  const keys = Object.keys(axes);
  const combos = [[]];
  for (const k of keys) {
    const vals = Array.isArray(axes[k]) ? axes[k] : [axes[k]];
    const next = [];
    for (const c of combos) for (const v of vals) next.push([...c, [k, v]]);
    combos.length = 0;
    combos.push(...next);
  }
  const made = [];
  for (const pairs of combos) {
    const bind = Object.fromEntries(pairs);
    const id = idFn ? idFn(bind) : `${law.split('|')[0].replace('phys_', '')}${pairs.map(p => p[1]).join('_')}`;
    const r = spawn(world, law, bind, { id });
    made.push(r.ok ? r.entity : { id, ok: false, reason: r.reason, bind });
  }
  return made;
}

/* ══════════ 五、搜索（世界版 BFS）══════════ */

/**
 * 从已知量出发，搜到目标量。
 *
 * 和旧 BFS 的根本区别：状态是**实例列表**，不是符号表。
 *   旧：{ known: { E_n: -3.4 } } —— 同族只能活一个，E3 算出后 E2 再也进不来
 *   新：{ ents: [E3, E2, E1] } —— 三个都是独立实例，各带身份
 *
 * 扩展一步 = 挑一条法则 + 从「given + 已有实例」里凑齐它的输入，spawn 一个新实例。
 * 同族多个时（比如两个 E_n 实例），每种组合都试 —— 组合爆炸靠 maxNodes 和
 * 优先用已有实例来压。
 *
 * opts.allow  额外允许用的法则（一般用 world 自己的法则组）
 * opts.maxNodes 上限
 */
export function search(world0, target, opts = {}) {
  ensureSem();
  const maxNodes = opts.maxNodes || 3000;
  const laws = opts.laws || null;
  /* 起点带上世界已有的实例 —— 世界是累积的，不是每次从零搜。
     不这么做的话，「三个能级已经造好，现在找 ΔE」这条路走不通：
     从 n=3 出发只能得到 E3 一个能级，而 ΔE 要两个能级同场，
     于是永远凑不出 E_m，搜索空转（上一版 nodes:2 就是这个）。 */
  const start = { given: { ...world0.given }, ents: [...world0.entities] };

  const avail = (st) => {
    // 符号 → 可用值来源。given 优先，实例其次。
    const map = {};
    for (const [k, v] of Object.entries(st.given)) (map[k] = map[k] || []).push({ from: 'given', id: k, value: v });
    for (const e of st.ents) (map[e.out] = map[e.out] || []).push({ from: 'entity', id: e.id, value: e.value });
    return map;
  };

  const seen = new Set();
  const q = [start];
  let n = 0;

  while (q.length && n++ < maxNodes) {
    const st = q.shift();
    const hit = st.ents.find(e => e.out === target);
    if (hit) return { ok: true, path: st.ents, nodes: n, value: hit.value };

    const key = st.ents.map(e => e.id).sort().join('|') + '#' + JSON.stringify(st.given);
    if (seen.has(key)) continue;
    seen.add(key);

    const map = avail(st);

    /* 角色补齐：符号位没有精确匹配时，找它的同类符号借实例。
     *
     * 世界里 E1/E2/E3 的 out 都是 `E_n`，而跃迁法则要 `E_m` 和 `E_n` 两个名字 ——
     * 一个符号位装不下两个角色。这是「同族多实例」的第二层：
     * 第一层是身份（谁是谁，世界层解决），第二层是角色（这次谁当 E_m）。
     *
     * 角色不靠人配，靠量纲推理（phys_dim.js）：
     *   `dE = E_m − E_n` 能相减 ⇒ E_m 与 E_n 同类 ⇒ E_n 的实例可以填 E_m 的位。
     * 这不是猜 —— 判据是「能不能出现在同一个加减号两边」，是公式结构给的硬约束。
     * 上一版让人写 roles 表，等于每换一条法则配一次，配错了搜出来的链条
     * 看着完全合理（只是把 E3 减了它自己）。角色分配必须自己算。
     */
    const fam = families();
    for (const role of Object.keys(opts.roles || {})) { /* 兼容旧调用，已不需要 */ }
    const needAll = new Set();
    for (const law of (laws || allPhysLaws())) {
      const L = physLaw(law);
      if (L && L.calc) for (const ent of lawEntries(L)) ent.need.forEach(x => needAll.add(x));
    }
    for (const role of needAll) {
      if (map[role] && map[role].length) continue;
      for (const mate of fam.matesOf(role)) {
        if (mate !== role && map[mate] && map[mate].length) { map[role] = map[mate]; break; }
      }
    }

    const lawList = laws || allPhysLaws();
    for (const law of lawList) {
      const L = physLaw(law);
      if (!L || !L.calc) continue;

      /* 按出口分组，逐个出口试 —— 不能要求「这条法则的全部符号都齐」。
         phys_hydrogen_level 的 calc 有两个出口（E_n 和 n），要算 E_n 只需要 n；
         按「全部符号齐」判，就必须同时有 n 和 E_n 才肯动，于是从 n 永远走不出去。
         这就是上一版 search 只走 1 步的原因。 */
      for (const ent of lawEntries(L)) {
        const need = ent.need;
        if (!need.length) continue;
        if (!need.every(s => map[s] && map[s].length)) continue;

        // 每种取值组合都试（同族多实例在这里分开）
        const choices = need.map(s => map[s]);
        for (const combo of cartesian(choices, 24)) {
          /* 同一实例不能同时占两个符号位 —— 自动判，不用人声明。
           *
           * 「E_m − E_n」如果两边都取 E1，得到 ΔE = 0，数值上完全合法，
           * 但物理上没意义（同一能级没有跃迁）。符号表看不出这件事：
           * 它只看到两个 −13.6，不知道这俩是不是同一个。世界知道 —— 因为量带身份。
           *
           * 这不是「可选的补丁」，是世界层比符号表多出来的能力之一：
           * 同一个量在一条公式里出现两次，等于自减或自乘，永远错。
           */
          const used = new Set();
          let dup = false;
          for (const c of combo) {
            if (c.from !== 'entity') continue;
            if (used.has(c.id)) { dup = true; break; }
            used.add(c.id);
          }
          if (dup) continue;

          const bind = {};
          need.forEach((s, i) => { bind[s] = combo[i].value; });
          const tmp = { name: world0.name, const: world0.const, given: st.given, entities: [], seq: 0 };
          // 把已有实例搬进临时世界，让引用可解析
          for (const e of st.ents) tmp.entities.push(e);
          const r = spawn(tmp, law, bind, {
            id: `${law.split('|')[0]}.${ent.out}@${need.map((s, i) => s + '=' + fmt(combo[i].value)).join(',')}`,
          });
          if (!r.ok) continue;
          if (r.out !== ent.out) continue; // 算出了别的出口，不是这一支
          // 已经有同 id 的实例就跳过（不重复造）
          if (st.ents.some(e => e.id === r.entity.id)) continue;
          q.push({ given: st.given, ents: [...st.ents, r.entity] });
        }
      }
    }
  }
  return { ok: false, nodes: n };
}

const fmt = (v) => (typeof v === 'number' ? Number(v).toPrecision(8) : String(v));

function cartesian(lists, cap) {
  const out = [[]];
  for (const l of lists) {
    const next = [];
    for (const c of out) for (const v of l) { next.push([...c, v]); if (next.length > cap) return next.slice(0, cap); }
    out.length = 0;
    out.push(...next);
  }
  return out;
}

/**
 * 把一条法则拆成「出口 → 输入」的列表。
 *
 * 一条法则可以有多个出口（phys_hydrogen_level：E_n 和 n；F=ma：F、a、m）。
 * 每个出口要的输入不一样 —— 算 E_n 只要 n，算 n 只要 E_n。
 * 搜索必须按出口走，不能按法则整体走，否则「多出口」这件事在搜索里就丢了。
 */
function lawEntries(L) {
  const c = L.calc;
  if (!c) return [];
  const out = [];
  const one = (expr) => {
    const ids = new Set();
    const CONST = new Set(['pi', 'e']);
    for (const m of String(expr).matchAll(/[a-zA-Z_][a-zA-Z0-9_]*/g)) {
      const id = m[0];
      if (CONST.has(id)) continue;
      if (new RegExp('\\b' + id + '\\s*\\(').test(expr)) continue; // 函数名
      ids.add(id);
    }
    return [...ids];
  };
  if (typeof c === 'string') return [{ out: L.def && L.def.result, need: one(c) }];
  for (const [k, v] of Object.entries(c)) {
    const cands = Array.isArray(v) ? v : [v];
    for (const x of cands) {
      const expr = typeof x === 'string' ? x : (x && x.expr);
      if (typeof expr === 'string') out.push({ out: k, need: one(expr) });
    }
  }
  return out;
}

let _allLaws = null;
function allPhysLaws() {
  if (_allLaws) return _allLaws;
  const ENT = ensureSem();
  _allLaws = Object.keys(ENT).filter(k => {
    const e = ENT[k];
    return e && e.for_calc && String(e.for_calc).startsWith('phys_') && e.calc;
  }).map(k => k.split('|')[0]);
  return _allLaws;
}

/* ══════════ 六、对账 ══════════ */

/**
 * 每个实例能不能用它的 bind 重算一遍。
 *
 * 这是世界层存在的理由之一：一个数从哪来的，世界知道。
 * 几何世界层的 verify 是把坐标重新量一遍；物理这边是把 bind 重新代一遍。
 * 重算不上说明两件事之一：引用解析错了，或者世界被外部改过。
 */
export function verify(world) {
  ensureSem();
  const bad = [];
  for (const e of world.entities) {
    /* 重算用 resolved 而不是重解 bind：bind 里只有调用方给的（含引用），
       常量不在里面。重解一遍会漏掉常量，本该算得出的法则变成「凑不出出口」，
       对账报「重算失败」—— 错的是对账逻辑，不是世界。 */
    const resolved = { ...(world.const || {}), ...(world.given || {}) };
    try {
      for (const [k, v] of Object.entries(e.bind)) resolved[k] = resolveVal(world, v);
    } catch (err) {
      bad.push({ id: e.id, why: '引用断了：' + err.message });
      continue;
    }
    const r = calcPhys(e.law, resolved);
    if (!r.ok) { bad.push({ id: e.id, why: '重算失败：' + r.reason }); continue; }
    if (r.out !== e.out) { bad.push({ id: e.id, why: `出口变了：${e.out} → ${r.out}` }); continue; }
    const a = e.value, b = r.value;
    const same = (typeof a === 'number' && typeof b === 'number')
      ? Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b))
      : a === b;
    if (!same) bad.push({ id: e.id, why: `值对不上：${a} ≠ ${b}` });
  }
  // 身份唯一性：同一个 id 出现两次，世界里就有两个「E3」
  const ids = world.entities.map(e => e.id);
  const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
  if (dup.length) bad.push({ id: dup.join(','), why: '身份重复' });
  return { ok: bad.length === 0, bad, count: world.entities.length };
}

/* ══════════ 七、出话 ══════════ */

/**
 * 把世界说成人话 —— 对齐 world_scene.js 的 describeScene。
 *
 * 一份世界两个出口：这里是「说」，渲染留给将来的世界图。
 * 两边都从同一份数据出，改一个量，图和话一起变。
 */
export function describeWorld(world) {
  const lines = [];
  const cst = Object.keys(world.const || {});
  lines.push(`【${world.name}】常量 ${cst.length} 个，已知 ${Object.keys(world.given).length} 个量，推出 ${world.entities.length} 个`);
  if (cst.length) lines.push('  常量：' + cst.join('、'));
  if (Object.keys(world.given).length) {
    lines.push('  已知：' + Object.entries(world.given).map(([k, v]) => `${k} = ${fmtNum(v)}`).join('，'));
  }
  for (const e of world.entities) {
    const from = Object.entries(e.bind).map(([k, v]) =>
      typeof v === 'string' && v.startsWith('@') ? `${k} ← ${v.slice(1)}` : `${k}=${fmtNum(v)}`).join('，');
    lines.push(`  ${e.id} = ${fmtNum(e.value)}　（${e.zh}：${from}）`);
  }
  return lines.join('\n');
}

function fmtNum(v) {
  if (typeof v !== 'number') return String(v);
  const a = Math.abs(v);
  if (a !== 0 && (a < 1e-3 || a >= 1e5)) return v.toExponential(4);
  return String(Number(v.toPrecision(6)));
}
