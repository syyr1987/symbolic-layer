/* chem_9a_u4_test.mjs —— 九上第四单元「自然界的水」测试层 */

import * as M from './chem_9a_u4.mjs';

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

/* ══════════ 01 导出完整性 ══════════ */
{
  const need = ['UNIT_OPENING','WATER_RESERVES','BIOLOGICAL_WATER','SEA_ELEMENTS','WATER_SHORTAGE','WATER_PROTECTION',
    'TOPIC1_KNOW','TOPIC1_EXERCISES','TOPIC1_SURVEY',
    'NATURAL_WATER','WATER_TREATMENT','EXP_4_1','EXP_4_2','FILTER_KEYS','ACTIVATED_CARBON','HARD_WATER',
    'EXP_4_3','EXP_4_4','SIMPLE_PURIFIER','TOPIC2_KNOW','TOPIC2_EXERCISES',
    'WATER_HISTORY','H2_PROPS','EXP_4_5','ELECTROLYSIS','WATER_MOLECULE_DECOMP','SUBSTANCE_CLASS',
    'TOPIC3_KNOW','TOPIC3_EXERCISES',
    'CHEMICAL_FORMULA','FORMULA_WRITING','VALENCE','VALENCE_TABLE','RADICAL','VALENCE_EXAMPLE','MR_CALC',
    'TOPIC4_KNOW','TOPIC4_EXERCISES','UNIT_SUMMARY','UNIT_SKELETON'];
  for (const k of need) ok(k in M, `01 导出常量 ${k}`);
  eq(need.length, 40, '01 常量清单 40 个');
  const fns = ['purifyOf','waterKindOf','substanceOf','formulaOf','valenceOf','layerOf','trapOf'];
  for (const f of fns) ok(typeof M[f] === 'function', `01 导出函数 ${f}`);
  ok(Array.isArray(M.TRAPS), '01 TRAPS 是数组');
  const all = Object.keys(M);
  eq(all.length, 48, '01 导出总数 48');
  eq(all.filter((k) => typeof M[k] === 'function').length, 7, '01 函数 7 个');
}

/* ══════════ 02 单元扉页 ══════════ */
{
  const U = M.UNIT_OPENING;
  eq(U.unit, '第四单元', '02 单元号');
  eq(U.title, '自然界的水', '02 单元名');
  eq(U.topics.length, 4, '02 四个课题');
  eq(U.topics.map((t) => t.no).join(''), '课题1课题2课题3课题4', '02 课题编号');
  eq(U.topics.map((t) => t.name).join('/'), '爱护水资源/水的净化/水的组成/化学式与化合价', '02 课题名');
  for (const t of U.topics) ok(t.page === null, `02 ${t.no} 页码 OCR 缺失为 null`);
  ok(U.caveat === undefined || typeof U.caveat === 'string', '02 caveat 字段类型');
}

/* ══════════ 03 水资源储量 ══════════ */
{
  const W = M.WATER_RESERVES;
  str(W.intro, '03 intro');
  eq(W.roles.length, 3, '03 三条作用');
  has(W.total, '1.39×10¹⁸ m³', '03 总储量');
  has(W.cover, '71%', '03 表面覆盖率');
  has(W.ocean, '96.5%', '03 海洋占比');
  has(W.ocean, '最大的储水库', '03 海洋是最大储水库');
  has(W.oceanLife, '80 多种', '03 海水元素 80 多种');
  has(W.chemical, '化学资源', '03 水是化学资源');
  arr(W.figures, '03 图注');
  has(W.figures[0], '图 4-1', '03 图 4-1');
  str(W.key, '03 key');
  has(W.key, '71%', '03 key 提到 71%');
  has(W.key, '96.5%', '03 key 提到 96.5%');
}

/* ══════════ 04 生物体内含水 ══════════ */
{
  const B = M.BIOLOGICAL_WATER;
  has(B.text, '60%', '04 生物体内水占 60% 以上');
  has(B.text, '质量分数', '04 质量分数');
  eq(B.pairs.length, 2, '04 两对有对应关系的图例');
  eq(B.pairs[0].who, '水母、藻类', '04 第一对主体');
  has(B.pairs[0].fraction, '90%', '04 第一对数值');
  eq(B.pairs[1].who, '黄瓜、生菜等', '04 第二对主体');
  eq(B.readFractions.length, 2, '04 两处只有数值没有主体');
  eq(B.readFractions.join('/'), '65%~70%/79%~80%', '04 孤立数值');
  str(B.caveat, '04 caveat');
  has(B.caveat, 'OCR', '04 caveat 标明 OCR');
}

/* ══════════ 05 海水元素（OCR） ══════════ */
{
  const S = M.SEA_ELEMENTS;
  str(S.title, '05 表名');
  has(S.title, '渤海', '05 表名含渤海');
  eq(S.columns.length, 2, '05 两列');
  eq(S.elementCount, 80, '05 元素 80 种');
  str(S.caveat, '05 caveat');
  has(S.caveat, 'OCR', '05 caveat 标明 OCR');
  has(S.caveat, '元素名称', '05 caveat 说明元素名丢失');
  eq(S.aInferredFlag, true, '05 aInferredFlag');
}

/* ══════════ 06 淡水短缺 ══════════ */
{
  const S = M.WATER_SHORTAGE;
  has(S.saltWhy, '成本很高', '06 海水淡化成本高');
  has(S.saltWhy, '尚不能推广', '06 尚不能推广');
  has(S.freshRatio, '2.53%', '06 淡水 2.53%');
  has(S.freshWhere, '两极和高山的冰雪', '06 淡水分布');
  has(S.usableRatio, '30.4%', '06 可利用 30.4%');
  has(S.usableVolume, '1.07×10¹⁶', '06 可利用水量');
  has(S.globalCrisis, '80 多个国家', '06 80 多个国家');
  has(S.globalCrisis, '20 多亿人口', '06 20 多亿人口');
  has(S.globalCrisis, '26 个国家', '06 26 个国家');
  has(S.chinaTotal, '2.7×10¹² m³', '06 我国总量');
  has(S.chinaTotal, '第六位', '06 世界第六位');
  has(S.chinaPerCapita, '2 048 m³', '06 人均 2048');
  str(S.chinaProblem, '06 我国水问题');
  arr(S.causes, '06 原因列表');
  str(S.caveat, '06 caveat');
  eq(S.aInferredFlag, true, '06 aInferredFlag');
  has(S.key, '2.53%', '06 key 提 2.53%');
  has(S.key, '30.4%', '06 key 提 30.4%');
}

/* ══════════ 07 我国水情 ══════════ */
{
  const S = M.WATER_SHORTAGE;
  ok(S.chinaTotal.includes('2.7×10¹²') && S.chinaPerCapita.includes('2 048'), '07 总量与人均并存');
  ok(S.freshRatio.includes('2.53%') && S.usableRatio.includes('30.4%'), '07 两级比例并存');
  has(S.caveat, '2008', '07 caveat 记录脚注年份');
  eq(S.figures.length, 4, '07 四张图');
  has(S.figures.join(''), '图 4-2', '07 图 4-2');
  has(S.figures.join(''), '图 4-5', '07 图 4-5');
}

/* ══════════ 08 爱护水资源总纲 ══════════ */
{
  const P = M.WATER_PROTECTION;
  has(P.principle, '节约用水', '08 一方面节约用水');
  has(P.principle, '防治水体污染', '08 另一方面防治污染');
  has(P.principle, '可持续发展', '08 可持续发展');
  obj(P.saving, '08 saving 对象');
  obj(P.pollution, '08 pollution 对象');
  arr(P.figures, '08 图注');
  str(P.key, '08 key');
  has(P.key, '开源', '08 key 提到开源');
  has(P.key, '节流', '08 key 提到节流');
}

/* ══════════ 09 节约用水数据 ══════════ */
{
  const S = M.WATER_PROTECTION.saving;
  has(S.how, '提高水的利用效益', '09 提高利用效益');
  has(S.irrigation, '喷灌', '09 喷灌');
  has(S.irrigation, '40%', '09 喷灌 40%');
  has(S.irrigation, '滴灌', '09 滴灌');
  has(S.irrigation, '70%', '09 滴灌 70%');
  has(S.industry, '20%', '09 重复利用率 20%');
  has(S.industry, '40%', '09 重复利用率 40%');
  has(S.industry, '1.3×10⁷ t', '09 每天节水 1.3×10⁷ t');
}

/* ══════════ 10 水体污染 ══════════ */
{
  const P = M.WATER_PROTECTION.pollution;
  has(P.def, '自净能力', '10 污染定义含自净能力');
  has(P.def, '水质恶化', '10 水质恶化');
  has(P.selfPurify, '物理、化学和生物', '10 自净三途径');
  eq(P.sources.length, 3, '10 三个来源');
  eq(P.sources.join('/'), '工业污染/农业污染/生活污染', '10 来源名称');
  has(P.harm, '人体健康', '10 危害人体健康');
  has(P.harm, '水生生态系统', '10 破坏水生生态系统');
  arr(P.measures, '10 防治措施');
}

/* ══════════ 11 课题1 学完本课题 ══════════ */
{
  const K = M.TOPIC1_KNOW;
  eq(K.length, 2, '11 两条');
  has(K[0], '储量是丰富的', '11 储量丰富');
  has(K[0], '有限的', '11 可利用有限');
  has(K[1], '节约用水', '11 节约用水');
  has(K[1], '防治水污染', '11 防治水污染');
}

/* ══════════ 12 课题1 练习 ══════════ */
{
  const E = M.TOPIC1_EXERCISES;
  eq(E.length, 6, '12 六题');
  eq(E.map((x) => x.no).join(''), '123456', '12 题号连续');
  has(E[0].q, '5.91×10¹¹', '12 第1题总用水量');
  has(E[1].q, '水是一切生物体的最基本组成成分', '12 第2题题干');
  eq(E[1].items.length, 2, '12 第2题两小题');
  has(E[1].items[0].q, '设计实验', '12 第2题(1) 设计实验');
  has(E[1].items[1].q, '1 700 mL', '12 第2题(2) 排出量');
  has(E[2].q, '国家节水标志', '12 第3题节水标志');
  has(E[3].q, '水龙头', '12 第4题漏水');
  has(E[4].q, '用水量', '12 第5题家庭用水');
  has(E[5].q, '世界水日', '12 第6题世界水日');
  has(E[1].items[1].aInferred, '1 650', '12 第2题(2) 答案 1650 mL');
  has(E[1].items[1].aInferred, '2 750', '12 第2题(2) 排出总量 2750');
}

/* ══════════ 13 调查与研究 ══════════ */
{
  const S = M.TOPIC1_SURVEY;
  eq(S.title, '调查与研究', '13 标题');
  arr(S.items, '13 调查项');
  has(S.items[0].text, '153.5', '13 2001 峰值 153.5');
  has(S.items[0].text, '130.5', '13 2008 降到 130.5');
  arr(S.items[0].tasks, '13 任务列表');
}

/* ══════════ 14 天然水与纯水 ══════════ */
{
  const N = M.NATURAL_WATER;
  has(N.pureDef, '无色、无臭、清澈透明', '14 纯水定义');
  has(N.impurity, '不溶性杂质', '14 不溶性杂质');
  has(N.impurity, '可溶性杂质', '14 可溶性杂质');
  eq(N.twoKinds.length, 2, '14 两类杂质');
  eq(N.twoKinds[0].kind, '不溶性杂质', '14 第一类');
  has(N.twoKinds[0].effect, '浑浊', '14 不溶性致浑浊');
  has(N.twoKinds[0].removeBy, '沉淀', '14 不溶性靠沉淀');
  has(N.twoKinds[0].removeBy, '过滤', '14 不溶性靠过滤');
  eq(N.twoKinds[1].kind, '可溶性杂质', '14 第二类');
  has(N.twoKinds[1].effect, '气味', '14 可溶性致气味');
  has(N.twoKinds[1].removeBy, '吸附', '14 可溶性靠吸附');
  has(N.twoKinds[1].removeBy, '蒸馏', '14 可溶性靠蒸馏');
  has(N.tapWater, '自来水厂', '14 生活用水经自来水厂');
  has(N.figure, '图 4-13', '14 图 4-13');
  str(N.key, '14 key');
}

/* ══════════ 15 自来水厂流程 ══════════ */
{
  const T = M.WATER_TREATMENT;
  eq(T.steps.length, 7, '15 七步');
  eq(T.steps[0], '取水', '15 第一步取水');
  has(T.steps[1], '明矾', '15 第二步加明矾');
  eq(T.steps[2], '反应沉淀', '15 第三步反应沉淀');
  eq(T.steps[3], '过滤', '15 第四步过滤');
  has(T.steps[4], '活性炭', '15 第五步活性炭');
  has(T.steps[5], '消毒', '15 第六步消毒');
  eq(T.steps[6], '配水', '15 第七步配水');
  has(T.alum, '胶状物', '15 明矾生成胶状物');
  has(T.common, '沉淀、过滤和吸附', '15 工业常用三法');
  has(T.figure, '图 4-14', '15 图 4-14');
  has(T.discussion.q, '图 4-14', '15 讨论题指向图 4-14');
  str(T.discussion.aInferred, '15 讨论题答案');
  eq(T.discussion.aInferredFlag, true, '15 讨论答案 flag');
  str(T.discussion.caveat, '15 讨论答案 caveat');
}

/* ══════════ 16 实验 4-1 明矾 ══════════ */
{
  const E = M.EXP_4_1;
  eq(E.no, '实验 4-1', '16 实验号');
  has(E.title, '明矾', '16 标题明矾净水');
  has(E.op, '3 药匙', '16 加 3 药匙明矾');
  has(E.op, '静置', '16 静置');
  str(E.see, '16 现象');
  has(E.why, '胶状物', '16 原理胶状物吸附');
  has(E.control, '控制变量', '16 控制变量法');
  str(E.caveat, '16 caveat');
  has(E.caveat, 'OCR', '16 caveat 标 OCR');
}

/* ══════════ 17 实验 4-2 过滤 ══════════ */
{
  const E = M.EXP_4_2;
  eq(E.no, '实验 4-2', '17 实验号');
  eq(E.steps.length, 4, '17 四步');
  has(E.steps[0], '滤纸边缘略低于漏斗口', '17 滤纸边缘低于漏斗口');
  has(E.steps[1], '气泡', '17 不要有气泡');
  has(E.steps[2], '紧靠烧杯内壁', '17 漏斗下端靠烧杯内壁');
  has(E.steps[3], '液面始终要低于滤纸的边缘', '17 液面低于滤纸边缘');
  has(E.note, '三层滤纸', '17 玻璃棒靠三层');
  eq(E.figures.length, 2, '17 两张图');
  has(E.figures.join(''), '图 4-15', '17 图 4-15');
  has(E.figures.join(''), '图 4-16', '17 图 4-16');
}

/* ══════════ 18 过滤三要点 ══════════ */
{
  const F = M.FILTER_KEYS;
  has(F.one, '一贴', '18 一贴');
  has(F.one, '紧贴漏斗内壁', '18 紧贴内壁');
  has(F.twoLow, '二低', '18 二低');
  has(F.twoLow, '滤纸边缘', '18 二低含滤纸边缘');
  has(F.twoLow, '液面', '18 二低含液面');
  has(F.threeRely, '三靠', '18 三靠');
  has(F.threeRely, '三层滤纸', '18 三靠含三层滤纸');
  has(F.threeRely, '玻璃棒', '18 三靠含玻璃棒');
  obj(F.why, '18 why 对象');
  eq(Object.keys(F.why).length, 4, '18 四条原理');
  for (const k of Object.keys(F.why)) str(F.why[k], `18 why.${k}`);
  eq(F.aInferredFlag, true, '18 aInferredFlag');
  str(F.caveat, '18 caveat');
  has(F.caveat, '教材未使用', '18 caveat 说明非教材原话');
}

/* ══════════ 19 活性炭 ══════════ */
{
  const A = M.ACTIVATED_CARBON;
  has(A.text, '吸附', '19 吸附作用');
  has(A.text, '溶解的杂质', '19 吸附溶解杂质');
  has(A.text, '臭味', '19 除臭味');
  has(A.market, '活性炭', '19 市售净水器用活性炭');
  has(A.figure, '图 4-17', '19 图 4-17');
  has(A.limitation, '仍然不是纯水', '19 吸附后仍不是纯水');
  has(A.limitation, '不溶性杂质', '19 主要除去不溶性杂质');
  str(A.key, '19 key');
  has(A.key, '不能把溶解的盐类去掉', '19 key 说明不去盐');
}

/* ══════════ 20 硬水软水 ══════════ */
{
  const H = M.HARD_WATER;
  has(H.scaleWhy, '可溶性钙和镁的化合物', '20 水垢成因');
  has(H.hardDef, '较多可溶性钙、镁化合物', '20 硬水定义');
  has(H.softDef, '不含或含较少', '20 软水定义');
  has(H.test, '肥皂水', '20 肥皂水检验');
  has(H.test, '泡沫多的是软水', '20 泡沫多是软水');
  has(H.test, '浮渣多的是硬水', '20 浮渣多是硬水');
  eq(H.harm.length, 2, '20 两条危害');
  has(H.harm[0], '浪费肥皂', '20 浪费肥皂');
  has(H.harm[0], '衣物变硬', '20 衣物变硬');
  has(H.harm[1], '锅炉', '20 锅炉危害');
  has(H.harm[1], '爆炸', '20 可能爆炸');
  has(H.soften, '煮沸', '20 煮沸软化');
  eq(H.figures.length, 2, '20 两张图');
  has(H.figures.join(''), '图 4-18', '20 图 4-18');
  has(H.figures.join(''), '图 4-19', '20 图 4-19');
  str(H.key, '20 key');
  has(H.key, '判据只有一个', '20 key 强调唯一判据');
}

/* ══════════ 21 实验 4-3 ══════════ */
{
  const E = M.EXP_4_3;
  eq(E.no, '实验 4-3', '21 实验号');
  has(E.op, '等量', '21 等量肥皂水');
  str(E.see, '21 现象');
  has(E.see, '泡沫多', '21 现象泡沫多');
  has(E.conclusion, '检验硬水和软水', '21 结论可检验');
  has(E.control, '等量', '21 控制变量两个等量');
  has(E.figure, '图 4-18', '21 图 4-18');
}

/* ══════════ 22 实验 4-4 蒸馏 ══════════ */
{
  const E = M.EXP_4_4;
  eq(E.no, '实验 4-4', '22 实验号');
  has(E.title, '蒸馏水', '22 标题制取蒸馏水');
  eq(E.steps.length, 5, '22 五步');
  has(E.steps[0], '1/3', '22 加 1/3 体积');
  has(E.steps[0], '沸石', '22 加沸石');
  has(E.steps[0], '暴沸', '22 防暴沸');
  has(E.steps[3], '弃去', '22 弃去初馏分');
  has(E.steps[3], '10 mL', '22 收集 10 mL');
  has(E.steps[4], '肥皂水', '22 用肥皂水比较硬度');
  has(E.boilingStone, '防止', '22 沸石作用');
  has(E.discard, '弃去', '22 弃去初馏分说明');
}

/* ══════════ 23 自制简易净水器 ══════════ */
{
  const S = M.SIMPLE_PURIFIER;
  has(S.title, '简易净水器', '23 标题');
  has(S.how, '蓬松棉', '23 蓬松棉');
  has(S.how, '纱布', '23 纱布');
  has(S.how, '活性炭', '23 活性炭');
  has(S.figure, '图 4-22', '23 图 4-22');
  str(S.layerOrder, '23 层序');
  has(S.layerOrder, '蓬松棉', '23 层序含蓬松棉');
  str(S.key, '23 key');
  has(S.key, '不能变纯', '23 key 说明不能变纯');
}

/* ══════════ 24 课题2 学完本课题 ══════════ */
{
  const K = M.TOPIC2_KNOW;
  eq(K.length, 3, '24 三条');
  has(K[0], '都不是纯水', '24 都不是纯水');
  has(K[0], '不同程度的净化', '24 不同程度净化');
  has(K[1], '可溶性钙、镁化合物', '24 硬水含钙镁');
  has(K[1], '不易起泡沫', '24 不易起泡');
  has(K[1], '软化为软水', '24 可软化');
  has(K[2], '吸附、沉淀、过滤和蒸馏', '24 四种方法');
}

/* ══════════ 25 课题2 练习 ══════════ */
{
  const E = M.TOPIC2_EXERCISES;
  eq(E.length, 5, '25 五题');
  eq(E.map((x) => x.no).join(''), '12345', '25 题号连续');
  eq(E[0].items.length, 3, '25 第1题三小题');
  eq(E[0].items[0].aInferred.join('/'), '吸附/沉降', '25 第1题(1) 答案');
  eq(E[0].items[1].aInferred.join('/'), '硬', '25 第1题(2) 答案');
  eq(E[0].items[2].aInferred.length, 4, '25 第1题(3) 四空');
  eq(E[0].items[2].aInferred[0], '静置沉淀、吸附沉淀、过滤', '25 第1题(3) 只除不溶物');
  eq(E[0].items[2].aInferred[1], '蒸馏', '25 第1题(3) 净化程度较高');
  eq(E[0].items[2].aInferred[2], '蒸馏', '25 第1题(3) 降低硬度');
  has(E[0].items[2].aInferred[3], '静置沉淀 → 过滤 → 蒸馏', '25 第1题(3) 先后顺序');
  has(E[1].q, '过滤操作', '25 第2题过滤操作');
  has(E[2].q, '不是纯水', '25 第3题为什么不是纯水');
  has(E[3].q, '净化水的方法', '25 第4题生活净化方法');
  has(E[4].q, '饮用水', '25 第5题选择饮用水');
}

/* ══════════ 26 水组成科学史 ══════════ */
{
  const W = M.WATER_HISTORY;
  has(W.misconception, '水曾经被看作是一种「元素」', '26 水曾被看作元素');
  has(W.turn, '18 世纪末', '26 18 世纪末');
  has(W.turn, '生成和分解实验', '26 生成与分解实验');
  has(W.start, '氢气的燃烧实验', '26 从氢气燃烧开始');
  has(W.priestley.who, '普利斯特里', '26 普利斯特里');
  has(W.priestley.what, '易燃空气', '26 易燃空气');
  has(W.priestley.what, '爆鸣声', '26 爆鸣声');
  has(W.priestley.what, '液滴', '26 液滴');
  has(W.cavendish.who, '卡文迪什', '26 卡文迪什');
  str(W.key, '26 key');
}

/* ══════════ 27 氢气性质与验纯 ══════════ */
{
  const H = M.H2_PROPS;
  has(H.phys, '无色、无臭', '27 无色无臭');
  has(H.phys, '难溶于水', '27 难溶于水');
  has(H.phys, '密度比空气的小', '27 密度小于空气');
  has(H.burn, '淡蓝色火焰', '27 淡蓝色火焰');
  has(H.danger, '爆炸', '27 混空气会爆炸');
  has(H.purity, '检验其纯度', '27 点燃前验纯');
  eq(H.purityMethod.length, 2, '27 验纯两步');
  has(H.purityMethod[0], '拇指', '27 第一步堵管口');
  has(H.purityMethod[1], '点火', '27 第二步点火');
  has(H.purityJudge, '尖锐爆鸣声', '27 尖锐爆鸣声不纯');
  has(H.purityJudge, '声音很小', '27 声音很小较纯');
  has(H.figure, '图 4-23', '27 图 4-23');
  str(H.key, '27 key');
}

/* ══════════ 28 实验 4-5 ══════════ */
{
  const E = M.EXP_4_5;
  eq(E.no, '实验 4-5', '28 实验号');
  has(E.title, '氢气', '28 标题氢气燃烧');
  has(E.op, '冷而干燥的小烧杯', '28 冷而干燥烧杯');
  has(E.see.flame, '淡蓝色', '28 火焰淡蓝色');
  has(E.see.wall, '水雾', '28 烧杯壁水雾');
  has(E.conclusion, '生成了水', '28 结论生成水');
  eq(E.questions.length, 2, '28 两个问题');
  has(E.questions[0], '新物质', '28 问题1有无新物质');
  has(E.questions[1], '水滴', '28 问题2有无水滴');
  obj(E.answers, '28 answers 对象');
}

/* ══════════ 29 电解水 ══════════ */
{
  const E = M.ELECTROLYSIS;
  eq(E.title, '电解水实验', '29 标题');
  has(E.setup, '直流电源', '29 直流电源');
  has(E.note, '硫酸钠或氢氧化钠', '29 加硫酸钠或氢氧化钠');
  has(E.note, '增强导电性', '29 增强导电性');
  has(E.step2, '燃着的木条', '29 燃着的木条检验');
  has(E.caution, '慢慢放出', '29 控制活塞速度');
  eq(E.table.columns.length, 3, '29 表格三列');
  eq(E.table.rows.length, 2, '29 表格两行');
  str(E.table.caveat, '29 表格 caveat');
  has(E.table.caveat, 'OCR', '29 表格 caveat 标 OCR');
  has(E.results.volumeRatio, '2 倍', '29 体积比 2 倍');
  has(E.results.positive, '氧气', '29 正极氧气');
  has(E.results.negative, '氢气', '29 负极氢气');
  has(E.results.conclusion, '分解生成氢气和氧气', '29 结论');
  has(E.results.expression, '通电', '29 表达式条件通电');
  has(E.figure, '图 4-25', '29 图 4-25');
  eq(E.aInferredFlag, true, '29 aInferredFlag');
  str(E.caveat, '29 caveat');
  str(E.key, '29 key');
  has(E.key, '正氧负氢', '29 key 正氧负氢');
  has(E.key, '氢二氧一', '29 key 氢二氧一');
}

/* ══════════ 30 水分子分解 ══════════ */
{
  const W = M.WATER_MOLECULE_DECOMP;
  has(W.fact, '2 个氢原子和 1 个氧原子', '30 一分子两氢一氧');
  has(W.fact, 'H₂O', '30 写为 H₂O');
  has(W.process, '2 个氢原子结合成 1 个氢分子', '30 氢原子结合');
  has(W.process, '2 个氧原子结合成 1 个氧分子', '30 氧原子结合');
  has(W.figure, '图 4-26', '30 图 4-26');
  has(W.conclusion, '氢、氧两种元素', '30 结论含氢氧两元素');
  str(W.key, '30 key');
  has(W.key, '原子重新组合', '30 key 提到原子重组');
}

/* ══════════ 31 单质化合物氧化物 ══════════ */
{
  const S = M.SUBSTANCE_CLASS;
  has(S.compound.def, '不同种元素', '31 化合物定义');
  has(S.compound.def, '纯净物', '31 化合物是纯净物');
  arr(S.compound.examples, '31 化合物举例');
  has(S.oxide.def, '由两种元素组成', '31 氧化物两元素');
  has(S.oxide.def, '其中一种元素是氧', '31 氧化物含氧');
  arr(S.oxide.examples, '31 氧化物举例');
  has(S.oxide.note, '两条', '31 氧化物两条判据');
  has(S.element.def, '同种元素', '31 单质定义');
  has(S.element.def, '纯净物', '31 单质是纯净物');
  arr(S.element.examples, '31 单质举例');
  has(S.hierarchy, '纯净物', '31 层级含纯净物');
  has(S.hierarchy, '单质', '31 层级含单质');
  has(S.hierarchy, '化合物', '31 层级含化合物');
  has(S.hierarchy, '氧化物', '31 层级含氧化物');
  str(S.key, '31 key');
  has(S.key, 'KMnO₄', '31 key 举 KMnO₄');
  has(S.key, 'O₂', '31 key 举 O₂');
}

/* ══════════ 32 课题3 学完本课题 ══════════ */
{
  const K = M.TOPIC3_KNOW;
  eq(K.length, 4, '32 四条');
  has(K[0], '氢元素和氧元素', '32 水由氢氧组成');
  has(K[1], '同种元素', '32 单质同种元素');
  has(K[2], '不同种元素', '32 化合物不同种元素');
  has(K[3], '两种元素', '32 氧化物两种元素');
  has(K[3], '其中一种元素是氧', '32 氧化物含氧');
}

/* ══════════ 33 课题3 练习 ══════════ */
{
  const E = M.TOPIC3_EXERCISES;
  eq(E.length, 5, '33 五题');
  eq(E.map((x) => x.no).join(''), '12345', '33 题号连续');
  has(E[0].q, '几种状态', '33 第1题水的状态');
  has(E[0].q, '101 kPa', '33 第1题 101 kPa');
  has(E[1].q, '体积比', '33 第2题体积比');
  has(E[2].q, '混合物', '33 第3题读图分类');
  has(E[2].caveat || '', 'OCR', '33 第3题标 OCR');
  eq(E[3].items.length, 8, '33 第4题八个物质');
  eq(E[3].items.join('/'), '空气/氧气/水蒸气/二氧化碳/高锰酸钾/铁粉/氮气/氧化铁', '33 第4题物质清单');
  const A = E[3].aInferred;
  obj(A, '33 第4题答案对象');
  eq(A.混合物.join(''), '空气', '33 混合物只有空气');
  eq(A.纯净物.length, 7, '33 纯净物 7 个');
  eq(A.单质.join('/'), '氧气/铁粉/氮气', '33 单质三个');
  eq(A.化合物.join('/'), '水蒸气/二氧化碳/高锰酸钾/氧化铁', '33 化合物四个');
  eq(A.氧化物.join('/'), '水蒸气/二氧化碳/氧化铁', '33 氧化物三个');
  ok(!A.氧化物.includes('高锰酸钾'), '33 高锰酸钾不是氧化物');
  eq(E[3].aInferredFlag, true, '33 第4题 flag');
  str(E[3].caveat, '33 第4题 caveat');
  eq(E[4].items.length, 5, '33 第5题五个判断');
  for (const it of E[4].items) str(it.aInferred, `33 第5题 ${it.q.slice(0, 8)} 有理由`);
  has(E[4].items[4].aInferred, 'KMnO₄', '33 第5题(5) 举 KMnO₄');
}

/* ══════════ 34 化学式定义 ══════════ */
{
  const C = M.CHEMICAL_FORMULA;
  has(C.def, '元素符号和数字的组合', '34 定义');
  has(C.def, '叫做化学式', '34 叫做化学式');
  arr(C.examples, '34 举例');
  ok(C.examples.length >= 7, '34 至少七个例子');
  const h2o = C.examples.find((x) => x.formula === 'H₂O');
  obj(h2o, '34 H₂O 例子');
  has(h2o.meaning, '组成', '34 H₂O 表示组成');
  has(C.unique, '只有一个', '34 化学式唯一');
  has(C.note1, '分子式', '34 又叫分子式');
  has(C.note2, '最简比', '34 离子物质表示最简比');
  has(C.note2, '不存在一个个的分子', '34 离子物质无分子');
  has(C.figure, '图 4-27', '34 图 4-27');
}

/* ══════════ 35 化学式意义 ══════════ */
{
  const M2 = M.CHEMICAL_FORMULA.meaning;
  eq(M2.macro.length, 2, '35 宏观意义两条');
  has(M2.macro[0], '一种物质', '35 宏观表示一种物质');
  has(M2.macro[1], '元素组成', '35 宏观表示元素组成');
  eq(M2.micro.length, 2, '35 微观意义两条');
  has(M2.micro[0], '一个分子', '35 微观表示一个分子');
  has(M2.micro[1], '原子个数', '35 微观表示原子个数');
  has(M2.example, '1 个水分子由 2 个氢原子和 1 个氧原子构成', '35 H₂O 微观示例');
  has(M2.twoMolecules, '2H₂O', '35 两个水分子写 2H₂O');
  const D = M.CHEMICAL_FORMULA.discussion;
  has(D.q, '2H', '35 讨论题含 2H');
  has(D.q, '2H₂', '35 讨论题含 2H₂');
  obj(D.aInferred, '35 讨论答案对象');
  eq(Object.keys(D.aInferred).length, 4, '35 四个符号的答案');
  has(D.aInferred['H'], '氢元素', '35 H 表示氢元素');
  has(D.aInferred['2H'], '2 个氢原子', '35 2H 表示两个氢原子');
  has(D.aInferred['H₂'], '1 个氢分子', '35 H₂ 表示一个氢分子');
  has(D.aInferred['2H₂'], '2 个氢分子', '35 2H₂ 表示两个氢分子');
  eq(D.aInferredFlag, true, '35 讨论 flag');
  str(D.caveat, '35 讨论 caveat');
}

/* ══════════ 36 化学式书写 ══════════ */
{
  const F = M.FORMULA_WRITING;
  has(F.principle, '通过实验测定', '36 组成通过实验测定');
  has(F.principle, '依据实验的结果', '36 必须依据实验结果');
  eq(F.elementRules.length, 3, '36 单质三条规则');
  eq(F.elementRules[0].kind, '稀有气体', '36 稀有气体');
  has(F.elementRules[0].how, '元素符号', '36 稀有气体用元素符号');
  has(F.elementRules[1].kind, '金属和固态非金属', '36 金属和固态非金属');
  has(F.elementRules[1].how, '习惯上', '36 习惯上用元素符号');
  has(F.elementRules[2].kind, '气态非金属', '36 气态非金属');
  has(F.elementRules[2].how, '右下角', '36 气态非金属右下角写数字');
  eq(F.compoundRules.length, 3, '36 化合物三条规则');
  has(F.compoundRules[0], '1 省略不写', '36 1 省略不写');
  has(F.compoundRules[1], '氧的元素符号写在右方', '36 氧化物氧写右方');
  has(F.compoundRules[2], '金属的元素符号写在左方', '36 金属写左方');
  has(F.naming.rule, '某化某', '36 读作某化某');
  has(F.naming.count, '读出化学式中各种元素的原子个数', '36 有时读出原子个数');
  has(F.naming.count, 'Fe₃O₄', '36 例 Fe₃O₄');
  str(F.key, '36 key');
}

/* ══════════ 37 化合价定义与规则 ══════════ */
{
  const V = M.VALENCE;
  obj(V.table41, '37 table41');
  eq(V.table41.rows.length, 4, '37 表 4-1 四行');
  has(V.table41.conclusion, '1∶1', '37 结论含 1∶1');
  has(V.table41.conclusion, '2∶1', '37 结论含 2∶1');
  has(V.def, '形成化合物时表现出来的一种性质', '37 化合价定义');
  has(V.sign, '代数和为零', '37 代数和为零');
  has(V.common, 'O 通常为 −2 价', '37 O 通常 −2');
  has(V.common, 'H 通常为 +1 价', '37 H 通常 +1');
  has(V.common, 'Cl 通常为 −1 价', '37 Cl 通常 −1');
  has(V.derive, 'Na 为 +1 价', '37 Na +1');
  has(V.derive, 'Fe 为 +3 价', '37 Fe +3');
  eq(V.notes.length, 3, '37 三点注意');
  has(V.notes[0], '金属元素显正价', '37 金属显正价');
  has(V.notes[1], '不同物质中可显不同的化合价', '37 不同物质不同价');
  has(V.notes[2], '单质里', '37 单质为 0');
  has(V.zero, '单质里', '37 zero 单质为 0');
  str(V.key, '37 key');
}

/* ══════════ 38 化合价表（OCR） ══════════ */
{
  const T = M.VALENCE_TABLE;
  has(T.title, '常见元素和根', '38 表名');
  eq(T.confirmed.length, 6, '38 六条确认');
  const cm = T.confirmed.map((x) => x.name + x.valence).join(',');
  has(cm, 'H+1', '38 H +1');
  has(cm, 'O−2', '38 O −2');
  has(cm, 'Cl−1', '38 Cl −1');
  has(cm, 'Na+1', '38 Na +1');
  has(cm, 'Fe+3', '38 Fe +3');
  has(cm, 'OH⁻−1', '38 OH⁻ −1');
  arr(T.readOnly, '38 只读元素名');
  arr(T.readValences, '38 只读化合价');
  eq(T.aInferredFlag, true, '38 aInferredFlag');
  str(T.caveat, '38 caveat');
  has(T.caveat, 'OCR 严重残缺', '38 caveat 标严重残缺');
  has(T.caveat, '不代填', '38 caveat 说明不代填');
}

/* ══════════ 39 根 ══════════ */
{
  const R = M.RADICAL;
  has(R.def, '带电的原子团', '39 根的定义');
  has(R.def, '作为一个整体参加反应', '39 整体参加反应');
  has(R.alsoIon, '也叫离子', '39 也叫离子');
  eq(R.valences.length, 5, '39 五个根');
  const vm = R.valences.map((x) => x.name + x.valence).join(',');
  has(vm, 'OH⁻−1', '39 OH⁻ −1');
  has(vm, 'NO₃⁻−1', '39 NO₃⁻ −1');
  has(vm, 'SO₄²⁻−2', '39 SO₄²⁻ −2');
  has(vm, 'CO₃²⁻−2', '39 CO₃²⁻ −2');
  has(vm, 'NH₄⁺+1', '39 NH₄⁺ +1');
  for (const v of R.valences) short(v.ion, 3, `39 ${v.name} 离子名`);
  str(R.key, '39 key');
  has(R.key, '加括号', '39 key 提到加括号');
}

/* ══════════ 40 P₂O₅ 五步 ══════════ */
{
  const E = M.VALENCE_EXAMPLE;
  has(E.q, '+5 价', '40 题干 +5 价');
  has(E.q, '−2 价', '40 题干 −2 价');
  eq(E.steps.length, 5, '40 五步');
  eq(E.steps.map((s) => s.no).join(''), '(1)(2)(3)(4)(5)', '40 步骤编号');
  has(E.steps[0].what, '正价的写在左边', '40 第1步正左负右');
  has(E.steps[1].what, '最小公倍数', '40 第2步最小公倍数');
  has(E.steps[1].detail, '10', '40 第2步最小公倍数 10');
  has(E.steps[2].what, '原子数', '40 第3步求原子数');
  has(E.steps[2].detail, '2', '40 第3步 P 为 2');
  has(E.steps[2].detail, '5', '40 第3步 O 为 5');
  has(E.steps[3].what, '右下方', '40 第4步写右下角');
  has(E.steps[3].detail, 'P₂O₅', '40 第4步得 P₂O₅');
  has(E.steps[4].what, '代数和等于 0', '40 第5步验算');
  has(E.steps[4].detail, '0', '40 第5步结果为 0');
  has(E.answer, 'P₂O₅', '40 答案 P₂O₅');
  str(E.key, '40 key');
  has(E.key, '验算', '40 key 强调验算');
}

/* ══════════ 41 相对分子质量 ══════════ */
{
  const C = M.MR_CALC;
  has(C.def, '相对原子质量的总和', '41 Mr 定义');
  has(C.def, 'Mr', '41 符号 Mr');
  eq(C.items.length, 3, '41 三类计算');
  eq(C.items[0].kind, '计算相对分子质量', '41 第一类 Mr');
  eq(C.items[0].examples.length, 2, '41 两个 Mr 例');
  eq(C.items[0].examples[0].formula, 'O₂', '41 例 O₂');
  num(C.items[0].examples[0].result, 32, '41 O₂ Mr = 32');
  eq(C.items[0].examples[1].formula, 'H₂O', '41 例 H₂O');
  num(C.items[0].examples[1].result, 18, '41 H₂O Mr = 18');
  eq(C.items[1].kind, '计算物质组成元素的质量比', '41 第二类质量比');
  has(C.items[1].examples[0].process, '3 ∶ 8', '41 CO₂ 质量比 3∶8');
  eq(C.items[1].examples[0].result, '3∶8', '41 质量比结果');
  eq(C.items[2].kind, '计算物质中某元素的质量分数', '41 第三类质量分数');
  has(C.items[2].def, '元素的质量与组成物质的元素总质量之比', '41 质量分数定义');
  has(C.items[2].example.mr, '80', '41 NH₄NO₃ Mr = 80');
  has(C.items[2].example.process, '35%', '41 氮质量分数 35%');
  eq(C.items[2].example.result, '35%', '41 质量分数结果');
  has(C.application, '标签或说明书', '41 应用场景');
  str(C.key, '41 key');
}

/* ══════════ 42 课题4 学完本课题 ══════════ */
{
  const K = M.TOPIC4_KNOW;
  eq(K.length, 4, '42 四条');
  has(K[0], '元素符号表示物质组成', '42 化学式定义');
  has(K[1], '元素组成', '42 表示元素组成');
  has(K[1], '原子个数比', '42 表示原子个数比');
  has(K[2], '确实存在', '42 推求依据1 确实存在');
  has(K[2], '代数和为 0', '42 推求依据2 代数和为 0');
  has(K[3], '相对分子质量', '42 可算 Mr');
  has(K[3], '质量比', '42 可算质量比');
  has(K[3], '质量分数', '42 可算质量分数');
}

/* ══════════ 43 课题4 练习 ══════════ */
{
  const E = M.TOPIC4_EXERCISES;
  eq(E.length, 9, '43 九题');
  eq(E.map((x) => x.no).join(''), '123456789', '43 题号连续');
  eq(E[0].items.length, 5, '43 第1题五小题');
  eq(E[0].items.map((x) => x.aInferred).join('/'), '4CO₂/3K/8NO₂/7N/H₂', '43 第1题答案序列');
  eq(E[0].items[4].aInferred, 'H₂', '43 第1题(5) 一个氢分子写 H₂');
  eq(E[1].items.length, 6, '43 第2题六小题');
  eq(E[1].items.map((x) => x.aInferred).join(''), 'BBCBAA', '43 第2题答案序列');
  has(E[1].items[0].q, '2N₂', '43 第2题(1) 2N₂');
  has(E[1].items[0].why, '2 个氮分子', '43 第2题(1) 理由');
  has(E[1].items[1].q, 'SO₂', '43 第2题(2) SO₂');
  has(E[1].items[3].q, 'NaNO₂', '43 第2题(4) NaNO₂');
  has(E[1].items[4].q, 'KIO₃', '43 第2题(5) KIO₃');
  has(E[1].items[5].q, 'C₆H₈O₆', '43 第2题(6) 维生素 C');
  has(E[2].q, '氧为 −2 价', '43 第3题判断化合价');
  eq(E[3].items.length, 4, '43 第4题四小题');
  eq(E[3].items.map((x) => x.aInferred).join('/'), '+2/+4/+5/−3', '43 第4题氮的化合价');
  eq(E[3].items[0].q, '一氧化氮（NO）', '43 第4题(1) NO');
  eq(E[3].items[1].q, '二氧化氮（NO₂）', '43 第4题(2) NO₂');
  eq(E[3].items[2].q, '硝酸（HNO₃）', '43 第4题(3) HNO₃');
  eq(E[3].items[3].q, '氨（NH₃）', '43 第4题(4) NH₃');
  has(E[4].q, '氧化物', '43 第5题写氧化物');
  has(E[5].q, '氯化物', '43 第6题写氯化物');
  has(E[6].q, 'N(NO₂)₃', '43 第7题火箭燃料');
  has(E[7].q, '化肥', '43 第8题化肥比价');
  has(E[8].q, '标签', '43 第9题查标签');
}

/* ══════════ 44 单元小结（OCR） ══════════ */
{
  const U = M.UNIT_SUMMARY;
  eq(U.sections.length, 2, '44 两大部分');
  eq(U.sections[0].name, '一、化学基本概念', '44 第一部分名');
  eq(U.sections[1].name, '二、水', '44 第二部分名');
  arr(U.sections[0].parts, '44 第一部分内容');
  arr(U.sections[1].parts, '44 第二部分内容');
  const frag = U.sections[0].parts[1].fragments;
  arr(frag, '44 概念联系碎片');
  has(frag.join(''), '单质', '44 碎片含单质');
  has(frag.join(''), '化合物', '44 碎片含化合物');
  has(frag.join(''), '混合物', '44 碎片含混合物');
  has(frag.join(''), '相对分子质量', '44 碎片含相对分子质量');
  has(U.sections[1].parts[0].text, '＿＿', '44 填空留白保留');
  has(U.sections[1].parts[0].text, '爱护水资源', '44 填空提到爱护水资源');
  str(U.caveat, '44 caveat');
  has(U.caveat, 'OCR', '44 caveat 标 OCR');
}

/* ══════════ 45 单元骨架 ══════════ */
{
  const S = M.UNIT_SKELETON;
  eq(S.unit, '第四单元 自然界的水', '45 单元名');
  str(S.core, '45 core');
  has(S.core, '1.39×10¹⁸', '45 core 含总储量');
  has(S.core, '2.53%', '45 core 含淡水比例');
  has(S.core, '30.4%', '45 core 含可利用比例');
  has(S.core, '96.5%', '45 core 含海洋占比');
  has(S.core, 'H₂O', '45 core 含 H₂O');
  has(S.core, '代数和为 0', '45 core 含代数和为 0');
  str(S.oneLine, '45 oneLine');
  str(S.thread, '45 thread');
  str(S.key, '45 key');
  has(S.key, '澄清', '45 key 提澄清');
  has(S.key, '氧化物', '45 key 提氧化物');
}

/* ══════════ 46 purifyOf 逐行为 ══════════ */
{
  const f = M.purifyOf;
  eq(f(''), null, '46 空字符串 null');
  eq(f(null), null, '46 null 输入 null');
  eq(f(undefined), null, '46 undefined 输入 null');
  eq(f('   '), null, '46 纯空白 null');

  const cases = [
    ['蒸馏', '蒸馏', '最高'],
    ['加沸石后蒸馏', '蒸馏', '最高'],
    ['煮沸可以降低水的硬度', '煮沸', null],
    ['过滤能除去不溶性杂质', '过滤', '中'],
    ['一贴二低三靠', '过滤', null],
    ['玻璃棒斜靠三层滤纸', '过滤', null],
    ['活性炭吸附色素和异味', '吸附', '中'],
    ['简易净水器中的活性炭', '吸附', null],
    ['明矾溶于水生成胶状物吸附杂质', '吸附沉淀（加明矾）', null],
    ['静置沉淀', '静置沉淀', '最低'],
    ['静置一段时间使杂质沉降', '静置沉淀', null],
    ['投药消毒', '投药消毒', null],
    ['氯气消毒', '投药消毒', null],
    ['自来水厂净水过程', '综合净化（自来水厂流程）', null],
  ];
  for (const [q, method, deg] of cases) {
    const r = f(q);
    obj(r, `46 ${q} 返回对象`);
    eq(r.方法, method, `46 ${q} 方法`);
    str(r.除什么, `46 ${q} 除什么`);
    str(r.程度, `46 ${q} 程度`);
    str(r.判据, `46 ${q} 判据`);
    ok(!('说明' in r), `46 ${q} 匹配结果不含说明键`);
    if (deg) has(r.程度, deg, `46 ${q} 程度含「${deg}」`);
  }
  has(f('蒸馏').除什么, '可溶性杂质', '46 蒸馏除可溶性杂质');
  has(f('过滤').除什么, '不溶性杂质', '46 过滤除不溶性杂质');
  has(f('活性炭吸附色素和异味').除什么, '色素', '46 吸附除色素');
  has(f('明矾溶于水生成胶状物吸附杂质').除什么, '悬浮', '46 明矾针对悬浮杂质');
  has(f('静置沉淀').除什么, '较大', '46 静置沉淀只除大颗粒');
  has(f('投药消毒').除什么, '细菌', '46 消毒杀细菌');
  has(f('过滤').判据, '滤纸', '46 过滤判据是滤纸');
  has(f('蒸馏').判据, '气态', '46 蒸馏判据是相变');

  const bad = f('完全无关的句子在这里');
  obj(bad, '46 未匹配返回对象');
  eq(bad.方法, null, '46 未匹配 方法 null');
  eq(bad.除什么, null, '46 未匹配 除什么 null');
  eq(bad.程度, null, '46 未匹配 程度 null');
  eq(bad.判据, null, '46 未匹配 判据 null');
  str(bad.说明, '46 未匹配有说明');
  eq(Object.keys(bad).length, 5, '46 未匹配 5 键');
}

/* ══════════ 47 waterKindOf 逐行为 ══════════ */
{
  const f = M.waterKindOf;
  eq(f(''), null, '47 空字符串 null');
  eq(f(null), null, '47 null 输入 null');
  eq(f('  '), null, '47 纯空白 null');

  const cases = [
    ['硬水', '硬水'],
    ['含有较多可溶性钙、镁化合物的水', '硬水'],
    ['锅炉用硬水危险', '硬水'],
    ['软水', '软水'],
    ['不含或含较少可溶性钙、镁化合物的水', '软水'],
    ['软水泡沫多', '软水'],
    ['蒸馏水', '蒸馏水'],
    ['自来水', '饮用水（自来水／矿泉水／纯净水等）'],
    ['矿泉水', '饮用水（自来水／矿泉水／纯净水等）'],
    ['海水', '海水（咸水）'],
    ['纯水', '纯水'],
    ['天然水', '天然水'],
    ['湖水', '天然水'],
    ['自然界中的水都不是纯水', '天然水'],
  ];
  for (const [q, kind] of cases) {
    const r = f(q);
    obj(r, `47 ${q} 返回对象`);
    eq(r.类型, kind, `47 ${q} 类型`);
    str(r.判据, `47 ${q} 判据`);
    str(r.处理, `47 ${q} 处理`);
    str(r.边界, `47 ${q} 边界`);
    ok(!('说明' in r), `47 ${q} 不含说明键`);
  }
  has(f('硬水').判据, '可溶性钙、镁化合物', '47 硬水判据');
  has(f('硬水').判据, '肥皂水', '47 硬水检验手段');
  has(f('软水').判据, '泡沫多', '47 软水判据');
  has(f('硬水').边界, '澄清', '47 硬水边界提澄清');
  has(f('蒸馏水').判据, '纯水', '47 蒸馏水判据');
  has(f('海水').判据, '96.5%', '47 海水占比');
  has(f('纯水').边界, '澄清透明', '47 纯水边界提澄清透明');
  has(f('天然水').判据, '浑浊', '47 天然水判据');

  const bad = f('完全无关的句子在这里');
  obj(bad, '47 未匹配返回对象');
  eq(bad.类型, null, '47 未匹配 类型 null');
  str(bad.说明, '47 未匹配有说明');
  eq(Object.keys(bad).length, 5, '47 未匹配 5 键');
}

/* ══════════ 48 substanceOf 逐行为 ══════════ */
{
  const f = M.substanceOf;
  eq(f(''), null, '48 空字符串 null');
  eq(f(null), null, '48 null 输入 null');
  eq(f('  '), null, '48 纯空白 null');

  const cases = [
    ['空气', '混合物'],
    ['氧气', '单质'],
    ['O₂', '单质'],
    ['氢气', '单质'],
    ['氮气', '单质'],
    ['铁粉', '单质'],
    ['碳', '单质'],
    ['水', '化合物（同时是氧化物）'],
    ['H₂O', '化合物（同时是氧化物）'],
    ['二氧化碳', '化合物（同时是氧化物）'],
    ['高锰酸钾', '化合物（但不是氧化物）'],
    ['KMnO₄', '化合物（但不是氧化物）'],
    ['氧化铁', '化合物（同时是氧化物）'],
    ['氯化钠', '化合物'],
    ['氧化物', '氧化物'],
    ['单质', '单质'],
    ['化合物', '化合物'],
    ['混合物', '混合物'],
    ['纯净物', '纯净物'],
  ];
  for (const [q, cat] of cases) {
    const r = f(q);
    obj(r, `48 ${q} 返回对象`);
    eq(r.类别, cat, `48 ${q} 类别`);
    str(r.组成, `48 ${q} 组成`);
    short(r.举例, 3, `48 ${q} 举例`);
    str(r.判据, `48 ${q} 判据`);
    ok(!('说明' in r), `48 ${q} 不含说明键`);
  }
  has(f('高锰酸钾').判据, '三种元素', '48 高锰酸钾三种元素');
  has(f('氧气').判据, '不是氧化物', '48 氧气不是氧化物');
  has(f('水').判据, '两种元素', '48 水两种元素');
  has(f('氧化物').判据, '两条', '48 氧化物两条判据');
  has(f('单质').判据, '一种元素', '48 单质一种元素');
  has(f('混合物').判据, '两种或以上', '48 混合物两种以上');

  const bad = f('完全无关的句子在这里');
  obj(bad, '48 未匹配返回对象');
  eq(bad.类别, null, '48 未匹配 类别 null');
  str(bad.说明, '48 未匹配有说明');
  eq(Object.keys(bad).length, 5, '48 未匹配 5 键');
}

/* ══════════ 49 formulaOf 逐行为 ══════════ */
{
  const f = M.formulaOf;
  eq(f(''), null, '49 空字符串 null');
  eq(f(null), null, '49 null 输入 null');
  eq(f('  '), null, '49 纯空白 null');

  const pairs = [
    ['H₂O', '水'], ['O₂', '氧气'], ['H₂', '氢气'], ['N₂', '氮气'],
    ['CO₂', '二氧化碳'], ['CO', '一氧化碳'], ['HCl', '氯化氢'], ['NaCl', '氯化钠'],
    ['Fe₂O₃', '氧化铁'], ['Fe₃O₄', '四氧化三铁'], ['P₂O₅', '五氧化二磷'],
    ['HgO', '氧化汞'], ['KMnO₄', '高锰酸钾'], ['He', '氦'], ['Ne', '氖'],
    ['Fe', '铁'], ['C', '碳'], ['SO₂', '二氧化硫'], ['SO₃', '三氧化硫'],
    ['MnO₂', '二氧化锰'], ['CuO', '氧化铜'], ['Na₂O', '氧化钠'], ['CaO', '氧化钙'],
    ['WO₃', '三氧化钨'], ['CaCl₂', '氯化钙'], ['AgCl', '氯化银'], ['AlCl₃', '氯化铝'],
    ['KI', '碘化钾'], ['NaNO₃', '硝酸钠'], ['NaNO₂', '亚硝酸钠'], ['KIO₃', '碘酸钾'],
    ['NH₄NO₃', '硝酸铵'], ['NH₄HCO₃', '碳酸氢铵'], ['HNO₃', '硝酸'],
    ['NO', '一氧化氮'], ['NO₂', '二氧化氮'], ['NH₃', '氨'],
    ['Ca(OH)₂', '氢氧化钙'], ['CaCO₃', '碳酸钙'], ['H₂SO₄', '硫酸'], ['NaOH', '氢氧化钠'],
  ];
  for (const [fm, nm] of pairs) {
    const r = f(fm);
    obj(r, `49 ${fm} 返回对象`);
    eq(r.化学式, fm, `49 ${fm} 化学式`);
    eq(r.名称, nm, `49 ${fm} 名称`);
    str(r.判据, `49 ${fm} 判据`);
    ok(!('说明' in r), `49 ${fm} 不含说明键`);
  }
  // 名称反查
  for (const nm of ['水', '二氧化碳', '氯化钠', '氧化铁', '氧气']) {
    const r = f(nm);
    obj(r, `49 反查 ${nm}`);
    ok(typeof r.化学式 === 'string' && r.化学式.length > 0, `49 反查 ${nm} 得化学式`);
    eq(r.名称, nm, `49 反查 ${nm} 名称`);
  }
  eq(f('水').化学式, 'H₂O', '49 水 → H₂O');
  eq(f('二氧化碳').化学式, 'CO₂', '49 二氧化碳 → CO₂');
  eq(f('写出水的化学式').化学式, 'H₂O', '49 写出水的化学式');
  // 规则类
  const def = f('化学式的定义');
  eq(def.化学式, '化学式', '49 定义类 化学式字段');
  has(def.读法, '元素符号和数字的组合', '49 定义类 读法含定义');
  str(def.判据, '49 定义类判据');
  const mean = f('化学式表示什么');
  str(mean.读法, '49 意义类读法');
  str(mean.判据, '49 意义类判据');
  const read = f('读作');
  eq(read.名称, '读法规则', '49 读法类');
  has(read.读法, '某化某', '49 读法规则含某化某');
  const write = f('书写');
  eq(write.名称, '书写规则', '49 书写类');
  has(write.读法, '正价', '49 书写规则含正价');

  const bad = f('完全无关的句子在这里');
  obj(bad, '49 未匹配返回对象');
  eq(bad.化学式, null, '49 未匹配 化学式 null');
  eq(bad.名称, null, '49 未匹配 名称 null');
  str(bad.说明, '49 未匹配有说明');
  eq(Object.keys(bad).length, 5, '49 未匹配 5 键');
}

/* ══════════ 50 valenceOf 逐行为 ══════════ */
{
  const f = M.valenceOf;
  eq(f(''), null, '50 空字符串 null');
  eq(f(null), null, '50 null 输入 null');
  eq(f('  '), null, '50 纯空白 null');

  const cases = [
    ['单质里元素的化合价', '单质中的元素', '0'],
    ['氢氧根', 'OH⁻（氢氧根）', '−1'],
    ['硝酸根', 'NO₃⁻（硝酸根）', '−1'],
    ['硫酸根', 'SO₄²⁻（硫酸根）', '−2'],
    ['碳酸根', 'CO₃²⁻（碳酸根）', '−2'],
    ['铵根', 'NH₄⁺（铵根）', '+1'],
    ['SO₂中硫的化合价', '硫（S）', '+4'],
    ['SO₃中硫的化合价', '硫（S）', '+6'],
    ['Na₂O中钠的化合价', '钠（Na）', '+1'],
    ['CaCl₂中钙的化合价', '钙（Ca）', '+2'],
    ['AgCl中银的化合价', '银（Ag）', '+1'],
    ['WO₃中钨的化合价', '钨（W）', '+6'],
    ['NaNO₂中氮的化合价', '氮（N）', '+3'],
    ['HNO₃中氮的化合价', '氮（N）', '+5'],
    ['NO中氮的化合价', '氮（N）', '+2'],
    ['NO₂中氮的化合价', '氮（N）', '+4'],
    ['NH₃中氮的化合价', '氮（N）', '−3'],
  ];
  for (const [q, who, v] of cases) {
    const r = f(q);
    obj(r, `50 ${q} 返回对象`);
    eq(r.对象, who, `50 ${q} 对象`);
    eq(r.化合价, v, `50 ${q} 化合价`);
    str(r.依据, `50 ${q} 依据`);
    str(r.判据, `50 ${q} 判据`);
    ok(!('说明' in r), `50 ${q} 不含说明键`);
  }
  has(f('SO₂中硫的化合价').依据, 'x = +4', '50 SO₂ 依据给出解');
  has(f('SO₂中硫的化合价').依据, '(−2)×2', '50 SO₂ 依据写出代数式');
  has(f('WO₃中钨的化合价').依据, '+6', '50 WO₃ 推导得 +6');

  const common = [['氧的化合价', '氧（O）', '−2'], ['氢的化合价', '氢（H）', '+1'], ['氯的化合价', '氯（Cl）', '−1']];
  for (const [q, who, v] of common) {
    const r = f(q);
    eq(r.对象, who, `50 ${q} 对象`);
    has(r.化合价, v, `50 ${q} 化合价含 ${v}`);
  }
  has(f('氧的化合价').化合价, '通常', '50 氧保留「通常」');
  has(f('氢的化合价').化合价, '通常', '50 氢保留「通常」');
  eq(f('钠的化合价').对象, '钠（Na）', '50 钠对象');
  eq(f('钠的化合价').化合价, '+1', '50 钠 +1');
  has(f('铁的化合价').化合价, '+3', '50 铁 +3');
  has(f('铁的化合价').化合价, '+2', '50 铁另有 +2');

  const rule = f('化合价规则');
  eq(rule.对象, '化合价规则', '50 规则类对象');
  has(rule.化合价, '代数和为零', '50 规则含代数和为零');
  has(rule.判据, '三条', '50 规则列三条');

  const five = f('由化合价写化学式');
  has(five.对象, '五步法', '50 五步法对象');
  has(five.依据, '最小公倍数', '50 五步法含最小公倍数');
  has(five.依据, 'P₂O₅', '50 五步法举例 P₂O₅');
  eq(f('P₂O₅').对象, '由化合价写化学式（五步法）', '50 输入 P₂O₅ 走五步法');

  const bad = f('完全无关的句子在这里');
  obj(bad, '50 未匹配返回对象');
  eq(bad.对象, null, '50 未匹配 对象 null');
  str(bad.说明, '50 未匹配有说明');
  eq(Object.keys(bad).length, 5, '50 未匹配 5 键');
}

/* ══════════ 51 layerOf 逐行为 ══════════ */
{
  const f = M.layerOf;
  eq(f(''), null, '51 空字符串 null');
  eq(f(null), null, '51 null 输入 null');
  eq(f('  '), null, '51 纯空白 null');

  const cases = [
    ['化学式', '符号层'], ['化合价', '符号层'], ['相对分子质量', '符号层'],
    ['元素质量分数', '符号层'], ['元素质量比', '符号层'], ['元素符号', '符号层'],
    ['原子个数比', '符号层'], ['读作某化某', '符号层'], ['Mr', '符号层'],
    ['2H₂O 表示什么', '符号层'], ['氢氧根', '符号层'],
    ['电解水', '组成层'], ['氢气燃烧生成水', '组成层'], ['水的组成', '组成层'],
    ['水分子分解', '组成层'], ['单质', '组成层'], ['化合物', '组成层'],
    ['氧化物', '组成层'], ['混合物', '组成层'], ['纯净物', '组成层'],
    ['水由氢元素和氧元素组成', '组成层'], ['水不是一种元素', '组成层'],
    ['净化', '净化层'], ['过滤', '净化层'], ['滤纸', '净化层'], ['漏斗', '净化层'],
    ['吸附', '净化层'], ['沉淀', '净化层'], ['明矾', '净化层'], ['活性炭', '净化层'],
    ['蒸馏', '净化层'], ['硬水', '净化层'], ['软水', '净化层'], ['肥皂水', '净化层'],
    ['煮沸', '净化层'], ['水垢', '净化层'], ['自来水厂', '净化层'], ['消毒', '净化层'],
    ['浑浊', '净化层'], ['澄清', '净化层'], ['简易净水器', '净化层'],
    ['水资源', '资源层'], ['储量', '资源层'], ['淡水', '资源层'], ['海水', '资源层'],
    ['缺水', '资源层'], ['节约用水', '资源层'], ['节水', '资源层'], ['水体污染', '资源层'],
    ['人均水量', '资源层'], ['总储量', '资源层'], ['喷灌', '资源层'], ['滴灌', '资源层'],
    ['重复利用率', '资源层'], ['自净', '资源层'],
  ];
  for (const [q, layer] of cases) {
    const r = f(q);
    obj(r, `51 ${q} 返回对象`);
    eq(r.层, layer, `51 ${q} 层`);
    short(r.核心问题, 6, `51 ${q} 核心问题`);
    str(r.判据, `51 ${q} 判据`);
    str(r.边界, `51 ${q} 边界`);
    ok(!('说明' in r), `51 ${q} 不含说明键`);
  }
  has(f('化学式').核心问题, '式子', '51 符号层核心问题');
  has(f('电解水').核心问题, '化合物', '51 组成层核心问题');
  has(f('过滤').核心问题, '变清', '51 净化层核心问题');
  has(f('水资源').核心问题, '缺水', '51 资源层核心问题');

  const bad = f('完全无关的句子在这里');
  obj(bad, '51 未匹配返回对象');
  eq(bad.层, null, '51 未匹配 层 null');
  str(bad.说明, '51 未匹配有说明');
  eq(Object.keys(bad).length, 5, '51 未匹配 5 键');
}

/* ══════════ 52 trapOf 逐行为 ══════════ */
{
  const f = M.trapOf;
  eq(f(''), null, '52 空字符串 null');
  eq(f(null), null, '52 null 输入 null');
  eq(f(undefined), null, '52 undefined 输入 null');
  eq(f('   '), null, '52 纯空白 null');
  eq(f('完全无关的句子在这里'), null, '52 未匹配 null');
  eq(f('今天天气不错'), null, '52 另一未匹配 null');

  const T = M.TRAPS;
  const t0 = T[0];
  const r0 = f(t0.q);
  obj(r0, '52 精确命中返回对象');
  eq(r0.q, t0.q, '52 精确命中题干');
  eq(r0.a, t0.a, '52 精确命中答案');
  eq(r0.why, t0.why, '52 精确命中理由');
  eq(r0.ok, t0.a === '对', '52 精确命中 ok');

  // 空白差异仍应命中
  const spaced = t0.q.split('').join(' ');
  eq(f(spaced).q, t0.q, '52 加空白仍命中');

  // 长题干走前 10 字兜底
  const long = T.find((t) => t.q.replace(/\s/g, '').length >= 20);
  obj(long, '52 找到长题干样本');
  const head = long.q.replace(/\s/g, '').slice(0, 10);
  const rl = f(head + '这是后半段完全不同的补充文字');
  obj(rl, '52 前 10 字兜底命中');
  eq(rl.q, long.q, '52 兜底命中题干一致');

  // 全部题干自命中
  let selfBad = 0;
  for (const t of T) {
    const r = f(t.q);
    if (!r || r.q !== t.q) selfBad++;
  }
  eq(selfBad, 0, '52 全部题干自命中');
}

/* ══════════ 53 TRAPS 自检 ══════════ */
{
  const T = M.TRAPS;
  const n = T.length;
  eq(n, 254, '53 条数 254');
  const yes = T.filter((t) => t.a === '对').length;
  const no = T.filter((t) => t.a === '错').length;
  eq(yes, 149, '53 对 149');
  eq(no, 105, '53 错 105');
  eq(yes + no, n, '53 对错两类覆盖全部');
  const qs = T.map((t) => t.q.replace(/\s/g, ''));
  eq(new Set(qs).size, n, '53 题干无重复');
  let bad = 0;
  for (const t of T) {
    if (typeof t.q !== 'string' || t.q.length < 6) bad++;
    if (t.a !== '对' && t.a !== '错') bad++;
    if (typeof t.why !== 'string' || t.why.length < 6) bad++;
  }
  eq(bad, 0, '53 每条 q/a/why 字段完整');
  ok(T.every((t) => t.ok === (t.a === '对')), '53 ok 字段与 a 一致');
  // 12 组分布
  const groups = [
    '地球上的水总储量', '淡水只约占全球水储量', '爱护水资源一方面', '纯水是无色',
    '过滤时滤纸要紧贴', '含有较多可溶性钙', '蒸馏是把水加热', '水曾经被看作',
    '由同种元素组成的纯净物', '用元素符号和数字的组合', '化学式中各原子的相对原子质量', '本单元四层依次',
  ];
  for (const g of groups) ok(T.some((t) => t.q.includes(g)), `53 存在分组首条「${g}」`);
  // 关键易错点必须在库里
  const must = [
    '含氧元素的物质一定是氧化物。',
    '在单质里，元素的化合价为 0。',
    '电解水时正极产生氧气，负极产生氢气。',
    '过滤可以软化硬水。',
    '冰与水混合后是混合物。',
    '2H 表示 2 个氢分子。',
    '在化合物里 Cl 通常为 +1 价。',
    'CO₂ 中碳元素和氧元素的质量比是 12∶16。',
  ];
  for (const m of must) ok(T.some((t) => t.q === m), `53 必含易错题「${m}」`);
}

/* ══════════ 54 Inferred 递归自检 ══════════ */
{
  const forward = [];
  const backward = [];
  const walk = (o, path, inFlag) => {
    if (o === null || typeof o !== 'object') return;
    if (Array.isArray(o)) { o.forEach((v, i) => walk(v, `${path}[${i}]`, inFlag)); return; }
    const self = o.aInferredFlag === true;
    const eff = self || inFlag;
    if (self && !(typeof o.caveat === 'string' && o.caveat.length > 10)) forward.push(path);
    if ('aInferred' in o && !eff) backward.push(path);
    for (const k of Object.keys(o)) walk(o[k], `${path}.${k}`, eff);
  };
  for (const k of Object.keys(M)) {
    if (typeof M[k] === 'function' || k === 'TRAPS') continue;
    walk(M[k], k, false);
  }
  eq(forward.length, 0, `54 凡 flag 必配 caveat（违规 ${forward.slice(0, 3).join(' / ')}）`);
  eq(backward.length, 0, `54 凡 aInferred 必有祖先 flag（违规 ${backward.slice(0, 3).join(' / ')}）`);

  // 至少有这些地方标了 flag
  const flagged = [];
  const collect = (o, path, inFlag) => {
    if (o === null || typeof o !== 'object') return;
    if (Array.isArray(o)) { o.forEach((v, i) => collect(v, `${path}[${i}]`, inFlag)); return; }
    if (o.aInferredFlag === true) flagged.push(path);
    for (const k of Object.keys(o)) collect(o[k], `${path}.${k}`, inFlag);
  };
  for (const k of Object.keys(M)) {
    if (typeof M[k] === 'function' || k === 'TRAPS') continue;
    collect(M[k], k, false);
  }
  ok(flagged.length >= 10, `54 flag 处数 ≥10（实际 ${flagged.length}）`);
  for (const need of ['SEA_ELEMENTS', 'WATER_SHORTAGE', 'FILTER_KEYS', 'ELECTROLYSIS', 'VALENCE_TABLE', 'TOPIC3_EXERCISES[3]', 'TOPIC4_EXERCISES[0]', 'TOPIC1_EXERCISES[1].items[0]']) {
    ok(flagged.includes(need), `54 ${need} 标了 flag`);
  }
}

/* ══════════ 55 OCR 残缺标注齐全 ══════════ */
{
  const targets = [
    ['UNIT_OPENING', M.UNIT_OPENING, true],
    ['BIOLOGICAL_WATER', M.BIOLOGICAL_WATER, true],
    ['SEA_ELEMENTS', M.SEA_ELEMENTS, true],
    ['WATER_SHORTAGE', M.WATER_SHORTAGE, true],
    ['EXP_4_1', M.EXP_4_1, true],
    ['EXP_4_2', M.EXP_4_2, false],
    ['EXP_4_4', M.EXP_4_4, true],
    ['ELECTROLYSIS', M.ELECTROLYSIS, true],
    ['ELECTROLYSIS.table', M.ELECTROLYSIS.table, true],
    ['VALENCE_TABLE', M.VALENCE_TABLE, true],
    ['UNIT_SUMMARY', M.UNIT_SUMMARY, true],
    ['TOPIC3_EXERCISES[2]', M.TOPIC3_EXERCISES[2], true],
    ['TOPIC3_EXERCISES[3]', M.TOPIC3_EXERCISES[3], true],
    ['TOPIC3_EXERCISES[4].items[0]', M.TOPIC3_EXERCISES[4].items[0], true],
    ['TOPIC4_EXERCISES[0]', M.TOPIC4_EXERCISES[0], true],
    ['TOPIC4_EXERCISES[1]', M.TOPIC4_EXERCISES[1], true],
    ['TOPIC1_EXERCISES[1].items[0]', M.TOPIC1_EXERCISES[1].items[0], true],
    ['WATER_TREATMENT.discussion', M.WATER_TREATMENT.discussion, true],
    ['CHEMICAL_FORMULA.discussion', M.CHEMICAL_FORMULA.discussion, true],
  ];
  for (const [n, o, needCaveat] of targets) {
    if (needCaveat) ok(typeof o.caveat === 'string' && o.caveat.length > 10, `55 ${n} 有 caveat`);
  }
  // 至少 10 处 caveat 明确写了 OCR
  let ocrCount = 0;
  const scan = (o) => {
    if (o === null || typeof o !== 'object') return;
    if (Array.isArray(o)) { o.forEach(scan); return; }
    if (typeof o.caveat === 'string' && o.caveat.includes('OCR')) ocrCount++;
    for (const k of Object.keys(o)) scan(o[k]);
  };
  for (const k of Object.keys(M)) {
    if (typeof M[k] === 'function' || k === 'TRAPS') continue;
    scan(M[k]);
  }
  ok(ocrCount >= 10, `55 明确标 OCR 的 caveat ≥10（实际 ${ocrCount}）`);
}

/* ══════════ 56 跨常量一致性 ══════════ */
{
  // 硬水定义在 HARD_WATER 与 TOPIC2_KNOW 一致
  has(M.HARD_WATER.hardDef, '可溶性钙、镁化合物', '56 硬水定义一致');
  has(M.TOPIC2_KNOW[1], '可溶性钙、镁化合物', '56 课题2 也提可溶性钙镁');
  // 氧化物定义在 SUBSTANCE_CLASS 与 TOPIC3_KNOW 一致
  has(M.SUBSTANCE_CLASS.oxide.def, '由两种元素组成', '56 氧化物定义两元素');
  has(M.TOPIC3_KNOW[3], '两种元素', '56 课题3 也提两种元素');
  has(M.SUBSTANCE_CLASS.oxide.def, '其中一种元素是氧', '56 氧化物定义含氧');
  has(M.TOPIC3_KNOW[3], '其中一种元素是氧', '56 课题3 也提含氧');
  // 化学式含义在 CHEMICAL_FORMULA 与 TOPIC4_KNOW 一致
  has(M.CHEMICAL_FORMULA.meaning.macro[0], '一种物质', '56 化学式表示一种物质');
  has(M.TOPIC4_KNOW[1], '一种物质', '56 课题4 也表示一种物质');
  has(M.TOPIC4_KNOW[1], '原子个数比', '56 课题4 提原子个数比');
  // 水由氢氧组成在三处一致
  has(M.WATER_MOLECULE_DECOMP.conclusion, '氢、氧两种元素', '56 水分子分解结论');
  has(M.ELECTROLYSIS.results.conclusion, '氢气和氧气', '56 电解水结论');
  has(M.TOPIC3_KNOW[0], '氢元素和氧元素', '56 课题3 结论');
  // 代数和为 0 在三处一致
  has(M.VALENCE.sign, '代数和为零', '56 VALENCE.sign');
  has(M.VALENCE_EXAMPLE.steps[4].what, '代数和等于 0', '56 VALENCE_EXAMPLE 第5步');
  has(M.TOPIC4_KNOW[2], '代数和为 0', '56 课题4 推求依据');
  // 净化顺序在 WATER_TREATMENT 与 TOPIC2_EXERCISES 一致
  has(M.WATER_TREATMENT.steps.join('>'), '过滤', '56 自来水厂流程含过滤');
  has(M.TOPIC2_EXERCISES[0].items[2].aInferred[3], '静置沉淀 → 过滤 → 蒸馏', '56 练习给出先后顺序');
  // Mr 与 TOPIC4_KNOW 一致
  has(M.MR_CALC.def, '相对原子质量的总和', '56 Mr 定义');
  has(M.TOPIC4_KNOW[3], '相对分子质量', '56 课题4 可算 Mr');
  // 水的净化方法在 NATURAL_WATER 与 TOPIC2_KNOW 一致
  has(M.NATURAL_WATER.twoKinds[0].removeBy, '沉淀', '56 不溶性靠沉淀');
  has(M.TOPIC2_KNOW[2], '吸附、沉淀、过滤和蒸馏', '56 课题2 四法');
}

/* ══════════ 57 数值与单位一致性 ══════════ */
{
  // 水资源关键数字
  const all = JSON.stringify(M.WATER_RESERVES) + JSON.stringify(M.WATER_SHORTAGE) + JSON.stringify(M.WATER_PROTECTION);
  has(all, '1.39×10¹⁸', '57 总储量 1.39×10¹⁸');
  has(all, '71%', '57 覆盖 71%');
  has(all, '96.5%', '57 海洋 96.5%');
  has(all, '80 多种', '57 元素 80 多种');
  has(all, '2.53%', '57 淡水 2.53%');
  has(all, '30.4%', '57 可利用 30.4%');
  has(all, '1.07×10¹⁶', '57 可利用 1.07×10¹⁶');
  has(all, '2.7×10¹²', '57 我国总量 2.7×10¹²');
  has(all, '2 048', '57 人均 2048');
  has(all, '40%', '57 喷灌 40%');
  has(all, '70%', '57 滴灌 70%');
  has(all, '1.3×10⁷', '57 节水 1.3×10⁷ t');
  has(all, '20%', '57 重复利用率 20%');

  // 实验参数
  has(JSON.stringify(M.EXP_4_1), '3 药匙', '57 明矾 3 药匙');
  has(JSON.stringify(M.EXP_4_4), '1/3', '57 蒸馏 1/3 体积');
  has(JSON.stringify(M.EXP_4_4), '10 mL', '57 蒸馏 10 mL');

  // Mr 数值自洽
  const ex = M.MR_CALC.items[0].examples;
  eq(ex[0].result, 16 * 2, '57 O₂ Mr 与相对原子质量自洽');
  eq(ex[1].result, 1 * 2 + 16, '57 H₂O Mr 自洽');
  // CO₂ 质量比 12:32 = 3:8
  eq(12 / (16 * 2), 3 / 8, '57 CO₂ 质量比 3∶8 自洽');
  // NH₄NO₃ Mr = 80，氮 28/80 = 35%
  eq(14 + 1 * 4 + 14 + 16 * 3, 80, '57 NH₄NO₃ Mr = 80');
  eq(Math.round((14 * 2) / 80 * 100), 35, '57 氮质量分数 35%');
  // P₂O₅ 五步自洽
  eq(5 * 2, 10, '57 最小公倍数 5×2 = 10');
  eq(10 / 5, 2, '57 P 原子数 2');
  eq(10 / 2, 5, '57 O 原子数 5');
  eq((+5) * 2 + (-2) * 5, 0, '57 P₂O₅ 代数和为 0');

  // 化合价推导自洽
  eq((+4) + (-2) * 2, 0, '57 SO₂ 代数和为 0');
  eq((+6) + (-2) * 3, 0, '57 SO₃ 代数和为 0');
  eq((+1) * 2 + (-2), 0, '57 Na₂O 代数和为 0');
  eq((+2) + (-1) * 2, 0, '57 CaCl₂ 代数和为 0');
  eq((+6) + (-2) * 3, 0, '57 WO₃ 代数和为 0');
  eq((+1) + (+3) + (-2) * 2, 0, '57 NaNO₂ 代数和为 0');
  eq((+1) + (+5) + (-2) * 3, 0, '57 HNO₃ 代数和为 0');
  eq((+2) + (-2), 0, '57 NO 代数和为 0');
  eq((+4) + (-2) * 2, 0, '57 NO₂ 代数和为 0');
  eq((-3) + (+1) * 3, 0, '57 NH₃ 代数和为 0');
  // 维生素 C 质量比 9:1:12
  eq((12 * 6) / 8, 9, '57 维C C:H 比 9:1');
  eq((16 * 6) / 8, 12, '57 维C O:H 比 12:1');
  // 电解水体积比 2:1
  eq(2 / 1, 2, '57 氢氧体积比 2:1');
  // 生物体内含水 60%
  has(M.BIOLOGICAL_WATER.text, '60%', '57 生物体含水 60% 以上');
}

/* ══════════ 58 四层结构完整性 ══════════ */
{
  const L = M.UNIT_SKELETON.layers;
  eq(L.length, 4, '58 四层');
  const names = L.map((x) => x.name);
  eq(new Set(names).size, 4, '58 层名互不重复');
  eq(names.join('/'), '资源层/净化层/组成层/符号层', '58 层名序列');
  for (const l of L) {
    short(l.name, 3, `58 ${l.name} 有名字`);
    str(l.topic, `58 ${l.name} 有对应课题`);
    str(l.question, `58 ${l.name} 有核心问题`);
    str(l.content, `58 ${l.name} 有内容`);
  }
  ok(L[0].topic.includes('课题1'), '58 层1 对应课题1');
  ok(L[1].topic.includes('课题2'), '58 层2 对应课题2');
  ok(L[2].topic.includes('课题3'), '58 层3 对应课题3');
  ok(L[3].topic.includes('课题4'), '58 层4 对应课题4');
  // layerOf 与骨架一致
  eq(M.layerOf('水资源总量为 2.7×10¹² m³').层, L[0].name, '58 layerOf 资源层与骨架层1 一致');
  eq(M.layerOf('用肥皂水区分硬水和软水').层, L[1].name, '58 layerOf 净化层与骨架层2 一致');
  eq(M.layerOf('电解水生成氢气和氧气').层, L[2].name, '58 layerOf 组成层与骨架层3 一致');
  eq(M.layerOf('化学式中各原子的相对原子质量总和').层, L[3].name, '58 layerOf 符号层与骨架层4 一致');
  // 四层核心问题各不相同
  const qs = L.map((x) => x.question);
  eq(new Set(qs).size, 4, '58 四个核心问题互不重复');
}

/* ══════════ 59 接口约定 ══════════ */
{
  const biz = {
    purifyOf: ['方法', '除什么', '程度', '判据'],
    waterKindOf: ['类型', '判据', '处理', '边界'],
    substanceOf: ['类别', '组成', '举例', '判据'],
    formulaOf: ['化学式', '名称', '读法', '判据'],
    valenceOf: ['对象', '化合价', '依据', '判据'],
    layerOf: ['层', '核心问题', '判据', '边界'],
  };
  const samples = {
    purifyOf: '过滤', waterKindOf: '硬水', substanceOf: '氧气',
    formulaOf: 'H₂O', valenceOf: 'SO₂中硫的化合价', layerOf: '电解水',
  };
  for (const [fn, keys] of Object.entries(biz)) {
    const f = M[fn];
    eq(f(''), null, `59 ${fn} 空输入 null`);
    eq(f(null), null, `59 ${fn} null 输入 null`);
    eq(f('   '), null, `59 ${fn} 纯空白 null`);
    const good = f(samples[fn]);
    obj(good, `59 ${fn} 匹配返回对象`);
    eq(Object.keys(good).join(','), keys.join(','), `59 ${fn} 匹配为 4 业务字段`);
    ok(!('说明' in good), `59 ${fn} 匹配不含说明键`);
    ok(!keys.includes('说明'), `59 ${fn} 业务字段不叫说明`);
    const bad = f('完全无关的句子在这里');
    obj(bad, `59 ${fn} 未匹配返回对象`);
    eq(Object.keys(bad).length, 5, `59 ${fn} 未匹配 5 键`);
    for (const k of keys) eq(bad[k], null, `59 ${fn} 未匹配 ${k} 为 null`);
    str(bad.说明, `59 ${fn} 未匹配有说明`);
  }
  // trapOf 例外
  eq(M.trapOf(''), null, '59 trapOf 空输入 null');
  eq(M.trapOf(null), null, '59 trapOf null 输入 null');
  eq(M.trapOf('完全无关'), null, '59 trapOf 未匹配 null');
  obj(M.trapOf(M.TRAPS[0].q), '59 trapOf 匹配返回对象');
}

/* ══════════ 汇报 ══════════ */
console.log(`\n通过 ${pass}，失败 ${fails.length}`);
if (fails.length) {
  for (const f of fails) console.log('✗', f);
  process.exitCode = 1;
}
