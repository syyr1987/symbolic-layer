/* 一次性补丁：给消化相关的部件补「酶」这个量。
   教材里「有没有酶」是明确讲出来的，尤其肝脏那一句「胆汁中不含消化酶」——
   它是个天然的反例，说明这个「有没有」必须单独记，不能靠「在消化道里」默认有。 */
import fs from 'node:fs';

const F = new URL('./body.mjs', import.meta.url);
let src = fs.readFileSync(F, 'utf8');

/* 锚点：插在这行之后。锚点必须唯一，否则脚本会拒绝执行。 */
const HAS = [
  ["唾液: { v: '含唾液淀粉酶' },", '口腔'],
  ["胃液: { v: '含胃蛋白酶，呈强酸性' },", '胃'],
  ["消化液: { v: '含肠液、胰液、胆汁' },", '小肠'],
  ["props: { 功能: { v: '分泌消化液，其中含消化酶' } },", '消化腺'],
  ["作用: { v: '唾液中的唾液淀粉酶把一部分淀粉初步分解成麦芽糖' },", '唾液腺'],
  ["分泌: { v: '胃液，含胃蛋白酶' },", '胃腺'],
  ["分泌: { v: '胰液，含消化糖类、蛋白质和脂肪的酶' },", '胰腺'],
  ["分泌: { v: '肠液，含消化糖类、蛋白质和脂肪的酶' },", '肠腺'],
];
const NONE = [
  ["消化酶: { v: '胆汁中不含消化酶' },", '肝脏'],
];

let n = 0;
for (const [anchor, who] of HAS) {
  const cnt = src.split(anchor).length - 1;
  if (cnt !== 1) { console.error(`锚点不唯一(${cnt})：${who} ← ${anchor}`); process.exit(1); }
  const indent = anchor.match(/^\s*/)[0];
  src = src.replace(anchor, `${anchor}\n${indent}酶: { v: '有', role: '有' },`);
  n++;
}
for (const [anchor, who] of NONE) {
  const cnt = src.split(anchor).length - 1;
  if (cnt !== 1) { console.error(`锚点不唯一(${cnt})：${who} ← ${anchor}`); process.exit(1); }
  const indent = anchor.match(/^\s*/)[0];
  src = src.replace(anchor, `${anchor}\n${indent}酶: { v: '无', role: '无' },`);
  n++;
}

fs.writeFileSync(F, src);
console.log(`补了 ${n} 处「酶」`);
