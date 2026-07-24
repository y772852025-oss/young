export interface Department {
  id: number
  name: string
  parent_id: number
  manager: string
  sort_order: number
  created_at: string
  updated_at: string
}

export interface DepartmentTree extends Department {
  children?: DepartmentTree[]
}

export interface CreateDepartmentDto {
  name: string
  parent_id?: number
  manager?: string
  sort_order: number
}

export interface UpdateDepartmentDto {
  name?: string
  parent_id?: number
  manager?: string
  sort_order?: number
}
