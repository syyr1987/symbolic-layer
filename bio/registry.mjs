/**
 * bio/registry.mjs —— 可算链注册表：5 条链全部挂在 model 结构上
 *
 * 原来 quant.mjs 里每条链自己写 compute()，参数写死在函数体里。
 * 现在参数在 model 的 parm 里（带单位、带出处），方程在 def 里，
 * 这一层只负责三件事：
 *
 *   一、路由：问题命中哪条链（部件定位 + 双级触发词）
 *   二、取景：从算出来的环境里挑出这条链该报哪几个量
 *   三、验算：拿算出的值和教材原话比
 *
 * 参数和方程不在这里，所以这一层改不动数据——
 * 想改数据必须去 model 里改，而 model 会强制标出处。
 */

import { solve } from './model.mjs';
import { KIDNEY, pathwayOf, answerTextbookQuestions } from './kidney_model.mjs';
import { CIRCULATION, BLOOD_VOLUME, harveyArgument, modernComparison } from './circulation_model.mjs';
import { GUT_AREA, GUT_FLUID } from './gut_model.mjs';
import { VITAL_CAPACITY } from './respire_model.mjs';
import { EYE_IMAGING } from './eye_model.mjs';
import { REACTION_TIME } from './reaction_model.mjs';

/* ══════════════════════════════════════════════════════════
   q:urine-conc —— 原尿 180 升、尿液 1.5 升，少掉的水去哪了
   ══════════════════════════════════════════════════════════ */

const CHAIN_URINE = {
  id: 'q:urine-conc',
  model: KIDNEY,
  partIds: ['body:肾小球', 'body:肾小囊', 'body:肾小管', 'body:肾脏', 'body:肾单位', 'body:原尿', 'body:尿液', 'body:血浆'],
  triggers: ['原尿', '尿液', '重吸收', '少', '浓缩', '180', '1.5'],
  strongTriggers: ['180', '1.5', '升', '少掉', '去哪', '重吸收率', '多少升'],
  question: '人体每天形成 180 升原尿，只排出 1.5 升尿液，少掉的水去哪了？',
  view(r) {
    const v = r.env;
    return {
      steps: [
        `原尿 ${v.原尿量} 升/天，尿液 ${v.尿液量} 升/天`,
        `被收回 = ${v.原尿量} − ${v.尿液量} = ${v.重吸收量.toFixed(1)} 升`,
        `重吸收率 = ${v.重吸收量.toFixed(1)} ÷ ${v.原尿量} = ${v.重吸收率.toFixed(2)}%`,
        `全身 ${(v.肾单位总数 / 1e4).toFixed(0)} 万个肾单位，每个每天处理 ${v.每个肾单位每天处理.toFixed(3)} 毫升`,
      ],
      results: [
        { name: '原尿量', value: v.原尿量, unit: 'L/天' },
        { name: '重吸收率', value: v.重吸收率, unit: '%' },
        { name: '重吸收量', value: v.重吸收量, unit: 'L/天' },
        { name: '每个肾单位负荷', value: v.每个肾单位每天处理, unit: 'mL/天' },
      ],
      answer: `原尿 ${v.原尿量} 升，尿液 ${v.尿液量} 升，差 ${v.重吸收量.toFixed(1)} 升，占 ${v.重吸收率.toFixed(2)}%。`
        + `这些水没有消失，是被肾小管重新吸收回血液了。`
        + `按每个肾单位算：全身 ${(v.肾单位总数 / 1e4).toFixed(0)} 万个肾单位，每个每天要处理 ${v.每个肾单位每天处理.toFixed(3)} 毫升。`
        + `这个设计的意义是：先大量滤出去（把废物冲走），再把有用的收回来（水、葡萄糖、无机盐）。`
        + `一次滤过做不到这种精度，得走两遍。`,
    };
  },
  verify: r => r.env.重吸收率 > 50 && r.env.重吸收率 < 100,
  verifyNote: '重吸收率必须远大于 50%——教材说「大部分水被重新吸收」',
};

/* ══════════════════════════════════════════════════════════
   q:urine-comp —— 原尿和尿液的成分不一样，谁在中间动了手脚
   ══════════════════════════════════════════════════════════ */

const COMP_SUBS = [
  { name: '蛋白质', pass: '蛋白质_通过率', conc: '蛋白质_浓缩倍数' },
  { name: '葡萄糖', pass: '葡萄糖_通过率', conc: '葡萄糖_浓缩倍数' },
  { name: '无机盐', pass: '无机盐_通过率', conc: '无机盐_浓缩倍数' },
  { name: '尿素',   pass: '尿素_通过率',   conc: '尿素_浓缩倍数' },
];

const CHAIN_URINE_COMP = {
  id: 'q:urine-comp',
  model: KIDNEY,
  partIds: ['body:原尿', 'body:尿液', 'body:血浆', 'body:肾小球', 'body:肾小囊', 'body:肾小管'],
  triggers: ['葡萄糖', '蛋白质', '无机盐', '尿素', '成分', '没有', '为什么有', '为什么没有', '血细胞'],
  strongTriggers: ['葡萄糖', '蛋白质', '无机盐', '尿素', '成分', '血细胞'],
  question: '原尿和尿液的成分不一样，是谁在中间动了手脚？',
  view(r, q) {
    const s = String(q || '');
    const all = COMP_SUBS.map(sub => {
      const p = pathwayOf(sub, r);
      return {
        name: sub.name,
        passRate: r.env[sub.pass],
        concRatio: r.env[sub.conc],
        kind: p.kind,
        at: p.at,
        label: p.label,
        detail: p.detail,
      };
    });
    /* 问哪种物质就只答哪种，不念整张表 */
    const asked = all.filter(x => s.includes(x.name));
    const pick = asked.length ? asked : all;

    const lines = pick.map(x => `${x.name}：${x.detail}`);
    if (!asked.length) {
      lines.push('同样是「尿液里没有」，原因可以完全不同：蛋白质是没滤过，葡萄糖是滤过后全收回。'
        + '这两件事在教材同一张表里，但机制一个在肾小球、一个在肾小管。');
    }

    return {
      steps: [
        `拿血浆 / 肾小囊 / 尿液三个采样点，逐个物质算两件事`,
        `通过率 = 肾小囊浓度 ÷ 血浆浓度 —— 过了肾小球没有`,
        `浓缩倍数 = 尿液浓度 ÷ 肾小囊浓度 —— 过了肾小管之后剩多少`,
        ...all.map(x => `${x.name}：通过率 ${x.passRate === null ? '—' : x.passRate.toFixed(2) + '%'}，浓缩倍数 ${x.concRatio === null ? '—' : (x.concRatio < 2 ? x.concRatio.toFixed(2) : x.concRatio.toFixed(0))}`),
      ],
      results: all,
      answer: lines.join('\n'),
    };
  },
  verify: r => {
    const g = pathwayOf(COMP_SUBS.find(x => x.name === '葡萄糖'), r);
    const p = pathwayOf(COMP_SUBS.find(x => x.name === '蛋白质'), r);
    return g.kind === 'fully-reabsorbed' && p.kind === 'not-filtered';
  },
  verifyExpected: '葡萄糖滤过后全部重吸收，蛋白质几乎不滤过',
  verifyNote: '这两条必须分开：同样「尿液里没有」，一个卡在肾小球，一个卡在肾小管',
};

/* ══════════════════════════════════════════════════════════
   q:circulation —— 血液为什么必须不停地循环
   ══════════════════════════════════════════════════════════ */

const CHAIN_CIRCULATION = {
  id: 'q:circulation',
  model: CIRCULATION,
  partIds: ['body:心脏', 'body:左心室', 'body:右心室', 'body:血液', 'body:主动脉', 'body:循环系统'],
  triggers: ['循环', '为什么流', '一直流', '反复', '造', '245', '哈维'],
  strongTriggers: ['循环', '为什么流', '一直流', '反复', '245', '哈维', '三四倍'],
  question: '血液为什么必须在体内不停地循环流动？',
  view(r) {
    const v = r.env;
    const h = harveyArgument();
    const m = modernComparison();
    return {
      steps: [
        `每分输出量 = ${v.心室容纳血量} 克 × ${v.心率} 次/分 = ${v.每分输出_g.toFixed(1)} 克 = ${v.每分输出_L.toFixed(2)} 升`,
        `每小时输出量 = ${v.每分输出_g.toFixed(1)} × 60 ÷ 1000 = ${v.每小时输出_kg.toFixed(1)} 千克`,
        `全身血量 = ${CIRCULATION.parm.体重.val} 千克 × ${v.血量占体重}% = ${v.全身血量_kg.toFixed(2)} 千克`,
        `每小时相当于把全身血泵了 ${v.每小时循环遍数.toFixed(1)} 遍`,
        `每小时输出量是体重的 ${v.体重倍数.toFixed(2)} 倍`,
      ],
      results: [
        { name: '每分输出量', value: v.每分输出_L, unit: 'L/分' },
        { name: '每小时输出量', value: v.每小时输出_kg, unit: 'kg' },
        { name: '全身血量', value: v.全身血量_kg, unit: 'kg' },
        { name: '每小时循环遍数', value: v.每小时循环遍数, unit: '遍' },
        { name: '体重倍数', value: v.体重倍数, unit: '倍' },
      ],
      answer: h.lines.join('\n') + '\n\n【现代值对照】\n' + m.lines.join('\n'),
      extra: { textbook: m.textbook, modern: m.modern, gapPct: m.gapPct },
    };
  },
  verify: r => r.env.体重倍数 >= 3 && r.env.体重倍数 <= 4,
  verifyExpected: '每小时输出量相当于体重的 3~4 倍',
  verifyNote: '教材p.67 原话「这相当于人体重的三四倍」，模型算出的倍数必须落在这个区间',
};

/* ══════════════════════════════════════════════════════════
   q:gut-area —— 小肠凭什么成为吸收的主要场所
   ══════════════════════════════════════════════════════════ */

const CHAIN_GUT_AREA = {
  id: 'q:gut-area',
  model: GUT_AREA,
  partIds: ['body:小肠', 'body:小肠绒毛', 'body:消化道'],
  triggers: ['面积', '吸收', '主要场所', '绒毛', '皱襞', '篮球场'],
  strongTriggers: ['面积', '篮球场', '绒毛', '皱襞', '主要场所'],
  question: '小肠只有五六米长、三厘米粗，凭什么成为吸收的主要场所？',
  view(r) {
    const v = r.env;
    return {
      steps: [
        `不折叠的话就是一根管子：侧面积 = π × ${GUT_AREA.parm.小肠直径.val} × ${GUT_AREA.parm.小肠长度.val} = ${v.光管面积.toFixed(2)} 平方米`,
        `实际铺平面积约 ${GUT_AREA.parm.铺平面积.val} 平方米（半个篮球场）`,
        `放大倍数 = ${GUT_AREA.parm.铺平面积.val} ÷ ${v.光管面积.toFixed(2)} = ${v.放大倍数.toFixed(0)} 倍`,
      ],
      results: [
        { name: '光管面积', value: v.光管面积, unit: 'm²' },
        { name: '实际面积', value: v.铺平面积, unit: 'm²' },
        { name: '放大倍数', value: v.放大倍数, unit: '倍' },
      ],
      answer: `一根 5.5 米长的管子，表面积只有 ${v.光管面积.toFixed(2)} 平方米。`
        + `靠环形皱襞、小肠绒毛、微绒毛三级折叠，铺开到 ${v.铺平面积} 平方米，放大了 ${v.放大倍数.toFixed(0)} 倍。`
        + `吸收靠的是物质穿过黏膜表面，面积越大、单位时间能过去的越多——`
        + `这是 L-area 的直接后果，不是「小肠很重要」这句空话。`
        + `反过来说：如果只是根光管子，同样长度的吸收面只有 0.5 平方米，一天吸收不了多少东西。`,
    };
  },
  verify: r => r.env.放大倍数 > 100,
  verifyExpected: '放大倍数远大于 1',
  verifyNote: '教材只说「接近半个篮球场」，未给放大倍数；算出的倍数只要远大于 1 就成立',
};

/* ══════════════════════════════════════════════════════════
   q:gut-fluid —— 一天喝 1.2 升，消化道里怎么会有那么多液体
   ══════════════════════════════════════════════════════════ */

const CHAIN_GUT_FLUID = {
  id: 'q:gut-fluid',
  model: GUT_FLUID,
  partIds: ['body:小肠', 'body:胃', 'body:消化腺', 'body:消化道'],
  triggers: ['消化液', '液体', '水', '粪便', '八升', '重吸收'],
  strongTriggers: ['消化液', '八升', '粪便', '唾液', '胃液', '胰液', '胆汁'],
  question: '人一天只喝约 1.2 升水，消化道里怎么会有那么多液体？这些液体最后去哪了？',
  view(r) {
    const v = r.env;
    return {
      steps: [
        `消化液合计 = 1500 + 2000 + 1500 + 500 + 1500 = ${v.消化液总量} 毫升`,
        `进入总量 = 饮水 ${GUT_FLUID.parm.饮水.val} + 消化液 ${v.消化液总量} = ${v.进入总量} 毫升`,
        `消化液是饮水的 ${v.消化液与饮水之比.toFixed(2)} 倍`,
        `粪便含水量教材未给 → 重吸收率算不出来，只能算到这里`,
      ],
      results: [
        { name: '消化液总量', value: v.消化液总量, unit: 'mL/天' },
        { name: '进入总量', value: v.进入总量, unit: 'mL/天' },
        { name: '消化液/饮水', value: v.消化液与饮水之比, unit: '倍' },
      ],
      answer: `一天进消化道的液体有 ${v.进入总量} 毫升，八升多，是喝进去那 1.2 升的 ${(v.进入总量 / GUT_FLUID.parm.饮水.val).toFixed(1)} 倍。`
        + `粪便里显然不可能有这么多水，绝大部分在肠道里被重新吸收回血液。`
        + `这和肾小管是一回事：大量液体先分泌或滤出，再绝大部分收回，只留少量带走废物。`
        + `同一套机制在两个器官上各出现一次——这是同构，不是两条独立的知识。`
        + `（这里只能算到「进入总量」，因为教材没给粪便含水量，重吸收率算不出来。）`,
    };
  },
  verify: r => r.env.消化液与饮水之比 > 3,
  verifyExpected: '消化液总量远大于饮水量',
  verifyNote: '教材只给了各消化液量，未给粪便量，所以只算到「进入总量」为止',
  gap: '缺粪便含水量（教材未给），无法算出消化道重吸收率',
};

/* ══════════════════════════════════════════════════════════
   统一接口
   ══════════════════════════════════════════════════════════ */

/* ══════════════════════════════════════════════════════════
   q:blood-volume —— 献血 200~300 毫升凭什么不影响健康
   ══════════════════════════════════════════════════════════ */

const CHAIN_BLOOD_VOLUME = {
  id: 'q:blood-volume',
  model: BLOOD_VOLUME,
  partIds: ['body:血液', 'body:循环系统'],
  triggers: ['献血', '失血', '血量', '毫升血', '多少血', '输血'],
  strongTriggers: ['献血', '失血', '血量'],
  question: '为什么献血 200~300 毫升不影响健康，而一次失血超过 800 毫升就会出现症状？',
  view(r) {
    const v = r.env;
    const P = BLOOD_VOLUME.parm;
    const rd = x => Math.round(x * 100) / 100;
    const f = x => rd(x).toString();
    return {
      steps: [
        `全身血量 = ${P.体重.val} 千克 × ${P.血量占比下限.val}%~${P.血量占比上限.val}% = ${f(v.血量下限_mL)}~${f(v.血量上限_mL)} 毫升`,
        `献血 ${P.献血下限.val}~${P.献血上限.val} 毫升，占血量的 ${f(v.献血占比下限)}%~${f(v.献血占比上限)}%`,
        `可恢复线 ${P.可恢复失血.val} 毫升 = 血量的 ${f(v.可恢复占比)}%（除最小血量，最保守）`,
        `症状线 ${P.症状失血下限.val}~${P.症状失血上限.val} 毫升 = 血量的 ${f(v.症状占比下限)}%~${f(v.症状占比上限)}%`,
        `危险线 ${P.危险失血下限.val}~${P.危险失血上限.val} 毫升 = 血量的 ${f(v.危险占比下限)}%~${f(v.危险占比上限)}%`,
        `安全余量 = ${f(v.可恢复占比)}% − ${f(v.献血占比上限)}% = ${f(v.献血安全余量)} 个百分点`,
      ],
      /* results 里一律放有限数，不放「4200~4800」这种字符串：
         区间是两个数，塞进一个字符串就没法再参与计算，也没法被下游校验。
         区间关系写在 steps 和 answer 里，那才是给人读的地方。 */
      results: [
        { name: '全身血量下限', value: rd(v.血量下限_mL), unit: 'mL' },
        { name: '全身血量上限', value: rd(v.血量上限_mL), unit: 'mL' },
        { name: '献血占比下限', value: rd(v.献血占比下限), unit: '%' },
        { name: '献血占比上限', value: rd(v.献血占比上限), unit: '%' },
        { name: '可恢复线占比', value: rd(v.可恢复占比), unit: '%' },
        { name: '症状线占比下限', value: rd(v.症状占比下限), unit: '%' },
        { name: '症状线占比上限', value: rd(v.症状占比上限), unit: '%' },
        { name: '危险线占比下限', value: rd(v.危险占比下限), unit: '%' },
        { name: '危险线占比上限', value: rd(v.危险占比上限), unit: '%' },
        { name: '献血安全余量', value: rd(v.献血安全余量), unit: '个百分点' },
      ],
      answer: `教材 p.69 给了五个毫升数：可恢复 400、有症状 800~1000、危及生命 1200~1500、献血 200~300。`
        + `五个数单看是五句独立的话，串不起来。`
        + `串起来要一个除数——p.68 那句「血量相当于体重的 7%~8%」。`
        + `以 ${P.体重.val} 千克算，全身血 ${f(v.血量下限_mL)}~${f(v.血量上限_mL)} 毫升。`
        + `换算成占比，五个数就排成了一条线：`
        + `献血 ${f(v.献血占比下限)}~${f(v.献血占比上限)}% < 可恢复 ${f(v.可恢复占比)}% `
        + `< 有症状 ${f(v.症状占比下限)}~${f(v.症状占比上限)}% < 危及生命 ${f(v.危险占比下限)}~${f(v.危险占比上限)}%。`
        + `献血的量落在可恢复线以下，余量 ${f(v.献血安全余量)} 个百分点——`
        + `这就是「不影响健康」的量化说法，不是一句专家意见。`
        + `这个结论还不依赖体重：献血上限 300 毫升始终低于可恢复线 400 毫升，`
        + `两条线除以同一个血量，大小关系不变——所以不管胖瘦，献血都不会越过可恢复线。`
        + `体重只改变余量的大小（轻的人余量的百分点更大，因为分子恒为 100 毫升），不改变方向。`
        + `注意为什么身体受得了 400 毫升：血浆成分和血细胞能在短时间内补回来，`
        + `失的是量不是「造血的机器」；一旦超过 800 毫升，循环血量不足，`
        + `血压撑不住，脑供血不够，才会头晕、心跳加快。`,
    };
  },
  verify: r => r.env.献血安全余量 > 0,
  verifyExpected: '献血占比上限低于可恢复线占比，安全余量为正',
  verifyNote: '教材 p.69 直接给了结论「献血 200~300 毫升不会影响健康」。'
    + '模型若算出安全余量为负，说明参数或方程错了，不是教材错了',
};

/* ══════════════════════════════════════════════════════════
   q:vital-capacity —— 用气球测肺活量，教材那个公式怎么读
   ══════════════════════════════════════════════════════════ */

const CHAIN_VITAL_CAPACITY = {
  id: 'q:vital-capacity',
  model: VITAL_CAPACITY,
  partIds: ['body:肺'],
  triggers: ['肺活量', '气球', '周长'],
  strongTriggers: ['肺活量', '气球'],
  question: '教材说用圆气球测肺活量，量出周长怎么算体积？',
  view(r) {
    const v = r.env;
    const P = VITAL_CAPACITY.parm;
    const rd = x => Math.round(x * 100) / 100;
    /* 现算一组对照，说明三次方的后果：周长差 1 厘米，体积差 5%。
       这不是花絮——它正是「气球法只能算粗测」的原因。 */
    const c0 = P.气球周长.val;
    const v0 = solve(VITAL_CAPACITY, { 气球周长: c0 }).env.体积_mL;
    const v1 = solve(VITAL_CAPACITY, { 气球周长: c0 + 1 }).env.体积_mL;
    const v10 = solve(VITAL_CAPACITY, { 气球周长: c0 * 1.1 }).env.体积_mL;
    return {
      steps: [
        `教材原文（OCR）：体积 = 1/6 × C³ ÷ 3.14²。这段 OCR 是乱的，` +
          `拿球体体积公式对撞才能确认读法：C = 2πr → r = C/(2π) → V = 4/3·π·r³ = C³/(6π²)`,
        `半径 = ${c0} ÷ (2 × ${P.圆周率.val}) = ${rd(v.半径_cm)} 厘米`,
        `体积 = ${c0}³ ÷ (6 × ${P.圆周率.val}²) = ${rd(v.体积_mL)} 毫升`,
        `独立验算：4/3 × ${P.圆周率.val} × ${rd(v.半径_cm)}³ = ${rd(v.球体验算_mL)} 毫升，与教材公式同解（差在 10⁻¹² 量级）`,
        `周长加 1 厘米（${c0}→${c0 + 1}），体积从 ${rd(v0)} 变到 ${rd(v1)} 毫升，多了 ${rd((v1 / v0 - 1) * 100)}%`,
        `周长加 10%（${c0}→${rd(c0 * 1.1)}），体积变到 ${rd(v10)} 毫升，多了 ${rd((v10 / v0 - 1) * 100)}%`,
      ],
      results: [
        { name: '气球半径', value: rd(v.半径_cm), unit: 'cm' },
        { name: '体积（教材公式）', value: rd(v.体积_mL), unit: 'mL' },
        { name: '体积（球体公式验算）', value: rd(v.球体验算_mL), unit: 'mL' },
        { name: '两式之差', value: v.两式之差_mL, unit: 'mL' },
        { name: '体积', value: rd(v.体积_L), unit: 'L' },
        { name: '周长加 1 厘米后的体积', value: rd(v1), unit: 'mL' },
      ],
      answer: `教材 p.47 那个公式印成了「1/6XCV13.14」，是乱码。`
        + `不用猜，拿球体体积公式对一下就知道：周长 C 的球，半径是 C/(2×3.14)，`
        + `体积是 4/3×3.14×半径³，代进去正好等于 C³÷(6×3.14²)。`
        + `所以正确读法是「体积 = 周长³ ÷ 59.16」。模型里两条式子各算一遍，`
        + `差在 10⁻¹² 量级，是浮点误差，说明读法没错。`
        + `以周长 ${c0} 厘米算，半径 ${rd(v.半径_cm)} 厘米，体积 ${rd(v.体积_mL)} 毫升。`
        + `注意这是三次方关系：周长只差 1 厘米，体积就差 ${rd((v1 / v0 - 1) * 100)}%。`
        + `所以气球法只能粗测——量周长时手一松一紧，结果就能差几百毫升。`
        + `还有一件事得说清：教材没给「正常肺活量该是多少」，`
        + `p.47 是技能训练，让你自己测自己算。所以这个模型只能回答「你量出的周长对应多少毫升」，`
        + `回答不了「你的肺活量够不够」。`,
    };
  },
  verify: r => Math.abs(r.env.两式之差_mL) < 1e-6,
  verifyExpected: '教材公式与球体体积公式同解，差值为浮点误差',
  verifyNote: '两条路独立算：一条用教材的 C³/(6×3.14²)，一条先求半径再用 4/3·π·r³。'
    + '同解说明 OCR 那段乱码的正确读法就是 C³÷(6×3.14²)，不是靠人眼猜的',
};

/* ══════════════════════════════════════════════════════════
   q:eye-imaging —— 近视为什么像落在视网膜前面
   ══════════════════════════════════════════════════════════ */

const CHAIN_EYE_IMAGING = {
  id: 'q:eye-imaging',
  model: EYE_IMAGING,
  partIds: ['body:眼', 'body:晶状体', 'body:视网膜', 'body:睫状体'],
  triggers: ['近视', '远视', '晶状体', '视网膜', '成像', '凸透镜', '凹透镜', '视力', '看得清'],
  strongTriggers: ['近视', '远视', '晶状体', '视网膜'],
  question: '教材说晶状体像双凸透镜、曲度过大会让物像落到视网膜前方——能不能算出来？',
  view(r) {
    const v = r.env;
    const P = EYE_IMAGING.parm;
    const rd = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;

    /* 现算四个对照：正视眼看远处、正视眼看 33cm、近视看远处、远视看 33cm。
       这几行是整条链的核心——教材的三句定性话，在这里变成了数。

       「看远处」用 Infinity 而不是「1000 米」：1/Infinity = 0，
       像距精确等于焦距。用 1000 米会差 0.0004 毫米，虽然小，
       但「正好落在视网膜上」这句话就不能说成精确的 0 了。 */
    const normalFar = solve(EYE_IMAGING, { 物距_cm: Infinity });
    const normalNear = solve(EYE_IMAGING, {});                    // 33 cm
    const myopia = solve(EYE_IMAGING, { 焦距偏差_mm: -2, 物距_cm: Infinity });
    const hyper = solve(EYE_IMAGING, { 焦距偏差_mm: 2 });

    return {
      steps: [
        `教材说晶状体「像双凸透镜」——那就归 1/f = 1/u + 1/v 管。`
          + `这一步是把物理公式引进来，不是编生物数据`,
        `物距 u = ${P.物距_cm.val} 厘米（教材 p.81「读写时眼与书本的距离要在 33 厘米左右」）`,
        `眼球轴长 = ${P.眼球轴长_mm.val} 毫米（教材未给，假设值）；`
          + `正视眼放松时焦距 f 就等于轴长，这是「正视」的定义`,
        `正视眼看远处：f = ${P.眼球轴长_mm.val}，像距 v = f = ${rd(normalFar.env.像距_mm)} 毫米，`
          + `偏移 ${rd(normalFar.env.像距偏移_mm)} 毫米 → 像正好落在视网膜上`,
        `正视眼看 33 厘米：要让像仍落在视网膜上，焦距得从 ${P.眼球轴长_mm.val} 调到 `
          + `${rd(normalNear.env.看清所需焦距_mm)} 毫米（差 ${rd(normalNear.env.焦距差_mm)} 毫米）`
          + `——这就是「睫状体调节晶状体曲度」的量化说法`,
        `近视眼（焦距偏短 2 毫米，f = ${rd(myopia.env.实际焦距_mm)}）看远处：`
          + `像距 ${rd(myopia.env.像距_mm)} 毫米 < 轴长 ${P.眼球轴长_mm.val} 毫米，`
          + `偏移 ${rd(myopia.env.像距偏移_mm)} 毫米 → 像落在视网膜前方，看不清`,
        `同一个近视眼能看清多近：${rd(myopia.env.近点_cm, 1)} 厘米`
          + `（把 u 解出来使 v = 轴长）——这是近点，教材没说`,
        `远视眼（焦距偏长 2 毫米，f = ${rd(hyper.env.实际焦距_mm)}）看 33 厘米：`
          + `像距 ${rd(hyper.env.像距_mm)} 毫米 > 轴长，偏移 +${rd(hyper.env.像距偏移_mm)} 毫米 `
          + `→ 像落在视网膜后方，要戴凸透镜把光先会聚一下`,
      ],
      /* results 一律放有限数。近点在正视眼时是 Infinity，这里不列，
         改在 answer 里说「正视眼没有这个限制」。 */
      results: [
        { name: '眼球轴长', value: P.眼球轴长_mm.val, unit: 'mm' },
        { name: '看 33 厘米所需焦距', value: rd(normalNear.env.看清所需焦距_mm), unit: 'mm' },
        { name: '看 33 厘米时的像距', value: rd(normalNear.env.像距_mm), unit: 'mm' },
        { name: '正视眼看远处像距偏移', value: rd(normalFar.env.像距偏移_mm), unit: 'mm' },
        { name: '近视眼（f=22）看远处像距偏移', value: rd(myopia.env.像距偏移_mm), unit: 'mm' },
        { name: '近视眼（f=22）近点', value: rd(myopia.env.近点_cm, 1), unit: 'cm' },
        { name: '远视眼（f=26）看 33 厘米像距偏移', value: rd(hyper.env.像距偏移_mm), unit: 'mm' },
      ],
      answer: `教材 p.78~80 说的三句话——晶状体「像双凸透镜」、「曲度过大且不易恢复原大小」、`
        + `「物像就会落到视网膜的前方」——各自都对，但中间少了一环：`
        + `曲度大和像落在前面之间，是怎么连起来的？`
        + `连起来靠的就是凸透镜成像公式 1/f = 1/u + 1/v。`
        + `晶状体曲度变大 = 更凸 = 焦距 f 变小；物距 u 不变时 f 变小，像距 v 就跟着变小；`
        + `v 小于眼球轴长，像就落在视网膜前面了。这不是一句结论，是一条能算的链。`
        + `用 ${P.物距_cm.val} 厘米（教材给的读写距离）和 ${P.眼球轴长_mm.val} 毫米轴长算：`
        + `正视眼看远处，f = 轴长，像正好落在视网膜上，偏移 0；`
        + `看 33 厘米时要让像还在视网膜上，焦距得缩到 ${rd(normalNear.env.看清所需焦距_mm)} 毫米`
        + `——眼睛看近处要「使劲」，说的就是这 ${rd(normalNear.env.焦距差_mm)} 毫米。`
        + `近视眼看远处，像距 ${rd(myopia.env.像距_mm)} 毫米比轴长短 ${rd(Math.abs(myopia.env.像距偏移_mm))} 毫米，`
        + `所以糊。它还能看清多近？${rd(myopia.env.近点_cm, 1)} 厘米——这个数教材没有，是从公式里解出来的。`
        + `为什么近视镜是凹透镜：凹透镜对光有发散作用，让进入眼睛的光先散开，`
        + `相当于把物距拉远，像距就被推回视网膜上。远视反过来，用凸透镜先会聚。`
        + `最后提醒一句：教材 p.85 判断题「产生视觉的部位是视网膜」是错的。`
        + `视网膜只负责感光并把信息传出去，视觉在大脑的特定区域形成。`,
    };
  },
  verify: r => Math.abs(solve(EYE_IMAGING, { 物距_cm: Infinity }).env.像距偏移_mm) < 1e-9,
  verifyExpected: '正视眼看远处时像距等于眼球轴长（偏移约 0）',
  verifyNote: '这是「正视眼」的定义本身：放松时 f = 轴长，物距无穷远时 v = f。'
    + '模型若算不出 0，说明焦距、物距、像距三者的单位或公式错了',
};

/* ══════════════════════════════════════════════════════════
   q:reaction-time —— 尺子上的刻度怎么变成毫秒
   ══════════════════════════════════════════════════════════ */

const CHAIN_REACTION = {
  id: 'q:reaction-time',
  model: REACTION_TIME,
  partIds: ['body:反射弧', 'body:眼', 'body:骨骼肌', 'body:效应器'],
  triggers: ['反应速度', '反应时间', '尺子', '刻度', '夹住', '测定', '反射', '练习'],
  strongTriggers: ['反应速度', '反应时间', '尺子', '刻度'],
  question: '教材 p.94 说「刻度值的大小就可以反映您的反应速度」——一个刻度到底对应多少时间？',
  view(r) {
    const v = r.env;
    const rd = (x, n = 1) => Math.round(x * 10 ** n) / 10 ** n;
    const at = h => solve(REACTION_TIME, { 刻度读数_cm: h });

    /* 教材那道思考题「怎样读取刻度值」，模型给了量化答案：
       两指间距 1 厘米，读上沿还是下沿差 1 厘米；
       在 20 厘米处这 1 厘米值约 5 毫秒。 */
    const slow = at(25), fast = at(20);
    const gain = slow.env.反应时间_ms - fast.env.反应时间_ms;

    const table = [5, 10, 15, 20, 25, 30].map(h => {
      const x = at(h);
      return `${h} 厘米 → ${rd(x.env.反应时间_ms)} 毫秒`;
    });

    return {
      steps: [
        `教材 p.94 的方法：同学捏尺子刻度大的一端，你两指对准 0 刻度、间距 1 厘米，`
          + `他一松手你就夹，记下夹住处的刻度`,
        `教材只说到「刻度值的大小就可以反映您的反应速度」，`
          + `没说一个刻度是多少时间——这个缺口用自由落体补`,
        `尺子从静止松手，落下 h 用掉的时间 t 就是你的反应时间，而 h = ½gt²`,
        `反过来解：t = √(2h/g)，g 取 980 厘米/秒²（物理常数，教材未给）`,
        `代入 ${REACTION_TIME.parm.刻度读数_cm.val} 厘米：`
          + `t = √(2×${REACTION_TIME.parm.刻度读数_cm.val}/980) = ${rd(v.反应时间_s, 3)} 秒 `
          + `= ${rd(v.反应时间_ms)} 毫秒`,
        `对照表（每一档都是同一个公式算的，不是查表）：${table.join('；')}`,
        `教材思考题「怎样读取刻度值」为什么重要：两指间距 `
          + `${REACTION_TIME.parm.两指间距_cm.val} 厘米，读上沿还是下沿差 1 厘米；`
          + `在 20 厘米处 1 厘米值 ${rd(v.每厘米毫秒_ms, 2)} 毫秒。`
          + `人跟人的反应差距也就几十毫秒，读数习惯不统一，比较结果就被搅浑了`,
        `教材思考题「反应速度会不会随练习提高」能算出提高多少：`
          + `读数从 25 厘米降到 20 厘米，就是反应从 ${rd(slow.env.反应时间_ms)} 毫秒`
          + `提到 ${rd(fast.env.反应时间_ms)} 毫秒，快了 ${rd(gain)} 毫秒`,
        `夹住那一刻尺子已经跑到 ${rd(v.夹住时尺速_cm_s, 0)} 厘米/秒——`
          + `这就是为什么慢一点就夹不住：手指合拢本身也要时间`,
        `教材最后问「接尺子的活动是否属于反射」——属于。`
          + `但它不是生来就有的简单反射，是练出来的复杂反射`,
      ],
      results: [
        { name: '刻度读数', value: REACTION_TIME.parm.刻度读数_cm.val, unit: 'cm' },
        { name: '对应反应时间', value: rd(v.反应时间_ms), unit: 'ms' },
        { name: '每 1 厘米读数差对应', value: rd(v.每厘米毫秒_ms, 2), unit: 'ms' },
        { name: '两指间距造成的读数误差', value: rd(v.读数误差_ms, 2), unit: 'ms' },
        { name: '夹住时尺子速度', value: rd(v.夹住时尺速_cm_s, 0), unit: 'cm/s' },
        { name: '读数 25→20 厘米快了多少', value: rd(gain), unit: 'ms' },
      ],
      answer: `教材 p.94 把实验方法写得很细，但停在「刻度值的大小就可以反映您的反应速度」这句话上——`
        + `「反映」两个字背后是一条公式，教材没给。`
        + `补上这条公式，靠的是自由落体：尺子从静止松手，落下 h 用掉的时间就是你的反应时间，`
        + `h = ½gt²，反过来 t = √(2h/g)。`
        + `所以刻度不是「越大越慢」这种模糊说法，是能换算的：`
        + `${table.join('，')}。`
        + `读 20 厘米就是 202 毫秒——这个数和生理学上视觉反应时间的常见值对得上，`
        + `说明公式没选错。`
        + `这样教材那两道思考题就有了答案。`
        + `第一道问「怎样读取刻度值」「每次读法要一样吗」：`
        + `两指间距 1 厘米，夹住的位置在这 1 厘米里不确定，读上沿和下沿差 1 厘米；`
        + `在 20 厘米处这 1 厘米值 ${rd(v.每厘米毫秒_ms, 2)} 毫秒。`
        + `人跟人的反应差距常常也就二三十毫秒，读数习惯不统一，`
        + `测出来的差别可能全是读数造成的，跟反应快慢无关——所以必须统一。`
        + `第二道问「反应速度会不会随练习提高」：会，而且能算出提高多少。`
        + `读数从 25 厘米降到 20 厘米，就是 ${rd(slow.env.反应时间_ms)} 毫秒提到 `
        + `${rd(fast.env.反应时间_ms)} 毫秒，快了 ${rd(gain)} 毫秒。`
        + `「提高」不再是个形容词。`
        + `最后教材问「接尺子的活动是否属于反射」——属于，`
        + `反射弧该走的五部分一个不少：眼看到松手（感受器）→ 传入神经 → 神经中枢 → `
        + `传出神经 → 手指肌肉收缩（效应器）。`
        + `但它不是生来就有的简单反射，是练出来的复杂反射——这也正好解释了`
        + `为什么练习次数多了读数会变小。`,
    };
  },
  /* 反代回去验：把算出的 t 塞回 h = ½gt²，看能不能还原刻度读数。
     这个检验能抓三类错：单位错（cm 当 m）、漏掉 ½、平方开方搞反。 */
  verify: r => {
    const h = REACTION_TIME.parm.刻度读数_cm.val;
    const back = 0.5 * REACTION_TIME.parm.重力加速度.val * r.env.反应时间_s ** 2;
    return Math.abs(back - h) < 1e-9;
  },
  verifyExpected: '把算出的 t 代回 h = ½gt² 能还原刻度读数',
  verifyNote: '反代检验抓的是公式本身：单位错（厘米当米）、漏掉 ½、平方开方搞反，'
    + '这三种错都会让反代还原不出原来的刻度。'
    + '另有一个旁证：20 厘米算出 202 毫秒，落在视觉反应时间的常见范围内，'
    + '但这个范围是生理常识、教材没给，所以只当旁证，不当判据。',
};

export const CHAINS = [CHAIN_URINE, CHAIN_URINE_COMP, CHAIN_CIRCULATION,
  CHAIN_BLOOD_VOLUME, CHAIN_VITAL_CAPACITY, CHAIN_EYE_IMAGING, CHAIN_REACTION,
  CHAIN_GUT_AREA, CHAIN_GUT_FLUID];

export function getChain(id) {
  return CHAINS.find(x => x.id === id) || null;
}

/**
 * 跑一条链。
 * 返回形状跟老 quant.mjs 的 runChain 一致，understand.mjs 那边不用改。
 */
export function runChain(id, q) {
  const c = getChain(id);
  if (!c) return null;
  const r = solve(c.model);
  const view = c.view(r, q);
  const verified = c.verify ? c.verify(r, q) : null;
  const modelGap = Array.isArray(c.model.gap) ? c.model.gap : (c.model.gap ? [c.model.gap] : []);
  const gap = c.gap || (modelGap.length ? modelGap.join('；') : null);
  return {
    id: c.id,
    model: c.model.id,
    question: c.question,
    steps: view.steps,
    results: view.results,
    answer: view.answer,
    verified,
    verifyNote: c.verifyNote,
    verifyExpected: c.verifyExpected,
    gap,
    env: r.env,
    extra: view.extra,
  };
}

/** 全跑一遍，报告哪些链验上了、哪些有缺口 */
export function audit() {
  return CHAINS.map(c => {
    const r = runChain(c.id);
    return { id: c.id, model: c.model.id, ok: r.verified, gap: r.gap || null, note: r.verifyNote };
  });
}

/** 覆盖范围自述——老实说清楚只管哪几块 */
export const COVERAGE = {
  computable: [
    { system: '泌尿', chains: ['q:urine-conc', 'q:urine-comp'], why: '教材给了原尿 180 L、尿液 1.5 L，还给了血浆/肾小囊/尿液三行成分表' },
    { system: '循环', chains: ['q:circulation', 'q:blood-volume'],
      why: '教材给了哈维实验的 56.8 克和 72 次/分，还有体重 7~8%；'
        + 'p.69 又给了失血 400/800~1000/1200~1500、献血 200~300 五个绝对量，'
        + '配上 7~8% 就能全部折成占比；BioGears 给了现代对照值' },
    { system: '消化', chains: ['q:gut-area', 'q:gut-fluid'], why: '教材给了小肠长度和「半个篮球场」，还给了各消化液量' },
    { system: '呼吸', chains: ['q:vital-capacity'],
      why: 'p.47 是技能训练，教材没给「正常肺活量是多少」，'
        + '但给了方法和气球这个可测对象——能算的是「量出的周长对应多少体积」，'
        + '不能算的是「你该是多少」。这两件事分开登记，别混成一句「肺活量不可算」' },
    { system: '神经', chains: ['q:reaction-time'],
      why: '教材 p.94 给了完整实验方法（两指间距 1 厘米、读刻度），'
        + '只差「刻度→时间」这一步；补上自由落体 h = ½gt² 就能把刻度换成毫秒，'
        + '连教材那两道思考题（读法为什么要统一、练习能提高多少）也一并答了' },
    { system: '眼', chains: ['q:eye-imaging'],
      why: '教材给了读写距离 33 厘米，又说晶状体「像双凸透镜」——'
        + '有物距、有透镜，成像就归 1/f = 1/u + 1/v 管，'
        + '「曲度过大 → 像落视网膜前」这句定性话因此能算出毫米数' },
  ],
  notComputable: [
    { system: '循环', what: '各种血管的壁厚具体数值', why: '教材只描述「厚/薄」，没给毫米数；只能比序，不能算比值' },
    { system: '呼吸', what: '肺泡总面积的具体放大倍数', why: '教材本章未给肺泡数和总面积（另版本有，本册无）' },
    { system: '呼吸', what: '呼出气体里氧气和二氧化碳的具体含量', why: 'p.44 那张气体成分表 OCR 丢失，只剩表头，数值一个都没有；不能凭记忆填' },
    { system: '呼吸', what: '正常肺活量应该是多少毫升', why: 'p.47 是技能训练，让学生自己测自己算，教材没给标准值。q:vital-capacity 能算「周长对应多少体积」，算不出「你该是多少」' },
    { system: '消化', what: '消化道各段实际吸收量', why: '教材只定性说「小肠是主要场所」，无分段数据' },
    { system: '泌尿', what: '肾小管各段分别吸收多少', why: '教材未分段给数据' },
    { system: '眼', what: '眼球轴长的标准值', why: '教材本章未给；模型里 24 毫米是假设值，绝对毫米数都依赖它' },
    { system: '眼', what: '晶状体曲度偏多少算近视、近视多少度', why: '教材只定性说「曲度过大且不易恢复原大小」，没给度数体系；D = 100/f 那套是验光学，教材没有' },
    { system: '眼', what: '睫状体把焦距调多少算正常范围', why: '教材只说「睫状体调节晶状体曲度」，没给可调范围' },
    { system: '神经', what: '神经冲动传导速度', why: '教材本章只说「神经冲动沿神经传导」，未给速度' },
    { system: '神经', what: '反射弧各环节各自的耗时', why: '教材 p.93 只说「传向大脑的路径较长，在大脑作出判断之前手指已经缩回」，没有毫秒数。q:reaction-time 测的是整条链的总耗时，拆不到单环节' },
    { system: '神经', what: '正常反应速度应该是多少毫秒', why: 'p.94 是技能训练，让学生自己测自己比，教材没给标准值；模型算的是「你的刻度对应多少毫秒」，不是「你该是多少毫秒」' },
    { system: '内分泌', what: '各种激素在血液中的正常浓度', why: 'p.99 只说「每 100 毫升血液中只有几微克激素」，没给各激素的具体值' },
    { system: '运动', what: '单块骨骼肌的收缩力', why: '八上第二章只说骨骼肌受刺激收缩牵动骨，未给力的数值' },
    { system: '生殖', what: '胎儿各发育阶段的具体尺寸', why: '七下第一章只给「8 周左右发育成胎儿」和孕妇增重 14 千克，没有逐月数据' },
  ],
};
