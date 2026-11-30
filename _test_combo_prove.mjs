/**
 * 组合义原闭环 —— 双向验证。
 *
 * 要证的不是「能做题」，是「同一条知识，正反两个方向都推得出来」：
 *   · 等角对等边：∠B=∠C ⟹ AB=AC    走判定定理饱和 → 全等桥 → 对应边
 *   · 等边对等角：AB=AC ⟹ ∠B=∠C    走 cos² 展开 → 多项式恒等
 *
 * 两条方向都不靠直连定理 —— cong 里只有 congruent 相关的法则，
 *   「等腰三角形底角相等」那条 plane_iso_tri_* 一条都没传进来。
 *   如果这两条还得靠它，说明组合义原没真正建成，只是又写了两条定理。
 *
 * 等腰 / 等边同理：plane_iso_tri_* 那七条直连定理一条都没进 cong，
 *   等腰三角形只能靠「两边平方相等」这个定义算出来。
 *
 * 共线靠面积为零（Heron 展开），是求值器加 `+` `-` 之后第一个用得上的地方。
 */
import { prove, lawsFrom } from './prove.js';
import { createSemanticLayer } from './loader.js';

const S = createSemanticLayer().sememes;
// thm_ / prop_ 前缀也得收 —— 平行四边形的「对边平行」叫 thm_para_quad_sides，
//   矩形的「邻边垂直」叫 prop_rect_adjacent_perp，不带 plane_ 前缀。
const all = lawsFrom(S, ['plane_', 'thm_', 'prop_']);
// 只传「全等 / 相似 / 四边形」这几族的法则。plane_iso_tri_* 这类直连定理一条都不给 ——
//   等腰对等角、相似对等角、矩形的四个直角，都必须从义原定义算出来，不能靠现成定理。
const cong = all.filter(l => /congruent|similar|para_quad|rect_quad|rhombus_quad|square_quad|concyclic|cyclic/.test(l.key));

console.log('传入的法则（全等 / 相似 / 平行四边形 / 矩形，没有等腰直连定理）:');
console.log('  ' + cong.map(l => `${l.key.split('|')[0]}[${l.role || '-'}]`).join(' '));
console.log('  （' + cong.length + ' 条）');
console.log();

const CASES = [
  {
    desc: '等角对等边：∠B=∠C ⟹ AB=AC',
    goal: 'sq(A,B,2)',
    facts: ['ang_eq(A,B,C, A,C,B)', 'sq(B,C,1)', 'sq(A,C,2)'],
    want: true,
  },
  {
    desc: '等边对等角：AB=AC ⟹ ∠B=∠C',
    goal: 'ang_eq(A,B,C, A,C,B)',
    facts: ['sq(A,B,2)', 'sq(A,C,2)'],
    want: true,
  },
  {
    desc: '等边对等角（第三边已知）',
    goal: 'ang_eq(A,B,C, A,C,B)',
    facts: ['sq(A,B,4)', 'sq(A,C,4)', 'sq(B,C,4)'],
    want: true,
  },
  {
    desc: '反例：AB²=2 但 AC²=3，角不该相等',
    goal: 'ang_eq(A,B,C, A,C,B)',
    facts: ['sq(A,B,2)', 'sq(A,C,3)'],
    want: false,
  },
  {
    desc: '反例：3-4-5 直角，∠B≠∠C',
    goal: 'ang_eq(A,B,C, A,C,B)',
    facts: ['sq(A,B,9)', 'sq(A,C,25)', 'sq(B,C,16)'],
    want: false,
  },
  {
    desc: '无理数边长：AB²=AC²=√2 ⟹ ∠B=∠C',
    goal: 'ang_eq(A,B,C, A,C,B)',
    facts: ['sq(A,B,√2)', 'sq(A,C,√2)'],
    want: true,
  },
  {
    desc: '反例：AB²=√2 但 AC²=√3，角不该相等',
    goal: 'ang_eq(A,B,C, A,C,B)',
    facts: ['sq(A,B,√2)', 'sq(A,C,√3)'],
    want: false,
  },
  {
    desc: '反例：cos² 相同但角互补（60° vs 120°）',
    goal: 'ang_eq(A,B,C, D,E,F)',
    facts: ['sq(A,B,1)', 'sq(B,C,1)', 'sq(A,C,1)',
            'sq(D,E,1/3)', 'sq(E,F,1/3)', 'sq(D,F,1)'],
    want: false,
  },
  {
    desc: '不同三角形的等角：60° vs 60°',
    goal: 'ang_eq(A,B,C, G,H,I)',
    facts: ['sq(A,B,1)', 'sq(B,C,1)', 'sq(A,C,1)',
            'sq(G,H,1)', 'sq(H,I,1)', 'sq(G,I,1)'],
    want: true,
  },
  {
    desc: '事实里已有（含角的等价写法）',
    goal: 'ang_eq(A,B,C, A,C,B)',
    facts: ['ang_eq(A,C,B, A,B,C)'],
    want: true,
  },

  // ── 全等：def.calc 从「所有 parts 同时成立」改成可执行的 SSS ──
  { desc: 'SSS 成立：三组对应边全等', goal: 'congruent_tri(A,B,C, D,E,F)',
    facts: ['sq(A,B,1)','sq(B,C,2)','sq(A,C,3)','sq(D,E,1)','sq(E,F,2)','sq(D,F,3)'], want: true },
  { desc: 'SSS 反例：一组边不等', goal: 'congruent_tri(A,B,C, D,E,F)',
    facts: ['sq(A,B,1)','sq(B,C,2)','sq(A,C,3)','sq(D,E,1)','sq(E,F,2)','sq(D,F,9)'], want: false },
  { desc: 'SSS 反例：边长成比例但不等（2 倍）', goal: 'congruent_tri(A,B,C, D,E,F)',
    facts: ['sq(A,B,1)','sq(B,C,2)','sq(A,C,3)','sq(D,E,4)','sq(E,F,8)','sq(D,F,12)'], want: false },

  // ── 相似：def.calc 是三组边成比例（交叉相乘，不做除法）──
  { desc: 'SSS 相似：边长成 2 倍', goal: 'similar_tri(A,B,C, D,E,F)',
    facts: ['sq(A,B,1)','sq(B,C,2)','sq(A,C,3)','sq(D,E,4)','sq(E,F,8)','sq(D,F,12)'], want: true },
  { desc: 'SSS 反例：第三组不成比例', goal: 'similar_tri(A,B,C, D,E,F)',
    facts: ['sq(A,B,1)','sq(B,C,2)','sq(A,C,3)','sq(D,E,4)','sq(E,F,8)','sq(D,F,13)'], want: false },
  { desc: 'SSS 反例：成比例但对应点错位', goal: 'similar_tri(A,B,C, D,E,F)',
    facts: ['sq(A,B,1)','sq(B,C,2)','sq(A,C,3)','sq(D,E,2)','sq(E,F,1)','sq(D,F,3)'], want: false },
  { desc: '全等也是相似（k=1）', goal: 'similar_tri(A,B,C, D,E,F)',
    facts: ['sq(A,B,1)','sq(B,C,2)','sq(A,C,3)','sq(D,E,1)','sq(E,F,2)','sq(D,F,3)'], want: true },
  { desc: 'AA 判定：两角相等 ⟹ 相似', goal: 'similar_tri(A,B,C, D,E,F)',
    facts: ['ang_eq(A,B,C, D,E,F)', 'ang_eq(B,C,A, E,F,D)'], want: true },
  { desc: '相似 ⟹ 对应角相等（顶点 P）', goal: 'ang_eq(C,A,B, F,D,E)',
    facts: ['similar_tri(A,B,C, D,E,F)'], want: true },
  { desc: '相似 ⟹ 对应角相等（顶点 Q）', goal: 'ang_eq(A,B,C, D,E,F)',
    facts: ['similar_tri(A,B,C, D,E,F)'], want: true },
  { desc: '相似 ⟹ 对应角相等（顶点 R）', goal: 'ang_eq(B,C,A, E,F,D)',
    facts: ['similar_tri(A,B,C, D,E,F)'], want: true },
  { desc: '反例：错位的角不该相等', goal: 'ang_eq(A,B,C, E,D,F)',
    facts: ['similar_tri(A,B,C, D,E,F)'], want: false },

  // ── 平行四边形：定义就是「两组对边分别平行」，parts 全成立即成立 ──
  { desc: '平行四边形：两组对边平行 ⟹ 是平行四边形', goal: 'para_quad(A,B,C,D)',
    facts: ['para_ll(AB,CD)', 'para_ll(BC,AD)'], want: true },
  { desc: '平行四边形：等价写法（反序 + 反向起点）', goal: 'para_quad(A,B,C,D)',
    facts: ['para_ll(CD,AB)', 'para_ll(DA,BC)'], want: true },
  { desc: '反例：只有一组对边平行', goal: 'para_quad(A,B,C,D)',
    facts: ['para_ll(AB,CD)', 'para_ll(BC,AE)'], want: false },

  // ── 直角：cos²=0，跟 ang_eq 用的是同一台求值器 ──
  { desc: '直角：3-4-5', goal: 'ang_right(A,B,C)',
    facts: ['sq(A,B,9)', 'sq(B,C,16)', 'sq(A,C,25)'], want: true },
  { desc: '反例：3-4-6 不是直角', goal: 'ang_right(A,B,C)',
    facts: ['sq(A,B,9)', 'sq(B,C,16)', 'sq(A,C,36)'], want: false },

  // ── 矩形：平行四边形 + 一个直角，第一个 part 是另一个推理义原（递归展开）──
  { desc: '矩形：平行四边形 + 直角（3-4-5）', goal: 'rect_quad(A,B,C,D)',
    facts: ['para_ll(AB,CD)', 'para_ll(BC,AD)',
            'sq(A,B,9)', 'sq(B,C,16)', 'sq(A,C,25)'], want: true },
  { desc: '反例：平行四边形但不是矩形', goal: 'rect_quad(A,B,C,D)',
    facts: ['para_ll(AB,CD)', 'para_ll(BC,AD)',
            'sq(A,B,9)', 'sq(B,C,16)', 'sq(A,C,36)'], want: false },

  // ── 角互补：cos² 相等 + 符号相反。opp 是这次新加的运算符 ──
  { desc: '互补：60° 和 120°（cos² 都是 1/4，符号相反）',
    goal: 'ang_supp2(A,B,C, A,D,C)',
    facts: ['sq(A,B,3)','sq(B,C,3)','sq(A,C,3)','sq(A,D,1)','sq(D,C,1)'], want: true },
  { desc: '反例：60° 和 60° 不互补（cos² 同、符号也同）',
    goal: 'ang_supp2(A,B,C, A,D,C)',
    facts: ['sq(A,B,3)','sq(B,C,3)','sq(A,C,3)','sq(A,D,3)','sq(D,C,3)'], want: false },
  { desc: '互补：两个直角（90+90=180）',
    goal: 'ang_supp2(A,B,C, A,D,C)',
    facts: ['sq(A,B,1)','sq(B,C,1)','sq(A,C,2)','sq(A,D,1)','sq(D,C,1)'], want: true },

  // ── 四点共圆：定义就是「对角互补」──
  { desc: '共圆：60° + 120° 对角互补',
    goal: 'concyclic(A,B,C,D)',
    facts: ['sq(A,B,3)','sq(B,C,3)','sq(A,C,3)','sq(A,D,1)','sq(D,C,1)'], want: true },
  // 这条是最关键的 —— 菱形两个角都是 60°，cos² 完全一样。
  //   只比 cos² 会判成共圆；靠 opp 的符号判据才分得开。
  { desc: '反例：菱形 ABCD，∠ABC=∠ADC=60°（只比 cos² 会误判）',
    goal: 'concyclic(A,B,C,D)',
    facts: ['sq(A,B,3)','sq(B,C,3)','sq(A,C,3)','sq(A,D,3)','sq(D,C,3)'], want: false },
  { desc: '共圆：正方形（对角都是直角）',
    goal: 'concyclic(A,B,C,D)',
    facts: ['sq(A,B,1)','sq(B,C,1)','sq(A,C,2)','sq(A,D,1)','sq(D,C,1)'], want: true },
  { desc: '反例：∠ADC≈45°，cos² 就不等了',
    goal: 'concyclic(A,B,C,D)',
    facts: ['sq(A,B,3)','sq(B,C,3)','sq(A,C,3)','sq(A,D,4)','sq(D,C,4)'], want: false },

  // ── 菱形：平行四边形 + 一组邻边相等。第一个 part 是推理义原，要递归 ──
  { desc: '菱形：平行四边形 + AB=BC=√13',
    goal: 'rhombus_quad(A,B,C,D)',
    facts: ['para_ll(AB,CD)','para_ll(BC,AD)','sq(A,B,13)','sq(B,C,13)'], want: true },
  { desc: '反例：平行四边形但邻边不等（4 vs 5）',
    goal: 'rhombus_quad(A,B,C,D)',
    facts: ['para_ll(AB,CD)','para_ll(BC,AD)','sq(A,B,4)','sq(B,C,5)'], want: false },
  { desc: '反例：邻边相等但不是平行四边形',
    goal: 'rhombus_quad(A,B,C,D)',
    facts: ['para_ll(AB,CD)','para_ll(BC,AE)','sq(A,B,13)','sq(B,C,13)'], want: false },

  // ── 正方形：矩形 + 邻边相等。三层递推 square → rect → para → para_ll ──
  { desc: '正方形：矩形 + 邻边相等',
    goal: 'square_quad(A,B,C,D)',
    facts: ['para_ll(AB,CD)','para_ll(BC,AD)',
            'sq(A,B,1)','sq(B,C,1)','sq(A,C,2)'], want: true },
  { desc: '反例：矩形但邻边不等（2×1）',
    goal: 'square_quad(A,B,C,D)',
    facts: ['para_ll(AB,CD)','para_ll(BC,AD)',
            'sq(A,B,4)','sq(B,C,1)','sq(A,C,5)'], want: false },
  { desc: '反例：邻边相等但不是矩形（菱形，无直角）',
    goal: 'square_quad(A,B,C,D)',
    facts: ['para_ll(AB,CD)','para_ll(BC,AD)',
            'sq(A,B,13)','sq(B,C,13)','sq(A,C,16)'], want: false },

  // ── 等腰：两边相等。注意 cong 里一条 plane_iso_tri_* 直连定理都没有，全靠定义算 ──
  { desc: '等腰：AB=BC=5',
    goal: 'isosceles_triangle(A,B,C)',
    facts: ['sq(A,B,5)','sq(B,C,5)'], want: true },
  { desc: '反例：AB=5、BC=6，两边不等',
    goal: 'isosceles_triangle(A,B,C)',
    facts: ['sq(A,B,5)','sq(B,C,6)'], want: false },
  // 定义说的是「有两边相等」，不是「恰好两边」—— 等边也该算等腰，跟教材一致
  { desc: '等腰：等边三角形也算等腰（4,4,4）',
    goal: 'isosceles_triangle(A,B,C)',
    facts: ['sq(A,B,4)','sq(B,C,4)','sq(A,C,4)'], want: true },
  // 第三边完全不给，也该判得出来 —— 定义只点名前两条边
  { desc: '等腰：第三边未知，只给 AB=BC',
    goal: 'isosceles_triangle(A,B,C)',
    facts: ['sq(A,B,3k)','sq(B,C,3k)'], want: true },

  // ── 等边：三条 sq 都得点名，少一条对应变量没绑定，算式直接算不了 ──
  { desc: '等边：三边都等于 4',
    goal: 'equilateral_triangle(A,B,C)',
    facts: ['sq(A,B,4)','sq(B,C,4)','sq(A,C,4)'], want: true },
  { desc: '反例：等腰但不是等边（4,4,5）',
    goal: 'equilateral_triangle(A,B,C)',
    facts: ['sq(A,B,4)','sq(B,C,4)','sq(A,C,5)'], want: false },

  // ── 共线：面积为零。这条是求值器加 `+` `-` 之后才写得出来的 ──
  //   16S² = 2(v1v2+v2v3+v3v1) − (v1²+v2²+v3²)，S=0 就共线。
  { desc: '共线：A(0,0) B(1,0) C(3,0)，v=1,4,9',
    goal: 'collinear(A,B,C)',
    facts: ['sq(A,B,1)','sq(B,C,4)','sq(A,C,9)'], want: true },
  { desc: '反例：3-4-5 直角，16S²=576',
    goal: 'collinear(A,B,C)',
    facts: ['sq(A,B,25)','sq(B,C,16)','sq(A,C,9)'], want: false },
  // 中间点换人：C(0,0) A(1,0) B(3,0)。面积为零跟谁在中间无关
  { desc: '共线：换中间点（v=4,9,1）',
    goal: 'collinear(A,B,C)',
    facts: ['sq(A,B,4)','sq(B,C,9)','sq(A,C,1)'], want: true },
  // 退化：两点重合
  { desc: '共线：两点重合（sqAB=0）',
    goal: 'collinear(A,B,C)',
    facts: ['sq(A,B,0)','sq(B,C,4)','sq(A,C,4)'], want: true },
];

let pass = 0;
const t0 = Date.now();
for (const c of CASES) {
  const r = prove(c.goal, c.facts, cong, { maxDepth: 6, maxNodes: 50000, sememes: S });
  const ok = r.ok === c.want;
  if (ok) pass++;
  console.log(`${ok ? '✓' : '✗'} ${c.desc}`);
  console.log(`   目标 ${c.goal} | ok=${r.ok}（期望 ${c.want}）| ${r.steps?.length ?? 0} 步 | ${r.nodes ?? 0} 节点`);
  if (r.ok) for (const s of r.steps) console.log(`     · ${s.goal} ← ${s.by}`);
}

console.log(`\n${pass}/${CASES.length}   ${Date.now() - t0} ms`);
process.exit(pass === CASES.length ? 0 : 1);
