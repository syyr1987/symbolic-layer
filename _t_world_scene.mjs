/**
 * 世界层场景 —— 同一个场景能不能出图又出话
 *
 * 测的不是「画得好不好看」，是四件事：
 *   ① 一份场景能不能同时出图和出话
 *   ② 改场景里的东西，图和话是不是一起变（不是各存一份）
 *   ③ 坏场景能不能拦住（力作用在不存在的对象上、方向算不出来）
 *   ④ 渲染是不是纯函数（同一份场景渲两次一模一样）
 *
 * 第 ② 条是重点。如果改角度只有图变、话不变，说明话是另写的一份 —— 那就又回到
 * 「改一处忘一处」。两边必须都从场景读。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderScene, describeScene, validateScene, sceneReport, resolveGeom, resolveDir } from './world_scene.js';

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log(`  ✓ ${name}`); }
  else { fail++; console.log(`  ✗ ${name}`); if (extra !== undefined) console.log('     ', JSON.stringify(extra).slice(0, 300)); }
}

const DIR = path.dirname(fileURLToPath(import.meta.url));
const raw = JSON.parse(fs.readFileSync(path.join(DIR, 'scenes/incline_block.json'), 'utf8'));
const clone = () => JSON.parse(JSON.stringify(raw));

console.log('\n── ① 一份场景，两个出口 ──');
{
  const errs = validateScene(raw);
  ok('场景校验通过', errs.length === 0, errs);

  const svg = renderScene(raw);
  ok('出图：是合法 SVG', svg.startsWith('<svg') && svg.includes('</svg>'));
  ok('出图：三个力箭头都在（三个不同颜色）',
    svg.includes('#dc2626') && svg.includes('#2563eb') && svg.includes('#059669'));
  ok('出图：物块画成多边形', svg.includes('<polygon'));
  ok('出图：标了世界名', svg.includes('science:physics:classical'));

  const txt = describeScene(raw);
  ok('出话：提到三个力', /重力/.test(txt) && /支持力/.test(txt) && /摩擦力/.test(txt));
  ok('出话：提到质量', txt.includes('2 kg') || txt.includes('质量'));
  ok('出话：提到斜面倾角 30', txt.includes('30°'));
  ok('出话：提到坐标系', txt.includes('沿斜面'));
  ok('出话：提到所求', txt.includes('加速度'));

  fs.writeFileSync(path.join(DIR, '_out_incline.svg'), svg);
  fs.writeFileSync(path.join(DIR, '_out_incline.txt'), txt);
}

console.log('\n── ② 改场景，图和话一起变 ──');
{
  // 把斜面角度从 30° 改成 45°：斜面线、物块位置、力方向全都跟着动
  const s = clone();
  s.objects.find(o => o.id === 'incline').angle = 45;

  const svg30 = renderScene(raw), svg45 = renderScene(s);
  ok('改角度 → 图变了', svg30 !== svg45);

  const t30 = describeScene(raw), t45 = describeScene(s);
  ok('改角度 → 话里的角度跟着变', t30.includes('30°') && t45.includes('45°') && !t45.includes('30°'), t45);

  // 加一个力：图和话都得跟着多一个
  const s2 = clone();
  s2.forces.push({ on: 'block', kind: '拉力', label: 'F', expr: 'F', dir: { along: 'incline', sense: 'up' }, len: 1.2 });
  const svg2 = renderScene(s2), t2 = describeScene(s2);
  ok('加一个力 → 图上多一条箭头', (svg2.match(/<polygon/g) || []).length > (svg30.match(/<polygon/g) || []).length);
  ok('加一个力 → 话里说「4 个力」', t2.includes('4 个力'), t2);

  // 删一个力：两边都得少
  const s3 = clone();
  s3.forces = s3.forces.filter(f => f.label !== 'f');
  const svg3 = renderScene(s3), t3 = describeScene(s3);
  ok('删摩擦力 → 图上少一条箭头', (svg3.match(/<polygon/g) || []).length < (svg30.match(/<polygon/g) || []).length);
  ok('删摩擦力 → 话里不提摩擦力了', !/摩擦力/.test(t3) && t3.includes('2 个力'), t3);
}

console.log('\n── ③ 坏场景拦得住 ──');
{
  const a = clone();
  a.forces[0].on = '不存在的物体';
  const ea = validateScene(a);
  ok('力作用在不存在的对象上 → 报错', ea.some(e => /不存在的对象/.test(e)), ea);

  const b = clone();
  b.forces[0].dir = { normal_to: '没这个面' };
  const eb = validateScene(b);
  ok('方向指向不存在的对象 → 报错', eb.some(e => /没有对象/.test(e)), eb);

  const c = clone();
  delete c.world;
  ok('没写世界 → 报错', validateScene(c).some(e => /world/.test(e)));

  const d = clone();
  d.forces[0].label = '';
  ok('力没标签 → 报错', validateScene(d).some(e => /没有标签/.test(e)));

  const e = clone();
  e.objects.push({ id: 'block', kind: '物块' });
  ok('对象 id 重复 → 报错', validateScene(e).some(e => /重复/.test(e)));

  const r = sceneReport(a);
  ok('坏场景 → report 不给图也不给话', r.ok === false && r.svg === null && r.text === null);
}

console.log('\n── ④ 纯函数 ──');
{
  ok('同一份场景渲两次，结果一字不差', renderScene(raw) === renderScene(raw));
  ok('同一份场景说两次，结果一字不差', describeScene(raw) === describeScene(raw));
  const deep = JSON.stringify(raw);
  renderScene(raw); describeScene(raw);
  ok('渲染和说话都不改原场景', JSON.stringify(raw) === deep);
}

console.log('\n── ⑤ 方向是算出来的，不是写死的 ──');
{
  // 垂直斜面的方向：30° 斜面 → 法向约 (-0.5, 0.866)
  const svg = renderScene(raw);
  // 把斜面改成 45°，法向应变成 (-0.707, 0.707)，箭头坐标跟着变
  const s = clone();
  s.objects.find(o => o.id === 'incline').angle = 45;
  const svg2 = renderScene(s);
  ok('换斜面角度 → 支持力箭头位置变了（方向是算的）', svg !== svg2);
  ok('换斜面角度 → 话里说「垂直斜面」不变（说的是关系不是坐标）',
    describeScene(s).includes('垂直斜面'), describeScene(s));
}

console.log('\n── ⑥ 方向的正负 ──');
{
  // 这一节是补的。之前 27 项测试全绿，但图上摩擦力画成了沿斜面向下，
  // 而「话」说的是「沿斜面向上」—— 图和话对不上，测试一条都没拦住。
  // 原因：只测了「换个角度箭头位置会变」，没测「箭头到底朝哪边」。
  const geo = resolveGeom(raw);
  const up = resolveDir({ along: 'incline', sense: 'up' }, raw, geo);
  const dn = resolveDir({ along: 'incline', sense: 'down' }, raw, geo);
  const nm = resolveDir({ normal_to: 'incline', out: 1 }, raw, geo);

  ok('沿斜面向上 → y 分量为正（斜面的 to 在顶端）', up[1] > 0, up);
  ok('沿斜面向下 → y 分量为负', dn[1] < 0, dn);
  ok('向上和向下正好相反', Math.abs(up[0] + dn[0]) < 1e-9 && Math.abs(up[1] + dn[1]) < 1e-9);
  ok('垂直斜面向外 → y 分量为正（朝上、离开斜面）', nm[1] > 0, nm);
  ok('法向与沿斜面方向垂直', Math.abs(up[0] * nm[0] + up[1] * nm[1]) < 1e-9);
  ok('法向朝外（背离斜面，与斜面法线同侧）', nm[1] > 0);

  // 30° 斜面的具体值：向上 (0.866, 0.5)，向外 (-0.5, 0.866)
  ok('30° 斜面：沿斜面向上 = (0.866, 0.500)',
    Math.abs(up[0] - 0.866) < 0.001 && Math.abs(up[1] - 0.5) < 0.001, up);
  ok('30° 斜面：垂直斜面向外 = (-0.500, 0.866)',
    Math.abs(nm[0] + 0.5) < 0.001 && Math.abs(nm[1] - 0.866) < 0.001, nm);

  // 图和话必须说同一件事：摩擦力说「沿斜面向上」，箭头就得朝上
  const f = raw.forces.find(x => x.kind === '摩擦力');
  ok('场景里的摩擦力确实写的是「沿斜面向上」', f.dir.sense === 'up');
  ok('话里说「沿斜面向上」', describeScene(raw).includes('沿斜面向上'));
  ok('图上摩擦力箭头朝上（与话一致）',
    resolveDir(f.dir, raw, geo)[1] > 0);
}

console.log(`\n${'─'.repeat(46)}`);
console.log(`  世界层场景：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
