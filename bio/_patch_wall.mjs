/**
 * _patch_wall.mjs —— 给 body.mjs 的 10 处「壁厚」补 role
 *
 * 为什么必须分 role：
 *   同样是「壁厚」，有三种用途——
 *     心室壁的厚薄讲的是做功（L-thick）
 *     主动脉壁的厚薄讲的是承压（L-pressure）
 *     肺泡壁的厚薄讲的是扩散距离（L-dist）
 *   现在三者都叫「壁厚」，只看名字分不开，L-dist 一配就把心室也配进来了。
 *   role 就是拿来分开它们的。
 */
import fs from 'fs';

const p = 'body.mjs';
const lines = fs.readFileSync(p, 'utf8').split('\n');

/* 行号 → role
   81/96/110/128  腔室（左右心房、左右心室）  → work      做功厚度
   179/216/235    血管（主动脉、动脉、静脉）    → pressure  承压厚度
   253/435/511    毛细血管、肺泡、小肠绒毛      → diffusion 扩散距离（一层上皮） */
const ROLE = {
  81: 'work', 96: 'work', 110: 'work', 128: 'work',
  179: 'pressure', 216: 'pressure', 235: 'pressure',
  253: 'diffusion', 435: 'diffusion', 511: 'diffusion',
};

let n = 0;
for (const [ln, role] of Object.entries(ROLE)) {
  const i = Number(ln) - 1;
  if (!lines[i].includes('壁厚')) {
    console.error(`第 ${ln} 行不是壁厚：${lines[i]}`);
    process.exit(1);
  }
  if (lines[i].includes('role:')) { console.log(`第 ${ln} 行已有 role，跳过`); continue; }
  lines[i] = lines[i].replace("basis: 'no-number'", `basis: 'no-number', role: '${role}'`);
  n++;
}

fs.writeFileSync(p, lines.join('\n'));
console.log(`改了 ${n} 处`);
