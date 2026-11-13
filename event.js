/**
 * 事件抽取：一句话 → 动作 + 论元填槽。
 *
 * 「用刀切菜」不是三个词，是一个事件：
 *   切(动作) + 刀(instrument) + 菜(patient)
 *
 * 靠三样东西，各管一段：
 *   1. 介词明标 —— 用/在/给/被/把 直接指定槽位，不用猜
 *   2. 义原匹配 —— pickArg 判断「刀」该填 instrument 还是 patient
 *   3. 语序兜底 —— 动词前是施事、动词后是受事
 *
 * 第三样不是凑数：「猫吃鱼」的猫连不到「吃」的 agent(人)，义原永远匹配不上，
 * 但它在动词前面，就是施事。义原补的正是语序分不清的地方 ——「用刀切菜」里
 * 刀和菜都在动词后面，语序分不出谁填哪个槽，义原能分。
 */

import { createSemanticLayer } from './loader.js';
import { frameOf, pickArg, keysOf, label, ancestorsOfSem, isAction } from './relation.js';

const sl = createSemanticLayer();

/** 中文标记词 → 框架槽位。有标记的槽不用猜 */
const MARKERS = {
  // 「使」不在这里。它首义原是 CauseToDo|使动（有 2 个框架、10 个动词义项），
  //   是使动词而不是工具介词 ——「变法使秦国富强」的「使」是整句唯一的谓语，
  //   当成介词标记拦掉，这句就一个事件都抽不出来。
  //   当工具的用法（使刀切）在历史语料里基本不出现，不值得为它丢掉使动句。
  用: 'instrument', 拿: 'instrument', 以: 'instrument',
  在: 'location', 于: 'location',
  给: 'target', 对: 'target', 向: 'target', 朝: 'target',
  跟: 'partner', 和: 'partner', 与: 'partner', 同: 'partner',
  从: 'source', 自: 'source',
  被: 'agent',
  把: 'patient',
};

const PRONOUNS = new Set(['我', '你', '他', '她', '它', '我们', '你们', '他们', '咱们', '自己', '人']);

/** 抽象义原。拆出来的宾语落在这些类上时，它不是被处置的实体 ——
 *  「治罪」的「罪」是 fact/感受类，古文原形是「治（之）以罪」，罪是依据不是受事。
 *  「治水」「治军」「治国」的宾语是水域/军队/国家，都是实体，照拆。 */
const ABSTRACT_SEMS = new Set(['fact|事情', 'Morality|道德', 'experience|感受',
  'mental|精神', 'idea|观念', 'relation|关系', 'attribute|属性']);

/** 数量短语被切碎后剩下的量词。它们单独当施事一定是分词问题，不是真主语。 */
const QUANT_FRAG = new Set(['家', '户', '个', '名', '位', '条', '只', '匹', '员', '支']);

/** 量词。数字 + 量词要拼成数量短语，分开以后论元全乱。 */
const QUANTIFIERS = new Set([...QUANT_FRAG, '亩', '顷', '片', '张', '本', '间', '座',
  '辆', '件', '台', '份', '头', '棵', '次', '遍', '趟', '亩', '石', '贯', '两']);

/** 数词。汉字数字和阿拉伯数字都算。 */
const NUMERALS = /^[一二三四五六七八九十百千万亿两几0-9]+$/;

/** 介词。它们后面跟的是介词宾语，不是谓语 ——「按规定接受爵位」的「规定」不是谓语 */
const PREPS = new Set(['按', '按照', '依照', '根据', '凭', '据', '关于', '对于', '为了', '由于', '因为', '因', '为着']);

/**
 * 动补结构里的补语字。
 * 「走进」的「进」、「飞过」的「过」、「打开」的「开」都是补语，不是宾语 ——
 * 拆成「走+进」会让「进」冒充受事。
 */
const COMPLEMENT = new Set('进出过开上下来的去起住掉到成完着走');

/** 语序填槽时，这几个槽可以让位给义原判断；其余一律当受事 */
const NONCORE = new Set(['location', 'time', 'target', 'source', 'partner', 'result']);

/**
 * 助词：只做语法功能，不当论元。
 * 不滤的话「他吃了饭」的「了」会被填进 patient，「水结冰了」的「了」会被填进 purpose。
 *
 * 不用义项的 pos 判 ——「了」自己也有 verb 义项（完毕），「去」的首义项是 stru（动趋），
 * 按 pos 一刀切会把「去」也拦掉。助词和方位词都是封闭集合，直接列。
 */
const PARTICLES = new Set(['了', '着', '的', '得', '地', '过', '吗', '呢', '吧', '啊', '呀', '哦', '嘛', '而已']);
const LOCALIZER = new Set(['上', '下', '里', '外', '中', '前', '后', '左', '右', '旁', '边', '内', '间']);

/**
 * 虚词判断。助词表是封闭的，但「地」「得」这两个字本身也是实词 ——
 *   「挖地」的地是土，「慢慢地走」的地是助词。
 * 分不出来的时候看位置：作助词必须后面跟动词。
 */
const PURE_FUNC_SEMS = new Set(['FuncWord|功能词', 'most|最', 'all|全']);
// 趋动词例外。去/来/上/下/进/出 的首义原也挂在 FuncWord 下（HowNet 把动趋当语法成分），
//   可它们在句子里就是谓语 —— 「我明天去北京」的「去」不能当虚词滤掉。
const MOTION_CHARS = new Set(['去', '来', '上', '下', '进', '出', '回', '到', '过', '起', '开', '走', '跑', '飞']);

function isFuncWord(w, toks, i) {
  if (LOCALIZER.has(w)) return true;
  // 首义原是纯功能义原 —— 只/则/最 这类词在句子里只做语法功能。
  //   不拦的话「只拥有很少土地」的「只」会被填进 location，
  //   「则只拥有」的「则」会被填进 purpose。
  const k0 = keysOf(w)[0];
  if (k0 && PURE_FUNC_SEMS.has(k0) && !MOTION_CHARS.has(w)) {
    // 还要看它有没有实义动词义项。「看」的首义原也是 FuncWord（动趋用法），
    //   可它有 20 个动词义项，「看了书」的「看」是真谓语；
    //   「只」「则」一个动词义项都没有，才是纯功能词。
    const vc = (sl.sensesOf(w) || []).filter(x => x.pos === 'verb').length;
    if (vc === 0) return true;
  }
  if (!PARTICLES.has(w)) return false;
  // 「地」是状语标记，后面跟谓语：慢慢地走
  if (w === '地' && toks) {
    const next = toks[i + 1];
    return !!(next && isVerbWord(next));
  }
  // 「得」是补语标记，前面是谓语：跑得很快
  if (w === '得' && toks) {
    const prev = toks[i - 1];
    return !!(prev && isVerbWord(prev));
  }
  return true;
}

/** 移动动词：义原链上有 AlterLocation|变空间位置 ——「去/来/进/出/飞/跑」都是 */
function isMoveVerb(word) {
  return keysOf(word).some(k => {
    if (k === 'AlterLocation|变空间位置') return true;
    return ancestorsOfSem(k).includes('AlterLocation|变空间位置');
  });
}

/** 给予类动词：送/给/寄/交/发。它们的第一个宾语是接受者，不是受事 */
const GIVE_SEMS = ['GiveAsGift|赠', 'send|发送', 'submit|交', 'transport|运送', 'post|邮寄', 'issue|分发'];
function isGiveVerb(word) {
  return keysOf(word).some(k => GIVE_SEMS.includes(k));
}

/** 能不能当谓语：有动词义项，且动词义项不少于名词义项 */
function isVerbWord(w) {
  const ss = sl.sensesOf(w) || [];
  const v = ss.filter(s => s.pos === 'verb').length;
  const n = ss.filter(s => s.pos === 'noun').length;
  return v > 0 && v >= n;
}

/**
 * 处所词。HowNet 没有统一的「处所」祖先 ——
 *   Beijing|北京 → huabei|华北 → … → geographic_region|地区
 *   market|市场  → InstitutePlace|场所
 * 所以用集合，不用祖先链。
 */
const PLACE_SEMS = new Set([
  'location|位置', 'place|地方', 'space|空间',
  'geographic_region|地区', 'InstitutePlace|场所', 'building|建筑物', 'earth|大地',
]);
function isPlaceWord(w) {
  return keysOf(w).some(k => {
    if (PLACE_SEMS.has(k)) return true;
    return ancestorsOfSem(k).some(a => PLACE_SEMS.has(a));
  });
}

/** 时间词：义原能连到 time|时间 */
function isTimeWord(w) {
  // 机构类不是时间。「王朝」义原 institution|机构，祖先链上能绕到 time，
  //   可「清王朝衰相尽显」的王朝是施事 —— 判成时间就把它从论元池里摘走了。
  if (keysOf(w).some(k => k === 'institution|机构' || ancestorsOfSem(k).includes('institution|机构'))) return false;
  for (const k of keysOf(w)) {
    if (k === 'time|时间') return true;
    if (ancestorsOfSem(k).includes('time|时间')) return true;
  }
  return false;
}

/**
 * 分词修一次。
 * tokenize 会把「把门」粘成一个词（「他把门打开」→ 他/把门/打开），
 * 标记词就被吞了。首字是标记词的长 token 一律拆开。
 */
/**
 * 具体实体合并：切词把「商鞅」切成 商+鞅、「秦孝公」切成 秦+孝+公。
 * 实例表里有这个实体就拼回去 —— 义原挂靠靠整词查，碎了就查不到。
 */
function mergeInstances(toks) {
  const inst = sl.instances;
  if (!inst || !inst.size) return toks;
  const out = [];
  for (let i = 0; i < toks.length; i++) {
    let hit = null;
    for (let n = Math.min(4, toks.length - i); n >= 2; n--) {
      const s = toks.slice(i, i + n).join('');
      if (inst.has(s)) { hit = { w: s, n }; break; }
    }
    if (hit) { out.push(hit.w); i += hit.n - 1; }
    else out.push(toks[i]);
  }
  return out;
}

function fixTokens(toks) {
  toks = mergeInstances(toks);
  // 第一步：把被吞掉的介词/标记词放出来。
  //   tokenize 是逆向最大匹配，「民用」被当成一个词 ——「农民用锄头」就变成
  //   农/民用/锄头，介词「用」消失了，工具槽跟着丢。
  const out = [];
  for (const t of toks) {
    // 「把门」被切成一个词，首字是标记词 —— 拆开
    if (t.length > 1 && MARKERS[t[0]]) { out.push(t[0], t.slice(1)); continue; }
    // 末字是方位词：「操」+「场上」→ 操/场/上。
    //   只在「前一个单字 + 本词首字」能成词时拆 —— 「早上」前面是「妈妈」，
    //   「妈妈早」不是词，所以「早上」保住不动。
    if (t.length === 2 && LOCALIZER.has(t[1]) && out.length) {
      const prev = out[out.length - 1];
      if (prev.length === 1 && (sl.sensesOf(prev + t[0]) || []).length) {
        out.push(t[0], t[1]);
        continue;
      }
    }
    // 复数标记「们」并进前一个词：孩子+们→孩子们
    if (t === '们' && out.length) { out[out.length - 1] += '们'; continue; }
    out.push(t);
  }

  // 第二步：拆开的相邻单字能拼成词典词就拼回去（操+场→操场）
  const merged = [];
  for (let i = 0; i < out.length; i++) {
    const a = out[i], b = out[i + 1];
    // 数字 + 量词拼成数量短语 ——「十家连带治罪」被切成「十」「家」，
    //   分开以后「十」顶到施事位、「家」成了量词碎片，整句论元全错。
    //   「80多万亩」也走这条，「万」先并进「80」，再并「亩」。
    if (a && b && NUMERALS.test(a) && QUANTIFIERS.has(b)) {
      merged.push(a + b); i++; continue;
    }
    if (a && b && a.length === 1 && b.length === 1) {
      const pair = a + b;
      if ((sl.sensesOf(pair) || []).length) { merged.push(pair); i++; continue; }
    }
    merged.push(a);
  }
  return merged;
}

/**
 * 「吃饭」「写信」「切菜」这种动宾连写，切出动词。
 *
 * 关键是别乱拆 ——「喜欢」「道歉」「打开」「走进」「飞过」都是整词动词，
 * 按字拆成 喜+欢、道+歉、打+开、走+进、飞+过 全错。
 */
function splitVerb(tok, allowNounSplit = false) {
  const ss = sl.sensesOf(tok) || [];
  const tv = ss.filter(s => s.pos === 'verb').length;
  const tn = ss.filter(s => s.pos === 'noun').length;

  // 能不能拆成「动词 + 宾语」
  const trySplit = (strict) => {
    for (let n = 1; n < tok.length; n++) {
      const head = tok.slice(0, n);
      const obj = tok.slice(n);

      const hs = sl.sensesOf(head) || [];
      const hv = hs.filter(s => s.pos === 'verb').length;
      const hn = hs.filter(s => s.pos === 'noun').length;

      // strict：头不能有名词义项。「看」「开」没有，「下」「结」「盖」有。
      //   不 strict：动词义项不少于名词义项即可（「盖」5 动 5 名，能当动词）。
      if (strict ? !(hs.length > 0 && hn === 0) : !(hv > 0 && hv >= hn)) continue;

      // 尾巴得是宾语，不是补语 ——「走进」的「进」是补语
      if (obj.length === 1 && COMPLEMENT.has(obj)) continue;
      // 方位词也不是宾语。「落后」拆成「落」+「后」，
      //   「后」被当受事，整个「落后于西方」变成一个「留存」动作。
      if (obj.length === 1 && LOCALIZER.has(obj)) continue;
      const os = sl.sensesOf(obj) || [];
      if (!os.some(s => s.pos === 'noun')) continue;

      return { verb: head, obj };
    }
    return null;
  };

  // 整词本身就是动词 —— 拆不拆要看它带不带宾语。
  //   「下雨」「结冰」「休息」「跑步」是不及物动词，拆成 下+雨、休+息 是把一个词
  //   硬拆成动宾；「吃饭」「看病」「开门」后面确实跟宾语，拆出来才对。
  //   两个判据：尾巴是完整名词（看报纸→看+报纸），或整词的框架里有 patient 槽。
  // 首义原是数量/程度/实体义原的词不是动作 —— 「绝大多数」只有 many|多 一个义项，
  //   走「整词是动词」分支会拆出「绝」+「大多数」，把程度短语变成一个假动作。
  const NON_ACTION = new Set(['many|多', 'few|少', 'most|最', 'very|很', 'entity|实体',
    'information|信息', 'event|事件', 'Standard|标准', 'DegreeValue|程度值']);
  if (ss.length && NON_ACTION.has(ss[0].key || '')) return null;
  // 词性是数量词的整词不是动作 —— 「绝大多数」pos=num，拆成「绝」+「大多数」
  //   就凭空造出一个分离动作，受事变成「大多数」，句子的真实谓语「拥有」反而被挤掉。
  if (ss.length && ss[0].pos === 'num') return null;
  // 专名和义原词整体不拆。
  //   「耕地」是义原 cultivated_land|耕地 的中文名（骨架表里的概念），
  //   「嘉庆」是实例表里的人名 —— 它们本身就是完整概念，
  //   拆成「耕」+「地」、「嘉」+「庆」就凭空造出两个假谓语。
  //   不能按「首义原是不是动作」判：「耕地」有耕种义项（HowNet），
  //   按动作判会把它当动词拆开；「剪纸」也长得一样，可它确实是动宾。
  //   区分点是词源：骨架概念和实例是命名的整体，动宾短语不是。
  if (tok.length > 1) {
    const rr = sl.lookup(tok);
    const src = rr && rr.source;
    // 实例和骨架概念是命名的整体，不拆成动宾。
    //   但实例里有动作类（车裂、腰斩 isa=punish|处罚），它们是谓语本身，
    //   一律拦掉会让「商鞅被车裂」整句没有事件。
    if (src === 'instance') {
      const h0i = keysOf(tok)[0];
      return (h0i && isAction(h0i)) ? { verb: tok, obj: null } : null;
    }
    if (src === 'skeleton') return null;
    // 人工校准词看首义原：耕地(cultivated_land|耕地) 是地，不拆；
    //   租种(planting|栽植) 是动作，该当谓语。
    if (src === 'override') {
      const h0 = keysOf(tok)[0];
      if (h0 && !isAction(h0)) return null;
    }
  }
  if (tv > tn) {
    const takesObj = frameOf(tok).some(f => 'patient' in f.slots);
    for (let n = 1; n < tok.length; n++) {
      const head = tok.slice(0, n);
      const obj = tok.slice(n);
      const hs = sl.sensesOf(head) || [];
      const hv = hs.filter(s => s.pos === 'verb').length;
      const hn = hs.filter(s => s.pos === 'noun').length;
      if (!(hs.length > 0 && hn === 0 && hv > 0)) continue;
      if (obj.length === 1 && COMPLEMENT.has(obj)) continue;
      if (obj.length === 1 && LOCALIZER.has(obj)) continue;
      const os = sl.sensesOf(obj) || [];
      const ov = os.filter(s => s.pos === 'verb').length;
      const on = os.filter(s => s.pos === 'noun').length;
      if (!on) continue;
      // 宾语是抽象名词，不拆 —— 「治罪」「问罪」「判罪」的「罪」是依据不是受事，
      //   拆开以后受事错成「罪」，真正的受事（人）反而丢了。
      //   「治水」「治国」「治病」的宾语是实体，照拆。
      // 只对单字宾语生效 —— 「批改作业」的「作业」也是 fact 类，
      //   可它是真宾语，多字动宾复合词照拆。
      const o0 = keysOf(obj)[0];
      if (obj.length === 1 && o0 && ABSTRACT_SEMS.has(o0)) continue;
      // obj 以动词义项为主 = 并列式的另一半，不是宾语：
      //   告发(发 动32/名1) 是并列；看报纸(报纸 动0/名4)、做饭(饭 动0/名3)、
      //   写字(字 动0/名9)、看病(病 动2/名5) 才是动宾。
      // 只拦 ov > on 这一档，宁松不严 —— 严了会误伤「看病」这种真动宾。
      if (ov > on) continue;
      // 单字宾语要名词性主导才认：字 0动9名、书 1动4名 是宾语；
      //   息 3动1名、步 5动7名、架 9动5名 是并列式的另一半，不是宾语。
      // 谓语不可能连续：宾语位置上动词义项有 3 个以上的，它自己就能当谓语，
      //   就不是宾语，而是同一个词的右半 ——「推行」的「行」4 个动词义项，
      //   拆成「推」+ 宾语「行」会把主事件整个丢掉，还凭空多出一个假谓语。
      if (obj.length < 2 && (ov >= 3 || (!takesObj && ov > on * 0.4))) continue;
      return { verb: head, obj };
    }
    return { verb: tok, obj: null };
  }

  // 单字：动词义项不少于名词义项就能当谓语（「盖」5 动 5 名，「挖」全动词）
  if (tok.length === 1) return (tv > 0 && tv >= tn) ? { verb: tok, obj: null } : null;

  // 整词是名词：第一遍不拆（「学生」不是谓语），第二遍才拆（「剪纸」「讲故事」）
  if (tn > 0 && !allowNounSplit) return null;
  // 第二遍也不是什么都拆。名词义原不止一个 = 这是个成熟的复合名词，
  //   「统治阶级」有 4 个名词义原（class/community/Power/politics），
  //   拆出「统治」当谓语，主语就变成「阶级」，整句论元全错。
  //   只有单义名词（剪纸、讲故事）才允许拆成动宾。
  //   这里数义原表里挂的义原，不数 sensesOf 的条目 —— 后者按词性归并，
  //   4 个名词义原只返回 1 条，用条数判等于没判。
  // 只在有名词义项时按义原数拦 —— 落后(inferior/regressive) 有两个义原
  //   却一个名词义项都没有，按义原数拦会把整个谓语丢掉。
  if (tn > 0 && keysOf(tok).length > 1) return null;
  // 纯形容词也能作谓语。「中国已经落后于西方」的「落后」拆不出动宾，
  //   可它就是这句的谓语 —— 汉语形容词直接作谓语，不需要系动词。
  if (ss.length && ss.every(x => x.pos === 'adj')) return { verb: tok, obj: null };

  return trySplit(false);
}

/**
 * 一句话 → 结构化事件。
 *
 * 返回：
 *   verb   动作
 *   slots  {instrument: [{word:'刀', sem:'tool|用具'}], patient: [...]}
 *   frame  这个动作本来要哪些槽（用来判哪些槽没填）
 */
/**
 * 给定谓语位置，把句子里的词填进这个动词的框架。
 * parseEvent（单事件）和 parseEvents（多事件）共用，保证两者填槽规则一致。
 */
function fillSlots(verb, verbIdx, inlineObj, toks) {
  const frames = frameOf(verb);
  // 没有义原树的动作不能整个丢掉。「触怒」的义原 irritate|激怒 在 OpenHowNet
  //   里没有带 role 的构成树，frameOf 返回空 —— 但「但触怒了旧贵族」这句话里
  //   触怒就是唯一的谓语，丢掉等于整句没有事件，比槽位填得糙严重得多。
  //   兜底只给五个最稳的槽：施事、受事、时间、地点、工具。其余留空。
  const frame = frames.length ? frames[0] : {
    sememe: null,
    label: '通用动作',
    slots: { agent: [], patient: [], time: [], location: [], instrument: [] },
  };
  // 施事和受事是每个述谓结构的底座，义原树没写不等于没有。
  //   「监督」的树只有 agent/location/instrument，「奖励」只有 instrument/time/cause ——
  //   HowNet 用 content 标动作对象，不是所有动作都另立 patient。
  //   可「监督百姓」「奖励耕战」的百姓和耕战都是受事。
  //   框架只决定额外有哪些槽，agent/patient 由语序兜底给。
  if (!frame.slots.agent) frame.slots.agent = [];
  if (!frame.slots.patient) frame.slots.patient = [];
  const slots = {};
  const consumed = new Set([verbIdx]);
  // 一个词只填一个槽。「拥有土地」的「土地」已经占了 patient，
  //   兜底那一步会再把它塞进 instrument —— 同一个词在两个槽里出现，下游分不清哪个是真的。
  const usedWords = new Set();

  const put = (role, word) => {
    const r = pickArg(verb, word);
    const entry = {
      word,
      sem: r.ok ? r.best.sem : (keysOf(word)[0] || null),
      label: r.ok ? r.best.label : word,
      matched: r.ok,
      via: r.ok ? r.best.via : null,
    };
    (slots[role] = slots[role] || []).push(entry);
    usedWords.add(word);
    return entry;
  };

  /* 2. 介词标记的槽 —— 明标不用猜 */
  for (let i = 0; i < toks.length; i++) {
    if (consumed.has(i)) continue;
    const t = toks[i];
    if (!MARKERS[t]) continue;
    const obj = toks[i + 1];
    if (!obj || consumed.has(i + 1)) continue;
    if (isFuncWord(obj, toks, i + 1)) { consumed.add(i); continue; }
    put(MARKERS[t], obj);
    consumed.add(i); consumed.add(i + 1);
  }

  /* 3. 动宾连写的宾语 */
  if (inlineObj && !isFuncWord(inlineObj)) {
    put('patient', inlineObj);
  }

  /* 4. 时间词 —— 义原能连到 time|时间 就填 time，不参与施受判断 */
  for (let i = 0; i < toks.length; i++) {
    if (consumed.has(i)) continue;
    const t = toks[i];
    // 数字本身没有时间义原（cardinal|基数），可「1656 年」里它就是年份。
    //   不认的话「早在1656年，清政府就实行海禁」会把 1656 当施事。
    // 中文数字也算：「两千多年来」的两千，跟「1656年」的 1656 一样是年份/年数。
    const isNum = /^[0-9]+$/.test(t) || /^[零一二三四五六七八九十百千万两]+$/.test(t);
    // 朝代名后跟「王朝/政府/朝/代」时是限定语，不是时间 ——
    //   「清王朝衰相尽显」的「清」修饰王朝，把它填进 time 槽，
    //   句子的施事就丢了，只剩「鸦片战争」当主语。
    const dynMod = ['王朝', '政府', '朝', '代'].includes(toks[i + 1]);
    if (dynMod) continue;
    const numYear = isNum && (['年', '月', '日', '时', '世纪', '多年', '多年来', '年间', '年以来'].includes(toks[i + 1]) || toks[i + 1] === '多');
    if (isFuncWord(t, toks, i) || !(isTimeWord(t) || numYear)) continue;
    put('time', t);
    consumed.add(i);
  }

  /* 5. 代词：位置决定施受。给予类动词后面的人称代词是接受者，不是受事 ——
        「朋友送我礼物」里我是收礼的，礼物才是受事。 */
  const give = isGiveVerb(verb);
  for (let i = 0; i < toks.length; i++) {
    if (consumed.has(i)) continue;
    const t = toks[i];
    if (!PRONOUNS.has(t)) continue;
    if (i < verbIdx) put('agent', t);
    else if (give && !slots.target) put('target', t);
    else put('patient', t);
    consumed.add(i);
  }

  /* 6. 语序：动词前的第一个名词当施事，动词后的第一个当受事。
     汉语靠语序，这条比义原匹配稳 ——「猫吃鱼」的猫连不到「吃」的 agent(人)，
     但它在动词前面，就是施事；「工人砸石头」的工人也一样。

     两个例外：
       - 「被」字句里动词前的主语是受事：「门被他打开了」的门不是施事。
       - 义原明确指向处所/时间/对象/结果时让路：「去北京」的北京是 location。 */
  const before = [], after = [];
  const isAdjDominant = (w) => {
    const ss = sl.sensesOf(w) || [];
    if (!ss.length) return false;
    // 首义原就是形容词 = 典型定语（封建、高度、相当）。
    //   按「形容词条数最多」判会漏掉 封建（形1/名2），而它恰恰是定语。
    if (ss[0].pos === 'adj') return true;
    const a = ss.filter(x => x.pos === 'adj').length;
    const v = ss.filter(x => x.pos === 'verb').length;
    const n = ss.filter(x => x.pos === 'noun').length;
    return a > v && a > n;
  };
  // 「与X相同/一样」是比较结构，X 整个不是论元 ——
  //   「给予与斩获敌人首级相同的赏赐」的受事是「赏赐」，
  //   「敌人」「首级」都在比较项里，取出来当受事整句就反了。
  const cmpStart = toks.indexOf('与');
  const cmpEnd = toks.findIndex(t => t === '相同' || t === '一样' || t === '同等' || t === '相似');
  for (let i = 0; i < toks.length; i++) {
    if (consumed.has(i) || MARKERS[toks[i]] || isFuncWord(toks[i], toks, i)) continue;
    if (cmpStart >= 0 && cmpEnd > cmpStart && i > cmpStart && i < cmpEnd) continue;
    // 形容词主导的词不当施受 —— 「封建统治阶级」的「封建」是定语，
    //   取 before[0] 就把它当成施事了，真正的主语「统治阶级」被挤到 instrument。
    if (isAdjDominant(toks[i])) continue;
    // 动词不当论元。段 2 有两个「产生」，后一个的 before[0] 取到了前一个「产生」，
    //   事件变成「产生 产生 很多」—— 施事是动词自己，句子没有主语了。
    if (isVerbWord(toks[i])) continue;
    // 「的」前面的名词是定语，不是论元。「农民租种地主的土地」里
    //   地主是土地的所有者，不是被租种的东西；受事是后面的土地。
    if (toks[i + 1] === '的') continue;
    // 「…的 X」里的 X 是名词短语中心词，不是谓语。
    //   「大小不同的刑罚」的「刑罚」是「受到」的受事。
    if (i > 0 && toks[i - 1] === '的') continue;
    // 介词后面的是介词宾语，不是谓语。「按规定接受爵位」的「规定」是「按」的宾语。
    if (i > 0 && PREPS.has(toks[i - 1])) continue;
    (i < verbIdx ? before : after).push(i);
  }

  const hasBei = toks.includes('被');
  // 施事优先取集体类实体。汉语长句动词前堆着时间、地点、来源，
  //   取第一个词常常抓到「鸦片战争」「全国」「经济」这些非施事。
  //   阶级/团体/机构/政府/国家 才是典型的施事类别。
  const AGENT_SEMS = new Set(['class|阶级', 'community|团体', 'institution|机构',
    'government|政府', 'country|国家', 'organization|组织', 'group|群体',
    // 人和官职也是施事 —— 「和珅有土地」的和珅、大学士都是人。
    //   缺这两个，人做主语的句子只能退回语序取第一个名词，
    //   「乾隆年间权倾一时的大学士和珅有土地」就抓到时间修饰语里的乾隆。
    'human|人', 'official|官']);
  const isAgentish = (w) => keysOf(w).some(k => {
    if (AGENT_SEMS.has(k)) return true;
    return ancestorsOfSem(k).some(a => AGENT_SEMS.has(a));
  });
  if (before.length) {
    let role = hasBei ? 'patient' : 'agent';
    // 被字句的受事是「被」前面最近的名词 ——
    //   「秦孝公死后，商鞅被车裂」的受事是商鞅，不是句首的秦孝公。
    let pick = hasBei ? before[before.length - 1] : before[0];
    if (!hasBei) {
      // 取离谓语最近的那个，不是第一个 ——
      //   「乾隆年间权倾一时的大学士和珅有土地」里，乾隆是时间修饰语的一部分，
      //   和珅才是主语。取第一个会把施事填成乾隆。
      let ag;
      for (let q = before.length - 1; q >= 0; q--) {
        if (isAgentish(toks[before[q]])) { ag = before[q]; break; }
      }
      if (ag !== undefined) pick = ag;
      else {
        // 动词后不是受事时，动词前的名词才是受事 ——
        //   「不告发奸恶者处以腰斩」的「腰斩」是刑罚本身，不是受刑对象，
        //   受刑的是动词前的「不告发奸恶者」；
        //   「告发奸恶者给予与斩获敌人首级相同的赏赐」的赏赐是给予物，
        //   接受赏赐的是动词前的「告发奸恶者」。
        // 判据只认两种：动词后紧跟动作实例（腰斩 isa=punish），
        //   或动词后带「与…相同/一样」比较结构（比较的是给予物的规格）。
        //   注意不能查 after —— 动作实例本身是动词类，被 isVerbWord 排除在 after 外，
        //   要看原始语序里动词后面那个词。
        const nxt = toks[verbIdx + 1];
        const inst = nxt !== undefined && (() => {
          const r = sl.lookup(nxt);
          return !!(r && r.source === 'instance');
        })();
        const cmp = toks.some(t => t === '相同' || t === '一样' || t === '同等' || t === '相似');
        // 动作实例这条只对「…者」结构生效 ——「…者」是「…的人」，
        //   在处置句里是受处置对象；换成普通名词（「推行变法」的商鞅）就误伤了。
        const zhe = /者$/.test(toks[pick] || '');
        // 及物动词后面没有宾语时，动词前的名词就是受事 ——
        //   「十家连带治罪」的十家是被治的对象，施事（官府）在句外没写。
        //   不及物动词（「一家犯法」）不吃这条，主语仍是施事。
        // 用义原判定这个名词在这个动词下扮演什么角色，不能只看框架里有没有
        //   patient 槽 —— 所有 frame 都补了 agent/patient 底座，槽永远在。
        // 数量短语（「十家」）是新拼出来的 token，本身没有义原，
        //   类别要看量词 —— 家/户/名/位/员 都是人，用它去对动词的 patient。
        const pw = toks[pick];
        const qw = pw.length > 1 && QUANTIFIERS.has(pw.slice(-1)) ? pw.slice(-1) : pw;
        const rp = pickArg(verb, qw);
        const wantPatient = !after.length && rp.ok && rp.best.role === 'patient';
        if ((inst && zhe) || cmp || wantPatient) {
          // 受事槽可能已经被填成动作实例本身（「处以腰斩」的腰斩），
          //   那它是处置结果不是受处置的人，挪到 result，受事让给动词前的名词。
          const cur = slots.patient && slots.patient[0] ? slots.patient[0].word : null;
          const curInst = cur && (() => {
            const r = sl.lookup(cur);
            return !!(r && r.source === 'instance');
          })();
          if (!slots.patient || curInst) {
            if (curInst) {
              if (!slots.result) slots.result = slots.patient;
              slots.patient = null;
            }
            role = 'patient';
          }
        }
      }
    }
    if (!slots[role]) {
      put(role, toks[pick]);
      consumed.add(pick);
    }
  }
  const move = isMoveVerb(verb);
  if (after.length) {
    const i = after[0];
    const r = pickArg(verb, toks[i]);
    let role;
    if (r.ok && NONCORE.has(r.best.role)) role = r.best.role;
    else if (r.ok && r.best.role === 'patient' && !slots.patient) role = 'patient';  // 盖房子
    else if (move && !slots.location) role = 'location';   // 去北京、去市场
    else if (give && !slots.patient) role = 'patient';      // 送我礼物 → 礼物
    else role = 'patient';
    // 处所槽只收处所词。「送」也挂 AlterLocation，可「礼物」不是地方
    if (role === 'location' && !isPlaceWord(toks[i])) role = 'patient';
    if (!slots[role]) { put(role, toks[i]); consumed.add(i); }
  }

  /* 7. 剩下的按框架填。一个槽只填一次 —— 施事已经有「他」了，
        就不该再把「市场」塞进 agent，该退到 location。 */
  for (let i = 0; i < toks.length; i++) {
    if (consumed.has(i) || MARKERS[toks[i]] || isFuncWord(toks[i], toks, i)) continue;
    if (cmpStart >= 0 && cmpEnd > cmpStart && i > cmpStart && i < cmpEnd) continue;
    if (usedWords.has(toks[i])) continue;
    // 连动里前一个动词不是论元 ——「他去市场买菜」的「去」不该占槽
    if (isVerbWord(toks[i])) continue;
    // 定语不是论元。语序那一步已经滤过形容词，兜底这一步也要滤，
    //   否则「封建统治阶级拥有土地」的「封建」会掉进 instrument。
    if (isAdjDominant(toks[i])) continue;
    const r = pickArg(verb, toks[i]);
    if (!r.ok) {
      // 义原对不上但它是处所词 —— 位移句里就是地点（「他去市场买菜」）。
      //   框架里还有空的 patient 槽时先给 patient：「盖房子」房子是产物不是地点。
      if (isPlaceWord(toks[i])) {
        const role = (!slots.patient && 'patient' in frame.slots) ? 'patient'
          : (!slots.location ? 'location' : null);
        if (role) { put(role, toks[i]); consumed.add(i); }
      }
      continue;
    }

    let role = r.best.role;
    // location / time 槽要名词本身真是处所、真是时间。
    //   「送」的框架里有 location，可「礼物」不是处所 —— 它是受事。
    if (role === 'location' && !isPlaceWord(toks[i])) role = 'patient';
    if (role === 'time' && !isTimeWord(toks[i])) role = 'patient';

    if (slots[role]) {
      const alt = (r.all || []).find(x => !slots[x.role]);
      if (!alt) {
        // 唯一匹配的槽被占了。处所词还能退到 location ——「买」把「市场」当 agent，
        //   可 agent 已经有人了，「市场」在句子里是地点。
        if (!slots.location && isPlaceWord(toks[i])) { put('location', toks[i]); consumed.add(i); }
        continue;
      }
      role = alt.role;
    }
    put(role, toks[i]);
    consumed.add(i);
  }

  /* 7.5 「互相/相互/彼此」是互为施受 ——「让他们互相监督检举」里
        他们既是监督的人，也是被监督的人。语序只给得出施事，
        受事靠这个词补上。 */
  if (toks.some(t => t === '互相' || t === '相互' || t === '彼此')
      && slots.agent && slots.agent.length && !slots.patient) {
    slots.patient = [{ ...slots.agent[0] }];
  }

  /* 8. 报缺口：框架要的槽没填上 */
  const want = Object.keys(frame.slots);
  const missing = want.filter(r => !slots[r]);

  return { verb, verbSememe: frame.sememe, slots, frameRoles: want, missing };
}

export function parseEvent(sentence) {

  const toks = fixTokens(sl.tokenize(sentence));
  if (!toks.length) return { ok: false, reason: '句子切不出词', toks };

  /* 1. 找动作。两遍：先找现成的动词，找不到再拆名词性复合词。
        连动取最后一个 ——「他去市场买菜」的主事件是买，不是去。 */
  let verb = null, verbIdx = -1, inlineObj = null;
  for (const allowNounSplit of [false, true]) {
    for (let i = 0; i < toks.length; i++) {
      const t = toks[i];
      if (MARKERS[t] || PRONOUNS.has(t) || isFuncWord(t, toks, i)) continue;
    // 「…的」结构里的动词是定语，不是谓语。
    //   「因为私事斗殴的，根据情节…受到刑罚」里「斗殴」修饰的是人，
    //   整句唯一的谓语是后面的「受到」。不拦的话一个分句会抽出四个谓语，
    //   每个都带着整段的论元，互相污染。
    if (toks[i + 1] === '的') continue;
    // 「…的 X」里的 X 是名词短语中心词，不是谓语（「大小不同的刑罚」）
    if (i > 0 && toks[i - 1] === '的') continue;
    // 介词后面的是介词宾语，不是谓语（「按规定接受爵位」的「规定」）
    if (i > 0 && PREPS.has(toks[i - 1])) continue;
    // 动作类实例（腰斩、刑罚、车裂 isa=punish|处罚）紧跟在动词后面时是宾语，
    //   不是谓语 ——「处以腰斩」的谓语是「处以」，「腰斩」是它的受事。
    //   前面不是动词时（「商鞅被车裂」）它才是谓语。
    if (i > 0 && isVerbWord(toks[i - 1])) {
      const rr0 = sl.lookup(t);
      if (rr0 && rr0.source === 'instance') continue;
    }
      // 紧跟在动词后的单字补语不是谓语 ——「开走」被切开后，走 是补语。
      //   但「去」「来」「开」本身能当谓语，只在前面有动词时才让位。
      if (t.length === 1 && COMPLEMENT.has(t) && i > 0 && isVerbWord(toks[i - 1])) continue;
      const sp = splitVerb(t, allowNounSplit);
      if (sp) { verb = sp.verb; verbIdx = i; inlineObj = sp.obj; }
    }
    if (verb) break;
  }
  if (!verb) return { ok: false, reason: '没找到带框架的动词', toks };

  const r = fillSlots(verb, verbIdx, inlineObj, toks);
  if (!r) return { ok: false, reason: `「${verb}」没有动作框架`, toks };
  return { ok: true, sentence, ...r, toks };
}

/**
 * 找句子里所有能当谓语的词（含位置）。真实叙述一句话常有多个动作，这里全找出来，不做取舍。
 */
export function findVerbCandidates(toks) {
  const out = [];
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    if (MARKERS[t] || PRONOUNS.has(t) || isFuncWord(t, toks, i)) continue;
    // 「…的 X」里的 X 是名词短语中心词，不是谓语（「大小不同的刑罚」）
    if (i > 0 && toks[i - 1] === '的') continue;
    // 介词后面的是介词宾语，不是谓语（「按规定接受爵位」的「规定」）
    if (i > 0 && PREPS.has(toks[i - 1])) continue;
    // 「…的」结构里的动词是定语，不是谓语。
    //   「因为私事斗殴的，根据情节…受到刑罚」里「斗殴」修饰的是人，
    //   整句唯一的谓语是后面的「受到」。不拦的话一个分句抽出四个谓语，
    //   每个都带整段的论元，互相污染。
    if (toks[i + 1] === '的') continue;
    // 「…的」和「…者」两种定语结构，中间的动词是定语不是谓语：
    //   「与投降敌人相同的惩罚」——「投降」修饰「惩罚」，谓语是「给予」；
    //   「不告发奸恶者处以腰斩」——「告发」修饰「者」，谓语是「处以」。
    //   「者」是「…的人」，整段是名词短语，里面的动词一律不领述谓结构。
    //   判据是动词到「的/者」之间没有别的动词；中间夹了动词就是连动，
    //   各自动词各自成句（「下令把百姓编成一什」的「编成」不在这个范围）。
    if (!/^[前后两这那来读记工作]/.test(t)) {
      let j = i + 1;
      let hitZhe = false;
      // 「更/最/很」后面跟形容词再加「的」，这个「的」修饰的是那个名词，
      //   不是动词 ——「接受更高的爵位」的「更高的」修饰「爵位」，
      //   「接受」仍是谓语。整段跳过「副词+形容词+的」再继续扫。
      const DEG = new Set(['更', '最', '很', '太', '较', '非常', '十分', '格外', '尤其']);
      while (j < toks.length) {
        const u = toks[j];
        if (/^[，,；;。！？]$/.test(u)) break;
        // 介词打断宾语域 ——「给予与斩获敌人首级相同的赏赐」里
        //   「给予」后面紧跟「与」，「与」开启的是另一个短语，
        //   再往后的「的」修饰的不是「给予」。不拦的话扫描会一路
        //   走到「赏赐」前面的「的」，把「给予」判成定语，整句丢谓语。
        if (MARKERS[u]) break;
        if (u === '者') { hitZhe = true; break; }
        // 框式介词「在…下/中/上」——「在秦孝公支持下推行变法」的「支持」
        //   修饰「下」，整句谓语是「推行」。只有前面真有「在」才这么判，
        //   否则「放下书」的「下」会把「放」误伤。
        if ((u === '下' || u === '中' || u === '上') && toks.slice(0, i).includes('在')) {
          hitZhe = true; break;
        }
        if (DEG.has(u) || [...DEG].some(d => u.startsWith(d))) {
          // 「更高」被分词合成一个 token，也可能是「更」「高」两个。
          //   统一跳到「的」之后：副词词 → 形容词 → 的。
          j++;
          if (j < toks.length && !isVerbWord(toks[j]) && toks[j] !== '的') j++;
          if (j < toks.length && toks[j] === '的') j++;
          continue;
        }
        if (u === '的') break;
        if (isVerbWord(u)) break;
        j++;
      }
      if (hitZhe || (j < toks.length && toks[j] === '的')) {
        // 定语从句里的谓语要留 ——「拥有大量土地的地主」中「拥有」是定语从句的
        //   核心动词，整段一律拦掉会漏掉这种。
        //   四种情况仍判纯定语：
        //   ① 「…者」结构（hitZhe）
        //   ② 动词前面是介词 ——「与投降敌人相同的惩罚」的「投降」是「与」的宾语
        //   ③ 中间有比较形容词 ——「与…相同的X」
        //   ④ 中间没有名词，或「的」后面跟泛指的人 ——「斗殴的」「有军功的人」
        //      整段是名词短语，「人」是下一分句的施事，不是独立事件
        const between = toks.slice(i + 1, j);
        const hasPrep = i > 0 && MARKERS[toks[i - 1]] && toks[i - 1] !== '被';
        const hasCmp = between.some(u => u === '相同' || u === '一样' || u === '不同'
          || u === '同等' || u === '相似');
        const hasNoun = between.some(u => (sl.sensesOf(u) || []).some(x => x.pos === 'noun'));
        const head = toks[j + 1];
        const generic = !!(head && (PRONOUNS.has(head) || head === '者'));
        if (hitZhe || hasPrep || hasCmp || !hasNoun || generic) continue;
      }
    }
    // 动作类实例（腰斩、刑罚、车裂 isa=punish|处罚）紧跟在动词后面时是宾语，
    //   不是谓语 ——「处以腰斩」的谓语是「处以」。前面不是动词时
    //   （「商鞅被车裂」）它才是谓语。
    if (i > 0 && isVerbWord(toks[i - 1])) {
      // 紧跟动词的单字词是那个动词的宾语成分，不是新谓语 ——
      //   「奖励耕战」的「耕」跟「战」组成名词短语，整句谓语是「奖励」。
      //   谓语不可能连续，动词后面紧跟的单字动词不会另起一个述谓结构。
      if (t.length === 1) continue;
      const rr0 = sl.lookup(t);
      if (rr0 && rr0.source === 'instance') continue;
    }
    // 紧跟动词的单字补语不是谓语
    if (t.length === 1 && COMPLEMENT.has(t) && i > 0 && isVerbWord(toks[i - 1])) continue;
    // 形容词/介词/副词主导的词不是谓语候选：
    //   轻(形11/动2)、不同(形7/动2)、死(形12/动4) 是定语；
    //   按(首义prep)、连(首义adv) 是介词/副词。
    const ss0 = sl.sensesOf(t) || [];
    if (ss0.length) {
      const v0 = ss0.filter(x => x.pos === 'verb').length;
      const a0 = ss0.filter(x => x.pos === 'adj').length;
      if (a0 > v0) continue;
      // 首义项是副词也未必是副词 ——「有」的 senses 第一条是 adv（动趋/存现用法），
      //   可它还有 8 个动词义项，「和珅有土地」的有是真谓语。
      //   只有动词义项不占多数时才按首义项拦（「约」13 义项里 5 个动词）。
      if (ss0[0].pos === 'prep') continue;
      if (ss0[0].pos === 'adv' && v0 <= ss0.length / 2) continue;
      // 首义原不是动作义，且动词义项不占多数 —— 不当谓语候选。
      //   「约」13 个义项里动词占 5，其余是名词/形容词/副词，
      //   可「约800万顷」的「约」是副词，按「有动词义项就算动词」会把它当谓语。
      const h0 = keysOf(t)[0];
      const other = ss0.filter(x => x.pos === 'noun' || x.pos === 'adj' || x.pos === 'adv').length;
      // 只对单字生效 —— 多字词靠 splitVerb 拆动宾，「剪纸」「讲故事」的首义原
      //   也不是动作，可它们确实是动宾短语，在这里拦掉就整句丢谓语。
      if (t.length === 1 && h0 && !isAction(h0) && v0 <= other) continue;
    }
    let sp = splitVerb(t, false);
    if (!sp) sp = splitVerb(t, true);
    if (sp) out.push({ verb: sp.verb, idx: i, obj: sp.obj });
  }
  // 谓语不可能连续：相邻的两个谓语候选，是同一个词被切碎了（推/行、治/罪）。
  //   先试着拼回原词；拼得回来就用整词，拼不回来只留前一个 ——
  //   一个述谓结构只有一个谓语，连续两个谓语在汉语里不成立。
  const merged = [];
  for (const c of out) {
    const prev = merged[merged.length - 1];
    if (prev && c.idx === prev.idx + 1) {
      const joined = prev.verb + c.verb;
      const js = sl.sensesOf(joined) || [];
      if (js.some(x => x.pos === 'verb')) {
        merged[merged.length - 1] = { verb: joined, idx: prev.idx, obj: c.obj || prev.obj };
        continue;
      }
      // 拼不回来。如果前一个的首义项不是动词，它是状语（「分别受到」的「分别」），
      //   用后一个替掉它；否则是连动或并列（「下令…编成」），两个都留。
      const ps = sl.sensesOf(prev.verb) || [];
      if (ps.length && ps[0].pos !== 'verb') {
        merged[merged.length - 1] = c;
        continue;
      }
    }
    merged.push(c);
  }
  // 宾语域：一个述谓结构只有一个谓语，动词之后到下一个谓语候选之前的词，
  //   全归这个动词。域里的词性不影响它当宾语 ——
  //   「允许土地买卖」的受事是「土地买卖」整个（买卖在这里是名词），
  //   「奖励耕战」的受事是「耕战」这个并列复合词。
  //   不合并的话宾语只取域里第一个名词，后面的全丢，
  //   而且丢掉的部分会被当成时间、工具甚至谓语。
  for (let k = 0; k < merged.length; k++) {
    const c = merged[k];
    if (c.obj) continue;                        // 动宾连写已经拆出宾语
    const end = merged[k + 1] ? merged[k + 1].idx : toks.length;
    const parts = [];
    for (let j = c.idx + 1; j < end; j++) {
      const u = toks[j];
      if (MARKERS[u] || /^[，,；;。！？]$/.test(u)) break;
      // 「更高的爵位」「大小不同的刑罚」——「的」前面全是定语，
      //   定语可能有不止一层（大小 + 不同），pop 一个不够，整段清掉。
      //   这条要放在功能词判断之前：「的」本身就是功能词，
      //   先 break 掉的话前面的定语就留下来当宾语了。
      if (u === '的') { parts.length = 0; continue; }
      if (u === '了' || u === '着' || u === '过') continue;
      // 兼语式：「使秦国富强」的「富强」是「秦国」的谓语，宾语到秦国为止。
      //   可「大小不同的刑罚」的「大小」也是形容词，它修饰的却是后面的刑罚 ——
      //   区别在有没有「的」：形容词后面跟「的」是定语，不跟就是谓语。
      const ssu = sl.sensesOf(u) || [];
      if (ssu.length && ssu[0].pos === 'adj'
          && toks[j + 1] !== '的' && toks[j + 2] !== '的') break;
      if (isFuncWord(u, toks, j)) break;
      parts.push(u);
    }
    if (parts.length) c.obj = parts.join('');
  }
  return merged;
}

/**
 * 「…者」是「…的人」，整段是名词短语。
 *   「不告发奸恶者处以腰斩」的主语是「不告发奸恶者」，
 *   不合并的话「告发」被当谓语、「者」被当宾语，
 *   一句话抽出两个事件，而且两个都不是原意。
 *   往回找到段首、标点或介词为止，整段合成一个名词短语。
 */
function mergeZhe(toks) {
  const out = [];
  for (const t of toks) {
    if (t !== '者') { out.push(t); continue; }
    let s = out.length;
    while (s > 0 && !/^[，,；;。！？]$/.test(out[s - 1])
           && !MARKERS[out[s - 1]] && !PREPS.has(out[s - 1])) s--;
    if (s === out.length) { out.push('者'); continue; }
    const np = out.slice(s).join('') + '者';
    out.length = s;
    out.push(np);
  }
  return out;
}

/**
 * 按逗号切分句，但只在「前面已经构成完整述谓结构」时才切。
 *
 * 一段完整的语义（主谓宾齐了）之后，逗号就是分句边界；
 * 只有时间、地点、条件、方式这些前置成分时，逗号不是边界 ——
 *   「公元前356年，商鞅推行变法」的「公元前356年」不是独立分句，
 *   切开主事件就丢时间，所以它作为共享状语挂到后面那句上。
 */
function splitClauses(sentence) {
  const parts = String(sentence).split(/(?<=[，,；;。！？])/).map(x => x.trim()).filter(Boolean);
  const out = [];
  let prefix = '';
  for (const p of parts) {
    const toks = mergeZhe(fixTokens(sl.tokenize(p)));
    const cands = findVerbCandidates(toks);
    if (!cands.length) { prefix += p; continue; }
    out.push(prefix + p);
    prefix = '';
  }
  if (prefix) out.push(prefix);
  return out;
}

/**
 * 多事件解析：每个谓语候选都解析成一个事件。
 *
 * 和 parseEvent 的区别 —— parseEvent 只返回最后一个动词（连动取末尾），
 * 真实历史叙述里这样会丢掉主事件和从句事件：
 *   「卫鞅下令把百姓编成一什，让他们监督检举，实行连坐」
 *   主事件是「下令」，后面三个都是「令」的内容，单事件版本全丢。
 * 这里全部返回，主从关系留给上层按句式判。
 */
export function parseEvents(sentence) {
  // 先分句。教材一段常常四五句，不分句就会把整段的时间词、人物、
  //   地点全塞进每一个动词的槽里 —— 「中华民族具有悠久的文明历史……
  //   涌现出许多杰出人物」抽出 15 个事件，每个事件的 time 槽都挂着
  //   整段 8 个时间词，agent 一律是「中华民族」，论元完全失去区分度。
  //   分句后每句自成论元域，槽位才有意义。
  const clauses = splitClauses(sentence);
  if (clauses.length > 1) {
    const out = [];
    let lastAgent = null;
    for (const c of clauses) {
      const evs = parseEvents(c);
      for (const e of evs) {
        // 承前省略：汉语逗号分句的后句常省主语 ——「他废除井田制，允许土地买卖」
        //   第二句的主语还是「他」。切开以后每段自成论元域，不继承的话
        //   「允许」的施事就空了，切开反而比不切更差。
        //   只在后句完全没有施事时才继承，不覆盖已有判断。
        if ((!e.slots.agent || !e.slots.agent.length) && lastAgent) {
          e.slots.agent = [{ ...lastAgent }];
        }
        // 量词碎片不是真施事。「五家编成一伍」里「五家」是被编的对象，
        //   分词把数量短语切成「五」「家」以后，剩下的「家」按语序顶到了
        //   施事位。它接的是上句「把百姓十家编成一什」的宾语列举，
        //   主语还是上句的主语。
        if (lastAgent && e.slots.agent && e.slots.agent.length
            && QUANT_FRAG.has(e.slots.agent[0].word)) {
          e.slots.agent = [{ ...lastAgent }];
        }
        if (e.slots.agent && e.slots.agent.length) lastAgent = e.slots.agent[0];
      }
      out.push(...evs);
    }
    return out;
  }

  const toks = mergeZhe(fixTokens(sl.tokenize(sentence)));
  if (!toks.length) return [];
  const out = [];
  for (const c of findVerbCandidates(toks)) {
    const r = fillSlots(c.verb, c.idx, c.obj, toks);
    if (r) out.push({ ok: true, sentence, ...r, verbIdx: c.idx, toks });
  }
  return out;
}


/** 把结果摊成一行，便于看 */
export function renderEvent(ev) {
  if (!ev.ok) return `✗ ${ev.reason}`;
  const parts = Object.entries(ev.slots).map(([role, vals]) =>
    `${role}=${vals.map(v => v.word + (v.matched ? `(${v.label})` : '(未对上)')).join('/')}`
  );
  return `${ev.verb} | ${parts.join(' | ')}` + (ev.missing.length ? ` | 缺:${ev.missing.join(',')}` : '');
}

export { sl };
