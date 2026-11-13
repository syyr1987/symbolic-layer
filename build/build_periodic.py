# -*- coding: utf-8 -*-
"""元素周期表：PubChem 拉 118 元素，补中文名与周期/族，Unicode 校验生僻字"""
import json, urllib.request, unicodedata

CN = {
 1:"氢",2:"氦",3:"锂",4:"铍",5:"硼",6:"碳",7:"氮",8:"氧",9:"氟",10:"氖",
 11:"钠",12:"镁",13:"铝",14:"硅",15:"磷",16:"硫",17:"氯",18:"氩",19:"钾",20:"钙",
 21:"钪",22:"钛",23:"钒",24:"铬",25:"锰",26:"铁",27:"钴",28:"镍",29:"铜",30:"锌",
 31:"镓",32:"锗",33:"砷",34:"硒",35:"溴",36:"氪",37:"铷",38:"锶",39:"钇",40:"锆",
 41:"铌",42:"钼",43:"锝",44:"钌",45:"铑",46:"钯",47:"银",48:"镉",49:"铟",50:"锡",
 51:"锑",52:"碲",53:"碘",54:"氙",55:"铯",56:"钡",57:"镧",58:"铈",59:"镨",60:"钕",
 61:"钷",62:"钐",63:"铕",64:"钆",65:"铽",66:"镝",67:"钬",68:"铒",69:"铥",70:"镱",
 71:"镥",72:"铪",73:"钽",74:"钨",75:"铼",76:"锇",77:"铱",78:"铂",79:"金",80:"汞",
 81:"铊",82:"铅",83:"铋",84:"钋",85:"砹",86:"氡",87:"钫",88:"镭",89:"锕",90:"钍",
 91:"镤",92:"铀",93:"镎",94:"钚",95:"镅",96:"锔",97:"锫",98:"锎",99:"锿",100:"镄",
 101:"钔",102:"锘",103:"铹",104:"𬬻",105:"𬭊",106:"𬭳",107:"𬭛",108:"𬭶",109:"鿏",
 110:"𰝮",111:"𬬭",112:"鿔",113:"鿭",114:"𫓧",115:"镆",116:"𫟼",117:"鿬",118:"鿫",
}
# 课本覆盖（人教版必修 + 初中化学）
TEXTBOOK = set(range(1,21)) | {26,29,30,35,47,53,56,79,80,82,86,92}

def period(z):
    if z<=2: return 1
    if z<=10: return 2
    if z<=18: return 3
    if z<=36: return 4
    if z<=54: return 5
    if z<=86: return 6
    return 7

def group(z):
    if z==1: return "IA"
    if z==2: return "VIIIA"
    p=period(z); first={1:1,2:3,3:11,4:19,5:37,6:55,7:87}[p]
    n=z-first+1
    if p in (1,2,3):
        return {1:"IA",2:"IIA",3:"IIIA",4:"IVA",5:"VA",6:"VIA",7:"VIIA",8:"VIIIA"}.get(n,"")
    if p in (4,5):
        if n<=2: return ["IA","IIA"][n-1]
        if 3<=n<=12: return ["IIIB","IVB","VB","VIB","VIIB","VIII","VIII","VIII","IB","IIB"][n-3]
        return {13:"IIIA",14:"IVA",15:"VA",16:"VIA",17:"VIIA",18:"VIIIA"}.get(n,"")
    # 6/7 周期：n=1..32
    if n==1: return "IA"
    if n==2: return "IIA"
    if n==3: return "IIIB"
    if 4<=n<=16: return "镧系" if p==6 else "锕系"
    if n==17: return "镧系" if p==6 else "锕系"
    if 18<=n<=26: return ["IVB","VB","VIB","VIIB","VIII","VIII","VIII","IB","IIB"][n-18]
    return {27:"IIIA",28:"IVA",29:"VA",30:"VIA",31:"VIIA",32:"VIIIA"}.get(n,"")

BLOCK = {"Nonmetal":"非金属","Noble gas":"稀有气体","Alkali metal":"碱金属",
 "Alkaline earth metal":"碱土金属","Metalloid":"类金属","Halogen":"卤素",
 "Metal":"金属","Transition metal":"过渡金属","Post-transition metal":"后过渡金属",
 "Lanthanide":"镧系","Actinide":"锕系","Unknown":"未知"}

d = json.load(urllib.request.urlopen(
    "https://pubchem.ncbi.nlm.nih.gov/rest/pug/periodictable/JSON", timeout=30))
cols = d["Table"]["Columns"]["Column"]
rows = [dict(zip(cols, r["Cell"])) for r in d["Table"]["Row"]]

def ok(ch):
    return ch and all(unicodedata.name(c, None) is not None for c in ch)

nodes, bad = [], []
for r in rows:
    z = int(r["AtomicNumber"])
    cn = CN.get(z, "")
    valid = ok(cn)
    if not valid: bad.append((z, r["Symbol"], r["Name"], repr(cn)))
    nodes.append({
        "z": z, "symbol": r["Symbol"], "en": r["Name"], "cn": cn if valid else None,
        "cn_verified": valid, "period": period(z), "group": group(z),
        "block": BLOCK.get(r.get("GroupBlock",""), r.get("GroupBlock","")),
        "mass": r.get("AtomicMass") or None,
        "config": r.get("ElectronConfiguration") or None,
        "state": r.get("StandardState") or None,
        "melt": r.get("MeltingPoint") or None,
        "boil": r.get("BoilingPoint") or None,
        "density": r.get("Density") or None,
        "electronegativity": r.get("Electronegativity") or None,
        "oxidation": r.get("OxidationStates") or None,
        "discovered": r.get("YearDiscovered") or None,
        "textbook": z in TEXTBOOK,
    })

out = {"meta": {"source": "PubChem PUG REST periodictable",
                "cn_source": "国标元素中文名；生僻字经 Unicode 校验",
                "built": "2026-11-07", "count": len(nodes),
                "textbook_count": len(TEXTBOOK),
                "note": "中文名以课本/国标为准，PubChem 提供符号、质量、周期表属性"},
       "elements": nodes}
json.dump(out, open("../core/periodic_table.json","w"), ensure_ascii=False, indent=1)

print(f"共 {len(nodes)} 个元素，课本覆盖 {len(TEXTBOOK)} 个")
print(f"中文名 Unicode 校验失败 {len(bad)} 个: {bad}")
for n in nodes[:5] + nodes[-3:]:
    print(f"  {n['z']:3d} {n['symbol']:3s} {n['cn'] or '?':4s} {n['en']:14s} 周期{n['period']} 族{n['group']:5s} {n['block']}")
