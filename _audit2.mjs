/* 死义原扫描 v2：以 for_calc 为单位，判断每条「有知识的义原」在代码里有没有被真调过。
 *
 *   什么算「有知识」：有 calc 字段（公式）、或有 def（对象，可执行）、或有 identity（恒等式）。
 *   什么算「被真调」：代码里出现 calc/lawOf/calcLaw 且参数是这个 for_calc。
 *   只出现在注释、词表、字符串里不算。
 */
import fs from 'fs';

const sem = JSON.parse(fs.readFileSync('./core/sememes.json', 'utf8'));
const E = sem.entries;

const files = fs.readdirSync('.').filter(f =>
  (f.endsWith('.js') || f.endsWith('.mjs')) &&
  !f.includes('.bak') && !f.startsWith('_reg') && !f.startsWith('_audit') && !f.startsWith('_t_'));
const src = {};
for (const f of files) {
  let c = fs.readFileSync('./' + f, 'utf8');
  c = c.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  src[f] = c;
}

const know = [];
for (const [k, v] of Object.entries(E)) {
  const hasCalc = v.calc !== undefined;
  const hasDef = v.def && typeof v.def === 'object' && v.def.kind;
  const hasId = !!v.identity;
  if (!hasCalc && !hasDef && !hasId) continue;
  const fc = String(v.for_calc || '').split(',').map(s => s.trim()).filter(Boolean);
  know.push({ key: k, zh: v.zh, fc, kind: hasDef ? v.def.kind : (hasCalc ? 'calc' : 'identity') });
}

const hitOf = (fc, how) => {
  const pats = {
    lawOf: new RegExp(`lawOf\\s*\\(\\s*['"\`]${fc}['"\`]`),
    calc: new RegExp(`\\bcalc\\s*\\(\\s*['"\`]${fc}['"\`]`),
    calcLaw: new RegExp(`calcLaw\\s*\\([^)]*['"\`]${fc}['"\`]`),
    str: new RegExp(`['"\`]${fc}['"\`]`),
  };
  const out = [];
  for (const [f, code] of Object.entries(src)) {
    for (const h of ['lawOf', 'calc', 'calcLaw']) if (pats[h].test(code)) out.push({ f, how: h });
    if (!out.length && pats.str.test(code)) out.push({ f, how: 'str' });
  }
  return out;
};

const live = [], dead = [], strOnly = [], noFc = [];
for (const s of know) {
  if (!s.fc.length) { noFc.push(s); continue; }
  let found = null;
  for (const fc of s.fc) {
    const h = hitOf(fc);
    if (h.length) { found = { fc, ...h[0] }; break; }
  }
  if (!found) dead.push(s);
  else if (found.how === 'str') strOnly.push({ ...s, at: found.f });
  else live.push({ ...s, at: found.f, how: found.how, fc: found.fc });
}

const g = a => { const m = {}; for (const x of a) m[x.kind] = (m[x.kind] || 0) + 1; return m; };
console.log('有知识的义原:', know.length);
console.log('  live  真被调:', live.length, g(live));
console.log('  只当字符串出现:', strOnly.length, g(strOnly));
console.log('  dead  代码里没有:', dead.length, g(dead));
console.log('  没 for_calc（天然拉不到）:', noFc.length, g(noFc));

fs.writeFileSync('/tmp/audit2.json', JSON.stringify({ live, strOnly, dead, noFc }, null, 1));

console.log('\n=== dead（前 60）===');
for (const s of dead.slice(0, 60)) console.log(` [${s.kind}] ${s.key}  fc=${s.fc.join(',') || '(空)'}`);
console.log('\n=== strOnly（前 30）===');
for (const s of strOnly.slice(0, 30)) console.log(` [${s.kind}] ${s.key}  fc=${s.fc.join(',')}  at=${s.at}`);
