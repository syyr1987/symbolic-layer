import * as M from './phys_xb1_u3.mjs';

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
const SUMM = '一条主线,三个判据,四个量,两条公式,一个反直觉,现实两层';
const DTK = '表名,出处,列,行,数据,说明';
const DTN = '本册本章表数,有数值的表,填空表,要点,易错';

const objOf = (name, fields, kws) => {
  const o = M[name];
  const fl = Array.isArray(fields) ? fields : fields.split(',');
  eq(keysOf(o), fields, `${name} 字段集`);
  for (const f of fl) nonEmpty(o[f], `${name}.${f}`);
  for (const k of kws) has(o['依据'], k, `${name}.依据 含「${k}」`);
  return o;
};
const fnObj = (fn, q, fields, kws) => {
  const o = M[fn](q);
  const fl = Array.isArray(fields) ? fields : fields.split(',');
  eq(keysOf(o), fields, `${fn}(${q}) 字段集`);
  for (const f of fl) nonEmpty(o[f], `${fn}(${q}).${f}`);
  for (const k of kws) has(o['依据'], k, `${fn}(${q}).依据 含「${k}」`);
  return o;
};
const fnEmpty = (fn, q, fields, hintSub) => {
  const o = M[fn](q);
  const fl = Array.isArray(fields) ? fields : fields.split(',');
  eq(keysOf(o), fields, `${fn}(${q}) EMPTY 字段集`);
  for (const f of fl) if (f !== '说明') eq(o[f], null, `${fn}(${q}) ${f} 为 null`);
  has(o['说明'], hintSub, `${fn}(${q}) 说明`);
  return o;
};
const fnNull = (fn) => {
  for (const q of ['', '   ', null, undefined]) eq(M[fn](q), null, `${fn}(${JSON.stringify(q)}) 为 null`);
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
    ok(/[。？）]$/.test(e.question), `${name}[${i}] 题干带句末标点`);
  }
};

// ============ 一、导出分类 ============
const ALL = Object.keys(M);
const fns = ALL.filter((k) => typeof M[k] === 'function');
const arrs = ALL.filter((k) => Array.isArray(M[k]));
const objs = ALL.filter((k) => M[k] && typeof M[k] === 'object' && !Array.isArray(M[k]));
eq(ALL.length, 110, '导出总数 110');
eq(fns.length, 42, '函数 42');
eq(arrs.length, 20, '数组 20');
eq(objs.length, 48, '对象 48');
eq(fns.length + arrs.length + objs.length, ALL.length, '三类之和等于总数');

// 字段集常量
eq(M.Q4F.join(','), Q4K, 'Q4F 字段集');
eq(M.LFF.join(','), LFK, 'LFF 字段集');
eq(M.TF.join(','), TK, 'TF 字段集');
eq(M.NMF.join(','), NK, 'NMF 字段集');

// ============ 二、三层划分 ============
eq(M.LAYERS.length, 3, 'LAYERS 三层');
eq(M.LAYERS.map((l) => l['层']).join(','), '形成层,描述层,现象层', '三层名与顺序');
for (const L of M.LAYERS) {
  eq(keysOf(L), LFK, `LAYERS.${L['层']} 字段集`);
  nonEmpty(L['核心问题'], `LAYERS.${L['层']} 核心问题`);
  nonEmpty(L['判据'], `LAYERS.${L['层']} 判据`);
  nonEmpty(L['边界'], `LAYERS.${L['层']} 边界`);
  has(L['核心问题'], '什么', `LAYERS.${L['层']} 核心问题含「什么」`);
}
eq(M.LAYERS[0]['判据'].split('|').length, 19, '形成层判据 19 词');
eq(M.LAYERS[1]['判据'].split('|').length, 13, '描述层判据 13 词');
eq(M.LAYERS[2]['判据'].split('|').length, 20, '现象层判据 20 词');
has(M.LAYERS[0]['判据'], '质点不迁移', '形成层判据含质点不迁移');
has(M.LAYERS[0]['判据'], '质点不随波迁移', '形成层判据含质点不随波迁移');
has(M.LAYERS[0]['判据'], '质点并不随波迁移', '形成层判据含教材原话');
has(M.LAYERS[1]['判据'], 'v＝λf', '描述层判据含 v＝λf');
has(M.LAYERS[1]['判据'], '一个周期传播一个波长', '描述层判据含一个周期传播一个波长');
has(M.LAYERS[2]['判据'], '多普勒效应', '现象层判据含多普勒效应');
has(M.LAYERS[2]['判据'], '一切波', '现象层判据含一切波');
eq(M.LAYERS[0]['核心问题'].includes('质点'), true, '形成层核心问题问质点');
eq(M.LAYERS[1]['核心问题'].includes('波长'), true, '描述层核心问题问波长');
eq(M.LAYERS[2]['核心问题'].includes('遇到'), true, '现象层核心问题问遇到');

// ============ 三、章首与骨架 ============
const UO = M.UNIT_OPENING;
eq(keysOf(UO), '章号,章名,书页,节数,章首图,引文,引文出处,章引言,核心问题,学习路径', 'UNIT_OPENING 字段集');
eq(UO['章号'], '第三章', 'UNIT_OPENING 章号');
eq(UO['章名'], '机械波', 'UNIT_OPENING 章名');
eq(UO['书页'], '61-83', 'UNIT_OPENING 书页');
eq(UO['节数'], 5, 'UNIT_OPENING 节数 5');
nonEmpty(UO['章首图'], 'UNIT_OPENING 章首图');
nonEmpty(UO['引文'], 'UNIT_OPENING 引文');
nonEmpty(UO['引文出处'], 'UNIT_OPENING 引文出处');
nonEmpty(UO['章引言'], 'UNIT_OPENING 章引言');
nonEmpty(UO['核心问题'], 'UNIT_OPENING 核心问题');
nonEmpty(UO['学习路径'], 'UNIT_OPENING 学习路径');
has(UO['章首图'], '十七孔桥', 'UNIT_OPENING 章首图是十七孔桥');
ok(UO['学习路径'].length > 300, 'UNIT_OPENING 学习路径足够长');
for (const k of ['形成', '波长', '现象']) has(UO['学习路径'], k, `学习路径覆盖${k}`);

const US = M.UNIT_SKELETON;
eq(keysOf(US), '节,复习,习题总数', 'UNIT_SKELETON 字段集');
eq(US['节'].length, 5, 'UNIT_SKELETON 五节');
eq(US['节'].map((s) => s['号']).join(','), '3.1,3.2,3.3,3.4,3.5', '五节号与顺序');
eq(US['节'].map((s) => s['名']).join(','), '波的形成,波的描述,波的反射、折射和衍射,波的干涉,多普勒效应', '五节名');
eq(US['节'].map((s) => s['书页']).join(','), '62-66,67-70,71-73,74-78,79-81', '五节书页');
for (const s of US['节']) eq(keysOf(s), '号,名,书页', `UNIT_SKELETON.${s['号']} 字段集`);
eq(US['复习']['A组'], '书页 82', '复习 A 组书页');
eq(US['复习']['B组'], '书页 83', '复习 B 组书页');
eq(US['习题总数'], 32, '习题总数 32');

// ============ 四、概念图 ============
const CM = M.CONCEPT_MAP;
eq(keysOf(CM), '根,主链,分支,跨层', 'CONCEPT_MAP 字段集');
eq(CM['根'], '机械波', 'CONCEPT_MAP 根');
arr(CM['主链'], 'CONCEPT_MAP 主链');
eq(CM['主链'][0], '机械波', '主链起点是机械波');
ok(CM['主链'].includes('v＝λf'), '主链含 v＝λf');
ok(CM['主链'].includes('多普勒效应'), '主链含多普勒效应');
eq(CM['分支'].length, 7, 'CONCEPT_MAP 七支');
eq(CM['分支'].map((b) => b['名']).join(','), '形成一支,分类一支,描述一支,传声一支,现象一支,干涉一支,多普勒一支', '七支名与顺序');
for (const b of CM['分支']) {
  eq(keysOf(b), '名,内容', `CONCEPT_MAP.${b['名']} 字段集`);
  nonEmpty(b['内容'], `CONCEPT_MAP.${b['名']} 内容`);
}
has(CM['分支'][0]['内容'], '质点不迁移', '形成一支含质点不迁移');
has(CM['分支'][1]['内容'], '波峰波谷', '分类一支含波峰波谷');
has(CM['分支'][2]['内容'], '照相式', '描述一支含照相式');
has(CM['分支'][3]['内容'], '声速表', '传声一支含声速表');
has(CM['分支'][4]['内容'], '明显衍射', '现象一支含明显衍射');
has(CM['分支'][5]['内容'], '相干条件', '干涉一支含相干条件');
has(CM['分支'][6]['内容'], '红移', '多普勒一支含红移');
nonEmpty(CM['跨层'], 'CONCEPT_MAP 跨层');
has(CM['跨层'], '是什么', 'CONCEPT_MAP 跨层含是什么');
has(CM['跨层'], '怎么量', 'CONCEPT_MAP 跨层含怎么量');
has(CM['跨层'], '会怎样', 'CONCEPT_MAP 跨层含会怎样');

// ============ 五、跨层 ============
const CL = M.CROSS_LAYER;
eq(keysOf(CL), '跨层关系,承上启下', 'CROSS_LAYER 字段集');
nonEmpty(CL['跨层关系'], 'CROSS_LAYER 跨层关系');
nonEmpty(CL['承上启下'], 'CROSS_LAYER 承上启下');
has(CL['跨层关系'], '形成层', 'CROSS_LAYER 含形成层');
has(CL['跨层关系'], '描述层', 'CROSS_LAYER 含描述层');
has(CL['跨层关系'], '现象层', 'CROSS_LAYER 含现象层');
has(CL['跨层关系'], '相位', 'CROSS_LAYER 连接点是相位');
has(CL['承上启下'], '机械振动', 'CROSS_LAYER 承上机械振动');
has(CL['承上启下'], '光', 'CROSS_LAYER 启下光');

// ============ 六、章小结 ============
const CS = M.CHAPTER_SUMMARY;
eq(keysOf(CS), SUMM, 'CHAPTER_SUMMARY 字段集');
for (const f of SUMM.split(',')) nonEmpty(CS[f], `CHAPTER_SUMMARY.${f}`);
has(CS['一条主线'], '振动', '小结一条主线含振动');
has(CS['三个判据'], '质点', '小结三个判据含质点');
has(CS['四个量'], '波长', '小结四个量含波长');
has(CS['两条公式'], 'v', '小结两条公式含 v');
has(CS['一个反直觉'], '质点', '小结一个反直觉含质点');
has(CS['现实两层'], '主动降噪', '小结现实两层含主动降噪');

// ============ 七、五节 SECTION ============
const SECS = ['SECTION_31', 'SECTION_32', 'SECTION_33', 'SECTION_34', 'SECTION_35'];
const SECNO = ['3.1', '3.2', '3.3', '3.4', '3.5'];
const SECNAME = ['波的形成', '波的描述', '波的反射、折射和衍射', '波的干涉', '多普勒效应'];
const SECPAGE = ['62-66', '67-70', '71-73', '74-78', '79-81'];
for (let i = 0; i < 5; i++) {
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
has(M.SECTION_31['小节'], '做一做', 'SECTION_31 含做一做');
has(M.SECTION_32['小节'], '例题', 'SECTION_32 含例题');
eq(M.SECTION_33['小节'].join(','), '波的反射,波的折射,波的衍射', 'SECTION_33 三小节名');
has(M.SECTION_34['小节'], '主动降噪', 'SECTION_34 含主动降噪');
has(M.SECTION_35['小节'], '演示', 'SECTION_35 含演示');

// ============ 八、表 3.2-1 声速表 ============
arr(M.DATA_TABLE, 'DATA_TABLE 非空数组');
eq(M.DATA_TABLE.length, 1, '本章只有 1 张表');
const dt = M.DATA_TABLE[0];
eq(keysOf(dt), DTK, 'DATA_TABLE[0] 字段集');
has(dt['表名'], '声波', 'DATA_TABLE 表名含声波');
has(dt['表名'], '传播速度', 'DATA_TABLE 表名含传播速度');
has(dt['出处'], '3.2-1', 'DATA_TABLE 出处含表号 3.2-1');
has(dt['出处'], '3.2', 'DATA_TABLE 出处含节号');
eq(dt['列'].length, 2, 'DATA_TABLE 两列');
eq(dt['列'].join(','), '介质,声速 /(m·s⁻¹)', 'DATA_TABLE 列名');
eq(dt['行'].length, 8, 'DATA_TABLE 八行');
eq(dt['行'].join(','), '空气,水,铜,铁,玻璃,松木,软木,橡胶', 'DATA_TABLE 八行介质名与顺序');
eq(dt['数据'].length, 8, 'DATA_TABLE 八条数据');
for (let i = 0; i < 8; i++) {
  eq(dt['数据'][i].length, 2, `DATA_TABLE 第 ${i + 1} 行两列`);
  eq(dt['数据'][i][0], dt['行'][i], `DATA_TABLE 第 ${i + 1} 行介质名一致`);
}
eq(dt['数据'][0][1], 332, '空气 332');
eq(dt['数据'][1][1], 1450, '水 1450');
eq(dt['数据'][2][1], 3800, '铜 3800');
eq(dt['数据'][3][1], 4900, '铁 4900');
eq(dt['数据'][4][1], '5 000 ~ 6 000', '玻璃区间');
eq(dt['数据'][5][1], '约 3 320', '松木带约字');
eq(dt['数据'][6][1], '430 ~ 530', '软木区间');
eq(dt['数据'][7][1], '30 ~ 50', '橡胶区间');
has(dt['说明'], '0 ℃', 'DATA_TABLE 说明含 0 ℃');
has(dt['说明'], '430', 'DATA_TABLE 说明列出区间值');
has(dt['说明'], '约', 'DATA_TABLE 说明提到约字');

const DN = M.DATA_TABLE_NOTE;
eq(keysOf(DN), DTN, 'DATA_TABLE_NOTE 字段集');
eq(DN['本册本章表数'], 1, '本章表数 1');
eq(DN['有数值的表'], 1, '有数值的表 1');
eq(DN['填空表'], 0, '填空表 0');
nonEmpty(DN['要点'], 'DATA_TABLE_NOTE 要点');
nonEmpty(DN['易错'], 'DATA_TABLE_NOTE 易错');
has(DN['要点'], '3.2-1', 'DATA_TABLE_NOTE 要点含表号');
has(DN['易错'], 'm·s⁻¹', 'DATA_TABLE_NOTE 易错含单位');
has(DN['易错'], '温度', 'DATA_TABLE_NOTE 易错含温度');

// ============ 九、术语表 21 条 ============
const TL = M.TERM_LIST;
eq(TL.length, 21, 'TERM_LIST 21 条');
const TERM_NAMES = '振动在介质中的传播,质点不随波迁移,明显衍射的条件,多普勒效应,密部与疏部,波峰与波谷,横波与纵波,干涉图样,相干条件,振动加强,振动减弱,波的干涉,波的叠加,波的衍射,波的反射,波的折射,波的图像,波长,周期,频率,波速';
eq(TL.map((t) => t['术语']).join(','), TERM_NAMES, 'TERM_LIST 术语名与顺序');
for (const t of TL) {
  eq(keysOf(t), TK, `TERM_LIST.${t['术语']} 字段集`);
  nonEmpty(t['定义'], `TERM_LIST.${t['术语']} 定义`);
  nonEmpty(t['要点'], `TERM_LIST.${t['术语']} 要点`);
  nonEmpty(t['注意'], `TERM_LIST.${t['术语']} 注意`);
  ok(t['定义'].length >= 20, `TERM_LIST.${t['术语']} 定义不少于 20 字`);
}
// 长度降序，2 字术语压到最后
const lens = TL.map((t) => t['术语'].length);
for (let i = 1; i < lens.length; i++) ok(lens[i - 1] >= lens[i], `TERM_LIST 第 ${i + 1} 条长度未降序`);
eq(lens[lens.length - 1], 2, 'TERM_LIST 末条是 2 字术语');
eq(lens[lens.length - 2], 2, 'TERM_LIST 倒数第二条是 2 字术语');
eq(lens[lens.length - 3], 2, 'TERM_LIST 倒数第三条是 2 字术语');
eq(lens[0], 9, 'TERM_LIST 首条 9 字');
// 逐条语义
has(TL[0]['定义'], '振动', '振动在介质中的传播 定义含振动');
has(TL[0]['要点'], '质点', '振动在介质中的传播 要点含质点');
has(TL[1]['定义'], '平衡位置', '质点不随波迁移 定义含平衡位置');
has(TL[2]['定义'], '波长相差不多', '明显衍射的条件 定义含波长相差不多');
has(TL[3]['定义'], '频率', '多普勒效应 定义含频率');
has(TL[4]['定义'], '最密', '密部与疏部 定义含最密');
has(TL[5]['定义'], '波峰', '波峰与波谷 定义含波峰');
has(TL[6]['定义'], '横波', '横波与纵波 定义含横波');
has(TL[7]['定义'], '加强', '干涉图样 定义含加强');
has(TL[8]['定义'], '相位差恒定', '相干条件 定义含相位差恒定');
has(TL[9]['定义'], '振幅', '振动加强 定义含振幅');
has(TL[10]['定义'], '振幅', '振动减弱 定义含振幅');
has(TL[11]['定义'], '干涉', '波的干涉 定义含干涉');
has(TL[12]['定义'], '矢量和', '波的叠加 定义含矢量和');
has(TL[13]['定义'], '绕过', '波的衍射 定义含绕过');
has(TL[14]['定义'], '反射', '波的反射 定义含反射');
has(TL[15]['定义'], '折射', '波的折射 定义含折射');
has(TL[16]['定义'], '位移', '波的图像 定义含位移');
has(TL[17]['定义'], '相位', '波长 定义含相位');
has(TL[18]['定义'], '周期', '周期 定义含周期');
has(TL[19]['定义'], '频率', '频率 定义含频率');
has(TL[20]['定义'], '传播', '波速 定义含传播');
// 每个术语都能被 termOf 精确命中
for (const t of TL) eq(M.termOf(t['术语'])['术语'], t['术语'], `termOf(${t['术语']}) 精确命中`);

// ============ 十、数值清单 17 条 ============
const NL = M.NUM_LIST;
eq(NL.length, 17, 'NUM_LIST 17 条');
const NUM_NAMES = '0 ℃ 时空气中的声速,0 ℃ 时水中的声速,0 ℃ 时铁中的声速,人耳可听声波的频率范围,人耳可听声波的波长范围,3.2 例题的波长,3.2 例题向左传播的波速与周期,3.2 例题向右传播的波速与周期,图 3.3-4 的三种波长与缝宽比,过人频率模拟实验的数值,多普勒效应的发现年份,日内瓦湖测水中声速的结果,复习 A 组第 5 题的波长,复习 B 组第 4 题的波长,复习 B 组第 5 题由强变弱的次数,复习 B 组第 7 题 M 的路程,主动降噪耳机的麦克风数量';
eq(NL.map((n) => n['对象']).join(','), NUM_NAMES, 'NUM_LIST 对象名与顺序');
const NUM_VALS = '332 m/s,1 450 m/s,4 900 m/s,20 Hz ~ 20 000 Hz,1.7 cm ~ 17 m,24 cm,v ＝ 0.12 m/s，T ＝ 2.0 s,v ＝ 0.36 m/s，T ≈ 0.67 s,7/10、5/10、3/10,30 人/分,1842 年,1 400 m/s,20 m,0.8 m,4 次,12 cm,2 个';
eq(NL.map((n) => n['数值']).join(','), NUM_VALS, 'NUM_LIST 数值与顺序');
for (const n of NL) {
  eq(keysOf(n), NK, `NUM_LIST.${n['对象']} 字段集`);
  nonEmpty(n['含义'], `NUM_LIST.${n['对象']} 含义`);
  nonEmpty(n['注意'], `NUM_LIST.${n['对象']} 注意`);
}
has(NL[0]['含义'], '3.2-1', '空气声速含义含表号');
has(NL[2]['注意'], '橡胶', '铁声速注意提到橡胶例外');
has(NL[3]['含义'], '20 000', '可听频率含义含上限');
has(NL[4]['含义'], '17', '可听波长含义含 17 m');
has(NL[5]['含义'], '24', '例题波长含义含 24 cm');
has(NL[6]['数值'], '0.12', '向左传播波速 0.12');
has(NL[6]['数值'], '2.0', '向左传播周期 2.0');
has(NL[7]['数值'], '0.36', '向右传播波速 0.36');
has(NL[7]['数值'], '0.67', '向右传播周期 0.67');
has(NL[8]['数值'], '7/10', '图 3.3-4 比值 7/10');
has(NL[8]['注意'], '波长是缝宽', '图 3.3-4 注意方向正确');
has(NL[10]['数值'], '1842', '多普勒发现年份 1842');
has(NL[11]['数值'], '1 400', '日内瓦湖 1 400');
has(NL[12]['数值'], '20 m', 'A 组第 5 题 20 m');
has(NL[13]['数值'], '0.8', 'B 组第 4 题 0.8 m');
has(NL[14]['数值'], '4 次', 'B 组第 5 题 4 次');
has(NL[15]['数值'], '12 cm', 'B 组第 7 题 12 cm');
has(NL[16]['数值'], '2 个', '主动降噪 2 个麦克风');
// 每个数值都能被 numberOf 精确命中
for (const n of NL) eq(M.numberOf(n['对象'])['对象'], n['对象'], `numberOf(${n['对象']}) 精确命中`);

// ============ 十一、陷阱 25 条（7 + 8 + 10）============
const TF_ = M.TRAPS_FORM;
const TD_ = M.TRAPS_DESC;
const TP_ = M.TRAPS_PHENOM;
eq(TF_.length, 7, 'TRAPS_FORM 7 条');
eq(TD_.length, 8, 'TRAPS_DESC 8 条');
eq(TP_.length, 10, 'TRAPS_PHENOM 10 条');
eq(M.TRAPS.length, 25, 'TRAPS 合并 25 条');
eq(M.TRAPS.map((t) => t['q']).join('||'), [...TF_, ...TD_, ...TP_].map((t) => t['q']).join('||'), 'TRAPS 合并顺序正确');

const TRAP_Q = [
  '机械波既能传递信息，又能传递能量。',
  '机械波传播时，介质中的质点随波一起向前迁移。',
  '只要有振动，就一定能形成机械波。',
  '横波中质点的振动方向与波的传播方向相互垂直。',
  '声波是横波。',
  '波峰与波谷是横波才有的，密部与疏部是纵波才有的。',
  '机械波在真空中也能传播。',
  '波长是相位总是相同的两个相邻质点间的距离。',
  '波长是相邻两个波峰之间的距离，所以隔一个波峰的两个波峰之间是 2λ。',
  '波在一个周期内传播一个波长。',
  '波的频率由介质决定，波速由波源决定。',
  '波从一种介质进入另一种介质时，频率不变、波速改变、波长随之改变。',
  '波的图像是某一时刻各质点的位移，振动图像是某一质点在各时刻的位移。',
  '波的图像与振动图像形状相同，就说明它们描述的是同一列波。',
  '由 v ＝ λf 可知，波的频率越高，波速就越大。',
  '一切波都能发生衍射，只是明显程度不同。',
  '只有缝、孔的宽度或障碍物的尺寸跟波长相差不多，或者比波长更小时，才能观察到明显的衍射现象。',
  '波的反射中，反射角大于入射角。',
  '两列波相遇后，各自的波长和频率都会改变。',
  '频率相同、相位差恒定、振动方向相同的两列波叠加，才能形成稳定的干涉图样。',
  '干涉图样中振动加强点的位移始终最大。',
  '振动减弱点的质点不振动。',
  '多普勒效应中，波源发出的频率发生了变化。',
  '波源与观察者相互接近时，观察者接收到的频率变大。',
  '干涉和衍射都是波特有的现象。',
];
const TRAP_A = ['对', '错', '错', '对', '错', '对', '错', '对', '错', '对', '错', '对', '对', '错', '错', '对', '对', '错', '错', '对', '错', '错', '错', '对', '对'];
eq(M.TRAPS.length, TRAP_Q.length, '陷阱清单条数一致');
for (let i = 0; i < TRAP_Q.length; i++) {
  const t = M.TRAPS[i];
  eq(keysOf(t), TPK, `TRAPS[${i}] 字段集`);
  eq(t['q'], TRAP_Q[i], `TRAPS[${i}] 题干`);
  eq(t['a'], TRAP_A[i], `TRAPS[${i}] 答案`);
  eq(t['ok'], t['a'] === '对', `TRAPS[${i}] ok 与 a 一致`);
  nonEmpty(t['why'], `TRAPS[${i}] why`);
  ok(t['why'].length >= 15, `TRAPS[${i}] why 不少于 15 字`);
  ok(/[。？]$/.test(t['q']), `TRAPS[${i}] 题干带句末标点`);
}
// 对错分布
eq(M.TRAPS.filter((t) => t['a'] === '对').length, 12, 'TRAPS 对 12 条');
eq(M.TRAPS.filter((t) => t['a'] === '错').length, 13, 'TRAPS 错 13 条');
// 三层陷阱各覆盖核心考点
has(TF_[0]['why'], '能量', '形成层第 1 条 why 含能量');
has(TF_[1]['why'], '迁移', '形成层第 2 条 why 含迁移');
has(TF_[2]['why'], '介质', '形成层第 3 条 why 含介质');
has(TF_[3]['why'], '横波的定义', '形成层第 4 条 why 引横波定义');
has(TF_[4]['why'], '纵波', '形成层第 5 条 why 含纵波');
has(TF_[5]['why'], '横波', '形成层第 6 条 why 含横波');
has(TF_[6]['why'], '介质', '形成层第 7 条 why 含介质');
has(TD_[0]['why'], '波长的定义', '描述层第 1 条 why 引波长定义');
has(TD_[1]['why'], '波峰', '描述层第 2 条 why 含波峰');
has(TD_[2]['why'], '波长', '描述层第 3 条 why 含波长');
has(TD_[3]['why'], '波源', '描述层第 4 条 why 含波源');
has(TD_[4]['why'], 'λ', '描述层第 5 条 why 含 λ');
has(TD_[5]['why'], '照相式', '描述层第 6 条 why 含照相式');
has(TD_[6]['why'], '形状相同', '描述层第 7 条 why 含形状相同');
has(TD_[7]['why'], '波速', '描述层第 8 条 why 含波速');
has(TP_[0]['why'], '衍射', '现象层第 1 条 why 含衍射');
has(TP_[1]['why'], '缝宽', '现象层第 2 条 why 含缝宽');
has(TP_[2]['why'], '反射角', '现象层第 3 条 why 含反射角');
has(TP_[3]['why'], '保持各自', '现象层第 4 条 why 含保持各自');
has(TP_[4]['why'], '相干', '现象层第 5 条 why 含相干');
has(TP_[5]['why'], '加强', '现象层第 6 条 why 含加强');
has(TP_[6]['why'], '减弱', '现象层第 7 条 why 含减弱');
has(TP_[7]['why'], '波源', '现象层第 8 条 why 含波源');
has(TP_[8]['why'], '接近', '现象层第 9 条 why 含接近');
has(TP_[9]['why'], '衍射', '现象层第 10 条 why 含衍射');
// trapOf 覆盖：每条题干都能命中
for (let i = 0; i < M.TRAPS.length; i++) eq(M.trapOf(M.TRAPS[i]['q'])['q'], M.TRAPS[i]['q'], `trapOf 命中第 ${i + 1} 条`);

// ============ 十二、3.1 练习与应用 3 题 ============
checkEx(M.EXERCISES_31, 'EXERCISES_31', 3);
has(M.EXERCISES_31[0].question, '机械波', '3.1-1 题干含机械波');
has(M.EXERCISES_31[0].question, '质点', '3.1-1 题干含质点');
has(M.EXERCISES_31[0].answer, '落叶', '3.1-1 答案含落叶');
has(M.EXERCISES_31[0].answer, '不随波迁移', '3.1-1 答案含不随波迁移');
has(M.EXERCISES_31[0].keyPoint, '振动形式', '3.1-1 要点含振动形式');
has(M.EXERCISES_31[1].question, '3.1-6', '3.1-2 题干含图号 3.1-6');
has(M.EXERCISES_31[1].question, '质点 1', '3.1-2 题干含质点 1');
has(M.EXERCISES_31[1].question, '¼T', '3.1-2 题干含 ¼T');
has(M.EXERCISES_31[1].question, '质点 8', '3.1-2 题干含质点 8');
has(M.EXERCISES_31[1].question, '8、12、16', '3.1-2 题干含三点并列');
has(M.EXERCISES_31[1].question, 't＝T', '3.1-2 题干含 t＝T');
has(M.EXERCISES_31[1].answer, 'T/16', '3.1-2 答案含 T/16');
has(M.EXERCISES_31[1].answer, '质点 9', '3.1-2 答案含质点 9');
has(M.EXERCISES_31[1].answer, '质点 17', '3.1-2 答案含质点 17');
has(M.EXERCISES_31[1].keyPoint, '起振时刻', '3.1-2 要点含起振时刻');
has(M.EXERCISES_31[2].question, '3.1-7', '3.1-3 题干含图号 3.1-7');
has(M.EXERCISES_31[2].question, '类型', '3.1-3 题干问类型');
has(M.EXERCISES_31[2].answer, '横波', '3.1-3 答案含横波');
has(M.EXERCISES_31[2].answer, '向上', '3.1-3 答案含向上');
has(M.EXERCISES_31[2].answer, '起振方向', '3.1-3 答案含起振方向');
has(M.EXERCISES_31[2].keyPoint, '垂直', '3.1-3 要点含垂直');
// 题号归一化
eq(M.exerciseOf('3.1-1').no, 1, 'exerciseOf 3.1-1');
eq(M.exerciseOf('3.1-3').no, 3, 'exerciseOf 3.1-3');
eq(M.exerciseOf('3.1组-2').no, 2, 'exerciseOf 3.1组-2');

// ============ 十三、3.2 练习与应用 6 题 ============
checkEx(M.EXERCISES_32, 'EXERCISES_32', 6);
has(M.EXERCISES_32[0].question, '3.2-6', '3.2-1 题干含图号 3.2-6');
has(M.EXERCISES_32[0].question, 'A、B、C、D', '3.2-1 题干含四点');
has(M.EXERCISES_32[0].answer, '波形图', '3.2-1 答案含波形图');
has(M.EXERCISES_32[0].answer, '速度增大', '3.2-1 答案含速度增大');
has(M.EXERCISES_32[0].answer, '速度减小', '3.2-1 答案含速度减小');
has(M.EXERCISES_32[0].keyPoint, '上下坡', '3.2-1 要点含上下坡法');
has(M.EXERCISES_32[1].question, '3.2-7', '3.2-2 题干含图号 3.2-7');
has(M.EXERCISES_32[1].question, '¼T', '3.2-2 题干含 ¼T');
has(M.EXERCISES_32[1].answer, '4A₀', '3.2-2 答案含 4A₀');
has(M.EXERCISES_32[1].answer, '不对', '3.2-2 答案含不对');
has(M.EXERCISES_32[1].keyPoint, '平衡位置', '3.2-2 要点含平衡位置');
has(M.EXERCISES_32[2].question, '3.2-8', '3.2-3 题干含图号 3.2-8');
has(M.EXERCISES_32[2].question, 'K、L、M', '3.2-3 题干含三点');
has(M.EXERCISES_32[2].answer, 'K', '3.2-3 答案含 K');
has(M.EXERCISES_32[2].answer, 'M', '3.2-3 答案含 M');
has(M.EXERCISES_32[2].keyPoint, '正在远离', '3.2-3 要点含正在远离');
has(M.EXERCISES_32[3].question, '3.2-9', '3.2-4 题干含图号 3.2-9');
has(M.EXERCISES_32[3].question, '振动图像', '3.2-4 题干含振动图像');
has(M.EXERCISES_32[3].answer, 'N', '3.2-4 答案含 N');
has(M.EXERCISES_32[3].answer, 'L', '3.2-4 答案含 L');
has(M.EXERCISES_32[3].keyPoint, 't＝0', '3.2-4 要点含 t＝0');
has(M.EXERCISES_32[4].question, '1 m', '3.2-5 题干含 1 m');
has(M.EXERCISES_32[4].question, '0 ℃', '3.2-5 题干含 0 ℃');
has(M.EXERCISES_32[4].answer, '332', '3.2-5 答案含 332');
has(M.EXERCISES_32[4].answer, '4.4', '3.2-5 答案含 4.4 m');
has(M.EXERCISES_32[4].answer, '不变', '3.2-5 答案含频率不变');
has(M.EXERCISES_32[4].keyPoint, '频率不变', '3.2-5 要点含频率不变');
has(M.EXERCISES_32[5].question, '20 m', '3.2-6 题干含 20 m');
has(M.EXERCISES_32[5].question, '每分钟', '3.2-6 题干含每分钟');
has(M.EXERCISES_32[5].answer, '1.5λ', '3.2-6 答案含 1.5λ');
has(M.EXERCISES_32[5].answer, '40/9', '3.2-6 答案含 40/9');
has(M.EXERCISES_32[5].keyPoint, '波峰', '3.2-6 要点含波峰');
// 题号归一化
for (let i = 1; i <= 6; i++) eq(M.exerciseOf(`3.2-${i}`).no, i, `exerciseOf 3.2-${i}`);
eq(M.exerciseOf('3.2-7')['no'], null, 'exerciseOf 3.2-7 越界');

// ============ 十四、3.3 练习与应用 4 题 ============
checkEx(M.EXERCISES_33, 'EXERCISES_33', 4);
has(M.EXERCISES_33[0].question, '蝙蝠', '3.3-1 题干含蝙蝠');
has(M.EXERCISES_33[0].question, '铜铃', '3.3-1 题干含铜铃');
has(M.EXERCISES_33[0].answer, '10⁵', '3.3-1 答案含 10⁵ 量级');
has(M.EXERCISES_33[0].answer, '超声波', '3.3-1 答案含超声波');
has(M.EXERCISES_33[0].keyPoint, '波长', '3.3-1 要点含波长');
has(M.EXERCISES_33[1].question, '喇叭', '3.3-2 题干含喇叭');
has(M.EXERCISES_33[1].question, '高音', '3.3-2 题干含高音');
has(M.EXERCISES_33[1].answer, '高音', '3.3-2 答案含高音');
has(M.EXERCISES_33[1].answer, '波长短', '3.3-2 答案含波长短');
has(M.EXERCISES_33[1].keyPoint, '波长', '3.3-2 要点含波长');
has(M.EXERCISES_33[2].question, '3.3-5', '3.3-3 题干含图号 3.3-5');
has(M.EXERCISES_33[2].question, '挡板 N', '3.3-3 题干含挡板 N');
has(M.EXERCISES_33[2].answer, '变窄', '3.3-3 答案含变窄');
has(M.EXERCISES_33[2].keyPoint, '缝宽', '3.3-3 要点含缝宽');
has(M.EXERCISES_33[3].question, '毫米', '3.3-4 题干含毫米');
has(M.EXERCISES_33[3].answer, '直线传播', '3.3-4 答案含直线传播');
has(M.EXERCISES_33[3].answer, '拐角', '3.3-4 答案含拐角');
has(M.EXERCISES_33[3].keyPoint, '波长', '3.3-4 要点含波长');
for (let i = 1; i <= 4; i++) eq(M.exerciseOf(`3.3-${i}`).no, i, `exerciseOf 3.3-${i}`);

// ============ 十五、3.4 练习与应用 4 题 ============
checkEx(M.EXERCISES_34, 'EXERCISES_34', 4);
has(M.EXERCISES_34[0].question, '3.4-6', '3.4-1 题干含图号 3.4-6');
has(M.EXERCISES_34[0].question, '实线', '3.4-1 题干含实线');
has(M.EXERCISES_34[0].question, '虚线', '3.4-1 题干含虚线');
has(M.EXERCISES_34[0].answer, '2A', '3.4-1 答案含 2A');
has(M.EXERCISES_34[0].answer, '减弱点', '3.4-1 答案含减弱点');
has(M.EXERCISES_34[0].keyPoint, '相位差恒定', '3.4-1 要点含相位差恒定');
has(M.EXERCISES_34[1].question, '凸起最高', '3.4-2 题干含凸起最高');
has(M.EXERCISES_34[1].question, '¼T', '3.4-2 题干含 ¼T');
has(M.EXERCISES_34[1].answer, '质点迁移', '3.4-2 答案含质点迁移');
has(M.EXERCISES_34[1].answer, '凹下最低', '3.4-2 答案含凹下最低');
has(M.EXERCISES_34[1].keyPoint, '质点不迁移', '3.4-2 要点含质点不迁移');
has(M.EXERCISES_34[2].question, '消声器', '3.4-3 题干含消声器');
has(M.EXERCISES_34[2].question, '3.4-7', '3.4-3 题干含图号 3.4-7');
has(M.EXERCISES_34[2].answer, '相消干涉', '3.4-3 答案含相消干涉');
has(M.EXERCISES_34[2].answer, '(2n+1)', '3.4-3 答案含 (2n+1)');
has(M.EXERCISES_34[2].keyPoint, '抵消', '3.4-3 要点含抵消');
has(M.EXERCISES_34[3].question, 'S1', '3.4-4 题干含 S1');
has(M.EXERCISES_34[3].question, '4 Hz', '3.4-4 题干含 4 Hz');
has(M.EXERCISES_34[3].question, '1.2 m', '3.4-4 题干含 1.2 m');
has(M.EXERCISES_34[3].answer, '0.35', '3.4-4 答案含 0.35 m');
has(M.EXERCISES_34[3].answer, '0.85', '3.4-4 答案含 0.85 m');
has(M.EXERCISES_34[3].keyPoint, '路程差', '3.4-4 要点含路程差');
for (let i = 1; i <= 4; i++) eq(M.exerciseOf(`3.4-${i}`).no, i, `exerciseOf 3.4-${i}`);

// ============ 十六、3.5 练习与应用 3 题 ============
checkEx(M.EXERCISES_35, 'EXERCISES_35', 3);
has(M.EXERCISES_35[0].question, '抛球', '3.5-1 题干含抛球');
has(M.EXERCISES_35[0].question, '1 s', '3.5-1 题干含 1 s');
has(M.EXERCISES_35[0].question, '3.5-5', '3.5-1 题干含图号 3.5-5');
has(M.EXERCISES_35[0].answer, '小于 1 s', '3.5-1 答案含小于 1 s');
has(M.EXERCISES_35[0].answer, '时间间隔', '3.5-1 答案含时间间隔');
has(M.EXERCISES_35[0].keyPoint, '过人频率', '3.5-1 要点含过人频率');
has(M.EXERCISES_35[1].question, '火车', '3.5-2 题干含火车');
has(M.EXERCISES_35[1].question, '音调', '3.5-2 题干含音调');
has(M.EXERCISES_35[1].question, 'A.', '3.5-2 题干含选项 A');
has(M.EXERCISES_35[1].question, 'D.', '3.5-2 题干含选项 D');
has(M.EXERCISES_35[1].answer, 'B、D', '3.5-2 答案含 B、D');
has(M.EXERCISES_35[1].answer, '相互远离', '3.5-2 答案含相互远离');
has(M.EXERCISES_35[1].keyPoint, '相互接近', '3.5-2 要点含相互接近');
has(M.EXERCISES_35[2].question, '多普勒效应', '3.5-3 题干含多普勒效应');
has(M.EXERCISES_35[2].question, '搜索引擎', '3.5-3 题干含搜索引擎');
has(M.EXERCISES_35[2].answer, '测速', '3.5-3 答案含测速');
has(M.EXERCISES_35[2].answer, '彩超', '3.5-3 答案含彩超');
has(M.EXERCISES_35[2].answer, '天文测量', '3.5-3 答案含天文测量');
has(M.EXERCISES_35[2].keyPoint, '因果链', '3.5-3 要点含因果链');
for (let i = 1; i <= 3; i++) eq(M.exerciseOf(`3.5-${i}`).no, i, `exerciseOf 3.5-${i}`);

// ============ 十七、复习与提高 A 组 5 题 ============
checkEx(M.EXERCISES_REVIEW_A, 'EXERCISES_REVIEW_A', 5);
has(M.EXERCISES_REVIEW_A[0].question, '3-1', 'A1 题干含图号 3-1');
has(M.EXERCISES_REVIEW_A[0].question, '孔 A', 'A1 题干含孔 A');
has(M.EXERCISES_REVIEW_A[0].question, '障碍物 C', 'A1 题干含障碍物 C');
has(M.EXERCISES_REVIEW_A[0].answer, '衍射', 'A1 答案含衍射');
has(M.EXERCISES_REVIEW_A[0].answer, '阴影区', 'A1 答案含阴影区');
has(M.EXERCISES_REVIEW_A[0].keyPoint, '波长', 'A1 要点含波长');
has(M.EXERCISES_REVIEW_A[1].question, '14 km', 'A2 题干含 14 km');
has(M.EXERCISES_REVIEW_A[1].question, '1827', 'A2 题干含 1827 年');
has(M.EXERCISES_REVIEW_A[1].question, '10 s', 'A2 题干含 10 s');
has(M.EXERCISES_REVIEW_A[1].answer, '1 400', 'A2 答案含 1 400');
has(M.EXERCISES_REVIEW_A[1].keyPoint, '光', 'A2 要点含光');
has(M.EXERCISES_REVIEW_A[2].question, '3-3', 'A3 题干含图号 3-3');
has(M.EXERCISES_REVIEW_A[2].question, '0.5 m/s', 'A3 题干含 0.5 m/s');
has(M.EXERCISES_REVIEW_A[2].answer, '2 m', 'A3 答案含波长 2 m');
has(M.EXERCISES_REVIEW_A[2].answer, '4 s', 'A3 答案含周期 4 s');
has(M.EXERCISES_REVIEW_A[2].answer, '重合', 'A3 答案含重合');
has(M.EXERCISES_REVIEW_A[2].keyPoint, 'Δx', 'A3 要点含 Δx');
has(M.EXERCISES_REVIEW_A[3].question, '3-4', 'A4 题干含图号 3-4');
has(M.EXERCISES_REVIEW_A[3].question, '10sin(5πt)', 'A4 题干含振动表达式');
has(M.EXERCISES_REVIEW_A[3].answer, '4 m', 'A4 答案含 λ＝4 m');
has(M.EXERCISES_REVIEW_A[3].answer, '10 m/s', 'A4 答案含 10 m/s');
has(M.EXERCISES_REVIEW_A[3].answer, '正方向', 'A4 答案含正方向');
has(M.EXERCISES_REVIEW_A[3].keyPoint, 'ω', 'A4 要点含 ω');
has(M.EXERCISES_REVIEW_A[4].question, '3-5', 'A5 题干含图号 3-5');
has(M.EXERCISES_REVIEW_A[4].question, '45 m', 'A5 题干含 45 m');
has(M.EXERCISES_REVIEW_A[4].question, '55 m', 'A5 题干含 55 m');
has(M.EXERCISES_REVIEW_A[4].question, '1.0 s', 'A5 题干含 1.0 s');
has(M.EXERCISES_REVIEW_A[4].answer, '20 m', 'A5 答案含 20 m');
has(M.EXERCISES_REVIEW_A[4].answer, '-6 cm', 'A5 答案含 -6 cm');
has(M.EXERCISES_REVIEW_A[4].keyPoint, '反相', 'A5 要点含反相');
for (let i = 1; i <= 5; i++) eq(M.exerciseOf(`A组${i}`).no, i, `exerciseOf A组${i}`);
eq(M.exerciseOf('A-5').no, 5, 'exerciseOf A-5');
eq(M.exerciseOf('A组6')['no'], null, 'exerciseOf A组6 越界');

// ============ 十八、复习与提高 B 组 7 题 ============
checkEx(M.EXERCISES_REVIEW_B, 'EXERCISES_REVIEW_B', 7);
has(M.EXERCISES_REVIEW_B[0].question, '3-6', 'B1 题干含图号 3-6');
has(M.EXERCISES_REVIEW_B[0].question, '消失', 'B1 题干含消失');
has(M.EXERCISES_REVIEW_B[0].answer, '抵消', 'B1 答案含抵消');
has(M.EXERCISES_REVIEW_B[0].answer, '向下', 'B1 答案含向下');
has(M.EXERCISES_REVIEW_B[0].answer, '向上', 'B1 答案含向上');
has(M.EXERCISES_REVIEW_B[0].keyPoint, '抵消', 'B1 要点含抵消');
has(M.EXERCISES_REVIEW_B[1].question, '0.4 s', 'B2 题干含 0.4 s');
has(M.EXERCISES_REVIEW_B[1].question, '3-7', 'B2 题干含图号 3-7');
has(M.EXERCISES_REVIEW_B[1].question, '0.2 m', 'B2 题干含振幅 0.2 m');
has(M.EXERCISES_REVIEW_B[1].answer, '0.4 s', 'B2 答案含周期 0.4 s');
has(M.EXERCISES_REVIEW_B[1].answer, '-0.2sin', 'B2 答案含表达式');
has(M.EXERCISES_REVIEW_B[1].answer, '向下', 'B2 答案含起振向下');
has(M.EXERCISES_REVIEW_B[1].keyPoint, '起振方向', 'B2 要点含起振方向');
has(M.EXERCISES_REVIEW_B[2].question, '3-8', 'B3 题干含图号 3-8');
has(M.EXERCISES_REVIEW_B[2].question, '0.2 s', 'B3 题干含 0.2 s');
has(M.EXERCISES_REVIEW_B[2].answer, '4 m', 'B3 答案含 λ＝4 m');
has(M.EXERCISES_REVIEW_B[2].answer, '20n', 'B3 答案含 20n');
has(M.EXERCISES_REVIEW_B[2].answer, '1 + 4n', 'B3 答案含向右 1+4n');
has(M.EXERCISES_REVIEW_B[2].answer, '3 + 4n', 'B3 答案含向左 3+4n');
has(M.EXERCISES_REVIEW_B[2].keyPoint, '整数个波长', 'B3 要点含整数个波长');
has(M.EXERCISES_REVIEW_B[3].question, '3-9', 'B4 题干含图号 3-9');
has(M.EXERCISES_REVIEW_B[3].question, '100 Hz', 'B4 题干含 100 Hz');
has(M.EXERCISES_REVIEW_B[3].question, '80 m/s', 'B4 题干含 80 m/s');
has(M.EXERCISES_REVIEW_B[3].question, '4.2 m', 'B4 题干含 SP 4.2 m');
has(M.EXERCISES_REVIEW_B[3].question, '5.4 m', 'B4 题干含 SQ 5.4 m');
has(M.EXERCISES_REVIEW_B[3].answer, '0.8 m', 'B4 答案含 0.8 m');
has(M.EXERCISES_REVIEW_B[3].answer, '波谷', 'B4 答案含波谷');
has(M.EXERCISES_REVIEW_B[3].answer, '波峰', 'B4 答案含波峰');
has(M.EXERCISES_REVIEW_B[3].keyPoint, '几个波长', 'B4 要点含几个波长');
has(M.EXERCISES_REVIEW_B[4].question, '50 m', 'B5 题干含 50 m');
has(M.EXERCISES_REVIEW_B[4].question, '5 m', 'B5 题干含波长 5 m');
has(M.EXERCISES_REVIEW_B[4].question, '10 m', 'B5 题干含行进 10 m');
has(M.EXERCISES_REVIEW_B[4].answer, '2d', 'B5 答案含路程差 2d');
has(M.EXERCISES_REVIEW_B[4].answer, '4 次', 'B5 答案含 4 次');
has(M.EXERCISES_REVIEW_B[4].keyPoint, '减弱点', 'B5 要点含减弱点');
has(M.EXERCISES_REVIEW_B[5].question, '3-10', 'B6 题干含图号 3-10');
has(M.EXERCISES_REVIEW_B[5].question, '6 m', 'B6 题干含 6 m');
has(M.EXERCISES_REVIEW_B[5].answer, '4 s', 'B6 答案含周期 4 s');
has(M.EXERCISES_REVIEW_B[5].answer, '4n+1', 'B6 答案含 4n+1');
has(M.EXERCISES_REVIEW_B[5].answer, '4n+3', 'B6 答案含 4n+3');
has(M.EXERCISES_REVIEW_B[5].keyPoint, '相位差', 'B6 要点含相位差');
has(M.EXERCISES_REVIEW_B[6].question, '3-11', 'B7 题干含图号 3-11');
has(M.EXERCISES_REVIEW_B[6].question, '-0.2 m', 'B7 题干含左波源 -0.2 m');
has(M.EXERCISES_REVIEW_B[6].question, '1.2 m', 'B7 题干含右波源 1.2 m');
has(M.EXERCISES_REVIEW_B[6].question, '0.4 m/s', 'B7 题干含波速 0.4 m/s');
has(M.EXERCISES_REVIEW_B[6].question, '2 cm', 'B7 题干含振幅 2 cm');
has(M.EXERCISES_REVIEW_B[6].question, '求两列波相遇的时刻', 'B7 题干问相遇时刻');
has(M.EXERCISES_REVIEW_B[6].question, '1.5 s', 'B7 题干含 1.5 s');
has(M.EXERCISES_REVIEW_B[6].answer, '0.75 s', 'B7 答案含相遇 0.75 s');
has(M.EXERCISES_REVIEW_B[6].answer, '4 cm', 'B7 答案含叠加振幅 4 cm');
has(M.EXERCISES_REVIEW_B[6].answer, '12 cm', 'B7 答案含路程 12 cm');
has(M.EXERCISES_REVIEW_B[6].keyPoint, '振幅要相加', 'B7 要点含振幅要相加');
for (let i = 1; i <= 7; i++) eq(M.exerciseOf(`B组${i}`).no, i, `exerciseOf B组${i}`);
eq(M.exerciseOf('B-7').no, 7, 'exerciseOf B-7');
eq(M.exerciseOf('B组8')['no'], null, 'exerciseOf B组8 越界');

// 全章 32 题汇总
eq(M.EXERCISES_31.length + M.EXERCISES_32.length + M.EXERCISES_33.length + M.EXERCISES_34.length + M.EXERCISES_35.length + M.EXERCISES_REVIEW_A.length + M.EXERCISES_REVIEW_B.length, 32, '全章 32 题');

// ============ 十九、35 个 Q4 业务对象 ============
const OBJ_SPEC = [
  ['WAVE_FORM', '波的形成', '软绳'],
  ['WAVE_SOURCE', '波源', '波源'],
  ['MEDIUM', '介质', '叫作介质'],
  ['POINT_NO_MIGRATE', '质点不迁移', '不随波一起传播'],
  ['TRANSVERSE', '横波', '相互垂直'],
  ['LONGITUDINAL', '纵波', '同一直线上'],
  ['MECH_WAVE', '机械波', '形成了机械波'],
  ['WAVE_IMAGE', '波的图像', '横坐标'],
  ['WAVELENGTH', '波长', '相位总是相同'],
  ['WAVE_PERIOD', '周期', '振动周期'],
  ['WAVE_FREQ', '频率', '振动周期或频率'],
  ['WAVE_SPEED', '波速', '介质本身的性质'],
  ['V_LAMBDA_F', '波速公式', '传播的距离等于一个波长'],
  ['WAVE_VS_VIB', '波的图像与振动图像', '意义是不同的'],
  ['VIB_VS_WAVE', '振动与波的关系', 'x-t 图像'],
  ['REFLECTION', '波的反射', '反射'],
  ['REFRACTION', '波的折射', '折射'],
  ['DIFFRACTION', '波的衍射', '绕过'],
  ['DIFFRACTION_COND', '明显衍射的条件', '狭缝宽度'],
  ['SOUND_DIFFRACTION', '声波的衍射', '闻其声而不见其人'],
  ['SUPERPOSITION', '波的叠加', '相向传播'],
  ['INTERFERENCE', '波的干涉', '相位差恒定'],
  ['INTERFERENCE_PATTERN', '干涉图样', '相对平静'],
  ['REINFORCE', '振动加强', '波峰与另一列波的波峰'],
  ['WEAKEN', '振动减弱', '波峰与波谷'],
  ['COHERENT_COND', '相干条件', '频率是相同的'],
  ['SOUND_INTERFERENCE', '声音的干涉', '扬声器'],
  ['ACTIVE_NOISE', '主动降噪技术', '噪声'],
  ['DOPPLER', '多普勒效应', '1842'],
  ['DOPPLER_DEMO', '蜂鸣器音调的变化', '蜂鸣器'],
  ['DOPPLER_MODEL', '模拟实验：过人频率', '30 个人'],
  ['DOPPLER_STATIC', '接收频率的三条结论', '相对静止'],
  ['DOPPLER_APP', '多普勒效应的应用', '超声波'],
  ['DOPPLER_LIGHT', '光的多普勒效应', '电磁波'],
  ['DOPPLER_DIRECTION', '音调高低与相对运动方向', '急救车'],
];
eq(OBJ_SPEC.length, 35, 'Q4 对象清单 35 条');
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
// 对象名互不重复
const objNames = OBJ_SPEC.map((x) => x[1]);
eq(new Set(objNames).size, 35, '35 个对象名互不重复');
// 三层归属
const FORM_KEYS = ['WAVE_FORM', 'WAVE_SOURCE', 'MEDIUM', 'POINT_NO_MIGRATE', 'TRANSVERSE', 'LONGITUDINAL', 'MECH_WAVE'];
const DESC_KEYS = ['WAVE_IMAGE', 'WAVELENGTH', 'WAVE_PERIOD', 'WAVE_FREQ', 'WAVE_SPEED', 'V_LAMBDA_F', 'WAVE_VS_VIB', 'VIB_VS_WAVE'];
const PHEN_KEYS = ['REFLECTION', 'REFRACTION', 'DIFFRACTION', 'DIFFRACTION_COND', 'SOUND_DIFFRACTION', 'SUPERPOSITION', 'INTERFERENCE', 'INTERFERENCE_PATTERN', 'REINFORCE', 'WEAKEN', 'COHERENT_COND', 'SOUND_INTERFERENCE', 'ACTIVE_NOISE', 'DOPPLER', 'DOPPLER_DEMO', 'DOPPLER_MODEL', 'DOPPLER_STATIC', 'DOPPLER_APP', 'DOPPLER_LIGHT', 'DOPPLER_DIRECTION'];
eq(FORM_KEYS.length, 7, '形成层 7 对象');
eq(DESC_KEYS.length, 8, '描述层 8 对象');
eq(PHEN_KEYS.length, 20, '现象层 20 对象');
eq(FORM_KEYS.length + DESC_KEYS.length + PHEN_KEYS.length, 35, '三层对象合计 35');
// 每个对象都能被自己的 route 自命中
const camel = (k) => { const p = k.split('_'); return p[0].toLowerCase() + p.slice(1).map((x) => x[0] + x.slice(1).toLowerCase()).join(''); };
for (const [name] of OBJ_SPEC) {
  const fn = camel(name) + 'Of';
  eq(typeof M[fn], 'function', `缺 route 函数 ${fn}`);
  const t = M.ROUTES.find((r) => r.key === name).terms[0];
  eq(M[fn](t), M[name], `${fn}(${t}) 自命中`);
}

// ============ 二十、HINT / ROUTES / OBJ_OF 一致性 ============
eq(Object.keys(M.HINT).length, 35, 'HINT 35 条');
eq(M.ROUTES.length, 35, 'ROUTES 35 条');
eq(Object.keys(M.OBJ_OF).length, 35, 'OBJ_OF 35 条');
eq(Object.keys(M.HINT).join(','), M.ROUTES.map((r) => r.key).join(','), 'HINT 键序与 ROUTES 一致');
eq(Object.keys(M.OBJ_OF).join(','), M.ROUTES.map((r) => r.key).join(','), 'OBJ_OF 键序与 ROUTES 一致');
for (const r of M.ROUTES) {
  eq(keysOf(r), 'key,name,terms', `ROUTES.${r.key} 字段集`);
  nonEmpty(r['name'], `ROUTES.${r.key}.name`);
  arr(r['terms'], `ROUTES.${r.key}.terms`);
  ok(r['terms'].length >= 3, `ROUTES.${r.key} 至少 3 个专用词`);
  nonEmpty(M.HINT[r.key], `HINT.${r.key}`);
  has(M.HINT[r.key], '不涉及', `HINT.${r.key} 含不涉及边界`);
  eq(M.OBJ_OF[r.key]['对象'], M.OBJ_OF[r.key]['对象'], `OBJ_OF.${r.key} 可读`);
}
// 专用词不跨 key 重复
const allTerms = M.ROUTES.flatMap((r) => r.terms);
eq(new Set(allTerms).size, allTerms.length, '专用词全局不重复');

// ============ 二十一、35 个 route 三态 ============
for (const r of M.ROUTES) {
  const fn = (() => { const p = r.key.split('_'); return p[0].toLowerCase() + p.slice(1).map((x) => x[0] + x.slice(1).toLowerCase()).join(''); })() + 'Of';
  // 态一：空输入 null
  fnNull(fn);
  // 态二：自命中
  eq(M[fn](r.terms[0]), M.OBJ_OF[r.key], `${fn} 自命中`);
  // 态三：未命中 EMPTY
  fnEmpty(fn, '量子色动力学的渐近自由', Q4E, '没有命中');
  // 态四：命中别人 → 说明含「问的是」
  const other = M.ROUTES.find((x) => x.key !== r.key);
  const got = M[fn](other.terms[0]);
  eq(got['对象'], null, `${fn}(${other.terms[0]}) 对象 null`);
  has(got['说明'], '问的是', `${fn}(${other.terms[0]}) 说明含问的是`);
  // 态五：专属词列表可达
  const reachable = r.terms.filter((t) => {
    for (const rr of M.ROUTES) if (rr.terms.includes(t)) return rr.key === r.key;
    return false;
  });
  ok(reachable.length > 0, `${fn} 至少一个专属词`);
}

// ============ 二十二、七个查询函数 ============
// dataTableOf
eq(M.dataTableOf('声速'), M.DATA_TABLE, 'dataTableOf 声速');
eq(M.dataTableOf('表 3.2-1'), M.DATA_TABLE, 'dataTableOf 表号');
eq(M.dataTableOf('表格'), M.DATA_TABLE, 'dataTableOf 表格');
eq(M.dataTableOf('数据'), M.DATA_TABLE, 'dataTableOf 数据');
fnNull('dataTableOf');
eq(M.dataTableOf('量子色动力学'), null, 'dataTableOf 未命中 null');

// crossLayerOf
eq(M.crossLayerOf('跨层'), M.CROSS_LAYER, 'crossLayerOf 跨层');
eq(M.crossLayerOf('三层'), M.CROSS_LAYER, 'crossLayerOf 三层');
eq(M.crossLayerOf('层与层'), M.CROSS_LAYER, 'crossLayerOf 层与层');
eq(M.crossLayerOf('为什么长这样'), M.CROSS_LAYER, 'crossLayerOf 为什么长这样');
fnNull('crossLayerOf');
fnEmpty('crossLayerOf', '量子色动力学', '跨层关系,承上启下,说明', '跨层');

// layerOf
eq(M.layerOf('形成层'), M.LAYERS[0], 'layerOf 形成层');
eq(M.layerOf('描述层'), M.LAYERS[1], 'layerOf 描述层');
eq(M.layerOf('现象层'), M.LAYERS[2], 'layerOf 现象层');
eq(M.layerOf('质点不随波迁移')['层'], '形成层', 'layerOf 质点不随波迁移');
eq(M.layerOf('质点不迁移')['层'], '形成层', 'layerOf 质点不迁移');
eq(M.layerOf('质点并不随波迁移')['层'], '形成层', 'layerOf 教材原话');
eq(M.layerOf('波长')['层'], '描述层', 'layerOf 波长');
eq(M.layerOf('v＝λf')['层'], '描述层', 'layerOf v＝λf');
eq(M.layerOf('多普勒效应')['层'], '现象层', 'layerOf 多普勒效应');
eq(M.layerOf('衍射')['层'], '现象层', 'layerOf 衍射');
fnNull('layerOf');
fnEmpty('layerOf', '量子色动力学', LFE, '没有命中');

// exerciseOf
eq(M.exerciseOf('3.1-1').no, 1, 'exerciseOf 3.1-1');
eq(M.exerciseOf('3.2-6').no, 6, 'exerciseOf 3.2-6');
eq(M.exerciseOf('3.3-4').no, 4, 'exerciseOf 3.3-4');
eq(M.exerciseOf('3.4-4').no, 4, 'exerciseOf 3.4-4');
eq(M.exerciseOf('3.5-3').no, 3, 'exerciseOf 3.5-3');
eq(M.exerciseOf('A组1').no, 1, 'exerciseOf A组1');
eq(M.exerciseOf('B组7').no, 7, 'exerciseOf B组7');
eq(M.exerciseOf('3.1组-1').no, 1, 'exerciseOf 3.1组-1');
eq(M.exerciseOf('A-1').no, 1, 'exerciseOf A-1');
eq(M.exerciseOf('B-1').no, 1, 'exerciseOf B-1');
eq(M.exerciseOf('3.1-1'.length ? M.EXERCISES_31[0].question : '').no, 1, 'exerciseOf 整题干');
fnNull('exerciseOf');
fnEmpty('exerciseOf', '3.9-1', 'no,question,answer,keyPoint,说明', '没有');
eq(M.exerciseOf('随便一句话')['no'], null, 'exerciseOf 未命中 null 题号');

// termOf
eq(M.termOf('波长')['术语'], '波长', 'termOf 波长');
eq(M.termOf('波的衍射')['术语'], '波的衍射', 'termOf 波的衍射');
eq(M.termOf('多普勒效应')['术语'], '多普勒效应', 'termOf 多普勒效应');
eq(M.termOf('什么是波的干涉')['术语'], '波的干涉', 'termOf 查询含术语');
eq(M.termOf('相干条件')['术语'], '相干条件', 'termOf 相干条件');
fnNull('termOf');
eq(M.termOf('量子纠缠'), null, 'termOf 未命中 null');

// numberOf
eq(M.numberOf('0 ℃ 时空气中的声速')['数值'], '332 m/s', 'numberOf 对象精确');
eq(M.numberOf('空气中的声速')['数值'], '332 m/s', 'numberOf 对象包含');
eq(M.numberOf('332 m/s')['对象'], '0 ℃ 时空气中的声速', 'numberOf 数值精确');
eq(M.numberOf('332')['对象'], '0 ℃ 时空气中的声速', 'numberOf 数值含查询');
eq(M.numberOf('0 ℃ 时水中的声速是多少')['数值'], '1 450 m/s', 'numberOf 查询含对象');
fnNull('numberOf');
eq(M.numberOf('量子色动力学'), null, 'numberOf 未命中 null');

// trapOf
eq(M.trapOf('对').a, '对', 'trapOf 对');
eq(M.trapOf('错').a, '错', 'trapOf 错');
eq(M.trapOf('声波是横波。').a, '错', 'trapOf 题干精确');
eq(M.trapOf('声波是横波')['a'], '错', 'trapOf 题干去句号');
eq(M.trapOf('声波是横波。这句话对吗')['a'], '错', 'trapOf 查询含题干');
fnNull('trapOf');
eq(M.trapOf('这段完全无关的话'), null, 'trapOf 未命中 null');

// ============ 二十三、覆盖率：显式引用全部导出 ============
const OBJ_REF = OBJ_SPEC.map((x) => M[x[0]]);
eq(OBJ_REF.length, 35, 'OBJ_REF 35 条');
for (const o of OBJ_REF) ok(o && typeof o === 'object', '显式引用对象可用');
const ARR_REF = [M.DATA_TABLE, M.EXERCISES_31, M.EXERCISES_32, M.EXERCISES_33, M.EXERCISES_34, M.EXERCISES_35, M.EXERCISES_REVIEW_A, M.EXERCISES_REVIEW_B, M.LAYERS, M.TERM_LIST, M.NUM_LIST, M.ROUTES, M.TRAPS_FORM, M.TRAPS_DESC, M.TRAPS_PHENOM, M.TRAPS, M.Q4F, M.LFF, M.TF, M.NMF];
eq(ARR_REF.length, 20, 'ARR_REF 20 条');
for (const a of ARR_REF) ok(Array.isArray(a), '显式引用是数组');
const SEC_REF = [M.SECTION_31, M.SECTION_32, M.SECTION_33, M.SECTION_34, M.SECTION_35];
for (const s of SEC_REF) ok(s && typeof s === 'object', 'SECTION 引用可用');
const MISC_REF = [M.UNIT_OPENING, M.UNIT_SKELETON, M.CONCEPT_MAP, M.CROSS_LAYER, M.CHAPTER_SUMMARY, M.DATA_TABLE_NOTE, M.HINT, M.OBJ_OF];
for (const o of MISC_REF) ok(o && typeof o === 'object', '章级对象引用可用');

// ============ 二十四、110 个导出逐一显式引用（覆盖率基线）============
const EXP_OBJ = [M.WAVE_FORM, M.WAVE_SOURCE, M.MEDIUM, M.POINT_NO_MIGRATE, M.TRANSVERSE, M.LONGITUDINAL, M.MECH_WAVE, M.WAVE_IMAGE, M.WAVELENGTH, M.WAVE_PERIOD, M.WAVE_FREQ, M.WAVE_SPEED, M.V_LAMBDA_F, M.WAVE_VS_VIB, M.VIB_VS_WAVE, M.REFLECTION, M.REFRACTION, M.DIFFRACTION, M.DIFFRACTION_COND, M.SOUND_DIFFRACTION, M.SUPERPOSITION, M.INTERFERENCE, M.INTERFERENCE_PATTERN, M.REINFORCE, M.WEAKEN, M.COHERENT_COND, M.SOUND_INTERFERENCE, M.ACTIVE_NOISE, M.DOPPLER, M.DOPPLER_DEMO, M.DOPPLER_MODEL, M.DOPPLER_STATIC, M.DOPPLER_APP, M.DOPPLER_LIGHT, M.DOPPLER_DIRECTION];
eq(EXP_OBJ.length, 35, '显式引用 35 个 Q4 对象');
for (const o of EXP_OBJ) ok(o && o['对象'] && o['依据'], 'Q4 对象显式引用可用');
const EXP_FN = [M.waveFormOf, M.waveSourceOf, M.mediumOf, M.pointNoMigrateOf, M.transverseOf, M.longitudinalOf, M.mechWaveOf, M.waveImageOf, M.wavelengthOf, M.wavePeriodOf, M.waveFreqOf, M.waveSpeedOf, M.vLambdaFOf, M.waveVsVibOf, M.vibVsWaveOf, M.reflectionOf, M.refractionOf, M.diffractionOf, M.diffractionCondOf, M.soundDiffractionOf, M.superpositionOf, M.interferenceOf, M.interferencePatternOf, M.reinforceOf, M.weakenOf, M.coherentCondOf, M.soundInterferenceOf, M.activeNoiseOf, M.dopplerOf, M.dopplerDemoOf, M.dopplerModelOf, M.dopplerStaticOf, M.dopplerAppOf, M.dopplerLightOf, M.dopplerDirectionOf];
eq(EXP_FN.length, 35, '显式引用 35 个 route 函数');
for (const f of EXP_FN) eq(typeof f, 'function', 'route 函数显式引用可用');

// 汇总
console.log(`选必1 第三章 机械波 测试层：${pass + fails.length} / ${pass} 通过`);
if (fails.length) {
  for (const f of fails) console.log('  ✗ ' + f);
  process.exit(1);
}
