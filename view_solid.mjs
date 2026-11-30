/**
 * 题面 → 一张能看的图。
 *
 * 这是「具体世界层可以直接输出给人看」的最短兑现：
 *   把题面里的图形建出系，交给现实层渲染，写出一个单文件 HTML。
 *
 * 只做渲染，不做判定 —— 题面算得对不对是 school_solid 的事，
 *   这里只负责让那个图形站起来、让题面问的那个角先被选中。
 *
 * 用法：
 *   node view_solid.mjs "棱长为2的正方体 ABCD-A1B1C1D1 中，求二面角 A1-BD-C 的大小"
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { buildFrame, askSolid, setSememes as setSolidSememes } from './school_solid.js';
import { toScene } from './export3d.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const text = process.argv.slice(2).join(' ').trim();
if (!text) {
  console.error('用法: node view_solid.mjs "棱长为2的正方体 ABCD-A1B1C1D1 中，求二面角 A1-BD-C 的大小"');
  process.exit(1);
}

// 角度题不写棱长是常态，按 1 建系 —— 和 spatialAngle 同一条规矩。
const fr = buildFrame(text, { scaleDefault: 1 });
if (!fr) {
  console.error('认不出图形 —— 只认正方体 / 长方体，顶点要写成 ABCD-A1B1C1D1');
  process.exit(1);
}
if (fr.err) {
  console.error(fr.err);
  process.exit(1);
}

// 义原库只为了问一句「题面问的是哪个角」——
//   没有它也能出图，只是侧栏不会预先选中任何一条。
let asked = null;
try {
  setSolidSememes(JSON.parse(fs.readFileSync(path.join(here, 'core/sememes.json'), 'utf8')).entries);
  asked = askSolid(text);
} catch (e) {
  console.warn('（义原库没加载上，跳过自动选中：' + (e && e.message || e) + '）');
}

// 图形种类由 buildFrame 说了算 —— 写死 cube/cuboid 的话，三棱柱会被当成长方体去取坐标表。
const kind = fr.pyramid_pa ? 'pyramid_pa' : (fr.prism3 ? 'prism3' : (fr.cube ? 'cube' : 'cuboid'));
const scene = toScene(kind, null, fr.V);
scene.cn = '题面';
scene.title = fr.pyramid_pa ? `四棱锥 底面 ${fr.a}×${fr.b}、高 ${fr.c}`
  : (fr.prism3 ? `正三棱柱 底边 ${fr.a}、高 ${fr.c}`
    : (fr.cube ? `棱长 ${fr.a} 的正方体` : `长方体 ${fr.a}×${fr.b}×${fr.c}`));
scene.sub = text.length > 48 ? text.slice(0, 48) + '…' : text;

/* 题面问的那个角，预先选中。
 *   光把图摆出来、让用户自己在四条里找，等于把「图省了事」又还回去一半。 */
const sig = q => q
  ? [q.kind, q.P || '', (q.edge || []).join(''), q.Q || '', q.line || '', q.plane || '', q.l1 || '', q.l2 || ''].join('|')
  : '';
if (asked && asked.q) {
  const i = scene.measures.findIndex(m => sig(m.q) === sig(asked.q));
  if (i >= 0) scene.defaultMeasure = i;
}

const tpl = fs.readFileSync(path.join(here, 'viewer_template.html'), 'utf8');
const data = 'const SCENES = ' + JSON.stringify({ [kind]: scene }) + ';';
if (!tpl.includes('/*__DATA__*/')) throw new Error('模板里没有 /*__DATA__*/ 占位');

const out = path.join(here, 'out3d/ask.html');
fs.writeFileSync(out, tpl.replace('/*__DATA__*/', data));

console.log('题面  ', text);
console.log('图形  ', scene.title);
console.log('问的  ', asked && asked.ok ? `${asked.kind}  ${asked.text.split('。')[0].slice(0, 60)}` : '（题面没问角）');
console.log('测量  ', scene.measures.length, '条：');
for (const [i, m] of scene.measures.entries()) {
  console.log(`  ${i === scene.defaultMeasure ? '▸' : ' '} ${m.label}  ${m.deg.toFixed(2)}°  ${m.ratioName}=${m.ratioVal}`);
}
console.log('输出  ', 'out3d/ask.html', (fs.statSync(out).size / 1024).toFixed(1) + ' KB');
