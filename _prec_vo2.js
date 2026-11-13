/**
 * 动宾合并精确率 · 扩展插入成分版
 *
 * 放宽跳过规则后必须重测精确率：跳得越多，越容易跨过实词拼出假词。
 * 做法：随机取 V（多义动词）和 N（单字），VN 本身不是词，
 *   造 V + 插入成分 + N，看 merge 会不会凭空合出词。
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

const FUNC = new Set(['了', '着', '过', '的', '得', '地', '把', '这', '那', '在', '正在', '还', '也', '就', '都', '又']);
const ASPECT = new Set(['了', '着', '过']);
const NUM = new Set(['一', '二', '两', '三', '几', '半', '数', '多']);
const CLF = new Set();
for (const [w, v] of Object.entries(senses)) {
  if (v.some((s) => s.sem.some((x) =>
    x === 'NounUnit|名量' || x === 'ActUnit|动量' || x === 'ActUnitValue|动量值' || x === 'cardinal|基数'))) CLF.add(w);
}
function skippable(t) {
  if (FUNC.has(t) || NUM.has(t) || CLF.has(t)) return true;
  if (/^[一两二三几半]/.test(t) && t.length <= 3) return true;
  return false;
}
function merge(tokens) {
  const got = [];
  for (let i = 0; i < tokens.length; i++) {
    if (verbConcepts(tokens[i]) < 2) continue;
    // 体标记不当动词起点。
    // 「旅过一场杮」里「过」自己也是多义动词，从它起跳会跨过「一场」拼出「过场」，
    // 而真正的动词是前面的「旅」。紧跟在多义动词后面的了/着/过是体标记，不是谓词。
    if (ASPECT.has(tokens[i]) && i > 0 && verbConcepts(tokens[i - 1]) >= 2) continue;
    let skipped = 0;
    let afterNum = false;
    for (let j = i + 1; j < tokens.length && skipped <= 5; j++) {
      const t = tokens[j];
      // 数词先判，不要试拼。
      // 「下了一节榻」目标「下榻」，但 V+一 = 「下一」本身是词，
      // 先试拼会被「下一」截胡，路就堵死了。数词位置几乎必然不是宾语。
      if (NUM.has(t)) { skipped++; afterNum = true; continue; }
      // 数词后那一格是量词位，只跳不拼。
      // 量词位上的字常常自己也能跟动词成词（摸+排=摸排、收+场=收场、扫+把=扫把），
      // 拼了就是假合并。真宾语在量词后面那一格。
      if (afterNum && t.length === 1) { skipped++; afterNum = false; continue; }
      const comp = tokens[i] + t;
      if (senses[comp] && comp !== tokens[i]) { got.push(comp); i = j; break; }
      if (skippable(t)) { skipped++; afterNum = false; continue; }
      break;
    }
  }
  return got;
}

const verbs = Object.keys(senses).filter((w) => w.length === 1 && verbConcepts(w) >= 2);
const chars = Object.keys(senses).filter((w) => w.length === 1);
const INS = ['了', '着', '过', '了一个', '着一个', '了一个', '了一通', '着一把', '过一张', '了一排', '着一层', '过一场'];

let n = 0, bad = 0;
const bads = [];
for (let t = 0; t < 200000 && n < 5000; t++) {
  const v = verbs[(Math.random() * verbs.length) | 0];
  const c = chars[(Math.random() * chars.length) | 0];
  if (senses[v + c]) continue;
  const ins = INS[(Math.random() * INS.length) | 0];
  const sent = v + ins + c;
  const tokens = sl.tokenize(sent);
  if (!tokens.includes(v)) continue;
  n++;
  const got = merge(tokens);
  if (got.length) { bad++; if (bads.length < 25) bads.push([sent, tokens, got]); }
}
console.log(`样本 ${n}，误合并 ${bad} = ${(100 - bad / n * 100).toFixed(2)}% 精确率`);
console.log('\n误合并样本：');
for (const [s, t, g] of bads) console.log(`  ${s.padEnd(10)} ${JSON.stringify(t)} → ${g}`);
