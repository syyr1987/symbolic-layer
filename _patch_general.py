# -*- coding: utf-8 -*-
"""
把特例法则改写成通解（R-P03/R-P12）+ 补缺失概念义原。
用户指令：「先补义原，修法则用通解」（2026-11-23）

一、补概念：variable_circular_motion|变速圆周运动
二、phys_kin_theta_t 改挂到变速圆周（原挂匀速，α≡0 矛盾）
三、phys_proj_x/y/v 改斜抛通解，平抛降为 θ=0 退化出口
四、phys_shm_x_t 加初相 φ，φ=0 降为退化出口
"""
import json, shutil, sys

SRC = 'core/sememes.json'
BAK = 'core/sememes.json.bak_general_1123'
shutil.copy(SRC, BAK)
print(f'备份 → {BAK}')

d = json.load(open(SRC, encoding='utf-8'))
E = d['entries']
before = len(E)

# ══════════════════════════════════════════════════════════
# 一、补概念义原：变速圆周运动
# ══════════════════════════════════════════════════════════
E['variable_circular_motion|变速圆周运动'] = {
    "zh": "变速圆周运动",
    "en": "non-uniform circular motion",
    "up": ["circular_motion|圆周运动"],
    "world": "science:physics:classical",
    "layer": "entity",
    "note": "速率（或角速度）在变的圆周运动。匀速圆周是它 α=0 的样子 —— 和斜抛对平抛是同一种关系：通解在外，特例是参数取零。速率变了就有切向加速度，它和向心加速度垂直，合加速度指向圆内侧前方而不是圆心。",
    "src": "manual",
    "context": {
        "cue": ["变速圆周", "角加速度", "切向加速度", "转盘加速", "转速变大"],
        "note": "物理量或物理过程。"
    }
}
print('补概念：variable_circular_motion|变速圆周运动')

# ══════════════════════════════════════════════════════════
# 二、phys_kin_theta_t 改挂
# ══════════════════════════════════════════════════════════
K = 'phys_kin_theta_t|角位移与时间的关系'
if K in E:
    old = E[K]['up'][0]
    E[K]['up'][0] = 'variable_circular_motion|变速圆周运动'
    print(f'改挂：{K}\n  up[0] {old} → {E[K]["up"][0]}')
    E[K]['note'] = ('平动的 x = v0*t + a*t²/2 转到角度上就是它。α=0 时退化成 θ = ω*t，'
                    '就是匀速圆周 —— 匀速圆周是它的特例，不单列（R-P03）。')
else:
    print(f'⚠ 未找到 {K}', file=sys.stderr)

# ══════════════════════════════════════════════════════════
# 三、phys_proj_x / y / v → 斜抛通解
# ══════════════════════════════════════════════════════════
# 约定：y 以抛出点为零、向下为正。仰角 θ 的竖直初速向上，故为 -v0*sinθ。
# θ=0 时三条全部退化成原来的平抛式子，数值一字不差。

# --- 3.1 水平位移 ---
oldk = 'phys_proj_x|平抛的水平方向'
newk = 'phys_proj_x|抛体的水平位移'
if oldk in E:
    v = E.pop(oldk)
    v.update({
        "zh": "抛体的水平位移",
        "en": "projectile horizontal displacement",
        "up": ["oblique_projectile|斜抛运动", "applicability_domain|适用域"],
        "symbols": {"x": "x", "v0": "v0", "theta": "θ（抛出方向与水平的夹角，度）", "t": "t"},
        "calc": {
            "x": "v0*cos(theta*pi/180)*t",
            "v0": "x/(cos(theta*pi/180)*t)",
            "t": "x/(v0*cos(theta*pi/180))",
            "theta": "acos(x/(v0*t))*180/pi",
            "x_level": "v0*t",
            "v0_level": "x/t",
            "t_level": "x/v0"
        },
        "form": "x = v0*cos(θ)*t",
        "domain": {
            "world": "science:physics:classical",
            "invalid_when": ["空气阻力不可忽略", "g 随高度明显变化（超出近地范围）"]
        },
        "note": ("水平方向不受力，所以匀速。θ 是抛出方向与水平的夹角，水平分量是 v0*cosθ。"
                 "θ=0 就是平抛 —— 三条 _level 退化出口就是平抛原来的样子，不单列成法则（R-P03）。"),
        "math_form": "linear_function|一次函数"
    })
    E[newk] = v
    print(f'通解化：{oldk} → {newk}')

# --- 3.2 竖直位移 ---
oldk = 'phys_proj_y|平抛的竖直方向'
newk = 'phys_proj_y|抛体的竖直位移'
if oldk in E:
    v = E.pop(oldk)
    v.update({
        "zh": "抛体的竖直位移",
        "en": "projectile vertical displacement",
        "up": ["oblique_projectile|斜抛运动", "applicability_domain|适用域"],
        "symbols": {"y": "y（以抛出点为零，向下为正）", "v0": "v0",
                    "theta": "θ（仰角，度）", "g": "g", "t": "t"},
        "calc": {
            "y": "-v0*sin(theta*pi/180)*t + g*t*t/2",
            "g": "2*(y+v0*sin(theta*pi/180)*t)/(t*t)",
            "t": "(v0*sin(theta*pi/180)+sqrt((v0*sin(theta*pi/180))^2+2*g*y))/g",
            "theta": "asin((g*t*t/2-y)/(v0*t))*180/pi",
            "y_level": "g*t*t/2",
            "g_level": "2*y/(t*t)",
            "t_level": "sqrt(2*y/g)"
        },
        "form": "y = -v0*sin(θ)*t + g*t²/2",
        "domain": {
            "world": "science:physics:classical",
            "invalid_when": ["空气阻力不可忽略", "g 随高度明显变化（超出近地范围）",
                             "y 跨越抛出点以上再下落（反解 t 只取正根，见 calc_note）"]
        },
        "note": ("竖直方向只受重力，匀变速。y 以抛出点为零、向下为正，所以仰角 θ 的竖直初速是向上的 -v0*sinθ。"
                 "θ=0 退化成 y=gt²/2，就是平抛 —— 落地时间只由高度决定，和水平初速无关，这一点常被直觉搞错。"),
        "calc_note": ("反解 t 取正根：t = (v0sinθ + √((v0sinθ)²+2gy))/g。"
                      "物体先上抛再回落时，同一 y 对应两个时刻，这里给的是落地那个（较大根），"
                      "上升段到达该高度的小根按 R-P09 不给。θ=0 时退化为 √(2y/g)。"),
        "math_form": "quadratic_function|二次函数"
    })
    E[newk] = v
    print(f'通解化：{oldk} → {newk}')

# --- 3.3 合速度 ---
oldk = 'phys_proj_v|平抛的合速度'
newk = 'phys_proj_v|抛体的合速度'
if oldk in E:
    v = E.pop(oldk)
    v.update({
        "zh": "抛体的合速度",
        "en": "projectile resultant velocity",
        "up": ["oblique_projectile|斜抛运动", "applicability_domain|适用域"],
        "symbols": {"v": "v", "v0": "v0", "theta": "θ（仰角，度）", "g": "g", "t": "t"},
        "calc": {
            "v": "sqrt((v0*cos(theta*pi/180))^2+(v0*sin(theta*pi/180)-g*t)^2)",
            "v0": "g*t*sin(theta*pi/180)+sqrt(v*v-g*g*t*t*(cos(theta*pi/180))^2)",
            "t": "(v0*sin(theta*pi/180)+sqrt(v*v-v0*v0*(cos(theta*pi/180))^2))/g",
            "theta": "asin((v0*v0+g*g*t*t-v*v)/(2*v0*g*t))*180/pi",
            "v_level": "sqrt(v0*v0+g*g*t*t)",
            "v0_level": "sqrt(v*v-g*g*t*t)",
            "t_level": "sqrt(v*v-v0*v0)/g",
            "g_level": "sqrt(v*v-v0*v0)/t"
        },
        "form": "v = √((v0·cosθ)² + (v0·sinθ - g·t)²)",
        "domain": {
            "world": "science:physics:classical",
            "invalid_when": ["空气阻力不可忽略", "g 随高度明显变化（超出近地范围）"]
        },
        "note": ("两个分量的勾股合成：水平 v0cosθ 不变，竖直 v0sinθ-gt 随时间变。"
                 "θ=0 退化成 √(v0²+(gt)²)，就是平抛。轨迹越走越陡说的是平抛；"
                 "斜抛先升后降，竖直分量会过零再反向。"),
        "calc_note": ("只给大小。方向要另算 atan((v0sinθ-gt)/(v0cosθ))，calc 不返回角度。"
                      "反解 v0/t 都取正根，θ=0 时退化为平抛的对应式子。"),
        "math_form": "square_root|开方"
    })
    E[newk] = v
    print(f'通解化：{oldk} → {newk}')

# ══════════════════════════════════════════════════════════
# 四、phys_shm_x_t 加初相 φ
# ══════════════════════════════════════════════════════════
S = 'phys_shm_x_t|简谐运动的位移'
if S in E:
    v = E[S]
    v['symbols'] = {"x": "x", "A": "A", "omega": "omega", "t": "t", "phi": "φ（初相，弧度）"}
    v['calc'] = {
        "x": "A*cos(omega*t+phi)",
        "A": "x/cos(omega*t+phi)",
        "phi": "acos(x/A)-omega*t",
        "x_level": "A*cos(omega*t)",
        "A_level": "x/cos(omega*t)"
    }
    v['form'] = "x = A*cos(ω*t + φ)"
    v['domain'] = {
        "world": "science:physics:classical",
        "invalid_when": ["有阻尼（振幅会随时间衰减）", "回复力与位移不成正比"]
    }
    v['note'] = ("它是 a = -ω²*x 的解 —— 加速度和位移成正比、方向相反，解出来就是正弦。"
                 "φ 定的是 t=0 时物体在哪：φ=0 在正最大位移处（振幅处），φ=-π/2 在平衡位置向正方向运动。"
                 "振幅 A 只决定摆多远，不影响 ω，所以周期与振幅无关。")
    v['calc_note'] = ("x 出口给通解 A*cos(ωt+φ)；x_level/A_level 是 φ=0 的退化出口"
                      "（t=0 位于振幅处），不传 φ 时走它们，数值与旧版一致。"
                      "反解 t 用 acos 会丢根（一个位置对应两个时刻），按 R-P09 不给。"
                      "反解 omega 也不给：从一个 (x,t) 反解 ω 不适定——初相未知，同一组数对应多个 ω。"
                      "单摆摆角是它的特例：把 ω 换成 √(g/L)、A 换成摆角初值即可，不单列。"
                      "（2026-11-23 加 φ，R-P03 通解化）")
    print(f'加 φ：{S}')

# ══════════════════════════════════════════════════════════
json.dump(d, open(SRC, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'\n条目 {before} → {len(E)}（+{len(E)-before}）')
