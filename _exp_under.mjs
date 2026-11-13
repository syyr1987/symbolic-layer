import { createSemanticLayer } from './loader.js';
const sl = createSemanticLayer();
const S = sl.sememes;
const zh = k => (S[k] && S[k].zh) || k;

// ① 义原节点自己带 def 的（义原层内部结构）
const withDef = Object.entries(S).filter(([k, v]) => v && v.def);
console.log('=== 义原节点有 def 的:', withDef.length, '/', Object.keys(S).length, '===');
for (const [k, v] of withDef) console.log('  ' + zh(k).padEnd(8) + ' def=' + String(v.def).slice(0, 110));

// ② 词义 def 里被引用的义原，自身有没有结构
const probe = ['老师','医生','父亲','货币','公司','螺丝刀','战争','价格','失业','苹果','政府','手机','病毒','法律'];
const cited = new Map();
for (const w of probe) {
  for (const s of (sl.sensesOf(w) || [])) {
    if (!s.def) continue;
    const re = /\{([^}]+)\}/g; let m;
    while ((m = re.exec(s.def))) {
      for (const p of m[1].split(/[:,]/)) {
        const t = p.trim();
        if (t && t !== '~' && t !== '$' && !/^[A-Za-z]+$/.test(t)) cited.set(t, (cited.get(t) || 0) + 1);
      }
    }
  }
}
console.log('\n=== 词义 def 引用到的义原，自身结构状况 ===');
let hasUp = 0, noUp = 0, hasDef = 0, both = 0, neither = 0;
const rows = [];
for (const [k, n] of [...cited.entries()].sort((a,b)=>b[1]-a[1])) {
  const v = S[k] || {};
  const u = (v.up || []).length, d = !!v.def;
  if (u) hasUp++; else noUp++;
  if (d) hasDef++;
  if (u && d) both++; else if (!u && !d) neither++;
  rows.push(`${zh(k)}(${n})${u?'↑':'·'}${d?'D':'·'}`);
}
console.log('  被引用义原数:', cited.size);
console.log('  有 up 链:', hasUp, '｜无 up:', noUp);
console.log('  有 def :', hasDef, '｜既无 up 又无 def:', neither);
console.log('  ' + rows.slice(0, 40).join('  '));
