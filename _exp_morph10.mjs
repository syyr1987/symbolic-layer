import { createSemanticLayer } from './loader.js';
import { fullView } from './sememe_vector.js';
const sl = createSemanticLayer();
const S = sl.sememes;

const groups = {
  '派生词（缀+语素）': ['老师','房子','金子','刀子','桌子','石头','木头','老板','老虎','老鼠','学生'],
  '复合词（偏正/动宾）': ['医生','手机','政府','公司','价格','失业','苹果','汽车','螺丝刀','货币'],
  '科学术语（语法层类属后缀）': ['哺乳纲','质数','热带','干旱区','非金属','铀'],
  '单纯词': ['鸟','水','树'],
};
for (const [g, ws] of Object.entries(groups)) {
  console.log(`\n===== ${g} =====`);
  for (const w of ws) {
    const f = fullView(w, S, { sl, n: 4 });
    const m = f.lex.morph;
    const affix = m ? m.affix.map(a => `${a.kind}「${a.ch}」${a.solid?'*':''}`).join(' ') : '';
    console.log(`${w.padEnd(4)} ${(m?m.type:'?').padEnd(4)} 中心=「${m?m.core:'?'}」${m&&m.unsure?'(不确定)':''} ${affix}`);
    console.log(`     共字[${f.lex.shareVia}] ${f.lex.share.map(x=>x.zh).join(' ') || '—'}`);
  }
}
console.log('\n* 标星 = 语法层数据写死的类属后缀，不是推断');
