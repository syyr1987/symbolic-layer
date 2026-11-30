import fs from 'fs';
const sem = JSON.parse(fs.readFileSync('./core/sememes.json','utf8'));
const { trySchool } = await import('./school.js');
for (const f of ['./school_conic.js','./school_plane.js','./school_solid.js','./school_trig.js','./school_prob.js','./school_seq.js','./school_line.js','./school_vec.js']) (await import(f)).setSememes(sem);
for (const q of [
  '已知数列{an}满足a1=1，an+1=2an，求{an}的通项公式；求{an}的前n项和Sn',
  '已知数列{an}满足a1=1，an+1=2an，求{an}的通项公式和前n项和',
  '已知数列{an}满足a1=1，an+1=an+2，求通项公式和前n项和',
  '已知数列{an}满足a1=1，an+1=2an+1，求通项公式和前n项和',
  '已知数列{an}满足a1=1，an+1=2an，求{an}的通项公式',
  '已知等差数列{an}中a1=1，d=2，求a10，并求S10',
]) {
  const r = trySchool(q);
  console.log('Q:', q, '\n   ', r && r.sector, r && r.ok, '|', String(r && (r.text || r.reason)).replace(/\n/g,' ⏎ '), '\n');
}
