export interface User {
  id: number
  username: string
  nickname: string
  password: string
  phone: string
  department_id: number
  role_id: number
  status: number
  created_at: string
  updated_at: string
}

export interface UserWithDetails extends User {
  department_name: string
  role_name: string
}

export interface CreateUserDto {
  username: string
  nickname: string
  password: string
  phone: string
  department_id: number
  role_id: number
  status: number
}

export interface UpdateUserDto {
  nickname?: string
  password?: string
  phone?: string
  department_id?: number
  role_id?: number
  status?: number
}
