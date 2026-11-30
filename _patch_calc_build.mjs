/**
 * `sq_len` 的 build 写错了函数名 —— 补丁。
 *
 * 怎么暴露的：
 *   closure.js 的 loadLaws 原来把义原对象转成数组再喂 lawsFrom，
 *   而 lawsFrom 里 `sememes[v.about]` 是按 key 查的 —— 数组下标当 key，
 *   `sememes['len|长度（谓词）']` 永远是 undefined，
 *   于是「about 指向 base 谓词」这条归属路径整条失效。
 *   改成直接传对象之后，立体层多认出 13 条法则，build_check 当场报出这条。
 *
 * 原来写的是 `sqrt(?v1)`，函数表里叫 `sqrt_of`。
 *
 * 为什么这不是「随便换个名字」：
 *   立体层的 sqrt_of 是精确优先的实现（solid_prove.js 第 293 行）——
 *   先走根式域，sqrt(1/4) 给 1/2、sqrt(4) 给 2，开不回去才退浮点。
 *   如果图省事写成 calc(sq_len, ?v1)，calc 走的是纯浮点：
 *   sq = 1/4 会变成 0.25，len 变成 0.5 —— 这一步看起来一样，
 *   但 sq = sqrt(2) 时会变成 1.4142135623730951，
 *   而另一条路给的是精确的 √2。两条值并存，判等失败，闭包污染。
 *
 *   这条是潜在风险，不是已经爆的那个 —— 当时 cube 那 1342 条错结论
 *   是另一条法则（plane_perp_same_line_para，见 _patch_dim2.mjs）造成的：
 *   把 sq_len 改回 sqrt_of 之后错还在，标了 dim: 2 才消。
 *   两个问题同一轮撞上，别记混了。
 *
 * 修好之后立体层多一个能力：sq(P,Q,v) → len(P,Q,√v)。
 *   以前立体层只能从事实层拿 len，勾股定理推出来的 sq 就停在 sq，
 *   换不成能直接读的长度 —— 现在这条路通了。
 */

import fs from 'fs';

const P = new URL('./core/sememes.json', import.meta.url);
const J = JSON.parse(fs.readFileSync(P, 'utf8'));
const E = J.entries;

const KEY = 'sq_len|边长平方求长度';
const e = E[KEY];
if (!e) throw new Error(`库里没有 ${KEY}`);

const before = JSON.stringify(e.build);
e.build = { '?v2': 'sqrt_of(?v1)' };
console.log(JSON.stringify(before), '→', JSON.stringify(e.build));

J.count = Object.keys(E).length;
fs.writeFileSync(P, JSON.stringify(J, null, 1));
console.log(`义原写回：${J.count} 条`);
