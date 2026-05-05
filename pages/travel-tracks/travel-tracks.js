const app = getApp()

const avatarColors = [
  ['#B8A8D8', '#E8B8CD', '#A8D8CE'],
  ['#D4A5D4', '#F5D5E0', '#C5E8E0'],
  ['#E0C0D0', '#F0D8E0', '#D0E0E8'],
  ['#D8C0E0', '#E8D0F0', '#C8E0D8'],
  ['#C8B0D8', '#E0C8E8', '#B8D8D0'],
]

const cuteAvatars = [
  'https://api.dicebear.com/7.x/bottts-neutral/png?seed=travel1&backgroundColor=b8a8d8',
  'https://api.dicebear.com/7.x/bottts-neutral/png?seed=travel2&backgroundColor=e8b8cd',
  'https://api.dicebear.com/7.x/bottts-neutral/png?seed=travel3&backgroundColor=a8d8ce',
  'https://api.dicebear.com/7.x/avataaars/png?seed=travel4&backgroundColor=b8a8d8',
  'https://api.dicebear.com/7.x/avataaars/png?seed=travel5&backgroundColor=e8b8cd',
  'https://api.dicebear.com/7.x/lorelei/png?seed=travel6&backgroundColor=a8d8ce',
  'https://api.dicebear.com/7.x/micah/png?seed=travel7&backgroundColor=b8a8d8',
  'https://api.dicebear.com/7.x/miniavs/png?seed=travel8&backgroundColor=e8b8cd',
]

const mottos = [
  '旅行是一种生活方式',
  '在路上，遇见更好的自己',
  '用脚步丈量世界',
  '旅行是最好的教育',
  '世界那么大，我想去看看',
  '每一程都是新的故事',
]

Page({
  data: {
    tabs: [
      { key: 'visited', name: '已去过' },
      { key: 'wish', name: '想去' },
      { key: 'recommend', name: '推荐' }
    ],
    currentTab: 'visited',
    visitedList: [],
    wishList: [],
    recommendList: [],
    showDetail: false,
    selectedItem: null,
    userAvatar: '',
    username: '',
    userMotto: '',
    isEditingUsername: false
  },

  onLoad() {
    this.loadUserData()
    this.loadData()
    this.generateRecommendations()
  },

  onShow() {
    this.loadData()
  },

  loadUserData() {
    const userData = wx.getStorageSync('userData') || {}
    let avatar = userData.avatar
    let username = userData.username
    let motto = userData.motto

    if (!avatar) {
      avatar = this.getRandomAvatar()
    }
    if (!username) {
      username = '旅行者'
    }
    if (!motto) {
      motto = mottos[Math.floor(Math.random() * mottos.length)]
    }

    this.setData({
      userAvatar: avatar,
      username: username,
      userMotto: motto
    })
  },

  getRandomAvatar() {
    return cuteAvatars[Math.floor(Math.random() * cuteAvatars.length)]
  },

  regenerateAvatar() {
    const newAvatar = this.getRandomAvatar()
    this.setData({ userAvatar: newAvatar })
    this.saveUserData({ avatar: newAvatar })
    wx.showToast({ title: '头像已更新', icon: 'success' })
  },

  onUsernameInput(e) {
    this.setData({ username: e.detail.value })
  },

  saveUsername() {
    const username = this.data.username.trim() || '旅行者'
    this.setData({ username, isEditingUsername: false })
    this.saveUserData({ username })
  },

  saveUserData(partial) {
    const userData = wx.getStorageSync('userData') || {}
    wx.setStorageSync('userData', { ...userData, ...partial })
  },

  loadData() {
    const visited = wx.getStorageSync('visitedPlaces') || []
    const wish = wx.getStorageSync('wishPlaces') || []

    this.setData({
      visitedList: visited,
      wishList: wish
    })
  },

  shuffleArray(array) {
    const shuffled = [...array]
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }
    return shuffled
  },

  generateRecommendations() {
    const allRecommendations = [
      {
        id: 1,
        name: '稻城亚丁',
        location: '四川·甘孜',
        image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400',
        tags: ['自然风光', '高原', '徒步'],
        score: 9.2,
        reason: '被誉为"蓝色星球上最后一片净土"，雪山、草甸、湖泊构成绝美的高原风光。',
        status: 'recommend'
      },
      {
        id: 2,
        name: '杭州西湖',
        location: '浙江·杭州',
        image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400',
        tags: ['自然风光', '人文古迹', '休闲'],
        score: 8.9,
        reason: '江南水乡的代表，四季景色各异，西湖十景闻名天下。',
        status: 'recommend'
      },
      {
        id: 3,
        name: '丽江古城',
        location: '云南·丽江',
        image: 'https://images.unsplash.com/photo-1513407030348-c983a97b98d8?w=400',
        tags: ['古镇', '民族风情', '文艺'],
        score: 8.8,
        reason: '保存完好的纳西族古城，青石板路、小桥流水，充满文艺气息。',
        status: 'recommend'
      },
      {
        id: 4,
        name: '张家界',
        location: '湖南·张家界',
        image: 'https://images.unsplash.com/photo-1514419764244-f2219e069aeb?w=400',
        tags: ['自然风光', '地质奇观', '徒步'],
        score: 9.0,
        reason: '独特的石英砂岩峰林地貌，《阿凡达》取景地，宛如仙境。',
        status: 'recommend'
      },
      {
        id: 5,
        name: '厦门鼓浪屿',
        location: '福建·厦门',
        image: 'https://images.unsplash.com/photo-1513002749550-c59d786b8e6c?w=400',
        tags: ['海岛', '文艺', '休闲'],
        score: 8.7,
        reason: '充满欧式建筑的小岛，文艺小店林立，适合慢节奏度假。',
        status: 'recommend'
      },
      {
        id: 6,
        name: '西安兵马俑',
        location: '陕西·西安',
        image: 'https://images.unsplash.com/photo-1552936888-89004273970c?w=400',
        tags: ['历史古迹', '文化遗产', '必去'],
        score: 9.3,
        reason: '世界第八大奇迹，规模宏大的地下军团，震撼人心。',
        status: 'recommend'
      },
      {
        id: 7,
        name: '九寨沟',
        location: '四川·阿坝',
        image: 'https://images.unsplash.com/photo-1508807526345-15e9b5f4eaff?w=400',
        tags: ['自然风光', '彩池', '秋色'],
        score: 9.4,
        reason: '人间仙境，翠海、叠瀑、彩林、雪峰构成童话世界。',
        status: 'recommend'
      },
      {
        id: 8,
        name: '桂林山水',
        location: '广西·桂林',
        image: 'https://images.unsplash.com/photo-1547981609-4b6bfe67ca0b?w=400',
        tags: ['自然风光', '喀斯特', '漓江'],
        score: 9.1,
        reason: '山水甲天下，漓江竹筏、象鼻山、阳朔西街，如诗如画。',
        status: 'recommend'
      },
      {
        id: 9,
        name: '青海湖',
        location: '青海·海北',
        image: 'https://images.unsplash.com/photo-1583974920247-ce1b4c5c1b2e?w=400',
        tags: ['自然风光', '湖泊', '草原'],
        score: 9.2,
        reason: '中国最大咸水湖，湖畔油菜花、沙漠、草原构成壮丽画卷。',
        status: 'recommend'
      },
      {
        id: 10,
        name: '呼伦贝尔草原',
        location: '内蒙古·呼伦贝尔',
        image: 'https://images.unsplash.com/photo-1508807526345-15e9b5f4eaff?w=400',
        tags: ['自然风光', '草原', '牧民'],
        score: 9.3,
        reason: '世界四大草原之一，天苍苍野茫茫，风吹草低见牛羊。',
        status: 'recommend'
      },
      {
        id: 11,
        name: '黄山',
        location: '安徽·黄山',
        image: 'https://images.unsplash.com/photo-1514419764244-f2219e069aeb?w=400',
        tags: ['自然风光', '奇松', '怪石'],
        score: 9.0,
        reason: '五岳归来不看山，黄山归来不看岳，云海日出蔚为壮观。',
        status: 'recommend'
      },
      {
        id: 12,
        name: '凤凰古城',
        location: '湖南·湘西',
        image: 'https://images.unsplash.com/photo-1547981609-4b6bfe67ca0b?w=400',
        tags: ['古镇', '苗族', '夜景'],
        score: 8.6,
        reason: '中国最美小城之一，吊脚楼、沱江水、夜晚灯火阑珊。',
        status: 'recommend'
      }
    ]

    const shuffled = this.shuffleArray(allRecommendations)
    const recommendations = shuffled.slice(0, 6)

    this.setData({
      recommendList: recommendations
    })
  },

  switchTab(e) {
    const tab = e.currentTarget.dataset.tab
    this.setData({ currentTab: tab })
  },

  showCardDetail(e) {
    const item = e.currentTarget.dataset.item
    this.setData({
      showDetail: true,
      selectedItem: item
    })
  },

  hideDetail() {
    this.setData({
      showDetail: false,
      selectedItem: null
    })
  },

  preventBubble() {},

  markVisited(e) {
    const id = e.currentTarget.dataset.id
    const wishList = [...this.data.wishList]
    const index = wishList.findIndex(item => item.id === id)

    if (index >= 0) {
      const item = { ...wishList[index] }
      item.status = 'visited'
      item.date = this.formatDate(new Date())

      const visitedList = [...this.data.visitedList, item]
      wishList.splice(index, 1)

      this.setData({ visitedList, wishList })
      this.saveData()

      wx.showToast({ title: '已标记为去过', icon: 'success' })
    }
  },

  markVisitedDetail() {
    const item = this.data.selectedItem
    if (!item) return

    let visitedList = [...this.data.visitedList]
    let wishList = [...this.data.wishList]

    if (item.status === 'wish') {
      const index = wishList.findIndex(i => i.id === item.id)
      if (index >= 0) {
        wishList.splice(index, 1)
      }
    }

    item.status = 'visited'
    item.date = this.formatDate(new Date())

    const exists = visitedList.findIndex(i => i.id === item.id)
    if (exists >= 0) {
      visitedList[exists] = item
    } else {
      visitedList.push(item)
    }

    this.setData({ visitedList, wishList, selectedItem: item })
    this.saveData()

    wx.showToast({ title: '已标记为去过', icon: 'success' })
  },

  addToWish(e) {
    const id = e.currentTarget.dataset.id
    const recommendList = [...this.data.recommendList]
    const index = recommendList.findIndex(item => item.id === id)

    if (index >= 0) {
      const item = { ...recommendList[index] }
      item.status = 'wish'

      const wishList = [...this.data.wishList, item]

      this.setData({ wishList })
      this.saveData()

      wx.showToast({ title: '已加入想去', icon: 'success' })
    }
  },

  addToWishDetail() {
    const item = this.data.selectedItem
    if (!item) return

    let wishList = [...this.data.wishList]
    let visitedList = [...this.data.visitedList]

    if (item.status === 'visited') {
      const index = visitedList.findIndex(i => i.id === item.id)
      if (index >= 0) {
        visitedList.splice(index, 1)
      }
    }

    item.status = 'wish'

    const exists = wishList.findIndex(i => i.id === item.id)
    if (exists >= 0) {
      wishList[exists] = item
    } else {
      wishList.push(item)
    }

    this.setData({ wishList, visitedList, selectedItem: item })
    this.saveData()

    wx.showToast({ title: '已加入想去', icon: 'success' })
  },

  refreshRecommend() {
    wx.showLoading({ title: '正在刷新...' })
    setTimeout(() => {
      this.generateRecommendations()
      wx.hideLoading()
      wx.showToast({ title: '推荐已更新', icon: 'success' })
    }, 800)
  },

  formatDate(date) {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}.${month}.${day}`
  },

  saveData() {
    wx.setStorageSync('visitedPlaces', this.data.visitedList)
    wx.setStorageSync('wishPlaces', this.data.wishList)
  },

  get visitedCount() {
    return this.data.visitedList.length
  },

  get wishCount() {
    return this.data.wishList.length
  },

  get recommendCount() {
    return this.data.recommendList.length
  }
})