/* 死义原扫描：义原声明了 def（有可算的知识），但代码里从来没有按 for_calc 调过它。
 *
 *   判据只看一件事：全库 JS 里有没有出现这个 for_calc 字符串。
 *   出现即「被引用」，没出现即「死」—— 但「被引用」还要分两种情况：
 *     a) 真的调了 calc/lawOf  → 活的
 *     b) 只在注释或字符串里出现 → 仍是死的
 *   所以扫两遍：先找字符串，再判断上下文是不是调用。
 */
import fs from 'fs';
import path from 'path';

const dir = '.';
const sem = JSON.parse(fs.readFileSync('./core/sememes.json', 'utf8'));
const E = sem.entries;

// 1. 收集所有「有 def」的义原
const withDef = [];
for (const [k, v] of Object.entries(E)) {
  const df = v.def;
  if (!df) continue;
  const isObj = typeof df === 'object' && df.kind;
  if (!isObj) continue;
  const fc = String(v.for_calc || '').split(',').map(s => s.trim()).filter(Boolean);
  withDef.push({ key: k, zh: v.zh, kind: df.kind, forCalc: fc, hasCalc: !!v.calc });
}

// 2. 收集所有 JS 源码（排除备份、回归、临时）
const files = fs.readdirSync(dir).filter(f =>
  (f.endsWith('.js') || f.endsWith('.mjs')) &&
  !f.includes('.bak') && !f.startsWith('_reg') && !f.startsWith('_audit') && !f.startsWith('_t_')
);
const src = {};
for (const f of files) src[f] = fs.readFileSync(path.join(dir, f), 'utf8');

// 3. 对每个 for_calc，判断它在代码里的出现性质
const CALL_RE = fc => [
  new RegExp(`calcLaw\\s*\\(\\s*[^,)]*['"\`]${fc}['"\`]`),
  new RegExp(`lawOf\\s*\\(\\s*['"\`]${fc}['"\`]`),
  new RegExp(`calc\\s*\\(\\s*['"\`]${fc}['"\`]`),
  new RegExp(`['"\`]${fc}['"\`]`),
];

const report = { live: [], dead: [], onlyComment: [], noForCalc: [] };

for (const s of withDef) {
  if (!s.forCalc.length) { report.noForCalc.push(s); continue; }
  let best = null;
  for (const fc of s.forCalc) {
    for (const [f, code] of Object.entries(src)) {
      // 剥掉注释和字符串内容，看剩下的是不是真调用
      const stripped = code
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/^\s*\/\/.*$/gm, '');
      const callHit = [
        new RegExp(`calcLaw\\s*\\(\\s*[^,)]*['"\`]${fc}['"\`]`).test(stripped),
        new RegExp(`lawOf\\s*\\(\\s*['"\`]${fc}['"\`]`).test(stripped),
        new RegExp(`calc\\s*\\(\\s*['"\`]${fc}['"\`]`).test(stripped),
      ].some(Boolean);
      const strHit = new RegExp(`['"\`]${fc}['"\`]`).test(stripped);
      if (callHit) { best = { fc, file: f, how: 'call' }; break; }
      if (strHit && !best) best = { fc, file: f, how: 'string' };
    }
    if (best && best.how === 'call') break;
  }
  if (!best) report.dead.push(s);
  else if (best.how === 'string') report.onlyComment.push({ ...s, at: best.file });
  else report.live.push({ ...s, at: best.file });
}

const byKind = arr => {
  const m = {};
  for (const x of arr) m[x.kind] = (m[x.kind] || 0) + 1;
  return m;
};

console.log('有 def 的义原:', withDef.length);
console.log('  live（代码里真调了）:', report.live.length, byKind(report.live));
console.log('  onlyString（只以字符串出现，没调）:', report.onlyComment.length, byKind(report.onlyComment));
console.log('  dead（代码里完全没有）:', report.dead.length, byKind(report.dead));
console.log('  noForCalc（有 def 但没 for_calc，天然拉不到）:', report.noForCalc.length, byKind(report.noForCalc));

fs.writeFileSync('/tmp/audit_dead.json', JSON.stringify(report, null, 1));

console.log('\n=== dead 明细（前 40）===');
for (const s of report.dead.slice(0, 40)) console.log(` [${s.kind}] ${s.key}  for_calc=${s.forCalc.join(',')}`);
console.log('\n=== onlyString 明细（前 40）===');
for (const s of report.onlyComment.slice(0, 40)) console.log(` [${s.kind}] ${s.key}  for_calc=${s.forCalc.join(',')}  at=${s.at}`);
console.log('\n=== noForCalc 明细（前 20）===');
for (const s of report.noForCalc.slice(0, 20)) console.log(` [${s.kind}] ${s.key}`);
