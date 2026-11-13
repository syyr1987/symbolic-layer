#!/usr/bin/env python3
"""从 OpenHowNet 导出分块语义资源。

输出结构（每块独立 JSON，带元信息头，可拆卸）：
    core/sememes.json        义原 + 上下位/反义/对反关系
    core/sememe_index.json   义原 → {en:[词], zh:[词]}（自建反查，绕开 get_senses_by_sememe 的 bug）
    lexicon/base_en.json     英文词 → 义原
    lexicon/base_zh.json     中文词 → 义原

设计原则：
  1. 每块独立，可单独加载/卸载
  2. 元信息头声明 depends，加载器据此解析依赖
  3. 只导出结构，不做任何下游相关的筛选（字典如实记录单词）
"""
import json
import os
import time
import collections

import OpenHowNet
from OpenHowNet import HowNetDict

OUT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
T0 = time.time()


def el():
    return f'{time.time() - T0:.1f}s'


def dump(path, obj, indent=None):
    p = os.path.join(OUT, path)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    raw = json.dumps(obj, ensure_ascii=False, indent=indent)
    with open(p, 'w', encoding='utf-8') as f:
        f.write(raw)
    print(f'  → {path}  {len(raw) / 1024 / 1024:.2f} MB  ({el()})')
    return len(raw)


print('[1] 加载 HowNet')
hn = HowNetDict()
print(f'    {el()}')

# ---------------------------------------------------------------- 词表
print('[2] 导出英文词表')
en_words = hn.get_en_words()
print(f'    英文词 {len(en_words)}  ({el()})')

en_map = {}
for i, w in enumerate(en_words):
    try:
        r = hn.get_sememes_by_word(w, merge=True)
        if r:
            en_map[w] = sorted({str(x) for x in r})
    except Exception:
        pass
    if (i + 1) % 30000 == 0:
        print(f'      {i + 1}/{len(en_words)}  ({el()})')
print(f'    命中 {len(en_map)}  ({el()})')

print('[3] 导出中文词表')
zh_words = hn.get_zh_words()
print(f'    中文词 {len(zh_words)}  ({el()})')

zh_map = {}
for i, w in enumerate(zh_words):
    try:
        r = hn.get_sememes_by_word(w, merge=True)
        if r:
            zh_map[w] = sorted({str(x) for x in r})
    except Exception:
        pass
    if (i + 1) % 30000 == 0:
        print(f'      {i + 1}/{len(zh_words)}  ({el()})')
print(f'    命中 {len(zh_map)}  ({el()})')

# ---------------------------------------------------------------- 反查索引
print('[4] 建义原反查索引')
idx = collections.defaultdict(lambda: {'en': [], 'zh': []})
for w, sems in en_map.items():
    for s in sems:
        idx[s]['en'].append(w)
for w, sems in zh_map.items():
    for s in sems:
        idx[s]['zh'].append(w)
print(f'    义原 {len(idx)}  ({el()})')

# ---------------------------------------------------------------- 义原关系
print('[5] 导出义原关系树')
sememes = {}
for i, s in enumerate(sorted(idx.keys())):
    node = {
        # 义原完整名是「English|中文」，split('|')[0] 是英文、[1] 是中文。
        # 1.0 版本这里写反了（zh 存英文、en 存中文），1.1 修正。
        'en': s.split('|')[0] if '|' in s else s,
        'zh': s.split('|')[1] if '|' in s else s,
        'en_n': len(idx[s]['en']),
        'zh_n': len(idx[s]['zh']),
    }
    for rel, key in [('hypernym', 'up'), ('hyponym', 'down'),
                     ('antonym', 'anto'), ('converse', 'conv')]:
        try:
            r = hn.get_related_sememes(s, relation=rel)
            if r:
                node[key] = [str(x) for x in r]
        except Exception:
            pass
    sememes[s] = node
    if (i + 1) % 500 == 0:
        print(f'      {i + 1}/{len(idx)}  ({el()})')
print(f'    义原节点 {len(sememes)}  ({el()})')

# ---------------------------------------------------------------- 汉字表
print('[6] 导出汉字表')
# HowNet 把两万多个生僻字统一标成「中国|文字」，是「这是个汉字」的占位标记，
# 不是字义，必须剔除，否则每个生僻字都带两个假义原。
CHAR_NOISE = {'China|中国', 'character|文字'}
char_freq = collections.Counter()
for w in zh_map:
    if len(w) > 1 and all('\u4e00' <= c <= '\u9fa5' for c in w):
        for c in set(w):
            char_freq[c] += 1

chars = {}
for w, sems in zh_map.items():
    if len(w) != 1:
        continue
    clean = [x for x in sems if x not in CHAR_NOISE]
    if clean:
        chars[w] = {'sememes': clean, 'n': char_freq.get(w, 0)}
print(f'    有义汉字 {len(chars)}  ({el()})')

# ---------------------------------------------------------------- 落盘
print('[7] 落盘')
dump('lexicon/base_en.json', {
    'block': 'lexicon/base_en',
    'version': '1.0',
    'source': 'OpenHowNet 2.0',
    'depends': ['core/sememes'],
    'kind': 'word_to_sememe',
    'lang': 'en',
    'entries': en_map,
})

dump('lexicon/base_zh.json', {
    'block': 'lexicon/base_zh',
    'version': '1.0',
    'source': 'OpenHowNet 2.0',
    'depends': ['core/sememes'],
    'kind': 'word_to_sememe',
    'lang': 'zh',
    'entries': zh_map,
})

dump('core/sememe_index.json', {
    'block': 'core/sememe_index',
    'version': '1.0',
    'depends': [],
    'kind': 'sememe_to_word',
    'note': '自建反查索引；OpenHowNet 的 get_senses_by_sememe 有 set|=list 的 bug，不能用',
    'entries': {k: v for k, v in idx.items()},
})

dump('core/chars.json', {
    'block': 'core/chars',
    'version': '1.0',
    'depends': ['core/sememes'],
    'kind': 'char_to_sememe',
    'source': 'OpenHowNet 2.0 单字词条',
    'note': '汉字→义原。已剔除 China|中国/character|文字 占位标记。'
            '字义是同一字的多个义项集合（核：果核/核心/核对），构词时需按词选择，'
            '直接并集引入噪音。n=该字出现在多少个多字词里',
    'entries': chars,
})

dump('core/sememes.json', {
    'block': 'core/sememes',
    'version': '1.1',
    'depends': [],
    'kind': 'sememe_tree',
    'note': 'zh=中文名 en=英文名（1.1 修正 1.0 的字段反转）；up/down 是上下位，anto 反义，conv 对反',
    'entries': sememes,
})

print(f'\n完成，总耗时 {el()}')
print(f'  英文词 {len(en_map)} / {len(en_words)}')
print(f'  中文词 {len(zh_map)} / {len(zh_words)}')
print(f'  义原 {len(sememes)}')
print(f'  汉字 {len(chars)}')
