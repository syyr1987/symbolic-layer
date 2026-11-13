# -*- coding: utf-8 -*-
"""课本骨架分类单元 -> GBIF 验证拉丁名+层级"""
import json, urllib.request, urllib.parse, time, sys

B = "https://api.gbif.org/v1"

def get(u, tries=3):
    for _ in range(tries):
        try:
            with urllib.request.urlopen(u, timeout=25) as r:
                return json.load(r)
        except Exception:
            time.sleep(0.7)
    return None

# 课本骨架：中文名 -> (拉丁名, 期望rank)
NODES = [
 # 界
 ("动物界","Animalia","KINGDOM"),("植物界","Plantae","KINGDOM"),("真菌界","Fungi","KINGDOM"),
 # 植物
 ("绿藻门","Chlorophyta","PHYLUM"),("苔藓植物门","Bryophyta","PHYLUM"),
 ("蕨类植物门","Polypodiophyta","PHYLUM"),("裸子植物门","Pinophyta","PHYLUM"),
 ("被子植物门","Magnoliophyta","PHYLUM"),
 ("十字花科","Brassicaceae","FAMILY"),("蔷薇科","Rosaceae","FAMILY"),("豆科","Fabaceae","FAMILY"),
 ("菊科","Asteraceae","FAMILY"),("茄科","Solanaceae","FAMILY"),("葫芦科","Cucurbitaceae","FAMILY"),
 ("芸香科","Rutaceae","FAMILY"),("禾本科","Poaceae","FAMILY"),("百合科","Liliaceae","FAMILY"),
 ("兰科","Orchidaceae","FAMILY"),("银杏","Ginkgo biloba","SPECIES"),("苏铁","Cycas revoluta","SPECIES"),
 # 无脊椎
 ("刺胞动物门","Cnidaria","PHYLUM"),("扁形动物门","Platyhelminthes","PHYLUM"),
 ("线形动物门","Nematoda","PHYLUM"),("环节动物门","Annelida","PHYLUM"),
 ("软体动物门","Mollusca","PHYLUM"),("节肢动物门","Arthropoda","PHYLUM"),
 ("棘皮动物门","Echinodermata","PHYLUM"),
 ("昆虫纲","Insecta","CLASS"),("甲壳纲","Malacostraca","CLASS"),
 ("蛛形纲","Arachnida","CLASS"),("唇足纲","Chilopoda","CLASS"),
 # 脊椎
 ("脊索动物门","Chordata","PHYLUM"),("硬骨鱼纲","Actinopterygii","CLASS"),
 ("两栖纲","Amphibia","CLASS"),("爬行纲","Reptilia","CLASS"),
 ("鸟纲","Aves","CLASS"),("哺乳纲","Mammalia","CLASS"),
 ("灵长目","Primates","ORDER"),("食肉目","Carnivora","ORDER"),("偶蹄目","Artiodactyla","ORDER"),
 ("啮齿目","Rodentia","ORDER"),("鲸目","Cetacea","ORDER"),
]

out = []
for cn, latin, rank in NODES:
    q = f"{B}/species/match?name={urllib.parse.quote(latin)}&rank={rank}&strict=true"
    d = get(q) or {}
    out.append({
        "cn": cn, "latin": latin, "want_rank": rank,
        "key": d.get("usageKey"), "matched_name": d.get("scientificName"),
        "rank": d.get("rank"), "status": d.get("status"), "conf": d.get("confidence"),
        "kingdom": d.get("kingdom"), "phylum": d.get("phylum"), "class": d.get("class"),
        "order": d.get("order"), "family": d.get("family"), "genus": d.get("genus"),
    })
    print(f"{cn:10s} {latin:20s} -> key={d.get('usageKey')} rank={d.get('rank')} conf={d.get('confidence')} {d.get('status')}")
    time.sleep(0.12)

json.dump(out, open("taxonomy_probe.json","w"), ensure_ascii=False, indent=1)
print(f"\n共 {len(out)} 个节点，写入 taxonomy_probe.json")
