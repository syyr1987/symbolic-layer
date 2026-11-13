const {createSemanticLayer}=require('./loader.js');
const {createQty}=require('./qty.js');
const Q=createQty({sl:createSemanticLayer()});

// [句子, 期望, 组]
// 期望：true=成立  false=不成立  null=答不出正常（不该硬答）
const CASES = [
  // A 基本判断
  ['一张桌子', true, 'A基本'],
  ['一条鱼', true, 'A基本'],
  ['一张鱼', false, 'A基本'],
  ['一条桌子', false, 'A基本'],
  ['一匹马', true, 'A基本'],
  ['一头马', false, 'A基本'],

  // B 多数量短语共现
  ['桌上有三本书和两支笔', true, 'B多短语'],
  ['他买了两斤苹果三根香蕉', true, 'B多短语'],
  ['桌上有三本笔和两支书', false, 'B多短语'],
  ['一辆车和一张桌子', true, 'B多短语'],

  // C 修饰语
  ['一张又大又红的桌子', true, 'C修饰'],
  ['一条很长的鱼', true, 'C修饰'],
  ['一张很大的鱼', false, 'C修饰'],
  ['三只黑色的小狗', true, 'C修饰'],

  // D 否定/疑问/条件
  ['他没有一本书', true, 'D否定疑问'],
  ['这里没有一张桌子', true, 'D否定疑问'],
  ['你有几本书', true, 'D否定疑问'],
  ['如果有一张桌子', true, 'D否定疑问'],
  ['他没有一张鱼', null, 'D否定疑问'],

  // E 约数
  ['十几个学生', true, 'E约数'],
  ['三四十个人', true, 'E约数'],
  ['一百来号人', true, 'E约数'],
  ['二十多辆汽车', true, 'E约数'],
  ['十几张桌子', true, 'E约数'],

  // F 动词定维度
  ['他把黄瓜切成三片', true, 'F动词'],
  ['他把纸揉成一团', true, 'F动词'],
  ['地上摊着一摊泥', true, 'F动词'],
  ['把黄瓜切成三根', null, 'F动词'],
  ['他把西瓜切成三块', true, 'F动词'],

  // G 分配/每
  ['每人一本书', true, 'G分配'],
  ['每个月一次', true, 'G分配'],
  ['每家一个商店', null, 'G分配'],

  // H 比较
  ['他比我多三本书', true, 'H比较'],
  ['这辆车比那辆贵三万块', true, 'H比较'],

  // I 无数量短语
  ['他吃苹果', null, 'I无数量'],
  ['他吃了一个苹果', true, 'I无数量'],
  ['桌子上放着书', null, 'I无数量'],

  // J 常见错用
  ['一个桌子', false, 'J错用'],
  ['一个鱼', false, 'J错用'],
  ['一条裤子', true, 'J错用'],
  ['一张裤子', false, 'J错用'],
  ['一只牛', false, 'J错用'],
  ['一头牛', true, 'J错用'],
  ['一粒米', true, 'J错用'],
  ['一颗米', null, 'J错用'],
  ['一滴水', true, 'J错用'],
  ['一颗水', false, 'J错用'],
  ['一滩水', true, 'J错用'],
  ['一摊水', true, 'J错用'],
  ['一坨水', false, 'J错用'],
  ['一股烟', true, 'J错用'],
  ['一片烟', null, 'J错用'],
];

const g = {};
let strict = 0, soft = 0, hurt = 0, rev = 0, unk = 0;
const revList = [], unkList = [], hurtList = [];
for (const [s, want, grp] of CASES) {
  const r = Q.judge(s);
  const got = r.ok;
  g[grp] = g[grp] || { n: 0, strict: 0, soft: 0, hurt: 0, rev: 0, unk: 0 };
  g[grp].n++;
  if (got === want) { strict++; g[grp].strict++; }
  else if (got === 'unusual') {
    // 非常规：识别出不对劲，但没判死。对期望 false 是「方向对」，对期望 true 是「误伤」
    if (want === false) { soft++; g[grp].soft++; }
    else { hurt++; g[grp].hurt++; hurtList.push(`${s}：${(r.why||'').slice(0,50)}`); }
  }
  else if (got === null) { unk++; g[grp].unk++; unkList.push(`${s}（期望${want}）`); }
  else { rev++; g[grp].rev++; revList.push(`${s} 期望${want} 实际${got}：${(r.why||'').slice(0,50)}`); }
}
const N = CASES.length;
console.log(`句级评测  共 ${N} 句\n`);
console.log(`  严格判对   ${strict}  ${(strict/N*100).toFixed(0)}%`);
console.log(`  弱判(方向对) ${soft}  — 判成「非常规」，识别出不对但没判死`);
console.log(`  弱判(误伤)   ${hurt}  — 本该成立却判成非常规`);
console.log(`  判反       ${rev}`);
console.log(`  不判       ${unk}`);
console.log('\n分组（严格/弱对/误伤/判反/不判）：');
for (const [k, v] of Object.entries(g)) {
  console.log(`  ${k.padEnd(10)} ${v.n}句  ${v.strict} / ${v.soft} / ${v.hurt} / ${v.rev} / ${v.unk}`);
}
if (revList.length) { console.log('\n=== 判反 ==='); revList.forEach(x => console.log('  ' + x)); }
if (hurtList.length) { console.log('\n=== 误伤 ==='); hurtList.forEach(x => console.log('  ' + x)); }
if (unkList.length) { console.log('\n=== 不判 ==='); unkList.forEach(x => console.log('  ' + x)); }
