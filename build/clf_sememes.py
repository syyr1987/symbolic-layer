#!/usr/bin/env python3
"""量词义原：个体状态的路由。

为什么量词要单独建
------------------
HowNet 的量词义原只有 `NounUnit|名量 + 实体类`：
    辆 → LandVehicle|车 + 名量
    台 → implement|器具 + 名量
这是「量什么类」，不是「个体处于什么状态」。

而「一辆车撞成一坨车」证明量词标的是状态：
    辆 → 完整车体
    坨 → 变形后的一团
名词没变、概念没变，变的只是这个个体此刻的状态。

所以量词义原 = 维度 + 状态来源 + 类约束，它把概念落成个体。

字段
----
dim    维度，取 DimensionalityValue|维值 的下位；null 表示不标维度（完整个体）
state  状态来源
         whole     天然完整，无加工
         split     从整体分裂出来的部件
         deform    同一身份，形状被改变
         aggregate 多个个体聚在一起
         contain   装在容器里计量
         wrap      被包裹
class  所量实体的类约束（从 HowNet 原义原里取，去掉名量标记）

状态全部用 HowNet 现有义原锚定，不新造词：
    split     → part|部件  + cut|切削
    deform    → AlterForm|变形状
    aggregate → assemble|聚集 / ComeTogether|集聚
    contain   → put|放置 + tool|用具
    wrap      → wrap|包扎
"""
import json, os

DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ZH = json.load(open(os.path.join(DIR, 'lexicon/senses_zh.json')))['entries']

# 自动收量词要读 core/senses.json —— 只有这份带完整 pos
SENSES = json.load(open(os.path.join(DIR, 'core/senses.json')))
SE = SENSES['entries']
ZI = SENSES['zh_index']

# HowNet 标了 classifier 但不该当量词的
AUTO_SKIP = {
    # 符号
    'Ω', '℃', '℉',
    # 繁体/异体，简体已有对应
    '塊', '圓', '噴',
    # 生僻古单位、异体字，现代汉语不用
    '呎', '哩', '坪', '埃', '庾', '畹', '疋',
    '缗', '铢', '锊', '锱', '锾', '镒', '阕', '榀', '犋', '畈',
    '茌', '荮', '蔸', '罗',
}

# 人工定 dim / state，class 从 HowNet 自动取
SPEC = {
    # —— 线状 ——
    '棵': ('linear|线',  'whole',     '量植物整株：一棵树、一棵草'),
    '根': ('linear|线',  'whole',     '量细长个体，长短不限：黄瓜、线、管子'),
    '条': ('linear|线',  'whole',     '量细长的条状物：毛巾、马路、消息'),
    '支': ('linear|线',  'whole',     '量细长且偏细小的手持物：笔、烟、枪、花'),
    '丝': ('linear|线',  'whole',     '量极细的一缕：一丝风、一丝希望'),
    '缕': ('linear|线',  'whole',     '量细而分散的：一缕烟、一缕头发'),
    '股': ('linear|线',  'whole',     '量成束的气流/力量：一股烟、一股劲'),
    # —— 面状 ——
    '片': ('planar|面',  'split',     '从整体切出的薄片：一片黄瓜、一片药'),
    '张': ('planar|面',  'whole',     '量薄而平的整体：一张纸、一张桌子'),
    '面': ('planar|面',  'whole',     '量平的表面：一面墙、一面镜子'),
    '幅': ('planar|面',  'whole',     '量布/画等平面制品：一幅画'),
    # —— 体状 ——
    '块': ('cubic|体',   'split',     '从整体切出的块：一块蛋糕、一块石头'),
    '段': ('linear|线',  'split',     '从长条上截下的一段：一段绳子、一段路'),
    '截': ('linear|线',  'split',     '截下来的一截：一截木头'),
    '节': ('linear|线',  'split',     '分段的一节：一节竹子、一节电池'),
    '团': ('cubic|体',   'aggregate', '聚成一团：一团面、一团火'),
    '坨': ('cubic|体',   'deform',    '挤压变形后的一团：一坨泥、一坨车'),
    '堆': ('cubic|体',   'aggregate', '散乱聚在一起：一堆沙子'),
    # —— 点状 ——
    '颗': ('dot|点',     'whole',     '量小而圆/颗粒状的独立个体：一颗星、一颗牙'),
    '粒': ('dot|点',     'split',     '量分离出的颗粒：一粒米、一粒药'),
    '滴': ('dot|点',     'whole',     '量液体落下的一小份：一滴水'),
    # —— 集合 ——
    '串': ('linear|线',  'aggregate', '连成一串：一串葡萄、一串钥匙'),
    '束': ('linear|线',  'aggregate', '扎成一束：一束花'),
    '捆': ('linear|线',  'aggregate', '捆在一起：一捆柴'),
    '把': (None,         'aggregate', '一手抓的量：一把米、一把盐'),
    '撮': ('dot|点',     'aggregate', '手指撮起的量：一撮盐'),
    '叠': ('layered|叠', 'aggregate', '叠在一起：一叠纸'),
    '摞': ('layered|叠', 'aggregate', '摞起来：一摞碗'),
    # —— 容器承载 ——
    '杯': ('cubic|体',   'contain',   '一杯水'),
    '瓶': ('cubic|体',   'contain',   '一瓶酒'),
    '盒': ('cubic|体',   'contain',   '一盒火柴'),
    '盘': ('cubic|体',   'contain',   '一盘菜'),
    '碗': ('cubic|体',   'contain',   '一碗饭'),
    '箱': ('cubic|体',   'contain',   '一箱书'),
    '包': ('cubic|体',   'wrap',      '一包烟'),
    # —— 专一量词：只量一类，义原未命中即错配 ——
    '辆': (None,         'whole',     '量车：一辆车'),
    '匹': (None,         'whole',     '量马/布：一匹马、一匹布'),
    '艘': ('cubic|体',   'whole',     '量船：一艘船'),
    '本': ('planar|面',  'whole',     '量书刊：一本书'),
    '座': (None,         'whole',     '量山/建筑/雕像：一座山、一座桥'),
    '顶': (None,         'whole',     '量有顶的物件：一顶帽子、一顶帐篷'),
    '幢': ('cubic|体',   'whole',     '量房屋：一幢楼'),
    '尊': (None,         'whole',     '量佛像/炮：一尊佛、一尊炮'),
    '封': ('planar|面',  'whole',     '量信件：一封信'),
    '剂': ('dot|点',     'whole',     '量配好的药：一剂药'),
    '服': ('dot|点',     'whole',     '量中药：一服药'),
    '副': (None,         'whole',     '量成套/成对：一副眼镜、一副手套'),
    '件': (None,         'whole',     '量上衣外套：一件衣服'),
    '枚': (None,         'whole',     '量小而独立的个体：一枚邮票、一枚硬币'),
    '朵': ('dot|点',     'whole',     '量花/云：一朵花、一朵云'),
    '瓣': ('planar|面',  'split',     '量分开的片：一瓣蒜、一瓣橘子'),
    '尾': ('linear|线',  'whole',     '量鱼：一尾鱼'),
    '首': ('dot|点',     'whole',     '量歌曲/诗：一首歌'),
    '篇': ('planar|面',  'whole',     '量文章：一篇文章'),
    '章': ('planar|面',  'whole',     '量书的一节：一章'),
    '墩': ('cubic|体',   'whole',     '量厚实的块：一墩石头'),
    '打': ('dot|点',     'aggregate', '十二个一组：一打鸡蛋'),
    '令': ('planar|面',  'aggregate', '五百张纸：一令纸'),
    '刀': ('planar|面',  'aggregate', '一百张纸：一刀纸'),
    # —— 完整个体（不标维度）——
    '个': (None,         'whole',     '最泛的完整个体'),
    '只': (None,         'whole',     '量动物/成对物之一：一只鸟、一只鞋'),
    '头': (None,         'whole',     '量大型牲畜：一头牛'),
    # —— 补的：HowNet 没收或收漏的常用量词 ——
    # 复合度量单位。自动收只收单字（HowNet 标了名量的单字），
    # 「公里」「公斤」是两个字，得点名进来 —— 不点名就「句子里没有数量短语」。
    '公里': (None, 'whole', '量路程：三公里'),
    '公斤': (None, 'whole', '量重量：五公斤'),
    '厘米': (None, 'whole', '量长度：十厘米'),
    '毫米': (None, 'whole', '量长度：五毫米'),
    '扇': ('planar|面',  'whole',     '量门/窗/屏：一扇门、一扇窗'),
    '筐': (None,         'contain',   '筐装的量：一筐苹果'),
    '罐': (None,         'contain',   '罐装的量：一罐酱、一罐茶'),
    '桶': (None,         'contain',   '桶装的量：一桶水、一桶油'),
    # 身体部位当容器。跟杯碗瓶是一回事 —— 都是「装在里面」，
    # 只是这个容器长在人身上，不能单独拿出来指。
    '口': (None,         'contain',   '嘴里的量：一口空气、一口水；也量井锅：一口井'),
    '捧': (None,         'contain',   '双手合起来的量：一捧水、一捧米'),
    '肚子': (None,       'contain',   '肚子装的量：一肚子气、一肚子坏水'),
    # 力束缚的那批：液体摊开，靠表面张力和重力定住形状。
    # 跟「一滴」是一路的，只是形状不同 —— 不是容器。
    '摊': ('planar|面',  'split',     '摊开的一片：一摊水、一摊泥'),
    '滩': ('planar|面',  'split',     '摊开的面积：一滩水'),
    '汪': ('planar|面',  'whole',     '一小片积水：一汪水、一汪泪'),
    '泓': ('planar|面',  'whole',     '清水一片：一泓清泉'),
    '笔': (None,         'aggregate', '量款项：一笔钱、一笔账'),
    '沓': ('layered|叠', 'aggregate', '叠起来：一沓纸、一沓钱'),
    '管': ('linear|线',  'whole',     '量细长管状：一管笔、一管牙膏'),
    '层': (None,         'whole',     '量楼层/层次：一层楼、一层意思'),
    '院': (None,         'whole',     '量院落/医院：一院人、一院房子'),
    '处': (None,         'whole',     '量地点/伤痕：一处风景、一处伤口'),
    '号': (None,         'whole',     '量人/门牌/文件：一号人、一号文件'),
    '样': (None,         'whole',     '量种类：一样东西'),
    '类': (None,         'whole',     '量种类：一类问题'),
    '格': (None,         'whole',     '量格子：一格柜子'),
    '孔': (None,         'whole',     '量洞/桥洞：一孔窑洞、一孔桥'),
    '峰': (None,         'whole',     '量骆驼：一峰骆驼'),
    '挂': ('linear|线',  'aggregate', '成串挂着：一挂鞭炮、一挂葡萄'),
    '铺': (None,         'whole',     '量床：一铺床'),
    '事': (None,         'whole',     '量事情：一事无成'),
    '状': (None,         'whole',     '量案件：一状官司'),
    '案': (None,         'whole',     '量案件：一案'),
    '例': (None,         'whole',     '量事例/病例：一例病例'),
    '档': (None,         'whole',     '量节目/档案：一档节目'),
    '重': (None,         'whole',     '量重叠的层：一重山、两重门'),
    '进': (None,         'whole',     '量院落层次：一进院子'),
    '户': (None,         'whole',     '量人家：一户人家'),
    '穗': ('linear|线',  'whole',     '量穗状果实：一穗玉米、一穗麦子'),
    '抓': (None,         'aggregate', '一手抓的量：一抓花生'),
    '台': (None,         'whole',     '量成台的器具：一台机器'),
}

STATE_ANCHOR = {
    'whole':     [],
    'split':     ['part|部件', 'cut|切削'],
    'deform':    ['AlterForm|变形状'],
    'aggregate': ['assemble|聚集'],
    'contain':   ['put|放置', 'tool|用具'],
    'wrap':      ['wrap|包扎'],
}

# ─────────────────────────────────────────────────────────────
# 多义量词：同一个字，标的状态不一样
#
# HowNet 完全不区分这个 —— 它的 classifier 义项全是 NounUnit|名量 的重复，
# 只是 host 换个类，状态一个都没说。所以多义只能自己定。
#
# 选义顺序：动词义原 → 名词义原类 → 名词概念维度 → 第一个（默认）
# ─────────────────────────────────────────────────────────────
MULTI = {
    # 「墩」原来是 inanimate|无生物，跟「块」一样太宽 —— 收窄「块」之后
    # 它就顶上来，于是「一墩传感器」。只留真正的厚实石块。
    '墩': [
        ('cubic|体', 'whole', '量厚实的石块：一墩石头', ['stone|土石'], None),
    ],
    # HowNet 对「家」「眼」没给义原，自动收进来时 class 是空的，
    # 于是「一家商店」「一眼清泉」都判不出。按实际用法定。
    '家': [
        (None, 'whole', '量经营单位：一家商店、一家公司', ['InstitutePlace|场所'], None),
    ],
    '眼': [
        (None, 'whole', '量井和泉：一眼井、一眼清泉', ['waters|水域', 'facilities|设施'], None),
    ],
    # 「张」量面也量体。原来只标 planar|面，于是「一张行军床」判成非常规，
    # 搭配表记的「张」被自检拦下，一路掉到义原，出「一铺行军床」「一块藤床」。
    '张': [
        ('planar|面', 'whole', '量薄而平的整体：一张纸、一张票', ['wrap|包扎', 'write|写', 'material|材料'], None),
        ('cubic|体', 'whole', '量床和桌子：一张床、一张桌子 —— 这些是体，不是面', ['furniture|家具'], None),
    ],
    '块': [
        ('cubic|体', 'whole', '天然块状物：石头、砖、冰', ['stone|土石', 'material|材料', 'metal|金属'], None),
        # 木料是长条（木头概念层是线），「一块木头」是从原木上切下来的一截，
        # 形态已经变成体 —— 所以 wood|木 归 split，不归 whole。
        # 归 whole 的话，选义时先命中 whole，check 再拿「块要体、木头是线」判非常规。
        ('cubic|体', 'split', '切出的块：蛋糕、豆腐、木头', ['food|食品', 'material|材料', 'wood|木'], ['cut|切削', 'separate|分离']),
        # 钱。「一块钱」「五块」—— 这个「块」跟石头的「块」同形，
        # 量的却是面额。不单列一义，class 只有石头材料金属，
        # 「一块钱」永远对不上。
        (None, 'whole', '量钱：一块钱、五块钱', ['money|货币'], None),
    ],
    '把': [
        (None, 'whole', '带柄器具：伞、刀、椅子', ['tool|用具', 'implement|器具', 'weapon|武器'], None),
        (None, 'aggregate', '一手抓的量：米、盐、土', ['food|食品', 'material|材料', 'physical|物质'], None),
    ],
    '团': [
        ('cubic|体', 'aggregate', '聚成一团：面粉、泥、毛线', ['material|材料', 'food|食品'], ['assemble|聚集']),
        ('cubic|体', 'deform', '揉成一团：纸、衣服', ['material|材料', 'artifact|人工物'], ['AlterForm|变形状']),
    ],
    '股': [
        ('linear|线', 'whole', '成束的气流/力量：烟、风、劲', ['gas|气', 'Strength|力量'], None),
        (None, 'aggregate', '成群的人：一股敌人', ['human|人', 'army|军队'], None),
    ],
    # 「头」有两个来源：量大型牲畜（一头牛），和量球茎（一头蒜）。
    # 后者跟牲畜毫无关系，只是形状像头，不能合成一个义项。
    '头': [
        # 「头」的现实依据是头部凸显，不是物种分类 ——《说文》「头，首也」，
        # 引申为「有头之物」，取的是最显眼那个部件（部分代整体的转喻）。
        # 所以豪猪（啮齿目）、犀牛（犀科）、海牛（海牛目）都能用「头」量，
        # 它们不是猪属牛属，只是头大。马也有头，可用「头」不地道 ——
        # 那不是义原的事，是「匹」这个专属量词占位了，交给搭配表判。
        (None, 'whole', '量头部凸显的兽：一头牛、一头犀牛', ['headProminent|头部凸显'], None),
        (None, 'whole', '量球茎：一头蒜', ['vegetable|蔬菜', 'plant|植物', 'crop|庄稼'], None),
    ],
}


# 量词理据：这个词为什么量这一类。
# 不是「搭配表记着」，是语源 + 认知机制。判断要能讲出理由，不然不算理解。
MOTIV = {
    '头': '《说文》「头，首也」，引申为「有头之物」的量词。取头部这个最显眼的部件代整体'
          '（转喻），所以量的是头显的兽——牛、猪、羊、象、犀牛；狗、猫、鸡头不显就不用。'
          '英语 count cattle by the head 是同一机制。再引申到形状近头的：三头蒜',
    '匹': '甲骨文本义是「辔」（马缰），字形取自车衡、辀、靷与辔的组合，本无马形。'
          '商代一车二马，两马必须步伐相当才拉得稳，所以「匹」有「相当、相配」义；'
          '商末周初车制改一车四马，集合量词「丙（两）」不够用，个体量词「匹」才兴起。'
          '所以理据是驾车马的两两相配，不是马这个物种。量布帛是汉初后起，取两头卷起两两相对',
    '只': '甲骨文「隻」是手捕鸟，《说文》「鸟一枚也，从又持隹」，本义就是一只鸟。'
          '南北朝起作量词，先量鸟类和单个器物，后来泛化到小动物。'
          '所以它量的是「单个小东西」，不是按物种分',
    '张': '《说文》「施弓也」，本义是开弓。拉弓时弓背弓弦围出的「面」随动作胀缩，'
          '视觉上最显，于是「张」从动词变成量弓的量词，再按家族相似性扩到可张可合的平面物',
    '片': '《说文》「判木也，从半木」，本义是把木头破成两半。由破木的动作转到破开的木片，'
          '再引申为平而薄的东西',
    '条': '《说文》「小枝也」，本义是树木细长的枝条，引申为细长之物',
    '根': '本义是树根。根从地里扎下去，是细长且有源头的那一截，'
          '所以量有本体、细长、能追到出处的东西：一根绳子、一根香蕉',
    '峰': '本义是山顶。骆驼背上的驼峰跟山峰同形，所以「峰」专量骆驼',
    '块': '本义是土块。《说文》「块，墣也」。天然成团、有厚度、能拿起来的，'
          '所以石头、蛋糕、豆腐都算；木头本来是长的，从原木上截下一段才成块',
    '号': '本义是号令、名号。数人头时报号，所以「号」量人，且只用于约数：'
          '一百来号人。「一号人」不成话，因为它不是个体量词',
    '次': '本义是「不前不精」，引申为次序。按次序数动作，就是动作的次数',
}

CLF_MARK = {'NounUnit|名量', 'ActUnit|动量', 'ActUnitValue|动量值'}

def classes_of(w):
    """从 HowNet 义原里取类约束：去掉名量标记，保留实体类。"""
    v = ZH.get(w) or []
    out = []
    seen = set()
    for s in v:
        if not any(m in s['sem'] for m in CLF_MARK):
            continue
        for x in s['sem']:
            if x in CLF_MARK or x in seen:
                continue
            # 泛类不收
            if x in {'entity|实体', 'physical|物质', 'thing|事物', 'fact|事情'}:
                continue
            seen.add(x)
            out.append(x)
    return out

entries = {}
# 手工修 class：HowNet 的 host 类有时太宽（「辆」收成 None），
# 这里点名改掉。只改确实量错的，不动其余。
CLASS_FIX = {
    '辆': ['LandVehicle|车', 'vehicle|交通工具'],
    '件': ['clothing|衣物'],
    # 「只」从 HowNet 收来的是 animal/inanimate/part/physiology/AnimalHuman 五个，
    # 宽到能配黄瓜。收窄到动物，器物那一路交给搭配表兜。
    # 再收一层：animal|兽 和 AnimalHuman|动物 是所有动物的共同祖先，
    # 留着它们等于没约束 —— 「一只牛」「一只马」都命中。改成按类：
    # 家禽、犬、猫、羊、禽、虫。「牛」走 bovine、「马」走 equine，都不在这里。
    '只': ['poultry|家禽', 'canine|犬属', 'feline|猫属', 'ovine|羊属', 'bird|禽', 'insect|虫'],
    # 「片」是万能的分割量词，从纸到黄瓜到药片都能用。
    # HowNet 只收到 inanimate|无生物，黄瓜（physical 下另一支）就配不上。
    # 这类量词本来就不挑类，置空当泛量词，让它走兜底。
    '片': [],
    # 「匹」收来是 livestock|牲畜 + material|材料，后者让它能配盐、布、纸。
    # 实际「一匹布」是布，「一匹盐」不成话。收窄到马属和布 ——
    # livestock|牲畜 是牛马猪羊的共同上类，留着它「一匹牛」也成立。
    '匹': ['equine|马属', 'cloth|布'],
    # 「尊」HowNet 只收到 military|军 + weapon|武器，漏了佛像这一路。
    # 「一尊佛」「一尊佛像」是主用法，炮反而是引申。
    '尊': ['religion|宗教', 'Buddhism|佛教', 'image|图像', 'weapon|武器', 'military|军'],
    # 「头」量牛猪羊。原来是 livestock|牲畜 + beast|走兽 + animal|兽，
    # 全是上位类，「一头马」也命中。收到物种级：牛属、猪属、羊属。
    '头': ['headProminent|头部凸显'],
    # 度量衡量词：量的是物理量，不是个体形态。class 挂到 Quantity 下的单位，
    # check 见到这一类直接放行 —— 任何实体都称得斤两，不需要它有 Weight 义原。
    '斤': ['Weight|重量'], '克': ['Weight|重量'], '吨': ['Weight|重量'],
    '公斤': ['Weight|重量'],
    '米': ['Length|长度'], '公里': ['Length|长度'],
    '厘米': ['Length|长度'], '毫米': ['Length|长度'],
    '升': ['Volume|容积'],
    '元': ['money|货币'], '角': ['money|货币'],
    # 动量词：量的是动作次数，本来就不带名词宾语。
    '次': ['ActUnit|动量'], '回': ['ActUnit|动量'], '趟': ['ActUnit|动量'],
    '遍': ['ActUnit|动量'], '顿': ['ActUnit|动量'], '场': ['ActUnit|动量'],
    # 「号」量人：一百来号人。它只用于约数 ——「一号人」不成话，
    # 「一百来号人」成立。所以不能跟「个」比地道（人确实常说「一个人」），
    # 标 approx 跳过专属占位判断。
    '号': ['human|人'],
    # 「顶」量有顶的物件：帽子是衣物，帐篷是设施，轿子是器具。
    '顶': ['clothing|衣物', 'facilities|设施', 'tool|用具'],
    # 「朵」量花/云/蘑菇。HowNet 收了云雾和花草，漏了菌类。
    '朵': ['CloudMist|云雾', 'FlowerGrass|花草', 'AlgaeFungi|低植', 'plant|植物'],
    # 「枚」量小件：邮票、硬币、勋章。HowNet 只收用具/发射/武器。
    '枚': ['tool|用具', 'coupon|票证', 'shoot|发射', 'weapon|武器'],
    # 「瓣」量分开的片：蒜、橘子、柚子。HowNet 只收 inanimate，
    # 而水果走 plant→animate 那条线，落不到 inanimate 上。
    # 「瓣」只用于蒜、橘子这种能掰开的果实。
    # 留着 inanimate|无生物 会让「一瓣衣服」「一瓣纸」成立 —— 衣服撕了也叫片，不叫瓣。
    '瓣': ['fruit|水果', 'vegetable|蔬菜', 'plant|植物'],
    # 「滴」量液体。HowNet 只给了 liquid|液，漏了「液态」和「体液」——
    # 油、汤在 HowNet 里是 StateLiquid，血、奶是 BodyFluid，都不是 liquid。
    # 不补的话「一滴油」会退回泛量词，出成「一头油」。
    '滴': ['liquid|液', 'StateLiquid|液态', 'BodyFluid|体液'],
    # 「股」量气流，HowNet 只给了 gas|气，漏了「气态」。
    # 氧气在 HowNet 里是 chemical|化学物 + 修饰「气态」，不补就配不上。
    '股': ['gas|气', 'StateGas|气态', 'Strength|力量'],
    # 「座」量桥、楼、山、雕像。HowNet 有建筑物和陆地，漏了桥梁和设施。
    '座': ['bridge|桥梁', 'building|建筑物', 'facilities|设施',
           'land|陆地', 'protruding|凸', 'image|图像'],
    # 补的量词大多 HowNet 收不到，手工给 class
    '扇': ['building|建筑物', 'facilities|设施', 'tool|用具', 'furniture|家具'],
    '筐': ['tool|用具', 'container|容器', 'fruit|水果', 'vegetable|蔬菜'],
    '管': ['tool|用具', 'write|写', 'medicine|药物'],
    '峰': ['camel|骆驼'],
    '铺': ['furniture|家具', 'tool|用具'],
    '穗': ['crop|庄稼', 'plant|植物'],
    '挂': ['tool|用具', 'fruit|水果', 'explosive|爆炸物'],
    '层': [],
    '院': [],
    '处': [],
    '样': [],
    '类': [],
    '格': [],
    '孔': [],
    '事': [],
    '状': [],
    '案': [],
    '例': [],
    '档': [],
    '重': [],
    '进': [],
    '户': [],
    '抓': [],
}

# 约数量词：只用于约数（一百来号人），不跟个体量词比地道。
APPROX_CLF = {'号'}

for w, (dim, state, note) in SPEC.items():
    if w not in ZH:
        print('!! 缺词:', w)
        continue
    entries[w] = {
        'dim': dim,
        'state': state,
        'anchor': STATE_ANCHOR[state],
        'class': CLASS_FIX.get(w, classes_of(w)),
        'approx': w in APPROX_CLF,
        'motivation': MOTIV.get(w),
        'note': note,
    }

# 多义量词：顶层保留第一个义项（兼容旧代码），另加 senses 数组
for w, senses in MULTI.items():
    if w not in ZH:
        print('!! 多义缺词:', w)
        continue
    ss = []
    for dim, state, note, cls, verbs in senses:
        item = {
            'dim': dim,
            'state': state,
            'anchor': STATE_ANCHOR[state],
            'class': cls,
            'note': note,
        }
        if verbs:
            item['verb'] = verbs
        ss.append(item)
    base = entries.get(w, {})
    entries[w] = {
        'dim': ss[0]['dim'],
        'state': ss[0]['state'],
        'anchor': ss[0]['anchor'],
        'class': ss[0]['class'],
        'approx': w in APPROX_CLF,
        'motivation': MOTIV.get(w),
        'note': '多义，见 senses',
        'senses': ss,
    }

# ── 自动收：HowNet 标了名量的单字，全部落盘 ──
# 之前只在 qty.js 运行时收，表里看不到全集，也没法剔掉明显不是量词的。
# 落盘后：表里的就是认过的；dim 不标、state 默认 whole、class 留空 —— 泛量词。
# 注意「不标维度」不等于「没约束」，只是这类量词不靠形状区分（个、只、份）。
auto_n = 0
for w, ids in ZI.items():
    if len(w) != 1 or w.isdigit() or w in entries or w in AUTO_SKIP:
        continue
    lst = ids if isinstance(ids, list) else [ids]
    if any(SE.get(i, {}).get('pos') == 'classifier' for i in lst):
        entries[w] = {
            'dim': None,
            'state': 'whole',
            'anchor': STATE_ANCHOR['whole'],
            # 自动收的量词如果 CLASS_FIX 里点了名，就用点名的约束
            'class': CLASS_FIX.get(w, []),
                'note': '自动收：HowNet 标了名量，未定维度和类',
            'auto': True,
        }
        auto_n += 1

out = {
    'meta': {
        'block': 'core/clf_sememes',
        'kind': 'classifier_to_entity_state',
        'note': '量词 = 个体状态的路由。dim 取 DimensionalityValue|维值 下位；state 用 HowNet 现有义原锚定，不新造。',
        'count': len(entries),
        'dim_values': sorted({v['dim'] for v in entries.values() if v['dim']}),
        'state_values': sorted({v['state'] for v in entries.values()}),
        'multi': sorted(MULTI.keys()),
        'auto': auto_n,
    },
    'entries': entries,
}
p = os.path.join(DIR, 'core/clf_sememes.json')
json.dump(out, open(p, 'w'), ensure_ascii=False, indent=1)
print('写出 %s  %d 个量词（手工 %d + 自动 %d）' % (p, len(entries), len(entries) - auto_n, auto_n))
for w, e in list(entries.items())[:12]:
    print('  %-3s dim=%-12s state=%-9s class=%s' % (w, e['dim'], e['state'], ','.join(e['class']) or '-'))
