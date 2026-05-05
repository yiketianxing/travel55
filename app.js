App({
  globalData: {
    tripData: null,
    departure: '',
    destination: '',
    days: 0,
    budget: 0,
    mapKey: ''
  },
  
  onLaunch() {
    console.log('AI旅行规划小程序启动')
  },
  
  setTripData(data) {
    this.globalData.tripData = data
  },
  
  getTripData() {
    return this.globalData.tripData
  },
  
  clearTripData() {
    this.globalData.tripData = null
    this.globalData.departure = ''
    this.globalData.destination = ''
    this.globalData.days = 0
    this.globalData.budget = 0
  }
})