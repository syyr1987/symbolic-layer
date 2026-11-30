import { segment, axisForces, forceIdentity } from './phys_lexicon.mjs';
import { calcPhys, setSememes } from './school_phys.js';
import fs from 'fs';

const ENT = JSON.parse(fs.readFileSync('./core/sememes.json', 'utf8')).entries;
setSememes(ENT);

// 符号别名：题面的 L/h/A 和法则里的 x/y 是同一个量 —— 这也是语义对齐
const ALIAS = { L: 'x', l: 'x', s: 'x', h: 'y', H: 'y', A: 'x' };
function withAlias(p) {
  const out = { ...p };
  for (const [k, v] of Object.entries(ALIAS)) if (k in p && !(v in out)) out[v] = p[k];
  return out;
}

// 合外力：不再查词黑名单，只数该方向上有几个力（R-P49）
//   基数 1 → 该力即合外力；基数 ≥2 → 合外力是 F_net，不是任何分量
function applyIdentity(known, stem, params) {
  return forceIdentity(known, axisForces(stem, params));
}

// BFS：只用法则组里有的法则，已知量逐层扩展，直到目标量出现
function autoSolve(laws, known0, target, stem, params = {}, maxNodes = 5000) {
  const known = applyIdentity(known0, stem, params);
  const queue = [{ known: { ...known }, path: [] }];
  const seen = new Set();
  let n = 0;
  while (queue.length && n++ < maxNodes) {
    const cur = queue.shift();
    if (cur.known[target] !== undefined) return { ok: true, ...cur, nodes: n };
    const key = Object.keys(cur.known).sort().map(k => k + '=' + Number(cur.known[k]).toPrecision(10)).join('|');
    if (seen.has(key)) continue;
    seen.add(key);
    for (const lawName of laws) {
      const r = calcPhys(lawName, cur.known, { skip: new Set(Object.keys(cur.known)) });
      if (!r.ok || r.out == null) continue;
      if (cur.known[r.out] !== undefined) continue;
      // 每轮新算出的量也要过一遍量身份 —— Fgx 是中途算出来的，
      //   只在起点应用等于没应用。
      const nk = applyIdentity({ ...cur.known, [r.out]: r.value }, stem, params);
      queue.push({ known: nk,
        path: [...cur.path, { law: lawName, out: r.out, value: r.value }] });
    }
  }
  return { ok: false, nodes: n };
}

const CASES = [
  { name: '斜面', stem: '质量为 m=2kg 的物块从倾角 θ=30° 的光滑斜面顶端由静止开始下滑，斜面长 L=4m，重力加速度 g=10 m/s²，求物块滑到斜面底端时的速度大小。',
    target: 'v', answer: Math.sqrt(2 * 10 * Math.sin(Math.PI / 6) * 4) },
  { name: '粗糙斜面（集合基数 2）',
    stem: '质量为 m=2kg 的物块从倾角 θ=30° 的粗糙斜面顶端由静止开始下滑，斜面长 L=4m，动摩擦因数 μ=0.2，g=10 m/s²，求物块滑到斜面底端时的速度大小。',
    target: 'v',
    answer: (() => { const Fgx = 2 * 10 * Math.sin(Math.PI / 6); const N = 2 * 10 * Math.cos(Math.PI / 6);
                     return Math.sqrt(2 * ((Fgx - 0.2 * N) / 2) * 4); })() },
  { name: '平抛', stem: '一小球以 v0=5m/s 的速度从 h=1.8m 高的水平桌面边缘水平抛出，不计空气阻力，g=10 m/s²，求小球落地时的水平位移和落地速度大小。',
    target: 'x', answer: 3 },
  { name: '动量守恒', stem: '质量为 m1=1kg 的小球以 v1=4m/s 的速度在光滑水平面上向右运动，与静止的 m2=3kg 小球发生正碰，碰后两球粘在一起，求碰后共同速度。',
    target: 'u_common', answer: 1 },
  { name: '简谐', stem: '一弹簧振子的劲度系数 k=100N/m，振子质量 m=0.5kg，振幅 A=0.1m，求振动周期。',
    target: 'T', answer: 2 * Math.PI * Math.sqrt(0.5 / 100) },
];

let pass = 0, fail = 0;
for (const c of CASES) {
  const seg = segment(c.stem);
  const known = withAlias(seg.params);
  // 集合基数 ≥2 → 自动引入力的合成。法则不用人挑，基数决定（R-P49③）
  const fs = axisForces(c.stem, seg.params);
  const laws = fs.length > 1 && !seg.laws.includes('phys_force_sum')
    ? [...seg.laws, 'phys_force_sum'] : seg.laws;
  const r = autoSolve(laws, known, c.target, c.stem, seg.params);
  console.log('\n════════ ' + c.name + ' ════════');
  console.log('  已知: ' + JSON.stringify(known));
  console.log('  沿运动方向的力集合: [' + fs.join(', ') + '] （基数 ' + fs.length + '）');
  console.log('  法则组: ' + laws.join(', '));
  if (r.ok) {
    const got = r.known[c.target];
    const ok = Math.abs(got - c.answer) < 1e-6 * Math.max(1, Math.abs(c.answer));
    console.log('  求解链:');
    for (const s of r.path) console.log('    ' + s.law.padEnd(28) + ' → ' + s.out + ' = ' + Number(s.value.toPrecision(8)));
    console.log('  结果: ' + c.target + ' = ' + Number(got.toPrecision(8)) + '（期望 ' + Number(c.answer.toPrecision(8)) + '）' + (ok ? '  ✓' : '  ✗'));
    ok ? pass++ : fail++;
  } else {
    console.log('  ✗ 找不到求解链（搜了 ' + r.nodes + ' 个状态）');
    fail++;
  }
}
console.log('\n════════ 汇总 ════════');
console.log('  自动求解 ' + pass + ' 通过 / ' + fail + ' 失败');
process.exit(fail > 0 ? 1 : 0);
