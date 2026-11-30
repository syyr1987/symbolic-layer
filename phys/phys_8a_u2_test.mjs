import * as M from './phys_8a_u2.mjs';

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

/* ===== 0. 导出清单与函数类型 ===== */

eq(typeof M.layerOf, 'function', 'layerOf 是函数');
eq(typeof M.produceOf, 'function', 'produceOf 是函数');
eq(typeof M.propagateOf, 'function', 'propagateOf 是函数');
eq(typeof M.pitchOf, 'function', 'pitchOf 是函数');
eq(typeof M.loudnessOf, 'function', 'loudnessOf 是函数');
eq(typeof M.timbreOf, 'function', 'timbreOf 是函数');
eq(typeof M.soundUseOf, 'function', 'soundUseOf 是函数');
eq(typeof M.noiseOf, 'function', 'noiseOf 是函数');
eq(typeof M.formulaOf, 'function', 'formulaOf 是函数');
eq(typeof M.experimentOf, 'function', 'experimentOf 是函数');
eq(typeof M.practiceOf, 'function', 'practiceOf 是函数');
eq(typeof M.termOf, 'function', 'termOf 是函数');
eq(typeof M.numberOf, 'function', 'numberOf 是函数');
eq(typeof M.exerciseOf, 'function', 'exerciseOf 是函数');
eq(typeof M.trapOf, 'function', 'trapOf 是函数');

arr(M.TRAPS, 'TRAPS 是非空数组');
arr(M.TRAPS_PRODUCE, 'TRAPS_PRODUCE 是非空数组');
arr(M.TRAPS_FEATURE, 'TRAPS_FEATURE 是非空数组');
arr(M.TRAPS_USE, 'TRAPS_USE 是非空数组');
arr(M.TERM_LIST, 'TERM_LIST 是非空数组');
arr(M.NUM_LIST, 'NUM_LIST 是非空数组');
eq(M.Q4F.join(','), Q4K, 'Q4F 四字段');
eq(M.LFF.join(','), LFK, 'LFF 四字段');
eq(M.TF.join(','), TK, 'TF 四字段');
eq(M.NMF.join(','), NMK, 'NMF 四字段');

/* ===== 1. 章扉页与骨架 ===== */

eq(M.UNIT_OPENING.book, '八年级上册', 'UNIT_OPENING 册');
eq(M.UNIT_OPENING.chapter, '第二章', 'UNIT_OPENING 章');
eq(M.UNIT_OPENING.title, '声现象', 'UNIT_OPENING 标题');
eq(M.UNIT_OPENING.sections.length, 5, 'UNIT_OPENING 五节');
eq(M.UNIT_OPENING.sections.map((x) => x.no).join(','), '2.1,2.2,2.3,2.4,2.5', 'UNIT_OPENING 节号顺序');
eq(M.UNIT_OPENING.sections[0].name, '声音的产生与传播', 'UNIT_OPENING 2.1 名');
eq(M.UNIT_OPENING.sections[1].name, '声音的特性', 'UNIT_OPENING 2.2 名');
eq(M.UNIT_OPENING.sections[2].name, '声的利用', 'UNIT_OPENING 2.3 名');
eq(M.UNIT_OPENING.sections[3].name, '噪声的危害和控制', 'UNIT_OPENING 2.4 名');
has(M.UNIT_OPENING.sections[4].name, '制作隔音房间模型', 'UNIT_OPENING 2.5 名');
has(M.UNIT_OPENING.intro.hook, '曾侯乙编钟', 'UNIT_OPENING 引入编钟');
has(M.UNIT_OPENING.intro.hook, '1978 年', 'UNIT_OPENING 编钟出土年份');
eq(M.UNIT_OPENING.page_start, 31, 'UNIT_OPENING 起始书页');
eq(M.UNIT_OPENING.page_end, 56, 'UNIT_OPENING 结束书页');

has(M.UNIT_SKELETON.chain, '声从哪来', 'UNIT_SKELETON 链条第一环');
has(M.UNIT_SKELETON.chain, '怎么描述它', 'UNIT_SKELETON 链条第二环');
has(M.UNIT_SKELETON.chain, '声能干什么', 'UNIT_SKELETON 链条第三环');
has(M.UNIT_SKELETON.chain, '不要的声怎么管', 'UNIT_SKELETON 链条第四环');
eq(M.UNIT_SKELETON.sections.length, 5, 'UNIT_SKELETON 五节');
eq(M.UNIT_SKELETON.sections.map((x) => x.layer).join(','), '产生层,特性层,利用层,利用层,利用层', 'UNIT_SKELETON 层归属');
has(M.UNIT_SKELETON.singleCriterion, '决定量', 'UNIT_SKELETON 单一判据');

eq(M.CONCEPT_MAP.center, '声现象', 'CONCEPT_MAP 中心');
eq(M.CONCEPT_MAP.branches.length, 4, 'CONCEPT_MAP 四个分支');
eq(M.CONCEPT_MAP.branches.map((b) => b.name).join(','), '产生与传播,特性,利用,噪声', 'CONCEPT_MAP 分支名');
for (const b of M.CONCEPT_MAP.branches) arr(b.children, 'CONCEPT_MAP 分支 ' + b.name + ' 有子项');

/* ===== 2. 2.1 声音的产生与传播 ===== */

eq(M.S1_INTRO.no, '2.1', 'S1_INTRO 节号');
has(M.S1_INTRO.question, '鸟鸣清脆如玉', 'S1_INTRO 引入');

has(M.SOUND_PRODUCE.task, '共同特征', 'SOUND_PRODUCE 任务');
has(M.SOUND_PRODUCE.observe, '橡皮筋在振动', 'SOUND_PRODUCE 观察1');
has(M.SOUND_PRODUCE.observe, '声带在振动', 'SOUND_PRODUCE 观察2');
eq(M.SOUND_PRODUCE.conclusion, '大量的观察、分析表明，声音是由物体的振动（vibration）产生的。', 'SOUND_PRODUCE 结论逐字');
has(M.SOUND_PRODUCE.methodNote, '归纳推理', 'SOUND_PRODUCE 方法点拨归纳推理');
has(M.SOUND_PRODUCE.extend, '蝈蝈', 'SOUND_PRODUCE 拓展蝈蝈');
has(M.SOUND_PRODUCE.drumNote, '显示出鼓面振动', 'SOUND_PRODUCE 鼓面方案');

has(M.SOUND_RECORD.principle, '振动规律', 'SOUND_RECORD 原理');
has(M.SOUND_RECORD.mechanical, '唱针', 'SOUND_RECORD 机械唱片');
has(M.SOUND_RECORD.modern, '磁带', 'SOUND_RECORD 磁带');
has(M.SOUND_RECORD.modern, '激光唱片', 'SOUND_RECORD 激光唱片');
has(M.SOUND_RECORD.modern, '存储卡', 'SOUND_RECORD 存储卡');

has(M.SOUND_PROPAGATE.experiment, '抽出其中的空气', 'SOUND_PROPAGATE 抽气');
has(M.SOUND_PROPAGATE.result, '空气传送了声音', 'SOUND_PROPAGATE 结论');
has(M.SOUND_PROPAGATE.space, '无线电波', 'SOUND_PROPAGATE 太空');
has(M.SOUND_PROPAGATE.waveForm, '疏密相间的波动', 'SOUND_PROPAGATE 疏密相间');
has(M.SOUND_PROPAGATE.waveName, '声波', 'SOUND_PROPAGATE 声波命名');
has(M.SOUND_PROPAGATE.solidTest, '桌子也能传声', 'SOUND_PROPAGATE 固体传声');
has(M.SOUND_PROPAGATE.liquidTest, '水能传播声音', 'SOUND_PROPAGATE 液体传声');

has(M.MEDIUM_CONCLUSION.conclusion, '声音的传播需要物质', 'MEDIUM_CONCLUSION 结论1');
has(M.MEDIUM_CONCLUSION.conclusion, '叫作介质', 'MEDIUM_CONCLUSION 介质命名');
has(M.MEDIUM_CONCLUSION.conclusion, '真空不能传声', 'MEDIUM_CONCLUSION 真空');
eq(M.MEDIUM_CONCLUSION.threeStates.join(','), '气体,固体,液体', 'MEDIUM_CONCLUSION 三态');

has(M.SOUND_SPEED.phenomenon, '雷声', 'SOUND_SPEED 雷声');
has(M.SOUND_SPEED.define, '声音传播的快慢用声速描述', 'SOUND_SPEED 定义');
has(M.SOUND_SPEED.factors, '介质的种类', 'SOUND_SPEED 因素1');
has(M.SOUND_SPEED.factors, '介质的温度', 'SOUND_SPEED 因素2');
eq(M.SOUND_SPEED.airAt15, '15 °C 时空气中的声速是 340 m/s。', 'SOUND_SPEED 340 m/s 逐字');

eq(M.TABLE_2_1_1_SPEED.rows.length, 2, 'TABLE_2_1_1 两行可配对');
eq(M.TABLE_2_1_1_SPEED.rows[0].value, '1 531', 'TABLE_2_1_1 海水 1531');
eq(M.TABLE_2_1_1_SPEED.rows[1].value, '1 324', 'TABLE_2_1_1 煤油 1324');
eq(M.TABLE_2_1_1_SPEED.orphanValues.length, 6, 'TABLE_2_1_1 六个孤儿数值');
eq(M.TABLE_2_1_1_SPEED.orphanMedia.length, 3, 'TABLE_2_1_1 三个孤儿介质名');
has(M.TABLE_2_1_1_SPEED.caveat, 'R-C29', 'TABLE_2_1_1 标了 caveat 依据');
has(M.TABLE_2_1_1_SPEED.caveat, '空气三行', 'TABLE_2_1_1 caveat 说明空气行丢失');

has(M.ECHO.principle, '遇到障碍物', 'ECHO 原理');
has(M.ECHO.threshold, '大于 0.1 s', 'ECHO 判据 0.1 s');
has(M.ECHO.close, '更响亮', 'ECHO 太近时更响亮');
has(M.ECHO.application, '音乐厅', 'ECHO 应用音乐厅');

has(M.BONE_CONDUCTION.normalPath, '鼓膜振动', 'BONE 正常路径鼓膜');
has(M.BONE_CONDUCTION.normalPath, '听小骨', 'BONE 正常路径听小骨');
has(M.BONE_CONDUCTION.normalPath, '听觉神经', 'BONE 正常路径听觉神经');
has(M.BONE_CONDUCTION.failure, '都会失去听觉', 'BONE 障碍后果');
has(M.BONE_CONDUCTION.define, '颅骨', 'BONE 定义颅骨');
has(M.BONE_CONDUCTION.experiment, '下巴', 'BONE 实验下巴');
has(M.BONE_CONDUCTION.application, '助听器', 'BONE 应用助听器');
has(M.BONE_CONDUCTION.think, '梳头', 'BONE 思考题');

eq(M.S1_EXERCISES.length, 6, 'S1_EXERCISES 六题');
has(M.S1_EXERCISES[1].text, '花样游泳', 'S1 习题2');
has(M.S1_EXERCISES[2].text, '小资料', 'S1 习题3');
has(M.S1_EXERCISES[3].text, '长铁管', 'S1 习题4');
has(M.S1_EXERCISES[4].text, '旷野', 'S1 习题5');
has(M.S1_EXERCISES[5].text, '1.5 s', 'S1 习题6');

/* ===== 3. 2.2 声音的特性 ===== */

eq(M.S2_INTRO.no, '2.2', 'S2_INTRO 节号');
has(M.S2_INTRO.question, '蝴蝶', 'S2_INTRO 引入蝴蝶');

has(M.PITCH.define, '音调（pitch）', 'PITCH 定义');
has(M.PITCH.experiment, '钢尺', 'PITCH 钢尺实验');
has(M.PITCH.result, '振动得快', 'PITCH 实验结论');
has(M.PITCH.keyPoint, '决定着音调的高低', 'PITCH 关键点');
has(M.PITCH.freqDefine, '振动的次数与所用时间之比', 'PITCH 频率定义');
has(M.PITCH.freqUnit, '赫兹', 'PITCH 频率单位');
has(M.PITCH.freqUnit, '100 Hz', 'PITCH 100 Hz 举例');
has(M.PITCH.relation, '频率决定声音的音调', 'PITCH 频率决定音调');
has(M.PITCH.waveResult, '更密集', 'PITCH 波形密集');
has(M.PITCH.reasoning, '实验 + 推理', 'PITCH 实验加推理');

eq(M.FREQ_RANGE.human, '人能听到的声音频率有一定的范围。多数人能够听到的频率范围是 20~20 000 Hz。', 'FREQ_RANGE 人耳范围逐字');
has(M.FREQ_RANGE.ultrasonic, '高于 20 000 Hz', 'FREQ_RANGE 超声波');
has(M.FREQ_RANGE.infrasonic, '低于 20 Hz', 'FREQ_RANGE 次声波');
has(M.FREQ_RANGE.umbrella, '统称声', 'FREQ_RANGE 统称声');
has(M.FREQ_RANGE.cat, '60~65 000 Hz', 'FREQ_RANGE 猫');
has(M.FREQ_RANGE.dog, '15~50 000 Hz', 'FREQ_RANGE 狗');
has(M.FREQ_RANGE.mosquito, '蝴蝶', 'FREQ_RANGE 蝴蝶对比');

eq(M.TABLE_2_2_1_HEARING.rows.length, 0, 'TABLE_2_2_1 表体为空');
eq(M.TABLE_2_2_1_HEARING.unit, '频率 / Hz', 'TABLE_2_2_1 单位');
has(M.TABLE_2_2_1_HEARING.caveat, 'R-C29', 'TABLE_2_2_1 标了 caveat 依据');

has(M.LOUDNESS.define, '响度（loudness）', 'LOUDNESS 定义');
has(M.LOUDNESS.experiment, '乒乓球', 'LOUDNESS 乒乓球实验');
has(M.LOUDNESS.result, '弹开的幅度', 'LOUDNESS 实验结论');
has(M.LOUDNESS.amplitude, '振幅（amplitude）', 'LOUDNESS 振幅定义');
has(M.LOUDNESS.relation, '振幅越大', 'LOUDNESS 振幅与响度');
has(M.LOUDNESS.distance, '四面八方', 'LOUDNESS 距离因素');
eq(M.LOUDNESS.twoFactors.join(','), '振幅,人距离发声体的远近', 'LOUDNESS 两个因素');

has(M.TIMBRE.define, '音色（tone quality）', 'TIMBRE 定义');
has(M.TIMBRE.cause, '材料、结构不同', 'TIMBRE 成因');
has(M.TIMBRE.result, '疏密程度是相同的', 'TIMBRE 波形疏密相同');
has(M.TIMBRE.result, '波的形状不同', 'TIMBRE 波形形状不同');
has(M.TIMBRE.voiceLock, '音色', 'TIMBRE 声纹锁靠音色');

has(M.MUSIC_INSTRUMENTS.musicDefine, '乐音', 'MUSIC 乐音定义');
has(M.MUSIC_INSTRUMENTS.musicWave, '有规律', 'MUSIC 乐音波形有规律');
has(M.MUSIC_INSTRUMENTS.common, '通过振动发出声音', 'MUSIC 共同原理');
eq(M.MUSIC_INSTRUMENTS.types.join(','), '打击乐器,弦乐器,管乐器', 'MUSIC 三类乐器');
has(M.MUSIC_INSTRUMENTS.percussion, '编钟', 'MUSIC 打击乐器编钟');
has(M.MUSIC_INSTRUMENTS.string, '粗的弦发声的音调低', 'MUSIC 弦粗细');
has(M.MUSIC_INSTRUMENTS.string, '绷紧的弦发声的音调高', 'MUSIC 弦松紧');
has(M.MUSIC_INSTRUMENTS.string, '共鸣箱', 'MUSIC 共鸣箱');
has(M.MUSIC_INSTRUMENTS.wind, '空气柱', 'MUSIC 空气柱');
has(M.MUSIC_INSTRUMENTS.wind, '长的空气柱产生低音', 'MUSIC 空气柱长度');
has(M.MUSIC_INSTRUMENTS.boneFlute, '贾湖骨笛', 'MUSIC 贾湖骨笛');
has(M.MUSIC_INSTRUMENTS.boneFlute, '8 000 多年前', 'MUSIC 骨笛年代');
has(M.MUSIC_INSTRUMENTS.eightTones, '簧片', 'MUSIC 八音盒簧片');

eq(M.S2_EXERCISES.length, 5, 'S2_EXERCISES 五题');
has(M.S2_EXERCISES[0].text, '700 次', 'S2 习题1 频率');
has(M.S2_EXERCISES[1].text, '女高音', 'S2 习题2 高低');
has(M.S2_EXERCISES[2].text, '曲笛', 'S2 习题3 曲笛');
has(M.S2_EXERCISES[4].text, '玻璃瓶', 'S2 习题5 玻璃瓶');

/* ===== 4. 2.3 声的利用 ===== */

eq(M.S3_INTRO.no, '2.3', 'S3_INTRO 节号');
has(M.S3_INTRO.question, '大象', 'S3_INTRO 引入大象');

has(M.SOUND_INFO.principle, '次声波', 'SOUND_INFO 次声波交流');
has(M.SOUND_INFO.nature, '地震', 'SOUND_INFO 地震');
has(M.SOUND_INFO.nature, '火山爆发', 'SOUND_INFO 火山');
has(M.SOUND_INFO.nature, '台风', 'SOUND_INFO 台风');
has(M.SOUND_INFO.nature, '海啸', 'SOUND_INFO 海啸');
has(M.SOUND_INFO.longRange, '几千千米', 'SOUND_INFO 远距离');
has(M.SOUND_INFO.longRange, '方位和强度', 'SOUND_INFO 方位强度');
has(M.SOUND_INFO.bat, '回声定位', 'SOUND_INFO 回声定位');
eq(M.SOUND_INFO.applications.length, 6, 'SOUND_INFO 六项应用');
eq(M.SOUND_INFO.applications.map((x) => x.name).join(','), '超声导盲仪,倒车雷达,声呐,听诊器,B 超,超声探伤', 'SOUND_INFO 应用名');
has(M.SOUND_INFO.tcm, '望、闻、问、切', 'SOUND_INFO 中医四诊');

has(M.SOUND_ENERGY.analogy, '水波', 'SOUND_ENERGY 水波类比');
has(M.SOUND_ENERGY.experiment, '烛焰', 'SOUND_ENERGY 烛焰实验');
has(M.SOUND_ENERGY.result, '传递能量', 'SOUND_ENERGY 实验结论');
has(M.SOUND_ENERGY.clean, '污垢', 'SOUND_ENERGY 清洗');
has(M.SOUND_ENERGY.lithotripsy, '结石', 'SOUND_ENERGY 碎石');
has(M.SOUND_ENERGY.judgment, '信息', 'SOUND_ENERGY 判据信息');
has(M.SOUND_ENERGY.judgment, '能量', 'SOUND_ENERGY 判据能量');

has(M.ARCH_ACOUSTICS.subject, '回音壁', 'ARCH 回音壁');
has(M.ARCH_ACOUSTICS.subject, '三音石', 'ARCH 三音石');
has(M.ARCH_ACOUSTICS.subject, '圜丘', 'ARCH 圜丘');
has(M.ARCH_ACOUSTICS.huanqiu, '1530 年', 'ARCH 始建年份');
has(M.ARCH_ACOUSTICS.huanqiu, '11.5 m', 'ARCH 半径');
has(M.ARCH_ACOUSTICS.huanqiu, '5 m', 'ARCH 台面高度');
has(M.ARCH_ACOUSTICS.huanqiu, '天心石', 'ARCH 天心石');
has(M.ARCH_ACOUSTICS.cause, '石栏板反射', 'ARCH 反射原因');
has(M.ARCH_ACOUSTICS.timing, '0.07 s', 'ARCH 回声时间');

eq(M.S3_EXERCISES.length, 5, 'S3_EXERCISES 五题');
has(M.S3_EXERCISES[0].text, '1 500 m/s', 'S3 习题1 海水声速');
has(M.S3_EXERCISES[1].text, '探伤', 'S3 习题2 探伤');
has(M.S3_EXERCISES[3].text, '莺莺塔', 'S3 习题4 莺莺塔');
has(M.S3_EXERCISES[4].text, '392 Hz', 'S3 习题5 音乐公路');

/* ===== 5. 2.4 / 2.5 / 小结 / 复习 ===== */

eq(M.S4_INTRO.no, '2.4', 'S4_INTRO 节号');

has(M.NOISE_SOURCE.physical, '无规则振动', 'NOISE_SOURCE 物理学角度');
has(M.NOISE_SOURCE.environmental, '妨碍人们正常工作和生活', 'NOISE_SOURCE 环保角度');
has(M.NOISE_SOURCE.environmental, '引吭高歌', 'NOISE_SOURCE 例子');
eq(M.NOISE_SOURCE.twoAngles.length, 2, 'NOISE_SOURCE 两个角度');
has(M.NOISE_SOURCE.pollution, '污染', 'NOISE_SOURCE 污染');

has(M.NOISE_HARM.unit, '分贝', 'NOISE_HARM 单位');
has(M.NOISE_HARM.unit, 'dB', 'NOISE_HARM 符号');
eq(M.NOISE_HARM.levels.length, 5, 'NOISE_HARM 五个等级');
eq(M.NOISE_HARM.levels.map((x) => x.db).join(','), '0 dB,30~40 dB,70 dB,90 dB 以上,150 dB', 'NOISE_HARM 等级值');
eq(M.NOISE_HARM.limits.length, 3, 'NOISE_HARM 三个不超过');
eq(M.NOISE_HARM.limits.map((x) => x.scene).join(','), '保护听力,保证工作和学习,保证休息和睡眠', 'NOISE_HARM 三个场景');
has(M.NOISE_HARM.limits[0].limit, '90 dB', 'NOISE_HARM 听力 90 dB');
has(M.NOISE_HARM.limits[1].limit, '70 dB', 'NOISE_HARM 工作学习 70 dB');
has(M.NOISE_HARM.limits[2].limit, '50 dB', 'NOISE_HARM 休息睡眠 50 dB');
has(M.NOISE_HARM.nickname, '隐形杀手', 'NOISE_HARM 隐形杀手');

eq(M.TABLE_2_4_1_DB.rows.length, 0, 'TABLE_2_4_1 表体为空');
eq(M.TABLE_2_4_1_DB.rowNames.length, 4, 'TABLE_2_4_1 四个行名');
has(M.TABLE_2_4_1_DB.rowNames[0], '火箭', 'TABLE_2_4_1 行名1');
has(M.TABLE_2_4_1_DB.caveat, 'R-C29', 'TABLE_2_4_1 标了 caveat 依据');

has(M.NOISE_CONTROL.chain, '声源的振动产生声音', 'NOISE_CONTROL 链条1');
has(M.NOISE_CONTROL.chain, '介质传播声音', 'NOISE_CONTROL 链条2');
has(M.NOISE_CONTROL.chain, '人耳引起听觉', 'NOISE_CONTROL 链条3');
eq(M.NOISE_CONTROL.threeWays.length, 3, 'NOISE_CONTROL 三方面');
eq(M.NOISE_CONTROL.threeWays.map((x) => x.way).join(','), '防止噪声产生,阻断噪声传播,防止噪声进入耳朵', 'NOISE_CONTROL 三方面名');
eq(M.NOISE_CONTROL.examples.length, 3, 'NOISE_CONTROL 三个例子');
eq(M.NOISE_CONTROL.examples.map((x) => x.stage).join(','), '声源处,传播过程中,人耳处', 'NOISE_CONTROL 例子归属');
has(M.NOISE_CONTROL.urban, '禁止鸣喇叭', 'NOISE_CONTROL 禁止鸣喇叭');

eq(M.S4_EXERCISES.length, 5, 'S4_EXERCISES 五题');
has(M.S4_EXERCISES[2].text, '噪声监测装置', 'S4 习题3 监测装置');
has(M.S4_EXERCISES[3].text, '中空玻璃', 'S4 习题4 中空玻璃');

eq(M.S5_PRACTICE.no, '2.5', 'S5_PRACTICE 节号');
has(M.S5_PRACTICE.name, '隔音房间模型', 'S5_PRACTICE 名称');
eq(M.S5_PRACTICE.analysis.length, 4, 'S5_PRACTICE 四个分析问题');
has(M.S5_PRACTICE.implement, '鞋盒', 'S5_PRACTICE 鞋盒');
has(M.S5_PRACTICE.implement, '闹钟', 'S5_PRACTICE 闹钟');
has(M.S5_PRACTICE.test, '未作隔音处理', 'S5_PRACTICE 测前后');
eq(M.S5_PRACTICE.evaluate.length, 3, 'S5_PRACTICE 三个评价维度');
eq(M.S5_PRACTICE.exchange.length, 3, 'S5_PRACTICE 三条交流');
has(M.S5_PRACTICE.linkToChapter, '阻断噪声传播', 'S5_PRACTICE 与 2.4 呼应');

has(M.UNIT_SUMMARY.title, '示例二', 'UNIT_SUMMARY 是示例二');
eq(M.UNIT_SUMMARY.items.length, 5, 'UNIT_SUMMARY 五条');
eq(M.UNIT_SUMMARY.items.map((x) => x.name).join(','), '产生,传播,特性,应用,防控', 'UNIT_SUMMARY 条目名');
has(M.UNIT_SUMMARY.structure.knowledge, '由声源振动产生', 'UNIT_SUMMARY 知识梳理');
has(M.UNIT_SUMMARY.structure.understand, '频率越高', 'UNIT_SUMMARY 知识理解');
has(M.UNIT_SUMMARY.structure.apply, '倒车雷达', 'UNIT_SUMMARY 知识应用');

eq(M.UNIT_REFLECTION.items.length, 4, 'UNIT_REFLECTION 四条');
has(M.UNIT_REFLECTION.items[0], '观察', 'UNIT_REFLECTION 条1 观察');
has(M.UNIT_REFLECTION.items[1], '实验获取证据', 'UNIT_REFLECTION 条2 实验');
has(M.UNIT_REFLECTION.items[2], '实验 + 推理', 'UNIT_REFLECTION 条3 推理');
has(M.UNIT_REFLECTION.items[3], '语音识别', 'UNIT_REFLECTION 条4 应用');

eq(M.REVIEW_EXERCISES.length, 9, 'REVIEW_EXERCISES 九题');
has(M.REVIEW_EXERCISES[1].text, '八音盒', 'REVIEW 第2题');
has(M.REVIEW_EXERCISES[2].text, '声纹锁', 'REVIEW 第3题');
has(M.REVIEW_EXERCISES[3].text, '超声导盲手杖', 'REVIEW 第4题');
has(M.REVIEW_EXERCISES[4].text, '赫兹是响度的单位', 'REVIEW 第5题');
has(M.REVIEW_EXERCISES[5].text, '土电话', 'REVIEW 第6题');
has(M.REVIEW_EXERCISES[7].text, '爱耳日', 'REVIEW 第8题');
has(M.REVIEW_EXERCISES[8].text, '无声的世界', 'REVIEW 第9题');

/* ===== 6. 查询函数 ===== */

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

{
  const r = M.layerOf('三层');
  eq(keysOf(r), Q4K, 'layerOf(三层) 返回 Q4 四字段');
  eq(r.对象, '本章三层划分', 'layerOf(三层) 对象');
  has(r.依据, '2.1 独立成层', 'layerOf(三层) 依据');
  has(r.要点, '产生层', 'layerOf(三层) 要点产生层');
  has(r.要点, '特性层', 'layerOf(三层) 要点特性层');
  has(r.要点, '利用层', 'layerOf(三层) 要点利用层');
  has(r.注意, '事实层自拟', 'layerOf(三层) 注意声明自拟');
  eq(M.layerOf('划分').对象, '本章三层划分', 'layerOf(划分) 同走 Q4');
  eq(M.layerOf('分几层').对象, '本章三层划分', 'layerOf(分几层) 同走 Q4');
}
lf('产生层', '产生层', ['声音从哪来', '有没有振动', '介质种类和温度决定声速']);
lf('特性层', '特性层', ['一个声音怎么描述', '频率管音调', '振幅和距离管响度']);
lf('利用层', '利用层', ['声能干什么', '信息还是能量', '产生、传播、入耳']);
lf('振动', '产生层', ['有没有振动']);
lf('介质', '产生层', ['有没有介质']);
lf('回声', '产生层', ['有没有介质']);
lf('音调', '特性层', ['频率管音调']);
lf('响度', '特性层', ['振幅和距离管响度']);
lf('音色', '特性层', ['材料结构管音色']);
lf('噪声', '利用层', ['产生、传播、入耳']);
lf('隔音', '利用层', ['产生、传播、入耳']);
{
  const r = M.layerOf('xyz');
  eq(keysOf(r), LFE, 'layerOf 未命中键序列');
  eq(r.层, null, 'layerOf 未命中层为 null');
  has(r.说明, '未匹配到本章任一层', 'layerOf 未命中说明');
}

/* 6.2 produceOf */
q4('produceOf', '记录声音', '记录声音', ['振动规律', '唱针', '磁带', '存储卡']);
q4('produceOf', '唱片', '记录声音', ['唱针', '沟槽']);
q4('produceOf', '橡皮筋', '声音由振动产生', ['振动', '声带', '停止振动']);
q4('produceOf', '声音怎么产生', '声音由振动产生', ['振动', '停止振动']);
q4('produceOf', '蝈蝈', '动物发声的道理', ['翅膀摩擦', '振动']);
q4('produceOf', '鼓面', '显示鼓面振动', ['碎纸屑', '转换法']);
qe('produceOf', 'xyz', '未匹配到声音的产生内容');

/* 6.3 propagateOf */
q4('propagateOf', '真空', '真空不能传声', ['玻璃罩', '逐渐抽出空气', '无线电波']);
q4('propagateOf', '玻璃罩', '真空不能传声', ['闹钟', '空气']);
q4('propagateOf', '介质', '介质', ['气体、固体', '也可以是液体', '真空不能传声', '固体传声']);
q4('propagateOf', '声波', '声波', ['疏密相间', '水波', '不是空气本身在跑']);
q4('propagateOf', '声速', '声速', ['介质的种类', '介质的温度', '340 m/s']);
q4('propagateOf', '温度', '声速', ['介质的温度']);
q4('propagateOf', '回声', '回声', ['反射', '0.1 s', '更响亮']);
q4('propagateOf', '山崖', '回声', ['反射', '0.1 s']);
q4('propagateOf', '骨传导', '骨传导', ['颅骨', '听小骨', '听觉神经', '助听器']);
qe('propagateOf', 'xyz', '未匹配到声音的传播内容');

/* 6.4 pitchOf */
q4('pitchOf', '超声波', '超声波', ['20 000 Hz', '上限', 'B 超']);
q4('pitchOf', '次声波', '次声波', ['20 Hz', '下限', '地震']);
q4('pitchOf', '人耳', '听觉频率范围', ['20~20 000 Hz', '猫', '狗']);
q4('pitchOf', '猫', '听觉频率范围', ['65 000 Hz']);
q4('pitchOf', '钢尺', '钢尺实验', ['伸出越短', '振动越快']);
q4('pitchOf', '波形', '音调的波形', ['更密集', '稀疏']);
q4('pitchOf', '音调', '音调', ['频率决定', '赫兹', 'Hz']);
q4('pitchOf', '频率', '音调', ['振动的快慢', '音调']);
qe('pitchOf', 'xyz', '未匹配到音调内容');

/* 6.5 loudnessOf */
q4('loudnessOf', '乒乓球', '振幅与响度', ['弹开的幅度', '振幅', '转换法']);
q4('loudnessOf', '振幅', '振幅与响度', ['响度越大']);
q4('loudnessOf', '距离', '距离与响度', ['四面八方', '越远越小']);
q4('loudnessOf', '响度', '响度', ['振幅', '距离', 'dB']);
qe('loudnessOf', 'xyz', '未匹配到响度内容');

/* 6.6 timbreOf */
q4('timbreOf', '乐器', '乐器', ['振动', '打击乐器', '弦乐器', '管乐器', '共鸣箱']);
q4('timbreOf', '钢琴', '乐器', ['弦乐器']);
q4('timbreOf', '波形', '音色的波形', ['疏密程度相同', '形状不同']);
q4('timbreOf', '声纹', '声纹识别', ['音色', '声带']);
q4('timbreOf', '音色', '音色', ['材料、结构', '分辨']);
qe('timbreOf', 'xyz', '未匹配到音色内容');

/* 6.7 soundUseOf */
q4('soundUseOf', '信息还是能量', '声传信息与传能量的区别', ['状态或位置', '传递能量', '传递信息']);
q4('soundUseOf', '回声定位', '回声定位', ['蝙蝠', '超声波', '声呐', '除以 2']);
q4('soundUseOf', '声呐', '回声定位', ['海洋深度', '地形图']);
q4('soundUseOf', 'B超', '超声诊断与探伤', ['反射波', '显示在屏幕上']);
q4('soundUseOf', '探伤', '超声诊断与探伤', ['锅炉', '裂纹']);
q4('soundUseOf', '次声波', '次声波传递信息', ['几千千米', '方位和强度']);
q4('soundUseOf', '烛焰', '声传递能量', ['颤动', '传递能量']);
q4('soundUseOf', '碎石', '声传递能量', ['结石', '粉末']);
q4('soundUseOf', '天坛', '建筑声学', ['回音壁', '圜丘', '0.07 s']);
q4('soundUseOf', '圜丘', '建筑声学', ['11.5 m', '石栏板反射']);
qe('soundUseOf', 'xyz', '未匹配到声的利用内容');

/* 6.8 noiseOf */
q4('noiseOf', '控制', '噪声的控制', ['三个阶段', '防止噪声产生', '阻断噪声传播', '防止噪声进入耳朵']);
q4('noiseOf', '消声器', '噪声的控制', ['声源处']);
q4('noiseOf', '分贝', '噪声的危害', ['0 dB', '30~40 dB', '70 dB', '90 dB', '150 dB']);
q4('noiseOf', 'dB', '噪声的危害', ['三个不超过']);
q4('noiseOf', '来源', '噪声的来源', ['无规则振动', '环境保护']);
q4('noiseOf', '波形', '噪声的来源', ['泡沫塑料', '音叉']);
q4('noiseOf', '噪声', '噪声', ['污染', '隐形杀手', '物理学角度', '环保角度']);
qe('noiseOf', 'xyz', '未匹配到噪声内容');

/* 6.9 formulaOf */
q4('formulaOf', '回声', '回声测距公式', ['s = vt/2', '除以 2', '往返']);
q4('formulaOf', '声呐', '回声测距公式', ['除以 2']);
q4('formulaOf', '频率', '频率公式', ['f = n/t', 'Hz', '700']);
q4('formulaOf', '声速', '声速公式', ['v = s/t', '介质种类和温度']);
q4('formulaOf', '音乐公路', '音乐公路凹槽间距', ['54 km/h', '15 m/s', '392 Hz']);
qe('formulaOf', 'xyz', '未匹配到公式内容');

/* 6.10 experimentOf */
q4('experimentOf', '真空罩', '研究声音的传播', ['抽出空气', '真空不能传声', '外推推理']);
q4('experimentOf', '钢尺', '探究音调与频率的关系', ['伸出越短', '逻辑推理']);
q4('experimentOf', '乒乓球', '探究响度与振幅的关系', ['弹开幅度', '转换法']);
q4('experimentOf', '波形', '观察声音的波形', ['疏密', '形状', '两个问题']);
q4('experimentOf', '烛焰', '声波传递能量', ['颤动']);
q4('experimentOf', '隔音', '制作隔音房间模型', ['鞋盒', '闹钟', '前后变化']);
q4('experimentOf', '土电话', '土电话', ['棉线', '拉紧', '固体传声']);
qe('experimentOf', 'xyz', '未匹配到实验内容');

/* 6.11 practiceOf */
q4('practiceOf', '隔音', '跨学科实践：制作隔音房间模型', ['鞋盒', '闹钟', '阻断传播']);
q4('practiceOf', '跨学科', '跨学科实践：制作隔音房间模型', ['四个分析问题']);
qe('practiceOf', 'xyz', '未匹配到跨学科实践内容');

/* 6.12 termOf */
const TERM_CASES = [
  ['声音', '声音'],
  ['振动', '振动'],
  ['声源', '声源'],
  ['介质', '介质'],
  ['声波', '声波'],
  ['声速', '声速'],
  ['回声', '回声'],
  ['骨传导', '骨传导'],
  ['音调', '音调'],
  ['频率', '频率'],
  ['赫兹', '赫兹'],
  ['超声波', '超声波'],
  ['次声波', '次声波'],
  ['响度', '响度'],
  ['振幅', '振幅'],
  ['音色', '音色'],
  ['乐音', '乐音'],
  ['噪声', '噪声'],
  ['分贝', '分贝'],
  ['回声定位', '回声定位'],
  ['声呐', '声呐'],
  ['真空', '真空'],
  ['共鸣箱', '共鸣箱'],
  ['空气柱', '空气柱'],
  ['天心石', '天心石'],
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
has(M.termOf('介质').定义, '传声的物质', 'termOf(介质) 定义');
has(M.termOf('声速').要点, '340 m/s', 'termOf(声速) 要点');
has(M.termOf('回声').要点, '0.1 s', 'termOf(回声) 要点');
has(M.termOf('超声波').定义, '20 000 Hz', 'termOf(超声波) 定义');
has(M.termOf('次声波').定义, '20 Hz', 'termOf(次声波) 定义');
has(M.termOf('分贝').定义, 'dB', 'termOf(分贝) 定义');
has(M.termOf('骨传导').要点, '嘈杂环境', 'termOf(骨传导) 要点');

/* 6.13 numberOf */
const NUM_CASES = [
  ['15 °C 时空气中的声速', '340 m/s'],
  ['人耳听觉频率下限', '20 Hz'],
  ['人耳听觉频率上限', '20 000 Hz'],
  ['猫的听觉频率范围', '60~65 000 Hz'],
  ['狗的听觉频率范围', '15~50 000 Hz'],
  ['1 s 内振动 100 次对应的频率', '100 Hz'],
  ['回声与原声可区分的最短时间差', '0.1 s'],
  ['海水（25 °C）中的声速', '1 531 m/s'],
  ['煤油（25 °C）中的声速', '1 324 m/s'],
  ['0 dB 的含义', '人刚能听到的最微弱的声音'],
  ['较为理想的安静环境', '30~40 dB'],
  ['会干扰谈话、影响工作效率的等级', '70 dB'],
  ['长期生活会使听力受严重影响的等级', '90 dB 以上'],
  ['鼓膜会破裂出血、双耳完全失去听力的等级', '150 dB'],
  ['保护听力的上限', '90 dB'],
  ['保证工作和学习的上限', '70 dB'],
  ['保证休息和睡眠的上限', '50 dB'],
  ['圜丘第三层台面高出地面', '约 5 m'],
  ['圜丘第三层台面半径', '约 11.5 m'],
  ['圜丘回声返回台面中心的时间', '约 0.07 s'],
  ['圜丘始建年份', '明嘉靖九年（公元 1530 年）'],
  ['贾湖骨笛的年代', '8 000 多年前'],
  ['曾侯乙编钟出土年份', '1978 年'],
  ['编钟所属年代', '战国'],
  ['音乐公路规定的行驶速度', '54 km/h'],
  ['《歌唱祖国》第一个音符 sol 的频率', '392 Hz'],
  ['超声测位仪收到回波经过的时间', '4 s'],
  ['海水中声音的平均传播速度', '1 500 m/s'],
  ['昆虫翅振动次数与时间', '2 s 内 700 次'],
  ['昆虫翅振动的频率', '350 Hz'],
  ['向山崖大喊后听到回声的时间', '约 1.5 s'],
  ['土电话棉线长度', '5 m'],
  ['方案一中玻璃瓶的数量', '8 个'],
  ['全国爱耳日的日期', '3 月 3 日'],
  ['第一层钢尺伸出长度要求', '较长'],
  ['噪声控制三环节的数量', '3 个'],
  ['隔音模型评价维度的数量', '3 个方面'],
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
  const r = M.numberOf('999');
  eq(keysOf(r), NME, 'numberOf 未命中键序列');
  eq(r.数值, null, 'numberOf 未命中数值为 null');
  has(r.说明, '精确等值匹配', 'numberOf 未命中说明');
}
/* 数字互吃防护 */
eq(M.numberOf('人耳听觉频率下限').数值, '20 Hz', 'numberOf 20 Hz 独立');
eq(M.numberOf('人耳听觉频率上限').数值, '20 000 Hz', 'numberOf 20 000 Hz 不被 20 Hz 吃掉');
eq(M.numberOf('保护听力的上限').数值, '90 dB', 'numberOf 90 dB 独立');
eq(M.numberOf('保证工作和学习的上限').数值, '70 dB', 'numberOf 70 dB 独立');
eq(M.numberOf('保证休息和睡眠的上限').数值, '50 dB', 'numberOf 50 dB 独立');
eq(M.numberOf('圜丘第三层台面半径').数值, '约 11.5 m', 'numberOf 11.5 m 独立');
eq(M.numberOf('圜丘第三层台面高出地面').数值, '约 5 m', 'numberOf 5 m 不被 11.5 m 吃掉');
eq(M.numberOf('昆虫翅振动的频率').数值, '350 Hz', 'numberOf 350 Hz 独立');
eq(M.numberOf('《歌唱祖国》第一个音符 sol 的频率').数值, '392 Hz', 'numberOf 392 Hz 独立');
eq(M.numberOf('噪声控制三环节的数量').数值, '3 个', 'numberOf 3 个独立');
eq(M.numberOf('隔音模型评价维度的数量').数值, '3 个方面', 'numberOf 3 个方面独立');

/* 6.14 exerciseOf */
q4('exerciseOf', '2.1', '2.1 声音的产生与传播 练习与应用', ['花样游泳', '长铁管', '旷野']);
q4('exerciseOf', '2.2', '2.2 声音的特性 练习与应用', ['700 次', '曲笛', '玻璃瓶']);
q4('exerciseOf', '2.3', '2.3 声的利用 练习与应用', ['1 500 m/s', '探伤', '莺莺塔']);
q4('exerciseOf', '2.4', '2.4 噪声的危害和控制 练习与应用', ['噪声监测装置', '中空玻璃']);
q4('exerciseOf', '复习与提高', '复习与提高', ['八音盒', '声纹锁', '土电话']);
qe('exerciseOf', 'xyz', '未匹配到习题');

/* ===== 7. TRAPS 100 条全量校验 ===== */

{
  const T = M.TRAPS;
  eq(T.length, 100, 'TRAPS 总数 100');
  eq(M.TRAPS_PRODUCE.length, 34, 'TRAPS_PRODUCE 34 条');
  eq(M.TRAPS_FEATURE.length, 33, 'TRAPS_FEATURE 33 条');
  eq(M.TRAPS_USE.length, 33, 'TRAPS_USE 33 条');
  eq(T.filter((t) => t.a === '对').length, 70, 'TRAPS 判对 70 条');
  eq(T.filter((t) => t.a === '错').length, 30, 'TRAPS 判错 30 条');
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

  eq(M.trapOf(''), null, 'trapOf 空串返回 null');
  eq(M.trapOf(null), null, 'trapOf null 返回 null');
  eq(M.trapOf(undefined), null, 'trapOf undefined 返回 null');
  eq(M.trapOf('   '), null, 'trapOf 纯空白返回 null');
  eq(M.trapOf('完全不存在的一句话xyz'), null, 'trapOf 未命中返回 null');

  {
    const first = T[0];
    eq(NQ(M.trapOf(first.q).q), NQ(first.q), 'trapOf 一级精确匹配');
    const sub = NQ(first.q).slice(0, 8);
    ok(M.trapOf(sub) !== null, 'trapOf 二级题干包含子串命中');
  }
}

for (const [name, group] of [['TRAPS_PRODUCE', M.TRAPS_PRODUCE], ['TRAPS_FEATURE', M.TRAPS_FEATURE], ['TRAPS_USE', M.TRAPS_USE]]) {
  eq(group.filter((t) => t.why.length < 6).length, 0, name + ' why 全部 ≥6 字符');
  eq(group.filter((t) => t.ok !== (t.a === '对')).length, 0, name + ' ok 与 a 一致');
  const sn = new Set();
  let d = 0;
  for (const t of group) { const k = NQ(t.q); if (sn.has(k)) d++; sn.add(k); }
  eq(d, 0, name + ' 组内题干唯一');
}

/* ===== 汇总 ===== */
const total = pass + fails.length;
console.log('八上第二章 声现象 测试层：' + pass + ' / ' + total + ' 通过');
if (fails.length) {
  console.log('失败 ' + fails.length + ' 条：');
  for (const f of fails) console.log('  ✗ ' + f);
  process.exit(1);
} else {
  console.log('全部通过 ✔');
}
