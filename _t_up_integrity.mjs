/* 义原网络完整性 —— up / composition / creation 里的引用必须真实存在。
 *
 * 为什么单独测这个：
 *   这些引用指向不存在的 key 时，引擎一声不吭。
 *   chain.js 建图会给不存在的节点建一条悬空边，
 *   loader 的 childrenOf 从反向索引里查不到子义原，
 *   于是「展开图的上位是平面图形」这件事在语义网络里等于不存在 ——
 *   不报错，就是查不到，和「这条知识本来就没有」长得一模一样。
 *
 *   2026-11-21 查出来的实况：37 种目标、100 条义原的 up 是断的。
 *   没有一条是「删过义原」造成的，全是引用名写错：
 *     coord|坐标          → 实际叫 coord_pair|坐标
 *     Relation|关系       → 实际叫 Relationship|关系
 *     conic|圆锥曲线      → 实际叫 conic_section|圆锥曲线
 *     distance|距离       → 实际叫 Distance|距离（大小写）
 *     积分 / 极限 / 不等式 → 只写了中文，没写 en|zh 的完整形式
 *   另外 6 种是真缺类别义原（平面图形 / 根式 / 频数分布 / 投影 / 组合数 / 截面），
 *   补了 6 条空的类别节点挂上。
 *
 *   这个测试守的是「引用闭合」这一条不变式：任何跨义原的指针，
 *   目标必须存在。加新义原时手滑写错一个字母，这里立刻红。
 */

import fs from 'node:fs';

const J = JSON.parse(fs.readFileSync(new URL('./core/sememes.json', import.meta.url), 'utf8'));
const E = J.entries || J;
const has = (k) => Object.prototype.hasOwnProperty.call(E, k);

let ok = 0, fail = 0;
const say = (pass, name, extra = '') => {
  console.log(`${pass ? '✓' : '✗'} ${name}${extra ? '  ' + extra : ''}`);
  pass ? ok++ : fail++;
};

/* ① up —— 上位义原 */
{
  const miss = {};
  for (const [k, v] of Object.entries(E)) {
    if (!Array.isArray(v.up)) continue;
    for (const u of v.up) if (!has(u)) (miss[u] = miss[u] || []).push(k);
  }
  const keys = Object.keys(miss);
  const total = new Set(keys.flatMap(k => miss[k])).size;
  say(keys.length === 0, 'up 引用全部有目标',
    keys.length ? `${keys.length} 种断链、${total} 条义原受影响：` +
      keys.slice(0, 4).map(k => `${k}(x${miss[k].length}, 例 ${miss[k][0]})`).join(' | ') : '0 断链');
}

/* ② composition —— 组合义原的组成部分 */
{
  const comp = J.composition || {};
  const miss = [];
  for (const [whole, parts] of Object.entries(comp)) {
    if (!has(whole)) miss.push(`整体 ${whole}`);
    for (const p of (parts || [])) if (!has(p)) miss.push(`${p}（属于 ${whole}）`);
  }
  say(miss.length === 0, 'composition 引用全部有目标',
    miss.length ? `${miss.length} 处：${miss.slice(0, 4).join(' | ')}` : `${Object.keys(comp).length} 组`);
}

/* ③ creation —— 创造关系（谁由谁产生） */
{
  const cre = J.creation || {};
  const miss = [];
  for (const [made, by] of Object.entries(cre)) {
    if (!has(made)) miss.push(`产物 ${made}`);
    for (const b of (by || [])) if (!has(b)) miss.push(`${b}（产出 ${made}）`);
  }
  say(miss.length === 0, 'creation 引用全部有目标',
    miss.length ? `${miss.length} 处：${miss.slice(0, 4).join(' | ')}` : `${Object.keys(cre).length} 组`);
}

/* ④ 自引用 —— 自己当自己的上位，会让 sememeChain 走成死循环（有 maxDepth 兜着，但语义上就是错的） */
{
  const self = [];
  for (const [k, v] of Object.entries(E)) {
    if (Array.isArray(v.up) && v.up.includes(k)) self.push(k);
  }
  say(self.length === 0, '没有义原把自己当上位', self.length ? self.slice(0, 4).join(' | ') : '0 条');
}

/* ⑤ 每个义原的 up 链都能走到根（允许自然语言义原没有 up） */
{
  const bad = [];
  for (const k of Object.keys(E)) {
    let cur = k, depth = 0, seen = new Set();
    while (E[cur] && Array.isArray(E[cur].up) && E[cur].up.length && depth < 64) {
      cur = E[cur].up[0];
      if (seen.has(cur)) { bad.push(`${k}（环：${cur}）`); break; }
      seen.add(cur);
      depth++;
    }
    if (depth >= 64) bad.push(`${k}（链过长）`);
  }
  say(bad.length === 0, 'up 链都能终止', bad.length ? `${bad.length} 条：${bad.slice(0, 3).join(' | ')}` : `${Object.keys(E).length} 条全部可终止`);
}

/* ⑥ 谓词义原闭合 —— 结论和前提里出现的每个谓词，都得有个义原认领它。
 *
 *   判据两种任一即可：
 *     ① 存在同名 key，形如 `pred|中文名`（谓词义原，纯概念节点）
 *     ② 某个义原的 concludes 是 `pred(...)`（这条法则定义了这个谓词）
 *
 *   为什么重要：谓词没有义原，等于「这个词在语义网络里没有概念」。
 *   parse / unify 照样跑（它们不查义原），所以推理不受影响 ——
 *   但 chain 建图时那个谓词节点是空的，childrenOf 问「哪些义原有这个上位」
 *   永远空，推理链的语义解释在这里断掉，而且不报错。
 *
 *   2026-11-21 查出来 10 个谓词没义原：corner（三垂足，10 处引用）、
 *   cyl / frustum（圆柱圆台，只有中文概念节点、没有带参数的谓词）、
 *   isosceles_tri / on_gen / on_sphere / perp_line / rev / sec_dist / gen_pt。
 *   补了 10 条纯概念节点，参数含义写在 note 里。
 */
{
  const predOf = (s) => { const m = /^\s*([a-z_][a-z0-9_]*)\s*\(/.exec(String(s)); return m ? m[1] : null; };
  const declared = new Set();
  for (const [k, v] of Object.entries(E)) {
    const m = /^([a-z_][a-z0-9_]*)\|/.exec(k);
    if (m) declared.add(m[1]);
    const p = v.concludes ? predOf(v.concludes) : null;
    if (p) declared.add(p);
  }
  const used = new Map();
  for (const [k, v] of Object.entries(E)) {
    const ps = [];
    if (v.concludes) ps.push(v.concludes);
    if (Array.isArray(v.premises)) ps.push(...v.premises);
    for (const s of ps) {
      const p = predOf(s);
      if (p) (used.get(p) || used.set(p, []).get(p)).push(k);
    }
  }
  const miss = [...used.keys()].filter(p => !declared.has(p)).sort();
  say(miss.length === 0, '谓词义原闭合',
    miss.length
      ? `${miss.length} 个谓词没有义原：` + miss.slice(0, 5).map(p => `${p}(x${used.get(p).length}, 例 ${used.get(p)[0]})`).join(' | ')
      : `${used.size} 个谓词全部有义原`);
}

console.log(`\n═══ 通过 ${ok} / 失败 ${fail} ═══`);
process.exit(fail ? 1 : 0);
