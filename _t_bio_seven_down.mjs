/**
 * _t_bio_seven_down.mjs —— 七下整本回归
 *
 * 两件事：
 * ① 逐章跑 solver 测试，汇总硬答成绩（题目不在这里重复造，直接调各章文件）
 * ② 跨章开放题：每道题必须落到本章页码区间内的知识条上。
 *    这一项才是「整本不串台」的验收——单章全绿只说明章内没矛盾，
 *    把七章的知识条混进一个池子里还能各归各位，才算真的分得开。
 */
import { execFileSync } from 'node:child_process';
import { answerOpen } from './bio/open_qa.mjs';

/* ── 七下七章：测试文件 + 教材页码区间 ── */
const CHAPTERS = [
  { n: 1, name: '人的由来',            file: '_t_bio_human_origin.mjs', pages: [2, 17] },
  { n: 2, name: '人体的营养',          file: '_t_bio_nutrition.mjs',    pages: [19, 34] },
  { n: 3, name: '人体的呼吸',          file: '_t_bio_respiration.mjs',  pages: [40, 49] },
  { n: 4, name: '人体内物质的运输',    file: '_t_bio_blood.mjs',        pages: [51, 70] },
  { n: 5, name: '人体内废物的排出',    file: '_t_bio_excretion.mjs',    pages: [72, 76] },
  { n: 6, name: '人体生命活动的调节',  file: '_t_bio_regulation.mjs',   pages: [77, 100] },
  { n: 7, name: '人类活动对生物圈的影响', file: '_t_bio_impact.mjs',    pages: [102, 114] },
];

/* ── ① 逐章汇总 ── */
console.log('══ 逐章成绩 ══');
let sumRight = 0, sumWrong = 0, sumDoubt = 0, sumSelfBad = 0, sumPairBad = 0;
for (const c of CHAPTERS) {
  let out = '';
  try {
    out = execFileSync('node', [c.file], { encoding: 'utf8' });
  } catch (e) {
    out = (e.stdout || '') + (e.stderr || '');
  }
  const total = out.match(/硬答 (\d+)：对 (\d+)，错 (\d+)/g) || [];
  const last = total[total.length - 1] || '';
  const m = last.match(/硬答 (\d+)：对 (\d+)，错 (\d+)/) || [];
  const doubt = (out.match(/报疑 (\d+)/) || [])[1];
  const self = out.match(/义原层自检 (\d+) 对 (\d+) 错/) || [];
  const pair = out.match(/对抗测试 (\d+) 对：翻对 (\d+)，没翻 (\d+)/) || [];
  const right = +m[2] || 0, wrong = +m[3] || 0;
  sumRight += right; sumWrong += wrong;
  sumDoubt += +(doubt || 0);
  sumSelfBad += +(self[2] || 0);
  sumPairBad += +(pair[3] || 0);
  const flag = (wrong || +self[2] || +pair[3]) ? '✘' : '✔';
  console.log(`${flag} 第${c.n}章 ${c.name}　硬答 ${right}${wrong ? `（错 ${wrong}）` : ''}`
    + `　报疑 ${doubt ?? '—'}　自检 ${self[1] ? `${self[1]}对${self[2]}错` : '—'}`
    + `　对抗 ${pair[1] ? `${pair[2]}翻${pair[3]}没翻` : '—'}`);
}

/* ── ② 跨章开放题 ── */
const CROSS = [
  { q: '为什么小肠是消化和吸收的主要场所？', ch: 2 },
  { q: '为什么肺泡壁和毛细血管壁都只由一层扁平上皮细胞构成？', ch: 3 },
  { q: '为什么心脏的四个腔壁厚薄不一样？', ch: 4 },
  { q: '为什么起过滤作用的是肾小球和紧贴它的肾小囊内壁？', ch: 5 },
  { q: '为什么神经元是神经系统的基本单位？', ch: 6 },
  { q: '为什么酸雨的判据是 pH 小于 5.6 而不是 7？', ch: 7 },
  { q: '为什么受精的场所是输卵管而不是子宫？', ch: 1 },
  { q: '为什么说胰腺不是内分泌腺？', ch: 6 },
  { q: '为什么澳洲野兔会泛滥成灾？', ch: 7 },
  { q: '为什么原尿里有葡萄糖而尿液里没有？', ch: 5 },
  { q: '为什么动脉血和静脉血都流在血管里却不一样？', ch: 4 },
  { q: '为什么淀粉的消化从口腔就开始了？', ch: 2 },
];

const chOfPage = (txt) => {
  const m = String(txt).match(/七下p\.(\d+)/);
  if (!m) return null;
  const p = +m[1];
  const hit = CHAPTERS.find(c => p >= c.pages[0] && p <= c.pages[1]);
  return hit ? hit.n : null;
};

console.log('\n══ 跨章开放题（必须落到本章知识条） ══');
let crossOk = 0, crossBad = 0;
for (const c of CROSS) {
  const r = answerOpen(c.q);
  const ans = String(r.ans || '');
  /* 依据里出现的七下页码 */
  const pages = [...new Set((r.chain || []).join(' ').match(/七下p\.\d+/g) || [])];
  const chs = pages.map(chOfPage).filter(Boolean);
  const own = CHAPTERS.find(x => x.n === c.ch);
  const ok = chs.includes(c.ch);
  if (ok) {
    crossOk++;
    console.log(`✔ 第${c.ch}章 ${c.q}`);
  } else {
    crossBad++;
    console.log(`✘ 第${c.ch}章 ${c.q}`);
    console.log(`   应落 p.${own.pages[0]}~${own.pages[1]}，实取 ${pages.join(' ') || '（无页码依据）'}`
      + ` → 章 ${chs.join(',') || '?'}`);
    console.log(`   实答：${ans.slice(0, 100).replace(/\n/g, ' ')}`);
  }
}

console.log('\n══ 整本汇总 ══');
console.log(`七章硬答 ${sumRight + sumWrong}：对 ${sumRight}，错 ${sumWrong}，正确率 ${((sumRight / (sumRight + sumWrong)) * 100).toFixed(1)}%`);
console.log(`报疑合计 ${sumDoubt}，义原层自检错 ${sumSelfBad}，对抗没翻 ${sumPairBad}`);
console.log(`跨章开放题 ${CROSS.length}：归位 ${crossOk}，串台 ${crossBad}`);
const green = sumWrong === 0 && sumDoubt === 0 && sumSelfBad === 0 && sumPairBad === 0 && crossBad === 0;
console.log(green ? '\n七下整本全绿。' : '\n有未通过项。');
if (!green) process.exitCode = 1;
