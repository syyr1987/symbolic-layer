/**
 * phys_8a_u4_test.mjs —— 八上第四章「光现象」测试层
 *
 * 八板块：
 *   0. 导出清单与函数类型
 *   1. 章扉页与骨架
 *   2. 4.1 光的直线传播
 *   3. 4.2 光的反射
 *   4. 4.3 平面镜成像
 *   5. 4.4 / 4.5 / 复习与提高
 *   6. 查询函数（15 个）
 *   7. TRAPS 100 条全量校验
 *   8. 汇总
 *
 * 断言关键词一律取自事实层实际字段，不凭语义联想（陷阱 101）。
 */

import * as M from './phys_8a_u4.mjs';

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

// ============ 0. 导出清单与函数类型 ============
{
  const fns = [
    'layerOf', 'sourceOf', 'propagateOf', 'reflectOf', 'mirrorOf', 'refractOf',
    'colorOf', 'invisibleOf', 'ruleOf', 'formulaOf', 'experimentOf',
    'exerciseOf', 'termOf', 'numberOf', 'trapOf',
  ];
  for (const f of fns) eq(typeof M[f], 'function', `导出函数 ${f}`);
  eq(fns.length, 15, '函数总数 15');

  const fields = ['Q4F', 'LFF', 'TF', 'NMF'];
  for (const k of fields) arr(M[k], `字段常量 ${k}`);
  eq(M.Q4F.join(','), '对象,依据,要点,注意', 'Q4F 四字段');
  eq(M.LFF.join(','), '层,核心问题,判据,边界', 'LFF 四字段');
  eq(M.TF.join(','), '术语,定义,要点,注意', 'TF 四字段');
  eq(M.NMF.join(','), '对象,数值,含义,注意', 'NMF 四字段');

  arr(M.TERM_LIST, 'TERM_LIST 非空');
  arr(M.NUM_LIST, 'NUM_LIST 非空');
  eq(M.TERM_LIST.length, 25, 'TERM_LIST 25 条');
  eq(M.NUM_LIST.length, 37, 'NUM_LIST 37 条');
  eq(M.TERM_LIST[0].术语, '光源', 'TERM_LIST 首条是光源');
  eq(M.NUM_LIST[0].对象, '真空中光 1 s 传播的距离', 'NUM_LIST 首条是真空中光 1 s 传播的距离');

  const consts = [
    'UNIT_OPENING', 'S1_INTRO', 'LIGHT_SOURCE', 'STRAIGHT_LINE', 'RAY', 'SMALL_HOLE',
    'LIGHT_SPEED', 'LIGHT_YEAR', 'S1_EXERCISES', 'S2_INTRO', 'REFLECTION_LAW',
    'REFLECT_EXPERIMENT', 'REVERSIBILITY', 'MIRROR_DIFFUSE', 'LIGHT_POLLUTION',
    'S2_EXERCISES', 'S3_INTRO', 'MIRROR_IMAGE_EXPERIMENT', 'MIRROR_IMAGE_FEATURE',
    'VIRTUAL_IMAGE', 'MIRROR_APPLICATION', 'CONCAVE_CONVEX', 'S3_EXERCISES',
    'S4_INTRO', 'REFRACTION', 'REFRACTION_LAW', 'REFRACTION_LIFE', 'MIRAGE',
    'S4_EXERCISES', 'S5_INTRO', 'DISPERSION', 'COLOR_MIX', 'INFRARED', 'ULTRAVIOLET',
    'S5_EXERCISES', 'UNIT_SKELETON', 'CONCEPT_MAP', 'REVIEW_EXERCISES',
  ];
  eq(consts.length, 38, '内容常量 38 个');
  for (const k of consts) ok(M[k] !== undefined && M[k] !== null, `导出常量 ${k}`);

  eq(Object.keys(M).length, 63, '导出总数 63（48 常量 + 15 函数）');
}

// ============ 1. 章扉页与骨架 ============
{
  const o = M.UNIT_OPENING;
  eq(o.book, '八年级上册', 'UNIT_OPENING 册');
  eq(o.chapter, '第四章', 'UNIT_OPENING 章');
  eq(o.title, '光现象', 'UNIT_OPENING 标题');
  has(o.intro.hook, '彩虹', 'UNIT_OPENING 引入含彩虹');
  has(o.intro.hook, '女娲', 'UNIT_OPENING 引入含女娲');
  has(o.intro.question, '绚丽多彩', 'UNIT_OPENING 问题');
  eq(o.page_start, 87, 'UNIT_OPENING 起始页 87');
  eq(o.page_end, 112, 'UNIT_OPENING 结束页 112');
  eq(o.sections.length, 5, 'UNIT_OPENING 五节');
  eq(o.sections[0].no, '4.1', '第一节编号');
  eq(o.sections[0].name, '光的直线传播', '第一节名');
  eq(o.sections[0].page, 87, '第一节页码');
  eq(o.sections[1].no, '4.2', '第二节编号');
  eq(o.sections[1].name, '光的反射', '第二节名');
  eq(o.sections[1].page, 93, '第二节页码');
  eq(o.sections[2].no, '4.3', '第三节编号');
  eq(o.sections[2].name, '平面镜成像', '第三节名');
  eq(o.sections[2].page, 97, '第三节页码');
  eq(o.sections[3].no, '4.4', '第四节编号');
  eq(o.sections[3].name, '光的折射', '第四节名');
  eq(o.sections[3].page, 103, '第四节页码');
  eq(o.sections[4].no, '4.5', '第五节编号');
  eq(o.sections[4].name, '光的色散', '第五节名');
  eq(o.sections[4].page, 107, '第五节页码');
}
{
  const s = M.UNIT_SKELETON;
  has(s.chain, '光怎么走', 'UNIT_SKELETON 链条起点');
  has(s.chain, '碰到界面怎么折回来', 'UNIT_SKELETON 链条第二环');
  has(s.chain, '看到什么像', 'UNIT_SKELETON 链条第三环');
  has(s.chain, '穿过界面怎么拐', 'UNIT_SKELETON 链条第四环');
  has(s.chain, '光本身由什么组成', 'UNIT_SKELETON 链条终点');
  eq(s.sections.length, 5, 'UNIT_SKELETON 五节');
  eq(s.sections[0].layer, '传播层', '4.1 归传播层');
  eq(s.sections[1].layer, '反射层', '4.2 归反射层');
  eq(s.sections[2].layer, '反射层', '4.3 归反射层');
  eq(s.sections[3].layer, '折射层', '4.4 归折射层');
  eq(s.sections[4].layer, '折射层', '4.5 归折射层');
  has(s.sections[0].core, '同种均匀介质', '4.1 核心');
  has(s.sections[1].core, '三线共面', '4.2 核心');
  has(s.sections[2].core, '虚像', '4.3 核心');
  has(s.sections[3].core, '折射角小于入射角', '4.4 核心');
  has(s.sections[4].core, '三原色', '4.5 核心');
  has(s.singleCriterion, '光每走一步只问三件事', '单一判据三件事');
  has(s.singleCriterion, '什么介质里走', '单一判据第一问');
  has(s.singleCriterion, '有没有碰到界面', '单一判据第二问');
  has(s.singleCriterion, '角度关系', '单一判据第三问');
  has(s.note, '未设', 'UNIT_SKELETON 记录无章后小结');
  has(s.note, '复习与提高', 'UNIT_SKELETON 提到复习与提高');
}
{
  const c = M.CONCEPT_MAP;
  eq(c.center, '光现象', 'CONCEPT_MAP 中心');
  eq(c.branches.length, 5, 'CONCEPT_MAP 五个分支');
  const names = c.branches.map((b) => b.name).join(',');
  eq(names, '光的传播,光的反射,平面镜成像,光的折射,光的色散', 'CONCEPT_MAP 分支名顺序');
  for (const b of c.branches) arr(b.children, `CONCEPT_MAP 分支 ${b.name} 子项`);
  has(c.branches[0].children.join('|'), '光源', 'CONCEPT_MAP 传播分支含光源');
  has(c.branches[0].children.join('|'), '光年是长度单位', 'CONCEPT_MAP 传播分支含光年');
  has(c.branches[1].children.join('|'), '光路可逆', 'CONCEPT_MAP 反射分支含光路可逆');
  has(c.branches[2].children.join('|'), '像距等于物距', 'CONCEPT_MAP 平面镜分支含像距');
  has(c.branches[3].children.join('|'), '海市蜃楼', 'CONCEPT_MAP 折射分支含海市蜃楼');
  has(c.branches[4].children.join('|'), '紫光偏折最大', 'CONCEPT_MAP 色散分支含紫光');
}

// ============ 2. 4.1 光的直线传播 ============
{
  eq(M.S1_INTRO.no, '4.1', 'S1_INTRO 编号');
  eq(M.S1_INTRO.title, '光的直线传播', 'S1_INTRO 标题');
  has(M.S1_INTRO.question, '哪些物体能发光', 'S1_INTRO 问题');
  has(M.S1_INTRO.moral, '带来了光明', 'S1_INTRO 小结');
}
{
  const x = M.LIGHT_SOURCE;
  has(x.define, '能够发光的物体都是光源', 'LIGHT_SOURCE 定义');
  has(x.stars, '恒星都能发光', 'LIGHT_SOURCE 恒星');
  has(x.animals, '萤火虫', 'LIGHT_SOURCE 萤火虫');
  has(x.animals, '水母', 'LIGHT_SOURCE 水母');
  has(x.animals, '灯笼鱼', 'LIGHT_SOURCE 灯笼鱼');
  has(x.artificial, '发光二极管', 'LIGHT_SOURCE 人造光源');
  has(x.task, '人造光源', 'LIGHT_SOURCE 任务');
}
{
  const x = M.STRAIGHT_LINE;
  has(x.phenomenon, '透过树丛的光束是直的', 'STRAIGHT_LINE 现象');
  has(x.phenomenon, '汽车前灯', 'STRAIGHT_LINE 汽车前灯');
  has(x.phenomenon, '电影放映机', 'STRAIGHT_LINE 放映机');
  has(x.experiment, '玻璃水槽', 'STRAIGHT_LINE 实验水槽');
  has(x.experiment, '牛奶', 'STRAIGHT_LINE 实验滴牛奶');
  has(x.result, '水、玻璃中也是沿直线传播', 'STRAIGHT_LINE 结果');
  has(x.conclusion, '同种均匀介质中沿直线传播', 'STRAIGHT_LINE 结论');
  has(x.application, '激光束引导掘进机', 'STRAIGHT_LINE 应用');
}
{
  const x = M.RAY;
  has(x.define, '带有箭头的直线', 'RAY 定义');
  has(x.define, '径迹和方向', 'RAY 定义含径迹方向');
  has(x.note, '不是真实存在', 'RAY 注意模型非实物');
}
{
  const x = M.SMALL_HOLE;
  has(x.procedure, '空罐', 'SMALL_HOLE 器材空罐');
  has(x.procedure, '半透明', 'SMALL_HOLE 半透明塑料膜');
  has(x.question, '不同位置发出的光', 'SMALL_HOLE 追问');
  has(x.principle, '沿直线传播', 'SMALL_HOLE 原理');
  has(x.principle, '倒立的实像', 'SMALL_HOLE 倒立实像');
  has(x.feature, '距离越远像越大', 'SMALL_HOLE 像的大小规律');
}
{
  const x = M.LIGHT_SPEED;
  has(x.phenomenon, '先看见闪电', 'LIGHT_SPEED 先见闪电');
  has(x.vacuum, '真空中传播', 'LIGHT_SPEED 真空传播');
  has(x.vacuum, '299 792 458', 'LIGHT_SPEED 精确米数');
  has(x.symbol, 'c', 'LIGHT_SPEED 符号 c');
  has(x.symbol, '2.997 924 58', 'LIGHT_SPEED 精确值');
  has(x.approximate, '3×10⁸', 'LIGHT_SPEED 近似值');
  has(x.approximate, '3×10⁵ km/s', 'LIGHT_SPEED 千米每秒');
  has(x.inAir, '非常接近 c', 'LIGHT_SPEED 空气中接近 c');
  has(x.inMedium, '约为 c', 'LIGHT_SPEED 介质中约为 c');
  has(x.caveat, 'OCR', 'LIGHT_SPEED 记录 OCR 残缺');
  has(x.caveat, '3/4', 'LIGHT_SPEED caveat 记原文分数');
  has(x.caveat, '不凭记忆补', 'LIGHT_SPEED caveat 声明不补');
}
{
  const x = M.LIGHT_YEAR;
  has(x.define, '光在真空中传播 1 年', 'LIGHT_YEAR 定义');
  has(x.note, '长度单位', 'LIGHT_YEAR 注意长度单位');
  has(x.note, '不是时间单位', 'LIGHT_YEAR 明确不是时间');
  has(x.cowherd, '16 年', 'LIGHT_YEAR 牛郎织女 16 年');
  has(x.cowherd, '16 光年', 'LIGHT_YEAR 牛郎织女 16 光年');
  has(x.proxima, '4.2 光年', 'LIGHT_YEAR 比邻星 4.2 光年');
  has(x.galaxy, '1 000 亿', 'LIGHT_YEAR 银河系恒星数');
  has(x.lmc, '16 万光年', 'LIGHT_YEAR 大麦哲伦云');
  has(x.andromeda, '250 万光年', 'LIGHT_YEAR 仙女星系');
  has(x.moral, '宇宙的使者', 'LIGHT_YEAR 结语');
  has(x.task, '什么物理量的单位', 'LIGHT_YEAR 任务');
}
{
  const e = M.S1_EXERCISES;
  eq(e.length, 5, 'S1_EXERCISES 5 题');
  for (const q of e) {
    ok(typeof q.no === 'number', `S1 第 ${q.no} 题 no 为数字`);
    str(q.text, `S1 第 ${q.no} 题题干`);
    str(q.answer, `S1 第 ${q.no} 题答案`);
  }
  has(e[0].text, '手影', 'S1 第 1 题手影');
  has(e[1].text, '井底之蛙', 'S1 第 2 题井底之蛙');
  has(e[2].text, '应用', 'S1 第 3 题应用');
  has(e[3].text, '8 min', 'S1 第 4 题 8 min');
  has(e[3].text, '500 km/h', 'S1 第 4 题赛车速度');
  has(e[3].answer, '1.44×10⁸ km', 'S1 第 4 题答案距离');
  has(e[4].text, '玻璃、水、空气', 'S1 第 5 题三介质比较');
}

// ============ 3. 4.2 光的反射 ============
{
  eq(M.S2_INTRO.no, '4.2', 'S2_INTRO 编号');
  eq(M.S2_INTRO.title, '光的反射', 'S2_INTRO 标题');
  has(M.S2_INTRO.question, '定日镜', 'S2_INTRO 定日镜');
  has(M.S2_INTRO.question, '1.2 万面', 'S2_INTRO 定日镜数量');
  has(M.S2_INTRO.moral, '反射定律', 'S2_INTRO 小结指向反射定律');
}
{
  const x = M.REFLECTION_LAW;
  has(x.phenomenon, '桌面、水面', 'REFLECTION_LAW 现象');
  has(x.phenomenon, '反射的光进入了我们的眼睛', 'REFLECTION_LAW 看见物体的原因');
  has(x.normal, '垂直于反射面', 'REFLECTION_LAW 法线定义');
  has(x.normal, '入射角', 'REFLECTION_LAW 入射角');
  has(x.normal, '反射角', 'REFLECTION_LAW 反射角');
  has(x.law, '同一平面内', 'REFLECTION_LAW 三线共面');
  has(x.law, '法线两侧', 'REFLECTION_LAW 两线分居');
  has(x.law, '反射角等于入射角', 'REFLECTION_LAW 两角相等');
  eq(x.threePoints.length, 3, 'REFLECTION_LAW 三条内容');
  has(x.threePoints[0], '同一平面内', 'REFLECTION_LAW 第一条');
  has(x.threePoints[1], '法线两侧', 'REFLECTION_LAW 第二条');
  has(x.threePoints[2], '反射角等于入射角', 'REFLECTION_LAW 第三条');
  has(x.application, '定日镜', 'REFLECTION_LAW 应用');
  has(x.keyPoint, '不是与镜面的夹角', 'REFLECTION_LAW 关键点');
  has(x.keyPoint, '60°', 'REFLECTION_LAW 30° 换算 60°');
}
{
  const x = M.REFLECT_EXPERIMENT;
  has(x.idea, '每一束反射光对应着一束入射光', 'REFLECT_EXPERIMENT 思路');
  has(x.device, '平面镜放在水平桌面上', 'REFLECT_EXPERIMENT 器材');
  has(x.device, 'ON 垂直于镜面', 'REFLECT_EXPERIMENT 法线垂直镜面');
  has(x.step1, '量角器', 'REFLECT_EXPERIMENT 量角器');
  has(x.step1, '改变光束入射的角度', 'REFLECT_EXPERIMENT 多次改变角度');
  has(x.step2, '向前折或向后折', 'REFLECT_EXPERIMENT 折纸板');
  has(x.step2Answer, '同一平面内', 'REFLECT_EXPERIMENT 折纸板结论');
  has(x.method, '多次测量', 'REFLECT_EXPERIMENT 方法');
  has(x.safety, '避免激光射入眼睛', 'REFLECT_EXPERIMENT 安全');
}
{
  const x = M.REVERSIBILITY;
  has(x.phenomenon, '逆着反射光的方向', 'REVERSIBILITY 现象');
  has(x.conclusion, '光路可逆', 'REVERSIBILITY 结论');
  has(x.example, '看到了一位同学的眼睛', 'REVERSIBILITY 例子');
}
{
  const x = M.MIRROR_DIFFUSE;
  has(x.mirror, '平整、光滑', 'MIRROR_DIFFUSE 镜面条件');
  has(x.mirror, '平行地反射', 'MIRROR_DIFFUSE 平行反射');
  has(x.diffuse, '凹凸不平', 'MIRROR_DIFFUSE 漫反射条件');
  has(x.diffuse, '四面八方', 'MIRROR_DIFFUSE 四面八方');
  has(x.why, '不同方向看到', 'MIRROR_DIFFUSE 为什么能看见');
  has(x.both, '都遵守光的反射定律', 'MIRROR_DIFFUSE 两者都遵守定律');
  has(x.blackboard, '镜面反射', 'MIRROR_DIFFUSE 黑板反光');
  has(x.blackboard, '磨毛', 'MIRROR_DIFFUSE 磨毛');
}
{
  const x = M.LIGHT_POLLUTION;
  has(x.phenomenon, '玻璃幕墙', 'LIGHT_POLLUTION 玻璃幕墙');
  has(x.phenomenon, '光污染', 'LIGHT_POLLUTION 光污染');
  has(x.cause, '镜面反射', 'LIGHT_POLLUTION 成因镜面反射');
  has(x.cause, '不是漫反射', 'LIGHT_POLLUTION 排除漫反射');
  has(x.measure, '减少玻璃幕墙', 'LIGHT_POLLUTION 措施');
}
{
  const e = M.S2_EXERCISES;
  eq(e.length, 5, 'S2_EXERCISES 5 题');
  has(e[0].text, '30°', 'S2 第 1 题 30°');
  has(e[0].answer, '60°', 'S2 第 1 题答案 60°');
  has(e[1].text, '自行车尾灯', 'S2 第 2 题自行车尾灯');
  has(e[2].text, '竖直射入井中', 'S2 第 3 题射入井中');
  has(e[3].text, '迎着月光走', 'S2 第 4 题迎月光');
  has(e[4].text, '激光测距仪', 'S2 第 5 题激光测距');
}

// ============ 4. 4.3 平面镜成像 ============
{
  eq(M.S3_INTRO.no, '4.3', 'S3_INTRO 编号');
  eq(M.S3_INTRO.title, '平面镜成像', 'S3_INTRO 标题');
  has(M.S3_INTRO.question, '国家大剧院', 'S3_INTRO 国家大剧院');
  has(M.S3_INTRO.define, '像（image）', 'S3_INTRO 像的定义');
  has(M.S3_INTRO.define, '倒影', 'S3_INTRO 倒影');
}
{
  const x = M.MIRROR_IMAGE_EXPERIMENT;
  has(x.idea, '玻璃板', 'MIRROR_IMAGE_EXPERIMENT 玻璃板');
  has(x.idea, '外形相同', 'MIRROR_IMAGE_EXPERIMENT 外形相同');
  has(x.idea, '重合', 'MIRROR_IMAGE_EXPERIMENT 重合');
  has(x.whyGlass, '既能反射成像', 'MIRROR_IMAGE_EXPERIMENT 为什么用玻璃');
  has(x.whyGlass, '又能透光', 'MIRROR_IMAGE_EXPERIMENT 透光');
  has(x.procedure, '画一条直线', 'MIRROR_IMAGE_EXPERIMENT 标记镜面位置');
  has(x.repeat, '多做几次', 'MIRROR_IMAGE_EXPERIMENT 多次实验');
  has(x.repeat, '长度不同', 'MIRROR_IMAGE_EXPERIMENT 换长度不同蜡烛');
  has(x.screen, '光屏', 'MIRROR_IMAGE_EXPERIMENT 光屏');
  has(x.screen, '虚像', 'MIRROR_IMAGE_EXPERIMENT 虚像');
  has(x.method, '等效替代', 'MIRROR_IMAGE_EXPERIMENT 等效替代法');
}
{
  const x = M.MIRROR_IMAGE_FEATURE;
  has(x.feature, '虚像', 'MIRROR_IMAGE_FEATURE 虚像');
  has(x.feature, '大小与物体的大小相等', 'MIRROR_IMAGE_FEATURE 等大');
  has(x.feature, '距离相等', 'MIRROR_IMAGE_FEATURE 等距');
  has(x.feature, '连线与镜面垂直', 'MIRROR_IMAGE_FEATURE 垂直');
  has(x.symmetric, '关于镜面对称', 'MIRROR_IMAGE_FEATURE 对称表述');
  eq(x.fourPoints.length, 4, 'MIRROR_IMAGE_FEATURE 四条');
  has(x.fourPoints.join('|'), '像与物大小相等', 'MIRROR_IMAGE_FEATURE 第二条');
  has(x.moveRule, '2 m', 'MIRROR_IMAGE_FEATURE 1 m 得 2 m');
  has(x.moveRule, '3 m', 'MIRROR_IMAGE_FEATURE 后退得 3 m');
  has(x.moveRule, '像的大小不变', 'MIRROR_IMAGE_FEATURE 大小不变');
  has(x.keyPoint, '视角变大', 'MIRROR_IMAGE_FEATURE 视角变大');
}
{
  const x = M.VIRTUAL_IMAGE;
  has(x.principle, '反向延长线', 'VIRTUAL_IMAGE 反向延长线');
  has(x.principle, 'S′', 'VIRTUAL_IMAGE 像点 S′');
  has(x.why, '并非真正来自', 'VIRTUAL_IMAGE 为什么叫虚像');
  has(x.realVirtual, '光屏承接', 'VIRTUAL_IMAGE 实像能用光屏');
  has(x.realVirtual, '虚像由实际光线的反向延长线', 'VIRTUAL_IMAGE 虚像定义');
}
{
  const x = M.MIRROR_APPLICATION;
  has(x.history, '磨光的铜面', 'MIRROR_APPLICATION 铜面镜');
  has(x.modern, '各行各业', 'MIRROR_APPLICATION 现代应用');
  has(x.dental, '口镜', 'MIRROR_APPLICATION 口镜');
  has(x.periscope, '两块平面镜', 'MIRROR_APPLICATION 潜望镜两块');
  has(x.periscope, '45°', 'MIRROR_APPLICATION 45°');
  has(x.periscope, '正立的像', 'MIRROR_APPLICATION 正立像');
}
{
  const x = M.CONCAVE_CONVEX;
  has(x.spoon, '勺子', 'CONCAVE_CONVEX 勺子');
  has(x.convexUse, '后视镜', 'CONCAVE_CONVEX 后视镜');
  has(x.convexUse, '扩大视野', 'CONCAVE_CONVEX 扩大视野');
  has(x.concaveUse, '前灯', 'CONCAVE_CONVEX 前灯');
  has(x.concaveUse, '平行光', 'CONCAVE_CONVEX 平行光');
  has(x.solarCooker, '太阳灶', 'CONCAVE_CONVEX 太阳灶');
  has(x.solarCooker, '熔化金属', 'CONCAVE_CONVEX 太阳炉');
  has(x.keyPoint, '凸面镜发散', 'CONCAVE_CONVEX 凸面镜发散');
  has(x.keyPoint, '凹面镜会聚', 'CONCAVE_CONVEX 凹面镜会聚');
}
{
  const e = M.S3_EXERCISES;
  eq(e.length, 6, 'S3_EXERCISES 6 题');
  has(e[0].text, '玻璃板', 'S3 第 1 题玻璃板');
  has(e[1].text, '1 m', 'S3 第 2 题 1 m');
  has(e[1].answer, '2 m', 'S3 第 2 题答案 2 m');
  has(e[2].text, 'A 点', 'S3 第 3 题 A 点');
  has(e[3].text, 'A′O′', 'S3 第 4 题由像画镜');
  has(e[4].text, '视力表', 'S3 第 5 题视力表');
  has(e[5].text, '潜望镜', 'S3 第 6 题潜望镜');
}

// ============ 5. 4.4 / 4.5 / 复习与提高 ============
{
  eq(M.S4_INTRO.no, '4.4', 'S4_INTRO 编号');
  eq(M.S4_INTRO.title, '光的折射', 'S4_INTRO 标题');
  has(M.S4_INTRO.question, '硬币', 'S4_INTRO 硬币');
  has(M.S4_INTRO.question, '倒水', 'S4_INTRO 倒水');
  has(M.S4_INTRO.moral, '折射', 'S4_INTRO 小结指向折射');
}
{
  const x = M.REFRACTION;
  has(x.define, '斜射入水中', 'REFRACTION 定义');
  has(x.define, '偏折', 'REFRACTION 偏折');
  has(x.premise, '同一种均匀介质', 'REFRACTION 前提');
  has(x.normal, '垂直于水面', 'REFRACTION 法线');
  has(x.normal, '折射角', 'REFRACTION 折射角');
  has(x.experiment, '斜射入水中', 'REFRACTION 实验');
}
{
  const x = M.REFRACTION_LAW;
  has(x.law, '折射角小于入射角', 'REFRACTION_LAW 折射角小');
  has(x.law, '向法线方向偏折', 'REFRACTION_LAW 向法线偏折');
  has(x.law, '折射角也增大', 'REFRACTION_LAW 入射角增大折射角也增大');
  has(x.law, '传播方向不变', 'REFRACTION_LAW 垂直射入不变');
  eq(x.threePoints.length, 3, 'REFRACTION_LAW 三条');
  has(x.threePoints[0], '折射角小于入射角', 'REFRACTION_LAW 第一条');
  has(x.threePoints[1], '折射角也增大', 'REFRACTION_LAW 第二条');
  has(x.threePoints[2], '传播方向不变', 'REFRACTION_LAW 第三条');
  has(x.reversible, '光路可逆', 'REFRACTION_LAW 光路可逆');
  has(x.keyPoint, '必须交代', 'REFRACTION_LAW 必须交代方向');
  has(x.notAlways, '只有斜射才会偏折', 'REFRACTION_LAW 只有斜射才偏折');
  has(x.notAlways, '0°', 'REFRACTION_LAW 垂直射入 0°');
}
{
  const x = M.REFRACTION_LIFE;
  has(x.pool, '超过你看到的深度', 'REFRACTION_LIFE 池水实际更深');
  has(x.pool, '比实际的浅', 'REFRACTION_LIFE 看起来浅');
  has(x.fish, '瞄准鱼的下方', 'REFRACTION_LIFE 叉鱼瞄下方');
  has(x.chopstick, '向上弯折', 'REFRACTION_LIFE 筷子向上弯');
  has(x.coin, '硬币', 'REFRACTION_LIFE 硬币');
  has(x.cloud, '云在水中飘', 'REFRACTION_LIFE 云在水中飘');
  has(x.cloud, '鱼在云上游', 'REFRACTION_LIFE 鱼在云上游');
  has(x.rule, '偏高', 'REFRACTION_LIFE 看到的位置偏高');
}
{
  const x = M.MIRAGE;
  has(x.record, '史记', 'MIRAGE 史记');
  has(x.record, '梦溪笔谈', 'MIRAGE 梦溪笔谈');
  has(x.record, '苏轼', 'MIRAGE 苏轼');
  has(x.cause, '介质疏密不均', 'MIRAGE 成因介质疏密不均');
  has(x.cause, '折射', 'MIRAGE 折射');
  has(x.cause, '夏天的海面上', 'MIRAGE 夏天海面');
  has(x.detail, '上层的空气比底层的空气稀疏', 'MIRAGE 空气疏密');
  has(x.keyPoint, '不是反射', 'MIRAGE 排除反射');
}
{
  const e = M.S4_EXERCISES;
  eq(e.length, 6, 'S4_EXERCISES 6 题');
  has(e[0].text, '空气进入玻璃', 'S4 第 1 题空气进玻璃');
  has(e[1].text, '玻璃砖', 'S4 第 2 题玻璃砖');
  has(e[2].text, '云在水中飘', 'S4 第 3 题云与鱼');
  has(e[3].text, '光斑', 'S4 第 4 题光斑');
  has(e[4].text, '小石子', 'S4 第 5 题小石子');
  has(e[5].text, '筷子', 'S4 第 6 题筷子');
}
{
  eq(M.S5_INTRO.no, '4.5', 'S5_INTRO 编号');
  eq(M.S5_INTRO.title, '光的色散', 'S5_INTRO 标题');
  has(M.S5_INTRO.question, '金刚石', 'S5_INTRO 金刚石');
  has(M.S5_INTRO.question, '水晶', 'S5_INTRO 水晶');
  has(M.S5_INTRO.history, '1666 年', 'S5_INTRO 1666 年');
  has(M.S5_INTRO.history, '牛顿', 'S5_INTRO 牛顿');
  has(M.S5_INTRO.history, '三棱镜', 'S5_INTRO 三棱镜');
}
{
  const x = M.DISPERSION;
  has(x.define, '棱镜', 'DISPERSION 棱镜');
  has(x.define, '色散（dispersion）', 'DISPERSION 英文名');
  has(x.screen, '白屏', 'DISPERSION 白屏');
  has(x.screen, '各种色光混合', 'DISPERSION 白光由色光混合');
  eq(x.sevenColors.length, 7, 'DISPERSION 七色');
  eq(x.sevenColors.join(''), '红橙黄绿蓝靛紫', 'DISPERSION 七色顺序');
  has(x.rainbow, '水滴', 'DISPERSION 虹的成因水滴');
  has(x.why, '紫光偏折程度最大', 'DISPERSION 紫光偏折最大');
  has(x.why, '红光偏折程度最小', 'DISPERSION 红光偏折最小');
  has(x.altExperiment, '深盘', 'DISPERSION 替代实验深盘');
}
{
  const x = M.COLOR_MIX;
  has(x.threePrimary, '红、绿、蓝', 'COLOR_MIX 三原色');
  has(x.application, '电视机', 'COLOR_MIX 电视机');
  has(x.application, '显示器', 'COLOR_MIX 显示器');
  has(x.brightness, '0~255', 'COLOR_MIX 亮度范围');
  has(x.brightness, '255 是最高亮度等级', 'COLOR_MIX 255 最高');
  has(x.mixRule, '红加绿得黄', 'COLOR_MIX 红加绿得黄');
  has(x.difference, '品红、黄、青', 'COLOR_MIX 颜料三原色');
  has(x.difference, '不能混为一谈', 'COLOR_MIX 两者不能混');
}
{
  const x = M.INFRARED;
  has(x.discover, '红端以外', 'INFRARED 红端以外');
  has(x.discover, '温度也会上升', 'INFRARED 温度上升');
  has(x.feature, '辐射的红外线却会增强', 'INFRARED 温度升高辐射增强');
  has(x.medical, '红外相机', 'INFRARED 红外相机');
  has(x.nightVision, '夜视仪', 'INFRARED 夜视仪');
  has(x.remote, '遥控器', 'INFRARED 遥控器');
  has(x.position, '人眼看不见', 'INFRARED 人眼看不见');
}
{
  const x = M.ULTRAVIOLET;
  has(x.define, '紫端以外', 'ULTRAVIOLET 紫端以外');
  has(x.benefit, '骨骼的生长', 'ULTRAVIOLET 骨骼生长');
  has(x.sterilize, '杀死微生物', 'ULTRAVIOLET 灭菌');
  has(x.fluorescent, '荧光物质', 'ULTRAVIOLET 荧光物质');
  has(x.harm, '皮肤癌', 'ULTRAVIOLET 皮肤癌');
  has(x.safety, '不要盯着', 'ULTRAVIOLET 安全提示');
  has(x.purpleLight, '不是紫外线', 'ULTRAVIOLET 紫光不是紫外线');
  has(x.purpleLight, '人眼看不见', 'ULTRAVIOLET 紫外线不可见');
}
{
  const e = M.S5_EXERCISES;
  eq(e.length, 5, 'S5_EXERCISES 5 题');
  has(e[0].text, '彩虹', 'S5 第 1 题彩虹');
  has(e[1].text, '偏折程度', 'S5 第 2 题偏折程度');
  has(e[1].answer, '紫光偏折程度最大', 'S5 第 2 题答案紫光最大');
  has(e[2].text, '亮度等级', 'S5 第 3 题亮度等级');
  has(e[2].answer, '黄色', 'S5 第 3 题答案黄');
  has(e[3].text, '紫外线灯', 'S5 第 4 题紫外线灯');
  has(e[3].answer, '不是', 'S5 第 4 题答案不是');
  has(e[4].text, '各举两例', 'S5 第 5 题各举两例');
}
{
  const e = M.REVIEW_EXERCISES;
  eq(e.length, 9, 'REVIEW_EXERCISES 9 题');
  for (const q of e) {
    ok(typeof q.no === 'number', `复习第 ${q.no} 题 no 为数字`);
    str(q.text, `复习第 ${q.no} 题题干`);
    str(q.answer, `复习第 ${q.no} 题答案`);
  }
  has(e[0].text, '盐水', '复习第 1 题盐水');
  has(e[0].answer, '光路变成直线', '复习第 1 题答案搅拌后变直');
  has(e[1].text, '圭表', '复习第 2 题圭表');
  has(e[1].answer, '夏至', '复习第 2 题答案夏至');
  has(e[2].text, '粗糙', '复习第 3 题粗糙纸');
  has(e[3].text, '潜望镜', '复习第 4 题潜望镜');
  has(e[3].answer, '正立', '复习第 4 题答案正立');
  has(e[4].text, 'A', '复习第 5 题 A 点');
  has(e[5].text, '太阳', '复习第 6 题太阳');
  has(e[6].text, '激光', '复习第 7 题激光');
  has(e[7].text, '连线', '复习第 8 题连线');
  has(e[8].text, '半圆形玻璃砖', '复习第 9 题半圆玻璃砖');
}

// ============ 6. 查询函数 ============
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

// --- layerOf 三态 ---
{
  const r = M.layerOf('三层');
  eq(keysOf(r), Q4K, 'layerOf(三层) 返回 Q4 四字段');
  eq(r.对象, '本章三层划分', 'layerOf(三层) 对象');
  has(r.依据, '4.1 独立成层', 'layerOf(三层) 依据');
  has(r.依据, '4.2 与 4.3 合为一层', 'layerOf(三层) 4.2 与 4.3 合层');
  has(r.依据, '4.4 与 4.5 合为一层', 'layerOf(三层) 4.4 与 4.5 合层');
  has(r.要点, '传播层', 'layerOf(三层) 要点传播层');
  has(r.要点, '反射层', 'layerOf(三层) 要点反射层');
  has(r.要点, '折射层', 'layerOf(三层) 要点折射层');
  has(r.注意, '事实层自拟', 'layerOf(三层) 注意声明自拟');
  has(r.注意, '不单独立层', 'layerOf(三层) 说明 4.3 不单独立层');
  eq(M.layerOf('划分').对象, '本章三层划分', 'layerOf(划分) 同走 Q4');
  eq(M.layerOf('分几层').对象, '本章三层划分', 'layerOf(分几层) 同走 Q4');
}
lf('传播层', '传播层', ['光怎么走', '沿直线传播', '光年是长度单位']);
lf('反射层', '反射层', ['怎么折回来', '三线共面', '关于镜面对称']);
lf('折射层', '折射层', ['怎么拐', '折射角小于入射角', '偏折程度不同']);
lf('直线传播', '传播层', ['光怎么走']);
lf('光源', '传播层', ['光怎么走']);
lf('光速', '传播层', ['光怎么走']);
lf('光年', '传播层', ['光年是长度单位']);
lf('反射', '反射层', ['怎么折回来']);
lf('平面镜', '反射层', ['怎么折回来']);
lf('虚像', '反射层', ['关于镜面对称']);
lf('凸面镜', '反射层', ['怎么折回来']);
lf('折射', '折射层', ['怎么拐']);
lf('色散', '折射层', ['怎么拐']);
lf('红外线', '折射层', ['光本身由什么组成']);
lf('海市蜃楼', '折射层', ['怎么拐']);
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

// --- sourceOf ---
q4('sourceOf', '光源', '光源', ['能够发光的物体', '发光二极管', '月亮']);
q4('sourceOf', '月亮', '不是光源的物体', ['反射光', '不发光的物体', '判断是不是光源只看它自己发不发光']);
q4('sourceOf', '萤火虫', '光源', ['能够发光的物体']);
q4('sourceOf', '恒星', '光源', ['能够发光的物体']);
q4('sourceOf', 'LED', '光源', ['发光二极管']);
qe('sourceOf', 'xyz', '未匹配到光源内容');
eq(M.sourceOf(''), null, 'sourceOf 空串返回 null');
eq(M.sourceOf('   '), null, 'sourceOf 纯空白返回 null');

// --- propagateOf ---
q4('propagateOf', '直线传播', '光的直线传播', ['同种均匀介质', '薄雾中的光束', '疏密不均']);
q4('propagateOf', '光线', '光线', ['带有箭头的直线', '模型不是实物', '径迹和方向']);
q4('propagateOf', '小孔', '小孔成像', ['倒立的实像', '沿直线传播', '与孔的形状无关']);
q4('propagateOf', '光速', '光的传播速度', ['299 792 458', '3×10⁸', '真空中传播']);
q4('propagateOf', '光年', '光年', ['传播 1 年', '16 光年', '长度单位不是时间单位']);
q4('propagateOf', '介质', '光的直线传播', ['同种均匀介质']);
qe('propagateOf', 'xyz', '未匹配到光的传播内容');
eq(M.propagateOf(''), null, 'propagateOf 空串返回 null');

// --- reflectOf ---
q4('reflectOf', '反射定律', '光的反射定律', ['同一平面内', '法线两侧', '反射角等于入射角']);
q4('reflectOf', '可逆', '光路可逆', ['逆着反射光的方向', '折射现象中光路也可逆']);
q4('reflectOf', '镜面反射', '镜面反射', ['平整、光滑', '平行地反射', '同样遵守反射定律']);
q4('reflectOf', '漫反射', '漫反射', ['凹凸不平', '四面八方', '也遵守反射定律']);
q4('reflectOf', '光污染', '光污染', ['玻璃幕墙', '镜面反射', '不是漫反射']);
q4('reflectOf', '黑板', '黑板反光', ['镜面反射', '磨毛', '改成漫反射']);
qe('reflectOf', 'xyz', '未匹配到光的反射内容');
eq(M.reflectOf(''), null, 'reflectOf 空串返回 null');

// --- mirrorOf ---
q4('mirrorOf', '特点', '平面镜成像的特点', ['虚像', '大小相等', '连线与镜面垂直']);
q4('mirrorOf', '实验', '探究平面镜成像的特点', ['玻璃板', '外形相同', '虚像']);
q4('mirrorOf', '虚像', '平面镜成虚像的原理', ['反向延长线', '并非真正来自', '光屏承接']);
q4('mirrorOf', '凸面镜', '凸面镜和凹面镜', ['后视镜', '扩大视野', '会聚光线']);
q4('mirrorOf', '应用', '平面镜的应用', ['口镜', '潜望镜', '45°']);
q4('mirrorOf', '倒影', '水中倒影', ['水面相当于一个平面镜', '虚像', '不是折射']);
qe('mirrorOf', 'xyz', '未匹配到平面镜成像内容');
eq(M.mirrorOf(''), null, 'mirrorOf 空串返回 null');

// --- refractOf ---
q4('refractOf', '折射规律', '光的折射规律', ['折射角小于入射角', '折射角也增大', '传播方向不变']);
q4('refractOf', '折射', '光的折射', ['斜射入水中', '偏折', '进入另一种介质']);
q4('refractOf', '池水', '池水看起来变浅', ['斜射向空气', '位置升高', '比实际的浅']);
q4('refractOf', '叉鱼', '叉鱼要瞄下方', ['瞄准鱼的下方', '位置总比实际位置偏高']);
q4('refractOf', '筷子', '筷子在水面处弯折', ['向上弯折', '折射角大于入射角', '向下弯折的说法是错的']);
q4('refractOf', '海市蜃楼', '海市蜃楼', ['介质疏密不均', '折射', '夏天的海面上']);
qe('refractOf', 'xyz', '未匹配到光的折射内容');
eq(M.refractOf(''), null, 'refractOf 空串返回 null');

// --- colorOf ---
q4('colorOf', '色散', '光的色散', ['棱镜', '红、橙、黄、绿、蓝、靛、紫', '紫光偏折最大']);
q4('colorOf', '三原色', '色光的三原色', ['红、绿、蓝', '电视机', '品红、黄、青']);
q4('colorOf', '白光', '白光', ['各种色光混合', '七种色光', '牛顿的实验']);
qe('colorOf', 'xyz', '未匹配到光的色散内容');
eq(M.colorOf(''), null, 'colorOf 空串返回 null');

// --- invisibleOf ---
q4('invisibleOf', '红外线', '红外线', ['红端以外', '辐射的红外线会增强', '夜视仪']);
q4('invisibleOf', '紫外线', '紫外线', ['紫端以外', '骨骼生长', '皮肤癌']);
q4('invisibleOf', '看不见的光', '看不见的光', ['可见光谱', '红端以外是红外线', '能量']);
qe('invisibleOf', 'xyz', '未匹配到看不见的光');
eq(M.invisibleOf(''), null, 'invisibleOf 空串返回 null');

// --- ruleOf ---
q4('ruleOf', '直线传播', '判据一：沿直线传播', ['同种均匀介质', '适用条件', '改判']);
q4('ruleOf', '反射定律', '判据二：反射定律', ['同一平面内', '返回原介质', '量到法线']);
q4('ruleOf', '折射规律', '判据三：折射规律', ['折射角小于入射角', '进入新介质', '方向必须交代']);
q4('ruleOf', '三条', '三条判据对照', ['光每走一步只问三件事', '只看光有没有换介质']);
q4('ruleOf', '对比', '三条判据对照', ['光每走一步只问三件事', '只看光有没有换介质']);
qe('ruleOf', 'xyz', '未匹配到判据内容');
eq(M.ruleOf(''), null, 'ruleOf 空串返回 null');

// --- formulaOf ---
q4('formulaOf', '光速', '光速测距', ['s = ct', 's = ct/2', '往返时间必须除以 2']);
q4('formulaOf', '光年', '光年换算', ['1 光年', '长度单位', '不能当成时间']);
q4('formulaOf', '太阳', '太阳到地球的距离', ['480 s', '1.44×10¹¹ m', '32 年']);
q4('formulaOf', '角度', '入射角的算法', ['90°', '60°', '与镜面的夹角']);
q4('formulaOf', '像距', '平面镜成像的距离关系', ['像到镜面的距离等于物到镜面的距离', '2 m', '要乘 2']);
qe('formulaOf', 'xyz', '未匹配到公式内容');
eq(M.formulaOf(''), null, 'formulaOf 空串返回 null');

// --- experimentOf ---
q4('experimentOf', '小孔', '小孔成像实验', ['空罐', '半透明的塑料膜', '沿直线传播']);
q4('experimentOf', '反射定律', '探究光的反射定律', ['纸板', '量角器', '三线共面']);
q4('experimentOf', '平面镜成像', '探究平面镜成像的特点', ['玻璃板', '光屏', '等效替代法']);
q4('experimentOf', '折射', '研究光的折射现象', ['斜射入水中', '向法线方向偏折', '反方向']);
q4('experimentOf', '色散', '观察光的色散', ['三棱镜', '白屏', '紫光偏折最大']);
q4('experimentOf', '潜望镜', '制作潜望镜', ['两块平面镜', '45°', '正立的像']);
qe('experimentOf', 'xyz', '未匹配到实验内容');
eq(M.experimentOf(''), null, 'experimentOf 空串返回 null');

// --- exerciseOf ---
q4('exerciseOf', '4.1', '4.1 光的直线传播 练习与应用', ['共 5 题', '太阳到地球的距离']);
q4('exerciseOf', '4.2', '4.2 光的反射 练习与应用', ['共 5 题', '激光测月地距离']);
q4('exerciseOf', '4.3', '4.3 平面镜成像 练习与应用', ['共 6 题', '视力表']);
q4('exerciseOf', '4.4', '4.4 光的折射 练习与应用', ['共 6 题', '云在水中飘']);
q4('exerciseOf', '4.5', '4.5 光的色散 练习与应用', ['共 5 题', '紫外线灯']);
q4('exerciseOf', '复习', '复习与提高', ['共 9 题', '半圆形玻璃砖']);
qe('exerciseOf', 'xyz', '未匹配到习题');
eq(M.exerciseOf(''), null, 'exerciseOf 空串返回 null');

// --- termOf ---
const TERM_CASES = [
  ['光源', '光源'], ['光线', '光线'], ['光的直线传播', '光的直线传播'], ['小孔成像', '小孔成像'],
  ['光速', '光速'], ['光年', '光年'], ['光的反射', '光的反射'], ['法线', '法线'],
  ['入射角', '入射角'], ['反射角', '反射角'], ['光的反射定律', '光的反射定律'],
  ['光路可逆', '光路可逆'], ['镜面反射', '镜面反射'], ['漫反射', '漫反射'], ['虚像', '虚像'],
  ['平面镜成像', '平面镜成像'], ['凸面镜', '凸面镜'], ['凹面镜', '凹面镜'],
  ['光的折射', '光的折射'], ['折射角', '折射角'], ['海市蜃楼', '海市蜃楼'],
  ['光的色散', '光的色散'], ['色光的三原色', '色光的三原色'], ['红外线', '红外线'],
  ['紫外线', '紫外线'],
];
eq(TERM_CASES.length, 25, 'termOf 用例 25 条');
for (const [q, t] of TERM_CASES) {
  const r = M.termOf(q);
  if (r === null) { ok(false, 'termOf(' + q + ') 返回 null'); continue; }
  eq(keysOf(r), TK, 'termOf(' + q + ') 键序列');
  eq(r.术语, t, 'termOf(' + q + ') 术语');
  str(r.定义, 'termOf(' + q + ') 定义非空');
  str(r.要点, 'termOf(' + q + ') 要点非空');
  str(r.注意, 'termOf(' + q + ') 注意非空');
}
{
  const r = M.termOf('xyz');
  eq(keysOf(r), TE, 'termOf 未命中键序列');
  eq(r.术语, null, 'termOf 未命中术语为 null');
  has(r.说明, '未匹配到本章术语', 'termOf 未命中说明');
}
eq(M.termOf(''), null, 'termOf 空串返回 null');
eq(M.termOf(null), null, 'termOf null 返回 null');
eq(M.termOf('   '), null, 'termOf 纯空白返回 null');
// 术语内容抽查
has(M.termOf('法线').定义, '垂直于反射面', 'termOf(法线) 定义');
has(M.termOf('法线').注意, '虚线', 'termOf(法线) 注意虚线');
has(M.termOf('入射角').注意, '不是量到镜面', 'termOf(入射角) 注意');
has(M.termOf('反射角').注意, '因果顺序', 'termOf(反射角) 因果顺序');
has(M.termOf('光年').注意, '长度单位不是时间单位', 'termOf(光年) 注意');
has(M.termOf('虚像').注意, '虚像不能', 'termOf(虚像) 注意');
has(M.termOf('折射角').注意, '必须交代方向', 'termOf(折射角) 注意');
has(M.termOf('色光的三原色').注意, '品红、黄、青', 'termOf(三原色) 注意');
has(M.termOf('红外线').注意, '人眼看不见', 'termOf(红外线) 注意');
has(M.termOf('紫外线').注意, '不要盯着', 'termOf(紫外线) 注意');
has(M.termOf('小孔成像').注意, '与孔的形状无关', 'termOf(小孔成像) 注意');
has(M.termOf('漫反射').注意, '遵守反射定律', 'termOf(漫反射) 注意');
has(M.termOf('凸面镜').注意, '发散光线', 'termOf(凸面镜) 注意');
has(M.termOf('凹面镜').注意, '会聚光线', 'termOf(凹面镜) 注意');
has(M.termOf('海市蜃楼').注意, '不是反射', 'termOf(海市蜃楼) 注意');
has(M.termOf('光的色散').注意, '紫光偏折最大', 'termOf(光的色散) 注意');

// --- numberOf ---
const NUM_CASES = [
  ['真空中光 1 s 传播的距离', '299 792 458 m'],
  ['真空中光速的精确值', '2.997 924 58×10⁸ m/s'],
  ['真空中光速的近似值', '3×10⁸ m/s'],
  ['光速用千米每秒表示', '3×10⁵ km/s'],
  ['牛郎星和织女星的距离', '16 光年'],
  ['比邻星到我们的距离', '4.2 光年'],
  ['银河系恒星的数量', '超过 1 000 亿颗'],
  ['大麦哲伦云的距离', '约 16 万光年'],
  ['仙女星系的距离', '约 250 万光年'],
  ['太阳光到达地球所需时间', '约 8 min'],
  ['赛车的速度', '500 km/h'],
  ['敦煌光热电站定日镜的数量', '超过 1.2 万面'],
  ['激光从地球到月球往返的时间', '约 2.56 s'],
  ['小芳站在平面镜前的距离', '1 m'],
  ['小芳后退的距离', '0.5 m'],
  ['牛顿做三棱镜实验的年份', '1666 年'],
  ['色散光带的颜色数', '7 种'],
  ['色光三原色的数量', '3 种'],
  ['颜色亮度等级的最大值', '255'],
  ['光与镜面所成的角', '30°'],
  ['A 点到桌面的高度', '40 cm'],
  ['B 点到桌面的高度', '80 cm'],
  ['圭表的部件数', '2 个'],
  ['本章的节数', '5 节'],
  ['4.1 练习与应用的题数', '5 题'],
  ['4.2 练习与应用的题数', '5 题'],
  ['4.3 练习与应用的题数', '6 题'],
  ['4.4 练习与应用的题数', '6 题'],
  ['4.5 练习与应用的题数', '5 题'],
  ['复习与提高的题数', '9 题'],
  ['平面镜成像实验用的蜡烛支数', '2 支'],
  ['反射定律的内容条数', '3 条'],
  ['折射规律的内容条数', '3 条'],
  ['平面镜成像特点的条数', '4 条'],
  ['凸面镜与凹面镜的种类数', '2 种'],
  ['反射的类型数', '2 种'],
  ['本章的层数', '3 层'],
];
eq(NUM_CASES.length, 37, 'numberOf 用例 37 条');
for (const [q, v] of NUM_CASES) {
  const r = M.numberOf(q);
  if (r === null) { ok(false, 'numberOf(' + q + ') 返回 null'); continue; }
  eq(keysOf(r), NMK, 'numberOf(' + q + ') 键序列');
  eq(r.数值, v, 'numberOf(' + q + ') 数值');
  str(r.含义, 'numberOf(' + q + ') 含义非空');
  str(r.注意, 'numberOf(' + q + ') 注意非空');
}
{
  const r = M.numberOf('xyz');
  eq(keysOf(r), NME, 'numberOf 未命中键序列');
  eq(r.对象, null, 'numberOf 未命中对象为 null');
  has(r.说明, '未匹配到本章数值', 'numberOf 未命中说明');
}
eq(M.numberOf(''), null, 'numberOf 空串返回 null');
eq(M.numberOf('   '), null, 'numberOf 纯空白返回 null');
// 数字互吃防护
eq(M.numberOf('真空中光速的近似值').数值, '3×10⁸ m/s', 'numberOf 3×10⁸ 独立');
eq(M.numberOf('光速用千米每秒表示').数值, '3×10⁵ km/s', 'numberOf 3×10⁵ 独立');
eq(M.numberOf('4.3 练习与应用的题数').数值, '6 题', 'numberOf 4.3 的 6 题独立');
eq(M.numberOf('4.1 练习与应用的题数').数值, '5 题', 'numberOf 4.1 的 5 题独立');
eq(M.numberOf('复习与提高的题数').数值, '9 题', 'numberOf 9 题独立');
eq(M.numberOf('平面镜成像特点的条数').数值, '4 条', 'numberOf 4 条独立');
eq(M.numberOf('反射定律的内容条数').数值, '3 条', 'numberOf 3 条独立');
eq(M.numberOf('色光三原色的数量').数值, '3 种', 'numberOf 3 种独立');
eq(M.numberOf('反射的类型数').数值, '2 种', 'numberOf 2 种独立');
eq(M.numberOf('圭表的部件数').数值, '2 个', 'numberOf 2 个独立');
eq(M.numberOf('小芳后退的距离').数值, '0.5 m', 'numberOf 0.5 m 独立');
eq(M.numberOf('小芳站在平面镜前的距离').数值, '1 m', 'numberOf 1 m 独立');
eq(M.numberOf('颜色亮度等级的最大值').数值, '255', 'numberOf 255 独立');
eq(M.numberOf('A 点到桌面的高度').数值, '40 cm', 'numberOf 40 cm 独立');
eq(M.numberOf('B 点到桌面的高度').数值, '80 cm', 'numberOf 80 cm 独立');
eq(M.numberOf('牛顿做三棱镜实验的年份').数值, '1666 年', 'numberOf 1666 年独立');
// 数值反查
eq(M.numberOf('16 光年').对象, '牛郎星和织女星的距离', 'numberOf 由数值反查对象');
eq(M.numberOf('299 792 458 m').对象, '真空中光 1 s 传播的距离', 'numberOf 由精确米数反查');

// --- trapOf 三态 ---
eq(M.trapOf(''), null, 'trapOf 空串返回 null');
eq(M.trapOf(null), null, 'trapOf null 返回 null');
eq(M.trapOf(undefined), null, 'trapOf undefined 返回 null');
eq(M.trapOf('   '), null, 'trapOf 纯空白返回 null');
eq(M.trapOf('完全不存在的一句话xyz'), null, 'trapOf 未命中返回 null');

// ============ 7. TRAPS 100 条全量校验 ============
{
  const T = M.TRAPS;
  eq(T.length, 100, 'TRAPS 总数 100');
  eq(M.TRAPS_PROPAGATE.length, 34, 'TRAPS_PROPAGATE 34 条');
  eq(M.TRAPS_REFLECT.length, 33, 'TRAPS_REFLECT 33 条');
  eq(M.TRAPS_REFRACT.length, 33, 'TRAPS_REFRACT 33 条');
  eq(T.filter((t) => t.a === '对').length, 70, 'TRAPS 判对 70 条');
  eq(T.filter((t) => t.a === '错').length, 30, 'TRAPS 判错 30 条');
  eq(M.TRAPS_PROPAGATE.filter((t) => t.a === '对').length, 26, 'PROPAGATE 判对 26 条');
  eq(M.TRAPS_REFLECT.filter((t) => t.a === '对').length, 21, 'REFLECT 判对 21 条');
  eq(M.TRAPS_REFRACT.filter((t) => t.a === '对').length, 23, 'REFRACT 判对 23 条');
  eq(T.filter((t) => t.why.length < 6).length, 0, 'TRAPS why 全部 ≥6 字符');
  eq(T.filter((t) => t.q.includes(String.fromCharCode(39))).length, 0, 'TRAPS 题干无单引号');
  eq(T.filter((t) => t.why.includes(String.fromCharCode(39))).length, 0, 'TRAPS why 无单引号');
  eq(T.filter((t) => t.q.includes(String.fromCharCode(92))).length, 0, 'TRAPS 题干无反斜杠');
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

for (const [name, group] of [['TRAPS_PROPAGATE', M.TRAPS_PROPAGATE], ['TRAPS_REFLECT', M.TRAPS_REFLECT], ['TRAPS_REFRACT', M.TRAPS_REFRACT]]) {
  eq(group.filter((t) => t.why.length < 6).length, 0, name + ' why 全部 ≥6 字符');
  eq(group.filter((t) => t.ok !== (t.a === '对')).length, 0, name + ' ok 与 a 一致');
  const sn = new Set();
  let d = 0;
  for (const t of group) { const k = NQ(t.q); if (sn.has(k)) d++; sn.add(k); }
  eq(d, 0, name + ' 组内题干唯一');
}

// ============ 8. 汇总 ============
const total = pass + fails.length;
console.log('八上第四章 光现象 测试层：' + pass + ' / ' + total + ' 通过');
if (fails.length) {
  console.log('失败 ' + fails.length + ' 条：');
  for (const f of fails) console.log('  ✗ ' + f);
  process.exit(1);
} else {
  console.log('全部通过 ✔');
}
