/**
 * 闭包哨兵 —— 命令行入口。
 *
 * 算法在 oracle.js，这里只管「跑一遍、打印出来」。
 * 分开是因为 closure.js 要用 oracle 验自己，而 oracle 不该反过来依赖闭包怎么建 ——
 * 静态 import 会成环，动态 import 会死在 top-level await 上（实测过）。
 */

import { pathToFileURL } from 'url';
import { verifyClosure, report } from './oracle.js';

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { loadClosure } = await import('./closure.js');
  const kinds = process.argv.slice(2).filter(a => !a.startsWith('--'));
  for (const kind of (kinds.length ? kinds : ['cube', 'cuboid'])) {
    try {
      const cl = loadClosure(kind, { force: process.argv.includes('--force') });
      const res = verifyClosure(kind, cl);
      console.log(report(kind, res));
      console.log(`  闭包 ${cl.facts.length} 条，${cl.cached ? '读缓存' : '现算'}\n`);
    } catch (e) {
      console.log(`【${kind}】跑不了：${e.message}\n`);
    }
  }
}

export { verifyClosure, report };
