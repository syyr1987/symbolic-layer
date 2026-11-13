import { createSemanticLayer } from './loader.js';
const sl = createSemanticLayer();
const S = sl.sememes;
const zh = k => (S[k] && S[k].zh) || k;

/** DEF → {root, roleVals} */
function splitDef(def) {
  if (!def) return { root: null, roles: [] };
  const m0 = def.match(/^\{([^:}]+)/);
  const root = m0 ? m0[1].trim() : null;
  const roles = [];
  const re = /\{([^}]+)\}/g;
  let m;
  while ((m = re.exec(def))) {
    for (const p of m[1].split(/[:,]/)) {
      const t = p.trim();
      if (t && t !== '~' && t !== '$' && !/^[A-Za-z]+$/.test(t)) roles.push(t);
    }
  }
  return { root, roles: [...new Set(roles)] };
}

const words = ['老师','医生','父亲','朋友','房子','金子','桌子','刀子','石头','木头',
  '苹果','汽车','手机','螺丝刀','货币','资本','失业','价格','战争','小说',
  '法律','鸟','树','水','时间','颜色','音乐','病毒','公司','政府','分数','通分','约分','分母',
  '道路','人民','国家','学生','工人','商人','教师','厨师','律师','老板','老虎','老鼠'];

let ok = 0, tie = 0, none = 0;
for (const w of words) {
  const arr = sl.sensesOf(w) || [];
  const roots = new Set(), roles = new Set();
  for (const s of arr) { const d = splitDef(s.def); if (d.root) roots.add(d.root); d.roles.forEach(r => roles.add(r)); }
  const rows = [];
  for (const ch of [...w]) {
    let ci = null; try { ci = sl.charInfo(ch); } catch (e) {}
    const cs = (ci && ci.sememes) || [];
    const rHit = cs.filter(k => roots.has(k));
    const oHit = cs.filter(k => roles.has(k));
    rows.push({ ch, r: rHit.length, o: oHit.length, rH: rHit.map(zh), oH: oHit.map(zh) });
  }
  // 强信号：role 命中优先；role 都 0 才退回 root 命中
  const anyRole = rows.some(x => x.o > 0);
  const score = x => anyRole ? x.o : x.r;
  const max = Math.max(...rows.map(score));
  const win = max > 0 ? rows.filter(x => score(x) === max).map(x => x.ch) : [];
  let tag = win.length === 0 ? '无信号' : (win.length === 1 ? '唯一' : '并列');
  if (win.length === 0) none++; else if (win.length === 1) ok++; else tie++;
  console.log(`${w.padEnd(4)} ${tag.padEnd(4)} 中心=${win.join('') || '?'}  ` +
    rows.map(x => `${x.ch}(r${x.r}${x.rH.length?':'+x.rH.join(''):''}/o${x.o}${x.oH.length?':'+x.oH.join(''):''})`).join(' '));
}
console.log(`\n唯一 ${ok}｜并列 ${tie}｜无信号 ${none}`);
