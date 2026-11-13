import { sl } from './event.js';
for (const s of ['因为私事斗殴的，根据情节的轻重分别受到大小不同的刑罚。','有军功的人，按规定接受更高的爵位；','不告发奸恶者处以腰斩，告发奸恶者给予与斩获敌人首级相同的赏赐，藏匿奸恶者给予与投降敌人相同的惩罚。']) {
  console.log(JSON.stringify(sl.tokenize(s)));
}
