# -*- coding: utf-8 -*-
"""义原扩展：把课本骨架里义原没有的概念新建为义原
   原则：中文做母语表达；英语挂 en 字段；部首/后缀记录中文造词逻辑
"""
import json, re, os

CORE = "../core"
def load(n): return json.load(open(os.path.join(CORE,n), encoding="utf-8"))

sem    = load("sememes.json")["entries"]
tax    = load("taxonomy.json")["nodes"]
pt     = load("periodic_table.json")["elements"]
hm     = load("history_math.json")
gn     = load("geo_natural.json")
xinhua = load("xinhua_chars.json")["entries"]

# 部首 -> 义原。人工定，不用 radicals.json 里统计推的 sem（conf 只有 0.05-0.18，钅被推成 tool|用具 是错的）
RAD_SEM = {
 "钅":"metal|金属", "气":"gas|气", "石":"stone|土石", "氵":"liquid|液",
 "水":"liquid|液", "金":"metal|金属", "艹":"plant|植物", "虫":"InsectWorm|虫",
 "鱼":"fish|鱼", "鸟":"bird|禽", "犭":"beast|走兽", "木":"tree|树",
 "山":"land|陆地", "土":"land|陆地",
}
# 生物层级后缀 -> 造词逻辑
RANK_SUFFIX = {"KINGDOM":"界","PHYLUM":"门","CLASS":"纲","ORDER":"目","FAMILY":"科","SPECIES":None,"ROOT":None}

def slug(s):
    s = re.sub(r"[^a-z0-9]+", "_", str(s).lower()).strip("_")
    return s or "x"

def topo(nodes):
    """按 parent 层级排序，保证父先于子"""
    byid = {n["id"]: n for n in nodes}
    out_, seen = [], set()
    def walk(n):
        if n["id"] in seen: return
        seen.add(n["id"])
        p = n.get("parent")
        if p and p in byid: walk(byid[p])
        out_.append(n)
    for n in nodes: walk(n)
    return out_


SKIP = {}   # 想建的 sid → 实际复用的既有义原 key
ZH_INDEX = {}
for _k, _v in sem.items():
    if _v.get("zh"): ZH_INDEX.setdefault(_v["zh"], _k)

def add(out, sid, zh, en, up, dedupe=True, **kw):
    """新建义原。id 已存在则跳过；dedupe=True 时中文名已存在也跳过（仅限客观唯一的骨架）。
    朝代/历史类必须 dedupe=False——夏/周/金/明/清 与季节/星期/元素/明亮/清澈 是同形异义，
    在世界层是两个不同位置，不能合并。"""
    if sid in sem or sid in out: return False
    if not dedupe:
        return _mk(out, sid, zh, en, up, kw)
    if zh in ZH_INDEX:
        SKIP[sid] = ZH_INDEX[zh]
        return False
    for _ok, _ov in out.items():
        if _ov.get("zh") == zh:
            SKIP[sid] = _ok
            return False
    return _mk(out, sid, zh, en, up, kw)

def resolve(sid):
    """新建的用 sid，复用的用既有 key，都没有返回 None"""
    if sid in out: return sid
    return SKIP.get(sid)

# ---------- 修正既有义原 ----------
# HowNet 的数据不总是对的：up 可能是共现统计推的（亚洲→国家），也可能整个缺失（中国/朝代）。
# 新增和修正是两件事：新增长新枝，修正把长歪的枝掰回来。
PATCHES = {}

def patch(existing, new_up, note="", **meta):
    """修正 HowNet 原有义原的 up，并补骨架元信息（level/skeleton/world）。
    不改 sememes.json 原件，只在 loader 加载时覆盖，原状可追溯。"""
    if not existing or existing not in sem: return
    old = sem[existing].get("up")
    rec = PATCHES.get(existing) or {}
    if old != new_up:
        rec.update({"up": new_up, "up_src": "manual",
                    "note": note or f'原 up={old}，已按世界层级修正'})
    rec.update({k: v for k, v in meta.items() if v not in (None, "", [])})
    if rec: PATCHES[existing] = rec

def _mk(out, sid, zh, en, up, kw):
    rec = {"zh": zh, "en": en, "up": [u for u in up if u], "src": "textbook"}
    rec.update({k: v for k, v in kw.items() if v not in (None, "", [])})
    out[sid] = rec
    return True

out, skipped = {}, []

# ---------- 1. 生物分类 ----------
tax_by_id = {n["id"]: n for n in tax}
def tax_up(n):
    """上位义原：优先父节点义原（层级递进），根节点才回退 anchor"""
    p = n.get("parent")
    if p and p in tax_by_id:
        pid = tax_by_id[p].get("sememe_id")
        if pid: return [pid]
        return tax_up(tax_by_id[p])
    if n.get("dialect"): return list(n["dialect"].values())
    return ["animate|生物"]

# 世界也有方言。界门纲目科属种是世界通用语（标准分类），
# 飞禽走兽虫鱼是汉语民间方言。方言不是标签，是一整套切法，
# 有自己完整的 up 链（走兽→兽→动物→生物），只是不参与标准语层级。
for n in tax:
    # 兼容三轮改名：anchor → folk_tag → dialect
    for _old in ("anchor", "folk_tag"):
        if _old in n:
            n["dialect"] = {"folk_zh": n.pop(_old)}
            break

for n in topo(tax):
    en = n.get("latin") or slug(n["cn"])
    sid = f"{slug(en)}|{n['cn']}"
    morph = None
    sfx = RANK_SUFFIX.get(n["rank"])
    if sfx and n["cn"].endswith(sfx): morph = f"suffix:{sfx}"
    # 人是唯一同时落在两套分类上的位置：
    #   human|人     民间概念（动物的一种），up 走 AnimalHuman|动物
    #   homo_sapiens|人  科学物种，up 走 primates|灵长目
    # 两者并存，用 alias 互指，不合并——合并会丢掉其中一套分类。
    ok = add(out, sid, n["cn"], en, tax_up(n), dedupe=(n["id"] != "homo_sapiens"),
             skeleton="taxonomy", skel_id=n["id"], rank=n["rank"], morph=morph,
             world="science:biology", dialect=n.get("dialect"))
    n["sememe_id"] = resolve(sid)
    if n["id"] == "homo_sapiens" and ok:
        out[sid]["alias"] = "human|人"
    if not ok: skipped.append(("taxonomy", n["cn"], sid))

# ---------- 2. 元素周期表 ----------
# 元素这个类本身 HowNet 没有（只有 InfoElement|信息元素，那是界面控件）。
# 118 个元素义原都挂 chemical|化学物，缺一个共同的类，所以「元素」这个词落不到坐标上。
add(out, "chemical_element|元素", "元素", "chemical element",
    ["chemical|化学物"], skeleton="periodic", skel_id="element",
    world="science:chemistry", note="化学元素这个类本身。118 个具体元素都是它的下位")

for e in pt:
    if not e.get("cn"): continue
    sid = f"{slug(e['en'])}|{e['cn']}"
    x = xinhua.get(e["cn"], {})
    rad = x.get("rad")
    # 元素既是化学物，也归到「元素」这个类下；形态（气/液/固）作为次父保留
    up = ["chemical_element|元素", "chemical|化学物"]
    if rad in RAD_SEM: up.insert(1, RAD_SEM[rad])
    morph = f"radical:{rad}" if rad else None
    ok = add(out, sid, e["cn"], e["en"], up,
             skeleton="periodic", skel_id=e["z"], rad=rad, morph=morph, world="science:chemistry",
             z=e["z"], symbol=e["symbol"], period=e["period"], group=e["group"], block=e["block"])
    e["sememe_id"] = resolve(sid)

# ---------- 3. 朝代 ----------
DYN_EN = {"dyn_root":"chinese_history","xia":"xia","shang":"shang","zhou":"zhou","zhou_western":"west_zhou",
 "zhou_eastern":"east_zhou","chunqiu":"spring_autumn","zhanguo":"warring_states","qin":"qin","han":"han",
 "han_western":"west_han","xin":"xin","han_eastern":"east_han","sanguo":"three_kingdoms","wei":"wei",
 "shu":"shu","wu":"wu","jin":"jin","jin_western":"west_jin","jin_eastern":"east_jin","shiliuguo":"sixteen_kingdoms",
 "nanbeichao":"north_south","nanchao":"south_dynasties","beichao":"north_dynasties","sui":"sui","tang":"tang",
 "wudai":"five_dynasties","song":"song","song_northern":"north_song","song_southern":"south_song","liao":"liao",
 "xixia":"western_xia","jin_dynasty":"jin_jurchen","yuan":"yuan","ming":"ming","qing":"qing","roc":"roc","prc":"prc"}
dyn_by_id = {d["id"]: d for d in hm["dynasty"]}

# 人文层：同一批东西，从人的角度切，有两个维度
#   空间维度 → 地理（大洲/地区/国家/行政区）
#   时间维度 → 历史（朝代/时期/事件）
# 两个维度物理上归属不同（地理属大地、历史属时间），所以用双父：
#   主父走物理归属，次父挂 human_affairs|人文 标层归属。
add(out, "human_affairs|人文", "人文", "human affairs", ["entity|实体"],
    skeleton="human", skel_id="human", world="sociology",
    note="人的活动及其产物。不是物理实体，是「人怎么看世界」这一层")

add(out, "history|历史", "历史", "history", ["time|时间", "human_affairs|人文"],
    skeleton="human", skel_id="history", world="sociology:history",
    note="人文层的时间维度。过去发生的事及其分期")

# 朝代是历史分期的一种，不是「时间」的直接下级
patch("dynasty|朝代", ["history|历史", "time|时间", "royal|皇"],
      "HowNet 里朝代直接挂时间，丢了人文属性；主父改成历史")

# 根「中国历史」本身也建义原。原来挂 dynasty|朝代 是倒的——朝代是中国历史里的一段
add(out, "chinese_history|中国历史", "中国历史", "Chinese history", ["history|历史"],
    skeleton="dynasty", skel_id="dyn_root", world="sociology:history")
# 世界史：和中国史平行成支，不塞进某个分期
WH_EN = {"wh_root":"world_history","wh_prehistory":"prehistory","wh_ancient":"ancient_history",
         "wh_medieval":"medieval_history","wh_modern":"modern_history","wh_contemporary":"contemporary_history"}
wh_by_id = {w["id"]: w for w in hm.get("world_history", [])}
for w in topo(hm.get("world_history", [])):
    sid = f'{WH_EN.get(w["id"], slug(w["id"].replace("wh_","")))}|{w["cn"]}'
    up = ["history|历史"]
    p_ = w.get("parent")
    if p_ and wh_by_id.get(p_, {}).get("sememe_id"):
        up = [wh_by_id[p_]["sememe_id"]]
    add(out, sid, w["cn"], WH_EN.get(w["id"], w["cn"]), up,
        skeleton="dynasty", skel_id=w["id"], world="sociology:history", note=w.get("note"))
    w["sememe_id"] = resolve(sid)

for _d in hm["dynasty"]:
    if _d["id"] == "dyn_root": _d["sememe_id"] = "chinese_history|中国历史"
for d in topo(hm["dynasty"]):
    if d["id"] == "dyn_root": continue
    sid = f"{DYN_EN.get(d['id'], slug(d['id'].replace('dyn_','')))}|{d['cn']}"
    morph = "monosyllable" if len(d["cn"]) == 1 else "compound"
    up = ["chinese_history|中国历史"]
    p_ = d.get("parent")
    if p_ and p_ != "dyn_root" and dyn_by_id.get(p_, {}).get("sememe_id"):
        up = [dyn_by_id[p_]["sememe_id"]]
    ok = add(out, sid, d["cn"], d["cn"], up, dedupe=False,
             skeleton="dynasty", skel_id=d["id"], morph=morph, world="sociology:history",
             start=d.get("start"), end=d.get("end"), note=d.get("note"))
    d["sememe_id"] = resolve(sid)

# ---------- 4. 数系 ----------
# 数学的「数」义原里没有（只有 Number|编号），先建根
add(out, "number|数", "数", "number", ["Abstract|抽象性"], skeleton="number", world="science:math",
    **{"def": "表示数量或顺序的抽象概念"}, morph=None)
for n in topo(hm["number"]):
    if n["id"] == "num_root": continue
    base = n["cn"].rstrip("数")
    sid = f"{slug(n['id'].replace('num_',''))}|{n['cn']}"
    up = ["number|数"]
    p = n.get("parent")
    if p and p != "num_root":
        pid = f"{slug(p.replace('num_',''))}|" + next((x["cn"] for x in hm["number"] if x["id"] == p), "")
        if pid in out: up = [pid]
    morph = f"suffix:数" if n["cn"].endswith("数") else ("prefix:"+n["cn"][0] if len(n["cn"])>2 else None)
    ok = add(out, sid, n["cn"], n.get("symbol") or n["cn"], up,
             skeleton="number", skel_id=n["id"], morph=morph, world="science:math", note=n.get("note"))
    n["sememe_id"] = sid if ok else out.get("__skip__", {}).get(sid)

# ---------- 5. 自然地理：地球本身长什么样 ----------
# 和人文地理是两层：这一层按自然规律切，不依赖人的组织；
# 人文那一层（大洲/国家/行政区）完全依赖人。都挂 earth|大地，互不取代。
add(out, "physical_geography|自然地理", "自然地理", "physical geography",
    ["earth|大地"], skeleton="geo_natural", skel_id="phys_geo",
    world="science:geography", note="按自然规律切地球：气候带/地形/干湿区")
GEO_EN = {"geo_cat_气候带":"climate_zone","geo_cat_地形":"landform","geo_cat_干湿区":"humidity_zone",
 "torrid":"torrid_zone","subtropical":"subtropical_zone","temperate":"temperate_zone","frigid":"frigid_zone",
 "mountain":"mountain","hill":"hill","plateau":"plateau","plain":"plain","basin":"basin",
 "humid":"humid_zone","semihumid":"semihumid_zone","semiarid":"semiarid_zone","arid":"arid_zone"}
for g in topo(gn["entries"]):
    sid = f"{GEO_EN.get(g['id'], slug(g['id'].replace('geo_','').replace('cat_','')))}|{g['cn']}"
    up = ["physical_geography|自然地理"]
    p = g.get("parent")
    if p:
        pid = next((x.get("sememe_id") for x in gn["entries"] if x["id"] == p), None)
        if pid: up = [pid]
    morph = f"suffix:带" if g["cn"].endswith("带") else (f"suffix:区" if g["cn"].endswith("区") else None)
    ok = add(out, sid, g["cn"], g["cn"], up,
             skeleton="geo_natural", skel_id=g["id"], morph=morph, world="science:geography", note=g.get("note"))
    g["sememe_id"] = resolve(sid)

# ---------- 5b. 人文地理：大洲 → 地区 → 国家 → 中国大区 → 省级 ----------
# 和自然地理是并列的两层，不是上下级：
#   自然地理 physical_geography  按自然规律切（气候带/地形/干湿区）
#   人文地理 political_geography 按人的组织切（国界/行政区）
# 都挂 earth|大地。同一块地既是「温带」又是「中国」，两个坐标互不取代。
#
# HowNet 原有的地理义原是散的，需要两种处理：
#   新增：HowNet 没有的（东亚、华北、北京…）
#   修正：HowNet 有但 up 错/缺的（亚洲 up 是 cooccur 噪声、中国完全没 up）
# 修正走 patches，不改 sememes.json 原件，可追溯。
gp = load("geo_places.json")

add(out, "political_geography|人文地理", "人文地理", "political geography",
    ["earth|大地", "human_affairs|人文"], skeleton="geo_places", skel_id="pol_geo",
    world="science:geography", note="按人的划分切地理：大洲/地区/国家/行政区")
add(out, "continent|大洲", "大洲", "continent",
    ["political_geography|人文地理"], skeleton="geo_places", skel_id="continent",
    world="science:geography", note="陆地的一级划分，按地质板块与地理习惯")
add(out, "geographic_region|地区", "地区", "geographic region",
    ["political_geography|人文地理"], skeleton="geo_places", skel_id="region",
    world="science:geography", note="大洲内部的二级划分，按位置与气候带")

# country|国家 在 HowNet 里是孤根（up 缺失），补父，否则所有国家链都断在这
patch("country|国家", ["political_geography|人文地理"],
      "HowNet 里 country|国家 无 up，是孤根；补挂人文地理")

# 大洲
for c in gp["continents"]:
    sid = f'{c["id"]}|{c["cn"]}'
    add(out, sid, c["cn"], c["en"], ["continent|大洲"], skeleton="geo_places",
        skel_id=c["id"], world="science:geography", level="continent",
        morph="suffix:洲" if c["cn"].endswith("洲") else None, note=c.get("note"))
    c["sememe_id"] = resolve(sid)
    patch(c["sememe_id"], ["continent|大洲"],
          "大洲是国家以上的层级，不是国家的下级",
          skeleton="geo_places", level="continent", world="science:geography",
          en=c["en"], morph=("suffix:洲" if c["cn"].endswith("洲") else None))

# 世界地区
for r in gp["regions"]:
    sid = f'{r["id"]}|{r["cn"]}'
    up = ["geographic_region|地区"]
    cont = next((c.get("sememe_id") for c in gp["continents"] if c["id"] == r["continent"]), None)
    if cont: up.append(cont)
    add(out, sid, r["cn"], r["en"], up, skeleton="geo_places", skel_id=r["id"],
        world="science:geography", level="region", note=r.get("en") or "")
    r["sememe_id"] = resolve(sid)
    patch(r["sememe_id"], up, "地区挂大洲，不挂国家",
          skeleton="geo_places", level="region", world="science:geography", en=r["en"])

# 国家：双父——接 HowNet 的 country|国家，同时接所属地区，链才走得通
for c in gp["countries"]:
    sid = f'{c["id"]}|{c["cn"]}'
    # 主父是所属地区（具体归属），次父才是 country|国家（类属）
    reg = next((x.get("sememe_id") for x in gp["regions"] if x["id"] == c["region"]), None)
    up = ([reg] if reg else []) + ["country|国家"]
    add(out, sid, c["cn"], c["en"], up, skeleton="geo_places", skel_id=c["id"],
         world="sociology:geography", level="country", note=c.get("note"),
         iso2=c.get("iso2"), iso3=c.get("iso3"), capital=c.get("capital"),
         area=c.get("area"), landlocked=c.get("landlocked"),
         un_member=c.get("un_member"), borders=c.get("borders"))
    c["sememe_id"] = resolve(sid)
    patch(c["sememe_id"], up, "国家挂所属地区，原来多是孤根或 cooccur 噪声",
          skeleton="geo_places", level="country", world="sociology:geography",
          en=c["en"], iso2=c.get("iso2"), iso3=c.get("iso3"), capital=c.get("capital"),
          area=c.get("area"), landlocked=c.get("landlocked"),
          un_member=c.get("un_member"), borders=c.get("borders"))

# 中国大区：先拿到中国义原的真实 key（HowNet 是 China|中国，大写 C）
CHINA = resolve("china|中国") or "country|国家"

for r in gp["cn_regions"]:
    sid = f'{r["id"]}|{r["cn"]}'
    add(out, sid, r["cn"], r["cn"], [CHINA], skeleton="geo_places",
        skel_id=r["id"], world="sociology:geography", level="cn_region", note="中国七大地理分区")
    r["sememe_id"] = resolve(sid)
    patch(r["sememe_id"], [CHINA], "中国大区挂中国",
          skeleton="geo_places", level="cn_region", world="sociology:geography")

# 中国省级：挂到所属大区
for p_ in gp["cn_provinces"]:
    sid = f'{p_["id"]}|{p_["cn"]}'
    up = [CHINA]
    reg = next((x.get("sememe_id") for x in gp["cn_regions"] if x["id"] == p_.get("region")), None)
    if reg: up = [reg]
    add(out, sid, p_["cn"], p_["cn"], up, skeleton="geo_places", skel_id=p_["id"],
        world="sociology:geography", level="cn_province", note=p_.get("kind"),
        abbr=p_.get("abbr"), admin_kind=p_.get("kind"))
    p_["sememe_id"] = resolve(sid)
    patch(p_["sememe_id"], up, "省级挂所属大区",
          skeleton="geo_places", level="cn_province", world="sociology:geography",
          abbr=p_.get("abbr"), admin_kind=p_.get("kind"))

# ---------- 输出 ----------
skips = SKIP
res = {
 "block": "sememes_ext",
 "version": "1.0",
 "depends": ["core/sememes"],
 "kind": "sememe-extension",
 "source": "课本骨架（生物/元素/朝代/数系/地理）+ 中文造词逻辑",
 "note": "中文做母语表达义原；英语挂 en；部首/后缀记录造词逻辑；义原是世界坐标，不受 HowNet 2192 限制",
 "count": len(out),
 "entries": out,
 "patch_count": len(PATCHES),
 "patches": PATCHES,
}
json.dump(res, open(os.path.join(CORE, "sememes_ext.json"), "w"), ensure_ascii=False, indent=1)

# 回写骨架的 sememe_id
json.dump({"meta": json.load(open(os.path.join(CORE,"taxonomy.json"),encoding="utf-8"))["meta"], "nodes": tax},
          open(os.path.join(CORE,"taxonomy.json"),"w"), ensure_ascii=False, indent=1)
json.dump({"meta": json.load(open(os.path.join(CORE,"periodic_table.json"),encoding="utf-8"))["meta"], "elements": pt},
          open(os.path.join(CORE,"periodic_table.json"),"w"), ensure_ascii=False, indent=1)
json.dump(hm, open(os.path.join(CORE,"history_math.json"),"w"), ensure_ascii=False, indent=1)
json.dump(gn, open(os.path.join(CORE,"geo_natural.json"),"w"), ensure_ascii=False, indent=1)

json.dump(gp, open(os.path.join(CORE,"geo_places.json"),"w"), ensure_ascii=False, indent=1)

print(f"新建义原 {len(out)} 个")
from collections import Counter
print("按骨架分布:", dict(Counter(v.get("skeleton") for v in out.values())))
print("按造词逻辑:", dict(Counter((v.get("morph") or "无").split(":")[0] for v in out.values())))
print()
print("=== 抽样 ===")
for k in ["mammalia|哺乳纲","hydrogen|氢","tang|唐","number|数","torrid|热带",
          "asia|亚洲","eastern_asia|东亚","china|中国","huabei|华北","beijing|北京"]:
    if k in out: print(f"  {k:22s} up={out[k]['up']} morph={out[k].get('morph')}")
print()
print(f"中文名已存在、复用既有义原 {len(skips)} 个:", dict(list(skips.items())[:8]))
