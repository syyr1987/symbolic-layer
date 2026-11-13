import fs from 'fs';
const base = JSON.parse(fs.readFileSync('core/sememes.json','utf8'));
const ext  = JSON.parse(fs.readFileSync('core/sememes_ext.json','utf8'));
const be = base.entries||base, ee = ext.entries||{}, pat = ext.patches||{};
const all = {...be, ...ee};
const lab = k => (all[k]&&all[k].zh) ? all[k].zh : k;

const multi=[];
for (const [k,v] of Object.entries(be)) {
  if (!v||!v.up_src||typeof v.up_src!=='object') continue;
  const co = Object.entries(v.up_src).filter(([u,s])=>s==='cooccur').map(([u])=>u);
  if (co.length<2) continue;
  const ups = v.up||[];
  const manual = ups.filter(u => v.up_src[u] !== 'cooccur');
  const patched = pat[k] ? (pat[k].up||[]) : null;
  multi.push({k, zh:v.zh, co, manual, patched, downN:(v.down||[]).length});
}
console.log('多父 cooccur 共', multi.length);
const withManual = multi.filter(m=>m.manual.length>0);
const noManual   = multi.filter(m=>m.manual.length===0);
const alreadyPatched = multi.filter(m=>m.patched);
console.log('  已 patch 过:', alreadyPatched.length);
console.log('  有非 cooccur 父:', withManual.length);
console.log('  全是 cooccur 父:', noManual.length);
console.log('');
console.log('=== 全是 cooccur 父 且 未 patch（真错，共'+noManual.filter(m=>!m.patched).length+'）前 40 ===');
for (const m of noManual.filter(x=>!x.patched).slice(0,40)) {
  console.log(' ', m.zh.padEnd(8), '父:', m.co.map(lab).join('/'), '| 孩子', m.downN);
}
