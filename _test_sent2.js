import('./loader.js').then(m=>{
  const sl = m.createSemanticLayer();
  console.log('=== 鲸鱼不是鱼：能不能用骨架查证 ===');
  for (const w of ['鲸','鲸目','鲸鱼']) {
    const t = sl.taxonOf(w);
    console.log(w, '→', t ? t.path.join(' → ') : 'taxonomy 里没有');
  }
  console.log('\n=== 唐太宗：唐朝 + 太宗 ===');
  for (const w of ['唐','唐太宗','太宗','玄奘','长安']) {
    const lk = sl.lookup(w);
    console.log(w.padEnd(6), '→', JSON.stringify(lk).slice(0,180));
  }
  console.log('\n=== 法国位于西欧 ===');
  console.log('countryOf(法国):', sl.countryOf('法国')?.id);
  console.log('法国 chain:', sl.sememeChain(sl.countryOf('法国').id).join(' → '));
  console.log('\n=== 北京是中国的首都 ===');
  console.log('countryOf(CN).capital =', sl.countryOf('CN').capital);
  console.log('北京 sememe:', sl.lookup('北京'));
});
