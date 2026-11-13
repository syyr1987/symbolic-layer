# -*- coding: utf-8 -*-
"""历史朝代骨架：按人教版历史课本序列。年限有争议的标 note，不编造精确值"""
import json

# (id, 中文, 起, 止, parent, note)
DYNASTY = [
 ("xia","夏",-2070,-1600,None,"起止年据夏商周断代工程，学界仍有争议"),
 ("shang","商",-1600,-1046,None,"起止年据夏商周断代工程"),
 ("zhou_western","西周",-1046,-771,"zhou",""),
 ("zhou_eastern","东周",-770,-256,"zhou",""),
 ("zhou","周",-1046,-256,None,"西周+东周合称"),
 ("chunqiu","春秋",-770,-476,"zhou_eastern",""),
 ("zhanguo","战国",-475,-221,"zhou_eastern",""),
 ("qin","秦",-221,-207,None,""),
 ("han_western","西汉",-202,9,"han",""),
 ("xin","新",9,23,None,"王莽建立，教材多附于西汉后"),
 ("han_eastern","东汉",25,220,"han",""),
 ("han","汉",-202,220,None,"西汉+东汉合称"),
 ("sanguo","三国",220,280,None,""),
 ("wei","魏",220,266,"sanguo",""),
 ("shu","蜀",221,263,"sanguo",""),
 ("wu","吴",222,280,"sanguo",""),
 ("jin_western","西晋",266,316,"jin",""),
 ("jin_eastern","东晋",317,420,"jin",""),
 ("jin","晋",266,420,None,"西晋+东晋合称"),
 ("shiliuguo","十六国",304,439,None,"与东晋并立"),
 ("nanbeichao","南北朝",420,589,None,""),
 ("nanchao","南朝",420,589,"nanbeichao","宋、齐、梁、陈"),
 ("beichao","北朝",439,581,"nanbeichao","北魏、东魏、西魏、北齐、北周"),
 ("sui","隋",581,618,None,""),
 ("tang","唐",618,907,None,""),
 ("wudai","五代十国",907,979,None,""),
 ("song_northern","北宋",960,1127,"song",""),
 ("song_southern","南宋",1127,1279,"song",""),
 ("song","宋",960,1279,None,"北宋+南宋合称"),
 ("liao","辽",916,1125,None,"与北宋并立"),
 ("xixia","西夏",1038,1227,None,"与宋辽金并立"),
 ("jin_dynasty","金",1115,1234,None,"与南宋并立"),
 ("yuan","元",1271,1368,None,""),
 ("ming","明",1368,1644,None,""),
 ("qing","清",1636,1912,None,"1636 改国号清；1644 入关"),
 ("roc","中华民国",1912,1949,None,""),
 ("prc","中华人民共和国",1949,None,None,""),
]

# 数系：(id, 中文, 符号, parent, 关系说明)
NUMBER = [
 ("complex","复数","ℂ",None,"a+bi 形式，a、b 为实数"),
 ("real","实数","ℝ","complex","复数中虚部为 0 的部分"),
 ("imaginary","虚数",None,"complex","虚部不为 0 的复数"),
 ("rational","有理数","ℚ","real","可表示为两整数之比"),
 ("irrational","无理数",None,"real","不能表示为两整数之比"),
 ("integer","整数","ℤ","rational",""),
 ("fraction","分数",None,"rational","含小数"),
 ("natural","自然数","ℕ","integer","中国教材规定含 0"),
 ("negative_int","负整数",None,"integer",""),
 ("positive_int","正整数",None,"natural","即 1,2,3,…"),
 ("zero","零","0","natural",""),
 ("prime","质数",None,"positive_int","大于 1 且只有 1 和自身两个正因数"),
 ("composite","合数",None,"positive_int","大于 1 且非质数的整数"),
 ("odd","奇数",None,"integer",""),
 ("even","偶数",None,"integer",""),
]

# 气候带 / 地形 / 干湿区
GEO = [
 ("torrid","热带",None,"气候带",""),
 ("subtropical","亚热带",None,"气候带",""),
 ("temperate","温带",None,"气候带",""),
 ("frigid","寒带",None,"气候带",""),
 ("mountain","山地",None,"地形",""),
 ("hill","丘陵",None,"地形",""),
 ("plateau","高原",None,"地形",""),
 ("plain","平原",None,"地形",""),
 ("basin","盆地",None,"地形",""),
 ("humid","湿润区",None,"干湿区","年降水量 >800mm"),
 ("semihumid","半湿润区",None,"干湿区","400–800mm"),
 ("semiarid","半干旱区",None,"干湿区","200–400mm"),
 ("arid","干旱区",None,"干湿区","<200mm"),
]

def tree(items, kind, anchor, idpfx):
    nodes=[]
    for t in items:
        i = t[0]
        rec = {"id": f"{idpfx}_{i}", "cn": t[1], "anchor": anchor, "kind": kind}
        if kind=="dynasty":
            rec.update({"start":t[2],"end":t[3],"parent":f"{idpfx}_{t[4]}" if t[4] else None,"note":t[5]})
        elif kind=="number":
            rec.update({"symbol":t[2],"parent":f"{idpfx}_{t[3]}" if t[3] else None,"note":t[4]})
        else:
            rec.update({"parent":f"{idpfx}_cat_{t[3]}" if t[3] else None,"note":t[4]})
        nodes.append(rec)
    return nodes

out = {
 "meta":{"source":"人教版历史/数学/地理课本骨架","built":"2026-11-07",
         "note":"年限与分类以课本为准；有争议处已在 note 标注，未编造精确值"},
 "dynasty": tree(DYNASTY,"dynasty","dynasty|朝代","dyn"),
 "number": tree(NUMBER,"number","Number|编号","num"),
 "geo": tree(GEO,"geo","earth|大地","geo"),
}
# 补 geo 分类节点
out["geo"].extend([
 {"id":"geo_cat_气候带","cn":"气候带","anchor":"earth|大地","kind":"geo","parent":None,"note":""},
 {"id":"geo_cat_地形","cn":"地形","anchor":"earth|大地","kind":"geo","parent":None,"note":""},
 {"id":"geo_cat_干湿区","cn":"干湿区","anchor":"earth|大地","kind":"geo","parent":None,"note":""},
])

json.dump(out, open("../core/history_math_geo.json","w"), ensure_ascii=False, indent=1)
for k in ["dynasty","number","geo"]:
    print(f"{k}: {len(out[k])} 个")
print()
# 朝代链
d={x['id']:x for x in out['dynasty']}
for nid in ['dyn_qing','dyn_tang','dyn_nanbeichao','dyn_wei']:
    p=[];c=nid
    while c and d.get(c): p.append(d[c]['cn']); c=d[c]['parent']
    print('  ',' → '.join(reversed(p)) if p else nid)
print()
n={x['id']:x for x in out['number']}
p=[];c='num_prime'
while c and n.get(c): p.append(n[c]['cn']); c=n[c]['parent']
print('  数系:',' → '.join(reversed(p)))
