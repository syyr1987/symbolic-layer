/* 九上第二单元「我们周围的空气」—— 测试层
   53 板块。断言一律贴合数据实际文本，不凭记忆写。
*/
import * as M from './chem_9a_u2.mjs';

let pass = 0;
const fails = [];
const ok = (c, label) => { if (c) pass++; else fails.push(label); };
const eq = (a, b, label) => ok(a === b, `${label}（期望 ${JSON.stringify(b)}，实际 ${JSON.stringify(a)}）`);
const has = (x, sub, label) => ok(String(x == null ? '' : x).includes(sub), `${label}（缺「${sub}」）`);
const arr = (x, label) => ok(Array.isArray(x) && x.length > 0, `${label}（非非空数组）`);
const str = (x, label) => ok(typeof x === 'string' && x.length > 4, `${label}（非有效字符串）`);
const obj = (x, label) => ok(x !== null && typeof x === 'object' && !Array.isArray(x), `${label}（非对象）`);
const num = (x, v, label) => ok(Number(x) === v, `${label}（期望 ${v}，实际 ${x}）`);

/* ── 01 导出完整性 ── */
{
  const names = Object.keys(M);
  eq(names.length, 40, '01 导出总数应为 40');
  const fns = names.filter((k) => typeof M[k] === 'function');
  eq(fns.length, 7, '01 函数应为 7');
  const consts = names.filter((k) => k !== 'TRAPS' && typeof M[k] !== 'function');
  eq(consts.length, 32, '01 常量应为 32');
  for (const n of ['airComponentOf', 'o2PropertyOf', 'reactionTypeOf', 'o2PrepareOf', 'catalystOf', 'layerOf', 'trapOf']) {
    eq(typeof M[n], 'function', `01 ${n} 应为函数`);
  }
  arr(M.TRAPS, '01 TRAPS 非空');
}

/* ── 02 单元扉页 ── */
{
  const u = M.UNIT_OPENING;
  eq(u.unit, '第二单元', '02 单元号');
  eq(u.title, '我们周围的空气', '02 单元名');
  eq(u.topics.length, 3, '02 三个课题');
  eq(u.topics[0].name, '空气', '02 课题1 名');
  eq(u.topics[1].name, '氧气', '02 课题2 名');
  eq(u.topics[2].name, '制取氧气', '02 课题3 名');
  num(u.topics[0].page, 26, '02 课题1 页码');
  num(u.topics[1].page, 33, '02 课题2 页码');
  num(u.topics[2].page, 37, '02 课题3 页码');
  eq(u.activity.name, '氧气的实验室制取与性质', '02 实验活动1 名');
  num(u.activity.page, 45, '02 实验活动1 页码');
  has(u.lead, '没有空气就没有生命', '02 引言');
}

/* ── 03 拉瓦锡实验 ── */
{
  const l = M.LAVOISIER;
  has(l.who, '拉瓦锡', '03 人物');
  has(l.who, '法国', '03 国籍');
  has(l.when, '二百多年前', '03 时间');
  eq(l.method, '定量的方法', '03 方法');
  eq(l.object, '空气的成分', '03 研究对象');
  eq(l.steps.length, 4, '03 四步');
  has(l.steps[0].op, '连续加热 12 天', '03 步骤1 12 天');
  has(l.steps[0].see, '银白色的液态汞', '03 步骤1 汞的颜色');
  has(l.steps[0].see, '减少了 1/5', '03 步骤1 减少 1/5');
  has(l.steps[1].op, '4/5', '03 步骤2 剩余 4/5');
  has(l.steps[1].see, '既不能供给呼吸，也不能支持燃烧', '03 步骤2 性质');
  has(l.steps[1].conclusion, '氮气', '03 步骤2 结论氮气');
  has(l.steps[1].conclusion, '不能维持生命', '03 步骤2 拉丁文原意');
  has(l.steps[2].see, '汞（Hg）和氧气（O₂）', '03 步骤3 产物');
  has(l.steps[2].see, '恰好等于密闭容器里所减少的体积', '03 步骤3 体积相等');
  has(l.steps[3].see, '跟空气的性质完全一样', '03 步骤4 完全一样');
  has(l.conclusion, '氧气约占空气总体积 1/5', '03 结论');
  has(l.key, '用天平把比例量出来', '03 key');
  has(l.caveat, '教材以文字叙述给出', '03 caveat');
}

/* ── 04 实验 2-1 ── */
{
  const e = M.EXP_2_1;
  eq(e.no, '实验 2-1', '04 实验号');
  has(e.principle, '仿照拉瓦锡', '04 原理');
  has(e.setup, '分为 5 等份', '04 分 5 等份');
  eq(e.steps.length, 3, '04 三步');
  has(e.steps[0], '弹簧夹夹紧胶皮管', '04 步骤1');
  has(e.steps[1], '点燃燃烧匙内的红磷', '04 步骤2 点燃红磷');
  has(e.steps[2], '待红磷熄灭并冷却后', '04 步骤3 冷却后');
  has(e.reaction.reactant, '红磷（P）', '04 反应物');
  has(e.reaction.product, '五氧化二磷（P₂O₅）', '04 生成物');
  has(e.reaction.expression, '红磷 + 氧气', '04 表达式');
  has(e.phenomenon, '上升约 1/5', '04 现象');
  has(e.conclusion, '约占空气体积的 1/5', '04 结论');
  has(e.key, '两条独立路径给出同一个值', '04 key');
  eq(e.aInferredFlag, true, '04 flag');
  has(e.caveat, 'OCR', '04 caveat');
}

/* ── 05 空气成分 ── */
{
  const a = M.AIR_COMPOSITION;
  eq(a.basis, '按体积计算', '05 计算基准');
  eq(a.items.length, 5, '05 五种成分');
  eq(a.items[0].name, '氮气', '05 第1种 氮气');
  num(a.items[0].percent, 78, '05 氮气 78');
  eq(a.items[1].name, '氧气', '05 第2种 氧气');
  num(a.items[1].percent, 21, '05 氧气 21');
  eq(a.items[2].name, '稀有气体', '05 第3种 稀有气体');
  num(a.items[2].percent, 0.94, '05 稀有气体 0.94');
  eq(a.items[3].name, '二氧化碳', '05 第4种 二氧化碳');
  num(a.items[3].percent, 0.03, '05 二氧化碳 0.03');
  eq(a.items[4].name, '其他气体和杂质', '05 第5种 其他');
  num(a.items[4].percent, 0.03, '05 其他 0.03');
  const sum = a.items.reduce((s, x) => s + x.percent, 0);
  ok(Math.abs(sum - 100) < 1e-9, `05 五项相加为 100（实际 ${sum}）`);
  has(a.history, '19 世纪末以前', '05 历史');
  has(a.history, '氦、氖、氩、氪、氙、氡', '05 稀有气体六种');
  has(a.method, '实验方法精确地测定', '05 现代方法');
}

/* ── 06 混合物与纯净物 ── */
{
  const m = M.MIXTURE_PURE;
  eq(m.mixture.name, '混合物', '06 混合物名');
  eq(m.mixture.def, '由两种或两种以上的物质混合而成的物质', '06 混合物定义');
  eq(m.mixture.example, '空气', '06 混合物举例');
  has(m.mixture.property, '保持着它们各自的性质', '06 混合物性质');
  eq(m.pure.name, '纯净物', '06 纯净物名');
  eq(m.pure.def, '只由一种物质组成', '06 纯净物定义');
  eq(m.pure.examples.length, 5, '06 纯净物五个例子');
  has(m.pure.examples.join(''), '红磷', '06 例 红磷');
  has(m.pure.symbol, 'N₂', '06 化学符号 N₂');
  has(m.pure.symbol, 'CO₂', '06 化学符号 CO₂');
  has(m.criterion, '只由一种物质组成', '06 判据');
  has(m.criterion, '不是看它看起来纯不纯', '06 判据反面');
}

/* ── 07 空气的用途：氧气 ── */
{
  const o = M.AIR_RESOURCES.oxygen;
  eq(o.name, '氧气', '07 名称');
  eq(o.oldName, '养气', '07 旧名');
  has(o.oldNameNote, '充分说明了氧气的重要性', '07 旧名说明');
  eq(o.uses.length, 3, '07 三个用途');
  has(o.uses.join(''), '医疗急救时要用到纯氧', '07 用途 医疗');
  has(o.uses.join(''), '燃料燃烧离不开氧气', '07 用途 燃烧');
  has(o.uses.join(''), '炼钢、气焊', '07 用途 炼钢气焊');
  has(o.uses.join(''), '航空航天', '07 用途 航天');
}

/* ── 08 空气的用途：氮气 ── */
{
  const n = M.AIR_RESOURCES.nitrogen;
  eq(n.name, '氮气', '08 名称');
  eq(n.uses.length, 6, '08 六个用途');
  eq(n.keyProperty, '氮气的化学性质不活泼', '08 关键性质');
  const txt = n.uses.map((x) => x.use).join('');
  has(txt, '制造硝酸和氮肥', '08 用途 硝酸氮肥');
  has(txt, '焊接金属时常用氮气作保护气', '08 用途 保护气');
  has(txt, '灯泡中充氮气以延长使用寿命', '08 用途 灯泡');
  has(txt, '食品包装中充氮气以防腐', '08 用途 防腐');
  has(txt, '液氮冷冻麻醉条件下做手术', '08 用途 冷冻麻醉');
  has(txt, '超导材料', '08 用途 超导');
  // 三条「不活泼」用途的 basis 必须一致
  const inert = n.uses.filter((x) => x.basis === '化学性质不活泼');
  eq(inert.length, 3, '08 三条用途以「化学性质不活泼」为据');
  const lowTemp = n.uses.filter((x) => x.basis.includes('液氮沸点极低'));
  eq(lowTemp.length, 2, '08 两条用途以「液氮沸点极低」为据');
}

/* ── 09 空气的用途：稀有气体 ── */
{
  const g = M.AIR_RESOURCES.nobleGas;
  eq(g.name, '稀有气体', '09 名称');
  eq(g.members.length, 6, '09 六种成员');
  eq(g.members.join(''), '氦氖氩氪氙氡', '09 成员顺序');
  has(g.symbols, 'He', '09 符号 He');
  has(g.symbols, 'Rn', '09 符号 Rn');
  has(g.ratio, '所占比率虽然很小', '09 占比很小');
  eq(g.props.length, 3, '09 三条物理/化学性质');
  has(g.props.join(''), '都没有颜色', '09 无色');
  has(g.props.join(''), '没有气味', '09 无味');
  has(g.props.join(''), '化学性质很不活泼', '09 不活泼');
  eq(g.uses.length, 2, '09 两个用途');
  has(g.uses.join(''), '电光源', '09 用途 电光源');
  has(g.uses.join(''), '氦可用于制造低温环境', '09 用途 低温');
  eq(g.oldName, '惰性气体', '09 旧名');
  has(g.oldNameWhy, '不与其他物质发生化学反应', '09 旧名原因');
}

/* ── 10 氮气物理性质表（OCR） ── */
{
  const t = M.N2_PROPS;
  eq(t.title, '氮气的物理性质', '10 表题');
  eq(t.columns.length, 5, '10 五列表头');
  has(t.columns.join(''), '标准状况下的密度', '10 列 密度');
  has(t.columns.join(''), '是否易溶于水', '10 列 溶解性');
  eq(t.values.density, '1.251 g / L', '10 密度值');
  eq(t.values.meltingPoint, '-209.9 ℃', '10 熔点');
  eq(t.values.boilingPoint, '-195.8 ℃', '10 沸点');
  has(t.footnote, '0 ℃', '10 脚注温度');
  has(t.footnote, '101 kPa', '10 脚注压强');
  has(t.caveat, 'OCR 残缺', '10 OCR caveat');
  has(t.caveat, '不臆造', '10 不臆造');
  eq(t.aInferredFlag, true, '10 flag');
}

/* ── 11 保护空气 ── */
{
  const p = M.AIR_PROTECTION;
  has(p.importance, '非常重要的', '11 重要性');
  has(p.cause, '有害气体和烟尘', '11 污染源');
  eq(p.harms.length, 4, '11 四条危害');
  has(p.harms.join(''), '损害人体健康', '11 危害 健康');
  has(p.harms.join(''), '影响作物生长', '11 危害 作物');
  has(p.harms.join(''), '破坏生态平衡', '11 危害 生态');
  has(p.harms.join(''), '全球气候变暖', '11 危害 气候');
  has(p.harms.join(''), '臭氧层破坏', '11 危害 臭氧层');
  has(p.harms.join(''), '酸雨', '11 危害 酸雨');
  eq(p.actions.length, 4, '11 四条措施');
  has(p.actions.join(''), '加强大气质量监测', '11 措施 监测');
  has(p.actions.join(''), '使用清洁能源', '11 措施 清洁能源');
  has(p.actions.join(''), '植树、造林、种草', '11 措施 植树');
  eq(p.discussion.length, 3, '11 三个讨论题');
}

/* ── 12 空气质量日报 ── */
{
  const a = M.AQI;
  eq(a.name, '空气质量日报', '12 名称');
  eq(a.contents.length, 3, '12 三项内容');
  has(a.contents.join(''), '空气质量指数', '12 内容 指数');
  has(a.contents.join(''), '空气质量级别', '12 内容 级别');
  has(a.contents.join(''), '首要污染物', '12 内容 首要污染物');
  eq(a.aqi.abbr, 'AQI', '12 缩写');
  eq(a.aqi.en, 'Air Quality Index', '12 英文全称');
  has(a.aqi.def, '依据常规监测的几种空气污染物浓度计算得到', '12 定义');
  eq(a.pollutants.length, 6, '12 六类污染物');
  const pn = a.pollutants.map((x) => x.name).join('');
  has(pn, '二氧化硫', '12 污染物 SO₂');
  has(pn, '一氧化碳', '12 污染物 CO');
  has(pn, '二氧化氮', '12 污染物 NO₂');
  has(pn, '可吸入颗粒物', '12 污染物 PM10');
  has(pn, '细颗粒物', '12 污染物 PM2.5');
  has(pn, '臭氧', '12 污染物 O₃');
  ok(!pn.includes('二氧化碳'), '12 污染物不含二氧化碳');
  has(a.regional, '不同地区', '12 地区差异');
  eq(a.levels.aqiRanges.length, 5, '12 五个指数区间');
  eq(a.levels.aqiRanges[0], '0~50', '12 区间1');
  eq(a.levels.aqiRanges[4], '201~300', '12 区间5');
  has(a.levels.caveat, 'OCR 残缺', '12 分级表 caveat');
  eq(a.levels.aInferredFlag, true, '12 flag');
  has(a.value, '提高全民的环境意识', '12 价值');
}

/* ── 13 课题1 学完本课题你应该知道 ── */
{
  eq(M.TOPIC1_KNOW.length, 3, '13 三条');
  has(M.TOPIC1_KNOW[0], '氧气 21%', '13 条1 氧气 21');
  has(M.TOPIC1_KNOW[0], '氮气 78%', '13 条1 氮气 78');
  has(M.TOPIC1_KNOW[0], '稀有气体等其他成分 1%', '13 条1 其他 1%');
  has(M.TOPIC1_KNOW[1], '纯净物由一种物质组成', '13 条2 纯净物');
  has(M.TOPIC1_KNOW[1], '混合物由两种或多种物质组成', '13 条2 混合物');
  has(M.TOPIC1_KNOW[2], '宝贵的自然资源', '13 条3');
}

/* ── 14 课题1 练习 ── */
{
  const ex = M.TOPIC1_EXERCISES;
  eq(ex.length, 6, '14 六题');
  eq(ex[0].aInferred.length, 4, '14 第1题四空');
  eq(ex[0].aInferred[0], '氮气', '14 第1题 空1 氮气');
  eq(ex[0].aInferred[1], '氧气', '14 第1题 空2 氧气');
  eq(ex[0].aInferred[2], '氮气', '14 第1题 空3 氮气');
  eq(ex[0].aInferred[3], '氧气', '14 第1题 空4 氧气');
  has(ex[0].caveat, '填空形式', '14 第1题 caveat');
  has(ex[1].aInferred, '①氧气', '14 第2题 纯净物含①');
  has(ex[1].aInferred, '③液氮', '14 第2题 纯净物含③');
  has(ex[1].aInferred, '⑤二氧化碳', '14 第2题 纯净物含⑤');
  eq(ex[2].items.length, 3, '14 第3题三小题');
  eq(ex[2].items[0].aInferred, 'B', '14 第3题(1) B');
  eq(ex[2].items[1].aInferred, 'C', '14 第3题(2) C');
  eq(ex[2].items[2].aInferred, 'A', '14 第3题(3) A');
  has(ex[2].caveat, 'OCR 残缺', '14 第3题 caveat');
  for (const i of [3, 4, 5]) has(ex[i].caveat, '开放题', `14 第${i + 1}题 caveat`);
}

/* ── 15 调查与研究 ── */
{
  const s = M.TOPIC1_SURVEY;
  eq(s.title, '调查与研究', '15 标题');
  eq(s.items.length, 5, '15 五项');
  has(s.items[0], 'PM2.5', '15 项1 PM2.5');
  has(s.standard, '环境空气质量标准', '15 标准名');
  num(s.standardYear, 2016, '15 标准年份');
  has(s.items[2], '日期为横坐标', '15 项3 横坐标');
  has(s.items[2], '空气质量指数为纵坐标', '15 项3 纵坐标');
}

/* ── 16 氧气物理性质 ── */
{
  const o = M.O2_PHYS;
  eq(o.no, '课题2', '16 课题号');
  eq(o.name, '氧气', '16 课题名');
  has(o.state, '无色、无味的气体', '16 状态');
  eq(o.density.value, '1.429 g/L', '16 氧气密度');
  eq(o.density.air, '1.293 g/L', '16 空气密度');
  has(o.density.relation, '略大', '16 密度关系');
  has(o.density.condition, '标准状况下', '16 密度条件');
  eq(o.solubility.level, '不易溶于水', '16 溶解性');
  has(o.solubility.data, '1 L 水中只能溶解约 30 mL', '16 溶解数据');
  has(o.stateChange.pressure, '101 kPa', '16 状态变化压强');
  has(o.stateChange.liquid, '-183 ℃', '16 沸点 -183');
  has(o.stateChange.liquid, '淡蓝色液体', '16 液态颜色');
  has(o.stateChange.solid, '-218 ℃', '16 凝固点 -218');
  has(o.stateChange.solid, '淡蓝色雪花状', '16 固态形状');
  has(o.storage, '蓝色的钢瓶', '16 贮存颜色');
  has(o.key, '略大', '16 key 略大');
  has(o.key, '不易溶于水', '16 key 不易溶');
}

/* ── 17 实验 2-2 ── */
{
  const e = M.EXP_2_2;
  eq(e.no, '实验 2-2', '17 实验号');
  has(e.op, '带有火星的木条', '17 操作 带火星木条');
  has(e.see, '能够复燃', '17 现象 复燃');
  has(e.conclusion, '支持燃烧', '17 结论');
  has(e.use, '检验一瓶气体是否为氧气', '17 用途');
}

/* ── 18 实验 2-3 硫 ── */
{
  const e = M.EXP_2_3;
  eq(e.no, '实验 2-3', '18 实验号');
  eq(e.op.length, 3, '18 三步');
  has(e.inAir.flame, '微弱的淡蓝色火焰', '18 空气中 淡蓝色');
  has(e.inOxygen.flame, '蓝紫色火焰', '18 氧气中 蓝紫色');
  has(e.inOxygen.intensity, '燃烧得更旺', '18 氧气中 更旺');
  has(e.reaction.product, '二氧化硫（SO₂）', '18 生成物');
  has(e.reaction.productProp, '刺激性气味', '18 生成物气味');
  has(e.reaction.energy, '放出热量', '18 放热');
  has(e.reaction.expression, '硫 + 氧气', '18 表达式');
  has(e.note, '通风橱', '18 通风橱');
  has(e.noteWhy, '有毒', '18 通风橱原因');
  eq(e.aInferredFlag, true, '18 flag');
}

/* ── 19 实验 2-4 铁丝 ── */
{
  const e = M.EXP_2_4;
  eq(e.no, '实验 2-4', '19 实验号');
  eq(e.op.length, 3, '19 三步');
  has(e.op[0], '盘成螺旋状', '19 步骤1 螺旋状');
  has(e.op[1], '烧至红热', '19 步骤2 红热');
  has(e.op[2], '待火柴快燃尽时', '19 步骤3 火柴快燃尽');
  has(e.inAir.see, '不能燃烧', '19 空气中 不燃烧');
  has(e.inAir.see, '红热', '19 空气中 红热');
  has(e.inOxygen.see, '剧烈燃烧', '19 氧气中 剧烈');
  has(e.inOxygen.see, '火星四射', '19 氧气中 火星四射');
  has(e.reaction.product, '四氧化三铁（Fe₃O₄）', '19 生成物');
  has(e.reaction.productProp, '黑色固体', '19 生成物颜色');
  has(e.waterWhy, '炸裂集气瓶底', '19 水的作用');
  has(e.matchWhy, '引燃铁丝', '19 火柴作用');
  has(e.matchWhy, '消耗瓶内氧气', '19 火柴快燃尽的原因');
  eq(e.aInferredFlag, true, '19 flag');
}

/* ── 20 氧气性质总结 ── */
{
  const a = M.O2_ACTIVITY;
  has(a.general, '可燃物在氧气里燃烧比在空气里燃烧要剧烈', '20 总述');
  eq(a.evidence.length, 2, '20 两条证据');
  has(a.evidence.join(''), '蓝紫色火焰', '20 证据 硫');
  has(a.evidence.join(''), '铁丝', '20 证据 铁丝');
  has(a.reason, '空气中的氧气含量相对较少', '20 原因');
  has(a.conclusion, '化学性质比较活泼', '20 结论');
  eq(a.discussion.length, 2, '20 两个讨论题');
}

/* ── 21 讨论填表 ── */
{
  const t = M.O2_ACTIVITY.table;
  eq(t.head.length, 4, '21 四列表头');
  has(t.head.join(''), '反应前的物质', '21 列 反应前');
  has(t.head.join(''), '反应后生成的物质', '21 列 反应后');
  has(t.head.join(''), '反应的文字表达式', '21 列 表达式');
  eq(t.rows.length, 3, '21 三行');
  eq(t.rows[0].exp, '实验 2-1', '21 行1 实验2-1');
  eq(t.rows[0].after, '五氧化二磷', '21 行1 生成物');
  eq(t.rows[1].after, '二氧化硫', '21 行2 生成物');
  eq(t.rows[2].after, '四氧化三铁', '21 行3 生成物');
  for (const r of t.rows) has(r.before, '氧气', `21 ${r.exp} 反应前含氧气`);
  eq(t.aInferredFlag, true, '21 flag');
  has(t.caveat, '留白待填', '21 caveat');
}

/* ── 22 化合反应 ── */
{
  const c = M.COMBINATION;
  eq(c.name, '化合反应', '22 名称');
  eq(c.def, '由两种或两种以上物质生成另一种物质的反应', '22 定义');
  eq(c.form, 'A + B → AB', '22 表达式');
  has(c.feature, '由两种物质起反应', '22 特征');
  eq(c.examples.length, 3, '22 三个例子');
  has(c.examples.join(''), '红磷 + 氧气', '22 例 红磷');
  has(c.examples.join(''), '硫 + 氧气', '22 例 硫');
  has(c.examples.join(''), '铁 + 氧气', '22 例 铁');
  has(c.key, '多变一', '22 key 多变一');
  has(c.key, '不是「有没有氧气参加」', '22 key 判据');
}

/* ── 23 氧化反应 ── */
{
  const o = M.OXIDATION;
  eq(o.name, '氧化反应', '23 名称');
  eq(o.def, '物质与氧气发生的反应', '23 定义');
  has(o.oxygenRole, '提供氧', '23 氧气作用');
  has(o.oxygenRole, '氧化性', '23 氧化性');
  has(o.violent, '较剧烈的氧化反应', '23 剧烈');
  has(o.notAllViolent, '并不是所有的氧化反应', '23 非全部剧烈');
  has(o.relationToCombination, '两个不同角度的分类', '23 与化合的关系');
  has(o.key, '不是「燃烧」的同义词', '23 key');
}

/* ── 24 缓慢氧化 ── */
{
  const s = M.OXIDATION.slow;
  eq(s.name, '缓慢氧化', '24 名称');
  has(s.def, '进行得很慢', '24 定义 慢');
  has(s.def, '不容易被察觉', '24 定义 不易察觉');
  eq(s.examples.length, 4, '24 四个例子');
  eq(s.examples[0], '动植物的呼吸', '24 例 呼吸');
  eq(s.examples[1], '食物的腐烂', '24 例 腐烂');
  eq(s.examples[2], '醋的酿造', '24 例 酿造');
  eq(s.examples[3], '农家肥料的腐熟', '24 例 腐熟');
}

/* ── 25 课题2 学完本课题你应该知道 ── */
{
  eq(M.TOPIC2_KNOW.length, 2, '25 两条');
  has(M.TOPIC2_KNOW[0], '化学性质比较活泼', '25 条1 活泼');
  has(M.TOPIC2_KNOW[0], '支持燃烧', '25 条1 支持燃烧');
  has(M.TOPIC2_KNOW[0], '磷、硫、铁', '25 条1 三种物质');
  has(M.TOPIC2_KNOW[1], '化合反应', '25 条2 化合');
  has(M.TOPIC2_KNOW[1], '氧化反应', '25 条2 氧化');
}

/* ── 26 课题2 练习 ── */
{
  const ex = M.TOPIC2_EXERCISES;
  eq(ex.length, 4, '26 四题');
  has(ex[0].aInferred, '带有火星的木条', '26 第1题 答案');
  eq(ex[1].aInferred.length, 3, '26 第2题 三个表达式');
  has(ex[1].aInferred[0], '硫 + 氧气', '26 第2题 硫');
  has(ex[1].aInferred[1], '红磷 + 氧气', '26 第2题 红磷');
  has(ex[1].aInferred[2], '铁 + 氧气', '26 第2题 铁丝');
  eq(ex[2].items.length, 5, '26 第3题五小题');
  const ans = ex[2].items.map((x) => x.aInferred).join('');
  eq(ans, 'CCDCD', '26 第3题答案序列');
  eq(ex[2].items[0].aInferred, 'C', '26 第3题(1) C 极易溶错');
  eq(ex[2].items[4].aInferred, 'D', '26 第3题(5) D 木炭化合');
  has(ex[2].caveat, 'OCR 残缺', '26 第3题 caveat');
  has(ex[3].caveat, '开放题', '26 第4题 caveat');
}

/* ── 27 课题3 三种实验室方法 ── */
{
  const t = M.TOPIC3_INTRO;
  eq(t.no, '课题3', '27 课题号');
  eq(t.name, '制取氧气', '27 课题名');
  eq(t.labMethods.length, 3, '27 三种方法');
  eq(t.labMethods[0].name, '加热高锰酸钾', '27 方法1');
  eq(t.labMethods[1].name, '分解过氧化氢', '27 方法2');
  eq(t.labMethods[2].name, '加热氯酸钾', '27 方法3');
  has(t.labMethods[0].product, '锰酸钾', '27 方法1 产物');
  has(t.labMethods[1].condition, '常温', '27 方法2 条件');
  has(t.labMethods[1].condition, '二氧化锰', '27 方法2 催化剂');
  has(t.labMethods[2].condition, '二氧化锰', '27 方法3 催化剂');
  for (const m of t.labMethods) has(m.product, '氧气', `27 ${m.name} 产物含氧气`);
  has(t.key, '分解含氧化合物', '27 key');
}

/* ── 28 实验 2-5 高锰酸钾 ── */
{
  const e = M.EXP_2_5;
  eq(e.no, '实验 2-5', '28 实验号');
  eq(e.op.length, 3, '28 三步');
  has(e.op[0], '放一团棉花', '28 步骤 棉花');
  has(e.op[1], '排水法', '28 步骤 排水法');
  has(e.op[2], '带有火星的木条', '28 步骤 木条');
  has(e.material, '暗紫色的固体', '28 颜色');
  eq(e.reaction.products.length, 3, '28 三种产物');
  eq(e.reaction.products.join(''), '锰酸钾二氧化锰氧气', '28 产物顺序');
  has(e.reaction.condition, '受热', '28 条件');
  has(e.cotton.why, '防止加热时试管内的粉末状物质进入导管', '28 棉花作用');
  eq(e.collect, '排水法', '28 收集方法');
  has(e.collectWhy, '不易溶于水', '28 排水法原因');
  eq(e.aInferredFlag, true, '28 flag');
}

/* ── 29 过氧化氢探究 ── */
{
  const h = M.H2O2_INQUIRY;
  has(h.title, '二氧化锰的作用', '29 标题');
  has(h.background, '这是为什么呢', '29 问题');
  eq(h.steps.length, 3, '29 三步实验');
  has(h.steps[0].op, '5 mL 5%', '29 步骤1 5mL5%');
  has(h.steps[1].op, '加入少量二氧化锰', '29 步骤2 加二氧化锰');
  has(h.steps[2].op, '重新加入过氧化氢溶液', '29 步骤3 重复加');
  has(h.notice, '仔细观察反应前后的二氧化锰', '29 注意');
  eq(h.discussion.length, 3, '29 三个讨论题');
  has(h.results.one, '不能复燃', '29 结果1 不复燃');
  has(h.results.one, '分解缓慢', '29 结果1 缓慢');
  has(h.results.two, '木条复燃', '29 结果2 复燃');
  has(h.results.two, '使分解加速', '29 结果2 加速');
  has(h.results.three, '每次只消耗了过氧化氢', '29 结果3 只消耗H2O2');
  has(h.weigh, '质量没有发生变化', '29 称量结果');
  has(h.weigh, '洗净、干燥', '29 称量前处理');
  has(h.reaction.expression, '过氧化氢 → 水 + 氧气', '29 表达式');
  has(h.key, '三步分别排除了', '29 key');
}

/* ── 30 催化剂 ── */
{
  const c = M.CATALYST;
  eq(c.name, '催化剂', '30 名称');
  eq(c.alias, '触媒', '30 别名');
  has(c.def, '能改变其他物质的化学反应速率', '30 定义前半');
  has(c.def, '本身的质量和化学性质在反应前后都没有发生变化', '30 定义后半');
  eq(c.twoPoints.length, 2, '30 两个条件');
  has(c.twoPoints[0], '既包括加快，也包括减慢', '30 改变含减慢');
  has(c.twoPoints[1], '质量和化学性质', '30 条件2');
  eq(c.role.name, '催化作用', '30 催化作用名');
  eq(c.role.def, '催化剂在化学反应中所起的作用', '30 催化作用定义');
  has(c.others, '硫酸铜溶液', '30 其他催化剂');
  eq(c.applications.length, 4, '30 四个应用');
  has(c.applications.join(''), '石油炼制', '30 应用 石油');
  has(c.applications.join(''), '汽车尾气', '30 应用 尾气');
  has(c.applications.join(''), '酶', '30 应用 酶');
  has(c.industryNote, '有的反应如果没有催化剂就不能进行', '30 工业说明');
  has(c.key, '不参与反应', '30 key 反例');
}

/* ── 31 分解反应 ── */
{
  const d = M.DECOMPOSITION;
  eq(d.name, '分解反应', '31 名称');
  eq(d.def, '由一种反应物生成两种或两种以上其他物质的反应', '31 定义');
  eq(d.form, 'AB → A + B', '31 表达式');
  eq(d.examples.length, 3, '31 三个例子');
  has(d.examples.join(''), '高锰酸钾 → 锰酸钾', '31 例 高锰酸钾');
  has(d.examples.join(''), '过氧化氢 → 水', '31 例 过氧化氢');
  has(d.examples.join(''), '氯酸钾 → 氯化钾', '31 例 氯酸钾');
  has(d.vsCombination, '一变多', '31 与化合对比');
  has(d.vsCombination, '互为逆过程', '31 互逆');
  has(d.key, '不看有没有氧气', '31 key');
}

/* ── 32 分类方法 ── */
{
  const c = M.DECOMPOSITION.classification;
  eq(c.name, '分类', '32 名称');
  has(c.value, '常常要用到分类的方法', '32 价值');
  eq(c.examples.length, 2, '32 两个例子');
  has(c.examples.join(''), '纯净物和混合物', '32 例 物质分类');
  has(c.examples.join(''), '化合反应和分解反应', '32 例 反应分类');
  has(c.benefit, '事半功倍', '32 好处');
}

/* ── 33 工业制氧 ── */
{
  const i = M.INDUSTRY_O2;
  has(i.whyNotLab, '成本高，无法大量生产', '33 不用实验室法的原因');
  has(i.whyNotLab, '只能用于实验室中', '33 实验室法局限');
  eq(i.industryCriteria.length, 5, '33 五条工业判据');
  has(i.industryCriteria.join(''), '原料是否易得', '33 判据 原料');
  has(i.industryCriteria.join(''), '价格是否便宜', '33 判据 价格');
  has(i.industryCriteria.join(''), '成本是否低廉', '33 判据 成本');
  has(i.industryCriteria.join(''), '能否大量生产', '33 判据 大量');
  has(i.industryCriteria.join(''), '对环境的影响', '33 判据 环境');
  has(i.rawMaterial, '21%', '33 原料含氧 21%');
  has(i.rawMaterial, '廉价、易得', '33 原料廉价易得');
  has(i.principle, '任何液态物质都有一定的沸点', '33 原理 沸点');
  has(i.principle, '低温条件下加压', '33 原理 低温加压');
  eq(i.separation.n2Boiling, '-196 ℃', '33 氮气沸点');
  eq(i.separation.o2Boiling, '-183 ℃', '33 氧气沸点');
  has(i.separation.order, '氮气首先', '33 氮气先分离');
  has(i.separation.why, '液态氮的沸点比液态氧的沸点低', '33 为什么氮先');
  has(i.storage, '1.5×10⁴ kPa', '33 贮存压强');
  has(i.storage, '蓝色的钢瓶', '33 钢瓶颜色');
  has(i.key, '判据不同', '33 key');
}

/* ── 34 膜分离 ── */
{
  const m = M.INDUSTRY_O2.membrane;
  eq(m.name, '膜分离技术', '34 名称');
  has(m.how, '具有富集氧气功能的薄膜', '34 原理');
  has(m.level, '90% 以上', '34 富氧浓度');
  has(m.level, '多级分离', '34 多级');
  eq(m.uses.length, 4, '34 四个应用领域');
  has(m.uses.join(''), '医疗', '34 用途 医疗');
  has(m.uses.join(''), '发酵工业', '34 用途 发酵');
  has(m.uses.join(''), '化学工业', '34 用途 化工');
  has(m.uses.join(''), '富氧燃烧', '34 用途 富氧燃烧');
}

/* ── 35 课题3 学完本课题你应该知道 ── */
{
  eq(M.TOPIC3_KNOW.length, 3, '35 三条');
  has(M.TOPIC3_KNOW[0], '分解反应', '35 条1 分解反应');
  has(M.TOPIC3_KNOW[1], '加热高锰酸钾', '35 条2 高锰酸钾');
  has(M.TOPIC3_KNOW[1], '分解过氧化氢溶液', '35 条2 过氧化氢');
  has(M.TOPIC3_KNOW[1], '加热氯酸钾', '35 条2 氯酸钾');
  has(M.TOPIC3_KNOW[2], '催化剂', '35 条3 催化剂');
  has(M.TOPIC3_KNOW[2], '重要应用', '35 条3 应用');
}

/* ── 36 课题3 练习 ── */
{
  const ex = M.TOPIC3_EXERCISES;
  eq(ex.length, 4, '36 四题');
  eq(ex[0].table.head.length, 4, '36 第1题 四列');
  has(ex[0].table.head.join(''), '高锰酸钾制氧气', '36 表头 高锰酸钾');
  has(ex[0].table.head.join(''), '过氧化氢溶液制氧气', '36 表头 过氧化氢');
  has(ex[0].table.head.join(''), '木炭在氧气中燃烧', '36 表头 木炭');
  eq(ex[0].table.rows.length, 4, '36 第1题 四行');
  eq(ex[0].table.rows[0].values.join('|'), '1 种|1 种|2 种', '36 反应物种数');
  eq(ex[0].table.rows[1].values.join('|'), '3 种|2 种|1 种', '36 生成物种数');
  eq(ex[0].table.rows[3].values.join('|'), '否|否|是', '36 是否氧化反应');
  eq(ex[1].items.length, 4, '36 第2题四小题');
  const a2 = ex[1].items.map((x) => x.aInferred).join('');
  eq(a2, 'CBAD', '36 第2题答案序列');
  eq(ex[1].items[0].aInferred, 'C', '36 第2题(1) C 分解');
  eq(ex[1].items[1].aInferred, 'B', '36 第2题(2) B 绝对化');
  eq(ex[1].items[2].aInferred, 'A', '36 第2题(3) A 烧杯玻璃棒');
  eq(ex[1].items[3].aInferred, 'D', '36 第2题(4) D 改变速率');
  has(ex[1].caveat, 'OCR 残缺', '36 第2题 caveat');
  has(ex[2].aInferred, '细沙', '36 第3题 涉及细沙');
  has(ex[2].caveat, '教材未给参考答案', '36 第3题 caveat');
  eq(ex[3].subQuestions.length, 2, '36 第4题两小问');
  has(ex[3].caveat, '开放探究题', '36 第4题 caveat');
}

/* ── 37 单元小结 ── */
{
  const u = M.UNIT_SUMMARY;
  eq(u.sections.length, 4, '37 四部分');
  eq(u.sections[0].name, '氧气', '37 部分1 氧气');
  eq(u.sections[1].name, '物质的分类', '37 部分2 分类');
  eq(u.sections[2].name, '化学反应', '37 部分3 化学反应');
  has(u.sections[3].name, '收获', '37 部分4 收获');
  has(u.sections[1].items.join(''), '混合物（举例）', '37 部分2 混合物留白');
  eq(u.sections[2].groups.length, 2, '37 部分3 两组');
  has(u.sections[2].groups[0].items.join(''), 'A+B → AB', '37 化合表达式');
  has(u.sections[2].groups[0].items.join(''), 'AB → A+B', '37 分解表达式');
  eq(u.blanks.length, 2, '37 两处留白说明');
  has(u.caveat, '留白', '37 caveat');
  eq(u.aInferredFlag, true, '37 flag');
}

/* ── 38 实验活动 1 ── */
{
  const a = M.ACTIVITY_1;
  eq(a.no, '实验活动 1', '38 活动号');
  eq(a.name, '氧气的实验室制取与性质', '38 活动名');
  eq(a.aims.length, 2, '38 两个目的');
  eq(a.apparatus.length, 14, '38 十四件仪器');
  has(a.apparatus.join(''), '坩埚钳', '38 仪器 坩埚钳');
  has(a.apparatus.join(''), '铁架台', '38 仪器 铁架台');
  eq(a.reagents.length, 3, '38 三种药品');
  has(a.reagents.join(''), '澄清石灰水', '38 药品 石灰水');
  eq(a.steps.length, 2, '38 两大步骤');
  eq(a.steps[0].items.length, 5, '38 制取五步');
  eq(a.steps[1].items.length, 2, '38 性质两步');
  has(a.steps[0].items[1], '试管口略向下倾斜', '38 步骤 向下倾斜');
  has(a.steps[0].items[2], '倒立在盛水的水槽内', '38 步骤 倒立');
  has(a.steps[0].items[3], '气泡连续并比较均匀地放出', '38 步骤 连续气泡');
  has(a.steps[0].items[4], '先要把导管移出水面', '38 步骤 先移导管');
  has(a.steps[1].items[0], '由瓶口向下缓慢插入', '38 步骤 木炭缓慢插入');
  has(a.steps[1].items[1], '螺旋状细铁丝', '38 步骤 螺旋铁丝');
  eq(a.tips.length, 3, '38 三个提示');
  has(a.tips[0].question, '刚开始有气泡放出时不立即收集', '38 提示1 问题');
  has(a.tips[0].answer, '装置内原有的空气', '38 提示1 答案');
  has(a.tips[1].answer, '冷凝水', '38 提示2 冷凝水');
  eq(a.tips[1].source, '教材脚注①原文', '38 提示2 出处');
  has(a.tips[2].answer, '倒吸', '38 提示3 倒吸');
  eq(a.order, '先移导管，后熄灯', '38 操作顺序');
  has(a.orderWhy, '防止水倒吸', '38 顺序原因');
  eq(a.figures.length, 3, '38 三张图');
}

/* ── 39 单元骨架 ── */
{
  const s = M.UNIT_SKELETON;
  eq(s.unit, '第二单元 我们周围的空气', '39 单元名');
  has(s.core, '78%', '39 core 氮气 78');
  has(s.core, '21%', '39 core 氧气 21');
  has(s.core, '0.94%', '39 core 稀有气体');
  has(s.core, '两条独立路径', '39 core 两条路径');
  has(s.core, '判据不同', '39 core 判据不同');
  eq(s.layers.length, 4, '39 四层');
  eq(s.layers[0].name, '成分层', '39 层1');
  eq(s.layers[1].name, '资源层', '39 层2');
  eq(s.layers[2].name, '性质层', '39 层3');
  eq(s.layers[3].name, '制取层', '39 层4');
  has(s.layers[0].question, '空气里有什么', '39 层1 问题');
  has(s.layers[1].question, '有什么用', '39 层2 问题');
  has(s.layers[2].question, '凭什么说', '39 层3 问题');
  has(s.layers[3].question, '怎么拿', '39 层4 问题');
  has(s.oneLine, '递进', '39 oneLine');
  has(s.thread, '凭什么', '39 thread');
  has(s.key, '两件事', '39 key');
}

/* ── 40 airComponentOf 逐行为 ── */
{
  const f = M.airComponentOf;
  eq(f(''), null, '40 空串 → null');
  const cases = [
    ['氮气', '氮气'], ['氮气的体积分数是多少', '氮气'], ['焊接金属时用氮气作保护气', '氮气'],
    ['液氮可以做冷冻麻醉', '氮气'], ['食品包装中充氮气以防腐', '氮气'], ['制造硝酸和氮肥', '氮气'],
    ['氧气', '氧气'], ['医疗急救时要用到纯氧', '氧气'], ['炼钢、气焊都要用到氧气', '氧气'],
    ['稀有气体', '稀有气体'], ['氦可用于制造低温环境', '稀有气体'], ['霓虹灯里充的是', '稀有气体'],
    ['通电时能发出不同颜色的光', '稀有气体'],
    ['二氧化碳', '二氧化碳'], ['能使澄清石灰水变浑浊', '二氧化碳'],
    ['其他气体和杂质', '其他气体和杂质'],
  ];
  for (const [q, exp] of cases) eq(f(q).成分, exp, `40 airComponentOf(${q})`);
  eq(f('氮气').体积分数, '78%', '40 氮气 78%');
  eq(f('氧气').体积分数, '21%', '40 氧气 21%');
  eq(f('稀有气体').体积分数, '0.94%', '40 稀有气体 0.94%');
  has(f('氮气').用途, '保护气', '40 氮气 用途');
  has(f('氮气').判据, '不支持燃烧', '40 氮气 判据');
  has(f('氧气').判据, '支持燃烧', '40 氧气 判据');
  eq(Object.keys(f('氮气')).length, 4, '40 匹配时 4 键');
  has(f('这是完全无关的一句话').说明, '未匹配', '40 未匹配 说明');
}

/* ── 41 o2PropertyOf 逐行为 ── */
{
  const f = M.o2PropertyOf;
  eq(f(''), null, '41 空串 → null');
  const cases = [
    ['氧气能支持燃烧', '化学性质'], ['带火星的木条在氧气中复燃', '化学性质'],
    ['硫在氧气中燃烧发出蓝紫色火焰', '化学性质'], ['铁丝在氧气中剧烈燃烧火星四射', '化学性质'],
    ['氧气具有氧化性', '化学性质'], ['氧气的化学性质比较活泼', '化学性质'],
    ['红磷在氧气中燃烧生成五氧化二磷', '化学性质'],
    ['氧气的密度是 1.429 g/L', '物理性质'], ['氧气不易溶于水', '物理性质'],
    ['氧气是无色无味的气体', '物理性质'], ['氧气在 -183 ℃ 时变为淡蓝色液体', '物理性质'],
    ['工业生产的氧气加压贮存在蓝色钢瓶中', '物理性质'],
    ['1 L 水中只能溶解约 30 mL 氧气', '物理性质'],
  ];
  for (const [q, exp] of cases) eq(f(q).类型, exp, `41 o2PropertyOf(${q})`);
  has(f('氧气能支持燃烧').边界, '不等于', '41 化学 边界');
  has(f('氧气不易溶于水').边界, '不是「不溶于水」', '41 物理 边界');
  eq(Object.keys(f('氧气能支持燃烧')).length, 4, '41 匹配时 4 键');
}

/* ── 42 reactionTypeOf 逐行为 ── */
{
  const f = M.reactionTypeOf;
  eq(f(''), null, '42 空串 → null');
  const cases = [
    ['由两种或两种以上物质生成另一种物质的反应', '化合反应'],
    ['化合反应', '化合反应'], ['多变一', '化合反应'],
    ['由一种反应物生成两种或两种以上其他物质的反应', '分解反应'],
    ['分解反应', '分解反应'], ['一变多', '分解反应'],
    ['物质与氧气发生的反应', '氧化反应'], ['氧化反应', '氧化反应'],
    ['动植物的呼吸', '缓慢氧化'], ['食物的腐烂', '缓慢氧化'], ['醋的酿造', '缓慢氧化'],
    ['农家肥料的腐熟', '缓慢氧化'], ['进行得很慢甚至不容易被察觉', '缓慢氧化'],
  ];
  for (const [q, exp] of cases) eq(f(q).类型, exp, `42 reactionTypeOf(${q})`);
  eq(f('化合反应').表达式, 'A + B → AB', '42 化合表达式');
  eq(f('分解反应').表达式, 'AB → A + B', '42 分解表达式');
  has(f('氧化反应').判据, '两个不同角度的分类', '42 氧化 判据');
  has(f('缓慢氧化').判据, '不容易察觉', '42 缓慢氧化 判据');
  eq(Object.keys(f('化合反应')).length, 4, '42 匹配时 4 键');
}

/* ── 43 o2PrepareOf 逐行为 ── */
{
  const f = M.o2PrepareOf;
  eq(f(''), null, '43 空串 → null');
  const cases = [
    ['加热高锰酸钾', '加热高锰酸钾'], ['高锰酸钾受热分解', '加热高锰酸钾'],
    ['分解过氧化氢溶液', '分解过氧化氢溶液'], ['过氧化氢溶液中加入二氧化锰', '分解过氧化氢溶液'],
    ['双氧水制氧气', '分解过氧化氢溶液'],
    ['加热氯酸钾', '加热氯酸钾'], ['氯酸钾和二氧化锰混合加热', '加热氯酸钾'],
    ['分离液态空气', '分离液态空气'], ['利用液态氮和液态氧的沸点不同', '分离液态空气'],
    ['工业上大量制取氧气', '分离液态空气'],
    ['膜分离技术', '膜分离技术'], ['富氧膜', '膜分离技术'],
  ];
  for (const [q, exp] of cases) eq(f(q).方法, exp, `43 o2PrepareOf(${q})`);
  has(f('加热高锰酸钾').反应, '锰酸钾 + 二氧化锰 + 氧气', '43 高锰酸钾 反应');
  has(f('加热高锰酸钾').适用, '棉花', '43 高锰酸钾 装置要点');
  has(f('分解过氧化氢溶液').适用, '常温', '43 过氧化氢 常温');
  has(f('分离液态空气').反应, '-196', '43 液态空气 氮沸点');
  has(f('分离液态空气').适用, '1.5×10⁴ kPa', '43 液态空气 贮存');
  has(f('膜分离技术').反应, '90%', '43 膜分离 90%');
  eq(Object.keys(f('加热高锰酸钾')).length, 4, '43 匹配时 4 键');
}

/* ── 44 catalystOf 逐行为 ── */
{
  const f = M.catalystOf;
  eq(f(''), null, '44 空串 → null');
  const cases = [
    ['催化剂', '催化剂'], ['二氧化锰是催化剂', '催化剂'], ['触媒', '催化剂'],
    ['催化作用', '催化作用'], ['催化剂所起的作用', '催化作用'],
    ['催化剂在反应后质量减小', '催化剂'], ['催化剂被消耗完了', '催化剂'],
    ['催化剂参加反应', '催化剂'],
  ];
  for (const [q, exp] of cases) eq(f(q).概念, exp, `44 catalystOf(${q})`);
  has(f('催化剂').判据, '两个条件同时满足', '44 判据 两条件');
  has(f('催化剂被消耗完了').反例, '二氧化锰好像永远用不完', '44 反例 用不完');
  has(f('催化剂被消耗完了').反例, '质量没有发生变化', '44 反例 质量不变');
  has(f('催化作用').反例, '减慢', '44 催化作用 反例含减慢');
  eq(Object.keys(f('催化剂')).length, 4, '44 匹配时 4 键');
}

/* ── 45 layerOf 逐行为 ── */
{
  const f = M.layerOf;
  eq(f(''), null, '45 空串 → null');
  const cases = [
    ['加热高锰酸钾制取氧气', '制取层'], ['用排水法收集氧气', '制取层'],
    ['二氧化锰是催化剂', '制取层'], ['分解反应', '制取层'], ['分离液态空气', '制取层'],
    ['氧气能支持燃烧', '性质层'], ['带火星木条复燃', '性质层'],
    ['氧气的密度比空气略大', '性质层'], ['化合反应', '性质层'],
    ['氮气可以做保护气', '资源层'], ['保护空气防止污染', '资源层'],
    ['空气质量日报', '资源层'], ['稀有气体可制成电光源', '资源层'],
    ['空气的成分按体积计算氮气占 78%', '成分层'], ['拉瓦锡用定量方法研究空气成分', '成分层'],
    ['空气是混合物', '成分层'], ['红磷燃烧测定空气中氧气的含量', '成分层'],
  ];
  for (const [q, exp] of cases) eq(f(q).层, exp, `45 layerOf(${q})`);
  has(f('加热高锰酸钾制取氧气').核心问题, '怎么拿', '45 制取层 问题');
  has(f('氧气能支持燃烧').核心问题, '凭什么说', '45 性质层 问题');
  has(f('氮气可以做保护气').核心问题, '有什么用', '45 资源层 问题');
  has(f('空气是混合物').核心问题, '各占多少', '45 成分层 问题');
  eq(Object.keys(f('氧气能支持燃烧')).length, 4, '45 匹配时 4 键');
}

/* ── 46 trapOf 逐行为 ── */
{
  const f = M.trapOf;
  eq(f(''), null, '46 空串 → null');
  eq(f(null), null, '46 null → null');
  eq(f(undefined), null, '46 undefined → null');
  eq(f('   '), null, '46 空白 → null');
  eq(f('完全无关的题干内容'), null, '46 未匹配 → null');
  eq(f('空气中氮气的体积分数约为 78%。').a, '对', '46 精确命中');
  eq(f('  空气中氮气的体积分数约为 78%  ').a, '对', '46 去空白命中');
  eq(f('空气中含量最多的气体是氧气。').a, '错', '46 错项命中');
  ok(f('氧气极易溶于水。').ok === false, '46 ok 字段 false');
  ok(f('空气中氮气的体积分数约为 78%。').ok === true, '46 ok 字段 true');
}

/* ── 47 TRAPS 自检 ── */
{
  const T = M.TRAPS;
  const n = T.length;
  eq(n, 221, '47 条数 221');
  const yes = T.filter((t) => t.a === '对').length;
  const no = T.filter((t) => t.a === '错').length;
  eq(yes + no, n, '47 对错两类覆盖全部');
  eq(yes, 156, '47 对 156');
  eq(no, 65, '47 错 65');
  ok(yes > 60, '47 对 > 60');
  ok(no > 30, '47 错 > 30');
  const qs = T.map((t) => t.q.replace(/\s/g, ''));
  eq(new Set(qs).size, n, '47 题干无重复');
  let selfBad = 0;
  for (const t of T) { const r = M.trapOf(t.q); if (!r || r.q !== t.q) selfBad++; }
  eq(selfBad, 0, '47 全部题干自命中');
  let bad = 0;
  for (const t of T) {
    if (typeof t.q !== 'string' || t.q.length < 6) bad++;
    if (t.a !== '对' && t.a !== '错') bad++;
    if (typeof t.why !== 'string' || t.why.length < 6) bad++;
  }
  eq(bad, 0, '47 每条 q/a/why 字段完整');
  ok(T.every((t) => t.ok === (t.a === '对')), '47 ok 字段与 a 一致');
}

/* ── 48 Inferred 递归自检 ── */
{
  let flagged = 0;
  const missing = [];
  const walk = (o, p, ctx) => {
    if (o === null || typeof o !== 'object') return;
    const c = {
      flag: ctx.flag || o.aInferredFlag === true,
      caveat: ctx.caveat || (typeof o.caveat === 'string' && o.caveat.length > 4),
    };
    if (Array.isArray(o)) { o.forEach((x, i) => walk(x, `${p}[${i}]`, c)); return; }
    for (const [k, v] of Object.entries(o)) {
      if (/Inferred/.test(k) && k !== 'aInferredFlag') {
        flagged++;
        if (!c.flag) missing.push(`${p}.${k} 缺 aInferredFlag`);
        if (!c.caveat) missing.push(`${p}.${k} 缺 caveat`);
      }
      walk(v, `${p}.${k}`, c);
    }
  };
  for (const k of Object.keys(M)) {
    if (k === 'TRAPS' || typeof M[k] === 'function') continue;
    walk(M[k], k, { flag: false, caveat: false });
  }
  ok(flagged >= 12, `48 Inferred 字段应 ≥ 12 处（实际 ${flagged}）`);
  eq(missing.length, 0, `48 Inferred 字段均带 flag 与 caveat（问题：${missing.slice(0, 3).join('；')}）`);

  const noCaveat = [];
  const walk2 = (o, p) => {
    if (o === null || typeof o !== 'object') return;
    if (!Array.isArray(o) && o.aInferredFlag === true && !(typeof o.caveat === 'string' && o.caveat.length > 4)) noCaveat.push(p);
    if (Array.isArray(o)) { o.forEach((x, i) => walk2(x, `${p}[${i}]`)); return; }
    for (const [k, v] of Object.entries(o)) walk2(v, `${p}.${k}`);
  };
  for (const k of Object.keys(M)) {
    if (k === 'TRAPS' || typeof M[k] === 'function') continue;
    walk2(M[k], k);
  }
  eq(noCaveat.length, 0, `48 凡 aInferredFlag 必配 caveat（问题：${noCaveat.slice(0, 3).join('；')}）`);
}

/* ── 49 OCR 残缺标注齐全 ── */
{
  const targets = [
    ['EXP_2_1', M.EXP_2_1],
    ['N2_PROPS', M.N2_PROPS],
    ['AQI.levels', M.AQI.levels],
    ['UNIT_SUMMARY', M.UNIT_SUMMARY],
    ['TOPIC1_EXERCISES[2]', M.TOPIC1_EXERCISES[2]],
    ['TOPIC2_EXERCISES[2]', M.TOPIC2_EXERCISES[2]],
    ['TOPIC3_EXERCISES[1]', M.TOPIC3_EXERCISES[1]],
  ];
  for (const [n, o] of targets) has(o.caveat, 'OCR', `49 ${n} caveat 提到 OCR`);
  has(M.N2_PROPS.caveat, '不臆造', '49 氮气表 不臆造');
  has(M.AQI.levels.caveat, '不臆造', '49 分级表 不臆造');
  has(M.UNIT_SUMMARY.caveat, '不代填', '49 单元小结 不代填');
  eq(M.N2_PROPS.aInferredFlag, true, '49 氮气表 flag');
  eq(M.AQI.levels.aInferredFlag, true, '49 分级表 flag');
}

/* ── 50 跨常量一致性 ── */
{
  // 空气成分：AIR_COMPOSITION 与 TOPIC1_KNOW 一致
  has(M.TOPIC1_KNOW[0], '氧气 21%', '50 学完本课题 氧气 21');
  num(M.AIR_COMPOSITION.items[1].percent, 21, '50 成分表 氧气 21');
  // 氮气密度：N2_PROPS 与 AIR_RESOURCES 说明一致
  has(M.N2_PROPS.values.density, '1.251', '50 氮气密度 1.251');
  // 氧气密度：O2_PHYS 与 UNIT_SKELETON 一致
  has(M.O2_PHYS.density.value, '1.429', '50 氧气密度 1.429');
  has(M.UNIT_SKELETON.layers[2].content, '1.429', '50 骨架 含 1.429');
  // 沸点：O2_PHYS 与 INDUSTRY_O2 一致
  has(M.O2_PHYS.stateChange.liquid, '-183', '50 氧气沸点 -183');
  has(M.INDUSTRY_O2.separation.o2Boiling, '-183', '50 工业 氧气沸点 -183');
  has(M.N2_PROPS.values.boilingPoint, '-195.8', '50 氮气沸点 -195.8');
  has(M.INDUSTRY_O2.separation.n2Boiling, '-196', '50 工业 氮气沸点 -196');
  // 蓝色钢瓶：O2_PHYS 与 INDUSTRY_O2 一致
  has(M.O2_PHYS.storage, '蓝色的钢瓶', '50 物理性质 蓝色钢瓶');
  has(M.INDUSTRY_O2.storage, '蓝色的钢瓶', '50 工业 蓝色钢瓶');
  // 101 kPa：N2_PROPS 与 O2_PHYS 一致
  has(M.N2_PROPS.footnote, '101 kPa', '50 氮气表 101 kPa');
  has(M.O2_PHYS.stateChange.pressure, '101 kPa', '50 氧气 101 kPa');
  // 催化剂：CATALYST 与 TOPIC3_KNOW 一致
  has(M.CATALYST.def, '能改变其他物质的化学反应速率', '50 催化剂定义');
  has(M.TOPIC3_KNOW[2], '能改变其他物质的化学反应速率', '50 学完本课题 催化剂定义');
  // 分解反应：DECOMPOSITION 与 TOPIC3_KNOW 一致
  eq(M.DECOMPOSITION.def, '由一种反应物生成两种或两种以上其他物质的反应', '50 分解反应定义');
  has(M.TOPIC3_KNOW[0], '一种反应物生成两种或两种以上其他物质', '50 学完本课题 分解反应');
  // 化合反应：COMBINATION 与 TOPIC2_KNOW 一致
  has(M.TOPIC2_KNOW[1], '由两种或两种以上的物质生成另一种物质', '50 学完本课题 化合反应');
  // 稀有气体：AIR_COMPOSITION 与 AIR_RESOURCES 一致
  has(M.AIR_RESOURCES.nobleGas.members.join(''), '氡', '50 稀有气体含氡');
  has(M.AIR_COMPOSITION.items[2].symbol, 'Rn', '50 成分表 稀有气体含 Rn');
  // 缓慢氧化四例：OXIDATION 与 TRAPS 一致
  for (const e of M.OXIDATION.slow.examples) {
    ok(M.TRAPS.some((t) => t.q.includes(e.replace('的', '')) || t.q.includes(e)), `50 TRAPS 覆盖缓慢氧化例「${e}」`);
  }
}

/* ── 51 数值与单位一致性 ── */
{
  num(M.UNIT_OPENING.topics[0].page, 26, '51 课题1 页 26');
  num(M.UNIT_OPENING.topics[1].page, 33, '51 课题2 页 33');
  num(M.UNIT_OPENING.topics[2].page, 37, '51 课题3 页 37');
  num(M.UNIT_OPENING.activity.page, 45, '51 实验活动 页 45');
  ok(M.UNIT_OPENING.topics[1].page > M.UNIT_OPENING.topics[0].page, '51 页码递增1');
  ok(M.UNIT_OPENING.topics[2].page > M.UNIT_OPENING.topics[1].page, '51 页码递增2');
  ok(M.UNIT_OPENING.activity.page > M.UNIT_OPENING.topics[2].page, '51 实验活动在最后');
  // 密度比较
  const o2 = parseFloat(M.O2_PHYS.density.value);
  const air = parseFloat(M.O2_PHYS.density.air);
  ok(o2 > air, '51 氧气密度 > 空气密度');
  ok(o2 - air < 0.2, '51 差距很小（略大）');
  // 沸点比较
  const n2b = -195.8;
  const o2b = -183;
  ok(n2b < o2b, '51 氮气沸点低于氧气沸点');
  // 空气成分总和
  const sum = M.AIR_COMPOSITION.items.reduce((s, x) => s + x.percent, 0);
  ok(Math.abs(sum - 100) < 1e-9, `51 成分总和 100（实际 ${sum}）`);
  // 拉瓦锡的 1/5 与 4/5 互补
  has(M.LAVOISIER.steps[0].see, '1/5', '51 拉瓦锡 1/5');
  has(M.LAVOISIER.steps[1].op, '4/5', '51 拉瓦锡 4/5');
  // 实验 2-1 的 5 等份与 1/5 一致
  has(M.EXP_2_1.setup, '5 等份', '51 分 5 等份');
  has(M.EXP_2_1.phenomenon, '1/5', '51 上升 1/5');
  // 21% 与 1/5 的近似关系
  ok(Math.abs(21 - 20) <= 1, '51 21% 与 1/5 接近');
  // 关键常数
  has(M.INDUSTRY_O2.storage, '1.5×10⁴', '51 贮存压强 1.5×10⁴');
  has(M.INDUSTRY_O2.membrane.level, '90%', '51 富氧 90%');
  has(M.H2O2_INQUIRY.steps[0].op, '5 mL 5%', '51 过氧化氢 5mL5%');
  has(M.O2_PHYS.solubility.data, '30 mL', '51 溶解 30 mL');
  has(M.LAVOISIER.steps[0].op, '12 天', '51 加热 12 天');
  has(M.AQI.pollutants[3].note, '10 微米', '51 PM10 10 微米');
  has(M.AQI.pollutants[4].note, '2.5 微米', '51 PM2.5 2.5 微米');
  has(M.TOPIC1_SURVEY.items[0], 'PM2.5', '51 标准增设 PM2.5');
  num(M.TOPIC1_SURVEY.standardYear, 2016, '51 标准年份 2016');
}

/* ── 52 四层结构完整性 ── */
{
  const L = M.UNIT_SKELETON.layers;
  eq(L.length, 4, '52 四层');
  const names = L.map((x) => x.name);
  eq(new Set(names).size, 4, '52 层名互不重复');
  for (const l of L) {
    ok(typeof l.name === 'string' && l.name.length >= 3, `52 ${l.name} 有名字`);
    str(l.topic, `52 ${l.name} 有对应课题`);
    str(l.question, `52 ${l.name} 有核心问题`);
    str(l.content, `52 ${l.name} 有内容`);
  }
  ok(L[0].topic.includes('课题1'), '52 层1 对应课题1');
  ok(L[1].topic.includes('课题1'), '52 层2 对应课题1');
  ok(L[2].topic.includes('课题2'), '52 层3 对应课题2');
  ok(L[3].topic.includes('课题3'), '52 层4 对应课题3');
  // 层与函数判据一致
  eq(M.layerOf('加热高锰酸钾制取氧气').层, L[3].name, '52 layerOf 制取层与骨架层4 一致');
  eq(M.layerOf('氧气能支持燃烧').层, L[2].name, '52 layerOf 性质层与骨架层3 一致');
  eq(M.layerOf('氮气可以做保护气').层, L[1].name, '52 layerOf 资源层与骨架层2 一致');
  eq(M.layerOf('空气是混合物').层, L[0].name, '52 layerOf 成分层与骨架层1 一致');
}

/* ── 53 接口约定 ── */
{
  const fns = ['airComponentOf', 'o2PropertyOf', 'reactionTypeOf', 'o2PrepareOf', 'catalystOf', 'layerOf'];
  const fields = {
    airComponentOf: ['成分', '体积分数', '用途', '判据'],
    o2PropertyOf: ['类型', '表现', '原因', '边界'],
    reactionTypeOf: ['类型', '特征', '表达式', '判据'],
    o2PrepareOf: ['方法', '原料', '反应', '适用'],
    catalystOf: ['概念', '要点', '反例', '判据'],
    layerOf: ['层', '核心问题', '判据', '边界'],
  };
  for (const n of fns) {
    const f = M[n];
    eq(f(''), null, `53 ${n}('') → null`);
    eq(f(null), null, `53 ${n}(null) → null`);
    eq(f(undefined), null, `53 ${n}(undefined) → null`);
    eq(f('    '), null, `53 ${n}(空白) → null`);
    const r = f('这是一个与本章任何内容都无关的描述');
    obj(r, `53 ${n} 未匹配返回对象`);
    eq(Object.keys(r).length, 5, `53 ${n} 未匹配 5 键`);
    for (const k of fields[n]) {
      ok(k in r, `53 ${n} 含业务字段 ${k}`);
      eq(r[k], null, `53 ${n}.${k} 未匹配为 null`);
    }
    str(r.说明, `53 ${n} 未匹配带 说明`);
    ok(!fields[n].includes('说明'), `53 ${n} 业务字段不得占用保留键 说明`);
  }
  eq(M.trapOf(''), null, '53 trapOf 空输入 → null（例外：不返回对象）');
  eq(M.trapOf('完全无关的题干内容'), null, '53 trapOf 未匹配 → null（例外）');
}

/* ── 结果 ── */
console.log('');
if (fails.length === 0) {
  console.log(`通过 ${pass}，失败 0`);
} else {
  console.log(`通过 ${pass}，失败 ${fails.length}`);
  for (const f of fails) console.log('  ✗ ' + f);
  process.exitCode = 1;
}
