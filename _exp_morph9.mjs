import { createReasoner } from './reason.js';
import { createSemanticLayer } from './loader.js';
const sl = createSemanticLayer();
const r = createReasoner();
const words = ['老师','房子','金子','刀子','桌子','医生','手机','政府','公司','价格','失业','苹果','螺丝刀','货币'];
for (const w of words) {
  const p = r.pick(w);
  const L = p.left;
  console.log(`\n== ${w}`);
  console.log('  右脑:', (p.id && (p.zh || p.id)) || '—', L ? (L.agree ? '✓一致' : '✗不一致') : '（左脑不作声）');
  if (L) {
    console.log('  区:', L.zone, '| 义项root:', (L.senses||[]).map(s=>s.rootZh).filter(Boolean).slice(0,3).join(','));
    const near = (L.near||[]).map(x=>x.zh);
    console.log('  共字:', near.join(' ') || '—');
  }
}
