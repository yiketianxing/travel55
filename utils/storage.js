const TRIP_DATA_KEY = 'trip_data'
const USER_PREF_KEY = 'user_preferences'

const setTripData = (data) => {
  try {
    wx.setStorageSync(TRIP_DATA_KEY, JSON.stringify(data))
    return true
  } catch (e) {
    console.error('存储失败', e)
    return false
  }
}

const getTripData = () => {
  try {
    const data = wx.getStorageSync(TRIP_DATA_KEY)
    return data ? JSON.parse(data) : null
  } catch (e) {
    console.error('读取失败', e)
    return null
  }
}

const removeTripData = () => {
  try {
    wx.removeStorageSync(TRIP_DATA_KEY)
    return true
  } catch (e) {
    console.error('删除失败', e)
    return false
  }
}

const setUserPreferences = (preferences) => {
  try {
    wx.setStorageSync(USER_PREF_KEY, JSON.stringify(preferences))
    return true
  } catch (e) {
    console.error('存储失败', e)
    return false
  }
}

const getUserPreferences = () => {
  try {
    const data = wx.getStorageSync(USER_PREF_KEY)
    return data ? JSON.parse(data) : {}
  } catch (e) {
    console.error('读取失败', e)
    return {}
  }
}

module.exports = {
  setTripData,
  getTripData,
  removeTripData,
  setUserPreferences,
  getUserPreferences
}