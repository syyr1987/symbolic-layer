# -*- coding: utf-8 -*-
import json, os
from collections import Counter, defaultdict

CORE = "../core"
def load(n): return json.load(open(os.path.join(CORE,n), encoding="utf-8"))

base = load("sememes.json")["entries"]
ext  = load("sememes_ext.json")["entries"]

allids = set(base) | set(ext)
print(f"HowNet 义原 {len(base)} + 新建 {len(ext)} = {len(allids)}")

# 断链检查
broken = []
for k, v in ext.items():
    for u in v.get("up", []):
        if u not in allids: broken.append((k, u))
print(f"断链: {len(broken)}", broken[:8])

# 深度（只在新旧合并后的 up 图上算）
memo = {}
def depth(k, stack=None):
    if k in memo: return memo[k]
    stack = stack or set()
    if k in stack: return 0
    stack.add(k)
    v = ext.get(k) or base.get(k) or {}
    ups = v.get("up") or []
    d = 0 if not ups else 1 + max(depth(u, stack) for u in ups if u in allids)
    memo[k] = d
    return d

depths = [depth(k) for k in ext]
print(f"新建义原深度: min={min(depths)} max={max(depths)} avg={sum(depths)/len(depths):.2f}")
print("深度分布:", dict(sorted(Counter(depths).items())))

# 世界规则域分布
print("\n世界规则域:", dict(Counter(v.get("world","?") for v in ext.values())))

# 造词逻辑 × 世界域 交叉
print("\n造词逻辑 × 世界域:")
cross = defaultdict(Counter)
for v in ext.values():
    cross[(v.get("morph") or "无").split(":")[0]][v.get("world","?")] += 1
for m, c in cross.items():
    print(f"  {m:14s} {dict(c)}")

# 挂到 HowNet 的落点
landing = Counter()
for k, v in ext.items():
    for u in v.get("up", []):
        if u in base: landing[u] += 1
print("\n落点（新建义原挂到哪些 HowNet 义原）:")
for u, n in landing.most_common(): print(f"  {u:24s} {n}")

# 抽样长链
print("\n=== 长链抽样 ===")
for k in ["primates|灵长目","homo_sapiens|人","ailuropoda_melanoleuca|大熊猫",
          "magnoliopsida|双子叶植物","brassicaceae|十字花科","hydrogen|氢","uranium|铀",
          "wei|魏","chunqiu|春秋","prime|质数","arid|干旱区"]:
    if k not in ext: continue
    chain, cur, g = [], k, 0
    while cur and g < 40:
        v = ext.get(cur) or base.get(cur) or {}
        chain.append(v.get("zh") or cur)
        ups = v.get("up") or []
        cur = ups[0] if ups else None
        g += 1
    print(f"  {' → '.join(chain)}")
