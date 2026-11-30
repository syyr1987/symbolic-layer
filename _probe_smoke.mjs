import fs from 'fs';
const sem = JSON.parse(fs.readFileSync('./core/sememes.json','utf8'));
const P = await import('./school_prob.js');
const S = await import('./school_solid.js');
const Q = await import('./school_seq.js');
const T = await import('./school_trig.js');
for (const m of [P,S,Q,T]) m.setSememes(sem);
const cases = [
  [P,'从5个球中任取2个，共有多少种取法'],
  [S,'棱长为3的正方体的体积'],
  [Q,'等差数列首项为1，公差为2，求a10'],
  [T,'已知cosα=3/5，求sin2α'],
];
for (const [m,q] of cases) {
  const out = m.probeAll(q);
  console.log('Q:', q);
  for (const {id,r} of out) {
    console.log('   ', id.padEnd(18), r ? (r.ok ? 'OK  ' + String(r.text||'').slice(0,50) : 'fail ' + String(r.kind||'') ) : 'null');
  }
  console.log('');
}
