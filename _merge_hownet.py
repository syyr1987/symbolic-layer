#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
把 HowNet 原始义原库（core/sememes.json 2192 条）并入统一义原体系。
合并后 core/sememes.json 是唯一义原文件，sememes_ext.json 归档。

字段策略：
  保留  zh en up up_src anto conv down proper（HowNet 语义字段）
        world layer note def skeleton skel_id morph（自建语义字段）
  丢弃  en_n zh_n（词频统计，主代码零引用）
  新增  src（hownet|manual 来源标记）、patched（是否被 patch 过）
"""
import json, os, collections

HERE = os.path.dirname(os.path.abspath(__file__))
P_BASE = os.path.join(HERE, 'core/sememes.json')
P_EXT = os.path.join(HERE, 'core/sememes_ext.json')

base_obj = json.load(open(P_BASE, encoding='utf-8'))
ext_obj = json.load(open(P_EXT, encoding='utf-8'))

base = base_obj['entries']
E = ext_obj['entries']
P = ext_obj['patches']

DROP = ('en_n', 'zh_n')
ORDER = ['zh', 'en', 'up', 'up_src', 'anto', 'conv', 'down', 'proper',
         'world', 'layer', 'note', 'def', 'skeleton', 'skel_id', 'morph',
         'src', 'patched']


def ordered(d):
    out = {}
    for f in ORDER:
        if f in d and d[f] is not None:
            out[f] = d[f]
    for f, v in d.items():
        if f not in out and f not in DROP and v is not None:
            out[f] = v
    return out


merged = {}
# ── 1. HowNet 打底 ────────────────────────────────────────────
for k, v in base.items():
    n = {}
    for f, val in v.items():
        if f in DROP:
            continue
        n[f] = val
    n['src'] = 'hownet'
    merged[k] = n

# ── 2. 自建覆盖（撞车 6 条：自建字段优先，HowNet 独有语义字段补回）──
clash = 0
for k, v in E.items():
    if k in merged:
        clash += 1
        m = merged[k]
        for f, val in v.items():
            if f in DROP or val is None:
                continue
            m[f] = val
        m['src'] = 'manual'
    else:
        n = {}
        for f, val in v.items():
            if f in DROP or val is None:
                continue
            n[f] = val
        n.setdefault('src', 'manual')
        merged[k] = n

# ── 3. patches 应用（真合并，不留加载时覆盖）────────────────────
applied, dead = 0, []
for k, p in P.items():
    if k not in merged:
        dead.append(k)
        continue
    tgt = merged[k]
    for f, val in p.items():
        if f == 'note':
            # patch 的 note 是「为什么改」，不覆盖条目原有释义
            tgt['patch_note'] = val
        else:
            tgt[f] = val
    tgt['patched'] = True
    applied += 1

# ── 4. 统计 ──────────────────────────────────────────────────
src_cnt = collections.Counter(v.get('src') for v in merged.values())
fcnt = collections.Counter()
for v in merged.values():
    for f in v:
        fcnt[f] += 1
up_empty = sum(1 for v in merged.values() if v.get('up') == [])
up_none = sum(1 for v in merged.values() if 'up' not in v)
has_world = sum(1 for v in merged.values() if v.get('world'))
has_layer = sum(1 for v in merged.values() if v.get('layer'))

print(f'HowNet {len(base)} + 自建 {len(E)} - 撞车 {clash} = 合并 {len(merged)} 条')
print(f'patches 应用 {applied} 条，死 patch {len(dead)} 条 {dead}')
print(f'src 分布: {dict(src_cnt)}')
print(f'up=[] 孤岛 {up_empty} 条 / 无 up 字段 {up_none} 条')
print(f'有 world {has_world} 条 / 有 layer {has_layer} 条')
print('字段覆盖:')
for f, c in fcnt.most_common():
    print(f'  {f:14s} {c}')

# ── 5. 写回 core/sememes.json（紧凑格式，与原文件一致）──────────
out = {
    'block': 'core/sememes',
    'version': '2.0',
    'depends': [],
    'kind': 'sememe_tree',
    'source': 'HowNet 义原库 1.3（2192 条）并入课本骨架自建义原（1216 条）+ 756 条人工修正，统一为单一义原体系',
    'note': (
        'zh=中文名 en=英文名；up 上下位（多值，允许双父），up_src 标注边来源（manual 人工 / cooccur 共现统计）；'
        'anto 反义，conv 对反，down 原始下位表（供核对，运行时下位由 up 反查 childrenIdx）；'
        'world/layer/note 为世界坐标与释义；src 标记条目原始来源（hownet|manual）；'
        'patched=true 表示该条被人工修正过，patch_note 记录为什么改。'
        '2.0 变更（2026-11-12）：取消 HowNet 与自建两套并存。原 sememes_ext.json 的 1216 条自建义原与 756 条 patches '
        '全部物理合并进本文件，patches 不再是加载时覆盖，而是直接写进条目。'
        'en_n/zh_n 词频统计字段丢弃（主代码零引用）。原 HowNet 文件归档为 core/sememes_hownet_archive.json。'
    ),
    'count': len(merged),
    'entries': {k: ordered(v) for k, v in merged.items()},
}

import sys
if '--dry' in sys.argv:
    print('\n[dry] 不写盘')
else:
    with open(P_BASE, 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False, separators=(',', ':'))
    print(f'\n写出 {P_BASE}  {os.path.getsize(P_BASE)} 字节')
