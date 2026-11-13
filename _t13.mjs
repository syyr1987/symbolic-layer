import { parse, evalAt } from './calculus.js';
const f = parse('1/(x-1)');
for (const x of [0.99, 0.999, 0.9999, 1, 1.0001, 1.01])
  console.log(x, (()=>{try{return evalAt(f,{x})}catch(e){return 'ERR '+e.message}})());
console.log('log2 lex:', JSON.stringify(parse('log2(x-1)'), null, 0).slice(0,300));
