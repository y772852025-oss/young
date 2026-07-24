import axiosInstance from './axiosInstance'

export const AuthAPI = {
  login: (username: string, password: string) => {
    return axiosInstance.post('/auth/login', { username, password })
  },
  logout: () => {
    return axiosInstance.post('/auth/logout')
  }
}
