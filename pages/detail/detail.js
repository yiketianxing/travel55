const { getRestaurantDatabase } = require('../../utils/api.js')

const activityTips = {
  '参观': '建议提前了解历史背景，租借讲解器或请导游效果更佳',
  '拍照': '推荐使用逆光或侧光拍摄，手机也能拍出好效果',
  '登山': '建议穿防滑鞋，携带登山杖，注意体力分配',
  '徒步': '提前查看路线难度，带足饮水和补给',
  '泛舟': '注意安全，听从工作人员指导，保管好手机',
  '缆车': '恐高游客建议闭眼或看向远方，提前查看天气',
  '吃': '推荐尝试当地特色，可先查看大众点评优惠',
  '逛': '建议提前了解营业时间，避免错过精彩部分',
  '看': '选择好的观景位置，早去人少体验更好',
  '泡': '提前准备泳衣，泡温泉时间不宜过长',
  '骑': '选择正规马队，服从教练指导，注意安全',
  '喝': '推荐尝试当地特色饮品，价格实惠味道好',
  '听': '建议提前了解相关故事或历史，感受更深',
  '买': '推荐在景区官方商店购买，品质有保障',
  '吃': '人多的店通常不会差，可以问问当地人推荐'
}

const cityNameMap = {
  '北京': ['北京', '北平', '燕京'],
  '上海': ['上海', '沪上', '申城'],
  '成都': ['成都', '蓉城', '天府'],
  '重庆': ['重庆', '渝州', '山城', '雾都'],
  '西安': ['西安', '长安', '古都', '雁塔'],
  '川西': ['川西', '康定', '稻城', '甘孜', '阿坝', '四姑娘'],
  '宜宾': ['宜宾', '酒都', '李庄', '竹海'],
  '杭州': ['杭州', '西湖', '临安', '钱塘'],
  '丽江': ['丽江', '古城', '泸沽'],
  '厦门': ['厦门', '鹭岛', '鼓浪屿'],
  '张家界': ['张家界', '武陵源', '天门山'],
  '广州': ['广州', '羊城', '花城'],
  '深圳': ['深圳', '鹏城'],
  '南京': ['南京', '金陵', '江宁'],
  '苏州': ['苏州', '姑苏', '吴中'],
  '武汉': ['武汉', '江城', '三镇'],
  '长沙': ['长沙', '星城', '湘江'],
  '青岛': ['青岛', '岛城', '琴岛'],
  '大连': ['大连', '滨城', '浪漫'],
  '天津': ['天津', '津门', '津城']
}

const matchCity = (address) => {
  if (!address) return '成都'
  
  for (const [city, aliases] of Object.entries(cityNameMap)) {
    for (const alias of aliases) {
      if (address.includes(alias)) {
        return city
      }
    }
  }
  
  const shortAddress = address.substring(0, 6)
  for (const [city, aliases] of Object.entries(cityNameMap)) {
    for (const alias of aliases) {
      if (shortAddress.includes(alias)) {
        return city
      }
    }
  }
  
  return '成都'
}

Page({
  data: {
    poi: null,
    nearbyRestaurants: []
  },

  onLoad(options) {
    let poi = null
    try {
      poi = JSON.parse(decodeURIComponent(options.item))
    } catch (e) {
      console.error('parse error', e)
    }

    const restaurants = this.getNearbyRestaurants(poi)
    
    this.setData({ 
      poi,
      nearbyRestaurants: restaurants
    })
  },

  getActivityTip(activity) {
    for (const key in activityTips) {
      if (activity.includes(key)) {
        return activityTips[key]
      }
    }
    return '建议穿舒适鞋子，提前做好准备'
  },

  getNearbyRestaurants(poi) {
    const cityName = matchCity(poi ? poi.address : '')
    const baseRestaurants = getRestaurantDatabase(cityName)
    
    return baseRestaurants.slice(0, 5).map((r, index) => ({
      ...r,
      distance: (Math.random() * 3 + 0.3).toFixed(1)
    }))
  },

  goBack() {
    const pages = getCurrentPages()
    if (pages.length > 1) {
      wx.navigateBack()
    } else {
      wx.switchTab({
        url: '/pages/onboarding/onboarding'
      })
    }
  },

  openLocation() {
    const { poi } = this.data
    if (poi && poi.location) {
      wx.openLocation({
        latitude: poi.location.lat,
        longitude: poi.location.lng,
        name: poi.location.name,
        address: poi.location.address
      })
    } else if (poi && poi.address) {
      wx.showToast({ title: '正在打开地图...', icon: 'none' })
      wx.openLocation({
        name: poi.title,
        address: poi.address
      })
    }
  },

  navigateToRestaurant(e) {
    const { rest } = e.currentTarget.dataset
    
    wx.openLocation({
      latitude: rest.lat,
      longitude: rest.lng,
      name: rest.name,
      address: rest.address,
      success: () => {
        wx.showToast({ title: '正在导航', icon: 'success' })
      }
    })
  }
})