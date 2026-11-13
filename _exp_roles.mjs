import { createSemanticLayer } from './loader.js';
const sl = createSemanticLayer();
const S = sl.sememes;
const zh = k => (S[k] && S[k].zh) || k;

// roles 是什么形状
const r = sl.roles;
console.log('roles 类型:', typeof r);
if (typeof r === 'function') {
  for (const probe of ['human|人', 'Occupation|职位', 'education|教育', 'money|货币', 'tool|用具']) {
    let v = null; try { v = r(probe); } catch (e) { v = 'ERR:' + e.message; }
    console.log(`\nroles(${zh(probe)}) →`, JSON.stringify(v)?.slice(0, 500));
  }
}
