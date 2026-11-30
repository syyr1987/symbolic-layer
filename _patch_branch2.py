# -*- coding: utf-8 -*-
"""
补第二批义原：浮力 / 压强 / 液体压强 / 波速 / 力矩 / 角动量
概念：buoyancy, liquid_pressure, tension, torque, moment_of_inertia, angular_momentum, wave_motion, wave_speed
法则：phys_buoyancy, phys_pressure, phys_liquid_pressure, phys_wave_speed, phys_torque, phys_angular_momentum

符号避让（R-P28 一个符号不许指两个量）：
  p 已给动量、I 已给冲量、P 已给功率、T 已给周期、f 已给摩擦力、L 已给单摆摆长
  → 压强 press、转动惯量 I_rot、角动量 L_ang、频率 freq、浮力 Fb、力矩 tau
"""
import json, shutil

SRC='core/sememes.json'
shutil.copy(SRC,'core/sememes.json.bak_branch2_1123')
d=json.load(open(SRC,encoding='utf-8'))
E=d['entries']
W='science:physics:classical'
before=len(E)

# ═══════════ 概念 ═══════════
CONCEPTS = {
 'buoyancy|浮力': dict(zh='浮力', en='buoyancy', up=['force|力'],
   note='液体或气体对浸入其中的物体向上的托力，大小等于排开流体的重力。它不是一个新种类的力，是物体上下表面压力差的结果 —— 底面深、压强大，顶面浅、压强小，差值就托起来了。',
   cue=['浮力','浮起来','排开','阿基米德','浸没']),
 'liquid_pressure|液体压强': dict(zh='液体压强', en='liquid pressure', up=['pressure|压力'],
   note='静止液体内部某点的压强，只由深度和液体密度决定，和容器形状、液体总量都无关。同一深度各方向压强相等。',
   cue=['液体压强','水深','连通器','水压']),
 'tension|张力': dict(zh='张力', en='tension', up=['force|力'],
   note='绳、杆内部沿轴向的拉力。轻绳且无摩擦滑轮时绳中张力处处相等，可以直接当同一个量用；绳有质量或系统有加速度时要分段算。它是牛顿第二定律的应用结果，不单列法则（R-P04 推论不单列）。',
   cue=['张力','绳的拉力','绳子拉','悬绳']),
 'torque|力矩': dict(zh='力矩', en='torque', up=['rotate|转动'],
   note='力使物体绕轴转动的效果。让物体转起来的是力矩不是力 —— 同样推门，推门轴附近怎么使劲都推不动。',
   cue=['力矩','转矩','力臂','转轴']),
 'moment_of_inertia|转动惯量': dict(zh='转动惯量', en='moment of inertia', up=['rotate|转动'],
   note='转动中「惯性」的度量，相当于平动里的质量。它取决于质量分布和转轴位置，同一物体换个轴 I 就变 —— 所以没有一条通用公式，得按形状分别给（细杆绕端点、圆盘绕中心各不相同）。',
   cue=['转动惯量','惯量','绕轴转动']),
 'angular_momentum|角动量': dict(zh='角动量', en='angular momentum', up=['rotate|转动'],
   note='转动物体的「动量」。没有外力矩时它守恒，这是和动量守恒并列的一条基本定律。花样滑冰收臂转速变快，就是转动惯量变小、角速度变大、角动量不变。',
   cue=['角动量','角动量守恒','自转','转速变快']),
 'wave_motion|波动': dict(zh='波动', en='wave motion', up=['motion|运动'],
   note='振动在介质中的传播。传的是能量和波形，介质本身不随波迁移 —— 水面波上下起伏，水并没有跟着跑到岸边。',
   cue=['波','波动','传播','声波','水波']),
 'wave_speed|波速': dict(zh='波速', en='wave speed', up=['wave_motion|波动'],
   note='波在介质中传播的速度。由介质性质决定，与波源频率无关 —— 换介质时频率不变、波长变，速度跟着介质走。',
   cue=['波速','声速','传播速度']),
}
for k,c in CONCEPTS.items():
    if k in E: print('已存在，跳过:', k); continue
    E[k] = {"zh":c['zh'],"en":c['en'],"up":c['up'],"world":W,"layer":"entity",
            "note":c['note'],"src":"manual",
            "context":{"cue":c['cue'],"note":"物理量或物理过程。"}}
    print('补概念:', k)

# ═══════════ 法则 ═══════════
def law(zh,en,up,fc,sym,calc,form,inv,note,mf='direct_proportion|正比',cn=None):
    v={"zh":zh,"en":en,"up":up+["applicability_domain|适用域"],"world":W,"src":"manual",
       "kind":"法则","for_calc":fc,"symbols":sym,"calc":calc,"form":form,
       "domain":{"world":W,"invalid_when":inv},"note":note,"math_form":mf}
    if cn: v['calc_note']=cn
    return v

LAWS = {
'phys_buoyancy|阿基米德原理': law(
  '阿基米德原理','Archimedes principle',['buoyancy|浮力'],'phys_buoyancy',
  {"Fb":"Fb","rho":"rho","g":"g","V":"V"},
  {"Fb":"rho*g*V","rho":"Fb/(g*V)","g":"Fb/(rho*V)","V":"Fb/(rho*g)"},
  "Fb = ρ*g*V",
  ["物体与容器底紧密接触、液体渗不进去（这时没有向上的压力差，浮力为零）",
   "流体在加速运动（等效重力变了，g 要换成有效值）"],
  "浮力来自上下表面的压力差，不是「物体轻所以浮」。V 是排开液体的体积，不是物体体积 —— 部分浸没时只算浸入那部分。ρ 是液体的密度，不是物体的 —— 铁块沉水、铁船浮水，差别在排开多少水，不在铁的密度。",
  cn="Fb 是浮力（Force of buoyancy），避开 F —— F 在这套库里泛指「某个力」，8 条法则都在用。"),

'phys_pressure|压强': law(
  '压强','pressure',['pressure|压力'],'phys_pressure',
  {"press":"press","F":"F","S":"S"},
  {"press":"F/S","F":"press*S","S":"F/press"},
  "press = F/S",
  ["力在面上分布不均匀时，算出的是平均压强",
   "固体压强要求力垂直于受力面（斜压要分解）"],
  "压强是「单位面积上分摊到多少力」。同样大小的力，受力面积越小压强越大 —— 刀刃、图钉尖、骆驼的宽脚掌都是这个道理的两面。",
  cn="符号用 press 不用 p：p 已经是动量（phys_momentum）。教材写 p=F/S，这里传参要传 press。"),

'phys_liquid_pressure|液体压强': law(
  '液体压强','liquid pressure',['liquid_pressure|液体压强'],'phys_liquid_pressure',
  {"press":"press","rho":"rho","g":"g","h":"h"},
  {"press":"rho*g*h","rho":"press/(g*h)","g":"press/(rho*h)","h":"press/(rho*g)"},
  "press = ρ*g*h",
  ["液体在流动（流动时还有动压，这式只给静压）",
   "容器极细，毛细效应显著"],
  "只和深度 h 有关，和容器形状、液体总量无关 —— 这是最反直觉的一条。连通器里同一深度压强处处相同，不管两边管子多粗多细。",
  cn="press 同上，避开动量 p。h 是液面以下的深度，不是容器底到某点的高度。"),

'phys_wave_speed|波速': law(
  '波速','wave speed',['wave_speed|波速'],'phys_wave_speed',
  {"v":"v","lambda":"lambda","freq":"freq"},
  {"v":"lambda*freq","lambda":"v/freq","freq":"v/lambda"},
  "v = λ*f",
  ["波源与观察者有相对运动（那要算多普勒频移）",
   "介质色散显著（不同频率的波速不同）"],
  "v = λf 看着像「速度由频率定」，实际反过来：波速由介质定，频率由波源定。换介质时频率不变、波长变 —— 声音从空气进水，频率还是那个音高，波长和速度都变了。",
  cn="频率符号用 freq 不用 f：f 已经是摩擦力（phys_friction）。λ 用 lambda。"),

'phys_torque|力矩': law(
  '力矩','torque',['torque|力矩'],'phys_torque',
  {"tau":"tau","F":"F","d":"d"},
  {"tau":"F*d","F":"tau/d","d":"tau/F"},
  "τ = F*d",
  ["d 不是力臂（力臂是转轴到力作用线的垂直距离，不是到作用点的距离）",
   "有多个力矩时，要先定正方向再求代数和"],
  "力矩才是让物体转起来的原因，力本身不够 —— 同样推门，推门轴附近怎么使劲都推不动，因为力臂近乎零。d 是垂距，斜着推时要取垂直于力方向的那一段。",
  cn="tau 用希腊字母名的拉丁转写，避开 T —— T 已经是周期（3 条法则在用）。"),

'phys_angular_momentum|角动量': law(
  '角动量','angular momentum',['angular_momentum|角动量'],'phys_angular_momentum',
  {"L_ang":"L_ang","I_rot":"I_rot","omega":"omega"},
  {"L_ang":"I_rot*omega","I_rot":"L_ang/omega","omega":"L_ang/I_rot"},
  "L = I*ω",
  ["转动惯量在变（那不是刚体，要用微分形式）",
   "转轴不固定（要按张量处理）"],
  "平动的 p = m*v 转到转动上就是它：质量换转动惯量、速度换角速度。角动量守恒是「没有外力矩」的直接结果，比动量守恒更常考，因为收臂、收腿能人为改 I。",
  cn="L_ang 避开 L —— L 已经是单摆摆长（phys_pendulum_period）。I_rot 避开 I —— I 已经是冲量（phys_impulse）。"),
}
for k,v in LAWS.items():
    if k in E: print('已存在，跳过:', k); continue
    E[k]=v; print('补法则:', k)

json.dump(d,open(SRC,'w',encoding='utf-8'),ensure_ascii=False,indent=1)
print(f'\n条目 {before} → {len(E)}（+{len(E)-before}）')
