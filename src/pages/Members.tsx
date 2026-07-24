import { useState, useEffect, useMemo } from 'react'
import { Plus, Edit, Eye, Trash2, X, Check } from 'lucide-react'
import { usePermission } from '../store/usePermission'
import { UsersAPI } from '../api/users'
import useAuthStore from '../store/authStore'

type MemberStatus = 'normal' | 'low_hours' | 'expiring' | 'expired' | 'inactive' | 'new_month'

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
  status: MemberStatus[]
  updatedAt: string
}

interface Coach {
  id: number
  nickname: string
}

const STORAGE_KEY = 'younggym_members'
const DATA_VERSION = 'v4'

const getDaysByCardType = (cardType: Member['cardType']) => {
  switch (cardType) {
    case 'monthly': return 30
    case 'quarterly': return 90
    case 'yearly': return 365
    default: return 30
  }
}

const calculateExpireDate = (startDate: string, cardType: Member['cardType']) => {
  if (!startDate) return ''
  const start = new Date(startDate)
  const days = getDaysByCardType(cardType)
  start.setDate(start.getDate() + days)
  return start.toISOString().split('T')[0]
}

const generatePhoneNumber = (index: number): string => {
  const prefixes = ['138', '139', '150', '151', '152', '158', '159', '182', '183', '185', '188', '177']
  const prefix = prefixes[index % prefixes.length]
  const suffix = String(index + 10000000).padStart(8, '0')
  return `${prefix}${suffix}`
}

const memberNames = [
  '刘德', '韩凡', '陈雨桐', '林峻', '周文琪', '赵铭', '何欣', '孙丽', '张伟', '王芳',
  '李明', '张红', '刘伟', '陈静', '刘洋', '赵敏', '王磊', '李娜', '陈强', '周杰',
  '吴敏', '郑涛', '杨婷', '黄勇', '许晴', '孙浩', '马丽', '朱鹏', '胡燕', '林涛',
  '何军', '郭敏', '罗勇', '梁燕', '谢涛', '宋佳', '唐磊', '邓婷', '曹勇', '彭丽',
  '曾强', '蒋燕', '肖涛', '田敏', '董磊', '袁婷', '潘勇', '于丽', '杜涛', '魏敏',
  '杨帆', '黄娟', '周波', '吴燕', '郑磊', '孙婷', '马强', '朱燕', '胡涛', '林芳',
  '何婷', '郭勇', '罗燕', '梁涛', '谢婷', '宋强', '唐燕', '邓涛', '曹婷', '彭勇',
  '曾燕', '蒋涛', '肖婷', '田勇', '董燕', '袁涛', '潘婷', '于勇', '杜燕', '魏涛',
  '叶婷', '沈勇', '韩燕', '朱涛', '胡婷', '林勇', '何燕', '郭涛', '罗婷'
]

const getInitialMembers = (): Member[] => {
  const stored = localStorage.getItem(STORAGE_KEY)
  const storedVersion = localStorage.getItem('younggym_members_version')
  
  if (stored && storedVersion === DATA_VERSION) {
    try {
      const data = JSON.parse(stored)
      if (Array.isArray(data) && data.length >= 88) {
        const validMembers: Member[] = []
        data.forEach((item: any) => {
          try {
            const id = Number(item.id)
            if (id > 0 && item.name) {
              validMembers.push({
                id,
                name: item.name,
                phone: item.phone || '',
                avatar: item.avatar || (item.name.charAt(0) || '?'),
                target: item.target || '',
                coach_id: Number(item.coach_id) || 0,
                coach: item.coach || '',
                cardType: (item.cardType || 'monthly') as Member['cardType'],
                startDate: item.startDate || '',
                remainingPrivate: Number(item.remainingPrivate) || 0,
                lastVisit: item.lastVisit || item.startDate || '',
                status: Array.isArray(item.status) ? item.status : [item.status || 'normal'],
                updatedAt: item.updatedAt || new Date().toISOString()
              })
            }
          } catch (e) {
            console.error('解析会员数据失败:', e)
          }
        })
        if (validMembers.length >= 88) {
          return validMembers
        }
      }
    } catch (e) {
      console.error('读取会员数据失败:', e)
    }
  }

  const targets = ['减脂塑形', '增肌', '体态调整', '康复训练', '减脂', '塑形', '有氧耐力', '核心训练']
  const coaches = [
    { id: 9, name: '刘哲明' },
    { id: 13, name: '高斌梅' },
    { id: 14, name: '王志强' },
    { id: 15, name: '李雨萱' },
    { id: 16, name: '张伟' },
    { id: 17, name: '陈婷' },
    { id: 18, name: '刘浩宇' },
    { id: 19, name: '周雅琪' }
  ]

  const members: Member[] = []
  const now = new Date()
  const yearStart = new Date(2026, 0, 1)
  
  for (let i = 0; i < 88; i++) {
    const cardType: Member['cardType'] = 'yearly'
    const coach = coaches[Math.floor(Math.random() * coaches.length)]
    const target = targets[Math.floor(Math.random() * targets.length)]
    
    const timeDiff = now.getTime() - yearStart.getTime()
    const randomTime = Math.random() * timeDiff
    const startDate = new Date(yearStart.getTime() + randomTime)
    
    const remainingPrivate = Math.floor(Math.random() * 30) + 5
    
    const lastVisitDays = Math.floor(Math.random() * 30)
    const lastVisit = new Date(now)
    lastVisit.setDate(lastVisit.getDate() - lastVisitDays)

    members.push({
      id: i + 1,
      name: memberNames[i],
      phone: generatePhoneNumber(i),
      avatar: memberNames[i].charAt(0),
      target,
      coach_id: coach.id,
      coach: coach.name,
      cardType,
      startDate: startDate.toISOString().split('T')[0],
      remainingPrivate,
      lastVisit: lastVisit.toISOString().split('T')[0],
      status: ['normal'],
      updatedAt: new Date().toISOString()
    })
  }
  
  return members
}

const filterOptions = ['全部', '即将到期', '已过期', '低课时', '沉睡', '本月新增']
const targetOptions = ['减脂塑形', '增肌', '体态调整', '康复训练', '减脂']
const cardTypeOptions = [
  { value: 'monthly', label: '月卡' },
  { value: 'quarterly', label: '季卡' },
  { value: 'yearly', label: '年卡' }
]

const defaultCoaches: Coach[] = [
  { id: 9, nickname: '刘哲明' },
  { id: 13, nickname: '高斌梅' },
  { id: 14, nickname: '王志强' },
  { id: 15, nickname: '李雨萱' },
  { id: 16, nickname: '张伟' },
  { id: 17, nickname: '陈婷' },
  { id: 18, nickname: '刘浩宇' },
  { id: 19, nickname: '周雅琪' }
]

export default function Members() {
  const [members, setMembers] = useState<Member[]>(getInitialMembers)
  const [selectedFilter, setSelectedFilter] = useState('全部')
  const [showModal, setShowModal] = useState(false)
  const [modalType, setModalType] = useState<'add' | 'edit' | 'view'>('add')
  const [currentMember, setCurrentMember] = useState<Member | null>(null)
  const [coaches, setCoaches] = useState<Coach[]>(defaultCoaches)
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 10
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    avatar: '',
    target: '',
    coach_id: 0,
    cardType: 'monthly' as Member['cardType'],
    startDate: '',
    remainingPrivate: 0,
    lastVisit: '',
    status: ['normal'] as Member['status']
  })
  const { hasPermission } = usePermission()
  const { user } = useAuthStore()
  const isCoach = user?.role === '教练'
  const coachId = user?.id || 0

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(members))
    localStorage.setItem('younggym_members_version', DATA_VERSION)
  }, [members])

  useEffect(() => {
    setCurrentPage(1)
  }, [selectedFilter])

  useEffect(() => {
    fetchCoaches()
  }, [])

  const fetchCoaches = async () => {
    try {
      const response = await UsersAPI.getCoaches()
      if (response.data.success) {
        setCoaches(response.data.data)
      }
    } catch (error) {
      console.error('获取教练列表失败:', error)
    }
  }

  const getCoachName = (coachId: number) => {
    const coach = coaches.find(c => c.id === coachId)
    return coach?.nickname || ''
  }

  const getRemainingDays = (member: Member) => {
    if (!member.startDate) return 0
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const expire = new Date(member.startDate)
    expire.setDate(expire.getDate() + getDaysByCardType(member.cardType))
    expire.setHours(0, 0, 0, 0)
    const diffTime = expire.getTime() - today.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return Math.max(0, diffDays)
  }

  const getCardStatusText = (member: Member) => {
    const days = getRemainingDays(member)
    if (days <= 0) return '已过期'
    if (days <= 7) return '即将到期'
    switch (member.cardType) {
      case 'monthly': return '月卡有效'
      case 'quarterly': return '季卡有效'
      case 'yearly': return '年卡有效'
      default: return '未知'
    }
  }

  const getCardStatusColor = (member: Member) => {
    const days = getRemainingDays(member)
    if (days <= 0) return 'bg-gray-100 text-gray-500'
    if (days <= 7) return 'bg-red-100 text-red-700'
    return 'bg-green-100 text-green-700'
  }

  const getStatusColor = (status: Member['status']) => {
    switch (status) {
      case 'normal': return 'bg-green-100 text-green-700'
      case 'low_hours': return 'bg-red-100 text-red-700'
      case 'expiring': return 'bg-red-100 text-red-700'
      case 'expired': return 'bg-gray-100 text-gray-500'
      case 'inactive': return 'bg-blue-100 text-blue-700'
      case 'new_month': return 'bg-purple-100 text-purple-700'
      default: return 'bg-gray-100 text-gray-700'
    }
  }

  const getStatusText = (status: Member['status']) => {
    switch (status) {
      case 'normal': return '正常'
      case 'low_hours': return '低课时'
      case 'expiring': return '即将到期'
      case 'expired': return '已过期'
      case 'inactive': return '沉睡'
      case 'new_month': return '本月新增'
      default: return '未知'
    }
  }

  const autoDetermineStatus = (member: Member): Member['status'] => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const statuses: MemberStatus[] = []

    const remainingDays = getRemainingDays(member)
    if (remainingDays <= 0) {
      statuses.push('expired')
    } else if (remainingDays <= 7) {
      statuses.push('expiring')
    }

    if (member.lastVisit) {
      const lastVisitDate = new Date(member.lastVisit)
      lastVisitDate.setHours(0, 0, 0, 0)
      const daysSinceLastVisit = Math.floor((today.getTime() - lastVisitDate.getTime()) / (1000 * 60 * 60 * 24))
      if (daysSinceLastVisit > 30) {
        statuses.push('inactive')
      }
    }

    if (member.remainingPrivate < 3) {
      statuses.push('low_hours')
    }

    if (member.startDate) {
      const start = new Date(member.startDate)
      if (start.getMonth() === today.getMonth() && start.getFullYear() === today.getFullYear()) {
        statuses.push('new_month')
      }
    }

    if (statuses.length === 0) {
      statuses.push('normal')
    }

    return statuses
  }

  const allFilteredMembers = useMemo(() => {
    return members.filter(member => {
      if (isCoach && Number(member.coach_id) !== coachId) {
        return false
      }
      const statuses = autoDetermineStatus(member)
      if (selectedFilter === '全部') return true
      if (selectedFilter === '即将到期') return statuses.includes('expiring')
      if (selectedFilter === '已过期') return statuses.includes('expired')
      if (selectedFilter === '低课时') return statuses.includes('low_hours')
      if (selectedFilter === '沉睡') return statuses.includes('inactive')
      if (selectedFilter === '本月新增') return statuses.includes('new_month')
      return true
    }).sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
  }, [members, selectedFilter, isCoach, coachId])

  const totalPages = Math.ceil(allFilteredMembers.length / pageSize)
  const filteredMembers = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    const end = start + pageSize
    return allFilteredMembers.slice(start, end)
  }, [allFilteredMembers, currentPage, pageSize])

  const handleAdd = () => {
    setModalType('add')
    setCurrentMember(null)
    const today = new Date().toISOString().split('T')[0]
    setFormData({
      name: '',
      phone: '',
      avatar: '',
      target: '',
      coach_id: 0,
      cardType: 'monthly',
      startDate: today,
      remainingPrivate: 0,
      lastVisit: today,
      status: ['normal']
    })
    setShowModal(true)
  }

  const handleEdit = (member: Member) => {
    setModalType('edit')
    setCurrentMember(member)
    setFormData({
      name: member.name,
      phone: member.phone,
      avatar: member.avatar,
      target: member.target,
      coach_id: member.coach_id,
      cardType: member.cardType,
      startDate: member.startDate,
      remainingPrivate: member.remainingPrivate,
      lastVisit: member.lastVisit,
      status: member.status
    })
    setShowModal(true)
  }

  const handleView = (member: Member) => {
    setModalType('view')
    setCurrentMember(member)
    setFormData({
      name: member.name,
      phone: member.phone,
      avatar: member.avatar,
      target: member.target,
      coach_id: member.coach_id,
      cardType: member.cardType,
      startDate: member.startDate,
      remainingPrivate: member.remainingPrivate,
      lastVisit: member.lastVisit,
      status: member.status
    })
    setShowModal(true)
  }

  const handleDelete = (id: number) => {
    if (confirm('确定要删除该会员吗？')) {
      setMembers(prev => prev.filter(m => m.id !== id))
    }
  }

  const handleSave = () => {
    if (!formData.name.trim()) {
      alert('请填写会员姓名')
      return
    }
    if (!formData.startDate) {
      alert('请选择开卡日期')
      return
    }

    const newAvatar = formData.name.trim().charAt(0) || '?'
    const coachName = getCoachName(formData.coach_id)
    const updatedAt = new Date().toISOString()
    const lastVisit = formData.lastVisit || formData.startDate
    const cardType = (formData.cardType || 'monthly') as Member['cardType']
    const remainingPrivate = Number(formData.remainingPrivate) || 0

    const tempMember: Member = {
      id: 0,
      name: formData.name,
      phone: formData.phone,
      avatar: newAvatar,
      target: formData.target,
      coach_id: formData.coach_id,
      coach: coachName,
      cardType,
      startDate: formData.startDate,
      remainingPrivate,
      lastVisit,
      status: ['normal'],
      updatedAt
    }
    const status = autoDetermineStatus(tempMember)

    if (modalType === 'add') {
      const newMember: Member = {
        ...tempMember,
        id: Date.now(),
        status
      }
      setMembers(prev => [...prev, newMember])
    } else if (modalType === 'edit' && currentMember) {
      setMembers(prev => prev.map(m => m.id === currentMember.id ? { ...tempMember, id: currentMember.id, status } : m))
    }
    setShowModal(false)
  }

  const handleClose = () => {
    setShowModal(false)
    setCurrentMember(null)
  }

  const getModalTitle = () => {
    switch (modalType) {
      case 'add': return '新增会员'
      case 'edit': return '编辑会员'
      case 'view': return '查看会员'
      default: return ''
    }
  }

  return (
    <div>
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-800">会员列表</h2>
              <p className="text-sm text-gray-500 mt-1">支持按状态、教练、到期时间和剩余课时筛选</p>
            </div>
            {hasPermission('members:add') && (
              <button onClick={handleAdd} className="flex items-center gap-2 px-4 py-2 bg-[#256EFF] text-white rounded-lg hover:bg-[#1E5EDB] transition-colors">
                <Plus className="w-4 h-4" />
                新增会员
              </button>
            )}
          </div>
        </div>

        <div className="p-4 border-b border-gray-100">
          <div className="flex flex-wrap gap-2">
            {filterOptions.map(option => (
              <button
                key={option}
                onClick={() => setSelectedFilter(option)}
                className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                  selectedFilter === option
                    ? 'bg-[#256EFF] text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-full table-auto">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 whitespace-nowrap">会员</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 whitespace-nowrap">手机号</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 whitespace-nowrap">目标</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 whitespace-nowrap">所属教练</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 whitespace-nowrap">卡状态</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 whitespace-nowrap">开卡日期</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 whitespace-nowrap">剩余天数</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 whitespace-nowrap">剩余私教</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 whitespace-nowrap">最近到店</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 whitespace-nowrap">状态</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 whitespace-nowrap">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredMembers.map(member => {
                const remainingDays = getRemainingDays(member)
                const currentStatus = autoDetermineStatus(member)
                return (
                  <tr key={member.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 text-sm font-medium">
                          {member.avatar}
                        </div>
                        <span className="font-medium text-gray-800">{member.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600 whitespace-nowrap">{member.phone}</td>
                    <td className="px-6 py-4 text-gray-600 whitespace-nowrap">{member.target}</td>
                    <td className="px-6 py-4 text-gray-600 whitespace-nowrap">{member.coach || '未分配'}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs rounded-full ${getCardStatusColor(member)}`}>
                        {getCardStatusText(member)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-600 whitespace-nowrap">{member.startDate}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`font-medium ${remainingDays <= 7 ? 'text-red-600' : 'text-gray-800'}`}>
                        {remainingDays}天
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="font-medium text-gray-800">{member.remainingPrivate}节</span>
                    </td>
                    <td className="px-6 py-4 text-gray-600 whitespace-nowrap">{member.lastVisit}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex gap-1">
                        {currentStatus.map(status => (
                          <span key={status} className={`px-2 py-1 text-xs rounded-full ${getStatusColor(status)}`}>
                            {getStatusText(status)}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <button onClick={() => handleView(member)} className="text-blue-500 hover:text-blue-700">
                          <Eye className="w-4 h-4" />
                        </button>
                        {hasPermission('members:edit') && (
                          <button onClick={() => handleEdit(member)} className="text-blue-500 hover:text-blue-700">
                            <Edit className="w-4 h-4" />
                          </button>
                        )}
                        {hasPermission('members:delete') && (
                          <button onClick={() => handleDelete(member.id)} className="text-red-500 hover:text-red-700">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between">
          <span className="text-sm text-gray-500">
            共 {allFilteredMembers.length} 条记录，第 {currentPage} / {totalPages} 页
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1.5 text-sm rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              上一页
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`w-8 h-8 text-sm rounded-lg transition-colors ${
                  page === currentPage
                    ? 'bg-[#256EFF] text-white'
                    : 'border border-gray-200 hover:bg-gray-50'
                }`}
              >
                {page}
              </button>
            ))}
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-1.5 text-sm rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              下一页
            </button>
          </div>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg mx-4 max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-gray-200 flex-shrink-0">
              <h3 className="text-lg font-semibold text-gray-800">{getModalTitle()}</h3>
              <button onClick={handleClose} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto flex-1">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">会员姓名</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    disabled={modalType === 'view'}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#256EFF] focus:border-[#256EFF] disabled:bg-gray-100"
                    placeholder="请输入会员姓名"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">手机号</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    disabled={modalType === 'view'}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#256EFF] focus:border-[#256EFF] disabled:bg-gray-100"
                    placeholder="请输入手机号"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">健身目标</label>
                  <select
                    value={formData.target}
                    onChange={(e) => setFormData({ ...formData, target: e.target.value })}
                    disabled={modalType === 'view'}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#256EFF] focus:border-[#256EFF] disabled:bg-gray-100 appearance-none bg-white"
                  >
                    <option value="">请选择目标</option>
                    {targetOptions.map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">所属教练</label>
                  <select
                    value={formData.coach_id}
                    onChange={(e) => setFormData({ ...formData, coach_id: parseInt(e.target.value) || 0 })}
                    disabled={modalType === 'view'}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#256EFF] focus:border-[#256EFF] disabled:bg-gray-100 appearance-none bg-white"
                  >
                    <option value={0}>请选择教练</option>
                    {coaches.map(coach => (
                      <option key={coach.id} value={coach.id}>{coach.nickname}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">卡类型</label>
                  <select
                    value={formData.cardType}
                    onChange={(e) => setFormData({ ...formData, cardType: e.target.value as Member['cardType'] })}
                    disabled={modalType === 'view'}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#256EFF] focus:border-[#256EFF] disabled:bg-gray-100 appearance-none bg-white"
                  >
                    <option value="">请选择卡类型</option>
                    {cardTypeOptions.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">开卡日期</label>
                  <input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    disabled={modalType === 'view'}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#256EFF] focus:border-[#256EFF] disabled:bg-gray-100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">剩余私教</label>
                  <input
                    type="number"
                    value={formData.remainingPrivate}
                    onChange={(e) => setFormData({ ...formData, remainingPrivate: parseInt(e.target.value) || 0 })}
                    disabled={modalType === 'view'}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#256EFF] focus:border-[#256EFF] disabled:bg-gray-100"
                    placeholder="请输入剩余私教课时"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">最近到店</label>
                  <input
                    type="date"
                    value={formData.lastVisit}
                    onChange={(e) => setFormData({ ...formData, lastVisit: e.target.value })}
                    disabled={modalType === 'view'}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#256EFF] focus:border-[#256EFF] disabled:bg-gray-100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">状态</label>
                  <div className="flex flex-wrap gap-1">
                    {(() => {
                      const previewMember: Member = {
                        id: currentMember?.id || 0,
                        name: formData.name,
                        phone: formData.phone,
                        avatar: formData.avatar,
                        target: formData.target,
                        coach_id: formData.coach_id,
                        coach: formData.name ? formData.name.charAt(0) : '',
                        cardType: (formData.cardType || 'monthly') as Member['cardType'],
                        startDate: formData.startDate,
                        remainingPrivate: Number(formData.remainingPrivate) || 0,
                        lastVisit: formData.lastVisit || formData.startDate,
                        status: ['normal'],
                        updatedAt: new Date().toISOString()
                      }
                      const previewStatus = autoDetermineStatus(previewMember)
                      return previewStatus.map(status => (
                        <span key={status} className={`px-2 py-1 text-xs rounded-full ${getStatusColor(status)}`}>
                          {getStatusText(status)}
                        </span>
                      ))
                    })()}
                  </div>
                  <p className="text-xs text-gray-400 mt-1">状态由系统自动计算</p>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 p-4 border-t border-gray-200 flex-shrink-0">
              <button onClick={handleClose} className="px-4 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors">
                取消
              </button>
              {modalType !== 'view' && (
                <button onClick={handleSave} className="flex items-center gap-2 px-4 py-2 bg-[#256EFF] text-white rounded-lg hover:bg-[#1E5EDB] transition-colors">
                  <Check className="w-4 h-4" />
                  保存
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}