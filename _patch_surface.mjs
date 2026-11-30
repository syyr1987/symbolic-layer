/**
 * 曲面体义原补丁 —— 球、圆锥、圆柱、圆台、旋转体。
 *
 * 为什么要这个补丁：
 *   库里本来就有 23 条 solid_ 义原，但其中 6 条面积体积公式的 calc 漏了 π
 *   （圆柱体积写 r*r*h，算出来比真值小 π 倍，而且不报错），
 *   剩下 17 条只有 form + calc、没有 premises/concludes —— 那是「公式卡」，
 *   不是法则。lawsFrom 见到没有 concludes 的直接 continue，引擎压根看不见它们。
 *
 *   所以这里做两件事：
 *     ① 把公式卡补成完整法则（premises → concludes + build + calc）
 *     ② 补上曲面体原本没有的概念义原和法则
 *
 * 谓词设计：
 *   曲面体没有棱，structureFacts 那套（in / perp_lp / meet / tri）全都用不上。
 *   它们要的是自己的谓词：sphere(O,R)、cone(P,O,r,h)、cyl(O,O1,r,h)、frustum(...)。
 *   这些谓词的参数里既有「点名」（P、O）又有「数值」（r、h）——
 *   和 len(A, B, 2) 是同一种形态，引擎的 unify 本来就支持，不用改推理机。
 *
 * 为什么 ?P、?O 要出现在每一个导出量的谓词里：
 *   它是联结键。vol_cone(P, O, v) 和 lat_cone(P, O, s) 靠 (P, O) 认出「同一个圆锥」。
 *   不放的话，两个圆锥的体积和侧面积会串到一起，而且串了也不报错。
 */

import fs from 'fs';

const P = new URL('./core/sememes.json', import.meta.url);
const J = JSON.parse(fs.readFileSync(P, 'utf8'));
const E = J.entries;

const put = (k, v) => { E[k] = v; };
const get = k => Object.entries(E).find(([kk]) => kk === k || kk.startsWith(k + '|'))?.[1] || null;
const getKey = k => Object.keys(E).find(kk => kk === k || kk.startsWith(k + '|')) || null;

/* ══════════════════════════════════════════════════════════
 * 一、概念义原 —— 写「这是什么」，不参与推理
 *
 * 这几条没有 premises/concludes，lawsFrom 会跳过它们。
 * 它们的作用是让「球」「母线」这些词在义原树里有位置、有释义 ——
 * 一个系统如果只会算 V=πr²h/3 却不知道「圆锥的母线是什么」，
 * 那不是懂了圆锥，是背了公式。
 * ══════════════════════════════════════════════════════════ */

put('solid_sphere|球', {
  zh: '球', en: 'sphere',
  up: ['solid_figure|立体图形'],
  world: 'science:math', src: 'manual',
  form: '球面 = { P | |PO| = R }，球心 O，半径 R；球面所围成的几何体叫球',
  note: [
    '球和别的立体图形不一样：它没有顶点，也没有棱。所以「球有几个面」这种问题问得不对 ——',
    '球只有一个面（球面），而那个面上没有任何一条直线段。',
    '',
    '由此带来两件事：',
    '① 球的任何平面截面都是圆。过球心的是大圆（半径 = R），不过球心的是小圆（半径 r = √(R²−d²)，d 是球心到截面的距离）。',
    '   这条不是定理推出来的，是「到定点距离相等」这个定义的直接后果：截面上每点到球心的距离都是 R，',
    '   而它们在同一个平面上，所以到那个平面上的垂足距离都相等 —— 那就是圆。',
    '② 球面上任意两点间的最短路径是大圆弧。这条不证，它需要变分法，',
    '   但它是「球」这个概念的一部分 —— 说「球面上两点的距离」时说的就是这个，不是直线距离。',
    '',
    '外接球和内切球是两个方向：外接球是「图形在球里面」，内切球是「球在图形里面」。',
    '正方体两个都有（R=√3a/2、r=a/2），长方体只有外接球（内切球要求三个方向长度相等，只有正方体满足）。',
  ].join('\n'),
  role: 'prop',
});

put('solid_cone_concept|圆锥', {
  zh: '圆锥', en: 'cone',
  up: ['solid_figure|立体图形', 'solid_of_revolution|旋转体'],
  world: 'science:math', src: 'manual',
  form: '以直角三角形的一条直角边所在直线为轴旋转一周形成的几何体；顶点 P、底面圆心 O、底面半径 r、高 h = |PO|',
  note: [
    '圆锥有两种定义法，两种都要知道，因为它们给的是不同的东西：',
    '',
    '① 旋转法：直角三角形绕一条直角边转一圈。这个定义直接给出「所有母线等长」——',
    '   因为母线是斜边转出来的，斜边长度从头到尾没变过。',
    '② 集合法：顶点 P 与底面圆上每一点的连线段的集合。这个定义直接给出「底面是圆」。',
    '',
    '两个定义的交集才是圆锥。只用旋转法会漏掉「底面是圆」这件事（要另证），',
    '只用集合法会漏掉「母线等长」（要另证）。所以两条都写在 note 里，',
    '推理时按需要选一条 —— 这是「一个概念有多种刻画」的正常情形，不是重复。',
    '',
    '轴 PO 垂直于底面，这不是推出来的，是旋转法定义的一部分：',
    '轴就是那条直角边，而直角边垂直于另一条直角边，另一条直角边扫出来的正是底面。',
    '',
    '轴截面是等腰三角形：底边 2r，两腰都是 l，高 h。',
    '展开图是扇形：半径 l，弧长 2πr，圆心角 2πr/l（弧度）。',
  ].join('\n'),
  role: 'prop',
});

put('solid_generatrix|母线', {
  zh: '母线', en: 'generatrix',
  up: ['solid_of_revolution|旋转体'],
  world: 'science:math', src: 'manual',
  form: '旋转体中，绕轴旋转生成曲面的那条线段（或曲线）叫母线',
  note: [
    '母线是旋转体特有的概念。它描述的不是「图形的一部分」，而是「图形怎么被造出来的」——',
    '一个圆台，你可以把它看成「梯形绕腰转出来的」，那条腰就是母线；',
    '也可以把它看成「两个平行圆之间的曲面」，这时候没有母线。',
    '',
    '在圆锥里，母线特指顶点到底面圆周上任一点的线段。所有母线等长，长度 l = √(r²+h²)。',
    '在圆柱里，母线特指上底圆周到下底圆周的对应线段。所有母线等长且平行于轴，长度就是 h。',
    '在圆台里，母线是连接两底圆周对应点的线段，长度 l = √((r₁−r₂)²+h²)。',
    '',
    '注意圆台的母线公式和圆锥不一样：圆锥的两端有一个半径是 0（顶点），',
    '所以 √((r−0)²+h²) = √(r²+h²) 自动退化成圆锥公式。',
    '这不是巧合 —— 圆锥本来就是 r₂=0 的圆台。公式统一了，代码却常常写成两份，那才是问题。',
  ].join('\n'),
  role: 'prop',
});

put('solid_axis_rev|旋转轴', {
  zh: '旋转轴', en: 'axis of revolution',
  up: ['solid_of_revolution|旋转体'],
  world: 'science:math', src: 'manual',
  form: '旋转体绕之旋转的那条直线叫旋转轴',
  note: [
    '轴的地位很特殊：它在旋转体内部（圆锥、圆柱、圆台都是），但不属于曲面本身。',
    '轴上的点在旋转时不动 —— 它们是唯一的不动点。这条性质有用：',
    '求旋转体的截面时，过轴的截面（轴截面）总是对称的，因为轴左右两边是镜像。',
    '',
    '轴垂直于底面这件事，圆锥、圆柱、圆台都成立，但理由不同：',
    '圆锥和圆柱是「底面由垂直于轴的方向扫出来」，圆台同理。',
    '所以这不是定理，是定义的直接后果 —— 写进事实层，不要当结论去推。',
  ].join('\n'),
  role: 'prop',
});

/* ══════════════════════════════════════════════════════════
 * 二、法则 —— 每条都要能算
 *
 * 格式约束（照 coord_ang 那条抄的）：
 *   premises 里的变量 ?x 由 unify 绑定；build 里的 calc(id, ?a, ?b) 按 symbols 键序传参。
 *   symbols 的键序 = calc 的参数顺序，写错了会立刻错得明显（数值不对），不会静默通过。
 * ══════════════════════════════════════════════════════════ */

const law = (o) => ({ world: 'science:math', src: 'manual', guard: 'none', role: 'prop', ...o });

/* ── 球 ── */

put('solid_sphere_point_dist|球面上点到球心的距离等于半径', law({
  zh: '球面上点到球心的距离等于半径',
  en: 'distance from a point on a sphere to its center equals the radius',
  up: ['solid_sphere|球'],
  form: 'P 在球面(O, R)上  =>  |PO| = R',
  premises: ['on_sphere(?p, ?o, ?r)'],
  concludes: 'len(?p, ?o, ?r)',
  for_calc: 'solid_sphere_point_dist',
  build: { '?r': 'calc(solid_sphere_point_dist, ?r)' },
  symbols: { r: 'r' },
  calc: 'r',
  about: 'len|长度',
  note: [
    '这不是定理，是把定义拆开写。on_sphere(P,O,R) 说的就是「P 到 O 的距离是 R」，',
    'len(P,O,R) 说的也是这件事，只是换了个谓词。',
    '',
    '为什么还要拆：len 是几何层的基础谓词，勾股、相似、三角不等式全都挂在它上面；',
    'on_sphere 是曲面层的谓词。不搭这座桥，曲面上的点就进不了任何长度推理。',
    '',
    'calc 是恒等 r —— 这条法则不算任何东西，它只是换写法。',
    '写 calc 而不是留空，是因为引擎对「有 build 但没 calc」的法则会抛错。',
  ].join('\n'),
}));

put('solid_sphere_section|球的截面半径', law({
  zh: '球的截面半径',
  en: 'radius of a plane section of a sphere',
  up: ['solid_sphere|球', 'solid_section_plane|截面'],
  form: 'r = √(R² − d²)，d 为球心到截面的距离',
  premises: ['sphere(?o, ?R)', 'sec_dist(?o, ?d)'],
  concludes: 'sec_r(?o, ?d, ?r)',
  for_calc: 'solid_sphere_section',
  build: { '?r': 'calc(solid_sphere_section, ?R, ?d)' },
  symbols: { R: 'R', d: 'd' },
  calc: 'sqrt(R*R - d*d)',
  assume: ['R*R - d*d >= 0'],
  about: 'len|长度',
  note: [
    '勾股定理的一次应用，但方向容易被记错：R 是斜边，不是直角边。',
    '截面圆心记作 O′，则 OO′ ⊥ 截面，|OO′| = d，截面上任一点 P 满足 |O′P| = r。',
    '三角形 OO′P 在 O′ 处是直角，所以 R² = d² + r²。',
    '',
    'd = 0 时 r = R，是大圆；d = R 时 r = 0，截面退化成切点（球与平面相切）。',
    'assume 挡住 d > R —— 那时候平面和球不相交，没有截面，硬算会得到 sqrt(负数) = NaN。',
    '',
    '注意这里给的是 r，不是 r²。r² 是有理数（R²−d²），r 常常带根号。',
    '精确层能保留 sqrt 形式，所以开方不丢精度 —— 但前提是 R、d 本身是精确值。',
  ].join('\n'),
}));

put('solid_sphere_volume|球的体积', law({
  zh: '球的体积',
  en: 'volume of a sphere',
  up: ['solid_sphere|球'],
  form: 'V = 4πR³/3',
  premises: ['sphere(?o, ?R)'],
  concludes: 'vol_sphere(?o, ?v)',
  for_calc: 'solid_sphere_volume',
  build: { '?v': 'calc(solid_sphere_volume, ?R)' },
  symbols: { R: 'R' },
  calc: '4*pi*R^3/3',
  about: 'volume|体积',
  note: [
    'V = 4πR³/3。这个公式的来历是积分（把球切成薄片，每片是圆盘，圆盘半径 √(R²−x²)），',
    '中学不要求推，要求会用。但「为什么是 R³ 不是 R²」值得说一句：',
    '体积是三维量，缩放 λ 倍时体积变 λ³ 倍 —— 所以任何体积公式里，长度的指数必须是 3。',
    '这个检查很便宜，能挡住「V = 4πR²/3」这类抄错。',
    '',
    '表面积是 4πR²（R² 而不是 R³），因为面积是二维量。',
    '两者有个漂亮的关系：V′ = S —— 体积对 R 求导正好是表面积。',
    '这不是巧合：球壳体积 dV = S·dR，一层薄壳的体积就是表面积乘厚度。',
    '所以「V = 4πR³/3、S = 4πR²」这两个公式只能记住一个，另一个求导/积分就有。',
  ].join('\n'),
}));

put('solid_sphere_area|球的表面积', law({
  zh: '球的表面积',
  en: 'surface area of a sphere',
  up: ['solid_sphere|球'],
  form: 'S = 4πR²',
  premises: ['sphere(?o, ?R)'],
  concludes: 'area_sphere(?o, ?s)',
  for_calc: 'solid_sphere_area',
  build: { '?s': 'calc(solid_sphere_area, ?R)' },
  symbols: { R: 'R' },
  calc: '4*pi*R*R',
  about: 'area|面积',
  note: [
    'S = 4πR²。注意是 4 倍的大圆面积，不是 2 倍 —— 这个 4 常常被记成 2。',
    '直观理由：球的表面积正好等于它「投影到外接圆柱侧面」的面积，',
    '而那个圆柱侧面展开是矩形，宽 2πR、高 2R，面积 4πR²。阿基米德就是这么算的。',
  ].join('\n'),
}));

/* ── 圆锥 ── */

put(getKey('solid_cone_slant'), law({
  zh: '圆锥的母线',
  en: 'slant height of a cone',
  up: ['solid_generatrix|母线', 'solid_cone_concept|圆锥'],
  form: 'l = √(r² + h²)',
  premises: ['cone(?p, ?o, ?r, ?h)'],
  concludes: 'slant_cone(?p, ?o, ?l)',
  for_calc: 'solid_cone_slant',
  build: { '?l': 'calc(solid_cone_slant, ?r, ?h)' },
  symbols: { r: 'r', h: 'h' },
  calc: 'sqrt(r*r + h*h)',
  about: 'len|长度',
  note: [
    '勾股定理：轴 PO ⊥ 底面，所以 PO ⊥ 底面内任意一条过 O 的直线。',
    '取底面圆周上一点 A，三角形 POA 在 O 处是直角，|OA| = r、|OP| = h，',
    '所以母线 l = |PA| = √(r² + h²)。',
    '',
    '这条法则的结论是「母线长」，不是「某条具体母线的长度」——',
    '因为所有母线等长，写哪条都一样。等长这件事本身来自旋转法定义（见 solid_cone_concept），',
    '不是从这条公式推出来的；这条公式只是把那个共同长度算出来。',
  ].join('\n'),
}));

put(getKey('solid_cone_volume'), law({
  zh: '圆锥的体积',
  en: 'volume of a cone',
  up: ['solid_cone_concept|圆锥'],
  form: 'V = πr²h/3',
  premises: ['cone(?p, ?o, ?r, ?h)'],
  concludes: 'vol_cone(?p, ?o, ?v)',
  for_calc: 'solid_cone_volume',
  build: { '?v': 'calc(solid_cone_volume, ?r, ?h)' },
  symbols: { r: 'r', h: 'h' },
  calc: 'pi*r*r*h/3',
  about: 'volume|体积',
  note: [
    'V = πr²h/3。那个 1/3 是关键 —— 同底等高的圆锥体积是圆柱的三分之一。',
    '',
    '2026-11-20 修：这条原来的 calc 是 `r * r * h / 3`，漏了 π。',
    '算出来的数比真值小 π 倍（r=1,h=2 时得 0.667，真值是 2.094），',
    '而且不报错、不抛异常 —— 一个看着像答案的数。',
    '漏的原因是这批公式卡当初按「系数」写，π 被当成「单位」留在 form 里没进 calc。',
    '这个约定没写下来，于是就成了缺陷。现在 calc 一律写全，form 里有什么 calc 里就有什么。',
  ].join('\n'),
}));

put(getKey('solid_cone_side'), law({
  zh: '圆锥的侧面积',
  en: 'lateral area of a cone',
  up: ['solid_cone_concept|圆锥'],
  form: 'S侧 = πrl',
  premises: ['cone(?p, ?o, ?r, ?h)', 'slant_cone(?p, ?o, ?l)'],
  concludes: 'lat_cone(?p, ?o, ?s)',
  for_calc: 'solid_cone_side',
  build: { '?s': 'calc(solid_cone_side, ?r, ?l)' },
  symbols: { r: 'r', l: 'l' },
  calc: 'pi*r*l',
  about: 'area|面积',
  note: [
    'S侧 = πrl。推导靠展开图：侧面展开成扇形，半径是母线 l，弧长是底面周长 2πr。',
    '扇形面积 = (1/2)·弧长·半径 = (1/2)·2πr·l = πrl。',
    '',
    '前提里同时要 cone 和 slant_cone —— 因为 πrl 里的 l 不是 cone 的参数，',
    '得先由 solid_cone_slant 算出来。这是一条组合法则：它不自己算 l，只等 l 就位。',
    '',
    '2026-11-20 修：原来 calc 是 `r * l`，漏了 π。',
  ].join('\n'),
}));

put(getKey('solid_cone_surface'), law({
  zh: '圆锥的全面积',
  en: 'total surface area of a cone',
  up: ['solid_cone_concept|圆锥'],
  form: 'S全 = πr² + πrl = πr(r + l)',
  premises: ['cone(?p, ?o, ?r, ?h)', 'slant_cone(?p, ?o, ?l)'],
  concludes: 'tot_cone(?p, ?o, ?s)',
  for_calc: 'solid_cone_surface',
  build: { '?s': 'calc(solid_cone_surface, ?r, ?l)' },
  symbols: { r: 'r', l: 'l' },
  calc: 'pi*r*(r + l)',
  about: 'area|面积',
  note: [
    'S全 = S底 + S侧 = πr² + πrl = πr(r+l)。',
    '提公因式写成 πr(r+l) 不只是为了好看：它把「底面积 + 侧面积」压成一个乘法，',
    '少一次加法，也少一个「π 乘两次」的抄错机会。',
    '',
    '2026-11-20 修：原来 calc 是 `r*r + r*l`，两处都漏了 π。',
  ].join('\n'),
}));

/* ── 圆柱 ── */

put('solid_cylinder_concept|圆柱', law({
  zh: '圆柱', en: 'cylinder',
  up: ['solid_figure|立体图形', 'solid_of_revolution|旋转体'],
  form: '以矩形的一边所在直线为轴旋转一周形成的几何体；下底心 O、上底心 O₁、底面半径 r、高 h = |OO₁|',
  note: [
    '圆柱是矩形绕一条边转出来的。这条定义直接给出三件事：',
    '① 母线平行于轴，且长度都等于 h（矩形那条对边从头到尾没变）；',
    '② 母线垂直于底面（矩形的邻边互相垂直，扫出来就是垂直）；',
    '③ 两个底面是全等的圆。',
    '',
    '轴截面是矩形：宽 2r，高 h。',
    '侧面展开也是矩形：宽 2πr（底面周长），高 h。',
    '注意「轴截面」和「侧面展开」都是矩形，但边长不一样 —— 前者是 2r，后者是 2πr。',
    '这两个数经常被混，混了以后面积会差 π 倍。',
  ].join('\n'),
  role: 'prop',
}));

put(getKey('solid_cylinder_volume'), law({
  zh: '圆柱的体积',
  en: 'volume of a cylinder',
  up: ['solid_cylinder_concept|圆柱'],
  form: 'V = πr²h',
  premises: ['cyl(?o, ?o1, ?r, ?h)'],
  concludes: 'vol_cyl(?o, ?o1, ?v)',
  for_calc: 'solid_cylinder_volume',
  build: { '?v': 'calc(solid_cylinder_volume, ?r, ?h)' },
  symbols: { r: 'r', h: 'h' },
  calc: 'pi*r*r*h',
  about: 'volume|体积',
  note: [
    'V = πr²h = 底面积 × 高。没有 1/3，因为圆柱是棱柱的极限情形，棱柱体积就是底面积乘高。',
    '',
    '2026-11-20 修：原来 calc 是 `r * r * h`，漏了 π。',
  ].join('\n'),
}));

put(getKey('solid_cylinder_side'), law({
  zh: '圆柱的侧面积',
  en: 'lateral area of a cylinder',
  up: ['solid_cylinder_concept|圆柱'],
  form: 'S侧 = 2πrh',
  premises: ['cyl(?o, ?o1, ?r, ?h)'],
  concludes: 'lat_cyl(?o, ?o1, ?s)',
  for_calc: 'solid_cylinder_side',
  build: { '?s': 'calc(solid_cylinder_side, ?r, ?h)' },
  symbols: { r: 'r', h: 'h' },
  calc: '2*pi*r*h',
  about: 'area|面积',
  note: [
    'S侧 = 2πrh。侧面展开是矩形，宽 2πr、高 h。',
    '',
    '2026-11-20 修：原来 calc 是 `2 * r * h`，漏了 π。',
  ].join('\n'),
}));

put(getKey('solid_cylinder_surface'), law({
  zh: '圆柱的全面积',
  en: 'total surface area of a cylinder',
  up: ['solid_cylinder_concept|圆柱'],
  form: 'S全 = 2πr² + 2πrh = 2πr(r + h)',
  premises: ['cyl(?o, ?o1, ?r, ?h)'],
  concludes: 'tot_cyl(?o, ?o1, ?s)',
  for_calc: 'solid_cylinder_surface',
  build: { '?s': 'calc(solid_cylinder_surface, ?r, ?h)' },
  symbols: { r: 'r', h: 'h' },
  calc: '2*pi*r*(r + h)',
  about: 'area|面积',
  note: [
    'S全 = 2πr² + 2πrh = 2πr(r+h)。两个底面，所以底面积要乘 2。',
    '',
    '2026-11-20 修：原来 calc 是 `2*r*r + 2*r*h`，两处都漏了 π。',
  ].join('\n'),
}));

put('solid_cylinder_gen|圆柱的母线长等于高', law({
  zh: '圆柱的母线长等于高',
  en: 'generatrix of a cylinder equals its height',
  up: ['solid_generatrix|母线', 'solid_cylinder_concept|圆柱'],
  form: '圆柱的母线平行于轴，长度等于 h',
  premises: ['cyl(?o, ?o1, ?r, ?h)'],
  concludes: 'gen_cyl(?o, ?o1, ?h)',
  for_calc: 'solid_cylinder_gen',
  build: { '?h': 'calc(solid_cylinder_gen, ?h)' },
  symbols: { h: 'h' },
  calc: 'h',
  about: 'len|长度',
  note: [
    '恒等变换，但值得单列一条 —— 因为「圆柱的母线」和「圆锥的母线」在解题时被当成同一个词用，',
    '算法却完全不同：圆柱的是 h（不用算），圆锥的是 √(r²+h²)（要算）。',
    '如果只写一条「母线」法则，就得在里面分支判类型，那是把两个概念糊成一个。',
    '分开写，谓词不同（gen_cyl / slant_cone），谁也认不错。',
  ].join('\n'),
}));

/* ── 圆台 ── */

put('solid_frustum_concept|圆台', law({
  zh: '圆台', en: 'frustum of a cone',
  up: ['solid_figure|立体图形', 'solid_of_revolution|旋转体'],
  form: '用平行于圆锥底面的平面截圆锥，截面与底面之间的部分；下底半径 r₁、上底半径 r₂、高 h',
  note: [
    '圆台是圆锥被平行于底面的平面截掉顶部之后剩下的部分。',
    '所以它天然带着圆锥的血统：把上底半径缩到 0，圆台就变回圆锥。',
    '',
    '这个「退化关系」很有用，能当检查用：',
    '任何圆台公式，令 r₂ = 0 都应该退化成圆锥公式。',
    '母线：√((r₁−r₂)²+h²) → √(r₁²+h²) ✓',
    '体积：πh(r₁²+r₁r₂+r₂²)/3 → πr₁²h/3 ✓',
    '侧面积：π(r₁+r₂)l → πr₁l ✓',
    '退化不过去，就说明公式写错了。这是最便宜的自检。',
  ].join('\n'),
  role: 'prop',
}));

put('solid_frustum_slant|圆台的母线', law({
  zh: '圆台的母线',
  en: 'slant height of a frustum',
  up: ['solid_generatrix|母线', 'solid_frustum_concept|圆台'],
  form: 'l = √((r₁ − r₂)² + h²)',
  premises: ['frustum(?o, ?o1, ?r1, ?r2, ?h)'],
  concludes: 'slant_frustum(?o, ?o1, ?l)',
  for_calc: 'solid_frustum_slant',
  build: { '?l': 'calc(solid_frustum_slant, ?r1, ?r2, ?h)' },
  symbols: { r1: 'r1', r2: 'r2', h: 'h' },
  calc: 'sqrt((r1-r2)*(r1-r2) + h*h)',
  about: 'len|长度',
  note: [
    '把母线平移到一个过轴的平面里看：它和轴、和两个半径差构成直角三角形。',
    '竖直边是 h，水平边是 r₁ − r₂（不是 r₁ + r₂ —— 母线是「同一侧」上下两点的连线，',
    '两侧的差才是半径差）。斜边就是 l。',
    '',
    'r₂ = 0 时退化成圆锥的 √(r₁²+h²)。这个退化是检验公式对不对的最快办法。',
  ].join('\n'),
}));

put('solid_frustum_volume|圆台的体积', law({
  zh: '圆台的体积',
  en: 'volume of a frustum',
  up: ['solid_frustum_concept|圆台'],
  form: 'V = πh(r₁² + r₁r₂ + r₂²)/3',
  premises: ['frustum(?o, ?o1, ?r1, ?r2, ?h)'],
  concludes: 'vol_frustum(?o, ?o1, ?v)',
  for_calc: 'solid_frustum_volume',
  build: { '?v': 'calc(solid_frustum_volume, ?r1, ?r2, ?h)' },
  symbols: { r1: 'r1', r2: 'r2', h: 'h' },
  calc: 'pi*h*(r1*r1 + r1*r2 + r2*r2)/3',
  about: 'volume|体积',
  note: [
    'V = πh(r₁² + r₁r₂ + r₂²)/3。',
    '',
    '推导：大圆锥体积减小圆锥体积。设截去的小圆锥高 h′，则 h′/(h′+h) = r₂/r₁，',
    '解出 h′ = hr₂/(r₁−r₂)，代进去化简就得到这个式子。',
    '',
    '这个式子有个结构值得看：r₁² + r₁r₂ + r₂² 是「三项平方和」，',
    '和 (r₁−r₂)(r₁²+r₁r₂+r₂²) = r₁³ − r₂³ 这个立方差公式共用中间那三项。',
    '这不是巧合 —— 圆台体积本质上是「半径的三次方差」，和圆锥体积正比于 r³ 是同一件事。',
    '',
    '退化检查：r₂ = 0 → πh·r₁²/3 ✓；r₂ = r₁ → πh·3r₁²/3 = πr₁²h ✓（变成圆柱）。',
  ].join('\n'),
}));

put('solid_frustum_side|圆台的侧面积', law({
  zh: '圆台的侧面积',
  en: 'lateral area of a frustum',
  up: ['solid_frustum_concept|圆台'],
  form: 'S侧 = π(r₁ + r₂)l',
  premises: ['frustum(?o, ?o1, ?r1, ?r2, ?h)', 'slant_frustum(?o, ?o1, ?l)'],
  concludes: 'lat_frustum(?o, ?o1, ?s)',
  for_calc: 'solid_frustum_side',
  build: { '?s': 'calc(solid_frustum_side, ?r1, ?r2, ?l)' },
  symbols: { r1: 'r1', r2: 'r2', l: 'l' },
  calc: 'pi*(r1 + r2)*l',
  about: 'area|面积',
  note: [
    'S侧 = π(r₁+r₂)l。展开是扇环：大扇形面积减小扇形面积。',
    '扇环面积 = (1/2)·(上弧长 + 下弧长)·母线 = (1/2)·(2πr₁ + 2πr₂)·l = π(r₁+r₂)l。',
    '',
    '这个公式可以看成「中位线周长 × 母线」：中位线半径是 (r₁+r₂)/2，',
    '周长 2π·(r₁+r₂)/2 = π(r₁+r₂)，乘 l 就是侧面积。',
    '也就是说圆台侧面展开后，面积等于「中间那一圈」的周长乘母线 ——',
    '和梯形面积 = 中位线 × 高 是同一个结构。',
  ].join('\n'),
}));

/* ── 旋转体 ── */

put(getKey('solid_of_revolution'), law({
  zh: '旋转体',
  en: 'solid of revolution',
  up: ['solid_figure|立体图形'],
  form: '平面图形绕它所在平面内的一条直线旋转一周形成的几何体；那条直线叫轴，被旋转的边界叫母线',
  premises: ['rev(?a, ?b)', 'on_gen(?x, ?a, ?b, ?d)'],
  concludes: 'orbit_r(?x, ?a, ?b, ?d)',
  for_calc: 'solid_of_revolution',
  build: { '?d': 'calc(solid_of_revolution, ?d)' },
  symbols: { d: 'd' },
  calc: 'd',
  note: [
    '旋转体的核心性质只有一条：母线上每个点到轴的距离，就是它在旋转时画出的那个圆的半径。',
    '绕一圈，这个点画出一个圆；换个点，画出另一个圆；所有这些圆都垂直于轴、圆心都在轴上。',
    '',
    '这条性质能解释前面所有公式：',
    '· 圆柱侧面 = 母线（平行于轴）绕轴转，每个点到轴距离都是 r，扫出一圈圈半径 r 的圆，堆成侧面',
    '· 圆锥侧面 = 母线（与轴成角）绕轴转，到轴距离从 0 线性变到 r，扫出的圆半径线性增大',
    '· 圆台侧面 = 同样的道理，只是两端半径都不是 0',
    '',
    '所以 vol / lat_area 那些公式不是各自独立的记忆点，',
    '它们都是这一条性质在不同母线形状下的展开 —— 母线是直线段时是圆柱/圆锥/圆台，',
    '母线是曲线时是更一般的旋转体（比如抛物线绕轴转出的旋转抛物面）。',
    '',
    '2026-11-20 补：这条原来只有名字，form 和 calc 都是空的 —— 一个空壳义原。',
    '空壳比缺失更糟：它让「旋转体」这个词在库里看起来存在，实际什么也推不出来。',
  ].join('\n'),
}));

/* ── 旋转体的轨迹圆 ──
 *
 * 旋转体的定义：平面图形绕一条定直线旋转一周。
 * 母线上的每一个点，转一圈画出一个圆 —— 圆心在轴上，半径是该点到轴的距离。
 *
 * 这条法则算的是**周长**，不是半径。为什么：
 *   半径 d 已经在 gen_pt 事实里了，再推一遍 orbit_r(X, d) 是同义反复，
 *   推出来也不增加信息。周长 2πd 是新的量，而且能验 ——
 *   轴上点（d=0）周长必须是 0，母线上最远点（d=rmax）周长必须是 2π·rmax。
 */
put('solid_rev_orbit|母线上一点的轨迹圆周长', law({
  premises: ['gen_pt(?x, ?a, ?b, ?d)'],
  concludes: 'orbit_c(?x, ?c)',
  build: { '?c': 'calc(solid_rev_orbit, ?d)' },
  symbols: { d: 'd' },
  calc: '2*pi*d',
  form: 'C = 2πd，d 是该点到轴的距离',
  /* 这两个字段不是可选的。
   *
   * lawsFrom 按「归属」筛法则：for_calc 前缀是 solid_ 才归立体层，
   *   或者 about 指向一个 base 层谓词。两个都没有的法则会被**静默跳过** ——
   *   不报错、不警告，闭包就是不长，查起来要一路从事实倒推回加载。
   *
   * about 指 len 而不是新造一个「周长」谓词：周长在这一层就是长度的一种，
   *   多造一个谓词只会多一条没人用的分支。 */
  for_calc: 'solid_rev_orbit',
  about: 'len|长度',
  note: [
    '旋转体的定义：平面图形绕一条定直线旋转一周所成的几何体，那条直线叫轴。',
    '',
    '母线上任意一点 X 到轴的距离 d，就是 X 转一圈画出的圆的半径。',
    '所以轨迹圆周长 C = 2πd。',
    '',
    '轴上点的 d = 0，轨迹退化成一个点，周长 0 —— 这条能验，不是公式凑的。',
    '母线上离轴最远的点，轨迹圆最大，周长 2π·rmax。',
    '',
    '旋转体的体积不能用这条推 —— 那需要帕普斯定理（V = 2πR̄·S，R̄ 是母线图形',
    '重心到轴的距离），而重心要积分。这一层不算积分，所以体积留白，不硬凑。',
  ].join('\n'),
}));

/* ── 写回 ── */

J.count = Object.keys(E).length;
fs.writeFileSync(P, JSON.stringify(J, null, 1));
console.log(`义原写回：${J.count} 条`);
