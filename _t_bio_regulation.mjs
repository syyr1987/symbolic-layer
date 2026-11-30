/**
 * _t_bio_regulation.mjs —— 第四单元第六章「人体生命活动的调节」验收测试
 *
 * 课本编题 32 道（V01~V32，全部带出处）+ 换皮 14 道（U01~U14）+ 对抗 20 对 + 义原层自检
 * 换皮测试的用意：把题面换掉，看是「会判」还是「背题面」。
 * 对抗测试的用意：同一件事的真假两版，答案必须跟着翻——测的是「真判」还是「匹配关键词」。
 *
 * 题源说明：本章没有拿到成套的中考真题，所以 V 组全部从课本原文编
 * （标「课本·七下 p.xx 编」），不编造年份地区。
 */

import { solveRegulation } from './bio/regulation_solver.mjs';
import {
  VISION_PATH, HEARING_PATH, REFLEX_ARC, NEURON, NERVE_ASSEMBLY,
  BRAIN, ENDOCRINE_GLANDS, HORMONES, GLAND_KINDS, REFLEX_KINDS,
  eyePartOf, earPartOf, brainPartOf, arcStepOf, hormoneOf, glandKindOf, reflexKindOf,
} from './bio/regulation.mjs';

/* ══════════════════════════════════════════════════════════════
   课本编题
   ══════════════════════════════════════════════════════════════ */

const REAL = [
  /* ── 第一节 视觉 ── */
  { id: 'V01', type: 'eyePart', want: 'B', src: '课本·七下 p.78 编',
    stem: '眼球中透明、有弹性、像双凸透镜、能折射光线的结构是：',
    opts: ['A. 角膜', 'B. 晶状体', 'C. 玻璃体', 'D. 视网膜'] },
  { id: 'V02', type: 'vision', want: 'B', src: '课本·七下 p.78 编',
    stem: '外界物体反射来的光线经晶状体等折射后，物像形成的部位是：',
    opts: ['A. 角膜', 'B. 视网膜', 'C. 大脑皮层', 'D. 晶状体'] },
  { id: 'V03', type: 'vision', want: 'C', src: '课本·七下 p.78 编',
    stem: '形成视觉的部位是：',
    opts: ['A. 视网膜', 'B. 视神经', 'C. 大脑皮层的特定区域', 'D. 晶状体'] },
  { id: 'V04', type: 'eyePart', want: 'A', src: '课本·七下 p.78 编',
    stem: '视网膜含有许多对光线敏感的细胞，它的功能是：',
    opts: ['A. 感受光的刺激', 'B. 折射光线', 'C. 保护眼球的内部结构', 'D. 调节晶状体曲度'] },
  { id: 'V05', type: 'judge', want: '√', src: '课本·七下 p.78 编',
    claim: '视网膜上的感光细胞把图像信息通过视觉神经传给大脑的特定区域。', opts: [] },
  { id: 'V06', type: 'judge', want: '×', src: '课本·七下 p.78、p.85 练习1(1)',
    claim: '产生视觉的部位是视网膜。', opts: [] },
  { id: 'V07', type: 'judge', want: '×', src: '课本·七下 p.79~80 编',
    claim: '光线强时瞳孔放大，以增加进入眼内的光量。', opts: [] },

  /* ── 第一节 近视 ── */
  { id: 'V08', type: 'myopia', want: 'B', src: '课本·七下 p.80 编',
    stem: '近视眼的成因是：',
    opts: ['A. 晶状体曲度过小', 'B. 晶状体曲度过大且不易恢复原大小', 'C. 视网膜不能感光', 'D. 玻璃体混浊'] },
  { id: 'V09', type: 'judge', want: '√', src: '课本·七下 p.80 编',
    claim: '近视眼看远处物体时，物像落在视网膜的前方。', opts: [] },
  { id: 'V10', type: 'myopia', want: 'B', src: '课本·七下 p.81 编',
    stem: '近视眼可以通过配戴什么透镜来矫正？',
    opts: ['A. 凸透镜', 'B. 凹透镜', 'C. 平面镜', 'D. 三棱镜'] },
  { id: 'V11', type: 'pickFalse', want: 'D', src: '课本·七下 p.81~82 编',
    stem: '下列做法中，不符合预防近视要求的是：',
    opts: ['A. 读写姿势要正确，眼与书的距离要在 33 厘米左右',
      'B. 看书 1 小时后要休息一会儿，要远眺几分钟',
      'C. 要定期检查视力，认真做眼保健操',
      'D. 为了充分利用时间，可以边走路边看书'] },

  /* ── 第一节 耳 ── */
  { id: 'V12', type: 'hearing', want: 'C', src: '课本·七下 p.84 编',
    stem: '听觉感受器位于耳的哪个结构？',
    opts: ['A. 鼓膜', 'B. 听小骨', 'C. 耳蜗', 'D. 外耳道'] },
  { id: 'V13', type: 'earPart', want: 'B', src: '课本·七下 p.84 编',
    stem: '耳中把声波转成振动的结构是：',
    opts: ['A. 耳郭', 'B. 鼓膜', 'C. 耳蜗', 'D. 听小骨'] },
  { id: 'V14', type: 'hearing', want: 'D', src: '课本·七下 p.84 编',
    stem: '听觉形成的部位是：',
    opts: ['A. 鼓膜', 'B. 耳蜗', 'C. 听觉神经', 'D. 大脑的一定区域'] },
  { id: 'V15', type: 'hearing', want: 'B', src: '课本·七下 p.84 编',
    stem: '遇到巨大声响时，为了保护鼓膜，正确的做法是：',
    opts: ['A. 张大嘴并同时用双手堵住耳朵', 'B. 迅速张开口，使咽鼓管张开',
      'C. 屏住呼吸不动', 'D. 立刻捂住眼睛'] },
  { id: 'V16', type: 'judge', want: '×', src: '课本·七下 p.84 编',
    claim: '噪声只会影响人的情绪，不会影响听觉。', opts: [] },

  /* ── 第一节 其他感觉 ── */
  { id: 'V17', type: 'senseOrgan', want: 'C', src: '课本·七下 p.85 编',
    stem: '能辨别酸、甜、苦、咸的感觉器官是：',
    opts: ['A. 鼻', 'B. 皮肤', 'C. 舌', 'D. 眼'] },
  { id: 'V18', type: 'senseOrgan', want: 'B', src: '课本·七下 p.85 编',
    stem: '能感受外界冷、热、痛、触、压等刺激的器官是：',
    opts: ['A. 鼻', 'B. 皮肤', 'C. 舌', 'D. 耳'] },

  /* ── 第二节 神经系统组成 ── */
  { id: 'V19', type: 'nervousSystem', want: 'C', src: '课本·七下 p.88 编',
    stem: '神经系统的组成是：',
    opts: ['A. 脑和脊髓', 'B. 脑神经和脊神经', 'C. 脑、脊髓和它们发出的神经', 'D. 大脑和小脑'] },
  { id: 'V20', type: 'brainPart', want: 'B', src: '课本·七下 p.88 编',
    stem: '专门调节心跳、呼吸、血压等人体基本生命活动的部位是：',
    opts: ['A. 大脑', 'B. 脑干', 'C. 小脑', 'D. 脊髓'] },
  { id: 'V21', type: 'brainPart', want: 'C', src: '课本·七下 p.88 编',
    stem: '协调运动、维持身体平衡的部位是：',
    opts: ['A. 大脑', 'B. 脑干', 'C. 小脑', 'D. 脊髓'] },
  { id: 'V22', type: 'brainPart', want: 'B', src: '课本·七下 p.90 练习3 原题',
    stem: '有些人的神经系统由于受到过严重的损伤，致使其中的一部分处于死亡或抑制状态，'
      + '他们有心跳、有呼吸，但不能自主活动、没有意识或者意识朦胧，被称做植物人。'
      + '植物人的神经系统可能没有受到损伤的部位是：',
    opts: ['A. 大脑', 'B. 脑干', 'C. 小脑', 'D. 大脑皮层'] },
  { id: 'V23', type: 'judge', want: '√', src: '课本·七下 p.88 编',
    claim: '大脑皮层是调节人体生理活动的最高级中枢。', opts: [] },

  /* ── 第二节 神经元 ── */
  { id: 'V24', type: 'judge', want: '√', src: '课本·七下 p.89 编',
    claim: '神经元是神经系统结构和功能的基本单位。', opts: [] },
  { id: 'V25', type: 'neuron', want: 'B', src: '课本·七下 p.89 编',
    stem: '神经元包括哪两部分？',
    opts: ['A. 细胞体和髓鞘', 'B. 细胞体和突起', 'C. 树突和轴突', 'D. 细胞核和细胞质'] },
  { id: 'V26', type: 'neuron', want: 'A', src: '课本·七下 p.89 编',
    stem: '神经元中主要功能是接受信息的结构是：',
    opts: ['A. 树突', 'B. 轴突', 'C. 神经末梢', 'D. 细胞体'] },
  { id: 'V27', type: 'judge', want: '×', src: '课本·七下 p.89 编',
    claim: '神经元包括细胞体、突起和髓鞘三部分。', opts: [] },

  /* ── 第三节 反射 ── */
  { id: 'V28', type: 'judge', want: '√', src: '课本·七下 p.92 编',
    claim: '反射是人体通过神经系统，对外界或内部的各种刺激所发生的有规律的反应。', opts: [] },
  { id: 'V29', type: 'pickFalse', want: 'D', src: '课本·七下 p.95 练习1 原题',
    stem: '下列各项中，不属于反射的是：',
    opts: ['A. 小狗听到主人呼唤就去吃食物', 'B. 海豚顶球表演',
      'C. 小刚躲开树上掉下来的树枝', 'D. 草履虫游向食物'] },
  { id: 'V30', type: 'pickTrue', want: 'D', src: '课本·七下 p.95 练习2 原题',
    stem: '下列反射中，属于人所特有的是：',
    opts: ['A. 排尿反射', 'B. 眨眼反射', 'C. 膝跳反射', 'D. 谈虎色变'] },
  { id: 'V31', type: 'reflexArc', want: 'C', src: '课本·七下 p.92 编',
    stem: '效应器是由什么组成的？',
    opts: ['A. 肌肉', 'B. 传出神经', 'C. 传出神经的神经末梢与相应的肌肉', 'D. 感受器和传入神经'] },
  { id: 'V32', type: 'judge', want: '√', src: '课本·七下 p.92~93 编',
    claim: '缩手反射的中枢在脊髓，所以人往往先缩手、后感觉到烫。', opts: [] },

  /* ── 第四节 激素 ── */
  { id: 'V33', type: 'gland', want: 'B', src: '课本·七下 p.96 编',
    stem: '内分泌腺与外分泌腺的主要区别是：',
    opts: ['A. 内分泌腺能分泌物质，外分泌腺不能', 'B. 内分泌腺没有导管，外分泌腺有导管',
      'C. 内分泌腺在体内，外分泌腺在体表', 'D. 内分泌腺分泌激素，外分泌腺分泌酶'] },
  { id: 'V34', type: 'judge', want: '×', src: '课本·七下 p.100 练习1(1) 原题',
    claim: '胰腺和胰岛都是内分泌腺。', opts: [] },
  { id: 'V35', type: 'hormoneDisease', want: 'A', src: '课本·七下 p.98 编',
    stem: '侏儒症的病因是：',
    opts: ['A. 幼年时生长激素分泌不足', 'B. 幼年时生长激素分泌过多',
      'C. 胰岛素分泌不足', 'D. 甲状腺激素分泌不足'] },
  { id: 'V36', type: 'hormoneDisease', want: 'B', src: '课本·七下 p.98 编',
    stem: '巨人症的病因是：',
    opts: ['A. 幼年时生长激素分泌不足', 'B. 幼年时生长激素分泌过多',
      'C. 成年后生长激素分泌过多', 'D. 甲状腺激素分泌过多'] },
  { id: 'V37', type: 'hormoneDisease', want: 'C', src: '课本·七下 p.99 编',
    stem: '糖尿病的病因是：',
    opts: ['A. 肾脏病变', 'B. 甲状腺激素分泌不足', 'C. 胰岛素分泌不足', 'D. 生长激素分泌不足'] },
  { id: 'V38', type: 'hormoneDisease', want: 'A', src: '课本·七下 p.99 编',
    stem: '地方性甲状腺肿（大脖子病）的主要原因是：',
    opts: ['A. 食物和饮水中缺碘', 'B. 食物中缺钙', 'C. 胰岛素分泌过多', 'D. 生长激素分泌不足'] },
  { id: 'V39', type: 'neuroHormone', want: 'B', src: '课本·七下 p.100 编',
    stem: '人体的生命活动主要受到什么调节？',
    opts: ['A. 只受神经系统调节', 'B. 主要受神经系统调节，也受激素调节的影响',
      'C. 只受激素调节', 'D. 主要受激素调节，也受神经系统影响'] },
  { id: 'V40', type: 'judge', want: '×', src: '课本·七下 p.100 练习1(2) 原题',
    claim: '人体内的腺体都能分泌激素。', opts: [] },
];

/* ══════════════════════════════════════════════════════════════
   换皮测试
   ══════════════════════════════════════════════════════════════ */

const SHIFTED = [
  { id: 'U01', type: 'judge', want: '×', src: '换皮·视觉部位',
    claim: '只要视网膜上成了像，人就看见了。', opts: [] },
  { id: 'U02', type: 'judge', want: '×', src: '换皮·听觉感受器',
    claim: '听觉感受器是鼓膜里的感觉细胞。', opts: [] },
  { id: 'U03', type: 'judge', want: '√', src: '换皮·近视矫正',
    claim: '把物像从视网膜前面推回视网膜上，需要用到发散透镜。', opts: [] },
  { id: 'U04', type: 'judge', want: '×', src: '换皮·基本单位',
    claim: '神经是神经系统结构和功能的基本单位。', opts: [] },
  { id: 'U05', type: 'judge', want: '×', src: '换皮·效应器',
    claim: '反射弧里的效应器就是那一块负责收缩的肌肉。', opts: [] },
  { id: 'U06', type: 'judge', want: '×', src: '换皮·胰腺',
    claim: '胰腺把分泌物送进消化道，所以胰腺是内分泌腺。', opts: [] },
  { id: 'U07', type: 'judge', want: '×', src: '换皮·反射需神经系统',
    claim: '含羞草被碰后叶片合拢，这也是一种反射。', opts: [] },
  { id: 'U08', type: 'judge', want: '√', src: '换皮·人类特有',
    claim: '与语言文字有关的反射是人类所特有的。', opts: [] },
  { id: 'U09', type: 'judge', want: '×', src: '换皮·缩手顺序',
    claim: '手碰到烫的东西，大脑先判断出烫，手才缩回来。', opts: [] },
  { id: 'U10', type: 'judge', want: '√', src: '换皮·瞳孔',
    claim: '从暗处走到阳光下，瞳孔会变小。', opts: [] },
  { id: 'U11', type: 'judge', want: '×', src: '换皮·脑干',
    claim: '专门调节心跳和呼吸的部位是大脑。', opts: [] },
  { id: 'U12', type: 'judge', want: '×', src: '换皮·树突轴突',
    claim: '树突一般只有一个，负责把信息传出去。', opts: [] },
  { id: 'U13', type: 'judge', want: '×', src: '换皮·巨人症',
    claim: '成年人如果生长激素分泌过多，就会长成巨人。', opts: [] },
  { id: 'U14', type: 'judge', want: '√', src: '换皮·激素特点',
    claim: '激素在血液里含量极低，但对生命活动的调节作用很大。', opts: [] },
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
    try { r = solveRegulation(c); } catch (e) { r = { ans: null, chain: [`抛异常：${e.message}`] }; }
    const got = r ? r.ans : null;
    let mark;
    if (got === c.want) { right++; mark = '✔'; }
    else if (got === null) { doubt++; mark = '疑'; doubts.push({ c, r }); }
    else { wrong++; mark = '✘'; fails.push({ c, got, r }); }
    console.log(`${mark} ${c.id} [${String(c.type).padEnd(13)}] 期望 ${String(c.want).padEnd(3)} 实得 ${String(got ?? '疑').padEnd(3)}  ${c.src}`);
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

const a = run(REAL, '课本编题');
const b = run(SHIFTED, '换皮测试（判「会判」还是「背题面」）');

/* ══════════════════════════════════════════════════════════════
   对抗测试：同一件事的真假两版，答案必须跟着翻
   ──────────────────────────────────────────────────────────────
   换皮测的是「换题面还认不认得出」；对抗测的是另一件事——
   规则到底是「真在判」，还是只在匹配关键词。判法很简单：
   把同一句话的关键词换成相反的说法，如果答案不翻，说明它认的是词不是意思。
   每对必须一真一假，任何一对同真或同假都算失败。
   ══════════════════════════════════════════════════════════════ */

const PAIRS = [
  ['产生视觉的部位是大脑皮层的特定区域。', '产生视觉的部位是视网膜。', '视觉部位'],
  ['物像形成的部位是视网膜。', '物像形成的部位是大脑皮层。', '物像成像部位'],
  ['听觉感受器位于耳蜗。', '听觉感受器位于鼓膜。', '听觉感受器'],
  ['听觉在大脑的一定区域形成。', '听觉在耳蜗形成。', '听觉形成部位'],
  ['近视的物像落在视网膜前方。', '近视的物像落在视网膜后方。', '近视方向'],
  ['近视眼配戴凹透镜矫正。', '近视眼配戴凸透镜矫正。', '近视矫正镜'],
  ['远视眼配戴凸透镜矫正。', '远视眼配戴凹透镜矫正。', '远视矫正镜'],
  ['光线强时瞳孔缩小。', '光线强时瞳孔放大。', '瞳孔明暗'],
  ['神经系统结构和功能的基本单位是神经元。', '神经系统结构和功能的基本单位是神经纤维。', '基本单位'],
  ['神经元包括细胞体和突起两部分。', '神经元包括细胞体、突起和髓鞘三部分。', '神经元组成'],
  ['树突的主要功能是接受信息。', '树突的主要功能是传导信息。', '树突功能'],
  ['轴突一般只有一个。', '轴突一般有多个。', '轴突数量'],
  ['小脑协调运动、维持身体平衡。', '小脑是调节人体生理活动的最高级中枢。', '小脑功能'],
  ['脑干专门调节心跳、呼吸、血压。', '大脑专门调节心跳、呼吸、血压。', '脑干功能'],
  ['效应器由传出神经末梢与相应的肌肉组成。', '效应器就是肌肉。', '效应器组成'],
  ['缩手反射是先缩手、后感觉到烫。', '缩手反射是先感觉到烫、后缩手。', '缩手顺序'],
  ['草履虫游向食物不是反射。', '草履虫游向食物是反射。', '反射需神经系统'],
  ['谈虎色变是人类特有的反射。', '膝跳反射是人类特有的反射。', '人类特有反射'],
  ['内分泌腺没有导管。', '内分泌腺有导管。', '内分泌腺导管'],
  ['胰腺是外分泌腺，胰岛是内分泌腺。', '胰腺和胰岛都是内分泌腺。', '胰腺分类'],
  ['侏儒症是幼年时生长激素分泌不足造成的。', '侏儒症是幼年时生长激素分泌过多造成的。', '侏儒症病因'],
  ['人体内的生命活动主要受神经系统调节，也受激素调节的影响。', '人体内的生命活动只受神经系统调节。', '神经与激素'],
];

console.log('\n══ 对抗测试（同一件事的真假两版，答案必须跟着翻）══\n');
let pairOk = 0, pairBad = 0;
for (const [t, f, tag] of PAIRS) {
  const rt = solveRegulation({ type: 'judge', claim: t, opts: [] });
  const rf = solveRegulation({ type: 'judge', claim: f, opts: [] });
  const gt = rt ? rt.ans : null, gf = rf ? rf.ans : null;
  const good = gt === '√' && gf === '×';
  if (good) pairOk++;
  else pairBad++;
  console.log(`${good ? '✔' : '✘'} ${tag}：真版 ${String(gt ?? '疑')}，假版 ${String(gf ?? '疑')}`);
  if (!good) {
    console.log(`    真版「${t}」`);
    console.log(`    假版「${f}」`);
  }
}
console.log(`\n对抗 ${PAIRS.length} 对：翻对 ${pairOk}，没翻 ${pairBad}`);

/* ══════════════════════════════════════════════════════════════
   义原层自检：结构链、分工表、分类判据
   ══════════════════════════════════════════════════════════════ */

console.log('\n══ 义原层自检 ══\n');
let ok = 0, bad = 0;
function chk(name, cond, detail = '') {
  if (cond) { ok++; console.log(`✔ ${name}`); }
  else { bad++; console.log(`✘ ${name}${detail ? ' —— ' + detail : ''}`); }
}

/* 两条感觉链：终点必须都是大脑 */
chk('视觉链终点是大脑（不是视网膜）', VISION_PATH.steps[VISION_PATH.steps.length - 1].includes('大脑'));
chk('视觉链里视网膜只做「成像 + 换能」', VISION_PATH.steps.includes('视网膜（成像）') && VISION_PATH.steps.includes('感光细胞（转成神经冲动）'));
chk('听觉链终点是大脑', HEARING_PATH.steps[HEARING_PATH.steps.length - 1].includes('大脑'));
chk('听觉链里耳蜗在听小骨之后', HEARING_PATH.steps.indexOf('耳蜗内对声波敏感的感觉细胞') > HEARING_PATH.steps.indexOf('听小骨'));

/* 眼球八件：壁四层 + 内容物四件 */
chk('眼球壁四层', eyePartOf('巩膜').layer === '眼球壁' && eyePartOf('脉络膜').layer === '眼球壁'
  && eyePartOf('虹膜').layer === '眼球壁' && eyePartOf('视网膜').layer === '眼球壁');
chk('内容物四件', eyePartOf('角膜').layer === '内容物' && eyePartOf('晶状体').layer === '内容物'
  && eyePartOf('睫状体').layer === '内容物' && eyePartOf('玻璃体').layer === '内容物');

/* 耳三段：耳蜗必须在内耳 */
chk('耳蜗在内耳', earPartOf('耳蜗').segment === '内耳');
chk('鼓膜和听小骨在中耳', earPartOf('鼓膜').segment === '中耳' && earPartOf('听小骨').segment === '中耳');
chk('耳郭在外耳', earPartOf('耳郭').segment === '外耳');

/* 脑三部分：功能不重样 */
chk('脑三部分功能互不相同', new Set(BRAIN.parts.map(p => p.func)).size === 3);
chk('脑干管基本生命活动', brainPartOf('脑干').func.includes('心跳'));
chk('小脑管平衡', brainPartOf('小脑').func.includes('平衡'));
chk('大脑皮层是最高级中枢', brainPartOf('大脑').func.includes('最高级中枢'));

/* 反射弧五段：顺序固定 */
chk('反射弧五段', REFLEX_ARC.parts.length === 5);
chk('效应器是第 5 段', arcStepOf('效应器').step === 5);
chk('感受器是第 1 段', arcStepOf('感受器').step === 1);

/* 神经元三级组装 */
chk('神经元是基本单位', NEURON.def.includes('基本单位'));
chk('神经元只有两种组成部分', NEURON.parts.length === 2);
chk('三级组装：神经元 → 神经纤维 → 神经', NERVE_ASSEMBLY.length === 3
  && NERVE_ASSEMBLY[0].name === '神经元' && NERVE_ASSEMBLY[2].name === '神经');

/* 腺体分类：胰腺外、胰岛内 */
chk('胰腺是外分泌腺', glandKindOf('胰腺') === 'exocrine');
chk('胰岛是内分泌腺', glandKindOf('胰岛') === 'endocrine');
chk('唾液腺是外分泌腺', glandKindOf('唾液腺') === 'exocrine');
chk('垂体是内分泌腺', glandKindOf('垂体') === 'endocrine');
chk('六种内分泌腺', ENDOCRINE_GLANDS.length === 6);

/* 三种激素：分泌腺不能串 */
chk('生长激素来自垂体', hormoneOf('生长激素').from === '垂体');
chk('甲状腺激素来自甲状腺', hormoneOf('甲状腺激素').from === '甲状腺');
chk('胰岛素来自胰岛', hormoneOf('胰岛素').from === '胰岛');
chk('三种激素来自三个不同的腺体',
  new Set(HORMONES.map(h => h.from)).size === 3);

/* 反射分类：人类特有只有一个判据 */
chk('膝跳反射是简单反射', reflexKindOf('膝跳反射') === 'simple');
chk('望梅止渴是复杂反射', reflexKindOf('望梅止渴') === 'complex');
chk('谈虎色变是人类特有', reflexKindOf('谈虎色变') === 'humanOnly');
chk('人类特有的判据只有语言文字一条',
  REFLEX_KINDS.humanOnly.def.includes('语言文字'));

/* ══════════════════════════════════════════════════════════════
   总计
   ══════════════════════════════════════════════════════════════ */

console.log('\n══ 总计 ══');
const R = a.right + b.right, W = a.wrong + b.wrong, D = a.doubt + b.doubt;
const answered = R + W;
console.log(`硬答 ${answered}：对 ${R}，错 ${W}，硬答正确率 ${answered ? (R / answered * 100).toFixed(1) : '0.0'}%`);
console.log(`报疑 ${D}，总覆盖率 ${(answered / (a.total + b.total) * 100).toFixed(1)}%`);
console.log(`义原层自检 ${ok} 对 ${bad} 错`);
console.log(`对抗测试 ${PAIRS.length} 对：翻对 ${pairOk}，没翻 ${pairBad}`);
if (W === 0 && D === 0 && bad === 0 && pairBad === 0) console.log('\n全绿。');
