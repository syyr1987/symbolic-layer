import fs from 'fs';
const sem = JSON.parse(fs.readFileSync('./core/sememes.json','utf8'));
const { execute, setSememes } = await import('./execute.js');
setSememes(sem);
for (const q of [
  '已知a10=19，求以a10为半径的圆的面积',
  '求以19为半径的圆的面积',
  '求半径为2的圆的面积',
  '已知圆的半径为3，求圆的周长',
  '求半径为2的球的表面积',
  '已知a1=1，求以a1为半径的圆的面积和周长',
  '求圆的面积',
  '在三角形中，a=3，b=4，C=60°，求三角形面积',
  '求半径为2的圆的体积',
]) {
  const r = execute(q);
  console.log('Q:', q, '\n   ', r ? (r.ok ? '✓' : '✗') + ' ' + (r.text || r.reason) : 'null');
}
