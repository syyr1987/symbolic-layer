/**
 * 物理适用域 —— 是不是真的挂在世界层上
 *
 * 这一组测两件事：
 *   ① 适用域能不能用（能算、能印、能报缺什么）
 *   ② 适用域是不是**从世界层读的**，而不是法则自己抄了一份
 *
 * 第 ② 条是重点。做法和 _t_trig_form.mjs 一样：改义原，看输出跟不跟。
 *   改 classical_world 的 conditions，牛顿第二定律印出来的条件跟着变
 *   → 说明条件只有一份，在世界层，不在法则里
 *   如果改世界义原没反应，说明法则自己藏了一份副本 —— 那就又回到「改一处忘一处」。
 */

import { readFileSync } from 'node:fs';
import {
  setSememes, physLaw, domainText, domainOf, domainGaps,
  calcPhys, limitOf, limitsOf, worldLaw, sememesInWorld, _LAW,
} from './school_phys.js';

const raw = JSON.parse(readFileSync(new URL('./core/sememes.json', import.meta.url), 'utf8'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log(`  ✓ ${name}`); }
  else { fail++; console.log(`  ✗ ${name}${extra !== undefined ? `  → ${JSON.stringify(extra)}` : ''}`); }
}
function sec(t) { console.log(`\n── ${t} ──`); }

setSememes(raw);

/* ═════ 一、查得到 ═════ */
sec('一、法则查得到');
ok('phys_newton2 → 牛顿第二定律', (physLaw('phys_newton2') || {}).zh === '牛顿第二定律');
ok('phys_newton3 → 作用力与反作用力', (physLaw('phys_newton3') || {}).zh === '作用力与反作用力');
ok('第一定律不在 for_calc 索引里（概念不是公式）', _LAW.lawOf('newton_first_law') === null);
ok('按裸 id 也查得到（唯一匹配）', (physLaw('newton_second_law') || {}).zh === '牛顿第二定律');

/* ═════ 二、能算 ═════ */
sec('二、能算，三个出口都通');
ok('m=2,a=3 → F=6', (r => r.ok && r.value === 6)(calcPhys('phys_newton2', { m: 2, a: 3 })));
ok('F=6,m=2 → a=3', (r => r.ok && r.value === 3)(calcPhys('phys_newton2', { F: 6, m: 2 })));
ok('F=6,a=3 → m=2', (r => r.ok && r.value === 2)(calcPhys('phys_newton2', { F: 6, a: 3 })));
ok('只给 m → 凑不出出口，老实说不出来', !calcPhys('phys_newton2', { m: 2 }).ok);
ok('F_ab=5 → F_ba=-5', (r => r.ok && r.value === -5)(calcPhys('phys_newton3', { F_ab: 5 })));

/* ═════ 三、算完把适用域带回来 ═════ */
sec('三、算完适用域跟着回来');
{
  const r = calcPhys('phys_newton2', { m: 2, a: 3 });
  ok('返回值里有 domain', r.ok && typeof r.domain === 'string' && r.domain.length > 0);
  ok('domain 印的是世界名「经典世界」', r.ok && r.domain.includes('经典世界'), r.domain);
  ok('domain 印出了世界路径', r.ok && r.domain.includes('science:physics:classical'), r.domain);
  ok('domain 印出了失效情形', r.ok && r.domain.includes('接近光速'), r.domain);
}

/* ═════ 四、概念不冒充公式 ═════ */
sec('四、概念义原不冒充公式');
{
  const r = calcPhys('newton_first_law', {});
  ok('第一定律查得到', physLaw('newton_first_law') !== null);
  ok('但算不出数，老实说「是概念不是公式」', !r.ok && r.reason.includes('概念'), r);
}

/* ═════ 五、退化关系双向可查 ═════ */
sec('五、退化关系：一个字段两个方向');
{
  ok('第一定律 limit_of 指向第二定律',
    (physLaw('newton_first_law') || {}).limit_of === 'newton_second_law|牛顿第二定律');
  ok('反查第二定律 → 第一定律在里面', limitsOf('phys_newton2').some(x => x.zh === '牛顿第一定律'));
  ok('第二定律没有 limit_of（还没被更精确理论降级）', limitOf('phys_newton2') === null);
}

/* ═════ 六、条件是继承来的，不是抄的 ═════ */
sec('六、条件从世界层读（这条最重要）');
{
  const o = domainOf('phys_newton2');
  ok('domain 里有 world 指针', o && o.world === 'science:physics:classical', o && o.world);
  ok('domain 里有世界的中文名', o && o.worldZh === '经典世界', o && o.worldZh);
  ok('conditions 是继承来的（三条）', o && o.conditions.length === 3, o && o.conditions);
  ok('法则自己不再存 conditions 副本',
    !(physLaw('phys_newton2').domain.conditions), physLaw('phys_newton2').domain);

  // 改世界义原的条件 → 法则的适用域跟着变
  const r2 = JSON.parse(JSON.stringify(raw));
  r2.entries['classical_world|经典世界'].conditions = ['测试条件AAA'];
  setSememes(r2);
  const o2 = domainOf('phys_newton2');
  ok('改世界义原的条件 → 法则的适用域跟着变', o2.conditions.length === 1 && o2.conditions[0] === '测试条件AAA', o2.conditions);

  // 删掉世界义原 → 条件读不到，不冒充
  delete r2.entries['classical_world|经典世界'];
  setSememes(r2);
  const o3 = domainOf('phys_newton2');
  ok('删世界义原 → 条件空了，但 world 指针还在（能看出断在哪）',
    o3.conditions.length === 0 && o3.world === 'science:physics:classical', o3);

  // 法则自己的失效情形不受世界层影响
  setSememes(raw);
  const r3 = JSON.parse(JSON.stringify(raw));
  r3.entries['newton_second_law|牛顿第二定律'].domain.invalid_when = ['测试失效BBB'];
  setSememes(r3);
  ok('改法则自己的失效情形 → 跟着变', domainOf('phys_newton2').invalid_when[0] === '测试失效BBB');

  setSememes(raw);
  ok('复原后条件回到三条', domainOf('phys_newton2').conditions.length === 3);
}

/* ═════ 七、domainGaps 说实话 ═════ */
sec('七、domainGaps 只报缺什么，不假装判过');
{
  const g = domainGaps('phys_newton2', {});
  ok('什么都不确认 → 三条全缺', g.missing.length === 3, g.missing);
  ok('报的是世界名，不是「未标注」', g.worldZh === '经典世界', g.worldZh);
  const g2 = domainGaps('phys_newton2', { '惯性参考系': true });
  ok('确认一条 → 缺两条', g2.missing.length === 2 && g2.checked.length === 1, g2);
  const g3 = domainGaps('phys_newton2', { '惯性参考系': true, 'v<<c': true });
  ok('条件名一字不差，写简写不算确认', g3.checked.length === 1 && g3.missing.length === 2, g3);
  const g4 = domainGaps('phys_newton2', { 'v << c': true, '宏观物体可当质点': true, '惯性参考系': true });
  ok('三条都确认 → ok', g4.ok === true, g4);
}

/* ═════ 八、世界层本身 ═════ */
sec('八、世界层：按世界名取义原');
{
  ok('worldLaw 查得到经典世界', (worldLaw('science:physics:classical') || {}).zh === '经典世界');
  ok('worldLaw 查不到数学世界（数学没世界义原）', worldLaw('science:math') === null);
  {
    const nw = sememesInWorld('science:physics').filter(k => k.includes('newton'));
    ok('sememesInWorld(science:physics) 含牛顿三定律 + 父节点',
      nw.length === 4 && nw.some(k => k.includes('牛顿第一定律')) &&
      nw.some(k => k.includes('牛顿第二定律')) && nw.some(k => k.includes('牛顿运动定律')), nw);
  }
  ok('sememesInWorld(science:physics) 含经典世界本身',
    sememesInWorld('science:physics').includes('classical_world|经典世界'));
  ok('sememesInWorld(science:physics:classical) 只含经典世界的',
    sememesInWorld('science:physics:classical').every(k => raw.entries[k].world === 'science:physics:classical'));
  ok('前缀落在冒号边界：science:physic 不匹配 physics',
    sememesInWorld('science:physic').length === 0, sememesInWorld('science:physic'));
  ok('sememesInWorld(science) 含数学和物理',
    sememesInWorld('science').includes('newton_second_law|牛顿第二定律') &&
    sememesInWorld('science').includes('pythagorean_identity|平方关系'));
}

/* ═════ 九、改世界名，查询跟着变 ═════ */
sec('九、改世界名，查询跟着变');
{
  const r2 = JSON.parse(JSON.stringify(raw));
  r2.entries['newton_third_law|作用力与反作用力'].world = 'science:physics:quantum';
  r2.entries['newton_third_law|作用力与反作用力'].domain.world = 'science:physics:quantum';
  setSememes(r2);
  const inClassical = sememesInWorld('science:physics:classical');
  ok('把第三定律搬到量子世界 → 经典世界里就没有它了',
    !inClassical.includes('newton_third_law|作用力与反作用力'), inClassical);
  ok('但它还在物理世界里（前缀匹配）',
    sememesInWorld('science:physics').includes('newton_third_law|作用力与反作用力'));
  setSememes(raw);
  ok('复原后回到经典世界', sememesInWorld('science:physics:classical').includes('newton_third_law|作用力与反作用力'));
}

/* ═════ 十、物理不混进数学 ═════ */
sec('十、物理索引不混进数学');
ok('物理索引里查不到 trig_ 前缀', physLaw('trig_double_sin') === null);

console.log(`\n═══ 通过 ${pass} / 失败 ${fail} ═══`);
process.exit(fail ? 1 : 0);
