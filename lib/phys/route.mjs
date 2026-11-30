// 统一「最长专用词优先」路由
//
// 解决的问题：874 个对象函数原先各写各的 if 正则分支，命中顺序 = 代码书写顺序，
// 宽泛的短词写在前面就会抢走更长的专用词（电荷抢走电荷量、电场线抢走电场线的特点）。
// 靠人肉在宽泛分支前插「排除分支」是打补丁，全库 73 处，每章都可能漏。
//
// 本模块把命中顺序交给机器：每个词只归属一个对象，查询时取「最长的命中词」所属对象。
// 长的专用词永远先赢，不需要任何排除分支。

export const NN = (q) => (q === '' || q === null || q === undefined ? '' : String(q).replace(/\s/g, ''));

// routes: [{ key, name, terms: ['专用词', ...], res: [/补充正则/] }]
// 返回命中的 route；空输入或全不命中返回 null。
export function pickRoute(s, routes) {
  if (!s) return null;
  let best = null;
  let bestLen = 0;
  for (const r of routes) {
    for (const t of r.terms) {
      const tt = NN(t);
      if (tt.length > bestLen && s.includes(tt)) {
        best = r;
        bestLen = tt.length;
      }
    }
  }
  if (best) return best;
  // 词全不中才轮到正则型补充（如「E=F/q」「9.0×10⁹」这类不是词的模式）
  for (const r of routes) {
    for (const re of r.res || []) if (re.test(s)) return r;
  }
  return null;
}

// 对象函数的统一骨架：命中自己的 key 返回对象，命中别人的更长词返回带说明的 EMPTY。
export function routeOf(q, routes, key, obj, emptyFn, missHint) {
  const s = NN(q);
  if (!s) return null;
  const r = pickRoute(s, routes);
  if (r && r.key === key) return obj;
  const hint = r ? `问的是「${r.name}」，${missHint}` : `没有命中「${obj['对象'] || ''}」的任何专用词，${missHint}`;
  return emptyFn(hint);
}

// 建表自检：同一个词被多个对象同时声明是「短词抢长词」的温床，必须当场报出来。
// 返回 { dup: [[词, [key...]]], shadow: [[短词, 长词, 短词key, 长词key]] }
export function checkRoutes(routes) {
  const owner = new Map();
  for (const r of routes) {
    for (const t of r.terms) {
      const tt = NN(t);
      if (!owner.has(tt)) owner.set(tt, []);
      owner.get(tt).push(r.key);
    }
  }
  const dup = [...owner.entries()].filter(([, ks]) => new Set(ks).size > 1);
  // 一个词是另一个词的子串，且归属不同对象 → 依赖长度分流，需要确认是设计意图
  const all = [...owner.keys()];
  const shadow = [];
  for (const a of all) {
    for (const b of all) {
      if (a !== b && b.includes(a) && a.length < b.length) {
        const ka = owner.get(a)[0], kb = owner.get(b)[0];
        if (ka !== kb) shadow.push([a, b, ka, kb]);
      }
    }
  }
  return { dup, shadow };
}
