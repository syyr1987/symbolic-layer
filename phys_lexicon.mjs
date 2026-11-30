/**
 * 物理题面语义切分 —— 按课本术语分层
 *
 * 三层结构（对应语义对齐的三个动作）：
 *   ① 术语层：题面用词 → 课本术语 → 法则组
 *      —— 骨架直接复用 sememes.json 的 up 字段（它本来就是课本目录）
 *   ② 参数层：符号=数值，正则抽取，不依赖语义
 *   ③ 关系层：关系词 → 关系原语（两个量是同一个量 / 同时 / 相等）
 *
 * 不按题目组织，按课本章节组织。换一道同类题，命中的是同一批词条。
 */

// ─────────────────────────────────────────────
// ① 术语层：题面变体 → 课本术语 → 法则组
//    term 就是 sememes.json 里 up 字段的键，用来对齐课本章节
// ─────────────────────────────────────────────
export const TERMS = [
  // ===== 必修一：运动的描述与匀变速直线运动 =====
  { w: ['匀加速', '匀加速运动', '匀加速直线运动', '匀变速', '匀变速直线运动', '匀减速', '匀减速运动',
        '下滑', '滑下', '向上滑', '沿斜面下滑', '加速下滑'],
    term: 'uniformly_accelerated_motion', ch: '必修一·匀变速直线运动',
    laws: ['phys_kin_v_t', 'phys_kin_x_t', 'phys_kin_v_x', 'phys_kin_avg_v'] },
  { w: ['匀速运动', '匀速直线运动', '匀速直线', '做匀速', '匀速'],
    term: 'uniform_linear_motion', ch: '必修一·匀变速直线运动',
    laws: ['phys_kin_x_t', 'phys_avg_v_def'] },
  { w: ['自由落体', '自由下落'],
    term: 'free_fall', ch: '必修一·自由落体',
    laws: ['phys_kin_v_t', 'phys_kin_x_t'], defaults: { v0: 0 } },
  { w: ['竖直上抛', '竖直下抛'],
    term: 'vertical_throw', ch: '必修一·自由落体',
    laws: ['phys_kin_v_t', 'phys_kin_x_t', 'phys_kin_v_x'] },

  // ===== 必修一：相互作用 =====
  { w: ['摩擦力', '滑动摩擦', '受摩擦', '受摩擦力', '动摩擦因数', '摩擦因数', '防滑带', '粗糙', '摩擦生热', '摩擦'],
    term: 'friction', ch: '必修一·摩擦力',
    negatable: true,   // 「不计摩擦」是标准写法
    laws: ['phys_friction', 'phys_friction_heat'] },
  { w: ['静摩擦', '最大静摩擦'],
    term: 'static_friction', ch: '必修一·摩擦力',
    laws: ['phys_static_limit'] },
  { w: ['支持力', '正压力', '对斜面压力'],
    term: 'normal_force', ch: '必修一·弹力',
    laws: ['phys_incline_normal'] },
  { w: ['弹力', '弹簧', '劲度系数', '形变量', '伸长量', '压缩量'],
    term: 'elastic_force', ch: '必修一·弹力',
    laws: ['phys_hooke', 'phys_elastic_potential'] },
  { w: ['重力', '重量'],
    term: 'gravity', ch: '必修一·重力',
    negatable: true,   // 「忽略粒子重力」是标准写法
    laws: ['phys_gravity'] },
  /* 「初始时刻」声明过程起点，和「从 v0 减为 0」正好相反。
     实际作用是：t=0 时「当前速度」就是初速度，所以 v0 可以当 v 用。
     这一步原来写死在全局量身份表里，结果题一(3) 问末态时末速也被当成初速。
     量身份不该是全局常量 —— 它由语境义原决定。 */
  { w: ['初始时刻', '刚进入磁场时', '刚进入时', '开始时', '刚开始', '起初', '刚释放时'],
    term: 'initial_moment', ch: '读题·初始时刻',
    alias: { v0: 'v' },
    laws: [] },
  { w: ['斜面', '倾角', '沿斜面'],
    term: 'incline', ch: '必修一·力的分解',
    laws: ['phys_incline_component', 'phys_incline_normal'] },
  { w: ['合力', '受合外力', '合外力', '几个力'],
    term: 'force_sum', ch: '必修一·力的合成',
    laws: ['phys_force_sum'] },

  // ===== 必修一：牛顿运动定律 =====
  { w: ['牛顿第二定律', '加速度与力', '产生加速度', '加速度', '下滑', '滑下', '滑上', '向上滑', '沿斜面下滑'],
    term: 'newton_law', ch: '必修一·牛顿第二定律',
    laws: ['newton_second_law'] },
  { w: ['牛顿第三定律', '作用力与反作用力'],
    term: 'newton_law', ch: '必修一·牛顿第三定律',
    laws: ['newton_third_law'] },

  // ===== 必修二：抛体运动 =====
  { w: ['平抛', '平抛运动', '水平抛出', '抛出'],
    term: 'projectile_motion', ch: '必修二·平抛运动',
    laws: ['phys_proj_x', 'phys_proj_y', 'phys_proj_v'], defaults: { theta: 0 } },
  { w: ['斜抛', '斜抛运动', '斜向上抛', '斜向下抛'],
    term: 'oblique_projectile', ch: '必修二·斜抛运动',
    laws: ['phys_proj_x', 'phys_proj_y', 'phys_proj_v'] },

  // ===== 必修二：圆周运动 =====
  { w: ['匀速圆周', '匀速圆周运动', '圆周运动', '做圆周'],
    term: 'uniform_circular_motion', ch: '必修二·圆周运动',
    laws: ['phys_circ_v_omega', 'phys_circ_acc'] },
  { w: ['向心力', '向心加速度'],
    term: 'centripetal_force', ch: '必修二·向心力',
    laws: ['phys_circ_force'] },
  { w: ['角速度', '线速度'],
    term: 'uniform_circular_motion', ch: '必修二·圆周运动',
    laws: ['phys_circ_v_omega'] },
  { w: ['周期', '转速', '转一周'],
    term: 'period', ch: '必修二·周期',
    laws: ['phys_circ_period'] },
  { w: ['变速圆周', '切向加速度', '圆周运动的加速度'],
    term: 'variable_circular_motion', ch: '必修二·变速圆周',
    laws: ['phys_kin_theta_t', 'phys_circ_acc_t', 'phys_circ_acc_net'] },

  // ===== 必修二：万有引力与航天 =====
  { w: ['万有引力', '引力', '相互吸引'],
    term: 'universal_gravitation', ch: '必修二·万有引力',
    laws: ['phys_gravitation'] },
  { w: ['卫星', '环绕', '轨道半径', '近地', '同步卫星'],
    term: 'satellite_motion', ch: '必修二·卫星运动',
    laws: ['phys_orbital_speed'] },
  { w: ['逃逸', '第二宇宙速度', '脱离地球'],
    term: 'satellite_motion', ch: '必修二·宇宙速度',
    laws: ['phys_escape_speed'] },

  // ===== 必修二：功和能 =====
  { w: ['做功', '做功多少', '克服阻力做功'],
    term: 'physics_work', ch: '必修二·功',
    laws: ['phys_work', 'phys_work_variable_force'] },
  { w: ['功率', '额定功率', '输出功率'],
    term: 'PhysicsPower', ch: '必修二·功率',
    laws: ['phys_power', 'phys_power_force_v'] },
  { w: ['动能定理', '动能'],
    term: 'kinetic_energy', ch: '必修二·动能定理',
    laws: ['phys_kinetic_energy', 'phys_work_energy'] },
  { w: ['重力势能', '势能变化'],
    term: 'gravitational_potential_energy', ch: '必修二·重力势能',
    laws: ['phys_grav_potential'] },
  { w: ['机械能守恒', '机械能', '只有重力做功'],
    term: 'mechanical_energy', ch: '必修二·机械能守恒',
    laws: ['phys_mech_energy'] },

  // ===== 选择性必修一：动量 =====
  { w: ['动量守恒', '动量'],
    term: 'physics_momentum', ch: '选必一·动量',
    laws: ['phys_momentum', 'phys_momentum_conservation'] },
  { w: ['冲量', '受冲量'],
    term: 'impulse', ch: '选必一·冲量',
    laws: ['phys_impulse', 'phys_impulse_momentum', 'phys_impulse_variable_force'] },
  { w: ['碰撞', '正碰', '相碰', '对心碰撞', '弹性碰撞', '完全非弹性碰撞', '碰后', '碰前'],
    term: 'collision', ch: '选必一·碰撞',
    laws: ['phys_momentum_conservation', 'phys_collision_u1', 'phys_collision_u2'] },
  { w: ['爆炸', '反冲'],
    term: 'collision', ch: '选必一·反冲',
    laws: ['phys_momentum_conservation'] },
  // 碰撞类型：不激活新法则，但决定用哪个出口（粘在一起 → 共同速度）
  { w: ['粘在一起', '黏在一起', '一起运动', '共同速度', '合为一体', '嵌入', '结合成'],
    term: 'perfectly_inelastic', ch: '选必一·完全非弹性碰撞',
    laws: ['phys_momentum_conservation'] },
  { w: ['弹性碰撞', '碰后分开', '形变完全恢复'],
    term: 'elastic_collision', ch: '选必一·弹性碰撞',
    laws: ['phys_momentum_conservation', 'phys_collision_u1', 'phys_collision_u2'] },

  // ===== 选择性必修一：机械振动与波 =====
  /* 「振幅」受迫振动题也写，但受迫振动的振幅不是简谐振幅 ——
     它由阻尼和「驱动力频率离固有频率多远」决定，和 A 这个符号无关。
     更危险的是 phys_shm_period（T=2π√(m/k)）：受迫振动稳定后的周期
     是驱动力周期，这条公式在受迫语境里根本不成立。
     带进来不是多一条路，是给一条错的（R-P58⑤）。 */
  { w: ['简谐', '简谐运动', '简谐振动', '弹簧振子', '振幅'],
    term: 'simple_harmonic_motion', ch: '选必一·简谐运动',
    notWith: ['forced_vibration'],
    laws: ['phys_shm_acc', 'phys_shm_x_t', 'phys_shm_energy', 'phys_shm_period',
           'phys_shm_v_t',
           /* T = 2π/ω 是「所有周期运动的通解」，phys_circ_period 的 note 里
              已经明写「匀速圆周、简谐、单摆都用它」。不重建一条，
              显式挂上来 —— 否则 v_max = Aω 里的 ω 没有来路。 */
           'phys_circ_period'] },
  { w: ['单摆', '摆长', '摆动'],
    term: 'simple_harmonic_motion', ch: '选必一·单摆',
    laws: ['phys_pendulum_period', 'phys_shm_v_t', 'phys_circ_period',
           'phys_shm_energy'] },
  /* 受迫振动 / 共振。这一条的 alias 是重点：题面写 f 表示驱动力频率、
     f0 表示固有频率，但裸 f 已经被摩擦力占了（phys_friction 等 3 处）。
     只在「认出这是受迫振动题」之后才映射，全局一个都不加。 */
  { w: ['受迫振动', '驱动力', '周期性驱动力', '共振', '共振曲线',
        '固有频率', '固有周期', '阻尼振动', '自由振动', '振幅最大'],
    term: 'forced_vibration', ch: '选必一·受迫振动与共振',
    alias: { f: 'f_drive', fd: 'f_drive', f0: 'f_nat', fn: 'f_nat' },
    laws: ['phys_forced_steady'] },

  /* 裸「频率」不能留 —— 光电效应、光的频率、交变电流都写「频率」，
     留着会把 phys_wave_speed 和 phys_avg_v_def 带进一堆非机械波的题。
     机械波题一定会说「波速」「波长」「声波」中的至少一个，靠这些词就够。 */
  { w: ['波速', '波长', '声速', '声波', '鸣笛', '鸣着笛', '声音',
        '机械波', '横波', '纵波', '波的传播', '波形图'],
    term: 'wave_speed', ch: '选必一·波速',
    /* 「波长」跨域：机械波有波长，光子有波长，德布罗意波也有波长。
       但光子的波长和机械波波速毫无关系 —— 光子题里带进 phys_wave_speed
       等于给 BFS 一条无关的路。出现光量子语境时抑制这条。
       这不是词表没覆盖，是同一个词在不同域里指不同的东西（和 n 匝数/折射率同类）。 */
    notWith: ['photon', 'matter_wave', 'photoelectric_effect', 'refraction', 'total_reflection',
              'light_interference', 'double_slit_interference', 'thin_film_interference',
              'ar_coating', 'path_difference', 'single_slit_diffraction', 'polarization'],
    laws: ['phys_wave_speed', 'phys_avg_v_def'] },

  /* ═══════ 机械波（选必一第三章）═══════
     这一批的法则几乎全是复用：v = λf（phys_wave_speed）、
     Δr = nλ / (2n+1)λ/2（phys_constructive / phys_destructive，机械波里 Δr 叫波程差）、
     Δφ = 2πΔr/λ（phys_phase_diff，本批唯一新建）。
     所以 TERMS 这一层的主要活是**把概念挂上、把跨域的词抑制掉**。 */

  /* 机械波本体。「机械波」这几个词 wave_speed 词条里也有 —— 不同 term 不互斥，
     同一段题面可以同时命中两个，laws 汇总去重，无害。分开建是为了让
     「横波能不能偏振」「纵波有没有波峰」这类概念题有 term 承载。 */
  /* 「声波」也算进来 —— 它是机械波最典型的一种，但题面写「某声波」时
     不会同时写「机械波」。只挂 wave_speed 的话，概念层就报不出「这是机械波」。
     两个 term 同时命中无害（laws 汇总去重）。 */
  { w: ['机械波', '声波', '波峰', '波谷', '密部', '疏部', '绳波', '水波'],
    term: 'mechanical_wave', ch: '选必一·机械波',
    laws: ['phys_wave_speed', 'phys_avg_v_def'] },
  { w: ['横波'],
    term: 'transverse_wave', ch: '选必一·横波',
    laws: [] },
  { w: ['纵波'],
    term: 'longitudinal_wave', ch: '选必一·纵波',
    laws: [] },

  /* 波的图像。「振动图像」也放进来 —— 这两个是配对考点，
     题面常常两种图一起给，放一个 term 里才能在 say 里并列报出「这是两种图」。 */
  { w: ['波的图像', '波形图', '波形', '波动图像', '振动图像'],
    term: 'wave_image', ch: '选必一·波的图像',
    laws: ['phys_wave_speed', 'phys_circ_period'] },

  { w: ['波的叠加', '叠加原理'],
    term: 'wave_superposition', ch: '选必一·波的叠加',
    laws: [] },

  /* 波的干涉。notWith 里列的是**光的**干涉那几条 ——
     光题写「干涉」「条纹」，机械波题写「波的干涉」「加强点」。
     「干涉」这个裸词不放（太泛），只放「波的干涉」这种带定语的。 */
  { w: ['波的干涉', '干涉图样', '加强点', '减弱点', '振动加强', '振动减弱'],
    term: 'wave_interference', ch: '选必一·波的干涉',
    notWith: ['light_interference', 'double_slit_interference', 'thin_film_interference',
              'ar_coating', 'path_difference', 'polarization', 'single_slit_diffraction'],
    laws: ['phys_constructive', 'phys_destructive', 'phys_phase_diff', 'phys_wave_speed'] },

  /* 「衍射现象」也放进来：题面常写「出现明显的衍射现象」，
     不写「波的衍射」。光题里的「单缝衍射现象」由 notWith 挡住。 */
  { w: ['波的衍射', '明显衍射', '衍射现象'],
    term: 'wave_diffraction', ch: '选必一·波的衍射',
    notWith: ['single_slit_diffraction', 'light_interference', 'double_slit_interference',
              'thin_film_interference'],
    laws: ['phys_wave_speed'] },

  /* 波的折射/反射。notWith 挡光学 —— 光学题写「折射」「反射」不带「波的」，
     但「入射波」「反射波」是机械波题的说法，光题说「入射光线」「反射光线」。 */
  { w: ['波的折射', '波的反射', '入射波', '反射波'],
    term: 'wave_refraction', ch: '选必一·波的折射',
    notWith: ['refraction', 'total_reflection', 'geometric_optics', 'light_interference'],
    laws: ['phys_wave_speed'] },

  /* 多普勒效应。laws 是空的 —— 课本只要求定性判断，不给公式（见 _build_wave.mjs 注释）。
     建 term 是为了让 say 能报出「这题考的是多普勒效应」，而不是算出一个数。 */
  { w: ['多普勒效应', '多普勒', '红移', '测速雷达'],
    term: 'doppler_effect', ch: '选必一·多普勒效应',
    laws: [] },

  // ===== 选择性必修：压强浮力、力矩 =====
  { w: ['压强', '压力作用效果'],
    term: 'pressure', ch: '选必·压强',
    laws: ['phys_pressure', 'phys_liquid_pressure'] },
  { w: ['浮力', '漂浮', '浸没', '排开'],
    term: 'buoyancy', ch: '选必·浮力',
    laws: ['phys_buoyancy'] },
  { w: ['力矩', '杠杆', '平衡条件'],
    term: 'torque', ch: '选必·力矩',
    laws: ['phys_torque', 'phys_torque_balance'] },
  { w: ['角动量'],
    term: 'angular_momentum', ch: '选必·角动量',
    laws: ['phys_angular_momentum'] },

  // ===== 必修三：静电场 =====
  // 术语表按课本目录组织，和义原的 up 同构（R-P46）——
  //   所以电磁这一段也是照着课本章节切，不是照着我建法则的顺序切。
  { w: ['库仑定律', '库仑力', '静电力', '点电荷', '电荷间', '相互排斥', '相互吸引'],
    term: 'electric_charge', ch: '必修三·电荷与库仑定律',
    laws: ['phys_coulomb_law'] },
  { w: ['电场强度', '场强', '电场力', '电场中', '匀强电场', '电场线'],
    term: 'electric_field', ch: '必修三·电场强度',
    laws: ['phys_electric_field_strength', 'phys_electric_field_point_charge', 'newton_second_law'] },
  { w: ['电势差', '电压', '电势', '两点间电势'],
    term: 'electric_potential', ch: '必修三·电势与电势差',
    laws: ['phys_potential_difference_def', 'phys_potential_difference_field', 'phys_electric_potential_energy'] },
  { w: ['电势能', '电场力做功'],
    term: 'electric_potential_energy', ch: '必修三·电势能',
    laws: ['phys_electric_potential_energy', 'phys_electric_work'] },
  { w: ['电容', '电容器', '充电', '放电'],
    term: 'capacitor', ch: '必修三·电容',
    laws: ['phys_capacitance'] },

  // ===== 必修三：恒定电流 =====
  { w: ['欧姆定律', '电阻', '阻值', '定值电阻', '电流', '安培表', '电流表'],
    term: 'electric_current', ch: '必修三·欧姆定律',
    laws: ['phys_ohm_law', 'phys_resistance_law'] },
  { w: ['电阻率', '电阻定律', '横截面积'],
    term: 'resistivity', ch: '必修三·电阻定律',
    laws: ['phys_resistance_law'] },
  /* 「导轨间」是串联的强暗示：几根杆横跨同一对导轨，电流只能依次流过。
     但「导轨上」不能加 —— 那是「一根棒在导轨上」，单元件题（题一）会被误伤。 */
  { w: ['串联', '串接', '依次相连', '导轨间', '同一回路', '接入回路'],
    term: 'series_circuit', ch: '必修三·串联电路',
    laws: ['phys_series_resistance', 'phys_series_identical', 'phys_ohm_law'] },
  { w: ['并联', '支路', '并列'],
    term: 'parallel_circuit', ch: '必修三·并联电路',
    laws: ['phys_parallel_resistance', 'phys_parallel_identical', 'phys_ohm_law'] },
  { w: ['电功率', '额定功率', '实际功率', '消耗的功率'],
    term: 'electric_power', ch: '必修三·电功率',
    laws: ['phys_electric_power', 'phys_electric_energy'] },
  { w: ['焦耳热', '产生的热量', '发热', '电热'],
    term: 'joule_heat', ch: '必修三·焦耳定律',
    laws: ['phys_joule_law', 'phys_electric_power'] },
  { w: ['闭合电路', '内阻', '电动势', '电源内阻', '路端电压'],
    term: 'closed_circuit', ch: '必修三·闭合电路欧姆定律',
    laws: ['phys_closed_circuit_ohm', 'phys_ohm_law', 'phys_electric_power'] },

  // ===== 选必二：磁场 =====
  { w: ['磁感应强度', '磁通密度', '特斯拉'],
    term: 'magnetic_induction', ch: '选必二·磁感应强度',
    laws: ['phys_magnetic_flux', 'phys_ampere_force'] },
  { w: ['安培力', '通电导线', '导体棒受', '导线受力', '磁场力'],
    term: 'ampere_force', ch: '选必二·安培力',
    laws: ['phys_ampere_force', 'newton_second_law'] },
  { w: ['洛伦兹力', '运动电荷', '电荷在磁场'],
    term: 'lorentz_force', ch: '选必二·洛伦兹力',
    laws: ['phys_lorentz_force', 'newton_second_law'] },
  // 「周期」在力学和磁场里是两个量（R-P46⑤ 同一类边界）——
  //   靠语境词分开：题面出现「磁场」+「圆周/射入」才走洛伦兹那组。
  { w: ['垂直射入磁场', '垂直进入磁场', '垂直磁场方向射入', '在磁场中做圆周运动',
        '在匀强磁场中做匀速圆周运动', '在磁场中运动', '洛伦兹力提供向心力', '偏转'],
    term: 'magnetic_circular_motion', ch: '选必二·带电粒子在磁场中运动',
    laws: ['phys_lorentz_force', 'phys_lorentz_radius', 'phys_lorentz_period', 'phys_circ_force'] },
  { w: ['磁通量', '穿过', '磁感线'],
    term: 'magnetic_flux', ch: '选必二·磁通量',
    laws: ['phys_magnetic_flux'] },

  // ===== 选必二：电磁感应 =====
  { w: ['电磁感应', '感应电动势', '感应电流', '法拉第', '楞次', '阻碍'],
    term: 'faraday_induction', ch: '选必二·电磁感应',
    laws: ['phys_faraday_law', 'phys_motional_emf'] },
  { w: ['切割磁感线', '切割', '动生电动势', '导体棒切割'],
    term: 'motional_emf', ch: '选必二·动生电动势',
    laws: ['phys_motional_emf', 'phys_ohm_law', 'phys_ampere_force'] },
  // 题面往往不写「切割磁感线」，写的是「导体棒放在导轨上运动」——
  //   这就是切割磁感线的标准情境描述，不是另一回事。
  //   候选法则多给不会算错（BFS 只挑能算的），少给会直接算不出来。
  { w: ['导轨', '导体棒', '金属棒', '金属杆', '金属框', '导体框', '线框', '轨道上'],
    term: 'conducting_rod', ch: '选必二·导体棒在导轨上',
    laws: ['phys_motional_emf', 'phys_faraday_law', 'phys_magnetic_flux',
           'phys_ampere_force', 'phys_ohm_law', 'newton_second_law',
           'phys_kin_v_t', 'phys_kin_x_t', 'phys_kin_v_x', 'phys_kin_avg_v'] },
  { w: ['自感', '自感系数', '自感电动势', '电感'],
    term: 'self_induction', ch: '选必二·自感',
    laws: ['phys_self_induction_emf'] },

  // ===== 选必二：交变电流 =====
  { w: ['交流电', '交变电流', '正弦交流', '正弦式'],
    term: 'alternating_current', ch: '选必二·交变电流',
    laws: ['phys_ac_peak_emf', 'phys_ac_instant_emf', 'phys_ac_angular_freq'] },
  { w: ['有效值', '峰值', '最大值', '瞬时值'],
    term: 'ac_value', ch: '选必二·交变电流的四值',
    laws: ['phys_ac_rms', 'phys_ac_peak_emf', 'phys_ac_instant_emf'] },
  { w: ['变压器', '原线圈', '副线圈', '匝数', '升压', '降压'],
    term: 'transformer', ch: '选必二·变压器',
    laws: ['phys_transformer_voltage', 'phys_transformer_current', 'phys_electric_power'] },

  // ===== 选必一：几何光学 =====
  /* 「折射率」带 alias n → nref：题面写 n，法则要的是 nref。
     为什么不放进全局量身份表 —— 因为 n 在电磁里是匝数（法拉第定律）
     和元件个数（n 个相同电阻串联，R-P52 刚用 n=2）。
     全局映射 n → nref 会让匝数题里的 n 变成折射率，静默算错。
     量身份由语境决定，不由字母决定 —— 和 v0 → v 由「初始时刻」决定是同一个模式。 */
  { w: ['折射率', '绝对折射率'],
    term: 'refractive_index', ch: '选必一·折射率',
    alias: { n: 'nref' },
    laws: ['phys_refraction_law', 'phys_refractive_index'] },
  /* 「折射」和「折射率」挂同一组法则，segment 会去重。
     分开两个 term 是因为题面可以只写「光斜射入水中」不写「折射率」——
     前者靠场景词命中，后者靠名词命中。 */
  { w: ['折射', '斜射', '射入水中', '射入玻璃', '射入介质', '从空气射入',
        '光从空气', '进入水中', '进入玻璃', '偏向法线', '远离法线'],
    term: 'refraction', ch: '选必一·折射',
    laws: ['phys_refraction_law', 'phys_refractive_index'] },
  { w: ['全反射', '临界角', '光密', '光疏', '光密介质', '光疏介质', '恰好发生全反射'],
    term: 'total_reflection', ch: '选必一·全反射',
    laws: ['phys_total_reflection', 'phys_refraction_law'] },

  // ===== 选必三：光量子 =====
  /* 「普朗克常量」是纯语境声明：它只做一件事 —— 把题面的 h 映射成 hp。
     为什么不放进全局量身份表：h 在力学里是高度（重力势能、液体压强都用 h）。
     全局映射 h → hp 会让斜面题的高度变成普朗克常量，静默算出荒谬结果。
     语境声明类术语没有 laws，靠 alias 断言管（R-P54⑦）。 */
  { w: ['普朗克常量', '普朗克常数'],
    term: 'planck_constant', ch: '选必三·普朗克常量',
    alias: { h: 'hp' },
    laws: [] },
  { w: ['光子', '光量子', '光的粒子性', '光子说', '光的能量子'],
    term: 'photon', ch: '选必三·光子',
    /* 一条法则两个入口：给频率走 hν，给波长走 hc/λ。
       原来拆成两条，是把「calc 一个出口只能挂一个式子」这个实现限制
       当成了语义边界 —— 语义上它就是一条知识（R-P57）。 */
    laws: ['phys_photon_energy'] },
  /* 光电效应语境下 h 只可能是普朗克常量（不会同时有高度），
     所以这里也带 h → hp；nu → freq 是因为题面写「频率ν」，
     PARAM_RE 抽成 nu，法则要的是 freq。 */
  { w: ['光电效应', '光电子', '逸出功', '遏止电压', '截止频率', '饱和电流',
        '光电流', '光电子最大初动能', '最大初动能'],
    term: 'photoelectric_effect', ch: '选必三·光电效应',
    alias: { h: 'hp', nu: 'freq' },
    laws: ['phys_photoelectric', 'phys_cutoff_frequency', 'phys_stopping_voltage',
           'phys_photon_energy'] },
  { w: ['德布罗意', '德布罗意波', '物质波', '物质波波长', '电子衍射', '衍射图样'],
    term: 'matter_wave', ch: '选必三·物质波',
    alias: { h: 'hp' },
    /* phys_momentum 必须挂上：物质波题的标准解法是 m、v → p → λ，
       少了这一步，题面给了质量和速度也连不起来，看起来像「缺法则」，
       其实是法则组少了一条中转。 */
    laws: ['phys_de_broglie', 'phys_momentum'] },

  // ===== 选必三：原子结构与原子核 =====
  /* 能级和跃迁是一对：能级说「有台阶」，跃迁说「怎么上下」。
     两条法则都挂上，是因为题目问「从 n=3 掉到 n=2 发什么光」时
     要先算 E_n 再算 ΔE → ν —— 缺任一条都断链。 */
  { w: ['能级', '基态', '激发态', '能级图', '定态', '量子化'],
    term: 'energy_level', ch: '选必三·能级',
    laws: ['phys_hydrogen_level', 'phys_energy_level_transition'] },
  { w: ['跃迁', '能级跃迁', '吸收光子', '发射光子', '光谱线', '巴耳末'],
    term: 'transition', ch: '选必三·跃迁',
    laws: ['phys_energy_level_transition', 'phys_hydrogen_level', 'phys_photon_energy'] },
  /* 电离只挂 phys_hydrogen_level：电离能 = |E_1| = 13.6 eV，
     这个数从能级公式来，不涉及跃迁的「正好等于」。
     不挂 phys_energy_level_transition —— 电离恰恰是那条的例外，
     挂上去会让模型以为电离也要「正好等于某个能级差」。 */
  { w: ['电离', '电离能', '电离电势', '自由电子'],
    term: 'ionization', ch: '选必三·电离',
    laws: ['phys_hydrogen_level'] },
  /* 原子核、核素这两条本体上没有公式：A = Z + N 是加法，不是法则。
     硬挂一条等于承认「有公式但用不上」，比空着更坏（R-P60⑤）。 */
  { w: ['原子核', '核子', '质子', '中子', '核力', '核电荷数', '质量数'],
    term: 'atomic_nucleus', ch: '选必三·原子核', laws: [] },
  { w: ['核素', '同位素', '同质异位素', '放射性同位素'],
    term: 'nuclide', ch: '选必三·核素', laws: [] },
  /* 放射性挂半衰期：三种射线的性质是定性，但衰变快慢要算。 */
  { w: ['放射性', '放射线', 'α射线', 'β射线', 'γ射线', '穿透本领', '电离本领'],
    term: 'radioactivity', ch: '选必三·放射性',
    laws: ['phys_halflife'] },
  /* α/β 衰变的核心是配平（质量数守恒、电荷数守恒），不是公式 ——
     空 laws。注意 notWith 掉化学的「衰变」语境：BeBad|衰变 那条是生物的。 */
  { w: ['α衰变', 'α粒子', '阿尔法衰变'],
    term: 'alpha_decay', ch: '选必三·α衰变',
    notWith: ['BeBad'],
    laws: [] },
  { w: ['β衰变', 'β粒子', '贝塔衰变', '负β衰变'],
    term: 'beta_decay', ch: '选必三·β衰变',
    notWith: ['BeBad'],
    laws: [] },
  { w: ['半衰期', '衰变常数', '放射性强度'],
    term: 'half_life', ch: '选必三·半衰期',
    laws: ['phys_halflife'] },
  { w: ['结合能', '比结合能', '质量亏损', '核能'],
    term: 'binding_energy', ch: '选必三·结合能',
    laws: ['phys_mass_energy'] },
  /* 核反应配平不建法则（见 _build_nuclear.mjs 头部说明），
     但裂变聚变放的能量走质能方程 —— 这条要挂。 */
  { w: ['核反应', '核反应方程', '裂变', '聚变', '链式反应', '临界体积',
        '热核反应', '人工转变', '原子弹', '氢弹'],
    term: 'nuclear_reaction', ch: '选必三·核反应',
    laws: ['phys_mass_energy'] },

  // ===== 选必一：波动光学 =====
  /* 干涉题里的「波长」就是光的波长，和机械波无关 ——
     wave_speed 的 notWith 要把干涉类一起列上，否则 phys_wave_speed 会混进来。 */
  /* 裸「狭缝」不能列在这里：「一条狭缝」是单缝衍射题，会误命中双缝。
     要写就写「两条狭缝」「两个狭缝」—— 数量本身就是判据。 */
  { w: ['双缝', '双缝干涉', '杨氏双缝', '双缝实验', '两条狭缝', '两个狭缝'],
    term: 'double_slit_interference', ch: '选必一·双缝干涉',
    /* 单缝题也说明纹暗纹，会命中下面的 light_interference。
       但单缝条纹**不等间距**，Δy = Lλ/d 在单缝里根本不成立 ——
       带进来不是多一条路，是给一条错的。 */
    notWith: ['single_slit_diffraction'],
    /* d 是缝间距（不是力臂）、L 是缝屏距离（不是摆长）、k 是级数（不是劲度系数）。
       三个都是「同题可能共存」的撞号，只能靠语境给。 */
    alias: { d: 'd_slit', L: 'L_screen', k: 'k_order',
             Deltay: 'dy_fringe', Deltax: 'dy_fringe', DeltaY: 'dy_fringe' },
    laws: ['phys_fringe_spacing', 'phys_constructive', 'phys_destructive',
           'phys_path_difference'] },
  { w: ['干涉', '干涉条纹', '明纹', '暗纹', '亮纹', '暗条纹', '亮条纹',
        '条纹间距', '相干光', '相干', '光程差'],
    term: 'light_interference', ch: '选必一·光的干涉',
    /* 同上：明纹暗纹这些词单缝题也有，但双缝的等间距公式在单缝里不成立。 */
    notWith: ['single_slit_diffraction'],
    alias: { d: 'd_slit', L: 'L_screen', k: 'k_order', Deltay: 'dy_fringe' },
    laws: ['phys_fringe_spacing', 'phys_constructive', 'phys_destructive',
           'phys_path_difference'] },
  { w: ['薄膜干涉', '肥皂膜', '油膜', '薄膜', '膜厚', '液膜'],
    term: 'thin_film_interference', ch: '选必一·薄膜干涉',
    alias: { d: 'd_film', n: 'nref' },
    laws: ['phys_thin_film', 'phys_ar_coating'] },
  { w: ['增透膜', '增反膜', '镀膜', '镜头镀膜', '光学镜头', '透镜表面'],
    term: 'ar_coating', ch: '选必一·增透膜',
    alias: { d: 'd_film', n: 'nref' },
    laws: ['phys_ar_coating', 'phys_thin_film'] },
  { w: ['光程差'],
    term: 'path_difference', ch: '选必一·光程差',
    laws: ['phys_path_difference', 'phys_constructive', 'phys_destructive'] },
  { w: ['单缝', '单缝衍射', '单缝实验', '一条狭缝', '一个狭缝', '单缝衍射实验'],
    term: 'single_slit_diffraction', ch: '选必一·单缝衍射',
    /* a 是缝宽（不是加速度）、L 是缝屏距离、k 是级数。
       Δx 在单缝题里指中央明纹宽度，不是条纹间距 —— 所以映射到 w_central。 */
    alias: { a: 'a_slit', L: 'L_screen', k: 'k_order',
             Deltax: 'w_central', Deltay: 'w_central' },
    laws: ['phys_single_slit_dark', 'phys_central_max_width'] },
  { w: ['偏振', '偏振光', '偏振片', '偏振现象', '起偏器', '检偏器', '偏振方向'],
    term: 'polarization', ch: '选必一·光的偏振',
    /* θ 在这里是两偏振化方向的夹角，不是入射角、不是折射角。 */
    alias: { theta: 'theta_pol', alpha: 'theta_pol', theta_pol: 'theta_pol' },
    laws: ['phys_malus'] },
  // ===== 选必三：热学 =====
  /* 热学的 alias 是这块最要紧的东西：题面写 p / V / T / n / R / Q / W / U，
     但引擎里这些符号全被别的域占了（p 动量、T 周期、n 匝数、R 电阻、Q 电荷、
     W 力学功、U 电势差）。**全局映射一个都不能加** —— 加了气缸题会去算动量、
     电阻题会去算压强。只能在认出「这是气体题」之后才给这组映射（R-P54 机制）。 */
  { w: ['理想气体', '一定质量的气体', '封闭气体', '气缸', '气柱', '活塞', '气体'],
    term: 'ideal_gas', ch: '选必三·理想气体',
    alias: { p: 'p_gas', V: 'V_gas', T: 'T_gas', n: 'n_mol', R: 'R_gas',
             p1: 'p1_gas', p2: 'p2_gas', V1: 'V1_gas', V2: 'V2_gas',
             T1: 'T1_gas', T2: 'T2_gas' },
    laws: ['phys_ideal_gas_law', 'phys_boyle', 'phys_charles', 'phys_gay_lussac'] },
  { w: ['等温', '等温变化', '等温过程', '温度不变', '温度保持', '玻意耳'],
    term: 'boyle', ch: '选必三·玻意耳定律',
    alias: { p: 'p_gas', V: 'V_gas', p1: 'p1_gas', p2: 'p2_gas', V1: 'V1_gas', V2: 'V2_gas' },
    laws: ['phys_boyle', 'phys_ideal_gas_law'] },
  { w: ['等容', '等容变化', '等容过程', '体积不变', '体积保持', '查理'],
    term: 'charles', ch: '选必三·查理定律',
    alias: { p: 'p_gas', T: 'T_gas', p1: 'p1_gas', p2: 'p2_gas',
             T1: 'T1_gas', T2: 'T2_gas' },
    laws: ['phys_charles', 'phys_ideal_gas_law'] },
  { w: ['等压', '等压变化', '等压过程', '压强不变', '压强保持', '盖-吕萨克', '盖·吕萨克'],
    term: 'gay_lussac', ch: '选必三·盖-吕萨克定律',
    alias: { V: 'V_gas', T: 'T_gas', V1: 'V1_gas', V2: 'V2_gas',
             T1: 'T1_gas', T2: 'T2_gas' },
    laws: ['phys_gay_lussac', 'phys_ideal_gas_law'] },
  { w: ['热力学第一定律', '内能', '内能变化', '吸热', '放热', '绝热', '做功', '热传递'],
    term: 'first_law', ch: '选必三·热力学第一定律',
    /* 热一律的 W 是「外界对气体做功」，力学功的 W 是「力做的功」——
       数值上可以接（压缩时两者都为正），但语义不同，不能共用一个符号。 */
    alias: { Q: 'Q_heat', W: 'W_gas', U: 'U_int', DeltaU: 'dU_int' },
    laws: ['phys_first_law', 'phys_gas_work'] },
  { w: ['分子动理论', '分子热运动', '布朗运动', '分子间作用力', '分子间', '阿伏伽德罗',
        '分子数', '分子个数', '分子质量', '摩尔质量', '摩尔', '物质的量'],
    term: 'molecular_theory', ch: '选必三·分子动理论',
    alias: { N: 'N_mol', n: 'n_mol', M: 'M_mol', NA: 'NA' },
    laws: ['phys_molecular_count', 'phys_molecular_mass'] },
];

// ─────────────────────────────────────────────
// ③ 关系层：关系词 → 关系原语
//    这是「两个量是同一个量」的落点，也就是数学建模最关键的一步
// ─────────────────────────────────────────────
export const RELATIONS = [
  { w: ['相遇', '追上', '相碰', '相撞', '撞上'], rel: 'same_position',
    mean: '两者在同一时刻到达同一位置 → 位移相等（含初位置差）' },
  { w: ['同时', '同一时刻', '此刻'], rel: 'same_time',
    mean: '两个过程共用同一个时间变量' },
  { w: ['共速', '达到共同速度', '速度相等', '相对静止'], rel: 'same_velocity',
    mean: '两者速度相等 → 常是临界条件' },
  { w: ['听到', '看到', '传到', '到达'], rel: 'propagation_arrival',
    mean: '信号从源传到观察者：传播路程 = 源到观察者的距离' },
  { w: ['返回', '往返', '回到'], rel: 'same_position',
    mean: '回到原位置 → 净位移为零' },
  { w: ['恰好', '刚好', '至少', '最大', '最小', '临界'], rel: 'critical',
    mean: '取极值条件，往往对应某个力为零或恰好相等' },
];

// ─────────────────────────────────────────────
// 状态词：不激活法则，但改参数（建模假设）
// ─────────────────────────────────────────────
export const STATE_WORDS = [
  { w: ['光滑', '不计摩擦', '无摩擦', '摩擦可忽略'], set: { mu: 0 },
    mean: '光滑 → 动摩擦因数取 0' },
  { w: ['静止', '由静止', '初速度为零', '从静止'], set: { v0: 0 },
    mean: '静止开始 → 初速度取 0' },
  { w: ['不计空气阻力', '不计阻力', '忽略空气阻力', '忽略阻力', '阻力不计'], set: { drag: 0 },
    mean: '不计阻力 → 无空气阻力项' },
  { w: ['恰好离开', '刚好离开', '脱离'], set: { N: 0 },
    mean: '恰好离开 → 支持力取 0' },
  { w: ['恰好不滑', '刚好不滑', '不发生相对滑动'], set: { f: 'f_max' },
    mean: '恰好不滑 → 摩擦力取最大静摩擦' },
];

// ─────────────────────────────────────────────
// ④ 力集合：合外力的判据是「该方向上有几个力」
//
//    原来这里写的是条件规则：
//      { from: 'Fgx', to: 'F', when: stem => !hasOtherForce(stem) }
//    hasOtherForce 查词黑名单（拉力/推力/弹簧/绳/电场力…）。
//    问题是「其他力」是无穷的，黑名单永远列不完 —— 这是在枚举特例。
//
//    实测错判：粗糙斜面（沿斜面 Fgx + f 两个力）、光滑斜面加空气阻力，
//    黑名单都判「可直接当合外力」= true，实际是错的。
//
//    换成集合：不判「有没有其他力」，只数该方向上有几个力。
//      基数 1  → 这个力就是合外力
//      基数 ≥2 → 合外力是合成结果 F_net，不是任何一个分量
//    这条规则不用枚举任何力的名字。
//
//    集合基数还直出法则选择：基数 ≥2 自动引入 phys_force_sum。
// ─────────────────────────────────────────────

/**
 * 力的种类：每个种类是一个集合元素。
 *   sym     —— 该力在法则里的量名（必须和 calc 的输出量名一致，R-P49⑥）
 *   cues    —— 题面里指向这个力的说法
 *   derive  —— 由题面参数蕴含（比如有 m 就有重力）
 *   normal  —— 垂直于运动方向，不进「沿运动方向」的集合
 */
export const FORCE_KINDS = [
  { sym: 'Fg', cls: '重力', cues: ['重力', '重为', '受重力', '所受重力'], derive: (stem, p) => 'm' in p },
  { sym: 'N', cls: '支持力', cues: ['支持力', '受支持力'], derive: (stem) => /斜面|桌面|地面|放在|置于|水平面/.test(stem), normal: true },
  { sym: 'f', cls: '摩擦力', cues: ['摩擦力', '受摩擦', '动摩擦', '防滑带', '粗糙'],
    derive: (stem, p) => !/光滑|不计摩擦|无摩擦|摩擦可忽略/.test(stem) && ('mu' in p || /摩擦|粗糙|防滑/.test(stem)) },
  { sym: 'T', cls: '拉力', cues: ['拉力', '绳的拉力', '细线', '悬挂'], derive: (stem) => /绳|细线|悬挂/.test(stem) },
  { sym: 'Fs', cls: '弹力', cues: ['弹簧', '劲度'], derive: (stem) => /弹簧|劲度/.test(stem) },
  { sym: 'Fpull', cls: '推力', cues: ['推力', '牵引力', '水平拉'], derive: (stem) => /推力|牵引力|水平拉/.test(stem) },
  { sym: 'f_drag', cls: '阻力', cues: ['空气阻力', '阻力'], derive: (stem) => /空气阻力|阻力/.test(stem) },
  { sym: 'Fe', cls: '电场力', cues: ['电场力', '电荷'], derive: (stem) => /电场|电荷/.test(stem) },
];

/** 题面 + 参数 → 在场的力集合 */
export function forceSet(stem, params = {}) {
  const out = [];
  for (const k of FORCE_KINDS) {
    const byCue = k.cues.some(c => stem.includes(c));
    const byParam = k.derive ? k.derive(stem, params) : false;
    if (byCue || byParam) out.push(k.sym);
  }
  return [...new Set(out)];
}

/**
 * 沿运动方向的力集合。
 * 支持力垂直于运动方向，不进这个集合 —— 斜面题里 N 不做功，
 * 水平面上 N 和重力在竖直方向抵消，都不参与运动方向的合力。
 */
export function axisForces(stem, params = {}) {
  const onIncline = /斜面/.test(stem) && 'theta' in params;
  const out = [];
  for (const sym of forceSet(stem, params)) {
    const k = FORCE_KINDS.find(x => x.sym === sym) || {};
    if (k.normal) continue;                       // 支持力 ⊥ 运动方向，不进集合
    // 重力在斜面上要取分量：集合里的「重力」是竖直的，
    //   沿斜面方向在场的是 Fgx，不是 Fg。投影是运算，不是换个名字。
    if (sym === 'Fg' && onIncline) { out.push('Fgx'); continue; }
    out.push(sym);
  }
  return out;
}

/**
 * 集合 → 合外力。每轮都要过一遍：
 *   Fgx 是中途算出来的，只在起点应用等于没应用（R-P46⑥ 同一个坑）。
 */
export function forceIdentity(known, fs) {
  if (!fs || !fs.length) return known;
  // 集合 → 合成法则参数：按集合顺序填 F1、F2。
  //   beta 由方向定：同一直线上反向的两个力 = 180°。
  if (fs.length === 2 && !('F1' in known)) {
    const [a, b] = fs;
    if (a in known && b in known) return { ...known, F1: known[a], F2: known[b], beta: 180 };
  }
  if ('F' in known) return known;
  // 基数 1：唯一的力就是合外力
  if (fs.length === 1 && fs[0] in known) return { ...known, F: known[fs[0]] };
  // 基数 ≥2：合外力是合成结果，不是任何一个分量
  if (fs.length > 1 && 'F_net' in known) return { ...known, F: known.F_net };
  return known;
}

// ─────────────────────────────────────────────
// ② 参数层：符号 = 数值 自动抽取
// ─────────────────────────────────────────────

/* 题面的科学计数法有三种写法，都要归一成 JS 认的 e 记法：
     3×10⁸      上标数字
     3×10^8     caret
     3.0*10^8   星号
   上标先转普通数字，再统一处理乘号。不归一的话 PARAM_RE 只能吃到「3」，
   把 3×10⁸ 抽成 c=3 —— 数对不上，还不会报错。 */
const SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4',
              '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-' };

export function normalizeSci(text) {
  let t = text;
  for (const [k, v] of Object.entries(SUP)) t = t.split(k).join(v);
  // 3×10-19 → 3e-19；3×10^8 → 3e8；3.0*10^8 → 3.0e8
  t = t.replace(/(\d+(?:\.\d+)?)\s*[×x*]\s*10\s*\^?\s*(-?\d+)/g, '$1e$2');
  return t;
}
/* 单位表：长的必须排在短的前面 —— 「J·s」排在「J」后的话，
   普朗克常量会被抽成 6.63 而单位 J·s 剩下半截。
   光量子要 J·s、C、V、eV；电磁要 A、Ω、T、Wb；这些原来全缺，
   导致 h=6.63×10⁻³⁴J·s 只能抽到 h=6.63e-34（数值对，单位丢了但没影响），
   而 e=1.6×10⁻¹⁹C 会因为 C 不认而漏掉。 */
/* 热学补进来的三类单位，缺了都会静默出错：
     体积：L / mL / cm³ / dm³ —— 「体积为 2L」不认 L 就抽成 2，差 1000 倍
     压强：Pa / kPa / MPa / atm / cmHg —— 「压强为 1.2×10⁵Pa」不认 Pa 就抽成 1.2e5（碰巧对），
           但「压强为 2atm」会抽成 2 Pa，差五个量级
     温度：℃ / °C —— 摄氏度不是比例单位，是**偏移**单位，见 scaleUnit
   顺序仍然长的在前：cmHg 不能先被 cm 切走、m³ 不能先被 m 切走、mL 不能先被 m 切走。 */
const UNIT = '(m/s²|m/s2|m/s|km/h|rad/s|J·s|J/s|kPa|MPa|cmHg|atm|cm³|dm³|m³|mL|eV|mA|Wb|Pa|Hz|kg|nm|cm|mm|km|小时|分钟|min|mol|天|年|秒|℃|°C|L|N|J|W|C|V|A|Ω|T|F|H|K|m|s|°|%)?';

/* 长度单位换算到米。
   不做的话 λ=400nm 抽成 400 —— 400 米波长的光子能量算出来小 10⁹ 倍，
   数值有限、ok:true、一路错到底。这是 R-P55③「数值格式」的同一类：
   **单位也是数值的一部分**。
   eV 暂不换算（它依赖电子电荷取 1.6e-19 还是精确值，题面给的不一致会有小误差），
   遇到 eV 的题在测试里显式换算，并记进 note。 */
const LEN_SCALE = { nm: 1e-9, cm: 1e-2, mm: 1e-3, km: 1e3 };

/* 体积和压强的比例换算（和长度同一张表，乘法统一处理）。
   L 是升：1 L = 1e-3 m³。热学题几乎全用升，「2L」不换算就是 2 立方米，差 1000 倍。
   atm = 1.013e5 Pa、cmHg = 1333.22 Pa 是课本标准值。 */
const VOL_SCALE = { L: 1e-3, mL: 1e-6, 'cm³': 1e-6, 'dm³': 1e-3, 'm³': 1 };
const PRESS_SCALE = { Pa: 1, kPa: 1e3, MPa: 1e6, atm: 1.013e5, cmHg: 1333.22 };

/* 时间单位。半衰期题的标准写法是「半衰期为 5 天」「经过 3 年」，
   原表只有 min/s —— 「15 天」抽出来是 15，而「5 天」也是 5，
   比值看着对（15/5=3），但那是碰巧两边同单位。一旦「30 天」对「2 个月」就崩了。
   统一换算到秒，任何组合都对。 */
const TIME_SCALE = { 小时: 3600, 分钟: 60, 秒: 1, 天: 86400, 年: 31536000 };
/* 「分钟」「秒」必须进表：半衰期题的标准写法是「半衰期为 110 分钟」。
   只认 min/s 时，「110 分钟」的 110 被抽成纯数、单位丢掉，
   和「110 天」混在一起就成了同一个数 —— 数值对得上，量纲差 1440 倍。
   顺序上「分钟」要排在「min」前、「秒」要排在「s」前，否则正则先吃到短的。 */

/* 单位换算统一入口。
   摄氏温度是**偏移**不是比例：27℃ = 300.15 K，不是 27 K，也不是 27×某个系数。
   乘法表装不下它，必须单独一条。漏了这一步，「27℃ 升到 127℃ 压强变几倍」
   会算成 127/27 = 4.7 倍（正确是 400/300 = 1.33 倍）—— 数值有限、ok:true、一路错到底。
   这是 R-P55③「单位是数值的一部分」最狠的一例：偏移单位错得比比例单位更隐蔽。 */
function scaleUnit(v, u) {
  if (!u) return v;
  if (u === '℃' || u === '°C') return v + 273.15;
  if (u in LEN_SCALE) return v * LEN_SCALE[u];
  if (u in VOL_SCALE) return v * VOL_SCALE[u];
  if (u in PRESS_SCALE) return v * PRESS_SCALE[u];
  if (u in TIME_SCALE) return v * TIME_SCALE[u];
  return v;
}
/* 数值要认科学计数法：光学和近代物理全是 10⁸、10⁻¹⁹ 量级，
   题面写 3×10⁸ m/s、1.6×10⁻¹⁹ C。不认的话这些参数全抽不到，
   题目就变成「缺参」，看起来像词表没覆盖，其实是数值格式没认。 */
/* 数值要认三种写法：小数、科学计数法、分数/根号。
   光学折射率课本就写 n=4/3、n=√2，物理题里 μ=1/3、R=√3 也常见。
   只认小数的话 4/3 会被抽成 4 —— 数对不上，不报错。 */
const NUM = '-?(?:√\\s*\\d+(?:\\.\\d+)?|\\d+(?:\\.\\d+)?(?:e[+-]?\\d+)?(?:/\\d+(?:\\.\\d+)?)?)';

/* 「4/3」「√2」「-√3」「3e8」→ 数。抽参和角度共用。 */
export function parseNum(str) {
  const t = String(str).replace(/\s+/g, '');
  const neg = t.startsWith('-');
  const body = neg ? t.slice(1) : t;
  let v;
  if (body.startsWith('√')) v = Math.sqrt(parseFloat(body.slice(1)));
  else if (body.includes('/')) { const [a, b] = body.split('/'); v = parseFloat(a) / parseFloat(b); }
  else v = parseFloat(body);
  return neg ? -v : v;
}
// 希腊字母也要认：θ=30°、ω=2、α=…，只写 a-zA-Z 会把它们漏掉
const PARAM_RE = new RegExp('([a-zA-ZμθωαβγλδφΔν][a-zA-Z0-9_]*)\\s*=\\s*(' + NUM + ')\\s*' + UNIT, 'g');

// 题面用希腊字母，法则用拉丁名。不转就永远对不上：
//   θ=30 抽成 "θ"，而 phys_incline_component 要的是 "theta"。
const GREEK = { 'μ': 'mu', 'θ': 'theta', 'ω': 'omega', 'α': 'alpha', 'β': 'beta',
                'γ': 'gamma', 'λ': 'lambda', 'δ': 'delta', 'φ': 'phi', 'Δ': 'Delta',
                // ν 是频率，光电效应题面写「频率 ν=5×10¹⁴Hz」。不认的话整个参数漏掉。
                'ν': 'nu' };
/* ── 句式义原：相同元件（identical_elements）──
   题面「两杆的电阻均为 R」里，回路总电阻 = 2R 不是任何一条法则能推的，
   它是三件事合起来的结果：几个元件、每个都是同一个值、在同一个回路里。

   这里**不是**参数抽取器 —— 这个句式本身就是一个语义单元，
   它在义原层有落点（identical_elements 概念 + 两条法则），
   下面只负责「题面里的哪种写法会激活它」。产出和其他术语一样进 terms、
   带同样的 laws、走同一个 BFS，没有第二条通路。

   早先把它写成外面的 extractTopology 函数是错的：句式信息跑到义原体系外面，
   segment 看不见、BFS 看不见，等于把语义层拆成两半。 */

const CN_NUM = { 一: 1, 两: 2, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10 };
const QUANT = '根条只个块节段杆棒片圈匝台盏';   // 「两杆」「三只」「四根」都是元件计数
const CIRCUIT_QTY = new Set(['R', 'r', 'E', 'C', 'L']);

/* 否定词表。长词在前 ——「忽略不计」不能被「忽略」先切走。 */
const NEG_CUES = ['忽略不计', '无需考虑', '不考虑', '忽略', '不计', '略去', '不记'];
const NEG_END = /[。；;！？]/;

/* 找出题面里所有否定，以及各自的作用域。
   作用域 = 否定词之后，到最近的句末标点为止（逗号不算边界：
   「忽略重力，磁场边缘效应」这种并列会用逗号）。
   返回的 scopeEnd 是绝对下标，方便和 term 的 at 比。 */
function findNegations(stem) {
  const out = [];
  for (const cue of NEG_CUES) {
    let from = 0, idx;
    while ((idx = stem.indexOf(cue, from)) >= 0) {
      from = idx + cue.length;
      // 长词优先：这段已经被更长的否定词吃掉，跳过
      if (out.some(n => idx >= n.at && idx < n.at + n.cue.length)) continue;
      const rest = stem.slice(from);
      const m = rest.match(NEG_END);
      const scope = m ? rest.slice(0, m.index) : rest;
      out.push({ cue, at: idx, scope, scopeEnd: from + scope.length });
    }
  }
  return out;
}

/* ── 句式义原：状态变化（state_change）──
   「速度从 v0 减为 0」不是「v0 是个数」加「0 是个数」两个独立事实，
   是一个过程：起点 v0、终点 0。它声明的是**末态**。

   这和「初始时刻」正好相反 —— 那个声明起点。同一道题里两者都出现时，
   求哪个量用哪个时刻，绝不能混：题一(1)(2) 问「初始时刻」该用 v0，
   (3) 问「从 v0 减为 0 的过程中」该用末速 0。
   早先把 v0 全局归一成 v，等于把末速也当成初速，
   于是 v = v0 + a*t 解出 t = 0 —— 数学合法、物理荒谬。 */
const CHANGE_RE = /(速度|速率|动能|动量)\s*从\s*([A-Za-z][A-Za-z0-9_]*|-?\d+(?:\.\d+)?)\s*(减为|减小到|减小至|变为|变成|降至|增至|增大到|增大至|升高到)\s*([A-Za-z][A-Za-z0-9_]*|-?\d+(?:\.\d+)?)/g;
const QTY_SYM = { 速度: 'v', 速率: 'v', 动能: 'Ek', 动量: 'p' };
const isNum = (x) => /^-?\d/.test(x);

const PATTERNS = [
  {
    term: 'state_change',
    /* 「动能变化量」挂在状态变化下面：过程的两端都知道了，差量才有意义。
       它是这条句式在能算的时候的出口。 */
    laws: ['phys_kinetic_energy_change'],
    match(stem) {
      CHANGE_RE.lastIndex = 0;
      let m; const hits = [];
      while ((m = CHANGE_RE.exec(stem))) {
        const sym = QTY_SYM[m[1]];
        if (!sym) continue;
        hits.push({ qty: m[1], sym, from: isNum(m[2]) ? Number(m[2]) : m[2],
                    to: isNum(m[4]) ? Number(m[4]) : m[4], cue: m[3], word: m[0] });
      }
      return hits[0] || null;
    },
  },

  {
    /* 「两杆的电阻均为R」「三只阻值均为R」「两个相同电阻R」
       —— 「均为」和「相同」是同一个语义的两种说法，都指向 identical_elements。

       数量词只在句首出现一次，后面可以有多个「均为」：
       「两杆的质量均为m，在导轨间的电阻均为R」。
       所以分两步 —— 先定位数量词，再在它往后一段里收所有「均为」，
       最后优先取电路量那条（质量、长度是每个元件各自一个，
       电阻才是要按拓扑合并的回路参数）。 */
    term: 'identical_elements',
    /* 不挂法则。相同元件本身不给数 —— 串联还是并联决定用哪条，
       那由 series_circuit / parallel_circuit 各自的 laws 带。
       两条都挂在这里的话，题面没有结构词时 BFS 会随便挑一条算，
       正是 R-P52⑤ 那种「静默出错数」。没有结构词就该算不出来。 */
    laws: [],
    match(stem) {
      const mNum = stem.match(new RegExp(`([一两二三四五六七八九十]|\\d+)\\s*([${QUANT}])`));
      if (!mNum) return null;
      const n = CN_NUM[mNum[1]] ?? Number(mNum[1]);
      const win = stem.slice(mNum.index, mNum.index + 40);
      const hits = [];
      let q;
      const reA = /([^，。；、]{1,8}?)(均为|相同)\s*([A-Za-z][A-Za-z0-9_]*)/g;
      while ((q = reA.exec(win))) hits.push({ qty: q[3], label: q[1], mode: q[2] });
      const reB = /相同[^，。；、]{0,8}?([A-Za-z][A-Za-z0-9_]*)/g;   // 「两个相同电阻R」：相同在前
      while ((q = reB.exec(win))) if (!hits.some(h => h.qty === q[1])) hits.push({ qty: q[1], label: '相同', mode: '相同' });
      if (!hits.length) return null;
      const pick = hits.find(h => CIRCUIT_QTY.has(h.qty)) || hits[0];
      return { n, noun: mNum[2], word: mNum[0], qty: pick.qty, mode: pick.mode, all: hits.map(h => h.qty) };
    },
  },
];

export function normSymbol(sym) {
  for (const [g, l] of Object.entries(GREEK)) sym = sym.split(g).join(l);
  return sym;
}

export function extractParams(stem) {
  const out = {};
  let m;
  PARAM_RE.lastIndex = 0;
  while ((m = PARAM_RE.exec(stem))) {
    let v = parseNum(m[2]);
    v = scaleUnit(v, m[3]);
    out[normSymbol(m[1])] = v;
  }
  return out;
}

// 中文量名无符号的（「宽度为 2.4m」「间隔 3m」）—— 只能标 GAP，不猜
const CN_QTY_RE = /(倾角|宽度|间距|间隔|长度|斜面长|摆长|绳长|半径|高度|厚度|质量|速度|加速度|时间)\s*为?\s*(-?\d+(?:\.\d+)?)\s*(°|m\/s²|m\/s|kg|m|s)/g;

/* 光学角度：题面写「入射角为 30°」「折射角是 19.5°」，没有等号，
   PARAM_RE 那种「符号=数值」的写法抽不到。只能按中文量名认。

   长词在前：全反射临界角不能被「临界角」先切走（否则 m[1] 只剩「全反射临界角」
   的后半截，虽然结果一样，但 readable 的 word 会错）。 */
const OPT_ANGLE_RE = new RegExp('(全反射临界角|入射角|折射角|临界角|偏折角)\\s*(?:为|是|约|=)?\\s*(' + NUM + ')\\s*°', 'g');
const ANGLE_SYM = {
  '入射角': 'i_ang', '折射角': 'r_ang', '临界角': 'C_ang',
  '全反射临界角': 'C_ang', '偏折角': 'delta_ang',
};

export function extractOptAngles(stem) {
  const out = {};
  let m;
  OPT_ANGLE_RE.lastIndex = 0;
  while ((m = OPT_ANGLE_RE.exec(stem))) {
    const sym = ANGLE_SYM[m[1]];
    if (sym) out[sym] = parseNum(m[2]);
  }
  return out;
}

/* 波动光学的量在题面里常常只有名字、没有符号：
     「相邻亮条纹间距为 0.5mm」「双缝间距 1mm」「双缝到屏的距离 1.5m」「膜厚 100nm」
   PARAM_RE 那种「符号=数值」的写法抽不到，只能按中文量名认。

   顺序必须长的在前：正则交替是最左优先，'相邻亮条纹间距' 排在 '条纹间距' 前面
   才能整段吃掉；反过来会先匹配到 '条纹间距'，前面那个 '相邻亮' 留在原地没害处，
   但如果有两个不同的间距说法，先匹配短的就可能认错。 */
const WAVE_QTY = [
  ['相邻亮条纹间距', 'dy_fringe'],
  ['相邻暗条纹间距', 'dy_fringe'],
  ['相邻条纹间距', 'dy_fringe'],
  ['条纹间距', 'dy_fringe'],
  ['条纹宽度', 'dy_fringe'],
  ['光程差', 'dr_path'],
  /* 波长和折射率跨域（机械波也有波长、几何光学也有折射率），但符号语义一致：
     lambda 在哪都是波长，nref 在哪都是相对折射率。抽出来不会算错，
     最多多给一个用不上的量 —— 比抽不到强（R-P57②）。 */
  /* 热学的量同样常常只有名字：「压强为 1×10⁵Pa」「体积为 2L」「摩尔质量为 18g/mol」。
     温度单列在这里是为了单态题（「温度为 27℃」）；双态题走 extractThermoPair，
     segment 里做了互斥，两者不会同时给 T_gas 和 T1_gas/T2_gas。 */
  /* 机械振动的量同样常常只有名字：「振幅为 5cm」「周期为 0.4s」「频率为 5Hz」
     「初相为 π/3」「驱动力频率为 5Hz」「固有频率为 3Hz」。
     顺序长的在前：'驱动力频率' '固有频率' 必须排在 '频率' 前面，
     否则 '频率' 会先吃掉前半截，留下 '驱动力' 三个字没人认。
     裸 f 不敢放（摩擦力 phys_friction 占了 3 处），但 freq 是全库统一的
     「频率」符号（波速、光子能量、光电效应都用它），语义一致，可以共用。 */
  /* 振动题的量名还差三个：m（振子质量）、k（劲度系数）、L（摆长）。
     这三个符号是**跨域通用**的（m 质量、k 劲度系数、L 长度），语义在哪都一样，
     不像热学的 p/V/T 那样需要改名。但也不能放裸「质量」「长度」——
     那会把斜面上滑块的质量、导线的长度都吞进振动题的量里。
     只收窄到「振子」「摆」这类专属说法。 */
  ['振子质量', 'm'],
  ['摆球质量', 'm'],
  ['弹簧的劲度系数', 'k'],
  ['弹簧劲度系数', 'k'],
  ['劲度系数', 'k'],
  ['摆长', 'L'],
  ['驱动力频率', 'f_drive'],
  ['固有频率', 'f_nat'],
  ['初相', 'phi'],
  ['振幅', 'A'],
  ['周期', 'T'],
  ['频率', 'freq'],
  ['摩尔质量', 'M_mol'],
  ['物质的量', 'n_mol'],
  ['温度', 'T_gas'],
  ['压强', 'p_gas'],
  ['体积', 'V_gas'],
  ['单缝到光屏的距离', 'L_screen'],
  ['单缝到屏的距离', 'L_screen'],
  ['单缝与屏的距离', 'L_screen'],
  ['中央明纹宽度', 'w_central'],
  ['中央亮纹宽度', 'w_central'],
  ['中央明纹的宽度', 'w_central'],
  ['单缝宽度', 'a_slit'],
  ['狭缝宽度', 'a_slit'],
  ['缝宽', 'a_slit'],
  ['偏振化方向之间的夹角', 'theta_pol'],
  ['偏振化方向的夹角', 'theta_pol'],
  ['偏振方向间的夹角', 'theta_pol'],
  ['薄膜折射率', 'nref'],
  ['膜的折射率', 'nref'],
  ['折射率', 'nref'],
  ['波长', 'lambda'],
  /* 干涉题的「波程差」「光程差」是同一个量（dr_path），只是机械波和光各叫各的。
     放两个词条指向同一个符号，不新建 —— phys_constructive / phys_destructive
     那两条法则的 Δr 就是它（R-P57①：同一个量的不同叫法不该拆成两条）。 */
  /* 「波速为 340m/s」是机械波题最标准的写法，但量名表里一直没有「波速」——
     之前只有符号形式 v=340 才抽得到。补上，同时补「传播速度」这种同义说法。
     两者都映到 v：phys_wave_speed 和 phys_avg_v_def 用的都是裸 v。 */
  ['波速', 'v'],
  ['传播速度', 'v'],
  ['波程差', 'dr_path'],
  ['光程差', 'dr_path'],
  /* 相位差：Δφ = 2πΔr/λ。这个量名很常见（「两质点相位差为 π」），
     而且题面几乎不会写符号 Δφ —— 只有中文名。 */
  ['相位差', 'dphi'],
  /* ── 原子物理 ──
     「能级差」必须在「能级」前：否则「能级差为 1.89eV」先被「能级」吃掉，
     剩下的「差为 1.89eV」没人认，params 里只剩一个 E_n = 1.89 —— 正值，
     物理上不可能（束缚态能量必为负），但数字看着正常，一路错到底。 */
  ['能级差', 'dE'],
  ['能量差', 'dE'],
  ['能级', 'E_n'],
  /* 「比结合能」和「结合能」是两个量：前者是除以 A 之后的平均值。
     都映到 dE 的话，「比结合能为 8.8MeV」会被当成总结合能，
     算出来的质量亏损大好几倍。给它一个独立符号 E_bind_per ——
     没有法则用它，所以抽到也不会被误算，只是不会冒充 dE。 */
  ['比结合能', 'E_bind_per'],
  ['结合能', 'dE'],
  ['质量亏损', 'm_loss'],
  ['半衰期', 'T_half'],
  ['经过的时间', 't'],
  ['经历的时间', 't'],
  /* 核数的四种说法，长的必须排前面：'核数' 是后缀，
     若 '核数' 排在 '初始核数' 前，正则会从「初始核数」的第 3 个字开始匹配，
     抽成 N（剩余）而不是 N0（初始）—— 数值对得上，含义反了。 */
  ['初始核数', 'N0'],
  ['原来的核数', 'N0'],
  ['原有核数', 'N0'],
  ['剩余的核数', 'N'],
  ['剩余核数', 'N'],
  ['未衰变的核', 'N'],
  ['核数', 'N'],
  ['双缝到光屏的距离', 'L_screen'],
  ['双缝到屏的距离', 'L_screen'],
  ['双缝与屏的距离', 'L_screen'],
  ['双缝与光屏的距离', 'L_screen'],
  ['光屏到双缝的距离', 'L_screen'],
  ['屏到双缝的距离', 'L_screen'],
  ['缝到屏的距离', 'L_screen'],
  ['双缝间距', 'd_slit'],
  ['两缝间距', 'd_slit'],
  ['两条狭缝间的距离', 'd_slit'],
  ['两条狭缝之间的距离', 'd_slit'],
  ['缝间距', 'd_slit'],
  ['薄膜厚度', 'd_film'],
  ['膜的厚度', 'd_film'],
  ['镀膜厚度', 'd_film'],
  ['膜厚', 'd_film'],
];
const WAVE_QTY_SYM = Object.fromEntries(WAVE_QTY);
/* 量名后面常常跟一个右括号再跟数值：「该点到两波源的波程差）为1.2m」
   「（波长）为0.4m」。原来的 \\s* 只吃空白，遇到「）」就断，
   于是整条量名白写 —— 题面明明有数，params 里却是 undefined。
   加一个可选的右括号（半角/全角/方括号）容错，不影响「波长为0.4m」这种直白写法。 */
const WAVE_QTY_RE = new RegExp(
  '(' + WAVE_QTY.map(x => x[0]).join('|') + ')\\s*[）)】\\]]?\\s*(?:为|是|约|大约|=|约为|等于)?\\s*('
  + NUM + ')\\s*' + UNIT, 'g');

export function extractNamedQty(stem) {
  const out = {};
  let m;
  WAVE_QTY_RE.lastIndex = 0;
  while ((m = WAVE_QTY_RE.exec(stem))) {
    const sym = WAVE_QTY_SYM[m[1]];
    if (!sym) continue;
    let v = parseNum(m[2]);
    v = scaleUnit(v, m[3]);
    if (!(sym in out)) out[sym] = v;
  }
  return out;
}

/* 热学题几乎都是双态：「温度从 27℃ 升高到 127℃」「压强从 1×10⁵Pa 增大到 2×10⁵Pa」。
   这种句式里有两个同类量，单值抽取器只能吃到第一个 —— 而且吃到的那个
   还会被当成「当前温度」，和初态混起来。

   所以双态必须单独抽，键名直接带序号（T1_gas / T2_gas）。
   单位换算走 scaleUnit —— 摄氏度的偏移在这里同样生效，
   「从 27℃ 到 127℃」得到的是 300.15 K 和 400.15 K，不是 27 和 127。

   交替里「变为」「增大到」要排在「变」「增大」前面：
   正则是最左优先，先匹配短的会把「为」留在原地，第二个数值就吃不到了。 */
const THERMO_PAIR_RE = new RegExp(
  '(温度|压强|体积)\\s*从\\s*(' + NUM + ')\\s*'
  + '(℃|°C|K|Pa|kPa|MPa|atm|cmHg|L|mL|cm³|m³)?\\s*'
  + '(?:升高到|降低到|增大到|减小到|升高|降低|增大|减小|变为|变到|升到|降到|变|到)\\s*(?:到)?\\s*'
  + '(' + NUM + ')\\s*'
  + '(℃|°C|K|Pa|kPa|MPa|atm|cmHg|L|mL|cm³|m³)?', 'g');

const THERMO_PAIR_SYM = {
  '温度': ['T1_gas', 'T2_gas'],
  '压强': ['p1_gas', 'p2_gas'],
  '体积': ['V1_gas', 'V2_gas'],
};

export function extractThermoPair(stem) {
  const out = {};
  let m;
  THERMO_PAIR_RE.lastIndex = 0;
  while ((m = THERMO_PAIR_RE.exec(stem))) {
    const pair = THERMO_PAIR_SYM[m[1]];
    if (!pair) continue;
    const v1 = scaleUnit(parseNum(m[2]), m[3]);
    const v2 = scaleUnit(parseNum(m[4]), m[5]);
    if (!(pair[0] in out)) out[pair[0]] = v1;
    if (!(pair[1] in out)) out[pair[1]] = v2;
  }
  return out;
}

export function extractCnQuantities(stem) {
  const out = [];
  let m;
  CN_QTY_RE.lastIndex = 0;
  while ((m = CN_QTY_RE.exec(stem))) {
    out.push({ qty: m[1], value: parseFloat(m[2]), unit: m[3] });
  }
  return out;
}

// ─────────────────────────────────────────────
// 状态词的指代绑定
//   「静止的 m2 小球」→ v2=0，不是 v0=0。
//   同一个词在不同语境绑到不同符号，这是语义对齐里最容易错的一环。
// ─────────────────────────────────────────────
export function bindState(stem, states) {
  const out = {};
  for (const s of states) {
    if (s.set.v0 === 0) {
      // 零速度类：看它附近有没有质量符号 mN，有就绑 vN，没有才落 v0
      const idx = stem.indexOf(s.word);
      const win = stem.slice(Math.max(0, idx - 6), idx + 30);
      const mm = win.match(/m(\d+)\s*=/);
      if (mm) out['v' + mm[1]] = 0;
      else out.v0 = 0;
    } else {
      Object.assign(out, s.set);
    }
  }
  return out;
}

// ─────────────────────────────────────────────
// 主入口：切分
// ─────────────────────────────────────────────
export function segment(rawStem) {
  /* 科学计数法先归一（3×10⁸ → 3e8）。
     放在最前面：后面所有 indexOf 都在这个归一后的串上做，
     位置下标才是自洽的。归一不改字长以外的东西吗 —— 会改字长（3×10⁸ 五字 → 3e8 三字），
     但所有下游都基于同一个串，所以一致。 */
  const stem = normalizeSci(rawStem);
  const terms = [];
  const seen = new Map();
  /* 长词优先必须是**全局**的，不是同一个 term 内部的。

     原来只按词长排序、每个 term 取首个命中，结果是：
       「最大初动能」里的「动能」照样命中 kinetic_energy（动能定理）
       「逸出功」里的「功」照样命中 work_energy
       「频率」这种裸词把 wave_speed 带进光电效应题
     多给候选不会算错（BFS 只挑能算的），但会污染诊断 ——
     题算不出来时，你分不清是真缺法则还是候选里混了不相干的。

     做法：先收集所有命中区间，再丢掉「被另一个更长命中完全包含」的那些。
     「最大初动能」覆盖「动能」，所以「动能」这次不算 ——
     它在这个上下文里不是动能定理那个动能，这和 n（匝数/折射率）是同一类问题。 */
  const flat = [];
  for (const t of TERMS) for (const w of t.w) flat.push({ w, t });

  const allHits = [];
  for (const { w, t } of flat) {
    let from = 0, idx;
    while ((idx = stem.indexOf(w, from)) >= 0) {
      allHits.push({ w, t, at: idx, end: idx + w.length });
      from = idx + 1;
    }
  }
  const keptHits = allHits.filter(h =>
    !allHits.some(o => o !== h && o.w.length > h.w.length && o.at <= h.at && o.end >= h.end));

  // 同一 term 的多个命中只留最早那个；词长降序保证先看到长表述
  keptHits.sort((a, b) => b.w.length - a.w.length || a.at - b.at);

  /* notWith：同一个词在不同域里指不同东西时，靠在场语境抑制。
     「波长」在机械波和光量子里都是波长，但 phys_wave_speed 只属于前者。 */
  const hitTerms = new Set(keptHits.map(h => h.t.term));

  for (const { w, t, at: idx } of keptHits) {
    if (t.notWith && t.notWith.some(x => hitTerms.has(x))) continue;
    /* flat 已按词长倒序，同一 term 首次命中的就是最长表述。
       但同一 term 可能分章节挂多条（牛顿三定律、圆周运动、卫星运动、碰撞、简谐运动），
       后一条的 laws 不一样 —— 早先直接 `continue` 会把它们整条丢掉，
       表现为「题面写了牛顿第三定律，作用力与反作用力却没进法则组」。
       所以首条命中的决定 word/ch，laws 取并集。
       laws 必须复制：直接引用 TERMS 里的数组，多次调用 segment 会互相污染。 */
    const hit = seen.get(t.term);
    if (hit) {
      for (const l of (t.laws || [])) if (!hit.laws.includes(l)) hit.laws.push(l);
      continue;
    }
    const rec = { word: w, at: idx, term: t.term, ch: t.ch, laws: [...(t.laws || [])], defaults: t.defaults, negatable: t.negatable, alias: t.alias };
    seen.set(t.term, rec);
    terms.push(rec);
  }

  /* 句式义原：走同一张 terms、同一套 laws，只是触发方式不是词表而是句式。
     抽出来的 n 进 params（它是数，不是符号）；R1 这类符号不进，
     题面给了就由 extractParams 抽，没给就留给 BFS 当未知量。 */
  const patternHits = [];
  for (const p of PATTERNS) {
    if (seen.has(p.term)) continue;
    const info = p.match(stem);
    if (!info) continue;
    const rec = { word: info.word, at: 0, term: p.term, ch: '读题·' + (p.term === 'state_change' ? '状态变化' : '相同元件'),
                  laws: [...p.laws], identical: info, negatable: p.negatable };
    seen.set(p.term, rec);
    terms.push(rec);
    patternHits.push({ term: p.term, info });
  }

  const rels = [];
  for (const r of RELATIONS) {
    for (const w of r.w) {
      const idx = stem.indexOf(w);
      if (idx >= 0) { rels.push({ word: w, at: idx, rel: r.rel, mean: r.mean }); break; }
    }
  }

  const states = [];
  for (const s of STATE_WORDS) {
    for (const w of s.w) {
      if (stem.includes(w)) { states.push({ word: w, set: s.set, mean: s.mean }); break; }
    }
  }

  /* ── 句式义原：否定（negation）──
     题面「忽略粒子重力及磁场边缘效应」不是「关键词窗口里出现忽略就跳过」——
     那是拿字符距离当作用域，题一「不计导体棒和导轨的电阻」里「导体棒」
     离「不计」只有 3 字，会被误杀，直接丢掉 conducting_rod。

     否定是一个语义操作：把作用域内的语义单元从激活集移出去。
     作用域由句式定（否定词 → 句末标点），不由字符数定。
     只否标了 negatable 的义原（力、效应这一类），不否实体 ——
     「不计导体棒和导轨的电阻」里导体棒还在切割磁感线，被否的是电阻这个量。

     否定不是删除：被否的义原要留在 negated 里。
     「题面明确排除了它」和「词表没覆盖到」是两件完全不同的事。 */
  const negated = [];
  for (const neg of findNegations(stem)) {
    for (const t of terms) {
      if (!t.negatable) continue;
      if (t.at < neg.at) continue;                       // 否定词之前的不管
      if (t.at > neg.scopeEnd) continue;                 // 出了作用域
      const killed = [...t.laws];
      t.laws = [];
      negated.push({ term: t.term, cue: neg.cue, scope: neg.scope.slice(0, 24), laws: killed });
    }
  }

  // 法则组去重，按首次出现排序
  const lawSet = [];
  const lawSeen = new Set();
  for (const t of terms.sort((a, b) => a.at - b.at)) {
    for (const l of t.laws) if (!lawSeen.has(l)) { lawSeen.add(l); lawSet.push(l); }
  }

  // 术语固有属性（平抛 θ=0）只补缺，不覆盖题面明写的值
  const defaults = {};
  for (const t of terms) if (t.defaults) for (const k in t.defaults) if (!(k in defaults)) defaults[k] = t.defaults[k];

  const params = extractParams(stem);
  // 光学角度没有等号（「入射角为 30°」），单独抽
  const optAng = extractOptAngles(stem);
  for (const k in optAng) if (!(k in params)) params[k] = optAng[k];
  // 热学双态句式先抽：「温度从 27℃ 升高到 127℃」里的两个值都要，单值抽取器只能吃一个
  const thermoPair = extractThermoPair(stem);
  for (const k in thermoPair) if (!(k in params)) params[k] = thermoPair[k];
  // 量名（「条纹间距为 0.5mm」「压强为 1×10⁵Pa」）同样没有等号，单独抽
  const namedQty = extractNamedQty(stem);
  for (const k in namedQty) {
    if (k in params) continue;
    /* 双态题里已经给了 T1/T2，就不能再塞一个单值 T_gas ——
       那个值是「从 27℃」里的 27℃，塞进去等于把初态当成全程温度。 */
    if (k === 'T_gas' && ('T1_gas' in params || 'T2_gas' in params)) continue;
    params[k] = namedQty[k];
  }
  // 句式义原抽出的元件个数是数，直接进 params
  for (const h of patternHits)
    if (h.term === 'identical_elements' && h.info.n != null && !('n' in params)) params.n = h.info.n;
  // 状态变化声明的末态值 —— 题面明写，优先于默认推断
  for (const h of patternHits)
    if (h.term === 'state_change' && typeof h.info.to === 'number') params[h.info.sym] = h.info.to;
  for (const k in defaults) if (!(k in params)) params[k] = defaults[k];
  // 状态词只是默认推断，题面明写的值优先。
  //   河南14「水平光滑直道」+「防滑带 μ=0.5」是两个不同区域，
  //   若让「光滑」的 mu=0 覆盖题面，整道题就废了。
  const st = bindState(stem, states);
  for (const k in st) if (!(k in params)) params[k] = st[k];

  // 相同元件句式激活、且拓扑明确时，题面的那个量指的是**单个元件**，不是回路总量。
  //   「两杆的电阻均为R」里的 R 是一根杆的，回路总电阻是 2R —— 同一个字母两个意思。
  //   所以这里出改名声明：调用方把题面的 R 当 R1 用，回路总量 Rtot 由法则算出来。
  //   不改名的话 R 和 Rtot 会同时存在，欧姆定律会拿到单杆那个值，静默算错。
  // 语境决定的量身份：只有「初始时刻」这类起点声明才说 v0 就是 v
  const alias = {};
  for (const t of terms) if (t.alias) for (const k in t.alias) if (!(k in alias)) alias[k] = t.alias[k];

  const rename = {};
  const idtHit = patternHits.find(h => h.term === 'identical_elements');
  if (idtHit && terms.some(t => t.term === 'series_circuit' || t.term === 'parallel_circuit')) {
    const q = idtHit.info.qty;
    rename[q] = q + '1';
  }

  return {
    terms: terms.sort((a, b) => a.at - b.at),
    relations: rels.sort((a, b) => a.at - b.at),
    states,
    laws: lawSet,
    params,
    rename,
    alias,
    negated,
    changes: patternHits.filter(h => h.term === 'state_change').map(h => h.info),
    cnQuantities: extractCnQuantities(stem),
  };
}
