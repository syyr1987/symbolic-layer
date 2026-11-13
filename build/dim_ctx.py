#!/usr/bin/env python3
"""语境维度：同一个词，语境不同，指的不是同一个东西，形状也不同。

为什么静态表不够
----------------
dim_ext 是「词 → 维度」，假设一个词只有一个典型形态。但有一类词不是：

    一棵菜    活的植株      线
    一盘菜    做好的菜肴    聚合成体
    一片菜    切碎/叶子     面

不是形状不定，是词义不定 —— 同一个「菜」指了三个不同的东西。
静态表选哪个都错，不选就只能判「不知道」。

所以维度得是语境的函数：

    dim = f(词, 语境)

语境信号
--------
只收能从句子里稳定抽到的，收多了就是猜：

    verb   句中动词的义原。「炒了盘菜」的 cook|烹调 指向菜肴，
           「种菜」的 planting|栽植 指向植株
    adj    修饰语。「碎」「整」这类直接说形状的

不拿量词当信号 —— 那是循环论证：用量词推维度，再用维度判这个量词。

和 dim_ext 的关系
-----------------
dim_ext 管「一个词一个典型形态」的绝大多数词。
dim_ctx 只管少数真正随语境变的，有则覆盖 dim_ext，没有则退回去。

匹配规则
--------
senses 按顺序试，第一个「所有条件都命中」的胜出。
when 里没有条件声明的条目是无条件候选，只在最后兜底。
一个都不命中，退到 default，default 的第一个是首选。
"""
import json, os

DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

DOT, LIN, PLA, CUB = 'dot|点', 'linear|线', 'planar|面', 'cubic|体'

# 义原用 HowNet 原样，别自己拼 —— 「炒」「煮」「烤」「蒸」「炸」都是 cook|烹调，
# 「切」「削」是 cut|切削，「掰」是 split|破开，「剁」是 break|折断。
COOK = ['cook|烹调', 'eat|吃']
CUT = ['cut|切削', 'split|破开', 'break|折断']
GROW = ['planting|栽植', 'grow|成长', 'PickOut|拔出', 'StripOff|剥去']

CTX = {
    # ---- 植株 / 叶子 / 菜肴：同一个「菜」指三个东西 ----
    '菜': {
        'default': [LIN, CUB],
        'senses': [
            (LIN, {'verb': GROW}, '活的植株，一棵菜'),
            (CUB, {'verb': COOK}, '做好的菜肴，一盘菜'),
            (CUB, {'verb': CUT}, '切碎的菜，一堆'),
        ],
    },
    # ---- 活鱼 / 鱼肉 ----
    '鱼': {
        'default': [LIN],
        'senses': [
            (CUB, {'verb': COOK}, '做好的鱼，一盘鱼'),
        ],
    },
    # ---- 整张 / 掰开的块 ----
    '饼': {
        'default': [PLA],
        'senses': [
            (CUB, {'verb': CUT}, '掰开/切开，一块饼'),
        ],
    },
    # ---- 药片 / 药丸：吃什么形态就是什么形态 ----
    '药': {
        'default': [PLA, DOT],
        'senses': [
            (PLA, {'verb': CUT}, '药片，一片'),
            (DOT, {'verb': COOK}, '药丸、药粒，一粒'),
        ],
    },
    '点心': {
        'default': [CUB],
        'senses': [
            (PLA, {'verb': CUT}, '切开，一块点心'),
        ],
    },
    '蛋糕': {
        'default': [CUB],
        'senses': [
            (PLA, {'verb': CUT}, '切开，一块蛋糕'),
        ],
    },
    '冰': {
        'default': [CUB],
        'senses': [
            (PLA, {'verb': ['AlterForm|变形状']}, '结成一层'),
        ],
    },
    '骨头': {
        'default': [LIN],
        'senses': [
            (CUB, {'verb': CUT}, '砸开，一块骨头'),
        ],
    },
    '香肠': {
        'default': [LIN],
        'senses': [
            (PLA, {'verb': CUT}, '切片，一片香肠'),
        ],
    },
    '面包': {
        'default': [CUB],
        'senses': [
            (PLA, {'verb': CUT}, '切片，一片面包'),
        ],
    },
    '饼干': {
        # 表里记着「一块饼干」，义原上是扁平面 —— 两个都认，别让维度把表否掉
        'default': [PLA, CUB],
        'senses': [
            (CUB, {'verb': ['break|折断']}, '掰开，一块饼干'),
        ],
    },
    '豆腐': {
        'default': [CUB],
        'senses': [
            (PLA, {'verb': CUT}, '切片，一片豆腐'),
        ],
    },
    # ---- 义原干净的，一条 default 就够 ----
    '米': {'default': [DOT]},
}

# 为什么「面」「板」不在这里
# --------------------------
# 「面」在 HowNet 里有 5 个名词义项，semOf 取的是并集：
#   Range|幅度 Attribute|属性 food|食品 crop|庄稼 plant|植物 ...
# 三十多个义原，任何量词都能撞上一个。「一穗面」就是这么来的。
# 「板」同理：有 building|建筑物，于是「一扇板」赢了「一块板」。
#
# 多义词要的是词义消歧，不是维度补全。往这里塞只会把消歧的债转到维度上。
# 它们该走搭配表 —— 表里记的是事实，不用推。


def main():
    entries = {}
    for w, c in CTX.items():
        senses = []
        for dim, when, note in c.get('senses', []):
            senses.append({'dim': dim, 'when': when, 'note': note})
        entries[w] = {'default': c['default'], 'senses': senses}

    out = {
        'meta': {
            'note': '形状随语境变的词。dim 是语境的函数，不是常量。senses 按顺序试，第一个条件全命中的胜出；都不中退 default。',
            'count': len(entries),
            'signals': ['verb（句中动词义原）', 'adj（修饰语）'],
        },
        'entries': entries,
    }
    p = os.path.join(DIR, 'lexicon/dim_ctx.json')
    json.dump(out, open(p, 'w'), ensure_ascii=False, indent=1)
    print('写出', p)
    print('  共 %d 个词，其中带语境规则 %d 个'
          % (len(entries), sum(1 for e in entries.values() if e['senses'])))
    by = {}
    for e in entries.values():
        for d in e['default']:
            by[d] = by.get(d, 0) + 1
    for d, n in sorted(by.items(), key=lambda x: -x[1]):
        print('  %-10s %d' % (d, n))


if __name__ == '__main__':
    main()
