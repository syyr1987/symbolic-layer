import {
  canDisplaceMetal, canDisplaceHydrogen, activityCompare,
  canMetathesis, splitIonic, solubility,
  phClass, phFromIndicatorColor, indicatorColor,
} from './lib/chem/index.mjs';

const cases = [];
const T = (name, got, want) => cases.push({ name, got, want, ok: JSON.stringify(got) === JSON.stringify(want) });

// ── 第八单元 课题2 探究：金属活动性 ──
// 「把一根铁钉放入硫酸铜溶液中，铁钉表面覆盖一层红色物质」
T('铁置换铜', canDisplaceMetal('Fe','Cu').ok, true);
// 「铜丝放入硫酸亚铁溶液，无变化」
T('铜不置换铁', canDisplaceMetal('Cu','Fe').ok, false);
// 「镁条放入稀盐酸，产生大量气泡」
T('镁置换酸中氢', canDisplaceHydrogen('Mg'), true);
// 「铜放入稀盐酸，无变化」
T('铜不置换酸中氢', canDisplaceHydrogen('Cu'), false);
// 钠放盐溶液：先与水反应
T('钠不能置换铜', canDisplaceMetal('Na','Cu').ok, false);
T('活动性 K>Cu', activityCompare('K','Cu'), 1);

// ── 第十一单元 课题1 复分解 ──
// 课本原题：「稀硫酸与硝酸钡溶液」→ BaSO4 白色沉淀
T('H2SO4+Ba(NO3)2', canMetathesis('H2SO4','Ba(NO3)2').ok, true);
// 「氢氧化钠溶液与稀盐酸」→ 水
T('NaOH+HCl', canMetathesis('NaOH','HCl').ok, true);
// 「碳酸钠溶液与稀盐酸」→ CO2
T('Na2CO3+HCl', canMetathesis('Na2CO3','HCl').ok, true);
// 「氯化钠溶液与硝酸钾溶液」→ 都不沉淀不气体不水
T('NaCl+KNO3 不反应', canMetathesis('NaCl','KNO3').ok, false);
// 「硫酸铜溶液与氢氧化钠溶液」→ Cu(OH)2 蓝色沉淀
T('CuSO4+NaOH', canMetathesis('CuSO4','NaOH').ok, true);
// 拆解电荷
T('FeSO4 铁+2', splitIonic('FeSO4').cation.charge, 2);
T('Fe2(SO4)3 铁+3', splitIonic('Fe2(SO4)3').cation.charge, 3);
T('(NH4)2SO4 拆开', splitIonic('(NH4)2SO4').ok, true);

// ── 附录Ⅰ 溶解性 ──
T('BaSO4 不溶', solubility('Ba','SO4').value, '不');
T('AgCl 不溶', solubility('Ag','Cl').value, '不');
T('CaCO3 不溶', solubility('Ca','CO3').value, '不');
T('Ca(OH)2 微溶', solubility('Ca','OH').value, '微');
T('AgOH 不存在', solubility('Ag','OH').value, '—');
T('KNO3 全溶', solubility('K','NO3').value, '溶');

// ── 第十单元 pH 与指示剂 ──
T('pH=3 酸性', phClass(3).kind, '酸性');
T('pH=7 中性', phClass(7).kind, '中性');
T('pH=11 碱性', phClass(11).kind, '碱性');
T('石蕊遇碱变蓝', indicatorColor('石蕊', 11).color, '蓝色');
T('酚酞遇碱变红', indicatorColor('酚酞', 11).color, '红色');
T('酚酞遇酸无色', indicatorColor('酚酞', 3).color, '无色');
// 反推：石蕊红色只能是酸
T('石蕊红→酸', phFromIndicatorColor('石蕊','红色').candidates, ['酸性']);
// 反推：酚酞无色 = 酸或中性，不硬判
T('酚酞无色→酸或中性', phFromIndicatorColor('酚酞','无色').candidates, ['酸性','中性']);

let p = 0, f = 0;
for (const c of cases) {
  if (c.ok) p++; else { f++; console.log(`  ✗ ${c.name}: got ${JSON.stringify(c.got)} want ${JSON.stringify(c.want)}`); }
}
console.log(`\n═══ 九下端到端：${p} 通过 / ${f} 失败 ═══`);
