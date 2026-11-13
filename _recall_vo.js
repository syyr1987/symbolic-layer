/**
 * 动宾合并召回率全量测试
 *
 * 做法
 * ----
 * 从 lexicon 里把所有「单字多义动词 V + 名词性单字 N」的复合词 VN 全捞出来，
 * 每个造一个被插入成分打断的句子 V + 了/着/了一个/过 + N，
 * 看合并逻辑能不能把 V…N 合回 VN。
 *
 * 这是合成测试：不测语义对不对（义原已经在 _proto_vo 里验过 15/16），
 * 只测**合并这一步的召回**。合并不上，后面的义原全是猜的。
 *
 * 用法
 * ----
 *   node _recall_vo.js [样本数]
 */
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createSemanticLayer } from './loader.js';

const DIR = fileURLToPath(new URL('.', import.meta.url));
const senses = JSON.parse(fs.readFileSync(DIR + 'lexicon/senses_zh.json', 'utf8')).entries;
const sl = createSemanticLayer({ blocks: ['base_zh', 'chars', 'core', 'sememes_ext'] });

// ---------------------------------------------------------------- 判定

function verbConcepts(w) {
  const v = senses[w];
  if (!v) return 0;
  return new Set(v.filter((s) => s.pos === 'verb').map((s) => s.sem.join(','))).size;
}

function isNoun(w) {
  const v = senses[w];
  return !!v && v.some((s) => s.pos === 'noun');
}

const SKIP = new Set([
  '了', '着', '过', '的', '得', '地', '一', '一个', '个', '些', '一点', '点', '几',
  '把', '这', '那', '这个', '那个', '在', '正在', '还', '也', '就', '都', '又',
]);

function findObject(tokens, i) {
  let skipped = 0;
  let skippedNoun = -1;
  for (let j = i + 1; j < tokens.length && skipped < 4; j++) {
    const t = tokens[j];
    if (SKIP.has(t)) {
      // SKIP 里的词也可能就是宾语本身：「退还」的「还」、「窝点」的「点」、
      //   「行都」的「都」、「无几」的「几」都在 SKIP 里。
      //   先记下来，跳过之后没找到正经名词，就回头用它。
      if (skippedNoun < 0 && isNoun(t)) skippedNoun = j;
      skipped++;
      continue;
    }
    if (isNoun(t)) return j;
    return skippedNoun;   // 撞上非名词，退回跳过的候选
  }
  return skippedNoun;
}

/**
 * 返回合并出来的复合词列表。
 *
 * 不靠词性判宾语，靠词典暴力试：向后最多 4 个位置，每个位置都试 V+X 在不在词典。
 * 因为「退还」的「还」、「窝点」的「点」、「行都」的「都」在 HowNet 里都没有名词义项，
 * 但它们确实是复合词的后半截。判词性会漏掉这一类。
 * 顺序上先试近的，命中就停，保证「打了电话」不会被拖到后面的词上。
 */
function merge(tokens) {
  const got = [];
  for (let i = 0; i < tokens.length; i++) {
    if (verbConcepts(tokens[i]) < 2) continue;
    let skipped = 0;
    for (let j = i + 1; j < tokens.length && skipped <= 3; j++) {
      const t = tokens[j];
      const comp = tokens[i] + t;
      if (senses[comp] && comp !== tokens[i]) {
        got.push(comp);
        i = j;
        break;
      }
      if (SKIP.has(t)) { skipped++; continue; }
      break;   // 撞上第一个非虚词且拼不成词，就停，不再往后找
    }
  }
  return got;
}

// ---------------------------------------------------------------- 造候选

const multi = [];
for (const w of Object.keys(senses)) {
  if (w.length !== 1) continue;
  if (verbConcepts(w) >= 2) multi.push(w);
}

const cands = [];
for (const v of multi) {
  for (const k of Object.keys(senses)) {
    if (k.length !== 2 || k[0] !== v) continue;
    const n = k[1];
    if (!isNoun(n)) continue;
    cands.push([k, v, n]);
  }
}

const LIMIT = Number(process.argv[2] || 0);
const pool = LIMIT > 0 ? cands.slice(0, LIMIT) : cands;
console.log(`候选 V+N 复合词 ${cands.length}，本轮测 ${pool.length}，动词 ${multi.length} 个\n`);

// ---------------------------------------------------------------- 跑

/**
 * 插入成分。
 * 只用「了」「着」「过」——「一个」会引入量词切分歧义（一个 + 人 → 一 + 个人，
 * 因为「个人」本身是词），测出来的失败是切词的锅，不是合并的锅，混进来会污染召回率。
 */
const INSERTS = ['了', '着', '过'];

/** 虚词不当宾语：它们没有实义，测了也没意义。 */
const FUNC = new Set(['着', '了', '过', '的', '地', '得', '是', '在', '和', '与', '而', '且', '或', '于', '之']);
const fail = { 切词没切出N: [], 合并失败: [], 切词歧义: [] };
const failCnt = { 切词没切出N: 0, 合并失败: 0, 切词歧义: 0 };
const byVerb = {};   // 动词 → {ok, n}
const byIns = {};    // 插入词 → {ok, n}
let ok = 0;
let n = 0;

for (const [vn, v, nn] of pool) {
  if (FUNC.has(nn)) continue;
  for (const ins of INSERTS) {
    // V+ins 本身是词（附 + 着 = 附着），切词会优先吃掉它，这是切词歧义不是合并失败
    if (senses[v + ins]) continue;
    const sent = v + ins + nn;
    const tokens = sl.tokenize(sent);
    n++;
    // N 没被切出来 → 切词阶段就断了，不是合并的锅
    byVerb[v] = byVerb[v] || { ok: 0, n: 0 };
    byVerb[v].n++;
    byIns[ins] = byIns[ins] || { ok: 0, n: 0 };
    byIns[ins].n++;
    if (!tokens.includes(nn)) {
      failCnt.切词没切出N++;
      if (fail.切词没切出N.length < 40) fail.切词没切出N.push([sent, tokens]);
      continue;
    }
    // V 或 N 被切词吃掉（合成了别的词），这是切词歧义
    if (!tokens.includes(v)) {
      failCnt.切词歧义++;
      if (fail.切词歧义.length < 40) fail.切词歧义.push([sent, tokens, vn]);
      continue;
    }
    const got = merge(tokens);
    if (got.includes(vn)) { ok++; byVerb[v].ok++; byIns[ins].ok++; continue; }
    failCnt.合并失败++;
    if (fail.合并失败.length < 60) fail.合并失败.push([sent, tokens, vn, got]);
  }
}

console.log(`合并成功 ${ok}/${n}  = ${(ok / n * 100).toFixed(1)}%`);
console.log(`  失败分解：切词没切出宾语 ${failCnt.切词没切出N} / 切词吃掉动词 ${failCnt.切词歧义} / 合并逻辑失败 ${failCnt.合并失败}`);
console.log(`  合计失败 ${failCnt.切词没切出N + failCnt.切词歧义 + failCnt.合并失败}`);

const ranked = Object.entries(byVerb).filter(([, x]) => x.n >= 50).map(([v, x]) => [v, x.ok / x.n, x.n]).sort((a, b) => a[1] - b[1]);
console.log(`\n—— 按插入成分 ——`);
for (const [k, x] of Object.entries(byIns)) console.log(`  ${k.padEnd(4)} ${(x.ok / x.n * 100).toFixed(1)}%  (${x.ok}/${x.n})`);

console.log(`\n—— 召回最低的动词（测 >=50 次）——`);
for (const [v, r, k] of ranked.slice(0, 15)) console.log(`  ${v}  ${(r * 100).toFixed(1)}%  (${k} 次)`);
console.log(`\n—— 召回最高的动词 ——`);
for (const [v, r, k] of ranked.slice(-8)) console.log(`  ${v}  ${(r * 100).toFixed(1)}%  (${k} 次)`);
console.log();

console.log(`—— 切词没切出宾语（${fail.切词没切出N.length} 例样本）——`);
for (const [s, t] of fail.切词没切出N.slice(0, 15)) console.log(`  ${s.padEnd(10)} ${JSON.stringify(t)}`);

console.log(`\n—— 切词歧义，V 被吃掉（${fail.切词歧义.length} 例样本）——`);
for (const [s2, t, vn] of fail.切词歧义.slice(0, 12)) console.log(`  ${s2.padEnd(10)} ${JSON.stringify(t)}  目标=${vn}`);

console.log(`\n—— 合并失败（${fail.合并失败.length} 例样本）——`);
for (const [s, t, vn, got] of fail.合并失败.slice(0, 25)) {
  console.log(`  ${s.padEnd(10)} ${JSON.stringify(t)}  目标=${vn}  得到=${JSON.stringify(got)}`);
}
