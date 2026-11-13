#!/usr/bin/env python3
"""生成 morphology / closed_class / datetime 三块。

morphology  词形还原规则（候选生成，不做单点判定——由 loader 逐个查 base_en 验证）
closed_class 封闭类词表（代词/介词/连词/冠词/助动词/数词），路由判定里的噪声层
datetime    星期/月份/时间单位/日期格式占位符

设计说明：
  词形还原不在这里算结果，只给规则。loader 拿到规则后生成候选，
  再逐个查 base_en——查得到才算还原成功。这样规则可以写得宽，
  不会因为过度还原而污染词表（例如 saw→see 和 saw→saw 工具，靠查表裁决）。
"""
import json
import os

OUT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def dump(path, obj):
    p = os.path.join(OUT, path)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    raw = json.dumps(obj, ensure_ascii=False, indent=2)
    with open(p, 'w', encoding='utf-8') as f:
        f.write(raw)
    print(f'  → {path}  {len(raw) / 1024:.1f} KB')


# ------------------------------------------------------------ morphology
# 每条规则：suffix 后缀；repl 替换成什么；min_stem 词干最短长度；
# add_e 是否额外尝试补 e（handling→handl→handle）；undouble 是否尝试去双写（stopped→stopp→stop）
SUFFIX_RULES = [
    # 复数 / 三单
    {'suffix': 'ies', 'repl': 'y', 'min_stem': 2},
    {'suffix': 'ves', 'repl': 'f', 'min_stem': 2},
    {'suffix': 'ves', 'repl': 'fe', 'min_stem': 2},
    {'suffix': 'ses', 'repl': 's', 'min_stem': 3},
    {'suffix': 'xes', 'repl': 'x', 'min_stem': 3},
    {'suffix': 'ches', 'repl': 'ch', 'min_stem': 3},
    {'suffix': 'shes', 'repl': 'sh', 'min_stem': 3},
    {'suffix': 'es', 'repl': '', 'min_stem': 3},
    {'suffix': 's', 'repl': '', 'min_stem': 3},
    # 过去式 / 过去分词
    {'suffix': 'ied', 'repl': 'y', 'min_stem': 2},
    {'suffix': 'ed', 'repl': '', 'min_stem': 3, 'add_e': True, 'undouble': True},
    # 现在分词
    {'suffix': 'ying', 'repl': 'ie', 'min_stem': 2},
    {'suffix': 'ing', 'repl': '', 'min_stem': 3, 'add_e': True, 'undouble': True},
    # 比较级 / 最高级
    {'suffix': 'ier', 'repl': 'y', 'min_stem': 2},
    {'suffix': 'iest', 'repl': 'y', 'min_stem': 2},
    {'suffix': 'er', 'repl': '', 'min_stem': 3, 'add_e': True, 'undouble': True},
    {'suffix': 'est', 'repl': '', 'min_stem': 3, 'add_e': True, 'undouble': True},
    # 副词
    {'suffix': 'ily', 'repl': 'y', 'min_stem': 2},
    {'suffix': 'ly', 'repl': '', 'min_stem': 3},
    # 名词化
    {'suffix': 'ation', 'repl': 'e', 'min_stem': 3},
    {'suffix': 'ation', 'repl': '', 'min_stem': 3},
    {'suffix': 'ment', 'repl': '', 'min_stem': 3},
    {'suffix': 'ness', 'repl': '', 'min_stem': 3},
    {'suffix': 'ity', 'repl': 'e', 'min_stem': 3},
    {'suffix': 'ance', 'repl': '', 'min_stem': 3},
    {'suffix': 'ence', 'repl': '', 'min_stem': 3},
]

# 高频不规则变化（只收真正高频的，全量不规则表进 business/tech 域块时再扩）
IRREGULAR = {
    # be / have / do
    'is': 'be', 'are': 'be', 'was': 'be', 'were': 'be', 'been': 'be', 'being': 'be', 'am': 'be',
    'has': 'have', 'had': 'have', 'having': 'have',
    'does': 'do', 'did': 'do', 'done': 'do', 'doing': 'do',
    # 情态
    'will': 'will', 'would': 'will', 'shall': 'shall', 'should': 'shall',
    'can': 'can', 'could': 'can', 'may': 'may', 'might': 'may', 'must': 'must',
    # 常用不规则动词
    'went': 'go', 'gone': 'go', 'goes': 'go', 'going': 'go',
    'said': 'say', 'says': 'say',
    'made': 'make', 'makes': 'make', 'making': 'make',
    'took': 'take', 'taken': 'take', 'takes': 'take', 'taking': 'take',
    'came': 'come', 'comes': 'come', 'coming': 'come',
    'got': 'get', 'gotten': 'get', 'gets': 'get', 'getting': 'get',
    'gave': 'give', 'given': 'give', 'gives': 'give', 'giving': 'give',
    'found': 'find', 'finds': 'find', 'finding': 'find',
    'thought': 'think', 'thinks': 'think', 'thinking': 'think',
    'told': 'tell', 'tells': 'tell', 'telling': 'tell',
    'became': 'become', 'becomes': 'become', 'becoming': 'become',
    'showed': 'show', 'shown': 'show', 'shows': 'show', 'showing': 'show',
    'left': 'leave', 'leaves': 'leave', 'leaving': 'leave',
    'felt': 'feel', 'feels': 'feel', 'feeling': 'feel',
    'put': 'put', 'puts': 'put', 'putting': 'put',
    'brought': 'bring', 'brings': 'bring', 'bringing': 'bring',
    'began': 'begin', 'begun': 'begin', 'begins': 'begin', 'beginning': 'begin',
    'kept': 'keep', 'keeps': 'keep', 'keeping': 'keep',
    'held': 'hold', 'holds': 'hold', 'holding': 'hold',
    'wrote': 'write', 'written': 'write', 'writes': 'write', 'writing': 'write',
    'stood': 'stand', 'stands': 'stand', 'standing': 'stand',
    'heard': 'hear', 'hears': 'hear', 'hearing': 'hear',
    'let': 'let', 'lets': 'let', 'letting': 'let',
    'meant': 'mean', 'means': 'mean', 'meaning': 'mean',
    'set': 'set', 'sets': 'set', 'setting': 'set',
    'met': 'meet', 'meets': 'meet', 'meeting': 'meet',
    'ran': 'run', 'runs': 'run', 'running': 'run',
    'paid': 'pay', 'pays': 'pay', 'paying': 'pay',
    'sat': 'sit', 'sits': 'sit', 'sitting': 'sit',
    'spoke': 'speak', 'spoken': 'speak', 'speaks': 'speak', 'speaking': 'speak',
    'lay': 'lie', 'lain': 'lie', 'lies': 'lie', 'lying': 'lie',
    'led': 'lead', 'leads': 'lead', 'leading': 'lead',
    'grew': 'grow', 'grown': 'grow', 'grows': 'grow', 'growing': 'grow',
    'lost': 'lose', 'loses': 'lose', 'losing': 'lose',
    'fell': 'fall', 'fallen': 'fall', 'falls': 'fall', 'falling': 'fall',
    'sent': 'send', 'sends': 'send', 'sending': 'send',
    'built': 'build', 'builds': 'build', 'building': 'build',
    'understood': 'understand', 'understands': 'understand',
    'drew': 'draw', 'drawn': 'draw', 'draws': 'draw', 'drawing': 'draw',
    'broke': 'break', 'broken': 'break', 'breaks': 'break', 'breaking': 'break',
    'spent': 'spend', 'spends': 'spend', 'spending': 'spend',
    'cut': 'cut', 'cuts': 'cut', 'cutting': 'cut',
    'rose': 'rise', 'risen': 'rise', 'rises': 'rise', 'rising': 'rise',
    'drove': 'drive', 'driven': 'drive', 'drives': 'drive', 'driving': 'drive',
    'bought': 'buy', 'buys': 'buy', 'buying': 'buy',
    'wore': 'wear', 'worn': 'wear', 'wears': 'wear', 'wearing': 'wear',
    'chose': 'choose', 'chosen': 'choose', 'chooses': 'choose', 'choosing': 'choose',
    'ate': 'eat', 'eaten': 'eat', 'eats': 'eat', 'eating': 'eat',
    'fought': 'fight', 'fights': 'fight', 'fighting': 'fight',
    'won': 'win', 'wins': 'win', 'winning': 'win',
    'flew': 'fly', 'flown': 'fly', 'flies': 'fly', 'flying': 'fly',
    'threw': 'throw', 'thrown': 'throw', 'throws': 'throw', 'throwing': 'throw',
    'caught': 'catch', 'catches': 'catch', 'catching': 'catch',
    'taught': 'teach', 'teaches': 'teach', 'teaching': 'teach',
    'sought': 'seek', 'seeks': 'seek', 'seeking': 'seek',
    'sold': 'sell', 'sells': 'sell', 'selling': 'sell',
    'slept': 'sleep', 'sleeps': 'sleep', 'sleeping': 'sleep',
    'woke': 'wake', 'woken': 'wake', 'wakes': 'wake', 'waking': 'wake',
    'shot': 'shoot', 'shoots': 'shoot', 'shooting': 'shoot',
    'struck': 'strike', 'strikes': 'strike', 'striking': 'strike',
    'hung': 'hang', 'hangs': 'hang', 'hanging': 'hang',
    'swam': 'swim', 'swum': 'swim', 'swims': 'swim', 'swimming': 'swim',
    'drank': 'drink', 'drunk': 'drink', 'drinks': 'drink', 'drinking': 'drink',
    'rode': 'ride', 'ridden': 'ride', 'rides': 'ride', 'riding': 'ride',
    'sang': 'sing', 'sung': 'sing', 'sings': 'sing', 'singing': 'sing',
    'bit': 'bite', 'bitten': 'bite', 'bites': 'bite', 'biting': 'bite',
    'hid': 'hide', 'hidden': 'hide', 'hides': 'hide', 'hiding': 'hide',
    'forgot': 'forget', 'forgotten': 'forget', 'forgets': 'forget', 'forgetting': 'forget',
    'forgave': 'forgive', 'forgiven': 'forgive', 'forgives': 'forgive',
    'blew': 'blow', 'blown': 'blow', 'blows': 'blow', 'blowing': 'blow',
    'bore': 'bear', 'borne': 'bear', 'bears': 'bear', 'bearing': 'bear',
    'beat': 'beat', 'beaten': 'beat', 'beats': 'beat', 'beating': 'beat',
    'bound': 'bind', 'binds': 'bind', 'binding': 'bind',
    'wound': 'wind', 'winds': 'wind', 'winding': 'wind',
    'dug': 'dig', 'digs': 'dig', 'digging': 'dig',
    'fed': 'feed', 'feeds': 'feed', 'feeding': 'feed',
    'fled': 'flee', 'flees': 'flee', 'fleeing': 'flee',
    'shook': 'shake', 'shaken': 'shake', 'shakes': 'shake', 'shaking': 'shake',
    'sank': 'sink', 'sunk': 'sink', 'sinks': 'sink', 'sinking': 'sink',
    'sprang': 'spring', 'sprung': 'spring', 'springs': 'spring',
    'stole': 'steal', 'stolen': 'steal', 'steals': 'steal', 'stealing': 'steal',
    'stuck': 'stick', 'sticks': 'stick', 'sticking': 'stick',
    'stung': 'sting', 'stings': 'sting', 'stinging': 'sting',
    'swore': 'swear', 'sworn': 'swear', 'swears': 'swear', 'swearing': 'swear',
    'tore': 'tear', 'torn': 'tear', 'tears': 'tear', 'tearing': 'tear',
    'wove': 'weave', 'woven': 'weave', 'weaves': 'weave', 'weaving': 'weave',
    'wept': 'weep', 'weeps': 'weep', 'weeping': 'weep',
}

dump('lexicon/morphology.json', {
    'block': 'lexicon/morphology',
    'version': '1.0',
    'depends': ['lexicon/base_en'],
    'kind': 'inflection_rules',
    'note': '只给候选生成规则，不直接判还原；loader 生成候选后逐个查 base_en，查到才算命中',
    'suffix_rules': SUFFIX_RULES,
    'irregular': IRREGULAR,
})

# ------------------------------------------------------------ closed_class
# 封闭类：数量有限、可穷举，路由判定里属于噪声层（不进概念匹配）
CLOSED = {
    'article': ['a', 'an', 'the'],
    'pronoun': [
        'i', 'me', 'my', 'mine', 'myself',
        'you', 'your', 'yours', 'yourself', 'yourselves',
        'he', 'him', 'his', 'himself',
        'she', 'her', 'hers', 'herself',
        'it', 'its', 'itself',
        'we', 'us', 'our', 'ours', 'ourselves',
        'they', 'them', 'their', 'theirs', 'themselves',
        'this', 'that', 'these', 'those',
        'who', 'whom', 'whose', 'which', 'what',
        'someone', 'somebody', 'something', 'anyone', 'anybody', 'anything',
        'everyone', 'everybody', 'everything', 'no one', 'nobody', 'nothing',
        'one', 'ones', 'another', 'others', 'each other',
    ],
    'preposition': [
        'about', 'above', 'across', 'after', 'against', 'along', 'among', 'around',
        'as', 'at', 'before', 'behind', 'below', 'beneath', 'beside', 'between',
        'beyond', 'by', 'despite', 'down', 'during', 'except', 'for', 'from',
        'in', 'inside', 'into', 'like', 'near', 'of', 'off', 'on', 'onto', 'out',
        'outside', 'over', 'past', 'per', 'since', 'than', 'through', 'throughout',
        'till', 'to', 'toward', 'towards', 'under', 'underneath', 'until', 'up',
        'upon', 'via', 'with', 'within', 'without', 'versus', 'vs',
    ],
    'conjunction': [
        'and', 'or', 'but', 'nor', 'so', 'yet', 'for',
        'if', 'unless', 'because', 'since', 'as', 'while', 'whereas', 'although',
        'though', 'even though', 'whether', 'either', 'neither', 'both',
        'not only', 'but also', 'rather than', 'in case', 'so that',
    ],
    'auxiliary': [
        'be', 'am', 'is', 'are', 'was', 'were', 'been', 'being',
        'have', 'has', 'had', 'having',
        'do', 'does', 'did', 'done', 'doing',
        'will', 'would', 'shall', 'should', 'can', 'could',
        'may', 'might', 'must', 'ought', 'need', 'dare', 'used to',
    ],
    'number': [
        'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight',
        'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen',
        'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty', 'thirty',
        'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety', 'hundred',
        'thousand', 'million', 'billion', 'trillion',
        'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh',
        'eighth', 'ninth', 'tenth', 'half', 'quarter', 'double', 'triple',
        'once', 'twice', 'thrice',
    ],
    'quantifier': [
        'all', 'any', 'some', 'no', 'none', 'every', 'each', 'both', 'few',
        'little', 'many', 'much', 'more', 'most', 'several', 'enough',
        'plenty', 'lots', 'lot', 'a lot', 'a few', 'a little', 'such',
    ],
    'wh': ['what', 'when', 'where', 'which', 'who', 'whom', 'whose', 'why', 'how'],
}

dump('lexicon/closed_class.json', {
    'block': 'lexicon/closed_class',
    'version': '1.0',
    'depends': [],
    'kind': 'closed_class',
    'note': '封闭类可穷举；这些词不参与概念匹配，只用于切分和噪声剔除',
    'classes': CLOSED,
    'size': sum(len(v) for v in CLOSED.values()),
})

# ------------------------------------------------------------ datetime
WEEKDAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
WEEKDAY_ABBR = ['mon', 'tue', 'tues', 'wed', 'thu', 'thur', 'thurs', 'fri', 'sat', 'sun']
MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july',
          'august', 'september', 'october', 'november', 'december']
MONTH_ABBR = ['jan', 'feb', 'mar', 'apr', 'jun', 'jul', 'aug', 'sep', 'sept', 'oct', 'nov', 'dec']
RELATIVE = [
    'today', 'tomorrow', 'yesterday', 'tonight', 'now', 'currently',
    'this week', 'next week', 'last week', 'this month', 'next month', 'last month',
    'this quarter', 'next quarter', 'last quarter', 'this year', 'next year', 'last year',
    'this morning', 'this afternoon', 'this evening', 'end of day', 'end of week',
    'end of month', 'end of quarter', 'end of year', 'eod', 'eow', 'eom', 'eoq', 'eoy',
    'cob', 'coe', 'start of day', 'beginning of week', 'midweek',
]
UNITS = ['second', 'minute', 'hour', 'day', 'week', 'month', 'quarter', 'year',
         'decade', 'century', 'weekend', 'weekday']
PLACEHOLDERS = ['yyyy-mm-dd', 'yyyy/mm/dd', 'mm/dd/yyyy', 'dd/mm/yyyy', 'hh:mm',
                'yyyy', 'mm', 'dd', 'utc', 'gmt', 'pst', 'est', 'cst', 'ist', 'bst']

dump('lexicon/datetime.json', {
    'block': 'lexicon/datetime',
    'version': '1.0',
    'depends': [],
    'kind': 'datetime_vocab',
    'note': '星期/月份/相对时间/单位/格式占位符；统一挂 time|时间 义原，星期月份额外带 weekday/month 标记',
    'weekdays': WEEKDAYS,
    'weekday_abbr': WEEKDAY_ABBR,
    'months': MONTHS,
    'month_abbr': MONTH_ABBR,
    'relative': RELATIVE,
    'units': UNITS,
    'placeholders': PLACEHOLDERS,
    'sememe': 'time|时间',
})

print('\n三块生成完成')
