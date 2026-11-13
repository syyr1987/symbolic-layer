# 架构

**这份图是从代码里 `grep import` 抽出来的，不是凭印象画的。**

2026-11-13 实测：49 个核心 `.js`，其中 37 个有互相依赖。

---

## 分层

```mermaid
graph TD
  subgraph L0["第 0 层 · 无 js 依赖（只读数据或纯算法）"]
    loader[loader.js<br/>加载 core/*.json]
    reason[reason.js<br/>义原运算]
    qty[qty.js<br/>量词/区间]
    calculus[calculus.js<br/>微积分]
    prove[prove.js<br/>反向链证明]
  end

  subgraph L1["第 1 层 · 算法"]
    refute[refute.js<br/>反证]
    solid[solid_prove.js<br/>立体几何事实生成]
    exact[exact_num.js<br/>精确数]
    semlaw[sememe_law.js<br/>法则集]
    solve[solve.js<br/>方程]
  end

  subgraph L2["第 2 层 · 验证"]
    oracle[oracle.js<br/>闭包校验]
    closure[closure.js<br/>前向闭包]
  end

  subgraph L3["第 3 层 · 表达"]
    chain[chain.js<br/>推理链]
    say[say.js<br/>人话渲染]
  end

  subgraph L4["第 4 层 · 编排"]
    infer[infer.js<br/>推理器]
    school[school.js<br/>学科路由]
    schools["school_solid / _trig / _plane<br/>_prob / _seq / _vec / _conic"]
  end

  L0 --> L1 --> L2 --> L3 --> L4

  prove --> refute
  prove --> solid
  solid --> oracle
  oracle --> closure
  closure --> school_solid
  chain --> say
  say --> infer
```

---

## 各层职责

| 层 | 职责 | 关键约束 |
|---|---|---|
| **L0** | 不依赖任何其他 js。要么读数据（`loader`），要么是纯算法（`prove`） | 必须能单独跑，不许偷偷 import 上层 |
| **L1** | 在 L0 基础上做具体算法 | 可以组合多个 L0 |
| **L2** | 验证 L1 的产出 | `oracle` 必须独立于 `closure`，否则自己验自己 |
| **L3** | 把符号结果翻成人话 | 不许引入新事实，只表达已有事实 |
| **L4** | 识别题目、路由到对应学科、组织流程 | 不许写算法，只调度 |

**L2 的独立性是硬要求。** `oracle.js` 依赖 `solid_prove.js`（要坐标做几何判定），但不依赖 `closure.js`（要验的对象）。**验的人不能是造的人。**

---

## 一道题怎么走完

以「正方体 ABCD-A₁B₁C₁D₁ 中，求证 AC ⊥ BD」为例：

```
① 识别图形
   school_solid.js / parseShape()
   → { kind: 'cube', lower: 'ABCD', upper: 'A1B1C1D1' }

② 生成结构事实
   solid_prove.js: factsFromShape('cube') → CUBE
   CUBE 是模块加载时就算好的：structureFacts(SHAPES.cube.points, {edges, withSq:true})
   → 平面、线面、交线、四边形性质、sq、tri

③ 反向链搜索
   prove.js: prove('perp_ll(AC,BD)', CUBE, laws)
   laws 来自 core/sememes.json 的 entries，按 for_calc 前缀 'solid_' 过滤（45 条）
   → 递归拆目标，找能推出它的法则，直到命中已知事实

④ 闭包校验（独立路径）
   oracle.js: verifyClosure()
   → 用坐标独立算一遍，比对闭包里的每条关系谓词

⑤ 表达
   say.js / renderProof()
   → 人话 + 推理链
```

**③ 和 ④ 是两条独立路径。** 这是这套东西唯一比 JGEX 强的地方——它有证明器，没有独立校验器。

---

## 三个核心数据文件

| 文件 | 大小 | 内容 | 谁读 |
|---|---|---|---|
| `core/sememes.json` | 1.2M / 3617 条 | 义原 + 法则（`entries` 下） | `prove.js: lawsFrom`、`closure.js` |
| `core/closure.json` | 0.22M | 预计算闭包 | `closure.js: loadClosure` |
| `core/sememe_index.json` | 11M | 义原索引 | `loader.js` |

**`sememes.json` 顶层是 8 个元数据键**（`block`/`version`/`depends`/`kind`/`source`/`note`/`count`/`entries`），**法则在 `entries` 里**。传错整个对象给 `lawsFrom` 会返回 0 条——这个坑踩过一次。

---

## 已知断点

| 位置 | 问题 | 影响 |
|---|---|---|
| `prove.js` 反向链 | 约 49% 的目标证不出 | 四棱锥 3 道题新旧版都失败 |
| `oracle.js` | 只校验 6 个关系谓词 | `sq`/`ang`/`ang_right`/`ang_tri_sum`/`ang_comp2` 全在盲区 |
| `closure.js` pyramid | 9 个缺口，全是循环依赖 | 需要代数层（坐标/向量），规则推不动 |
| `lawApplies` | `kind==='cube' && t==='square'` 硬编码 | 语义混乱，但目前不影响 |
| `askSolid` | 只认 cube | 棱锥/长方体走不通 |

**「盲区」比「失败」危险。** 失败会报错，盲区不会——它安静地放过错误答案。

---

## 死代码（待清理，需批准）

`rectFacts`（216 行）、`squareFacts`（227 行）、`isSquareFace`（363 行）——无调用方，只在注释里被提及。

`faceLines` / `facePoints` / `meetsOf` 仍在用，不能删。

---

## 怎么验证改动

```bash
node selfcheck.mjs          # 三图形闭包 + oracle，必须全绿
node tools/check_rules.mjs  # 目录纪律，硬违规必须为 0
```

基线（2026-11-13）：

```
cube   闭包 1802   oracle 1600 项：错 0  缺口 0
cuboid 闭包 1602   oracle 1600 项：错 0  缺口 0
pyramid 闭包 212   oracle 178 项：错 0  缺口 9
总错误数：0
```
