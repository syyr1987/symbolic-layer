/**
 * 义原消歧原型：动宾合并不上时，用角色约束 + 义原重叠选义项
 *
 * 两段式
 * ------
 *   第一段（_proto_vo.js）：切词后把被隔开的动宾合起来，查复合词条。
 *     打电话 / 打伞 / 打哈欠 / 打针 / 打牌 / 开会 / 上车 / 下车 / 开刀 —— 这一路能吃掉大部分。
 *   第二段（本文件）：合并不上的多义动词，用上下文义原选候选。
 *     他打了我一拳 / 他打开了门 / 他开了一枪 —— 落到这里。
 *
 * 打分
 * ----
 *   对候选的每个义原 s：
 *     ① s 直接出现在上下文义原里 → +3
 *     ② 查 sememe_roles 里 s 作主语的三元组 (s, role, c)：
 *        若 c 出现在上下文义原里 → +log(1+n)
 *   log 是为了压住长尾噪音：buy|买 的 location=InstitutePlace|场所 有 368 次，
 *   那是「在场所买东西」的共现统计，不是买的地点约束，不压会盖过真正的 patient。
 */
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createSemanticLayer } from './loader.js';

const DIR = fileURLToPath(new URL('.', import.meta.url));
const senses = JSON.parse(fs.readFileSync(DIR + 'lexicon/senses_zh.json', 'utf8')).entries;
const rolesRaw = JSON.parse(fs.readFileSync(DIR + 'core/sememe_roles.json', 'utf8'));
const triples = rolesRaw.entries || rolesRaw;

const sl = createSemanticLayer({ blocks: ['base_zh', 'chars', 'core', 'sememes_ext'] });

// 义原 → 它作主语的角色约束
const roleOf = {};
for (const t of triples) {
  (roleOf[t.p] = roleOf[t.p] || []).push(t);
}

// ---------------------------------------------------------------- 工具

const SKIP = new Set([
  '了', '着', '过', '的', '得', '地', '一', '一个', '个', '些', '一点', '点', '几',
  '把', '这', '那', '这个', '那个', '在', '正在', '还', '也', '就', '都', '又',
  '很', '非常', '太', '更', '最', '不', '没', '没有', '会', '能', '要', '想',
]);

/** 一个词所有义项的所有义原（并集）。多义词不先消歧也能提供信号。 */
function semUnion(w) {
  const v = senses[w];
  if (!v) return new Set();
  const s = new Set();
  for (const x of v) for (const t of x.sem) s.add(t);
  return s;
}

/** 上下文义原：整句除目标词外的词，每个词取并集。 */
function contextSememes(tokens, skipIdx) {
  const ctx = new Set();
  for (let i = 0; i < tokens.length; i++) {
    if (i === skipIdx || SKIP.has(tokens[i])) continue;
    for (const s of semUnion(tokens[i])) ctx.add(s);
  }
  return ctx;
}

/**
 * 论元角色白名单。
 * 98 种角色里只有这些在说「这个动词要什么样的论元」，能用来判搭配。
 * 其余（domain 领域、manner 方式、RelateTo 相关、CoEvent 共现、modifier 修饰、
 * whole 整体、host 宿主、None 无名）是共现统计和结构关系，用它们判搭配会全错：
 *   「他开了一枪」曾把 hold 排到 firing 前面，就因为 hold 的 domain=military|军 命中了 301 次。
 */
const ARG_ROLES = new Set([
  'agent', 'patient', 'instrument', 'content', 'possession', 'location',
  'source', 'target', 'result', 'means', 'material', 'experiencer', 'partner',
  'PatientPart', 'PartOfTouch', 'PatientProduct', 'ContentProduct', 'PatientValue',
  'LocationIni', 'LocationFin', 'StateIni', 'StateFin', 'possessor', 'purpose',
]);

/**
 * 泛义原降权。
 * fact|事情 / human|人 / part|部件 这类在几乎每个句子里都有，直接算重叠等于给所有候选
 * 加同一个常数，反而淹掉真正的信号（beat|打 的 patient=human|人 只有 7 次，
 * 被 engage|从事 的 content=fact|事情(311) 一压就没了）。
 */
const GENERIC = new Set([
  'fact|事情', 'entity|实体', 'part|部件', 'human|人', 'physical|物质',
  'time|时间', 'thing|事物', 'group|群体', 'Situation|状况', 'AnimalHuman|动物',
]);

/** 给一个候选义项打分。 */
function score(cand, ctx) {
  let sc = 0;
  const hits = [];
  for (const s of cand.sem) {
    const w = GENERIC.has(s) ? 0.25 : 1;
    if (ctx.has(s)) { sc += 3 * w; hits.push(`∩${s}`); }
    for (const t of roleOf[s] || []) {
      if (!ARG_ROLES.has(t.r)) continue;
      if (ctx.has(t.c)) {
        const cw = GENERIC.has(t.c) ? 0.25 : 1;
        sc += Math.log(1 + t.n) * cw;
        hits.push(`${t.r}=${t.c}(${t.n})`);
      }
    }
  }
  return { sc, hits };
}

/** 从候选里选分最高的。 */
function disambiguate(word, tokens, idx) {
  const cands = (senses[word] || []).filter((s) => s.pos === 'verb' || s.pos === 'noun' || s.pos === '');
  if (!cands.length) return null;
  const ctx = contextSememes(tokens, idx);
  const ranked = cands
    .map((c) => ({ c, ...score(c, ctx) }))
    .sort((a, b) => b.sc - a.sc);
  return { word, ctx: [...ctx], ranked };
}

// ---------------------------------------------------------------- 测试

const CASES = [
  ['他打了我一拳', '打', 'beat|打'],
  ['他打开了门', '打开', 'open|打开'],
  ['他开了一枪', '开', 'firing|射击'],
  ['他开口说话', '开口', 'speak|说'],
  ['他上课很认真', '上课', 'education|教育'],
  ['他点了头', '点', 'head|头'],
  ['他打着伞站在雨里', '打', 'hold|拿'],
];

let pass = 0;
for (const [sent, word, want] of CASES) {
  const tokens = sl.tokenize(sent);
  const idx = tokens.indexOf(word);
  if (idx < 0) { console.log(`✗ ${sent}  切词里没有「${word}」: ${JSON.stringify(tokens)}`); continue; }
  const r = disambiguate(word, tokens, idx);
  if (!r) { console.log(`✗ ${sent}  「${word}」无候选`); continue; }
  const top = r.ranked[0];
  const ok = top.c.sem.includes(want);
  if (ok) pass++;
  console.log(`${ok ? '✓' : '✗'} ${sent.padEnd(10)} ${word}  ${r.ranked.length}候选`);
  console.log(`   上下文义原 ${r.ctx.length} 个`);
  for (const x of r.ranked.slice(0, 3)) {
    console.log(`   ${x.sc.toFixed(2).padStart(6)}  ${x.c.en.padEnd(16)} ${x.c.sem.join(',')}`);
    if (x.hits.length) console.log(`           ${x.hits.join(' ')}`);
  }
  if (!ok) console.log(`   期望含 ${want}`);
  console.log();
}
console.log(`通过 ${pass}/${CASES.length}`);
