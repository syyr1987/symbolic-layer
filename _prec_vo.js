/**
 * 动宾合并精确率：不该合并的别乱合并
 *
 * 召回测试证明合并逻辑能合回 95.1% 的复合词。但暴力试 V+X 有个风险：
 * 会不会把「他来了点事」错合成「来点」？
 *
 * 做法：随机配 V（多义动词）+ N（单字），VN 不在词典的，
 * 造 V+了+N，看合并逻辑会不会凭空合出一个词。
 */
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createSemanticLayer } from './loader.js';

const DIR = fileURLToPath(new URL('.', import.meta.url));
const senses = JSON.parse(fs.readFileSync(DIR + 'lexicon/senses_zh.json', 'utf8')).entries;
const sl = createSemanticLayer({ blocks: ['base_zh', 'chars', 'core', 'sememes_ext'] });

function verbConcepts(w) {
  const v = senses[w];
  if (!v) return 0;
  return new Set(v.filter((s) => s.pos === 'verb').map((s) => s.sem.join(','))).size;
}

const SKIP = new Set([
  '了', '着', '过', '的', '得', '地', '一', '一个', '个', '些', '一点', '点', '几',
  '把', '这', '那', '这个', '那个', '在', '正在', '还', '也', '就', '都', '又',
]);

function merge(tokens) {
  const got = [];
  for (let i = 0; i < tokens.length; i++) {
    if (verbConcepts(tokens[i]) < 2) continue;
    let skipped = 0;
    for (let j = i + 1; j < tokens.length && skipped <= 3; j++) {
      const t = tokens[j];
      const comp = tokens[i] + t;
      if (senses[comp] && comp !== tokens[i]) { got.push(comp); i = j; break; }
      if (SKIP.has(t)) { skipped++; continue; }
      break;
    }
  }
  return got;
}

const verbs = Object.keys(senses).filter((w) => w.length === 1 && verbConcepts(w) >= 2);
const chars = Object.keys(senses).filter((w) => w.length === 1);

let n = 0, bad = 0;
const samples = [];
const INS = ['了', '着', '过'];
for (let t = 0; t < 20000 && n < 3000; t++) {
  const v = verbs[(Math.random() * verbs.length) | 0];
  const c = chars[(Math.random() * chars.length) | 0];
  const vn = v + c;
  if (senses[vn]) continue;             // VN 本身是词，跳过（那是召回测试的地盘）
  const ins = INS[(Math.random() * 3) | 0];
  const sent = v + ins + c;
  const tokens = sl.tokenize(sent);
  if (!tokens.includes(v)) continue;     // 切词把 V 吃掉了，不算
  n++;
  const got = merge(tokens);
  if (got.length) {
    bad++;
    if (samples.length < 20) samples.push([sent, tokens, got]);
  }
}

console.log(`不该合并的样本 ${n} 个，误合并 ${bad} 个 = ${(bad / n * 100).toFixed(2)}%`);
console.log(`精确率 ${((1 - bad / n) * 100).toFixed(2)}%\n`);
console.log('误合并样本：');
for (const [s, t, g] of samples) console.log(`  ${s.padEnd(8)} ${JSON.stringify(t)}  合出=${JSON.stringify(g)}`);
