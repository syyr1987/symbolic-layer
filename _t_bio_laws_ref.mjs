/**
 * _t_bio_laws_ref.mjs —— 法则引用完整性检查
 *
 * 每条 WHY 的 laws 字段写的是法则 id。写错了不会报错，只会静默失效：
 * reason() 查不到就不拼那一段，答案看起来仍然「有内容」，只是少了机制那一层。
 * 第七章曾经写过 L-threshold / L-fit / L-model 三个根本不存在的 id，
 * 靠肉眼翻是翻不出来的——必须让机器对着 LAWS 表核一遍。
 */
import { LAWS } from './bio/causal.mjs';
import { ALL_WHY, ALL_FAIL, ALL_SCENE } from './bio/open_qa.mjs';

const HAVE = new Set(LAWS.map(l => l.id));

let bad = 0, total = 0, noLaw = 0;
const unref = new Map();   // 法则 → 被谁引用

for (const w of ALL_WHY) {
  const id = w.id || (w.feat || []).join('+');
  if (!w.laws || !w.laws.length) { noLaw++; continue; }
  for (const l of w.laws) {
    total++;
    if (!HAVE.has(l)) {
      bad++;
      console.log(`✘ ${id} 引用了不存在的法则 ${l}`);
    } else {
      if (!unref.has(l)) unref.set(l, []);
      unref.get(l).push(id);
    }
  }
}

/* 反向：从没被任何知识条引用的法则。不是错，只说明它是死条文。 */
const dead = LAWS.filter(l => !unref.has(l.id)).map(l => l.id);

console.log(`\n知识条 ${ALL_WHY.length} 条：带 laws ${ALL_WHY.length - noLaw}，不带 ${noLaw}`);
console.log(`法则引用 ${total} 处：有效 ${total - bad}，悬空 ${bad}`);
console.log(`法则表 ${LAWS.length} 条：被引用 ${unref.size}，未被引用 ${dead.length}`);
if (dead.length) console.log(`  未引用：${dead.join(' ')}`);
if (bad) process.exitCode = 1;
else console.log('\n引用全部有效。');
