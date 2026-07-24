import { Request, Response } from 'express'
import { AuthService } from '../services/AuthService'
import { LogRepository } from '../repositories/LogRepository'

export const AuthController = {
  login: async (req: Request, res: Response) => {
    try {
      const { username, password } = req.body

      if (!username || !password) {
        return res.status(400).json({
          success: false,
          message: '请输入账号和密码'
        })
      }

      const ipAddress = req.ip || req.connection?.remoteAddress || ''

      const result = await AuthService.login(username, password, ipAddress)

      res.json({
        success: true,
        message: '登录成功',
        data: result
      })
    } catch (error) {
      res.status(400).json({
        success: false,
        message: (error as Error).message
      })
    }
  },

  logout: async (req: Request, res: Response) => {
    try {
      const user = (req as any).user

      await LogRepository.create({
        operator_id: user.id,
        operator_name: user.username,
        module: '认证',
        operation_type: '退出',
        operation_content: `退出成功`,
        ip_address: req.ip || ''
      })

      res.json({
        success: true,
        message: '退出成功'
      })
    } catch (error) {
      res.status(400).json({
        success: false,
        message: (error as Error).message
      })
    }
  }
}
