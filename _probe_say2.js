import { createSemanticLayer } from './loader.js';
import { createQty } from './qty.js';

const sl = createSemanticLayer();
const Q = createQty({ sl });

// 搭配表覆盖到的名词，走 whole
const WORDS = ['人','狗','猫','马','牛','鸡','鸟','鱼','花','草','树','叶子','苹果','香蕉',
  '西瓜','橘子','葡萄','桌子','椅子','床','门','窗','桥','楼','路','车','船','飞机','自行车',
  '书','笔','纸','信','画','照片','文章','歌','诗','衣服','裤子','鞋','袜子','帽子','手套',
  '眼镜','刀','伞','枪','镜子','钥匙','锁','饭','菜','汤','酒','茶','水','米','面','盐','糖',
  '石头','砖','木头','竹子','铁丝','绳子','线','布','电池','火柴','蜡烛','香烟','药','针',
  '云','星','太阳','敌人','黄瓜','豆腐','蛋糕','面包','面条'];

let ok = 0, miss = 0;
const fails = [];
for (const w of WORDS) {
  const r = Q.sayQty(w, 'whole');
  if (r.ok) {
    ok++;
    console.log(`✓ ${r.text.padEnd(7)} ${r.via === 'colloc' ? '［表］' : '［义原］'}`);
  } else {
    miss++;
    fails.push(`${w}: ${r.why}`);
    console.log(`× ${w}  ${r.why}`);
  }
}
console.log(`\n成立 ${ok} / 不出 ${miss}`);
