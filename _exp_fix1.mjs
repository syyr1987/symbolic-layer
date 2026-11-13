import { createSemanticLayer } from './loader.js';
const sl = createSemanticLayer();
const S = sl.sememes;
const lab = k => (S[k]&&S[k].zh)||k;

// 1. 职位 的 down（谁 up 到职位）
const kids = {};
for (const [k,v] of Object.entries(S)) {
  if (!v || !v.up) continue;
  for (const u of v.up) (kids[u]=kids[u]||[]).push(k);
}
console.log('=== 职位 的孩子（up 到职位的）===');
console.log((kids['Occupation|职位']||[]).slice(0,20).map(lab).join(' ') || '（无）');

// 2. 库里有身分/角色类义原吗
console.log('\n=== 候选：含「身分/身份/角色/地位」的义原 ===');
for (const [k,v] of Object.entries(S)) {
  if (!v||!v.zh) continue;
  if (/身分|身份|角色|地位|职业/.test(v.zh)) console.log(`  ${k}  up=${JSON.stringify(v.up||[])}`);
}

// 3. 同类 domain 型义原的 up 都是什么
console.log('\n=== domain 型义原的 up 对照 ===');
for (const k of ['education|教育','medical|医','industrial|工','agricultural|农','commerce|商业','politics|政','police|警','law|律法','military|军','art|艺','sport|体育','religion|宗教','finance|金融','economic|经济']) {
  const v = S[k];
  if (!v) { console.log(`  ${k}  （不存在）`); continue; }
  console.log(`  ${v.zh.padEnd(6)} up=${JSON.stringify((v.up||[]).map(lab))}  ${v.up&&v.up.length?'':'← 孤根'}`);
}

// 4. Property|特性 的孩子们
console.log('\n=== Property|特性 的孩子（前20）===');
console.log((kids['Property|特性']||[]).slice(0,20).map(lab).join(' '));
console.log(`共 ${(kids['Property|特性']||[]).length} 个`);
