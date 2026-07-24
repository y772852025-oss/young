import axiosInstance from './axiosInstance'

export const UsersAPI = {
  getAllUsers: (params: { page: number; pageSize: number; keyword?: string; departmentId?: number; status?: number }) => {
    return axiosInstance.get('/users', { params })
  },
  getUserById: (id: number) => {
    return axiosInstance.get(`/users/${id}`)
  },
  createUser: (data: { username: string; nickname: string; password: string; phone: string; department_id: number; role_id: number; status: number }) => {
    return axiosInstance.post('/users', data)
  },
  updateUser: (id: number, data: { nickname?: string; password?: string; phone?: string; department_id?: number; role_id?: number; status?: number }) => {
    return axiosInstance.put(`/users/${id}`, data)
  },
  deleteUser: (id: number) => {
    return axiosInstance.delete(`/users/${id}`)
  },
  updateUserStatus: (id: number, status: number) => {
    return axiosInstance.put(`/users/${id}/status`, { status })
  },
  getCoaches: () => {
    return axiosInstance.get('/users/list/coaches')
  }
}
