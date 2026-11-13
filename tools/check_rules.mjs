#!/usr/bin/env node
/**
 * 项目规范检查器 —— 把 PROJECT_RULES.md 的硬规则变成能跑的东西。
 *
 * 规范写在文档里，没人执行就是许愿。这个脚本跑一次，告诉你哪条违规了。
 *
 * 用法：
 *   node tools/check_rules.mjs           只看结果
 *   node tools/check_rules.mjs --json    机器可读
 *
 * 基线值写死在这里，是 2026-11-13 的实测。数字涨了就是违规，
 * 不是「新基线」—— 除非明确批准后手工改这里的常量。
 */

import { readdirSync, existsSync, statSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));

/** 2026-11-13 立规范当天实测。只许减，不许增。 */
const BASELINE = {
  scratchScripts: 304,   // 主目录 `_` 开头的一次性脚本（含 .py）
  bakFiles: 45,          // 主目录 .bak 备份
  topLevelFiles: 404,    // 主目录文件总数（不含目录、不含隐藏文件）
  readmeLines: 100,      // README 目标上限（当前超标，见下方 warning）
};

const issues = [];
const warns = [];
const oks = [];

const ls = (d) => { try { return readdirSync(d); } catch { return []; } };
// 隐藏文件（.git / .gitignore / .DS_Store）不算污染 —— 它们是工程设施，不是内容
const top = ls(ROOT).filter(f => !f.startsWith('.'));
// 目录不算污染 —— 新建 docs/、tools/ 是整理，不是乱放。只有文件数才是信噪比指标。
const topFiles = top.filter(f => { try { return statSync(join(ROOT, f)).isFile(); } catch { return false; } });

/* ── 1. 一次性脚本冻结 ── */
const scratch = top.filter(f => /^_.*\.(m?js|py)$/.test(f));
if (scratch.length > BASELINE.scratchScripts) {
  issues.push(`一次性脚本 ${scratch.length} 个，超过基线 ${BASELINE.scratchScripts} —— 新脚本应进 scratch/`);
} else if (scratch.length < BASELINE.scratchScripts) {
  oks.push(`一次性脚本 ${scratch.length} 个（基线 ${BASELINE.scratchScripts}，已减 ${BASELINE.scratchScripts - scratch.length}）`);
} else {
  oks.push(`一次性脚本 ${scratch.length} 个，冻结中（未新增）`);
}

/* ── 2. 备份文件冻结 ── */
const baks = top.filter(f => /\.bak/.test(f));
if (baks.length > BASELINE.bakFiles) {
  issues.push(`.bak 备份 ${baks.length} 个，超过基线 ${BASELINE.bakFiles} —— 备份应进 archive/，优先用 git`);
} else {
  oks.push(`.bak 备份 ${baks.length} 个（基线 ${BASELINE.bakFiles}）`);
}

/* ── 3. 顶层文件总数 ── */
if (topFiles.length > BASELINE.topLevelFiles) {
  issues.push(`顶层文件 ${topFiles.length} 个，超过基线 ${BASELINE.topLevelFiles} —— 新文件必须进子目录`);
} else {
  oks.push(`顶层文件 ${topFiles.length} 个（基线 ${BASELINE.topLevelFiles}）`);
}

/* ── 4. git ── */
if (!existsSync(join(ROOT, '.git'))) {
  issues.push('无 git —— 改动无回滚能力，这是最高优先级风险');
} else {
  oks.push('git 已初始化');
}

/* ── 5. README 导航化 ── */
const readme = join(ROOT, 'README.md');
if (existsSync(readme)) {
  const n = readFileSync(readme, 'utf8').split('\n').length;
  if (n > BASELINE.readmeLines) {
    warns.push(`README ${n} 行，超过导航上限 ${BASELINE.readmeLines} —— 细节应拆进 docs/`);
  } else {
    oks.push(`README ${n} 行（上限 ${BASELINE.readmeLines}）`);
  }
}

/* ── 6. 核心代码信噪比 ── */
const core = top.filter(f => f.endsWith('.js') && !f.startsWith('_') && !/\.bak/.test(f));
const ratio = topFiles.length ? core.length / topFiles.length : 0;
if (ratio < 0.15) {
  warns.push(`核心代码信噪比 ${(ratio * 100).toFixed(0)}%（${core.length}/${topFiles.length}）—— 低于 15%，找文件会开始费劲`);
} else {
  oks.push(`核心代码信噪比 ${(ratio * 100).toFixed(0)}%（${core.length}/${topFiles.length}）`);
}

/* ── 7. 核心模块必须有 export ── */
const noExport = [];
for (const f of core) {
  const src = readFileSync(join(ROOT, f), 'utf8');
  if (!/export\s+(function|const|class|default|\{)/.test(src)) noExport.push(f);
}
if (noExport.length) {
  warns.push(`${noExport.length} 个核心文件无 export（可能是死代码）：${noExport.join(', ')}`);
} else {
  oks.push('所有核心 .js 都有 export');
}

/* ── 8. 规范文档存在 ── */
if (!existsSync(join(ROOT, 'PROJECT_RULES.md'))) {
  issues.push('PROJECT_RULES.md 不存在');
} else {
  oks.push('PROJECT_RULES.md 存在');
}

/* ── 9. 结构文档（P1，缺失只提醒） ── */
for (const d of ['docs/ARCHITECTURE.md', 'docs/DECISIONS.md']) {
  if (!existsSync(join(ROOT, d))) warns.push(`${d} 未建立（P1）`);
}

/* ── 输出 ── */
if (process.argv.includes('--json')) {
  console.log(JSON.stringify({ ok: oks, warn: warns, fail: issues }, null, 2));
  process.exit(issues.length ? 1 : 0);
}

console.log('── 项目规范检查 ──\n');
for (const s of oks) console.log(`  ✅ ${s}`);
for (const s of warns) console.log(`  ⚠️  ${s}`);
for (const s of issues) console.log(`  ❌ ${s}`);
console.log(`\n违规 ${issues.length} 条，提醒 ${warns.length} 条，通过 ${oks.length} 条`);
console.log(issues.length ? '❌ 有硬违规' : warns.length ? '⚠️  硬规则通过，有 P1 待办' : '✅ 全部通过');
process.exit(issues.length ? 1 : 0);
