/**
 * _t_bio_open_whole.mjs —— 全册开放题归位测试
 *
 * 单章测试只证明「章内没矛盾」。真正要防的是把 20 章的知识条丢进同一个池子后
 * 各归各位——这才是主人说的「别到处出缺口」。
 *
 * 判据不看「能不能答」，只看「答的是不是这一条」：
 * 每道题指定期望的知识条 id，答案依据里必须出现它，且不能出现别章的 id。
 * 问法一律用日常口吻，不照抄 trait，否则测的是记忆不是理解。
 */
import { answerOpen, ALL_WHY } from './bio/open_qa.mjs';

/* id → 所属章。同一章内允许多条并列，跨章出现就是串台。 */
const CH = {
  '认识生物': ['need-nutrition', 'need-respiration', 'need-excretion', 'need-irritability',
    'need-reproduction', 'heredity-variation', 'stalactite', 'dead-branch', 'virus-not-cell'],
  '了解生物圈': ['adapt-and-affect', 'food-chain-start', 'food-chain-arrow', 'bioaccumulation',
    'self-regulation', 'decomposer', 'energy-oneway', 'ecosystem-parts', 'biosphere-range',
    'symbiosis', 'predator-removal'],
  '细胞是生命活动的基本单位': ['cell-unit', 'membrane-selective', 'cell-wall-support', 'nucleus-control',
    'vacuole-sap', 'chloroplast-plant', 'mitochondria-all', 'microscope-inverted',
    'microscope-magnification', 'slide-bubble', 'unicellular', 'mitochondria-converter'],
  '细胞怎样构成生物体': ['cell-division', 'cell-differentiation', 'cell-size-limit', 'tissue-def',
    'organ-def', 'system-def', 'plant-no-system', 'meristem', 'protective-tissue',
    'vascular-tissue', 'epithelial', 'connective', 'nervous-tissue'],
  '生物圈中的绿色植物': ['algae-no-differentiation', 'bryophyte-limit', 'fern-vascular',
    'gymnosperm-naked', 'angiosperm-fruit', 'seed-embryo', 'spore-weak', 'cotyledon-count'],
  '被子植物的一生': ['germination-external', 'germination-internal', 'seed-nutrition', 'bud-development',
    'flower-main-parts', 'pollen-tube', 'ovary-to-fruit', 'mineral-dissolve', 'npk-roles',
    'artificial-pollination', 'land-adaptation'],
  '绿色植物与水循环': ['vessel-hollow', 'vessel-network', 'root-hair-area', 'stoma-lower', 'guard-cell',
    'transpiration-pull', 'transpiration-cycle', 'leaf-vein', 'transpiration-cooling',
    'root-water-gradient', 'root-elongation', 'root-hair'],
  '有机物的制造者': ['photosynthesis-store', 'photosynthesis-light', 'photosynthesis-water',
    'starch-iodine', 'naoh-co2', 'leaf-main-site', 'chloroplast-converter', 'stoma-gas'],
  '碳氧平衡': ['carbon-oxygen-balance', 'respiration-release', 'respiration-intensity',
    'bedroom-night', 'respiration-all-cells'],
  '爱护植被': ['china-veg-problem', 'shelterbelt', 'veg-by-climate', 'forest-water', 'forest-climate',
    'veg-destruction', 'planting-carbon', 'veg-biodiversity'],
  '人的由来': ['fertilization-site', 'placenta-exchange', 'umbilical-cord', 'amniotic-fluid',
    'height-spurt', 'secondary-sex', 'nocturnal-emission', 'menstruation', 'bipedalism',
    'tool-brain-language', 'fossil-evidence', 'ape-relative', 'puberty-window'],
  '人体的营养': ['intestine-villi', 'intestine-length', 'teeth-chew', 'bile-emulsify', 'stomach-acid',
    'starch-mouth', 'protein-stomach', 'fat-intestine', 'water-main', 'carb-energy',
    'fiber-seventh', 'vitamin-regulate', 'iron-anemia', 'iodine-thyroid', 'calcium-bone'],
  '人体的呼吸': ['alveolus-thin', 'alveolus-count', 'alveolus-capillary', 'trachea-cartilage',
    'cilia-direction', 'airway-cartilage', 'nose-blood', 'inspiration-order', 'diaphragm-contract',
    'epiglottis', 'vocal-cord', 'airway-limit', 'residual-volume', 'resp-rate'],
  '人体内物质的运输': ['ventricle-wall', 'atrium-wall', 'capillary-thin', 'capillary-slow',
    'capillary-single-file', 'heart-two-halves', 'heart-valve', 'vein-valve', 'pulmonary-artery',
    'pulmonary-vein', 'rbc-no-nucleus', 'rbc-biconcave', 'wbc-deform', 'hb-oxygen',
    'artery-wall', 'plasma-water', 'platelet-small', 'anemia-rbc', 'burn-plasma'],
  '人体内废物的排出': ['why-filter-then-reabsorb', 'why-no-glucose-in-urine', 'why-no-protein-in-urine',
    'why-urea-concentrates', 'why-glomerulus-filter', 'why-two-arteries', 'why-sweat-in-exercise',
    'why-kidney-main'],
  '人体生命活动的调节': ['why-vision-in-brain', 'why-ear-cochlea', 'why-myopia-concave', 'why-neuron-unit',
    'why-withdraw-first', 'why-reflex-need-nervous', 'why-language-human', 'why-pituitary-growth',
    'why-effector-ending', 'why-arc-broken', 'why-choroid-pigment', 'why-pancreas-not-endocrine',
    'why-hormone-tiny', 'why-neuro-above-hormone'],
  '人类活动对生物圈的影响': ['why-normal-rain-acid', 'why-greenhouse-good', 'why-not-only-trees',
    'why-paper-not-green', 'why-invasion-need-harm', 'why-population-fast', 'why-heavy-metal-chain',
    'why-fly-blocked', 'why-bloom-death', 'why-weiganju-kill', 'why-control-group',
    'why-human-both-sides', 'why-acid-rain-measure', 'why-sim-acid-differ'],
};
const CH_OF = new Map();
for (const [k, ids] of Object.entries(CH)) for (const id of ids) CH_OF.set(id, k);

const CASES = [
  /* ── 七上 ── */
  { q: '为什么说钟乳石不算生物？', ch: '认识生物', want: 'stalactite' },
  { q: '为什么病毒不算完整的细胞？', ch: '认识生物', want: 'virus-not-cell' },
  { q: '为什么枯枝落叶不算生物？', ch: '认识生物', want: 'dead-branch' },
  { q: '为什么仙人掌的叶变成刺？', ch: '了解生物圈', want: null },
  { q: '为什么食物链必须从绿色植物开头？', ch: '了解生物圈', want: 'food-chain-start' },
  { q: '为什么生态系统被破坏后不容易恢复？', ch: '了解生物圈', want: 'self-regulation' },
  { q: '为什么细胞膜能控制物质进出？', ch: '细胞是生命活动的基本单位', want: 'membrane-selective' },
  { q: '为什么线粒体被叫做能量转换器？', ch: '细胞是生命活动的基本单位', want: 'mitochondria-converter' },
  { q: '为什么细胞不能无限长大？', ch: '细胞怎样构成生物体', want: 'cell-size-limit' },
  { q: '为什么植物没有系统这一层次？', ch: '细胞怎样构成生物体', want: 'plant-no-system' },
  { q: '为什么藻类植物没有根茎叶的分化？', ch: '生物圈中的绿色植物', want: 'algae-no-differentiation' },
  { q: '为什么裸子植物的种子是裸露的？', ch: '生物圈中的绿色植物', want: 'gymnosperm-naked' },
  { q: '为什么种子萌发要先吸水？', ch: '被子植物的一生', want: 'germination-external' },
  { q: '为什么花粉管要伸进胚珠？', ch: '被子植物的一生', want: 'pollen-tube' },
  { q: '为什么导管是中空的？', ch: '绿色植物与水循环', want: 'vessel-hollow' },
  { q: '为什么气孔大多长在叶子下表皮？', ch: '绿色植物与水循环', want: 'stoma-lower' },
  { q: '为什么光合作用必须在光下才能进行？', ch: '有机物的制造者', want: 'photosynthesis-light' },
  { q: '为什么用碘液能检验有没有淀粉？', ch: '有机物的制造者', want: 'starch-iodine' },
  { q: '为什么气孔既是门户又是窗口？', ch: '有机物的制造者', want: 'stoma-gas' },
  { q: '为什么卧室里晚上不宜放太多绿植？', ch: '碳氧平衡', want: 'bedroom-night' },
  { q: '为什么说呼吸作用在所有活细胞里都在进行？', ch: '碳氧平衡', want: 'respiration-all-cells' },
  { q: '为什么我国植被面临的问题比较严重？', ch: '爱护植被', want: 'china-veg-problem' },
  { q: '为什么防护林能防风固沙？', ch: '爱护植被', want: 'shelterbelt' },
  /* ── 七下 ── */
  { q: '为什么受精的场所是输卵管而不是子宫？', ch: '人的由来', want: 'fertilization-site' },
  { q: '为什么胎儿和母体的血液不能直接相通？', ch: '人的由来', want: 'placenta-exchange' },
  { q: '为什么直立行走是从猿到人最关键的一步？', ch: '人的由来', want: 'bipedalism' },
  { q: '为什么小肠是消化和吸收的主要场所？', ch: '人体的营养', want: 'intestine-villi' },
  { q: '为什么胆汁不含消化酶却能促进脂肪消化？', ch: '人体的营养', want: 'bile-emulsify' },
  { q: '为什么淀粉的消化从口腔就开始了？', ch: '人体的营养', want: 'starch-mouth' },
  { q: '为什么肺泡壁只由一层扁平上皮细胞构成？', ch: '人体的呼吸', want: 'alveolus-thin' },
  { q: '为什么气管壁上的软骨要做成C形？', ch: '人体的呼吸', want: 'trachea-cartilage' },
  { q: '为什么吸气时是胸廓先扩大？', ch: '人体的呼吸', want: 'inspiration-order' },
  { q: '为什么左心室的壁比右心室厚？', ch: '人体内物质的运输', want: 'ventricle-wall' },
  { q: '为什么成熟的红细胞没有细胞核？', ch: '人体内物质的运输', want: 'rbc-no-nucleus' },
  { q: '为什么心脏里的瓣膜只能朝一个方向开？', ch: '人体内物质的运输', want: 'heart-valve' },
  { q: '为什么肾脏要先造180升原尿再收回大部分？', ch: '人体内废物的排出', want: 'why-filter-then-reabsorb' },
  { q: '为什么只有泌尿系统被叫做主要排泄途径？', ch: '人体内废物的排出', want: 'why-kidney-main' },
  { q: '为什么起过滤作用的是肾小球和紧贴它的肾小囊内壁？', ch: '人体内废物的排出', want: 'why-glomerulus-filter' },
  { q: '为什么神经元是神经系统的基本单位？', ch: '人体生命活动的调节', want: 'why-neuron-unit' },
  { q: '为什么形成视觉的部位是大脑而不是视网膜？', ch: '人体生命活动的调节', want: 'why-vision-in-brain' },
  { q: '为什么草履虫的趋利避害不叫反射？', ch: '人体生命活动的调节', want: 'why-reflex-need-nervous' },
  { q: '为什么酸雨的判据是pH小于5.6而不是7？', ch: '人类活动对生物圈的影响', want: 'why-normal-rain-acid' },
  { q: '为什么番茄玉米是外来的却不叫入侵物种？', ch: '人类活动对生物圈的影响', want: 'why-invasion-need-harm' },
  { q: '为什么水华会让鱼虾死掉？', ch: '人类活动对生物圈的影响', want: 'why-bloom-death' },
];

let pass = 0, fail = 0;
const byCh = new Map();
for (const c of CASES) {
  const r = answerOpen(c.q);
  const ans = String(r.ans || '');
  const chain = (r.chain || []).join(' ');
  /* 依据里出现过的知识条 id */
  const got = [...chain.matchAll(/知识条 ([A-Za-z0-9_-]+)/g)].map(m => m[1]);
  /* want 为 null 表示这条知识在义原层里没有专门条目，只要答得对路且不串章就算过 */
  const hit = c.want === null ? !!ans : got.includes(c.want);
  /* 串台：命中了别章的知识条 */
  const alien = got.filter(id => CH_OF.has(id) && CH_OF.get(id) !== c.ch);
  const ok = hit && !alien.length && ans;
  const rec = byCh.get(c.ch) || { ok: 0, bad: 0 };
  if (ok) { pass++; rec.ok++; }
  else {
    fail++; rec.bad++;
    console.log(`✘ [${c.ch}] ${c.q}`);
    console.log(`   想要 ${c.want}，实取 ${got.join(',') || '（无）'}`);
    if (alien.length) console.log(`   串到：${alien.map(id => `${id}(${CH_OF.get(id)})`).join('、')}`);
    console.log(`   实答：${ans.slice(0, 110).replace(/\n/g, ' ')}`);
  }
  byCh.set(c.ch, rec);
}

console.log('\n══ 分章 ══');
for (const [k, v] of byCh) console.log(`${v.bad ? '✘' : '✔'} ${k}　${v.ok}/${v.ok + v.bad}`);
console.log(`\n全册开放题 ${CASES.length}：归位 ${pass}，串台/落空 ${fail}，归位率 ${(pass / CASES.length * 100).toFixed(1)}%`);
console.log(`知识条总池 ${ALL_WHY.length} 条，覆盖 ${CH_OF.size} 条（未登记 ${ALL_WHY.length - CH_OF.size}）`);
if (fail) process.exitCode = 1;
