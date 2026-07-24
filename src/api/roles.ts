import axiosInstance from './axiosInstance'

export const RolesAPI = {
  getAllRoles: (params: { page: number; pageSize: number; keyword?: string }) => {
    return axiosInstance.get('/roles', { params })
  },
  getRoleById: (id: number) => {
    return axiosInstance.get(`/roles/${id}`)
  },
  createRole: (data: { name: string; code: string; description: string; permissions: string[] }) => {
    return axiosInstance.post('/roles', data)
  },
  updateRole: (id: number, data: { name?: string; code?: string; description?: string; permissions?: string[] }) => {
    return axiosInstance.put(`/roles/${id}`, data)
  },
  deleteRole: (id: number) => {
    return axiosInstance.delete(`/roles/${id}`)
  }
}
