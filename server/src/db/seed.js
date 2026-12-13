import bcrypt from 'bcryptjs';
import { initDb, db } from './index.js';
import { now } from '../utils/datetime.js';

const IMG = '/uploads/images';
const AUD = '/uploads/audio';

const CATEGORIES = [
  { name: '营养膳食', icon: 'nutrition', sort: 1 },
  { name: '运动健身', icon: 'sport', sort: 2 },
  { name: '心理健康', icon: 'mind', sort: 3 },
  { name: '疾病预防', icon: 'prevent', sort: 4 },
  { name: '睡眠健康', icon: 'sleep', sort: 5 },
  { name: '中医养生', icon: 'tcm', sort: 6 },
];

const BANNERS = [
  { title: '科学膳食 · 从一餐一饭开始', image_url: `${IMG}/banner-1.png`, link_url: '', sort: 1 },
  { title: '每周 150 分钟 · 让身体动起来', image_url: `${IMG}/banner-2.png`, link_url: '', sort: 2 },
  { title: '规律作息 · 睡个好觉', image_url: `${IMG}/banner-3.png`, link_url: '', sort: 3 },
];

const P = (s) => s.trim();

const ARTICLES = [
  {
    title: '每天该吃多少盐？藏在厨房里的健康账本',
    summary: '中国居民膳食指南建议成人每日食盐不超过 5 克。这个数字听起来很小，但它决定了你十年后血压的走向。',
    category: '营养膳食',
    source: '中国居民膳食指南（2022）',
    ai: 1,
    cover: `${IMG}/cover-nutrition.png`,
    audio: `${AUD}/audio-01.mp3`,
    status: 'published',
    content: P(`
很多人觉得自己做饭清淡，盐肯定没超标。问题在于，盐不只来自盐罐。

酱油、蚝油、豆瓣酱、腐乳、咸菜、火腿肠、挂面，甚至面包和话梅里都有钠。一勺生抽约含 1 克盐，一顿红烧菜的调味往往就吃掉了一整天额度的一半。

减盐真正有效的做法有三条。第一，把盐罐换成限盐勺，5 克一平勺，做菜时心里有数。第二，用酸味和香味替代咸味，醋、柠檬汁、葱姜蒜、花椒、香菇都能提升风味层次。第三，看配料表上的钠含量，每 100 克超过 600 毫克就算高钠食品。

味觉是可以被重新训练的。坚持两到三周低盐饮食后，同样的菜会觉得明显偏咸，这是身体在给你正反馈。

需要提醒的是，正在服用降压药或有利尿剂相关治疗的人，钠钾平衡需要医生个体化评估，不要自行大幅度改变饮食习惯。

本文为健康科普内容，不能替代医生的诊断与治疗建议。
`),
  },
  {
    title: '蛋白质怎么补：一顿饭吃够还是分三餐吃？',
    summary: '同等总量的蛋白质，分散到三餐比集中在一顿更能维持肌肉合成。这条结论对中老年人尤其重要。',
    category: '营养膳食',
    source: '中国营养学会',
    ai: 0,
    cover: `${IMG}/cover-nutrition.png`,
    audio: `${AUD}/audio-02.mp3`,
    status: 'published',
    content: P(`
蛋白质的摄入量之外，还有一个常被忽略的变量：时间分布。

肌肉蛋白合成需要氨基酸浓度的"脉冲式"升高。一次摄入 20 到 30 克优质蛋白，血氨基酸浓度能维持两三个小时的高位；如果一天所需的 70 克蛋白全部集中在晚餐，上午和中午身体其实处于分解略大于合成的状态。

比较务实的分法是：早餐一个鸡蛋加一杯牛奶（约 15 克），午餐一掌心大小的瘦肉或鱼（约 25 克），晚餐一份豆制品配少量肉（约 25 克），剩下的由主食和蔬菜补足。

优质蛋白的来源优先级：鱼虾、蛋类、奶类、瘦肉、大豆制品。植物蛋白与动物蛋白搭配能互补必需氨基酸，比如米饭配豆腐。

肾功能不全者的蛋白摄入需要严格遵医嘱，本文的通用建议不适用于这类人群。

本文为健康科普内容，不能替代医生的诊断与治疗建议。
`),
  },
  {
    title: '久坐族的 10 分钟碎片运动方案',
    summary: '不必一次练满一小时。把运动拆成若干段插入工作日，同样能改善血糖和腰背不适。',
    category: '运动健身',
    source: '世界卫生组织身体活动指南',
    ai: 1,
    cover: `${IMG}/cover-sport.png`,
    audio: `${AUD}/audio-03.mp3`,
    status: 'published',
    content: P(`
久坐的危害不在于"没运动"，而在于连续静止的时间太长。血糖、血脂和腰椎间盘的压力都在长时间不动中累积。

一个不需要器械的工作日方案：每坐满 50 分钟，起身做 3 分钟活动。内容可以是靠墙静蹲 30 秒、原地高抬腿 40 秒、肩胛后缩 15 次、站立提踵 20 次，循环两遍。

这样一天下来能累积 8 到 10 段，总时长接近 30 分钟，心率有过几次明显上升，对改善餐后血糖和颈肩僵硬都有实际帮助。

进阶做法是把其中两段换成快走或爬楼梯，让强度达到"能说话但唱不了歌"的程度。世界卫生组织建议成年人每周 150 到 300 分钟中等强度有氧，加上两次力量训练。

有膝关节疼痛、腰椎间盘突出急性期或心血管疾病的人，开始前请先咨询医生或康复治疗师。

本文为健康科普内容，不能替代医生的诊断与治疗建议。
`),
  },
  {
    title: '跑步伤膝盖吗？看看研究怎么说',
    summary: '休闲跑者的膝关节炎发生率并不高于久坐人群。真正伤膝的往往是错误的负荷增长方式。',
    category: '运动健身',
    source: '运动医学综述',
    ai: 1,
    cover: `${IMG}/cover-sport.png`,
    audio: `${AUD}/audio-04.mp3`,
    status: 'published',
    content: P(`
"跑步伤膝盖"流传很广，但流行病学数据并不支持这个结论。多项队列研究发现，休闲跑者的膝髋关节炎发生率低于久坐人群；只有竞技水平的高跑量选手风险上升。

关节软骨没有血管，靠关节液的挤压渗透获得营养。适度规律的负重活动反而促进这种交换。

问题通常出在负荷增长太快。常见的经验法则是每周跑量增幅不超过 10%。突然从 5 公里跳到半马，肌腱和骨膜来不及适应，就容易出现髂胫束综合征、胫骨应力综合征。

另外三件事值得注意：跑鞋的缓冲会随里程衰减，一般 500 到 800 公里该换；臀中肌和核心力量不足会让膝盖承担额外的侧向应力；落地时步频过低、步幅过大，冲击会明显增加。

已有半月板损伤或关节积液的人，跑步方案需要个体化设计。

本文为健康科普内容，不能替代医生的诊断与治疗建议。
`),
  },
  {
    title: '情绪不是敌人：理解焦虑的生理机制',
    summary: '心跳加快、手心出汗、思绪飞转，这些不是"想太多"，而是交感神经被激活的正常反应。',
    category: '心理健康',
    source: '心理健康科普',
    ai: 1,
    cover: `${IMG}/cover-mind.png`,
    audio: `${AUD}/audio-05.mp3`,
    status: 'published',
    content: P(`
焦虑常被误解为性格软弱，其实它首先是一套生理反应。

当大脑的杏仁核判断存在威胁，会通过交感神经让肾上腺素和皮质醇升高：心率加快把血送到肌肉，呼吸变浅变快提高血氧，消化被暂时抑制，注意力收窄到威胁本身。这套机制在原始环境中救命，在现代社会却常被会议、考试、未读消息误触发。

理解这一点有实际意义：身体反应不等于危险真实存在。可以在反应出现时做一次缓慢的腹式呼吸，把呼气拉长到吸气的两倍，帮助副交感神经接管。这个方法对急性紧张有效，但它不解决引起焦虑的现实问题。

如果焦虑持续超过两周，影响到睡眠、食欲或工作，或者出现回避行为，建议寻求精神科或心理咨询师的专业评估。这不是软弱，和骨折去看骨科是同一件事。

本文为健康科普内容，不能替代医生的诊断与治疗建议。
`),
  },
  {
    title: '如何和高压状态相处：三个可操作的方法',
    summary: '把"我要放松"换成具体的动作，压力管理才不至于停在口号上。',
    category: '心理健康',
    source: '心理健康科普',
    ai: 0,
    cover: `${IMG}/cover-mind.png`,
    audio: `${AUD}/audio-06.mp3`,
    status: 'published',
    content: P(`
压力管理的难点不在道理，而在压力来临时你根本想不起那些道理。所以方法要足够简单，简单到情绪最差的时候也能做。

第一个是书写。拿一张纸，用十分钟把所有让你烦躁的事写下来，不修饰、不排序。研究里管这叫表达性书写，作用是把手里的模糊感受变成可处理的具体条目。

第二个是身体锚点。选一个固定动作，比如双手搓热捂在眼睛上，或双脚踩实地面感受接触。重复足够多次后，这个动作本身会成为放松的条件反射。

第三个是边界。给工作设定物理和时间边界：下班后关掉工作通知，卧室不放电脑。边界不是不敬业，是让恢复成为可能。

如果压力已经伴随持续失眠、心悸或情绪低落，请及时寻求专业帮助。

本文为健康科普内容，不能替代医生的诊断与治疗建议。
`),
  },
  {
    title: '体检报告上的结节，需要紧张吗',
    summary: '甲状腺结节、肺结节的检出率随影像精度上升而大幅提高，绝大多数属于良性。关键看分级与随访。',
    category: '疾病预防',
    source: '临床影像学共识',
    ai: 1,
    cover: `${IMG}/cover-prevent.png`,
    audio: `${AUD}/audio-07.mp3`,
    status: 'published',
    content: P(`
高分辨率超声和低剂量 CT 普及后，结节的检出率显著上升。这更多说明"看得更清楚了"，而不是"病更多了"。

甲状腺结节在成人中的检出率可达 20% 到 70%，其中恶性比例约 5% 到 15%。超声报告上的 TI-RADS 分级是判断依据：3 类及以下通常只需定期随访，4 类以上需要进一步评估，具体节奏由内分泌科或甲状腺外科医生决定。

肺结节看的是大小、密度和随访中的变化。多数 5 毫米以下的实性小结节按指南定期复查即可。真正需要警惕的是短期内增大、边缘毛刺、密度增高的表现。

要紧的不是结节本身，而是随访的依从性。很多人查出后紧张一周，然后连续三年不复查，这才是风险所在。

本文为健康科普内容，不能替代医生的诊断与治疗建议。
`),
  },
  {
    title: '流感疫苗，每年都值得打一次',
    summary: '流感病毒变异快，疫苗组分每年调整。接种后约两周产生保护力，最好在流行季前完成。',
    category: '疾病预防',
    source: '疾病预防控制中心',
    ai: 0,
    cover: `${IMG}/cover-prevent.png`,
    audio: `${AUD}/audio-08.mp3`,
    status: 'published',
    content: P(`
流感不是"重感冒"。它起病急、高热、全身酸痛明显，对老年人、孕妇、儿童和慢性病患者的威胁远高于普通感冒。

由于流感病毒抗原漂移，世界卫生组织每年会根据全球监测结果更新疫苗组分，因此疫苗需要每年接种，而不是一劳永逸。

接种后大约两周抗体达到保护水平，所以最好在流行季到来前完成。即便错过了最佳时间，整个流行季内接种仍有意义。

常见不良反应是接种部位酸痛、低热，通常一两天自行缓解。对疫苗成分严重过敏、正处于急性发热期的人应暂缓接种。

日常防护同样重要：通风、洗手、流行季在人群密集处戴口罩。

本文为健康科普内容，不能替代医生的诊断与治疗建议。
`),
  },
  {
    title: '睡不好，先别急着吃安眠药',
    summary: '慢性失眠的一线治疗是认知行为疗法，而不是药物。它的长期效果优于镇静催眠药且没有依赖性。',
    category: '睡眠健康',
    source: '睡眠医学指南',
    ai: 1,
    cover: `${IMG}/cover-sleep.png`,
    audio: `${AUD}/audio-09.mp3`,
    status: 'published',
    content: P(`
失眠的治疗顺序常被搞反。临床上首选的是失眠认知行为疗法（CBT-I），药物通常用于短期过渡。

CBT-I 的核心是几条反直觉的规则。第一，限制卧床时间：只在困了才上床，躺了二十分钟没睡着就起来，做点无聊的事，困了再回床上。这会让"床"重新和"睡眠"建立联系，而不是和"焦虑"建立联系。第二，固定起床时间，哪怕前一晚没睡好。第三，白天不补觉，把睡眠压力留到晚上。

这些做法一开始会让白天更困，通常坚持两三周后睡眠效率开始改善。

睡眠卫生原则也值得遵守：睡前一小时不看强光屏幕，卧室温度偏凉，下午之后不摄入咖啡因，酒精看似助眠实则破坏后半夜的深睡眠。

如果失眠持续三个月以上、或伴随明显的情绪问题与呼吸暂停表现（打鼾伴憋醒），请到睡眠专科评估。

本文为健康科普内容，不能替代医生的诊断与治疗建议。
`),
  },
  {
    title: '午睡多久合适？20 分钟是个分水岭',
    summary: '超过 30 分钟容易进入深睡眠，醒来后反而更昏沉，还会影响夜间入睡。',
    category: '睡眠健康',
    source: '睡眠医学指南',
    ai: 0,
    cover: `${IMG}/cover-sleep.png`,
    audio: `${AUD}/audio-10.mp3`,
    status: 'published',
    content: P(`
午睡的效果和时长强相关，不是越久越好。

20 分钟左右的短午睡停留在浅睡眠阶段，能有效缓解困倦、提升下午的警觉度，醒来也不会有明显的迷糊感。

一旦超过 30 分钟，身体进入深睡眠，被闹钟强行打断会出现"睡眠惯性"：心率、反应速度、判断力在半小时内都处于低谷。这段昏沉甚至比不睡更难受。

另一个现实约束是夜间睡眠。午睡过长会削减晚上的睡眠压力，导致入睡困难，形成恶性循环。

操作上：定 25 分钟闹钟，午饭后就躺，别等困到不行才睡；环境尽量暗；醒来后见光、喝水、走动几分钟帮助切换状态。

夜间本身睡眠不足的人，先把夜间睡眠解决，别指望午睡来还债。

本文为健康科普内容，不能替代医生的诊断与治疗建议。
`),
  },
  {
    title: '一杯代茶饮的正确打开方式',
    summary: '中医代茶饮讲究辨证，同一款茶不适合所有人。脾胃虚寒者长期喝菊花茶可能适得其反。',
    category: '中医养生',
    source: '中医养生科普',
    ai: 1,
    cover: `${IMG}/cover-tcm.png`,
    audio: `${AUD}/audio-11.mp3`,
    status: 'published',
    content: P(`
代茶饮因为方便，成了很多人日常养生的入口。但"药食同源"不等于"人人适合"。

以最常见的菊花枸杞茶为例。菊花性微寒，善清肝明目，适合眼睛干涩、口干、易上火的人；脾胃虚寒、容易腹泻、手脚发凉的人长期喝，可能加重腹部不适。枸杞偏温补，感冒发热、腹泻期间不宜。

再看陈皮。理气健脾、燥湿化痰，对饭后腹胀、痰多的人合适；但陈皮偏温燥，阴虚火旺、干咳无痰的人喝多了会觉得口干咽痛。

实用的判断原则有三条：一是看体质反应，喝了之后睡眠、食欲、大便有没有变差，身体会告诉你；二是不长期单喝一种，一般连续两周左右停一停；三是不用它替代治疗，慢性病用药期间先问医生。

孕期、哺乳期和儿童使用任何含中药成分的代茶饮，都应先咨询中医师。

本文为健康科普内容，不能替代医生的诊断与治疗建议。
`),
  },
  {
    title: '艾灸不是越烫越好：几个常见误区',
    summary: '艾灸以温热舒适为度，出现水泡不是"排毒"，而是烫伤。',
    category: '中医养生',
    source: '中医养生科普',
    ai: 1,
    cover: `${IMG}/cover-tcm.png`,
    audio: `${AUD}/audio-12.mp3`,
    status: 'draft',
    content: P(`
艾灸在家庭中使用很普遍，但操作误区也不少。

第一个误区是追求烫感。艾灸的作用基础是温热刺激，皮肤应有明显的温热感但不灼痛。距离过近导致的水泡是低温烫伤，处理不当会感染，留下色素沉着。

第二个误区是时间越长越好。单个穴位通常 10 到 15 分钟，一次总时长控制在 30 到 40 分钟，以灸后温热舒适、无口干咽燥为宜。灸后大汗、心慌、头晕属于晕灸表现，应立即停止并平卧休息。

第三个误区是人人可灸。高热、急性炎症期、皮肤破损处、出血倾向者不宜；孕妇腹部腰骶部禁用；糖尿病患者末梢感觉减退，尤其要控制距离和时间，避免无痛性烫伤。

室内施灸注意通风，灸后彻底熄灭艾条，避免复燃。

本文为健康科普内容，不能替代医生的诊断与治疗建议。
`),
  },
];

export async function seed({ reset = false } = {}) {
  if (reset) {
    await db().run('DELETE FROM articles');
    await db().run('DELETE FROM banners');
    await db().run('DELETE FROM categories');
    await db().run('DELETE FROM audit_logs');
    await db().run('DELETE FROM users');
    console.log('  已清空历史数据');
  }

  const ts = now();
  const hash = await bcrypt.hash('123456', 10);

  await db().run(
    'INSERT INTO users (username, password_hash, role, phone, nickname, created_at) VALUES (?,?,?,?,?,?)',
    ['admin', hash, 'super', '13800138000', '内容管理员', ts]
  );
  await db().run(
    'INSERT INTO users (username, password_hash, role, phone, nickname, created_at) VALUES (?,?,?,?,?,?)',
    ['editor', hash, 'admin', '13912345678', '实习编辑', ts]
  );
  const admin = await db().get('SELECT id FROM users WHERE username = ?', ['admin']);

  const catIds = {};
  for (const c of CATEGORIES) {
    const r = await db().run(
      'INSERT INTO categories (name, icon, sort_order, created_at) VALUES (?,?,?,?)',
      [c.name, c.icon, c.sort, ts]
    );
    catIds[c.name] = r.lastId;
  }

  for (const b of BANNERS) {
    await db().run(
      'INSERT INTO banners (title, image_url, link_url, sort_order, enabled) VALUES (?,?,?,?,1)',
      [b.title, b.image_url, b.link_url, b.sort]
    );
  }

  let i = 0;
  for (const a of ARTICLES) {
    i += 1;
    const created = `2026-11-${String(10 + i).padStart(2, '0')} 09:${String(10 + i).padStart(2, '0')}:00`;
    await db().run(
      `INSERT INTO articles
        (title, summary, content, cover_url, audio_url, video_url,
         category_id, source, author_id, ai_generated, status, view_count, created_at, updated_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [
        a.title,
        a.summary,
        a.content,
        a.cover,
        a.audio || null,
        null,
        catIds[a.category],
        a.source,
        admin.id,
        a.ai,
        a.status,
        40 + i * 13,
        created,
        created,
      ]
    );
  }

  console.log(`  用户 2 个 / 分类 ${CATEGORIES.length} 个 / 轮播 ${BANNERS.length} 张 / 文章 ${ARTICLES.length} 篇`);
  console.log('  登录账号: admin / 123456 （超级管理员）');
  console.log('            editor / 123456 （普通管理员，无删除权限）');
}

// 直接执行：node src/db/seed.js [--reset]
if (process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('/db/seed.js')) {
  await initDb();
  await seed({ reset: process.argv.includes('--reset') });
  console.log('  种子数据写入完成');
}
