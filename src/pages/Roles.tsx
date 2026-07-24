import { useEffect, useState } from 'react'
import { Plus, Search, Edit, Trash2, RefreshCw, Shield, Check } from 'lucide-react'
import { RolesAPI } from '../api/roles'
import Modal from '../components/Modal'
import ConfirmModal from '../components/ConfirmModal'
import Pagination from '../components/Pagination'
import Toast from '../components/Toast'

interface Role {
  id: number
  name: string
  code: string
  description: string
  permissions: string[]
  created_at: string
}

const permissionOptions = [
  { value: 'workbench:view', label: '工作台' },
  { value: 'members:view', label: '会员管理-查看' },
  { value: 'members:add', label: '会员管理-新增' },
  { value: 'members:edit', label: '会员管理-编辑' },
  { value: 'members:delete', label: '会员管理-删除' },
  { value: 'coaches:view', label: '教练管理' },
  { value: 'users:view', label: '员工管理-查看' },
  { value: 'users:manage', label: '员工管理-管理' },
  { value: 'dashboard:view', label: '系统概览' },
  { value: 'roles:manage', label: '角色管理' },
  { value: 'departments:manage', label: '部门管理' },
  { value: 'logs:view', label: '操作日志' },
  { value: 'settings:view', label: '系统设置' }
]

export default function Roles() {
  const [roles, setRoles] = useState<Role[]>([])
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize] = useState(10)
  const [total, setTotal] = useState(0)

  const [keyword, setKeyword] = useState('')

  const [showModal, setShowModal] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [showPermissionModal, setShowPermissionModal] = useState(false)
  const [editingRole, setEditingRole] = useState<Role | null>(null)
  const [deleteRoleId, setDeleteRoleId] = useState<number | null>(null)
  const [permissionRoleId, setPermissionRoleId] = useState<number | null>(null)

  const [toast, setToast] = useState({ show: false, message: '', type: 'success' as const })

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: ''
  })

  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([])

  const fetchRoles = async () => {
    setLoading(true)
    try {
      const response = await RolesAPI.getAllRoles({
        page: currentPage,
        pageSize,
        keyword: keyword || undefined
      })
      if (response.data.success) {
        setRoles(response.data.data.list)
        setTotal(response.data.data.total)
      }
    } catch (error) {
      console.error('获取角色列表失败:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRoles()
  }, [currentPage, keyword])

  const handleAdd = () => {
    setEditingRole(null)
    setFormData({ name: '', code: '', description: '' })
    setShowModal(true)
  }

  const handleEdit = (role: Role) => {
    setEditingRole(role)
    setFormData({ name: role.name, code: role.code, description: role.description })
    setShowModal(true)
  }

  const handleDelete = (roleId: number) => {
    setDeleteRoleId(roleId)
    setShowConfirm(true)
  }

  const handlePermissionConfig = (role: Role) => {
    setPermissionRoleId(role.id)
    setSelectedPermissions([...role.permissions])
    setShowPermissionModal(true)
  }

  const handleSave = async () => {
    if (!formData.name.trim()) {
      showToast('请输入角色名称', 'error')
      return
    }

    if (!formData.code.trim()) {
      showToast('请输入角色标识', 'error')
      return
    }

    try {
      if (editingRole) {
        await RolesAPI.updateRole(editingRole.id, formData)
        showToast('更新成功', 'success')
      } else {
        await RolesAPI.createRole({ ...formData, permissions: [] })
        showToast('创建成功', 'success')
      }
      setShowModal(false)
      fetchRoles()
    } catch (err: any) {
      showToast(err.response?.data?.message || '操作失败', 'error')
    }
  }

  const handleDeleteConfirm = async () => {
    if (deleteRoleId) {
      try {
        await RolesAPI.deleteRole(deleteRoleId)
        showToast('删除成功', 'success')
        fetchRoles()
      } catch (err: any) {
        showToast(err.response?.data?.message || '删除失败', 'error')
      }
      setDeleteRoleId(null)
    }
  }

  const handlePermissionSave = async () => {
    if (permissionRoleId) {
      try {
        await RolesAPI.updateRole(permissionRoleId, { permissions: selectedPermissions })
        showToast('权限配置成功', 'success')
        setShowPermissionModal(false)
        fetchRoles()
      } catch (err: any) {
        showToast(err.response?.data?.message || '操作失败', 'error')
      }
    }
  }

  const togglePermission = (permission: string) => {
    setSelectedPermissions(prev =>
      prev.includes(permission)
        ? prev.filter(p => p !== permission)
        : [...prev, permission]
    )
  }

  const showToast = (message: string, type: 'success' | 'error' | 'warning' | 'info') => {
    setToast({ show: true, message, type })
  }

  const totalPages = Math.ceil(total / pageSize)

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">角色管理</h1>
        <button
          onClick={handleAdd}
          className="flex items-center gap-2 px-4 py-2 bg-[#256EFF] text-white rounded-lg hover:bg-[#1E5EDB] transition-colors"
        >
          <Plus className="w-4 h-4" />
          新增角色
        </button>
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
              placeholder="搜索角色名称、标识、描述"
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>

          <button
            onClick={() => {
              setKeyword('')
              setCurrentPage(1)
            }}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            重置
          </button>

          <button
            onClick={() => {
              setCurrentPage(1)
              fetchRoles()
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
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">角色名称</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">角色标识</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">角色描述</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">权限列表</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">创建时间</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-gray-500">加载中...</td>
              </tr>
            ) : roles.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-gray-500">暂无数据</td>
              </tr>
            ) : (
              roles.map(role => (
                <tr key={role.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">{role.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap font-mono text-sm text-gray-600">{role.code}</td>
                  <td className="px-6 py-4">{role.description || '-'}</td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-2">
                      {role.permissions.length === 0 ? (
                        <span className="text-gray-400 text-sm">无权限</span>
                      ) : role.permissions.includes('*') ? (
                        <span className="px-2 py-1 bg-primary-100 text-primary-700 text-xs rounded">全部权限</span>
                      ) : (
                        role.permissions.map(p => (
                          <span key={p} className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                            {permissionOptions.find(o => o.value === p)?.label || p}
                          </span>
                        ))
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(role.created_at).toLocaleString('zh-CN')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handlePermissionConfig(role)}
                        className="text-blue-500 hover:text-blue-700"
                        title="权限配置"
                      >
                        <Shield className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleEdit(role)}
                        className="text-primary-600 hover:text-primary-800"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(role.id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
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

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editingRole ? '编辑角色' : '新增角色'}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">角色名称</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">角色标识</label>
            <input
              type="text"
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value })}
              disabled={!!editingRole}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 disabled:bg-gray-100 font-mono"
            />
            <p className="text-xs text-gray-500 mt-1">只能包含字母、数字和下划线，小写</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">角色描述</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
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

      <Modal isOpen={showPermissionModal} onClose={() => setShowPermissionModal(false)} title="权限配置" maxWidth="lg">
        <div className="space-y-4">
          <p className="text-sm text-gray-600">请选择该角色拥有的页面菜单权限：</p>
          <div className="space-y-2">
            {permissionOptions.map(option => (
              <label
                key={option.value}
                className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50"
              >
                <input
                  type="checkbox"
                  checked={selectedPermissions.includes(option.value)}
                  onChange={() => togglePermission(option.value)}
                  className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                />
                <span className="text-gray-700">{option.label}</span>
              </label>
            ))}
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <button
              onClick={() => setShowPermissionModal(false)}
              className="px-4 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              取消
            </button>
            <button
              onClick={handlePermissionSave}
              className="px-4 py-2 text-white bg-[#256EFF] rounded-lg hover:bg-[#1E5EDB] transition-colors"
            >
              保存配置
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmModal
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleDeleteConfirm}
        title="确认删除"
        message="确定要删除该角色吗？此操作不可撤销。"
      />

      <Toast show={toast.show} message={toast.message} type={toast.type} onClose={() => setToast({ ...toast, show: false })} />
    </div>
  )
}
