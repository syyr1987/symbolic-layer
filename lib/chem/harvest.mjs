/**
 * 化学的「学」——从课本原文里，把知识捞成能验的形态。
 *
 * ══ 为什么化学的学习路径跟数学、物理都不一样 ══
 *
 * 数学课本直接给公式（`a+b=b+a`），抽出来就是法则。
 * 物理课本直接给关系（`v = v0 + at`），抽出来加个 calc 就能算。
 * 化学课本**不给方程式** —— 它先给文字表达式：
 *
 *     红磷 + 氧气 --点燃--> 五氧化二磷
 *
 * 化学式要到第五单元才正式引入。所以化学的学习是**两段式**：
 *
 *     ① 学「物质名 → 化学式」的映射（第四单元 化学式与化合价）
 *     ② 用映射把文字表达式翻成化学方程式，再靠守恒验对错（第五单元）
 *
 * 这两段的顺序不能反 —— 没有映射，文字表达式就是一句中文，谁也验不了。
 * 这正好对应课本的章节顺序：**教材的编排顺序本身就是知识的依赖顺序**。
 * 所以 RSI 要按课本顺序学，跳章学等于没学。
 *
 * ══ 为什么抽取允许有噪声 ══
 *
 * `许(O2)` 这种明显是「少许(O2)」被切断的脏数据，靠正则清洗不干净 ——
 * 中文名的边界本来就模糊，剥多剥少都是猜。
 *
 * 但**不需要清洗干净**。因为映射错了，下游配平就配不平，
 * 守恒检验会把错误抓出来 —— 错在哪儿，反馈给上游改规则。
 * 这就是 RSI 能自纠的原因：**判据在下游，不在上游**。
 * 上游追求零错误，等于要求人先把关；上游允许犯错、下游能抓错，才是闭环。
 */
import { parseFormula, checkBalance, solveBalance } from './equation.mjs';
import { formulaFromName, harvestElementTable, harvestRadicals, harvestValence } from './naming.mjs';

/* ══════════════════════════════════════════════
 * 一、物质名 ↔ 化学式
 * ══════════════════════════════════════════════ */

// 元素的中文名 —— 用来给映射打分。
//   化学式里含氧，中文名里却找不到「氧」字，这个映射多半是切错的。
//   例：「氧气(H2O)」—— H2O 里没有氧单质，中文名却写「氧气」，明显错位。
const ELEM_ZH = {
  H: '氢', He: '氦', Li: '锂', Be: '铍', B: '硼', C: '碳', N: '氮', O: '氧', F: '氟',
  Ne: '氖', Na: '钠', Mg: '镁', Al: '铝', Si: '硅', P: '磷', S: '硫', Cl: '氯',
  Ar: '氩', K: '钾', Ca: '钙', Mn: '锰', Fe: '铁', Cu: '铜', Zn: '锌', Ag: '银',
  Ba: '钡', I: '碘', Hg: '汞', Pb: '铅', Sn: '锡', Ni: '镍', Cr: '铬',
};

// 俗名 —— 不含元素名，但确实是这个东西。
//   水不是「氢二氧」，氨不是「氮三氢」，这些得单独认，否则全被判成噪声。
const COMMON = {
  H2O: ['水'], NH3: ['氨', '氨气'], CH4: ['甲烷'], C2H5OH: ['乙醇', '酒精'],
  O3: ['臭氧'], H2O2: ['过氧化氢', '双氧水'], CO: ['一氧化碳'], CO2: ['二氧化碳'],
  SO2: ['二氧化硫'], NO: ['一氧化氮'], NO2: ['二氧化氮'],
};

/**
 * 从文本里抽「中文名(化学式)」映射。
 * @returns {{map: Record<string,string>, byFormula: Record<string,{zh:string,count:number,score:number}>, noise: Array}}
 */
export function harvestMappings(text) {
  const RE = /([\u4e00-\u9fa5]{1,10})[（(]([A-Z][A-Za-z0-9]{0,14})[)）]/g;

  const votes = {};   // formula → { zh → count }
  const noise = [];
  let m;

  while ((m = RE.exec(text)) !== null) {
    const zhRaw = m[1];
    const formula = m[2];

    const f = parseFormula(formula);
    if (!f.ok) { noise.push({ zh: zhRaw, formula, why: '化学式解析不了' }); continue; }

    // 中文名剥前缀：教材里常见「如二氧化碳」「和碳」「色的四氧化三铁」，
    //   这些前缀是上下文粘连，不是名字的一部分。
    const zh = stripPrefix(zhRaw);

    // 打分：中文名里出现化学式的元素中文名 → 加分；俗名命中 → 加分
    const score = scoreName(zh, formula, f.counts);
    if (score < 0) { noise.push({ zh: zhRaw, formula, why: `名字与组成对不上（${score}）` }); continue; }

    votes[formula] = votes[formula] || {};
    votes[formula][zh] = (votes[formula][zh] || 0) + 1;
  }

  // 每个化学式取票数最高的中文名
  const map = {};
  const byFormula = {};
  for (const [formula, vs] of Object.entries(votes)) {
    const best = Object.entries(vs).sort((a, b) => b[1] - a[1])[0];
    map[best[0]] = formula;
    byFormula[formula] = { zh: best[0], count: best[1], rivals: Object.keys(vs).filter(z => z !== best[0]) };
  }

  return { map, byFormula, noise };
}

/** 剥掉粘连的前缀。只在剥完还剩 ≥2 字时剥，否则会把名字剥没。 */
function stripPrefix(zh) {
  const PREFIX = ['如', '和', '的', '与', '及', '成', '为', '是', '叫', '含', '用', '把', '将', '向', '在', '有', '出', '到', '为'];
  let s = zh;
  // 反复剥：前缀常常叠两层（「色的四氧化三铁」）
  for (let k = 0; k < 3; k++) {
    if (s.length <= 3) break;
    if (PREFIX.includes(s[0])) { s = s.slice(1); continue; }
    // 「色固体粉末氯酸钾」这种：名字前面挂了一串描述
    if (s.length > 5 && !/^(二|三|四|五|氧|硫|碳|硝|盐|酸|氢|氯|钠|钾|钙|铁|铜|镁|铝|锌)/.test(s)) {
      s = s.slice(1); continue;
    }
    break;
  }
  return s;
}

/** 给「中文名 ↔ 化学式」的配对打分。负分直接判噪声。 */
function scoreName(zh, formula, counts) {
  let score = 0;

  // 俗名命中
  const commons = COMMON[formula] || [];
  if (commons.some(c => zh.includes(c))) score += 3;

  // 元素名命中
  const elZh = Object.keys(counts).map(e => ELEM_ZH[e]).filter(Boolean);
  const hit = elZh.filter(z => zh.includes(z));
  score += hit.length;

  // 一个元素名都没命中，也不是俗名 —— 多半是切错了
  if (hit.length === 0 && !commons.some(c => zh.includes(c))) score -= 3;

  return score;
}

/* ══════════════════════════════════════════════
 * 二、文字表达式
 * ══════════════════════════════════════════════
 *
 * 教材写法：`硫 + 氧气 --点燃--> 二氧化硫`
 * pdftotext 后：`硫+氧气点燃二氧化硫`
 *
 * 箭头和条件词挤在一起，**条件词就是分隔符**。
 * 所以不能按 `+` 切 —— 得先找条件词，它左边是反应物、右边是生成物。
 *
 * 一个必须防的坑：`加热高锰酸钾制取氧气` 里的「加热」是动词，不是条件。
 *   区分办法：**条件词左边必须还有物质名**。
 *   「高锰酸钾加热锰酸钾」→ 左「高锰酸钾」✓
 *   「加热高锰酸钾制取」→ 左空 ✗
 */

const CONDITIONS = ['点燃', '加热', '高温', '通电', '催化剂', '光照', '煅烧'];

// 判断一个中文片段像不像物质名。
//   不用白名单 —— 白名单等于把课本里的物质全手工列一遍，那就不是「自己学」了。
//   用形态特征：2~10 个汉字，含化学类语素，或者已在映射表里。
const CHEM_MORPH = /[氧硫碳氢氯氮钠钾钙铁铜镁铝锌银钡磷硅硝盐酸碱气水石灰石金汞碘]/;

export function harvestWordEquations(text, elemTable, opts = {}) {
  const out = [];
  const seen = new Set();

  for (const cond of CONDITIONS) {
    let idx = -1;
    while ((idx = text.indexOf(cond, idx + 1)) !== -1) {
      const leftRaw = text.slice(Math.max(0, idx - 30), idx);
      const rightRaw = text.slice(idx + cond.length, idx + cond.length + 34);

      const L = pickTerms(leftRaw, elemTable, 'end', opts);
      const R = pickTerms(rightRaw, elemTable, 'start', opts);

      if (!L.length || !R.length) continue;

      const key = `${L.join('+')}|${cond}|${R.join('+')}`;
      if (seen.has(key)) continue;
      seen.add(key);

      out.push({
        cond,
        reactants: L,
        products: R,
        raw: `${L.join(' + ')} --${cond}--> ${R.join(' + ')}`,
      });
    }
  }

  return out;
}

/**
 * 从一段中文里挑出物质名。
 *
 * 第一版按 `+` 切完就取整段，切出来全是 `在氧气里`、`氧气D. 木炭`、
 * `四氧化三铁通过` 这种 —— 因为 pdftotext 把上下文和式子揉在一行，
 * 物质名的边界根本不靠标点，靠的是「这个词是不是个物质」。
 *
 * 所以反过来做：**用解析器当裁判**。
 * 枚举所有子串，留下能被 formulaFromName 解析的，取最长的；
 * 等长时取靠近条件词那一侧的（左段靠右、右段靠左）——
 * 因为紧邻条件词的一定是物质，离得远的是上下文。
 *
 * 这样切分器不需要自己懂化学，它只问解析器「这个词你认识吗」。
 * 解析器扩容（加了根表），切分质量自动跟着涨。
 */
function pickTerms(s, elemTable, prefer, opts) {
  const pieces = s.split('+').map(x => x.trim()).filter(Boolean);
  const out = [];

  for (let i = 0; i < pieces.length; i++) {
    // 所有段都只认贴边匹配 —— 紧贴条件词的那一侧。
    //
    //   第一版对「紧邻条件词的那段」用了任意子串搜索，结果 `因此点燃氢气`
    //   左边从「因此」里抠不出东西，就往更左边抠到了别处的「氢气」，
    //   于是学出一堆 `H2 = H2`、`CO2 = CO2` 这种自反式。
    //   化学反应没有 A → A。出现自反式，一定是切分把同一个词用了两次。
    //
    //   改成只认贴边：物质名一定紧挨着 `+` 或条件词，中间不会隔字。
    const t = bestEdge(pieces[i], elemTable, prefer, opts);
    if (t) out.push(t);
  }
  return out;
}

/**
 * 只认贴边匹配：左段取后缀，右段取前缀。
 *
 * `…表示如下:红磷` 这种，物质名被上下文糊在左边，但它一定在**贴右**的位置
 * （紧挨着 `+` 或条件词）。所以远离条件词的那些段，仍然要剥上下文，
 * 只是必须从正确的那一侧剥 —— 从中间抠出来的词不算数。
 */
function bestEdge(s, elemTable, prefer, opts = {}) {
  const n = s.length;
  for (let len = Math.min(10, n); len >= 1; len--) {
    const t = prefer === 'end' ? s.slice(n - len) : s.slice(0, len);
    if (formulaFromName(t, elemTable, opts).ok) return t;
  }

  // 第二轮：认得出「这是个物质，只是缺根表」的。
  //
  //   否则 `高锰酸钾` 会因为解析失败一路退到单字「钾」——
  //   「高锰酸钾加热锰酸钾+二氧化锰+氧气」被读成「钾 → 锰+二氧化锰+氧气」，
  //   配平失败，但失败原因看起来像「方程式写错了」，其实只是缺根表。
  //
  //   两道闸：
  //     · 长度 ≥ 3 —— 根名至少 3 字（硫酸/碳酸/氢氧/锰酸/氯酸），2 字的不可能是
  //     · 必须是纯中文 —— 带字母数字标点的一定是上下文糊进来了，不是名字
  for (let len = Math.min(10, n); len >= 3; len--) {
    const t = prefer === 'end' ? s.slice(n - len) : s.slice(0, len);
    if (/[A-Za-z0-9.,:;()（）【】、。，；：]/.test(t)) continue;
    if (formulaFromName(t, elemTable, opts).need) return t;
  }
  return null;
}

/** 在字符串里找最长的、能被解析成化学式的子串。 */
function bestSub(s, elemTable, prefer) {
  let best = null, bestScore = -1;
  const n = s.length;

  for (let i = 0; i < n; i++) {
    // 名字最长 8 字（「五氧化二磷」5 字，长的如「氢氧化钠」4 字）。
    //   放宽到 10 会让 `二氧化硫讨论木炭` 这种跨词片段进入候选池。
    for (let j = i + 1; j <= n && j - i <= 8; j++) {
      const t = s.slice(i, j);
      if (!formulaFromName(t, elemTable).ok) continue;

      // 打分：长度优先；等长时，靠近条件词那一侧的胜出
      const edge = prefer === 'end' ? j : -i;
      const score = t.length * 100 + edge;
      if (score > bestScore) { bestScore = score; best = t; }
    }
  }
  return best;
}

/* ══════════════════════════════════════════════
 * 三、文字表达式 → 化学方程式
 * ══════════════════════════════════════════════
 *
 * 靠映射表翻译。翻译不出来的，**逐条报告缺哪个名字**，
 * 而不是整条丢掉 —— 缺口本身就是「该去课本哪一节补」的线索。
 */

/* ── 切分噪声清洗 ────────────────────────────
 *
 *   pdftotext 把上下文和式子揉成一行，切分器难免多抓。
 *   典型症状：`硫+氧气 → 二氧化硫+氧气` —— 右边那个氧气是从后半句
 *   「氧气能支持燃烧」里抠来的，不是反应产物。
 *
 *   好消息：**化学方程式不允许同一物质出现在两边**（催化剂不算反应物或产物）。
 *   所以「去掉某项后能配平」= 那项是噪声，这个判据是零人工的。
 *
 *   这是化学独有的便宜：物理题算错你分不清是公式错还是数据错，
 *   化学配不平只有两种可能 —— 式子写错了，或者切分抓多了。
 *   而后者可以用「删一项再看」穷举验证。
 */
function dedupe(list) {
  const seen = new Set();
  return list.filter(x => (seen.has(x) ? false : (seen.add(x), true)));
}

function variants(L, R) {
  const dl = dedupe(L), dr = dedupe(R);
  const out = [[dl, dr]];
  for (let i = 0; i < dl.length; i++) out.push([dl.filter((_, j) => j !== i), dr]);
  for (let i = 0; i < dr.length; i++) out.push([dl, dr.filter((_, j) => j !== i)]);
  return out;
}

export function toFormulaEquation(wordEq, elemTable, { nameMap = {}, opts = {} } = {}) {
  const ok = [], missing = [], needRadical = [], conflicts = [];

  const tr = (terms) => {
    const out = [];
    for (const t of terms) {
      // 先看课本里有没有明确标注（`二氧化碳(CO2)`），有就用它 —— 那是原文，权威。
      //   但只当**交叉验证的锚**用，不当主路径：抽取会错位（`氧气=H2O`），
      //   而名字解析基于结构规则，不依赖抽取质量。
      const fromText = nameMap[t];
      const byName = formulaFromName(t, elemTable, opts);

      if (byName.ok) {
        if (fromText && fromText !== byName.formula) {
          conflicts.push({ name: t, byName: byName.formula, byText: fromText });
        }
        out.push(byName.formula);
      } else if (fromText) {
        // 名字解析不出来（含根），但课本标了 —— 用课本的，并记下「这次靠原文兜的」
        out.push(fromText);
      } else if (byName.need) {
        needRadical.push({ name: t, need: byName.need });
      } else {
        missing.push(t);
      }
    }
    return out;
  };

  const L0 = tr(wordEq.reactants);
  const R0 = tr(wordEq.products);

  if (missing.length || needRadical.length) {
    return {
      ok: false,
      kind: needRadical.length ? 'need_radical' : 'missing_name',
      reason: needRadical.length
        ? `名字里含原子团，缺根表：${needRadical.map(x => x.name + '(' + x.need + ')').join('、')}`
        : `名字认不出化学式：${missing.join('、')}`,
      missing,
      needRadical,
      conflicts,
      word: wordEq,
    };
  }

  // 先按原样配；配不平就逐项删了再配（见「切分噪声清洗」）。
  //   化学方程式不允许同一物质出现在两边，所以「删一项能配平」就说明那项是噪声。
  let pick = null;
  for (const [l, r] of variants(L0, R0)) {
    const b = solveBalance(l, r);
    if (b.ok) {
      pick = { l, r, b, cleaned: l.length !== L0.length || r.length !== R0.length };
      break;
    }
  }

  if (!pick) {
    const b0 = solveBalance(L0, R0);
    return {
      ok: false,
      kind: 'unbalanceable',
      reason: `配不平：${b0.reason}`,
      conflicts,
      word: wordEq,
      reagents: L0,
      products: R0,
    };
  }

  return {
    ok: true,
    word: wordEq,
    cleaned: pick.cleaned,
    reagents: pick.l,
    products: pick.r,
    coefs: pick.b.coefs,
    text: pick.b.text,
    conflicts,
    check: checkBalance({ ok: true, left: pick.b.left, right: pick.b.right }),
  };
}

/* ══════════════════════════════════════════════
 * 四、一章学完，交出什么
 * ══════════════════════════════════════════════
 *
 * 不是「抽了多少条」，而是**四类结论分开报**：
 *   学成了   —— 文字表达式 → 方程式 → 守恒通过
 *   缺名字   —— 差哪几个物质名没有化学式（下一步去第四单元找）
 *   配不平   —— 名字齐了但元素对不上（多半是映射错了）
 *   说不清   —— 条件词切不开（多条件、粘连严重）
 *
 * 分开报的意义：这四类对应**四种完全不同的下一步动作**。
 * 混成一句「抽取成功率 60%」，等于什么都没说。
 */

export function learnChapter(text, { elemTable } = {}) {
  const et = elemTable || harvestElementTable(text);
  if (!et.ok) {
    return { ok: false, reason: `元素表抽不出来：${et.reason}` };
  }

  // 课本里的括号标注 —— 只做交叉验证，不做主路径
  const mapRes = harvestMappings(text);
  const nameMap = mapRes.map;

  // 学化学光有元素表不够 —— 物质名里还有「原子团」这一层。
  //   根表不抽，`高锰酸钾` 永远解析不出，整条反应只能报「缺根表」。
  //   这两张表和元素表一样，都从课本里抽，不内置。
  const radicalRes = harvestRadicals(text);
  const valenceRes = harvestValence(text);
  const opts = { radicalTable: radicalRes, valenceTable: valenceRes };

  const words = harvestWordEquations(text, et, opts);

  const learned = [], missingName = [], needRadical = [], unbalanceable = [];
  const learnedText = new Set();
  const missingTally = {}, radicalTally = {}, conflictTally = [];

  for (const w of words) {
    const r = toFormulaEquation(w, et, { nameMap, opts });
    if (r.ok) {
      // 同一道方程式可能从不同说法里各学一遍（`红磷+氧气` 和 `磷+氧气`），
      //   配平后的式子一样就是同一条知识，只留一条。
      if (learnedText.has(r.text)) continue;
      learnedText.add(r.text);
      learned.push(r);
      if (r.conflicts?.length) conflictTally.push(...r.conflicts);
    } else if (r.kind === 'need_radical') {
      for (const x of r.needRadical) radicalTally[x.need] = (radicalTally[x.need] || 0) + 1;
      needRadical.push(r);
    } else if (r.kind === 'missing_name') {
      for (const m of r.missing) missingTally[m] = (missingTally[m] || 0) + 1;
      missingName.push(r);
    } else {
      unbalanceable.push(r);
    }
  }

  return {
    ok: true,
    elementTable: et,
    mappings: mapRes,
    words,
    learned,
    missingName,
    needRadical,
    unbalanceable,
    missingTally,
    radicalTally,
    conflictTally,
    tables: { element: et, radical: radicalRes, valence: valenceRes },
    stats: {
      elements: et.count,
      radicals: radicalRes.count,
      valences: valenceRes.count,
      mappings: Object.keys(nameMap).length,
      wordEquations: words.length,
      learned: learned.length,
      missingName: missingName.length,
      needRadical: needRadical.length,
      unbalanceable: unbalanceable.length,
      verifiableRate: words.length ? learned.length / words.length : 0,
      // 名字解析 vs 课本标注 的冲突数 —— 这个数不为 0，说明两边至少有一边错了
      conflicts: conflictTally.length,
    },
  };
}
