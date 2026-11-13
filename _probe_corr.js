import { createSemanticLayer } from './loader.js';
import { buildCorrespondence } from './correspondence.js';

const sl = createSemanticLayer();
const C = buildCorrespondence(sl);

let bad = 0;
console.log('=== 数据完整性 ===');
for (const l of C.links) {
  const errs = [];
  const S = C.sidesOf(l);
  const tag = l.topic || `${l.marx} ↔ ${l.west}`;

  for (const [f, k] of Object.entries(S)) {
    if (!C.frames[f]) errs.push(`未注册框架: ${f}`);
    if (k && !sl.sememes[k]) errs.push(`${f} 义原不存在: ${k}`);
  }
  const have = Object.values(S).filter(Boolean);
  if (!have.length) errs.push('一个概念都没有');
  if (have.length < 2 && l.rel !== 'absent') errs.push('少于两个概念但 rel 不是 absent');
  if (!['same', 'overlap', 'contested', 'absent'].includes(l.rel)) errs.push('rel 非法: ' + l.rel);

  // 记录层：每个有概念的框架都要有立场，否则等于假装它没观点
  for (const [f, k] of Object.entries(S)) {
    if (!l.stance || !l.stance[f]) errs.push(`缺 stance.${f}（记录层）`);
  }
  if (!l.phenomenon && !l.topic) errs.push('缺 phenomenon/topic');
  if (!l.diff) errs.push('缺 diff');
  if (!l.verdict) errs.push('缺 verdict（判断层）');

  if (errs.length) { bad++; console.log('  ✗ ' + tag + '  ' + errs.join(' / ')); }
}
console.log(bad ? `  ${bad} 条有问题` : `  ${C.links.length} 条全部完整`);

// 总纲的判断层 —— divide 七项缺一不可，缺了「以人为本」就只剩口号
const d = C.root && C.root.divide;
const need = ['core', 'society', 'capital', 'coexist', 'failure', 'test', 'guard'];
const miss = need.filter(k => !d || !d[k]);
console.log(miss.length ? `  ✗ 总纲判断层缺: ${miss.join(', ')}` : `  总纲判断层 ${need.length} 项齐全`);

// 框架内部分歧 —— schools 和 split 必须成对。只有 schools 没有 split，
//   就是「我知道这框架里坐着两派」但说不出他们在争什么、怎么分辨。
//   有 split 没 schools 更糟：路径写出来了，没人认领。
const splitBad = [];
for (const f of Object.keys(C.frames)) {
  const sch = C.schoolsOf(f), sp = C.splitOf(f);
  if (!sch && !sp) continue;
  if (!sch || !sp) { splitBad.push(`${f}: schools/split 缺一`); continue; }
  const ks = Object.keys(sch);
  for (const k of ks) {
    if (!sch[k].zh) splitBad.push(`${f}.${k} 缺 zh`);
    if (!sch[k].claim) splitBad.push(`${f}.${k} 缺 claim`);
    if (!sp[k]) splitBad.push(`${f}.${k} 在 split 里没有路径`);
  }
  if (!sp.over) splitBad.push(`${f}.split 缺 over（没说争什么）`);
  if (!sp.test) splitBad.push(`${f}.split 缺 test（没法在现实里分辨）`);
}
console.log(splitBad.length
  ? `  ✗ 内部分歧: ${splitBad.join('; ')}`
  : `  内部分歧 ${C.splitFrames().length} 组结构完整`);

console.log('\n=== 框架内部分歧 ===');
for (const f of C.splitFrames()) console.log(C.renderSplit(f) + '\n');

// 辩驳 —— 没有 blind 就没有辩驳，只有并列介绍。
//   blind 必须是「这套解释吃不到哪片现象」，写成「有待完善」就等于没写。
const dbBad = [];
const known = f => {
  const [p, c] = String(f).split(':');
  if (c) return !!(C.frames[p] && C.frames[p].schools && C.frames[p].schools[c]);
  return !!C.frames[f];
};
for (const db of C.debates) {
  if (!db.q) dbBad.push('有一条辩题缺 q');
  if (!db.verdict) dbBad.push(`${db.q}: 缺 verdict`);
  const sides = Object.keys(db.sides || {});
  if (sides.length < 3) dbBad.push(`${db.q}: 只有 ${sides.length} 方，构不成辩驳`);
  for (const f of sides) {
    if (!known(f)) dbBad.push(`${db.q}: 未注册框架 ${f}`);
    const s = db.sides[f];
    if (!s.claim) dbBad.push(`${db.q}.${f}: 缺 claim`);
    if (!s.covers) dbBad.push(`${db.q}.${f}: 缺 covers（说不出能解释什么）`);
    if (!s.blind) dbBad.push(`${db.q}.${f}: 缺 blind（说不出解释不了什么）`);
  }
  for (const c of db.clash || []) {
    if (!Array.isArray(c) || c.length < 3) { dbBad.push(`${db.q}: clash 项不是三元组`); continue; }
    if (!known(c[0])) dbBad.push(`${db.q}: clash 攻击方未注册 ${c[0]}`);
    if (!known(c[1])) dbBad.push(`${db.q}: clash 被攻方未注册 ${c[1]}`);
    if (!c[2] || c[2].length < 10) dbBad.push(`${db.q}: clash 打得太空`);
  }
}
console.log(dbBad.length
  ? `  ✗ 辩驳: ${dbBad.join('; ')}`
  : `  辩驳 ${C.debates.length} 条结构完整`);

console.log('\n=== 总纲 ===');
console.log(C.principle());

console.log('\n=== 两方对照 ===');
for (const [a, b, q] of [
  ['value|价值', 'price|价格', '马克思的价值和经济学里的价格是一回事吗'],
  ['labor_power|劳动力', 'labor|劳动', '劳动力和劳动'],
  ['use_value|使用价值', 'utility|效用', '使用价值和效用'],
]) {
  const l = C.pair(a, b);
  console.log('【' + q + '】' + (l ? '' : '  ✗ 没建'));
  if (l) console.log('  ' + C.render(l, a).split('\n').join('\n  '));
  console.log('');
}

console.log('=== 多框架对照 ===');
for (const l of C.links.filter(x => x.sides)) {
  console.log('【' + l.topic + '】');
  console.log('  ' + C.render(l).split('\n').join('\n  '));
  console.log('');
}

console.log('=== 反向查询 ===');
for (const k of ['profit|利润', 'unemployment|失业', 'institution|制度', 'innovation|创新']) {
  const ls = C.of(k);
  console.log(k + ' → ' + (ls.length
    ? ls.map(l => l.topic || `${C.zh(l.marx)}↔${C.zh(l.west)}`).join('、')
    : '无'));
}

console.log('\n=== 覆盖统计 ===');
const byFrame = {};
for (const l of C.links) {
  for (const [f, k] of Object.entries(C.sidesOf(l))) if (k) byFrame[f] = (byFrame[f] || 0) + 1;
}
console.log('框架 ' + Object.keys(C.frames).length + ' 个 / 对照 ' + C.links.length + ' 条');
console.log(Object.entries(byFrame).map(([f, n]) => `${C.frameZh(f)} ${n}`).join(' · '));
const byRel = {};
for (const l of C.links) byRel[l.rel] = (byRel[l.rel] || 0) + 1;
console.log('same ' + (byRel.same || 0) + ' / overlap ' + (byRel.overlap || 0) + ' / contested ' + (byRel.contested || 0));
