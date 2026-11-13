import { createSemanticLayer } from './loader.js';
const sl = createSemanticLayer();
const S = sl.sememes;
const zh = k => (S[k] && S[k].zh) || k;

/** 从 DEF 里抠出全部义原 key */
function defSememes(def) {
  if (!def) return [];
  const out = [];
  const m0 = def.match(/^\{([^:}]+)/);
  if (m0) out.push(m0[1].trim());
  const re = /\{([^}]+)\}/g;
  let m;
  while ((m = re.exec(def))) {
    for (const p of m[1].split(/[:,]/)) {
      const t = p.trim();
      if (t && t !== '~' && t !== '$' && !/^[A-Za-z]+$/.test(t)) out.push(t);
    }
  }
  return [...new Set(out)];
}

const words = ['老师','医生','父亲','朋友','房子','金子','桌子','刀子','石头','木头',
  '苹果','汽车','手机','螺丝刀','货币','资本','失业','价格','战争','小说',
  '法律','鸟','树','水','时间','颜色','音乐','病毒','公司','政府','分数','通分','约分','分母'];

let ok = 0, tie = 0, zero = 0;
for (const w of words) {
  const arr = sl.sensesOf(w) || [];
  // 把所有义项的 DEF 义原合并（不选义项）
  const ds = new Set();
  for (const s of arr) for (const k of defSememes(s.def)) ds.add(k);
  const rows = [];
  for (const ch of [...w]) {
    let ci = null; try { ci = sl.charInfo(ch); } catch (e) {}
    const cs = (ci && ci.sememes) || [];
    const hit = cs.filter(k => ds.has(k));
    rows.push({ ch, n: hit.length, hit: hit.map(zh) });
  }
  const max = Math.max(...rows.map(r => r.n));
  const win = rows.filter(r => r.n === max && r.n > 0).map(r => r.ch);
  let tag;
  if (max === 0) { tag = '无交集'; zero++; }
  else if (win.length === 1) { tag = '唯一'; ok++; }
  else { tag = '并列'; tie++; }
  console.log(`${w.padEnd(4)} ${tag.padEnd(4)} 中心=${win.join('') || '?'}  ` +
    rows.map(r => `${r.ch}(${r.n}${r.hit.length ? ':' + r.hit.join('') : ''})`).join(' '));
}
console.log(`\n唯一 ${ok}｜并列 ${tie}｜无交集 ${zero}`);
