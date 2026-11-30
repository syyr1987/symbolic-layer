/**
 * meet_test.mjs —— 义原相遇的验收
 *
 * 核心要证的一件事：同一句「壁厚」，在不同实体上触发不同法则。
 * 如果这条证不出来，说明「量 × 实体」这个机制没起作用，只是换了个地方写 on。
 */

import { PARTS } from './body.mjs';
import { LAW_MAP } from './causal.mjs';
import { QUANTITY, LAW_Q, quantitiesOf, lawsFor, lawIdsFor, needOf, baseQuantity } from './meet.mjs';

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('  ✓ ' + m); } else { fail++; console.log('  ✗ ' + m); } };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m + (JSON.stringify(a) === JSON.stringify(b) ? '' : `（得到 ${JSON.stringify(a)}，期望 ${JSON.stringify(b)}）`));

const find = n => PARTS.find(p => (p.name || '') === n);
const has = (part, law) => lawIdsFor(part).includes(law);

console.log('\n一、同一句「壁厚」，在不同实体上触发不同法则');
{
  const aorta = find('主动脉');   // 壁厚 + 压力
  const lv = find('左心室');      // 壁厚 + 收缩力 + 泵血距离
  const alv = find('肺泡');       // 壁厚 + 弹性 + 数量

  ok(aorta && lv && alv, '三个部件都能找到');
  ok(has(aorta, 'L-pressure'), '主动脉（壁厚+压力）→ L-pressure 壁厚扛压力');
  ok(!has(aorta, 'L-thick'), '主动脉不触发 L-thick——它不靠收缩做功');
  ok(has(lv, 'L-thick'), '左心室（壁厚+收缩力）→ L-thick 壁厚跟做功成正比');
  ok(!has(lv, 'L-pressure'), '左心室不触发 L-pressure——它没有「压力」这个量');
  ok(!has(alv, 'L-pressure') && !has(alv, 'L-thick'), '肺泡（壁厚+弹性）两条都不触发——它的壁厚讲的是薄');
  ok(has(alv, 'L-count'), '肺泡靠数量触发 L-count');
}

console.log('\n一·补、同一句「壁厚」，三种 role 三条法则，零误命中');
{
  const aorta = find('主动脉');    // 壁厚@pressure
  const cap = find('毛细血管');    // 壁厚@diffusion
  const lv = find('左心室');       // 壁厚@work
  const alv = find('肺泡');        // 壁厚@diffusion

  ok(has(aorta, 'L-pressure') && !has(aorta, 'L-dist'),
    '主动脉 壁厚@pressure → L-pressure，不触发 L-dist');
  ok(has(cap, 'L-dist') && !has(cap, 'L-pressure'),
    '毛细血管 壁厚@diffusion → L-dist，不触发 L-pressure');
  ok(has(lv, 'L-thick') && !has(lv, 'L-dist'),
    '左心室 壁厚@work → L-thick，不触发 L-dist');
  ok(has(alv, 'L-dist'), '肺泡 壁厚@diffusion → L-dist');

  /* 三种 role 必须覆盖全部带壁厚的部件，漏一个就是数据没标 */
  const walls = PARTS.filter(p => p.props && p.props.壁厚);
  const noRole = walls.filter(p => !p.props.壁厚.role);
  eq(noRole.map(p => p.name), [], '10 处壁厚全部标了 role');
  const roles = new Set(walls.map(p => p.props.壁厚.role));
  eq([...roles].sort(), ['diffusion', 'pressure', 'work'], 'role 只有这三种');
}

console.log('\n二、空 need 的法则不许自动全命中');
{
  const bare = PARTS.filter(p => quantitiesOf(p).length === 0);
  ok(bare.length > 0, `有 ${bare.length} 个部件一个量都没有`);
  /* 「没有量」不等于「推不出任何法则」。
     房室瓣一个量都没有，但它本身就是个瓣膜，所以能推出 L-valve——
     那条法则的适用条件是「它是什么」，不是「它有哪个量」。
     这里要卡的是另一件事：不许靠「空 need 恒真」白捡法则。
     所以判据改成「不许被推出需要量的法则」，靠 kind 命中的放行。 */
  const bad = bare.filter(p => lawsFor(p).some(x => x.by.some(q => q !== p.kind)));
  eq(bad.map(p => p.name), [], '这些部件不该被推出需要量的法则');
  const byKind = bare.filter(p => lawIdsFor(p).length);
  ok(byKind.every(p => lawsFor(p).every(x => x.by.includes(p.kind))),
    `没有量但靠「它是什么」命中法则的有 ${byKind.length} 个：${byKind.map(p => p.name).join('、')}`);
}

console.log('\n三、表自身自洽');
{
  const ghosts = Object.keys(LAW_Q).filter(id => !LAW_MAP.get(id));
  eq(ghosts, [], 'LAW_Q 里的法则 id 都真实存在');

  const badQ = [];
  const badRole = [];
  const allNeed = [];
  for (const [id, s] of Object.entries(LAW_Q)) {
    for (const g of [s.need, ...(s.alt || [])]) {
      for (const q of g) {
        allNeed.push(`${id}:${q}`);
        const base = baseQuantity(q);
        /* need 项有两种合法写法：一种是在量义原表里的量，
           另一种是 kind 值（「它是什么」也是「它有什么」，见 L-signal 的「神经」）。 */
        const kinds = new Set(PARTS.map(p => p.kind));
        if (!QUANTITY[base] && !kinds.has(base)) { badQ.push(`${id}:${q}`); continue; }
        const at = q.indexOf('@');
        if (at >= 0) {
          const role = q.slice(at + 1);
          const allowed = QUANTITY[base].roles;
          if (!allowed || !allowed.includes(role)) badRole.push(`${id}:${q}`);
        }
      }
    }
  }
  eq(badQ, [], 'need 里用到的量都在量义原表里');
  eq(badRole, [], 'need 里用到的 role 都在该量允许的 role 里');
  ok(allNeed.length > 0, `一共 ${allNeed.length} 个量需求`);

  const noSrc = Object.entries(LAW_Q).filter(([, s]) => !s.src);
  eq(noSrc.map(([id]) => id), [], '每条都标了 form 出处');
}

console.log('\n四、和 on 字段对账：on 说适用，数据支不支持得起');
{
  const byKind = new Map();
  for (const p of PARTS) {
    for (const k of (p.kind ? [].concat(p.kind) : [])) {
      if (!byKind.has(k)) byKind.set(k, []);
      byKind.get(k).push(p);
    }
  }

  let tot = 0, hit = 0;
  const rows = [];
  for (const l of LAW_MAP.values()) {
    const spec = LAW_Q[l.id];
    if (!spec || !spec.need.length || !l.on) continue;
    for (const k of l.on) {
      const ps = byKind.get(k) || [];
      const good = ps.filter(p => spec.need.every(q => quantitiesOf(p).includes(q)));
      tot += ps.length; hit += good.length;
      if (good.length < ps.length) {
        rows.push({ law: l.id, kind: k, ok: good.length, all: ps.length });
      }
    }
  }

  console.log(`     on 声称适用 ${tot} 个部件，数据支撑得起 ${hit} 个（${(hit / tot * 100).toFixed(1)}%）`);
  ok(hit > 0, '不是零——机制至少在某些部件上跑通了');
  ok(rows.length > 0, `有 ${rows.length} 处 on 与数据不符，说明 on 的覆盖面大于数据`);
  /* 这不是失败项，是要报出去的事实。on 是「知识上适用」，数据是「有没有记下来」。 */
}

console.log('\n五、新推出来的组合');
{
  const si = find('小肠');
  ok(has(si, 'L-area'), '小肠（长度+面积）→ L-area');
  ok(has(si, 'L-enzyme'), '小肠（长度+面积）→ L-enzyme：酶速率跟接触面积成正比，'
    + 'PROP_LAWS 里「面积」只挂了 L-area/L-count，没挂 L-enzyme');

  const cap = find('毛细血管');
  ok(has(cap, 'L-flow'), '毛细血管（血流速度）→ L-flow 停留时间决定交换充分程度');
  ok(!has(cap, 'L-pressure'), '毛细血管不触发 L-pressure——单层壁不需要厚壁抗压');
}

console.log('\n六、补「面积」这一个量：教材讲什么补什么，不讲的不补');
{
  const si = find('小肠');
  const vel = find('小肠绒毛');
  const alv = find('肺泡');
  const tub = find('肾小管');

  /* 数值只记在一处。教材「接近半个篮球场」说的是所有绒毛展开铺平后的总面积，
     所以数记在绒毛上，小肠本身只记「巨大」这个定性——同一个面积记成两个数，
     以后改一处忘一处就会对不上。 */
  eq(vel.props.面积.value, 210, '小肠绒毛 面积有数值 210 m²');
  eq(vel.props.面积.basis, 'textbook', '小肠绒毛 面积来自教材');
  ok(/半个篮球场/.test(vel.props.面积.src), '小肠绒毛 面积出处是教材原话「接近半个篮球场」');
  eq(si.props.面积.value, undefined, '小肠 面积不记数值（数在绒毛上，不重复）');
  eq(si.props.面积.v, '巨大', '小肠 面积只记定性「巨大」');

  /* 肺泡和肾小管：教材都没给数值，只给了「怎么来的」。
     肺泡是「许许多多」（数量），肾小管是「细长而曲折」（长度）。
     这里记定性，不替教材编数。 */
  ok(!!alv.props.面积, '肺泡 补了面积');
  eq(alv.props.面积.basis, 'no-number', '肺泡 面积只定性，不编数');
  ok(/许许多多/.test(alv.props.面积.note), '肺泡 面积的依据写清了是「许许多多」推来的');

  ok(!!tub.props.面积, '肾小管 补了面积');
  eq(tub.props.面积.basis, 'no-number', '肾小管 面积只定性，不编数');
  ok(!!tub.props.长度 && /曲折/.test(tub.props.长度.v), '肾小管 同时记了「细长而曲折」这个来源');

  /* 补完面积，两条法则各自多挂上谁 */
  ok(has(vel, 'L-area') && has(vel, 'L-count'), '小肠绒毛（数量+面积）→ L-area + L-count');
  ok(has(alv, 'L-area') && has(alv, 'L-count'), '肺泡（数量+面积）→ L-area + L-count');
  ok(has(tub, 'L-area'), '肾小管（长度+面积）→ L-area');
}

console.log('\n七、L-enzyme 要两个条件：有酶 + 有接触面积');
{
  const si = find('小肠');
  const tub = find('肾小管');
  const liv = find('肝脏');
  const mouth = find('口腔');

  ok(has(si, 'L-enzyme'), '小肠 有酶@有 + 有面积 → L-enzyme');
  /* 这一条是本轮最重要的负例：肾小管的巨大面积是给重吸收用的，
     那里靠载体跨膜运输，没有酶催化。只写「面积」就会把它配进来。 */
  ok(!has(tub, 'L-enzyme'), '肾小管 有面积但没酶 → 不触发 L-enzyme（误命中归零）');
  ok(has(tub, 'L-area'), '肾小管 仍然触发 L-area（面积对重吸收确实有用）');

  /* 教材原话「胆汁中不含消化酶」，是个天然反例 */
  eq(liv.props.酶.role, '无', '肝脏 记「酶@无」，教材原话「胆汁中不含消化酶」');
  ok(!liv.sememes.includes('L-enzyme'), '肝脏 sememes 里不再硬挂 L-enzyme');

  /* 有酶没面积 → 也不该挂。口腔的淀粉分解只是初步的，靠搅拌不靠面积 */
  eq(mouth.props.酶.role, '有', '口腔 记「酶@有」');
  ok(!has(mouth, 'L-enzyme'), '口腔 有酶但没面积 → 不触发 L-enzyme');

  const enz = PARTS.filter(p => p.props && p.props.酶);
  const noRole = enz.filter(p => !p.props.酶.role);
  eq(noRole.map(p => p.name), [], `${enz.length} 处「酶」全部标了 role`);
  const roles = [...new Set(enz.map(p => p.props.酶.role))].sort();
  eq(roles, ['无', '有'], 'role 只有「有」「无」两种');
}

console.log('\n八、L-count 的 form 不许写死成「容量」');
{
  const lc = LAW_MAP.get('L-count');
  ok(!/总容量等于/.test(lc.form), 'L-count 的 form 不再写死「总容量」');
  ok(/总量/.test(lc.form), 'L-count 的 form 改成「总量」');
  /* 这条改动的理由：同一条法则要同时管肾单位（乘出容量）和肺泡（乘出面积）。
     写死成容量，这条法则就只管得了肾、管不了肺。 */
  ok(/面积/.test(lc.why), 'why 里点明了它也会乘出面积（肺泡）');
}

console.log('\n九、「有没有」这件事有三种存法，读不到就是漏洞');
{
  /* 教材讲「有没有」的时候，数据里其实落在三个不同的地方：
       ① 独立部件     房室瓣、动脉瓣 —— 它本身就是阀
       ② presence属性  静脉的瓣膜、9 处酶 —— 它身上带着阀/酶
       ③ 纯注释       胰腺的导管 —— 只写在 note 里
     前两种现在都能读到，第三种仍然读不到。这是还没修的口子，记下来不算解决。 */
  const valve = find('房室瓣');
  const vein = find('静脉');
  const artery = find('动脉');
  ok(has(valve, 'L-valve'), '① 房室瓣 kind=瓣膜 → L-valve（靠「它是什么」）');
  ok(has(vein, 'L-valve'), '② 静脉 有瓣膜@有 → L-valve（靠「它带着什么」）');
  ok(!has(artery, 'L-valve'), '动脉 既不是瓣膜也没瓣膜 → 不命中（零误命中）');

  /* 同一条法则靠两条路都能走到，才算把「有没有」这件事读全 */
  const lv = LAW_Q['L-valve'];
  ok((lv.alt || []).length > 0, 'L-valve 除了 need 还有 alt 通路（本体型 / 携带型）');

  const panc = find('胰腺');
  eq(panc.props.导管 && panc.props.导管.role, '有',
    '③ 胰腺的「有导管」已经从注释搬到属性上（七下p.29「胰液通过导管流入十二指肠」）');
  ok(!has(panc, 'L-ductless'), '胰腺有导管 → 不触发 L-ductless（零误命中）');
}

console.log('\n十、有无导管：教材讲的是正反对比，两边都要能读');
{
  /* 七下p.96 原话：「与唾液腺、汗腺不同，内分泌腺没有导管，它们的分泌物——激素，
     直接进入腺体内的毛细血管，并随着血液循环输送到全身各处。」
     这一句同时给了正反两面，所以两侧都该有例子。 */
  const endocrine = ['垂体', '甲状腺', '胸腺', '肾上腺', '性腺', '胰岛'];
  const exocrine = ['唾液腺', '肝脏', '胰腺'];

  for (const n of endocrine) ok(has(find(n), 'L-ductless'), `${n}（无导管）→ L-ductless`);
  for (const n of exocrine) ok(!has(find(n), 'L-ductless'), `${n}（有导管）→ 不触发 L-ductless`);

  /* 胃腺、肠腺教材没讲有没有导管——不填。没有依据就不填，
     不靠「它在消化道里所以应该外分泌」推。 */
  const gap = ['胃腺', '肠腺'].filter(n => !find(n).props.导管);
  eq(gap, ['胃腺', '肠腺'], '胃腺、肠腺教材没讲导管，保持不填（R-C29）');

  const ducts = PARTS.filter(p => p.props && p.props.导管);
  eq(ducts.filter(p => !p.props.导管.role).map(p => p.name), [], `${ducts.length} 处「导管」全部标了 role`);
  eq([...new Set(ducts.map(p => p.props.导管.role))].sort(), ['无', '有'], 'role 只有「有」「无」两种');
}

console.log('\n十一、能变形 / 只能单向做功：两条卡在「有无」上的法则');
{
  /* L-deform 原来卡在「要比较细胞直径和通道内径，红细胞没记直径」。
     换个角度就通了：它真正要的不是两个直径谁大，是「能不能变形」这个前提。
     「要穿过比自身更窄的孔道就必须能变形」——前提是能变形，结论是穿得过去。 */
  const wbc = find('白细胞');
  const rbc = find('红细胞');
  ok(has(wbc, 'L-deform'), '白细胞（可变形@能）→ L-deform');
  ok(!has(rbc, 'L-deform'), '红细胞 没记可变形 → 不触发 L-deform（零误命中）');
  eq(wbc.props.可变形.role, '能', '白细胞 可变形@能，出处七下p.55');

  /* L-antagonist：教材原话「一组骨骼肌只能收缩牵拉骨改变位置，而不能将骨复位」 */
  const muscle = find('骨骼肌');
  ok(has(muscle, 'L-antagonist'), '骨骼肌（单向@是）→ L-antagonist');
  eq(muscle.props.单向.role, '是', '骨骼肌 单向@是，出处八上p.47');

  /* 肱二头肌推不出 L-antagonist——「只能单向做功」记在骨骼肌这个集合上，
     肱二头肌自己没有。这是「属性挂在哪个层级」的问题，不是漏填：
     法则要说的是「骨骼肌必须成对配置」这个结论，肱二头肌只是例子。 */
  ok(!has(find('肱二头肌'), 'L-antagonist'),
    '肱二头肌 不命中 L-antagonist（单向记在骨骼肌这个集合上，子部件不继承）');

  /* L-reabsorb 仍然推不动，而且是另一种原因：它要跨两个部件匹配——
     滤过在肾小球，重吸收在肾小管。meet 只看单个部件，看不了关系。 */
  ok(!has(find('肾小管'), 'L-reabsorb'),
    '肾小管 推不出 L-reabsorb——它要「滤过+重吸收」两端都在场，而这两端分属两个部件');
}

console.log(`\n结果：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
