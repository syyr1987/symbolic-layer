/* 把库里 64 组同名义原补全到词表层 —— 2026-11-17
 * 不是新建知识，是把库里已有的「一个中文名对应多个义原」补进 lexicon_fix，
 * 让 sememesOfText 能拿到全部候选。第一位保持当前在用的那个，默认行为不变。 */
import { createSemanticLayer } from './loader.js';
import { readFileSync, writeFileSync } from 'fs';
const sl = createSemanticLayer({});
const LIB = JSON.parse(readFileSync('./core/sememes.json','utf8'));
const E = LIB.entries;
const P = './core/lexicon_fix.json';
const fix = JSON.parse(readFileSync(P,'utf8'));
const F = fix.entries;

const zh = {};
for (const [k,v] of Object.entries(E)) if (v && v.zh) (zh[v.zh] = zh[v.zh] || []).push(k);

let added = 0;
for (const [name, keys] of Object.entries(zh)) {
  if (keys.length < 2) continue;
  const r = sl.sememesOfText(name);
  const d = r.detail.find(x => x.w === name);
  if (!d) continue;
  const hit = (d.sememes || []).filter(c => E[c] && E[c].zh === name);
  if (hit.length >= 2) continue;                 // 已经全了
  const first = hit[0] || keys[0];
  const rest = keys.filter(k => k !== first).sort();
  F[name] = [first, ...rest];
  added++;
}
const note = fix.note || '';
if (!note.includes('自动挂全')) {
  fix.note = note + '\n2026-11-17 同形义原自动挂全（脚本 _fill_dup.mjs 生成，非手写）：库里 64 组义原共用一个中文名，词表层原先只有 9 组拿得到两个候选，其余 55 组在 sememesOfText 就只剩一个 —— 消歧算法无从下手。这里按「当前在用的那个放首位」自动补全，默认行为不变。';
}
writeFileSync(P, JSON.stringify(fix, null, 2), 'utf8');
console.log('自动挂全', added, '组');
