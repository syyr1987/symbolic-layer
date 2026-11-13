import { parseEvent } from './event.js';

// 每句给「动词 + 必须命中的槽」。只比这里写出来的槽，不管缺的。
const T = [
  // 主宾 8
  ['猫吃鱼', '吃', { agent: '猫', patient: '鱼' }],
  ['学生写作业', '写', { agent: '学生', patient: '作业' }],
  ['爸爸看报纸', '看', { agent: '爸爸', patient: '报纸' }],
  ['妈妈做饭', '做', { agent: '妈妈', patient: '饭' }],
  ['工人盖房子', '盖', { agent: '工人', patient: '房子' }],
  ['弟弟踢足球', '踢', { agent: '弟弟', patient: '足球' }],
  ['奶奶洗衣服', '洗', { agent: '奶奶', patient: '衣服' }],
  ['医生看病', '看', { agent: '医生', patient: '病' }],

  // 工具 8
  ['他用钥匙开门', '开', { agent: '他', instrument: '钥匙', patient: '门' }],
  ['姐姐用剪刀剪纸', '剪', { agent: '姐姐', instrument: '剪刀', patient: '纸' }],
  ['我用笔写字', '写', { agent: '我', instrument: '笔', patient: '字' }],
  ['妈妈用锅煮饭', '煮', { agent: '妈妈', instrument: '锅', patient: '饭' }],
  ['工人用锤子砸石头', '砸', { agent: '工人', instrument: '锤子', patient: '石头' }],
  ['农民用锄头挖地', '挖', { agent: '农民', instrument: '锄头', location: '地' }],
  ['他用刀切菜', '切', { agent: '他', instrument: '刀', patient: '菜' }],
  ['老师用粉笔写字', '写', { agent: '老师', instrument: '粉笔', patient: '字' }],

  // 地点 6
  ['他在教室看书', '看', { agent: '他', location: '教室', patient: '书' }],
  ['我们在食堂吃饭', '吃', { agent: '我们', location: '食堂', patient: '饭' }],
  ['他把书放在桌子上', '放', { agent: '他', patient: '书', location: '桌子' }],
  ['孩子在公园玩', '玩', { agent: '孩子', location: '公园' }],
  ['老师在办公室批改作业', '批改', { agent: '老师', location: '办公室', patient: '作业' }],
  ['他去市场买菜', '买', { agent: '他', location: '市场', patient: '菜' }],

  // 时间 5
  ['他昨天吃了饭', '吃', { agent: '他', time: '昨天', patient: '饭' }],
  ['我明天去北京', '去', { agent: '我', time: '明天', location: '北京' }],
  ['妈妈早上做饭', '做', { agent: '妈妈', time: '早上', patient: '饭' }],
  ['我们晚上看电影', '看', { agent: '我们', time: '晚上', patient: '电影' }],
  ['他今天休息', '休息', { agent: '他', time: '今天' }],

  // 给予 6
  ['老师给学生发书', '发', { agent: '老师', target: '学生', patient: '书' }],
  ['朋友送我礼物', '送', { agent: '朋友', target: '我', patient: '礼物' }],
  ['爸爸给我买书', '买', { agent: '爸爸', target: '我', patient: '书' }],
  ['妈妈给孩子讲故事', '讲', { agent: '妈妈', target: '孩子', patient: '故事' }],
  ['他向我道歉', '道歉', { agent: '他', target: '我' }],
  ['公司给员工发工资', '发', { agent: '公司', target: '员工', patient: '工资' }],

  // 被把 6
  ['门被他打开了', '打开', { patient: '门', agent: '他' }],
  ['衣服被雨淋湿了', '淋湿', { patient: '衣服', agent: '雨' }],
  ['他把窗户关上了', '关上', { patient: '窗户', agent: '他' }],
  ['作业被老师收走了', '收走', { patient: '作业', agent: '老师' }],
  ['他把车开走了', '开', { patient: '车', agent: '他' }],
  ['杯子被弟弟打破了', '打破', { patient: '杯子', agent: '弟弟' }],

  // 其他 11
  ['下雨了', '下雨', {}],
  ['水结冰了', '结冰', { agent: '水' }],
  ['小鸟飞过天空', '飞过', { agent: '小鸟', location: '天空' }],
  ['他走进房间', '走进', { agent: '他', location: '房间' }],
  ['他喜欢音乐', '喜欢', { agent: '他', patient: '音乐' }],
  ['老师对学生说话', '说话', { agent: '老师', target: '学生' }],
  ['他从北京来', '来', { agent: '他', source: '北京' }],
  ['我跟他吵架', '吵架', { agent: '我', partner: '他' }],
  ['太阳从东方升起', '升起', { agent: '太阳', source: '东方' }],
  ['孩子们在操场上跑步', '跑步', { agent: '孩子们', location: '操场' }],
  ['他昨天在图书馆看了书', '看', { agent: '他', time: '昨天', location: '图书馆', patient: '书' }],
];

let pass = 0;
const fails = [];
for (const [sent, wv, want] of T) {
  const ev = parseEvent(sent);
  const bad = [];
  if (!ev.ok) bad.push('没动词');
  else {
    if (ev.verb !== wv) bad.push(`动词=${ev.verb}(应${wv})`);
    for (const [role, word] of Object.entries(want)) {
      const got = (ev.slots[role] || []).map(x => x.word);
      if (!got.includes(word)) bad.push(`${role}=${got.join('/') || '(空)'}(应${word})`);
    }
  }
  if (bad.length) fails.push([sent, bad.join('; '), ev]);
  else pass++;
}
console.log(`通过 ${pass}/${T.length} = ${Math.round(pass / T.length * 100)}%\n`);
for (const [s, b] of fails) console.log(`  ${s.padEnd(14)} ${b}`);
