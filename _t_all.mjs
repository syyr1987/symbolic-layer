/**
 * 全回归入口 —— 一个个跑，每个带超时，最后汇总。
 *
 * 为什么要有：37 个 `_t_*.mjs`，手工跑要分批（一次跑全部会卡住），
 *   而且一超时就整批停，看不出是哪个测试的问题。
 *   单个测试卡住不该拖垮全部 —— 超时就记一笔，接着跑下一个。
 *
 * 用法：node _t_all.mjs
 *   退出码 0 = 全过；1 = 有失败。
 *
 * 输出每行一个测试：✓/✗、耗时、最后一行输出（通常就是汇总行）。
 * 失败明细在末尾单独列，带 status 和 signal（超时会显示 SIGTERM）。
 */

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

const SELF = '_t_all.mjs';
const TIMEOUT_MS = 120000;   // 单个测试上限。_t_3d 75 项是最慢的，给它留够。
const SLOW_MS = 20000;

const files = fs.readdirSync('.')
  .filter((f) => /^_t_.*\.mjs$/.test(f) && f !== SELF)
  .sort();

let pass = 0, fail = 0;
const fails = [];
const slow = [];

for (const f of files) {
  const t0 = Date.now();
  const r = spawnSync('node', [f], { timeout: TIMEOUT_MS, encoding: 'utf8' });
  const ms = Date.now() - t0;
  const out = `${r.stdout || ''}${r.stderr || ''}`;
  const lines = out.trim().split('\n').filter(Boolean);
  const last = lines.length ? lines[lines.length - 1].trim() : '(无输出)';

  // 判据：进程正常退出（status 0）且没被信号杀掉。
  //   不看输出内容 —— 有些测试（_t_multi 那类）只在失败时打印，正常时是静的。
  const good = r.status === 0 && !r.signal;
  if (good) pass++;
  else {
    fail++;
    fails.push({ f, last, status: r.status, signal: r.signal, ms });
  }
  if (ms > SLOW_MS) slow.push(`${f} ${(ms / 1000).toFixed(0)}s`);

  const tag = good ? '✓' : '✗';
  const secs = (ms / 1000).toFixed(1).padStart(5);
  console.log(`${tag} ${f.padEnd(22)} ${secs}s  ${last.slice(0, 70)}`);
}

console.log(`\n═══ 过 ${pass} / 失败 ${fail} / 共 ${files.length} ═══`);
if (slow.length) console.log(`慢（>${SLOW_MS / 1000}s）: ${slow.join('，')}`);
if (fails.length) {
  console.log('\n失败明细：');
  for (const x of fails) {
    const why = x.signal ? `signal=${x.signal}（超时或被杀）` : `status=${x.status}`;
    console.log(`  ${x.f}  ${why}  ${(x.ms / 1000).toFixed(1)}s`);
    console.log(`    ${x.last.slice(0, 200)}`);
  }
}

process.exit(fail ? 1 : 0);
