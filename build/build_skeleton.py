# -*- coding: utf-8 -*-
"""建课本骨架分类树：以人教版初高中生物课本为准，GBIF 校验拉丁名与 key"""
import json, urllib.request, urllib.parse, time

B = "https://api.gbif.org/v1"
def get(u, t=3):
    for _ in range(t):
        try:
            with urllib.request.urlopen(u, timeout=25) as r: return json.load(r)
        except Exception: time.sleep(0.6)
    return None

# (id, 中文, 拉丁, rank, parent_id)  —— parent_id=None 表示顶层
SKELETON = [
 # ---- 顶层 ----
 ("life",      "生物",   None,            "ROOT",   None),
 ("virus",     "病毒",   "Viruses",       "KINGDOM", "life"),
 ("bacteria",  "细菌",   "Bacteria",      "KINGDOM", "life"),
 ("archaea",   "古菌",   "Archaea",       "KINGDOM", "life"),
 ("eukaryota", "真核生物","Eukaryota",    "KINGDOM", "life"),
 ("protista",  "原生生物","Protista",     "KINGDOM", "eukaryota"),
 ("fungi",     "真菌界", "Fungi",         "KINGDOM", "eukaryota"),
 ("plantae",   "植物界", "Plantae",       "KINGDOM", "eukaryota"),
 ("animalia",  "动物界", "Animalia",      "KINGDOM", "eukaryota"),
 # ---- 植物 ----
 ("tracheophyta","维管植物门","Tracheophyta","PHYLUM","plantae"),
 ("bryophyta", "苔藓植物门","Bryophyta",  "PHYLUM", "plantae"),
 ("chlorophyta","绿藻门", "Chlorophyta",  "PHYLUM", "plantae"),
 ("polypodiopsida","蕨类植物","Polypodiopsida","CLASS","tracheophyta"),
 ("pinopsida", "裸子植物","Pinopsida",   "CLASS", "tracheophyta"),
 ("magnoliopsida","双子叶植物","Magnoliopsida","CLASS","tracheophyta"),
 ("liliopsida","单子叶植物","Liliopsida", "CLASS", "tracheophyta"),
 # 植物科
 ("brassicaceae","十字花科","Brassicaceae","FAMILY","magnoliopsida"),
 ("rosaceae",  "蔷薇科",  "Rosaceae",     "FAMILY","magnoliopsida"),
 ("fabaceae",  "豆科",    "Fabaceae",     "FAMILY","magnoliopsida"),
 ("asteraceae","菊科",    "Asteraceae",   "FAMILY","magnoliopsida"),
 ("solanaceae","茄科",    "Solanaceae",   "FAMILY","magnoliopsida"),
 ("cucurbitaceae","葫芦科","Cucurbitaceae","FAMILY","magnoliopsida"),
 ("rutaceae",  "芸香科",  "Rutaceae",     "FAMILY","magnoliopsida"),
 ("poaceae",   "禾本科",  "Poaceae",      "FAMILY","liliopsida"),
 ("liliaceae", "百合科",  "Liliaceae",    "FAMILY","liliopsida"),
 ("orchidaceae","兰科",   "Orchidaceae",  "FAMILY","liliopsida"),
 # 植物代表种
 ("ginkgo",    "银杏",    "Ginkgo biloba","SPECIES","pinopsida"),
 ("cycas",     "苏铁",    "Cycas revoluta","SPECIES","pinopsida"),
 ("pinus",     "马尾松",  "Pinus massoniana","SPECIES","pinopsida"),
 # ---- 动物：无脊椎 ----
 ("cnidaria",  "刺胞动物门","Cnidaria",   "PHYLUM","animalia"),
 ("platyhelminthes","扁形动物门","Platyhelminthes","PHYLUM","animalia"),
 ("nematoda",  "线形动物门","Nematoda",   "PHYLUM","animalia"),
 ("annelida",  "环节动物门","Annelida",   "PHYLUM","animalia"),
 ("mollusca",  "软体动物门","Mollusca",   "PHYLUM","animalia"),
 ("arthropoda","节肢动物门","Arthropoda", "PHYLUM","animalia"),
 ("echinodermata","棘皮动物门","Echinodermata","PHYLUM","animalia"),
 ("insecta",   "昆虫纲",  "Insecta",     "CLASS","arthropoda"),
 ("malacostraca","甲壳纲","Malacostraca","CLASS","arthropoda"),
 ("arachnida", "蛛形纲",  "Arachnida",   "CLASS","arthropoda"),
 ("chilopoda", "唇足纲",  "Chilopoda",   "CLASS","arthropoda"),
 ("diplopoda", "倍足纲",  "Diplopoda",   "CLASS","arthropoda"),
 # ---- 动物：脊椎 ----
 ("chordata",  "脊索动物门","Chordata",   "PHYLUM","animalia"),
 ("chondrichthyes","软骨鱼纲","Chondrichthyes","CLASS","chordata"),
 ("actinopterygii","硬骨鱼纲","Actinopterygii","CLASS","chordata"),
 ("amphibia",  "两栖纲",  "Amphibia",    "CLASS","chordata"),
 ("reptilia",  "爬行纲",  "Reptilia",    "CLASS","chordata"),
 ("aves",      "鸟纲",    "Aves",        "CLASS","chordata"),
 ("mammalia",  "哺乳纲",  "Mammalia",    "CLASS","chordata"),
 # 哺乳目
 ("primates",  "灵长目",  "Primates",    "ORDER","mammalia"),
 ("carnivora", "食肉目",  "Carnivora",   "ORDER","mammalia"),
 ("artiodactyla","偶蹄目","Artiodactyla","ORDER","mammalia"),
 ("perissodactyla","奇蹄目","Perissodactyla","ORDER","mammalia"),
 ("rodentia",  "啮齿目",  "Rodentia",    "ORDER","mammalia"),
 ("lagomorpha","兔形目",  "Lagomorpha",  "ORDER","mammalia"),
 ("chiroptera","翼手目",  "Chiroptera",  "ORDER","mammalia"),
 ("cetacea",   "鲸目",    "Cetacea",     "ORDER","mammalia"),
 # 代表种
 ("homo_sapiens","人",    "Homo sapiens","SPECIES","primates"),
 ("panthera_tigris","虎", "Panthera tigris","SPECIES","carnivora"),
 ("ailuropoda", "大熊猫", "Ailuropoda melanoleuca","SPECIES","carnivora"),
 ("bos_taurus", "牛",     "Bos taurus",  "SPECIES","artiodactyla"),
 ("sus_scrofa", "猪",     "Sus scrofa",  "SPECIES","artiodactyla"),
 ("mus_musculus","小鼠",  "Mus musculus", "SPECIES","rodentia"),
 ("gallus",     "鸡",     "Gallus gallus","SPECIES","aves"),
 ("danio",      "斑马鱼", "Danio rerio", "SPECIES","actinopterygii"),
 ("xenopus",    "非洲爪蟾","Xenopus laevis","SPECIES","amphibia"),
 ("pelodiscus", "中华鳖", "Pelodiscus sinensis","SPECIES","reptilia"),
]

nodes, fails = [], []
for nid, cn, latin, rank, parent in SKELETON:
    rec = {"id": nid, "cn": cn, "latin": latin, "rank": rank, "parent": parent,
           "gbif_key": None, "gbif_status": None, "gbif_rank": None}
    if latin:
        d = get(f"{B}/species/match?name={urllib.parse.quote(latin)}") or {}
        k = d.get("usageKey")
        # match 不可靠时退回 search
        if not k or (d.get("rank") and d.get("rank") != rank and rank in ("CLASS","ORDER","FAMILY","SPECIES")):
            s = get(f"{B}/species/search?q={urllib.parse.quote(latin)}&rank={rank}&limit=3") or {}
            for r in s.get("results", []):
                if (r.get("canonicalName") or r.get("scientificName") or "").lower() == latin.lower():
                    k = r.get("key"); d = {"rank": r.get("rank"), "status": r.get("status")}; break
        rec["gbif_key"] = k
        rec["gbif_rank"] = d.get("rank")
        rec["gbif_status"] = d.get("status")
        if not k: fails.append((cn, latin, rank))
    nodes.append(rec)
    print(f"{'OK ' if rec['gbif_key'] or not latin else 'XX '}{cn:10s} {str(latin):22s} {rank:8s} key={rec['gbif_key']}")
    time.sleep(0.1)

json.dump({"meta":{"source":"人教版初高中生物课本骨架 + GBIF 校验","built":"2026-11-07",
                   "count":len(nodes),"unverified":len(fails)},
           "nodes":nodes}, open("taxonomy_skeleton.json","w"), ensure_ascii=False, indent=1)
print(f"\n共 {len(nodes)} 节点，{len(fails)} 个未验证：{fails}")
