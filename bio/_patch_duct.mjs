/* 一次性补丁：把「有没有导管」从注释里搬到属性上。
   教材依据（R-C29，只补教材明确写了的）：
     七下p.96「与唾液腺、汗腺不同，内分泌腺没有导管，它们的分泌物——激素，
              直接进入腺体内的毛细血管，并随着血液循环输送到全身各处」
     七下p.26「唾液腺分泌的唾液，通过导管流入口腔」
     七下p.29「胆汁经导管流入十二指肠」「胰液通过导管流入十二指肠」
   胃腺、肠腺教材没讲有没有导管——不填。没有依据就不填，不靠「它在消化道里」推。 */
import fs from 'node:fs';

const F = new URL('./body.mjs', import.meta.url);
let src = fs.readFileSync(F, 'utf8');

const NO_DUCT = ['垂体', '甲状腺', '胸腺', '肾上腺', '性腺', '胰岛'];
const HAS_DUCT = [
  ['唾液腺', '七下p.26「唾液腺分泌的唾液，通过导管流入口腔」'],
  ['肝脏', '七下p.29「胆汁经导管流入十二指肠」'],
  ['胰腺', '七下p.29「胰液通过导管流入十二指肠」'],
];

function insertAfterProps(name, line) {
  const idAnchor = `id: 'body:${name}'`;
  const i = src.indexOf(idAnchor);
  if (i < 0) { console.error(`找不到部件：${name}`); process.exit(1); }
  const j = src.indexOf('props: {', i);
  if (j < 0) { console.error(`${name} 没有 props`); process.exit(1); }
  /* 单行 props（props: { ... }）要特殊处理，否则插到对象外面去 */
  const lineEnd = src.indexOf('\n', j);
  const seg = src.slice(j, lineEnd);
  if (seg.includes('}') && !seg.trim().endsWith('{')) {
    /* props: { ... }, 单行 */
    const close = src.lastIndexOf('}', lineEnd);
    src = src.slice(0, close) + `, ${line.trim()}` + src.slice(close);
  } else {
    const nl = lineEnd + 1;
    src = src.slice(0, nl) + '      ' + line.trim() + '\n' + src.slice(nl);
  }
}

for (const n of NO_DUCT) {
  insertAfterProps(n, `导管: { v: '无', role: '无', basis: 'presence', src: '七下p.96「内分泌腺没有导管，分泌物直接进入腺体内的毛细血管」' },`);
}
for (const [n, srcText] of HAS_DUCT) {
  insertAfterProps(n, `导管: { v: '有', role: '有', basis: 'presence', src: '${srcText}' },`);
}

fs.writeFileSync(F, src);
console.log(`补了 ${NO_DUCT.length + HAS_DUCT.length} 处「导管」`);
