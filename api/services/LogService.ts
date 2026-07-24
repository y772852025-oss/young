import { LogRepository } from '../repositories/LogRepository'

export const LogService = {
  getAllLogs: async (page: number, pageSize: number, operator?: string, module?: string, operationType?: string, startTime?: string, endTime?: string) => {
    return LogRepository.findAll(page, pageSize, operator, module, operationType, startTime, endTime)
  },

  getLogById: async (id: number) => {
    const log = await LogRepository.findById(id)
    if (!log) {
      throw new Error('日志不存在')
    }
    return log
  },

  getLogCount: async () => {
    return LogRepository.count()
  },

  getTodayLogCount: async () => {
    return LogRepository.countToday()
  }
}
