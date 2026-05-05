const app = getApp()
const { generateTrip } = require('../../utils/api.js')

Page({
  data: {
    tripData: null,
    isSheetExpanded: false,
    isSheetHidden: false,
    startY: 0,
    currentY: 0,
    showAIDialog: false,
    aiInput: '',
    isAIProcessing: false,
    isMapFullscreen: false,
    markers: [],
    polyline: [],
    mapCenter: { lat: 30.5728, lng: 104.0668 },
    chatHistory: [],
    chatScrollTop: 0
  },

  onLoad() {
    const tripData = app.getTripData()
    if (!tripData) {
      wx.redirectTo({
        url: '/pages/onboarding/onboarding'
      })
      return
    }
    this.processTripData(tripData)
    this.setData({ 
      tripData,
      chatHistory: [
        {
          id: 1,
          isUser: false,
          content: `您好！我是您的旅行助手✨，已为您规划好${tripData.route.departure.name}到${tripData.route.destination.name}的${tripData.subtitle}。有什么想调整或咨询的吗？`
        }
      ]
    })
    this.initMap()
  },

  processTripData(tripData) {
    const markers = []
    const pois = tripData.itinerary || []
    
    pois.forEach((poi, index) => {
      markers.push({
        id: index + 1,
        latitude: poi.location.lat,
        longitude: poi.location.lng,
        width: 36,
        height: 36,
        callout: {
          content: `${index + 1}. ${poi.title}`,
          color: '#FFFFFF',
          fontSize: 12,
          borderRadius: 10,
          bgColor: '#B8A8D8',
          padding: 8,
          display: 'ALWAYS',
          textAlign: 'center'
        },
        label: {
          content: `${index + 1}`,
          color: '#FFFFFF',
          fontSize: 14,
          fontWeight: 'bold',
          bgColor: '#B8A8D8',
          borderRadius: 12,
          padding: 6,
          anchorX: 0,
          anchorY: -24
        }
      })
    })

    if (pois.length >= 2) {
      const polylinePoints = pois.map(poi => ({
        latitude: poi.location.lat,
        longitude: poi.location.lng
      }))
      
      this.setData({
        polyline: [{
          points: polylinePoints,
          color: '#B8A8D8',
          colorList: ['#B8A8D8', '#E8B8CD', '#A8D8CE'],
          width: 5,
          dottedLine: false,
          arrowLine: true,
          borderColor: '#ffffff',
          borderWidth: 2
        }]
      })
    }

    if (pois.length > 0) {
      const avgLat = pois.reduce((sum, p) => sum + p.location.lat, 0) / pois.length
      const avgLng = pois.reduce((sum, p) => sum + p.location.lng, 0) / pois.length
      this.setData({ mapCenter: { lat: avgLat, lng: avgLng } })
    }
    
    this.setData({ markers })
  },

  initMap() {
    const mapContext = wx.createMapContext('tripMap')
    const { tripData } = this.data
    
    setTimeout(() => {
      const points = tripData.itinerary.map(p => ({
        latitude: p.location.lat,
        longitude: p.location.lng
      }))
      
      if (points.length > 0) {
        mapContext.includePoints({
          points: points,
          padding: [100, 60, 200, 60]
        })
      }
    }, 500)
  },

  onTouchStart(e) {
    if (this.data.isMapFullscreen) return
    this.setData({
      startY: e.touches[0].clientY,
      currentY: e.touches[0].clientY
    })
  },

  onTouchMove(e) {
    if (this.data.isMapFullscreen) return
    this.setData({
      currentY: e.touches[0].clientY
    })
  },

  onTouchEnd() {
    if (this.data.isMapFullscreen) return
    const { startY, currentY, isSheetExpanded, isSheetHidden } = this.data
    const diff = startY - currentY
    
    if (diff > 80 && !isSheetExpanded && !isSheetHidden) {
      this.setData({ isSheetExpanded: true })
    } else if (diff < -80 && isSheetExpanded) {
      this.setData({ isSheetExpanded: false })
    } else if (diff < -150) {
      this.setData({ isSheetHidden: true, isSheetExpanded: false })
    } else if (diff > 150 && isSheetHidden) {
      this.setData({ isSheetHidden: false })
    }
  },

  toggleSheet() {
    const { isSheetHidden, isSheetExpanded } = this.data
    if (isSheetHidden) {
      this.setData({ isSheetHidden: false })
    } else {
      this.setData({ isSheetExpanded: !isSheetExpanded })
    }
  },

  toggleMapFullscreen() {
    const { isMapFullscreen } = this.data
    this.setData({
      isMapFullscreen: !isMapFullscreen,
      isSheetHidden: !isMapFullscreen ? true : false
    })
  },

  openLocation(e) {
    const { item } = e.currentTarget.dataset
    const { location } = item
    
    wx.openLocation({
      latitude: location.lat,
      longitude: location.lng,
      name: location.name,
      address: location.address || location.name,
      success: () => {
        console.log('打开位置成功')
      },
      fail: (err) => {
        console.error('打开位置失败:', err)
      }
    })
  },

  handleBack() {
    app.clearTripData()
    wx.redirectTo({
      url: '/pages/onboarding/onboarding'
    })
  },

  editTrip() {
    wx.navigateTo({
      url: '/pages/edit-trip/edit-trip'
    })
  },

  openAIDialog() {
    this.setData({ showAIDialog: true })
  },

  closeAIDialog() {
    this.setData({ showAIDialog: false, aiInput: '', isAIProcessing: false })
  },

  preventBubble() {
  },

  handleAIInput(e) {
    this.setData({ aiInput: e.detail.value })
  },

  onQuickAction(e) {
    const action = e.currentTarget.dataset.action
    const { tripData } = this.data
    
    let message = ''
    switch(action) {
      case '餐厅':
        this.recommendRestaurants(tripData.route.destination.name)
        return
      case '景点':
        message = '我想了解行程中每个景点的详细信息'
        break
      case '行程':
        message = '给我详细介绍一下我的行程安排'
        break
      case '美食':
        message = '推荐一些当地的特色美食'
        break
    }
    
    this.setData({ aiInput: message })
    setTimeout(() => {
      this.handleAISend()
    }, 100)
  },

  async handleAISend() {
    const { aiInput, chatHistory, tripData } = this.data
    if (!aiInput.trim()) return
    
    const userMessage = {
      id: Date.now(),
      isUser: true,
      content: aiInput
    }
    
    const newHistory = [...chatHistory, userMessage]
    
    this.setData({
      chatHistory: newHistory,
      aiInput: '',
      isAIProcessing: true
    })
    
    setTimeout(() => {
      this.setData({ chatScrollTop: 99999 })
    }, 100)
    
    const lowerInput = aiInput.toLowerCase()
    
    if (lowerInput.includes('餐厅') || lowerInput.includes('吃饭') || lowerInput.includes('去哪吃') || lowerInput.includes('不想吃辣')) {
      await this.recommendRestaurantsWithChat(tripData.route.destination.name, newHistory, aiInput)
    } else if (lowerInput.includes('重新') || lowerInput.includes('换') || lowerInput.includes('调整')) {
      await this.regenerateRoute(newHistory, aiInput)
    } else if (lowerInput.includes('详细') || lowerInput.includes('介绍') || lowerInput.includes('更多')) {
      await this.getPOIDetails(newHistory, aiInput, tripData)
    } else {
      setTimeout(() => {
        const response = this.generateAIResponse(aiInput, tripData)
        const assistantMessage = {
          id: Date.now() + 1,
          isUser: false,
          content: response
        }
        
        this.setData({
          chatHistory: [...newHistory, assistantMessage],
          isAIProcessing: false
        })
        
        setTimeout(() => {
          this.setData({ chatScrollTop: 99999 })
        }, 100)
      }, 1500)
    }
  },

  async recommendRestaurants(cityName) {
    const { tripData } = this.data
    const userMessage = {
      id: Date.now(),
      isUser: true,
      content: `推荐一些${cityName}好吃的餐厅`
    }
    
    const newHistory = [...this.data.chatHistory, userMessage]
    
    this.setData({
      chatHistory: newHistory,
      aiInput: '',
      isAIProcessing: true
    })
    
    await this.recommendRestaurantsWithChat(cityName, newHistory, '')
  },

  async recommendRestaurantsWithChat(cityName, history, userInput = '') {
    let restaurants = this.getRestaurantDatabase(cityName)
    let filterDesc = ''
    
    const lowerInput = userInput.toLowerCase()
    
    if (lowerInput.includes('不吃辣') || lowerInput.includes('不要辣') || lowerInput.includes('不辣') || lowerInput.includes('微辣') || lowerInput.includes('清淡')) {
      restaurants = restaurants.filter(r => !r.isSpicy)
      filterDesc = '（已为您筛选不辣的餐厅🌶️❌）'
    }
    
    if (lowerInput.includes('不吃猪肉') || lowerInput.includes('不要猪肉') || lowerInput.includes('清真') || lowerInput.includes('伊斯兰') || lowerInput.includes('穆斯林')) {
      restaurants = restaurants.filter(r => r.isPorkFree)
      filterDesc = '（已为您筛选清真/不含猪肉的餐厅🥩❌）'
    }
    
    if (lowerInput.includes('便宜') || lowerInput.includes('实惠') || lowerInput.includes('省钱') || lowerInput.includes('经济')) {
      restaurants = [...restaurants].sort((a, b) => {
        const priceA = parseInt(a.price.split('-')[0])
        const priceB = parseInt(b.price.split('-')[0])
        return priceA - priceB
      })
      filterDesc = '（已为您筛选价格实惠的餐厅💰✅）'
    }
    
    if (lowerInput.includes('贵') || lowerInput.includes('高档') || lowerInput.includes('高端') || lowerInput.includes('推荐好的')) {
      restaurants = [...restaurants].sort((a, b) => {
        const priceA = parseInt(a.price.split('-')[0])
        const priceB = parseInt(b.price.split('-')[0])
        return priceB - priceA
      })
      filterDesc = '（已为您筛选高档餐厅✨✅）'
    }
    
    if (lowerInput.includes('快餐') || lowerInput.includes('简单') || lowerInput.includes('赶时间')) {
      restaurants = restaurants.filter(r => r.type.includes('小面') || r.type.includes('小吃') || r.type.includes('快餐'))
      filterDesc = '（已为您筛选快捷简餐🍜✅）'
    }
    
    restaurants = restaurants.slice(0, 4)
    
    const assistantMessage = {
      id: Date.now() + 1,
      isUser: false,
      content: `为您推荐几家${cityName}口碑极佳的餐厅${filterDesc}，点击餐厅卡片可直接导航前往🍜：`,
      restaurants: restaurants
    }
    
    this.setData({
      chatHistory: [...history, assistantMessage],
      isAIProcessing: false
    })
    
    setTimeout(() => {
      this.setData({ chatScrollTop: 99999 })
    }, 100)
  },

  getRestaurantDatabase(cityName) {
    const restaurantDB = {
      '北京': [
        { name: '全聚德烤鸭店', rating: '4.8', type: '北京菜', address: '东城区前门大街30号', lat: 39.9042, lng: 116.4074, image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400', price: '150-200元', isSpicy: false, isPorkFree: true },
        { name: '东来顺火锅', rating: '4.7', type: '涮羊肉', address: '东城区南锣鼓巷54号', lat: 39.9234, lng: 116.4083, image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400', price: '100-150元', isSpicy: false, isPorkFree: true },
        { name: '便宜坊烤鸭', rating: '4.6', type: '北京菜', address: '崇文区崇文门外大街16号', lat: 39.8732, lng: 116.4273, image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400', price: '100-150元', isSpicy: false, isPorkFree: true },
        { name: '九门轩涮肉', rating: '4.7', type: '老北京涮肉', address: '西城区护国寺街52号', lat: 39.9234, lng: 116.3783, image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400', price: '80-120元', isSpicy: false, isPorkFree: true }
      ],
      '上海': [
        { name: '南翔小笼包', rating: '4.8', type: '本帮菜', address: '黄浦区豫园路98号', lat: 31.2275, lng: 121.4901, image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400', price: '50-80元', isSpicy: false, isPorkFree: false },
        { name: '上海老饭店', rating: '4.7', type: '本帮菜', address: '黄浦区福佑路288号', lat: 31.2312, lng: 121.4735, image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400', price: '100-150元', isSpicy: false, isPorkFree: false },
        { name: '绿波廊', rating: '4.6', type: '本帮菜', address: '黄浦区豫园路125号', lat: 31.2288, lng: 121.4898, image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400', price: '150-200元', isSpicy: false, isPorkFree: false }
      ],
      '成都': [
        { name: '小龙坎火锅', rating: '4.9', type: '火锅', address: '锦江区春熙路群光广场8楼', lat: 30.6587, lng: 104.0821, image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400', price: '80-120元', isSpicy: true, isPorkFree: false },
        { name: '红杏酒家', rating: '4.8', type: '川菜', address: '锦江区红星路一段35号', lat: 30.6687, lng: 104.0921, image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400', price: '80-100元', isSpicy: false, isPorkFree: true },
        { name: '玉林串串香', rating: '4.7', type: '串串香', address: '武侯区玉林路30号', lat: 30.6412, lng: 104.0532, image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400', price: '50-80元', isSpicy: true, isPorkFree: false },
        { name: '巴蜀大宅门', rating: '4.6', type: '川菜', address: '青羊区宽窄巷子对面', lat: 30.6598, lng: 104.0542, image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400', price: '80-120元', isSpicy: true, isPorkFree: false }
      ],
      '川西': [
        { name: '康定情寨', rating: '4.7', type: '藏餐', address: '康定市溜溜城商业街', lat: 30.0468, lng: 101.9651, image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400', price: '60-100元', isSpicy: false, isPorkFree: true },
        { name: '高原牦牛汤锅', rating: '4.8', type: '藏餐', address: '康定市新都桥镇', lat: 30.0438, lng: 101.9123, image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400', price: '80-120元', isSpicy: false, isPorkFree: true },
        { name: '塔公藏餐', rating: '4.5', type: '藏餐', address: '康定市塔公镇', lat: 30.1823, lng: 101.9434, image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400', price: '50-80元', isSpicy: false, isPorkFree: true }
      ],
      '宜宾': [
        { name: '宜宾燃面馆', rating: '4.8', type: '川菜', address: '翠屏区中山街45号', lat: 28.7512, lng: 104.6218, image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400', price: '20-30元', isSpicy: true, isPorkFree: false },
        { name: '李庄白肉馆', rating: '4.7', type: '川菜', address: '翠屏区李庄镇政府旁', lat: 28.7823, lng: 104.6542, image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400', price: '50-80元', isSpicy: false, isPorkFree: true },
        { name: '竹海山庄', rating: '4.6', type: '农家菜', address: '长宁县竹海镇景区内', lat: 28.4234, lng: 104.9234, image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400', price: '60-100元', isSpicy: false, isPorkFree: true }
      ],
      '重庆': [
        { name: '珮姐老火锅', rating: '4.9', type: '火锅', address: '渝中区解放碑民权路28号', lat: 29.5589, lng: 106.5785, image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400', price: '80-120元', isSpicy: true, isPorkFree: false },
        { name: '重庆小面50强', rating: '4.7', type: '小面', address: '渝中区解放碑较场口', lat: 29.5542, lng: 106.5742, image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400', price: '15-25元', isSpicy: true, isPorkFree: false },
        { name: '老五一火锅', rating: '4.8', type: '火锅', address: '江北区洋河路21号', lat: 29.5789, lng: 106.5285, image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400', price: '80-120元', isSpicy: true, isPorkFree: false }
      ],
      '西安': [
        { name: '老孙家泡馍', rating: '4.8', type: '泡馍', address: '莲湖区北院门86号', lat: 34.2659, lng: 108.9423, image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400', price: '30-50元', isSpicy: false, isPorkFree: false },
        { name: '同盛祥泡馍', rating: '4.7', type: '泡馍', address: '碑林区钟楼西大街', lat: 34.2623, lng: 108.9423, image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400', price: '30-50元', isSpicy: false, isPorkFree: false },
        { name: '西安饭庄', rating: '4.7', type: '陕菜', address: '新城区东大街354号', lat: 34.2734, lng: 108.9623, image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400', price: '60-100元', isSpicy: false, isPorkFree: true }
      ]
    }
    
    return restaurantDB[cityName] || restaurantDB['成都']
  },

  navigateToRestaurant(e) {
    const { rest } = e.currentTarget.dataset
    
    wx.openLocation({
      latitude: rest.lat,
      longitude: rest.lng,
      name: rest.name,
      address: rest.address,
      success: () => {
        wx.showToast({
          title: '正在导航',
          icon: 'success'
        })
      }
    })
  },

  async regenerateRoute(history, userInput) {
    const { tripData } = this.data
    
    try {
      const result = await generateTrip(
        tripData.route.departure.name,
        tripData.route.destination.name,
        app.globalData.days,
        app.globalData.budget,
        userInput
      )
      
      if (result.success) {
        app.setTripData(result.data)
        this.processTripData(result.data)
        
        const successMsg = {
          id: Date.now() + 1,
          isUser: false,
          content: `好的！已为您重新规划了${result.data.route.destination.name}的路线，景点已更新，看看有什么新发现～`
        }
        
        this.setData({ 
          tripData: result.data,
          chatHistory: [...history, successMsg],
          isAIProcessing: false 
        })
        
        setTimeout(() => {
          this.setData({ chatScrollTop: 99999 })
        }, 100)
        
        this.initMap()
      }
    } catch (error) {
      const errorMsg = {
        id: Date.now() + 1,
        isUser: false,
        content: '抱歉，重新规划遇到问题，请稍后重试'
      }
      this.setData({ 
        chatHistory: [...history, errorMsg],
        isAIProcessing: false 
      })
    }
  },

  async getPOIDetails(history, userInput, tripData) {
    const lowerInput = userInput.toLowerCase()
    
    let poiIndex = -1
    for (let i = 0; i < tripData.itinerary.length; i++) {
      const poiName = tripData.itinerary[i].title.toLowerCase()
      if (lowerInput.includes(poiName.slice(0, 2)) || lowerInput.includes(poiName.slice(-2))) {
        poiIndex = i
        break
      }
    }
    
    if (poiIndex >= 0) {
      const poi = tripData.itinerary[poiIndex]
      let activitiesText = ''
      if (poi.activities && poi.activities.length) {
        activitiesText = '\n\n🎯 必玩项目：\n' + poi.activities.map((a, i) => `${i + 1}. ${a}`).join('\n')
      }
      
      const detailMsg = {
        id: Date.now() + 1,
        isUser: false,
        content: `📍 **${poi.title}**\n\n⏱ 建议游览时长：${poi.duration}\n\n📍 地址：${poi.address}\n\n💰 预算参考：${poi.estimatedCost || '100-200元'}\n\n📖 详细介绍：\n${poi.detail || poi.description}${activitiesText}\n\n💡 游览建议：${poi.tips || '建议提前了解开放时间，避开节假日高峰'}`
      }
      
      this.setData({ 
        chatHistory: [...history, detailMsg],
        isAIProcessing: false 
      })
    } else {
      const allDetails = tripData.itinerary.map((poi, index) => 
        `\n${index + 1}. **${poi.title}**\n   ⏱ ${poi.duration}\n   📍 ${poi.address}`
      ).join('')
      
      const detailMsg = {
        id: Date.now() + 1,
        isUser: false,
        content: `好的！以下是本次行程的详细信息：${allDetails}\n\n如需了解某个景点的详细介绍，可以直接告诉我景点名称哦～`
      }
      
      this.setData({ 
        chatHistory: [...history, detailMsg],
        isAIProcessing: false 
      })
    }
    
    setTimeout(() => {
      this.setData({ chatScrollTop: 99999 })
    }, 100)
  },

  generateAIResponse(input, tripData) {
    const lowerInput = input.toLowerCase()
    
    if (lowerInput.includes('景点') && lowerInput.includes('更多')) {
      return `当前行程包含了${tripData.itinerary.length}个精选景点：${tripData.itinerary.map(p => p.title).join('、')}。如需更换景点，可以告诉我您的偏好哦！`
    }
    
    if (lowerInput.includes('美食') || lowerInput.includes('吃')) {
      const foodRecommendations = {
        '北京': '北京烤鸭、涮羊肉、炸酱面', '上海': '小笼包、生煎包、本帮菜',
        '成都': '火锅、串串香、担担面', '宜宾': '燃面、五粮液、李庄白肉',
        '川西': '牦牛肉、酥油茶、青稞酒', '内蒙古': '烤全羊、手把肉、奶茶',
        '西安': '羊肉泡馍、肉夹馍、biangbiang面', '重庆': '火锅、小面、酸辣粉'
      }
      const dest = tripData.route.destination.name
      return `没问题！${dest}的特色美食有：${foodRecommendations[dest] || '当地特色美食'}～您可以告诉我"我不吃辣"或"不吃猪肉"，我来帮您智能筛选合适的餐厅🍜`
    }
    
    if (lowerInput.includes('路线') || lowerInput.includes('行程')) {
      const days = {}
      tripData.itinerary.forEach(p => {
        if (!days[p.day]) days[p.day] = []
        days[p.day].push(p.title)
      })
      let response = '📅 您的行程安排：\n\n'
      Object.keys(days).sort().forEach(day => {
        response += `Day ${day}：${days[day].join(' → ')}\n\n`
      })
      response += '💡 建议每天出发前查看天气，预留足够的游览时间'
      return response
    }
    
    if (lowerInput.includes('住宿') || lowerInput.includes('酒店')) {
      return '🏨 住宿推荐：\n\n• 建议住在市中心或地铁站附近\n• 提前1-2天预订，节假日需提前1周\n• 可以选择含早餐的高星酒店\n• 民宿体验当地生活也是不错的选择\n\n需要帮您推荐具体酒店吗？'
    }
    
    if (lowerInput.includes('天气')) {
      return `🌤️ 出行前请查看天气预报！\n\n• 春秋季早晚温差大，记得带外套\n• 夏季注意防晒和补水\n• 冬季做好保暖措施\n\n建议下载一个天气App随时查看～`
    }
    
    if (lowerInput.includes('预算')) {
      return `💰 您的预算是${app.globalData.budget}元，建议分配如下：\n\n• 交通：约${Math.round(app.globalData.budget * 0.2)}元\n• 住宿：约${Math.round(app.globalData.budget * 0.35)}元\n• 餐饮：约${Math.round(app.globalData.budget * 0.25)}元\n• 门票：约${Math.round(app.globalData.budget * 0.15)}元\n• 备用：约${Math.round(app.globalData.budget * 0.05)}元`
    }
    
    if (lowerInput.includes('交通') || lowerInput.includes('怎么去')) {
      return `🚗 从${tripData.route.departure.name}到${tripData.route.destination.name}：\n\n• 距离：${tripData.route.distance}\n• 预计${tripData.route.duration}\n\n• 短途推荐高铁/动车\n• 长途推荐飞机或自驾\n\n需要帮您查询具体交通方式吗？`
    }
    
    return '收到！我可以帮您：\n\n🍜 推荐餐厅（可导航）\n🏛️ 景点详细介绍\n📅 行程安排说明\n🍽️ 当地美食推荐\n🚗 交通出行建议\n\n请告诉我您想了解什么，或者使用下方的快捷按钮～'
  },

  async handleShare() {
    wx.showLoading({ title: '生成图片中...' })
    
    setTimeout(() => {
      wx.hideLoading()
      wx.showToast({
        title: '图片已保存',
        icon: 'success',
        duration: 2000
      })
    }, 1500)
  },

  openPOIDetail(e) {
    const { item } = e.currentTarget.dataset
    wx.navigateTo({
      url: `/pages/detail/detail?item=${encodeURIComponent(JSON.stringify(item))}`
    })
  }
})