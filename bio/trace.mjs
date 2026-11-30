/**
 * bio/trace.mjs —— 因果追溯 + 必要性检验
 *
 * causal.mjs 是正向的：给定事实和法则，拼出一段解释。它答不了反过来的问题
 * ——「骨为什么不能动」。
 *
 * 那个问题要的不是解释，是追溯：
 *   运动 → 需要力 → 力需要能收缩的结构 → 骨没有 → 所以骨不能主动运动
 *
 * 追溯和解释的分工：
 *   解释 = 事实 + 法则 → 一段话（给人读）
 *   追溯 = 现象 + 需求链 + 实体能力 → 一条链 + 断点（可检验）
 *
 * 为什么追溯必须能证伪：
 *   一条链只要能走通，就永远能走通——除非拿反例去打它。
 *   反例有两种：
 *     缺某环却能做到   → 这一环不是必要条件
 *     有全部环却做不到 → 这条链不充分
 *   两种都要查，否则追溯只是换了个说法的讲故事。
 *
 * 能力怎么表示：
 *   一条法则 = 一种能力。实体挂了某条法则，就是具备那种能力。
 *   不另造一层——法则本身就是「这类结构能干什么」的声明，
 *   再建一个能力表就是同一件事写两遍，两遍迟早对不上。
 */

import { PARTS, PART_MAP } from './body.mjs';
import { LAW_MAP } from './causal.mjs';

/* ══════════════════════════════════════════════════════════════════
   一、需求链：现象 → 必须具备的能力
   ══════════════════════════════════════════════════════════════════ */

/**
 * 每条需求写三样：需要哪条法则、它在链上扮演什么角色、为什么缺不得。
 *
 * why 不是修辞，是证伪的靶子。要反驳一条需求，就指出它的 why 在什么条件下不成立。
 */
export const DEMAND = {
  主动位移: {
    label: '物体绕固定轴改变位置',
    needs: [
      {
        cap: 'L-contract', role: '力源',
        why: '位置改变需要做功，而只有能主动缩短的结构才能对外输出拉力；不缩短的结构只能被动受力。',
      },
      {
        cap: 'L-transmit', role: '传递',
        why: '力源和受力点通常不重合，中间必须有连续、能承拉的实体；路径一断，力到不了受力点。',
      },
      {
        cap: 'L-pivot', role: '支点',
        why: '没有固定轴，收缩只会让整体平移；只有绕轴转，位移才是可重复、可控制的方向改变。',
      },
    ],
  },

  自身收缩: {
    label: '结构沿长轴缩短',
    needs: [
      {
        cap: 'L-contract', role: '力源',
        why: '收缩就是这个能力本身；没有它，结构在受力时只会被动变形，不会主动缩短。',
      },
    ],
  },

  血液循环: {
    label: '液体在封闭管道内持续单向流动',
    needs: [
      {
        cap: 'L-drive', role: '驱动',
        why: '流动必须由两端压差驱动；没有压差，液体停在原地，管道再完整也不流动。',
      },
      {
        cap: 'L-valve', role: '整流',
        why: '驱动源是间歇的（心搏），没有单向阀，压力反向时液体会倒流回去。',
      },
      {
        cap: 'L-thick', role: '做功',
        why: '泵到越远、阻力越大，需要的压力越大，而压力由壁厚决定；壁不够厚就压不出去。',
      },
    ],
  },

  气体交换: {
    label: '两种介质之间净转移气体',
    needs: [
      {
        cap: 'L-exchange', role: '界面',
        why: '交换要同时满足薄、面积大、有浓度差三条；缺一条，净流量为零。',
      },
    ],
  },

  自主节律收缩: {
    label: '不依赖外部指令、按自身节律持续收缩',
    needs: [
      {
        cap: 'L-contract', role: '力源',
        why: '先得能收缩，才谈得上按节律收缩。',
      },
      {
        cap: 'L-rhythm', role: '起搏',
        why: '骨骼肌等一次神经冲动才动一次；要「不停」，结构本身必须能自发产生兴奋。没有这一条，离开指令就停。',
      },
    ],
  },

  物质运输: {
    label: '物质随液体被带到远处',
    needs: [
      {
        cap: 'L-dissolve', role: '载带',
        why: '不溶解的物质无法随液体走，只会沉在管道里堵住；能带多少由溶剂量决定。',
      },
      {
        cap: 'L-drive', role: '驱动',
        why: '液体不动，溶解得再好也运不走。',
      },
    ],
  },
};

/* ══════════════════════════════════════════════════════════════════
   二、已知表现：哪些实体确实会做这件事
   ══════════════════════════════════════════════════════════════════ */

/**
 * 这张表是证伪的基准，不是结论的来源。
 *
 * 它只记「教材明说会 / 明说不会」的实体，来源写进 src。
 * 不写「我觉得应该会」——那等于用结论去验结论。
 *
 * scope 决定怎么判：
 *   self（默认）  只看这个实体自己挂的法则
 *   system        这个实体连同它下面所有零件一起看
 *
 * 「骨本身不能运动」和「运动系统能产生运动」两句话同时成立，
 * 靠的就是这个区分：骨是 self 判 deny，系统是 system 判 affirm。
 * 不分层，这两句话会互相打架。
 */
export const BEHAVES = {
  主动位移: {
    yes: [
      { id: 'body:运动系统', scope: 'system', src: '八上p.45~46 运动系统产生运动' },
    ],
    no: [
      { id: 'body:骨', src: '八上p.46 骨本身不能运动，要靠骨骼肌牵拉' },
      { id: 'body:关节', src: '八上p.46 关节是支点，不是动力' },
      { id: 'body:骨骼肌', src: '八上p.46 单块肌肉只能收缩牵拉，不产生位移' },
      { id: 'body:肌腱', src: '八上p.46 肌腱只传力，不收缩' },
    ],
  },

  自身收缩: {
    yes: [
      { id: 'body:骨骼肌', src: '八上p.46 受刺激收缩' },
      { id: 'body:肌腹', src: '八上p.46 肌腹是收缩的部分' },
      { id: 'body:肱二头肌', src: '八上p.47 屈肘时收缩' },
      { id: 'body:肱三头肌', src: '八上p.47 伸肘时收缩' },
      { id: 'body:心脏', src: '七下p.60 心肌收缩推动血液循环' },
    ],
    no: [
      { id: 'body:骨', src: '八上p.46 骨本身不能运动' },
      { id: 'body:肌腱', src: '八上p.46 肌腱不收缩，只传力' },
      { id: 'body:关节软骨', src: '八上p.46 只减摩缓冲' },
    ],
  },

  血液循环: {
    yes: [
      { id: 'body:循环系统', scope: 'system', src: '七下p.60 血液循环' },
    ],
    no: [],
  },

  气体交换: {
    yes: [
      { id: 'body:肺泡', src: '七下p.45 肺泡与血液气体交换' },
    ],
    no: [],
  },

  自主节律收缩: {
    yes: [
      { id: 'body:心脏', src: '七下p.60 心肌能够自动地、有节律地收缩' },
    ],
    no: [
      { id: 'body:骨骼肌', src: '八上p.46 骨骼肌受神经传来的刺激收缩，不刺激不收缩' },
      { id: 'body:肱二头肌', src: '八上p.47 需神经冲动才收缩' },
    ],
  },

  物质运输: {
    /* 承载者是循环系统，不是血液。
       血液是介质，自己不产生流动——把血液当承载者，追溯会判它缺 L-drive，
       然后得出「血液不能运输」的荒谬结论。缺的不是能力，是主语选错了。 */
    yes: [
      { id: 'body:循环系统', scope: 'system', src: '七下p.56~60 血液在循环系统中运输物质' },
    ],
    no: [],
  },
};

/* ══════════════════════════════════════════════════════════════════
   三、能力判定：直接挂 → 展开 parts → 判缺
   ══════════════════════════════════════════════════════════════════ */

const has = (e, cap) => Array.isArray(e.sememes) && e.sememes.includes(cap);

function entityOf(id) {
  const e = PART_MAP.get(id);
  if (e) return e;
  for (const p of PARTS) if (p.name === id) return p;
  return null;
}

/**
 * 这个实体具不具备某项能力。
 *
 * 三级判定：
 *   ① 直接挂了这个法则          → 具备
 *   ② 法则有 parts（粗写细写的同一件事）→ 展开，全部具备才算具备
 *   ③ 都没有                    → 缺
 *
 * 只看 parts，不看 needs。needs 是「这条法则要成立还得有另一条」，
 * 那属于链的完整性，不属于这个实体有没有这项能力。
 * 混进来的后果：L-valve 标了 needs L-drive，于是有瓣膜没压差的地方
 * 会被判成「没有瓣膜功能」——它明明有，只是驱动没了。
 */
function capOf(e, cap, depth = 0) {
  if (depth > 4) return { ok: null, via: '展开过深' };
  if (has(e, cap)) return { ok: true, via: 'direct' };

  const law = LAW_MAP.get(cap);
  /* 法则本身不存在，跟「实体没挂这条法则」是两件事：
     前者是义原层有个洞，后者是这个实体缺这项能力。
     都判 deny 会把「我不知道这条法则」说成「它没有这个能力」——
     那是把无知伪装成结论。这一支必须单独报疑。 */
  if (!law) return { ok: null, via: '法则未建' };
  if (law && Array.isArray(law.parts) && law.parts.length) {
    const subs = law.parts.map(p => ({ cap: p, ...capOf(e, p, depth + 1) }));
    const allOk = subs.every(s => s.ok === true);
    const anyNull = subs.some(s => s.ok === null);
    return {
      ok: allOk ? true : (anyNull ? null : false),
      via: `parts:${law.parts.join('+')}`,
      subs,
    };
  }
  return { ok: false, via: 'missing' };
}

/** system 作用域：先看自己，再看全部零件（递归 madeOf） */
function capInSystem(e, cap, depth = 0) {
  if (depth > 6) return { ok: null, by: '层数过深' };
  const self = capOf(e, cap);
  if (self.ok === true) return { ok: true, by: e.name || e.id };

  for (const cid of e.madeOf || []) {
    const c = PART_MAP.get(cid);
    if (!c) continue;
    const r = capInSystem(c, cap, depth + 1);
    if (r.ok === true) return { ok: true, by: r.by };
  }
  return { ok: false, by: null };
}

/* ══════════════════════════════════════════════════════════════════
   四、追溯
   ══════════════════════════════════════════════════════════════════ */

/**
 * 追溯一个实体在某个现象上的能力覆盖。
 *
 * 返回三态之一：
 *   affirm  每一环都有 → 它能做（还要过反例检验才算证明）
 *   deny    缺环 → 它不能做，并指出断在哪
 *   doubt   链没建 / 实体没挂任何义原 / 实体不存在 → 判不了
 */
export function trace(entityId, phenomenon, opts = {}) {
  const scope = opts.scope || 'self';
  const chain = DEMAND[phenomenon];
  if (!chain) {
    return {
      entity: entityId, phenomenon, verdict: 'doubt',
      reason: `现象「${phenomenon}」的需求链还没建，不知道它需要什么，判不了。`,
      gaps: [], cover: null,
    };
  }

  const e = entityOf(entityId);
  if (!e) {
    return {
      entity: entityId, phenomenon, verdict: 'doubt',
      reason: `义原层里没有「${entityId}」，无法追溯。`,
      gaps: [], cover: null,
    };
  }

  const sememes = e.sememes || [];
  if (!sememes.length && scope === 'self') {
    return {
      entity: e.id, name: e.name, phenomenon, verdict: 'doubt',
      reason: `${e.name} 没有挂任何法则，它的能力无从判定——不是缺，是没记。`,
      gaps: chain.needs.map(n => ({ ...n, ok: null })),
      cover: { have: 0, total: chain.needs.length },
    };
  }

  const judge = scope === 'system'
    ? (cap) => capInSystem(e, cap)
    : (cap) => capOf(e, cap);

  const rows = chain.needs.map(n => {
    const r = judge(n.cap);
    return { cap: n.cap, role: n.role, why: n.why, ok: r.ok, via: r.via, by: r.by };
  });
  /* 明确缺环 → deny；只是判不了 → doubt。
     把 ok=null 算进 deny，等于把「我不知道」说成「它不行」——
     这是义原层最不能犯的错，比判错还糟：判错能改，伪装成结论的无知很难被发现。 */
  const gaps = rows.filter(r => r.ok === false);
  const unknown = rows.filter(r => r.ok === null);
  const verdict = gaps.length ? 'deny' : unknown.length ? 'doubt' : 'affirm';

  return {
    entity: e.id,
    name: e.name,
    phenomenon,
    scope,
    verdict,
    unknown,
    rows,
    gaps,
    cover: { have: rows.length - gaps.length, total: rows.length },
    reason: gaps.length
      ? `${e.name} 缺 ${gaps.map(g => `${g.cap}（${g.role}）`).join('、')}，所以做不到「${chain.label}」。`
      : unknown.length
        ? `${e.name} 在 ${unknown.map(u => `${u.cap}（${u.role}，${u.via}）`).join('、')} 上判不了——不是它没有这项能力，是我们还没写下这条法则。`
        : `${e.name} 具备全部 ${rows.length} 项能力，可以做「${chain.label}」。`,
  };
}

/* ══════════════════════════════════════════════════════════════════
   五、证伪：拿反例去打这条链
   ══════════════════════════════════════════════════════════════════ */

/**
 * 全库检验一个现象的需求链。
 *
 * 两类反例，缺一不可：
 *
 *   反例 A（必要性不成立）：说不会做，却全部能力齐备
 *     → 说明这些能力加起来还不够，链漏了东西。
 *
 *   反例 B（充分性不成立）：说会做，却缺环
 *     → 两种可能：链标错了，或者模型漏挂了法则。
 *       要人来判是哪一种，不能自动归因。
 */
export function falsify(phenomenon) {
  const chain = DEMAND[phenomenon];
  const base = BEHAVES[phenomenon];
  if (!chain || !base) {
    return { phenomenon, ok: false, reason: '需求链或基准表没建' };
  }

  /* 前置：链上每一环的法则都得先在义原层里存在。
     少一条，整条链就判不了——不是某个实体缺能力，是这套知识还没建。
     这时候对单个实体下判断，得到的每个 deny 都是假否定：
     它缺的其实是「我们还没写下这条法则」。 */
  const missingLaws = chain.needs
    .filter(n => !LAW_MAP.get(n.cap))
    .map(n => n.cap);

  if (missingLaws.length) {
    return {
      phenomenon, label: chain.label,
      needs: chain.needs.map(n => `${n.cap}（${n.role}）`),
      chainBroken: true, missingLaws,
      yes: [], no: [], counterA: [], counterB: [], unknown: [],
      ok: false,
      reason: `需求链上的 ${missingLaws.join('、')} 在义原层里还没有定义，整条链判不了。`
        + '不是实体缺能力，是法则没建。',
    };
  }

  const check = list => list.map(({ id, scope, src }) => {
    const t = trace(id, phenomenon, { scope });
    return {
      id, name: t.name || id, src, scope: scope || 'self',
      verdict: t.verdict,
      gaps: (t.gaps || []).map(g => g.cap),
      rows: t.rows || [],
    };
  });

  const yes = check(base.yes);
  const no = check(base.no);

  const counterA = no.filter(r => r.verdict === 'affirm');
  const counterB = yes.filter(r => r.verdict === 'deny');
  const unknown = [...yes, ...no].filter(r => r.verdict === 'doubt');

  return {
    phenomenon,
    label: chain.label,
    needs: chain.needs.map(n => `${n.cap}（${n.role}）`),
    yes, no, counterA, counterB, unknown,
    ok: !counterA.length && !counterB.length && !unknown.length,
  };
}

/* ══════════════════════════════════════════════════════════════════
   六、必要性：这一环有没有替代者
   ══════════════════════════════════════════════════════════════════ */

/**
 * 最初想用「摘掉这一环再跑一遍」来验必要性，跑出来全是「非必要」，是错的。
 *
 * 错在哪：摘掉 cap 之后，剩下的环对每个实体都还是齐的——
 * 因为「剩下的环」本来就不包含被摘掉的那个。判据问错了问题：
 * 它问的是「其他环还在不在」，而不是「这一环能不能被替代」。
 *
 * 真正的必要性是槽位问题：
 *   一条链上的每一环占一个槽位（力源、传递、支点……）。
 *   槽位里只有一条法则能填 → 这一环没有替代，缺了就断，必要。
 *   槽位里还有别的法则能填 → 有替代路径，这一环不是唯一的路。
 *
 * 所以必要性是结构属性，不是数据属性。它不随实体变化，
 * 只随「义原层里有没有别的法则能占这个槽」变化。
 * 新增一条能当力源的法则，所有链上的「力源」必要性会自动重估。
 */
export const SLOT = {
  力源: ['L-contract'],
  传递: ['L-transmit'],
  支点: ['L-pivot'],
  驱动: ['L-drive'],
  整流: ['L-valve'],
  做功: ['L-thick'],
  界面: ['L-exchange'],
  载带: ['L-dissolve'],
};

export function necessity(phenomenon, cap) {
  const chain = DEMAND[phenomenon];
  if (!chain) return null;
  const need = chain.needs.find(n => n.cap === cap);
  if (!need) {
    return { phenomenon, cap, inChain: false, reason: '这条能力不在需求链上，摘掉不影响' };
  }
  const alts = (SLOT[need.role] || []).filter(c => c !== cap);
  return {
    phenomenon, cap, role: need.role, alts,
    necessary: alts.length === 0,
    reason: alts.length === 0
      ? `「${need.role}」这个槽位目前只有 ${cap} 能填，摘掉它这个环节就没人承担——必要。`
      : `「${need.role}」这个槽位还有 ${alts.join('、')} 能填——${cap} 不是唯一的路。`,
  };
}

/**
 * 反事实推演：假设这个实体缺了某一环，它还差什么？
 *
 * 这不是检验，是解释。它回答的是「补上这一环够不够」——
 * 答案通常是「不够」，因为链上其他环还在断。
 * 这个「不够」本身有价值：它说明缺一环和缺三环的后果不同，
 * 也说明为什么修好一个零件不能让整台机器转起来。
 */
export function whatIfMissing(entityId, phenomenon, cap) {
  const t = trace(entityId, phenomenon);
  if (!t.rows) return null;
  const rest = t.rows.filter(r => r.cap !== cap);
  const stillGaps = rest.filter(r => r.ok !== true).map(r => r.cap);
  return {
    entity: t.name, phenomenon, removed: cap,
    remainingGaps: stillGaps,
    reason: stillGaps.length === 0
      ? `补上 ${cap} 之后，其余各环已经齐备——这一环是最后一个缺口。`
      : `补上 ${cap} 之后仍缺 ${stillGaps.join('、')}——单补这一环不足以让它做「${DEMAND[phenomenon].label}」。`,
  };
}

/* ══════════════════════════════════════════════════════════════════
   七、追溯链的可读输出
   ══════════════════════════════════════════════════════════════════ */

/** 把一次 trace 摊成「现象 ← 环节 ← 承担者 / 断点」的竖排链 */
export function chainText(entityId, phenomenon, opts = {}) {
  const t = trace(entityId, phenomenon, opts);
  if (!t.rows) return t.reason;
  const out = [`目标：${t.name} → ${t.phenomenon}`];
  for (const r of t.rows) {
    if (r.ok === true) {
      const who = r.by ? `（由 ${r.by} 承担）` : '';
      out.push(`  ✓ ${r.role.padEnd(4)} ${r.cap}${who}`);
    } else if (r.ok === null) {
      out.push(`  ? ${r.role.padEnd(4)} ${r.cap}  判不了`);
    } else {
      out.push(`  ✗ ${r.role.padEnd(4)} ${r.cap}  断在这里`);
    }
  }
  out.push(`结论：${t.verdict === 'affirm' ? '能做（待反例检验）' : t.verdict === 'deny' ? '不能做' : '判不了'}`);
  out.push(`理由：${t.reason}`);
  return out.join('\n');
}

/* ══════════════════════════════════════════════════════════════════
   八、汇总报告
   ══════════════════════════════════════════════════════════════════ */

export function audit() {
  return Object.keys(DEMAND).map(p => {
    const f = falsify(p);
    const nec = DEMAND[p].needs.map(n => necessity(p, n.cap));
    return { ...f, necessity: nec };
  });
}

/* 直接跑：node trace.mjs */
const isMain = process.argv[1] && process.argv[1].endsWith('trace.mjs');
if (isMain) {
  const lines = [];
  for (const r of audit()) {
    lines.push('');
    lines.push(`═══ 现象：${r.phenomenon}（${r.label}）`);
    lines.push(`需求链：${r.needs.join(' → ')}`);
    lines.push('');
    if (r.yes.length) {
      lines.push(`【会做的】${r.yes.length} 个`);
      for (const y of r.yes) {
        const mark = y.verdict === 'affirm' ? '✓'
          : y.verdict === 'deny' ? '✗ 缺' + y.gaps.join(',') : '? 判不了';
        lines.push(`  ${mark.padEnd(26)} ${y.name}${y.scope === 'system' ? '  [系统级]' : ''}`);
      }
    }
    if (r.no.length) {
      lines.push(`【不会做的】${r.no.length} 个`);
      for (const n of r.no) {
        const mark = n.verdict === 'deny' ? '✓'
          : n.verdict === 'affirm' ? '✗ 全齐却不会' : '? 判不了';
        lines.push(`  ${mark.padEnd(26)} ${n.name}${n.gaps.length ? '  缺' + n.gaps.join(',') : ''}`);
      }
    }
    if (r.chainBroken) {
      lines.push('');
      lines.push(`✗ 链不完整：${r.reason}`);
      lines.push(`  缺的法则：${r.missingLaws.join('、')}`);
      lines.push('');
      lines.push('结论：判不了。补上这条法则才能判——这一条是义原层的洞，不是实体的错。');
      continue;
    }
    lines.push('');
    lines.push('必要性（这个槽位有没有替代者）：');
    for (const n of r.necessity) {
      const tag = n.necessary === true ? '必要  ' : n.necessary === false ? '非必要' : '判不出';
      lines.push(`  ${tag}  ${n.cap}：${n.reason}`);
    }
    lines.push('');
    if (r.ok) {
      lines.push(`结论：链成立。${r.yes.length} 个会做的全部齐备，${r.no.length} 个不会做的全部缺环。`);
    } else {
      if (r.counterB.length) {
        lines.push(`反例 B（说会做却缺环）${r.counterB.length} 个：`);
        for (const c of r.counterB) lines.push(`  ${c.name} 缺 ${c.gaps.join(',')}`);
      }
      if (r.counterA.length) {
        lines.push(`反例 A（说不会却齐备）${r.counterA.length} 个：`);
        for (const c of r.counterA) lines.push(`  ${c.name}`);
      }
      if (r.unknown.length) {
        lines.push(`判不了 ${r.unknown.length} 个：${r.unknown.map(u => u.name).join('、')}`);
      }
    }
  }
  console.log(lines.join('\n'));
}
