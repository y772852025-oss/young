import { Request, Response, NextFunction } from 'express'
import { AuthService } from '../services/AuthService'

export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.replace('Bearer ', '')

  if (!token) {
    return res.status(401).json({
      success: false,
      message: '未授权，请先登录'
    })
  }

  try {
    const decoded = AuthService.verifyToken(token)
    ;(req as any).user = decoded
    next()
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Token无效'
    })
  }
}
