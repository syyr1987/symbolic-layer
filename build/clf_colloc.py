"""从量词说明里抽「量词—名词」搭配，生成初版搭配表。

为什么要有这张表：
    义原推得出大类，推不出细微差别。「根」和「缕」都只命中 inanimate|无生物，
    义原层面分不开——「缕」只用于细丝状，「根」用于成条的实物。这是搭配习惯。
    所以这类信息不硬推，如实记下来。

关键：搭配要按状态分开记。
    「一截木头」和「一根木头」都对，区别不在名词，在木头此刻是什么状态。
    所以 whole 的记 default，其余按 state 分桶。不能混成一条。

初版来源：core/clf_sememes.json 每个量词的 note 里本来就带例子
    「量车：一辆车」「量马/布：一匹马、一匹布」
"""

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'core' / 'clf_sememes.json'
OUT = ROOT / 'lexicon' / 'clf_colloc.json'

data = json.loads(SRC.read_text(encoding='utf-8'))
entries = data['entries']

colloc = {}


def add(noun, clf, state):
    e = colloc.setdefault(noun, {'default': None, 'byState': {}})
    if state == 'whole':
        if not e['default']:
            e['default'] = clf
    else:
        e['byState'].setdefault(state, [])
        if clf not in e['byState'][state]:
            e['byState'][state].append(clf)


for clf, c in entries.items():
    # 多义量词每个义项各管一格，分别记
    for s in (c.get('senses') or [c]):
        state = s.get('state') or 'whole'
        note = s.get('note') or ''
        for m in re.finditer('一' + re.escape(clf) + r'([\u4e00-\u9fa5]{1,3})', note):
            noun = re.sub(r'[的了着过和与及或、，。：]$', '', m.group(1))
            if not noun or noun in ('个', '些', '点'):
                continue
            add(noun, clf, state)

# ─────────────────────────────────────────────────────────────
# 人工校正 + 扩充
#
# 抽取只认「note 里写了例子」的，所以：
#   ① 抽错的要改（石头被「墩」抢了默认，实际是「块」）
#   ② 没写例子的高频名词要补
# 这里只记确实这么说的，不硬推。
# ─────────────────────────────────────────────────────────────
MEND = {
    # —— 抽错的 ——
    '石头': {'default': '块'},
    '木头': {'default': '根', 'split': ['段', '截']},
    '纸': {'default': '张', 'split': ['片'], 'aggregate': ['叠', '摞']},
    '黄瓜': {'default': '根', 'split': ['片', '段']},
    '水': {'default': None, 'contain': ['杯', '瓶', '碗']},
    '绳子': {'default': '根', 'split': ['段', '截']},
    '竹子': {'default': '根', 'split': ['节', '段']},
    '米': {'default': '粒', 'split': ['粒'], 'aggregate': ['堆', '把']},
    '药': {'default': '片', 'split': ['片', '粒'], 'contain': ['瓶', '盒']},
    # 「板」的义原里有 building|建筑物，于是「扇」会赢 —— 一扇门对，一扇板不对
    '板': {'default': '块', 'split': ['块', '片']},
    # 同为塑性，整份说法不同：泥、酱、面糊是半流体，揉成一坨；
    # 黄油、橡皮泥是软固体，成型后自己保持形状，说切出来的一块。
    '黄油': {'default': '块', 'split': ['块', '片']},
    '橡皮泥': {'default': '块', 'split': ['块']},
    # 膏体装进容器说容器 —— 整份是「一杯酸奶」，不是「一坨酸奶」。
    # 分割还是膏体自己的事（摊开），所以只写 default 不写 split。
    '酸奶': {'default': '杯', 'contain': ['杯', '盒']},
    '奶油': {'default': '块', 'contain': ['盒']},
    '猪油': {'default': '块', 'contain': ['罐']},
    '木板': {'default': '块', 'split': ['块', '片']},
    '黑板': {'default': '块'},
    '路': {'default': '条', 'split': ['段']},

    # —— 补的：动物 ——
    '人': {'default': '个', 'aggregate': ['群', '帮']},
    '敌人': {'default': '个', 'aggregate': ['股', '群']},
    '狗': {'default': '条', 'aggregate': ['群']},
    '猫': {'default': '只'},
    '鸡': {'default': '只', 'aggregate': ['群']},
    '猪': {'default': '头'},
    '羊': {'default': '只', 'aggregate': ['群']},
    '老虎': {'default': '只'},
    '蝴蝶': {'default': '只'},
    '蚂蚁': {'default': '只', 'aggregate': ['群']},
    '大象': {'default': '头'},

    # —— 补的：植物 ——
    '叶子': {'default': '片'},
    '苹果': {'default': '个', 'split': ['块', '瓣']},
    '香蕉': {'default': '根', 'split': ['段']},
    '西瓜': {'default': '个', 'split': ['块', '瓣']},
    '梨': {'default': '个', 'split': ['块']},
    '桃子': {'default': '个', 'split': ['块', '瓣']},
    '白菜': {'default': '棵', 'split': ['片']},
    '萝卜': {'default': '根', 'split': ['段', '块']},
    '葱': {'default': '根', 'split': ['段']},
    '蘑菇': {'default': '朵', 'split': ['片']},

    # —— 补的：器物 ——
    '椅子': {'default': '把'},
    '沙发': {'default': '张'},
    '床': {'default': '张'},
    '柜子': {'default': '个'},
    '门': {'default': '扇'},
    '窗': {'default': '扇'},
    '灯': {'default': '盏'},
    '镜子': {'default': '面'},
    '伞': {'default': '把'},
    '刀': {'default': '把'},
    '剑': {'default': '把'},
    '枪': {'default': '支'},
    '钥匙': {'default': '把', 'aggregate': ['串']},
    '锁': {'default': '把'},
    '扇子': {'default': '把'},
    '梳子': {'default': '把'},
    '剪子': {'default': '把'},
    '椅子腿': {'default': '条'},

    # —— 补的：交通 ——
    '飞机': {'default': '架'},
    '自行车': {'default': '辆'},
    '火车': {'default': '列'},
    '马车': {'default': '辆'},

    # —— 补的：文具纸品 ——
    '笔': {'default': '支'},
    '铅笔': {'default': '支'},
    '粉笔': {'default': '支'},
    '本子': {'default': '本'},
    '照片': {'default': '张'},
    '报纸': {'default': '份'},
    '杂志': {'default': '本'},
    '字典': {'default': '本'},
    '诗': {'default': '首'},
    '电影': {'default': '部'},
    '戏': {'default': '出'},
    '布': {'default': '匹', 'split': ['块', '尺']},

    # —— 补的：衣着 ——
    '裤子': {'default': '条'},
    '袜子': {'default': '双'},
    '裙子': {'default': '条'},
    '围巾': {'default': '条'},
    '被子': {'default': '床'},
    '毛巾': {'default': '条'},

    # —— 补的：饮食 ——
    '饭': {'default': '顿', 'contain': ['碗']},
    # 切开的菜说「一片菜」，不是「一瓣菜」—— 瓣是掰开的果实，菜没这回事
    '菜': {'default': '个', 'split': ['片'], 'contain': ['盘', '碟']},
    '汤': {'default': '碗', 'contain': ['碗', '锅']},
    '茶': {'default': '杯', 'contain': ['杯', '壶']},
    '酒': {'default': '瓶', 'contain': ['瓶', '杯']},
    '面包': {'default': '个', 'split': ['片', '块']},
    '蛋糕': {'default': '个', 'split': ['块']},
    '豆腐': {'default': '块', 'split': ['块']},
    '糖': {'default': '块', 'split': ['粒', '块']},
    '盐': {'default': None, 'aggregate': ['撮', '把']},
    '面条': {'default': '碗', 'aggregate': ['把']},

    # —— 补的：材料 ——
    '砖': {'default': '块'},
    '土': {'default': None, 'aggregate': ['堆', '把']},
    '沙': {'default': None, 'aggregate': ['堆', '把']},
    '铁丝': {'default': '根', 'split': ['段']},
    '线': {'default': '根', 'split': ['段']},
    '钉子': {'default': '颗', 'contain': ['盒']},
    '电池': {'default': '节'},

    # —— 补的：其他 ——
    '火柴': {'default': '根', 'contain': ['盒']},
    '蜡烛': {'default': '根', 'split': ['段']},
    '香烟': {'default': '支', 'contain': ['盒']},
    '针': {'default': '根', 'contain': ['盒']},
    '云': {'default': '朵'},
    '星': {'default': '颗'},
    '太阳': {'default': '个'},
    '月亮': {'default': '个'},
    '雷': {'default': '声'},
    '雨': {'default': '场', 'split': ['滴']},
    '雪': {'default': '场', 'split': ['片']},
    '风': {'default': '阵', 'split': ['丝', '股']},
    '话': {'default': '句', 'aggregate': ['段']},
    '事': {'default': '件'},
    '问题': {'default': '个'},
    '办法': {'default': '个'},
    '机会': {'default': '次'},
    '意见': {'default': '条'},
    '规矩': {'default': '条'},
    '消息': {'default': '条'},
    '新闻': {'default': '条'},
    '命令': {'default': '道'},
    '题目': {'default': '道'},
    '门': {'default': '扇'},
    '井': {'default': '口'},
    '锅': {'default': '口'},
    '缸': {'default': '口'},
    '牙': {'default': '颗'},
    '眼睛': {'default': '双'},
    '手': {'default': '双'},
    '脚': {'default': '双'},
    '耳朵': {'default': '只'},
    '翅膀': {'default': '对'},
    '角': {'default': '对'},

    # ═══ A2 扩充：按语义类批量补 ═══
    # —— 动物 ——
    '马': {'default': '匹', 'aggregate': ['群']},
    '牛': {'default': '头', 'aggregate': ['群']},
    '羊': {'default': '只', 'aggregate': ['群']},
    '猪': {'default': '头', 'aggregate': ['群']},
    '狗': {'default': '条', 'aggregate': ['群']},
    '猫': {'default': '只'},
    '鸡': {'default': '只', 'aggregate': ['群']},
    '鸭': {'default': '只', 'aggregate': ['群']},
    '鹅': {'default': '只', 'aggregate': ['群']},
    '兔': {'default': '只'},
    '鼠': {'default': '只'},
    '老虎': {'default': '只'},
    '狮子': {'default': '头'},
    '大象': {'default': '头'},
    '熊': {'default': '头'},
    '狼': {'default': '只', 'aggregate': ['群']},
    '猴子': {'default': '只', 'aggregate': ['群']},
    '鹿': {'default': '只', 'aggregate': ['群']},
    '驴': {'default': '头'},
    '骆驼': {'default': '峰'},
    '蛇': {'default': '条'},
    '鱼': {'default': '条', 'aggregate': ['群']},
    '虾': {'default': '只'},
    '螃蟹': {'default': '只'},
    '乌龟': {'default': '只'},
    '鸟': {'default': '只', 'aggregate': ['群']},
    '麻雀': {'default': '只', 'aggregate': ['群']},
    '燕子': {'default': '只'},
    '老鹰': {'default': '只'},
    '鸽子': {'default': '只', 'aggregate': ['群']},
    '乌鸦': {'default': '只'},
    '喜鹊': {'default': '只'},
    '蝴蝶': {'default': '只'},
    '蜜蜂': {'default': '只', 'aggregate': ['群']},
    '蚂蚁': {'default': '只', 'aggregate': ['群']},
    '苍蝇': {'default': '只'},
    '蚊子': {'default': '只'},
    '蜘蛛': {'default': '只'},
    '蚕': {'default': '条'},
    '虫子': {'default': '条'},
    '蚯蚓': {'default': '条'},
    # —— 植物 ——
    '树': {'default': '棵', 'aggregate': ['片', '排']},
    '松树': {'default': '棵'},
    '柳树': {'default': '棵'},
    '杨树': {'default': '棵'},
    '草': {'default': '棵', 'split': ['根'], 'aggregate': ['片', '丛']},
    '玫瑰': {'default': '朵', 'split': ['枝']},
    '牡丹': {'default': '朵'},
    '菊花': {'default': '朵'},
    '梅花': {'default': '朵'},
    '兰花': {'default': '朵'},
    '竹子': {'default': '根', 'split': ['节', '段'], 'aggregate': ['片']},
    '笋': {'default': '根'},
    '麦子': {'default': '穗', 'aggregate': ['片']},
    '稻子': {'default': '穗', 'aggregate': ['片']},
    '玉米': {'default': '穗', 'split': ['粒']},
    '高粱': {'default': '穗'},
    '棉花': {'default': '朵', 'aggregate': ['团']},
    '菠菜': {'default': '棵', 'split': ['把']},
    '芹菜': {'default': '棵', 'split': ['根']},
    '韭菜': {'default': '把', 'split': ['根']},
    '胡萝卜': {'default': '根', 'split': ['段', '片']},
    '土豆': {'default': '个', 'split': ['块', '片']},
    '红薯': {'default': '个', 'split': ['块']},
    '茄子': {'default': '个', 'split': ['根', '块']},
    '辣椒': {'default': '个', 'split': ['根', '段']},
    '南瓜': {'default': '个', 'split': ['块']},
    '冬瓜': {'default': '个', 'split': ['块']},
    '丝瓜': {'default': '根', 'split': ['段']},
    '苦瓜': {'default': '根', 'split': ['段']},
    '西红柿': {'default': '个', 'split': ['块', '片']},
    '豆角': {'default': '根', 'split': ['段']},
    '葱': {'default': '根', 'split': ['段']},
    '蒜': {'default': '头', 'split': ['瓣']},
    '姜': {'default': '块', 'split': ['片']},
    '木耳': {'default': '朵'},
    # —— 水果 ——
    '苹果': {'default': '个', 'split': ['块', '瓣', '片']},
    '梨': {'default': '个', 'split': ['块', '瓣']},
    '桃': {'default': '个', 'split': ['块', '瓣']},
    '杏': {'default': '个', 'split': ['瓣']},
    '李子': {'default': '个'},
    '梅子': {'default': '个'},
    '樱桃': {'default': '颗', 'aggregate': ['串']},
    '葡萄': {'default': '颗', 'aggregate': ['串', '挂']},
    '香蕉': {'default': '根', 'split': ['段', '片'], 'aggregate': ['串', '把']},
    '橘子': {'default': '个', 'split': ['瓣']},
    '橙子': {'default': '个', 'split': ['瓣', '块']},
    '柚子': {'default': '个', 'split': ['瓣']},
    '柠檬': {'default': '个', 'split': ['片']},
    '西瓜': {'default': '个', 'split': ['块', '瓣']},
    '甜瓜': {'default': '个', 'split': ['块']},
    '哈密瓜': {'default': '个', 'split': ['块']},
    '草莓': {'default': '颗', 'aggregate': ['篮']},
    '蓝莓': {'default': '颗'},
    '菠萝': {'default': '个', 'split': ['块', '片']},
    '芒果': {'default': '个', 'split': ['块']},
    '荔枝': {'default': '颗', 'aggregate': ['串']},
    '龙眼': {'default': '颗', 'aggregate': ['串']},
    '石榴': {'default': '个', 'split': ['瓣', '粒']},
    '柿子': {'default': '个', 'split': ['块', '瓣']},
    '枣': {'default': '颗', 'aggregate': ['把']},
    '山楂': {'default': '颗', 'aggregate': ['串']},
    '猕猴桃': {'default': '个', 'split': ['片']},
    '椰子': {'default': '个'},
    '核桃': {'default': '个', 'split': ['瓣']},
    '栗子': {'default': '颗', 'aggregate': ['把']},
    '花生': {'default': '颗', 'split': ['粒'], 'aggregate': ['把', '抓']},
    '瓜子': {'default': '颗', 'split': ['粒'], 'aggregate': ['把']},
    # —— 食物 ——
    '米饭': {'default': '碗', 'contain': ['碗']},
    '馒头': {'default': '个', 'split': ['块', '半']},
    '包子': {'default': '个', 'split': ['口']},
    '饺子': {'default': '个', 'aggregate': ['盘', '碗']},
    '馄饨': {'default': '个', 'aggregate': ['碗']},
    '饼': {'default': '张', 'split': ['块']},
    '饼干': {'default': '块', 'split': ['片'], 'aggregate': ['包']},
    '点心': {'default': '块', 'aggregate': ['盘']},
    '粥': {'default': '碗', 'contain': ['碗']},
    '肉': {'default': '块', 'split': ['片', '块']},
    '牛肉': {'default': '块', 'split': ['片']},
    '猪肉': {'default': '块', 'split': ['片']},
    '羊肉': {'default': '块', 'split': ['片']},
    '鸡肉': {'default': '块', 'split': ['片']},
    '鸡蛋': {'default': '个', 'split': ['个'], 'aggregate': ['盘', '篮']},
    '豆干': {'default': '块', 'split': ['片']},
    '香肠': {'default': '根', 'split': ['片', '段']},
    '火腿': {'default': '根', 'split': ['片']},
    '酱': {'default': None, 'contain': ['瓶', '罐']},
    '醋': {'default': '瓶', 'contain': ['瓶']},
    '糖': {'default': '颗', 'split': ['勺'], 'aggregate': ['把']},
    '面条': {'default': '碗', 'split': ['根'], 'contain': ['碗']},

    # —— 衣物 ——
    '上衣': {'default': '件'},
    '外套': {'default': '件'},
    '大衣': {'default': '件'},
    '衬衫': {'default': '件'},
    '毛衣': {'default': '件'},
    '背心': {'default': '件'},
    '裙子': {'default': '条'},
    '短裤': {'default': '条'},
    '内衣': {'default': '件', 'aggregate': ['套']},
    '鞋': {'default': '双', 'aggregate': ['双']},
    '靴子': {'default': '双'},
    '帽子': {'default': '顶'},
    '围巾': {'default': '条'},
    '手套': {'default': '副', 'aggregate': ['双']},
    '领带': {'default': '条'},
    '腰带': {'default': '条'},
    '眼镜': {'default': '副'},
    '手表': {'default': '块'},
    '项链': {'default': '条'},
    '戒指': {'default': '枚', 'aggregate': ['对']},
    '耳环': {'default': '对'},
    '手镯': {'default': '只', 'aggregate': ['对']},
    '衣服': {'default': '件', 'aggregate': ['套']},
    '被子': {'default': '床'},
    '枕头': {'default': '个', 'aggregate': ['对']},
    '床单': {'default': '条'},
    '毛巾': {'default': '条'},
    '手帕': {'default': '块'},
    # —— 家具器物 ——
    '桌子': {'default': '张'},
    '椅子': {'default': '把', 'aggregate': ['套']},
    '凳子': {'default': '个'},
    '柜子': {'default': '个', 'aggregate': ['组']},
    '书架': {'default': '个'},
    '衣柜': {'default': '个'},
    '茶几': {'default': '张'},
    '台灯': {'default': '盏'},
    '吊灯': {'default': '盏'},
    '镜子': {'default': '面'},
    '窗帘': {'default': '幅', 'aggregate': ['副']},
    '地毯': {'default': '块'},
    '花瓶': {'default': '个'},
    '盘子': {'default': '个', 'aggregate': ['摞']},
    '碟子': {'default': '个'},
    '杯子': {'default': '个', 'aggregate': ['套']},
    '瓶子': {'default': '个'},
    '罐子': {'default': '个'},
    '锅': {'default': '口'},
    '壶': {'default': '把'},
    '叉子': {'default': '把'},
    '勺子': {'default': '把'},
    '筷子': {'default': '双', 'split': ['根']},
    '铲子': {'default': '把'},
    '扫帚': {'default': '把'},
    '拖把': {'default': '把'},
    '抹布': {'default': '块'},
    '盆': {'default': '个'},
    '桶': {'default': '个'},
    '篮子': {'default': '个'},
    '箱子': {'default': '个'},
    '袋子': {'default': '个'},
    '盒子': {'default': '个'},
    '书包': {'default': '个'},
    '行李箱': {'default': '个'},
    '伞': {'default': '把'},
    '锁': {'default': '把', 'aggregate': ['串']},
    '钥匙': {'default': '把', 'aggregate': ['串']},
    '刀': {'default': '把', 'split': ['片']},
    '枪': {'default': '支'},
    '扇子': {'default': '把'},
    '蜡烛': {'default': '根', 'split': ['段']},
    '火柴': {'default': '根', 'contain': ['盒']},
    '香烟': {'default': '支', 'contain': ['盒']},
    '针': {'default': '根', 'contain': ['盒']},
    '电池': {'default': '节'},
    '灯泡': {'default': '个'},
    '绳子': {'default': '根', 'split': ['段', '截']},
    '铁丝': {'default': '根', 'split': ['段']},
    '线': {'default': '根', 'split': ['段'], 'aggregate': ['团', '轴']},
    '电线': {'default': '根', 'split': ['段']},
    '钢管': {'default': '根', 'split': ['段']},
    # —— 文具纸品 ——
    '笔': {'default': '支', 'contain': ['盒']},
    '铅笔': {'default': '支'},
    '钢笔': {'default': '支'},
    '毛笔': {'default': '支'},
    '橡皮': {'default': '块'},
    '尺子': {'default': '把'},
    '本子': {'default': '本'},
    '笔记本': {'default': '本'},
    '书': {'default': '本', 'contain': ['箱', '摞']},
    '课本': {'default': '本'},
    '字典': {'default': '本', 'contain': ['箱']},
    '杂志': {'default': '本', 'aggregate': ['摞']},
    '报纸': {'default': '份', 'aggregate': ['摞']},
    '信': {'default': '封', 'aggregate': ['摞']},
    '信封': {'default': '个', 'aggregate': ['沓']},
    '邮票': {'default': '枚', 'aggregate': ['套']},
    '明信片': {'default': '张'},
    '照片': {'default': '张', 'aggregate': ['沓', '套']},
    '画': {'default': '幅', 'aggregate': ['套']},
    '地图': {'default': '张', 'aggregate': ['幅']},
    '文件': {'default': '份', 'aggregate': ['摞']},
    '合同': {'default': '份'},
    '报告': {'default': '份'},
    '论文': {'default': '篇'},
    '文章': {'default': '篇'},
    '诗': {'default': '首'},
    '小说': {'default': '部', 'split': ['章']},
    '故事': {'default': '个', 'aggregate': ['段']},
    '歌': {'default': '首'},
    '曲子': {'default': '首'},
    '电影': {'default': '部'},
    '电视剧': {'default': '部', 'split': ['集']},
    '节目': {'default': '个', 'split': ['档']},
    '课': {'default': '节', 'aggregate': ['门']},
    '会议': {'default': '场', 'split': ['次']},
    '比赛': {'default': '场', 'split': ['局']},
    '演出': {'default': '场'},
    '戏': {'default': '出', 'split': ['场']},

    # —— 建筑场所 ——
    '房子': {'default': '间', 'split': ['套', '栋']},
    '楼': {'default': '栋', 'split': ['层']},
    '大楼': {'default': '栋', 'split': ['层']},
    '别墅': {'default': '栋'},
    '公寓': {'default': '套'},
    '房间': {'default': '间'},
    '厨房': {'default': '间'},
    '卧室': {'default': '间'},
    '客厅': {'default': '间'},
    '教室': {'default': '间'},
    '办公室': {'default': '间'},
    '商店': {'default': '家'},
    '超市': {'default': '家'},
    '医院': {'default': '家', 'split': ['所']},
    '学校': {'default': '所'},
    '银行': {'default': '家'},
    '饭馆': {'default': '家'},
    '酒店': {'default': '家'},
    '工厂': {'default': '家', 'split': ['座']},
    '仓库': {'default': '个'},
    '车库': {'default': '个'},
    '桥': {'default': '座'},
    '塔': {'default': '座'},
    '庙': {'default': '座'},
    '寺': {'default': '座'},
    '教堂': {'default': '座'},
    '城墙': {'default': '道'},
    '门': {'default': '扇', 'split': ['道']},
    '窗': {'default': '扇'},
    '墙': {'default': '堵', 'split': ['面']},
    '台阶': {'default': '级'},
    '路': {'default': '条', 'split': ['段']},
    '街': {'default': '条'},
    '巷': {'default': '条'},
    '广场': {'default': '个'},
    '公园': {'default': '座'},
    '花园': {'default': '座'},
    '院子': {'default': '个', 'split': ['进']},
    '井': {'default': '口'},
    '池塘': {'default': '个', 'split': ['片']},
    '河': {'default': '条', 'split': ['段']},
    '湖': {'default': '个', 'split': ['片']},
    '海': {'default': '片'},
    '山': {'default': '座', 'aggregate': ['片']},
    '岛': {'default': '座'},
    # —— 交通 ——
    '汽车': {'default': '辆'},
    '轿车': {'default': '辆'},
    '卡车': {'default': '辆'},
    '公交车': {'default': '辆'},
    '出租车': {'default': '辆'},
    '摩托车': {'default': '辆'},
    '火车': {'default': '列', 'split': ['节']},
    '地铁': {'default': '列', 'split': ['节']},
    '飞机': {'default': '架'},
    '轮船': {'default': '艘'},
    '船': {'default': '条', 'split': ['只']},
    '军舰': {'default': '艘'},
    '火箭': {'default': '枚'},
    '卫星': {'default': '颗'},
    '车厢': {'default': '节'},
    # —— 自然 ——
    # 云是气溶胶，有形状，但不会「切成一粒」—— 一朵、一片、一团
    '云': {'default': '朵', 'split': [], 'aggregate': ['片', '团']},
    '星': {'default': '颗', 'aggregate': ['片']},
    '月亮': {'default': '个', 'split': ['弯']},
    '雨': {'default': '场', 'split': ['滴', '阵']},
    '雪': {'default': '场', 'split': ['片']},
    '风': {'default': '阵', 'split': ['丝', '股']},
    '雾': {'default': '片', 'split': ['团']},
    '雷': {'default': '声'},
    '闪电': {'default': '道'},
    '彩虹': {'default': '道'},
    '露水': {'default': '滴'},
    '霜': {'default': '层'},
    '冰': {'default': '块', 'split': ['层']},
    '火': {'default': '团', 'split': ['把']},
    '烟': {'default': '股', 'split': ['缕']},
    '光': {'default': '道', 'split': ['束', '丝']},
    '影子': {'default': '个'},
    # —— 抽象 ——
    '话': {'default': '句', 'aggregate': ['段']},
    '事': {'default': '件', 'aggregate': ['堆']},
    '消息': {'default': '条'},
    '新闻': {'default': '条'},
    '意见': {'default': '条', 'aggregate': ['堆']},
    '建议': {'default': '条'},
    '办法': {'default': '个'},
    '主意': {'default': '个'},
    '想法': {'default': '个'},
    '问题': {'default': '个', 'aggregate': ['堆', '系列']},
    '题目': {'default': '道'},
    '命令': {'default': '道'},
    '指示': {'default': '条'},
    '规定': {'default': '条'},
    '制度': {'default': '项', 'aggregate': ['套']},
    '政策': {'default': '项', 'aggregate': ['套']},
    '法律': {'default': '部', 'aggregate': ['套']},
    '协议': {'default': '份'},
    '计划': {'default': '个', 'aggregate': ['套']},
    '方案': {'default': '个', 'aggregate': ['套']},
    '项目': {'default': '个', 'aggregate': ['批']},
    '任务': {'default': '项', 'aggregate': ['批']},
    '工作': {'default': '项', 'split': ['份']},
    '活动': {'default': '场', 'split': ['次']},
    '机会': {'default': '个', 'split': ['次']},
    '希望': {'default': '个', 'split': ['丝', '线']},
    '要求': {'default': '个', 'aggregate': ['堆']},
    '条件': {'default': '个'},
    '理由': {'default': '个', 'aggregate': ['堆']},
    '原因': {'default': '个'},
    '结果': {'default': '个'},
    '经验': {'default': '条', 'aggregate': ['套']},
    '教训': {'default': '个', 'aggregate': ['堆']},
    '知识': {'default': '门', 'aggregate': ['套']},
    '技术': {'default': '项', 'aggregate': ['套']},
    '能力': {'default': '种'},
    '成绩': {'default': '个', 'aggregate': ['批']},
    '错误': {'default': '个', 'aggregate': ['堆']},
    '缺点': {'default': '个'},
    '优点': {'default': '个'},
    '特点': {'default': '个'},
    '印象': {'default': '个'},
    '感觉': {'default': '种'},
    '心情': {'default': '种'},
    '态度': {'default': '种'},
    '精神': {'default': '种'},
    '力量': {'default': '股'},
    '劲儿': {'default': '股'},
    '声音': {'default': '个', 'split': ['声']},
    '味道': {'default': '种', 'split': ['股']},
    '颜色': {'default': '种'},
    '声音': {'default': '个', 'split': ['声']},
    '光景': {'default': '番'},
    '场面': {'default': '个', 'split': ['番']},
    '心意': {'default': '份'},
    '礼物': {'default': '份', 'aggregate': ['堆']},
    '钱': {'default': None, 'aggregate': ['笔', '沓']},
    '工资': {'default': '份', 'aggregate': ['笔']},
    '账': {'default': '笔', 'aggregate': ['本']},
    '生意': {'default': '笔', 'aggregate': ['单']},
    # —— 人体 ——
    '眼睛': {'default': '双', 'split': ['只']},
    '耳朵': {'default': '只', 'aggregate': ['对']},
    '鼻子': {'default': '个'},
    '嘴': {'default': '张'},
    '牙': {'default': '颗'},
    '手': {'default': '双', 'split': ['只']},
    '脚': {'default': '双', 'split': ['只']},
    '腿': {'default': '条'},
    '胳膊': {'default': '条'},
    '手指': {'default': '根', 'aggregate': ['双']},
    '头发': {'default': '根', 'split': ['缕', '绺']},
    '眉毛': {'default': '道', 'split': ['根']},
    '骨头': {'default': '根', 'split': ['节']},
    '伤口': {'default': '道', 'split': ['处']},
    '翅膀': {'default': '对', 'split': ['只']},
    '角': {'default': '对', 'split': ['只']},
    '碗': {'default': '个', 'aggregate': ['摞']},
    # 空数组是明确表态：这个词没有这个形态。
    # 「书」是整本，「石头」是整块，都不说「一片书」「一块石头（切出来的）」。
    '书': {'default': '本', 'split': [], 'contain': ['箱', '摞']},
    '石头': {'default': '块', 'split': []},
    '椅子': {'default': '把', 'split': [], 'aggregate': ['套']},
    '床': {'default': '张', 'split': []},
    '车': {'default': '辆', 'split': []},
    '树': {'default': '棵', 'split': [], 'aggregate': ['片', '排']},
    '人': {'default': '个', 'split': [], 'aggregate': ['群', '帮']},
    '敌人': {'default': '个', 'split': [], 'aggregate': ['股', '群']},
    '狗': {'default': '条', 'split': [], 'aggregate': ['群']},
    '猫': {'default': '只', 'split': []},
    '鸡': {'default': '只', 'split': [], 'aggregate': ['群']},
    '猪': {'default': '头', 'split': [], 'aggregate': ['群']},
    '马': {'default': '匹', 'split': [], 'aggregate': ['群']},
    '牛': {'default': '头', 'split': [], 'aggregate': ['群']},
    '羊': {'default': '只', 'split': [], 'aggregate': ['群']},
    '鱼': {'default': '条', 'split': [], 'aggregate': ['群']},
    '鸟': {'default': '只', 'split': [], 'aggregate': ['群']},
    '衣服': {'default': '件', 'split': [], 'aggregate': ['套']},
    '裤子': {'default': '条', 'split': []},
    '鞋': {'default': '双', 'split': []},
    '帽子': {'default': '顶', 'split': []},
    '眼镜': {'default': '副', 'split': []},
    '桌子': {'default': '张', 'split': []},
    '门': {'default': '扇', 'split': []},
    '窗': {'default': '扇', 'split': []},
    '楼': {'default': '栋', 'split': ['层']},
    '桥': {'default': '座', 'split': []},
    '山': {'default': '座', 'split': [], 'aggregate': ['片']},
    '飞机': {'default': '架', 'split': []},
    '船': {'default': '条', 'split': []},
    '鞭炮': {'default': None, 'aggregate': ['挂', '串']},
    '柴': {'default': None, 'aggregate': ['捆', '堆']},
    # 电池是「一节」，不是「一个」。末字「池」推不出 —— 浴池、砚池是「个」。
    '电池': {'default': '节'}, '干电池': {'default': '节'},
    '蓄电池': {'default': '节'}, '锂电池': {'default': '节'},
    '铝电池': {'default': '节'}, '镉电池': {'default': '节'},
    '碱电池': {'default': '节'}, '光电池': {'default': '节'},
    # 蜗牛主类是 insect|昆虫，不在「牛」的白名单里，dim_ext 推不出维度。
    # 单独记 —— 一只蜗牛。
    '蜗牛': {'default': '只'},

}

for noun, v in MEND.items():
    e = colloc.setdefault(noun, {'default': None, 'byState': {}})
    if 'default' in v:
        e['default'] = v['default']
    for state, clfs in v.items():
        if state == 'default':
            continue
        e['byState'][state] = list(clfs)

# 末字批量补：dim_ext 里按末字推出来的词，量词按末字定。
# 这不是推形状 —— 形状 dim_ext 已经定了。这是记搭配：
# 一块年糕、一块花岗岩、一艘巡洋舰、一口高压锅、一头黄牛、一只松鼠。
#
# 为什么必须记而不能推：义原分不出「把」有没有柄、「头」是不是大型牲畜。
# 「把」的 class 是 tool|用具，电饭锅也命中，于是「一把电饭锅」；
# 「头」的 class 是 livestock|牲畜，松鼠也命中，于是「一头松鼠」。
# 量词是搭配习惯，如实记。
SUFFIX_MEND = {
    '糕': '块', '岩': '块', '矿': '块',
    '舰': '艘', '锅': '口', '靴': '双', '床': '张', '池': '个',
    '牛': '头', '猪': '头',
    '羊': '只', '鼠': '只', '熊': '只', '鹿': '只',
    '狗': '只', '犬': '只',
}
# 末字对，但指的不是这类东西：热狗是食物，滑鼠是鼠标，熔岩是流体，
# 牵牛是花，牛郎是人，吹牛是动宾。
SUFFIX_SKIP = {'热狗', '滑鼠', '鼠标', '鼠标器', '熔岩', '泥熔岩',
               '牵牛', '牛郎', '吹牛',
               # 菜名：末字是牛/猪，但说的是一道菜，不是一头牲口。
               # 一个法式蜗牛、一个烤乳猪 —— 量词该是「份」「只」，不是「头」。
               '蜗牛', '法式蜗牛', '烤乳猪', '脆皮乳猪',
               # 河床海床湖床是地形不是家具，牙床是部位，城池是城不是水池。
               '河床', '海床', '湖床', '牙床', '城池',
               # 冰床、灵床、轮床在 HowNet 里主类是 tool|用具（床标成工具，明显错标），
               # 「张」的体义项只认 furniture|家具，配不上。走泛量词比「一把冰床」强。
               '冰床', '灵床', '轮床'}

try:
    _dim = json.loads((ROOT / 'lexicon' / 'dim_ext.json').read_text(encoding='utf-8'))['entries']
except Exception:
    _dim = {}
n_suf = 0
for noun, dv in _dim.items():
    if dv.get('src') != 'rule_suffix' or len(noun) < 2 or noun in SUFFIX_SKIP:
        continue
    clf = SUFFIX_MEND.get(noun[-1])
    if not clf:
        continue
    e = colloc.setdefault(noun, {'default': None, 'byState': {}})
    if not e['default']:
        e['default'] = clf
        n_suf += 1

# 去掉只剩空壳的
colloc = {k: v for k, v in colloc.items() if v['default'] or v['byState']}

# 成语被切碎的残留。「一事无成」按「一 + 事 + 无成」切，抽出模板时
# 记下了「无成 → 事」—— 无成不是词，是「一事」的尾巴。删。
JUNK = {'无成'}
for _w in JUNK:
    colloc.pop(_w, None)

out = {
    'meta': {
        'block': 'lexicon/clf_colloc',
        'kind': 'noun_to_classifier',
        'note': '典型搭配：名词 → 量词。whole 记 default，其余按 state 分桶。义原打分只做兜底和判非常规，命中这里就直接用。',
        'count': len(colloc),
        'with_default': sum(1 for v in colloc.values() if v['default']),
        'with_state': sum(1 for v in colloc.values() if v['byState']),
    },
    'entries': dict(sorted(colloc.items())),
}
OUT.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf-8')

print('末字补', n_suf, '条 |')
print('抽出', len(colloc), '个名词 |',
      out['meta']['with_default'], '个有默认量词 |',
      out['meta']['with_state'], '个有状态搭配')
for k, v in list(out['entries'].items()):
    st = ' '.join(f'{s}:{"/".join(c)}' for s, c in v['byState'].items())
    print(f"  {k:<5} default={v['default'] or '—':<3} {st}")
