// 摊不摊得开：塑性体分两档
import { createSemanticLayer } from './loader.js';
import { createQty } from './qty.js';

const Q = createQty({ sl: createSemanticLayer() });
let ok = 0, bad = 0;
const t = (tag, got, want) => {
  const hit = got === want;
  hit ? ok++ : bad++;
  console.log(`${hit ? '✓' : '✗'} ${tag}  →  ${got}${hit ? '' : `   (期望 ${want})`}`);
};

const SPREAD = ['泥', '泥浆', '酱', '豆沙', '肉馅', '水泥'];
const NOSPREAD = ['面团', '牙膏'];

console.log('=== ① canSpread ===');
for (const w of SPREAD) t(w, Q.canSpread(w), true);
for (const w of NOSPREAD) t(w, Q.canSpread(w), false);
t('未标过的默认能摊（淀粉）', Q.canSpread('淀粉'), true);

console.log('\n=== ② 摊得开的：铺成面 ===');
for (const w of SPREAD) {
  const r = Q.sayQty(w, 'split', { dim: 'planar|面' });
  t(w, r.ok ? r.text : '×', `一摊${w}`);
}

console.log('\n=== ③ 摊不开的：不给铺成面，给理由 ===');
for (const w of NOSPREAD) {
  const r = Q.sayQty(w, 'split', { dim: 'planar|面' });
  t(`${w} 要摊开`, r.ok ? r.text : '拒绝', '拒绝');
  console.log('    理由：' + r.why);
}

console.log('\n=== ④ 摊不开的还能坨、还能切块 ===');
for (const w of NOSPREAD) {
  const a = Q.sayQty(w, 'whole');
  // 牙膏有表里记着的「一管」，走容器，不用坨
  t(`${w} 整份`, a.ok ? a.text : '×', w === '牙膏' ? '一管牙膏' : `一坨${w}`);
  const b = Q.sayQty(w, 'split', { dim: 'cubic|体' });
  t(`${w} 切块`, b.ok ? b.text : '×', b.ok ? b.text : '×');
  if (b.ok) console.log('    ' + b.text);
}

console.log('\n=== ⑤ 判读：一摊面团 = 错，一摊泥 = 对 ===');
for (const w of ['泥', '面团', '牙膏', '酱']) {
  const r = Q.check(w, '摊');
  t(`一摊${w}`, String(r.ok), w === '面团' || w === '牙膏' ? 'false' : 'true');
  if (r.ok === false) console.log('    ' + r.why);
}

console.log('\n=== ⑥ 整句 ===');
for (const s of ['地上有一摊泥', '把面团摊成一片', '挤了一摊牙膏']) {
  const j = Q.judge(s);
  console.log(`  ${s}  →  ${j.ok}`);
  for (const it of j.items) console.log('     ' + (it.line || it.why));
  if (j.advice) for (const a of j.advice) console.log('     该说：' + a.ways.join('、'));
}

console.log('\n=== ⑦ 软固体 vs 半流体：整份说法不同 ===');
// 同为 plastic，整份不一样：
//   泥、面糊、酱   —— 揉成一坨（半流体，屈服应力低）
//   黄油、橡皮泥   —— 切出来的一块（软固体，成型后自己保持形状）
for (const [w, want] of [['黄油','一块黄油'],['橡皮泥','一块橡皮泥'],
                         ['面糊','一坨面糊'],['酱','一坨酱'],['泥','一坨泥']]) {
  const r = Q.sayQty(w, 'whole');
  t(`${w} 整份`, r.ok ? r.text : '×', want);
}

console.log('\n=== ⑧ 膏体摊得开 ===');
for (const w of ['面糊','果酱','番茄酱','沙拉酱','花生酱','芝麻酱',
                 '浆糊','奶油','酸奶','猪油','沥青','凡士林']) {
  const r = Q.sayQty(w, 'split');
  t(`${w} 摊开`, r.ok ? r.text : '×', `一摊${w}`);
}

console.log('\n=== ⑨ 装进容器的膏体，整份还是容器 ===');
for (const [w, want] of [['酸奶','一杯酸奶'],['牙膏','一管牙膏']]) {
  const r = Q.sayQty(w, 'whole');
  t(`${w} 整份`, r.ok ? r.text : '×', want);
}

console.log(`\n通过 ${ok} / 失败 ${bad}`);
