import { Request, Response } from 'express'
import { DepartmentService } from '../services/DepartmentService'

export const DepartmentController = {
  getAllDepartments: async (req: Request, res: Response) => {
    try {
      const { page = 1, pageSize = 10, keyword } = req.query

      const result = await DepartmentService.getAllDepartments(
        Number(page),
        Number(pageSize),
        keyword as string
      )

      res.json({
        success: true,
        data: result
      })
    } catch (error) {
      res.status(400).json({
        success: false,
        message: (error as Error).message
      })
    }
  },

  getDepartmentTree: async (req: Request, res: Response) => {
    try {
      const tree = await DepartmentService.getDepartmentTree()

      res.json({
        success: true,
        data: tree
      })
    } catch (error) {
      res.status(400).json({
        success: false,
        message: (error as Error).message
      })
    }
  },

  getDepartmentById: async (req: Request, res: Response) => {
    try {
      const { id } = req.params
      const department = await DepartmentService.getDepartmentById(Number(id))

      res.json({
        success: true,
        data: department
      })
    } catch (error) {
      res.status(400).json({
        success: false,
        message: (error as Error).message
      })
    }
  },

  createDepartment: async (req: Request, res: Response) => {
    try {
      const user = (req as any).user
      const { name, parent_id, manager, sort_order } = req.body

      const result = await DepartmentService.createDepartment(
        { name, parent_id, manager, sort_order },
        user.id,
        user.username,
        req.ip || ''
      )

      res.json({
        success: true,
        message: '创建成功',
        data: result
      })
    } catch (error) {
      res.status(400).json({
        success: false,
        message: (error as Error).message
      })
    }
  },

  updateDepartment: async (req: Request, res: Response) => {
    try {
      const user = (req as any).user
      const { id } = req.params
      const { name, parent_id, manager, sort_order } = req.body

      const result = await DepartmentService.updateDepartment(
        Number(id),
        { name, parent_id, manager, sort_order },
        user.id,
        user.username,
        req.ip || ''
      )

      res.json({
        success: true,
        message: '更新成功',
        data: result
      })
    } catch (error) {
      res.status(400).json({
        success: false,
        message: (error as Error).message
      })
    }
  },

  deleteDepartment: async (req: Request, res: Response) => {
    try {
      const user = (req as any).user
      const { id } = req.params

      await DepartmentService.deleteDepartment(Number(id), user.id, user.username, req.ip || '')

      res.json({
        success: true,
        message: '删除成功'
      })
    } catch (error) {
      res.status(400).json({
        success: false,
        message: (error as Error).message
      })
    }
  }
}
