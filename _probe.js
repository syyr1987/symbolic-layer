import('./loader.js').then(m=>{
  const sl = m.createSemanticLayer();
  const sents = [
    '唐太宗在长安接见了玄奘',
    '法国位于西欧，首都是巴黎',
    '氢是最轻的元素',
    '北京是中国的首都',
    '鲸鱼不是鱼',
  ];
  const rows = [];
  for (const s of sents) {
    const toks = sl.tokenize(s);
    const unk = toks.filter(t => {
      const lk = sl.lookup(t);
      return !lk || lk.tags?.includes('UNKNOWN') || !lk.sememes?.length;
    });
    const sems = sl.sememesOfText(s);
    // 多候选统计：一个词平均几个义原
    const per = (sems.detail || []).map(d => ({ w: d.w, n: (d.sememes || []).length, s: d.sememes }));
    const amb = per.filter(x => x.n > 2);
    rows.push({ s, ntok: toks.length, unk, nsem: (sems.sememes || []).length, per, amb });
  }
  for (const r of rows) {
    console.log('\n=== ' + r.s + ' ===');
    console.log(`词 ${r.ntok} | 未登录 ${r.unk.length}${r.unk.length ? ' (' + r.unk.join(',') + ')' : ''} | 义原 ${r.nsem}`);
    console.log('每词候选:', r.per.map(x => `${x.w}(${x.n})`).join(' '));
  }
  const tot = rows.reduce((a, r) => a + r.per.length, 0);
  const amb = rows.reduce((a, r) => a + r.amb.length, 0);
  console.log(`\n合计 ${tot} 个词，其中 ${amb} 个有 3 个以上候选义原（${(amb/tot*100).toFixed(0)}%），全部并列返回，未消歧`);
});
