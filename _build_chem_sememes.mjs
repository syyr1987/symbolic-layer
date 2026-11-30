/**
 * 把化学义原写进统一符号系统 core/sememes.json
 *
 * 之前化学只活在 lib/chem/*.mjs 的 RELATIONS 数组里 —— 能算，但在符号系统里
 * 没有身份：查不到、挂不上 up、不进 world 索引。这就是「义原层要能算」的反面：
 * 算在，义原不在。这个脚本把它接回来。
 *
 * 每条义原的 def 走 kind:'struct'，fn 指向 registry.mjs 注册的结构算子。
 */
import fs from 'node:fs';
import './lib/chem/registry.mjs';

const P = 'core/sememes.json';
const d = JSON.parse(fs.readFileSync(P, 'utf8'));
const E = d.entries;

const W = 'science:chemistry';
const ST = (fn, args) => ({ kind: 'struct', fn, args });

/* 课本原文锚点用 anchors 存 —— PDF 抽出来的正文被图注打断过，整句匹配会假失败（R-C08） */
const REL = [
  {
    id: 'chem_three_particles', zh: '物质由分子原子或离子构成',
    en: 'matter is made of molecules, atoms or ions',
    text: '由一百多种元素组成的上亿种物质都是由原子、分子或离子构成的',
    anchors: ['上亿种物质都是由原子', '或离子构成的'],
    form: '物质 = 分子 | 原子 | 离子',
    def: ST('classifyMatter', ['formula']),
    symbols: { formula: '化学式' },
    premises: ['formula(?f)'],
    concludes: ['matter_type(?f, ?t)'],
    scope: '三选一，不是并列叠加。由离子构成的物质里不存在一个个的分子。',
    up: ['substance|物质实体'], about: 'substance|物质实体',
  },
  {
    id: 'chem_micro_macro', zh: '微观看构成粒子宏观看元素',
    en: 'micro view particles, macro view elements',
    text: '单元小结：物质 —— 构成粒子（微观）：分子/原子/离子；化学组成（宏观）：元素',
    anchors: ['构成粒子', '化学组成'],
    form: '同一物质两种视角：粒子（微观）↔ 元素（宏观）',
    def: ST('moleculeAtoms', ['formula']),
    symbols: { formula: '化学式' },
    premises: ['formula(?f)'],
    concludes: ['atom_count(?f, ?sym, ?n)'],
    scope: '元素只讲种类不讲个数，粒子讲个数。混用就是「2 个氧元素」这种错。',
    up: ['substance|物质实体'], about: 'chemical_element|元素',
  },
  {
    id: 'chem_molecule_smallest', zh: '分子是保持物质化学性质的最小粒子',
    en: 'molecule keeps chemical property',
    text: '构成物质的分子是保持该物质化学性质的最小粒子',
    anchors: ['构成物质的分子是保持该物质化学性质的最小粒子'],
    form: '分子 → 保持化学性质的最小单位',
    calc: null,
    scope: '只对由分子构成的物质成立。铁由原子构成，没有分子。',
    up: ['molecule|分子'], about: 'molecule|分子',
    noCalcWhy: '这是概念不是公式 —— 它回答「分子是什么」，不回答「算多少」。硬塞一个 calc 会变成「问分子是什么时它想给你个数」。',
  },
  {
    id: 'chem_atom_indivisible', zh: '化学变化中原子不可分',
    en: 'atom is indivisible in chemical change',
    text: '在化学变化中，原子不能再分，它是化学变化中的最小粒子',
    anchors: ['原子不能再分', '化学变化中的最小粒子'],
    form: '化学变化：分子可分，原子不可分，只重新组合',
    def: ST('checkBalance', ['equation']),
    symbols: { equation: '化学方程式' },
    premises: ['equation(?e)'],
    concludes: ['balanced(?e)'],
    scope: '「不可分」限定在化学变化中。核反应里原子会分，那不是化学。',
    up: ['atom|原子'], about: 'atom|原子',
  },
  {
    id: 'chem_molecule_from_atoms', zh: '分子由原子构成',
    en: 'molecule is made of atoms',
    text: '分子是由原子构成的。有些分子由同种原子构成，如 1 个氧分子是由 2 个氧原子构成的',
    anchors: ['分子是由原子构成的', '由同种原子构成'],
    form: '分子 = 若干原子的组合',
    def: ST('moleculeAtoms', ['formula']),
    symbols: { formula: '化学式' },
    premises: ['formula(?f)'],
    concludes: ['atom_count(?f, ?sym, ?n)'],
    scope: '同种原子构成单质分子（O2），不同种构成化合物分子（CO2）。',
    up: ['molecule|分子'], about: 'molecule|分子',
  },
  {
    id: 'chem_particles_move', zh: '微观粒子不断运动且之间有间隔',
    en: 'particles move and have space between them',
    text: '微观粒子（如分子）总是在不断运动着...气体可压缩储存于钢瓶中，这是因为分子之间有间隔',
    anchors: ['总是在不断运动着', '分子之间有间隔'],
    form: '运动 + 间隔 → 扩散、压缩、热胀冷缩',
    calc: null,
    scope: '解释物理变化，不解释化学变化。',
    up: ['molecular_motion|分子热运动'], about: 'molecular_motion|分子热运动',
    noCalcWhy: '定性规律，没有可算的量。定量形式（扩散速率、状态方程）超出初中范围。',
  },
  {
    id: 'chem_symbol_means', zh: '元素符号的双重含义',
    en: 'element symbol means element and one atom',
    text: '元素符号表示一种元素，还表示这种元素的一个原子',
    anchors: ['元素符号表示一种', '还表示这种元素'],
    form: 'O = 氧元素（宏观）+ 1 个氧原子（微观）',
    def: ST('symbolMeaning', ['sym']),
    symbols: { sym: '元素符号' },
    premises: ['chemical_element(?s)'],
    concludes: ['means(?s, ?macro)', 'means(?s, ?micro)'],
    scope: '符号前加数字后只剩微观含义：2O 只表示 2 个氧原子，不能说 2 个氧元素。',
    up: ['chemical_element|元素'], about: 'chemical_element|元素',
  },
  {
    id: 'chem_formula_means', zh: '化学式表示物质元素组成和原子个数比',
    en: 'formula means substance, elements and ratio',
    text: '化学式表示一种物质、表示物质的元素组成，以及组成元素的原子个数比',
    anchors: ['化学式表示一种物质', '以及组成元素的原'],
    form: 'H2O = 水 + 氢氧两种元素 + 氢氧原子个数比 2:1',
    def: ST('moleculeAtoms', ['formula']),
    symbols: { formula: '化学式' },
    premises: ['formula(?f)'],
    concludes: ['atom_count(?f, ?sym, ?n)'],
    scope: '由离子构成的物质不存在分子，化学式只表示原子数的最简比。',
    up: ['chemical|化学物'], about: 'chemical|化学物',
  },
  {
    id: 'chem_valence_to_formula', zh: '化合价推化学式的根据',
    en: 'derive formula from valence',
    text: '应用化合价推求物质化学式的根据是：（1）这种化合物确实存在；（2）化合物各元素正、负化合价的代数和为 0',
    anchors: ['应用化合价推求物质化学式的根据', '正、负化合价的代数和为'],
    form: 'Σ(化合价 × 原子数) = 0',
    def: ST('formulaFromValence', ['posSym', 'posVal', 'negSym', 'negVal']),
    symbols: { posSym: '正价元素符号', posVal: '正价数', negSym: '负价元素符号', negVal: '负价数' },
    premises: ['valence(?p, ?pv)', 'valence(?n, ?nv)'],
    concludes: ['formula(?f)'],
    scope: '两个条件缺一不可 —— 代数和为 0 只保证「配得平」，不保证「存在」。后者是实验事实。',
    up: ['chemical_element|元素'], about: 'chemical_element|元素',
  },
  {
    id: 'chem_charge_equal', zh: '核电荷数等于质子数等于核外电子数',
    en: 'nuclear charge equals protons equals electrons',
    text: '原子核所带的正电荷数（核电荷数）就等于核内的质子数，也等于核外电子的数目',
    anchors: ['核电荷数', '也等于核外电子的数目'],
    form: 'Z = p = e',
    def: ST('protonsOf', ['sym']),
    symbols: { sym: '元素符号' },
    premises: ['chemical_element(?s)'],
    concludes: ['proton_number(?s, ?z)'],
    scope: '只对原子成立。离子不成立 —— 阴离子电子多于质子，阳离子相反。',
    up: ['atom|原子'], about: 'atom|原子',
  },
  {
    id: 'chem_mass_approx', zh: '相对原子质量约等于质子数加中子数',
    en: 'relative atomic mass approx protons plus neutrons',
    text: '构成原子的质子、中子的相对质量都约等于 1',
    anchors: ['构成原子的质子', '相对质量都约等于'],
    form: 'Ar ≈ p + n',
    def: ST('neutronsOf', ['sym']),
    symbols: { sym: '元素符号' },
    premises: ['chemical_element(?s)'],
    concludes: ['neutron_number(?s, ?n)'],
    scope: '电子质量约为质子的 1/1836，忽略不计。所以相对原子质量几乎全在核里。',
    up: ['atom|原子'], about: 'atom|原子',
  },
  {
    id: 'chem_outer_shell', zh: '最外层电子数决定得失电子倾向',
    en: 'outer shell electrons decide gain or lose',
    text: '钠、镁、铝等金属的原子最外层电子一般都少于 4 个，在化学反应中易失去电子；氯、氧、硫、磷等非金属的原子最外层电子一般都多于 4 个，在化学反应中，易得到电子',
    anchors: ['最外层电子一般都少于', '易失去电子', '最外层电子一般都多于', '易得到电子'],
    form: 'outer < 4 → 失电子；outer > 4 → 得电子',
    def: ST('valenceOf', ['sym']),
    symbols: { sym: '元素符号' },
    premises: ['chemical_element(?s)'],
    concludes: ['valence(?s, ?v)'],
    scope: '主族元素。过渡金属不适用 —— 铁铜锰的价态最外层规则给不出，只能查表。逆命题也不成立：硼最外层 3 个却是非金属。',
    up: ['atom|原子'], about: 'atom|原子',
  },
  {
    id: 'chem_stable_shell', zh: '稳定结构最外层八个电子',
    en: 'stable shell has eight outer electrons',
    text: '氖、氩等稀有气体不易与其他物质发生反应，化学性质比较稳定，它们的原子最外层都有 8 个电子（氦为 2 个电子），这样的结构被认为是一种相对稳定的结构',
    anchors: ['最外层都有', '稀有气体', '相对稳定的结构'],
    form: 'outer = 8，或（只有一层时）outer = 2',
    def: ST('outerElectronsOf', ['sym']),
    symbols: { sym: '元素符号' },
    premises: ['chemical_element(?s)'],
    concludes: ['outer_electrons(?s, ?n)'],
    scope: '这是「为什么元素要得失电子」的终点：趋于稳定结构。',
    up: ['chem_outer_shell|最外层电子数决定得失电子倾向'], about: 'atom|原子',
  },
  {
    id: 'chem_name_to_formula', zh: '化学式由名称编码的原子个数读出',
    en: 'formula is read out of its Chinese name',
    text: '课本命名系统：二氧化硫 = 二 氧 化 硫 → SO2；四氧化三铁 = Fe3O4',
    anchors: ['二氧化硫', '四氧化三铁'],
    form: '「n 氧化 m 某」→ 某mOn',
    def: ST('formulaFromName', ['zh']),
    symbols: { zh: '物质中文名' },
    premises: ['chemical(?x)'],
    concludes: ['formula(?x, ?f)'],
    scope: '只覆盖名字里编码了原子个数的（氧化物、氯化物）。氢氧化钠、硫酸铜这类含原子团的名字要先认原子团，不是纯数字解析。',
    up: ['chemical|化学物'], about: 'chemical|化学物',
    noCalcWhy: null,
  },

  /* ══════════ 价态解释链（17:01 主人问「要不要从四大基本力开始建」）══════════
   *
   * 这 5 条**不是算法**，是解释。它们回答「为什么是这个价」，不回答「算出什么」。
   * 所以走独立字段 explain，**不放进 def**：
   *   def 是「怎么算」，explain 是「为什么」。放一起，调用方会以为它可执行；
   *   而它一旦可执行就必然要读水合能、晶格能这些经验数据，必然要算浮点数
   *   —— 计算层就复活了。放进 explain 后 calcLaw 完全看不见它。
   *
   * chain 里引用的都是已存在的义原，可以顺着往上查。stops_at 写清哪里必须停
   * —— 这是 R-C25 的落点：不是「推不动了」，是「再往下要换学科」。
   *
   * 来源交代：课本九上**没有**这些内容（它是九年级，价态只到「表4-2 记住」）。
   * 这些来自高中选修《物质结构与性质》和无机化学常识。src 标 manual，
   * 不能伪装成从课本抽的。
   */
  {
    id: 'chem_why_multi_valence', zh: '多价元素为什么有多个化合价',
    en: 'why some elements have more than one valence',
    kind: '概念',
    form: '两条来路：多层电子可动（Fe/Cu/Mn/Sn）／价电子多于1可不同程度给出（C/N/S/Cl）',
    explain: {
      chain: ['energy_level|能级', 'ionization|电离', 'ion|离子'],
      body: [
        '化合价是「这个原子在化合物里给出或共用了几对电子」。多价有两条**完全不同的来路**，混了就会算错。',
        '',
        '**来路一：多层电子都能动（过渡金属、重 p 区）**',
        '  · Na：最外层 1 个，次外层 8 个全满 —— 只有那 1 个能动，所以只有 +1。',
        '  · Fe：最外层 4s² 之外，次外层 3d 还有 6 个没满 —— 两层都能动，所以有 +2 和 +3。',
        '  · 所以这条来路的多价出现在 Fe/Cu/Mn 和 Sn/Pb 上。',
        '',
        '**来路二：价电子本身多于 1，能被不同程度地记在氧账上（p 区主族）**',
        '  · C 有 4 个价电子 → +2（CO）、+4（CO₂）。',
        '  · N 有 5 个 → +1/+2/+3/+4/+5。',
        '  · S 有 6 个 → -2/+4/+6；Cl 有 7 个 → -1/+1/+3/+5/+7。',
        '  · 这条不需要「第二层电子」，只需要「给出去几个」。所以**最高正价 = 价电子数**。',
        '',
        '两条来路的共同点：**化合价数的是电子偏移，不是数键**。',
        '  · 所以 N 能到 +5 却只有 4 个键（第 4 个氧是配位键）；',
        '  · 所以 CO 里 C 是 +2，却比 +4 的 CO₂ 还难拆。',
        '',
        '分不清来路就会出错：拿「主族元素只有一个价」去套 N/S/Cl 全错，拿「3d 未满」去解释碳也全错。',
      ].join('\n'),
      stops_at: '到「哪一层能动能动几个」为止。再往下问「为什么 3d 比 4s 先填」「3d 到底参不参与成键」要量子力学和量子化学计算，超出中学化学，也不影响算化学式。',
      src_note: '课本九上未讲（九年级只要求记住表4-2）。来自高中选修《物质结构与性质》。',
    },
    up: ['chem_valence_to_formula|化合价推化学式的根据'],
    about: 'chem_valence_to_formula|化合价推化学式的根据',
    scope: '只解释「为什么有多个价」的两条来路，不回答「某个化合物里取哪个价」—— 后者是常见价态表的事。别把来路一的理由套到来路二上。',
    noCalcWhy: '这是解释链不是算法：它回答「为什么有多个价」，不回答「算出什么」。放进 calc 会迫使它读经验数据，计算层就复活了（R-C25）。',
  },
  {
    id: 'chem_why_fe_valence', zh: '铁为什么有正二和正三价',
    en: 'why iron shows +2 and +3',
    kind: '概念',
    form: 'Fe(3d⁶4s²) → 失 4s² 得 +2(3d⁶) → 再失一个 3d 得 +3(3d⁵ 半满)',
    explain: {
      chain: ['energy_level|能级', 'ionization|电离', 'ion|离子'],
      body: [
        'Fe 的电子排布是 3d⁶4s²。',
        '  · 先失 4s² 那两个 → Fe²⁺，剩下 3d⁶。',
        '  · 再从 3d 里失一个 → Fe³⁺，剩 3d⁵ —— **五个轨道各占一个、自旋平行，半满**。',
        '',
        '半满特别稳（电子互相避开、交换能低），所以 Fe³⁺ 一旦形成就不太愿意再变。',
        '这解释了两件事：',
        '  · 为什么铁有 +2 和 +3 两个价，而不是只有一个；',
        '  · 为什么 +3 的化合物（Fe₂O₃、FeCl₃）比 +2 的更常见 —— 半满更稳。',
        '',
        '反过来，Fe 不会有 +4：3d⁵ 已经半满，再拿走一个就破坏了这种稳定，代价太大。',
      ].join('\n'),
      stops_at: '「3d⁵ 半满更稳」是定性。**「水溶液里 +3 比 +2 稳定」这一步必须停** —— 那要水合能数据（Fe³⁺ 水合放热更多），是热力学的账，不是量子力学能给的。',
      src_note: '课本九上未讲。来自高中选修《物质结构与性质》+ 无机化学（半满规则、水合能）。',
    },
    up: ['chem_why_multi_valence|多价元素为什么有多个化合价'],
    about: 'chem_why_multi_valence|多价元素为什么有多个化合价',
    scope: '只解释 Fe。别推到别的元素上 —— Co 是 3d⁷4s²，Ni 是 3d⁸4s²，半满这条对它们不成立。',
    noCalcWhy: '解释链，不进 calc（R-C25）。',
  },
  {
    id: 'chem_why_cu_valence', zh: '铜为什么有正一和正二价',
    en: 'why copper shows +1 and +2',
    kind: '概念',
    form: 'Cu(3d¹⁰4s¹) → 失 4s¹ 得 +1(3d¹⁰ 全满) → 再失一个 3d 得 +2(3d⁹)',
    explain: {
      chain: ['energy_level|能级', 'ionization|电离', 'ion|离子'],
      body: [
        'Cu 的排布是 3d¹⁰4s¹ —— 注意 4s 只有 1 个电子，因为它「借」了一个去把 3d 填满。',
        '  · 失那 1 个 4s → Cu⁺，3d¹⁰ **全满**，很稳。',
        '  · 再从 3d 失一个 → Cu²⁺，3d⁹，破了一个满壳。',
        '',
        '这就产生一个有意思的结果：**固态里 +1 常见，水溶液里 +2 常见**。',
        '  · Cu₂O（氧化亚铜）、CuCl 是 +1 —— 晶格能撑得住全满的稳定；',
        '  · CuSO₄、CuCl₂ 是 +2 —— 水合时 Cu²⁺ 放热更多，把破壳的代价补回来了。',
        '',
        '所以「硫酸铜是 CuSO₄ 不是 Cu₂SO₄」这件事，根子不在名字里，在「哪种在水里更稳定」。',
      ].join('\n'),
      stops_at: '「水合能补回破壳代价」是定性。**要算「补回多少」必须停** —— 那是具体的水合焓数值，查表或量热，不是推的。',
      src_note: '课本九上未讲。来自高中选修 + 无机化学（3d 全满稳定性、水合焓）。',
    },
    up: ['chem_why_multi_valence|多价元素为什么有多个化合价'],
    about: 'chem_why_multi_valence|多价元素为什么有多个化合价',
    scope: '只解释 Cu。Ag 是 4d¹⁰5s¹，结构像但 +1 压倒性常见，不能照搬。',
    noCalcWhy: '解释链，不进 calc（R-C25）。',
  },
  {
    id: 'chem_why_mn_valence', zh: '锰为什么有正六和正七价',
    en: 'why manganese shows +6 and +7',
    kind: '概念',
    form: 'Mn(3d⁵4s²) → +7 是 3d 全空（最高价）→ +6 是 3d¹',
    explain: {
      chain: ['energy_level|能级', 'ionization|电离', 'ion|离子'],
      body: [
        'Mn 是 3d⁵4s²。把 4s² 和 3d⁵ 一共 7 个全给出去，就是 +7 —— **3d 全空**，',
        '这是锰的最高价，只有它能到（高锰酸根 MnO₄⁻）。',
        '',
        '少给一个就是 +6（锰酸根 MnO₄²⁻），3d 剩 1 个。',
        '',
        '这正好解释「高锰酸钾 KMnO₄ 是 +7、锰酸钾 K₂MnO₄ 是 +6」为什么名字要分：',
        '  · +7 是最高价 → 名字加「高」；',
        '  · +6 不是最高 → 不加，就叫锰酸。',
        '**「高」= 最高价，不是「高一点」** —— 这也是为什么锰酸钾不能取 +7（R-C23）。',
      ].join('\n'),
      stops_at: '「+7 是 3d 全空」能推。**「为什么锰酸根（+6）在水里会歧化成 +7 和 +4」必须停** —— 那要电极电势数据，是电化学的账。',
      src_note: '课本九上未讲。来自高中选修 + 无机化学（最高价规则、歧化反应）。',
    },
    up: ['chem_why_multi_valence|多价元素为什么有多个化合价'],
    about: 'chem_why_multi_valence|多价元素为什么有多个化合价',
    scope: '只解释 Mn。Cr 是 3d⁵4s¹ 结构不同，最高价 +6 而非 +7，不能照搬。',
    noCalcWhy: '解释链，不进 calc（R-C25）。',
  },
  {
    id: 'chem_why_sn_valence', zh: '锡为什么有正二和正四价',
    en: 'why tin shows +2 and +4',
    kind: '概念',
    form: 'Sn(5s²5p²) → 失 2 个 5p 得 +2 → 四个全失得 +4',
    explain: {
      chain: ['energy_level|能级', 'ionization|电离', 'ion|离子'],
      body: [
        'Sn 是 5s²5p²，价电子 4 个。',
        '  · 只失 5p² 那两个 → +2；',
        '  · 5s²5p² 四个全失 → +4（最高价）。',
        '',
        '按「能失就都失」的直觉，应该 +4 更常见。但 Sn 的 +2 相当稳定，',
        '这叫**惰性电子对效应**：5s² 那一对电子在重元素里被拉得很靠近核、',
        '不愿意参与成键，所以停在 +2 也很常见（SnCl₂ 氯化亚锡）。',
        '',
        '越往下的同族元素越明显：Sn 还有 +4 常见，Pb 就基本只剩 +2 了。',
      ].join('\n'),
      stops_at: '「5s² 惰性电子对」是定性。**要算「惰性到什么程度」必须停** —— 那要相对论效应计算，初中高中都不涉及。',
      src_note: '课本九上未讲。来自高中选修 + 无机化学（惰性电子对效应）。',
    },
    up: ['chem_why_multi_valence|多价元素为什么有多个化合价'],
    about: 'chem_why_multi_valence|多价元素为什么有多个化合价',
    scope: '只解释 Sn。C/Si 同族但没有惰性电子对效应，Si 只有 +4，不能照搬。',
    noCalcWhy: '解释链，不进 calc（R-C25）。',
  },

  /* ══════════ p 区主族的价态（18:55 主人「做起来吧」）══════════
   *
   * 这 5 条补的是「来路二」：价电子多于 1，能被不同程度地记在氧账上。
   * 和 Fe/Cu/Mn/Sn 那 4 条**不是一个机制** —— 那 4 条靠 d/s 层未满，
   * 这 5 条靠「价电子数本身就是最高正价」。
   *
   * 为什么值得建：这 5 个元素全在课本的根表里（硝酸根/硫酸根/碳酸根/磷酸根，
   * 加氯酸钾里的氯）。问「亚硫酸和硫酸差在哪」「高氯酸的高是什么意思」，
   * 答案就是这几条 —— 是**真的会被问到的**，不是为凑数建的死条目。
   */
  {
    id: 'chem_why_c_valence', zh: '碳为什么有正二和正四价',
    en: 'why carbon shows +2 and +4',
    kind: '概念',
    form: 'C(2s²2p²) → 4 个价电子 → 给 2 个得 +2(CO) → 全给得 +4(CO₂)',
    explain: {
      chain: ['chem_outer_shell|最外层电子数决定得失电子倾向',
              'chem_stable_shell|稳定结构最外层八个电子', 'ionization|电离'],
      body: [
        'C 的价电子是 2s²2p²，一共 4 个。',
        '  · 给 2 个 → +2（一氧化碳 CO）。',
        '  · 全给出去 → +4（二氧化碳 CO₂、碳酸 H₂CO₃、碳酸钙 CaCO₃）。',
        '',
        '碳是第二周期，只有 2s 2p 四个轨道，最多 4 个键 —— 所以最高就是 +4，',
        '不可能有 +5、+6。这一条整族都成立：硅最高也是 +4。',
        '',
        '有意思的是 CO：C 形式上 +2，但 CO 一点都不活泼 —— 能毒死人正是因为',
        '结合得太牢，血红蛋白抢不过它。原因是 C 和 O 之间是三键（一个 σ 两个 π），',
        '而且 O 还把一对孤对电子「借」给了 C。',
        '',
        '所以「氧化态低」不等于「不稳定」。这两件事要分开看。',
      ].join('\n'),
      stops_at: '「CO 里 C 是 +2 为什么还这么稳」必须停 —— 那要 σ 配位键和反馈 π 键，是分子轨道理论的内容，中学不涉及。',
      src_note: '课本九上未讲价态成因。来自高中必修（碳及其化合物）+ 无机化学（配位键、分子轨道）。',
    },
    up: ['chem_why_multi_valence|多价元素为什么有多个化合价'],
    about: 'chem_why_multi_valence|多价元素为什么有多个化合价',
    scope: '只解释 C。同族的 Si 也是 +4，但 Si 没有 +2（SiO 极不稳定），不能照搬。',
    noCalcWhy: '解释链，不进 calc（R-C25）。',
  },
  {
    id: 'chem_why_n_valence', zh: '氮为什么有从负三到正五这么多个价',
    en: 'why nitrogen ranges from -3 to +5',
    kind: '概念',
    form: 'N(2s²2p³) → 得 3 个得 -3 → 5 个价电子全记在氧账上得 +5（中间 +1/+2/+3/+4）',
    explain: {
      chain: ['chem_outer_shell|最外层电子数决定得失电子倾向',
              'chem_stable_shell|稳定结构最外层八个电子', 'ionization|电离'],
      body: [
        'N 的价电子是 2s²2p³，一共 5 个。',
        '  · 得 3 个 → N³⁻，-3（氮化镁 Mg₃N₂；氨 NH₃ 里的 N 也算 -3）。',
        '  · 全记在氧账上 → +5（硝酸 HNO₃、硝酸钠 NaNO₃）。',
        '',
        '中间那些不是「部分得失」，是和氧共用到什么程度：',
        '  · N₂O 是 +1，NO 是 +2，HNO₂ 亚硝酸是 +3，NO₂ 是 +4。',
        '',
        '这里有个容易卡住的地方：氮是第二周期，只有 2s 2p 四个轨道，最多 4 个键，',
        '那它怎么到 +5 的？',
        '**因为 +5 不需要 5 个键。** 硝酸里 N 是 3 个 σ + 1 个 π，第 4 个氧是配位键',
        '（氧把一对电子给氮），形式上 N 带正电、那个 O 带负电。氧化态数的是电子偏向谁，',
        '不是数键有几根。所以氮到 +5 并不违反八隅体。',
        '',
        '对照碳：C 有 4 个价电子、最高 +4；N 有 5 个、最高 +5。第二周期的 p 区元素',
        '都满足「最高正价 = 价电子数」，但它们靠的不是扩张八隅体，而是极性。',
      ].join('\n'),
      stops_at: '「硝酸里 N 到底是 5 根键还是 4 根键 + 形式电荷」必须停 —— 那要共振论和分子轨道，是大学无机的内容；而且不影响算化学式（硝酸根就是 NO₃⁻，N 就是 +5）。',
      src_note: '课本九上未讲。来自高中必修（氮及其化合物）+ 无机化学（八隅体、形式电荷、氧化态）。',
    },
    up: ['chem_why_multi_valence|多价元素为什么有多个化合价'],
    about: 'chem_why_multi_valence|多价元素为什么有多个化合价',
    scope: '只解释 N。同族的 P 能到 +5 是另一条理由（第三周期能扩张八隅体），别混。',
    noCalcWhy: '解释链，不进 calc（R-C25）。',
  },
  {
    id: 'chem_why_p_valence', zh: '磷为什么有负三、正三和正五价',
    en: 'why phosphorus shows -3, +3 and +5',
    kind: '概念',
    form: 'P(3s²3p³) → 得 3 个得 -3 → 3 个 p 电子给出得 +3 → 加 3s² 一对得 +5',
    explain: {
      chain: ['chem_outer_shell|最外层电子数决定得失电子倾向',
              'chem_stable_shell|稳定结构最外层八个电子', 'ionization|电离'],
      body: [
        'P 的价电子是 3s²3p³，一共 5 个 —— 和氮一样多，但价态表现不同。',
        '  · 得 3 个 → P³⁻，-3（磷化氢 PH₃、磷化钙 Ca₃P₂）。',
        '  · 把 3p³ 那 3 个给出去 → +3（三氧化二磷 P₂O₃、亚磷酸 H₃PO₃）。',
        '  · 再把 3s² 那一对也用上 → +5（五氧化二磷 P₂O₅、磷酸 H₃PO₄）。',
        '',
        '关键差别在这里：氮只有 2s 2p，用到 p 电子就到头了；磷是第三周期，有 3d 空着，',
        '3s² 那一对也能拿出去成键。所以磷有 +5，而氮的 +5 是靠配位键凑的（见氮那条）。',
        '',
        '「亚磷酸」是 +3、「磷酸」是 +5 —— 名字里的「亚」差的就是那一对 3s 电子用不用。',
      ].join('\n'),
      stops_at: '「亚磷酸 H₃PO₃ 到底是三元酸还是二元酸」必须停 —— 那要看羟基上还剩几个 H，是结构问题（有一个 H 直接连在 P 上、不电离），价态定不了它。',
      src_note: '课本九上未讲。来自高中必修（磷及其化合物）+ 无机化学。',
    },
    up: ['chem_why_multi_valence|多价元素为什么有多个化合价'],
    about: 'chem_why_multi_valence|多价元素为什么有多个化合价',
    scope: '只解释 P。N 同族但第二周期没有 3d，到 +5 的路径完全不同。',
    noCalcWhy: '解释链，不进 calc（R-C25）。',
  },
  {
    id: 'chem_why_s_valence', zh: '硫为什么有负二、正四和正六价',
    en: 'why sulfur shows -2, +4 and +6',
    kind: '概念',
    form: 'S(3s²3p⁴) → 得 2 个得 -2 → 给 4 个得 +4 → 6 个价电子全给得 +6',
    explain: {
      chain: ['chem_outer_shell|最外层电子数决定得失电子倾向',
              'chem_stable_shell|稳定结构最外层八个电子', 'ionization|电离'],
      body: [
        'S 的价电子是 3s²3p⁴，一共 6 个。',
        '  · 得 2 个 → S²⁻，-2（硫化氢 H₂S、硫化亚铁 FeS）。',
        '  · 给 4 个 → +4（二氧化硫 SO₂、亚硫酸 H₂SO₃、亚硫酸钠 Na₂SO₃）。',
        '  · 全给出去 → +6（三氧化硫 SO₃、硫酸 H₂SO₄）。',
        '',
        '所以「亚硫酸」和「硫酸」差的就是硫的价：+4 和 +6。名字里的「亚」正是这个意思',
        '—— 亚就是低一档。',
        '',
        '为什么常见只有 -2/+4/+6 三个，没有 +2、+5？不是「不能有」，是「不稳」：',
        '+4 和 +6 对应的氧化物（SO₂、SO₃）都是气态小分子，S=O 键能大，特别稳。',
        '中间的价态不是违反了规则，是找不到便宜的化合物。',
      ].join('\n'),
      stops_at: '「为什么偏偏 +4/+6 稳、+5 不稳」必须停 —— 那要 S=O 键能和 SO₂/SO₃ 的生成焓，是热力学数据，从电子排布推不出来。',
      src_note: '课本九上未讲。来自高中必修（硫及其化合物）+ 无机化学。',
    },
    up: ['chem_why_multi_valence|多价元素为什么有多个化合价'],
    about: 'chem_why_multi_valence|多价元素为什么有多个化合价',
    scope: '只解释 S。同族的 O 只有 -2（第二周期，没有 3d，扩不了八隅体），不能照搬。',
    noCalcWhy: '解释链，不进 calc（R-C25）。',
  },
  {
    id: 'chem_why_cl_valence', zh: '氯为什么有负一到正七这么多个价',
    en: 'why chlorine ranges from -1 to +7',
    kind: '概念',
    form: 'Cl(3s²3p⁵) → 得 1 个得 -1 → 7 个价电子全给出去得 +7（+1/+3/+5/+7）',
    explain: {
      chain: ['chem_outer_shell|最外层电子数决定得失电子倾向',
              'chem_stable_shell|稳定结构最外层八个电子', 'ionization|电离'],
      body: [
        'Cl 的价电子是 3s²3p⁵，一共 7 个。',
        '  · 得 1 个 → Cl⁻，-1。这是氯最常见的形态（食盐 NaCl、盐酸 HCl）。',
        '  · 全给出去 → +7（高氯酸 HClO₄、高氯酸钾 KClO₄）。',
        '  · 中间：+1 次氯酸 HClO、+3 亚氯酸 HClO₂、+5 氯酸 HClO₃。',
        '',
        '为什么氯能到 +7，而同族的氟只能 -1？',
        '氟是第二周期，只有 2s 2p，最多 4 个键，凑不出 7 根；氯是第三周期，',
        '3d 空着可以用（课本说法），能扩张到 7 根键。',
        '',
        '所以「高氯酸」的「高」不是随便加的 —— 它是这一族里最高价的那个，',
        '再加就超过价电子数了。这也是为什么「高锰酸钾」的「高」是同一个用法。',
      ].join('\n'),
      stops_at: '「3d 到底参不参与成键」必须停 —— 现代计算化学认为 3d 贡献很小，氯的高价更多靠强极性键。这一步要量子化学计算，且不影响「高氯酸是 +7」这个结论。',
      src_note: '课本九上未讲。来自高中必修（氯及其化合物）+ 无机化学（八隅体扩张、高价氯氧酸）。',
    },
    up: ['chem_why_multi_valence|多价元素为什么有多个化合价'],
    about: 'chem_why_multi_valence|多价元素为什么有多个化合价',
    scope: '只解释 Cl。F 同族但第二周期扩不了八隅体，只有 -1；Br/I 也有高价但化合物更少见。',
    noCalcWhy: '解释链，不进 calc（R-C25）。',
  },
];

/* ── 写入 ── */
let added = 0, updated = 0, skipped = [];
for (const r of REL) {
  const key = `${r.id}|${r.zh}`;
  const e = {
    zh: r.zh, en: r.en,
    kind: r.def ? '法则' : '概念',
    for_calc: r.def ? r.id : undefined,
    form: r.form,
    calc: r.calc ?? undefined,
    calc_fn: r.def ? r.def.fn : undefined,
    def: r.def ?? undefined,
    symbols: r.symbols,
    premises: r.premises,
    concludes: r.concludes,
    world: W,
    up: r.up,
    up_src: 'manual',
    about: r.about,
    text: r.text,
    anchors: r.anchors,
    scope: r.scope,
    explain: r.explain ?? undefined,
    note: [r.noCalcWhy ? `为什么没有 calc：${r.noCalcWhy}` : null,
           r.text ? `课本原文：${r.text}` : null,
           r.scope ? `边界：${r.scope}` : null,
           r.explain ? `解释链依据：${r.explain.chain.join(' → ')}\n到哪停：${r.explain.stops_at}\n来源：${r.explain.src_note}` : null,
           '2026-11-24 建（主人「建到本体了，符号系统里建立了吗」）'].filter(Boolean).join('\n\n'),
    src: 'manual',
    verified: '2026-11-24',
  };
  for (const k of Object.keys(e)) if (e[k] === undefined) delete e[k];
  /* 整体替换而不是 merge：merge 会把上一版的 calc 字符串留着 ——
   *   calc 是「可求值表达式」语义，塞过中文描述就会一直留在库里被解析。
   *   这 14 条都是本脚本生成的，整体覆盖没有副作用。 */
  if (E[key]) { updated++; } else { added++; }
  E[key] = e;
  if (!r.def && !r.noCalcWhy) skipped.push(r.id);
}

d.count = Object.keys(E).length;
fs.writeFileSync(P, JSON.stringify(d, null, 1));

console.log(`新增 ${added} 条，更新 ${updated} 条，总 ${d.count}`);
console.log('无 calc 的概念义原（必须写明为什么）:', REL.filter(r => !r.def).map(r => r.id).join(', ') || '无');
if (skipped.length) console.log('⚠ 缺 noCalcWhy:', skipped.join(', '));
