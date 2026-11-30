/**
 * _t_bio_body_tree.mjs —— 人体部件树的结构完整性
 *
 * 这个测试盯的是一件很基础、但很容易烂掉的事：**树得接得上**。
 *
 * 实际情况是：四个系统都写了 partOf: 'body:人体'，可根节点根本没定义，
 * parentOf 一到最上层就返回 null，祖先链走到一半断了，不报错。
 * 另外 madeOf 里点名了 13 个部件（咽、喉、支气管、食道、大肠、肛门、
 * 唾液腺、胃腺、胰腺、肠腺、输尿管、膀胱、尿道），这些部件一个都没建，
 * childrenOf 查出来是空的，也不报错。
 *
 * 这类错误不会让任何一条链算错，但会让「往上追问为什么」永远停在半路。
 * 所以必须机器检查：
 *
 *   ① 只有一个根，且根没有 partOf
 *   ② 每个 partOf 都能解析到（没有孤儿）
 *   ③ 每个 madeOf 都能解析到（没有空壳引用）
 *   ④ madeOf 里的子项，partOf 必须指回本节点（单向一致）
 *   ⑤ 无环，且每个部件都能走到根
 *   ⑥ 每个部件都有 kind 和 src（教材出处，R-C29）
 *   ⑦ alsoPartOf 也要能解析（交叉归属不能悬空）
 *   ⑧ 八个系统一个不能少（人不是只有内脏的）
 *   ⑨ 义原关联不许悬空，也不许挂废话标签
 *
 * 第 ⑨ 条是这一轮补的。原来的情况是：部件上挂着 31 种 L- 开头的义原，
 * 其中 8 种在法则层（causal.mjs）里根本查不到——L-filter、L-reabsorb、
 * L-structure、L-antagonist、L-path、L-lens、L-ductless、L-exchange。
 * 部件挂着一条查不到的义原，看起来「关联上了」，其实什么都没说。
 * 这和 madeOf 点名了没建的部件是同一类病：引用悬空，而且不报错。
 *
 * 更隐蔽的一种是 L-structure——它查得到，但它什么也没说：
 * 「这个部件由几部分组成」madeOf 已经写了，再挂一条「结构」义原，
 * 等于把同一个事实说两遍。所以除了「不许悬空」，还得「不许说废话」。
 */
import { PARTS, PART_MAP, parentOf, childrenOf, ancestorsOf, alsoParentsOf, belongsTo } from './bio/body.mjs';
import { LAWS, LAW_MAP } from './bio/causal.mjs';

let pass = 0, fail = 0;
const bad = [];
function ok(name, cond, extra = '') {
  if (cond) pass++;
  else { fail++; bad.push(name + (extra ? `  (${extra})` : '')); }
}

/* ══════════ 一、只有一个根 ══════════ */

console.log('══ 一、只有一个根 ══');
const roots = PARTS.filter(p => !p.partOf);
ok('恰好一个根节点', roots.length === 1, roots.map(r => r.id).join('、'));
ok('根节点是「人体」', roots[0]?.id === 'body:人体', roots[0]?.id);

/* ══════════ 二、没有孤儿 ══════════ */

console.log('\n══ 二、没有孤儿（partOf 都能解析）══');
const orphans = PARTS.filter(p => p.partOf && !PART_MAP.has(p.partOf));
ok('每个 partOf 都能解析到', orphans.length === 0,
  orphans.map(p => `${p.id}→${p.partOf}`).join('、'));

/* ══════════ 三、没有空壳引用 ══════════ */

console.log('\n══ 三、没有空壳引用（madeOf 都能解析）══');
const ghosts = [];
for (const p of PARTS) {
  for (const c of p.madeOf || []) {
    if (!PART_MAP.has(c)) ghosts.push(`${p.id}→${c}`);
  }
}
ok('每个 madeOf 都能解析到', ghosts.length === 0, ghosts.join('、'));

/* ══════════ 四、madeOf 与 partOf 单向一致 ══════════ */

console.log('\n══ 四、madeOf 与 partOf 要对得上 ══');
/* 父说「我由 A 构成」，A 就得说「我属于这个父」。
   反过来不要求：血管由「动脉、静脉、毛细血管」三类构成，
   主动脉也是血管的一种，但不必写进 madeOf——madeOf 记的是分类，不是清单。 */
const mismatch = [];
for (const p of PARTS) {
  for (const c of p.madeOf || []) {
    const child = PART_MAP.get(c);
    if (child && child.partOf !== p.id) {
      mismatch.push(`${p.id}.madeOf 里有 ${c}，但 ${c}.partOf = ${child.partOf}`);
    }
  }
}
ok('madeOf 里的子项 partOf 都指回本节点', mismatch.length === 0, mismatch.join('；'));

/* ══════════ 五、无环，且都能走到根 ══════════ */

console.log('\n══ 五、无环，且都能走到根 ══');
const noRoot = [];
const looped = [];
for (const p of PARTS) {
  const seen = new Set();
  let cur = p, okChain = false;
  for (let i = 0; i < PARTS.length + 2; i++) {
    if (!cur) break;
    if (seen.has(cur.id)) { looped.push(p.id); break; }
    seen.add(cur.id);
    if (!cur.partOf) { okChain = true; break; }
    cur = PART_MAP.get(cur.partOf);
  }
  if (!okChain && !looped.includes(p.id)) noRoot.push(p.id);
}
ok('没有环', looped.length === 0, looped.join('、'));
ok('每个部件都能沿 partOf 走到根', noRoot.length === 0, noRoot.join('、'));

/* ancestorsOf 是「往上追问」的入口，抽几个验证一下确实能走到顶 */
/* ancestorsOf 返回的是「自己 → 父 → 祖父 → …」，第一个是自己。
   这里比的是整条链，所以自己也要写进去。 */
const a1 = ancestorsOf('body:左心室').map(x => x.name);
ok('左心室的祖先链：左心室 ← 心脏 ← 循环系统 ← 人体',
  a1.join('←') === '左心室←心脏←循环系统←人体', a1.join('←'));
const a2 = ancestorsOf('body:肺泡').map(x => x.name);
ok('肺泡的祖先链：肺泡 ← 肺 ← 呼吸系统 ← 人体',
  a2.join('←') === '肺泡←肺←呼吸系统←人体', a2.join('←'));
const a3 = ancestorsOf('body:小肠绒毛').map(x => x.name);
ok('小肠绒毛的祖先链：小肠绒毛 ← 小肠 ← 消化道 ← 消化系统 ← 人体',
  a3.join('←') === '小肠绒毛←小肠←消化道←消化系统←人体', a3.join('←'));
const a4 = ancestorsOf('body:肾小管').map(x => x.name);
ok('肾小管的祖先链：肾小管 ← 肾单位 ← 肾脏 ← 泌尿系统 ← 人体',
  a4.join('←') === '肾小管←肾单位←肾脏←泌尿系统←人体', a4.join('←'));

/* ══════════ 五之二、交叉归属不能悬空 ══════════ */

console.log('\n══ 五之二、alsoPartOf 都要能解析 ══');
/* alsoPartOf 记的是「这个器官另外还算哪儿的」。
   它不进祖先链（祖先链必须是一条线），所以它悬空不会让 ancestorsOf 报错——
   正因为不报错，才必须单独查。 */
const alsoGhosts = [];
for (const p of PARTS) {
  for (const a of p.alsoPartOf || []) {
    if (!PART_MAP.has(a)) alsoGhosts.push(`${p.id}→${a}`);
  }
}
ok('每个 alsoPartOf 都能解析到', alsoGhosts.length === 0, alsoGhosts.join('、'));

/* alsoPartOf 不能指向自己的 partOf 祖先，否则等于什么都没说。 */
const alsoSelf = [];
for (const p of PARTS) {
  for (const a of p.alsoPartOf || []) {
    if (a === p.partOf) alsoSelf.push(`${p.id} alsoPartOf ${a}（就是自己的 partOf）`);
    if (ancestorsOf(a).some(x => x.id === p.id)) alsoSelf.push(`${p.id} alsoPartOf ${a}（会成环）`);
  }
}
ok('alsoPartOf 不指向自己的父级、也不成环', alsoSelf.length === 0, alsoSelf.join('；'));

/* 交叉归属要有真用处，不能只是摆设——至少这几个必须两个方向都认。 */
ok('胰岛既在胰腺里、又算内分泌腺',
  belongsTo('body:胰岛', 'body:胰腺') && belongsTo('body:胰岛', 'body:内分泌系统'));
ok('睾丸既算性腺（内分泌）、又算生殖系统',
  belongsTo('body:睾丸', 'body:性腺') && belongsTo('body:睾丸', 'body:生殖系统'));
ok('childrenOf(内分泌系统, includeAlso) 能查到胰岛',
  childrenOf('body:内分泌系统', true).some(x => x.id === 'body:胰岛'));
ok('childrenOf(内分泌系统) 默认不混入胰岛（树要干净）',
  !childrenOf('body:内分泌系统').some(x => x.id === 'body:胰岛'));

/* ══════════ 六、每个部件都有出处 ══════════ */

console.log('\n══ 六、每个部件都有 kind 和出处 ══');
const noKind = PARTS.filter(p => !p.kind);
ok('每个部件都有 kind', noKind.length === 0, noKind.map(p => p.id).join('、'));

const noSrc = PARTS.filter(p => !p.src);
ok('每个部件都标了教材出处', noSrc.length === 0, noSrc.map(p => p.id).join('、'));

/* ══════════ 七、各分类的直接下级要对 ══════════ */

console.log('\n══ 七、各分类的直接下级 ══');
const sys = id => childrenOf(id).map(x => x.name);
ok('循环系统 = 心脏、血管、血液',
  sys('body:循环系统').join('、') === '心脏、血管、血液', sys('body:循环系统').join('、'));
ok('血管下六条：主动脉、肺动脉、肺静脉、动脉、静脉、毛细血管',
  sys('body:血管').length === 6, sys('body:血管').join('、'));
ok('呼吸道 = 鼻腔、咽、喉、气管、支气管',
  sys('body:呼吸道').join('、') === '鼻腔、咽、喉、气管、支气管', sys('body:呼吸道').join('、'));
ok('消化道 = 口腔、食道、胃、小肠、大肠、肛门',
  sys('body:消化道').join('、') === '口腔、食道、胃、小肠、大肠、肛门', sys('body:消化道').join('、'));
ok('消化腺 = 唾液腺、胃腺、肝脏、胰腺、肠腺',
  sys('body:消化腺').join('、') === '唾液腺、胃腺、肝脏、胰腺、肠腺', sys('body:消化腺').join('、'));
ok('泌尿系统 = 输尿管、膀胱、尿道、肾脏',
  sys('body:泌尿系统').join('、') === '输尿管、膀胱、尿道、肾脏', sys('body:泌尿系统').join('、'));

/* ── 后补的四个系统 + 感觉器官 ──
   这一段的来历：七下四章做完时，人体模型只有循环、呼吸、消化、泌尿四个系统，
   运动、神经、内分泌、生殖四个系统一个都没有——人不是只有内脏的。
   八上第二章给了运动系统的材料（骨、关节、肌肉），七下第六章给了神经和内分泌，
   七下第一章给了生殖。现在补齐，八加一类（感觉器官）一起守。 */
ok('运动系统 = 骨、关节、骨骼肌（八上p.45）',
  sys('body:运动系统').join('、') === '骨、关节、骨骼肌', sys('body:运动系统').join('、'));
/* 教材（八上p.46 关节示意图及正文）说的是三部分：关节面、关节囊、关节腔；
   关节面再分关节头和关节窝，关节软骨覆盖在关节面上。
   原来这条断言写的是五个零件平铺，把「关节面」这一层跳过去了。 */
ok('关节 = 关节面、关节囊、关节腔（八上p.46）',
  sys('body:关节').join('、') === '关节面、关节囊、关节腔', sys('body:关节').join('、'));
ok('关节面 = 关节头、关节窝、关节软骨（八上p.46 示意图）',
  sys('body:关节面').join('、') === '关节头、关节窝、关节软骨', sys('body:关节面').join('、'));
/* 骨骼肌是类别（「人体内的骨骼肌有 600 多块」），
   下面既挂结构（肌腹、肌腱），也挂具体的肌肉（肱二头肌、肱三头肌）。
   所以这里不断言完全相等，只断言该有的都在。 */
ok('骨骼肌下含肌腹、肌腱，以及肱二头肌、肱三头肌（八上p.46~47）',
  ['肌腹', '肌腱', '肱二头肌', '肱三头肌'].every(n => sys('body:骨骼肌').includes(n)),
  sys('body:骨骼肌').join('、'));
ok('神经系统 = 脑、脊髓、神经、神经元、反射弧（七下p.87~93）',
  sys('body:神经系统').join('、') === '脑、脊髓、神经、神经元、反射弧', sys('body:神经系统').join('、'));
ok('脑 = 大脑、小脑、脑干（七下p.88）',
  sys('body:脑').join('、') === '大脑、小脑、脑干', sys('body:脑').join('、'));
ok('反射弧 = 感受器、传入神经、神经中枢、传出神经、效应器（七下p.92）',
  sys('body:反射弧').length === 5, sys('body:反射弧').join('、'));
ok('神经元 = 细胞体、树突、轴突（七下p.89）',
  sys('body:神经元').join('、') === '细胞体、树突、轴突', sys('body:神经元').join('、'));
ok('内分泌系统 = 垂体、甲状腺、胸腺、肾上腺、性腺（七下p.96 图4-59）',
  sys('body:内分泌系统').join('、') === '垂体、甲状腺、胸腺、肾上腺、性腺', sys('body:内分泌系统').join('、'));
ok('性腺 = 睾丸、卵巢（七下p.96）',
  sys('body:性腺').join('、') === '睾丸、卵巢', sys('body:性腺').join('、'));
ok('感觉器官 = 眼、耳、舌、皮肤（七下p.77，鼻在呼吸道里不重复建）',
  sys('body:感觉器官').join('、') === '眼、耳、舌、皮肤', sys('body:感觉器官').join('、'));
ok('眼 = 眼球壁、眼球内容物、视觉神经（七下p.78）',
  sys('body:眼').length === 3, sys('body:眼').join('、'));
ok('耳 = 外耳、中耳、内耳、听觉神经（七下p.83）',
  sys('body:耳').length === 4, sys('body:耳').join('、'));

/* 根节点的直接下级就是「人由哪些系统构成」的答案。
   这一条断言把「人体有哪几个系统」钉死，以后谁删了系统这里立刻炸。 */
ok('人体 = 四个内脏系统 + 运动 + 神经 + 内分泌 + 生殖 + 感觉器官',
  sys('body:人体').join('、') === '循环系统、呼吸系统、消化系统、泌尿系统、运动系统、神经系统、感觉器官、内分泌系统、生殖系统',
  sys('body:人体').join('、'));

/* ══════════ 八、教材点名的部件一个不能少 ══════════ */

console.log('\n══ 八、教材点名的部件一个不能少 ══');
/* 这一串是直接从教材原文抄下来的：
     p.42「消化道包括口腔、咽、食道、胃、小肠、大肠、肛门等器官，
           消化腺包括唾液腺、肝、胰等器官以及分布在消化道壁内的小腺体」
     p.43「气管下端分成左右支气管」
     p.72「肾（形成尿液）→ 输尿管（输送尿液）→ 膀胱（暂时储存尿液）→ 尿道（排出尿液）」
   教材点了名，模型里就得有；没有的话，问「食道有什么用」会答「模型里没有这个部件」。 */
const MUST = {
  'body:咽': '食物和气体的共同通道（p.42）',
  'body:喉': '发声器官，声带（p.43）',
  'body:支气管': '气管下端分成左右支气管（p.43）',
  'body:食道': '消化道的一段（p.42）',
  'body:大肠': '长度 1.5 米（p.34）',
  'body:肛门': '粪便排出（p.34）',
  'body:唾液腺': '分泌唾液（p.26）',
  'body:胃腺': '分泌胃液（p.29）',
  'body:胰腺': '分泌胰液（p.30）',
  'body:肠腺': '分泌肠液（p.30）',
  'body:输尿管': '输送尿液（p.72）',
  'body:膀胱': '暂时储存尿液（p.72）',
  'body:尿道': '排出尿液（p.72）',
  'body:血管': '动脉、静脉、毛细血管三类（p.57）',

  /* ── 后补的四个系统里，教材点过名的部件 ── */
  'body:骨': '人体骨骼由 206 块骨连接而成，约占体重 20%（八上p.46）',
  'body:关节': '关节腔内含滑液，减少摩擦（八上p.46）',
  'body:骨骼肌': '人体骨骼肌 600 多块，约占体重 40%（八上p.46）',
  'body:肌腱': '肌腱可绕过关节连在不同的骨上（八上p.46）',
  'body:肱二头肌': '屈肘时收缩（八上p.47）',
  'body:肱三头肌': '伸肘时收缩（八上p.47）',
  'body:大脑': '大脑皮层约 140 亿个神经细胞（七下p.88）',
  'body:小脑': '协调运动，维持身体平衡（七下p.88）',
  'body:脑干': '调节心跳、呼吸、血压（七下p.88）',
  'body:脊髓': '脑与躯干、内脏之间的联系通路（七下p.88）',
  'body:神经元': '神经系统结构和功能的基本单位（七下p.89）',
  'body:反射弧': '反射的结构基础，五部分组成（七下p.92）',
  'body:视网膜': '感光细胞；不产生视觉（七下p.78,85）',
  'body:晶状体': '像双凸透镜，曲度过大导致近视（七下p.78~80）',
  'body:耳蜗': '内有对声波敏感的感觉细胞（七下p.84）',
  'body:鼓膜': '声波引起振动；巨大声响要保持两侧气压平衡（七下p.84）',
  'body:垂体': '质量约 0.6 克，分泌生长激素（七下p.97）',
  'body:甲状腺': '缺碘引起地方性甲状腺肿（七下p.99）',
  'body:胰岛': '位于胰腺中，分泌胰岛素（七下p.98）',
  'body:睾丸': '产生精子，分泌雄性激素（七下p.8）',
  'body:卵巢': '产生卵细胞，分泌雌性激素（七下p.9）',
  'body:子宫': '胚胎发育的场所（七下p.9）',
  'body:胎盘': '胎儿和母体交换物质的器官（七下p.11）',
  'body:脐带': '一端连胎儿，一端附在胎盘上（七下p.11）',
};
for (const [id, why] of Object.entries(MUST)) {
  ok(`教材点名过：${id}（${why}）`, PART_MAP.has(id));
}

/* ══════════ 九、义原关联 ══════════ */

console.log('\n══ 九、义原关联：不许悬空，也不许说废话 ══');

/* ── 9.1 悬空检查：挂上去的义原必须在法则层查得到 ── */
const semUsed = new Map();
for (const p of PARTS) {
  for (const sm of p.sememes || []) {
    if (!semUsed.has(sm)) semUsed.set(sm, []);
    semUsed.get(sm).push(p.name);
  }
}
const semGhost = [...semUsed.keys()].filter(k => !LAW_MAP.has(k));
ok('每个 sememes 都能在法则层解析到', semGhost.length === 0,
  semGhost.map(k => `${k}（被 ${semUsed.get(k).join('、')} 用）`).join('；'));

/* ── 9.2 废话标签：有些 id 查得到，但说了等于没说 ──
   L-structure 是典型：「这个部件由几部分组成」是 madeOf 的活，
   再挂一条「结构」义原就是重复。列在这里是为了防它再被加回来。 */
const BANAL = {
  'L-structure': '「由几部分组成」是 madeOf 的活，挂成义原等于同一个事实说两遍',
};
const banalHit = [];
for (const p of PARTS) {
  for (const sm of p.sememes || []) {
    if (BANAL[sm]) banalHit.push(`${p.name} 挂了 ${sm}：${BANAL[sm]}`);
  }
}
ok('没有部件挂废话标签', banalHit.length === 0, banalHit.join('；'));

/* ── 9.3 覆盖率 ── */
const withSem = PARTS.filter(p => p.sememes && p.sememes.length);
const covPct = withSem.length / PARTS.length * 100;
ok('义原覆盖率不低于 90%', covPct >= 90, `${covPct.toFixed(1)}%（${withSem.length}/${PARTS.length}）`);

/* ── 9.4 不挂义原的必须是「挂不上」，不是「忘了」 ──
   白名单里每个都写了理由。新加部件没挂义原又不在白名单里，就会在这里被抓。 */
const NO_SEMEME_OK = {
  'body:细胞体': '神经元的代谢营养中心，法则层没有对应条目',
  'body:虹膜': '控制进光量，法则层没有「光阑」这一条',
  'body:瞳孔': '虹膜中央的小孔，同上',
  'body:胸腺': '免疫器官，本册义原池里没有免疫类条目',
  'body:尿液': '产物，不是结构也不是过程。原来挂的是 L-reabsorb + L-count，'
    + '两条都会生成说不通的推论（「尿液的重吸收」「尿液的个数与总量成正比」）',
};
const noSem = PARTS.filter(p => !p.sememes || !p.sememes.length);
const unexplained = noSem.filter(p => !NO_SEMEME_OK[p.id]);
ok('不挂义原的部件都在白名单里且写了理由',
  unexplained.length === 0,
  unexplained.map(p => p.id).join('、'));

const staleWhite = Object.keys(NO_SEMEME_OK).filter(id => {
  const p = PART_MAP.get(id);
  return !p || (p.sememes && p.sememes.length);
});
ok('白名单里没有过期的（部件已删或已挂上义原）',
  staleWhite.length === 0, staleWhite.join('、'));

/* ── 9.5 法则条目自身要完整 ── */
const badLaw = LAWS.filter(l => !l.id || !l.form || !l.why);
ok('每条法则都有 id / form / why', badLaw.length === 0,
  badLaw.map(l => l.id || '(无 id)').join('、'));

const dupLaw = LAWS.map(l => l.id).filter((x, i, a) => a.indexOf(x) !== i);
ok('法则 id 不重复', dupLaw.length === 0, dupLaw.join('、'));

/* form 是这条法则讲什么，why 是为什么成立。
   只有 form 没有 why 的，是「断言」不是「法则」——它不能被追问。
   这里卡一个最低长度，防止有人用「见上」这种话糊过去。 */
const thinLaw = LAWS.filter(l => l.why.length < 20);
ok('每条法则的 why 都不是敷衍（≥20 字）', thinLaw.length === 0,
  thinLaw.map(l => `${l.id}(${l.why.length}字)`).join('、'));

/* ── 9.6 交叉归属的两条路都要走通 ──
   胰岛既在胰腺里（解剖）又是内分泌腺（功能），
   睾丸既是性腺（内分泌）又是主要生殖器官。
   这类部件必须两条路都能查到，否则「它算哪个系统」这个问题只有一个答案。 */
ok('胰岛：解剖在胰腺，功能在内分泌',
  belongsTo('body:胰岛', 'body:胰腺') && belongsTo('body:胰岛', 'body:内分泌系统'));
ok('睾丸：功能在性腺，解剖在生殖系统',
  belongsTo('body:睾丸', 'body:性腺') && belongsTo('body:睾丸', 'body:生殖系统'));
ok('尿道：泌尿系统的出口，也是男性生殖的通道',
  belongsTo('body:尿道', 'body:泌尿系统') && belongsTo('body:尿道', 'body:生殖系统'));

/* ── 9.7 关键部件挂的义原要真的对得上 ──
   光「有义原」不够，还得是「对的那条」。抽几个最容易挂错的。 */
const semOf = id => (PART_MAP.get(id)?.sememes || []);
ok('骨骼肌挂拮抗义原（一组不能自己复位）', semOf('body:骨骼肌').includes('L-antagonist'),
  semOf('body:骨骼肌').join(' '));
ok('睫状体挂透镜义原（调曲度就是调焦距）', semOf('body:睫状体').includes('L-lens'),
  semOf('body:睫状体').join(' '));
ok('肾小囊挂滤过义原', semOf('body:肾小囊').includes('L-filter'), semOf('body:肾小囊').join(' '));
/* 这条原来写的是「大肠挂重吸收义原」，是错的，是组合检查抓出来的：
   重吸收（L-reabsorb）的前提是先有滤过——把已经滤出去的有用物质收回来。
   大肠不滤过任何东西，它收的是食物残渣里的水和无机盐，
   那是两侧浓度差驱动的交换，归 L-exchange 管。
   「大肠回收水分」这个说法没错，错的是把它归到了「重吸收」名下。 */
ok('大肠挂交换义原（浓度差驱动收水）', semOf('body:大肠').includes('L-exchange'),
  semOf('body:大肠').join(' '));
ok('大肠不许挂重吸收义原（它不滤过，谈不上重吸收）',
  !semOf('body:大肠').includes('L-reabsorb'), semOf('body:大肠').join(' '));

/* 通用守门：L-reabsorb 只能挂给「前面有滤过环节」的部件。
   模型里有滤过环节的是肾单位（肾小球+肾小囊）。挂了 L-filter 的部件
   的祖先里，才允许出现 L-reabsorb。 */
const reabsorbUsers = PARTS.filter(p => (p.sememes || []).includes('L-reabsorb'));
const badReabsorb = reabsorbUsers.filter(p => {
  const up = [p, ...ancestorsOf(p.id)];
  const hasFilter = up.some(x => (x.sememes || []).includes('L-filter'))
    || childrenOf(p.id, true).some(x => (x.sememes || []).includes('L-filter'));
  return !hasFilter;
});
ok('挂重吸收的部件，上游必须有滤过环节',
  badReabsorb.length === 0,
  badReabsorb.map(p => p.name).join('、'));

/* 产物不挂结构类义原。尿液是「滤过—重吸收」之后剩下的东西，
   不是结构也不是过程，挂任何结构义原都会生成说不通的推论
   （「尿液的重吸收」「尿液的个数与总量成正比」）。 */
ok('尿液不挂义原（它是产物，不是结构也不是过程）',
  semOf('body:尿液').length === 0, semOf('body:尿液').join(' '));
ok('胎盘挂交换义原（三条件缺一不可）', semOf('body:胎盘').includes('L-exchange'),
  semOf('body:胎盘').join(' '));
ok('反射弧挂通路义原（断一段下游就失效）', semOf('body:反射弧').includes('L-path'),
  semOf('body:反射弧').join(' '));
ok('羊水挂缓冲义原', semOf('body:羊水').includes('L-buffer'), semOf('body:羊水').join(' '));
ok('胰腺同时挂酶和「无导管」两条（双身份）',
  semOf('body:胰腺').includes('L-enzyme') && semOf('body:胰腺').includes('L-ductless'),
  semOf('body:胰腺').join(' '));

/* ── 9.8 义原要跨系统通用，不能变成某个部件的专属标签 ──
   一条义原只被一个部件用，多半是给这个部件现编的。
   但有例外：像 L-antagonist 只用在骨骼肌上，是因为骨骼肌本来就是
   「单向做功」这类结构的唯一代表。所以这里只报数不判错，
   真正要卡的是「悬空」和「废话」两条。 */
const singleUse = [...semUsed.entries()].filter(([, ps]) => ps.length === 1).map(([k]) => k);
ok('跨系统复用的义原占多数（单用义原不超过 1/3）',
  singleUse.length <= semUsed.size / 3,
  `${singleUse.length}/${semUsed.size}：${singleUse.join(' ')}`);

/* ══════════ 汇总 ══════════ */

console.log('\n' + '═'.repeat(52));
console.log(`部件 ${PARTS.length} 个，通过 ${pass} / ${pass + fail}`);
if (fail) {
  console.log('失败项：');
  for (const b of bad) console.log('  ✗ ' + b);
  process.exitCode = 1;
} else {
  console.log('部件树结构完整：无孤儿、无空壳引用、无环、每个都能走到根。');
}
