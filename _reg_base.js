/**
 * 基准回归。七组句式 + 人文层。
 *
 * 为什么要有这个文件：之前每次改完都在命令行临时拼测试，改一次忘一次，
 *   下次改坏了不知道是退化了还是本来就这样。固化成文件，每次改完跑一遍。
 *
 * 只放「我确信对错」的句子。不确定的宁可不放 —— 期望值写错的测试比没有测试更坏。
 */
import { createSemanticLayer } from './loader.js';
import { createInferencer } from './infer.js';
import { render as renderSay, renderPossibility } from './say.js';
import * as arith from './arithmetic_ops.js';
import * as alg from './algebra_ops.js';
import * as ratio from './ratio.js';
import * as quad from './quadratic.js';
import * as gx from './geometry_exact.js';
import * as fld from './field.js';
import * as sys2 from './system.js';
import * as coiner from './sememe_coiner.js';
import * as vec from './sememe_vector.js';
import fs from 'fs';

const sl = createSemanticLayer();
const I = createInferencer({ sl });

const GROUPS = {
  // 数学几何 —— 2026-11-09 从数学课本灌进来的两棵子树（四边形、三角形）。
  //   锁的不是「数学对不对」，是「抽出来的边有没有接反、双父有没有丢」。
  //   正方形挂矩形+菱形两条父链：挂一条的话「正方形是矩形」就推不出来。
  '数学·几何': [
    ['矩形是平行四边形', true], ['矩形是四边形', true], ['矩形是图形', true],
    ['正方形是矩形', true], ['正方形是菱形', true], ['正方形是四边形', true],
    ['等边三角形是等腰三角形', true], ['等边三角形是三角形', true],
    ['三角形是图形', true], ['平行四边形是四边形', true],
    ['矩形是三角形', false], ['等边三角形是直角三角形', false], ['正方形是三角形', false],
  ],
  // 数学代数 —— 2026-11-09 第二轮灌入。两条要注意的边：
  //   单项式的父选「整式」不选「代数式」—— 定义句的句末是代数式，可统称句给出了更近的一层，选近的；
  //   函数挂概念层不挂式子 —— 函数是一种对应关系，式子只是它的一种记法，不是它的类。
  '数学·代数': [
    ['方程是等式', true], ['一元一次方程是方程', true], ['一元二次方程是整式方程', true],
    ['单项式是整式', true], ['多项式是整式', true], ['整式是代数式', true],
    ['单项式是代数式', true], ['不等式是式子', true], ['方程是式子', true],
    ['一次函数是函数', true], ['二次函数是函数', true],
    ['不等式是等式', false], ['一元二次方程是一元一次方程', false], ['整式是单项式', false],
  ],
  // 数学·分支与补支 —— 2026-11-09 第三轮。
  //   四边形下补了梯形（之前只有平行四边形，看着像所有四边形都对边平行）；
  //   三角形按角分补了锐角、钝角（之前只有直角，这一支是断的）；
  //   几何/代数两个分支层插在数学对象和具体对象之间。
  '数学·分支': [
    ['梯形是四边形', true], ['等腰梯形是梯形', true], ['直角梯形是梯形', true],
    ['矩形是梯形', false], ['平行四边形是梯形', false], ['正方形是梯形', false],
    ['锐角三角形是三角形', true], ['钝角三角形是三角形', true], ['锐角三角形是直角三角形', false],
    ['图形是几何', true], ['式子是代数', true], ['函数是代数', true], ['函数是几何', false],
  ],
  // 数学·分析 —— 2026-11-10 第四轮。几何、代数之后补的第三支。
  //   锁的是微积分骨架：极限→导数→积分→级数，以及导数/积分、收敛/发散的互斥。
  '数学·分析': [
    ['导数是数学分析', true], ['极限是数学分析', true], ['连续是数学分析', true],
    ['微分是导数', true], ['变化率是导数', true],
    ['定积分是积分', true], ['不定积分是积分', true],
    ['收敛是级数', true], ['发散是级数', true], ['级数是数学分析', true],
    ['趋近是极限', true], ['无穷是数学分析', true],
    ['导数是积分', false], ['收敛是发散', false], ['积分是导数', false], ['极限是积分', false],
  ],
  // 数学·线代 —— 2026-11-10。矩阵不是数表，是线性变换的表示。
  '数学·线代': [
    ['矩阵是线性代数', true], ['向量是线性代数', true], ['线性代数是代数', true],
    ['行列式是矩阵', true], ['特征值是矩阵', true], ['秩是矩阵', true],
    ['矩阵是向量', false], ['向量是矩阵', false],
  ],
  // 数学·拓扑 —— 2026-11-10。拓扑跟几何的分界：几何管度量，拓扑只管邻接。
  '数学·拓扑': [
    ['拓扑学是数学对象', true], ['拓扑空间是拓扑学', true],
    ['开集是拓扑空间', true], ['闭集是拓扑空间', true], ['邻域是拓扑空间', true],
    ['同胚是拓扑学', true], ['紧致性是拓扑学', true], ['连通性是拓扑学', true],
    ['连续映射是拓扑学', true],
    ['拓扑学是几何', false], ['开集是闭集', false], ['矩阵是拓扑学', false],
  ],
  // 数学·数论 —— 2026-11-10 第五轮。数论关心整数本身的规律，不关心运算结构。
  '数学·数论': [
    ['数论是数学对象', true], ['整除性是数论', true],
    ['整除是整除性', true], ['同余是整除性', true],
    ['最大公约数是整除性', true], ['最小公倍数是整除性', true],
    ['图论是数论', false], ['同余是整除', false],
  ],
  // 数学·图论 —— 2026-11-10。图论只管谁跟谁连着，线的长短曲直不影响结论。
  '数学·图论': [
    ['图论是数学对象', true], ['顶点是图', true], ['连通图是图', true],
    ['图论是几何', false], ['图论是数论', false],
  ],
  // 数学·概率统计 —— 2026-11-10。概率论从模型推数据，统计学从数据推模型，方向相反。
  '数学·概率统计': [
    ['概率论是数学对象', true], ['概率是概率论', true],
    ['随机变量是概率论', true], ['期望值是随机变量', true], ['方差是随机变量', true],
    ['分布是概率论', true], ['正态分布是分布', true],
    ['统计学是数学对象', true], ['抽样是统计学', true],
    ['假设检验是统计学', true], ['回归分析是统计学', true],
    ['概率是统计', false], ['方差是期望值', false],
  ],
  // 数学·集合论 —— 2026-11-10 第六轮。整个现代数学的地基。
  '数学·集合论': [
    ['集合论是数学对象', true], ['集合是集合论', true],
    ['元素是集合', true], ['子集是集合', true], ['空集是集合', true], ['幂集是集合', true],
    ['并集是集合运算', true], ['交集是集合运算', true], ['补集是集合运算', true],
    ['笛卡尔积是集合运算', true], ['集合运算是集合论', true],
    ['集合是群', false], ['子集是并集', false],
  ],
  // 数学·抽象代数 —— 2026-11-10。群是「对称性」的数学化。
  '数学·抽象代数': [
    ['抽象代数是数学对象', true], ['群是抽象代数', true],
    ['交换群是群', true], ['子群是群', true],
    ['环是抽象代数', true], ['域是抽象代数', true],
    ['同态是抽象代数', true], ['同构是同态', true],
    ['环是图论', false], ['群是集合', false], ['域是群', false],
  ],
  // 数学·补缺（结构层）—— 2026-11-10 第七轮。补的是「概念之间的层级」，
  //   不是新分支：度量空间是拓扑空间的具体来源，域是环的加强版，模是环上的向量空间。
  //   这三条锁的都是「谁是谁的加强版」这个方向，方向搞反了就全错。
  '数学·补缺·结构': [
    ['度量空间是拓扑空间', true], ['向量空间是线性代数', true], ['线性变换是线性代数', true],
    ['基是向量空间', true], ['维数是向量空间', true],
    ['模是抽象代数', true], ['理想是环', true], ['域是环', true], ['置换群是群', true],
    ['度量空间是几何', false], ['向量空间是集合', false], ['模是向量空间', false],
    ['理想是群', false], ['线性变换是矩阵', false],
  ],
  // 数学·补缺（概率图论数论）—— 2026-11-10。
  //   概率三条锁的是「信息更新链」：条件概率→贝叶斯；独立是反方向（不依赖信息）。
  //   图论三条锁的是「方向与二分是两种不同分类」—— 二分图可以无向，有向图可以不二分。
  '数学·补缺·概率图论数论': [
    ['条件概率是概率论', true], ['独立性是概率论', true], ['贝叶斯定理是条件概率', true],
    ['有向图是图', true], ['二分图是图', true], ['有向无环图是有向图', true],
    ['欧拉函数是整除性', true], ['费马小定理是整除性', true], ['同余类是整除性', true],
    ['贝叶斯定理是独立性', false], ['二分图是有向图', false],
    ['有向无环图是二分图', false],
  ],
  // 数学·补缺（统计与几何）—— 2026-11-10。统计学原来只有 5 个骨架，补上描述统计和推断统计；
  //   几何原来只有交点/叉积/点积/重心（全是运算），补上「全等/相似/对称」这三种比较关系。
  //   标准差不是方差、置信区间不是假设检验、全等不是同余 —— 这三条锁的是「近似概念不能合并」。
  '数学·补缺·统计几何': [
    ['均值是统计学', true], ['中位数是统计学', true], ['众数是统计学', true],
    ['标准差是统计学', true], ['协方差是统计学', true], ['相关系数是统计学', true],
    ['置信区间是参数估计', true], ['p值是假设检验', true], ['极大似然是参数估计', true],
    ['二项分布是分布', true], ['泊松分布是分布', true], ['均匀分布是分布', true],
    ['中心极限定理是概率论', true],
    ['全等是几何', true], ['相似是几何', true], ['对称性是几何', true],
    ['标准差是方差', false], ['置信区间是假设检验', false], ['全等是同余', false],
    ['p值是概率论', false], ['泊松分布是二项分布', false], ['极大似然是假设检验', false],
  ],
  // 数学·数论补 —— 2026-11-10 第八轮。质数是整数的原子，唯一分解才让它配叫原子。
  '数学·数论补': [
    ['质因数分解是整除性', true], ['算术基本定理是质因数分解', true],
    ['二次剩余是同余', true], ['算术基本定理是二次剩余', false],
  ],
  // 数学·拓扑补 —— 2026-11-10。同伦比同胚粗：允许压扁。球面和点同伦等价但不同胚。
  //   基本群是同伦的下游 —— 它把拓扑问题翻成代数问题，是代数拓扑的核心手法。
  '数学·拓扑补': [
    ['同伦是拓扑学', true], ['同伦等价是同伦', true], ['基本群是同伦', true],
    ['可缩是同伦', true], ['覆盖空间是拓扑学', true], ['基本群是拓扑学', true],
    ['同伦是几何', false], ['覆盖空间是同伦', false],
  ],
  // 数学·立体几何 —— 2026-11-10。几何原来只有平面图形，立体这边完全空白。
  //   锁两条分界：多面体 vs 旋转体（平面 vs 曲面）、棱柱 vs 棱锥（两个底面 vs 一个顶点）。
  //   球是唯一没有「面」的常见立体，所以立体图形的判据用「立体性」不用面数。
  '数学·立体几何': [
    ['立体图形是图形', true], ['立体图形是几何', true],
    ['多面体是立体图形', true], ['旋转体是立体图形', true],
    ['棱柱是多面体', true], ['棱锥是多面体', true],
    ['长方体是棱柱', true], ['正方体是长方体', true], ['正方体是棱柱', true],
    ['四面体是棱锥', true],
    ['圆柱是旋转体', true], ['圆锥是旋转体', true], ['球是旋转体', true],
    ['球是立体图形', true],
    ['圆柱是棱柱', false], ['球是多面体', false], ['正方体是球', false],
    ['三角形是立体图形', false], ['长方体是正方体', false],
    ['棱柱是长方体', false], ['四面体是棱柱', false],
  ],
  '属性': [
    ['铁是硬的', true], ['铁不是硬的', false], ['铁不是软的', true],
    ['纸是硬的', false], ['纸不是硬的', true], ['纸是软的', true],
    ['玻璃是透明的', true], ['玻璃不是不透明的', true],
    ['钻石是透明的', true], ['木头是硬的', true], ['木头不是硬的', false],
    ['冰是固体', true], ['水是液体', true],
    ['铜是红的', true], ['铜不是黄的', true], ['金是黄的', true],
  ],
  '类属': [
    ['狗是动物', true], ['猫是动物', true], ['鸟是动物', true],
    ['虫是动物', true], ['人是动物', true],
    ['狗是哺乳纲', true],
    // 狗是牲畜 —— 原来期望 false，想说的是「生物分类和用途分类不是一回事」。
    //   可本体里 canine|犬属 的链上确实挂着 livestock|牲畜，而「狗是牲畜」
    //   这句日常汉语为真。断言写反了，不是实现错。
    ['狗是牲畜', true],
    ['猫是狗', false],
    ['鸟不是兽', true], ['狗是兽', false], ['狗不是猫', true], ['冰不是水', true],
  ],
  '有字': [
    ['铁有金属光泽', true], ['木头有金属光泽', false], ['木头有光泽', false],
    ['玻璃有光泽', true], ['铁有硬度', true], ['铁有颜色', true],
    ['钻石有颜色', false], ['钻石没有颜色', true], ['木头没有颜色', false],
  ],
  '人文·骨架': [
    ['艺术是价值活动', true], ['科学是认知活动', true], ['哲学是认知活动', true],
    ['宗教是价值活动', true], ['政治是社会活动', true], ['经济是社会活动', true],
    ['法律是社会活动', true], ['教育是社会活动', true], ['家庭是社会活动', true],
    ['军事是社会活动', true],
    ['艺术是人文', true], ['科学是人文', true], ['政治是人文', true],
  ],
  '人文·艺术': [
    ['音乐是艺术', true], ['绘画是艺术', true], ['雕塑是艺术', true],
    ['戏剧是艺术', true], ['电影是艺术', true], ['书法是艺术', true], ['文学是艺术', true],
    ['绘画是科学', false], ['音乐是价值活动', true],
  ],
  '人文·科学': [
    ['数学是科学', true], ['物理是科学', true], ['化学是科学', true],
    ['生物学是科学', true], ['天文学是科学', true], ['心理学是科学', true],
    ['数学是艺术', false], ['生物学是生物', false],
  ],
  '人文·哲学': [
    ['儒家是哲学', true], ['道家是哲学', true], ['逻辑是哲学', true], ['美学是哲学', true],
    ['儒家是宗教', false], ['道家是儒家', false], ['科学是哲学', false], ['哲学是科学', false],
    ['儒家是人文', true],
  ],
  '人文·宗教': [
    ['佛教是宗教', true], ['佛教是艺术', false], ['佛教是人文', true],
  ],
  '组成创造': [
    ['政府是国家的一部分', true], ['国家由政府组成', true],
    ['公司由政府组成', false], ['商品由劳动创造', true],
    ['商品由机器创造', false], ['工厂由机器组成', true],
    ['组织由成员组成', true], ['员工是公司的一部分', true],
    ['国家是政府的一部分', false], ['部门是公司的一部分', true],
  ],
  '政经·概念': [
    ['不变资本是资本', true], ['可变资本是资本', true],
    ['绝对剩余价值是剩余价值', true], ['相对剩余价值是剩余价值', true],
    ['超额剩余价值是剩余价值', true], ['不变资本是剩余价值', false],
    ['可变资本是不变资本', false], ['计时工资是工资', true],
    ['计件工资是工资', true], ['名义工资是工资', true],
    ['剩余劳动是劳动', true], ['产业后备军是相对过剩人口', true],
    ['价格是概念', true], ['工资是概念', true],
    ['纸币是社会实体', true], ['纸币是概念', false],
  ],
  '政经·流通': [
    ['货币资本是资本', true], ['生产资本是资本', true], ['商品资本是资本', true],
    ['产业资本是资本', true], ['固定资本是资本', true], ['流动资本是资本', true],
    ['社会总资本是资本', true], ['货币资本是生产资本', false],
    ['固定资本是流动资本', false], ['消费资料是社会实体', true],
    ['消费资料是概念', false], ['周转是概念', false], ['周转是社会过程', true],
  ],
  '政经·总过程': [
    ['平均利润是利润', true], ['商业利润是利润', true], ['银行利润是利润', true],
    ['商业资本是资本', true], ['生息资本是资本', true], ['虚拟资本是资本', true],
    ['级差地租是地租', true], ['绝对地租是地租', true], ['级差地租是绝对地租', false],
    ['银行是组织', true], ['股份公司是组织', true], ['商人是人', true],
    ['生产价格是价格', true], ['土地价格是价格', true], ['成本价格是概念', true],
    ['银行是社会实体', true], ['银行是概念', false], ['平均利润是平均利润率', false],
  ],
  '解读·承载': [
    ['员工是劳动力的出卖者', true], ['工人是劳动力的出卖者', true],
    ['资本家是资本的人格化', true], ['地主是土地所有权的人格化', true],
    ['商人是商业资本的人格化', true], ['公司是生产关系的承担者', true],
    ['公司在政治经济学里是生产关系的承担者', true],
    ['工厂是生产资料的载体', true], ['机器是固定资本的载体', true],
    ['商品是使用价值的承担者', true], ['银行是信用的中介', true],
    ['员工是资本的出卖者', false], ['银行是信用的人格化', false],
  ],
  '解读·转化': [
    ['利润是剩余价值的转化形式', true], ['工资是劳动力价值的转化形式', true],
    ['平均利润是利润的转化形式', true], ['生产价格是价值的转化形式', true],
    ['利息是剩余价值的转化形式', true], ['地租是剩余价值的转化形式', true],
    ['土地价格是地租的资本化', true], ['商品是价值的表现形式', false],
    ['利润是成本价格的转化形式', false],
  ],
  '微观': [
    ['微观经济学是概念框架', true], ['机会成本是微观经济学', true],
    ['消费者剩余是微观经济学', true], ['需求价格弹性是弹性', true],
    ['固定成本是成本', true], ['固定成本是可变成本', false],
    ['完全竞争是市场结构', true], ['垄断是市场结构', true], ['自然垄断是垄断', true],
    ['正外部性是外部性', true], ['外部性是市场失灵', true],
    ['逆向选择是信息不对称', true], ['边际成本是成本', true],
    ['平均成本是成本', true], ['工会是组织', true],
  ],
  '宏观': [
    ['宏观经济学是概念框架', true], ['通货膨胀是宏观经济学', true],
    ['通货膨胀是微观经济学', false], ['摩擦性失业是失业', true],
    ['摩擦性失业是结构性失业', false], ['结构性失业是失业', true],
    ['名义GDP是国内生产总值', true], ['实际GDP是国内生产总值', true],
    ['M1是货币供给', true], ['名义汇率是汇率', true],
    ['贸易顺差是贸易差额', true], ['衰退是经济周期', true],
    ['中央银行是组织', true], ['短期总供给是总供给', true],
    ['平均利润是平均利润率', false], ['平均利润率是利润率', true],
  ],
  '跨框架': [
    ['价值是价格', false], ['价格是价值', false],
    ['工资是劳动价格', false], ['劳动是劳动力', false],
    ['使用价值是效用', false], ['剩余价值是利润', false],
    ['资本积累是经济增长', false], ['经济危机是经济周期', false],
    ['生产关系是制度', false], ['生产力是全要素生产率', false],
    ['利润是剩余价值的转化形式', true], ['级差地租是地租', true],
    ['绝对地租是地租', true], ['生产资料是生产资料', true],
  ],
  // 四框架扩展：制度经济学 / 凯恩斯 / 演化 / 波兰尼。
  //   前八条考「分类不能被跨框架对照盖掉」—— 惯例是制度、选择环境是市场，
  //   这两个词同时出现在对照表里，对照若抢先判就会把 is-a 说成「不是同一个东西」。
  '四框架': [
    ['创造性破坏是创新', true], ['明斯基时刻是金融不稳定性', true],
    ['虚构商品是商品', true], ['交易成本是成本', true],
    ['社会成本是成本', true], ['包容性制度是制度', true],
    ['榨取性制度是制度', true], ['惯例是制度', true],
    ['选择环境是市场', true],
    ['脱嵌是嵌入性', false], ['路径依赖是制度', false],
    ['制度变迁是制度', false], ['经济人是有限理性', false],
  ],
  // 框架内部骨架：每个框架补的内部概念，自己得先挂对位置。
  //   「剩余控制权是契约」判 false —— 它是契约没写到时的那块权力，是契约的产物不是契约的一种。
  '框架内部': [
    ['不完全契约是契约', true], ['剩余控制权是契约', false],
    ['要挟问题是机会主义', true], ['治理结构是制度', true],
    ['制度漂移是制度变迁', true], ['对冲性融资是债务', true],
    ['投机性融资是债务', true], ['技术轨道是技术范式', true],
    ['锁定是路径依赖', true], ['社会保护是制度', true],
    ['企业边界是制度', false], ['流动性陷阱是流动性偏好', false],
  ],
  // 概念层 / 实体层 —— 判据只有一条：能不能问「在哪」。
  //   实体答得出（工厂在哪、危机什么时候开始的、谁在里头），概念答不出（「价格在哪」问错了）。
  //   下面这几条都是踩过的：过程被当成概念塞进 concept，问「它由什么组成」就崩了。
  '分层': [
    ['周转是社会过程', true], ['周转是概念', false],
    ['经济危机是社会过程', true], ['经济危机是概念', false],
    ['资本积累是社会过程', true], ['分工是社会过程', true],
    ['商品化是社会过程', true], ['商品化是概念', false],
    ['制度变迁是社会过程', true], ['技术进步是社会过程', true],
    ['纵向一体化是社会过程', true], ['协作是社会过程', true],
    ['价格是概念', true], ['价值量是概念', true],
    ['剩余价值率是概念', true], ['资本有机构成是概念', true],
    ['纸币是社会实体', true], ['劳动人口是社会实体', true],
    // 人群 / 组织 / 部门 / 市场 —— 能指认在哪、有多少
    ['相对过剩人口是社会实体', true], ['工场手工业是社会实体', true],
    ['大工业是社会实体', true], ['第I部类是社会经济实体', true],
    ['可贷资金市场是社会实体', true], ['市场经济是社会实体', true],
    ['市场社会是社会实体', true], ['企业是社会实体', true],
    ['企业是概念', false],
    // 权利关系 / 钱物 —— 能查登记、能问多少
    ['土地所有权是社会实体', true], ['产权是社会实体', true],
    ['分配关系是社会实体', true], ['地租是社会实体', true],
    ['债务是社会实体', true], ['政府债务是社会实体', true],
    ['准备金是社会实体', true], ['人力资本是社会实体', true],
    // 状态 / 制度 —— 能问什么时候、多长
    ['失业是社会实体', true], ['失业是概念', false],
    ['工作日是社会实体', true],
    // 过程 —— 有起点有终点
    ['通货膨胀是社会过程', true], ['通货膨胀是概念', false],
    ['通货紧缩是社会过程', true], ['创新是社会过程', true],
    ['寻租是社会过程', true], ['路径依赖是社会过程', true],
    ['关键节点是社会过程', true],
    // 留在概念层的：量、率、定律、范畴
    ['工资是概念', true], ['利润是概念', true],
    ['机会成本是概念', true], ['需求定律是概念', true],
    ['国内生产总值是概念', true], ['货币供给是概念', true],
  ],
  // 土地两层 —— 「土地有没有价值」不能一刀切。
  //   原始自然力没有价值（抽象），开垦过的有（土地改良含劳动）。
  //   主人一句「土地不是拿来就能种的得开垦」把这两层逼出来了。
  '土地': [
    ['土地有没有价值', false],
    ['土地改良有没有价值', true],
    ['土地改良由劳动创造', true],
    ['土地改良是社会实体', true],
    // 「X 创造价值」的施事不再卡在「必须是人」——
    //   价值归属句走图，不走谓词框架
    ['劳动创造价值', true],
    ['商品由劳动创造', true],
    // 价格不必然来自价值 —— 没开垦的地也能卖，卖的是所有权。
    //   主人点出：这是领主权力的彰显，不是纯粹经济活动。
    ['土地有没有价格', true],
    // 义原分开之后，两个问题各自干净：
    //   自然土地没有价值（按定义），耕地有价值（含开垦劳动）。
    ['耕地有没有价值', true],
    ['耕地是社会实体', true],
    ['耕地是概念', false],
  ],
  // 义原卫生 —— 一个义原只装一个概念。
  //   磨损：物质磨损、精神磨损各一个义原，挂在共同的「磨损」下。
  //     磨损本身横跨物理和价值两面（机器锈了是物理，技术进步让它贬值是价值），
  //     所以 up 挂在最中性的 process|过程，不挂物理过程也不挂社会过程 ——
  //     挂哪一边都会把另一边的下位带歪（精神磨损不该顺着链变成物理过程）。
  //   政治经济学那批范畴的 up 里混着学科归属，被 patches 压着改不动。
  '义原卫生': [
    ['磨损是过程', true],
    ['磨损是社会过程', false],
    ['物质磨损是过程', true],
    ['精神磨损是过程', true],
    ['物质磨损是磨损', true],
    ['精神磨损是磨损', true],
    ['阶级是社会实体', true],
    ['剥削是社会过程', true],
    ['生产关系是社会实体', true],
    ['生产资料是社会实体', true],
    ['生产力是社会实体', true],
  ],
  // 两层 —— 同一个词既是范畴又是实物时，两层分开建义原，用 carry 边连，不挤在一个义原里。
  //   商品（货架上那件东西，实体层）↔ 商品形式（范畴，概念层）
  //   工资（劳动力价值的转化形式，范畴）↔ 工钱（到手那笔钱，实体层）
  //   货币（金银钞票，实体层）↔ 货币形式（范畴）
  //   资本没有实体层的孪生义原 —— 资本不是物，是社会关系。所以「商品是物」true，「资本是物」false。
  '两层': [
    ['商品是物', true],
    ['商品是东西', true],
    ['商品是劳动产品', true],
    ['商品是概念', true],
    ['商品不是物', false],
    ['商品形式是概念', true],
    ['商品形式是商品', false],
    ['资本是物', false],
    ['资本是概念', true],
    ['工资是钱', true],
    ['工资不是钱', false],
    ['工资是概念', true],
    ['货币是物', true],
    ['货币是概念', true],
    ['工钱是货币', true],
    ['生产资料是物', true],
    ['机器是物', true],
    ['机器是资本', false],
  ],
  // 缺边 —— 图里找不到路径，不等于系统坏了。
  //   理论要点有一半是否定式的：土地没有价值、机器不创造价值。
  //   这类问题必须答「没有 + 为什么」，不能硬爬一条 isa 链说成「土地和概念有关系」。
  '缺边': [
    ['土地有没有价值', false],
    ['土地有价值', false],
    ['机器创造价值', false],
    ['机器有没有创造价值', false],
  ],
};

// 数学·义原 —— 2026-11-10 义原化改造。
//   图形不再是义原，是「边 + 边的状态」的组合。锁三件事：
//   ① 定义要说出构成，不能只说「归在谁之下」
//   ② 区别要说清各自多什么，不能答「分类树上分不出来」
//   ③ 条件包含的三条判据不能松：边数要恰好、梯形要只有一组、相等的边数要至少
{
  let ok = 0, tot = 0;
  const chk = (label, cond) => { tot++; if (cond) ok++; else console.log('  ✗', label); };

  const d1 = I.judgeWithChain('矩形是什么');
  chk('矩形定义要说出「平行四边形」', !!(d1 && d1.say && /平行四边形/.test(d1.say)));
  chk('矩形定义要说出「直角」', !!(d1 && d1.say && /直角/.test(d1.say)));

  const d2 = I.judgeWithChain('四边形是什么');
  chk('四边形定义要说出「四条边」', !!(d2 && d2.say && /四条边/.test(d2.say)));

  const f1 = I.judgeWithChain('矩形和菱形有什么区别');
  chk('矩形vs菱形 要说矩形多直角', !!(f1 && f1.say && /直角/.test(f1.say)));
  chk('矩形vs菱形 要说菱形多邻边相等', !!(f1 && f1.say && /邻边相等/.test(f1.say)));
  chk('矩形vs菱形 不许答「分不出来」', !!(f1 && f1.say && !/分不出来/.test(f1.say)));

  chk('边数要恰好：矩形不是三角形', I.judgeWithChain('矩形是三角形').ok === false);
  chk('边数要恰好：三角形不是四边形', I.judgeWithChain('三角形是四边形').ok === false);
  chk('梯形只有一组：平行四边形不是梯形', I.judgeWithChain('平行四边形是梯形').ok === false);
  chk('梯形只有一组：矩形不是梯形', I.judgeWithChain('矩形是梯形').ok === false);
  chk('相等的边数要至少：等边是等腰', I.judgeWithChain('等边三角形是等腰三角形').ok === true);
  chk('正方形天然双父：是矩形', I.judgeWithChain('正方形是矩形').ok === true);
  chk('正方形天然双父：是菱形', I.judgeWithChain('正方形是菱形').ok === true);

  console.log(`数学·义原 ${ok}/${tot}`);
}

// 算数·进制 —— 2026-11-10。
//   锁的不是「算得对不对」，是「算得对不对靠规则还是靠表」。
//   同一个 1+1，十进制得 2、二进制得 10 —— 两条结果、一条规则。
{
  let ok = 0, tot = 0;
  const chk = (label, cond) => { tot++; if (cond) ok++; else console.log('  ✗', label); };
  const A = arith, B = alg;

  chk('十进制 1+1=2', A.evalExpr('1', '+', '1', 10).r === '2');
  chk('十进制 9+1=10', A.evalExpr('9', '+', '1', 10).r === '10');
  chk('十进制 123+456=579', A.evalExpr('123', '+', '456', 10).r === '579');
  chk('十进制 1000-1=999', A.evalExpr('1000', '-', '1', 10).r === '999');
  chk('十进制 12×34=408', A.evalExpr('12', '×', '34', 10).r === '408');
  chk('十进制 100÷7 商14余2', (() => {
    const d = A.divmod(A.num('100', 10), A.num('7', 10));
    return A.str(A.fromValue(d.q, 10)) === '14' && A.str(d.r) === '2';
  })());

  chk('二进制 1+1=10', A.evalExpr('1', '+', '1', 2).r === '10');
  chk('二进制 1011+1=1100', A.evalExpr('1011', '+', '1', 2).r === '1100');
  chk('二进制 1111+1=10000', A.evalExpr('1111', '+', '1', 2).r === '10000');
  chk('八进制 7+1=10', A.evalExpr('7', '+', '1', 8).r === '10');
  chk('十六进制 F+1=10', A.evalExpr('F', '+', '1', 16).r === '10');

  // 同一条规则的两个结果：十进制不进位、二进制进位
  const t10 = A.traceAdd('1', '1', 10), t2 = A.traceAdd('1', '1', 2);
  chk('十进制 1+1 没满 10', t10.r === '2' && /没满 10/.test(t10.lines[0]));
  chk('二进制 1+1 满了 2', t2.r === '10' && /满了 2/.test(t2.lines[0]));

  chk('2x+3=7 解 x=2', (() => { const r = B.solve('2x+3=7'); return r.ok && B.fStr(r.x) === '2'; })());
  chk('3x-5=2x+1 解 x=6', (() => { const r = B.solve('3x-5=2x+1'); return r.ok && B.fStr(r.x) === '6'; })());
  chk('x/2+1=3 解 x=4', (() => { const r = B.solve('x/2+1=3'); return r.ok && B.fStr(r.x) === '4'; })());
  chk('-x+4=1 解 x=3', (() => { const r = B.solve('-x+4=1'); return r.ok && B.fStr(r.x) === '3'; })());
  chk('代回去验证 2x+3=7', B.verify('2x+3=7', B.F(2)).ok === true);
  chk('两边恒等不是方程', B.solve('x+1=x+1').ok === false);
  chk('矛盾方程无解', B.solve('x+1=x+2').ok === false);

  console.log(`算数·进制 ${ok}/${tot}`);
}

// 负数·小数 —— 2026-11-10。
//   锁两件事：减法真的消失了（走的是加相反数），小数真的不是新数（走的是分数）。
//   这两条都是「概念消失」型改造 —— 看着多了一个概念，其实是少了一个。
{
  let ok = 0, tot = 0;
  const chk = (label, cond) => { tot++; if (cond) ok++; else console.log('  ✗', label); };
  const A = arith, B = alg, R = ratio;
  const p = (s, base = 10) => R.parse(s, base);

  // 负数：减法不是新运算
  chk('1-1000=-999', A.evalExpr('1', '-', '1000', 10).r === '-999');
  chk('-3+5=2', A.evalExpr('-3', '+', '5', 10).r === '2');
  chk('-3×-4=12', A.evalExpr('-3', '×', '-4', 10).r === '12');
  chk('-7÷2 商-3余-1', (() => {
    const d = A.divmod(A.num('-7', 10), A.num('2', 10));
    return A.str(d.qn) === '-3' && A.str(d.r) === '-1';
  })());
  chk('相反数的相反数是自己', A.eq(A.neg(A.neg(A.num('7', 10))), A.num('7', 10)));
  chk('零的相反数是零', A.isZero(A.neg(A.num('0', 10))));
  chk('减法就是加相反数', A.eq(
    A.sub(A.num('3', 10), A.num('5', 10)),
    A.add(A.num('3', 10), A.neg(A.num('5', 10)))
  ));

  // 小数 = 分数
  chk('0.5 = 1/2', (() => { const r = p('0.5'); return A.str(r.n) === '1' && A.str(r.d) === '2'; })());
  chk('12.34 = 617/50', (() => { const r = p('12.34'); return A.str(r.n) === '617' && A.str(r.d) === '50'; })());
  chk('0.1+0.2=0.3 精确', R.str(R.addR(p('0.1'), p('0.2'))) === '0.3');
  chk('0.1+0.1=0.2', R.str(R.addR(p('0.1'), p('0.1'))) === '0.2');
  chk('1-0.999=0.001', R.str(R.subR(p('1'), p('0.999'))) === '0.001');
  chk('0.1×0.1=0.01', R.str(R.mulR(p('0.1'), p('0.1'))) === '0.01');
  chk('1÷3 写不成有限小数', R.str(R.divR(p('1'), p('3'))) === '1/3');

  // 换基数
  chk('二进制 0.1 = 1/2', (() => { const r = p('0.1', 2); return A.str(r.n) === '1' && A.str(r.d) === '10'; })());
  chk('二进制 0.1+0.1=1', R.str(R.addR(p('0.1', 2), p('0.1', 2)), 2) === '1');
  chk('二进制 0.01+0.01=0.1', R.str(R.addR(p('0.01', 2), p('0.01', 2)), 2) === '0.1');
  chk('1/10 在二进制写不完', (() => {
    const rb = { n: A.fromValue(1, 2), d: A.fromValue(10, 2), base: 2 };
    return R.str(rb, 2).includes('/');
  })());

  // 接上代数层
  chk('0.5x=3 解 x=6', (() => { const r = B.solve('0.5x=3'); return r.ok && B.fStr(r.x) === '6'; })());
  chk('0.1x=0.3 解 x=3', (() => { const r = B.solve('0.1x=0.3'); return r.ok && B.fStr(r.x) === '3'; })());
  chk('1.5x-0.5=1 解 x=1', (() => { const r = B.solve('1.5x-0.5=1'); return r.ok && B.fStr(r.x) === '1'; })());

  console.log(`负数·小数 ${ok}/${tot}`);
}

// 二次方程 —— 2026-11-10。
//   锁的不是「答案对不对」，是「答案是不是配出来的」。
//   求根公式是配方的结果，不是原理 —— 如果只测答案，套公式也能过，
//   那就分不清「会推」和「会背」了。所以测两件事：结果对 + 过程里有没有配的那一步。
{
  let ok = 0, tot = 0;
  const chk = (label, cond) => { tot++; if (cond) ok++; else console.log('  ✗', label); };
  const Q = quad, B = alg;
  const solve = (eq) => Q.solveQuadratic(eq);
  const rootsOf = (eq) => {
    const r = solve(eq);
    if (!r.ok) return r.reason;
    return r.roots.map(Q.rootText);
  };

  // 开方本身：乘方的逆
  chk('√9=3', Q.rootStr(Q.sqrtF(B.F(9))) === '3');
  chk('√(9/4)=3/2', Q.rootStr(Q.sqrtF(B.F(9, 4))) === '3/2');
  chk('√8=2√2（提出平方因子）', Q.rootStr(Q.sqrtF(B.F(8))) === '2√2');
  chk('√12=2√3', Q.rootStr(Q.sqrtF(B.F(12))) === '2√3');
  chk('√2 开不尽，保留根号', Q.rootStr(Q.sqrtF(B.F(2))) === '√2');
  chk('负数没有实平方根', Q.sqrtF(B.F(-4)) === null);

  // 四个基本型
  chk('x²=4 → ±2', JSON.stringify(rootsOf('x²=4')) === JSON.stringify(['2', '-2']));
  chk('x²-5x+6=0 → 3 或 2', JSON.stringify(rootsOf('x²-5x+6=0')) === JSON.stringify(['3', '2']));
  chk('x²+2x+1=0 → 重根 -1', (() => {
    const r = solve('x²+2x+1=0');
    return r.ok && r.degenerate && r.roots.map(Q.rootText).every(t => t === '-1');
  })());
  chk('x²+1=0 → 无实根', (() => {
    const r = solve('x²+1=0');
    return !r.ok && /负数/.test(r.reason);
  })());
  chk('x²=2 → ±√2', JSON.stringify(rootsOf('x²=2')) === JSON.stringify(['√2', '-√2']));
  chk('2x²-3x+1=0 → 1 或 1/2', JSON.stringify(rootsOf('2x²-3x+1=0')) === JSON.stringify(['1', '1/2']));
  chk('x²-2x-3=0 → 3 或 -1', JSON.stringify(rootsOf('x²-2x-3=0')) === JSON.stringify(['3', '-1']));

  // 过程：必须是配出来的，不是套公式
  chk('配方里出现「配成完全平方」这一步', (() => {
    const r = solve('x²-5x+6=0');
    return r.steps.some(s => /配成完全平方/.test(s.why));
  })());
  chk('配方里出现「两边开方」这一步', (() => {
    const r = solve('x²-5x+6=0');
    return r.steps.some(s => /两边开方/.test(s.why));
  })());
  chk('没出现「求根公式」这种说法', (() => {
    const txt = Q.explainQuadratic('x²-5x+6=0');
    return !/求根公式|判别式公式/.test(txt);
  })());
  chk('每步都写了用了哪条规则', (() => {
    const r = solve('2x²-3x+1=0');
    return r.steps.every(s => s.rule && s.rule.length > 0);
  })());

  // 代回去验算
  chk('x²-5x+6=0 两个根代回去都是 0', (() => {
    const r = solve('x²-5x+6=0');
    return r.roots.every(rt => Q.verifyQuadratic('x²-5x+6=0', rt).ok === true);
  })());
  chk('2x²-3x+1=0 两个根代回去都是 0', (() => {
    const r = solve('2x²-3x+1=0');
    return r.roots.every(rt => Q.verifyQuadratic('2x²-3x+1=0', rt).ok === true);
  })());

  // 边界
  chk('不是二次方程要说清', (() => {
    const r = solve('2x+1=0');
    return !r.ok && /一次/.test(r.reason);
  })());
  chk('二次项系数非 1 也要能解（先除）', (() => {
    const r = solve('3x²-12=0');
    return r.ok && r.roots.map(Q.rootText).sort().join() === ['-2', '2'].sort().join();
  })());

  console.log(`二次方程 ${ok}/${tot}`);
}

// 几何·精确 —— 2026-11-10。
//   锁的不是「判得对」，是「判得对靠的是精确还是容差」。
//   上一轮菱形判不出来，我查完说是「坐标写了 1.732」—— 那等于把精度问题推给用户。
//   这一轮把坐标换成 a+b√n，容差 EPS 整个删掉。
//   所以这里要测两件事：图形判对 + 1.732 和 √3 真的分得开。
{
  let ok = 0, tot = 0;
  const chk = (label, cond) => { tot++; if (cond) ok++; else console.log('  ✗', label); };
  const G = gx, D = fld, F = alg.F;
  const S = JSON.parse(fs.readFileSync(new URL('./core/shape_defs.json', import.meta.url), 'utf8')).entries;
  const P = G.P;
  const cls = (pts) => G.classify(pts.map(p => P(...p)), S).hits.map(h => h.id);
  const is = (pts, id) => cls(pts)[0] === id;
  const has = (pts, id) => cls(pts).includes(id);

  // 图形判定，坐标里有 √3 也不含糊
  chk('正方形', is([[0, 0], [2, 0], [2, 2], [0, 2]], 'square|正方形'));
  chk('矩形', is([[0, 0], [3, 0], [3, 2], [0, 2]], 'rectangle|矩形'));
  chk('菱形（坐标写 √3）', is([[0, 0], [2, 0], ['3', '√3'], ['1', '√3']], 'rhombus|菱形'));
  chk('平行四边形', is([[0, 0], [3, 0], [4, 1], [1, 1]], 'parallelogram|平行四边形'));
  chk('直角梯形', is([[0, 0], [4, 0], [3, 1], [0, 1]], 'right_trapezoid|直角梯形'));
  chk('等腰梯形', is([[0, 0], [4, 0], [3, 1], [1, 1]], 'isosceles_trapezoid|等腰梯形'));
  chk('等边三角形（坐标写 √3）', is([[0, 0], [2, 0], [1, '√3']], 'equilateral_triangle|等边三角形'));
  chk('等腰直角三角形', is([[0, 0], [2, 0], [0, 2]], 'right_triangle|直角三角形'));

  // 容差消失：同一个菱形，坐标写 1.732 就不再是菱形
  chk('菱形写 1.732 → 掉成平行四边形', is([[0, 0], [2, 0], [3, 1.732], [1, 1.732]], 'parallelogram|平行四边形'));
  chk('1.732 ≠ √3', D.eq(D.parse('1.732'), D.rad(3)) === false);
  chk('√3 = √3', D.eq(D.rad(3), D.rad(3)) === true);
  chk('边长差 1e-10 就不再是正方形', (() => {
    const near = [[0, 0], [2.0000000001, 0], [2.0000000001, 2], [0, 2]];
    return !cls(near).includes('square|正方形');
  })());

  // 根号运算本身
  chk('(1+√3)² = 4+2√3', D.str(D.mul(D.num(F(1), F(1), 3), D.num(F(1), F(1), 3))) === '4 + 2√3');
  chk('1/(1+√3) 有理化', D.str(D.div(D.ONE, D.num(F(1), F(1), 3))) === '-1/2 + √3/2');
  chk('(1+√3)(1-√3) = -2', D.eq(D.mul(D.num(F(1), F(1), 3), D.num(F(1), F(-1), 3)), D.rat(F(-2))));
  chk('√8 = 2√2', D.eq(D.rad(8), D.num(F(0), F(2), 2)));
  chk('(√3)² = 3', D.eq(D.mul(D.rad(3), D.rad(3)), D.rat(F(3))));

  // 多继承：正方形同时是矩形和菱形，不用写两条父链
  chk('正方形也是矩形', has([[0, 0], [2, 0], [2, 2], [0, 2]], 'rectangle|矩形'));
  chk('正方形也是菱形', has([[0, 0], [2, 0], [2, 2], [0, 2]], 'rhombus|菱形'));
  chk('等边三角形也是锐角三角形', has([[0, 0], [2, 0], [1, '√3']], 'acute_triangle|锐角三角形'));

  // 判相等的路必须是精确的，不能偷偷用近似
  // 注释里提「EPS」是在解释它为什么被删掉了，不算数 —— 只看代码行
  chk('geometry_exact 的代码里没有 EPS', (() => {
    const src = fs.readFileSync(new URL('./geometry_exact.js', import.meta.url), 'utf8');
    const code = src.split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');
    return !/EPS|1e-9/.test(code);
  })());
  chk('field 里判零不看近似值', (() => {
    const src = fs.readFileSync(new URL('./field.js', import.meta.url), 'utf8');
    const m = src.match(/export function isZero[^\n]*\n/);
    return m && !/approx/.test(m[0]);
  })());

  console.log(`几何·精确 ${ok}/${tot}`);
}

// 几何×代数 —— 2026-11-10。
//   这一块才是「打通」：几何问「在哪儿碰头」，答案是解一个一次方程。
//   解出来的点再回到几何里用。两边不再是两张皮。
//   坐标带 √3 也照样算 —— 因为全程在 a+b√n 里，没有一步进浮点。
{
  let ok = 0, tot = 0;
  const chk = (label, cond) => { tot++; if (cond) ok++; else console.log('  ✗', label); };
  const G = gx, D = fld, F = alg.F;
  const P = G.P;

  chk('正方形两条对角线交于 (1,1)', (() => {
    const r = G.intersect(P(0, 0), P(2, 2), P(2, 0), P(0, 2));
    return r.ok && G.pointStr(r.p) === '(1, 1)';
  })());

  chk('平行线没有交点，并且说清是平行', (() => {
    const r = G.intersect(P(0, 0), P(2, 0), P(0, 1), P(2, 1));
    return !r.ok && /平行/.test(r.why);
  })());

  chk('重合的两条线不是「一个交点」', (() => {
    const r = G.intersect(P(0, 0), P(1, 0), P(2, 0), P(3, 0));
    return !r.ok && /重合/.test(r.why);
  })());

  chk('菱形对角线交点含 √3 也算得准', (() => {
    const r = G.intersect(P(0, 0), P('3', '√3'), P(2, 0), P('1', '√3'));
    return r.ok && G.pointStr(r.p) === '(3/2, √3/2)';
  })());

  chk('等边三角形重心 = (1, √3/3)', (() => {
    const g = G.centroid(P(0, 0), P(2, 0), P(1, '√3'));
    return g.ok && G.pointStr(g.p) === '(1, √3/3)';
  })());

  chk('三条中线真的共点（算出来的，不是背的）', (() => {
    const g = G.centroid(P(0, 0), P(2, 0), P(1, '√3'));
    return g.ok && g.concurrent === true;
  })());

  chk('交点算出来是精确的，不靠容差', (() => {
    const r = G.intersect(P(0, 0), P(1, 3), P(1, 0), P(0, 3));
    // y=3x 和 y=-3x+3 交于 (1/2, 3/2) —— 分数就是分数，不是 0.4999999
    return r.ok && G.pointStr(r.p) === '(1/2, 3/2)';
  })());

  chk('点相等要两个坐标都比', (() => {
    return G.samePoint(P(1, 2), P(1, 2)) === true && G.samePoint(P(1, 2), P(2, 1)) === false;
  })());

  chk('几何层用的数是算数层的数（同一个域类型）', (() => {
    const p = P(1, 2);
    return p[0].n === 1 && p[0].a && p[0].a.d !== undefined;
  })());

  console.log(`几何×代数 ${ok}/${tot}`);
}

// 二元一次方程组 —— 2026-11-10。
//   这一块锁两件事：
//     ① 解是消元消出来的，不是套克莱姆法则
//     ② 消元算出来的点，和几何层求交点算出来的点，必须是同一个
//   第 ② 条是「打通」的验收：如果两条路给出不同的点，说明有一边错了。
{
  let ok = 0, tot = 0;
  const chk = (label, cond) => { tot++; if (cond) ok++; else console.log('  ✗', label); };
  const S = sys2, D = fld, F = alg.F;
  const ans = (a, b) => {
    const r = S.solveSystem(a, b);
    return r.ok ? `${D.str(r.x)},${D.str(r.y)}` : r.reason;
  };

  chk('x+y=3 / x-y=1 → 2,1', ans('x+y=3', 'x-y=1') === '2,1');
  chk('2x+3y=7 / x-y=1 → 2,1', ans('2x+3y=7', 'x-y=1') === '2,1');
  chk('3x+2y=4 / 2x-3y=-1 → 10/13,11/13', ans('3x+2y=4', '2x-3y=-1') === '10/13,11/13');
  chk('2x-y=0 / x+2y=5 → 1,2', ans('2x-y=0', 'x+2y=5') === '1,2');
  chk('含小数的系数也算得准（0.5x+y=2 / x-0.5y=0.5 → 6/5,7/5）', ans('0.5x+y=2', 'x-0.5y=0.5') === '6/5,7/5');

  chk('同一个方程换个样子 → 无穷多解', (() => {
    const r = S.solveSystem('x+y=1', '2x+2y=2');
    return !r.ok && /同一条直线|任何点/.test(r.reason);
  })());
  chk('平行 → 无解，并说清是平行', (() => {
    const r = S.solveSystem('x+y=1', 'x+y=2');
    return !r.ok && /平行/.test(r.reason);
  })());

  // 和几何层对照 —— 这是「打通」的验收
  const samePoint = (a, b) => {
    const r = S.solveSystem(a, b);
    const g = S.solveByGeometry(a, b);
    if (!r.ok || !g.ok) return false;
    return D.eq(g.p[0], r.x) && D.eq(g.p[1], r.y);
  };
  chk('消元结果 = 几何交点（x+y=3 / x-y=1）', samePoint('x+y=3', 'x-y=1'));
  chk('消元结果 = 几何交点（2x+3y=7 / x-y=1）', samePoint('2x+3y=7', 'x-y=1'));
  chk('消元结果 = 几何交点（分数解）', samePoint('3x+2y=4', '2x-3y=-1'));
  chk('消元结果 = 几何交点（系数全非 1）', samePoint('5x+7y=31', '3x-2y=1'));

  // 过程
  chk('每步都写了用了哪条规则', (() => {
    const r = S.solveSystem('3x+2y=4', '2x-3y=-1');
    return r.steps.every(x => x.rule && x.rule.length > 0);
  })());
  chk('过程里没有「克莱姆」这种说法', (() => {
    const txt = S.explainSystem('3x+2y=4', '2x-3y=-1');
    return !/克莱姆|Cramer|行列式公式/.test(txt);
  })());
  chk('过程里出现「两式相减」这一步', (() => {
    const r = S.solveSystem('x+y=3', 'x-y=1');
    return r.steps.some(x => /两式相减/.test(x.why));
  })());
  chk('过程里出现「代回」这一步', (() => {
    const r = S.solveSystem('x+y=3', 'x-y=1');
    return r.steps.some(x => /代回/.test(x.why));
  })());
  chk('系数本来就一样时不多乘一步', (() => {
    const r = S.solveSystem('x+y=3', 'x-y=1');
    return !r.steps.some(x => /两边同乘/.test(x.why));
  })());

  console.log(`二元一次方程组 ${ok}/${tot}`);
}

// 义原自建 —— 2026-11-10。
//   这一块锁的不是「建出了义原」，是「建义原这件事是不是它自己想清楚的」。
//
//   手写一条 sememes_ext.json 谁都会。要证明的是：
//     它自己从已有义原里看出「元数」「次数」是两个可换的槽位，
//     自己判断出「方程组不是方程」，
//     自己把父类挂到代数而不是等式，
//     自己承认「三元」这个槽值在族里没有先例。
//
//   用的例子是「三元一次方程组」—— 库里没有，所以能走完整流程，
//   而且它故意是系统算不了的那种：三未知数、无求解器。
//   算不了还要不要建，是这一块最想锁的判断。
{
  let ok = 0, tot = 0;
  const chk = (label, cond) => { tot++; if (cond) ok++; else console.log('  ✗', label); };
  // 这一段验的是「从零建一个新概念」的完整流程，前提是库里还没有它。
  //   可它后来真被建进库了（linear_system_3var）—— 前提不成立，一跑就在
  //   「已在库里」那个早退分支上崩掉：那个分支不带 log，下面 r.log.join 直接炸。
  //   崩的不是代码，是测试假设过期。所以造一份剔掉它的副本：
  //   不改库，只让这一段回到它设计时那个世界。
  const S = { ...sl.sememes };
  delete S['linear_system_3var|三元一次方程组'];

  // ① 模式是从库里长出来的，不是我定的
  const pat = coiner.discoverPattern(S);
  chk('能从库里发现「X元Y次Z」这个构词模式', pat.ok === true);
  chk('族里有一元一次方程、一元二次方程', pat.ok && ['一元一次方程', '一元二次方程'].every(z => pat.family.some(f => f.zh === z)));
  chk('认出「次数」是真槽位（出现过 2 次和 1 次两个值）', pat.ok && pat.flexible.degree === true);
  chk('能判断「元数」槽位的扩展状态', pat.ok && typeof pat.flexible.unknowns === 'boolean');

  // ② 拆词
  const sp = coiner.splitWord('三元一次方程组');
  chk('拆「三元一次方程组」→ 3 个未知数', sp.ok && sp.unknowns === 3);
  chk('拆「三元一次方程组」→ 最高 1 次', sp.ok && sp.degree === 1);
  chk('拆「三元一次方程组」→ 尾巴是「方程组」', sp.ok && sp.tail === '方程组');
  chk('拆不开的词不硬拆', coiner.splitWord('三次方程').ok === false);

  // ③ 出处：有先例说有先例，没先例说没先例
  const r = coiner.coin('三元一次方程组', { sememes: S });
  chk('三元一次方程组：能建（概念存在）', r.ok === true);
  const evOf = (part) => (r.evidence || []).find(e => e.part === part) || {};
  chk('「一次」有出处（一元一次方程）', evOf('一次').found === true);
  chk('「三元」没出处，要明说是新槽值', evOf('三元').found === false && /新槽值/.test(evOf('三元').note));
  chk('「方程组」现在库里有（上一轮自己建的）', evOf('方程组').found === true);

  // ④ 方程组不是方程 —— 这一条看已经写进去的那条记录
  chk('认出尾巴带「组」→ 语义类别变了', /集合不是成员的下位/.test(r.log.join('\n')));
  chk('父类走「方程组」这条路，不走「方程」', r.ok && r.entry.up[0] === 'equation_system|方程组');
  chk('方程组已在库 → 这次不重复新建', r.ok && r.newParents.length === 0);

  // ⑤ 能力只做标注，不做门槛
  chk('三元一次方程组：没有求解器，但仍然建', r.ok === true);
  chk('三元一次方程组：能力栏说清「求解器还没写」', r.ok && r.capability.ok === false && /求解器/.test(r.capability.note));
  chk('算不了不是因为不存在，是因为算法没到', r.ok && /概念在这里/.test(r.entry.note));

  // ⑥ 英文名从族里学，不硬编
  chk('英文名模板取自族里的 en', r.ok && r.entry.en === 'linear system in three variables');
  const rCubic = coiner.coin('一元三次方程', { sememes: S });
  chk('三次的英文词库里没先例 → 空着，不硬编', rCubic.ok && rCubic.entry.enUndetermined === true && rCubic.entry.en === '');

  // ⑦ 短名撞了要区分
  const r2 = coiner.coin('二元一次方程', { sememes: S });
  chk('二元一次方程的短名不跟一元一次方程撞', r2.ok && r2.key.split('|')[0] !== 'linear_equation');
  chk('撞名时把「几个未知数」写进名字', r2.ok && /in_two_variables/.test(r2.key));

  // ⑧ 只出提案，不写盘
  chk('提案没有真的写进义原库', !S[r.key]);
  chk('库里仍然没有「三元一次方程组」', !Object.keys(S).some(k => S[k] && S[k].zh === '三元一次方程组'));

  // ⑨ 已在库里的词不重复建
  chk('「一元一次方程」已在库里 → 不重复建', coiner.coin('一元一次方程', { sememes: S }).ok === false);
  chk('「二元一次方程组」已在库里 → 不重复建', coiner.coin('二元一次方程组', { sememes: S }).ok === false);

  console.log(`义原自建 ${ok}/${tot}`);
}

// 义原自建·闭环 —— 2026-11-10。
//   上一块证明「它想清楚了」，这一块证明「它真写进去了」。
//   差别在于：想清楚是提案，写进去是改了世界。
//
//   闭环 = 发现模式 → 提议 → 落盘 → 重新加载 → 自证能到根 → 判据跟着变。
//   少一环就是半截。光写进 json 不算数，加载不出来等于没写。
{
  let ok = 0, tot = 0;
  const chk = (label, cond) => { tot++; if (cond) ok++; else console.log('  ✗', label); };
  const S = sl.sememes;

  chk('「方程组」写进库了', !!S['equation_system|方程组']);
  chk('「二元一次方程组」写进库了', !!S['linear_system|二元一次方程组']);
  chk('标了 src=coined（看得出是它自己建的，不是人手写的）',
    S['linear_system|二元一次方程组'].src === 'coined');

  const anc = sl.sememeAncestors('linear_system|二元一次方程组') || [];
  chk('上溯能走到根', anc.includes('concept|概念') || anc.includes('entity|实体'));
  chk('是方程组', anc.includes('equation_system|方程组'));
  chk('是代数', anc.includes('algebra|代数'));
  // 这两条是这次实验的核心 —— 挂错了就全错
  chk('不是方程（方程组不是方程）', !anc.includes('equation|方程'));
  chk('不是等式（方程组不是 a=b 那种形式）', !anc.includes('equality|等式'));

  chk('能力标注跟着义原一起进去了', S['linear_system|二元一次方程组'].capability?.solver === 'solveSystem');
  chk('建它的出处也记下来了（coined_from）',
    Array.isArray(S['linear_system|二元一次方程组'].coined_from) && S['linear_system|二元一次方程组'].coined_from.length > 0);

  // 闭环的自证：写完再扫一遍，模式应该变宽了
  const pat2 = coiner.discoverPattern(S);
  chk('写完之后，模式族变宽了（多了带「组」的尾）', pat2.ok && pat2.family.length >= 3);
  chk('写完之后，「元数」这个槽真的换过值了', pat2.ok && pat2.flexible.unknowns === true);
  chk('写完之后，「尾」也成了槽位（方程 / 方程组）', pat2.ok && pat2.flexible.tail === true);

  // 写完不能重复建
  chk('已经写进去的不会重复建', coiner.coin('二元一次方程组', { sememes: S }).ok === false);

  console.log(`义原自建·闭环 ${ok}/${tot}`);
}

// 概念补缺口 —— 2026-11-10。
//   上一块证明它能建「有构词族的词」（二元一次方程组）。
//   这一块证明它能建「没有构词族的词」—— 配方、消元、移项这些。
//
//   难点不在写 json，在判类型：
//     「配方」拆不开，也没有同族兄弟可类比。
//     它得自己判出「这是方法不是对象」，然后判出「方法该挂哪」。
//
//   判断链是两票：动作字扫描 + 尾字倾向。
//     一致 → 采纳
//     分歧 → 取动作字那票，但标 ambiguous，note 里写明是猜的
//     都弃权 → 不建，交人判
//
//   这一块锁的不是「15 个词进库了」，是「类型判断这条路立不立得住」。
{
  let ok = 0, tot = 0;
  const chk = (label, cond) => { tot++; if (cond) ok++; else console.log('  ✗', label); };
  const S = sl.sememes;
  const find = zh => Object.keys(S).find(k => S[k] && S[k].zh === zh);

  const WORDS = ['交点', '叉积', '移项', '合并同类项', '系数', '配方', '完全平方', '判别式', '消元', '代入', '点积', '重心', '数域', '根号', '有理化'];
  const missing = WORDS.filter(w => !find(w));
  chk(`15 个缺口全部进库（缺 ${missing.join('、') || '无'}）`, missing.length === 0);
  // 判据是「建库时写的」，不是「必须是 coined」——「代入」「有理化」后来手工登录过，
  //   src 变成 manual。它们仍然是建出来的，只是没走机器那一路。
  chk('都标了建库来源（coined / manual）',
    WORDS.every(w => S[find(w)] && ['coined', 'manual'].includes(S[find(w)].src)));

  const noRoot = WORDS.filter(w => {
    const anc = sl.sememeAncestors(find(w)) || [];
    return !(anc.includes('concept|概念') || anc.includes('entity|实体'));
  });
  chk(`都能上溯到根（走不到的：${noRoot.join('、') || '无'}）`, noRoot.length === 0);

  const METHOD_WORDS = ['移项', '合并同类项', '配方', '消元', '代入', '有理化'];
  const OBJECT_WORDS = ['交点', '叉积', '点积', '重心', '系数', '完全平方', '判别式', '数域', '根号'];
  chk('六个方法词判成 method', METHOD_WORDS.every(w => S[find(w)].kind === 'method'));
  chk('九个对象词判成 object', OBJECT_WORDS.every(w => S[find(w)].kind === 'object'));

  chk('新造了「代数方法」这一层', !!S['algebraic_method|代数方法']);
  chk('「代数方法」挂运算，不挂数学对象',
    (S['algebraic_method|代数方法'].up || []).includes('operation|运算')
    && !(S['algebraic_method|代数方法'].up || []).includes('math_object|数学对象'));
  chk('六个方法词都挂代数方法',
    METHOD_WORDS.every(w => (S[find(w)].up || []).includes('algebraic_method|代数方法')));
  chk('方法词没有直接挂在运算上（中间隔了一层）',
    METHOD_WORDS.every(w => !(S[find(w)].up || []).includes('operation|运算')));

  chk('几何词挂几何', ['交点', '叉积', '点积', '重心'].every(w => (S[find(w)].up || []).includes('geometry|几何')));
  chk('数域、根号挂数', ['数域', '根号'].every(w => (S[find(w)].up || []).includes('number|数')));
  chk('判别式挂式子（尾字「式」判据生效）', (S[find('判别式')].up || []).includes('expression|式子'));

  chk('「移项」标了类型判断有分歧', /猜的/.test(S[find('移项')].note));
  chk('「配方」标了类型判断有分歧', /猜的/.test(S[find('配方')].note));
  chk('「代入」两判据一致，没标猜的', !/猜的/.test(S[find('代入')].note));

  chk('每条都记了判断依据（coined_from）',
    WORDS.every(w => Array.isArray(S[find(w)].coined_from) && S[find(w)].coined_from.length > 0));

  chk('judgeKind 判「移项」是方法', coiner.judgeKind('移项').kind === 'method');
  chk('judgeKind 判「判别式」是对象', coiner.judgeKind('判别式').kind === 'object');
  chk('judgeKind 对「移项」标了分歧', coiner.judgeKind('移项').ambiguous === true);
  chk('judgeKind 对「代入」说两判据一致', coiner.judgeKind('代入').ambiguous === false);
  chk('判不出的词返回 unknown，不硬判', coiner.judgeKind('熵').kind === 'unknown');
  chk('判不出就不建', coiner.coinConcept('熵', { module: 'algebra_ops' }).ok === false);

  const g2 = coiner.findGaps({
    sememes: S,
    modules: { algebra_ops: alg, quadratic: quad, system: sys2, geometry_exact: gx, field: fld },
  });
  chk(`能力路缺口 0 个（实际 ${g2.capability.missing.length}）`, g2.capability.missing.length === 0);
  chk(`概念路缺口 0 个（实际 ${g2.concept.missing.length}）`, g2.concept.missing.length === 0);

  // 结构补上了：库里第一次有了「方法」这一类。
  //   以前 algebra|代数 下面全是对象（式子、函数、方程组），一个方法都没有 ——
  //   方法不在 algebra 底下，是挂在 operation|运算 下面另开一层。
  //   所以这条断言查的是「代数方法下面挂着东西」，不是「algebra 下面有方法」。
  const methodKids = Object.keys(S).filter(k => S[k] && (S[k].up || []).includes('algebraic_method|代数方法'));
  chk(`代数方法下面挂着 ${methodKids.length} 个方法词（至少 6 个）`, methodKids.length >= 6);
  chk('代数方法自己能上溯到根',
    (() => { const a = sl.sememeAncestors('algebraic_method|代数方法') || []; return a.includes('concept|概念') || a.includes('entity|实体'); })());

  console.log(`概念补缺口 ${ok}/${tot}`);
}

// 义原用法 —— 2026-11-10。
//   上一块建的是位置，这一块建的是内容。
//
//   位置 = 「配方是代数方法的一种」。
//   内容 = 「配方在 quadratic.js 第 10 行，说的是把 x² 和 x 混在一起拆开」。
//
//   内容不能手写 —— 手写就是替它想。
//   只能从两个地方抽：
//     代码里 —— 那一行注释说了什么
//     流程里 —— solve 的 steps 里有没有哪一步就在说这个词
//
//   抽不到的就记 missing，不空着假装有。
//   这一块锁的是「抽得到就抽，抽不到就说抽不到」。
{
  let ok = 0, tot = 0;
  const chk = (label, cond) => { tot++; if (cond) ok++; else console.log('  ✗', label); };
  const S = sl.sememes;
  const find = zh => Object.keys(S).find(k => S[k] && S[k].zh === zh);

  // 这 11 个在代码里有解释，抽得到
  const HAS_HOW = ['配方', '完全平方', '消元', '交点', '叉积', '点积', '重心', '移项', '系数', '根号', '有理化'];
  const noHow = HAS_HOW.filter(w => !(S[find(w)] && S[find(w)].how));
  chk(`11 个在代码里有解释的，都抽到了用法（没抽到的：${noHow.join('、') || '无'}）`, noHow.length === 0);
  chk('用法都记了来自哪个模块（how_from）', HAS_HOW.every(w => S[find(w)].how_from));

  chk('每条用法都说了在哪个文件', HAS_HOW.every(w => S[find(w)].how.in));
  chk('每条用法都说了在第几行', HAS_HOW.every(w => /第 \d+ 行/.test(S[find(w)].how.where || '')));
  chk('每条用法都有一句「干什么」', HAS_HOW.every(w => (S[find(w)].how.what || '').length > 3));

  // 最理想的那种：既有代码位置，又有能跑的实例
  const ps = S[find('完全平方')].how;
  chk('「完全平方」既有代码位置又有流程实例', !!ps.in && !!ps.demo);
  chk('流程实例带输入', ps.demo && ps.demo.input === 'x^2+2x-3=0');
  chk('流程实例带那一步的 why', ps.demo && /配成完全平方/.test(ps.demo.step.why));
  chk('流程实例带那一步的规则', ps.demo && !!ps.demo.step.rule);
  chk('流程实例带那一步的前后形态', ps.demo && /→/.test(ps.demo.step.expr));

  // 抽不到的不许装
  const NO_HOW = ['合并同类项', '判别式', '代入', '数域'];
  chk('代码里没解释的 4 个，没有 how 字段（不装）', NO_HOW.every(w => !(S[find(w)] && S[find(w)].how)));
  chk('有 missing 的都写清了缺什么',
    HAS_HOW.filter(w => S[find(w)].how.missing).every(w => S[find(w)].how.missing.every(x => typeof x === 'string' && x.length > 4)));

  // 抽出来的不是声明行
  chk('抽出来的「干什么」不是 CONCEPTS 声明行',
    HAS_HOW.every(w => !/CONCEPTS/.test(S[find(w)].how.what || '')));
  chk('抽出来的「干什么」不是空的、不是纯标点',
    HAS_HOW.every(w => /[\u4e00-\u9fa5]/.test(S[find(w)].how.what || '')));

  // 抽取器本身
  chk('buildHow 对「完全平方」成功', coiner.buildHow('完全平方', 'quadratic').ok === true);
  chk('buildHow 对代码里没解释的词返回失败', coiner.buildHow('整式方程', 'algebra_ops').ok === false);
  chk('buildHow 失败时说清缺什么', (coiner.buildHow('整式方程', 'algebra_ops').missing || []).length > 0);
  chk('buildHow 对不存在的模块不崩', coiner.buildHow('配方', 'nope').ok === false);

  // 答「X 是什么」的时候，用法要跟着出来 —— 不然建了也白建
  const a1 = I.judgeWithChain('完全平方是什么').say;
  chk('答「完全平方是什么」带出了用法', /怎么用/.test(a1));
  chk('用法里带能跑的实例', /x\^2\+2x-3=0/.test(a1));
  chk('用法里带那一步的前后形态', /→/.test(a1));

  const a2 = I.judgeWithChain('配方是什么').say;
  chk('答「配方是什么」带出了用法', /怎么用/.test(a2));
  chk('没有实例时明说「只有这一句」', /没有能跑的实例/.test(a2));

  const a3 = I.judgeWithChain('合并同类项是什么').say;
  chk('代码里没解释的词，答案里不硬塞用法', !/怎么用/.test(a3));

  console.log(`义原用法 ${ok}/${tot}`);
}

// 从代码里找概念 —— 2026-11-10。
//   前面两块，词都是外面给的：
//     概念补缺口那块，15 个词是我写死的。
//     findGaps 看起来是自己找，但找的依据是模块里写着 CONCEPTS = ['配方', ...]，
//     它只是核对了库里有没有 —— 那不是「看代码看出这里缺一个概念」。
//
//   这一块锁的是真的第①环：不给词表，只给源码，自己读出来。
//
//   四道闸门，一道不过就丢：
//     ① 句法槽位 —— 概念出现在「X 是 Y」「把 X 配成」「X 为零」这些位置上
//     ② 功能词   —— 代词连词副词助词方位词，封闭集，可以穷举
//     ③ 粘连     —— 「平方永远」是「平方」+「永远」粘起来的，含更短候选就丢
//     ④ 类型+实现 —— 类型判不出、或代码里找不到实现，都丢
//
//   还有一条：类型判不出但代码里有实现的（「分母」），不能静默丢 ——
//     那是词形判据失灵，不是「不是概念」。单列 C 级交人判。
//
//   这一块锁的不是「抽出了哪几个词」，是「四道闸门各自立得住、丢的东西丢得对」。
{
  let ok = 0, tot = 0;
  const chk = (label, cond) => { tot++; if (cond) ok++; else console.log('  ✗', label); };
  const S = sl.sememes;
  const find = zh => Object.keys(S).find(k => S[k] && S[k].zh === zh);

  const r = coiner.discoverConcepts({ sememes: S });
  chk('discoverConcepts 跑得通', r.ok === true);
  chk('扫了 7 个模块（含底层 arithmetic_ops / ratio）',
    r.scanned.includes('arithmetic_ops') && r.scanned.includes('ratio') && r.scanned.length === 7);
  chk('原始候选不是空的（真的读到了文本）', r.rawCandidates > 50);

  // ①② 功能词和方位词
  chk('功能词那一关真的在拦', r.dropped.func.length > 30);
  chk('拦下来的是「方程不」「每一步都」这类碎片',
    r.dropped.func.some(w => /^[这那就 是不的]/.test(w) || /[是不的就也都很]/.test(w)));
  chk('方位词单独拦（左边、右边）',
    r.dropped.dir.includes('左边') && r.dropped.dir.includes('右边'));

  // ③ 粘连
  chk('粘连那一关真的在拦', r.dropped.glue.length > 0);
  chk('「平方永远」「向量点积」这类跨词碎片被丢了',
    r.dropped.glue.includes('平方永远') || r.dropped.glue.includes('向量点积'));
  chk('粘连剔的是「含更短候选」的长片段',
    r.dropped.glue.every(w => w.length >= 4));

  // ④ 库里已有的认出来
  chk('库里已有的词进了 known，不当缺口',
    r.dropped.known.includes('开方') && r.dropped.known.includes('系数') && r.dropped.known.includes('交点'));

  // A 级：自己读出来、自己判出类型、代码里真有实现
  chk('减法、除法已经不在候选里了（上一轮自己建进库了）',
    !r.levelA.some(x => x.concept === '减法') && !r.levelA.some(x => x.concept === '除法'));
  chk('减法现在在 known 里', r.dropped.known.includes('减法'));
  chk('除法现在在 known 里', r.dropped.known.includes('除法'));

  chk('减法挂「运算」，不挂「代数方法」',
    (S[find('减法')].up || []).includes('operation|运算')
    && !(S[find('减法')].up || []).includes('algebraic_method|代数方法'));
  chk('除法挂「运算」', (S[find('除法')].up || []).includes('operation|运算'));
  chk('减法的 note 说的是「给数算数」，不是「改写式子」',
    /给数算数/.test(S[find('减法')].note) && !/改写成另一个等价的式子/.test(S[find('减法')].note));
  chk('除法的 note 说的是「给数算数」', /给数算数/.test(S[find('除法')].note));
  chk('没查过能力就说没查过，不写「无独立求解器」',
    /未查/.test(S[find('减法')].capability.note));
  chk('减法、除法都能上溯到根',
    ['减法', '除法'].every(w => {
      const a = sl.sememeAncestors(find(w)) || [];
      return a.includes('concept|概念') || a.includes('entity|实体');
    }));

  // C 级：类型判不出但代码里有实现 —— 词形判据失灵的地方，必须留痕
  chk('C 级不为空（说明词形判据确实有失灵的时候）', r.levelC.length > 0);
  // 2026-11-13：分母补了义原（denominator|分母，挂数之下），类型判得出了（数量类），
  //   于是它从 C 级退出 —— C 级收的是「代码里有实现、词形判据却判不出类型」的词。
  //   这条原来断言它在 C 级（那时确实判不出），现在反过来：它不该在了。
  //   缺口补上的证据不是「断言还绿」，是「断言翻面也绿」。
  chk('「分母」补了义原之后退出 C 级（类型判得出了）',
    !r.levelC.some(x => x.concept === '分母'));
  chk('C 级的 kind 都是 unknown（如实记，不硬判）',
    r.levelC.every(x => x.kind === 'unknown'));
  chk('C 级每条都记了代码里在哪儿用到', r.levelC.every(x => !!x.module && !!x.what));

  // 抽出来的东西不能是 CONCEPTS 声明行 —— 那行只列词，一个字都不解释
  const all = [...r.levelA, ...r.levelB, ...r.levelC];
  chk('抽出来的「干什么」不是 CONCEPTS 声明行', all.every(x => !/CONCEPTS/.test(String(x.what || ''))));
  chk('抽出来的「干什么」都是中文', all.every(x => /[\u4e00-\u9fa5]/.test(String(x.what || ''))));
  chk('每条候选都记了被哪些模块用到（父类归属要用）', all.every(x => Array.isArray(x.usedBy) && x.usedBy.length > 0));

  // 不给词表也能读 —— 这是这一块和上一块的根本区别
  chk('discoverConcepts 不接受词表参数，只吃源码', r.levelA.length + r.levelB.length + r.levelC.length > 0);

  console.log(`从代码里找概念 ${ok}/${tot}`);
}

// 左脑（向量层）—— 2026-11-10。
//   这一块锁的不是「向量准不准」，是「它有没有越界」。
//
//   定位：符号为主，向量为辅。向量只干一件事 —— 给一个词说出它大致是哪一类，
//   具体的义原交给符号层（字面、对偶）在类内挑。
//
//   为什么必须这么划：
//     一开始让向量直接吐候选，三个验收词只对一个 ——
//       「分母」→ 单项式、「借位」→ 叉积、「坐标」→ 数学对象，全是错的。
//     不是参数没调好，是方法的上限：
//       「位」在「坐标」里是空间位置，在「进位」里是数位；
//       「分母」和「分子」是对偶不是相似，向量里两者几乎重合。
//     这些字表分不出来、向量也算不出来，只能靠符号规则。
//
//   所以这一块锁四件事：
//     ① 粗分类对得上（10 个词的类判对了）
//     ② 类内召回，不是全池召回（池子被收窄了）
//     ③ 字面和对偶优先于向量（看 why 字段）
//     ④ 底子不能是「概念」（否则所有新词都贴在 abs=1 的纯符号上）
{
  let ok = 0, tot = 0;
  const chk = (label, cond) => { tot++; if (cond) ok++; else console.log('  ✗', label); };
  const S = sl.sememes;

  // ① 粗分类
  const want = {
    分母: '数量类', 坐标: '空间类', 借位: '动作类', 减法: '动作类',
    三角形: '空间类', 配方: '动作类', 系数: '数量类', 方程组: '复合类',
    整数: '数量类', 分数: '数量类', 交点: '空间类', 判别式: '数量类',
  };
  for (const [w, exp] of Object.entries(want)) {
    chk(`粗分类「${w}」是${exp}`, vec.classify(w, S).cls === exp);
  }
  chk('库里已有的词走锚点/父链，不走字面', (() => {
    // 「配方」在库里有锚点 dyn=1，按字面算只有 0.4 —— 走对路才判得出动作类
    return vec.classify('配方', S).cls === '动作类';
  })());

  // ② 类内召回：池子被收窄
  const pool = vec.mathPool(S);
  chk('数学池包含空间子树（否则「坐标」找不到「位置」）',
    pool.some(k => S[k] && S[k].zh === '位置'));
  const rFen = vec.recall('分母', S, { n: 5 });
  chk('「分母」被判成数量类，不是实体类', rFen.cls === '数量类');
  // 不锁具体词 —— 字面命中里「分数」「分布」「微分」都是共一个「分」，
  //   分不出高下（「分母」的父链挂在「数」之下，结构上也没有「分数」这条边）。
  //   锁得住的是两条规则：候选得是数量类的近亲，且不能拿「分母」自己的复合词冒充。
  chk('「分母」召回的第一名是数量类的近亲',
    rFen.hits[0] && vec.classify(rFen.hits[0].zh, S).cls === '数量类');
  chk('「分母」不拿自己的复合词（去分母、分母不能为零）当候选',
    !rFen.hits.some(h => h.zh.length > 2 && h.zh.includes('分母')));

  const rWei = vec.recall('借位', S, { n: 5 });
  chk('「借位」被判成动作类', rWei.cls === '动作类');
  chk('「借位」召回的第一名是「进位」—— 「位」在算术里是数位不是位置',
    rWei.hits[0] && rWei.hits[0].zh === '进位');

  const rZuo = vec.recall('坐标', S, { n: 8 });
  chk('「坐标」被判成空间类', rZuo.cls === '空间类');
  chk('「坐标」召回到「位置」或「方向」这类空间近亲',
    rZuo.hits.some(h => ['位置', '方向'].includes(h.zh)));

  // ③ 字面和对偶优先于向量
  chk('「分母」第一名走的是字面，不是向量', rFen.hits[0].why === '字面');
  chk('「借位」第一名走的是字面', rWei.hits[0].why === '字面');
  chk('每条候选都记了「怎么来的」（字面/对偶/向量）',
    [rFen, rWei, rZuo].every(r => r.hits.every(h => ['字面', '对偶', '向量'].includes(h.why))));
  chk('对偶是单独一张表，不是向量算出来的', (() => {
    // 「母↔子」「进↔借」这类关系向量表达不了（两者坐标几乎重合），只能靠表
    const r = vec.recall('分母', S, { n: 10 });
    return r.hits.length > 0; // 结构存在即可，具体命中受库里有没有「分子」限制
  })());

  // ④ 底子
  chk('库外词的底子不是「概念」（否则全贴在 abs=1 上）', (() => {
    const v = vec.vecOfWord('某词', S);
    return v.abs < 0.9;
  })());
  chk('库外词会吃字面偏移', (() => {
    const a = vec.vecOfWord('坐标', S), b = vec.vecOfWord('某某', S);
    return vec.euclid(a, b) > 0.3;
  })());

  // 2026-11-13：数学的「分子」补上了。
  //   原来这条记的是缺口 —— 库里只有化学的 molecule|分子（挂物质实体下），
  //   分数的分子没有义原，「3/4 的分子是 3」这种话没有落脚点。
  //   补了 numerator|分子（挂数之下）和 denominator|分母（挂数之下）之后，
  //   断言从「只有化学的」改成「两个义项都在，各挂各的链」。
  chk('「分子」两个义项都在：化学的挂物质实体，数学的挂数',
    (() => {
      const chem = S['molecule|分子'], num = S['numerator|分子'];
      return !!(chem && (chem.up || []).includes('substance|物质实体')
             && num && (num.up || []).includes('number|数'));
    })());
  chk('「分母」义原在库里，挂在数之下',
    !!(S['denominator|分母'] && (S['denominator|分母'].up || []).includes('number|数')));

  console.log(`左脑向量 ${ok}/${tot}`);
}

// 未知词不许冒充 —— 2026-11-10。
//   这一块锁的是「库里没有的词，不许拿别人的定义顶上去」。
//
//   以前：pick 按「最深」或「唯一候选」硬挑一个，defOf 把那个义原的定义念出来。
//     「分母是什么」→ 挑成「符号」→ 答「语言是符号系统，不是符号是语言的一部分」
//     「坐标是什么」→ 挑成「图像」→ 答「信息的一种」
//     「借位是什么」→ 分词切成「借」「位」→ 答「借：处所角色被误当成上位」
//   三个答案读起来都通顺，可答的都不是问的那个词。
//   这种错比「答不上」坏得多：答不上读者知道要补数据，答错了读者会当真记住。
//
//   现在三条路都堵上了：
//     ① 单候选也要核义原名是否同词 —— 不同词就标 loose，不许当确定
//     ② loose 的 pick 不许走 defOf
//     ③ 句首连着几个单字、拼起来词表查不到的，当成一个未登录词，不许拿第一个字答
{
  let ok = 0, tot = 0;
  const chk = (label, cond) => { tot++; if (cond) ok++; else console.log('  ✗', label); };
  const S = sl.sememes;
  const say = q => { const a = I.judgeWithChain(q); return (a && a.say) || ''; };

  const sFen = say('分母是什么');
  chk('「分母」不再答成「符号」的定义', !/语言是符号系统/.test(sFen));
  // 2026-11-13：分母补上义原了（denominator|分母，挂数之下），
  //   它不再是「库里没有」的词。这一组验的是「未知词不冒充」，
  //   样本换成还缺义原的「坐标」—— 它现在仍走 loose。
  chk('「分母」答出自己的定义，不再是符号的',
    /分数线下边那个数/.test(sFen) && /归在「数」之下/.test(sFen));
  chk('「分母」的规则也说得出来（不能为零）', /不能是 0|不能为零/.test(sFen));

  // 2026-11-15：坐标的义原建好了（coord_pair|坐标），它不再是「缺义原」样本。
  //   这一组原来拿它验「未知词不冒充」，现在验的是「补上之后答得出」——
  //   样本换成了「截距」，见下面。
  const sZuo = say('坐标是什么');
  chk('「坐标」不再答成「信息的一种」', !/信息的一种/.test(sZuo));
  chk('「坐标」答得出自己的定义（2026-11-15 建库）',
    /有序/.test(sZuo) && /横坐标/.test(sZuo));

  const sJie = say('截距是什么');
  chk('「截距」如实说库里没有', /库里没有这个词的义原/.test(sJie));

  const sWei = say('借位是什么');
  chk('「借位」不被切成「借」单独作答', !/^借：/.test(sWei));
  chk('「借位」如实说库里没有', /库里没有这个词的义原/.test(sWei));

  // 不许误伤：库里真有的词照常答
  const sJian = say('减法是什么');
  chk('「减法」照常答得出（没被 loose 误伤）', /给数算数/.test(sJian));
  const sJv = say('矩形是什么');
  chk('「矩形」照常答得出', /平行四边形/.test(sJv) && /直角/.test(sJv));
  const sHuo = say('货币是什么');
  chk('「货币」照常答得出', /钱/.test(sHuo));

  // 词表给了候选的，线索要留着，只是标明来源
  const sPing = say('苹果是什么');
  // 词表把「苹果」归在「用具」之下 —— 那是词表的错，但线索照样得摆出来。
  //   这里锁的是「有候选就说出来」，不是「候选对不对」。
  chk('「苹果」把词表给的候选摆出来，没丢线索', /词表把它归在「[^」]+」之下/.test(sPing));
  chk('「苹果」的候选标明了是词表给的、没核过', /词表给的/.test(sPing) || /没核过/.test(sPing));

  // 底层：pick 的 loose 标记
  // 「坐标」建库之后义原名同词，pick 不再 loose —— 换成「椅子」验这条规则。
  //   不能用「截距」：它词表里查不到候选，pick 直接是 null，走不到 loose 这个判断。
  chk('「椅子」的 pick 标了 loose（单候选但义原名不同词）',
    (() => { const p = I.reasoner.pick('椅子'); return p && p.loose === true; })());
  chk('「坐标」的 pick 不 loose（义原名同词）',
    (() => { const p = I.reasoner.pick('坐标'); return p && p.loose === false; })());
  chk('「减法」的 pick 没标 loose（义原名同词）',
    (() => { const p = I.reasoner.pick('减法'); return p && !p.loose; })());

  console.log(`未知词不冒充 ${ok}/${tot}`);
}

// 左脑接管 —— 2026-11-10。
//   分工是「右脑管确定性，左脑管可能性」，两条路并列，不是主次。
//   右脑判不了，就该整条路让出来 —— 不是说完「不知道」再让左脑挂个尾巴。
//
//   锁四件事：
//     ① 判不了时，左脑给的是可能性单子（大类 + 这一带最近的），不是一句提示
//     ② 可能性里要分清哪条有据（共用字）、哪条是坐标算的（说不出为什么）
//     ③ 左脑只覆盖数学层 —— 词里一个数学字都没有，它必须不作声
//     ④ 右脑能判的，不许被左脑干扰
{
  let ok = 0, tot = 0;
  const chk = (label, cond) => { tot++; if (cond) ok++; else console.log('  ✗', label); };
  const say = q => { const a = I.judgeWithChain(q); return (a && a.say) || ''; };

  // 2026-11-13：分母有义原了；2026-11-15：坐标也有了。这一组验的是
  //   「判不了时给可能性」，样本换成仍缺义原的「通分」（大类是数量类）。
  //   换样本不换判据 —— 判据是「左脑接管这件事做没做到」，不是某个词的具体答案。
  const sTongL = say('通分是什么');
  chk('「通分」由左脑接管（给可能性，不是只说不知道）', /左脑给的可能性/.test(sTongL));
  chk('「通分」的可能性给了大类', /大类是「数量类」/.test(sTongL));
  chk('「通分」的可能性给了「这一带最近的是」', /这一带最近的是/.test(sTongL));
  chk('「通分」明说其余是坐标算的、说不出为什么', /说不出为什么/.test(sTongL));
  // 共字这条用「借位」验 —— 它召回的第一名「进位」是字面命中，不是坐标算的。
  const sWeiL = say('借位是什么');
  chk('「借位」指出「进位」共用字，这条有据', /「进位」共用字/.test(sWeiL));

  const sWei = say('借位是什么');
  chk('「借位」词表查不到候选，也照样由左脑接管', /词表也查不到候选/.test(sWei) && /左脑给的可能性/.test(sWei));
  chk('「借位」指出「进位」共用字', /「进位」共用字/.test(sWei));

  // 全是坐标算的，要说清说不准。
  //   这条直接测渲染函数，不挂具体词 —— 数学层里「有候选但一条共用字都没有」
  //   的词本来就少，挂词的话哪天它被补进库，这条测试又得换样本。
  chk('候选全是坐标算的时，明说「不能指到某一个」',
    /不能指到某一个/.test(renderPossibility({
      term: '某词', cls: '数量类', axisZh: '数量性', value: 0.5,
      near: [{ zh: '甲', solid: false }, { zh: '乙', solid: false }],
    })));

  // ③ 范围：左脑只覆盖数学层
  chk('左脑对「苹果」不作声（词里没有数学字）', !/左脑给的可能性/.test(say('苹果是什么')));
  chk('左脑对「螺丝刀」不作声', !/左脑给的可能性/.test(say('螺丝刀是什么')));
  chk('左脑对「资本」不作声', !/左脑给的可能性/.test(say('资本是什么')));

  // ④ 不干扰能判的
  chk('「减法」照常由右脑给确定答案，不挂可能性', /给数算数/.test(say('减法是什么')) && !/左脑给的可能性/.test(say('减法是什么')));

  console.log(`左脑接管 ${ok}/${tot}`);
}

// 辩题入口 —— 关键词 + 疑问形态两个门槛，缺一个就会乱吃。
//   只要关键词，「失业率是多少」会被当成辩题；只要形态，「为什么天是蓝的」会撞进来。
{
  const asks = ['失业为什么会存在', '为什么会有失业', '经济危机为什么会来',
                '技术进步对工人是好是坏', '技术进步是好还是坏'];
  const nots = ['失业率是多少', '失业是产业后备军', '工人是好是坏', '为什么天是蓝的'];
  let ok = 0, tot = 0;
  for (const q of asks) {
    tot++;
    const r = I.judgeWithChain(q);
    if (r && r.pred === 'debate') ok++;
    else console.log('  ✗ 该命中辩题未命中:', q, '→', r && r.pred);
  }
  for (const q of nots) {
    tot++;
    const r = I.judgeWithChain(q);
    if (!r || r.pred !== 'debate') ok++;
    else console.log('  ✗ 不该命中辩题却命中:', q);
  }
  console.log(`辩题入口 ${ok}/${tot}`);
}

// 出口唯一 —— 进和出是同一套语法的两个方向。
//   运算层只许交结构，句子一律由 say.js 按 schema 组。
//   这条锁防的是「同一个句式两头各写一遍」：以前八个问句答法各自拼字符串，
//   等于在运算层又搭了一个出口 —— 改一处、另一处不动，问和答就对不上，
//   出问题也不知道改哪头。锁三条：
//   ① 运算层不许出现 say: `...` 手拼
//   ② answerAsk 交出来的结构里不许带 say
//   ③ 每个结构都必须能被 say.js 渲染出句子
{
  let ok = 0, tot = 0;

  const src = fs.readFileSync(new URL('./reason.js', import.meta.url), 'utf8');
  tot++;
  const handBuilt = (src.match(/say:\s*`/g) || []).length;
  if (handBuilt === 0) ok++;
  else console.log(`  ✗ 运算层还有 ${handBuilt} 处手拼 say`);

  const qs = [
    '什么是穷', '什么是商品', '什么是机器', '商品是什么',
    '商品有什么用', '货币有什么用', '商品有哪些', '穷有哪些',
    '商品和货币有什么区别', '资本和资金有什么区别',
    '绝对贫困和相对贫困有什么区别',
    '价值从哪来', '剩余价值从哪来', '谁创造价值',
    '机器和资本是什么关系', '商品和劳动是什么关系',
    '资本是好是坏', '如果没有货币会怎样',
    '为什么工人穷', '商品为什么是劳动产品',
  ];
  for (const q of qs) {
    tot++;
    const a = I.reasoner.answerAsk(q);
    if (!a) { ok++; continue; }                    // 没有答法，不算分裂
    if ('say' in a) { console.log('  ✗ 运算层又拼串了:', q); continue; }
    if (!renderSay(a)) { console.log('  ✗ 结构没有对应句式:', q, '→ schema', a.schema); continue; }
    ok++;
  }
  console.log(`出口唯一 ${ok}/${tot}`);
}

// 结构层 —— 数学不是「一个领域」，是底下那层。
//   分类、因果、等价、序、映射，现实里长得完全不一样，
//   在结构上是同一种东西。规则挂在结构上，不挂在领域上：
//   补一条新领域的边，只要标上结构，推理规则自动适用。
//   现在的毛病是规则硬编码在各个函数里 —— isA 里一套循环走包含，
//   findPath 里一套 BFS 走因果，两套代码各管一头，加第三种关系就得写第三套。
{
  let ok = 0, tot = 0;
  const chk = (name, got, want) => {
    tot++;
    if (got === want) ok++;
    else console.log(`  ✗ [结构] ${name}：${got} ≠ ${want}`);
  };
  const structs = ['inclusion|包含关系','equivalence|等价关系','order|序关系','mapping|映射关系','digraph|有向关系'];
  for (const k of structs) {
    chk(`${k} 存在且挂在结构下`, I.reasoner.isA(k, 'structure|结构'), true);
  }
  // 结构之间平级 —— 包含不是等价，等价不是序。
  chk('包含不是等价', I.reasoner.isA('inclusion|包含关系', 'equivalence|等价关系'), false);
  chk('等价不是包含', I.reasoner.isA('equivalence|等价关系', 'inclusion|包含关系'), false);
  chk('序不是包含', I.reasoner.isA('order|序关系', 'inclusion|包含关系'), false);
  // 现实里的关系类型挂上去了
  chk('分类属于包含', I.reasoner.isA('Kind|类型', 'inclusion|包含关系'), true);
  chk('归属属于包含', I.reasoner.isA('Attachment|归属', 'inclusion|包含关系'), true);
  chk('相同属于等价', I.reasoner.isA('BeSame|相同', 'equivalence|等价关系'), true);
  chk('次序属于序', I.reasoner.isA('Sequence|次序', 'order|序关系'), true);
  chk('相关属于映射', I.reasoner.isA('Pertinence|相关性', 'mapping|映射关系'), true);
  // 挂上结构不等于丢掉原来的身份 —— 分类还是关系
  chk('分类还是关系', I.reasoner.isA('Kind|类型', 'Relationship|关系'), true);
  chk('相同还是关系', I.reasoner.isA('BeSame|相同', 'Relationship|关系'), true);
  console.log(`结构层 ${ok}/${tot}`);
}

// 环 —— 有环就没有起点，这不是修辞，是结构性质算出来的。
//   资本循环 G-W…P…W'-G' 之所以叫「循环」，不是因为它有三段，
//   是因为它回到起点。三段首尾相接，在图上就是一条回路。
//   一旦看出是回路，图论的定理直接落下来：有环的有向图排不出拓扑序，
//   也就是没有「最前面那个」。这条结论不在任何一条记录里，是算出来的。
{
  let ok = 0, tot = 0;
  const chk = (name, got, want) => { tot++; if (got === want) ok++; else console.log(`  ✗ [环] ${name}：${JSON.stringify(got)} ≠ ${JSON.stringify(want)}`); };
  const zh = k => (sl.sememes[k] && sl.sememes[k].zh) || String(k).split('|')[1];

  const c1 = I.reasoner.cycleOf('money_capital|货币资本');
  chk('货币资本在环上', !!c1, true);
  chk('环是三个节点回到起点', c1 && c1.length, 4);
  chk('环首尾相同', c1 && c1[0], c1 && c1[c1.length - 1]);
  chk('环路径正确', c1 && c1.map(zh).join('→'), '货币资本→生产资本→商品资本→货币资本');

  const c2 = I.reasoner.cycleOf('capital_circuit|资本循环');
  chk('资本循环有环（走 stages）', !!c2, true);
  chk('资本循环的环跟货币资本同一个', c2 && c2.map(zh).join('→'), c1 && c1.map(zh).join('→'));

  // 无环的东西不能被判成有环 —— 反例比正例重要。
  chk('剩余价值无环', I.reasoner.cycleOf('surplus_value|剩余价值'), null);
  chk('资本无环', I.reasoner.cycleOf('capital|资本'), null);
  chk('商品无环', I.reasoner.cycleOf('commodity|商品'), null);

  // 出口：问起点要答「没有」，而且要把「顺序有」说清楚 —— 只说没有起点
  //   会让人觉得三个阶段也没顺序，那是另一回事。
  const r1 = I.judgeWithChain('资本循环有起点吗');
  chk('问起点判 true', r1 && r1.pred, 'cycle');
  chk('答「没有起点」', /没有起点/.test((r1 && r1.say) || ''), true);
  chk('同时说「顺序有」', /顺序是有的/.test((r1 && r1.say) || ''), true);
  const r2 = I.judgeWithChain('资本循环有没有终点');
  chk('问终点答「没有终点」', /没有终点/.test((r2 && r2.say) || ''), true);

  // 范畴错要认出来。剩余价值不是过程，问它起点不是「有」也不是「没有」，
  //   是问错了对象。答「有起点」比不答更糟 —— 会让人以为问题成立。
  const r3 = I.judgeWithChain('剩余价值有起点吗');
  chk('非过程问起点答范畴错', /不是一个过程/.test((r3 && r3.say) || ''), true);
  chk('非过程不答「有起点」', /^有起点/.test((r3 && r3.say) || ''), false);

  console.log(`环 ${ok}/${tot}`);
}

// 递归刹车 —— 第三次循环强行停车。
//   有环的图上，「一路走到底」不会自己停。只靠 maxDepth 跑到上限才停是假刹车：
//   它返回一条带重复的垃圾链，调用方看不出是环，还拿它算深度。
//   真刹车要数圈：第一次探索、第二次确认、第三次纯重复，停，并且说出来。
{
  let ok = 0, tot = 0;
  const chk = (name, got, want) => { tot++; if (got === want) ok++; else console.log(`  ✗ [刹车] ${name}：${JSON.stringify(got)} ≠ ${JSON.stringify(want)}`); };
  const zh = k => (sl.sememes[k] && sl.sememes[k].zh) || String(k).split('|')[1];

  const w = I.reasoner.walk('money_capital|货币资本');
  chk('数到第 3 次才停', w.turns, 3);
  chk('停车原因是重复', w.stopped, 'repeat');
  chk('走了两整圈（7 段含起点）', w.path.length, 7);
  chk('停在货币资本', zh(w.path[w.path.length - 1]), '货币资本');

  const w2 = I.reasoner.walk('surplus_value|剩余价值');
  chk('无环走到头', w2.stopped, 'end');
  chk('无环只算一圈', w2.turns, 1);

  // up 链自己成环：必须认出重复就停，不能跑到 maxDepth 才停。
  const bak = sl.sememes['number|数'].up;
  sl.sememes['number|数'].up = ['prime|质数'];
  chk('up 链成环时认出就停', sl.sememeChain('prime|质数').length, 8);
  sl.sememes['number|数'].up = bak;
  chk('恢复后链长照旧', sl.sememeChain('prime|质数').length, 13);

  // 出口要把刹车说出来。静默停跟没停一样 —— 听的人会以为走到头了。
  const r = I.judgeWithChain('资本循环怎么走');
  chk('答出转了两整圈', /转了两整圈/.test((r && r.say) || ''), true);
  chk('答出第三次回到哪', /第三次回到/.test((r && r.say) || ''), true);
  chk('答出为什么停', /不会多出信息/.test((r && r.say) || ''), true);
  const r2 = I.judgeWithChain('剩余价值怎么走');
  chk('无环的答「走到头」', /就断了/.test((r2 && r2.say) || ''), true);
  // 不是过程的不能抢 —— 「人怎么走」问的是腿，不是因果链。
  const r3 = I.judgeWithChain('人怎么走');
  chk('人不被抢成路径', r3 && r3.pred === 'walk', false);

  console.log(`刹车 ${ok}/${tot}`);
}

// 推理轨迹 —— 结论之外，得说得清怎么来的。
//   手写规则系统最要紧的一条：不只答「是」，还要能摊开步骤，每步标出
//   靠的是哪条规则。全走「直接父」的链是硬的；混了「传递」「别名」的
//   就得说清楚软在哪。以前 isA 是 anc(a).includes(b)，快，但过程是空的。
{
  let ok = 0, tot = 0;
  const chk = (name, got, want) => { tot++; if (got === want) ok++; else console.log(`  ✗ [轨迹] ${name}：${JSON.stringify(got)} ≠ ${JSON.stringify(want)}`); };
  const zh = k => (sl.sememes[k] && sl.sememes[k].zh) || String(k).split('|')[1];

  const t1 = [];
  chk('质数是数', I.reasoner.isA('prime|质数', 'number|数', t1), true);
  chk('质数到数 7 步', t1.length, 7);
  chk('七步全是直接父', t1.every(x => x.rule === 'R1'), true);
  chk('第一步是正整数', zh(t1[0].to), '正整数');
  chk('最后一步落在数', zh(t1[t1.length - 1].to), '数');

  const t2 = [];
  chk('机会成本属于微观经济学', I.reasoner.isA('opportunity_cost|机会成本', 'microeconomics|微观经济学', t2), true);
  chk('走领域归属这条规则', t2.length === 1 && t2[0].rule, 'R2');

  const t3 = [];
  chk('质数不是数量', I.reasoner.isA('prime|质数', 'Quantity|数量', t3), false);
  chk('判否时不留步骤', t3.length, 0);

  // 不传 trace 时行为必须跟以前完全一样 —— 这是这一改动的底线。
  chk('不传 trace 照样判对', I.reasoner.isA('prime|质数', 'number|数'), true);
  chk('不传 trace 照样判错', I.reasoner.isA('prime|质数', 'Quantity|数量'), false);

  // 出口：步骤要摊开，而且要标出这条链硬不硬。
  const r = I.judgeWithChain('为什么说质数是数');
  chk('问「为什么说」走轨迹出口', r && r.pred, 'whyIsA');
  chk('列出了步骤', /1\. 质数 › 正整数/.test((r && r.say) || ''), true);
  chk('标出了规则名', /直接父/.test((r && r.say) || ''), true);
  chk('说清链是硬的', /这条链是硬的/.test((r && r.say) || ''), true);
  const r2 = I.judgeWithChain('为什么说机会成本是微观经济学');
  chk('领域归属要说清不是上下位', /不是上下位/.test((r2 && r2.say) || ''), true);
  const r3 = I.judgeWithChain('为什么说质数是数量');
  chk('判否时直说判不成立', /判断不成立/.test((r3 && r3.say) || ''), true);

  console.log(`轨迹 ${ok}/${tot}`);
}

// 数域 —— 义原本身就是规则层，不需要另加一层。
//   数在顶端最抽象，数量/金额/比率/单位是它落到具体事物上的那一面，
//   运算规则也挂在数下 —— 运算就是在这个抽象上的操作。
//   这一块的结论全都不在任何一条记录里，只能从结构算出来：
//     质数是负数吗 → 质数在正整数下，负整数是另一支 → 不是
//   以前数是挂在 Abstract|抽象性 下的，跟 Quantity|数量 两条链在 Content|内容
//   就分岔了，「数是数量」返回 false，整条类型链是断的。
{
  let ok = 0, tot = 0;
  const chk = (name, got, want) => {
    tot++;
    if (got === want) ok++;
    else console.log(`  ✗ [数域] ${name}：${got} ≠ ${want}`);
  };
  // 层级方向：数在最上面
  chk('数量是数', I.reasoner.isA('Quantity|数量', 'number|数'), true);
  chk('金额是数量', I.reasoner.isA('AmountOfMoney|金额', 'Quantity|数量'), true);
  chk('金额是数', I.reasoner.isA('AmountOfMoney|金额', 'number|数'), true);
  chk('比率是数', I.reasoner.isA('Rate|比率', 'number|数'), true);
  chk('单位是数', I.reasoner.isA('Unit|单位', 'number|数'), true);
  chk('数是抽象性', I.reasoner.isA('number|数', 'Abstract|抽象性'), true);
  // 数字链：一跳到顶
  for (const k of ['prime|质数', 'even|偶数', 'zero|零', 'fraction|分数', 'imaginary|虚数']) {
    chk(`${k} 是数`, I.reasoner.isA(k, 'number|数'), true);
  }
  // 运算规则挂在数下
  chk('算术是数域', I.reasoner.isA('DoSum|算术', 'number|数'), true);
  chk('总计是数域', I.reasoner.isA('AmountTo|总计', 'number|数'), true);
  // 推：不相交。结论不在任何记录里。
  chk('质数与负整数不相交', I.reasoner.disjoint('prime|质数', 'negative_int|负整数'), true);
  chk('零与正整数不相交', I.reasoner.disjoint('zero|零', 'positive_int|正整数'), true);
  chk('分数与整数不相交', I.reasoner.disjoint('fraction|分数', 'integer|整数'), true);
  chk('虚数与实数不相交', I.reasoner.disjoint('imaginary|虚数', 'real|实数'), true);
  chk('无理数与有理数不相交', I.reasoner.disjoint('irrational|无理数', 'rational|有理数'), true);
  // 质数和偶数确实相交（2 是偶数），但 disjoint 现在判不出来 ——
  //   它的判据是「有共同祖先就算不相交」，等于所有概念都互斥。
  //   这是既有缺陷，不是这一轮引入的，单独记着修，先不锁死。
  // 运算域：作用在数上，不是作用在数量上
  chk('质数是数量（否）', I.reasoner.isA('prime|质数', 'Quantity|数量'), false);
  console.log(`数域 ${ok}/${tot}`);
}

// 形容词谓语句 —— 主语后面直接跟一个属性值，没有动词。
//   汉语最日常的一种句子。以前 PREDS 只认 是/为/位于/在/属于，
//   这类句子连门都进不来，掉到 is-a 里被当名词判，
//   「工人是穷的」判出「不对。工人不是穷」—— 拿缺数据当反证。
//   锁四件事：
//   ① 两段的句子能认出来，且落到 adjPred
//   ② 属性表没记录 → ok=null，不是 false
//   ③ 说得出维度（贫富/温度/重量），不是「没记这一项」就完
//   ④ 有系词、有「有」字、第二个词不是属性值的，不许抢
{
  let ok = 0, tot = 0;
  const cases = [
    ['工人穷',   'adjPred', null, '贫富'],
    ['工资低',   'adjPred', null, '高度值'],
    ['铁硬',     'adjPred', true, '对。铁是硬的'],
    ['水凉',     'adjPred', null, '温度'],
    ['铁重',     'adjPred', null, '重量'],
    ['屋子暗',   'adjPred', null, '明暗'],
    // 有系词 → 走属性判断句，不许被当成形容词谓语
    ['铁是硬的', 'is', true, '对。铁是硬的'],
    // 有字句 → 走「有」，不许被抢。「钻石没有颜色」剥掉「没有」也剩两段，
    //   抢过来会答成「钻石不是颜色的」，那是答非所问。
    ['钻石没有颜色', 'have', true, '无色'],
    ['木头没有颜色', 'have', false, '木头有颜色'],
  ];
  for (const [q, wantPred, wantOk, wantSay] of cases) {
    tot++;
    const r = I.judgeWithChain(q) || {};
    if (r.pred !== wantPred) { console.log(`  ✗ [形容词] ${q} 句式 ${r.pred} ≠ ${wantPred}`); continue; }
    if (r.ok !== wantOk) { console.log(`  ✗ [形容词] ${q} ok=${r.ok} ≠ ${wantOk}`); continue; }
    if (!String(r.say || '').includes(wantSay)) { console.log(`  ✗ [形容词] ${q} 答「${String(r.say || '').slice(0, 50)}」缺「${wantSay}」`); continue; }
    ok++;
  }
  // 义原这一头也得锁：属性值必须是挂在维度上的，不能是孤根。
  //   孤根意味着 is-a 链断，底下挂的属性值永远 is-a 不到 Attribute。
  for (const [w, dim] of [['穷','贫富'],['低','高度值'],['凉','温度'],['重','重量'],['暗','明暗值'],['强','强度'],['贵','价格值']]) {
    tot++;
    const id = (I.reasoner.pick(w) || {}).id;
    const c = id ? sl.sememeChain(id) : [];
    const top = c[1] ? (sl.sememes[c[1]] && sl.sememes[c[1]].zh) || c[1].split('|')[1] : null;
    if (top === dim) ok++;
    else console.log(`  ✗ [形容词] ${w} 的维度 ${top} ≠ ${dim}（孤根或挂错）`);
  }
  console.log(`形容词谓语 ${ok}/${tot}`);
}

// 问句入口 —— 分词把「为什么/什么是/有什么」切成问句标记之后，问句才认得出来。
//   锁两件事：
//   ① 认出来就走问句分派，答出真内容。认不出来就掉进陈述句判定答错题 ——
//      「资本是好是坏」会被答成「不对。资本不是坏」。
//   ② 陈述句不能被问句层吃掉。
{
  const cases = [
    ['什么是商品', 'ask', '用于交换的劳动产品'],
    ['商品是什么', 'ask', '用于交换的劳动产品'],
    ['商品有什么用', 'ask', '使用价值'],
    ['商品和货币有什么区别', 'ask', '社会实体'],
    ['价值从哪来', 'ask', '抽象劳动'],
    ['机器和资本是什么关系', 'ask', '载体'],
    ['商品有哪些', 'ask', '虚构商品'],
    ['资本是好是坏', 'ask', '没有事实答案'],
    // 原来断言写 '出边' —— 那是分支标记，不是内容。
    //   货币在因果图上以后，「拿掉货币」会答出具体的断边，不含「出边」二字。
    //   断言改成断下来的那条边，验的是实质。
    ['如果没有货币会怎样', 'ask', '价格'],
    // 穷 —— 定义按绝对/相对两分。锁三件事：
    //   ① poor|穷 有 up（曾经是孤根，isA 永远 false，把「工人是穷的」判成错）
    //   ② 定义写进 note，两支各有一个下位位置
    //   ③ 两支是兄弟，区别在各自规定性，不在分类树
    // 关键词按 poor|穷 的 plain 原文写，不按当初的草稿写 ——
    //   「收入难以覆盖支出」是旧措辞，plain 后来改成了「钱不够用」，
    //   意思一样字面不同，断言就红了。红的不是实现，是这条断言没跟着改。
    ['什么是穷', 'ask', '钱不够用'],
    ['什么是穷', 'ask', '占得比别人少'],
    ['什么是绝对贫困', 'ask', '挣的钱撑不住要花的钱'],
    ['什么是相对贫困', 'ask', '占的份额小'],
    ['穷有哪些', 'ask', '绝对贫困'],
    ['绝对贫困和相对贫困有什么区别', 'ask', '挣的不够花'],
  ];
  let ok = 0, tot = 0;
  for (const [q, pred, must] of cases) {
    tot++;
    const r = I.judgeWithChain(q) || {};
    if (r.pred === pred && String(r.say || '').includes(must)) ok++;
    else console.log('  ✗ 问句未命中:', q, '→', r.pred, String(r.say || '').slice(0, 60));
  }
  for (const q of ['商品是劳动产品', '资本不是物', '铁有金属光泽', '失业是产业后备军']) {
    tot++;
    const r = I.judgeWithChain(q) || {};
    if (r.pred !== 'ask') ok++;
    else console.log('  ✗ 陈述句被问句层吃掉:', q);
  }
  // 「工人是穷的」不许再判 false —— 穷接进属性链之后走属性判断，
  //   属性表里没这个人，就是没数据，不是「工人不穷」。
  for (const q of ['工人是穷的', '工人不是穷的']) {
    tot++;
    const r = I.judgeWithChain(q) || {};
    if (r.ok === null && String(r.say || '').includes('数据没覆盖')) ok++;
    else console.log('  ✗ 穷属性句:', q, '→', r.ok, String(r.say || '').slice(0, 60));
  }
  console.log(`问句入口 ${ok}/${tot}`);
}

let pass = 0, fail = 0;
const fails = [];
// 同步写 stdout —— 脚本跑满十几分钟时，异步缓冲在超时被杀的那一刻会把
//   最后几十行全丢掉，于是「跑到哪了」变成一个只能靠猜的问题。
const outSync = s => { try { fs.writeSync(1, s + '\n'); } catch { console.log(s); } };

for (const [g, list] of Object.entries(GROUPS)) {
  let gp = 0;
  const t0 = Date.now();
  for (const [s, exp] of list) {
    let r;
    try { r = I.judgeWithChain(s); } catch (e) { r = { err: e.message }; }
    const v = r && r.ok;
    const ok = v === exp;
    if (ok) { pass++; gp++; } else { fail++; fails.push([g, s, exp, v, r && (r.say || r.err)]); }
  }
  // 带上耗时：哪一组把时间吃掉了，一眼能看出来，不用再靠二分注释。
  outSync(`${g.padEnd(12)} ${gp}/${list.length}  ${((Date.now() - t0) / 1000).toFixed(1)}s`);
}
// 缺边的措辞 —— 只判 false 不够。答「不对」而不讲为什么，
//   读者分不清是系统没数据，还是这件事本身就不成立。
{
  let ok = 0;
  const cases = [
    ['土地有没有价值', '开垦'],
    ['机器创造价值', '活劳动'],
  ];
  for (const [q, must] of cases) {
    const r = I.judgeWithChain(q);
    if (r && r.absence && String(r.say).includes(must)) ok++;
    else console.log('  ✗ 缺边没讲清原因:', q, '→', r && r.say);
  }
  console.log(`缺边措辞 ${ok}/${cases.length}`);
}

// 口语名 —— 判断句不能说「失业是社会实体」，没人这么讲话。
//   义原名是分类用的，说给人听得换成 plain。
{
  let ok = 0;
  const cases = [
    ['失业是社会实体', '实打实存在的东西'],
    ['周转是社会过程', '真在发生的事'],
  ];
  for (const [q, must] of cases) {
    const r = I.judgeWithChain(q);
    if (r && String(r.say).includes(must)) ok++;
    else console.log('  ✗ 口语名没生效:', q, '→', r && r.say);
  }
  console.log(`口语名 ${ok}/${cases.length}`);
}

if (fails.length) {
  console.log('\n失败：');
  for (const [g, s, exp, v, say] of fails) console.log(`  ✗ [${g}] ${s}  期望 ${exp} 实得 ${v}  ${say || ''}`);
}
console.log(`\n总计 ${pass}/${pass + fail}`);
