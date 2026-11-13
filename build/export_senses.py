#!/usr/bin/env python3
"""从 OpenHowNet 导出义项表，保留义项边界。

与 export_hownet.py 的区别
--------------------------
export_hownet.py 用 `merge=True`，把一个词的所有义项拍平成一个义原并集：
    打 → [attack|攻打, beat|打, buy|买, calculate|计算, ..., 共43个]
这只是「这个词大概涉及哪些义原」的粗查表，**不能用来算真实发生了什么**。

本脚本用 `merge=False`，保留每个义项独立：
    打 → [
      {id:136098, en:"attack",  pos:"verb", sem:["attack|攻打","military|军"]},
      {id:136099, en:"beat",    pos:"verb", sem:["beat|打"]},
      {id:136100, en:"buy",     pos:"verb", sem:["buy|买"]},
      ...
    ]

设计定位
--------
语言层是描述，管输入输出，一个词多义是中文的本相，不是错误。
义原层是世界投影，要算真实发生了什么，必须落到确定的一个义项上。
这份表就是**语言层到义原层的接口**：sense 里的英文词是现成的义项键，
英文 lexicon 天然就是义项索引。

不动 base_zh.json / base_en.json，独立文件，可拆卸。

输出
----
    lexicon/senses_zh.json   中文词 → 义项列表
    lexicon/senses_en.json   英文词 → 义项列表
"""
import json
import os
import time
import collections

from OpenHowNet import HowNetDict

OUT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
T0 = time.time()


def el():
    return f'{time.time() - T0:.1f}s'


def dump(path, obj):
    p = os.path.join(OUT, path)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    raw = json.dumps(obj, ensure_ascii=False, separators=(',', ':'))
    with open(p, 'w', encoding='utf-8') as f:
        f.write(raw)
    print(f'  → {path}  {len(raw) / 1024 / 1024:.2f} MB  ({el()})')


def norm_id(no):
    """HowNet 的 No 是 12 位零填充字符串，去掉前导零，保留可读的纯数字。"""
    s = str(no).lstrip('0')
    return s or '0'


def export(words, label):
    """把一个词表导成 {词: [{id,en,zh,pos,sem}]}。"""
    out = {}
    seen_ids = set()
    total_senses = 0
    dist = collections.Counter()
    for i, w in enumerate(words):
        if not w or not w.strip():
            # get_zh_words() 里混了空串，get_sememes_by_word('') 会返回全部义项（2万+），
            # 必须挡掉，否则会污染整张表。
            continue
        try:
            r = hn.get_sememes_by_word(w, merge=False)
        except Exception:
            continue
        if not r:
            continue
        senses = []
        used = set()
        for x in r:
            s = x['sense']
            sid = norm_id(s.No)
            if sid in used:          # 同词内按 sense No 去重
                continue
            used.add(sid)
            # 义原顺序有语义：HowNet 里第一个是主义原（事件的类 / 实体的类），
            # 后面的是角色值。所以去重必须保序，不能 sorted——
            # sorted 会把 communicate|交流 排到 DistanceValue|距离值 后面，
            # 主义原就丢了，角色约束查不到。
            sem = []
            _seen = set()
            for t in x['sememes']:
                st = str(t)
                if st in _seen:
                    continue
                _seen.add(st)
                sem.append(st)
            if not sem:              # 无义原的义项跳过（HowNet 里有少量空壳）
                continue
            senses.append({
                'id': sid,
                'en': (s.en_word or '').strip(),
                'zh': (s.zh_word or '').strip().lstrip('*'),
                'pos': (s.en_grammar or '').strip(),
                'sem': sem,
            })
        if not senses:
            continue
        out[w] = senses
        seen_ids.update(x['id'] for x in senses)
        total_senses += len(senses)
        dist[len(senses)] += 1
        if (i + 1) % 30000 == 0:
            print(f'    {label} {i + 1}/{len(words)}  ({el()})')
    print(f'    {label} 命中 {len(out)} 词 / {total_senses} 义项 / {len(seen_ids)} 唯一 sense  ({el()})')
    return out, total_senses, len(seen_ids), dist


print('[1] 加载 HowNet')
hn = HowNetDict()
print(f'    {el()}')

print('[2] 中文义项')
zh_words = hn.get_zh_words()
print(f'    中文词 {len(zh_words)}')
zh_map, zh_n, zh_ids, zh_dist = export(zh_words, 'zh')
dump('lexicon/senses_zh.json', {
    'meta': {
        'kind': 'word_to_senses',
        'source': 'OpenHowNet 2.0',
        'merge': False,
        'note': '语言层到义原层的接口。每个义项独立，en 字段是义项键。',
        'n_words': len(zh_map),
        'n_senses': zh_n,
        'n_unique_sense_ids': zh_ids,
    },
    'entries': zh_map,
})

print('[3] 英文义项')
en_words = hn.get_en_words()
print(f'    英文词 {len(en_words)}')
en_map, en_n, en_ids, en_dist = export(en_words, 'en')
dump('lexicon/senses_en.json', {
    'meta': {
        'kind': 'word_to_senses',
        'source': 'OpenHowNet 2.0',
        'merge': False,
        'note': '语言层到义原层的接口。每个义项独立，en 字段是义项键。',
        'n_words': len(en_map),
        'n_senses': en_n,
        'n_unique_sense_ids': en_ids,
    },
    'entries': en_map,
})

# ---------------------------------------------------------------- 统计
print('[4] 统计（中文）')
rows = sorted(zh_dist.items())
print('    sense数  词数   （sense = 同义表达，一个概念可能有多个英文说法）')
for k, v in rows:
    if k <= 10 or v >= 100:
        print(f'    {k:>6}  {v}')

# 按义原组合去重 → 真正的「概念」
concept_dist = collections.Counter()
n_concept = 0
pos_dist = collections.Counter()
for w, senses in zh_map.items():
    groups = {}
    for s in senses:
        groups.setdefault(tuple(s['sem']), []).append(s['en'])
        pos_dist[s['pos']] += 1
    concept_dist[len(groups)] += 1
    n_concept += len(groups)

print(f'\n    词数 {len(zh_map)}')
print(f'    同义表达(sense) {zh_n}')
print(f'    概念(按义原去重) {n_concept}  平均 {n_concept / len(zh_map):.2f} 概念/词')
print('\n    概念数分布:')
for k in sorted(concept_dist):
    if k <= 10 or concept_dist[k] >= 100:
        print(f'    {k:>6}  {concept_dist[k]} 词')

mono = concept_dist[1]
print(f'\n    单词义（1 概念）{mono} 词，占 {mono / len(zh_map) * 100:.1f}%')
print(f'    多义词（>1 概念）{len(zh_map) - mono} 词')

print('\n    词性分布（义项级）:')
for p, c in pos_dist.most_common(12):
    print(f'    {p or "(空)":<8} {c}')

print('\n    概念最多的词:')
rank = sorted(zh_map.items(), key=lambda kv: -len({tuple(s['sem']) for s in kv[1]}))[:15]
for w, senses in rank:
    g = {tuple(s['sem']) for s in senses}
    print(f'      {w}  {len(g)} 概念 / {len(senses)} 同义表达')
print(f'\n完成  ({el()})')
