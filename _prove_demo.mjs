/* 端到端跑一遍证明题，看能推到哪儿 */
import * as M from './math_zh.js';

const line = (s = '') => console.log(s);

function show(q) {
  const r = M.ask(q);
  line('═'.repeat(64));
  line(`问：${q}`);
  line('═'.repeat(64));
  if (!r.ok) { line(`  ✗ ${r.error || r.why || '答不了'}\n`); return; }
  line(`答：${r.text}`);
  if (r.why) line(`依据：${r.why.map(w => w.zh).join('、')}`);

  // 一、依赖链
  if (r.proof) {
    line('\n【一】依据链（谁靠谁）');
    for (const w of r.proof) {
      line(`  【${w.zh}】 形式 ${w.form}`);
      for (const c of w.chain) {
        line(`    ${'  '.repeat(c.depth)}↳ ${c.zh || c.key}${c.terminal ? '  〔根〕' : ''}${c.meta ? '  〔元法则〕' : ''}${c.ref ? '  （见上）' : ''}`);
      }
    }
  }

  // 二、从定义推
  if (r.definition) {
    if (r.definition.ok) {
      line('\n【二】从定义推一遍（每一步都是算的，不是引的）');
      for (const s of r.definition.steps) {
        line(`  ${s.title}`);
        line(`    ${s.expr}`);
        line(`      依据：${s.why}  〔${s.key}〕`);
      }
      line(`  ∴ ${r.definition.statement}`);
    } else {
      line(`\n【二】从定义推：推不了 —— ${r.definition.why}`);
    }
  }

  // 三、记忆
  if (r.mem) {
    const tag = { new: '第一次算', hit_verified: '以前算过且对过账', hit_unverified: '以前算过但没对账', conflict: '和记忆冲突' }[r.mem.kind] || r.mem.kind;
    line(`\n【三】记忆：${tag}`);
  }
  line();
}

show('x^3的导数');
show('x^2的导数');
show('根号x的导数');
show('sin(x)的导数');
