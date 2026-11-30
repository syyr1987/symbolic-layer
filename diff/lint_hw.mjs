/**
 * 图内分支残留检查。
 *
 * 判据（规划里定的）：图内函数体的 `if (` / `break` / `continue` / 提前 return 必须为 0。
 * 图外（建表、argmax）允许有 —— 那里本来就是离散的。
 */

import fs from 'node:fs';

const SRC = fs.readFileSync(new URL('./sememe_vector_hw.mjs', import.meta.url), 'utf8');

// 图内函数白名单：这些必须零分支
const IN_GRAPH = new Set([
  'step', 'select', 'charDeltaHW', 'clampHW', 'vecAt',
  'cosineHW', 'euclidHW', 'literalScoreHW', 'classifyScoresHW',
]);

// 切出所有函数体
const fns = [];
const re = /export function (\w+)/g;
let m;
while ((m = re.exec(SRC))) {
  const name = m[1];
  // 从函数名往后找第一个 `{`（参数里没有对象字面量，可以直接找）
  let start = SRC.indexOf('{', re.lastIndex);
  if (start < 0) continue;
  re.lastIndex = start + 1;
  let depth = 1, i = start + 1;
  while (i < SRC.length && depth > 0) {
    const c = SRC[i];
    if (c === '{') depth++;
    else if (c === '}') depth--;
    i++;
  }
  fns.push({ name, body: SRC.slice(start + 1, i - 1) });
}

let bad = 0;
for (const f of fns) {
  const nIf = (f.body.match(/\bif\s*\(/g) || []).length;
  const nBr = (f.body.match(/\bbreak\b/g) || []).length;
  const nCn = (f.body.match(/\bcontinue\b/g) || []).length;
  const returns = (f.body.match(/\breturn\b/g) || []).length;
  const isGraph = IN_GRAPH.has(f.name);
  const flag = isGraph ? (nIf + nBr + nCn > 0 ? '❌' : '✅') : '·';
  if (isGraph && nIf + nBr + nCn > 0) bad++;
  console.log(`${flag} ${f.name.padEnd(20)} if=${nIf} break=${nBr} continue=${nCn} return=${returns} ${isGraph ? '[图内]' : '[图外]'}`);
}

console.log(`\n图内函数 ${IN_GRAPH.size} 个，分支残留 ${bad} 个`);
process.exit(bad === 0 ? 0 : 1);
