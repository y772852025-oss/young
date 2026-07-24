export interface Role {
  id: number
  name: string
  code: string
  description: string
  permissions: string[]
  created_at: string
  updated_at: string
}

export interface CreateRoleDto {
  name: string
  code: string
  description: string
  permissions: string[]
}

export interface UpdateRoleDto {
  name?: string
  code?: string
  description?: string
  permissions?: string[]
}
