/** build 函数名校验的负向测试：写错名字必须当场抛，不能静默跳过。
 *
 *  守的是两件已经踩过的事：
 *    · sq_len 的 build 写 sqrt，表里只有 sqrt_of —— 这条桥从建起来就没通过
 *    · trig_cos_to_ang 的 build 写 calc，而 acos 不是义原能算的，该走 acos_deg
 *  两次都是「该算得出的算不出 → 查 build → 对函数表」才挖出来。
 *  这个测试就是防止第三次：名字不对，当场炸。
 */
import { attachBuildFns, mergeFns } from './build_check.js';

const FNS = { ok_fn: () => 1, ok2: () => 2 };
let bad = 0;

function check(name, fn, shouldThrow) {
  let threw = null;
  try { fn(); } catch (e) { threw = e.message; }
  const ok = shouldThrow ? !!threw : !threw;
  if (!ok) bad++;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
  if (threw && shouldThrow) {
    const line = String(threw).split('\n').find(x => x.trim().startsWith('「'));
    if (line) console.log(`   → ${line.trim()}`);
  }
}

check('函数名不存在要抛', () => attachBuildFns([{ zh: '假法则', build: { '?x': 'nope(1)' } }], FNS, 't'), true);

// 这一条是 sq_len 的原样复现 —— 11-16 建起来、11-18 才发现它一直没通
check('拼错名字要抛（sqrt / sqrt_of 那个坑）',
  () => attachBuildFns([{ zh: '边长平方求长度', build: { '?v2': 'sqrt(?v1)' } }], { sqrt_of: () => 1 }, 't'), true);

// forwardOnce 的解析正则只认「函数名(参数)」，算式和嵌套一律失败
check('算式不是 fn(...) 形式要抛',
  () => attachBuildFns([{ zh: '假法则', build: { '?x': '1 - ?s1' } }], FNS, 't'), true);
check('嵌套括号要抛',
  () => attachBuildFns([{ zh: '假法则', build: { '?x': 'ok_fn(ok2(1))' } }], FNS, 't'), true);

check('名字对：不抛', () => attachBuildFns([{ zh: '好法则', build: { '?x': 'ok_fn(1)' } }], FNS, 't'), false);
{
  const out = attachBuildFns([{ zh: '好法则', build: { '?x': 'ok_fn(1)' } }], FNS, 't');
  const ok = out && out[0]._buildFns === FNS;
  if (!ok) bad++;
  console.log(`${ok ? '✓' : '✗'} 名字对：表挂上了`);
}
{
  const law = { zh: '无 build' };
  const out = attachBuildFns([law], FNS, 't');
  const ok = out[0] === law && !out[0]._buildFns;
  if (!ok) bad++;
  console.log(`${ok ? '✓' : '✗'} 没有 build 的法则原样返回`);
}
{
  const m = mergeFns({ a: 1 }, { a: 2, b: 3 });
  const ok = m.a === 2 && m.b === 3;
  if (!ok) bad++;
  console.log(`${ok ? '✓' : '✗'} mergeFns 后者覆盖前者`);
}

// 全库体检：合并表之下，带 build 的法则一条都不该缺函数
{
  const fs = await import('fs');
  const { INFER_FNS } = await import('./sememe_infer.js');
  const { BUILD_FNS } = await import('./solid_prove.js');
  // 公共层也要合进来 —— 它和 INFER_FNS / BUILD_FNS 是三张不同的表，
  //   以前这里只拼后两张，于是只写在 COMMON_BUILD_FNS 里的函数
  //   （coord_dist_sq / coord_slope / sqrt）会被误报成「不存在」。
  //   顺序和 sememe_infer.js 的 withBuildFns 保持一致：公共层在前，域自己的在后。
  const { COMMON_BUILD_FNS } = await import('./build_fns.js');
  const j = JSON.parse(fs.readFileSync('./core/sememes.json', 'utf8'));
  const laws = Object.entries(j.entries).map(([k, v]) => ({ ...v, key: k }));
  const withBuild = laws.filter(l => l.build);
  let threw = null;
  try { attachBuildFns(laws, mergeFns(COMMON_BUILD_FNS, INFER_FNS, BUILD_FNS), '全库'); } catch (e) { threw = e.message; }
  const ok = !threw;
  if (!ok) bad++;
  console.log(`${ok ? '✓' : '✗'} 全库 ${withBuild.length} 条 build 在合并表下全部有函数`);
  if (threw) console.log(`   → ${threw.split('\n').slice(0, 4).join('\n   → ')}`);
}

/* calc(id, ...) 的 id 必须真能查到义原 —— 只查「函数名 calc 在不在」是查不出问题的。
 *
 *   attachBuildFns 只确认 calc 这个函数在表里（在，INFER_FNS 有），
 *   但 calc 的第一个参数是义原 id，它按 for_calc 反查。查不到就抛，
 *   而 refute.js 的 try/catch 把异常吃掉当「算不出」—— 整条 build 静默跳过。
 *
 *   实测现场：school_coord 没调 setSememes，sememe_infer 的义原表是 null，
 *   于是 coord_dist_sq 的 build 全部失效，「求 AB 的长」这类题全线推不出来，
 *   报的还是「推不出来」，看着像不会，其实是查不到。
 *   同一类病还有 pi / exp 这些公式里用到但没定义的东西（_t_move10 报的）。
 */
{
  const fs = await import('fs');
  const { lawOfCalc, setSememes } = await import('./sememe_infer.js');
  const j = JSON.parse(fs.readFileSync('./core/sememes.json', 'utf8'));
  setSememes(j);   // 必须先设，否则下面全查不到，会误报成「义原缺失」
  const missing = [];
  for (const [k, v] of Object.entries(j.entries)) {
    if (!v.build) continue;
    for (const expr of Object.values(v.build)) {
      const m = /^calc\(\s*([A-Za-z_][A-Za-z0-9_]*)\s*,?/.exec(String(expr).trim());
      if (!m) continue;
      if (!lawOfCalc(m[1])) missing.push(`${k} → calc(${m[1]})`);
    }
  }
  const ok = missing.length === 0;
  if (!ok) bad++;
  console.log(`${ok ? '✓' : '✗'} 全库 calc(id, ...) 的 id 都能查到义原${ok ? '' : '：' + missing.slice(0, 5).join(' | ')}`);
}

console.log(bad === 0 ? '全部通过 ✓' : `失败 ${bad} 条`);
process.exit(bad ? 1 : 0);
