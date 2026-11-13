import { createReasoner } from './reason.js';

const R = createReasoner();

const SENTS = [
  '鲸鱼不是鱼',
  '北京是中国的首都',
  '法国位于西欧',
  '氢是最轻的元素',
  '唐太宗在长安接见了玄奘',
];

for (const s of SENTS) {
  console.log('\n=== ' + s + ' ===');
  console.log(R.say(R.analyze(s)));
}

console.log('\n\n=== 层级运算 ===');
const A = 'beast|走兽', B = 'fish|鱼', C = 'mammalia|哺乳纲', D = 'cetacea|鲸目';
console.log(`isA(走兽, 鱼)      = ${R.isA(A, B)}`);
console.log(`isA(走兽, 动物)    = ${R.isA(A, 'AnimalHuman|动物')}`);
console.log(`lca(走兽, 鱼)      = ${R.zh(R.lca(A, B))}`);
console.log(`disjoint(走兽, 鱼) = ${R.disjoint(A, B)}`);
console.log(`siblings(走兽, 鱼) = ${R.siblings(A, B)}`);
console.log(`disjoint(鲸目, 鱼) = ${R.disjoint(D, B)}   lca=${R.zh(R.lca(D, B))}`);
console.log(`isA(鲸目, 哺乳纲)  = ${R.isA(D, C)}`);

console.log('\n=== 关系运算 ===');
console.log('走兽 的关系前5:', R.relsOf(A).slice(0, 5).map(t => `${t.r}→${R.zh(t.c)}(${t.n})`).join(', '));
console.log('鲸目 的关系:', R.relsOf(D).slice(0, 5).map(t => `${t.r}→${R.zh(t.c)}(${t.n})`).join(', ') || '无');
console.log('rel(鲸目, 哺乳纲):', R.rel(D, C).slice(0, 3).map(t => `${t.dir} ${t.r}(${t.n})`).join(', ') || '无');
