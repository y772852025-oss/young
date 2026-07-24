import useAuthStore from './authStore'

export const usePermission = () => {
  const { user } = useAuthStore()

  const hasPermission = (permission: string): boolean => {
    if (!user) {
      return false
    }
    if (user.role === 'BOSS') {
      return true
    }
    if (!user.permissions || user.permissions.length === 0) {
      return false
    }
    if (user.permissions.includes('*')) {
      return true
    }
    return user.permissions.includes(permission)
  }

  const hasAnyPermission = (permissions: string[]): boolean => {
    return permissions.some(p => hasPermission(p))
  }

  return {
    hasPermission,
    hasAnyPermission,
    permissions: user?.permissions || [],
    role: user?.role || ''
  }
}
