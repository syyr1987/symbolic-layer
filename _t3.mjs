import fs from 'fs';
import { askTrig, setSememes } from './school_trig.js';
setSememes(JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries);
for (const q of [
 '已知sinα=3/5，α为第二象限角，求cosα',
 '已知sinα=3/5，求cosα',
 '已知sinα=3/5，α为第二象限角，求tanα',
 '已知cosα=1/2，α为第四象限角，求sinα',
 '已知tanα=2，α为第三象限角，求sinα',
 '已知tanα=2，求sin2α',
 '已知tanα=2，求cos2α',
 '已知sinα=3/5，求sin2α',
]) { const r = askTrig(q); console.log(q,'\n  →', r? (r.ok===false?'[缺]'+r.reason:r.text):'null'); }
