/**
 * 动宾合并原型：验证「被隔开的动宾能不能合起来」
 *
 * 背景
 * ----
 * 中文动宾搭配的义原，HowNet 用复合词条记全了：
 *   打电话 = communicate|交流 + tool|用具
 *   打伞   = hold|拿 + obstruct|阻止 + RainSnow|雨雪
 *   打哈欠 = respire|呼吸 + tired|疲乏
 *
 * 但切词是「最长匹配」，一旦动宾被「了/着/一个/我」隔开，复合词条就失效：
 *   他打了一个电话 → 他 / 打 / 了 / 一个 / 电话     ← 「打」孤零零站着，32 个概念选不出来
 *
 * 本原型做一件事：切词后，把被隔开的动宾重新合起来，用复合词的义原，
 * 而不是去「猜」动词该选哪个义项。
 *
 * 用法
 * ----
 *   node _proto_vo.js
 */
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createSemanticLayer } from './loader.js';

const DIR = fileURLToPath(new URL('.', import.meta.url));
const senses = JSON.parse(fs.readFileSync(DIR + 'lexicon/senses_zh.json', 'utf8')).entries;

const sl = createSemanticLayer({
  blocks: ['base_zh', 'chars', 'core', 'sememes_ext'],
});

// ---------------------------------------------------------------- 判定

/** 这个词有几个不同的动词概念（按义原组合去重）。 */
function verbConcepts(w) {
  const v = senses[w];
  if (!v) return 0;
  const g = new Set();
  for (const s of v) if (s.pos === 'verb') g.add(s.sem.join(','));
  return g.size;
}

/** 这个词是不是名词性（任一义项 pos 含 noun）。 */
function isNoun(w) {
  const v = senses[w];
  return !!v && v.some((s) => s.pos === 'noun');
}

/**
 * 允许跨过的插入成分。
 * 只放虚词、量词、人称代词——它们不改变动宾的语义，是句法填充物。
 * 「不」这类否定词不放：打不开 ≠ 打开。
 */
const SKIP = new Set([
  '了', '着', '过', '的', '得', '地',
  '一', '一个', '个', '些', '一点', '点', '下', '上', '几',
  '把', '这', '那', '这个', '那个',
  // 人称代词不跳过：它是宾语本身。「他打了我一拳」的「我」不是填充物，
  //   跳过它就会把「打我」错配成「打拳」。
  '在', '正在', '还', '也', '就', '都', '又',
]);

/** 从 i 往后找第一个名词，跨过 SKIP，最多看 4 个位置。 */
function findObject(tokens, i) {
  let skipped = 0;
  for (let j = i + 1; j < tokens.length && skipped < 4; j++) {
    const t = tokens[j];
    if (SKIP.has(t)) { skipped++; continue; }
    return isNoun(t) ? j : -1;
  }
  return -1;
}

// ---------------------------------------------------------------- 主逻辑

function resolve(text) {
  const tokens = sl.tokenize(text);
  const out = [];
  let merged = 0;
  let lonely = [];
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    const nv = verbConcepts(t);
    if (nv >= 2) {
      // 多义动词：先试着和后面的名词合成复合词
      const j = findObject(tokens, i);
      if (j > 0) {
        const comp = t + tokens[j];
        if (senses[comp]) {
          out.push({ span: [i, j], word: comp, from: tokens.slice(i, j + 1), senses: senses[comp] });
          merged++;
          i = j;
          continue;
        }
      }
      lonely.push({ word: t, at: i, concepts: nv });
    }
    out.push({ span: [i, i], word: t, senses: senses[t] || null });
  }
  return { text, tokens, out, merged, lonely };
}

// ---------------------------------------------------------------- 测试

const CASES = [
  ['他打了一个电话', '打电话'],
  ['他打着伞站在雨里', '打伞'],
  ['孩子打着哈欠', '打哈欠'],
  ['他去打水', '打水'],
  ['他打了我一拳', null],          // 打我 → 不存在，应落到「打」的 beat 义
  ['他打了一针', '打针'],
  ['打雷了', '打雷'],
  ['他打着牌', '打牌'],
  ['他打字很快', '打字'],
  ['他去打车', '打车'],
  ['他们打架了', '打架'],
  ['他打开了门', '打开'],
  ['他开了一个会', '开会'],
  ['他开了个玩笑', '开玩笑'],
  ['他上了车', '上车'],
  ['他下了车', '下车'],
  ['他上课很认真', '上课'],
  ['医生给他开了刀', '开刀'],
  ['他开口说话', '开口'],
  ['他打电话给我', '打电话'],
];

console.log('='.repeat(72));
let hit = 0;
for (const [sent, want] of CASES) {
  const r = resolve(sent);
  const mergedWords = r.out.filter((x) => x.span[0] !== x.span[1]).map((x) => x.word);
  const ok = want ? mergedWords.includes(want) : r.lonely.length > 0;
  if (ok) hit++;
  console.log(`${ok ? '✓' : '✗'} ${sent.padEnd(14)} ${JSON.stringify(r.tokens)}`);
  console.log(`   合并: ${mergedWords.length ? mergedWords.join(' ') : '(无)'}   落单多义动词: ${r.lonely.map((x) => `${x.word}(${x.concepts})`).join(' ') || '(无)'}`);
}
console.log('='.repeat(72));
console.log(`合并成功 ${hit}/${CASES.length}`);
