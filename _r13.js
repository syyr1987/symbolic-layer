import { createReasoner } from './reason.js';
import fs from 'fs';
const R = createReasoner();
const sem = R.sememes;
const baseZh = JSON.parse(fs.readFileSync('lexicon/base_zh.json','utf8')).entries||{};
for (const w of ['北京','中国','法国','西欧','东亚','欧洲','日本','英国','鲸目','鱼','人']) {
  const c = baseZh[w] || [];
  const hit = c.filter(k => sem[k] && sem[k].zh === w);
  console.log(w, '候选', c.length, '同名义原', hit);
}
