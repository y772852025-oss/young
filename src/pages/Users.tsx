import { useEffect, useState } from 'react'
import { Plus, Search, Edit, Trash2, RefreshCw, ChevronDown } from 'lucide-react'
import { UsersAPI } from '../api/users'
import { RolesAPI } from '../api/roles'
import { DepartmentsAPI } from '../api/departments'
import Modal from '../components/Modal'
import ConfirmModal from '../components/ConfirmModal'
import Pagination from '../components/Pagination'
import Toast from '../components/Toast'
import { usePermission } from '../store/usePermission'

interface User {
  id: number
  username: string
  nickname: string
  phone: string
  department_id: number
  role_id: number
  status: number
  created_at: string
  department_name: string
  role_name: string
}

interface Role {
  id: number
  name: string
}

interface Department {
  id: number
  name: string
  parent_id: number
  manager: string
  sort_order: number
  created_at: string
  children?: Department[]
}

export default function Users() {
  const [users, setUsers] = useState<User[]>([])
  const [roles, setRoles] = useState<Role[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize] = useState(10)
  const [total, setTotal] = useState(0)

  const [keyword, setKeyword] = useState('')
  const [selectedDepartment, setSelectedDepartment] = useState<number | undefined>()
  const [selectedStatus, setSelectedStatus] = useState<number | undefined>()

  const [showModal, setShowModal] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [deleteUserId, setDeleteUserId] = useState<number | null>(null)

  const [toast, setToast] = useState({ show: false, message: '', type: 'success' as const })

  const { hasPermission } = usePermission()

  const [formData, setFormData] = useState({
    username: '',
    nickname: '',
    password: '',
    phone: '',
    department_id: 1,
    role_id: 1,
    status: 1
  })

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const response = await UsersAPI.getAllUsers({
        page: currentPage,
        pageSize,
        keyword: keyword || undefined,
        departmentId: selectedDepartment,
        status: selectedStatus
      })
      if (response.data.success) {
        setUsers(response.data.data.list)
        setTotal(response.data.data.total)
      }
    } catch (error) {
      console.error('获取用户列表失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchRolesAndDepartments = async () => {
    try {
      const [rolesRes, deptsRes] = await Promise.all([
        RolesAPI.getAllRoles({ page: 1, pageSize: 100 }),
        DepartmentsAPI.getDepartmentTree()
      ])
      if (rolesRes.data.success) setRoles(rolesRes.data.data.list)
      if (deptsRes.data.success) {
        const flattenDepts = (depts: Department[], level = 0): Department[] => {
          let result: Department[] = []
          for (const dept of depts) {
            result.push({ ...dept, name: '　'.repeat(level) + dept.name })
            if (dept.children && dept.children.length > 0) {
              result = [...result, ...flattenDepts(dept.children, level + 1)]
            }
          }
          return result
        }
        setDepartments(flattenDepts(deptsRes.data.data))
      }
    } catch (error) {
      console.error('获取角色和部门失败:', error)
    }
  }

  useEffect(() => {
    fetchUsers()
    fetchRolesAndDepartments()
  }, [currentPage, keyword, selectedDepartment, selectedStatus])

  const handleAdd = () => {
    setEditingUser(null)
    setFormData({
      username: '',
      nickname: '',
      password: '',
      phone: '',
      department_id: departments[0]?.id || 1,
      role_id: roles[0]?.id || 1,
      status: 1
    })
    setShowModal(true)
  }

  const handleEdit = (user: User) => {
    setEditingUser(user)
    setFormData({
      username: user.username,
      nickname: user.nickname,
      password: '',
      phone: user.phone,
      department_id: user.department_id,
      role_id: user.role_id,
      status: user.status
    })
    setShowModal(true)
  }

  const handleDelete = (userId: number) => {
    setDeleteUserId(userId)
    setShowConfirm(true)
  }

  const handleSave = async () => {
    if (!formData.username.trim()) {
      showToast('请输入用户名', 'error')
      return
    }

    if (!editingUser && !formData.password.trim()) {
      showToast('请输入密码', 'error')
      return
    }

    try {
      if (editingUser) {
        const data: any = {
          nickname: formData.nickname,
          phone: formData.phone,
          department_id: formData.department_id,
          role_id: formData.role_id,
          status: formData.status
        }
        if (formData.password.trim()) {
          data.password = formData.password
        }
        await UsersAPI.updateUser(editingUser.id, data)
        showToast('更新成功', 'success')
      } else {
        await UsersAPI.createUser({
          ...formData,
          password: formData.password
        })
        showToast('创建成功', 'success')
      }
      setShowModal(false)
      fetchUsers()
    } catch (err: any) {
      showToast(err.response?.data?.message || '操作失败', 'error')
    }
  }

  const handleDeleteConfirm = async () => {
    if (deleteUserId) {
      try {
        await UsersAPI.deleteUser(deleteUserId)
        showToast('删除成功', 'success')
        fetchUsers()
      } catch (err: any) {
        showToast(err.response?.data?.message || '删除失败', 'error')
      }
      setDeleteUserId(null)
    }
  }

  const handleToggleStatus = async (userId: number, currentStatus: number) => {
    try {
      await UsersAPI.updateUserStatus(userId, currentStatus === 1 ? 0 : 1)
      showToast(currentStatus === 1 ? '已禁用' : '已启用', 'success')
      fetchUsers()
    } catch (err: any) {
      showToast(err.response?.data?.message || '操作失败', 'error')
    }
  }

  const showToast = (message: string, type: 'success' | 'error' | 'warning' | 'info') => {
    setToast({ show: true, message, type })
  }

  const totalPages = Math.ceil(total / pageSize)

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">员工管理</h1>
        {hasPermission('users:manage') && (
          <button
            onClick={handleAdd}
            className="flex items-center gap-2 px-4 py-2 bg-[#256EFF] text-white rounded-lg hover:bg-[#1E5EDB] transition-colors"
          >
            <Plus className="w-4 h-4" />
            新增员工
          </button>
        )}
      </div>

      <div className="bg-white rounded-lg shadow-md p-4 mb-4">
        <div className="flex flex-wrap gap-4">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value)
                setCurrentPage(1)
              }}
              placeholder="搜索用户名、昵称、手机号"
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>

          <div className="relative">
            <select
              value={selectedDepartment || ''}
              onChange={(e) => {
                setSelectedDepartment(e.target.value ? Number(e.target.value) : undefined)
                setCurrentPage(1)
              }}
              className="appearance-none pl-4 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white"
            >
              <option value="">全部部门</option>
              {departments.map(dept => (
                <option key={dept.id} value={dept.id}>{dept.name}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>

          <div className="relative">
            <select
              value={selectedStatus === undefined ? '' : selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value ? Number(e.target.value) : undefined)
                setCurrentPage(1)
              }}
              className="appearance-none pl-4 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white"
            >
              <option value="">全部状态</option>
              <option value="1">启用</option>
              <option value="0">禁用</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>

          <button
            onClick={() => {
              setKeyword('')
              setSelectedDepartment(undefined)
              setSelectedStatus(undefined)
              setCurrentPage(1)
            }}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            重置
          </button>

          <button
            onClick={() => {
              setCurrentPage(1)
              fetchUsers()
            }}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            刷新
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">用户名</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">昵称</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">手机号</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">所属部门</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">所属角色</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">创建时间</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {loading ? (
              <tr>
                <td colSpan={8} className="px-6 py-12 text-center text-gray-500">加载中...</td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-6 py-12 text-center text-gray-500">暂无数据</td>
              </tr>
            ) : (
              users.map(user => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">{user.username}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{user.nickname}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{user.phone}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{user.department_name}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{user.role_name}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {hasPermission('users:manage') && (
                      <button
                        onClick={() => handleToggleStatus(user.id, user.status)}
                        className={`px-3 py-1 text-sm rounded-full ${
                          user.status === 1
                            ? 'bg-green-100 text-green-700 hover:bg-green-200'
                            : 'bg-red-100 text-red-700 hover:bg-red-200'
                        }`}
                      >
                        {user.status === 1 ? '启用' : '禁用'}
                      </button>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(user.created_at).toLocaleString('zh-CN')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      {hasPermission('users:manage') && (
                        <button
                          onClick={() => handleEdit(user)}
                          className="text-primary-600 hover:text-primary-800"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                      )}
                      {hasPermission('users:manage') && (
                        <button
                          onClick={() => handleDelete(user.id)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
          <span className="text-sm text-gray-500">共 {total} 条记录</span>
          <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
        </div>
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editingUser ? '编辑员工' : '新增员工'} maxWidth="lg">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">用户名</label>
            <input
              type="text"
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              disabled={!!editingUser}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 disabled:bg-gray-100"
            />
          </div>

          {!editingUser && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">密码</label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">昵称</label>
            <input
              type="text"
              value={formData.nickname}
              onChange={(e) => setFormData({ ...formData, nickname: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">手机号</label>
            <input
              type="text"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">所属部门</label>
            <select
              value={formData.department_id}
              onChange={(e) => setFormData({ ...formData, department_id: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              {departments.map(dept => (
                <option key={dept.id} value={dept.id}>{dept.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">所属角色</label>
            <select
              value={formData.role_id}
              onChange={(e) => setFormData({ ...formData, role_id: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              {roles.map(role => (
                <option key={role.id} value={role.id}>{role.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">状态</label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 appearance-none bg-white"
            >
              <option value={1}>启用</option>
              <option value={0}>禁用</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-4 col-span-2">
            <button
              onClick={() => setShowModal(false)}
              className="px-4 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              取消
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 text-white bg-[#256EFF] rounded-lg hover:bg-[#1E5EDB] transition-colors"
            >
              保存
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmModal
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleDeleteConfirm}
        title="确认删除"
        message="确定要删除该员工吗？此操作不可撤销。"
      />

      <Toast show={toast.show} message={toast.message} type={toast.type} onClose={() => setToast({ ...toast, show: false })} />
    </div>
  )
}
