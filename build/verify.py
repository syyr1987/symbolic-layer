# -*- coding: utf-8 -*-
import json, urllib.request, time
B="https://api.gbif.org/v1"
def get(u,t=3):
    for _ in range(t):
        try:
            with urllib.request.urlopen(u,timeout=25) as r: return json.load(r)
        except Exception: time.sleep(0.6)
    return None
d=json.load(open("taxonomy_skeleton.json"))
nodes={n["id"]:n for n in d["nodes"]}
bad=[]
for n in d["nodes"]:
    k=n["gbif_key"]
    if not k: continue
    det=get(f"{B}/species/{k}") or {}
    n["_parent_key"]=det.get("parent")
    n["_kingdom"]=det.get("kingdom"); n["_phylum"]=det.get("phylum")
    n["_class"]=det.get("class"); n["_order"]=det.get("order"); n["_family"]=det.get("family")
    n["_name"]=det.get("scientificName"); n["_rank_actual"]=det.get("rank"); n["_status"]=det.get("status")
    # 校验：名字是否对得上
    lat=(n["latin"] or "").lower()
    nm=(det.get("canonicalName") or det.get("scientificName") or "").lower()
    if lat and lat not in nm:
        bad.append((n["cn"],n["latin"],k,nm,n["_rank_actual"]))
    print(f"{n['cn']:10s} k={k:<10} actual={nm[:28]:30s} rank={n['_rank_actual']} kd={n['_kingdom']} ph={n['_phylum']}")
    time.sleep(0.08)
print(f"\n名字对不上的 {len(bad)} 个:")
for b in bad: print("  ",b)
json.dump(d,open("taxonomy_skeleton.json","w"),ensure_ascii=False,indent=1)
