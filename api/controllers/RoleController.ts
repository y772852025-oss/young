import { Request, Response } from 'express'
import { RoleService } from '../services/RoleService'

export const RoleController = {
  getAllRoles: async (req: Request, res: Response) => {
    try {
      const { page = 1, pageSize = 10, keyword } = req.query

      const result = await RoleService.getAllRoles(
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

  getRoleById: async (req: Request, res: Response) => {
    try {
      const { id } = req.params
      const role = await RoleService.getRoleById(Number(id))

      res.json({
        success: true,
        data: role
      })
    } catch (error) {
      res.status(400).json({
        success: false,
        message: (error as Error).message
      })
    }
  },

  createRole: async (req: Request, res: Response) => {
    try {
      const user = (req as any).user
      const { name, code, description, permissions } = req.body

      const result = await RoleService.createRole(
        { name, code, description, permissions },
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

  updateRole: async (req: Request, res: Response) => {
    try {
      const user = (req as any).user
      const { id } = req.params
      const { name, code, description, permissions } = req.body

      const result = await RoleService.updateRole(
        Number(id),
        { name, code, description, permissions },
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

  deleteRole: async (req: Request, res: Response) => {
    try {
      const user = (req as any).user
      const { id } = req.params

      await RoleService.deleteRole(Number(id), user.id, user.username, req.ip || '')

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
