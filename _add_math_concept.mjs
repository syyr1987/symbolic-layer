// 补中学数学核心概念 —— 第五次「补」
// 37 个节点，全部挂到已有数学主干上，不留孤岛
import fs from 'fs';

const P = '/Coze/Drive/岚客/所有对话/主对话/semantic-layer/core/sememes.json';
const doc = JSON.parse(fs.readFileSync(P, 'utf8'));
const E = doc.entries;

// 每条：en / up / note。note 只写「这是什么」，不写推论结果。
const NEW = {
  // ===== 1. 对称（6）=====
  'symmetry|对称': {
    en: 'symmetry', up: ['geometry|几何'],
    note: '图形在某种变换下跟自己重合的性质。轴对称是沿一条线翻折后重合，中心对称是绕一个点旋转 180° 后重合 —— 判断标准不同，所以一个图形可以只有其中一种。',
  },
  'axial_symmetry|轴对称': {
    en: 'axial symmetry', up: ['symmetry|对称'],
    note: '沿一条直线翻折，两部分能完全重合。那条直线叫对称轴。注意对称轴是折痕所在的直线，不是图形的一部分。',
  },
  'central_symmetry|中心对称': {
    en: 'central symmetry', up: ['symmetry|对称'],
    note: '绕一个点旋转 180° 后跟自己重合。那个点叫对称中心。跟轴对称的区别在动作：一个是折，一个是转。',
  },
  'axial_symmetry_figure|轴对称图形': {
    en: 'axially symmetric figure', up: ['symmetry|对称'],
    note: '本身具有轴对称性的图形。它说的是「这一个图形」自己有对称轴，不是「两个图形关于某条线对称」—— 后者是两个图形之间的关系，前者是一个图形的性质。',
  },
  'central_symmetry_figure|中心对称图形': {
    en: 'centrally symmetric figure', up: ['symmetry|对称'],
    note: '本身具有中心对称性的图形。判断方法是找对称中心：绕它转 180° 还能跟自己重合，比如平行四边形、圆。',
  },
  'symmetry_axis|对称轴': {
    en: 'axis of symmetry', up: ['symmetry|对称'],
    note: '轴对称图形翻折时那条折痕所在的直线。等腰三角形有一条，等边三角形有三条，圆有无数条 —— 条数是图形对称程度的度量。',
  },

  // ===== 2. 变换（4）=====
  'transformation|变换': {
    en: 'transformation', up: ['geometry|几何'],
    note: '把图形按某种规则挪成另一个图形的操作。中学讲三种：平移、旋转、翻折。它们都只改变位置，不改变形状和大小 —— 这就是全等的来源。',
  },
  'translation|平移': {
    en: 'translation', up: ['transformation|变换'],
    note: '所有点沿同一方向移动同一距离。方向、距离是它的两个要素，缺一个就定不下来。',
  },
  'rotation|旋转': {
    en: 'rotation', up: ['transformation|变换'],
    note: '所有点绕同一个定点转过同一个角度。三要素是旋转中心、方向、角度。',
  },
  'reflection|翻折': {
    en: 'reflection', up: ['transformation|变换'],
    note: '沿一条直线把图形翻过去。它就是轴对称那个动作本身 —— 翻折是过程，轴对称是结果。',
  },

  // ===== 3. 三视图（4）=====
  'three_view|三视图': {
    en: 'three-view drawing', up: ['geometry|几何'],
    note: '从三个互相垂直的方向看同一个立体图形，画出来的三张平面图。三个方向是正前、正上、正左 —— 只从一个方向看，圆柱和长方体可能长得一样，三个方向才能把形状定住。',
  },
  'front_view|主视图': {
    en: 'front view', up: ['three_view|三视图'],
    note: '从正前方看物体得到的投影。它给出「宽和高」。',
  },
  'top_view|俯视图': {
    en: 'top view', up: ['three_view|三视图'],
    note: '从正上方往下看得到的投影。它给出「长和宽」—— 所以俯视图跟主视图共用「长」，两个一拼就能还原长宽高。',
  },
  'left_view|左视图': {
    en: 'left view', up: ['three_view|三视图'],
    note: '从正左方看物体得到的投影。它给出「长和高」。',
  },

  // ===== 4. 相似/全等（4）=====
  'similarity|相似': {
    en: 'similarity', up: ['geometry|几何'],
    note: '形状相同、大小可以不同。相似用「比」描述，全等是比为 1 的特例 —— 所以全等一定相似，相似不一定全等。',
  },
  'congruence|全等': {
    en: 'congruence', up: ['geometry|几何'],
    note: '形状和大小都相同，能完全重合。它比相似严：相似只管形状，全等还要管大小。',
  },
  'similar_triangle|相似三角形': {
    en: 'similar triangles', up: ['triangle|三角形'],
    note: '对应角相等、对应边成比例的三角形。判定不必全查：两角对应相等就够（AA），因为内角和固定 180°，第三角自动相等。',
  },
  'congruent_triangle|全等三角形': {
    en: 'congruent triangles', up: ['triangle|三角形'],
    note: '能完全重合的两个三角形。判定有 SSS、SAS、ASA、AAS、HL 五种 —— 注意没有 SSA，两条边和一个非夹角定不住三角形。',
  },

  // ===== 5. 定理（4）=====
  'theorem|定理': {
    en: 'theorem', up: ['math_object|数学对象'],
    note: '经过证明为真的数学命题。跟「定义」不同：定义是规定一个说法怎么用，定理是发现一条必然成立的关系 —— 定义不用证，定理必须证。',
  },
  'pythagorean_theorem|勾股定理': {
    en: 'Pythagorean theorem', up: ['theorem|定理'],
    note: '直角三角形两条直角边的平方和等于斜边的平方。它把「角是直角」这个形状条件和「三边长度」这个数量条件接上了 —— 这是几何和代数之间的一座桥。',
  },
  'law_of_sines|正弦定理': {
    en: 'law of sines', up: ['theorem|定理'],
    note: '三角形里每条边跟它对角的正弦之比相等，且都等于外接圆直径。它管的是「边—对角」这一对，已知两角一边、或两边和其中一边的对角时用它。',
  },
  'law_of_cosines|余弦定理': {
    en: 'law of cosines', up: ['theorem|定理'],
    note: '三角形任一边的平方，等于另两边平方和减去它们乘积的两倍再乘夹角的余弦。它是勾股定理的推广 —— 夹角是直角时余弦为零，就退化成勾股定理。',
  },

  // ===== 6. 数列（7）=====
  'sequence|数列': {
    en: 'sequence', up: ['math_object|数学对象'],
    note: '按一定顺序排好的一列数。关键是「顺序」—— 调换位置就是另一个数列，这跟集合不一样，集合里换位置还是同一个集合。',
  },
  'arithmetic_sequence|等差数列': {
    en: 'arithmetic sequence', up: ['sequence|数列'],
    note: '从第二项起，每一项减前一项的差都相等。那个固定的差叫公差。它的本质是「按固定步长走」，所以图象是一条直线上的等距点。',
  },
  'geometric_sequence|等比数列': {
    en: 'geometric sequence', up: ['sequence|数列'],
    note: '从第二项起，每一项除以前一项的比都相等。那个固定的比叫公比。它按倍数增长，比等差数列快得多 —— 复利、细胞分裂都是它。',
  },
  'general_term|通项': {
    en: 'general term', up: ['sequence|数列'],
    note: '用项数 n 表示第 n 项的式子。有了通项就能直接算任意一项，不用从头一项项推。',
  },
  'common_difference|公差': {
    en: 'common difference', up: ['arithmetic_sequence|等差数列'],
    note: '等差数列里相邻两项的固定差。它可正可负可为零 —— 为零时数列是常数列，不是单调的。',
  },
  'common_ratio|公比': {
    en: 'common ratio', up: ['geometric_sequence|等比数列'],
    note: '等比数列里相邻两项的固定比。它不能为零，否则第二项起全是零，构不成等比。',
  },
  'recurrence|递推': {
    en: 'recurrence', up: ['sequence|数列'],
    note: '用前面的项算后面的项。跟通项是两条路：通项直接给第 n 项，递推要一步步走 —— 所以递推通常要配合求通项的方法才有用。',
  },

  // ===== 7. 函数补充（4）=====
  'inverse_proportion_function|反比例函数': {
    en: 'inverse proportional function', up: ['function|函数'],
    note: '形如 y 等于 k 除以 x（k 不为零）的函数。它的图象是双曲线，两支分居不同象限 —— k 的正负决定落在哪两个象限。',
  },
  'monotonic_function|单调函数': {
    en: 'monotonic function', up: ['function|函数'],
    note: '在某个区间上，自变量增大时函数值一直增大、或一直减小，不来回摆。注意单调性是「区间性质」不是「函数性质」—— 同一个函数在不同区间可以单调性不同。',
  },
  'periodic_function|周期函数': {
    en: 'periodic function', up: ['function|函数'],
    note: '存在非零常数 T，使自变量加上 T 后函数值不变。正弦余弦是最典型的。周期可以不唯一 —— 有最小正周期时才算「周期」，但并非所有周期函数都有最小正周期。',
  },
  'monotonicity|单调性': {
    en: 'monotonicity', up: ['function|函数'],
    note: '函数在区间上增减的趋势。判定靠导数符号或定义法作差 —— 说「某函数单调递增」必须指明区间，不然是错的。',
  },

  // ===== 8. 角关系（3）=====
  'supplementary_angle|补角': {
    en: 'supplementary angle', up: ['angular|角'],
    note: '两个角的和是 180°，就互为补角。只讲数量关系，不管位置 —— 两个角离得再远，加起来 180° 也是补角。',
  },
  'complementary_angle|余角': {
    en: 'complementary angle', up: ['angular|角'],
    note: '两个角的和是 90°，就互为余角。跟补角一样只看和，不看位置。同角的余角相等，同角的补角也相等。',
  },
  'vertical_angle|对顶角': {
    en: 'vertical angles', up: ['angular|角'],
    note: '两条直线相交形成的、有公共顶点且两边互为反向延长线的两个角。对顶角一定相等 —— 这条不用单独证，是「同角的补角相等」的直接推论。',
  },

  // ===== 9. 正多边形（1）=====
  'regular_polygon|正多边形': {
    en: 'regular polygon', up: ['polygon|多边形'],
    note: '各边相等、各角也相等的多边形。两个条件缺一不可 —— 只有各边相等是菱形，不是正四边形；只有各角相等是矩形，也不是。',
  },
};

let added = 0; const skipped = [];
for (const [k, v] of Object.entries(NEW)) {
  if (E[k]) { skipped.push(k); continue; }
  E[k] = {
    zh: k.split('|')[1],
    en: v.en,
    up: v.up,
    world: 'science:math',
    note: v.note,
    src: 'manual',
  };
  added++;
}

// 校验：所有 up 目标必须真实存在，不许留悬空指针
const dangling = [];
for (const [k, v] of Object.entries(NEW)) {
  for (const u of v.up) if (!E[u]) dangling.push(`${k} → ${u}`);
}

doc.count = Object.keys(E).length;
fs.writeFileSync(P, JSON.stringify(doc, null, 1) + '\n');

console.log('新增', added, '个节点');
if (skipped.length) console.log('已存在跳过:', skipped.join(', '));
if (dangling.length) { console.log('!! 悬空 up:'); dangling.forEach(d => console.log('  ', d)); }
else console.log('up 全部落地，无悬空');
console.log('总数', doc.count);
