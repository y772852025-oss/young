import { RoleRepository } from '../repositories/RoleRepository'
import { LogRepository } from '../repositories/LogRepository'
import { CreateRoleDto, UpdateRoleDto } from '../models/Role'

export const RoleService = {
  getAllRoles: async (page: number, pageSize: number, keyword?: string) => {
    return RoleRepository.findAll(page, pageSize, keyword)
  },

  getRoleById: async (id: number) => {
    const role = await RoleRepository.findById(id)
    if (!role) {
      throw new Error('角色不存在')
    }
    return role
  },

  createRole: async (data: CreateRoleDto, operatorId: number, operatorName: string, ipAddress: string) => {
    const existingRole = await RoleRepository.findByCode(data.code)
    if (existingRole) {
      throw new Error('角色标识已存在')
    }

    const role = await RoleRepository.create(data)

    await LogRepository.create({
      operator_id: operatorId,
      operator_name: operatorName,
      module: '角色管理',
      operation_type: '新增',
      operation_content: `新增角色：${role.name}`,
      ip_address: ipAddress
    })

    return role
  },

  updateRole: async (id: number, data: UpdateRoleDto, operatorId: number, operatorName: string, ipAddress: string) => {
    const role = await RoleRepository.findById(id)
    if (!role) {
      throw new Error('角色不存在')
    }

    if (data.code && data.code !== role.code) {
      const existingRole = await RoleRepository.findByCode(data.code)
      if (existingRole) {
        throw new Error('角色标识已存在')
      }
    }

    const updatedRole = await RoleRepository.update(id, data)

    await LogRepository.create({
      operator_id: operatorId,
      operator_name: operatorName,
      module: '角色管理',
      operation_type: '编辑',
      operation_content: `编辑角色：${updatedRole.name}`,
      ip_address: ipAddress
    })

    return updatedRole
  },

  deleteRole: async (id: number, operatorId: number, operatorName: string, ipAddress: string) => {
    const role = await RoleRepository.findById(id)
    if (!role) {
      throw new Error('角色不存在')
    }

    await RoleRepository.delete(id)

    await LogRepository.create({
      operator_id: operatorId,
      operator_name: operatorName,
      module: '角色管理',
      operation_type: '删除',
      operation_content: `删除角色：${role.name}`,
      ip_address: ipAddress
    })
  },

  getRoleCount: async () => {
    return RoleRepository.count()
  }
}
