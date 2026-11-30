/* gap.mjs —— P5 闭环第一步：发现缺口
 *
 * 「缺口」的定义：一个概念在库里存在，但它该有的法则没有。
 *   反过来说，一个概念**不需要**法则时不算缺口 —— 「氢」不需要 procedure，
 *   「选择排序」需要。所以这里不能只看「无法则」，得看这个概念的家族要不要法则。
 *
 * 家族判据用 up 链：up 里出现 algorithm|算法 / function|函数 这类「需要法则」的根，
 *   才算该有法则。名词性概念（元素、地区、人名）up 链上不挂这些根，天然不算缺口。
 *
 * 这是 P5 的第一刀，也是整个自举的入口：不知道该补什么，后面三步都无从谈起。
 */

/** 哪些 def.kind 算「这条义原已经是法则」。
 *
 *  不能只看 for_calc：procedure 义原根本不写 for_calc（它不走文本公式通道），
 *  只写 def.kind = 'procedure'。漏了这条，所有算法义原都会被误报成缺口。 */
const LAW_KINDS = new Set(['procedure', 'calc', 'sum', 'integral', 'formula']);

/** 哪些 up 根意味着「这个家族应该有法则」。
 *
 *  这是「该不该有」的判据，不是「有没有」的判据。
 *  「氢」有 up（chemical_element|元素），但元素不需要 procedure —— 它需要的是数据。
 *  把「没法则」一律当缺口，会报出 3277 条噪音，真正该补的几十条淹在里面。 */
const LAW_FAMILIES = new Set([
  'algorithm|算法',
  'function|函数',
  'law|定律',
  'Formula|公式',
]);

export function hasLaw(v) {
  if (!v) return false;
  if (v.for_calc) return true;
  if (v.identity || v.form) return true;
  if (v.def && LAW_KINDS.has(v.def.kind)) return true;
  return false;
}

/** 按名字找承载它的义原。key 是 `en|zh`，也允许只给一半。
 *
 *  不筛「概念义原」—— 这个库里没有独立的概念层：procedure 义原自己就是
 *  「概念 + 法则」合体（key 是 proc_selection_sort|选择排序，about 指向 algorithm|算法）。
 *  早先这里筛了「非法则的才算概念」，结果「选择排序」查出来是空 —— 因为库里
 *  压根没有一条叫这个名字的纯概念义原。判据得改成「这个 key 自己是不是法则」。
 */
export function findKey(E, name) {
  if (E[name]) return name;
  const hits = [];
  for (const k of Object.keys(E)) {
    const v = E[k];
    if (!v) continue;
    const [en, zh] = k.split('|');
    if (en === name || zh === name || v.en === name || v.zh === name) hits.push(k);
  }
  if (hits.length > 1) {
    // 有法则义原也有纯概念义原时，优先纯概念（它才是「缺口」的载体）
    const nonLaw = hits.filter(k => !hasLaw(E[k]));
    if (nonLaw.length === 1) return nonLaw[0];
    throw new Error(`「${name}」在库里有 ${hits.length} 个同名义原：${hits.join(' / ')} —— ` +
      `名字不够唯一，得给全 key`);
  }
  return hits[0] || null;
}

/** 找某个概念的法则义原。
 *
 *  三种承载形态：
 *   ① 这个 key 自己就是法则（procedure 义原的常态）；
 *   ② 有独立法则义原，about 指向这个概念（化学 struct / 数学 solve 走这条）；
 *   ③ for_calc 里点名了这个概念。
 *  为什么不用「名字包含」：选择排序和插入排序名字都含「排序」，
 *  用包含匹配会把兄弟算法算成同一个概念的法则 —— 那等于自己给自己发合格证。
 */
export function findLaws(E, conceptKey) {
  const v0 = E[conceptKey];
  const out = [];
  if (v0 && hasLaw(v0)) out.push(conceptKey);
  for (const [k, v] of Object.entries(E)) {
    if (!v || !hasLaw(v) || k === conceptKey) continue;
    const about = (v.def && v.def.about) || v.about;
    if (about === conceptKey) out.push(k);
  }
  return out;
}

/** 这个概念「该不该有法则」。看 up 链上有没有需要法则的根。 */
export function needsLaw(E, conceptKey) {
  const v = E[conceptKey];
  if (!v) return { need: false, why: '库里没有这个概念' };
  const chain = [];
  const seen = new Set();
  const walk = (k) => {
    if (!k || seen.has(k)) return false;
    seen.add(k);
    if (LAW_FAMILIES.has(k)) return true;
    const p = E[k];
    if (!p) return false;
    for (const u of p.up || []) if (walk(u)) return true;
    return false;
  };
  const hit = (v.up || []).some(u => walk(u));
  return { need: hit, why: hit ? `up 链挂到了需要法则的根（${(v.up || []).join(', ')}）` : 'up 链上没有需要法则的根' };
}

/** 扫一个名字，出缺口报告。 */
export function scanOne(E, name) {
  const key = findKey(E, name);
  if (!key) return { name, conceptKey: null, gap: 'no_concept', laws: [], need: null };
  const laws = findLaws(E, key);
  const need = needsLaw(E, key);
  const gap = laws.length ? 'ok' : (need.need ? 'no_law' : 'not_applicable');
  return { name, conceptKey: key, concept: E[key], laws, need, gap };
}

/** 扫一批名字。 */
export function scanMany(E, names) {
  return names.map(n => scanOne(E, n));
}

/** 扫整个库，出「该有法则却没有」的清单。 */
export function scanAll(E) {
  const out = [];
  for (const k of Object.keys(E)) {
    const v = E[k];
    if (!v || hasLaw(v)) continue;
    const need = needsLaw(E, k);
    if (!need.need) continue;
    const laws = findLaws(E, k);
    if (laws.length) continue;
    out.push({ conceptKey: k, up: v.up || [], why: need.why });
  }
  return out;
}
