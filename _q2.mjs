import { sl } from './event.js';
for (const w of ['世纪','时代','年','前后','多年','公元前','中央集权','封建社会','鸦片战争','祖国','人口','基本','君主专制']) {
  const ss = sl.sensesOf(w) || [];
  const r = sl.lookup(w);
  console.log(`\n【${w}】${ss.length} 义项　当前选 ${r ? r.sememes[0] : '—'} (${r ? r.source : 'none'})`);
  ss.slice(0, 5).forEach((s, i) => {
    const d = typeof s.def === 'string' ? s.def : JSON.stringify(s.def || '');
    console.log(`  ${i} ${s.pos || '?'}  ${d.slice(0, 100)}`);
  });
}
