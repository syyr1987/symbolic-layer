/**
 * 价态解释链测试（R-C25）
 *
 * 验四件事：
 *   ① 5 条 why 义原都在库里，有 explain、**没有 def** —— def 是「怎么算」，explain 是「为什么」，
 *      混在一起调用方会以为它可执行（R-C25）。
 *   ② chain 里引用的义原**真实存在** —— 链断了就是假解释，比没有更糟。
 *   ③ COMMON_VALENCE 的 whyRef 都能对上义原，且 explain.chain 能顺着 up 往上走到物理层。
 *   ④ 计算路径**完全不受影响** —— 加了解释，化学式结果和 note 一个字都不该变。
 */
import fs from 'node:fs';
import { formulaFromName, formulaFromRadicalName, harvestRadicals, harvestValence } from './lib/chem/naming.mjs';
import { chemCtx } from './lib/chem/registry.mjs';
import { explainWhy } from './lib/chem/index.mjs';

const SEM = JSON.parse(fs.readFileSync('core/sememes.json', 'utf8'));
const E = SEM.entries;
const TXT = fs.readFileSync('ingest/raw/化学九上_layout.txt', 'utf8');
const RAD = harvestRadicals(TXT), VAL = harvestValence(TXT);
const c = chemCtx();

let pass = 0, fail = 0;
const ok = (cond, name, extra = '') => {
  if (cond) { pass++; console.log('  ✓', name); }
  else { fail++; console.log('  ✗', name, extra); }
};

console.log('═══ 一、why 义原存在且不带 def ═══');
const WHY = ['chem_why_multi_valence',
             /* 来路一：多层电子可动 */
             'chem_why_fe_valence', 'chem_why_cu_valence', 'chem_why_mn_valence', 'chem_why_sn_valence',
             /* 来路二：价电子多于 1，能被不同程度给出 */
             'chem_why_c_valence', 'chem_why_n_valence', 'chem_why_p_valence',
             'chem_why_s_valence', 'chem_why_cl_valence'];
for (const id of WHY) {
  const key = Object.keys(E).find(k => k.startsWith(id + '|'));
  ok(!!key, `${id} 在库里`);
  if (!key) continue;
  const s = E[key];
  ok(!s.def, `${id} 没有 def（解释不走算法通道）`);
  ok(!!s.explain?.body, `${id} 有 explain.body`);
  ok(!!s.explain?.stops_at, `${id} 写了 stops_at（到哪停）`);
  ok(!!s.explain?.src_note, `${id} 写了来源（不能伪装成课本）`);
  ok(Array.isArray(s.explain?.chain) && s.explain.chain.length > 0, `${id} 有 chain`);
}

console.log('\n═══ 二、chain 不断链 ═══');
const allChain = new Set();
for (const id of WHY) {
  const key = Object.keys(E).find(k => k.startsWith(id + '|'));
  for (const ref of (E[key]?.explain?.chain || [])) allChain.add(ref);
}
for (const ref of allChain) {
  ok(!!E[ref], `chain 引用「${ref}」真实存在`);
}
ok(allChain.size >= 4, `chain 覆盖 ${allChain.size} 条上游义原`);

console.log('\n═══ 三、up 链能走到物理层 ═══');
const keyOf = (id) => Object.keys(E).find(k => k.startsWith(id + '|'));
const fe = E[keyOf('chem_why_fe_valence')];
ok(fe?.up?.[0]?.startsWith('chem_why_multi_valence'), 'Fe → 多价通则（up 挂对了）');
const multi = E[keyOf('chem_why_multi_valence')];
ok(multi?.up?.[0]?.startsWith('chem_valence_to_formula'), '通则 → 化合价推化学式的根据');
const lvl = E[keyOf('energy_level')];
ok(!!lvl, 'chain 终点 energy_level|能级 在库里');
ok(lvl?.world === 'science:physics:quantum', '能级挂在物理量子域（跨域引用成立）');

console.log('\n═══ 四、whyRef 指针对得上 ═══');
const cases = [
  ['硫酸铜', 'radical', 'chem_why_cu_valence'],
  ['氯化铁', 'name',   'chem_why_fe_valence'],
  ['氯化亚铁', 'name', 'chem_why_fe_valence'],
  ['氧化亚铁', 'name', 'chem_why_fe_valence'],
  ['氧化铜', 'name',   'chem_why_cu_valence'],
  ['高锰酸钾', 'radical', 'chem_why_mn_valence'],
  ['锰酸钾', 'radical', 'chem_why_mn_valence'],
];
for (const [n, how, wantId] of cases) {
  const r = how === 'radical'
    ? formulaFromRadicalName(n, c.elemTable, RAD, VAL)
    : formulaFromName(n, c.elemTable, { valenceTable: VAL });
  ok(r.ok, `${n} 能算`);
  if (!r.ok) continue;
  ok((r.whyRef || '').startsWith(wantId), `${n} 的 whyRef → ${wantId}`, `实际: ${r.whyRef}`);
  ok(!!E[r.whyRef], `${n} 的 whyRef 在义原库里查得到`);
}

console.log('\n═══ 五、计算路径没被污染 ═══');
const must = [
  ['氯化铁', 'FeCl3'], ['氯化亚铁', 'FeCl2'], ['氧化铁', 'Fe2O3'], ['氧化亚铁', 'FeO'],
  ['氧化铜', 'CuO'], ['氯化钠', 'NaCl'], ['二氧化硫', 'SO2'], ['五氧化二磷', 'P2O5'],
  ['四氧化三铁', 'Fe3O4'], ['氧化铝', 'Al2O3'], ['硫化氢', 'H2S'],
];
for (const [n, want] of must) {
  const r = formulaFromName(n, c.elemTable, { valenceTable: VAL });
  ok(r.ok && r.formula === want, `${n} → ${want}`, r.ok ? `实际 ${r.formula}` : r.reason);
}
const mustR = [
  ['氢氧化钠', 'NaOH'], ['碳酸钙', 'CaCO3'], ['硫酸铜', 'CuSO4'], ['硫酸亚铁', 'FeSO4'],
  ['高锰酸钾', 'KMnO4'], ['锰酸钾', 'K2MnO4'], ['氯酸钾', 'KClO3'],
  ['氯化铵', 'NH4Cl'], ['硝酸铵', 'NH4NO3'], ['硫酸铵', '(NH4)2SO4'], ['碳酸铵', '(NH4)2CO3'],
];
for (const [n, want] of mustR) {
  const r = formulaFromRadicalName(n, c.elemTable, RAD, VAL);
  ok(r.ok && r.formula === want, `${n} → ${want}`, r.ok ? `实际 ${r.formula}` : r.reason);
}

console.log('\n═══ 六、指针能解成正文（explainWhy）═══');
/* 指针存在不等于拿得到内容。这一组验的是「有人真去问为什么，能拿到东西」：
 *   naming 只返回 whyRef 字符串，正文在义原库里 —— explainWhy 是那座桥。
 *   它不在计算路径上（calcLaw/calcStruct 都不调它），所以测它不影响 ④。 */
for (const [n, isR] of [['氯化铁', false], ['硫酸亚铁', true], ['高锰酸钾', true], ['氧化铜', false]]) {
  const r = isR ? formulaFromRadicalName(n, c.elemTable, RAD, VAL)
                : formulaFromName(n, c.elemTable, { valenceTable: VAL });
  const x = explainWhy(r.whyRef);
  ok(x.ok, `${n} 的 whyRef 能解出正文`, x.reason);
  if (x.ok) {
    ok(x.body.length > 50, `${n} 的解释正文不是一句空话（${x.body.length} 字）`);
    ok(!!x.stopsAt, `${n} 带了「到哪停」`);
    ok(!!x.srcNote, `${n} 交代了来源`);
  }
}
/* 反向：单价元素没有解释链，explainWhy 必须老实说没有，不能编一段。 */
const nacl = formulaFromName('氯化钠', c.elemTable, { valenceTable: VAL });
ok(!nacl.whyRef, '氯化钠没有 whyRef（单价元素没得解释）');
const nx = explainWhy(nacl.whyRef);
ok(!nx.ok && /没有 whyRef/.test(nx.reason), 'explainWhy(undefined) 老实报没有，不编理由', nx.reason);
/* 悬空指针：库里没有这个 id 时必须报错，不能返回空对象假装成功。 */
const ghost = explainWhy('chem_why_not_exist|不存在的解释');
ok(!ghost.ok && /悬空/.test(ghost.reason), '悬空指针报「指针悬空」', ghost.reason);

console.log('\n═══ 七、p 区主族的价态：可达性与计算不变 ═══');
/* 第一件事：加了 5 条解释之后，化学式一个都不许变。
 *   解释表和裁决表是分开的两张（VALENCE_WHY / COMMON_VALENCE），
 *   这一组就是那道闸 —— 万一有人往裁决表里顺手加了个 default，这里立刻红。 */
const pZone = [
  ['硝酸钾', 'KNO3', 'radical'], ['硫酸钾', 'K2SO4', 'radical'],
  ['碳酸钠', 'Na2CO3', 'radical'], ['氯酸钾', 'KClO3', 'radical'],
  ['氯化铵', 'NH4Cl', 'radical'], ['硝酸铵', 'NH4NO3', 'radical'],
  ['硫酸铵', '(NH4)2SO4', 'radical'], ['碳酸铵', '(NH4)2CO3', 'radical'],
];
for (const [n, want, how] of pZone) {
  const r = how === 'radical' ? formulaFromRadicalName(n, c.elemTable, RAD, VAL)
                              : formulaFromName(n, c.elemTable, { valenceTable: VAL });
  ok(r.ok && r.formula === want, `${n} → ${want}`, r.ok ? `实际 ${r.formula}` : r.reason);
}

/* 第二件事：这 5 条解释真的能顺着命名摸到，不是库里的死条目。
 *   「硝酸钾」的价态信息在根名上 —— 硝不是元素名，是硝石（硝酸钾）的老叫法，
 *   所以 whyRefFromRadical 里有一条 硝→N 的别名。 */
const pWhy = [
  ['硝酸钾', 'chem_why_n_valence'], ['硫酸钾', 'chem_why_s_valence'],
  ['碳酸钠', 'chem_why_c_valence'], ['氯酸钾', 'chem_why_cl_valence'],
  ['硝酸铵', 'chem_why_n_valence'], ['硫酸铵', 'chem_why_s_valence'],
  ['碳酸铵', 'chem_why_c_valence'], ['氯化铵', 'chem_why_cl_valence'],
];
for (const [n, wantId] of pWhy) {
  const r = formulaFromRadicalName(n, c.elemTable, RAD, VAL);
  const got = r.ok && r.whyRef ? String(r.whyRef).split('|')[0] : null;
  ok(got === wantId, `${n} 的 why 指到 ${wantId}`, `实际 ${got || '无'}`);
}

/* 第三件事：把「摸不到」的如实记下来。
 *   10 条 why 里，9 条能从命名路径摸到；只有多价通则摸不到 —— 它**本来就该摸不到**
 *   （它是 9 条叶子的父节点，让「氯化铁」指到通则反而是错的）。
 *
 *   这条断言红过两次，两次都是好事：
 *     · 19:27 补根表前：7 条可达，P 摸不到（磷酸根不在根表）→ 红了，改成 8 条
 *     · 20:0x 补锡之前：8 条可达，Sn 摸不到（锡不在化合价表）→ 红了，改成 9 条
 *   写成断言而不是写进注释，就是因为注释会烂、断言会红。
 *   哪天有人删了磷酸根或锡的裁决表，这里会再次失败。 */
const reachable = new Set();
const probeAll = [...pZone.map(x => x[0]),
  '氢氧化钠', '碳酸钙', '硝酸银', '硫酸铜', '氯化铁', '氯化亚铁',
  '氧化铁', '氧化亚铁', '氧化铜', '氯化钠', '高锰酸钾', '锰酸钾',
  /* 19:27 补的「亚/次/高」兄弟根 —— 磷酸根进来之后 P 也摸得到了 */
  '亚硫酸钠', '亚硝酸钠', '次氯酸钠', '高氯酸钾', '磷酸钠',
  /* 20:0x 补锡之后接上的 —— 库里有 COMMON_VALENCE.Sn 和 chem_why_sn_valence，
   *   但 elemTable 没有锡、periodic 节选也没有 Sn，于是 why 建了永远摸不到。
   *   这不是「为某道题补数据」，是**把已经建好的东西接上线**。 */
  '氯化锡', '氯化亚锡', '氧化锡', '氧化亚锡'];
for (const n of probeAll) {
  let r = formulaFromRadicalName(n, c.elemTable, RAD, VAL);
  if (!r.ok) r = formulaFromName(n, c.elemTable, { valenceTable: VAL });
  if (r.ok && r.whyRef) reachable.add(String(r.whyRef).split('|')[0]);
}
ok(reachable.size === 9, `${WHY.length} 条 why 里 ${reachable.size} 条能从命名路径摸到（=9）`,
   `实际 ${[...reachable].join(',')}`);
const unreachable = WHY.filter(id => !reachable.has(id));
/* 现在只剩 1 条摸不到，而且它摸不到是**对的**：
 *   · 多价通则 —— 它是 9 条叶子的父节点，不是某个元素的价；
 *     真让它被「氯化铁」指到反而是错的（R-C25）。
 *   P 和 Sn 都接上了线。以后如果又冒出第 2 条，说明有内容建了没接 —— 这里会红。 */
ok(unreachable.length === 1, `摸不到的只剩 ${unreachable.join(' / ')}（=1）`, unreachable.join(','));
ok(unreachable.includes('chem_why_multi_valence'), '通则不被叶子指针指到（它是父节点，本该如此）');
ok(!unreachable.includes('chem_why_sn_valence'), 'Sn 已接线（补了锡的电子层 + 常见价态表补位后摸得到了）');
/* P 原来也摸不到（磷酸根不在根表），19:27 补根之后接上了 —— 这条断言就是那个变化的记录点：
 *   哪天有人删了磷酸根，这里会红，而不是让「P 摸得到」这句话悄悄变成假的。 */
ok(!unreachable.includes('chem_why_p_valence'), 'P 已接线（磷酸根进根表后摸得到了）');
/* 摸不到的那几条，按 id 直接查必须还是查得到 —— 「没接上线」不等于「没有内容」。 */
for (const id of unreachable) {
  const x = explainWhy(id + '|' + (Object.keys(E).find(k => k.startsWith(id + '|')) || '').split('|')[1]);
  ok(x.ok, `${id} 虽没接线，按 id 直接查仍拿得到正文`);
}

console.log('\n═══ 八、亚/次/高 兄弟根（19:27 补）═══');
/* 补 5 个根（亚硫酸根/亚硝酸根/次氯酸根/高氯酸根/磷酸根）。
 *   两个目的：① 「亚硫酸钠」「高氯酸钾」这些名字能算了；
 *            ② 硫/氯/氮/磷的价态解释链真的摸得到，不是库里的死条目。 */
const sib = [
  ['亚硫酸钠', 'Na2SO3'], ['亚硫酸钙', 'CaSO3'],
  ['次氯酸钠', 'NaClO'], ['高氯酸钾', 'KClO4'],
  ['亚硝酸钠', 'NaNO2'],
  ['磷酸钠', 'Na3PO4'], ['磷酸钙', 'Ca3(PO4)2'],
];
for (const [n, want] of sib) {
  const r = formulaFromRadicalName(n, c.elemTable, RAD, VAL);
  ok(r.ok && r.formula === want, `${n} → ${want}`, r.ok ? `实际 ${r.formula}` : r.reason);
}

/* 长根优先：加根最容易踩的坑是「硫酸钠」被「亚硫酸根」抢走。
 *   sorted 按根名长度倒序，亚硫酸根(4) 排在硫酸根(3) 前面，但「硫酸钠」不以
 *   「亚硫酸」开头，所以不会被抢 —— 这一组就是验这个顺序没搞反。 */
const noSteal = [
  ['硫酸钠', 'Na2SO4'], ['硫酸钾', 'K2SO4'],
  ['硝酸钾', 'KNO3'], ['氯酸钾', 'KClO3'],
];
for (const [n, want] of noSteal) {
  const r = formulaFromRadicalName(n, c.elemTable, RAD, VAL);
  ok(r.ok && r.formula === want, `${n} 没被「亚/次/高」兄弟抢走 → ${want}`,
     r.ok ? `实际 ${r.formula}` : r.reason);
}

/* 这一组是加根时暴露出来的**真 bug**：
 *   pickValence 原来收到的是整个名字。加了「亚硫酸根」之后，
 *   「亚硫酸铁」里的「亚」会被 /亚/ 命中，被当成**铁**的价态标记，算出 FeSO3。
 *   但那个「亚」修饰的是硫酸根 —— 铁要写 +2 得叫「亚硫酸亚铁」。
 *   修法：pickValence 只看「元素那一段」，根名里的价态字不许污染元素判断。 */
const noBleed = [
  ['亚硫酸铁', 'Fe2(SO3)3'],   // 「亚」是根的，铁取 default +3
  ['亚硫酸亚铁', 'FeSO3'],      // 铁自己带「亚」，才取 +2
  ['硫酸铁', 'Fe2(SO4)3'],      // 对照组：没有根名的干扰
  ['硫酸亚铁', 'FeSO4'],        // 对照组：铁自己带「亚」
];
for (const [n, want] of noBleed) {
  const r = formulaFromRadicalName(n, c.elemTable, RAD, VAL);
  ok(r.ok && r.formula === want, `${n} → ${want}（根名的「亚」不污染元素价态）`,
     r.ok ? `实际 ${r.formula}` : r.reason);
}

console.log('\n═══ 八、Sn 接线：库里有 why、有价表，却没有元素身份 ═══');
/* 锡这个例子值得单列，因为它的缺口和别人不一样：
 *   上面补的 K/Ca/Br/I/Ba 是「课本印了价、没画电子层」；
 *   锡是「COMMON_VALENCE.Sn 和 chem_why_sn_valence 都在，但 elemTable 没有锡、
 *   周期表节选也没有 Sn」—— 有内容、有解释、没有身份，第一步就断在「元素不在表里」。
 *   这是**内部不一致**，不是「为某道题补数据」。 */
const sn = [
  ['氯化锡',   'SnCl4'],   // 无前缀 → default +4
  ['氯化亚锡', 'SnCl2'],   // 亚 → low +2
  ['氧化锡',   'SnO2'],
  ['氧化亚锡', 'SnO'],
];
for (const [n, want] of sn) {
  const r = formulaFromName(n, c.elemTable, { valenceTable: VAL });
  ok(r.ok && r.formula === want, `${n} → ${want}`, r.ok ? `实际 ${r.formula}` : r.reason);
  ok(r.ok && String(r.whyRef || '').startsWith('chem_why_sn_valence'),
     `${n} 的 why 指到 chem_why_sn_valence`, `实际 ${r.whyRef || '无'}`);
}
/* 反向对照：锡接上之后，别的元素不许跟着变 —— 补缺不能顺手改别人。
 *   氯化钠/氯化铁/氯化亚铁在上面已经验过式，这里验「why 没被串到锡上」。 */
const naWhy = formulaFromName('氯化钠', c.elemTable, { valenceTable: VAL });
ok(naWhy.ok && !naWhy.whyRef, '氯化钠 没有 why（钠只有 +1，没有「为什么有多个价」可讲）',
   `实际 ${naWhy.whyRef || '无'}`);

console.log(`\n═══ 结果：${pass} 通过 / ${fail} 失败 ═══`);
process.exit(fail ? 1 : 0);
