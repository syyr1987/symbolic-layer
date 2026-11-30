/**
 * 化学第九下模块四：溶液酸碱度（pH）与酸碱指示剂
 *
 * ══ 课本原文 ══
 *
 *   「溶液的酸碱度常用 pH 来表示，pH 的范围通常为 0~14。
 *     测定 pH 最简便的方法是使用 pH 试纸。」
 *
 *   「酸性溶液的 pH < 7；碱性溶液的 pH > 7；中性溶液的 pH = 7。」
 *     —— 图 10-17 pH 和溶液的酸碱性
 *
 *   「酸能使紫色石蕊溶液变成红色，不能使无色酚酞溶液变色；
 *     碱能使紫色石蕊溶液变成蓝色，使无色酚酞溶液变成红色。」
 *     —— 第十单元 课题1 常见的酸和碱，实验 10-1 后的结论
 *
 *   出处：人教版化学九下 第十单元 课题1 / 课题2
 *
 * ══ 这一层的义原是什么 ══
 *
 *   不是「pH<7 是酸」这一条判据（那太薄），而是：
 *   **酸碱性是一个一维序，pH 是它的刻度，指示剂是这个刻度的三档读数器。**
 *
 *   三者是同一个轴的不同分辨率：
 *     pH          连续读数（0~14）
 *     指示剂      三档读数（酸 / 中 / 碱）
 *   所以指示剂颜色不能单独成表，必须挂在 pH 轴上 ——
 *   挂上去之后，「石蕊为什么酸红碱蓝」就不用背了，
 *   它是「酸碱性轴上的三段 + 每段一个颜色」。
 */

/** pH 的常规范畴（课本原文：通常为 0~14） */
export const PH_RANGE = { min: 0, max: 14 };

export const PH_SOURCE = '人教版化学九下 第十单元 课题2（pH 和溶液的酸碱性）';
export const INDICATOR_SOURCE = '人教版化学九下 第十单元 课题1（酸、碱与指示剂作用）';

/**
 * 由 pH 判酸碱性。
 *   课本原文：酸性 pH<7；碱性 pH>7；中性 pH=7。
 *
 *   边界处理：pH 试纸读整数，7 就是中性，不存在 6.5 读成中性这回事。
 *   但溶液真实 pH 是连续的，所以这里按数值直接比，不取整 ——
 *   取整是**读数环节**的事，不是判定环节的事，两个环节分开。
 *
 * @returns {{kind:'酸性'|'中性'|'碱性'|null, reason:string}}
 */
export function phClass(ph) {
  if (typeof ph !== 'number' || Number.isNaN(ph)) {
    return { kind: null, reason: `pH 必须是数值，收到 ${ph}` };
  }
  if (ph < PH_RANGE.min || ph > PH_RANGE.max) {
    return { kind: null, reason: `pH ${ph} 超出常规范围 0~14（课本：pH 的范围通常为 0~14）` };
  }
  if (ph < 7) return { kind: '酸性', reason: `pH ${ph} < 7，酸性溶液` };
  if (ph > 7) return { kind: '碱性', reason: `pH ${ph} > 7，碱性溶液` };
  return { kind: '中性', reason: 'pH = 7，中性溶液' };
}

/**
 * 酸碱性强弱 —— 同一侧的相对强弱。
 *   课本没给分级，只说「pH 越小酸性越强、越大碱性越强」（图 10-17 的横轴方向）。
 *   所以这里只给**相对判断**，不给「pH<3 是强酸」这种课本没有的分级。
 */
export function phCompare(a, b) {
  const ca = phClass(a);
  const cb = phClass(b);
  if (ca.kind === null || cb.kind === null) return { ok: null, reason: 'pH 不合法' };
  if (ca.kind !== cb.kind) {
    return { ok: true, sameSide: false, reason: `一个${ca.kind}一个${cb.kind}，不在同一侧，不能比强弱` };
  }
  if (ca.kind === '中性') return { ok: true, sameSide: true, equal: true, reason: '两者都是中性' };
  const acid = ca.kind === '酸性';
  const stronger = acid ? (a < b ? 'a' : a > b ? 'b' : null) : (a > b ? 'a' : a < b ? 'b' : null);
  return {
    ok: true,
    sameSide: true,
    equal: stronger === null,
    stronger,
    reason: stronger === null
      ? `pH 相同，${ca.kind}强弱相同`
      : acid
        ? `pH 越小酸性越强：${stronger === 'a' ? a : b} 的酸性更强`
        : `pH 越大碱性越强：${stronger === 'a' ? a : b} 的碱性更强`,
  };
}

/**
 * 酸碱指示剂在给定 pH 下的颜色。
 *
 *   石蕊：酸红、中紫、碱蓝
 *   酚酞：酸无色、中无色、碱红
 *
 *   注意「中性」这一档课本只说「酸不能使酚酞变色」「碱能使酚酞变红」，
 *   中性归在「不能使酚酞变色」那侧（无色），石蕊在中性是紫色。
 *   这是从「酸不能使…变色」推出来的：中性既不是酸也不是碱，
 *   石蕊保持本身的紫色，酚酞保持无色。
 */
export const INDICATORS = {
  石蕊: { 酸性: '红色', 中性: '紫色', 碱性: '蓝色' },
  酚酞: { 酸性: '无色', 中性: '无色', 碱性: '红色' },
};

export function indicatorColor(indicator, ph) {
  const table = INDICATORS[indicator];
  if (!table) {
    return { color: null, reason: `未收录的指示剂「${indicator}」，课本只讲了石蕊和酚酞` };
  }
  const c = phClass(ph);
  if (c.kind === null) return { color: null, reason: c.reason };
  return {
    color: table[c.kind],
    kind: c.kind,
    reason: `${c.kind}溶液（pH ${ph}）使${indicator}显${table[c.kind]}`,
  };
}

/**
 * 反过来：由指示剂颜色推酸碱性。
 *   这是实验题的常见问法（「滴入石蕊变红，说明溶液呈什么性」）。
 *
 *   石蕊紫色 / 酚酞无色 这两档**不能唯一确定**是中性还是弱酸弱碱 ——
 *   课本只说「酸不能使酚酞变色」，没说「不变色的一定是酸」。
 *   所以这两档返回 candidates 数组，不硬判一个。
 */
export function phFromIndicatorColor(indicator, color) {
  const table = INDICATORS[indicator];
  if (!table) return { candidates: null, reason: `未收录的指示剂「${indicator}」` };

  const hits = Object.entries(table).filter(([, v]) => v === color).map(([k]) => k);
  if (!hits.length) {
    return { candidates: [], reason: `${indicator}在酸碱中都不会显${color}，题目数据有误` };
  }
  if (hits.length === 1) {
    return { candidates: hits, reason: `${indicator}显${color} → ${hits[0]}` };
  }
  return {
    candidates: hits,
    reason: `${indicator}显${color} → 可能是${hits.join('或')}；这一档课本只给了「不变色」，不能唯一确定`,
  };
}

/**
 * pH 试纸读数规则。
 *   课本只说「用玻璃棒蘸取溶液滴到 pH 试纸上，把试纸显示的颜色与标准比色卡比较」。
 *   两条从操作推出的约束（实验常识，非课本明文，标注 derived）：
 *     - 试纸不能先用水润湿（稀释会改变 pH）
 *     - 不能把试纸直接伸进待测液（污染试剂）
 *     - 读数是整数（比色卡按整数分档）
 */
export function readPhPaper({ wetted = false, dipped = false, reading = null } = {}) {
  const issues = [];
  if (wetted) issues.push('试纸被水润湿：相当于稀释了待测液，酸性会偏高、碱性会偏低，读数不准');
  if (dipped) issues.push('试纸直接伸入待测液：污染试剂');
  if (reading !== null) {
    if (!Number.isInteger(reading)) issues.push(`pH 试纸按比色卡读数，只能是整数，${reading} 不是合法读数`);
    const c = phClass(reading);
    if (c.kind === null) issues.push(c.reason);
  }
  return {
    ok: issues.length === 0,
    issues,
    derived: true,
    note: '操作约束属实验常识，课本只写了「蘸取溶液滴到试纸上，与比色卡比较」',
  };
}
