/**
 * 动词 × 量词 联合定状态转移
 *
 * 这是接 loader 的真正目的：量词说「变成什么样」，动词说「怎么变的」。
 * 两者对上，状态转移才成立；对不上，说明有一方理解错了。
 */
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createSemanticLayer } from './loader.js';

const DIR = fileURLToPath(new URL('.', import.meta.url));
const spec = JSON.parse(fs.readFileSync(DIR + 'core/clf_sememes.json', 'utf8')).entries;
const dimExt = JSON.parse(fs.readFileSync(DIR + 'lexicon/dim_ext.json', 'utf8')).entries;
const sl = createSemanticLayer();

/** 动词义原 → 它能造成什么状态转移 */
const VERB_OP = {
  '切': ['split', 'cut|切削'], '割': ['split', 'cut|切削'], '剁': ['split', 'cut|切削'],
  '砍': ['split', 'cut|切削'], '剪': ['split', 'cut|切削'], '劈': ['split', 'cut|切削'],
  '锯': ['split', 'cut|切削'], '削': ['split', 'cut|切削'], '分成': ['split', 'separate|分离'],
  '掰': ['split', 'separate|分离'], '撕': ['split', 'separate|分离'], '拆': ['split', 'separate|分离'],
  '撞': ['deform', 'AlterForm|变形状'], '压': ['deform', 'AlterForm|变形状'],
  '砸': ['deform', 'AlterForm|变形状'], '揉': ['deform', 'AlterForm|变形状'],
  '捏': ['deform', 'AlterForm|变形状'], '踩': ['deform', 'AlterForm|变形状'],
  '堆': ['aggregate', 'assemble|聚集'], '聚': ['aggregate', 'assemble|聚集'],
  '叠': ['aggregate', 'assemble|聚集'], '摞': ['aggregate', 'assemble|聚集'],
  '捆': ['aggregate', 'assemble|聚集'], '串': ['aggregate', 'assemble|聚集'],
  '装': ['contain', 'put|放置'], '倒': ['contain', 'put|放置'], '盛': ['contain', 'put|放置'],
  '包': ['wrap', 'wrap|包扎'], '裹': ['wrap', 'wrap|包扎'],
};

/** 量词 → 它标的是什么状态 */
const CLF_STATE = (w) => spec[w]?.state ?? null;
const CLF_OP = (w) => (spec[w]?.anchor ?? []).find((x) => /cut|AlterForm|assemble|put|wrap|separate/.test(x)) ?? null;

const conceptDim = (w) => {
  const d = dimExt[w]?.dim ?? null;
  return d ? (Array.isArray(d) ? d : [d]) : null;
};

const CASES = [
  ['他把黄瓜切成三片', '切', '片', '黄瓜'],
  ['他把木头锯成两段', '锯', '段', '木头'],
  ['他把车撞成一坨废铁', '撞', '坨', '车'],
  ['她把纸揉成一团', '揉', '团', '纸'],
  ['他把柴捆成一捆', '捆', '捆', '柴'],
  ['她往杯里倒了一杯水', '倒', '杯', '水'],
  ['他把纸叠成一叠', '叠', '叠', '纸'],
  ['他搬了一块石头', '搬', '块', '石头'],
  ['妈妈买了五根黄瓜', null, '根', '黄瓜'],
];

console.log('动词说「怎么变的」，量词说「变成什么样」，两边对上才算成立\n');
let agree = 0, conflict = 0, solo = 0;
for (const [sent, v, c, n] of CASES) {
  const vs = v ? VERB_OP[v] : null;
  const cs = CLF_STATE(c);
  const cd = conceptDim(n);
  const cdim = cd ? cd.join('/') : '—';
  const kdim = spec[c]?.dim ?? '—';

  let verdict;
  if (vs && cs) {
    if (vs[0] === cs) { verdict = `✓ 一致（${vs[0]}，op=${vs[1]}）`; agree++; }
    else { verdict = `✗ 冲突（动词=${vs[0]} 量词=${cs}）`; conflict++; }
  } else if (cs) {
    verdict = `· 只有量词（${cs}）`; solo++;
  } else {
    verdict = '· 无信息'; solo++;
  }

  const trans = cd && kdim !== '—' && !cd.includes(kdim) ? `${cdim}→${kdim}` : `${cdim}（不变）`;
  console.log(`${sent}`);
  console.log(`   动词「${v ?? '—'}」 量词「${c}」 名词「${n}」  维度 ${trans}`);
  console.log(`   ${verdict}\n`);
}
console.log(`一致 ${agree} / 冲突 ${conflict} / 单边 ${solo}`);
