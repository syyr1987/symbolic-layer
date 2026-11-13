import { createSemanticLayer } from './loader.js';
const sl = createSemanticLayer();
const has = w => (sl.sensesOf(w) || []).length > 0;
const info = w => {
  const ss = sl.sensesOf(w) || [];
  return ss.length ? `义项${ss.length} [${[...new Set(ss.map(s => s.pos))].join(',')}]` : '不在词典';
};

function trace(s) {
  console.log(`\n${'='.repeat(60)}\n${s}   （${s.length} 字：${[...s].map((c, i) => i + c).join(' ')}）\n`);
  const out = [];
  let i = s.length;
  let step = 0;
  while (i > 0) {
    step++;
    const tried = [];
    let hit = null;
    for (let L = Math.min(10, i); L >= 1; L--) {
      const cand = s.slice(i - L, i);
      const ok = has(cand);
      tried.push(`${L}字「${cand}」${ok ? '✓' : '✗'}`);
      if (ok) { hit = cand; break; }
    }
    console.log(`第${step}步  i=${i}（已切部分：${out.join('|') || '空'}）`);
    console.log(`   试：${tried.join('  ')}`);
    if (hit) {
      console.log(`   → 切出「${hit}」  ${info(hit)}`);
      // 往左多看一字：能不能组成更长的词
      const left = i - hit.length - 1;
      if (left >= 0) {
        const longer = s[left] + hit;
        if (has(longer)) console.log(`   ⚠ 往左多带一字「${longer}」也是词（${info(longer)}）—— 这里选了短的`);
        const cross = s.slice(left, i);
        if (has(cross) && cross !== hit) console.log(`   ⚠ 往左取「${cross}」也是词（${info(cross)}）`);
      }
      out.unshift(hit); i -= hit.length;
    } else {
      console.log(`   → 无词可切，单字「${s[i - 1]}」`);
      out.unshift(s[i - 1]); i -= 1;
    }
  }
  console.log(`\n结果：${JSON.stringify(out)}`);
  return out;
}

for (const s of ['农民用锄头挖地', '老师给学生发书']) trace(s);

console.log(`\n${'='.repeat(60)}\n这几个词的义项对比\n`);
for (const w of ['民用', '农民', '生发', '学生']) console.log(`  ${w.padEnd(4)} ${info(w)}`);
