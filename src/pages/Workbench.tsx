import { useEffect, useState, useMemo } from 'react'
import { TrendingUp, TrendingDown, Users, DollarSign, Target, AlertCircle, CheckCircle2, Clock, Calendar, CalendarDays, RefreshCw, Plus, Search, ChevronDown, BookOpen, Users2, ClipboardList, Bell, Phone, MessageCircle } from 'lucide-react'
import { usePermission } from '../store/usePermission'
import useAuthStore from '../store/authStore'
import Modal from '../components/Modal'

interface WorkbenchStats {
  monthlyIncome: number
  monthlyExpense: number
  netProfit: number
  profitRate: number
  activeMembers: number
  newMembers: number
  budgetUsage: number
  incomeGrowth: number
}

interface TrendItem {
  date: string
  income: number
  expense: number
}

interface TodoDetailItem {
  id: number
  name: string
  phone?: string
  coachId: number
  detail?: string
  status: 'pending' | 'processing' | 'completed'
}

interface TodoItem {
  id: number
  title: string
  description: string
  count: number
  icon: 'alert' | 'check' | 'clock' | 'calendar' | 'phone'
  items: TodoDetailItem[]
}

interface Member {
  id: number
  name: string
  phone: string
  avatar: string
  target: string
  coach_id: number
  coach: string
  cardType: 'monthly' | 'quarterly' | 'yearly'
  startDate: string
  remainingPrivate: number
  lastVisit: string
  status: ('normal' | 'low_hours' | 'expiring' | 'inactive' | 'expired')[]
  updatedAt: string
}

interface ScheduleItem {
  id: number
  date: string
  day: string
  time: string
  memberName: string
  courseType: string
  status: 'completed' | 'pending' | 'confirm' | 'leave'
}

const coachesData = [
  { id: 9, name: '刘哲明', englishName: 'MAX' },
  { id: 13, name: '高斌梅', englishName: 'MAGGIE' },
  { id: 14, name: '王志强', englishName: 'ALEX' },
  { id: 15, name: '李雨萱', englishName: 'LUNA' },
  { id: 16, name: '张伟', englishName: 'JACK' },
  { id: 17, name: '陈婷', englishName: 'CHLOE' },
  { id: 18, name: '刘浩宇', englishName: 'ERIC' },
  { id: 19, name: '周雅琪', englishName: 'ANGELA' }
]

const getCoachName = (coachId: number | string): string => {
  const id = Number(coachId)
  const coach = coachesData.find(c => c.id === id)
  return coach ? coach.name : '未知教练'
}

const getCoachEnglishName = (coachId: number | string): string => {
  const id = Number(coachId)
  const coach = coachesData.find(c => c.id === id)
  return coach ? coach.englishName : ''
}

const todoItems: TodoItem[] = [
  {
    id: 1,
    title: '会员私教课少于3节',
    description: '建议安排续课跟进',
    count: 6,
    icon: 'alert',
    items: [
      { id: 101, name: '刘德', phone: '138****0001', coachId: 1, detail: '剩余0节私教课', status: 'pending' },
      { id: 102, name: '韩凡', phone: '138****0002', coachId: 2, detail: '剩余0节私教课', status: 'pending' },
      { id: 103, name: '林峻', phone: '138****0004', coachId: 1, detail: '剩余2节私教课', status: 'processing' },
      { id: 104, name: '赵铭', phone: '138****0006', coachId: 2, detail: '剩余0节私教课', status: 'pending' },
      { id: 105, name: '孙丽', phone: '138****0008', coachId: 1, detail: '剩余0节私教课', status: 'pending' },
      { id: 106, name: '张伟', phone: '138****0009', coachId: 3, detail: '剩余1节私教课', status: 'pending' }
    ]
  },
  {
    id: 2,
    title: '退款申请待确认',
    description: '合计 ¥7,800',
    count: 2,
    icon: 'check',
    items: [
      { id: 201, name: '李明', phone: '139****1111', coachId: 1, detail: '季度卡退款 ¥3,200', status: 'pending' },
      { id: 202, name: '王芳', phone: '139****2222', coachId: 2, detail: '年度卡退款 ¥4,600', status: 'pending' }
    ]
  },
  {
    id: 3,
    title: '课程已完成未写训练记录',
    description: '影响服务复盘',
    count: 4,
    icon: 'clock',
    items: [
      { id: 301, name: '陈雨桐', phone: '138****0003', coachId: 2, detail: '7月14日私教课', status: 'pending' },
      { id: 302, name: '何欣', phone: '138****0007', coachId: 1, detail: '7月15日私教课', status: 'pending' },
      { id: 303, name: '林峻', phone: '138****0004', coachId: 1, detail: '7月12日私教课', status: 'processing' },
      { id: 304, name: '周文琪', phone: '138****0005', coachId: 3, detail: '7月9日私教课', status: 'pending' }
    ]
  },
  {
    id: 4,
    title: '会员超过30天未到店',
    description: '建议电话回访',
    count: 3,
    icon: 'calendar',
    items: [
      { id: 401, name: '赵铭', phone: '138****0006', coachId: 2, detail: '上次到店: 6月2日', status: 'pending' },
      { id: 402, name: '孙丽', phone: '138****0008', coachId: 1, detail: '上次到店: 6月30日', status: 'pending' },
      { id: 403, name: '刘洋', phone: '138****0010', coachId: 3, detail: '上次到店: 5月28日', status: 'processing' }
    ]
  }
]

const initialMembers: Member[] = [
  { id: 1, name: '刘德', phone: '13800138001', avatar: '刘', target: '减脂塑形', coach_id: 9, coach: '刘哲明', cardType: 'monthly', startDate: '2026-06-20', remainingPrivate: 0, lastVisit: '2026-07-15', status: ['normal'], updatedAt: '2026-07-15T10:00:00Z' },
  { id: 2, name: '韩凡', phone: '13800138002', avatar: '韩', target: '减脂塑形', coach_id: 13, coach: '高斌梅', cardType: 'monthly', startDate: '2026-06-18', remainingPrivate: 0, lastVisit: '2026-07-15', status: ['normal'], updatedAt: '2026-07-15T09:00:00Z' },
  { id: 3, name: '陈雨桐', phone: '13800138003', avatar: '陈', target: '减脂塑形', coach_id: 13, coach: '高斌梅', cardType: 'yearly', startDate: '2026-01-01', remainingPrivate: 8, lastVisit: '2026-07-14', status: ['normal'], updatedAt: '2026-07-14T16:00:00Z' },
  { id: 4, name: '林峻', phone: '13800138004', avatar: '林', target: '增肌', coach_id: 9, coach: '刘哲明', cardType: 'quarterly', startDate: '2026-05-01', remainingPrivate: 2, lastVisit: '2026-07-12', status: ['low_hours'], updatedAt: '2026-07-12T14:00:00Z' },
  { id: 5, name: '周文琪', phone: '13800138005', avatar: '周', target: '体态调整', coach_id: 14, coach: '王志强', cardType: 'quarterly', startDate: '2026-04-15', remainingPrivate: 15, lastVisit: '2026-07-09', status: ['expiring'], updatedAt: '2026-07-09T11:00:00Z' },
  { id: 6, name: '赵铭', phone: '13800138006', avatar: '赵', target: '康复训练', coach_id: 13, coach: '高斌梅', cardType: 'yearly', startDate: '2025-07-01', remainingPrivate: 0, lastVisit: '2026-06-02', status: ['inactive'], updatedAt: '2026-06-02T10:00:00Z' },
  { id: 7, name: '何欣', phone: '13800138007', avatar: '何', target: '减脂', coach_id: 9, coach: '刘哲明', cardType: 'monthly', startDate: '2026-06-25', remainingPrivate: 5, lastVisit: '2026-07-15', status: ['normal'], updatedAt: '2026-07-15T15:00:00Z' },
  { id: 8, name: '孙丽', phone: '13800138008', avatar: '孙', target: '塑形', coach_id: 9, coach: '刘哲明', cardType: 'monthly', startDate: '2026-06-01', remainingPrivate: 0, lastVisit: '2026-06-30', status: ['expired', 'inactive'], updatedAt: '2026-07-01T00:00:00Z' },
  { id: 9, name: '张伟', phone: '13800138009', avatar: '张', target: '增肌', coach_id: 13, coach: '高斌梅', cardType: 'monthly', startDate: '2026-07-10', remainingPrivate: 10, lastVisit: '2026-07-15', status: ['expiring'], updatedAt: '2026-07-15T12:00:00Z' }
]

const getDaysByCardType = (cardType: Member['cardType']) => {
  switch (cardType) {
    case 'monthly': return 30
    case 'quarterly': return 90
    case 'yearly': return 365
    default: return 30
  }
}

const getRemainingDays = (member: Member): number => {
  if (!member.startDate) return 0
  const start = new Date(member.startDate)
  const days = getDaysByCardType(member.cardType)
  const expire = new Date(start.getTime() + days * 24 * 60 * 60 * 1000)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  expire.setHours(0, 0, 0, 0)
  return Math.floor((expire.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
}

const getMemberStatusText = (member: Member) => {
  const remainingDays = getRemainingDays(member)
  if (remainingDays <= 0) return '已过期'
  if (remainingDays <= 7) return `${remainingDays}天后到期`
  return '正常'
}

const getMemberStatusColor = (member: Member) => {
  const remainingDays = getRemainingDays(member)
  if (remainingDays <= 0) return 'bg-gray-100 text-gray-600'
  if (remainingDays <= 7) return 'bg-red-100 text-red-600'
  return 'bg-green-100 text-green-600'
}

const STORAGE_KEY = 'younggym_members'
const DATA_VERSION = 'v4'

const seededRandom = (seed: number) => {
  let s = seed
  return () => {
    s = Math.sin(s) * 10000
    return s - Math.floor(s)
  }
}

const generateWeekSchedule = (memberNames: string[], coachId: number = 0): ScheduleItem[] => {
  const today = new Date()
  const year = today.getFullYear()
  const month = today.getMonth()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  
  const courseTypes = ['臀腿力量', '胸背增肌', '体态评估', '有氧耐力', '康复拉伸', '核心训练', '增肌训练', '功能性训练', '拳击训练', '减脂塑形', '力量训练', '综合体能', '柔韧性训练', '产后恢复']
  const times = ['09:00', '09:30', '10:00', '10:30', '11:00', '14:00', '15:00', '16:00', '18:00', '18:30', '19:00']
  const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  
  const schedule: ScheduleItem[] = []
  let id = 1
  
  const names = memberNames.length > 0 ? memberNames : ['陈雨桐', '林峻', '周文琪', '何欣', '赵铭', '孙悦', '吴磊']
  
  const seed = (year * 10000 + (month + 1) * 100 + coachId) % 10000
  const random = seededRandom(seed)
  
  for (let date = 1; date <= daysInMonth; date++) {
    const dateObj = new Date(year, month, date)
    const dayIndex = dateObj.getDay()
    const day = days[dayIndex]
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(date).padStart(2, '0')}`
    
    const sessionCount = random() > 0.3 ? (Math.floor(random() * 3) + 1) : 0
    
    for (let i = 0; i < sessionCount; i++) {
      let memberName: string
      if (names.length > 0) {
        memberName = names[Math.floor(random() * names.length)]
      } else {
        memberName = '未知会员'
      }
      
      const isPast = dateObj < new Date(today.getFullYear(), today.getMonth(), today.getDate())
      const isToday = dateObj.toDateString() === today.toDateString()
      
      let status: 'completed' | 'pending' | 'confirm' | 'leave' = 'pending'
      if (isPast) {
        status = random() > 0.1 ? 'completed' : 'leave'
      } else if (isToday) {
        status = random() > 0.5 ? 'completed' : 'pending'
      } else {
        status = random() > 0.2 ? 'pending' : 'confirm'
      }
      
      schedule.push({
        id: id++,
        date: dateStr,
        day,
        time: times[Math.floor(random() * times.length)],
        memberName,
        courseType: courseTypes[Math.floor(random() * courseTypes.length)],
        status
      })
    }
  }
  
  return schedule.sort((a, b) => {
    const dateCompare = a.date.localeCompare(b.date)
    return dateCompare !== 0 ? dateCompare : a.time.localeCompare(b.time)
  })
}

const coachSchedule = generateWeekSchedule([])

const filterOptions = ['全部', '即将到期', '低课时', '沉睡', '本月新增']

export default function Workbench() {
  const { role } = usePermission()
  const authStore = useAuthStore()
  const [stats, setStats] = useState<WorkbenchStats | null>(null)
  const [trend, setTrend] = useState<TrendItem[]>([])
  const [loading, setLoading] = useState(true)
  const [members, setMembers] = useState<Member[]>([])
  const [selectedFilter, setSelectedFilter] = useState('全部')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedTodo, setSelectedTodo] = useState<TodoItem | null>(null)
  const [todoItemsState, setTodoItemsState] = useState<TodoItem[]>([])
  const [expandedNotes, setExpandedNotes] = useState<Set<number>>(new Set())
  const [notes, setNotes] = useState<Record<number, string>>({})
  const [todoView, setTodoView] = useState<'pending' | 'completed'>('pending')
  const [timeRange, setTimeRange] = useState<'本月' | '近3个月' | '近6个月' | '近12个月'>('本月')

  const generateTwelveMonthData = () => {
    const now = new Date()
    const monthNames = []
    for (let i = 11; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
      monthNames.push(`${date.getMonth() + 1}月`)
    }
    
    const fixedData = [
      { month: monthNames[0], income: 352000, expense: 168000 },
      { month: monthNames[1], income: 318000, expense: 145000 },
      { month: monthNames[2], income: 365000, expense: 172000 },
      { month: monthNames[3], income: 412000, expense: 198000 },
      { month: monthNames[4], income: 378000, expense: 175000 },
      { month: monthNames[5], income: 405000, expense: 192000 },
      { month: monthNames[6], income: 346000, expense: 162000 },
      { month: monthNames[7], income: 382000, expense: 178000 },
      { month: monthNames[8], income: 324000, expense: 155000 },
      { month: monthNames[9], income: 425000, expense: 227000 },
      { month: monthNames[10], income: 386000, expense: 181000 },
      { month: monthNames[11], income: 386000, expense: 181000 }
    ]
    
    return fixedData
  }

  const twelveMonthData = generateTwelveMonthData()
  const monthlyIncomeAvg = twelveMonthData.reduce((sum, item) => sum + item.income, 0) / 12
  const monthlyExpenseAvg = twelveMonthData.reduce((sum, item) => sum + item.expense, 0) / 12
  const yearlyNetProfit = twelveMonthData.reduce((sum, item) => sum + (item.income - item.expense), 0)

  const generateDailyIncomeData = () => {
    const data = []
    const now = new Date()
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
    const today = now.getDate()
    const currentMonthData = twelveMonthData.find(d => d.month === `${now.getMonth() + 1}月`)
    const totalIncome = currentMonthData?.income || 386000
    
    const fixedDailyWeights = [1.2, 0.9, 1.1, 0.8, 1.3, 1.0, 0.9, 1.2, 1.1, 0.8, 1.0, 1.3, 1.1, 0.9, 1.2, 1.0, 0.8, 1.1, 1.3, 1.0, 0.9]
    
    const dailyAmounts: number[] = []
    for (let i = 0; i < today; i++) {
      dailyAmounts.push(fixedDailyWeights[i % fixedDailyWeights.length])
    }
    
    const totalWeight = dailyAmounts.reduce((sum, w) => sum + w, 0)
    const adjustedAmounts = dailyAmounts.map(w => Math.round((w / totalWeight) * totalIncome))
    const diff = totalIncome - adjustedAmounts.reduce((sum, a) => sum + a, 0)
    adjustedAmounts[0] += diff
    
    for (let i = 0; i < daysInMonth; i++) {
      data.push({
        day: i + 1,
        amount: i < today ? adjustedAmounts[i] : 0
      })
    }
    return data
  }

  const getSelectedRangeIncome = () => {
    const now = new Date()
    const currentMonthIndex = now.getMonth()
    
    switch (timeRange) {
      case '本月': {
        const currentMonthData = twelveMonthData.find(d => d.month === `${currentMonthIndex + 1}月`)
        return currentMonthData?.income || 0
      }
      case '近3个月': {
        const last3Months = twelveMonthData.slice(-3)
        return last3Months.reduce((sum, d) => sum + d.income, 0)
      }
      case '近6个月': {
        const last6Months = twelveMonthData.slice(-6)
        return last6Months.reduce((sum, d) => sum + d.income, 0)
      }
      case '近12个月': {
        return twelveMonthData.reduce((sum, d) => sum + d.income, 0)
      }
      default:
        return 0
    }
  }

  const getIncomeChartData = () => {
    const now = new Date()
    
    switch (timeRange) {
      case '本月': {
        return generateDailyIncomeData().map(d => ({
          label: `${d.day}日`,
          amount: d.amount
        }))
      }
      case '近3个月': {
        return twelveMonthData.slice(-3).map(d => ({
          label: d.month,
          amount: d.income
        }))
      }
      case '近6个月': {
        return twelveMonthData.slice(-6).map(d => ({
          label: d.month,
          amount: d.income
        }))
      }
      case '近12个月': {
        return twelveMonthData.map(d => ({
          label: d.month,
          amount: d.income
        }))
      }
      default:
        return []
    }
  }

  const getMaxYAxisValue = () => {
    const data = getIncomeChartData()
    if (data.length === 0) return 50000
    
    const maxAmount = Math.max(...data.map(d => d.amount))
    const maxValue = Math.ceil(maxAmount / 10000) * 10000
    return Math.max(maxValue, 50000)
  }

  const getYAxisLabels = () => {
    const maxValue = getMaxYAxisValue()
    const labels = []
    for (let i = 5; i >= 0; i--) {
      labels.push(Math.round((i / 5) * (maxValue / 10000)))
    }
    return labels
  }

  const loadMembersData = () => {
    const stored = localStorage.getItem(STORAGE_KEY)
    const storedVersion = localStorage.getItem('younggym_members_version')
    let membersData: Member[] = []
    
    if (stored && storedVersion === DATA_VERSION) {
      try {
        const data = JSON.parse(stored)
        const uniqueMap = new Map<number, any>()
        data.forEach((item: any) => {
          if (!uniqueMap.has(item.id)) {
            const status = Array.isArray(item.status) ? item.status : [item.status || 'normal']
            uniqueMap.set(item.id, {
              ...item,
              phone: item.phone || '',
              coach_id: Number(item.coach_id) || 0,
              coach: item.coach || '',
              cardType: item.cardType || 'monthly',
              startDate: item.startDate || '',
              status,
              updatedAt: item.updatedAt || item.lastVisit || item.startDate || new Date().toISOString()
            })
          }
        })
        membersData = Array.from(uniqueMap.values())
      } catch (e) {
        console.error('解析会员数据失败:', e)
        membersData = initialMembers
      }
    } else {
      membersData = initialMembers
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initialMembers))
      localStorage.setItem('younggym_members_version', DATA_VERSION)
    }
    
    setMembers(membersData)
  }

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      await new Promise(resolve => setTimeout(resolve, 500))
      
      setStats({
        monthlyIncome: 386420,
        monthlyExpense: 181230,
        netProfit: 122980,
        profitRate: 31.8,
        activeMembers: 1286,
        newMembers: 84,
        budgetUsage: 94,
        incomeGrowth: 12.6
      })

      const days = ['周四', '周五', '周六', '周日', '周一', '周二', '周三']
      setTrend(days.map(day => ({
        date: day,
        income: Math.floor(40000 + Math.random() * 20000),
        expense: Math.floor(20000 + Math.random() * 10000)
      })))

      loadMembersData()
      
      const storedTodo = localStorage.getItem('younggym_todo_items')
      if (storedTodo) {
        try {
          setTodoItemsState(JSON.parse(storedTodo))
        } catch (e) {
          console.error('解析待处理数据失败:', e)
          setTodoItemsState([])
        }
      } else {
        setTodoItemsState([])
      }
      setLoading(false)
    }

    fetchData()
  }, [])

  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        loadMembersData()
      }
    }

    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [])

  useEffect(() => {
    localStorage.setItem('younggym_todo_items', JSON.stringify(todoItemsState))
  }, [todoItemsState])

  useEffect(() => {
    if (members.length > 0) {
      const activeMembers = members.filter(m => !m.status.includes('expired')).length
      const now = new Date()
      const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
      const newMembers = members.filter(m => m.startDate.startsWith(currentMonth)).length
      
      setStats(prev => prev ? {
        ...prev,
        activeMembers,
        newMembers
      } : {
        monthlyIncome: 386420,
        monthlyExpense: 181230,
        netProfit: 122980,
        profitRate: 31.8,
        activeMembers,
        newMembers,
        budgetUsage: 94,
        incomeGrowth: 12.6
      })
    }
  }, [members])

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        loadMembersData()
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
  }, [])

  const maxIncome = Math.max(...trend.map(t => t.income), 1)

  const getIcon = (iconType: string) => {
    switch (iconType) {
      case 'alert': return AlertCircle
      case 'check': return CheckCircle2
      case 'clock': return Clock
      case 'calendar': return Calendar
      case 'phone': return Phone
      default: return AlertCircle
    }
  }

  const getIconColor = (iconType: string) => {
    switch (iconType) {
      case 'alert': return 'text-red-500'
      case 'check': return 'text-orange-500'
      case 'clock': return 'text-blue-500'
      case 'calendar': return 'text-purple-500'
      case 'phone': return 'text-green-500'
      default: return 'text-gray-500'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'normal': return 'bg-green-100 text-green-700'
      case 'low_hours': return 'bg-red-100 text-red-700'
      case 'expiring': return 'bg-red-100 text-red-700'
      case 'inactive': return 'bg-blue-100 text-blue-700'
      case 'expired': return 'bg-gray-100 text-gray-600'
      default: return 'bg-gray-100 text-gray-700'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'normal': return '正常'
      case 'low_hours': return '低课时'
      case 'expiring': return '即将到期'
      case 'inactive': return '沉睡'
      case 'expired': return '已过期'
      default: return '未知'
    }
  }

  const getScheduleStatusColor = (status: ScheduleItem['status']) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-700'
      case 'pending': return 'bg-blue-100 text-blue-700'
      case 'confirm': return 'bg-blue-100 text-blue-700'
      case 'leave': return 'bg-red-100 text-red-700'
      default: return 'bg-gray-100 text-gray-700'
    }
  }

  const getScheduleStatusText = (status: ScheduleItem['status']) => {
    switch (status) {
      case 'completed': return '已完成'
      case 'pending': return '待上课'
      case 'confirm': return '待确认'
      case 'leave': return '请假'
      default: return '未知'
    }
  }

  const filteredMembers = members.filter(member => {
    switch (selectedFilter) {
      case '即将到期': return member.status.includes('expiring')
      case '低课时': return member.status.includes('low_hours')
      case '沉睡': return member.status.includes('inactive')
      case '本月新增': return member.lastVisit.startsWith('2026-07')
      default: return true
    }
  })

  const getDynamicTodoItems = (): TodoItem[] => {
    const lowHoursMembers = members.filter(m => m.remainingPrivate <= 3)
    const inactiveMembers = members.filter(m => {
      const lastVisit = new Date(m.lastVisit)
      const today = new Date()
      const diffTime = Math.abs(today.getTime() - lastVisit.getTime())
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
      return diffDays > 30
    })

    const formatPhone = (phone: string) => {
      if (phone.length >= 11) {
        return phone.slice(0, 3) + '****' + phone.slice(7)
      }
      return phone
    }

    const getStoredItemStatus = (itemId: number, todoId: number): 'pending' | 'processing' | 'completed' => {
      const storedTodo = todoItemsState.find(t => t.id === todoId)
      if (storedTodo) {
        const storedItem = storedTodo.items.find(i => i.id === itemId)
        if (storedItem) {
          return storedItem.status
        }
      }
      return 'pending'
    }

    return [
      {
        id: 1,
        title: '会员私教课少于3节',
        description: '建议安排续课跟进',
        count: lowHoursMembers.length,
        icon: 'alert',
        items: lowHoursMembers.map((m) => {
          const itemId = 1000 + m.id
          const storedStatus = getStoredItemStatus(itemId, 1)
          return {
            id: itemId,
            name: m.name,
            phone: formatPhone(m.phone),
            coachId: m.coach_id,
            detail: `剩余${m.remainingPrivate}节私教课`,
            status: storedStatus === 'completed' ? 'completed' : (m.remainingPrivate === 0 ? 'pending' : 'processing') as 'pending' | 'processing'
          }
        })
      },
      {
        id: 2,
        title: '退款申请待确认',
        description: '合计 ¥7,800',
        count: 2,
        icon: 'check',
        items: [
          { id: 201, name: '李明', phone: '139****1111', coachId: 1, detail: '季度卡退款 ¥3,200', status: getStoredItemStatus(201, 2) },
          { id: 202, name: '王芳', phone: '139****2222', coachId: 2, detail: '年度卡退款 ¥4,600', status: getStoredItemStatus(202, 2) }
        ]
      },
      {
        id: 3,
        title: '课程已完成未写训练记录',
        description: '影响服务复盘',
        count: 4,
        icon: 'clock',
        items: [
          { id: 301, name: '陈雨桐', phone: '138****0003', coachId: 2, detail: '7月14日私教课', status: getStoredItemStatus(301, 3) },
          { id: 302, name: '何欣', phone: '138****0007', coachId: 1, detail: '7月15日私教课', status: getStoredItemStatus(302, 3) },
          { id: 303, name: '林峻', phone: '138****0004', coachId: 1, detail: '7月12日私教课', status: getStoredItemStatus(303, 3) },
          { id: 304, name: '周文琪', phone: '138****0005', coachId: 3, detail: '7月9日私教课', status: getStoredItemStatus(304, 3) }
        ]
      },
      {
        id: 4,
        title: '会员超过30天未到店',
        description: '建议电话回访',
        count: inactiveMembers.length,
        icon: 'calendar',
        items: inactiveMembers.map((m) => {
          const itemId = 4000 + m.id
          return {
            id: itemId,
            name: m.name,
            phone: formatPhone(m.phone),
            coachId: m.coach_id,
            detail: `上次到店: ${m.lastVisit}`,
            status: getStoredItemStatus(itemId, 4)
          }
        })
      }
    ]
  }

  const dynamicTodoItems = getDynamicTodoItems()

  const getCoachDynamicTodoItems = (): TodoItem[] => {
    const myLowHoursMembers = myMembers.filter(m => m.remainingPrivate <= 3)
    const myInactiveMembers = myMembers.filter(m => {
      const lastVisit = new Date(m.lastVisit)
      const today = new Date()
      const diffTime = Math.abs(today.getTime() - lastVisit.getTime())
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
      return diffDays > 30
    })

    const formatPhone = (phone: string) => {
      if (phone.length >= 11) {
        return phone.slice(0, 3) + '****' + phone.slice(7)
      }
      return phone
    }

    const getStoredItemStatus = (itemId: number, todoId: number): 'pending' | 'processing' | 'completed' => {
      const storedTodo = todoItemsState.find(t => t.id === todoId)
      if (storedTodo) {
        const storedItem = storedTodo.items.find(i => i.id === itemId)
        if (storedItem) {
          return storedItem.status
        }
      }
      return 'pending'
    }

    const todaySchedule = scheduleData.filter(s => s.date === todayDateStr)
    const completedNoRecord = scheduleData.filter(s => {
      const itemDate = new Date(s.date)
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      itemDate.setHours(0, 0, 0, 0)
      return s.status === 'completed' && itemDate < today
    }).slice(0, 5)

    return [
      {
        id: 1,
        title: '今日私教排课',
        description: '今日课程安排',
        count: todaySchedule.length,
        icon: 'calendar',
        items: todaySchedule.map((s, index) => {
          const itemId = 10000 + index
          const storedStatus = getStoredItemStatus(itemId, 1)
          return {
            id: itemId,
            name: s.memberName,
            phone: '',
            coachId: coachId,
            detail: `${s.time} ${s.courseType}`,
            status: storedStatus === 'completed' ? 'completed' : (s.status === 'completed' ? 'completed' : 'pending') as 'pending' | 'completed'
          }
        })
      },
      {
        id: 2,
        title: '今日会员回访',
        description: '建议电话回访',
        count: myInactiveMembers.length,
        icon: 'phone',
        items: myInactiveMembers.map((m) => {
          const itemId = 2000 + m.id
          const storedStatus = getStoredItemStatus(itemId, 2)
          return {
            id: itemId,
            name: m.name,
            phone: formatPhone(m.phone),
            coachId: m.coach_id,
            detail: `上次到店: ${m.lastVisit}`,
            status: storedStatus === 'completed' ? 'completed' : 'pending'
          }
        })
      },
      {
        id: 3,
        title: '课程已完成未写训练记录',
        description: '影响服务复盘',
        count: completedNoRecord.length,
        icon: 'clock',
        items: completedNoRecord.map((s, index) => {
          const itemId = 3000 + index
          const storedStatus = getStoredItemStatus(itemId, 3)
          return {
            id: itemId,
            name: s.memberName,
            phone: '',
            coachId: coachId,
            detail: `${s.date} ${s.time} ${s.courseType}`,
            status: storedStatus === 'completed' ? 'completed' : 'pending'
          }
        })
      }
    ]
  }

  const pendingTodoCount = dynamicTodoItems.reduce((sum, item) => {
    return sum + item.items.filter(i => i.status !== 'completed').length
  }, 0)

  const keyMembers = members.filter(member => {
    const remainingDays = getRemainingDays(member)
    return remainingDays <= 7 || member.remainingPrivate <= 3
  }).sort((a, b) => {
    const daysA = getRemainingDays(a)
    const daysB = getRemainingDays(b)
    if (daysA <= 0 && daysB > 0) return -1
    if (daysA > 0 && daysB <= 0) return 1
    if (daysA <= 7 && daysB > 7) return -1
    if (daysA > 7 && daysB <= 7) return 1
    if (a.remainingPrivate <= 3 && b.remainingPrivate > 3) return -1
    if (a.remainingPrivate > 3 && b.remainingPrivate <= 3) return 1
    return daysA - daysB
  })

  const isCoach = role === '教练'
  const isBoss = role === 'BOSS' || role === 'super_admin' || role === '总店长'

  const [scheduleData, setScheduleData] = useState<ScheduleItem[]>([])
  
  const coachId = authStore.user?.id || 0
  
  const myMembers = useMemo(() => {
    return members.filter(m => Number(m.coach_id) === coachId)
  }, [members, coachId])
  
  const myMemberCount = useMemo(() => myMembers.length, [myMembers])
  const highFreqMemberCount = useMemo(() => 
    myMembers.filter(m => m.status.includes('normal') && m.remainingPrivate > 5).length, 
    [myMembers]
  )
  const lowHoursMemberCount = useMemo(() => 
    myMembers.filter(m => m.remainingPrivate > 0 && m.remainingPrivate <= 3).length, 
    [myMembers]
  )
  
  useEffect(() => {
    if (isCoach) {
      const storedSchedule = localStorage.getItem(`younggym_schedule_${coachId}`)
      if (storedSchedule) {
        try {
          setScheduleData(JSON.parse(storedSchedule))
          return
        } catch (e) {
          console.error('读取排课数据失败:', e)
        }
      }
      
      const memberNames = myMembers.map(m => m.name)
      setScheduleData(generateWeekSchedule(memberNames, coachId))
    }
  }, [isCoach, coachId])

  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === `younggym_schedule_${coachId}` && e.newValue) {
        try {
          setScheduleData(JSON.parse(e.newValue))
        } catch (e) {
          console.error('读取排课数据失败:', e)
        }
      }
    }

    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [isCoach, coachId])
  
  const todayDateStr = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(new Date().getDate()).padStart(2, '0')}`
  const todayCourseCount = isCoach ? scheduleData.filter(s => s.date === todayDateStr).length : coachSchedule.filter(s => s.date === todayDateStr).length
  
  const coachDynamicTodoItems = isCoach ? getCoachDynamicTodoItems() : dynamicTodoItems
  const todayTodoCount = coachDynamicTodoItems.reduce((sum, item) => {
    return sum + item.items.filter(i => i.status !== 'completed').length
  }, 0)

  if (isCoach) {
    const coachName = getCoachName(coachId)
    const coachEnglishName = getCoachEnglishName(coachId)
    
    return (
      <div>
        <div className="bg-gradient-to-r from-[#256EFF] to-[#1E5EDB] rounded-xl p-6 mb-6 text-white">
          <h1 className="text-2xl font-bold">欢迎，{coachName} ({coachEnglishName})</h1>
          <p className="text-blue-100 mt-2">今日课程安排已就绪，祝您工作顺利！</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-center gap-2 mb-2">
              <BookOpen className="w-4 h-4 text-gray-500" />
              <span className="text-sm text-gray-500">今日课程</span>
            </div>
            <p className="text-3xl font-bold text-gray-800">{todayCourseCount}</p>
            <p className={`text-sm mt-1 ${todayCourseCount === 0 ? 'text-gray-500' : 'text-green-600'}`}>
              {todayCourseCount === 0 ? '轻松一天' : '请加油'}
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-center gap-2 mb-2">
              <Users2 className="w-4 h-4 text-gray-500" />
              <span className="text-sm text-gray-500">我的学员</span>
            </div>
            <p className="text-3xl font-bold text-gray-800">{myMemberCount}</p>
            <p className="text-sm text-green-600 mt-1">高频训练 {highFreqMemberCount} 人</p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-center gap-2 mb-2">
              <ClipboardList className="w-4 h-4 text-gray-500" />
              <span className="text-sm text-gray-500">待处理</span>
            </div>
            <p className="text-3xl font-bold text-gray-800">{todayTodoCount}</p>
            <p className="text-sm text-green-600 mt-1">需今日完成</p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-center gap-2 mb-2">
              <Bell className="w-4 h-4 text-gray-500" />
              <span className="text-sm text-gray-500">剩余课时提醒</span>
            </div>
            <p className="text-3xl font-bold text-gray-800">{lowHoursMemberCount}</p>
            <p className="text-sm text-red-600 mt-1">建议跟进续课</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-semibold text-gray-800">本周私教排课</h2>
                <p className="text-sm text-gray-500 mt-1">课程完成后自动生成课时流水</p>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-2">
              {(() => {
                const today = new Date()
                const dayOfWeek = today.getDay()
                const startOfWeek = new Date(today)
                startOfWeek.setDate(today.getDate() - dayOfWeek)
                
                const dayNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
                
                const currentSchedule = isCoach ? scheduleData : coachSchedule
                const dateMap: Record<string, ScheduleItem[]> = {}
                currentSchedule.forEach((item: ScheduleItem) => {
                  if (item.date && !dateMap[item.date]) dateMap[item.date] = []
                  if (item.date) dateMap[item.date].push(item)
                })
                
                return dayNames.map((day, i) => {
                  const date = new Date(startOfWeek)
                  date.setDate(startOfWeek.getDate() + i)
                  const fullDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
                  const schedules = dateMap[fullDate] || []
                  const isToday = new Date().toDateString() === date.toDateString()
                  
                  return (
                    <div key={i} className={`border border-gray-200 rounded-lg p-2 ${isToday ? 'bg-blue-50' : 'bg-white'}`}>
                      <div className="text-center mb-2">
                        <span className={`text-xs ${isToday ? 'text-blue-600 font-medium' : 'text-gray-500'}`}>{day}</span>
                        <p className={`text-sm font-medium ${isToday ? 'text-blue-600' : 'text-gray-700'}`}>{date.getMonth() + 1}/{date.getDate()}</p>
                      </div>
                      <div className="space-y-2">
                        {schedules.map((s, j) => (
                          <div key={j} className={`text-xs px-2 py-2 rounded ${s.status === 'completed' ? 'bg-green-100 text-green-700' : s.status === 'pending' ? 'bg-blue-100 text-blue-700' : s.status === 'confirm' ? 'bg-orange-100 text-orange-700' : 'bg-red-100 text-red-700'}`}>
                            <p className="font-medium">{s.time}</p>
                            <p className="truncate">{s.memberName}</p>
                            <p className="text-[10px] opacity-70">{s.courseType}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                })
              })()}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-800">今日待处理</h2>
              <span className="px-2 py-0.5 bg-red-50 text-red-600 text-xs rounded-full">{todayTodoCount} 项</span>
            </div>

            <div className="space-y-3">
              {coachDynamicTodoItems.map(item => {
                const Icon = getIcon(item.icon)
                const itemPendingCount = item.items.filter(i => i.status !== 'completed').length
                const itemCompletedCount = item.items.filter(i => i.status === 'completed').length
                if (itemPendingCount === 0 && itemCompletedCount === 0) return null
                return (
                  <div
                    key={item.id}
                    className="p-4 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
                    onClick={() => {
                      setSelectedTodo(item)
                      setIsModalOpen(true)
                    }}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${getIconColor(item.icon)} bg-gray-50`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-800">
                            {item.title}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">{item.description}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="px-2 py-1 bg-red-50 text-red-600 text-xs rounded-full">
                          待处理 {itemPendingCount}
                        </span>
                        <span className="px-2 py-1 bg-green-50 text-green-600 text-xs rounded-full">
                          已处理 {itemCompletedCount}
                        </span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        <Modal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false)
            setSelectedTodo(null)
          }}
          title={selectedTodo?.title || '待处理详情'}
          maxWidth="lg"
        >
          {selectedTodo && (
            <div>
              <p className="text-sm text-gray-500 mb-4">{selectedTodo.description}</p>
              
              <div className="flex items-center gap-2 mb-4">
                <button
                  onClick={() => setTodoView('pending')}
                  className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                    todoView === 'pending'
                      ? 'bg-[#256EFF] text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <Clock className="w-4 h-4" />
                  待处理 ({selectedTodo.items.filter(i => i.status !== 'completed').length})
                </button>
                <button
                  onClick={() => setTodoView('completed')}
                  className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                    todoView === 'completed'
                      ? 'bg-green-500 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  已处理 ({selectedTodo.items.filter(i => i.status === 'completed').length})
                </button>
              </div>
              
              <div className="space-y-3">
                {selectedTodo.items
                  .filter(item => todoView === 'pending' ? item.status !== 'completed' : item.status === 'completed')
                  .map(item => (
                  <div key={item.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-gray-800">{item.name}</span>
                        <span className={`px-2 py-0.5 text-xs rounded-full ${
                          item.status === 'pending' ? 'bg-red-100 text-red-600' :
                          item.status === 'processing' ? 'bg-yellow-100 text-yellow-600' :
                          'bg-green-100 text-green-600'
                        }`}>
                          {item.status === 'pending' ? '待处理' : item.status === 'processing' ? '处理中' : '已完成'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500">{item.detail}</p>
                      {item.phone && (
                        <p className="text-sm text-gray-500 mt-1">{item.phone}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => {
                          setExpandedNotes(prev => {
                            const next = new Set(prev)
                            if (next.has(item.id)) {
                              next.delete(item.id)
                            } else {
                              next.add(item.id)
                            }
                            return next
                          })
                        }}
                        className="flex items-center gap-1 px-3 py-1.5 text-sm text-gray-600 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
                      >
                        {expandedNotes.has(item.id) ? '收起' : '备注'}
                      </button>
                      <button 
                        className={`flex items-center gap-1 px-3 py-1.5 text-sm rounded-lg transition-colors ${
                          item.status === 'completed' 
                            ? 'bg-gray-200 text-gray-600 hover:bg-gray-300' 
                            : 'bg-[#256EFF] text-white hover:bg-[#1E5EDB]'
                        }`}
                        onClick={() => {
                          setTodoItemsState(prev => {
                            const existingIndex = prev.findIndex(t => t.id === selectedTodo.id)
                            let updated: typeof prev
                            
                            if (existingIndex >= 0) {
                              updated = prev.map((todo, idx) => {
                                if (idx === existingIndex) {
                                  return {
                                    ...todo,
                                    items: todo.items.map(todoItem => {
                                      if (todoItem.id === item.id) {
                                        return {
                                          ...todoItem,
                                          status: todoItem.status === 'completed' ? 'pending' : 'completed'
                                        }
                                      }
                                      return todoItem
                                    })
                                  }
                                }
                                return todo
                              })
                            } else {
                              const newStatusItems = selectedTodo.items.map(todoItem => {
                                if (todoItem.id === item.id) {
                                  return {
                                    ...todoItem,
                                    status: (todoItem.status === 'completed' ? 'pending' : 'completed') as 'pending' | 'processing' | 'completed'
                                  }
                                }
                                return todoItem
                              })
                              updated = [...prev, {
                                ...selectedTodo,
                                items: newStatusItems
                              } as TodoItem]
                            }
                            
                            const updatedTodo = updated.find(t => t.id === selectedTodo.id)
                            if (updatedTodo) {
                              setSelectedTodo(updatedTodo)
                            }
                            return updated
                          })
                        }}
                      >
                        {item.status === 'completed' ? '撤销' : '标记完成'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200">
                <span className="text-sm text-gray-500">共 {selectedTodo.items.length} 条记录</span>
                <button 
                  className="flex items-center gap-1 px-4 py-2 text-sm bg-[#256EFF] text-white rounded-lg hover:bg-[#1E5EDB] transition-colors"
                  onClick={() => {
                    setTodoItemsState(prev => {
                      const existingIndex = prev.findIndex(t => t.id === selectedTodo.id)
                      let updated: typeof prev
                      
                      if (existingIndex >= 0) {
                        updated = prev.map((todo, idx) => {
                          if (idx === existingIndex) {
                            return {
                              ...todo,
                              items: todo.items.map(todoItem => ({
                                ...todoItem,
                                status: 'completed'
                              }))
                            }
                          }
                          return todo
                        })
                      } else {
                        updated = [...prev, {
                          ...selectedTodo,
                          items: selectedTodo.items.map(todoItem => ({
                            ...todoItem,
                            status: 'completed'
                          }))
                        } as TodoItem]
                      }
                      
                      const updatedTodo = updated.find(t => t.id === selectedTodo.id)
                      if (updatedTodo) {
                        setSelectedTodo(updatedTodo)
                      }
                      return updated
                    })
                  }}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  全部标记已完成
                </button>
              </div>
            </div>
          )}
        </Modal>
      </div>
    )
  }

  return (
    <div>
      <div className="bg-gradient-to-r from-[#256EFF] to-[#5B9BFF] rounded-xl p-6 mb-6 text-white">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm opacity-80 mb-1">BUSINESS SNAPSHOT</p>
            <h1 className="text-xl font-bold">{role === '总店长' ? 'Young GYM数据一览' : '会员、私教和利润一屏掌握'}</h1>
            <p className="text-sm opacity-60 mt-1">后台管理系统 v1.0</p>
          </div>
          <div className="flex items-center gap-8">
            <div className="text-center">
              <p className="text-xs opacity-80 mb-1">{role === '总店长' ? '今日预约' : '本月收入'}</p>
              <p className="text-2xl font-bold">{role === '总店长' ? '38节' : `¥${stats?.monthlyIncome.toLocaleString() || '---'}`}</p>
            </div>
            {role !== '总店长' && (
              <div className="text-center">
                <p className="text-xs opacity-80 mb-1">净利润率</p>
                <p className="text-2xl font-bold">{stats?.profitRate || '--'}%</p>
              </div>
            )}
            <div className="text-center">
              <p className="text-xs opacity-80 mb-1">待处理</p>
              <p className="text-2xl font-bold">{pendingTodoCount}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-gray-500">{role === '总店长' ? '今日预约' : '本月收入'}</span>
            {role === '总店长' ? (
              <CalendarDays className="w-5 h-5 text-blue-500" />
            ) : (
              <DollarSign className="w-5 h-5 text-green-500" />
            )}
          </div>
          <p className="text-2xl font-bold text-gray-800">
            {role === '总店长' ? '38节' : `¥${(stats?.monthlyIncome || 0).toLocaleString()}`}
          </p>
          <div className="flex items-center gap-1 mt-2 text-sm">
            {role === '总店长' ? (
              <CheckCircle2 className="w-4 h-4 text-green-500" />
            ) : (
              <TrendingUp className="w-4 h-4 text-green-500" />
            )}
            <span className={role === '总店长' ? 'text-gray-500' : 'text-green-500'}>
              {role === '总店长' ? '已完成 21节' : `较上月 +${stats?.incomeGrowth || '--'}%`}
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-gray-500">{role === '总店长' ? '续卡金额' : '本月支出'}</span>
            {role === '总店长' ? (
              <RefreshCw className="w-5 h-5 text-blue-500" />
            ) : (
              <Target className="w-5 h-5 text-orange-500" />
            )}
          </div>
          <p className="text-2xl font-bold text-gray-800">
            {role === '总店长' ? '¥96,800' : `¥${(stats?.monthlyExpense || 0).toLocaleString()}`}
          </p>
          <div className="flex items-center gap-1 mt-2 text-sm">
            {role === '总店长' ? (
              <>
                <Clock className="w-4 h-4 text-orange-500" />
                <span className="text-orange-500">待跟进 {members.filter(m => getRemainingDays(m) <= 0).length}人</span>
              </>
            ) : (
              <>
                <span className="text-gray-500">预算内 </span>
                <span className="text-green-500">{stats?.budgetUsage || '--'}%</span>
              </>
            )}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-gray-500">{role === '总店长' ? '低课时会员' : '净利润'}</span>
            {role === '总店长' ? (
              <AlertCircle className="w-5 h-5 text-red-500" />
            ) : (
              <TrendingUp className="w-5 h-5 text-[#256EFF]" />
            )}
          </div>
          <p className="text-2xl font-bold text-gray-800">
            {role === '总店长' ? `${members.filter(m => m.remainingPrivate < 3).length}人` : `¥${(stats?.netProfit || 0).toLocaleString()}`}
          </p>
          <div className="flex items-center gap-1 mt-2 text-sm">
            {role === '总店长' ? (
              <>
                <AlertCircle className="w-4 h-4 text-red-500" />
                <span className="text-red-500">少于3节</span>
              </>
            ) : (
              <>
                <span className="text-gray-500">利润率 </span>
                <span className="text-[#256EFF]">{stats?.profitRate || '--'}%</span>
              </>
            )}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-gray-500">有效会员</span>
            <Users className="w-5 h-5 text-purple-500" />
          </div>
          <p className="text-2xl font-bold text-gray-800">{(stats?.activeMembers || 0).toLocaleString()}</p>
          <div className="flex items-center gap-1 mt-2 text-sm">
            <span className="text-gray-500">本月新增 </span>
            <span className="text-purple-500">{stats?.newMembers || '--'}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[70%_30%] gap-6 mb-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 h-[410px] flex flex-col">
          <div className="flex items-center justify-between mb-4 flex-shrink-0">
            <h2 className="text-lg font-semibold text-gray-800">重点会员动态</h2>
            <span className="px-2 py-0.5 bg-red-50 text-red-600 text-xs rounded-full">{keyMembers.length} 人</span>
          </div>
          <p className="text-sm text-gray-500 mb-4 flex-shrink-0">即将到期、已过期与低课时会员名单</p>

          <div className="overflow-auto flex-1">
            <table className="w-full">
              <thead className="bg-gray-50 sticky top-0">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">会员</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">目标</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">所属教练</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">卡状态</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">剩余私教</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">最近到店</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">状态</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {keyMembers.map(member => (
                  <tr key={member.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 text-xs font-medium">
                          {member.avatar}
                        </div>
                        <span className="text-sm font-medium text-gray-800">{member.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{member.target}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{member.coach || '-'}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 text-xs rounded-full ${getMemberStatusColor(member)}`}>
                        {getMemberStatusText(member)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-800">{member.remainingPrivate}节</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{member.lastVisit}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {member.status.map((s, idx) => (
                          <span key={idx} className={`px-2 py-0.5 text-xs rounded-full ${getStatusColor(s)}`}>
                            {getStatusText(s)}
                          </span>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {keyMembers.length === 0 && (
            <div className="text-center text-sm text-gray-400 py-6">
              暂无重点会员动态
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 h-[410px]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800">今日待处理</h2>
            <span className="px-2 py-0.5 bg-red-50 text-red-600 text-xs rounded-full">{pendingTodoCount} 项</span>
          </div>
          <p className="text-sm text-gray-500 mb-4">店长与老板需要关注的异常事项</p>

          <div className="space-y-3">
            {dynamicTodoItems.map(item => {
              const Icon = getIcon(item.icon)
              const itemPendingCount = item.items.filter(i => i.status !== 'completed').length
              return (
                <div
                  key={item.id}
                  className="p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                  onClick={() => {
                    setSelectedTodo(item)
                    setIsModalOpen(true)
                  }}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <Icon className={`w-5 h-5 mt-0.5 ${getIconColor(item.icon)}`} />
                      <div>
                        <p className="text-sm font-medium text-gray-800">
                          {itemPendingCount} {item.title}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">{item.description}</p>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {role === '总店长' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 mt-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-6">
              <div>
                <h2 className="text-xl font-bold text-gray-800">收入情况</h2>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-full bg-green-50 flex items-center justify-center">
                  <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                  </svg>
                </div>
                <div>
                  <div className="text-lg font-bold text-gray-800">¥{(getSelectedRangeIncome() / 10000).toFixed(1)}万</div>
                  <div className="text-xs text-gray-500">{timeRange}收入</div>
                </div>
              </div>
            </div>
            <div className="relative">
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value as '本月' | '近3个月' | '近6个月' | '近12个月')}
                className="appearance-none flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg text-sm text-gray-600 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="本月">本月</option>
                <option value="近3个月">近3个月</option>
                <option value="近6个月">近6个月</option>
                <option value="近12个月">近12个月</option>
              </select>
              <svg className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>

          <div className="relative h-72">
            <div className="absolute left-0 top-0 bottom-5 flex flex-col justify-between">
              {getYAxisLabels().map((value, idx) => {
                return (
                  <div key={idx} className="flex items-center">
                    <span className="text-xs text-gray-400 w-8 text-right mr-3">{value}万</span>
                    <div className="h-px flex-1 border-t border-dashed border-gray-200"></div>
                  </div>
                )
              })}
            </div>
            <div className="absolute inset-0 ml-12 flex items-end justify-around">
              {getIncomeChartData().map((item, index) => {
                const maxValue = getMaxYAxisValue()
                const heightPx = (item.amount / maxValue) * 288
                return (
                  <div key={index} className="flex flex-col items-center" style={{ width: `${100 / getIncomeChartData().length}%` }}>
                    <div className="relative group">
                      <div
                        className="w-5 rounded-md transition-all duration-500 bg-blue-500"
                        style={{ height: `${heightPx}px` }}
                      ></div>
                      <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 bg-blue-500 text-white text-xs px-2 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                        ¥{(item.amount / 10000).toFixed(2)}万
                      </div>
                    </div>
                    <span className="text-xs text-gray-500 mt-3">{item.label}</span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {(role === 'BOSS' || role === 'super_admin') && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 mt-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-6">
              <div>
                <h2 className="text-xl font-bold text-gray-800">近12月收入支出趋势</h2>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-full bg-green-50 flex items-center justify-center">
                    <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-lg font-bold text-gray-800">¥{((stats?.monthlyIncome || 0) / 10000).toFixed(1)}万</div>
                    <div className="text-xs text-gray-500">收入</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-full bg-red-50 flex items-center justify-center">
                    <svg className="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-lg font-bold text-gray-800">¥{((stats?.monthlyExpense || 0) / 10000).toFixed(1)}万</div>
                    <div className="text-xs text-gray-500">支出</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg">
              <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span className="text-sm text-gray-600">近12个月</span>
              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>

          <div className="relative h-72">
            <div className="absolute left-0 top-0 bottom-5 flex flex-col justify-between">
              {[60, 40, 20, 0].map((value, idx) => {
                return (
                  <div key={idx} className="flex items-center">
                    <span className="text-xs text-gray-400 w-10 text-right mr-3">{value}万</span>
                    <div className="h-px flex-1 border-t border-dashed border-gray-200"></div>
                  </div>
                )
              })}
            </div>
            <div className="absolute inset-0 ml-14 flex items-end justify-around">
              {twelveMonthData.map((item, index) => {
                const maxValue = 600000
                const incomeHeightPx = (item.income / maxValue) * 288
                const expenseHeightPx = (item.expense / maxValue) * 288
                return (
                  <div key={index} className="flex flex-col items-center" style={{ width: `${100 / twelveMonthData.length}%` }}>
                    <div className="flex items-end group">
                      <div className="relative">
                        <div
                          className="w-6 rounded-md transition-all duration-500 bg-blue-500"
                          style={{ height: `${incomeHeightPx}px`, minHeight: '4px' }}
                        ></div>
                        <div className="absolute -top-7 left-1/2 transform -translate-x-1/2 bg-blue-500 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                          ¥{(item.income / 10000).toFixed(1)}万
                        </div>
                      </div>
                      <div className="relative ml-1">
                        <div
                          className="w-6 rounded-md transition-all duration-500 bg-orange-400"
                          style={{ height: `${expenseHeightPx}px`, minHeight: '4px' }}
                        ></div>
                        <div className="absolute -top-7 left-1/2 transform -translate-x-1/2 bg-orange-400 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                          ¥{(item.expense / 10000).toFixed(1)}万
                        </div>
                      </div>
                    </div>
                    <span className="text-xs text-gray-500 mt-3">{item.month}</span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setSelectedTodo(null)
        }}
        title={selectedTodo?.title || '待处理详情'}
        maxWidth="lg"
      >
        {selectedTodo && (
          <div>
            <p className="text-sm text-gray-500 mb-4">{selectedTodo.description}</p>
            
            <div className="flex items-center gap-2 mb-4">
              <button
                onClick={() => setTodoView('pending')}
                className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                  todoView === 'pending'
                    ? 'bg-[#256EFF] text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <Clock className="w-4 h-4" />
                待处理 ({selectedTodo.items.filter(i => i.status !== 'completed').length})
              </button>
              <button
                onClick={() => setTodoView('completed')}
                className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                  todoView === 'completed'
                    ? 'bg-green-500 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                已处理 ({selectedTodo.items.filter(i => i.status === 'completed').length})
              </button>
            </div>
            
            <div className="space-y-3">
              {selectedTodo.items
                .filter(item => todoView === 'pending' ? item.status !== 'completed' : item.status === 'completed')
                .map(item => (
                <div key={item.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-gray-800">{item.name}</span>
                      <span className={`px-2 py-0.5 text-xs rounded-full ${
                        item.status === 'pending' ? 'bg-red-100 text-red-600' :
                        item.status === 'processing' ? 'bg-yellow-100 text-yellow-600' :
                        'bg-green-100 text-green-600'
                      }`}>
                        {item.status === 'pending' ? '待处理' : 
                         item.status === 'processing' ? '处理中' : '已完成'}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      {item.phone && (
                        <div className="flex items-center gap-1">
                          <Phone className="w-4 h-4" />
                          <span>{item.phone}</span>
                        </div>
                      )}
                      {item.coachId !== undefined && item.coachId !== null && item.coachId > 0 && (
                        <div className="flex items-center gap-1">
                          <Users2 className="w-4 h-4" />
                          <span>{getCoachName(item.coachId)}</span>
                        </div>
                      )}
                    </div>
                    {item.detail && (
                      <p className="text-sm text-gray-600 mt-2">{item.detail}</p>
                    )}
                    
                    {expandedNotes.has(item.id) && (
                      <div className="mt-3">
                        <textarea
                          className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-[#256EFF] resize-none"
                          rows={3}
                          placeholder="请输入备注..."
                          value={notes[item.id] || ''}
                          onChange={(e) => setNotes(prev => ({ ...prev, [item.id]: e.target.value }))}
                        />
                      </div>
                    )}
                    
                    {notes[item.id] && !expandedNotes.has(item.id) && (
                      <p className="text-sm text-gray-600 mt-2">
                        <span className="text-gray-400">备注：</span>{notes[item.id]}
                      </p>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-2 ml-4">
                    <button 
                      className="flex items-center gap-1 px-3 py-1.5 text-sm text-gray-600 hover:text-[#256EFF] hover:bg-blue-50 rounded-lg transition-colors"
                      onClick={() => setExpandedNotes(prev => {
                        const newSet = new Set(prev)
                        if (newSet.has(item.id)) {
                          newSet.delete(item.id)
                        } else {
                          newSet.add(item.id)
                        }
                        return newSet
                      })}
                    >
                      <MessageCircle className="w-4 h-4" />
                      {expandedNotes.has(item.id) ? '收起' : '备注'}
                    </button>
                    <button 
                      className={`flex items-center gap-1 px-3 py-1.5 text-sm rounded-lg transition-colors ${
                        item.status === 'completed' 
                          ? 'bg-gray-200 text-gray-600 hover:bg-gray-300' 
                          : 'bg-[#256EFF] text-white hover:bg-[#1E5EDB]'
                      }`}
                      onClick={() => {
                        setTodoItemsState(prev => {
                          const existingIndex = prev.findIndex(t => t.id === selectedTodo.id)
                          let updated: typeof prev
                          
                          if (existingIndex >= 0) {
                            updated = prev.map((todo, idx) => {
                              if (idx === existingIndex) {
                                return {
                                  ...todo,
                                  items: todo.items.map(todoItem => {
                                    if (todoItem.id === item.id) {
                                      return {
                                        ...todoItem,
                                        status: todoItem.status === 'completed' ? 'pending' : 'completed'
                                      }
                                    }
                                    return todoItem
                                  })
                                }
                              }
                              return todo
                            })
                          } else {
                            const newStatusItems = selectedTodo.items.map(todoItem => {
                              if (todoItem.id === item.id) {
                                return {
                                  ...todoItem,
                                  status: (todoItem.status === 'completed' ? 'pending' : 'completed') as 'pending' | 'processing' | 'completed'
                                }
                              }
                              return todoItem
                            })
                            updated = [...prev, {
                              ...selectedTodo,
                              items: newStatusItems
                            } as TodoItem]
                          }
                          
                          const updatedTodo = updated.find(t => t.id === selectedTodo.id)
                          if (updatedTodo) {
                            setSelectedTodo(updatedTodo)
                          }
                          return updated
                        })
                      }}
                    >
                      {item.status === 'completed' ? '撤销' : '标记完成'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200">
              <span className="text-sm text-gray-500">共 {selectedTodo.items.length} 条记录</span>
              <button 
                className="flex items-center gap-1 px-4 py-2 text-sm bg-[#256EFF] text-white rounded-lg hover:bg-[#1E5EDB] transition-colors"
                onClick={() => {
                  setTodoItemsState(prev => {
                    const existingIndex = prev.findIndex(t => t.id === selectedTodo.id)
                    let updated: typeof prev
                    
                    if (existingIndex >= 0) {
                      updated = prev.map((todo, idx) => {
                        if (idx === existingIndex) {
                          return {
                            ...todo,
                            items: todo.items.map(todoItem => ({
                              ...todoItem,
                              status: 'completed'
                            }))
                          }
                        }
                        return todo
                      })
                    } else {
                      updated = [...prev, {
                        ...selectedTodo,
                        items: selectedTodo.items.map(todoItem => ({
                          ...todoItem,
                          status: 'completed'
                        }))
                      } as TodoItem]
                    }
                    
                    const updatedTodo = updated.find(t => t.id === selectedTodo.id)
                    if (updatedTodo) {
                      setSelectedTodo(updatedTodo)
                    }
                    return updated
                  })
                }}
              >
                <CheckCircle2 className="w-4 h-4" />
                全部标记为已处理
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}