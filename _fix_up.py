# -*- coding: utf-8 -*-
import json
P='core/sememes_ext.json'
d=json.load(open(P, encoding='utf-8'))
E=d['entries']

FIX = {
 "shape|图形":            ["geometric_object|几何对象"],
 "solid|立体图形":         ["geometric_object|几何对象"],
 "flat_surface|平面":      ["geometric_object|几何对象"],
 "curved_surface|曲面":    ["geometric_object|几何对象"],
 "polyhedron|多面体":      ["solid|立体图形"],
 "tetrahedron|四面体":     ["polyhedron|多面体"],
 "cuboid|长方体":          ["polyhedron|多面体"],
 "cube_solid|正方体":      ["cuboid|长方体"],
 "prism|棱柱":             ["polyhedron|多面体"],
 "pyramid|棱锥":           ["polyhedron|多面体"],
 "cylinder|圆柱":          ["solid|立体图形"],
 "cone|圆锥":              ["solid|立体图形"],
 "sphere|球":              ["solid|立体图形"],
 "solid_of_revolution|旋转体": ["solid|立体图形"],
}
changed=[]
for k, up in FIX.items():
    if k not in E: print('✗ 不存在', k); continue
    old = E[k].get('up')
    if old == up: continue
    E[k]['up'] = up
    E[k]['up_src'] = 'manual'
    changed.append((k, old, up))

json.dump(d, open(P,'w',encoding='utf-8'), ensure_ascii=False, indent=1)
print('修 up', len(changed), '个:')
for k,o,n in changed: print(f'  {k}: {o} → {n}')
