// 高中化学 必修2 第八章 化学与可持续发展 —— 测试层
import * as M from './chem_g2_u8.mjs';

let pass = 0;
const fails = [];
const ok = (c, label) => { if (c) pass++; else fails.push(label); };
const eq = (a, b, label) => ok(a === b, `${label}（期望 ${JSON.stringify(b)}，实际 ${JSON.stringify(a)}）`);
const has = (x, sub, label) => ok(String(x == null ? '' : x).includes(sub), `${label}（缺「${sub}」）`);
const arr = (x, label) => ok(Array.isArray(x) && x.length > 0, `${label}（非非空数组）`);
const str = (x, label) => ok(typeof x === 'string' && x.length > 4, `${label}（非有效字符串）`);
const short = (x, min, label) => ok(typeof x === 'string' && x.length >= min, `${label}（非有效短字符串）`);
const obj = (x, label) => ok(x !== null && typeof x === 'object' && !Array.isArray(x), `${label}（非对象）`);
const num = (x, v, label) => ok(Number(x) === v, `${label}（期望 ${v}，实际 ${x}）`);
const NQ = (s) => String(s == null ? '' : s).replace(/\s/g, '');
const keysOf = (x) => Object.keys(x).join(',');

/* ===== 1. 导出清单 ===== */
{
  const ALL = ['UNIT_OPENING','UNIT_SKELETON','CONCEPT_MAP','RESOURCE_CARD','METAL_SMELTING','ALUMINUM_RECYCLE','SEAWATER','SEA_ELEMENTS','BROMINE_EXTRACTION','COAL','COAL_TABLE','GAS_HYDRATE','PETROLEUM','BIOMASS','SECTION1_EXERCISES','CHEMICAL_CLASSIFY','FERTILIZER_PESTICIDE','PESTICIDE_LABEL','DDT','DEBATE','DRUG_USE','PRESCRIPTION','ASPIRIN','DRUG_DESIGN','FOOD_ADDITIVE','ADDITIVE_COLOR_FLAVOR','ADDITIVE_LEAVEN_SOLIDIFY','ADDITIVE_PRESERVE','ADDITIVE_NUTRITION','ADDITIVE_STANDARD','TOFU','SECTION2_EXERCISES','ENVIRONMENT_PROBLEM','ENV_MONITOR','AIR_POLLUTION','WASTEWATER','SOLID_WASTE','GREEN_CHEMISTRY','ATOM_ECONOMY','ETHYLENE_OXIDATION','ARTIFICIAL_PHOTOSYNTHESIS','ENV_ENGINEER','SECTION3_EXERCISES','INTEGRATION','REVIEW_EXERCISES','INDEX'];
  num(ALL.length, 46, '常量清单条数');
  let miss = 0;
  for (const k of ALL) if (M[k] === undefined) miss++;
  num(miss, 0, '常量清单缺项数');
  const FNS = ['resourceOf','chemicalOf','envOf','reactOf','numberOf','layerOf','trapOf'];
  let fm = 0;
  for (const f of FNS) if (typeof M[f] !== 'function') fm++;
  num(fm, 0, '函数缺项数');
  num(Object.keys(M).length, 54, '导出总数');
}

/* ===== 2. UNIT_OPENING ===== */
{
  const x = M.UNIT_OPENING;
  obj(x, 'UNIT_OPENING 是对象');
  eq(keysOf(x), '章,节,引言,caveat', 'UNIT_OPENING 键序列');
  has(x['章'], '第八章', '章名含第八章');
  has(x['章'], '化学与可持续发展', '章名含化学与可持续发展');
  arr(x['节'], '节是非空数组');
  num(x['节'].length, 3, '节数');
  has(x['节'][0], '自然资源的开发利用', '第一节名');
  has(x['节'][1], '化学品的合理使用', '第二节名');
  has(x['节'][2], '环境保护与绿色化学', '第三节名');
  str(x['引言'], '引言是有效字符串');
  str(x['caveat'], 'caveat 是有效字符串');
  has(x['caveat'], '连排', 'caveat 记三节标题连排');
}

/* ===== 3. UNIT_SKELETON ===== */
{
  const x = M.UNIT_SKELETON;
  obj(x, 'UNIT_SKELETON 是对象');
  eq(keysOf(x), '对象,layers,caveat', 'UNIT_SKELETON 键序列');
  has(x['对象'], '第八章', '对象含第八章');
  arr(x['layers'], 'layers 是非空数组');
  num(x['layers'].length, 3, '层数');
  const L = x['layers'];
  eq(L[0].name, '开发层', '第一层名');
  eq(L[1].name, '使用层', '第二层名');
  eq(L[2].name, '保护层', '第三层名');
  has(L[0]['对应节'], '自然资源的开发利用', '开发层对应节');
  has(L[1]['对应节'], '化学品的合理使用', '使用层对应节');
  has(L[2]['对应节'], '环境保护与绿色化学', '保护层对应节');
  for (let i = 0; i < 3; i++) {
    eq(keysOf(L[i]), 'name,对应节,核心问题,判据,边界', '第' + (i + 1) + '层键序列');
    str(L[i]['核心问题'], '第' + (i + 1) + '层核心问题');
    str(L[i]['判据'], '第' + (i + 1) + '层判据');
    str(L[i]['边界'], '第' + (i + 1) + '层边界');
  }
  has(L[0]['判据'], '金属冶炼', '开发层判据含金属冶炼');
  has(L[0]['判据'], '海水提溴', '开发层判据含海水提溴');
  has(L[0]['判据'], '分馏', '开发层判据含分馏');
  has(L[1]['判据'], '化肥', '使用层判据含化肥');
  has(L[1]['判据'], '食品添加剂', '使用层判据含食品添加剂');
  has(L[2]['判据'], '绿色化学', '保护层判据含绿色化学');
  has(L[2]['判据'], '原子经济性', '保护层判据含原子经济性');
  has(L[2]['边界'], '原子经济性', '保护层边界说明原子经济性归属');
  has(x['caveat'], '避开已占用的资源层', 'caveat 说明避开已占用层名');
  has(x['caveat'], '营养层', 'caveat 提到营养层');
}

/* ===== 4. CONCEPT_MAP ===== */
{
  const x = M.CONCEPT_MAP;
  obj(x, 'CONCEPT_MAP 是对象');
  eq(keysOf(x), '对象,一自然资源,二化学品,三环境保护,总纲,caveat', 'CONCEPT_MAP 键序列');
  has(x['对象'], '知识主线', '对象含知识主线');
  str(x['一自然资源'], '一自然资源是有效字符串');
  str(x['二化学品'], '二化学品是有效字符串');
  str(x['三环境保护'], '三环境保护是有效字符串');
  has(x['一自然资源'], '金属矿物', '一含金属矿物');
  has(x['二化学品'], '化肥', '二含化肥');
  has(x['三环境保护'], '绿色化学', '三含绿色化学');
  str(x['总纲'], '总纲是有效字符串');
  str(x['caveat'], 'caveat 是有效字符串');
}

/* ===== 5. RESOURCE_CARD ===== */
{
  const x = M.RESOURCE_CARD;
  obj(x, 'RESOURCE_CARD 是对象');
  eq(keysOf(x), '对象,自然资源定义,可持续发展定义,引言,caveat', 'RESOURCE_CARD 键序列');
  has(x['对象'], '自然资源', '对象含自然资源');
  str(x['自然资源定义'], '自然资源定义是有效字符串');
  str(x['可持续发展定义'], '可持续发展定义是有效字符串');
  has(x['可持续发展定义'], '代际之间', '可持续发展定义含代际之间');
  str(x['引言'], '引言是有效字符串');
  str(x['caveat'], 'caveat 是有效字符串');
  has(x['caveat'], '双栏', 'caveat 记双栏交错');
}

/* ===== 6. METAL_SMELTING ===== */
{
  const x = M.METAL_SMELTING;
  obj(x, 'METAL_SMELTING 是对象');
  eq(keysOf(x), '对象,前提,加热分解法,电解法,热还原法,铝热反应,合理开发,caveat', 'METAL_SMELTING 键序列');
  has(x['对象'], '金属矿物', '对象含金属矿物');
  has(x['前提'], '金、铂', '前提提到金、铂');
  has(x['前提'], '还原出来', '前提提到还原出来');
  has(x['前提'], '金属冶炼', '前提提到金属冶炼');
  has(x['加热分解法'], 'HgO', '加热分解法含 HgO');
  has(x['加热分解法'], 'Ag2O', '加热分解法含 Ag2O');
  has(x['加热分解法'], '不活泼', '加热分解法说明适用不活泼金属');
  has(x['电解法'], 'MgCl2', '电解法含 MgCl2');
  has(x['电解法'], '冰晶石', '电解法含冰晶石');
  has(x['电解法'], 'NaCl', '电解法含 NaCl');
  has(x['热还原法'], '焦炭', '热还原法含焦炭');
  has(x['热还原法'], '一氧化碳', '热还原法含一氧化碳');
  has(x['热还原法'], '氢气', '热还原法含氢气');
  has(x['铝热反应'], 'Fe2O3 + 2Al = 2Fe + Al2O3', '铝热反应方程式');
  has(x['合理开发'], '提高金属矿物的利用率', '合理开发含提高利用率');
  has(x['合理开发'], '防止金属的腐蚀', '合理开发含防止腐蚀');
  has(x['合理开发'], '废旧金属的回收', '合理开发含废旧金属回收');
  has(x['合理开发'], '代替金属材料', '合理开发含代替金属材料');
  str(x['caveat'], 'caveat 是有效字符串');
  has(x['caveat'], '电解', 'caveat 记电解条件移位');
}

/* ===== 7. ALUMINUM_RECYCLE ===== */
{
  const x = M.ALUMINUM_RECYCLE;
  obj(x, 'ALUMINUM_RECYCLE 是对象');
  eq(keysOf(x), '对象,题干,图81,图82,caveat', 'ALUMINUM_RECYCLE 键序列');
  has(x['对象'], '铝', '对象含铝');
  str(x['题干'], '题干是有效字符串');
  has(x['题干'], '1.8×10⁶ J', '题干含 1.8×10⁶ J');
  has(x['题干'], '3%~5%', '题干含 3%~5%');
  str(x['图81'], '图81 是有效字符串');
  has(x['图81'], '铝土矿', '图81 含铝土矿');
  has(x['图81'], '纯碱', '图81 含纯碱');
  has(x['图81'], '冰晶石', '图81 含冰晶石');
  str(x['图82'], '图82 是有效字符串');
  str(x['caveat'], 'caveat 是有效字符串');
  has(x['caveat'], '乱码', 'caveat 记乱码字符');
}

/* ===== 8. SEAWATER ===== */
{
  const x = M.SEAWATER;
  obj(x, 'SEAWATER 是对象');
  eq(keysOf(x), '对象,储量,海水淡化,海水制盐,综合利用方向,其他前景,信息搜索,caveat', 'SEAWATER 键序列');
  has(x['对象'], '海水', '对象含海水');
  has(x['储量'], '71%', '储量含 71%');
  has(x['储量'], '1.3×10¹⁸ t', '储量含 1.3×10¹⁸ t');
  has(x['储量'], '97%', '储量含 97%');
  has(x['海水淡化'], '蒸馏法', '海水淡化含蒸馏法');
  has(x['海水淡化'], '电渗析法', '海水淡化含电渗析法');
  has(x['海水淡化'], '反渗透法', '海水淡化含反渗透法');
  has(x['海水制盐'], '氯化钠', '海水制盐含氯化钠');
  str(x['综合利用方向'], '综合利用方向是有效字符串');
  str(x['其他前景'], '其他前景是有效字符串');
  str(x['信息搜索'], '信息搜索是有效字符串');
  str(x['caveat'], 'caveat 是有效字符串');
  has(x['caveat'], '上标', 'caveat 记上标丢失');
}

/* ===== 9. SEA_ELEMENTS ===== */
{
  const x = M.SEA_ELEMENTS;
  obj(x, 'SEA_ELEMENTS 是对象');
  eq(keysOf(x), '对象,组成,富集特点,caveat', 'SEA_ELEMENTS 键序列');
  has(x['对象'], '化学元素', '对象含化学元素');
  has(x['组成'], 'Cl', '组成含 Cl');
  has(x['组成'], 'Na', '组成含 Na');
  has(x['组成'], 'Br', '组成含 Br');
  has(x['组成'], '99%', '组成含 99%');
  has(x['富集特点'], '5×10⁶ t', '富集特点含 5×10⁶ t');
  has(x['富集特点'], '4×10⁻⁶ g', '富集特点含 4×10⁻⁶ g');
  str(x['caveat'], 'caveat 是有效字符串');
  has(x['caveat'], '上标', 'caveat 记上标丢失');
}

/* ===== 10. BROMINE_EXTRACTION ===== */
{
  const x = M.BROMINE_EXTRACTION;
  obj(x, 'BROMINE_EXTRACTION 是对象');
  eq(keysOf(x), '对象,用途,流程,图84,设问,caveat', 'BROMINE_EXTRACTION 键序列');
  has(x['对象'], '溴', '对象含溴');
  str(x['用途'], '用途是有效字符串');
  has(x['流程'], '氧化', '流程含氧化');
  has(x['流程'], '吹出', '流程含吹出');
  has(x['流程'], '吸收', '流程含吸收');
  has(x['流程'], '蒸馏', '流程含蒸馏');
  has(x['流程'], '二氧化硫', '流程含二氧化硫');
  str(x['图84'], '图84 是有效字符串');
  str(x['设问'], '设问是有效字符串');
  str(x['caveat'], 'caveat 是有效字符串');
}

/* ===== 11. COAL ===== */
{
  const x = M.COAL;
  obj(x, 'COAL 是对象');
  eq(keysOf(x), '对象,地位,组成,三条途径,干馏,气化,液化,天然气,caveat', 'COAL 键序列');
  has(x['对象'], '煤', '对象含煤');
  str(x['地位'], '地位是有效字符串');
  has(x['组成'], '有机物和少量无机物', '组成含有机物和少量无机物');
  has(x['三条途径'], '干馏', '三条途径含干馏');
  has(x['三条途径'], '气化', '三条途径含气化');
  has(x['三条途径'], '液化', '三条途径含液化');
  has(x['干馏'], '隔绝空气', '干馏含隔绝空气');
  has(x['气化'], 'C + H2O(g) = CO + H2', '气化含主要方程式');
  has(x['液化'], '氢气', '液化含氢气');
  str(x['天然气'], '天然气是有效字符串');
  has(x['天然气'], '甲烷', '天然气含甲烷');
  str(x['caveat'], 'caveat 是有效字符串');
}

/* ===== 12. COAL_TABLE ===== */
{
  const x = M.COAL_TABLE;
  obj(x, 'COAL_TABLE 是对象');
  eq(keysOf(x), '对象,焦炉气,粗氨水,粗苯,煤焦油,其他,caveat', 'COAL_TABLE 键序列');
  has(x['对象'], '表 8-1', '对象含表 8-1');
  has(x['焦炉气'], '氢气', '焦炉气含氢气');
  has(x['焦炉气'], '气体燃料', '焦炉气含气体燃料');
  has(x['粗氨水'], '氨', '粗氨水含氨');
  has(x['粗氨水'], '化肥', '粗氨水含化肥');
  has(x['粗苯'], '苯', '粗苯含苯');
  has(x['粗苯'], '二甲苯', '粗苯含二甲苯');
  has(x['煤焦油'], '染料', '煤焦油含染料');
  has(x['其他'], '筑路材料', '其他含筑路材料');
  has(x['其他'], '电石', '其他含电石');
  str(x['caveat'], 'caveat 是有效字符串');
  has(x['caveat'], '错行', 'caveat 记错行');
}

/* ===== 13. GAS_HYDRATE ===== */
{
  const x = M.GAS_HYDRATE;
  obj(x, 'GAS_HYDRATE 是对象');
  eq(keysOf(x), '对象,定义,俗称,风险,我国进展,caveat', 'GAS_HYDRATE 键序列');
  has(x['对象'], '水合物', '对象含水合物');
  has(x['定义'], '低温', '定义含低温');
  has(x['定义'], '高压', '定义含高压');
  has(x['定义'], '类冰状结晶', '定义含类冰状结晶');
  has(x['定义'], 'CH4·nH2O', '定义含 CH4·nH2O');
  has(x['俗称'], '可燃冰', '俗称含可燃冰');
  str(x['风险'], '风险是有效字符串');
  str(x['我国进展'], '我国进展是有效字符串');
  str(x['caveat'], 'caveat 是有效字符串');
}

/* ===== 14. PETROLEUM ===== */
{
  const x = M.PETROLEUM;
  obj(x, 'PETROLEUM 是对象');
  eq(keysOf(x), '对象,组成,分馏,催化裂化,裂解,基本原料,产品去向,图86,图87,caveat', 'PETROLEUM 键序列');
  has(x['对象'], '石油', '对象含石油');
  str(x['组成'], '组成是有效字符串');
  has(x['分馏'], '沸点', '分馏含沸点');
  has(x['分馏'], '叫做分馏', '分馏含叫做分馏');
  has(x['催化裂化'], '重油裂化', '催化裂化含重油裂化');
  has(x['催化裂化'], 'C16H34', '催化裂化含 C16H34');
  has(x['裂解'], '乙烯', '裂解含乙烯');
  has(x['裂解'], 'C4H10', '裂解含 C4H10');
  str(x['基本原料'], '基本原料是有效字符串');
  str(x['产品去向'], '产品去向是有效字符串');
  str(x['图86'], '图86 是有效字符串');
  str(x['图87'], '图87 是有效字符串');
  str(x['caveat'], 'caveat 是有效字符串');
  has(x['caveat'], '错行', 'caveat 记错行');
}

/* ===== 15. BIOMASS ===== */
{
  const x = M.BIOMASS;
  obj(x, 'BIOMASS 是对象');
  eq(keysOf(x), '对象,历史,现代途径,我国资源,转化产物,caveat', 'BIOMASS 键序列');
  has(x['对象'], '生物质', '对象含生物质');
  str(x['历史'], '历史是有效字符串');
  str(x['现代途径'], '现代途径是有效字符串');
  str(x['我国资源'], '我国资源是有效字符串');
  str(x['转化产物'], '转化产物是有效字符串');
  str(x['caveat'], 'caveat 是有效字符串');
}

/* ===== 16. SECTION1_EXERCISES ===== */
{
  const x = M.SECTION1_EXERCISES;
  obj(x, 'SECTION1_EXERCISES 是对象');
  eq(keysOf(x), '对象,items,caveat', 'SECTION1_EXERCISES 键序列');
  has(x['对象'], '第一节', '对象含第一节');
  arr(x['items'], 'items 是非空数组');
  num(x['items'].length, 9, '第一节题量');
  for (let i = 0; i < x['items'].length; i++) short(x['items'][i], 8, '第一节第' + (i + 1) + '题');
  str(x['caveat'], 'caveat 是有效字符串');
}

/* ===== 17. CHEMICAL_CLASSIFY ===== */
{
  const x = M.CHEMICAL_CLASSIFY;
  obj(x, 'CHEMICAL_CLASSIFY 是对象');
  eq(keysOf(x), '对象,两大类,大宗化学品,精细化学品,使用原则,caveat', 'CHEMICAL_CLASSIFY 键序列');
  has(x['对象'], '化学品', '对象含化学品');
  has(x['两大类'], '大宗化学品', '两大类含大宗化学品');
  has(x['两大类'], '精细化学品', '两大类含精细化学品');
  has(x['大宗化学品'], '乙烯', '大宗化学品含乙烯');
  has(x['大宗化学品'], '纯碱', '大宗化学品含纯碱');
  has(x['精细化学品'], '医药', '精细化学品含医药');
  has(x['精细化学品'], '结构调整的重点之一', '精细化学品含结构调整重点');
  has(x['使用原则'], '科学、安全、有效和合理', '使用原则含四原则');
  str(x['caveat'], 'caveat 是有效字符串');
}

/* ===== 18. FERTILIZER_PESTICIDE ===== */
{
  const x = M.FERTILIZER_PESTICIDE;
  obj(x, 'FERTILIZER_PESTICIDE 是对象');
  eq(keysOf(x), '对象,必要性,化肥合理施用,化肥过量后果,农药发展,农药影响,图88,caveat', 'FERTILIZER_PESTICIDE 键序列');
  has(x['对象'], '化肥', '对象含化肥');
  has(x['必要性'], '保障农作物增产', '必要性含保障增产');
  has(x['必要性'], '带来危害', '必要性含带来危害');
  has(x['化肥合理施用'], '土壤酸碱性', '化肥合理施用含土壤酸碱性');
  has(x['化肥合理施用'], '硝酸铵', '化肥合理施用含硝酸铵');
  has(x['化肥合理施用'], '撞击易发生爆炸', '化肥合理施用含撞击爆炸');
  has(x['化肥过量后果'], '易溶于水', '化肥过量后果含易溶于水');
  has(x['化肥过量后果'], '富营养化', '化肥过量后果含富营养化');
  has(x['化肥过量后果'], '水华', '化肥过量后果含水华');
  has(x['化肥过量后果'], '土壤结构', '化肥过量后果含土壤结构');
  has(x['农药发展'], '除虫菊', '农药发展含除虫菊');
  has(x['农药发展'], '波尔多液', '农药发展含波尔多液');
  has(x['农药发展'], '高效、低毒和低残留', '农药发展含高效低毒低残留');
  has(x['农药影响'], '生态平衡', '农药影响含生态平衡');
  has(x['农药影响'], '抗药性', '农药影响含抗药性');
  has(x['农药影响'], '传粉昆虫', '农药影响含传粉昆虫');
  has(x['农药影响'], '农药残留超标', '农药影响含农药残留超标');
  has(x['图88'], '除虫菊酯', '图88 含除虫菊酯');
  str(x['caveat'], 'caveat 是有效字符串');
}

/* ===== 19. PESTICIDE_LABEL ===== */
{
  const x = M.PESTICIDE_LABEL;
  obj(x, 'PESTICIDE_LABEL 是对象');
  eq(keysOf(x), '对象,注意事项,中毒急救,储存运输,caveat', 'PESTICIDE_LABEL 键序列');
  has(x['对象'], '杀虫气雾剂', '对象含杀虫气雾剂');
  has(x['对象'], '拟除虫菊酯', '对象含拟除虫菊酯');
  has(x['注意事项'], '充分通风', '注意事项含充分通风');
  has(x['注意事项'], '切勿向人畜', '注意事项含切勿向人畜');
  has(x['注意事项'], '切勿将罐体戳破', '注意事项含切勿戳破罐体');
  has(x['注意事项'], '过敏者禁用', '注意事项含过敏者禁用');
  has(x['注意事项'], '对鱼、家蚕有害', '注意事项含对鱼家蚕有害');
  has(x['中毒急救'], '大量清水冲洗', '中毒急救含清水冲洗');
  has(x['中毒急救'], '药液不可吞服', '中毒急救含不可吞服');
  has(x['中毒急救'], '肥皂水清洗', '中毒急救含肥皂水清洗');
  has(x['储存运输'], '儿童触及不到', '储存运输含儿童触及不到');
  has(x['储存运输'], '压力容器', '储存运输含压力容器');
  has(x['储存运输'], '50 ℃', '储存运输含 50 ℃');
  has(x['储存运输'], '二氧化碳、干粉或泡沫灭火器', '储存运输含灭火器类型');
  str(x['caveat'], 'caveat 是有效字符串');
}

/* ===== 20. DDT ===== */
{
  const x = M.DDT;
  obj(x, 'DDT 是对象');
  eq(keysOf(x), '对象,功,过,抗药性,禁用,图810,图811,caveat', 'DDT 键序列');
  has(x['对象'], '滴滴涕', '对象含滴滴涕');
  has(x['功'], '有机氯杀虫剂', '功含有机氯杀虫剂');
  has(x['功'], '急性毒性较低', '功含急性毒性较低');
  has(x['功'], '疟疾', '功含疟疾');
  has(x['功'], '挽救了数千万人的生命', '功含挽救数千万人');
  has(x['过'], '难溶于水', '过含难溶于水');
  has(x['过'], '易溶于脂肪', '过含易溶于脂肪');
  has(x['过'], '食物链富集', '过含食物链富集');
  has(x['过'], '难以降解', '过含难以降解');
  has(x['抗药性'], '脱去 HCl', '抗药性含脱去 HCl');
  has(x['抗药性'], 'DDE', '抗药性含 DDE');
  has(x['禁用'], '20 世纪 70 年代开始禁止', '禁用含 70 年代禁止');
  has(x['禁用'], '斯德哥尔摩公约', '禁用含斯德哥尔摩公约');
  has(x['禁用'], '2001 年', '禁用含 2001 年');
  has(x['图810'], '六六六', '图810 含六六六');
  has(x['图811'], '生物链富集', '图811 含生物链富集');
  str(x['caveat'], 'caveat 是有效字符串');
  has(x['caveat'], '双栏', 'caveat 记双栏交错');
  has(x['caveat'], '结构式', 'caveat 记结构式打散');
}

/* ===== 21. DEBATE ===== */
{
  const x = M.DEBATE;
  obj(x, 'DEBATE 是对象');
  eq(keysOf(x), '对象,题干,正方,反方,图812,caveat', 'DEBATE 键序列');
  has(x['对象'], '是否应该继续施用', '对象含是否应该继续施用');
  has(x['对象'], '化肥和农药', '对象含化肥和农药');
  has(x['题干'], '小组辩论', '题干含小组辩论');
  has(x['正方'], '吃饭问题', '正方含吃饭问题');
  has(x['正方'], '降低生产成本', '正方含降低生产成本');
  has(x['反方'], '生态平衡', '反方含生态平衡');
  has(x['反方'], '恶性循环', '反方含恶性循环');
  has(x['反方'], '绿色食品', '反方含绿色食品');
  has(x['图812'], '恶性循环', '图812 含恶性循环');
  str(x['caveat'], 'caveat 是有效字符串');
  has(x['caveat'], '截断', 'caveat 记截断');
}

/* ===== 22. DRUG_USE ===== */
{
  const x = M.DRUG_USE;
  obj(x, 'DRUG_USE 是对象');
  eq(keysOf(x), '对象,药物来源,作用方式,不良反应,合理用药原则,滥用危害,图813,caveat', 'DRUG_USE 键序列');
  has(x['对象'], '合理用药', '对象含合理用药');
  has(x['药物来源'], '天然药物', '药物来源含天然药物');
  has(x['药物来源'], '合成药物', '药物来源含合成药物');
  has(x['药物来源'], '大部分属于合成药物', '药物来源含大部分合成');
  has(x['作用方式'], '抗酸药', '作用方式含抗酸药');
  has(x['作用方式'], '功能基团结合', '作用方式含功能基团结合');
  has(x['不良反应'], '水杨酸', '不良反应含水杨酸');
  has(x['不良反应'], '胃黏膜', '不良反应含胃黏膜');
  has(x['合理用药原则'], '安全、有效、经济和适当', '合理用药原则含四原则');
  has(x['合理用药原则'], '剂量', '合理用药原则含剂量');
  has(x['合理用药原则'], '儿童', '合理用药原则含儿童');
  has(x['滥用危害'], '安眠药', '滥用危害含安眠药');
  has(x['滥用危害'], '抗生素', '滥用危害含抗生素');
  has(x['滥用危害'], '兴奋剂', '滥用危害含兴奋剂');
  has(x['滥用危害'], '远离毒品', '滥用危害含远离毒品');
  has(x['图813'], '拒绝毒品', '图813 含拒绝毒品');
  str(x['caveat'], 'caveat 是有效字符串');
}

/* ===== 23. PRESCRIPTION ===== */
{
  const x = M.PRESCRIPTION;
  obj(x, 'PRESCRIPTION 是对象');
  eq(keysOf(x), '对象,处方药,非处方药,caveat', 'PRESCRIPTION 键序列');
  has(x['对象'], '处方药', '对象含处方药');
  has(x['处方药'], '凭医生处方', '处方药含凭医生处方');
  has(x['非处方药'], '不需要凭医生处方', '非处方药含不需要处方');
  has(x['非处方药'], 'OTC', '非处方药含 OTC');
  str(x['caveat'], 'caveat 是有效字符串');
}

/* ===== 24. ASPIRIN ===== */
{
  const x = M.ASPIRIN;
  obj(x, 'ASPIRIN 是对象');
  eq(keysOf(x), '对象,化学名称,发现,合成,不良反应,思考讨论,caveat', 'ASPIRIN 键序列');
  has(x['对象'], '阿司匹林', '对象含阿司匹林');
  has(x['化学名称'], '乙酰水杨酸', '化学名称含乙酰水杨酸');
  has(x['化学名称'], '解热镇痛', '化学名称含解热镇痛');
  has(x['发现'], '柳树皮', '发现含柳树皮');
  has(x['发现'], '水杨酸', '发现含水杨酸');
  has(x['合成'], '乙酸酐', '合成含乙酸酐');
  has(x['合成'], '催化剂', '合成含催化剂');
  has(x['不良反应'], '胃痛', '不良反应含胃痛');
  has(x['不良反应'], '眩晕', '不良反应含眩晕');
  has(x['思考讨论'], '抗酸药', '思考讨论含抗酸药');
  has(x['思考讨论'], '有效期', '思考讨论含有效期');
  str(x['caveat'], 'caveat 是有效字符串');
  has(x['caveat'], '不还原结构式', 'caveat 声明不还原结构式');
}

/* ===== 25. DRUG_DESIGN ===== */
{
  const x = M.DRUG_DESIGN;
  obj(x, 'DRUG_DESIGN 是对象');
  eq(keysOf(x), '对象,总述,青蒿素,屠呦呦,缓释药物,图814,图815,caveat', 'DRUG_DESIGN 键序列');
  has(x['对象'], '药物设计', '对象含药物设计');
  has(x['总述'], '决定药效的关键', '总述含决定药效的关键');
  has(x['青蒿素'], '抗疟疾', '青蒿素含抗疟疾');
  has(x['青蒿素'], '结构修饰和改造', '青蒿素含结构修饰改造');
  has(x['青蒿素'], '中医古籍', '青蒿素含中医古籍');
  has(x['屠呦呦'], '2015 年', '屠呦呦含 2015 年');
  has(x['屠呦呦'], '诺贝尔生理学或医学奖', '屠呦呦含诺贝尔奖');
  has(x['缓释药物'], '减少每天吃药的次数', '缓释药物含减少次数');
  has(x['缓释药物'], '抗血栓长效药', '缓释药物含抗血栓长效药');
  has(x['缓释药物'], '高分子', '缓释药物含高分子');
  has(x['图814'], '屠呦呦', '图814 含屠呦呦');
  has(x['图815'], '青蒿素', '图815 含青蒿素');
  str(x['caveat'], 'caveat 是有效字符串');
  has(x['caveat'], '双栏', 'caveat 记双栏交错');
}

/* ===== 26. FOOD_ADDITIVE ===== */
{
  const x = M.FOOD_ADDITIVE;
  obj(x, 'FOOD_ADDITIVE 是对象');
  eq(keysOf(x), '对象,定义,意义,分类,思考讨论,安全规定,旁注,图816,图817,图818,caveat', 'FOOD_ADDITIVE 键序列');
  has(x['对象'], '食品添加剂', '对象含食品添加剂');
  has(x['定义'], '改善食品品质', '定义含改善食品品质');
  has(x['定义'], '防腐、保鲜', '定义含防腐保鲜');
  has(x['定义'], '人工合成或天然物质', '定义含人工合成或天然');
  has(x['意义'], '上千个品种', '意义含上千个品种');
  has(x['分类'], '天然的和人工合成的两大类', '分类含两大类');
  has(x['分类'], '二十多类', '分类含二十多类');
  has(x['思考讨论'], '零添加', '思考讨论含零添加');
  has(x['安全规定'], '使用量和残留量', '安全规定含使用量和残留量');
  has(x['安全规定'], '都会损害人体健康', '安全规定含损害健康');
  has(x['旁注'], '灵魂', '旁注含灵魂');
  has(x['旁注'], '食品安全事件', '旁注含食品安全事件');
  has(x['图816'], '配料表', '图816 含配料表');
  has(x['图817'], '着色剂', '图817 含着色剂');
  has(x['图818'], '食品安全国家标准', '图818 含食品安全国家标准');
  str(x['caveat'], 'caveat 是有效字符串');
}

/* ===== 27. ADDITIVE_COLOR_FLAVOR ===== */
{
  const x = M.ADDITIVE_COLOR_FLAVOR;
  obj(x, 'ADDITIVE_COLOR_FLAVOR 是对象');
  eq(keysOf(x), '对象,着色剂作用,天然色素,合成色素,增味剂,caveat', 'ADDITIVE_COLOR_FLAVOR 键序列');
  has(x['对象'], '着色剂', '对象含着色剂');
  has(x['对象'], '增味剂', '对象含增味剂');
  has(x['着色剂作用'], '色素有可能减少', '着色剂作用含色素减少');
  has(x['着色剂作用'], '色泽较差', '着色剂作用含色泽较差');
  has(x['天然色素'], '红曲红', '天然色素含红曲红');
  has(x['天然色素'], 'β-胡萝卜素', '天然色素含 β-胡萝卜素');
  has(x['天然色素'], '姜黄', '天然色素含姜黄');
  has(x['合成色素'], '着色力强', '合成色素含着色力强');
  has(x['合成色素'], '苋菜红', '合成色素含苋菜红');
  has(x['合成色素'], '靛蓝', '合成色素含靛蓝');
  has(x['增味剂'], '谷氨酸钠', '增味剂含谷氨酸钠');
  has(x['增味剂'], '海带', '增味剂含海带');
  has(x['增味剂'], '发酵法', '增味剂含发酵法');
  str(x['caveat'], 'caveat 是有效字符串');
}

/* ===== 28. ADDITIVE_LEAVEN_SOLIDIFY ===== */
{
  const x = M.ADDITIVE_LEAVEN_SOLIDIFY;
  obj(x, 'ADDITIVE_LEAVEN_SOLIDIFY 是对象');
  eq(keysOf(x), '对象,膨松剂作用,复合膨松剂,凝固剂,豆腐凝固剂,caveat', 'ADDITIVE_LEAVEN_SOLIDIFY 键序列');
  has(x['对象'], '膨松剂', '对象含膨松剂');
  has(x['对象'], '凝固剂', '对象含凝固剂');
  has(x['膨松剂作用'], '碳酸氢铵', '膨松剂作用含碳酸氢铵');
  has(x['膨松剂作用'], '碳酸氢钠', '膨松剂作用含碳酸氢钠');
  has(x['膨松剂作用'], '疏松、多孔', '膨松剂作用含疏松多孔');
  has(x['复合膨松剂'], '碳酸盐和酸性物质', '复合膨松剂含碳酸盐和酸性物质');
  has(x['凝固剂'], '盐卤', '凝固剂含盐卤');
  has(x['凝固剂'], '蛋白质聚沉', '凝固剂含蛋白质聚沉');
  has(x['豆腐凝固剂'], '氯化镁', '豆腐凝固剂含氯化镁');
  has(x['豆腐凝固剂'], '硫酸钙', '豆腐凝固剂含硫酸钙');
  has(x['豆腐凝固剂'], '葡萄糖酸-δ-内酯', '豆腐凝固剂含葡萄糖酸内酯');
  str(x['caveat'], 'caveat 是有效字符串');
}

/* ===== 29. ADDITIVE_PRESERVE ===== */
{
  const x = M.ADDITIVE_PRESERVE;
  obj(x, 'ADDITIVE_PRESERVE 是对象');
  eq(keysOf(x), '对象,防腐必要性,常见防腐剂,亚硝酸钠,抗氧化剂,caveat', 'ADDITIVE_PRESERVE 键序列');
  has(x['对象'], '防腐剂', '对象含防腐剂');
  has(x['对象'], '抗氧化剂', '对象含抗氧化剂');
  has(x['防腐必要性'], '杀灭微生物', '防腐必要性含杀灭微生物');
  has(x['防腐必要性'], '抽真空', '防腐必要性含抽真空');
  has(x['防腐必要性'], '改变食品原有的味道', '防腐必要性含改变原有味道');
  has(x['常见防腐剂'], '苯甲酸及其钠盐', '常见防腐剂含苯甲酸');
  has(x['常见防腐剂'], '山梨酸及其钾盐', '常见防腐剂含山梨酸');
  has(x['亚硝酸钠'], '护色剂', '亚硝酸钠含护色剂');
  has(x['亚硝酸钠'], '腊肉', '亚硝酸钠含腊肉');
  has(x['亚硝酸钠'], '致癌物', '亚硝酸钠含致癌物');
  has(x['亚硝酸钠'], '防止误食中毒', '亚硝酸钠含防止误食');
  has(x['抗氧化剂'], '抗坏血酸', '抗氧化剂含抗坏血酸');
  has(x['抗氧化剂'], '脱氢抗坏血酸', '抗氧化剂含脱氢抗坏血酸');
  has(x['抗氧化剂'], '水果罐头', '抗氧化剂含水果罐头');
  str(x['caveat'], 'caveat 是有效字符串');
}

/* ===== 30. ADDITIVE_NUTRITION ===== */
{
  const x = M.ADDITIVE_NUTRITION;
  obj(x, 'ADDITIVE_NUTRITION 是对象');
  eq(keysOf(x), '对象,作用,例子,选择建议,caveat', 'ADDITIVE_NUTRITION 键序列');
  has(x['对象'], '营养强化剂', '对象含营养强化剂');
  has(x['作用'], '年龄阶段', '作用含年龄阶段');
  has(x['作用'], '补充必要的营养成分', '作用含补充营养成分');
  has(x['例子'], '碘酸钾', '例子含碘酸钾');
  has(x['例子'], '硫酸亚铁', '例子含硫酸亚铁');
  has(x['例子'], '硫酸锌', '例子含硫酸锌');
  has(x['选择建议'], '营养师', '选择建议含营养师');
  str(x['caveat'], 'caveat 是有效字符串');
}

/* ===== 31. ADDITIVE_STANDARD ===== */
{
  const x = M.ADDITIVE_STANDARD;
  obj(x, 'ADDITIVE_STANDARD 是对象');
  eq(keysOf(x), '对象,基本要求,可使用情况,GB2760,caveat', 'ADDITIVE_STANDARD 键序列');
  has(x['对象'], 'GB 2760', '对象含 GB 2760');
  has(x['基本要求'], '不应对人体产生任何健康危害', '基本要求含不应对人体产生危害');
  has(x['基本要求'], '不应掩盖食品腐败变质', '基本要求含不应掩盖腐败变质');
  has(x['基本要求'], '不应降低食品本身的营养价值', '基本要求含不应降低营养价值');
  has(x['基本要求'], '尽可能降低在食品中的使用量', '基本要求含尽可能降低使用量');
  has(x['可使用情况'], '保持或提高食品本身的营养价值', '可使用情况含保持营养价值');
  has(x['可使用情况'], '特殊膳食用食品', '可使用情况含特殊膳食用食品');
  has(x['可使用情况'], '便于食品的生产、加工、包装、运输或者储藏', '可使用情况含便于生产加工');
  has(x['GB2760'], '苯甲酸及其钠盐', 'GB2760 含苯甲酸');
  has(x['GB2760'], '酱油', 'GB2760 含酱油');
  has(x['GB2760'], '抗坏血酸', 'GB2760 含抗坏血酸');
  has(x['GB2760'], 'g·kg⁻¹', 'GB2760 含单位 g·kg⁻¹');
  str(x['caveat'], 'caveat 是有效字符串');
  has(x['caveat'], '错行', 'caveat 记错行');
}

/* ===== 32. TOFU ===== */
{
  const x = M.TOFU;
  obj(x, 'TOFU 是对象');
  eq(keysOf(x), '对象,研究目的,收集资料,制作豆腐,结果与讨论,图819,caveat', 'TOFU 键序列');
  has(x['对象'], '豆腐', '对象含豆腐');
  has(x['研究目的'], '胶体和蛋白质性质', '研究目的含胶体和蛋白质性质');
  has(x['研究目的'], '豆制品营养丰富', '研究目的含豆制品营养丰富');
  has(x['收集资料'], '检索资料', '收集资料含检索资料');
  has(x['收集资料'], '石膏', '收集资料含石膏');
  has(x['收集资料'], '氯化镁', '收集资料含氯化镁');
  has(x['制作豆腐'], '点卤', '制作豆腐含点卤');
  has(x['制作豆腐'], '凝固剂的用量', '制作豆腐含凝固剂用量');
  has(x['结果与讨论'], '评判其品质', '结果与讨论含评判品质');
  has(x['结果与讨论'], '撰写研究报告', '结果与讨论含撰写研究报告');
  has(x['图819'], '传统制作过程', '图819 含传统制作过程');
  str(x['caveat'], 'caveat 是有效字符串');
}

/* ===== 33. SECTION2_EXERCISES ===== */
{
  const x = M.SECTION2_EXERCISES;
  obj(x, 'SECTION2_EXERCISES 是对象');
  eq(keysOf(x), '对象,items,caveat', 'SECTION2_EXERCISES 键序列');
  has(x['对象'], '第二节', '对象含第二节');
  arr(x['items'], 'items 是非空数组');
  num(x['items'].length, 7, '第二节题量');
  for (let i = 0; i < x['items'].length; i++) short(x['items'][i], 8, '第二节第' + (i + 1) + '题');
  has(x['items'][0], '三聚氰胺', '第 1 题含三聚氰胺');
  has(x['items'][1], 'OTC', '第 2 题含 OTC');
  has(x['items'][2], '谷氨酸钠', '第 3 题含谷氨酸钠');
  has(x['items'][3], '碳酸氢钠', '第 4 题含碳酸氢钠');
  has(x['items'][4], '农药残留', '第 5 题含农药残留');
  has(x['items'][5], '534 mg', '第 6 题含 534 mg');
  has(x['items'][5], '180 mg', '第 6 题含 180 mg');
  has(x['items'][6], '洪水猛兽', '第 7 题含洪水猛兽');
  str(x['caveat'], 'caveat 是有效字符串');
  has(x['caveat'], '7 题', 'caveat 记题量');
}

/* ===== 34. ENVIRONMENT_PROBLEM ===== */
{
  const x = M.ENVIRONMENT_PROBLEM;
  obj(x, 'ENVIRONMENT_PROBLEM 是对象');
  eq(keysOf(x), '对象,生态背景,定义,caveat', 'ENVIRONMENT_PROBLEM 键序列');
  has(x['对象'], '环境问题', '对象含环境问题');
  has(x['生态背景'], '生物圈', '生态背景含生物圈');
  has(x['生态背景'], '大气圈', '生态背景含大气圈');
  has(x['生态背景'], '岩石圈', '生态背景含岩石圈');
  has(x['生态背景'], '地球生态系统', '生态背景含地球生态系统');
  has(x['定义'], '不合理地开发和利用自然资源', '定义含不合理开发利用');
  has(x['定义'], '生态环境破坏', '定义含生态环境破坏');
  has(x['定义'], '环境污染', '定义含环境污染');
  str(x['caveat'], 'caveat 是有效字符串');
  has(x['caveat'], '连排', 'caveat 记标题连排');
}

/* ===== 35. ENV_MONITOR ===== */
{
  const x = M.ENV_MONITOR;
  obj(x, 'ENV_MONITOR 是对象');
  eq(keysOf(x), '对象,监测作用,三废,图820,caveat', 'ENV_MONITOR 键序列');
  has(x['对象'], '环境监测', '对象含环境监测');
  has(x['监测作用'], '存在形态', '监测作用含存在形态');
  has(x['监测作用'], '可靠的数据', '监测作用含可靠的数据');
  has(x['监测作用'], '环境质量评价和污染治理的基础', '监测作用含环境质量评价基础');
  has(x['三废'], '废气', '三废含废气');
  has(x['三废'], '废水', '三废含废水');
  has(x['三废'], '废渣', '三废含废渣');
  has(x['三废'], '处理不当就会污染环境', '三废含处理不当污染环境');
  has(x['图820'], '大气环境和水环境监测', '图820 含大气与水环境监测');
  str(x['caveat'], 'caveat 是有效字符串');
}

/* ===== 36. AIR_POLLUTION ===== */
{
  const x = M.AIR_POLLUTION;
  obj(x, 'AIR_POLLUTION 是对象');
  eq(keysOf(x), '对象,来源,次生污染物,图821,caveat', 'AIR_POLLUTION 键序列');
  has(x['对象'], '大气污染', '对象含大气污染');
  has(x['来源'], '化石燃料的燃烧', '来源含化石燃料燃烧');
  has(x['来源'], '颗粒物', '来源含颗粒物');
  has(x['来源'], '除了自然因素', '来源含除了自然因素');
  has(x['次生污染物'], '太阳辐射', '次生污染物含太阳辐射');
  has(x['次生污染物'], '酸雨', '次生污染物含酸雨');
  has(x['次生污染物'], '雾霾', '次生污染物含雾霾');
  has(x['次生污染物'], '光化学烟雾', '次生污染物含光化学烟雾');
  has(x['图821'], 'NOx', '图821 含 NOx');
  has(x['图821'], 'SO2', '图821 含 SO2');
  str(x['caveat'], 'caveat 是有效字符串');
  has(x['caveat'], '乱码', 'caveat 记乱码字符');
}

/* ===== 37. WASTEWATER ===== */
{
  const x = M.WASTEWATER;
  obj(x, 'WASTEWATER 是对象');
  eq(keysOf(x), '对象,污水成分,处理方法,一级处理,二级处理,三级处理,图822,caveat', 'WASTEWATER 键序列');
  has(x['对象'], '污水处理', '对象含污水处理');
  has(x['污水成分'], '复杂的成分', '污水成分含复杂的成分');
  has(x['污水成分'], '达到排放标准', '污水成分含达到排放标准');
  has(x['处理方法'], '物理法', '处理方法含物理法');
  has(x['处理方法'], '化学法', '处理方法含化学法');
  has(x['处理方法'], '生物法', '处理方法含生物法');
  has(x['处理方法'], '混凝剂', '处理方法含混凝剂');
  has(x['处理方法'], '聚合氯化铝', '处理方法含聚合氯化铝');
  has(x['处理方法'], '中和法', '处理方法含中和法');
  has(x['一级处理'], '格栅间', '一级处理含格栅间');
  has(x['一级处理'], '达不到排放标准', '一级处理含达不到排放标准');
  has(x['一级处理'], '预处理', '一级处理含预处理');
  has(x['二级处理'], '可降解有机物', '二级处理含可降解有机物');
  has(x['二级处理'], '国家规定的排放标准', '二级处理含国家排放标准');
  has(x['三级处理'], '化学沉淀法', '三级处理含化学沉淀法');
  has(x['三级处理'], '反渗透法', '三级处理含反渗透法');
  has(x['三级处理'], '绿化和景观用水', '三级处理含绿化和景观用水');
  has(x['图822'], '曝气池', '图822 含曝气池');
  has(x['图822'], '二次沉淀池', '图822 含二次沉淀池');
  str(x['caveat'], 'caveat 是有效字符串');
}

/* ===== 38. SOLID_WASTE ===== */
{
  const x = M.SOLID_WASTE;
  obj(x, 'SOLID_WASTE 是对象');
  eq(keysOf(x), '对象,原则,caveat', 'SOLID_WASTE 键序列');
  has(x['对象'], '固体废物', '对象含固体废物');
  has(x['原则'], '无害化', '原则含无害化');
  has(x['原则'], '减量化', '原则含减量化');
  has(x['原则'], '资源化', '原则含资源化');
  has(x['原则'], '减少环境污染和资源回收利用', '原则含两个目的');
  has(x['原则'], '工业废渣和生活垃圾', '原则含工业废渣和生活垃圾');
  str(x['caveat'], 'caveat 是有效字符串');
}

/* ===== 39. GREEN_CHEMISTRY ===== */
{
  const x = M.GREEN_CHEMISTRY;
  obj(x, 'GREEN_CHEMISTRY 是对象');
  eq(keysOf(x), '对象,提出背景,定义,三原则,图824,caveat', 'GREEN_CHEMISTRY 键序列');
  has(x['对象'], '绿色化学', '对象含绿色化学');
  has(x['提出背景'], '环境压力', '提出背景含环境压力');
  has(x['提出背景'], '可持续发展', '提出背景含可持续发展');
  has(x['定义'], '环境友好化学', '定义含环境友好化学');
  has(x['定义'], '先污染后治理', '定义含先污染后治理');
  has(x['定义'], '从源头减少或消除环境污染', '定义含从源头减少污染');
  has(x['三原则'], '减量化', '三原则含减量化');
  has(x['三原则'], '再利用', '三原则含再利用');
  has(x['三原则'], '再循环', '三原则含再循环');
  has(x['三原则'], 'reduce', '三原则含 reduce');
  has(x['三原则'], 'recycle', '三原则含 recycle');
  has(x['三原则'], '人与自然和谐共生', '三原则含人与自然和谐共生');
  has(x['图824'], '绿色化学示意图', '图824 含绿色化学示意图');
  str(x['caveat'], 'caveat 是有效字符串');
}

/* ===== 40. ATOM_ECONOMY ===== */
{
  const x = M.ATOM_ECONOMY;
  obj(x, 'ATOM_ECONOMY 是对象');
  eq(keysOf(x), '对象,原理,定义,与产率区别,caveat', 'ATOM_ECONOMY 键序列');
  has(x['对象'], '原子经济性', '对象含原子经济性');
  has(x['原理'], '原子重新组合', '原理含原子重新组合');
  has(x['原理'], '100%', '原理含 100%');
  has(x['定义'], '期望产物的总质量', '定义含期望产物总质量');
  has(x['定义'], '生成物的总质量之比', '定义含生成物总质量之比');
  has(x['与产率区别'], '原子利用率与产率相同吗', '与产率区别含教材设问');
  has(x['与产率区别'], '非教材原句', '与产率区别标注非教材原句');
  str(x['caveat'], 'caveat 是有效字符串');
}

/* ===== 41. ETHYLENE_OXIDATION ===== */
{
  const x = M.ETHYLENE_OXIDATION;
  obj(x, 'ETHYLENE_OXIDATION 是对象');
  eq(keysOf(x), '对象,旧法名称,旧法反应,新法反应,设问,caveat', 'ETHYLENE_OXIDATION 键序列');
  has(x['对象'], '环氧乙烷', '对象含环氧乙烷');
  has(x['对象'], '原子利用率', '对象含原子利用率');
  has(x['旧法名称'], '氯代乙醇法', '旧法名称含氯代乙醇法');
  has(x['旧法反应'], 'ClCH2CH2OH', '旧法反应含氯乙醇');
  has(x['旧法反应'], 'Ca(OH)2', '旧法反应含氢氧化钙');
  has(x['旧法反应'], 'CaCl2', '旧法反应含氯化钙');
  has(x['新法反应'], '银作催化剂', '新法反应含银作催化剂');
  has(x['新法反应'], '2CH2=CH2 + O2', '新法反应含乙烯与氧气');
  has(x['设问'], '原子利用率与产率相同吗', '设问含原子利用率与产率');
  has(x['设问'], '绿色化学', '设问含绿色化学');
  str(x['caveat'], 'caveat 是有效字符串');
  has(x['caveat'], '结构式', 'caveat 记结构式打散');
}

/* ===== 42. ARTIFICIAL_PHOTOSYNTHESIS ===== */
{
  const x = M.ARTIFICIAL_PHOTOSYNTHESIS;
  obj(x, 'ARTIFICIAL_PHOTOSYNTHESIS 是对象');
  eq(keysOf(x), '对象,自然光合,研究动机,目标,挑战,caveat', 'ARTIFICIAL_PHOTOSYNTHESIS 键序列');
  has(x['对象'], '人工光合作用', '对象含人工光合作用');
  has(x['自然光合'], '2×10¹¹ t', '自然光合含 2×10¹¹ t');
  has(x['自然光合'], '据估计', '自然光合含据估计');
  has(x['研究动机'], '化石燃料', '研究动机含化石燃料');
  has(x['研究动机'], '臭氧层被破坏', '研究动机含臭氧层被破坏');
  has(x['研究动机'], '全球变暖', '研究动机含全球变暖');
  has(x['研究动机'], '固定二氧化碳', '研究动机含固定二氧化碳');
  has(x['目标'], '人工树叶', '目标含人工树叶');
  has(x['目标'], '大规模工业化生产', '目标含大规模工业化生产');
  has(x['挑战'], '新型催化剂', '挑战含新型催化剂');
  has(x['挑战'], '储氢材料', '挑战含储氢材料');
  str(x['caveat'], 'caveat 是有效字符串');
  has(x['caveat'], '双栏', 'caveat 记双栏交错');
}

/* ===== 43. ENV_ENGINEER ===== */
{
  const x = M.ENV_ENGINEER;
  obj(x, 'ENV_ENGINEER 是对象');
  eq(keysOf(x), '对象,职责,方法,工作场景,知识要求,图825,caveat', 'ENV_ENGINEER 键序列');
  has(x['对象'], '环境保护工程师', '对象含环境保护工程师');
  has(x['职责'], '预防和治理环境污染', '职责含预防和治理环境污染');
  has(x['职责'], '管理监督', '职责含管理监督');
  has(x['方法'], '光谱分析', '方法含光谱分析');
  has(x['方法'], '滴定分析', '方法含滴定分析');
  has(x['方法'], 'PM2.5', '方法含 PM2.5');
  has(x['方法'], '农药残留', '方法含农药残留');
  has(x['工作场景'], '污水处理厂', '工作场景含污水处理厂');
  has(x['工作场景'], '给排水系统', '工作场景含给排水系统');
  has(x['知识要求'], '社会责任感', '知识要求含社会责任感');
  has(x['知识要求'], '环境化学', '知识要求含环境化学');
  has(x['图825'], '环境监测', '图825 含环境监测');
  str(x['caveat'], 'caveat 是有效字符串');
}

/* ===== 44. SECTION3_EXERCISES ===== */
{
  const x = M.SECTION3_EXERCISES;
  obj(x, 'SECTION3_EXERCISES 是对象');
  eq(keysOf(x), '对象,items,caveat', 'SECTION3_EXERCISES 键序列');
  has(x['对象'], '第三节', '对象含第三节');
  arr(x['items'], 'items 是非空数组');
  num(x['items'].length, 8, '第三节题量');
  for (let i = 0; i < x['items'].length; i++) short(x['items'][i], 8, '第三节第' + (i + 1) + '题');
  has(x['items'][0], '回收废纸', '第 1 题含回收废纸');
  has(x['items'][1], '含硫化石燃料', '第 2 题含含硫化石燃料');
  has(x['items'][2], '深挖填埋', '第 3 题含深挖填埋');
  has(x['items'][3], '甲基丙烯酸甲酯', '第 4 题含甲基丙烯酸甲酯');
  has(x['items'][4], '含铅汽油', '第 5 题含含铅汽油');
  has(x['items'][5], '400 ℃', '第 6 题含 400 ℃');
  has(x['items'][6], '溶解氧量', '第 7 题含溶解氧量');
  has(x['items'][7], '赤铁矿', '第 8 题含赤铁矿');
  str(x['caveat'], 'caveat 是有效字符串');
  has(x['caveat'], '8 题', 'caveat 记题量');
}

/* ===== 45. INTEGRATION ===== */
{
  const x = M.INTEGRATION;
  obj(x, 'INTEGRATION 是对象');
  eq(keysOf(x), '对象,一自然资源,二化学品,三环境保护,总纲,caveat', 'INTEGRATION 键序列');
  has(x['对象'], '整理与提升', '对象含整理与提升');
  has(x['一自然资源'], '金属矿物', '一含金属矿物');
  has(x['一自然资源'], '清洁低碳', '一含清洁低碳');
  has(x['二化学品'], '化肥', '二含化肥');
  has(x['二化学品'], '食品添加剂', '二含食品添加剂');
  has(x['三环境保护'], '清洁生产', '三含清洁生产');
  has(x['三环境保护'], '清洁能源', '三含清洁能源');
  has(x['三环境保护'], '从源头减少或消除环境污染', '三含从源头减少污染');
  has(x['总纲'], '可持续发展', '总纲含可持续发展');
  has(x['总纲'], '人与自然和谐相处', '总纲含人与自然和谐相处');
  str(x['caveat'], 'caveat 是有效字符串');
}

/* ===== 46. REVIEW_EXERCISES ===== */
{
  const x = M.REVIEW_EXERCISES;
  obj(x, 'REVIEW_EXERCISES 是对象');
  eq(keysOf(x), '对象,items,caveat', 'REVIEW_EXERCISES 键序列');
  has(x['对象'], '复习与提高', '对象含复习与提高');
  arr(x['items'], 'items 是非空数组');
  num(x['items'].length, 11, '复习与提高题量');
  for (let i = 0; i < x['items'].length; i++) short(x['items'][i], 8, '复习第' + (i + 1) + '题');
  has(x['items'][0], 'KIO3', '第 1 题含 KIO3');
  has(x['items'][0], '碘化钾淀粉试纸', '第 1 题含碘化钾淀粉试纸');
  has(x['items'][1], '沼气', '第 2 题含沼气');
  has(x['items'][1], '50%~70%', '第 2 题含 50%~70%');
  has(x['items'][2], '3.5×10⁴ kJ', '第 3 题含 3.5×10⁴ kJ');
  has(x['items'][3], '煤焦油', '第 4 题含煤焦油');
  has(x['items'][4], '46 个水分子', '第 5 题含 46 个水分子');
  has(x['items'][5], '腈纶', '第 6 题含腈纶');
  has(x['items'][6], 'Al2O3·nH2O', '第 7 题含 Al2O3·nH2O');
  has(x['items'][7], 'CuCO3·Cu(OH)2', '第 8 题含 CuCO3·Cu(OH)2');
  has(x['items'][8], 'TiO2', '第 9 题含 TiO2');
  has(x['items'][9], '质量守恒定律', '第 10 题含质量守恒定律');
  has(x['items'][10], '30~50 年', '第 11 题含 30~50 年');
  str(x['caveat'], 'caveat 是有效字符串');
  has(x['caveat'], '11 题', 'caveat 记题量');
}

/* ===== 47. INDEX ===== */
{
  const x = M.INDEX;
  obj(x, 'INDEX 是对象');
  eq(keysOf(x), '对象,items,caveat', 'INDEX 键序列');
  has(x['对象'], '名词索引', '对象含名词索引');
  arr(x['items'], 'items 是非空数组');
  num(x['items'].length, 5, '索引词条数');
  has(x['items'].join(''), '糖类', '索引含糖类');
  has(x['items'].join(''), '烃', '索引含烃');
  has(x['items'].join(''), '化学反应速率', '索引含化学反应速率');
  has(x['items'].join(''), '同分异构现象', '索引含同分异构现象');
  has(x['items'].join(''), '无机非金属材料', '索引含无机非金属材料');
  str(x['caveat'], 'caveat 是有效字符串');
  has(x['caveat'], '截断', 'caveat 记截断');
}

/* ===== 48. resourceOf ===== */
{
  const f = M.resourceOf;
  eq(typeof f, 'function', 'resourceOf 是函数');
  eq(f(''), null, 'resourceOf 空串返回 null');
  eq(f(null), null, 'resourceOf null 返回 null');
  eq(f(undefined), null, 'resourceOf undefined 返回 null');
  eq(f('   '), null, 'resourceOf 纯空白返回 null');
  const miss = f('风能');
  obj(miss, 'resourceOf 未命中返回对象');
  eq(keysOf(miss), '对象,来源,方法,注意,说明', 'resourceOf 未命中键序列');
  eq(miss['对象'], null, 'resourceOf 未命中对象为 null');
  eq(miss['来源'], null, 'resourceOf 未命中来源为 null');
  eq(miss['方法'], null, 'resourceOf 未命中方法为 null');
  eq(miss['注意'], null, 'resourceOf 未命中注意为 null');
  str(miss['说明'], 'resourceOf 未命中说明是有效字符串');
  const hit = f('铝热反应');
  eq(keysOf(hit), '对象,来源,方法,注意', 'resourceOf 命中键序列');
  eq(hit['对象'], '金属矿物的开发利用', 'resourceOf 铝热反应对象名');
  eq(f('电解法炼铝')['对象'], '金属矿物的开发利用', 'resourceOf 电解法炼铝');
  eq(f('金矿')['对象'], '金属矿物的开发利用', 'resourceOf 金矿');
  eq(f('还原法')['对象'], '金属矿物的开发利用', 'resourceOf 还原法');
  eq(f('海水淡化')['对象'], '海水资源的开发利用', 'resourceOf 海水淡化');
  eq(f('海水制盐')['对象'], '海水资源的开发利用', 'resourceOf 海水制盐');
  eq(f('卤水')['对象'], '海水资源的开发利用', 'resourceOf 卤水');
  eq(f('海水提溴')['对象'], '海水提溴（吹出法）', 'resourceOf 海水提溴');
  eq(f('煤的干馏')['对象'], '煤的综合利用', 'resourceOf 煤的干馏');
  eq(f('煤的气化')['对象'], '煤的综合利用', 'resourceOf 煤的气化');
  eq(f('石油分馏')['对象'], '石油的炼制与石油化工', 'resourceOf 石油分馏');
  eq(f('催化裂化')['对象'], '石油的炼制与石油化工', 'resourceOf 催化裂化');
  eq(f('裂解')['对象'], '石油的炼制与石油化工', 'resourceOf 裂解');
  eq(f('天然气水合物')['对象'], '天然气与天然气水合物', 'resourceOf 天然气水合物');
  eq(f('可燃冰')['对象'], '天然气与天然气水合物', 'resourceOf 可燃冰');
  eq(f('生物质')['对象'], '生物质资源的利用', 'resourceOf 生物质');
  eq(f('沼气')['对象'], '生物质资源的利用', 'resourceOf 沼气');
  eq(f('可持续发展')['对象'], '自然资源与可持续发展', 'resourceOf 可持续发展');
  has(hit['来源'], '金属矿物', 'resourceOf 来源含金属矿物');
  has(hit['方法'], '冶炼', 'resourceOf 方法含冶炼');
  str(hit['注意'], 'resourceOf 注意是有效字符串');
  eq(f('潮汐')['对象'], null, 'resourceOf 潮汐为正确 EMPTY');
  eq(f('页岩气')['对象'], null, 'resourceOf 页岩气为正确 EMPTY');
}

/* ===== 49. chemicalOf ===== */
{
  const f = M.chemicalOf;
  eq(f(''), null, 'chemicalOf 空串返回 null');
  eq(f(null), null, 'chemicalOf null 返回 null');
  eq(f(undefined), null, 'chemicalOf undefined 返回 null');
  eq(f('  \t '), null, 'chemicalOf 纯空白返回 null');
  const miss = f('洗衣粉品牌');
  eq(keysOf(miss), '对象,类别,作用,注意,说明', 'chemicalOf 未命中键序列');
  eq(miss['对象'], null, 'chemicalOf 未命中对象为 null');
  eq(miss['类别'], null, 'chemicalOf 未命中类别为 null');
  eq(miss['作用'], null, 'chemicalOf 未命中作用为 null');
  eq(miss['注意'], null, 'chemicalOf 未命中注意为 null');
  str(miss['说明'], 'chemicalOf 未命中说明是有效字符串');
  const hit = f('化肥');
  eq(keysOf(hit), '对象,类别,作用,注意', 'chemicalOf 命中键序列');
  eq(hit['对象'], '化肥、农药的合理施用', 'chemicalOf 化肥对象名');
  eq(f('农药')['对象'], '化肥、农药的合理施用', 'chemicalOf 农药');
  eq(f('除草剂')['对象'], '化肥、农药的合理施用', 'chemicalOf 除草剂');
  eq(f('有机磷')['对象'], '化肥、农药的合理施用', 'chemicalOf 有机磷');
  eq(f('DDT')['对象'], '滴滴涕的功与过', 'chemicalOf DDT');
  eq(f('滴滴涕')['对象'], '滴滴涕的功与过', 'chemicalOf 滴滴涕');
  eq(f('阿司匹林')['对象'], '合理用药', 'chemicalOf 阿司匹林');
  eq(f('处方药')['对象'], '合理用药', 'chemicalOf 处方药');
  eq(f('毒品')['对象'], '合理用药', 'chemicalOf 毒品');
  eq(f('青霉素')['对象'], '合理用药', 'chemicalOf 青霉素');
  eq(f('青蒿素')['对象'], '化学与药物设计、合成', 'chemicalOf 青蒿素');
  eq(f('缓释药物')['对象'], '化学与药物设计、合成', 'chemicalOf 缓释药物');
  eq(f('食品添加剂')['对象'], '安全使用食品添加剂', 'chemicalOf 食品添加剂');
  eq(f('防腐剂')['对象'], '安全使用食品添加剂', 'chemicalOf 防腐剂');
  eq(f('着色剂')['对象'], '安全使用食品添加剂', 'chemicalOf 着色剂');
  eq(f('增味剂')['对象'], '安全使用食品添加剂', 'chemicalOf 增味剂');
  eq(f('膨松剂')['对象'], '安全使用食品添加剂', 'chemicalOf 膨松剂');
  eq(f('凝固剂')['对象'], '安全使用食品添加剂', 'chemicalOf 凝固剂');
  eq(f('抗氧化剂')['对象'], '安全使用食品添加剂', 'chemicalOf 抗氧化剂');
  eq(f('营养强化剂')['对象'], '安全使用食品添加剂', 'chemicalOf 营养强化剂');
  eq(f('甜味剂')['对象'], '安全使用食品添加剂', 'chemicalOf 甜味剂');
  eq(f('配料表')['对象'], '安全使用食品添加剂', 'chemicalOf 配料表');
  eq(f('豆腐')['对象'], '豆腐的制作', 'chemicalOf 豆腐');
  eq(f('石膏')['对象'], '豆腐的制作', 'chemicalOf 石膏');
  eq(f('大宗化学品')['对象'], '化学品的分类与使用原则', 'chemicalOf 大宗化学品');
  eq(f('精细化学品')['对象'], '化学品的分类与使用原则', 'chemicalOf 精细化学品');
  has(hit['类别'], '化学', 'chemicalOf 类别含化学');
  str(hit['作用'], 'chemicalOf 作用是有效字符串');
  str(hit['注意'], 'chemicalOf 注意是有效字符串');
}

/* ===== 50. envOf ===== */
{
  const f = M.envOf;
  eq(f(''), null, 'envOf 空串返回 null');
  eq(f(null), null, 'envOf null 返回 null');
  eq(f(undefined), null, 'envOf undefined 返回 null');
  eq(f('   '), null, 'envOf 纯空白返回 null');
  const miss = f('碳达峰');
  eq(keysOf(miss), '对象,问题,对策,注意,说明', 'envOf 未命中键序列');
  eq(miss['对象'], null, 'envOf 未命中对象为 null');
  eq(miss['问题'], null, 'envOf 未命中问题为 null');
  eq(miss['对策'], null, 'envOf 未命中对策为 null');
  eq(miss['注意'], null, 'envOf 未命中注意为 null');
  str(miss['说明'], 'envOf 未命中说明是有效字符串');
  const hit = f('绿色化学');
  eq(keysOf(hit), '对象,问题,对策,注意', 'envOf 命中键序列');
  eq(hit['对象'], '绿色化学', 'envOf 绿色化学对象名');
  eq(f('环境友好化学')['对象'], '绿色化学', 'envOf 环境友好化学');
  eq(f('原子经济性')['对象'], '原子经济性与原子利用率', 'envOf 原子经济性');
  eq(f('原子利用率')['对象'], '原子经济性与原子利用率', 'envOf 原子利用率');
  eq(f('污水处理')['对象'], '污水处理', 'envOf 污水处理');
  eq(f('废水')['对象'], '污水处理', 'envOf 废水');
  eq(f('水华')['对象'], '污水处理', 'envOf 水华');
  eq(f('赤潮')['对象'], '污水处理', 'envOf 赤潮');
  eq(f('固体废物')['对象'], '固体废物的处理', 'envOf 固体废物');
  eq(f('焚烧')['对象'], '固体废物的处理', 'envOf 焚烧');
  eq(f('填埋')['对象'], '固体废物的处理', 'envOf 填埋');
  eq(f('大气污染')['对象'], '大气污染与次生污染物', 'envOf 大气污染');
  eq(f('酸雨')['对象'], '大气污染与次生污染物', 'envOf 酸雨');
  eq(f('次生污染物')['对象'], '大气污染与次生污染物', 'envOf 次生污染物');
  eq(f('脱硫')['对象'], '大气污染与次生污染物', 'envOf 脱硫');
  eq(f('脱硝')['对象'], '大气污染与次生污染物', 'envOf 脱硝');
  eq(f('环境监测')['对象'], '化学与环境监测', 'envOf 环境监测');
  eq(f('三废')['对象'], '化学与环境监测', 'envOf 三废');
  eq(f('人工光合作用')['对象'], '人工光合作用', 'envOf 人工光合作用');
  eq(f('温室效应')['对象'], '人工光合作用', 'envOf 温室效应');
  eq(f('环境保护工程师')['对象'], '环境保护工程师', 'envOf 环境保护工程师');
  eq(f('环氧乙烷')['对象'], '环氧乙烷两种生产工艺的原子利用率', 'envOf 环氧乙烷');
  has(hit['问题'], '环境', 'envOf 问题含环境');
  str(hit['对策'], 'envOf 对策是有效字符串');
  str(hit['注意'], 'envOf 注意是有效字符串');
  eq(f('可降解塑料')['对象'], null, 'envOf 可降解塑料为正确 EMPTY');
  eq(f('污泥')['对象'], null, 'envOf 污泥为正确 EMPTY');
}

/* ===== 51. reactOf ===== */
{
  const f = M.reactOf;
  eq(f(''), null, 'reactOf 空串返回 null');
  eq(f(null), null, 'reactOf null 返回 null');
  eq(f(undefined), null, 'reactOf undefined 返回 null');
  eq(f('  '), null, 'reactOf 纯空白返回 null');
  const miss = f('复分解');
  eq(keysOf(miss), '对象,类型,方程式,注意,说明', 'reactOf 未命中键序列');
  eq(miss['对象'], null, 'reactOf 未命中对象为 null');
  eq(miss['类型'], null, 'reactOf 未命中类型为 null');
  eq(miss['方程式'], null, 'reactOf 未命中方程式为 null');
  eq(miss['注意'], null, 'reactOf 未命中注意为 null');
  str(miss['说明'], 'reactOf 未命中说明是有效字符串');
  const hit = f('铝热反应');
  eq(keysOf(hit), '对象,类型,方程式,注意', 'reactOf 命中键序列');
  eq(hit['对象'], '铝热反应', 'reactOf 铝热反应对象名');
  has(hit['方程式'], 'Fe2O3', 'reactOf 铝热反应含 Fe2O3');
  eq(f('电解法')['对象'], '电解法冶炼活泼金属', 'reactOf 电解法');
  eq(f('石油裂化')['对象'], '石油的分馏、裂化与裂解', 'reactOf 石油裂化');
  eq(f('裂解')['对象'], '石油的分馏、裂化与裂解', 'reactOf 裂解');
  eq(f('煤的气化')['对象'], '煤的干馏、气化与液化', 'reactOf 煤的气化');
  eq(f('甲醇')['对象'], '煤的干馏、气化与液化', 'reactOf 甲醇');
  eq(f('环氧乙烷')['对象'], '原子经济性反应', 'reactOf 环氧乙烷');
  has(f('环氧乙烷')['方程式'], 'CH2=CH2', 'reactOf 环氧乙烷含乙烯');
  str(hit['类型'], 'reactOf 类型是有效字符串');
  str(hit['注意'], 'reactOf 注意是有效字符串');
  eq(f('缩聚')['对象'], null, 'reactOf 缩聚为正确 EMPTY');
  eq(f('离子方程式')['对象'], null, 'reactOf 离子方程式为正确 EMPTY');
}

/* ===== 52. numberOf ===== */
{
  const f = M.numberOf;
  eq(f(''), null, 'numberOf 空串返回 null');
  eq(f(null), null, 'numberOf null 返回 null');
  eq(f(undefined), null, 'numberOf undefined 返回 null');
  eq(f('   '), null, 'numberOf 纯空白返回 null');
  const miss = f('浓度');
  eq(keysOf(miss), '对象,数值,含义,注意,说明', 'numberOf 未命中键序列');
  eq(miss['对象'], null, 'numberOf 未命中对象为 null');
  eq(miss['数值'], null, 'numberOf 未命中数值为 null');
  eq(miss['含义'], null, 'numberOf 未命中含义为 null');
  eq(miss['注意'], null, 'numberOf 未命中注意为 null');
  str(miss['说明'], 'numberOf 未命中说明是有效字符串');
  const hit = f('海水');
  eq(keysOf(hit), '对象,数值,含义,注意', 'numberOf 命中键序列');
  eq(hit['对象'], '海水储量', 'numberOf 海水对象名');
  has(hit['数值'], '97%', 'numberOf 海水含 97%');
  has(hit['数值'], '1.3×10¹⁸ t', 'numberOf 海水含 1.3×10¹⁸ t');
  eq(f('光合作用')['对象'], '自然光合作用的规模', 'numberOf 光合作用');
  eq(f('汽油')['对象'], '汽油燃烧的能量', 'numberOf 汽油');
  eq(f('46 个水分子')['对象'], '甲烷水合物晶体组成', 'numberOf 46 个水分子');
  eq(f('NH3')['对象'], 'NO 的催化还原条件', 'numberOf NH3');
  eq(f('NO')['对象'], 'NO 的催化还原条件', 'numberOf NO');
  eq(f('金元素')['对象'], '海水中金的储量与含量', 'numberOf 金元素');
  has(f('金元素')['数值'], '5×10⁶ t', 'numberOf 金元素含 5×10⁶ t');
  str(hit['含义'], 'numberOf 含义是有效字符串');
  str(hit['注意'], 'numberOf 注意是有效字符串');
  eq(f('比例')['对象'], null, 'numberOf 比例为正确 EMPTY');
  eq(f('百分数')['对象'], null, 'numberOf 百分数为正确 EMPTY');
}

/* ===== 53. layerOf ===== */
{
  const f = M.layerOf;
  eq(f(''), null, 'layerOf 空串返回 null');
  eq(f(null), null, 'layerOf null 返回 null');
  eq(f(undefined), null, 'layerOf undefined 返回 null');
  eq(f('   '), null, 'layerOf 纯空白返回 null');
  const miss = f('潮汐能');
  eq(keysOf(miss), '层,核心问题,判据,边界,说明', 'layerOf 未命中键序列');
  eq(miss['层'], null, 'layerOf 未命中层为 null');
  eq(miss['核心问题'], null, 'layerOf 未命中核心问题为 null');
  eq(miss['判据'], null, 'layerOf 未命中判据为 null');
  eq(miss['边界'], null, 'layerOf 未命中边界为 null');
  str(miss['说明'], 'layerOf 未命中说明是有效字符串');
  const hit = f('开发层');
  eq(keysOf(hit), '层,核心问题,判据,边界', 'layerOf 命中键序列');
  eq(hit['层'], '开发层', 'layerOf 开发层精确匹配');
  eq(hit['核心问题'], M.UNIT_SKELETON.layers[0].核心问题, 'layerOf 开发层核心问题同源');
  eq(hit['判据'], M.UNIT_SKELETON.layers[0].判据, 'layerOf 开发层判据同源');
  eq(hit['边界'], M.UNIT_SKELETON.layers[0].边界, 'layerOf 开发层边界同源');
  eq(f('使用层')['层'], '使用层', 'layerOf 使用层精确匹配');
  eq(f('保护层')['层'], '保护层', 'layerOf 保护层精确匹配');
  eq(f('金属冶炼')['层'], '开发层', 'layerOf 金属冶炼归开发层');
  eq(f('铝热')['层'], '开发层', 'layerOf 铝热归开发层');
  eq(f('海水')['层'], '开发层', 'layerOf 海水归开发层');
  eq(f('石油分馏')['层'], '开发层', 'layerOf 石油分馏归开发层');
  eq(f('可燃冰')['层'], '开发层', 'layerOf 可燃冰归开发层');
  eq(f('可持续发展')['层'], '开发层', 'layerOf 可持续发展归开发层');
  eq(f('化肥')['层'], '使用层', 'layerOf 化肥归使用层');
  eq(f('DDT')['层'], '使用层', 'layerOf DDT 归使用层');
  eq(f('药品')['层'], '使用层', 'layerOf 药品归使用层');
  eq(f('阿司匹林')['层'], '使用层', 'layerOf 阿司匹林归使用层');
  eq(f('食品添加剂')['层'], '使用层', 'layerOf 食品添加剂归使用层');
  eq(f('零添加')['层'], '使用层', 'layerOf 零添加归使用层');
  eq(f('豆腐')['层'], '使用层', 'layerOf 豆腐归使用层');
  eq(f('精细化工')['层'], '使用层', 'layerOf 精细化工归使用层');
  eq(f('绿色化学')['层'], '保护层', 'layerOf 绿色化学归保护层');
  eq(f('原子经济性')['层'], '保护层', 'layerOf 原子经济性归保护层');
  eq(f('污水处理')['层'], '保护层', 'layerOf 污水处理归保护层');
  eq(f('温室效应')['层'], '保护层', 'layerOf 温室效应归保护层');
  eq(f('赤潮')['层'], '保护层', 'layerOf 赤潮归保护层');
  eq(f('清洁生产')['层'], '保护层', 'layerOf 清洁生产归保护层');
  eq(f('人工光合作用')['层'], '保护层', 'layerOf 人工光合作用归保护层');
  eq(f('环境保护工程师')['层'], '保护层', 'layerOf 环境保护工程师归保护层');
}

/* ===== 54. TRAPS 300 条逐条校验 ===== */
{
  arr(M.TRAPS, 'TRAPS 是非空数组');
  num(M.TRAPS.length, 300, 'TRAPS 总条数');
  num(M.TRAPS.filter(t => t.ok).length, 205, 'TRAPS 对题数');
  num(M.TRAPS.filter(t => !t.ok).length, 95, 'TRAPS 错题数');
  let 键异常 = 0, 判定异常 = 0, why短 = 0, 引号 = 0, 空题干 = 0, ok不一致 = 0;
  const seen = new Set();
  let 重复 = 0;
  for (const t of M.TRAPS) {
    if (keysOf(t) !== 'q,a,why,ok') 键异常++;
    if (t.a !== '对' && t.a !== '错') 判定异常++;
    if (typeof t.why !== 'string' || t.why.length < 6) why短++;
    if (typeof t.q !== 'string' || t.q.length < 4) 空题干++;
    if (String(t.q).includes("'") || String(t.q).includes('\\') || String(t.why).includes("'") || String(t.why).includes('\\')) 引号++;
    if ((t.a === '对') !== t.ok) ok不一致++;
    const k = NQ(t.q);
    if (seen.has(k)) 重复++; else seen.add(k);
  }
  num(键异常, 0, 'TRAPS 键异常数');
  num(判定异常, 0, 'TRAPS 判定非对即错异常数');
  num(why短, 0, 'TRAPS why 短于 6 字符数');
  num(空题干, 0, 'TRAPS 题干过短数');
  num(引号, 0, 'TRAPS 含单引号或反斜杠数');
  num(ok不一致, 0, 'TRAPS ok 与 a 不一致数');
  num(重复, 0, 'TRAPS 去空白重复数');
  let 自命中失败 = 0;
  for (const t of M.TRAPS) {
    const r = M.trapOf(t.q);
    if (!r || NQ(r.q) !== NQ(t.q)) 自命中失败++;
  }
  num(自命中失败, 0, 'TRAPS 自命中失败数');
}

/* ===== 55. trapOf ===== */
{
  const f = M.trapOf;
  eq(typeof f, 'function', 'trapOf 是函数');
  eq(f(''), null, 'trapOf 空串返回 null');
  eq(f(null), null, 'trapOf null 返回 null');
  eq(f(undefined), null, 'trapOf undefined 返回 null');
  eq(f('   '), null, 'trapOf 纯空白返回 null');
  eq(f('这是一句与本章完全无关的话用于测试未命中'), null, 'trapOf 未命中返回 null');
  const t0 = M.TRAPS[0];
  const r = f(t0.q);
  obj(r, 'trapOf 精确命中返回对象');
  eq(keysOf(r), 'q,a,why,ok', 'trapOf 命中键序列');
  eq(r.q, t0.q, 'trapOf 精确命中题干一致');
  eq(r.a, t0.a, 'trapOf 精确命中判定一致');
  eq(r.ok, t0.ok, 'trapOf 精确命中 ok 一致');
  const 二级 = f('除了金、铂等极少数金属');
  obj(二级, 'trapOf 二级包含匹配返回对象');
  eq(二级.q, t0.q, 'trapOf 二级匹配到同一条');
  let 二级通 = 0;
  for (const t of M.TRAPS.slice(0, 40)) {
    if (f(String(t.q).slice(0, 12)) !== null) 二级通++;
  }
  num(二级通, 40, 'trapOf 前 40 条取前 12 字均可命中');
  let 三级通 = 0;
  const 三级样本 = M.TRAPS.slice(0, 20).map(t => NQ(t.q).slice(0, 10) + '这是额外补充的一段无关文字');
  for (const q of 三级样本) {
    if (q.length >= 10 && f(q) !== null) 三级通++;
  }
  num(三级通, 20, 'trapOf 前 20 条加长尾均可命中');
}

/* ===== 汇总 ===== */
const total = pass + fails.length;
console.log('必修2 第八章 化学与可持续发展 测试层：' + pass + ' / ' + total + ' 通过');
if (fails.length) {
  console.log('失败 ' + fails.length + ' 条：');
  for (const f of fails) console.log('  ✗ ' + f);
  process.exit(1);
} else {
  console.log('全部通过 ✔');
}
