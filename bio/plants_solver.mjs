/**
 * plants_solver.mjs —— 第三单元第一章的解题法则层
 *
 * 这一章的核心不是背例子，是那张特征矩阵：
 *   有没有根茎叶分化？有没有输导组织？结不结种子？种子有没有果皮包被？
 * 四个问题答完，类群就定了。所以主解法是 groupByFeature（特征反推），
 * 不是 groupOf（例子查表）。
 *
 * 设计原则沿用前两章：只做能严格算的题型，算不出来返回 null 报疑。
 */

import {
  PLANT_GROUPS, groupOfPlant, plantGroup, hasFeature, groupByFeature, truthy,
  SEED, SEED_DIFF, SEED_VS_SPORE,
} from './plants.mjs';

/* ══════════════════════════════════════════════════════════════════
   主语归一化
   ══════════════════════════════════════════════════════════════════

   规则表的主语写的是类群名（「藻类」「苔藓」「蕨类」），
   但题目给的是具体植物名（「海带」「墙藓」「肾蕨」）。
   如果不归一，每一条规则都得为每个物种写一遍，等于把通解退化成背题。

   做法：先把句子里的具体植物名换成「«类群名»」，再让规则去匹配。
   只替换长度 ≥ 2 的成员词 —— 单字的「蕨」「松」「柏」「杉」太容易误伤
   （「蕨类植物」本身就含「蕨」），交给规则原样匹配。
   ══════════════════════════════════════════════════════════════════ */

const NAME_TABLE = (() => {
  const t = [];
  for (const g of PLANT_GROUPS) {
    for (const m of g.members) {
      if (m.length >= 2) t.push({ w: m, g: g.name });
    }
  }
  t.sort((a, b) => b.w.length - a.w.length);   // 最长优先，避免「水杉」被「杉」抢
  return t;
})();

export function normalizeSubject(s) {
  const str = String(s || '');
  const used = new Array(str.length).fill(false);
  const hits = [];
  for (const it of NAME_TABLE) {
    let idx = str.indexOf(it.w);
    while (idx >= 0) {
      let free = true;
      for (let k = idx; k < idx + it.w.length; k++) if (used[k]) { free = false; break; }
      if (free) {
        for (let k = idx; k < idx + it.w.length; k++) used[k] = true;
        hits.push({ start: idx, end: idx + it.w.length, g: it.g });
      }
      idx = str.indexOf(it.w, idx + 1);
    }
  }
  hits.sort((a, b) => b.start - a.start);   // 从后往前替换，索引不串位
  let out = str;
  for (const h of hits) out = out.slice(0, h.start) + `«${h.g}»` + out.slice(h.end);
  return out;
}

/* ══════════════════════════════════════════════════════════════════
   从题干抽特征
   ══════════════════════════════════════════════════════════════════ */

function featOf(s, kw) {
  /* 否定词到关键词之间允许顿号：「没有根、茎、叶的分化」里「茎」前面隔着「根、」，
     如果排除「、」，否定式就抓不到「茎」和「叶」，只剩肯定式命中 → 判成「有」。 */
  const neg = new RegExp(`(没有|无|不具有|不含|不|未)([^，。；]{0,10})${kw}`);
  if (neg.test(s)) return false;
  if (new RegExp(kw).test(s)) return true;
  return undefined;
}

export function parseFeature(stem) {
  const s = String(stem || '');
  const f = {};
  const put = (k, v) => { if (v !== undefined) f[k] = v; };
  put('根', featOf(s, '根'));
  put('茎', featOf(s, '茎'));
  put('叶', featOf(s, '叶'));
  put('输导组织', featOf(s, '输导组织'));
  put('种子', featOf(s, '种子'));
  return f;
}

/* ══════════════════════════════════════════════════════════════════
   陈述真伪规则
   ══════════════════════════════════════════════════════════════════

   规则主语统一用类群名，具体物种靠 normalizeSubject 折回来。
   ══════════════════════════════════════════════════════════════════ */

const STATEMENT_RULES = [
  /* ── 藻类 ──
     同样，否定式在前。「藻类没有根茎叶」里的「有」会被肯定式抓到。 */
  { re: /藻类.{0,14}(没有|无|不具有).{0,8}根.{0,2}茎.{0,2}叶|藻类.{0,14}(没有|无).{0,8}(根茎叶|根、茎、叶)/,
    truth: true, why: '藻类植物没有根、茎、叶的分化，几乎全身都能吸收水分和无机盐' },
  { re: /藻类.{0,14}(有|具有|分化出).{0,6}根.{0,2}茎.{0,2}叶/,
    truth: false, why: '藻类植物没有根、茎、叶的分化' },
  { re: /藻类.{0,12}(依靠|靠|用).{0,6}根.{0,6}(固着|固定)/,
    truth: false, why: '藻类植物没有根，海带只有起固定作用的根状物，不是真正的根' },
  { re: /藻类.{0,10}(都|全部|全).{0,4}是.{0,4}单细胞|藻类.{0,10}都是绿色的/,
    truth: false, why: '藻类植物有单细胞的也有多细胞的；有绿色的，也有褐色或紫红色的' },
  { re: /藻类.{0,16}释放氧气|藻类.{0,16}(制造|产生).{0,6}有机物.{0,10}(鱼类|动物)/,
    truth: true, why: '藻类植物通过光合作用释放氧气、制造有机物，是水中生物的食物和氧源' },
  { re: /藻类.{0,14}(不能|不).{0,6}进行光合作用/,
    truth: false, why: '藻类植物细胞中有叶绿体，能进行光合作用' },

  /* ── 苔藓 ── */
  { re: /苔藓.{0,20}(没有|无|不具有|不含).{0,8}输导组织/,
    truth: true, why: '苔藓植物茎中没有导管，叶中也没有叶脉，没有输导组织' },
  { re: /苔藓.{0,14}(有|具有).{0,4}真正的根|苔藓.{0,14}根.{0,6}(能|可以).{0,4}吸收/,
    truth: false, why: '苔藓植物的根非常简单，称为假根，只起固定作用，不能吸收水分和无机盐' },
  { re: /苔藓.{0,14}根.{0,6}(是|为).{0,4}假根|苔藓.{0,12}假根.{0,8}(固定|固着)/,
    truth: true, why: '苔藓植物的根非常简单，称为假根，只起固定作用' },
  { re: /苔藓.{0,18}(有|具有).{0,8}输导组织|苔藓.{0,18}(茎|叶).{0,10}(中|内).{0,6}有.{0,4}(导管|叶脉)/,
    truth: false, why: '苔藓植物茎中没有导管，叶中也没有叶脉，没有输导组织' },
  { re: /苔藓.{0,20}(监测|指示).{0,8}空气污染|苔藓.{0,12}(是|可作|作为).{0,8}指示植物/,
    truth: true, why: '苔藓植物的叶只有一层细胞，二氧化硫等有毒气体可从背腹两面侵入，所以被当作监测空气污染程度的指示植物' },
  { re: /苔藓.{0,16}叶.{0,6}只有.{0,4}一层细胞/,
    truth: true, why: '许多苔藓植物的叶只有一层细胞，有毒气体可从背腹两面侵入' },
  { re: /苔藓.{0,16}比.{0,8}蕨类.{0,6}(高大|高等)|蕨类.{0,16}比.{0,8}苔藓.{0,6}(矮小|低等)/,
    truth: false, why: '与苔藓植物相比，蕨类植物高大得多，结构也复杂得多' },

  /* ── 蕨类 ──
     否定式必须排在肯定式前面：「没有输导组织」里的「有」会被
     /(有|具有)/ 抓到，反过来判成真。 */
  { re: /蕨类.{0,20}(没有|无|不具有|不含).{0,8}输导组织/,
    truth: false, why: '蕨类植物体内有输导组织，这是它比苔藓植物高大、更适应陆地环境的原因' },
  { re: /蕨类.{0,26}(有|具有|含有).{0,10}输导组织/,
    truth: true, why: '蕨类植物有根、茎、叶的分化，在这些器官中有专门运输物质的通道——输导组织' },
  { re: /蕨类.{0,22}(有|具有).{0,8}假根/,
    truth: false, why: '有假根的是苔藓植物。蕨类植物有真正的根，体内还有输导组织' },
  { re: /蕨类.{0,14}(结|产生).{0,4}种子|蕨类.{0,14}(靠|用).{0,4}种子.{0,4}繁殖/,
    truth: false, why: '蕨类植物不结种子，靠孢子繁殖' },
  { re: /蕨类.{0,14}(靠|用|通过).{0,6}孢子.{0,4}繁殖|蕨类.{0,14}孢子.{0,6}(繁殖|生殖)/,
    truth: true, why: '蕨类植物不结种子，它的叶片背面有孢子囊群，靠孢子繁殖' },
  { re: /蕨类.{0,16}(没有|无).{0,6}根.{0,2}茎.{0,2}叶|蕨类.{0,16}没有.{0,6}(根茎叶|根、茎、叶)/,
    truth: false, why: '蕨类植物有根、茎、叶的分化，而且这些器官中都有输导组织' },
  { re: /孢子.{0,10}(是|属于).{0,6}生殖细胞/,
    truth: true, why: '孢子是一种生殖细胞，成熟后从孢子囊中散放出来，落在温暖潮湿的地方就会萌发和生长' },
  { re: /孢子.{0,10}(是|属于).{0,6}(多细胞|种子|器官)/,
    truth: false, why: '孢子只是一个细胞，是一种生殖细胞，不是种子也不是器官' },
  /* 否定式在前：「煤是由苔藓形成的」也含「煤…形成」，宽规则会先抢。 */
  { re: /煤.{0,40}(苔藓|藻类|被子植物|裸子植物).{0,40}(形成|变成|遗体)|(苔藓|藻类).{0,20}遗体.{0,20}(变成|形成).{0,6}煤/,
    truth: false, why: '煤主要是由古代高大的蕨类植物的遗体形成的，不是苔藓植物' },
  { re: /煤.{0,40}(蕨类|古代.{0,6}植物).{0,40}(形成|变成|遗体)|(蕨类|古代植物).{0,20}遗体.{0,20}(变成|形成).{0,6}煤/,
    truth: true, why: '古代高大的蕨类植物遗体层层堆积，经过漫长年代、复杂变化，逐渐变成了煤' },

  /* ── 裸子 / 被子 ── */
  /* 否定式在前：「球果不是果实」里的「是」会被 /(是|属于)/ 抓到，反过来判成假。 */
  { re: /球果.{0,10}(不是|并非).{0,4}果实/,
    truth: true, why: '松的球果不是果实，木质结构是鳞片，种子裸露在鳞片之间' },
  { re: /球果.{0,8}(是|属于).{0,4}果实/,
    truth: false, why: '松的球果不是果实，那一片片木质的结构是鳞片，种子裸露在鳞片之间的缝隙中' },
  /* 裸子植物根本没有果皮，所以任何「裸子植物…果皮」的说法都不成立，不必限定颜色。 */
  { re: /裸子植物.{0,14}果皮/,
    truth: false, why: '裸子植物没有果皮，种子是裸露的' },
  { re: /裸子植物.{0,16}种子.{0,12}长在.{0,12}果实/,
    truth: false, why: '裸子植物的种子裸露在鳞片之间，不生在果实里' },
  { re: /白果.{0,8}(是|属于).{0,4}果实/,
    truth: false, why: '银杏的「白果」实际上是它的种子，因种皮为白色硬壳而得名。银杏是裸子植物，没有果实' },
  { re: /裸子植物.{0,16}种子.{0,10}(外面|外包).{0,6}果皮/,
    truth: false, why: '裸子植物的种子是裸露的，外面没有果皮包被' },
  { re: /裸子植物.{0,16}种子.{0,10}(裸露|没有果皮)|裸子植物.{0,10}种子.{0,6}裸露/,
    truth: true, why: '裸子植物的种子是裸露的，外面没有果皮包被' },
  { re: /裸子植物.{0,14}(能|会).{0,4}(开花|结果)|裸子植物.{0,10}(有|具有).{0,4}(花|果实)/,
    truth: false, why: '裸子植物没有真正的花和果实，所以不叫绿色开花植物' },
  { re: /裸子植物.{0,16}输导组织.{0,8}(发达|有)/,
    truth: true, why: '裸子植物的根、茎、叶都很发达，里面都有输导组织，所以能长得很高大' },
  { re: /被子植物.{0,16}种子.{0,10}(外面|外包).{0,8}果皮|被子植物.{0,12}(有|具有).{0,6}果皮/,
    truth: true, why: '被子植物的种子外面有果皮包被着，必须剥开果实才能看到种子' },
  { re: /被子植物.{0,12}(就是|即|又称).{0,6}(绿色开花植物|开花植物)/,
    truth: true, why: '被子植物就是我们常说的绿色开花植物' },
  { re: /被子植物.{0,16}(不|没有).{0,6}(开花|结果)/,
    truth: false, why: '被子植物一般都能开花结果，所结的果实能保护种子、帮助种子传播' },
  { re: /裸子植物的种子.{0,12}比被子植物.{0,12}(更好|得到更好的保护|保护得更好)/,
    truth: false, why: '被子植物的种子外面有果皮包被，能得到更好的保护；裸子植物的种子是裸露的' },
  { re: /种子植物.{0,16}(都|全部).{0,6}(能|会).{0,4}(开花|结果)/,
    truth: false, why: '种子植物包括裸子植物和被子植物，裸子植物不开花不结果，只有被子植物才开花结果' },
  { re: /(松|竹|梅|岁寒三友).{0,20}种子.{0,10}(都|均).{0,4}(有|被).{0,6}果皮/,
    truth: false, why: '松是裸子植物，种子裸露没有果皮包被；竹和梅是被子植物，种子才有果皮保护' },
  { re: /种子.{0,14}(繁殖|生殖).{0,12}(不依赖|摆脱|不需要).{0,6}水/,
    truth: true, why: '种子植物靠种子繁殖，种子的结构能保护胚并提供营养，繁殖过程不需要依赖水环境' },
  { re: /种子植物.{0,12}输导组织.{0,6}(发达|有)/,
    truth: true, why: '种子植物都有发达的输导组织，能运输水、无机盐和有机物' },

  /* ── 孢子植物这个上位概念 ── */
  /* 否定式在前：「包括藻类、苔藓、蕨类和种子植物」也含「包括…藻类」，宽规则会先抢。 */
  { re: /孢子植物.{0,16}包括.{0,16}种子植物/,
    truth: false, why: '孢子植物包括藻类、苔藓和蕨类，不包括种子植物；种子植物是另一大类' },
  { re: /孢子植物.{0,12}包括.{0,20}(藻类|苔藓|蕨类)/,
    truth: true, why: '孢子植物包括藻类植物、苔藓植物和蕨类植物，都不结种子，靠孢子繁殖' },
  { re: /孢子植物.{0,16}(都|全部).{0,6}(能|会|可以).{0,4}产生种子/,
    truth: false, why: '孢子植物都不结种子，靠孢子繁殖后代' },
  { re: /孢子植物.{0,16}(都|全部).{0,6}生活在.{0,4}水中/,
    truth: false, why: '孢子植物中只有藻类大多生活在水中，苔藓和蕨类生活在阴湿的陆地上' },
  { re: /孢子植物.{0,16}(都|全部).{0,6}(有|具有).{0,6}根.{0,2}茎.{0,2}叶/,
    truth: false, why: '藻类植物就没有根、茎、叶的分化，所以孢子植物不都有根茎叶' },
  { re: /孢子植物.{0,20}(不能|不).{0,6}产生种子.{0,10}孢子.{0,4}繁殖|孢子植物.{0,16}(靠|用).{0,4}孢子.{0,4}繁殖/,
    truth: true, why: '孢子植物不结种子，靠孢子繁殖后代，包括藻类、苔藓和蕨类' },

  /* ── 果实的功能 ── */
  { re: /果皮.{0,12}(有利于|帮助|利于).{0,6}(传播|保护)/,
    truth: true, why: '果实能保护里面的种子，不少果实还能帮助种子传播' },

  /* ── 几个容易混的说法 ── */
  { re: /果实.{0,10}(俗称|又称|叫做).{0,6}白果/,
    truth: false, why: '银杏是裸子植物，没有果实，「白果」是它的种子' },
  { re: /(裸子植物|银杏).{0,20}种子.{0,10}(俗称|又称|叫做).{0,6}白果/,
    truth: true, why: '银杏是裸子植物，没有果实，「白果」是它的种子' },
  { re: /(依靠|靠|用).{0,8}根.{0,6}(固着|固定).{0,12}(岩石|海底|浅海)/,
    truth: false,
    onlyIf: (ctx) => /藻类/.test(ctx),
    why: '藻类植物没有根，海带只有起固定作用的根状物，不是真正的根' },
  { re: /孢子.{0,8}(只)?(是|为).{0,6}一个细胞/,
    truth: true, why: '孢子只是一个细胞，只有散落在温暖潮湿的环境中才能萌发' },
  { re: /(裸子植物|被子植物).{0,12}种子.{0,10}(都|均).{0,4}(有|含|具有).{0,4}胚/,
    truth: true, why: '裸子植物和被子植物的种子中都有胚，胚是新植物的幼体' },
  { re: /(都|均).{0,10}(靠|用|通过).{0,4}孢子.{0,4}繁殖/,
    truth: true, why: '孢子植物都不结种子，靠孢子繁殖后代' },

  /* 三五种植物「都有…」的说法。
     否定式排在前面：「都不具有根茎叶」里的「具有」会被肯定式抓到。 */
  { re: /(都|均).{0,8}(没有|无|不具有|不).{0,8}根.{0,2}茎.{0,2}叶/,
    truth: false, why: '并非所有这类植物都没有根、茎、叶的分化' },
  { re: /(都|均).{0,10}发达的.{0,4}输导组织|(都|均).{0,10}输导组织.{0,4}发达/,
    truth: true, why: '松、竹、梅都是种子植物，都有发达的输导组织' },
  { re: /(都|均).{0,8}(有|具有).{0,6}根.{0,2}茎.{0,2}叶/,
    truth: true, why: '三者都有根、茎、叶的分化' },
  { re: /种子.{0,10}(都|均).{0,6}(有|被).{0,6}果皮/,
    truth: false,
    onlyIf: (ctx) => /松/.test(ctx),
    why: '松是裸子植物，种子裸露没有果皮包被；竹和梅是被子植物才有果皮保护' },
  { re: /(繁殖|生殖).{0,18}(不依赖|摆脱|不需要).{0,6}水/,
    truth: true, why: '种子植物靠种子繁殖，繁殖过程不需要依赖水环境' },

  /* ── 种子结构 ── */
  { re: /胚.{0,10}(是|为).{0,6}(新植物的幼体|新植物体)/,
    truth: true, why: '胚是新植物的幼体，由胚芽、胚轴、胚根和子叶组成' },
  { re: /胚.{0,10}(由|包括).{0,6}胚芽.{0,4}胚轴.{0,4}胚根.{0,4}子叶/,
    truth: true, why: '胚由胚芽、胚轴、胚根和子叶组成' },
  { re: /种皮.{0,10}(保护|起保护)/,
    truth: true, why: '种皮可以保护里面幼嫩的胚' },
  { re: /(胚乳|子叶).{0,16}淀粉.{0,6}(变蓝|蓝色)|碘酒.{0,14}(胚乳|子叶).{0,8}蓝|碘液.{0,14}(胚乳|子叶).{0,8}蓝/,
    truth: true, why: '遇碘变蓝是淀粉的特性，说明该结构中含有淀粉' },
  { re: /玉米种子.{0,12}(没有|无).{0,6}胚乳/,
    truth: false, why: '玉米种子有胚乳，营养物质储存在胚乳里' },
  { re: /菜豆种子.{0,12}(有|具有).{0,6}胚乳/,
    truth: false, why: '菜豆种子没有胚乳，营养物质储存在两片子叶里' },
  { re: /(双子叶|菜豆).{0,12}子叶.{0,4}(一|1).{0,2}片|(单子叶|玉米).{0,12}子叶.{0,4}(两|2).{0,2}片/,
    truth: false, why: '双子叶植物（如菜豆）有两片子叶，单子叶植物（如玉米）只有一片子叶' },
  { re: /(双子叶|菜豆).{0,12}子叶.{0,4}(两|2).{0,2}片/,
    truth: true, why: '菜豆种子有两片子叶，属于双子叶植物' },
  { re: /(单子叶|玉米).{0,12}子叶.{0,4}(一|1).{0,2}片/,
    truth: true, why: '玉米种子只有一片子叶，属于单子叶植物' },

  /* ── 种子 vs 孢子 ── */
  { re: /种子.{0,16}比.{0,8}孢子.{0,10}(强|适应|寿命长)/,
    truth: true, why: '种子的生命力比孢子强得多，寿命也长得多，更适应陆地环境' },
  { re: /孢子.{0,16}比.{0,8}种子.{0,10}(强|适应|寿命长)/,
    truth: false, why: '孢子只是一个细胞，只有散落在温暖潮湿的环境中才能萌发，否则很快丧失生命力' },
  { re: /种子.{0,10}(能|可以).{0,6}休眠/,
    truth: true, why: '如果环境过于干燥或寒冷，种子可以处于休眠状态，待气候适宜时再萌发' },
];

/** 判一条陈述的真伪，判不出返回 null。主语先归一成类群名 */
export function judgePlantStatement(s, stem) {
  const str = normalizeSubject(s);
  const ctx = normalizeSubject(stem || '');
  for (const r of STATEMENT_RULES) {
    const m = str.match(r.re);
    if (!m) continue;
    /* onlyIf：选项自身没给够语境时，用题干补。
       「种子都有果皮保护」这句话单独看是错的（松没有），
       但如果三个都是被子植物就对了，所以得看题干点的是谁。 */
    if (r.onlyIf && !r.onlyIf(ctx, str)) continue;
    return { truth: r.truth, hit: m[0], why: r.why };
  }
  return null;
}

/* ══════════════════════════════════════════════════════════════════
   共同特征判定（给「某某几类的共同特征是」用）
   ══════════════════════════════════════════════════════════════════ */

const COMMON_FEATURE_RULES = [
  { re: /(都|均|共同).{0,8}(生活在|生活在).{0,4}水中/, test: g => /水/.test(g.attrs.生活环境),
    why: '只有藻类大多生活在水中，苔藓和蕨类生活在阴湿的陆地上' },
  { re: /(都|均|共同).{0,6}(有|具有).{0,6}根.{0,2}茎.{0,2}叶/, test: g => truthy(g.attrs.根) && truthy(g.attrs.茎) && truthy(g.attrs.叶),
    why: '藻类植物没有根、茎、叶的分化' },
  { re: /(都|均|共同).{0,6}(能|会).{0,4}产生种子|(都|均|共同).{0,6}(能|会).{0,4}结种子/, test: g => truthy(g.attrs.种子),
    why: '藻类、苔藓和蕨类都不结种子，靠孢子繁殖' },
  { re: /(都|均|共同).{0,8}(靠|用|通过).{0,4}孢子.{0,4}繁殖|(都|均|共同).{0,8}孢子.{0,4}繁殖/, test: g => !truthy(g.attrs.种子),
    why: '孢子植物都不结种子，靠孢子繁殖后代' },
  { re: /(都|均|共同).{0,8}(有|具有).{0,6}输导组织/, test: g => truthy(g.attrs.输导组织),
    why: '苔藓植物没有输导组织' },
  { re: /(都|均|共同).{0,8}(有|具有).{0,4}根/, test: g => truthy(g.attrs.根),
    why: '藻类没有根，苔藓只有假根' },
  { re: /(都|均|共同).{0,8}(有|具有).{0,4}种子.{0,4}(和|、).{0,4}果实/, test: g => truthy(g.attrs.种子) && truthy(g.attrs.果实),
    why: '裸子植物没有果实' },
];

/* ══════════════════════════════════════════════════════════════════
   主解法
   ══════════════════════════════════════════════════════════════════ */

export function solvePlants(q) {
  const type = q.type;
  const opts = q.opts || [];
  const chain = [];

  /* ── 植物名 → 类群 ── */
  if (type === 'groupOf') {
    const g = groupOfPlant(q.name || q.stem);
    if (!g) return { ans: null, chain: [`认不出「${q.name || q.stem}」属于哪一类群`] };
    chain.push(`「${g.hit}」→ ${g.group}（命中类群成员「${g.hit}」）`);
    const p = opts.findIndex(o => String(o).includes(g.group));
    if (!opts.length) return { ans: g.group, chain };
    if (p < 0) return { ans: null, chain: [...chain, `选项里没有「${g.group}」`] };
    return { ans: 'ABCD'[p], chain: [...chain, `→ 选 ${'ABCD'[p]}`] };
  }

  /* ── 选出属于某类群的一项 ── */
  if (type === 'pickGroup') {
    const tg = plantGroup(q.target);
    if (!tg) return { ans: null, chain: [`不认识类群「${q.target}」`] };
    const hits = [];
    for (let i = 0; i < opts.length; i++) {
      const body = String(opts[i]).replace(/^[A-D][.、．]\s*/, '');
      const g = groupOfPlant(body);
      chain.push(`选项 ${'ABCD'[i]}「${body}」→ ${g ? g.group : '未收录'}`);
      if (g && g.id === tg.id) hits.push(i);
    }
    if (hits.length === 1) return { ans: 'ABCD'[hits[0]], chain: [...chain, `唯一属于${q.target}的是 ${'ABCD'[hits[0]]}`] };
    if (hits.length > 1) return { ans: null, chain: [...chain, `有 ${hits.length} 项都属于${q.target}，无法唯一定位`] };
    return { ans: null, chain: [...chain, `没有选项属于${q.target}`] };
  }

  /* ── 选孢子植物（藻类 / 苔藓 / 蕨类 三类合称） ── */
  if (type === 'pickSpore') {
    const hits = [];
    for (let i = 0; i < opts.length; i++) {
      const body = String(opts[i]).replace(/^[A-D][.、．]\s*/, '');
      const g = groupOfPlant(body);
      const isSpore = g && ['algae', 'bryophyte', 'fern'].includes(g.id);
      chain.push(`选项 ${'ABCD'[i]}「${body}」→ ${g ? g.group : '未收录'}${isSpore ? '（孢子植物）' : ''}`);
      if (isSpore) hits.push(i);
    }
    if (hits.length === 1) return { ans: 'ABCD'[hits[0]], chain: [...chain, `唯一属于孢子植物的是 ${'ABCD'[hits[0]]}`] };
    return { ans: null, chain: [...chain, hits.length ? `${hits.length} 项都是孢子植物` : '没有孢子植物'] };
  }

  /* ── 组合选项：①②③ 里哪些符合 ── */
  if (type === 'pickGroupMulti') {
    const tg = plantGroup(q.target);
    if (!tg) return { ans: null, chain: [`不认识类群「${q.target}」`] };
    const items = q.items || [];
    const ok = items.map((it) => {
      const g = groupOfPlant(it);
      const yes = g && g.id === tg.id;
      chain.push(`${it} → ${g ? g.group : '未收录'}${yes ? ' ✓' : ''}`);
      return yes;
    });
    const okHits = [];
    for (let i = 0; i < opts.length; i++) {
      const body = String(opts[i]).replace(/^[A-D][.、．]\s*/, '');
      const nums = [...body.matchAll(/[①②③④⑤⑥⑦⑧⑨]/g)].map(m => '①②③④⑤⑥⑦⑧⑨'.indexOf(m[0]));
      if (!nums.length) continue;
      const all = nums.every(n => ok[n]);
      chain.push(`选项 ${'ABCD'[i]}「${body}」→ ${all ? '全部属于' : '含不属于的'}`);
      if (all) okHits.push(i);
    }
    if (okHits.length === 1) return { ans: 'ABCD'[okHits[0]], chain: [...chain, `唯一全部属于的是 ${'ABCD'[okHits[0]]}`] };
    return { ans: null, chain: [...chain, okHits.length ? `${okHits.length} 个选项都全属于` : '没有选项与判定结果一致'] };
  }

  /* ── 特征组合 → 类群（这一章真正的「算」） ── */
  if (type === 'byFeature') {
    const stem = String(q.stem || '');

    /* 「孢子囊群」是蕨类的身份证，有它就不用再算别的 */
    if (/孢子囊/.test(stem)) {
      chain.push('题干出现「孢子囊群」——孢子囊群是蕨类植物叶背面的结构');
      const p = opts.findIndex(o => String(o).includes('蕨类'));
      if (!opts.length) return { ans: '蕨类植物', chain };
      if (p < 0) return { ans: null, chain: [...chain, '选项里没有蕨类植物'] };
      return { ans: 'ABCD'[p], chain: [...chain, `→ 选 ${'ABCD'[p]}`] };
    }

    const feat = q.feat || parseFeature(stem);
    const keys = Object.keys(feat || {});
    if (!keys.length) return { ans: null, chain: ['题干里没抽到任何可判特征'] };
    chain.push(`抽到特征：${keys.map(k => `${k}=${feat[k] ? '有' : '无'}`).join('，')}`);
    const g = groupByFeature(feat);
    if (!g) return { ans: null, chain: [...chain, '没有类群符合这组特征'] };
    if (g.ambiguous) {
      return { ans: null, chain: [...chain, `符合的类群不唯一：${g.ambiguous.map(x => x.name).join('、')}，特征不够定类`] };
    }
    chain.push(`唯一符合的类群：${g.name}`);
    if (!opts.length) return { ans: g.name, chain };
    /* 选项可能直接写类群名，也可能给具体植物名（肾蕨、葫芦藓），两种都要认 */
    const p = opts.findIndex(o => {
      const body = String(o).replace(/^[A-D][.、．]\s*/, '');
      if (body.includes(g.name)) return true;
      const pg = groupOfPlant(body);
      return pg && pg.id === g.id;
    });
    if (p < 0) return { ans: null, chain: [...chain, `选项里没有「${g.name}」`] };
    return { ans: 'ABCD'[p], chain: [...chain, `→ 选 ${'ABCD'[p]}`] };
  }

  /* ── 某类群有无某特征 ── */
  if (type === 'feature') {
    const v = hasFeature(q.group, q.feature);
    if (v === null) return { ans: null, chain: [`「${q.group}」的「${q.feature}」不在矩阵里`] };
    chain.push(`${q.group}的${q.feature}：${v ? '有' : '无'}`);
    return { ans: v ? '有' : '无', chain };
  }

  /* ── 某类群具有哪些器官（器官组合选项） ── */
  if (type === 'organSet') {
    const g = plantGroup(q.group);
    if (!g) return { ans: null, chain: [`不认识类群「${q.group}」`] };
    chain.push(`${q.group}的器官：根=${truthy(g.attrs.根) ? '有' : '无'}，茎=${truthy(g.attrs.茎) ? '有' : '无'}，叶=${truthy(g.attrs.叶) ? '有' : '无'}，花=${truthy(g.attrs.花) ? '有' : '无'}，果实=${truthy(g.attrs.果实) ? '有' : '无'}，种子=${truthy(g.attrs.种子) ? '有' : '无'}`);
    const okSet = [];
    for (let i = 0; i < opts.length; i++) {
      const body = String(opts[i]).replace(/^[A-D][.、．]\s*/, '');
      const organs = ['根', '茎', '叶', '花', '果实', '种子'].filter(k => body.includes(k));
      const bad = organs.filter(k => !truthy(g.attrs[k]));
      chain.push(`选项 ${'ABCD'[i]}「${body}」→ 含${organs.join('、')}${bad.length ? `，其中${bad.join('、')}它没有` : '，全部具备'}`);
      if (!bad.length && organs.length) okSet.push(i);
    }
    if (okSet.length === 1) return { ans: 'ABCD'[okSet[0]], chain: [...chain, `唯一符合的是 ${'ABCD'[okSet[0]]}`] };
    return { ans: null, chain: [...chain, okSet.length ? `${okSet.length} 项都符合` : '没有符合的选项'] };
  }

  /* ── 找出有/无某特征的植物 ── */
  if (type === 'pickFeature') {
    const feats = Array.isArray(q.feature) ? q.feature : [q.feature];
    /* 注意用 wantFeature，不能读 q.want —— q.want 是答案字母 */
    const want = q.wantFeature !== false;
    const hits = [];
    for (let i = 0; i < opts.length; i++) {
      const body = String(opts[i]).replace(/^[A-D][.、．]\s*/, '');
      const g = groupOfPlant(body);
      if (!g) { chain.push(`选项 ${'ABCD'[i]}「${body}」→ 未收录`); continue; }
      const vals = feats.map(f => truthy(g.attrs[f]));
      const allMatch = want ? vals.every(Boolean) : vals.every(v => !v);
      chain.push(`选项 ${'ABCD'[i]}「${body}」→ ${g.group}，${feats.map((f, j) => `${f}=${vals[j] ? '有' : '无'}`).join('，')}${allMatch ? ' ✓' : ''}`);
      if (allMatch) hits.push(i);
    }
    if (hits.length === 1) return { ans: 'ABCD'[hits[0]], chain: [...chain, `唯一符合的是 ${'ABCD'[hits[0]]}`] };
    return { ans: null, chain: [...chain, hits.length ? `${hits.length} 项都符合` : '没有符合的选项'] };
  }

  /* ── 几类植物的共同特征 ── */
  if (type === 'commonFeature') {
    const gs = (q.groups || []).map(n => plantGroup(n)).filter(Boolean);
    if (!gs.length) return { ans: null, chain: ['没有给出要比的类群'] };
    chain.push(`比较类群：${gs.map(g => g.name).join('、')}`);
    const hits = [];
    for (let i = 0; i < opts.length; i++) {
      const body = String(opts[i]).replace(/^[A-D][.、．]\s*/, '');
      const r = COMMON_FEATURE_RULES.find(x => x.re.test(body));
      if (!r) { chain.push(`选项 ${'ABCD'[i]}「${body}」→ 判不出`); continue; }
      const ok = gs.every(g => r.test(g));
      chain.push(`选项 ${'ABCD'[i]}「${body}」→ ${ok ? '共同具备' : '不是共同具备'}${ok ? '' : '（' + r.why + '）'}`);
      if (ok) hits.push(i);
    }
    if (hits.length === 1) return { ans: 'ABCD'[hits[0]], chain: [...chain, `唯一共同具备的是 ${'ABCD'[hits[0]]}`] };
    return { ans: null, chain: [...chain, hits.length ? `${hits.length} 项都成立` : '没有选项成立'] };
  }

  /* ── 与某植物同类群的一项 ── */
  if (type === 'sameGroup') {
    let base = q.name;
    if (!base) {
      const m = String(q.stem || '').match(/与\s*[“"「]?([^”"」与，,。的]{1,8}?)[”"」]?\s*(?:亲缘关系|同属|同类)/);
      if (m) base = m[1];
    }
    const a = groupOfPlant(base);
    if (!a) return { ans: null, chain: [`「${base}」的类群未收录`] };
    chain.push(`基准「${a.hit}」→ ${a.group}`);
    const hits = [];
    for (let i = 0; i < opts.length; i++) {
      const body = String(opts[i]).replace(/^[A-D][.、．]\s*/, '');
      const g = groupOfPlant(body);
      chain.push(`选项 ${'ABCD'[i]}「${body}」→ ${g ? g.group : '未收录'}`);
      if (g && g.id === a.id) hits.push(i);
    }
    if (hits.length === 1) return { ans: 'ABCD'[hits[0]], chain: [...chain, `唯一同类群的是 ${'ABCD'[hits[0]]}（同为${a.group}）`] };
    return { ans: null, chain: [...chain, hits.length ? `${hits.length} 项同类群` : '没有同类群的选项'] };
  }

  /* ── 选项是「A和B」，找出同属一个类群的一对 ── */
  if (type === 'pairGroup') {
    const hits = [];
    for (let i = 0; i < opts.length; i++) {
      const body = String(opts[i]).replace(/^[A-D][.、．]\s*/, '');
      const parts = body.split(/和|与|、/).map(x => x.trim()).filter(Boolean);
      if (parts.length < 2) continue;
      const gs = parts.map(p => groupOfPlant(p));
      chain.push(`选项 ${'ABCD'[i]}「${body}」→ ${gs.map((g, j) => `${parts[j]}:${g ? g.group : '未收录'}`).join('，')}`);
      if (gs.every(g => g) && gs.every(g => g.id === gs[0].id)) hits.push(i);
    }
    if (hits.length === 1) return { ans: 'ABCD'[hits[0]], chain: [...chain, `唯一同类群的一组是 ${'ABCD'[hits[0]]}`] };
    return { ans: null, chain: [...chain, hits.length ? `${hits.length} 组都同类群` : '没有同类群的一组'] };
  }

  /* ── 陈述真伪 ── */
  if (type === 'judge') {
    const r = judgePlantStatement(q.stem, q.stem);
    if (!r) return { ans: null, chain: ['没有规则能判这条陈述'] };
    return { ans: r.truth ? '√' : '×', chain: [`陈述「${r.hit}」→ ${r.truth ? '正确' : '错误'}：${r.why}`] };
  }

  /* ── 逐项判真伪，选唯一为真/为假的一项 ── */
  if (type === 'pickTrue' || type === 'pickFalse') {
    const want = type === 'pickTrue';
    const hits = [];
    let unknown = 0;
    for (let i = 0; i < opts.length; i++) {
      const body = String(opts[i]).replace(/^[A-D][.、．]\s*/, '');
      const r = judgePlantStatement(body, q.stem);
      if (!r) unknown++;
      const short = body.length > 26 ? body.slice(0, 26) + '…' : body;
      chain.push(`选项 ${'ABCD'[i]}「${short}」→ ${r ? (r.truth ? '真' : '假') : '判不出'}${r ? '（' + r.why + '）' : ''}`);
      if (r && r.truth === want) hits.push(i);
    }
    if (unknown > 0) return { ans: null, chain: [...chain, `${unknown} 个选项判不出，无法唯一定位`] };
    if (hits.length === 1) return { ans: 'ABCD'[hits[0]], chain: [...chain, `唯一符合的是 ${'ABCD'[hits[0]]}`] };
    return { ans: null, chain: [...chain, `有 ${hits.length} 个选项同时符合，规则不够细`] };
  }

  /* ── 原因题：问「这是因为」，按教材给出的原因关键词定位 ── */
  if (type === 'why') {
    const key = String(q.whyKey || '');
    if (!key) return { ans: null, chain: ['原因题没给关键词'] };
    const p = opts.findIndex(o => String(o).includes(key));
    if (p < 0) return { ans: null, chain: [`没有选项包含「${key}」`] };
    return { ans: 'ABCD'[p], chain: [`教材给出的原因包含「${key}」→ 选 ${'ABCD'[p]}`] };
  }

  /* ── 种子结构 → 功能 ── */
  if (type === 'seedPart') {
    const p = String(q.part || '').trim();
    const f = SEED.parts[p];
    if (!f) return { ans: null, chain: [`种子结构「${p}」不在表里`] };
    chain.push(`${p} → ${f}`);
    if (!opts.length) return { ans: f, chain };
    const kw = p === '胚' ? '幼体' : (p === '种皮' ? '保护' : p === '胚乳' ? '营养' : p);
    const idx = opts.findIndex(o => String(o).includes(kw));
    if (idx < 0) return { ans: null, chain: [...chain, `选项里没有「${kw}」`] };
    return { ans: 'ABCD'[idx], chain: [...chain, `→ 选 ${'ABCD'[idx]}`] };
  }

  /* ── 菜豆 vs 玉米 ── */
  if (type === 'seedDiff') {
    const a = SEED_DIFF.菜豆种子, b = SEED_DIFF.玉米种子;
    chain.push(`菜豆：子叶 ${a.子叶数} 片，${a.胚乳}胚乳，营养储存在${a.营养物质储存在}，${a.类群}`);
    chain.push(`玉米：子叶 ${b.子叶数} 片，${b.胚乳}胚乳，营养储存在${b.营养物质储存在}，${b.类群}`);
    chain.push(`相同点：${SEED_DIFF.相同点.join('、')}`);
    const key = q.key;
    if (!key) return { ans: null, chain: [...chain, '没说要比哪一项'] };
    const table = { 子叶数: [a.子叶数, b.子叶数], 胚乳: [a.胚乳, b.胚乳], 营养物质储存在: [a.营养物质储存在, b.营养物质储存在], 类群: [a.类群, b.类群] };
    if (!table[key]) return { ans: null, chain: [...chain, `「${key}」不在对照项里`] };
    return { ans: `菜豆${table[key][0]}，玉米${table[key][1]}`, chain };
  }

  /* ── 碘液染色：双子叶染子叶，单子叶染胚乳 ── */
  if (type === 'iodine') {
    const p = String(q.plant || '');
    const twoCot = ['蚕豆', '菜豆', '花生', '大豆', '豌豆', '桃', '苹果'];
    const oneCot = ['玉米', '小麦', '水稻', '高粱', '谷子'];
    let where = null;
    if (twoCot.some(x => p.includes(x))) where = '子叶';
    else if (oneCot.some(x => p.includes(x))) where = '胚乳';
    if (!where) return { ans: null, chain: [`不知道「${p}」是单子叶还是双子叶`] };
    chain.push(`${p} 是${where === '子叶' ? '双子叶' : '单子叶'}植物，营养物质储存在${where}里`);
    chain.push('遇碘变蓝是淀粉的特性，所以被染成蓝色的是储存营养物质的结构');
    const idx = opts.findIndex(o => String(o).includes(where));
    if (idx < 0) return { ans: null, chain: [...chain, `选项里没有「${where}」`] };
    return { ans: 'ABCD'[idx], chain: [...chain, `→ 选 ${'ABCD'[idx]}`] };
  }

  /* ── 类比题：外来结构「相当于」种子里的哪一部分 ── */
  if (type === 'seedAnalog') {
    const func = String(q.func || '');
    let target = null;
    if (/储存营养|提供营养|营养/.test(func)) {
      /* 菜豆没有胚乳，营养在子叶；玉米有胚乳 */
      target = (q.seed === '玉米') ? '胚乳' : '子叶';
      chain.push(`「${func}」的功能是储存营养`);
      chain.push(`${q.seed || '菜豆'}种子里储存营养的是${target}${(q.seed || '菜豆') === '菜豆' ? '（菜豆没有胚乳）' : ''}`);
    } else if (/保护/.test(func)) {
      target = '种皮';
      chain.push(`「${func}」的功能是保护，对应种皮`);
    } else if (/发育成(茎和叶|叶)/.test(func)) {
      target = '胚芽';
    } else if (/发育成根/.test(func)) {
      target = '胚根';
    }
    if (!target) return { ans: null, chain: [`不知道「${func}」该类比成哪个结构`] };
    const idx = opts.findIndex(o => String(o).includes(target));
    if (idx < 0) return { ans: null, chain: [...chain, `选项里没有「${target}」`] };
    return { ans: 'ABCD'[idx], chain: [...chain, `→ 选 ${'ABCD'[idx]}`] };
  }

  /* ── 种子 vs 孢子 ── */
  if (type === 'seedVsSpore') {
    return {
      ans: `种子：${SEED_VS_SPORE.种子}；孢子：${SEED_VS_SPORE.孢子}`,
      chain: [`${SEED_VS_SPORE.why}`],
    };
  }

  return { ans: null, chain: [`题型「${type}」未覆盖`] };
}
