import { User, LogOut } from 'lucide-react'
import useAuthStore from '../store/authStore'
import { AuthAPI } from '../api/auth'

interface TopBarProps {
  sidebarCollapsed: boolean
}

export default function TopBar({ sidebarCollapsed }: TopBarProps) {
  const { user, logout } = useAuthStore()

  const handleLogout = async () => {
    try {
      await AuthAPI.logout()
    } finally {
      logout()
      window.location.href = '/login'
    }
  }

  return (
    <header
      className={`fixed top-0 right-0 h-16 bg-white border-b border-slate-100 flex items-center justify-between px-6 z-30 transition-all duration-300 ${
        sidebarCollapsed ? 'left-16' : 'left-56'
      }`}
    >
      <div className="text-gray-800 font-medium">
        {user && (
          <span className="text-sm text-gray-500">欢迎回来，</span>
        )}
      </div>

      <div className="flex items-center gap-4">
        {user && (
          <>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-gray-600">{user.nickname}</span>
              <span className="text-gray-400">|</span>
              <span className="text-gray-500">{user.role}</span>
              <span className="text-gray-400">|</span>
              <span className="text-gray-500">{user.department}</span>
            </div>
            <div className="w-px h-6 bg-gray-200" />
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-sm text-gray-600 hover:text-red-500 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>退出登录</span>
            </button>
            <div className="w-8 h-8 rounded-full bg-[#256EFF] flex items-center justify-center">
              <User className="w-4 h-4 text-white" />
            </div>
          </>
        )}
      </div>
    </header>
  )
}
