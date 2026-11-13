/**
 * Pearl 因果阶梯三级测评。
 *   第1级 关联      P(y|x)       图里有没有路、路对不对
 *   第2级 干预      P(y|do(x))   能不能切断入边、能不能区分相关与因果
 *   第3级 反事实    P(y_x|x',y') 已发生事实的替代历史
 * 用法: node _causal_ladder.mjs
 */
import { createSemanticLayer } from './loader.js';
import { createInferencer } from './infer.js';
import { buildGraph, findPath, renderPath, findAbsence, renderAbsence,
         doEffect, doGraph, backdoor, renderDo } from './chain.js';

const sl = createSemanticLayer();
const I  = createInferencer();
const G  = buildGraph(sl);
const links = (sl.causation && sl.causation.links) || [];

const out = new Map(), inc = new Map();
for (const l of links) {
  if (!out.has(l.from)) out.set(l.from, []);
  out.get(l.from).push(l.to);
  if (!inc.has(l.to)) inc.set(l.to, []);
  inc.get(l.to).push(l.from);
}

const P = (t) => console.log('\n===== ' + t + ' =====');
let pass = 0, partial = 0, total = 0;
// 三态：✓ 答对  △ 诚实报缺（说了「图里没有」而不是硬编一个答案）  ✗ 答错
const chk = (ok, label, note) => {
  total++;
  const mark = ok === true ? '✓' : ok === 'partial' ? '△' : '✗';
  if (ok === true) pass++; if (ok === 'partial') partial++;
  console.log(mark, label, '|', (note || '').replace(/\n/g, ' ').slice(0, 120));
};

P('0. 基础设施');
console.log('因果边', links.length, '| 节点', new Set([...out.keys(), ...inc.keys()]).size,
            '| fork', [...out.values()].filter(t => t.length >= 2).length);

P('1. 关联 —— 图内多跳路径');
for (const [a, b] of [['labor|劳动', 'surplus_value|剩余价值'], ['labor_power|劳动力', 'capital|资本'],
                      ['working_day|工作日', 'absolute_surplus_value|绝对剩余价值'],
                      ['means_of_production|生产资料', 'capital|资本']]) {
  const p = findPath(G, a, b, 5);
  chk(!!(p && p.length), a + ' → ' + b, p ? renderPath(G, p) : '(无路)');
}

P('1b. 关联 —— 端到端问答（语义校验挡在前面）');
for (const s of ['抽象劳动产生价值', '具体劳动产生使用价值', '劳动力产生剩余劳动', '剩余劳动产生剩余价值']) {
  const r = I.judgeWithChain(s);
  chk(r && r.ok === true, s, (r && r.say) || '(空)');
}

P('1c. 关联 —— 本轮补的边（生产力 / 地租）');
// 这几条是补漏洞时加的边，单独盯住 —— 图上加了边不等于问得出来，
//   还要看语义框架有没有把它们拦在门外。
for (const [s, must] of [
  ['生产力压低价值量', /压低/],
  ['劳动生产率压低价值量', /压低/],
  ['地租产生土地价格', /转化/],
  ['土地所有权产生地租', /产生/],
  ['土地产生级差地租', /产生/],
  ['土地所有权产生绝对地租', /产生/],
]) {
  const r = I.judgeWithChain(s);
  chk(r && r.ok === true && must.test(r.say || ''), s, (r && r.say) || '(空)');
}

P('2. 干预 —— do 算子是否存在');
// do 算子本体：切断入边、保留出边，返回 mutilated 图
const t1 = doGraph(G, 'labor_power|劳动力');
const cutOk = (t1.cut || []).length > 0;
const outOk = (t1.g.get('labor_power|劳动力') || []).some(e => e.fwd === true);
chk(cutOk && outOk, 'do(X) 切断入边、保留出边', `切断 ${(t1.cut || []).length} 条，出边保留 ${outOk}`);

// 干预效应三态
const dr = doEffect(G, 'labor_power|劳动力', 'capital|资本', 5);
chk(dr && dr.kind === 'direct', 'do(劳动力) → 资本 判定为直接效应', dr ? dr.kind : '(空)');

// 后门识别
const bd = backdoor(G, 'labor_power|劳动力', 'capital|资本', 3);
chk(bd.length > 0, '后门：劳动力和资本的共同原因', bd.map(b => G.zh(b.z)).slice(0, 3).join('、'));

for (const [s, want] of [['如果提高劳动生产率，商品价值会怎样', 'ok'],
  ['如果提高地租，土地价格会怎样', 'ok'],
  ['如果取消土地所有权，地租还存在吗', 'ok'],
  ['如果取消社会必要劳动时间，价值量会怎样', 'ok'],
                         ['如果提高劳动生产率，商品价值会降低', 'partial'],
                         ['如果缩短工作日，绝对剩余价值会减少', 'ok'],
                         ['如果生产资料归社会所有，剩余价值还存在吗', 'ok']]) {
  const r = I.judgeWithChain(s);
  const good = r && r.ok === true;
  chk(good ? true : (r && /不在因果图里/.test(r.say || '') ? 'partial' : false),
      s, (r && r.say) || '(空)');
}

P('2b. 干预 —— 混杂结构（fork）能否后门调整');
const forks = [...out.entries()].filter(([, t]) => t.length >= 2);
console.log('fork 数', forks.length, '| 例', forks.slice(0, 2).map(([z, t]) => z + '→' + t.join(',')).join(' ; '));
console.log('说明：fork 是 Z→X、Z→Y 的共同原因结构，干预 X 必须切断 Z→X 这条后门。');

P('3. 反事实 —— 已发生事实的替代历史');
// 判据是「结论对不对」，不是「ok 是不是 true」。
//   反事实问「Y 还在吗」，答「不存在」可能是对的，答「还在」也可能是对的 ——
//   拿布尔值当判据，会把正确的否定答案判成错。
//   want: no=该不存在 / yes=该还在 / miss=图里没有，该诚实报缺
for (const [s, want] of [
  ['如果当时没有圈地运动，英国的自由劳动力会从哪里来', 'miss'],
  ['如果工人不劳动，剩余价值还存在吗', 'no'],
  ['如果没有劳动力，剩余价值还存在吗', 'no'],
  ['如果没有生产力，价值量还存在吗', 'no'],
  ['如果土地不是私有的，地租会存在吗', 'no'],
]) {
  const r = I.judgeWithChain(s);
  const say = (r && r.say) || '';
  let got = 'x';
  if (/不在因果图里/.test(say)) got = 'miss';
  else if (/不存在/.test(say)) got = 'no';
  else if (/还在/.test(say)) got = 'yes';
  chk(got === want ? true : (got === 'miss' ? 'partial' : false), s, say || '(空)');
}
// 「如果土地不是私有的」图上答「地租还在」，因为剩余价值到地租这条路还在。
//   这是建模缺陷不是推理缺陷：地租的「来源」（剩余价值）和「归属」（土地所有权收走）
//   在图上都记成了 produces，分不开。要修得引入与节点 —— 地租需要「所有权 + 剩余价值」
//   同时成立，图上所有入边都是「或」，表达不了「与」。

console.log('\n通过 ' + pass + '/' + total + '  △报缺 ' + partial + '  ✗错 ' + (total - pass - partial));
