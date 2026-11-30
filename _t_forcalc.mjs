/**
 * `for_calc` 完整性检查 —— R-P61② 的直接产物。
 *
 * 背景：`for_calc` 是物理层「这条是不是法则」的身份证。`calcPhys` 按名字查，
 * 只认 `calc` 字段，所以漏写 `for_calc` 时**主路径全绿**；
 * 但 `mathFormOf` / `census` 靠 `String(for_calc).startsWith('phys_')` 认法则，
 * 漏写的条目在它们眼里根本不存在。光学 16 + 光量子 5 + 热学 8 + 振动 2 = 27 条
 * 就这样集体失明了很久（R-P60①），而补完之后机械波这一批我又漏了一条（R-P61②）。
 *
 * 结论：**同类教训第二次出现时，不要再写一条规则，要写一条检查。**
 * 这个文件就是那条检查 —— 它不判断物理，只判断「声明了算却没声明自己是法则」。
 *
 * 范围说明：只查 `phys_` 前缀。数学层的 `for_calc` 是内部计算器名
 * （law_of_sines → trig_law_sines），本来就不等于 key，数学层也不写 kind，
 * 拿物理层的约定去卡数学层只会造出几百条假警报。
 */
import fs from 'fs';

const raw = JSON.parse(fs.readFileSync('./core/sememes.json', 'utf8'));
const ENT = raw.entries;

let pass = 0, fail = 0;
const ok = (name, cond, detail = '') => {
  if (cond) { pass++; console.log('  ✓', name, detail ? '— ' + detail : ''); }
  else { fail++; console.log('  ✗', name, detail ? '— ' + detail : ''); }
};

const physEntries = Object.keys(ENT)
  .map(k => [k, ENT[k]])
  .filter(([k, e]) => e && k.split('|')[0].startsWith('phys_'));

console.log(`\n═══ for_calc 完整性（phys_ 条目 ${physEntries.length} 条）═══`);

/* 一、有 calc 的 phys_ 条目必须有 for_calc —— 这是主检查，也是这个文件存在的理由 */
{
  const missing = physEntries
    .filter(([k, e]) => e.calc && !e.for_calc)
    .map(([k]) => k);
  ok('有 calc 的 phys_ 条目都写了 for_calc', missing.length === 0,
    missing.length ? '漏写：' + missing.join(' , ') : '一条不缺');
}

/* 二、phys_ 的 for_calc 必须等于 key 前缀 —— 物理层是自己建的，名字该自洽。
       写错名字比漏写更隐蔽：calcPhys 按 key 查得到，mathFormOf 会把它归到别人名下。 */
{
  const wrong = physEntries
    .filter(([k, e]) => e.for_calc && String(e.for_calc) !== k.split('|')[0])
    .map(([k, e]) => `${k} → ${e.for_calc}`);
  ok('phys_ 的 for_calc 与 key 前缀一致', wrong.length === 0,
    wrong.length ? wrong.join(' , ') : '全部一致');
}

/* 三、有 for_calc 就必须有 calc 或积分定义 —— 否则是一条「自称是法则但算不了」的条目，
       违反 MEMORY 长期规则「法则须有 calc 或积分定义」。 */
{
  const hollow = physEntries
    .filter(([k, e]) => e.for_calc && !e.calc && !(e.def && e.def.kind === 'integral'))
    .map(([k]) => k);
  ok('有 for_calc 的条目都能算（calc 或积分定义）', hollow.length === 0,
    hollow.length ? '算不了：' + hollow.join(' , ') : '全部能算');
}

/* 四、反向：有 for_calc 但 kind 不是「法则」—— census 按 kind 统计时会漏掉。 */
{
  const notLaw = physEntries
    .filter(([k, e]) => e.for_calc && e.kind !== '法则')
    .map(([k, e]) => `${k}(kind=${e.kind})`);
  ok('有 for_calc 的条目 kind 都是「法则」', notLaw.length === 0,
    notLaw.length ? notLaw.join(' , ') : '全部是法则');
}

console.log(`\n═══ 通过 ${pass} / 失败 ${fail} ═══`);
process.exit(fail ? 1 : 0);
