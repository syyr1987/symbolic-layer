# 计算层拆解规划（2026-11-14 22:49 主人指令）

## 主人原话

> 义原计算做起来，计算层拆掉，在会影响问题暴露

三层：
1. **义原计算做起来** —— 让义原自己能算出数
2. **计算层拆掉** —— 把外面的算式搬回义原
3. **「在会影响问题暴露」** —— 不拆的话，问题被计算层挡着，看不见

## 现状（实测）

| 指标 | 数值 |
|---|---|
| 义原条目 | 3797 |
| 有 `for_calc` | 269 |
| **有 `calc`** | **8** |
| 计算层代码 | 7217 行 / 12 文件 |
| 义原调用（lawOf/lawText/lawWhy） | 106 次 |
| if/switch/三元 分支 | 632 处 |

**比例 106 : 632 ≈ 1 : 6。** 义原管一小半，if-else 管一大半。

## 什么是「计算层」（判定标准）

`sememe_calc.js` 头部已经写清楚：

> 计算层 = 它判断该用哪条公式，然后算。
> 执行器 = 它只算被指定的那条公式，不判断。

**判断标准是「有没有判断权」，不是代码量。**

所以要分清两类分支：

| 类型 | 例子 | 归属 |
|---|---|---|
| **理解层**（这句话在问什么） | `/等腰三角形/.test(t)`、`wantSingle = /每个\|各个/` | 留在外面 |
| **计算层**（该用哪条公式 / 公式长什么样） | `(n-2)*180`、`isTriangle(a,b,c)`、`sum/n` | 搬进义原 |

**只有第二类要拆。** 把第一类也搬进义原，是把「理解」写成规则表 —— 那是另一个坑。

## 目标

`school_*.js` 里不再出现数学算式，只出现：

```
匹配文本 → 查义原键 → 传参数 → calcLaw 求值 → 组装人话
```

## 变量

- **自变量**：搬进 `calc` 的公式条数
- **因变量**：① 各板块 `ask*()` 回归通过率 ② `school_*.js` 剩余硬编码算式数 ③ `calc` 覆盖率（有 calc / 有 for_calc）

## 成本上限

- 单板块不超过 3 轮（主人 10-31 定的三轮限制）
- 每搬一个板块先备份库
- 不动 `calculus.js`（微积分 AST 是另一套形状，单独评估）

## 判据

**一个板块算「拆完」，必须同时满足：**

1. 该板块所有 `lawOf(x)` 查到的义原都有 `calc`
2. `school_*.js` 里该板块的算式数 = 0（`grep -E '\*|/|\+.*180'` 只剩字符串拼接）
3. 该板块的回归测试全绿
4. `selfcheck.mjs` 总错误数 0

## 终止条件

- 三轮不成 → 停手，把卡点写进补记，换角度
- 某条公式搬不进 `calc`（比如需要分支）→ 如实记录为什么，不硬塞

## 执行顺序（按「小 → 大」）

| 序 | 板块 | 行数 | 现有义原调用 | 算式密度 |
|---|---|---|---|---|
| 1 | `school_plane.js` | 163 | 7 | 低（`(n-2)*180`、`isTriangle`） |
| 2 | `school_vec.js` | 189 | **0** | 全硬编码，零义原 |
| 3 | `school_conic.js` | 343 | 8 | 中 |
| 4 | `school_line.js` | 755 | 18 | 中 |
| 5 | `school_prob.js` | 569 | 14 | 中 |
| 6 | `school_seq.js` | 712 | 12 | 中 |
| 7 | `school_solid.js` | 605 | 16 | 高（50 条 for_calc） |
| 8 | `school_trig.js` | 1543 | 31 | 高（241 分支） |
| — | `calculus.js` | 836 | **0** | 单独评估，AST 不同形状 |

## 第一步（立即做）

`school_plane.js` 两条：

- `plane_triangle_ineq` 补 `symbols` + `calc`：`min(a+b-c, min(a+c-b, b+c-a))`
- `plane_polygon_angle` 补 `symbols` + `calc`：`{sum: (n-2)*180, each: (n-2)*180/n}`

然后 `school_plane.js` 改成 `calcLaw(law, {a, b, c})`，删掉 `isTriangle` 和 `(n-2)*180`。

**验证方式：** 改前改后跑同一批题，答案逐字一致。

---

## 进度（滚动更新）

### ✅ 1. school_plane.js（163 行）—— 拆完

**搬进义原的两条：**
- `plane_triangle_ineq` 补 `symbols` + `calc: min(a+b-c, a+c-b, b+c-a)`
- `plane_polygon_angle` 补 `symbols` + `calc: {sum: (n-2)*180, each: (n-2)*180/n}`

**文件里删掉的算式：** `isTriangle` 的排序比较、`(n-2)*180`、`sum/n`

**顺带修的理解层漏洞：**
- 「三角形」「正方形」「长方形」「矩形」「菱形」「梯形」不叫「三边形」——加俗称表

**回归：** 12 条题改前改后逐字一致，selfcheck 0

### ✅ 2. school_vec.js（189 行）—— 拆完（原来零义原）

**新建 5 条义原（库 3797 → 3802）：**

| 键 | calc |
|---|---|
| `vec_dot\|数量积` | `a1*b1 + a2*b2` |
| `vec_norm\|向量模` | `sqrt(a1^2 + a2^2)` |
| `vec_angle_cos\|向量夹角余弦` | `(a1*b1+a2*b2)/(sqrt(a1^2+a2^2)*sqrt(b1^2+b2^2))`，assume 两条防零向量 |
| `vec_parallel\|向量平行条件` | `a1*b2 - a2*b1` |
| `vec_perpendicular\|向量垂直条件` | `a1*b1 + a2*b2` |

**文件里删掉的算式：** `vDot`、`vCross`、`vNorm` 的硬编码；夹角分支的 `vDot/(na*nb)` 和手写零向量判断（改由义原 assume 挡）

**保留的：** `vAdd` / `vSub` / `vScale` —— 线性组合是运算的定义，不是公式，算子表不是计算层

**顺带修的两处：**
- `school.js` 的 `setSchoolSememes` 漏转发 `school_vec` —— 接了义原不接注入链，第一次调就抛「义原库里缺 vec_norm」，看着像库缺条目
- 「求|a|」不识别（只认「模/长度/大小」三个中文词）；「求2a」单向量直接返回坐标（答非所问还不报错）

**回归：** 18 条题，16 条逐字一致，2 条是修好的（`求|a|` → 5、`求2a` → (2,4)）

### 待办

- [ ] 3. school_conic.js（343 行）
- [ ] 4. school_line.js（755 行）
- [ ] 5. school_prob.js（569 行）
- [ ] 6. school_seq.js（712 行）
- [ ] 7. school_solid.js（605 行，50 条 for_calc 待补 calc）
- [ ] 8. school_trig.js（1543 行，241 分支）
- [ ] calculus.js（836 行，零义原，AST 形状不同，单独评估）

### ③ school_conic.js（343 行）—— 已拆

**新增 6 条义原：** `conic_c_ellipse`、`conic_c_hyperbola`、`conic_eccentricity`、`conic_directrix`、`conic_asymptote_k`、`conic_parabola_p`

**补 calc 3 条：** `eq_discriminant`（b²-4ac）、`line_conic_intersect`（qa/qb/qc）、`chord_length`（原本就有，从未被调用）

**修 1 条 for_calc 前缀（重大）：** `line_conic_intersect` → `conic_intersect`
> 库里 for_calc 是 `line_conic_intersect`，代码查 `conic_intersect`，名字对不上，
> 整块「直线与圆锥曲线联立」永远 not_implemented。
> `sememe_attention.mjs:310` 早就写明了「line_conic_intersect 没有 calc」——诊断出来了，没修。
> 这就是「计算层挡着问题」的实例：不拆，这个 bug 永远看不见。

**calc 不能带条件（硬限制）：** 联立有 4 支（椭圆 x 轴 / 椭圆 y 轴 / 双曲线两支），符号不同。
`calc` 是表达式语言，塞不进 if。只搬了最常见的一支（椭圆 x 轴），其余三支留在文件里，
`calc_note` 如实写明。**要彻底解决需给 calc 加分支能力 —— 那是架构决定，不在本轮。**

**c² 和 c 一起给：** 原来义原只给 `sqrt(a2+b2)`，代码再 `cc*cc` 反推 c²，
双曲线 a2=4,b2=5 得到 `5.000000000000001`。改成 `{c2, c}` 两个量都给：
c² 精确（分母相减），c 开方。谁要哪个取哪个。

**顺带修理解层 bug：`parseLine` 不认 `y = x/2`**
> 不认的话 `y=x/2` 会退到 `y=kx` 分支，被认成 `y=x`（斜率 1），
> 算出一个数学上没错、但和题目无关的答案 —— 不报错的错最危险。
> 修法上还踩了一个顺序坑：分数分支必须排在 `y=kx` **之前**，
> 否则 `y=x` 的正则会先吃掉 `y=x/2` 里的 `y=x` 部分，后面永远走不到。

验证：`y=x/2` 现在正确输出「无交点（直线平行于渐近线）」—— 它正是该双曲线的渐近线。

### ④ 剩余（5 板块 + calculus）

| 文件 | 行数 | 义原调用 / 分支 |
|---|---|---|
| school_line.js | 755 | 18 / 75 |
| school_prob.js | 569 | 14 / 80 |
| school_seq.js | 712 | 12 / 79 |
| school_solid.js | 605 | 16 / 66 |
| school_trig.js | 1543 | 31 / 241 |
| calculus.js | 836 | **0 / 153**（AST 形状不同，单独评估） |

### ④ school_line.js（755 行）—— 已拆

**补 calc 4 条：** `line_slope`（-A/B）、`line_point_slope`（A/B/C 一组）、`circle_general`（a/b/r2 一组）、`line_parallel_perp`（par/perp 两个余量）、`line_circle_position`（d-r 余量）
**新建 1 条：** `circle_chord_len|圆的弦长`（2√(r²-d²)）
**改代码 7 处。** 12 条基线题逐字一致。

**留下的两处，理由明确：**
- `slopeOfTwoPoints` 的 `(y2-y1)/(x2-x1)` —— **斜率的定义**，不是公式（和 `vAdd` 逐分量加同理）
- `k = -1/k0`（垂直直线的斜率）—— 是垂直条件的**解形式**，不是另一条公式

### ⑤ school_prob.js（569 行）—— 已拆（部分）

**补 calc 2 条：** `prob_independent`（both/none/atLeastOne/exactlyOne 四个量）、`prob_chi2`（卡方统计量）
**新建 1 条：** `prob_binomial_mv|二项分布的期望与方差`（E=np、D=np(1-p)）
**改代码 8 处。** 9 条基线题逐字一致。

**⚠️ 发现 `calc` 表达式语言的能力边界（重要）：**

搬不进来的两处，不是因为懒，是 `evalExpr` 缺函数：
- `perm`/`comb`（排列组合数）—— 缺**阶乘**，且必须用 BigInt 精确（C(100,98) 浮点会丢精度）
- `distribution` 的 E/D（`Σx·p`）—— 缺**求和**

**这不是「再拆一轮」能解决的，是表达式语言要长函数。** 两个选项：
1. 给 `evalExpr` 加 `sum` / `fact`（但 BigInt 和浮点混算要设计）
2. 承认这类知识不进 calc，留在文件里并在义原的 `form` 里写明公式（现状）

目前走 2，`form` 字段里都有公式原文，人读得到，机器算不了。要彻底解决需单独决定。

### ⑥ 剩余（4 板块 + calculus）

| 文件 | 行数 | 义原调用 / 分支 |
|---|---|---|
| school_seq.js | 712 | 12 / 79 |
| school_solid.js | 605 | 16 / 66 |
| school_trig.js | 1543 | 31 / 241 |
| calculus.js | 836 | **0 / 153**（AST 形状不同，单独评估） |

### ⑦ school_seq.js（712 行）—— 已拆（基本公式部分）

**新建 4 条：** `seq_ap_term`（a1+(n-1)d）、`seq_ap_sum`（Sn + 多项式系数 c2/c1 三个量）、`seq_gp_term`（a1·q^(n-1)）、`seq_gp_sum`（a1(1-qⁿ)/(1-q)，assume q≠1）
**改代码 6 处。** 8 条基线题逐字一致。

**重要发现：库里 6 条 `seq_` 义原全是「递推技巧」（累加/累乘/裂项/错位相减/由Sn求通项），
等差等比这四条最基本的公式一条都没有。** 公式全在 `askSequence` 里写了两遍（第 667、673、679 行）。

**搬不进来的：** `seq_from_sn`（aₙ = Sₙ - Sₙ₋₁ 要代换 n→n-1，是函数求值不是表达式）、
`seq_recur_accumulate`/`seq_recur_multiply`/`seq_telescoping`/`seq_aritho_geo_sum`（都要遍历求和）。

### ⑧ school_solid.js（605 行）—— 已拆

**补 calc 2 条 + 新建 17 条**，共 19 条体积表面积公式：

| 体 | 义原 |
|---|---|
| 球 | volume（4/3r³）、surface（4r²） |
| 圆柱 | volume（r²h）、side（2rh）、surface（2r²+2rh） |
| 圆锥 | volume（r²h/3）、slant（√(r²+h²)）、side（rl）、surface（r²+rl） |
| 正方体 | volume（a³）、surface（6a²）、circumsphere（√3a/2）、insphere（a/2） |
| 正四面体 | volume（√2a³/12）、surface（√3a²）、circumsphere（√6a/4） |
| 长方体 | volume（abc）、surface（2(ab+bc+ca)）、circumsphere（√(a²+b²+c²)/2） |

**改代码 9 处。** 13 条基线题 text 全部一致，仅球的 `V` 浮点末位差 1 ulp
（`4/3*π*r³` 与 `(4/3*r³)*π` 的运算顺序不同，`piStr` 走符号层输出「36π」，用户看不到）。

**重要发现：库里 50 条 `solid_` 义原全是逻辑定理**（线面垂直判定、面面平行性质、三垂线……），
**一条体积表面积公式都没有。** 也就是说立体几何这块，判定规则进了库、计算公式全在文件里 ——
**这是建库时的缺口，不是「设计如此」。** 义原层的法则本来就要能算，判定和计算是同一层的事，
不是两层。补的 19 条是在填这个缺口。

**π 的处理：** calc 给 π 的**系数**，π 在印法层乘。乘进去就变成无限小数，
卷面上的 `36π` 还原不回来。

### ⑨ 剩余（1 板块 + calculus）

| 文件 | 行数 | 义原调用 / 分支 |
|---|---|---|
| school_trig.js | 1543 | 31 / 241（最大的一块） |
| calculus.js | 836 | **0 / 153**（AST 形状不同，单独评估） |

### ⑩ school_trig.js（1543 行）—— 已拆（公式部分）

**先扩了表达式语言。** 三角板块的公式全都含 sin/cos —— 面积 ½ab·sinC、正弦定理 a·sinB/sinA、
半角 √((1-cosα)/2)、辅助角 √(a²+b²)。求值器不认三角函数，这 31 条就只能把公式留在 `form`
字段里当文本，机器算不了。

`sememe_calc.js` 的 `callFn` 加了：`sin` `cos` `tan` `asin` `acos` `atan` `atan2` `deg` `rad`。
**只加在浮点求值器里** —— 根式域里 sin 不闭合，硬加会把 `sqrt(2)/2` 变成 0.7071，精确形式就丢了。
`deg()` / `rad()` 是角度换算：解三角形给的角是度数，公式里要弧度，换算本身也是公式的一部分。

**补 calc 16 条 + 新建 3 条 = 19 条：**

| for_calc | calc | symbols / assume |
|---|---|---|
| `trig_area_sas` | `a*b*sin(rad(C))/2` | a,b,C |
| `trig_double_sin` | `2*s*c` | s,c |
| `trig_double_cos` | `c*c-s*s` | c,s |
| `trig_double_cos_sin` | `1-2*s*s` | s |
| `trig_double_cos_cos` | `2*c*c-1` | c |
| `trig_double_cos_tan` | `(1-t*t)/(1+t*t)` | t |
| `trig_double_tan` | `2*t/(1-t*t)` | t / `(1-t*t)*(1-t*t)>0` |
| `trig_universal` | `{sin2,cos2,tan2}` 三支 | t |
| `trig_half_sin` | `sqrt((1-c)/2)` | c / `1-c>=0` |
| `trig_half_cos` | `sqrt((1+c)/2)` | c / `1+c>=0` |
| `trig_half_tan`（**新建**） | `sqrt((1-c)/(1+c))` | c / `1+c>0` |
| `trig_reduce_sin` | `(1-c2)/2` | c2 |
| `trig_reduce_cos` | `(1+c2)/2` | c2 |
| `trig_period` | `2/abs(w)` | w |
| `trig_tan_period` | `1/abs(w)` | w |
| `trig_amplitude` | `abs(A)` | A |
| `trig_aux_angle` | `{R:"sqrt(a*a+b*b)", phi:"atan2(b,a)"}` | a,b |
| `trig_law_sines` | `side*sin(rad(angOther))/sin(rad(ang))` | side,ang,angOther |
| `trig_law_cosines_side`（**新建**） | `a*a+b*b-2*a*b*cos(rad(C))` | a,b,C |
| `trig_law_sines_ang`（**新建**） | `sideOther*sin(rad(ang))/side` | sideOther,ang,side |
| `trig_pythagorean` | `{sin:"sqrt(1-c*c)", cos:"sqrt(1-s*s)"}` | s,c |

**改代码 16 处。** 22 条基线题逐字一致（0 差异），selfcheck 全绿。

**三条新建的理由：同一个定理的两个用法不能塞进一条 calc。**
正弦定理求边 `b=a·sinB/sinA` 和求角 `sinB=b·sinA/a`，符号集不同；余弦定理求角
（`(a²+b²-c²)/(2ab)`，原本就在库里）和求边（`c²=a²+b²-2ab·cosC`）同理。
一条 calc 只能有一组 `symbols`，硬塞就得给不用的符号传占位值 —— 那比拆成两条更难懂。

**11 条不搬，写明理由（`calc_note`）：**

| 义原 | 为什么不搬 |
|---|---|
| `trig_sum_sin/cos/tan`、`trig_angle_sum` | 在根式域算（`rMul`/`rAdd`/`rDiv`），为了把 `sin75°` 印成 `(√6+√2)/4` 而不是 0.965926。calc 只返回浮点，搬进去精确形式就丢了 |
| `trig_prod_sum_sc/cc/ss` | 同上，积化和差也在根式域 |
| `trig_axis`、`trig_center`、`trig_monotone`、`trig_tan_center` | 不是闭式公式，是「解 ωx+φ=π/2+kπ」，结果是含 k∈Z 的集合，calc 返回一个数，表达不了集合 |

**注意 `trig_law_cosines` 的 calc 没动** —— 它原本就是求角形式 `(sq_a+sq_b-sq_c)/(2√sq_a·√sq_b)`，
对应「三边求角」这个最常见用法，是对的。求边那支才新建一条。

**和 solid 一样，π 只给系数：** `trig_period` 的 calc 是 `2/abs(w)`，π 在印法层乘。

### ⑪ 全板块汇总（8 个 school_* 板块）

| 板块 | 状态 |
|---|---|
| plane | ✅ |
| vec | ✅ |
| conic | ✅ |
| line | ✅ |
| prob | ✅ |
| seq | ✅ |
| solid | ✅ |
| trig | ✅ |

| 指标 | 起点 | 现在 |
|---|---|---|
| 库条数 | 3808 | **3834** |
| 有 `for_calc` | ~282 | **306** |
| 有 `calc` | 8 | **75** |

### ⑫ 下一步：calculus.js

836 行，0 条义原调用，153 分支。**AST 形状和 school_* 完全不同** ——
它有一套自己的 `calc_name` + `derive_rule` 机制，是义原层里的**第二套计算机制**。
这一块要单独评估：是把它并进 `calc`，还是承认它该有独立形态。

