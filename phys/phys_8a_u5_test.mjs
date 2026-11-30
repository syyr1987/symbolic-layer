/**
 * phys_8a_u5_test.mjs —— 八上第五章「透镜及其应用」事实层测试
 * 对齐第一至四章测试层结构：8 板块
 */
import * as M from './phys_8a_u5.mjs';

let pass = 0;
const fails = [];
const ok = (c, label) => { if (c) pass++; else fails.push(label); };
const eq = (a, b, label) => ok(a === b, `${label}（期望 ${JSON.stringify(b)}，实际 ${JSON.stringify(a)}）`);
const has = (x, sub, label) => ok(String(x == null ? '' : x).includes(sub), `${label}（缺「${sub}」）`);
const arr = (x, label) => ok(Array.isArray(x) && x.length > 0, `${label}（非非空数组）`);
const str = (x, label) => ok(typeof x === 'string' && x.length > 4, `${label}（非有效字符串）`);
const NQ = (s) => String(s == null ? '' : s).replace(/\s/g, '');
const keysOf = (x) => Object.keys(x).join(',');

const Q4K = '对象,依据,要点,注意';
const Q4E = '对象,依据,要点,注意,说明';
const TK = '术语,定义,要点,注意';
const TE = '术语,定义,要点,注意,说明';
const NMK = '对象,数值,含义,注意';
const NME = '对象,数值,含义,注意,说明';
const LFK = '层,核心问题,判据,边界';
const LFE = '层,核心问题,判据,边界,说明';

const q4 = (fn, q, o, kws) => {
  const r = M[fn](q);
  if (r === null) { ok(false, fn + '(' + q + ') 返回 null（期望对象）'); return; }
  eq(keysOf(r), Q4K, fn + '(' + q + ') 键序列');
  eq(r.对象, o, fn + '(' + q + ') 对象');
  const all = r.依据 + '|' + r.要点 + '|' + r.注意;
  for (const kw of kws) has(all, kw, fn + '(' + q + ') 关键词「' + kw + '」');
};

const qe = (fn, q, hintSub) => {
  const r = M[fn](q);
  if (r === null) { ok(false, fn + '(' + q + ') 返回 null（期望 EMPTY）'); return; }
  eq(keysOf(r), Q4E, fn + '(' + q + ') 空结果键序列');
  eq(r.对象, null, fn + '(' + q + ') 空结果对象为 null');
  has(r.说明, hintSub, fn + '(' + q + ') 说明含「' + hintSub + '」');
};

const lf = (q, layer, kws) => {
  const r = M.layerOf(q);
  if (r === null) { ok(false, 'layerOf(' + q + ') 返回 null'); return; }
  eq(keysOf(r), LFK, 'layerOf(' + q + ') 键序列');
  eq(r.层, layer, 'layerOf(' + q + ') 层');
  const all = r.核心问题 + '|' + r.判据 + '|' + r.边界;
  for (const kw of kws) has(all, kw, 'layerOf(' + q + ') 关键词「' + kw + '」');
};

// ============ 0. 导出清单与函数类型 ============
eq(Object.keys(M).length, 59, '导出总数 59');

eq(typeof M.layerOf, 'function', '导出函数 layerOf');
eq(typeof M.lensOf, 'function', '导出函数 lensOf');
eq(typeof M.focusOf, 'function', '导出函数 focusOf');
eq(typeof M.imageOf, 'function', '导出函数 imageOf');
eq(typeof M.ruleOf, 'function', '导出函数 ruleOf');
eq(typeof M.eyeOf, 'function', '导出函数 eyeOf');
eq(typeof M.correctOf, 'function', '导出函数 correctOf');
eq(typeof M.scopeOf, 'function', '导出函数 scopeOf');
eq(typeof M.historyOf, 'function', '导出函数 historyOf');
eq(typeof M.formulaOf, 'function', '导出函数 formulaOf');
eq(typeof M.experimentOf, 'function', '导出函数 experimentOf');
eq(typeof M.exerciseOf, 'function', '导出函数 exerciseOf');
eq(typeof M.termOf, 'function', '导出函数 termOf');
eq(typeof M.numberOf, 'function', '导出函数 numberOf');
eq(typeof M.trapOf, 'function', '导出函数 trapOf');
eq(['layerOf', 'lensOf', 'focusOf', 'imageOf', 'ruleOf', 'eyeOf', 'correctOf', 'scopeOf', 'historyOf', 'formulaOf', 'experimentOf', 'exerciseOf', 'termOf', 'numberOf', 'trapOf'].length, 15, '函数共 15 个');

eq(M.Q4F.join(','), '对象,依据,要点,注意', 'Q4F 字段');
eq(M.LFF.join(','), '层,核心问题,判据,边界', 'LFF 字段');
eq(M.TF.join(','), '术语,定义,要点,注意', 'TF 字段');
eq(M.NMF.join(','), '对象,数值,含义,注意', 'NMF 字段');

for (const c of ['UNIT_OPENING', 'S1_INTRO', 'LENS_TYPE', 'LENS_STRUCT', 'LENS_ACTION', 'FOCUS_LENGTH', 'S1_EXERCISES',
  'S2_INTRO', 'CAMERA', 'MODEL_CAMERA', 'PROJECTOR', 'MAGNIFIER', 'REAL_VIRTUAL', 'S2_EXERCISES',
  'S3_INTRO', 'IMAGE_EXPERIMENT', 'IMAGE_RULE', 'TABLE_5_3_1', 'S3_THINK', 'S3_EXERCISES',
  'S4_INTRO', 'EYE', 'VISION_POINT', 'MYOPIA', 'HYPEROPIA', 'GLASSES_POWER', 'S4_EXERCISES',
  'S5_INTRO', 'SCOPE_PRINCIPLE', 'SCOPE_DESIGN', 'UNIVERSE_EXPLORE',
  'UNIT_SKELETON', 'CONCEPT_MAP', 'REVIEW_EXERCISES']) {
  ok(M[c] !== undefined && M[c] !== null, '内容常量存在 ' + c);
}
arr(M.TERM_LIST, 'TERM_LIST');
arr(M.NUM_LIST, 'NUM_LIST');
arr(M.TRAPS, 'TRAPS');

// ============ 1. 章扉页与骨架 ============
eq(M.UNIT_OPENING.book, '八年级上册', 'UNIT_OPENING 册');
eq(M.UNIT_OPENING.chapter, '第五章', 'UNIT_OPENING 章');
eq(M.UNIT_OPENING.title, '透镜及其应用', 'UNIT_OPENING 标题');
eq(M.UNIT_OPENING.page_start, 113, 'UNIT_OPENING 起始页');
eq(M.UNIT_OPENING.page_end, 137, 'UNIT_OPENING 结束页');
has(M.UNIT_OPENING.intro.hook, '洞察宇宙的眼睛', 'UNIT_OPENING 引入');
has(M.UNIT_OPENING.intro.hook, '伽利略', 'UNIT_OPENING 引入含伽利略');
has(M.UNIT_OPENING.intro.hook, '郭守敬望远镜', 'UNIT_OPENING 引入含郭守敬');
has(M.UNIT_OPENING.intro.question, '透镜对光有哪些作用', 'UNIT_OPENING 问题');
eq(M.UNIT_OPENING.sections.length, 5, 'UNIT_OPENING 五节');
eq(M.UNIT_OPENING.sections.map((x) => x.no).join(','), '5.1,5.2,5.3,5.4,5.5', 'UNIT_OPENING 节号');
eq(M.UNIT_OPENING.sections.map((x) => x.name).join(','), '透镜,生活中的透镜,凸透镜成像的规律,眼睛和眼镜,跨学科实践：制作望远镜', 'UNIT_OPENING 节名');
eq(M.UNIT_OPENING.sections.map((x) => x.page).join(','), '113,117,121,125,129', 'UNIT_OPENING 页码');

has(M.UNIT_SKELETON.chain, '透镜本身对光做什么', 'UNIT_SKELETON 链条起点');
has(M.UNIT_SKELETON.chain, '两组透镜串起来能看多远', 'UNIT_SKELETON 链条终点');
eq(M.UNIT_SKELETON.sections.length, 5, 'UNIT_SKELETON 五节');
eq(M.UNIT_SKELETON.sections.map((x) => x.layer).join(','), '元件层,成像层,成像层,应用层,应用层', 'UNIT_SKELETON 三层归属');
eq(M.UNIT_SKELETON.sections.filter((x) => x.layer === '元件层').length, 1, 'UNIT_SKELETON 元件层一节');
eq(M.UNIT_SKELETON.sections.filter((x) => x.layer === '成像层').length, 2, 'UNIT_SKELETON 成像层两节');
eq(M.UNIT_SKELETON.sections.filter((x) => x.layer === '应用层').length, 2, 'UNIT_SKELETON 应用层两节');
has(M.UNIT_SKELETON.sections[0].core, '中间厚边缘薄', 'UNIT_SKELETON 5.1 核心');
has(M.UNIT_SKELETON.sections[1].core, '倒立缩小实像', 'UNIT_SKELETON 5.2 核心');
has(M.UNIT_SKELETON.sections[2].core, 'u = 2f 倒立等大实像', 'UNIT_SKELETON 5.3 核心');
has(M.UNIT_SKELETON.sections[3].core, '视网膜', 'UNIT_SKELETON 5.4 核心');
has(M.UNIT_SKELETON.sections[4].core, '放大倍率', 'UNIT_SKELETON 5.5 核心');
has(M.UNIT_SKELETON.singleCriterion, '每一个透镜问题都要先答两问', 'UNIT_SKELETON 单一判据');
has(M.UNIT_SKELETON.singleCriterion, '是会聚的还是发散的', 'UNIT_SKELETON 判据第一问');
has(M.UNIT_SKELETON.singleCriterion, '在焦点以内还是以外', 'UNIT_SKELETON 判据第二问');
has(M.UNIT_SKELETON.singleCriterion, '虚实、大小、正倒就定了', 'UNIT_SKELETON 判据结论');
has(M.UNIT_SKELETON.note, '未设「章后小结」示例', 'UNIT_SKELETON 无小结说明');

eq(M.CONCEPT_MAP.center, '透镜及其应用', 'CONCEPT_MAP 中心');
eq(M.CONCEPT_MAP.branches.length, 5, 'CONCEPT_MAP 五支');
eq(M.CONCEPT_MAP.branches.map((x) => x.name).join(','), '透镜,生活中的透镜,凸透镜成像规律,眼睛和眼镜,望远镜', 'CONCEPT_MAP 支名');
for (const b of M.CONCEPT_MAP.branches) {
  arr(b.children, 'CONCEPT_MAP ' + b.name + ' 子项');
  ok(b.children.length >= 8, 'CONCEPT_MAP ' + b.name + ' 子项 ≥8');
}
has(M.CONCEPT_MAP.branches[0].children.join('|'), '凸透镜中间厚边缘薄', 'CONCEPT_MAP 透镜支');
has(M.CONCEPT_MAP.branches[1].children.join('|'), '实像物像异侧', 'CONCEPT_MAP 生活支');
has(M.CONCEPT_MAP.branches[2].children.join('|'), '二倍焦距分大小', 'CONCEPT_MAP 规律支');
has(M.CONCEPT_MAP.branches[3].children.join('|'), '明视距离约 25 cm', 'CONCEPT_MAP 眼睛支');
has(M.CONCEPT_MAP.branches[4].children.join('|'), '放大的是视角', 'CONCEPT_MAP 望远镜支');

// ============ 2. 5.1 元件层 ============
eq(M.S1_INTRO.no, '5.1', 'S1_INTRO 节号');
eq(M.S1_INTRO.title, '透镜', 'S1_INTRO 标题');
has(M.S1_INTRO.question, '共同的主要光学元件', 'S1_INTRO 问题');
has(M.S1_INTRO.moral, '都是透镜', 'S1_INTRO 小结');

has(M.LENS_TYPE.common, '利用透镜', 'LENS_TYPE 总述');
has(M.LENS_TYPE.thick, '中间厚、边缘薄', 'LENS_TYPE 凸透镜');
has(M.LENS_TYPE.thick, '中间薄、边缘厚', 'LENS_TYPE 凹透镜');
has(M.LENS_TYPE.thick, 'convex lens', 'LENS_TYPE 凸透镜英文');
has(M.LENS_TYPE.thick, 'concave lens', 'LENS_TYPE 凹透镜英文');
has(M.LENS_TYPE.rule, '中间厚、边缘薄的是凸透镜', 'LENS_TYPE 判据');

has(M.LENS_STRUCT.spherical, '至少有一个表面是球面', 'LENS_STRUCT 球面');
has(M.LENS_STRUCT.thin, '厚度远小于球面的半径', 'LENS_STRUCT 薄透镜');
has(M.LENS_STRUCT.axis, '通过两个球面球心的直线', 'LENS_STRUCT 主光轴');
has(M.LENS_STRUCT.center, '光传播方向不变', 'LENS_STRUCT 光心');
has(M.LENS_STRUCT.center, 'optical center', 'LENS_STRUCT 光心英文');
has(M.LENS_STRUCT.keyPoint, '不是不偏折所有光', 'LENS_STRUCT 注意');

has(M.LENS_ACTION.game, '放大镜正对着太阳光', 'LENS_ACTION 烧纸');
has(M.LENS_ACTION.game, '纸会被烤焦', 'LENS_ACTION 烤焦');
has(M.LENS_ACTION.demo, '平行于透镜主光轴', 'LENS_ACTION 演示');
has(M.LENS_ACTION.result, '凸透镜对光有会聚作用', 'LENS_ACTION 结论');
has(M.LENS_ACTION.result, '凹透镜对光有发散作用', 'LENS_ACTION 结论凹');
has(M.LENS_ACTION.alias, '会聚透镜', 'LENS_ACTION 别名凸');
has(M.LENS_ACTION.alias, '发散透镜', 'LENS_ACTION 别名凹');
has(M.LENS_ACTION.keyPoint, '更向主光轴靠拢', 'LENS_ACTION 注意');

has(M.FOCUS_LENGTH.focus, '跟主光轴平行的光会聚在主光轴上的一点', 'FOCUS_LENGTH 焦点');
has(M.FOCUS_LENGTH.focus, '焦点（focus）', 'FOCUS_LENGTH 焦点英文');
has(M.FOCUS_LENGTH.focalLength, '焦点到凸透镜光心的距离', 'FOCUS_LENGTH 焦距');
has(M.FOCUS_LENGTH.focalLength, 'focal length', 'FOCUS_LENGTH 焦距英文');
has(M.FOCUS_LENGTH.twoSides, '两侧的两个焦距相等', 'FOCUS_LENGTH 两侧焦距');
has(M.FOCUS_LENGTH.strength, '焦距越小', 'FOCUS_LENGTH 会聚本领');
has(M.FOCUS_LENGTH.strength, '会聚作用越强', 'FOCUS_LENGTH 越强');
has(M.FOCUS_LENGTH.task, '看作平行光', 'FOCUS_LENGTH 任务');
has(M.FOCUS_LENGTH.taskAnswer, '最小最亮的光斑', 'FOCUS_LENGTH 任务答案');

eq(M.S1_EXERCISES.length, 6, '5.1 练习 6 题');
eq(M.S1_EXERCISES.map((x) => x.no).join(','), '1,2,3,4,5,6', '5.1 题号');
for (const e of M.S1_EXERCISES) {
  str(e.text, '5.1 第' + e.no + '题题干');
  str(e.answer, '5.1 第' + e.no + '题答案');
}
has(M.S1_EXERCISES[0].text, '淮南万毕术', '5.1 第 1 题冰透镜');
has(M.S1_EXERCISES[0].text, '冰透镜', '5.1 第 1 题冰透镜词');
has(M.S1_EXERCISES[3].text, '2 cm 和 3 cm', '5.1 第 4 题焦距');
has(M.S1_EXERCISES[3].answer, '焦距 2 cm 的甲偏折得更显著', '5.1 第 4 题答案');
has(M.S1_EXERCISES[4].text, '变成平行光', '5.1 第 5 题平行光');
has(M.S1_EXERCISES[4].answer, '光路可逆', '5.1 第 5 题光路可逆');
has(M.S1_EXERCISES[5].text, '瓶装水', '5.1 第 6 题瓶装水');
has(M.S1_EXERCISES[5].answer, '凸透镜', '5.1 第 6 题答案凸透镜');

// ============ 3. 5.2 成像层（生活中的透镜） ============
eq(M.S2_INTRO.no, '5.2', 'S2_INTRO 节号');
has(M.S2_INTRO.question, '露珠', 'S2_INTRO 问题露珠');
has(M.S2_INTRO.moral, '物体放得远、放得近、放得很近', 'S2_INTRO 小结');

has(M.CAMERA.lens, '相当于一个凸透镜', 'CAMERA 镜头');
has(M.CAMERA.principle, '在胶片上会聚成一点', 'CAMERA 原理');
has(M.CAMERA.feature, '缩小、倒立的', 'CAMERA 特点');
has(M.CAMERA.early, '摄影师取景时看到的像就是缩小、倒立的', 'CAMERA 早期');
has(M.CAMERA.modern, '把倒立的像转变成正立的', 'CAMERA 现代');
has(M.CAMERA.film, '对光敏感的物质', 'CAMERA 胶片');
has(M.CAMERA.digital, '电荷耦合器件', 'CAMERA 数码');
has(M.CAMERA.keyPoint, '大于二倍焦距', 'CAMERA 判据');

has(M.MODEL_CAMERA.make, '5~10 cm', 'MODEL_CAMERA 焦距范围');
has(M.MODEL_CAMERA.make, '半透明薄膜', 'MODEL_CAMERA 薄膜');
has(M.MODEL_CAMERA.use, '拉动纸筒', 'MODEL_CAMERA 操作');
has(M.MODEL_CAMERA.observe, '是不是倒立的', 'MODEL_CAMERA 观察问题');
has(M.MODEL_CAMERA.upgrade, '感光胶片', 'MODEL_CAMERA 升级');
has(M.MODEL_CAMERA.keyPoint, '薄膜到凸透镜的距离就是像距', 'MODEL_CAMERA 注意');

has(M.PROJECTOR.observe, '投影片放到载物台上', 'PROJECTOR 操作');
has(M.PROJECTOR.observe, '天花板上', 'PROJECTOR 天花板');
has(M.PROJECTOR.principle, '投影仪的镜头是一个凸透镜', 'PROJECTOR 原理');
has(M.PROJECTOR.feature, '放大、倒立的', 'PROJECTOR 特点');
has(M.PROJECTOR.mirror, '不参与成像', 'PROJECTOR 平面镜');
has(M.PROJECTOR.keyPoint, '一倍焦距与二倍焦距之间', 'PROJECTOR 判据');

has(M.MAGNIFIER.use, '物体跟眼睛之间', 'MAGNIFIER 用法');
has(M.MAGNIFIER.feature, '放大、正立的', 'MAGNIFIER 特点');
has(M.MAGNIFIER.keyPoint, '物距小于一倍焦距', 'MAGNIFIER 判据');

has(M.REAL_VIRTUAL.real, '叫作实像', 'REAL_VIRTUAL 实像');
has(M.REAL_VIRTUAL.realSide, '分别位于凸透镜的两侧', 'REAL_VIRTUAL 实像异侧');
has(M.REAL_VIRTUAL.virtual, '光屏不能承接到', 'REAL_VIRTUAL 虚像');
has(M.REAL_VIRTUAL.virtualSide, '同侧', 'REAL_VIRTUAL 虚像同侧');
has(M.REAL_VIRTUAL.keyPoint, '能不能用光屏承接', 'REAL_VIRTUAL 判据');

eq(M.S2_EXERCISES.length, 5, '5.2 练习 5 题');
eq(M.S2_EXERCISES.map((x) => x.no).join(','), '1,2,3,4,5', '5.2 题号');
for (const e of M.S2_EXERCISES) {
  str(e.text, '5.2 第' + e.no + '题题干');
  str(e.answer, '5.2 第' + e.no + '题答案');
}
has(M.S2_EXERCISES[0].answer, '倒立、缩小的实像', '5.2 第 1 题答案');
has(M.S2_EXERCISES[1].text, '相同点和不同点', '5.2 第 2 题比较');
has(M.S2_EXERCISES[2].text, '博物馆', '5.2 第 3 题博物馆');
has(M.S2_EXERCISES[3].text, '模型照相机', '5.2 第 4 题模型照相机');
has(M.S2_EXERCISES[3].answer, '把镜头靠近景物', '5.2 第 4 题答案');
has(M.S2_EXERCISES[4].text, '各举出一个', '5.2 第 5 题举例');

// ============ 4. 5.3 成像规律 + 数据表 ============
eq(M.S3_INTRO.no, '5.3', 'S3_INTRO 节号');
has(M.S3_INTRO.question, '物距', 'S3_INTRO 问题物距');
has(M.S3_INTRO.moral, '要与焦距成倍数比较', 'S3_INTRO 小结');

has(M.IMAGE_EXPERIMENT.idea, '距凸透镜较远的地方', 'IMAGE_EXPERIMENT 思路');
has(M.IMAGE_EXPERIMENT.device, '发光二极管', 'IMAGE_EXPERIMENT 器材');
has(M.IMAGE_EXPERIMENT.device, '中心高度相同', 'IMAGE_EXPERIMENT 等高');
has(M.IMAGE_EXPERIMENT.whySameHeight, '像成在光屏中央', 'IMAGE_EXPERIMENT 等高原因');
has(M.IMAGE_EXPERIMENT.step, '测出物距和像距', 'IMAGE_EXPERIMENT 步骤');
has(M.IMAGE_EXPERIMENT.noImage, '撤去光屏', 'IMAGE_EXPERIMENT 无像处理');
has(M.IMAGE_EXPERIMENT.noImageAnswer, '同侧', 'IMAGE_EXPERIMENT 虚像同侧');
has(M.IMAGE_EXPERIMENT.record, '焦距 f', 'IMAGE_EXPERIMENT 记录');
has(M.IMAGE_EXPERIMENT.reference, '用焦距 f 作为参照距离', 'IMAGE_EXPERIMENT 参照');
has(M.IMAGE_EXPERIMENT.keyPoint, '倍数关系', 'IMAGE_EXPERIMENT 注意');

has(M.IMAGE_RULE.law, '当物距大于 2 倍焦距时，凸透镜成倒立、缩小的实像', 'IMAGE_RULE 第一段');
has(M.IMAGE_RULE.law, '当物距等于 2 倍焦距时，凸透镜成倒立、等大的实像', 'IMAGE_RULE 第二段');
has(M.IMAGE_RULE.law, '当物距小于 2 倍焦距、大于焦距时，凸透镜成倒立、放大的实像', 'IMAGE_RULE 第三段');
has(M.IMAGE_RULE.law, '当物距小于焦距时，凸透镜成正立、放大的虚像', 'IMAGE_RULE 第四段');
eq(M.IMAGE_RULE.fourSegments.length, 4, 'IMAGE_RULE 四段');
eq(M.IMAGE_RULE.fourSegments.map((x) => x.range).join(','), 'u > 2f,u = 2f,f < u < 2f,u < f', 'IMAGE_RULE 四段区间');
eq(M.IMAGE_RULE.fourSegments.map((x) => x.image).join(','), '倒立、缩小的实像,倒立、等大的实像,倒立、放大的实像,正立、放大的虚像', 'IMAGE_RULE 四段成像');
has(M.IMAGE_RULE.boundary, 'u = f 时不成像', 'IMAGE_RULE 边界');
has(M.IMAGE_RULE.noSmallVirtual, '没有缩小的虚像', 'IMAGE_RULE 无缩小虚像');
has(M.IMAGE_RULE.camera, '照相机对应 u > 2f', 'IMAGE_RULE 照相机对应');
has(M.IMAGE_RULE.concave, '缩小、正立的虚像', 'IMAGE_RULE 凹透镜');
has(M.IMAGE_RULE.keyPoint, '二倍焦距分大小', 'IMAGE_RULE 分界点大小');
has(M.IMAGE_RULE.keyPoint, '一倍焦距分虚实', 'IMAGE_RULE 分界点虚实');

eq(M.TABLE_5_3_1.focalLength, '10 cm', 'TABLE 焦距');
eq(M.TABLE_5_3_1.objectHeight, '3.0 cm', 'TABLE 物高');
eq(M.TABLE_5_3_1.rows.length, 13, 'TABLE 13 行');
eq(M.TABLE_5_3_1.rows.map((x) => x.u).join(','), '4.0,6.0,8.0,10.0,12.0,14.0,16.0,18.0,20.0,22.0,24.0,26.0,28.0', 'TABLE 物距列');
eq(M.TABLE_5_3_1.rows.filter((x) => x.v === null).length, 4, 'TABLE 前四行无像距');
eq(M.TABLE_5_3_1.rows[4].v, '60.4', 'TABLE u=12 像距');
eq(M.TABLE_5_3_1.rows[4].h, '15.1', 'TABLE u=12 像高');
eq(M.TABLE_5_3_1.rows[8].v, '20.0', 'TABLE u=20 像距');
eq(M.TABLE_5_3_1.rows[8].h, '3.0', 'TABLE u=20 像高');
eq(M.TABLE_5_3_1.rows[12].v, '15.7', 'TABLE u=28 像距');
eq(M.TABLE_5_3_1.rows[12].h, '1.7', 'TABLE u=28 像高');
has(M.TABLE_5_3_1.rows[8].note, 'u = 2f', 'TABLE 等大行标注');
has(M.TABLE_5_3_1.rows[0].note, '虚像区', 'TABLE 首行标注');
has(M.TABLE_5_3_1.rows[3].note, 'u = f，不成像', 'TABLE u=f 行标注');
has(M.TABLE_5_3_1.howFocal, '2f = 20.0 cm，f = 10 cm', 'TABLE 求焦距');
has(M.TABLE_5_3_1.howAlign, 'u = v', 'TABLE 对齐依据');
has(M.TABLE_5_3_1.howVirtual, 'u < 10 cm', 'TABLE 虚像范围');
has(M.TABLE_5_3_1.caveat, 'R-C29', 'TABLE caveat');

has(M.S3_THINK.cameraAnswer, 'f < v < 2f', 'S3_THINK 照相机像位置');
has(M.S3_THINK.projectorAnswer, 'v > 2f', 'S3_THINK 投影仪像位置');
has(M.S3_THINK.keyPoint, '物近像远像变大', 'S3_THINK 判据');

eq(M.S3_EXERCISES.length, 7, '5.3 练习 7 题');
eq(M.S3_EXERCISES.map((x) => x.no).join(','), '1,2,3,4,5,6,7', '5.3 题号');
for (const e of M.S3_EXERCISES) {
  str(e.text, '5.3 第' + e.no + '题题干');
  str(e.answer, '5.3 第' + e.no + '题答案');
}
has(M.S3_EXERCISES[1].text, '圆柱形的玻璃瓶', '5.3 第 2 题玻璃瓶');
has(M.S3_EXERCISES[3].text, '焦距为 20 cm 的透镜甲', '5.3 第 4 题透镜甲');
has(M.S3_EXERCISES[3].text, '焦距为 10 cm 的透镜乙', '5.3 第 4 题透镜乙');
has(M.S3_EXERCISES[3].answer, '放在透镜甲的左侧', '5.3 第 4 题答案');
has(M.S3_EXERCISES[4].text, '高度为 3.0 cm 的光源', '5.3 第 5 题光源高');
has(M.S3_EXERCISES[4].text, '4.0 cm 开始', '5.3 第 5 题起始物距');
has(M.S3_EXERCISES[4].text, '每次增加 2.0 cm', '5.3 第 5 题增量');
has(M.S3_EXERCISES[4].answer, 'f = 10 cm', '5.3 第 5 题答案焦距');
has(M.S3_EXERCISES[5].text, '手指尖触碰', '5.3 第 6 题指尖');
has(M.S3_EXERCISES[5].answer, '整体变暗', '5.3 第 6 题答案变暗');
has(M.S3_EXERCISES[6].text, '天安门城楼的全景', '5.3 第 7 题天安门');

// ============ 5. 5.4 + 5.5 + 科学世界 + 复习 ============
eq(M.S4_INTRO.no, '5.4', 'S4_INTRO 节号');
has(M.S4_INTRO.question, '近视镜和老花镜', 'S4_INTRO 问题');
has(M.S4_INTRO.moral, '自动调焦的照相机', 'S4_INTRO 小结');

has(M.EYE.likeCamera, '相当于一个凸透镜', 'EYE 相当于凸透镜');
has(M.EYE.likeCamera, '会聚在视网膜上', 'EYE 视网膜');
has(M.EYE.signal, '视神经', 'EYE 视神经');
has(M.EYE.adjust, '睫状体', 'EYE 睫状体');
has(M.EYE.adjust, '晶状体变厚', 'EYE 变厚');
has(M.EYE.far, '晶状体变薄', 'EYE 看远');
has(M.EYE.near, '晶状体变厚', 'EYE 看近');
has(M.EYE.old, '调节能力减弱', 'EYE 老化');
has(M.EYE.keyPoint, '像距不变', 'EYE 注意');

has(M.VISION_POINT.far, '远点和近点', 'VISION_POINT 定义');
has(M.VISION_POINT.farNormal, '远点在无限远处', 'VISION_POINT 远点');
has(M.VISION_POINT.farNormal, '大约 10 cm', 'VISION_POINT 近点');
has(M.VISION_POINT.clear, '25 cm', 'VISION_POINT 明视距离');
has(M.VISION_POINT.keyPoint, '明视距离约 25 cm', 'VISION_POINT 注意');

has(M.MYOPIA.symptom, '只能看清近处的物体', 'MYOPIA 症状');
has(M.MYOPIA.cause, '晶状体太厚', 'MYOPIA 成因厚');
has(M.MYOPIA.cause, '会聚在视网膜前', 'MYOPIA 像位置');
has(M.MYOPIA.where, '视网膜前', 'MYOPIA where');
has(M.MYOPIA.fix, '凹透镜', 'MYOPIA 矫正');
has(M.MYOPIA.lens, '度数是负数', 'MYOPIA 度数');
has(M.MYOPIA.keyPoint, '用凹透镜', 'MYOPIA 注意');

has(M.HYPEROPIA.symptom, '只能看清远处的物体', 'HYPEROPIA 症状');
has(M.HYPEROPIA.cause, '晶状体太薄', 'HYPEROPIA 成因薄');
has(M.HYPEROPIA.cause, '还没有会聚成一点就到达视网膜', 'HYPEROPIA 像位置');
has(M.HYPEROPIA.where, '视网膜后', 'HYPEROPIA where');
has(M.HYPEROPIA.fix, '凸透镜', 'HYPEROPIA 矫正');
has(M.HYPEROPIA.lens, '度数是正数', 'HYPEROPIA 度数');
has(M.HYPEROPIA.keyPoint, '用凸透镜', 'HYPEROPIA 注意');

has(M.GLASSES_POWER.power, '焦距的倒数', 'GLASSES_POWER 焦度定义');
has(M.GLASSES_POWER.power, 'Φ = 1/f', 'GLASSES_POWER 公式');
has(M.GLASSES_POWER.example, '2 m', 'GLASSES_POWER 例子');
has(M.GLASSES_POWER.degree, '透镜焦度乘 100', 'GLASSES_POWER 度数定义');
has(M.GLASSES_POWER.hundred, '1 m', 'GLASSES_POWER 100 度');
has(M.GLASSES_POWER.sign, '凸透镜（远视镜片）的度数是正数', 'GLASSES_POWER 正负号');
has(M.GLASSES_POWER.keyPoint, '度数 = 100/f', 'GLASSES_POWER 注意');
eq(M.GLASSES_POWER.tasks.length, 3, 'GLASSES_POWER 三个任务');
eq(M.GLASSES_POWER.taskAnswers.length, 3, 'GLASSES_POWER 三个任务答案');
has(M.GLASSES_POWER.tasks.join('|'), '+300 度和 -200 度', 'GLASSES_POWER 任务度数');
has(M.GLASSES_POWER.taskAnswers.join('|'), '3 m', 'GLASSES_POWER 答案焦度');

eq(M.S4_EXERCISES.length, 4, '5.4 练习 4 题');
eq(M.S4_EXERCISES.map((x) => x.no).join(','), '1,2,3,4', '5.4 题号');
for (const e of M.S4_EXERCISES) {
  str(e.text, '5.4 第' + e.no + '题题干');
  str(e.answer, '5.4 第' + e.no + '题答案');
}
has(M.S4_EXERCISES[0].text, '近视眼还是远视眼', '5.4 第 1 题判断');
has(M.S4_EXERCISES[1].text, '模拟远视眼', '5.4 第 2 题模拟');
has(M.S4_EXERCISES[2].text, '爷爷', '5.4 第 3 题爷爷');
has(M.S4_EXERCISES[3].text, '爱眼日', '5.4 第 4 题爱眼日');

eq(M.S5_INTRO.no, '5.5', 'S5_INTRO 节号');
has(M.S5_INTRO.propose, '制作一个望远镜', 'S5_INTRO 项目');
eq(M.S5_INTRO.tasks.length, 3, 'S5_INTRO 三个任务');
has(M.S5_INTRO.tasks.join('|'), '望远镜的基本原理', 'S5_INTRO 任务一');
has(M.S5_INTRO.tasks.join('|'), '设计一个望远镜', 'S5_INTRO 任务二');
has(M.S5_INTRO.tasks.join('|'), '制作一个望远镜并进行调试', 'S5_INTRO 任务三');

has(M.SCOPE_PRINCIPLE.type, '两组凸透镜组成', 'SCOPE_PRINCIPLE 组成');
has(M.SCOPE_PRINCIPLE.type, '目镜', 'SCOPE_PRINCIPLE 目镜');
has(M.SCOPE_PRINCIPLE.type, '物镜', 'SCOPE_PRINCIPLE 物镜');
has(M.SCOPE_PRINCIPLE.objective, '在焦点附近成实像', 'SCOPE_PRINCIPLE 物镜作用');
has(M.SCOPE_PRINCIPLE.eyepiece, '相当于一个放大镜', 'SCOPE_PRINCIPLE 目镜作用');
has(M.SCOPE_PRINCIPLE.viewAngle, '视角', 'SCOPE_PRINCIPLE 视角');
has(M.SCOPE_PRINCIPLE.viewAngle, '离我们的眼睛很近', 'SCOPE_PRINCIPLE 视角变大原因');
has(M.SCOPE_PRINCIPLE.magnification, '物镜的焦距与目镜的焦距之比', 'SCOPE_PRINCIPLE 倍率');
has(M.SCOPE_PRINCIPLE.keyPoint, '放大的是视角', 'SCOPE_PRINCIPLE 注意');

has(M.SCOPE_DESIGN.ratio, '2~3 倍', 'SCOPE_DESIGN 倍率');
has(M.SCOPE_DESIGN.choose, '老花镜的镜片', 'SCOPE_DESIGN 选材');
has(M.SCOPE_DESIGN.diameter, '物镜的直径还要比目镜的直径大', 'SCOPE_DESIGN 直径');
has(M.SCOPE_DESIGN.tube, '镜筒可以设计成两段', 'SCOPE_DESIGN 镜筒');
has(M.SCOPE_DESIGN.distance, '约等于两块凸透镜的焦距之和', 'SCOPE_DESIGN 两镜距离');
has(M.SCOPE_DESIGN.distance, '稍大一些', 'SCOPE_DESIGN 近处');
has(M.SCOPE_DESIGN.example, '物镜焦距约为 20 cm', 'SCOPE_DESIGN 例子物镜');
has(M.SCOPE_DESIGN.example, '目镜焦距约为 10 cm', 'SCOPE_DESIGN 例子目镜');
has(M.SCOPE_DESIGN.example, '直径约为 5 cm', 'SCOPE_DESIGN 例子物镜直径');
has(M.SCOPE_DESIGN.example, '直径约为 4 cm', 'SCOPE_DESIGN 例子目镜直径');
has(M.SCOPE_DESIGN.material, '瓦楞纸板', 'SCOPE_DESIGN 材料');
has(M.SCOPE_DESIGN.adjust, '改变物镜与目镜间的距离', 'SCOPE_DESIGN 调试');
has(M.SCOPE_DESIGN.keyPoint, 'f物 / f目', 'SCOPE_DESIGN 注意');

has(M.UNIVERSE_EXPLORE.early, '斗柄东指', 'UNIVERSE 北斗');
has(M.UNIVERSE_EXPLORE.galileo, '1609 年', 'UNIVERSE 伽利略年份');
has(M.UNIVERSE_EXPLORE.galileo, '日心说', 'UNIVERSE 日心说');
has(M.UNIVERSE_EXPLORE.galileo, '木星的卫星', 'UNIVERSE 木星');
has(M.UNIVERSE_EXPLORE.galileo, '太阳黑子', 'UNIVERSE 太阳黑子');
has(M.UNIVERSE_EXPLORE.galileo, '环形山', 'UNIVERSE 环形山');
has(M.UNIVERSE_EXPLORE.neptune, '1846 年', 'UNIVERSE 海王星年份');
has(M.UNIVERSE_EXPLORE.neptune, '万有引力定律', 'UNIVERSE 万有引力');
has(M.UNIVERSE_EXPLORE.hubble, '1990 年', 'UNIVERSE 哈勃年份');
has(M.UNIVERSE_EXPLORE.radio, '射电天文望远镜', 'UNIVERSE 射电');
has(M.UNIVERSE_EXPLORE.lamost, '2009 年', 'UNIVERSE 郭守敬年份');
has(M.UNIVERSE_EXPLORE.lamost, '2011 年', 'UNIVERSE 光谱巡天年份');
has(M.UNIVERSE_EXPLORE.lamost, '千万量级', 'UNIVERSE 光谱数');
has(M.UNIVERSE_EXPLORE.fast, '2020 年', 'UNIVERSE 天眼年份');
has(M.UNIVERSE_EXPLORE.fast, '射电天文望远镜', 'UNIVERSE 天眼类型');
has(M.UNIVERSE_EXPLORE.galaxy, '约 10 万年', 'UNIVERSE 银河系穿越时间');
has(M.UNIVERSE_EXPLORE.galaxy, '上千亿个星系', 'UNIVERSE 星系数量');
has(M.UNIVERSE_EXPLORE.solar, '第三条轨道', 'UNIVERSE 地球轨道');
has(M.UNIVERSE_EXPLORE.keyPoint, '支持日心说', 'UNIVERSE 注意');

eq(M.REVIEW_EXERCISES.length, 8, '复习与提高 8 题');
eq(M.REVIEW_EXERCISES.map((x) => x.no).join(','), '1,2,3,4,5,6,7,8', '复习题号');
for (const e of M.REVIEW_EXERCISES) {
  str(e.text, '复习第' + e.no + '题题干');
  str(e.answer, '复习第' + e.no + '题答案');
}
has(M.REVIEW_EXERCISES[0].text, '镜片后面的区域比眼镜周围暗', '复习第 1 题变暗');
has(M.REVIEW_EXERCISES[1].text, '焦距为 10 cm', '复习第 2 题焦距');
has(M.REVIEW_EXERCISES[2].text, '34 cm 刻度', '复习第 3 题 34 cm');
has(M.REVIEW_EXERCISES[2].text, '12 cm < f < 20 cm', '复习第 3 题范围');
has(M.REVIEW_EXERCISES[3].text, '高度为 6 cm 的光源', '复习第 4 题光源高');
has(M.REVIEW_EXERCISES[3].answer, '4 倍焦距', '复习第 4 题答案');
has(M.REVIEW_EXERCISES[4].text, '50 mm', '复习第 5 题 50 mm');
has(M.REVIEW_EXERCISES[5].text, '矫正近视眼', '复习第 6 题矫正');
has(M.REVIEW_EXERCISES[6].text, '一滴水滴', '复习第 7 题水滴');
has(M.REVIEW_EXERCISES[7].text, '科学小短文', '复习第 8 题短文');

// ============ 6. 查询函数 ============
{
  const r = M.layerOf('三层');
  eq(keysOf(r), Q4K, 'layerOf(三层) 返回 Q4 四字段');
  eq(r.对象, '本章三层划分', 'layerOf(三层) 对象');
  has(r.依据, '5.1 独立成层', 'layerOf(三层) 依据 5.1');
  has(r.依据, '5.2 与 5.3 合为一层', 'layerOf(三层) 5.2 与 5.3 合层');
  has(r.依据, '5.4 与 5.5 合为一层', 'layerOf(三层) 5.4 与 5.5 合层');
  has(r.要点, '元件层', 'layerOf(三层) 要点元件层');
  has(r.要点, '成像层', 'layerOf(三层) 要点成像层');
  has(r.要点, '应用层', 'layerOf(三层) 要点应用层');
  has(r.注意, '事实层自拟', 'layerOf(三层) 注意声明自拟');
  has(r.注意, '不单独立层', 'layerOf(三层) 说明 5.2 不单独立层');
  eq(M.layerOf('划分').对象, '本章三层划分', 'layerOf(划分) 同走 Q4');
  eq(M.layerOf('分几层').对象, '本章三层划分', 'layerOf(分几层) 同走 Q4');
  eq(M.layerOf('层怎么分').对象, '本章三层划分', 'layerOf(层怎么分) 同走 Q4');
}
lf('元件层', '元件层', ['透镜本身对光做什么', '会聚作用', '焦距越小会聚作用越强']);
lf('成像层', '成像层', ['像长什么样', 'u>2f 倒立缩小实像', '实像能承接']);
lf('应用层', '应用层', ['真实的光学系统', '视网膜', '放大倍率']);
lf('凸透镜', '元件层', ['透镜本身对光做什么']);
lf('凹透镜', '元件层', ['透镜本身对光做什么']);
lf('透镜', '元件层', ['透镜本身对光做什么']);
lf('焦点', '元件层', ['透镜本身对光做什么']);
lf('焦距', '元件层', ['透镜本身对光做什么']);
lf('光心', '元件层', ['透镜本身对光做什么']);
lf('会聚', '元件层', ['透镜本身对光做什么']);
lf('照相机', '成像层', ['像长什么样']);
lf('投影仪', '成像层', ['像长什么样']);
lf('放大镜', '成像层', ['像长什么样']);
lf('实像', '成像层', ['像长什么样']);
lf('虚像', '成像层', ['像长什么样']);
lf('物距', '成像层', ['像长什么样']);
lf('成像规律', '成像层', ['像长什么样']);
lf('眼睛', '应用层', ['真实的光学系统']);
lf('近视', '应用层', ['真实的光学系统']);
lf('远视', '应用层', ['真实的光学系统']);
lf('眼镜', '应用层', ['真实的光学系统']);
lf('度数', '应用层', ['真实的光学系统']);
lf('望远镜', '应用层', ['真实的光学系统']);
lf('视角', '应用层', ['真实的光学系统']);
{
  const r = M.layerOf('xyz');
  eq(keysOf(r), LFE, 'layerOf 未命中键序列');
  eq(r.层, null, 'layerOf 未命中层为 null');
  has(r.说明, '未匹配到本章任一层', 'layerOf 未命中说明');
}
eq(M.layerOf(''), null, 'layerOf 空串返回 null');
eq(M.layerOf(null), null, 'layerOf null 返回 null');
eq(M.layerOf(undefined), null, 'layerOf undefined 返回 null');
eq(M.layerOf('   '), null, 'layerOf 纯空白返回 null');

q4('lensOf', '中间厚', '凸透镜与凹透镜的形状区别', ['中间厚', '中间薄', '不看材料']);
q4('lensOf', '镜片', '凸透镜与凹透镜的形状区别', ['远视镜片', '近视镜片']);
q4('lensOf', '主光轴', '主光轴', ['通过两个球面球心的直线', '不是真实存在的光线']);
q4('lensOf', '光心', '光心', ['传播方向不变', '可以认为就在透镜的中心']);
q4('lensOf', '会聚', '透镜对光的作用', ['会聚作用', '会聚透镜']);
q4('lensOf', '发散', '透镜对光的作用', ['发散作用', '发散透镜']);
q4('lensOf', '薄透镜', '薄透镜', ['厚度远小于球面的半径', '光心']);
q4('lensOf', '凸透镜', '透镜总述', ['中间厚', '会聚作用']);
q4('lensOf', '透镜', '透镜总述', ['凸透镜和凹透镜两类', '改变光的传播方向']);
qe('lensOf', 'xyz', '未匹配到透镜元件内容');

q4('focusOf', '测焦距', '测量凸透镜的焦距', ['阳光可以看作平行光', '最小最亮的光斑']);
q4('focusOf', '太阳', '测量凸透镜的焦距', ['正对凸透镜']);
q4('focusOf', '两侧', '凸透镜的焦点个数', ['两侧各有一个焦点', '焦距相等']);
q4('focusOf', '会聚作用越强', '焦距与会聚本领的关系', ['焦距越小', '同种材料']);
q4('focusOf', '偏折得更显著', '焦距与会聚本领的关系', ['焦距越小']);
q4('focusOf', '焦点', '焦点与焦距', ['跟主光轴平行的光', '焦点到凸透镜光心的距离']);
q4('focusOf', '焦距', '焦点与焦距', ['焦点用 F 表示', '焦距用 f 表示']);
q4('focusOf', '平行光', '焦点与焦距', ['会聚在主光轴上的一点']);
qe('focusOf', 'xyz', '未匹配到焦点焦距内容');

q4('imageOf', '照相机', '照相机', ['相当于一个凸透镜', '缩小、倒立的']);
q4('imageOf', '胶片', '照相机', ['胶片上会聚成一点']);
q4('imageOf', '投影仪', '投影仪', ['放大、倒立的', '不参与成像']);
q4('imageOf', '天花板', '投影仪', ['会聚在天花板上']);
q4('imageOf', '放大镜', '放大镜', ['放大、正立的', '焦点以内']);
q4('imageOf', '实像', '实像与虚像', ['光屏放在像的位置', '分居凸透镜两侧']);
q4('imageOf', '虚像', '实像与虚像', ['承接不到', '同侧']);
q4('imageOf', '光屏', '实像与虚像', ['能够承接到']);
qe('imageOf', 'xyz', '未匹配到成像内容');

q4('ruleOf', '二倍焦距', '二倍焦距分大小', ['缩小的实像', '等大的实像']);
q4('ruleOf', '分大小', '二倍焦距分大小', ['放大与缩小的分界点']);
q4('ruleOf', '一倍焦距', '一倍焦距分虚实', ['成实像', '成虚像']);
q4('ruleOf', '不成像', '一倍焦距分虚实', ['出射光是平行光']);
q4('ruleOf', '物近像远', '物近像远像变大', ['像距变大', '像也变大']);
q4('ruleOf', '凹透镜', '凹透镜成像', ['缩小、正立的虚像', '任何位置']);
q4('ruleOf', '规律', '凸透镜成像的四段规律', ['倒立、缩小的实像', '正立、放大的虚像']);
q4('ruleOf', '物距', '凸透镜成像的四段规律', ['焦距的倍数比较']);
qe('ruleOf', 'xyz', '未匹配到成像规律内容');

q4('eyeOf', '睫状体', '眼睛的调节', ['晶状体比较薄', '晶状体变厚']);
q4('eyeOf', '调焦', '眼睛的调节', ['折光变强', '像距']);
q4('eyeOf', '近点', '近点', ['大约 10 cm', '更近']);
q4('eyeOf', '远点', '远点', ['无限远处', '会变近']);
q4('eyeOf', '明视距离', '明视距离', ['25 cm', '不疲劳']);
q4('eyeOf', '眼睛', '眼睛的成像', ['晶状体和角膜', '视网膜']);
q4('eyeOf', '视网膜', '眼睛的成像', ['感光细胞', '视神经']);
qe('eyeOf', 'xyz', '未匹配到眼睛内容');

q4('correctOf', '近视', '近视眼及矫正', ['晶状体太厚', '凹透镜']);
q4('correctOf', '远视', '远视眼及矫正', ['晶状体太薄', '凸透镜']);
q4('correctOf', '老花', '远视眼及矫正', ['凸透镜', '正数']);
q4('correctOf', '配镜', '配镜与戴镜的判据', ['看清远处物体', '看不清的是远处还是近处']);
q4('correctOf', '摘下', '配镜与戴镜的判据', ['远视眼']);
qe('correctOf', 'xyz', '未匹配到视力矫正内容');

q4('scopeOf', '物镜', '物镜与目镜的分工', ['在焦点附近成实像', '靠近被观测物体']);
q4('scopeOf', '目镜', '物镜与目镜的分工', ['相当于一个放大镜']);
q4('scopeOf', '视角', '视角', ['物体到眼睛的距离', '视角就可以变得很大']);
q4('scopeOf', '倍率', '望远镜的放大倍率', ['物镜的焦距与目镜的焦距之比', '2~3 倍']);
q4('scopeOf', '直径', '物镜目镜的选择', ['焦距较长、直径较大', '进光多']);
q4('scopeOf', '镜筒', '镜筒与两镜距离', ['设计成两段', '焦距之和']);
q4('scopeOf', '望远镜', '望远镜的基本原理', ['两组凸透镜', '放大镜']);
qe('scopeOf', 'xyz', '未匹配到望远镜内容');

q4('historyOf', '伽利略', '伽利略与望远镜', ['1609 年', '日心说']);
q4('historyOf', '海王星', '海王星的发现', ['1846 年', '万有引力定律']);
q4('historyOf', '哈勃', '哈勃空间望远镜', ['1990 年', '送入太空']);
q4('historyOf', '天眼', '中国的大型天文望远镜', ['2020 年', '射电天文望远镜']);
q4('historyOf', '郭守敬', '中国的大型天文望远镜', ['2009 年', '光谱巡天']);
q4('historyOf', '银河系', '望远镜视野中的宇宙', ['约 10 万年的时间', '上千亿个星系']);
q4('historyOf', '行星', '望远镜视野中的宇宙', ['第三条轨道']);
qe('historyOf', 'xyz', '未匹配到天文探索内容');

q4('formulaOf', '焦度', '透镜焦度', ['焦距的倒数', 'Φ = 1/f']);
q4('formulaOf', '折光本领', '透镜焦度', ['焦距越短折光本领越大']);
q4('formulaOf', '度数', '眼镜度数', ['透镜焦度乘 100', '正数']);
q4('formulaOf', '正负', '眼镜度数', ['凸透镜', '凹透镜']);
q4('formulaOf', '倍率', '望远镜放大倍率', ['物镜的焦距与目镜的焦距之比']);
q4('formulaOf', '像高', '像高与物高的比较', ['像高大于物高就是放大']);
q4('formulaOf', '由数据求焦距', '由数据判断焦距', ['二倍焦距', '物距的一半']);
qe('formulaOf', 'xyz', '未匹配到公式内容');

q4('experimentOf', '模型照相机', '模型照相机', ['5~10 cm', '半透明薄膜']);
q4('experimentOf', '纸筒', '模型照相机', ['前后滑动']);
q4('experimentOf', '测焦距', '用阳光测凸透镜的焦距', ['最小最亮的光斑', '光心的距离']);
q4('experimentOf', '发光二极管', '探究凸透镜成像的规律', ['白色硬纸板', '中心高度相同']);
q4('experimentOf', '光屏', '探究凸透镜成像的规律', ['物距和像距']);
q4('experimentOf', '水滴', '水透镜', ['相当于一个凸透镜']);
q4('experimentOf', '实验', '本章的主要实验', ['三个实验', '焦距作参照']);
qe('experimentOf', 'xyz', '未匹配到实验内容');

q4('exerciseOf', '5.1', '5.1 练习与应用', ['6 题', '冰透镜取火']);
q4('exerciseOf', '5.2', '5.2 练习与应用', ['5 题', '照相机与投影仪']);
q4('exerciseOf', '5.3', '5.3 练习与应用', ['7 题', 'f = 10 cm']);
q4('exerciseOf', '5.4', '5.4 练习与应用', ['4 题', '模拟远视眼']);
q4('exerciseOf', '复习与提高', '复习与提高', ['8 题', '34 cm 刻度']);
q4('exerciseOf', '题', '本章习题分布', ['5.1 六题', '复习与提高八题']);
qe('exerciseOf', 'xyz', '未匹配到习题');

const TERM_CASES = [
  ['凸透镜', '凸透镜'], ['凹透镜', '凹透镜'], ['薄透镜', '薄透镜'], ['主光轴', '主光轴'], ['光心', '光心'],
  ['焦点', '焦点'], ['焦距', '焦距'], ['会聚作用', '会聚作用'], ['发散作用', '发散作用'],
  ['物距', '物距'], ['像距', '像距'], ['实像', '实像'], ['虚像', '虚像'],
  ['放大镜', '放大镜'], ['照相机', '照相机'], ['投影仪', '投影仪'], ['视角', '视角'],
  ['远点', '远点'], ['近点', '近点'], ['明视距离', '明视距离'],
  ['近视眼', '近视眼'], ['远视眼', '远视眼'], ['透镜焦度', '透镜焦度'], ['眼镜度数', '眼镜度数'], ['望远镜', '望远镜'],
];
eq(TERM_CASES.length, 25, 'termOf 用例 25 条');
eq(M.TERM_LIST.length, 25, 'TERM_LIST 25 条');
for (const [q, t] of TERM_CASES) {
  const r = M.termOf(q);
  if (r === null) { ok(false, 'termOf(' + q + ') 返回 null'); continue; }
  eq(keysOf(r), TK, 'termOf(' + q + ') 键序列');
  eq(r.术语, t, 'termOf(' + q + ') 术语');
  str(r.定义, 'termOf(' + q + ') 定义非空');
  str(r.要点, 'termOf(' + q + ') 要点非空');
  str(r.注意, 'termOf(' + q + ') 注意非空');
}
has(M.termOf('凸透镜').注意, '会聚透镜', 'termOf(凸透镜) 注意');
has(M.termOf('凹透镜').注意, '发散透镜', 'termOf(凹透镜) 注意');
has(M.termOf('薄透镜').注意, '光心看作就在透镜中心', 'termOf(薄透镜) 注意');
has(M.termOf('主光轴').注意, '不是光线', 'termOf(主光轴) 注意');
has(M.termOf('光心').注意, '其他光都会偏折', 'termOf(光心) 注意');
has(M.termOf('焦点').注意, '虚焦点', 'termOf(焦点) 注意');
has(M.termOf('焦距').注意, '焦距越小', 'termOf(焦距) 注意');
has(M.termOf('会聚作用').注意, '只是让光线更靠拢主光轴', 'termOf(会聚作用) 注意');
has(M.termOf('发散作用').注意, '更远离主光轴', 'termOf(发散作用) 注意');
has(M.termOf('物距').注意, '倍数关系', 'termOf(物距) 注意');
has(M.termOf('像距').注意, '虚像的像距', 'termOf(像距) 注意');
has(M.termOf('实像').注意, '实像一定倒立', 'termOf(实像) 注意');
has(M.termOf('虚像').注意, '没有缩小的虚像', 'termOf(虚像) 注意');
has(M.termOf('放大镜').注意, '不能超过焦距', 'termOf(放大镜) 注意');
has(M.termOf('照相机').注意, '转成正立', 'termOf(照相机) 注意');
has(M.termOf('投影仪').注意, '不参与成像', 'termOf(投影仪) 注意');
has(M.termOf('视角').注意, '不是把物体真的变大', 'termOf(视角) 注意');
has(M.termOf('远点').注意, '看不清远处', 'termOf(远点) 注意');
has(M.termOf('近点').注意, '远视眼近点更远', 'termOf(近点) 注意');
has(M.termOf('明视距离').注意, '减轻眼睛疲劳', 'termOf(明视距离) 注意');
has(M.termOf('近视眼').注意, '度数是负数', 'termOf(近视眼) 注意');
has(M.termOf('远视眼').注意, '度数是正数', 'termOf(远视眼) 注意');
has(M.termOf('透镜焦度').注意, '折光本领越强', 'termOf(透镜焦度) 注意');
has(M.termOf('眼镜度数').注意, 'f 以米为单位', 'termOf(眼镜度数) 注意');
has(M.termOf('望远镜').注意, '直径大', 'termOf(望远镜) 注意');
{
  const r = M.termOf('xyz');
  eq(keysOf(r), TE, 'termOf 未命中键序列');
  eq(r.术语, null, 'termOf 未命中术语为 null');
  has(r.说明, '未匹配到本章术语', 'termOf 未命中说明');
}
eq(M.termOf(''), null, 'termOf 空串返回 null');
eq(M.termOf(null), null, 'termOf null 返回 null');
eq(M.termOf('   '), null, 'termOf 纯空白返回 null');

const NUM_CASES = [
  ['模型照相机用的凸透镜焦距', '5~10 cm'],
  ['甲凸透镜的焦距', '2 cm'],
  ['乙凸透镜的焦距', '3 cm'],
  ['探究成像规律实验的光源高度', '3.0 cm'],
  ['探究成像规律实验的起始物距', '4.0 cm'],
  ['探究成像规律实验物距的增加量', '2.0 cm'],
  ['表 5.3-1 判断出的焦距', '10 cm'],
  ['表 5.3-1 中 u = 12.0 cm 时的像距', '60.4 cm'],
  ['表 5.3-1 中 u = 12.0 cm 时的像高', '15.1 cm'],
  ['表 5.3-1 中 u = 20.0 cm 时的像距', '20.0 cm'],
  ['表 5.3-1 中 u = 20.0 cm 时的像高', '3.0 cm'],
  ['表 5.3-1 中 u = 28.0 cm 时的像距', '15.7 cm'],
  ['表 5.3-1 中 u = 28.0 cm 时的像高', '1.7 cm'],
  ['表 5.3-1 中物距的取值个数', '13 个'],
  ['表 5.3-1 中像距的取值个数', '9 个'],
  ['透镜甲的焦距（5.3 练习第 4 题）', '20 cm'],
  ['透镜乙的焦距（5.3 练习第 4 题）', '10 cm'],
  ['正常眼睛的近点', '大约 10 cm'],
  ['正常眼睛的明视距离', '大约 25 cm'],
  ['正常眼睛的远点', '无限远处'],
  ['100 度远视镜片的焦度', '1 m⁻¹'],
  ['100 度远视镜片的焦距', '1 m'],
  ['+300 度镜片的焦度', '3 m⁻¹'],
  ['-200 度镜片的焦度', '-2 m⁻¹'],
  ['自制望远镜的放大倍率', '2~3 倍'],
  ['自制望远镜物镜的焦距', '约 20 cm'],
  ['自制望远镜物镜的直径', '约 5 cm'],
  ['自制望远镜目镜的焦距', '约 10 cm'],
  ['自制望远镜目镜的直径', '约 4 cm'],
  ['自制望远镜的放大倍率（按例子算）', '2 倍'],
  ['看最远处时两透镜间的距离', '约等于两焦距之和'],
  ['伽利略用望远镜观察天体的年份', '1609 年'],
  ['发现海王星的年份', '1846 年'],
  ['哈勃空间望远镜送入太空的年份', '1990 年'],
  ['郭守敬望远镜建成的年份', '2009 年'],
  ['中国天眼正式开放运行的年份', '2020 年'],
  ['光穿越银河系所需时间', '约 10 万年'],
  ['宇宙中星系的数量', '上千亿个'],
  ['地球在太阳系中的轨道序号', '第三条'],
  ['本章的节数', '5 节'],
  ['5.1 练习与应用的题数', '6 题'],
  ['5.2 练习与应用的题数', '5 题'],
  ['5.3 练习与应用的题数', '7 题'],
  ['5.4 练习与应用的题数', '4 题'],
  ['复习与提高的题数', '8 题'],
  ['凸透镜成像规律的分段数', '4 段'],
  ['凸透镜成虚像的种类数', '1 种'],
  ['望远镜目镜与物镜的透镜数', '2 组'],
];
eq(NUM_CASES.length, 48, 'numberOf 用例 48 条');
eq(M.NUM_LIST.length, 48, 'NUM_LIST 48 条');
for (const [q, v] of NUM_CASES) {
  const r = M.numberOf(q);
  if (r === null) { ok(false, 'numberOf(' + q + ') 返回 null'); continue; }
  eq(keysOf(r), NMK, 'numberOf(' + q + ') 键序列');
  eq(r.数值, v, 'numberOf(' + q + ') 数值');
  str(r.含义, 'numberOf(' + q + ') 含义非空');
  str(r.注意, 'numberOf(' + q + ') 注意非空');
}
// 数字互吃防护
eq(M.numberOf('5.1 练习与应用的题数').数值, '6 题', 'numberOf 5.1 的 6 题独立');
eq(M.numberOf('5.2 练习与应用的题数').数值, '5 题', 'numberOf 5.2 的 5 题独立');
eq(M.numberOf('5.3 练习与应用的题数').数值, '7 题', 'numberOf 5.3 的 7 题独立');
eq(M.numberOf('5.4 练习与应用的题数').数值, '4 题', 'numberOf 5.4 的 4 题独立');
eq(M.numberOf('复习与提高的题数').数值, '8 题', 'numberOf 8 题独立');
eq(M.numberOf('甲凸透镜的焦距').数值, '2 cm', 'numberOf 2 cm 独立');
eq(M.numberOf('乙凸透镜的焦距').数值, '3 cm', 'numberOf 3 cm 独立');
eq(M.numberOf('表 5.3-1 中 u = 20.0 cm 时的像距').数值, '20.0 cm', 'numberOf 20.0 cm 独立');
eq(M.numberOf('表 5.3-1 中 u = 20.0 cm 时的像高').数值, '3.0 cm', 'numberOf 3.0 cm 独立');
eq(M.numberOf('自制望远镜物镜的焦距').数值, '约 20 cm', 'numberOf 约 20 cm 独立');
eq(M.numberOf('自制望远镜目镜的焦距').数值, '约 10 cm', 'numberOf 约 10 cm 独立');
eq(M.numberOf('自制望远镜物镜的直径').数值, '约 5 cm', 'numberOf 约 5 cm 独立');
eq(M.numberOf('自制望远镜目镜的直径').数值, '约 4 cm', 'numberOf 约 4 cm 独立');
eq(M.numberOf('+300 度镜片的焦度').数值, '3 m⁻¹', 'numberOf 3 m⁻¹ 独立');
eq(M.numberOf('-200 度镜片的焦度').数值, '-2 m⁻¹', 'numberOf -2 m⁻¹ 独立');
eq(M.numberOf('透镜甲的焦距（5.3 练习第 4 题）').数值, '20 cm', 'numberOf 20 cm 独立');
eq(M.numberOf('透镜乙的焦距（5.3 练习第 4 题）').数值, '10 cm', 'numberOf 10 cm 独立');
eq(M.numberOf('正常眼睛的近点').数值, '大约 10 cm', 'numberOf 大约 10 cm 独立');
eq(M.numberOf('正常眼睛的明视距离').数值, '大约 25 cm', 'numberOf 大约 25 cm 独立');
// 数值反查
eq(M.numberOf('1609 年').对象, '伽利略用望远镜观察天体的年份', 'numberOf 由 1609 反查');
eq(M.numberOf('2020 年').对象, '中国天眼正式开放运行的年份', 'numberOf 由 2020 反查');
{
  const r = M.numberOf('xyz');
  eq(keysOf(r), NME, 'numberOf 未命中键序列');
  eq(r.对象, null, 'numberOf 未命中对象为 null');
  has(r.说明, '未匹配到本章数值', 'numberOf 未命中说明');
}
eq(M.numberOf(''), null, 'numberOf 空串返回 null');
eq(M.numberOf(null), null, 'numberOf null 返回 null');
eq(M.numberOf('   '), null, 'numberOf 纯空白返回 null');
eq(M.trapOf(''), null, 'trapOf 空串返回 null');
eq(M.trapOf(null), null, 'trapOf null 返回 null');
eq(M.trapOf('   '), null, 'trapOf 纯空白返回 null');
eq(M.trapOf('xyz'), null, 'trapOf 未匹配返回 null');

// ============ 7. TRAPS 100 条全量校验 ============
{
  const T = M.TRAPS;
  eq(T.length, 100, 'TRAPS 总数 100');
  eq(M.TRAPS_ELEMENT.length, 34, 'TRAPS_ELEMENT 34 条');
  eq(M.TRAPS_IMAGING.length, 33, 'TRAPS_IMAGING 33 条');
  eq(M.TRAPS_APPLY.length, 33, 'TRAPS_APPLY 33 条');
  eq(T.filter((t) => t.a === '对').length, 70, 'TRAPS 判对 70 条');
  eq(T.filter((t) => t.a === '错').length, 30, 'TRAPS 判错 30 条');
  eq(M.TRAPS_ELEMENT.filter((t) => t.a === '对').length, 24, 'ELEMENT 判对 24 条');
  eq(M.TRAPS_IMAGING.filter((t) => t.a === '对').length, 23, 'IMAGING 判对 23 条');
  eq(M.TRAPS_APPLY.filter((t) => t.a === '对').length, 23, 'APPLY 判对 23 条');
  eq(T.filter((t) => t.why.length < 6).length, 0, 'TRAPS why 全部 ≥6 字符');
  eq(T.filter((t) => t.q.includes(String.fromCharCode(39))).length, 0, 'TRAPS 题干无单引号');
  eq(T.filter((t) => t.why.includes(String.fromCharCode(39))).length, 0, 'TRAPS why 无单引号');
  eq(T.filter((t) => t.q.includes(String.fromCharCode(92))).length, 0, 'TRAPS 题干无反斜杠');
  eq(T.filter((t) => t.why.includes(String.fromCharCode(92))).length, 0, 'TRAPS why 无反斜杠');
  eq(T.filter((t) => t.a !== '对' && t.a !== '错').length, 0, 'TRAPS a 只取对或错');
  eq(T.filter((t) => t.ok !== (t.a === '对')).length, 0, 'TRAPS ok 与 a 一致');
  eq(T.filter((t) => keysOf(t) !== 'q,a,why,ok').length, 0, 'TRAPS 字段集合固定为 q,a,why,ok');
  eq(T.filter((t) => typeof t.q !== 'string' || !t.q.trim()).length, 0, 'TRAPS 题干非空');

  const seen = new Set();
  let dup = 0;
  for (const t of T) {
    const k = NQ(t.q);
    if (seen.has(k)) dup++;
    seen.add(k);
  }
  eq(dup, 0, 'TRAPS 题干去空白后全局唯一');

  for (const t of T) {
    const label = t.q.slice(0, 18);
    const r = M.trapOf(t.q);
    ok(r !== null, 'TRAPS 可被 trapOf 自命中：' + label);
    ok(r !== null && NQ(r.q) === NQ(t.q), 'TRAPS 自命中题干一致：' + label);
    ok(r !== null && r.a === t.a, 'TRAPS 自命中判定一致：' + label);
    ok(r !== null && r.why === t.why, 'TRAPS 自命中 why 一致：' + label);
  }

  {
    const first = T[0];
    eq(NQ(M.trapOf(first.q).q), NQ(first.q), 'trapOf 一级精确匹配');
    const sub = NQ(first.q).slice(0, 6);
    ok(M.trapOf(sub) !== null, 'trapOf 二级题干包含子串命中');
  }
}

for (const [name, group] of [['TRAPS_ELEMENT', M.TRAPS_ELEMENT], ['TRAPS_IMAGING', M.TRAPS_IMAGING], ['TRAPS_APPLY', M.TRAPS_APPLY]]) {
  eq(group.filter((t) => t.why.length < 6).length, 0, name + ' why 全部 ≥6 字符');
  eq(group.filter((t) => t.ok !== (t.a === '对')).length, 0, name + ' ok 与 a 一致');
  const sn = new Set();
  let d = 0;
  for (const t of group) { const k = NQ(t.q); if (sn.has(k)) d++; sn.add(k); }
  eq(d, 0, name + ' 组内题干唯一');
}

// ============ 8. 汇总 ============
const total = pass + fails.length;
console.log('八上第五章 透镜及其应用 测试层：' + pass + ' / ' + total + ' 通过');
if (fails.length) {
  console.log('失败 ' + fails.length + ' 条：');
  for (const f of fails) console.log('  ✗ ' + f);
  process.exit(1);
} else {
  console.log('全部通过 ✔');
}
