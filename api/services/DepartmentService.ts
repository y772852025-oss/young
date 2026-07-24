import { DepartmentRepository } from '../repositories/DepartmentRepository'
import { LogRepository } from '../repositories/LogRepository'
import { CreateDepartmentDto, UpdateDepartmentDto } from '../models/Department'

export const DepartmentService = {
  getAllDepartments: async (page: number, pageSize: number, keyword?: string) => {
    return DepartmentRepository.findAll(page, pageSize, keyword)
  },

  getDepartmentById: async (id: number) => {
    const department = await DepartmentRepository.findById(id)
    if (!department) {
      throw new Error('部门不存在')
    }
    return department
  },

  getDepartmentTree: async () => {
    return DepartmentRepository.getTree()
  },

  createDepartment: async (data: CreateDepartmentDto, operatorId: number, operatorName: string, ipAddress: string) => {
    const department = await DepartmentRepository.create(data)

    await LogRepository.create({
      operator_id: operatorId,
      operator_name: operatorName,
      module: '部门管理',
      operation_type: '新增',
      operation_content: `新增部门：${department.name}`,
      ip_address: ipAddress
    })

    return department
  },

  updateDepartment: async (id: number, data: UpdateDepartmentDto, operatorId: number, operatorName: string, ipAddress: string) => {
    const department = await DepartmentRepository.findById(id)
    if (!department) {
      throw new Error('部门不存在')
    }

    const updatedDepartment = await DepartmentRepository.update(id, data)

    await LogRepository.create({
      operator_id: operatorId,
      operator_name: operatorName,
      module: '部门管理',
      operation_type: '编辑',
      operation_content: `编辑部门：${updatedDepartment.name}`,
      ip_address: ipAddress
    })

    return updatedDepartment
  },

  deleteDepartment: async (id: number, operatorId: number, operatorName: string, ipAddress: string) => {
    const department = await DepartmentRepository.findById(id)
    if (!department) {
      throw new Error('部门不存在')
    }

    const childrenCount = await DepartmentRepository.countChildren(id)
    if (childrenCount > 0) {
      throw new Error('请先删除子部门')
    }

    await DepartmentRepository.delete(id)

    await LogRepository.create({
      operator_id: operatorId,
      operator_name: operatorName,
      module: '部门管理',
      operation_type: '删除',
      operation_content: `删除部门：${department.name}`,
      ip_address: ipAddress
    })
  },

  getDepartmentCount: async () => {
    return DepartmentRepository.count()
  }
}
