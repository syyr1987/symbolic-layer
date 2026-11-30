#!/usr/bin/env python3
"""真题测试 —— 从题面文字走到答案。

这不是「参数化场景演示」，是把一道完整的高中物理题原样喂进去：
读运动类型 → 抽参数 → 按问的算 → 说答案。
参数、答案都要和手算对得上，差一点都不算过。

跑法：python3 _t_phys_paper.py
依赖：playwright + 本机 chrome
"""
import os
import sys
from playwright.sync_api import sync_playwright

URL = 'file://' + os.path.abspath(os.path.join(os.path.dirname(__file__), 'workspace.html'))

# (名字, 题面, [(出口中文名, 期望值, 相对容差), ...], 场景 id)
CASES = [
    ("斜面·换参数", "质量为3kg的物块从倾角45°的斜面顶端由静止开始下滑，斜面长8m，动摩擦因数0.1，g取9.8，求物块滑到底端的速度和所用时间。",
     [("速度", 9.99, 0.01), ("时间", 1.60, 0.01)], 'incline'),
    #  a = 9.8(sin45 − 0.1cos45) = 6.238；v = √(2·6.238·8) = 9.99；t = v/a = 1.60
    ("斜面·只给高", "质量2kg的物块从高3m、倾角30°的光滑斜面滑下，求滑到底端的速度。",
     [("速度", 7.67, 0.01)], 'incline'),
    #  高 3 m 不是斜面长 3 m：L = 3/sin30 = 6；光滑 μ=0；a = 4.9；v = √(2·4.9·6) = 7.67
    ("自由落体", "小球从20m高处自由落下，g取10，求落地速度和时间。",
     [("速度", 20.0, 0.01), ("时间", 2.0, 0.01)], 'free_fall'),
    ("平抛", "以15m/s的速度水平抛出一小球，抛出点离地20m，g取10，求落地时间和水平射程。",
     [("时间", 2.0, 0.01), ("射程", 30.0, 0.01)], 'projectile'),
    #  t = √(2·20/10) = 2；x = 15·2 = 30。注意不能拿匀变速的 v²=v0²+2ax 套平抛（会算出 28.72）
    ("单摆", "摆长1m的单摆，g取9.8，求周期。",
     [("周期", 2.006, 0.01)], 'pendulum'),
    ("圆周", "质量2kg的小球以6m/s在半径2m的圆周上匀速运动，求向心加速度。",
     [("向心加速度", 18.0, 0.01)], 'circular'),
    ("完全非弹性碰撞", "2kg的物体以5m/s撞上3kg静止的物体，碰后粘在一起，求碰后的共同速度。",
     [("碰后共同速度", 2.0, 0.01)], 'collision'),
    #  「静止」是 v2 = 0；u = 2·5/(2+3) = 2。默认 v2=−2 时不认静止会算出 0.8
    ("简谐", "弹簧振子质量0.5kg、劲度系数20N/m，振幅0.1m，求周期。",
     [("周期", 0.993, 0.01)], 'shm'),
    ("刹车", "汽车以20m/s的速度行驶，刹车加速度大小5m/s²，求刹车距离和刹车时间。",
     [("时间", 4.0, 0.01), ("位移", 40.0, 0.01)], 'uniform_accel'),
    #  「加速度大小」的 5 没有符号，方向要从「刹车」读出来；不取负会刹到 45 m/s
    ("斜面·能量", "质量2kg的物体从高5m的斜面滑下，斜面倾角30°，动摩擦因数0.2，g取10，求摩擦力做功和到底端的动能。",
     [("摩擦力做功", -34.64, 0.02), ("动能", 65.36, 0.02)], 'energy_slide'),
    #  L = 5/sin30 = 10；N = mg·cos30 = 17.32；f = 3.464；W_f = −34.64；v = √(2(50−34.64)/2) = 3.92… → Ek = 65.36
]


def main():
    ok = 0
    bad = 0
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = b.new_page(viewport={'width': 1440, 'height': 900})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(URL)
        pg.wait_for_timeout(800)

        for name, q, expects, want_scene in CASES:
            pg.fill('#input', q)
            pg.click('#send')
            pg.wait_for_timeout(700)
            msgs = pg.eval_on_selector_all('#msgs .msg', 'els=>els.map(e=>e.innerText)')
            last = msgs[-1] if msgs else ''
            scene = pg.evaluate('() => sceneOf().id')

            if scene != want_scene:
                print('✗ %s：场景认错，读成 %s，应为 %s' % (name, scene, want_scene))
                bad += 1
                continue

            # 从「· 名字 = 数值 单位」里取答案
            got = {}
            for line in last.split('\n'):
                line = line.strip()
                if not line.startswith('· '):
                    continue
                head = line[2:].split('　')[0]
                if '=' not in head:
                    continue
                k, v = head.split('=', 1)
                try:
                    got[k.strip()] = float(v.strip().split()[0])
                except (ValueError, IndexError):
                    pass

            miss = [k for k, _, _ in expects if k not in got]
            if miss:
                print('✗ %s：没答 %s' % (name, '、'.join(miss)))
                print('  实际：' + last.replace('\n', ' | '))
                bad += 1
                continue

            wrong = []
            for k, want, tol in expects:
                if abs(got[k] - want) > abs(want) * tol:
                    wrong.append('%s 得 %s，应为 %s' % (k, got[k], want))
            if wrong:
                print('✗ %s：%s' % (name, '；'.join(wrong)))
                bad += 1
            else:
                print('✓ %s：%s' % (name, '，'.join('%s=%s' % (k, got[k]) for k, _, _ in expects)))
                ok += 1

        if errs:
            print('✗ JS 错误：%s' % errs[:3])
            bad += 1
        b.close()

    print('\n真题 %d 通过，%d 失败' % (ok, bad))
    return 0 if bad == 0 else 1


if __name__ == '__main__':
    sys.exit(main())
