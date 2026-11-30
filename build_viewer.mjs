/**
 * 把 out3d/*.json 注入模板，生成单文件 viewer.html。
 *
 * 为什么单独一步：模板要能改，数据每次重跑。混在一起，
 *   改一次样式就得重新生成一遍数据 —— 慢，而且容易忘了哪份是最新的。
 */
import fs from 'fs';
import { buildClosure } from './closure.js';
import { toScene, EXPORT_KINDS } from './export3d.js';

const scenes = {};
for (const k of EXPORT_KINDS) {
  scenes[k] = toScene(k, buildClosure(k));
}

const tpl = fs.readFileSync('viewer_template.html', 'utf8');
const data = 'const SCENES = ' + JSON.stringify(scenes) + ';';
if (!tpl.includes('/*__DATA__*/')) throw new Error('模板里没有 /*__DATA__*/ 占位');
fs.writeFileSync('viewer.html', tpl.replace('/*__DATA__*/', data));

const size = fs.statSync('viewer.html').size;
console.log('viewer.html', (size / 1024).toFixed(1) + ' KB');
for (const k of EXPORT_KINDS) {
  console.log(`  ${k}: ${scenes[k].verts.length} 顶点 / ${scenes[k].faces.length} 面 / ${scenes[k].claims.length} 条结论 / ${scenes[k].derived.length} 个推导量`);
}
