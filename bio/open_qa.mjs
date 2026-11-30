/**
 * bio/open_qa.mjs —— 开放性问题问答器（跨章聚合入口）
 *
 * 封闭题有选项兜底：把四个选项逐个判对错，挑出唯一符合的那项就行。
 * 开放题没有选项，必须真的在义原图上走路径，把知识组织成一段话。
 *
 * 五类问题各对应一种走法（全部是通用机制，不做「一题一模板」）：
 *   why     因果解释 —— 从结构特征找到它服务的功能，再找到功能对应的生理需求（各章 WHY 表）
 *   compare 比较     —— 取同类实体的同名字段做差集（实体图里各张表天然可比）
 *   infer   推断     —— 找依赖被改变结构的那个功能，看哪一环断（各章 FAIL 表）
 *   scene   情境     —— 课本没直接讲的生活情境，用义原推出（各章 SCENE 表，标注为推断）
 *   calc    定量     —— 走数学层（bioCalc / bloodVolume / vitalCapacity）
 *
 * 聚合方式：每章义原层自带 WHY / FAIL / SCENE 三张表，这里只做合并与路由，
 * 不在本文件里写任何章节专有的知识。新增一章只需在该章义原层补三张表 + 注册实体。
 */

import { reason, lawOf, LAWS } from './causal.mjs';

import {
  BLOOD_CELLS, VESSELS, HEART_LINKS, CIRCULATION,
  PLASMA, HEART, VALVE, VESSEL_NOTE, BLOOD_VOLUME, COMPONENT, ABO,
  WHY as WHY_BLOOD, FAIL as FAIL_BLOOD, SCENE as SCENE_BLOOD,
  bloodVolume, toNum,
} from './blood.mjs';

import {
  AIRWAY_MAP, ALVEOLUS, LUNG, DIAPHRAGM, GAS_EXCHANGE, VITAL_CAPACITY,
  WHY as WHY_RESP, FAIL as FAIL_RESP, SCENE as SCENE_RESP,
  vitalCapacity,
} from './respiration.mjs';

import {
  NUTRIENTS, DIGEST_MAP, ABSORB, RATIONAL, FOOD_SAFETY,
  WHY as WHY_NUTR, FAIL as FAIL_NUTR, SCENE as SCENE_NUTR,
} from './nutrition.mjs';

import {
  REPRO_SYS, REPRO_PROCESS, PUBERTY, EVOLVE, CLOSEST_APE,
  WHY as WHY_HUMAN, FAIL as FAIL_HUMAN, SCENE as SCENE_HUMAN,
} from './human_origin.mjs';

import {
  STRUCTURES, CELL_COMPARE,
  WHY as WHY_CELLS, FAIL as FAIL_CELLS, SCENE as SCENE_CELLS,
} from './cells.mjs';

import {
  PLANT_GROUPS, SEED, SEED_DIFF,
  WHY as WHY_PLANTS, FAIL as FAIL_PLANTS, SCENE as SCENE_PLANTS,
} from './plants.mjs';

import {
  PHOTOSYN, RESP, CARBON_BALANCE,
  WHY as WHY_PHOTO, FAIL as FAIL_PHOTO, SCENE as SCENE_PHOTO,
} from './photosyn.mjs';

import {
  ROOT_TIP, GERM_ENV, GERM_SELF, BUD_MAP, MINERAL, SOILLESS,
  WHY as WHY_GROW, FAIL as FAIL_GROW, SCENE as SCENE_GROW,
} from './growth.mjs';

import {
  WATER_ABSORB, VESSEL, LEAF, STOMA, TRANS,
  WHY as WHY_TRANS, FAIL as FAIL_TRANS, SCENE as SCENE_TRANS,
} from './transport.mjs';

import {
  ECOSYSTEM, FOOD_CHAIN, BIO_ACCUM, AUTO_REG, BIO_RELATION,
  WHY as WHY_ECO, FAIL as FAIL_ECO, SCENE as SCENE_ECO,
} from './ecology.mjs';

import {
  VEGETATION, VEG_TYPES, FOREST, VEG_PROBLEM,
  WHY as WHY_VEG, FAIL as FAIL_VEG, SCENE as SCENE_VEG,
} from './vegetation.mjs';

import {
  TISSUES, LEVELS, UNICELLULAR,
  WHY as WHY_LEVELS, FAIL as FAIL_LEVELS, SCENE as SCENE_LEVELS,
} from './levels.mjs';

import {
  WHY as WHY_JUDGE, FAIL as FAIL_JUDGE, SCENE as SCENE_JUDGE,
} from './judge.mjs';

import {
  URINARY_SYSTEM, NEPHRON, COMPOSITION, SWEAT_GLAND, WASTE_ROUTES, EXCRETION_BOUNDARY,
  WHY as WHY_EXC, FAIL as FAIL_EXC, SCENE as SCENE_EXC,
} from './excretion.mjs';

import {
  EYEBALL_WALL, EYEBALL_CONTENT, EAR, BRAIN, SPINAL_CORD, NEURON, REFLEX_ARC,
  GLAND_KINDS, ENDOCRINE_GLANDS, HORMONES, REFLEX_KINDS, VISION_PATH, HEARING_PATH,
  WHY as WHY_REG, FAIL as FAIL_REG, SCENE as SCENE_REG,
} from './regulation.mjs';

import {
  POPULATION_WORLD, POPULATION_CHINA, POPULATION_POLICY, HUMAN_IMPACT, ALGAE_BLOOM,
  INVASION, ACID_RAIN, ACID_RAIN_EXPERIMENT, WATER_POLLUTION, GREENHOUSE,
  RESTORE_LAND, GARBAGE_SORT, GREEN_CHOICE, ECO_PLAN,
  WHY as WHY_IMP, FAIL as FAIL_IMP, SCENE as SCENE_IMP,
} from './human_impact.mjs';

/* ══════════════════════════════════════════════════════════════════
   一、三张表跨章合并
   ══════════════════════════════════════════════════════════════════ */

const ALL_WHY = [
  ...WHY_BLOOD, ...WHY_RESP, ...WHY_NUTR, ...WHY_HUMAN,
  ...WHY_CELLS, ...WHY_PLANTS, ...WHY_PHOTO, ...WHY_GROW,
  ...WHY_TRANS, ...WHY_ECO, ...WHY_VEG, ...WHY_LEVELS, ...WHY_JUDGE,
  ...WHY_EXC,
  ...WHY_REG,
  ...WHY_IMP,
];
const ALL_FAIL = [
  ...FAIL_BLOOD, ...FAIL_RESP, ...FAIL_NUTR, ...FAIL_HUMAN,
  ...FAIL_CELLS, ...FAIL_PLANTS, ...FAIL_PHOTO, ...FAIL_GROW,
  ...FAIL_TRANS, ...FAIL_ECO, ...FAIL_VEG, ...FAIL_LEVELS, ...FAIL_JUDGE,
  ...FAIL_EXC,
  ...FAIL_REG,
  ...FAIL_IMP,
];
const ALL_SCENE = [
  ...SCENE_BLOOD, ...SCENE_RESP, ...SCENE_NUTR, ...SCENE_HUMAN,
  ...SCENE_CELLS, ...SCENE_PLANTS, ...SCENE_PHOTO, ...SCENE_GROW,
  ...SCENE_TRANS, ...SCENE_ECO, ...SCENE_VEG, ...SCENE_LEVELS, ...SCENE_JUDGE,
  ...SCENE_EXC,
  ...SCENE_REG,
  ...SCENE_IMP,
];

/* ══════════════════════════════════════════════════════════════════
   二、实体图：把各章义原层的表摊平成「实体 → 属性」
   ══════════════════════════════════════════════════════════════════ */

const G = new Map();
const put = (name, obj) => G.set(name, { ...(G.get(name) || {}), ...obj });

/* 血液与循环 */
BLOOD_CELLS.forEach(c => put(c.name, c));
VESSELS.forEach(v => put(v.name, v));
HEART_LINKS.forEach(l => put(l.chamber, l));
put('血浆', PLASMA);
put('心脏', HEART);
put('瓣膜', VALVE);

/* 呼吸系统 */
AIRWAY_MAP.forEach(o => put(o.organ, { structure: o.structure, func: o.func, treat: o.treat, note: o.note }));
put('肺泡', ALVEOLUS);
put('肺', LUNG);
put('膈肌', DIAPHRAGM);

/* 消化系统 */
DIGEST_MAP.forEach(o => put(o.organ, {
  juice: o.juice, gland: o.gland, enzyme: o.enzyme, digests: o.digests, note: o.note,
}));

/* 感觉器官与神经系统 */
EYEBALL_WALL.layers.forEach(x => put(x.name, { layer: '眼球壁', trait: x.trait, func: x.func }));
EYEBALL_CONTENT.parts.forEach(x => put(x.name, { layer: '内容物', trait: x.trait, func: x.func }));
EAR.parts.forEach(seg => seg.items.forEach(i => put(i.name, { segment: seg.name, func: i.func })));
BRAIN.parts.forEach(x => put(x.name, { structure: x.structure, func: x.func }));
put('脊髓', { func: SPINAL_CORD.func });
put('神经元', { def: NEURON.def, parts: NEURON.parts.join('、'), note: NEURON.keyPoint });
REFLEX_ARC.parts.forEach(x => put(x.name, { step: `第${x.step}段`, func: x.func, example: x.example }));
put('反射弧', { parts: REFLEX_ARC.parts.map(x => x.name).join(' → '), note: REFLEX_ARC.keyPoint });
put('反射', { kinds: '简单反射 / 复杂反射 / 人类特有', note: '通过神经系统对外界或内部刺激作出的有规律的反应' });

/* 内分泌系统 */
ENDOCRINE_GLANDS.forEach(g => put(g.name, { kind: '内分泌腺', secretes: g.secretes, note: g.note }));
HORMONES.forEach(h => put(h.name, { from: h.from, func: h.func,
  lack: h.tooLittle ? (h.tooLittle.disease || h.tooLittle.symptom || '') : '',
  excess: h.tooMuch ? (h.tooMuch.disease || h.tooMuch.symptom || '') : '' }));
put('内分泌腺', { trait: GLAND_KINDS.endocrine.trait, how: GLAND_KINDS.endocrine.how,
  members: GLAND_KINDS.endocrine.examples.join('、') });
put('外分泌腺', { trait: GLAND_KINDS.exocrine.trait, how: GLAND_KINDS.exocrine.how,
  members: GLAND_KINDS.exocrine.examples.join('、'), note: GLAND_KINDS.exocrine.keyPoint });

/* 人类活动对生物圈的影响（第四单元第七章） */
put('人口', { world: POPULATION_WORLD.points.map(p => `${p.year} ${p.value}`).join(' / '),
  china: POPULATION_CHINA.points.filter(p => p.value).map(p => `${p.year} ${p.value}`).join(' / '),
  note: POPULATION_POLICY.status });
put('计划生育', { goal: POPULATION_POLICY.goal, why: POPULATION_POLICY.why });
HUMAN_IMPACT.destroy.forEach(x => put(x.name, { impact: '破坏环境', detail: x.detail }));
HUMAN_IMPACT.improve.forEach(x => put(x.name, { impact: '改善环境', detail: x.detail }));
put('人类活动', { note: HUMAN_IMPACT.keyPoint,
  destroy: HUMAN_IMPACT.destroy.map(x => x.name).join('、'),
  improve: HUMAN_IMPACT.improve.map(x => x.name).join('、') });
put('水华', { phenomenon: ALGAE_BLOOM.phenomenon, cause: ALGAE_BLOOM.cause,
  mechanism: ALGAE_BLOOM.mechanism, measure: ALGAE_BLOOM.measure });
put('生物入侵', { def: INVASION.def, conditions: INVASION.conditions.join('；'),
  trait: INVASION.trait, measure: INVASION.measure.join('；'),
  cases: INVASION.cases.map(c => c.name).join('、') });
INVASION.cases.forEach(c => put(c.name, { origin: c.origin, why: c.why, result: c.result, lesson: c.lesson }));
put('酸雨', { def: ACID_RAIN.def, ph: ACID_RAIN.ph, cause: ACID_RAIN.cause,
  harms: ACID_RAIN.harms, measure: ACID_RAIN.measure });
put('正常雨水', { ph: ACID_RAIN.ph.normal, note: '溶入二氧化碳生成碳酸，天生偏酸，所以 pH 不到 7' });
put('pH', { range: ACID_RAIN.ph.range, neutral: ACID_RAIN.ph.neutral,
  acid: ACID_RAIN.ph.acid, acidRain: ACID_RAIN.ph.threshold });
put('模拟酸雨实验', { material: ACID_RAIN_EXPERIMENT.material,
  indicator: ACID_RAIN_EXPERIMENT.indicator, controls: ACID_RAIN_EXPERIMENT.controls,
  difference: ACID_RAIN_EXPERIMENT.difference });
put('水污染', { harms: WATER_POLLUTION.harms, data: WATER_POLLUTION.data,
  law: WATER_POLLUTION.law, principle: WATER_POLLUTION.principle, chain: WATER_POLLUTION.chain });
put('温室效应', { mechanism: GREENHOUSE.mechanism, positive: GREENHOUSE.positive,
  enhance: GREENHOUSE.enhanceCause, consequences: GREENHOUSE.consequences,
  measure: GREENHOUSE.measure, debate: GREENHOUSE.debate });
put('二氧化碳', { note: '能截留和吸收地表放散出的热量，起温室玻璃的作用' });
put('退耕还林还草', { problems: RESTORE_LAND.problems.join('、'), cause: RESTORE_LAND.cause,
  data: RESTORE_LAND.data, principle: RESTORE_LAND.principle, def: RESTORE_LAND.def });
put('坡耕地', { note: RESTORE_LAND.data });
put('垃圾分类', { practice: GARBAGE_SORT.practice, benefit: GARBAGE_SORT.benefit });
put('绿色消费', { items: GREEN_CHOICE.items.map(i => `${i.name}${i.green ? '（推荐）' : '（不推荐）'}`).join('、') });
put('保护生态环境计划', { steps: ECO_PLAN.steps, safety: ECO_PLAN.safety });

/* 营养物质 */
for (const k of Object.keys(NUTRIENTS)) {
  const n = NUTRIENTS[k];
  put(n.name, { role: n.role, detail: n.detail, lack: n.lack, food: n.food });
}

/* 生殖系统 */
if (REPRO_SYS) {
  for (const k of Object.keys(REPRO_SYS)) {
    const v = REPRO_SYS[k];
    if (v && typeof v === 'object' && v.name) put(v.name, v);
  }
}

/* 光合作用 / 呼吸作用 对照 */
put('光合作用', { raw: PHOTOSYN.raw.join('、'), cond: PHOTOSYN.cond, site: PHOTOSYN.site,
  product: PHOTOSYN.product.join('、'), role: PHOTOSYN.essence, note: PHOTOSYN.where });
put('呼吸作用', { raw: RESP.raw.join('、'), site: RESP.site, product: RESP.product.join('、'),
  role: RESP.essence, note: RESP.where });

/* 细胞结构 */
STRUCTURES.forEach(x => { if (x.name && x.attrs) put(x.name, { def: x.def, ...x.attrs }); });

/* 植物类群 */
PLANT_GROUPS.forEach(g => put(g.name, { members: g.members.slice(0, 6).join('、') + '等', ...g.attrs }));

/* 根尖四区 */
ROOT_TIP.forEach(z => put(z.name, { pos: z.pos, cell: z.cell, shape: z.shape, func: z.func }));

/* 叶片与气孔 */
put('叶片', { structure: LEAF.structure || LEAF.compose || '', func: '光合作用的主要部位' });
put('气孔', STOMA);
put('导管', VESSEL);

/* 组织 */
['动物', '植物'].forEach(k => {
  (TISSUES[k] || []).forEach(t => put(t.name, {
    structure: `由${t.comp}构成`, func: (t.func || []).join('、'),
    note: (t.eg || []).join('、') || t.note || '',
  }));
});

/** 字段中文标签 */
const LABEL = {
  dir: '血流方向', wall: '管壁', elastic: '弹性', lumen: '管径', speed: '血流速度',
  depth: '分布', valve: '瓣膜', func: '功能', count: '数量', shape: '形态',
  size: '大小', nucleus: '细胞核', life: '寿命', color: '颜色',
  vessel: '相连血管', to: '输送到', chamber: '心腔',
  structure: '结构', treat: '对空气的处理', juice: '消化液', gland: '腺体',
  enzyme: '酶', digests: '消化作用', role: '作用', detail: '说明',
  lack: '缺乏时', food: '食物来源', note: '要点',
};

/** 比较时优先看的字段，按「结构 → 功能」顺序 */
const CMP_ORDER = ['dir', 'vessel', 'to', 'structure', 'wall', 'elastic', 'lumen', 'speed', 'valve',
  'juice', 'gland', 'enzyme', 'digests', 'treat',
  'count', 'size', 'shape', 'nucleus', 'life', 'color',
  'role', 'func', 'food', 'lack'];

/* ══════════════════════════════════════════════════════════════════
   三、比较
   ══════════════════════════════════════════════════════════════════ */

function normEntity(x) {
  return String(x)
    .replace(/^(人体|身体|体内的?)/, '')
    .replace(/(这种|这个|的|里|中|内|是|为)/g, '')
    .replace(/[？?。，,\s]/g, '');
}

function answerCompare(a, b) {
  const A = normEntity(a), B = normEntity(b);
  const na = G.get(A), nb = G.get(B);
  if (!na || !nb) return null;

  const META = new Set(['id', 'name', 'laws', 'src', 'kind', 'en']);
  let rows = [];
  for (const f of CMP_ORDER) {
    if (na[f] == null || nb[f] == null) continue;
    if (na[f] === '—' || nb[f] === '—') continue;
    rows.push({ f, a: na[f], b: nb[f], same: String(na[f]) === String(nb[f]) });
  }
  /* CMP_ORDER 是给「血液/血管」这类字段名固定的表用的。
     遇到字段名是中文的表（如细胞结构的「位置」「存在于」），
     退化为「取两个实体共有的全部字段」，不另写一张映射表。 */
  if (!rows.length) {
    for (const f of Object.keys(na)) {
      if (META.has(f) || nb[f] == null) continue;
      if (typeof na[f] === 'object' || typeof nb[f] === 'object') continue;
      if (na[f] === '—' || nb[f] === '—') continue;
      rows.push({ f, a: na[f], b: nb[f], same: String(na[f]) === String(nb[f]) });
    }
  }
  if (!rows.length) return null;

  const diff = rows.filter(r => !r.same);
  /* 「无」「—」这类空值不算共同点，写出来没有信息量 */
  const same = rows.filter(r => r.same && r.a !== '无' && r.a !== '—' && r.b !== '无' && r.b !== '—');

  const lines = [];
  lines.push(`${A}和${B}的${diff.length ? '区别' : '情况'}：`);
  for (const r of diff) lines.push(`· ${LABEL[r.f] || r.f}——${A}：${r.a}；${B}：${r.b}`);
  if (same.length) lines.push(`共同点：${same.map(r => `${LABEL[r.f] || r.f}都是「${r.a}」`).join('；')}`);

  return { ans: lines.join('\n'), chain: [`从义原层取到 ${A}、${B} 的 ${rows.length} 个可比字段，其中 ${diff.length} 个不同`] };
}

/* ══════════════════════════════════════════════════════════════════
   四、因果
   ══════════════════════════════════════════════════════════════════ */

/* 专名保护：有些词里嵌着别的实体名，但整体是另一个概念。
   「植物人」不是植物，「马拉松」里没有松树。这类词出现时先抹成等长占位符，
   免得被里面的短词命中——第五章的「马拉松→松柏」就是这么串的。 */
const SPECIAL_MASK = [
  ['植物人', 3],   // 不是植物
  ['马拉松', 3],   // 没有松树
  ['花生', 2],     // 不是花
];

function maskSpecial(text) {
  let t = String(text);
  for (const [w, n] of SPECIAL_MASK) {
    if (t.includes(w)) t = t.split(w).join('□'.repeat(n));
  }
  return t;
}

function answerWhy(text) {
  const s = maskSpecial(text);
  /* 匹配分两层：
     ① 实体锚 —— feat[0] 是这条知识讲的「哪个东西」。问题里提到毛细血管，
        就该走毛细血管的条目，不能被同样含「壁」「薄」的心房条目抢走。
     ② 属性覆盖 —— 实体锁定后，再看 feat 里剩下的属性词命中了多少，
        用来在同一实体的多条知识之间区分（毛细血管的壁薄 / 流速慢 / 单行通过）。
     旧的字面覆盖率判定保留为兜底，供 feat[0] 不是实体的条目使用。 */
  /* 「A 里的 B」这种结构，讨论对象通常是 A，B 只是 A 的组成部分：
     「导管里的细胞为什么是死的」问的是导管，不是细胞。
     但如果 B 自己也命中了一条知识，而且比 A 更长更具体
     （「红细胞里的血红蛋白」——血红蛋白是独立对象），就该让 B 当主角。
     判据用「更长的实体词优先」：血红蛋白(4) 压过 红细胞(3)；
     导管(2) 与 细胞(2) 同长，才由所属关系决定。 */
  const anchors = [...new Set(ALL_WHY.map(w => (w.feat || [])[0]).filter(Boolean))]
    .filter(a => s.includes(a));
  const mIn = s.match(/([\u4e00-\u9fa5]{2,6})(?:里|中|内|上|下)的?([\u4e00-\u9fa5]{2,5})/);
  let owner = null;
  if (mIn && anchors.includes(mIn[1])) {
    const ownerLen = mIn[1].length;
    const longer = anchors.filter(a => a.length > ownerLen);
    owner = longer.length ? longer.sort((a, b) => b.length - a.length)[0] : mIn[1];
  }

  /* 锚词互相包含时，短的那个只是长的里面的一段，不能独立当锚：
     「反射弧」里的「反射」、「神经元」里的「神经」、「细胞膜」里的「细胞」。
     这类词一旦被更长的锚词包住，就降成别名档——长的那个才是这句的主角。 */
  const absorbed = a => anchors.some(b => b !== a && b.includes(a));

  const scored = [];
  for (const w of ALL_WHY) {
    const feat = w.feat || [];
    if (!feat.length) continue;

    const anchor = feat[0];
    let tier = 0;                                   // 0 未命中 / 2 别名 / 3 实体
    if (s.includes(anchor)) tier = absorbed(anchor) ? 2 : 3;
    /* 主实体（所属关系里的 A）命中时抬一档，压过被它修饰的组成部分。
       注意 !tier：实体已命中就不能被别名规则降级——这一条漏写曾让
       气孔条目被同名实体条目压过去。 */
    if (owner && anchor === owner) tier = 4;
    else if (!tier && w.aliases && w.aliases.some(a => s.includes(a))) tier = 2;

    const rest = feat.slice(1);
    const n = rest.filter(f => s.includes(f)).length;
    let cover = rest.length ? n / rest.length : 1;
    /* aliases 除了做实体别名，也承担属性同义词的作用：
       问「叶子背面」和 feat 里的「下表皮」是同一件事，命中就该加分。 */
    if (w.aliases && w.aliases.some(a => s.includes(a))) cover += 0.5;

    if (tier) {
      /* 实体命中时属性全不中也不直接否掉：问题常只给实体不给属性。
         但属性覆盖会决定它在同实体条目里的排序。 */
      scored.push({ w, score: tier + cover, tier });
      continue;
    }
    /* 兜底：整句按 feat 覆盖率判，避免 feat[0] 是抽象词的条目永远匹配不上 */
    const all = feat.filter(f => s.includes(f)).length;
    const need = Math.max(2, Math.ceil(feat.length * 0.5));
    if (all >= need) scored.push({ w, score: all / feat.length, tier: 1 });
  }
  if (!scored.length) return null;

  scored.sort((x, y) => y.score - x.score);
  const best = scored[0];
  /* 只在同分或接近时才并列输出；差距大说明是不同知识点，硬拼会答非所问 */
  /* 只有分数几乎相同才算同一知识点的两条说法，差得多就是不同知识点，
     硬拼成一段会答非所问。 */
  const top = scored.filter(x => x.score >= best.score - 0.25).slice(0, 2);

  const outs = top.map(h => {
    if (h.w.laws && h.w.laws.length) {
      const r = reason(h.w);
      if (r) {
        return { ans: r.ans, chain: [...r.chain, `知识条 ${h.w.id || h.w.feat.join('+')}（${h.w.src}）`] };
      }
    }
    return {
      ans: h.w.because,
      chain: [`命中因果条「${(h.w.feat || []).join(' + ')}」（${h.w.src}）· 未结构化，直接取答案文本`],
    };
  });

  return {
    ans: outs.map(o => o.ans).join('\n\n'),
    chain: outs.flatMap(o => o.chain),
  };
}

/* ══════════════════════════════════════════════════════════════════
   五、推断
   ══════════════════════════════════════════════════════════════════ */

function answerInfer(text, full) {
  const hits = ALL_FAIL.filter(f => f.part.some(p => text.includes(p)));
  if (hits.length) {
    const top = hits.slice(0, 2);
    return {
      ans: top.map(h => h.result).join('\n\n'),
      chain: top.map(h => `失效部位「${h.part.join(' / ')}」（${h.src}）`),
    };
  }
  return answerScene(full);
}

/* ══════════════════════════════════════════════════════════════════
   六、情境
   ══════════════════════════════════════════════════════════════════ */

function answerScene(s) {
  const scored = [];
  for (const sc of ALL_SCENE) {
    const n = sc.key.filter(k => s.includes(k)).length;
    if (n > 0) scored.push({ sc, n });
  }
  if (!scored.length) return null;
  scored.sort((x, y) => y.n - x.n);
  const top = scored.slice(0, 2);
  const lines = top.map(h => h.sc.chain);
  const notes = top.map(h => h.sc.note).filter(Boolean);
  const out = [...lines];
  if (notes.length) out.push(notes.join('\n'));
  return {
    ans: out.join('\n\n'),
    chain: top.map(h => `命中情境「${h.sc.key.join(' / ')}」（${h.sc.src}；依据：${h.sc.basis || '义原层'}）`),
  };
}

/* ══════════════════════════════════════════════════════════════════
   七、定量
   ══════════════════════════════════════════════════════════════════ */

function answerCalc(s) {
  const out = [];
  const chain = [];

  /* 血量：体重 × 7%~8% */
  const mW = s.match(/([0-9]+(?:\.[0-9]+)?)\s*(?:千克|公斤|kg)/);
  if (mW && /(毫升|失血|献血|血量)/.test(s)) {
    const w = Number(mW[1]);
    const bv = bloodVolume(w);
    chain.push(`血量约占体重的 7%~8%：${w}×7% = ${bv.low} 毫升，${w}×8% = ${bv.high} 毫升（${BLOOD_VOLUME.src}）`);
    out.push(`这个人的血量约为 ${bv.low}~${bv.high} 毫升。`);

    const mLost = s.match(/(?:失血|出血|失掉了?|失血量为?)\s*([0-9]+(?:\.[0-9]+)?)\s*毫升/);
    if (mLost) {
      const v = Number(mLost[1]);
      const lo = toNum(bv.low), hi = toNum(bv.high);
      const pctLo = (v / hi * 100).toFixed(1);
      const pctHi = (v / lo * 100).toFixed(1);
      chain.push(`失血 ${v} 毫升，约占血量的 ${pctLo}%~${pctHi}%`);
      let verdict;
      if (v <= 400) verdict = '属于少量失血，丧失的血浆成分和血细胞可在短时间内得到补充而恢复正常，一般没有明显症状';
      else if (v < 800) verdict = '超过 400 毫升但不足 800 毫升，恢复所需时间延长，可能出现轻微不适';
      else if (v <= 1000) verdict = '已达到「超过 800~1000 毫升」的界限，会出现头晕、心跳加快、眼前发黑和出冷汗等症状';
      else if (v < 1200) verdict = '已接近 1200 毫升的危险界限，上述症状会明显加重，需要密切观察';
      else verdict = '超过 1200~1500 毫升，会发生生命危险，需要及时输血';
      out.push(`失血 ${v} 毫升约占血量的 ${pctLo}%~${pctHi}%，${verdict}。`);
    }

    const mDon = s.match(/献血\s*([0-9]+(?:\.[0-9]+)?)\s*毫升/);
    if (mDon) {
      const v = Number(mDon[1]);
      if (v <= 400) out.push(`献血 ${v} 毫升没有超过 400 毫升的界限，也在每次 200~300 毫升的常规范围内，所丧失的成分可在短时间内恢复，不会影响健康。`);
      else out.push(`献血 ${v} 毫升超过了「一次失血不超过 400 毫升可短时间恢复」的界限，一次献这么多不合适。`);
    }
  }

  /* 孕期：周 → 天 */
  const mWeek = s.match(/([0-9]+)\s*周/);
  if (mWeek && /(天|分娩|成熟|孕)/.test(s) && !out.length) {
    const wk = Number(mWeek[1]);
    chain.push(`孕期按 38 周（266 天）为足月（${REPRO_PROCESS.src}）`);
    out.push(`${wk} 周约相当于 ${wk * 7} 天。${wk >= 38 ? '已达到或超过 38 周的足月界限，胎儿发育成熟，可以分娩。' : `距足月还有约 ${38 - wk} 周。`}`);
  }

  /* 肺活量：圆气球法 V = C³/(6×3.14) */
  const mC = s.match(/(?:周长|气球).{0,8}?([0-9]+(?:\.[0-9]+)?)\s*(?:厘米|cm)/);
  if (mC && /(肺活量|气球|体积)/.test(s)) {
    const C = Number(mC[1]);
    const v = vitalCapacity(C);
    chain.push(`圆气球法：体积 = C³ ÷ (6×3.14)，C = ${C} 厘米（${VITAL_CAPACITY.src}）`);
    out.push(`这个圆气球的最大体积约为 ${v} 毫升，可作为肺活量的近似值。`);
  }

  if (!out.length) return null;
  return { ans: out.join(''), chain };
}

/* ══════════════════════════════════════════════════════════════════
   八、主入口
   ══════════════════════════════════════════════════════════════════ */

export function answerOpen(q) {
  const s = String(q || '').trim();
  if (!s) return { ans: null, chain: ['空问题'], type: 'none' };

  /* 0. 定量题优先：出现可算的量词组合 */
  if (/(千克|公斤|周|厘米)/.test(s) && /(毫升|失血|献血|血量|肺活量|气球|分娩|天)/.test(s)) {
    const r = answerCalc(s);
    if (r) return { ...r, type: 'calc' };
  }
  /* 1. 比较 */
  const mCmp = s.match(/(.+?)(?:和|与|跟)(.+?)(?:有什么|有哪些|有何)?(?:区别|不同|差异|异同)/);
  if (mCmp) {
    const r = answerCompare(mCmp[1], mCmp[2]);
    if (r) return { ...r, type: 'compare' };
  }
  /* 2. 因果 */
  if (/(为什么|为何|原因|因为什么)/.test(s)) {
    const r = answerWhy(s);
    if (r) return { ...r, type: 'why' };
  }
  /* 3. 推断：只要出现假设词就整句丢给 FAIL 表匹配。
     不做分组——「会厌软骨」里的「会」会被误当成连接词，把关键词切碎。 */
  if (/(如果|假如|若|一旦|倘若|要是)/.test(s)) {
    const r = answerInfer(s, s);
    if (r) return { ...r, type: 'infer' };
  }
  /* 4. 情境兜底 */
  const r = answerScene(s);
  if (r) return { ...r, type: 'scene' };

  return { ans: null, chain: ['义原层里没有覆盖这个问题的路径'], type: 'none' };
}

export {
  G as ENTITY_GRAPH, ALL_WHY, ALL_FAIL, ALL_SCENE,
  answerCompare, answerWhy, answerInfer, answerScene, answerCalc,
};
