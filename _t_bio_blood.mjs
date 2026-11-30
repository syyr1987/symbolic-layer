/**
 * _t_bio_blood.mjs —— 第四单元第四章「人体内物质的运输」验收测试
 *
 * 真题 30 道（V01~V30，全部带出处）+ 换皮 13 道（U01~U13）
 * 换皮测试的用意：把题面换掉，看是「会判」还是「背题面」。
 */

import { solveBlood } from './bio/blood_solver.mjs';

/* ══════════════════════════════════════════════════════════════
   真题 30 道
   ══════════════════════════════════════════════════════════════ */

const REAL = [
  /* ── 血液成分与功能 ── */
  {
    id: 'V01', type: 'bloodComponent', want: 'B',
    src: '2024·辽宁·中考',
    stem: '人体血液的组成（成分）中，能吞噬病菌的是（ ）',
    opts: ['A. 血浆', 'B. 白细胞', 'C. 红细胞', 'D. 血小板'],
  },
  {
    id: 'V02', type: 'bloodCount', want: 'A',
    src: '2024·天津·中考',
    stem: '据某人血常规检查报告单（示部分内容），判断此人可能患有（ ） 项目 测定值 参考值 白细胞 4.8×109/L （3.5～9.5）×109/L 红细胞 3.59×1012/L （4.3～5.8）×1012/L 血小板 1.4×1011/L （1.25～3.5）×1011/L',
    opts: ['A. 贫血', 'B. 炎症', 'C. 血栓', 'D. 凝血障碍'],
  },
  {
    id: 'V03', type: 'pickFalse', want: 'C',
    src: '2023·重庆·中考',
    stem: '下列关于血液的叙述，错误的是（ ）',
    opts: [
      'A. 血液有运输功能，还有防御和保护作用',
      'B. 红细胞有运输氧气的功能',
      'C. 血液由血浆和红细胞构成',
      'D. 白细胞能吞噬入侵的病菌',
    ],
  },
  {
    id: 'V04', type: 'bloodComponent', want: 'B',
    src: '2026·辽宁辽阳·一模',
    stem: '某急性阑尾炎患者的血常规化验结果中，明显高于正常值的是（ ）',
    opts: ['A. 红细胞', 'B. 白细胞', 'C. 血小板', 'D. 血浆'],
  },
  {
    id: 'V05', type: 'bloodComponent', want: 'D',
    src: '2026·辽宁大连·一模',
    stem: '血液中有止血和加速凝血作用的是（ ）',
    opts: ['A. 血清', 'B. 红细胞', 'C. 白细胞', 'D. 血小板'],
  },
  {
    id: 'V06', type: 'pickFalse', want: 'B',
    src: '2024·山东聊城·中考',
    stem: '小丽同学经常精神不振、感觉疲劳、头晕，她去医院进行了血常规化验，化验单显示白细胞数值是 7×109个/L（4～10×109个/L）、红细胞数值是 2.8×1012个/L（3.5～5.0×1012个/L）、血红蛋白数值是 90 g/L（110～150 g/L），已知小丽的血型为 A 型。下列说法错误的是（ ）',
    opts: [
      'A. 红细胞数量偏低，小丽可能患有贫血症',
      'B. 没有同型血的紧急情况下，可以大量输入O型血',
      'C. 白细胞数量正常，小丽不患有炎症',
      'D. 血红蛋白数量偏低，建议小丽同学多吃一些富含铁和蛋白质的食物',
    ],
  },
  {
    id: 'V07', type: 'hemoglobin', want: 'A',
    src: '课本·七下 p.53 编',
    stem: '血红蛋白的特性是（ ）',
    opts: [
      'A. 在含氧高的地方容易与氧结合，在含氧低的地方容易与氧分离',
      'B. 在含氧高的地方容易与氧分离，在含氧低的地方容易与氧结合',
      'C. 在任何地方都与氧结合，不分离',
      'D. 只运输二氧化碳，不运输氧',
    ],
  },
  {
    id: 'V08', type: 'bloodComponent', want: 'A',
    src: '2025·湖南·中考',
    stem: '某人皮下毛细血管溢血，不易凝血，出现淤点。此人血液检验报告单中偏离正常值范围的成分可能是（ ）',
    opts: ['A. 血小板', 'B. 红细胞', 'C. 白细胞', 'D. 血红蛋白'],
  },

  /* ── 血管 ── */
  {
    id: 'V09', type: 'vesselIdentify', want: 'B',
    src: '2024·天津·中考',
    stem: '输液时，针头一般插入的是手背上的「青筋」，这里所说的「青筋」是指（ ）',
    opts: ['A. 动脉', 'B. 静脉', 'C. 毛细血管', 'D. 神经'],
  },
  {
    id: 'V10', type: 'vesselIdentify', want: 'A',
    src: '2023·江苏镇江·中考',
    stem: '用手触摸颈部侧方，能感受到的血管「跳动」，称为脉搏。能出现脉搏现象的血管是（ ）',
    opts: ['A. 动脉', 'B. 静脉', 'C. 毛细血管', 'D. 淋巴管'],
  },
  {
    id: 'V11', type: 'pickFalse', want: 'D',
    src: '课本·七下 p.57~59 编',
    stem: '关于三种血管的叙述，错误的是（ ）',
    opts: [
      'A. 动脉管壁较厚，弹性大，血流速度快',
      'B. 毛细血管管壁只由一层扁平上皮细胞构成，只允许红细胞单行通过',
      'C. 静脉管壁较薄，弹性较小，四肢静脉内有静脉瓣',
      'D. 动脉内流动脉血，静脉内流静脉血',
    ],
  },
  {
    id: 'V12', type: 'pickFalse', want: 'D',
    src: '课本·七下 p.58 编',
    stem: '关于毛细血管的叙述，错误的是（ ）',
    opts: [
      'A. 数量最多，分布最广',
      'B. 管壁只由一层扁平上皮细胞构成',
      'C. 内径很小，只允许红细胞单行通过',
      'D. 血流速度最快，便于物质交换',
    ],
  },
  {
    id: 'V13', type: 'vesselIdentify', want: 'B',
    src: '课本·七下 p.58 编',
    stem: '在手臂上输液时，医生要先用乳胶管把手臂捆扎起来，针刺入的隆起血管是（ ）',
    opts: ['A. 动脉', 'B. 静脉', 'C. 毛细血管', 'D. 淋巴管'],
  },
  {
    id: 'V14', type: 'vesselOf', want: 'B',
    src: '课本·七下 p.58 编',
    stem: '静脉的主要作用是（ ）',
    opts: [
      'A. 把血液从心脏送到身体各部分',
      'B. 把血液从身体各部分送回心脏',
      'C. 便于血液与组织细胞进行物质交换',
      'D. 防止血液倒流，加快血流速度',
    ],
  },

  /* ── 心脏与循环 ── */
  {
    id: 'V15', type: 'heartChamber', want: 'B',
    src: '2025·黑龙江绥化·中考',
    stem: '在心脏结构中，体循环的起点是（ ）',
    opts: ['A. 左心房', 'B. 左心室', 'C. 右心房', 'D. 右心室'],
  },
  {
    id: 'V16', type: 'heartChamber', want: 'D',
    src: '2025·四川资阳·中考',
    stem: '我国自主研制的「中国心」是世界上最小的第三代全磁悬浮式人工心脏，重量不到 180 克。如果要为心力衰竭患者提供体循环的动力，则「中国心」的安装位置应紧贴心脏的（ ）',
    opts: ['A. 左心房', 'B. 右心室', 'C. 右心房', 'D. 左心室'],
  },
  {
    id: 'V17', type: 'pickFalse', want: 'B',
    src: '2025·四川成都·中考',
    stem: '许多校园里安装有自动体外除颤器（AED），如果有人出现心脏骤停，应立即使用AED进行急救。下列关于心脏的叙述，错误的是（ ）',
    opts: [
      'A. 心脏四个腔的壁最厚的是左心室',
      'B. 心室收缩使血液由静脉离开心脏',
      'C. 心肌收缩和舒张形成心脏的搏动',
      'D. 心脏是推动血液运输的动力器官',
    ],
  },
  {
    id: 'V18', type: 'heartChamber', want: 'A',
    src: '课本·七下 p.62 编',
    stem: '与左心室相连的血管是（ ）',
    opts: ['A. 主动脉', 'B. 肺动脉', 'C. 肺静脉', 'D. 上腔静脉'],
  },
  {
    id: 'V19', type: 'bloodKind', want: 'B',
    src: '课本·七下 p.64 编',
    stem: '肺动脉内流的是（ ）',
    opts: ['A. 动脉血', 'B. 静脉血', 'C. 动脉血和静脉血混合', 'D. 无法确定'],
  },
  {
    id: 'V20', type: 'bloodKind', want: 'A',
    src: '课本·七下 p.64 编',
    stem: '肺静脉内流的是（ ）',
    opts: ['A. 动脉血', 'B. 静脉血', 'C. 动脉血和静脉血混合', 'D. 无法确定'],
  },
  {
    id: 'V21', type: 'circuitPath', want: 'C',
    src: '课本·七下 p.63 编',
    stem: '体循环的终点是（ ）',
    opts: ['A. 左心房', 'B. 左心室', 'C. 右心房', 'D. 右心室'],
  },
  {
    id: 'V22', type: 'circuitPath', want: 'D',
    src: '课本·七下 p.64 编',
    stem: '肺循环的起点是（ ）',
    opts: ['A. 左心房', 'B. 左心室', 'C. 右心房', 'D. 右心室'],
  },
  {
    id: 'V23', type: 'circuitPath', want: 'B',
    src: '2026·新疆·中考',
    stem: '异氟烷是一种气体麻醉药，经呼吸道由肺部进入血液，该药物最先到达的心脏腔室是（ ）',
    opts: ['A. 右心房', 'B. 左心房', 'C. 右心室', 'D. 左心室'],
  },
  {
    id: 'V24', type: 'pickFalse', want: 'A',
    src: '2023·四川遂宁·中考',
    stem: '某人腹部疼痛，经医生检查后确诊为肠炎。打点滴治疗后，医生嘱咐要注意饮食。下列有关说法错误的是（ ）',
    opts: [
      'A. 抽血化验，会发现血液红细胞数量增多',
      'B. 打点滴时，是通过静脉将药物输入体内',
      'C. 药物到达发炎部位，需要经过心脏2次',
      'D. 该患者应该吃些易于消化和吸收的食物',
    ],
  },

  /* ── 输血与血量 ── */
  {
    id: 'V25', type: 'transfuse', want: 'B',
    src: '2024·山东宁阳·质检',
    stem: '下列关于输血与血型的说法不正确的是（ ）',
    opts: [
      'A. 安全输血应以输同型血为原则',
      'B. 由于血库缺乏AB型血，为即时救治AB型血的烧伤患者，可快速地输入大量的A型或B型血',
      'C. 根据「缺什么补什么」的原则，对于烧伤患者可以只输入血浆成分',
      'D. 我国实行无偿献血制度，提倡18~55周岁的健康公民自愿献血',
    ],
  },
  {
    id: 'V26', type: 'transfuse', want: 'A',
    src: '课本·七下 p.69 编',
    stem: '安全输血应以输入什么血为原则（ ）',
    opts: ['A. 同型血', 'B. O型血', 'C. AB型血', 'D. 任意血型'],
  },
  {
    id: 'V27', type: 'transfuse', want: 'B',
    src: '课本·七下 p.69 编',
    stem: 'AB型血的人可以接受哪些血型的血（ ）',
    opts: ['A. 只能接受AB型', 'B. 任何血型', 'C. 只能接受O型', 'D. 只能接受A型和B型'],
  },
  {
    id: 'V28', type: 'bloodVolume', want: 'A',
    src: '2025·江苏苏州·中考',
    stem: '一般来说，人体内的血液量占体重的（ ）',
    opts: ['A. 7%~8%', 'B. 1%~2%', 'C. 20%~25%', 'D. 50%~60%'],
  },
  {
    id: 'V29', type: 'bloodVolume', want: 'B',
    src: '课本·七下 p.69 编',
    stem: '一个体重 50 千克的人，体内血量大约是多少毫升（ ）',
    opts: ['A. 2500~3000 毫升', 'B. 3500~4000 毫升', 'C. 4500~5000 毫升', 'D. 5000~6000 毫升'],
  },
  {
    id: 'V30', type: 'judge', want: '×',
    src: '课本·七下 p.64 编',
    claim: '动脉里流动脉血，静脉里流静脉血',
    opts: [],
  },
];

/* ══════════════════════════════════════════════════════════════
   换皮测试 13 道
   ══════════════════════════════════════════════════════════════ */

const SHIFTED = [
  {
    id: 'U01', type: 'bloodComponent', want: 'C',
    src: '换皮·血液功能',
    stem: '下列不属于血液功能的是（ ）',
    opts: ['A. 运输氧和养料', 'B. 防御和保护', 'C. 进行气体交换', 'D. 运输体内产生的废物'],
  },
  {
    id: 'U02', type: 'bloodComponent', want: 'B',
    src: '换皮·化验单',
    stem: '某人化验单显示白细胞数量明显高于正常值，最可能是身体出现了（ ）',
    opts: ['A. 贫血', 'B. 炎症', 'C. 血栓', 'D. 凝血障碍'],
  },
  {
    id: 'U03', type: 'vesselIdentify', want: 'A',
    src: '换皮·切脉',
    stem: '中医切脉时手指感受到的搏动，来自哪种血管（ ）',
    opts: ['A. 动脉', 'B. 静脉', 'C. 毛细血管', 'D. 淋巴管'],
  },
  {
    id: 'U04', type: 'vesselIdentify', want: 'B',
    src: '换皮·压脉带',
    stem: '输液时用压脉带扎紧上臂，手背隆起的血管是（ ）',
    opts: ['A. 动脉', 'B. 静脉', 'C. 毛细血管', 'D. 神经'],
  },
  {
    id: 'U05', type: 'pickFalse', want: 'D',
    src: '换皮·三种血细胞',
    stem: '关于血细胞，叙述错误的是（ ）',
    opts: [
      'A. 红细胞数量最多，成熟后没有细胞核',
      'B. 白细胞体积最大，有细胞核',
      'C. 血小板最小，没有细胞核，能止血凝血',
      'D. 三种血细胞中只有红细胞有用，白细胞和血小板都不参与防御',
    ],
  },
  {
    id: 'U06', type: 'bloodKind', want: 'A',
    src: '换皮·主动脉',
    stem: '主动脉里流的是什么血（ ）',
    opts: ['A. 动脉血', 'B. 静脉血', 'C. 混合血', 'D. 无法确定'],
  },
  {
    id: 'U07', type: 'bloodKind', want: 'B',
    src: '换皮·肺动脉',
    stem: '肺动脉里流的是什么血（ ）',
    opts: ['A. 动脉血', 'B. 静脉血', 'C. 混合血', 'D. 无法确定'],
  },
  {
    id: 'U08', type: 'heartChamber', want: 'B',
    src: '换皮·右心室连管',
    stem: '与右心室相连的血管是（ ）',
    opts: ['A. 主动脉', 'B. 肺动脉', 'C. 肺静脉', 'D. 下腔静脉'],
  },
  {
    id: 'U09', type: 'transfuse', want: 'B',
    src: '换皮·AB型受血',
    stem: 'AB型血的人可以接受哪些血型的血（ ）',
    opts: ['A. 只能AB型', 'B. 任何血型', 'C. 只能O型', 'D. 只能A型'],
  },
  {
    id: 'U10', type: 'bloodVolume', want: 'C',
    src: '换皮·体重60千克',
    stem: '一个体重 60 千克的人，体内血量大约是多少毫升（ ）',
    opts: ['A. 3000~3500 毫升', 'B. 3500~4000 毫升', 'C. 4200~4800 毫升', 'D. 6000~7000 毫升'],
  },
  {
    id: 'U11', type: 'judge', want: '×',
    src: '换皮·血红蛋白方向',
    claim: '血红蛋白在含氧低的地方容易与氧结合',
    opts: [],
  },
  {
    id: 'U12', type: 'judge', want: '√',
    src: '换皮·静脉瓣',
    claim: '四肢静脉的内表面具有防止血液倒流的静脉瓣',
    opts: [],
  },
  {
    id: 'U13', type: 'judge', want: '√',
    src: '换皮·室壁厚薄',
    claim: '左心室的壁比右心室的壁厚',
    opts: [],
  },
];

/* ══════════════════════════════════════════════════════════════
   跑测
   ══════════════════════════════════════════════════════════════ */

function run(list, tag) {
  console.log(`\n══ ${tag} ══\n`);
  let right = 0, doubt = 0, wrong = 0;
  const doubts = [], fails = [];

  for (const c of list) {
    let r = null;
    try { r = solveBlood(c); } catch (e) { r = { ans: null, chain: [`抛异常：${e.message}`] }; }
    const got = r ? r.ans : null;
    let mark;
    if (got === c.want) { right++; mark = '✔'; }
    else if (got === null) { doubt++; mark = '疑'; doubts.push({ c, r }); }
    else { wrong++; mark = '✘'; fails.push({ c, got, r }); }
    console.log(`${mark} ${c.id} [${String(c.type).padEnd(15)}] 期望 ${String(c.want).padEnd(3)} 实得 ${String(got ?? '疑').padEnd(3)}  ${c.src}`);
  }

  const answered = right + wrong;
  console.log(`\n── ${tag}汇总 ──`);
  console.log(`硬答 ${answered}：对 ${right}，错 ${wrong}，硬答正确率 ${answered ? (right / answered * 100).toFixed(1) : '0.0'}%`);
  console.log(`报疑 ${doubt}，覆盖率 ${(answered / list.length * 100).toFixed(1)}%`);

  for (const f of fails) {
    console.log(`\n✘ ${f.c.id} 期望 ${f.c.want} 实得 ${f.got}  ${String(f.c.stem || f.c.claim).slice(0, 70)}`);
    for (const c of f.r.chain) console.log(`    · ${c}`);
  }
  for (const d of doubts) {
    console.log(`\n疑 ${d.c.id} 期望 ${d.c.want}  ${String(d.c.stem || d.c.claim).slice(0, 70)}`);
    for (const c of d.r.chain) console.log(`    · ${c}`);
  }

  return { right, doubt, wrong, total: list.length };
}

const a = run(REAL, '真题');
const b = run(SHIFTED, '换皮测试（判「会判」还是「背题面」）');

const R = a.right + b.right, D = a.doubt + b.doubt, W = a.wrong + b.wrong;
const answered = R + W;
console.log(`\n══ 总计 ══`);
console.log(`硬答 ${answered}：对 ${R}，错 ${W}，硬答正确率 ${answered ? (R / answered * 100).toFixed(1) : '0.0'}%`);
console.log(`报疑 ${D}，总覆盖率 ${(answered / (a.total + b.total) * 100).toFixed(1)}%`);
