/**
 * _t_circ_model.mjs —— 循环模型：验算 + 两套数据并存
 */
import { CIRCULATION, CIRC_MODELS, harveyArgument, modernComparison } from './bio/circulation_model.mjs';
import { solve, audit } from './bio/model.mjs';

let pass = 0, fail = 0; const bad = [];
function ok(n, c, e = '') { if (c) pass++; else { fail++; bad.push(n + (e ? ` (${e})` : '')); } }

console.log('══ 一、模型合法 ══');
const a = audit(CIRCULATION);
ok('参数 6 个 / 变量 9 个', a.parmCount === 6 && a.varCount === 9, `${a.parmCount}/${a.varCount}`);
ok('没有结构性毛病', a.issues.length === 0, a.issues.join('；'));
if (a.warnings.length) console.log('   已知局限：' + a.warnings.join('；'));

console.log('\n══ 二、算得出量 ══');
const r = solve(CIRCULATION);
ok('没有算不出来的', r.missing.length === 0, r.missing.join('、'));
ok('每分输出 4089.6 克', Math.abs(r.env['每分输出_g'] - 4089.6) < 1e-6);
ok('每分输出 4.09 升', Math.abs(r.env['每分输出_L'] - 4.0896) < 1e-9);
ok('每小时输出 245.4 千克', Math.abs(r.env['每小时输出_kg'] - 245.376) < 1e-9);
ok('全身血量 5.25 千克', Math.abs(r.env['全身血量_kg'] - 5.25) < 1e-9);
ok('每小时循环 46.7 遍', Math.abs(r.env['每小时循环遍数'] - 46.7383) < 0.001);

console.log('\n══ 三、验算：算出的倍数要落在教材写的区间里 ══');
const h = harveyArgument();
ok('体重倍数 3.505', Math.abs(h.value - 3.5054) < 0.001);
ok('落在教材说的「三四倍」区间 → 验证通过', h.verified === true);
ok('推理链完整（提到肝脏造血的荒谬）', h.lines.join('').includes('肝脏'));
ok('推理链提到了「反复用」', h.lines.join('').includes('反复用'));

console.log('\n══ 四、改输入能重算 ══');
const r2 = solve(CIRCULATION, { 心率: 100 });
ok('心率 100 → 每分输出 5.68 升', Math.abs(r2.env['每分输出_L'] - 5.68) < 1e-9);
ok('心率 100 → 体重倍数升到 4.87', Math.abs(r2.env['体重倍数'] - 4.8686) < 0.001);
const r3 = solve(CIRCULATION, { 心室容纳血量: 70 });
ok('每搏 70 克 → 每分 5.04 升，接近现代值', Math.abs(r3.env['每分输出_L'] - 5.04) < 1e-9);
ok('换成 70 克后和现代的差距缩到 10% 左右', Math.abs(r3.env['教材vs现代_每分']) < 11);

console.log('\n══ 五、教材值 vs 现代值：差距必须报出来 ══');
const m = modernComparison();
for (const l of m.lines) console.log('   ' + l);
ok('报了每分输出的差距', m.gapPct.cardiacOutput < -20 && m.gapPct.cardiacOutput > -35);
ok('报了血量差距（这个很小）', Math.abs(m.gapPct.bloodVolume) < 10);
ok('两套数据都在，没混成一套', m.textbook.cardiacOutput_L === 4.0896 && m.modern.cardiacOutput_L === 5.6);
ok('说明了差距来源（哈维 1628 年的测量）', m.lines.join('').includes('哈维'));
ok('缺口里记了「教材值比现代低 27%」', CIRCULATION.gap.some(g => g.includes('27%')));

console.log('\n══ 六、假设值必须标明是假设 ══');
ok('体重 70kg 标了 assumed', CIRCULATION.parm.体重.assumed === true);
ok('自审把假设值列进 warnings', a.warnings.some(w => w.includes('体重')));

console.log(`\n${'═'.repeat(52)}\n通过 ${pass} / ${pass + fail}`);
if (fail) { console.log('失败项：'); bad.forEach(b => console.log('  ✗ ' + b)); }
process.exit(fail ? 1 : 0);
