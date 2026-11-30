/* specs/merge_sort.mjs —— P5 的第一个真实案例：归并排序
 *
 * 为什么挑归并排序：库里 22 条 procedure 里有 3 条排序（冒泡 / 选择 / 插入），
 *   全是 O(n²) 的双层循环。归并是第一个 O(n log n)、第一个递归分治的排序 ——
 *   它既在家族里（有兄弟可以对撞），又不在已有范式里（双层循环套不进去），
 *   正好能测出模板库是不是只会认一种长相。
 *
 * 分两条落：先概念（merge_sort|归并排序），再法则（proc_merge_sort|归并排序）。
 *   合体成一条也行（库里多数 procedure 是合体的），但那样 gap 扫描只能看到
 *   「no_concept → ok」一步。分开能让「发现缺口」这一步真的分两次报出不同的缺口。
 */

export default {
  name: '归并排序',
  conceptKey: 'merge_sort|归并排序',
  lawKey: 'proc_merge_sort|归并排序',

  concept: {
    zh: '归并排序',
    en: 'merge sort',
    up: ['algorithm|算法'],
    world: 'science:math',
    text: '归并排序：把列表从中间劈成两半，各自排好序，再把两个有序段归并成一个有序段。',
    scope: '分治的典型样子 —— 劈、递归、合。三步里最难的是「合」：两个有序段归并只需要一次线性扫描，' +
      '因为每段的内部顺序已经保证了，只要每次从两段的头部挑小的那个。\n\n' +
      '和冒泡 / 选择 / 插入的区别不在「怎么排」，在「问题怎么拆」：那三种是原地交换，' +
      '每次把范围缩小一格；归并是劈成两半，让两半各自解决再拼起来。' +
      '所以归并的复杂度是 O(n log n)（劈 log n 层，每层合起来扫 n 个），不是 O(n²)。\n\n' +
      '代价是多一个 O(n) 的辅助空间 —— 归并不是原地排序。要原地又想要 O(n log n)，那是堆排序或快排的事。',
    note: '归并是稳定排序：两个相等元素在合并时左边先出（`L[p] <= R[q]` 取等号），相对顺序不变。' +
      '这个「取等号」不是随手写的 —— 写成 `<` 就会把相等元素的顺序颠倒，稳定性就没了。',
    src: 'bootstrap',
    verified: '2026-11-26',
  },

  template: 'recursive_divide',

  /* 法则层的三句话。和上面 concept 里的三句不是同一份 ——
   *   概念义原讲「这是什么」，法则义原讲「这一步怎么做、为什么这么做」。 */
  text: '归并排序的过程：长度 ≤ 1 直接返回；否则从中间劈开，两半各自递归排好，再双指针归并。',
  scope: '两处细节决定它是对的：\n' +
    '① 劈的位置 floor(n/2)，左段长度 mid、右段 n-mid，两段长度最多差 1 —— 递归一定能到底。\n' +
    '② 归并循环的终止写成 `p + q < n` 而不是 `p < len(L) and q < len(R)`：过程通道不支持 and/or，' +
    '而 p+q 恰好是「已经取走的元素个数」，走到 n 就说明取完了。用这个替代逻辑连接词，不是为了绕过限制，' +
    '是因为它本身就是更准的判据。',
  note: '合并时比较写 `L[p] <= R[q]`，等号留在左边 —— 这保证了稳定性。' +
    '写成 `<` 也能排对，但相等元素的相对顺序会颠倒，归并就变成不稳定排序了。',

  symbols: { A: '待排序的列表（元素是整数）' },

  def: {
    kind: 'procedure',
    params: ['A'],
    init: { n: 'len(A)' },
    complexity: 'O(n log n)',
    steps: [
      { op: 'if', cond: 'n <= 1', then: [{ op: 'return', expr: 'A' }] },
      { op: 'set', var: 'mid', expr: 'floor(n / 2)' },
      { op: 'set', var: 'left', expr: '[]' },
      { op: 'set', var: 'right', expr: '[]' },
      { op: 'set', var: 'i', expr: '0' },
      { op: 'while', cond: 'i < n', body: [
        { op: 'if', cond: 'i < mid',
          then: [{ op: 'push', list: 'left', expr: 'A[i]' }],
          else: [{ op: 'push', list: 'right', expr: 'A[i]' }] },
        { op: 'set', var: 'i', expr: 'i + 1' },
      ] },
      { op: 'call', var: 'L', proc: 'proc_merge_sort|归并排序', args: { A: 'left' } },
      { op: 'call', var: 'R', proc: 'proc_merge_sort|归并排序', args: { A: 'right' } },
      { op: 'set', var: 'out', expr: '[]' },
      { op: 'set', var: 'p', expr: '0' },
      { op: 'set', var: 'q', expr: '0' },
      { op: 'while', cond: 'p + q < n', body: [
        { op: 'if', cond: 'p < len(L)',
          then: [
            { op: 'if', cond: 'q < len(R)',
              then: [
                { op: 'if', cond: 'L[p] <= R[q]',
                  then: [
                    { op: 'push', list: 'out', expr: 'L[p]' },
                    { op: 'set', var: 'p', expr: 'p + 1' },
                  ],
                  else: [
                    { op: 'push', list: 'out', expr: 'R[q]' },
                    { op: 'set', var: 'q', expr: 'q + 1' },
                  ] },
              ],
              else: [
                { op: 'push', list: 'out', expr: 'L[p]' },
                { op: 'set', var: 'p', expr: 'p + 1' },
              ] },
          ],
          else: [
            { op: 'push', list: 'out', expr: 'R[q]' },
            { op: 'set', var: 'q', expr: 'q + 1' },
          ] },
      ] },
      { op: 'return', expr: 'out' },
    ],
    about: 'merge_sort|归并排序',
  },

  verify: {
    sibling: 'proc_bubble_sort|冒泡排序',
    cases: [
      { A: [5, 2, 9, 1] },
      { A: [3, 3, 1, 2, 2] },
      { A: [1] },
      { A: [] },
      { A: [4, 3, 2, 1, 0] },
      { A: [1, 2, 3, 4, 5] },
      { A: [7, 7, 7, 7] },
      { A: [10, -3, 0, 8, -3, 5] },
    ],
    /* 规模定 32→64 而不是 64→128：n=128 时步数约 11500，会撞上过程通道的
     * 10000 步上限。上限是防死循环的，不该为了测复杂度去改它 ——
     * 改测的规模更省事，也更能说明「这条过程在这个规模内是安全的」。 */
    growth: { n1: 32, n2: 64, expect: 'O(n log n)' },
  },
};
