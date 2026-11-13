import { createSemanticLayer } from './loader.js';
import { parseDef } from './sememe_vector.js';
const sl = createSemanticLayer();

// 义原的邻居集：out 的 to + in 的 from（去重）
const nb = (k) => {
  const w = sl.worldOf(k); if (!w) return new Set();
  const s = new Set();
  for (const e of w.out) s.add(e.to);
  for (const e of w.in) s.add(e.from);
  s.delete(k); return s;
};
const jac = (a, b) => {
  let i = 0; for (const x of a) if (b.has(x)) i++;
  return i / (a.size + b.size - i);
};

const words = ['老师','医生','学生','工人','商人','农民','警察','律师','工程师','护士'];
console.log('词      root      domain义原        邻居数  def?');
for (const w of words) {
  const ss = sl.sensesOf(w) || [];
  const s0 = ss[0]; if (!s0) { console.log(`${w}  无义项`); continue; }
  const p = parseDef(s0.def);
  const dom = (p.roles.find(r => r.r === 'domain') || {}).c || '-';
  const n = nb(dom).size;
  const hasDef = sl.sememes[dom] && sl.sememes[dom].def ? 'Y' : 'N';
  console.log(`${w.padEnd(6)} ${String(p.root).padEnd(8)} ${dom.padEnd(16)} ${String(n).padStart(4)}   ${hasDef}`);
}

console.log('\n=== 领域义原的邻居差异 ===');
const pairs = [['education|教育','medical|医'],['education|教育','politics|政'],['medical|医','politics|政']];
for (const [a,b] of pairs) {
  const A = nb(a), B = nb(b);
  let i = 0; for (const x of A) if (B.has(x)) i++;
  const onlyA = [...A].filter(x=>!B.has(x)).map(x=>sl.label(x)).slice(0,10);
  const onlyB = [...B].filter(x=>!A.has(x)).map(x=>sl.label(x)).slice(0,10);
  console.log(`\n${sl.label(a)} vs ${sl.label(b)}  交集=${i}  Jaccard=${jac(A,B).toFixed(3)}`);
  console.log(`  只属${sl.label(a)}: ${onlyA.join(' ')}`);
  console.log(`  只属${sl.label(b)}: ${onlyB.join(' ')}`);
}
