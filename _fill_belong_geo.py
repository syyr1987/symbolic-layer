# -*- coding: utf-8 -*-
import json
A=json.load(open('core/sememes.json',encoding='utf-8'))['entries']
E=json.load(open('core/sememes_ext.json',encoding='utf-8'))['entries']
alln={**A,**E}
D=json.load(open('core/math_lineage.json',encoding='utf-8'))
B=D['belong']
G='geometry|几何'

# 从任一节点往上爬，看能不能到 geometric_object
def climbs_to_geo(k, limit=12):
    cur, seen = k, set()
    while cur and cur not in seen and len(seen) < limit:
        if cur == 'geometric_object|几何对象': return True
        seen.add(cur)
        e = alln.get(cur)
        if not e: return False
        ups = e.get('up') or []
        if not ups: return False
        cur = ups[0]
    return False

cands = [k for k in alln if climbs_to_geo(k)]
missing = [k for k in cands if k not in B]
print('能爬到 geometric_object 的节点:', len(cands))
print('缺 belong 的:', missing)

for k in missing:
    B[k] = {"branch": G, "why": f"{alln[k].get('zh')}是几何对象，归几何。"}

json.dump(D, open('core/math_lineage.json','w',encoding='utf-8'), ensure_ascii=False, indent=2)
print('补了', len(missing), '条 | belong 总数', len(B))
