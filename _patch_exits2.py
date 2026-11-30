import json
PATH='core/sememes.json'
raw=json.load(open(PATH,encoding='utf-8')); E=raw['entries']

PATCH={
 'phys_proj_v': {'g': 'sqrt(v*v-v0*v0)/t'},
 'phys_mech_energy': {'g': '(v2*v2-v1*v1)/(2*(h1-h2))'},
 'phys_gravitation': {'G': 'F*r*r/(m1*m2)'},
 'phys_g_surface': {'G': 'g*r*r/M'},
}
# 明确不给的，写进 calc_note 免得下次有人以为是漏了
WHYNOT={
 'phys_mech_energy': 'm 两边都有、恒约掉，不给 m 出口（不是漏了）。',
 'phys_shm_x_t': 'omega / t 不给：从一个 (x,t) 反解 ω 不适定（初相未知），反解 t 用 acos 丢根。',
 'phys_kin_theta_t': 't 不给：二次方程丢根（转一圈和转两圈角度一样）。',
}
done=[]
for fc,add in PATCH.items():
    for k,v in E.items():
        if v.get('for_calc')==fc:
            calc=v['calc']; syms=set((v.get('symbols') or {}).keys())
            for out,expr in add.items():
                if out in calc: continue
                if out not in syms: print('!! symbols 没声明',fc,out); continue
                calc[out]=expr; done.append(f'{fc}.{out}')
            break
for fc,why in WHYNOT.items():
    for k,v in E.items():
        if v.get('for_calc')==fc:
            cn=v.get('calc_note') or ''
            if '不给' not in cn:
                v['calc_note']=(cn.rstrip()+' ' if cn else '')+why+'（2026-11-23）'
            break
json.dump(raw,open(PATH,'w',encoding='utf-8'),ensure_ascii=False,indent=1)
print('补了',done)
