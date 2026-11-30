/**
 * 教材 → 分词 → 关系。事实层就是教材本身，不另造事实。
 *
 * 教材是现实确认过的东西：书上写「三角形内角和等于180」，它就是真的。
 *   所以这里不做「假设 → 验证」，只做「读 → 抽」。
 *   和历史的区别：历史要先抽事件再判真伪（史料互相打架），
 *   数学教材没有这个问题，它的每句话都是事实。
 *
 * 抽的是关系骨架：句子里的锚点词决定这是什么关系，
 *   锚点两侧的词填进关系的槽位。骨架实例化之后就是义原的 premises/concludes。
 */
import fs from 'node:fs';
import { createSemanticLayer } from '../loader.js';

const sl = createSemanticLayer({});
// 输入用命令行给，不再硬编码 —— 一章一个文件，跑法一样。
//   不带参数时退回原来那份 12 句语料，方便对照。
const src = process.argv[2] || new URL('./corpus_triangle.md', import.meta.url).pathname;
const txt = fs.readFileSync(src, 'utf8');
const lines = txt.split('\n')
  .map(l => l.trim())
  .filter(l => l && !/^\d+\.\d+\s/.test(l) && !/^第[一二三四五六七八九十]+章/.test(l))
  .map(l => l.replace(/^\d+\.\s*/, ''));

/**
 * 句式模板。按顺序匹配，先匹配上的赢。
 *   need 是必须出现的锚点词（按顺序），from/to 是槽位在锚点前后的取值方式。
 *   模板只描述「骨架长什么样」，不描述「意思是什么」—— 意思是槽位填进去之后才有的。
 */
const PATTERNS = [
  {
    id: 'IMPLY', zh: '条件句',
    test: t => t.includes('如果') && t.includes('那么'),
    run: t => {
      const a = t.indexOf('如果'), b = t.indexOf('那么');
      return { 前件: t.slice(a + 1, b), 后件: t.slice(b + 1) };
    },
  },
  {
    id: 'DEF_CALLED', zh: '定义句',
    test: t => t.includes('叫做') || t.includes('称为'),
    run: t => {
      const i = t.includes('叫做') ? t.indexOf('叫做') : t.indexOf('称为');
      return { 条件: t.slice(0, i), 名称: t.slice(i + 1).filter(w => w !== '叫做' && w !== '称为') };
    },
  },
  {
    id: 'COMP2', zh: '互余句',
    test: t => t.includes('互余') || t.includes('互补'),
    run: t => {
      const k = t.includes('互余') ? '互余' : '互补';
      const i = t.indexOf(k);
      return { 关系: k, 对象: t.slice(0, i), 载体: t.slice(0, t.indexOf('的')) };
    },
  },
  {
    id: 'COINCIDE', zh: '重合句',
    test: t => t.includes('互相') && t.includes('重合'),
    run: t => {
      const i = t.indexOf('互相');
      return { 对象们: t.slice(0, i), 载体: t.slice(0, t.indexOf('的')) };
    },
  },
  {
    id: 'EQ_SUM', zh: '求和等式句',
    test: t => t.includes('等于') && t.includes('和'),
    run: t => {
      const i = t.indexOf('等于');
      return { 左: t.slice(0, i), 右: t.slice(i + 1) };
    },
  },
  {
    id: 'EQ_PLAIN', zh: '等式句',
    test: t => t.includes('等于'),
    run: t => {
      const i = t.indexOf('等于');
      return { 左: t.slice(0, i), 右: t.slice(i + 1) };
    },
  },
  {
    id: 'INEQ', zh: '不等式句',
    test: t => t.includes('大于') || t.includes('小于'),
    run: t => {
      const k = t.includes('大于') ? '大于' : '小于';
      const i = t.indexOf(k);
      return { 关系: k, 左: t.slice(0, i), 右: t.slice(i + 1) };
    },
  },
  {
    id: 'CONGRUENT', zh: '全等句',
    test: t => t.includes('全等'),
    run: t => {
      const i = t.indexOf('全等');
      return { 条件: t.slice(0, i), 结论: t.slice(i) };
    },
  },
  {
    id: 'EQ_SAME', zh: '相等句',
    test: t => t.includes('相等'),
    run: t => {
      const i = t.indexOf('相等');
      return { 属性: t.slice(0, i), 主体: t.slice(0, t.indexOf('的')) };
    },
  },
];

const out = [];
let hit = 0;
for (const line of lines) {
  const s = line.replace(/^\d+\.\s*/, '').trim();
  const toks = sl.tokenize(s);
  const pat = PATTERNS.find(p => p.test(toks));
  if (pat) {
    hit++;
    out.push({ 原文: s, 词: toks, 句式: pat.id, 句式名: pat.zh, 槽位: pat.run(toks) });
    console.log(`[${pat.zh}] ${s}`);
    for (const [k, v] of Object.entries(pat.run(toks))) {
      console.log(`     ${k}: ${Array.isArray(v) ? v.join(' ') : v}`);
    }
  } else {
    out.push({ 原文: s, 词: toks, 句式: null });
    console.log(`[未识别] ${s}`);
  }
}
console.log(`\n识别 ${hit}/${lines.length}`);
const dst = process.argv[3] || new URL('./extract.json', import.meta.url).pathname;
fs.writeFileSync(dst, JSON.stringify(out, null, 1));
