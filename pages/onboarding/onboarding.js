const app = getApp()
const { generateTrip } = require('../../utils/api.js')

Page({
  data: {
    currentStep: 1,
    totalSteps: 4,
    departure: '',
    destination: '',
    days: '',
    budget: '',
    isLoading: false,
    showError: false,
    errorMessage: ''
  },

  onLoad() {
    this.resetState()
  },

  onShow() {
    if (this.data.isLoading) {
      this.setData({ isLoading: false })
    }
  },

  resetState() {
    this.setData({
      currentStep: 1,
      departure: '',
      destination: '',
      days: '',
      budget: '',
      isLoading: false,
      showError: false,
      errorMessage: ''
    })
  },

  handleInputChange(e) {
    const { field } = e.currentTarget.dataset
    this.setData({
      [field]: e.detail.value
    })
    if (this.data.showError) {
      this.setData({ showError: false })
    }
  },

  nextStep() {
    const { currentStep, departure, destination, days, budget } = this.data
    
    if (currentStep === 1) {
      if (!departure.trim()) {
        this.showToast('请输入出发地')
        return
      }
      app.globalData.departure = departure
    } else if (currentStep === 2) {
      if (!destination.trim()) {
        this.showToast('请输入目的地')
        return
      }
      app.globalData.destination = destination
    } else if (currentStep === 3) {
      if (!days.trim() || parseInt(days) <= 0) {
        this.showToast('请输入有效的出行天数')
        return
      }
      if (!budget.trim() || parseInt(budget) <= 0) {
        this.showToast('请输入有效的预算')
        return
      }
      app.globalData.days = parseInt(days)
      app.globalData.budget = parseInt(budget)
      this.startGenerating()
      return
    }
    
    this.setData({ currentStep: currentStep + 1 })
  },

  prevStep() {
    if (this.data.currentStep > 1) {
      this.setData({ currentStep: this.data.currentStep - 1 })
    }
  },

  async startGenerating() {
    this.setData({ isLoading: true, showError: false })
    
    try {
      const result = await generateTrip(
        app.globalData.departure,
        app.globalData.destination,
        app.globalData.days,
        app.globalData.budget
      )
      
      if (result.success) {
        app.setTripData(result.data)
        wx.navigateTo({
          url: '/pages/result/result'
        })
      } else {
        throw new Error('生成失败')
      }
    } catch (error) {
      console.error('生成行程失败:', error)
      this.setData({ 
        isLoading: false, 
        showError: true,
        errorMessage: '网络异常，请稍后重试'
      })
    }
  },

  retryGenerate() {
    this.startGenerating()
  },

  showToast(message) {
    wx.showToast({
      title: message,
      icon: 'none',
      duration: 2000
    })
  }
})