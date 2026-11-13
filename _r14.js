import { createReasoner } from './reason.js';
const R = createReasoner();
const S = R.sememes;
for (const k of ['Beijing|北京','eastern_asia|东亚','western_europe|西欧','huabei|华北']) {
  console.log(k, S[k] ? {zh:S[k].zh, en:S[k].en, skeleton:S[k].skeleton, level:S[k].level} : 'MISSING');
}
console.log('--- lookup ---');
for (const w of ['北京','西欧','东亚']) {
  console.log(w, R.sl.lookup(w));
}
