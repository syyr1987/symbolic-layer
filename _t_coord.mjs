/** 坐标化桥的探针 —— 给坐标，看能不能推出几何事实。 */
import fs from 'fs';
import { forwardOnce } from './refute.js';
import { attachBuildFns } from './build_check.js';
import { COMMON_BUILD_FNS } from './build_fns.js';
import { INFER_FNS, setSememes } from './sememe_infer.js';
import { mergeFns } from './build_check.js';

const j = JSON.parse(fs.readFileSync('./core/sememes.json', 'utf8'));
const es = j.entries;
// calc 靠 for_calc 反查义原，不把库交进去就查不到，抛出的异常被 refute 的
//   try/catch 吃掉，于是所有 calc(...) 的 build 静默跳过。
setSememes(j);
const pick = (...ks) => ks.map(k => {
  const e = es[k];
  if (!e) throw new Error('缺义原 ' + k);
  return { ...e, key: k };
});

const laws = attachBuildFns(
  pick('coord_dist_sq|两点距离平方（坐标）', 'coord_slope|两点连线斜率（坐标）', 'coord_midpoint|中点坐标'),
  // calc 是通用构造函数，注册在 INFER_FNS 里 —— 只给 COMMON_BUILD_FNS 会挂不上。
  //   生产路径（closure.js / school_coord.js）传的都是 mergeFns(COMMON, INFER)，
  //   只有这个探针漏了一张表。
  mergeFns(COMMON_BUILD_FNS, INFER_FNS), 'coord_probe'
);

let ok = 0, bad = 0;
const check = (name, cond, extra = '') => {
  if (cond) { ok++; console.log('  ✓', name); }
  else { bad++; console.log('  ✗', name, extra); }
};

console.log('【1】两点距离平方');
{
  const got = forwardOnce(['coord(A, 0, 0)', 'coord(B, 3, 4)'], laws, 100);
  check('(0,0)-(3,4) → sq(A,B,25)', got.includes('sq(A, B, 25)'), JSON.stringify(got));
}
{
  const got = forwardOnce(['coord(A, 1, 1)', 'coord(B, 2, 2)'], laws, 100);
  check('(1,1)-(2,2) → sq(A,B,2)', got.includes('sq(A, B, 2)'), JSON.stringify(got));
}
{
  const got = forwardOnce(['coord(A, 0, 0)', 'coord(B, 0.5, 0)'], laws, 100);
  // 事实层存 0.25，不是 1/4 —— calc 那边 toNum 走 Number()，'1/4' 转不了。
  //   分数是**印答案时**的事（school_coord 的 sayFrac），不是事实的写法。
  check('(0,0)-(0.5,0) → sq(A,B,0.25)', got.includes('sq(A, B, 0.25)'), JSON.stringify(got));
}
{
  const got = forwardOnce(['coord(A, 0, 0)', 'coord(B, 0, sqrt(2))'], laws, 100);
  check('(0,0)-(0,√2) → sq(A,B,2)', got.includes('sq(A, B, 2)'), JSON.stringify(got));
}

console.log('【2】两点连线斜率');
{
  const got = forwardOnce(['coord(A, 0, 0)', 'coord(B, 1, 1)'], laws, 100);
  check('(0,0)-(1,1) → slope_of(A,B,1)', got.some(f => f.startsWith('slope_of') && f.includes('1')), JSON.stringify(got.filter(f=>f.startsWith('slope_of'))));
}
{
  const got = forwardOnce(['coord(A, 0, 0)', 'coord(B, 2, 1)'], laws, 100);
  check('(0,0)-(2,1) → 斜率 1/2', got.some(f => /slope_of\([^)]*1\/2\)/.test(f)), JSON.stringify(got.filter(f=>f.startsWith('slope_of'))));
}
{
  const got = forwardOnce(['coord(A, 0, 0)', 'coord(B, 0, 1)'], laws, 100);
  check('竖直线不产生斜率', !got.some(f => f.startsWith('slope_of')), JSON.stringify(got.filter(f=>f.startsWith('slope_of'))));
}

console.log('【3】中点坐标（when 守卫）');
{
  const got = forwardOnce(['coord(A, 0, 0)', 'coord(B, 2, 2)', 'coord(M, 1, 1)'], laws, 100);
  check('(0,0)+(2,2) 中点 (1,1) → midpoint', got.some(f => f.startsWith('midpoint')), JSON.stringify(got.filter(f=>f.startsWith('midpoint'))));
}
{
  const got = forwardOnce(['coord(A, 0, 0)', 'coord(B, 2, 2)', 'coord(M, 1, 0)'], laws, 100);
  check('(0,0)+(2,2) 但 M 在 (1,0) → 不推 midpoint', !got.some(f => f.startsWith('midpoint')), JSON.stringify(got.filter(f=>f.startsWith('midpoint'))));
}
{
  const got = forwardOnce(['coord(A, 0, 0)', 'coord(B, 1, 0)', 'coord(M, 1/2, 0)'], laws, 100);
  check('分数中点 (1/2,0) → midpoint', got.some(f => f.startsWith('midpoint')), JSON.stringify(got.filter(f=>f.startsWith('midpoint'))));
}

console.log(`\n坐标化桥：${ok}/${ok + bad}`);
process.exit(bad ? 1 : 0);
