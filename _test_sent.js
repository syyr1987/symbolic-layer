import('./loader.js').then(m=>{
  const sl = m.createSemanticLayer();
  const sents = [
    '唐太宗在长安接见了玄奘',
    '法国位于西欧，首都是巴黎',
    '氢是最轻的元素',
    '北京是中国的首都',
    '鲸鱼不是鱼',
  ];
  for (const s of sents) {
    console.log('\n=== ' + s + ' ===');
    console.log('分词:', JSON.stringify(sl.tokenize(s)));
    const sems = sl.sememesOfText(s);
    console.log('义原:', JSON.stringify(sems).slice(0,320));
  }
});
