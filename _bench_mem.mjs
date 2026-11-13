const gc = () => { global.gc?.(); global.gc?.(); };
const mb = () => process.memoryUsage().heapUsed / 1048576;

gc(); const base = mb();

// 1. 只要义原那一块
let t = process.hrtime.bigint();
const { createSemanticLayer } = await import('./loader.js');
gc();
const afterImport = mb();
const importMs = Number(process.hrtime.bigint() - t) / 1e6;

t = process.hrtime.bigint();
const onlyCore = createSemanticLayer({ blocks: ['core'] });
const coreMs = Number(process.hrtime.bigint() - t) / 1e6;
gc(); const afterCore = mb();
const coreN = Object.keys(onlyCore.sememes || {}).length;

t = process.hrtime.bigint();
const full = createSemanticLayer();
const fullMs = Number(process.hrtime.bigint() - t) / 1e6;
gc(); const afterFull = mb();
const fullN = Object.keys(full.sememes || {}).length;

console.log('=== 内存与加载 ===');
console.log(`  空 Node 进程基线              ${base.toFixed(1)}MB`);
console.log(`  import loader.js 之后          ${(afterImport - base).toFixed(1)}MB  (${importMs.toFixed(0)}ms)`);
console.log(`  只加载 core 块（${coreN} 条义原）  +${(afterCore - afterImport).toFixed(1)}MB  (${coreMs.toFixed(0)}ms)`);
console.log(`  全量 28 个块（${fullN} 条义原）    +${(afterFull - afterCore).toFixed(1)}MB  (${fullMs.toFixed(0)}ms)`);
console.log(`  合计常驻                      ${(afterFull - base).toFixed(1)}MB`);
console.log('');
console.log('=== 各块体积 ===');
for (const [k, v] of Object.entries(full).sort((a, b) => 0)) { break; }
