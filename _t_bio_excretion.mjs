/**
 * _t_bio_excretion.mjs —— 第四单元第五章「人体内废物的排出」验收测试
 *
 * 真题 30 道（V01~V30，全部带出处）+ 换皮 13 道（U01~U13）
 * 换皮测试的用意：把题面换掉，看是「会判」还是「背题面」。
 *
 * 题源说明：本章没有拿到成套的中考真题，所以 V 组全部从课本原文编
 * （标「课本·七下 p.xx 编」），不编造年份地区。
 */

import { solveExcretion, compareSubstance, waterBudget } from './bio/excretion_solver.mjs';

const REAL = [
  /* ── 排泄概念 ── */
  { id: 'V01', type: 'excretion', want: 'D', src: '课本·七下 p.72 编',
    stem: '下列不属于排泄的是（ ）',
    opts: ['A. 呼出二氧化碳', 'B. 排出尿液', 'C. 出汗', 'D. 排出粪便'] },
  { id: 'V02', type: 'excretion', want: 'A', src: '课本·七下 p.72 编',
    stem: '下列属于排泄的是（ ）',
    opts: ['A. 呼出二氧化碳', 'B. 排出粪便', 'C. 吐出痰液', 'D. 流出泪液'] },

  /* ── 泌尿系统组成 ── */
  { id: 'V03', type: 'urinaryOrgan', want: 'A', src: '课本·七下 p.72 编',
    stem: '泌尿系统中形成尿液的器官是（ ）',
    opts: ['A. 肾脏', 'B. 输尿管', 'C. 膀胱', 'D. 尿道'] },
  { id: 'V04', type: 'urinaryOrgan', want: 'C', src: '课本·七下 p.74 编',
    stem: '能暂时储存尿液的器官是（ ）',
    opts: ['A. 肾脏', 'B. 输尿管', 'C. 膀胱', 'D. 尿道'] },
  { id: 'V05', type: 'urinaryOrgan', want: 'B', src: '课本·七下 p.73 编',
    stem: '把肾脏形成的尿液输送到膀胱的结构是（ ）',
    opts: ['A. 肾小管', 'B. 输尿管', 'C. 尿道', 'D. 肾小囊'] },
  { id: 'V06', type: 'urinaryOrgan', want: 'A', src: '课本·七下 p.72 编',
    stem: '泌尿系统的主要器官是（ ）',
    opts: ['A. 肾脏', 'B. 输尿管', 'C. 膀胱', 'D. 尿道'] },

  /* ── 肾单位 ── */
  { id: 'V07', type: 'nephron', want: 'C', src: '课本·七下 p.73 编',
    stem: '肾单位是由哪些部分组成的（ ）',
    opts: ['A. 肾小球和肾小管', 'B. 肾小囊和肾小管',
      'C. 肾小球、肾小囊和肾小管', 'D. 肾小球和肾小囊'] },
  { id: 'V08', type: 'nephron', want: 'C', src: '课本·七下 p.73 编',
    stem: '每个肾脏大约有多少个肾单位（ ）',
    opts: ['A. 1 万个', 'B. 10 万个', 'C. 100 万个', 'D. 1000 万个'] },
  { id: 'V09', type: 'nephron', want: 'A', src: '课本·七下 p.73 编',
    stem: '血液流经肾小球时，进出的血管分别是（ ）',
    opts: ['A. 入球小动脉、出球小动脉', 'B. 入球小动脉、出球小静脉',
      'C. 入球小静脉、出球小动脉', 'D. 入球小静脉、出球小静脉'] },
  { id: 'V10', type: 'nephron', want: 'B', src: '课本·七下 p.73 编',
    stem: '肾小球是（ ）',
    opts: ['A. 一个囊状结构', 'B. 一个血管球', 'C. 一条细长管道', 'D. 一个细胞'] },

  /* ── 尿的形成 ── */
  { id: 'V11', type: 'urineFormation', want: 'C', src: '课本·七下 p.74 编',
    stem: '人体每天形成的原尿大约有多少升（ ）',
    opts: ['A. 1.5 升', 'B. 18 升', 'C. 180 升', 'D. 1800 升'] },
  { id: 'V12', type: 'urineFormation', want: 'B', src: '课本·七下 p.74 编',
    stem: '人体每天排出的尿液大约有多少升（ ）',
    opts: ['A. 0.5 升', 'B. 1.5 升', 'C. 15 升', 'D. 180 升'] },
  { id: 'V13', type: 'urineFormation', want: 'B', src: '课本·七下 p.74 编',
    stem: '正常人的尿液中不含葡萄糖，其原因是（ ）',
    opts: ['A. 肾小球的过滤作用', 'B. 肾小管的重吸收作用',
      'C. 膀胱的储存作用', 'D. 尿道的排出作用'] },
  { id: 'V14', type: 'urineFormation', want: 'A', src: '课本·七下 p.74 编',
    stem: '正常人的尿液中一般不含大分子蛋白质，这主要是因为（ ）',
    opts: ['A. 肾小球不能过滤大分子蛋白质', 'B. 肾小管把蛋白质全部重吸收',
      'C. 膀胱不能储存蛋白质', 'D. 尿道排出时把蛋白质挡住了'] },

  /* ── 成分表比较 ── */
  { id: 'V15', type: 'composition', want: 'A', src: '课本·七下 p.74 资料分析 编',
    stem: '血浆和肾小囊中液体的成分相比，最主要的区别是（ ）',
    opts: ['A. 肾小囊中的液体不含血细胞和大分子蛋白质', 'B. 肾小囊中的液体不含葡萄糖',
      'C. 肾小囊中的液体不含无机盐', 'D. 两者的成分完全相同'] },
  { id: 'V16', type: 'composition', want: 'D', src: '课本·七下 p.74 资料分析 编',
    stem: '原尿和尿液相比，尿液中不含（ ）',
    opts: ['A. 水', 'B. 无机盐', 'C. 尿素', 'D. 葡萄糖'] },
  { id: 'V17', type: 'judge', want: '×', src: '课本·七下 p.76 练习1',
    claim: '膀胱是形成尿的主要器官。', opts: [] },
  { id: 'V18', type: 'judge', want: '×', src: '课本·七下 p.76 练习1',
    claim: '进入肾小球的血管为小动脉，出肾小球的血管为小静脉。', opts: [] },
  { id: 'V19', type: 'judge', want: '√', src: '课本·七下 p.76 练习1',
    claim: '肾小球和肾小囊具有过滤作用，肾小管具有重吸收作用。', opts: [] },

  /* ── 其他排泄途径 ── */
  { id: 'V20', type: 'otherRoute', want: 'C', src: '课本·七下 p.75 编',
    stem: '汗腺在人体皮肤的分布情况是（ ）',
    opts: ['A. 只分布在手掌', 'B. 只分布在足底',
      'C. 分布于全身皮肤，腋窝、掌心、足底等处较多', 'D. 只分布在面部'] },
  { id: 'V21', type: 'otherRoute', want: 'B', src: '课本·七下 p.75 编',
    stem: '汗液的主要成分是（ ）',
    opts: ['A. 只有水', 'B. 水，还有少量的尿素和无机盐',
      'C. 水和大分子蛋白质', 'D. 葡萄糖和无机盐'] },
  { id: 'V22', type: 'otherRoute', want: 'A', src: '课本·七下 p.75 编',
    stem: '汗腺除了能排出废物，还能（ ）',
    opts: ['A. 调节体温', 'B. 形成尿液', 'C. 过滤血液', 'D. 重吸收葡萄糖'] },
  { id: 'V26', type: 'otherRoute', want: 'B', src: '课本·七下 p.75 编',
    stem: '人体产生的二氧化碳主要由什么系统排出体外（ ）',
    opts: ['A. 泌尿系统', 'B. 呼吸系统', 'C. 消化系统', 'D. 皮肤'] },

  /* ── 水盐平衡 ── */
  { id: 'V23', type: 'waterBalance', want: 'B', src: '课本·七下 p.74 编',
    stem: '人体排尿除了排出废物，还能调节体内什么物质的平衡（ ）',
    opts: ['A. 蛋白质', 'B. 水和无机盐', 'C. 葡萄糖', 'D. 血细胞'] },
  { id: 'V24', type: 'waterBalance', want: 'A', src: '课本·七下 p.76 练习2 编',
    stem: '某人在环境和进食相同的条件下，测定完全休息和运动两种情况下散失的水分总量，运动时比休息时（ ）',
    opts: ['A. 多 900 毫升', 'B. 少 900 毫升', 'C. 一样多', 'D. 多 3100 毫升'] },
  { id: 'V25', type: 'waterBalance', want: 'B', src: '课本·七下 p.76 练习2 编',
    stem: '运动时尿液明显减少，原因是（ ）',
    opts: ['A. 肾小球过滤能力下降', 'B. 大量出汗，身体为保水而减少排尿',
      'C. 肾小管不再重吸收水', 'D. 膀胱容量变小'] },

  /* ── 透析与移植 ── */
  { id: 'V27', type: 'dialysis', want: 'A', src: '课本·七下 p.76 编',
    stem: '人工肾脏模拟的是肾脏的什么功能（ ）',
    opts: ['A. 过滤血液、排出废物', 'B. 重吸收葡萄糖', 'C. 储存尿液', 'D. 分泌激素'] },
  { id: 'V28', type: 'dialysis', want: 'B', src: '课本·七下 p.76 编',
    stem: '世界上第一例成功的器官移植手术是肾移植，完成于（ ）',
    opts: ['A. 1854 年', 'B. 1954 年', 'C. 1964 年', 'D. 1974 年'] },

  /* ── 综合判断 ── */
  { id: 'V29', type: 'pickFalse', want: 'B', src: '课本·七下 p.72~75 编',
    stem: '下列关于人体排泄的叙述，错误的是（ ）',
    opts: ['A. 排泄能排出体内产生的废物', 'B. 粪便的排出属于排泄',
      'C. 尿素主要通过泌尿系统排出', 'D. 汗液能带走身体一部分热量'] },
  { id: 'V30', type: 'composition', want: 'B', src: '课本·七下 p.74 资料分析 编',
    stem: '与血浆相比，尿液中尿素的浓度明显升高，这是因为（ ）',
    opts: ['A. 肾小管分泌了大量尿素', 'B. 水被大量重吸收，尿素基本不被重吸收',
      'C. 肾小球只过滤尿素', 'D. 尿素在膀胱中生成'] },
];

/* ══════════════════════════════════════════════════════════════
   换皮测试：题面换掉，看是不是在背题
   ══════════════════════════════════════════════════════════════ */

const SHIFTED = [
  { id: 'U01', type: 'judge', want: '×', src: '换皮·膀胱职能',
    claim: '膀胱能形成尿液，是泌尿系统的主要器官。', opts: [] },
  { id: 'U02', type: 'judge', want: '×', src: '换皮·出球血管',
    claim: '血液从出球小静脉流出肾小球。', opts: [] },
  { id: 'U03', type: 'judge', want: '√', src: '换皮·过滤与重吸收分工',
    claim: '肾小球和肾小囊内壁起过滤作用，肾小管起重吸收作用。', opts: [] },
  { id: 'U04', type: 'judge', want: '×', src: '换皮·粪便归属',
    claim: '排便也属于排泄，因为都是把物质排出体外。', opts: [] },
  { id: 'U05', type: 'judge', want: '×', src: '换皮·二氧化碳途径',
    claim: '人体产生的二氧化碳主要由泌尿系统排出。', opts: [] },
  { id: 'U06', type: 'judge', want: '×', src: '换皮·原尿含糖',
    claim: '原尿中不含葡萄糖，因为葡萄糖分子太大过不去。', opts: [] },
  { id: 'U07', type: 'judge', want: '√', src: '换皮·肾单位三部分',
    claim: '肾单位由肾小球、肾小囊和肾小管组成。', opts: [] },
  { id: 'U08', type: 'judge', want: '×', src: '换皮·汗液成分',
    claim: '汗液中只有水，不含其他物质。', opts: [] },
  { id: 'U09', type: 'judge', want: '√', src: '换皮·汗腺调温',
    claim: '汗腺分泌的汗液蒸发能带走身体一部分热量，有调节体温的作用。', opts: [] },
  { id: 'U10', type: 'judge', want: '×', src: '换皮·排尿意义',
    claim: '排尿的作用只是排出体内的废物。', opts: [] },
  { id: 'U11', type: 'judge', want: '×', src: '换皮·透析全能',
    claim: '血液透析可以完全替代肾脏的全部功能。', opts: [] },
  { id: 'U12', type: 'judge', want: '×', src: '换皮·皮肤不排泄',
    claim: '皮肤不是排泄器官，因为它不产生尿液。', opts: [] },
  { id: 'U13', type: 'judge', want: '√', src: '换皮·尿素两条路',
    claim: '尿素主要由泌尿系统排出，也有一部分通过皮肤随汗液排出。', opts: [] },
];

/* ══════════════════════════════════════════════════════════════
   跑测
   ══════════════════════════════════════════════════════════════ */

function run(list, tag) {
  console.log(`\n══ ${tag} ══\n`);
  let right = 0, doubt = 0, wrong = 0;
  const doubts = [], fails = [];

  for (const c of list) {
    let r = null;
    try { r = solveExcretion(c); } catch (e) { r = { ans: null, chain: [`抛异常：${e.message}`] }; }
    const got = r ? r.ans : null;
    let mark;
    if (got === c.want) { right++; mark = '✔'; }
    else if (got === null) { doubt++; mark = '疑'; doubts.push({ c, r }); }
    else { wrong++; mark = '✘'; fails.push({ c, got, r }); }
    console.log(`${mark} ${c.id} [${String(c.type).padEnd(15)}] 期望 ${String(c.want).padEnd(3)} 实得 ${String(got ?? '疑').padEnd(3)}  ${c.src}`);
  }

  const answered = right + wrong;
  console.log(`\n── ${tag}汇总 ──`);
  console.log(`硬答 ${answered}：对 ${right}，错 ${wrong}，硬答正确率 ${answered ? (right / answered * 100).toFixed(1) : '0.0'}%`);
  console.log(`报疑 ${doubt}，覆盖率 ${(answered / list.length * 100).toFixed(1)}%`);

  for (const f of fails) {
    console.log(`\n✘ ${f.c.id} 期望 ${f.c.want} 实得 ${f.got}  ${String(f.c.stem || f.c.claim).slice(0, 70)}`);
    for (const c of f.r.chain) console.log(`    · ${c}`);
  }
  for (const d of doubts) {
    console.log(`\n疑 ${d.c.id} 期望 ${d.c.want}  ${String(d.c.stem || d.c.claim).slice(0, 70)}`);
    for (const c of d.r.chain) console.log(`    · ${c}`);
  }

  return { right, doubt, wrong, total: list.length };
}

const a = run(REAL, '课本编题');
const b = run(SHIFTED, '换皮测试（判「会判」还是「背题面」）');

/* ══════════════════════════════════════════════════════════════
   对抗测试：同一件事的真假两版，答案必须跟着翻
   ──────────────────────────────────────────────────────────────
   换皮测的是「换题面还认不认得出」；对抗测的是另一件事——
   规则到底是「真在判」，还是只在匹配关键词。判法很简单：
   把同一句话的关键词换成相反的说法，如果答案不翻，说明它认的是词不是意思。
   每对必须一真一假，任何一对同真或同假都算失败。
   ══════════════════════════════════════════════════════════════ */

const PAIRS = [
  ['肾脏是形成尿的主要器官。', '肾脏是暂时储存尿液的器官。', '肾脏：形成 vs 储存'],
  ['膀胱是暂时储存尿液的器官。', '膀胱是形成尿液的器官。', '膀胱：储存 vs 形成'],
  ['输尿管把肾脏形成的尿液输送到膀胱。', '输尿管把膀胱储存的尿液送回肾脏。', '输尿管：单向输送'],
  ['进入肾小球的是入球小动脉，出肾小球的是出球小动脉。',
    '进入肾小球的是入球小动脉，出肾小球的是小静脉。', '肾小球两端血管'],
  ['肾单位由肾小球、肾小囊和肾小管三部分组成。', '肾单位由肾小球和肾小管两部分组成。', '肾单位三部分'],
  ['原尿中含有葡萄糖。', '原尿中不含葡萄糖。', '原尿含糖'],
  ['尿液中不含葡萄糖。', '尿液中含有葡萄糖。', '尿液不含糖'],
  ['原尿中含有少量蛋白质。', '原尿中不含蛋白质。', '原尿蛋白 0.03'],
  ['人体每天形成的原尿约180升。', '人体每天形成的原尿约1.5升。', '原尿量'],
  ['人体每天排出的尿液约1.5升。', '人体每天排出的尿液约180升。', '尿液量'],
  ['尿素在尿液中的浓度比在血浆中高。', '尿素在尿液中的浓度比在血浆中低。', '尿素浓缩'],
  ['粪便的排出不属于排泄。', '粪便的排出属于排泄。', '排泄边界'],
  ['二氧化碳主要通过呼吸系统排出。', '二氧化碳主要通过泌尿系统排出。', '二氧化碳途径'],
  ['尿素可以通过泌尿系统排出，也有一部分通过皮肤随汗液排出。',
    '尿素只能通过泌尿系统排出，不能通过皮肤排出。', '尿素两条路'],
  ['汗液中含有水、少量尿素和少量无机盐。', '汗液中只有水，不含其他物质。', '汗液成分'],
  ['汗液蒸发能带走热量，有调节体温的作用。', '汗液蒸发与体温调节无关。', '汗腺调温'],
  ['排尿能排出废物，也能调节水和无机盐的平衡。', '排尿的作用只是排出体内的废物。', '排尿三意义'],
  ['肾小球和肾小囊内壁起过滤作用。', '肾小管起过滤作用。', '过滤在哪一关'],
  ['肾小管起重吸收作用。', '肾小球起重吸收作用。', '重吸收在哪一关'],
  ['肾小管周围缠绕着大量毛细血管。', '肾小管周围没有毛细血管缠绕。', '肾小管结构'],
  ['肾小球是由入球小动脉分出的毛细血管缠绕成的血管球。',
    '肾小球是一个中空的囊状结构。', '肾小球形态'],
  ['血液透析不能完全替代肾脏的全部功能。', '血液透析可以完全替代肾脏的全部功能。', '透析的边界'],
  ['皮肤是排泄器官之一，因为它能排汗。', '皮肤不是排泄器官，因为它不产生尿液。', '皮肤算不算排泄器官'],
];

console.log('\n══ 对抗测试（同一件事的真假两版，答案必须跟着翻）══\n');
let pairOk = 0, pairBad = 0;
for (const [t, f, tag] of PAIRS) {
  const rt = solveExcretion({ type: 'judge', claim: t, opts: [] });
  const rf = solveExcretion({ type: 'judge', claim: f, opts: [] });
  const gt = rt ? rt.ans : null, gf = rf ? rf.ans : null;
  const good = gt === '√' && gf === '×';
  if (good) pairOk++;
  else pairBad++;
  console.log(`${good ? '✔' : '✘'} ${tag}：真版 ${String(gt ?? '疑')}，假版 ${String(gf ?? '疑')}`);
  if (!good) {
    console.log(`    真版「${t}」`);
    console.log(`    假版「${f}」`);
  }
}
console.log(`\n对抗 ${PAIRS.length} 对：翻对 ${pairOk}，没翻 ${pairBad}`);

/* ══════════════════════════════════════════════════════════════
   义原层自检：成分表、水量、器官分工
   ══════════════════════════════════════════════════════════════ */

console.log('\n══ 义原层自检 ══\n');
let ok = 0, bad = 0;
function chk(name, cond, detail = '') {
  if (cond) { ok++; console.log(`✔ ${name}`); }
  else { bad++; console.log(`✘ ${name}${detail ? ' —— ' + detail : ''}`); }
}

/* 四种物质走的路必须不同 */
const pProt = compareSubstance('蛋白质');
const pGlu = compareSubstance('葡萄糖');
const pSalt = compareSubstance('无机盐');
const pUrea = compareSubstance('尿素');

chk('蛋白质卡在肾小球（第一关）', pProt.at === '肾小球', pProt.at);
chk('葡萄糖卡在肾小管（第二关）', pGlu.at === '肾小管', pGlu.at);
chk('无机盐两关都过', pSalt.at === null, String(pSalt.at));
chk('尿素两关都过', pUrea.at === null, String(pUrea.at));
chk('蛋白质通过率 3/8（约 0.4%）', pProt.passRate === '3/8', pProt.passRate);
chk('葡萄糖通过率 100%', pGlu.passRate === '100', pGlu.passRate);
chk('尿素浓度涨 60 倍', pUrea.concRatio === '60', pUrea.concRatio);
chk('无机盐浓度涨 25/18 倍（约 1.39）', pSalt.concRatio === '25/18', pSalt.concRatio);
chk('尿素和无机盐浓度差 43 倍——数字自己说话，不硬加标签',
  Math.abs(60 / (25 / 18) - 43.2) < 0.01);

/* 水量 */
const rest = waterBudget('休息');
const sport = waterBudget('运动');
chk('休息总失水 2200 毫升', rest.total === '2200', rest.total);
chk('运动总失水 3100 毫升', sport.total === '3100', sport.total);
chk('运动比休息多失水 900 毫升', String(3100 - 2200) === '900');
chk('休息时排尿占 9/11（约八成）', rest.urinePct === '9/11', rest.urinePct);
chk('运动时排尿占 5/31（约一成半）', sport.urinePct === '5/31', sport.urinePct);

/* 器官分工不能换 */
const { organOf, nephronPartOf, URINARY_SYSTEM, NEPHRON_PARTS, EXCRETION_BOUNDARY } =
  await import('./bio/excretion.mjs');
chk('肾脏的职能是形成尿液', organOf('肾脏').role === '形成尿液', organOf('肾脏').role);
chk('膀胱的职能是暂时储存尿液', organOf('膀胱').role === '暂时储存尿液', organOf('膀胱').role);
chk('四个器官职能互不相同',
  new Set(URINARY_SYSTEM.organs.map(o => o.role)).size === 4);
chk('肾小球是血管球', nephronPartOf('肾小球').kind === '血管球', nephronPartOf('肾小球').kind);
chk('肾小球进出都是小动脉',
  nephronPartOf('肾小球').vessels.in === '入球小动脉' && nephronPartOf('肾小球').vessels.out === '出球小动脉');
chk('粪便不在排泄清单里', !EXCRETION_BOUNDARY.isExcretion.includes('粪便'));
chk('粪便在「非排泄」清单里', EXCRETION_BOUNDARY.notExcretion.includes('粪便'));

/* ══════════════════════════════════════════════════════════════
   总计
   ══════════════════════════════════════════════════════════════ */

const R = a.right + b.right, D = a.doubt + b.doubt, W = a.wrong + b.wrong;
const answered = R + W;
console.log('\n══ 总计 ══');
console.log(`硬答 ${answered}：对 ${R}，错 ${W}，硬答正确率 ${answered ? (R / answered * 100).toFixed(1) : '0.0'}%`);
console.log(`报疑 ${D}，总覆盖率 ${(answered / (a.total + b.total) * 100).toFixed(1)}%`);
console.log(`义原层自检 ${ok} 对 ${bad} 错`);
console.log(`对抗测试 ${PAIRS.length} 对：翻对 ${pairOk}，没翻 ${pairBad}`);
if (W === 0 && D === 0 && bad === 0 && pairBad === 0) console.log('\n全绿。');
