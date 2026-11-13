import { createInferencer } from './infer.js';

const I = createInferencer();
const S = [
  '他把黄瓜切成三片',
  '他把木头锯成两段',
  '她把纸揉成一团',
  '桌上放着五根黄瓜',
  '院子里有两棵树',
  '他打了一通电话',
  '她往杯里倒了一杯水',
  '桌上有一叠纸',
  '他有一辆车',
  '她有一辆黄瓜',
  '他有一根纸',
];

for (const s of S) {
  const r = I.judgeWithChain(s);
  const q = r && r.qty;
  const tag = q && q.ok === true ? '✓' : q && q.ok === 'unusual' ? '!' : q && q.ok === null ? '?' : '×';
  console.log(`${tag} ${s}`);
  if (q && q.chain.length) for (const l of q.chain) console.log('    ' + l);
  else console.log('    （没抓到数量短语）');
}
