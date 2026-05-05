const app = getApp()
const { locationDatabase } = require('../../utils/api.js')

Page({
  data: {
    tripData: null,
    destination: '',
    days: 1,
    totalDays: 1,
    dateList: [],
    currentDateIndex: 0,
    currentDaySchedule: [],
    allPois: [],
    selectedPois: [],
    showAddDialog: false,
    showMealSection: false,
    showDetailDialog: false,
    selectedSchedule: null,
    selectedScheduleIndex: null,
    isEditing: false,
    mealSuggestions: [],
    tripStartDate: '',
    tripStartDateStr: '',
    tripEndDate: '',
    tripEndDateStr: '',
    newSchedule: {
      type: 'attraction',
      name: '',
      startTime: '09:00',
      endTime: '12:00',
      detail: '',
      notes: '',
      poiTitle: ''
    },
    scheduleTypes: [
      { value: 'attraction', name: '景点', icon: '🏛️' },
      { value: 'restaurant', name: '餐饮', icon: '🍜' },
      { value: 'transport', name: '交通', icon: '🚗' },
      { value: 'hotel', name: '住宿', icon: '🏨' }
    ],
    schedules: {}
  },

  onLoad() {
    const tripData = app.getTripData()
    const tripDays = app.globalData.days || 3

    const today = new Date()
    const startDate = new Date(today)
    const endDate = new Date(today)
    endDate.setDate(startDate.getDate() + tripDays - 1)

    const tripStartDate = startDate.toISOString().split('T')[0]
    const tripEndDate = endDate.toISOString().split('T')[0]

    const totalDays = this.calculateDaysBetween(startDate, endDate)
    const dateList = this.generateDateList(totalDays, startDate)
    
    let destination = ''
    let destData = null
    let schedules = {}

    if (tripData) {
      destination = tripData.route.destination.name
      destData = locationDatabase[destination]
      schedules = this.initSchedules(totalDays, tripData.itinerary)
    } else {
      schedules = this.initEmptySchedules(totalDays)
    }

    this.setData({
      tripData,
      destination,
      days: tripDays,
      totalDays,
      dateList,
      schedules,
      allPois: destData ? destData.pois : [],
      selectedPois: tripData ? [...tripData.itinerary] : [],
      tripStartDate,
      tripStartDateStr: this.formatDateStr(startDate),
      tripEndDate,
      tripEndDateStr: this.formatDateStr(endDate)
    })

    this.updateCurrentDaySchedule()
  },

  calculateDaysBetween(startDate, endDate) {
    const diffTime = Math.abs(endDate - startDate)
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1
    return diffDays
  },

  formatDateStr(date) {
    return `${date.getMonth() + 1}月${date.getDate()}日`
  },

  generateDateList(days, startDate) {
    const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
    const dateList = []

    for (let i = 0; i < days; i++) {
      const date = new Date(startDate)
      date.setDate(startDate.getDate() + i)
      dateList.push({
        day: date.getDate(),
        month: date.getMonth() + 1,
        weekday: weekdays[date.getDay()],
        dateStr: date.toISOString().split('T')[0]
      })
    }

    return dateList
  },

  onStartDateChange(e) {
    const dateStr = e.detail.value
    const date = new Date(dateStr)
    
    let endDate = new Date(this.data.tripEndDate)
    if (endDate < date) {
      endDate = new Date(date)
      endDate.setDate(endDate.getDate() + this.data.days - 1)
    }
    
    const totalDays = this.calculateDaysBetween(date, endDate)
    const dateList = this.generateDateList(totalDays, date)

    this.setData({
      tripStartDate: dateStr,
      tripStartDateStr: this.formatDateStr(date),
      tripEndDate: endDate.toISOString().split('T')[0],
      tripEndDateStr: this.formatDateStr(endDate),
      totalDays,
      dateList
    })

    this.updateSchedulesForDateChange()
    this.updateCurrentDaySchedule()
  },

  onEndDateChange(e) {
    const dateStr = e.detail.value
    const endDate = new Date(dateStr)
    const startDate = new Date(this.data.tripStartDate)
    
    if (endDate < startDate) {
      wx.showToast({ title: '返回日期不能早于出发日期', icon: 'none' })
      return
    }
    
    const totalDays = this.calculateDaysBetween(startDate, endDate)
    const dateList = this.generateDateList(totalDays, startDate)

    this.setData({
      tripEndDate: dateStr,
      tripEndDateStr: this.formatDateStr(endDate),
      totalDays,
      dateList
    })

    this.updateSchedulesForDateChange()
    this.updateCurrentDaySchedule()
  },

  updateSchedulesForDateChange() {
    const newTotalDays = this.data.totalDays
    const currentSchedules = { ...this.data.schedules }
    const newSchedules = {}

    for (let i = 1; i <= newTotalDays; i++) {
      if (currentSchedules[i]) {
        newSchedules[i] = currentSchedules[i]
      } else {
        newSchedules[i] = []
      }
    }

    this.setData({ schedules: newSchedules })
  },

  initEmptySchedules(days) {
    const schedules = {}
    for (let i = 0; i < days; i++) {
      schedules[i + 1] = []
    }
    return schedules
  },

  initSchedules(days, pois) {
    const schedules = {}

    for (let i = 0; i < days; i++) {
      const dayNum = i + 1
      const dayPois = pois.filter(p => p.day === dayNum)

      schedules[dayNum] = dayPois.map((poi, index) => {
        const baseHour = 9 + index * 3
        return {
          id: Date.now() + index,
          type: 'attraction',
          name: poi.title,
          startTime: `${String(baseHour).padStart(2, '0')}:00`,
          endTime: `${String(baseHour + 2).padStart(2, '0')}:00`,
          detail: poi.address || '',
          notes: '',
          poiTitle: poi.title,
          poi: poi
        }
      })
    }

    return schedules
  },

  selectDate(e) {
    const index = e.currentTarget.dataset.index
    this.setData({ currentDateIndex: index })
    this.updateCurrentDaySchedule()
  },

  updateCurrentDaySchedule() {
    const dayNum = this.data.currentDateIndex + 1
    const schedule = this.data.schedules[dayNum] || []
    this.setData({ currentDaySchedule: schedule })
  },

  moveUp(e) {
    const index = e.currentTarget.dataset.index
    if (index <= 0) return

    const schedules = [...this.data.currentDaySchedule]
    const temp = schedules[index]
    schedules[index] = schedules[index - 1]
    schedules[index - 1] = temp

    const dayNum = this.data.currentDateIndex + 1
    const allSchedules = { ...this.data.schedules }
    allSchedules[dayNum] = schedules

    this.setData({
      currentDaySchedule: schedules,
      schedules: allSchedules
    })
  },

  moveDown(e) {
    const index = e.currentTarget.dataset.index
    const schedules = [...this.data.currentDaySchedule]
    if (index >= schedules.length - 1) return

    const temp = schedules[index]
    schedules[index] = schedules[index + 1]
    schedules[index + 1] = temp

    const dayNum = this.data.currentDateIndex + 1
    const allSchedules = { ...this.data.schedules }
    allSchedules[dayNum] = schedules

    this.setData({
      currentDaySchedule: schedules,
      schedules: allSchedules
    })
  },

  onScheduleTap(e) {
    const index = e.currentTarget.dataset.index
    const schedule = this.data.currentDaySchedule[index]
    
    this.setData({
      showDetailDialog: true,
      selectedSchedule: schedule,
      selectedScheduleIndex: index
    })
  },

  hideDetailDialog() {
    this.setData({
      showDetailDialog: false,
      selectedSchedule: null,
      selectedScheduleIndex: null
    })
  },

  getTypeName(type) {
    const types = {
      'attraction': '景点',
      'restaurant': '餐饮',
      'transport': '交通',
      'hotel': '住宿'
    }
    return types[type] || '其他'
  },

  editSchedule() {
    const schedule = this.data.selectedSchedule
    if (!schedule) return

    this.setData({
      showDetailDialog: false,
      showAddDialog: true,
      isEditing: true,
      newSchedule: {
        type: schedule.type,
        name: schedule.name,
        startTime: schedule.startTime,
        endTime: schedule.endTime,
        detail: schedule.detail || schedule.address || '',
        notes: schedule.notes || '',
        poiTitle: schedule.poiTitle || ''
      }
    })
  },

  deleteSchedule() {
    const index = this.data.selectedScheduleIndex
    const dayNum = this.data.currentDateIndex + 1
    const schedules = [...this.data.currentDaySchedule]
    schedules.splice(index, 1)

    const allSchedules = { ...this.data.schedules }
    allSchedules[dayNum] = schedules

    this.setData({
      currentDaySchedule: schedules,
      schedules: allSchedules,
      showDetailDialog: false,
      selectedSchedule: null,
      selectedScheduleIndex: null
    })

    wx.showToast({ title: '已删除', icon: 'success' })
  },

  showAddDialog() {
    this.setData({
      showAddDialog: true,
      isEditing: false,
      newSchedule: {
        type: 'attraction',
        name: '',
        startTime: '09:00',
        endTime: '12:00',
        detail: '',
        notes: '',
        poiTitle: ''
      }
    })
  },

  hideAddDialog() {
    this.setData({ showAddDialog: false, isEditing: false })
  },

  preventBubble() {},

  selectType(e) {
    const type = e.currentTarget.dataset.type
    this.setData({
      'newSchedule.type': type
    })
  },

  inputName(e) {
    this.setData({
      'newSchedule.name': e.detail.value
    })
  },

  inputDetail(e) {
    this.setData({
      'newSchedule.detail': e.detail.value
    })
  },

  inputNotes(e) {
    this.setData({
      'newSchedule.notes': e.detail.value
    })
  },

  bindStartTimeChange(e) {
    this.setData({
      'newSchedule.startTime': e.detail.value
    })
  },

  bindEndTimeChange(e) {
    this.setData({
      'newSchedule.endTime': e.detail.value
    })
  },

  selectPoi(e) {
    const poi = e.currentTarget.dataset.poi
    this.setData({
      'newSchedule.name': poi.title,
      'newSchedule.detail': poi.address,
      'newSchedule.poiTitle': poi.title
    })
  },

  confirmAdd() {
    const { newSchedule, isEditing, selectedScheduleIndex } = this.data
    if (!newSchedule.name.trim()) {
      wx.showToast({ title: '请输入名称', icon: 'none' })
      return
    }

    const dayNum = this.data.currentDateIndex + 1
    const schedules = [...this.data.currentDaySchedule]

    const newItem = {
      id: isEditing && selectedScheduleIndex >= 0 ? schedules[selectedScheduleIndex].id : Date.now(),
      type: newSchedule.type,
      name: newSchedule.name,
      startTime: newSchedule.startTime,
      endTime: newSchedule.endTime,
      detail: newSchedule.detail,
      notes: newSchedule.notes,
      poiTitle: newSchedule.poiTitle
    }

    if (newSchedule.type === 'attraction' && newSchedule.poiTitle) {
      const poi = this.data.allPois.find(p => p.title === newSchedule.poiTitle)
      if (poi) {
        newItem.poi = poi
      }
    }

    if (isEditing && selectedScheduleIndex >= 0) {
      schedules[selectedScheduleIndex] = newItem
    } else {
      schedules.push(newItem)
    }

    schedules.sort((a, b) => a.startTime.localeCompare(b.startTime))

    const allSchedules = { ...this.data.schedules }
    allSchedules[dayNum] = schedules

    this.setData({
      schedules,
      currentDaySchedule: schedules,
      schedules: allSchedules,
      showAddDialog: false,
      showDetailDialog: false,
      isEditing: false
    })

    wx.showToast({ 
      title: isEditing ? '已更新' : '已添加', 
      icon: 'success' 
    })
  },

  toggleMealSection() {
    const showMealSection = !this.data.showMealSection
    if (showMealSection && this.data.mealSuggestions.length === 0) {
      this.generateMealSuggestions()
    }
    this.setData({ showMealSection })
  },

  generateMealSuggestions() {
    const suggestions = [
      { mealTime: '早餐 08:00', name: '酒店早餐', type: '酒店提供' },
      { mealTime: '午餐 12:00', name: '当地特色餐厅', type: '中餐' },
      { mealTime: '下午茶 15:00', name: '咖啡厅/茶馆', type: '休闲' },
      { mealTime: '晚餐 18:30', name: '美食街/夜市', type: '当地美食' }
    ]

    const destination = this.data.destination
    const nearbyRestaurants = this.getNearbyRestaurants(destination)

    if (nearbyRestaurants.length > 0) {
      suggestions.splice(1, 0, {
        mealTime: '午餐 12:00',
        name: nearbyRestaurants[0].name,
        type: nearbyRestaurants[0].type
      })

      if (nearbyRestaurants.length > 1) {
        suggestions.splice(3, 0, {
          mealTime: '晚餐 18:30',
          name: nearbyRestaurants[1].name,
          type: nearbyRestaurants[1].type
        })
      }
    }

    this.setData({ mealSuggestions: suggestions })
  },

  getNearbyRestaurants(cityName) {
    const restaurantDB = {
      '北京': [
        { name: '全聚德烤鸭店', type: '北京菜' },
        { name: '东来顺火锅', type: '涮羊肉' }
      ],
      '上海': [
        { name: '南翔小笼包', type: '本帮菜' },
        { name: '上海老饭店', type: '本帮菜' }
      ],
      '成都': [
        { name: '小龙坎火锅', type: '火锅' },
        { name: '红杏酒家', type: '川菜' }
      ],
      '川西': [
        { name: '康定情寨', type: '藏餐' },
        { name: '高原牦牛汤锅', type: '藏餐' }
      ],
      '宜宾': [
        { name: '宜宾燃面馆', type: '川菜' },
        { name: '李庄白肉馆', type: '川菜' }
      ],
      '重庆': [
        { name: '珮姐老火锅', type: '火锅' },
        { name: '重庆小面50强', type: '小面' }
      ],
      '西安': [
        { name: '老孙家泡馍', type: '泡馍' },
        { name: '西安饭庄', type: '陕菜' }
      ]
    }

    return restaurantDB[cityName] || restaurantDB['成都']
  },

  addMealToSchedule(e) {
    const meal = e.currentTarget.dataset.meal
    const dayNum = this.data.currentDateIndex + 1
    const schedules = [...this.data.currentDaySchedule]

    const timeParts = meal.mealTime.split(' ')
    const mealTime = timeParts[1]

    let startTime = mealTime
    let endTime = ''
    if (mealTime.includes('早餐')) {
      endTime = '09:00'
    } else if (mealTime.includes('午餐')) {
      startTime = '12:00'
      endTime = '13:30'
    } else if (mealTime.includes('下午茶')) {
      startTime = '15:00'
      endTime = '16:00'
    } else if (mealTime.includes('晚餐')) {
      startTime = '18:30'
      endTime = '20:00'
    }

    const newItem = {
      id: Date.now(),
      type: 'restaurant',
      name: meal.name,
      startTime,
      endTime,
      detail: meal.type,
      notes: '',
      poiTitle: meal.name
    }

    schedules.push(newItem)
    schedules.sort((a, b) => a.startTime.localeCompare(b.startTime))

    const allSchedules = { ...this.data.schedules }
    allSchedules[dayNum] = schedules

    this.setData({ 
      currentDaySchedule: schedules,
      schedules: allSchedules
    })

    wx.showToast({ title: '已添加', icon: 'success' })
  },

  goBack() {
    wx.switchTab({
      url: '/pages/onboarding/onboarding'
    })
  }
})