/**
 * 世界层的场景表示 —— 同一个场景，出图和出话
 *
 * 语言层用词说一遍，世界层用图说一遍，同一个东西的两个出口。
 *   义原层在里面不用自己证明自己对，把话说两遍，外面的人一对就知道对不对。
 *
 * 这一层**不存图，存场景**。图是渲染出来的：
 *   场景结构 →┬→ 渲染器：出 SVG
 *             └→ 语言器：出中文
 * 两边都从同一份数据出，改一个力，图和话一起变。
 *
 * 为什么场景里不写坐标：写死坐标的图换一个角度就废了。
 *   场景写的是「这块在斜面上」「这个力垂直斜面」，具体画到哪由几何算。
 *   所以场景能复用、能改参数、能校验 —— 而一张手画的 SVG 什么都做不了。
 *
 * 为什么角度只写一处：斜面写 `angle: 30`，线段端点由它算，物块位置也由它算。
 *   如果斜面几何写一份、已知条件里再写一份「θ=30°」，改一处忘一处，
 *   就会出现「图上 45°、话里说 30°」这种自相矛盾 —— 而且不报错。
 *
 * 纯函数：同一份场景渲染多少次结果都一样。这是能校验的前提。
 */

/* ══════════ 一、几何展开 ══════════
 *
 * 场景写语义（这块在斜面上、这个力垂直斜面），坐标是算出来的。
 * 渲染和说话都走这一步 —— 两边看的是同一份坐标，不会各算一套。
 */

function unit(v) {
  const n = Math.hypot(v[0], v[1]) || 1;
  return [v[0] / n, v[1] / n];
}

/** 把场景的语义几何展开成实际坐标。 */
export function resolveGeom(scene) {
  const geo = {};
  const objs = scene.objects || [];

  // 第一遍：线段（斜面的端点可以由 angle + length 算）
  for (const o of objs) {
    const g = o.geom || {};
    if (g.type !== 'line') continue;
    if (Array.isArray(g.from) && Array.isArray(g.to)) {
      geo[o.id] = { type: 'line', from: g.from.slice(), to: g.to.slice() };
    } else if (typeof o.angle === 'number') {
      const L = o.length || 5;
      const a = o.angle * Math.PI / 180;
      const from = Array.isArray(g.from) ? g.from.slice() : [0, 0];
      geo[o.id] = { type: 'line', from, to: [from[0] + L * Math.cos(a), from[1] + L * Math.sin(a)] };
    }
  }

  // 第二遍：依赖别的对象的（物块贴在斜面上）
  for (const o of objs) {
    const g = o.geom || {};
    if (g.type !== 'rect') continue;
    if (o.on && geo[o.on]) {
      const host = geo[o.on];
      const t = o.at === undefined ? 0.5 : o.at;
      const x = host.from[0] + (host.to[0] - host.from[0]) * t;
      const y = host.from[1] + (host.to[1] - host.from[1]) * t;
      const ang = Math.atan2(host.to[1] - host.from[1], host.to[0] - host.from[0]) * 180 / Math.PI;
      const size = g.size || [0.72, 0.46];
      geo[o.id] = { type: 'rect', at: [x, y], angle: ang, size, center: rectCenter(x, y, ang, size) };
    } else if (Array.isArray(g.at)) {
      const ang = g.angle || 0, size = g.size || [0.72, 0.46];
      geo[o.id] = { type: 'rect', at: g.at.slice(), angle: ang, size, center: rectCenter(g.at[0], g.at[1], ang, size) };
    }
  }

  return geo;
}

/** 方块的几何中心：底面中点沿法向抬半个高。
 *  受力分析图统一从重心画力 —— 从接触点画会穿进方块里，看着像力长在斜面上。 */
function rectCenter(bx, by, angDeg, size) {
  const a = angDeg * Math.PI / 180;
  const h = size[1];
  return [bx - Math.sin(a) * h / 2, by + Math.cos(a) * h / 2];
}

/** 线段的角度（度）。 */
function segAngle(geo) {
  return Math.atan2(geo.to[1] - geo.from[1], geo.to[0] - geo.from[0]) * 180 / Math.PI;
}

function segDir(geo) {
  return unit([geo.to[0] - geo.from[0], geo.to[1] - geo.from[1]]);
}

/* ══════════ 二、方向语义 ══════════
 *
 * 力的方向不写坐标，写「它相对什么东西朝哪」：
 *   "down"                          竖直向下
 *   {normal_to: "incline", out: 1}  垂直斜面，朝外
 *   {along: "incline", sense: "up"} 沿斜面，朝上
 * 换斜面角度，这些方向自动跟着变 —— 写死 (0,-1) 的图换个角度就得重画。
 */

function findObj(scene, id) {
  const o = (scene.objects || []).find(x => x.id === id);
  if (!o) throw new Error(`场景里没有对象「${id}」`);
  return o;
}

export function resolveDir(dir, scene, geo) {
  if (typeof dir === 'string') {
    switch (dir) {
      case 'down': return [0, -1];
      case 'up': return [0, 1];
      case 'left': return [-1, 0];
      case 'right': return [1, 0];
      default: throw new Error(`认不出的方向名「${dir}」`);
    }
  }
  if (dir && dir.normal_to) {
    const g = geo[dir.normal_to];
    if (!g) throw new Error(`场景里没有对象「${dir.normal_to}」`);
    if (g.type !== 'line') throw new Error(`「${dir.normal_to}」不是线段，算不出法向`);
    const d = segDir(g);
    const n = [-d[1], d[0]];
    const s = dir.out === -1 ? -1 : 1;
    return unit([n[0] * s, n[1] * s]);
  }
  if (dir && dir.along) {
    const g = geo[dir.along];
    if (!g) throw new Error(`场景里没有对象「${dir.along}」`);
    if (g.type !== 'line') throw new Error(`「${dir.along}」不是线段，算不出切向`);
    const d = segDir(g);
    // 沿线段「向上」= 逆着线段画的方向（线段从低处画到高处）
    // segDir 是 from→to，斜面 from 在底端、to 在顶端，所以 from→to 本身就是「向上」。
    // 这里曾经写反过：图上摩擦力画成沿斜面向下，而「话」还说「沿斜面向上」—— 图和话对不上。
    const s = dir.sense === 'up' ? 1 : -1;
    return unit([d[0] * s, d[1] * s]);
  }
  throw new Error(`认不出的方向：${JSON.stringify(dir)}`);
}

/** 力的方向印成人话。对象用中文名，不用 id。 */
function dirText(dir, scene) {
  if (typeof dir === 'string') {
    return { down: '竖直向下', up: '竖直向上', left: '水平向左', right: '水平向右' }[dir] || dir;
  }
  if (dir && dir.normal_to) {
    const o = findObj(scene, dir.normal_to);
    return `垂直${o.kind}${dir.out === -1 ? '向内' : '向外'}`;
  }
  if (dir && dir.along) {
    const o = findObj(scene, dir.along);
    return `沿${o.kind}${dir.sense === 'up' ? '向上' : '向下'}`;
  }
  return '方向不明';
}

/* ══════════ 三、校验 ══════════
 *
 * 这一层是「外面校验」的机器那一半。人看图是另一半。
 * 只查结构能不能成立，不查物理对不对 —— 后者得靠人。
 */

export function validateScene(scene) {
  const errs = [];
  if (!scene || typeof scene !== 'object') return ['场景不是对象'];
  if (!scene.world) errs.push('没有 world —— 场景不知道自己在哪个世界');

  const objs = scene.objects || [];
  if (!objs.length) errs.push('场景里一个对象都没有');

  const ids = new Set();
  for (const o of objs) {
    if (!o.id) { errs.push('有对象没有 id'); continue; }
    if (ids.has(o.id)) errs.push(`对象 id 重复：${o.id}`);
    ids.add(o.id);
    if (!o.kind) errs.push(`对象「${o.id}」没有 kind`);
  }

  // 几何能不能算出来 —— 算不出来说明场景写错了
  let geo = {};
  try { geo = resolveGeom(scene); }
  catch (e) { errs.push(`几何展开失败：${e.message}`); }

  for (const o of objs) {
    const g = o.geom || {};
    if (g.type === 'line' && !geo[o.id]) {
      errs.push(`对象「${o.id}」是线段，但既没给端点也没给角度`);
    }
    if (g.type === 'rect' && !geo[o.id]) {
      errs.push(`对象「${o.id}」是方块，但既没给位置也没给依附对象`);
    }
    if (o.on && !ids.has(o.on)) errs.push(`对象「${o.id}」依附在不存在的对象「${o.on}」上`);
  }

  for (const f of (scene.forces || [])) {
    if (!f.on) { errs.push('有力没写作用在谁身上'); continue; }
    if (!ids.has(f.on)) errs.push(`力作用在不存在的对象「${f.on}」上`);
    if (!f.label) errs.push(`作用在「${f.on}」上的力没有标签`);
    if (!f.dir) errs.push(`力「${f.label}」没有方向`);
    else {
      try { resolveDir(f.dir, scene, geo); }
      catch (e) { errs.push(`力「${f.label}」方向算不出来：${e.message}`); }
    }
  }

  return errs;
}

/* ══════════ 四、渲染 ══════════
 *
 * 场景进，SVG 出。纯函数：同一份场景渲多少次都一样。
 * 物理坐标 y 朝上，SVG 坐标 y 朝下 —— 投影时翻一次，别的地方一律用物理坐标。
 */

const PROJ_DEF = { w: 760, h: 460, ox: 110, oy: 380, scale: 72 };

/** 场景在物理坐标里的包围盒：所有线段端点、方块四角、力箭头尖端、坐标轴末端。
 *
 *  为什么要有这个：投影参数写死（ox=110, oy=380, scale=72）时，内容只占画布中间一小块，
 *  右边和上方大片空白。换个角度或换个场景，内容跑到画布外也看不出来。
 *  按包围盒算投影，任何场景都自动铺满，不用一个个手调参数。
 */
function sceneBBox(scene, geo) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const add = (x, y) => {
    if (x < x0) x0 = x; if (x > x1) x1 = x;
    if (y < y0) y0 = y; if (y > y1) y1 = y;
  };
  for (const o of (scene.objects || [])) {
    const g = geo[o.id];
    if (!g) continue;
    if (g.type === 'line') { add(g.from[0], g.from[1]); add(g.to[0], g.to[1]); }
    else if (g.type === 'rect') {
      const a = (g.angle || 0) * Math.PI / 180, [w, h] = g.size;
      for (const [lx, ly] of [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]]) {
        add(g.at[0] + lx * Math.cos(a) - ly * Math.sin(a), g.at[1] + lx * Math.sin(a) + ly * Math.cos(a));
      }
    }
  }
  for (const f of (scene.forces || [])) {
    const host = geo[f.on];
    if (!host) continue;
    const [x, y] = host.center || host.at;
    const d = resolveDir(f.dir, scene, geo);
    const len = (f.len || 1.5) + 0.55;  // 给箭头尖和标签留位置
    add(x + d[0] * len, y + d[1] * len);
  }
  if (scene.frame && scene.frame.drawAxes) {
    const host = geo[scene.frame.origin];
    const c = host && (host.center || host.at);
    if (c) for (const dir of Object.values(scene.frame.drawAxes)) {
      const d = resolveDir(dir, scene, geo);
      add(c[0] + d[0] * 1.55, c[1] + d[1] * 1.55);
    }
  }
  if (!Number.isFinite(x0)) return { x0: 0, y0: 0, x1: 1, y1: 1 };
  return { x0, y0, x1, y1 };
}

function projector(opts = {}) {
  const o = { ...PROJ_DEF, ...opts };
  if (opts.bbox) {
    // 标题占了顶部 56px，所以上边距要单独留，不能四边等距
    const padX = 64, padTop = 84, padBottom = 52;
    const w = Math.max(o.x1 - o.x0, 1e-6) || 1, h = Math.max(o.y1 - o.y0, 1e-6) || 1;
    const { x0, y0, x1, y1 } = opts.bbox;
    const bw = Math.max(x1 - x0, 1e-6), bh = Math.max(y1 - y0, 1e-6);
    const scale = Math.min((o.w - padX * 2) / bw, (o.h - padTop - padBottom) / bh);
    const left = (o.w - bw * scale) / 2;
    const top = padTop + (o.h - padTop - padBottom - bh * scale) / 2;
    o.scale = scale;
    o.ox = left - x0 * scale;
    o.oy = top + y1 * scale;
  }
  return { ...o, p: (x, y) => [o.ox + x * o.scale, o.oy - y * o.scale] };
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** 箭头：线 + 手画的头。不用 marker，marker 在不同渲染器里表现不一致。 */
function arrow(pr, x1, y1, x2, y2, color, width = 2.4) {
  const [ax, ay] = pr.p(x1, y1);
  const [bx, by] = pr.p(x2, y2);
  const ang = Math.atan2(by - ay, bx - ax);
  const head = 11;
  const h1 = [bx - head * Math.cos(ang - 0.42), by - head * Math.sin(ang - 0.42)];
  const h2 = [bx - head * Math.cos(ang + 0.42), by - head * Math.sin(ang + 0.42)];
  return `<g>
    <line x1="${ax.toFixed(1)}" y1="${ay.toFixed(1)}" x2="${(bx - head * 0.7 * Math.cos(ang)).toFixed(1)}" y2="${(by - head * 0.7 * Math.sin(ang)).toFixed(1)}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>
    <polygon points="${bx.toFixed(1)},${by.toFixed(1)} ${h1[0].toFixed(1)},${h1[1].toFixed(1)} ${h2[0].toFixed(1)},${h2[1].toFixed(1)}" fill="${color}"/>
  </g>`;
}

function label(pr, x, y, text, color, dx = 0, dy = 0, size = 15) {
  const [px, py] = pr.p(x, y);
  return `<text x="${(px + dx).toFixed(1)}" y="${(py + dy).toFixed(1)}" fill="${color}" font-size="${size}" font-family="${FONT}" text-anchor="middle" dominant-baseline="middle">${esc(text)}</text>`;
}

const C = {
  ink: '#1f2937', faint: '#9ca3af', ground: '#374151', incline: '#4b5563',
  block: '#1e3a5f', blockFill: '#dbeafe',
  gravity: '#dc2626', normal: '#2563eb', friction: '#059669',
};

// 字体栈带上 CJK 回退：浏览器用系统字体，无头渲染器（ImageMagick / rsvg）退到 Noto，
// 否则中文会整块不显示 —— 而且不报错，只留一片空白。
// CJK 字体必须排前面：无头渲染器（cairosvg / ImageMagick）遇到第一个能解析的字体就停，
// `ui-sans-serif` 会被解析成没有中文字形的 DejaVu，然后整块中文变方块 —— 不报错。
const FONT = `'Noto Sans CJK SC','PingFang SC','Microsoft YaHei',ui-sans-serif,system-ui,-apple-system,'Segoe UI',sans-serif`;
const FONT_MONO = `'Noto Sans Mono CJK SC',ui-monospace,SFMono-Regular,monospace`;

function forceColor(kind) {
  if (/重力|weight|gravity/i.test(kind)) return C.gravity;
  if (/支持|法向|normal/i.test(kind)) return C.normal;
  if (/摩擦|friction/i.test(kind)) return C.friction;
  return C.ink;
}

function blockShape(pr, g) {
  const [cx, cy] = g.at;
  const ang = (g.angle || 0) * Math.PI / 180;
  const [w, h] = g.size;
  const pts = [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]].map(([lx, ly]) => {
    const rx = lx * Math.cos(ang) - ly * Math.sin(ang);
    const ry = lx * Math.sin(ang) + ly * Math.cos(ang);
    return pr.p(cx + rx, cy + ry);
  });
  return `<polygon points="${pts.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')}" fill="${C.blockFill}" stroke="${C.block}" stroke-width="2"/>`;
}

export function renderScene(scene, opts = {}) {
  const geo = resolveGeom(scene);
  const pr = projector({ ...opts, bbox: sceneBBox(scene, geo) });
  const parts = [`<rect width="${pr.w}" height="${pr.h}" fill="#ffffff"/>`];

  // 对象
  for (const o of (scene.objects || [])) {
    const g = geo[o.id];
    if (!g) continue;
    if (g.type === 'line') {
      const [ax, ay] = pr.p(...g.from);
      const [bx, by] = pr.p(...g.to);
      const col = o.kind === '地面' ? C.ground : C.incline;
      parts.push(`<line x1="${ax.toFixed(1)}" y1="${ay.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" stroke="${col}" stroke-width="3" stroke-linecap="round"/>`);
      if (o.kind === '地面') {
        for (let t = 0; t < 1; t += 0.062) {
          const x = ax + (bx - ax) * t, y = ay + (by - ay) * t;
          parts.push(`<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x - 7).toFixed(1)}" y2="${(y + 9).toFixed(1)}" stroke="${C.faint}" stroke-width="1.2"/>`);
        }
      }
      if (o.kind === '斜面' && o.angleLabel) {
        const deg = segAngle(g);
        // θ 放在斜面和地面的夹角平分线上：角度一变，位置跟着走。
        // 固定坐标在 60° 时会和重力的箭头撞在一起。
        const half = Math.abs(deg) / 2 * Math.PI / 180;
        const [lx, ly] = pr.p(g.from[0] + 0.92 * Math.cos(half), g.from[1] + 0.92 * Math.sin(half));
        // text-anchor=end：文字往左延伸，不会越过夹角去压重力的箭头
        parts.push(`<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" fill="${C.incline}" font-size="14" font-family="${FONT}" text-anchor="end">${esc(o.angleLabel)} = ${deg.toFixed(0)}°</text>`);
      }
    } else if (g.type === 'rect') {
      parts.push(blockShape(pr, g));
    }
  }

  // 力
  for (const f of (scene.forces || [])) {
    const host = geo[f.on];
    if (!host) continue;
    const [x, y] = host.center || host.at;
    const d = resolveDir(f.dir, scene, geo);
    const len = f.len || 1.5;
    const col = forceColor(f.kind);
    parts.push(arrow(pr, x, y, x + d[0] * len, y + d[1] * len, col));
    const tx = x + d[0] * (len + 0.3), ty = y + d[1] * (len + 0.3);
    parts.push(label(pr, tx, ty, f.label, col, 0, 0, 16));
    if (f.expr) parts.push(label(pr, tx, ty, f.expr, col, 0, 17, 12));
  }

  // 坐标系
  if (scene.frame && scene.frame.drawAxes) {
    const host = geo[scene.frame.origin];
    const c = host && (host.center || host.at);
    if (c) {
      for (const [name, dir] of Object.entries(scene.frame.drawAxes)) {
        const d = resolveDir(dir, scene, geo);
        parts.push(arrow(pr, c[0], c[1], c[0] + d[0] * 1.1, c[1] + d[1] * 1.1, C.faint, 1.4));
        parts.push(label(pr, c[0] + d[0] * 1.38, c[1] + d[1] * 1.38, name, C.faint, 0, 0, 13));
      }
    }
  }

  // 标题
  if (scene.title) {
    parts.push(`<text x="24" y="34" fill="${C.ink}" font-size="18" font-weight="600" font-family="${FONT}">${esc(scene.title)}</text>`);
    if (scene.world) parts.push(`<text x="24" y="56" fill="${C.faint}" font-size="12" font-family="${FONT_MONO}">${esc(scene.world)}</text>`);
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${pr.w}" height="${pr.h}" viewBox="0 0 ${pr.w} ${pr.h}">
${parts.join('\n')}
</svg>`;
}

/* ══════════ 五、语言器 ══════════
 *
 * 同一个场景，用中文说一遍。
 * 说的是**场景里有什么**，不是「这题该怎么解」—— 解是义原层的事。
 */

export function describeScene(scene) {
  const out = [];
  const objs = scene.objects || [];
  const geo = resolveGeom(scene);

  // 有什么
  const kinds = {};
  for (const o of objs) kinds[o.kind] = (kinds[o.kind] || 0) + 1;
  out.push(`${scene.title || '场景'}：${Object.entries(kinds).map(([k, n]) => n > 1 ? `${n} 个${k}` : k).join('、')}。`);

  // 斜面角度 —— 从几何读，不从 givens 读。角度只存一处。
  for (const o of objs) {
    if (o.kind === '斜面' && geo[o.id]) {
      const deg = segAngle(geo[o.id]);
      out.push(`${o.kind}倾角 ${o.angleLabel || 'θ'} = ${deg.toFixed(0)}°。`);
    }
  }

  // 物块在哪、多重
  for (const o of objs) {
    if (o.kind !== '物块') continue;
    const host = o.on ? findObj(scene, o.on) : null;
    const where = host ? `放在${host.kind}上` : '在场景中';
    const mass = o.mass ? `质量为 ${o.mass} 的` : '';
    out.push(`${mass}物块${where}${o.state ? `，${o.state}` : ''}。`);
  }

  // 受什么力
  const fs = scene.forces || [];
  if (fs.length) {
    const byHost = {};
    for (const f of fs) (byHost[f.on] = byHost[f.on] || []).push(f);
    for (const [, list] of Object.entries(byHost)) {
      const names = list.map(f => `${f.kind} ${f.label}${f.expr ? `（${f.expr}）` : ''}，${dirText(f.dir, scene)}`);
      out.push(`物块受 ${list.length} 个力：${names.join('；')}。`);
    }
  }

  // 坐标系
  if (scene.frame) {
    out.push(`坐标系：${scene.frame.kind || '未说明'}` +
      (scene.frame.axes ? `（${Object.entries(scene.frame.axes).map(([k, v]) => `${k} 轴${v}`).join('，')}）` : '') + '。');
  }

  // 已知与所求
  if (scene.givens && Object.keys(scene.givens).length) {
    out.push(`已知：${Object.entries(scene.givens).map(([k, v]) => `${k} = ${v}`).join('，')}。`);
  }
  if (scene.asks && scene.asks.length) out.push(`求：${scene.asks.join('；')}。`);

  return out.join('\n');
}

/* ══════════ 六、一起出 ══════════
 *
 * 校验 + 图 + 话，一次给全。
 * 这是「人和 AI 在外面校验」的入口：拿这个就能看三方对不对得上。
 */

export function sceneReport(scene, opts = {}) {
  const errs = validateScene(scene);
  return {
    ok: errs.length === 0,
    errors: errs,
    svg: errs.length ? null : renderScene(scene, opts),
    text: errs.length ? null : describeScene(scene),
  };
}
