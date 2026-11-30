/**
 * 2025 全国一卷（新课标 I 卷）数学 —— 真题实测
 *
 * 用原文喂，不改题面。跑不通就是跑不通，不做迁就。
 *
 * ── 答案来源分两档，必须分开看 ──
 *   '官方'：从官方解析/多源交叉取到的答案（21世纪教育网、学科网、yogor 解析版），
 *           只有这一档参与「对/错」统计。
 *   '自推'：没取到官方解析，答案是自己按题面推的。**不参与统计** ——
 *           拿自己推的答案当标准去判引擎，等于自己给自己出题自己判卷。
 *   '未核'：题面取到了但答案完全没底，只记录引擎输出了什么，不判。
 *
 * 这一版把上一版的错改掉了：上一版 15(1) 期望写成 π/4，那是 C 的答案，
 * 题问的是 B。文件头却写着「答案来自官方解析」—— 记录和事实不符，比错更糟。
 *
 * 只收原文可靠的题：1–5、7、15、16、17(1)。
 * 6 题要读图（向量图）、8–14 题原文未取全、18–19 题原文不全 —— 一律标 SKIP，不编题。
 */
import { ask } from './math_zh.js';

const CASES = [
  // 官方档：参与对错统计
  ['1',  '(1+5i)i的虚部为', '1', 'C', '复数', '官方'],
  ['2',  '已知集合U={x|x是小于9的正整数}，A={1,3,5}，则∁UA中元素的个数为', '5', 'C', '集合', '官方'],
  ['3',  '已知双曲线C的虚轴长是实轴长的√7倍，则C的离心率为', '2√2', 'D', '圆锥曲线', '官方'],
  ['4',  '已知点(a,0)(a>0)是函数y=2tan(x-π/3)的图象的一个对称中心，则a的最小值为', 'π/3', 'B', '三角', '官方'],
  ['5',  '设f(x)是定义在R上且周期为2的偶函数，当2≤x≤3时，f(x)=5-2x，则f(-3/4)=', '-1/2', 'A', '函数', '官方'],
  ['7',  '已知圆x^2+(y+2)^2=r^2(r>0)上到直线y=√3x+2距离为1的点有且仅有2个，则r的取值范围是', '(1,3)', 'B', '直线与圆', '官方'],

  // 自推档：不参与统计
  ['15(1)', '记△ABC内角A、B、C的对边分别为a、b、c，已知sinC=√2cosB，a^2+b^2-c^2=√2ab，求B', 'π/3', '—', '解三角形', '自推'],
  ['15(2)', '在15(1)的条件下，若△ABC的面积为3√3，求c', '2√3', '—', '解三角形', '自推'],
  ['16(1)', '已知A(0,3)和P(3,3/2)为椭圆C:x^2/a^2+y^2/b^2=1(a>b>0)上两点，求C的离心率', '√3/2', '—', '圆锥曲线', '自推'],
  ['16(2)', '若过P的直线l交C于另一点B，且△ABP的面积为9，求l的方程', 'x=3 或 y=-x/2+3', '—', '圆锥曲线', '未核'],
  ['17(1)', '四棱锥P-ABCD中，PA⊥底面ABCD，PA=AC=2，BC=1，AB=√3，若AD⊥PB，证明：AD∥平面PBC', '证明题', '—', '立体几何', '未核'],
];

const SKIP = [
  ['6', '向量+读图（帆船风速），图上有坐标'],
  ['8', '原文未取全'],
  ['9-11', '多选题，原文未取全'],
  ['12-14', '填空题，原文未取全'],
  ['18', '数列/导数，原文不全'],
  ['19', '导数，原文不全'],
];

const norm = s => String(s)
  .replace(/sqrt\((\d+)\)/g, '√$1')
  .replace(/\s+/g, '')
  .replace(/^e=/i, '');

let right = 0, wrong = 0, noentry = 0, unofficial = 0;

console.log('\n═══ 2025 全国一卷 数学 · 真题实测（原文直接喂）═══\n');

for (const [no, q, want, opt, sector, src] of CASES) {
  const r = ask(q);
  let got;
  if (r.ok) got = String(r.text).replace(/\s+/g, ' ');
  else got = String(r.reason || '（无理由）').replace(/\s+/g, ' ').slice(0, 70);

  if (src !== '官方') {
    // 自推/未核：只记录引擎说了什么，不判对错。判了也是自说自话。
    unofficial++;
    console.log(`第${no.padEnd(6)}题 [${sector}] \x1b[36m· 不计分（${src}）\x1b[0m`);
    console.log(`   参考 ${want.padEnd(18)} 实得 ${got}`);
    console.log();
    continue;
  }

  let verdict;
  if (r.ok) {
    verdict = norm(got).includes(norm(want)) ? 'RIGHT' : 'WRONG';
    if (verdict === 'RIGHT') right++; else wrong++;
  } else {
    verdict = 'NOENTRY'; noentry++;
  }
  const tag = verdict === 'RIGHT' ? '\x1b[32m✓ RIGHT \x1b[0m'
            : verdict === 'WRONG' ? '\x1b[31m✗ WRONG \x1b[0m'
            : '\x1b[33m– NOENTRY\x1b[0m';
  console.log(`第${no.padEnd(6)}题 [${sector}] ${tag}`);
  console.log(`   期望 ${want.padEnd(18)} 实得 ${got}`);
  console.log();
}

const scored = right + wrong + noentry;
console.log('─── 汇总 ───');
console.log(`官方答案可判 ${scored} 题：答对 ${right}，答错 ${wrong}，入口不认 ${noentry}`);
console.log(`另有 ${unofficial} 题答案无官方来源，只记录输出，不计分`);
console.log(`跳过 ${SKIP.length} 组：`);
for (const [no, why] of SKIP) console.log(`   第${no}题 —— ${why}`);
console.log();
