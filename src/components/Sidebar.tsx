import { useState, useEffect } from 'react'
import { LayoutDashboard, Users, BadgeCheck, Building2, FileText, ChevronLeft, ChevronRight, Settings, Briefcase, Dumbbell, Users2 } from 'lucide-react'
import logo from '../assets/logo.svg'
import { usePermission } from '../store/usePermission'
import { getSiteSettings } from '../utils/settings'
import useAuthStore from '../store/authStore'

interface SidebarProps {
  currentPath: string
  onNavigate: (path: string) => void
}

const menuItems = [
  { path: '/workbench', icon: Briefcase, label: '工作台', permission: 'workbench:view' },
  { path: '/members', icon: Users2, label: '会员管理', permission: 'members:view' },
  { path: '/coaches', icon: Dumbbell, label: '教练管理', permission: 'coaches:view' },
  { path: '/users', icon: Users, label: '员工管理', permission: 'users:view' },
  { path: '/dashboard', icon: LayoutDashboard, label: '系统概览', permission: 'dashboard:view' },
  { path: '/roles', icon: BadgeCheck, label: '角色管理', permission: 'roles:manage' },
  { path: '/departments', icon: Building2, label: '部门管理', permission: 'departments:manage' },
  { path: '/logs', icon: FileText, label: '操作日志', permission: 'logs:view' },
  { path: '/settings', icon: Settings, label: '系统设置', permission: 'settings:view' }
]

export default function Sidebar({ currentPath, onNavigate }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [siteName, setSiteName] = useState('Young GYM')
  const { hasPermission } = usePermission()
  const { user } = useAuthStore()
  const isCoach = user?.role === '教练'
  const coachId = user?.id || 0

  useEffect(() => {
    const settings = getSiteSettings()
    setSiteName(settings.siteName || 'Young GYM')
  }, [])

  const filteredMenuItems = menuItems.filter(item => {
    return hasPermission(item.permission)
  }).map(item => {
    if (item.path === '/coaches' && isCoach) {
      return { ...item, path: `/coaches/${coachId}`, label: '教练信息' }
    }
    return item
  })

  return (
    <aside
      className={`fixed left-0 top-0 h-screen bg-slate-50 border-r border-slate-200 transition-all duration-300 z-40 ${
        isCollapsed ? 'w-16' : 'w-56'
      }`}
    >
      <div className="flex items-center h-16 px-4 border-b border-slate-200">
        <img src={logo} className="w-8 h-8 mr-3 flex-shrink-0" alt="TRAE Logo" />
        {!isCollapsed && (
          <span className="text-lg font-bold text-[#256EFF]">{siteName}</span>
        )}
      </div>

      <nav className="flex-1 py-4">
        {filteredMenuItems.map((item) => {
          const Icon = item.icon
          const isActive = currentPath === item.path || currentPath.startsWith(item.path + '/')
          return (
            <button
              key={item.path}
              onClick={() => onNavigate(item.path)}
              className={`w-full flex items-center gap-3 px-4 py-3 transition-all duration-200 relative ${
                isActive
                  ? 'text-[#256EFF] font-medium bg-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
              }`}
            >
              {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-[#256EFF] rounded-r" />
              )}
              <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-[#256EFF]' : ''}`} />
              {!isCollapsed && <span>{item.label}</span>}
            </button>
          )
        })}
      </nav>

      

      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-3 top-20 bg-white border border-slate-200 rounded-full p-1 hover:bg-slate-50 transition-colors shadow-sm"
      >
        {isCollapsed ? <ChevronRight className="w-4 h-4 text-gray-600" /> : <ChevronLeft className="w-4 h-4 text-gray-600" />}
      </button>
    </aside>
  )
}
