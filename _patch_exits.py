import json, io

PATH = 'core/sememes.json'
raw = json.load(open(PATH, encoding='utf-8'))
E = raw['entries']

# 只加出口，不改任何已有出口。每条都从 form 代数反解出来。
# 度制：斜面/功的公式用 sin(theta*pi/180)，所以反解要 *180/pi。
PATCH = {
 'phys_work': {'theta': 'acos(W/(F*s))*180/pi'},
 'phys_incline_component': {
   'm': 'Fgx/(g*sin(theta*pi/180))',
   'g': 'Fgx/(m*sin(theta*pi/180))',
   'theta': 'asin(Fgx/(m*g))*180/pi',
 },
 'phys_incline_normal': {
   'm': 'N/(g*cos(theta*pi/180))',
   'g': 'N/(m*cos(theta*pi/180))',
   'theta': 'acos(N/(m*g))*180/pi',
 },
 'phys_static_limit': {'mu': 'fmax/N', 'N': 'fmax/mu'},
 'phys_shm_x_t': {'A': 'x/cos(omega*t)'},
 'phys_proj_v': {'v0': 'sqrt(v*v-(g*t)*(g*t))', 't': 'sqrt(v*v-v0*v0)/g'},
 'phys_work_energy': {'m': '2*W/(v2*v2-v1*v1)'},
 'phys_newton3': {'F_ab': '-F_ba'},
 'phys_kin_theta_t': {
   'omega0': '(theta-alpha*t*t/2)/t',
   'alpha': '2*(theta-omega0*t)/(t*t)',
 },
 'phys_impulse_momentum': {'m': 'F*t/(v-v0)'},
 'phys_momentum_conservation': {
   'm1': '(m2*v2-m2*u2)/(u1-v1)',
   'm2': '(m1*v1-m1*u1)/(u2-v2)',
 },
}

NOTE_ADD = {
 'phys_shm_x_t': '补 A 出口（反解振幅）。omega 仍不给：从一个 (x,t) 反解 ω 不适定——初相未知，同一组数对应多个 ω，按 R-P09 宁可不给。',
 'phys_kin_theta_t': '补 omega0 / alpha 出口。t 仍不给：二次方程丢根（转一圈和转两圈角度一样）。',
 'phys_work': '补 theta 出口：θ=arccos(W/(Fs))，转回度制。θ>90° 得负功，acos 天然给 (0,180) 区间。',
}

done = []
for fc, add in PATCH.items():
    hit = None
    for k, v in E.items():
        if v.get('for_calc') == fc:
            hit = (k, v); break
    if not hit:
        print('!! 找不到', fc); continue
    k, v = hit
    calc = v.get('calc')
    if not isinstance(calc, dict):
        print('!! calc 不是 dict', fc); continue
    syms = set((v.get('symbols') or {}).keys())
    for out, expr in add.items():
        if out in calc:
            print('  跳过（已有）', fc, out); continue
        # 出口必须在 symbols 里声明过
        if out not in syms:
            print('!! 出口没在 symbols 里', fc, out); continue
        calc[out] = expr
        done.append(f'{fc}.{out}')
    if fc in NOTE_ADD:
        cn = v.get('calc_note') or ''
        if 'R-P08 补齐' not in cn:
            v['calc_note'] = (cn.rstrip() + ' ' if cn else '') + NOTE_ADD[fc] + '（2026-11-23 R-P08 补齐）'

json.dump(raw, open(PATH, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'\n补了 {len(done)} 个出口：')
for d in done: print('  +', d)
