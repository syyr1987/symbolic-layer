/**
 * 方法论自检：系统检查自己的问法层。
 *
 * 为什么需要这个：surface 和 strategy 都是数据，数据就会写错。
 * 写错了没人查，就成了新的硬编码——只不过藏进了 JSON 里。
 * 这个模块做三件事：
 *   ① surface 冲突扫描：同一个词被两个焦点声明，谁赢取决于长度，这是隐患
 *   ② surface 死词扫描：声明了但从来没被任何测试问题激活，可能是写错了，也可能是白写
 *   ③ strategy 断裂点统计：每个焦点的走法在哪一步最容易断
 * 第 ③ 条是重点。断点位置就是方法论的错误位置——
 * 断在第一步说明起点不对，断在中间说明缺边，断在最后说明结论没着落。
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { ASK_NODES, attention, walk, nm, val, OPS, resolveId } from './ask.mjs';

const __dir = path.dirname(fileURLToPath(import.meta.url));
const E = JSON.parse(fs.readFileSync(path.join(__dir, 'sememes.json'), 'utf8')).entries;

/* ── ① surface 冲突 ── */
export function auditSurface() {
  const owner = new Map();
  const conflicts = [];
  for (const k of ASK_NODES) {
    for (const s of val(k, 'surface')) {
      if (owner.has(s) && owner.get(s) !== k) {
        conflicts.push({ word: s, a: owner.get(s), b: k });
      } else owner.set(s, k);
    }
  }
  return { total: owner.size, conflicts };
}

/* ── ② strategy 结构检查 ── */
export function auditStrategy() {
  const issues = [];
  for (const k of ASK_NODES) {
    const st = val(k, 'strategy');
    if (!st.length) { issues.push({ ask: k, kind: '空策略', detail: '没有写走法，这个焦点永远走不出东西' }); continue; }
    for (const [i, op] of st.entries()) {
      /* 'a|b' 是备选语法，两个候选都得合法 */
      /* 三种前缀都要剥：? 展示、~ 可选、- 反向。候选项自己还可能带 -，剥两次。 */
      const names = op.replace(/^[?~-]/, '').split('|').map(x => x.replace(/^[?-]/, ''));
      for (const name of names) {
        const isBuiltin = !!OPS[name];
        const isEdge = Object.keys(E).some(kk => E[kk][name] !== undefined);
        if (!isBuiltin && !isEdge) {
          issues.push({ ask: k, kind: '不存在的操作', detail: `第 ${i + 1} 步「${name}」既不是内置操作，也不是表里出现过的边` });
        }
      }
    }
  }
  return issues;
}

/* ── ③ 用一批问题跑，统计断裂点 ── */
export function auditRuns(cases, edges = []) {
  const stat = new Map();   /* ask → { runs, ok, dead: {step: count} } */
  const details = [];
  for (const c of cases) {
    /* 起点要过 id 解析。bio 层写 body:骨骼肌，sememes 写 skeletal_muscle|骨骼肌——
       不解析的话自检器会把「两套 id」误报成「方法论断了」，这个误报很贵：
       会让人去改 strategy，而真正该改的是 id 映射。 */
    const raw = Array.isArray(c.start) ? c.start : [c.start];
    const starts = raw.map(resolveId);
    const redges = (edges || []).map(e => ({ ...e, from: resolveId(e.from), to: resolveId(e.to) }));
    const focuses = attention(c.q);
    if (!focuses.length) {
      details.push({ q: c.q, ask: null, ok: false, note: '无焦点激活' });
      continue;
    }
    const pool = [...new Set(starts.flatMap(s => OPS.parts(s)))];
    for (const f of focuses) {
      const r = walk(starts, val(f.ask, 'strategy'), { pool, starts, edges: redges });
      if (!stat.has(f.ask)) stat.set(f.ask, { runs: 0, ok: 0, dead: {} });
      const s = stat.get(f.ask);
      s.runs++;
      const ok = r.gaps.length === 0;
      if (ok) s.ok++;
      else {
        const at = r.deadAt || '（最后一步）';
        s.dead[at] = (s.dead[at] || 0) + 1;
      }
      details.push({ q: c.q, ask: f.ask, ok, deadAt: r.deadAt || null, gaps: r.gaps, expect: c.expect });
    }
  }
  return { stat, details };
}

/* ── 提案：根据断裂统计给出建议 ── */
export function propose(stat) {
  const out = [];
  for (const [ask, s] of stat) {
    const rate = s.runs ? (s.ok / s.runs) : 0;
    if (rate >= 0.9) continue;
    const dead = Object.entries(s.dead).sort((a, b) => b[1] - a[1]);
    const [worstStep, worstCount] = dead[0] || ['（无）', 0];
    let advice = '';
    if (worstStep === '（最后一步）') {
      advice = '断在结尾：走法本身通，但最后没有落点——可能是结论节点还没建，或这条链本来就该在中间停';
    } else if (['bears', 'premises_node', 'made_of', 'located_in', 'leads_to'].includes(worstStep.replace(/^-/, ''))) {
      advice = `断在「${worstStep}」：说明这类问题的主体常常没有这条边。要么补边（数据问题），要么这条走法不该以这个边开头（方法论问题）`;
    } else {
      advice = `断在「${worstStep}」：操作本身可能用错了位置`;
    }
    out.push({
      ask,
      passRate: (rate * 100).toFixed(0) + '%',
      runs: s.runs,
      worstStep,
      worstCount,
      advice,
      /* 可执行的提案：把断裂最多的那一步移到后面，或换掉 */
      proposal: `把 strategy 里「${worstStep}」这一步的位置往后移，或者前面先补一条能走通的边`,
    });
  }
  return out;
}

/* ── 命令行跑一次 ── */
if (process.argv[1] && process.argv[1].endsWith('ask_audit.mjs')) {
  const CASES = [
    { q: '关节软骨为什么必须有', start: 'joint_cartilage|关节软骨', expect: 'ask_exist' },
    { q: '滑液为什么需要', start: 'synovial_fluid|滑液', expect: 'ask_exist' },
    { q: '关节囊为什么要', start: 'joint_capsule|关节囊', expect: 'ask_exist' },
    { q: '关节为什么既牢固又灵活', start: 'joint|关节', expect: 'ask_prop' },
    { q: '蚯蚓为什么不能快速运动', start: 'muscle|肌肉', expect: 'ask_capability' },
    { q: '骨骼肌为什么不能把骨复位', start: 'body:骨骼肌', expect: 'ask_capability' },
    { q: '关节由什么构成', start: 'joint|关节', expect: 'ask_compose' },
    { q: '运动需要哪些系统配合', start: 'body:运动系统', expect: 'ask_depend' },
    { q: '骨、关节和肌肉怎样配合产生运动', start: ['body:骨', 'body:关节', 'body:骨骼肌'], expect: 'ask_process' },
  ];

  console.log('══ ① surface 冲突 ══');
  const a = auditSurface();
  console.log(`  声明了 ${a.total} 个表面形式`);
  if (!a.conflicts.length) console.log('  无冲突');
  else a.conflicts.forEach(c => console.log(`  ⚠ 「${c.word}」被 ${nm(c.a)} 和 ${nm(c.b)} 同时声明`));

  console.log('\n══ ② strategy 结构 ══');
  const b = auditStrategy();
  if (!b.length) console.log('  全部合法');
  else b.forEach(x => console.log(`  ⚠ ${nm(x.ask)}：${x.kind} —— ${x.detail}`));

  console.log('\n══ ③ 跑测试集，看每个焦点走成什么样 ══');
  /* 自检要带上 bio 层的真实边。不带的话，「骨关节肌肉怎样配合」会因为
     表里没有那三条边而判成「串不成链」——那是数据没接进来，不是方法论错。 */
  let edges = [];
  try {
    const { LINKS } = await import('../bio/body.mjs');
    edges = LINKS.map(l => ({ from: l.from, to: l.to, kind: l.kind, sememe: l.sememe }));
  } catch { /* bio 层不在，就只跑 sememes 内的边 */ }
  const { stat, details } = auditRuns(CASES, edges);
  for (const [ask, s] of stat) {
    console.log(`  ${nm(ask).padEnd(6)} ${s.ok}/${s.runs}` + (Object.keys(s.dead).length ? `  断在：${Object.entries(s.dead).map(([k, v]) => k + '×' + v).join(' ')}` : ''));
  }

  console.log('\n══ ④ 焦点选对了吗 ══');
  const base = a => (a || '').split('|')[0];
  const wrong = details.filter(d => d.ask && d.expect && base(d.ask) !== d.expect);
  if (!wrong.length) console.log('  全部命中预期焦点');
  else wrong.forEach(w => console.log(`  ⚠ 「${w.q}」激活了 ${nm(w.ask)}，预期 ${nm(w.expect)}`));

  console.log('\n══ ⑤ 提案 ══');
  const props = propose(stat);
  if (!props.length) console.log('  通过率都 ≥90%，无提案');
  else props.forEach(p => {
    console.log(`  ${nm(p.ask)}（通过 ${p.passRate}，${p.runs} 次）`);
    console.log(`    ${p.advice}`);
    console.log(`    提案：${p.proposal}`);
  });

  console.log('\n══ ⑥ 明细 ══');
  details.forEach(d => {
    const mark = d.ok ? '✓' : '✗';
    console.log(`  ${mark} ${d.q.padEnd(24)} ${nm(d.ask).padEnd(6)}` + (d.ok ? '' : ' ' + (d.gaps[0] || '')));
  });
}
