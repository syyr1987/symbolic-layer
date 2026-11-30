/**
 * 语言输出层：语义结构 → 句子。
 *
 * 和「模板」的分界：
 *   模板 = 一句一个字符串，只换词。冰是水写一句，霜是水再写一句，
 *          没预料到的词对就套错或说不出来。
 *   语法 = 句式是结构，成分是函数。冰是水、霜是水、雪是水共用同一套；
 *          新词对只要能算出关系类型和论元，就能组出句子。
 *
 * 这一层不记任何世界概念，只记「中文怎么把符号拼起来」。
 * 规则来源 core/grammar_zh.json：
 *   语序 SVO｜定语前置标「的」｜否定「不」在动词前｜并列用「和」｜疑问标记在句末
 *
 * 一个原则：只说事实，不说语法。以前那种「『是』这个字担了两件事」
 * 是在讲语言学，不是陈述世界。语法引擎该生成的是「冰不是水蒸气」，
 * 不是「这句话的语法结构如何」。
 */

import { renderPath } from './chain.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

let G = null;
try {
  G = JSON.parse(fs.readFileSync(path.join(__dirname, 'core/grammar_zh.json'), 'utf8'));
} catch (e) {}

// 虚词从语法表里取，取不到用默认。
// 这些不是「我挑的词」，是汉语语法的一部分：定语必须带「的」，
// 否定必须放动词前，并列必须用连词。
const fwList = (G && G.layers && G.layers.function_words) || {};
const PARTICLE = Object.fromEntries(
  (fwList.structural_particles || []).map(x => [x.func, x.w])
);
const CONJ_W = (fwList.conjunctions || ['和'])[0] || '和';
const NEG_W = (fwList.structural_particles || []).length ? '不' : '不';

const DE = PARTICLE['定语标记'] || '的';
const SHI = '是';
const BU = '不';

/* ---------------- 成分函数：句子的零件，不是句子本身 ---------------- */

// 名词短语：定语 + 的 + 中心语（定语前置，这是汉语的规则）
const np = (head, mod) => (mod ? `${mod}${DE}${head}` : head);

// 并列：A 和 B（两项以上用「、」分前项，「和」收尾）
const conj = (xs) => {
  const a = xs.filter(Boolean);
  if (a.length <= 1) return a[0] || '';
  if (a.length === 2) return `${a[0]}${CONJ_W}${a[1]}`;
  return a.slice(0, -1).join('、') + CONJ_W + a[a.length - 1];
};

// 判断句：主语 + 是 + 宾语
const judge = (s, o) => `${s}${SHI}${o}`;

// 否定判断：主语 + 不是 + 宾语（否定标记在动词前）
const judgeNeg = (s, o) => `${s}${BU}${SHI}${o}`;

// 分述：几个主语各带自己的谓语，逗号连接
const each = (pairs) => pairs.map(([s, p]) => `${s}${SHI}${p}`).join('，');

// 复句：几个小句，句号收尾
const seq = (clauses) => clauses.filter(Boolean).join('。') + '。';

/* ---------------- 句式：结构，按语义类型选，不按词 ---------------- */

const PATTERN = {
  // X 不是 Y 的一种 —— 否掉类属，但不说 X 不是 Y。
  //   注意「水的一种」不是定中结构（不是「一种的水」），
  //   是「中心语 + 的 + 数量」，汉语里数量后置。所以不走 np。
  notKindOf: (c) => judgeNeg(c.subj, `${c.obj}${DE}一种`),
  // X 不是 Y ——直接否掉
  notIs: (c) => judgeNeg(c.subj, c.obj),
  // X 是【相态】的【基底】
  isPhase: (c) => judge(c.subj, np(c.base, c.phase)),
  // X 和 Y 是同一种物质
  sameSubstance: (c) => judge(conj([c.subj, c.obj]), '同一种物质'),
  // X 是固态，Y 是液态
  phaseEach: (c) => each([[c.subj, c.phaseA], [c.obj, c.phaseB]]),
  // 两者都是水 ——「都」是范围副词，总括前面并列的两个主语，不能省
  bothAre: (c) => `两者都是${c.base}`,
  // 只是形态不同
  diffForm: () => '只是形态不同',

  // 构成：X 由 Y 构成。不是分类，不是同一 —— 雾由水构成，但雾不是水。
  madeOf: (c) => `${c.subj}由${c.obj}构成`,
  // 构成的实质：成分聚成整体才是 X，反过来说不成立 —— 这是构成和同一的分界。
  //   单一成分才说「每一份都是」（雾里的每一滴都是水）；
  //   多成分只能说是成分之一（空气含氧，但空气不全是氧）。
  composedOf: (c) => c.sole
    ? `${c.subj}里的每一份都是${c.obj}，但${c.obj}不是${c.subj}`
    : `${c.obj}是${c.subj}的成分，但${c.subj}不全是${c.obj}`,
};

/* ---------------- 渲染：按关系类型组合句式 ---------------- */

function renderIdentity(st) {
  const { subj, obj, base, phaseA, phaseB, baseIsObj } = st;
  const c = { subj, obj, base, phaseA, phaseB };

  if (baseIsObj) {
    // 「水」是基准形态，固态气态都能回到它，所以「冰是水」说得通。
    //   冰不是「水的一种」（类属不成立）
    //   冰是固态的水（同一性，用定中结构说出来）
    //   冰和水是同一种物质，只是形态不同（点明关系）
    return seq([
      PATTERN.notKindOf(c),
      PATTERN.isPhase({ subj, base: obj, phase: phaseA }),
      `${PATTERN.sameSubstance(c)}，${PATTERN.diffForm()}`,
    ]);
  }

  // 两个都不是基准形态，互称就不成立 —— 冰不是水蒸气。
  //   这时候不说「不是一种」，因为问题不在分类，在形态。
  return seq([
    PATTERN.notIs(c),
    PATTERN.isPhase({ subj, base, phase: phaseA }),
    PATTERN.isPhase({ subj: obj, base, phase: phaseB }),
    `${PATTERN.bothAre(c)}，${PATTERN.diffForm()}`,
  ]);
}

/* ---------------- 类属：从已知推到结论，不甩一条链 ---------------- */

// 以前的输出是「冰 › 水分子 › 化合物 › 纯净物 › 物质实体 › 物质 › 万物 › 实体」——
// 那是数据结构的转储，不是话。人说的是推理：冰是水，水是化合物，所以冰是化合物。
function renderIsA(st) {
  const { subj, obj, mid } = st;
  if (!mid || mid === obj || mid === subj) return seq([`对。${judge(subj, obj)}`]);
  return `对。${judge(subj, mid)}，${judge(mid, obj)}，所以${judge(subj, obj)}。`;
}

/* ---------------- 否定：说不对，再说它是什么 ---------------- */

function renderNot(st) {
  const { subj, obj, cls } = st;
  const head = `不对。${judgeNeg(subj, obj)}`;
  return cls ? `${head}。${judge(subj, cls)}。` : `${head}。`;
}

/* ---------------- 构成：X 由 Y 构成，但 X 不是 Y ---------------- */

/* ---------------- 属性：X 是硬的，棉花不是 ---------------- */

function renderProp(st) {
  const { subj, obj, val, hit, noAdj } = st;
  // 形容词作谓语要带「的」：铁是硬的，不是「铁是硬」。
  //   但名词性的值不带：水是液体，不是「水是液体的」。
  const adj = noAdj ? (x) => x : (x) => (/的$/.test(x) ? x : x + '的');
  if (hit) return `对。${judge(subj, adj(obj))}。`;
  return `不对。${judgeNeg(subj, adj(obj))}。${judge(subj, adj(val))}。`;
}


/**
 * 概念解读实体 —— 两棵树之间的连线。
 *   carry：员工是劳动力的出卖者
 *   transform：利润是剩余价值的转化形式
 * 判错时要说清实际是什么角色，不然只说了「不是」，没说「是什么」。
 */

/**
 * 跨框架对照 —— 马克思的「价值」和西方经济学的「价格」。
 *
 * 判错不能只说「不是」。要说清：这不是同义词问题，是两个概念各自覆盖同一片现象。
 * 分歧往往很长，只取第一句，剩下的留给专门的对照查询。
 */
/**
 * 框架名 / 派别名 → 中文。
 * 支持「父:子」：keynes:minsky 是凯恩斯框架里的明斯基派。
 * 一个框架内两派方向相反时，说「凯恩斯说的」等于把分歧又抹回去了，必须指名到派。
 */
const FRAME_ZH = {
  marx: '马克思', west: '西方', institution: '制度经济学',
  keynes: '凯恩斯—后凯恩斯', evolution: '演化经济学', polanyi: '波兰尼',
};
const SCHOOL_ZH = {
  north: '诺斯', ajr: '阿西莫格鲁', keynes: '凯恩斯', minsky: '明斯基',
  schumpeter: '熊彼特', nelson_winter: '纳尔逊-温特',
};
function fname(f) {
  if (!f) return f;
  const [p, c] = String(f).split(':');
  if (c) return SCHOOL_ZH[c] || c;
  return FRAME_ZH[f] || SCHOOL_ZH[f] || f;
}

/**
 * 辩驳 —— 问「为什么会有失业」时给的不是一条结论，是几套解释各自的边界。
 *
 * 聊天里不能把六段全倒出来。取法：每方一句主张，加两条最锋利的交锋，收在判断上。
 * 「吃不到什么」在这里被压掉 —— 想看全的走 renderDebate(d) 的完整版。
 */
function renderDebate(st) {
  const { sides, clash, verdict } = st;
  // 五方主张铺开成一整屏就没人看了。压成一行：每方只留最硬的那半句。
  const brief = s => {
    if (!s) return '';
    const i = s.search(/[。；;]/);
    const t = i > 0 ? s.slice(0, i) : s;
    return t.length > 26 ? t.slice(0, 26) + '…' : t;
  };
  const line = Object.entries(sides || {})
    .map(([f, s]) => `${fname(f)}=${brief(s.claim)}`).join(' · ');
  const head = `同一件事，${Object.keys(sides || {}).length} 套解释各占一层：${line}。`;
  const c = (clash || []).slice(0, 1).map(([a, b, p]) => `${fname(a)} 打 ${fname(b)}：${p}`);
  const body = head + (c.length ? '交锋 —— ' + c.join('') : '');
  return verdict ? `${body}【判断·以人为本】${verdict}` : body;
}

function renderCorrespond(st) {
  const { subj, obj, rel, stance, diff, verdict, sides, A, B } = st;
  const first = s => {
    if (!s) return '';
    const i = s.search(/[。；;]/);
    return i > 0 ? s.slice(0, i + 1) : s;
  };
  if (rel === 'same') {
    return `对。${subj}和${obj}是同指，只是叫法不同。${first(diff)}`;
  }
  const head = rel === 'overlap'
    ? `不完全对。${subj}和${obj}覆盖的范围有交叉，但谁都不完全包含谁。`
    : `不对。${subj}和${obj}不是同一个东西的两种叫法 —— 是两个概念各自覆盖同一片现象。`;
  // 多框架条目：按 A/B 各自所属的框架取立场，不写死马克思/西方
  let mine = '', theirs = '';
  if (sides) {
    const fA = Object.keys(sides).find(f => sides[f] === A);
    const fB = Object.keys(sides).find(f => sides[f] === B);
    const sA = fA && stance && stance[fA];
    const sB = fB && stance && stance[fB];
    if (sA) mine = `${fname(fA)}：${first(sA)}`;
    if (sB) theirs = `${fname(fB)}：${first(sB)}`;
  } else {
    // 从哪一侧问，就先给那一侧的立场
    if (stance && stance.marx) mine = `马克思：${first(stance.marx)}`;
    if (stance && stance.west) theirs = `西方：${first(stance.west)}`;
  }
  const body = [head, mine, theirs].filter(Boolean).join('');
  // 判断层必须明示，不能混在记录里 —— 加【】标记，读者一眼能分开
  return verdict ? `${body}【判断·以人为本】${first(verdict)}` : body;
}

function renderInterpret(st) {
  const { subj, obj, role, hit, alt } = st;
  if (hit) return `对。${subj}是${obj}的${role}。`;
  // alt 是完整短语，已经含宾语：「剩余价值的转化形式」，不要再补 obj
  const a = (alt && alt.length) ? alt.join('、') : null;
  return `不对。${subj}不是${obj}的${role}。${a ? `${subj}是${a}。` : ''}`;
}

/**
 * 组成与创造 —— 底层实体的两种关系。
 *   组成：政府是国家的一部分
 *   创造：商品由劳动创造
 * 说不对时要把实际组成列出来，不然只说了「不是」，没说「是什么」。
 */
function renderCompose(st) {
  const { form, subj, obj, hit, parts } = st;
  const list = (parts && parts.length) ? parts.join('、') : null;
  // form 决定说法 —— 「X 是 Y 的一部分」和「X 由 Y 组成」方向相反，
  //   同一个表，两种句式，不能混用模板。
  if (form === 'created-by') {
    if (hit) return `对。${subj}由${obj}创造。`;
    return `不对。${subj}不是由${obj}创造的。${list ? `${subj}由${list}创造。` : ''}`;
  }
  if (form === 'made-up-of') {
    if (hit) return `对。${subj}由${obj}组成。`;
    return `不对。${subj}不是由${obj}组成的。${list ? `${subj}由${list}组成。` : ''}`;
  }
  if (hit) return `对。${subj}是${obj}的一部分。`;
  return `不对。${subj}不是${obj}的一部分。${list ? `${obj}由${list}组成。` : ''}`;
}

function renderHave(st) {
  const { subj, obj, has, val, negated } = st;
  const adj = (x) => (/的$/.test(x) ? x : x + '的');
  // has 是客观结论（这东西到底有没有），negated 是原句问的方向。
  //   两者得分开：原句「没有」而结论「没有」= 对，不能回成「不对」。
  const yes = val ? `${subj}是${adj(val)}。` : '';
  if (negated) {
    return has ? `不对。${subj}有${obj}。` : `对。${subj}没有${obj}。${yes}`;
  }
  return has ? `对。${subj}有${obj}。` : `不对。${subj}没有${obj}。${yes}`;
}

/**
 * 规则 —— 这个概念身上挂着哪些约束。
 *
 *   「分母有什么限制」该答「不能为零」，不该答「没有下位」。
 *   规则在库里一直是完整的（domain_denominator 有 form、有 note，
 *   运算层拿它算定义域），缺的只是它和概念之间那条线。
 *   现在线接上了，出口要把规则本身念出来，不能只念名字。
 */
function renderLaw(st) {
  const { term, rules = [] } = st;
  if (!rules.length) return `${term}：没记过它有什么规则。`;
  const body = rules.map(r => {
    const n = r.note ? r.note.replace(/\s+$/, '') : '';
    const f = r.form ? `（写成式子：${r.form}）` : '';
    if (!n && !f) return `「${r.zh}」这条规则没写说明。`;
    return `「${r.zh}」—— ${n}${f}`;
  }).join(' ');
  return `${term}有一条规矩：${body}`;
}

function renderPropNeg(st) {
  const { subj, obj, val, holds, noAdj } = st;
  const adj = noAdj ? (x) => x : (x) => (/的$/.test(x) ? x : x + '的');
  // 否定成立 → 对。铁不是软的。铁是硬的。
  // 否定不成立 → 不对。铁是硬的。（不再重复「铁不是硬的」，那是把错话又说一遍）
  if (holds) return `对。${judgeNeg(subj, adj(obj))}。${judge(subj, adj(val))}。`;
  return `不对。${judge(subj, adj(val))}。`;
}

function renderMadeOf(st) {
  const c = { subj: st.subj, obj: st.obj, sole: st.sole };
  return seq([PATTERN.notIs(c), PATTERN.madeOf(c), PATTERN.composedOf(c)]);
}

/* ================================================================
 * 问句的八个答法：定义 / 来源 / 关系 / 区别 / 列举 / 用途 / 假设 / 评价
 *
 * 这八个不是「八段写好的话」，是八个句式 —— 和上面的类属、构成、属性一样，
 * 只认结构，不认具体的词。换一个词对，同一个句式照样组得出句子。
 *
 * 为什么收在这里，不在运算层拼串：
 *   进和出是同一套语法的两个方向。一句「商品和货币有什么区别」进来，
 *   认的是「区别」这个句式；一句区别答出去，出的还是这个句式。
 *   句式要是两头各写一遍，改一头、另一头不动，问和答就对不上，
 *   而且出问题时不知道该改哪一头。收在一处，加一个答法只加一条句式。
 *
 * 这一层仍然不记世界概念：进来的都是已经转好的中文，这里只管怎么拼。
 * ================================================================ */

// 句末收口。数据里的 note/plain 是不带句号的短语，拼进句子要补。
const END = x => (/[。！？；]$/.test(x) ? x : `${x}。`);

// 因果边的三种关系。表里记的是英文，说出来得是中文。
const REL_ZH = { produces: '产生', determines: '决定', limits: '压低', converts: '转化为' };
const relZh = r => REL_ZH[r] || r;

/* ---------------- 定义：先说它是什么，再说它归在哪 ---------------- */

/**
 * pick 的推测依据翻成人话。
 *
 * 「人称后缀」这种内部术语不该给读者看 —— 读者要知道的是「凭什么这么推」，
 * 不是内部规则叫什么名字。规则名只对写代码的人有意义。
 */
function viaZh(why) {
  if (/人称后缀/.test(why)) return '尾字是「者/员/家/师/生/匠/手」，按人称后缀';
  if (/处所后缀/.test(why)) return '尾字是「室/房/楼/馆/厅/场/院/园/店/堂」，按处所后缀';
  if (/专名定性/.test(why)) return '它是专名，按后面的类别词';
  if (/唯一候选/.test(why)) return '词表只给了这一个候选';
  if (/最深/.test(why)) return '候选里最深的那一个';
  if (/人工挂载/.test(why)) return '人工挂载';
  return why;
}

function renderDef(st) {
  const { term, note, up, ups, plain, def, shape, how, via, pickZh, left, senses } = st;
  // 同形多义：一个词形对几个义原，各有各的解释。
  //   「分子」是化学里保持物质性质的最小微粒，也是分数线上边那个数 ——
  //   只念 pick 的那一个，读者会以为另一个不存在。几个义项并列摆出来，
  //   不挑一个当「正确答案」，因为词本身就是两个意思。
  if (senses && senses.length > 1) {
    const parts = senses.map((s, i) => {
      const body = s.note ? s.note.replace(/\s+$/, '') : '没存过解释';
      const where = s.up ? `（归在「${s.up}」之下）` : '';
      return `${'①②③④⑤⑥'[i] || (i + 1) + ')'} ${body}${where}`;
    });
    return `${term}有两个意思 —— ${parts.join('　')}`;
  }
  // 图形：定义就是构成条件 —— 从哪个图形出发、再加什么。
  //   这比 note 本质：note 里「四个角都是直角的平行四边形」把推论结果写出来了，
  //   可定义只要说「在平行四边形上加一个直角」—— 平行四边形的对角相等、邻角互补，
  //   一个直角推得出四个直角。note 是打补丁，条件式才是定义本身。
  //   所以这里不再让 note 顶替定义，它降级成后面的「补充」。
  if (shape) {
    const items = (shape.add || []).map(a => a.on || (a.n > 1 ? `${a.n}个${a.s}` : a.s));
    const out = [];
    if (!items.length) out.push(`${term}：没存过它的构成条件。`);
    else if (shape.base) out.push(`${term}：在「${shape.base}」的基础上，${items.join('，')}。`);
    else out.push(`${term}：由${items.join('、')}围成。`);
    // 双父图形的另一条路 —— 正方形不只是「矩形加邻边相等」，
    //   「菱形加一个直角」一样是它。只讲一条，读者会以为另一条不成立。
    for (const alt of (shape.alts || [])) {
      const ai = (alt.add || []).map(a => a.on || (a.n > 1 ? `${a.n}个${a.s}` : a.s));
      if (ai.length) out.push(`换个说法也一样：在「${alt.base}」的基础上，${ai.join('，')}。`);
    }
    // note 的第一句常是把定义复述一遍（「四个角都是直角的平行四边形。」）——
    //   条件式已经说了「在平行四边形上加一个直角」，再念一遍就是啰嗦。
    //   剥掉这句，留下真正补充的东西：性质、辨析、易混点。这才是补丁该有的样子。
    if (note) {
      let rest = note;
      const dot = rest.indexOf('。');
      if (dot > 0 && shape.base && rest.slice(0, dot).includes(shape.base)) {
        rest = rest.slice(dot + 1).trim();
      }
      if (rest) out.push(`补充：${END(rest)}`);
    }
    return out.join('');
  }
  // def 是课本/资料里的原文定义，note 是我自己的判断说明。
  //   说「X 是什么」时要的是前者 —— 把 note 念出来，等于把批注当定义。
  const body = def || note;
  // 没有解释、只有分类位置 —— 退一步说它归在哪。
  //   机器没写过解释，可它在器具之下，这个位置本身就是一条定义。
  if (!body) {
    if (!up) return `${term}：没存过它的解释，也说不出它归在哪。`;
    // 推测出来的归属要说明是推的 —— 「老师：动物的一种」读起来像断言，
    //   其实只是「尾字是师，按人称后缀推成人」之后再往上找了一层。
    return via
      ? `${term}：库里没有它自己的定义。${viaZh(via)}推的，它算「${pickZh || up}」，往上归在「${up}」之下 —— 这两步都是推的。`
      : `${term}：${up}的一种。`;
  }
  // 定义不是这个词自己的，就不能挂在它头上。
  //   「老师：人是社会角色……」读者会以为老师在说自己是社会角色。
  //   得先说明这段是哪个义原的说法，再说内容。
  const out = [via
    ? `${term}：库里没有它自己的定义。${viaZh(via)}推的，它算「${pickZh || '?'}」—— 下面是那个义原的说法，不是「${term}」自己的：${END(body)}`
    : `${term}：${END(body)}`];
  // 双父要说两条 —— 「正方形归在矩形之下」少了一半，它同时也是菱形。
  const list = (ups && ups.length) ? ups : (up ? [up] : []);
  // 定义不是这个词自己的时候，这个 up 也不是它的 up —— 是 pick 那个义原的。
  //   「老师：……归在动物之下」读起来像老师在动物之下。
  //   得说清是「人」往上归在动物之下。
  if (list.length) {
    out.push(via
      ? `「${pickZh || term}」往上归在${list.map(u => `「${u}」`).join('')}之下。`
      : `归在${list.map(u => `「${u}」`).join('')}之下。`);
  }
  // 判断节点上的分歧 —— 左右脑一起看，看法不一样就摆出来。
  //   不替右脑改判：左脑的召回（向量那一层）说不出为什么，
  //   拿它推翻右脑，就是用猜测替换判断。
  //   也不瞒着：读者有权知道两个脑子在这一步没对上。
  if (left && left.agree === false) {
    const near = (left.near || []).slice(0, 3).map(x => x.zh).join('、');
    out.push(`左脑另外看了一眼：它把「${term}」判成${left.cls}${near ? `，这一带是${near}` : ''} —— 不在「${pickZh || '?'}」上。判断仍按上面那个走，分歧摆在这儿。`);
  }
  if (plain) out.push(`一句话：${END(plain)}`);
  // 用法：代码里怎么用它。
  //   有 demo 就念那一步 —— 不是描述它，是它真的在那一步跑过。
  //   没有 demo 就念代码里那句话，并明说没有能跑的实例。
  if (how) {
    if (how.demo && how.demo.step) {
      const s = how.demo.step;
      out.push(`怎么用：拿 ${how.demo.input} 跑，${END(s.why)}${s.expr ? `（${s.expr}）` : ''}`);
    } else if (how.what) {
      out.push(`怎么用：${how.in || ''}${how.where ? ` ${how.where}` : ''} 说的是「${String(how.what || '').replace(/。$/, '')}」。没有能跑的实例，只有这一句。`);
    }
  }
  return out.join('');
}

/* ---------------- 来源：因果表里谁指向它 ---------------- */

function renderSrc(st) {
  const { term, sources = [], creators = [], causalTotal } = st;
  if (sources.length) {
    const heads = [...new Set(sources.map(s => s.from))];
    const body = sources
      .map(s => `${s.from}${relZh(s.rel)}${s.to} —— ${END(s.why)}`)
      .join('');
    return `${term}从${heads.join('、')}来。${body}`;
  }
  if (creators.length) return `${term}由${creators.join('、')}造出来。`;
  return `因果表 ${causalTotal} 条里没有指向「${term}」的边，创造表里也没有 —— 我推不出它从哪来。`;
}

/* ---------------- 关系：一条一条摆，有哪条说哪条 ---------------- */

function renderRel(st) {
  const { a, b, items = [], lca, pathA, pathB, carryTotal, causalTotal } = st;
  const lines = items.map(it => {
    switch (it.kind) {
      case 'carry':       return `${it.from}是${it.to}的${it.role || '一环'}。${it.why || ''}`;
      case 'causal':      return `${it.from}${relZh(it.rel)}${it.to} —— ${it.why}`;
      case 'isa':         return `${it.sub}是${it.sup}的一种。`;
      case 'creation':    return `${it.made}由${it.by}创造。`;
      case 'composition': return `${it.part}是${it.whole}的一部分。`;
      // 走一跳：机器不是资本，机器是固定资本的载体，固定资本在资本之下。
      //   直连没有时，这一跳就是关系本身，得把中间那根说清楚。
      case 'via':         return `${it.from}是${it.to}的${it.role || '一环'} —— 通过${it.mid}。${it.why || ''}`;
      default:            return '';
    }
  }).filter(Boolean);
  if (lines.length) return [...new Set(lines)].join(' ');
  return `${a}和${b}之间没有直接的关系边 —— carry 边 ${carryTotal} 条、因果 ${causalTotal} 条都查过了。${
    lca ? `它们在「${lca}」这儿分两支：${a}走${pathA}，${b}走${pathB}。` : '分类树上也没有共同上位。'}`;
}

/* ---------------- 区别：找分叉点，各给一条路 ---------------- */

function renderDiff(st) {
  const { a, b, lca, pathA, pathB, chainA, chainB, plainA, plainB, sibling,
          onlyA, onlyB, shared } = st;
  // 图形的区别在条件里，不在树的路径上。
  //   两条都写着，才叫「区别」—— 只说一边等于只说了一半。
  if (onlyA || onlyB) {
    // 边论条、平行论组、角论个 —— 「多 1 个边」是机器话，「多一条边」才是人话。
    const UNIT = { '边': '条', '平行': '组', '相等': '组', '角': '个' };
    const u = z => UNIT[z] || '个';
    // 有 on 就照定义原话说 —— 「多一条：有一个角是直角」比「多 1 个直角」清楚。
    const txt = x => {
      if (x.on && !x.more) return `多一条：${x.on}`;
      // 数差要带数字，「多组平行」读不出多几组。
      if (x.more) return `多${x.n}${u(x.zh)}「${x.zh}」`;
      return `多${u(x.zh)}「${x.zh}」`;
    };
    // 封闭这种没有量词，说「个「封闭」」是机器话，直接说「封闭」。
    const sh = x => (UNIT[x.zh] ? `${x.n}${u(x.zh)}「${x.zh}」` : x.zh);
    const out = [];
    if (onlyA && onlyA.length) out.push(`${a}比${b}${onlyA.map(txt).join('，')}`);
    if (onlyB && onlyB.length) out.push(`${b}比${a}${onlyB.map(txt).join('，')}`);
    // 「两条共有的」是写死的，只差一个条件的时候读起来别扭 —— 按数量说。
    const same = (shared && shared.length)
      ? `共有的：${shared.map(sh).join('、')}。`
      : '';
    if (!out.length) return `${a}和${b}的条件完全一样 —— 分不出区别。${same}`;
    return `${out.join('；')}。${same}`;
  }
  const tail = [];
  if (plainA) tail.push(`${a}是${plainA}`);
  if (plainB) tail.push(`${b}是${plainB}`);
  const t = tail.length ? END(tail.join('；')) : '';
  // 兄弟节点：分叉点紧贴在上位，两条路径都只剩自己。
  //   绝对贫困和相对贫困都在「穷」之下，说「绝对贫困走绝对贫困」等于没说。
  //   它们的分歧不在树上的位置，在各自的规定性上，所以改用 plain 对比。
  if (sibling) return `${a}和${b}是「${lca}」下的两支，分类树上分不出来。${t}`;
  if (lca) return `${a}和${b}在「${lca}」这儿分开：${a}走${pathA}，${b}走${pathB}。${t}`;
  return `${a}和${b}在分类树上没有共同上位：${a}走${chainA}，${b}走${chainB}。${t}`;
}

/* ---------------- 承载：按角色归类，并列用顿号 ---------------- */

function carryText(carry) {
  const m = {};
  for (const c of carry) (m[c.as || '相关'] = m[c.as || '相关'] || []).push(c.b);
  return Object.entries(m).map(([r, xs]) => `${r}：${[...new Set(xs)].join('、')}`).join('；');
}

/* ---------------- 列举：往下分了几支，加它承载什么 ---------------- */

function renderList(st) {
  const { term, kids = [], carry = [] } = st;
  if (!kids.length && !carry.length) {
    return `${term}在分类树上没有下位，也没有承载关系 —— 没再往下细分。`;
  }
  const out = [kids.length
    ? `${term}的下位有：${kids.join('、')}。`
    : `${term}在分类树上没有下位 —— 没再往下细分。`];
  if (carry.length) out.push(`它承载的${carryText(carry)}。`);
  return out.join('');
}

/* ---------------- 用途：从它承载什么反推 ---------------- */

function renderUse(st) {
  const { term, carry = [] } = st;
  return `${term}的用处得从它承载什么看：${carryText(carry)}。`;
}

/* ---------------- 假设：拿掉它，断掉哪几条 ---------------- */

function renderCond(st) {
  const { term, outs = [], causalTotal } = st;
  if (!outs.length) {
    return `「${term}」在因果表 ${causalTotal} 条里没有出边，推不出拿掉它会断什么。`;
  }
  return `拿掉${term}，这几条就断了：${outs.map(e => `${e.from}${relZh(e.rel)}${e.to}`).join('；')}。`;
}

/* ---------------- 干预：do(X) 之后 Y 变不变 ---------------- */

/**
 * 干预结果的三种说法。
 *
 * 这里最要紧的是把「相关」和「效应」分开说 ——
 *   图上爬得到路不等于干预有效，如果那条路是共同原因造成的，
 *   砍掉入边就没了。反过来，砍完还有路才是真效应。
 */
function renderDoEffect(st) {
  const { doRes, G, x, y, kind } = st;
  if (!doRes || !G) return '';
  if (kind === 'direct') {
    const path = (doRes.path && doRes.path.length) ? renderPath(G, doRes.path) : '';
    const rev = (doRes.path || []).some(e => e.rel === 'limits');
    const out = [rev ? `动${x}，${y}会往反方向动。` : `动${x}，${y}会跟着动。`];
    if (path) out.push(`路径：${path}。`);
    const cut = (doRes.cut || []).map(c => `${G.zh(c.from)}→${x}`);
    if (cut.length) out.push(`切断的入边：${cut.slice(0, 4).join('、')}。`);
    const bd = (doRes.backdoor || []).map(b => G.zh(b.z));
    if (bd.length) {
      out.push(`干预前${x}和${y}有共同原因（${bd.slice(0, 3).join('、')}），那些路径随入边一起断了 —— 这条是真效应，不是相关。`);
    }
    return out.join('\n   ');
  }
  if (kind === 'confound') {
    const out = [`动${x}，${y}不会跟着动。`];
    out.push(`图上看着有关系，可切断入边之后就没了 —— 这条相关全部来自共同原因。`);
    const bd = (doRes.backdoor || []).map(b => G.zh(b.z));
    if (bd.length) out.push(`共同原因：${bd.slice(0, 3).join('、')}。`);
    return out.join('\n   ');
  }
  return `图上没有${x}到${y}的路 —— 这两者本来就没有因果关系，谈不上动一个另一个跟着动。`;
}

/**
 * 反事实的两种结论。
 *
 * 必要：Y 的源头全在 X 这一条线上，没有 X 就没有 Y。
 * 替代：砍掉 X 以后 Y 还有别的源头，指出是哪条。
 *
 * 说「源头只有……这一条线」而不是「X 是唯一原因」——
 *   图上能算出来的只是「没有别的源供给它」，那是结构判断，
 *   不是「X 是 Y 的全部原因」那种形而上断言。
 */
function renderCounterfact(st) {
  const { cfRes, G, x, y, kind } = st;
  if (!cfRes || !G) return '';
  if (kind === 'none') {
    return `图上没有${x}到${y}的路 —— 谈不上「没有${x}，${y}还在不在」。`;
  }
  if (kind === 'necessary') {
    // 这里说的是「Y 的每一条来路都要过 X」，不是「X 是唯一源头」。
    //   图上能算出来的只有前者 —— 后者是形而上断言，图给不了。
    //   roots 是爬到根的那些源头，它们各自的路都过 X，所以不能把它们
    //   串成「这一条线」；那是四个不同的源头，只是都经过 X 这一个口子。
    //   只有 same（等价组）才配说「同一个位置的另一种叫法」。
    //   按节点 ID 过滤掉 X 自己 —— 按中文过滤会漏：X 可能走别名
    //   （「土地私有」），而 same 里存的是规范名（「土地所有权」），
    //   同一个节点被当成两个，冒出「土地所有权是土地私有的另一种叫法」。
    const same = [...new Set((cfRes.same || []))]
      .filter(k => k !== cfRes.X)
      .map(k => G.zh(k));
    const out = [`${y}不存在。`];
    out.push(`${y}的每一条来路都要经过${x} —— 断掉它，就没有别的口子供给了。`);
    if (same.length) {
      out.push(`${same.join('、')}是同一个位置的另一种叫法，一起断。`);
    }
    return out.join('\n   ');
  }
  const alts = (cfRes.alive || []).map(a => ({ root: G.zh(a.root), path: renderPath(G, a.path) }));
  const out = [`${y}还在。`];
  out.push(`砍掉${x}以后，${y}还有别的源头：`);
  for (const a of alts.slice(0, 2)) out.push(`${a.root} —— ${a.path}`);
  if (alts.length > 2) out.push(`另外还有 ${alts.length - 2} 条，都是同一件事的不同走法。`);
  const dead = [...new Set((cfRes.dead || []).map(k => G.zh(k)))];
  if (dead.length) out.push(`断掉的是${dead.join('、')}这一条。`);
  return out.join('\n   ');
}

/**
 * 谱系：X 从哪来。
 *
 * 和反事实是两种问法，所以是两套话：
 *   反事实说「砍掉它还在不在」，谱系说「它是从什么长出来的」。
 *   混着说会出「非欧几何不依赖第五公设之争所以它没有来路」这种废话。
 *
 * 三条规矩：
 *   一、两个起点合并时，各自那一步的 why 都要说 —— 只报一个等于说另一边没贡献。
 *       解析几何要是只谢几何不谢代数，那是把笛卡尔的功劳记错了一半。
 *   二、重塑单独说，不混进来路。「拓扑学后来改写了数学分析」不等于
 *       「数学分析是拓扑学生出来的」。
 *   三、短路径优先展示，但要报总数 —— 只报最短的三条会让人以为来路就这么点。
 */
export function renderLineage(G, r) {
  if (!r || r.kind !== 'lineage') return '';
  const X = G.zh(r.X);
  const whyOf = (a, b) => {
    const es = ((G.lin && G.lin.get(a)) || []).filter(e => e.to === b && e.rel === 'spawns');
    return es.length ? es[0].why : '';
  };
  const out = [];
  const real = r.merged.filter(m => m.path.length > 1);
  if (!real.length) {
    out.push(`${X}是图上最靠前的源头 —— 没有比它更早的东西能追。`);
  } else {
    out.push(`${X}不是凭空来的，能追到的来路有 ${real.length} 条：`);
    for (const m of real.slice(0, 3)) {
      const head = m.heads.map(h => G.zh(h)).join(' + ');
      const rest = m.path.slice(1).map(k => G.zh(k)).join(' → ');
      out.push(`${head} → ${rest}`);
      if (m.heads.length > 1) {
        for (const h of m.heads) {
          const w = whyOf(h, m.path[1]);
          if (w) out.push(`  ${G.zh(h)}：${w}`);
        }
      } else {
        const w = whyOf(m.path[m.path.length - 2], r.X);
        if (w) out.push(`  ${w}`);
      }
    }
    if (real.length > 3) out.push(`另有 ${real.length - 3} 条更长的来路。`);
  }
  if (r.down && r.down.length) {
    out.push(`它催生了：${r.down.map(d => G.zh(d.node)).join('、')}。`);
  }
  if (r.reshapedBy && r.reshapedBy.length) {
    out.push(`${r.reshapedBy.map(d => G.zh(d.node)).join('、')}后来改写过它 —— 那是重塑，不是它的来路。`);
  }
  if (r.reshapedOf && r.reshapedOf.length) {
    out.push(`它也改写过：${r.reshapedOf.map(d => G.zh(d.node)).join('、')}。`);
  }
  return out.join('\n   ');
}

/**
 * 归属：X 算哪一科。
 *
 * 和谱系分开渲染，因为读者会混淆 ——
 *   「从哪来」是历史，「属于哪一科」是分类。同一个答案可能是两回事，
 *   也可能不是：求导从数学分析严格化来，也归数学分析，纯属巧合。
 *   渲染时把「往上追」的路径摊开，读者自己能看见它是靠哪条 up 链归过去的。
 */
export function renderBranch(G, r) {
  if (!r || r.kind !== 'branch') return '';
  const X = G.zh(r.X);
  // 问句问的是分科，可这个词不在分科表里。
  //   不能说「它不属于某科」—— 那是 cross 的含义（数学概念，各科共用）。
  //   这里的实情是：它压根不是数学概念，分科这件事对它不成立。
  if (r.unknown) {
    return `${X}不在数学分科表里 —— 分科这件事对它不成立，它可能不是数学概念。`;
  }
  if (r.cross) {
    return `${X}不属于任何单一分科 —— ${r.why || '它是各分支共用的基础对象。'}`;
  }
  const B = G.zh(r.branch);
  if (r.self) {
    return `${X}本身就是数学的一个分科 —— 它下面是别的概念，它自己不再往上归。`;
  }
  const out = [`${X}属于${B}。`];
  if (r.path.length > 2) {
    out.push(`往上追：${r.path.map(k => G.zh(k)).join(' → ')}。`);
  } else {
    out.push(`它的上一级就是${B}，再往上是数学对象。`);
  }
  if (r.alts && r.alts.length) {
    if (r.via === 'lineage') {
      out.push(`它同时催生了${r.alts.map(k => G.zh(k)).join('、')} —— 同一个问题开出两科，不是二选一。`);
    } else {
      out.push(`另有说法归${r.alts.map(k => G.zh(k)).join('、')} —— 同一个概念在不同分科里都站得住，不是矛盾。`);
    }
  }
  return out.join('\n   ');
}

/**
 * 跨领域：物理和数学在哪一处接上。
 *
 * 不写「A 属于 B」—— 简谐运动不属于数学，它是物理对象。
 *   写的是「物理要算什么、数学给什么、为什么能接上」三件事。
 *   只说前两件是并置，说了第三件才是桥。
 */
const CROSS_REL = {
  solved_by: '数学来解',
  form_is: '形式就是',
  uses: '直接调用',
  constant_from: '常数来自',
};

export function renderCross(G, r) {
  if (!r || r.kind !== 'cross') return '';
  const X = G.zh(r.X);
  const out = [];
  const seen = new Set();
  for (const l of r.links) {
    const O = G.zh(l.other);
    if (seen.has(O)) continue;
    seen.add(O);
    const tag = CROSS_REL[l.rel] || l.rel;
    out.push(`· ${O}（${tag}）：${l.why}`);
    if (l.source) out.push(`    出处：${l.source}`);
  }
  const head = r.side === 'phys'
    ? `${X}和数学的接点有 ${out.filter(x => x.startsWith('· ')).length} 处：`
    : `${X}在物理里的接点有 ${out.filter(x => x.startsWith('· ')).length} 处：`;
  return head + '\n   ' + out.join('\n   ');
}

/**
 * 数学形式：这条关系落在哪一类数学结构上。
 *
 * 和 renderCross 的分工 ——
 *   cross 讲的是「两门课为什么能接上」，一段话，给人理解用。
 *   mathform 讲的是「这个式子的形状是什么」，一个名字，能拿去查、能拿去聚类。
 *   同一个简谐运动，两条法则给出两个结构名：位移随时间→余弦，加速度随位移→微分方程。
 *   不是两个接点，是同一件事的两种写法 —— 一条说结果长什么样，一条说它怎么来的。
 */
export function renderMathForm(G, r) {
  if (!r || r.kind !== 'mathform') return '';
  const X = G.zh(r.X);

  // 三、数学结构 → 谁在用它。
  if (r.dir === 'math') {
    const out = r.rows.map(w => {
      const phys = (w.phys || []).map(k => G.zh(k)).filter(Boolean).join('、');
      return `· ${G.zh(w.law)}：${w.form}${phys ? `（属于${phys}）` : ''}`;
    });
    return `${X}在物理里的关系式有 ${out.length} 条：\n   ` + out.join('\n   ');
  }

  // 一、单条法则 —— 直接报结构。
  if (r.dir === 'law') {
    const w = r.rows[0];
    return `${G.zh(w.law)}的关系式是 ${w.form}，数学上属于${w.mathZh}。`;
  }

  // 二、物理概念 —— 名下几条法则，各落一个结构。
  //   同一个结构出现两次就合并：简谐运动的周期和单摆周期都是开方，
  //   报两遍「开方」是噪声，它们本来就是同一类关系换了个参数。
  const byMath = new Map();
  for (const w of r.rows) {
    if (!byMath.has(w.math)) byMath.set(w.math, { zh: w.mathZh, items: [] });
    byMath.get(w.math).items.push(w);
  }
  const out = [];
  for (const [k, v] of byMath) {
    const items = v.items.map(w => `${G.zh(w.law)}（${w.form}）`).join('、');
    out.push(`· ${v.zh}：${items}`);
  }
  const n = byMath.size;
  return `${X}的关系式有 ${r.rows.length} 条，落在 ${n} 类数学结构上：\n   ` + out.join('\n   ');
}

/**
 * 力学总账：38 条法则，数学结构几类。
 *
 * 这个数字本身就是结论 ——
 *   看着是 38 条互不相干的定律，数学上只有 11 类，
 *   而正比 + 二次 + 一次三类就占了六成。
 *   「物理定律很多」是错觉：换的是量的名字，不是关系的形状。
 */
export function renderCensus(G, r) {
  if (!r || r.kind !== 'census') return '';
  const top3 = r.rows.slice(0, 3).reduce((s, x) => s + x.n, 0);
  const pct = Math.round(top3 / r.total * 100);
  const out = r.rows.map(x => `· ${x.zh}：${x.n} 条`);
  return `力学 ${r.total} 条法则，数学结构只有 ${r.kinds} 类（前三类占 ${pct}%）：\n   `
    + out.join('\n   ')
    + `\n\n看着是几十条互不相干的定律，数学上换的只是量的名字，不是关系的形状。`;
}

/**
 * 区别：两个义原在哪一分岔。
 *
 * 不写「A 不是 B」—— 那只是否定，没说出分岔在哪。
 * 写的是「同一件事在哪个位置分成两条路」：质量和重量都描述物体，
 * 但一个随位置不变、一个随 g 变，单位也不同（千克 vs 牛顿）。
 * 这一个分岔点决定了后面所有题的对错。
 */
export function renderContrast(G, r) {
  if (!r || r.kind !== 'contrast') return '';
  const A = G.zh(r.A), B = G.zh(r.B);
  const seen = new Set();
  const out = [];
  for (const p of r.parts) {
    const t = p.text;
    if (seen.has(t)) continue;
    seen.add(t);
    out.push(t);
  }
  return `${A}和${B}的区别：\n   ` + out.join('\n   ');
}

/**
 * 太阳系：一颗行星绕太阳。
 *
 * 报三样东西，缺一样都不算说清：
 *   ① 数 —— 算出来的周期、速度
 *   ② 链 —— 走了哪几条法则，每步得多少（让人能顺着复算）
 *   ③ 对 —— 观测值是多少，差多少
 *
 * 为什么必须报「对」这一栏：太阳系没人拿尺子量过，唯一的验收标准就是跟观测比。
 *   只报算出来的数，读者无从判断它是不是编的。
 * 为什么必须报「链」：只说「周期 365 天」，看不出是算的还是抄的。
 *   链摆出来，四步全是库里的法则，才算数。
 */
export function renderSolar(G, r) {
  if (!r || !r.ok) return '';
  const R = r.result || {};
  const law = (r.steps || []).filter(s => s.lawId);
  const chain = law.map(s => `${s.lawZh}（${s.form}）`).join(' → ');

  const kmh = v => (v / 1000).toFixed(2);
  const body = [
    `引力 ${fmtSci(R.F)} N`,
    `公转速度 ${kmh(R.v)} km/s`,
    `周期 ${R.T_d.toFixed(1)} 天`,
  ].join(' → ');

  let out = `${r.planetZh}绕${r.sunZh}：${body}。\n   走的法则：${chain} —— 四条，一条新的都没加。`;

  if (r.check && r.check.measured != null) {
    const e = r.check.err_pct;
    const sign = e >= 0 ? '+' : '';
    out += `\n   观测 ${r.check.measured} 天，差 ${sign}${e.toFixed(3)}%。`;
    if (Math.abs(e) > 0.05) {
      // 误差不来自偏心率 —— 开普勒第三定律对椭圆也成立，只要 r 取半长轴。
      //   真正决定误差的是：a 取的是不是半长轴、周期里用 M 还是 M+m。
      //   这条以前写成「偏心率越大差得越多」，被数据推翻过：水星偏心率最大、误差最小。
      out += `\n   偏差不来自偏心率（开普勒第三定律对椭圆也成立，只要 r 取半长轴）——`
        + `\n   来自两件事：a 取的是不是半长轴，周期里用的是 M 还是 M+m。`;
    }
  }

  // 行星质量约掉这件事，是这条链里唯一一条「不看数字也能学到」的结论。
  out += `\n   注意：行星质量在力的层面被约掉了（GMm/r² = mv²/r ⇒ v = √(GM/r)）——`
    + `\n   公转快慢只跟太阳质量和轨道半径有关，跟行星自己多重无关。`
    + `一颗螺丝钉和一个木星在同一条轨道上跑得一样快。`
    + `\n   但周期里它回来一点点：用的是 M+m，木星那一档差 0.048%。`;

  return out;
}

/** 科学计数法，只给三位有效数字 —— 天文数字写成整数没人读得出来。 */
function fmtSci(x) {
  if (x == null || !Number.isFinite(x)) return '—';
  const a = Math.abs(x);
  if (a >= 1e4 || a < 1e-2) {
    const e = Math.floor(Math.log10(a));
    return `${(x / Math.pow(10, e)).toFixed(3)}×10^${e}`;
  }
  return String(Number(x.toPrecision(4)));
}

/** 反事实的变量没落在图上 —— 缺的是变量，不是推理。 */
function renderCfMiss(st) {
  const { x, y, side } = st;
  if (side === 'x') {
    return `「${x}」不在因果图里 —— 推不出没有它会怎样。${
      y ? `后半句的${y}图里有，缺的是被否掉的那一头。` : ''}`;
  }
  return `「${y}」不在因果图里 —— 拿不出它作为观察对象，推不出${x}不成立时它还在不在。`;
}

/** 干预变量没落在图上 —— 缺的是变量，不是动词。 */
function renderDoMiss(st) {
  const { x, y, side } = st;
  if (side === 'x') {
    return `「${x}」不在因果图里 —— 推不出动它会怎样。${
      y ? `后半句的${y}图里有，缺的是被干预的那一头。` : ''}`;
  }
  return `「${y}」不在因果图里 —— 拿不出它作为观察对象，推不出${x}动它会不会跟着变。`;
}

/* ---------------- 评价：说清这不是缺数据，是问错了题 ---------------- */

function renderEval(st) {
  const { term } = st;
  return `「${term}」好不好不是事实属性。我能说它是什么、它和什么有关系，说不出它该不该被赞成 —— 这类问题没有事实答案，不是数据没建。`;
}

/* ---------------- 答不上：说清断在哪一步 ---------------- */

/* ---------------- 为什么说 X 是 Y：把步骤摊开 ---------------- */

// 手写规则系统最要紧的一条：结论之外，得说得清怎么来的。
//   只答「是」，跟背书没区别 —— 你知道答案，但不知道它是怎么连上的。
//   所以这里把每一步都列出来，并且标出这一步靠的是哪条规则：
//   全走「直接父」的链是硬的，混了「传递」「别名」的就得说清楚。
const RULE_ZH = { R0: '自己', R1: '直接父', R2: '领域归属', R3: '传递', R4: '别名' };

function renderWhyIsA(st) {
  const { a, b, ok, steps } = st;
  if (!ok || !steps || !steps.length) {
    return `${a}不是${b} —— 这个判断不成立，说不出步骤。`;
  }
  const lines = steps.map((s, i) => `${i + 1}. ${s.from} › ${s.to}（${RULE_ZH[s.rule] || s.rule}）`);
  // 全走直接父的，说清楚这条链是硬的；混了别的，说明软在哪。
  const kinds = [...new Set(steps.map(s => s.rule))];
  let tail;
  if (kinds.length === 1 && kinds[0] === 'R1') {
    tail = '每一步都是直接父，这条链是硬的 —— 不靠传递，也不靠换名字。';
  } else if (kinds.includes('R2')) {
    tail = '这里靠的是领域归属，不是上下位 —— 说的是它属于这个学科，不是它是这个学科的一种。';
  } else if (kinds.includes('R4')) {
    tail = '中间换过一次名字 —— 同一个位置有两种叫法，链是接在另一个名字上的。';
  } else {
    tail = '中间有传递出来的步 —— 那几步没有直接边，是顺着链推的。';
  }
  return `${a}是${b}，一共 ${steps.length} 步：\n${lines.join('\n')}\n${tail}`;
}

/* ---------------- 走一遍，带刹车 ---------------- */

// 「资本循环怎么走」问的是路径。走的时候必须带刹车 —— 有环的图上
//   一路走到底会转圈，转下去没有新信息。停在哪、为什么停，都得说出来：
//   静默停跟没停一样，听的人会以为走到头了。
function renderWalk(st) {
  const { term, path, stopped } = st;
  const line = path.join(' → ');
  if (stopped === 'repeat') {
    return `${term}这么走：${line}。`
      + `转了两整圈，第三次回到「${path[path.length - 1]}」我停了 —— 再走不会多出信息。`;
  }
  if (stopped === 'end') {
    return `${term}这么走：${line}。走到「${path[path.length - 1]}」就断了，没有下一段。`;
  }
  return `${term}这么走：${line}。走了两百步还没撞上重复，我强行停了 —— 这张图有问题。`;
}

/* ---------------- 结构性质：有环就没有起点 ---------------- */

// 「资本循环有起点吗」问的不是拥有。资本循环不是人，没资格当 own 的施事。
//   问的是它在因果图上有没有回路 —— 有回路，就走不出一个「最前面」。
//   这条结论不是从哪条记录里读的，是图的形状算出来的。
function renderCycle(st) {
  const { term, cycle, want, isProcess } = st;
  // 不是过程的东西，问它起点是范畴错 —— 「剩余价值有起点吗」问错了，
  //   不是「有」，也不是「没有」。答「有起点」比不答更糟：它会让人以为
  //   这问题本身成立，只是答案碰巧是「有」。
  if (!isProcess) return `「${term}」不是一个过程 —— 它没有阶段，谈不上${want}。这个问题问错了对象。`;
  if (cycle && cycle.length) {
    return `没有${want} —— ${term}是一条回路：${cycle.join(' → ')}。`
      + `顺序是有的，${cycle[0]}之后才是${cycle[1]}，不能颠倒；可它转一圈回到原处，`
      + `所以你从哪一段进都能绕回来。顺序有，${want}没有 —— 这两件事不矛盾。`;
  }
  return `有${want} —— ${term}不在任何回路上，沿着边走能走到头。`;
}

/**
 * 库里没有这个词的义原 —— 如实说，不拿别人的定义冒充。
 *
 * 为什么非要有这一句：
 *   以前遇到库里没有的词，pick 会按「最深」或「唯一候选」硬挑一个，
 *   然后 defOf 把那个义原的定义念出来。
 *   「分母」被挑成「符号」，答成「语言是符号系统」；
 *   「坐标」被挑成「图像」，答成「信息的一种」。
 *   读者看到的是一个说得通的答案，可它答的不是问的那个词。
 *   这种错比「答不上」坏得多 —— 答不上读者知道要补数据，
 *   答错了读者会当成真的记住。
 */
function renderNoExact(st) {
  const { term, roughZh } = st;
  if (!roughZh || roughZh === term) {
    return `${term}：库里没有这个词的义原，词表也查不到候选。要说它是什么，得先把它建进库。`;
  }
  // 词表给的候选就是上位类 —— HowNet 的 DEF 本来就是上位概念。
  //   可候选本身可能是错的：「苹果 → 水果」对，「坐标 → 图像」错。
  //   两者在数据上长得一模一样（都是 base 层、都只有一个候选），分不出来。
  //   试过用左脑的粗分类来分，也不行 —— 左脑只覆盖数学层，
  //   「苹果」这种词它判成抽象类，跟「水果」不同类，等于把对的判成错的。
  //
  //   所以不替词表背书，也不把线索扔掉：说清楚这条是谁给的、我核没核过。
  //   读者看到「坐标归在图像之下」自己就知道不对，看到「苹果归在水果之下」
  //   自己就知道对 —— 这个判断他做得比我准。
  return `${term}：库里没有这个词的义原。词表把它归在「${roughZh}」之下 —— 这一条是词表给的，我没核过。`;
}

/**
 * 左脑接管：右脑判不了，由左脑给可能性。
 *
 * 为什么不是「右脑说完不知道、左脑补一句」：
 *   那是把左脑当附注。可左脑管的本来就是另一件事 ——
 *   右脑管确定性（是/不是/归在哪），左脑管可能性（可能是哪一类、可能像谁）。
 *   两条路并列。右脑判不了，就该整条路让出来，而不是留半句话占着位置。
 *
 * 为什么要把可能性摆成单子：
 *   压成一句话，「可能性」就退化成「一条提示」，读者拿到的还是点不是面。
 *   摆成单子，读者能自己看：大类是什么、同类有谁、哪条有据、哪条没据。
 */
export function renderPossibility(st) {
  const { term, cls, axisZh, value, near = [], roughZh } = st;
  const out = [`${term}：判不了它是什么 —— 库里没有这个词的义原。`];

  if (cls) {
    out.push('');
    out.push('左脑给的可能性：');
    const sign = value > 0 ? '+' : '';
    out.push(`· 大类是「${cls}」（${axisZh} ${sign}${value.toFixed(1)}）—— 该往这个区域找`);
    if (near.length) out.push(`· 这一带最近的是：${near.map(x => x.zh).join('、')}`);
    const solid = near.filter(x => x.solid);
    if (solid.length) {
      // 有据的只说第一条 —— 说多了读者会以为每条都有据
      out.push(`· 其中「${solid[0].zh}」共用字，这一条能指出来；其余是坐标算的，说不出为什么`);
    } else {
      out.push('· 全是坐标算的，左脑说不出为什么是它们 —— 只能说「在这一带」，不能指到某一个');
    }
  }

  out.push('');
  if (roughZh && roughZh !== term) {
    out.push(`词表另外把它归在「${roughZh}」之下，这一条我没核过。`);
  } else {
    // 词表连候选都没给 —— 也要说，不然读者不知道是「没查」还是「查了没有」。
    out.push('词表也查不到候选。');
  }
  return out.join('\n');
}

function renderAskFail(st) {
  const { kindZh } = st;
  return `这句在问${kindZh}。剥掉问句词之后读不出一个完整判断，答不上。`;
}

/* ---------------- 只判了一半：判完挂一句「问的那一层没有」 ---------------- */

// 括号里那一句是「你问的那层没答，只答了底下那层」。
//   不用句号断开，是为了让读者一眼看出这是附注不是结论。
function renderAskTail(st) {
  const { body, tail } = st;
  return `${body}（${tail}）`;
}

/* ---------------- 属性没记：不是不成立，是没数据 ---------------- */

function renderPropMiss(st) {
  const { subj, obj, dim } = st;
  // 说得出维度就说维度 —— 「在贫富这个维度上没记录」比「没记这一项」清楚，
  //   读者才知道该往哪儿补数据，而不是以为整个属性表都是空的。
  if (dim) return `「${subj}」在「${dim}」这个维度上没有记录 —— 判不了它${obj}不${obj}。这是数据没覆盖，不是它不${obj}。`;
  return `「${subj}」的属性表里没有记这一项 —— 判不了它是不是${obj}。这是数据没覆盖，不是它不${obj}。`;
}

/* ---------------- 价值归属：这条关系本来就不成立 ---------------- */

// 「按定义没有」「前提是 X」不是同一种否定。
//   按定义没有 —— 概念的边界，不是经验结论（自然土地没有价值）。
//   前提是 X —— 换个前提可能就有（服务有没有价值，看算不算生产劳动）。
// 混成一句「没有」，就把概念边界说成了经验事实。
function renderValueAbsence(st) {
  const { basis, sense, why, contrast } = st;
  let head;
  if (basis === 'definition') head = '按定义没有：';
  else if (sense) head = `没有 —— 前提是${sense}。`;
  else head = '没有。';
  const tail = contrast
    ? (basis === 'definition' ? `换个词：${contrast}` : `换个义项：${contrast}`)
    : '';
  return head + why + (tail ? '\n' + tail : '');
}

/* ---------------- 关系链：有这条路 / 没有这条路 ---------------- */

function renderPathYes(st) {
  // 谓词和图上关系类型不一致时先点出差别 ——
  //   只说「有」，读者会当成「对，就是你说的那个关系」。
  if (st.mismatch && st.said && st.relZh) {
    return `有关系，但关系不是「${st.said}」—— 图上记的是${st.relZh}：${st.pathText || st.path}。`;
  }
  return `有。${st.pathText || st.path}。`;
}

function renderPathNo(st) {
  return `没有。${st.a}和${st.b}之间没有边 —— 要么这条关系还没建，要么本来就不成立。`;
}

/**
 * 主入口：语义结构 → 句子。
 *
 * schema 是句式名。老结构没有 schema 时退回 pred —— 两者同名时不冲突，
 *   pred 还带着旧的语义类型（is / not / prop），不另起一套。
 */
export function render(st) {
  if (!st) return null;
  // 句式名优先取 schema；没有就退回 pred。
  //   问句答法带的是 schema（def/src/rel/diff/list/use/cond/eval），
  //   pred 统一记作 ask —— 对外是「这是一句回答」，对内才知道是哪个句式。
  const p = st.schema || st.pred;
  if (!p) return null;
  switch (p) {
    case 'identity': return renderIdentity(st);
    case 'is':
    case 'isA':      return renderIsA(st);
    case 'made_of':  return renderMadeOf(st);
    case 'prop':     return renderProp(st);
    case 'propNeg':  return renderPropNeg(st);
    case 'have':     return renderHave(st);
    case 'law':      return renderLaw(st);
    case 'interpret': return renderInterpret(st);
    case 'correspond': return renderCorrespond(st);
    case 'debate':   return renderDebate(st);
    case 'compose':  return renderCompose(st);
    case 'creation': return renderCompose(st);
    // 否定句：判出来的 pred 是 neg，说的句式叫 not。名字对不上曾经让
    //   「铁不是硬的」这种句子在出口处掉空 —— 两边都收，别再分岔。
    case 'not':
    case 'neg':      return renderNot(st);
    case 'def':      return renderDef(st);
    case 'src':      return renderSrc(st);
    case 'rel':      return renderRel(st);
    case 'diff':     return renderDiff(st);
    // 图形的区别不走树，走条件 —— 同一个渲染函数，两种来源。
    case 'shapeDiff': return renderDiff(st);
    case 'list':     return renderList(st);
    case 'use':      return renderUse(st);
    case 'cond':     return renderCond(st);
    case 'doEffect': return renderDoEffect(st);
    case 'doMiss':   return renderDoMiss(st);
  case 'counterfact': return renderCounterfact(st);
  case 'cfMiss':   return renderCfMiss(st);
    case 'eval':     return renderEval(st);
    case 'cycle':    return renderCycle(st);
    case 'walk':     return renderWalk(st);
    case 'whyIsA':   return renderWhyIsA(st);
    case 'lineage':  return renderLineage(st.G, st.r);
    case 'branch':   return renderBranch(st.G, st.r);
    case 'cross':    return renderCross(st.G, st.r);
    case 'mathform': return renderMathForm(st.G, st.r);
    case 'census':   return renderCensus(st.G, st.r);
    case 'contrast': return renderContrast(st.G, st.r);
    case 'solar':    return renderSolar(st.G, st.r);
    case 'noExact':  return renderNoExact(st);
    case 'possibility': return renderPossibility(st);
    case 'askFail':  return renderAskFail(st);
    case 'askTail':  return renderAskTail(st);
    case 'propMiss': return renderPropMiss(st);
    case 'valueAbsence': return renderValueAbsence(st);
    case 'pathYes':  return renderPathYes(st);
    case 'pathNo':   return renderPathNo(st);
    default:         return null;
  }
}

export function createSpeaker() {
  return { render };
}

export default { render, createSpeaker };
