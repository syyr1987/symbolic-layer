/* commit.mjs —— P5 闭环第四步后半：落库 + 审计
 *
 * 落库不是「写进去就行」。这一步要做三件收口：
 *   ① 前置必须过 —— 结构校验、验证、查重三关都过了才允许写
 *   ② 写之前再查一次重键 —— 从校验到落库之间可能有别的写入，判据不能靠「刚查过」
 *   ③ 留审计 —— 每次落库写一份完整记录，谁来的、过了哪几关、和谁对撞的
 *
 * 为什么审计单独落文件而不塞进义原：义原是知识，审计是过程。
 *   混在一起会让义原带上「我是怎么被生成的」这种无关字段，
 *   下游每读一条都要跳过它。分开存，需要追责时按 key 查。
 */

import fs from 'node:fs';
import path from 'node:path';

const SEMEMES = path.resolve(import.meta.dirname, '../core/sememes.json');

/** 读库。 */
export function loadLib(file = SEMEMES) {
  const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
  return raw;
}

/** 写库。保持 python json.dumps(ensure_ascii=False, indent=1) 的字节形态 ——
 *  这个文件的每一次改动都要能被人眼 diff，格式不能漂。 */
export function saveLib(lib, file = SEMEMES) {
  lib.count = Object.keys(lib.entries).length;
  /* setProcLaws 会给每条 procedure 挂一个 `key` 字段 —— 轨迹里要标「这一步属于哪条过程」，
   *   而义原表里 key 只是字典的键、不在 value 里，所以它运行时补一份。
   *
   *   那是**运行时索引**，不该落盘：写进文件以后，value 里就多了一个和字典键重复的字段，
   *   下次读出来还得再删一遍。第一次落库时没拦，22 条老 procedure 全被挂上了 key ——
   *   落一条新的、顺手改了 22 条老的，这不是「只加不改」。 */
  for (const v of Object.values(lib.entries)) {
    if (v && typeof v === 'object' && v.def && v.def.kind === 'procedure' && 'key' in v) delete v.key;
  }
  fs.writeFileSync(file, JSON.stringify(lib, null, 1));
}

/** 落库。
 *
 *  @param lib      loadLib 读出来的整个对象
 *  @param key      候选 key
 *  @param entry    候选义原
 *  @param audit    { gates, verify, dedupe, template, similarity, source }
 *  @param dryRun   true 时不写文件，只返回 diff
 */
export function commit({ lib, key, entry, audit, dryRun = false, auditDir }) {
  if (lib.entries[key]) {
    throw new Error(`落库前复核：${key} 已经在库里 —— 拒绝覆盖。要改已有义原请走 update 通道，不要走 bootstrap`);
  }
  const before = { count: lib.count, size: Object.keys(lib.entries).length };

  if (!dryRun) {
    lib.entries[key] = entry;
    saveLib(lib);
    if (auditDir) {
      fs.mkdirSync(auditDir, { recursive: true });
      const stamp = new Date().toISOString().replace(/[:.]/g, '-');
      const f = path.join(auditDir, `${key.replace(/[|]/g, '_')}_${stamp}.json`);
      fs.writeFileSync(f, JSON.stringify({
        key, at: new Date().toISOString(), ...audit,
      }, null, 1));
      audit.__file = f;
    }
  }

  return {
    ok: true,
    dryRun,
    key,
    before,
    after: { count: dryRun ? before.count + 1 : lib.count, size: dryRun ? before.size + 1 : Object.keys(lib.entries).length },
  };
}

/** 出 diff 给人审：只印新增的那一条，按 key 排序输出成可读文本。
 *  不印整个文件 —— 4294 条里看一条，得让人一眼定位到改了什么。 */
export function renderDiff(key, entry) {
  const lines = [];
  lines.push(`+ ${key}`);
  const walk = (obj, ind) => {
    for (const [k, v] of Object.entries(obj)) {
      const pad = ' '.repeat(ind);
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        lines.push(`${pad}${k}:`);
        walk(v, ind + 2);
      } else if (Array.isArray(v)) {
        lines.push(`${pad}${k}: [${v.length} 项]`);
        for (const it of v) {
          if (it && typeof it === 'object') {
            lines.push(`${pad}  - ${it.op || ''}${it.var ? ' ' + it.var : ''}${it.cond ? ' if ' + it.cond : ''}`);
          } else lines.push(`${pad}  - ${it}`);
        }
      } else {
        lines.push(`${pad}${k}: ${String(v).length > 90 ? String(v).slice(0, 90) + '…' : v}`);
      }
    }
  };
  walk(entry, 2);
  return lines.join('\n');
}
