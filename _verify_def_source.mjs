/**
 * 2026-11-16：证明「cos² 的公式真在义原里，不在代码里」。
 *
 * 光看代码删掉了 fnCos2 不算数 —— 删了也可能搬到别处。
 * 要证明的是：**改义原，行为跟着变**。
 *
 * 做法：拿同一条恒等式
 *      cos_sq(25,16,9) · 4 · 16 · 25 == 1024
 *   左边是「cos² 乘上定义里的分母」，右边是分子的平方 (9−25−16)² = 1024。
 *   按义原里的定义，这条恒等式必须成立。
 *   然后把义原定义的分母 4 去掉，同一条等式就该不成立。
 *
 * 如果公式还藏在代码里，改义原不会有任何反应 —— 两条会都成立。
 */
import { createSemanticLayer } from './loader.js';
import { evalCalc } from './calc_eval.js';

const S0 = createSemanticLayer().sememes;
const clone = () => JSON.parse(JSON.stringify(S0));
// sememes 本身就是 entries 对象；有些地方包了一层 .entries，两种都兜住。
const E = S => S.entries || S;
const KEY = 'cos_sq_def|余弦平方（定义）';

let ok = 0, bad = 0;
const chk = (tag, got, want) => {
  const pass = JSON.stringify(got) === JSON.stringify(want);
  if (pass) { ok++; console.log(`✓ ${tag}`); }
  else { bad++; console.log(`✗ ${tag}  got=${JSON.stringify(got)} want=${JSON.stringify(want)}`); }
};

const IDENT = 'cos_sq(25,16,9) * 4 * 16 * 25 == 1024';

console.log('── 一、定义确实在义原里 ──');
chk('义原库里有 cos_sq_def 条目', !!E(S0)[KEY], true);
chk('条目的 impl 登记成 cos_sq', E(S0)[KEY].impl, 'cos_sq');
chk('条目的 calc 是定义式（含 :=）',
  E(S0)[KEY].def.calc.includes(':='), true);
chk('形参三个 ?x ?y ?z',
  JSON.stringify(E(S0)[KEY].params), JSON.stringify(['?x', '?y', '?z']));

console.log('\n── 二、按义原定义算，恒等式成立 ──');
// cos²∠ = (9−25−16)² / (4·25·16) = 1024/1600
// 两边同乘 4·25·16 → 1024 == 1024
chk('原定义：cos_sq(25,16,9)·4·16·25 == 1024', evalCalc(IDENT, {}, {}, null, S0), true);
chk('原定义：cos_sq(9,16,25) == 0（3-4-5 的直角）',
  evalCalc('cos_sq(9,16,25) == 0', {}, {}, null, S0), true);
chk('原定义：cos_sq(16,16,16) == 1/4（等边三角形 60°）',
  // (16−16−16)²/(4·16·16) = 256/1024 = 1/4  → 两边同乘 4·16·16
  evalCalc('cos_sq(16,16,16) * 4 * 16 * 16 == 256', {}, {}, null, S0), true);

console.log('\n── 三、改义原，行为跟着变（这条才是关键） ──');
{
  const S1 = clone();
  E(S1)[KEY].def.calc = '?s := (?z - ?x - ?y) * (?z - ?x - ?y) / (?x * ?y)';
  chk('分母去掉 4 之后，同一条恒等式不再成立',
    evalCalc(IDENT, {}, {}, null, S1), false);
  // 分母少了 4，cos² 变成原来的 4 倍：1024/400 → 乘 4·16·25 得 4096
  chk('分母去掉 4 之后，cos_sq(25,16,9)·16·25 == 1024',
    evalCalc('cos_sq(25,16,9) * 16 * 25 == 1024', {}, {}, null, S1), true);
}
{
  const S2 = clone();
  // 分子改成 (z − x + y)：这条纯粹是乱改，只为了看行为是否跟着变
  E(S2)[KEY].def.calc = '?s := (?z - ?x + ?y) * (?z - ?x + ?y) / (4 * ?x * ?y)';
  chk('分子符号改掉之后，3-4-5 的直角判不出来了',
    evalCalc('cos_sq(9,16,25) == 0', {}, {}, null, S2), false);
}
{
  const S3 = clone();
  delete E(S3)[KEY];
  chk('删掉定义条目之后，cos_sq 直接算不了（null）',
    evalCalc('cos_sq(9,16,25) == 0', {}, {}, null, S3), null);
}

console.log('\n── 四、代码里不该再有这条公式 ──');
{
  const fs = await import('fs');
  const src = fs.readFileSync('./calc_eval.js', 'utf8');
  chk('calc_eval.js 里没有 fnCos2', src.includes('fnCos2'), false);
  chk('calc_eval.js 里没有 cos² 的展开式（(z−x−y)² 那段）',
    /psub\(psub\(nz,\s*nx\),\s*ny\)/.test(src), false);
  chk('calc_eval.js 里 FUNCS 不含 cos_sq',
    /cos_sq:\s*\{/.test(src), false);
}

console.log('\n── 五、架构检查认得这个新类别 ──');
{
  /* 定义式 layer 是 base，但不是谓词。check_arch 必须把它单列，
   *   否则「基础谓词」这个数字会虚涨 —— 以后余弦/正弦/正切各来一条，
   *   数出来的东西就不是同一件事了。 */
  const { execSync } = await import('child_process');
  const out = execSync('node tools/check_arch.js', { encoding: 'utf8' });
  chk('check_arch 输出里单列了「定义式 1」', /定义式 1/.test(out), true);
  chk('check_arch 基础谓词数是 21（不含定义式）', /基础谓词 21/.test(out), true);
  chk('check_arch 整体通过', /架构一致/.test(out), true);
}

console.log(`\n${ok}/${ok + bad}`);
process.exit(bad ? 1 : 0);
