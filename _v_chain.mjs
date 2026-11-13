import { createSemanticLayer } from './loader.js';
const sl = createSemanticLayer();
const S = sl.sememes;
const NEW = ['geometric_object|几何对象','polygon|多边形','triangle|三角形','quadrilateral|四边形',
 'parallelogram|平行四边形','rectangle|矩形','square|正方形','rhombus|菱形','trapezoid|梯形',
 'curve|曲线','conic_section|圆锥曲线','ellipse|椭圆','parabola|抛物线','hyperbola|双曲线',
 'straight_line|直线','line_segment|线段','ray|射线','perimeter|周长',
 'negative_number|负数','positive_number|正数','variable|变量','constant|常数',
 'power|幂','exponent|指数','logarithm|对数','scalar|标量','tensor|张量',
 'solid|立体图形','polyhedron|多面体','tetrahedron|四面体','cuboid|长方体','cube_solid|正方体',
 'prism|棱柱','pyramid|棱锥','cylinder|圆柱','cone|圆锥','sphere|球','flat_surface|平面','curved_surface|曲面'];
let ok=0, bad=[];
for (const k of NEW) {
  if (!S[k]) { bad.push([k,'节点不存在']); continue; }
  // 爬 up 链
  const path=[]; let cur=k; const seen=new Set();
  let reached=false;
  while (cur && !seen.has(cur)) {
    seen.add(cur); path.push(cur);
    if (cur === 'math_object|数学对象') { reached=true; break; }
    const e = S[cur]; if (!e) break;
    const ups = Array.isArray(e.up)?e.up:(e.up?[e.up]:[]);
    if (!ups.length) break;
    cur = ups[0];
  }
  if (reached) { ok++; console.log('✓', k, '→', path.length, '跳'); }
  else { bad.push([k, path.join(' → ')]); console.log('✗', k, '断在:', path.join(' → ')); }
}
console.log('\n走通', ok, '/', NEW.length, '| 不通', bad.length);
