import { UserRepository } from '../repositories/UserRepository'
import { LogRepository } from '../repositories/LogRepository'
import { AuthService } from './AuthService'
import { CreateUserDto, UpdateUserDto } from '../models/User'

export const UserService = {
  getAllUsers: async (page: number, pageSize: number, keyword?: string, departmentId?: number, status?: number) => {
    return UserRepository.findAll(page, pageSize, keyword, departmentId, status)
  },

  getUserById: async (id: number) => {
    const user = await UserRepository.findById(id)
    if (!user) {
      throw new Error('用户不存在')
    }
    return user
  },

  createUser: async (data: CreateUserDto, operatorId: number, operatorName: string, ipAddress: string) => {
    const existingUser = await UserRepository.findByUsername(data.username)
    if (existingUser) {
      throw new Error('用户名已存在')
    }

    data.password = await AuthService.hashPassword(data.password)
    const user = await UserRepository.create(data)

    await LogRepository.create({
      operator_id: operatorId,
      operator_name: operatorName,
      module: '用户管理',
      operation_type: '新增',
      operation_content: `新增用户：${user.username}`,
      ip_address: ipAddress
    })

    return user
  },

  updateUser: async (id: number, data: UpdateUserDto, operatorId: number, operatorName: string, ipAddress: string) => {
    const user = await UserRepository.findById(id)
    if (!user) {
      throw new Error('用户不存在')
    }

    if (data.password) {
      data.password = await AuthService.hashPassword(data.password)
    }

    const updatedUser = await UserRepository.update(id, data)

    await LogRepository.create({
      operator_id: operatorId,
      operator_name: operatorName,
      module: '用户管理',
      operation_type: '编辑',
      operation_content: `编辑用户：${updatedUser.username}`,
      ip_address: ipAddress
    })

    return updatedUser
  },

  deleteUser: async (id: number, operatorId: number, operatorName: string, ipAddress: string) => {
    const user = await UserRepository.findById(id)
    if (!user) {
      throw new Error('用户不存在')
    }

    if (user.id === operatorId) {
      throw new Error('不能删除自己')
    }

    await UserRepository.delete(id)

    await LogRepository.create({
      operator_id: operatorId,
      operator_name: operatorName,
      module: '用户管理',
      operation_type: '删除',
      operation_content: `删除用户：${user.username}`,
      ip_address: ipAddress
    })
  },

  updateUserStatus: async (id: number, status: number, operatorId: number, operatorName: string, ipAddress: string) => {
    const user = await UserRepository.findById(id)
    if (!user) {
      throw new Error('用户不存在')
    }

    if (user.id === operatorId) {
      throw new Error('不能禁用自己')
    }

    const updatedUser = await UserRepository.update(id, { status })

    const statusText = status === 1 ? '启用' : '禁用'
    await LogRepository.create({
      operator_id: operatorId,
      operator_name: operatorName,
      module: '用户管理',
      operation_type: statusText,
      operation_content: `${statusText}用户：${updatedUser.username}`,
      ip_address: ipAddress
    })

    return updatedUser
  },

  getUserCount: async () => {
    return UserRepository.count()
  },

  getActiveUserCount: async () => {
    return UserRepository.countActive()
  },

  getCoaches: async () => {
    return UserRepository.findCoaches()
  }
}
