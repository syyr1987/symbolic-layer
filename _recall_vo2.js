/**
 * 动宾合并召回率 · 扩展插入成分
 *
 * 第一轮只测 V + 了/着/过 + N，召回 95.1%。但真实句子里动词和宾语之间
 * 塞的不止一个虚词：
 *   他打了【一个】电话
 *   他打了【一通】电话
 *   他打着【那把旧】伞
 *
 * 本轮加两类插入成分，看真实召回掉多少：
 *   A 单虚词       了 / 着 / 过
 *   B 虚词 + 一个   了一个 / 着一个 / 过一个
 *   C 虚词 + 一 + 量词  了一通 / 着一把 / 过一张
 *
 * 合并逻辑同步改：不再只跳固定虚词表，改成「先试拼词，拼不上再看能不能跳」。
 * 量词靠义原 NounUnit|名量 识别（179 个单字量词），不靠硬编码表。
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
function isNoun(w) {
  const v = senses[w];
  return !!v && v.some((s) => s.pos === 'noun');
}

/**
 * 量词有两类，HowNet 分开放：
 *   名量词 NounUnit|名量   个 / 张 / 条 / 只 / 件
 *   动量词 ActUnit|动量    次 / 顿 / 趟      一通 = ActUnitValue|动量值
 * 只收名量会漏掉「打了一通电话」「打了一顿」这种。
 * cardinal|基数 也收：一块 / 一份 这类数量短语挂的是基数不是名量。
 */
const CLF = new Set();
for (const [w, v] of Object.entries(senses)) {
  if (v.some((s) => s.sem.some((x) =>
    x === 'NounUnit|名量' || x === 'ActUnit|动量' || x === 'ActUnitValue|动量值' || x === 'cardinal|基数'))) {
    CLF.add(w);
  }
}

const FUNC = new Set([
  '了', '着', '过', '的', '得', '地', '把', '这', '那', '在', '正在', '还', '也', '就', '都', '又',
]);
const ASPECT = new Set(['了', '着', '过']);
const NUM = new Set(['一', '二', '两', '三', '几', '半', '数', '多']);

function skippable(t) {
  if (FUNC.has(t) || NUM.has(t) || CLF.has(t)) return true;
  // 「一X」这类数量短语：词典里不一定收（一排/一层/一下 都没有），
  //   但形态固定，数词开头、长度不超过 3，就当量词短语跳。
  if (/^[一两二三几半]/.test(t) && t.length <= 3) return true;
  return false;
}

/**
 * 合并。
 * 顺序是「先试拼，拼不上再考虑跳」，不是「先跳再试」。
 * 因为「手/口/头/面/本/张/把/点」既是量词又是名词，
 * 一律当可跳会把它们从宾语位置抹掉（「他打了我的手」→ 手被跳过去）。
 */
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

// ---------------------------------------------------------------- 造候选
const multi = Object.keys(senses).filter((w) => w.length === 1 && verbConcepts(w) >= 2);
const cands = [];
for (const v of multi) {
  for (const k of Object.keys(senses)) {
    if (k.length !== 2 || k[0] !== v) continue;
    if (!isNoun(k[1])) continue;
    cands.push([k, v, k[1]]);
  }
}

// ---------------------------------------------------------------- 插入成分
const CLF_SAMPLE = ['通', '张', '把', '份', '次', '下', '条', '支', '根', '块', '片', '只', '件', '封',
  '本', '场', '顿', '群', '批', '句', '首', '篇', '节', '堂', '门', '行', '列', '排', '层', '段',
  '辆', '架', '座', '间', '家', '杯', '瓶', '盒', '盘', '碗', '口'];

const INSERTS = [
  ['A 单虚词', ['了', '着', '过']],
  ['B 虚词+一个', ['了一个', '着一个', '过一个']],
  ['C 虚词+一+量词', CLF_SAMPLE.map((c) => '了一' + c)],
];

console.log(`候选 V+N 复合词 ${cands.length}，动词 ${multi.length} 个\n`);

/**
 * 两个口径要分开看，混在一起会把切词的锅算到合并头上：
 *   端到端 分母 = 全部样本，切词没切出 V/N 也算失败
 *   合并逻辑 分母 = 只算切词已经切出 V 和 N 的，衡量合并本身
 * 上一轮报的 95.1% 是第二个口径。
 */
const res = {};
const failSample = [];
let e2eOk = 0, e2eN = 0, mOk = 0, mN = 0;
for (const [label, pool] of INSERTS) {
  let ok = 0, n = 0, seg = 0;
  for (let idx = 0; idx < cands.length; idx++) {
    const [vn, v, nn] = cands[idx];
    if (FUNC.has(nn) || CLF.has(nn)) continue;
    const ins = pool[idx % pool.length];
    const sent = v + ins + nn;
    const tokens = sl.tokenize(sent);
    n++;
    if (!tokens.includes(nn) || !tokens.includes(v)) {
      seg++;
      if (failSample.length < 40 && label.startsWith('C')) failSample.push([sent, tokens, vn, label[0] + '切词']);
      continue;
    }
    if (merge(tokens).includes(vn)) ok++;
    else if (failSample.length < 40 && label.startsWith('C')) failSample.push([sent, tokens, vn, label[0] + '合并']);
  }
  res[label] = [ok, n - seg, seg, n];
  e2eOk += ok; e2eN += n; mOk += ok; mN += n - seg;
  console.log(`${label.padEnd(16)} 合并逻辑 ${ok}/${n - seg} = ${(ok / (n - seg) * 100).toFixed(1)}%` +
              `   端到端 ${ok}/${n} = ${(ok / n * 100).toFixed(1)}%   切词丢掉 ${seg}`);
}
console.log(`\n合计 合并逻辑 ${mOk}/${mN} = ${(mOk / mN * 100).toFixed(1)}%   端到端 ${e2eOk}/${e2eN} = ${(e2eOk / e2eN * 100).toFixed(1)}%`);

console.log(`\n—— C 组失败样本 ——`);
for (const [s, t, vn, why] of failSample) console.log(`  [${why}] ${s.padEnd(12)} ${JSON.stringify(t)}  目标=${vn}`);
