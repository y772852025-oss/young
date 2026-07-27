import { useState, useEffect } from 'react'
import { ArrowLeft, Star, Clock, Heart, Award, Dumbbell, Flame, Target, Activity, Phone, Mail, MapPin, Calendar, TrendingUp, Users, CheckCircle2, Edit3, CalendarDays, BarChart3, Ban, X, Save, Trash2, CheckCircle, AlertCircle, ChevronLeft, ChevronRight, Search, User, Settings, Plus } from 'lucide-react'
import useAuthStore from '../store/authStore'
import Modal from '../components/Modal'

interface Coach {
  id: number
  name: string
  englishName: string
  gender: 'male' | 'female'
  avatar: string
  totalHours: number
  specialties: string[]
  certifications: string[]
  rating: number
  students: number
  yearsExperience: number
  phone: string
  email: string
  address: string
}

const coachesData: Coach[] = [
  {
    id: 9,
    name: '刘哲明',
    englishName: 'MAX',
    gender: 'male',
    avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20male%20fitness%20coach%20portrait%20Asian%20muscular%20confident%20dark%20hair%20studio%20lighting&image_size=square',
    totalHours: 6000,
    specialties: ['增肌训练', '减脂塑形', '体态矫正', '拳击训练'],
    certifications: ['国家一级运动员', 'ACE认证教练', 'ISSA认证教练', '急救证书'],
    rating: 4.9,
    students: 386,
    yearsExperience: 8,
    phone: '13800001111',
    email: 'max@younggym.com',
    address: '阳光健身房总店'
  },
  {
    id: 13,
    name: '高斌梅',
    englishName: 'MAGGIE',
    gender: 'female',
    avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20female%20fitness%20coach%20portrait%20Asian%20athletic%20smiling%20brown%20hair%20studio%20lighting&image_size=square',
    totalHours: 3000,
    specialties: ['私人三项训练', '跑步专项训练', '综合体能训练'],
    certifications: ['国家二级运动员', 'AFAA认证教练', '瑜伽导师认证', '急救证书'],
    rating: 4.8,
    students: 256,
    yearsExperience: 5,
    phone: '13800002222',
    email: 'maggie@younggym.com',
    address: '阳光健身房总店'
  },
  {
    id: 14,
    name: '王志强',
    englishName: 'ALEX',
    gender: 'male',
    avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20male%20fitness%20coach%20portrait%20Asian%20strong%20friendly%20short%20hair%20studio%20lighting&image_size=square',
    totalHours: 4500,
    specialties: ['力量训练', '功能性训练', 'CrossFit', '康复训练'],
    certifications: ['国家健将级运动员', 'CrossFit Level 2', 'FMS认证专家', '急救证书'],
    rating: 4.9,
    students: 420,
    yearsExperience: 10,
    phone: '13800003333',
    email: 'alex@younggym.com',
    address: '阳光健身房总店'
  },
  {
    id: 15,
    name: '李雨萱',
    englishName: 'LUNA',
    gender: 'female',
    avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20female%20fitness%20coach%20portrait%20Asian%20fit%20elegant%20long%20hair%20studio%20lighting&image_size=square',
    totalHours: 2800,
    specialties: ['普拉提', '瑜伽', '体态调整', '产前产后恢复'],
    certifications: ['普拉提认证导师', '瑜伽联盟RYT-200', '孕产康复认证', '急救证书'],
    rating: 4.9,
    students: 312,
    yearsExperience: 6,
    phone: '13800004444',
    email: 'luna@younggym.com',
    address: '阳光健身房总店'
  },
  {
    id: 16,
    name: '张伟',
    englishName: 'JACK',
    gender: 'male',
    avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20male%20fitness%20coach%20portrait%20Asian%20muscular%20energetic%20black%20hair%20studio%20lighting&image_size=square',
    totalHours: 5200,
    specialties: ['爆发力训练', '敏捷训练', '体能测试', '运动表现提升'],
    certifications: ['前国家队运动员', 'USA Weightlifting认证', 'CSCS认证', '急救证书'],
    rating: 4.8,
    students: 298,
    yearsExperience: 9,
    phone: '13800005555',
    email: 'jack@younggym.com',
    address: '阳光健身房总店'
  },
  {
    id: 17,
    name: '陈婷',
    englishName: 'CHLOE',
    gender: 'female',
    avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20female%20fitness%20coach%20portrait%20Asian%20athletic%20confident%20ponytail%20studio%20lighting&image_size=square',
    totalHours: 3500,
    specialties: ['HIIT训练', '有氧舞蹈', '核心训练', '减脂训练营'],
    certifications: ['Les Mills认证教练', 'Zumba认证教练', 'FIBO认证', '急救证书'],
    rating: 4.7,
    students: 456,
    yearsExperience: 7,
    phone: '13800006666',
    email: 'chloe@younggym.com',
    address: '阳光健身房总店'
  },
  {
    id: 18,
    name: '刘浩宇',
    englishName: 'ERIC',
    gender: 'male',
    avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20male%20fitness%20coach%20portrait%20Asian%20lean%20muscular%20handsome%20studio%20lighting&image_size=square',
    totalHours: 4100,
    specialties: ['健美备赛', '肌肉雕刻', '营养规划', '赛季指导'],
    certifications: ['IFBB职业卡持有者', '国家级健美裁判', '运动营养师', '急救证书'],
    rating: 4.9,
    students: 186,
    yearsExperience: 12,
    phone: '13800007777',
    email: 'eric@younggym.com',
    address: '阳光健身房总店'
  },
  {
    id: 19,
    name: '周雅琪',
    englishName: 'ANGELA',
    gender: 'female',
    avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20female%20fitness%20coach%20portrait%20Asian%20slim%20graceful%20black%20hair%20studio%20lighting&image_size=square',
    totalHours: 2200,
    specialties: ['芭蕾塑形', '气质提升', '柔韧性训练', '身心平衡'],
    certifications: ['北京舞蹈学院毕业', 'Ballet Beautiful认证', '瑜伽导师', '急救证书'],
    rating: 4.8,
    students: 268,
    yearsExperience: 4,
    phone: '13800008888',
    email: 'angela@younggym.com',
    address: '阳光健身房总店'
  }
]

interface Member {
  id: number
  name: string
  phone: string
  avatar: string
  target: string
  cardType: 'monthly' | 'quarterly' | 'yearly'
  remainingPrivate: number
  lastVisit: string
  startDate: string
}

const getMembersByCoach = (coachId: number): Member[] => {
  try {
    const stored = localStorage.getItem('younggym_members')
    if (stored) {
      const data = JSON.parse(stored)
      if (Array.isArray(data)) {
        return data
          .filter((member: Member & { coach_id: number }) => Number(member.coach_id) === coachId)
          .map((item: any) => ({
            id: Number(item.id),
            name: item.name,
            phone: item.phone || '',
            avatar: item.avatar || (item.name.charAt(0) || '?'),
            target: item.target || '',
            cardType: (item.cardType || 'monthly') as Member['cardType'],
            remainingPrivate: Number(item.remainingPrivate) || 0,
            lastVisit: item.lastVisit || '',
            startDate: item.startDate || ''
          }))
      }
    }
  } catch (e) {
    console.error('读取会员数据失败:', e)
  }
  return []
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

const seededRandom = (seed: number) => {
  let s = seed
  return () => {
    s = Math.sin(s) * 10000
    return s - Math.floor(s)
  }
}

const getScheduleData = (memberNames: string[], coachId: number): ScheduleItem[] => {
  const courseTypes = ['臀腿力量', '胸背增肌', '体态评估', '有氧耐力', '康复拉伸', '核心训练', '增肌训练', '功能性训练', '拳击训练', '减脂塑形', '力量训练', '综合体能', '柔韧性训练', '产后恢复']
  const times = ['09:00', '09:30', '10:00', '10:30', '11:00', '14:00', '15:00', '16:00', '18:00', '18:30', '19:00']
  const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  const statuses: ScheduleItem['status'][] = ['completed', 'pending', 'confirm', 'leave']
  
  const schedule: ScheduleItem[] = []
  let id = 1
  
  const today = new Date()
  const year = today.getFullYear()
  const month = today.getMonth()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  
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
      if (memberNames.length > 0) {
        memberName = memberNames[Math.floor(random() * memberNames.length)]
      } else {
        memberName = '未知会员'
      }
      
      const isPast = dateObj < new Date(today.getFullYear(), today.getMonth(), today.getDate())
      const isToday = dateObj.toDateString() === today.toDateString()
      
      let status: ScheduleItem['status']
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


interface PerformanceData {
  month: string
  hours: number
  revenue: number
  rating: number
  newStudents: number
}

const getPerformanceData = (): PerformanceData[] => [
  { month: '1月', hours: 120, revenue: 36000, rating: 4.8, newStudents: 8 },
  { month: '2月', hours: 145, revenue: 43500, rating: 4.9, newStudents: 10 },
  { month: '3月', hours: 95, revenue: 28500, rating: 4.7, newStudents: 6 },
  { month: '4月', hours: 200, revenue: 60000, rating: 4.9, newStudents: 18 },
  { month: '5月', hours: 165, revenue: 49500, rating: 4.8, newStudents: 12 },
  { month: '6月', hours: 230, revenue: 69000, rating: 4.9, newStudents: 22 }
]

interface CoachDetailProps {
  coachId: number
  onNavigate: (path: string) => void
}

export default function CoachDetail({ coachId, onNavigate }: CoachDetailProps) {
  const [coach, setCoach] = useState<Coach | null>(null)
  const [members, setMembers] = useState<Member[]>([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuthStore()
  const isBoss = user?.role === 'BOSS' || user?.role === 'super_admin' || user?.role === '总店长'

  const [showEditModal, setShowEditModal] = useState(false)
  const [showScheduleModal, setShowScheduleModal] = useState(false)
  const [showPerformanceModal, setShowPerformanceModal] = useState(false)
  const [showDisableModal, setShowDisableModal] = useState(false)

  const [editForm, setEditForm] = useState<Partial<Coach>>({})
  const [disableReason, setDisableReason] = useState('')

  const [scheduleView, setScheduleView] = useState<'day' | 'week' | 'month'>('month')
  const [scheduleDate, setScheduleDate] = useState(new Date())
  const [scheduleSearch, setScheduleSearch] = useState('')
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [scheduleData, setScheduleData] = useState<ScheduleItem[]>([])
  const [showEditScheduleModal, setShowEditScheduleModal] = useState(false)
  const [editingSchedule, setEditingSchedule] = useState<ScheduleItem | null>(null)
  const [editScheduleForm, setEditScheduleForm] = useState<{
    date: string
    time: string
    memberName: string
    courseType: string
    status: ScheduleItem['status']
  }>({
    date: '',
    time: '',
    memberName: '',
    courseType: '',
    status: 'pending'
  })

  const courseTypes = ['臀腿力量', '胸背增肌', '体态评估', '有氧耐力', '康复拉伸', '核心训练', '增肌训练', '功能性训练', '拳击训练', '减脂塑形', '力量训练', '综合体能', '柔韧性训练', '产后恢复']
  const times = ['09:00', '09:30', '10:00', '10:30', '11:00', '14:00', '15:00', '16:00', '18:00', '18:30', '19:00']

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      await new Promise(resolve => setTimeout(resolve, 300))
      const foundCoach = coachesData.find(c => c.id === coachId)
      const coachMembers = getMembersByCoach(coachId)
      if (foundCoach) {
        setCoach({ ...foundCoach, students: coachMembers.length })
        setEditForm({
          name: foundCoach.name,
          englishName: foundCoach.englishName,
          gender: foundCoach.gender,
          phone: foundCoach.phone,
          email: foundCoach.email,
          address: foundCoach.address,
          yearsExperience: foundCoach.yearsExperience
        })
      } else {
        setCoach(null)
      }
      setMembers(coachMembers)
      const storedSchedule = localStorage.getItem(`younggym_schedule_${coachId}`)
      if (storedSchedule) {
        try {
          setScheduleData(JSON.parse(storedSchedule))
        } catch (e) {
          console.error('读取排课数据失败:', e)
          const memberNames = coachMembers.map(m => m.name)
          const scheduleData = getScheduleData(memberNames, coachId)
          setScheduleData(scheduleData)
          localStorage.setItem(`younggym_schedule_${coachId}`, JSON.stringify(scheduleData))
        }
      } else {
        const memberNames = coachMembers.map(m => m.name)
        const scheduleData = getScheduleData(memberNames, coachId)
        setScheduleData(scheduleData)
        localStorage.setItem(`younggym_schedule_${coachId}`, JSON.stringify(scheduleData))
      }
      setLoading(false)
    }
    fetchData()
  }, [coachId])

  const getSpecialtyIcon = (index: number) => {
    const icons = [Dumbbell, Flame, Target, Activity]
    return icons[index % icons.length]
  }

  const stats = [
    { icon: Clock, label: '累计课时', value: `${coach?.totalHours || 0}+`, color: 'text-blue-600', bg: 'bg-blue-50' },
    { icon: Users, label: '学员数量', value: coach?.students || 0, color: 'text-green-600', bg: 'bg-green-50' },
    { icon: Star, label: '评分', value: coach?.rating || 0, color: 'text-yellow-600', bg: 'bg-yellow-50' },
    { icon: Calendar, label: '从业年限', value: `${coach?.yearsExperience || 0}年`, color: 'text-purple-600', bg: 'bg-purple-50' }
  ]

  const getScheduleStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-600'
      case 'pending': return 'bg-gray-100 text-gray-600'
      case 'confirm': return 'bg-blue-100 text-blue-600'
      case 'leave': return 'bg-red-100 text-red-600'
      default: return 'bg-gray-100 text-gray-600'
    }
  }

  const getScheduleStatusText = (status: string) => {
    switch (status) {
      case 'completed': return '已完成'
      case 'pending': return '待上课'
      case 'confirm': return '待确认'
      case 'leave': return '请假'
      default: return status
    }
  }

  const handleSaveEdit = () => {
    if (!editForm.name || !editForm.englishName) {
      alert('请填写教练姓名')
      return
    }
    setCoach(prev => prev ? { ...prev, ...editForm } as Coach : null)
    setShowEditModal(false)
    alert('教练信息已更新')
  }

  const handleDisable = () => {
    if (!disableReason.trim()) {
      alert('请填写禁用原因')
      return
    }
    setShowDisableModal(false)
    alert(`教练已禁用，原因：${disableReason}`)
    setDisableReason('')
    onNavigate('/coaches')
  }

  const handleAddSchedule = () => {
    const today = new Date()
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
    setEditingSchedule(null)
    setEditScheduleForm({
      date: todayStr,
      time: '18:00',
      memberName: '',
      courseType: '力量训练',
      status: 'pending'
    })
    setShowEditScheduleModal(true)
  }

  const handleEditSchedule = (schedule: ScheduleItem) => {
    setEditingSchedule(schedule)
    setEditScheduleForm({
      date: schedule.date,
      time: schedule.time,
      memberName: schedule.memberName,
      courseType: schedule.courseType,
      status: schedule.status
    })
    setShowEditScheduleModal(true)
  }

  const handleDeleteSchedule = () => {
    if (editingSchedule) {
      setScheduleData(prev => prev.filter(item => item.id !== editingSchedule.id))
      localStorage.setItem(`younggym_schedule_${coachId}`, JSON.stringify(scheduleData))
      setShowEditScheduleModal(false)
      alert('课表已删除')
    }
  }

  const handleSaveSchedule = () => {
    if (!editScheduleForm.date || !editScheduleForm.time || !editScheduleForm.memberName || !editScheduleForm.courseType) {
      alert('请填写完整信息')
      return
    }
    if (editingSchedule) {
      setScheduleData(prev => {
        const updated = prev.map(item => {
          if (item.id === editingSchedule.id) {
            return {
              ...item,
              ...editScheduleForm
            }
          }
          return item
        })
        localStorage.setItem(`younggym_schedule_${coachId}`, JSON.stringify(updated))
        return updated
      })
    } else {
      const newSchedule: ScheduleItem = {
        id: Date.now(),
        ...editScheduleForm,
        coachId: Number(coachId)
      }
      setScheduleData(prev => {
        const updated = [...prev, newSchedule]
        localStorage.setItem(`younggym_schedule_${coachId}`, JSON.stringify(updated))
        return updated
      })
    }
    setShowEditScheduleModal(false)
    alert(editingSchedule ? '课表已更新' : '课表已新增')
  }

  const performanceData = getPerformanceData()
  const totalHours = performanceData.reduce((sum, item) => sum + item.hours, 0)
  const totalRevenue = performanceData.reduce((sum, item) => sum + item.revenue, 0)
  const avgRating = (performanceData.reduce((sum, item) => sum + item.rating, 0) / performanceData.length).toFixed(1)
  const totalNewStudents = performanceData.reduce((sum, item) => sum + item.newStudents, 0)

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-400">
        加载中...
      </div>
    )
  }

  if (!coach) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">未找到该教练信息</p>
        <button
          onClick={() => onNavigate('/coaches')}
          className="mt-4 px-4 py-2 bg-[#256EFF] text-white rounded-lg hover:bg-[#1E5EDB]"
        >
          返回教练列表
        </button>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => onNavigate('/coaches')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          返回教练列表
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="relative h-48 bg-gradient-to-r from-[rgba(37,110,255,0.1)] to-[rgba(91,155,255,0.1)]">
          <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-white to-transparent"></div>
        </div>

        <div className="relative px-6 -mt-20">
          <div className="flex flex-col md:flex-row gap-6">
            <div className="flex-shrink-0">
              <img
                src={coach.avatar}
                alt={coach.name}
                className="w-40 h-40 rounded-xl border-4 border-white shadow-lg object-cover"
              />
              <div className="mt-3 flex gap-2">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${coach.gender === 'male' ? 'bg-blue-100 text-blue-600' : 'bg-pink-100 text-pink-600'}`}>
                  {coach.gender === 'male' ? '男教练' : '女教练'}
                </span>
                <span className="px-3 py-1 bg-[#256EFF] text-white rounded-full text-sm font-medium">
                  {coach.yearsExperience}年经验
                </span>
              </div>
            </div>

            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-bold text-gray-800">{coach.name}</h1>
                <span className="text-lg text-gray-500">({coach.englishName})</span>
                <div className="flex items-center gap-1">
                  <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                  <span className="font-medium text-gray-700">{coach.rating}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                {stats.map((stat, index) => {
                  const Icon = stat.icon
                  return (
                    <div key={index} className="bg-gray-50 rounded-xl p-4 text-center">
                      <div className={`w-10 h-10 mx-auto mb-2 rounded-full ${stat.bg} flex items-center justify-center`}>
                        <Icon className={`w-5 h-5 ${stat.color}`} />
                      </div>
                      <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
                      <p className="text-xs text-gray-500">{stat.label}</p>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="px-6 py-6 space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-gray-50 rounded-xl p-4">
                <h2 className="text-base font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <Award className="w-5 h-5 text-[#256EFF]" />
                  擅长领域
                </h2>
                <div className="flex flex-wrap gap-2">
                  {coach.specialties.map((specialty, index) => {
                    const Icon = getSpecialtyIcon(index)
                    return (
                      <span
                        key={index}
                        className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#256EFF]/10 border border-[#256EFF]/30 rounded-lg text-sm text-[#256EFF]"
                      >
                        <Icon className="w-4 h-4" />
                        {specialty}
                      </span>
                    )
                  })}
                </div>
              </div>

              <div className="bg-gray-50 rounded-xl p-4">
                <h2 className="text-base font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                  资质认证
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {coach.certifications.map((cert, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 bg-white rounded-lg">
                      <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5 text-green-600" />
                      </div>
                      <span className="text-sm text-gray-700">{cert}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <div className="bg-gray-50 rounded-xl p-4">
                <h2 className="text-base font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <User className="w-5 h-5 text-[#256EFF]" />
                  联系信息
                </h2>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-3 bg-white rounded-lg">
                    <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                      <Phone className="w-4 h-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">手机号码</p>
                      <p className="text-sm text-gray-800">{coach.phone}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-white rounded-lg">
                    <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0">
                      <Mail className="w-4 h-4 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">邮箱地址</p>
                      <p className="text-sm text-gray-800">{coach.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-white rounded-lg">
                    <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center flex-shrink-0">
                      <MapPin className="w-4 h-4 text-orange-600" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">工作地址</p>
                      <p className="text-sm text-gray-800">{coach.address}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 rounded-xl p-4">
            <h2 className="text-base font-semibold text-gray-800 mb-3 flex items-center gap-2">
              <Settings className="w-5 h-5 text-[#256EFF]" />
              {isBoss ? '管理操作' : '我的功能'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {isBoss && (
                <button
                  onClick={() => setShowEditModal(true)}
                  className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-colors flex items-center justify-center gap-2"
                >
                  <Edit3 className="w-4 h-4" />
                  编辑教练信息
                </button>
              )}
              <button
                onClick={() => setShowScheduleModal(true)}
                className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-colors flex items-center justify-center gap-2"
              >
                <CalendarDays className="w-4 h-4" />
                查看课表安排
              </button>
              <button
                onClick={() => setShowPerformanceModal(true)}
                className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-colors flex items-center justify-center gap-2"
              >
                <BarChart3 className="w-4 h-4" />
                绩效统计
              </button>
              {isBoss && (
                <button
                  onClick={() => setShowDisableModal(true)}
                  className="px-4 py-2 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600 hover:bg-red-100 hover:border-red-300 transition-colors flex items-center justify-center gap-2"
                >
                  <Ban className="w-4 h-4" />
                  禁用教练
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <Modal isOpen={showEditModal} onClose={() => setShowEditModal(false)} title="编辑教练信息">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">中文姓名</label>
              <input
                type="text"
                value={editForm.name || ''}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#256EFF] focus:border-[#256EFF]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">英文姓名</label>
              <input
                type="text"
                value={editForm.englishName || ''}
                onChange={(e) => setEditForm({ ...editForm, englishName: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#256EFF] focus:border-[#256EFF]"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">性别</label>
            <div className="flex gap-4">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  value="male"
                  checked={editForm.gender === 'male'}
                  onChange={(e) => setEditForm({ ...editForm, gender: e.target.value as 'male' | 'female' })}
                  className="text-[#256EFF]"
                />
                <span>男</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  value="female"
                  checked={editForm.gender === 'female'}
                  onChange={(e) => setEditForm({ ...editForm, gender: e.target.value as 'male' | 'female' })}
                  className="text-[#256EFF]"
                />
                <span>女</span>
              </label>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">联系电话</label>
            <input
              type="text"
              value={editForm.phone || ''}
              onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#256EFF] focus:border-[#256EFF]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">电子邮箱</label>
            <input
              type="email"
              value={editForm.email || ''}
              onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#256EFF] focus:border-[#256EFF]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">所属门店</label>
            <input
              type="text"
              value={editForm.address || ''}
              onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#256EFF] focus:border-[#256EFF]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">从业年限（年）</label>
            <input
              type="number"
              value={editForm.yearsExperience || ''}
              onChange={(e) => setEditForm({ ...editForm, yearsExperience: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#256EFF] focus:border-[#256EFF]"
            />
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={() => setShowEditModal(false)}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
          >
            取消
          </button>
          <button
            onClick={handleSaveEdit}
            className="px-4 py-2 bg-[#256EFF] text-white rounded-lg hover:bg-[#1E5EDB] flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            保存
          </button>
        </div>
      </Modal>

      <Modal isOpen={showScheduleModal} onClose={() => setShowScheduleModal(false)} title={`${coach.name} 课表安排`} fullscreen>
        <div className="flex gap-4 h-full">
          <div className="w-72 flex-shrink-0 bg-gray-50 border-r border-gray-200">
            <div className="p-4">
              <div className="flex items-center justify-between mb-4">
                <button
                  onClick={() => {
                    const newDate = new Date(scheduleDate)
                    newDate.setMonth(newDate.getMonth() - 1)
                    setScheduleDate(newDate)
                  }}
                  className="p-1 hover:bg-gray-200 rounded"
                >
                  <ChevronLeft className="w-4 h-4 text-gray-600" />
                </button>
                <span className="text-sm font-medium text-gray-800">
                  {scheduleDate.getFullYear()}年{scheduleDate.getMonth() + 1}月
                </span>
                <button
                  onClick={() => {
                    const newDate = new Date(scheduleDate)
                    newDate.setMonth(newDate.getMonth() + 1)
                    setScheduleDate(newDate)
                  }}
                  className="p-1 hover:bg-gray-200 rounded"
                >
                  <ChevronRight className="w-4 h-4 text-gray-600" />
                </button>
              </div>
              
              <div className="grid grid-cols-7 gap-1 text-center mb-2">
                {['日', '一', '二', '三', '四', '五', '六'].map((d, i) => (
                  <span key={i} className="text-xs text-gray-500 font-medium">{d}</span>
                ))}
              </div>
              
              <div className="grid grid-cols-7 gap-1">
                {(() => {
                  const year = scheduleDate.getFullYear()
                  const month = scheduleDate.getMonth()
                  const firstDay = new Date(year, month, 1).getDay()
                  const daysInMonth = new Date(year, month + 1, 0).getDate()
                  const lastMonthDays = new Date(year, month, 0).getDate()
                  const today = new Date()
                  
                  const cells = []
                  
                  for (let i = 0; i < firstDay; i++) {
                    const date = lastMonthDays - firstDay + 1 + i
                    cells.push({ date, isCurrentMonth: false, isToday: false })
                  }
                  
                  for (let i = 1; i <= daysInMonth; i++) {
                    const isToday = today.getDate() === i && today.getMonth() === month && today.getFullYear() === year
                    const isSelected = selectedDate && selectedDate.getDate() === i && selectedDate.getMonth() === month && selectedDate.getFullYear() === year
                    cells.push({ date: i, isCurrentMonth: true, isToday, isSelected })
                  }
                  
                  const remainingCells = 42 - cells.length
                  for (let i = 1; i <= remainingCells; i++) {
                    cells.push({ date: i, isCurrentMonth: false, isToday: false })
                  }
                  
                  return cells.map((cell, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        if (cell.isCurrentMonth) {
                          const newDate = new Date(year, month, cell.date)
                          setSelectedDate(newDate)
                          setScheduleDate(newDate)
                        }
                      }}
                      className={`text-center text-xs py-2 rounded-lg transition-colors ${
                        cell.isSelected ? 'bg-blue-500 text-white font-medium' :
                        cell.isToday ? 'bg-blue-100 text-blue-600 font-medium' :
                        cell.isCurrentMonth ? 'text-gray-700 hover:bg-gray-200' : 'text-gray-300'
                      }`}
                    >
                      {cell.date}
                    </button>
                  ))
                })()}
              </div>
              
              <div className="mt-4">
                <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-2">
                  <Search className="w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={scheduleSearch}
                    onChange={(e) => setScheduleSearch(e.target.value)}
                    placeholder="搜索会员、课程"
                    className="w-full text-xs outline-none bg-transparent"
                  />
                </div>
              </div>
              
              <div className="mt-4">
                <p className="text-xs text-gray-500 mb-2">课程类型</p>
                {[
                  { name: '私教课', color: 'bg-blue-100 text-blue-700' },
                  { name: '团课', color: 'bg-green-100 text-green-700' },
                  { name: '训练', color: 'bg-orange-100 text-orange-700' },
                ].map((type, i) => (
                  <div key={i} className={`flex items-center gap-2 py-1.5 px-2 rounded hover:bg-gray-200 cursor-pointer ${type.name === '私教课' ? 'bg-gray-200' : ''}`}>
                    <div className={`w-3 h-3 rounded-sm ${type.color.split(' ')[0]}`}></div>
                    <span className="text-xs text-gray-600">{type.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          <div className="flex-1 flex flex-col">
            <div className="flex items-center justify-between mb-4 px-4">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => {
                    const newDate = new Date(scheduleDate)
                    if (scheduleView === 'day') {
                      newDate.setDate(newDate.getDate() - 1)
                    } else if (scheduleView === 'week') {
                      newDate.setDate(newDate.getDate() - 7)
                    } else {
                      newDate.setMonth(newDate.getMonth() - 1)
                    }
                    setScheduleDate(newDate)
                  }}
                  className="flex items-center gap-1 text-sm text-gray-600 hover:text-gray-800"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-sm font-medium text-gray-800">
                  {scheduleView === 'day' ? `${scheduleDate.getMonth() + 1}月${scheduleDate.getDate()}日` :
                   scheduleView === 'week' ? `${scheduleDate.getMonth() + 1}月第${Math.ceil(scheduleDate.getDate() / 7)}周` :
                   `${scheduleDate.getFullYear()}年${scheduleDate.getMonth() + 1}月`}
                </span>
                <button
                  onClick={() => {
                    const newDate = new Date(scheduleDate)
                    if (scheduleView === 'day') {
                      newDate.setDate(newDate.getDate() + 1)
                    } else if (scheduleView === 'week') {
                      newDate.setDate(newDate.getDate() + 7)
                    } else {
                      newDate.setMonth(newDate.getMonth() + 1)
                    }
                    setScheduleDate(newDate)
                  }}
                  className="flex items-center gap-1 text-sm text-gray-600 hover:text-gray-800"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setScheduleView('day')}
                  className={`text-xs px-3 py-1.5 rounded-md transition-colors ${scheduleView === 'day' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600 hover:text-gray-800'}`}
                >
                  日
                </button>
                <button
                  onClick={() => setScheduleView('week')}
                  className={`text-xs px-3 py-1.5 rounded-md transition-colors ${scheduleView === 'week' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600 hover:text-gray-800'}`}
                >
                  周
                </button>
                <button
                  onClick={() => setScheduleView('month')}
                  className={`text-xs px-3 py-1.5 rounded-md transition-colors ${scheduleView === 'month' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600 hover:text-gray-800'}`}
                >
                  月
                </button>
              </div>
              <button
                onClick={handleAddSchedule}
                className="flex items-center gap-1 px-3 py-1.5 bg-[#256EFF] text-white text-sm rounded-lg hover:bg-[#1E5EDB] transition-colors"
              >
                <Plus className="w-4 h-4" />
                新增
              </button>
            </div>
            
            <div className="flex-1 overflow-auto px-4">
              {scheduleView === 'month' && (
                <>
                  <div className="grid grid-cols-7 gap-1 border-t border-gray-200 mb-1">
                    {['周日', '周一', '周二', '周三', '周四', '周五', '周六'].map((day, i) => (
                      <div key={i} className="text-center text-xs text-gray-500 py-2 font-medium border-b border-gray-200">
                        {day}
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-7 gap-1 min-h-[350px]">
                    {(() => {
                      const year = scheduleDate.getFullYear()
                      const month = scheduleDate.getMonth()
                      const firstDay = new Date(year, month, 1).getDay()
                      const daysInMonth = new Date(year, month + 1, 0).getDate()
                      const today = new Date()
                      
                      const lastMonthDays = new Date(year, month, 0).getDate()
                      const prevMonthDays = firstDay
                      
                      const dateMap: Record<string, ScheduleItem[]> = {}
                      const filteredSchedule = scheduleSearch ?
                        scheduleData.filter(s => s.memberName.includes(scheduleSearch) || s.courseType.includes(scheduleSearch)) :
                        scheduleData
                      filteredSchedule.forEach(item => {
                        if (!dateMap[item.date]) dateMap[item.date] = []
                        dateMap[item.date].push(item)
                      })
                      
                      const dayNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
                      
                      const cells = []
                      
                      for (let i = 0; i < prevMonthDays; i++) {
                        const date = lastMonthDays - prevMonthDays + 1 + i
                        cells.push({ date, day: dayNames[i], isCurrentMonth: false, isToday: false, fullDate: '' })
                      }
                      
                      for (let i = 1; i <= daysInMonth; i++) {
                        const dayIndex = (prevMonthDays + i - 1) % 7
                        const isToday = today.getDate() === i && today.getMonth() === month && today.getFullYear() === year
                        const fullDate = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`
                        cells.push({ date: i, day: dayNames[dayIndex], isCurrentMonth: true, isToday, fullDate })
                      }
                      
                      const remainingCells = 42 - cells.length
                      for (let i = 1; i <= remainingCells; i++) {
                        cells.push({ date: i, day: dayNames[(prevMonthDays + daysInMonth + i - 1) % 7], isCurrentMonth: false, isToday: false, fullDate: '' })
                      }
                      
                      return cells.map((cell, i) => {
                        const schedules = cell.isCurrentMonth ? dateMap[cell.fullDate] || [] : []
                        return (
                          <div key={i} className={`border border-gray-100 p-2 min-h-[80px] ${cell.isToday ? 'bg-blue-50' : !cell.isCurrentMonth ? 'bg-gray-50' : 'bg-white'} hover:bg-gray-50 transition-colors`}>
                            <span className={`text-xs float-right ${cell.isToday ? 'text-blue-600 font-medium' : !cell.isCurrentMonth ? 'text-gray-300' : 'text-gray-500'}`}>{cell.date}</span>
                            <div className="space-y-1 mt-3">
                              {schedules.map((s, j) => (
                                <div 
                                  key={j} 
                                  onClick={() => handleEditSchedule(s)}
                                  className={`text-xs px-2 py-1 rounded truncate cursor-pointer hover:shadow-md transition-shadow ${s.status === 'completed' ? 'bg-green-100 text-green-700' : s.status === 'pending' ? 'bg-blue-100 text-blue-700' : s.status === 'confirm' ? 'bg-orange-100 text-orange-700' : 'bg-red-100 text-red-700'}`} 
                                  title={`${s.time} ${s.memberName} - ${s.courseType}`}
                                >
                                  <span className="opacity-70 mr-1">{s.time}</span>{s.memberName}
                                </div>
                              ))}
                            </div>
                          </div>
                        )
                      })
                    })()}
                  </div>
                </>
              )}
              
              {scheduleView === 'week' && (
                <div className="grid grid-cols-7 gap-2 min-h-[350px]">
                  {(() => {
                    const dayNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
                    const startOfWeek = new Date(scheduleDate)
                    startOfWeek.setDate(startOfWeek.getDate() - scheduleDate.getDay())
                    
                    const dateMap: Record<string, ScheduleItem[]> = {}
                    const filteredSchedule = scheduleSearch ?
                      scheduleData.filter(s => s.memberName.includes(scheduleSearch) || s.courseType.includes(scheduleSearch)) :
                      scheduleData
                    filteredSchedule.forEach(item => {
                      if (!dateMap[item.date]) dateMap[item.date] = []
                      dateMap[item.date].push(item)
                    })
                    
                    return dayNames.map((day, i) => {
                      const date = new Date(startOfWeek)
                      date.setDate(date.getDate() + i)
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
                              <div 
                                key={j} 
                                onClick={() => handleEditSchedule(s)}
                                className={`text-xs px-2 py-2 rounded cursor-pointer hover:shadow-md transition-shadow ${s.status === 'completed' ? 'bg-green-100 text-green-700' : s.status === 'pending' ? 'bg-blue-100 text-blue-700' : s.status === 'confirm' ? 'bg-orange-100 text-orange-700' : 'bg-red-100 text-red-700'}`}
                              >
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
              )}
              
              {scheduleView === 'day' && (
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <div className="text-center mb-4">
                    <span className="text-gray-500">{scheduleDate.getFullYear()}年{scheduleDate.getMonth() + 1}月{scheduleDate.getDate()}日</span>
                    <p className="text-xl font-bold text-gray-800 mt-1">
                      {['周日', '周一', '周二', '周三', '周四', '周五', '周六'][scheduleDate.getDay()]}
                    </p>
                  </div>
                  <div className="space-y-3">
                    {(() => {
                      const fullDate = `${scheduleDate.getFullYear()}-${String(scheduleDate.getMonth() + 1).padStart(2, '0')}-${String(scheduleDate.getDate()).padStart(2, '0')}`
                      const filteredSchedule = scheduleSearch ?
                        scheduleData.filter(s => (s.memberName.includes(scheduleSearch) || s.courseType.includes(scheduleSearch)) && s.date === fullDate) :
                        scheduleData.filter(s => s.date === fullDate)
                      if (filteredSchedule.length === 0) {
                        return <p className="text-center text-gray-400 py-8">当日暂无课程安排</p>
                      }
                      return filteredSchedule.map((s, i) => (
                        <div 
                          key={i} 
                          onClick={() => handleEditSchedule(s)}
                          className={`flex items-center gap-4 p-3 rounded-lg cursor-pointer hover:shadow-md transition-shadow ${s.status === 'completed' ? 'bg-green-50' : s.status === 'pending' ? 'bg-blue-50' : s.status === 'confirm' ? 'bg-orange-50' : 'bg-red-50'}`}
                        >
                          <div className={`w-16 text-center px-2 py-1 rounded text-sm font-medium ${s.status === 'completed' ? 'bg-green-100 text-green-700' : s.status === 'pending' ? 'bg-blue-100 text-blue-700' : s.status === 'confirm' ? 'bg-orange-100 text-orange-700' : 'bg-red-100 text-red-700'}`}>
                            {s.time}
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-gray-800">{s.memberName}</p>
                            <p className="text-sm text-gray-500">{s.courseType}</p>
                          </div>
                          <div className={`px-3 py-1 rounded text-xs font-medium ${s.status === 'completed' ? 'bg-green-100 text-green-700' : s.status === 'pending' ? 'bg-blue-100 text-blue-700' : s.status === 'confirm' ? 'bg-orange-100 text-orange-700' : 'bg-red-100 text-red-700'}`}>
                            {s.status === 'completed' ? '已完成' : s.status === 'pending' ? '待上课' : s.status === 'confirm' ? '待确认' : '请假'}
                          </div>
                        </div>
                      ))
                    })()}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </Modal>

      <Modal isOpen={showEditScheduleModal} onClose={() => setShowEditScheduleModal(false)} title={editingSchedule ? "编辑课表安排" : "新增课表安排"} width="700px">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">日期</label>
            <input
              type="date"
              value={editScheduleForm.date}
              onChange={(e) => setEditScheduleForm({ ...editScheduleForm, date: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#256EFF] focus:border-[#256EFF]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">时间</label>
            <select
              value={editScheduleForm.time}
              onChange={(e) => setEditScheduleForm({ ...editScheduleForm, time: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#256EFF] focus:border-[#256EFF]"
            >
              {times.map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">会员姓名</label>
            <input
              type="text"
              value={editScheduleForm.memberName}
              onChange={(e) => setEditScheduleForm({ ...editScheduleForm, memberName: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#256EFF] focus:border-[#256EFF]"
              placeholder="请输入会员姓名"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">课程类型</label>
            <select
              value={editScheduleForm.courseType}
              onChange={(e) => setEditScheduleForm({ ...editScheduleForm, courseType: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#256EFF] focus:border-[#256EFF]"
            >
              {courseTypes.map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">状态</label>
            <select
              value={editScheduleForm.status}
              onChange={(e) => setEditScheduleForm({ ...editScheduleForm, status: e.target.value as ScheduleItem['status'] })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#256EFF] focus:border-[#256EFF]"
            >
              <option value="pending">待上课</option>
              <option value="confirm">待确认</option>
              <option value="completed">已完成</option>
              <option value="leave">请假</option>
            </select>
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={() => setShowEditScheduleModal(false)}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
          >
            取消
          </button>
          {editingSchedule && (
            <button
              onClick={handleDeleteSchedule}
              className="px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 flex items-center gap-2"
            >
              <Trash2 className="w-4 h-4" />
              删除
            </button>
          )}
          <button
            onClick={handleSaveSchedule}
            className="px-4 py-2 bg-[#256EFF] text-white rounded-lg hover:bg-[#1E5EDB] flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            {editingSchedule ? '保存修改' : '确认新增'}
          </button>
        </div>
      </Modal>

      <Modal isOpen={showPerformanceModal} onClose={() => setShowPerformanceModal(false)} title={`${coach.name} 绩效统计`} width="800px">
        <div className="space-y-6">
          <div className="grid grid-cols-4 gap-4">
            <div className="bg-blue-50 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-blue-600">{totalHours}</p>
              <p className="text-sm text-gray-600">累计课时</p>
            </div>
            <div className="bg-green-50 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-green-600">{(totalRevenue / 10000).toFixed(1)}万</p>
              <p className="text-sm text-gray-600">累计收入</p>
            </div>
            <div className="bg-yellow-50 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-yellow-600">{avgRating}</p>
              <p className="text-sm text-gray-600">平均评分</p>
            </div>
            <div className="bg-purple-50 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-purple-600">{totalNewStudents}</p>
              <p className="text-sm text-gray-600">新增学员</p>
            </div>
          </div>

          <div className="bg-gray-50 rounded-xl p-4">
            <h3 className="text-sm font-medium text-gray-700 mb-4">月度课时统计</h3>
            <div className="relative h-56">
              <div className="absolute left-0 top-0 bottom-5 flex flex-col justify-between">
                {[Math.max(...performanceData.map(p => p.hours)), Math.max(...performanceData.map(p => p.hours)) * 0.75, Math.max(...performanceData.map(p => p.hours)) * 0.5, Math.max(...performanceData.map(p => p.hours)) * 0.25, 0].map((value, idx) => {
                  return (
                    <div key={idx} className="flex items-center">
                      <span className="text-xs text-gray-400 w-10 text-right mr-2">{Math.round(value)}h</span>
                      <div className="h-px flex-1 border-t border-dashed border-gray-200"></div>
                    </div>
                  )
                })}
              </div>
              <div className="absolute inset-0 ml-14 flex items-end justify-around">
                {performanceData.map((item, index) => {
                  const maxHours = Math.max(...performanceData.map(p => p.hours))
                  const heightPx = (item.hours / maxHours) * 224
                  return (
                    <div key={index} className="flex flex-col items-center" style={{ width: `${100 / performanceData.length}%` }}>
                      <div className="relative group">
                        <div
                          className="w-5 rounded-md transition-all duration-500 bg-blue-500"
                          style={{ height: `${heightPx}px` }}
                        ></div>
                        <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 bg-blue-500 text-white text-xs px-2 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                          {item.hours}h
                        </div>
                      </div>
                      <span className="text-xs text-gray-500 mt-3">{item.month}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          <div className="bg-gray-50 rounded-xl p-4">
            <h3 className="text-sm font-medium text-gray-700 mb-4">月度收入统计</h3>
            <div className="relative h-56">
              <div className="absolute left-0 top-0 bottom-5 flex flex-col justify-between">
                {[Math.max(...performanceData.map(p => p.revenue)), Math.max(...performanceData.map(p => p.revenue)) * 0.75, Math.max(...performanceData.map(p => p.revenue)) * 0.5, Math.max(...performanceData.map(p => p.revenue)) * 0.25, 0].map((value, idx) => {
                  return (
                    <div key={idx} className="flex items-center">
                      <span className="text-xs text-gray-400 w-10 text-right mr-2">{(value / 10000).toFixed(1)}万</span>
                      <div className="h-px flex-1 border-t border-dashed border-gray-200"></div>
                    </div>
                  )
                })}
              </div>
              <div className="absolute inset-0 ml-14 flex items-end justify-around">
                {performanceData.map((item, index) => {
                  const maxRevenue = Math.max(...performanceData.map(p => p.revenue))
                  const heightPx = (item.revenue / maxRevenue) * 224
                  return (
                    <div key={index} className="flex flex-col items-center" style={{ width: `${100 / performanceData.length}%` }}>
                      <div className="relative group">
                        <div
                          className="w-5 rounded-md transition-all duration-500 bg-green-500"
                          style={{ height: `${heightPx}px` }}
                        ></div>
                        <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 bg-green-500 text-white text-xs px-2 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                          ¥{(item.revenue / 10000).toFixed(2)}万
                        </div>
                      </div>
                      <span className="text-xs text-gray-500 mt-3">{item.month}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          <div className="bg-gray-50 rounded-xl p-4">
            <h3 className="text-sm font-medium text-gray-700 mb-3">详细数据</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 px-3">月份</th>
                    <th className="text-right py-2 px-3">课时</th>
                    <th className="text-right py-2 px-3">收入</th>
                    <th className="text-right py-2 px-3">评分</th>
                    <th className="text-right py-2 px-3">新增学员</th>
                  </tr>
                </thead>
                <tbody>
                  {performanceData.map((item, index) => (
                    <tr key={index} className="border-b last:border-0">
                      <td className="py-2 px-3">{item.month}</td>
                      <td className="text-right py-2 px-3">{item.hours}h</td>
                      <td className="text-right py-2 px-3">¥{item.revenue.toLocaleString()}</td>
                      <td className="text-right py-2 px-3">{item.rating}</td>
                      <td className="text-right py-2 px-3">{item.newStudents}人</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </Modal>

      <Modal isOpen={showDisableModal} onClose={() => setShowDisableModal(false)} title="禁用教练">
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-6 h-6 text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-gray-800 font-medium">确认禁用教练</p>
              <p className="text-sm text-gray-500 mt-1">禁用后，该教练将无法登录系统，且无法安排新的课程。此操作不可撤销，请谨慎操作。</p>
            </div>
          </div>

          <div className="bg-red-50 rounded-lg p-4">
            <p className="text-sm text-red-600">
              即将禁用：<span className="font-medium">{coach.name} ({coach.englishName})</span>
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">禁用原因</label>
            <textarea
              value={disableReason}
              onChange={(e) => setDisableReason(e.target.value)}
              rows={3}
              placeholder="请输入禁用原因..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={() => setShowDisableModal(false)}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
          >
            取消
          </button>
          <button
            onClick={handleDisable}
            className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 flex items-center gap-2"
          >
            <Ban className="w-4 h-4" />
            确认禁用
          </button>
        </div>
      </Modal>

      <div className="mt-6 bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
            <Users className="w-5 h-5 text-[#256EFF]" />
            学员列表
          </h2>
          <span className="text-sm text-gray-500">共 {members.length} 名学员</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50">
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">会员姓名</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">手机号</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">健身目标</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">卡类型</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">剩余课时</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">开卡日期</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">最后到访</th>
              </tr>
            </thead>
            <tbody>
              {members.map((member) => (
                <tr key={member.id} className="border-b hover:bg-gray-50 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#256EFF]/10 flex items-center justify-center text-sm font-medium text-[#256EFF]">
                        {member.avatar}
                      </div>
                      <span className="text-sm text-gray-800">{member.name}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-600">{member.phone}</td>
                  <td className="py-3 px-4 text-sm text-gray-600">{member.target}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      member.cardType === 'yearly' ? 'bg-green-100 text-green-600' :
                      member.cardType === 'quarterly' ? 'bg-blue-100 text-blue-600' :
                      'bg-orange-100 text-orange-600'
                    }`}>
                      {member.cardType === 'yearly' ? '年卡' : member.cardType === 'quarterly' ? '季卡' : '月卡'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-600">
                    {member.remainingPrivate < 3 ? (
                      <span className="text-red-500 font-medium">{member.remainingPrivate}节</span>
                    ) : (
                      <span>{member.remainingPrivate}节</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-600">{member.startDate}</td>
                  <td className="py-3 px-4 text-sm text-gray-600">{member.lastVisit}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {members.length === 0 && (
            <div className="text-center py-12 text-gray-400">
              <Users className="w-12 h-12 mx-auto mb-4" />
              <p>暂无学员数据</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}