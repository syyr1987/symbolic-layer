import { createSemanticLayer } from './loader.js';
const sl = createSemanticLayer();
const S = sl.sememes;
let noLayer = [], noUp = [];
for (const [k, v] of Object.entries(S)) {
  if (!v) continue;
  if (!v.layer) noLayer.push(k);
  if (!('up' in v) || v.up === undefined) noUp.push(k);
}
console.log('义原总数', Object.keys(S).length);
console.log('layer 空', noLayer.length);
console.log('up 未定义', noUp.length, noUp.slice(0,10));
// 只统计扩展层（有 zh 且非 HowNet 原生）—— 用 ext 文件
import fs from 'fs';
const ext = JSON.parse(fs.readFileSync('core/sememes_ext.json','utf8')).entries;
const extNoLayer = Object.keys(ext).filter(k => !ext[k].layer);
const extNoUp = Object.keys(ext).filter(k => ext[k].up === undefined);
console.log('ext 里 layer 空', extNoLayer.length, extNoLayer.slice(0,40));
console.log('ext 里 up 未定义', extNoUp.length, extNoUp.slice(0,40));
