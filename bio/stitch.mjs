/**
 * bio/stitch.mjs —— 法则之间的拼接：一条法则的边界，就是另一条法则的入口
 *
 * 为什么要有这个文件：
 *   trace.mjs 验的是「一条已经定好的链缺哪环」，链本身还是人写的。
 *   DEMAND 里那六条需求链全是我手填的——我写「主动位移需要收缩、传递、支点」，
 *   这是我的判断，不是从原子推出来的。那是补丁，不是外推。
 *
 *   外推要回答的是：链从哪来。
 *
 * 出发点是 limits 字段。原来 limits 只是给人看的注记，写着「这条法则禁止什么」。
 * 但把它读成结构，它其实是「这条法则自己解决不了什么」：
 *
 *   L-contract.limits[0]  「不能主动伸长——缩短之后只能靠外力拉回原位」
 *   L-antagonist.form     「只能单向做功的元件不能自己复位，复位必须靠方向相反的另一元件」
 *
 * 这两句话是同一件事的两个方向。前者是缺口，后者是补丁。
 * 现在它们靠文字重复表达，没有任何结构承认它们是一对——
 * 所以系统读不出「装了收缩就必须配拮抗」这件事。
 *
 * 一旦标成结构，拼接就是自动的：
 *   一条法则的缺口，被另一条法则的 form 填上 → 前者需要后者。
 *
 * 这里最关键的一步是「约束」这一层。
 * 缺口不是无条件要补的：单向位移不需要复位，只有往复位移才需要。
 * 所以现象不直接指向法则，现象先指向约束，约束再指向补丁。
 *
 *   现象 → 约束（往复/方向恒定/…） → 缺口 → 补丁法则 → 链
 *         ↑ 人写，少          ↑ 自动，全部
 *
 * 压缩就发生在中间这一层：手写六个现象的法则链要写 6×3 条，
 * 手写约束只要写 6 条约束名。法则数涨到 800 条时，约束还是那几个。
 */

import { LAW_MAP } from './causal.mjs';

/* ══════════════════════════════════════════════════════════════════
   一、缺口：这条法则自己解决不了什么
   ══════════════════════════════════════════════════════════════════

   标缺口的标准很严，只标「结构性的、必然的」缺口，不标「可能出问题的地方」。
   区别在于：
     缺口 —— 不补上，这条法则的效果就是一次性的，做不成连续过程
     风险 —— 补不补都成立，只是补上更稳

   例：L-pivot 的「转轴失效整条链失效」是风险，不是缺口——
   转轴不失效时它照样成立，只是要求别失效。
   而 L-contract 的「不能主动伸长」是真缺口——
   它决定了收缩这件事天然做不成往复，必须另有元件。 */

export const GAP = {
  'L-contract': [
    {
      id: 'G-restore',
      what: '缩短之后不能自己伸长，复位必须靠外力',
      /* 补丁是「方向相反的另一个主动元件」，不是「弹簧」之类的被动件——
         被动件只能储存和释放，不能主动把结构拉回任意位置。
         教材八上p.47 的屈肘伸肘就是这个：一组收缩另一组舒张，
         不是同一块肌肉拉长。 */
      patch: ['L-antagonist'],
      src: '八上p.47 屈肘时肱二头肌收缩、肱三头肌舒张；伸肘时相反',
    },
    {
      id: 'G-needs-stimulus',
      what: '不刺激不缩，收缩由外部信号触发，结构本身不产生兴奋',
      /* 这一条的补丁是 L-rhythm，而 L-rhythm 在义原层里还没建。
         所以「心脏为什么能不停跳」这个现象会推出一条指向不存在的法则的链——
         那不是 bug，那是外推在说「这里有个洞，洞的形状是这样的」。
         补丁 id 先写着，法则什么时候建好，这条链就什么时候闭合。 */
      patch: ['L-rhythm'],
      src: '八上p.46 骨骼肌受神经传来的刺激收缩，不刺激不收缩；七下p.60 心肌能够自动地、有节律地收缩',
    },
  ],

  /* L-antagonist 这里故意不标缺口。
     它的 limits 写的是「单块肌肉不能自己把骨复位」——那讲的是被补的那个元件，
     不是它自己。拮抗本身就是那个补丁，补丁没有「需要别人来补自己」的道理，
     它只有一个前提：对方得能主动收缩（这已经写在 needs 里了，不重复标）。
     一开始我把 G-restore 标在两边、让它们互为补丁，结果拼「往复位移」时
     链上已经有 L-contract，就被判成「缺口已补」——一块肌肉自己给自己复位，
     那是把补丁的持有者搞反了。 */

  'L-pivot': [
    {
      id: 'G-fixed-axis',
      what: '杆不能自己绕自己转，必须有外部提供的不动点',
      /* 这一条没有法则能补。不动点只能由结构给（关节），
         不是靠另一条法则。所以 patch 为空，标成「结构补」。
         这类缺口是最有价值的：它说明「法则能推出需求的形状，
         但填不上那个位置」——填的人必须是本体里的实体。 */
      patch: [],
      byStructure: true,
      src: '八上p.46 关节是支点',
    },
  ],

  'L-drive': [
    {
      id: 'G-reverse',
      what: '压差反向时流动也反向，方向由外部决定，法则本身不保证单向',
      patch: ['L-valve'],
      src: '七下p.60 心脏收缩舒张交替，若无瓣膜血液会倒流',
    },
  ],

  'L-valve': [
    {
      id: 'G-drive-source',
      what: '单向阀只整流不产生流，没有压差它无事可做',
      /* 这条缺口的方向跟上面几条相反：它补别人，但自己也缺。
         这就是 needs 字段已经说过的事（L-valve.needs = ['L-drive']），
         这里重复标一次是为了让拼接引擎不必读两个字段。
         两处必须一致，不一致时以 needs 为准——needs 是主，GAP 是展开。 */
      patch: ['L-drive'],
      mirrorOf: 'needs',
      src: 'L-valve.needs',
    },
  ],

  'L-exchange': [
    {
      id: 'G-three-conditions',
      what: '交换要成立，薄、面积、浓度差三条必须同时在场，缺一归零',
      /* 这一条的补丁不是一个「元件」，是三条法则。
         parts 已经写了这个关系，这里标出来是为了让拼接引擎知道
         它不是链上的一环，是一个复合节点。 */
      patch: ['L-area', 'L-dist', 'L-flow', 'L-grad'],
      mirrorOf: 'parts',
      composite: true,
      src: 'L-exchange.parts',
    },
  ],

  /* ── 下面三条是补标的，用来验证这套机制能不能推广到运动系统之外 ──

     标之前先分清一件事：什么叫「真缺口」。

     L-contract 和 L-antagonist 看起来互为补丁，其实不是。
     L-contract 的缺口是「不能复位」——这是结构缺口，得有另一个元件。
     L-antagonist 缺什么？它不缺复位（它自己就是复位机制），
     它缺的是「对方先动」——那是时序前提，已经写在 needs 里。
     所以只有 L-contract 一侧标缺口，拮抗一侧不标。

     L-filter 和 L-reabsorb 才是真互为补丁：
     L-filter 缺「滤出来的可用物质怎么办」，补丁是回收；
     L-reabsorb 缺「没有滤过就无事可做」，补丁是滤过。
     两个缺口是两件事，各标各的。 */

  'L-filter': [
    {
      id: 'G-filtered-out',
      what: '筛孔只决定谁过谁留，留下的有用物质若不管就随废物一起丢了',
      patch: ['L-reabsorb'],
      src: '七上/七下 肾小管重吸收；L-reabsorb.form「收不回来的才是真正的废物」',
    },
  ],

  'L-reabsorb': [
    {
      id: 'G-nothing-to-reabsorb',
      what: '回收的前提是先有「滤出来但还可用」的东西，没有滤过它就无事可做',
      patch: ['L-filter'],
      mirrorOf: 'needs',
      src: 'L-reabsorb.needs = [L-filter]',
    },
  ],

  'L-balance': [
    {
      id: 'G-negative-feedback',
      what: '「产生等于消耗」是结果不是机制，偏差出现时靠什么把它拉回来，这条没说',
      /* 补丁指向一条还不存在的法则。
         血糖高了降、低了升，体温高了散、低了产——教材里这些调节
         全是负反馈，但义原层现在只有 L-feedback（正反馈，自我加速）。
         正反馈让偏差越来越大，恰恰是平衡的反面，不能拿来补。
         所以这条缺口开着，是外推在说：这里少一条法则。 */
      patch: ['L-negative-feedback'],
      src: '七下 血糖/体温调节；八上 激素调节。义原层缺此法则',
    },
  ],

  /* ── 第二批：把剩下 72 条读完，能标的标上 ──

     读的时候用的判据只有一条：这条法则的 form 里，有没有把一个
     **它自己不能提供的前提**当成背景略过了。

     L-support「承压管道需要刚性支架」——「需要支架」就是它的结论，
     需求已经说出来了，不算缺口。
     L-pivot「绕固定轴转动的元件……」——「有固定轴」被当成背景，
     轴从哪来它不说，这才是缺口。

     区别在于：结论即需求的，无缺口；把需求当前提的，有缺口。 */

  'L-demand': [
    {
      id: 'G-negative-feedback',
      what: '只说输入速率「必须」匹配消耗速率，没说靠什么机制让它匹配',
      patch: ['L-negative-feedback'],
      src: '同 L-balance。义原层缺负反馈法则',
    },
  ],

  'L-feedback': [
    {
      id: 'G-negative-feedback',
      what: '正反馈一旦启动就自我加速，它自己不会停',
      patch: ['L-negative-feedback'],
      /* 这条缺口的补丁必须是「刹车」，不是「油门」。
         义原层现在只有 L-feedback 自己——一条只有油门没有刹车的系统，
         推出来的结论只能是「越来越快」，推不出「回到稳定」。
         所以血糖、体温、渗透压这些调节，现在一条都推不了。 */
      src: '七下 血糖调节；八上 体温调节。义原层缺此法则',
    },
  ],

  'L-role': [
    {
      id: 'G-junction',
      what: '过程分段之后，段与段之间必须接得上，接不上整条链就停摆',
      /* why 里自己写了「代价是段与段之间必须接得上」——
         这是法则自己承认的缺口，最硬的一种。
         补丁用 L-route：它管的是「顺序」——两个组分相遇必须在起终点之间。
         顺序接不上是接口失配里最基础的一种，口径、压力、浓度那些更细的
         匹配，现在还没有法则管。 */
      patch: ['L-route'],
      src: 'L-role.why 原文「代价是段与段之间必须接得上，接不上整条链就停摆」',
    },
  ],

  'L-source': [
    {
      id: 'G-what-to-become',
      what: '源头不断产生新单元，但新单元变成什么，这条不管',
      patch: ['L-differentiate'],
      src: '七下 分生区产生新细胞，随后伸长分化',
    },
  ],

  'L-differentiate': [
    {
      id: 'G-cannot-revert',
      what: '分化是单向的，已经分化的单元不再分裂，源头因此会被耗尽',
      patch: ['L-source'],
      src: 'L-source.form「其细胞必须保持持续分裂的能力」',
    },
  ],

  'L-path': [
    {
      id: 'G-no-alternative',
      what: '线路是唯一的，断了没有第二条路可走',
      patch: ['L-regulate'],
      src: 'L-regulate.form「可替代的路径越多，某一环波动时越容易被其他环节缓冲」',
    },
  ],

  'L-ph': [
    {
      id: 'G-ph-stability',
      what: '酶只在窄 pH 范围内有活性，但这个范围靠什么维持，这条不管',
      /* 补丁用 L-buffer。注意 L-buffer 现在的 form 只写了「维持温度和压强」，
         没写 pH——那是数据该补的地方，不是这里能编的。
         先标上补丁关系，L-buffer 的 form 需要另外改。 */
      patch: ['L-buffer'],
      src: '七下 血液中含缓冲物质，维持 pH 稳定',
    },
  ],

  'L-transmit': [
    {
      id: 'G-both-ends-same',
      what: '两端若锚在同一块骨上，收缩时两端互相拉，力全部内耗，等于没传',
      /* 这个缺口是教材直接考过的（八上p.47 练习第4题），
         但它写在了 why 里，没写进 form。form 只说「要有一段连续实体」，
         没说这段实体的两端必须锚在不同部件上。
         补丁不是法则，是结构的连接方式——所以标 byStructure。 */
      patch: [],
      byStructure: true,
      src: '八上p.47 练习第4题「鸟的胸肌的两端是否都附着在胸骨上」',
    },
  ],
};

/* ══════════════════════════════════════════════════════════════════
   一·补、明确判过「无缺口」的法则
   ══════════════════════════════════════════════════════════════════

   这张表不是为了完整性好看，是为了把「没标」和「判过没有」分开。

   之前 80 条只标了 8 条，剩下 72 条是没读，不是没问题。
   跑出来的「全部闭合」只对标的 8 条成立，对另外 72 条无话可说——
   而报告上看不出这个区别，那是最危险的一种假通过。

   现在逐条读过，按「为什么没有缺口」分类。分类本身也是判断，
   不是免检标签：换一条同类的新法则进来，仍然要单独看一遍。 */

export const NO_GAP = {
  比例: {
    why: '只描述量与量的比例关系，自身没有边界问题——量小了效果弱，但效果还在，不构成「做不成」',
    laws: ['L-thick', 'L-area', 'L-dist', 'L-flow', 'L-tube', 'L-count', 'L-scale',
      'L-enzyme', 'L-heat', 'L-magnify', 'L-conc', 'L-lens', 'L-gas-volume'],
  },
  判据: {
    why: '回答「按什么判」，判据本身不需要别的东西支撑；判错的代价是判错，不是做不成',
    laws: ['L-class', 'L-life', 'L-origin', 'L-sim', 'L-record', 'L-unit',
      'L-homolog', 'L-tradeoff', 'L-limit', 'L-select', 'L-upstream'],
  },
  守恒: {
    why: '守恒律与单向流，说的是「总量怎么变」，不依赖任何外部条件',
    laws: ['L-conserve', 'L-cycle', 'L-energy', 'L-accum'],
  },
  结论即需求: {
    why: 'form 本身就是「需要 X」，需求已经说出来了——L-support 说「需要刚性支架」，'
      + '支架从哪来它不欠，因为它已经把这件事当结论讲了',
    laws: ['L-support', 'L-deform', 'L-barrier', 'L-compat', 'L-protect',
      'L-store', 'L-ductless', 'L-overflow', 'L-cycle-period', 'L-pressure'],
  },
  方法: {
    why: '实验与处置的方法论，规定怎么做，不描述世界',
    laws: ['L-indicator', 'L-control-var', 'L-match'],
  },
  过程: {
    why: '描述一个过程怎么发生，过程本身闭合，不依赖别的法则来收尾',
    laws: ['L-mix', 'L-trap', 'L-vibrate', 'L-friction', 'L-mechanical',
      'L-catalyst', 'L-priority', 'L-locate', 'L-window', 'L-hormone',
      'L-signal', 'L-control', 'L-hierarchy', 'L-regulate', 'L-transport',
      'L-route', 'L-optics', 'L-grad', 'L-dissolve',
      'L-small', 'L-buffer', 'L-convert'],
  },
  补丁侧: {
    why: '它本身是补丁，不是缺口持有者。它缺的「对方先动」是时序前提，'
      + '已经写在 needs 里，不是结构缺口——一块肌肉自己能复位，'
      + '不需要另一块来教它怎么复位。把补丁也标成有缺口，'
      + '会让「往复位移」在链上已经有收缩时被判成「缺口已补」，'
      + '等于一块肌肉自己给自己复位，补丁的持有者搞反了',
    laws: ['L-antagonist'],
  },
  复合: {
    why: '它是几条法则的复合，parts 就是组成它的法则。缺口由组成法则各自承担，'
      + '不在这里重复标——重复标会让同一条缺口在链上被补两次。'
      + '复合的价值是「几步串成一条链」这个整体结论，不是它自己还能再缺什么',
    laws: ['L-pressure-flow'],
  },
};

/* ══════════════════════════════════════════════════════════════════
   二、补丁的反向索引（自动生成，不手写）
   ══════════════════════════════════════════════════════════════════ */

/** gapId -> 能补它的法则 id 列表 */
export const PATCHER = (() => {
  const m = new Map();
  for (const [lawId, gaps] of Object.entries(GAP)) {
    for (const g of gaps) {
      for (const p of g.patch || []) {
        if (!m.has(g.id)) m.set(g.id, new Set());
        m.get(g.id).add(p);
      }
    }
  }
  const out = {};
  for (const [k, v] of m) out[k] = [...v];
  return out;
})();

/* ══════════════════════════════════════════════════════════════════
   三、约束：现象先指向约束，约束再指向补丁
   ══════════════════════════════════════════════════════════════════

   为什么不在现象上直接写「需要 L-antagonist」：
   那样每个现象都要重写一遍法则，法则一改，六条需求链全部作废。
   约束是现象的性质，法则的实现方式变了约束不变。
   屈肘伸肘的复位靠拮抗肌，将来若有别的复位机制，改 GAP 一处就够。 */

export const CONSTRAINT = {
  往复: {
    label: '过程要能反复进行，不是一次性的',
    gaps: ['G-restore'],
  },
  方向恒定: {
    label: '流动方向必须固定，不能随驱动源反向',
    gaps: ['G-reverse'],
  },
  有驱动源: {
    label: '整流结构之外还得有人造压差',
    gaps: ['G-drive-source'],
  },
  自主: {
    label: '不需要外部信号触发，结构本身能自发兴奋',
    gaps: ['G-needs-stimulus'],
  },
};

/* ══════════════════════════════════════════════════════════════════
   四、拼接引擎
   ══════════════════════════════════════════════════════════════════ */

/**
 * 给一组法则，检查它们的缺口补没补上。
 *
 * @param {string[]} lawIds  链上已有的法则
 * @param {string[]} constraintNames  这个现象要求哪些约束
 * @returns {{closed:boolean, open:[], added:[], byStructure:[], notes:[]}}
 */
export function stitch(lawIds, constraintNames = []) {
  const have = new Set(lawIds);
  const needGaps = new Set();
  for (const c of constraintNames) {
    for (const g of CONSTRAINT[c]?.gaps || []) needGaps.add(g);
  }

  const open = [];
  const added = [];
  const byStructure = [];
  const notes = [];

  /* 只检查「约束要求补的」缺口。
     不检查全部缺口，因为单向位移本来就不需要复位——
     把所有缺口都要求补齐，等于把「能动一次」判成不成立。 */
  for (const gid of needGaps) {
    const patchers = PATCHER[gid] || [];
    if (patchers.length === 0) {
      /* 没有法则能补。找哪条法则声明了这个缺口且标了 byStructure。 */
      const holder = Object.entries(GAP).find(([, gs]) => gs.some(g => g.id === gid));
      const g = holder?.[1].find(x => x.id === gid);
      byStructure.push({ gap: gid, what: g?.what || null, holder: holder?.[0] || null });
      continue;
    }
    const inChain = patchers.filter(p => have.has(p));
    if (inChain.length === 0) {
      /* 缺口开着。把第一个补丁当作建议加上——注意这里只「建议」，
         不自动接受：拼出来的链要人看过才能算数。 */
      open.push({ gap: gid, couldBe: patchers });
    } else {
      added.push({ gap: gid, by: inChain });
    }
  }

  return {
    lawIds: [...lawIds],
    constraints: constraintNames,
    closed: open.length === 0,
    open,
    added,
    byStructure,
    notes,
  };
}

/**
 * 从种子法则出发，按约束自动补齐缺口，展开成一条链。
 *
 * 只做一层补齐，不做递归展开。原来写过递归，但它会把补丁自己的所有缺口
 * 都拉进来，链会无限膨胀，而且膨胀出来的东西没人能审。
 * 现在改成：补完之后扫一遍整条链，把还开着的缺口全部报出来，
 * 由调用方判断哪些必须补、哪些得靠结构补。
 *
 * @returns {{chain:string[], trace:object[], openGaps:object[]}}
 *   openGaps 里 byStructure=true 的，是「法则推得出需求、但法则填不上」的位置——
 *   这些位置必须由本体里的实体来填。这是外推真正有用的产物：
 *   它不是给你一条链，是告诉你该去找什么东西。
 */
export function expand(seedLaws, constraintNames = []) {
  const chain = [...seedLaws];
  const have = new Set(chain);
  const trace = [];

  for (const cname of constraintNames) {
    const spec = CONSTRAINT[cname];
    if (!spec) {
      trace.push({ constraint: cname, action: 'unknown-constraint' });
      continue;
    }
    for (const gid of spec.gaps) {
      /* 先看这个缺口是不是已经被链上某条法则补上了。
         原来这里写的是 have.has(gid)——拿缺口 id 去链上找，
         永远找不到，因为链上放的是法则 id。结果「有驱动源」
         这种已经满足的约束被报成 no-law-can-patch。 */
      const inChain = (PATCHER[gid] || []).filter(p => have.has(p));
      if (inChain.length) {
        trace.push({ constraint: cname, gap: gid, action: 'already-present', by: inChain });
        continue;
      }
      const patchers = PATCHER[gid] || [];
      if (!patchers.length) {
        trace.push({ constraint: cname, gap: gid, action: 'no-law-can-patch' });
        continue;
      }
      /* 有多个候选时，优先选前提已经满足的那个——
         这不是启发式排序，是唯一有依据的判据：前提不满足的补丁
         加进来还得再补一次，等于把缺口往后推一层。 */
      const ready = patchers.filter(p =>
        (LAW_MAP.get(p)?.needs || []).every(n => have.has(n)));
      const pick = ready[0] || patchers[0];
      chain.push(pick);
      have.add(pick);
      trace.push({
        constraint: cname, gap: gid, action: 'added', law: pick,
        reason: ready.length ? '前提已满足' : '前提未满足，缺口被后推一层',
      });
    }
  }

  /* 补完之后扫一遍：整条链上还有哪些缺口开着。
     注意这里扫的是全部缺口，不只是约束点名的那些——
     因为补进来的法则可能带进新缺口。

     required 这个标记很重要：
     约束点名的缺口必须补，补不上这条链就不成立；
     没点名的只是「这个位置空着」，链照样成立。
     不区分这两者，会把「能动一次」判成「必须能复位」。 */
  const requiredGaps = new Set(
    constraintNames.flatMap(c => CONSTRAINT[c]?.gaps || []));
  const openGaps = [];
  for (const lid of chain) {
    for (const g of GAP[lid] || []) {
      if ((g.patch || []).some(p => have.has(p))) continue;
      openGaps.push({
        law: lid,
        gap: g.id,
        what: g.what,
        required: requiredGaps.has(g.id),
        byStructure: !!g.byStructure,
        couldBe: g.patch || [],
      });
    }
  }

  return { chain, trace, openGaps };
}

/* ══════════════════════════════════════════════════════════════════
   五、从约束反推需求链，跟手写 DEMAND 对照
   ══════════════════════════════════════════════════════════════════

   这一节是验证用的。trace.mjs 里 DEMAND 是手写的六条链，
   现在看看：给定同样的现象 + 约束，能不能自动拼出一样的链。
   拼得出来，说明外推成立；拼不出来，差异在哪就是法则标错或规则不够。 */

export const PHENOMENON_SPEC = {
  主动位移: {
    seeds: ['L-contract', 'L-transmit', 'L-pivot'],
    constraints: [],
    note: '能动一次即可，不要求复位',
  },
  往复位移: {
    seeds: ['L-contract', 'L-transmit', 'L-pivot'],
    constraints: ['往复'],
    note: '要能来回动',
  },
  血液循环: {
    seeds: ['L-drive', 'L-thick'],
    constraints: ['方向恒定', '有驱动源'],
    note: '心搏是间歇的，压差会反向',
  },
  物质运输: {
    seeds: ['L-dissolve', 'L-drive'],
    constraints: [],
    note: '不要求方向恒定',
  },
  气体交换: {
    seeds: ['L-exchange'],
    constraints: [],
    note: 'L-exchange 是复合节点，parts 展开成三条',
  },
  自身收缩: {
    seeds: ['L-contract'],
    constraints: [],
    note: '单向收缩，不要求复位',
  },
  自主节律收缩: {
    seeds: ['L-contract'],
    constraints: ['自主'],
    /* 这条链会推出 L-rhythm，而 L-rhythm 在义原层里没有。
       所以 derive() 的 allLawsExist 会是 false——这不是失败，
       是外推在指出「洞的形状」。手写 DEMAND 里这条链是报疑的活样本，
       现在自动推出来的结论要跟它一致：缺的是法则，不是能力。 */
    note: '不依赖外部指令、按自身节律持续收缩',
  },
};

/** 对一个现象做自动展开，报告拼出来的链跟种子差在哪 */
export function derive(phenomenon) {
  const spec = PHENOMENON_SPEC[phenomenon];
  if (!spec) return null;
  const { chain, trace, openGaps } = expand(spec.seeds, spec.constraints);
  return {
    phenomenon,
    note: spec.note,
    seeds: spec.seeds,
    constraints: spec.constraints,
    derived: chain,
    added: chain.filter(c => !spec.seeds.includes(c)),
    trace,
    openGaps,
    allLawsExist: chain.every(c => LAW_MAP.get(c)),
  };
}

/* ══════════════════════════════════════════════════════════════════
   六、缺口覆盖率审计
   ══════════════════════════════════════════════════════════════════

   三种状态必须分开数，不能混：
     已标缺口 —— 读过，发现边界问题
     判过无缺口 —— 读过，判定它没有边界问题
     还没审 —— 没读过

   把第三种混进第二种，就是「全部闭合」这种假通过。
   所以这个函数的核心输出不是覆盖率百分比，是 unreviewed 那张名单——
   它非空，就说明还有法则没读，任何「全绿」的结论都不作数。 */

export function auditGaps() {
  const marked = new Set(Object.keys(GAP));
  const cleared = new Set(Object.values(NO_GAP).flatMap(c => c.laws));
  const all = [...LAW_MAP.keys()];

  const both = [...marked].filter(id => cleared.has(id));
  const neither = all.filter(id => !marked.has(id) && !cleared.has(id));
  const ghost = [...marked, ...cleared].filter(id => !LAW_MAP.get(id));

  return {
    total: all.length,
    marked: [...marked].length,
    cleared: [...cleared].length,
    unreviewed: neither,
    contradiction: both,
    ghost,
    ok: neither.length === 0 && both.length === 0 && ghost.length === 0,
  };
}
