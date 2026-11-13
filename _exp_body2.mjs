import fs from 'fs';
const base = JSON.parse(fs.readFileSync('core/sememes.json','utf8'));
const ext  = JSON.parse(fs.readFileSync('core/sememes_ext.json','utf8'));
const be = base.entries||base, pat = ext.patches||{};
const lab = k => (be[k]&&be[k].zh) ? be[k].zh : k;
const keys = ['body|身体','organ|器官','physiology|生理学','part|部件','limb|肢','bone|骨','arm|臂','viscera|脏','heart|心','nerve|络','embryo|胚','BodyFluid|体液','blood|血','brain|脑','head|头','hand|手','foot|脚','eye|眼'];
for (const k of keys) {
  const v = be[k];
  if (!v) { console.log(k, '（不存在）'); continue; }
  const p = pat[k];
  console.log(k.padEnd(18), '原生up=', JSON.stringify((v.up||[]).map(lab)).padEnd(22),
    'src=', JSON.stringify(v.up_src||null).padEnd(20),
    'patch=', p?JSON.stringify((p.up||[]).map(lab)):'—',
    '| 孩子', (v.down||[]).length);
}
