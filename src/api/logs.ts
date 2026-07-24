import axiosInstance from './axiosInstance'

export const LogsAPI = {
  getAllLogs: (params: { page: number; pageSize: number; operator?: string; module?: string; operationType?: string; startTime?: string; endTime?: string }) => {
    return axiosInstance.get('/logs', { params })
  },
  getLogById: (id: number) => {
    return axiosInstance.get(`/logs/${id}`)
  }
}
