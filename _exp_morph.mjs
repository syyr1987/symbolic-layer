import { createSemanticLayer } from './loader.js';
const sl = createSemanticLayer();
const S = sl.sememes;
const zh = k => (S[k] && S[k].zh) || k;

const words = ['老师','医生','父亲','朋友','房子','金子','桌子','刀子','石头','木头',
  '苹果','汽车','手机','螺丝刀','货币','资本','失业','价格','战争','小说',
  '法律','鸟','树','水','时间','颜色','音乐','病毒','公司','政府','分数','通分','约分','分母'];

let uniq = 0, multi = 0, none = 0;
for (const w of words) {
  const arr = sl.sensesOf(w) || [];
  const roots = [...new Set(arr.map(s => s.root).filter(Boolean))];
  const hits = [];
  const detail = [];
  for (const ch of [...w]) {
    let ci = null; try { ci = sl.charInfo(ch); } catch (e) {}
    const cs = (ci && ci.sememes) || [];
    const h = roots.filter(r => cs.includes(r));
    detail.push(`${ch}[${h.map(zh).join(',') || '-'}]`);
    if (h.length) hits.push({ ch, h });
  }
  // 中心语素候选：命中 root 的字
  const cands = hits.map(x => x.ch);
  let tag;
  if (cands.length === 1) { tag = '唯一'; uniq++; }
  else if (cands.length > 1) { tag = '多命中'; multi++; }
  else { tag = '无命中'; none++; }
  console.log(`${w.padEnd(4)} root=${roots.map(zh).join('/').padEnd(8)} ${tag.padEnd(4)} 中心=${cands.join('') || '?'}   ${detail.join(' ')}`);
}
console.log(`\n唯一 ${uniq}｜多命中 ${multi}｜无命中 ${none}`);
