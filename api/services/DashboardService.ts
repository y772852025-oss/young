import { UserService } from './UserService'
import { RoleService } from './RoleService'
import { DepartmentService } from './DepartmentService'
import { LogService } from './LogService'
import { LogRepository } from '../repositories/LogRepository'

export const DashboardService = {
  getStatistics: async () => {
    const [userCount, activeUserCount, roleCount, departmentCount, todayLogCount] = await Promise.all([
      UserService.getUserCount(),
      UserService.getActiveUserCount(),
      RoleService.getRoleCount(),
      DepartmentService.getDepartmentCount(),
      LogService.getTodayLogCount()
    ])

    return {
      userCount,
      activeUserCount,
      roleCount,
      departmentCount,
      todayLogCount
    }
  },

  getLogTrend: async () => {
    return LogRepository.getDailyTrend(7)
  },

  getLastLoginTime: async () => {
    return LogRepository.getLastLoginTime()
  }
}
