import fs from 'fs';
const P = 'core/sememes_ext.json';
const ext = JSON.parse(fs.readFileSync(P, 'utf8'));

const add = {
  'directional_derivative|方向导数': {
    zh: '方向导数', en: 'directional derivative', up: ['partial_derivative|偏导数'], src: 'manual', world: 'science:math',
    note: '函数沿某个指定方向的变化率。它等于梯度跟该方向单位向量的点积 —— 梯度方向是变化最快的方向，方向导数就是这个「最快」在其他方向上的投影。⚠ 方向向量必须先单位化，不单位化算出来的是「倍率」不是「导数」。',
  },
  'unit_vector|单位向量': {
    zh: '单位向量', en: 'unit vector', up: ['vector|向量'], src: 'manual', world: 'science:math',
    note: '长度恰好为 1 的向量。方向导数、法向量、旋转矩阵到处都要用 —— 因为只有单位向量才让「点积」等于「投影长度」，不单位化就多乘了一个模长。',
  },
};

let n = 0;
for (const [k, v] of Object.entries(add)) if (!ext.entries[k]) { ext.entries[k] = v; n++; }
fs.writeFileSync(P, JSON.stringify(ext, null, 1));
console.log('新增义原', n, '条；entries', Object.keys(ext.entries).length);

const LP = 'core/lexicon_fix.json';
const lex = JSON.parse(fs.readFileSync(LP, 'utf8'));
const words = {
  '方向导数': ['directional_derivative|方向导数', 'partial_derivative|偏导数'],
  '单位向量': ['unit_vector|单位向量', 'vector|向量'],
};
let m = 0;
for (const [w, v] of Object.entries(words)) if (!lex.entries[w]) { lex.entries[w] = v; m++; }
fs.writeFileSync(LP, JSON.stringify(lex, null, 2));
console.log('词表新增', m, '条；总数', Object.keys(lex.entries).length);
