# -*- coding: utf-8 -*-
import json, urllib.request, urllib.parse, time
B="https://api.gbif.org/v1"
def get(u,t=3):
    for _ in range(t):
        try:
            with urllib.request.urlopen(u,timeout=25) as r: return json.load(r)
        except Exception: time.sleep(0.7)
    return None

# 候选修正
cands = {
 "裸子植物门": ["Pinopsida","Acrogymnospermae","Coniferopsida","Pinophyta"],
 "硬骨鱼纲":   ["Actinopterygii","Actinopteri","Teleostei","Osteichthyes"],
 "蕨类植物门": ["Polypodiopsida","Polypodiophyta","Pteridophyta","Monilophyta"],
 "被子植物门": ["Magnoliopsida","Angiospermae","Angiosperms","Magnoliophyta"],
 "爬行纲":     ["Sauropsida","Reptilia","Diapsida"],
}
for cn, names in cands.items():
    print(f"===== {cn} =====")
    for n in names:
        for rank in ["CLASS","PHYLUM","SUPERCLASS",""]:
            q=f"{B}/species/match?name={urllib.parse.quote(n)}"
            if rank: q+=f"&rank={rank}"
            d=get(q) or {}
            k=d.get("usageKey")
            if k:
                print(f"  {n:20s} rank={rank or '-':10s} -> key={k} rank={d.get('rank')} conf={d.get('confidence')} {d.get('status')} parent={d.get('phylum') or d.get('class')}")
            break
