import { buildModel } from './build_model.mjs';

let pass = 0, fail = 0;
function check(name, model, wantRoot, wantAsk) {
  console.log('\n════════ ' + name + ' ════════');
  const r = buildModel(model);
  if (!r.ok) { console.log('  ✗ ' + r.reason); fail++; return; }
  for (const line of r.log) console.log('  ' + line);
  const okRoot = Math.abs(r.root - wantRoot) < 1e-6 * Math.max(1, wantRoot);
  const okAsk = wantAsk === undefined || Math.abs(r.back.value - wantAsk) < 1e-6 * Math.max(1, wantAsk);
  console.log('  结果：' + r.unknown + ' = ' + r.root + (wantAsk !== undefined ? '，' + r.back.value : '')
    + '（期望 ' + wantRoot + (wantAsk !== undefined ? ' / ' + wantAsk : '') + '）' + (okRoot && okAsk ? '  ✓' : '  ✗'));
  (okRoot && okAsk) ? pass++ : fail++;
}

// ① 2024 全国甲卷 24：串联阶段 + 信号
check('甲卷24 救护车（串联+信号）', {
  unknown: 'T',
  events: [{ at: 0, label: '出发' }, { at: 10, label: '停止加速' },
           { sym: 'T', label: '停止鸣笛' }, { at: 41, label: '听到' }],
  paths: [{
    name: '救护车', start: 0,
    motions: [
      { span: [0, 1], law: 'phys_kin_x_t', bind: { v0: 0, a: 2 } },
      { span: [1, 2], law: 'phys_kin_x_t', bind: { v0: 20, a: 0 } },
    ],
  }],
  signals: [{ span: [2, 3], speed: 340 }],
  equal: [{ lhs: { path: 0 }, rhs: { signal: 0 } }],
  ask: { path: 0 },
}, 39, 680);

// ② 追及相遇：两条并行路径
check('追及相遇（并行双路径）', {
  unknown: 't',
  events: [{ at: 0, label: '开始追赶' }, { sym: 't', label: '追上' }],
  paths: [
    { name: '甲车', start: 20, motions: [{ span: [0, 1], law: 'phys_kin_x_t', bind: { v0: 10, a: 0 } }] },
    { name: '乙车', start: 0,  motions: [{ span: [0, 1], law: 'phys_kin_x_t', bind: { v0: 0, a: 2 } }] },
  ],
  equal: [{ lhs: { path: 0 }, rhs: { path: 1 } }],
  ask: { path: 1 },
}, (10 + Math.sqrt(100 + 80)) / 2, 20 + 10 * ((10 + Math.sqrt(100 + 80)) / 2));

// ③ 自由落体 + 竖直上抛相遇：两条并行路径 + 方向相反
check('自由落体遇上抛（并行+方向）', {
  unknown: 't',
  events: [{ at: 0, label: '同时开始' }, { sym: 't', label: '相遇' }],
  paths: [
    { name: '下落物', start: 20, motions: [{ span: [0, 1], law: 'phys_kin_x_t', bind: { v0: 0, a: 10 }, sign: -1 }] },
    { name: '上抛物', start: 0,  motions: [{ span: [0, 1], law: 'phys_kin_x_t', bind: { v0: 20, a: -10 }, sign: 1 }] },
  ],
  equal: [{ lhs: { path: 0 }, rhs: { path: 1 } }],
  ask: { path: 1 },
}, 1, 15);

console.log('\n════════ 汇总 ════════');
console.log('  反向立式 ' + pass + ' 通过 / ' + fail + ' 失败');
process.exit(fail > 0 ? 1 : 0);
