import('./loader.js').then(m=>{
  const sl = m.createSemanticLayer();
  const t = sl.taxonOf('鲸目');
  console.log('id=', t.id, 'cn=', t.cn, 'parent=', t.parent);
  console.log('path=', JSON.stringify(t.path));
  console.log();
  for (const w of ['虎','哺乳纲','大熊猫','鲸目','偶蹄目']) {
    const x = sl.taxonOf(w);
    console.log(w.padEnd(6), JSON.stringify(x?.path));
  }
});
