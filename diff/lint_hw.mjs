/**
 * 图内分支残留检查。
 *
 * 判据（规划里定的）：图内函数体的 `if (` / `break` / `continue` / `?:` 必须为 0。
 * 图外（建表、编译、argmax、批量外壳）允许有 —— 那里本来就是离散的。
 *
 * 为什么连 `?:` 也查：三元和 if 一样是「运行时间随数据变」的分支，
 * 只是写起来短。之前 powHW 之外还藏了一处 `FNS[fnI] ? FNS[fnI](a) : factHW(a)`，
 * 分支藏在表达式里，光查 `if (` 是看不见的。
 */

import fs from 'node:fs';

const TARGETS = [
  {
    file: './sememe_vector_hw.mjs',
    inGraph: [
      'step', 'select', 'charDeltaHW', 'clampHW', 'vecAt',
      'cosineHW', 'euclidHW', 'literalScoreHW', 'classifyScoresHW',
    ],
  },
  {
    file: './calculus_hw.mjs',
    inGraph: [
      'step', 'select', 'isIntHW', 'powHW', 'factHW', 'evalHW', 'gradHW',
    ],
  },
];

// 切出所有 `export function xxx` 的函数体
function extractFns(src) {
  const fns = [];
  // 图内算子可能是内部函数（不 export），也要查
  const re = /(?:export\s+)?function\s+(\w+)/g;
  let m;
  while ((m = re.exec(src))) {
    const name = m[1];
    /* 先跳过参数表，再从 `)` 之后找函数体的 `{`。
     *
     *   原来直接 indexOf('{') —— 参数里有默认对象值时（`evalHW(c, env = {}, out)`）
     *   找的是那个 `{}`，深度一进一出就闭合，切出来的 body 是空的。
     *   空 body 自然查不出任何分支，于是这个函数被当成「干净」放过去。
     *   这个错不报错，只是把检查静默跳过 —— 比报错更坏。 */
    const pOpen = src.indexOf('(', re.lastIndex);
    if (pOpen < 0) continue;
    let pd = 0, k = pOpen;
    for (; k < src.length; k++) {
      if (src[k] === '(') pd++;
      else if (src[k] === ')') { pd--; if (pd === 0) break; }
    }
    const start = src.indexOf('{', k);
    if (start < 0) continue;
    re.lastIndex = start + 1;
    let depth = 1, i = start + 1;
    while (i < src.length && depth > 0) {
      const c = src[i];
      if (c === '{') depth++;
      else if (c === '}') depth--;
      i++;
    }
    fns.push({ name, body: src.slice(start + 1, i - 1) });
  }
  return fns;
}

// 去掉注释再查，否则注释里写个 `if` 就误报
function stripComments(s) {
  return s
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '')
    .replace(/([^:])\/\/.*$/gm, '$1');
}

let bad = 0;
let totalGraph = 0;

for (const t of TARGETS) {
  const src = fs.readFileSync(new URL(t.file, import.meta.url), 'utf8');
  const fns = extractFns(src);
  const graph = new Set(t.inGraph);

  console.log(`\n=== ${t.file} ===`);
  for (const f of fns) {
    const body = stripComments(f.body);
    const nIf = (body.match(/\bif\s*\(/g) || []).length;
    const nBr = (body.match(/\bbreak\b/g) || []).length;
    const nCn = (body.match(/\bcontinue\b/g) || []).length;
    // 三元：排除 `??` 和可选的 `?.`
    const nTern = (body.match(/\?(?![\?\.])/g) || []).length;
    const returns = (body.match(/\breturn\b/g) || []).length;
    const isGraph = graph.has(f.name);
    const dirty = nIf + nBr + nCn + nTern > 0;
    const flag = isGraph ? (dirty ? '❌' : '✅') : '·';
    if (isGraph) {
      totalGraph++;
      if (dirty) bad++;
    }
    console.log(
      `${flag} ${f.name.padEnd(20)} if=${nIf} break=${nBr} continue=${nCn} tern=${nTern} return=${returns} ${isGraph ? '[图内]' : '[图外]'}`
    );
  }

  // 白名单里的函数必须真的存在（防止改名后静默跳过）
  const found = new Set(fns.map(f => f.name));
  for (const g of t.inGraph) {
    if (!found.has(g)) {
      console.log(`❌ 白名单里的 ${g} 在文件里找不到 —— 改名了？`);
      bad++;
    }
  }
}

console.log(`\n图内函数 ${totalGraph} 个，分支残留 ${bad} 个`);
process.exit(bad === 0 ? 0 : 1);
