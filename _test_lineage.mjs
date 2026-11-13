import { createSemanticLayer } from './loader.js';
import { buildGraph, lineage } from './chain.js';
import { renderLineage } from './say.js';

const sl = createSemanticLayer();
const G = buildGraph(sl);
console.log('lin 节点', G.lin.size, '| 主图节点', G.nodes);
for (const q of ['topology|拓扑学', 'math_analysis|数学分析', 'abstract_algebra|抽象代数',
                 'probability_theory|概率论', 'geometry|几何', 'hist_basel|巴塞尔问题']) {
  console.log('\n' + '─'.repeat(60));
  console.log(renderLineage(G, lineage(G, q)));
}
