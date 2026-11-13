import { createSemanticLayer, _zhDict } from './loader.js';
const sl = createSemanticLayer();
const D = _zhDict();
const posOf = w => [...new Set((sl.sensesOf(w) || []).map(s => s.pos))];

// 左边界校验：切完再扫一遍，找「借了左边单字的字」的词
function leftCheck(toks) {
  const out = [];
  for (const t of toks) {
    const prev = out[out.length - 1];
    if (prev && prev.length === 1 && t.length >= 2) {
      const pp = posOf(prev), tp = posOf(t);
      const rest = t.slice(1);
      const rp = posOf(rest);
      // 1. 前一个字主要作名词（能当主语）—— 排掉 不/好/和/我
      // 2. 本词没有名词义项 —— 排掉 风险/和风（它们本身就是名词，不是被借的）
      // 3. 剩下的部分不是纯名词 —— 排掉 天下雨（雨是纯名词，天+下雨 本来就对）
      if (pp[0] === 'noun' && !tp.includes('noun') && rp.length && !(rp.length === 1 && rp[0] === 'noun')) {
        const merged = prev + t[0];
        if (D.has(merged)) {
          out[out.length - 1] = merged;
          out.push(rest);
          continue;
        }
      }
    }
    out.push(t);
  }
  return out;
}

const CASES = [
  // 目标两句
  '农民用锄头挖地', '老师给学生发书',
  // 陷阱：不该被改的
  '天下雨了', '我不了解他', '和风险', '他好学习', '人民用血汗换来',
  // 50 句集里的
  '妈妈给孩子讲故事', '他用钥匙开门', '姐姐用剪刀剪纸', '我明天去北京',
  '他把书放在桌子上', '工人盖房子', '孩子们在操场上跑步', '他走进房间',
  '水结冰了', '猫吃鱼', '爸爸看报纸', '他在教室看书', '他去市场买菜',
  '太阳从东方升起', '我跟他吵架', '公司给员工发工资', '朋友送我礼物',
  '门被他打开了', '衣服被雨淋湿了', '作业被老师收走了', '杯子被弟弟打破了',
  '奶奶洗衣服', '医生看病', '弟弟踢足球', '我们晚上看电影',
  '老师用粉笔写字', '妈妈早上做饭', '他今天休息', '他向我道歉',
];

let diff = 0;
for (const s of CASES) {
  const a = sl.tokenize(s), b = leftCheck(a);
  const same = JSON.stringify(a) === JSON.stringify(b);
  if (!same) diff++;
  console.log(`${same ? '  ' : '→ '}${s.padEnd(16)} ${JSON.stringify(a)}${same ? '' : '  ⇒  ' + JSON.stringify(b)}`);
}
console.log(`\n有变化 ${diff}/${CASES.length}`);
