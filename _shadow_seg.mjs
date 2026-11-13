import { createSemanticLayer, _zhDict } from './loader.js';
const sl = createSemanticLayer();
const D = _zhDict();
const posOf = w => [...new Set((sl.sensesOf(w) || []).map(s => s.pos))];
const hasNoun = w => posOf(w).includes('noun');

// 左边界校验：切完再扫一遍，看有没有词借了左边单字的字
function leftCheck(toks) {
  const out = [];
  for (const t of toks) {
    const prev = out[out.length - 1];
    // 三条同时满足才重组：
    //   1. 前一个是单字
    //   2. 前字 + 本词首字 在词典里
    //   3. 本词没有名词义项 —— 名词多半是独立的真词（风险），动形多半是被借了边界（民用/生发）
    if (prev && prev.length === 1 && t.length >= 2 && !hasNoun(t)) {
      const merged = prev + t[0];
      if (D.has(merged)) {
        out[out.length - 1] = merged;
        out.push(t.slice(1));
        continue;
      }
    }
    out.push(t);
  }
  return out;
}

const CASES = [
  '农民用锄头挖地', '老师给学生发书', '和风险', '妈妈给孩子讲故事',
  '他用钥匙开门', '姐姐用剪刀剪纸', '我明天去北京', '他把书放在桌子上',
  '工人盖房子', '孩子们在操场上跑步', '他走进房间', '水结冰了',
  '猫吃鱼', '爸爸看报纸', '他在教室看书', '他去市场买菜',
  '太阳从东方升起', '我跟他吵架', '公司给员工发工资', '朋友送我礼物',
  '门被他打开了', '衣服被雨淋湿了', '作业被老师收走了', '杯子被弟弟打破了',
  '奶奶洗衣服', '医生看病', '弟弟踢足球', '我们晚上看电影',
];

let diff = 0;
for (const s of CASES) {
  const a = sl.tokenize(s);
  const b = leftCheck(a);
  const same = JSON.stringify(a) === JSON.stringify(b);
  if (!same) diff++;
  console.log(`${same ? '  ' : '→ '}${s.padEnd(14)} ${JSON.stringify(a)}${same ? '' : '  ⇒  ' + JSON.stringify(b)}`);
}
console.log(`\n有变化 ${diff}/${CASES.length}`);
