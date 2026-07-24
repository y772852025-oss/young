import axiosInstance from './axiosInstance'

export const DashboardAPI = {
  getStatistics: () => {
    return axiosInstance.get('/dashboard/statistics')
  },
  getLogTrend: () => {
    return axiosInstance.get('/dashboard/log-trend')
  },
  getLastLoginTime: () => {
    return axiosInstance.get('/dashboard/last-login-time')
  }
}
