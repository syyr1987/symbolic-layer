# -*- coding: utf-8 -*-
"""
人文地理骨架：大洲 → 世界地区 → 国家 → 中国大区 → 中国省级

数据源：
  - 国家：mledoze/countries（ISO 3166-1，含中文译名、大洲、地区、邻国、面积）
    https://raw.githubusercontent.com/mledoze/countries/master/countries.json
  - 中国省级：GB/T 2260 行政区划（34 个省级：23 省 + 5 自治区 + 4 直辖市 + 2 特别行政区）

不建的东西：
  - 属地/海外领地（52 个）：格陵兰、关岛这类，主权归母国，暂不单独建节点
  - 城市级：量太大，按需再下钻
"""
import json, os, re, unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))
CORE = os.path.join(HERE, "..", "core")

def slug(s):
    s = unicodedata.normalize("NFKD", s)
    s = re.sub(r"[^a-zA-Z0-9]+", "_", s).strip("_").lower()
    return s or "x"

# ---------- 大洲：7 个（中国教科书分法） ----------
# mledoze 的 region 只有 6 个，Americas 要按 subregion 拆成北美/南美
CONTINENTS = [
    {"id": "asia",          "cn": "亚洲",   "en": "Asia",          "note": "世界第一大洲，人口最多"},
    {"id": "africa",        "cn": "非洲",   "en": "Africa",        "note": "世界第二大洲"},
    {"id": "north_america", "cn": "北美洲", "en": "North America", "note": "含中美洲与加勒比"},
    {"id": "south_america", "cn": "南美洲", "en": "South America", "note": ""},
    {"id": "europe",        "cn": "欧洲",   "en": "Europe",        "note": ""},
    {"id": "oceania",       "cn": "大洋洲", "en": "Oceania",       "note": "陆地面积最小"},
    {"id": "antarctica",    "cn": "南极洲", "en": "Antarctica",    "note": "无常住人口"},
]

# ---------- 世界地区：mledoze subregion 25 个 ----------
# (subregion 英文, 中文, 所属大洲 id)
REGIONS = [
    ("Eastern Africa",           "东非",     "africa"),
    ("Middle Africa",            "中非",     "africa"),
    ("Northern Africa",          "北非",     "africa"),
    ("Southern Africa",          "南部非洲", "africa"),
    ("Western Africa",           "西非",     "africa"),
    ("Caribbean",                "加勒比",   "north_america"),
    ("Central America",          "中美洲",   "north_america"),
    ("North America",            "北美",     "north_america"),
    ("South America",            "南美",     "south_america"),
    ("Central Asia",             "中亚",     "asia"),
    ("Eastern Asia",             "东亚",     "asia"),
    ("South-Eastern Asia",       "东南亚",   "asia"),
    ("Southern Asia",            "南亚",     "asia"),
    ("Western Asia",             "西亚",     "asia"),
    ("Central Europe",           "中欧",     "europe"),
    ("Eastern Europe",           "东欧",     "europe"),
    ("Northern Europe",          "北欧",     "europe"),
    ("Southeast Europe",         "东南欧",   "europe"),
    ("Southern Europe",          "南欧",     "europe"),
    ("Western Europe",           "西欧",     "europe"),
    ("Australia and New Zealand","澳新",     "oceania"),
    ("Melanesia",                "美拉尼西亚","oceania"),
    ("Micronesia",               "密克罗尼西亚","oceania"),
    ("Polynesia",                "波利尼西亚","oceania"),
    ("",                         "南极地区", "antarctica"),
]
REGION_BY_EN = {r[0]: slug(r[0]) if r[0] else "antarctic_region" for r in REGIONS}

# ---------- 中国 7 大区 ----------
CN_REGIONS = [
    ("huabei",  "华北", ["北京","天津","河北","山西","内蒙古"]),
    ("dongbei", "东北", ["辽宁","吉林","黑龙江"]),
    ("huadong", "华东", ["上海","江苏","浙江","安徽","福建","江西","山东","台湾"]),
    ("huazhong","华中", ["河南","湖北","湖南"]),
    ("huanan",  "华南", ["广东","广西","海南","香港","澳门"]),
    ("xinan",   "西南", ["重庆","四川","贵州","云南","西藏"]),
    ("xibei",   "西北", ["陕西","甘肃","青海","宁夏","新疆"]),
]

# ---------- 中国省级 34 个：(拼音, 中文, 类型, 简称) ----------
CN_PROVINCES = [
    ("beijing","北京","直辖市","京"), ("tianjin","天津","直辖市","津"),
    ("hebei","河北","省","冀"), ("shanxi","山西","省","晋"),
    ("neimenggu","内蒙古","自治区","蒙"), ("liaoning","辽宁","省","辽"),
    ("jilin","吉林","省","吉"), ("heilongjiang","黑龙江","省","黑"),
    ("shanghai","上海","直辖市","沪"), ("jiangsu","江苏","省","苏"),
    ("zhejiang","浙江","省","浙"), ("anhui","安徽","省","皖"),
    ("fujian","福建","省","闽"), ("jiangxi","江西","省","赣"),
    ("shandong","山东","省","鲁"), ("henan","河南","省","豫"),
    ("hubei","湖北","省","鄂"), ("hunan","湖南","省","湘"),
    ("guangdong","广东","省","粤"), ("guangxi","广西","自治区","桂"),
    ("hainan","海南","省","琼"), ("chongqing","重庆","直辖市","渝"),
    ("sichuan","四川","省","川"), ("guizhou","贵州","省","黔"),
    ("yunnan","云南","省","滇"), ("xizang","西藏","自治区","藏"),
    ("shaanxi","陕西","省","陕"), ("gansu","甘肃","省","甘"),
    ("qinghai","青海","省","青"), ("ningxia","宁夏","自治区","宁"),
    ("xinjiang","新疆","自治区","新"), ("taiwan","台湾","省","台"),
    ("hongkong","香港","特别行政区","港"), ("macao","澳门","特别行政区","澳"),
]
CN_PROV_IDS = {p[1]: p[0] for p in CN_PROVINCES}
PROV_TO_REGION = {cn: rid for rid, _, lst in CN_REGIONS for cn in lst}

# ---------- 国家：194 UN 成员国 + 科索沃 + 巴勒斯坦 ----------
raw = json.load(open(os.path.join(HERE, "raw_countries.json"), encoding="utf-8"))
KEEP_EXTRA = {"XK", "PS"}

# 和地区中文名撞了的国家，改成正式国名，避免 sid 冲突
# 密克罗尼西亚（地区 Micronesia） vs 密克罗尼西亚联邦（国家 FM）
COUNTRY_FIX = {
    "FM": {"id": "micronesia_fs", "cn": "密克罗尼西亚联邦"},
}
SKIP = {"TW", "HK", "MO"}   # 归入中国省级，不重复建国家节点

countries = []
for x in raw:
    code = x["cca2"]
    if code in SKIP: continue
    if not (x.get("unMember") or x.get("independent") or code in KEEP_EXTRA): continue
    zh = x.get("translations", {}).get("zho", {})
    cn = zh.get("common") or x["name"]["common"]
    reg = x.get("region") or ""
    sub = x.get("subregion") or ""
    if reg == "Americas":
        cont = "south_america" if sub == "South America" else "north_america"
    else:
        cont = {"Africa":"africa","Asia":"asia","Europe":"europe",
                "Oceania":"oceania","Antarctic":"antarctica"}.get(reg)
    _fix = COUNTRY_FIX.get(code, {})
    countries.append({
        "id": _fix.get("id") or slug(x["name"]["common"]),
        "cn": _fix.get("cn") or cn,
        "en": x["name"]["common"],
        "official": zh.get("official") or x["name"]["official"],
        "iso2": code, "iso3": x["cca3"], "num": x.get("ccn3"),
        "continent": cont,
        "region": REGION_BY_EN.get(sub, "antarctic_region"),
        "capital": (x.get("capital") or [None])[0],
        "area": x.get("area"),
        "landlocked": x.get("landlocked"),
        "borders": x.get("borders") or [],
        "un_member": bool(x.get("unMember")),
        "note": "" if x.get("unMember") else ("联合国观察员国" if code == "PS" else "部分承认"),
    })

# 去重（slug 撞车时补 iso2）
seen = {}
for c in countries:
    if c["id"] in seen:
        c["id"] = f'{c["id"]}_{c["iso2"].lower()}'
    seen[c["id"]] = 1

out = {
    "block": "geo_places",
    "kind": "geo-place",
    "version": "1.0",
    "note": "人文地理骨架。大洲 → 世界地区 → 国家 → 中国大区 → 中国省级。自然地理（气候带/地形/干湿区）在 history_math_geo.json 的 geo 里，两者都挂 earth|大地。",
    "source": {
        "countries": "mledoze/countries（ISO 3166-1 + 中文译名）",
        "china_provinces": "GB/T 2260 行政区划（34 个省级）",
    },
    "boundary": {
        "国家层": "194 个联合国会员国 + 科索沃 + 巴勒斯坦 = 196",
        "中国省级": "23 省 + 5 自治区 + 4 直辖市 + 2 特别行政区 = 34；台湾、香港、澳门归此层",
        "不建": "属地/海外领地 52 个（格陵兰、关岛这类主权归母国），城市级按需再下钻",
    },
    "continents": CONTINENTS,
    "regions": [{"id": REGION_BY_EN[en], "cn": cn, "en": en, "continent": cont}
                for en, cn, cont in REGIONS],
    "countries": countries,
    "cn_regions": [{"id": rid, "cn": cn, "provinces": lst} for rid, cn, lst in CN_REGIONS],
    "cn_provinces": [{"id": p, "cn": cn, "kind": kind, "abbr": abbr,
                      "region": PROV_TO_REGION.get(cn), "country": "china"}
                     for p, cn, kind, abbr in CN_PROVINCES],
}

p = os.path.join(CORE, "geo_places.json")
json.dump(out, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(f"core/geo_places.json  {os.path.getsize(p)/1024:.1f} KB")
print(f"  大洲 {len(out['continents'])}")
print(f"  世界地区 {len(out['regions'])}")
print(f"  国家 {len(countries)}  (UN 成员国 {sum(1 for c in countries if c['un_member'])})")
print(f"  中国大区 {len(out['cn_regions'])}")
print(f"  中国省级 {len(out['cn_provinces'])}")
print()
print("国家按大洲:", {c['id']: sum(1 for x in countries if x['continent']==c['id']) for c in CONTINENTS})
print()
print("样例国家:", json.dumps(countries[0], ensure_ascii=False)[:220])
miss = [c["cn"] for c in countries if not c["continent"] or not c["region"]]
print("缺大洲/地区:", miss)
