// 化学 选必2 第一章 原子结构与性质 —— 测试层
// 对照 chem_x2_u1.mjs：29 业务常量 + TRAPS 300 条 + 10 个查询函数

import * as M from './chem_x2_u1.mjs';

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

/* ===== 1. 元信息三常量 ===== */
{
  obj(M.UNIT_OPENING, 'UNIT_OPENING 是对象');
  eq(keysOf(M.UNIT_OPENING), '章,节,引言,caveat', 'UNIT_OPENING 键序列');
  eq(M.UNIT_OPENING.章, '第一章 原子结构与性质', 'UNIT_OPENING.章');
  has(M.UNIT_OPENING.节, '第一节 原子结构', 'UNIT_OPENING.节 记第一节');
  has(M.UNIT_OPENING.节, '第二节 原子结构与元素的性质', 'UNIT_OPENING.节 记第二节');
  has(M.UNIT_OPENING.引言, 'ATOM', 'UNIT_OPENING.引言 记古希腊语 ATOM');
  has(M.UNIT_OPENING.引言, '不可再分', 'UNIT_OPENING.引言 记不可再分');
  has(M.UNIT_OPENING.引言, '道尔顿', 'UNIT_OPENING.引言 记道尔顿');
  has(M.UNIT_OPENING.引言, '周期性变化', 'UNIT_OPENING.引言 记周期性变化');
  has(M.UNIT_OPENING.caveat, '页眉', 'UNIT_OPENING.caveat 记页眉连排');
  has(M.UNIT_OPENING.caveat, '金刚石', 'UNIT_OPENING.caveat 记金刚石插图');
  has(M.UNIT_OPENING.caveat, '扫描隧道显微镜', 'UNIT_OPENING.caveat 记扫描隧道显微镜');

  obj(M.UNIT_SKELETON, 'UNIT_SKELETON 是对象');
  eq(keysOf(M.UNIT_SKELETON), '对象,layers,caveat', 'UNIT_SKELETON 键序列');
  eq(M.UNIT_SKELETON.对象, '第一章 原子结构与性质', 'UNIT_SKELETON.对象');
  arr(M.UNIT_SKELETON.layers, 'UNIT_SKELETON.layers 是非空数组');
  eq(M.UNIT_SKELETON.layers.length, 3, 'UNIT_SKELETON.layers 三层');
  eq(keysOf(M.UNIT_SKELETON.layers[0]), '层,覆盖,核心', 'UNIT_SKELETON.layers[0] 键序列');
  eq(M.UNIT_SKELETON.layers[0].层, '能级层', 'UNIT_SKELETON.layers[0].层');
  eq(M.UNIT_SKELETON.layers[1].层, '轨道层', 'UNIT_SKELETON.layers[1].层');
  eq(M.UNIT_SKELETON.layers[2].层, '性质层', 'UNIT_SKELETON.layers[2].层');
  has(M.UNIT_SKELETON.layers[0].覆盖, '构造原理与电子排布式', 'UNIT_SKELETON.layers[0].覆盖');
  has(M.UNIT_SKELETON.layers[0].覆盖, '离散的谱线', 'UNIT_SKELETON.layers[0].覆盖 记科学史话');
  has(M.UNIT_SKELETON.layers[1].覆盖, '电子云与原子轨道', 'UNIT_SKELETON.layers[1].覆盖 记四');
  has(M.UNIT_SKELETON.layers[1].覆盖, '资料卡片 电子自旋', 'UNIT_SKELETON.layers[1].覆盖 记资料卡片');
  has(M.UNIT_SKELETON.layers[2].覆盖, '第二节', 'UNIT_SKELETON.layers[2].覆盖 记第二节');
  has(M.UNIT_SKELETON.layers[2].核心, '原子半径电离能电负性', 'UNIT_SKELETON.layers[2].核心');
  has(M.UNIT_SKELETON.caveat, '不按教材节次一一对应', 'UNIT_SKELETON.caveat 记不按节次对应');
  has(M.UNIT_SKELETON.caveat, '必修1 第四章', 'UNIT_SKELETON.caveat 记与必修1 第四章对比');
  has(M.UNIT_SKELETON.caveat, '不同名不同义', 'UNIT_SKELETON.caveat 记不同名不同义');

  obj(M.CONCEPT_MAP, 'CONCEPT_MAP 是对象');
  eq(keysOf(M.CONCEPT_MAP), '对象,第一节,第二节,主线,caveat', 'CONCEPT_MAP 键序列');
  has(M.CONCEPT_MAP.对象, '第一章 原子结构与性质', 'CONCEPT_MAP.对象');
  has(M.CONCEPT_MAP.第一节, '能层与能级', 'CONCEPT_MAP.第一节 记一');
  has(M.CONCEPT_MAP.第一节, '基态与激发态', 'CONCEPT_MAP.第一节 记二');
  has(M.CONCEPT_MAP.第一节, '构造原理与电子排布式', 'CONCEPT_MAP.第一节 记三');
  has(M.CONCEPT_MAP.第一节, '电子云与原子轨道', 'CONCEPT_MAP.第一节 记四');
  has(M.CONCEPT_MAP.第一节, '泡利原理、洪特规则、能量最低原理', 'CONCEPT_MAP.第一节 记五');
  has(M.CONCEPT_MAP.第一节, '练习与应用 10 题', 'CONCEPT_MAP.第一节 记练习 10 题');
  has(M.CONCEPT_MAP.第二节, '元素周期律、元素周期系和元素周期表', 'CONCEPT_MAP.第二节 记周期表小标题');
  has(M.CONCEPT_MAP.第二节, '原子半径', 'CONCEPT_MAP.第二节 记原子半径');
  has(M.CONCEPT_MAP.第二节, '电负性', 'CONCEPT_MAP.第二节 记电负性');
  has(M.CONCEPT_MAP.第二节, '练习与应用 13 题', 'CONCEPT_MAP.第二节 记练习 13 题');
  has(M.CONCEPT_MAP.主线, '由内到外', 'CONCEPT_MAP.主线 记由内到外');
  has(M.CONCEPT_MAP.主线, '能层能级', 'CONCEPT_MAP.主线 记能层能级');
  has(M.CONCEPT_MAP.主线, '周期律', 'CONCEPT_MAP.主线 记周期律');
  has(M.CONCEPT_MAP.caveat, '只有两节', 'CONCEPT_MAP.caveat 记只有两节');
  has(M.CONCEPT_MAP.caveat, '三分之二', 'CONCEPT_MAP.caveat 记信息量占比');
}

/* ===== 2. 能级层五常量 ===== */
{
  obj(M.ENERGY_SHELL, 'ENERGY_SHELL 是对象');
  eq(keysOf(M.ENERGY_SHELL), '对象,定义,能层符号,能层顺序,能层容量,能级数规律,能级符号规律,能级容量规律,能级能量顺序,脚注,思考与讨论,caveat', 'ENERGY_SHELL 键序列');
  eq(M.ENERGY_SHELL.对象, '能层与能级', 'ENERGY_SHELL.对象');
  has(M.ENERGY_SHELL.定义, '核外电子按能量不同分成能层', 'ENERGY_SHELL.定义 记能层');
  has(M.ENERGY_SHELL.定义, '还被分成不同能级', 'ENERGY_SHELL.定义 记能级');
  has(M.ENERGY_SHELL.能层符号, 'K、L、M、N、O、P、Q', 'ENERGY_SHELL.能层符号 记七符号');
  has(M.ENERGY_SHELL.能层顺序, 'E(K)<E(L)<E(M)<E(N)<E(O)<E(P)<E(Q)', 'ENERGY_SHELL.能层顺序 记能量序');
  has(M.ENERGY_SHELL.能层顺序, '能层越高，电子的能量越高', 'ENERGY_SHELL.能层顺序 记越高越强');
  has(M.ENERGY_SHELL.能层容量, '数据列全部丢失', 'ENERGY_SHELL.能层容量 记数据丢失');
  has(M.ENERGY_SHELL.能层容量, '此处不补', 'ENERGY_SHELL.能层容量 记不补');
  has(M.ENERGY_SHELL.能级数规律, '能级数等于该能层序数', 'ENERGY_SHELL.能级数规律 记等于序数');
  has(M.ENERGY_SHELL.能级数规律, '第一能层只有 1 个能级(1s)', 'ENERGY_SHELL.能级数规律 记第一能层');
  has(M.ENERGY_SHELL.能级数规律, '第三能层有 3 个能级(3s、3p 和 3d)', 'ENERGY_SHELL.能级数规律 记第三能层');
  has(M.ENERGY_SHELL.能级符号规律, 's、p、d、f', 'ENERGY_SHELL.能级符号规律 记符号序');
  has(M.ENERGY_SHELL.能级符号规律, '字母前的数字是它们所处的能层序数', 'ENERGY_SHELL.能级符号规律 记数字含义');
  has(M.ENERGY_SHELL.能级容量规律, '奇数序列 1,3,5,7', 'ENERGY_SHELL.能级容量规律 记奇数序列');
  has(M.ENERGY_SHELL.能级容量规律, '的 2 倍', 'ENERGY_SHELL.能级容量规律 记 2 倍');
  has(M.ENERGY_SHELL.能级能量顺序, 'E(ns) < E(np) < E(nd) < E(nf)', 'ENERGY_SHELL.能级能量顺序 记同层能级序');
  has(M.ENERGY_SHELL.脚注, '高于 f 的能级不用符号表示', 'ENERGY_SHELL.脚注');
  has(M.ENERGY_SHELL.思考与讨论, '能级数与能层序数', 'ENERGY_SHELL.思考与讨论 记第 1 问');
  has(M.ENERGY_SHELL.思考与讨论, '第五能层最多可容纳多少个电子', 'ENERGY_SHELL.思考与讨论 记第 3 问');
  has(M.ENERGY_SHELL.caveat, '两张容量表均残缺', 'ENERGY_SHELL.caveat 记两表残缺');
  has(M.ENERGY_SHELL.caveat, '不得凭记忆补', 'ENERGY_SHELL.caveat 记不得凭记忆补');

  obj(M.GROUND_EXCITED, 'GROUND_EXCITED 是对象');
  eq(keysOf(M.GROUND_EXCITED), '对象,基态,激发态,跃迁释放,光,日常现象,图注,caveat', 'GROUND_EXCITED 键序列');
  eq(M.GROUND_EXCITED.对象, '基态与激发态', 'GROUND_EXCITED.对象');
  has(M.GROUND_EXCITED.基态, '处于最低能量状态的原子叫做基态原子', 'GROUND_EXCITED.基态');
  has(M.GROUND_EXCITED.激发态, '吸收能量', 'GROUND_EXCITED.激发态 记吸收能量');
  has(M.GROUND_EXCITED.激发态, '跃迁到较高能级', 'GROUND_EXCITED.激发态 记跃迁');
  has(M.GROUND_EXCITED.跃迁释放, '将释放能量', 'GROUND_EXCITED.跃迁释放');
  has(M.GROUND_EXCITED.光, '光（辐射）', 'GROUND_EXCITED.光 记辐射');
  has(M.GROUND_EXCITED.日常现象, '焰火', 'GROUND_EXCITED.日常现象 记焰火');
  has(M.GROUND_EXCITED.日常现象, '霓虹灯光', 'GROUND_EXCITED.日常现象 记霓虹灯');
  has(M.GROUND_EXCITED.日常现象, 'LED 灯光', 'GROUND_EXCITED.日常现象 记 LED');
  has(M.GROUND_EXCITED.图注, '图 1-3', 'GROUND_EXCITED.图注');
  has(M.GROUND_EXCITED.caveat, '原图未保留', 'GROUND_EXCITED.caveat 记原图未保留');
  has(M.GROUND_EXCITED.caveat, 'spectrum', 'GROUND_EXCITED.caveat 记英文位置');

  obj(M.ATOMIC_SPECTRUM, 'ATOMIC_SPECTRUM 是对象');
  eq(keysOf(M.ATOMIC_SPECTRUM), '对象,定义,历史元素,氦的发现,光谱分析,英文,图注,caveat', 'ATOMIC_SPECTRUM 键序列');
  eq(M.ATOMIC_SPECTRUM.对象, '原子光谱与光谱分析', 'ATOMIC_SPECTRUM.对象');
  has(M.ATOMIC_SPECTRUM.定义, '吸收光谱或发射光谱', 'ATOMIC_SPECTRUM.定义 记两类光谱');
  has(M.ATOMIC_SPECTRUM.定义, '总称原子光谱', 'ATOMIC_SPECTRUM.定义 记总称');
  has(M.ATOMIC_SPECTRUM.历史元素, '铯（1860 年）', 'ATOMIC_SPECTRUM.历史元素 记铯');
  has(M.ATOMIC_SPECTRUM.历史元素, '铷（1861 年）', 'ATOMIC_SPECTRUM.历史元素 记铷');
  has(M.ATOMIC_SPECTRUM.历史元素, '蓝光和红光', 'ATOMIC_SPECTRUM.历史元素 记特征光');
  has(M.ATOMIC_SPECTRUM.氦的发现, '太阳元素', 'ATOMIC_SPECTRUM.氦的发现 记太阳元素');
  has(M.ATOMIC_SPECTRUM.氦的发现, '1868 年', 'ATOMIC_SPECTRUM.氦的发现 记年份');
  has(M.ATOMIC_SPECTRUM.光谱分析, '特征谱线来鉴定元素', 'ATOMIC_SPECTRUM.光谱分析');
  has(M.ATOMIC_SPECTRUM.英文, 'spectrum analysis', 'ATOMIC_SPECTRUM.英文');
  has(M.ATOMIC_SPECTRUM.图注, 'Li、He、Hg', 'ATOMIC_SPECTRUM.图注 记三元素');
  has(M.ATOMIC_SPECTRUM.caveat, '未被乱码影响', 'ATOMIC_SPECTRUM.caveat');

  obj(M.AUFBAU, 'AUFBAU 是对象');
  eq(keysOf(M.AUFBAU), '对象,英文,定义,示意图,构建,氢到碳,右上角数字,写法规定,能级交错,经验性,思维模型,不符合例,理想化,思考与讨论,caveat', 'AUFBAU 键序列');
  eq(M.AUFBAU.对象, '构造原理与电子排布式', 'AUFBAU.对象');
  has(M.AUFBAU.英文, 'aufbau principle', 'AUFBAU.英文 记构造原理英文');
  has(M.AUFBAU.英文, 'electronic configuration', 'AUFBAU.英文 记电子排布英文');
  has(M.AUFBAU.定义, '以光谱学事实为基础', 'AUFBAU.定义 记光谱学事实');
  has(M.AUFBAU.定义, '新增电子填入能级的顺序', 'AUFBAU.定义 记填入顺序');
  has(M.AUFBAU.示意图, '图 1-5', 'AUFBAU.示意图 记图号');
  has(M.AUFBAU.示意图, '小圆圈表示一个能级', 'AUFBAU.示意图 记小圆圈');
  has(M.AUFBAU.构建, '核电荷数每递增一个', 'AUFBAU.构建 记递增');
  has(M.AUFBAU.氢到碳, '1s²2s²2p²', 'AUFBAU.氢到碳 记碳');
  has(M.AUFBAU.右上角数字, '右上角的数字表示该能级的电子数', 'AUFBAU.右上角数字');
  has(M.AUFBAU.写法规定, '能层低的能级要写在左边', 'AUFBAU.写法规定 记低能级在左');
  has(M.AUFBAU.写法规定, '3d¹4s²', 'AUFBAU.写法规定 记钪排布');
  has(M.AUFBAU.写法规定, '不应写成 4s²3d¹', 'AUFBAU.写法规定 记错误写法');
  has(M.AUFBAU.能级交错, '3p → 4s → 3d', 'AUFBAU.能级交错 记填充顺序');
  has(M.AUFBAU.能级交错, '而不是按 3p → 3d → 4s', 'AUFBAU.能级交错 记对比');
  has(M.AUFBAU.经验性, '钾和钙的光谱', 'AUFBAU.经验性 记钾钙光谱');
  has(M.AUFBAU.经验性, '是经验的', 'AUFBAU.经验性 记经验');
  has(M.AUFBAU.思维模型, '假想过程', 'AUFBAU.思维模型 记假想过程');
  has(M.AUFBAU.不符合例, '3d⁵4s¹', 'AUFBAU.不符合例 记铬');
  has(M.AUFBAU.不符合例, '3d¹⁰4s¹', 'AUFBAU.不符合例 记铜');
  has(M.AUFBAU.不符合例, '理想化了', 'AUFBAU.不符合例 记理想化');
  has(M.AUFBAU.理想化, '理想气体', 'AUFBAU.理想化 记理想气体');
  has(M.AUFBAU.理想化, '建立模型所必需的', 'AUFBAU.理想化 记建模必需');
  has(M.AUFBAU.思考与讨论, '[Ne]3s¹', 'AUFBAU.思考与讨论 记钠简化式');
  has(M.AUFBAU.思考与讨论, '价电子层', 'AUFBAU.思考与讨论 记价电子层');
  has(M.AUFBAU.思考与讨论, '[Ar]3d⁶4s²', 'AUFBAU.思考与讨论 记 Fe 简化式');
  has(M.AUFBAU.caveat, '图 1-5 构造原理示意图全部图形丢失', 'AUFBAU.caveat 记图丢失');
  has(M.AUFBAU.caveat, '表 1-1', 'AUFBAU.caveat 记表 1-1 错行');
  has(M.AUFBAU.caveat, 'OCR 吞掉', 'AUFBAU.caveat 记 Og 缺失');

  obj(M.DISCRETE_LINES, 'DISCRETE_LINES 是对象');
  eq(keysOf(M.DISCRETE_LINES), '对象,夫琅禾费,本生与基尔霍夫,玻尔,洪特,图注,caveat', 'DISCRETE_LINES 键序列');
  eq(M.DISCRETE_LINES.对象, '科学史话 离散的谱线', 'DISCRETE_LINES.对象');
  has(M.DISCRETE_LINES.夫琅禾费, '1814 年', 'DISCRETE_LINES.夫琅禾费 记年份');
  has(M.DISCRETE_LINES.夫琅禾费, '分光镜', 'DISCRETE_LINES.夫琅禾费 记分光镜');
  has(M.DISCRETE_LINES.夫琅禾费, '570 多条黑线', 'DISCRETE_LINES.夫琅禾费 记 570 条');
  has(M.DISCRETE_LINES.本生与基尔霍夫, '1859 年', 'DISCRETE_LINES.本生与基尔霍夫 记年份');
  has(M.DISCRETE_LINES.本生与基尔霍夫, '光谱仪', 'DISCRETE_LINES.本生与基尔霍夫 记光谱仪');
  has(M.DISCRETE_LINES.本生与基尔霍夫, '钠双线', 'DISCRETE_LINES.本生与基尔霍夫 记钠双线');
  has(M.DISCRETE_LINES.玻尔, '1913 年', 'DISCRETE_LINES.玻尔 记年份');
  has(M.DISCRETE_LINES.玻尔, '量子化', 'DISCRETE_LINES.玻尔 记量子化');
  has(M.DISCRETE_LINES.玻尔, '定态', 'DISCRETE_LINES.玻尔 记定态');
  has(M.DISCRETE_LINES.洪特, '1925 年', 'DISCRETE_LINES.洪特 记年份');
  has(M.DISCRETE_LINES.洪特, '为构造原理的确立奠定了基础', 'DISCRETE_LINES.洪特 记奠定基础');
  has(M.DISCRETE_LINES.图注, '夫琅禾费线', 'DISCRETE_LINES.图注');
  has(M.DISCRETE_LINES.caveat, '双栏排版', 'DISCRETE_LINES.caveat 记双栏');
  has(M.DISCRETE_LINES.caveat, '波长/nm', 'DISCRETE_LINES.caveat 记刻度碎片');
}

/* ===== 3. 轨道层八常量 ===== */
{
  obj(M.ELECTRON_CLOUD, 'ELECTRON_CLOUD 是对象');
  eq(keysOf(M.ELECTRON_CLOUD), '对象,英文,量子力学前提,概率密度,小点含义,电子云定义,轮廓图,绘制标准,s电子云,弥散,p电子云,图注,caveat', 'ELECTRON_CLOUD 键序列');
  eq(M.ELECTRON_CLOUD.对象, '电子云与电子云轮廓图', 'ELECTRON_CLOUD.对象');
  has(M.ELECTRON_CLOUD.英文, 'probability density', 'ELECTRON_CLOUD.英文 记概率密度');
  has(M.ELECTRON_CLOUD.英文, 'electron cloud', 'ELECTRON_CLOUD.英文 记电子云');
  has(M.ELECTRON_CLOUD.量子力学前提, '1913 年', 'ELECTRON_CLOUD.量子力学前提 记玻尔模型年份');
  has(M.ELECTRON_CLOUD.量子力学前提, '1926 年', 'ELECTRON_CLOUD.量子力学前提 记被推翻年份');
  has(M.ELECTRON_CLOUD.量子力学前提, '被量子力学推翻', 'ELECTRON_CLOUD.量子力学前提 记推翻');
  has(M.ELECTRON_CLOUD.概率密度, '用 P 表示电子在某处出现的概率', 'ELECTRON_CLOUD.概率密度 记 P');
  has(M.ELECTRON_CLOUD.概率密度, 'V 表示该处的体积', 'ELECTRON_CLOUD.概率密度 记 V');
  has(M.ELECTRON_CLOUD.概率密度, '概率密度用 ρ 表示', 'ELECTRON_CLOUD.概率密度 记 ρ');
  has(M.ELECTRON_CLOUD.小点含义, '不是电子本身', 'ELECTRON_CLOUD.小点含义 记非电子');
  has(M.ELECTRON_CLOUD.小点含义, '小点越密，表明概率密度越大', 'ELECTRON_CLOUD.小点含义 记疏密');
  has(M.ELECTRON_CLOUD.电子云定义, '像一片云雾', 'ELECTRON_CLOUD.电子云定义 记云雾');
  has(M.ELECTRON_CLOUD.电子云定义, '形象化描述', 'ELECTRON_CLOUD.电子云定义 记形象化描述');
  has(M.ELECTRON_CLOUD.轮廓图, '电子云图很难绘制', 'ELECTRON_CLOUD.轮廓图 记难绘制');
  has(M.ELECTRON_CLOUD.轮廓图, '简便描述', 'ELECTRON_CLOUD.轮廓图 记简便描述');
  has(M.ELECTRON_CLOUD.绘制标准, 'P = 90%', 'ELECTRON_CLOUD.绘制标准 记 90%');
  has(M.ELECTRON_CLOUD.s电子云, '都是一个球形', 'ELECTRON_CLOUD.s电子云 记球形');
  has(M.ELECTRON_CLOUD.s电子云, '球的半径不同', 'ELECTRON_CLOUD.s电子云 记半径不同');
  has(M.ELECTRON_CLOUD.弥散, 's 电子云半径越大', 'ELECTRON_CLOUD.弥散 记半径越大');
  has(M.ELECTRON_CLOUD.弥散, '宇宙飞船', 'ELECTRON_CLOUD.弥散 记宇宙飞船类比');
  has(M.ELECTRON_CLOUD.弥散, '更弥散', 'ELECTRON_CLOUD.弥散 记更弥散');
  has(M.ELECTRON_CLOUD.p电子云, '哑铃状', 'ELECTRON_CLOUD.p电子云 记哑铃状');
  has(M.ELECTRON_CLOUD.p电子云, '3 个相互垂直的电子云', 'ELECTRON_CLOUD.p电子云 记三个垂直');
  has(M.ELECTRON_CLOUD.p电子云, 'px、py 和 pz', 'ELECTRON_CLOUD.p电子云 记三取向');
  has(M.ELECTRON_CLOUD.图注, '图 1-7', 'ELECTRON_CLOUD.图注 记图 1-7');
  has(M.ELECTRON_CLOUD.图注, '图 1-11', 'ELECTRON_CLOUD.图注 记图 1-11');
  has(M.ELECTRON_CLOUD.caveat, '5 幅图原图全未保留', 'ELECTRON_CLOUD.caveat 记五图丢失');
  has(M.ELECTRON_CLOUD.caveat, '分数线与分子分母全丢', 'ELECTRON_CLOUD.caveat 记分式丢失');

  obj(M.ATOMIC_ORBITAL, 'ATOMIC_ORBITAL 是对象');
  eq(keysOf(M.ATOMIC_ORBITAL), '对象,定义,表示法,表1_2,脚注,caveat', 'ATOMIC_ORBITAL 键序列');
  eq(M.ATOMIC_ORBITAL.对象, '原子轨道', 'ATOMIC_ORBITAL.对象');
  has(M.ATOMIC_ORBITAL.定义, '一个空间运动状态称为一个原子轨道', 'ATOMIC_ORBITAL.定义');
  has(M.ATOMIC_ORBITAL.表示法, '电子云轮廓图的形状和取向', 'ATOMIC_ORBITAL.表示法 记轮廓图');
  has(M.ATOMIC_ORBITAL.表1_2, '2px、2py、2pz', 'ATOMIC_ORBITAL.表1_2 记 2p');
  has(M.ATOMIC_ORBITAL.表1_2, '4f', 'ATOMIC_ORBITAL.表1_2 记 4f');
  has(M.ATOMIC_ORBITAL.脚注, 'd 轨道和 f 轨道', 'ATOMIC_ORBITAL.脚注 记 d 与 f');
  has(M.ATOMIC_ORBITAL.脚注, '本书不作要求而从略', 'ATOMIC_ORBITAL.脚注 记从略');
  has(M.ATOMIC_ORBITAL.caveat, '表 1-2 错行严重', 'ATOMIC_ORBITAL.caveat 记错行');
  has(M.ATOMIC_ORBITAL.caveat, '1、1、3、1、3、5、1、3、5、7', 'ATOMIC_ORBITAL.caveat 记轨道数序列');

  obj(M.PAULI, 'PAULI 是对象');
  eq(keysOf(M.PAULI), '对象,英文,回顾,轨道数对应,自旋,原理,图注,caveat', 'PAULI 键序列');
  eq(M.PAULI.对象, '泡利原理（泡利不相容原理）', 'PAULI.对象');
  has(M.PAULI.英文, 'Pauli exclusion principle', 'PAULI.英文');
  has(M.PAULI.回顾, '2×1、2×3、2×5、2×7', 'PAULI.回顾 记容量序列');
  has(M.PAULI.轨道数对应, '1、3、5、7', 'PAULI.轨道数对应 记轨道数');
  has(M.PAULI.轨道数对应, '每个轨道里最多只能容纳 2 个电子', 'PAULI.轨道数对应 记每轨 2 电子');
  has(M.PAULI.轨道数对应, '空间运动状态是相同的', 'PAULI.轨道数对应 记空间运动状态');
  has(M.PAULI.自旋, '两个荷兰年轻人', 'PAULI.自旋 记荷兰年轻人');
  has(M.PAULI.自旋, '顺时针和逆时针两种取向', 'PAULI.自旋 记两取向');
  has(M.PAULI.自旋, '内在属性', 'PAULI.自旋 记内在属性');
  has(M.PAULI.原理, '最多只能容纳 2 个电子', 'PAULI.原理 记最多 2 个');
  has(M.PAULI.原理, '它们的自旋相反', 'PAULI.原理 记自旋相反');
  has(M.PAULI.图注, '图 1-12', 'PAULI.图注');
  has(M.PAULI.caveat, '未具名', 'PAULI.caveat 记未具名');
  has(M.PAULI.caveat, '不补人名', 'PAULI.caveat 记不补人名');

  obj(M.SPIN_CARD, 'SPIN_CARD 是对象');
  eq(keysOf(M.SPIN_CARD), '对象,解决,三问,反证,应用,caveat', 'SPIN_CARD 键序列');
  eq(M.SPIN_CARD.对象, '资料卡片 电子自旋', 'SPIN_CARD.对象');
  has(M.SPIN_CARD.解决, '一系列困惑', 'SPIN_CARD.解决 记困惑');
  has(M.SPIN_CARD.三问, '碱金属原子光谱为什么会在光谱里呈现双线', 'SPIN_CARD.三问 记双线');
  has(M.SPIN_CARD.三问, '非匀强磁场', 'SPIN_CARD.三问 记磁场');
  has(M.SPIN_CARD.三问, '为什么一个原子轨道里能容纳两个电子', 'SPIN_CARD.三问 记两电子');
  has(M.SPIN_CARD.反证, '没有泡利原理', 'SPIN_CARD.反证 记泡利');
  has(M.SPIN_CARD.反证, '构造原理也无法建立', 'SPIN_CARD.反证 记构造原理');
  has(M.SPIN_CARD.应用, '磁性本质', 'SPIN_CARD.应用 记磁性');
  has(M.SPIN_CARD.应用, 'ESR', 'SPIN_CARD.应用 记 ESR');
  has(M.SPIN_CARD.caveat, '双栏排版', 'SPIN_CARD.caveat 记双栏');

  obj(M.ORBITAL_DIAGRAM, 'ORBITAL_DIAGRAM 是对象');
  eq(keysOf(M.ORBITAL_DIAGRAM), '对象,别称,定义,举例,符号约定,自旋平行,标记,caveat', 'ORBITAL_DIAGRAM 键序列');
  eq(M.ORBITAL_DIAGRAM.对象, '电子排布的轨道表示式', 'ORBITAL_DIAGRAM.对象');
  has(M.ORBITAL_DIAGRAM.别称, '又称电子排布图', 'ORBITAL_DIAGRAM.别称');
  has(M.ORBITAL_DIAGRAM.定义, '表述电子排布的一种图式', 'ORBITAL_DIAGRAM.定义');
  has(M.ORBITAL_DIAGRAM.举例, '1s 上一个 ↑', 'ORBITAL_DIAGRAM.举例 记氢');
  has(M.ORBITAL_DIAGRAM.举例, '2p 上 ↑ ↑ ↑', 'ORBITAL_DIAGRAM.举例 记氧');
  has(M.ORBITAL_DIAGRAM.符号约定, '用方框（也可用圆圈）表示原子轨道', 'ORBITAL_DIAGRAM.符号约定 记方框');
  has(M.ORBITAL_DIAGRAM.符号约定, '简并轨道', 'ORBITAL_DIAGRAM.符号约定 记简并');
  has(M.ORBITAL_DIAGRAM.符号约定, '称电子对', 'ORBITAL_DIAGRAM.符号约定 记电子对');
  has(M.ORBITAL_DIAGRAM.符号约定, '未成对电子', 'ORBITAL_DIAGRAM.符号约定 记未成对');
  has(M.ORBITAL_DIAGRAM.自旋平行, '箭头同向的单电子', 'ORBITAL_DIAGRAM.自旋平行 记同向');
  has(M.ORBITAL_DIAGRAM.自旋平行, '2 个自旋平行的 2p 电子', 'ORBITAL_DIAGRAM.自旋平行 记氧');
  has(M.ORBITAL_DIAGRAM.标记, '方框下方或上方标记能级符号', 'ORBITAL_DIAGRAM.标记 记能级符号');
  has(M.ORBITAL_DIAGRAM.caveat, '箭头与方框、能级符号分离', 'ORBITAL_DIAGRAM.caveat 记分离');

  obj(M.HUND_RULE, 'HUND_RULE 是对象');
  eq(keysOf(M.HUND_RULE), '对象,英文,来源,内容,举例,适用范围,不适用,思考与讨论,图注,caveat', 'HUND_RULE 键序列');
  eq(M.HUND_RULE.对象, '洪特规则', 'HUND_RULE.对象');
  has(M.HUND_RULE.英文, 'Hund rule', 'HUND_RULE.英文');
  has(M.HUND_RULE.来源, '1925 年', 'HUND_RULE.来源 记年份');
  has(M.HUND_RULE.来源, '三条经验规则', 'HUND_RULE.来源 记三条');
  has(M.HUND_RULE.来源, '归并简化成一条', 'HUND_RULE.来源 记归并');
  has(M.HUND_RULE.内容, '先单独分占', 'HUND_RULE.内容 记分占');
  has(M.HUND_RULE.内容, '自旋平行', 'HUND_RULE.内容 记自旋平行');
  has(M.HUND_RULE.举例, '不区分 3 个 2p 轨道', 'HUND_RULE.举例 记不区分');
  has(M.HUND_RULE.适用范围, '也适用于基态离子', 'HUND_RULE.适用范围 记基态离子');
  has(M.HUND_RULE.不适用, '并不适用于电子填入能量不同的轨道', 'HUND_RULE.不适用');
  has(M.HUND_RULE.思考与讨论, '硼的基态原子', 'HUND_RULE.思考与讨论 记硼');
  has(M.HUND_RULE.思考与讨论, '氧的基态原子', 'HUND_RULE.思考与讨论 记氧');
  has(M.HUND_RULE.图注, '图 1-13', 'HUND_RULE.图注');
  has(M.HUND_RULE.caveat, '选项轨道图全丢', 'HUND_RULE.caveat 记选项图丢');

  obj(M.LOWEST_ENERGY, 'LOWEST_ENERGY 是对象');
  eq(keysOf(M.LOWEST_ENERGY), '对象,引入,定义,三因素,主族与副族,总结,思考与讨论,caveat', 'LOWEST_ENERGY 键序列');
  eq(M.LOWEST_ENERGY.对象, '能量最低原理', 'LOWEST_ENERGY.对象');
  has(M.LOWEST_ENERGY.引入, '基态是能量最低的状态', 'LOWEST_ENERGY.引入');
  has(M.LOWEST_ENERGY.定义, '尽可能地占据能量最低的原子轨道', 'LOWEST_ENERGY.定义 记占据');
  has(M.LOWEST_ENERGY.定义, '整个原子的能量最低', 'LOWEST_ENERGY.定义 记整体最低');
  has(M.LOWEST_ENERGY.三因素, '核电荷数、电子数和电子状态', 'LOWEST_ENERGY.三因素');
  has(M.LOWEST_ENERGY.主族与副族, '主族元素', 'LOWEST_ENERGY.主族与副族 记主族');
  has(M.LOWEST_ENERGY.主族与副族, '副族元素', 'LOWEST_ENERGY.主族与副族 记副族');
  has(M.LOWEST_ENERGY.主族与副族, '电子排斥能', 'LOWEST_ENERGY.主族与副族 记排斥能');
  has(M.LOWEST_ENERGY.总结, '遵循泡利原理、洪特规则和能量最低原理', 'LOWEST_ENERGY.总结');
  has(M.LOWEST_ENERGY.思考与讨论, '1s² 而不是 1s¹2s¹', 'LOWEST_ENERGY.思考与讨论 记氦');
  has(M.LOWEST_ENERGY.思考与讨论, '而不是 4s³', 'LOWEST_ENERGY.思考与讨论 记 Sc');
  has(M.LOWEST_ENERGY.caveat, '原文照录', 'LOWEST_ENERGY.caveat 记原文照录');

  obj(M.SECTION1_EXERCISES, 'SECTION1_EXERCISES 是对象');
  eq(keysOf(M.SECTION1_EXERCISES), '对象,items,caveat', 'SECTION1_EXERCISES 键序列');
  eq(M.SECTION1_EXERCISES.对象, '第一节 练习与应用', 'SECTION1_EXERCISES.对象');
  arr(M.SECTION1_EXERCISES.items, 'SECTION1_EXERCISES.items 是非空数组');
  eq(M.SECTION1_EXERCISES.items.length, 10, 'SECTION1_EXERCISES.items 共 10 题');
  has(M.SECTION1_EXERCISES.items[0], '不包含 p 能级', 'SECTION1_EXERCISES 第 1 题');
  has(M.SECTION1_EXERCISES.items[1], '能级符号正确', 'SECTION1_EXERCISES 第 2 题');
  has(M.SECTION1_EXERCISES.items[2], '轨道数为 3', 'SECTION1_EXERCISES 第 3 题');
  has(M.SECTION1_EXERCISES.items[5], '哑铃形', 'SECTION1_EXERCISES 第 6 题');
  has(M.SECTION1_EXERCISES.items[6], '填充在 6 个轨道中', 'SECTION1_EXERCISES 第 7 题');
  has(M.SECTION1_EXERCISES.items[7], '基态钾原子', 'SECTION1_EXERCISES 第 8 题');
  has(M.SECTION1_EXERCISES.items[8], '简化电子排布式', 'SECTION1_EXERCISES 第 9 题');
  has(M.SECTION1_EXERCISES.items[9], '36 号以前', 'SECTION1_EXERCISES 第 10 题');
  has(M.SECTION1_EXERCISES.caveat, '破损最重', 'SECTION1_EXERCISES.caveat 记破损最重');
  has(M.SECTION1_EXERCISES.caveat, '第 10 题第 (2) 问', 'SECTION1_EXERCISES.caveat 记第 10 题');
}

/* ===== 4. 性质层十常量 ===== */
{
  obj(M.PERIODIC_LAW_HISTORY, 'PERIODIC_LAW_HISTORY 是对象');
  eq(keysOf(M.PERIODIC_LAW_HISTORY), '对象,英文,门捷列夫,莫塞莱,现行表述,周期系,周期表,caveat', 'PERIODIC_LAW_HISTORY 键序列');
  eq(M.PERIODIC_LAW_HISTORY.对象, '元素周期律、元素周期系与元素周期表', 'PERIODIC_LAW_HISTORY.对象');
  has(M.PERIODIC_LAW_HISTORY.英文, 'periodic system of elements', 'PERIODIC_LAW_HISTORY.英文 记周期系');
  has(M.PERIODIC_LAW_HISTORY.英文, 'periodic table of elements', 'PERIODIC_LAW_HISTORY.英文 记周期表');
  has(M.PERIODIC_LAW_HISTORY.门捷列夫, '1869 年', 'PERIODIC_LAW_HISTORY.门捷列夫 记年份');
  has(M.PERIODIC_LAW_HISTORY.门捷列夫, '相对原子质量从小到大', 'PERIODIC_LAW_HISTORY.门捷列夫 记相对原子质量');
  has(M.PERIODIC_LAW_HISTORY.门捷列夫, '元素周期律', 'PERIODIC_LAW_HISTORY.门捷列夫 记周期律');
  has(M.PERIODIC_LAW_HISTORY.莫塞莱, '1913 年', 'PERIODIC_LAW_HISTORY.莫塞莱 记年份');
  has(M.PERIODIC_LAW_HISTORY.莫塞莱, '原子序数即原子核电荷数', 'PERIODIC_LAW_HISTORY.莫塞莱 记核电荷数');
  has(M.PERIODIC_LAW_HISTORY.现行表述, '核电荷数递增发生周期性递变', 'PERIODIC_LAW_HISTORY.现行表述');
  has(M.PERIODIC_LAW_HISTORY.周期系, '按其原子核电荷数递增排列的序列', 'PERIODIC_LAW_HISTORY.周期系');
  has(M.PERIODIC_LAW_HISTORY.周期表, '元素周期系只有一个', 'PERIODIC_LAW_HISTORY.周期表 记唯一');
  has(M.PERIODIC_LAW_HISTORY.周期表, '元素周期表多种多样', 'PERIODIC_LAW_HISTORY.周期表 记多样');
  has(M.PERIODIC_LAW_HISTORY.caveat, '英文术语块与正文连排', 'PERIODIC_LAW_HISTORY.caveat');

  obj(M.PERIODIC_TABLES_HISTORY, 'PERIODIC_TABLES_HISTORY 是对象');
  eq(keysOf(M.PERIODIC_TABLES_HISTORY), '对象,门捷列夫表,维尔纳表,玻尔表,现今对比,caveat', 'PERIODIC_TABLES_HISTORY 键序列');
  eq(M.PERIODIC_TABLES_HISTORY.对象, '科学史话 三张有重要历史意义的周期表', 'PERIODIC_TABLES_HISTORY.对象');
  has(M.PERIODIC_TABLES_HISTORY.门捷列夫表, '1869 年', 'PERIODIC_TABLES_HISTORY.门捷列夫表 记年份');
  has(M.PERIODIC_TABLES_HISTORY.门捷列夫表, '短式周期表', 'PERIODIC_TABLES_HISTORY.门捷列夫表 记短式');
  has(M.PERIODIC_TABLES_HISTORY.门捷列夫表, '每个周期截成两截', 'PERIODIC_TABLES_HISTORY.门捷列夫表 记截成两截');
  has(M.PERIODIC_TABLES_HISTORY.门捷列夫表, '三素组', 'PERIODIC_TABLES_HISTORY.门捷列夫表 记三素组');
  has(M.PERIODIC_TABLES_HISTORY.维尔纳表, '1905 年', 'PERIODIC_TABLES_HISTORY.维尔纳表 记年份');
  has(M.PERIODIC_TABLES_HISTORY.维尔纳表, '配位化学鼻祖', 'PERIODIC_TABLES_HISTORY.维尔纳表 记鼻祖');
  has(M.PERIODIC_TABLES_HISTORY.维尔纳表, '特长式周期表', 'PERIODIC_TABLES_HISTORY.维尔纳表 记特长式');
  has(M.PERIODIC_TABLES_HISTORY.维尔纳表, '2、8、8、18、18', 'PERIODIC_TABLES_HISTORY.维尔纳表 记前五周期元素数');
  has(M.PERIODIC_TABLES_HISTORY.玻尔表, '1922 年', 'PERIODIC_TABLES_HISTORY.玻尔表 记年份');
  has(M.PERIODIC_TABLES_HISTORY.玻尔表, '汤姆孙周期表的改进版', 'PERIODIC_TABLES_HISTORY.玻尔表 记汤姆孙');
  has(M.PERIODIC_TABLES_HISTORY.玻尔表, '21~28、39~46', 'PERIODIC_TABLES_HISTORY.玻尔表 记方框范围');
  has(M.PERIODIC_TABLES_HISTORY.玻尔表, '4f 电子', 'PERIODIC_TABLES_HISTORY.玻尔表 记 4f');
  has(M.PERIODIC_TABLES_HISTORY.玻尔表, '价电子数相等', 'PERIODIC_TABLES_HISTORY.玻尔表 记价电子数');
  has(M.PERIODIC_TABLES_HISTORY.现今对比, 'Be、Mg 的位置', 'PERIODIC_TABLES_HISTORY.现今对比 记 Be Mg');
  has(M.PERIODIC_TABLES_HISTORY.caveat, '完全交错', 'PERIODIC_TABLES_HISTORY.caveat 记双栏交错');
  has(M.PERIODIC_TABLES_HISTORY.caveat, '三幅表格图全部丢失', 'PERIODIC_TABLES_HISTORY.caveat 记三表丢失');

  obj(M.PERIODIC_TABLE_STRUCTURE, 'PERIODIC_TABLE_STRUCTURE 是对象');
  eq(keysOf(M.PERIODIC_TABLE_STRUCTURE), '对象,能解释,第一周期,其余周期,填充序列,左侧对齐表,同族价层,两端族,长周期金属,思考与讨论,再探周期表,图注,caveat', 'PERIODIC_TABLE_STRUCTURE 键序列');
  eq(M.PERIODIC_TABLE_STRUCTURE.对象, '构造原理与元素周期表', 'PERIODIC_TABLE_STRUCTURE.对象');
  has(M.PERIODIC_TABLE_STRUCTURE.能解释, '每个周期的元素数', 'PERIODIC_TABLE_STRUCTURE.能解释');
  has(M.PERIODIC_TABLE_STRUCTURE.第一周期, '1s¹ 开始', 'PERIODIC_TABLE_STRUCTURE.第一周期 记开始');
  has(M.PERIODIC_TABLE_STRUCTURE.第一周期, '只有两种元素', 'PERIODIC_TABLE_STRUCTURE.第一周期 记两种');
  has(M.PERIODIC_TABLE_STRUCTURE.其余周期, '总是从 ns 能级开始', 'PERIODIC_TABLE_STRUCTURE.其余周期 记 ns');
  has(M.PERIODIC_TABLE_STRUCTURE.其余周期, '以 np 结束', 'PERIODIC_TABLE_STRUCTURE.其余周期 记 np');
  has(M.PERIODIC_TABLE_STRUCTURE.填充序列, '4s → 3d → 4p', 'PERIODIC_TABLE_STRUCTURE.填充序列 记交错');
  has(M.PERIODIC_TABLE_STRUCTURE.填充序列, '6s → 4f → 5d → 6p', 'PERIODIC_TABLE_STRUCTURE.填充序列 记第六周期');
  has(M.PERIODIC_TABLE_STRUCTURE.左侧对齐表, '图 1-17', 'PERIODIC_TABLE_STRUCTURE.左侧对齐表 记图号');
  has(M.PERIODIC_TABLE_STRUCTURE.左侧对齐表, '一周期一行', 'PERIODIC_TABLE_STRUCTURE.左侧对齐表 记一行');
  has(M.PERIODIC_TABLE_STRUCTURE.同族价层, '同族元素价层电子数相同', 'PERIODIC_TABLE_STRUCTURE.同族价层');
  has(M.PERIODIC_TABLE_STRUCTURE.两端族, 'ns¹', 'PERIODIC_TABLE_STRUCTURE.两端族 记碱金属');
  has(M.PERIODIC_TABLE_STRUCTURE.两端族, '除氦（1s²）外', 'PERIODIC_TABLE_STRUCTURE.两端族 记氦例外');
  has(M.PERIODIC_TABLE_STRUCTURE.两端族, 'ns²np⁶', 'PERIODIC_TABLE_STRUCTURE.两端族 记稀有气体');
  has(M.PERIODIC_TABLE_STRUCTURE.长周期金属, '全部是金属元素', 'PERIODIC_TABLE_STRUCTURE.长周期金属 记全金属');
  has(M.PERIODIC_TABLE_STRUCTURE.长周期金属, 'Pd 例外', 'PERIODIC_TABLE_STRUCTURE.长周期金属 记 Pd');
  has(M.PERIODIC_TABLE_STRUCTURE.思考与讨论, 'IUPAC', 'PERIODIC_TABLE_STRUCTURE.思考与讨论 记 IUPAC');
  has(M.PERIODIC_TABLE_STRUCTURE.再探周期表, '5 个区', 'PERIODIC_TABLE_STRUCTURE.再探周期表 记 5 区');
  has(M.PERIODIC_TABLE_STRUCTURE.再探周期表, '预言 119 号元素', 'PERIODIC_TABLE_STRUCTURE.再探周期表 记 119 号');
  has(M.PERIODIC_TABLE_STRUCTURE.再探周期表, '第八周期有多少种元素', 'PERIODIC_TABLE_STRUCTURE.再探周期表 记第八周期');
  has(M.PERIODIC_TABLE_STRUCTURE.图注, '图 1-19', 'PERIODIC_TABLE_STRUCTURE.图注 记图 1-19');
  has(M.PERIODIC_TABLE_STRUCTURE.caveat, '只剩「ss」两个字母', 'PERIODIC_TABLE_STRUCTURE.caveat 记 ss');

  obj(M.TABLE_REGIONS, 'TABLE_REGIONS 是对象');
  eq(keysOf(M.TABLE_REGIONS), '对象,五区,命名,ds区由来,半金属,待答问题,caveat', 'TABLE_REGIONS 键序列');
  eq(M.TABLE_REGIONS.对象, '元素周期表的分区', 'TABLE_REGIONS.对象');
  has(M.TABLE_REGIONS.五区, '划分成 5 个区', 'TABLE_REGIONS.五区');
  has(M.TABLE_REGIONS.命名, '最后填入电子的能级的符号', 'TABLE_REGIONS.命名');
  has(M.TABLE_REGIONS.ds区由来, '只有两列', 'TABLE_REGIONS.ds区由来 记两列');
  has(M.TABLE_REGIONS.ds区由来, '(n-1)d⁹ns²', 'TABLE_REGIONS.ds区由来 记应为');
  has(M.TABLE_REGIONS.ds区由来, '(n-1)d¹⁰ns¹', 'TABLE_REGIONS.ds区由来 记实际');
  has(M.TABLE_REGIONS.半金属, '分界线附近的元素', 'TABLE_REGIONS.半金属');
  has(M.TABLE_REGIONS.待答问题, 'd 区和 p 区分别有几个列', 'TABLE_REGIONS.待答问题 记列数');
  has(M.TABLE_REGIONS.caveat, '正文只提问不给答案', 'TABLE_REGIONS.caveat 记只提问');

  obj(M.DIAGONAL_RULE, 'DIAGONAL_RULE 是对象');
  eq(keysOf(M.DIAGONAL_RULE), '对象,定义,例,来源,思考与讨论,图注,caveat', 'DIAGONAL_RULE 键序列');
  eq(M.DIAGONAL_RULE.对象, '对角线规则', 'DIAGONAL_RULE.对象');
  has(M.DIAGONAL_RULE.定义, '右下方的主族元素', 'DIAGONAL_RULE.定义 记右下方');
  has(M.DIAGONAL_RULE.例, '锂和镁', 'DIAGONAL_RULE.例 记锂镁');
  has(M.DIAGONAL_RULE.例, '正常氧化物', 'DIAGONAL_RULE.例 记正常氧化物');
  has(M.DIAGONAL_RULE.例, '过氧化物', 'DIAGONAL_RULE.例 记过氧化物');
  has(M.DIAGONAL_RULE.来源, '经验规则', 'DIAGONAL_RULE.来源');
  has(M.DIAGONAL_RULE.思考与讨论, '铍和铝、硼和硅', 'DIAGONAL_RULE.思考与讨论 记三对');
  has(M.DIAGONAL_RULE.图注, '图 1-20', 'DIAGONAL_RULE.图注');
  has(M.DIAGONAL_RULE.caveat, '连线箭头全部丢失', 'DIAGONAL_RULE.caveat');

  obj(M.ATOMIC_RADIUS, 'ATOMIC_RADIUS 是对象');
  eq(keysOf(M.ATOMIC_RADIUS), '对象,两因素,能层数,核电荷数,综合,思考与讨论,图注,caveat', 'ATOMIC_RADIUS 键序列');
  eq(M.ATOMIC_RADIUS.对象, '原子半径的周期性变化', 'ATOMIC_RADIUS.对象');
  has(M.ATOMIC_RADIUS.两因素, '两个相反的因素', 'ATOMIC_RADIUS.两因素 记相反');
  has(M.ATOMIC_RADIUS.两因素, '电子的能层数', 'ATOMIC_RADIUS.两因素 记能层数');
  has(M.ATOMIC_RADIUS.两因素, '核电荷数', 'ATOMIC_RADIUS.两因素 记核电荷数');
  has(M.ATOMIC_RADIUS.能层数, '排斥作用', 'ATOMIC_RADIUS.能层数 记排斥');
  has(M.ATOMIC_RADIUS.能层数, '半径增大', 'ATOMIC_RADIUS.能层数 记增大');
  has(M.ATOMIC_RADIUS.核电荷数, '吸引作用', 'ATOMIC_RADIUS.核电荷数 记吸引');
  has(M.ATOMIC_RADIUS.核电荷数, '半径减小', 'ATOMIC_RADIUS.核电荷数 记减小');
  has(M.ATOMIC_RADIUS.综合, '周期性的递变', 'ATOMIC_RADIUS.综合');
  has(M.ATOMIC_RADIUS.思考与讨论, '同周期主族元素从左到右', 'ATOMIC_RADIUS.思考与讨论 记同周期');
  has(M.ATOMIC_RADIUS.思考与讨论, '同主族元素从上到下', 'ATOMIC_RADIUS.思考与讨论 记同主族');
  has(M.ATOMIC_RADIUS.图注, '图 1-21', 'ATOMIC_RADIUS.图注');
  has(M.ATOMIC_RADIUS.caveat, '半径柱状图全部丢失', 'ATOMIC_RADIUS.caveat 记柱状图丢');
  has(M.ATOMIC_RADIUS.caveat, '具体半径数值无法还原', 'ATOMIC_RADIUS.caveat 记数值无法还原');

  obj(M.IONIZATION_ENERGY, 'IONIZATION_ENERGY 是对象');
  eq(keysOf(M.IONIZATION_ENERGY), '对象,英文,定义,周期规律,同族规律,锯齿解释,逐级电离能,思考与讨论,图注,caveat', 'IONIZATION_ENERGY 键序列');
  eq(M.IONIZATION_ENERGY.对象, '电离能', 'IONIZATION_ENERGY.对象');
  has(M.IONIZATION_ENERGY.英文, 'ionization energy', 'IONIZATION_ENERGY.英文');
  has(M.IONIZATION_ENERGY.定义, '气态基态原子失去一个电子', 'IONIZATION_ENERGY.定义 记失去一个电子');
  has(M.IONIZATION_ENERGY.定义, '最低能量', 'IONIZATION_ENERGY.定义 记最低能量');
  has(M.IONIZATION_ENERGY.周期规律, '第一种元素', 'IONIZATION_ENERGY.周期规律 记第一种');
  has(M.IONIZATION_ENERGY.周期规律, '第一电离能最小', 'IONIZATION_ENERGY.周期规律 记最小');
  has(M.IONIZATION_ENERGY.周期规律, '第一电离能最大', 'IONIZATION_ENERGY.周期规律 记最大');
  has(M.IONIZATION_ENERGY.同族规律, '从上到下第一电离能变小', 'IONIZATION_ENERGY.同族规律');
  has(M.IONIZATION_ENERGY.锯齿解释, '锯齿状', 'IONIZATION_ENERGY.锯齿解释 记锯齿');
  has(M.IONIZATION_ENERGY.锯齿解释, 'np 能级的', 'IONIZATION_ENERGY.锯齿解释 记 np');
  has(M.IONIZATION_ENERGY.锯齿解释, '半充满的', 'IONIZATION_ENERGY.锯齿解释 记半充满');
  has(M.IONIZATION_ENERGY.逐级电离能, 'kJ·mol⁻¹', 'IONIZATION_ENERGY.逐级电离能 记单位');
  has(M.IONIZATION_ENERGY.逐级电离能, '此处不补', 'IONIZATION_ENERGY.逐级电离能 记不补');
  has(M.IONIZATION_ENERGY.思考与讨论, '碱金属的活泼性', 'IONIZATION_ENERGY.思考与讨论 记活泼性');
  has(M.IONIZATION_ENERGY.图注, '图 1-22', 'IONIZATION_ENERGY.图注');
  has(M.IONIZATION_ENERGY.caveat, '电离能曲线图全部丢失', 'IONIZATION_ENERGY.caveat 记曲线丢失');

  obj(M.ELECTRONEGATIVITY, 'ELECTRONEGATIVITY 是对象');
  eq(keysOf(M.ELECTRONEGATIVITY), '对象,英文,键合电子,定义,相对标准,规律,数据,判据,活动,图注,caveat', 'ELECTRONEGATIVITY 键序列');
  eq(M.ELECTRONEGATIVITY.对象, '电负性', 'ELECTRONEGATIVITY.对象');
  has(M.ELECTRONEGATIVITY.英文, 'electronegativity', 'ELECTRONEGATIVITY.英文');
  has(M.ELECTRONEGATIVITY.键合电子, '用于形成化学键的电子', 'ELECTRONEGATIVITY.键合电子');
  has(M.ELECTRONEGATIVITY.定义, '鲍林提出的', 'ELECTRONEGATIVITY.定义 记鲍林');
  has(M.ELECTRONEGATIVITY.定义, '对键合电子吸引力的大小', 'ELECTRONEGATIVITY.定义 记吸引力');
  has(M.ELECTRONEGATIVITY.相对标准, '氟的电负性为 4.0', 'ELECTRONEGATIVITY.相对标准 记氟');
  has(M.ELECTRONEGATIVITY.相对标准, '锂的电负性为 1.0', 'ELECTRONEGATIVITY.相对标准 记锂');
  has(M.ELECTRONEGATIVITY.规律, '同周期元素从左到右', 'ELECTRONEGATIVITY.规律 记同周期');
  has(M.ELECTRONEGATIVITY.规律, '同族元素从上到下', 'ELECTRONEGATIVITY.规律 记同族');
  has(M.ELECTRONEGATIVITY.数据, 'H 2.1', 'ELECTRONEGATIVITY.数据 记 H');
  has(M.ELECTRONEGATIVITY.数据, 'Si 1.8', 'ELECTRONEGATIVITY.数据 记 Si');
  has(M.ELECTRONEGATIVITY.数据, 'Cs 0.7', 'ELECTRONEGATIVITY.数据 记 Cs');
  has(M.ELECTRONEGATIVITY.判据, '一般小于 1.8', 'ELECTRONEGATIVITY.判据 记小于 1.8');
  has(M.ELECTRONEGATIVITY.判据, '一般大于 1.8', 'ELECTRONEGATIVITY.判据 记大于 1.8');
  has(M.ELECTRONEGATIVITY.判据, '类金属', 'ELECTRONEGATIVITY.判据 记类金属');
  has(M.ELECTRONEGATIVITY.活动, '绘制变化图', 'ELECTRONEGATIVITY.活动 记绘制');
  has(M.ELECTRONEGATIVITY.图注, '图 1-25', 'ELECTRONEGATIVITY.图注 记鲍林像');
  has(M.ELECTRONEGATIVITY.caveat, '乱码', 'ELECTRONEGATIVITY.caveat 记乱码');
  has(M.ELECTRONEGATIVITY.caveat, '七个族标', 'ELECTRONEGATIVITY.caveat 记七族标');

  obj(M.NOBLE_GAS_HISTORY, 'NOBLE_GAS_HISTORY 是对象');
  eq(keysOf(M.NOBLE_GAS_HISTORY), '对象,氦,瑞利的发现,拉姆齐的假设,氩,氪氖氙氡,惰性气体观念,转折,现状,图注,caveat', 'NOBLE_GAS_HISTORY 键序列');
  eq(M.NOBLE_GAS_HISTORY.对象, '科学史话 稀有气体及其化合物的发现', 'NOBLE_GAS_HISTORY.对象');
  has(M.NOBLE_GAS_HISTORY.氦, '洛克耶', 'NOBLE_GAS_HISTORY.氦 记洛克耶');
  has(M.NOBLE_GAS_HISTORY.氦, 'Helium', 'NOBLE_GAS_HISTORY.氦 记英文名');
  has(M.NOBLE_GAS_HISTORY.氦, '钇铀矿', 'NOBLE_GAS_HISTORY.氦 记钇铀矿');
  has(M.NOBLE_GAS_HISTORY.氦, '克鲁克斯', 'NOBLE_GAS_HISTORY.氦 记克鲁克斯');
  has(M.NOBLE_GAS_HISTORY.瑞利的发现, '1892 年', 'NOBLE_GAS_HISTORY.瑞利的发现 记年份');
  has(M.NOBLE_GAS_HISTORY.瑞利的发现, '1.250 8 g/L', 'NOBLE_GAS_HISTORY.瑞利的发现 记氨气密度');
  has(M.NOBLE_GAS_HISTORY.瑞利的发现, '1.257 2 g/L', 'NOBLE_GAS_HISTORY.瑞利的发现 记空气密度');
  has(M.NOBLE_GAS_HISTORY.拉姆齐的假设, '一种比氮气的密度更大的气体', 'NOBLE_GAS_HISTORY.拉姆齐的假设');
  has(M.NOBLE_GAS_HISTORY.氩, '卡文迪许', 'NOBLE_GAS_HISTORY.氩 记卡文迪许');
  has(M.NOBLE_GAS_HISTORY.氩, '80 分之 1', 'NOBLE_GAS_HISTORY.氩 记 80 分之 1');
  has(M.NOBLE_GAS_HISTORY.氩, 'Argon', 'NOBLE_GAS_HISTORY.氩 记英文名');
  has(M.NOBLE_GAS_HISTORY.氪氖氙氡, '1898 年', 'NOBLE_GAS_HISTORY.氪氖氙氡 记 1898');
  has(M.NOBLE_GAS_HISTORY.氪氖氙氡, '1923 年被最后定名为氡', 'NOBLE_GAS_HISTORY.氪氖氙氡 记氡');
  has(M.NOBLE_GAS_HISTORY.惰性气体观念, '最外层电子数都为 8', 'NOBLE_GAS_HISTORY.惰性气体观念 记 8 电子');
  has(M.NOBLE_GAS_HISTORY.惰性气体观念, '统治了化学近半个世纪', 'NOBLE_GAS_HISTORY.惰性气体观念 记半世纪');
  has(M.NOBLE_GAS_HISTORY.转折, '1962 年', 'NOBLE_GAS_HISTORY.转折 记年份');
  has(M.NOBLE_GAS_HISTORY.转折, '巴特利特', 'NOBLE_GAS_HISTORY.转折 记巴特利特');
  has(M.NOBLE_GAS_HISTORY.转折, 'XeF₂、XeF₄ 和 XeF₆', 'NOBLE_GAS_HISTORY.转折 记三种化合物');
  has(M.NOBLE_GAS_HISTORY.转折, '遂改称稀有气体', 'NOBLE_GAS_HISTORY.转折 记改称');
  has(M.NOBLE_GAS_HISTORY.现状, '2006 年', 'NOBLE_GAS_HISTORY.现状 记年份');
  has(M.NOBLE_GAS_HISTORY.现状, 'Oganesson', 'NOBLE_GAS_HISTORY.现状 记 Oganesson');
  has(M.NOBLE_GAS_HISTORY.现状, '仅探测到 4 个原子', 'NOBLE_GAS_HISTORY.现状 记 4 个原子');
  has(M.NOBLE_GAS_HISTORY.现状, '已达上百种', 'NOBLE_GAS_HISTORY.现状 记上百种');
  has(M.NOBLE_GAS_HISTORY.图注, '图 1-27', 'NOBLE_GAS_HISTORY.图注 记图 1-27');
  has(M.NOBLE_GAS_HISTORY.caveat, '左右栏交错最严重', 'NOBLE_GAS_HISTORY.caveat 记交错');
  has(M.NOBLE_GAS_HISTORY.caveat, '分母丢失', 'NOBLE_GAS_HISTORY.caveat 记分母丢失');

  obj(M.SECTION2_EXERCISES, 'SECTION2_EXERCISES 是对象');
  eq(keysOf(M.SECTION2_EXERCISES), '对象,items,caveat', 'SECTION2_EXERCISES 键序列');
  eq(M.SECTION2_EXERCISES.对象, '第二节 练习与应用', 'SECTION2_EXERCISES.对象');
  arr(M.SECTION2_EXERCISES.items, 'SECTION2_EXERCISES.items 是非数组');
  eq(M.SECTION2_EXERCISES.items.length, 13, 'SECTION2_EXERCISES.items 共 13 题');
  has(M.SECTION2_EXERCISES.items[0], '铋元素', 'SECTION2_EXERCISES 第 1 题');
  has(M.SECTION2_EXERCISES.items[1], '金属性 Na > Mg > Al', 'SECTION2_EXERCISES 第 2 题');
  has(M.SECTION2_EXERCISES.items[2], 'N、O、F 的电负性依次增大', 'SECTION2_EXERCISES 第 3 题');
  has(M.SECTION2_EXERCISES.items[4], '10 个纵列', 'SECTION2_EXERCISES 第 5 题');
  has(M.SECTION2_EXERCISES.items[6], '电负性大于 1.8', 'SECTION2_EXERCISES 第 7 题');
  has(M.SECTION2_EXERCISES.items[7], '主族元素和副族元素的电子排布', 'SECTION2_EXERCISES 第 8 题');
  has(M.SECTION2_EXERCISES.items[11], '钴和镍的相对原子质量顺序是颠倒的', 'SECTION2_EXERCISES 第 12 题');
  has(M.SECTION2_EXERCISES.items[12], '元素周期律的科学价值', 'SECTION2_EXERCISES 第 13 题');
  has(M.SECTION2_EXERCISES.caveat, '第 4 题四幅曲线图全丢', 'SECTION2_EXERCISES.caveat 记曲线丢');
  has(M.SECTION2_EXERCISES.caveat, 'I₁ 数值丢失', 'SECTION2_EXERCISES.caveat 记 I₁ 丢失');
}

/* ===== 5. 综合三常量 ===== */
{
  obj(M.INTEGRATION, 'INTEGRATION 是对象');
  eq(keysOf(M.INTEGRATION), '对象,一原子结构,二原子光谱,三周期表周期律,caveat', 'INTEGRATION 键序列');
  eq(M.INTEGRATION.对象, '整理与提升', 'INTEGRATION.对象');
  has(M.INTEGRATION.一原子结构, '洪特规则、泡利不相容原理、能量最低原理', 'INTEGRATION.一原子结构 记三规则');
  has(M.INTEGRATION.一原子结构, '不连续性', 'INTEGRATION.一原子结构 记不连续性');
  has(M.INTEGRATION.一原子结构, '电子云轮廓图', 'INTEGRATION.一原子结构 记轮廓图');
  has(M.INTEGRATION.二原子光谱, '证据推理', 'INTEGRATION.二原子光谱 记证据推理');
  has(M.INTEGRATION.二原子光谱, '原子结构模型', 'INTEGRATION.二原子光谱 记模型');
  has(M.INTEGRATION.三周期表周期律, '位', 'INTEGRATION.三周期表周期律 记位');
  has(M.INTEGRATION.三周期表周期律, '构', 'INTEGRATION.三周期表周期律 记构');
  has(M.INTEGRATION.三周期表周期律, '性', 'INTEGRATION.三周期表周期律 记性');
  has(M.INTEGRATION.三周期表周期律, '周期性的递变', 'INTEGRATION.三周期表周期律 记递变');
  has(M.INTEGRATION.三周期表周期律, '主要化合价', 'INTEGRATION.三周期表周期律 记化合价');
  has(M.INTEGRATION.caveat, '两张关系图', 'INTEGRATION.caveat 记两图');
  has(M.INTEGRATION.caveat, '连线与层级无法还原', 'INTEGRATION.caveat 记连线丢失');

  obj(M.REVIEW_EXERCISES, 'REVIEW_EXERCISES 是对象');
  eq(keysOf(M.REVIEW_EXERCISES), '对象,items,caveat', 'REVIEW_EXERCISES 键序列');
  eq(M.REVIEW_EXERCISES.对象, '复习与提高', 'REVIEW_EXERCISES.对象');
  arr(M.REVIEW_EXERCISES.items, 'REVIEW_EXERCISES.items 是非空数组');
  eq(M.REVIEW_EXERCISES.items.length, 14, 'REVIEW_EXERCISES.items 共 14 题');
  has(M.REVIEW_EXERCISES.items[0], '第ⅦA 族元素', 'REVIEW_EXERCISES 第 1 题');
  has(M.REVIEW_EXERCISES.items[1], '3p² 表示 3p 能级有两个轨道', 'REVIEW_EXERCISES 第 2 题');
  has(M.REVIEW_EXERCISES.items[2], 'C. 缺', 'REVIEW_EXERCISES 第 3 题 记选项 C 缺');
  has(M.REVIEW_EXERCISES.items[4], '1s²2s²2p⁶3s²3p⁵', 'REVIEW_EXERCISES 第 5 题');
  has(M.REVIEW_EXERCISES.items[5], '核电荷数为 25 的 Mn', 'REVIEW_EXERCISES 第 6 题');
  has(M.REVIEW_EXERCISES.items[7], '115 号元素的中文名为「镆」', 'REVIEW_EXERCISES 第 8 题');
  has(M.REVIEW_EXERCISES.items[9], 'Fe³⁺ 与 Fe 的表示方法对照表', 'REVIEW_EXERCISES 第 10 题');
  has(M.REVIEW_EXERCISES.items[10], '气态 Mn²⁺ 再失去一个电子比气态 Fe²⁺ 再失去一个电子更难', 'REVIEW_EXERCISES 第 11 题');
  has(M.REVIEW_EXERCISES.items[11], '焰色', 'REVIEW_EXERCISES 第 12 题');
  has(M.REVIEW_EXERCISES.items[12], '第一电离能介于 B、N 之间', 'REVIEW_EXERCISES 第 13 题');
  has(M.REVIEW_EXERCISES.items[13], '宇宙中含量最多的元素', 'REVIEW_EXERCISES 第 14 题');
  has(M.REVIEW_EXERCISES.caveat, '第 3 题选项 C 完全丢失', 'REVIEW_EXERCISES.caveat 记选项 C');
  has(M.REVIEW_EXERCISES.caveat, '第 14 题第 (1) ② ③ 小问', 'REVIEW_EXERCISES.caveat 记第 14 题');

  obj(M.TEXT_BOUNDARY, 'TEXT_BOUNDARY 是对象');
  eq(keysOf(M.TEXT_BOUNDARY), '对象,行数,节结构,页眉残留,英文残留,图注缺失,上标丢失,表格错行,双栏交错,乱码,缺题干,末尾残留,caveat', 'TEXT_BOUNDARY 键序列');
  eq(M.TEXT_BOUNDARY.对象, '选必2 第一章 文本边界', 'TEXT_BOUNDARY.对象');
  has(M.TEXT_BOUNDARY.行数, '1037 行', 'TEXT_BOUNDARY.行数 记 1037 行');
  has(M.TEXT_BOUNDARY.节结构, '两节', 'TEXT_BOUNDARY.节结构 记两节');
  has(M.TEXT_BOUNDARY.节结构, '英文术语块连排', 'TEXT_BOUNDARY.节结构 记连排');
  has(M.TEXT_BOUNDARY.页眉残留, '8 处', 'TEXT_BOUNDARY.页眉残留 记 8 处');
  has(M.TEXT_BOUNDARY.页眉残留, '原子结构与性质', 'TEXT_BOUNDARY.页眉残留 记页眉名');
  has(M.TEXT_BOUNDARY.英文残留, '18 个英文术语', 'TEXT_BOUNDARY.英文残留 记 18 个');
  has(M.TEXT_BOUNDARY.英文残留, 'aufbau principle', 'TEXT_BOUNDARY.英文残留 记构造原理');
  has(M.TEXT_BOUNDARY.图注缺失, '27 幅原图全部未保留', 'TEXT_BOUNDARY.图注缺失 记 27 幅');
  has(M.TEXT_BOUNDARY.上标丢失, '1s¹ 写作 1s1', 'TEXT_BOUNDARY.上标丢失 记上标');
  has(M.TEXT_BOUNDARY.上标丢失, '分数线全部丢失', 'TEXT_BOUNDARY.上标丢失 记分数线');
  has(M.TEXT_BOUNDARY.表格错行, '共 9 处', 'TEXT_BOUNDARY.表格错行 记 9 处');
  has(M.TEXT_BOUNDARY.表格错行, '表 1-1', 'TEXT_BOUNDARY.表格错行 记表 1-1');
  has(M.TEXT_BOUNDARY.双栏交错, '5 处', 'TEXT_BOUNDARY.双栏交错 记 5 处');
  has(M.TEXT_BOUNDARY.双栏交错, '稀有气体及其化合物的发现', 'TEXT_BOUNDARY.双栏交错 记稀有气体');
  has(M.TEXT_BOUNDARY.乱码, 'ĉA', 'TEXT_BOUNDARY.乱码 记乱码族标');
  has(M.TEXT_BOUNDARY.缺题干, '第 3 题选项 C 丢失', 'TEXT_BOUNDARY.缺题干 记选项 C');
  has(M.TEXT_BOUNDARY.末尾残留, '无实验活动', 'TEXT_BOUNDARY.末尾残留 记无实验活动');
  has(M.TEXT_BOUNDARY.caveat, '思考与讨论共 7 组', 'TEXT_BOUNDARY.caveat 记 7 组思考与讨论');
  has(M.TEXT_BOUNDARY.caveat, '科学史话 3 个', 'TEXT_BOUNDARY.caveat 记 3 个科学史话');
}

/* ===== 6. 查询函数 shellOf / orbitalOf / ruleOf / tableOf ===== */
{
  ok(M.shellOf('') === null, 'shellOf 空串 应返回 null');
  ok(M.shellOf(null) === null, 'shellOf null 应返回 null');
  ok(M.shellOf(undefined) === null, 'shellOf undefined 应返回 null');
  ok(M.shellOf('   ') === null, 'shellOf 空白 应返回 null');
  const s0 = M.shellOf('完全无关zzz');
  obj(s0, 'shellOf 未匹配 返回对象');
  eq(keysOf(s0), '对象,依据,要点,注意,说明', 'shellOf 未匹配 键序列');
  eq(s0.对象, null, 'shellOf 未匹配 对象为 null');
  has(s0.说明, '未匹配到能级层对象', 'shellOf 未匹配 说明');

  eq(M.shellOf('能层').对象, '能层与能级', 'shellOf(能层) 命中');
  eq(M.shellOf('能级').对象, '能层与能级', 'shellOf(能级) 命中');
  eq(M.shellOf('基态').对象, '基态与激发态', 'shellOf(基态) 命中');
  eq(M.shellOf('激发态').对象, '基态与激发态', 'shellOf(激发态) 命中');
  eq(M.shellOf('原子光谱').对象, '原子光谱与光谱分析', 'shellOf(原子光谱) 命中');
  eq(M.shellOf('光谱分析').对象, '原子光谱与光谱分析', 'shellOf(光谱分析) 命中');
  eq(M.shellOf('氦').对象, '原子光谱与光谱分析', 'shellOf(氦) 命中');
  eq(M.shellOf('构造原理').对象, '构造原理与电子排布式', 'shellOf(构造原理) 命中');
  eq(M.shellOf('能级交错').对象, '构造原理与电子排布式', 'shellOf(能级交错) 命中');
  eq(M.shellOf('价电子层').对象, '构造原理与电子排布式', 'shellOf(价电子层) 命中');
  eq(M.shellOf('1s').对象, '构造原理与电子排布式', 'shellOf(1s) 命中');
  eq(M.shellOf('离散的谱线').对象, '科学史话 离散的谱线', 'shellOf(离散的谱线) 命中');
  has(M.shellOf('能层').能层符号, 'K、L、M、N、O、P、Q', 'shellOf(能层).能层符号');
  has(M.shellOf('基态').基态, '最低能量状态', 'shellOf(基态).基态');
  has(M.shellOf('构造原理').能级交错, '3p → 4s → 3d', 'shellOf(构造原理).能级交错');
  has(M.shellOf('构造原理').不符合例, '3d¹⁰4s¹', 'shellOf(构造原理).不符合例');
  has(M.shellOf('离散的谱线').夫琅禾费, '570 多条黑线', 'shellOf(离散的谱线).夫琅禾费');

  ok(M.orbitalOf('') === null, 'orbitalOf 空串 应返回 null');
  ok(M.orbitalOf(null) === null, 'orbitalOf null 应返回 null');
  ok(M.orbitalOf('   ') === null, 'orbitalOf 空白 应返回 null');
  const o0 = M.orbitalOf('完全无关zzz');
  obj(o0, 'orbitalOf 未匹配 返回对象');
  eq(keysOf(o0), '对象,依据,要点,注意,说明', 'orbitalOf 未匹配 键序列');
  eq(o0.要点, null, 'orbitalOf 未匹配 要点为 null');
  has(o0.说明, '未匹配到轨道层对象', 'orbitalOf 未匹配 说明');

  eq(M.orbitalOf('电子云').对象, '电子云与电子云轮廓图', 'orbitalOf(电子云) 命中');
  eq(M.orbitalOf('概率密度').对象, '电子云与电子云轮廓图', 'orbitalOf(概率密度) 命中');
  eq(M.orbitalOf('电子云轮廓图').对象, '电子云与电子云轮廓图', 'orbitalOf(电子云轮廓图) 命中');
  eq(M.orbitalOf('哑铃').对象, '电子云与电子云轮廓图', 'orbitalOf(哑铃) 命中');
  eq(M.orbitalOf('原子轨道').对象, '原子轨道', 'orbitalOf(原子轨道) 命中');
  eq(M.orbitalOf('轨道形状').对象, '原子轨道', 'orbitalOf(轨道形状) 命中');
  has(M.orbitalOf('电子云').绘制标准, 'P = 90%', 'orbitalOf(电子云).绘制标准');
  has(M.orbitalOf('电子云').p电子云, '哑铃状', 'orbitalOf(电子云).p电子云');
  has(M.orbitalOf('原子轨道').定义, '空间运动状态', 'orbitalOf(原子轨道).定义');

  ok(M.ruleOf('') === null, 'ruleOf 空串 应返回 null');
  ok(M.ruleOf(null) === null, 'ruleOf null 应返回 null');
  ok(M.ruleOf('   ') === null, 'ruleOf 空白 应返回 null');
  const r0 = M.ruleOf('完全无关zzz');
  obj(r0, 'ruleOf 未匹配 返回对象');
  eq(keysOf(r0), '对象,依据,要点,注意,说明', 'ruleOf 未匹配 键序列');
  eq(r0.依据, null, 'ruleOf 未匹配 依据为 null');
  has(r0.说明, '未匹配到规则对象', 'ruleOf 未匹配 说明');

  eq(M.ruleOf('泡利原理').对象, '泡利原理（泡利不相容原理）', 'ruleOf(泡利原理) 命中');
  eq(M.ruleOf('电子自旋').对象, '资料卡片 电子自旋', 'ruleOf(电子自旋) 命中');
  eq(M.ruleOf('轨道表示式').对象, '电子排布的轨道表示式', 'ruleOf(轨道表示式) 命中');
  eq(M.ruleOf('电子对').对象, '电子排布的轨道表示式', 'ruleOf(电子对) 命中');
  eq(M.ruleOf('单电子').对象, '电子排布的轨道表示式', 'ruleOf(单电子) 命中');
  eq(M.ruleOf('洪特规则').对象, '洪特规则', 'ruleOf(洪特规则) 命中');
  eq(M.ruleOf('简并轨道').对象, '洪特规则', 'ruleOf(简并轨道) 命中');
  eq(M.ruleOf('能量最低原理').对象, '能量最低原理', 'ruleOf(能量最低原理) 命中');
  has(M.ruleOf('泡利原理').原理, '自旋相反', 'ruleOf(泡利原理).原理');
  has(M.ruleOf('洪特规则').不适用, '并不适用于电子填入能量不同的轨道', 'ruleOf(洪特规则).不适用');
  has(M.ruleOf('能量最低原理').三因素, '核电荷数、电子数和电子状态', 'ruleOf(能量最低原理).三因素');

  ok(M.tableOf('') === null, 'tableOf 空串 应返回 null');
  ok(M.tableOf(null) === null, 'tableOf null 应返回 null');
  ok(M.tableOf('   ') === null, 'tableOf 空白 应返回 null');
  const t0 = M.tableOf('完全无关zzz');
  obj(t0, 'tableOf 未匹配 返回对象');
  eq(keysOf(t0), '对象,依据,要点,注意,说明', 'tableOf 未匹配 键序列');
  eq(t0.注意, null, 'tableOf 未匹配 注意为 null');
  has(t0.说明, '未匹配到周期表对象', 'tableOf 未匹配 说明');

  eq(M.tableOf('元素周期律').对象, '元素周期律、元素周期系与元素周期表', 'tableOf(元素周期律) 命中');
  eq(M.tableOf('元素周期系').对象, '元素周期律、元素周期系与元素周期表', 'tableOf(元素周期系) 命中');
  eq(M.tableOf('元素周期表').对象, '构造原理与元素周期表', 'tableOf(元素周期表) 命中');
  eq(M.tableOf('稀有气体').对象, '构造原理与元素周期表', 'tableOf(稀有气体) 命中');
  eq(M.tableOf('三张周期表').对象, '科学史话 三张有重要历史意义的周期表', 'tableOf(三张周期表) 命中');
  eq(M.tableOf('维尔纳').对象, '科学史话 三张有重要历史意义的周期表', 'tableOf(维尔纳) 命中');
  eq(M.tableOf('分区').对象, '元素周期表的分区', 'tableOf(分区) 命中');
  eq(M.tableOf('ds区').对象, '元素周期表的分区', 'tableOf(ds区) 命中');
  eq(M.tableOf('半金属').对象, '元素周期表的分区', 'tableOf(半金属) 命中');
  eq(M.tableOf('对角线规则').对象, '对角线规则', 'tableOf(对角线规则) 命中');
  has(M.tableOf('元素周期律').莫塞莱, '原子序数即原子核电荷数', 'tableOf(元素周期律).莫塞莱');
  has(M.tableOf('元素周期表').填充序列, '4s → 3d → 4p', 'tableOf(元素周期表).填充序列');
  has(M.tableOf('三张周期表').维尔纳表, '2、8、8、18、18', 'tableOf(三张周期表).维尔纳表');
  has(M.tableOf('分区').ds区由来, '(n-1)d¹⁰ns¹', 'tableOf(分区).ds区由来');
  has(M.tableOf('对角线规则').例, '锂和镁', 'tableOf(对角线规则).例');
}

/* ===== 7. 查询函数 propertyOf / calcOf / termOf / numberOf ===== */
{
  ok(M.propertyOf('') === null, 'propertyOf 空串 应返回 null');
  ok(M.propertyOf(null) === null, 'propertyOf null 应返回 null');
  ok(M.propertyOf('   ') === null, 'propertyOf 空白 应返回 null');
  const p0 = M.propertyOf('完全无关zzz');
  obj(p0, 'propertyOf 未匹配 返回对象');
  eq(keysOf(p0), '对象,依据,要点,注意,说明', 'propertyOf 未匹配 键序列');
  eq(p0.依据, null, 'propertyOf 未匹配 依据为 null');
  has(p0.说明, '未匹配到周期性性质', 'propertyOf 未匹配 说明');

  eq(M.propertyOf('原子半径').对象, '原子半径的周期性变化', 'propertyOf(原子半径) 命中');
  eq(M.propertyOf('半径').对象, '原子半径的周期性变化', 'propertyOf(半径) 命中');
  eq(M.propertyOf('电离能').对象, '电离能', 'propertyOf(电离能) 命中');
  eq(M.propertyOf('第一电离能').对象, '电离能', 'propertyOf(第一电离能) 命中');
  eq(M.propertyOf('电负性').对象, '电负性', 'propertyOf(电负性) 命中');
  eq(M.propertyOf('金属性').对象, '电负性', 'propertyOf(金属性) 命中');
  eq(M.propertyOf('非金属性').对象, '电负性', 'propertyOf(非金属性) 命中');
  has(M.propertyOf('原子半径').两因素, '两个相反的因素', 'propertyOf(原子半径).两因素');
  has(M.propertyOf('电离能').锯齿解释, '半充满的', 'propertyOf(电离能).锯齿解释');
  has(M.propertyOf('电负性').判据, '一般小于 1.8', 'propertyOf(电负性).判据');

  ok(M.calcOf('') === null, 'calcOf 空串 应返回 null');
  ok(M.calcOf(null) === null, 'calcOf null 应返回 null');
  ok(M.calcOf('   ') === null, 'calcOf 空白 应返回 null');
  const c0 = M.calcOf('完全无关zzz');
  obj(c0, 'calcOf 未匹配 返回对象');
  eq(keysOf(c0), '对象,依据,步骤,注意,说明', 'calcOf 未匹配 键序列');
  eq(c0.步骤, null, 'calcOf 未匹配 步骤为 null');
  has(c0.说明, '未匹配到计算类型', 'calcOf 未匹配 说明');

  eq(M.calcOf('电子排布式').对象, '由原子序数写电子排布式', 'calcOf(电子排布式) 命中');
  eq(M.calcOf('简化电子排布式').对象, '简化电子排布式', 'calcOf(简化电子排布式) 命中');
  eq(M.calcOf('未成对电子数').对象, '未成对电子数', 'calcOf(未成对电子数) 命中');
  eq(M.calcOf('周期表位置').对象, '元素在周期表中的位置', 'calcOf(周期表位置) 命中');
  eq(M.calcOf('化合价').对象, '由逐级电离能判断化合价', 'calcOf(化合价) 命中');
  eq(M.calcOf('周期元素数').对象, '周期元素数预测', 'calcOf(周期元素数) 命中');
  eq(keysOf(M.calcOf('电子排布式')), '对象,依据,步骤,注意', 'calcOf 命中时 4 键');
  has(M.calcOf('电子排布式').步骤, '第一步，确定原子序数即核外电子总数', 'calcOf(电子排布式).步骤 记第一步');
  has(M.calcOf('电子排布式').注意, 'Cr 与 Cu', 'calcOf(电子排布式).注意 记 Cr Cu');
  has(M.calcOf('简化电子排布式').注意, '3d¹4s² 而非 4s²3d¹', 'calcOf(简化电子排布式).注意 记 Sc');
  has(M.calcOf('未成对电子数').注意, '不适用于电子填入能量不同的轨道', 'calcOf(未成对电子数).注意');
  has(M.calcOf('周期表位置').依据, 'ds 区除外', 'calcOf(周期表位置).依据 记 ds 区');
  has(M.calcOf('化合价').步骤, '数量级跃升', 'calcOf(化合价).步骤 记跃升');

  ok(M.termOf('') === null, 'termOf 空串 应返回 null');
  ok(M.termOf(null) === null, 'termOf null 应返回 null');
  ok(M.termOf('   ') === null, 'termOf 空白 应返回 null');
  const tm0 = M.termOf('完全无关zzz');
  obj(tm0, 'termOf 未匹配 返回对象');
  eq(keysOf(tm0), '术语,定义,要点,注意,说明', 'termOf 未匹配 键序列');
  eq(tm0.定义, null, 'termOf 未匹配 定义为 null');
  has(tm0.说明, '未匹配到术语', 'termOf 未匹配 说明');

  eq(M.termOf('能层').术语, '能层', 'termOf(能层) 命中');
  eq(M.termOf('能级').术语, '能级', 'termOf(能级) 命中');
  eq(M.termOf('基态').术语, '基态原子', 'termOf(基态) 命中');
  eq(M.termOf('激发态').术语, '激发态原子', 'termOf(激发态) 命中');
  eq(M.termOf('原子光谱').术语, '原子光谱', 'termOf(原子光谱) 命中');
  eq(M.termOf('光谱分析').术语, '光谱分析', 'termOf(光谱分析) 命中');
  eq(M.termOf('构造原理').术语, '构造原理', 'termOf(构造原理) 命中');
  eq(M.termOf('能级交错').术语, '能级交错', 'termOf(能级交错) 命中');
  eq(M.termOf('价电子层').术语, '价电子层', 'termOf(价电子层) 命中');
  eq(M.termOf('电子云轮廓图').术语, '电子云轮廓图', 'termOf(电子云轮廓图) 命中');
  eq(M.termOf('概率密度').术语, '概率密度', 'termOf(概率密度) 命中');
  eq(M.termOf('电子云').术语, '电子云', 'termOf(电子云) 命中');
  eq(M.termOf('原子轨道').术语, '原子轨道', 'termOf(原子轨道) 命中');
  eq(M.termOf('自旋').术语, '自旋', 'termOf(自旋) 命中');
  eq(M.termOf('泡利原理').术语, '泡利原理', 'termOf(泡利原理) 命中');
  eq(M.termOf('轨道表示式').术语, '轨道表示式', 'termOf(轨道表示式) 命中');
  eq(M.termOf('电子对').术语, '电子对', 'termOf(电子对) 命中');
  eq(M.termOf('单电子').术语, '单电子', 'termOf(单电子) 命中');
  eq(M.termOf('简并轨道').术语, '简并轨道', 'termOf(简并轨道) 命中');
  eq(M.termOf('洪特规则').术语, '洪特规则', 'termOf(洪特规则) 命中');
  eq(M.termOf('能量最低原理').术语, '能量最低原理', 'termOf(能量最低原理) 命中');
  eq(M.termOf('元素周期律').术语, '元素周期律', 'termOf(元素周期律) 命中');
  eq(M.termOf('元素周期系').术语, '元素周期系', 'termOf(元素周期系) 命中');
  eq(M.termOf('元素周期表').术语, '元素周期表', 'termOf(元素周期表) 命中');
  eq(M.termOf('对角线规则').术语, '对角线规则', 'termOf(对角线规则) 命中');
  eq(M.termOf('第一电离能').术语, '第一电离能', 'termOf(第一电离能) 命中');
  eq(M.termOf('电负性').术语, '电负性', 'termOf(电负性) 命中');
  eq(M.termOf('键合电子').术语, '键合电子', 'termOf(键合电子) 命中');
  eq(M.termOf('半金属').术语, '半金属', 'termOf(半金属) 命中');
  eq(M.termOf('ds区').术语, 'ds区', 'termOf(ds区) 命中');
  eq(M.termOf('原子半径').术语, '原子半径', 'termOf(原子半径) 命中');
  eq(M.termOf('过渡元素').术语, '过渡元素', 'termOf(过渡元素) 命中');
  eq(M.termOf('稀有气体').术语, '稀有气体', 'termOf(稀有气体) 命中');
  eq(keysOf(M.termOf('能层')), '术语,定义,要点,注意', 'termOf 命中时 4 键');
  has(M.termOf('能层').定义, '按能量不同分成能层', 'termOf(能层).定义');
  has(M.termOf('构造原理').要点, '电子填满一个能级再开始填入下一个能级', 'termOf(构造原理).要点 记逐级填充');
  has(M.termOf('泡利原理').要点, '1925 年由泡利正式提出', 'termOf(泡利原理).要点 记提出年份');

  ok(M.numberOf('') === null, 'numberOf 空串 应返回 null');
  ok(M.numberOf(null) === null, 'numberOf null 应返回 null');
  ok(M.numberOf('   ') === null, 'numberOf 空白 应返回 null');
  const n0 = M.numberOf('完全无关zzz');
  obj(n0, 'numberOf 未匹配 返回对象');
  eq(keysOf(n0), '对象,数值,含义,注意,说明', 'numberOf 未匹配 键序列');
  eq(n0.数值, null, 'numberOf 未匹配 数值为 null');
  has(n0.说明, '未匹配到数值', 'numberOf 未匹配 说明');

  eq(M.numberOf('570').对象, '太阳光谱中的夫琅禾费线', 'numberOf(570) 命中');
  eq(M.numberOf('570').数值, '570 多条（现知几千条）', 'numberOf(570).数值');
  eq(M.numberOf('1860').对象, '铯的发现年份', 'numberOf(1860) 命中');
  eq(M.numberOf('1861').对象, '铷的发现年份', 'numberOf(1861) 命中');
  eq(M.numberOf('1868').对象, '氦的发现年份', 'numberOf(1868) 命中');
  eq(M.numberOf('1923').对象, '氡的定名年份', 'numberOf(1923) 命中');
  eq(M.numberOf('1814').对象, '夫琅禾费发明分光镜的年份', 'numberOf(1814) 命中');
  eq(M.numberOf('1859').对象, '光谱仪发明的年份', 'numberOf(1859) 命中');
  eq(M.numberOf('1913').对象, '玻尔氢原子模型与莫塞莱证明的年份', 'numberOf(1913) 命中');
  eq(M.numberOf('1925').对象, '泡利原理与洪特规则的提出年份', 'numberOf(1925) 命中');
  eq(M.numberOf('1926').对象, '玻尔线性轨道模型被推翻的年份', 'numberOf(1926) 命中');
  eq(M.numberOf('1922').对象, '玻尔获诺贝尔奖并作报告的年份', 'numberOf(1922) 命中');
  eq(M.numberOf('1905').对象, '维尔纳制作周期表的年份', 'numberOf(1905) 命中');
  eq(M.numberOf('1869').对象, '门捷列夫发现元素周期律并制作第一张周期表的年份', 'numberOf(1869) 命中');
  eq(M.numberOf('1892').对象, '瑞利发表氮气密度论文的年份', 'numberOf(1892) 命中');
  eq(M.numberOf('1898').对象, '氪、氖、氙的发现年份', 'numberOf(1898) 命中');
  eq(M.numberOf('1962').对象, '氙的第一个化合物合成的年份', 'numberOf(1962) 命中');
  eq(M.numberOf('2006').对象, 'Og 被人工合成的年份', 'numberOf(2006) 命中');
  eq(M.numberOf('4.0').数值, '氟 4.0，锂 1.0', 'numberOf(4.0).数值');
  eq(M.numberOf('1.8').数值, '1.8', 'numberOf(1.8).数值');
  eq(M.numberOf('90%').数值, 'P = 90%', 'numberOf(90%).数值');
  eq(M.numberOf('2、8、8、18、18').数值, '2、8、8、18、18', 'numberOf(前五周期).数值');
  eq(M.numberOf('32').数值, '32 种', 'numberOf(32).数值');
  eq(M.numberOf('80分之1').数值, '80 分之 1', 'numberOf(80分之1).数值');
  has(M.numberOf('1.2508').数值, '1.250 8 g/L', 'numberOf(1.2508).数值 记氨气');
  has(M.numberOf('1.2508').数值, '1.257 2 g/L', 'numberOf(1.2508).数值 记空气');
  eq(M.numberOf('118').数值, '118 号、115 号、119 号', 'numberOf(118).数值');
  eq(M.numberOf('25').数值, '25', 'numberOf(25).数值');
  eq(M.numberOf('21').数值, '21', 'numberOf(21).数值');
  eq(M.numberOf('5个区').数值, '5 个区', 'numberOf(5个区).数值');
  eq(M.numberOf('10个纵列').数值, '10 个纵列', 'numberOf(10个纵列).数值');
  eq(M.numberOf('36号').数值, '36 号以前', 'numberOf(36号).数值');
  eq(M.numberOf('27幅').数值, '图 1-1 至图 1-27，共 27 幅', 'numberOf(27幅).数值');
  eq(keysOf(M.numberOf('1860')), '对象,数值,含义,注意', 'numberOf 命中时 4 键');
}

/* ===== 8. layerOf 三层 ===== */
{
  ok(M.layerOf('') === null, 'layerOf 空串 应返回 null');
  ok(M.layerOf(null) === null, 'layerOf null 应返回 null');
  ok(M.layerOf('   ') === null, 'layerOf 空白 应返回 null');
  const l0 = M.layerOf('完全无关zzz');
  obj(l0, 'layerOf 未匹配 返回对象');
  eq(keysOf(l0), '层,核心问题,判据,边界,说明', 'layerOf 未匹配 键序列');
  eq(l0.层, null, 'layerOf 未匹配 层为 null');
  has(l0.说明, '未匹配到层', 'layerOf 未匹配 说明');

  const L0 = M.layerOf('能级层');
  eq(keysOf(L0), '层,核心问题,判据,边界', 'layerOf(能级层) 4 键');
  eq(L0.层, '能级层', 'layerOf(能级层).层');
  has(L0.核心问题, '按能量怎么分层分级', 'layerOf(能级层).核心问题');
  has(L0.判据, '构造原理', 'layerOf(能级层).判据 记构造原理');
  has(L0.判据, '电子排布式', 'layerOf(能级层).判据 记电子排布式');
  has(L0.边界, '不涉及电子在空间的具体分布形态', 'layerOf(能级层).边界');

  const L1 = M.layerOf('轨道层');
  eq(L1.层, '轨道层', 'layerOf(轨道层).层');
  has(L1.核心问题, '一个轨道能放几个电子', 'layerOf(轨道层).核心问题');
  has(L1.判据, '电子云轮廓图', 'layerOf(轨道层).判据 记轮廓图');
  has(L1.判据, '泡利不相容原理', 'layerOf(轨道层).判据 记泡利');
  has(L1.边界, '不涉及元素周期表', 'layerOf(轨道层).边界');

  const L2 = M.layerOf('性质层');
  eq(L2.层, '性质层', 'layerOf(性质层).层');
  has(L2.核心问题, '原子半径电离能电负性', 'layerOf(性质层).核心问题');
  has(L2.判据, '元素周期律', 'layerOf(性质层).判据 记周期律');
  has(L2.判据, '第一电离能', 'layerOf(性质层).判据 记电离能');
  has(L2.边界, '不涉及核外电子的能层能级划分', 'layerOf(性质层).边界');

  eq(M.layerOf('能层').层, '能级层', 'layerOf(能层) 落能级层');
  eq(M.layerOf('构造原理').层, '能级层', 'layerOf(构造原理) 落能级层');
  eq(M.layerOf('原子光谱').层, '能级层', 'layerOf(原子光谱) 落能级层');
  eq(M.layerOf('电子云').层, '轨道层', 'layerOf(电子云) 落轨道层');
  eq(M.layerOf('洪特规则').层, '轨道层', 'layerOf(洪特规则) 落轨道层');
  eq(M.layerOf('轨道表示式').层, '轨道层', 'layerOf(轨道表示式) 落轨道层');
  eq(M.layerOf('原子半径').层, '性质层', 'layerOf(原子半径) 落性质层');
  eq(M.layerOf('电离能').层, '性质层', 'layerOf(电离能) 落性质层');
  eq(M.layerOf('电负性').层, '性质层', 'layerOf(电负性) 落性质层');
  eq(M.layerOf('元素周期表').层, '性质层', 'layerOf(元素周期表) 落性质层');
  eq(M.layerOf('对角线规则').层, '性质层', 'layerOf(对角线规则) 落性质层');

  const L3 = M.layerOf('三层');
  eq(L3.层, '三层划分', 'layerOf(三层).层');
  has(L3.判据, '能级层＝第一节 一、二、三', 'layerOf(三层).判据 记能级层归属');
  has(L3.判据, '轨道层＝第一节 四、五', 'layerOf(三层).判据 记轨道层归属');
  has(L3.判据, '性质层＝第二节', 'layerOf(三层).判据 记性质层归属');
  has(L3.边界, '不按节次一一对应', 'layerOf(三层).边界 记不按节次');
  has(L3.边界, '必修1 第四章', 'layerOf(三层).边界 记必修1 第四章');
  has(L3.边界, '不同名不同义', 'layerOf(三层).边界 记不同名不同义');
  eq(M.layerOf('层划分').层, '三层划分', 'layerOf(层划分) 命中三层划分');
}

/* ===== 9. TRAPS 与 trapOf ===== */
{
  const T = M.TRAPS;
  arr(T, 'TRAPS 是非空数组');
  eq(T.length, 300, 'TRAPS 共 300 条');
  eq(T.filter(t => t.a === '对').length, 205, 'TRAPS 对 205 条');
  eq(T.filter(t => t.a === '错').length, 95, 'TRAPS 错 95 条');
  eq(T.filter(t => t.ok === true).length, 205, 'TRAPS ok 为 true 的 205 条');
  eq(T.filter(t => t.ok === false).length, 95, 'TRAPS ok 为 false 的 95 条');

  let badKeys = 0, badA = 0, badOk = 0, badWhy = 0, badQ = 0, dup = 0, noHit = 0, wrongHit = 0;
  const seen = new Map();
  for (let i = 0; i < T.length; i++) {
    const t = T[i];
    if (keysOf(t) !== 'q,a,why,ok') badKeys++;
    if (t.a !== '对' && t.a !== '错') badA++;
    if (t.ok !== (t.a === '对')) badOk++;
    if (typeof t.why !== 'string' || t.why.length < 6) badWhy++;
    if (/['\\]/.test(t.q) || /['\\]/.test(t.why)) badQ++;
    const nq = NQ(t.q);
    if (seen.has(nq)) dup++; else seen.set(nq, i);
    const hit = M.trapOf(t.q);
    if (!hit) noHit++;
    else if (NQ(hit.q) !== nq) wrongHit++;
  }
  eq(badKeys, 0, 'TRAPS 键序列全部为 q,a,why,ok');
  eq(badA, 0, 'TRAPS a 全部合法');
  eq(badOk, 0, 'TRAPS ok 与 a 全部一致');
  eq(badWhy, 0, 'TRAPS why 全部不少于 6 字符');
  eq(badQ, 0, 'TRAPS 题干与 why 无单引号无反斜杠');
  eq(dup, 0, 'TRAPS 题干去空白后全局唯一');
  eq(noHit, 0, 'TRAPS 每条都能被 trapOf 自命中');
  eq(wrongHit, 0, 'TRAPS trapOf 自命中无错条');

  ok(M.trapOf('') === null, 'trapOf 空串 应返回 null');
  ok(M.trapOf(null) === null, 'trapOf null 应返回 null');
  ok(M.trapOf(undefined) === null, 'trapOf undefined 应返回 null');
  ok(M.trapOf('   ') === null, 'trapOf 空白 应返回 null');
  ok(M.trapOf('完全无关zzz') === null, 'trapOf 未匹配 应返回 null');

  const t1 = M.trapOf(T[0].q);
  obj(t1, 'trapOf 精确命中 返回对象');
  eq(keysOf(t1), 'q,a,why,ok', 'trapOf 命中对象 4 键');
  eq(NQ(t1.q), NQ(T[0].q), 'trapOf 精确命中 题干一致');
  eq(M.trapOf('能层越高，电子的能量越低。').a, '错', 'trapOf 能层能量断言判错');
  eq(M.trapOf('处于最高能量状态的原子叫做基态原子。').a, '错', 'trapOf 基态定义断言判错');
  eq(M.trapOf('第三能层符号为 L。').a, '错', 'trapOf 第三能层符号断言判错');
  eq(M.trapOf('铬的价层电子排布为 3d⁴4s²。').a, '错', 'trapOf 铬价层断言判错');
  eq(M.trapOf('铜的价层电子排布为 3d⁹4s²。').a, '错', 'trapOf 铜价层断言判错');
  ok(M.trapOf('能层').q.length > 0, 'trapOf 子串包含 也能命中');
}

/* ===== 汇总 ===== */
const total = pass + fails.length;
console.log('选必2 第一章 原子结构与性质 测试层：' + pass + ' / ' + total + ' 通过');
if (fails.length) {
  console.log('失败 ' + fails.length + ' 条：');
  for (const f of fails) console.log('  ✗ ' + f);
  process.exit(1);
} else {
  console.log('全部通过 ✔');
}
