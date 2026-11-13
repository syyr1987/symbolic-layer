import { createSemanticLayer } from './loader.js';
const sl = createSemanticLayer();
const c = sl.childrenOf('AnimalHuman|动物');
console.log('动物 children('+c.children.length+'):', c.children.map(x=>x.label).join(' '));
console.log('身 链:', sl.sememeAncestors('body|身').map(x=>sl.label(x)).join(' > '));
console.log('口 链:', sl.sememeAncestors('mouth|口').map(x=>sl.label(x)).join(' > '));
console.log('皮 链:', sl.sememeAncestors('skin|皮').map(x=>sl.label(x)).join(' > '));
console.log('姿势 链:', sl.sememeAncestors('Posture|姿势').map(x=>sl.label(x)).join(' > '));
