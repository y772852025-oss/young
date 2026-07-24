import { useState, useEffect } from 'react'
import { Search, Filter, Star, Award, Clock, Heart, Activity, Dumbbell, Flame, Target } from 'lucide-react'
import useAuthStore from '../store/authStore'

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
    yearsExperience: 8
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
    yearsExperience: 5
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
    yearsExperience: 10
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
    yearsExperience: 6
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
    yearsExperience: 9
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
    yearsExperience: 7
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
    yearsExperience: 12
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
    yearsExperience: 4
  }
]

interface CoachesProps {
  onNavigate: (path: string) => void
}

interface Member {
  id: number
  name: string
  coach_id: number
}

const getMemberCountByCoach = (coachId: number): number => {
  try {
    const stored = localStorage.getItem('younggym_members')
    if (stored) {
      const data = JSON.parse(stored)
      if (Array.isArray(data)) {
        return data.filter((member: Member) => Number(member.coach_id) === coachId).length
      }
    }
  } catch (e) {
    console.error('读取会员数据失败:', e)
  }
  return 0
}

export default function Coaches({ onNavigate }: CoachesProps) {
  const [coaches, setCoaches] = useState<Coach[]>([])
  const [keyword, setKeyword] = useState('')
  const [genderFilter, setGenderFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const { user } = useAuthStore()
  const isBoss = user?.role === 'BOSS' || user?.role === 'super_admin' || user?.role === '总店长'

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      await new Promise(resolve => setTimeout(resolve, 300))
      const updatedCoaches = coachesData.map(coach => ({
        ...coach,
        students: getMemberCountByCoach(coach.id)
      }))
      setCoaches(updatedCoaches)
      setLoading(false)
    }
    fetchData()
  }, [])

  const filteredCoaches = coaches.filter(coach => {
    const matchKeyword = coach.name.includes(keyword) || coach.englishName.toLowerCase().includes(keyword.toLowerCase())
    const matchGender = genderFilter === 'all' || coach.gender === genderFilter
    return matchKeyword && matchGender
  })

  const getSpecialtyIcon = (index: number) => {
    const icons = [Dumbbell, Flame, Target, Activity]
    return icons[index % icons.length]
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">教练管理</h1>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="搜索教练姓名"
              className="w-48 pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
            />
          </div>
          <div className="flex items-center gap-2 border border-gray-300 rounded-lg p-1">
            <button
              onClick={() => setGenderFilter('all')}
              className={`px-3 py-1.5 text-sm rounded-md transition-colors ${genderFilter === 'all' ? 'bg-[#256EFF] text-white' : 'text-gray-600 hover:bg-gray-50'}`}
            >
              全部
            </button>
            <button
              onClick={() => setGenderFilter('male')}
              className={`px-3 py-1.5 text-sm rounded-md transition-colors ${genderFilter === 'male' ? 'bg-blue-500 text-white' : 'text-gray-600 hover:bg-gray-50'}`}
            >
              男教练
            </button>
            <button
              onClick={() => setGenderFilter('female')}
              className={`px-3 py-1.5 text-sm rounded-md transition-colors ${genderFilter === 'female' ? 'bg-pink-500 text-white' : 'text-gray-600 hover:bg-gray-50'}`}
            >
              女教练
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64 text-gray-400">加载中...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredCoaches.map(coach => (
            <div
              key={coach.id}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden hover:shadow-lg transition-shadow group flex flex-col h-full"
            >
              <div className="relative h-64 bg-gradient-to-br from-[#256EFF]/10 to-white overflow-hidden">
                <img
                  src={coach.avatar}
                  alt={coach.name}
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm rounded-full px-3 py-1 flex items-center gap-1">
                  <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                  <span className="text-sm font-medium text-gray-700">{coach.rating}</span>
                </div>
                <div className="absolute top-3 left-3 bg-[#256EFF] text-white rounded-full px-2 py-1 text-xs font-medium">
                  {coach.yearsExperience}年经验
                </div>
              </div>

              <div className="p-4 flex flex-col flex-1">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <h3 className="text-lg font-bold text-gray-800">
                      {coach.name}
                      <span className="text-sm font-normal text-gray-500 ml-1">({coach.englishName})</span>
                    </h3>
                  </div>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${coach.gender === 'male' ? 'bg-blue-100 text-blue-600' : 'bg-pink-100 text-pink-600'}`}>
                    <span className="text-xs font-bold">{coach.gender === 'male' ? '男' : '女'}</span>
                  </div>
                </div>

                <div className="flex items-center gap-4 mb-3 text-sm">
                  <div className="flex items-center gap-1 text-gray-600">
                    <Clock className="w-4 h-4" />
                    <span>{coach.totalHours}+课时</span>
                  </div>
                  <div className="flex items-center gap-1 text-gray-600">
                    <Heart className="w-4 h-4" />
                    <span>{coach.students}学员</span>
                  </div>
                </div>

                <div className="mb-3">
                  <p className="text-xs text-gray-500 mb-1 flex items-center gap-1">
                    <Award className="w-3 h-3" />
                    擅长领域
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {coach.specialties.slice(0, 3).map((specialty, index) => {
                      const Icon = getSpecialtyIcon(index)
                      return (
                        <span
                          key={index}
                          className="inline-flex items-center gap-1 px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded"
                        >
                          <Icon className="w-3 h-3" />
                          {specialty}
                        </span>
                      )
                    })}
                    {coach.specialties.length > 3 && (
                      <span className="px-2 py-0.5 bg-gray-100 text-gray-500 text-xs rounded">
                        +{coach.specialties.length - 3}
                      </span>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-gray-100">
                  <p className="text-xs text-gray-500 mb-2">资质认证</p>
                  <div className="flex flex-wrap gap-1">
                    {coach.certifications.slice(0, 2).map((cert, index) => (
                      <span
                        key={index}
                        className="px-2 py-0.5 bg-green-50 text-green-600 text-xs rounded"
                      >
                        ✓ {cert}
                      </span>
                    ))}
                    {coach.certifications.length > 2 && (
                      <span className="px-2 py-0.5 bg-gray-50 text-gray-500 text-xs rounded">
                        +{coach.certifications.length - 2}
                      </span>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => isBoss && onNavigate(`/coaches/${coach.id}`)}
                  className={`w-full mt-auto py-2 rounded-lg transition-colors text-sm font-medium ${
                    isBoss 
                      ? 'bg-[#256EFF] text-white hover:bg-[#1E5EDB]' 
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {isBoss ? '详情' : '预约咨询'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && filteredCoaches.length === 0 && (
        <div className="text-center py-12 text-gray-400">
          <Dumbbell className="w-12 h-12 mx-auto mb-4" />
          <p>没有找到匹配的教练</p>
        </div>
      )}
    </div>
  )
}
