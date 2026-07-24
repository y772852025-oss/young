import { Request, Response } from 'express'
import { UserService } from '../services/UserService'

export const UserController = {
  getAllUsers: async (req: Request, res: Response) => {
    try {
      const { page = 1, pageSize = 10, keyword, departmentId, status } = req.query

      const result = await UserService.getAllUsers(
        Number(page),
        Number(pageSize),
        keyword as string,
        departmentId !== undefined ? Number(departmentId) : undefined,
        status !== undefined ? Number(status) : undefined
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

  getUserById: async (req: Request, res: Response) => {
    try {
      const { id } = req.params
      const user = await UserService.getUserById(Number(id))

      res.json({
        success: true,
        data: user
      })
    } catch (error) {
      res.status(400).json({
        success: false,
        message: (error as Error).message
      })
    }
  },

  createUser: async (req: Request, res: Response) => {
    try {
      const user = (req as any).user
      const { username, nickname, password, phone, department_id, role_id, status } = req.body

      const result = await UserService.createUser(
        { username, nickname, password, phone, department_id, role_id, status },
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

  updateUser: async (req: Request, res: Response) => {
    try {
      const user = (req as any).user
      const { id } = req.params
      const { nickname, password, phone, department_id, role_id, status } = req.body

      const result = await UserService.updateUser(
        Number(id),
        { nickname, password, phone, department_id, role_id, status },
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

  deleteUser: async (req: Request, res: Response) => {
    try {
      const user = (req as any).user
      const { id } = req.params

      await UserService.deleteUser(Number(id), user.id, user.username, req.ip || '')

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
  },

  updateUserStatus: async (req: Request, res: Response) => {
    try {
      const user = (req as any).user
      const { id } = req.params
      const { status } = req.body

      const result = await UserService.updateUserStatus(Number(id), status, user.id, user.username, req.ip || '')

      res.json({
        success: true,
        message: status === 1 ? '启用成功' : '禁用成功',
        data: result
      })
    } catch (error) {
      res.status(400).json({
        success: false,
        message: (error as Error).message
      })
    }
  },

  getCoaches: async (req: Request, res: Response) => {
    try {
      const coaches = await UserService.getCoaches()

      res.json({
        success: true,
        data: coaches
      })
    } catch (error) {
      res.status(400).json({
        success: false,
        message: (error as Error).message
      })
    }
  }
}
