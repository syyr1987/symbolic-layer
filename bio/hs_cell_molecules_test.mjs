/**
 * bio/hs_cell_molecules_test.mjs —— 高中必修1 第2章 组成细胞的分子
 */
import {
  ELEMENTS, DETECTION, WATER, SALTS, CARBS, LIPIDS,
  PROTEIN, NUCLEIC, BACKBONE, SKELETON, TRAPS,
  compoundTypeOf, sugarLevelOf, reagentOf, waterTypeOf, changeTypeOf, trapOf,
} from './hs_cell_molecules.mjs';

let pass = 0, fail = 0;
const fails = [];

function ok(cond, msg) {
  if (cond) { pass++; } else { fail++; fails.push(msg); }
}
function eq(a, b, msg) {
  if (a === b) { pass++; } else { fail++; fails.push(`${msg}（实际 ${JSON.stringify(a)}，期望 ${JSON.stringify(b)}）`); }
}
function has(str, sub, msg) {
  ok(String(str).includes(sub), `${msg}（应含「${sub}」）`);
}
function hasNot(str, sub, msg) {
  ok(!String(str).includes(sub), `${msg}（不应含「${sub}」）`);
}

/* ═══════ 一、元素 ═══════ */
console.log('\n【第1节 元素】');
has(ELEMENTS.core, '没有一种化学元素为细胞所特有', '元素上没有生命特有');
has(ELEMENTS.contrast, '相对含量与无机自然界的大不相同', '含量差异大');
has(ELEMENTS.why, '从无机自然界中获取', '元素来自无机自然界');
has(ELEMENTS.kinds.total, '20 多种', '常见元素 20 多种');

eq(ELEMENTS.kinds.macro.name, '大量元素', '大量元素名称');
eq(ELEMENTS.kinds.micro.name, '微量元素', '微量元素名称');
for (const el of ['C', 'H', 'O', 'N', 'P', 'S', 'K', 'Ca', 'Mg']) {
  ok(ELEMENTS.kinds.macro.members.includes(el), `大量元素含 ${el}`);
}
for (const el of ['Fe', 'Mn', 'Zn', 'Cu', 'B', 'Mo']) {
  ok(ELEMENTS.kinds.micro.members.includes(el), `微量元素含 ${el}`);
}
has(ELEMENTS.kinds.micro.key, '含量少不等于作用小', '微量元素作用不小');
has(ELEMENTS.kinds.micro.key, 'Fe 是血红素的成分', 'Fe 是血红素成分');

has(ELEMENTS.chon.why, '与组成细胞的化合物有关', 'CHON 含量高与化合物有关');

/* 化合物含量 */
eq(ELEMENTS.compounds.length, 4, '化合物四类');
eq(ELEMENTS.compounds[0].name, '水', '第一是水');
eq(ELEMENTS.compounds[0].range, '70%~90%', '水 70%~90%');
eq(ELEMENTS.compounds[1].name, '蛋白质', '第二是蛋白质');
eq(ELEMENTS.compounds[1].range, '7%~10%', '蛋白质 7%~10%');
has(ELEMENTS.compounds[1].note, '含量最多的有机化合物', '蛋白质是最多的有机物');
eq(ELEMENTS.compounds[2].range, '1%~2%', '脂质 1%~2%');
eq(ELEMENTS.compounds[3].range, '1%~1.5%', '糖类和核酸 1%~1.5%');

has(ELEMENTS.unity, '统一性', '元素组成体现统一性');
has(ELEMENTS.unity, '多样性', '元素组成体现多样性');

/* ═══════ 二、检测实验 ═══════ */
console.log('\n【第1节 检测实验】');
eq(DETECTION.items.length, 3, '三组检测');
eq(DETECTION.items[0].substance, '还原糖（如葡萄糖）', '第一组还原糖');
eq(DETECTION.items[0].reagent, '斐林试剂', '还原糖用斐林');
eq(DETECTION.items[0].color, '砖红色沉淀', '还原糖砖红色');
has(DETECTION.items[0].condition, '水浴加热 50~65', '还原糖需水浴加热');
eq(DETECTION.items[1].reagent, '苏丹Ⅲ染液', '脂肪用苏丹Ⅲ');
eq(DETECTION.items[1].color, '橘黄色', '脂肪橘黄色');
has(DETECTION.items[1].condition, '50% 酒精', '脂肪用 50% 酒精洗浮色');
eq(DETECTION.items[2].reagent, '双缩脲试剂', '蛋白质用双缩脲');
eq(DETECTION.items[2].color, '紫色', '蛋白质紫色');
has(DETECTION.items[2].condition, '不需加热', '蛋白质不需加热');

/* 试剂对比：四项差异 */
const rows = DETECTION.reagentTrap.rows;
eq(rows.length, 5, '试剂对比五项');
const row = (k) => rows.find(r => r.item.includes(k));
eq(row('NaOH').same, true, 'NaOH 标为相同');
ok(row('NaOH').fehling.includes('0.1 g/mL') && row('NaOH').biuret.includes('0.1 g/mL'), 'NaOH 浓度都是 0.1 g/mL');
has(row('CuSO4').fehling, '0.05', '斐林 CuSO4 0.05');
has(row('CuSO4').biuret, '0.01', '双缩脲 CuSO4 0.01');
eq(row('CuSO4').same, false, 'CuSO4 浓度不同');
has(row('混合').fehling, '等量混合', '斐林等量混合后加');
has(row('混合').biuret, '先加 A 液', '双缩脲先 A 后 B');
has(row('加热').fehling, '水浴加热', '斐林需加热');
has(row('加热').biuret, '不需要加热', '双缩脲不需加热');
eq(row('加热').same, false, '加热要求不同');

has(DETECTION.reagentTrap.whyConcentration, '差 5 倍', 'CuSO4 差 5 倍');
has(DETECTION.reagentTrap.whyConcentration, 'Cu₂O', '斐林生成 Cu2O');
has(DETECTION.reagentTrap.whyConcentration, '络合物', '双缩脲是络合物');
has(DETECTION.reagentTrap.whyHeat, '氧化还原反应', '斐林是氧化还原');
has(DETECTION.reagentTrap.mnemonic, '斐林浓、双缩脲稀', '口诀：浓度');

/* 材料选择 */
has(DETECTION.materialChoice.reduceSugar.avoid, '西瓜', '还原糖不用西瓜');
has(DETECTION.materialChoice.reduceSugar.avoid, '掩盖', '有颜色会掩盖');
has(DETECTION.materialChoice.reduceSugar.why, '看不准', '有颜色看不准');
has(DETECTION.alcoholWash, '苏丹Ⅲ能溶于酒精', '酒精洗浮色的原理');
has(DETECTION.alcoholWhy50, '浓度太高会把细胞里的脂肪也溶掉', '为什么用 50% 而不是无水');

/* ═══════ 三、水 ═══════ */
console.log('\n【第2节 水】');
has(WATER.content.general, '60%~95%', '含水量 60%~95%');
has(WATER.content.extreme, '97%', '水母 97%');
has(WATER.content.status, '含量最多的化合物', '水是含量最多的化合物');
eq(WATER.functions.length, 4, '水四个作用');
has(WATER.functions[0], '良好的溶剂', '水是良好溶剂');
has(WATER.functions[1], '需要水的参与', '水参与反应');
has(WATER.functions[3], '把营养物质运送到各个细胞', '水运输');

has(WATER.structure.molecule, '2 个氢原子和 1 个氧原子', '水分子 2H+1O');
has(WATER.structure.polarity, '极性分子', '水是极性分子');
has(WATER.structure.consequence, '水是良好的溶剂', '极性导致能当溶剂');

has(WATER.hydrogenBond.def, '弱的引力', '氢键是弱引力');
has(WATER.hydrogenBond.flow, '不断地断裂，又不断地形成', '氢键不断断又形成');
has(WATER.hydrogenBond.heat, '较高的比热容', '氢键导致比热容高');
has(WATER.hydrogenBond.heat, '维持生命系统的稳定性', '比热容高维持稳定');

/* 两种形式：方向不能反 */
eq(WATER.forms.free.name, '自由水', '自由水名称');
eq(WATER.forms.bound.name, '结合水', '结合水名称');
has(WATER.forms.free.relation, '自由水所占的比例越大，细胞的代谢就越旺盛', '自由水多→代谢旺');
has(WATER.forms.bound.relation, '结合水越多，细胞抵抗干旱和寒冷等不良环境的能力就越强', '结合水多→抗逆强');
has(WATER.forms.bound.amount, '4.5%', '结合水占 4.5%');
has(WATER.forms.bound.form, '失去流动性和溶解性', '结合水失去流动性');
has(WATER.forms.trap, '自由水多 → 代谢旺', '方向口诀前半');
has(WATER.forms.trap, '结合水多 → 抗逆强', '方向口诀后半');

eq(WATER.examples.length, 2, '两个实例');
eq(WATER.examples[0].case, '种子晒干', '实例1 种子晒干');
has(WATER.examples[0].logic, '代谢↓', '晒干降代谢');
eq(WATER.examples[1].case, '冬小麦越冬', '实例2 冬小麦');
has(WATER.examples[1].logic, '避免气温下降时自由水过多导致结冰', '降自由水避免结冰');

/* ═══════ 四、无机盐 ═══════ */
console.log('\n【第2节 无机盐】');
has(SALTS.content, '1%~1.5%', '无机盐占 1%~1.5%');
has(SALTS.form, '离子的形式存在', '无机盐以离子形式存在');
ok(SALTS.ions.cation.includes('Mg2+'), '阳离子含 Mg2+');
ok(SALTS.ions.anion.includes('HCO3-'), '阴离子含 HCO3-');
eq(SALTS.ions.cation.length, 6, '阳离子六种');
eq(SALTS.ions.anion.length, 4, '阴离子四种');
has(SALTS.ash, '灰烬就是小麦种子里的无机盐', '灰烬是无机盐');

const fnMg = SALTS.functions[0].cases.find(c => c.ion === 'Mg');
const fnFe = SALTS.functions[0].cases.find(c => c.ion === 'Fe');
const fnP = SALTS.functions[0].cases.find(c => c.ion === 'P');
const fnNa = SALTS.functions[1].cases.find(c => c.ion === 'Na+');
const fnCa = SALTS.functions[1].cases.find(c => c.ion === 'Ca2+');
has(fnMg.what, '构成叶绿素', 'Mg 构成叶绿素');
has(fnFe.what, '构成血红素', 'Fe 构成血红素');
has(fnFe.symptom, '缺铁性贫血', '缺 Fe 贫血');
has(fnP.what, '细胞膜、细胞核', 'P 是膜和核的成分');
has(fnNa.what, '兴奋性降低', '缺 Na+ 兴奋性降低');
has(fnNa.advice, '淡盐水', '出汗喝淡盐水');
has(fnCa.what, '抽搐', '缺 Ca2+ 抽搐');
eq(SALTS.functions.length, 4, '无机盐四类作用');
has(SALTS.saline.concentration, '0.9%', '生理盐水 0.9%');
has(SALTS.saline.why, '渗透压相当', '生理盐水等渗');

/* ═══════ 五、糖类 ═══════ */
console.log('\n【第3节 糖类】');
has(CARBS.def, 'C、H、O', '糖类由 CHO 组成');
has(CARBS.naming.why, '2:1', '糖类 H:O = 2:1');
has(CARBS.naming.caveat, '脱氧核糖', '碳水化合物名称不准确的反例');
has(CARBS.role, '主要的能源物质', '糖类是主要能源物质');

eq(CARBS.kinds.length, 3, '糖类三类');
eq(CARBS.kinds[0].level, '单糖', '第一类单糖');
eq(CARBS.kinds[1].level, '二糖', '第二类二糖');
eq(CARBS.kinds[2].level, '多糖', '第三类多糖');

has(CARBS.kinds[0].def, '不能水解', '单糖不能水解');
has(CARBS.kinds[0].def, '可直接被细胞吸收', '单糖可直接吸收');
const glucose = CARBS.kinds[0].members.find(m => m.name === '葡萄糖');
eq(glucose.formula, 'C6H12O6', '葡萄糖 C6H12O6');
has(glucose.note, '生命的燃料', '葡萄糖是生命的燃料');
has(CARBS.kinds[0].energy, '16 kJ', '1 g 葡萄糖体外燃烧 16 kJ');

eq(CARBS.kinds[1].formula, 'C12H22O11', '二糖 C12H22O11');
has(CARBS.kinds[1].def, '一般要水解成单糖才能被细胞吸收', '二糖要水解才能吸收');
const sucrose = CARBS.kinds[1].members.find(m => m.name === '蔗糖');
has(sucrose.where, '红糖、白糖、冰糖', '红糖白糖冰糖都是蔗糖');

eq(CARBS.kinds[2].formula, '(C6H10O5)n', '多糖 (C6H10O5)n');
const starch = CARBS.kinds[2].members.find(m => m.name === '淀粉');
const glycogen = CARBS.kinds[2].members.find(m => m.name === '糖原');
const cellulose = CARBS.kinds[2].members.find(m => m.name === '纤维素');
const chitin = CARBS.kinds[2].members.find(m => m.name === '几丁质');
eq(starch.who, '植物', '淀粉在植物');
has(starch.role, '储能', '淀粉是储能物质');
eq(glycogen.who, '人和动物', '糖原在人和动物');
has(glycogen.where, '肝脏和肌肉', '糖原在肝脏和肌肉');
eq(cellulose.who, '植物', '纤维素在植物');
has(cellulose.role, '细胞壁的主要成分', '纤维素是细胞壁成分');
has(cellulose.how, '很难被消化', '纤维素很难被消化');
eq(chitin.alias, '壳多糖', '几丁质又叫壳多糖');
has(chitin.who, '甲壳类动物和昆虫', '几丁质在外骨骼');
has(chitin.use, '重金属离子', '几丁质能结合重金属');

has(CARBS.kinds[2].key, '淀粉、糖原、纤维素，三者的基本单位都是葡萄糖', '三者基本单位都是葡萄糖');
has(CARBS.kinds[2].keyWhy, '同样的砖', '功能不同不是因为原料不同');

has(CARBS.health.guideline, '不超过 50 g', '添加糖不超 50 g');
has(CARBS.health.guideline, '25 g 以下', '最好 25 g 以下');
has(CARBS.health.addedSugarDef, '不包括食物中天然存在的糖', '添加糖不含天然糖');
has(CARBS.health.data, '每 100 mL 可能含糖就达到 10 g', '饮料每 100 mL 含糖 10 g');
has(CARBS.health.calculation, '500 mL', '一瓶 500 mL');
has(CARBS.health.diabetes, '米饭和馒头等主食也都需定量摄取', '糖尿病人主食也要控');
has(CARBS.health.diabetesWhy, '淀粉也是多糖', '主食是淀粉也是多糖');

/* ═══════ 六、脂质 ═══════ */
console.log('\n【第3节 脂质】');
has(LIPIDS.elements.main, 'C、H、O', '脂质主要 CHO');
has(LIPIDS.elements.main, 'P 和 N', '有的含 P 和 N');
has(LIPIDS.elements.vsCarb, '氧的含量远远低于糖类，而氢的含量更高', '脂质氧少氢多');
has(LIPIDS.elements.vsCarbWhy, '氧化时耗氧多、释放能量多', '氢多能量高');
has(LIPIDS.solubility, '不溶于水', '脂质不溶于水');
has(LIPIDS.solubility, '丙酮', '溶于丙酮');

eq(LIPIDS.kinds.length, 3, '脂质三类');
const fat = LIPIDS.kinds[0];
const phospholipid = LIPIDS.kinds[1];
const sterol = LIPIDS.kinds[2];
eq(fat.name, '脂肪', '第一类脂肪');
eq(fat.aka, '三酰甘油、甘油三酯', '脂肪别名');
has(fat.structure, '三分子脂肪酸与一分子甘油', '脂肪=3脂肪酸+1甘油');

has(fat.fattyAcid.saturated.property, '熔点较高，容易凝固', '饱和脂肪酸熔点高易凝固');
has(fat.fattyAcid.saturated.source, '动物脂肪', '动物脂肪多饱和');
has(fat.fattyAcid.unsaturated.property, '熔点较低，不容易凝固', '不饱和熔点低不易凝固');
has(fat.fattyAcid.unsaturated.source, '植物脂肪', '植物脂肪多不饱和');
has(fat.fattyAcid.unsaturated.source, '花生油', '花生油是不饱和');

eq(fat.functions.length, 3, '脂肪三个作用');
has(fat.functions[0].detail, '1 g 糖原氧化分解释放出约 17 kJ', '1 g 糖原 17 kJ');
has(fat.functions[0].detail, '1 g 脂肪可以放出约 39 kJ', '1 g 脂肪 39 kJ');
has(fat.functions[0].detail, '良好的储能物质', '脂肪是良好储能物质');
has(fat.functions[1].detail, '鲸、海豹', '鲸海豹皮下脂肪保温');
has(fat.functions[1].detail, '4 cm', '企鹅脂肪 4 cm');
has(fat.functions[2].detail, '缓冲和减压', '脂肪缓冲减压');
eq(fat.energyCompare.fat, '约 39 kJ/g', '脂肪能量 39');
eq(fat.energyCompare.glycogen, '约 17 kJ/g', '糖原能量 17');

eq(phospholipid.name, '磷脂', '第二类磷脂');
has(phospholipid.structure, '与磷酸及其他衍生物结合', '磷脂=甘油+磷酸而非脂肪酸');
has(phospholipid.role, '构成细胞膜的重要成分', '磷脂是膜成分');
has(phospholipid.where, '大豆的种子', '大豆含磷脂多');

eq(sterol.name, '固醇', '第三类固醇');
eq(sterol.members.length, 3, '固醇三种');
const chol = sterol.members.find(m => m.name === '胆固醇');
const sexH = sterol.members.find(m => m.name === '性激素');
const vd = sterol.members.find(m => m.name === '维生素 D');
has(chol.role, '构成动物细胞膜的重要成分', '胆固醇是动物膜成分');
has(chol.role, '血液中脂质的运输', '胆固醇参与脂质运输');
has(sexH.role, '生殖器官的发育', '性激素促生殖器官发育');
has(vd.role, '对钙和磷的吸收', '维D促钙磷吸收');

has(LIPIDS.conversion.carbToFat, '可以大量转化为脂肪', '糖可大量转脂肪');
has(LIPIDS.conversion.fatToCarb, '不能大量转化为糖类', '脂肪不能大量转糖');
has(LIPIDS.conversion.a, '多余的葡萄糖可以大量转化为脂肪', '发福的解释');

/* ═══════ 七、蛋白质 ═══════ */
console.log('\n【第4节 蛋白质】');
has(PROTEIN.status, '含量最多的就是蛋白质', '蛋白质是最多的有机物');
eq(PROTEIN.oneLine, '蛋白质是生命活动的主要承担者', '蛋白质是主要承担者');
eq(PROTEIN.functions.length, 5, '蛋白质五类功能');
const fnTypes = PROTEIN.functions.map(f => f.type);
ok(fnTypes.includes('结构蛋白'), '功能含结构蛋白');
ok(fnTypes.includes('催化'), '功能含催化');
ok(fnTypes.includes('运输'), '功能含运输');
ok(fnTypes.includes('信息传递'), '功能含信息传递');
ok(fnTypes.includes('防御'), '功能含防御');
has(PROTEIN.functions[1].what, '绝大多数酶都是蛋白质', '绝大多数酶是蛋白质');
has(PROTEIN.functions[3].examples[0], '胰岛素', '信息传递例子是胰岛素');

has(PROTEIN.diversity.human, '数万种', '人体数万种蛋白质');
has(PROTEIN.diversity.world, '10¹⁰~10¹²', '生物界 10^10~10^12');

/* 氨基酸 */
eq(PROTEIN.aminoAcid.count, '在人体中，组成蛋白质的氨基酸有 21 种', '21 种氨基酸');
has(PROTEIN.aminoAcid.countCaveat, '21 种', '标出正文 21 种');
has(PROTEIN.aminoAcid.countCaveat, '20 种左右', '标出小结 20 种左右');
has(PROTEIN.aminoAcid.countCaveat, '版本', '说明是版本差异');
has(PROTEIN.aminoAcid.structure.must, '至少都含有一个氨基', '至少一个氨基');
has(PROTEIN.aminoAcid.structure.must, '一个羧基', '至少一个羧基');
has(PROTEIN.aminoAcid.structure.sameCarbon, '同一个碳原子', '氨基羧基连同一个碳');
has(PROTEIN.aminoAcid.structure.difference, 'R 基的不同', '区别在 R 基');
has(PROTEIN.aminoAcid.structure.difference, '甘氨酸', '甘氨酸 R 是 H');
has(PROTEIN.aminoAcid.structure.difference, '丙氨酸', '丙氨酸 R 是 CH3');

eq(PROTEIN.aminoAcid.essential.count, 8, '必需氨基酸 8 种');
eq(PROTEIN.aminoAcid.essential.members.length, 8, '必需氨基酸名单 8 个');
for (const aa of ['赖氨酸', '色氨酸', '苯丙氨酸', '蛋（甲硫）氨酸', '苏氨酸', '异亮氨酸', '亮氨酸', '缬氨酸']) {
  ok(PROTEIN.aminoAcid.essential.members.includes(aa), `必需氨基酸含${aa}`);
}
has(PROTEIN.aminoAcid.essential.def, '必须从外界环境中获取', '必需氨基酸须外源');
eq(PROTEIN.aminoAcid.nonEssential.count, 13, '非必需 13 种');
has(PROTEIN.aminoAcid.nonEssential.def, '人体细胞能够合成的', '非必需能自身合成');
has(PROTEIN.aminoAcid.sumCheck, '8 种必需 + 13 种非必需 = 21 种', '8+13=21');

/* 结构层次 */
has(PROTEIN.structure.dehydration.def, '羧基', '脱水缩合涉及羧基');
has(PROTEIN.structure.dehydration.def, '脱去一分子的水', '脱水缩合脱一分子水');
has(PROTEIN.structure.peptideBond.def, '连接两个氨基酸分子的化学键', '肽键定义');
has(PROTEIN.structure.dipeptide, '两个氨基酸', '二肽=两个氨基酸');
has(PROTEIN.structure.polypeptide, '含有多个肽键', '多肽含多个肽键');
has(PROTEIN.structure.chain, '链状结构', '肽链是链状');
has(PROTEIN.structure.folding, '氢键', '折叠靠氢键');
has(PROTEIN.structure.multiChain, '二硫键', '多链靠二硫键');
eq(PROTEIN.structure.levels.length, 4, '结构四层次');
eq(PROTEIN.structure.levels[0], '氨基酸', '第一层氨基酸');
eq(PROTEIN.structure.levels[3], '具有空间结构的蛋白质', '第四层有空间结构的蛋白质');
has(PROTEIN.structure.hemoglobin, '574 个氨基酸', '血红蛋白 574 个氨基酸');
has(PROTEIN.structure.hemoglobin, '4 条多肽链', '血红蛋白 4 条链');

/* 多样性三原因 */
eq(PROTEIN.diversityReasons.length, 3, '多样性三原因');
has(PROTEIN.diversityReasons[0], '氨基酸数目', '原因1 数目');
has(PROTEIN.diversityReasons[1], '排列顺序千变万化', '原因2 顺序');
has(PROTEIN.diversityReasons[2], '盘曲、折叠方式', '原因3 空间结构');
hasNot(PROTEIN.diversityReasons.join(''), '化学元素不同', '多样性原因不含元素不同');

/* 结构决定功能 */
has(PROTEIN.structureFunction.principle, '氨基酸序列改变或蛋白质的空间结构改变', '序列或结构变则功能变');
const sca = PROTEIN.structureFunction.case;
eq(sca.name, '镰状细胞贫血', '镰状细胞贫血');
has(sca.mutation, '谷氨酸被缬氨酸取代', '谷氨酸被缬氨酸取代');
has(sca.consequence, '扭曲成镰刀状', '红细胞变镰刀状');
has(sca.consequence, '运输氧的能力会大为削弱', '运输氧能力削弱');
has(sca.lesson, '一个氨基酸之差', '一个氨基酸之差');
has(PROTEIN.structureFunction.otherDiseases, '阿尔茨海默病', '折叠错误导致阿尔茨海默');

/* 变性 */
has(PROTEIN.denaturation.def, '空间构象被破坏', '变性破坏空间构象');
has(PROTEIN.denaturation.def, '生物活性丧失', '变性失活');
has(PROTEIN.denaturation.mechanism, '容易被蛋白酶水解', '变性后易被水解');
has(PROTEIN.denaturation.application, '消毒、灭菌', '变性可消毒灭菌');
const vh = PROTEIN.denaturation.vsHydrolysis;
has(vh.denature, '肽键没断', '变性肽键没断');
has(vh.hydrolyze, '肽键断裂', '水解肽键断裂');
has(vh.key, '变性是可逆的', '变性可逆');
has(vh.test, '煮鸡蛋 = 变性', '煮鸡蛋是变性');

/* 人工合成牛胰岛素 */
has(PROTEIN.history.event, '1965 年', '牛胰岛素 1965 年');
has(PROTEIN.history.event, '结晶牛胰岛素', '结晶牛胰岛素');
has(PROTEIN.history.event, '钮经义', '钮经义');
has(PROTEIN.history.before, '19 个氨基酸', '此前国际水平 19 个氨基酸');
has(PROTEIN.history.difficulty, '17 种、51 个氨基酸', '17 种 51 个氨基酸');
has(PROTEIN.history.duration, '6 年零 9 个月', '6 年零 9 个月');
has(PROTEIN.history.sanger, '1953 年', '桑格 1953 年测序');

/* ═══════ 八、核酸 ═══════ */
console.log('\n【第5节 核酸】');
has(NUCLEIC.def, '脱氧核糖核酸', '核酸含 DNA');
has(NUCLEIC.def, '核糖核酸', '核酸含 RNA');
eq(NUCLEIC.en.DNA, 'deoxyribonucleic acid', 'DNA 英文');
eq(NUCLEIC.en.RNA, 'ribonucleic acid', 'RNA 英文');

has(NUCLEIC.distribution.dna, '主要分布在细胞核中', 'DNA 主要在细胞核');
has(NUCLEIC.distribution.dna, '线粒体、叶绿体', '线粒体叶绿体也有 DNA');
has(NUCLEIC.distribution.rna, '主要分布在细胞质中', 'RNA 主要在细胞质');
has(NUCLEIC.distribution.trap, '「DNA 只存在于细胞核」是错的', '标出常见错误');

has(NUCLEIC.unit.def, '一分子含氮的碱基、一分子五碳糖和一分子磷酸', '核苷酸三部分');
eq(NUCLEIC.unit.kinds.length, 2, '核苷酸两类');
eq(NUCLEIC.unit.kinds[0].name, '脱氧核糖核苷酸', '第一类脱氧核苷酸');
eq(NUCLEIC.unit.kinds[0].sugar, '脱氧核糖', '脱氧核苷酸含脱氧核糖');
eq(NUCLEIC.unit.kinds[1].sugar, '核糖', '核糖核苷酸含核糖');
has(NUCLEIC.unit.splitBy, '根据五碳糖的不同', '按五碳糖分两类');

eq(NUCLEIC.bases.dna.length, 4, 'DNA 四种碱基');
eq(NUCLEIC.bases.rna.length, 4, 'RNA 四种碱基');
has(NUCLEIC.bases.dna.join(''), '胸腺嘧啶（T）', 'DNA 有 T');
has(NUCLEIC.bases.rna.join(''), '尿嘧啶（U）', 'RNA 有 U');
hasNot(NUCLEIC.bases.dna.join(''), '尿嘧啶', 'DNA 无 U');
hasNot(NUCLEIC.bases.rna.join(''), '胸腺嘧啶', 'RNA 无 T');
eq(NUCLEIC.bases.common.length, 3, '共有三种碱基');
eq(NUCLEIC.bases.difference.dna, 'T', 'DNA 特有 T');
eq(NUCLEIC.bases.difference.rna, 'U', 'RNA 特有 U');
has(NUCLEIC.bases.oneLine, 'DNA 有 T 没 U', '碱基口诀');

has(NUCLEIC.strands.dna, '两条脱氧核苷酸链', 'DNA 两条链');
has(NUCLEIC.strands.rna, '一条核糖核苷酸链', 'RNA 一条链');

has(NUCLEIC.infoCapacity.q, '只有 4 种', 'DNA 只有 4 种核苷酸');
has(NUCLEIC.infoCapacity.logic, '4ⁿ', '4 的 n 次方');
has(NUCLEIC.infoCapacity.logic, '不是靠「字母多」，是靠「链长」', '信息容量靠链长');
has(NUCLEIC.infoCapacity.storage, '排列顺序储存着生物的遗传信息', '序列存遗传信息');

has(NUCLEIC.whoStores.most, 'DNA 分子是储存、传递遗传信息', 'DNA 存遗传信息');
has(NUCLEIC.whoStores.exception, 'HIV', 'HIV 用 RNA 存');
has(NUCLEIC.whoStores.exception, 'SARS', 'SARS 用 RNA 存');
has(NUCLEIC.whoStores.oneLine, 'RNA 病毒用 RNA 存', '一句话区分');

has(NUCLEIC.role, '携带遗传信息的物质', '核酸携带遗传信息');
has(NUCLEIC.fingerprint.a, '每个个体的 DNA 的脱氧核苷酸序列各有特点', 'DNA 指纹的原理');

/* ═══════ 九、碳链骨架 ═══════ */
console.log('\n【碳链骨架】');
eq(BACKBONE.macromolecules.length, 3, '三种生物大分子');
eq(BACKBONE.monomers.length, 3, '三种单体对照');
const mCar = BACKBONE.monomers.find(m => m.polymer === '多糖');
const mPro = BACKBONE.monomers.find(m => m.polymer === '蛋白质');
const mNuc = BACKBONE.monomers.find(m => m.polymer === '核酸');
eq(mCar.monomer, '单糖', '多糖单体是单糖');
eq(mPro.monomer, '氨基酸', '蛋白质单体是氨基酸');
eq(mNuc.monomer, '核苷酸', '核酸单体是核苷酸');
eq(mPro.bond, '肽键', '蛋白质靠肽键');

has(BACKBONE.common, '每一个单体都以若干个相连的碳原子构成的碳链为基本骨架', '单体以碳链为骨架');
has(BACKBONE.carbon.structure, '最外层有 4 个电子', '碳最外层 4 电子');
has(BACKBONE.carbon.bond, '共价键', '共价键');
has(BACKBONE.carbon.why, '能连成任意长、任意分支的链', '碳能连任意长链');
has(BACKBONE.conclusion, '碳是生命的核心元素', '碳是生命核心元素');
has(BACKBONE.conclusion, '没有碳，就没有生命', '没有碳就没有生命');
has(BACKBONE.finalPicture, '构成细胞生命大厦的基本框架', '大分子是基本框架');
has(BACKBONE.finalPicture, '含量和比例处在不断变化之中，但又保持相对稳定', '化合物含量动态稳定');

/* ═══════ 十、骨架与三坑 ═══════ */
console.log('\n【本章骨架】');
has(SKELETON.line, '从「元素」到「大分子」', '组装线');
eq(SKELETON.assembly.length, 4, '组装四层');
eq(SKELETON.assembly[0].level, '元素', '第一层元素');
eq(SKELETON.assembly[3].level, '生物大分子', '第四层生物大分子');
has(SKELETON.assembly[3].note, '碳链为骨架', '第四层以碳链为骨架');

eq(SKELETON.threeTraps.length, 3, '三个大坑');
eq(SKELETON.threeTraps[0].rank, 1, '第一坑是试剂');
has(SKELETON.threeTraps[0].what, '斐林试剂 vs 双缩脲试剂', '第一坑内容');
has(SKELETON.threeTraps[1].what, '自由水 vs 结合水', '第二坑内容');
has(SKELETON.threeTraps[2].what, '蛋白质变性 vs 水解', '第三坑内容');
has(SKELETON.threeTraps[2].why, '变性只破坏空间结构，肽键没断', '第三坑理由');

has(SKELETON.structureFunction, '结构决定功能', '本章观念：结构决定功能');
has(SKELETON.structureFunction, '这不是四个知识点，是一个观念用了四次', '一个观念用四次');
has(SKELETON.matterView, '生命的物质观', '物质观');

/* ═══════ 十一、易错题 ═══════ */
console.log('\n【易错题】');
ok(TRAPS.length >= 30, `易错题不少于 30 道（实际 ${TRAPS.length}）`);
for (const t of TRAPS) {
  ok(typeof t.q === 'string' && t.q.length > 0, `题目非空：${t.q.slice(0, 12)}`);
  ok(typeof t.answer === 'boolean', `答案布尔：${t.q.slice(0, 12)}`);
  ok(typeof t.why === 'string' && t.why.length > 10, `理由充分：${t.q.slice(0, 12)}`);
}
const trueCount = TRAPS.filter(t => t.answer === true).length;
const falseCount = TRAPS.filter(t => t.answer === false).length;
ok(trueCount > 0 && falseCount > 0, `对错都有（对 ${trueCount}，错 ${falseCount}）`);

/* 抽查几道 */
eq(trapOf('细胞中不存在无机自然界没有的特殊元素').answer, true, '元素题：对');
eq(trapOf('细胞中微量元素含量很少，作用也很微小').answer, false, '微量元素题：错');
eq(trapOf('斐林试剂和双缩脲试剂都是由 NaOH').answer, false, '试剂题：错');
eq(trapOf('脂肪检测时用 50% 酒精洗去浮色').answer, false, '酒精洗浮色题：错');
eq(trapOf('细胞内的自由水和结合水都是良好的溶剂').answer, false, '自由水结合水题：错');
eq(trapOf('北方冬小麦在冬天来临前，自由水的比例会上升').answer, false, '冬小麦题：错');
eq(trapOf('磷脂是所有细胞必不可少的脂质').answer, true, '磷脂题：对');
eq(trapOf('蛋白质彻底水解的产物是氨基酸').answer, true, '彻底水解题：对');
eq(trapOf('煮熟的鸡蛋蛋白质已经水解成氨基酸').answer, false, '煮熟题：错');
eq(trapOf('核酸是生物的遗传物质，仅存在于细胞核中').answer, false, '核酸分布题：错');
eq(trapOf('组成 DNA 的核苷酸只有 4 种，所以 DNA 储存的信息量很有限').answer, false, '信息量题：错');
eq(trapOf('脂质具有携带遗传信息的功能').answer, false, '脂质功能题：错');

/* ═══════ 十二、查询函数 ═══════ */
console.log('\n【查询函数】');
eq(compoundTypeOf('水'), '无机物·水', '水→无机物');
eq(compoundTypeOf('葡萄糖'), '糖类', '葡萄糖→糖类');
eq(compoundTypeOf('纤维素'), '糖类', '纤维素→糖类');
eq(compoundTypeOf('几丁质'), '糖类', '几丁质→糖类');
eq(compoundTypeOf('脂肪'), '脂质', '脂肪→脂质');
eq(compoundTypeOf('磷脂'), '脂质', '磷脂→脂质');
eq(compoundTypeOf('胆固醇'), '脂质', '胆固醇→脂质');
eq(compoundTypeOf('血红蛋白'), '蛋白质', '血红蛋白→蛋白质');
eq(compoundTypeOf('胰岛素'), '蛋白质', '胰岛素→蛋白质');
eq(compoundTypeOf('氨基酸'), '蛋白质的单体·氨基酸', '氨基酸→蛋白质单体');
eq(compoundTypeOf('DNA'), '核酸', 'DNA→核酸');
eq(compoundTypeOf('RNA'), '核酸', 'RNA→核酸');
eq(compoundTypeOf('脱氧核糖核苷酸'), '核酸的单体·核苷酸', '脱氧核苷酸→核酸单体（不是糖类）');
eq(compoundTypeOf('核糖核苷酸'), '核酸的单体·核苷酸', '核糖核苷酸→核酸单体（不是糖类）');
eq(compoundTypeOf('脱氧核糖'), '糖类', '脱氧核糖→糖类（是糖）');
eq(compoundTypeOf('核糖'), '糖类', '核糖→糖类（是糖）');
eq(compoundTypeOf('生理盐水'), '无机盐', '生理盐水→无机盐');
eq(compoundTypeOf('金刚石'), null, '未知→null');

eq(sugarLevelOf('葡萄糖'), '单糖', '葡萄糖单糖');
eq(sugarLevelOf('核糖'), '单糖', '核糖单糖');
eq(sugarLevelOf('脱氧核糖'), '单糖', '脱氧核糖单糖');
eq(sugarLevelOf('蔗糖'), '二糖', '蔗糖二糖');
eq(sugarLevelOf('麦芽糖'), '二糖', '麦芽糖二糖');
eq(sugarLevelOf('乳糖'), '二糖', '乳糖二糖');
eq(sugarLevelOf('淀粉'), '多糖', '淀粉多糖');
eq(sugarLevelOf('糖原'), '多糖', '糖原多糖');
eq(sugarLevelOf('纤维素'), '多糖', '纤维素多糖');
eq(sugarLevelOf('几丁质'), '多糖', '几丁质多糖');
eq(sugarLevelOf('果糖'), '单糖', '果糖单糖');

const rFeh = reagentOf('斐林试剂');
eq(rFeh.用于, '还原糖', '斐林用于还原糖');
eq(rFeh.颜色, '砖红色沉淀', '斐林砖红色');
has(rFeh.浓度, '0.05', '斐林 CuSO4 0.05');
has(rFeh.用法, '等量混合后加', '斐林等量混合');
has(rFeh.用法, '水浴加热 50~65', '斐林水浴加热');
const rBiu = reagentOf('双缩脲试剂');
eq(rBiu.用于, '蛋白质', '双缩脲用于蛋白质');
eq(rBiu.颜色, '紫色', '双缩脲紫色');
has(rBiu.浓度, '0.01', '双缩脲 CuSO4 0.01');
has(rBiu.用法, '先加 A 液', '双缩脲先 A 后 B');
has(rBiu.用法, '不加热', '双缩脲不加热');
const rSud = reagentOf('苏丹Ⅲ染液');
eq(rSud.用于, '脂肪', '苏丹Ⅲ用于脂肪');
eq(rSud.颜色, '橘黄色', '苏丹Ⅲ橘黄色');
has(rSud.用法, '50% 酒精', '苏丹Ⅲ用酒精洗浮色');
eq(reagentOf('碘液'), null, '未知试剂→null');

eq(waterTypeOf('水是细胞内良好的溶剂'), '自由水', '溶剂→自由水');
eq(waterTypeOf('自由水所占的比例越大，细胞的代谢就越旺盛'), '自由水', '代谢旺→自由水');
eq(waterTypeOf('将种子晒干就是减少了其中自由水的量'), '自由水', '晒干→自由水');
eq(waterTypeOf('结合水是细胞结构的重要组成部分'), '结合水', '结构→结合水');
eq(waterTypeOf('结合水越多，细胞抵抗干旱和寒冷等不良环境的能力就越强'), '结合水', '抗逆→结合水');
eq(waterTypeOf('北方冬小麦在冬天来临前结合水比例上升'), '结合水', '越冬→结合水');

eq(changeTypeOf('高温使蛋白质分子的空间结构变得伸展、松散，容易被蛋白酶水解'), '变性', '高温变性（同句含水解也判变性）');
eq(changeTypeOf('鸡蛋、肉类经煮熟后蛋白质变性'), '变性', '煮熟→变性');
eq(changeTypeOf('经过加热、加酸、加酒精引起蛋白质变性'), '变性', '加酸加酒精→变性');
eq(changeTypeOf('蛋白质在蛋白酶作用下肽键断裂'), '水解', '肽键断裂→水解');
eq(changeTypeOf('蛋白质彻底水解的产物是氨基酸'), '水解', '水解成氨基酸→水解');

/* ═══════ 汇总 ═══════ */
console.log(`\n${'='.repeat(50)}`);
if (fail === 0) {
  console.log(`✅ 全部通过：${pass} 断言，0 失败`);
} else {
  console.log(`❌ ${pass} 通过 / ${fail} 失败\n`);
  fails.forEach(f => console.log('  ✗ ' + f));
  process.exitCode = 1;
}
