/**
 * _t_migrate_parity.mjs —— 新旧两版算出来的数必须一致
 *
 * 老：kidney.mjs 手写函数
 * 新：kidney_model.mjs 的 parm/var/def
 *
 * 换了结构，数不能变。变了就是迁移时抄错了。
 * 但「判定」允许变——如果新版更诚实，那是改进不是错误（见文末）。
 */
import * as OLD from './bio/kidney.mjs';
import { solve } from './bio/model.mjs';
import { KIDNEY } from './bio/kidney_model.mjs';

let pass = 0, fail = 0; const bad = [];
function ok(n, a, b, tol = 1e-9) {
  if (Math.abs(a - b) <= tol) pass++;
  else { fail++; bad.push(`${n}: 旧 ${a} vs 新 ${b}`); }
}

const r = solve(KIDNEY);

/* —— 数值对照 —— */
const rr = OLD.reabsorptionRate();
ok('重吸收率（旧 0.9917 小数 → 新 99.17 百分数）', rr.value * 100, r.env.重吸收率, 1e-9);
ok('重吸收量', rr.kept, r.env.重吸收量, 1e-9);

const fr = OLD.filtrationRates();
for (const x of fr) {
  const key = `${x.name}_通过率`;
  if (key in r.env) ok(`${x.name}通过率（旧小数 → 新百分数）`, x.rate * 100, r.env[key], 1e-9);
}

const cr = OLD.concentrationRatios();
for (const x of cr) {
  const key = `${x.name}_浓缩倍数`;
  if (key in r.env) ok(`${x.name}浓缩倍数`, x.ratio, r.env[key], 1e-9);
}

const nl = OLD.nephronLoad();
ok('每个肾单位负荷', nl.perUnitMl, r.env.每个肾单位每天处理, 1e-9);
ok('肾单位总数', nl.total, r.env.肾单位总数, 1e-9);

const bal = OLD.massBalance('尿素');
ok('尿素滤出总量', bal.inPrimary, r.env.尿素_滤出总量, 1e-9);
ok('尿素排出总量', bal.inUrine, r.env.尿素_排出总量, 1e-9);
ok('尿素差额', bal.diff, r.env.尿素_差额, 1e-9);

console.log('数值对照结果：');
console.log(`  重吸收率      旧 ${(rr.value * 100).toFixed(4)}%  新 ${r.env.重吸收率.toFixed(4)}%`);
console.log(`  蛋白质通过率  旧 ${(fr.find(x => x.name === '蛋白质').rate * 100).toFixed(3)}%  新 ${r.env.蛋白质_通过率.toFixed(3)}%`);
console.log(`  尿素浓缩倍数  旧 ${cr.find(x => x.name === '尿素').ratio.toFixed(2)}  新 ${r.env.尿素_浓缩倍数.toFixed(2)}`);
console.log(`  每肾单位负荷  旧 ${nl.perUnitMl} mL  新 ${r.env.每个肾单位每天处理} mL`);
console.log(`  尿素滤出/排出 旧 ${bal.inPrimary}/${bal.inUrine} g  新 ${r.env.尿素_滤出总量}/${r.env.尿素_排出总量} g`);

/* —— 判定对照：这里允许不同 —— */
console.log('\n判定对照（允许不同）：');
const oldVerdict = bal.verdict;
const newLevel = (await import('./bio/kidney_model.mjs')).selfAudit().find(n => n.sub === '尿素');
console.log(`  旧版对尿素差额的判定：${oldVerdict}`);
console.log(`  新版对尿素差额的判定：[${newLevel.level}] ${newLevel.text}`);

ok('旧版把尿素差额解释成「被重吸收」', oldVerdict.includes('重吸收') ? 1 : 0, 1, 0);
ok('新版改成报疑，不再硬解释', newLevel.level === 'doubt' ? 1 : 0, 1, 0);

console.log(`
  ↑ 这是一处实质性改进，不是迁移错误。
    旧版逻辑：尿素通过率 100%、差额 -27g → 判「滤过去了又被收回」。
    问题是：尿素是废物，说它被肾小管重吸收没道理。
    真实情况是尿素在肾小管既有分泌也有重吸收，净效果是浓缩；
    教材简化成「重吸收」，但教材表里的数是近似百分比，本来就撑不住定量守恒。
    新版不硬解释，报疑，并说明两种可能（近似值 / 缺分泌作用）。`);

console.log(`\n${'═'.repeat(52)}\n通过 ${pass} / ${pass + fail}`);
if (fail) { console.log('失败项：'); bad.forEach(b => console.log('  ✗ ' + b)); }
process.exit(fail ? 1 : 0);
