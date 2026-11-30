/**
 * virus_test.mjs —— 八上第五单元第五章「病毒」
 *
 * 这一章短，但它是第四章对照表的最后一块：
 *   细菌（有细胞·原核）→ 真菌（有细胞·真核）→ 病毒（无细胞）
 * 三者分界不是大小，是有没有细胞。
 */

import { VIRUS, THREE_DOMAINS, TRAPS, virusKindOf, trapOf } from './virus.mjs';

let pass = 0, fail = 0;
const ok = (c, m) => { c ? (pass++, console.log(`  ✓ ${m}`)) : (fail++, console.log(`  ✗ ${m}`)); };
const eq = (a, b, m) => {
  const A = JSON.stringify(a), B = JSON.stringify(b);
  A === B ? (pass++, console.log(`  ✓ ${m}`)) : (fail++, console.log(`  ✗ ${m}\n      得到 ${A}\n      期望 ${B}`));
};

console.log('\n═══ 一、发现：靠排除法推出来的 ═══');
{
  eq(VIRUS.discovery.who, '伊万诺夫斯基', '发现者：伊万诺夫斯基');
  ok(/过滤/.test(VIRUS.discovery.what), '关键操作是过滤');
  ok(/比细菌还小/.test(VIRUS.discovery.what), '结论：病原体比细菌还小');
  ok(/滤过性病毒/.test(VIRUS.discovery.what), '当时的名字叫「滤过性病毒」');
  ok(/排除法/.test(VIRUS.discovery.logic), '并点明这是排除法，不是直接看见');
  ok(/电子显微镜/.test(VIRUS.discovery.later), '20 世纪初才用电子显微镜第一次看到');
}

console.log('\n═══ 二、结构：两件东西，没有细胞 ═══');
{
  eq(VIRUS.structure.parts, ['蛋白质外壳', '内部的遗传物质'], '病毒只有两件东西');
  ok(/没有细胞结构/.test(VIRUS.structure.noCell), '关键：没有细胞结构');
  ok(/没有细胞器/.test(VIRUS.structure.consequence), '推导链：无细胞 → 无细胞器 → 不能代谢 → 必须寄生');

  ok(/纳米/.test(VIRUS.size), '大小用纳米表示');
  ok(/比细菌小得多/.test(VIRUS.size), '比细菌小得多');
}

console.log('\n═══ 三、分类：按寄主分，不按形态分 ═══');
{
  eq(VIRUS.kinds.map(k => k.name), ['动物病毒', '植物病毒', '细菌病毒（噬菌体）'], '病毒三类');
  eq(virusKindOf('流感病毒').name, '动物病毒', '流感病毒 → 动物病毒');
  eq(virusKindOf('烟草花叶病毒').name, '植物病毒', '烟草花叶病毒 → 植物病毒');
  eq(virusKindOf('大肠杆菌噬菌体').name, '细菌病毒（噬菌体）', '大肠杆菌噬菌体 → 细菌病毒');
  eq(virusKindOf('不认识的东西'), null, '不认识的返回 null');
}

console.log('\n═══ 四、繁殖：借鸡生蛋 ═══');
{
  ok(/遗传信息/.test(VIRUS.reproduction.way), '繁殖靠自己的遗传信息');
  ok(/利用细胞内的物质/.test(VIRUS.reproduction.way), '利用宿主细胞内的物质');
  ok(/不自己造零件/.test(VIRUS.reproduction.core), '一句话点透：它不自己造，让宿主造');
  ok(/结晶体/.test(VIRUS.reproduction.outside), '离开活细胞会变成结晶体');
  ok(/生命活动就会重新开始/.test(VIRUS.reproduction.outside), '条件适宜时又能重新开始');
}

console.log('\n═══ 五、三界对照：分界不是大小，是有没有细胞 ═══');
{
  eq(THREE_DOMAINS.rows.length, 8, '对照表八行');

  const cell = THREE_DOMAINS.rows.find(r => r.item === '细胞结构');
  eq([cell.bacteria, cell.fungi, cell.virus], ['有', '有', '无'], '细胞结构：细菌有、真菌有、病毒无');

  const nucleus = THREE_DOMAINS.rows.find(r => r.item === '成形的细胞核');
  eq([nucleus.bacteria, nucleus.fungi], ['无', '有'], '成形的细胞核：细菌无、真菌有');
  ok(/无细胞/.test(nucleus.virus), '病毒那一栏写「无细胞」，不是写「无」——它连细胞都没有，谈不上有没有核');

  const indep = THREE_DOMAINS.rows.find(r => r.item === '能否独立生活');
  eq([indep.bacteria, indep.fungi, indep.virus], ['能', '能', '不能'], '只有病毒不能独立生活');

  const tool = THREE_DOMAINS.rows.find(r => r.item === '观察工具');
  eq(tool.virus, '电子显微镜', '病毒只能用电镜观察');

  ok(/不是大小/.test(THREE_DOMAINS.verdict), '判词点明：三分法的根不是大小');
}

console.log('\n═══ 六、与人类的关系：两面都要有 ═══');
{
  ok(VIRUS.relations.harm.human.length >= 5, '致病病毒至少五个例子');
  ok(/艾滋病/.test(VIRUS.relations.harm.note), '点明艾滋病至今无法彻底治愈');
  ok(/牛痘/.test(VIRUS.relations.benefit.vaccine), '有利面：牛痘疫苗消灭天花');
  ok(/减毒|无毒/.test(VIRUS.relations.benefit.vaccine), '疫苗的本质：减毒或无毒的病毒');
  ok(/基因治疗/.test(VIRUS.relations.benefit.geneEngineering), '有利面：基因工程载体');

  const all = VIRUS.laws.find(l => l.q === '病毒都是有害的吗');
  ok(!!all && /不是/.test(all.a), '病毒不都是有害的');
}

console.log('\n═══ 七、五道易错题 ═══');
{
  eq(TRAPS.length, 5, '五道易错题');
  const t = kw => TRAPS.find(x => x.q.includes(kw));

  eq(t('不能独立生活').answer, true, '「没有细胞结构、不能独立生活」→ 对');
  eq(t('电子显微镜').answer, true, '「要用电子显微镜」→ 对');
  eq(t('就会使人患病').answer, false, '「一旦侵入就会患病」→ 错');
  eq(t('原核生物').answer, false, '「病毒是原核生物」→ 错');
  eq(t('普通培养基').answer, false, '「能在普通培养基上培养」→ 错');

  ok(/免疫系统/.test(t('就会使人患病').why), '解释：侵入不等于发病，免疫系统能清除');
  ok(/根本没有细胞/.test(t('原核生物').why), '解释：病毒根本没有细胞，既非原核也非真核');
  ok(/活细胞/.test(t('普通培养基').why), '解释：必须有活细胞才能培养');

  eq(trapOf('随便问一句'), null, '不在表里的返回 null');
}

console.log('\n═══ 八、出处合规 ═══');
{
  const all = [VIRUS, ...VIRUS.laws];
  const bad = all.filter(x => x && x.src && !/^八上·第五单元第五章/.test(x.src));
  eq(bad.length, 0, '所有 src 指向第五章');
}

console.log(`\n═══ ${fail === 0 ? '全过' : '有失败'} ${pass} 通过 / ${fail} 失败 ═══\n`);
process.exit(fail ? 1 : 0);
