const BASE_URL = 'https://api.example.com'

const request = (options) => {
  return new Promise((resolve, reject) => {
    wx.request({
      url: BASE_URL + options.url,
      method: options.method || 'GET',
      data: options.data || {},
      header: {
        'Content-Type': 'application/json',
        ...options.header
      },
      success: (res) => {
        if (res.statusCode === 200) {
          resolve(res.data)
        } else {
          reject(new Error(`请求失败，状态码: ${res.statusCode}`))
        }
      },
      fail: (err) => {
        reject(err)
      }
    })
  })
}

const locationDatabase = {
  '北京': {
    lat: 39.9042,
    lng: 116.4074,
    pois: [
      {
        title: '故宫博物院',
        duration: '3-4小时',
        desc: '世界上现存规模最大、保存最为完整的木质结构古建筑之一。走进紫禁城，穿越六百年历史沧桑，感受明清两代皇家风范。',
        img: 'https://images.unsplash.com/photo-1508804185872-d7badad00f7d?w=800',
        address: '北京市东城区景山前街4号',
        detail: '北京故宫是中国明清两代的皇家宫殿，占地面积72万平方米，建筑面积约15万平方米，是世界五大宫殿之首。',
        category: '历史',
        rating: 5,
        activities: ['参观太和殿', '逛御花园', '看珍宝馆', '登景山俯瞰故宫', '拍故宫红墙', '听讲解'],
        activitiesDetails: '建议游览路线：午门（入口）→ 太和殿 → 中和殿 → 保和殿 → 乾清宫 → 交泰殿 → 坤宁宫 → 御花园 → 神武门（出口）',
        bestTime: '上午9-11点',
        tips: '提前10天预约，一定要请讲解',
        estimatedCost: '60元（门票）'
      },
      {
        title: '八达岭长城',
        duration: '4-5小时',
        desc: '世界文化遗产，天下九塞之一。长城是中华民族的脊梁，登上八达岭，极目远眺，群山叠嶂，气势磅礴。',
        img: 'https://images.unsplash.com/photo-1508807526345-15e9b5f4eaff?w=800',
        address: '北京市延庆区八达岭镇',
        detail: '八达岭长城是明长城中保存最好的一段，建于弘治十八年（1505年），是长城最早开放给游客的地段。',
        category: '自然',
        rating: 5,
        activities: ['好汉坡拍照', '南楼/北楼攀爬', '缆车/滑车', '看古炮台', '吃长城脚下农家乐', '拍日落'],
        activitiesDetails: '游览路线选择：\n1. 全程徒步：关城 → 好汉坡 → 南楼 → 北楼 → 返程\n2. 轻松游：缆车上山 → 好汉坡 → 南楼 → 缆车下山\n3. 刺激体验：滑车上山 → 好汉坡 → 徒步下山',
        bestTime: '秋季晴天',
        tips: '穿舒适运动鞋，带够水',
        estimatedCost: '40元（门票）+ 60元（缆车）'
      },
      {
        title: '颐和园',
        duration: '2-3小时',
        desc: '中国现存最大的皇家园林，以昆明湖和万寿山为主体，集江南园林精华于一园。漫步长廊，观湖光山色。',
        img: 'https://images.unsplash.com/photo-1599571234909-29ed5d1321d6?w=800',
        address: '北京市海淀区新建宫门路19号',
        detail: '颐和园占地约290公顷，其中水面占四分之三，园中亭台楼阁、曲廊桥榭，美不胜收。',
        category: '园林',
        rating: 5,
        activities: ['逛长廊看彩绘', '泛舟昆明湖', '登佛香阁', '苏州街仿古建筑', '石舫拍照', '十七孔桥'],
        activitiesDetails: '推荐游览路线：\n北宫门 → 苏州街 → 四大部洲 → 佛香阁 → 排云殿 → 长廊 → 石舫 → 十七孔桥 → 南湖岛 → 龙王庙 → 西堤 → 北宫门',
        bestTime: '春天看樱花',
        tips: '建议下午去看日落',
        estimatedCost: '30元（门票）'
      },
      {
        title: '天坛公园',
        duration: '1-2小时',
        desc: '明清皇帝祭天祈谷的场所，圜丘坛和祈年殿是标志性建筑。声学奇迹回音壁，三音石展现古人智慧。',
        img: 'https://images.unsplash.com/photo-1597149368716-2a7b1c7a3e22?w=800',
        address: '北京市东城区天坛路甲1号',
        detail: '天坛建于明永乐十八年（1420年），是明清两代皇帝祭祀皇天、祈五谷丰登的地方。',
        category: '历史',
        rating: 4.5,
        activities: ['回音壁传音', '祈年殿拍照', '三音石拍手', '看祭祀表演', '晨练公园'],
        activitiesDetails: '建议游览路线：公园东门 → 七十二长廊 → 祈年殿 → 圜丘坛 → 回音壁 → 斋宫 → 公园西门',
        bestTime: '早上6-8点',
        tips: '早上人少清静',
        estimatedCost: '15元（门票）'
      },
      {
        title: '南锣鼓巷',
        duration: '2小时',
        desc: '北京最古老的街区之一，元朝就已成型。胡同里藏着无数故事，是老北京胡同文化的活化石。',
        img: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800',
        address: '北京市东城区南锣鼓巷',
        detail: '南锣鼓巷全长787米，有众多名人故居和老胡同，是了解北京传统文化的好去处。',
        category: '文化',
        rating: 4,
        activities: ['逛胡同小店', '吃文宇奶酪', '看名人故居', '拍复古照片', '酒吧小坐', '买伴手礼'],
        activitiesDetails: '建议游览路线：从南往北逛\n入口 → 必打卡文宇奶酪 → 特色小店 → 各类咖啡馆酒吧 → 各类小吃 → 伴手礼店',
        bestTime: '傍晚',
        tips: '避开节假日高峰',
        estimatedCost: '免费（街道）'
      },
      {
        title: '什刹海',
        duration: '2-3小时',
        desc: '北京城内最大的湖泊，由前海、后海、西海组成。周边胡同交错，是体验老北京生活的绝佳去处。',
        img: 'https://images.unsplash.com/photo-1537531383496-f4749b8032cf?w=800',
        address: '北京市西城区什刹海前海',
        detail: '什刹海地区有恭王府、宋庆龄故居等名胜，夜晚酒吧街更是热闹非凡。',
        category: '自然',
        rating: 4.5,
        activities: ['银锭桥看日落', '恭王府看福字', '划船游湖', '烟袋斜街逛小店', '酒吧听歌', '吃烤肉季'],
        activitiesDetails: '建议游览路线：\n北海北门 → 什刹海 → 银锭桥 → 恭王府 → 烤肉季吃饭 → 烟袋斜街 → 后海酒吧街',
        bestTime: '傍晚',
        tips: '从南锣鼓巷步行可达',
        estimatedCost: '免费（湖区）'
      },
      {
        title: '798艺术区',
        duration: '3小时',
        desc: '废弃工厂改造的当代艺术区，充满文艺气息。各种艺术展览、咖啡馆、小店，是拍照打卡的好去处。',
        img: 'https://images.unsplash.com/photo-1599571234909-29ed5d1321d6?w=800',
        address: '北京市朝阳区酒仙桥路4号',
        detail: '798艺术区是中国当代艺术的前沿阵地，经常有免费展览开放。',
        category: '文化',
        rating: 4.5,
        activities: ['看免费展览', '拍工业风照片', '咖啡馆发呆', '逛原创小店', '看艺术雕塑', '周末市集'],
        activitiesDetails: '建议游览路线：\n艺术区入口 → 佩斯画廊 → 尤伦斯当代艺术中心 → 蜂巢剧场 → 创意市集（周末）→ 特色咖啡馆',
        bestTime: '周末下午',
        tips: '很多展览免费',
        estimatedCost: '免费（大部分展览）'
      },
      {
        title: '雍和宫',
        duration: '1.5小时',
        desc: '北京最大的藏传佛教寺院，香火鼎盛。藏式建筑精美，还有世界最大的木佛。',
        img: 'https://images.unsplash.com/photo-1508804185872-d7badad00f7d?w=800',
        address: '北京市东城区雍和宫大街12号',
        detail: '雍和宫原为雍正王府，乾隆九年改为寺院，是北京必打卡的寺院。',
        category: '宗教',
        rating: 4.5,
        activities: ['烧香祈福', '看白檀木大佛', '转经筒', '看藏式建筑', '听诵经', '吃素斋'],
        activitiesDetails: '建议游览路线：\n入口 → 昭泰门 → 钟鼓楼 → 雍和宫 → 永佑殿 → 法轮殿 → 万福阁（白檀木大佛）→ 绥成殿',
        bestTime: '上午',
        tips: '初一十五人多',
        estimatedCost: '25元（门票）'
      }
    ]
  },
  '成都': {
    lat: 30.5728,
    lng: 104.0668,
    pois: [
      {
        title: '成都大熊猫繁育研究基地',
        duration: '3-4小时',
        desc: '全球最大的大熊猫保护研究机构，在这里可以近距离观察可爱的大熊猫，了解国宝的生活习性。',
        img: 'https://images.unsplash.com/photo-1564349683136-77e08dba1ef7?w=800',
        address: '成都市成华区熊猫大道1375号',
        detail: '基地占地约106公顷，饲养了100多只大熊猫，是观赏大熊猫的最佳去处。',
        category: '自然',
        rating: 5,
        activities: ['看熊猫吃竹子', '熊猫产房看幼崽', '科普馆学习', '天鹅湖看天鹅', '拍熊猫照片', '买熊猫周边'],
        activitiesDetails: '建议游览路线：\n入口 → 成年熊猫别墅 → 亚成年熊猫别墅 → 熊猫幼儿园 → 熊猫产房 → 科普馆 → 天鹅湖 → 出口\n最佳游览时间：上午9-11点，熊猫最活跃',
        bestTime: '早上9点前',
        tips: '上午熊猫最活跃',
        estimatedCost: '55元（门票）'
      },
      {
        title: '宽窄巷子',
        duration: '2小时',
        desc: '成都最具代表性的历史文化街区，由宽巷子、窄巷子、井巷子三条平行排列的老街组成。喝茶看戏，品地道成都生活。',
        img: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800',
        address: '成都市青羊区长顺街附近',
        detail: '宽窄巷子是清朝时期遗留下来的古街道，如今是网红打卡地。',
        category: '文化',
        rating: 4.5,
        activities: ['喝盖碗茶', '看川剧变脸', '掏耳朵', '吃三大炮', '拍老成都照片', '酒吧小坐'],
        activitiesDetails: '建议游览路线：\n宽巷子 → 窄巷子 → 井巷子\n推荐体验：掏耳朵（宽巷子）→ 喝茶看戏（窄巷子）→ 吃三大炮（井巷子）',
        bestTime: '傍晚',
        tips: '掏耳朵是特色体验',
        estimatedCost: '免费（街道）'
      },
      {
        title: '锦里古街',
        duration: '2小时',
        desc: '西蜀最古老的街道之一，夜景尤其迷人。红灯笼、古建筑、传统小吃，仿佛穿越回三国时代。',
        img: 'https://images.unsplash.com/photo-1598971457999-ca4ef48a9a71?w=800',
        address: '成都市武侯区武侯祠大街231号',
        detail: '锦里紧邻武侯祠，街道全长约550米，是体验成都民俗的好地方。',
        category: '文化',
        rating: 4.5,
        activities: ['拍夜景', '吃各种小吃', '买手工艺品', '看三国文化', '逛特色小店', '喝夜啤酒'],
        activitiesDetails: '建议游览时间：下午4点进 → 逛古街 → 看夜景 → 吃小吃\n推荐美食：糖油果子、担担面、串串香、叶儿粑',
        bestTime: '晚上',
        tips: '夜景更漂亮',
        estimatedCost: '免费（街道）'
      },
      {
        title: '青城山',
        duration: '4-5小时',
        desc: '中国道教发源地之一，天下第五名山，国家5A级旅游景区。前山以道教文化著称，后山是登山洗肺的天然氧吧。',
        img: 'https://images.unsplash.com/photo-1508807526345-15e9b5f4eaff?w=800',
        address: '成都市都江堰市青城山镇',
        detail: '青城山主峰海拔约1260米，古木参天，有"青城天下幽"的美誉。',
        category: '自然',
        rating: 5,
        activities: ['登山看日出', '游前山道观众多', '后山徒步', '看天师洞', '拍清幽竹林', '在半山茶园喝茶'],
        activitiesDetails: '前山游览路线：\n山门 → 雨亭 → 天然图画 → 天师洞 → 朝阳洞 → 上清宫 → 老君阁（山顶）\n后山游览路线：\n泰安古镇 → 飞泉沟 → 翠映湖 → 白云寺',
        bestTime: '夏季',
        tips: '后山人少清幽',
        estimatedCost: '60元（门票）+ 20元（摆渡车）'
      },
      {
        title: '都江堰',
        duration: '2-3小时',
        desc: '世界文化遗产，由李冰父子于公元前256年修建。水利工程至今仍在使用，展示了古人的卓越智慧。',
        img: 'https://images.unsplash.com/photo-1599571234909-29ed5d1321d6?w=800',
        address: '成都市都江堰市城西',
        detail: '都江堰是全世界至今为止年代最久、唯一留存、仍在发挥巨大作用的宏大水利工程。',
        category: '历史',
        rating: 5,
        activities: ['看水利工程', '鱼嘴、宝瓶口、飞沙堰', '登秦堰楼', '走安澜索桥', '看放水大典', '灌县古城'],
        activitiesDetails: '建议游览路线：\n入口 → 卧铁 → 鱼嘴 → 金刚堤 → 安澜索桥 → 飞沙堰 → 宝瓶口 → 秦堰楼 → 二王庙 → 出口',
        bestTime: '春季',
        tips: '建议请讲解',
        estimatedCost: '90元（门票）'
      },
      {
        title: '武侯祠',
        duration: '1-2小时',
        desc: '中国唯一的君臣合祀祠庙，纪念诸葛亮和刘备。三顾祠堂，天下第一祠，感受三国风云。',
        img: 'https://images.unsplash.com/photo-1598971457999-ca4ef48a9a71?w=800',
        address: '成都市武侯区武侯祠大街231号',
        detail: '武侯祠是全国影响最大的三国遗迹博物馆，有"三国圣地"之称。',
        category: '历史',
        rating: 4.5,
        activities: ['看诸葛亮塑像', '读出师表', '逛锦里', '看三国文物', '红墙竹影拍照', '听三国故事'],
        activitiesDetails: '建议游览路线：\n大门 → 唐碑 → 明碑 → 汉昭烈庙 → 武侯祠 → 三义庙 → 诸葛亮殿 → 红墙竹影 → 锦里（隔壁）',
        bestTime: '下午',
        tips: '和锦里一起逛',
        estimatedCost: '50元（门票）'
      },
      {
        title: '杜甫草堂',
        duration: '1.5小时',
        desc: '诗圣杜甫流寓成都时的故居，环境清幽雅致。茅屋故居、大雅堂，感受诗圣的情怀。',
        img: 'https://images.unsplash.com/photo-1508804185872-d7badad00f7d?w=800',
        address: '成都市青羊区青华路37号',
        detail: '杜甫在此居住近四年，创作了240多首诗歌，包括《春夜喜雨》《茅屋为秋风所破歌》等名篇。',
        category: '文化',
        rating: 4.5,
        activities: ['茅屋故居', '读杜甫诗作', '花径红墙拍照', '逛园林', '大雅堂看诗圣', '听讲解'],
        activitiesDetails: '建议游览路线：\n入口 → 大雅堂 → 草堂陈列室 → 茅屋故居 → 花径 → 红墙 → 诗史堂 → 柴门 → 梅园',
        bestTime: '春天',
        tips: '环境清幽适合发呆',
        estimatedCost: '50元（门票）'
      },
      {
        title: '人民公园',
        duration: '2小时',
        desc: '成都最热闹的城市公园，鹤鸣茶社的盖碗茶是成都人生活的缩影。在这里可以感受到最真实的成都。',
        img: 'https://images.unsplash.com/photo-1537531383496-f4749b8032cf?w=800',
        address: '成都市青羊区少城路12号',
        detail: '人民公园始建于1911年，是成都最早的公园，鹤鸣茶社的历史可追溯到百年前。',
        category: '文化',
        rating: 4.5,
        activities: ['喝盖碗茶', '掏耳朵', '看当地人打牌', '划船', '看菊花展（秋季）', '保路运动纪念碑'],
        activitiesDetails: '建议游览节奏：\n上午9点到达 → 鹤鸣茶社喝茶 → 掏耳朵体验 → 逛公园 → 中午附近吃饭',
        bestTime: '下午',
        tips: '体验成都慢生活',
        estimatedCost: '30元（茶水+体验）'
      }
    ]
  },
  '川西': {
    lat: 30.6631,
    lng: 101.0319,
    pois: [
      {
        title: '四姑娘山',
        duration: '1-2天',
        desc: '蜀山之后，东方阿尔卑斯。四座山峰分别象征三位少女，终年积雪，云雾缭绕，是登山爱好者的圣地。',
        img: 'https://images.unsplash.com/photo-1547981609-4b6bfe67ca0b?w=800',
        address: '阿坝藏族羌族自治州小金县四姑娘山镇',
        detail: '四姑娘山主峰海拔6250米，是邛崃山脉的最高峰。',
        category: '自然',
        rating: 5,
        activities: ['长坪沟徒步', '双桥沟观光车', '海子沟看海子', '看日照金山', '登二峰', '拍星空'],
        activitiesDetails: '双桥沟游览（轻松）：\n游客中心 → 阴阳谷 → 人参果坪 → 隆珠错 → 四姑娘山倒影\n长坪沟徒步（深度）：\n游客中心 → 喇嘛寺 → 两河口 → 枯树滩 → 木骡子',
        bestTime: '秋季',
        tips: '高反做好准备，提前服用红景天',
        estimatedCost: '150元（门票）+ 70元（观光车）'
      },
      {
        title: '稻城亚丁',
        duration: '2-3天',
        desc: '蓝色星球上最后一片净土，藏族心中的香格里拉。三怙主神山巍峨耸立，牛奶海、五色海如宝石镶嵌。',
        img: 'https://images.unsplash.com/photo-1583974920247-ce1b4c5c1b2e?w=800',
        address: '甘孜藏族自治州稻城县香格里拉镇',
        detail: '稻城亚丁是国家级自然保护区，被称为"香格里拉之魂"。',
        category: '自然',
        rating: 5,
        activities: ['看三座神山', '牛奶海徒步', '五色海徒步', '冲古寺', '洛绒牛场', '拍星空银河'],
        activitiesDetails: 'Day1：稻城县 → 亚丁村（适应高原）\nDay2：亚丁短线：冲古寺 → 珍珠海（卓玛拉错）\nDay3：亚丁长线：冲古寺 → 洛绒牛场 → 牛奶海 → 五色海\n建议：早上5点出发，抢占最佳观景时间',
        bestTime: '秋季',
        tips: '体力要求高，建议带登山杖和氧气',
        estimatedCost: '150元（门票）+ 120元（观光车）'
      },
      {
        title: '康定情歌风景区',
        duration: '2-3小时',
        desc: '跑马溜溜的山上，一朵溜溜的云。康定情歌诞生于此，木格措湖光山色美不胜收。',
        img: 'https://images.unsplash.com/photo-1547981609-4b6bfe67ca0b?w=800',
        address: '甘孜藏族自治州康定市雅拉乡',
        detail: '康定是甘孜藏族自治州的首府，著名的康定情歌就诞生在这里。',
        category: '自然',
        rating: 4.5,
        activities: ['木格措湖', '七色海', '药池沸泉', '红海草原', '跑马山', '听康定情歌'],
        activitiesDetails: '建议游览路线：\n游客中心 → 木格措（湖光山色）→ 七色海（森林倒影）→ 药池沸泉（泡脚）→ 红海草原（骑马）',
        bestTime: '夏季',
        tips: '海拔较高注意高反',
        estimatedCost: '150元（门票）+ 90元（观光车）'
      },
      {
        title: '海螺沟冰川森林公园',
        duration: '1天',
        desc: '全球同纬度海拔最低的现代冰川，最低处海拔仅2850米。冰川、温泉、森林共存，贡嘎雪山巍峨壮丽。',
        img: 'https://images.unsplash.com/photo-1587974928442-77dc3e0dba72?w=800',
        address: '甘孜藏族自治州泸定县磨西镇',
        detail: '海螺沟是国家5A级旅游景区，拥有亚洲最大的低海拔冰川。',
        category: '自然',
        rating: 5,
        activities: ['看大冰川', '泡温泉', '看贡嘎雪山', '坐缆车', '磨西古镇', '看日照金山'],
        activitiesDetails: '建议游览路线：\n磨西古镇（下午）→ 温泉（晚上）\nDay2：游客中心 → 缆车 → 四号营地 → 大冰川 → 三号营地 → 温泉\n最佳观景时间：早上6-8点看日照金山',
        bestTime: '秋冬',
        tips: '冰川温泉一起体验，记得带泳衣',
        estimatedCost: '160元（门票）+ 70元（观光车）+ 70元（缆车）'
      },
      {
        title: '新都桥',
        duration: '2-3小时',
        desc: '摄影家的天堂，十里长廊风景如画。神奇的光线、金黄的柏杨、蜿蜒的溪流，构成绝美的藏乡画卷。',
        img: 'https://images.unsplash.com/photo-1508807526345-15e9b5f4eaff?w=800',
        address: '甘孜藏族自治州康定市新都桥镇',
        detail: '新都桥是川藏线上的重要驿站，以其美丽的自然风光闻名。',
        category: '自然',
        rating: 4.5,
        activities: ['摄影', '逛藏寨', '看柏杨', '走天路十八弯', '看草原', '拍星空'],
        activitiesDetails: '建议游览时间：下午到达 → 看日落（贡嘎雪山方向）→ 住一晚 → 第二天早上看日出\n必打卡点：\n1. 新都桥观景台（十里画廊）\n2. 居里寺（古老寺庙）\n3. 塔公草原方向（沿途风景）',
        bestTime: '秋季',
        tips: '住一晚看日落日出',
        estimatedCost: '免费（观景点）'
      },
      {
        title: '塔公草原',
        duration: '2-3小时',
        desc: '菩萨最喜欢的地方，塔公寺金顶辉煌，草原辽阔无垠。远处雅拉雪山巍然矗立，藏民转经的身影点缀其间。',
        img: 'https://images.unsplash.com/photo-1508807526345-15e9b5f4eaff?w=800',
        address: '甘孜藏族自治州康定市塔公镇',
        detail: '塔公草原是康巴地区著名的草原，以其壮丽的自然风光和深厚的藏传佛教文化闻名。',
        category: '自然',
        rating: 4.5,
        activities: ['看雅拉雪山', '塔公寺', '草原骑马', '看藏族风情', '拍金顶寺庙', '吃藏餐'],
        activitiesDetails: '建议游览路线：\n塔公寺（金顶寺庙）→ 草原骑马 → 远眺雅拉雪山 → 藏家乐吃藏餐\n可搭配新都桥一起游览',
        bestTime: '夏季',
        tips: '草原温差大，记得带外套',
        estimatedCost: '20元（卫生费）'
      },
      {
        title: '丹巴藏寨',
        duration: '1-2天',
        desc: '中国最美乡村之一，嘉绒藏寨依山而建，碉楼林立，风景如画。甲居藏寨、中路藏寨都是必看。',
        img: 'https://images.unsplash.com/photo-1547981609-4b6bfe67ca0b?w=800',
        address: '甘孜藏族自治州丹巴县',
        detail: '丹巴藏寨是中国最美六大古镇古村之一，有着"千碉之国"的美誉。',
        category: '文化',
        rating: 4.5,
        activities: ['甲居藏寨', '中路藏寨', '梭坡古碉', '看美女', '拍藏寨日出', '吃嘉绒藏餐'],
        activitiesDetails: '建议游览安排：\nDay1：下午到达 → 甲居藏寨（拍摄日落）\nDay2：早起拍日出 → 中路藏寨 → 梭坡古碉群\n最佳拍摄点：甲居藏寨观景台',
        bestTime: '春季梨花',
        tips: '住藏寨体验当地生活',
        estimatedCost: '50元（卫生费）'
      },
      {
        title: '色达五明佛学院',
        duration: '1-2天',
        desc: '世界最大的佛学院，漫山遍野的红房子，壮观震撼。信仰的力量在这里体现得淋漓尽致。',
        img: 'https://images.unsplash.com/photo-1508807526345-15e9b5f4eaff?w=800',
        address: '甘孜藏族自治州色达县洛若镇',
        detail: '色达五明佛学院是世界上最大的藏传佛学院，有超过万名常住僧众。',
        category: '文化',
        rating: 4.5,
        activities: ['看红房子', '转经筒', '听佛法', '拍夜景', '登坛城', '参观讲堂'],
        activitiesDetails: '建议游览路线：\n游客中心 → 坛城（转经筒）→ 山顶观景台（全景观赏）→ 讲堂听辩经 → 红房子区漫步\n夜景最佳拍摄点：山顶观景台（日落后30分钟）',
        bestTime: '四季',
        tips: '尊重当地文化，不要打扰僧人修行',
        estimatedCost: '30元（门票）'
      }
    ]
  },
  '重庆': {
    lat: 29.4316,
    lng: 106.9123,
    pois: [
      {
        title: '洪崖洞',
        duration: '2-3小时',
        desc: '现实版千与千寻，吊脚楼建筑群的典范。依山就势而建，11层楼高落差，夜景尤其壮观。',
        img: 'https://images.unsplash.com/photo-1598887142487-3c854d51eabb?w=800',
        address: '重庆市渝中区嘉陵江滨江路88号',
        detail: '洪崖洞是重庆最热门的景点之一，夜晚灯火璀璨，非常适合摄影。',
        category: '景观',
        rating: 5,
        activities: ['拍夜景', '看吊脚楼', '千厮桥拍照', '看两江交汇', '吃火锅', '逛小店'],
        activitiesDetails: '建议游览时间：下午5点到达 → 看白天景色 → 等天黑拍夜景（7-8点最佳）\n拍摄点：\n1. 千厮门大桥上拍全景\n2. 洪崖洞1楼马路边仰拍\n3. 对岸大剧院拍倒影',
        bestTime: '晚上',
        tips: '8点前到达抢占最佳机位',
        estimatedCost: '免费（洪崖洞）'
      },
      {
        title: '解放碑',
        duration: '2小时',
        desc: '重庆地标，中国唯一的一座抗日战争胜利纪念碑。周边商圈繁华，是重庆最著名的商业中心。',
        img: 'https://images.unsplash.com/photo-1537531383496-f4749b8032cf?w=800',
        address: '重庆市渝中区解放碑商圈',
        detail: '解放碑是重庆的标志建筑，见证了重庆的历史变迁。',
        category: '地标',
        rating: 4.5,
        activities: ['拍照打卡', '逛商场', '吃美食', '看美女', '八一路小吃街', '拍夜景'],
        activitiesDetails: '建议游览路线：\n解放碑拍照 → 八一路好吃街（午餐）→ 八一广场/重百 → 得意世界 → 洪崖洞（傍晚）',
        bestTime: '傍晚',
        tips: '重庆最繁华的商业区',
        estimatedCost: '免费'
      },
      {
        title: '长江索道',
        duration: '1小时',
        desc: '山城空中巴士，乘坐过江索道可以俯瞰两江四岸风光。《疯狂的石头》取景地，必打卡体验。',
        img: 'https://images.unsplash.com/photo-1599405514529-23b8162b1c53?w=800',
        address: '重庆市渝中区新华路151号',
        detail: '长江索道是重庆的特色交通工具，已有30多年的历史。',
        category: '体验',
        rating: 4.5,
        activities: ['坐索道过江', '看两岸风光', '拍两岸夜景', '体会重庆3D', '拍抖音', '从索道看洪崖洞'],
        activitiesDetails: '建议体验方式：\n1. 乘车上行（人多）→ 车厢观景\n2. 步行上山（人少）→ 拍空镜头\n最佳体验：傍晚时分，感受两江夜景',
        bestTime: '傍晚',
        tips: '建议傍晚去，单程20元，往返30元',
        estimatedCost: '20元（单程）'
      },
      {
        title: '磁器口古镇',
        duration: '2-3小时',
        desc: '重庆古城缩影，明清时期繁华的码头商埠。吊脚楼、茶馆、小吃，手工酸辣粉和陈麻花是必尝美食。',
        img: 'https://images.unsplash.com/photo-1547981609-4b6bfe67ca0b?w=800',
        address: '重庆市沙坪坝区磁南街',
        detail: '磁器口有"小重庆"之称，是体验重庆老码头文化的好地方。',
        category: '文化',
        rating: 4.5,
        activities: ['吃陈麻花', '手工酸辣粉', '逛古镇', '看江景', '宝轮寺', '买土特产'],
        activitiesDetails: '建议游览节奏：\n主街逛吃（人流大）→ 后街小巷（清静）→ 宝轮寺 → 茶馆喝茶\n必吃推荐：\n1. 陈麻花（现炸）\n2. 手工酸辣粉\n3. 糍粑\n4. 毛血旺',
        bestTime: '下午',
        tips: '避开节假日，早上9点最佳',
        estimatedCost: '免费（古镇）'
      },
      {
        title: '李子坝轻轨站',
        duration: '1小时',
        desc: '网红打卡地，轻轨穿楼而过的奇特景象，是重庆立体城市的最佳诠释。',
        img: 'https://images.unsplash.com/photo-1508807526345-15e9b5f4eaff?w=800',
        address: '重庆市渝中区李子坝正街',
        detail: '李子坝站是重庆轨道交通2号线的一个站，因穿楼而过成为网红打卡点。',
        category: '地标',
        rating: 4,
        activities: ['看轻轨穿楼', '拍视频', '李子坝观景台', '坐轻轨体验', '看立体交通', '拍网红照'],
        activitiesDetails: '建议游览方式：\n1. 轻轨上体验穿楼（2号线）\n2. 楼下观景台拍视频\n3. 观景台下方仰拍\n最佳拍摄：轻轨进站瞬间',
        bestTime: '白天',
        tips: '观景台视角最好',
        estimatedCost: '免费'
      },
      {
        title: '南山一棵树',
        duration: '1-2小时',
        desc: '观赏重庆夜景的最佳地点，站在观景台上，渝中半岛璀璨夜景尽收眼底。',
        img: 'https://images.unsplash.com/photo-1537531383496-f4749b8032cf?w=800',
        address: '重庆市南岸区南山风景区',
        detail: '一棵树观景台是重庆夜景的最佳观赏点之一，视野开阔。',
        category: '景观',
        rating: 4.5,
        activities: ['看夜景', '登观景台', '拍全景', '吃泉水鸡', '逛南山', '看日出'],
        activitiesDetails: '建议游览时间：\n下午4点上山 → 南山植物园 → 6点半到一棵树观景台占位 → 等天黑拍夜景\n观景台日落后30分钟为最佳拍摄时间',
        bestTime: '晚上',
        tips: '7点半到刚好，旺季提前占位',
        estimatedCost: '30元（观景台）'
      },
      {
        title: '武隆天生三桥',
        duration: '3-4小时',
        desc: '世界自然遗产，鬼斧神工的天生桥群。天龙桥、青龙桥、黑龙桥，《变形金刚4》取景地。',
        img: 'https://images.unsplash.com/photo-1508804185872-d7badad00f7d?w=800',
        address: '重庆市武隆区仙女山镇',
        detail: '天生三桥是世界自然遗产，是中国南方喀斯特地貌的典型代表。',
        category: '自然',
        rating: 5,
        activities: ['看天龙桥', '黑龙桥', '青龙桥', '变形金刚取景地', '天福官驿', '坐电梯'],
        activitiesDetails: '建议游览路线：\n游客中心 → 观光电梯下行 → 天龙桥 → 天福官驿 → 青龙桥 → 黑龙桥 → 观光电梯上行\n游览时间约3小时',
        bestTime: '春季',
        tips: '需要大半天时间，建议早上去',
        estimatedCost: '125元（门票）+ 40元（电梯）+ 60元（摆渡车）'
      },
      {
        title: '大足石刻',
        duration: '2-3小时',
        desc: '世界文化遗产，中国晚期石窟艺术的代表作。宝顶山石刻精美绝伦，各种造像栩栩如生。',
        img: 'https://images.unsplash.com/photo-1599571234909-29ed5d1321d6?w=800',
        address: '重庆市大足区宝顶镇',
        detail: '大足石刻始建于唐永徽年间，历经五代至南宋，是中国石窟艺术的巅峰之作。',
        category: '历史',
        rating: 5,
        activities: ['宝顶山石刻', '千手观音', '看卧佛', '六道轮回图', '北山石刻', '听讲解'],
        activitiesDetails: '建议游览安排：\n宝顶山（主景区，2小时）：大佛湾 → 宝顶山石刻精华\n北山（备选，1小时）：夜游模式开放\n必看：千手观音（修复后金碧辉煌）、六道轮回图、卧佛',
        bestTime: '春秋季',
        tips: '一定要请讲解',
        estimatedCost: '115元（宝顶山）+ 70元（北山）'
      }
    ]
  },
  '西安': {
    lat: 34.2619,
    lng: 108.9463,
    pois: [
      {
        title: '秦始皇兵马俑',
        duration: '3-4小时',
        desc: '世界第八大奇迹，20世纪最伟大的考古发现之一。三个兵马俑坑陶俑栩栩如生，气势恢宏。',
        img: 'https://images.unsplash.com/photo-1508804185872-d7badad00f7d?w=800',
        address: '西安市临潼区秦始皇帝陵博物院',
        detail: '兵马俑坑是秦始皇陵的陪葬坑，被誉为"世界第八大奇迹"。',
        category: '历史',
        rating: 5,
        activities: ['看一号坑', '二号坑', '三号坑', '看铜车马', '听讲解', '拍震撼照片'],
        activitiesDetails: '建议游览顺序：\n1号坑（最大最震撼）→ 3号坑（指挥所）→ 2号坑（精华）→ 铜车马展厅\n游览时间：建议3-4小时\n一定要请导游或租讲解器',
        bestTime: '上午',
        tips: '请讲解很有必要',
        estimatedCost: '120元（门票）'
      },
      {
        title: '大雁塔',
        duration: '2小时',
        desc: '唐代古塔，玄奘译经之地。塔高64米，七层宝塔巍然耸立，是西安的标志性建筑之一。',
        img: 'https://images.unsplash.com/photo-1547981609-4b6bfe67ca0b?w=800',
        address: '西安市雁塔区大雁塔街道',
        detail: '大雁塔始建于唐永徽三年（652年），是玄奘法师为保存从印度带回的经卷而建。',
        category: '历史',
        rating: 5,
        activities: ['登塔远眺', '大唐不夜城', '大慈恩寺', '北广场音乐喷泉', '拍夜景', '看玄奘像'],
        activitiesDetails: '建议游览安排：\n下午4点：大慈恩寺 → 登大雁塔（看日落）\n晚上7点：大唐不夜城 → 看音乐喷泉\n注：登塔需额外买票（25元）',
        bestTime: '傍晚',
        tips: '夜景更好看',
        estimatedCost: '40元（大慈恩寺）+ 25元（登塔）'
      },
      {
        title: '西安城墙',
        duration: '2-3小时',
        desc: '中国现存最完整的古代城垣，城墙围合西安古城一周。租一辆自行车，骑行城墙，俯瞰古城风光。',
        img: 'https://images.unsplash.com/photo-1599571234909-29ed5d1321d6?w=800',
        address: '西安市碑林区南大街',
        detail: '西安城墙全长约14公里，是世界上现存规模最大、保存最完整的古代城垣。',
        category: '历史',
        rating: 5,
        activities: ['骑自行车环城墙', '步行', '租电动车', '看夕阳', '登敌楼', '拍城景'],
        activitiesDetails: '推荐体验方式：\n1. 骑自行车（1.5-2小时）：南门租借，60元/2小时\n2. 步行一段（1小时）：南门 → 东门\n最佳时段：下午4点租车上城，看日落',
        bestTime: '下午4点后',
        tips: '傍晚去看日落',
        estimatedCost: '54元（门票）+ 60元（自行车）'
      },
      {
        title: '回民街',
        duration: '2小时',
        desc: '西安特色美食街区，品尝牛羊肉泡馍、凉皮、肉夹馍、biangbiang面等西安美食。',
        img: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=800',
        address: '西安市莲湖区北院门街道',
        detail: '回民街是西安著名的美食一条街，有500多年的历史。',
        category: '美食',
        rating: 4.5,
        activities: ['吃泡馍', '肉夹馍', '凉皮', 'biangbiang面', '甑糕', '羊肉串', '逛夜市'],
        activitiesDetails: '必吃推荐：\n1. 老孙家/同盛祥泡馍（正宗）\n2. 贾三灌汤包\n3. 东南亚甑糕\n4. 定家小酥肉\n5. 花奶奶酸梅汤\n建议：从北院门进，主街吃小吃，侧巷找正餐',
        bestTime: '晚上',
        tips: '注意人多看好财物',
        estimatedCost: '50-100元（美食）'
      },
      {
        title: '华清宫',
        duration: '2-3小时',
        desc: '唐明皇与杨贵妃的爱情故事发生地。周幽王烽火戏诸侯的历史也在这里，实景演出《长恨歌》震撼心灵。',
        img: 'https://images.unsplash.com/photo-1598971457999-ca4ef48a9a71?w=800',
        address: '西安市临潼区华清路38号',
        detail: '华清宫是唐代皇家温泉宫殿，唐玄宗和杨贵妃曾在此度过美好的时光。',
        category: '历史',
        rating: 4.5,
        activities: ['看汤池遗址', '贵妃像', '看长恨歌演出', '登骊山', '兵谏亭', '看九龙湖'],
        activitiesDetails: '建议游览安排：\n华清宫（2小时）→ 骊山（1小时）→《长恨歌》演出（晚上）\n注：《长恨歌》是晚上演出，非常震撼，值得一看',
        bestTime: '白天',
        tips: '长恨歌演出必看',
        estimatedCost: '120元（门票）+ 268元（长恨歌）'
      },
      {
        title: '大唐不夜城',
        duration: '2-3小时',
        desc: '重现大唐盛世繁华的商业步行街，不倒翁小姐姐走红之地。夜幕降临，华灯初上，仿佛穿越回盛唐。',
        img: 'https://images.unsplash.com/photo-1598971457999-ca4ef48a9a71?w=800',
        address: '西安市雁塔区慈恩路',
        detail: '大唐不夜城以盛唐文化为背景，是西安夜经济的代表。',
        category: '文化',
        rating: 4.5,
        activities: ['看不倒翁', '拍夜景', '看演出', '逛唐市', '拍抖音', '看雕塑'],
        activitiesDetails: '建议游览时间：晚上7点后\n不可错过：\n1. 不倒翁表演（每晚7:30/8:30）\n2. 各类行为艺术表演\n3. 灯光秀（每整点）\n4. 玄奘雕塑群夜景',
        bestTime: '晚上',
        tips: '7点后灯光亮起',
        estimatedCost: '免费'
      },
      {
        title: '陕西历史博物馆',
        duration: '3-4小时',
        desc: '陕西历史博物馆是中国第一座大型现代化国家级博物馆，馆藏文物37万余件，被誉为"古都明珠、华夏宝库"。',
        img: 'https://images.unsplash.com/photo-1508804185872-d7badad00f7d?w=800',
        address: '西安市雁塔区小寨东路91号',
        detail: '陕博馆藏文物上起远古人类使用的简单石器，下至1840年前社会生活中的各类器物，时间跨度长达一百多万年。',
        category: '历史',
        rating: 5,
        activities: ['看镇馆之宝', '唐代壁画馆', '逛常设展览', '听讲解', '拍文物', '看青铜器'],
        activitiesDetails: '建议游览安排：\n提前预约 → 免费票进馆 → 讲解器租借 → 常设展览（2小时）→ 唐代壁画馆（另收费）\n镇馆之宝：兽首玛瑙杯、皇后玉玺、鎏金舞马衔杯银壶',
        bestTime: '上午',
        tips: '提前预约免费票',
        estimatedCost: '免费（基础展）+ 300元（壁画馆）'
      },
      {
        title: '小雁塔',
        duration: '1.5小时',
        desc: '西安另一座唐代古塔，环境清幽雅致。西安博物院就在旁边，逛起来很方便。',
        img: 'https://images.unsplash.com/photo-1508804185872-d7badad00f7d?w=800',
        address: '西安市碑林区友谊西路72号',
        detail: '小雁塔始建于唐景龙年间，是为了存放义净法师带回的经卷而建。',
        category: '历史',
        rating: 4,
        activities: ['登小雁塔', '逛西安博物院', '看荐福寺', '古建拍照', '看唐代文物', '幽静园林'],
        activitiesDetails: '建议游览安排：\n西安博物院（1小时）→ 小雁塔 → 荐福寺\n优点是人少清静，比大雁塔更适合慢慢逛',
        bestTime: '上午',
        tips: '人少清静',
        estimatedCost: '免费（需预约）'
      }
    ]
  },
  '宜宾': {
    lat: 28.7512,
    lng: 104.6218,
    pois: [
      {
        title: '蜀南竹海',
        duration: '4-5小时',
        desc: '中国最美十大森林之一，7万余亩竹林铺陈开来，竹波万里。电影《卧虎藏龙》取景地，翡翠长廊如诗如画。',
        img: 'https://images.unsplash.com/photo-1587974928442-77dc3e0dba72?w=800',
        address: '宜宾市长宁县竹海镇',
        detail: '蜀南竹海总面积约120平方公里，有"中国最美十大森林"之称。',
        category: '自然',
        rating: 5,
        activities: ['翡翠长廊拍照', '七彩飞瀑看瀑布', '仙寓洞看风光', '海中海划船', '竹海中用餐', '龙吟寺看全景'],
        activitiesDetails: '建议游览路线：\nDay1：西大门 → 翡翠长廊 → 观云亭 → 瀑布群\nDay2：仙寓洞 → 海中海（划船）→ 龙吟寺（索道）\n必玩：竹筏游海中海（40元/小时）',
        bestTime: '夏季',
        tips: '必坐索道',
        estimatedCost: '100元（门票）+ 60元（观光车）'
      },
      {
        title: '李庄古镇',
        duration: '2-3小时',
        desc: '国家级历史文化名镇，长江上游保存最完好的古镇之一。旋螺殿、慧光寺古朴庄严，抗战时期曾是同济大学迁建地。',
        img: 'https://images.unsplash.com/photo-1547981609-4b6bfe67ca0b?w=800',
        address: '宜宾市翠屏区李庄镇',
        detail: '李庄镇素有"万里长江第一古镇"之称，保存了大量明清古建筑。',
        category: '历史',
        rating: 4.5,
        activities: ['吃李庄白肉', '逛古镇', '看旋螺殿', '同济大学校史', '羊街古巷', '张家祠'],
        activitiesDetails: '建议游览节奏：\n中午到达 → 吃李庄白肉（必吃）→ 逛古镇（2小时）→ 旋螺殿 → 同济大学旧址\n推荐美食：李庄白肉（薄如蝉翼，蘸料绝了）',
        bestTime: '下午',
        tips: '李庄白肉是必吃',
        estimatedCost: '免费（古镇）'
      },
      {
        title: '五粮液酒文化博览馆',
        duration: '2小时',
        desc: '了解中国酒文化，参观五粮液酿造工艺，品味千年酒文化。酒文化与现代工业完美融合的典范。',
        img: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=800',
        address: '宜宾市翠屏区岷江新区',
        detail: '五粮液是中国著名白酒品牌，博览馆展示了其悠久的历史和独特的酿造工艺。',
        category: '文化',
        rating: 4,
        activities: ['看酿造工艺', '酒圣山拍照', '尝五粮液酒', '买原浆酒', '酒文化博物馆', '五粮液酒厂参观'],
        activitiesDetails: '建议游览安排：\n酒文化博览馆（1小时）→ 酒圣山观景 → 品尝五粮液\n注：买酒比市价便宜，可以带几瓶回去',
        bestTime: '上午',
        tips: '买酒比市价便宜',
        estimatedCost: '30元（讲解费）'
      },
      {
        title: '兴文石海',
        duration: '3-4小时',
        desc: '喀斯特地貌奇观，地表石海与地下溶洞交相辉映。石林、石海、石洞构成了独特的喀斯特景观。',
        img: 'https://images.unsplash.com/photo-1508804185872-d7badad00f7d?w=800',
        address: '宜宾市兴文县石海镇',
        detail: '石海洞乡是世界地质公园，以其独特的喀斯特地貌闻名于世。',
        category: '自然',
        rating: 4.5,
        activities: ['看地表石海', '天坑观光', '溶洞探险', '僰人悬棺', '石林迷宫', '苗族风情'],
        activitiesDetails: '建议游览路线：\n石海景区（地表石林）→ 天坑（天下奇观）→ 溶洞（钟乳石）\n建议请导游讲解僰人悬棺的历史',
        bestTime: '春秋季',
        tips: '穿舒适鞋子',
        estimatedCost: '80元（门票）+ 40元（交通）'
      },
      {
        title: '夕佳山民居',
        duration: '1.5小时',
        desc: '保存完好的明清古建筑群，四川民居的精华代表。园林布局精巧，雕刻艺术精湛，被誉为中国古民居建筑活化石。',
        img: 'https://images.unsplash.com/photo-1528164344705-47542687000d?w=800',
        address: '宜宾市江安县夕佳山镇',
        detail: '夕佳山民居是全国重点文物保护单位，是研究川南民居建筑的重要实物资料。',
        category: '历史',
        rating: 4,
        activities: ['看古建筑', '观石刻木雕', '逛私家园林', '了解川南民俗', '拍古风照片', '参观民俗馆'],
        activitiesDetails: '建议游览时间：1-2小时\n重点参观：\n1. 四重院落布局\n2. 精美木雕门窗\n3. 园林假山\n建议请讲解了解建筑背后的故事',
        bestTime: '上午',
        tips: '建议请讲解',
        estimatedCost: '40元（门票）'
      },
      {
        title: '流杯池公园',
        duration: '1小时',
        desc: '宜宾历史文化名园，黄庭坚贬谪宜宾时开凿。流杯亭、山谷祠，感受文人雅韵。',
        img: 'https://images.unsplash.com/photo-1587974928442-77dc3e0dba72?w=800',
        address: '宜宾市翠屏区岷江东路',
        detail: '黄庭坚是北宋著名诗人、书法家，流杯池是他在宜宾留下的文化遗迹。',
        category: '文化',
        rating: 4,
        activities: ['流杯池怀古', '山谷祠', '黄庭坚书法', '逛公园', '看石刻', '品茶'],
        activitiesDetails: '建议游览时间：1小时\n主要看点：\n1. 流杯池（黄庭坚遗迹）\n2. 石刻书法\n3. 吊黄楼\n适合拍照和了解宜宾历史文化',
        bestTime: '下午',
        tips: '安静清幽',
        estimatedCost: '免费'
      }
    ]
  }
}

const cityCoords = {
  '北京': { lat: 39.9042, lng: 116.4074 },
  '成都': { lat: 30.5728, lng: 104.0668 },
  '宜宾': { lat: 28.7512, lng: 104.6218 },
  '川西': { lat: 30.6631, lng: 101.0319 },
  '重庆': { lat: 29.4316, lng: 106.9123 },
  '西安': { lat: 34.2619, lng: 108.9463 }
}

const calculateDistance = (lat1, lng1, lat2, lng2) => {
  const R = 6371
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLng = (lng2 - lng1) * Math.PI / 180
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng/2) * Math.sin(dLng/2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
  return Math.round(R * c)
}

const getDayForPOI = (index, poiCount, days) => {
  const itemsPerDay = Math.ceil(poiCount / days)
  return Math.floor(index / itemsPerDay) + 1
}

const matchCity = (inputCity) => {
  if (!inputCity || !inputCity.trim()) return null

  const input = inputCity.trim()
  const cities = Object.keys(locationDatabase)

  for (let city of cities) {
    if (city === input) return city
    if (city.includes(input)) return city
    if (input.includes(city)) return city
  }

  const aliasMap = {
    '川': '川西', '四川西部': '川西', '西': '西安', '渝': '重庆', '蓉': '成都', '青城': '成都'
  }

  return aliasMap[input] || null
}

const generateTrip = async (departure, destination, days, budget, userRequest = '') => {
  const matchedDeparture = matchCity(departure) || '成都'
  const matchedDest = matchCity(destination) || '成都'

  const destData = locationDatabase[matchedDest] || locationDatabase['成都']

  const departureCoords = cityCoords[matchedDeparture] || cityCoords['成都']
  const destCoords = cityCoords[matchedDest] || cityCoords['成都']

  const distance = calculateDistance(
    departureCoords.lat, departureCoords.lng,
    destCoords.lat, destCoords.lng
  )

  const basePoiCount = Math.min(Math.max(Math.floor(days * 2), 5), Math.min(destData.pois.length, 8))

  let selectedPois = [...destData.pois].sort((a, b) => b.rating - a.rating).slice(0, basePoiCount)

  selectedPois = selectedPois.sort((a, b) => {
    const categoryOrder = { '地标': 1, '自然': 2, '历史': 3, '文化': 4, '宗教': 5, '美食': 6, '娱乐': 7, '购物': 8 }
    return (categoryOrder[a.category] || 9) - (categoryOrder[b.category] || 9)
  })

  const itinerary = selectedPois.map((poi, index) => ({
    id: index + 1,
    day: getDayForPOI(index, selectedPois.length, days),
    title: poi.title,
    duration: poi.duration,
    description: poi.desc,
    img: poi.img,
    image: poi.img,
    address: poi.address,
    detail: poi.detail,
    category: poi.category,
    rating: poi.rating,
    activities: poi.activities,
    activitiesDetails: poi.activitiesDetails,
    bestTime: poi.bestTime,
    tips: poi.tips,
    estimatedCost: poi.estimatedCost,
    location: {
      lat: destCoords.lat + (index * 0.015) - (selectedPois.length * 0.0075),
      lng: destCoords.lng + (Math.random() - 0.5) * 0.04,
      name: poi.title,
      address: poi.address
    }
  }))

  const mockData = {
    success: true,
    data: {
      title: `${matchedDeparture} → ${matchedDest} ${days}日自由行`,
      subtitle: `${matchedDest}深度游 · ${days}天${selectedPois.length}个精选目的地`,
      itinerary: itinerary,
      route: {
        departure: {
          name: matchedDeparture,
          lat: departureCoords.lat,
          lng: departureCoords.lng
        },
        destination: {
          name: matchedDest,
          lat: destCoords.lat,
          lng: destCoords.lng
        },
        distance: `约${distance}公里`,
        duration: `约${Math.round(distance / 80)}小时车程`,
        recommendedTransport: distance < 300 ? '自驾/高铁' : distance < 1000 ? '高铁/动车' : '飞机'
      },
      tips: [
        '自由行建议提前规划好交通和住宿',
        '可根据当天情况灵活调整行程',
        '每个景点多预留时间深度体验',
        '建议下载离线地图以防万一'
      ]
    }
  }

  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(mockData)
    }, 2000)
  })
}

const searchLocation = async (keyword) => {
  const allCities = Object.keys(locationDatabase)
  const matched = allCities.filter(city =>
    city.includes(keyword) || keyword.includes(city)
  )

  return matched.map(name => {
    const data = locationDatabase[name]
    return { name, lat: data.lat, lng: data.lng }
  })
}

const restaurantDatabase = {
  '北京': [
    { name: '全聚德烤鸭店', rating: '4.8', type: '北京菜', address: '东城区前门大街30号', lat: 39.9042, lng: 116.4074, image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400', price: '150-200元', isSpicy: false, isPorkFree: true },
    { name: '东来顺火锅', rating: '4.7', type: '涮羊肉', address: '东城区南锣鼓巷54号', lat: 39.9234, lng: 116.4083, image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400', price: '100-150元', isSpicy: false, isPorkFree: true },
    { name: '便宜坊烤鸭', rating: '4.6', type: '北京菜', address: '崇文区崇文门外大街16号', lat: 39.8732, lng: 116.4273, image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400', price: '100-150元', isSpicy: false, isPorkFree: true },
    { name: '九门轩涮肉', rating: '4.7', type: '老北京涮肉', address: '西城区护国寺街52号', lat: 39.9234, lng: 116.3783, image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400', price: '80-120元', isSpicy: false, isPorkFree: true },
    { name: '峨眉酒家', rating: '4.8', type: '川菜', address: '西城区月坛南街30号', lat: 39.9134, lng: 116.4683, image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400', price: '80-120元', isSpicy: true, isPorkFree: false }
  ],
  '上海': [
    { name: '南翔小笼包', rating: '4.8', type: '本帮菜', address: '黄浦区豫园路98号', lat: 31.2275, lng: 121.4901, image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400', price: '50-80元', isSpicy: false, isPorkFree: false },
    { name: '上海老饭店', rating: '4.7', type: '本帮菜', address: '黄浦区福佑路288号', lat: 31.2312, lng: 121.4735, image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400', price: '100-150元', isSpicy: false, isPorkFree: false },
    { name: '绿波廊', rating: '4.6', type: '本帮菜', address: '黄浦区豫园路125号', lat: 31.2288, lng: 121.4898, image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400', price: '150-200元', isSpicy: false, isPorkFree: false },
    { name: '上海1号私房菜', rating: '4.7', type: '私房菜', address: '静安区南京西路1266号', lat: 31.2275, lng: 121.4535, image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400', price: '200-300元', isSpicy: false, isPorkFree: true },
    { name: '沈大成', rating: '4.5', type: '本帮小吃', address: '黄浦区南京东路353号', lat: 31.2375, lng: 121.4735, image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400', price: '30-50元', isSpicy: false, isPorkFree: false }
  ],
  '成都': [
    { name: '小龙坎火锅', rating: '4.9', type: '火锅', address: '锦江区春熙路群光广场8楼', lat: 30.6587, lng: 104.0821, image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400', price: '80-120元', isSpicy: true, isPorkFree: false },
    { name: '玉林串串香', rating: '4.7', type: '串串香', address: '武侯区玉林路30号', lat: 30.6412, lng: 104.0532, image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400', price: '50-80元', isSpicy: true, isPorkFree: false },
    { name: '巴蜀大宅门', rating: '4.6', type: '川菜', address: '青羊区宽窄巷子对面', lat: 30.6598, lng: 104.0542, image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400', price: '80-120元', isSpicy: true, isPorkFree: false },
    { name: '红杏酒家', rating: '4.8', type: '川菜', address: '锦江区红星路一段35号', lat: 30.6687, lng: 104.0921, image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400', price: '80-100元', isSpicy: false, isPorkFree: true },
    { name: '陈麻婆豆腐', rating: '4.7', type: '川菜', address: '青羊区西玉龙街197号', lat: 30.6687, lng: 104.0621, image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400', price: '60-80元', isSpicy: true, isPorkFree: false },
    { name: '蜀大侠火锅', rating: '4.8', type: '火锅', address: '武侯区科华北路36号', lat: 30.6287, lng: 104.0721, image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400', price: '80-120元', isSpicy: true, isPorkFree: false }
  ],
  '川西': [
    { name: '康定情寨', rating: '4.7', type: '藏餐', address: '康定市溜溜城商业街', lat: 30.0468, lng: 101.9651, image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400', price: '60-100元', isSpicy: false, isPorkFree: true },
    { name: '高原牦牛汤锅', rating: '4.8', type: '藏餐', address: '康定市新都桥镇', lat: 30.0438, lng: 101.9123, image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400', price: '80-120元', isSpicy: false, isPorkFree: true },
    { name: '雅拉雪山庄', rating: '4.6', type: '川菜', address: '康定市雅拉乡', lat: 30.1523, lng: 101.9234, image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400', price: '60-80元', isSpicy: false, isPorkFree: true },
    { name: '塔公藏餐', rating: '4.5', type: '藏餐', address: '康定市塔公镇', lat: 30.1823, lng: 101.9434, image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400', price: '50-80元', isSpicy: false, isPorkFree: true }
  ],
  '宜宾': [
    { name: '宜宾燃面馆', rating: '4.8', type: '川菜', address: '翠屏区中山街45号', lat: 28.7512, lng: 104.6218, image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400', price: '20-30元', isSpicy: true, isPorkFree: false },
    { name: '李庄白肉馆', rating: '4.7', type: '川菜', address: '翠屏区李庄镇政府旁', lat: 28.7823, lng: 104.6542, image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400', price: '50-80元', isSpicy: false, isPorkFree: true },
    { name: '竹海山庄', rating: '4.6', type: '农家菜', address: '长宁县竹海镇景区内', lat: 28.4234, lng: 104.9234, image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400', price: '60-100元', isSpicy: false, isPorkFree: true },
    { name: '沙河板鸭', rating: '4.5', type: '宜宾菜', address: '翠屏区沙河镇', lat: 28.7534, lng: 104.5834, image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400', price: '40-60元', isSpicy: false, isPorkFree: false }
  ],
  '重庆': [
    { name: '珮姐老火锅', rating: '4.9', type: '火锅', address: '渝中区解放碑民权路28号', lat: 29.5589, lng: 106.5785, image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400', price: '80-120元', isSpicy: true, isPorkFree: false },
    { name: '重庆小面50强', rating: '4.7', type: '小面', address: '渝中区解放碑较场口', lat: 29.5542, lng: 106.5742, image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400', price: '15-25元', isSpicy: true, isPorkFree: false },
    { name: '磁器口麻花', rating: '4.6', type: '小吃', address: '沙坪坝区磁器口古镇', lat: 29.5834, lng: 106.4523, image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400', price: '20-30元', isSpicy: false, isPorkFree: false },
    { name: '老五一火锅', rating: '4.8', type: '火锅', address: '江北区洋河路21号', lat: 29.5789, lng: 106.5285, image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400', price: '80-120元', isSpicy: true, isPorkFree: false }
  ],
  '西安': [
    { name: '老孙家泡馍', rating: '4.8', type: '泡馍', address: '莲湖区北院门86号', lat: 34.2659, lng: 108.9423, image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400', price: '30-50元', isSpicy: false, isPorkFree: false },
    { name: '同盛祥泡馍', rating: '4.7', type: '泡馍', address: '碑林区钟楼西大街', lat: 34.2623, lng: 108.9423, image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400', price: '30-50元', isSpicy: false, isPorkFree: false },
    { name: '春发生葫芦头', rating: '4.6', type: '陕菜', address: '莲湖区南院门25号', lat: 34.2534, lng: 108.9342, image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400', price: '30-50元', isSpicy: false, isPorkFree: false },
    { name: '西安饭庄', rating: '4.7', type: '陕菜', address: '新城区东大街354号', lat: 34.2734, lng: 108.9623, image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400', price: '60-100元', isSpicy: false, isPorkFree: true },
    { name: '长安大排档', rating: '4.6', type: '陕菜', address: '雁塔区小寨赛格国际6楼', lat: 34.2234, lng: 108.9523, image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400', price: '60-80元', isSpicy: false, isPorkFree: true }
  ]
}

const getRestaurantDatabase = (cityName) => {
  return restaurantDatabase[cityName] || restaurantDatabase['成都']
}

const filterRestaurants = (cityName, options = {}) => {
  const { isSpicy, isPorkFree, maxPrice } = options
  let restaurants = getRestaurantDatabase(cityName)

  if (isSpicy === false) {
    restaurants = restaurants.filter(r => !r.isSpicy)
  }
  if (isPorkFree) {
    restaurants = restaurants.filter(r => r.isPorkFree)
  }
  if (maxPrice) {
    restaurants = restaurants.filter(r => {
      const price = parseInt(r.price.split('-')[0])
      return price <= maxPrice
    })
  }

  return restaurants
}

module.exports = {
  request,
  generateTrip,
  searchLocation,
  locationDatabase,
  getRestaurantDatabase,
  filterRestaurants
}