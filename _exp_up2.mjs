import fs from 'fs';
const base = JSON.parse(fs.readFileSync('core/sememes.json','utf8'));
const ext  = JSON.parse(fs.readFileSync('core/sememes_ext.json','utf8'));
const be = base.entries||base, ee = ext.entries||{}, pat = ext.patches||{};
const all = {...be, ...ee};
const lab = k => (all[k]&&all[k].zh) ? all[k].zh : k;
// 找候选上位
const want = /身体|部件|器官|情感|情绪|形状|天象|食品|食物|机构|组织|时间|度量|材料|外观|性状/;
console.log('=== 候选上位义原 ===');
for (const [k,v] of Object.entries(all)) {
  if (!v||!v.zh) continue;
  if (want.test(v.zh)) {
    const p = pat[k] ? pat[k].up : v.up;
    console.log(' ', k.padEnd(24), 'up=', JSON.stringify((p||[]).map(lab)));
  }
}
