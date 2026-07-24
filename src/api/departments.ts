import axiosInstance from './axiosInstance'

export const DepartmentsAPI = {
  getAllDepartments: (params: { page: number; pageSize: number; keyword?: string }) => {
    return axiosInstance.get('/departments', { params })
  },
  getDepartmentTree: () => {
    return axiosInstance.get('/departments/tree')
  },
  getDepartmentById: (id: number) => {
    return axiosInstance.get(`/departments/${id}`)
  },
  createDepartment: (data: { name: string; parent_id?: number; manager?: string; sort_order: number }) => {
    return axiosInstance.post('/departments', data)
  },
  updateDepartment: (id: number, data: { name?: string; parent_id?: number; manager?: string; sort_order?: number }) => {
    return axiosInstance.put(`/departments/${id}`, data)
  },
  deleteDepartment: (id: number) => {
    return axiosInstance.delete(`/departments/${id}`)
  }
}
