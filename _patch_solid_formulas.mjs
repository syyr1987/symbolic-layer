/**
 * 正方体 4 条公式卡补成法则。
 *
 * 库里这 4 条原来只有 form + calc：
 *
 *   solid_cube_volume      form: V = a³           calc: "a^3"
 *   solid_cube_surface     form: S = 6a²          calc: "6 * a * a"
 *   solid_cube_circumsphere form: R = √3a/2       calc: "sqrt(3) * a / 2"
 *   solid_cube_insphere    form: r = a/2          calc: "a / 2"
 *
 * 有公式、没有前提和结论 —— 引擎看不见它们。lawsFrom 见到没有 concludes 的直接
 * continue，一条也不加载。所以「正方体体积」这件事在系统里等于不存在：
 * 你问它，它答不上来，而且不报错。
 *
 * 这次补的不是新知识，是把已经有的事实接上推理链：
 *
 *   事实层早就给了 len(A, B, 1) —— 正方体的棱长，12 条边各一条，双向。
 *   缺的只是「从棱长到体积」这一步。
 *
 * 为什么用 applies_to: ['cube']：
 *   长方体的棱长也是 len(A, B, s)，如果不管形状，长方体的 12 条棱会各推一次
 *   vol_cube = s³，把长方体当成正方体算。applies_to 是这道闸门 ——
 *   lawApplies 按图形名筛，非 cube 的图形这条法则根本不参与。
 *
 * 长方体的 3 条（V=abc、S=2(ab+bc+ca)、R=√(a²+b²+c²)/2）第一版留白了，
 *   理由是「需要三条两两垂直的棱共点，事实层只有 len 和 perp_ll，
 *   硬凑会把 12 条棱两两组合全试一遍，推出上百条垃圾结论」。
 *
 *   那个判断没错，但结论错了：解法不是留白，是给事实层补一个 corner 谓词 ——
 *   「顶点 a 引出 ab、ac、ad 三条棱，两两垂直」是长方体的定义，本来就该在事实层。
 *   补上之后前提只有 8 种绑定，不爆炸。
 */

import fs from 'fs';

const P = new URL('./core/sememes.json', import.meta.url);
const J = JSON.parse(fs.readFileSync(P, 'utf8'));
const E = J.entries;

const law = (o) => ({ world: 'science:math', src: 'manual', guard: 'none', role: 'prop', ...o });
const put = (k, v) => { E[k] = v; };

/* ── 正方体体积 ── */
put('solid_cube_volume|正方体的体积', law({
  premises: ['corner(?a, ?b, ?c, ?d)', 'len(?a, ?b, ?s)'],
  concludes: 'vol_cube(?v)',
  build: { '?v': 'calc(solid_cube_volume, ?s)' },
  symbols: { s: 's' },
  calc: 's^3',
  form: 'V = a³',
  for_calc: 'solid_cube_volume',
  about: 'volume|体积',
  applies_to: ['cube'],
  note: [
    '正方体是长方体三个方向长度相等时的特例，所以 V = a·a·a = a³。',
    '',
    '注意这不是「定义」，是推出来的：长方体体积是底面积乘高，底面积 a²、高 a，',
    '所以 a³。课本把 V=abc 当基本事实，正方体那条是它的推论。',
    '',
    '在系统里这条走 len 事实：正方体的 12 条棱长度都相等，随便取一条就够。',
  ].join('\n'),
}));

/* ── 正方体表面积 ── */
put('solid_cube_surface|正方体的表面积', law({
  premises: ['corner(?a, ?b, ?c, ?d)', 'len(?a, ?b, ?s)'],
  concludes: 'area_cube(?s2)',
  build: { '?s2': 'calc(solid_cube_surface, ?s)' },
  symbols: { s: 's' },
  calc: '6 * s * s',
  form: 'S = 6a²',
  for_calc: 'solid_cube_surface',
  about: 'area|面积',
  applies_to: ['cube'],
  note: [
    '正方体有 6 个面，每个面都是边长为 a 的正方形，面积 a²。',
    '所以表面积 6a² —— 这条是数出来的，不是推出来的。',
    '',
    '「6」这个数字来自正方体本身：每个顶点连着 3 个面，8 个顶点 × 3 ÷ 每个面被数 4 次 = 6。',
    '换个图形这个数就变，所以不能把 6 写进通用法则 —— 这也是为什么这条挂在 cube 上。',
  ].join('\n'),
}));

/* ── 正方体外接球 ── */
put('solid_cube_circumsphere|正方体的外接球半径', law({
  premises: ['corner(?a, ?b, ?c, ?d)', 'len(?a, ?b, ?s)'],
  concludes: 'R_cube(?r)',
  build: { '?r': 'calc(solid_cube_circumsphere, ?s)' },
  symbols: { s: 's' },
  calc: 'sqrt(3) * s / 2',
  form: 'R = √3a/2',
  for_calc: 'solid_cube_circumsphere',
  about: 'len|长度',
  applies_to: ['cube'],
  note: [
    '外接球的意思是：球面经过正方体的全部 8 个顶点。',
    '',
    '为什么半径是体对角线的一半：球心必须到 8 个顶点等距。正方体的对称中心',
    '到 8 个顶点确实等距（正方体有 48 阶对称群，中心是唯一不动点），',
    '而那个距离就是体对角线的一半。体对角线 = √(a²+a²+a²) = √3·a，所以 R = √3a/2。',
    '',
    '为什么不是面对角线的一半：面对角线只连接同一面上的两点，',
    '球心到另一面顶点的距离会更远 —— 那样的球包不住 8 个顶点。',
  ].join('\n'),
}));

/* ── 正方体内切球 ── */
put('solid_cube_insphere|正方体的内切球半径', law({
  premises: ['corner(?a, ?b, ?c, ?d)', 'len(?a, ?b, ?s)'],
  concludes: 'r_cube(?r)',
  build: { '?r': 'calc(solid_cube_insphere, ?s)' },
  symbols: { s: 's' },
  calc: 's / 2',
  form: 'r = a/2',
  for_calc: 'solid_cube_insphere',
  about: 'len|长度',
  applies_to: ['cube'],
  note: [
    '内切球的意思是：球面与正方体的 6 个面都相切，球在正方体里面。',
    '',
    '为什么半径是棱长的一半：球心到每个面的距离相等，而相对两个面的距离是 a，',
    '球心在正中间，所以到每个面都是 a/2。球半径不能超过这个数，否则会穿出。',
    '',
    '外接球和内切球差一个 √3 倍：R/r = (√3a/2)/(a/2) = √3。',
    '这个比值只对正方体成立 —— 换成长方体，内切球根本不存在（三个方向长度不等，',
    '球碰得到短的面就碰不到长的面）。',
  ].join('\n'),
}));

/* ── 长方体三条 ──
 *
 * 前提是 corner(?a, ?b, ?c, ?d) + 三条棱长。
 *
 * corner 是「顶点 a 引出 ab、ac、ad 三条棱，两两垂直」，由事实层给 ——
 *   理由写在 solid_prove.js 那段注释里：它是长方体的定义，不是要算的东西；
 *   让引擎从三条 perp_ll 组合反推公共点，24³ 种候选第一轮就被 BUILD_CAP
 *   截断，而且截断位置随 edges 排列变，漏解漏得不规则。
 *
 * 前提顺序不能改：corner 必须第一个。
 *   绑定是逐前提枚举的 —— corner 只有 8 条（正方体 8 个顶点，长方体也 8 个），
 *   一轮下来 binds 就定死在 8 个；后面三个 len 因为 ?a 已经绑定，
 *   每个只有唯一候选。总共 8 条绑定，离 BUILD_CAP=48 还远。
 *   反过来先写 len：24 条 → 24 × 24 × 24，第一轮就截断。
 *
 * 三条公式都对 (a,b,c) 对称，所以 corner 里三个点的排列顺序无所谓 ——
 *   不用管 edges 的定义顺序。要是以后加一条不对称的（比如某个量只跟
 *   底面两边有关），就得回头把 corner 的语义钉死，不能再依赖这个巧合。
 */
put('solid_box_volume|长方体的体积', law({
  premises: [
    'corner(?a, ?b, ?c, ?d)',
    'len(?a, ?b, ?x)',
    'len(?a, ?c, ?y)',
    'len(?a, ?d, ?z)',
  ],
  concludes: 'vol_box(?v)',
  build: { '?v': 'calc(solid_box_volume, ?x, ?y, ?z)' },
  symbols: { a: 'a', b: 'b', c: 'c' },
  calc: 'a * b * c',
  form: 'V = abc',
  for_calc: 'solid_box_volume',
  about: 'volume|体积',
  applies_to: ['cube', 'cuboid'],
  note: [
    '长方体同一顶点引出的三条棱，长度记作 a、b、c，它们两两垂直。',
    '',
    '体积 = abc。为什么是乘：把长方体切成 a·b·c 个单位正方体，',
    '每一层有 a·b 个，共 c 层 —— 这是「体积」这个概念的来源，',
    '不是背下来的公式。',
    '',
    '正方体是 a=b=c 的特例，代入得 V = a³，和 solid_cube_volume 那条对上。',
    '系统里两条都在：正方体同时推出 vol_cube 和 vol_box，值必须相等。',
    '这不是冗余，是交叉验证 —— 两条独立路径（一条从棱长直接算，',
    '一条从 corner 结构算）得同一个数，才说明两边都没错。',
  ].join('\n'),
}));

put('solid_box_surface|长方体的表面积', law({
  premises: [
    'corner(?a, ?b, ?c, ?d)',
    'len(?a, ?b, ?x)',
    'len(?a, ?c, ?y)',
    'len(?a, ?d, ?z)',
  ],
  concludes: 'area_box(?s)',
  build: { '?s': 'calc(solid_box_surface, ?x, ?y, ?z)' },
  symbols: { a: 'a', b: 'b', c: 'c' },
  calc: '2*(a*b + b*c + c*a)',
  form: 'S = 2(ab+bc+ca)',
  for_calc: 'solid_box_surface',
  about: 'area|面积',
  applies_to: ['cube', 'cuboid'],
  note: [
    '长方体有 6 个面，两两相对且全等：',
    '  前后两个 ab，左右两个 bc，上下两个 ca。',
    '',
    '所以 S = 2(ab + bc + ca)。',
    '',
    '为什么不是 2ab + 2bc + 2ca 之外还要加什么：六个面就这六块，',
    '展开图摊平数一遍就行 —— 这是几何事实，不是公式凑的。',
  ].join('\n'),
}));

put('solid_box_circumsphere|长方体的外接球半径', law({
  premises: [
    'corner(?a, ?b, ?c, ?d)',
    'len(?a, ?b, ?x)',
    'len(?a, ?c, ?y)',
    'len(?a, ?d, ?z)',
  ],
  concludes: 'R_box(?r)',
  build: { '?r': 'calc(solid_box_circumsphere, ?x, ?y, ?z)' },
  symbols: { a: 'a', b: 'b', c: 'c' },
  calc: 'sqrt(a*a + b*b + c*c) / 2',
  form: 'R = √(a²+b²+c²)/2',
  for_calc: 'solid_box_circumsphere',
  about: 'len|长度',
  applies_to: ['cube', 'cuboid'],
  note: [
    '外接球要过长方体的 8 个顶点，所以球心必须是 8 个顶点的等距点 ——',
    '也就是体对角线的中点。',
    '',
    '体对角线长 √(a²+b²+c²)：先算底面对角线 √(a²+b²)，',
    '再和竖棱 c 组成直角三角形。半径是它的一半。',
    '',
    '注意长方体没有内切球（三个方向长度不等，球碰得到短的面就碰不到长的面），',
    '所以这里只有外接球。正方体才有内切球，那条在 solid_cube_insphere。',
  ].join('\n'),
}));

/* ── 写回 ── */
J.count = Object.keys(E).length;
fs.writeFileSync(P, JSON.stringify(J, null, 1));
console.log(`义原写回：${J.count} 条`);
