/**
 * B 方向：真实句子跑「数量词 + 名词」→ 个体状态
 *
 * 三个修正：
 *   1. 量词不靠手工表，HowNet 里所有 pos=classifier 的单字都收（手工表只补 dim/state）
 *   2. 回指优先找「把」后面的名词（「成」有一成=10% 的名词义项，会误抓）
 *   3. aggregate 类量词不改个体维度 —— 一叠纸每张还是平面，只是摞起来了
 */
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createSemanticLayer } from './loader.js';

const DIR = fileURLToPath(new URL('.', import.meta.url));
const spec = JSON.parse(fs.readFileSync(DIR + 'core/clf_sememes.json', 'utf8')).entries;
const dimExt = JSON.parse(fs.readFileSync(DIR + 'lexicon/dim_ext.json', 'utf8')).entries;
const ZH = JSON.parse(fs.readFileSync(DIR + 'lexicon/senses_zh.json', 'utf8')).entries;
// core/senses.json 才是带 pos=classifier 的那份（lexicon/senses_zh.json 的 pos 字段不全）
const SD = JSON.parse(fs.readFileSync(DIR + 'core/senses.json', 'utf8'));
const SE = SD.entries, ZI = SD.zh_index;
const sl = createSemanticLayer();

// 量词全集：手工表定 dim/state，HowNet 里 pos=classifier 的单字补齐其余
const CLF = { ...spec };
let autoN = 0;
for (const [w, ids] of Object.entries(ZI)) {
  if (w.length !== 1 || /^[0-9]+$/.test(w) || CLF[w]) continue;
  const list = Array.isArray(ids) ? ids : [ids];
  if (list.some((id) => SE[id] && SE[id].pos === 'classifier')) {
    CLF[w] = { dim: null, state: 'whole', class: [], auto: true };
    autoN++;
  }
}

const NUM = /^[一二两三四五六七八九十百千万几半数多零〇]+$/;
const PRON = new Set(['他', '她', '它', '我', '你', '他们', '她们', '我们', '你们', '这', '那', '其', '谁', '什么']);
const isNoun = (w) => !PRON.has(w) && (ZH[w] || []).some((s) => s.pos === 'noun');

function parseQty(text) {
  const tokens = sl.tokenize(text);
  const out = [];
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    let num = null, clfW = null, noun = null, n = 0;

    if (NUM.test(t)) {
      const n1 = tokens[i + 1];
      if (!n1) continue;
      if (CLF[n1]) {
        num = t; clfW = n1; n = 2;
        if (tokens[i + 2] && isNoun(tokens[i + 2])) { noun = tokens[i + 2]; n = 3; }
      } else if (n1.length >= 2 && CLF[n1[0]] && isNoun(n1.slice(1))) {
        num = t; clfW = n1[0]; noun = n1.slice(1); n = 2;
      } else continue;
    } else if (t.length >= 2 && NUM.test(t[0]) && CLF[t.slice(1)]) {
      num = t[0]; clfW = t.slice(1); n = 1;
      if (tokens[i + 1] && isNoun(tokens[i + 1])) { noun = tokens[i + 1]; n = 2; }
    } else continue;

    // 名词没紧跟：优先找「把」后面的（把字句宾语前置）
    if (!noun) {
      const ba = tokens.lastIndexOf('把', i);
      if (ba >= 0) {
        for (let k = ba + 1; k < i; k++) if (isNoun(tokens[k])) { noun = tokens[k]; break; }
      }
    }
    if (!noun) {
      for (let k = i - 1; k >= 0; k--) if (isNoun(tokens[k])) { noun = tokens[k]; break; }
    }
    out.push({ num, clf: clfW, noun, tokens });
    i += n - 1;
  }
  return out;
}

const conceptDim = (w) => {
  const d = dimExt[w]?.dim ?? null;
  return d ? (Array.isArray(d) ? d : [d]) : null;
};

/** 量词 → 个体状态。aggregate 不改个体维度，只记组合方式。 */
function toEntity(word, clfWord) {
  const c = CLF[clfWord];
  if (!c) return null;
  const cd = conceptDim(word);
  if (c.state === 'aggregate') {
    return { type: word, cdim: cd, dim: cd ? cd[0] : null, groupDim: c.dim, state: 'aggregate', via: clfWord };
  }
  return { type: word, cdim: cd, dim: c.dim ?? (cd ? cd[0] : null), state: c.state, via: clfWord };
}

const SS = [
  '他把黄瓜切成三片', '妈妈买了五根黄瓜', '他把车撞成一坨废铁', '桌上摆着一叠纸',
  '她喝了一杯水', '他抽了一支烟', '一匹马跑过草原', '门口停着一辆车',
  '他搬了一块石头', '我买了两本书', '他切了一段绳子', '她撒了一把盐',
  '院子里有两棵树', '他吃了三粒米', '天上飘着一朵云', '他打了一通电话',
  '一封信寄到了', '一剂药喝下去', '他拿了一把伞', '地上落了几片叶子',
];

let hit = 0, miss = 0;
for (const s of SS) {
  const qs = parseQty(s);
  if (!qs.length) { console.log(`✗ ${s.padEnd(14)} 没切出  ${JSON.stringify(sl.tokenize(s))}`); miss++; continue; }
  for (const q of qs) {
    if (!q.noun) { console.log(`✗ ${s.padEnd(14)} 量词=${q.clf} 名词没找到`); miss++; continue; }
    const e = toEntity(q.noun, q.clf);
    if (!e) { console.log(`✗ ${s.padEnd(14)} 量词「${q.clf}」没有义原`); miss++; continue; }
    const cd = e.cdim ? e.cdim.join('/') : '—';
    const tag = e.cdim && e.dim && !e.cdim.includes(e.dim) ? '≠' : '✓';
    const g = e.groupDim ? ` 组合=${e.groupDim}` : '';
    console.log(`${tag} ${s.padEnd(14)} ${q.num}${q.clf}${q.noun}  →  ${e.type} 概念=${cd.padEnd(13)} 个体=${(e.dim ?? '—').padEnd(11)} ${e.state}${g}`);
    hit++;
  }
}
console.log(`\n量词全集 ${Object.keys(CLF).length}（手工 ${Object.keys(spec).length} + HowNet 自动 ${autoN}）`);
console.log(`识别 ${hit} / 失败 ${miss}`);
