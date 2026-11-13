import('./loader.js').then(m=>{
  const sl = m.createSemanticLayer();
  for (const k of ['beast|走兽','fish|鱼','animal|兽','AnimalHuman|动物','mammalia|哺乳纲','cetacea|鲸目']) {
    console.log(k.padEnd(22), '→', sl.sememeChain(k).join(' → '));
  }
  console.log();
  console.log('走兽 的祖先:', sl.sememeAncestors('beast|走兽').join(', '));
  console.log('鱼的祖先:', sl.sememeAncestors('fish|鱼').join(', '));
});
