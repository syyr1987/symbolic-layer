// 位置规则 + 最小缀表
const PREFIX = new Set(['老','小','阿','第','初']);
const SUFFIX = new Set(['子','头','儿','者','员','们','么','巴','当']);

function split(word) {
  const cs = [...word];
  if (cs.length === 1) return { core: cs[0], affix: [], type: '单纯词' };
  // 前缀
  let affix = [], body = cs.slice();
  while (body.length > 2 && PREFIX.has(body[0])) { affix.push({ ch: body[0], kind: '前缀' }); body = body.slice(1); }
  // 后缀
  while (body.length > 2 && SUFFIX.has(body[body.length - 1])) { affix.push({ ch: body[body.length - 1], kind: '后缀' }); body = body.slice(0, -1); }
  if (body.length === 2) {
    const [a, b] = body;
    if (SUFFIX.has(b)) { affix.push({ ch: b, kind: '后缀' }); return { core: a, affix, type: '派生词' }; }
    if (PREFIX.has(a)) { affix.push({ ch: a, kind: '前缀' }); return { core: b, affix, type: '派生词' }; }
    return { core: b, affix, type: '复合词' };   // 偏正默认：中心在后
  }
  return { core: body[body.length - 1], affix, type: '多语素' };
}

const expect = {
  老师:'师', 医生:'医', 父亲:'父', 朋友:'友', 房子:'房', 金子:'金', 桌子:'桌', 刀子:'刀',
  石头:'石', 木头:'木', 苹果:'果', 汽车:'车', 手机:'机', 螺丝刀:'刀', 货币:'币', 资本:'资',
  失业:'失', 价格:'价', 战争:'争', 小说:'说', 法律:'律', 时间:'时', 颜色:'色', 音乐:'乐',
  病毒:'毒', 公司:'公', 政府:'府', 分数:'数', 通分:'分', 约分:'分', 分母:'母',
  道路:'路', 人民:'民', 国家:'国', 学生:'生', 工人:'人', 商人:'人',
  教师:'师', 厨师:'师', 律师:'师', 老板:'板', 老虎:'虎', 老鼠:'鼠',
};
let hit = 0, miss = [];
for (const [w, want] of Object.entries(expect)) {
  const r = split(w);
  const ok = r.core === want;
  if (ok) hit++; else miss.push(`${w}→${r.core}(应${want})`);
  console.log(`${w.padEnd(4)} ${ok?'✓':'✗'} core=${r.core} type=${r.type} affix=${r.affix.map(a=>a.kind+a.ch).join(',') || '-'}`);
}
console.log(`\n命中 ${hit}/${Object.keys(expect).length}`);
console.log('错:', miss.join('  '));
