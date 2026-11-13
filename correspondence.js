/**
 * 跨框架对照 —— 不止两套。
 *
 * 为什么是「框架」不是「书」：一本书的价值不在它讲了什么，在它站在哪个位置看。
 *   同一个现象，不同位置看到的是不同的问题。抄书会得到一堆并列的摘要；
 *   建框架会得到一张「谁在哪里、看到了什么、看不到什么」的图。
 *
 * 为什么不进 chain 推理图：跨框架对照不是「A 通向 B」，是「A 和 B 各自是什么」。
 *   让它参与路径搜索，会推出「价值是价格」这种错结论。
 * 为什么不进 interpretation：那里是框架内部的转化，两边都承认；
 *   这里是一边承认、另一边根本不认这个对象存在。
 *
 * 两种条目格式并存：
 *   老条目  {marx, west, ...}              两方对照，措辞更细
 *   新条目  {topic, sides:{frame:key}, ...} N 方对照
 * 统一用 sidesOf() 读，不用关心是哪种。
 *
 * 查询入口：of(key) / pair(a,b) / render(link) / principle() / frameZh(f)
 */

const DEFAULT_FRAMES = {
  marx: { zh: '马克思政治经济学' },
  west: { zh: '西方主流经济学' },
};

export function buildCorrespondence(sl) {
  const links = (sl.correspondence && sl.correspondence.links) || [];
  const frames = (sl.correspondence && sl.correspondence.frames) || DEFAULT_FRAMES;
  const S = sl.sememes || {};
  const zh = x => (S[x] && S[x].zh) || String(x).split('|')[1] || x;
  /**
   * 框架名 → 中文。
   * 支持「父:子」写法（keynes:minsky = 凯恩斯框架里的明斯基派）——
   * 一个框架内部两派方向相反时，辩驳里必须能指名到派，不能笼统说「凯恩斯说的」。
   */
  const frameZh = f => {
    if (!f) return f;
    const [p, c] = String(f).split(':');
    if (c) {
      const sch = frames[p] && frames[p].schools;
      if (sch && sch[c] && sch[c].zh) return sch[c].zh;
      return c;
    }
    if (frames[f] && frames[f].zh) return frames[f].zh;
    for (const k of Object.keys(frames)) {
      const sch = frames[k].schools;
      if (sch && sch[f] && sch[f].zh) return sch[f].zh;
    }
    return f;
  };

  /**
   * 一条对照里各框架分别用什么概念。
   * 老格式没有 sides，现场拼出来 —— 上层代码不该知道有几种格式。
   */
  const sidesOf = l => {
    if (l.sides) return l.sides;
    const s = { marx: l.marx };
    if (l.west) s.west = l.west;
    return s;
  };

  const byKey = new Map();
  const push = (k, l) => { if (!byKey.has(k)) byKey.set(k, []); byKey.get(k).push(l); };
  for (const l of links) {
    const seen = new Set();
    for (const k of Object.values(sidesOf(l))) {
      if (!k || seen.has(k)) continue;
      seen.add(k); push(k, l);
    }
  }

  const REL_ZH = {
    same:      '同指一件事，只是叫法不同',
    overlap:   '部分重叠，覆盖范围不同',
    contested: '讲同一现象，但对它的本质判断不同',
    absent:    '另一边没有这个概念',
  };

  const root = (sl.correspondence && sl.correspondence.root) || null;

  /**
   * 框架内部的分派。
   *
   * 一个「框架」里常常坐着几派，方向是相反的 —— 诺斯说制度往效率走，
   * 阿西莫格鲁说制度可以是权力工具、长期低效。合成一个 frame 就等于
   * 把分歧抹平了，那「框架」就退化成一个标签。
   *
   * split 里最要紧的是 test：怎么在现实里分辨这两派。
   * 没有 test 的分歧只是并列的两句话，读者还是不知道该信哪个。
   */
  const schoolsOf = f => (frames[f] && frames[f].schools) || null;
  const splitOf   = f => (frames[f] && frames[f].split) || null;
  const splitFrames = () => Object.keys(frames).filter(f => splitOf(f));

  const renderSplit = f => {
    const sp = splitOf(f);
    if (!sp) return '';
    const sch = schoolsOf(f) || {};
    const out = [`【${frameZh(f)}·内部分歧】争的是：${sp.over}`];
    for (const k of Object.keys(sch)) {
      const s = sch[k];
      const path = sp[k];
      out.push(`${s.zh}：${path || s.claim}`);
      if (s.claim && path) out.push(`  一句话：${s.claim}`);
    }
    if (sp.test) out.push(`怎么分：${sp.test}`);
    return out.join('\n');
  };

  /**
   * 辩驳 —— 对照表说的是「同一个词各自什么意思」，辩驳说的是「谁能解释什么、解释不了什么」。
   *
   * 一条辩驳必须有三样东西，缺一样就退化成并列陈列：
   *   covers  这套解释能吃到哪一片现象
   *   blind   它吃不到哪一片 —— 没有 blind 就没有辩驳，只有介绍
   *   clash   谁打谁、打在哪
   * 最后是判断。判断不裁谁对，裁「这是几层」。
   */
  const debates = (sl.correspondence && sl.correspondence.debates) || [];

  const renderDebate = d => {
    if (!d) return '';
    const out = [`【辩题】${d.q}`];
    for (const [f, s] of Object.entries(d.sides || {})) {
      out.push(`${frameZh(f)}：${s.claim}`);
      if (s.covers) out.push(`  能吃：${s.covers}`);
      if (s.blind) out.push(`  吃不到：${s.blind}`);
    }
    if (d.clash && d.clash.length) {
      out.push('—— 交锋 ——');
      for (const [by, to, pt] of d.clash) {
        out.push(`${frameZh(by)} 打 ${frameZh(to)}：${pt}`);
      }
    }
    if (d.verdict) out.push(`【判断·以人为本】${d.verdict}`);
    return out.join('\n');
  };

  return {
    links, zh, REL_ZH, root, frames, sidesOf, frameZh,
    schoolsOf, splitOf, splitFrames, renderSplit,
    debates, renderDebate,
    debate: q => debates.find(d => d.q.includes(q) || q.includes(d.q)) || null,

    /**
     * 根本区别 —— 这张表的总纲。
     *
     * 分两段输出：上面是立场声明，下面是结构性分野。
     * 分野必须说清「谁在上位」，否则「以人为本」只是一句口号 ——
     * 光有态度没有结构，读者不知道这个态度在现实中落在哪。
     */
    principle() {
      if (!root) return '';
      const head = [root.statement, root.expand, root.note].filter(Boolean).join('\n');
      const d = root.divide;
      if (!d) return head;
      const rows = [
        ['根本区别', d.core],
        ['社会这边', d.society],
        ['资本主义', d.capital],
        ['并存',     d.coexist],
        ['失效',     d.failure],
        ['检验点',   d.test],
        ['守住',     d.guard],
      ].filter(([, v]) => v);
      const body = rows.map(([k, v]) => `${k}  ${v}`).join('\n');
      return `${head}\n\n${body}`;
    },

    /** 某个概念在各套框架里分别对应什么 */
    of(key) { return byKey.get(key) || []; },

    /** 具体两个概念是否被建过对照 */
    pair(a, b) {
      return links.find(l => {
        const ks = Object.values(sidesOf(l)).filter(Boolean);
        return ks.includes(a) && ks.includes(b) && a !== b;
      }) || null;
    },

    /**
     * 渲染一条对照。
     *
     * 不能说「共同指什么」—— 那个共同所指不存在。要说的是：
     *   各自覆盖哪片现象、各自造这个概念为了干什么、分歧落在哪。
     * 不给 stance 就成了假装所有理论在讲同一件事。
     */
    render(l, ask) {
      if (!l) return '';
      const st = l.stance || {};
      const out = [];

      // —— N 方对照（sides 格式）——
      if (l.sides) {
        const have = Object.entries(l.sides).filter(([, v]) => v);
        const miss = Object.entries(l.sides).filter(([, v]) => !v).map(([f]) => f);
        if (l.topic) out.push(`现象：${l.topic}`);
        else if (l.phenomenon) out.push(`现象：${l.phenomenon}`);
        out.push(`${have.length} 套框架对同一片现象各自造了概念 —— 不是同一个东西的 ${have.length} 种叫法。`);
        for (const [f, k] of have) {
          const name = frameZh(f);
          const cn = zh(k);
          const txt = st[f];
          out.push(txt ? `${name}「${cn}」：${txt}` : `${name}「${cn}」`);
        }
        for (const f of miss) {
          const txt = st[f];
          out.push(txt ? `${frameZh(f)}：没有这个概念 —— ${txt}` : `${frameZh(f)}：没有这个概念`);
        }
        if (l.diff) out.push(`分歧：${l.diff}`);
        if (l.verdict) out.push(`【判断·以人为本】${l.verdict}`);
        return out.join('\n');
      }

      // —— 两方对照（老格式）——
      const M = zh(l.marx), W = l.west ? zh(l.west) : null;

      if (!W) {
        out.push(`马克思的「${M}」在西方经济学里没有对应概念 —— 不是解释不同，是那个问题在那套框架里不成立。`);
        if (l.phenomenon) out.push(`现象：${l.phenomenon}`);
        if (st.marx) out.push(`马克思：${st.marx}`);
        if (st.west) out.push(`西方为什么没有：${st.west}`);
        if (l.diff) out.push(`分歧：${l.diff}`);
        if (l.verdict) out.push(`【判断·以人为本】${l.verdict}`);
        return out.join('\n');
      }

      if (l.marx === l.west) {
        out.push(`同一个词「${M}」，两套框架里是两样东西 —— 不是同一个东西的两种叫法。`);
      } else {
        out.push(`马克思的「${M}」和西方经济学的「${W}」不是同一个东西的两种叫法 —— 是两个概念各自覆盖同一片现象。`);
      }
      if (l.phenomenon) out.push(`现象：${l.phenomenon}`);
      if (st.marx) out.push(`马克思：${st.marx}`);
      if (st.west) out.push(`西方：${st.west}`);
      if (l.diff) out.push(`分歧：${l.diff}`);
      if (l.verdict) out.push(`【判断·以人为本】${l.verdict}`);
      return out.join('\n');
    },
  };
}
