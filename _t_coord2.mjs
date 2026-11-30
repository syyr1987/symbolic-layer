/** 坐标化桥第二组 —— 垂直、平行、共线，以及 when 守卫的命中率。 */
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
  if (!es[k]) throw new Error('缺义原 ' + k);
  return { ...es[k], key: k };
});

const laws = attachBuildFns(pick(
  'coord_dist_sq|两点距离平方（坐标）',
  'coord_slope|两点连线斜率（坐标）',
  'coord_midpoint|中点坐标',
  'coord_perp|坐标判定垂直',
  'coord_para|坐标判定平行',
  'coord_collinear|坐标判定共线',
  'coord_area|坐标求三角形面积',
/* 以前这里只传 COMMON_BUILD_FNS —— 于是 coord_dist_sq 的
   build = calc(coord_dist_sq, ?x1, ?y1, ?x2, ?y2) 被判成「函数不存在」，
   attachBuildFns 直接抛错。calc 是通用构造函数，注册在 INFER_FNS 里，
   闭包那边传的是 mergeFns(COMMON, BUILD, INFER, extra)，所以生产路径没事，
   只有这个测试漏了一张表。 */
), mergeFns(COMMON_BUILD_FNS, INFER_FNS), 'coord_probe2');

let ok = 0, bad = 0;
const check = (name, cond, extra = '') => {
  if (cond) { ok++; console.log('  ✓', name); }
  else { bad++; console.log('  ✗', name, extra); }
};
const has = (got, pred) => got.filter(f => f.startsWith(pred));

console.log('【4】垂直：k1·k2 = -1');
{
  // AB 斜率 1，CD 斜率 -1 → 垂直
  const got = forwardOnce([
    'coord(A,0,0)', 'coord(B,1,1)', 'coord(C,0,1)', 'coord(D,1,0)',
  ], laws, 2000);
  // 项形式统一成 line(x,y) —— 以前闭包里 AB 和 line(A,B) 是两条不同的事实，
  //   现在 canon 会把 AB 收成 line(A,B)，所以这里按 line(A,B) 查。
  check('斜率 1 和 -1 → perp_ll(AB,CD)', has(got,'perp_ll').some(f=>f.includes('line(A,B)')&&f.includes('line(C,D)')), JSON.stringify(has(got,'perp_ll')).slice(0,200));
}
{
  // 不垂直：斜率 1 和 2
  const got = forwardOnce([
    'coord(A,0,0)', 'coord(B,1,1)', 'coord(C,0,0)', 'coord(D,1,2)',
  ], laws, 2000);
  const p = has(got,'perp_ll');
  check('斜率 1 和 2 → 不推垂直', !p.some(f=>/AB/.test(f)&&/CD/.test(f)), JSON.stringify(p));
}

console.log('【5】平行：k1 = k2');
{
  const got = forwardOnce([
    'coord(A,0,0)', 'coord(B,1,1)', 'coord(C,0,2)', 'coord(D,1,3)',
  ], laws, 2000);
  check('两条斜率都是 1 → para_ll', has(got,'para_ll').length > 0, JSON.stringify(has(got,'para_ll')));
}
{
  const got = forwardOnce([
    'coord(A,0,0)', 'coord(B,1,1)', 'coord(C,0,0)', 'coord(D,1,2)',
  ], laws, 2000);
  const p = has(got,'para_ll');
  check('斜率 1 和 2 → 不推平行', !p.some(f=>/AB/.test(f)&&/CD/.test(f)), JSON.stringify(p));
}

console.log('【6】共线：行列式为零');
{
  const got = forwardOnce(['coord(A,0,0)', 'coord(B,1,1)', 'coord(C,2,2)'], laws, 2000);
  check('(0,0)(1,1)(2,2) 共线', has(got,'collinear').length > 0, JSON.stringify(has(got,'collinear')));
}
{
  const got = forwardOnce(['coord(A,0,0)', 'coord(B,1,1)', 'coord(C,2,3)'], laws, 2000);
  check('(0,0)(1,1)(2,3) 不共线', !has(got,'collinear').some(f=>/A/.test(f)&&/B/.test(f)&&/C/.test(f)), JSON.stringify(has(got,'collinear')));
}
{
  const got = forwardOnce(['coord(A,0,0)', 'coord(B,0,2)', 'coord(C,0,5)'], laws, 2000);
  check('竖直线上的三点也共线（斜率判不了，行列式能判）', has(got,'collinear').length > 0, JSON.stringify(has(got,'collinear')));
}
{
  const got = forwardOnce(['coord(A,0,0)'], laws, 2000);
  check('只有一个点时不吐 collinear(A,A,A)', !has(got,'collinear').some(f=>/\(A, A, A\)/.test(f)), JSON.stringify(has(got,'collinear')));
  check('只有一个点时不吐 midpoint(A,A,A)', !has(got,'midpoint').some(f=>/\(A, A, A\)/.test(f)), JSON.stringify(has(got,'midpoint')));
}

console.log('【7】三角形面积：鞋带公式');
{
  const got = forwardOnce(['coord(A,0,0)', 'coord(B,3,0)', 'coord(C,0,4)'], laws, 3000);
  check('(0,0)(3,0)(0,4) 面积 6', has(got,'area').some(f=>/6\)/.test(f)), JSON.stringify(has(got,'area')));
}
{
  const got = forwardOnce(['coord(A,0,0)', 'coord(B,1,0)', 'coord(C,0,1)'], laws, 3000);
  check('(0,0)(1,0)(0,1) 面积 1/2', has(got,'area').some(f=>/1\/2\)/.test(f)), JSON.stringify(has(got,'area')));
}
{
  const got = forwardOnce(['coord(A,0,0)', 'coord(B,2,0)', 'coord(C,0,sqrt(3))'], laws, 3000);
  check('(0,0)(2,0)(0,√3) 面积 sqrt(3)', has(got,'area').some(f=>/sqrt\(3\)\)/.test(f)), JSON.stringify(has(got,'area')));
}
{
  const got = forwardOnce(['coord(A,0,0)', 'coord(B,1,1)', 'coord(C,2,2)'], laws, 3000);
  check('三点共线不推面积', !has(got,'area').some(f=>/0\)/.test(f)), JSON.stringify(has(got,'area')));
}

console.log(`\n坐标化桥二组：${ok}/${ok + bad}`);
process.exit(bad ? 1 : 0);
