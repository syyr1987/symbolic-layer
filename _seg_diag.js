/** 切词失败归因：端到端掉的 8.3% 到底掉在哪。 */
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createSemanticLayer } from './loader.js';
const DIR = fileURLToPath(new URL('.', import.meta.url));
const senses = JSON.parse(fs.readFileSync(DIR + 'lexicon/senses_zh.json', 'utf8')).entries;
const sl = createSemanticLayer({ blocks: ['base_zh', 'chars', 'core', 'sememes_ext'] });
const vc = (w) => { const v = senses[w]; return v ? new Set(v.filter(s => s.pos === 'verb').map(s => s.sem.join(','))).size : 0; };
const isNoun = (w) => !!senses[w]?.some(s => s.pos === 'noun');
const FUNC = new Set(['了','着','过','的','得','地','把','这','那','在','正在','还','也','就','都','又']);
const CLF = new Set();
for (const [w, v] of Object.entries(senses)) if (v.some(s => s.sem.some(x => x === 'NounUnit|名量' || x === 'ActUnit|动量' || x === 'ActUnitValue|动量值' || x === 'cardinal|基数'))) CLF.add(w);
const NUM = new Set(['一','二','两','三','几','半','数','多']);
const multi = Object.keys(senses).filter(w => w.length === 1 && vc(w) >= 2);
const cands = [];
for (const v of multi) for (const k of Object.keys(senses)) { if (k.length === 2 && k[0] === v && isNoun(k[1])) cands.push([k, v, k[1]]); }
const CLF_SAMPLE = ['通','张','把','份','次','下','条','支','根','块','片','只','件','封','本','场','顿','群','批','句','首','篇','节','堂','门','行','列','排','层','段','辆','架','座','间','家','杯','瓶','盒','盘','碗','口'];
const GROUPS = [['A', ['了','着','过']], ['B', ['了一个','着一个','过一个']], ['C', CLF_SAMPLE.map(c => '了一' + c)]];
const cat = {};
const samples = {};
for (const [label, pool] of GROUPS) {
  for (let idx = 0; idx < cands.length; idx++) {
    const [vn, v, nn] = cands[idx];
    if (FUNC.has(nn) || CLF.has(nn)) continue;
    const ins = pool[idx % pool.length];
    const tokens = sl.tokenize(v + ins + nn);
    if (tokens.includes(v) && tokens.includes(nn)) continue;
    let k;
    const vIn = tokens.find(t => t !== v && t.startsWith(v) && t.length > 1);
    const nIn = tokens.find(t => t !== nn && t.includes(nn) && t.length > 1);
    if (!tokens.includes(v) && vIn) k = 'V+虚词 成词被吃';
    else if (!tokens.includes(nn) && nIn) k = 'N 被更长词吞掉';
    else if (!tokens.includes(v)) k = 'V 被吃';
    else k = '其他';
    cat[k] = (cat[k] || 0) + 1;
    (samples[k] = samples[k] || []).length < 6 && samples[k].push(`${v}${ins}${nn} → ${JSON.stringify(tokens)}`);
  }
}
const tot = Object.values(cat).reduce((a, b) => a + b, 0);
console.log(`切词失败合计 ${tot}\n`);
for (const [k, n] of Object.entries(cat).sort((a, b) => b[1] - a[1])) {
  console.log(`${k.padEnd(18)} ${String(n).padStart(5)}  ${(n / tot * 100).toFixed(1)}%`);
  for (const s of samples[k]) console.log(`     ${s}`);
}
