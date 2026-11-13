import fs from 'fs';
import { askProb, setSememes } from './school_prob.js';
setSememes(JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries);
for (const q of ['同时抛两枚硬币，求恰有一枚正面的概率','抛3枚硬币，求恰有2枚正面的概率','同时抛两枚硬币，求至少一枚正面的概率'])
  { const r = askProb(q); console.log(q, '→', JSON.stringify(r).slice(0,300)); }
