import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { UserRepository } from '../repositories/UserRepository'
import { RoleRepository } from '../repositories/RoleRepository'
import { DepartmentRepository } from '../repositories/DepartmentRepository'
import { LogRepository } from '../repositories/LogRepository'

const JWT_SECRET = process.env.JWT_SECRET || 'trae-admin-secret'
const JWT_EXPIRES_IN = '7d'

export const AuthService = {
  login: async (username: string, password: string, ipAddress: string = '') => {
    const user = await UserRepository.findByUsername(username)
    if (!user) {
      await LogRepository.create({
        operator_id: 0,
        operator_name: username,
        module: '认证',
        operation_type: '登录',
        operation_content: `登录失败：账号不存在`,
        ip_address: ipAddress,
        status: 0
      })
      throw new Error('账号或密码错误')
    }

    const isPasswordValid = await bcrypt.compare(password, user.password)
    if (!isPasswordValid) {
      await LogRepository.create({
        operator_id: user.id,
        operator_name: username,
        module: '认证',
        operation_type: '登录',
        operation_content: `登录失败：密码错误`,
        ip_address: ipAddress,
        status: 0
      })
      throw new Error('账号或密码错误')
    }

    if (user.status !== 1) {
      await LogRepository.create({
        operator_id: user.id,
        operator_name: username,
        module: '认证',
        operation_type: '登录',
        operation_content: `登录失败：账号已被禁用`,
        ip_address: ipAddress,
        status: 0
      })
      throw new Error('账号已被禁用')
    }

    const role = await RoleRepository.findById(user.role_id)
    const department = await DepartmentRepository.findById(user.department_id)

    const token = jwt.sign(
      { id: user.id, username: user.username, role: role?.code },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    )

    await LogRepository.create({
      operator_id: user.id,
      operator_name: username,
      module: '认证',
      operation_type: '登录',
      operation_content: `登录成功`,
      ip_address: ipAddress,
      status: 1
    })

    return {
      token,
      user: {
        id: user.id,
        username: user.username,
        nickname: user.nickname,
        role: role?.name || '',
        role_id: user.role_id,
        department: department?.name || '',
        permissions: (user as any).permissions || []
      }
    }
  },

  verifyToken: (token: string) => {
    try {
      return jwt.verify(token, JWT_SECRET) as { id: number; username: string; role: string }
    } catch {
      throw new Error('Token无效')
    }
  },

  hashPassword: async (password: string) => {
    return bcrypt.hash(password, 10)
  }
}
