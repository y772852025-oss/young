import { useEffect, useState } from 'react'
import { Users, UserCheck, Shield, Building2, FileText, TrendingUp, Activity, Clock, Zap } from 'lucide-react'
import { DashboardAPI } from '../api/dashboard'

interface Statistics {
  userCount: number
  activeUserCount: number
  roleCount: number
  departmentCount: number
  todayLogCount: number
}

interface TrendItem {
  date: string
  count: number
}

const statCards = [
  { key: 'userCount', label: '用户总数', icon: Users },
  { key: 'activeUserCount', label: '在职用户', icon: UserCheck },
  { key: 'roleCount', label: '角色数量', icon: Shield },
  { key: 'departmentCount', label: '部门数量', icon: Building2 },
  { key: 'todayLogCount', label: '今日操作日志', icon: FileText }
]

export default function Dashboard() {
  const [stats, setStats] = useState<Statistics | null>(null)
  const [trend, setTrend] = useState<TrendItem[]>([])
  const [lastLoginTime, setLastLoginTime] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        await Promise.allSettled([
          DashboardAPI.getStatistics().then(res => {
            if (res.data.success) setStats(res.data.data)
          }).catch(err => console.error('获取统计数据失败:', err)),
          DashboardAPI.getLogTrend().then(res => {
            if (res.data.success) setTrend(res.data.data)
          }).catch(err => console.error('获取趋势数据失败:', err)),
          DashboardAPI.getLastLoginTime().then(res => {
            if (res.data.success) setLastLoginTime(res.data.data)
          }).catch(err => console.error('获取登录时间失败:', err))
        ])
      } catch (error) {
        console.error('获取数据失败:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const maxCount = Math.max(...trend.map(t => t.count), 1)
  const avgCount = trend.length > 0
    ? Math.round(trend.reduce((sum, t) => sum + t.count, 0) / trend.length)
    : 0
  const totalCount = trend.reduce((sum, t) => sum + t.count, 0)

  const formatLoginTime = (timeStr: string) => {
    const [datePart, timePart] = timeStr.split(' ')
    const [year, month, day] = datePart.split('-').map(Number)
    const [hour, minute] = timePart.split(':').map(Number)
    const utcDate = new Date(Date.UTC(year, month - 1, day, hour, minute, 0))
    
    const now = new Date()
    const diff = now.getTime() - utcDate.getTime()
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))

    const hours = utcDate.getHours().toString().padStart(2, '0')
    const mins = utcDate.getMinutes().toString().padStart(2, '0')

    if (days === 0) {
      return `今天 ${hours}:${mins}`
    } else if (days === 1) {
      return `昨天 ${hours}:${mins}`
    } else {
      return `${utcDate.getMonth() + 1}月${utcDate.getDate()}日 ${hours}:${mins}`
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">系统概览</h1>
          <p className="text-gray-500 text-sm mt-1">系统概览</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Clock className="w-4 h-4" />
          <span>{new Date().toLocaleDateString('zh-CN')}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        {statCards.map((card) => {
          const Icon = card.icon
          return (
            <div
              key={card.key}
              className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 hover:shadow-md hover:border-[#256EFF]/30 transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm">{card.label}</p>
                  <p className="text-3xl font-bold text-gray-800 mt-2">
                    {loading ? '---' : stats?.[card.key as keyof Statistics] || 0}
                  </p>
                </div>
                <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center">
                  <Icon className="w-6 h-6 text-[#256EFF]" />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-semibold text-gray-800">操作日志趋势</h2>
              <div className="flex items-center gap-4 mt-1">
                <span className="text-sm text-gray-500">
                  总计 <span className="font-medium text-gray-700">{totalCount}</span> 条
                </span>
                <span className="text-sm text-gray-500">
                  日均 <span className="font-medium text-gray-700">{avgCount}</span> 条
                </span>
              </div>
            </div>
            <span className="text-sm text-gray-400">最近7天</span>
          </div>

          {loading ? (
            <div className="h-56 flex items-center justify-center text-gray-400">加载中...</div>
          ) : (
            <div className="relative">
              {/* Y轴刻度 */}
              <div className="flex">
                <div className="flex flex-col justify-between h-48 pr-3 text-xs text-gray-400">
                  <span>{maxCount}</span>
                  <span>{Math.ceil(maxCount / 2)}</span>
                  <span>0</span>
                </div>

                {/* 柱状图区域 */}
                <div className="flex-1 relative">
                  {/* 网格线 */}
                  <div className="absolute inset-0 flex flex-col justify-between">
                    <div className="border-t border-dashed border-gray-100" />
                    <div className="border-t border-dashed border-gray-100" />
                    <div className="border-t border-dashed border-gray-100" />
                  </div>

                  {/* 柱子和折线 */}
                  <div className="relative h-48 flex items-end justify-around gap-3 px-2">
                    {trend.map((item, index) => {
                      const barHeight = maxCount > 0 ? (item.count / maxCount) * 100 : 0
                      return (
                        <div
                          key={index}
                          className="flex-1 h-full flex flex-col justify-end items-center relative group"
                        >
                          {/* 悬浮提示 */}
                          <div className="absolute -top-8 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-800 text-white text-xs px-2 py-1 rounded whitespace-nowrap z-10">
                            {item.count} 条
                          </div>
                          {/* 柱子 */}
                          <div
                            className="w-full max-w-[36px] bg-gradient-to-t from-[#256EFF] to-[#5B9BFF] rounded-t-md transition-all duration-500 hover:from-[#1E5EDB] hover:to-[#256EFF]"
                            style={{ height: `${barHeight}%` }}
                          />
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>

              {/* X轴标签 */}
              <div className="flex pl-10 mt-2">
                <div className="flex-1 flex justify-around gap-3 px-2">
                  {trend.map((item, index) => (
                    <div key={index} className="flex-1 text-center">
                      <span className="text-xs text-gray-500">{item.date}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">系统状态</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
              <div className="flex items-center gap-3">
                <Activity className="w-5 h-5 text-green-500" />
                <span className="text-gray-700">系统状态</span>
              </div>
              <span className="text-green-600 font-medium">运行正常</span>
            </div>
            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-blue-500" />
                <span className="text-gray-700">最近登录</span>
              </div>
              <span className="text-blue-600 font-medium">
                {lastLoginTime ? formatLoginTime(lastLoginTime) : '-'}
              </span>
            </div>
            <div className="flex items-center justify-between p-4 bg-purple-50 rounded-lg">
              <div className="flex items-center gap-3">
                <Zap className="w-5 h-5 text-purple-500" />
                <span className="text-gray-700">数据更新</span>
              </div>
              <span className="text-purple-600 font-medium">实时更新</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
