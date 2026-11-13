/* 遇到没见过的说法时，两种方案各要改什么 */
const C = await import('./calculus.js');
const M = await import('./math_zh.js');

const NEW = [
  'x的微商',                    // 老说法
  '对x求一次导',                 // 换个语序
  'x的三次方的导数',             // 「三次方」不是「立方」
  'x的平方的变化率',             // 「变化率」不是「导数」
  '求x^3关于x的导数',            // 「关于」
  'x^3的导函数',                // 「导函数」
];
console.log('=== 没见过的说法 ===');
for (const q of NEW) {
  let r; try { r = M.ask(q); } catch (e) { r = { ok: false, why: e.message }; }
  console.log(`  ${q.padEnd(16, '　')} ${r.ok ? '✓ ' + r.text : '✗ ' + (r.why || '').slice(0, 30)}`);
}
