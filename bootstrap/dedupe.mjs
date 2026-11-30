/* dedupe.mjs —— P5 闭环第四步前半：查重
 *
 * 查重不是「名字不一样就放行」。库里现在 4294 条，重名、重义、重结构三种都可能撞：
 *   重名   同一个 zh 或 en 已经在（改名重录）
 *   重义   同 about + 同 kind + 同结构（换个名字抄一遍）
 *   重键   key 直接撞（覆盖写，最危险 —— 会静默把老义原冲掉）
 *
 * 判定顺序按严重度：重键 > 重名 > 重结构。三者都是「不许落库」，
 * 但报出来的理由不同 —— 理由不同才知道该改名字还是该改结构。
 */

/** 简单结构指纹：djb2 over 规范化的 JSON。
 *  不用 crypto —— 这里只要「一样不一样」，不要抗碰撞。 */
function fp(s) {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(16);
}

/** 把 steps 规范化成可比较的串。只留结构，不留无关字段。 */
export function shapeOf(def) {
  const shape = (l) => (l || []).map(st => {
    const o = { op: st.op };
    for (const k of ['var', 'list', 'proc', 'cond', 'expr', 'from', 'to']) if (st[k] != null) o[k] = String(st[k]);
    if (st.then) o.then = shape(st.then);
    if (st.else) o.else = shape(st.else);
    if (st.body) o.body = shape(st.body);
    return o;
  });
  return JSON.stringify({ params: def.params || [], init: Object.keys(def.init || {}).sort(), steps: shape(def.steps) });
}

/** 查重。
 *
 *  @param E  现有义原表
 *  @param cand  候选，{ key, zh, en, def }
 *  @return { dup: bool, hits: [{ kind, key, why }] }
 */
export function checkDup(E, cand) {
  const hits = [];
  const key = cand.key;
  const zh = cand.zh || (key.includes('|') ? key.split('|')[1] : key);
  const en = cand.en || (key.includes('|') ? key.split('|')[0] : '');
  const about = cand.def && cand.def.about;
  const myShape = cand.def ? shapeOf(cand.def) : null;

  if (E[key]) {
    hits.push({ kind: '重键', key, why: `库里已经有 ${key} —— 落库会直接覆盖它` });
  }

  for (const [k, v] of Object.entries(E)) {
    if (!v || k === key) continue;
    if (zh && (v.zh === zh)) {
      hits.push({ kind: '重名', key: k, why: `中文名「${zh}」已被 ${k} 占用` });
    } else if (en && v.en && String(v.en).toLowerCase() === String(en).toLowerCase()) {
      hits.push({ kind: '重名', key: k, why: `英文名「${en}」已被 ${k} 占用` });
    }
    if (myShape && about && v.def && typeof v.def === 'object' && v.def.kind === 'procedure'
        && v.def.about === about && shapeOf(v.def) === myShape) {
      hits.push({ kind: '重结构', key: k, why: `和 ${k} 的 steps 结构逐字相同（同 about「${about}」）` });
    }
  }

  return { dup: hits.length > 0, hits };
}

/** 和兄弟算法的结构相似度 —— 不是查重，是「你抄了多少」。
 *  两条排序的结构本来就像，相似度高不一定是错；但逐字相同一定是没改。
 *  这里只报数，不下判定。 */
export function similarity(E, cand, siblingKey) {
  const sib = E[siblingKey];
  if (!sib || !sib.def || !cand.def) return null;
  // shapeOf 已经返回 JSON 串，不能再 stringify 一次 —— 会把引号转义掉，正则就匹配不到算子。
  const a = shapeOf(cand.def);
  const b = shapeOf(sib.def);
  if (a === b) return { ratio: 1, note: '和兄弟结构逐字相同' };
  const ta = a.match(/"op":"[a-z]+"/g) || [];
  const tb = b.match(/"op":"[a-z]+"/g) || [];
  const cnt = new Map();
  for (const t of tb) cnt.set(t, (cnt.get(t) || 0) + 1);
  let same = 0;
  for (const t of ta) { const c = cnt.get(t) || 0; if (c > 0) { same++; cnt.set(t, c - 1); } }
  const ratio = (2 * same) / (ta.length + tb.length || 1);
  return { ratio, note: `算子序列重合度 ${(ratio * 100).toFixed(0)}%（${ta.length} vs ${tb.length} 个算子）` };
}
