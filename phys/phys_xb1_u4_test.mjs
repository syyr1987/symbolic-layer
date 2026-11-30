import * as M from './phys_xb1_u4.mjs';

let pass = 0;
const fails = [];
const ok = (c, label) => { if (c) pass++; else fails.push(label); };
const eq = (a, b, label) => ok(a === b, `${label}（期望 ${JSON.stringify(b)}，实际 ${JSON.stringify(a)}）`);
const has = (x, sub, label) => ok(String(x == null ? '' : x).includes(sub), `${label}（缺「${sub}」）`);
const arr = (x, label) => ok(Array.isArray(x) && x.length > 0, `${label}（非空数组）`);
const nonEmpty = (x, label) => ok(typeof x === 'string' && x.length > 0, `${label}（空字符串）`);
const keysOf = (x) => (x ? Object.keys(x).join(',') : 'null');

const Q4K = '对象,依据,要点,注意';
const Q4E = '对象,依据,要点,注意,说明';
const EXK = 'no,question,answer,keyPoint';
const TK = '术语,定义,要点,注意';
const NK = '对象,数值,含义,注意';
const TPK = 'q,a,why,ok';
const LFK = '层,核心问题,判据,边界';
const LFE = '层,核心问题,判据,边界,说明';
const SEC = '号,名,书页,导语,小节,核心';
const SUMM = '一条主线,三个判据,四个量,两条公式,一个反直觉,现实两层,说明';
const DTK = '表名,出处,列,行,表注,数据,说明';
const DTN = '本册本章表数,有数值的表,填空表,要点,易错';

const fnNull = (fn) => {
  for (const q of ['', '   ', null, undefined]) eq(M[fn](q), null, `${fn}(${JSON.stringify(q)}) 为 null`);
};
const fnEmpty = (fn, q, fields, hintSub) => {
  const o = M[fn](q);
  const fl = Array.isArray(fields) ? fields : fields.split(',');
  eq(keysOf(o), fields, `${fn}(${q}) EMPTY 字段集`);
  for (const f of fl) if (f !== '说明') eq(o[f], null, `${fn}(${q}) ${f} 为 null`);
  has(o['说明'], hintSub, `${fn}(${q}) 说明`);
  return o;
};
const checkEx = (list, name, n) => {
  eq(list.length, n, `${name} ${n} 题`);
  for (let i = 0; i < list.length; i++) {
    const e = list[i];
    eq(keysOf(e), EXK, `${name}[${i}] 字段集`);
    eq(e.no, i + 1, `${name}[${i}] 题号连续`);
    nonEmpty(e.question, `${name}[${i}] 题干非空`);
    nonEmpty(e.answer, `${name}[${i}] 答案非空`);
    nonEmpty(e.keyPoint, `${name}[${i}] 要点非空`);
    ok(/[。？）]$/.test(e.question), `${name}[${i}] 题干以句号问号或右括号结尾`);
    ok(e.question.length >= 18, `${name}[${i}] 题干不少于 18 字`);
    ok(e.answer.length >= 6, `${name}[${i}] 答案不少于 6 字`);
    ok(e.keyPoint.length >= 15, `${name}[${i}] 要点不少于 15 字`);
  }
};

// ============ 一、导出分类 ============
const ALL = Object.keys(M);
const FNS = ALL.filter((k) => typeof M[k] === 'function');
const ARRS = ALL.filter((k) => Array.isArray(M[k]));
const OBJS = ALL.filter((k) => M[k] && typeof M[k] === 'object' && !Array.isArray(M[k]));
eq(ALL.length, 114, '导出总数 114');
eq(FNS.length, 43, '函数 43（36 route + 7 查询）');
eq(ARRS.length, 21, '数组 21');
eq(OBJS.length, 50, '对象 50（8 章级 + 6 SECTION + 36 Q4）');
eq(FNS.length + ARRS.length + OBJS.length, ALL.length, '三类合计等于总数');

// ============ 二、三层划分 ============
eq(M.LAYERS.length, 3, '三层');
eq(M.LAYERS.map((l) => l['层']).join(','), '传播层,波动层,横波层', '层名与顺序');
for (const L of M.LAYERS) {
  eq(keysOf(L), LFK, `LAYERS.${L['层']} 字段集`);
  nonEmpty(L['核心问题'], `LAYERS.${L['层']}.核心问题`);
  nonEmpty(L['判据'], `LAYERS.${L['层']}.判据`);
  nonEmpty(L['边界'], `LAYERS.${L['层']}.边界`);
  ok(L['判据'].split('|').length >= 10, `LAYERS.${L['层']} 判据至少 10 个词`);
  ok(/不管|不涉及/.test(L['边界']), `LAYERS.${L['层']} 边界划清`);
  has(L['核心问题'], '、', `LAYERS.${L['层']} 核心问题用顿号列举`);
  ok(!L['核心问题'].includes('？'), `LAYERS.${L['层']} 核心问题不是问句`);
}
has(M.LAYERS[0]['判据'], '折射率', '传播层判据含折射率');
has(M.LAYERS[0]['判据'], '全反射', '传播层判据含全反射');
has(M.LAYERS[0]['判据'], '临界角', '传播层判据含临界角');
has(M.LAYERS[1]['判据'], '干涉', '波动层判据含干涉');
has(M.LAYERS[1]['判据'], '衍射', '波动层判据含衍射');
has(M.LAYERS[1]['判据'], '条纹间距', '波动层判据含条纹间距');
has(M.LAYERS[2]['判据'], '偏振', '横波层判据含偏振');
has(M.LAYERS[2]['判据'], '激光', '横波层判据含激光');
has(M.LAYERS[2]['判据'], '横波', '横波层判据含横波');
has(M.LAYERS[0]['边界'], '干涉', '传播层边界排除干涉');
has(M.LAYERS[1]['边界'], '振动方向', '波动层边界排除振动方向');
has(M.LAYERS[2]['边界'], '干涉条纹', '横波层边界排除干涉条纹');

// ============ 三、章首 ============
const UO = M.UNIT_OPENING;
eq(keysOf(UO), '章号,章名,书页,节数,章首图,引文,引文出处,章引言,说明', 'UNIT_OPENING 字段集');
eq(UO['章号'], '第四章', '章号');
eq(UO['章名'], '光', '章名');
eq(UO['书页'], '85-115', '书页');
eq(UO['节数'], 6, '节数 6');
eq(UO['章引言'], null, '本章无章引言');
has(UO['引文'], '固执于光的旧有理论', '引文含托马斯·杨原话');
has(UO['引文出处'], '托马斯·杨', '引文出处');
has(UO['章首图'], '没有独立', '章首图说明');
has(UO['说明'], '书页 85', '章首说明指向书页 85');

// ============ 四、骨架 ============
const US = M.UNIT_SKELETON;
eq(keysOf(US), '章号,章名,书页,节数,节,复习与提高,专栏,说明', 'UNIT_SKELETON 字段集');
eq(US['节'].length, 6, '骨架 6 节');
eq(US['节'].map((x) => x['号']).join(','), '4.1,4.2,4.3,4.4,4.5,4.6', '六节号与顺序');
eq(US['节'].map((x) => x['练习']).join(','), '6,4,4,3,4,5', '六节练习数');
eq(US['节'].map((x) => x['页数']).join(','), '5,5,6,3,4,6', '六节页数');
eq(US['节'].reduce((s, x) => s + x['练习'], 0), 26, '六节练习合计 26 题');
eq(US['复习与提高']['A组'], 5, 'A 组 5 题');
eq(US['复习与提高']['B组'], 5, 'B 组 5 题');
eq(US['节'].reduce((s, x) => s + x['练习'], 0) + 10, 36, '全章题数 36');
has(US['节'][3]['名'], '用双缝干涉测量光的波长', '4.4 是实验节');
has(US['节'][5]['名'], '激光', '4.6 双主题');
arr(US['专栏']['做一做'], '做一做非空');
arr(US['专栏']['科学漫步'], '科学漫步非空');
arr(US['专栏']['实验'], '实验非空');
has(US['专栏']['实验'].join(','), '测量玻璃的折射率', '实验含插针法');
has(US['说明'], '整节是实验', '骨架说明点出实验节');

// ============ 五、概念图 ============
const CM = M.CONCEPT_MAP;
eq(keysOf(CM), '主线,概念,关系,说明', 'CONCEPT_MAP 字段集');
arr(CM['概念']['传播层'], '传播层概念');
arr(CM['概念']['波动层'], '波动层概念');
arr(CM['概念']['横波层'], '横波层概念');
eq(Object.keys(CM['概念']).join(','), '传播层,波动层,横波层', '概念三层键名与顺序');
has(CM['概念']['传播层'].join(','), '临界角', '传播层概念含临界角');
has(CM['概念']['波动层'].join(','), '条纹间距', '波动层概念含条纹间距');
has(CM['概念']['横波层'].join(','), '透振方向', '横波层概念含透振方向');
eq(CM['关系'].length, 4, '概念关系 4 条');
has(CM['关系'][0], '折射率', '关系 1 讲折射率');
has(CM['关系'][1], 'Δx', '关系 2 讲条纹间距');
has(CM['关系'][2], '偏振', '关系 3 讲偏振');
has(CM['关系'][3], '激光', '关系 4 讲激光');
has(CM['说明'], '证据链', '概念图说明点出证据链');

// ============ 六、跨层 ============
const CL = M.CROSS_LAYER;
eq(keysOf(CL), '跨层,说明', 'CROSS_LAYER 字段集');
eq(CL['跨层'].length, 3, '跨层 3 条');
for (const c of CL['跨层']) {
  eq(keysOf(c), '从,到,桥,说法', `跨层 ${c['从']}→${c['到']} 字段集`);
  nonEmpty(c['桥'], `跨层 ${c['从']}→${c['到']} 桥`);
  nonEmpty(c['说法'], `跨层 ${c['从']}→${c['到']} 说法`);
}
eq(CL['跨层'].map((c) => `${c['从']}→${c['到']}`).join(','), '传播层→波动层,波动层→横波层,横波层→传播层', '跨层三条走向');
has(CL['跨层'][0]['桥'], '折射率', '传播→波动靠折射率');
has(CL['跨层'][1]['桥'], '偏振', '波动→横波靠偏振');
has(CL['跨层'][2]['桥'], '偏振', '横波→传播靠反射光的偏振');

// ============ 七、章小结 ============
const CS = M.CHAPTER_SUMMARY;
eq(keysOf(CS), SUMM, 'CHAPTER_SUMMARY 字段集');
for (const f of SUMM.split(',')) nonEmpty(CS[f], `CHAPTER_SUMMARY.${f}`);
has(CS['一条主线'], '传播层', '主线含传播层');
has(CS['一条主线'], '波动层', '主线含波动层');
has(CS['一条主线'], '横波层', '主线含横波层');
has(CS['三个判据'], '折射率', '判据含折射率');
has(CS['三个判据'], '偏振', '判据含偏振');
has(CS['四个量'], '48.8', '四个量含水的临界角');
has(CS['四个量'], '24.4', '四个量含金刚石临界角');
has(CS['两条公式'], 'sinθ1/sinθ2', '两条公式含折射定律');
has(CS['两条公式'], 'Δx', '两条公式含条纹间距');
has(CS['一个反直觉'], '等于或大于', '反直觉点出等于或大于');
has(CS['现实两层'], '光导纤维', '现实含光导纤维');
has(CS['现实两层'], '38 万千米', '现实含地月距离');

// ============ 八、六节 SECTION ============
const SECS = ['SECTION_41', 'SECTION_42', 'SECTION_43', 'SECTION_44', 'SECTION_45', 'SECTION_46'];
const SECNO = ['4.1', '4.2', '4.3', '4.4', '4.5', '4.6'];
const SECNAME = ['光的折射', '全反射', '光的干涉', '实验：用双缝干涉测量光的波长', '光的衍射', '光的偏振 激光'];
const SECPAGE = ['85-89', '90-94', '95-100', '101-103', '104-107', '108-113'];
for (let i = 0; i < 6; i++) {
  const s = M[SECS[i]];
  eq(keysOf(s), SEC, `${SECS[i]} 字段集`);
  eq(s['号'], SECNO[i], `${SECS[i]} 号`);
  eq(s['名'], SECNAME[i], `${SECS[i]} 名`);
  eq(s['书页'], SECPAGE[i], `${SECS[i]} 书页`);
  nonEmpty(s['导语'], `${SECS[i]} 导语`);
  arr(s['小节'], `${SECS[i]} 小节`);
  nonEmpty(s['核心'], `${SECS[i]} 核心`);
  ok(s['小节'].length >= 3, `${SECS[i]} 小节至少 3 项`);
}
has(M.SECTION_41['导语'], '射水鱼', 'SECTION_41 导语是射水鱼');
has(M.SECTION_42['导语'], '气泡', 'SECTION_42 导语是气泡');
has(M.SECTION_43['导语'], '肥皂膜', 'SECTION_43 导语是肥皂膜');
has(M.SECTION_44['导语'], 'Δx', 'SECTION_44 导语含 Δx');
has(M.SECTION_45['导语'], '光沿直线传播', 'SECTION_45 导语含光沿直线传播');
has(M.SECTION_46['导语'], '立体电影', 'SECTION_46 导语是立体电影');
has(M.SECTION_41['小节'].join(','), '测量玻璃的折射率', 'SECTION_41 含插针法实验');
has(M.SECTION_42['小节'].join(','), '光导纤维', 'SECTION_42 含光导纤维');
has(M.SECTION_43['小节'].join(','), '薄膜干涉', 'SECTION_43 含薄膜干涉');
has(M.SECTION_44['小节'].join(','), '光传感器', 'SECTION_44 含光传感器');
has(M.SECTION_45['小节'].join(','), '泊松亮斑', 'SECTION_45 含泊松亮斑');
has(M.SECTION_46['小节'].join(','), '激光', 'SECTION_46 含激光');

// ============ 九、折射率表 ============
arr(M.DATA_TABLE, 'DATA_TABLE 非空数组');
eq(M.DATA_TABLE.length, 1, '本章只有 1 张表');
const dt = M.DATA_TABLE[0];
eq(keysOf(dt), DTK, 'DATA_TABLE[0] 字段集');
has(dt['表名'], '折射率', 'DATA_TABLE 表名含折射率');
has(dt['表名'], '几种介质', 'DATA_TABLE 表名含几种介质');
has(dt['出处'], '书页 87', 'DATA_TABLE 出处指向书页 87');
has(dt['出处'], '未标表号', 'DATA_TABLE 说明教材未标表号');
eq(dt['列'].length, 2, 'DATA_TABLE 两列');
eq(dt['列'].join(','), '介质,折射率', 'DATA_TABLE 列名');
eq(dt['行'], 8, 'DATA_TABLE 八行');
eq(dt['数据'].length, 8, 'DATA_TABLE 八条数据');
eq(dt['数据'].map((x) => x[0]).join(','), '金刚石,二硫化碳,玻璃,水晶,氯化钠,酒精,水,空气', 'DATA_TABLE 八行介质名与顺序');
for (let i = 0; i < 8; i++) eq(dt['数据'][i].length, 2, `DATA_TABLE 第 ${i + 1} 行两列`);
eq(dt['数据'][0][1], '2.42', '金刚石 2.42');
eq(dt['数据'][1][1], '1.63', '二硫化碳 1.63');
eq(dt['数据'][2][1], '1.5 ~ 1.8', '玻璃区间');
eq(dt['数据'][3][1], '1.55', '水晶 1.55');
eq(dt['数据'][4][1], '1.54', '氯化钠 1.54');
eq(dt['数据'][5][1], '1.36', '酒精 1.36');
eq(dt['数据'][6][1], '1.33', '水 1.33');
eq(dt['数据'][7][1], '1.000 28', '空气 1.000 28');
has(dt['表注'], '589.3', '表注含波长 589.3 nm');
has(dt['表注'], '20 ℃', '表注含温度 20 ℃');
has(dt['说明'], '左栏', '说明提到左右两栏');
has(dt['说明'], '金刚石', '说明提到左栏首项');

const DN = M.DATA_TABLE_NOTE;
eq(keysOf(DN), DTN, 'DATA_TABLE_NOTE 字段集');
eq(DN['本册本章表数'], 1, '本章表数 1');
eq(DN['有数值的表'], 1, '有数值的表 1');
eq(DN['填空表'], 0, '填空表 0');
has(DN['要点'], '书页 87', 'DATA_TABLE_NOTE 要点指向书页 87');
has(DN['要点'], '589.3', 'DATA_TABLE_NOTE 要点含波长');
has(DN['易错'], '1.5 ~ 1.8', 'DATA_TABLE_NOTE 易错含玻璃区间');
has(DN['易错'], '1.000 28', 'DATA_TABLE_NOTE 易错含空气值');

// ============ 十、术语表 18 条 ============
const TL = M.TERM_LIST;
eq(TL.length, 18, 'TERM_LIST 18 条');
const TERM_NAMES = '折射定律,折射率,光疏介质与光密介质,全反射,临界角,光导纤维,干涉,路程差,条纹间距,薄膜干涉,衍射,衍射光栅,泊松亮斑,偏振现象,偏振片,自然光,偏振光,激光';
eq(TL.map((t) => t['术语']).join(','), TERM_NAMES, 'TERM_LIST 术语名与顺序');
for (const t of TL) {
  eq(keysOf(t), TK, `TERM_LIST.${t['术语']} 字段集`);
  nonEmpty(t['定义'], `TERM_LIST.${t['术语']}.定义`);
  nonEmpty(t['要点'], `TERM_LIST.${t['术语']}.要点`);
  nonEmpty(t['注意'], `TERM_LIST.${t['术语']}.注意`);
  ok(t['定义'].length >= 15, `TERM_LIST.${t['术语']} 定义不少于 15 字`);
}
eq(new Set(TL.map((t) => t['术语'])).size, 18, '18 个术语名互不重复');
has(TL[0]['定义'], '同一平面', '折射定律定义含三线共面');
has(TL[1]['定义'], '绝对折射率', '折射率定义含绝对折射率');
has(TL[1]['要点'], '大于 1', '折射率要点含大于 1');
has(TL[2]['要点'], '相对', '光疏光密要点含相对');
has(TL[4]['要点'], '48.8', '临界角要点含水的临界角 48.8°');
has(TL[5]['要点'], '内芯', '光导纤维要点含内芯');
has(TL[6]['要点'], '三个条件', '干涉要点含三个条件');
has(TL[7]['要点'], '偶数倍', '路程差要点含偶数倍');
has(TL[8]['定义'], 'Δx', '条纹间距定义含 Δx');
has(TL[9]['定义'], '两个面', '薄膜干涉定义含两个面');
has(TL[10]['要点'], '一切波都能衍射', '衍射要点含一切波都能衍射');
has(TL[11]['要点'], '等距', '衍射光栅要点含等距');
has(TL[12]['要点'], '阿拉果', '泊松亮斑要点含阿拉果');
has(TL[13]['要点'], '横波', '偏振现象要点含横波');
has(TL[14]['要点'], '透振方向', '偏振片要点含透振方向');
has(TL[15]['定义'], '一切方向', '自然光定义含一切方向');
has(TL[16]['定义'], '特定的方向', '偏振光定义含特定的方向');
has(TL[17]['要点'], '相干性', '激光要点含相干性');

// ============ 十一、数值清单 22 条 ============
const NL = M.NUM_LIST;
eq(NL.length, 22, 'NUM_LIST 22 条');
for (const n of NL) {
  eq(keysOf(n), NK, `NUM_LIST.${n['对象']} 字段集`);
  nonEmpty(n['数值'], `NUM_LIST.${n['对象']}.数值`);
  nonEmpty(n['含义'], `NUM_LIST.${n['对象']}.含义`);
  nonEmpty(n['注意'], `NUM_LIST.${n['对象']}.注意`);
}
eq(new Set(NL.map((n) => n['对象'])).size, 22, '22 个数值对象名互不重复');
const NMOF = (name) => NL.find((n) => n['对象'] === name);
eq(NMOF('金刚石的折射率')['数值'], '2.42', '金刚石折射率 2.42');
eq(NMOF('玻璃的折射率')['数值'], '1.5 ~ 1.8', '玻璃折射率区间');
eq(NMOF('水的折射率')['数值'], '1.33', '水折射率 1.33');
eq(NMOF('空气的折射率')['数值'], '1.000 28', '空气折射率 1.000 28');
eq(NMOF('水的临界角')['数值'], '48.8°', '水临界角 48.8°');
eq(NMOF('玻璃的临界角')['数值'], '32° ~ 42°', '玻璃临界角区间');
eq(NMOF('金刚石的临界角')['数值'], '24.4°', '金刚石临界角 24.4°');
has(NMOF('4.1 例题中光在油中的速度')['数值'], '1.9×10⁸', '油中光速 1.9×10⁸');
eq(NMOF('杨氏双缝干涉实验的年份')['数值'], '1801 年', '杨氏实验 1801');
eq(NMOF('泊松亮斑事件的年份')['数值'], '1818 年', '泊松亮斑 1818');
eq(NMOF('劳厄观测 X 射线衍射的年份')['数值'], '1912 年', '劳厄 1912');
eq(NMOF('劳厄获诺贝尔物理学奖的年份')['数值'], '1914 年', '劳厄诺奖 1914');
eq(NMOF('布拉格父子获诺贝尔物理学奖的年份')['数值'], '1915 年', '布拉格 1915');
eq(NMOF('DNA 双螺旋相关诺贝尔奖的年份')['数值'], '1962 年', 'DNA 诺奖 1962');
eq(NMOF('激光诞生的年份')['数值'], '1960 年', '激光 1960');
has(NMOF('地球到月亮的距离')['数值'], '38 万千米', '地月 38 万千米');
has(NMOF('可见光的波长数量级')['数值'], '微米', '可见光波长微米量级');
has(NMOF('人眼瞳孔直径的数量级')['数值'], '毫米', '瞳孔毫米量级');
has(NMOF('4.1 第 2 题的折射角')['数值'], '30°', '4.1-2 答案 30°');
has(NMOF('4.1 第 3 题求得的折射率')['数值'], '1.12', '4.1-3 答案 1.12');
has(NMOF('4.1 第 4 题的坦克孔尺寸')['数值'], '20 cm', '坦克壁厚 20 cm');
has(NMOF('折射率表的测量条件')['数值'], '589.3', '表注波长 589.3 nm');

// ============ 十二、陷阱 37 条（11 + 16 + 10）============
eq(M.TRAPS_FORM.length, 11, 'TRAPS_FORM 11 条');
eq(M.TRAPS_DESC.length, 16, 'TRAPS_DESC 16 条');
eq(M.TRAPS_PHENOM.length, 10, 'TRAPS_PHENOM 10 条');
eq(M.TRAPS.length, 37, 'TRAPS 合计 37 条');
eq(M.TRAPS.length, M.TRAPS_FORM.length + M.TRAPS_DESC.length + M.TRAPS_PHENOM.length, '三组之和等于总数');
for (const t of M.TRAPS) {
  eq(keysOf(t), TPK, `TRAPS「${t.q.slice(0, 10)}」字段集`);
  ok(/[。？]$/.test(t.q), `TRAPS「${t.q.slice(0, 10)}」题干带中文句号`);
  eq(t.ok, t.a === '对', `TRAPS「${t.q.slice(0, 10)}」ok 与 a 一致`);
  nonEmpty(t.why, `TRAPS「${t.q.slice(0, 10)}」why`);
  ok(t.why.length >= 15, `TRAPS「${t.q.slice(0, 10)}」why 不少于 15 字`);
}
eq(new Set(M.TRAPS.map((t) => t.q)).size, 37, '37 条陷阱题干互不重复');
const nDui = M.TRAPS.filter((t) => t.a === '对').length;
const nCuo = M.TRAPS.filter((t) => t.a === '错').length;
eq(nDui + nCuo, 37, '对错合计 37');
eq(nDui, 16, '对 16 条');
eq(nCuo, 21, '错 21 条');
const TQ = (sub) => M.TRAPS.find((t) => t.q.includes(sub));
eq(TQ('只会发生反射')['a'], '错', '陷阱：只反射或只折射 错');
eq(TQ('成正比')['a'], '错', '陷阱：入射角折射角成正比 错');
eq(TQ('任何介质的折射率都大于 1')['a'], '对', '陷阱：n 大于 1 对');
eq(TQ('光疏介质的密度')['a'], '错', '陷阱：光疏密度小 错');
eq(TQ('恰好等于临界角')['a'], '对', '陷阱：等于临界角也全反射 对');
eq(TQ('镀了高反射膜')['a'], '错', '陷阱：全反射棱镜靠镀膜 错');
eq(TQ('两个独立的普通光源')['a'], '错', '陷阱：普通光源能干涉 错');
eq(TQ('屏中央 P0 点是暗条纹')['a'], '错', '陷阱：中央是暗纹 错');
eq(TQ('条纹是等间距的')['a'], '对', '陷阱：双缝等间距 对');
eq(TQ('分母是 n。')['a'], '错', '陷阱：分母是 n 错');
eq(TQ('缝越窄')['a'], '对', '陷阱：缝窄中央更宽 对');
eq(TQ('更宽更暗')['a'], '错', '陷阱：光栅条纹更宽更暗 错');
eq(TQ('泊松在实验中首先观察到')['a'], '错', '陷阱：泊松自己观察到 错');
eq(TQ('纵波也能发生偏振')['a'], '错', '陷阱：纵波能偏振 错');
eq(TQ('干涉和衍射现象可以证明光是横波')['a'], '错', '陷阱：干涉衍射证横波 错');
eq(TQ('偏振现象可以证明光是横波')['a'], '对', '陷阱：偏振证横波 对');
eq(TQ('爱因斯坦')['a'], '错', '陷阱：爱因斯坦造激光 错');
eq(TQ('相干性好、平行度好、亮度高')['a'], '对', '陷阱：激光三特点 对');

// ============ 十三、八组 36 题 ============
checkEx(M.EXERCISES_41, 'EXERCISES_41', 6);
checkEx(M.EXERCISES_42, 'EXERCISES_42', 4);
checkEx(M.EXERCISES_43, 'EXERCISES_43', 4);
checkEx(M.EXERCISES_44, 'EXERCISES_44', 3);
checkEx(M.EXERCISES_45, 'EXERCISES_45', 4);
checkEx(M.EXERCISES_46, 'EXERCISES_46', 5);
checkEx(M.EXERCISES_REVIEW_A, 'EXERCISES_REVIEW_A', 5);
checkEx(M.EXERCISES_REVIEW_B, 'EXERCISES_REVIEW_B', 5);
eq(6 + 4 + 4 + 3 + 4 + 5 + 5 + 5, 36, '八组合计 36 题');
const ALLEX = [...M.EXERCISES_41, ...M.EXERCISES_42, ...M.EXERCISES_43, ...M.EXERCISES_44, ...M.EXERCISES_45, ...M.EXERCISES_46, ...M.EXERCISES_REVIEW_A, ...M.EXERCISES_REVIEW_B];
eq(ALLEX.length, 36, '全章 36 题');
eq(new Set(ALLEX.map((e) => e.question)).size, 36, '36 条题干互不重复');

// 各题答案关键词（从实际数据核对）
has(M.EXERCISES_41[0].answer, '乙、丙', '4.1-1 答案乙丙可能');
has(M.EXERCISES_41[0].answer, '甲、丁', '4.1-1 答案甲丁不可能');
has(M.EXERCISES_41[1].answer, '30°', '4.1-2 折射角 30°');
has(M.EXERCISES_41[2].answer, '1.12', '4.1-3 折射率 1.12');
has(M.EXERCISES_41[2].answer, '2.7×10⁸', '4.1-3 光速 2.7×10⁸');
has(M.EXERCISES_41[3].answer, '100°', '4.1-4 角度范围 100°');
has(M.EXERCISES_41[4].answer, '侧移', '4.1-5 证侧移');
has(M.EXERCISES_41[5].answer, '柱面透镜', '4.1-6 柱面透镜');
has(M.EXERCISES_42[0].answer, '41.8', '4.2-1 玻璃 41.8°');
has(M.EXERCISES_42[0].answer, '24.4', '4.2-1 金刚石 24.4°');
has(M.EXERCISES_42[1].answer, '不能', '4.2-2 不能全反射');
has(M.EXERCISES_42[2].answer, '24.6', '4.2-3 临界角 24.6°');
has(M.EXERCISES_42[3].answer, 'n² − 1', '4.2-4 条件 sinθ ≤ √(n²−1)');
has(M.EXERCISES_43[0].answer, '波', '4.3-1 证明光是波');
has(M.EXERCISES_43[1].answer, '较弱', '4.3-2 A 处声音较弱');
has(M.EXERCISES_43[1].answer, '较强', '4.3-2 B 处声音较强');
has(M.EXERCISES_43[2].answer, '暗条纹', '4.3-3 暗条纹');
has(M.EXERCISES_43[3].answer, '稀疏', '4.3-4 条纹变稀疏');
has(M.EXERCISES_44[0].answer, '变大', '4.4-1(1) 变大');
has(M.EXERCISES_44[0].answer, '红', '4.4-1(2) 红光波长长');
has(M.EXERCISES_44[1].answer, 'n−1', '4.4-2 放大 n−1 倍');
has(M.EXERCISES_44[2].answer, '10⁻⁷', '4.4-3 波长量级 10⁻⁷');
has(M.EXERCISES_45[0].answer, '彩色条纹', '4.5-1 彩色条纹');
has(M.EXERCISES_45[1].answer, '变暗', '4.5-2 亮度变暗');
has(M.EXERCISES_45[1].answer, '变宽', '4.5-2 条纹变宽');
has(M.EXERCISES_45[2].answer, '圆形', '4.5-3 孔小时变圆形');
has(M.EXERCISES_45[3].answer, '模糊', '4.5-4 世界模糊');
has(M.EXERCISES_46[0].answer, '横波', '4.6-1 证明横波');
has(M.EXERCISES_46[1].answer, '竖直', '4.6-2 透振方向竖直');
has(M.EXERCISES_46[2].answer, '全息', '4.6-3 全息照相');
has(M.EXERCISES_46[3].answer, '平行度', '4.6-4 平行度好');
has(M.EXERCISES_46[4].answer, '光刀', '4.6-5 医学光刀');
has(M.EXERCISES_REVIEW_A[0].answer, '偏振', 'A-1(2) 偏振');
has(M.EXERCISES_REVIEW_A[1].answer, '上浮', 'A-2 字上浮');
has(M.EXERCISES_REVIEW_A[2].answer, 'R/r', 'A-3 证 n = R/r');
has(M.EXERCISES_REVIEW_A[3].answer, '相等', 'A-4 时间相等');
has(M.EXERCISES_REVIEW_A[4].answer, '45°', 'A-5 临界角 45°');
has(M.EXERCISES_REVIEW_B[0].answer, '法线', 'B-1 逐层靠拢法线');
has(M.EXERCISES_REVIEW_B[1].answer, 'r²', 'B-2 n = √(r²+h²)/r');
has(M.EXERCISES_REVIEW_B[2].answer, '22.5', 'B-3 22.5°');
has(M.EXERCISES_REVIEW_B[3].answer, '2a', 'B-4 d = 2a');
has(M.EXERCISES_REVIEW_B[4].answer, 'πR/3', 'B-5 弧长 πR/3');

// ============ 十四、36 个 Q4 业务对象 ============
const OBJ_SPEC = [
  ['REFLECTION_REFRACTION', '反射与折射', '一部分光会返回'],
  ['REFRACTION_LAW', '折射定律', '斯涅耳'],
  ['REFRACTIVE_INDEX', '折射率', '绝对折射率'],
  ['REFRACTIVE_INDEX_TABLE', '几种介质的折射率表', '金刚石'],
  ['OPTICAL_PATH_REVERSIBLE', '光路可逆', '可逆'],
  ['GLASS_REFRACTIVE_INDEX_EXPERIMENT', '测量玻璃的折射率（实验）', '大头针'],
  ['OPTICALLY_THINNER_DENSER', '光疏介质与光密介质', '光疏介质'],
  ['TOTAL_REFLECTION', '全反射', '折射光完全消失'],
  ['CRITICAL_ANGLE', '临界角', '临界角'],
  ['TOTAL_REFLECTION_PRISM', '全反射棱镜', '全反射棱镜'],
  ['OPTICAL_FIBER', '光导纤维', '光导纤维'],
  ['TOTAL_REFLECTION_APPLICATIONS', '全反射的应用', '内窥镜'],
  ['LIGHT_INTERFERENCE_COND', '光的干涉条件', '频率相同'],
  ['DOUBLE_SLIT_INTERFERENCE', '双缝干涉', '双缝'],
  ['PATH_DIFFERENCE', '路程差与明暗条纹', '半波长'],
  ['FRINGE_SPACING', '条纹间距', '中心间距'],
  ['YOUNG_DOUBLE_SLIT', '杨氏双缝干涉实验', '1801'],
  ['THIN_FILM_INTERFERENCE', '薄膜干涉', '薄膜干涉'],
  ['DOUBLE_SLIT_EXPERIMENT_AIM', '用双缝干涉测量光的波长（实验目的）', 'Δx'],
  ['DOUBLE_SLIT_APPARATUS', '双缝干涉的实验装置', '滤光片'],
  ['DOUBLE_SLIT_MEASURE_L', '测量双缝到屏的距离 l', '刻度尺'],
  ['DOUBLE_SLIT_MEASURE_DX', '测量相邻两条亮条纹间的距离 Δx', '测量头'],
  ['DOUBLE_SLIT_DATA_ANALYSIS', '双缝干涉实验的数据分析', '设计表格'],
  ['LIGHT_SENSOR_EXPERIMENT', '用光传感器做双缝干涉的实验', '光传感器'],
  ['SINGLE_SLIT_DIFFRACTION', '单缝衍射', '狭缝'],
  ['DIFFRACTION_CONDITION', '明显衍射的条件', '衍射'],
  ['WHITE_LIGHT_DIFFRACTION', '白光的单缝衍射', '彩色'],
  ['DIFFRACTION_GRATING', '衍射光栅', '光栅'],
  ['POISSON_SPOT', '泊松亮斑', '1818'],
  ['XRAY_DIFFRACTION', 'X 射线衍射', 'X 射线'],
  ['POLARIZATION', '偏振现象', '偏振'],
  ['POLARIZER', '偏振片与透振方向', '偏振片'],
  ['NATURAL_LIGHT', '自然光', '自然光'],
  ['POLARIZED_LIGHT', '偏振光', '偏振光'],
  ['POLARIZATION_APPLICATION', '偏振现象的应用', '偏振'],
  ['LASER', '激光', '1960'],
];
eq(OBJ_SPEC.length, 36, 'Q4 对象清单 36 条');
eq(OBJ_SPEC.map((x) => x[0]).join(','), Object.keys(M.OBJ_OF).join(','), 'Q4 清单与 OBJ_OF 键序一致');
for (const [name, objName, kw] of OBJ_SPEC) {
  const o = M[name];
  eq(keysOf(o), Q4K, `${name} 字段集`);
  eq(o['对象'], objName, `${name} 对象名`);
  nonEmpty(o['依据'], `${name} 依据`);
  nonEmpty(o['要点'], `${name} 要点`);
  nonEmpty(o['注意'], `${name} 注意`);
  has(o['依据'], kw, `${name} 依据含「${kw}」`);
  ok(o['依据'].length >= 40, `${name} 依据不少于 40 字`);
  ok(o['要点'].length >= 15, `${name} 要点不少于 15 字`);
  ok(o['注意'].length >= 10, `${name} 注意不少于 10 字`);
}
eq(new Set(OBJ_SPEC.map((x) => x[1])).size, 36, '36 个对象名互不重复');
// 三层归属：12 + 18 + 6
const PROP_KEYS = ['REFLECTION_REFRACTION', 'REFRACTION_LAW', 'REFRACTIVE_INDEX', 'REFRACTIVE_INDEX_TABLE', 'OPTICAL_PATH_REVERSIBLE', 'GLASS_REFRACTIVE_INDEX_EXPERIMENT', 'OPTICALLY_THINNER_DENSER', 'TOTAL_REFLECTION', 'CRITICAL_ANGLE', 'TOTAL_REFLECTION_PRISM', 'OPTICAL_FIBER', 'TOTAL_REFLECTION_APPLICATIONS'];
const WAVE_KEYS = ['LIGHT_INTERFERENCE_COND', 'DOUBLE_SLIT_INTERFERENCE', 'PATH_DIFFERENCE', 'FRINGE_SPACING', 'YOUNG_DOUBLE_SLIT', 'THIN_FILM_INTERFERENCE', 'DOUBLE_SLIT_EXPERIMENT_AIM', 'DOUBLE_SLIT_APPARATUS', 'DOUBLE_SLIT_MEASURE_L', 'DOUBLE_SLIT_MEASURE_DX', 'DOUBLE_SLIT_DATA_ANALYSIS', 'LIGHT_SENSOR_EXPERIMENT', 'SINGLE_SLIT_DIFFRACTION', 'DIFFRACTION_CONDITION', 'WHITE_LIGHT_DIFFRACTION', 'DIFFRACTION_GRATING', 'POISSON_SPOT', 'XRAY_DIFFRACTION'];
const TRANS_KEYS = ['POLARIZATION', 'POLARIZER', 'NATURAL_LIGHT', 'POLARIZED_LIGHT', 'POLARIZATION_APPLICATION', 'LASER'];
eq(PROP_KEYS.length, 12, '传播层 12 对象');
eq(WAVE_KEYS.length, 18, '波动层 18 对象');
eq(TRANS_KEYS.length, 6, '横波层 6 对象');
eq(PROP_KEYS.length + WAVE_KEYS.length + TRANS_KEYS.length, 36, '三层对象合计 36');
eq([...PROP_KEYS, ...WAVE_KEYS, ...TRANS_KEYS].join(','), OBJ_SPEC.map((x) => x[0]).join(','), '三层归属与 OBJ_OF 键序完全一致');

// ============ 十五、HINT / ROUTES / OBJ_OF 一致性 ============
eq(Object.keys(M.HINT).length, 36, 'HINT 36 条');
eq(M.ROUTES.length, 36, 'ROUTES 36 条');
eq(Object.keys(M.OBJ_OF).length, 36, 'OBJ_OF 36 条');
eq(Object.keys(M.HINT).join(','), M.ROUTES.map((r) => r.key).join(','), 'HINT 键序与 ROUTES 一致');
eq(Object.keys(M.OBJ_OF).join(','), M.ROUTES.map((r) => r.key).join(','), 'OBJ_OF 键序与 ROUTES 一致');
for (const r of M.ROUTES) {
  eq(keysOf(r), 'key,name,terms', `ROUTES.${r.key} 字段集`);
  nonEmpty(r['name'], `ROUTES.${r.key}.name`);
  arr(r['terms'], `ROUTES.${r.key}.terms`);
  ok(r['terms'].length >= 3, `ROUTES.${r.key} 至少 3 个专用词`);
  nonEmpty(M.HINT[r.key], `HINT.${r.key}`);
  has(M.HINT[r.key], '不涉及', `HINT.${r.key} 含不涉及边界`);
  ok(M.HINT[r.key].length >= 20, `HINT.${r.key} 不少于 20 字`);
}
const allTerms = M.ROUTES.flatMap((r) => r.terms);
eq(new Set(allTerms).size, allTerms.length, '专用词全局不重复');
// 每个对象都能被自己的 route 用首个专用词自命中
const camel = (k) => { const p = k.split('_'); return p[0].toLowerCase() + p.slice(1).map((x) => x[0] + x.slice(1).toLowerCase()).join(''); };
for (const [name] of OBJ_SPEC) {
  const fn = camel(name) + 'Of';
  eq(typeof M[fn], 'function', `缺 route 函数 ${fn}`);
  const r = M.ROUTES.find((x) => x.key === name);
  eq(M[fn](r.terms[0]), M[name], `${fn}(${r.terms[0]}) 自命中`);
}

// ============ 十六、36 个 route 三态 ============
const NS = (s) => String(s == null ? '' : s).replace(/\s/g, '');
for (const r of M.ROUTES) {
  const fn = (() => { const p = r.key.split('_'); return p[0].toLowerCase() + p.slice(1).map((x) => x[0] + x.slice(1).toLowerCase()).join(''); })() + 'Of';
  // 态一：空输入 null
  fnNull(fn);
  // 态二：自命中
  eq(M[fn](r.terms[0]), M.OBJ_OF[r.key], `${fn} 自命中`);
  // 态三：未命中 EMPTY
  fnEmpty(fn, '量子色动力学的渐近自由', Q4E, '没有命中');
  // 态四：命中别人 → 说明含「问的是」
  const other = M.ROUTES.find((x) => x.key !== r.key && !r.terms.some((t) => NS(x.terms[0]).includes(NS(t))));
  ok(!!other, `${fn} 能找到不与自己冲突的对照 route`);
  if (other) {
    const got = M[fn](other.terms[0]);
    eq(got['对象'], null, `${fn}(${other.terms[0]}) 对象 null`);
    has(got['说明'], '问的是', `${fn}(${other.terms[0]}) 说明含问的是`);
    has(got['说明'], other['name'], `${fn}(${other.terms[0]}) 说明点出对方名`);
  }
  // 态五：专属词可达
  const reachable = r.terms.filter((t) => {
    for (const rr of M.ROUTES) if (rr.terms.includes(t)) return rr.key === r.key;
    return false;
  });
  ok(reachable.length > 0, `${fn} 至少一个专属词`);
}

// ============ 十七、七个查询函数 ============
// dataTableOf
eq(M.dataTableOf('折射率'), M.DATA_TABLE, 'dataTableOf 折射率');
eq(M.dataTableOf('表格'), M.DATA_TABLE, 'dataTableOf 表格');
eq(M.dataTableOf('数据'), M.DATA_TABLE, 'dataTableOf 数据');
eq(M.dataTableOf('介质的折射率'), M.DATA_TABLE, 'dataTableOf 介质的折射率');
fnNull('dataTableOf');
eq(M.dataTableOf('量子色动力学'), null, 'dataTableOf 未命中 null');

// crossLayerOf
eq(M.crossLayerOf('跨层'), M.CROSS_LAYER, 'crossLayerOf 跨层');
eq(M.crossLayerOf('三层'), M.CROSS_LAYER, 'crossLayerOf 三层');
eq(M.crossLayerOf('层与层'), M.CROSS_LAYER, 'crossLayerOf 层与层');
eq(M.crossLayerOf('两层'), M.CROSS_LAYER, 'crossLayerOf 两层');
eq(M.crossLayerOf('为什么长这样'), M.CROSS_LAYER, 'crossLayerOf 为什么长这样');
eq(M.crossLayerOf('三层怎么接'), M.CROSS_LAYER, 'crossLayerOf 三层怎么接');
fnNull('crossLayerOf');
const clE = fnEmpty('crossLayerOf', '量子色动力学', '跨层,说明', '跨层');
has(clE['说明'], '传播层', 'crossLayerOf EMPTY 说明含传播层');
has(clE['说明'], '横波层', 'crossLayerOf EMPTY 说明含横波层');

// layerOf
eq(M.layerOf('传播层'), M.LAYERS[0], 'layerOf 传播层');
eq(M.layerOf('波动层'), M.LAYERS[1], 'layerOf 波动层');
eq(M.layerOf('横波层'), M.LAYERS[2], 'layerOf 横波层');
eq(M.layerOf('全反射')['层'], '传播层', 'layerOf 全反射');
eq(M.layerOf('折射率')['层'], '传播层', 'layerOf 折射率');
eq(M.layerOf('临界角')['层'], '传播层', 'layerOf 临界角');
eq(M.layerOf('双缝干涉')['层'], '波动层', 'layerOf 双缝干涉');
eq(M.layerOf('条纹间距')['层'], '波动层', 'layerOf 条纹间距');
eq(M.layerOf('衍射')['层'], '波动层', 'layerOf 衍射');
eq(M.layerOf('偏振')['层'], '横波层', 'layerOf 偏振');
eq(M.layerOf('激光')['层'], '横波层', 'layerOf 激光');
eq(M.layerOf('透振方向')['层'], '横波层', 'layerOf 透振方向');
fnNull('layerOf');
const lyE = fnEmpty('layerOf', '量子色动力学', LFE, '没有命中');
has(lyE['说明'], '光的', 'layerOf EMPTY 说明含「光的」');

// exerciseOf
eq(M.exerciseOf('4.1-1').no, 1, 'exerciseOf 4.1-1');
eq(M.exerciseOf('4.1-6').no, 6, 'exerciseOf 4.1-6');
eq(M.exerciseOf('4.2-4').no, 4, 'exerciseOf 4.2-4');
eq(M.exerciseOf('4.3-3').no, 3, 'exerciseOf 4.3-3');
eq(M.exerciseOf('4.4-3').no, 3, 'exerciseOf 4.4-3');
eq(M.exerciseOf('4.5-4').no, 4, 'exerciseOf 4.5-4');
eq(M.exerciseOf('4.6-5').no, 5, 'exerciseOf 4.6-5');
eq(M.exerciseOf('A组1').no, 1, 'exerciseOf A组1');
eq(M.exerciseOf('A组5').no, 5, 'exerciseOf A组5');
eq(M.exerciseOf('B组5').no, 5, 'exerciseOf B组5');
eq(M.exerciseOf('4.1组-1').no, 1, 'exerciseOf 4.1组-1');
eq(M.exerciseOf('A-1').no, 1, 'exerciseOf A-1');
eq(M.exerciseOf('B-1').no, 1, 'exerciseOf B-1');
eq(M.exerciseOf(M.EXERCISES_41[0].question).no, 1, 'exerciseOf 整题干 4.1-1');
eq(M.exerciseOf(M.EXERCISES_REVIEW_B[4].question).no, 5, 'exerciseOf 整题干 B-5');
eq(M.exerciseOf(`请问 ${M.EXERCISES_43[1].question}`).no, 2, 'exerciseOf 嵌入完整题干');
fnNull('exerciseOf');
fnEmpty('exerciseOf', '4.9-1', 'no,question,answer,keyPoint,说明', '没有');
fnEmpty('exerciseOf', '随便一句话', 'no,question,answer,keyPoint,说明', '没有找到');
eq(M.exerciseOf('4.1-9').no, null, 'exerciseOf 题号越界 null 题号');
has(M.exerciseOf('4.1-9')['说明'], '4.1', 'exerciseOf 题号越界说明含节号');

// termOf
eq(M.termOf('折射率')['术语'], '折射率', 'termOf 折射率');
eq(M.termOf('全反射')['术语'], '全反射', 'termOf 全反射');
eq(M.termOf('临界角')['术语'], '临界角', 'termOf 临界角');
eq(M.termOf('衍射光栅')['术语'], '衍射光栅', 'termOf 衍射光栅');
eq(M.termOf('泊松亮斑')['术语'], '泊松亮斑', 'termOf 泊松亮斑');
eq(M.termOf('偏振片')['术语'], '偏振片', 'termOf 偏振片');
eq(M.termOf('激光')['术语'], '激光', 'termOf 激光');
eq(M.termOf('什么是全反射')['术语'], '全反射', 'termOf 查询含术语');
eq(M.termOf('薄膜干涉的条纹')['术语'], '薄膜干涉', 'termOf 查询含薄膜干涉');
fnNull('termOf');
eq(M.termOf('量子纠缠'), null, 'termOf 未命中 null');

// numberOf
eq(M.numberOf('水的临界角')['数值'], '48.8°', 'numberOf 对象精确');
eq(M.numberOf('金刚石的折射率')['数值'], '2.42', 'numberOf 金刚石折射率');
eq(M.numberOf('临界角')['对象'], M.NUM_LIST.find((n) => n['对象'].includes('临界角'))['对象'], 'numberOf 对象包含');
eq(M.numberOf('2.42')['对象'], '金刚石的折射率', 'numberOf 数值精确');
eq(M.numberOf('48.8')['对象'], '水的临界角', 'numberOf 数值含查询');
eq(M.numberOf('杨氏双缝干涉实验的年份')['数值'], '1801 年', 'numberOf 查询含对象');
eq(M.numberOf('激光诞生的年份')['数值'], '1960 年', 'numberOf 查询含激光');
eq(M.numberOf('杨氏双缝干涉实验是哪一年'), null, 'numberOf 改述不命中 null（五级无「对象名含查询」反向）');
fnNull('numberOf');
eq(M.numberOf('量子色动力学'), null, 'numberOf 未命中 null');

// trapOf
eq(M.trapOf('对').a, '对', 'trapOf 对');
eq(M.trapOf('错').a, '错', 'trapOf 错');
eq(M.trapOf('纵波也能发生偏振现象。').a, '错', 'trapOf 题干精确');
eq(M.trapOf('纵波也能发生偏振现象')['a'], '错', 'trapOf 题干去句号');
eq(M.trapOf('纵波也能发生偏振现象。这句话对吗')['a'], '错', 'trapOf 查询含题干');
eq(M.trapOf('任何介质的折射率都大于 1。').a, '对', 'trapOf 对题精确');
fnNull('trapOf');
eq(M.trapOf('这段完全无关的话'), null, 'trapOf 未命中 null');

// ============ 十八、覆盖率：显式引用全部 114 导出 ============
const EXP_OBJ = [M.REFLECTION_REFRACTION, M.REFRACTION_LAW, M.REFRACTIVE_INDEX, M.REFRACTIVE_INDEX_TABLE, M.OPTICAL_PATH_REVERSIBLE, M.GLASS_REFRACTIVE_INDEX_EXPERIMENT, M.OPTICALLY_THINNER_DENSER, M.TOTAL_REFLECTION, M.CRITICAL_ANGLE, M.TOTAL_REFLECTION_PRISM, M.OPTICAL_FIBER, M.TOTAL_REFLECTION_APPLICATIONS, M.LIGHT_INTERFERENCE_COND, M.DOUBLE_SLIT_INTERFERENCE, M.PATH_DIFFERENCE, M.FRINGE_SPACING, M.YOUNG_DOUBLE_SLIT, M.THIN_FILM_INTERFERENCE, M.DOUBLE_SLIT_EXPERIMENT_AIM, M.DOUBLE_SLIT_APPARATUS, M.DOUBLE_SLIT_MEASURE_L, M.DOUBLE_SLIT_MEASURE_DX, M.DOUBLE_SLIT_DATA_ANALYSIS, M.LIGHT_SENSOR_EXPERIMENT, M.SINGLE_SLIT_DIFFRACTION, M.DIFFRACTION_CONDITION, M.WHITE_LIGHT_DIFFRACTION, M.DIFFRACTION_GRATING, M.POISSON_SPOT, M.XRAY_DIFFRACTION, M.POLARIZATION, M.POLARIZER, M.NATURAL_LIGHT, M.POLARIZED_LIGHT, M.POLARIZATION_APPLICATION, M.LASER];
eq(EXP_OBJ.length, 36, '显式引用 36 个 Q4 对象');
for (const o of EXP_OBJ) ok(o && o['对象'] && o['依据'], 'Q4 对象显式引用可用');
const EXP_FN = [M.reflectionRefractionOf, M.refractionLawOf, M.refractiveIndexOf, M.refractiveIndexTableOf, M.opticalPathReversibleOf, M.glassRefractiveIndexExperimentOf, M.opticallyThinnerDenserOf, M.totalReflectionOf, M.criticalAngleOf, M.totalReflectionPrismOf, M.opticalFiberOf, M.totalReflectionApplicationsOf, M.lightInterferenceCondOf, M.doubleSlitInterferenceOf, M.pathDifferenceOf, M.fringeSpacingOf, M.youngDoubleSlitOf, M.thinFilmInterferenceOf, M.doubleSlitExperimentAimOf, M.doubleSlitApparatusOf, M.doubleSlitMeasureLOf, M.doubleSlitMeasureDxOf, M.doubleSlitDataAnalysisOf, M.lightSensorExperimentOf, M.singleSlitDiffractionOf, M.diffractionConditionOf, M.whiteLightDiffractionOf, M.diffractionGratingOf, M.poissonSpotOf, M.xrayDiffractionOf, M.polarizationOf, M.polarizerOf, M.naturalLightOf, M.polarizedLightOf, M.polarizationApplicationOf, M.laserOf, M.dataTableOf, M.crossLayerOf, M.layerOf, M.exerciseOf, M.termOf, M.numberOf, M.trapOf];
eq(EXP_FN.length, 43, '显式引用 43 个函数');
for (const f of EXP_FN) eq(typeof f, 'function', '函数显式引用可用');
const EXP_ARR = [M.DATA_TABLE, M.EXERCISES_41, M.EXERCISES_42, M.EXERCISES_43, M.EXERCISES_44, M.EXERCISES_45, M.EXERCISES_46, M.EXERCISES_REVIEW_A, M.EXERCISES_REVIEW_B, M.LAYERS, M.TERM_LIST, M.NUM_LIST, M.ROUTES, M.TRAPS_FORM, M.TRAPS_DESC, M.TRAPS_PHENOM, M.TRAPS, M.Q4F, M.LFF, M.TF, M.NMF];
eq(EXP_ARR.length, 21, '显式引用 21 个数组');
for (const a of EXP_ARR) ok(Array.isArray(a), '数组显式引用可用');
const EXP_OBJ2 = [M.UNIT_OPENING, M.UNIT_SKELETON, M.CONCEPT_MAP, M.CROSS_LAYER, M.CHAPTER_SUMMARY, M.DATA_TABLE_NOTE, M.HINT, M.OBJ_OF, M.SECTION_41, M.SECTION_42, M.SECTION_43, M.SECTION_44, M.SECTION_45, M.SECTION_46];
eq(EXP_OBJ2.length, 14, '显式引用 14 个章级对象');
for (const o of EXP_OBJ2) ok(o && typeof o === 'object', '章级对象显式引用可用');

// 汇总
console.log(`选必1 第四章 光 测试层：${pass + fails.length} / ${pass} 通过`);
if (fails.length) {
  console.log(`失败 ${fails.length} 条：`);
  for (const f of fails) console.log('  ✗ ' + f);
  process.exitCode = 1;
}
