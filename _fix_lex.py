# -*- coding: utf-8 -*-
import json
P='lexicon/base_zh.json'
d=json.load(open(P, encoding='utf-8'))
E=d['entries']

FIX = {
 "三角形":"triangle|三角形", "四边形":"quadrilateral|四边形", "矩形":"rectangle|矩形",
 "正方形":"square|正方形", "菱形":"rhombus|菱形", "梯形":"trapezoid|梯形",
 "平行四边形":"parallelogram|平行四边形", "多边形":"polygon|多边形",
 "曲线":"curve|曲线", "椭圆":"ellipse|椭圆", "抛物线":"parabola|抛物线",
 "双曲线":"hyperbola|双曲线", "圆锥曲线":"conic_section|圆锥曲线",
 "直线":"straight_line|直线", "线段":"line_segment|线段", "射线":"ray|射线",
 "周长":"perimeter|周长",
 "负数":"negative_number|负数", "正数":"positive_number|正数",
 "变量":"variable|变量", "常数":"constant|常数",
 "幂":"power|幂", "指数":"exponent|指数", "对数":"logarithm|对数",
 "标量":"scalar|标量", "张量":"tensor|张量",
}
ch=[]
for w, sid in FIX.items():
    old = E.get(w)
    if old == [sid]: continue
    E[w] = [sid]
    ch.append((w, old, [sid]))

json.dump(d, open(P,'w',encoding='utf-8'), ensure_ascii=False, indent=1)
print('修词表', len(ch), '条:')
for w,o,n in ch: print(f'  {w}: {o} → {n}')
