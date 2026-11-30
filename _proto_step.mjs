/* 原型二：旧状态和新状态必须用不同符号 */
import { modelWorld, addEq, qty, derive } from './world_model.js';

const w = modelWorld('mech');
const id = 'ball';

// 参数：不变（符号固定）
w.given[`${id}.a`] = qty(2, 'm/s²');
// 状态：旧值（t 时刻）→ 加 0 后缀；新值（t+dt）是未知量，不占符号
w.given[`${id}.v0`] = qty(3, 'm/s');
w.given[`${id}.dt`] = qty(2, 's');

addEq(w, `${id}.a`, `(${id}.v - ${id}.v0) / ${id}.dt`);      // 解 v
addEq(w, `${id}.v_avg`, `(${id}.v0 + ${id}.v) / 2`);          // 解 v_avg
addEq(w, `${id}.dx`, `${id}.v_avg * ${id}.dt`);               // 解 dx

const r = derive(w);
const g = (k) => r.env[k];
console.log('解出：', Object.entries(r.env).filter(([k])=>!k.endsWith('.a')&&!k.endsWith('.dt')&&!k.endsWith('.v0')).map(([k,v])=>`${k}=${v.toPrecision(6)}`).join('  '));
console.log('');
console.log('期望 v = 7 m/s, dx = 10 m');
console.log('实际 v =', g(`${id}.v`), ' m/s');
console.log('     dx =', g(`${id}.dx`), ' m');
console.log(g(`${id}.v`) === 7 && g(`${id}.dx`) === 10 ? '\n✓ 推进正确' : '\n✗ 还是不对');
