/**
 * bio/hs_cell_structure_test.mjs —— 高中必修1 第3章 细胞的基本结构
 */
import {
  MEMBRANE_FUNC, MEMBRANE_COMPOSITION, MEMBRANE_STRUCTURE,
  ORGANELLES, CYTOSKELETON, SECRETORY, BIOMEMBRANE,
  NUCLEUS, MODEL, SKELETON, TRAPS,
  organelleOf, hasMembrane, organelleByFunction, membraneFuncOf, nucleusExpOf, trapOf,
} from './hs_cell_structure.mjs';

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

/* ═══════ 一、细胞膜的功能 ═══════ */
console.log('\n【第1节 细胞膜功能】');
eq(MEMBRANE_FUNC.name.cn, '细胞膜', '细胞膜中文名');
eq(MEMBRANE_FUNC.name.alias, '质膜', '细胞膜又叫质膜');
eq(MEMBRANE_FUNC.name.en, 'cell membrane', 'cell membrane');
eq(MEMBRANE_FUNC.name.enAlias, 'plasma membrane', 'plasma membrane');

eq(MEMBRANE_FUNC.three.length, 3, '三大功能');
eq(MEMBRANE_FUNC.three[0].name, '将细胞与外界环境分隔开', '功能1 分隔');
eq(MEMBRANE_FUNC.three[1].name, '控制物质进出细胞', '功能2 控制进出');
eq(MEMBRANE_FUNC.three[2].name, '进行细胞间的信息交流', '功能3 信息交流');

has(MEMBRANE_FUNC.three[0].detail, '膜的出现是生命起源过程中至关重要的阶段', '膜的出现是生命起源关键阶段');
has(MEMBRANE_FUNC.three[0].effect, '细胞内部环境的相对稳定', '功能1 保障内部环境稳定');

has(MEMBRANE_FUNC.three[1].detail, '海关或边防检查站', '细胞膜像海关');
has(MEMBRANE_FUNC.three[1].outbound, '细胞内有用的成分却不会轻易流失', '有用成分不流失');
has(MEMBRANE_FUNC.three[1].limit, '控制作用是相对的', '控制作用是相对的');
has(MEMBRANE_FUNC.three[1].limit, '病毒、病菌也能侵入细胞', '病毒病菌也能侵入');

eq(MEMBRANE_FUNC.three[2].ways.length, 3, '信息交流三方式');
eq(MEMBRANE_FUNC.three[2].ways[0].kind, '通过体液运输', '方式1 体液运输');
has(MEMBRANE_FUNC.three[2].ways[0].how, '受体结合', '激素与受体结合');
has(MEMBRANE_FUNC.three[2].ways[0].key, '不是直接进入细胞起作用', '激素不直接进细胞');
eq(MEMBRANE_FUNC.three[2].ways[1].kind, '细胞膜直接接触', '方式2 直接接触');
eq(MEMBRANE_FUNC.three[2].ways[1].example, '精子和卵细胞之间的识别和结合', '例子：精卵识别');
eq(MEMBRANE_FUNC.three[2].ways[2].kind, '形成通道', '方式3 形成通道');
has(MEMBRANE_FUNC.three[2].ways[2].example, '胞间连丝', '例子：胞间连丝');
has(MEMBRANE_FUNC.three[2].ways[2].example, '高等植物', '胞间连丝在高等植物');

has(MEMBRANE_FUNC.logic, '功能是由它的成分和结构决定的', '功能由成分和结构决定');

has(MEMBRANE_FUNC.trypanBlue.what, '死细胞会被染成蓝色，而活细胞不会着色', '台盼蓝：死细胞染蓝');
has(MEMBRANE_FUNC.trypanBlue.why, '活细胞的细胞膜具有控制物质进出的能力', '活细胞膜能控制进出');
has(MEMBRANE_FUNC.trypanBlue.conclusion, '控制物质进出细胞', '台盼蓝结论');

/* ═══════ 二、成分探索 ═══════ */
console.log('\n【第1节 成分探索】');
has(MEMBRANE_COMPOSITION.ratio.total, '脂质和蛋白质', '膜主要是脂质和蛋白质');
has(MEMBRANE_COMPOSITION.ratio.lipid, '50%', '脂质约 50%');
has(MEMBRANE_COMPOSITION.ratio.protein, '40%', '蛋白质约 40%');
has(MEMBRANE_COMPOSITION.ratio.sugar, '2%~10%', '糖类 2%~10%');
has(MEMBRANE_COMPOSITION.ratio.lipidKinds, '磷脂最丰富', '磷脂最丰富');
has(MEMBRANE_COMPOSITION.ratio.lipidKinds, '少量的胆固醇', '还有少量胆固醇');
has(MEMBRANE_COMPOSITION.ratio.rule, '功能越复杂的细胞膜，蛋白质的种类与数量就越多', '功能越复杂蛋白越多');

eq(MEMBRANE_COMPOSITION.steps.length, 4, '成分探索四步');
const s1 = MEMBRANE_COMPOSITION.steps[0];
const s2 = MEMBRANE_COMPOSITION.steps[1];
const s3 = MEMBRANE_COMPOSITION.steps[2];
const s4 = MEMBRANE_COMPOSITION.steps[3];

eq(s1.when, '1895 年', '欧文顿 1895');
has(s1.who, '欧文顿', '欧文顿');
has(s1.what, '500 多种化学物质', '500 多种物质');
has(s1.what, '上万次', '上万次实验');
has(s1.observed, '溶于脂质的物质，容易穿过细胞膜', '脂溶性物质易通过');
has(s1.inferred, '细胞膜是由脂质组成的', '推出膜由脂质组成');
eq(s1.method, '对现象的推理分析', '欧文顿靠推理不是提取');

has(s2.observed, '磷脂和胆固醇', '化学分析得磷脂和胆固醇');
has(s2.whyRBC, '没有细胞核和细胞器', '为什么用哺乳动物红细胞');
eq(s2.method, '对膜成分的提取与检测', '第二步靠提取检测');

has(s3.who, '丹尼利', '丹尼利');
has(s3.who, '戴维森', '戴维森');
eq(s3.when, '1935 年', '丹尼利戴维森 1935');
has(s3.observed, '表面张力', '研究表面张力');
has(s3.inferred, '可能还附有蛋白质', '推出还有蛋白质');

has(s4.who, '戈特', '戈特');
has(s4.who, '格伦德尔', '格伦德尔');
eq(s4.when, '1925 年', '戈特格伦德尔 1925');
has(s4.what, '丙酮', '用丙酮提取');
has(s4.observed, '单层分子的面积恰为红细胞表面积的 2 倍', '面积是 2 倍');
has(s4.inferred, '排列为连续的两层', '推出两层');
has(s4.logic, '如果细胞膜只有一层磷脂', '2 倍的推理链');

has(MEMBRANE_COMPOSITION.phospholipid.structure, '亲水的头', '磷脂有亲水头');
has(MEMBRANE_COMPOSITION.phospholipid.structure, '疏水的尾', '磷脂有疏水尾');
has(MEMBRANE_COMPOSITION.phospholipid.behavior, '自发地形成双分子层', '自发形成双分子层');
has(MEMBRANE_COMPOSITION.phospholipid.whyBilayer, '热力学上最稳定的排列', '双分子层是热力学最稳定');
has(MEMBRANE_COMPOSITION.phospholipid.inOilWater, '排成单层', '水—苯中排单层');
has(MEMBRANE_COMPOSITION.phospholipid.atAirWater, '只能铺成单层', '空气—水界面单层');

has(MEMBRANE_COMPOSITION.methodAnswer, '先推理，后检测', '方法答案：先推理后检测');

/* ═══════ 三、结构探索 ═══════ */
console.log('\n【第1节 结构探索】');
eq(MEMBRANE_STRUCTURE.stages.length, 4, '结构探索四段');
const st2 = MEMBRANE_STRUCTURE.stages[1];
const st3 = MEMBRANE_STRUCTURE.stages[2];
const st4 = MEMBRANE_STRUCTURE.stages[3];

eq(st2.when, '1959 年', '罗伯特森 1959');
has(st2.who, '罗伯特森', '罗伯特森');
has(st2.evidence, '暗—亮—暗的三层结构', '电镜暗亮暗三层');
has(st2.hypothesis, '蛋白质—脂质—蛋白质', '三明治模型');
has(st2.described, '静态的统一结构', '罗伯特森认为是静态的');
eq(st2.problems.length, 2, '静态模型两个问题');
has(st2.problems[0], '静态', '问题1 静态');
has(st2.problems[1], '变形虫的变形运动', '问题2 变形运动');

eq(st3.when, '1970 年', '荧光融合 1970');
has(st3.evidence, '绿色荧光的染料标记小鼠细胞', '小鼠细胞绿荧光');
has(st3.evidence, '红色荧光的染料标记人细胞', '人细胞红荧光');
has(st3.evidence, '37 ℃ 下经过 40 min', '37℃ 40min');
has(st3.evidence, '两种颜色的荧光均匀分布', '荧光均匀分布');
eq(st3.conclusion, '细胞膜具有流动性', '荧光实验证明流动性');
has(st3.logic, '如果膜是静止的', '反证法推理');
has(st3.key, '推翻的不是「三层结构」，而是「静态」', '推翻的是静态不是三层');

eq(st4.when, '1972 年', '流动镶嵌 1972');
has(st4.who, '辛格', '辛格');
has(st4.who, '尼科尔森', '尼科尔森');
eq(st4.hypothesis, '流动镶嵌模型', '流动镶嵌模型');
eq(st4.status, '为大多数人所接受', '被大多数人接受');

has(MEMBRANE_STRUCTURE.hypothesisMethod.criterion, '是否能与以后不断得到的观察和实验结果相吻合', '假说的判据');

/* 流动镶嵌模型 */
const fm = MEMBRANE_STRUCTURE.fluidMosaic;
eq(fm.name.cn, '流动镶嵌模型', '模型中文名');
eq(fm.name.en, 'fluid mosaic model', 'fluid mosaic model');
eq(fm.content.length, 5, '模型五条内容');
has(fm.content[0], '磷脂分子和蛋白质分子', '第1条：磷脂和蛋白质');
has(fm.content[1], '磷脂双分子层是膜的基本支架', '第2条：双分子层是支架');
has(fm.content[1], '屏障作用', '第2条：屏障作用');
has(fm.content[2], '有的镶在磷脂双分子层表面', '第3条：镶在表面');
has(fm.content[2], '部分或全部嵌入', '第3条：嵌入');
has(fm.content[2], '贯穿于整个磷脂双分子层', '第3条：贯穿');
has(fm.content[4], '侧向自由移动', '第5条：磷脂侧向移动');
has(fm.content[4], '蛋白质大多也能运动', '第5条：蛋白质也能运动');
has(fm.fluidityMeaning, '物质运输、生长、分裂、运动', '流动性的意义');

has(fm.waterQuestion, '水分子为什么能跨膜运输', '水为什么能过膜的设问');
has(fm.waterAnswer, '水通道蛋白', '答案：水通道蛋白');
has(fm.waterAnswer, '自由扩散', '答案：也能自由扩散');
has(fm.waterNote, '本章正文未给答案', '标注为补充');

eq(fm.glycocalyx.name.cn, '糖被', '糖被');
eq(fm.glycocalyx.name.en, 'glycocalyx', 'glycocalyx');
has(fm.glycocalyx.what, '糖蛋白', '糖被形成糖蛋白');
has(fm.glycocalyx.what, '糖脂', '糖被形成糖脂');
has(fm.glycocalyx.functions, '细胞表面的识别', '糖被参与识别');
has(fm.glycocalyx.position, '只分布在细胞膜的外表面', '糖被只在外表面');

has(MEMBRANE_STRUCTURE.analogy.reasonable, '选择性阻挡', '窗纱类比的合理处');
has(MEMBRANE_STRUCTURE.analogy.unreasonable, '窗纱是死的、被动的筛子', '窗纱类比的不妥处');
has(MEMBRANE_STRUCTURE.analogy.unreasonable, '主动运输', '窗纱不能类比主动运输');

/* ═══════ 四、细胞器 ═══════ */
console.log('\n【第2节 细胞器】');
has(ORGANELLES.def, '统称为细胞器', '细胞器定义');
has(ORGANELLES.cytoplasm.relation, '细胞质 = 细胞质基质 + 细胞器', '细胞质等式');
has(ORGANELLES.cytoplasm.trap, '细胞质不等于细胞质基质', '细胞质≠细胞质基质');

eq(ORGANELLES.list.length, 9, '九种结构');
const names = ORGANELLES.list.map(o => o.name);
for (const n of ['线粒体', '叶绿体', '内质网', '高尔基体', '溶酶体', '核糖体', '液泡', '中心体', '细胞壁']) {
  ok(names.includes(n), `含${n}`);
}

const mito = ORGANELLES.list.find(o => o.name === '线粒体');
const chloro = ORGANELLES.list.find(o => o.name === '叶绿体');
const er = ORGANELLES.list.find(o => o.name === '内质网');
const golgi = ORGANELLES.list.find(o => o.name === '高尔基体');
const lyso = ORGANELLES.list.find(o => o.name === '溶酶体');
const ribo = ORGANELLES.list.find(o => o.name === '核糖体');
const vacuole = ORGANELLES.list.find(o => o.name === '液泡');
const centro = ORGANELLES.list.find(o => o.name === '中心体');
const wall = ORGANELLES.list.find(o => o.name === '细胞壁');

has(mito.role, '有氧呼吸的主要场所', '线粒体是有氧呼吸主要场所');
eq(mito.nickname, '动力车间', '线粒体是动力车间');
has(mito.detail, '95%', '95% 能量来自线粒体');
eq(mito.membrane, '有膜', '线粒体有膜');

has(chloro.role, '养料制造车间', '叶绿体是养料制造车间');
has(chloro.role, '能量转换站', '叶绿体是能量转换站');
has(chloro.where, '绿色植物能进行光合作用的细胞', '叶绿体分布限定');
eq(chloro.membrane, '有膜', '叶绿体有膜');

has(er.role, '蛋白质等大分子物质的合成、加工场所和运输通道', '内质网是合成加工运输通道');
has(er.detail, '内腔相通的膜性管道系统', '内质网是管道系统');
eq(er.kinds.length, 2, '内质网两类');
eq(er.kinds[0].name, '粗面内质网', '粗面内质网');
has(er.kinds[0].feature, '有核糖体附着', '粗面有核糖体');
eq(er.kinds[1].name, '光面内质网', '光面内质网');
has(er.kinds[1].feature, '不含有核糖体', '光面无核糖体');

has(golgi.role, '加工、分类和包装', '高尔基体加工分类包装');
has(golgi.role, '发送站', '高尔基体是发送站');
has(golgi.plantDiff, '细胞壁的形成有关', '植物高尔基体与细胞壁有关');
has(golgi.plantDiffNote, '教材本章正文未点明', '标注为补充');

has(lyso.role, '消化车间', '溶酶体是消化车间');
has(lyso.role, '分解衰老、损伤的细胞器', '溶酶体分解衰老细胞器');
has(lyso.role, '吞噬并杀死侵入细胞的病毒或细菌', '溶酶体吞噬病毒细菌');
has(lyso.where, '主要分布在动物细胞', '溶酶体主要在动物');
eq(lyso.membrane, '有膜', '溶酶体有膜');

has(ribo.role, '生产蛋白质的机器', '核糖体是蛋白质机器');
has(ribo.detail, '附于粗面内质网上', '核糖体附于粗面内质网');
has(ribo.detail, '游离在细胞质基质中', '核糖体也游离');
eq(ribo.membrane, '无膜', '核糖体无膜');
has(ribo.where, '所有细胞都有', '核糖体所有细胞都有');

has(vacuole.role, '细胞液', '液泡有细胞液');
has(vacuole.role, '保持坚挺', '液泡使细胞坚挺');
has(vacuole.where, '主要存在于植物的细胞', '液泡主要在植物');

has(centro.role, '与细胞的有丝分裂有关', '中心体与有丝分裂有关');
has(centro.detail, '两个互相垂直排列的中心粒', '中心体有两个中心粒');
has(centro.where, '动物与低等植物细胞', '中心体分布');
eq(centro.membrane, '无膜', '中心体无膜');

has(wall.role, '支持与保护', '细胞壁支持保护');
has(wall.role, '纤维素和果胶', '细胞壁是纤维素和果胶');
eq(wall.membrane, '非细胞器', '细胞壁不是细胞器');
has(wall.note, '细胞壁不是细胞器', '标注细胞壁不是细胞器');

/* 规则 */
eq(ORGANELLES.rules.noMembrane.length, 2, '两个无膜结构');
ok(ORGANELLES.rules.noMembrane.includes('核糖体'), '无膜含核糖体');
ok(ORGANELLES.rules.noMembrane.includes('中心体'), '无膜含中心体');
has(ORGANELLES.rules.onlyAnimalOrLowPlant, '动物与低等植物', '中心体分布规则');
eq(ORGANELLES.rules.onlyPlant.length, 3, '植物特有结构三个');
has(ORGANELLES.rules.doubleMembrane.note, '本章正文只明确写了核膜', '双层膜标注为补充');

/* 差速离心 */
eq(ORGANELLES.centrifuge.steps.length, 5, '差速离心五步');
has(ORGANELLES.centrifuge.principle, '逐渐提高离心速率', '差速离心原理');
has(ORGANELLES.centrifuge.oneLine, '大的先沉，小的后沉', '差速离心口诀');

/* 观察实验 */
has(ORGANELLES.observation.chloroplast.shape, '扁平的椭球或球形', '叶绿体形状');
has(ORGANELLES.observation.chloroplast.note, '要随时保持有水状态', '装片不能放干');
has(ORGANELLES.observation.cytoplasmicStreaming.material, '黑藻', '观察胞质流动用黑藻');
has(ORGANELLES.observation.cytoplasmicStreaming.how, '叶绿体的运动作为标志', '用叶绿体当标志');
has(ORGANELLES.observation.cytoplasmicStreaming.prep, '光照、室温条件下培养', '黑藻需光照室温培养');

/* ═══════ 五、细胞骨架 ═══════ */
console.log('\n【第2节 细胞骨架】');
eq(CYTOSKELETON.name.cn, '细胞骨架', '细胞骨架');
has(CYTOSKELETON.composition, '蛋白质纤维', '细胞骨架是蛋白质纤维');
has(CYTOSKELETON.compositionTrap, '不是多糖、不是纤维素', '细胞骨架不是多糖');
hasNot(CYTOSKELETON.composition, '多糖', '细胞骨架组成不含多糖');
eq(CYTOSKELETON.functions.length, 3, '细胞骨架三作用');
has(CYTOSKELETON.functions[0], '维持着细胞的形态', '作用1 维持形态');
has(CYTOSKELETON.functions[1], '锚定并支撑着许多细胞器', '作用2 锚定细胞器');
has(CYTOSKELETON.functions[2], '物质运输、能量转化、信息传递', '作用3 参与多种生命活动');

/* ═══════ 六、分泌蛋白 ═══════ */
console.log('\n【第2节 分泌蛋白】');
has(SECRETORY.def, '分泌到细胞外起作用', '分泌蛋白定义');
eq(SECRETORY.examples.length, 3, '分泌蛋白三个例子');
ok(SECRETORY.examples.includes('消化酶'), '例：消化酶');
ok(SECRETORY.examples.includes('抗体'), '例：抗体');

has(SECRETORY.isotope.def, '质子数相同、中子数不同', '同位素定义');
has(SECRETORY.isotope.def, '化学性质相同', '同位素化学性质相同');
has(SECRETORY.isotope.use, '示踪', '同位素示踪');
eq(SECRETORY.isotope.kinds.radioactive.length, 4, '放射性同位素四种');
ok(SECRETORY.isotope.kinds.radioactive.includes('3H'), '含 3H');
eq(SECRETORY.isotope.kinds.stable.length, 2, '稳定同位素两种');
ok(SECRETORY.isotope.kinds.stable.includes('15N'), '含 15N');

has(SECRETORY.experiment.material, '豚鼠的胰腺腺泡细胞', '豚鼠胰腺腺泡细胞');
has(SECRETORY.experiment.marker, '3H 标记的亮氨酸', '3H 标记亮氨酸');
eq(SECRETORY.experiment.timeline.length, 3, '时间线三节点');
eq(SECRETORY.experiment.timeline[0].time, '3 min', '3 min');
has(SECRETORY.experiment.timeline[0].where, '核糖体的内质网', '3min 在内质网');
eq(SECRETORY.experiment.timeline[1].time, '17 min', '17 min');
eq(SECRETORY.experiment.timeline[1].where, '高尔基体', '17min 在高尔基体');
eq(SECRETORY.experiment.timeline[2].time, '117 min', '117 min');
has(SECRETORY.experiment.timeline[2].where, '囊泡', '117min 在囊泡');

eq(SECRETORY.pathway.length, 6, '分泌路径六步');
has(SECRETORY.pathway[0], '游离的核糖体', '第1步 游离核糖体');
has(SECRETORY.pathway[1], '转移到粗面内质网', '第2步 转粗面内质网');
has(SECRETORY.pathway[2], '加工、折叠', '第3步 加工折叠');
has(SECRETORY.pathway[3], '内质网膜鼓出形成囊泡', '第4步 内质网出囊泡');
has(SECRETORY.pathway[4], '高尔基体膜形成包裹着蛋白质的囊泡', '第5步 高尔基体出囊泡');
has(SECRETORY.pathway[5], '与细胞膜融合', '第6步 与细胞膜融合');

has(SECRETORY.energy, '主要来自线粒体', '能量主要来自线粒体');
has(SECRETORY.oneLine, '核糖体造', '口诀：核糖体造');
has(SECRETORY.golgiRole, '交通枢纽', '高尔基体是交通枢纽');

eq(SECRETORY.involved.direct.length, 3, '直接参与三个细胞器');
has(SECRETORY.involved.energy, '线粒体', '供能是线粒体');
has(SECRETORY.involved.notInvolved, '中心体、叶绿体', '不参与的是中心体叶绿体');
has(SECRETORY.involved.classic, '核糖体、内质网、高尔基体、线粒体', '唾液淀粉酶经典题答案');

/* ═══════ 七、生物膜系统 ═══════ */
console.log('\n【第2节 生物膜系统】');
has(BIOMEMBRANE.def, '细胞器膜和细胞膜、核膜', '生物膜系统定义');
eq(BIOMEMBRANE.parts.length, 3, '三个组成部分');
ok(BIOMEMBRANE.parts.includes('细胞膜'), '含细胞膜');
ok(BIOMEMBRANE.parts.includes('细胞器膜'), '含细胞器膜');
ok(BIOMEMBRANE.parts.includes('核膜'), '含核膜');
has(BIOMEMBRANE.trap, '不等于「具膜结构的细胞器」', '不等于具膜细胞器');
has(BIOMEMBRANE.trap, '核糖体和中心体无膜', '核糖体中心体无膜');
has(BIOMEMBRANE.similarNotSame, '是「很相似」，不是「完全相同」', '相似不是相同');

eq(BIOMEMBRANE.functions.length, 3, '生物膜系统三作用');
has(BIOMEMBRANE.functions[0].what, '相对稳定的内部环境', '作用1 稳定内部环境');
has(BIOMEMBRANE.functions[1].what, '广阔的膜面积为多种酶提供了附着位点', '作用2 提供酶附着位点');
has(BIOMEMBRANE.functions[2].what, '分隔开', '作用3 分隔细胞器');
has(BIOMEMBRANE.functions[2].what, '不会互相干扰', '作用3 不互相干扰');

has(BIOMEMBRANE.flow, '从内质网转移到高尔基体膜', '膜的流动转移');
has(BIOMEMBRANE.application.case, '人工肾', '应用：人工肾');
has(BIOMEMBRANE.application.what, '血液透析膜', '血液透析膜');
has(BIOMEMBRANE.lysosomeMembraneA, '假说', '溶酶体膜问题要求假说');
has(BIOMEMBRANE.lysosomeMembraneA, '糖基化', '假说1 糖基化');
has(BIOMEMBRANE.lysosomeMembraneA, '酸性', '假说2 酸性环境');

/* ═══════ 八、细胞核 ═══════ */
console.log('\n【第3节 细胞核】');
has(NUCLEUS.exception, '高等植物成熟的筛管细胞', '筛管细胞无核');
has(NUCLEUS.exception, '哺乳动物成熟的红细胞', '哺乳动物红细胞无核');

eq(NUCLEUS.experiments.length, 4, '四个经典实验');
const e1 = NUCLEUS.experiments[0];
const e2 = NUCLEUS.experiments[1];
const e3 = NUCLEUS.experiments[2];
const e4 = NUCLEUS.experiments[3];

eq(e1.name, '美西螈核移植实验', '实验1 美西螈');
has(e1.what, '全部是黑色的', '美西螈全黑');
eq(e1.proves, '美西螈的皮肤颜色由细胞核控制', '实验1 结论');
has(e1.limit, '没有设对照', '实验1 的不足');
has(e1.a, '由细胞核控制', '美西螈问题答案');

eq(e2.name, '蝾螈受精卵横缢实验', '实验2 蝾螈');
has(e2.what, '有核的一半能分裂，无核的一半则停止分裂', '有核分裂无核停止');
has(e2.what, '16~32 个细胞', '分裂到 16~32 个细胞');
eq(e2.proves, '细胞核与细胞的分裂、分化有关', '实验2 结论');
has(e2.clever, '天然的对照实验', '横缢实验是天然对照');

eq(e3.name, '变形虫切割实验', '实验3 变形虫');
has(e3.what, '不能摄取食物，对外界刺激不再发生反应', '无核变形虫失能');
has(e3.what, '各种生命活动又会恢复', '植入核后恢复');
has(e3.proves, '细胞核控制着细胞的代谢', '实验3 结论');
has(e3.strongest, '双向验证', '变形虫实验有双向验证');

eq(e4.name, '伞藻嫁接与核移植实验', '实验4 伞藻');
has(e4.material, '伞形帽和菊花形帽', '伞藻两种帽形');
has(e4.material, '细胞核在假根中', '伞藻核在假根');
has(e4.what, '嫁接', '伞藻做了嫁接');
has(e4.what, '核移植', '伞藻做了核移植');
has(e4.proves, '取决于细胞核', '实验4 结论');
has(e4.why, '单细胞', '为什么用伞藻');

has(NUCLEUS.conclusion, '控制着细胞的代谢和遗传', '细胞核控制代谢和遗传');
has(NUCLEUS.conclusion, '控制中心', '细胞核是控制中心');

eq(NUCLEUS.structure.length, 4, '细胞核四部分');
const strNuc = NUCLEUS.structure.map(s => s.name);
ok(strNuc.includes('核膜'), '含核膜');
ok(strNuc.includes('核仁'), '含核仁');
ok(strNuc.includes('染色质'), '含染色质');
ok(strNuc.includes('核孔'), '含核孔');
const nuclearEnv = NUCLEUS.structure.find(s => s.name === '核膜');
const nucleolus = NUCLEUS.structure.find(s => s.name === '核仁');
const chromatin = NUCLEUS.structure.find(s => s.name === '染色质');
const pore = NUCLEUS.structure.find(s => s.name === '核孔');
eq(nuclearEnv.feature, '双层膜', '核膜是双层膜');
has(nuclearEnv.role, '把核内物质与细胞质分开', '核膜分隔核质');
has(nucleolus.role, '核糖体的形成有关', '核仁与核糖体形成有关');
has(chromatin.feature, 'DNA 和蛋白质', '染色质由 DNA 和蛋白质组成');
has(chromatin.role, 'DNA 是遗传信息的载体', '染色质功能');
has(pore.role, '核质之间频繁的物质交换和信息交流', '核孔功能');

has(NUCLEUS.chromatin.feature, '容易被碱性染料染成深色', '染色质易被碱性染料染色');
has(NUCLEUS.chromatin.toChromosome, '高度螺旋化，缩短变粗', '染色质螺旋化成染色体');
has(NUCLEUS.chromatin.back, '染色体解螺旋', '染色体解螺旋回染色质');
eq(NUCLEUS.chromatin.key, '染色质和染色体是同一物质在细胞不同时期的两种存在状态', '染色质=染色体');
has(NUCLEUS.chromatin.meaning, '螺旋化—解螺旋', '螺旋化切换的意义');

eq(NUCLEUS.functionFull, '细胞核是遗传信息库，是细胞代谢和遗传的控制中心', '细胞核完整功能表述');
has(NUCLEUS.functionLogic, '遗传信息就像细胞生命活动的「蓝图」', '蓝图比喻');

has(NUCLEUS.cloneCow.what, '母牛乙', '克隆牛供核是乙');
has(NUCLEUS.cloneCow.q, '是否都来源于母牛乙', '克隆牛问题');
has(NUCLEUS.cloneCow.a, '所有细胞的核都来自同一个核', '克隆牛答案');

eq(NUCLEUS.cloneMonkey.names.length, 2, '克隆猴两只');
ok(NUCLEUS.cloneMonkey.names.includes('中中'), '含中中');
ok(NUCLEUS.cloneMonkey.names.includes('华华'), '含华华');
eq(NUCLEUS.cloneMonkey.threeBarriers.length, 3, '克隆猴三道难关');
has(NUCLEUS.cloneMonkey.threeBarriers[0], '去掉猴卵母细胞核遗传物质', '难关1 去核');
has(NUCLEUS.cloneMonkey.threeBarriers[1], '唤醒', '难关2 唤醒');
has(NUCLEUS.cloneMonkey.threeBarriers[2], '成功率低', '难关3 成功率低');
has(NUCLEUS.cloneMonkey.ethics, '我国政府明确禁止克隆人', '禁止克隆人');
has(NUCLEUS.cloneMonkey.argumentAgainst, '缺乏变异', '反对克隆人的论据');

/* ═══════ 九、模型 ═══════ */
console.log('\n【模型】');
has(MODEL.def, '简化的概括性的描述', '模型定义');
eq(MODEL.kinds.length, 3, '模型三类');
eq(MODEL.kinds[0].name, '物理模型', '物理模型');
has(MODEL.kinds[0].example, 'DNA 双螺旋结构模型', '物理模型例子');
eq(MODEL.kinds[1].name, '概念模型', '概念模型');
eq(MODEL.kinds[2].name, '数学模型', '数学模型');
has(MODEL.principle, '科学性应该是第一位的', '模型科学性第一');
has(MODEL.oneLine, '模型是「简化」', '模型是简化');

/* ═══════ 十、骨架 ═══════ */
console.log('\n【本章骨架】');
eq(SKELETON.system.length, 3, '系统三要件');
eq(SKELETON.system[0].requirement, '有边界', '要件1 有边界');
eq(SKELETON.system[0].part, '细胞膜', '边界是细胞膜');
eq(SKELETON.system[1].requirement, '有分工合作', '要件2 分工合作');
eq(SKELETON.system[1].part, '细胞器', '分工是细胞器');
eq(SKELETON.system[2].requirement, '有控制中心', '要件3 控制中心');
eq(SKELETON.system[2].part, '细胞核', '控制中心是细胞核');
has(SKELETON.source, '有边界，有系统内各组分的分工合作，有控制中心起调控作用', '教材原话');

has(SKELETON.method.membraneComposition, '现象 → 推理', '方法：现象→推理');
has(SKELETON.method.membraneStructure, '被推翻的不是「三层」，是「静态」', '结构：推翻的是静态');
has(SKELETON.method.takeaway, '他凭什么提', '看科学史要看依据');

eq(SKELETON.confusions.length, 3, '三组易混');
eq(SKELETON.confusions[0].pair, '染色质 vs 染色体', '易混1 染色质染色体');
has(SKELETON.confusions[1].answer, '细胞质 = 细胞质基质 + 细胞器', '易混2 细胞质');
has(SKELETON.confusions[2].answer, '细胞膜 + 细胞器膜 + 核膜', '易混3 生物膜系统');

has(SKELETON.structureFunction, '结构与其功能相适应', '结构功能相适应');
has(SKELETON.structureFunction, '核孔 → 核质交流', '核孔对应核质交流');
eq(SKELETON.goals.length, 4, '四个发展目标');
has(SKELETON.goals[1], '强化系统观点', '目标：系统观点');

/* ═══════ 十一、易错题 ═══════ */
console.log('\n【易错题】');
ok(TRAPS.length >= 35, `易错题不少于 35 道（实际 ${TRAPS.length}）`);
for (const t of TRAPS) {
  ok(typeof t.q === 'string' && t.q.length > 0, `题目非空：${t.q.slice(0, 12)}`);
  ok(typeof t.answer === 'boolean', `答案布尔：${t.q.slice(0, 12)}`);
  ok(typeof t.why === 'string' && t.why.length > 10, `理由充分：${t.q.slice(0, 12)}`);
}
const tCount = TRAPS.filter(t => t.answer === true).length;
const fCount = TRAPS.filter(t => t.answer === false).length;
ok(tCount > 5 && fCount > 5, `对错分布合理（对 ${tCount}，错 ${fCount}）`);

eq(trapOf('构成细胞膜的磷脂分子具有流动性，而蛋白质是固定不动的').answer, false, '蛋白质不动：错');
eq(trapOf('细胞膜是细胞的一道屏障，只有细胞需要的物质才能进入').answer, false, '屏障绝对化：错');
eq(trapOf('由于磷脂双分子层内部是疏水的，因此水分子不能通过细胞膜').answer, false, '水不能过膜：错');
eq(trapOf('细胞的生长现象不支持细胞膜的静态结构模型').answer, true, '生长不支持静态：对');
eq(trapOf('欧文顿通过提取细胞膜并进行化学分析').answer, false, '欧文顿提取膜：错');
eq(trapOf('罗伯特森在电镜下看到暗—亮—暗三层结构，提出了流动镶嵌模型').answer, false, '罗伯特森提流动镶嵌：错');
eq(trapOf('荧光标记的小鼠细胞和人细胞融合实验，证明了细胞膜具有选择透过性').answer, false, '荧光实验证明选择透过性：错');
eq(trapOf('生物膜系统由具膜结构的细胞器构成').answer, false, '生物膜系统只有细胞器：错');
eq(trapOf('各种生物膜的化学组成与结构均相同').answer, false, '生物膜均相同：错');
eq(trapOf('在成人体内，心肌细胞中的数量显著多于腹肌细胞中数量的细胞器是核糖体').answer, false, '心肌多核糖体：错');
eq(trapOf('细胞骨架是由多糖组成的网架结构').answer, false, '细胞骨架是多糖：错');
eq(trapOf('中心体只存在于动物细胞中').answer, false, '中心体只在动物：错');
eq(trapOf('细胞壁是植物细胞的一种细胞器').answer, false, '细胞壁是细胞器：错');
eq(trapOf('染色质和染色体是两种不同的物质').answer, false, '染色质染色体两种物质：错');
eq(trapOf('细胞核内行使遗传功能的结构是核仁').answer, false, '核仁行使遗传功能：错');
eq(trapOf('细胞核位于细胞的正中央').answer, false, '细胞核在正中央：错');
eq(trapOf('叶绿体存在于所有植物细胞中').answer, false, '叶绿体在所有植物细胞：错');
eq(trapOf('白细胞可以吞噬病菌，这一事实说明细胞膜具有选择透过性').answer, false, '白细胞吞噬说明选择透过性：错');
eq(trapOf('原核细胞没有细胞核，所以没有 DNA').answer, false, '原核无 DNA：错');

/* ═══════ 十二、查询函数 ═══════ */
console.log('\n【查询函数】');
eq(organelleOf('线粒体').name, '线粒体', '查线粒体');
eq(organelleOf('高尔基体').name, '高尔基体', '查高尔基体');
eq(organelleOf('不存在的东西'), null, '未知细胞器→null');

eq(hasMembrane('核糖体'), '无膜', '核糖体无膜');
eq(hasMembrane('中心体'), '无膜', '中心体无膜');
eq(hasMembrane('线粒体'), '有膜', '线粒体有膜');
eq(hasMembrane('叶绿体'), '有膜', '叶绿体有膜');
eq(hasMembrane('内质网'), '有膜', '内质网有膜');
eq(hasMembrane('高尔基体'), '有膜', '高尔基体有膜');
eq(hasMembrane('溶酶体'), '有膜', '溶酶体有膜');
eq(hasMembrane('液泡'), '有膜', '液泡有膜');
eq(hasMembrane('细胞壁'), '非细胞器（位于细胞膜外）', '细胞壁非细胞器');
eq(hasMembrane('不存在'), null, '未知→null');

eq(organelleByFunction('细胞进行有氧呼吸的主要场所'), '线粒体', '有氧呼吸→线粒体');
eq(organelleByFunction('植物细胞的养料制造车间'), '叶绿体', '养料制造→叶绿体');
eq(organelleByFunction('对来自内质网的蛋白质进行加工、分类和包装'), '高尔基体', '加工分类包装→高尔基体');
eq(organelleByFunction('蛋白质等大分子物质的合成、加工场所和运输通道'), '内质网', '合成加工运输通道→内质网');
eq(organelleByFunction('细胞的消化车间，内部含有多种水解酶'), '溶酶体', '消化车间→溶酶体');
eq(organelleByFunction('生产蛋白质的机器'), '核糖体', '生产蛋白质→核糖体');
eq(organelleByFunction('内有细胞液，含糖类、无机盐、色素和蛋白质'), '液泡', '细胞液→液泡');
eq(organelleByFunction('与细胞的有丝分裂有关'), '中心体', '有丝分裂→中心体');
eq(organelleByFunction('主要由纤维素和果胶构成，对细胞起支持与保护作用'), '细胞壁', '纤维素果胶→细胞壁');
eq(organelleByFunction('由蛋白质纤维组成的网架结构，锚定并支撑着许多细胞器'), '细胞骨架', '网架→细胞骨架');
eq(organelleByFunction('完全无关的描述'), null, '未知功能→null');

eq(membraneFuncOf('细胞膜保障了细胞内部环境的相对稳定'), '将细胞与外界环境分隔开', '相对稳定→分隔');
eq(membraneFuncOf('对进出细胞的物质进行严格的检查'), '控制物质进出细胞', '进出→控制物质');
eq(membraneFuncOf('内分泌细胞分泌的激素与靶细胞表面的受体结合'), '进行细胞间的信息交流', '受体→信息交流');
eq(membraneFuncOf('高等植物细胞之间通过胞间连丝相互连接'), '进行细胞间的信息交流', '胞间连丝→信息交流');
eq(membraneFuncOf('无关描述'), null, '未知→null');

eq(nucleusExpOf('美西螈核移植实验'), '美西螈的皮肤颜色由细胞核控制', '美西螈实验结论');
eq(nucleusExpOf('蝾螈受精卵横缢实验'), '细胞核与细胞的分裂、分化有关', '蝾螈实验结论');
has(nucleusExpOf('变形虫切割实验'), '细胞核控制着细胞的代谢', '变形虫实验结论');
eq(nucleusExpOf('伞藻嫁接与核移植实验'), '伞藻的形态结构特点取决于细胞核', '伞藻实验结论');
eq(nucleusExpOf('不存在的实验'), null, '未知实验→null');

/* ═══════ 汇总 ═══════ */
console.log(`\n${'='.repeat(50)}`);
if (fail === 0) {
  console.log(`✅ 全部通过：${pass} 断言，0 失败`);
} else {
  console.log(`❌ ${pass} 通过 / ${fail} 失败\n`);
  fails.forEach(f => console.log('  ✗ ' + f));
  process.exitCode = 1;
}
