import { createSemanticLayer } from './loader.js';
const sl = createSemanticLayer();
const S = sl.sememes || sl.S || {};
const g = k => S[k] || {};
for (const k of ['commodity|商品','money|货币','wage|工资']) {
  const s = g(k);
  console.log('=== ' + k);
  console.log('  一句话:', s.plain || '(空)');
  console.log('  长解释:', (s.note||'(空)').slice(0,120) + '...');
  console.log('  上位:', (s.up||[]).join(','));
  console.log('  学科:', (s.field||[]).join(','));
  console.log('  down:', (s.down||[]).length);
}
// 有多少义原有 note / plain
const all = Object.keys(S);
const cnt = f => all.filter(k => S[k] && S[k][f]).length;
console.log('\n义原总数', all.length, '| 有 plain', cnt('plain'), '| 有 note', cnt('note'), '| 有 up', cnt('up'));
