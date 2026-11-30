// 高中化学 选择性必修1 第一章 化学反应的热效应 —— 测试层
import * as M from './chem_x1_u1.mjs';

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
  const C = ['UNIT_OPENING','UNIT_SKELETON','CONCEPT_MAP','REACTION_HEAT_INTRO','SYSTEM_SURROUNDING','CALORIMETER','NEUTRALIZATION_HEAT','INTERNAL_ENERGY','ENTHALPY_SIGN','BOND_ENERGY','SECTION1_EXERCISES','THERMOCHEMICAL_EQ','THERMO_RULES','DELTA_H_UNIT_CARD','COMBUSTION_HEAT','COMBUSTION_TABLE','FAT_ENERGY','ROCKET_PROPELLANT','HESS_LAW','HESS_APPLY','HESS_RULES','HESS_HISTORY','EXAMPLE_FES2','EXAMPLE_GLUCOSE','EXAMPLE_CH4_C','SECTION2_EXERCISES','INTEGRATION','REVIEW_EXERCISES','TEXT_BOUNDARY','TRAPS'];
  const F = ['heatOf','equationOf','calcOf','termOf','numberOf','layerOf','trapOf'];
  num(C.length, 30, '业务常量个数');
  num(F.length, 7, '查询函数个数');
  let miss = 0;
  for (const n of C) if (M[n] === undefined) miss++;
  for (const n of F) if (typeof M[n] !== 'function') miss++;
  num(miss, 0, '导出缺失数');
  num(Object.keys(M).length, 37, '导出总数');
}

/* ===== 2. UNIT_OPENING ===== */
{
  const x = M.UNIT_OPENING;
  obj(x, 'UNIT_OPENING 是对象');
  eq(keysOf(x), '章,节,引言,caveat', 'UNIT_OPENING 键序列');
  has(x['章'], '第一章 化学反应的热效应', 'UNIT_OPENING 章名');
  arr(x['节'], 'UNIT_OPENING 节是非空数组');
  num(x['节'].length, 2, 'UNIT_OPENING 节数');
  eq(x['节'][0], '第一节 反应热', 'UNIT_OPENING 第一节');
  eq(x['节'][1], '第二节 反应热的计算', 'UNIT_OPENING 第二节');
  has(x['引言'], '物质的转化过程', 'UNIT_OPENING 引言含物质转化');
  has(x['引言'], '质量守恒定律', 'UNIT_OPENING 引言含质量守恒');
  has(x['引言'], '能量守恒定律', 'UNIT_OPENING 引言含能量守恒');
  has(x['引言'], '能量变化的多少与参加反应的物质种类和多少密切相关', 'UNIT_OPENING 引言含种类和多少');
  has(x['caveat'], '章名副题', 'UNIT_OPENING caveat 含章名副题');
  has(x['caveat'], '未保留', 'UNIT_OPENING caveat 含图未保留');
  has(x['caveat'], 'system', 'UNIT_OPENING caveat 含英文残留');
}

/* ===== 3. UNIT_SKELETON ===== */
{
  const x = M.UNIT_SKELETON;
  obj(x, 'UNIT_SKELETON 是对象');
  eq(keysOf(x), '对象,layers,caveat', 'UNIT_SKELETON 键序列');
  has(x['对象'], '第一章 化学反应的热效应', 'UNIT_SKELETON 对象名');
  arr(x['layers'], 'UNIT_SKELETON layers 是非空数组');
  num(x['layers'].length, 3, 'UNIT_SKELETON 层数');
  eq(x['layers'][0].name, '体系层', '第一层名');
  eq(x['layers'][1].name, '表征层', '第二层名');
  eq(x['layers'][2].name, '求算层', '第三层名');
  for (const L of x['layers']) {
    eq(Object.keys(L).join(','), 'name,对应节,核心问题,判据,边界', '层字段键序列');
    str(L['核心问题'], '层核心问题');
    str(L['判据'], '层判据');
    str(L['边界'], '层边界');
  }
  has(x['layers'][0]['对应节'], '反应热及其测定', '体系层对应节含测定');
  has(x['layers'][0]['对应节'], '反应热与焓变', '体系层对应节含焓变');
  has(x['layers'][1]['对应节'], '热化学方程式', '表征层对应节含热化学方程式');
  has(x['layers'][1]['对应节'], '燃烧热', '表征层对应节含燃烧热');
  has(x['layers'][2]['对应节'], '盖斯定律', '求算层对应节含盖斯定律');
  has(x['layers'][0]['判据'], '内能', '体系层判据含内能');
  has(x['layers'][0]['判据'], '中和反应', '体系层判据含中和反应');
  has(x['layers'][1]['判据'], '书写规则', '表征层判据含书写规则');
  has(x['layers'][1]['判据'], '指定产物', '表征层判据含指定产物');
  has(x['layers'][2]['判据'], '始态终态', '求算层判据含始态终态');
  has(x['caveat'], '符号表征', 'UNIT_SKELETON caveat 含符号表征来源');
  has(x['caveat'], '计算层', 'UNIT_SKELETON caveat 含避开计算层');
}

/* ===== 4. CONCEPT_MAP ===== */
{
  const x = M.CONCEPT_MAP;
  obj(x, 'CONCEPT_MAP 是对象');
  eq(keysOf(x), '对象,第一节,第一节后二,第二节,主线,caveat', 'CONCEPT_MAP 键序列');
  has(x['对象'], '本章结构', 'CONCEPT_MAP 对象名');
  has(x['第一节'], '体系与环境', 'CONCEPT_MAP 第一节含体系与环境');
  has(x['第一节'], '量热计', 'CONCEPT_MAP 第一节含量热计');
  has(x['第一节'], '内能', 'CONCEPT_MAP 第一节含内能');
  has(x['第一节后二'], '热化学方程式', 'CONCEPT_MAP 后二含热化学方程式');
  has(x['第一节后二'], '燃烧热', 'CONCEPT_MAP 后二含燃烧热');
  has(x['第二节'], '盖斯定律', 'CONCEPT_MAP 第二节含盖斯定律');
  has(x['第二节'], '三个例题', 'CONCEPT_MAP 第二节含三个例题');
  has(x['主线'], '体系层', 'CONCEPT_MAP 主线含体系层');
  has(x['主线'], '表征层', 'CONCEPT_MAP 主线含表征层');
  has(x['主线'], '求算层', 'CONCEPT_MAP 主线含求算层');
  has(x['主线'], 'ΔH', 'CONCEPT_MAP 主线含 ΔH');
  has(x['caveat'], '无章首知识地图', 'CONCEPT_MAP caveat 含无章首地图');
  has(x['caveat'], '照录不改', 'CONCEPT_MAP caveat 含照录不改');
}

/* ===== 5. REACTION_HEAT_INTRO ===== */
{
  const x = M.REACTION_HEAT_INTRO;
  obj(x, 'REACTION_HEAT_INTRO 是对象');
  eq(keysOf(x), '对象,常见形式,放热反应,吸热反应,应用,设问,图11,caveat', 'REACTION_HEAT_INTRO 键序列');
  has(x['对象'], '放热反应与吸热反应', 'REACTION_HEAT_INTRO 对象名');
  has(x['常见形式'], '热量的释放或吸收', 'REACTION_HEAT_INTRO 常见形式');
  has(x['常见形式'], '能量变化的常见形式', 'REACTION_HEAT_INTRO 常见形式定性');
  has(x['放热反应'], '燃料的燃烧', 'REACTION_HEAT_INTRO 放热例含燃烧');
  has(x['放热反应'], '酸与碱的中和反应', 'REACTION_HEAT_INTRO 放热例含中和');
  has(x['吸热反应'], '煅烧石灰石', 'REACTION_HEAT_INTRO 吸热例含煅烧石灰石');
  has(x['应用'], '生活、生产和科学研究', 'REACTION_HEAT_INTRO 应用范围');
  has(x['设问'], '如何定量地描述', 'REACTION_HEAT_INTRO 设问');
  has(x['图11'], '乙炔与氧气反应放出的热量用于切割金属', 'REACTION_HEAT_INTRO 图 1-1 图注');
  has(x['caveat'], '未保留', 'REACTION_HEAT_INTRO caveat 含图未保留');
  has(x['caveat'], '图注', 'REACTION_HEAT_INTRO caveat 含图注归位');
}

/* ===== 6. SYSTEM_SURROUNDING ===== */
{
  const x = M.SYSTEM_SURROUNDING;
  obj(x, 'SYSTEM_SURROUNDING 是对象');
  eq(keysOf(x), '对象,必要性,体系,环境,热量定义,反应热定义,等温条件,图12,caveat', 'SYSTEM_SURROUNDING 键序列');
  has(x['对象'], '体系与环境', 'SYSTEM_SURROUNDING 对象名');
  has(x['必要性'], '需要明确体系和环境', 'SYSTEM_SURROUNDING 必要性');
  has(x['体系'], '简称体系', 'SYSTEM_SURROUNDING 体系简称');
  has(x['体系'], '又称系统', 'SYSTEM_SURROUNDING 体系又称系统');
  has(x['环境'], '盛溶液的试管', 'SYSTEM_SURROUNDING 环境含试管');
  has(x['环境'], '空气', 'SYSTEM_SURROUNDING 环境含空气');
  has(x['热量定义'], '因温度不同', 'SYSTEM_SURROUNDING 热量定义含温度不同');
  has(x['热量定义'], '交换或传递的能量', 'SYSTEM_SURROUNDING 热量定义含交换传递');
  has(x['反应热定义'], '在等温条件下', 'SYSTEM_SURROUNDING 反应热定义含等温');
  has(x['反应热定义'], '化学反应的热效应', 'SYSTEM_SURROUNDING 反应热定义含热效应');
  has(x['反应热定义'], '简称反应热', 'SYSTEM_SURROUNDING 反应热定义含简称');
  has(x['等温条件'], '恢复到反应前体系的温度', 'SYSTEM_SURROUNDING 等温条件含恢复温度');
  has(x['等温条件'], '反应前后体系的温度相等', 'SYSTEM_SURROUNDING 等温条件含温度相等');
  has(x['图12'], '体系与环境示意图', 'SYSTEM_SURROUNDING 图 1-2 图注');
  has(x['caveat'], 'system', 'SYSTEM_SURROUNDING caveat 含英文残留');
  has(x['caveat'], '脚注', 'SYSTEM_SURROUNDING caveat 含脚注分离');
}

/* ===== 7. CALORIMETER ===== */
{
  const x = M.CALORIMETER;
  obj(x, 'CALORIMETER 是对象');
  eq(keysOf(x), '对象,手段,测定原理,图13,caveat', 'CALORIMETER 键序列');
  has(x['对象'], '量热计', 'CALORIMETER 对象名');
  has(x['手段'], '通过量热计直接测定', 'CALORIMETER 手段');
  has(x['测定原理'], '盐酸与 NaOH 溶液反应', 'CALORIMETER 测定原理含盐酸 NaOH');
  has(x['测定原理'], '比热容', 'CALORIMETER 测定原理含比热容');
  has(x['测定原理'], '体系的温度升高', 'CALORIMETER 测定原理含温度升高');
  has(x['图13'], '简易量热计示意图', 'CALORIMETER 图 1-3 图注');
  has(x['caveat'], '50 mL 0.55 mol/L NaOH', 'CALORIMETER caveat 含图注插入位置');
}

/* ===== 8. NEUTRALIZATION_HEAT ===== */
{
  const x = M.NEUTRALIZATION_HEAT;
  obj(x, 'NEUTRALIZATION_HEAT 是对象');
  eq(keysOf(x), '对象,提出问题,实验测量,过量原因,数据处理,近似处理,计算参数,计算公式,问题和讨论,结论,caveat', 'NEUTRALIZATION_HEAT 键序列');
  has(x['对象'], '中和反应反应热的测定', 'NEUTRALIZATION_HEAT 对象名');
  has(x['提出问题'], '应该测量哪些数据', 'NEUTRALIZATION_HEAT 提出问题');
  has(x['实验测量'], '50 mL 0.50 mol/L 盐酸', 'NEUTRALIZATION_HEAT 实验测量含盐酸用量');
  has(x['实验测量'], '50 mL 0.55 mol/L NaOH', 'NEUTRALIZATION_HEAT 实验测量含 NaOH 用量');
  has(x['实验测量'], '用水把温度计上的酸冲洗干净', 'NEUTRALIZATION_HEAT 实验测量含冲洗温度计');
  has(x['过量原因'], '保证盐酸完全被中和', 'NEUTRALIZATION_HEAT 过量原因');
  has(x['数据处理'], 't₁', 'NEUTRALIZATION_HEAT 数据处理含 t1');
  has(x['数据处理'], '三次测量所得温度差的平均值', 'NEUTRALIZATION_HEAT 数据处理含三次平均');
  has(x['近似处理'], '密度、比热容与水的相同', 'NEUTRALIZATION_HEAT 近似处理含密度比热容');
  has(x['近似处理'], '忽略量热计的比热容', 'NEUTRALIZATION_HEAT 近似处理含忽略量热计');
  has(x['计算参数'], 'm₁ = 50 g', 'NEUTRALIZATION_HEAT 计算参数含 m1');
  has(x['计算参数'], '4.18 J/(g·℃)', 'NEUTRALIZATION_HEAT 计算参数含比热容数值');
  has(x['计算公式'], '(m₁+m₂)·c·(t₂−t₁)', 'NEUTRALIZATION_HEAT 计算公式');
  has(x['计算公式'], '生成 1 mol H₂O', 'NEUTRALIZATION_HEAT 计算公式含折算');
  has(x['结论'], '57.3 kJ', 'NEUTRALIZATION_HEAT 结论含 57.3');
  has(x['结论'], '强酸的稀溶液与强碱的稀溶液', 'NEUTRALIZATION_HEAT 结论含强弱酸碱');
  has(x['caveat'], '四个标记', 'NEUTRALIZATION_HEAT caveat 含标记连排');
  has(x['caveat'], '六行零散文字', 'NEUTRALIZATION_HEAT caveat 含表格拆散');
}

/* ===== 9. INTERNAL_ENERGY ===== */
{
  const x = M.INTERNAL_ENERGY;
  obj(x, 'INTERNAL_ENERGY 是对象');
  eq(keysOf(x), '对象,内能定义,等压前提,焓定义,焓变,单位,单位脚注,caveat', 'INTERNAL_ENERGY 键序列');
  has(x['对象'], '内能与焓', 'INTERNAL_ENERGY 对象名');
  has(x['内能定义'], '符号为 U', 'INTERNAL_ENERGY 内能符号');
  has(x['内能定义'], '各种能量的总和', 'INTERNAL_ENERGY 内能定义');
  has(x['内能定义'], '温度、压强和物质的聚集状态', 'INTERNAL_ENERGY 内能影响因素');
  has(x['等压前提'], '等压条件', 'INTERNAL_ENERGY 等压前提');
  has(x['焓定义'], '符号为 H', 'INTERNAL_ENERGY 焓符号');
  has(x['焓定义'], '与内能有关的物理量', 'INTERNAL_ENERGY 焓定义');
  has(x['焓变'], '反应热等于反应的焓变', 'INTERNAL_ENERGY 焓变定义');
  has(x['焓变'], 'ΔH', 'INTERNAL_ENERGY 焓变符号');
  has(x['单位'], 'kJ/mol', 'INTERNAL_ENERGY 单位');
  has(x['单位脚注'], '1 mol 反应的焓变', 'INTERNAL_ENERGY 单位脚注');
  has(x['caveat'], '字间距打散', 'INTERNAL_ENERGY caveat 含字间距');
  has(x['caveat'], '脚注', 'INTERNAL_ENERGY caveat 含脚注分离');
}

/* ===== 10. ENTHALPY_SIGN ===== */
{
  const x = M.ENTHALPY_SIGN;
  obj(x, 'ENTHALPY_SIGN 是对象');
  eq(keysOf(x), '对象,规定,放热例,吸热例,图14,caveat', 'ENTHALPY_SIGN 键序列');
  has(x['对象'], '焓变的正负', 'ENTHALPY_SIGN 对象名');
  has(x['规定'], 'ΔH < 0', 'ENTHALPY_SIGN 规定含放热负');
  has(x['规定'], 'ΔH > 0', 'ENTHALPY_SIGN 规定含吸热正');
  has(x['规定'], '焓减小', 'ENTHALPY_SIGN 规定含焓减小');
  has(x['放热例'], 'ΔH = −184.6 kJ/mol', 'ENTHALPY_SIGN 放热例数值');
  has(x['放热例'], '2 mol HCl', 'ENTHALPY_SIGN 放热例含 2 mol HCl');
  has(x['吸热例'], 'ΔH = +131.5 kJ/mol', 'ENTHALPY_SIGN 吸热例数值');
  has(x['吸热例'], 'C 均指石墨', 'ENTHALPY_SIGN 吸热例含石墨说明');
  has(x['吸热例'], '1 mol H₂O(g)', 'ENTHALPY_SIGN 吸热例含水蒸气');
  has(x['图14'], '化学反应中焓的变化示意图', 'ENTHALPY_SIGN 图 1-4 图注');
  has(x['caveat'], '乱码', 'ENTHALPY_SIGN caveat 含乱码');
  has(x['caveat'], '不据乱码断言', 'ENTHALPY_SIGN caveat 含不断言乱码');
}

/* ===== 11. BOND_ENERGY ===== */
{
  const x = M.BOND_ENERGY;
  obj(x, 'BOND_ENERGY 是对象');
  eq(keysOf(x), '对象,断裂吸热,形成放热,计算,与实测对比,结论,图15,caveat', 'BOND_ENERGY 键序列');
  has(x['对象'], '从化学键看反应热的实质', 'BOND_ENERGY 对象名');
  has(x['断裂吸热'], '436 kJ', 'BOND_ENERGY 断裂吸热含 436');
  has(x['断裂吸热'], '243 kJ', 'BOND_ENERGY 断裂吸热含 243');
  has(x['形成放热'], '431 kJ/mol', 'BOND_ENERGY 形成放热含 431');
  has(x['形成放热'], '862 kJ', 'BOND_ENERGY 形成放热含 862');
  has(x['计算'], '679 kJ', 'BOND_ENERGY 计算含 679');
  has(x['计算'], '放出 183 kJ', 'BOND_ENERGY 计算含 183');
  has(x['与实测对比'], '−184.6 kJ/mol', 'BOND_ENERGY 与实测对比含实测值');
  has(x['与实测对比'], '很接近', 'BOND_ENERGY 与实测对比含接近');
  has(x['结论'], '主要原因', 'BOND_ENERGY 结论');
  has(x['图15'], '能量变化示意图', 'BOND_ENERGY 图 1-5 图注');
  has(x['caveat'], '零散字符行', 'BOND_ENERGY caveat 含拆散');
  has(x['caveat'], '只取正文', 'BOND_ENERGY caveat 含只取正文');
}

/* ===== 12. SECTION1_EXERCISES ===== */
{
  const x = M.SECTION1_EXERCISES;
  obj(x, 'SECTION1_EXERCISES 是对象');
  eq(keysOf(x), '对象,items,caveat', 'SECTION1_EXERCISES 键序列');
  has(x['对象'], '第一节 练习与应用', 'SECTION1_EXERCISES 对象名');
  arr(x['items'], 'SECTION1_EXERCISES items 非空');
  num(x['items'].length, 5, 'SECTION1_EXERCISES 题数');
  has(x['items'][0], 'Cu(s)', 'SECTION1_EXERCISES 第 1 题含 Cu');
  has(x['items'][0], '157.3 kJ', 'SECTION1_EXERCISES 第 1 题含 157.3');
  has(x['items'][1], '946 kJ', 'SECTION1_EXERCISES 第 2 题含 946');
  has(x['items'][1], '632 kJ', 'SECTION1_EXERCISES 第 2 题含 632');
  has(x['items'][2], '571.6 kJ', 'SECTION1_EXERCISES 第 3 题含 571.6');
  has(x['items'][2], '燃烧热', 'SECTION1_EXERCISES 第 3 题含燃烧热');
  has(x['items'][3], '这种说法是否正确', 'SECTION1_EXERCISES 第 4 题设问');
  has(x['items'][4], '氢能', 'SECTION1_EXERCISES 第 5 题含氢能');
  has(x['items'][4], '附录Ⅰ', 'SECTION1_EXERCISES 第 5 题含附录');
  has(x['caveat'], '压平', 'SECTION1_EXERCISES caveat 含压平');
}

/* ===== 13. THERMOCHEMICAL_EQ ===== */
{
  const x = M.THERMOCHEMICAL_EQ;
  obj(x, 'THERMOCHEMICAL_EQ 是对象');
  eq(keysOf(x), '对象,必要性,对比,示例,定义,水例,意义,caveat', 'THERMOCHEMICAL_EQ 键序列');
  has(x['对象'], '热化学方程式', 'THERMOCHEMICAL_EQ 对象名');
  has(x['必要性'], '如何表示化学反应的反应热', 'THERMOCHEMICAL_EQ 必要性');
  has(x['对比'], '没有表明其中的能量变化', 'THERMOCHEMICAL_EQ 对比含未表明能量');
  has(x['示例'], 'ΔH = −184.6 kJ/mol', 'THERMOCHEMICAL_EQ 示例含 ΔH');
  has(x['示例'], '184.6 kJ 的热量', 'THERMOCHEMICAL_EQ 示例含放出热量');
  has(x['定义'], '反应所释放或吸收的热量的化学方程式', 'THERMOCHEMICAL_EQ 定义');
  has(x['水例'], '241.8 kJ', 'THERMOCHEMICAL_EQ 水例含气相');
  has(x['水例'], '285.8 kJ', 'THERMOCHEMICAL_EQ 水例含液相');
  has(x['意义'], '生产和科学研究', 'THERMOCHEMICAL_EQ 意义');
  has(x['caveat'], 'thermochemical equation', 'THERMOCHEMICAL_EQ caveat 含英文残留');
  has(x['caveat'], '还原为 ½O₂(g)', 'THERMOCHEMICAL_EQ caveat 含还原系数');
}

/* ===== 14. THERMO_RULES ===== */
{
  const x = M.THERMO_RULES;
  obj(x, 'THERMO_RULES 是对象');
  eq(keysOf(x), '对象,规则一,规则二,规则三,分数例,对应原则,图16,caveat', 'THERMO_RULES 键序列');
  has(x['对象'], '书写热化学方程式的三点注意', 'THERMO_RULES 对象名');
  has(x['规则一'], '需注明反应时的温度和压强', 'THERMO_RULES 规则一');
  has(x['规则一'], '25 ℃ 和 101 kPa', 'THERMO_RULES 规则一含默认条件');
  has(x['规则二'], '需注明反应物和生成物的聚集状态', 'THERMO_RULES 规则二');
  has(x['规则二'], '冰熔化为水', 'THERMO_RULES 规则二含冰熔化');
  has(x['规则二'], '水蒸发为水蒸气', 'THERMO_RULES 规则二含水蒸发');
  has(x['规则三'], '可以是整数，也可以是分数', 'THERMO_RULES 规则三');
  has(x['分数例'], '−184.6 kJ/mol', 'THERMO_RULES 分数例含 184.6');
  has(x['分数例'], '−92.3 kJ/mol', 'THERMO_RULES 分数例含 92.3');
  has(x['分数例'], '两倍', 'THERMO_RULES 分数例含两倍');
  has(x['对应原则'], '一一对应', 'THERMO_RULES 对应原则');
  has(x['图16'], '水的聚集状态变化时的焓变示意图', 'THERMO_RULES 图 1-6 图注');
  has(x['caveat'], '压平', 'THERMO_RULES caveat 含压平');
}

/* ===== 15. DELTA_H_UNIT_CARD ===== */
{
  const x = M.DELTA_H_UNIT_CARD;
  obj(x, 'DELTA_H_UNIT_CARD 是对象');
  eq(keysOf(x), '对象,一般式,示例,分数示例,结论,caveat', 'DELTA_H_UNIT_CARD 键序列');
  has(x['对象'], 'mol⁻¹', 'DELTA_H_UNIT_CARD 对象名含 mol-1');
  has(x['一般式'], '每摩尔反应', 'DELTA_H_UNIT_CARD 一般式含每摩尔反应');
  has(x['一般式'], '既不是指「每摩尔 A」', 'DELTA_H_UNIT_CARD 一般式含否定 A');
  has(x['示例'], '−184.6 kJ/mol', 'DELTA_H_UNIT_CARD 示例数值');
  has(x['示例'], '放出 184.6 kJ', 'DELTA_H_UNIT_CARD 示例含放出');
  has(x['分数示例'], '−92.3 kJ/mol', 'DELTA_H_UNIT_CARD 分数示例数值');
  has(x['分数示例'], '0.5 mol H₂(g)', 'DELTA_H_UNIT_CARD 分数示例含 0.5 mol');
  has(x['结论'], '一一对应', 'DELTA_H_UNIT_CARD 结论');
  has(x['caveat'], '双栏', 'DELTA_H_UNIT_CARD caveat 含双栏交错');
}

/* ===== 16. COMBUSTION_HEAT ===== */
{
  const x = M.COMBUSTION_HEAT;
  obj(x, 'COMBUSTION_HEAT 是对象');
  eq(keysOf(x), '对象,缘起,定义,指定产物,测定,氢例,附录,caveat', 'COMBUSTION_HEAT 键序列');
  has(x['对象'], '燃烧热', 'COMBUSTION_HEAT 对象名');
  has(x['缘起'], '与燃料品质相关', 'COMBUSTION_HEAT 缘起');
  has(x['定义'], '1 mol 纯物质完全燃烧', 'COMBUSTION_HEAT 定义含 1 mol 纯物质');
  has(x['定义'], '101 kPa', 'COMBUSTION_HEAT 定义含 101 kPa');
  has(x['定义'], '单位是 kJ/mol', 'COMBUSTION_HEAT 定义含单位');
  has(x['指定产物'], 'CO₂(g)', 'COMBUSTION_HEAT 指定产物含 CO2');
  has(x['指定产物'], 'H₂O(l)', 'COMBUSTION_HEAT 指定产物含水');
  has(x['指定产物'], 'SO₂(g)', 'COMBUSTION_HEAT 指定产物含 SO2');
  has(x['指定产物'], 'N₂(g)', 'COMBUSTION_HEAT 指定产物含 N2');
  has(x['测定'], '利用量热计由实验测得', 'COMBUSTION_HEAT 测定');
  has(x['氢例'], '285.8 kJ', 'COMBUSTION_HEAT 氢例含 285.8');
  has(x['氢例'], '这就是 H₂ 的燃烧热', 'COMBUSTION_HEAT 氢例结论');
  has(x['附录'], '附录Ⅰ', 'COMBUSTION_HEAT 附录');
  has(x['caveat'], '脚注', 'COMBUSTION_HEAT caveat 含脚注分离');
  has(x['caveat'], '压平', 'COMBUSTION_HEAT caveat 含压平');
}

/* ===== 17. COMBUSTION_TABLE ===== */
{
  const x = M.COMBUSTION_TABLE;
  obj(x, 'COMBUSTION_TABLE 是对象');
  eq(keysOf(x), '对象,背景,焦炭,辛烷,甲烷,caveat', 'COMBUSTION_TABLE 键序列');
  has(x['对象'], '煤、石油、天然气', 'COMBUSTION_TABLE 对象名');
  has(x['背景'], '化石燃料', 'COMBUSTION_TABLE 背景');
  has(x['焦炭'], '−393.5 kJ/mol', 'COMBUSTION_TABLE 焦炭数值');
  has(x['焦炭'], '煤干馏', 'COMBUSTION_TABLE 焦炭含煤干馏');
  has(x['辛烷'], '−5 518 kJ/mol', 'COMBUSTION_TABLE 辛烷数值');
  has(x['辛烷'], '25/2 O₂', 'COMBUSTION_TABLE 辛烷含氧气系数');
  has(x['辛烷'], '汽油的成分之一', 'COMBUSTION_TABLE 辛烷含汽油');
  has(x['甲烷'], '−890.3 kJ/mol', 'COMBUSTION_TABLE 甲烷数值');
  has(x['甲烷'], '天然气的主要成分', 'COMBUSTION_TABLE 甲烷含天然气');
  has(x['caveat'], '严重错行', 'COMBUSTION_TABLE caveat 含错行');
  has(x['caveat'], '碳氢守恒', 'COMBUSTION_TABLE caveat 含还原依据');
}

/* ===== 18. FAT_ENERGY ===== */
{
  const x = M.FAT_ENERGY;
  obj(x, 'FAT_ENERGY 是对象');
  eq(keysOf(x), '对象,引入,储存功能,占比,其他功能,推荐量,软脂酸,与体内反应,caveat', 'FAT_ENERGY 键序列');
  has(x['对象'], '脂肪', 'FAT_ENERGY 对象名');
  has(x['储存功能'], '储存能量的重要物质', 'FAT_ENERGY 储存功能');
  has(x['储存功能'], '水解反应', 'FAT_ENERGY 储存功能含水解');
  has(x['储存功能'], '高级脂肪酸和甘油', 'FAT_ENERGY 储存功能含水解产物');
  has(x['储存功能'], '氧化反应', 'FAT_ENERGY 储存功能含氧化');
  has(x['占比'], '10%~20%', 'FAT_ENERGY 占比数值');
  has(x['其他功能'], '必需脂肪酸', 'FAT_ENERGY 其他功能含必需脂肪酸');
  has(x['其他功能'], '脂溶性维生素', 'FAT_ENERGY 其他功能含脂溶性维生素');
  has(x['其他功能'], '维持体温恒定', 'FAT_ENERGY 其他功能含体温');
  has(x['推荐量'], '25~30 g', 'FAT_ENERGY 推荐量');
  has(x['推荐量'], '50~60 g', 'FAT_ENERGY 总量');
  has(x['推荐量'], '中国营养学会', 'FAT_ENERGY 推荐机构');
  has(x['软脂酸'], 'CH₃(CH₂)₁₄COOH', 'FAT_ENERGY 软脂酸化学式');
  has(x['软脂酸'], '−9 977 kJ/mol', 'FAT_ENERGY 软脂酸燃烧焓变');
  has(x['软脂酸'], '16CO₂(g)', 'FAT_ENERGY 软脂酸含 CO2 系数');
  has(x['与体内反应'], '完全相同', 'FAT_ENERGY 与体内反应结论');
  has(x['caveat'], '双栏', 'FAT_ENERGY caveat 含双栏交错');
}

/* ===== 19. ROCKET_PROPELLANT ===== */
{
  const x = M.ROCKET_PROPELLANT;
  obj(x, 'ROCKET_PROPELLANT 是对象');
  eq(keysOf(x), '对象,研究目的,研究任务,结果与讨论,caveat', 'ROCKET_PROPELLANT 键序列');
  has(x['对象'], '火箭推进剂', 'ROCKET_PROPELLANT 对象名');
  has(x['研究目的'], '航天和军事', 'ROCKET_PROPELLANT 研究目的含应用领域');
  has(x['研究任务'], '发展历史', 'ROCKET_PROPELLANT 研究任务含历史');
  has(x['研究任务'], '类型、成分和特点', 'ROCKET_PROPELLANT 研究任务含类型成分');
  has(x['结果与讨论'], '撰写研究报告', 'ROCKET_PROPELLANT 结果与讨论');
  has(x['caveat'], '完整可辨', 'ROCKET_PROPELLANT caveat 含完整可辨');
}

/* ===== 20. HESS_LAW ===== */
{
  const x = M.HESS_LAW;
  obj(x, 'HESS_LAW 是对象');
  eq(keysOf(x), '对象,缘起,内容,推论,类比,意义,图17,caveat', 'HESS_LAW 键序列');
  has(x['对象'], '盖斯定律', 'HESS_LAW 对象名');
  has(x['缘起'], '1836 年', 'HESS_LAW 缘起含年份');
  has(x['缘起'], 'G. H. Hess', 'HESS_LAW 缘起含人名');
  has(x['内容'], '不管是一步完成的还是分几步完成的', 'HESS_LAW 内容');
  has(x['内容'], '其反应热是相同的', 'HESS_LAW 内容含相同');
  has(x['推论'], '始态和终态', 'HESS_LAW 推论含始态终态');
  has(x['推论'], '与反应的途径无关', 'HESS_LAW 推论含途径无关');
  has(x['类比'], '登山', 'HESS_LAW 类比含登山');
  has(x['类比'], '300 m', 'HESS_LAW 类比含 300 m');
  has(x['类比'], '势能变化', 'HESS_LAW 类比含势能');
  has(x['意义'], '间接地', 'HESS_LAW 意义含间接');
  has(x['意义'], '副反应', 'HESS_LAW 意义含副反应');
  has(x['图17'], '人的势能变化与上山的途径无关', 'HESS_LAW 图 1-7 图注');
  has(x['caveat'], '乱码', 'HESS_LAW caveat 含乱码');
  has(x['caveat'], '400 m 与 100 m', 'HESS_LAW caveat 含推知标注');
  has(x['caveat'], 'Hess law', 'HESS_LAW caveat 含英文残留');
}

/* ===== 21. HESS_APPLY ===== */
{
  const x = M.HESS_APPLY;
  obj(x, 'HESS_APPLY 是对象');
  eq(keysOf(x), '对象,难题,可测反应,途径分析,计算,结论,caveat', 'HESS_APPLY 键序列');
  has(x['对象'], 'C(s) + ½O₂(g) = CO(g)', 'HESS_APPLY 对象名含目标反应');
  has(x['难题'], '无法直接测定', 'HESS_APPLY 难题含无法测定');
  has(x['难题'], '冶金工业', 'HESS_APPLY 难题含用途');
  has(x['可测反应'], '−393.5 kJ/mol', 'HESS_APPLY 可测反应含 393.5');
  has(x['可测反应'], '−283.0 kJ/mol', 'HESS_APPLY 可测反应含 283.0');
  has(x['途径分析'], '一步完成', 'HESS_APPLY 途径分析含一步');
  has(x['途径分析'], '分两步完成', 'HESS_APPLY 途径分析含两步');
  has(x['计算'], 'ΔH₁ = ΔH₂ + ΔH₃', 'HESS_APPLY 计算含关系式');
  has(x['计算'], '−110.5 kJ/mol', 'HESS_APPLY 计算含结果');
  has(x['结论'], '已知反应的反应热来计算未知反应的反应热', 'HESS_APPLY 结论');
  has(x['caveat'], '零散字符', 'HESS_APPLY caveat 含示意图残缺');
  has(x['caveat'], '重建', 'HESS_APPLY caveat 含重建');
}

/* ===== 22. HESS_RULES ===== */
{
  const x = M.HESS_RULES;
  obj(x, 'HESS_RULES 是对象');
  eq(keysOf(x), '对象,逆反应,加减,caveat', 'HESS_RULES 键序列');
  has(x['对象'], '两条运算规则', 'HESS_RULES 对象名');
  has(x['逆反应'], 'ΔH = −a kJ/mol', 'HESS_RULES 逆反应含变号');
  has(x['加减'], '相加减', 'HESS_RULES 加减规则');
  has(x['caveat'], '连排', 'HESS_RULES caveat 含连排');
}

/* ===== 23. HESS_HISTORY ===== */
{
  const x = M.HESS_HISTORY;
  obj(x, 'HESS_HISTORY 是对象');
  eq(keysOf(x), '对象,盖斯生平,盖斯工作,前人工作,历史地位,caveat', 'HESS_HISTORY 键序列');
  has(x['对象'], '盖斯', 'HESS_HISTORY 对象名');
  has(x['盖斯生平'], '1802 年', 'HESS_HISTORY 生平含生年');
  has(x['盖斯生平'], '瑞士的日内瓦', 'HESS_HISTORY 生平含出生地');
  has(x['盖斯生平'], '俄国科学院院士', 'HESS_HISTORY 生平含院士');
  has(x['盖斯工作'], '1836 年', 'HESS_HISTORY 工作含年份');
  has(x['盖斯工作'], '量热计', 'HESS_HISTORY 工作含量热计');
  has(x['盖斯工作'], '硫酸', 'HESS_HISTORY 工作含硫酸');
  has(x['前人工作'], '拉瓦锡', 'HESS_HISTORY 前人含拉瓦锡');
  has(x['前人工作'], '拉普拉斯', 'HESS_HISTORY 前人含拉普拉斯');
  has(x['前人工作'], '冰量热计', 'HESS_HISTORY 前人含冰量热计');
  has(x['历史地位'], '早于能量守恒定律', 'HESS_HISTORY 地位含早于能量守恒');
  has(x['历史地位'], '化学热力学发展的基础', 'HESS_HISTORY 地位含基础');
  has(x['caveat'], '双栏', 'HESS_HISTORY caveat 含双栏交错');
}

/* ===== 24. EXAMPLE_FES2 ===== */
{
  const x = M.EXAMPLE_FES2;
  obj(x, 'EXAMPLE_FES2 是对象');
  eq(keysOf(x), '对象,题干,第一问解答,第二问解答,答,caveat', 'EXAMPLE_FES2 键序列');
  has(x['对象'], '黄铁矿', 'EXAMPLE_FES2 对象名');
  has(x['题干'], 'FeS₂', 'EXAMPLE_FES2 题干含 FeS2');
  has(x['题干'], '853 kJ', 'EXAMPLE_FES2 题干含 853');
  has(x['题干'], '制硫酸', 'EXAMPLE_FES2 题干含制硫酸');
  has(x['第一问解答'], '−853 kJ/mol', 'EXAMPLE_FES2 第一问含焓变');
  has(x['第一问解答'], '11/4 O₂', 'EXAMPLE_FES2 第一问含氧气系数');
  has(x['第二问解答'], '120 g·mol⁻¹', 'EXAMPLE_FES2 第二问含摩尔质量');
  has(x['第二问解答'], '7.5 mol', 'EXAMPLE_FES2 第二问含物质的量');
  has(x['第二问解答'], '90%', 'EXAMPLE_FES2 第二问含纯度');
  has(x['答'], '6 398 kJ', 'EXAMPLE_FES2 答案数值');
  has(x['caveat'], '压平且错位', 'EXAMPLE_FES2 caveat 含压平错位');
  has(x['caveat'], '11/4', 'EXAMPLE_FES2 caveat 含还原说明');
}

/* ===== 25. EXAMPLE_GLUCOSE ===== */
{
  const x = M.EXAMPLE_GLUCOSE;
  obj(x, 'EXAMPLE_GLUCOSE 是对象');
  eq(keysOf(x), '对象,题干,解答,答,caveat', 'EXAMPLE_GLUCOSE 键序列');
  has(x['对象'], '葡萄糖', 'EXAMPLE_GLUCOSE 对象名');
  has(x['题干'], 'C₆H₁₂O₆(s)', 'EXAMPLE_GLUCOSE 题干含葡萄糖');
  has(x['题干'], '−2 800 kJ/mol', 'EXAMPLE_GLUCOSE 题干含焓变');
  has(x['题干'], '100 g', 'EXAMPLE_GLUCOSE 题干含质量');
  has(x['解答'], '180 g·mol⁻¹', 'EXAMPLE_GLUCOSE 解答含摩尔质量');
  has(x['解答'], '0.556 mol', 'EXAMPLE_GLUCOSE 解答含物质的量');
  has(x['答'], '1 557 kJ', 'EXAMPLE_GLUCOSE 答案数值');
  has(x['caveat'], '截断', 'EXAMPLE_GLUCOSE caveat 含截断');
  has(x['caveat'], '丢失横线', 'EXAMPLE_GLUCOSE caveat 含分式丢失');
}

/* ===== 26. EXAMPLE_CH4_C ===== */
{
  const x = M.EXAMPLE_CH4_C;
  obj(x, 'EXAMPLE_CH4_C 是对象');
  eq(keysOf(x), '对象,题干,解答,答,caveat', 'EXAMPLE_CH4_C 键序列');
  has(x['对象'], '例题 3', 'EXAMPLE_CH4_C 对象名');
  has(x['题干'], '+131.5 kJ/mol', 'EXAMPLE_CH4_C 题干含 131.5');
  has(x['题干'], '+205.9 kJ/mol', 'EXAMPLE_CH4_C 题干含 205.9');
  has(x['题干'], '制取氢气', 'EXAMPLE_CH4_C 题干含制氢');
  has(x['解答'], '逆反应', 'EXAMPLE_CH4_C 解答含逆反应');
  has(x['解答'], '−131.5 kJ/mol', 'EXAMPLE_CH4_C 解答含变号');
  has(x['答'], '+74.4 kJ/mol', 'EXAMPLE_CH4_C 答案数值');
  has(x['caveat'], '拆成多行', 'EXAMPLE_CH4_C caveat 含拆行');
  has(x['caveat'], '+)', 'EXAMPLE_CH4_C caveat 含竖式标记');
}

/* ===== 27. SECTION2_EXERCISES ===== */
{
  const x = M.SECTION2_EXERCISES;
  obj(x, 'SECTION2_EXERCISES 是对象');
  eq(keysOf(x), '对象,items,caveat', 'SECTION2_EXERCISES 键序列');
  has(x['对象'], '第二节 练习与应用', 'SECTION2_EXERCISES 对象名');
  arr(x['items'], 'SECTION2_EXERCISES items 非空');
  num(x['items'].length, 6, 'SECTION2_EXERCISES 题数');
  has(x['items'][0], '4 g 硫粉', 'SECTION2_EXERCISES 第 1 题含硫粉');
  has(x['items'][0], '37 kJ', 'SECTION2_EXERCISES 第 1 题含 37');
  has(x['items'][1], '241.8 kJ', 'SECTION2_EXERCISES 第 2 题含 241.8');
  has(x['items'][1], '2.444 kJ', 'SECTION2_EXERCISES 第 2 题含 2.444');
  has(x['items'][2], '丁烷', 'SECTION2_EXERCISES 第 3 题含丁烷');
  has(x['items'][2], '5×10⁵ kJ', 'SECTION2_EXERCISES 第 3 题含 5×10⁵');
  has(x['items'][2], '44 kJ', 'SECTION2_EXERCISES 第 3 题含 44');
  has(x['items'][3], '肼', 'SECTION2_EXERCISES 第 4 题含肼');
  has(x['items'][4], '载人航天器', 'SECTION2_EXERCISES 第 5 题含航天器');
  has(x['items'][5], 'CO(g) + H₂O(g)', 'SECTION2_EXERCISES 第 6 题含反应');
  has(x['caveat'], '错行严重', 'SECTION2_EXERCISES caveat 含错行');
  has(x['caveat'], '顺序错', 'SECTION2_EXERCISES caveat 含方程式顺序错');
}

/* ===== 28. INTEGRATION ===== */
{
  const x = M.INTEGRATION;
  obj(x, 'INTEGRATION 是对象');
  eq(keysOf(x), '对象,一认识视角,二热效应,三热化学方程式,计算线索,caveat', 'INTEGRATION 键序列');
  has(x['对象'], '整理与提升', 'INTEGRATION 对象名');
  has(x['一认识视角'], '体系内能（U）', 'INTEGRATION 视角含内能');
  has(x['一认识视角'], '体系与环境的能量转化', 'INTEGRATION 视角含能量转化');
  has(x['一认识视角'], '等温等压', 'INTEGRATION 视角含等温等压');
  has(x['二热效应'], '体系与环境间的热交换', 'INTEGRATION 热效应含热交换');
  has(x['二热效应'], '化学键断裂和形成', 'INTEGRATION 热效应含化学键');
  has(x['二热效应'], '符号表征', 'INTEGRATION 热效应含符号表征');
  has(x['二热效应'], 'H₂ 与 Cl₂', 'INTEGRATION 热效应含 H2 Cl2 例');
  has(x['三热化学方程式'], '物质变化', 'INTEGRATION 热化学方程式含物质变化');
  has(x['三热化学方程式'], '能量变化', 'INTEGRATION 热化学方程式含能量变化');
  has(x['三热化学方程式'], '质量守恒定律和能量守恒定律', 'INTEGRATION 热化学方程式含两守恒');
  has(x['计算线索'], '盖斯定律', 'INTEGRATION 计算线索含盖斯定律');
  has(x['caveat'], '树状图', 'INTEGRATION caveat 含树状图残缺');
  has(x['caveat'], '归并', 'INTEGRATION caveat 含语义归并');
}

/* ===== 29. REVIEW_EXERCISES ===== */
{
  const x = M.REVIEW_EXERCISES;
  obj(x, 'REVIEW_EXERCISES 是对象');
  eq(keysOf(x), '对象,items,caveat', 'REVIEW_EXERCISES 键序列');
  has(x['对象'], '复习与提高', 'REVIEW_EXERCISES 对象名');
  arr(x['items'], 'REVIEW_EXERCISES items 非空');
  num(x['items'].length, 10, 'REVIEW_EXERCISES 题数');
  has(x['items'][0], '液态水', 'REVIEW_EXERCISES 第 1 题含液态水');
  has(x['items'][1], '−92.4 kJ/mol', 'REVIEW_EXERCISES 第 2 题含 92.4');
  has(x['items'][1], '391 kJ', 'REVIEW_EXERCISES 第 2 题含 391');
  has(x['items'][2], '142.9 kJ', 'REVIEW_EXERCISES 第 3 题含 142.9');
  has(x['items'][3], '−184.6 kJ/mol', 'REVIEW_EXERCISES 第 4 题含 184.6');
  has(x['items'][4], '66.77 kJ', 'REVIEW_EXERCISES 第 5 题含 66.77');
  has(x['items'][5], '+241.8 kJ/mol', 'REVIEW_EXERCISES 第 6 题含 241.8');
  has(x['items'][6], '1 299.6 kJ', 'REVIEW_EXERCISES 第 7 题含 1299.6');
  has(x['items'][7], '−1 203.4 kJ/mol', 'REVIEW_EXERCISES 第 8 题含 1203.4');
  has(x['items'][8], '丙烷', 'REVIEW_EXERCISES 第 9 题含丙烷');
  has(x['items'][9], '−2 219.9 kJ/mol', 'REVIEW_EXERCISES 第 10 题含 2219.9');
  has(x['caveat'], '严重错行', 'REVIEW_EXERCISES caveat 含错行');
}

/* ===== 30. TEXT_BOUNDARY ===== */
{
  const x = M.TEXT_BOUNDARY;
  obj(x, 'TEXT_BOUNDARY 是对象');
  eq(keysOf(x), '对象,行数,页眉残留,英文残留,图注缺失,索引缺失,caveat', 'TEXT_BOUNDARY 键序列');
  has(x['对象'], '文本边界', 'TEXT_BOUNDARY 对象名');
  has(x['行数'], '403 行', 'TEXT_BOUNDARY 行数');
  has(x['行数'], '25829 字节', 'TEXT_BOUNDARY 字节数');
  has(x['页眉残留'], '化学反应的热效应', 'TEXT_BOUNDARY 页眉一');
  has(x['页眉残留'], '反应热的计算', 'TEXT_BOUNDARY 页眉二');
  has(x['英文残留'], 'system', 'TEXT_BOUNDARY 英文残留含 system');
  has(x['英文残留'], 'thermochemical equation', 'TEXT_BOUNDARY 英文残留含热化学方程式');
  has(x['英文残留'], 'Hess law', 'TEXT_BOUNDARY 英文残留含 Hess law');
  has(x['图注缺失'], '七幅图', 'TEXT_BOUNDARY 图注缺失含七幅图');
  has(x['索引缺失'], '无「名词索引」栏目', 'TEXT_BOUNDARY 索引缺失');
  has(x['索引缺失'], '不虚构', 'TEXT_BOUNDARY 索引缺失含不虚构');
  has(x['caveat'], '不涉及知识内容', 'TEXT_BOUNDARY caveat');
}

/* ===== 31. heatOf ===== */
{
  const f = M.heatOf;
  eq(typeof f, 'function', 'heatOf 是函数');
  eq(f(''), null, 'heatOf 空串返回 null');
  eq(f(null), null, 'heatOf null 返回 null');
  eq(f(undefined), null, 'heatOf undefined 返回 null');
  eq(f('   '), null, 'heatOf 纯空白返回 null');
  const e = f('氢能');
  obj(e, 'heatOf 未命中返回对象');
  eq(keysOf(e), '对象,本质,符号,注意,说明', 'heatOf 未命中键序列');
  eq(e['对象'], null, 'heatOf 未命中对象为 null');
  eq(e['本质'], null, 'heatOf 未命中本质为 null');
  str(e['说明'], 'heatOf 未命中说明');
  const a = f('反应热');
  obj(a, 'heatOf 反应热返回对象');
  eq(keysOf(a), '对象,本质,符号,注意', 'heatOf 命中键序列');
  eq(a['对象'], '反应热', 'heatOf 反应热对象名');
  has(a['本质'], '等温条件下', 'heatOf 反应热本质含等温');
  has(a['符号'], 'ΔH', 'heatOf 反应热符号');
  has(a['注意'], '温度相等', 'heatOf 反应热注意含温度相等');
  eq(f('等温')['对象'], '反应热', 'heatOf 等温命中反应热');
  eq(f('热量')['对象'], '反应热', 'heatOf 热量命中反应热');
  eq(f('体系')['对象'], '体系与环境', 'heatOf 体系命中体系与环境');
  eq(f('环境')['对象'], '体系与环境', 'heatOf 环境命中体系与环境');
  eq(f('量热计')['对象'], '反应热的测定', 'heatOf 量热计命中测定');
  eq(f('比热容')['对象'], '反应热的测定', 'heatOf 比热容命中测定');
  eq(f('中和热')['对象'], '中和反应的反应热', 'heatOf 中和热');
  has(f('中和热')['本质'], '57.3 kJ', 'heatOf 中和热含 57.3');
  eq(f('内能')['对象'], '内能', 'heatOf 内能');
  eq(f('焓')['对象'], '焓', 'heatOf 焓');
  eq(f('焓变')['对象'], '焓变', 'heatOf 焓变');
  eq(f('ΔH')['对象'], '焓变', 'heatOf ΔH 命中焓变');
  eq(f('温度')['对象'], '焓变', 'heatOf 温度命中焓变');
  eq(f('键能')['对象'], '从化学键看反应热的实质', 'heatOf 键能');
  has(f('键能')['符号'], '断键吸收总能量', 'heatOf 键能符号含断键');
  eq(f('放热')['对象'], '放热反应', 'heatOf 放热');
  has(f('放热')['符号'], 'ΔH < 0', 'heatOf 放热符号');
  eq(f('吸热')['对象'], '吸热反应', 'heatOf 吸热');
  has(f('吸热')['符号'], 'ΔH > 0', 'heatOf 吸热符号');
  eq(f('燃烧热')['对象'], '燃烧热', 'heatOf 燃烧热');
  eq(f('燃料')['对象'], '燃烧热', 'heatOf 燃料命中燃烧热');
  eq(f('石墨')['对象'], '燃烧热', 'heatOf 石墨命中燃烧热');
  has(f('燃烧热')['本质'], '1 mol 纯物质完全燃烧', 'heatOf 燃烧热本质');
  eq(f('盖斯定律')['对象'], '盖斯定律', 'heatOf 盖斯定律');
}

/* ===== 32. equationOf ===== */
{
  const f = M.equationOf;
  eq(typeof f, 'function', 'equationOf 是函数');
  eq(f(''), null, 'equationOf 空串返回 null');
  eq(f(null), null, 'equationOf null 返回 null');
  eq(f(undefined), null, 'equationOf undefined 返回 null');
  eq(f('   '), null, 'equationOf 纯空白返回 null');
  const e = f('冰');
  obj(e, 'equationOf 未命中返回对象');
  eq(keysOf(e), '对象,方程式,ΔH,注意,说明', 'equationOf 未命中键序列');
  eq(e['方程式'], null, 'equationOf 未命中方程式为 null');
  eq(e['ΔH'], null, 'equationOf 未命中 ΔH 为 null');
  str(e['说明'], 'equationOf 未命中说明');
  const a = f('热化学方程式');
  obj(a, 'equationOf 热化学方程式返回对象');
  eq(keysOf(a), '对象,方程式,ΔH,注意', 'equationOf 命中键序列');
  eq(a['对象'], '热化学方程式', 'equationOf 对象名');
  has(a['方程式'], '2HCl(g)', 'equationOf 方程式含 HCl');
  has(a['ΔH'], '−184.6 kJ/mol', 'equationOf ΔH 数值');
  has(a['注意'], '反应所释放或吸收的热量', 'equationOf 注意含定义');
  eq(f('符号表征')['对象'], '热化学方程式', 'equationOf 符号表征命中热化学方程式');
  eq(f('化学方程式')['对象'], '热化学方程式', 'equationOf 化学方程式命中');
  eq(f('书写')['对象'], '热化学方程式的书写规则', 'equationOf 书写命中规则');
  has(f('书写')['注意'], '需注明反应时的温度和压强', 'equationOf 书写注意含规则一');
  eq(f('聚集状态')['对象'], '热化学方程式的书写规则', 'equationOf 聚集状态命中规则');
  eq(f('计量数')['对象'], '热化学方程式的书写规则', 'equationOf 计量数命中规则');
  eq(f('单位')['对象'], 'ΔH 的单位', 'equationOf 单位');
  has(f('单位')['ΔH'], 'kJ/mol', 'equationOf 单位含 kJ/mol');
  eq(f('燃烧热')['对象'], '燃烧热的热化学方程式', 'equationOf 燃烧热');
  eq(f('指定产物')['对象'], '燃烧热的热化学方程式', 'equationOf 指定产物命中燃烧热');
  eq(f('辛烷')['对象'], '辛烷燃烧', 'equationOf 辛烷');
  has(f('辛烷')['ΔH'], '−5 518 kJ/mol', 'equationOf 辛烷 ΔH');
  has(f('辛烷')['方程式'], '25/2 O₂', 'equationOf 辛烷含氧气系数');
  eq(f('甲烷')['对象'], '甲烷燃烧', 'equationOf 甲烷');
  has(f('甲烷')['ΔH'], '−890.3 kJ/mol', 'equationOf 甲烷 ΔH');
  eq(f('焦炭')['对象'], '碳（焦炭）燃烧', 'equationOf 焦炭');
  has(f('焦炭')['ΔH'], '−393.5 kJ/mol', 'equationOf 焦炭 ΔH');
  eq(f('石墨')['对象'], '碳（焦炭）燃烧', 'equationOf 石墨命中碳燃烧');
  eq(f('碳')['对象'], '碳（焦炭）燃烧', 'equationOf 碳命中碳燃烧');
  eq(f('水')['对象'], '氢气燃烧生成水蒸气', 'equationOf 水命中气态水');
  has(f('水')['ΔH'], '−241.8 kJ/mol', 'equationOf 水 ΔH');
  eq(f('水蒸气')['对象'], '氢气燃烧生成水蒸气', 'equationOf 水蒸气');
  eq(f('氢气')['对象'], '氢气燃烧生成液态水', 'equationOf 氢气命中液态水');
  has(f('氢气')['ΔH'], '−285.8 kJ/mol', 'equationOf 氢气 ΔH');
  eq(f('软脂酸')['对象'], '软脂酸燃烧', 'equationOf 软脂酸');
  has(f('软脂酸')['ΔH'], '−9 977 kJ/mol', 'equationOf 软脂酸 ΔH');
  eq(f('黄铁矿')['对象'], '黄铁矿燃烧', 'equationOf 黄铁矿');
  eq(f('葡萄糖')['对象'], '葡萄糖氧化', 'equationOf 葡萄糖');
}

/* ===== 33. calcOf ===== */
{
  const f = M.calcOf;
  eq(typeof f, 'function', 'calcOf 是函数');
  eq(f(''), null, 'calcOf 空串返回 null');
  eq(f(null), null, 'calcOf null 返回 null');
  eq(f(undefined), null, 'calcOf undefined 返回 null');
  eq(f('   '), null, 'calcOf 纯空白返回 null');
  const e = f('催化剂');
  obj(e, 'calcOf 未命中返回对象');
  eq(keysOf(e), '对象,依据,步骤,注意,说明', 'calcOf 未命中键序列');
  eq(e['依据'], null, 'calcOf 未命中依据为 null');
  eq(e['步骤'], null, 'calcOf 未命中步骤为 null');
  str(e['说明'], 'calcOf 未命中说明');
  const a = f('盖斯定律');
  obj(a, 'calcOf 盖斯定律返回对象');
  eq(keysOf(a), '对象,依据,步骤,注意', 'calcOf 命中键序列');
  eq(a['对象'], '盖斯定律', 'calcOf 对象名');
  has(a['依据'], '不管是一步完成的还是分几步完成的', 'calcOf 依据含盖斯内容');
  has(a['步骤'], '分两步完成', 'calcOf 步骤含两步');
  has(a['注意'], '副反应', 'calcOf 注意含副反应');
  eq(f('盖斯')['对象'], '盖斯定律', 'calcOf 盖斯命中');
  eq(f('Hess')['对象'], '盖斯定律', 'calcOf Hess 命中');
  eq(f('途径')['对象'], '盖斯定律', 'calcOf 途径命中');
  eq(f('始态')['对象'], '盖斯定律', 'calcOf 始态命中');
  eq(f('终态')['对象'], '盖斯定律', 'calcOf 终态命中');
  eq(f('登山')['对象'], '盖斯定律', 'calcOf 登山命中');
  eq(f('势能')['对象'], '盖斯定律', 'calcOf 势能命中');
  eq(f('间接')['对象'], '盖斯定律', 'calcOf 间接命中');
  eq(f('叠加')['对象'], '盖斯定律', 'calcOf 叠加命中');
  eq(f('例题')['对象'], '盖斯定律', 'calcOf 例题命中');
  eq(f('逆反应')['对象'], '反应热的运算规则', 'calcOf 逆反应');
  has(f('逆反应')['步骤'], 'ΔH = −a kJ/mol', 'calcOf 逆反应含变号');
  eq(f('相加减')['对象'], '反应热的运算规则', 'calcOf 相加减');
  eq(f('一氧化碳')['对象'], 'C 与 O₂ 生成 CO 的 ΔH 间接求算', 'calcOf 一氧化碳');
  has(f('一氧化碳')['步骤'], '−110.5 kJ/mol', 'calcOf 一氧化碳含结果');
  has(f('一氧化碳')['依据'], 'ΔH₁ = ΔH₂ + ΔH₃', 'calcOf 一氧化碳依据');
  eq(f('黄铁矿')['对象'], '黄铁矿燃烧放热量的计算', 'calcOf 黄铁矿');
  has(f('黄铁矿')['步骤'], '120 g·mol⁻¹', 'calcOf 黄铁矿含摩尔质量');
  eq(f('葡萄糖')['对象'], '葡萄糖氧化放热量的计算', 'calcOf 葡萄糖');
  eq(f('甲烷')['对象'], '甲烷分解为碳和氢气的 ΔH 计算', 'calcOf 甲烷');
  has(f('甲烷')['步骤'], '+74.4 kJ/mol', 'calcOf 甲烷含结果');
  eq(f('反应热')['对象'], '反应热的计算（总述）', 'calcOf 反应热总述');
  eq(f('计算')['对象'], '反应热的计算（总述）', 'calcOf 计算总述');
}

/* ===== 34. termOf ===== */
{
  const f = M.termOf;
  eq(typeof f, 'function', 'termOf 是函数');
  eq(f(''), null, 'termOf 空串返回 null');
  eq(f(null), null, 'termOf null 返回 null');
  eq(f(undefined), null, 'termOf undefined 返回 null');
  eq(f('   '), null, 'termOf 纯空白返回 null');
  const e = f('标准状况');
  obj(e, 'termOf 未命中返回对象');
  eq(keysOf(e), '术语,定义,要点,注意,说明', 'termOf 未命中键序列');
  eq(e['术语'], null, 'termOf 未命中术语为 null');
  eq(e['定义'], null, 'termOf 未命中定义为 null');
  str(e['说明'], 'termOf 未命中说明');
  const a = f('体系');
  obj(a, 'termOf 体系返回对象');
  eq(keysOf(a), '术语,定义,要点,注意', 'termOf 命中键序列');
  eq(a['术语'], '体系', 'termOf 术语名');
  has(a['定义'], '简称体系', 'termOf 体系定义');
  has(a['要点'], '又称系统', 'termOf 体系要点');
  has(a['注意'], '看作环境', 'termOf 体系注意含环境');
  eq(f('环境')['术语'], '环境', 'termOf 环境');
  eq(f('热量')['术语'], '热量', 'termOf 热量');
  has(f('热量')['定义'], '因温度不同', 'termOf 热量定义');
  eq(f('反应热')['术语'], '反应热', 'termOf 反应热');
  eq(f('等温')['术语'], '等温条件', 'termOf 等温条件');
  eq(f('内能')['术语'], '内能', 'termOf 内能');
  has(f('内能')['要点'], '符号 U', 'termOf 内能要点');
  eq(f('焓')['术语'], '焓', 'termOf 焓');
  has(f('焓')['要点'], '符号 H', 'termOf 焓要点');
  eq(f('焓变')['术语'], '焓变', 'termOf 焓变');
  eq(f('热化学方程式')['术语'], '热化学方程式', 'termOf 热化学方程式');
  eq(f('燃烧热')['术语'], '燃烧热', 'termOf 燃烧热');
  eq(f('指定产物')['术语'], '指定产物', 'termOf 指定产物');
  has(f('指定产物')['要点'], 'CO₂(g)', 'termOf 指定产物要点');
  eq(f('盖斯定律')['术语'], '盖斯定律', 'termOf 盖斯定律');
  has(f('盖斯定律')['要点'], '始态和终态', 'termOf 盖斯定律要点');
  eq(f('键能')['术语'], '键能（本章用法）', 'termOf 键能');
  eq(f('中和热')['术语'], '中和反应的反应热', 'termOf 中和热');
  has(f('中和热')['要点'], '57.3 kJ', 'termOf 中和热要点');
  eq(f('量热计')['术语'], '量热计', 'termOf 量热计');
  eq(f('聚集状态')['术语'], '聚集状态', 'termOf 聚集状态');
  has(f('聚集状态')['要点'], 's/l/g', 'termOf 聚集状态要点');
  eq(f('计量数')['术语'], '化学计量数', 'termOf 计量数');
  eq(f('化学计量数')['术语'], '化学计量数', 'termOf 化学计量数');
}

/* ===== 35. numberOf ===== */
{
  const f = M.numberOf;
  eq(typeof f, 'function', 'numberOf 是函数');
  eq(f(''), null, 'numberOf 空串返回 null');
  eq(f(null), null, 'numberOf null 返回 null');
  eq(f(undefined), null, 'numberOf undefined 返回 null');
  eq(f('   '), null, 'numberOf 纯空白返回 null');
  const e = f('25');
  obj(e, 'numberOf 未命中返回对象');
  eq(keysOf(e), '对象,数值,含义,注意,说明', 'numberOf 未命中键序列');
  eq(e['数值'], null, 'numberOf 未命中数值为 null');
  eq(e['含义'], null, 'numberOf 未命中含义为 null');
  str(e['说明'], 'numberOf 未命中说明');
  const a = f('57.3');
  obj(a, 'numberOf 57.3 返回对象');
  eq(keysOf(a), '对象,数值,含义,注意', 'numberOf 命中键序列');
  eq(a['对象'], '中和反应的反应热', 'numberOf 57.3 对象名');
  has(a['数值'], '57.3 kJ', 'numberOf 57.3 数值');
  has(a['含义'], '生成 1 mol H₂O', 'numberOf 57.3 含义');
  eq(f('184.6')['对象'], 'HCl 生成的反应热', 'numberOf 184.6');
  eq(f('184')['对象'], 'HCl 生成的反应热', 'numberOf 184 命中');
  eq(f('92.3')['对象'], '每摩尔反应放出的热量（分数计量数）', 'numberOf 92.3');
  eq(f('436')['对象'], 'H₂、Cl₂、HCl 的键能', 'numberOf 436');
  eq(f('862')['对象'], 'H₂、Cl₂、HCl 的键能', 'numberOf 862');
  eq(f('679')['对象'], 'H₂、Cl₂、HCl 的键能', 'numberOf 679');
  eq(f('183')['对象'], 'H₂、Cl₂、HCl 的键能', 'numberOf 183');
  has(f('862')['注意'], '862 − 679 = 183', 'numberOf 862 注意');
  eq(f('241.8')['对象'], '生成气态水的反应热', 'numberOf 241.8');
  eq(f('285.8')['对象'], '氢气燃烧热', 'numberOf 285.8');
  eq(f('393.5')['对象'], '碳的燃烧热', 'numberOf 393.5');
  eq(f('110.5')['对象'], 'C 生成 CO 的反应热', 'numberOf 110.5');
  eq(f('283.0')['对象'], 'CO 的燃烧热', 'numberOf 283.0');
  eq(f('5518')['对象'], '辛烷的燃烧热', 'numberOf 5518');
  eq(f('890.3')['对象'], '甲烷的燃烧热', 'numberOf 890.3');
  eq(f('9977')['对象'], '软脂酸的燃烧热', 'numberOf 9977');
  eq(f('853')['对象'], '黄铁矿燃烧的反应热', 'numberOf 853');
  has(f('853')['注意'], '废热', 'numberOf 853 注意含废热');
  eq(f('6398')['对象'], '1 kg 黄铁矿完全燃烧放出的热量', 'numberOf 6398');
  eq(f('2800')['对象'], '葡萄糖氧化的反应热', 'numberOf 2800');
  eq(f('1557')['对象'], '100 g 葡萄糖氧化放出的热量', 'numberOf 1557');
  eq(f('131.5')['对象'], 'C 与 H₂O(g) 反应的反应热', 'numberOf 131.5');
  eq(f('205.9')['对象'], '甲烷与水蒸气制氢的反应热', 'numberOf 205.9');
  eq(f('74.4')['对象'], '甲烷分解的反应热', 'numberOf 74.4');
  eq(f('300 m')['对象'], '登山类比中的海拔差', 'numberOf 300 m');
  eq(f('400 m')['对象'], '登山类比中的海拔差', 'numberOf 400 m');
  has(f('300 m')['数值'], '300 m', 'numberOf 300 m 数值');
  eq(f('4.18')['对象'], '反应后溶液的比热容', 'numberOf 4.18');
  has(f('4.18')['数值'], '4.18 J/(g·℃)', 'numberOf 4.18 数值');
  eq(f('50 mL')['对象'], '中和反应测定中的用量与浓度', 'numberOf 50 mL');
  eq(f('0.55')['对象'], '中和反应测定中的用量与浓度', 'numberOf 0.55');
  eq(f('0.50')['对象'], '中和反应测定中的用量与浓度', 'numberOf 0.50');
  eq(f('脂肪')['对象'], '人体脂肪的占比与推荐摄入量', 'numberOf 脂肪');
  eq(f('10%')['对象'], '人体脂肪的占比与推荐摄入量', 'numberOf 10%');
  has(f('脂肪')['数值'], '10%~20%', 'numberOf 脂肪数值含占比');
}

/* ===== 36. layerOf ===== */
{
  const f = M.layerOf;
  eq(typeof f, 'function', 'layerOf 是函数');
  eq(f(''), null, 'layerOf 空串返回 null');
  eq(f(null), null, 'layerOf null 返回 null');
  eq(f(undefined), null, 'layerOf undefined 返回 null');
  eq(f('   '), null, 'layerOf 纯空白返回 null');
  const e = f('图表');
  obj(e, 'layerOf 未命中返回对象');
  eq(keysOf(e), '层,核心问题,判据,边界,说明', 'layerOf 未命中键序列');
  eq(e['层'], null, 'layerOf 未命中层为 null');
  eq(e['判据'], null, 'layerOf 未命中判据为 null');
  str(e['说明'], 'layerOf 未命中说明');
  const a = f('体系层');
  obj(a, 'layerOf 体系层返回对象');
  eq(keysOf(a), '层,核心问题,判据,边界', 'layerOf 命中键序列');
  eq(a['层'], '体系层', 'layerOf 体系层层名');
  has(a['核心问题'], '反应热到底是什么', 'layerOf 体系层核心问题');
  has(a['判据'], '中和反应', 'layerOf 体系层判据');
  has(a['边界'], '归表征层', 'layerOf 体系层边界');
  eq(f('表征层')['层'], '表征层', 'layerOf 表征层');
  eq(f('求算层')['层'], '求算层', 'layerOf 求算层');
  eq(f('热化学方程式')['层'], '表征层', 'layerOf 热化学方程式');
  eq(f('燃烧热')['层'], '表征层', 'layerOf 燃烧热');
  eq(f('符号表征')['层'], '表征层', 'layerOf 符号表征');
  eq(f('书写')['层'], '表征层', 'layerOf 书写');
  eq(f('单位')['层'], '表征层', 'layerOf 单位');
  eq(f('聚集状态')['层'], '表征层', 'layerOf 聚集状态');
  eq(f('盖斯定律')['层'], '求算层', 'layerOf 盖斯定律');
  eq(f('Hess')['层'], '求算层', 'layerOf Hess');
  eq(f('黄铁矿')['层'], '求算层', 'layerOf 黄铁矿');
  eq(f('葡萄糖')['层'], '求算层', 'layerOf 葡萄糖');
  eq(f('逆反应')['层'], '求算层', 'layerOf 逆反应');
  eq(f('相加减')['层'], '求算层', 'layerOf 相加减');
  eq(f('键能')['层'], '体系层', 'layerOf 键能');
  eq(f('内能')['层'], '体系层', 'layerOf 内能');
  eq(f('焓')['层'], '体系层', 'layerOf 焓');
  eq(f('量热计')['层'], '体系层', 'layerOf 量热计');
  eq(f('中和热')['层'], '体系层', 'layerOf 中和热');
  eq(f('反应热')['层'], '体系层', 'layerOf 反应热');
  eq(f('放热')['层'], '体系层', 'layerOf 放热');
  eq(f('吸热')['层'], '体系层', 'layerOf 吸热');
  eq(f('环境')['层'], '体系层', 'layerOf 环境');
  eq(f('热量')['层'], '体系层', 'layerOf 热量');
  eq(f('温度')['层'], '体系层', 'layerOf 温度');
}

/* ===== 37. TRAPS 300 条逐条校验 ===== */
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

/* ===== 38. trapOf ===== */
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
  const 二级 = f('不管化学反应是一步完成');
  obj(二级, 'trapOf 二级包含匹配返回对象');
  has(二级.q, '不管化学反应是一步完成', 'trapOf 二级匹配题干');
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
console.log('选必1 第一章 化学反应的热效应 测试层：' + pass + ' / ' + total + ' 通过');
if (fails.length) {
  console.log('失败 ' + fails.length + ' 条：');
  for (const f of fails) console.log('  ✗ ' + f);
  process.exit(1);
} else {
  console.log('全部通过 ✔');
}
