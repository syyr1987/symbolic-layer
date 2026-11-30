/* 一次性补丁：补「能收缩」这个有无型量。
   为什么要单独拆出来：「收缩力」在心室上讲的是力的大小（左心室比右心室强），
   在肌肉上讲的是「能不能收缩」——同一句属性名两种含义。
   混在一起，L-contract（能主动收缩的结构…）就没法只挑出真能收缩的。

   教材依据（R-C29）：
     七下p.61「当心房收缩时，血液被压出心房…接着心室收缩」
     八上p.47「一组骨骼肌只能收缩牵拉骨改变位置」
     八上p.44「当肱二头肌收缩，肱三头肌舒张时，肘部弯曲」 */
import fs from 'node:fs';

const F = new URL('./body.mjs', import.meta.url);
let src = fs.readFileSync(F, 'utf8');

const CHAMBER = ['左心房', '右心房', '左心室', '右心室'];
const MUSCLE = [
  ['骨骼肌', '八上p.47「一组骨骼肌只能收缩牵拉骨改变位置」'],
  ['肱二头肌', '八上p.44「当肱二头肌收缩，肱三头肌舒张时，肘部弯曲」'],
  ['肱三头肌', '八上p.44「肱三头肌收缩，肱二头肌舒张时，肘部伸展」'],
];

function insertAfterProps(name, line) {
  const i = src.indexOf(`id: 'body:${name}'`);
  if (i < 0) { console.error(`找不到 ${name}`); process.exit(1); }
  const j = src.indexOf('props: {', i);
  const lineEnd = src.indexOf('\n', j);
  const seg = src.slice(j, lineEnd);
  if (seg.includes('}') && !seg.trim().endsWith('{')) {
    const close = src.lastIndexOf('}', lineEnd);
    src = src.slice(0, close) + `, ${line.trim()}` + src.slice(close);
  } else {
    src = src.slice(0, lineEnd + 1) + '      ' + line.trim() + '\n' + src.slice(lineEnd + 1);
  }
}

for (const n of CHAMBER) {
  insertAfterProps(n, `能收缩: { v: '能', role: '能', basis: 'presence', src: '七下p.61「当心房收缩时，血液被压出心房…接着心室收缩」' },`);
}
for (const [n, s] of MUSCLE) {
  insertAfterProps(n, `能收缩: { v: '能', role: '能', basis: 'presence', src: '${s}' },`);
}

fs.writeFileSync(F, src);
console.log(`补了 ${CHAMBER.length + MUSCLE.length} 处「能收缩」`);
