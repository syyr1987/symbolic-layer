# -*- coding: utf-8 -*-
import json
P='core/math_lineage.json'
d=json.load(open(P, encoding='utf-8'))
B=d['belong']
G='geometry|几何'; NT='number_theory|数论'; AL='algebra|代数'
MA='math_analysis|数学分析'; LA='linear_algebra|线性代数'

ADD = {
 # 几何对象总容器
 "geometric_object|几何对象": {"branch":G,"why":"几何对象是几何的研究对象本身 —— 点、线、面、体都是它。","alts":[]},
 # 平面图形
 "polygon|多边形": {"branch":G,"why":"多边形是平面几何的基本对象。"},
 "triangle|三角形": {"branch":G,"why":"三角形是平面几何的起点 —— 欧几里得《几何原本》第一卷前 32 命题全在讲三角形。"},
 "quadrilateral|四边形": {"branch":G,"why":"四边形是平面几何的基本图形。"},
 "parallelogram|平行四边形": {"branch":G,"why":"平行四边形是四边形分类的中心节点。"},
 "rectangle|矩形": {"branch":G,"why":"矩形是平行四边形加直角。"},
 "square|正方形": {"branch":G,"why":"正方形是矩形与菱形的交集。"},
 "rhombus|菱形": {"branch":G,"why":"菱形是平行四边形加邻边相等。"},
 "trapezoid|梯形": {"branch":G,"why":"梯形是四边形里与平行四边形互补的那一支。"},
 # 曲线
 "curve|曲线": {"branch":G,"why":"曲线是几何对象；它的内蕴研究催生了微分几何。","alts":["math_analysis|数学分析"]},
 "conic_section|圆锥曲线": {"branch":G,"why":"圆锥曲线是解析几何的核心对象 —— 笛卡尔用它把代数方程和曲线接起来。"},
 "ellipse|椭圆": {"branch":G,"why":"椭圆是圆锥曲线之一，开普勒行星轨道定律让它成了天体力学的语言。"},
 "parabola|抛物线": {"branch":G,"why":"抛物线是圆锥曲线之一，也是二次函数的图像 —— 几何与分析在这里同源。"},
 "hyperbola|双曲线": {"branch":G,"why":"双曲线是圆锥曲线之一。"},
 # 线
 "straight_line|直线": {"branch":G,"why":"直线是几何最原始的对象之一 —— 欧几里得把它当不定义的基本概念。"},
 "line_segment|线段": {"branch":G,"why":"线段是直线截取的部分，平面几何的基本对象。"},
 "ray|射线": {"branch":G,"why":"射线是直线的一部分，角的定义靠它。"},
 "perimeter|周长": {"branch":G,"why":"周长是几何图形的度量，跟面积体积同属几何度量。"},
 # 数系
 "negative_number|负数": {"branch":NT,"why":"负数是整数环的一部分，数论的标准论域。","alts":["algebra|代数"]},
 "positive_number|正数": {"branch":NT,"why":"正数是数论最原始的论域 —— 质数、同余都在正整数上。","alts":["algebra|代数"]},
 # 代数
 "variable|变量": {"branch":AL,"why":"用字母代表可变的量，是代数的起点 —— 在它之前数学只能算已知的数。","alts":["math_analysis|数学分析"]},
 "constant|常数": {"branch":AL,"why":"常数与变量是代数里的一对，常数项、参数都是它的用法。","alts":["number_theory|数论"]},
 "power|幂": {"branch":AL,"why":"幂是乘方运算的结果，属代数运算。","alts":["math_analysis|数学分析"]},
 "exponent|指数": {"branch":AL,"why":"指数是幂的组成部分，指数律是代数基本运算律。","alts":["math_analysis|数学分析"]},
 "logarithm|对数": {"branch":AL,"why":"对数是指数的逆运算，属代数。但它的连续化与求导属分析。","alts":["math_analysis|数学分析"]},
 "scalar|标量": {"branch":LA,"why":"标量是线性代数里与向量相对的概念 —— 标量乘、标量场都是它。"},
 "tensor|张量": {"branch":LA,"why":"张量是向量与矩阵的推广，是多重线性代数的核心对象。","alts":["math_analysis|数学分析"]},
}

added, upd = [], []
for k,v in ADD.items():
    if k in B:
        B[k] = v; upd.append(k)
    else:
        B[k] = v; added.append(k)

json.dump(d, open(P,'w',encoding='utf-8'), ensure_ascii=False, indent=2)
print('belong 新增', len(added), '| 更新', len(upd), '| 总数', len(B))
