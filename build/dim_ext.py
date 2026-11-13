#!/usr/bin/env python3
"""概念层维度：这个词所代表的类，典型是什么形态。

为什么概念层要有维度
--------------------
HowNet 把形态挂在词条的义原里，但覆盖只有 3.3%，而且 30-40% 是错的
（电话机带 LengthLong|长）。我们的结构分概念和实体，所以维度也分两层：

    概念层（dim_ext）  这个类的共同特性，典型形态
    个体层（entity）   这个具体东西此刻的状态，由量词路由

两层不一致，就是状态变了：
    黄瓜 概念 linear  × 「片」planar  → split（切成片了）
    黄瓜 概念 linear  × 「根」linear  → whole（还是整根）

取值只用 DimensionalityValue|维值 的现有下位，不新造：
    dot|点  linear|线  planar|面  cubic|体  flat|扁  layered|叠
"""
import json, os

DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ZH = json.load(open(os.path.join(DIR, 'lexicon/senses_zh.json')))['entries']

DOT, LIN, PLA, CUB, FLA, LAY = 'dot|点', 'linear|线', 'planar|面', 'cubic|体', 'flat|扁', 'layered|叠'

# 人工：测试暴露的缺失 + 高频具体名词
MANUAL = {
    # 测试暴露的
    '黄瓜': LIN, '线': LIN, '纸': PLA, '管子': LIN, '绳子': LIN, '铁丝': LIN,
    # 长条
    '棍子': LIN, '棍': LIN, '棒': LIN, '杆': LIN, '柱': LIN, '针': LIN, '轴': LIN,
    '木头': LIN, '树枝': LIN, '草': LIN, '树': LIN, '鱼': LIN, '蛇': LIN, '路': LIN,
    '河': LIN, '街': LIN, '走廊': LIN, '头发': LIN, '丝': LIN, '布条': LIN,
    '箭': LIN, '枪': LIN, '伞': LIN, '钥匙': LIN, '鞭': LIN, '链': LIN, '带': LIN,
    # 平面
    # 桌子是体，不是面。原来标 PLA 是为了让「一张桌子」能配上 ——
    # 那是倒果为因：量词该跟着形态走，不是形态跟着量词走。
    # 「张」现在有体义项（量床和桌子），不用再扭曲桌子的维度。
    '桌子': CUB, '书': PLA, '本子': PLA, '板': PLA, '门': PLA, '窗': PLA, '墙': PLA,
    '镜子': PLA, '画': PLA, '照片': PLA, '报': PLA, '卡': PLA, '树叶': PLA,
    '布': PLA, '衣服': PLA, '刀': PLA, '药片': PLA, '膜': PLA, '皮': PLA,
    # 立体
    '车': CUB, '石头': CUB, '房子': CUB, '房间': CUB, '山': CUB, '云': CUB,
    '烟': CUB, '火': CUB, '锁': CUB, '锅': CUB, '桶': CUB, '袋': CUB, '箱': CUB,
    '包': CUB, '球': CUB, '苹果': CUB, '西瓜': CUB, '人': CUB, '牛': CUB, '鸟': CUB,
    # 点状
    '米': DOT, '沙': DOT, '盐': DOT, '面粉': DOT, '糖': DOT, '药粒': DOT,
    '子弹': DOT, '硬币': DOT, '鸡蛋': DOT, '豆': DOT, '种子': DOT, '珠子': DOT,
    # 补充：能被「支」「根」「颗」量的
    '笔': LIN, '烟': LIN, '花': [LIN, DOT], '蜡烛': LIN, '香': LIN, '筷子': LIN,
    '牙': DOT, '星': DOT, '旗': PLA, '鞭子': LIN, '竹子': LIN, '甘蔗': LIN,
    '橘子': [CUB, PLA], '蒜': [CUB, PLA], '柚子': [CUB, PLA], '西瓜': [CUB, PLA],
    '云': [CUB, DOT], '雪': [DOT, PLA], '冰': [CUB, PLA], '肉': [CUB, PLA],
    '铁丝': LIN, '面条': LIN, '粉丝': LIN, '电线': LIN, '管道': LIN,
    # 容器
    '杯': CUB, '瓶': CUB, '碗': CUB, '盘': PLA, '盒': CUB, '篮': CUB, '缸': CUB,
    # 末字规则会踩的坑
    '荔枝': DOT,
    # 平面物体的一整份常按「块」说 —— 一块地毯、一块手帕。
    # 这不是切开，是整张。所以概念层两个维度都认。
    '地毯': [PLA, CUB], '手帕': [PLA, CUB],
    # 「面」歧义太大没进末字表，这几个手工补
    '桌面': PLA, '封面': PLA, '墙面': PLA, '门面': PLA, '被面': PLA,
    '鞋面': PLA, '书面': PLA, '地面': PLA, '版面': PLA,
    # 平面物体的「一整份」按块说 —— 一块木板、一块黑板。
    # 这不是切开，是整张，所以两个维度都认（同地毯、手帕）。
    '板': [PLA, CUB], '木板': [PLA, CUB], '黑板': [PLA, CUB], '钢板': [PLA, CUB],
}

# 规则：末字定维度（汉语构词自带形态）
# 末字定维度。只收形状强决定性的字 ——
# 「子」「器」「品」「物」「部」「头」「儿」这类词缀形状不定，收进来会错一大片。
TAIL = {
    LIN: '条棒棍杆杖柱管筒线丝绳带链针轴柄桅梁樑鞭'
         '鱼骨树草藤蔓须根茎枝梢脉道街巷路溪河江伞杠销巾裤筷裙',
    PLA: '片板张页箔膜皮牌匾幕帘布'
         '镜门窗墙衣服衫帕旗扇刀盘碟席垫毯卡票册簿书报图画照湖海塘纸',
    CUB: '块砖石团坨垛堆球蛋箱桶缸篮盆柜'
         '车船机灯炉房屋室店站厂库塔楼山岛井人马鸡鸭鞋帽架包肉桌椅袜罐坛瓮饼果腐',
    DOT: '粒颗滴点末屑粉'
         '糖豆籽卵胞虫珠丸花',
}

def infer(w):
    if len(w) >= 2 and w[-1] in TAIL_JOIN:
        return TAIL_JOIN[w[-1]]
    # 「子」是名词后缀，形状在它前面那个字上：桌子、帽子、瓶子、绳子。
    # 「儿」「头」不收 —— 镜头、枕头、砖头、骨头 的形状分歧太大。
    if len(w) >= 2 and w[-1] == '子' and w[-2] in TAIL_JOIN:
        return TAIL_JOIN[w[-2]]
    return None

TAIL_JOIN = {}
for d, cs in TAIL.items():
    for c in cs:
        TAIL_JOIN.setdefault(c, d)

# 词缀词：末字本身形状不定，配上主类才定。
# 「器」可以是碗是瓶，但仪器、电器、武器都是体；「枪」不管什么枪都是线。
# 判据是主类不是末字 —— 所以单列一张表，不塞进 TAIL。
# 「表」不收：体表、地表、工作表、生字表、目力表、附表 全在 tool 里，
# 一半是仪器一半是表格，主类分不开。「尾」不收：末尾、结尾、巷尾是方位。
# 「面」「叶」「版」「框」「壁」不收：上半叶是时间，上面是方位，山寨版是评价。
SUFFIX = {
    CUB: ('器仪计锅盒瓶杯壶钟弹炮舰靴糕饭鼠犬狗猪羊牛熊鹿岩矿床池囊轮',
          {'tool|用具', 'weapon|武器', 'furniture|家具', 'clothing|衣物',
           'part|部件', 'stone|土石', 'food|食品', 'beast|走兽', 'livestock|牲畜'}),
    LIN: ('枪尺笔腿肠发圈竹毛',
          {'tool|用具', 'weapon|武器', 'body|身', 'part|部件',
           'plant|植物', 'tree|树'}),
}
SUFFIX_JOIN = {}
for d, (cs, rs) in SUFFIX.items():
    for c in cs:
        SUFFIX_JOIN.setdefault(c, (d, rs))

# 末字对，但这个词不指物：词尾（语言学）、附笔（书信附言）、名笔（名家手笔）、
# 秃笔（自谦）、拉毛（工艺）、刀枪（泛指兵器）、朋友圈（社交）、
# 爆竹炮竹空竹（是体不是线）、对耳轮（耳廓结构）。
SUFFIX_SKIP = {'词尾', '煞尾', '附笔', '名笔', '秃笔', '拉毛', '刀枪',
               '朋友圈', '爆竹', '炮竹', '空竹', '对耳轮'}

def infer_suffix(w, roots):
    if len(w) < 2:
        return None                 # 单字是上位类，不推
    hit = SUFFIX_JOIN.get(w[-1])
    if not hit or w in SUFFIX_SKIP:
        return None
    d, rs = hit
    return d if (roots & rs) else None

entries = {}
for w, d in MANUAL.items():
    if w not in ZH:
        continue
    entries[w] = {'dim': d, 'src': 'manual'}

# 规则推：只补还没人工定的，且必须是具体实体名词
# 看主类，不看「def 里出现过什么」。
# 以前用 sem 数组，只要沾到一个具体义原就算 —— 于是「局」（主类是事件）、
# 「计」（主类是计算）都混进来了，分母虚高。
CONCRETE = {'artifact|人工物', 'tool|用具', 'implement|器具', 'furniture|家具',
            'clothing|衣物', 'fruit|水果', 'vegetable|蔬菜', 'food|食品',
            'AnimalHuman|动物', 'animal|兽', 'beast|走兽', 'livestock|牲畜',
            'bird|鸟', 'fish|鱼', 'insect|昆虫', 'plant|植物', 'tree|树',
            'FlowerGrass|花草', 'body|身', 'part|部件', 'material|材料',
            'metal|金属', 'stone|土石', 'chemical|化学物', 'liquid|液',
            'gas|气', 'building|建筑物', 'LandVehicle|车', 'water|水域',
            'CloudMist|云雾', 'textile|纺织品', 'weapon|武器', 'vehicle|交通工具'}
# 主类口径：从 core/senses.json 取 root，一个词只要有一个名词义项的主类
# 是具体物就算。不看「def 里出现过什么」—— 那样「局」「计」都会混进来。
SENSES = json.load(open(os.path.join(DIR, 'core/senses.json')))['entries']
ROOTS = {}
for _id, _e in SENSES.items():
    if _e.get('pos') != 'noun' or not _e.get('zh'):
        continue
    ROOTS.setdefault(_e['zh'], set()).add(_e.get('root'))

import re
_CN = re.compile(r'^[\u4e00-\u9fa5]+$')
_BADHEAD = '一二两三四五六七八九十百千万半'

def clean(w):
    if not _CN.match(w):
        return False          # 数字、字母、标点、混合词条
    if len(w) < 1 or len(w) > 6:
        return False
    if w[0] in _BADHEAD:
        return False          # 「一口气」「一头」「一举」这类量词短语
    return True

rule_n = 0
suffix_n = 0
for w, roots in ROOTS.items():
    if w in entries:
        continue
    if not clean(w):
        continue
    if not (roots & CONCRETE):
        continue
    d = infer(w)
    src = 'rule_tail'
    if not d:
        d = infer_suffix(w, roots)
        src = 'rule_suffix'
    if d:
        entries[w] = {'dim': d, 'src': src}
        if src == 'rule_tail':
            rule_n += 1
        else:
            suffix_n += 1

out = {
    'meta': {
        'block': 'lexicon/dim_ext',
        'kind': 'concept_dimension',
        'note': '概念层典型维度（共同特性）。个体层维度来自量词，两层不一致即状态改变。取值限 DimensionalityValue|维值 下位。',
        'count': len(entries),
        'manual': len(MANUAL),
        'rule_tail': rule_n,
        'rule_suffix': suffix_n,
        'built': '2026-11-08',
    },
    'entries': entries,
}
p = os.path.join(DIR, 'lexicon/dim_ext.json')
json.dump(out, open(p, 'w'), ensure_ascii=False, indent=0)
print('写出 %s' % p)
print('  共 %d 条：人工 %d + 末字 %d + 词缀 %d' % (len(entries), len(MANUAL), rule_n, suffix_n))

# 覆盖率：分母是「该有维度的词」—— 主类是具体物、词形干净
den = [w for w, r in ROOTS.items() if clean(w) and (r & CONCRETE)]
# 语境维度的词也有维度，只是维度不是常量 —— 分母分子都算上
try:
    _ctx = json.load(open(os.path.join(DIR, 'lexicon/dim_ctx.json')))['entries']
except Exception:
    _ctx = {}
hit = [w for w in den if w in entries or w in _ctx]
print('  覆盖率 %d / %d = %.1f%%' % (len(hit), len(den), len(hit) * 100.0 / max(1, len(den))))
import collections
c = collections.Counter()
for v in entries.values():
    d = v['dim']
    for x in (d if isinstance(d, list) else [d]):
        c[x] += 1
for k, n in c.most_common(): print('  %-12s %d' % (k, n))
