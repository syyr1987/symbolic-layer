/**
 * 推理链习题。不是单元测试 —— 没有写死期望答案。
 *
 * 为什么单独一个文件：单句判定对错是「这句话对不对」，推理链是「这两件事什么关系」。
 *   前者有唯一答案，后者只能说通不通、说得好不好。硬写期望值会把好答案判成错的。
 *
 * 题目来源：政治经济学教材里的典型问法。答不上来说明图缺边，答得别扭说明渲染有问题。
 */
import { createSemanticLayer } from './loader.js';
import { buildGraph, findPath, renderPath, findAbsence, renderAbsence } from './chain.js';

const sl = createSemanticLayer();
const G = buildGraph(sl);

const Q = [
  ['profit|利润',            'surplus_labor|剩余劳动',      '利润是从哪来的'],
  ['wage|工资',              'surplus_labor|剩余劳动',      '工资掩盖了什么'],
  ['capitalist|资本家',      'surplus_labor|剩余劳动',      '资本家靠什么赚钱'],
  ['machine|机器',           'profit|利润',                '机器给谁带来利润'],
  ['land_price|土地价格',     'surplus_labor|剩余劳动',      '地价和劳动什么关系'],
  ['differential_rent|级差地租','surplus_labor|剩余劳动',    '级差地租从哪来'],
  ['commercial_profit|商业利润','surplus_labor|剩余劳动',    '商业利润是不是加价加出来的'],
  ['interest|利息',          'surplus_labor|剩余劳动',      '利息是不是货币自己生的'],
  ['relative_surplus_population|相对过剩人口','wage|工资',   '什么压低工资'],
  ['economic_crisis|经济危机','surplus_labor|剩余劳动',      '经济危机的根子'],
  ['working_day|工作日',     'capital|资本',               '为什么要延长工作日'],
  ['productivity|生产力',    'capital|资本',               '提高生产力对资本意味着什么'],
  ['employee|员工',          'capital|资本',               '员工和资本什么关系'],
  ['bank|银行',              'surplus_value|剩余价值',      '银行的钱从哪来'],
  ['land|土地',              'value|价值',                 '土地有没有价值'],
  ['externality|外部性',      'deadweight_loss|无谓损失',  '外部性怎么造成效率损失'],
  ['monopoly|垄断',           'deadweight_loss|无谓损失',  '垄断为什么有效率损失'],
  ['money_supply|货币供给',    'inflation|通货膨胀',        '货币超发会怎样'],
  ['fiscal_policy|财政政策',   'gdp|国内生产总值',          '财政政策怎么影响产出'],
  ['monetary_policy|货币政策', 'investment|投资',           '降息为什么能刺激投资'],
  ['inflation|通货膨胀',       'unemployment_rate|失业率',  '通胀和失业什么关系'],
  ['public_good|公共物品',     'free_rider|搭便车',         '公共物品为什么会搭便车'],
  ['information_asymmetry|信息不对称','adverse_selection|逆向选择','逆向选择从哪来'],
  ['saving|储蓄',             'economic_growth_rate|经济增长','储蓄怎么影响增长'],
  ['trade_deficit|贸易逆差',   'capital_flow|资本流动',      '贸易逆差和资本流动'],
  ['interest|利息',           'investment|投资',           '利息怎么影响投资'],
  // 四框架扩展：考的是「新框架内部的因果链接上了没有」，不是「两套理论谁对」
  ['opportunism|机会主义',     'transaction_cost|交易成本',  '机会主义怎么产生交易成本'],
  ['innovation|创新',         'unemployment|失业',         '创新怎么导致失业'],
  ['disembeddedness|脱嵌',    'double_movement|双向运动',   '脱嵌引起什么'],
  ['fundamental_uncertainty|根本不确定性','rate_of_interest|利息率','根本不确定性影响利息率'],
  ['financial_instability|金融不稳定性','economic_crisis|经济危机','金融不稳定性导致什么'],
  ['path_dependence|路径依赖', 'institutional_change|制度变迁','路径依赖抑制什么'],
  ['market_society|市场社会',  'institution|制度',          '市场社会怎么催生制度'],
  // 框架内部传导链：每个框架自己那条从「假设」走到「结论」的路
  ['asset_specificity|资产专用性','vertical_integration|纵向一体化','资产专用性怎么导致纵向一体化'],
  ['incomplete_contract|不完全契约','residual_control|剩余控制权','不完全契约为什么产生剩余控制权'],
  ['liquidity_trap|流动性陷阱','monetary_policy|货币政策','流动性陷阱怎么让货币政策失效'],
  ['ponzi_finance|庞氏融资',   'economic_crisis|经济危机',  '庞氏融资怎么走到危机'],
  ['lock_in|锁定',            'window_of_opportunity|机会窗口','锁定怎么抑制机会窗口'],
  ['commodification|商品化',   'social_protection|社会保护', '商品化怎么引发社会保护'],
  ['political_power|政治权力', 'extractive_institution|榨取性制度','政治权力怎么造出榨取性制度'],
  ['technological_regime|技术范式','lock_in|锁定',           '技术范式怎么把人锁住'],
];

for (const [a, b, q] of Q) {
  const p = findPath(G, a, b, 4);
  console.log(`\n【${q}】 ${p ? p.length + ' 跳' : '不通'}`);
  if (p) { console.log('   ' + renderPath(G, p)); continue; }
  // 没有路径时先看是不是本来就不该有 —— 缺边本身是知识。
  const ab = findAbsence(sl, a, b);
  console.log('   ' + (ab ? '【本来就没有】' + renderAbsence(G, ab) : '—— 图里没有这条路'));
}
